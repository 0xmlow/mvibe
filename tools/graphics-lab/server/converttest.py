"""Makes one file of every kind, converts it every useful way, and checks what comes out. Runs in the cloud build."""
import io, subprocess, sys, tempfile, zipfile
from pathlib import Path
from PIL import Image
from starlette.testclient import TestClient
import app, convert

c, T, bad = TestClient(app.app), Path(tempfile.mkdtemp()), 0
app.STORE = T / "boards"
art = Image.open(app.WEB / "art" / "eye-flower.jpg").convert("RGB").resize((900, 616))


def go(names, to, check=None, **o):
    global bad
    r = c.post("/api/convert", data={"to": to, **{k: str(v) for k, v in o.items()}}, files=[("file", (n, (T / n).read_bytes())) for n in names])
    why = "" if r.status_code == 200 else r.text[:160]
    if not why and check:
        try:
            why = "" if check(r) else "wrong result"
        except Exception as e:
            why = repr(e)[:160]
    bad += bool(why)
    print("BAD" if why else "ok ", ",".join(names)[:40], "to", to, len(r.content), why, flush=True)
    return r


def pic(fmt, size=None):
    def f(r):
        im = Image.open(io.BytesIO(r.content))
        im.load()
        return im.format == fmt and (size is None or im.size == size)
    return f


def media(want, maxmb=None):
    def f(r):
        p = T / "check"
        p.write_bytes(r.content)
        i = convert.probe(p)
        return i and want(i) and (maxmb is None or len(r.content) < maxmb * 1e6)
    return f


for ext, fmt in {"heic": "HEIF", "jpg": "JPEG", "png": "PNG", "webp": "WEBP", "avif": "AVIF", "tiff": "TIFF", "bmp": "BMP"}.items():
    ex = Image.Exif()
    ex[274] = 6 if ext == "jpg" else 1   # a sideways phone photo
    art.save(T / f"a.{ext}", fmt, **({"exif": ex} if ext in ("jpg", "webp") else {}))
(T / "a.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50"><rect width="100" height="50" fill="#2962ff"/></svg>')
Image.new("RGBA", (64, 64), (41, 98, 255, 0)).save(T / "clear.png")
ff = [convert.FFMPEG, "-y", "-v", "error", "-f", "lavfi", "-i"]
subprocess.run(ff + ["testsrc2=s=1920x1080:r=30:d=8", "-f", "lavfi", "-i", "sine=440:d=8", "-pix_fmt", "yuv420p", "-c:a", "aac", T / "v.mp4"], check=True)
subprocess.run(ff + ["testsrc2=s=640x360:r=30:d=2", "-c:v", "libx265", "-pix_fmt", "yuv420p10le", "-x265-params", "log-level=none:colorprim=bt2020:transfer=arib-std-b67:colormatrix=bt2020nc", "-color_trc", "arib-std-b67", "-color_primaries", "bt2020", "-colorspace", "bt2020nc", T / "hdr.mov"], check=True)
frames = [art.rotate(i * 9).resize((300, 205)) for i in range(8)]
frames[0].save(T / "move.webp", save_all=True, append_images=frames[1:], duration=80)

for src in ["a.heic", "a.png", "a.webp", "a.avif", "a.tiff", "a.bmp"]:
    go([src], "jpg", pic("JPEG", (900, 616)))
go(["a.jpg"], "png", pic("PNG", (616, 900)))      # turned upright
for to, fmt in {"heic": "HEIF", "webp": "WEBP", "avif": "AVIF", "tiff": "TIFF", "bmp": "BMP", "ico": "ICO"}.items():
    go(["a.heic"], to, pic(fmt))
go(["a.png"], "svg", lambda r: b"<path" in r.content and b"viewBox" in r.content)
go(["a.png"], "jpg", pic("JPEG", (450, 308)), side=450)
go(["clear.png"], "jpg", lambda r: Image.open(io.BytesIO(r.content)).getpixel((9, 9))[0] > 250)
go(["a.svg"], "png", pic("PNG", (2400, 1200)))
r = go(["a.heic", "a.jpg", "a.svg"], "pdf", lambda r: r.content[:5] == b"%PDF-", join="true")
(T / "three.pdf").write_bytes(r.content)
go(["three.pdf"], "jpg", lambda r: len(zipfile.ZipFile(io.BytesIO(r.content)).namelist()) == 3)
go(["three.pdf"], "png", pic("PNG"), one=2)
go(["three.pdf", "a.png"], "pdf", lambda r: r.content.count(b"/Type/Page") + r.content.count(b"/Type /Page") >= 4, join="true")
go(["a.png"], "pdf", lambda r: r.content[:5] == b"%PDF-", page="letter")
go(["v.mp4"], "gif", media(lambda i: i["video"]["codec_name"] == "gif"), side=480, length=2)
go(["v.mp4"], "gifx", media(lambda i: i["video"]["codec_name"] == "gif" and i["video"]["width"] <= 1280 and i["seconds"] * i["fps"] <= 351, 5))
go(["v.mp4"], "webm", media(lambda i: i["video"]["codec_name"] == "vp9"), length=1, side=640)
go(["v.mp4"], "mov", media(lambda i: i["audio"] and 1.8 < i["seconds"] < 2.3), start=3, length=2, side=640)
go(["v.mp4"], "frames", lambda r: len(zipfile.ZipFile(io.BytesIO(r.content)).namelist()) == 16, fps=2)
go(["v.mp4"], "still", pic("PNG", (1920, 1080)), start=4)
go(["v.mp4"], "strip", lambda r: 24 <= len(r.json()["frames"]) <= 36 and 4 < r.json()["seconds"] <= 5.1)
for to, codec in {"mp3": "mp3", "wav": "pcm_s16le", "m4a": "aac", "flac": "flac"}.items():
    go(["v.mp4"], to, media(lambda i: i["audio"]["codec_name"] == codec))
go(["hdr.mov"], "mp4", media(lambda i: i["video"]["codec_name"] == "h264" and not i["hdr"]))
go(["move.webp"], "gif", media(lambda i: i["seconds"] > .5))
go(["move.webp"], "mp4", media(lambda i: i["video"]["codec_name"] == "h264"))
go(["a.png", "a.heic", "a.webp"], "gif", media(lambda i: 1.2 < i["seconds"] < 2.6), join="true")
go(["a.png", "a.heic", "a.webp"], "mp4", media(lambda i: 1.2 < i["seconds"] < 2.6), join="true")
go(["a.png", "a.heic"], "webp", lambda r: len(zipfile.ZipFile(io.BytesIO(r.content)).namelist()) == 2)

# camera RAW: a real sensor file, written as a plain DNG, so the RAW reader itself is exercised
try:
    import numpy as np, struct
    w, h = 256, 160
    px = np.full((h, w), 9000, "<u2"); px[::2, ::2] = 14000; px[1::2, 1::2] = 6000
    data = px.tobytes()
    def tag(t, ty, n, v): return struct.pack("<HHI", t, ty, n) + v
    s = lambda *v: struct.pack("<" + "H" * len(v), *v).ljust(4, b"\0")
    tags = [(254, 4, 1, struct.pack("<I", 0)), (256, 4, 1, struct.pack("<I", w)), (257, 4, 1, struct.pack("<I", h)), (258, 3, 1, s(16)), (259, 3, 1, s(1)), (262, 3, 1, s(32803)), (271, 2, 4, b"Lab\0"), (272, 2, 4, b"One\0"),
            (273, 4, 1, None), (277, 3, 1, s(1)), (278, 4, 1, struct.pack("<I", h)), (279, 4, 1, struct.pack("<I", len(data))), (33421, 3, 2, s(2, 2)), (33422, 1, 4, bytes([0, 1, 1, 2])),
            (50706, 1, 4, bytes([1, 4, 0, 0])), (50708, 2, 4, b"Lab\0"), (50717, 4, 1, struct.pack("<I", 16383)), (50721, 10, 9, None)]
    m = b"".join(struct.pack("<ii", int(v * 10000), 10000) for v in (.7, 0, 0, 0, 1, 0, 0, 0, .8))
    base = 8 + 2 + 12 * len(tags) + 4
    out = b"II*\0" + struct.pack("<IH", 8, len(tags))
    for t, ty, n, v in tags:
        out += tag(t, ty, n, v if v is not None else struct.pack("<I", base if t == 50721 else base + len(m)))
    (T / "cam.dng").write_bytes(out + b"\0" * 4 + m + data)
    go(["cam.dng"], "png", lambda r: Image.open(io.BytesIO(r.content)).width >= 250)
    go(["cam.dng"], "pdf", lambda r: r.content[:5] == b"%PDF-")
except Exception as e:
    bad += 1
    print("BAD raw", repr(e))

# big files arrive in parts, and a playlist must never be opened
import uuid
j, d = uuid.uuid4().hex, (T / "v.mp4").read_bytes()
k = len(d) // 2 + 1
for n in (0, 1):
    assert c.post(f"/api/part/{j}/{n}", content=d[n * k:(n + 1) * k]).status_code == 200
r = c.post("/api/convert", data={"to": "still", "job": f"{j}:v.mp4"})
print("parts", r.status_code)
bad += r.status_code != 200
(T / "x.m3u8").write_text("#EXTM3U\n#EXTINF:1,\nfile:///etc/passwd\n")
r = c.post("/api/convert", data={"to": "mp4"}, files={"file": ("x.m3u8", (T / "x.m3u8").read_bytes())})
print("playlist refused", r.status_code)
bad += r.status_code != 400

# found by the code audit: each of these was wrong once
go(["clear.png"], "webp", lambda r: Image.open(io.BytesIO(r.content)).convert("RGBA").getpixel((9, 9))[3] == 0)
Image.new("LA", (64, 64), (120, 0)).save(T / "grey.png")
for to in ("webp", "avif", "heic"):
    go(["grey.png"], to, lambda r: Image.open(io.BytesIO(r.content)).convert("RGBA").getpixel((9, 9))[3] < 9)
ex = Image.Exif()
ex[272] = "SECRETCAM"
ex.get_ifd(34853).update({1: "N", 2: (40.0, 42.0, 0.0), 3: "W", 4: (74.0, 0.0, 0.0)})
art.save(T / "place.jpg", exif=ex)
for to in ("heic", "jpg", "png", "webp", "avif", "tiff"):
    go(["place.jpg"], to, lambda r: b"SECRETCAM" not in r.content and not Image.open(io.BytesIO(r.content)).getexif().get_ifd(34853))
go(["place.jpg"], "jpg", lambda r: b"SECRETCAM" in r.content, keep="true")
subprocess.run(ff + ["testsrc2=s=320x180:r=20:d=3", "-c:v", "libvpx", "-f", "webm", "-live", "1", "pipe:1"], check=True, stdout=(T / "rec.webm").open("wb"))
go(["rec.webm"], "gif", media(lambda i: i["seconds"] > 2.5))
(T / "leak.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><image href="{T}/a.png" width="100" height="100"/></svg>')
go(["leak.svg"], "png", lambda r: Image.open(io.BytesIO(r.content)).convert("RGBA").getextrema()[3][1] == 0)
(T / "tall.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 9000"><rect width="10" height="9000"/></svg>')
go(["tall.svg"], "png", lambda r: Image.open(io.BytesIO(r.content)).height < 200000)
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(4) as ex4:
    n = list(ex4.map(lambda _: len(list(convert.pictures(T / "three.pdf", "pdf"))), range(12)))
print("PDFs side by side", n)
bad += n != [3] * 12
sys.exit(bool(bad))
