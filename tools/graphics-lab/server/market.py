"""The Merch Market: put a design on a shirt, order it, share it, and let other people buy it. Off until the settings below exist.

LAB_MERCH         on
LAB_SHOP, LAB_SHOP_SECRET   the same as in pay.py. The same two webhooks carry these orders.
LAB_SHOP_TOKEN    a Shopify Admin key that may only write draft orders
LAB_PRINTFUL      a Printful key, if paid orders should be put there as drafts. Without it every order waits on the desk, to be placed by hand (Custom Ink takes no orders from other sites).
LAB_PRINTFUL_GO   1 sends orders to print, and charges the Printful account, with nobody checking first
LAB_DRIVE         a Google sign-in client id, so people can keep copies in their own Drive. It is not a secret.

Prices are in web/merch.json. The server works out every price itself, and trusts an order only when the shop's signed note shows the exact line it asked for.
The buyer's name and address stay in Shopify. The lab never keeps them.
MLow's own side, run in server/ with LAB_BUCKET set:
  python market.py review | approve ID | stop ID | orders | sent ORDER | owed | paid MEMBER
"""
import asyncio, base64, hashlib, hmac, html, io, json, os, re, secrets, sys, time
from decimal import Decimal, InvalidOperation
from pathlib import Path

import httpx
from PIL import Image
from starlette.responses import HTMLResponse, JSONResponse, RedirectResponse, Response
from starlette.routing import Route

import find, gate, members as M
from find import Bad

E = lambda k: os.environ.get(k, "").strip()
SET = json.loads((gate.WEB / "merch.json").read_text())
ITEMS, FREE = SET["items"], SET["free"]
SHOP, SECRET, TOKEN, DRIVE = E("LAB_SHOP"), E("LAB_SHOP_SECRET"), E("LAB_SHOP_TOKEN"), E("LAB_DRIVE")
PF, GO = E("LAB_PRINTFUL"), E("LAB_PRINTFUL_GO") == "1"
on = lambda: bool(M.MODE and E("LAB_MERCH") == "on" and re.fullmatch(r"[a-z0-9-]+\.myshopify\.com", SHOP) and SECRET and TOKEN)
ID, HANDLE = r"[0-9a-f]{16}", r"[a-z0-9][a-z0-9-]{1,28}[a-z0-9]"
OPEN = re.compile(rf"/(market|m/{ID}|u/{HANDLE}|embed/{ID}|embed/u/{HANDLE}|api/shop/(order|report|pic/{ID}/\d\.webp|print/{ID}/\d{{10}}/[0-9a-f]{{64}}\.png))")
TAKEN = {"mlow", "admin", "graphicslab", "graphics-lab", "market", "shop", "help", "support", "n3w", "n3wyorkers", "n3w-yorkers", "blossom"}
off, day = M.off, 86400
usd = lambda c: f"${c / 100:.2f}".replace(".00", "")
plus = lambda p: bool(p and p.get("plus", 0) > time.time())


# ---- pictures: a private folder. A picture is only shown for a piece that is on sale, or to the person who made it.
def put(name, data, kind):
    if find.BUCKET:
        return find.bucket().blob("market/" + name).upload_from_string(data, kind)
    (find.STORE / "market").mkdir(parents=True, exist_ok=True)
    (find.STORE / "market" / name).write_bytes(data)


def get(name):
    if find.BUCKET:
        b = find.bucket().blob("market/" + name)
        return b.download_as_bytes() if b.exists() else None
    p = find.STORE / "market" / name
    return p.read_bytes() if p.exists() else None


def bin_(i):
    if find.BUCKET:
        for b in find.bucket().list_blobs(prefix=f"market/{i}"):
            b.delete()
    else:
        for p in (find.STORE / "market").glob(i + "*"):
            p.unlink()


def picture(text, most, kind, side):
    """Opens what was sent and writes it out fresh, so nothing hidden in the file is kept."""
    try:
        raw = base64.b64decode(str(text).split(",")[-1], validate=True)
        im = Image.open(io.BytesIO(raw), formats=["PNG", "WEBP", "JPEG"])
        if len(raw) > most or im.width * im.height > 40_000_000:
            raise Bad("That picture is too large to print from here")
        im = im.convert("RGBA")
    except Bad:
        raise
    except Exception:
        raise Bad("That picture could not be read")
    w, h = im.size
    if side:
        im.thumbnail((side, side))
    b = io.BytesIO()
    im.save(b, kind, **({"quality": 86} if kind == "WEBP" else {}))
    return b.getvalue(), w, h


# ---- pieces: one design, on one kind of thing, in up to five colours
def price(p, size, own=False):
    """In cents. Somebody ordering their own piece does not pay themselves."""
    k = ITEMS[p["item"]]
    return round((k["price"] + k["more"].get(size, 0) + (0 if own else p["up"])) * 100)


def share(p, by=None):
    k = ITEMS[p["item"]]
    return {"id": p["id"], "title": p["title"], "item": p["item"], "what": k["name"], "colours": p["colours"], "state": p["state"], "up": p["up"], "price": price(p, k["sizes"][0]) / 100, "by": by or p["name"], "handle": p.get("handle"), "likes": p.get("likes", 0), "earn": round(p["up"] * SET["share"], 2)}


def mine(i):
    return sorted((x for x in (M.read("m/" + n) for n in (M.read("ps/" + i) or {}).get("ids", [])) if x), key=lambda x: -x["at"])


def show(p):
    """Keeps the public list in step with a piece."""
    def up(d):
        d = {k: v for k, v in (d or {}).items() if k != p["id"]}
        if p["state"] == "live":
            d[p["id"]] = {**share(p), "at": p["at"]}
        return dict(sorted(d.items(), key=lambda kv: -kv[1]["at"])[:3000])
    M.change("live", up)


async def piece(request, me):
    """Saves a piece. It can be ordered by its maker at once. Selling to others waits for MLow's yes."""
    d = await M.body(request, 34 * 1024 * 1024)
    k = ITEMS.get(d.get("item"))
    if not k or d.get("place") not in k["places"]:
        raise Bad("Pick something to print on")
    colours = list(dict.fromkeys(d.get("colours") or []))
    if not 1 <= len(colours) <= 5 or any(c not in k["colours"] for c in colours) or len(d.get("pics") or []) != len(colours):
        raise Bad("Pick one to five colours")
    if d.get("rights") is not True:
        raise Bad("Tick the box to say this is yours to print")
    if d.get("borrowed"):
        raise Bad("This design uses " + re.sub(r"[^\w ,]", "", str(d["borrowed"]))[:80] + ", which belongs to other people. It is fine as a joke to post, but it cannot be printed here.")
    title = re.sub(r"\s+", " ", re.sub(r"[<>\x00-\x1f]", "", str(d.get("title") or ""))).strip()[:60]
    if not title:
        raise Bad("Give it a name")
    up = float(d.get("up") or 0)
    if not 0 <= up <= 200 or up != up:
        raise Bad("Add between $0 and $200 for yourself")
    wide, down = float(d.get("wide") or 0), float(d.get("down") or 0)
    if not 1 <= wide <= k["area"][0] or not 0 <= down <= k["area"][1]:
        raise Bad("That does not fit the print area")
    sale = d.get("sale") is True
    M.slow("piece", me["id"], 30, 3600)
    if sale and not plus(me) and sum(x["state"] in ("live", "waiting") for x in await off(mine, me["id"])) >= FREE["pieces"]:
        raise Bad(f"You can sell {FREE['pieces']} pieces at a time. Plus has no limit.")
    art, w, h = await off(picture, d.get("art"), 26 * 1024 * 1024, "PNG", 0)
    tall = wide * h / w
    if tall > k["area"][1] + .05 or down + tall > k["area"][1] + .05:
        raise Bad("That is too tall for the print area. Make it smaller.")
    if w / wide < 100:
        raise Bad("That would print soft. Make it smaller on the garment, or start from a larger board.")
    pics = [(await off(picture, x, 2 * 1024 * 1024, "WEBP", 1000))[0] for x in d["pics"]]
    i = secrets.token_hex(8)
    await off(put, i + ".png", art, "image/png")
    for n, b in enumerate(pics):
        await off(put, f"{i}-{n}.webp", b, "image/webp")
    page = me.get("page") or {}
    p = {"id": i, "owner": me["id"], "name": page.get("name") or me["name"], "handle": page.get("handle") if page.get("shown") and plus(me) else None, "title": title, "item": d["item"], "place": d["place"], "colours": colours, "up": round(up, 2), "wide": round(wide, 2), "down": round(down, 2), "px": [w, h],
         "state": "waiting" if sale else "private", "at": int(time.time()), "likes": 0, "ai": d.get("ai") is True}
    await off(M.change, "m/" + i, lambda _: p)
    await off(M.change, "ps/" + me["id"], lambda x: {"ids": [*(x or {"ids": []})["ids"], i]})
    return share(p)


async def edit(request, me):
    d = await M.body(request, 4096)
    p = await owned(d.get("piece"), me)
    what = d.get("what")
    if what == "delete":
        await off(M.change, "ps/" + me["id"], lambda x: {"ids": [n for n in x["ids"] if n != p["id"]]})
        p = await off(M.change, "m/" + p["id"], lambda x: {**x, "state": "gone"})   # kept while paid orders may still need the print file
        await off(show, p)
        return {"ok": True}
    if p["state"] == "stopped":
        raise Bad("MLow took this one down, so it cannot go back on sale")
    if what == "sell" and p["state"] == "private":
        if not plus(me) and sum(x["state"] in ("live", "waiting") for x in await off(mine, me["id"])) >= FREE["pieces"]:
            raise Bad(f"You can sell {FREE['pieces']} pieces at a time. Plus has no limit.")
        new = "live" if p.get("passed") else "waiting"
    elif what == "hide":
        new = "private"
    else:
        raise Bad("That could not be changed")
    p = await off(M.change, "m/" + p["id"], lambda x: {**x, "state": new})
    await off(show, p)
    return share(p)


async def owned(i, me):
    p = await off(M.read, "m/" + i) if re.fullmatch(ID, str(i or "")) else None
    if not p or p["owner"] != me["id"] or p["state"] == "gone":
        raise Bad("No such piece")
    return p


# ---- the maker's own side
async def shop(request, me):
    """Everything the My shop and My page screens need."""
    led = (await off(M.read, "e/" + me["id"]) or {"rows": {}})["rows"].values()
    page = me.get("page") or {}
    ready = time.time() - SET["hold"] * day
    good = [r for r in led if not r.get("back")]
    return {"on": on(), "pieces": [share(p) for p in await off(mine, me["id"])], "plus": plus(me), "until": time.strftime("%B %-d, %Y", time.gmtime(me["plus"])) if plus(me) else None, "site": M.SITE, "drive": DRIVE if plus(me) else "", "driveSoon": bool(DRIVE),
            "page": {"handle": page.get("handle", ""), "name": page.get("name", me["name"]), "about": page.get("about", ""), "shown": bool(page.get("shown"))}, "payto": me.get("payto", ""), "likes": me.get("likes", []),
            "money": {"sold": sum(r["qty"] for r in good), "all": round(sum(r["usd"] for r in good), 2), "ready": round(sum(r["usd"] for r in good if not r.get("paid") and r["at"] < ready), 2), "soon": round(sum(r["usd"] for r in good if not r.get("paid") and r["at"] >= ready), 2), "paid": round(sum(r["usd"] for r in good if r.get("paid")), 2)}}


async def page_(request, me):
    d = await M.body(request, 8192)
    if "payto" in d:
        me = await off(M.change, "p/" + me["id"], lambda x: x and {**x, "payto": re.sub(r"[<>\x00-\x1f]", "", str(d["payto"])).strip()[:120]})
        return {"ok": True}
    if not plus(me):
        raise Bad("A public page is part of Plus")
    h = str(d.get("handle") or "").strip().lower()
    if not re.fullmatch(HANDLE, h):
        raise Bad("Use 3 to 30 letters, numbers and dashes for your address")
    old = (me.get("page") or {}).get("handle")
    if h != old:
        if h in TAKEN or "mlow" in h:
            raise Bad("That address is kept back. Try another.")

        def claim(x):
            if x and x["id"] != me["id"]:
                raise Bad("Somebody has that address already")
            return {"id": me["id"]}
        await off(M.change, "h/" + h, claim)
        if old:
            await off(M.drop, "h/" + old)
    text = lambda k, n: re.sub(r"[<>\x00-\x08\x0b-\x1f]", "", str(d.get(k) or "")).strip()[:n]
    page = {"handle": h, "name": text("name", 40) or me["name"], "about": text("about", 280), "shown": d.get("shown") is True}
    await off(M.change, "p/" + me["id"], lambda x: x and {**x, "page": page})

    def names():
        for p in mine(me["id"]):
            show(M.change("m/" + p["id"], lambda x: {**x, "name": page["name"], "handle": h if page["shown"] else None}))
    await off(names)
    return page


async def like(request, me):
    d = await M.body(request, 4096)
    p = await off(M.read, "m/" + d["piece"]) if re.fullmatch(ID, str(d.get("piece", ""))) else None
    if not p or p["state"] != "live":
        raise Bad("No such piece")
    M.slow("like", me["id"], 200, 3600)
    want, moved = d.get("on") is True, []

    def one(x):
        L = x.get("likes", [])
        moved[:] = [1] if want != (p["id"] in L) else []
        return {**x, "likes": ([p["id"], *L][:200] if want else [n for n in L if n != p["id"]])} if moved else None
    await off(M.change, "p/" + me["id"], one)
    if moved:
        p = await off(M.change, "m/" + p["id"], lambda x: {**x, "likes": max(0, x.get("likes", 0) + (1 if want else -1))})
        await off(show, p)
    return {"likes": p.get("likes", 0), "on": want}


async def live(request, me):
    return {"items": list((await off(M.read, "live") or {}).values())[:300], "likes": me.get("likes", [])}


# ---- paying: a private Shopify checkout with one made to order line, so each piece can have its own price
DRAFT = "mutation($input: DraftOrderInput!) { draftOrderCreate(input: $input) { draftOrder { id invoiceUrl } userErrors { message } } }"


async def checkout(ref, title, cents, qty, ship):
    line = {"title": title, "quantity": qty, "originalUnitPriceWithCurrency": {"amount": f"{cents / 100:.2f}", "currencyCode": "USD"}, "requiresShipping": ship, "taxable": True}
    d = {"lineItems": [line], "customAttributes": [{"key": "lab", "value": ref}], "tags": ["graphics-lab"], "allowDiscountCodesInCheckout": False, "acceptAutomaticDiscounts": False}
    if ship:
        d["shippingLine"] = {"title": "Standard shipping, United States", "priceWithCurrency": {"amount": f"{SET['ship']['first'] + SET['ship']['more'] * (qty - 1):.2f}", "currencyCode": "USD"}}
    r = await find.http.post(f"https://{SHOP}/admin/api/2026-10/graphql.json", headers={"X-Shopify-Access-Token": TOKEN}, json={"query": DRAFT, "variables": {"input": d}})
    try:
        url = r.json()["data"]["draftOrderCreate"]["draftOrder"]["invoiceUrl"]
    except (KeyError, TypeError, ValueError):
        url = ""
    if not str(url).startswith("https://"):
        print("shopify made no checkout:", r.status_code, r.text[:300], file=sys.stderr)
        raise Bad("The checkout did not open. Try again in a moment.")
    return url


async def start(d, me, at):
    p = await off(M.read, "m/" + d["piece"]) if re.fullmatch(ID, str(d.get("piece", ""))) else None
    own = bool(me and p and p["owner"] == me["id"])
    if not on() or not p or not (p["state"] == "live" or own and p["state"] in ("private", "waiting")):
        raise Bad("That piece is not for sale")
    k, size, colour, qty = ITEMS[p["item"]], d.get("size"), d.get("colour"), int(d.get("qty") or 1)
    if size not in k["sizes"] or colour not in p["colours"] or not 1 <= qty <= 10:
        raise Bad("Pick a size, a color, and one to ten")
    M.slow("order", at, 20, 3600)
    await off(M.daily, "drafts", 500, "The market is very busy today. Please come back tomorrow.")
    ref, cents = "mer-" + secrets.token_urlsafe(18), price(p, size, own)
    await off(M.change, "b/" + ref, lambda _: {"piece": p["id"], "maker": p["owner"], "size": size, "colour": colour, "qty": qty, "cents": cents, "up": 0 if own else p["up"], "at": int(time.time())})
    return await checkout(ref, f"{p['title']}, {k['name'].lower()}, {colour}, {size}", cents, qty, True)


async def mine_order(request, me):
    return {"url": await start(await M.body(request, 4096), me, me["id"])}


async def join_plus(request, me):
    if not on():
        raise Bad("Plus is not open yet")
    M.slow("plus", me["id"], 10, 3600)
    ref = "plu-" + secrets.token_urlsafe(18)
    await off(M.change, "b/" + ref, lambda _: {"id": me["id"], "qty": 1, "cents": round(SET["plus"] * 100), "at": int(time.time())})
    return {"url": await checkout(ref, "Graphics Lab Plus, one year", round(SET["plus"] * 100), 1, False)}


def ours(ref):
    return bool(re.fullmatch(r"(mer|plu)-[\w-]{20,40}", str(ref)))


def matches(d, b):
    """A line without a variant can only come from a draft order made with our key, so a cheap basket carrying somebody's reference buys nothing."""
    try:
        return d.get("currency") == "USD" and any(l.get("variant_id") is None and l["quantity"] == b["qty"] and round(Decimal(str(l["price"])) * 100) == b["cents"] for l in d.get("line_items", []))
    except (InvalidOperation, KeyError, TypeError):
        return False


async def paid(ref, d):
    n, b = int(d["id"]), await off(M.read, "b/" + ref)
    if not b or not matches(d, b):
        await off(M.change, f"lost/shop-{n}", lambda x: x or {"ref": ref, "day": M.today()})
        print("paid, but it does not match what was asked for:", n, file=sys.stderr)
        return
    if ref.startswith("plu-"):
        await off(M.change, "p/" + b["id"], lambda p: None if not p or str(n) in p.get("plusby", {}) else {**p, "plus": max(time.time(), p.get("plus", 0)) + 365 * day, "plusby": {**p.get("plusby", {}), str(n): 1}})
        await off(M.change, f"k/{n}", lambda x: x or {"plus": b["id"], "state": "plus", "at": int(time.time())})
        return
    first = []

    def once(x):
        first[:] = [] if x else [1]
        return x or {**b, "order": n, "name": str(d.get("name", n)), "state": "to place", "abroad": ((d.get("shipping_address") or {}).get("country_code") or "US") != "US", "at": int(time.time())}
    k = await off(M.change, f"k/{n}", once)
    if b["up"]:                               # safe to repeat: one row for each order
        row = {"usd": round(b["up"] * b["qty"] * SET["share"], 2), "qty": b["qty"], "piece": b["piece"], "at": k["at"]}
        await off(M.change, "e/" + b["maker"], lambda e: None if e and str(n) in e["rows"] else {"rows": {**(e or {"rows": {}})["rows"], str(n): row}})
    if first and PF and not k["abroad"]:
        try:
            await asyncio.wait_for(printful(k, d), 4)
        except Exception as x:                # the order still waits on the desk
            print("printful did not take order", n, type(x).__name__, str(x)[:200], file=sys.stderr)


async def back(d):
    """Money given back: the maker is not paid for it, and an order not yet printed is stopped."""
    n, whole = int(d["order_id"]), sum(int(r["quantity"]) for r in d.get("refund_line_items", []))
    k = await off(M.read, f"k/{n}")
    if not k:
        return False
    if whole:
        k = await off(M.change, f"k/{n}", lambda x: {**x, "was": x["state"], "state": "refunded"} if x["state"] != "refunded" else None)
        if k and k.get("maker"):
            await off(M.change, "e/" + k["maker"], lambda e: e and str(n) in e["rows"] and {"rows": {**e["rows"], str(n): {**e["rows"][str(n)], "back": True}}} or None)
        if k and k.get("plus"):
            await off(M.change, "p/" + k["plus"], lambda p: p and {**p, "plus": max(0, p.get("plus", 0) - 365 * day)})
    return True


def sign(i, until):
    return hmac.new(SECRET.encode(), f"print:{i}:{until}".encode(), "sha256").hexdigest()


async def printful(k, d):
    """Puts a paid order into Printful. It stays a draft there, and costs nothing, until somebody confirms it."""
    p, a, n = await off(M.read, "m/" + k["piece"]), d.get("shipping_address") or {}, k["order"]
    item = ITEMS[p["item"]]
    v = (await find.http.get(f"https://api.printful.com/products/{item['printful']}")).json()["result"]["variants"]
    size = "18″×24″" if p["item"] == "poster" else k["size"]
    vid = next(x["id"] for x in v if x["size"] == size and (p["item"] == "poster" or x["color"] == k["colour"]))
    until = int(time.time()) + 30 * day
    f = {"type": "back" if p["place"] == "Back" else "default", "url": f"{M.SITE}/api/shop/print/{p['id']}/{until}/{sign(p['id'], until)}.png"}
    if p["item"] != "poster":
        w, h = p["wide"], p["wide"] * p["px"][1] / p["px"][0]
        z = lambda q: round(q * 150)
        f["position"] = {"area_width": z(item["area"][0]), "area_height": z(item["area"][1]), "width": z(w), "height": z(h), "top": z(p["down"]), "left": z((item["area"][0] - w) / 2)}
    to = {"name": a.get("name"), "address1": a.get("address1"), "address2": a.get("address2"), "city": a.get("city"), "state_code": a.get("province_code"), "country_code": a.get("country_code"), "zip": a.get("zip"), "email": d.get("email")}
    r = await find.http.post("https://api.printful.com/orders" + ("?confirm=1" if GO else ""), headers={"Authorization": "Bearer " + PF}, json={"external_id": f"lab{n}", "recipient": to, "items": [{"variant_id": vid, "quantity": k["qty"], "files": [f]}]})
    if r.status_code >= 300:
        raise RuntimeError(f"{r.status_code} {r.text[:160]}")
    await off(M.change, f"k/{n}", lambda x: {**x, "state": "at Printful" if GO else "Printful draft"})


# ---- the public pages. No scripts at all: the buy form is a plain form.
CSS = """@font-face{font-family:Redacted;src:url(FONT)}*{box-sizing:border-box}body{margin:0;background:#e7eaed;color:#0d0d0d;font:17px/1.45 system-ui,sans-serif}a{color:inherit}main,header{width:min(100% - 40px,1180px);margin:auto}header{display:flex;justify-content:space-between;align-items:center;padding:22px 0}header img{height:26px;display:block}header a{font-weight:600;text-decoration:none}
h1{font:400 clamp(44px,8vw,96px)/.96 Redacted,sans-serif;margin:28px 0 14px;text-transform:uppercase;overflow-wrap:anywhere}h2{font-size:22px;margin:52px 0 16px}p{max-width:60ch;margin:0 0 14px}.soft{color:#3b4650}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:18px;padding-bottom:72px}.card{text-decoration:none;display:block}.card img{width:100%;aspect-ratio:1;object-fit:contain;background:#fff;border-radius:16px;display:block}.card b{display:block;margin-top:10px}
.buy{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(280px,1fr);gap:40px;padding:12px 0 72px;align-items:start}.pics{background:#fff;border-radius:20px;overflow:hidden;display:grid}.pics img{grid-area:1/1;width:100%;aspect-ratio:1;object-fit:contain;display:none}.buy h1{font-size:clamp(38px,5vw,68px);margin-top:0}.price{font-size:26px;font-weight:700}fieldset{border:0;padding:0;margin:0 0 20px}legend{font-weight:600;padding:0;margin-bottom:8px}
.opts{display:flex;flex-wrap:wrap;gap:8px}.opts label{position:relative;cursor:pointer}.opts input{position:absolute;opacity:0;inset:0}.opts span{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border-radius:12px;background:#fff;border:2px solid #fff}.opts i{width:20px;height:20px;border-radius:50%;border:1px solid #87919b}.opts input:checked+span{border-color:#0d0d0d}.opts input:focus-visible+span,a:focus-visible,button:focus-visible,select:focus-visible{outline:3px solid #2962ff;outline-offset:2px}
select,button,.go{font:inherit;min-height:52px;border-radius:12px;border:0;padding:0 18px}select{background:#fff;min-width:110px}button,.go{display:inline-flex;align-items:center;justify-content:center;background:#0d0d0d;color:#fff;font-weight:600;cursor:pointer;text-decoration:none;width:100%}button:hover,.go:hover{background:#2962ff}.quiet{background:none;color:#3b4650;text-decoration:underline;width:auto;min-height:44px;padding:0;font-weight:400;font-size:15px}.quiet:hover{background:none;color:#0d0d0d}
.embed{background:#fff}.embed main{width:100%;padding:14px}.embed .card img{border-radius:10px}.embed .go{margin-top:12px;min-height:46px}.embed .grid{padding:0;grid-template-columns:repeat(auto-fill,minmax(180px,1fr))}@media(max-width:760px){.buy{grid-template-columns:1fr;gap:24px}}"""
CSS = CSS.replace("FONT", gate._uri("font/otf", "fonts/n3w-redacted.otf"))
LOGO, ICON, X = gate._uri("image/png", "logo.png"), gate._uri("image/png", "favicon.png"), html.escape


def out(title, inside, embed=False, pic="", more="", status=200):
    top = "" if embed else f'<header><a href="/market"><img src="{LOGO}" alt="MLow Graphics Lab"></a><a href="/market">Merch Market</a></header>'
    og = f'<meta property="og:title" content="{X(title)}"><meta property="og:image" content="{M.SITE}{pic}"><meta name="twitter:card" content="summary_large_image">' if pic else ""
    t = f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{X(title)}</title>{og}<link rel="icon" href="{ICON}"><style>{CSS}{more}</style></head><body class="{"embed" if embed else ""}">{top}<main>{inside}</main></body></html>'
    head = {"cache-control": "no-store", "x-content-type-options": "nosniff", "referrer-policy": "same-origin",
            "content-security-policy": f"default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; font-src data:; form-action 'self' https:; base-uri 'none'; frame-ancestors {'*' if embed else chr(39) + 'none' + chr(39)}"}
    return HTMLResponse(t, status, headers=head)


def tile(p, embed=False):
    return f'<a class="card" href="/m/{p["id"]}"{" target=_blank rel=noopener" if embed else ""}><img src="/api/shop/pic/{p["id"]}/0.webp" alt="{X(p["title"])}, {X(p["what"].lower())}" loading="lazy"><b>{X(p["title"])}</b><span class="soft">{X(p["what"])}, {usd(round(p["price"] * 100))}</span></a>'


nope = lambda embed=False: out("Not here", "<h1>Not here</h1><p>This piece or page is not on show right now.</p>" + ("" if embed else '<p><a href="/market">See the Merch Market</a></p>'), embed, status=404)


async def look(request, i):
    p = await off(M.read, "m/" + i)
    me = await M.web_person(request)
    own = bool(p and me and me["id"] == p["owner"])
    return (p if p and (p["state"] == "live" or own and p["state"] in ("private", "waiting", "stopped")) else None), own


async def one(request):
    i = request.path_params["id"]
    if not on() or not re.fullmatch(ID, i):
        return nope()
    p, own = await look(request, i)
    if not p:
        return nope()
    k, note = ITEMS[p["item"]], request.query_params.get("note", "")
    notes = {"sent": "Thank you. MLow will look at it.", "wrong": "That could not be ordered. Check your choices and try again."}
    hexes = k["colours"]
    pick = "".join(f'<label><input type="radio" name="colour" value="{X(c)}" id="c{n}"{" checked" if n == 0 else ""}><span><i style="background:{hexes[c]}"></i>{X(c)}</span></label>' for n, c in enumerate(p["colours"]))
    sizes = "".join(f'<option value="{X(z)}"{" selected" if z == "L" else ""}>{X(z)}{", " + usd(price(p, z, own)) if k["more"].get(z) else ""}</option>' for z in k["sizes"])
    more = "".join(f"main:has(#c{n}:checked) .p{n}{{display:block}}" for n in range(len(p["colours"])))
    by = f'<a href="/u/{p["handle"]}">{X(p["name"])}</a>' if p.get("handle") else X(p["name"])
    pics = "".join(f'<img class="p{n}" src="/api/shop/pic/{i}/{n}.webp" alt="{X(p["title"])} on a {X(c.lower())} {X(k["name"].lower())}">' for n, c in enumerate(p["colours"]))
    inside = f"""<div class="buy"><div class="pics">{pics}</div><div><h1>{X(p['title'])}</h1><p class="soft">{X(k['name'])}, by {by}</p><p class="price">{usd(price(p, k['sizes'][0], own))}</p>{'<p role="status"><b>' + notes[note] + '</b></p>' if note in notes else ''}{'<p><b>' + ('This one is yours.' if p['state'] == 'live' else 'Only you can see this page.') + f"</b> You pay the base price. Other people pay {usd(price(p, k['sizes'][0]))}.</p>" if own else ''}
<form method="post" action="/api/shop/order"><input type="hidden" name="piece" value="{i}"><fieldset><legend>Color</legend><div class="opts">{pick}</div></fieldset><fieldset><legend>Size and how many</legend><div class="opts"><select name="size" aria-label="Size">{sizes}</select><select name="qty" aria-label="How many">{''.join(f'<option>{q}</option>' for q in range(1, 11))}</select></div></fieldset><button>Buy with Shop Pay or card</button></form>
<p class="soft" style="margin-top:18px">Made when you order it, on {X(k['blank'])}. Shipping in the United States is {usd(SET['ship']['first'] * 100)}, and {usd(SET['ship']['more'] * 100)} for each one more. You give your address on the next page.{' Parts of this design were made with AI.' if p.get('ai') else ''}</p>
<form method="post" action="/api/shop/report"><input type="hidden" name="piece" value="{i}"><button class="quiet">Report this piece</button></form></div></div>"""
    return out(f"{p['title']}, {k['name'].lower()}", inside, pic=f"/api/shop/pic/{i}/0.webp", more=more)


async def market(request):
    if not on():
        return nope()
    L = list((await off(M.read, "live") or {}).values())
    return out("Merch Market", "<h1>Merch Market</h1><p>Shirts, bags and posters by people who use the MLow Graphics Lab. Each one is made when you order it, and its maker gets paid.</p>" + (f'<div class="grid">{"".join(map(tile, L[:300]))}</div>' if L else "<p>The first pieces are on their way.</p>"))


async def person_of(h):
    x = await off(M.read, "h/" + h) if re.fullmatch(HANDLE, h) else None
    p = await off(M.read, "p/" + x["id"]) if x else None
    return p if p and plus(p) and (p.get("page") or {}).get("shown") else None


async def profile(request, embed=False):
    p = await person_of(request.path_params["handle"]) if on() else None
    if not p:
        return nope(embed)
    all_, g = await off(M.read, "live") or {}, p["page"]
    made = [v for v in all_.values() if v.get("handle") == g["handle"]]
    if embed:
        return out(g["name"], f'<div class="grid">{"".join(tile(v, True) for v in made[:60])}</div>', True)
    liked = [all_[i] for i in p.get("likes", []) if i in all_][:60]
    about = X(g["about"]).replace("\n", "<br>")
    row = lambda t, L: f'<h2>{t}</h2><div class="grid">{"".join(map(tile, L))}</div>' if L else ""
    return out(g["name"], f"<h1>{X(g['name'])}</h1><p>{about}</p>" + (row("Pieces", made) + row("Favorites", liked) or "<p>Nothing here yet.</p>"), pic=f"/api/shop/pic/{made[0]['id']}/0.webp" if made else "")


async def profile_embed(request):
    return await profile(request, True)


async def embed(request):
    i = request.path_params["id"]
    p = await off(M.read, "m/" + i) if on() and re.fullmatch(ID, i) else None
    if not p or p["state"] != "live":
        return nope(True)
    return out(p["title"], tile(share(p), True) + f'<a class="go" href="/m/{i}" target="_blank" rel="noopener">Buy</a>', True)


async def pic(request):
    i, n = request.path_params["id"], request.path_params["n"]
    p, _ = await look(request, i) if on() and re.fullmatch(ID, i) and re.fullmatch(r"\d", n) else (None, 0)
    b = await off(get, f"{i}-{n}.webp") if p else None
    return Response(b, media_type="image/webp", headers={"cache-control": "public, max-age=300" if p["state"] == "live" else "no-store"}) if b else Response(status_code=404)


async def print_file(request):
    """For the printer only: a long signed address that stops working after a month."""
    i, until, sig = (request.path_params[k] for k in ("id", "until", "sig"))
    if not on() or not re.fullmatch(ID, i) or not until.isdigit() or int(until) < time.time() or not hmac.compare_digest(sig.encode(), sign(i, until).encode()):
        return Response(status_code=404)
    b = await off(get, i + ".png")
    return Response(b, media_type="image/png", headers={"cache-control": "no-store"}) if b else Response(status_code=404)


def form(fn):
    async def wrap(request):
        if not on() or request.headers.get("sec-fetch-site") != "same-origin":
            return JSONResponse({"error": "Not allowed"}, 403)
        b = b""
        async for part in request.stream():
            b += part
            if len(b) > 4096:
                return JSONResponse({"error": "Too large"}, 413)
        d = {k: v[0] for k, v in gate.parse_qs(b.decode("utf-8", "replace")).items()}
        i = d.get("piece", "")
        if not re.fullmatch(ID, i):
            return nope()
        try:
            return RedirectResponse(await fn(request, d), 303)
        except (Bad, ValueError, httpx.HTTPError) as e:
            print("order page:", type(e).__name__, str(e)[:160], file=sys.stderr)
            return RedirectResponse(f"/m/{i}?note=wrong", 303)
    return wrap


async def order(request, d):
    return await start(d, await M.web_person(request), gate.address(request))


async def report(request, d):
    M.slow("report", gate.address(request), 10, 3600)
    who = M.sha(M.person_id("place", gate.address(request)))[:12]
    await off(M.change, "m/" + d["piece"], lambda x: x and x["state"] == "live" and {**x, "reports": list(dict.fromkeys([*x.get("reports", []), who]))[:50]} or None)
    return f"/m/{d['piece']}?note=sent"


def forget(i):
    """A member left: their pieces come down and their pictures go, unless a paid order still needs the print file."""
    busy = {k["piece"] for k in map(M.read, M.names("k")) if k and k.get("state") in ("to place", "Printful draft") and k.get("piece")}
    for n in (M.read("ps/" + i) or {}).get("ids", []):
        p = M.change("m/" + n, lambda x: x and {**x, "state": "gone", "name": "Friend", "handle": None, "owner": "gone"})
        if p:
            show(p)
        if n not in busy:
            bin_(n)
            M.drop("m/" + n)
    M.drop("ps/" + i)
    for h in M.names("h"):
        if (M.read(h) or {}).get("id") == i:
            M.drop(h)


W = lambda fn: M.near(fn)
routes = [Route("/market", market), Route("/m/{id}", one), Route("/u/{handle}", profile), Route("/embed/u/{handle}", profile_embed), Route("/embed/{id}", embed), Route("/api/shop/pic/{id}/{n}.webp", pic), Route("/api/shop/print/{id}/{until}/{sig}.png", print_file),
          Route("/api/shop/order", form(order), methods=["POST"]), Route("/api/shop/report", form(report), methods=["POST"]),
          Route("/api/m/web/shop", W(shop)), Route("/api/m/web/live", W(live)), *[Route("/api/m/web/" + n, W(f), methods=["POST"]) for n, f in (("piece", piece), ("piece/edit", edit), ("page", page_), ("like", like), ("order", mine_order), ("plus", join_plus))]]


# ---- MLow's own side
def desk(what, arg):
    pieces = lambda: [p for p in map(M.read, M.names("m")) if p]
    folder = Path(E("LAB_DESK") or find.STORE / "merch desk")
    if what == "review":
        for p in pieces():
            if p["state"] == "waiting" or p["state"] == "live" and p.get("reports"):
                folder.mkdir(parents=True, exist_ok=True)
                (folder / f"look at {p['id']}.webp").write_bytes(get(p["id"] + "-0.webp") or b"")
                print(p["id"], p["state"], repr(p["title"]), "by", p["name"], ITEMS[p["item"]]["name"], f"+${p['up']}", f"{len(p.get('reports', []))} reports" if p.get("reports") else "")
        print("Pictures are in", folder)
    elif what in ("approve", "stop") and re.fullmatch(ID, arg):
        p = M.change("m/" + arg, lambda x: x and {**x, "state": "live" if what == "approve" else "stopped", "passed": what == "approve", "reports": []})
        print("No such piece" if not p else p["title"] + " is " + p["state"])
        p and show(p)
    elif what == "orders":
        for k in filter(None, map(M.read, sorted(M.names("k")))):
            if k["state"] not in ("to place", "Printful draft"):
                continue
            p = M.read("m/" + k["piece"])
            t, f = ITEMS[p["item"]], folder / f"order {k['name'].strip('#')}"
            f.mkdir(parents=True, exist_ok=True)
            (f / "print this.png").write_bytes(get(p["id"] + ".png"))
            (f / "how it looks.webp").write_bytes(get(f"{p['id']}-{p['colours'].index(k['colour'])}.webp"))
            text = f"""Order {k['name']}, {k['state']}{' (OUTSIDE THE UNITED STATES: check shipping first)' if k['abroad'] else ''}

{k['qty']} x {t['name']}, {k['colour']}, {k['size']}
Same as: {t['blank']}
Print: {p['place']}, {p['wide']} inches wide, {p['down']} inches below the top of the print area, centered
Design: {p['title']} by {p['name']}

Paid: {usd(k['cents'] * k['qty'])} plus shipping. The maker gets ${k['up'] * k['qty'] * SET['share']:.2f}.

Name and address: https://{SHOP or 'YOUR-SHOP.myshopify.com'}/admin/orders/{k['order']}

At Custom Ink: start a design, pick the garment and color above, upload "print this.png", set the width, and ship it to the buyer's address.
When it is on its way, mark it sent in Shopify, then run: python market.py sent {k['order']}
"""
            (f / "order.txt").write_text(text)
            print(text.split("\n\n")[0], "|", text.split("\n\n")[1].split("\n")[0])
        print("Folders are in", folder)
    elif what == "sent" and arg.isdigit():
        print("Marked sent" if M.change("k/" + arg, lambda x: x and {**x, "state": "sent"}) else "No such order")
    elif what == "owed":
        ready = time.time() - SET["hold"] * day
        for n in M.names("e"):
            r = [x for x in M.read(n)["rows"].values() if not x.get("paid") and not x.get("back") and x["at"] < ready]
            t, p = sum(x["usd"] for x in r), M.read("p/" + n[2:]) or {}
            if t >= SET["least"]:
                print(f"{n[2:]}  ${t:.2f}  {p.get('name', 'left the lab')}  pay to: {p.get('payto') or 'they have not said yet'}")
    elif what == "paid" and re.fullmatch(r"[0-9a-f]{40}", arg):
        ready = time.time() - SET["hold"] * day
        M.change("e/" + arg, lambda e: e and {"rows": {k: {**x, "paid": M.today()} if not x.get("paid") and not x.get("back") and x["at"] < ready else x for k, x in e["rows"].items()}})
        print("Marked paid. This only writes it down: the money is sent by you.")
    else:
        print(__doc__)


if __name__ == "__main__":
    desk(*(sys.argv[1:3] + ["", ""])[:2])
