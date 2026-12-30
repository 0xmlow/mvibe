"""Checks for memes, GIFs and emojis that need no network and spend nothing."""
import io, json, os, re, tempfile
os.environ["LAB_STORE"] = os.environ["LAB_CACHE"] = tempfile.mkdtemp()
os.environ["LAB_GEMINI"], os.environ["LAB_GCP_TOKEN"], os.environ["LAB_GEMINI_DAY"] = "test", "x", "0.2"
os.environ.pop("LAB_BUCKET", None)
import httpx
from PIL import Image
from starlette.applications import Starlette
from starlette.testclient import TestClient
import find, memes

b = io.BytesIO(); Image.new("RGB", (640, 480), (30, 90, 200)).save(b, "JPEG"); JPG = b.getvalue()
asked = []


def reply(r):
    asked.append(str(r.url))
    if "aiplatform" in str(r.url):
        return httpx.Response(200, json={"candidates": [{"content": {"parts": [{"text": json.dumps([["one", "two"], ["short"], ["a", "b", "c"]])}]}}], "usageMetadata": {"promptTokenCount": 200, "candidatesTokenCount": 200}})
    if "gifcities" in str(r.url):
        return httpx.Response(200, json=[{"gif": "19990101000000/http://www.geocities.com/a/fire.gif", "url_text": "fire", "width": 90, "height": 90, "page": ""}, {"gif": "19990101000000/http://evil.example/a/fire.gif", "url_text": "fire", "width": 90, "height": 90}])
    return httpx.Response(200, content=JPG, headers={"content-type": "image/jpeg"})


find.http = httpx.AsyncClient(transport=httpx.MockTransport(reply))
L = memes.data("memes.json")
assert len(L) > 2000 and len({m["id"] for m in L}) == len(L)
assert all(re.fullmatch(r"[a-z0-9-]+", m["id"]) and re.fullmatch(r"[im]:(2/)?[\w%().~+-]+\.\w+", m["u"]) for m in L), [m for m in L if not re.fullmatch(r"[a-z0-9-]+", m["id"]) or not re.fullmatch(r"[im]:(2/)?[\w%().~+-]+\.\w+", m["u"])][:4]
with TestClient(Starlette(routes=memes.routes)) as c:
    m = next(x for x in L if not x["u"].endswith(".mp4"))
    r = c.get(f"/api/meme/{m['id']}?small=1"); assert r.status_code == 200 and Image.open(io.BytesIO(r.content)).width <= 280
    n = len(asked); c.get(f"/api/meme/{m['id']}?small=1"); assert len(asked) == n, "a kept picture must not be asked for twice"
    assert c.get("/api/meme/not-in-the-list").status_code == 404
    for u in ("old:http://evil.example/a.gif", "old:19990101000000/http://evil.example/a.gif", "free:https://evil.example/a.gif", "free:http://169.254.169.254/x.gif", "emoji:../../x", "emoji:", "x", ""):
        assert c.get("/api/gif", params={"u": u}).status_code == 404, u
    assert len(asked) == n, "a refused address must never be opened"
    assert len(c.get("/api/gifs", params={"q": "fire"}).json()["items"]) == 1
    n = len(asked); assert c.get("/api/gifs", params={"q": "nude"}).json()["items"] == [] and len(asked) == n
    for s in ("flat/pizza.svg", "line/pizza.svg", "flat/flag-us.svg"):
        assert c.get("/api/emoji/" + s).text.startswith("<svg"), s
    assert c.get("/api/emoji/flat/nothing.svg").status_code == 404 and c.get("/api/emoji/other/pizza.svg").status_code == 404
    r = c.post("/api/captions", json={"name": "Two buttons", "boxes": 2}).json(); assert r["sets"] == [["one", "two"], ["a", "b"]] and 0 < r["cost"] < .01, r
    assert c.post("/api/captions", json=[1]).status_code == 400
print("memes, GIFs and emojis: all good")
