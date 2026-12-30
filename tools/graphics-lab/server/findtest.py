"""Checks for free art and Gemini that need no network and spend nothing."""
import asyncio, base64, io, os, tempfile
os.environ["LAB_STORE"] = tempfile.mkdtemp()
os.environ["LAB_GEMINI"] = "test"
os.environ["LAB_GCP_TOKEN"] = "x"
os.environ["LAB_GEMINI_DAY"] = "0.2"
os.environ.pop("LAB_BUCKET", None)
import httpx
from PIL import Image
from starlette.applications import Starlette
from starlette.testclient import TestClient
import find

b = io.BytesIO(); Image.new("RGBA", (64, 64), (255, 0, 0, 90)).save(b, "PNG"); PNG = b.getvalue()
free = {"objectID": 1, "isPublicDomain": True, "primaryImage": "https://images.metmuseum.org/a.png", "title": "Peony"}
asked = []


def reply(r):
    u = str(r.url)
    if "aiplatform" in u:
        asked.append(r)
        return httpx.Response(200, json={"candidates": [{"content": {"parts": [{"inlineData": {"mimeType": "image/png", "data": base64.b64encode(PNG).decode()}}]}}],
                                         "usageMetadata": {"promptTokenCount": 20, "candidatesTokensDetails": [{"modality": "IMAGE", "tokenCount": 1120}]}})
    if u.endswith("/objects/1"): return httpx.Response(200, json=free)
    if u.endswith("/objects/2"): return httpx.Response(200, json={**free, "objectID": 2, "isPublicDomain": False})
    if u.endswith("/objects/3"): return httpx.Response(200, json={**free, "objectID": 3, "primaryImage": "https://169.254.169.254/x", "primaryImageSmall": ""})
    if u.endswith("/objects/4"): return httpx.Response(200, json={**free, "objectID": 4, "primaryImage": "https://images.metmuseum.org/away"})
    if u.endswith("/away"): return httpx.Response(302, headers={"location": "http://169.254.169.254/token"})
    if "/search" in u: return httpx.Response(200, json={"objectIDs": [1, 2]})
    if "clevelandart" in u: return httpx.Response(200, json={"data": [{"id": 5, "share_license_status": "Copyrighted", "images": {"web": {"url": "x"}}}]})
    if "openverse" in u: return httpx.Response(200, json={"results": [{"id": "a", "license": "by-nc", "url": "x"}]})
    if "wellcomecollection" in u: return httpx.Response(200, json={"results": [{"id": "w", "locations": [{"url": "https://iiif.wellcomecollection.org/image/1/info.json", "license": {"id": "cc-by"}}]}]})
    if "commons.wikimedia" in u: return httpx.Response(200, json={"query": {"pages": {"9": {"pageid": 9, "imageinfo": [{"mime": "image/jpeg", "thumburl": "https://thumb.wikimedia.org/x", "url": "x", "extmetadata": {"License": {"value": "cc-by-sa-4.0"}}}]}}}})
    if u.endswith("a.png"): return httpx.Response(200, content=PNG)
    raise AssertionError("asked for " + u)


find.http = httpx.AsyncClient(transport=httpx.MockTransport(reply))
c = TestClient(Starlette(routes=find.routes))
r = c.get("/api/art?q=peony").json()
assert [x["id"] for x in r["items"]] == ["met-1"], r          # nothing with rights gets through
assert not c.get("/api/art?q=peony&wide=1&from=ov").json()["items"] and c.get("/api/art/wiki-9").status_code == 404
assert c.get("/api/art/met-1").headers["content-type"] == "image/webp"
assert c.get("/api/art/met-2").status_code == 404
assert c.get("/api/art/met-3").status_code == 400 and c.get("/api/art/met-4").status_code == 400   # only known picture hosts
assert c.get("/api/art/../../etc").status_code == 404 and c.get("/api/art?q=").status_code == 400
r = c.post("/api/gemini", json={"prompt": "a pigeon", "count": 2, "clear": True}).json()
assert len(r["items"]) == 2 and .06 < r["cost"] < .08 and abs(r["today"] - r["cost"]) < .001, r
assert c.get("/api/made/" + r["items"][0]["id"]).status_code == 200 and len(c.get("/api/made").json()["items"]) == 2
n = len(asked)
r = c.post("/api/gemini", json={"prompt": "a pigeon", "count": 4})
assert r.status_code == 400 and "limit" in r.json()["error"] and len(asked) == n, r.text   # stops before spending
assert c.post("/api/gemini", json={"task": "change", "prompt": "x"}).status_code == 400
assert c.post("/api/gemini", json={"prompt": "x", "size": "99K"}).status_code == 400
assert c.post("/api/gemini", json={"task": "change", "prompt": "x", "refs": ["https://a.b/c.png"]}).status_code == 400
print("Free art and Gemini checks pass")
