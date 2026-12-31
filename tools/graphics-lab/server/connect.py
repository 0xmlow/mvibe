"""Lets members use their own account inside Claude, ChatGPT, Photoshop and Canva.

/connect is an MCP server for one member at a time. Claude and ChatGPT open a page here, the member says yes, and the app gets its own key.
That key can find things, make designs and spend that member's pictures. It cannot sign them out, delete the account, buy anything or see their boards.
"""
import base64, hashlib, hmac, html, json, re, secrets, time
from urllib.parse import parse_qs, urlencode, urlsplit

from starlette.responses import HTMLResponse, JSONResponse, RedirectResponse, Response
from starlette.routing import Route

import agent, find, gate, members as M
from find import Bad

HOME = M.SITE + "/connect"
DAYS = 90
BACK = re.compile(r"https://claude\.(ai|com)/api/mcp/auth_callback|https://chatgpt\.com/connector/oauth/[\w-]{1,80}|https://chatgpt\.com/connector_platform_oauth_redirect|https://([a-z0-9-]+\.)?(grok\.com|x\.ai|meta\.ai|cursor\.com|vscode\.dev)/[\w./-]{1,160}|http://(localhost|127\.0\.0\.1)(:\d{1,5})?/[\w/-]{0,80}")
OPEN = re.compile(r"/(connect|oauth/(register|authorize|token)|\.well-known/oauth-(protected-resource|authorization-server)(/connect)?|api/agent/file/[\w-]{20,60})")
NO = {"cache-control": "no-store"}
b64 = lambda b: base64.urlsafe_b64encode(b).rstrip(b"=").decode()
sign = lambda s: b64(hmac.new(bytes.fromhex(M.change("salt", lambda d: d or {"salt": secrets.token_hex(32)})["salt"]), b"client:" + s.encode(), "sha256").digest())


async def about(request):
    if "protected" in request.url.path:
        return JSONResponse({"resource": HOME, "authorization_servers": [M.SITE], "bearer_methods_supported": ["header"], "resource_name": "MLow Graphics Lab"}, headers=NO)
    return JSONResponse({"issuer": M.SITE, "authorization_endpoint": M.SITE + "/oauth/authorize", "token_endpoint": M.SITE + "/oauth/token", "registration_endpoint": M.SITE + "/oauth/register", "response_types_supported": ["code"], "grant_types_supported": ["authorization_code"],
                         "code_challenge_methods_supported": ["S256"], "token_endpoint_auth_methods_supported": ["none"], "authorization_response_iss_parameter_supported": True}, headers=NO)


async def register(request):
    """Nothing is stored: the app's number is its own details, signed, so nobody can fill the disk by asking."""
    try:
        d = await M.body(request, 8192)
        uris = d.get("redirect_uris")
        if not isinstance(uris, list) or not 0 < len(uris) < 6 or not all(isinstance(u, str) and BACK.fullmatch(u) for u in uris):
            return JSONResponse({"error": "invalid_redirect_uri", "error_description": "This app is not one the lab knows"}, 400, NO)
        b = b64(json.dumps({"n": re.sub(r"[^\w .-]", "", str(d.get("client_name") or "An app"))[:40], "u": uris}).encode())
        return JSONResponse({"client_id": b + "." + await M.off(sign, b), "client_id_issued_at": int(time.time()), "redirect_uris": uris, "token_endpoint_auth_method": "none", "grant_types": ["authorization_code"], "response_types": ["code"], "client_name": str(d.get("client_name") or "")[:40]}, 201, NO)
    except (Bad, ValueError):
        return JSONResponse({"error": "invalid_client_metadata"}, 400, NO)


async def client(i):
    b, _, s = str(i or "").partition(".")
    if not b or not s.isascii() or not hmac.compare_digest(s, await M.off(sign, b)):
        raise Bad("This app is not set up. Remove it and add it again.")
    return json.loads(base64.urlsafe_b64decode(b + "=" * (-len(b) % 4)))


SHOW = """<h1>Connect</h1><p><b>APP</b> would like to use your lab account, NAME.</p>
<p>It can find designs, make designs and use your AI pictures. It cannot buy anything, change your account or see your saved boards.</p>
<p class="small">You will go back to WHERE. The connection lasts DAYS days.</p>
<form method="post" action="/oauth/authorize">FIELDS<button>Yes, connect it</button></form><p><a href="/">No, take me back</a></p>"""


def fields(q):
    if q.get("response_type") != "code" or q.get("code_challenge_method") != "S256" or not re.fullmatch(r"[\w-]{43}", q.get("code_challenge", "")) or len(q.get("state", "")) > 2000 or q.get("resource", HOME).rstrip("/") != HOME:
        raise Bad("That app asked in a way the lab does not know")


async def authorize(request):
    try:
        if request.method == "POST":
            if request.headers.get("sec-fetch-site") != "same-origin":
                raise Bad("Start again from the app")
            b = b""
            async for part in request.stream():
                b += part
                if len(b) > 16384:
                    raise Bad("That is too large")
            q = {k: v[0] for k, v in parse_qs(b.decode("utf-8", "replace")).items()}
        else:
            q = dict(request.query_params)
        c, to = await client(q.get("client_id")), q.get("redirect_uri", "")
        if to not in c["u"] or not BACK.fullmatch(to):   # checked before anything is sent there
            raise Bad("That app asked to send you somewhere it did not list")
        fields(q)
        p = await M.web_person(request)
        if not p:
            return RedirectResponse("/door?" + urlencode({"then": "/oauth/authorize?" + urlencode(q)}), 303, headers=NO)
        if request.method == "GET":
            keep = "".join(f'<input type="hidden" name="{k}" value="{html.escape(q[k], True)}">' for k in ("client_id", "redirect_uri", "response_type", "code_challenge", "code_challenge_method", "state", "resource") if k in q)
            u = urlsplit(to)
            page = SHOW.replace("DAYS", str(DAYS)).replace("WHERE", html.escape(u.netloc)).replace("APP", html.escape(c["n"])).replace("NAME", html.escape(p["name"])).replace("FIELDS", keep)
            head = {**gate.HEAD, "content-security-policy": gate.HEAD["content-security-policy"].replace("form-action 'self'", f"form-action 'self' {u.scheme}://{u.netloc}")}
            return HTMLResponse(M.sheet("Connect", page), headers=head)
        code = secrets.token_urlsafe(32)
        await M.off(M.change, "f/" + M.sha(code), lambda _: {"until": time.time() + 300, "way": "app", "id": p["id"], "client": M.sha(q["client_id"]), "to": to, "check": q["code_challenge"], "app": c["n"]})
        return RedirectResponse(to + "?" + urlencode({"code": code, "iss": M.SITE, **({"state": q["state"]} if "state" in q else {})}), 303, headers=NO)
    except (Bad, ValueError) as e:
        return HTMLResponse(M.sheet("Connect", f"<h1>Not yet</h1><p>{html.escape(str(e))}</p>"), 400, gate.HEAD)


async def token(request):
    no = lambda e="invalid_grant": JSONResponse({"error": e}, 400, NO)
    b = b""
    async for part in request.stream():
        b += part
        if len(b) > 16384:
            return no("invalid_request")
    q = {k: v[0] for k, v in parse_qs(b.decode("utf-8", "replace")).items()}
    if q.get("grant_type") != "authorization_code":
        return no("unsupported_grant_type")
    name, got = "f/" + M.sha(q.get("code", "")), []

    def once(d):   # a code works one time, even if two people send it together
        got.clear()
        if d and d.get("way") == "app" and not d.get("used"):
            got.append(d)
            return {**d, "used": True}
    await M.off(M.change, name, once)
    f = got[0] if got else None
    if not f or f["until"] < time.time() or f["client"] != M.sha(q.get("client_id", "")) or f["to"] != q.get("redirect_uri") or q.get("resource", HOME).rstrip("/") != HOME:
        return no()
    if not hmac.compare_digest(b64(hashlib.sha256(q.get("code_verifier", "").encode()).digest()), f["check"]):
        return no()
    return JSONResponse({"access_token": await M.off(M.new_key, f["id"], f["app"], DAYS), "token_type": "Bearer", "expires_in": DAYS * 86400}, headers=NO)


S, L = agent.S, agent.L
WORDS = {k: S(d) for k, d in {"word": "The main words", "line": "The small line", "thing": "What is in the picture", "colour": "Colours", "number": "A number", "month": "A month"}.items()}
TOOLS = [*agent.TOOLS[:1], {**agent.TOOLS[1], "inputSchema": {"type": "object", "required": ["kind"], "properties": {**agent.LIST["properties"], "kind": S("What to list", enum=agent.KINDS)}}}, agent.TOOLS[2],
         {"name": "preset", "title": "Fill in a preset", "description": "Draw a finished graphic with AI from one of the lab's presets, with your own words. Find ids with list presets. Uses one of the member's AI pictures.", "inputSchema": {"type": "object", "required": ["style"], "properties": {"style": S("Preset id"), **WORDS, "clear": {"type": "boolean", "description": "Clear background"}}}, "annotations": {"readOnlyHint": False, "destructiveHint": False, "openWorldHint": False}},
         {"name": "picture", "title": "Make an AI picture", "description": "Make one picture from a description. Uses one of the member's AI pictures.", "inputSchema": {"type": "object", "required": ["prompt"], "properties": {"prompt": S("What to make"), "clear": {"type": "boolean", "description": "Clear background"}}}, "annotations": {"readOnlyHint": False, "destructiveHint": False, "openWorldHint": False}},
         {"name": "account", "title": "Pictures left", "description": "How many AI pictures this member has left, and their invite link.", "inputSchema": {"type": "object", "properties": {}}, "annotations": {"readOnlyHint": True}}]


async def use(request, p, name, a):
    if name == "account":
        c = await M.off(M.card, p)
        return [{"type": "text", "text": json.dumps({k: c[k] for k in ("name", "pictures", "link", "friends", "bonus")})}]
    if name in ("picture", "preset"):
        job = {"prompt": a.get("prompt"), "clear": a.get("clear")} if name == "picture" else {"style": a.get("style"), "blanks": {k: a[k] for k in WORDS if a.get(k)}, "clear": a.get("clear")}
        r = await M.one_picture(p, job)
        f = {"name": "picture.webp", "type": r["type"], "data": r["data"]}
        return [{"type": "text", "text": json.dumps({"url": agent.keep(request, f), "pictures_left": r["me"]["pictures"]})}, {"type": "image", "data": r["data"], "mimeType": r["type"]}]
    if name == "guide":
        return [{"type": "text", "text": (await agent.browser.job({"do": "guide"}))["guide"]}]
    if name == "list" and a.get("kind") == "community":
        return [{"type": "text", "text": json.dumps(await M.off(M.community.find_, a.get("q", ""), a.get("limit", 60)), ensure_ascii=False)}]
    if name == "list":
        return [{"type": "text", "text": json.dumps(await agent.browser.job({**{k: a[k] for k in ("kind", "q", "limit") if k in a}, "do": "list"}), ensure_ascii=False)}]
    if name == "make":
        r, show, room = await M.one_design(p, {"format": "jpg", **a}), [], 3_000_000
        for f in r.get("files", []):
            if f["type"].startswith("image/") and len(f["data"]) < room:
                room -= len(f["data"])
                show.append({"type": "image", "data": f["data"], "mimeType": f["type"]})
            f["url"] = agent.keep(request, f)
            del f["data"]
        return [{"type": "text", "text": json.dumps({k: v for k, v in r.items() if k != "me"}, ensure_ascii=False)}, *show]
    raise LookupError(name)


async def mcp(request):
    try:
        p = await M.off(M.who, request, True)
    except M.Out:
        return JSONResponse({"error": "Please connect your account"}, 401, {**NO, "WWW-Authenticate": f'Bearer resource_metadata="{M.SITE}/.well-known/oauth-protected-resource"'})
    if request.method != "POST":
        return Response(status_code=405, headers={"Allow": "POST"})
    say = lambda i, **k: JSONResponse({"jsonrpc": "2.0", "id": i, **k}, headers=NO)
    try:
        m = await M.body(request)
    except (Bad, ValueError):
        return say(None, error={"code": -32700, "message": "That could not be read"})
    i, q, k = m.get("id"), m.get("params") or {}, m.get("method")
    if i is None:
        return Response(status_code=202)
    if k == "initialize":
        v = q.get("protocolVersion")
        return say(i, result={"protocolVersion": v if v in ("2024-11-05", "2025-03-26", "2025-06-18", "2025-11-25") else "2025-06-18", "capabilities": {"tools": {}}, "serverInfo": {"name": "mlow-graphics-lab", "title": "MLow Graphics Lab", "version": agent.VERSION},
                              "instructions": "Makes finished designs with MLow's art, fonts and presets. Fastest: list {kind: workflows, q: one or two plain words}, then make {workflow: id, words: [their words in order]}. Show the picture, then ask what to change. Never guess ids. Tell the person before using their AI pictures; workflows and designs are free."})
    if k in ("ping", "tools/list"):
        return say(i, result={"tools": TOOLS} if k == "tools/list" else {})
    if k == "tools/call":
        try:
            return say(i, result={"content": await use(request, p, q.get("name"), q.get("arguments") or {}), "isError": False})
        except LookupError:
            return say(i, error={"code": -32602, "message": f"No tool called {q.get('name')}"})
        except (Bad, ValueError, TypeError, RuntimeError) as e:
            return say(i, result={"content": [{"type": "text", "text": str(e)}], "isError": True})
    return say(i, error={"code": -32601, "message": "Not supported"})


def shut(fn):
    async def wrap(request):
        return await fn(request) if M.MODE else JSONResponse({"error": "Sign-ups are closed"}, 404)
    return wrap


routes = [Route("/connect", shut(mcp), methods=["GET", "POST", "DELETE"]), Route("/oauth/register", shut(register), methods=["POST"]), Route("/oauth/authorize", shut(authorize), methods=["GET", "POST"]), Route("/oauth/token", shut(token), methods=["POST"]),
          *[Route("/.well-known/oauth-" + n + e, shut(about)) for n in ("protected-resource", "authorization-server") for e in ("", "/connect")]]
