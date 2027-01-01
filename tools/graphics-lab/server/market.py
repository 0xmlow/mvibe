"""The Merch Market: put a design on a shirt, order it, share it, and let other people buy it. Off until the settings below exist.

LAB_MERCH         on
LAB_SHOP, LAB_SHOP_SECRET   the same as in pay.py. The same two webhooks carry these orders.
LAB_SHOP_TOKEN    a Shopify Admin key that may only write draft orders
LAB_PRINTFUL      a Printful key, if paid orders should be put there as drafts. Without it every order waits on the desk, to be placed by hand (Custom Ink takes no orders from other sites).
LAB_PRINTFUL_GO   1 sends orders to print, and charges the Printful account, with nobody checking first
LAB_CARD          on, once MLow's card is stored at Printful and set to go in every box. The pages then say so.
LAB_STUDIO        on, to offer boxes MLow packs by hand. The order is printed, sent to LAB_STUDIO_TO, and sent on by him.
LAB_STUDIO_TO     that address, as {"name", "address1", "city", "state_code", "zip", "country_code"}
LAB_PRINTIFY, LAB_PRINTIFY_SHOP   a Printify key and shop number, for things Printful does not make (the acrylic tray)
LAB_DRIVE         a Google sign-in client id, so people can keep copies in their own Drive. It is not a secret.

Prices and postage are in web/merch.json, made by merchmake.py. The server works out every price itself, and trusts an order only when the shop's signed note shows the exact line it asked for.
The buyer's name and address stay in Shopify. The lab never keeps them.
MLow's own side, run in server/ with LAB_BUCKET set:
  python market.py review | approve ID | stop ID | orders | sent ORDER | owed | paid MEMBER
  python market.py asks | price ASK TOTAL POSTAGE | answered ASK      price makes a checkout link to send them
  python market.py areas      our print areas beside the printer's own, once LAB_PRINTFUL is set
"""
import asyncio, base64, hashlib, hmac, html, io, json, math, os, re, secrets, sys, time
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
CARD, PY, PYSHOP = E("LAB_CARD") == "on", E("LAB_PRINTIFY"), E("LAB_PRINTIFY_SHOP")
STUDIO = json.loads(E("LAB_STUDIO_TO") or "null") if E("LAB_STUDIO") == "on" else None
PF, GO = E("LAB_PRINTFUL"), E("LAB_PRINTFUL_GO") == "1"
on = lambda: bool(M.MODE and E("LAB_MERCH") == "on" and re.fullmatch(r"[a-z0-9-]+\.myshopify\.com", SHOP) and SECRET and TOKEN)
ID, HANDLE = r"[0-9a-f]{16}", r"[a-z0-9][a-z0-9-]{1,28}[a-z0-9]"
OPEN = re.compile(rf"/(market|m/{ID}|u/{HANDLE}|embed/{ID}|embed/u/{HANDLE}|api/shop/(order|report|pic/{ID}/\d\.webp|print/{ID}/(a\d|w\d|l)/\d{{10}}/[0-9a-f]{{64}}\.png))")
TAKEN = {"mlow", "admin", "graphicslab", "graphics-lab", "market", "shop", "help", "support", "n3w", "n3wyorkers", "n3w-yorkers", "blossom"}
off, day = M.off, 86400
usd = lambda c: f"${c / 100:.2f}".replace(".00", "")
plus = lambda p: bool(p and p.get("plus", 0) > time.time())


WAITS = ("to place", "CHECK THE COUNTRY", "Printful draft", "waiting at Printify")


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
def place(p, r):
    return next(x for x in ITEMS[p["item"]]["places"] if x["name"] == r["place"])


def price(p, size, own=False):
    """In cents. Every extra print and the label add to it. Somebody ordering their own piece does not pay themselves."""
    k = ITEMS[p["item"]]
    if k.get("ask"):
        return 0
    return round((k["price"] + k["more"].get(size, 0) + sum(place(p, r)["price"] for r in p["prints"]) + (SET["label"]["price"] if p.get("label") else 0) + (0 if own else p["up"])) * 100)


def post(item, land, qty, box="", today=None):
    """Postage in cents, from the printer's own table. None when it cannot be sent there."""
    k, zone = ITEMS[item], (SET["lands"].get(land) or ["", ""])[1]
    r = SET["ship"].get(k.get("ship"), {}).get(zone)
    if not r:
        return None
    c = r[0] + r[1] * (qty - 1)
    if (today or M.today()) <= SET["season"]["until"]:
        c += SET["season"].get(land, 0)
    if box == "studio":
        t = SET["studio"]
        lb = math.ceil(k["lb"] * qty + .3)
        if not STUDIO or zone not in t["zones"] or lb > len(t["post"]):
            return None
        c += t["box"] + t["card"] + t["hands"] + t["post"][lb - 1]
    return round(c * 100)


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
    if not k:
        raise Bad("Pick something to print on")
    names, prints = {x["name"]: x for x in k["places"]}, d.get("prints")
    if not isinstance(prints, list) or not 1 <= len(prints) <= len(names) or len({r.get("place") for r in prints}) != len(prints) or any(r.get("place") not in names for r in prints):
        raise Bad("Pick where to print it")
    if k.get("out"):
        raise Bad("The printer has none of these left right now. Pick something else.")
    if sum("chest" in names[r["place"]]["type"] or r["place"] == "Front" for r in prints) > 1:
        raise Bad("Pick one thing for the front: a print, or embroidery")
    colours = list(dict.fromkeys(d.get("colours") or []))
    if not 1 <= len(colours) <= 5 or any(c not in k["colours"] for c in colours) or len(d.get("pics") or []) != len(colours) + (d.get("back") is True):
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
    if d.get("sale") is True and k.get("ask"):
        raise Bad("This one is priced for each order, so it cannot be put on sale")
    label = d.get("label")
    if label and (not k.get("label") or not isinstance(label, dict)):
        raise Bad("This one cannot carry your own label")
    kinds, sewn = [names[r["place"]]["type"] for r in prints], any(names[r["place"]]["how"] == "Embroidery" for r in prints)
    if k.get("alone") and sewn and (len(prints) > 1 or label):
        raise Bad("Embroidery goes by itself on this one, with no other print and no label")
    if label and k["label"] == "label_outside" and "back" in kinds:
        raise Bad("On this one your label goes where the back print would be. Pick one of the two.")
    sale = d.get("sale") is True
    M.slow("piece", me["id"], 30, 3600)
    if sale and not plus(me) and sum(x["state"] in ("live", "waiting") for x in await off(mine, me["id"])) >= FREE["pieces"]:
        raise Bad(f"You can sell {FREE['pieces']} pieces at a time. Plus has no limit.")
    done, files = [], []
    for n, r in enumerate(prints):
        q, (W, H) = names[r["place"]], names[r["place"]]["area"]
        wide, down, x = (float(r.get(z) or 0) for z in ("wide", "down", "x"))
        if not (1 <= wide <= W + .01 and 0 <= down <= H and abs(x) + wide / 2 <= W / 2 + .05):
            raise Bad("That does not fit the print area")
        art, w, h = await off(picture, r.get("art"), 26 * 1024 * 1024, "PNG", 0)
        tall = wide * h / w
        if down + tall > H + .05:
            raise Bad("That is too tall for the print area. Make it smaller.")
        if w / wide < 100:
            raise Bad("That would print soft. Make it smaller, or start from a larger board.")
        files.append((f"a{n}", art))
        done.append({"place": q["name"], "wide": round(wide, 2), "down": round(down, 2), "x": round(x, 2), "px": [w, h]})
    if label:
        art, w, h = await off(picture, label.get("art"), 4 * 1024 * 1024, "PNG", 1200)
        files.append(("l", art))
        label = re.sub(r"[<>\x00-\x1f]", "", str(label.get("text") or ""))[:24] or "their own art"
    pics = [(await off(picture, x, 2 * 1024 * 1024, "WEBP", 1000))[0] for x in d["pics"]]
    i = secrets.token_hex(8)
    for n, b in files:
        await off(put, f"{i}-{n}.png", b, "image/png")
    for n, b in enumerate(pics):
        await off(put, f"{i}-{n}.webp", b, "image/webp")
    page = me.get("page") or {}
    p = {"id": i, "owner": me["id"], "name": page.get("name") or me["name"], "handle": page.get("handle") if page.get("shown") and plus(me) else None, "title": title, "item": d["item"], "prints": done, "label": label or None, "inks": max(0, min(6, int(d.get("inks") or 0))), "colours": colours, "up": round(up, 2), "back": d.get("back") is True,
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
    return {"on": on(), "pieces": [share(p) for p in await off(mine, me["id"])], "plus": plus(me), "until": time.strftime("%B %-d, %Y", time.gmtime(me["plus"])) if plus(me) else None, "site": M.SITE, "drive": DRIVE if plus(me) else "", "driveSoon": bool(DRIVE), "studio": bool(STUDIO), "card": CARD,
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


async def checkout(ref, title, cents, qty, send=None, note=""):
    """send: (country, postage in cents), or nothing for something that is not posted."""
    line = {"title": title, "quantity": qty, "originalUnitPriceWithCurrency": {"amount": f"{cents / 100:.2f}", "currencyCode": "USD"}, "requiresShipping": bool(send), "taxable": True}
    d = {"lineItems": [line], "customAttributes": [{"key": "lab", "value": ref}], "tags": ["graphics-lab"], "allowDiscountCodesInCheckout": False, "acceptAutomaticDiscounts": False}
    if send:
        d["shippingLine"] = {"title": f"Shipping to {SET['lands'][send[0]][0]}", "priceWithCurrency": {"amount": f"{send[1] / 100:.2f}", "currencyCode": "USD"}}
        d["shippingAddress"] = {"countryCode": send[0]}
    if note:                                   # kept by Shopify, never by the lab
        d["note"] = note
    r = await find.http.post(f"https://{SHOP}/admin/api/2026-10/graphql.json", headers={"X-Shopify-Access-Token": TOKEN}, json={"query": DRAFT, "variables": {"input": d}})
    try:
        url = r.json()["data"]["draftOrderCreate"]["draftOrder"]["invoiceUrl"]
    except (KeyError, TypeError, ValueError):
        url = ""
    if not str(url).startswith("https://"):
        print("shopify made no checkout:", r.status_code, r.text[:300], file=sys.stderr)
        raise Bad("The checkout did not open. Try again in a moment.")
    return url


SHELF = {}


async def stocked(k, colour, size):
    """Asks the printer before anybody pays. If the printer does not answer, the order goes ahead and waits on the desk as before."""
    if k.get("out"):
        return False
    if not PF or not k.get("printful"):
        return True
    at, L = SHELF.get(k["printful"], (0, None))
    if time.time() - at > 600:
        try:
            L = (await asyncio.wait_for(pf(f"products/{k['printful']}"), 5))["variants"]
            SHELF[k["printful"]] = (time.time(), L)
        except Exception as x:
            print("could not ask about stock:", type(x).__name__, file=sys.stderr)
            return True
    v = variant(k, L, colour, size, None)
    return bool(v and next(x for x in L if x["id"] == v).get("in_stock", True))


async def start(d, me, at):
    p = await off(M.read, "m/" + d["piece"]) if re.fullmatch(ID, str(d.get("piece", ""))) else None
    own = bool(me and p and p["owner"] == me["id"])
    if not on() or not p or not (p["state"] == "live" or own and p["state"] in ("private", "waiting")):
        raise Bad("That piece is not for sale")
    k, size, colour, qty = ITEMS[p["item"]], d.get("size"), d.get("colour"), int(d.get("qty") or 1)
    if size not in k["sizes"] or colour not in p["colours"] or not 1 <= qty <= 10:
        raise Bad("Pick a size, a color, and one to ten")
    if k.get("ask"):
        raise Bad("Ask for a price on this one first")
    land, box = str(d.get("land") or "US"), "studio" if d.get("box") == "studio" else ""
    ship = post(p["item"], land, qty, box)
    if ship is None:
        raise Bad("That cannot be sent there. Try another box, fewer pieces, or something else.")
    if not await stocked(k, colour, size):
        raise Bad("That color and size is sold out at the printer. Try another.")
    note = re.sub(r"\s+", " ", re.sub(r"[<>\x00-\x1f]", " ", str(d.get("note") or ""))).strip()[:200]
    M.slow("order", at, 20, 3600)
    await off(M.daily, "drafts", 500, "The market is very busy today. Please come back tomorrow.")
    ref, cents = "mer-" + secrets.token_urlsafe(18), price(p, size, own)
    await off(M.change, "b/" + ref, lambda _: {"piece": p["id"], "maker": p["owner"], "size": size, "colour": colour, "qty": qty, "cents": cents, "up": 0 if own else p["up"], "land": land, "ship": ship, "box": box, "at": int(time.time())})
    return await checkout(ref, f"{p['title']}, {k['name'].lower()}, {colour}, {size}" + (", packed by MLow" if box else ""), cents, qty, (land, ship), note)


async def mine_order(request, me):
    return {"url": await start(await M.body(request, 4096), me, me["id"])}


async def join_plus(request, me):
    if not on():
        raise Bad("Plus is not open yet")
    M.slow("plus", me["id"], 10, 3600)
    ref = "plu-" + secrets.token_urlsafe(18)
    await off(M.change, "b/" + ref, lambda _: {"id": me["id"], "qty": 1, "cents": round(SET["plus"] * 100), "at": int(time.time())})
    return {"url": await checkout(ref, "Graphics Lab Plus, one year", round(SET["plus"] * 100), 1)}


async def ask(request, me):
    """Trays, pencil sets and silk screen have no price anybody publishes for a few pieces, so MLow answers each one."""
    d = await M.body(request, 4096)
    p = await owned(d.get("piece"), me)
    k, qty, mail = ITEMS[p["item"]], int(d.get("qty") or 0), str(d.get("mail") or "").strip()
    if not on() or not k.get("ask") or not k["ask"] <= qty <= 5000:
        raise Bad(f"Ask for {k.get('ask', 1)} or more")
    if not re.fullmatch(r"[^\s@<>]{1,64}@[^\s@<>]{1,120}\.[a-zA-Z]{2,20}", mail):
        raise Bad("Add an email so MLow can answer")
    if d.get("land") not in SET["lands"]:
        raise Bad("Pick a country")
    M.slow("ask", me["id"], 6, 86400)
    i = secrets.token_hex(8)
    await off(M.change, "q/" + i, lambda _: {"piece": p["id"], "owner": me["id"], "qty": qty, "land": d["land"], "mail": mail, "words": re.sub(r"[<>\x00-\x08\x0b-\x1f]", "", str(d.get("words") or "")).strip()[:500], "at": int(time.time())})
    return {"ok": True}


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
    first, land = [], (d.get("shipping_address") or {}).get("country_code")
    zone = lambda c: (SET["lands"].get(c) or [0, None])[1]
    there = bool(zone(land)) and zone(land) == zone(b["land"])      # they paid postage to one place: it must go there

    def once(x):
        first[:] = [] if x else [1]
        return x or {**b, "order": n, "name": str(d.get("name", n)), "state": "to place" if there else "CHECK THE COUNTRY", "at": int(time.time())}
    k = await off(M.change, f"k/{n}", once)
    if b["up"]:                               # safe to repeat: one row for each order
        row = {"usd": round(b["up"] * b["qty"] * SET["share"], 2), "qty": b["qty"], "piece": b["piece"], "at": k["at"]}
        await off(M.change, "e/" + b["maker"], lambda e: None if e and str(n) in e["rows"] else {"rows": {**(e or {"rows": {}})["rows"], str(n): row}})
    if first and there:
        maker = printify if ITEMS[(await off(M.read, "m/" + k["piece"]) or {}).get("item")].get("maker") == "Printify" else printful
        if PF if maker is printful else PY and PYSHOP:
            try:
                await asyncio.wait_for(maker(k, d), 6)
            except Exception as x:            # the order still waits on the desk
                print("the printer did not take order", n, type(x).__name__, str(x)[:200], file=sys.stderr)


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


def sign(i, n, until):
    return hmac.new(SECRET.encode(), f"print:{i}:{n}:{until}".encode(), "sha256").hexdigest()


def link(i, n):
    until = int(time.time()) + 30 * day
    return f"{M.SITE}/api/shop/print/{i}/{n}/{until}/{sign(i, n, until)}.png"


async def pf(path, **o):
    r = await (find.http.post if o else find.http.get)("https://api.printful.com/" + path, headers={"Authorization": "Bearer " + PF}, **o)
    if r.status_code >= 300:
        raise RuntimeError(f"{r.status_code} {r.text[:160]}")
    return r.json()["result"]


def variant(k, L, colour, size, *none):
    return next((x["id"] for x in L if (not k.get("pfsize") or x["size"] == k["pfsize"]) and (size == "One size" or x["size"] == size) and (len(k["colours"]) < 2 or x["color"] == colour)), *none)


async def sheets(item):
    """The printer keeps the areas for prints and for embroidery apart."""
    u = f"mockup-generator/printfiles/{item['printful']}"
    sewn = any(q["type"].startswith("embroidery") for q in item["places"])
    both = await asyncio.gather(pf(f"products/{item['printful']}"), pf(u), *([pf(u + "?technique=EMBROIDERY")] if sewn else []))
    return both[0], lambda kind: both[2 if kind.startswith("embroidery") else 1]


def area(F, vid, q):
    """The real print area for one place on one garment, in the printer's dots."""
    kind, (a, b) = q["type"], q["area"]
    got = next(v for v in F["variant_printfiles"] if v["variant_id"] == vid)["placements"]
    if kind == "embroidery_front" and kind not in got and "embroidery_front_large" in got:
        return round(a * 300), round(b * 300), 300             # the free size on a hat. The printer only lists the larger one, which costs more
    n = next(got[t] for t in ((kind,) if kind != "default" else ("default", "front")) if t in got)
    f = next(f for f in F["printfiles"] if f["printfile_id"] == n)
    W, H = f["width"], f["height"]
    return (H, W, f["dpi"]) if f.get("can_rotate") and (W > H) != (a > b) else (W, H, f["dpi"])     # posters are listed lying down


def edges(b, item):
    """A canvas is folded round its frame, so the picture carries on over the sides as its own mirror image."""
    im = Image.open(io.BytesIO(b)).convert("RGB")
    e, o = round(im.width * item["edge"] / item["places"][0]["area"][0]), io.BytesIO()
    w, h, out = im.width, im.height, Image.new("RGB", (im.width + 2 * e, im.height + 2 * e))
    for x, fx in ((e - w, 1), (e, 0), (e + w, 1)):
        for y, fy in ((e - h, 1), (e, 0), (e + h, 1)):
            t = im.transpose(Image.FLIP_LEFT_RIGHT) if fx else im
            out.paste(t.transpose(Image.FLIP_TOP_BOTTOM) if fy else t, (x, y))
    out.save(o, "PNG")
    return o.getvalue()


def position(r, W, H, dpi, drop=0):
    """Keeps the size and height the maker chose, on the printer's own area. Only shrinks if that area is smaller than ours."""
    w, h = r["wide"] * dpi, r["wide"] * dpi * r["px"][1] / r["px"][0]
    z = min(1, W / w, H / h)
    w, h = w * z, h * z
    return {"area_width": W, "area_height": H, "width": round(w), "height": round(h), "top": round(max(0, min((r["down"] + drop) * dpi, H - h))), "left": round(max(0, min((W - w) / 2 + r["x"] * dpi, W - w)))}


async def printful(k, d):
    """Puts a paid order into Printful. It stays a draft there, and costs nothing, until somebody confirms it."""
    p, a, n = await off(M.read, "m/" + k["piece"]), d.get("shipping_address") or {}, k["order"]
    item = ITEMS[p["item"]]
    prod, F = await sheets(item)
    vid, files = variant(item, prod["variants"], k["colour"], k["size"]), []
    for i, r in enumerate(p["prints"]):
        q = place(p, r)
        f = {"type": q["type"], "url": link(p["id"], f"a{i}")}
        (W, H, dpi), e = area(F(q["type"]), vid, q), item.get("edge", 0) * 2
        if e:
            f["url"] = link(p["id"], f"w{i}")
        if not item.get("sheet"):
            f["position"] = position(r, W, H, dpi, q.get("drop", 0))
        elif not item.get("cut") and abs(W / H / ((q["area"][0] + e) / (q["area"][1] + e)) - 1) > .03:
            raise RuntimeError(f"the printer wants {W} x {H} for this sheet, so the file needs a look first")
        if q["how"] == "Embroidery":
            f["options"] = [{"id": "auto_thread_color", "value": True}]
        files.append(f)
    if p.get("label"):
        files.append({"type": item["label"], "url": link(p["id"], "l"), **({"options": [{"id": "template_type", "value": "native"}]} if item["label"].startswith("label_inside") else {})})
    first = str(a.get("name") or "").split(" ")[0][:40]
    to = {"name": a.get("name"), "address1": a.get("address1"), "address2": a.get("address2"), "city": a.get("city"), "state_code": a.get("province_code"), "country_code": a.get("country_code"), "zip": a.get("zip"), "phone": a.get("phone"), "email": d.get("email")}
    words = str(d.get("note") or "").strip()[:200] or f"Hi {first or 'there'}. This was made for you when you ordered it. Thank you for giving {p['title']} a home. MLow"
    r = await pf("orders" + ("?confirm=1" if GO else ""), json={"external_id": f"lab{n}", "recipient": STUDIO if k["box"] == "studio" and STUDIO else to, "items": [{"variant_id": vid, "quantity": k["qty"], "files": files}], "gift": {"subject": f"For {first or 'you'}", "message": words}})
    await off(M.change, f"k/{n}", lambda x: {**x, "state": "at Printful" if GO else "Printful draft"})


async def printify(k, d):
    """The acrylic tray. It waits in Printify until it is sent to production there."""
    p, a, n = await off(M.read, "m/" + k["piece"]), d.get("shipping_address") or {}, k["order"]
    b, head = ITEMS[p["item"]]["printify"], {"Authorization": "Bearer " + PY, "User-Agent": "graphics-lab/1.0"}
    get_ = lambda u: find.http.get("https://api.printify.com/v1/catalog/blueprints/" + u, headers=head)
    who = (await get_(f"{b}/print_providers.json")).json()[0]["id"]
    v = next(x for x in (await get_(f"{b}/print_providers/{who}/variants.json")).json()["variants"] if {"11", "17"} <= set(re.findall(r"\d+", x["title"])))
    name = str(a.get("name") or "").split(" ", 1)
    to = {"first_name": name[0], "last_name": name[-1], "email": d.get("email"), "phone": a.get("phone") or "", "country": a.get("country_code"), "region": a.get("province_code") or "", "address1": a.get("address1"), "address2": a.get("address2") or "", "city": a.get("city"), "zip": a.get("zip")}
    r = await find.http.post(f"https://api.printify.com/v1/shops/{PYSHOP}/orders.json", headers=head, json={"external_id": f"lab{n}", "label": k["name"], "line_items": [{"print_provider_id": who, "blueprint_id": b, "variant_id": v["id"], "print_areas": {"front": link(p["id"], "a0")}, "quantity": k.get("lot") or k["qty"]}], "shipping_method": 1, "send_shipping_notification": False, "address_to": to})
    if r.status_code >= 300:
        raise RuntimeError(f"{r.status_code} {r.text[:160]}")
    await off(M.change, f"k/{n}", lambda x: {**x, "state": "waiting at Printify"})


# ---- the public pages. No scripts at all: the buy form is a plain form.
CSS = """@font-face{font-family:Redacted;src:url(FONT)}*{box-sizing:border-box}body{margin:0;background:#e7eaed;color:#0d0d0d;font:17px/1.45 system-ui,sans-serif}a{color:inherit}main,header{width:min(100% - 40px,1180px);margin:auto}header{display:flex;justify-content:space-between;align-items:center;padding:22px 0}header img{height:26px;display:block}header a{font-weight:600;text-decoration:none}
h1{font:400 clamp(44px,8vw,96px)/.96 Redacted,sans-serif;margin:28px 0 14px;text-transform:uppercase;overflow-wrap:anywhere}h2{font-size:22px;margin:52px 0 16px}p{max-width:60ch;margin:0 0 14px}.soft{color:#3b4650}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:18px;padding-bottom:72px}.card{text-decoration:none;display:block}.card img{width:100%;aspect-ratio:1;object-fit:contain;background:#fff;border-radius:16px;display:block}.card b{display:block;margin-top:10px}
.buy{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(280px,1fr);gap:40px;padding:12px 0 72px;align-items:start}.pics{background:#fff;border-radius:20px;overflow:hidden;display:grid}.pics img{grid-area:1/1;width:100%;aspect-ratio:1;object-fit:contain;display:none}.pics img.side{grid-area:auto;display:block}.wide_{width:100%}label.row_{display:block;margin-top:10px}input[type=text]{font:inherit;width:100%;min-height:52px;border:0;border-radius:12px;background:#fff;padding:0 16px}summary{cursor:pointer;min-height:44px;display:flex;align-items:center}td{padding:4px 18px 4px 0}.buy h1{font-size:clamp(38px,5vw,68px);margin-top:0}.price{font-size:26px;font-weight:700}fieldset{border:0;padding:0;margin:0 0 20px}legend{font-weight:600;padding:0;margin-bottom:8px}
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
    notes = {"sent": "Thank you. MLow will look at it.", "wrong": "That could not be ordered. Check your choices and try again.", "out": "That color and size is sold out at the printer. Try another.", "far": "That cannot be sent there. Try another box, fewer pieces, or something else."}
    hexes = k["colours"]
    pick = "".join(f'<label><input type="radio" name="colour" value="{X(c)}" id="c{n}"{" checked" if n == 0 else ""}><span><i style="background:{hexes[c]}"></i>{X(c)}</span></label>' for n, c in enumerate(p["colours"]))
    sizes = "".join(f'<option value="{X(z)}"{" selected" if z == "L" else ""}>{X(z)}{", " + usd(price(p, z, own)) if k["more"].get(z) else ""}</option>' for z in k["sizes"])
    more = "".join(f"main:has(#c{n}:checked) .p{n}{{display:block}}" for n in range(len(p["colours"])))
    by = f'<a href="/u/{p["handle"]}">{X(p["name"])}</a>' if p.get("handle") else X(p["name"])
    pics = "".join(f'<img class="p{n}" src="/api/shop/pic/{i}/{n}.webp" alt="{X(p["title"])} on a {X(c.lower())} {X(k["name"].lower())}">' for n, c in enumerate(p["colours"]))
    if p.get("back"):
        pics += f'<img class="side" src="/api/shop/pic/{i}/{len(p["colours"])}.webp" alt="{X(p["title"])}, the other side">'
    if k.get("ask"):
        return out(p["title"], f'<div class="buy"><div class="pics">{pics}</div><div><h1>{X(p["title"])}</h1><p>MLow prices this one for each order. Ask from the lab.</p></div></div>', more=more)
    can = {c: v for c, v in SET["lands"].items() if post(p["item"], c, 1) is not None}
    lands = "".join(f'<option value="{c}">{X(v[0])}</option>' for c, v in can.items())
    names = {"US": "United States", "CA": "Canada", "EU": "European Union", "UK": "United Kingdom", "EFTA": "Switzerland, Norway, Iceland", "AU": "Australia, New Zealand", "JP": "Japan", "WORLD": "Everywhere else"}
    rate = {v[1]: c for c, v in reversed(can.items())}
    table = "".join(f'<tr><td>{names[z]}</td><td>{usd(post(p["item"], rate[z], 1))}</td><td>{usd(post(p["item"], rate[z], 2) - post(p["item"], rate[z], 1))} each more</td></tr>' for z in SET["zones"] if z in rate)
    how = ", ".join(dict.fromkeys(f"{r['place'].split(',')[0].lower()} {'embroidered' if place(p, r)['how'] == 'Embroidery' else 'printed'}" for r in p["prints"])) if not k.get("sheet") else ""
    how += ", with its own label" if p.get("label") else ""
    studio = post(p["item"], "US", 1, "studio")
    boxes = f'<fieldset><legend>Box</legend><div class="opts"><label><input type="radio" name="box" value="" checked><span>Straight from the printer</span></label><label><input type="radio" name="box" value="studio"><span>Packed by MLow with a signed card, {usd(studio - post(p["item"], "US", 1))} more, United States only</span></label></div></fieldset>' if studio else ""
    inside = f"""<div class="buy"><div class="pics">{pics}</div><div><h1>{X(p['title'])}</h1><p class="soft">{X(k['name'])}, by {by}</p><p class="price">{usd(price(p, k['sizes'][0], own))}</p>{'<p role="status"><b>' + notes[note] + '</b></p>' if note in notes else ''}{'<p><b>' + ('This one is yours.' if p['state'] == 'live' else 'Only you can see this page.') + f"</b> You pay the base price. Other people pay {usd(price(p, k['sizes'][0]))}.</p>" if own else ''}
<form method="post" action="/api/shop/order"><input type="hidden" name="piece" value="{i}"><fieldset><legend>Color</legend><div class="opts">{pick}</div></fieldset><fieldset><legend>Size and how many</legend><div class="opts"><select name="size" aria-label="Size">{sizes}</select><select name="qty" aria-label="How many">{''.join(f'<option>{q}</option>' for q in range(1, 11))}</select></div></fieldset><fieldset><legend>Send it to</legend><select class="wide_" name="land" aria-label="Country">{lands}</select><details><summary>What shipping costs</summary><table>{table}</table></details></fieldset>{boxes}<fieldset><legend>Note on the packing slip</legend><input type="text" name="note" maxlength="200" aria-label="Note" placeholder="Free, and optional"></fieldset><button>Buy with Shop Pay or card</button></form>
<p class="soft" style="margin-top:18px">Made when you order it, on {X(k['blank'])}{', ' + how if how else ''}.{' A card from MLow comes in the box.' if CARD else ''} Shipping is added on the next page, where you give your address. Outside the United States you may owe import tax or duty when it arrives.{' Parts of this design were made with AI.' if p.get('ai') else ''}</p>
<form method="post" action="/api/shop/report"><input type="hidden" name="piece" value="{i}"><button class="quiet">Report this piece</button></form></div></div>"""
    return out(f"{p['title']}, {k['name'].lower()}", inside, pic=f"/api/shop/pic/{i}/0.webp", more=more)


async def market(request):
    if not on():
        return nope()
    L = list((await off(M.read, "live") or {}).values())
    return out("Merch Market", "<h1>Merch Market</h1><p>Clothes, bags, prints and desk things by people who use the MLow Graphics Lab. Each one is made when you order it, and its maker gets paid.</p>" + (f'<div class="grid">{"".join(map(tile, L[:300]))}</div>' if L else "<p>The first pieces are on their way.</p>"))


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
    i, n, until, sig = (request.path_params[k] for k in ("id", "n", "until", "sig"))
    if not on() or not re.fullmatch(ID, i) or not until.isdigit() or int(until) < time.time() or not hmac.compare_digest(sig.encode(), sign(i, n, until).encode()):
        return Response(status_code=404)
    b = await off(get, f"{i}-{n.replace('w', 'a')}.png") if re.fullmatch(r"[aw]\d|l", n) else None
    if b and n[0] == "w":
        p = await off(M.read, "m/" + i)
        b = await off(edges, b, ITEMS[p["item"]]) if p else None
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
            return RedirectResponse(f"/m/{i}?note={'far' if 'sent there' in str(e) else 'out' if 'sold out' in str(e) else 'wrong'}", 303)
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
    busy = {k["piece"] for k in map(M.read, M.names("k")) if k and k.get("state") in WAITS and k.get("piece")}
    for n in (M.read("ps/" + i) or {}).get("ids", []):
        p = M.change("m/" + n, lambda x: x and {**x, "state": "gone", "name": "Friend", "handle": None, "owner": "gone"})
        if p:
            show(p)
        if n not in busy:
            bin_(n)
            M.drop("m/" + n)
    M.drop("ps/" + i)
    for n in M.names("q"):
        if (M.read(n) or {}).get("owner") == i:
            M.drop(n)
    for h in M.names("h"):
        if (M.read(h) or {}).get("id") == i:
            M.drop(h)


W = lambda fn: M.near(fn)
routes = [Route("/market", market), Route("/m/{id}", one), Route("/u/{handle}", profile), Route("/embed/u/{handle}", profile_embed), Route("/embed/{id}", embed), Route("/api/shop/pic/{id}/{n}.webp", pic), Route("/api/shop/print/{id}/{n}/{until}/{sig}.png", print_file),
          Route("/api/shop/order", form(order), methods=["POST"]), Route("/api/shop/report", form(report), methods=["POST"]),
          Route("/api/m/web/shop", W(shop)), Route("/api/m/web/live", W(live)), *[Route("/api/m/web/" + n, W(f), methods=["POST"]) for n, f in (("piece", piece), ("piece/edit", edit), ("page", page_), ("like", like), ("order", mine_order), ("ask", ask), ("plus", join_plus))]]


# ---- MLow's own side
def desk(what, arg, *more):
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
            if k["state"] not in WAITS:
                continue
            p = M.read("m/" + k["piece"])
            t, f = ITEMS[p["item"]], folder / f"order {k['name'].strip('#')}"
            f.mkdir(parents=True, exist_ok=True)
            for n, r in enumerate(p["prints"]):
                (f / f"print this, {r['place'].lower()}.png").write_bytes(get(f"{p['id']}-a{n}.png"))
            if p.get("label"):
                (f / "label.png").write_bytes(get(p["id"] + "-l.png"))
            where = "\n".join(f"{place(p, r)['how']}: {r['place']}, {r['wide']} inches wide, {r['down']} inches below the top of the print area, " + (f"{abs(r['x'])} inches to the {'right' if r['x'] > 0 else 'left'} of center as you look at it" if abs(r["x"]) > .1 else "centered") for r in p["prints"])
            to = SET["lands"].get(k["land"], [k["land"]])[0]
            (f / "how it looks.webp").write_bytes(get(f"{p['id']}-{p['colours'].index(k['colour'])}.webp"))
            text = f"""Order {k['name']}, {k['state']}{' (they paid postage to ' + to + ' and gave another address)' if k['state'][0] == 'C' else ''}

{k.get('lot') or k['qty']} x {t['name']}, {k['colour']}, {k['size']}
Same as: {t['blank']}
{where}
{f"Inks: {p['inks']}" + chr(10) if p.get('inks') else ''}{f"Their own label: {p['label']}" + chr(10) if p.get('label') else ''}Made by: {t['maker']}
Going to: {to}{', AFTER YOU PACK IT: it comes to you first. Add the signed card and the box, then post it on' if k['box'] else ''}
Design: {p['title']} by {p['name']}

Paid: {usd(k['cents'] * k['qty'])}, and {usd(k['ship'])} for shipping. The maker gets ${k['up'] * k['qty'] * SET['share']:.2f}.

Name, address and their note: https://{SHOP or 'YOUR-SHOP.myshopify.com'}/admin/orders/{k['order']}

If you place it by hand: pick the same garment and color, upload each "print this" file, and set the width and height above.
When it is on its way, mark it sent in Shopify, then run: python market.py sent {k['order']}
"""
            (f / "order.txt").write_text(text)
            print(text.split("\n\n")[0], "|", text.split("\n\n")[1].split("\n")[0])
        print("Folders are in", folder)
    elif what == "asks":
        for n in M.names("q"):
            q = M.read(n)
            p = M.read("m/" + q["piece"])
            t, f = ITEMS[p["item"]], folder / f"ask {n[2:]}"
            f.mkdir(parents=True, exist_ok=True)
            for z, r in enumerate(p["prints"]):
                (f / f"print this, {r['place'].lower()}.png").write_bytes(get(f"{p['id']}-a{z}.png"))
            (f / "how it looks.webp").write_bytes(get(p["id"] + "-0.webp"))
            print(f"{n[2:]}  {q['qty']} x {t['name']}, {', '.join(p['colours'])}, to {SET['lands'][q['land']][0]}. Answer: {q['mail']}\n    {t['guide']}" + (f"\n    Inks: {p['inks']}" if p.get("inks") else "") + (f"\n    They said: {q['words']}" if q["words"] else ""))
        print("Folders are in", folder)
    elif what == "price" and re.fullmatch(ID, arg):
        q = M.read("q/" + arg)
        total, ship = (round(float(x) * 100) for x in more[:2])
        if not q or not 100 <= total <= 5_000_000 or not 0 <= ship <= 500_000:
            raise SystemExit("Give the number of the ask, the total for all of them, and the postage: price ASK 480 35")
        p, ref = M.read("m/" + q["piece"]), "mer-" + secrets.token_urlsafe(18)
        t = ITEMS[p["item"]]
        M.change("b/" + ref, lambda _: {"piece": p["id"], "maker": p["owner"], "size": "as agreed", "colour": p["colours"][0], "qty": 1, "lot": q["qty"], "cents": total, "up": 0, "land": q["land"], "ship": ship, "box": "", "at": int(time.time())})
        print("Send this to", q["mail"], "\n", asyncio.run(checkout(ref, f"{p['title']}, {q['qty']} x {t['name'].lower()}", total, 1, (q["land"], ship))))
    elif what == "answered" and re.fullmatch(ID, arg):
        M.drop("q/" + arg)
        print("Done, and their email is gone from here")
    elif what == "areas":
        async def all_():
            for n, t in ITEMS.items():
                if "printful" not in t:
                    continue
                prod, F = await sheets(t)
                vid = variant(t, prod["variants"], next(iter(t["colours"])), "L" if "L" in t["sizes"] else t["sizes"][0])
                for q in t["places"]:
                    try:
                        W, H, dpi = area(F(q["type"]), vid, q)
                        print(f"{t['name']:30}{q['name']:28}ours {q['area'][0]} x {q['area'][1]}   theirs {W / dpi:.2f} x {H / dpi:.2f}")
                    except StopIteration:
                        print(f"{t['name']:30}{q['name']:28}the printer lists no area for this place")
        asyncio.run(all_()) if PF else print("Set LAB_PRINTFUL first")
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
    desk(*(sys.argv[1:] + ["", ""])[:max(2, len(sys.argv) - 1)])
