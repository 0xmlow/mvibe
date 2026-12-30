"""File converter: pictures, camera RAW, HEIC, PDF, SVG, video, GIF and sound, in and out."""
import base64, io, json, math, os, re, shutil, subprocess, sys, threading, zipfile
from pathlib import Path

from PIL import Image, ImageCms, ImageOps

FFMPEG, FFPROBE = os.environ.get("FFMPEG_BIN", "ffmpeg"), os.environ.get("FFPROBE_BIN", "ffprobe")
RAW = set("nef nrw cr2 cr3 crw arw sr2 srf raf rw2 orf dng pef srw raw 3fr dcr erf mrw x3f rwl iiq".split())
PICTURES = ["jpg", "png", "webp", "avif", "heic", "tiff", "bmp", "ico", "svg", "pdf"]
MOVING = ["gif", "gifx", "gif50", "mp4", "webm", "mov", "frames", "still", "strip"]
SOUND = ["mp3", "wav", "m4a", "flac"]
OUTS = PICTURES + MOVING + SOUND
MIME = {"jpg": "image/jpeg", "png": "image/png", "webp": "image/webp", "avif": "image/avif", "heic": "image/heic", "tiff": "image/tiff", "bmp": "image/bmp", "ico": "image/x-icon",
        "svg": "image/svg+xml", "pdf": "application/pdf", "gif": "image/gif", "mp4": "video/mp4", "webm": "video/webm", "mov": "video/quicktime", "mp3": "audio/mpeg", "wav": "audio/wav",
        "m4a": "audio/mp4", "flac": "audio/flac", "zip": "application/zip", "json": "application/json"}
# Only real media containers may be opened, so a playlist file can never point ffmpeg at something else.
SAFE = ["-protocol_whitelist", "file,pipe", "-format_whitelist", "mov,matroska,avi,gif,mpegts,mpeg,mpegvideo,h264,hevc,flv,asf,ogg,mp3,wav,flac,aac,aiff,caf,amr,ac3,w64,dv,mxf,image2,png_pipe,jpeg_pipe"]
X_FRAMES, PAGES, FRAMES = 350, 200, 900
PDFIUM = threading.RLock()   # PDFium may only be used by one thread at a time


class Fail(Exception):
    pass


def sh(cmd, timeout=800):
    p = subprocess.run([str(c) for c in cmd], capture_output=True, text=True, timeout=timeout, errors="replace")
    if p.returncode:
        print("convert failed:", p.stderr[-600:], file=sys.stderr)
        raise Fail("That file could not be converted. It may be damaged or use a format I cannot read.")
    return p.stdout


def probe(path):
    try:
        d = json.loads(sh([FFPROBE, "-v", "error", *SAFE, "-show_streams", "-show_format", "-of", "json", path], 60))
    except Fail:
        return None
    v = next((s for s in d.get("streams", []) if s["codec_type"] == "video" and not s.get("disposition", {}).get("attached_pic")), None)
    a = next((s for s in d.get("streams", []) if s["codec_type"] == "audio"), None)
    if not v and not a:
        return None
    secs = float(d["format"].get("duration") or (v or a).get("duration") or 0)
    if not secs:   # browser recordings store no length, so read it from the last moment
        t = sh([FFPROBE, "-v", "error", *SAFE, "-select_streams", "v:0" if v else "a:0", "-show_entries", "packet=pts_time", "-of", "csv=p=0", path], 120)
        secs = max([float(x) for x in re.findall(r"^[\d.]+", t, re.M)] or [0])
    n, m = (int(x) for x in ((v or {}).get("avg_frame_rate") or "0/1").split("/"))
    return {"video": v, "audio": a, "seconds": secs, "fps": n / m if m and n else 25, "hdr": (v or {}).get("color_transfer") in ("arib-std-b67", "smpte2084")}


# ---------- opening pictures
def open_raw(path):
    import rawpy
    try:
        with rawpy.imread(str(path)) as r:
            try:
                return Image.fromarray(r.postprocess(use_camera_wb=True, output_bps=8))
            except rawpy.LibRawError:
                t = r.extract_thumb()
                if t.format == rawpy.ThumbFormat.JPEG:
                    return ImageOps.exif_transpose(Image.open(io.BytesIO(t.data)))
                return Image.fromarray(t.data)
    except rawpy.LibRawError:
        raise Fail("I cannot read that camera RAW file")


def srgb(im):
    prof = im.info.get("icc_profile")
    if not prof:
        return im
    try:
        alpha = im.getchannel("A") if "A" in im.getbands() else None
        out = ImageCms.profileToProfile(im.convert("CMYK" if im.mode == "CMYK" else "RGB"), ImageCms.ImageCmsProfile(io.BytesIO(prof)), ImageCms.createProfile("sRGB"), outputMode="RGB")
        if alpha:
            out.putalpha(alpha)
        out.info.pop("icc_profile", None)
        return out
    except ImageCms.PyCMSError:
        return im


def pictures(path, ext, dpi=200, page=0, first=False):
    """Yield (suffix, picture) for one file. PDFs give one per page."""
    head = path.open("rb").read(1200)
    if head.lstrip()[:5] == b"%PDF-" or ext == "pdf":
        import pypdfium2 as pdfium
        try:
            with PDFIUM:
                doc = pdfium.PdfDocument(str(path))
                n = len(doc)
        except pdfium.PdfiumError:
            raise Fail("That PDF will not open. It may be locked with a password.")
        if n > PAGES:
            raise Fail(f"That PDF has {n} pages. The limit is {PAGES} at a time.")
        todo = [page - 1] if 0 < page <= n else [0] if first else range(n)
        try:
            for i in todo:
                with PDFIUM:
                    sheet = doc[i]
                    im = sheet.render(scale=min(dpi / 72, 9000 / max(sheet.get_size()))).to_pil().copy()
                    sheet.close()
                yield (f"-{i + 1:03d}" if n > 1 else ""), im
        finally:
            with PDFIUM:
                doc.close()
        return
    if ext == "svg" or b"<svg" in head:
        import resvg_py
        t = re.sub(r"""\s(?:xlink:)?href\s*=\s*(["'])(?!data:|#).*?\1""", "", path.read_text(errors="replace"), flags=re.S)   # never open other files
        box = re.search(r"viewBox\s*=\s*[\"']\s*[-\d.e]+[\s,]+[-\d.e]+[\s,]+([\d.e]+)[\s,]+([\d.e]+)", t)
        w, h = (float(x) for x in box.groups()) if box else [float((re.search(rf"<svg[^>]*?\s{k}\s*=\s*[\"']([\d.]+)", t) or [0, 0])[1]) for k in ("width", "height")]
        wide = min(2400, int(math.sqrt(3e7 * w / h))) if w and h else 1200
        yield "", Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=t, width=max(1, wide)))))
        return
    if ext in RAW:
        yield "", open_raw(path)
        return
    try:
        im = Image.open(path)
        im.load()
    except Image.DecompressionBombError:
        raise Fail("That picture is too large. The limit is about 260 megapixels.")
    except Exception:
        raise Fail("I cannot read that picture")
    if im.mode in ("I", "I;16", "I;16B", "F"):
        lo, hi = im.getextrema()
        im = im.convert("F").point(lambda v: v * (255 / max(hi, 1)) + 0).convert("L")
    prof, exif = im.info.get("icc_profile"), im.info.get("exif")
    im = ImageOps.exif_transpose(im)
    if im.mode == "P":
        im = im.convert("RGBA" if "transparency" in im.info else "RGB")
    if prof:
        im.info["icc_profile"] = prof
    if im.mode == "CMYK":
        im = srgb(im).convert("RGB")
    if exif:
        im.info["exif"] = im.getexif().tobytes()
    yield "", im


def shrink(im, side):
    if side and max(im.size) > side:
        info = im.info
        k = side / max(im.size)
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        im.info = info
    return im


def flat(im, ground):
    if "A" not in im.getbands():
        return im.convert("RGB") if im.mode != "RGB" else im
    info, bg = im.info, Image.new("RGBA", im.size, ground)
    out = Image.alpha_composite(bg, im.convert("RGBA")).convert("RGB")
    out.info = info
    return out


def write(im, out, dest, o):
    if out == "svg":
        import vtracer
        s = shrink(srgb(im).convert("RGBA"), 1600)
        t = vtracer.convert_pixels(s.tobytes(), s.width, s.height, vtracer.Config(filter_speckle=6, layer_difference=18, max_colors=32))
        dest.write_text(t if "viewBox" in t else t.replace("<svg", f'<svg viewBox="0 0 {s.width} {s.height}"', 1))
        return
    extra = {k: im.info[k] for k in ("icc_profile",) if im.info.get(k)}
    if o["keep"] and im.info.get("exif"):
        extra["exif"] = im.info["exif"]
    if out in ("bmp", "ico"):
        im = srgb(im)
    im = im.copy()
    im.info = {}   # some writers copy place and camera details across by themselves
    q = o["quality"]
    if out in ("jpg", "heic", "avif", "webp"):
        im = flat(im, o["ground"]) if out == "jpg" else (im if im.mode in ("RGB", "RGBA") else im.convert("RGBA" if "A" in im.getbands() else "RGB"))
    if out == "jpg":
        im.save(dest, "JPEG", quality=q, subsampling=0 if q >= 90 else 2, optimize=True, **extra)
    elif out == "png":
        im.save(dest, "PNG", **extra)
    elif out == "webp":
        im.save(dest, "WEBP", quality=q, method=5, **extra)
    elif out == "avif":
        im.save(dest, "AVIF", quality=q, **extra)
    elif out == "heic":
        im.save(dest, "HEIF", quality=q, **extra)
    elif out == "tiff":
        im.save(dest, "TIFF", compression="tiff_lzw", dpi=(300, 300), **extra)
    elif out == "bmp":
        flat(im, o["ground"]).save(dest, "BMP")
    elif out == "ico":
        s = im.convert("RGBA")
        side = max(s.size)
        sq = Image.new("RGBA", (side, side))
        sq.paste(s, ((side - s.width) // 2, (side - s.height) // 2))
        sq.resize((256, 256), Image.LANCZOS).save(dest, "ICO", sizes=[(n, n) for n in (16, 32, 48, 64, 128, 256)])
    else:
        raise Fail("A picture cannot become that kind of file")


def pdf(items, dest, o, tmp):
    with PDFIUM:
        join_pdf(items, dest, o, tmp)


def join_pdf(items, dest, o, tmp):
    """Join pictures and PDFs into one PDF. Pages that are already PDF are copied whole, never redrawn."""
    import pypdfium2 as pdfium
    doc = pdfium.PdfDocument.new()
    for n, (path, ext, _) in enumerate(items):
        if path.open("rb").read(5) == b"%PDF-":
            doc.import_pages(pdfium.PdfDocument(str(path)))
            continue
        for _, im in pictures(path, ext):
            im = shrink(flat(srgb(im), o["ground"]), o["side"] or 8000)
            if o["page"] == "picture":
                im.save(tmp / f"p{n}.pdf", "PDF", resolution=o["dpi"], quality=o["quality"])
            else:
                w, h = {"letter": (2550, 3300), "a4": (2480, 3508)}[o["page"]]
                if im.width > im.height:
                    w, h = h, w
                k = min((w - 150) / im.width, (h - 150) / im.height)
                s = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
                sheet = Image.new("RGB", (w, h), "#ffffff")
                sheet.paste(s, ((w - s.width) // 2, (h - s.height) // 2))
                sheet.save(tmp / f"p{n}.pdf", "PDF", resolution=300, quality=o["quality"])
            doc.import_pages(pdfium.PdfDocument(str(tmp / f"p{n}.pdf")))
    doc.save(str(dest))
    doc.close()


# ---------- video, GIF and sound
TONE = "zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,"


def span(o):
    return (["-ss", o["start"]] if o["start"] else []) + (["-t", o["length"]] if o["length"] else [])


def box(side, even=True):
    f = f"scale=w='min(iw,{side})':h='min(ih,{side})':force_original_aspect_ratio=decrease:flags=lanczos" if side else "scale=iw:ih:flags=lanczos"
    return f + (",crop=trunc(iw/2)*2:trunc(ih/2)*2" if even else "")


def gif(src, dest, o, info, target=0, x=False):
    secs = min(o["length"] or 1e9, max(0.1, info["seconds"] - o["start"]))
    fps, note = min(o["fps"], info["fps"] or 20), ""
    if x:
        fps = max(5, min(fps, X_FRAMES / secs))
        if secs * fps > X_FRAMES:
            secs = X_FRAMES / fps
            note = f"X allows {X_FRAMES} frames, so this is the first {secs:.0f} seconds. "
    elif not o["length"] and secs * fps > 1500:
        secs = 1500 / fps
        note = f"Long clip, so this is the first {secs:.0f} seconds. Set a start and length for another part. "
    cut = ["-ss", o["start"], "-t", round(secs - 0.001, 3)]
    fit = "scale=w='min(iw,1280)':h='min(ih,1080)':force_original_aspect_ratio=decrease:flags=lanczos" if x else box(o["side"], False)
    tone = TONE if info["hdr"] else ""

    def go(rate, colours, dith, k):
        f = f"[0:v]{tone}fps={rate:.3f},{fit},scale=trunc(iw*{k:.3f}/2)*2:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors={colours}:stats_mode=diff[p];[b][p]paletteuse=dither={dith}:diff_mode=rectangle"
        sh([FFMPEG, "-y", "-v", "error", *SAFE, *cut, "-i", src, "-filter_complex", f, "-loop", 0, "-fflags", "+bitexact", dest])
        return dest.stat().st_size
    size = go(fps, 256, "sierra2_4a", 1)
    if target and size > target:
        # Keep the size first and give up colour and dither, then frame rate, then dimensions.
        steps = [(fps, 200, "bayer:bayer_scale=4"), (max(5, fps * .85), 160, "bayer:bayer_scale=3"), (max(5, fps * .7), 128, "bayer:bayer_scale=2")]
        for s in steps if size < target * 3 else steps[2:]:
            size = go(*s, 1)
            if size <= target:
                break
        k = 1
        for _ in range(6):
            if size <= target:
                break
            k *= math.sqrt(target / size) * .95
            size = go(max(5, fps * .7), 128, "bayer:bayer_scale=2", max(k, .1))
        if size > target:
            raise Fail("I could not get that under the size limit. Try a shorter part.")
        note += f"Fitted to {size / 1e6:.1f} MB. "
    return note


def video(src, out, dest, o, info):
    tone = TONE if info["hdr"] else ""
    cmd = [FFMPEG, "-y", "-v", "error", *SAFE, *span(o), "-i", src, "-map", "0:v:0", "-map", "0:a:0?", "-vf", f"{tone}{box(o['side'])}", "-map_metadata", "0" if o["keep"] else "-1"]
    if out == "webm":
        cmd += ["-c:v", "libvpx-vp9", "-crf", round(50 - o["quality"] * .22), "-b:v", 0, "-row-mt", 1, "-cpu-used", 4, "-pix_fmt", "yuv420p", "-c:a", "libopus", "-b:a", "128k"]
    else:
        cmd += ["-c:v", "libx264", "-crf", round(38 - o["quality"] * .22), "-preset", "fast", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "192k"]
    sh(cmd + [dest])


def slideshow(items, out, dest, o, tmp):
    """Many pictures into one GIF or video. The first picture sets the shape."""
    n, size = 0, None
    for path, ext, _ in items:
        for _, im in pictures(path, ext, first=not (ext == "pdf")):
            im = flat(srgb(im), o["ground"])
            if not size:
                a = shrink(im, o["side"] or (1280 if out.startswith("gif") else 1920))
                size = (a.width // 2 * 2, a.height // 2 * 2)
            k = min(size[0] / im.width, size[1] / im.height)
            s = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
            f = Image.new("RGB", size, o["ground"])
            f.paste(s, ((size[0] - s.width) // 2, (size[1] - s.height) // 2))
            f.save(tmp / f"s{n:04d}.png", compress_level=1)
            n += 1
    if n < 2:
        raise Fail("Add two or more pictures to make them move")
    each = o["each"]
    joined = tmp / "joined.mp4"
    sh([FFMPEG, "-y", "-v", "error", "-framerate", f"{1 / each:.4f}", "-i", tmp / "s%04d.png", "-r", max(1 / each, 10 if out.startswith("gif") else 25), "-c:v", "libx264", "-crf", "8" if out.startswith("gif") else "17",
        "-preset", "fast", "-pix_fmt", "yuv444p" if out.startswith("gif") else "yuv420p", "-movflags", "+faststart", joined])
    if not out.startswith("gif"):
        if out == "mp4":
            shutil.move(joined, dest)
        else:
            video(joined, out, dest, {**o, "start": 0, "length": 0, "side": 0}, probe(joined))
        return ""
    return gif(joined, dest, {**o, "start": 0, "length": 0, "side": 0, "fps": max(1 / each, 5)}, probe(joined), *{"gif": (0, False), "gifx": (4_850_000, True), "gif50": (48_500_000, False)}[out])


def animated(path, tmp):
    """WebP and PNG animations are unpacked by Pillow because ffmpeg cannot read them all."""
    try:
        im = Image.open(path)
        if im.format not in ("WEBP", "PNG", "AVIF") or getattr(im, "n_frames", 1) < 2:
            return None
    except Exception:
        return None
    n, ms = min(im.n_frames, FRAMES), 0
    for i in range(n):
        im.seek(i)
        ms += im.info.get("duration", 100) or 100
        f = im.convert("RGBA")
        flat(f, "#ffffff").crop((0, 0, f.width // 2 * 2, f.height // 2 * 2)).save(tmp / f"a{i:04d}.png", compress_level=1)
    out = tmp / "anim.mp4"
    sh([FFMPEG, "-y", "-v", "error", "-framerate", f"{1000 * n / max(ms, 1):.4f}", "-i", tmp / "a%04d.png", "-c:v", "libx264", "-crf", "6", "-pix_fmt", "yuv444p", out])
    return out


def moving(path, name, out, d, o, tmp):
    src = animated(path, tmp) or path
    info = probe(src)
    if not info:
        raise Fail("There is no video or sound in that file")
    if out in SOUND:
        if not info["audio"]:
            raise Fail("That clip has no sound")
        dest = d / f"{name}.{out}"
        codec = {"mp3": ["-c:a", "libmp3lame", "-q:a", "2"], "wav": ["-c:a", "pcm_s16le"], "m4a": ["-c:a", "aac", "-b:a", "256k"], "flac": ["-c:a", "flac"]}[out]
        sh([FFMPEG, "-y", "-v", "error", *SAFE, *span(o), "-i", src, "-map", "0:a:0", "-map_metadata", "0" if o["keep"] else "-1", *codec, dest])
        return ""
    if not info["video"]:
        raise Fail("That is a sound file, so pick a sound format")
    if o["start"] and info["seconds"] and o["start"] >= info["seconds"]:
        raise Fail(f"That clip is only {info['seconds']:.0f} seconds long")
    tone = TONE if info["hdr"] else ""
    if out.startswith("gif"):
        return gif(src, d / f"{name}.gif", o, info, *{"gif": (0, False), "gifx": (4_850_000, True), "gif50": (48_500_000, False)}[out])
    if out in ("mp4", "webm", "mov"):
        video(src, out, d / f"{name}.{out}", o, info)
        return ""
    if out in ("still", *PICTURES):
        kind = "png" if out == "still" else out
        sh([FFMPEG, "-y", "-v", "error", *SAFE, "-ss", o["start"], "-i", src, "-frames:v", 1, "-vf", f"{tone}{box(o['side'], False)}", tmp / "still.png"])
        if not (tmp / "still.png").exists():
            raise Fail("There is no picture at that time")
        im = Image.open(tmp / "still.png").convert("RGB")
        if kind == "pdf":
            im.save(d / f"{name}.pdf", "PDF", resolution=o["dpi"])
        else:
            write(im, kind, d / f"{name}.{kind}", o)
        return "This is one still from the clip. Set the start time for another moment. " if out != "still" else ""
    secs = min(o["length"] or 1e9, max(.1, info["seconds"] - o["start"]))
    if out == "strip":   # a short loop for the design board
        secs = min(secs, 5)
        n = max(24, min(36, round(secs * 8)))
        clear = src.suffix.lower() == ".gif"   # a GIF may have a clear background, so its moments keep one
        sh([FFMPEG, "-y", "-v", "error", *SAFE, "-ss", o["start"], "-t", secs, "-i", src, "-vf", f"{tone}fps={n / secs:.4f},{box(900, False)}", "-frames:v", n, "-q:v", 4, tmp / ("f%03d.png" if clear else "f%03d.jpg")])
        fs = sorted(tmp.glob("f*.png" if clear else "f*.jpg"))
        if clear:
            for f in fs:
                with Image.open(f) as im:
                    im.convert("RGBA").save(f.with_suffix(".webp"), quality=86)
            fs = sorted(tmp.glob("f*.webp"))
        if not fs:
            raise Fail("I could not read any frames from that clip")
        (d / f"{name}.json").write_text(json.dumps({"seconds": secs, "frames": [f"data:image/{'webp' if clear else 'jpeg'};base64," + base64.b64encode(f.read_bytes()).decode() for f in fs]}))
        return ""
    fps = min(o["fps"], FRAMES / secs)
    sh([FFMPEG, "-y", "-v", "error", *SAFE, *span(o), "-i", src, "-vf", f"{tone}fps={fps:.4f},{box(o['side'], False)}", "-frames:v", FRAMES, "-q:v", 2, d / f"{name}-%04d.jpg"])
    return f"{len(list(d.glob('*.jpg')))} pictures at {fps:.3g} a second. "


# ---------- one job
def clean(name):
    s = re.sub(r"[^\w .()&+-]", "", Path(name.replace("\\", "/")).stem).strip(" .-")
    return s[:80] or "file"


def convert(files, out, o, tmp):
    """files: [(path, original name)]. Returns (path, download name, mime, note)."""
    done, note = tmp / "out", ""
    done.mkdir()
    items = [(p, n.rsplit(".", 1)[-1].lower() if "." in n else "", clean(n)) for p, n in files]
    name = items[0][2]
    if out == "pdf" and (o["join"] or len(items) == 1) and not any(probe_kind(p, e) == "moving" for p, e, _ in items):
        pdf(items, done / f"{name}.pdf", o, tmp)
    elif len(items) > 1 and o["join"] and (out.startswith("gif") or out in ("mp4", "webm", "mov")):
        note = slideshow(items, out, done / f"{name}.{'gif' if out.startswith('gif') else out}", o, tmp)
    else:
        for i, (p, ext, n) in enumerate(items):
            t = tmp / f"w{i}"
            t.mkdir()
            while any(done.glob(f"{glob_safe(n)}*")):
                n += " 2"
            kind = probe_kind(p, ext)
            if kind == "moving" and not (ext == "gif" and out in PICTURES and out != "pdf"):
                note += moving(p, n, out, done, o, t)
            elif out == "pdf":
                pdf([(p, ext, n)], done / f"{n}.pdf", o, t)
            elif out in PICTURES or out == "still":
                fmt = "png" if out == "still" else out
                for suffix, im in pictures(p, ext, o["dpi"], o["one"], o["first"]):
                    write(shrink(im, o["side"]), fmt, done / f"{n}{suffix}.{fmt}", o)
            else:
                raise Fail("One picture has nothing to move. Add more pictures and tick Join into one, or pick a picture format.")
    made = sorted(done.iterdir())
    if not made:
        raise Fail("Nothing came out of that file")
    if len(made) == 1:
        f = made[0]
        return f, f.name, MIME.get(f.suffix[1:], "application/octet-stream"), note.strip()
    z = tmp / f"{name}.zip"
    with zipfile.ZipFile(z, "w", zipfile.ZIP_STORED) as a:
        for f in made:
            a.write(f, f.name)
            f.unlink()
    return z, z.name, MIME["zip"], (note + f"{len(made)} files in one zip.").strip()


def glob_safe(s):
    return re.sub(r"([\[\]*?])", r"[\1]", s)


def probe_kind(path, ext):
    head = path.open("rb").read(16)
    if ext in RAW or ext in ("svg", "pdf") or head[:5] == b"%PDF-":
        return "picture"
    try:
        im = Image.open(path)
        return "moving" if getattr(im, "is_animated", False) and im.format in ("GIF", "WEBP", "PNG", "AVIF") else "picture"
    except Exception:
        i = probe(path)
        if i:
            return "moving"
        raise Fail(f"I cannot read that {ext.upper() or 'file'}")
