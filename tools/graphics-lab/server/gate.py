"""An optional password in front of the whole lab. Off unless LAB_PASSWORD is set.

It wraps the finished app, so nothing (pages, pictures, boards, the AI connection) is reached without the signed cookie.
If LAB_PASSWORD is set but blank, or the Cloud Run service is named *-web and has none, the lab stays shut.
"""
import asyncio, base64, hashlib, hmac, os, re, sys, time
from collections import deque
from pathlib import Path
from urllib.parse import parse_qs, quote

from starlette.requests import ClientDisconnect, Request
from starlette.responses import HTMLResponse, JSONResponse, RedirectResponse

WEB = Path(__file__).resolve().parent.parent / "web"
SERVICE = os.environ.get("K_SERVICE", "")
COOKIE, DAYS = "__Host-lab", 30
EACH, ALL, WINDOW, HOUR = 8, 200, 900, 3600   # wrong guesses: 8 in 15 minutes from one address, 200 an hour from everyone
active = None
visitor = None                 # set by members.py: who is signed in with an invite, if anyone
lets_in = lambda path: False   # set by members.py: addresses that do their own checking

_uri = lambda kind, path: f"data:{kind};base64," + base64.b64encode((WEB / path).read_bytes()).decode()


def page(note=""):
    return PAGE.replace("DOOR", '<p class="small"><a href="/door">I have an invite</a></p>' if lets_in("/door") else '<p class="small">Invite only for now.</p>').replace("</form>", '</form><p class="small"><a href="/guide">How to use it</a>. If you are an AI, this page is only the door. Read <a href="/guide/bots">/guide/bots</a>.</p>', 1).replace("NOTE", f'<p class="note" role="alert">{note}</p>' if note else "")


PAGE = """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>MLow Graphics Lab</title><link rel="icon" href="ICON"><style>
@font-face{font-family:Redacted;src:url(FONT)}
*{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:24px;background:#e7eaed;color:#0d0d0d;font:17px/1.45 system-ui,sans-serif}
main{width:min(100%,460px)}p{margin:0 0 16px}.strip{width:100%!important;height:auto!important;margin:8px 0 28px!important}.small{font-size:15px;color:#3b4650;margin:16px 0 0}a{color:#1b4fe0}img{display:block;height:28px;width:auto;margin-bottom:56px}
h1{font:400 clamp(46px,12vw,76px)/.95 Redacted,sans-serif;margin:0 0 20px;text-transform:uppercase}
label{display:block;font-weight:600;margin-bottom:8px}form{display:grid}
input,button{font:inherit;border:0;border-radius:12px;padding:14px 16px;min-height:52px;width:100%}
input{background:#fff;color:inherit;border:1px solid #87919b}button{margin-top:12px;background:#0d0d0d;color:#fff;font-weight:600;cursor:pointer}button:hover{background:#2962ff}
:focus-visible{outline:3px solid #2962ff;outline-offset:2px}.note{margin:0 0 20px;font-weight:600}
</style></head><body><main><img src="LOGO" alt="MLow Graphics Lab"><h1>Make something new</h1><p>MLow's design studio. Posters, memes, lettering and patterns, made with the art and fonts of an artist in New York.</p><img class="strip" src="STRIP" alt="Cutouts from MLow's paintings">NOTE
<form method="post" action="/sign-in"><label for="p">Password</label><input id="p" name="password" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" maxlength="200" required autofocus><button>Open the lab</button></form>DOOR</main></body></html>"""
SHELL = PAGE[:PAGE.index("<h1>")].replace("MLow Graphics Lab</title>", "TITLE, MLow Graphics Lab</title>").replace("</style>", ".code{display:block;font:700 40px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.08em;margin:0 0 20px}.go{display:block;text-align:center;background:#0d0d0d;color:#fff;text-decoration:none;border-radius:12px;padding:14px;font-weight:600}#mail{margin-top:24px}</style>") + "INSIDE</main></body></html>"
PAGE = PAGE.replace("ICON", _uri("image/png", "favicon.png")).replace("FONT", _uri("font/otf", "fonts/n3w-redacted.otf")).replace("LOGO", _uri("image/png", "logo.png")).replace("STRIP", _uri("image/webp", "door.webp"))
SHELL = SHELL.replace("ICON", _uri("image/png", "favicon.png")).replace("FONT", _uri("font/otf", "fonts/n3w-redacted.otf")).replace("LOGO", _uri("image/png", "logo.png"))
HEAD = {"cache-control": "no-store", "x-robots-tag": "noindex", "x-content-type-options": "nosniff", "x-frame-options": "DENY", "referrer-policy": "no-referrer",
        "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"}


def address(request):
    """The visitor's address. Google adds the real one last; anything before it was typed by the visitor."""
    a = request.client.host if request.client else "?"
    if SERVICE:
        a = request.headers.get("x-forwarded-for", a).split(",")[-1].strip()
    return ":".join(a.split(":")[:4]) if ":" in a else a   # one home has many IPv6 addresses, so count them as one


class Gate:
    def __init__(self, app, password):
        global active
        self.app, self.password, self.wrong, self.total = app, password, {}, deque()
        self.key = hashlib.pbkdf2_hmac("sha256", password.encode(), b"graphics-lab-gate", 300_000) if password else b""   # a new password signs everyone out
        active = self if password else None

    def sign(self, until):
        return hmac.new(self.key, str(until).encode(), "sha256").hexdigest()

    def ticket(self):
        until = int(time.time()) + DAYS * 86400
        return f"{until}.{self.sign(until)}"

    def good(self, value):
        until, _, sig = (value or "").partition(".")
        if not (until.isascii() and until.isdigit() and len(until) < 12 and sig.isascii()):
            return False
        return hmac.compare_digest(sig, self.sign(until)) and int(until) > time.time()

    def wait(self, who, now):
        """Seconds until this visitor may guess again."""
        while self.total and self.total[0] <= now - HOUR:
            self.total.popleft()
        for k in [k for k, v in self.wrong.items() if v[-1] <= now - WINDOW]:
            del self.wrong[k]
        mine = [t for t in self.wrong.get(who, []) if t > now - WINDOW]
        if len(mine) >= EACH:
            return mine[-EACH] + WINDOW - now
        return self.total[0] + HOUR - now if len(self.total) >= ALL else 0

    async def sign_in(self, request):
        if request.headers.get("sec-fetch-site", "same-origin") not in ("same-origin", "none"):
            return JSONResponse({"error": "Not allowed"}, 403, HEAD)
        body = b""
        async for part in request.stream():
            body += part
            if len(body) > 4096:
                return HTMLResponse(page("That did not work. Please try again."), 413, HEAD)
        given = parse_qs(body.decode("utf-8", "replace")).get("password", [""])[0]
        who, now = address(request), time.time()
        if (left := self.wait(who, now)) > 0:   # checked before the password, so a lucky guess during the wait tells nothing
            n = int(left // 60) + 1
            return HTMLResponse(page(f"Too many wrong tries. Please wait {n} minute{'s' * (n > 1)}."), 429, {**HEAD, "retry-after": str(int(left) + 1)})
        if not hmac.compare_digest(given.encode(), self.password.encode()):
            self.wrong.setdefault(who, []).append(now)
            self.total.append(now)
            await asyncio.sleep(.5)
            return HTMLResponse(page("That is not the password. Please try again."), 401, HEAD)
        r = RedirectResponse("/", 303, HEAD)
        r.set_cookie(COOKIE, self.ticket(), max_age=DAYS * 86400, path="/", secure=True, httponly=True, samesite="lax")
        return r

    async def answer(self, request):
        """What someone without the cookie gets, or None to let them through."""
        if not self.password:
            return JSONResponse({"error": "The lab is closed: its password is not set"}, 503, HEAD)
        path, host = request.scope["path"], request.headers.get("host", "")
        if host.startswith("www."):
            q = request.scope["query_string"].decode("latin-1")
            return RedirectResponse(f"https://{host[4:]}{quote(path)}" + (f"?{q}" if q else ""), 308, HEAD)
        if lets_in(path):
            return None
        if path == "/sign-out":
            r = HTMLResponse(page("You are signed out."), 200, HEAD)
            r.delete_cookie(COOKIE, path="/", secure=True, httponly=True, samesite="lax")
            return r
        if path == "/sign-in" and request.method == "POST":
            return await self.sign_in(request)
        if self.good(request.cookies.get(COOKIE)):
            return RedirectResponse("/", 303, HEAD) if path == "/sign-in" else None
        if visitor and (me := await visitor(request)):
            if re.match(r"/(api/agent|mcp|openapi\.json)", path):   # these make designs without counting them. Members have /connect.
                return JSONResponse({"error": "Use /connect with your own key"}, 403, HEAD)
            request.scope["member"] = me
            return None
        if request.method in ("GET", "HEAD") and "text/html" in request.headers.get("accept", ""):
            return HTMLResponse(page(), 401, HEAD)
        return JSONResponse({"error": "Please sign in", "assistants": "This website is locked. Read /guide/bots for the connector and its tools."}, 401, HEAD)

    async def __call__(self, scope, receive, send):
        if scope["type"] == "lifespan":
            return await self.app(scope, receive, send)
        if scope["type"] != "http":   # the lab has no live sockets
            return await send({"type": "websocket.close", "code": 1008})
        try:
            r = await self.answer(Request(scope, receive))
        except ClientDisconnect:
            return
        await (r or self.app)(scope, receive, send)


def guard(app):
    """The app as it was, or the app behind its password."""
    if "LAB_PASSWORD" not in os.environ and not SERVICE.endswith("-web"):
        return app
    password = os.environ.get("LAB_PASSWORD", "").strip()
    if not password:
        print("LAB_PASSWORD is missing, so the lab stays closed", file=sys.stderr)
    return Gate(app, password)
