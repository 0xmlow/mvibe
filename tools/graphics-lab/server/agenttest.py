"""Starts the lab on a spare port and asks it for real work the way an AI would, over the web call, the links and MCP."""
import base64, io, json, os, socket, subprocess, sys, time, urllib.error, urllib.request
from pathlib import Path
from PIL import Image

with socket.socket() as s:
    s.bind(("127.0.0.1", 0))
    port = str(s.getsockname()[1])
base = f"http://127.0.0.1:{port}"
proc = subprocess.Popen([sys.executable, "-m", "uvicorn", "app:app", "--port", port, "--log-level", "warning"], cwd=Path(__file__).parent, env={**os.environ, "PORT": port})

PASS = {}
if os.environ.get("LAB_PASSWORD"):   # the same work, from behind the password
    import gate
    PASS = {"Cookie": f"{gate.COOKIE}={gate.Gate(None, os.environ['LAB_PASSWORD']).ticket()}"}


def ask(path, body=None, **head):
    q = urllib.request.Request(base + path, None if body is None else json.dumps(body).encode(), {"Content-Type": "application/json", **PASS, **head})
    try:
        with urllib.request.urlopen(q, timeout=240) as r:
            return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}")


def size(b):
    im = Image.open(io.BytesIO(b))
    assert im.convert("L").getextrema()[0] != im.convert("L").getextrema()[1], "blank picture"
    return im.size


try:
    for _ in range(120):
        try:
            ask("/api/health")
            break
        except OSError:
            time.sleep(.25)
    t = time.time()
    code, r = ask("/api/agent", {"do": "list", "kind": "designs", "q": "party"})
    assert code == 200 and r["found"] > 3, r
    code, r = ask("/api/agent", {"design": "Party, big object", "words": ["ROOF PARTY"], "social": ["ig-story", "yt-thumb"], "format": "jpg"})
    assert code == 200, r
    assert [size(base64.b64decode(f["data"])) for f in r["files"]] == [(1080, 1920), (1280, 720)], [f["name"] for f in r["files"]]
    code, r = ask("/api/agent/make", {"quote": {"words": "The city hums.", "name": "A guest"}})
    assert code == 200, r
    with urllib.request.urlopen(urllib.request.Request(r["files"][0]["url"], headers=PASS)) as f:
        size(f.read())
    code, r = ask("/mcp", {"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "make", "arguments": {"design": "Exhibition poster", "look": "Rainbow echo", "format": "mp4", "scale": .5}}})
    assert code == 200 and not r["result"]["isError"], r
    # Layered posters: a Photoshop file, an SVG and one film for each ink.
    P = {"poster": {"system": "split", "words": ["LUNCH", "DINNER", "SAME SOUP"], "inks": "Forest and rose", "picture": "Winking Soup Cup"}}
    for fmt, head in (("psd", b"8BPS"), ("svg", b"<"), ("films", b"PK")):
        code, r = ask("/api/agent", {**P, "format": fmt})
        assert code == 200 and base64.b64decode(r["files"][0]["data"]).startswith(head) and len(r["layers"]) == 9, (fmt, code, str(r)[:300])
    assert ask("/api/agent", {"poster": {"system": "no such thing"}})[0] == 400
    assert ask("/api/agent", {"do": "guide"}, Host="evil.example")[0] == 403, "another host was let in"
    assert ask("/mcp", {}, Origin="http://evil.example")[0] == 403, "another site was let in"
    assert ask("/api/agent", {"pictures": ["https://example.com/a.png"]})[0] == 400, "a web address was opened"
    print(f"AI connection works, {time.time() - t:.0f}s")
finally:
    proc.terminate()
    proc.wait(10)
