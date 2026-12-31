"""Tries to get past the password on every kind of address, then checks the right password opens everything."""
import http.cookies, os, subprocess, sys, tempfile
if "GATE_SHUT" in os.environ:   # a -web service with no password must stay closed
    os.environ.pop("LAB_PASSWORD", None); os.environ["K_SERVICE"] = "lab-web"
    from starlette.testclient import TestClient
    import app
    c = TestClient(app.app, base_url="https://lab.test")
    assert [c.get(p).status_code for p in ("/", "/api/health", "/api/boards", "/sign-in")] == [503] * 4
    sys.exit()
subprocess.run([sys.executable, __file__], env={**os.environ, "GATE_SHUT": "1"}, check=True)
os.environ.update(LAB_PASSWORD="open sesame", LAB_STORE=tempfile.mkdtemp(), LAB_HIDE="apps/pixel,art/alice.jpg", K_SERVICE="lab-web")
for k in ("LAB_BUCKET", "LAB_GEMINI"):
    os.environ.pop(k, None)
from starlette.testclient import TestClient
import app, gate

HTML = {"accept": "text/html"}
new = lambda ip="1.1.1.1": TestClient(app.app, base_url="https://lab.test", follow_redirects=False, headers={"x-forwarded-for": "9.9.9.9, " + ip})
c, g = new(), gate.active
inner = [r for r in app.app.app.routes if not gate.lets_in(r.path)]   # the guides are open on purpose, and guidetest looks at those
paths = [r.path.replace("{n:int}", "1").replace("{", "").replace("}", "") for r in inner] + ["/index.html", "/app.js", "/memes.json", "/art.json", "/cutouts.json", "/fonts/n3w-redacted.otf", "/logo.png", "/favicon.png", "/apps/moshlab/", "/apps/moshlab/index.html",
         "/sign-in/", "/sign-in/../app.js", "//app.js", "/%2e%2e/server/app.py", "/sign-out/../app.js", "/SIGN-IN", "/nothing-here"]
assert len(paths) > 35
for p in paths:
    for m in ("GET", "HEAD", "POST", "PUT", "DELETE", "OPTIONS"):
        r = c.request(m, p)
        assert r.status_code == 401 and (m == "HEAD" or r.json()["error"] == "Please sign in" and "/guide/bots" in r.json()["assistants"]), (m, p, r.status_code)
r = c.get("/", headers=HTML)
assert r.status_code == 401 and 'type="password"' in r.text and "app.js" not in r.text and r.headers["cache-control"] == "no-store"
for bad in ("", "x", "9999999999.", "9999999999." + "0" * 64, "1." + g.sign(1), "9999999999.é", "².x", g.ticket()[:-1], g.ticket() + "0"):
    assert not g.good(bad), bad
    assert c.get("/api/boards", headers={"cookie": f"{gate.COOKIE}={bad}".encode()}).status_code == 401, bad
assert gate.Gate(app.app.app, "other").good(g.ticket()) is False, "a new password must sign everyone out"
gate.active = g
r = c.post("/sign-in", data={"password": "open sesame"}, headers={"sec-fetch-site": "cross-site"}); assert r.status_code == 403
r = c.post("/sign-in", content=b"password=" + b"a" * 9000); assert r.status_code == 413
# wrong guesses: eight, then a wait that the right password does not skip and a made-up address does not dodge
gate.asyncio.sleep, real = (lambda s: real(0)), gate.asyncio.sleep
for i in range(gate.EACH):
    r = c.post("/sign-in", data={"password": f"guess {i}"}); assert r.status_code == 401 and "set-cookie" not in r.headers, r.status_code
assert c.post("/sign-in", data={"password": "open sesame"}).status_code == 429
assert c.post("/sign-in", data={"password": "open sesame"}, headers={"x-forwarded-for": "5.5.5.5, 1.1.1.1"}).status_code == 429
d = new("2.2.2.2")
r = d.post("/sign-in", data={"password": "open sesame"}); assert r.status_code == 303 and r.headers["location"] == "/", r.status_code
k = http.cookies.SimpleCookie(r.headers["set-cookie"])[gate.COOKIE]
assert k["httponly"] and k["secure"] and k["samesite"].lower() == "lax" and k["path"] == "/" and not k["domain"]
assert d.get("/", headers=HTML).text.count("app.js") and d.get("/api/health").json()["gate"] is True
i = d.post("/api/boards", json={"name": "Hello"}).json()["id"]
assert d.get("/api/boards").json()[0]["name"] == "Hello" and d.get("/api/boards/" + i).status_code == 200 and c.get("/api/boards/" + i).status_code == 401
# parts this copy leaves out
assert [d.get(p).status_code for p in ("/apps/pixel/", "/apps/pixel/index.html", "/apps//pixel/index.html", "/art/alice.jpg", "/art/%2e/alice.jpg")] == [404] * 5
assert d.get("/art/flora.jpg").status_code == 200 and not any(a["file"] == "alice.jpg" for a in d.get("/art.json").json())
# www goes to the plain address, and signing out works
r = c.get("/a b?x=1", headers={"host": "www.lab.test"}); assert r.status_code == 308 and r.headers["location"] == "https://lab.test/a%20b?x=1", r.headers
r = d.get("/sign-out"); assert r.status_code == 200 and d.get("/api/boards").status_code == 401
# everyone together
for n in range(gate.ALL):
    new(f"3.3.{n // 200}.{n % 200}").post("/sign-in", data={"password": "no"})
assert new("4.4.4.4").post("/sign-in", data={"password": "open sesame"}).status_code == 429
try:
    with d.websocket_connect("/ws"):
        raise SystemExit("a live socket was let in")
except Exception as e:
    assert type(e).__name__ == "WebSocketDisconnect", e
print("password: nothing gets past it, the right one opens everything")
