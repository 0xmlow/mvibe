#!/usr/bin/env python3
"""Use MLow Graphics Lab from a terminal, a script or an AI on this computer. Needs only Python.

  python3 lab.py list designs party
  python3 lab.py make '{"design":"Party, big object","words":["ROOF PARTY"],"social":["ig-story"]}'
  python3 lab.py make job.json --to ~/Desktop/party
  python3 lab.py mcp            for Claude, Codex, Grok, ChatGPT or Muse tools that speak MCP over stdio

LAB_URL is where the lab runs (http://localhost:8950 unless you say otherwise). LAB_KEY is sent if the lab asks for one.
If the lab is not running here, this starts it. Files are saved to LAB_OUT, or a graphics-lab folder in Downloads.
"""
import base64, json, os, re, subprocess, sys, time, urllib.error, urllib.request
from pathlib import Path

URL = os.environ.get("LAB_URL", "http://localhost:8950").rstrip("/")
OUT = Path(os.environ.get("LAB_OUT", Path.home() / "Downloads" / "graphics-lab")).expanduser()
SERVER = Path(__file__).resolve().parent.parent / "server"
sys.dont_write_bytecode = True


def ask(path, body=None):
    head = {"Content-Type": "application/json", **({"X-Lab-Key": os.environ["LAB_KEY"]} if os.environ.get("LAB_KEY") else {})}
    req = urllib.request.Request(URL + path, None if body is None else json.dumps(body).encode(), head)
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        try:
            why = json.loads(e.read()).get("error")
        except ValueError:
            why = None
        raise RuntimeError(why or f"The lab answered {e.code}. If it runs in the cloud, it may need you to sign in.")


def awake():
    try:
        return ask("/api/health")
    except (urllib.error.URLError, OSError):
        if not URL.startswith(("http://localhost:", "http://127.0.0.1:")):
            raise RuntimeError(f"Nothing answered at {URL}")
    port = URL.rsplit(":", 1)[1]
    subprocess.Popen([os.environ.get("LAB_PYTHON", sys.executable), "-m", "uvicorn", "app:app", "--port", port, "--log-level", "warning"], cwd=SERVER, env={**os.environ, "PORT": port},
                     stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
    for _ in range(80):
        time.sleep(.25)
        try:
            return ask("/api/health")
        except (urllib.error.URLError, OSError):
            pass
    raise RuntimeError("The lab did not start. Run: pip install -r server/requirements.txt")


def pictures(v):
    """A picture on this computer is read here and sent as data, because the lab never opens a path or an address."""
    if isinstance(v, dict):
        return {k: pictures(x) for k, x in v.items()}
    if isinstance(v, list):
        return [pictures(x) for x in v]
    if isinstance(v, str) and re.match(r"^(~|/|\./).*\.(png|jpe?g|webp|gif|svg)$", v, re.I) and Path(v).expanduser().is_file():
        p = Path(v).expanduser()
        kind = {"jpg": "jpeg", "svg": "svg+xml"}.get(p.suffix[1:].lower(), p.suffix[1:].lower())
        return f"data:image/{kind};base64," + base64.b64encode(p.read_bytes()).decode()
    return v


def make(spec, to=None):
    awake()
    r = ask("/api/agent", pictures(spec))
    to = Path(to).expanduser() if to else OUT
    to.mkdir(parents=True, exist_ok=True)
    for f in r.get("files", []):
        stem, dot, end = Path(f["name"]).name.rpartition(".")
        p, n = to / f["name"], 2
        while p.exists():
            p, n = to / f"{stem} {n}{dot}{end}", n + 1
        p.write_bytes(base64.b64decode(f.pop("data")))
        f["path"] = str(p)
    return r


def mcp():
    def out(m):
        sys.stdout.write(json.dumps(m) + "\n")
        sys.stdout.flush()
    for line in sys.stdin:
        if not line.strip():
            continue
        m = {}
        try:
            m = json.loads(line)
            if m.get("id") is None:
                continue
            p = m.get("params") or {}
            if m.get("method") == "tools/call" and p.get("name") == "make":
                r = make({"format": "jpg", **(p.get("arguments") or {}), "do": "make"})
                show = [{"type": "image", "data": base64.b64encode(Path(f["path"]).read_bytes()).decode(), "mimeType": f["type"]} for f in r["files"][:4] if f["type"] in ("image/jpeg", "image/png", "image/webp") and f["bytes"] < 1_500_000]
                out({"jsonrpc": "2.0", "id": m["id"], "result": {"content": [{"type": "text", "text": json.dumps(r, ensure_ascii=False)}, *show], "isError": False}})
            else:
                awake()
                out(ask("/mcp", m))
        except Exception as e:
            if m.get("id") is not None:
                out({"jsonrpc": "2.0", "id": m["id"], "result": {"content": [{"type": "text", "text": str(e)}], "isError": True}} if m.get("method") == "tools/call" else {"jsonrpc": "2.0", "id": m["id"], "error": {"code": -32000, "message": str(e)}})


def main(a):
    if a[:1] == ["mcp"]:
        return mcp()
    if a[:1] == ["guide"]:
        awake()
        return print(ask("/api/agent", {"do": "guide"})["guide"])
    if a[:1] == ["list"] and len(a) > 1:
        awake()
        r = ask("/api/agent", {"do": "list", "kind": a[1], "q": " ".join(a[2:]), "limit": 200})
        print(f"{r['found']} found")
        for x in r["items"]:
            print("  ".join(str(v) if not isinstance(v, list) else " | ".join(w.replace("\n", " ") for w in v) for v in x.values() if v))
        return
    if a[:1] == ["make"] and len(a) > 1:
        to = a[a.index("--to") + 1] if "--to" in a[:-1] else None
        text = a[1] if a[1].lstrip().startswith("{") else sys.stdin.read() if a[1] == "-" else Path(a[1]).read_text()
        r = make(json.loads(text), to)
        for f in r.get("files", []):
            print(f["path"])
        return
    print(__doc__)


if __name__ == "__main__":
    try:
        main(sys.argv[1:])
    except (RuntimeError, ValueError, OSError) as e:
        sys.exit(str(e))
