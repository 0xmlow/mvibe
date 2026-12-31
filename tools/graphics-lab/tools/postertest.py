"""Draws every Poster Studio system and saves its example picture. python3 tools/postertest.py http://localhost:8961 [part parts] [ids]. Needs the lab running."""
import sys, json, base64, io, os, re, time, urllib.request, urllib.error
from PIL import Image
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web'); base = sys.argv[1]; a, n = (int(x) for x in sys.argv[2:4]) if len(sys.argv) > 3 else (0, 1); only = sys.argv[4:]
ids = [i for i in re.findall(r"^Z\('([\w-]+)'", open(H + '/posters.js').read(), re.M) if not only or i in only][a::n]; O = H + '/posters'; os.makedirs(O, exist_ok=True); bad = []; t = time.time()
for i in ids:
    try:
        r = json.loads(urllib.request.urlopen(urllib.request.Request(base + '/api/agent', json.dumps({'poster': {'system': i}, 'format': 'png', 'scale': .75}).encode(), {'content-type': 'application/json'}), timeout=120).read())
        im = Image.open(io.BytesIO(base64.b64decode(r['files'][0]['data']))).convert('RGB'); lo, hi = im.convert('L').resize((64, 64)).getextrema(); assert hi - lo > 12 and len(r['layers']) > 3, 'thin'
        im.thumbnail((640, 960), Image.LANCZOS); im.save(f"{O}/{i}.webp", quality=82)
    except urllib.error.HTTPError as e: bad.append((i, e.read()[:300]))
    except Exception as e: bad.append((i, repr(e)[:200]))
print(len(ids), 'drawn,', len(bad), 'bad', round(time.time() - t), 's'); [print(*b) for b in bad]
