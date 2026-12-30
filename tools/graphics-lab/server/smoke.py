"""Runs in the cloud build: every engine must answer with your art, or the build stops."""
import sys
from starlette.testclient import TestClient
import app

c = TestClient(app.app)
pic = (app.WEB / "art" / "eye-flower.jpg").read_bytes()
bad = 0
for path, data in {"vectorize": {}, "primitive": {"count": "20"}, "halftone": {}, "lines": {"hatch": "24"}, "cutout": {}}.items():
    r = c.post(f"/api/{path}", data=data, files={"image": ("a.jpg", pic)})
    print(path, r.status_code, len(r.content), r.text[:120] if r.status_code != 200 else "")
    bad += r.status_code != 200
for f in app.FONTS:
    r = c.post("/api/lettering", data={"text": "MLOW flowers 27", "font": f})
    if r.status_code != 200 or b"<path" not in r.content:
        print("font", f, r.status_code, r.text[:120])
        bad += 1
print("themes", len(c.get("/api/health").json()["mapThemes"]))
sys.exit(bool(bad))
