"""The Merch Market with a stand-in shop and printer: nothing is bought or printed."""
import base64, hashlib, hmac, io, json, os, re, tempfile, time
T = tempfile.mkdtemp()
for k in ("LAB_BUCKET", "LAB_GCP_TOKEN", "LAB_PACKS"):
    os.environ.pop(k, None)
os.environ.update(LAB_STORE=T, LAB_PASSWORD="open sesame", K_SERVICE="lab-web", LAB_JOIN="invite", LAB_GITHUB="cid", LAB_SITE="https://lab.test", LAB_MERCH="on", LAB_SHOP="shop.myshopify.com", LAB_SHOP_SECRET="shh", LAB_SHOP_TOKEN="tok", LAB_PRINTFUL="pf", LAB_PRINTIFY="py", LAB_PRINTIFY_SHOP="77", LAB_STUDIO="on", LAB_CARD="on", LAB_STUDIO_TO=json.dumps({"name": "The Studio", "address1": "9 Studio St", "city": "New York", "state_code": "NY", "zip": "10009", "country_code": "US"}))
import httpx
from PIL import Image
from starlette.testclient import TestClient
import app, find, market as K, members as M

now, drafts, printed, trays = {}, [], [], []
def outside(q):
    u = str(q.url)
    if "device/code" in u: return httpx.Response(200, json={"device_code": "d", "user_code": "AB-12", "interval": 5})
    if "access_token" in u: return httpx.Response(200, json={"access_token": "x"})
    if u.endswith("/user"): return httpx.Response(200, json={"id": now["id"], "login": f"u{now['id']}", "created_at": "2015-01-01T00:00:00Z"})
    if "graphql.json" in u:
        assert q.headers["x-shopify-access-token"] == "tok"; drafts.append(json.loads(q.content)["variables"]["input"])
        return httpx.Response(200, json={"data": {"draftOrderCreate": {"draftOrder": {"id": "x", "invoiceUrl": "https://shop.myshopify.com/invoices/1"}, "userErrors": []}}})
    if "/products/71" in u: return httpx.Response(200, json={"result": {"variants": [{"id": 5, "size": "L", "color": "Black"}, {"id": 6, "size": "2XL", "color": "Black"}, {"id": 7, "size": "XL", "color": "Black", "in_stock": False}]}})
    if "mockup-generator/printfiles/71" in u:
        assert q.headers["authorization"] == "Bearer pf"
        sew = "EMBROIDERY" in u; pl = {"embroidery_chest_left": 2} if sew else {"front": 1, "back": 1}
        return httpx.Response(200, json={"result": {"variant_printfiles": [{"variant_id": v, "placements": pl} for v in (5, 6)], "printfiles": [{"printfile_id": 1, "width": 1800, "height": 2400, "dpi": 150}, {"printfile_id": 2, "width": 1200, "height": 1200, "dpi": 300}]}})
    if u.endswith("780/print_providers.json"): return httpx.Response(200, json=[{"id": 12}])
    if u.endswith("780/print_providers/12/variants.json"): return httpx.Response(200, json={"variants": [{"id": 1, "title": "9 x 9"}, {"id": 2, "title": '17" x 11"'}]})
    if "printify.com/v1/shops/77/orders" in u: trays.append(json.loads(q.content)); return httpx.Response(200, json={"id": "z"})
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
one_ = lambda **o: [{"place": "Front", "wide": 10, "down": 1, "x": 0, "art": ART, **o}]
base = dict(title="Big <b>Flower", item="tee", prints=one_(), colours=["Black", "White"], up=10, rights=True, pics=[SHOT, SHOT])
sig = lambda b: base64.b64encode(hmac.new(b"shh", b, "sha256").digest()).decode()
def hook(topic, d, key=None):
    b = json.dumps(d).encode(); return web().post("/api/pay/shop", content=b, headers={"x-shopify-hmac-sha256": key or sig(b), "x-shopify-topic": topic, "x-shopify-shop-domain": "shop.myshopify.com"})
def bought(i, d, **o):
    l = d["lineItems"][0]; ref = d["customAttributes"][0]["value"]
    return {"id": i, "name": f"#{i}", "currency": "USD", "financial_status": "paid", "email": "z@z.test", "note_attributes": [{"name": "lab", "value": ref}], "line_items": [{"variant_id": None, "quantity": l["quantity"], "price": l["originalUnitPriceWithCurrency"]["amount"]}], "shipping_address": {"name": "Zed Buyer", "address1": "1 Main", "city": "NY", "province_code": "NY", "country_code": "US", "zip": "10001"}, **o}
shop = lambda c: c.get("/api/m/web/shop", headers=SAME).json()

a, b, out = join(1), join(2), web()
# what cannot be made
for bad in (dict(rights=False), dict(borrowed="a meme picture"), dict(colours=["Puce"], pics=[SHOT]), dict(up=-5), dict(up=float(999)), dict(prints=one_(wide=13)), dict(prints=one_(down=9)), dict(prints=one_(x=3)), dict(prints=one_(art="data:;base64,AAAA")), dict(prints=[]), dict(prints="Front"), dict(prints=one_() * 2), dict(prints=one_(place="Moon")), dict(prints=one_() + one_(place="Left chest, embroidered", wide=3)), dict(item="mug", label={"text": "x", "art": ART}), dict(item="silktee", sale=True), dict(pics=[SHOT]), dict(title=" "), dict(item="car"), dict(prints=one_(art=pic(300, 300)))):
    r = P(a, "piece", **{**base, **bad}); assert r.status_code == 400, (bad.keys(), r.text)
# their own: only they see it, at the base price
i = P(a, "piece", **base).json()["id"]
assert a.get(f"/m/{i}").status_code == 200 and b.get(f"/m/{i}").status_code == 404 and out.get(f"/m/{i}").status_code == 404 and out.get(f"/api/shop/pic/{i}/0.webp").status_code == 404 and a.get(f"/api/shop/pic/{i}/0.webp").status_code == 200
assert P(a, "order", piece=i, colour="Black", size="2XL", qty=2).json()["url"].startswith("https://shop.") and P(b, "order", piece=i, colour="Black", size="L", qty=1).status_code == 400
d = drafts[-1]; assert d["lineItems"][0]["originalUnitPriceWithCurrency"] == {"amount": "34.00", "currencyCode": "USD"} and d["shippingLine"]["priceWithCurrency"]["amount"] == f"{K.post('tee', 'US', 2) / 100:.2f}" and d["shippingAddress"] == {"countryCode": "US"}, d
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
assert len(printed) == 1 and printed[0][1]["gift"]["message"].startswith("Hi Zed.") and "confirm" not in printed[0][0] and printed[0][1]["items"][0]["variant_id"] == 5 and printed[0][1]["recipient"]["zip"] == "10001"
q = printed[0][1]["items"][0]["files"][0]; assert q["position"] == {"area_width": 1800, "area_height": 2400, "width": 1500, "height": 1500, "top": 150, "left": 150}, q
u = q["url"].replace("https://lab.test", ""); assert out.get(u).status_code == 200 and out.get(u.replace("/a0/", "/a1/")).status_code == 404 and out.get(u.replace("/a0/", "/l/")).status_code == 404 and out.get(u.replace(j, i)).status_code == 404 and out.get(u[:-6] + "aa.png").status_code == 404
kept = "".join(p.read_text() for p in (find.STORE / "members").rglob("*.json")); assert "Zed" not in kept and "1 Main" not in kept and "z@z" not in kept
K.desk("orders", ""); t = next((find.STORE / "merch desk").rglob("order.txt")).read_text(); assert "2 x Tee, Black, L" in t and "10.0 inches wide" in t and "Going to: United States" in t and "Zed" not in t and "admin/orders/501" in t, t
K.desk("owed", ""); K.desk("sent", "501"); assert M.read("k/501")["state"] == "sent"
# their own order earns nothing, and money given back is not owed
hook("orders/paid", bought(502, drafts[0])); assert shop(a)["money"]["sold"] == 2
hook("refunds/create", {"id": 1, "order_id": 501, "refund_line_items": [{"quantity": 2, "line_item": {}}]}); assert shop(a)["money"]["all"] == 0 and M.read("k/501")["state"] == "refunded"
# postage: the printer's own table, to the cent
P1 = lambda *a, **o: K.post(*a, today="2027-02-01", **o)
assert (P1("tee", "US", 1), P1("tee", "US", 3), P1("tee", "GB", 1), P1("tee", "FR", 2), P1("hoodie", "JP", 1), P1("hoodie", "BR", 2), P1("hat", "CA", 2)) == (495, 935, 479, 644, 789, 2569, 1578)
assert K.post("tee", "US", 1, today="2026-12-30") == 535 and K.post("tee", "FR", 1, today="2026-12-30") == 499 and P1("metal", "FR", 1) is None and P1("canvas", "JP", 1) is None and P1("tee", "RU", 1) is None and P1("tee", "??", 1) is None and P1("tray", "US", 1) is None
assert P1("tee", "US", 1, box="studio") == 495 + 354 + 60 + 600 + 1122 and P1("tee", "FR", 1, box="studio") is None and P1("hoodie", "US", 2, box="studio") is None
# nothing sells at a loss: every size, every set of places, the label, the card, the card fees on the goods and the postage, in every country
import itertools
for kind, t in K.ITEMS.items():
    if t.get("ask"): continue
    for z in t["sizes"]:
        grown = t["cost"] + (t["more"].get(z, 0) or 0)
        for take in range(1, len(t["places"]) + 1):
            for Q in itertools.combinations(t["places"], take):
                gets, costs = t["price"] + t["more"].get(z, 0) + sum(q["price"] for q in Q), grown + sum(q["cost"] for q in Q) + K.SET["card"]
                for land in ("US", "CA", "FR", "GB", "CH", "AU", "JP", "BR"):
                    c = P1(kind, land, 1)
                    if c is not None: assert gets - costs - (gets + c / 100) * .029 - .3 > 0, (kind, z, [q["name"] for q in Q], land)
# two sides, a label, a country abroad, a note, and thread instead of ink
back = pic(1200, 2400); two = P(a, "piece", **{**base, "prints": one_(place="Left chest, embroidered", wide=3, down=.5) + one_(place="Back", art=back, wide=6, down=0, x=1), "label": {"text": "BODEGA <b>", "art": pic(400, 200)}, "pics": [SHOT] * 3, "back": True, "sale": True}).json()
g = two["id"]; assert two["price"] == 32 + 13 + 9 + 5 + 10, two
K.desk("approve", g); r = out.get("/m/" + g); assert "left chest embroidered, back printed" in r.text and f"{g}/2.webp" in r.text and out.get(f"/api/shop/pic/{g}/2.webp").status_code == 200 and "European Union" in r.text and ">Russia" not in r.text and "Packed by MLow" in r.text and "A card from MLow" in r.text and "script" not in r.text
assert f(out, piece=g, colour="Black", size="L", land="RU").headers["location"].endswith("note=far")
f(out, piece=g, colour="Black", size="2XL", land="FR", note="Happy birthday <b>Ana"); x = drafts[-1]; assert x["shippingLine"]["priceWithCurrency"]["amount"] == "4.99" and "France" in x["shippingLine"]["title"] and x["note"] == "Happy birthday b Ana" and x["shippingAddress"]["countryCode"] == "FR", x
had = len(printed); hook("orders/paid", bought(520, x)); assert M.read("k/520")["state"] == "CHECK THE COUNTRY" and len(printed) == had, "paid for France, gave a New York address"
fr = {"name": "Zed Buyer", "address1": "1 Rue", "city": "Lyon", "country_code": "DE", "zip": "69001"}
hook("orders/paid", {**bought(521, x), "shipping_address": fr, "note": x["note"]}); w = printed[-1][1]; assert len(printed) == had + 1 and w["gift"] == {"subject": "For Zed", "message": "Happy birthday b Ana"} and w["items"][0]["variant_id"] == 6 and w["recipient"]["country_code"] == "DE", w
F = w["items"][0]["files"]; assert [q["type"] for q in F] == ["embroidery_chest_left", "back", "label_inside"] and F[0]["options"] == [{"id": "auto_thread_color", "value": True}] and F[2]["options"][0]["value"] == "native" and F[0]["position"] == {"area_width": 1200, "area_height": 1200, "width": 900, "height": 900, "top": 150, "left": 150} and F[1]["position"] == {"area_width": 1800, "area_height": 2400, "width": 900, "height": 1800, "top": 0, "left": 600}, F
assert all(out.get(q["url"].replace("https://lab.test", "")).status_code == 200 for q in F) and "Ana" not in "".join(p.read_text() for p in (find.STORE / "members").rglob("*.json"))
assert K.position({"wide": 12, "down": 0, "x": 0, "px": [1000, 1000]}, 1500, 1000, 150) == {"area_width": 1500, "area_height": 1000, "width": 1000, "height": 1000, "top": 0, "left": 250}, "a smaller area only shrinks it"
# what the printer refuses never gets as far as a payment (its answers of Dec 31 2026)
had = len(drafts); assert f(out, piece=j, colour="Black", size="XL").headers["location"].endswith("note=out") and "sold out" in out.get(f"/m/{j}?note=out").text and P(a, "order", piece=j, colour="Black", size="XL", qty=1).status_code == 400 and len(drafts) == had
two_ = lambda first: one_(place=first, wide=3, down=.5) + one_(place="Back", wide=6, down=0)
def no(item, prints, **o): r = P(a, "piece", **{**base, "colours": ["Black"], "pics": [SHOT], "item": item, "prints": prints, **o}); return r.status_code == 400 and r.json()["error"]
tag = {"text": "MINE", "art": pic(400, 200)}; stitch = "Left chest, embroidered"
assert "by itself" in no("champhoodie", two_(stitch)) and "by itself" in no("heavyhoodie", one_(place=stitch, wide=3, down=.5), label=tag) and "back print" in no("heavytee", two_("Front"), label=tag)
assert "none of these" in no("uahoodie", one_()) if K.ITEMS["uahoodie"].get("out") else True
assert K.ITEMS["hoodie"]["label"] == K.ITEMS["crew"]["label"] == "label_inside_dtf" and K.ITEMS["tote"]["printful"] != 641, "641 only goes to Australia"
# the printer's own answers of Dec 31 2026: hats have no plain front listed, posters lie down, a canvas needs its sides, hoodies start lower
pl = lambda t, n, w, h, dpi, turn=False: {"variant_printfiles": [{"variant_id": 9, "placements": {t: n}}], "printfiles": [{"printfile_id": n, "width": w, "height": h, "dpi": dpi, "can_rotate": turn}]}
spot = lambda k, n=0: K.ITEMS[k]["places"][n]
assert spot("hat")["type"] == "embroidery_front" and K.area(pl("embroidery_front_large", 75, 1650, 600, 300), 9, spot("hat")) == (1200, 525, 300)
assert K.area(pl("default", 1, 7200, 5400, 300, True), 9, spot("poster")) == (5400, 7200, 300) and K.area(pl("default", 1, 7800, 6600, 300, True), 9, spot("canvas")) == (6600, 7800, 300)
assert K.area(pl("front", 57, 1500, 1500, 150), 9, spot("tote")) == (1500, 1500, 150) and spot("tote")["area"] == [10, 10]
sq = {"wide": 11, "down": 0, "x": 0, "px": [1000, 1000]}; assert K.position(sq, 2100, 2100, 150, spot("hoodie")["drop"])["top"] == 450 and K.position(sq, 1800, 1800, 150, spot("uahoodie")["drop"])["top"] == 150
real = {"hoodie": (14, 14, 12, 16), "champhoodie": (14, 14, 12, 16), "heavyhoodie": (11, 11, 12, 16), "uahoodie": (12, 12, 11.5, 15.3)}
assert all(spot(k, n)["area"][0] <= z[n * 2] and spot(k, n)["area"][1] + spot(k, n)["drop"] <= z[n * 2 + 1] for k, z in real.items() for n in (0, 1)), "a print would run off the garment"
src = Image.new("RGB", (160, 200), "#fff"); src.putpixel((0, 100), (255, 0, 0)); o = io.BytesIO(); src.save(o, "PNG"); big = Image.open(io.BytesIO(K.edges(o.getvalue(), K.ITEMS["canvas"]))); assert big.size == (220, 260) and big.getpixel((30, 130)) == big.getpixel((29, 130)) == (255, 0, 0)
# packed by MLow: it goes to him first, and the slip still carries the buyer's name
f(out, piece=g, colour="Black", size="L", box="studio"); hook("orders/paid", bought(522, drafts[-1])); assert printed[-1][1]["recipient"]["name"] == "The Studio" and "1 Main" not in json.dumps(printed[-1][1])
# asking for a price, answering it, and the tray going to the other printer
tr = P(a, "piece", **{**base, "item": "tray", "prints": one_(place="Whole sheet", wide=17, down=0, art=pic(2200, 1400)), "colours": ["White"], "pics": [SHOT]}).json()["id"]
assert P(a, "order", piece=tr, colour="White", size="One size").status_code == 400 and P(a, "ask", piece=tr, qty=2, land="US", mail="nope").status_code == 400 and P(b, "ask", piece=tr, qty=2, land="US", mail="a@b.co").status_code == 400 and P(a, "ask", piece=tr, qty=2, land="US", mail="a@b.co", words="soon?").status_code == 200
aid = M.names("q")[0][2:]; K.desk("asks", ""); K.desk("price", aid, "210", "24.5"); x = drafts[-1]; assert x["lineItems"][0]["originalUnitPriceWithCurrency"]["amount"] == "210.00" and x["shippingLine"]["priceWithCurrency"]["amount"] == "24.50"
hook("orders/paid", bought(530, x)); assert trays[-1]["line_items"][0]["variant_id"] == 2 and trays[-1]["line_items"][0]["quantity"] == 2 and trays[-1]["address_to"]["first_name"] == "Zed" and M.read("k/530")["state"] == "waiting at Printify"
K.desk("answered", aid); assert not M.names("q"); K.desk("orders", "")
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
me = M.read("m/" + j)["owner"]; K.forget(me); assert not M.read("m/" + j) and out.get("/u/ann-art").status_code == 404 and K.get(j + "-a0.png") is None and K.get(i + "-a0.png"), "the file a paid order still needs is kept"
print("merch: prices are ours, strangers can buy, makers are paid once, and nobody's address is kept")
