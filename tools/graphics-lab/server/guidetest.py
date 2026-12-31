"""The open pages, the creator shelf, and what a maker earns. Everything outside is a stand-in."""
import base64, io, json, re
import types
from pathlib import Path
T = types.ModuleType('stage')                # the same stand-ins and sign up as membertest, without its checks
T.__file__ = __file__
_s = Path(__file__).with_name('membertest.py').read_text()
_e = 'me = property(lambda s: s.go("me"))'
exec(_s[:_s.index(_e) + len(_e)], T.__dict__)
from PIL import Image
import app, community as C, guide, members as M, shelf_check

b = io.BytesIO(); Image.new("RGB", (40, 50), "red").save(b, "PNG")
PNG, asked = base64.b64encode(b.getvalue()).decode(), []
async def job(s):
    asked.append(s)
    if s["do"] == "make":
        return {"files": [{"name": "a.png", "type": "image/png", "data": PNG}]}
    return {"items": [], "found": 0, "guide": "hi"}
T.agent.browser.job = job
site = {"sec-fetch-site": "same-origin"}
BOARD = {"w": 1080, "h": 1350, "ground": "#fff", "layers": [{"kind": "text", "name": "A", "x": 1, "y": 1, "w": 9, "h": 9, "p": {"text": "HELLO"}}, {"kind": "image", "src": "cutouts/f108.webp", "x": 0, "y": 0, "w": 5, "h": 5}]}

# the open pages need no sign in, and the lab behind them still does
w = T.web()
for p, kind in (("/guide", "text/html"), ("/guide/bots", "text/plain"), ("/llms.txt", "text/plain"), ("/robots.txt", "text/plain"), ("/workflows.json", "application/json")):
    r = w.get(p); assert r.status_code == 200 and kind in r.headers["content-type"], (p, r.status_code)
for p in ("/", "/cutouts.json", "/api/shelf", "/api/boards", "/workflows/../app.js", "/workflows/..%2fapp.js", "/guide/../app.js", "/art.json"):
    assert w.get(p).status_code in (401, 403, 404), p
assert "/guide/bots" in w.get("/", headers={"accept": "text/html"}).text and "/guide/bots" in w.get("/").json()["assistants"]
for t in (w.get("/guide").text, w.get("/guide/bots").text):
    assert not re.search("[\u2013\u2014\u2192!]", re.sub(r"(?s)<style>.*?</style>|<!doctype html>", "", t)), "a dash, arrow or exclamation point"
    assert "gmail" not in t and "password is" not in t
assert len(guide.FLOWS) == 240 and guide.find_flows("birthday party")["workflows"] and not guide.find_flows("zzzz")["workflows"]
for q, want in (("make a birthday party flyer", "birthday"), ("a sale at my shop", "sale"), ("wedding invitation", "wedding"), ("billboard", "billboard"), ("a thank you card", "thank"), ("podcast episode", "podcast"), ("roof party", "roof-party")):
    top = guide.find_flows(q, limit=3)["workflows"]; assert any(want in (x["id"] + x["name"] + x["for"]).lower() for x in top), (q, top)
assert all((T.gate.WEB / "workflows" / f"{f['id']}.webp").exists() for f in guide.FLOWS if not f["make"].get("library")), "a picture is missing"

assert w.get("/workflows/roof-party.webp").headers["content-type"] == "image/webp"

# what may be shared
good = {"name": "Late show", "about": "A poster for a late show", "board": BOARD}
shelf_check.fit(good)
def bad(**k):
    try:
        shelf_check.fit({**good, **k})
    except ValueError:
        return
    raise AssertionError(k)
layer = lambda **k: {**BOARD, "layers": [{"kind": "image", **k}]}
for k in (dict(board=layer(src="data:image/png;base64,AAAA")), dict(board=layer(src="https://x.test/a.png")), dict(board=layer(src="art/../../etc/passwd")), dict(board=layer(src="cutouts/a.webp", note="javascript:alert(1)")), dict(board=layer(src="cutouts/a.webp", p={"svg": "<script>"})),
          dict(board={**BOARD, "layers": []}), dict(board={**BOARD, "w": 9e9}), dict(board={**BOARD, "meme": {}}), dict(name="<b>"), dict(about="x"), dict(board=None)):
    bad(**k)

# a member shares, waits, and is paid once when it goes up
def cookie(m):
    c = T.web(); c.cookies.set(M.COOKIE, m.h["authorization"][7:]); return c
code = "SHELF"; M.change("c/" + code, lambda _: {"id": None, "left": 90})
ann, bob = T.Member("u9001", code), T.Member("u9002", code)
A, B = cookie(ann), cookie(bob)
had = ann.me["pictures"]
assert A.post("/api/shelf", json={**good}, headers=site).status_code == 400, "the box was not ticked"
r = A.post("/api/shelf", json={**good, "yes": True}, headers=site); assert r.status_code == 200, r.text
i = r.json()["id"]; assert r.json()["state"] == "waiting" and asked[-1]["member"]
assert B.get("/api/shelf/" + i).status_code == 400 and w.get("/p/" + i).status_code == 404, "seen before it was passed"
assert not B.get("/api/shelf").json()["wait"] and not B.get("/api/shelf").json()["desk"]
for c in (A, B):
    assert c.post("/api/shelf/" + i, json={"what": "pass"}, headers=site).status_code == 400, "passed by a member"
assert B.post("/api/shelf/" + i, json={"what": "drop"}, headers=site).status_code == 400
desk = T.web(); desk.post("/sign-in", data={"password": "open sesame"}, headers=site)
assert [v["id"] for v in desk.get("/api/shelf").json()["wait"]] == [i]
for _ in range(2):
    assert desk.post("/api/shelf/" + i, json={"what": "pass"}, headers=site).json()["state"] == "live"
assert ann.me["pictures"] == had + C.PASSED, "paid twice, or not at all"

# using it: each new person counts once, the maker never does, a young account never does
assert B.get("/api/shelf/" + i).json()["board"]["w"] == 1080
for _ in range(2):
    assert bob.go("make", {"community": i, "words": ["HI"]})["files"]
assert asked[-1]["board"]["layers"][0]["p"]["text"] == "HELLO" and asked[-1]["words"] == ["HI"]
ann.go("make", {"community": i})
young = T.Member("u9003", code, born=__import__("time").strftime("%Y-%m-%dT%H:%M:%SZ")); young.go("make", {"community": "Late show"})
assert ann.me["pictures"] == had + C.PASSED + C.USE and C.get(i)["users"] == [M.read("c/" + bob.code)["id"]]
cy = T.Member("u9004", code); r = cookie(cy).post("/api/boards", json={**BOARD, "name": "Mine", "from": i}, headers=site); assert r.status_code == 200, r.text
assert len(C.get(i)["users"]) == 2, "saving a board that began as this one should count"
aid = M.read("c/" + ann.code)["id"]
for n in range(30):
    C.pay(aid, C.USE, "uses")
assert ann.me["pictures"] == had + C.PASSED + C.DAY, "past the daily limit"
assert M.extras(M.read("p/" + aid))["print"], "a well used maker should have the extras"

# its own page brings friends to the maker
r = w.get("/p/" + i); assert r.status_code == 200 and f"code={ann.code}" in r.text and w.get(f"/p/{i}.webp").headers["content-type"] == "image/webp"
assert "Your invite is in" in w.get("/door?code=" + ann.code).text and w.get("/door?code=%3Cscript").status_code == 200
assert bob.go("list", {"kind": "community", "q": "late"})["found"] == 1

# workflows inside a member's limits
bob.go("make", {"workflow": "roof-party", "words": ["A", "B", "C"]}); assert asked[-1]["workflow"] == "roof-party"
bob.go("make", {"workflow": "roof-party", "format": "pdf"}, 400)

# stopped, dropped, left
desk.post("/api/shelf/" + i, json={"what": "stop", "why": "Not yet"}, headers=site)
assert w.get("/p/" + i).status_code == 404 and A.get("/api/shelf").json()["mine"][0]["why"] == "Not yet"
bob.go("make", {"community": i}, 400)
ann.go("leave", {}); assert not M.read("cs/" + i) and i not in (M.read("shelf") or {})
print("guides, shelf and rewards are good")
