"""Buying pictures, using a member account on the website, and connecting it to other apps. Everything outside is a stand-in: no money moves."""
import base64, hashlib, hmac, io, json, os, re, tempfile
from urllib.parse import parse_qs, urlsplit
T = tempfile.mkdtemp()
for k in ("LAB_BUCKET", "LAB_GCP_TOKEN"):
    os.environ.pop(k, None)
os.environ.update(LAB_STORE=T, LAB_PASSWORD="open sesame", K_SERVICE="lab-web", LAB_JOIN="invite", LAB_GITHUB="cid", LAB_GEMINI="p", LAB_MEMBER_DAY="50", LAB_GEMINI_DAY="50", LAB_SITE="https://lab.test", LAB_PACKS="50:5,150:12", LAB_SHOP="shop.myshopify.com", LAB_SHOP_VARIANTS="50=111,150=222",
                  LAB_SHOP_SECRET="shh", LAB_MOON_LINK="pl", LAB_MOON_KEY="pub", LAB_MOON_SECRET="sec", LAB_MOON_SHARED="tok")
import httpx
from starlette.testclient import TestClient
import agent, app, find, members as M, pay

now, asked = {}, []
def outside(q):
    u = str(q.url)
    if "device/code" in u: return httpx.Response(200, json={"device_code": "d", "user_code": "AB-12", "interval": 5})
    if "access_token" in u: return httpx.Response(200, json={"access_token": "x"})
    if u.endswith("/user"): return httpx.Response(200, json={"id": now["id"], "login": f"u{now['id']}", "created_at": "2015-01-01T00:00:00Z"})
    if "hel.io" in u: asked.append(json.loads(q.content)); return httpx.Response(200, json={"pageUrl": now.get("url", "https://app.hel.io/charge/1")})
    raise SystemExit("reached outside: " + u)
find.http = httpx.AsyncClient(transport=httpx.MockTransport(outside))
state = {"fail": 0}
async def ask(body):
    if state["fail"]: state["fail"] -= 1; raise find.Bad("Gemini is busy")
    from PIL import Image
    b = io.BytesIO(); Image.new("RGB", (8, 8)).save(b, "PNG"); return [b.getvalue()], .034
find.ask = ask
async def job(s): return {"files": [{"name": "a.png", "type": "image/png", "data": base64.b64encode(b"x").decode()}]} if s["do"] == "make" else {"items": [], "guide": "hi"}
agent.browser.job = job
SAME = {"sec-fetch-site": "same-origin"}
n = [0]
def web():
    n[0] += 1
    return TestClient(app.app, base_url="https://lab.test", follow_redirects=False, headers={"x-forwarded-for": f"10.0.0.{n[0]}"})
def join(i, code="LAUNCH"):
    c = web(); f = c.post("/api/m/web/start", json={"way": "github", "code": code}, headers=SAME).json(); now["id"] = i
    r = c.post("/api/m/web/finish", json={"id": f["id"]}, headers=SAME); assert r.status_code == 200 and "token" not in r.json(), r.text
    assert "HttpOnly" in r.headers["set-cookie"] and "Secure" in r.headers["set-cookie"]; return c
M.change("c/LAUNCH", lambda d: {"id": None, "left": 9})

# the front door and signing in on the website
c = web(); r = c.get("/", headers={"accept": "text/html"}); assert r.status_code == 401 and "I have an invite" in r.text and "STRIP" not in r.text and "DOOR" not in r.text
r = c.get("/door"); assert r.status_code == 200 and "Continue with GitHub" in r.text
script = re.search(r"<script>(.*?)</script>", r.text, re.S)[1]; assert base64.b64encode(hashlib.sha256(script.encode()).digest()).decode() in r.headers["content-security-policy"]
assert c.post("/api/m/web/start", json={"way": "github"}, headers={"sec-fetch-site": "cross-site"}).status_code == 403 and c.post("/api/m/web/start", json={"way": "github"}).status_code == 403
a, b = join(1), join(2)
me = lambda c: c.get("/api/m/web/me", headers=SAME).json()
assert me(a)["pictures"] == 3 and a.get("/app.js").status_code == 200 and a.get("/api/health").json()["member"] is True
for p in ("/api/agent", "/mcp", "/openapi.json", "/api/agent/make", "/mcp/"): assert a.post(p, json={}).status_code == 403, p
assert c.get("/api/m/web/me", headers=SAME).status_code == 401
# each member sees only their own boards and pictures, and the password holder sees neither
owner = web(); owner.post("/sign-in", data={"password": "open sesame"}, headers=SAME)
ida = a.post("/api/boards", json={"name": "A"}).json()["id"]; ido = owner.post("/api/boards", json={"name": "O"}).json()["id"]
assert [x["name"] for x in a.get("/api/boards").json()] == ["A"] and b.get("/api/boards").json() == [] and [x["name"] for x in owner.get("/api/boards").json()] == ["O"]
assert b.get("/api/boards/" + ida).status_code == 404 and a.get("/api/boards/" + ido).status_code == 404 and a.get("/api/boards/" + ida).status_code == 200
assert b.post("/api/boards", json={"id": ida, "name": "mine now", "who": M.names("p")[0][2:]}).json()["id"] != ida and a.get("/api/boards/" + ida).json()["name"] == "A"
g = lambda c, **d: c.post("/api/gemini", json={"task": "make", "prompt": "a bike", **d})
assert g(a).status_code == 200 and me(a)["pictures"] == 2 and len(a.get("/api/made").json()["items"]) == 1 and b.get("/api/made").json()["items"] == [] and owner.get("/api/made").json()["items"] == []
assert "who" not in a.get("/api/made").text and g(a, size="4K").status_code == 400 and me(a)["pictures"] == 2
state["fail"] = 1; assert g(a, count=2).json()["missed"] == 1 and me(a)["pictures"] == 1, "the one that failed came back"
# a friend who joins on the website counts once they save a first design
f = join(3, me(b)['link'].split('/')[-1]); had = me(b)['pictures']; f.post('/api/boards', json={'name': 'x'}); assert me(b)['pictures'] == had; f.post('/api/boards', json={'name': 'x', 'layers': [{'kind': 'text'}]}); f.post('/api/boards', json={'name': 'y', 'layers': [{}]}); assert me(b)['pictures'] == had + 10 and me(f)['pictures'] == 13
assert '/door?code=' in web().get('/join/' + me(b)['link'].split('/')[-1]).text
M.change('p/' + M.read('c/' + me(b)['link'].split('/')[-1])['id'], lambda p: {**p, 'pics': 3})
# buying: only real packs, and nothing is added until a signed note says so
buy = lambda c, **d: c.post("/api/m/web/buy", json=d, headers=SAME)
for bad in ({"pictures": 999, "way": "shop"}, {"pictures": 50, "way": "cash"}, {"pictures": "50", "way": "shop"}, {}): assert buy(a, **bad).status_code == 400, bad
u = buy(a, pictures=50, way="shop").json()["url"]; assert u.startswith("https://shop.myshopify.com/cart/111:1?"); ref = parse_qs(urlsplit(u).query)["attributes[lab]"][0]
assert me(a)["pictures"] == 1
def shop(d, topic="orders/paid", key="shh", **h):
    raw = json.dumps(d).encode(); return web().post("/api/pay/shop", content=raw, headers={"x-shopify-hmac-sha256": base64.b64encode(hmac.new(key.encode(), raw, "sha256").digest()).decode(), "x-shopify-topic": topic, **h}).status_code
order = {"id": 7, "financial_status": "paid", "test": False, "line_items": [{"variant_id": 111, "quantity": 2}, {"variant_id": 999, "quantity": 5}], "note_attributes": [{"name": "lab", "value": ref}]}
assert shop(order, key="wrong") == 401 and shop({**order, "test": True}) == 200 and shop({**order, "financial_status": "pending"}) == 200 and shop(order, **{"x-shopify-shop-domain": "other.myshopify.com"}) == 401 and me(a)["pictures"] == 1
assert shop(order) == shop(order) == 200 and me(a)["pictures"] == 101 and me(a)["bought"] == 100, "the same order twice adds once"
assert shop({**order, "id": 8, "note_attributes": []}) == 200 and me(a)["pictures"] == 101 and M.read("lost/shop-8")["n"] == 100
assert web().post("/api/pay/shop", content=b"\xff", headers={"x-shopify-hmac-sha256": "é".encode()}).status_code == 401
back = {"id": 70, "order_id": 7, "refund_line_items": [{"quantity": 1, "line_item": {"variant_id": 111}}]}
assert shop(back, "refunds/create") == shop(back, "refunds/create") == 200 and me(a)["pictures"] == 51
# free pictures go first, a big size uses more, bought ones have their own safety stop
g(a); assert me(a)["bought"] == 50; assert g(a, size="4K").status_code == 200 and me(a)["bought"] == 46
state["fail"] = 1; assert g(a, size="2K").status_code == 400 and me(a)["bought"] == 46
M.POT, find.DAY = 0, 0; assert g(a).status_code == 200 and g(b).status_code == 400 and me(b)["pictures"] == 3; M.BOUGHT = 0; assert g(a).status_code == 400 and me(a)["bought"] == 45; M.POT, M.BOUGHT, find.DAY = 50, 25, 50
# crypto
u = buy(b, pictures=150, way="crypto").json()["url"]; assert u.startswith("https://app.hel.io/") and asked[-1]["requestAmount"] == "12"; ref = json.loads(asked[-1]["prepareRequestBody"]["customerDetails"]["additionalJSON"])["lab"]
now["url"] = "https://evil.test/hel.io"; assert buy(b, pictures=50, way="crypto").status_code == 400
def moon(i, amount="12000000", coin="USDC", ok="SUCCESS", key="tok", twice=False, r=None):
    j = json.dumps({"lab": r or ref}); t = {"id": i, "meta": {"transactionStatus": ok, "totalAmount": amount, "currency": coin, "customerDetails": {"additionalJSON": json.dumps(j) if twice else j}}}
    raw = json.dumps({"event": "CREATED", "transactionObject": json.dumps(t) if twice else t}).encode(); return web().post("/api/pay/moon", content=raw, headers={"x-signature": hmac.new(key.encode(), raw, "sha256").hexdigest()}).status_code
assert moon("t1", key="no") == 401 and moon("t2", amount="1000000") == 200 and moon("t3", coin="JUNK") == 200 and moon("t4", ok="FAILED") == 200 and moon("t5", r="lab-" + "x" * 24) == 200 and me(b)["pictures"] == 3
assert moon("t6", twice=True) == moon("t6") == 200 and me(b)["pictures"] == 153
# connecting an app: the whole OAuth walk, then what its key may and may not do
r = c.post("/connect", json={"jsonrpc": "2.0", "id": 1, "method": "tools/list"}); assert r.status_code == 401 and "oauth-protected-resource" in r.headers["www-authenticate"]
d = c.get("/.well-known/oauth-protected-resource/connect").json(); s = c.get("/.well-known/oauth-authorization-server").json(); assert d["resource"] == "https://lab.test/connect" and s["code_challenge_methods_supported"] == ["S256"]
CB = "https://claude.ai/api/mcp/auth_callback"
reg = lambda *u: c.post("/oauth/register", json={"client_name": "Claude <b>", "redirect_uris": list(u)})
for bad in ("https://evil.test/", "https://claude.ai.evil.test/api/mcp/auth_callback", "http://localhost.evil.test/x", CB + "\n", "javascript:alert(1)", "https://claude.ai/api/mcp/auth_callback?x=1"): assert reg(bad).status_code == 400, bad
assert reg("http://127.0.0.1:3118/callback").status_code == 201; cid = reg(CB).json()["client_id"]
v = "v" * 50; q = {"response_type": "code", "client_id": cid, "redirect_uri": CB, "code_challenge": base64.urlsafe_b64encode(hashlib.sha256(v.encode()).digest()).rstrip(b"=").decode(), "code_challenge_method": "S256", "state": 's"><script>', "resource": "https://lab.test/connect"}
r = c.get("/oauth/authorize", params=q); assert r.status_code == 303 and r.headers["location"].startswith("/door?then=")
for k, x in {"client_id": cid[:-2] + "zz", "redirect_uri": "https://evil.test", "code_challenge_method": "plain", "resource": "https://other.test"}.items(): assert a.get("/oauth/authorize", params={**q, k: x}).status_code == 400, k
r = a.get("/oauth/authorize", params=q); assert r.status_code == 200 and "<script>" not in r.text and "Claude b" in r.text and "claude.ai" in r.headers["content-security-policy"]
assert a.post("/oauth/authorize", data=q, headers={"sec-fetch-site": "cross-site"}).status_code in (400, 403)
def code(): 
    r = a.post("/oauth/authorize", data=q, headers=SAME); assert r.status_code == 303 and r.headers["location"].startswith(CB + "?"); z = parse_qs(urlsplit(r.headers["location"]).query); assert z["state"] == [q["state"]] and z["iss"] == ["https://lab.test"]; return z["code"][0]
tok = lambda k, **x: c.post("/oauth/token", data={"grant_type": "authorization_code", "code": k, "client_id": cid, "redirect_uri": CB, "code_verifier": v, **x})
assert tok(code(), code_verifier="w" * 50).status_code == 400 and tok("nope").status_code == 400 and tok(code(), redirect_uri="http://localhost/x").status_code == 400
k = code(); t = tok(k).json()["access_token"]; assert tok(k).status_code == 400, "a code works once"
H = {"authorization": "Bearer " + t}
rpc = lambda name, h=H, **args: c.post("/connect", json={"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": name, "arguments": args}}, headers=h).json()
assert {x["name"] for x in c.post("/connect", json={"jsonrpc": "2.0", "id": 1, "method": "tools/list"}, headers=H).json()["result"]["tools"]} == {"guide", "list", "make", "preset", "picture", "account"}
had = me(a)["pictures"]; r = rpc("preset", style="matchbox", word="HI"); assert not r["result"]["isError"], r; assert me(a)["pictures"] == had - 1
f = json.loads(r["result"]["content"][0]["text"])["url"]; assert c.get(urlsplit(f).path).status_code == 200
assert rpc("preset", style="nope")["result"]["isError"] and rpc("make", meme={"name": "x"})["result"]["isError"] is False and rpc("nope")["error"] and "open at" in rpc("make", format="pdf")["result"]["content"][0]["text"]
for w in ("leave", "logout", "buy", "claim", "show"): assert c.post("/api/m/" + w, json={}, headers=H).status_code == 401, w
assert c.get("/api/boards", headers=H).status_code == 401 and c.get("/api/m/me", headers=H).status_code == 200
# Photoshop and Canva: a key made by hand, and only the real Canva address may call from a page
key = a.post("/api/m/web/key", json={}, headers=SAME).json()["key"]; K = {"authorization": "Bearer " + key}; O = {"origin": "https://app-aaabbb123.canva-apps.com"}
r = c.options("/api/m/picture", headers=O); assert r.status_code == 204 and r.headers["access-control-allow-origin"] == O["origin"]
assert c.post("/api/m/picture", json={"prompt": "x"}, headers={**K, **O, "sec-fetch-site": "cross-site"}).status_code == 200
for bad in ("https://evil.test", "https://app-x.canva-apps.com.evil.test", "null"): assert c.get("/api/m/me", headers={**K, "origin": bad}).status_code == 403
# leaving clears everything
i = next(x for x in M.names("p") if M.read(x)["bought"]) if False else None
tkn = a.cookies.get("gl_me"); assert c.post("/api/m/leave", json={}, headers={"authorization": "Bearer " + tkn}).status_code == 200
assert a.get("/api/boards").status_code == 401 and c.get("/api/m/me", headers=H).status_code == 401 and c.get("/api/m/me", headers=K).status_code == 401 and owner.get("/api/boards/" + ido).status_code == 200
assert shop({**order, "id": 9}) == 200
assert b.post("/api/m/web/out", json={}, headers=SAME).status_code == 200 and b.get("/app.js").status_code == 401
print("payments add once, members keep to their own things, and apps get only what they were given")
