"""Runs in the finished container: the two engines that only live in the cloud."""
import sys
import time
from pathlib import Path
from starlette.testclient import TestClient
import app

c, out, bad = TestClient(app.app), Path(sys.argv[1]), 0
jobs = {"cutout-scene": dict(data={"subject": "scene"}, files={"image": ("a.jpg", (app.WEB / "art" / "alice.jpg").read_bytes())}),
        "cutout": dict(files={"image": ("a.jpg", (app.WEB / "art" / "alice.jpg").read_bytes())}),
        "map": dict(data={"city": "New York", "country": "USA", "theme": "noir", "distance": "6000"})}
for name, kw in jobs.items():
    t = time.time()
    r = c.post(f"/api/{name.split('-')[0]}", **kw)
    print(name, r.status_code, len(r.content), f"{time.time() - t:.0f}s", r.text[:300] if r.status_code != 200 else "", flush=True)
    bad += r.status_code != 200
    if r.status_code == 200:
        (out / f"cloud-{name}.png").write_bytes(r.content)
sys.exit(bool(bad))
