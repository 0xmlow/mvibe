"""Draws the flat shapes for the cutouts shelf. python tools/shapes.py OUT  (needs resvg-py and pillow). Same seed, same shapes."""
import math, random, sys, os, io, json
import resvg_py
from PIL import Image
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
C = dict(Blue='#2962ff', Ink='#0d0d0d', Paper='#f8f6f0', Rose='#ff2e63', Brick='#c8322b', Yellow='#ffd23f', Mint='#8fd9b0', Forest='#0f7a5a', Lilac='#b9a2ff', Violet='#6a3fd6', Sky='#8ab8ff', Coral='#ff6f61', Pink='#ffb3c7', Orange='#ff8a1f'); N = list(C)
S, items = 720, []
pt = lambda a, r, cx=360, cy=360: (cx + r * math.cos(a), cy + r * math.sin(a))
P = lambda p, z=True: 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in p) + ('Z' if z else '')
def smooth(p, z=True):   # Catmull-Rom through the points
    n = len(p); g = (lambda i: p[i % n]) if z else (lambda i: p[max(0, min(n - 1, i))]); d = f'M{p[0][0]:.1f} {p[0][1]:.1f}'
    for i in range(n if z else n - 1):
        a, b, c, e = g(i - 1), g(i), g(i + 1), g(i + 2); d += 'C' + ' '.join(f'{v:.1f}' for v in (b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, *c))
    return d + ('Z' if z else '')
fill = lambda d, c, x='': f'<path d="{d}" fill="{c}" {x}/>'
line = lambda d, c, w, x='': f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {x}/>'
eye = lambda x, y, r: f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f8f6f0"/><circle cx="{x}" cy="{y}" r="{r*.68}" fill="#2f7fe0"/><circle cx="{x}" cy="{y}" r="{r*.36}" fill="#0d0d0d"/><circle cx="{x+r*.18}" cy="{y-r*.2}" r="{r*.12}" fill="#fff"/>'
def add(group, name, col, body, w=S, h=S): items.append((group, f'{col} {name}' if col else name, f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{body}</svg>'))
R = random.Random(29); two = lambda i: (N[i % 14], C[N[i % 14]], C[N[(i * 5 + 3) % 14]] if (i * 5 + 3) % 14 != i % 14 else C['Paper'])
for i in range(24):   # blobs
    n, c, k = two(i); m = 5 + i % 5; o = R.random() * 6
    p = [pt(o + j / m * math.tau + R.uniform(-.16, .16), R.uniform(190, 335)) for j in range(m)]
    add('Blobs', f'blob {i+1}', n, fill(smooth(p), c) + (fill(smooth([(360 + (x - 360) * .42, 360 + (y - 360) * .42) for x, y in p]), k) if i % 4 == 3 else ''))
for i in range(26):   # bursts and badges
    n, c, k = two(i + 3); m = [8, 12, 16, 20, 24, 32, 40][i % 7]; q = [.55, .72, .82, .9][i % 4]
    if i % 3 == 2: rr = 350 / (1 + math.sin(math.pi / m)); d = 'M' + ' '.join((f'{pt(j/m*math.tau, rr)[0]:.1f} {pt(j/m*math.tau, rr)[1]:.1f}' + f' A{rr*math.sin(math.pi/m):.1f} {rr*math.sin(math.pi/m):.1f} 0 0 1 ') for j in range(m)) + f'{pt(0,rr)[0]:.1f} {pt(0,rr)[1]:.1f}Z'; b = fill(d, c)
    else: b = fill(P([pt(j / m / 2 * math.tau, 345 if j % 2 == 0 else 345 * q) for j in range(m * 2)]), c, f'stroke="{c}" stroke-width="{12 if i % 2 else 0}" stroke-linejoin="round"')
    if i % 5 == 1: b += f'<circle cx="360" cy="360" r="215" fill="none" stroke="{k}" stroke-width="9"/>'
    add('Bursts and badges', f'{["burst", "star", "badge"][i % 3]} {i+1}', n, b)
head = lambda x, y, a, s: P([(x + s * math.cos(a + 2.5), y + s * math.sin(a + 2.5)), (x, y), (x + s * math.cos(a - 2.5), y + s * math.sin(a - 2.5))], False)
for i in range(24):   # arrows
    n, c, k = two(i + 5); t = i % 8; w = [34, 52, 24][i % 3]
    if t == 0: b = line('M80 360H620', c, w) + line(head(630, 360, 0, 150), c, w)
    elif t == 1: b = line('M110 580C130 220 380 120 600 250', c, w) + line(head(610, 256, .62, 140), c, w)
    elif t == 2: b = fill('M70 270H400V150L660 360L400 570V450H70Z', c, f'stroke="{c}" stroke-width="22" stroke-linejoin="round"')
    elif t == 3: b = line('M90 470C180 180 320 180 330 360S480 560 610 270', c, w) + line(head(616, 250, -1.15, 130), c, w)
    elif t == 4: b = line('M110 130V430Q110 560 240 560H600', c, w) + line(head(612, 560, 0, 130), c, w)
    elif t == 5: b = line('M560 200A240 240 0 1 0 598 390', c, w) + line(head(566, 212, .75, 140), c, w)
    elif t == 6: b = ''.join(line(f'M{x} 170L{x+190} 360L{x} 550', c, w + 14) for x in (90, 250, 410))
    else: b = line('M90 360C190 200 250 200 270 330S180 470 200 350S420 180 610 350', c, w) + line(head(622, 358, .75, 130), c, w)
    add('Arrows', f'{["straight", "curved", "block", "wavy", "corner", "loop", "triple", "curly"][t]} arrow {i+1}', n, b)
for i in range(30):   # brush marks: many hairs, each a little off
    n, c, k = two(i + 1); t = i % 6; g = random.Random(i); b = ''; h = [220, 220, 420, 420, 560, 560][t]
    def path(o):
        if t == 0: return [(40 + x * 64, 110 + o + 14 * math.sin(x * .8 + i)) for x in range(11)]
        if t == 1: return [(40 + x * 64, 110 + o * .7 + 34 * math.sin(x * 1.6)) for x in range(11)]
        if t == 2: return [(60 + x * 30, 210 + o * .5 + (110 if x % 2 else -110)) for x in range(21)]
        if t == 3: return [(110 + x * 24 + 70 * math.sin(x * 1.25), 210 + o * .4 + 90 * math.cos(x * 1.25)) for x in range(21)]
        if t == 4: return [pt(-1.2 + x / 20 * 6.6, 215 + o * .8 + x * .8, 360, 280) for x in range(21)]
        return [(90 + x * 27, 90 + x * 19 + o * .8 + 12 * math.sin(x)) for x in range(21)]
    for j in range(34):
        o = (j - 17) * (3.4 if t in (0, 1, 5) else 1.5 if t in (2, 3) else 2) + g.uniform(-2, 2); p = path(o); a, z = g.randint(0, 1 if abs(j - 17) < 12 else 2), len(p) - g.randint(0, 2 if abs(j - 17) < 9 else 4)
        b += line(smooth([(x + g.uniform(-1.5, 1.5), y + g.uniform(-1.5, 1.5)) for x, y in p[a:z]], False), c, g.uniform(2.6, 7.5), f'opacity="{g.uniform(.72, 1):.2f}"')
    add('Brush marks', f'{["underline", "wave", "zigzag", "scribble", "circle", "slash"][t]} {i+1}', n, b, 720, h)
for i in range(30):   # flat flowers that look back
    n, c, k = two(i + 2); m = 5 + i % 8; r = 118 if m < 7 else 92 if m < 10 else 70; q = i % 5; b = ''
    for j in range(m):
        a = j / m * 360
        s = [f'<ellipse cx="360" cy="180" rx="{r}" ry="160"/>', f'<path d="M360 350C{360-r*1.6} 260 {360-r} 60 360 20C{360+r} 60 {360+r*1.6} 260 360 350Z"/>', f'<circle cx="360" cy="175" r="{r+14}"/>', f'<path d="M360 350C{360-r*1.9} 250 {360-r*1.2} 30 360 90C{360+r*1.2} 30 {360+r*1.9} 250 360 350Z"/>', f'<rect x="{360-r*.62}" y="24" width="{r*1.24}" height="320" rx="{r*.62}"/>'][q]
        b += f'<g transform="rotate({a:.2f} 360 360)">{s}</g>'
    add('Flat flowers', f'{["daisy", "lily", "cloud flower", "cosmos", "gerbera"][q]} {i+1}', n, f'<g fill="{c}">{b}</g><circle cx="360" cy="360" r="118" fill="{k}"/>' + eye(360, 360, 84))
for i in range(20):   # windows and arches: frames with a hole
    n, c, k = two(i + 4); t = i % 10; H = 'fill-rule="evenodd"'
    o = ['M60 700V320A300 300 0 0 1 660 320V700Z', 'M360 20A340 340 0 1 0 360.1 20Z', 'M40 40H680V680H40Z', 'M360 20L700 360L360 700L20 360Z', 'M200 20H520A180 180 0 0 1 700 200V520A180 180 0 0 1 520 700H200A180 180 0 0 1 20 520V200A180 180 0 0 1 200 20Z', smooth([pt(j / 24 * math.tau, 342 if j % 2 else 300) for j in range(24)]), P([pt(j / 8 * math.tau + math.pi / 8, 350) for j in range(8)]), 'M60 700V380C60 200 300 180 360 20C420 180 660 200 660 380V700Z', smooth([pt(j / 16 * math.tau, 345 if j % 2 else 262) for j in range(16)]), 'M20 160A140 140 0 0 0 160 20H560A140 140 0 0 0 700 160V560A140 140 0 0 0 560 700H160A140 140 0 0 0 20 560Z'][t]
    f = .8 if i < 10 else .62
    import re
    add('Flat frames', f'{["arch", "round", "square", "diamond", "soft square", "ripple", "octagon", "onion arch", "petal", "ticket"][t]} frame {i+1}', n, f'<defs><mask id="m"><rect width="720" height="720" fill="#fff"/><path d="{o}" fill="#000" transform="translate({360*(1-f):.1f} {360*(1-f)+(20 if t in (0,7) else 0):.1f}) scale({f})"/></mask></defs><path d="{o}" fill="{c}" mask="url(#m)"/>' + (f'<path d="{o}" fill="none" stroke="{k}" stroke-width="7" transform="translate({360*.1:.1f} {360*.1+(9 if t in (0,7) else 0):.1f}) scale(.9)"/>' if i >= 10 else ''))
for i in range(20):   # banners for words
    n, c, k = two(i); t = i % 10; d = 'fill="#0d0d0d" opacity=".28"'
    b = [f'<path d="M20 90H200V250H20L80 170Z M700 90H520V250H700L640 170Z" fill="{c}"/><path d="M20 90H200V250H20L80 170Z M700 90H520V250H700L640 170Z" {d}/><rect x="110" y="50" width="500" height="150" fill="{c}"/>',
         f'<path d="M20 60H640L700 140L640 220H20L70 140Z" fill="{c}"/>', f'<rect x="20" y="60" width="680" height="160" rx="80" fill="{c}"/>', f'<path d="M20 90Q190 20 360 90T700 90V230Q530 300 360 230T20 230Z" fill="{c}"/>',
         f'<path d="M50 60H670Q670 90 700 90V190Q670 190 670 220H50Q50 190 20 190V90Q50 90 50 60Z" fill="{c}"/><rect x="66" y="80" width="588" height="120" fill="none" stroke="{k}" stroke-width="5"/>', f'<path d="M150 50H570L700 140L570 230H150L20 140Z" fill="{c}"/>',
         f'<path d="M20 200Q360 20 700 200V80Q360 -100 20 80Z" transform="translate(0 62)" fill="{c}"/>', f'<path d="M20 60H700L660 140L700 220H20L60 140Z" fill="{c}"/>', '<path d="' + P([(20 + j * 20, 62 if j % 2 else 48) for j in range(35)] + [(700 - j * 20, 232 if j % 2 else 218) for j in range(35)]) + f'" fill="{c}"/>',
         f'<rect x="26" y="66" width="680" height="160" fill="{k}"/><rect x="12" y="50" width="680" height="160" fill="{c}"/>'][t]
    add('Flat banners', f'{["ribbon", "flag", "pill", "waving", "ticket", "arrow end", "arc", "swallow tail", "torn edge", "stacked"][t]} banner {i+1}', n, b, 720, 290)
for i in range(24):   # dots, lines and rays
    n, c, k = two(i + 6); t = i % 8; b = ''
    if t == 0: b = ''.join(f'<circle cx="{40+x*40}" cy="{40+y*40}" r="{19*(1-y/17):.1f}"/>' for x in range(17) for y in range(17))
    elif t == 1: b = ''.join(f'<circle cx="{40+x*40}" cy="{40+y*40}" r="{max(0,20*(1-math.hypot(x-8,y-8)/9)):.1f}"/>' for x in range(17) for y in range(17) if math.hypot(x-8, y-8) < 8.8)
    elif t == 2: b = ''.join(f'<path d="{P([(360,360), pt(j/24*math.tau,350), pt((j+.5)/24*math.tau,350)])}"/>' for j in range(24))
    elif t == 3: b = ''.join(f'<rect x="{40+x*80}" y="{40+y*80}" width="80" height="80"/>' for x in range(8) for y in range(8) if (x + y) % 2 == 0)
    elif t == 4: b = ''.join(f'<circle cx="360" cy="360" r="{r}" fill="none" stroke="{c}" stroke-width="16"/>' for r in range(20, 345, 40))
    elif t == 5: b = ''.join(f'<path d="M30 {60+y*50}Q117 {10+y*50} 204 {60+y*50}T378 {60+y*50}T552 {60+y*50}T690 {60+y*50}" fill="none" stroke="{c}" stroke-width="15" stroke-linecap="round"/>' for y in range(13))
    elif t == 6: b = ''.join(f'<path d="M{60+x*100} {40+y*100}v40m-20 -20h40" stroke="{c}" stroke-width="10" stroke-linecap="round"/>' for x in range(7) for y in range(7))
    else: b = f'<g fill="none" stroke="{c}" stroke-width="7">' + ''.join(f'<path d="M{40+j*64} 40V680M40 {40+j*64}H680"/>' for j in range(11)) + '</g>'
    add('Dots, lines and rays', f'{["fading dots", "round dots", "rays", "checkers", "rings", "waves", "plus signs", "grid"][t]} {i+1}', n, f'<g fill="{c}">{b}</g>')
for i in range(24):   # plain shapes, and city ones
    n, c, k = two(i + 8); t = i % 12
    b = [fill(P([pt(-math.pi/2 + j/3*math.tau, 340, 360, 420) for j in range(3)]), c), f'<path d="M20 540A340 340 0 0 1 700 540Z" fill="{c}"/>', fill('M360 640C-120 330 130 -30 360 200C590 -30 840 330 360 640Z', c), fill(P([pt(-math.pi/2 + j/10*math.tau, 345 if j % 2 == 0 else 150) for j in range(10)]), c),
         fill('M430 40A330 330 0 1 0 690 460A270 270 0 0 1 430 40Z', c), fill('M190 560A150 150 0 0 1 190 260A190 190 0 0 1 540 220A170 170 0 0 1 540 560Z', c), fill('M420 20L150 400H330L280 700L580 290H390Z', c), fill('M250 40H470V250H680V470H470V680H250V470H40V250H250Z', c),
         f'<g fill="{c}"><path d="M20 690V430H110V300H190V430H230V180H270V110L300 40L330 110V180H370V390H430V240H540V390H570V330H640V480H700V690Z"/></g>' + ''.join(f'<rect x="{x}" y="{y}" width="20" height="26" fill="{k}"/>' for x, y in [(130, 330), (150, 380), (260, 220), (320, 260), (260, 320), (455, 280), (500, 320), (455, 380), (590, 380), (50, 480), (300, 440), (500, 480)]),
         f'<g fill="{c}"><path d="M230 250H490V520H230Z"/><path d="M200 255L360 90L520 255Z"/></g><g stroke="{c}" stroke-width="20"><path d="M255 520V690M465 520V690M250 610L470 690M470 610L250 690" fill="none"/></g><g stroke="{k}" stroke-width="8"><path d="M230 330H490M230 440H490"/></g>',
         f'<g fill="none" stroke="{c}" stroke-width="16"><path d="M20 560H700M20 600H700"/><path d="M190 150V640M530 150V640" stroke-width="44"/><path d="M20 520Q110 420 190 180Q360 600 530 180Q610 420 700 520"/>' + ''.join(f'<path d="M{x} {180+420*(1-((x-360)/170)**2)*.74+10:.0f}V560" stroke-width="6"/>' for x in range(220, 520, 28)) + '</g>',
         f'<circle cx="360" cy="360" r="335" fill="{c}"/>' + eye(360, 360, 220)][t]
    add('Plain shapes', f'{["triangle", "half circle", "heart", "star", "moon", "cloud", "bolt", "cross", "skyline", "water tower", "bridge", "eye dot"][t]} {i+1}', n, b)
out = []
for g, name, svg in items:
    im = Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=svg, width=900)))).convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); f = 'shape-' + ''.join(ch if ch.isalnum() else '-' for ch in name.lower()) + '.webp'
    im.thumbnail((760, 760), Image.LANCZOS); im.save(f'{OUT}/{f}', quality=90, method=5); out.append(dict(name=name, file=f, w=im.width, h=im.height, group=g))
assert len({o['name'] for o in out}) == len(out) and len({o['file'] for o in out}) == len(out)
json.dump(out, open(f'{OUT}/shapes.json', 'w')); print(len(out))
