"""Lets any program or AI make designs with the lab: a plain web call, an OpenAPI description and an MCP server.

The studio draws in a browser, so one hidden browser is kept open here and handed one job at a time.
Nothing here opens an address it is given, sends a post or a payment, or stores a key.
"""
import asyncio, atexit, base64, itertools, json, os, re, secrets, shutil, signal, tempfile, time
from pathlib import Path

import websockets
from starlette.responses import JSONResponse, Response
from starlette.routing import Route

import gate

CHROME = os.environ.get("CHROME_BIN") or next((p for p in (shutil.which("chromium"), shutil.which("google-chrome"), "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome") if p and Path(p).exists()), "")
PORT = os.environ.get("PORT", "8950")
KEY = os.environ.get("LAB_AGENT_KEY", "")
CLOUD = bool(os.environ.get("K_SERVICE"))
LOCAL = {"localhost", "127.0.0.1", "[::1]", "testserver"}
LIMIT, IDLE = 240, 600
VERSION = "1.0.0"


class Browser:
    """One hidden Chrome, opened on the first job, closed after ten quiet minutes, restarted if a job hangs."""
    def __init__(self):
        self.lock, self.proc, self.ws, self.dir, self.ids, self.timer, self.port = asyncio.Lock(), None, None, None, itertools.count(1), None, PORT

    async def open(self):
        if self.proc and self.proc.returncode is None and self.ws:
            return
        await self.close()
        if not CHROME:
            raise RuntimeError("Chrome was not found on this computer, so the lab cannot draw without a window")
        await asyncio.to_thread(tidy)
        self.dir = tempfile.mkdtemp(prefix=f"lab-agent-{os.getpid()}-")
        flags = ["--headless=new", "--remote-debugging-port=0", f"--user-data-dir={self.dir}", "--no-first-run", "--no-default-browser-check", "--mute-audio", "--hide-scrollbars",
                 "--disable-extensions", "--disable-background-networking", "--disk-cache-size=1", "--window-size=1200,900"]
        if CLOUD or os.environ.get("CHROME_NO_SANDBOX"):   # the container is the sandbox, and has no graphics card
            flags += ["--no-sandbox", "--disable-dev-shm-usage", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
        self.proc = await asyncio.create_subprocess_exec(CHROME, *flags, "about:blank", stdout=asyncio.subprocess.DEVNULL, stderr=asyncio.subprocess.DEVNULL)
        spot = Path(self.dir, "DevToolsActivePort")
        for _ in range(300):
            if spot.exists() and len(spot.read_text().split("\n")) > 1:
                break
            if self.proc.returncode is not None:
                raise RuntimeError("The hidden browser closed before it started")
            await asyncio.sleep(.1)
        else:
            raise RuntimeError("The hidden browser did not start")
        port, path = spot.read_text().split("\n")[:2]
        self.ws = await websockets.connect(f"ws://127.0.0.1:{port}{path}", max_size=None, ping_interval=None, compression=None, open_timeout=20)
        self.session = None
        target = (await self.send("Target.createTarget", url="about:blank"))["targetId"]
        self.session = (await self.send("Target.attachToTarget", targetId=target, flatten=True))["sessionId"]
        if gate.active:   # the hidden browser signs in like any visitor
            await self.send("Network.setCookie", name=gate.COOKIE, value=gate.active.ticket(), url=f"https://127.0.0.1:{self.port}/", path="/", secure=True, httpOnly=True, sameSite="Lax")
        await self.send("Page.navigate", url=f"http://127.0.0.1:{self.port}/?headless=1")
        for _ in range(600):
            if await self.run("document.title==='ready'&&!!window.lab"):
                return
            await asyncio.sleep(.1)
        raise RuntimeError("The studio did not open")

    async def send(self, method, **params):
        i = next(self.ids)
        msg = {"id": i, "method": method, "params": params}
        if self.session:
            msg["sessionId"] = self.session
        await self.ws.send(json.dumps(msg))
        while True:
            r = json.loads(await self.ws.recv())
            if r.get("id") == i:
                if "error" in r:
                    raise RuntimeError(r["error"].get("message", "The hidden browser said no"))
                return r["result"]

    async def run(self, code):
        r = await self.send("Runtime.evaluate", expression=code, awaitPromise=True, returnByValue=True)
        if "exceptionDetails" in r:
            e = r["exceptionDetails"]
            raise ValueError((e.get("exception", {}).get("description") or e.get("text", "That did not work")).split("\n")[0].replace("Error: ", "", 1))
        return r["result"].get("value")

    async def job(self, spec):
        async with self.lock:
            if self.timer:
                self.timer.cancel()
            try:
                async def work():
                    await self.open()
                    # answers come back wrapped, so a refused job is told apart from a broken browser
                    return await self.run("lab.agent(" + json.dumps(spec).replace("\u2028", " ").replace("\u2029", " ") + ")")
                return await asyncio.wait_for(work(), LIMIT)
            except ValueError:
                raise
            except asyncio.TimeoutError:
                await self.close()
                raise RuntimeError("That took longer than four minutes, so it was stopped")
            except (OSError, RuntimeError, websockets.WebSocketException) as e:
                await self.close()
                raise RuntimeError(str(e) or "The hidden browser stopped. Try again.")
            finally:
                self.timer = asyncio.create_task(self.later())

    async def later(self):
        await asyncio.sleep(IDLE)
        async with self.lock:
            await self.close()

    async def close(self):
        ws, self.ws, p, self.proc, d, self.dir = self.ws, None, self.proc, None, self.dir, None
        if ws:
            try:
                await asyncio.wait_for(ws.close(), 3)
            except Exception:
                pass
        if p and p.returncode is None:
            p.kill()
            await p.wait()
        if d:
            shutil.rmtree(d, ignore_errors=True)


def alive(pid):
    try:
        os.kill(pid, 0)
        return True
    except ProcessLookupError:
        return False
    except PermissionError:
        return True


def tidy():
    """A lab that was stopped suddenly leaves its hidden browser running and about 140 MB behind. Close and clear those, never one whose lab is still up."""
    for d in Path(tempfile.gettempdir()).glob("lab-agent-*-*"):
        owner = d.name.split("-")[2]
        if not owner.isdigit() or int(owner) == os.getpid() or alive(int(owner)):
            continue
        try:   # Chrome keeps its own number in this link
            pid = int(os.readlink(d / "SingletonLock").rpartition("-")[2])
            os.kill(pid, signal.SIGTERM)
            for _ in range(30):
                if not alive(pid):
                    break
                time.sleep(.1)
        except (OSError, ValueError):
            pass
        shutil.rmtree(d, ignore_errors=True)


browser = Browser()


@atexit.register
def shut():
    """The same when the lab stops normally, before anything is left behind."""
    if browser.proc and browser.proc.returncode is None:
        try:
            os.kill(browser.proc.pid, signal.SIGKILL)
        except OSError:
            pass
    if browser.dir:
        time.sleep(.3)
        shutil.rmtree(browser.dir, ignore_errors=True)
STASH = []  # set by app.py in the cloud: (save, load)
kept = {}   # finished files waiting to be collected: name: (time, type, filename, bytes)


def allowed(request):
    host = request.headers.get("host", "").rsplit(":", 1)[0]
    if not CLOUD and host not in LOCAL:   # another website cannot reach the copy on this Mac by borrowing its address
        return JSONResponse({"error": "Not allowed"}, 403)
    given = request.headers.get("x-lab-key") or request.headers.get("authorization", "")[7:]
    if KEY and not secrets.compare_digest(given.encode(), KEY.encode()):
        return JSONResponse({"error": "This lab needs its key"}, 401)


def keep(request, f):
    now = time.time()
    for k in [k for k, v in kept.items() if now - v[0] > 3600]:
        del kept[k]
    data = base64.b64decode(f["data"])
    while kept and sum(len(v[3]) for v in kept.values()) + len(data) > 300 * 1024 * 1024:
        del kept[next(iter(kept))]
    k = secrets.token_urlsafe(24)
    kept[k] = (now, f["type"], f["name"], data)
    if STASH:   # two copies of the site can be running, and the link may land on the other one
        STASH[0](k, f["type"], f["name"], data)
    scheme = "https" if CLOUD else request.url.scheme
    return f"{scheme}://{request.headers['host']}/api/agent/file/{k}"


async def spec_of(request):
    s = json.loads(await request.body())
    if not isinstance(s, dict):
        raise ValueError("Send one job as a JSON object")
    return s


async def agent(request):
    if no := allowed(request):
        return no
    try:
        s = await spec_of(request)
        links = s.pop("links", False)
        r = await browser.job(s)
    except (ValueError, TypeError) as e:
        return JSONResponse({"error": str(e)}, 400)
    except RuntimeError as e:
        return JSONResponse({"error": str(e)}, 503)
    if links:
        for f in r.get("files", []):
            f["url"] = keep(request, f)
            del f["data"]
    return JSONResponse(r)


async def file(request):
    k = request.path_params["key"]
    v = kept.get(k)
    if not v and STASH and re.fullmatch(r"[\w-]{20,60}", k):
        v = await asyncio.to_thread(STASH[1], k)
    if not v or time.time() - v[0] > 3600:
        return JSONResponse({"error": "That file has gone. Files are kept for an hour."}, 404)
    safe = "".join(c for c in v[2] if c.isascii() and (c.isalnum() or c in " .-_"))
    return Response(v[3], media_type=v[1], headers={"Content-Disposition": f'inline; filename="{safe}"', "Content-Security-Policy": "sandbox"})


KINDS = ["posters", "poster styles", "designs", "presets", "looks", "effects", "cutouts", "art", "mockups", "memories", "fonts", "formats", "drawings", "quotes", "patterns", "objects", "collage", "treatments", "workflows", "community", "memes", "blank memes", "emojis", "stickers", "teams", "free art"]
S = lambda d, **k: {"type": "string", "description": d, **k}
L = lambda d, t="string": {"type": "array", "items": {"type": t}, "description": d}
LAYER = {"type": "object", "required": ["t", "x", "y", "w", "h"], "properties": {
    "t": S("t words, i picture, b block, c cutout, g drawing, p pattern, o letters made of objects, s sticker, e emoji", enum=list("tibcgpose")), **{k: {"type": "number", "description": "Part of the board, 0 to 1"} for k in "xywh"},
    "text": S("Words, for t, o and s"), "small": S("Small words on a sticker"), "shape": S("Sticker shape for s, from list stickers"), "trim": S("Second sticker colour, #rrggbb"), "f": S("Font name for t, object font for o"), "ink": S("Letter colour, #rrggbb"), "al": S("l for left, r for right. Leave out for centre"), "src": S("Picture name from the lab or a data URI, for i"),
    "name": S("Cutout name for c, emoji name for e"), "fill": S("Block colour, #rrggbb"), "round": {"type": "number", "description": "Round corners, 0 to 100"}, "type": S("Drawing name, for g"), "colors": L("Drawing colours"), "rot": {"type": "number"}, "id": S("Pattern name, for p"), "c": L("Pattern colours, #rrggbb"), "set": {"type": "object", "description": "Extra settings. For o: curve, bend, tilt, bounce, mix, spacing, shadow. For p: zoom, turn, k, rough, repeat"}}}
MAKE = {"type": "object", "properties": {
    "workflow": S("A finished job by id, from list workflows. The quickest way to a good result. Send words with it"), "community": S("Id of a design shared by another member, from list community"), "big": S("The words in letters made of things, for a design or workflow that has them"),
    "design": S("Name or id of a design from list"), "words": {"description": "New words for the design: a list in order, null to keep one, or an object of old words to new words", "anyOf": [{"type": "array", "items": {"type": ["string", "null"]}}, {"type": "object", "additionalProperties": {"type": "string"}}]},
    "layers": {"type": "array", "items": LAYER, "description": "Draw from nothing instead of using a design"},
    "poster": {"type": "object", "required": ["system"], "description": "A poster built from separate inks, every part on its own layer. List posters and poster styles first. Put the words in words, in the order the list shows", "properties": {"system": S("Poster system id, from list posters"), "inks": S("Ink set, from list poster styles"), "voice": S("Lettering, from list poster styles"), "finish": S("Paper, from list poster styles. None for clean"), "picture": S("Cutout or art name, or a data URI"), "worn": {"type": "boolean", "description": "Uneven, worn ink"}}},
    "quote": {"type": "object", "description": "A quote card", "properties": {k: S(d) for k, d in {"words": "What they said, exactly", "name": "Their name", "role": "What they do", "show": "Show or place", "style": "Card style from list quotes", "colour": "Colour from list quotes", "portrait": "Picture name or data URI"}.items()}},
    "meme": {"type": "object", "description": "A meme: put words on a popular picture or on one of the lab's own blank formats", "properties": {"name": S("Name from list memes or list blank memes"), "words": L("The words, one for each spot, in reading order"), "style": S("How the words look", enum=["Classic", "Bar on top", "Subtitle", "Label", "Marker", "N3W"])}},
    "collage": {"type": "object", "description": "Lay out cutouts by their real outlines, keeping clear of the words", "properties": {"from": S("Set of pieces, from list collage or a cutout group"), "how": S("Arrangement, from list collage"), "room": S("Space for words: top, bottom, left or right"), "count": {"type": "integer"}, "air": {"type": "number", "description": "0 to 1"}, "tilt": {"type": "number", "description": "Degrees"}, "contrast": {"type": "number", "description": "Big against small, 0 to 1"}, "pick": {"type": "integer", "description": "Different pieces"}, "seed": {"type": "integer", "description": "Different places"}, "match": {"type": "boolean", "description": "Pieces close in colour"}}},
    "treatment": S("Bend a Memories design: a name from list treatments"), "tune": {"type": "object", "description": "Finer Memories controls: weight, zoom, turn, echo, cells, thin, jig, spin, hue"},
    "memory": S("A Memories design from list"), "settings": {"type": "object", "description": "For a Memories design: name, place, date, bg, ink, accent, seed"},
    "board": {"type": "object", "description": "An editable board from an earlier answer"}, "board_back": {"type": "boolean", "description": "Also return the editable board"},
    "pictures": L("Pictures to use: names from the lab, or data URIs. Web addresses are not opened"), "cutouts": L("Cutout names to use"), "look": S("A look for the main picture"), "mockup": S("Also show it on this mock-up"),
    "social": {"description": "all, or a list of format ids. The design is laid out again for each one", "anyOf": [{"type": "string", "enum": ["all"]}, L("Format ids")]}, "mode": S("How to fit each format", enum=["Re-arrange", "Fill", "Whole"]),
    "size": S("Board size, such as Story 9:16, ig-story or 1080 x 1350"), "ground": S("Ground colour, #rrggbb"), "format": S("File type", enum=["png", "jpg", "webp", "pdf", "tiff", "gif", "mp4", "psd", "svg", "films", "parts"]), "scale": {"type": "number", "description": "0.25 to 3"}, "name": S("Name for the files"),
    "onchain": {"type": "object", "description": "Pack a folder for ABX. Nothing is sent or minted", "properties": {k: S(k) for k in ("name", "symbol", "description", "creator", "license")}}}}
LIST = {"type": "object", "required": ["kind"], "properties": {"kind": S("What to list", enum=KINDS), "q": S("Words to look for"), "limit": {"type": "integer", "minimum": 1, "maximum": 400}}}
TOOLS = [{"name": "guide", "title": "How to use the lab", "description": "A short guide to making good designs here. Read it once before the first make.", "inputSchema": {"type": "object", "properties": {}}, "annotations": {"readOnlyHint": True}},
         {"name": "list", "title": "Find designs, cutouts and more", "description": "Search the lab's workflows, designs, looks, effects, cutouts, art, mock-ups, Memories designs, fonts, formats, drawings and quote styles. Kind free art searches open museum collections for CC0 pictures.", "inputSchema": LIST, "annotations": {"readOnlyHint": True}},
         {"name": "make", "title": "Make a design", "description": "Make a finished design and return the files. Start from a workflow if one fits. Or start from a poster system, a design, a meme, a quote, a Memories design, pictures, or your own layers. Can also lay it out again for every social size.", "inputSchema": MAKE, "annotations": {"readOnlyHint": False, "destructiveHint": False, "openWorldHint": False}}]


async def do(what, s):
    """One job, with shared designs filled in on the way."""
    import community
    if what == "list" and s.get("kind") == "community":
        return await asyncio.to_thread(community.find_, s.get("q", ""), s.get("limit", 60))
    if what == "make":
        s, _ = await asyncio.to_thread(community.expand, dict(s))
    return await browser.job({**s, "do": what})


async def openapi(request):
    if no := allowed(request):
        return no
    base = f"{'https' if CLOUD else request.url.scheme}://{request.headers['host']}"
    op = lambda i, about, sch: {"post": {"operationId": i, "summary": about, "requestBody": {"required": True, "content": {"application/json": {"schema": sch}}}, "responses": {"200": {"description": "Done", "content": {"application/json": {"schema": {"type": "object", "properties": {
        "files": {"type": "array", "items": {"type": "object", "properties": {k: S(k) for k in ("name", "type", "url")}}}, "items": {"type": "array", "items": {"type": "object", "properties": {}}}, "guide": S("The guide")}}}}}, "400": {"description": "The job could not be done, and why"}}}}
    return JSONResponse({"openapi": "3.1.0", "info": {"title": "MLow Graphics Lab", "version": VERSION, "description": "Make finished designs, quote cards and social sizes."}, "servers": [{"url": base}],
                         "paths": {f"/api/agent/{t['name']}": op(t["name"], t["description"][:290], t["inputSchema"]) for t in TOOLS}})


async def named(request):
    """The same three jobs at their own addresses, with links in place of file data. ChatGPT actions and most automation tools like this shape."""
    if no := allowed(request):
        return no
    what = request.path_params["what"]
    if what not in ("guide", "list", "make"):
        return JSONResponse({"error": "Use guide, list or make"}, 404)
    try:
        s = json.loads(await request.body() or b"{}")
        r = await do(what, s)
    except (ValueError, TypeError) as e:
        return JSONResponse({"error": str(e)}, 400)
    except RuntimeError as e:
        return JSONResponse({"error": str(e)}, 503)
    for f in r.get("files", []):
        f["url"] = keep(request, f)
        del f["data"]
    return JSONResponse(r)


async def call(request, name, args):
    """One MCP tool call. Small pictures are shown, everything also gets a link."""
    if name not in ("guide", "list", "make"):
        raise LookupError(name)
    if name == "make":
        args = {"format": "jpg", **args}
    r = await do(name, args)
    if name == "guide":
        return [{"type": "text", "text": r["guide"]}]
    show, room = [], 3_000_000
    for f in r.get("files", []):
        if f["type"] in ("image/png", "image/jpeg", "image/webp", "image/gif") and len(f["data"]) < room:
            room -= len(f["data"])
            show.append({"type": "image", "data": f["data"], "mimeType": f["type"]})
        f["url"] = keep(request, f)
        del f["data"]
    return [{"type": "text", "text": json.dumps(r, ensure_ascii=False)}, *show]


async def mcp(request):
    if no := allowed(request):
        return no
    origin = request.headers.get("origin")
    if origin and origin.split("://")[-1] != request.headers.get("host"):
        return JSONResponse({"error": "Not allowed"}, 403)
    if request.method != "POST":
        return Response(status_code=405, headers={"Allow": "POST"})
    say = lambda i, **k: JSONResponse({"jsonrpc": "2.0", "id": i, **k})
    try:
        m = json.loads(await request.body())
    except ValueError:
        return JSONResponse({"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "That was not JSON"}}, 400)
    if not isinstance(m, dict) or "method" not in m:
        return Response(status_code=202) if isinstance(m, dict) else say(None, error={"code": -32600, "message": "Send one message at a time"})
    i, p, k = m.get("id"), m.get("params") or {}, m["method"]
    if i is None:
        return Response(status_code=202)
    if k == "initialize":
        v = p.get("protocolVersion")
        return say(i, result={"protocolVersion": v if v in ("2024-11-05", "2025-03-26", "2025-06-18", "2025-11-25") else "2025-06-18", "capabilities": {"tools": {}}, "serverInfo": {"name": "mlow-graphics-lab", "title": "MLow Graphics Lab", "version": VERSION},
                              "instructions": "Makes finished designs. Fastest: list {kind: workflows, q: one or two plain words}, then make {workflow: id, words: [their words in order]}. Show the picture, then ask what to change. Never guess ids. Call guide for everything else."})
    if k == "ping":
        return say(i, result={})
    if k == "tools/list":
        return say(i, result={"tools": TOOLS})
    if k == "tools/call":
        try:
            return say(i, result={"content": await call(request, p.get("name"), p.get("arguments") or {}), "isError": False})
        except LookupError:
            return say(i, error={"code": -32602, "message": f"No tool called {p.get('name')}"})
        except (ValueError, TypeError, RuntimeError) as e:
            return say(i, result={"content": [{"type": "text", "text": str(e)}], "isError": True})
    return say(i, error={"code": -32601, "message": f"{k} is not supported"})


routes = [Route("/api/agent", agent, methods=["POST"]), Route("/api/agent/file/{key}", file), Route("/api/agent/{what}", named, methods=["POST"]), Route("/openapi.json", openapi), Route("/mcp", mcp, methods=["GET", "POST", "DELETE"])]
