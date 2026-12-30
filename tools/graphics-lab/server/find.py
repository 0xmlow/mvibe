"""Free art from open collections, and pictures made to order with Gemini.

Free art: a picture is only ever sent on after its own record says CC0 or public domain, checked again when it is added.
Gemini: off unless LAB_GEMINI names a Google Cloud project. Each day has a spending limit, LAB_GEMINI_DAY dollars.
"""
import asyncio, base64, io, json, os, re, sys, time, uuid
from pathlib import Path
from urllib.parse import urlparse

import httpx
from PIL import Image
from starlette.responses import JSONResponse, Response
from starlette.routing import Route

BUCKET = os.environ.get("LAB_BUCKET", "")
STORE = Path(os.environ.get("LAB_STORE", Path(__file__).resolve().parent.parent / "projects"))
PROJECT = os.environ.get("LAB_GEMINI", "")
DAY = float(os.environ.get("LAB_GEMINI_DAY", "10"))
MODEL = os.environ.get("LAB_GEMINI_MODEL", "gemini-nano-banana-3")
http = httpx.AsyncClient(follow_redirects=True, timeout=25, headers={"User-Agent": "graphics-lab/1.0"})
MET = "https://collectionapi.metmuseum.org/public/collection/v1"
CMA = "https://openaccess-api.clevelandart.org/api/artworks"
WEL = "https://api.wellcomecollection.org/catalogue/v2/images"
WIKI = "https://commons.wikimedia.org/w/api.php"
OV = "https://api.openverse.org/v1/images"
# Full pictures are only fetched from places these collections really keep them.
HOSTS = ("images.metmuseum.org", "images2.metmuseum.org", "openaccess-cdn.clevelandart.org", "iiif.wellcomecollection.org", "live.staticflickr.com", "upload.wikimedia.org", "thumb.wikimedia.org", "ids.si.edu",
         "images.rawpixel.com", "img.rawpixel.com", "lh3.googleusercontent.com", "iiif.micrio.nl", "images.phylopic.org", "cdn.stocksnap.io",
         "pd.w.org", "images.nypl.org", "iiif.nypl.org", "api.nypl.org", "collectionapi.metmuseum.org",
         "nappy.co", "images.nappy.co", "images.sciencemuseumgroup.org.uk", "coimages.sciencemuseumgroup.org.uk", "content.eol.org")
FREE = {"cc0": "CC0", "pdm": "Public domain"}


class Bad(Exception):
    pass


def guard(fn):
    async def wrap(request):
        try:
            return await fn(request)
        except Bad as e:
            return JSONResponse({"error": str(e)}, 400)
        except (httpx.HTTPError, ValueError, KeyError) as e:
            print("find failed:", type(e).__name__, str(e)[:300], file=sys.stderr)
            return JSONResponse({"error": "That service did not answer. Try again in a moment."}, 502)
    return wrap


async def get(url, **params):
    r = await http.get(url, params=params or None)
    if r.status_code == 429:
        raise Bad("That collection is busy. Wait a minute and search again.")
    r.raise_for_status()
    return r.json()


# ---- free art
def from_met(o):
    if not o.get("isPublicDomain") or not o.get("primaryImage"):
        return None
    return {"id": f"met-{o['objectID']}", "title": o.get("title") or "Untitled", "by": o.get("artistDisplayName") or o.get("culture") or "", "date": o.get("objectDate", ""),
            "where": "The Met", "license": "CC0", "page": o.get("objectURL", ""), "full": o["primaryImage"], "small": o.get("primaryImageSmall") or o["primaryImage"]}


def from_cma(o):
    im = o.get("images") or {}
    if o.get("share_license_status") != "CC0" or not (im.get("web") or {}).get("url"):
        return None
    by = ((o.get("creators") or [{}])[0].get("description") or "").split(" (")[0]
    return {"id": f"cma-{o['id']}", "title": o.get("title") or "Untitled", "by": by, "date": o.get("creation_date") or "", "where": "Cleveland Museum of Art", "license": "CC0",
            "page": o.get("url", ""), "full": (im.get("print") or im["web"])["url"], "small": im["web"]["url"]}


def from_wel(o):
    at = next((x for x in o.get("locations", []) if (x.get("license") or {}).get("id") in ("cc-0", "pdm") and x.get("url", "").endswith("/info.json")), None)
    if not at:
        return None
    base = at["url"][:-len("info.json")]
    return {"id": f"wel-{o['id']}", "title": (o.get("source") or {}).get("title") or "Untitled", "by": "", "date": "", "where": "Wellcome Collection", "license": "CC0" if at["license"]["id"] == "cc-0" else "Public domain",
            "page": f"https://wellcomecollection.org/works/{(o.get('source') or {}).get('id', '')}", "full": base + "full/!2400,2400/0/default.jpg", "small": base + "full/!400,400/0/default.jpg"}


def from_wiki(o):
    im = (o.get("imageinfo") or [{}])[0]
    meta = {k: re.sub(r"<[^>]+>", "", str(v.get("value", ""))).strip() for k, v in (im.get("extmetadata") or {}).items()}
    lic = meta.get("License", "").lower()
    if im.get("mime") not in ("image/jpeg", "image/png") or not (lic == "cc0" or lic == "pd" or lic.startswith("pd-")) or not im.get("thumburl"):
        return None
    small = im["thumburl"].split("?")[0]      # Wikimedia asks tools to take its ready-made sizes, not the originals
    full = small.replace("/330px-", "/1920px-") if im.get("width", 0) > 1920 else im["url"].split("?")[0]
    return {"id": f"wiki-{o['pageid']}", "title": re.sub(r"^File:|\.\w+$", "", o.get("title", "Untitled")), "by": meta.get("Artist", "")[:80], "date": "", "where": "Wikimedia Commons",
            "license": "CC0" if lic == "cc0" else "Public domain", "page": im.get("descriptionurl", ""), "full": full, "small": small}


def from_ov(o):
    if o.get("license") not in FREE or o.get("mature"):
        return None
    return {"id": f"ov-{o['id']}", "title": o.get("title") or "Untitled", "by": o.get("creator") or "", "date": "", "where": (o.get("source") or "Openverse").replace("_", " ").title(),
            "license": FREE[o["license"]], "page": o.get("foreign_landing_url") or "", "full": o.get("url") or "", "small": f"{OV}/{o['id']}/thumb/"}


async def met(q, page, wide):
    ids = (await get(f"{MET}.1/search", hasImages="true", isPublicDomain="true", q=q, limit=16, offset=page * 16)).get("objectIDs") or []

    async def one(i):
        try:
            return from_met(await get(f"{MET}/objects/{i}"))
        except (httpx.HTTPError, ValueError, KeyError, Bad):
            return None
    return [x for x in await asyncio.gather(*[one(i) for i in ids[:16]]) if x]


async def cma(q, page, wide):
    d = await get(f"{CMA}/", q=q, cc0=1, has_image=1, limit=16, skip=page * 16, fields="id,title,images,creators,share_license_status,url,creation_date")
    return [x for x in map(from_cma, d.get("data", [])) if x]


async def wel(q, page, wide):
    d = await get(WEL, query=q, pageSize=16, page=page + 1, **{"locations.license": "cc-0,pdm" if wide else "cc-0"})
    return [x for x in map(from_wel, d.get("results", [])) if x]


INFO = dict(action="query", format="json", prop="imageinfo", iiprop="url|extmetadata|size|mime", iiurlwidth=330, iiextmetadatafilter="License|Artist")


async def wiki(q, page, wide):
    free = "haswbstatement:P275=Q6938433" + ("|P6216=Q19652" if wide else "")
    d = await get(WIKI, **INFO, generator="search", gsrnamespace=6, gsrlimit=16, gsroffset=page * 16, gsrsearch=f"{q} filetype:bitmap {free}")
    if "error" in d:
        raise Bad("Wikimedia is busy")
    return [x for x in map(from_wiki, sorted((d.get("query") or {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))) if x]


async def ov(q, page, wide):
    d = await get(f"{OV}/", q=q, license="cc0,pdm" if wide else "cc0", page_size=20, page=page + 1, mature="false")
    return [x for x in map(from_ov, d.get("results", [])) if x]


SOURCES = {"met": met, "cma": cma, "wiki": wiki, "wel": wel, "ov": ov}
MAIN = ["met", "cma", "wiki", "wel"]      # Openverse allows an unregistered tool ten searches a day, so it is only asked by name
seen, known = {}, {}          # searches, and the checked record behind every result, for an hour


@guard
async def art(request):
    p = request.query_params
    q, where, wide = p.get("q", "").strip()[:80], p.get("from", "all"), p.get("wide") == "1"
    page = int(p.get("page", "0")) if p.get("page", "0").isdigit() else 0
    if not q:
        raise Bad("Type what you are looking for")
    if where != "all" and where not in SOURCES:
        raise Bad("There is no such collection")
    key = (q.lower(), where, wide, page)
    if key not in seen or time.time() - seen[key][0] > 3600:
        names = MAIN if where == "all" else [where]
        jobs = [asyncio.wait_for(SOURCES[n](q, page, wide), 20) for n in names]
        got = await asyncio.gather(*jobs, return_exceptions=True)
        lists, quiet = [g for g in got if isinstance(g, list)], [n for n, g in zip(names, got) if not isinstance(g, list)]
        if not lists:
            if where == "ov" and isinstance(got[0], Bad):
                raise Bad("Openverse has had its ten free searches for today. The other collections still work.")
            raise Bad("The collections did not answer. Try again in a minute.")
        # one from each in turn, so no collection buries the others
        items = [g[i] for i in range(max(map(len, lists), default=0)) for g in lists if i < len(g) and (wide or g[i]["license"] == "CC0")]
        if len(known) > 6000:
            known.clear()
        known.update({x["id"]: (time.time(), x) for x in items})
        out = {"items": [{k: v for k, v in x.items() if k not in ("full", "small")} for x in items], "quiet": quiet}
        if quiet:
            return JSONResponse(out)
        if len(seen) > 300:
            seen.clear()
        seen[key] = (time.time(), out)
    return JSONResponse(seen[key][1])


async def record(i):
    if i in known and time.time() - known[i][0] < 3600:
        return known[i][1]
    kind, _, n = i.partition("-")
    if kind == "met" and n.isdigit():
        return from_met(await get(f"{MET}/objects/{n}"))
    if kind == "cma" and n.isdigit():
        return from_cma((await get(f"{CMA}/{n}"))["data"])
    if kind == "wel" and n.isalnum():
        return from_wel(await get(f"{WEL}/{n}"))
    if kind == "wiki" and n.isdigit():
        return from_wiki(next(iter((await get(WIKI, **INFO, pageids=n))["query"]["pages"].values())))
    if kind == "ov" and re.fullmatch(r"[0-9a-f-]{36}", n):
        return from_ov(await get(f"{OV}/{n}/"))
    return None


def allowed(u):
    p = urlparse(u)
    return p.scheme == "https" and p.hostname in HOSTS and p.port in (None, 443)


async def fetch(u, cap=40 * 1024 * 1024, hosts=allowed):
    """Follow redirects by hand, so a picture cannot lead somewhere it should not."""
    for _ in range(4):
        if not hosts(u):
            return None
        async with http.stream("GET", u, follow_redirects=False) as r:
            if r.is_redirect:
                u = str(r.next_request.url)
                continue
            if r.status_code != 200:
                return None
            data = bytearray()
            async for b in r.aiter_bytes():
                data += b
                if len(data) > cap:
                    return None
            return bytes(data)
    return None


def shrink(data, side):
    im = Image.open(io.BytesIO(data))
    im.draft("RGB", (side, side))
    im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB")
    im.thumbnail((side, side), Image.LANCZOS)
    b = io.BytesIO()
    im.save(b, "WEBP", quality=90 if side > 800 else 80)
    return b.getvalue()


thumb = lambda u: allowed(u) or urlparse(u).scheme == "https" and urlparse(u).hostname == "api.openverse.org"


@guard
async def art_pic(request):
    x = await record(request.path_params["id"])
    if not x:
        return JSONResponse({"error": "That picture is not free to use, so it was not added"}, 404)
    small = request.query_params.get("small") == "1"
    first, then = (x["small"], x["full"]) if small else (x["full"], x["small"])
    data = await fetch(first, hosts=thumb) or await fetch(then, hosts=thumb)
    if not data:
        raise Bad("The collection did not send that picture. Try another.")
    try:
        out = await asyncio.to_thread(shrink, data, 420 if small else 2400)
    except Exception:
        raise Bad("That picture could not be read. Try another.")
    return Response(out, media_type="image/webp", headers={"Cache-Control": "private, max-age=86400"})


# ---- Gemini. Prices are Google's list prices for this model in December 2026, in dollars.
PRICE = {"1K": .034, "2K": .05, "4K": .113}
SHAPES = ["1:1", "3:2", "2:3", "4:3", "3:4", "5:4", "4:5", "16:9", "9:16", "21:9"]
SPLIT = ("Decompose this scene into separate raster layers in back-to-front order: first return one opaque inpainted background plate with the foreground subjects removed, "
         "then return each foreground subject as its own separate image with a transparent background, preserving canvas alignment.")
spending = asyncio.Lock()
creds = None


def token():
    """Cloud Run signs in as itself. Nothing is stored. LAB_GCP_TOKEN is for a short local test."""
    global creds
    if os.environ.get("LAB_GCP_TOKEN"):
        return os.environ["LAB_GCP_TOKEN"]
    import google.auth
    from google.auth.transport.requests import Request
    if creds is None:
        creds, _ = google.auth.default(scopes=["https://www.googleapis.com/auth/cloud-platform"])
    if not creds.valid:
        creds.refresh(Request())
    return creds.token


def bucket():
    from google.cloud import storage
    return storage.Client().bucket(BUCKET)


def save(name, data, kind, meta=None):
    if BUCKET:
        b = bucket().blob("made/" + name)
        b.metadata = meta
        b.upload_from_string(data, kind)
    else:
        (STORE / "made").mkdir(parents=True, exist_ok=True)
        (STORE / "made" / name).write_bytes(data)
        if meta:
            (STORE / "made" / (name + ".meta")).write_text(json.dumps(meta))


def load(name):
    if BUCKET:
        b = bucket().blob("made/" + name)
        return b.download_as_bytes() if b.exists() else None
    p = STORE / "made" / name
    return p.read_bytes() if p.exists() else None


charge = None   # set by members.py: members pay with their own pictures


def history(who=""):
    if BUCKET:
        rows = [{"id": b.name[5:-5], "at": b.updated.isoformat(), **(b.metadata or {})} for b in bucket().list_blobs(prefix="made/") if b.name.endswith(".webp")]
    else:
        rows = [{"id": p.stem, "at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(p.stat().st_mtime)), **(json.loads(Path(str(p) + ".meta").read_text()) if Path(str(p) + ".meta").exists() else {})}
                for p in (STORE / "made").glob("*.webp")]
    return sorted(({k: v for k, v in r.items() if k != "who"} for r in rows if r.get("who", "") == who), key=lambda r: r["at"], reverse=True)[:200]


today = lambda: time.strftime("%Y-%m-%d", time.gmtime())
spent = lambda: json.loads(load(f"spent-{today()}.json") or b"{}").get("usd", 0.0)


async def spend(usd, limit=False):
    async with spending:
        now = await asyncio.to_thread(spent)
        if limit and now + usd > DAY:
            raise Bad(f"Today's Gemini limit is ${DAY:g} and ${now:.2f} is used. It starts again tomorrow.")
        now = max(0, now + usd)
        await asyncio.to_thread(save, f"spent-{today()}.json", json.dumps({"usd": round(now, 4)}).encode(), "application/json")
        return now


def cost(use):
    out = {m["modality"]: m.get("tokenCount", 0) for m in use.get("candidatesTokensDetails", [])}
    return (use.get("promptTokenCount", 0) * 1.5 + (use.get("thoughtsTokenCount", 0) + out.get("TEXT", 0)) * 7.5 + out.get("IMAGE", 0) * 30) / 1e6


STYLES = json.loads((Path(__file__).resolve().parent.parent / "web" / "styles.json").read_text())
PRESET = {p["id"]: p for p in STYLES["presets"]}
MADE = {"Flat graphic": "Flat screen print graphic with crisp edges and at most five ink colours.", "Worn print": "Screen print on old cloth, soft cracked ink and a little fading.", "Poster": "Printed poster with real paper grain, the design filling the sheet.",
        "Sticker": "Die cut vinyl sticker with an even white edge all round.", "Embroidery": "Made entirely of dense embroidery thread with visible stitches.", "Neon": "Made of real glass neon tubes on a dark wall.", "Enamel pin": "Hard enamel pin with raised metal lines.",
        "Riso print": "Two colour risograph print with grain and slightly shifted inks.", "3D object": "A real object made in glossy plastic and metal, soft studio light."}
DRAWN = {"Cartoon": "a clean modern cartoon with bold outlines and flat colour", "Comic book": "a printed comic book panel with ink lines and halftone dots", "Clay": "a stop motion clay model scene with finger marks", "Toy figures": "plastic toy figures in a small model set",
         "Pixel art": "16 bit pixel art", "Pencil": "a loose pencil drawing on white paper", "Paper cut": "layered cut paper with small shadows", "Old engraving": "a black and white newspaper engraving", "Felt puppets": "hand sewn felt puppets on a small stage", "Oil painting": "a thick brush oil painting with exaggerated shapes"}
QUOTED = ("word", "line", "number", "month")


def preset_prompt(d):
    """A filled in preset, as the words Gemini gets. The website and the command line both come through here."""
    p = PRESET.get(str(d.get("style")))
    if not p:
        raise Bad("I do not have that preset")
    b = d.get("blanks") if isinstance(d.get("blanks"), dict) else {}
    says = {k: re.sub(r'[\s"{}]+', " ", str(b.get(k) if b.get(k) is not None else v)).strip()[:90] for k, v in p["start"].items()}
    if "word" in says and not says["word"]:
        raise Bad("Type the main words first")
    text = p["say"]
    for k, v in says.items():
        text = text.replace("{" + k + "}", (f'"{v}"' if v else "no words") if k in QUOTED else v or "anything that fits")
    words = [says[k] for k in QUOTED if says.get(k)]
    ground = STYLES["grounds"].get(d.get("ground") or p["ground"], STYLES["grounds"]["paper"])
    colours = re.sub(r"[^\w ,#]+", " ", str(d.get("colours") or "")).strip()[:80]
    return (f"{text}. {MADE.get(d.get('made'), MADE['Flat graphic'])} " + (f"Main colours: {colours}. " if colours else "")
            + ("On a transparent background with nothing behind it. " if d.get("clear") else f"On a plain {ground}. ")
            + "One idea, centred, with generous empty space around it. The standard of the best streetwear graphics: simple, exact, a little funny. "
            + "Spell these exactly, letter for letter: " + ", ".join(f'"{w}"' for w in words) + ". Add other small text only if the description asks for it. "
            + "No shirt, no mock-up, no border around the picture, no signature, no brand names or logos.")


def star_prompt(d):
    """Puts someone into a meme. Always redrawn, never photo real, so nobody can mistake it for a photo of a thing that happened."""
    look, who = DRAWN.get(d.get("made")), re.sub(r"[^\w ,'-]+", " ", str(d.get("who") or "")).strip()[:80]
    if not look:
        raise Bad("Pick how it should be drawn")
    if d.get("yes") is not True:
        raise Bad("Tick the box first. Only use yourself, or an adult who said yes.")
    return (f"The first picture is a meme. The second picture shows a person or a character. Redraw the whole first picture as {look}, and give the part of {who or 'the main person'} to the one from the second picture. "
            "Keep the scene, the framing, the poses and the expressions of the first picture so the joke still reads. Keep the second one recognisable by hair, glasses, beard, colours and clothing, but drawn in this style. "
            "Everything must clearly be a drawing or a model, never a realistic photograph. Everyone keeps ordinary clothes. Nothing sexual, no injuries, no weapons, drugs or hateful symbols that were not in the first picture. "
            "If the second picture shows a child, do not make a picture. Fill the whole frame to every edge, with no border, panel frame or margin. Leave out all words, captions and watermarks.")


def request_for(d):
    """Turn what the studio sent into a Gemini request, and the most it is likely to cost."""
    task, prompt, size = d.get("task", "make"), str(d.get("prompt", "")).strip()[:4000], d.get("size", "1K")
    if task == "style":
        prompt = preset_prompt(d)
    if task == "star":
        prompt = star_prompt(d)
        if len(d.get("refs") or []) != 2:
            raise Bad("Pick a meme and one picture of who should be in it")
    if task not in ("make", "change", "layers", "style", "star"):
        raise Bad("Pick what Gemini should do")
    if size not in PRICE:
        raise Bad("Pick a size")
    if task != "layers" and not prompt:
        raise Bad("Say what you need first")
    refs = d.get("refs") or []
    if not isinstance(refs, list) or len(refs) > 4 or task not in ("make", "style") and not refs:
        raise Bad("Pick a picture on the board first" if not refs else "Four guide pictures at most")
    parts = []
    for r in refs:
        m = re.fullmatch(r"data:(image/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)", str(r))
        if not m:
            raise Bad("That guide picture could not be read")
        parts.append({"inlineData": {"mimeType": m[1], "data": m[2]}})
    look = {"imageSize": size, "imageOutputOptions": {"mimeType": "image/png"}}
    if task == "layers":
        parts.append({"text": SPLIT})
        return {"contents": [{"role": "user", "parts": parts}], "generationConfig": {"responseModalities": ["TEXT", "IMAGE"], "thinkingConfig": {"thinkingLevel": "HIGH"}, "imageConfig": look}}, PRICE[size] * 7
    parts.append({"text": prompt})
    if d.get("shape") in SHAPES:
        look["aspectRatio"] = d["shape"]
    look["background"] = "TRANSPARENT" if d.get("clear") else "OPAQUE"
    return {"contents": [{"role": "user", "parts": parts}], "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": look}}, PRICE[size] + .01


async def ask(body):
    head = {"Authorization": "Bearer " + await asyncio.to_thread(token)}
    url = f"https://aiplatform.googleapis.com/v1/projects/{PROJECT}/locations/global/publishers/google/models/{MODEL}:generateContent"
    for wait in (6, 14, 0):   # Google shares its picture machines, so a busy answer often clears in seconds. Nothing is charged for it.
        r = await http.post(url, json=body, headers=head, timeout=280)
        if r.status_code != 429 or not wait:
            break
        await asyncio.sleep(wait)
    if r.status_code != 200:
        print("gemini failed:", r.status_code, r.text[:500], file=sys.stderr)
        raise Bad({429: "Gemini is busy. Wait a minute and try again.", 401: "The lab could not sign in to Gemini.", 403: "The lab is not allowed to use Gemini yet."}.get(r.status_code, "Gemini could not make that. Try different words."))
    d = r.json()
    c = (d.get("candidates") or [{}])[0]
    pics = [base64.b64decode(p["inlineData"]["data"]) for p in (c.get("content") or {}).get("parts", []) if p.get("inlineData") and not p.get("thought")]
    return pics, cost(d.get("usageMetadata", {}))


def pack(png):
    im = Image.open(io.BytesIO(png))
    im = im.convert("RGBA" if "A" in im.getbands() else "RGB")
    b = io.BytesIO()
    im.save(b, "WEBP", quality=94, method=4)
    return b.getvalue(), im.width, im.height


async def generate(d, bought=False):
    """Make the pictures inside the daily limit. Returns [(webp, width, height)], what it cost, and fills d with the day's total."""
    body, each = request_for(d)
    n = 1 if d.get("task") in ("change", "layers", "star") else max(1, min(4, int(d.get("count") or 1)))
    held = each * n
    await spend(held, limit=not bought)          # held first, so two windows cannot run past the limit together
    real = 0.0
    try:
        got = await asyncio.gather(*[ask(body) for _ in range(n)], return_exceptions=True)
        good = [g for g in got if not isinstance(g, BaseException)]
        real = sum(g[1] for g in good)
    finally:
        d["total"] = await spend(real - held)
    if not good:
        raise got[0]
    d["missed"] = len(got) - len(good)
    out = [await asyncio.to_thread(pack, p) for pics, _ in good for p in pics]
    if not out:
        raise Bad("Gemini did not send a picture back. It may have refused the words. Try saying it another way.")
    return out, real


@guard
async def gemini(request):
    if not PROJECT:
        raise Bad("Gemini is not set up in this copy of the lab")
    d = await request.json()
    if not isinstance(d, dict):
        raise Bad("That could not be read")
    me = request.scope.get("member")
    got, real = await (charge({"id": me}, d) if me else generate(d))
    out = []
    for data, w, h in got:
        i = uuid.uuid4().hex
        await asyncio.to_thread(save, i + ".webp", data, "image/webp", {"words": str(d.get("label") or d.get("prompt") or "Split into layers")[:200], "task": d.get("task", "make"), "clear": "1" if d.get("clear") else "", "who": me or ""})
        out.append({"id": i, "w": w, "h": h})
    return JSONResponse({"items": out, "cost": round(real, 4), "today": round(d["total"], 4), "limit": DAY, "missed": d["missed"]})


@guard
async def made(request):
    i = request.path_params.get("id")
    if i is None:
        if not PROJECT:
            return JSONResponse({"items": [], "today": 0, "limit": 0})
        rows, now = await asyncio.gather(asyncio.to_thread(history, request.scope.get("member") or ""), asyncio.to_thread(spent))
        return JSONResponse({"items": rows, "today": 0 if request.scope.get("member") else now, "limit": 0 if request.scope.get("member") else DAY})
    data = await asyncio.to_thread(load, i + ".webp") if re.fullmatch(r"[0-9a-f]{32}", i) else None
    if not data:
        return JSONResponse({"error": "That picture is gone"}, 404)
    if request.query_params.get("small") == "1":
        data = await asyncio.to_thread(shrink, data, 420)
    return Response(data, media_type="image/webp", headers={"Cache-Control": "private, max-age=604800"})


routes = [Route("/api/art", art), Route("/api/art/{id}", art_pic), Route("/api/gemini", gemini, methods=["POST"]), Route("/api/made", made), Route("/api/made/{id}", made)]
