"""Buying AI pictures: Shop Pay through the shop, or USDC through MoonPay Commerce. Off until the settings below exist.

LAB_PACKS          what is sold, as pictures:dollars, such as 50:5,150:12
Shop Pay           LAB_SHOP (name.myshopify.com), LAB_SHOP_VARIANTS (50=4912...,150=4913...), LAB_SHOP_SECRET (the key on Settings > Notifications > Webhooks)
                   Webhooks: orders/paid and refunds/create, JSON, both to https://YOUR-SITE/api/pay/shop
Crypto             LAB_MOON_LINK (pay link id), LAB_MOON_KEY (public), LAB_MOON_SECRET, LAB_MOON_SHARED (the webhook's shared token)
                   Webhook to https://YOUR-SITE/api/pay/moon
LAB_BOUGHT_DAY     most dollars a day that bought pictures may cost to make, a safety stop. 25 unless set.

The lab never sees a card or a wallet. It hands out a one time reference, and adds pictures only when the shop or MoonPay sends a signed note that it was paid.
Pictures are put on the member's record under the payment's own number, so the same note arriving twice adds them once.
"""
import base64, hashlib, hmac, json, os, re, secrets, sys, time
from decimal import Decimal, InvalidOperation
from urllib.parse import urlencode

from starlette.responses import JSONResponse
from starlette.routing import Route

import find, market, members as M
from find import Bad

E = lambda k: os.environ.get(k, "").strip()
PACKS = {int(a): Decimal(b) for a, b in re.findall(r"(\d+):(\d+(?:\.\d\d?)?)", E("LAB_PACKS"))}
SHOP, SHOP_SECRET, VARIANTS = E("LAB_SHOP"), E("LAB_SHOP_SECRET"), {int(a): b for a, b in re.findall(r"(\d+)=(\d+)", E("LAB_SHOP_VARIANTS"))}
LINK, KEY, SECRET, SHARED = E("LAB_MOON_LINK"), E("LAB_MOON_KEY"), E("LAB_MOON_SECRET"), E("LAB_MOON_SHARED")
shop_on = lambda: bool(PACKS and re.fullmatch(r"[a-z0-9-]+\.myshopify\.com", SHOP) and SHOP_SECRET and VARIANTS)
moon_on = lambda: bool(PACKS and LINK and KEY and SECRET and SHARED)
RULES = "Pictures you buy are for this lab only. They do not run out, cannot be passed on or turned back into money, and unused packs are refunded within 14 days."


def ways():
    return {"packs": [{"pictures": n, "usd": float(v), "shop": shop_on() and n in VARIANTS, "crypto": moon_on()} for n, v in sorted(PACKS.items())] if shop_on() or moon_on() else [], "rules": RULES}


async def buy(p, d):
    n, way = d.get("pictures"), d.get("way")
    if n not in PACKS or way not in ("shop", "crypto") or way == "shop" and not (shop_on() and n in VARIANTS) or way == "crypto" and not moon_on():
        raise Bad("That pack is not for sale right now")
    M.slow("buy", p["id"], 20, 3600)
    ref = "lab-" + secrets.token_urlsafe(18)
    await M.off(M.change, "o/" + ref, lambda _: {"id": p["id"], "n": n, "usd": str(PACKS[n]), "way": way, "day": M.today()})
    if way == "shop":
        return {"url": f"https://{SHOP}/cart/{VARIANTS[n]}:1?" + urlencode({"attributes[lab]": ref, "payment": "shop_pay"})}
    r = await find.http.post("https://api.hel.io/v1/charge/api-key", params={"apiKey": KEY}, headers={"Authorization": "Bearer " + SECRET}, json={"paymentRequestId": LINK, "requestAmount": str(PACKS[n]), "prepareRequestBody": {"customerDetails": {"additionalJSON": json.dumps({"lab": ref})}}})
    url = r.json().get("pageUrl", "") if r.status_code < 300 else ""
    if not re.match(r"https://([\w-]+\.)*(hel\.io|moonpay\.com)/", url):
        print("moonpay failed:", r.status_code, r.text[:200], file=sys.stderr)
        raise Bad("MoonPay did not open a payment page. Try again, or use Shop Pay.")
    return {"url": url}


def add(ref, pay, n):
    """Once for each payment number, whatever order the notes come in."""
    o = M.read("o/" + ref) if re.fullmatch(r"lab-[\w-]{20,40}", str(ref)) else None
    if not o or not M.read("p/" + o["id"]):
        M.change("lost/" + pay, lambda d: d or {"n": n, "day": M.today()})
        print("paid, but no member to give it to:", pay, n, file=sys.stderr)
        return False
    M.change("s/" + pay, lambda d: d or {"id": o["id"], "n": n, "day": M.today()})
    M.change("p/" + o["id"], lambda p: None if not p or pay in p.get("bought", {}) else {**p, "own": p.get("own", 0) + n, "bought": {**p.get("bought", {}), pay: n}})
    return True


def back(pay, note, n):
    s = M.read("s/" + pay)
    if s and n > 0:
        M.change("p/" + s["id"], lambda p: None if not p or note in p.get("returned", {}) else {**p, "own": max(0, p.get("own", 0) - n), "returned": {**p.get("returned", {}), note: n}})


async def raw(request):
    b = b""
    async for part in request.stream():
        b += part
        if len(b) > 1024 * 1024:
            raise Bad("Too large")
    return b


async def shop(request):
    b = await raw(request)
    if not (shop_on() or market.on()) or not hmac.compare_digest(base64.b64encode(hmac.new(SHOP_SECRET.encode(), b, "sha256").digest()), request.headers.get("x-shopify-hmac-sha256", "").encode()):
        return JSONResponse({"error": "Not signed"}, 401)
    d, what, size = json.loads(b), request.headers.get("x-shopify-topic", ""), {v: k for k, v in VARIANTS.items()}
    if request.headers.get("x-shopify-shop-domain", SHOP) != SHOP:
        return JSONResponse({"error": "Another shop"}, 401)
    count = lambda rows: sum(size.get(str(l.get("variant_id")), 0) * int(q) for l, q in rows)
    if what == "orders/paid" and d.get("financial_status") == "paid" and not d.get("test"):
        n = count((l, l["quantity"]) for l in d.get("line_items", []))
        ref = next((a.get("value") for a in d.get("note_attributes") or [] if a.get("name") == "lab"), "")
        if market.on() and market.ours(ref):
            await market.paid(ref, d)
        elif n:
            await M.off(add, ref, f"shop-{int(d['id'])}", n)
    elif what == "refunds/create":
        n = count((r.get("line_item") or {}, r["quantity"]) for r in d.get("refund_line_items", []))
        await M.off(back, f"shop-{int(d['order_id'])}", f"refund-{int(d['id'])}", n)
        if not (market.on() and await market.back(d)) and not n:
            print("refund without a pack on it, check by hand:", d.get("order_id"), file=sys.stderr)
    return JSONResponse({"ok": True})


def inside(v):
    """MoonPay sends some fields as text inside text."""
    for _ in range(3):
        if isinstance(v, str):
            try:
                v = json.loads(v)
            except ValueError:
                return {}
    return v if isinstance(v, dict) else {}


async def moon(request):
    b = await raw(request)
    if not moon_on() or not hmac.compare_digest(hmac.new(SHARED.encode(), b, "sha256").hexdigest().encode(), request.headers.get("x-signature", "").lower().encode()):
        return JSONResponse({"error": "Not signed"}, 401)
    d = json.loads(b)
    t = inside(d.get("transactionObject") or d.get("transaction"))
    meta = inside(t.get("meta"))
    ref = str(inside(inside(meta.get("customerDetails")).get("additionalJSON")).get("lab", ""))
    o = await M.off(M.read, "o/" + ref) if re.fullmatch(r"lab-[\w-]{20,40}", ref) else None
    coin = meta.get("currency") or t.get("currency")
    coin = coin.get("symbol") or coin.get("id") if isinstance(coin, dict) else coin
    try:
        paid = Decimal(str(meta.get("totalAmount") or meta.get("amount") or 0)) / 10**6
    except InvalidOperation:
        paid = Decimal(0)
    number = re.sub(r"[^\w-]", "", str(t.get("id", "")))[:80]
    if d.get("event") == "CREATED" and meta.get("transactionStatus") == "SUCCESS" and number:
        if o and coin == "USDC" and paid >= Decimal(o["usd"]):
            await M.off(add, ref, "moon-" + number, o["n"])
        else:
            await M.off(M.change, "lost/moon-" + number, lambda x: x or {"ref": ref, "coin": str(coin)[:20], "paid": str(paid), "day": M.today()})
            print("crypto payment needs a look:", number, file=sys.stderr)
    return JSONResponse({"ok": True})


def safe(fn):
    async def wrap(request):
        try:
            return await fn(request)
        except Bad as e:
            return JSONResponse({"error": str(e)}, 400)
        except (ValueError, KeyError, TypeError, AttributeError) as e:
            print("payment note could not be read:", type(e).__name__, str(e)[:200], file=sys.stderr)
            return JSONResponse({"error": "That could not be read"}, 400)
    return wrap


routes = [Route("/api/pay/shop", safe(shop), methods=["POST"]), Route("/api/pay/moon", safe(moon), methods=["POST"])]
