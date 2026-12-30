"""Signs people up, brings friends, and tries to cheat. GitHub, email and Gemini are stand-ins, so nothing leaves this computer and nothing is spent."""
import base64, concurrent.futures, importlib.util, io, os, sys, tempfile, time
from pathlib import Path
T = tempfile.mkdtemp()
for k in ("LAB_BUCKET", "LAB_GCP_TOKEN"):
    os.environ.pop(k, None)
os.environ.update(LAB_STORE=T, LAB_PASSWORD="open sesame", K_SERVICE="lab-web", LAB_JOIN="invite", LAB_GITHUB="cid", LAB_MAIL_KEY="k", LAB_MAIL_FROM="lab@lab.test", LAB_GEMINI="p", LAB_MEMBER_DAY="0.2", LAB_ART_GIFTS="1", LAB_SITE="https://lab.test")
import httpx
from starlette.testclient import TestClient
import agent, app, find, gate, members as M

OLD, users, inbox, jobs = "2015-01-01T00:00:00Z", {}, [], []


def outside(q):
    u, form = str(q.url), dict(httpx.QueryParams(q.content.decode())) if b"client_id" in q.content else {}
    if u.endswith("/device/code"):
        return httpx.Response(200, json={"device_code": "dev", "user_code": "AB-12", "interval": 5})
    if u.endswith("/access_token"):
        w = users["now"]
        return httpx.Response(200, json={"error": "authorization_pending"} if w is None else {"access_token": w[0]})
    if u.endswith("/user"):
        n, born = users["now"]
        return httpx.Response(200, json={"id": int(n[1:]), "login": n, "created_at": born})
    if "resend.com" in u:
        inbox.append(__import__("json").loads(q.content))
        return httpx.Response(200, json={})
    raise SystemExit("reached outside: " + u)


find.http = httpx.AsyncClient(transport=httpx.MockTransport(outside))
async def job(s):
    jobs.append(s)
    if s["do"] == "make" and s.get("name") == "broken":
        raise ValueError("No design called that")
    return {"files": [{"name": "a.png", "type": "image/png", "data": base64.b64encode(b"x").decode()}]} if s["do"] == "make" else {"items": [{"name": "A"}], "found": 1, "guide": "hi"}
agent.browser.job = job
spent = {"fail": False}
async def ask(body):
    if spent["fail"]:
        raise find.Bad("Gemini is busy")
    from PIL import Image
    b = io.BytesIO(); Image.new("RGB", (8, 8)).save(b, "PNG")
    return [b.getvalue()], .034
find.ask = ask
ips = iter(range(1, 60000))
def web(ip=None):
    n = next(ips)
    return TestClient(app.app, base_url="https://lab.test", follow_redirects=False, headers={"x-forwarded-for": "8.8.8.8, " + (ip or f"10.{n // 65536}.{n // 256 % 256}.{n % 256}")})
class Member:
    def __init__(self, name, code="", born=OLD, ip=None, **k):
        self.c = web(ip)
        f = self.c.post("/api/m/start", json={"way": "github", "code": code}); assert f.status_code == 200, f.text
        users["now"] = (name, born)
        r = self.c.post("/api/m/finish", json={"id": f.json()["id"], **k}); assert r.status_code == 200, r.text
        self.r = r.json(); self.h = {"authorization": "Bearer " + self.r["token"]}; self.code = self.r["me"]["code"]
    def go(self, what, d=None, want=200):
        r = self.c.post("/api/m/" + what, json=d or {}, headers=self.h) if d is not None else self.c.get("/api/m/" + what, headers=self.h)
        assert r.status_code == want, (what, r.status_code, r.text); return r.json()
    me = property(lambda s: s.go("me"))
MEME = {"meme": {"name": "Drake", "words": ["a", "b"]}}

# the password still covers everything else, and the open addresses cannot be stretched
c = web()
for p in ("/", "/app.js", "/api/boards", "/api/agent", "/api/made", "/join/../app.js", "/join/%2e%2e/app.js", "/i/../memes.json", "/api/m/../boards", "/api/m/me/", "/api/m/me/../../boards", "/join/AB12/../../app.js", "/join//app.js", "/graphicslab.py/", "/api/m/", "/join/ABC%0A", "/JOIN"):
    assert c.get(p).status_code == 401, p
assert c.get("/join").status_code == 200 and c.get("/join/NOPE99").text.count("used up") and "<script" not in c.get("/join/%3Cscript%3E").text
s = c.get("/i/NOPE99").text; assert "graphicslab join NOPE99" in s and "$(" not in s and "CODE" not in s and c.get("/i/a%60id%60").status_code == 401
assert "def main" in c.get("/graphicslab.py").text
for w in ("me", "top"):
    assert c.get("/api/m/" + w).status_code == 401
for w in ("list", "guide", "make", "picture", "show", "claim", "logout", "leave"):
    assert c.post("/api/m/" + w, json={}).status_code == 401, w
    assert c.post("/api/m/" + w, json={}, headers={"authorization": "Bearer gl_" + "a" * 43}).status_code == 401, w
# invite only
users["now"] = ("u900", OLD); f = c.post("/api/m/start", json={"way": "github"}).json()
r = c.post("/api/m/finish", json={"id": f["id"]}); assert r.status_code == 400 and "invite code" in r.json()["error"] and not M.names("p")
assert c.post("/api/m/start", json={"way": "github", "code": "WRONG1"}).status_code == 400
M.change("c/LAUNCH", lambda d: {"id": None, "left": 3})
a = Member("u1", "launch"); assert a.r["new"] and a.r["friend"] is None and a.me["pictures"] == 3 and a.me["friends"] == 0
assert a.c.get("/api/boards", headers=a.h).status_code == 401 and a.c.post("/api/agent", json=MEME, headers=a.h).status_code == 401
assert a.c.get("/api/m/me", headers={**a.h, "origin": "https://evil.test"}).status_code == 403
assert not Member("u1").r["new"] and len(M.names("p")) == 1, "signing in again needs no code and makes no second person"

# a friend counts only after a first finished design, once, and both sides are paid
b = Member("u2", a.code); assert b.r["friend"] == "u1"; assert a.me["friends"] == 0 and a.me["waiting"] == 1
b.go("make", {**MEME, "name": "broken"}, 400); assert a.me["friends"] == 0
r = b.go("make", {**MEME, "board": {"w": 1}, "onchain": {}, "do": "list", "member": False}); assert r["won"] == {"friend": "u1", "pics": 10} and r["me"]["pictures"] == 13
assert jobs[-1]["do"] == "make" and jobs[-1]["member"] is True and "board" not in jobs[-1] and "onchain" not in jobs[-1]
assert b.go("make", MEME)["won"] is None and a.me["pictures"] == 13 and a.me["friends"] == 1
bid = M.read("c/" + b.code)["id"]
with concurrent.futures.ThreadPoolExecutor(8) as x: list(x.map(M.reward, [bid] * 8))
assert a.me["pictures"] == 13 and b.me["pictures"] == 13
# one level only
d = Member("u3", b.code); d.go("make", MEME); assert a.me["friends"] == 1 and b.me["friends"] == 1
# cheating: new GitHub accounts, the same connection, coming back after leaving, your own code
fresh = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(time.time() - 86400))
e = Member("u4", a.code, born=fresh); assert e.go("make", MEME)["won"] is None and a.me["friends"] == 1 and e.me["pictures"] == 3
home = "7.7.7.7"; h = Member("u5", a.code, ip=home); g = Member("u6", h.code, ip=home); assert g.go("make", MEME)["won"] is None and h.me["friends"] == 0
n = a.me["pictures"]; d.go("leave", {}); d.go("me", want=401); assert M.read("c/" + d.code) is None and len(M.names("p")) == 6 - 1
d = Member("u3", a.code); assert d.r["new"] and d.me["pictures"] == 0 and d.go("make", MEME)["won"] is None and a.me["pictures"] == n
assert Member("u1", a.code).r["new"] is False and a.me["waiting"] >= 0
for i in range(4): Member(f"u{50 + i}", a.code, ip="6.6.6.6")
z = web("6.6.6.6"); Member("u54", a.code, ip="6.6.6.6"); f = z.post("/api/m/start", json={"way": "github", "code": a.code}).json(); users["now"] = ("u55", OLD)
assert "a lot of tries" in z.post("/api/m/finish", json={"id": f["id"]}).json()["error"]
# extras open at three, five and ten friends
LETTERS = {"layers": [{"t": "o", "x": 0, "y": 0, "w": 1, "h": 1, "text": "HI"}]}
assert "open at 3" in a.go("make", LETTERS, 400)["error"] and "open at 5" in a.go("make", {**MEME, "format": "pdf"}, 400)["error"]
a.go("make", {**MEME, "scale": 3}, 400); a.go("make", {**MEME, "social": "all"}, 400); a.go("make", {**MEME, "scale": "x"}, 400); a.go("make", {"layers": 5}, 400)
a.go("claim", {"to": "me@x.com"}, 400)
def bring(n, start):
    for i in range(n): Member(f"u{start + i}", a.code).go("make", MEME)
bring(2, 100); assert a.go("make", LETTERS)["files"]; bring(2, 110); a.go("make", {**MEME, "format": "pdf"})
bring(6, 120); m = a.me; assert m["friends"] == 11 and m["art"] == "ready" and m["next"] is None
assert m["pictures"] == 3 + 10 * 10, "ten paid friends a day, no more"
a.go("claim", {"to": ""}, 400); assert a.go("claim", {"to": "me@x.com"})["art"] == "asked"
b_ = M.read("p/" + bid); M.change("p/" + bid, lambda d: {**d, "friends": {str(i): {"day": "x", "pics": 0} for i in range(10)}}); assert "have gone" in b.go("claim", {"to": "x"}, 400)["error"]
# the list is only for people who ask to be on it
assert a.go("top")["top"] == []; a.go("show", {"on": True, "name": "Ann <b>\x1b[31m"}); assert a.go("top")["top"] == [{"name": "Ann b31m", "friends": 11}], a.go("top"); a.go("show", {"on": False}); assert a.go("top")["top"] == []
# AI pictures: one each, given back when it fails, and the members' daily pot holds
q = Member("u200", a.code); r = q.go("picture", {"prompt": "a bike", "size": "4K", "count": 4}); assert r["me"]["pictures"] == 2 and r["w"] == 8 and not list((Path(T) / "made").glob("*.webp")), "members' pictures are not put in the shared list"
spent["fail"] = True; q.go("picture", {"prompt": "a bike"}, 400); assert q.me["pictures"] == 2 and abs(M.read("pot")["usd"] - .034) < 1e-6; spent["fail"] = False
q.go("picture", {"prompt": ""}, 400); assert q.me["pictures"] == 2
while q.me["pictures"]: q.go("picture", {"prompt": "a bike"})
assert "no AI pictures left" in q.go("picture", {"prompt": "a bike"}, 400)["error"]
for i in range(9):
    r = a.c.post("/api/m/picture", json={"prompt": "x"}, headers=a.h)
    if r.status_code != 200: break
assert "saved for tomorrow" in r.json()["error"] and M.read("pot")["usd"] <= .2
have = a.me["pictures"]; a.go("picture", {"prompt": "x"}, 400); assert a.me["pictures"] == have
# a code runs out, and two people cannot take the last place
M.change("c/TIGHT", lambda d: {"id": None, "left": 1})
def last(_):
    try: M.take_place("TIGHT"); return 1
    except M.Bad: return 0
with concurrent.futures.ThreadPoolExecutor(8) as x: assert sum(x.map(last, range(8))) == 1
assert "used up" in web().post("/api/m/start", json={"way": "github", "code": "TIGHT"}).json()["error"]
# designs a day
k = M.read("c/" + q.code)["id"]; M.change("p/" + k, lambda d: {**d, "jobs": {M.today(): M.JOBS}}); assert "Come back tomorrow" in q.go("make", MEME, 400)["error"]
# email
z = web(); st = lambda e, **k: web().post("/api/m/start", json={"way": "email", "email": e, "code": a.code, **k})
for bad in ("x", "a@b", "a@mailinator.com", "a b@c.com", "a@c.com, d@e.com", "a@c.com\nbcc:x@y.com"): assert st(bad).status_code == 400, bad
f = st("Ann.Lee+one@gmail.com").json(); digits = inbox[-1]["subject"][:6]; assert inbox[-1]["to"] == ["ann.lee+one@gmail.com"] and digits not in str(M.read("f/" + f["id"]))
fin = lambda f, d, **k: z.post("/api/m/finish", json={"id": f["id"], "digits": d, **k})
wrong = "000000" if digits != "000000" else "111111"
assert fin(f, wrong).status_code == 400; r = fin(f, digits, name="Ann"); assert r.json()["new"] and r.json()["me"]["name"] == "Ann" and fin(f, digits).status_code == 400
pid = M.read("t/" + M.sha(r.json()["token"]))["id"]; assert M.read("p/" + pid)["mail"] is None and "annlee" not in str(M.read("p/" + pid)), "an address is only kept after a yes"
f = st("annlee@googlemail.com").json(); assert fin(f, inbox[-1]["subject"][:6]).json()["new"] is False, "one inbox, one person"
f = st("bo@x.com").json(); d6 = inbox[-1]["subject"][:6]; wrong = "000000" if d6 != "000000" else "111111"
for _ in range(5): fin(f, wrong)
assert "Too many" in fin(f, d6).json()["error"]
f = st("cy@x.com").json(); M.change("f/" + f["id"], lambda d: {**d, "until": 1}); assert "ran out" in fin(f, inbox[-1]["subject"][:6]).json()["error"]
# signing out ends that sign-in only
two = Member("u1"); two.go("logout", {}); two.go("me", want=401); a.go("me")
# open and closed
M.MODE = "open"; o = Member("u300"); assert o.r["new"] and o.go("make", MEME)["won"] is None
M.MODE = ""; assert web().get("/join").status_code == 401 and web().get("/api/m/me", headers=a.h).status_code == 401
# cloud storage: many copies changing one record at once lose nothing and pay once
import threading
from google.api_core.exceptions import PreconditionFailed
class Cloud:
    d, lock, clashes = {}, threading.Lock(), 0
    def get_blob(self, n): return Blob(self, n, *self.d[n]) if n in self.d else None
    def blob(self, n): return Blob(self, n, 0, None)
    def list_blobs(self, prefix): return [Blob(self, n, *v) for n, v in self.d.items() if n.startswith(prefix)]
class Blob:
    def __init__(self, k, n, g, v): self.k, self.name, self.generation, self.v = k, n, g, v
    def download_as_bytes(self, if_generation_match=None): time.sleep(.001); return self.v.encode()
    def delete(self): self.k.d.pop(self.name, None)
    def upload_from_string(self, v, kind, if_generation_match):
        with self.k.lock:
            if self.k.d.get(self.name, (0,))[0] != if_generation_match: self.k.clashes += 1; raise PreconditionFailed("changed")
            self.k.d[self.name] = (if_generation_match + 1, v)
cloud = Cloud(); find.BUCKET, find.bucket = "b", lambda: cloud
with concurrent.futures.ThreadPoolExecutor(4) as x: list(x.map(lambda _: M.change("n", lambda d: {"n": (d or {"n": 0})["n"] + 1}), range(24)))
assert M.read("n")["n"] == 24 and cloud.clashes
base = {"name": "A", "pics": 3, "friends": {}, "show": False, "made": None, "paid": False, "real": True}
M.change("p/a", lambda _: {**base, "id": "a", "by": None}); M.change("p/b", lambda _: {**base, "id": "b", "by": "a"})
with concurrent.futures.ThreadPoolExecutor(4) as x: list(x.map(M.reward, ["b"] * 8))
assert M.read("p/a")["pics"] == M.read("p/b")["pics"] == 13 and M.names("p") == ["p/a", "p/b"]; M.drop("p/a"); assert M.read("p/a") is None
print("sign-ups: friends pay once, cheats do not, and the password still holds")
