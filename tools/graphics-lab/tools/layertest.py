"""Makes one poster in every layered format and opens each file again. python3 tools/layertest.py http://localhost:8961. Needs psd-tools."""
import sys, json, base64, io, zipfile, urllib.request, tempfile, re
from PIL import Image, ImageChops
import xml.dom.minidom as X
base = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else tempfile.mkdtemp()
def make(q, **k):
    r = json.loads(urllib.request.urlopen(urllib.request.Request(base + '/api/agent', json.dumps({**q, **k}).encode(), {'content-type': 'application/json'}), timeout=120).read())
    b = base64.b64decode(r['files'][0]['data']); open(f"{out}/{r['files'][0]['name']}", 'wb').write(b); return b, r
for sid in sys.argv[3:] or ['stacked', 'split']:
    q = {'poster': {'system': sid}}; png, r = make(q, format='png'); flat = Image.open(io.BytesIO(png)).convert('RGB'); n = len(r['layers'])
    from psd_tools import PSDImage
    b, _ = make(q, format='psd'); p = PSDImage.open(io.BytesIO(b)); L = list(p); assert len(L) == n + 1, (len(L), n); assert all(l.name for l in L)
    d = ImageChops.difference(p.topil().convert('RGB'), flat); assert max(e[1] for e in d.getextrema()) < 3
    c = p.composite(force=True).convert('RGB').resize((300, 450)); d = ImageChops.difference(c, flat.resize((300, 450))).convert('L'); m = sum(i * v for i, v in enumerate(d.histogram())) / 135000; assert m < 4, ('layers do not add up', m)
    print(sid, 'psd', p.size, len(L), 'layers', round(len(b) / 1e6, 1), 'MB, off by', round(m, 2), [(l.name[:14], str(l.blend_mode).split('.')[-1], l.clipping) for l in L][:7])
    b, _ = make(q, format='svg'); s = b.decode(); X.parseString(s); g = s.count('inkscape:groupmode'); assert g == n + 1, (g, n); assert '<text' not in s; print(sid, 'svg', g, 'layers', round(len(b) / 1e6, 1), 'MB')
    b, _ = make(q, format='films'); z = zipfile.ZipFile(io.BytesIO(b)); print(sid, 'films', z.namelist())
    for f in z.namelist(): Image.open(z.open(f)).convert('L').resize((330, 480)).save(f'{out}/{sid}-{f}')
    b, _ = make(q, format='parts'); z = zipfile.ZipFile(io.BytesIO(b)); assert len(z.namelist()) == n, (len(z.namelist()), n); print(sid, 'parts', len(z.namelist()))
