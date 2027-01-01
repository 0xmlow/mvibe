"""Builds web/merch.json: what can be ordered, what it costs, who makes it, and what it costs to send anywhere.
Run it again to refresh Printful's costs:  python merchmake.py
Change prices, items and shipping HERE, never in merch.json. It stops if anything would sell at a loss."""
import json, time
from pathlib import Path

import httpx

WEB = Path(__file__).resolve().parent.parent / "web"
# ---- shipping: Printful's flat rates in dollars, read on Dec 30 2026 at printful.com/shipping. First one, then each one more.
ZONES = ["US", "CA", "EU", "UK", "EFTA", "AU", "JP", "WORLD"]
SHIP = {
    "tee": [(4.95, 2.20), (8.59, 1.95), (4.99, 1.45), (4.79, 1.50), (10.39, 1.10), (7.99, 1.40), (4.95, 2.00), (12.49, 6.00)],
    "fleece": [(8.79, 2.50), (10.59, 2.35), (7.29, 2.40), (7.29, 2.40), (11.39, 2.20), (12.49, 2.25), (7.89, 2.60), (17.69, 8.00)],
    "hat": [(4.69, 4.69), (7.89, 7.89), (4.99, 4.99), (4.59, 4.59), (10.39, 10.39), (8.09, 8.09), (4.89, 4.89), (12.49, 12.49)],     # each hat goes in its own box
    "tote": [(4.69, 2.00), (7.29, 1.95), (4.99, 1.45), (4.59, 1.50), (10.39, 1.10), (7.99, 1.40), (4.89, 2.00), (12.49, 6.00)],
    "poster": [(4.99, .40), (5.69, .30), (5.79, .30), (5.79, .30), (10.49, .40), (6.69, .30), (6.49, 1.30), (11.99, 1.00)],
    "bigposter": [(7.99, .40), (6.99, .30), (6.89, .60), (6.39, .50), (10.99, .40), (7.19, .30), (7.19, 1.45), (13.99, 1.00)],
    "framed": [(14.49, 4.95), (38.59, 20.60), (20.99, 10.10), (20.99, 9.90), (31.19, 9.45), (11.69, 5.65), (41.59, 21.00), (41.59, 21.00)],
    "canvas": [(10.39, 9.99), (17.69, 16.99), (11.39, 10.99), (11.39, 10.99), (11.39, 10.99), (18.69, 17.99), None, None],          # $116 to Japan and the rest of the world, so not offered there
    "metal": [(14.49, 4.95)] + [None] * 7,                                                                                       # United States only
    "mug": [(6.69, 3.50), (8.09, 4.70), (5.39, 2.05), (5.19, 1.25), (10.79, 1.75), (8.69, 3.65), (4.99, 1.60), (12.49, 6.50)],
    "sticker": [(4.49, .05), (5.19, .10), (4.29, .10), (4.29, .10), (10.39, .05), (5.89, .10), (2.99, .08), (8.29, .25)],
    "book": [(4.69, 2.00), (7.29, 1.95), (4.99, 1.45), (4.59, 1.50), (10.39, 1.10), (7.99, 1.40), (4.89, 2.00), (12.49, 6.00)],
}
EU = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split()
NEVER = "RU BY EC CU IR SY KP".split()                      # the printer does not send there
# ---- colours we show, for each printer's own colour names
MANY = ["White", "Black", "Natural", "Sand", "Ivory", "Bone", "Navy", "Forest", "Forest Green", "Red", "Light Blue", "Athletic Heather", "Sport Grey", "Carbon Grey", "Pepper", "Blue Jean", "Moss", "Berry", "Cream", "Vintage White", "Team Royal", "Maroon", "Light Pink", "Light Steel", "Grey", "Oyster", "Camel", "Khaki", "Pink", "Spruce", "Cranberry", "Royal Blue", "Red Oak", "Vintage Black", "Navy Blazer"]
DTG, SEW = "Print", "Embroidery"
# drop: inches to skip at the top of the printer's area, so a hoodie print clears the cords and the hood and lands where the picture shows it.
P = lambda name, kind, view, w, h, cost=0., price=0, how=DTG, at=(0, 0), drop=0: {**({"drop": drop} if drop else {}), "at": list(at), "name": name, "type": kind, "view": view, "area": [w, h], "cost": cost, "price": price, "how": how}
# A second side is a second pass through the printer. Embroidery also has a one-time $6.50 set-up at the most, so it is counted in every price.
BACK = lambda v, w=12, h=16, drop=0: P("Back", "back", v + "-b", w, h, 5.95, 9, drop=drop)
STITCH = lambda v, x, y=1.6: [P("Left chest, embroidered", "embroidery_chest_left", v + "-f", 4, 4, 9.45, 13, SEW, (x, y)), P("Center chest, embroidered", "embroidery_chest_center", v + "-f", 4, 4, 9.45, 13, SEW, (0, y))]
top = lambda v, x: [P("Front", "default", v + "-f", 12, 16), BACK(v), *STITCH(v, x)]                  # x: how far the left chest is from the middle
hood = lambda x, w=12, h=11, drop=3: [P("Front", "default", "hoodie-f", w, h, drop=drop), BACK("hoodie", 12, 14, 2), *STITCH("hoodie", x, -.8)]
CAP = [P("Front, embroidered", "embroidery_front", "hat-f", 4, 1.75, 6.5, 0, SEW)]
sheet = lambda w, h, **k: {"sheet": True, "places": [P("Whole sheet", "default", "flat", w, h)], **k}
I = {
    "tee": dict(group="Clothes", name="Tee", brand="Bella + Canvas", blank="Bella + Canvas 3001", pf=71, price=32, ship="tee", lb=.4, places=top("tee", 3.6), label="label_inside"),
    "heavytee": dict(group="Clothes", name="Heavy tee", brand="Comfort Colors", blank="Comfort Colors 1717", pf=586, price=38, ship="tee", lb=.5, places=top("tee", 4.1), label="label_outside"),
    "champtee": dict(group="Clothes", name="Champion tee", brand="Champion", blank="Champion T105", pf=373, price=48, ship="tee", lb=.5, places=top("tee", 4.2), label="label_outside"),
    "long": dict(group="Clothes", name="Long sleeve tee", brand="Bella + Canvas", blank="Bella + Canvas 3501", pf=356, price=42, ship="tee", lb=.5, places=top("long", 4), label="label_inside"),
    "crew": dict(group="Clothes", name="Crewneck", brand="Gildan", blank="Gildan 18000", pf=145, price=46, ship="fleece", lb=1.1, places=top("crew", 4.9), label="label_inside_dtf"),
    "champcrew": dict(group="Clothes", name="Champion crewneck", brand="Champion", blank="Champion S149", pf=318, price=88, ship="fleece", lb=1.3, places=top("crew", 4.8)),
    "hoodie": dict(group="Clothes", name="Hoodie", brand="Gildan", blank="Gildan 18500", pf=146, price=54, ship="fleece", lb=1.4, places=hood(5), label="label_inside_dtf"),
    "heavyhoodie": dict(group="Clothes", name="Heavy hoodie", brand="Bella + Canvas", blank="Bella + Canvas 4719, 10 oz", pf=892, price=76, ship="fleece", lb=1.8, places=hood(4.1, 11, 10, 1), label="label_outside", alone=True),
    "champhoodie": dict(group="Clothes", name="Champion hoodie", brand="Champion", blank="Champion Powerblend S700", pf=842, price=74, ship="fleece", lb=1.5, places=hood(4), label="label_outside", alone=True),
    "uahoodie": dict(group="Clothes", name="Under Armour hoodie", brand="Under Armour", blank="Under Armour Rival Fleece", pf=765, price=104, ship="fleece", lb=1.4, places=[P("Front", "default", "hoodie-f", 12, 11, drop=1), BACK("hoodie", 11.5, 13.3, 2)], label="label_outside"),
    "hat": dict(group="Hats and bags", name="Dad hat", brand="Yupoong", blank="Yupoong 6245CM", pf=206, price=38, ship="hat", lb=.3, places=CAP),
    "adihat": dict(group="Hats and bags", name="Adidas hat", brand="Adidas", blank="Adidas Dad Hat", pf=638, price=56, ship="hat", lb=.3, places=CAP),
    "tote": dict(group="Hats and bags", name="Tote bag", brand="Econscious", blank="Econscious EC8000", pf=367, price=34, ship="tote", lb=.5, places=[P("Front", "default", "tote-f", 10, 10), P("Back", "back", "tote-f", 10, 10, 5.95, 9)]),
    "poster": dict(group="For the wall", name="Poster, 18 x 24 in", blank="Enhanced matte paper", pf=1, size="18″×24″", price=36, ship="poster", lb=.6, **sheet(18, 24)),
    "bigposter": dict(group="For the wall", name="Poster, 24 x 36 in", blank="Enhanced matte paper", pf=1, size="24″×36″", price=48, ship="bigposter", lb=1, **sheet(24, 36)),
    "framed": dict(group="For the wall", name="Framed poster, 18 x 24 in", blank="Matte paper in a wood frame", pf=2, size="18″×24″", price=98, ship="framed", lb=6, **sheet(18, 24, frame=.75)),
    "canvas": dict(group="For the wall", name="Canvas, 16 x 20 in", blank="Stretched canvas", pf=3, size="16″×20″", price=72, ship="canvas", lb=3, **sheet(16, 20, depth=1, edge=3)),
    "metal": dict(group="For the wall", name="Metal print, 16 x 20 in", blank="Glossy metal", pf=588, size="16″×20″", price=140, ship="metal", lb=4, **sheet(16, 20, depth=.4)),
    "journal": dict(group="Art supplies and desk", name="Hardcover journal", blank="Matte hardcover, 5.75 x 8 in", pf=867, size="8″×5.75″", price=26, ship="book", lb=.8, **sheet(5.75, 8, spine=True)),
    "notebook": dict(group="Art supplies and desk", name="Dotted spiral notebook", blank="Spiral notebook, 5.5 x 8.5 in", pf=474, size="5.5″×8.5″", price=28, ship="book", lb=.7, **sheet(5.5, 8.5, spiral=True)),
    "sticker": dict(group="Art supplies and desk", name="Sticker, 4 in", blank="Vinyl, kiss cut", pf=358, size="4″×4″", price=7, ship="sticker", lb=.05, **sheet(4, 4, cut=True)),
    "cards": dict(group="Art supplies and desk", name="Postcard, 4 x 6 in", blank="Thick coated card", pf=433, size=None, price=5, ship="sticker", lb=.05, **sheet(4, 6)),
    "mug": dict(group="For the table", name="Mug, 11 oz", blank="White ceramic", pf=19, size="11 oz", price=22, ship="mug", lb=1, **sheet(9, 3.5, photo="mug-f", wrap=True)),
    # ---- these have no price anybody publishes for one piece, so people ask and MLow answers. cost is only a guide for him.
    "tray": dict(group="For the table", name="Acrylic tray, 11 x 17 in", blank="Clear acrylic with your print inside", ask=1, maker="Printify", printify=780, guide="Printify's page showed 65.77 euros for one, before shipping. Connect a Printify account to see dollars.", lb=5, **sheet(17, 11, photo="tray-f")),
    "pencils": dict(group="Art supplies and desk", name="Art pencil set", blank="Drawing pencils in a printed tin", ask=25, maker="4AllPromos", guide="From $5.85 each at 25, before set-up and shipping (4allpromos.com/product/art-pencil-set).", lb=.4, **sheet(7, 3, photo="tin-f")),
    "sketchset": dict(group="Art supplies and desk", name="Sketch pad and colored pencils", blank="Sketch pad with 10 pencils", ask=50, maker="4AllPromos", guide="From $5.14 each at 50, before set-up and shipping (4allpromos.com/product/artisan-sketch-pad-10-piece-colored-pencil-set).", lb=.6, **sheet(5.5, 8.5, photo="sketch-f")),
    "silktee": dict(group="Clothes", name="Silk screen tees", brand="Any brand", blank="The shirt you choose", ask=24, maker="Custom Ink", guide="Custom Ink or Scalable Press. Price falls with fewer inks and more shirts.", lb=.5, places=[P("Front", "default", "tee-f", 12, 14, how="Silk screen", at=(0, 1.5)), P("Back", "back", "tee-b", 12, 14, how="Silk screen", at=(0, 2.5))]),
}
SET = {"note": "Made by server/merchmake.py. Change prices there, not here.", "day": time.strftime("%Y-%m-%d"), "share": .8, "plus": 29, "free": {"boards": 5, "pieces": 5}, "hold": 30, "least": 25,
       "label": {"cost": 2.49, "price": 5},
       # The note goes on the packing slip and is free. The card is MLow's own, stored at the printer and put in every box: about 50 cents to pick and 60 to print, taken out of our side.
       "card": 1.1,
       # The studio box: printed, sent to MLow, packed by hand with a signed card, and sent on. post = USPS Ground Advantage, commercial, farthest zone, by pounds, October 2026.
       "studio": {"box": 3.54, "card": .6, "hands": 6, "post": [11.22, 13.42], "zones": ["US"]},
       "season": {"US": .40, "until": "2027-01-17"},       # the printer's holiday charge on parcels to the United States
       "fee": [.029, .30]}


# alone: the printer sews this garment or prints it, never both, so embroidery there goes by itself.
# label: one printed outside sits at the back of the neck, so the printer refuses it together with a back print.
def main():
    c = httpx.Client(headers={"User-Agent": "graphics-lab/1.0"}, timeout=30)
    items, bad = {}, []
    for k, d in I.items():
        it = {"sizes": ["One size"], "more": {}, "colours": {"White": "#ffffff"}, **{a: b for a, b in d.items() if a not in ("pf", "size")}}
        if "pf" in d:
            r = c.get(f"https://api.printful.com/products/{d['pf']}").raise_for_status().json()["result"]
            v = [x for x in r["variants"] if d.get("size") in (None, x["size"])]
            it |= {"printful": d["pf"], "maker": "Printful"}
            if d.get("size"):
                it["pfsize"] = d["size"]
            stock = [x for x in v if any(a["region"] == "US" and a["status"] == "in_stock" for a in x.get("availability_status") or [])]
            if not stock:                                  # kept, so old pieces still open, but hidden from the shop until the printer has it again
                it["out"] = True
                print("SOLD OUT:", d["name"])
            v = stock or v
            names = {x["color"] for x in v} - {None}
            pick = [n for n in MANY if n in names][:10] or sorted(names)[:8]
            if pick:
                it["colours"] = {n: next(x["color_code"] for x in v if x["color"] == n) or "#ffffff" for n in pick}
                v = [x for x in v if x["color"] in pick]
            if not it.get("sheet") and len({x["size"] for x in v}) > 1:
                it["sizes"] = [z for z in ("XS", "S", "M", "L", "XL", "2XL", "3XL") if all(any(x["size"] == z and x["color"] == n for x in v) for n in it["colours"])]
            cost = lambda z: max(float(x["price"]) for x in v if it.get("sheet") or z == "One size" or x["size"] == z)
            low = cost("L" if "L" in it["sizes"] else it["sizes"][0])
            it["cost"] = low
            it["more"] = {z: max(1, round(cost(z) - low + .49)) for z in it["sizes"] if cost(z) > low}
            for z in it["sizes"]:                          # nothing may lose money, even with no maker's share on top
                for p in it["places"]:
                    gets = it["price"] + it["more"].get(z, 0) + p["price"]
                    left = gets * (1 - SET["fee"][0]) - SET["fee"][1] - cost(z) - p["cost"] - SET["card"]
                    if left < 1.5:
                        bad.append(f"{k} {z} {p['name']}: only ${left:.2f} left")
            it["left"] = round(it["price"] * (1 - SET["fee"][0]) - SET["fee"][1] - low - it["places"][0]["cost"], 2)
            print(f"{it['name']:28} costs {low:6.2f}  sells {it['price']:4}  leaves {it['left']:6.2f}  {len(it['colours'])} colors  {'/'.join(it['sizes'])} {it['more'] or ''}")
        items[k] = it
    if bad:
        raise SystemExit("\n".join(bad))
    land = c.get("https://api.printful.com/countries").json()["result"]
    zone = lambda x: x if x in ("US", "CA", "JP") else "EU" if x in EU else "UK" if x == "GB" else "EFTA" if x in ("CH", "NO", "IS", "LI") else "AU" if x in ("AU", "NZ") else "WORLD"
    lands = {x["code"]: [x["name"], zone(x["code"])] for x in sorted(land, key=lambda x: (x["code"] != "US", x["name"])) if x["code"] not in NEVER}
    (WEB / "merch.json").write_text(json.dumps({**SET, "zones": ZONES, "ship": {k: {z: v for z, v in zip(ZONES, r) if v} for k, r in SHIP.items()}, "lands": lands, "views": json.loads((WEB / "blanks" / "views.json").read_text()), "items": items}, separators=(",", ":"), ensure_ascii=False))
    print(len(items), "items,", len(lands), "countries")


if __name__ == "__main__":
    main()
