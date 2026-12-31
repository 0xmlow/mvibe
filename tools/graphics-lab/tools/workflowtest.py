"""Draws every workflow and saves its example picture. python3 tools/workflowtest.py http://localhost:8950 [part parts]. Needs the lab running."""
import sys, json, base64, io, os, urllib.request, urllib.error, time
from PIL import Image
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web'); base = sys.argv[1]; a, n = (int(x) for x in sys.argv[2:4]) if len(sys.argv) > 3 else (0, 1); only = sys.argv[4:]
W = json.load(open(H + '/workflows.json')); O = H + '/workflows'; os.makedirs(O, exist_ok=True); bad = []; t = time.time()
for w in [w for w in W if 'library' not in w['make'] and (not only or w['id'] in only)][a::n]:
    d = {'workflow': w['id'], 'format': 'jpg', 'main': True}; m = w['make']
    if not m.get('mockup'): d['social'] = []
    else: d['main'] = False
    try:
        r = json.loads(urllib.request.urlopen(urllib.request.Request(base + '/api/agent', json.dumps(d).encode(), {'content-type': 'application/json'}), timeout=240).read())
        im = Image.open(io.BytesIO(base64.b64decode(r['files'][0]['data']))).convert('RGB'); lo, hi = im.convert('L').resize((64, 64)).getextrema(); assert hi - lo > 12, 'blank'
        im.thumbnail((480, 600), Image.LANCZOS); im.save(f"{O}/{w['id']}.webp", quality=80)
    except urllib.error.HTTPError as e: bad.append((w['id'], json.loads(e.read()).get('error')))
    except Exception as e: bad.append((w['id'], repr(e)[:200]))
print(len(bad), 'bad', round(time.time() - t), 's'); [print(*b) for b in bad]
