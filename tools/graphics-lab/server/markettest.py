"""The Merch Market with a stand-in shop and printer: nothing is bought or printed."""
import base64, hashlib, hmac, io, json, os, re, tempfile, time
T = tempfile.mkdtemp()
for k in ("LAB_BUCKET", "LAB_GCP_TOKEN", "LAB_PACKS"):
    os.environ.pop(k, None)
os.environ.update(LAB_STORE=T, LAB_PASSWORD="open sesame", K_SERVICE="lab-web", LAB_JOIN="invite", LAB_GITHUB="cid", LAB_SITE="https://lab.test", LAB_MERCH="on", LAB_SHOP="shop.myshopify.com", LAB_SHOP_SECRET="shh", LAB_SHOP_TOKEN="tok", LAB_PRINTFUL="pf")
import httpx
from PIL import Image
from starlette.testclient import TestClient
import app, find, market as K, members as M

now, drafts, printed = {}, [], []
def outside(q):
    u = str(q.url)
    if "device/code" in u: return httpx.Response(200, json={"device_code": "d", "user_code": "AB-12", "interval": 5})
    if "access_token" in u: return httpx.Response(200, json={"access_token": "x"})
    if u.endswith("/user"): return httpx.Response(200, json={"id": now["id"], "login": f"u{now['id']}", "created_at": "2015-01-01T00:00:00Z"})
    if "graphql.json" in u:
        assert q.headers["x-shopify-access-token"] == "tok"; drafts.append(json.loads(q.content)["variables"]["input"])
        return httpx.Response(200, json={"data": {"draftOrderCreate": {"draftOrder": {"id": "x", "invoiceUrl": "https://shop.myshopify.com/invoices/1"}, "userErrors": []}}})
    if "/products/71" in u: return httpx.Response(200, json={"result": {"variants": [{"id": 5, "size": "L", "color": "Black"}, {"id": 6, "size": "2XL", "color": "Black"}]}})
    if "printful.com/orders" in u: printed.append((u, json.loads(q.content))); return httpx.Response(200, json={"result": {}})
    raise SystemExit("reached outside: " + u)
find.http = httpx.AsyncClient(transport=httpx.MockTransport(outside))
SAME, n = {"sec-fetch-site": "same-origin"}, [0]
def web():
    n[0] += 1; return TestClient(app.app, base_url="https://lab.test", follow_redirects=False, headers={"x-forwarded-for": f"10.1.0.{n[0]}"})
def join(i):
    c = web(); f = c.post("/api/m/web/start", json={"way": "github", "code": "LAUNCH"}, headers=SAME).json(); now["id"] = i
    assert c.post("/api/m/web/finish", json={"id": f["id"]}, headers=SAME).status_code == 200; return c
M.change("c/LAUNCH", lambda d: {"id": None, "left": 9})
def pic(w, h, kind="PNG"):
    b = io.BytesIO(); Image.new("RGBA", (w, h), (200, 30, 40, 255)).save(b, kind); return "data:;base64," + base64.b64encode(b.getvalue()).decode()
ART, SHOT = pic(1500, 1500), pic(400, 400, "WEBP")
P = lambda c, u, **d: c.post("/api/m/web/" + u, json=d, headers=SAME)
base = dict(title="Big <b>Flower", item="tee", place="Front", colours=["Black", "White"], wide=10, down=1, up=10, rights=True, art=ART, pics=[SHOT, SHOT])
sig = lambda b: base64.b64encode(hmac.new(b"shh", b, "sha256").digest()).decode()
def hook(topic, d, key=None):
    b = json.dumps(d).encode(); return web().post("/api/pay/shop", content=b, headers={"x-shopify-hmac-sha256": key or sig(b), "x-shopify-topic": topic, "x-shopify-shop-domain": "shop.myshopify.com"})
def bought(i, d, **o):
    l = d["lineItems"][0]; ref = d["customAttributes"][0]["value"]
    return {"id": i, "name": f"#{i}", "currency": "USD", "financial_status": "paid", "email": "z@z.test", "note_attributes": [{"name": "lab", "value": ref}], "line_items": [{"variant_id": None, "quantity": l["quantity"], "price": l["originalUnitPriceWithCurrency"]["amount"]}], "shipping_address": {"name": "Zed Buyer", "address1": "1 Main", "city": "NY", "province_code": "NY", "country_code": "US", "zip": "10001"}, **o}
shop = lambda c: c.get("/api/m/web/shop", headers=SAME).json()

a, b, out = join(1), join(2), web()
# what cannot be made
for bad in (dict(rights=False), dict(borrowed="a meme picture"), dict(colours=["Puce"], pics=[SHOT]), dict(up=-5), dict(up=float(999)), dict(wide=13), dict(down=9), dict(art="data:;base64,AAAA"), dict(pics=[SHOT]), dict(title=" "), dict(item="car"), dict(art=pic(300, 300))):
    r = P(a, "piece", **{**base, **bad}); assert r.status_code == 400, (bad.keys(), r.text)
# their own: only they see it, at the base price
i = P(a, "piece", **base).json()["id"]
assert a.get(f"/m/{i}").status_code == 200 and b.get(f"/m/{i}").status_code == 404 and out.get(f"/m/{i}").status_code == 404 and out.get(f"/api/shop/pic/{i}/0.webp").status_code == 404 and a.get(f"/api/shop/pic/{i}/0.webp").status_code == 200
assert P(a, "order", piece=i, colour="Black", size="2XL", qty=2).json()["url"].startswith("https://shop.") and P(b, "order", piece=i, colour="Black", size="L", qty=1).status_code == 400
d = drafts[-1]; assert d["lineItems"][0]["originalUnitPriceWithCurrency"] == {"amount": "34.00", "currencyCode": "USD"} and d["shippingLine"]["priceWithCurrency"]["amount"] == "8.00", d
# on sale only after a yes
s = P(a, "piece", **base, sale=True).json(); j = s["id"]; assert s["state"] == "waiting" and out.get(f"/m/{j}").status_code == 404
K.desk("approve", j); r = out.get(f"/m/{j}"); assert r.status_code == 200 and "<b>Flower" not in r.text and "&lt;" not in r.text and "$42" in r.text and "script" not in r.text and "frame-ancestors 'none'" in r.headers["content-security-policy"], r.text[-900:]
e = out.get(f"/embed/{j}"); assert e.status_code == 200 and "x-frame-options" not in e.headers and "frame-ancestors *" in e.headers["content-security-policy"] and 'target="_blank"' in e.text and "x-frame-options" in r.headers
assert j in out.get("/market").text and i not in out.get("/market").text and out.get("/").status_code == 401 and out.get("/market/../app.js").status_code == 401 and out.get("/merch.json").status_code == 401
# a stranger buys. The price is ours, whatever they send
f = lambda c, h=SAME, **d: c.post("/api/shop/order", data=d, headers=h)
assert f(out, {"sec-fetch-site": "cross-site"}, piece=j, colour="Black", size="L").status_code == 403
r = f(out, piece=j, colour="Black", size="L", qty="2", cents="1", up="0"); assert r.status_code == 303 and r.headers["location"].startswith("https://shop.myshopify.com/"), r.text
assert drafts[-1]["lineItems"][0]["originalUnitPriceWithCurrency"]["amount"] == "42.00" and f(out, piece=j, colour="Red", size="L").headers["location"].endswith("note=wrong") and f(out, piece=j, colour="Black", size="L", qty="99").headers["location"].endswith("note=wrong") and f(out, piece=j, colour="Black", size="L", qty="x").headers["location"].endswith("note=wrong")
ref = drafts[-1]
# notes that are not real, or not for the right thing, pay nobody
o = bought(501, ref); assert hook("orders/paid", o, "nope").status_code == 401
for k, x in enumerate((dict(currency="INR"), dict(line_items=[{"variant_id": 7, "quantity": 2, "price": "42.00"}]), dict(line_items=[{"variant_id": None, "quantity": 2, "price": "1.00"}]), dict(line_items=[{"variant_id": None, "quantity": 1, "price": "42.00"}]))): hook("orders/paid", {**o, **x, "id": 900 + k})
hook("orders/paid", {**o, "id": 910, "test": True}); hook("orders/paid", {**o, "id": 911, "financial_status": "pending"})
assert shop(a)["money"]["sold"] == 0 and not printed and M.read("lost/shop-901")
for _ in range(3): assert hook("orders/paid", o).status_code == 200
m = shop(a)["money"]; assert m == {"sold": 2, "all": 16.0, "ready": 0, "soon": 16.0, "paid": 0}, m
# the printer gets one draft, with a file only that address opens, and we keep nobody's address
assert len(printed) == 1 and "confirm" not in printed[0][0] and printed[0][1]["items"][0]["variant_id"] == 5 and printed[0][1]["recipient"]["zip"] == "10001"
q = printed[0][1]["items"][0]["files"][0]; assert q["position"] == {"area_width": 1800, "area_height": 2400, "width": 1500, "height": 1500, "top": 150, "left": 150}, q
u = q["url"].replace("https://lab.test", ""); assert out.get(u).status_code == 200 and out.get(u.replace(j, i)).status_code == 404 and out.get(u[:-6] + "aa.png").status_code == 404
kept = "".join(p.read_text() for p in (find.STORE / "members").rglob("*.json")); assert "Zed" not in kept and "1 Main" not in kept and "z@z" not in kept
K.desk("orders", ""); t = next((find.STORE / "merch desk").rglob("order.txt")).read_text(); assert "2 x Tee, Black, L" in t and "10.0 inches wide" in t and "admin/orders/501" in t, t
K.desk("owed", ""); K.desk("sent", "501"); assert M.read("k/501")["state"] == "sent"
# their own order earns nothing, and money given back is not owed
hook("orders/paid", bought(502, drafts[0])); assert shop(a)["money"]["sold"] == 2
hook("refunds/create", {"id": 1, "order_id": 501, "refund_line_items": [{"quantity": 2, "line_item": {}}]}); assert shop(a)["money"]["all"] == 0 and M.read("k/501")["state"] == "refunded"
# Plus, the public page, favorites and limits
assert P(b, "page", handle="bee", shown=True).status_code == 400 and out.get("/u/bee").status_code == 404
for c in (a, b): P(c, "plus"); hook("orders/paid", bought(600 + (c is b), drafts[-1])); hook("orders/paid", bought(600 + (c is b), drafts[-1]))
until = M.read("p/" + M.read("k/600")["plus"])["plus"]; assert shop(a)["plus"] and until < time.time() + 366 * 86400, "a year, once"
assert P(a, "page", handle="mlow", shown=True).status_code == 400 and P(a, "page", handle="a/../b", shown=True).status_code == 400 and P(a, "page", handle="ann-art", name="Ann <i>", about="Hi\nthere", shown=True).status_code == 200 and P(b, "page", handle="ann-art", shown=True).status_code == 400
assert P(b, "page", handle="bee", name="Bee", shown=True).status_code == 200 and P(b, "like", piece=j, on=True).json() == {"likes": 1, "on": True} and P(b, "like", piece=j, on=True).json()["likes"] == 1 and P(b, "like", piece=i, on=True).status_code == 400
r = out.get("/u/ann-art"); assert r.status_code == 200 and j in r.text and i not in r.text and "<i>" not in r.text and "Hi<br>there" in r.text and j in out.get("/u/bee").text and "x-frame-options" not in out.get("/embed/u/ann-art").headers and j in out.get("/embed/u/ann-art").text and "/u/ann-art" in out.get("/m/" + j).text
c = join(3); assert [c.post("/api/boards", json={"name": str(k)}).status_code for k in range(6)] == [200] * 5 + [400] and all(a.post("/api/boards", json={"name": str(k)}).status_code == 200 for k in range(7))
assert P(c, "piece/edit", piece=j, what="delete").status_code == 400
# reports, taking down, hiding, and leaving
assert out.post("/api/shop/report", data={"piece": j}, headers=SAME).headers["location"].endswith("sent") and len(M.read("m/" + j)["reports"]) == 1
P(a, "piece/edit", piece=j, what="hide"); assert out.get("/m/" + j).status_code == 404 and j not in out.get("/market").text and P(a, "piece/edit", piece=j, what="sell").json()["state"] == "live"
K.desk("stop", j); assert out.get("/m/" + j).status_code == 404 and out.get("/embed/" + j).status_code == 404 and P(a, "piece/edit", piece=j, what="sell").status_code == 400
me = M.read("m/" + j)["owner"]; K.forget(me); assert not M.read("m/" + j) and out.get("/u/ann-art").status_code == 404 and K.get(j + ".png") is None and K.get(i + ".png"), "the file a paid order still needs is kept"
print("merch: prices are ours, strangers can buy, makers are paid once, and nobody's address is kept")
