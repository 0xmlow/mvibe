"""What a shared design may hold. No other parts of the lab are needed, so anybody can check a file before sending it:
  python server/shelf_check.py community/*.json
"""
import hashlib, json, re, sys

PIC = re.compile(r"(art|cutouts)/[\w .()-]+\.\w{2,5}|api/art/[a-z]+-[\w-]+|emoji/3d/[\w-]+\.webp|api/emoji/(flat|line)/[\w-]+\.svg|#[0-9a-fA-F]{3,8}|")
PLACES = {"src", "fill", "photo", "portrait", "fillPic"}
MOST = 300_000


def words(v, least, most, what):
    v = re.sub(r"\s+", " ", re.sub(r"[<>\x00-\x1f]", " ", str(v or ""))).strip()
    if not least <= len(v) <= most:
        raise ValueError(f"{what} needs {least} to {most} letters")
    return v


def look(v, key="", deep=0):
    if deep > 12:
        raise ValueError("That design is too tangled to share")
    if isinstance(v, dict):
        for k, x in v.items():
            look(x, k, deep + 1)
    elif isinstance(v, list):
        for x in v:
            look(x, key, deep + 1)
    elif isinstance(v, str):
        if key in PLACES and not PIC.fullmatch(v):
            raise ValueError("Use pictures from the lab, not your own photos, so that everybody can use it")
        if key == "page" and re.fullmatch(r"https://[^\s\"<>]{4,300}", v):   # the credit line of a museum picture
            return
        if key != "text" and re.search(r"(?i)data:|javascript:|https?:|//|<\w", v):
            raise ValueError("A shared design cannot hold links or files")
    elif isinstance(v, float) and v != v:
        raise ValueError("That design has a number that is not a number")


def fit(d):
    """Gives back a clean copy, or says what is wrong."""
    b = d.get("board")
    if not isinstance(b, dict) or not isinstance(b.get("layers"), list):
        raise ValueError("There is no design to share")
    b = {k: b[k] for k in ("w", "h", "ground", "layers", "meme") if k in b}
    if "meme" in b:
        raise ValueError("Memes use other people's pictures, so they cannot be shared here")
    if not all(isinstance(b.get(k), (int, float)) and 50 <= b[k] <= 4000 for k in "wh"):
        raise ValueError("The board needs to be 50 to 4000 across")
    if not 1 <= len(b["layers"]) <= 80 or not all(isinstance(l, dict) and isinstance(l.get("kind"), str) for l in b["layers"]):
        raise ValueError("A shared design has 1 to 80 layers")
    b["layers"] = [{k: v for k, v in l.items() if not (k == "src" and l["kind"] != "image")} for l in b["layers"]]
    look(b)
    if len(json.dumps(b)) > MOST:
        raise ValueError("That design is too big to share")
    return {"name": words(d.get("name"), 3, 50, "The name"), "about": words(d.get("about"), 5, 120, "What it is for"), "board": b}


number = lambda name: hashlib.sha256(name.lower().encode()).hexdigest()[:16]


def file(text):
    """A file sent to the project: the same rules, plus who made it."""
    d = json.loads(text)
    out = fit(d)
    code = re.sub(r"[^A-Z0-9]", "", str(d.get("code") or "").upper())[:20]
    if d.get("license") != "CC BY 4.0":
        raise ValueError('Add "license": "CC BY 4.0"')
    return {**out, "by": words(d.get("by"), 2, 30, "Your name"), "code": code, "id": d["id"] if re.fullmatch(r"[0-9a-f]{16}", str(d.get("id"))) else number(out["name"])}


if __name__ == "__main__":
    bad = 0
    for p in sys.argv[1:]:
        try:
            d = file(open(p, encoding="utf-8").read())
            print("good ", p, "|", d["name"], "by", d["by"])
        except (ValueError, KeyError, TypeError) as e:
            bad += 1
            print("fix  ", p, "|", e)
    sys.exit(bool(bad) or len(sys.argv) < 2 and __doc__)
