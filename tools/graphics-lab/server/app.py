"""MLow Graphics Lab server. Serves the studio and runs the engines that cannot run in a browser."""
import asyncio, functools, io, json, os, re, secrets, shutil, subprocess, sys, tempfile, time, uuid
from pathlib import Path
from urllib.parse import quote

import httpx
import uharfbuzz as hb
import vtracer
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from PIL import Image
from starlette.applications import Starlette
from starlette.exceptions import HTTPException
from starlette.middleware import Middleware
from starlette.middleware.gzip import GZipMiddleware
from starlette.responses import JSONResponse, Response, StreamingResponse
from starlette.routing import Mount, Route
from starlette.staticfiles import StaticFiles

import agent
import find
import gate
import members
import memes
import convert as conv
try:
    import pillow_heif
    pillow_heif.register_heif_opener()
except ImportError:
    pass

HERE = Path(__file__).resolve().parent
WEB = HERE.parent / "web"
PRIMITIVE = os.environ.get("PRIMITIVE_BIN", "primitive")
HALFTONE = os.environ.get("HALFTONE_BIN", "svg-halftone")
VPYPE = os.environ.get("VPYPE_BIN", "vpype")
MAPS = os.environ.get("MAPTOPOSTER_DIR", "")
BUCKET = os.environ.get("LAB_BUCKET", "")
STORE = Path(os.environ.get("LAB_STORE", HERE.parent / "projects"))
MAX = 25 * 1024 * 1024
BIG = 400 * 1024 * 1024
Image.MAX_IMAGE_PIXELS = 130_000_000
HIDE = [h.strip("/ ") for h in os.environ.get("LAB_HIDE", "").split(",") if h.strip("/ ")]   # parts of web/ this copy leaves out
FONTS = {f["name"]: f for f in json.loads((WEB / "fonts.json").read_text())}
heavy = asyncio.Semaphore(2)
maps = asyncio.Lock()
http = httpx.AsyncClient(follow_redirects=True, timeout=25, headers={"User-Agent": "graphics-lab/1.0"})


class Bad(Exception):
    pass


def num(form, key, default, lo, hi, kind=int):
    try:
        v = kind(form.get(key, default))
    except (TypeError, ValueError):
        raise Bad(f"{key} must be a number")
    return max(lo, min(hi, v))


def pick(form, key, options, default):
    v = form.get(key, default)
    if v not in options:
        raise Bad(f"{key} must be one of {', '.join(options)}")
    return v


async def read_image(request, side=1600, flat=True):
    form = await request.form(max_part_size=MAX)
    f = form.get("image")
    if f is None or isinstance(f, str):
        raise Bad("Send a picture in the image field")
    data = await f.read()
    if len(data) > MAX:
        raise Bad("That picture is over 25 MB")
    try:
        im = Image.open(io.BytesIO(data))
        im.load()
    except Exception:
        raise Bad("That file is not a picture I can read")
    im = im.convert("RGBA")
    im.thumbnail((side, side), Image.LANCZOS)
    if flat:
        bg = Image.new("RGBA", im.size, form.get("ground") if re.fullmatch(r"#[0-9a-fA-F]{6}", form.get("ground") or "") else "#ffffff")
        im = Image.alpha_composite(bg, im).convert("RGB")
    return form, im


def run(cmd, timeout=110, **kw):
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, **kw)
    except FileNotFoundError:
        raise Bad("This tool runs on the cloud version only")
    if p.returncode:
        print("engine failed:", cmd[0], p.stderr[-800:], file=sys.stderr)
        raise Bad("The engine stopped: " + (p.stderr.strip().splitlines() or ["no message"])[-1][:200])
    return p


def svg(text):
    return Response(text, media_type="image/svg+xml")


def fit_svg(text, w, h):
    """Give an SVG a pixel size so browsers draw it at the right shape."""
    head, rest = re.match(r"(.*?<svg[^>]*>)(.*)", text, re.S).groups()
    if "viewBox" not in head:
        head = head.replace("<svg", f'<svg viewBox="0 0 {w} {h}"', 1)
    tag = re.search(r"<svg[^>]*>", head).group(0)
    new = re.sub(r'\s(width|height)="[^"]*"', "", tag).replace("<svg", f'<svg width="{w}" height="{h}"', 1)
    return head.replace(tag, new) + rest


def tool(fn, gate=heavy):
    async def wrap(request):
        try:
            async with gate:
                return await fn(request)
        except Bad as e:
            return JSONResponse({"error": str(e)}, 400)
        except subprocess.TimeoutExpired:
            return JSONResponse({"error": "That took too long. Try fewer shapes or a smaller area."}, 504)
    wrap.__name__ = fn.__name__
    return wrap


quick = functools.partial(tool, gate=asyncio.Semaphore(8))   # lettering never waits behind a long video


@tool
async def vectorize(request):
    form, im = await read_image(request, 1400, flat=False)
    cfg = vtracer.Config(
        clustering=pick(form, "style", ["color-cluster", "bw"], "color-cluster"),
        mode=pick(form, "mode", ["spline", "polygon", "pixel"], "spline"),
        filter_speckle=num(form, "speckle", 6, 0, 60),
        color_precision=num(form, "precision", 6, 2, 8),
        layer_difference=num(form, "layers", 20, 4, 96),
        max_colors=num(form, "colors", 16, 2, 64),
    )
    out = await asyncio.to_thread(vtracer.convert_pixels, im.tobytes(), im.width, im.height, cfg)
    return svg(fit_svg(out, im.width, im.height))


@tool
async def primitive(request):
    form, im = await read_image(request, 600)
    n, m = num(form, "count", 150, 10, 600), num(form, "shape", 1, 0, 8)
    with tempfile.TemporaryDirectory() as d:
        im.save(f"{d}/in.png")
        await asyncio.to_thread(run, [PRIMITIVE, "-i", f"{d}/in.png", "-o", f"{d}/out.svg", "-n", str(n), "-m", str(m), "-s", "1600", "-a", str(num(form, "alpha", 128, 0, 255))])
        w, h = (1600, round(1600 * im.height / im.width)) if im.width >= im.height else (round(1600 * im.width / im.height), 1600)
        return svg(fit_svg(Path(f"{d}/out.svg").read_text(), w, h))


@tool
async def halftone(request):
    form, im = await read_image(request, 1400)
    with tempfile.TemporaryDirectory() as d:
        im.save(f"{d}/in.png")
        cmd = [HALFTONE, "--shape", pick(form, "shape", ["circle", "hex", "diamond"], "circle"), "--spacing", str(num(form, "spacing", 4, 2, 20, float)),
               "--contrast", str(num(form, "contrast", 10, -80, 80, float)), "-o", f"{d}/out.svg", f"{d}/in.png"]
        if form.get("invert") == "true":
            cmd.insert(1, "--invert")
        await asyncio.to_thread(run, cmd)
        return svg(fit_svg(Path(f"{d}/out.svg").read_text(), im.width, im.height))


@tool
async def lines(request):
    form, im = await read_image(request, 1024)
    with tempfile.TemporaryDirectory() as d:
        im.save(f"{d}/in.png")
        await asyncio.to_thread(run, [sys.executable, str(HERE / "linedraw" / "linedraw.py"), "-i", f"{d}/in.png", "-o", f"{d}/raw.svg",
                                      "--hatch_size", str(num(form, "hatch", 12, 6, 40)), "--contour_simplify", str(num(form, "simplify", 2, 1, 4))])
        ink = form.get("ink") if re.fullmatch(r"#[0-9a-fA-F]{6}", form.get("ink") or "") else "#0d0d0d"
        raw = Path(f"{d}/raw.svg").read_text()
        # vpype joins and orders the strokes so a pen plotter draws them without wasted travel
        await asyncio.to_thread(run, [VPYPE, "read", f"{d}/raw.svg", "linemerge", "-t", "1.5px", "linesimplify", "-t", "0.3px", "linesort", "write", "--page-size", "tight", f"{d}/out.svg"])
        out = Path(f"{d}/out.svg").read_text()
        if form.get("plotter") == "true":
            return svg(out)
        w, h = 1024, round(1024 * im.height / im.width)
        pts = [float(v) for a in re.findall(r'points="([^"]*)"', raw) for v in re.split(r"[ ,]+", a.strip()) if v]
        xs, ys = pts[0::2], pts[1::2]
        body = raw[raw.index(">") + 1:].replace('stroke="black"', f'stroke="{ink}"').replace('stroke-width="2"', f'stroke-width="{num(form, "weight", 1.2, 0.3, 5, float)}"')
        return svg(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {max(xs):.1f} {max(ys):.1f}">{body}')


_cut = {}


@tool
async def cutout(request):
    try:
        from rembg import new_session, remove
        import onnxruntime
        onnxruntime.disable_telemetry_events()
    except ImportError:
        raise Bad("Cut out runs on the cloud version only")
    form, im = await read_image(request, 2000, flat=False)
    model = {"scene": "isnet-general-use"}.get(form.get("subject"), "u2net")

    def go():
        s = _cut.get(model) or _cut.setdefault(model, new_session(model))
        b = io.BytesIO()
        remove(im, session=s).save(b, "PNG")
        return b.getvalue()
    return Response(await asyncio.to_thread(go), media_type="image/png")


@tool
async def citymap(request):
    if not MAPS:
        raise Bad("City maps run on the cloud version only")
    form = await request.form()
    city, country = (str(form.get(k, "")).strip()[:60] for k in ("city", "country"))
    if not city or not country or city.startswith("-") or country.startswith("-"):
        raise Bad("Type a city and a country")
    themes = sorted(p.stem for p in Path(MAPS, "themes").glob("*.json"))
    theme = pick(form, "theme", themes, "noir")
    cmd = [os.environ.get("MAP_PYTHON", sys.executable), "create_map_poster.py", f"--city={city}", f"--country={country}", "-t", theme, "-d", str(num(form, "distance", 6000, 1500, 12000)), "-W", "7", "-H", "9"]
    async with maps:   # one at a time: the engine writes every poster into the same folder
        start = time.time() - 1
        await asyncio.to_thread(run, cmd, 280, cwd=MAPS)
        new = [p for p in Path(MAPS, "posters").glob("*.png") if p.stat().st_mtime >= start]
        if not new:
            raise Bad("No map came back for that place")
        f = max(new, key=lambda p: p.stat().st_mtime)
        data = f.read_bytes()
        f.unlink()
    return Response(data, media_type="image/png")


# ---- lettering: HarfBuzz shapes the words so the N3W rules, kerning and colour eye survive as real vector paths
_fonts = {}


def shape_svg(text, name, size, tracking, fill, leading, align="Left"):
    f = FONTS.get(name)
    if not f:
        raise Bad("I do not have that font")
    if name not in _fonts:
        path = WEB / "fonts" / f["file"]
        tt = TTFont(path)
        _fonts[name] = (tt, tt.getGlyphSet(), tt.getGlyphOrder(), hb.Font(hb.Face(hb.Blob.from_file_path(str(path)))))
    tt, glyphs, order, font = _fonts[name]
    upm, colr, pal = tt["head"].unitsPerEm, {}, []
    if "COLR" in tt and tt["COLR"].version == 0:
        colr, pal = tt["COLR"].ColorLayers, tt["CPAL"].palettes[0]
    k, asc, desc = size / upm, tt["hhea"].ascent, tt["hhea"].descent
    lead, rows, width = (asc - desc) * k * (leading or 1), [], 0
    if not leading and "Skyline" not in name and text == text.upper():
        # Capitals have no tails, so stacked lines can sit close: one capital plus a fifth
        box = BoundsPen(glyphs)
        glyphs[tt.getBestCmap().get(72, order[0])].draw(box)
        if box.bounds:
            lead = min(lead, box.bounds[3] * k * 1.2)
    for row, line in enumerate(text.split("\n")):
        buf = hb.Buffer()
        buf.add_str(line)
        buf.guess_segment_properties()
        hb.shape(font, buf, {"kern": True, "calt": True, "liga": True})
        x, base, paths = 0, asc * k + row * lead, []
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            g = order[info.codepoint]
            for layer in colr.get(g) or [None]:
                pen = SVGPathPen(glyphs, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
                glyphs[layer.name if layer else g].draw(TransformPen(pen, (k, 0, 0, -k, x + pos.x_offset * k, base - pos.y_offset * k)))
                c = fill
                if layer and layer.colorID != 0xFFFF:
                    p = pal[layer.colorID]
                    c = f"#{p.red:02x}{p.green:02x}{p.blue:02x}"
                if pen.getCommands():
                    paths.append(f'<path fill="{c}" d="{pen.getCommands()}"/>')
            x += pos.x_advance * k + tracking
        rows.append((x - tracking, paths))
        width = max(width, x - tracking)
    share = {"Centre": 0.5, "Right": 1}.get(align, 0)
    place = lambda w, p: "".join(p) if not share or w >= width else f'<g transform="translate({(width - w) * share:.1f} 0)">' + "".join(p) + "</g>"
    pad, h = size * 0.2, (asc - desc) * k + lead * text.count("\n")
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{width + 2 * pad:.0f}" height="{h:.0f}" viewBox="{-pad:.1f} 0 {width + 2 * pad:.1f} {h:.1f}">' + "".join(place(w, p) for w, p in rows) + "</svg>"


@quick
async def lettering(request):
    form = await request.form()
    text = str(form.get("text", "")).replace("\r\n", "\n")[:200].strip("\n")
    if not text.strip():
        raise Bad("Type something first")
    fill = form.get("fill") if re.fullmatch(r"#[0-9a-fA-F]{6}", form.get("fill") or "") else "#0d0d0d"
    return svg(shape_svg(text, form.get("font"), num(form, "size", 300, 20, 1200), num(form, "tracking", 0, -200, 400, float), fill, None if form.get("leading") == "auto" else num(form, "leading", 1, 0.5, 3, float), form.get("align")))


# ---- free pictures and icons, fetched only from these hosts
async def icon(request):
    s, n = request.path_params["style"], request.path_params["name"]
    if s not in {"thin", "light", "regular", "bold", "fill", "duotone"} or not re.fullmatch(r"[a-z0-9-]{1,60}", n):
        return JSONResponse({"error": "No such icon"}, 404)
    r = await http.get(f"https://cdn.jsdelivr.net/npm/@phosphor-icons/core@2.1.1/assets/{s}/{n if s == 'regular' else n + '-' + s}.svg")
    return svg(r.text) if r.status_code == 200 else JSONResponse({"error": "No such icon"}, 404)


class Tidy(StreamingResponse):
    """Streams a file and always clears its folder, even when the browser has already gone."""
    def __init__(self, body, folder, **kw):
        super().__init__(body, **kw)
        self.folder = folder

    async def __call__(self, scope, receive, send):
        try:
            await super().__call__(scope, receive, send)
        finally:
            shutil.rmtree(self.folder, ignore_errors=True)


# ---- converter: small files come straight in, big ones arrive in parts because one request may only carry 32 MB
def part_put(job, n, data):
    if BUCKET:
        bucket().blob(f"jobs/{job}/{n:03d}").upload_from_string(data)
    else:
        d = STORE.parent / "jobs" / job
        d.mkdir(parents=True, exist_ok=True)
        (d / f"{n:03d}").write_bytes(data)


def part_join(job, dest):
    with dest.open("wb") as f:
        if BUCKET:
            blobs = sorted(bucket().list_blobs(prefix=f"jobs/{job}/"), key=lambda b: b.name)
            for b in blobs:
                b.download_to_file(f)
                b.delete()
        else:
            d = STORE.parent / "jobs" / job
            for p in sorted(d.glob("*")) if d.exists() else []:
                f.write(p.read_bytes())
            shutil.rmtree(d, ignore_errors=True)
    if not dest.stat().st_size:
        raise Bad("That upload did not finish. Please try again.")


async def part(request):
    job, n = request.path_params["job"], request.path_params["n"]
    data = await request.body()
    if not re.fullmatch(r"[0-9a-f]{32}", job) or n * 14 * 1024 * 1024 >= BIG or not data or len(data) > 16 * 1024 * 1024:
        return JSONResponse({"error": "Files can be up to 400 MB"}, 400)
    await asyncio.to_thread(part_put, job, n, data)
    return JSONResponse({"ok": True})


@tool
async def converter(request):
    form = await request.form(max_part_size=MAX, max_files=300)
    out = pick(form, "to", conv.OUTS, "jpg")
    o = {"side": num(form, "side", 0, 0, 12000), "quality": num(form, "quality", 92, 20, 100), "keep": form.get("keep") == "true", "join": form.get("join") == "true",
         "page": pick(form, "page", ["picture", "letter", "a4"], "picture"), "dpi": num(form, "dpi", 200, 72, 600), "one": num(form, "one", 0, 0, 999), "first": form.get("first") == "true",
         "start": num(form, "start", 0, 0, 36000, float), "length": num(form, "length", 0, 0, 3600, float), "fps": num(form, "fps", 20, 1, 60, float), "each": num(form, "each", 0.6, 0.03, 20, float),
         "ground": form.get("ground") if re.fullmatch(r"#[0-9a-fA-F]{6}", form.get("ground") or "") else "#ffffff"}
    tmp = Path(tempfile.mkdtemp(prefix="conv"))
    try:
        files = []
        for k, v in form.multi_items():
            dest = tmp / f"in{len(files):03d}"
            if k == "file" and not isinstance(v, str):
                with dest.open("wb") as f:
                    while b := await v.read(1 << 20):
                        f.write(b)
                files.append([dest, v.filename or "file"])
            elif k == "job":
                j, _, n = str(v).partition(":")
                if not re.fullmatch(r"[0-9a-f]{32}", j):
                    raise Bad("That upload could not be found")
                await asyncio.to_thread(part_join, j, dest)
                files.append([dest, n or "file"])
            if sum(f[0].stat().st_size for f in files) > BIG:
                raise Bad("Files can be up to 400 MB in total")
        if not files:
            raise Bad("Add a file first")
        for f in files:   # ffmpeg reads the ending for a few formats
            e = re.search(r"\.[A-Za-z0-9]{1,5}$", f[1])
            f[0] = f[0].rename(f[0].with_suffix(e.group(0).lower())) if e else f[0]
        path, name, mime, note = await asyncio.to_thread(conv.convert, files, out, o, tmp)
    except conv.Fail as e:
        shutil.rmtree(tmp, ignore_errors=True)
        raise Bad(str(e))
    except BaseException:
        shutil.rmtree(tmp, ignore_errors=True)
        raise

    def send():
        with path.open("rb") as f:
            while b := f.read(1 << 20):
                yield b
    return Tidy(send(), tmp, media_type=mime, headers={"X-Name": quote(name), "X-Note": quote(note), "X-Size": str(path.stat().st_size), "Content-Encoding": "identity",
                                                               "Content-Disposition": f"attachment; filename*=UTF-8''{quote(name)}"})


# ---- saved boards: a private bucket in the cloud, a folder on this Mac
def bucket():
    from google.cloud import storage
    return storage.Client().bucket(BUCKET)


def store_list(who=""):
    if BUCKET:
        rows = [{"id": b.name[7:-5], "name": (b.metadata or {}).get("title", "Untitled"), "saved": b.updated.isoformat(), "who": (b.metadata or {}).get("who", "")} for b in bucket().list_blobs(prefix="boards/")]
    else:
        rows = []
        for p in STORE.glob("*.json"):
            try:   # one damaged file must not hide the others
                d = json.loads(p.read_text())
                rows.append({"id": p.stem, "who": d.get("who", ""), "name": d.get("name", "Untitled"), "saved": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(p.stat().st_mtime))})
            except (OSError, ValueError, AttributeError):
                print("skipped a damaged board:", p.name, file=sys.stderr)
    return sorted(({k: v for k, v in r.items() if k != "who"} for r in rows if r["who"] == who), key=lambda r: r["saved"], reverse=True)


def store_put(i, name, body, who=""):
    if BUCKET:
        b = bucket().blob(f"boards/{i}.json")
        b.metadata = {"title": name, **({"who": who} if who else {})}
        b.upload_from_string(body, "application/json")
    else:
        STORE.mkdir(parents=True, exist_ok=True)
        part = STORE / f"{i}.tmp"
        part.write_bytes(body)
        os.replace(part, STORE / f"{i}.json")


def store_get(i):
    if BUCKET:
        b = bucket().blob(f"boards/{i}.json")
        return b.download_as_bytes() if b.exists() else None
    p = STORE / f"{i}.json"
    return p.read_bytes() if p.exists() else None


async def boards(request):
    if request.method == "GET":
        return JSONResponse(await asyncio.to_thread(store_list, request.scope.get("member") or ""))
    body = await request.body()
    if len(body) > 30 * 1024 * 1024:
        return JSONResponse({"error": "That board is over 30 MB. Use smaller pictures."}, 400)
    try:
        d = json.loads(body)
        i = d.get("id") or uuid.uuid4().hex
        if not re.fullmatch(r"[0-9a-f]{32}", i):
            raise ValueError
    except (ValueError, AttributeError):
        return JSONResponse({"error": "That board could not be read"}, 400)
    me, old = request.scope.get("member") or "", await asyncio.to_thread(store_get, i)
    if old and json.loads(old).get("who", "") != me:   # somebody else's board: keep theirs, save this as a new one
        i = uuid.uuid4().hex
    if me and members.market.on() and i not in (rows := [r["id"] for r in await asyncio.to_thread(store_list, me)]) and len(rows) >= members.market.FREE["boards"]:
        if not members.market.plus(await asyncio.to_thread(members.read, "p/" + me)):
            return JSONResponse({"error": f"You have {len(rows)} saved boards, which is all a free account keeps. Plus keeps as many as you like."}, 400)
    d["id"], d["who"] = i, me
    await asyncio.to_thread(store_put, i, str(d.get("name", "Untitled"))[:80], json.dumps(d).encode(), me)
    if me and d.get("layers"):   # a first saved design is what makes a friend count
        await asyncio.to_thread(members.reward, me)
        if d.get("from"):
            await asyncio.to_thread(members.community.used, str(d["from"]), me)
    return JSONResponse({"id": i})


async def board(request):
    i = request.path_params["id"]
    data = await asyncio.to_thread(store_get, i) if re.fullmatch(r"[0-9a-f]{32}", i) else None
    if data and json.loads(data).get("who", "") != (request.scope.get("member") or ""):
        data = None
    return Response(data, media_type="application/json") if data else JSONResponse({"error": "No such board"}, 404)


@quick
async def fontpack(request):
    """A font to take away: the file, a web version, how to use it on a page, and its license."""
    f = FONTS.get(request.path_params["name"])
    if not f:
        raise Bad("I do not have that font")
    path = WEB / "fonts" / f["file"]

    def pack():
        import zipfile
        web, out, tt = io.BytesIO(), io.BytesIO(), TTFont(path)
        tt.flavor = "woff2"
        tt.save(web)
        stem, lic = path.stem, WEB / "licenses" / f.get("licenseFile", "")
        with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
            z.write(path, path.name)
            z.writestr(stem + ".woff2", web.getvalue())
            z.writestr("use on a web page.css", f"@font-face {{ font-family: '{f['name']}'; src: url('{stem}.woff2') format('woff2'); }}\nh1 {{ font-family: '{f['name']}', sans-serif; }}\n")
            z.writestr("READ ME.txt", f"{f['name']}\nBy {f['by']}\nLicense: {f['license']}\n\nOpen the {path.suffix[1:].upper()} file to install it. The WOFF2 file is for web pages.\n")
            if lic.is_file():
                z.write(lic, "LICENSE.txt")
        return out.getvalue()
    return Response(await asyncio.to_thread(pack), media_type="application/zip")


async def health(request):
    themes = sorted(p.stem for p in Path(MAPS, "themes").glob("*.json")) if MAPS else []
    return JSONResponse({"ok": True, "cloud": bool(os.environ.get("K_SERVICE")), "mapThemes": themes,
                         "pics": (WEB / "designs").is_dir(), "cards": (WEB / "apps/cards").is_dir() and not hidden("apps/cards"), "gate": bool(gate.active), "gemini": bool(find.PROJECT), "price": find.PRICE, "member": bool(request.scope.get("member")), "units": members.UNITS})


def hidden(path):
    return any(path == h or path.startswith(h + "/") for h in HIDE)


class Files(StaticFiles):
    async def get_response(self, path, scope):   # the path arrives tidied, so ../ and // cannot get round this
        if hidden(path):
            raise HTTPException(404)
        return await super().get_response(path, scope)


async def art_list(request):
    return JSONResponse([a for a in json.loads((WEB / "art.json").read_text()) if not hidden("art/" + a["file"])])


class Guard:
    """Same-site writes only, and no network access for the bundled third party apps."""
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        heads = dict(scope["headers"])
        if scope["method"] == "POST" and heads.get(b"sec-fetch-site", b"same-origin") not in (b"same-origin", b"none") and not (scope["path"].startswith("/api/m/") and members.CANVA.fullmatch(heads.get(b"origin", b"").decode("latin-1"))):
            return await JSONResponse({"error": "Not allowed"}, 403)(scope, receive, send)
        if int(heads.get(b"content-length") or 0) > 40 * 1024 * 1024:
            return await JSONResponse({"error": "That is too large to send in one go"}, 413)(scope, receive, send)

        async def out(m):
            if m["type"] == "http.response.start":
                m["headers"] += [(b"x-content-type-options", b"nosniff"), *([] if any(k == b"referrer-policy" for k, _ in m["headers"]) else [(b"referrer-policy", b"no-referrer")]), *([] if scope["path"].startswith("/embed/") else [(b"x-frame-options", b"SAMEORIGIN")])]
                if scope["path"].startswith("/apps/"):
                    m["headers"].append((b"content-security-policy", b"default-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob: data: https://n3wyorkers.com https://show.mlow.xyz; img-src 'self' blob: data: https://n3wyorkers.com https://show.mlow.xyz https://web.archive.org https://upload.wikimedia.org; connect-src 'self' blob: data: https://fonts.gstatic.com https://gifcities.archive.org https://commons.wikimedia.org https://upload.wikimedia.org https://n3wyorkers.com https://show.mlow.xyz; script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob: data:; font-src 'self' data: https://fonts.gstatic.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com"))
                if not scope["path"].startswith("/api/") and not any(k == b"cache-control" for k, _ in m["headers"]):
                    m["headers"].append((b"cache-control", b"private, no-cache"))
            await send(m)
        await self.app(scope, receive, out)


P = ["POST"]
app = Starlette(middleware=[Middleware(Guard), Middleware(GZipMiddleware, minimum_size=2000)], routes=[
    Route("/api/health", health), Route("/api/vectorize", vectorize, methods=P), Route("/api/primitive", primitive, methods=P),
    Route("/api/halftone", halftone, methods=P), Route("/api/lines", lines, methods=P), Route("/api/cutout", cutout, methods=P),
    Route("/api/map", citymap, methods=P), Route("/api/lettering", lettering, methods=P), Route("/api/fontpack/{name}", fontpack),
    Route("/api/icon/{style}/{name}", icon), Route("/api/boards", boards, methods=["GET", "POST"]),
    Route("/api/boards/{id}", board), Route("/api/part/{job}/{n:int}", part, methods=P), Route("/api/convert", converter, methods=P), *agent.routes, *find.routes, *memes.routes, *members.routes, Route("/art.json", art_list), Mount("/", Files(directory=WEB, html=True))])
def forget(who):
    """A member left: their boards and pictures go too."""
    if BUCKET:
        for b in [*bucket().list_blobs(prefix="boards/"), *bucket().list_blobs(prefix="made/")]:
            if (b.metadata or {}).get("who") == who:
                b.delete()
        return
    for r in store_list(who):
        (STORE / f"{r['id']}.json").unlink(missing_ok=True)
    for r in find.history(who):
        for e in (".webp", ".webp.meta"):
            (find.STORE / "made" / (r["id"] + e)).unlink(missing_ok=True)


def stash(k, kind, name, data):
    b = bucket().blob("agent/" + k)
    b.metadata = {"name": name}
    b.upload_from_string(data, kind)
    if secrets.randbelow(20) == 0:             # now and then, clear the ones whose hour is up
        for x in bucket().list_blobs(prefix="agent/", max_results=500):
            if time.time() - x.time_created.timestamp() > 7200:
                x.delete()


def unstash(k):
    b = bucket().get_blob("agent/" + k)
    return (b.time_created.timestamp(), b.content_type, (b.metadata or {}).get("name", "file"), b.download_as_bytes()) if b else None


if BUCKET:
    agent.STASH[:] = [stash, unstash]
members.forget, gate.visitor = forget, members.visitor
gate.lets_in = members.lets_in   # the sign-up pages and the command line tool, only when LAB_JOIN is set
app = gate.guard(app)   # outermost, so nothing gets past the password when there is one
if os.environ.get("LAB_LIBRARY_FILES"):   # MLow's 3D library at /library, with its own password. See library.py
    import library
    app = library.beside(app)
