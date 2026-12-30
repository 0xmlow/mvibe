// MEMORIES renderer engine, expansion pack 4: PLACE, MAP AND JOURNEY.
//
// Every direction here draws the fact that a memory happened somewhere.
// None of it is a survey. There are no tiles and no shapefiles: the coastlines,
// the terrain, the streets and the transit lines are all grown from the event
// seed. The coordinates are the true part, and they are only ever printed as
// coordinates when the event actually carries them. Everything else is a
// diagram of a place, drawn honestly as a diagram.
//
// The house pattern in this pack: the EVENT owns the place, the TOKEN owns the
// journey. Two tokens from one event stand on the same ground and arrive by
// different roads.
import {txt, wrap, fit, perfRow, barcode, ringText, GLYPHS, GLYPHKEYS, dataBand,
        pad3, ri, pick, clamp, RNG, hashStr, esc, bloom, lumFn, photoImage} from './core.js';
import {mix, shade, luma, readable, hourOf, daylight, hhmm, pad2, hasGeo, geoOf,
        coordLabel, dms, mercator, ortho, graticule, landmass, rangeRings,
        starfield, iso, box3d, persp, groundShadow, noise2d, contours,
        linGrad, radGrad, uid, hoverable} from './helpers2.js';

// ---------------------------------------------------------------- utilities
/// Event-owned randomness. Same for every token of one memory: the ground.
const ER = (c, t) => RNG(hashStr('p4e:' + String(c.seed) + ':' + (t || 'g')));
/// Token-owned randomness. The route, the marker, the fold, the crease.
const TR = (c, t) => RNG(hashStr('p4t:' + String(c.seed) + ':' + String(c.token) + ':' + (t || 'g')));
/// A noise seed that belongs to the event.
const NS = (c, t) => hashStr('p4n:' + String(c.seed) + ':' + (t || 'n')) >>> 0;
const up = (s) => String(s == null ? '' : s).toUpperCase();
const f1 = (n) => (Number.isFinite(n) ? n : 0).toFixed(1);
const TAU = Math.PI * 2;

/// The bearing this token took to get there. Deterministic, 0 to 359.
const bearingOf = (c) => hashStr('p4b:' + String(c.seed) + ':' + String(c.token)) % 360;

/// Where the event sits on a local sheet. Derived from the coordinates and
/// wrapped, so a sheet is a neighbourhood rather than the whole world. Two
/// events a street apart land a hair apart on their sheets.
function sheetPos(g, x, y, w, h) {
  const u = (((g.lon + 180) / 360) * 11) % 1;
  const v = (((90 - g.lat) / 180) * 7) % 1;
  return [x + (0.14 + 0.72 * u) * w, y + (0.14 + 0.72 * v) * h];
}

/// The standard place footer. The coordinate line is printed only when the
/// event really carries coordinates, otherwise the date and place stand in.
function placeFoot(c, ink, y, accent) {
  const nm = up(c.name || 'EVENT');
  const g = geoOf(c);
  const line2 = g.real
    ? coordLabel(g)
    : [c.date, c.place].filter(Boolean).map(up).join('  ·  ');
  return txt(28, y, nm, { f: ink, fam: 's', w: 700, s: fit(nm, 320, 0.6, 26) })
    + txt(28, y + 21, line2 || 'POSITION NOT RECORDED', { f: ink, s: 9, ls: 3, op: 0.68 })
    + txt(484, y + 9, 'NO ' + pad3(c.token), { f: accent || ink, s: 13, ls: 1, an: 'end', w: 700 });
}

/// A short place caption for tight layouts.
function placeTag(c) {
  const g = geoOf(c);
  return g.real ? coordLabel(g) : (up(c.place) || up(c.date) || 'UNPLACED');
}

/// The one point on the sheet that is not decoration.
function markX(x, y, col, r) {
  const R = r || 13;
  return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${R}" fill="none" stroke="${col}" stroke-width="2"/>`
    + `<circle cx="${f1(x)}" cy="${f1(y)}" r="2.6" fill="${col}"/>`
    + `<path d="M${f1(x - R - 8)} ${f1(y)}h${f1(R * 2 + 16)}M${f1(x)} ${f1(y - R - 8)}v${f1(R * 2 + 16)}" stroke="${col}" stroke-width="1" opacity="0.7"/>`;
}

/// A map pin standing on its point.
function pinMark(x, y, s, col, hole) {
  const w = s * 0.62;
  return `<path d="M${f1(x)} ${f1(y)}C${f1(x - w)} ${f1(y - s * 0.55)} ${f1(x - w)} ${f1(y - s)} ${f1(x)} ${f1(y - s)}C${f1(x + w)} ${f1(y - s)} ${f1(x + w)} ${f1(y - s * 0.55)} ${f1(x)} ${f1(y)}Z" fill="${col}"/>`
    + `<circle cx="${f1(x)}" cy="${f1(y - s * 0.66)}" r="${f1(s * 0.2)}" fill="${hole}"/>`;
}

/// A wandering polyline between two points. Used for roads, rivers and routes.
function wander(rng, x0, y0, x1, y1, n, jit) {
  const steps = Math.max(2, n | 0);
  let d = 'M' + f1(x0) + ' ' + f1(y0);
  const dx = x1 - x0, dy = y1 - y0;
  const nx = -dy, ny = dx;
  const len = Math.hypot(nx, ny) || 1;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const bulge = Math.sin(t * Math.PI) * (rng() - 0.5) * 2 * jit;
    d += 'L' + f1(x0 + dx * t + (nx / len) * bulge) + ' ' + f1(y0 + dy * t + (ny / len) * bulge);
  }
  return d;
}

/// A fractal height field. The venue pulls the ground up, so contour lines
/// crowd around the place the memory happened.
function heightField(c, peak) {
  const n1 = noise2d(NS(c, 'h1')), n2 = noise2d(NS(c, 'h2'));
  const r = ER(c, 'hv');
  const vx = 0.28 + r() * 0.44, vy = 0.26 + r() * 0.44;
  const pk = peak == null ? 0.5 : peak;
  return {
    vx, vy,
    h(u, v) {
      let a = n1(u * 3.1 + 2, v * 3.1 + 5) * 0.6
        + n2(u * 7.3 + 11, v * 7.3 + 7) * 0.27
        + n1(u * 14.9 + 31, v * 14.9 + 3) * 0.13;
      const d2 = (u - vx) * (u - vx) + (v - vy) * (v - vy);
      a += pk * Math.exp(-d2 / 0.05);
      return clamp(a, 0, 1.8);
    },
  };
}

/// A paper sheet with a hairline border, the ground most of these sit on.
function sheet(x, y, w, h, fill, stroke) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
    + `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" fill="none" stroke="${stroke}" stroke-width="1" opacity="0.5"/>`;
}

/// Fill a rectangle with a quantised field, one path per band, merging
/// neighbouring cells of the same band into a single run. Smooth ground costs
/// a few hundred rectangles instead of a few thousand.
function bandFill(x0, y0, w, h, cols, rows, fn, ramp) {
  const n = ramp.length;
  if (!n) return '';
  const cw = w / cols, ch = h / rows;
  const d = new Array(n).fill('');
  for (let j = 0; j < rows; j++) {
    let i = 0;
    while (i < cols) {
      const b = clamp(Math.floor(fn((i + 0.5) / cols, (j + 0.5) / rows) * n), 0, n - 1);
      let k = i + 1;
      while (k < cols && clamp(Math.floor(fn((k + 0.5) / cols, (j + 0.5) / rows) * n), 0, n - 1) === b) k++;
      const x = x0 + i * cw, y = y0 + j * ch, ww = (k - i) * cw;
      d[b] += 'M' + f1(x) + ' ' + f1(y) + 'h' + f1(ww) + 'v' + f1(ch + 0.4) + 'h-' + f1(ww) + 'Z';
      i = k;
    }
  }
  return d.map((s, i) => (s ? `<path d="${s}" fill="${ramp[i]}"/>` : '')).join('');
}

/// A ramp of `n` colours from a to b, for banding a field.
const ramp = (a, b, n) => {
  const out = [];
  for (let i = 0; i < n; i++) out.push(mix(a, b, n < 2 ? 0 : i / (n - 1)));
  return out;
};

/// A closed contour around the venue, found by walking outward along rays until
/// the ground drops below a level. contours() gives segments; this gives a
/// polygon, which is what a stacked model or a filled band needs.
function isoBlob(H, lvl, cx, cy, rx, ry, steps) {
  const n = steps || 36;
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU;
    let rr = 0.02;
    for (let k = 1; k <= 26; k++) {
      const t = k / 26;
      if (H.h(H.vx + Math.cos(a) * t * 0.52, H.vy + Math.sin(a) * t * 0.52) < lvl) break;
      rr = t;
    }
    d += (i ? 'L' : 'M') + f1(cx + Math.cos(a) * rr * rx) + ' ' + f1(cy + Math.sin(a) * rr * ry);
  }
  return d + 'Z';
}

/// Invented station names. Not real places: a diagram needs labels, and
/// borrowing real ones would be a lie about where this happened.
const STOPA = ['ALDER','BRIAR','CANAL','DOVER','ELM','FENN','GORSE','HALLOW','IRON','JUNIPER','KILN','LARCH','MARSH','NORTH','OAK','PARADE','QUARRY','ROPE','SALT','TANNER','UPPER','VESTRY','WHARF','YARD'];
const STOPB = ['GATE','CROSS','BRIDGE','GREEN','FIELDS','WALK','ROW','END','HILL','QUAY','SQUARE','LANE','REACH','MOOR'];
const stopName = (rng) => STOPA[Math.floor(rng() * STOPA.length)] + ' ' + STOPB[Math.floor(rng() * STOPB.length)];

/// An octilinear line: every leg runs at a multiple of 45 degrees, the way a
/// diagram does once it stops pretending to be a map.
function octiLine(rng, x, y, legs, step) {
  const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  let di = Math.floor(rng() * 8);
  const pts = [[x, y]];
  for (let i = 0; i < legs; i++) {
    if (rng() < 0.62) di = (di + (rng() < 0.5 ? 1 : 7)) % 8;
    const L = step * (1 + Math.floor(rng() * 3));
    const d = dirs[di];
    x = clamp(x + d[0] * L, 46, 466);
    y = clamp(y + d[1] * L, 78, 396);
    pts.push([x, y]);
  }
  return pts;
}
const ptsPath = (pts) => pts.map((q, i) => (i ? 'L' : 'M') + f1(q[0]) + ' ' + f1(q[1])).join('');

/// Great circle interpolation on the sphere: the shortest way there, which on
/// a flat map is never a straight line.
function greatCircle(lat1, lon1, lat2, lon2, n) {
  const R = Math.PI / 180;
  const p1 = lat1 * R, l1 = lon1 * R, p2 = lat2 * R, l2 = lon2 * R;
  const hs = (x) => Math.sin(x / 2) * Math.sin(x / 2);
  const d = 2 * Math.asin(clamp(Math.sqrt(hs(p1 - p2) + Math.cos(p1) * Math.cos(p2) * hs(l1 - l2)), 0, 1));
  const pts = [];
  const N = Math.max(1, n | 0);
  for (let i = 0; i <= N; i++) {
    const f = i / N;
    if (!(Math.abs(Math.sin(d)) > 1e-9)) { pts.push([lat1, lon1]); continue; }
    const A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
    const x = A * Math.cos(p1) * Math.cos(l1) + B * Math.cos(p2) * Math.cos(l2);
    const y = A * Math.cos(p1) * Math.sin(l1) + B * Math.cos(p2) * Math.sin(l2);
    const z = A * Math.sin(p1) + B * Math.sin(p2);
    pts.push([Math.atan2(z, Math.hypot(x, y)) / R, Math.atan2(y, x) / R]);
  }
  return pts;
}

/// The initial bearing from one point to another, in whole degrees.
function initBearing(lat1, lon1, lat2, lon2) {
  const R = Math.PI / 180;
  const p1 = lat1 * R, p2 = lat2 * R, dl = (lon2 - lon1) * R;
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return Math.round((Math.atan2(y, x) / R + 360)) % 360;
}

/// Great circle distance in whole kilometres.
function gcKm(lat1, lon1, lat2, lon2) {
  const R = Math.PI / 180;
  const p1 = lat1 * R, p2 = lat2 * R;
  const hs = (x) => Math.sin(x / 2) * Math.sin(x / 2);
  const a = hs(p2 - p1) + Math.cos(p1) * Math.cos(p2) * hs((lon2 - lon1) * R);
  return Math.round(12742 * Math.asin(clamp(Math.sqrt(a), 0, 1)));
}

/// A seeded point of departure. Where the journey started is not recorded
/// anywhere, so it is invented from the seed and labelled as invented.
function originOf(c) {
  const r = ER(c, 'orig');
  return { lat: (r() - 0.5) * 120, lon: (r() - 0.5) * 340 };
}

const COMPASS16 = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];

/// Solar declination for the event date, parsed by hand so no Date object and
/// no ambient clock is ever involved. Unparsable dates sit at the equinox.
function declOf(c) {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(c.date || ''));
  if (!m) return 0;
  const mo = clamp(parseInt(m[2], 10) || 1, 1, 12), da = clamp(parseInt(m[3], 10) || 1, 1, 31);
  const cum = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  return -23.44 * Math.cos((TAU * (cum[mo - 1] + da + 10)) / 365);
}

/// Where the sun stood over the earth at the hour this memory was kept.
function subSolar(c) {
  return { lat: declOf(c), lon: 180 - hourOf(c) * 15 };
}

const v3 = {
  unit(lat, lon) { const R = Math.PI / 180, p = lat * R, l = lon * R;
    return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)]; },
  dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; },
};

/// The view basis for an orthographic globe centred on lat0, lon0: screen
/// right, screen up, and the direction straight at the viewer.
function viewBasis(lat0, lon0) {
  const R = Math.PI / 180, p0 = lat0 * R, l0 = lon0 * R;
  return {
    X: [-Math.sin(l0), Math.cos(l0), 0],
    Y: [-Math.sin(p0) * Math.cos(l0), -Math.sin(p0) * Math.sin(l0), Math.cos(p0)],
    C: [Math.cos(p0) * Math.cos(l0), Math.cos(p0) * Math.sin(l0), Math.sin(p0)],
  };
}

/// Tick marks along a map neatline, the way a plate is registered.
function neatTicks(x, y, w, h, n, col) {
  let s = '';
  const N = Math.max(2, n | 0);
  for (let i = 1; i < N; i++) {
    const px = x + (w * i) / N, py = y + (h * i) / N;
    s += `<path d="M${f1(px)} ${y}v7M${f1(px)} ${y + h}v-7" stroke="${col}" stroke-width="1" opacity="0.55"/>`;
    s += `<path d="M${x} ${f1(py)}h7M${x + w} ${f1(py)}h-7" stroke="${col}" stroke-width="1" opacity="0.55"/>`;
  }
  return s;
}

export const DIRECTIONS_PACK4 = [
// ============================== CARTOGRAPHY ==============================
{id:'folded_map',name:'Folded Map',fam:'CARTOGRAPHY',tier:1,
 note:'the creases fall where this token folded it',
 params:[{k:'cols',l:'Fold columns',t:'range',min:2,max:5,d:4},
         {k:'roads',l:'Road density',t:'range',min:0,max:10,d:6},
         {k:'water',l:'Water tint',t:'toggle',d:true}],
 // Event owns the coast and the point. Token owns the fold pitch and the wear.
 render(p,c){const g=geoOf(c),er=ER(c,'fold'),tr=TR(c,'fold');const out=[];
  const x0=26,y0=58,w=460,h=344;
  const sea=p.water?mix(c.bg,c.accent,0.14):shade(c.bg,-0.04);
  out.push(sheet(x0,y0,w,h,sea,c.ink));
  out.push(`<path d="${landmass(er,x0+w*0.44,y0+h*0.5,150,5)}" fill="${mix(c.bg,c.ink,0.14)}" stroke="${c.ink}" stroke-width="1.4" opacity="0.95"/>`);
  out.push(`<path d="${landmass(er,x0+w*0.86,y0+h*0.24,58,4)}" fill="${mix(c.bg,c.ink,0.14)}" stroke="${c.ink}" stroke-width="1.2" opacity="0.9"/>`);
  const [mx,my]=sheetPos(g,x0,y0,w,h);
  const nr=Math.round(clamp(p.roads,0,10));
  for(let i=0;i<nr;i++){const a=er()*TAU,L=90+er()*220;
   out.push(`<path d="${wander(er,mx,my,mx+Math.cos(a)*L,my+Math.sin(a)*L*0.7,7,18)}" fill="none" stroke="${c.ink}" stroke-width="${i%3===0?1.8:1}" opacity="${i%3===0?0.6:0.35}"/>`);}
  out.push(markX(mx,my,c.accent,12));
  const cols=Math.max(2,Math.round(p.cols)),rows=2;
  const off=(tr()-0.5)*10;
  for(let i=1;i<cols;i++){const fx=x0+(w*i)/cols+off*0.4;
   out.push(`<rect x="${f1(fx-3)}" y="${y0}" width="3" height="${h}" fill="#000" opacity="0.16"/>`);
   out.push(`<rect x="${f1(fx)}" y="${y0}" width="3" height="${h}" fill="#fff" opacity="0.20"/>`);}
  for(let j=1;j<=rows;j++){const fy=y0+(h*j)/(rows+1)+off*0.3;
   out.push(`<rect x="${x0}" y="${f1(fy-3)}" width="${w}" height="3" fill="#000" opacity="0.14"/>`);
   out.push(`<rect x="${x0}" y="${f1(fy)}" width="${w}" height="3" fill="#fff" opacity="0.18"/>`);}
  for(let i=0;i<26;i++){const wx=x0+tr()*w,wy=y0+tr()*h;
   out.push(`<circle cx="${f1(wx)}" cy="${f1(wy)}" r="${f1(0.6+tr()*1.6)}" fill="${c.bg}" opacity="${(0.2+tr()*0.3).toFixed(2)}"/>`);}
  out.push(txt(x0+8,y0-12,'SHEET '+pad3(c.token)+'  ·  FOLDED '+cols+' WAYS',{f:c.ink,s:9,ls:3,op:0.6}));
  out.push(placeFoot(c,c.ink,442,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'atlas_plate',name:'Atlas Plate',fam:'CARTOGRAPHY',tier:1,
 note:'a page torn from an atlas of one evening',
 params:[{k:'grat',l:'Graticule step',t:'range',min:4,max:12,d:6},
         {k:'index',l:'Index letters',t:'toggle',d:true},
         {k:'plate',l:'Plate label',t:'text',d:'PLATE'}],
 // Event owns the land. Token is the plate number and shifts the frame.
 render(p,c){const g=geoOf(c),er=ER(c,'atlas'),tr=TR(c,'atlas');const out=[];
  const x0=52,y0=54,w=408,h=352;
  out.push(sheet(x0,y0,w,h,shade(c.bg,luma(c.bg)>0.5?-0.05:0.06),c.ink));
  const step=Math.max(4,Math.round(p.grat));
  for(let i=1;i<step;i++){const gx=x0+(w*i)/step,gy=y0+(h*i)/step;
   out.push(`<line x1="${f1(gx)}" y1="${y0}" x2="${f1(gx)}" y2="${y0+h}" stroke="${c.ink}" stroke-width="0.6" opacity="0.28"/>`);
   if(gy<y0+h)out.push(`<line x1="${x0}" y1="${f1(gy)}" x2="${x0+w}" y2="${f1(gy)}" stroke="${c.ink}" stroke-width="0.6" opacity="0.28"/>`);}
  const shift=(tr()-0.5)*40;
  out.push(`<path d="${landmass(er,x0+w*0.5+shift,y0+h*0.52,148,6)}" fill="${mix(c.bg,c.ink,0.2)}" stroke="${c.ink}" stroke-width="1.6"/>`);
  out.push(`<path d="${landmass(er,x0+w*0.18+shift,y0+h*0.8,46,3)}" fill="${mix(c.bg,c.ink,0.2)}" stroke="${c.ink}" stroke-width="1.2"/>`);
  const [mx,my]=sheetPos(g,x0+30,y0+30,w-60,h-60);
  out.push(pinMark(mx,my,26,c.accent,c.bg));
  const nm=up(c.name||'EVENT');
  out.push(txt(mx+12,my-26,nm.slice(0,18),{f:c.ink,s:10,ls:2,w:700}));
  if(p.index){for(let i=0;i<8;i++){
   out.push(txt(x0+(w*(i+0.5))/8,y0-8,String.fromCharCode(65+i),{f:c.ink,s:9,ls:1,an:'middle',op:0.6}));
   out.push(txt(x0-12,y0+(h*(i+0.5))/8+3,String(i+1),{f:c.ink,s:9,an:'middle',op:0.6}));}}
  out.push(neatTicks(x0,y0,w,h,step,c.ink));
  out.push(txt(x0,y0-26,up(p.plate||'PLATE')+' '+pad3(c.token),{f:c.accent,s:12,ls:4,w:700}));
  out.push(txt(x0+w,y0-26,'SCALE NOT TO SCALE',{f:c.ink,s:9,ls:3,an:'end',op:0.5}));
  out.push(placeFoot(c,c.ink,444,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'map_key',name:'Map Key',fam:'CARTOGRAPHY',tier:1,
 note:'the legend without the map, every symbol a fact',
 params:[{k:'sym',l:'Symbol set',t:'select',o:['engraved','plain'],d:'engraved'},
         {k:'rule',l:'Rules between rows',t:'toggle',d:true}],
 // The rows are the event. The lit row belongs to the token.
 render(p,c){const g=geoOf(c);const out=[];
  out.push(sheet(34,44,444,412,shade(c.bg,luma(c.bg)>0.5?-0.03:0.05),c.ink));
  out.push(txt(56,84,'KEY',{f:c.ink,fam:'s',s:34,w:700}));
  out.push(txt(456,84,pad3(c.token),{f:c.accent,s:22,w:700,an:'end'}));
  out.push(`<line x1="56" y1="98" x2="456" y2="98" stroke="${c.ink}" stroke-width="1.6"/>`);
  const rows=[
    ['point',up(c.name||'THE EVENT').slice(0,26)],
    ['coord',g.real?coordLabel(g):'POSITION NOT RECORDED'],
    ['date',up(c.date)||'DATE NOT RECORDED'],
    ['place',up(c.place)||'PLACE NOT NAMED'],
    ['route','ARRIVAL BEARING '+pad3(bearingOf(c))+'°'],
    ['ring','KEPT AT '+hhmm(c)+' UTC'],
    ['hatch',(c.claims||0)+' OF '+(c.total||'MANY')+' KEPT'],
    ['star','TOKEN '+pad3(c.token)],
  ];
  const lit=c.token%rows.length;
  rows.forEach((row,i)=>{const y=132+i*40;const on=i===lit;const col=on?c.accent:c.ink;
   const sx=76,eng=p.sym==='engraved';
   if(row[0]==='point')out.push(`<circle cx="${sx}" cy="${y}" r="7" fill="none" stroke="${col}" stroke-width="2"/><circle cx="${sx}" cy="${y}" r="2.4" fill="${col}"/>`);
   else if(row[0]==='coord')out.push(`<path d="M${sx-10} ${y}h20M${sx} ${y-10}v20" stroke="${col}" stroke-width="1.6"/>`);
   else if(row[0]==='date')out.push(`<rect x="${sx-9}" y="${y-9}" width="18" height="18" fill="none" stroke="${col}" stroke-width="1.6"/><line x1="${sx-9}" y1="${y-3}" x2="${sx+9}" y2="${y-3}" stroke="${col}" stroke-width="1.6"/>`);
   else if(row[0]==='place')out.push(pinMark(sx,y+9,20,col,c.bg));
   else if(row[0]==='route')out.push(`<path d="M${sx-11} ${y+6}q7 -16 11 -6t11 -6" fill="none" stroke="${col}" stroke-width="2"/>`);
   else if(row[0]==='ring')out.push(`<circle cx="${sx}" cy="${y}" r="9" fill="none" stroke="${col}" stroke-width="1.6"/><path d="M${sx} ${y-6}v6h5" stroke="${col}" stroke-width="1.6" fill="none"/>`);
   else if(row[0]==='hatch'){let s='';for(let k=0;k<5;k++)s+=`<line x1="${sx-10+k*5}" y1="${y+8}" x2="${sx-4+k*5}" y2="${y-8}" stroke="${col}" stroke-width="1.4"/>`;out.push(s);}
   else out.push(GLYPHS.star(sx-10,y-10,20,col));
   if(eng)out.push(`<circle cx="${sx}" cy="${y}" r="17" fill="none" stroke="${col}" stroke-width="0.7" opacity="${on?0.5:0.22}"/>`);
   out.push(txt(112,y+5,row[1],{f:col,s:on?13:12,ls:1.4,w:on?700:400,op:on?1:0.8}));
   if(p.rule&&i<rows.length-1)out.push(`<line x1="56" y1="${y+20}" x2="456" y2="${y+20}" stroke="${c.ink}" stroke-width="0.5" opacity="0.3"/>`);});
  out.push(txt(256,472,'A LEGEND IS A PROMISE ABOUT WHAT THE MARKS MEAN',{f:c.ink,s:9,ls:3,an:'middle',op:0.5}));
  return wrap(out.join(''),c.bg);}},

{id:'survey_plat',name:'Survey Plat',fam:'CARTOGRAPHY',tier:1,
 note:'the ground cut into parcels, one of them yours',
 params:[{k:'cuts',l:'Parcel cuts',t:'range',min:3,max:8,d:5},
         {k:'bear',l:'Bearing calls',t:'toggle',d:true}],
 // The subdivision is the event. Which parcel is claimed is the token.
 render(p,c){const er=ER(c,'plat');const out=[];
  const x0=42,y0=64,w=428,h=330;
  out.push(sheet(x0,y0,w,h,shade(c.bg,luma(c.bg)>0.5?-0.03:0.05),c.ink));
  let rects=[[x0,y0,w,h]];
  const cuts=Math.round(clamp(p.cuts,3,8));
  for(let k=0;k<cuts;k++){
   const next=[];
   for(const R of rects){
     if(R[2]<70||R[3]<64||er()<0.24){next.push(R);continue;}
     if(R[2]>R[3]){const t=0.34+er()*0.32,cw=R[2]*t;next.push([R[0],R[1],cw,R[3]],[R[0]+cw,R[1],R[2]-cw,R[3]]);}
     else{const t=0.34+er()*0.32,chh=R[3]*t;next.push([R[0],R[1],R[2],chh],[R[0],R[1]+chh,R[2],R[3]-chh]);}
   }
   rects=next;
   if(rects.length>34)break;
  }
  const mine=rects.length?c.token%rects.length:0;
  rects.forEach((R,i)=>{const on=i===mine;
   out.push(`<rect x="${f1(R[0]+1)}" y="${f1(R[1]+1)}" width="${f1(R[2]-2)}" height="${f1(R[3]-2)}" fill="${on?c.accent:'none'}" fill-opacity="${on?0.22:0}" stroke="${on?c.accent:c.ink}" stroke-width="${on?2.4:1}" opacity="${on?1:0.6}"/>`);
   if(R[2]>54&&R[3]>34)out.push(txt(R[0]+7,R[1]+16,'LOT '+pad2(i+1),{f:on?c.accent:c.ink,s:9,ls:1,op:on?1:0.55,w:on?700:400}));
   if(p.bear&&R[2]>92&&R[3]>62)out.push(txt(R[0]+7,R[1]+30,'N'+pad2((i*17+11)%90)+'°E '+(40+((i*23)%90))+'FT',{f:c.ink,s:7,ls:0.5,op:0.4}));});
  const R=rects[mine]||[x0,y0,w,h];
  out.push(markX(R[0]+R[2]/2,R[1]+R[3]/2,c.accent,9));
  out.push(txt(x0,y0-14,'PLAT OF SURVEY  ·  '+placeTag(c),{f:c.ink,s:9,ls:3,op:0.62}));
  out.push(txt(x0+w,y0-14,'PARCEL '+pad3(c.token),{f:c.accent,s:10,ls:2,an:'end',w:700}));
  out.push(placeFoot(c,c.ink,438,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'inset_zoom',name:'Inset Detail',fam:'CARTOGRAPHY',tier:2,
 note:'the enlargement holds the photo when there is one, streets when there is not',
 params:[{k:'zoom',l:'Inset zoom',t:'range',min:2,max:8,d:4},
         {k:'corner',l:'Inset corner',t:'select',o:['auto','top left','top right','bottom left','bottom right'],d:'auto'}],
 // The wide sheet is the event. The zoom factor and corner ride on the token.
 render(p,c){const g=geoOf(c);const out=[];
  const x0=28,y0=54,w=456,h=348;
  out.push(sheet(x0,y0,w,h,mix(c.bg,c.accent,0.1),c.ink));
  out.push(`<path d="${landmass(ER(c,'inset'),x0+w*0.42,y0+h*0.54,140,5)}" fill="${mix(c.bg,c.ink,0.16)}" stroke="${c.ink}" stroke-width="1.3"/>`);
  const [mx,my]=sheetPos(g,x0,y0,w,h);
  const z=clamp(Math.round(p.zoom),2,8);
  const bw=110,bh=84;
  const bx=clamp(mx-bw/2,x0+6,x0+w-bw-6),by=clamp(my-bh/2,y0+6,y0+h-bh-6);
  out.push(`<rect x="${f1(bx)}" y="${f1(by)}" width="${bw}" height="${bh}" fill="none" stroke="${c.accent}" stroke-width="2"/>`);
  const corners=['top left','top right','bottom left','bottom right'];
  const cor=p.corner==='auto'?corners[c.token%4]:String(p.corner);
  const iw=186,ih=146;
  const ix=cor.indexOf('left')>=0?x0+14:x0+w-iw-14;
  const iy=cor.indexOf('top')>=0?y0+14:y0+h-ih-14;
  out.push(`<path d="M${f1(bx)} ${f1(by)}L${f1(ix)} ${f1(iy)}M${f1(bx+bw)} ${f1(by+bh)}L${f1(ix+iw)} ${f1(iy+ih)}" stroke="${c.accent}" stroke-width="0.9" opacity="0.55" stroke-dasharray="3 4"/>`);
  out.push(`<rect x="${f1(ix)}" y="${f1(iy)}" width="${iw}" height="${ih}" fill="${c.bg}" stroke="${c.accent}" stroke-width="2"/>`);
  if(c.photo){const cid=uid(c,'inph');
   out.push(`<clipPath id="${cid}"><rect x="${f1(ix)}" y="${f1(iy)}" width="${iw}" height="${ih}"/></clipPath>`);
   out.push(photoImage(c,ix,iy,iw,ih,` clip-path="url(#${cid})"`));
   out.push(`<rect x="${f1(ix)}" y="${f1(iy)}" width="${iw}" height="${ih}" fill="${c.accent}" opacity="0.14"/>`);
  }else{
   const sr=ER(c,'instreets');
   out.push(`<g transform="translate(${f1(ix)} ${f1(iy)})">`);
   for(let i=0;i<12;i++){const a=sr()*TAU;
    out.push(`<path d="${wander(sr,iw/2,ih/2,iw/2+Math.cos(a)*iw*z*0.14,ih/2+Math.sin(a)*ih*z*0.14,6,7)}" fill="none" stroke="${c.ink}" stroke-width="${i<3?2:1}" opacity="${i<3?0.7:0.34}"/>`);}
   out.push('</g>');}
  out.push(`<rect x="${f1(ix-2)}" y="${f1(iy-2)}" width="${iw+4}" height="${ih+4}" fill="none" stroke="${c.bg}" stroke-width="4"/>`);
  out.push(`<rect x="${f1(ix)}" y="${f1(iy)}" width="${iw}" height="${ih}" fill="none" stroke="${c.accent}" stroke-width="2"/>`);
  out.push(markX(ix+iw/2,iy+ih/2,c.accent,10));
  out.push(txt(ix+6,iy-6,'DETAIL  ×'+z,{f:c.accent,s:9,ls:2,w:700}));
  out.push(txt(x0,y0-12,'GENERAL SHEET  ·  '+placeTag(c),{f:c.ink,s:9,ls:3,op:0.6}));
  out.push(placeFoot(c,c.ink,442,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'pictorial_map',name:'Pictorial Map',fam:'CARTOGRAPHY',tier:1,
 note:'the kind of map drawn for visitors, not for surveyors',
 params:[{k:'marks',l:'Landmarks',t:'range',min:4,max:12,d:8},
         {k:'border',l:'Decorated border',t:'toggle',d:true}],
 // The landmarks are the event. Which one is circled is the token.
 render(p,c){const er=ER(c,'pict');const out=[];
  const x0=34,y0=56,w=444,h=336;
  out.push(sheet(x0,y0,w,h,mix(c.bg,c.accent,0.09),c.ink));
  out.push(`<path d="${landmass(er,x0+w*0.5,y0+h*0.55,158,4)}" fill="${mix(c.bg,c.ink,0.1)}" stroke="${c.ink}" stroke-width="1.5"/>`);
  out.push(`<path d="${landmass(er,x0+w*0.16,y0+h*0.2,58,3)}" fill="${mix(c.bg,c.accent,0.3)}" stroke="${c.ink}" stroke-width="0.9" opacity="0.85"/>`);
  const n=clamp(Math.round(p.marks),4,12);
  const spots=[];
  for(let i=0;i<n;i++)spots.push([x0+40+er()*(w-80),y0+52+er()*(h-104),GLYPHKEYS[Math.floor(er()*GLYPHKEYS.length)]]);
  const mine=c.token%n;
  spots.forEach((s,i)=>{const on=i===mine;const col=on?c.accent:c.ink;
   out.push(`<g opacity="${on?1:0.7}">${GLYPHS[s[2]](s[0]-13,s[1]-13,26,col,c.bg)}</g>`);
   if(on){out.push(`<ellipse cx="${f1(s[0])}" cy="${f1(s[1])}" rx="30" ry="26" fill="none" stroke="${c.accent}" stroke-width="2.6" transform="rotate(-6 ${f1(s[0])} ${f1(s[1])})"/>`);
    out.push(txt(s[0],s[1]+44,up(c.name||'HERE').slice(0,16),{f:c.accent,s:11,ls:1,an:'middle',w:700}));}});
  if(p.border){for(let i=0;i<26;i++){const t=i/26;
   out.push(`<circle cx="${f1(x0+t*w)}" cy="${y0-8}" r="2.2" fill="${c.ink}" opacity="0.4"/>`);
   out.push(`<circle cx="${f1(x0+t*w)}" cy="${y0+h+8}" r="2.2" fill="${c.ink}" opacity="0.4"/>`);}}
  out.push(txt(256,y0-22,'A MAP DRAWN FROM MEMORY, NOT FROM SURVEY',{f:c.ink,s:9,ls:3,an:'middle',op:0.55}));
  out.push(placeFoot(c,c.ink,434,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'misreg_map',name:'Misregistered Map',fam:'CARTOGRAPHY',tier:1,
 note:'three plates, and the press ran a hair out of true',
 params:[{k:'slip',l:'Misregistration',t:'range',min:0,max:12,d:5},
         {k:'plates',l:'Plates',t:'range',min:2,max:3,d:3}],
 // The plates are the event. The slip of the press belongs to the token.
 render(p,c){const tr=TR(c,'reg'),g=geoOf(c);const out=[];
  const x0=30,y0=52,w=452,h=356;
  out.push(sheet(x0,y0,w,h,c.bg,c.ink));
  const inks=[mix(c.bg,c.accent,0.55),mix(c.bg,c.ink,0.5),c.ink];
  const np=clamp(Math.round(p.plates),2,3);
  for(let li=0;li<np;li++){
   const dx=(tr()-0.5)*2*p.slip,dy=(tr()-0.5)*2*p.slip;
   const lr=ER(c,'reg'+li);
   out.push(`<g transform="translate(${f1(dx)} ${f1(dy)})" opacity="0.72" style="mix-blend-mode:multiply">`);
   if(li===0){out.push(`<path d="${landmass(lr,x0+w*0.46,y0+h*0.5,150,5)}" fill="${inks[0]}"/>`);}
   else if(li===1){for(let i=0;i<9;i++){const a=lr()*TAU;
     out.push(`<path d="${wander(lr,x0+w*0.46,y0+h*0.5,x0+w*0.46+Math.cos(a)*230,y0+h*0.5+Math.sin(a)*170,7,16)}" fill="none" stroke="${inks[1]}" stroke-width="2"/>`);}}
   else{for(let i=1;i<7;i++){out.push(`<line x1="${f1(x0+w*i/7)}" y1="${y0}" x2="${f1(x0+w*i/7)}" y2="${y0+h}" stroke="${inks[2]}" stroke-width="0.7" opacity="0.5"/>`);
     out.push(`<line x1="${x0}" y1="${f1(y0+h*i/7)}" x2="${x0+w}" y2="${f1(y0+h*i/7)}" stroke="${inks[2]}" stroke-width="0.7" opacity="0.5"/>`);}}
   out.push('</g>');}
  const [mx,my]=sheetPos(g,x0,y0,w,h);
  out.push(markX(mx,my,c.accent,12));
  const tgt=(tx,ty)=>`<circle cx="${tx}" cy="${ty}" r="7" fill="none" stroke="${c.ink}" stroke-width="1"/><path d="M${tx-11} ${ty}h22M${tx} ${ty-11}v22" stroke="${c.ink}" stroke-width="1"/>`;
  out.push(tgt(x0-14,y0-14)+tgt(x0+w+14,y0-14)+tgt(x0-14,y0+h+14)+tgt(x0+w+14,y0+h+14));
  out.push(txt(256,462,'PLATES '+np+'  ·  SLIP '+Math.round(p.slip)+'  ·  IMPRESSION '+pad3(c.token),{f:c.ink,s:9,ls:3,an:'middle',op:0.6}));
  out.push(txt(256,486,placeTag(c),{f:c.accent,s:10,ls:2,an:'middle'}));
  return wrap(out.join(''),c.bg);}},

{id:'gazetteer',name:'Gazetteer Entry',fam:'CARTOGRAPHY',tier:1,
 note:'an index of places with one line set in the accent',
 params:[{k:'rows',l:'Entries',t:'range',min:10,max:22,d:16},
         {k:'leader',l:'Leader dots',t:'toggle',d:true}],
 // The list is the event. The entry that is yours is the token.
 render(p,c){const er=ER(c,'gaz'),g=geoOf(c);const out=[];
  const SYL=['ALT','BRAN','CAER','DUN','ESK','FEL','GRIM','HOL','ILL','KIRK','LOCH','MOR','NESS','ORM','PEN','QUAY','ROSS','STOW','THWAITE','ULL','VALE','WICK','YARR'];
  const TAIL=['FIELD','GATE','MOOR','POINT','BRIDGE','HEAD','CROSS','MOUTH','HOLM','BANK','FORD','REACH'];
  const n=clamp(Math.round(p.rows),10,22);
  out.push(txt(40,60,'GAZETTEER',{f:c.ink,fam:'s',s:26,w:700}));
  out.push(txt(472,60,pad3(c.token)+' OF '+(c.total||'MANY'),{f:c.accent,s:12,ls:1,an:'end',w:700}));
  out.push(`<line x1="40" y1="72" x2="472" y2="72" stroke="${c.ink}" stroke-width="1.4"/>`);
  const mine=c.token%n;
  for(let i=0;i<n;i++){const y=96+i*(392/n);
   const on=i===mine;
   const nm=on?(up(c.place)||up(c.name)||'THE PLACE ITSELF')
              :SYL[Math.floor(er()*SYL.length)]+(er()<0.5?'':' ')+TAIL[Math.floor(er()*TAIL.length)];
   const pg=on?pad3(c.token):pad3(Math.floor(er()*400)+1);
   const col=on?c.accent:c.ink;
   if(on)out.push(`<rect x="34" y="${f1(y-15)}" width="444" height="21" fill="${c.accent}" opacity="0.12"/>`);
   out.push(txt(40,y,nm.slice(0,24),{f:col,s:on?14:11,ls:1.2,w:on?700:400,op:on?1:0.72}));
   if(p.leader){const lx=Math.min(300,52+nm.slice(0,24).length*(on?8.4:6.8));
    out.push(`<line x1="${f1(lx)}" y1="${f1(y-4)}" x2="446" y2="${f1(y-4)}" stroke="${c.ink}" stroke-width="1.2" opacity="0.3" stroke-dasharray="0.9 6" stroke-linecap="round"/>`);}
   out.push(txt(472,y,pg,{f:col,s:on?13:10,an:'end',w:on?700:400,op:on?1:0.6}));}
  out.push(txt(256,502,g.real?coordLabel(g):'THE PAGE KNOWS THE NAME, NOT THE NUMBER',{f:c.ink,s:9,ls:3,an:'middle',op:0.55}));
  return wrap(out.join(''),c.bg);}},

// ================================ TERRAIN ================================
{id:'topo_contour',name:'Topographic Sheet',fam:'TERRAIN',tier:1,
 note:'the lines crowd where the ground steepens around the venue',
 params:[{k:'levels',l:'Contour levels',t:'range',min:5,max:11,d:8},
         {k:'trail',l:'Draw the trail',t:'toggle',d:true},
         {k:'index',l:'Index contours',t:'toggle',d:true}],
 // The ground is the event. The trail across it belongs to the token.
 render(p,c){const H=heightField(c,0.5),tr=TR(c,'topo');const out=[];
  const x0=32,y0=54,w=448,h=340,cols=34,rows=28;
  out.push(sheet(x0,y0,w,h,shade(c.bg,luma(c.bg)>0.5?-0.03:0.05),c.ink));
  const hf=(i,j)=>H.h(i/cols,j/rows);
  const n=clamp(Math.round(p.levels),5,11);
  const minor=[],major=[];
  for(let i=1;i<=n;i++){const lv=0.18+(i/(n+1))*0.95;(i%3===0?major:minor).push(lv);}
  out.push(contours(hf,x0,y0,w,h,cols,rows,minor,c.ink,0.8,0.45));
  if(p.index)out.push(contours(hf,x0,y0,w,h,cols,rows,major,c.ink,1.9,0.85));
  else out.push(contours(hf,x0,y0,w,h,cols,rows,major,c.ink,0.8,0.45));
  const vx=x0+H.vx*w,vy=y0+H.vy*h;
  if(p.trail){const a=(bearingOf(c)/360)*TAU;
   const sx=clamp(vx-Math.cos(a)*230,x0+8,x0+w-8),sy=clamp(vy-Math.sin(a)*190,y0+8,y0+h-8);
   out.push(`<path d="${wander(tr,sx,sy,vx,vy,9,26)}" fill="none" stroke="${c.accent}" stroke-width="2.4" stroke-dasharray="7 5" stroke-linecap="round"/>`);
   out.push(`<circle cx="${f1(sx)}" cy="${f1(sy)}" r="5" fill="${c.accent}"/>`);
   out.push(txt(sx+10,sy-8,'SET OFF',{f:c.accent,s:8,ls:2,w:700}));}
  out.push(markX(vx,vy,c.accent,11));
  out.push(txt(vx+18,vy+22,'ELEV '+(820+((hashStr('e'+c.seed)%900)))+'M',{f:c.ink,s:9,ls:1,op:0.72,w:700}));
  out.push(txt(x0,y0-12,'CONTOUR INTERVAL 10M  ·  '+placeTag(c),{f:c.ink,s:9,ls:3,op:0.6}));
  out.push(placeFoot(c,c.ink,436,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'hillshade',name:'Shaded Relief',fam:'TERRAIN',tier:1,
 note:'lit from the hour the memory was kept',
 params:[{k:'bands',l:'Shade bands',t:'range',min:5,max:14,d:10},
         {k:'ridge',l:'Ridge lines',t:'toggle',d:true}],
 // Event owns the terrain and the sun. Token owns the survey station on it.
 render(p,c){const H=heightField(c,0.42),day=daylight(hourOf(c)),tr=TR(c,'hs');const out=[];
  const x0=26,y0=48,w=460,h=356;
  const az=(day.angle/180)*Math.PI;
  const lx=Math.cos(az),ly=Math.sin(az);
  const nb=clamp(Math.round(p.bands),5,14);
  const dark=mix(c.ink,c.bg,0.06),lite=mix(c.bg,c.accent,0.22);
  const rmp=ramp(dark,lite,nb);
  const e=0.02;
  const shadeAt=(u,v)=>{
    const gx=(H.h(u+e,v)-H.h(u-e,v))/(2*e),gy=(H.h(u,v+e)-H.h(u,v-e))/(2*e);
    const s=0.5-(gx*lx+gy*ly)*0.16+(0.18*(1-day.height));
    return clamp(s,0,0.999);};
  out.push(bandFill(x0,y0,w,h,44,34,shadeAt,rmp));
  if(p.ridge){let d='';
   for(let j=2;j<34;j+=4){for(let i=0;i<40;i++){const u=(i+0.5)/40,v=(j+0.5)/34;
     const hh=H.h(u,v);const px=x0+u*w,py=y0+v*h-hh*16;
     d+=(i?'L':'M')+f1(px)+' '+f1(py);}}
   out.push(`<path d="${d}" fill="none" stroke="${c.ink}" stroke-width="0.7" opacity="0.22"/>`);}
  out.push(`<rect x="${x0+0.5}" y="${y0+0.5}" width="${w-1}" height="${h-1}" fill="none" stroke="${c.ink}" stroke-width="1"/>`);
  const vx=x0+H.vx*w,vy=y0+H.vy*h;
  out.push(groundShadow(vx,vy+13,22,day,c.ink));
  out.push(`<path d="M${f1(vx)} ${f1(vy+12)}v-34" stroke="${c.ink}" stroke-width="2.2"/>`);
  out.push(`<circle cx="${f1(vx)}" cy="${f1(vy-26)}" r="7" fill="${c.accent}"/>`);
  out.push(txt(vx+14,vy-24,'STATION '+pad3(c.token),{f:c.ink,s:9,ls:1.5,w:700}));
  out.push(txt(x0,y0-10,'RELIEF SHADED FROM '+hhmm(c)+' UTC  ·  SUN '+Math.round(day.height*90)+'°',{f:c.ink,s:9,ls:3,op:0.62}));
  out.push(placeFoot(c,c.ink,440,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'elev_profile',name:'Elevation Profile',fam:'TERRAIN',tier:1,
 note:'a section cut through the ground on this token bearing',
 params:[{k:'ticks',l:'Distance ticks',t:'range',min:4,max:12,d:8},
         {k:'fillp',l:'Fill the section',t:'toggle',d:true}],
 // Same hill for every token. The line of section is the token bearing.
 render(p,c){const H=heightField(c,0.55);const out=[];
  const x0=40,y0=140,w=432,h=210;
  const a=(bearingOf(c)/360)*TAU;
  const N=96;const pts=[];
  for(let i=0;i<=N;i++){const t=i/N;
   const u=clamp(H.vx+Math.cos(a)*(t-0.5)*0.92,0,1),v=clamp(H.vy+Math.sin(a)*(t-0.5)*0.92,0,1);
   pts.push([x0+t*w,y0+h-clamp(H.h(u,v),0,1.6)*h*0.62]);}
  let d='';pts.forEach((q,i)=>{d+=(i?'L':'M')+f1(q[0])+' '+f1(q[1]);});
  if(p.fillp)out.push(`<path d="${d}L${x0+w} ${y0+h}L${x0} ${y0+h}Z" fill="${c.ink}" opacity="0.16"/>`);
  out.push(`<path d="${d}" fill="none" stroke="${c.ink}" stroke-width="2.2" stroke-linejoin="round"/>`);
  out.push(`<line x1="${x0}" y1="${y0+h}" x2="${x0+w}" y2="${y0+h}" stroke="${c.ink}" stroke-width="1.4"/>`);
  const nt=clamp(Math.round(p.ticks),4,12);
  for(let i=0;i<=nt;i++){const tx=x0+(w*i)/nt;
   out.push(`<line x1="${f1(tx)}" y1="${y0+h}" x2="${f1(tx)}" y2="${y0+h+7}" stroke="${c.ink}" stroke-width="1" opacity="0.6"/>`);
   out.push(txt(tx,y0+h+22,String(i*2)+'KM',{f:c.ink,s:8,ls:1,an:'middle',op:0.5}));}
  // the summit is the venue, and it is the middle of the section
  const mid=pts[N>>1];
  out.push(`<line x1="${f1(mid[0])}" y1="${f1(mid[1])}" x2="${f1(mid[0])}" y2="${y0+h}" stroke="${c.accent}" stroke-width="1.6" stroke-dasharray="4 4"/>`);
  out.push(`<circle cx="${f1(mid[0])}" cy="${f1(mid[1])}" r="6" fill="${c.accent}"/>`);
  out.push(txt(mid[0],mid[1]-16,up(c.name||'HERE').slice(0,20),{f:c.accent,s:11,ls:1,an:'middle',w:700}));
  for(let i=0;i<=4;i++){const gy=y0+h-(h*0.62*i)/4;
   out.push(`<line x1="${x0}" y1="${f1(gy)}" x2="${x0+w}" y2="${f1(gy)}" stroke="${c.ink}" stroke-width="0.5" opacity="0.2"/>`);
   out.push(txt(x0-8,gy+3,String(i*400)+'M',{f:c.ink,s:8,an:'end',op:0.5}));}
  out.push(txt(x0,104,'SECTION ON BEARING '+pad3(bearingOf(c))+'°',{f:c.ink,fam:'s',s:20,w:700}));
  out.push(txt(x0,124,'THE SAME HILL, CUT A DIFFERENT WAY FOR EVERY KEEPER',{f:c.ink,s:9,ls:2,op:0.55}));
  out.push(placeFoot(c,c.ink,432,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'contour_stack',name:'Contour Stack',fam:'TERRAIN',tier:1,
 note:'the hill cut into sheets and stacked back up',
 params:[{k:'layers',l:'Layers',t:'range',min:5,max:12,d:8},
         {k:'rise',l:'Layer rise',t:'range',min:6,max:22,d:13},
         {k:'edge',l:'Cut edges',t:'toggle',d:true}],
 // The hill is the event. The viewing lean and the flag are the token.
 render(p,c){const H=heightField(c,0.62),tr=TR(c,'stk');const out=[];
  const n=clamp(Math.round(p.layers),5,12),rise=clamp(Math.round(p.rise),6,22);
  const cx=256,cy=326,rx=192,ry=104;
  const lean=(tr()-0.5)*0.34;
  const top=H.h(H.vx,H.vy);
  out.push(`<g transform="rotate(${f1(lean*20)} 256 300)">`);
  for(let i=0;i<n;i++){
   const lv=0.18+(i/n)*Math.max(0.2,top-0.2);
   const y=cy-i*rise;
   const fillc=mix(shade(c.ink,0.24),c.accent,i/Math.max(1,n-1)*0.5);
   const d=isoBlob(H,lv,cx,y,rx*(1-i*0.012),ry*(1-i*0.012),34);
   if(p.edge)out.push(`<path d="${d}" fill="${shade(fillc,-0.3)}" transform="translate(0 ${f1(rise*0.55)})" opacity="0.85"/>`);
   out.push(`<path d="${d}" fill="${fillc}" stroke="${c.bg}" stroke-width="1.1"/>`);}
  out.push('</g>');
  const ty=cy-(n-1)*rise;
  out.push(`<path d="M256 ${f1(ty)}v-40" stroke="${c.accent}" stroke-width="2.4"/>`);
  out.push(`<path d="M256 ${f1(ty-40)}l30 9l-30 9Z" fill="${c.accent}"/>`);
  out.push(txt(292,ty-24,pad3(c.token),{f:c.accent,s:12,ls:1,w:700}));
  out.push(txt(28,72,'THE HILL IN '+n+' SHEETS',{f:c.ink,fam:'s',s:22,w:700}));
  out.push(txt(28,92,placeTag(c),{f:c.ink,s:9,ls:3,op:0.6}));
  out.push(txt(484,72,'NO '+pad3(c.token),{f:c.accent,s:13,ls:1,an:'end',w:700}));
  out.push(txt(256,470,up(c.name||'EVENT').slice(0,34),{f:c.ink,s:11,ls:3,an:'middle',op:0.75}));
  return wrap(out.join(''),c.bg);}},

{id:'watershed',name:'Watershed',fam:'TERRAIN',tier:1,
 note:'every drop of water on this ground running to the same place',
 params:[{k:'streams',l:'Streams',t:'range',min:10,max:34,d:24},
         {k:'basin',l:'Basin outline',t:'toggle',d:true}],
 // The catchment is the event. One stream is picked out by the token.
 render(p,c){const H=heightField(c,-0.34);const er=ER(c,'ws');const out=[];
  const x0=30,y0=52,w=452,h=352;
  out.push(sheet(x0,y0,w,h,mix(c.bg,c.ink,0.05),c.ink));
  const ns=clamp(Math.round(p.streams),10,34);
  const e=0.014;
  const paths=[];
  for(let s=0;s<ns;s++){
   let u=0.06+er()*0.88,v=0.06+er()*0.88;
   let d='M'+f1(x0+u*w)+' '+f1(y0+v*h);
   for(let k=0;k<26;k++){
     const gx=(H.h(u+e,v)-H.h(u-e,v))/(2*e),gy=(H.h(u,v+e)-H.h(u,v-e))/(2*e);
     const m=Math.hypot(gx,gy)||1;
     u=clamp(u-(gx/m)*0.026,0.01,0.99);v=clamp(v-(gy/m)*0.026,0.01,0.99);
     d+='L'+f1(x0+u*w)+' '+f1(y0+v*h);}
   paths.push(d);}
  const mine=ns?c.token%ns:0;
  paths.forEach((d,i)=>{const on=i===mine;
   out.push(`<path d="${d}" fill="none" stroke="${on?c.accent:c.ink}" stroke-width="${on?3:1.3}" opacity="${on?1:0.4}" stroke-linecap="round" stroke-linejoin="round"/>`);});
  if(p.basin)out.push(`<path d="${isoBlob(H,0.34,x0+H.vx*w,y0+H.vy*h,w*0.5,h*0.5,40)}" fill="none" stroke="${c.ink}" stroke-width="1.6" stroke-dasharray="6 5" opacity="0.55"/>`);
  const vx=x0+H.vx*w,vy=y0+H.vy*h;
  out.push(`<circle cx="${f1(vx)}" cy="${f1(vy)}" r="11" fill="${c.accent}" opacity="0.3"/>`);
  out.push(`<circle cx="${f1(vx)}" cy="${f1(vy)}" r="4.5" fill="${c.accent}"/>`);
  out.push(txt(x0,y0-12,'CATCHMENT  ·  '+ns+' STREAMS  ·  ONE OUTFALL',{f:c.ink,s:9,ls:3,op:0.6}));
  out.push(placeFoot(c,c.ink,438,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'ridge_field',name:'Ridge Field',fam:'TERRAIN',tier:1,
 note:'the ground read as a stack of profiles, front to back',
 params:[{k:'lines',l:'Profiles',t:'range',min:16,max:34,d:26},
         {k:'occl',l:'Hide what is behind',t:'toggle',d:true},
         {k:'amp',l:'Relief',t:'range',min:20,max:80,d:48}],
 // The relief is the event. The lit profile is the token line.
 render(p,c){const H=heightField(c,0.5);const out=[];
  const x0=34,y0=96,w=444,h=286;
  const n=clamp(Math.round(p.lines),16,34),N=54,amp=clamp(p.amp,20,80);
  const mine=c.token%n;
  for(let j=n-1;j>=0;j--){
   const v=(j+0.5)/n;const baseY=y0+(j/(n-1||1))*h;
   let d='';
   for(let i=0;i<=N;i++){const u=i/N;
    const y=baseY-clamp(H.h(u,v),0,1.6)*amp*(0.55+0.45*(j/(n-1||1)));
    d+=(i?'L':'M')+f1(x0+u*w)+' '+f1(y);}
   const on=j===mine;
   if(p.occl)out.push(`<path d="${d}L${x0+w} ${f1(baseY+amp)}L${x0} ${f1(baseY+amp)}Z" fill="${c.bg}"/>`);
   out.push(`<path d="${d}" fill="none" stroke="${on?c.accent:c.ink}" stroke-width="${on?2.6:1.1}" opacity="${on?1:0.55}" stroke-linejoin="round"/>`);}
  out.push(txt(34,64,'PROFILE '+pad3(c.token%n+1)+' OF '+n,{f:c.accent,s:12,ls:3,w:700}));
  out.push(txt(478,64,placeTag(c),{f:c.ink,s:9,ls:2,an:'end',op:0.6}));
  out.push(placeFoot(c,c.ink,432,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'bathymetric',name:'Bathymetric Bands',fam:'TERRAIN',tier:1,
 note:'the same ground read downward instead of upward',
 params:[{k:'bands',l:'Depth bands',t:'range',min:4,max:10,d:7},
         {k:'sound',l:'Soundings',t:'range',min:0,max:30,d:18}],
 // The basin is the event. The soundings taken are the token track.
 render(p,c){const H=heightField(c,0.4),tr=TR(c,'bath');const out=[];
  const x0=28,y0=50,w=456,h=354;
  const nb=clamp(Math.round(p.bands),4,10);
  const deep=mix(c.ink,c.accent,0.35),shal=mix(c.bg,c.accent,0.16);
  out.push(bandFill(x0,y0,w,h,52,42,(u,v)=>clamp(1-H.h(u,v)/1.3,0,0.999),ramp(shal,deep,nb)));
  const hf=(i,j)=>H.h(i/40,j/32);
  const lvs=[];for(let i=1;i<nb;i++)lvs.push(0.2+(i/nb)*0.95);
  out.push(contours(hf,x0,y0,w,h,40,32,lvs,c.bg,1,0.5));
  const ns=clamp(Math.round(p.sound),0,30);
  for(let i=0;i<ns;i++){const u=0.05+tr()*0.9,v=0.05+tr()*0.9;
   const dep=Math.round((1.3-clamp(H.h(u,v),0,1.3))*180)/10;
   out.push(txt(x0+u*w,y0+v*h,dep.toFixed(1),{f:readable(deep,c.bg,c.ink),s:8,ls:0.5,an:'middle',op:0.8}));}
  out.push(`<rect x="${x0+0.5}" y="${y0+0.5}" width="${w-1}" height="${h-1}" fill="none" stroke="${c.ink}" stroke-width="1"/>`);
  const vx=x0+H.vx*w,vy=y0+H.vy*h;
  out.push(`<circle cx="${f1(vx)}" cy="${f1(vy)}" r="13" fill="none" stroke="${c.accent}" stroke-width="2.4"/>`);
  out.push(`<circle cx="${f1(vx)}" cy="${f1(vy)}" r="3" fill="${c.accent}"/>`);
  out.push(txt(x0,y0-10,'SOUNDINGS IN METRES  ·  SURVEY '+pad3(c.token),{f:c.ink,s:9,ls:3,op:0.62}));
  out.push(placeFoot(c,c.ink,438,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'crater_field',name:'Crater Field',fam:'TERRAIN',tier:1,
 note:'ground that remembers every impact, one of them yours',
 params:[{k:'n',l:'Craters',t:'range',min:8,max:30,d:18},
         {k:'light',l:'Rim light',t:'toggle',d:true}],
 // The field is the event. Which crater is yours is the token.
 render(p,c){const er=ER(c,'crat'),day=daylight(hourOf(c));const out=[];
  const x0=26,y0=50,w=460,h=356;
  out.push(sheet(x0,y0,w,h,mix(c.bg,c.ink,0.09),c.ink));
  const n=clamp(Math.round(p.n),8,30);
  const lx=Math.cos((day.angle/180)*Math.PI),ly=Math.sin((day.angle/180)*Math.PI);
  const cr=[];
  for(let i=0;i<n;i++)cr.push([x0+24+er()*(w-48),y0+24+er()*(h-48),9+er()*46]);
  cr.sort((a,b)=>b[2]-a[2]);
  const mine=c.token%n;
  cr.forEach((q,i)=>{const on=i===mine;
   out.push(`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(q[2])}" fill="${shade(c.ink,0.35)}" opacity="0.5"/>`);
   out.push(`<circle cx="${f1(q[0]-lx*q[2]*0.12)}" cy="${f1(q[1]-ly*q[2]*0.12)}" r="${f1(q[2]*0.82)}" fill="${mix(c.bg,c.ink,0.22)}"/>`);
   if(p.light)out.push(`<path d="M${f1(q[0]-q[2])} ${f1(q[1])}a${f1(q[2])} ${f1(q[2])} 0 0 ${lx>0?1:0} ${f1(q[2]*2)} 0" fill="none" stroke="${c.bg}" stroke-width="${f1(Math.max(1,q[2]*0.09))}" opacity="0.55"/>`);
   out.push(`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(q[2])}" fill="none" stroke="${on?c.accent:c.ink}" stroke-width="${on?2.6:0.9}" opacity="${on?1:0.45}"/>`);
   if(on){out.push(markX(q[0],q[1],c.accent,Math.max(8,q[2]*0.4)));
    out.push(txt(q[0],q[1]+q[2]+16,'IMPACT '+pad3(c.token),{f:c.accent,s:10,ls:2,an:'middle',w:700}));}});
  out.push(txt(x0,y0-10,'SURFACE RECORD  ·  '+n+' IMPACTS  ·  '+placeTag(c),{f:c.ink,s:9,ls:3,op:0.6}));
  out.push(placeFoot(c,c.ink,438,c.accent));
  return wrap(out.join(''),c.bg);}},

// ================================ TRANSIT ================================
{id:'transit_diagram',name:'Transit Diagram',fam:'TRANSIT',tier:1,
 note:'the token number is the stop you got off at',
 params:[{k:'lines',l:'Lines',t:'range',min:2,max:5,d:4},
         {k:'legs',l:'Legs per line',t:'range',min:4,max:10,d:7},
         {k:'names',l:'Name the stops',t:'toggle',d:true}],
 // The network is the event. The stop you left at is the token.
 render(p,c){const er=ER(c,'net');const out=[];
  out.push(`<rect x="24" y="52" width="464" height="360" fill="${shade(c.bg,luma(c.bg)>0.5?-0.03:0.05)}"/>`);
  const nl=clamp(Math.round(p.lines),2,5),legs=clamp(Math.round(p.legs),4,10);
  const cols=[c.ink,mix(c.ink,c.accent,0.55),c.accent,mix(c.ink,c.bg,0.42),mix(c.accent,c.bg,0.4)];
  const all=[];
  for(let li=0;li<nl;li++){
   const pts=octiLine(er,80+er()*320,110+er()*250,legs,34);
   out.push(`<path d="${ptsPath(pts)}" fill="none" stroke="${cols[li%cols.length]}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>`);
   for(let i=0;i<pts.length;i++)all.push({x:pts[i][0],y:pts[i][1],li});}
  const mine=all.length?c.token%all.length:0;
  all.forEach((s,i)=>{const on=i===mine;
   if(on)return;
   out.push(`<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="5" fill="${c.bg}" stroke="${c.ink}" stroke-width="2"/>`);});
  const me=all[mine]||{x:256,y:240};
  const nr=ER(c,'nm');
  if(p.names){all.forEach((s,i)=>{if(i%3||i===mine)return;
   out.push(txt(s.x+9,s.y-8,stopName(nr),{f:c.ink,s:7.5,ls:0.6,op:0.6}));});}
  out.push(`<circle cx="${f1(me.x)}" cy="${f1(me.y)}" r="15" fill="${c.bg}" stroke="${c.accent}" stroke-width="4"/>`);
  out.push(`<circle cx="${f1(me.x)}" cy="${f1(me.y)}" r="5" fill="${c.accent}"/>`);
  const lbl=up(c.place)||up(c.name)||'YOUR STOP';
  out.push(`<rect x="${f1(me.x+18)}" y="${f1(me.y-13)}" width="${f1(Math.min(190,lbl.length*7.6+16))}" height="24" rx="4" fill="${c.accent}"/>`);
  out.push(txt(me.x+26,me.y+4,lbl.slice(0,24),{f:readable(c.accent,c.bg,c.ink),s:11,ls:1,w:700}));
  out.push(txt(28,42,'ALIGHT AT '+pad3(c.token),{f:c.accent,s:13,ls:3,w:700}));
  out.push(txt(484,42,'ALL LINES RUN FROM MEMORY',{f:c.ink,s:9,ls:2,an:'end',op:0.5}));
  out.push(placeFoot(c,c.ink,446,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'platform_sign',name:'Platform Sign',fam:'TRANSIT',tier:1,
 note:'the sign you read while the train was still coming',
 params:[{k:'shape',l:'Sign shape',t:'select',o:['bar and circle','plain bar','lozenge'],d:'bar and circle'},
         {k:'exits',l:'Exit strip',t:'toggle',d:true}],
 // The station is the event. The platform and the times are the token.
 render(p,c){const tr=TR(c,'plat2'),nr=ER(c,'plat2');const out=[];
  out.push(`<rect width="512" height="512" fill="${c.bg}"/>`);
  const nm=up(c.place)||up(c.name)||'HERE';
  const cy=222;
  if(p.shape==='bar and circle'){
   out.push(`<circle cx="256" cy="${cy}" r="112" fill="none" stroke="${c.accent}" stroke-width="26"/>`);
   out.push(`<rect x="40" y="${cy-27}" width="432" height="54" fill="${c.ink}"/>`);
   out.push(txt(256,cy+11,nm.slice(0,22),{f:c.bg,fam:'a',w:700,s:fit(nm.slice(0,22),396,0.6,32),an:'middle'}));
  }else if(p.shape==='lozenge'){
   out.push(`<path d="M256 ${cy-96}L472 ${cy}L256 ${cy+96}L40 ${cy}Z" fill="${c.ink}"/>`);
   out.push(`<path d="M256 ${cy-72}L436 ${cy}L256 ${cy+72}L76 ${cy}Z" fill="none" stroke="${c.accent}" stroke-width="4"/>`);
   out.push(txt(256,cy+10,nm.slice(0,20),{f:c.bg,fam:'a',w:700,s:fit(nm.slice(0,20),320,0.6,30),an:'middle'}));
  }else{
   out.push(`<rect x="40" y="${cy-46}" width="432" height="92" rx="6" fill="${c.ink}"/>`);
   out.push(`<rect x="40" y="${cy+34}" width="432" height="12" fill="${c.accent}"/>`);
   out.push(txt(256,cy+14,nm.slice(0,22),{f:c.bg,fam:'a',w:700,s:fit(nm.slice(0,22),396,0.6,34),an:'middle'}));}
  out.push(txt(256,86,'PLATFORM '+(1+c.token%8),{f:c.ink,s:15,ls:6,an:'middle',w:700}));
  out.push(txt(256,110,up(c.date)||'DATE NOT RECORDED',{f:c.ink,s:10,ls:4,an:'middle',op:0.6}));
  const prev=stopName(nr),next=stopName(nr);
  out.push(`<path d="M40 372h30l-9-9M40 372l9 9" fill="none" stroke="${c.ink}" stroke-width="2"/>`);
  out.push(txt(80,376,prev,{f:c.ink,s:11,ls:2,op:0.75}));
  out.push(`<path d="M472 372h-30l9-9M472 372l-9 9" fill="none" stroke="${c.ink}" stroke-width="2"/>`);
  out.push(txt(432,376,next,{f:c.ink,s:11,ls:2,an:'end',op:0.75}));
  out.push(`<line x1="40" y1="392" x2="472" y2="392" stroke="${c.ink}" stroke-width="1" opacity="0.35"/>`);
  if(p.exits){const ex=['WAY OUT','INTERCHANGE','THE STREET','THE NIGHT'];
   ex.forEach((e,i)=>{out.push(txt(40+i*110,424,e,{f:c.ink,s:8.5,ls:2,op:i===c.token%4?1:0.45,w:i===c.token%4?700:400}));});}
  out.push(txt(40,470,up(c.name||'EVENT').slice(0,30),{f:c.ink,fam:'s',s:18,w:700}));
  out.push(txt(40,490,placeTag(c),{f:c.ink,s:9,ls:2,op:0.6}));
  out.push(txt(472,480,'NO '+pad3(c.token),{f:c.accent,s:14,an:'end',w:700}));
  return wrap(out.join(''),c.bg);}},

{id:'route_ladder',name:'Route Ladder',fam:'TRANSIT',tier:1,
 note:'the stops before you are filled in, the ones after are not',
 params:[{k:'stops',l:'Stops',t:'range',min:8,max:18,d:13},
         {k:'branch',l:'Branch',t:'toggle',d:true}],
 // The route is the event. Where you boarded and left is the token.
 render(p,c){const nr=ER(c,'lad');const out=[];
  const n=clamp(Math.round(p.stops),8,18);
  const x=132,y0=76,y1=430;
  out.push(`<line x1="${x}" y1="${y0}" x2="${x}" y2="${y1}" stroke="${c.ink}" stroke-width="8" stroke-linecap="round" opacity="0.28"/>`);
  const mine=c.token%n;
  const on0=Math.min(mine,(c.token*7)%n);
  out.push(`<line x1="${x}" y1="${f1(y0+(y1-y0)*on0/(n-1))}" x2="${x}" y2="${f1(y0+(y1-y0)*mine/(n-1))}" stroke="${c.accent}" stroke-width="8" stroke-linecap="round"/>`);
  for(let i=0;i<n;i++){const y=y0+((y1-y0)*i)/(n-1);
   const rode=i>=on0&&i<=mine;const here=i===mine,board=i===on0;
   out.push(`<circle cx="${x}" cy="${f1(y)}" r="${here||board?10:6}" fill="${rode?c.accent:c.bg}" stroke="${rode?c.accent:c.ink}" stroke-width="2.4"/>`);
   const nm=here?(up(c.place)||up(c.name)||'YOUR STOP'):stopName(nr);
   out.push(txt(x+24,y+5,nm.slice(0,26),{f:rode?c.ink:c.ink,s:here?14:11,ls:1,w:here?700:400,op:rode?1:0.5}));
   if(board&&!here)out.push(txt(x-20,y+4,'BOARD',{f:c.accent,s:8,ls:2,an:'end',w:700}));
   if(here)out.push(txt(x-20,y+4,'ALIGHT',{f:c.accent,s:9,ls:2,an:'end',w:700}));
   if(p.branch&&i===Math.floor(n*0.62)){
    out.push(`<path d="M${x} ${f1(y)}q34 0 34 34" fill="none" stroke="${c.ink}" stroke-width="4" opacity="0.3"/>`);
    out.push(`<circle cx="${x+34}" cy="${f1(y+34)}" r="5" fill="${c.bg}" stroke="${c.ink}" stroke-width="2" opacity="0.5"/>`);}}
  out.push(txt(40,52,'ROUTE '+pad3(c.token),{f:c.accent,s:15,ls:3,w:700}));
  out.push(txt(472,52,up(c.date)||placeTag(c),{f:c.ink,s:9,ls:2,an:'end',op:0.6}));
  out.push(txt(40,472,up(c.name||'EVENT').slice(0,32),{f:c.ink,fam:'s',s:17,w:700}));
  out.push(txt(40,492,placeTag(c),{f:c.ink,s:9,ls:2,op:0.55}));
  return wrap(out.join(''),c.bg);}},

{id:'fare_zones',name:'Fare Zones',fam:'TRANSIT',tier:1,
 note:'how far out the evening was, priced in rings',
 params:[{k:'zones',l:'Zones',t:'range',min:3,max:7,d:5},
         {k:'spokes',l:'Radial lines',t:'toggle',d:true}],
 // The zone the place falls in is the event. The approach spoke is the token.
 render(p,c){const g=geoOf(c),er=ER(c,'fz');const out=[];
  const cx=256,cy=246,nz=clamp(Math.round(p.zones),3,7);
  const zone=1+(hashStr('z:'+String(c.seed))%nz);
  for(let i=nz;i>=1;i--){const r=44+i*30;
   const on=i===zone;
   out.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${on?c.accent:c.ink}" fill-opacity="${on?0.2:0.055}" stroke="${on?c.accent:c.ink}" stroke-width="${on?2.6:1}" opacity="${on?1:0.5}"/>`);
   out.push(txt(cx,cy-r+16,'ZONE '+i,{f:on?c.accent:c.ink,s:on?12:9,ls:2,an:'middle',w:on?700:400,op:on?1:0.55}));}
  if(p.spokes)for(let i=0;i<12;i++){const a=(i/12)*TAU;
   out.push(`<line x1="${f1(cx+Math.cos(a)*44)}" y1="${f1(cy+Math.sin(a)*44)}" x2="${f1(cx+Math.cos(a)*(44+nz*30))}" y2="${f1(cy+Math.sin(a)*(44+nz*30))}" stroke="${c.ink}" stroke-width="0.6" opacity="0.25"/>`);}
  out.push(`<circle cx="${cx}" cy="${cy}" r="44" fill="${c.ink}"/>`);
  out.push(txt(cx,cy-2,'CENTRE',{f:c.bg,s:11,ls:2,an:'middle',w:700}));
  out.push(txt(cx,cy+16,'ZONE 0',{f:c.bg,s:8,ls:2,an:'middle',op:0.7}));
  const a=(bearingOf(c)/360)*TAU,rr=44+zone*30-15;
  const px=cx+Math.cos(a)*rr,py=cy+Math.sin(a)*rr;
  out.push(`<path d="M${f1(cx+Math.cos(a)*46)} ${f1(cy+Math.sin(a)*46)}L${f1(px)} ${f1(py)}" stroke="${c.accent}" stroke-width="2.6" stroke-dasharray="6 4"/>`);
  out.push(pinMark(px,py,28,c.accent,c.bg));
  out.push(txt(28,52,'ZONE '+zone+'  ·  BEARING '+pad3(bearingOf(c))+'°',{f:c.ink,s:11,ls:3,op:0.7}));
  out.push(txt(484,52,'FARE PAID IN FULL',{f:c.accent,s:10,ls:2,an:'end',w:700}));
  out.push(placeFoot(c,c.ink,446,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'journey_strip',name:'Journey Strip',fam:'TRANSIT',tier:1,
 note:'every leg it took to get there, end to end',
 params:[{k:'legs',l:'Legs',t:'range',min:2,max:6,d:4},
         {k:'punch',l:'Punch holes',t:'toggle',d:true}],
 // The destination is the event. The legs of the journey are the token.
 render(p,c){const tr=TR(c,'jr'),nr=TR(c,'jrn');const out=[];
  const n=clamp(Math.round(p.legs),2,6);
  const x0=40,x1=472,y=214;
  out.push(`<rect x="26" y="132" width="460" height="176" rx="8" fill="${c.ink}"/>`);
  if(p.punch)out.push(perfRow(46,150,11,15.6,3.4,c.bg));
  out.push(`<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${c.bg}" stroke-width="2" opacity="0.35"/>`);
  const MODES=['rail','bus','foot','boat','tram','air'];
  for(let i=0;i<=n;i++){const px=x0+((x1-x0)*i)/n;
   const last=i===n;
   out.push(`<circle cx="${f1(px)}" cy="${y}" r="${last?11:7}" fill="${last?c.accent:c.bg}"/>`);
   if(i<n){const mode=MODES[Math.floor(nr()*MODES.length)];
    const mx=px+(x1-x0)/(2*n);
    out.push(txt(mx,y-22,up(mode),{f:c.accent,s:9,ls:2,an:'middle',w:700}));
    out.push(txt(mx,y+30,(6+Math.floor(nr()*90))+' MIN',{f:c.bg,s:9,ls:1,an:'middle',op:0.7}));
    out.push(`<path d="M${f1(px+10)} ${y}L${f1(px+(x1-x0)/n-10)} ${y}" stroke="${c.bg}" stroke-width="2.6" stroke-dasharray="${mode==='foot'?'2 5':'none'}"/>`);}
   const lbl=last?(up(c.place)||up(c.name)||'ARRIVED'):(i===0?'HOME':stopName(nr).split(' ')[0]);
   out.push(txt(px,y+(i%2?58:-46),lbl.slice(0,14),{f:last?c.accent:c.bg,s:last?11:9,ls:1,an:'middle',w:last?700:400,op:last?1:0.75}));}
  out.push(txt(40,168,'JOURNEY '+pad3(c.token),{f:c.bg,s:12,ls:3,w:700}));
  out.push(txt(472,168,up(c.date)||'UNDATED',{f:c.bg,s:10,ls:2,an:'end',op:0.7}));
  out.push(txt(40,290,'ONE WAY  ·  NOT TRANSFERABLE  ·  KEPT ANYWAY',{f:c.bg,s:8,ls:2,op:0.5}));
  out.push(barcode(360,272,112,20,tr,c.bg));
  out.push(placeFoot(c,c.ink,392,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'track_plan',name:'Track Plan',fam:'TRANSIT',tier:1,
 note:'the throat of the station, drawn the way signallers draw it',
 params:[{k:'tracks',l:'Tracks',t:'range',min:3,max:8,d:5},
         {k:'signals',l:'Signals',t:'toggle',d:true}],
 // The layout is the event. The platform you stood on is the token.
 render(p,c){const er=ER(c,'trk');const out=[];
  const n=clamp(Math.round(p.tracks),3,8);
  const x0=36,x1=476,top=118,gap=Math.min(46,(320)/n);
  const mine=c.token%n;
  for(let i=0;i<n;i++){const y=top+i*gap;const on=i===mine;
   out.push(`<line x1="${x0}" y1="${f1(y)}" x2="${x1}" y2="${f1(y)}" stroke="${on?c.accent:c.ink}" stroke-width="${on?4:2}" opacity="${on?1:0.55}"/>`);
   // sleepers
   if(on){let d='';for(let x=x0;x<x1;x+=11)d+='M'+f1(x)+' '+f1(y-6)+'v12';
    out.push(`<path d="${d}" stroke="${c.accent}" stroke-width="1" opacity="0.4"/>`);}
   out.push(`<rect x="${x0-1}" y="${f1(y-gap*0.34)}" width="86" height="${f1(gap*0.34-4)}" fill="${on?c.accent:c.ink}" opacity="${on?0.85:0.16}"/>`);
   out.push(txt(x0+6,f1(y-gap*0.34+13),'PLATFORM '+(i+1),{f:on?readable(c.accent,c.bg,c.ink):c.ink,s:8.5,ls:1.4,w:on?700:400,op:on?1:0.6}));
   // a turnout to the next track
   if(i<n-1){const tx=x0+70+er()*300;
    out.push(`<path d="M${f1(tx)} ${f1(y)}L${f1(tx+gap)} ${f1(y+gap)}" stroke="${c.ink}" stroke-width="2" opacity="0.45"/>`);}
   if(p.signals){const sx=x1-40-er()*260;
    const clear=(i+c.token)%3!==0;
    out.push(`<path d="M${f1(sx)} ${f1(y)}v-16" stroke="${c.ink}" stroke-width="1.6" opacity="0.7"/>`);
    out.push(`<circle cx="${f1(sx)}" cy="${f1(y-21)}" r="4.6" fill="${clear?c.accent:c.bg}" stroke="${c.ink}" stroke-width="1.4"/>`);}}
  out.push(txt(36,84,'STATION THROAT  ·  '+n+' ROADS',{f:c.ink,fam:'s',s:20,w:700}));
  out.push(txt(476,84,'PLATFORM '+(mine+1),{f:c.accent,s:13,ls:2,an:'end',w:700}));
  out.push(txt(36,102,placeTag(c),{f:c.ink,s:9,ls:3,op:0.55}));
  out.push(placeFoot(c,c.ink,458,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'stop_flag',name:'Stop Flag',fam:'TRANSIT',tier:1,
 note:'a pole at the kerb, its shadow set by the hour you kept it',
 params:[{k:'routes',l:'Route numbers',t:'range',min:1,max:6,d:3},
         {k:'pole',l:'Pole finish',t:'select',o:['banded','plain'],d:'banded'}],
 // The stop is the event. The routes that call there follow the token.
 render(p,c){const day=daylight(hourOf(c)),tr=TR(c,'flag');const out=[];
  const gy=430,px=196;
  out.push(`<rect width="512" height="512" fill="${c.bg}"/>`);
  out.push(`<rect x="0" y="${gy}" width="512" height="${512-gy}" fill="${mix(c.bg,c.ink,0.14)}"/>`);
  out.push(groundShadow(px,gy+8,64,day,c.ink));
  out.push(`<rect x="${px-6}" y="96" width="12" height="${gy-96}" fill="${c.ink}"/>`);
  if(p.pole==='banded')for(let y=120;y<gy-14;y+=44)out.push(`<rect x="${px-6}" y="${y}" width="12" height="18" fill="${c.accent}" opacity="0.85"/>`);
  out.push(`<rect x="${px}" y="86" width="240" height="132" rx="6" fill="${c.ink}"/>`);
  out.push(`<rect x="${px+8}" y="94" width="224" height="116" rx="3" fill="none" stroke="${c.accent}" stroke-width="2"/>`);
  const nm=up(c.place)||up(c.name)||'THIS CORNER';
  out.push(txt(px+120,138,nm.slice(0,18),{f:c.bg,fam:'a',w:700,s:fit(nm.slice(0,18),200,0.62,24),an:'middle'}));
  out.push(txt(px+120,160,'REQUEST STOP',{f:c.accent,s:9,ls:4,an:'middle'}));
  const nr=clamp(Math.round(p.routes),1,6);
  for(let i=0;i<nr;i++){const bx=px+22+i*Math.min(38,200/nr);
   const mineR=i===c.token%nr;
   out.push(`<rect x="${f1(bx)}" y="174" width="30" height="24" rx="3" fill="${mineR?c.accent:c.bg}" opacity="${mineR?1:0.75}"/>`);
   out.push(txt(bx+15,191,String(((c.token*17+i*31)%89)+10),{f:mineR?readable(c.accent,c.bg,c.ink):c.ink,s:12,an:'middle',w:700}));}
  out.push(`<rect x="${px}" y="238" width="150" height="76" rx="4" fill="${mix(c.bg,c.ink,0.12)}" stroke="${c.ink}" stroke-width="1.4"/>`);
  out.push(txt(px+10,258,'NEXT',{f:c.ink,s:9,ls:3,op:0.7}));
  for(let i=0;i<3;i++)out.push(txt(px+10,276+i*16,stopName(tr).slice(0,13)+'  '+pad2((hourOf(c)+i)%24)+':'+pad2((c.token*13+i*7)%60),{f:c.ink,s:8.5,ls:0.6,op:0.7}));
  out.push(txt(28,468,up(c.name||'EVENT').slice(0,30),{f:c.ink,fam:'s',s:18,w:700}));
  out.push(txt(28,490,placeTag(c)+'  ·  '+hhmm(c)+' UTC',{f:c.ink,s:9,ls:2,op:0.6}));
  out.push(txt(484,482,'NO '+pad3(c.token),{f:c.accent,s:14,an:'end',w:700}));
  return wrap(out.join(''),c.bg);}},

// =============================== NAVIGATION ===============================
{id:'compass_rose',name:'Compass Rose',fam:'NAVIGATION',tier:1,
 note:'the needle holds the bearing this token arrived on',
 params:[{k:'points',l:'Rose points',t:'select',o:['8','16','32'],d:'16'},
         {k:'card',l:'Deviation card',t:'toggle',d:true}],
 // The rose is the event. The needle is the token bearing.
 render(p,c){const out=[];const cx=256,cy=234,R=168;
  const brg=bearingOf(c);
  const np=clamp(parseInt(p.points,10)||16,8,32);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c.ink}" stroke-width="2"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R-16}" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.5"/>`);
  for(let i=0;i<72;i++){const a=(i/72)*TAU-Math.PI/2;const big=i%6===0;
   out.push(`<line x1="${f1(cx+Math.cos(a)*(R-16))}" y1="${f1(cy+Math.sin(a)*(R-16))}" x2="${f1(cx+Math.cos(a)*R)}" y2="${f1(cy+Math.sin(a)*R)}" stroke="${c.ink}" stroke-width="${big?1.8:0.7}" opacity="${big?0.9:0.45}"/>`);}
  for(let i=0;i<np;i++){const a=(i/np)*TAU-Math.PI/2;const major=(i%(np/4))===0;
   const len=major?R-24:(i%2?R*0.44:R*0.62);
   const a2=a+TAU/(np*2),a3=a-TAU/(np*2);
   const tip=[cx+Math.cos(a)*len,cy+Math.sin(a)*len];
   const l=[cx+Math.cos(a2)*len*0.2,cy+Math.sin(a2)*len*0.2];
   const r2=[cx+Math.cos(a3)*len*0.2,cy+Math.sin(a3)*len*0.2];
   out.push(`<path d="M${f1(cx)} ${f1(cy)}L${f1(l[0])} ${f1(l[1])}L${f1(tip[0])} ${f1(tip[1])}Z" fill="${major?c.ink:mix(c.ink,c.bg,0.5)}"/>`);
   out.push(`<path d="M${f1(cx)} ${f1(cy)}L${f1(r2[0])} ${f1(r2[1])}L${f1(tip[0])} ${f1(tip[1])}Z" fill="${major?mix(c.ink,c.bg,0.35):mix(c.ink,c.bg,0.72)}"/>`);}
  for(let i=0;i<8;i++){const a=(i/8)*TAU-Math.PI/2;
   out.push(txt(cx+Math.cos(a)*(R+18),cy+Math.sin(a)*(R+18)+4,COMPASS16[i*2],{f:c.ink,s:i%2?9:13,ls:1,an:'middle',w:i%2?400:700,op:i%2?0.6:1}));}
  const na=(brg/360)*TAU-Math.PI/2;
  out.push(`<g transform="rotate(${brg} ${cx} ${cy})">`);
  out.push(`<path d="M${cx} ${cy-R+30}L${cx+11} ${cy}L${cx} ${cy+34}L${cx-11} ${cy}Z" fill="${c.accent}"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="9" fill="${c.bg}" stroke="${c.accent}" stroke-width="3"/>`);
  out.push('</g>');
  out.push(txt(cx,cy+R+52,pad3(brg)+'°  '+COMPASS16[Math.round(brg/22.5)%16],{f:c.accent,s:20,ls:3,an:'middle',w:700}));
  if(p.card){out.push(txt(28,62,'DEVIATION CARD',{f:c.ink,s:9,ls:3,op:0.6}));
   for(let i=0;i<4;i++)out.push(txt(28,80+i*15,COMPASS16[i*4]+'  '+(((c.token*7+i*13)%9)-4)+'°',{f:c.ink,s:9,ls:1,op:0.5}));}
  out.push(txt(484,62,placeTag(c),{f:c.ink,s:9,ls:2,an:'end',op:0.6}));
  out.push(txt(484,80,'NO '+pad3(c.token),{f:c.accent,s:13,an:'end',w:700}));
  out.push(txt(256,494,up(c.name||'EVENT').slice(0,36),{f:c.ink,s:11,ls:3,an:'middle',op:0.7}));
  return wrap(out.join(''),c.bg);}},

{id:'great_circle',name:'Great Circle',fam:'NAVIGATION',tier:1,
 note:'no coastline is drawn, because only the two points are real',
 params:[{k:'grat',l:'Graticule',t:'range',min:15,max:60,d:30},
         {k:'arcs',l:'Ghost arcs',t:'range',min:0,max:8,d:4}],
 // The destination is the event. The port of departure is the token.
 render(p,c){const g=geoOf(c);const out=[];
  const x0=24,y0=98,w=464,h=272;
  out.push(sheet(x0,y0,w,h,mix(c.bg,c.ink,0.06),c.ink));
  const st=clamp(Math.round(p.grat),15,60);
  for(let lo=-180;lo<=180;lo+=st){const q=mercator(0,lo,w,h);
   out.push(`<line x1="${f1(x0+q[0])}" y1="${y0}" x2="${f1(x0+q[0])}" y2="${y0+h}" stroke="${c.ink}" stroke-width="0.6" opacity="0.3"/>`);}
  for(let la=-75;la<=75;la+=st){const q=mercator(la,0,w,h);
   if(q[1]<0||q[1]>h)continue;
   out.push(`<line x1="${x0}" y1="${f1(y0+q[1])}" x2="${x0+w}" y2="${f1(y0+q[1])}" stroke="${c.ink}" stroke-width="0.6" opacity="0.3"/>`);}
  const eq=mercator(0,0,w,h);
  out.push(`<line x1="${x0}" y1="${f1(y0+eq[1])}" x2="${x0+w}" y2="${f1(y0+eq[1])}" stroke="${c.ink}" stroke-width="1.4" opacity="0.7"/>`);
  const o=originOf(c);
  const tr=TR(c,'gc');
  const org={lat:clamp(o.lat+(tr()-0.5)*46,-72,72),lon:((o.lon+(tr()-0.5)*120+540)%360)-180};
  const drawArc=(a,b,col,wd,op,dash)=>{
   const pts=greatCircle(a.lat,a.lon,b.lat,b.lon,52);
   let d='',prev=null;
   for(const q of pts){const m=mercator(clamp(q[0],-80,80),q[1],w,h);
    const X=x0+m[0],Y=y0+clamp(m[1],0,h);
    if(prev&&Math.abs(X-prev)>w*0.5)d+='M'+f1(X)+' '+f1(Y);
    else d+=(prev==null?'M':'L')+f1(X)+' '+f1(Y);
    prev=X;}
   return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${wd}" opacity="${op}"${dash?` stroke-dasharray="${dash}"`:''} stroke-linecap="round"/>`;};
  const na=clamp(Math.round(p.arcs),0,8);
  const gr=ER(c,'ghost');
  for(let i=0;i<na;i++)out.push(drawArc({lat:(gr()-0.5)*120,lon:(gr()-0.5)*340},g,c.ink,1,0.24,'4 5'));
  out.push(drawArc(org,g,c.accent,2.8,1,''));
  const mo=mercator(clamp(org.lat,-80,80),org.lon,w,h),md=mercator(clamp(g.lat,-80,80),g.lon,w,h);
  out.push(`<circle cx="${f1(x0+mo[0])}" cy="${f1(y0+clamp(mo[1],0,h))}" r="5" fill="${c.bg}" stroke="${c.accent}" stroke-width="2.4"/>`);
  out.push(markX(x0+md[0],y0+clamp(md[1],0,h),c.accent,10));
  out.push(txt(x0,74,'DEPARTURE INVENTED FROM THE SEED  ·  ARRIVAL IS THE RECORD',{f:c.ink,s:8.5,ls:2,op:0.55}));
  out.push(txt(x0,y0-14,'BEARING '+pad3(initBearing(org.lat,org.lon,g.lat,g.lon))+'°   '+gcKm(org.lat,org.lon,g.lat,g.lon)+' KM',{f:c.accent,s:12,ls:2,w:700}));
  out.push(txt(x0+w,y0-14,'MERCATOR',{f:c.ink,s:9,ls:3,an:'end',op:0.5}));
  out.push(placeFoot(c,c.ink,412,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'sextant_sight',name:'Sextant Sight',fam:'NAVIGATION',tier:1,
 note:'the altitude read at the hour the memory was kept',
 params:[{k:'body',l:'Body',t:'select',o:['auto','sun','star'],d:'auto'},
         {k:'mirror',l:'Horizon mirror',t:'toggle',d:true}],
 // The latitude is the event. The hour and the index error are the token.
 render(p,c){const g=geoOf(c),day=daylight(hourOf(c)),tr=TR(c,'sx');const out=[];
  const body=p.body==='auto'?(day.isNight?'star':'sun'):p.body;
  const alt=Math.round(day.height*68)+2;
  const cx=256,cy=300,R=190;
  out.push(`<rect width="512" height="512" fill="${c.bg}"/>`);
  // the arc of the instrument, one sixth of a circle
  const a0=-Math.PI*0.86,a1=-Math.PI*0.14;
  const arcPt=(t)=>[cx+Math.cos(a0+(a1-a0)*t)*R,cy+Math.sin(a0+(a1-a0)*t)*R];
  const s=arcPt(0),e=arcPt(1);
  out.push(`<path d="M${f1(s[0])} ${f1(s[1])}A${R} ${R} 0 0 1 ${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${c.ink}" stroke-width="12"/>`);
  for(let i=0;i<=36;i++){const t=i/36,q=arcPt(t);const big=i%6===0;
   const a=a0+(a1-a0)*t;
   out.push(`<line x1="${f1(q[0])}" y1="${f1(q[1])}" x2="${f1(q[0]-Math.cos(a)*(big?16:9))}" y2="${f1(q[1]-Math.sin(a)*(big?16:9))}" stroke="${c.bg}" stroke-width="${big?2:1}"/>`);
   if(big)out.push(txt(q[0]-Math.cos(a)*30,q[1]-Math.sin(a)*30+4,String(Math.round((i/36)*90)),{f:c.ink,s:8,an:'middle',op:0.55}));}
  const t=clamp(alt/90,0,1),ip=arcPt(t);
  out.push(`<line x1="${cx}" y1="${cy}" x2="${f1(ip[0])}" y2="${f1(ip[1])}" stroke="${c.accent}" stroke-width="5"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="13" fill="${c.ink}"/>`);
  out.push(`<circle cx="${f1(ip[0])}" cy="${f1(ip[1])}" r="8" fill="${c.accent}"/>`);
  // the sight itself, seen through the mirror
  const vx=256,vy=140,vr=76;
  out.push(`<circle cx="${vx}" cy="${vy}" r="${vr}" fill="${mix(c.bg,c.ink,0.1)}" stroke="${c.ink}" stroke-width="3"/>`);
  out.push(`<clipPath id="${uid(c,'sxc')}"><circle cx="${vx}" cy="${vy}" r="${vr-2}"/></clipPath>`);
  out.push(`<g clip-path="url(#${uid(c,'sxc')})">`);
  const hz=vy+vr*0.4;
  out.push(`<rect x="${vx-vr}" y="${hz}" width="${vr*2}" height="${vr}" fill="${mix(c.ink,c.accent,0.3)}" opacity="0.8"/>`);
  const by=hz-(alt/90)*(vr*1.3);
  if(body==='sun'){out.push(`<circle cx="${vx}" cy="${f1(by)}" r="15" fill="${c.accent}"/>`);}
  else{out.push(GLYPHS.star(vx-13,by-13,26,c.accent));}
  if(p.mirror)out.push(`<line x1="${vx}" y1="${vy-vr}" x2="${vx}" y2="${vy+vr}" stroke="${c.bg}" stroke-width="2" opacity="0.55"/>`);
  out.push(`<line x1="${vx-vr}" y1="${f1(hz)}" x2="${vx+vr}" y2="${f1(hz)}" stroke="${c.bg}" stroke-width="1.6"/>`);
  out.push('</g>');
  out.push(txt(28,60,'ALTITUDE '+pad2(alt)+'° 0'+(c.token%6)+"'",{f:c.accent,s:16,ls:2,w:700}));
  out.push(txt(28,80,'INDEX ERROR '+((c.token%7)-3)+"'  ·  "+up(body)+'  ·  '+hhmm(c)+' UTC',{f:c.ink,s:9,ls:2,op:0.62}));
  out.push(txt(484,60,g.real?dms(g.lat,'N','S'):'LATITUDE UNRECORDED',{f:c.ink,s:11,ls:1,an:'end',w:700}));
  out.push(txt(484,80,g.real?dms(g.lon,'E','W'):'',{f:c.ink,s:11,ls:1,an:'end',op:0.7}));
  out.push(txt(256,486,up(c.name||'EVENT').slice(0,36),{f:c.ink,s:11,ls:3,an:'middle',op:0.72}));
  return wrap(out.join(''),c.bg);}},

{id:'dead_reckoning',name:'Dead Reckoning',fam:'NAVIGATION',tier:1,
 note:'course and speed and time, with no fix to check it against',
 params:[{k:'legs',l:'Legs',t:'range',min:3,max:9,d:5},
         {k:'grid',l:'Plotting grid',t:'toggle',d:true}],
 // The destination is the event. Every leg to it belongs to the token.
 render(p,c){const tr=TR(c,'dr');const out=[];
  const x0=30,y0=68,w=452,h=336;
  out.push(sheet(x0,y0,w,h,shade(c.bg,luma(c.bg)>0.5?-0.03:0.05),c.ink));
  if(p.grid){for(let i=1;i<12;i++){
   out.push(`<line x1="${f1(x0+w*i/12)}" y1="${y0}" x2="${f1(x0+w*i/12)}" y2="${y0+h}" stroke="${c.ink}" stroke-width="0.5" opacity="0.24"/>`);
   if(i<9)out.push(`<line x1="${x0}" y1="${f1(y0+h*i/9)}" x2="${x0+w}" y2="${f1(y0+h*i/9)}" stroke="${c.ink}" stroke-width="0.5" opacity="0.24"/>`);}}
  const n=clamp(Math.round(p.legs),3,9);
  let x=x0+40+tr()*80,y=y0+h-40-tr()*60;
  out.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="6" fill="${c.ink}"/>`);
  out.push(txt(x+10,y+16,'DEPARTURE',{f:c.ink,s:8,ls:2,op:0.6}));
  for(let i=0;i<n;i++){
   const brg=(bearingOf(c)+((tr()-0.5)*150))%360;
   const a=(brg/360)*TAU-Math.PI/2;
   const L=40+tr()*90;
   const nx=clamp(x+Math.cos(a)*L,x0+16,x0+w-16),ny=clamp(y+Math.sin(a)*L,y0+16,y0+h-16);
   out.push(`<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(nx)}" y2="${f1(ny)}" stroke="${c.accent}" stroke-width="2.4"/>`);
   const mx=(x+nx)/2,my=(y+ny)/2;
   out.push(`<path d="M${f1(mx)} ${f1(my)}l${f1(Math.cos(a)*9-Math.sin(a)*5)} ${f1(Math.sin(a)*9+Math.cos(a)*5)}l${f1(-Math.cos(a)*9-(-Math.sin(a)*5))} ${f1(-Math.sin(a)*9-Math.cos(a)*5)}" fill="${c.accent}" opacity="0.9"/>`);
   out.push(txt(mx+8,my-6,pad3(Math.round(brg))+'° '+(4+Math.floor(tr()*9))+'KN',{f:c.ink,s:7.5,ls:0.5,op:0.7}));
   out.push(`<circle cx="${f1(nx)}" cy="${f1(ny)}" r="3.4" fill="${c.ink}"/>`);
   x=nx;y=ny;}
  out.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="16" fill="none" stroke="${c.accent}" stroke-width="2.4" stroke-dasharray="4 4"/>`);
  out.push(markX(x,y,c.accent,9));
  out.push(txt(x+22,y+4,'DR POSITION',{f:c.accent,s:9,ls:2,w:700}));
  // a small rose in the corner of the plotting sheet
  const rx=x0+w-52,ry=y0+52;
  out.push(`<circle cx="${rx}" cy="${ry}" r="30" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.5"/>`);
  for(let i=0;i<8;i++){const a=(i/8)*TAU-Math.PI/2;
   out.push(`<line x1="${f1(rx+Math.cos(a)*22)}" y1="${f1(ry+Math.sin(a)*22)}" x2="${f1(rx+Math.cos(a)*30)}" y2="${f1(ry+Math.sin(a)*30)}" stroke="${c.ink}" stroke-width="${i%2?0.8:1.6}" opacity="0.6"/>`);}
  out.push(`<path d="M${rx} ${ry-24}l5 24l-5 8l-5 -8Z" fill="${c.ink}"/>`);
  out.push(txt(x0,y0-14,n+' LEGS RUN  ·  NO FIX TAKEN  ·  TRACK '+pad3(c.token),{f:c.ink,s:9,ls:3,op:0.62}));
  out.push(placeFoot(c,c.ink,440,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'bearing_fix',name:'Bearing Fix',fam:'NAVIGATION',tier:1,
 note:'three sights, and the small triangle where they disagree',
 params:[{k:'marks',l:'Landmarks',t:'range',min:3,max:5,d:3},
         {k:'cocked',l:'Show the cocked hat',t:'toggle',d:true}],
 // The true position is the event. The sights taken are the token.
 render(p,c){const er=ER(c,'fix'),tr=TR(c,'fix'),g=geoOf(c);const out=[];
  const x0=28,y0=64,w=456,h=344;
  out.push(sheet(x0,y0,w,h,mix(c.bg,c.accent,0.07),c.ink));
  out.push(`<path d="${landmass(er,x0+w*0.5,y0+h*0.5,166,5)}" fill="${mix(c.bg,c.ink,0.11)}" stroke="${c.ink}" stroke-width="1.2" opacity="0.7"/>`);
  const [tx,ty]=sheetPos(g,x0,y0,w,h);
  const n=clamp(Math.round(p.marks),3,5);
  const lm=[],hits=[];
  for(let i=0;i<n;i++){const a=(i/n)*TAU+er()*0.7;
   lm.push([clamp(tx+Math.cos(a)*(130+er()*80),x0+22,x0+w-22),clamp(ty+Math.sin(a)*(110+er()*70),y0+22,y0+h-22)]);}
  lm.forEach((q,i)=>{
   const err=(tr()-0.5)*14;
   const dx=tx-q[0],dy=ty-q[1];
   const a=Math.atan2(dy,dx)+(err*Math.PI)/180;
   const L=Math.hypot(dx,dy)*1.5;
   out.push(`<line x1="${f1(q[0])}" y1="${f1(q[1])}" x2="${f1(q[0]+Math.cos(a)*L)}" y2="${f1(q[1]+Math.sin(a)*L)}" stroke="${c.ink}" stroke-width="1.4" opacity="0.75"/>`);
   hits.push([q[0]+Math.cos(a)*Math.hypot(dx,dy),q[1]+Math.sin(a)*Math.hypot(dx,dy)]);
   out.push(`<path d="M${f1(q[0])} ${f1(q[1]-11)}l9 16h-18Z" fill="${c.ink}"/>`);
   out.push(`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="3" fill="${c.bg}"/>`);
   const brg=Math.round(((Math.atan2(-dy,-dx)*180)/Math.PI+450))%360;
   out.push(txt(q[0],q[1]-18,pad3(brg)+'°',{f:c.ink,s:9,ls:1,an:'middle',w:700,op:0.85}));
   out.push(txt(q[0],q[1]+26,stopName(er).split(' ')[0],{f:c.ink,s:8,ls:1,an:'middle',op:0.5}));});
  if(p.cocked&&hits.length>=3){
   let d='';hits.slice(0,3).forEach((q,i)=>{d+=(i?'L':'M')+f1(q[0])+' '+f1(q[1]);});
   out.push(`<path d="${d}Z" fill="${c.accent}" fill-opacity="0.25" stroke="${c.accent}" stroke-width="2"/>`);}
  out.push(markX(tx,ty,c.accent,10));
  out.push(txt(tx+18,ty+24,'FIX '+pad3(c.token),{f:c.accent,s:10,ls:2,w:700}));
  out.push(txt(x0,y0-12,n+' BEARINGS  ·  THE TRUTH IS INSIDE THE TRIANGLE',{f:c.ink,s:9,ls:3,op:0.6}));
  out.push(placeFoot(c,c.ink,440,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'waypoint_card',name:'Waypoint Card',fam:'NAVIGATION',tier:1,
 note:'the last line is the only one that was really written down',
 params:[{k:'rows',l:'Waypoints',t:'range',min:4,max:9,d:6},
         {k:'mono',l:'Rule the columns',t:'toggle',d:true}],
 // The final waypoint is the event. The ones before it are the token route.
 render(p,c){const g=geoOf(c),tr=TR(c,'wp');const out=[];
  const n=clamp(Math.round(p.rows),4,9);
  out.push(sheet(30,40,452,398,shade(c.bg,luma(c.bg)>0.5?-0.04:0.06),c.ink));
  out.push(txt(52,80,'WAYPOINTS',{f:c.ink,fam:'s',s:24,w:700}));
  out.push(txt(460,80,'ROUTE '+pad3(c.token),{f:c.accent,s:12,ls:2,an:'end',w:700}));
  out.push(`<line x1="52" y1="94" x2="460" y2="94" stroke="${c.ink}" stroke-width="1.6"/>`);
  const cols=[52,104,246,352,414];
  const hdr=['WP','POSITION','BEARING','DIST','ETA'];
  hdr.forEach((s,i)=>out.push(txt(cols[i],112,s,{f:c.ink,s:8,ls:2,op:0.55})));
  let plat=(tr()-0.5)*120,plon=(tr()-0.5)*300;
  for(let i=0;i<n;i++){const y=140+i*((300)/n);
   const last=i===n-1;
   const la=last?g.lat:plat,lo=last?g.lon:plon;
   const nla=last?g.lat:((tr()-0.5)*120),nlo=last?g.lon:((tr()-0.5)*300);
   const col=last?c.accent:c.ink;
   if(last)out.push(`<rect x="42" y="${f1(y-16)}" width="428" height="24" fill="${c.accent}" opacity="0.14"/>`);
   out.push(txt(cols[0],y,last?'END':pad2(i+1),{f:col,s:10,ls:1,w:last?700:400,op:last?1:0.8}));
   const pos=(last&&!g.real)?'NOT RECORDED':dms(la,'N','S')+' '+dms(lo,'E','W');
   out.push(txt(cols[1],y,pos,{f:col,s:10,ls:0.6,w:last?700:400,op:last?1:0.75}));
   out.push(txt(cols[2],y,pad3(initBearing(plat,plon,la,lo))+'°',{f:col,s:10,op:last?1:0.7}));
   out.push(txt(cols[3],y,String(gcKm(plat,plon,la,lo)),{f:col,s:10,op:last?1:0.7}));
   out.push(txt(cols[4],y,pad2((hourOf(c)+i)%24)+':'+pad2((c.token*11+i*17)%60),{f:col,s:10,op:last?1:0.7}));
   plat=la;plon=lo;
   if(p.mono)out.push(`<line x1="52" y1="${f1(y+10)}" x2="460" y2="${f1(y+10)}" stroke="${c.ink}" stroke-width="0.5" opacity="0.25"/>`);}
  out.push(txt(52,420,g.real?'FINAL POSITION IS THE RECORDED ONE':'FINAL POSITION WAS NEVER RECORDED',{f:c.ink,s:8.5,ls:2,op:0.55}));
  out.push(txt(256,478,up(c.name||'EVENT').slice(0,36),{f:c.ink,fam:'s',s:18,w:700,an:'middle'}));
  out.push(txt(256,498,[c.date,c.place].filter(Boolean).map(up).join('  ·  '),{f:c.ink,s:9,ls:3,an:'middle',op:0.6}));
  return wrap(out.join(''),c.bg);}},

{id:'light_list',name:'Light List',fam:'NAVIGATION',tier:3,
 note:'the beam sweeps in the html view; the still frame is already the whole chart',
 params:[{k:'sectors',l:'Coloured sectors',t:'toggle',d:true},
         {k:'range',l:'Range rings',t:'range',min:2,max:6,d:4},
         {k:'sweep',l:'Sweep the beam',t:'toggle',d:true}],
 // The light stands at the event. Its character is the token.
 render(p,c){const day=daylight(hourOf(c));const out=[];
  const cx=256,cy=300;
  out.push(`<rect width="512" height="512" fill="${c.bg}"/>`);
  const nr=clamp(Math.round(p.range),2,6);
  out.push(rangeRings(cx,cy,Array.from({length:nr},(_,i)=>44+(i+1)*32),c.ink,0.35));
  if(p.sectors){const secs=3+(c.token%3);
   for(let i=0;i<secs;i++){const a0=(i/secs)*TAU+((c.token%12)/12)*TAU,a1=a0+TAU/secs-0.12;
    const R=44+nr*32;
    const col=i===c.token%secs?c.accent:mix(c.ink,c.bg,0.55);
    out.push(`<path d="M${cx} ${cy}L${f1(cx+Math.cos(a0)*R)} ${f1(cy+Math.sin(a0)*R)}A${R} ${R} 0 0 1 ${f1(cx+Math.cos(a1)*R)} ${f1(cy+Math.sin(a1)*R)}Z" fill="${col}" opacity="0.16"/>`);
    out.push(`<line x1="${cx}" y1="${cy}" x2="${f1(cx+Math.cos(a0)*R)}" y2="${f1(cy+Math.sin(a0)*R)}" stroke="${c.ink}" stroke-width="0.8" opacity="0.5"/>`);}}
  // the tower
  out.push(`<path d="M${cx-18} ${cy}L${cx-11} ${cy-96}h22L${cx+18} ${cy}Z" fill="${c.ink}"/>`);
  for(let i=0;i<4;i++)out.push(`<rect x="${cx-17+i*0.6}" y="${f1(cy-88+i*22)}" width="${f1(34-i*1.2)}" height="9" fill="${c.accent}" opacity="0.85"/>`);
  out.push(`<rect x="${cx-15}" y="${cy-116}" width="30" height="22" fill="${c.accent}"/>`);
  out.push(`<path d="M${cx-19} ${cy-116}h38l-6 -12h-26Z" fill="${c.ink}"/>`);
  const flashes=1+(c.token%5),per=6+(c.token%9);
  const ly=cy-105;
  const beam=`<path d="M0 0l236 -54v108Z" fill="${c.accent}" opacity="0.2"/><path d="M0 0l236 -22v44Z" fill="${c.accent}" opacity="0.22"/>`;
  const sw=`<animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="${per}s" repeatCount="indefinite"/>`;
  out.push(`<g transform="translate(${cx} ${f1(ly)})"><g>${beam}${p.sweep?sw:''}</g>`);
  out.push(`<g transform="rotate(180)"><g>${beam}${p.sweep?`<animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="${per}s" repeatCount="indefinite"/>`:''}</g></g>`);
  out.push(p.sweep
   ?`<circle cx="0" cy="0" r="9" fill="${c.accent}"><animate attributeName="opacity" values="1;0.35;1" dur="${(per/Math.max(1,flashes)).toFixed(2)}s" repeatCount="indefinite"/></circle>`
   :`<circle cx="0" cy="0" r="9" fill="${c.accent}"/>`);
  out.push('</g>');
  // the character, read as marks and spaces
  out.push(txt(28,60,'FL('+flashes+') '+per+'S  '+(8+(c.token%22))+'M',{f:c.accent,s:20,ls:2,w:700}));
  out.push(txt(28,80,'CHARACTER FIXED AT THE MOMENT OF KEEPING',{f:c.ink,s:8.5,ls:2,op:0.55}));
  let bx=28;
  for(let i=0;i<flashes;i++){out.push(`<rect x="${bx}" y="94" width="16" height="9" fill="${c.accent}"/>`);bx+=26;}
  out.push(`<rect x="${bx}" y="94" width="${f1(Math.min(240,per*10))}" height="9" fill="${c.ink}" opacity="0.2"/>`);
  out.push(txt(484,60,day.isNight?'LIT':'DAYMARK',{f:c.ink,s:11,ls:3,an:'end',w:700}));
  out.push(txt(484,80,hhmm(c)+' UTC',{f:c.ink,s:9,ls:2,an:'end',op:0.6}));
  out.push(placeFoot(c,c.ink,446,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'celestial_fix',name:'Celestial Fix',fam:'NAVIGATION',tier:1,
 note:'the sky wheels the way it wheels at this latitude',
 params:[{k:'stars',l:'Stars',t:'range',min:60,max:200,d:130},
         {k:'alt',l:'Altitude circles',t:'toggle',d:true}],
 // The latitude and the hour are the event. The chosen star is the token.
 render(p,c){const g=geoOf(c),day=daylight(hourOf(c)),er=ER(c,'sky'),tr=TR(c,'sky');const out=[];
  const cx=256,cy=246,R=190;
  const sky=mix(c.bg,c.ink,day.isNight?0.9:0.5);
  out.push(`<rect width="512" height="512" fill="${c.bg}"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${sky}"/>`);
  out.push(`<clipPath id="${uid(c,'cf')}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>`);
  out.push(`<g clip-path="url(#${uid(c,'cf')})">`);
  out.push(starfield(er,cx,cy,R,g.lat,hourOf(c),clamp(Math.round(p.stars),60,200),mix(c.bg,'#ffffff',0.6)));
  out.push('</g>');
  if(p.alt)for(let i=1;i<=3;i++){const r=R*(i/4);
   out.push(`<circle cx="${cx}" cy="${cy}" r="${f1(r)}" fill="none" stroke="${c.bg}" stroke-width="0.8" opacity="0.3" stroke-dasharray="3 5"/>`);
   out.push(txt(cx+4,cy-r-4,(90-i*22)+'°',{f:c.bg,s:8,op:0.45}));}
  // the pole sits where the latitude puts it
  const py=cy-(clamp(g.lat,-89,89)/90)*R*0.8;
  out.push(`<circle cx="${cx}" cy="${f1(py)}" r="4" fill="${c.accent}"/>`);
  out.push(`<circle cx="${cx}" cy="${f1(py)}" r="13" fill="none" stroke="${c.accent}" stroke-width="1" opacity="0.6"/>`);
  out.push(txt(cx+20,py+4,g.lat>=0?'NORTH POLE OF THE SKY':'SOUTH POLE OF THE SKY',{f:c.accent,s:8.5,ls:1.5,op:0.9}));
  // the one star that was sighted
  const sa=(tr()*TAU),sr=R*(0.32+tr()*0.55);
  const sx=cx+Math.cos(sa)*sr,sy=cy+Math.sin(sa)*sr*0.9;
  out.push(GLYPHS.star(sx-13,sy-13,26,c.accent));
  out.push(`<circle cx="${f1(sx)}" cy="${f1(sy)}" r="24" fill="none" stroke="${c.accent}" stroke-width="1.6"/>`);
  out.push(`<line x1="${f1(sx)}" y1="${f1(sy)}" x2="${cx}" y2="${f1(py)}" stroke="${c.accent}" stroke-width="1" opacity="0.5" stroke-dasharray="4 4"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c.ink}" stroke-width="3"/>`);
  out.push(txt(28,60,'SIGHT '+pad3(c.token)+'  ·  '+hhmm(c)+' UTC',{f:c.accent,s:13,ls:2,w:700}));
  out.push(txt(484,60,g.real?dms(g.lat,'N','S'):'LATITUDE ASSUMED',{f:c.ink,s:10,ls:1,an:'end',op:0.75}));
  out.push(placeFoot(c,c.ink,462,c.accent));
  return wrap(out.join(''),c.bg);}},

// ================================= PLACE =================================
{id:'city_at_night',name:'City At Night',fam:'PLACE',tier:1,
 note:'one window lit for every keeper, and one of them is yours',
 params:[{k:'blocks',l:'Blocks across',t:'range',min:4,max:9,d:6},
         {k:'glow',l:'Glow',t:'toggle',d:true}],
 // The city is the event. Your window is the token, and it is always lit.
 render(p,c){const er=ER(c,'city');const out=[];
  const x0=24,y0=54,w=464,h=356;
  out.push(`<rect width="512" height="512" fill="${c.bg}"/>`);
  out.push(`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${mix(c.ink,'#000000',0.35)}"/>`);
  const nb=clamp(Math.round(p.blocks),4,9);
  const bw=w/nb,bh=h/Math.max(3,Math.round(nb*0.78));
  const nbY=Math.max(3,Math.round(nb*0.78));
  const cells=[];
  for(let by=0;by<nbY;by++)for(let bx=0;bx<nb;bx++){
   const px=x0+bx*bw+5,py=y0+by*bh+5,pw=bw-10,ph=bh-10;
   out.push(`<rect x="${f1(px)}" y="${f1(py)}" width="${f1(pw)}" height="${f1(ph)}" fill="${mix(c.ink,'#000000',0.1)}"/>`);
   for(let wy=py+5;wy<py+ph-4;wy+=8)for(let wx=px+5;wx<px+pw-4;wx+=8)cells.push([wx,wy]);}
  // streets between the blocks, faintly lit
  for(let bx=1;bx<nb;bx++)out.push(`<rect x="${f1(x0+bx*bw-2.5)}" y="${y0}" width="5" height="${h}" fill="${c.accent}" opacity="0.1"/>`);
  for(let by=1;by<nbY;by++)out.push(`<rect x="${x0}" y="${f1(y0+by*bh-2.5)}" width="${w}" height="5" fill="${c.accent}" opacity="0.1"/>`);
  const total=cells.length||1;
  const lit=clamp(c.claims||0,0,Math.min(total,420));
  const mine=c.token%total;
  const lr=ER(c,'lit');
  const chosen=new Set();
  let guard=0;
  while(chosen.size<lit&&guard<lit*6+40){chosen.add(Math.floor(lr()*total));guard++;}
  chosen.delete(mine);
  let d='';
  chosen.forEach((i)=>{const q=cells[i];if(q)d+='M'+f1(q[0])+' '+f1(q[1])+'h5v6h-5Z';});
  if(d)out.push(`<path d="${d}" fill="${mix(c.bg,'#ffffff',0.4)}" opacity="0.85"/>`);
  const me=cells[mine]||[256,240];
  if(p.glow)out.push(`<circle cx="${f1(me[0]+2.5)}" cy="${f1(me[1]+3)}" r="22" fill="${c.accent}" opacity="0.24"/>`);
  out.push(`<rect x="${f1(me[0]-1)}" y="${f1(me[1]-1)}" width="8" height="9" fill="${c.accent}"/>`);
  out.push(`<circle cx="${f1(me[0]+3)}" cy="${f1(me[1]+3)}" r="30" fill="none" stroke="${c.accent}" stroke-width="1.6" opacity="0.7"/>`);
  out.push(txt(x0,42,lit+' WINDOWS LIT OF '+(c.total||total)+'  ·  ONE IS YOURS',{f:c.ink,s:9,ls:3,op:0.7}));
  out.push(txt(x0+w,42,hhmm(c)+' UTC',{f:c.accent,s:10,ls:2,an:'end',w:700}));
  out.push(placeFoot(c,c.ink,446,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'street_plaque',name:'Street Plaque',fam:'PLACE',tier:1,
 note:'enamel on the corner of the building it happened in',
 params:[{k:'shape',l:'Plaque',t:'select',o:['rounded','cut corner','oval'],d:'rounded'},
         {k:'chips',l:'Enamel chips',t:'range',min:0,max:14,d:5}],
 // The street is the event. The wear on the enamel is the token.
 render(p,c){const tr=TR(c,'plq');const out=[];
  const bx=42,by=118,bw=428,bh=246;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.16)}"/>`);
  for(let y=0;y<512;y+=44)out.push(`<line x1="0" y1="${y}" x2="512" y2="${y}" stroke="${c.ink}" stroke-width="1" opacity="0.08"/>`);
  const body=c.ink,edge=c.accent;
  if(p.shape==='oval'){out.push(`<ellipse cx="256" cy="${by+bh/2}" rx="${bw/2}" ry="${bh/2}" fill="${body}"/>`);
   out.push(`<ellipse cx="256" cy="${by+bh/2}" rx="${bw/2-14}" ry="${bh/2-14}" fill="none" stroke="${edge}" stroke-width="4"/>`);}
  else if(p.shape==='cut corner'){const k=26;
   out.push(`<path d="M${bx+k} ${by}h${bw-2*k}l${k} ${k}v${bh-2*k}l${-k} ${k}h${-(bw-2*k)}l${-k} ${-k}v${-(bh-2*k)}Z" fill="${body}"/>`);
   out.push(`<path d="M${bx+k+12} ${by+12}h${bw-2*k-24}l${k} ${k}v${bh-2*k-24}l${-k} ${k}h${-(bw-2*k-24)}l${-k} ${-k}v${-(bh-2*k-24)}Z" fill="none" stroke="${edge}" stroke-width="4"/>`);}
  else{out.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="16" fill="${body}"/>`);
   out.push(`<rect x="${bx+12}" y="${by+12}" width="${bw-24}" height="${bh-24}" rx="9" fill="none" stroke="${edge}" stroke-width="4"/>`);}
  out.push(txt(256,by+52,'DISTRICT '+pad2(1+(c.token%20)),{f:edge,s:12,ls:5,an:'middle',w:700}));
  const nm=up(c.place)||up(c.name)||'THE PLACE';
  out.push(txt(256,by+124,nm.slice(0,22),{f:c.bg,fam:'s',w:700,s:fit(nm.slice(0,22),356,0.58,46),an:'middle'}));
  out.push(`<line x1="${bx+56}" y1="${by+146}" x2="${bx+bw-56}" y2="${by+146}" stroke="${c.bg}" stroke-width="1" opacity="0.4"/>`);
  out.push(txt(256,by+178,placeTag(c),{f:c.bg,s:12,ls:2,an:'middle',op:0.85}));
  out.push(txt(256,by+204,up(c.date)||'DATE NOT RECORDED',{f:c.bg,s:9,ls:4,an:'middle',op:0.55}));
  const nc=clamp(Math.round(p.chips),0,14);
  for(let i=0;i<nc;i++){const q=[bx+tr()*bw,by+tr()*bh];
   out.push(`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(1.4+tr()*4)}" fill="${mix(c.bg,c.ink,0.4)}" opacity="${(0.4+tr()*0.5).toFixed(2)}"/>`);}
  out.push(`<circle cx="${bx+22}" cy="${by+22}" r="5" fill="${c.bg}" opacity="0.5"/>`);
  out.push(`<circle cx="${bx+bw-22}" cy="${by+22}" r="5" fill="${c.bg}" opacity="0.5"/>`);
  out.push(`<circle cx="${bx+22}" cy="${by+bh-22}" r="5" fill="${c.bg}" opacity="0.5"/>`);
  out.push(`<circle cx="${bx+bw-22}" cy="${by+bh-22}" r="5" fill="${c.bg}" opacity="0.5"/>`);
  out.push(txt(42,436,up(c.name||'EVENT').slice(0,32),{f:c.ink,fam:'s',s:18,w:700}));
  out.push(txt(470,436,'NO '+pad3(c.token),{f:c.accent,s:14,an:'end',w:700}));
  return wrap(out.join(''),c.bg);}},

{id:'milestone',name:'Milestone',fam:'PLACE',tier:1,
 note:'a stone at the roadside, carved with how far there is left',
 params:[{k:'dests',l:'Carved lines',t:'range',min:2,max:5,d:3},
         {k:'moss',l:'Moss',t:'range',min:0,max:10,d:4}],
 // The stone is the event. The distance still to go is the token.
 render(p,c){const er=ER(c,'ms'),tr=TR(c,'ms'),day=daylight(hourOf(c));const out=[];
  const gy=422;
  out.push(`<rect width="512" height="512" fill="${c.bg}"/>`);
  out.push(`<rect x="0" y="${gy}" width="512" height="${512-gy}" fill="${mix(c.bg,c.ink,0.2)}"/>`);
  out.push(groundShadow(256,gy+6,86,day,c.ink));
  const sx=146,sw=220,st=112;
  const stone=mix(c.ink,c.bg,0.28);
  out.push(`<path d="M${sx} ${gy}v-${gy-st-56}q0 -56 ${sw/2} -56q${sw/2} 0 ${sw/2} 56v${gy-st-56}Z" fill="${stone}"/>`);
  out.push(`<path d="M${sx} ${gy}v-${gy-st-56}q0 -56 ${sw/2} -56q${sw/2} 0 ${sw/2} 56" fill="none" stroke="${shade(stone,-0.28)}" stroke-width="3"/>`);
  out.push(`<path d="M${sx+14} ${gy}v-${gy-st-52}q0 -44 ${sw/2-14} -44" fill="none" stroke="${c.bg}" stroke-width="2" opacity="0.22"/>`);
  const carve=readable(stone,c.bg,c.ink);
  const nm=up(c.name||'EVENT');
  out.push(txt(256,st+18,nm.slice(0,16),{f:carve,fam:'s',w:700,s:fit(nm.slice(0,16),180,0.6,24),an:'middle'}));
  out.push(`<line x1="${sx+30}" y1="${st+30}" x2="${sx+sw-30}" y2="${st+30}" stroke="${carve}" stroke-width="1.6" opacity="0.55"/>`);
  const nd=clamp(Math.round(p.dests),2,5);
  for(let i=0;i<nd;i++){const y=st+64+i*44;
   const on=i===c.token%nd;
   out.push(txt(sx+26,y,on?(up(c.place)||'HERE').slice(0,10):stopName(er).split(' ')[0].slice(0,10),{f:on?c.accent:carve,s:14,ls:1.4,w:700,op:on?1:0.75}));
   out.push(txt(sx+sw-26,y,on?'0':String(1+((c.token*13+i*29)%88)),{f:on?c.accent:carve,s:18,an:'end',w:700,op:on?1:0.75}));
   out.push(txt(sx+sw-26,y+14,on?'YOU ARE HERE':'MILES',{f:on?c.accent:carve,s:7,ls:2,an:'end',op:on?0.9:0.45}));}
  const nm2=clamp(Math.round(p.moss),0,10);
  for(let i=0;i<nm2*3;i++){const q=[sx+tr()*sw,gy-tr()*tr()*180];
   out.push(`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(2+tr()*7)}" fill="${mix(c.accent,c.ink,0.5)}" opacity="${(0.1+tr()*0.2).toFixed(2)}"/>`);}
  out.push(txt(28,472,placeTag(c),{f:c.ink,s:10,ls:2,op:0.7}));
  out.push(txt(484,472,'STONE '+pad3(c.token),{f:c.accent,s:12,ls:2,an:'end',w:700}));
  return wrap(out.join(''),c.bg);}},

{id:'floor_plan',name:'Floor Plan',fam:'PLACE',tier:1,
 note:'the room it happened in, and the spot you stood on',
 params:[{k:'rooms',l:'Room splits',t:'range',min:2,max:6,d:4},
         {k:'grid',l:'Setting out grid',t:'toggle',d:true},
         {k:'dims',l:'Dimension lines',t:'toggle',d:true}],
 // The building is the event. Where you stood in it is the token.
 render(p,c){const er=ER(c,'fp'),tr=TR(c,'fp');const out=[];
  const x0=64,y0=88,w=384,h=300;
  out.push(`<rect width="512" height="512" fill="${c.bg}"/>`);
  if(p.grid){for(let i=0;i<=16;i++){out.push(`<line x1="${f1(x0-20+i*(w+40)/16)}" y1="${y0-20}" x2="${f1(x0-20+i*(w+40)/16)}" y2="${y0+h+20}" stroke="${c.ink}" stroke-width="0.4" opacity="0.16"/>`);}
   for(let i=0;i<=12;i++)out.push(`<line x1="${x0-20}" y1="${f1(y0-20+i*(h+40)/12)}" x2="${x0+w+20}" y2="${f1(y0-20+i*(h+40)/12)}" stroke="${c.ink}" stroke-width="0.4" opacity="0.16"/>`);}
  let rooms=[[x0,y0,w,h]];
  const ns=clamp(Math.round(p.rooms),2,6);
  for(let k=0;k<ns;k++){const next=[];
   for(const R of rooms){if(R[2]<86||R[3]<80||er()<0.2){next.push(R);continue;}
    if(R[2]>R[3]){const t=0.32+er()*0.36,cw=R[2]*t;next.push([R[0],R[1],cw,R[3]],[R[0]+cw,R[1],R[2]-cw,R[3]]);}
    else{const t=0.32+er()*0.36,ch=R[3]*t;next.push([R[0],R[1],R[2],ch],[R[0],R[1]+ch,R[2],R[3]-ch]);}}
   rooms=next;if(rooms.length>16)break;}
  out.push(`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${mix(c.bg,c.ink,0.05)}"/>`);
  const RN=['HALL','BAR','FLOOR','BACK','STAGE','STAIR','KITCHEN','OFFICE','STORE','YARD','BOOTH','LANDING'];
  rooms.forEach((R,i)=>{
   out.push(`<rect x="${f1(R[0])}" y="${f1(R[1])}" width="${f1(R[2])}" height="${f1(R[3])}" fill="none" stroke="${c.ink}" stroke-width="5"/>`);
   if(R[2]>64&&R[3]>48)out.push(txt(R[0]+R[2]/2,R[1]+R[3]/2+4,RN[i%RN.length],{f:c.ink,s:9,ls:2,an:'middle',op:0.5}));
   // a doorway in one wall, swung open
   const dw=Math.min(30,R[2]*0.4);
   const dx=R[0]+R[2]*0.3;
   out.push(`<rect x="${f1(dx)}" y="${f1(R[1]+R[3]-3)}" width="${f1(dw)}" height="6" fill="${c.bg}"/>`);
   out.push(`<path d="M${f1(dx)} ${f1(R[1]+R[3])}a${f1(dw)} ${f1(dw)} 0 0 1 ${f1(dw)} ${f1(-dw)}" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.5"/>`);});
  out.push(`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="none" stroke="${c.ink}" stroke-width="8"/>`);
  const R=rooms[c.token%Math.max(1,rooms.length)]||[x0,y0,w,h];
  const sx=R[0]+14+tr()*Math.max(4,R[2]-28),sy=R[1]+14+tr()*Math.max(4,R[3]-28);
  out.push(`<circle cx="${f1(sx)}" cy="${f1(sy)}" r="22" fill="${c.accent}" opacity="0.2"/>`);
  out.push(`<circle cx="${f1(sx)}" cy="${f1(sy)}" r="7" fill="${c.accent}"/>`);
  out.push(txt(sx+14,sy-12,'YOU STOOD HERE',{f:c.accent,s:9,ls:1.5,w:700}));
  if(p.dims){out.push(`<line x1="${x0}" y1="${y0-34}" x2="${x0+w}" y2="${y0-34}" stroke="${c.ink}" stroke-width="1" opacity="0.6"/>`);
   out.push(`<path d="M${x0} ${y0-38}v8M${x0+w} ${y0-38}v8" stroke="${c.ink}" stroke-width="1" opacity="0.6"/>`);
   out.push(txt(x0+w/2,y0-40,(18+(hashStr('d'+c.seed)%30))+'.'+(hashStr('e'+c.seed)%10)+' M',{f:c.ink,s:9,ls:1,an:'middle',op:0.7}));}
  out.push(txt(64,64,up(c.name||'EVENT').slice(0,30),{f:c.ink,fam:'s',s:20,w:700}));
  out.push(txt(448,64,'PLAN  ·  NO '+pad3(c.token),{f:c.accent,s:11,ls:2,an:'end',w:700}));
  out.push(txt(64,428,placeTag(c),{f:c.ink,s:9,ls:3,op:0.6}));
  out.push(txt(64,448,'SCALE 1:100  ·  NORTH IS UP  ·  NOT FOR CONSTRUCTION',{f:c.ink,s:8,ls:2,op:0.4}));
  return wrap(out.join(''),c.bg);}},

{id:'skyline_profile',name:'Skyline Profile',fam:'PLACE',tier:1,
 note:'the shape of the city against the sky at the hour it was kept',
 params:[{k:'layers',l:'Depth layers',t:'range',min:2,max:5,d:3},
         {k:'stars',l:'Stars when dark',t:'toggle',d:true}],
 // The skyline is the event. The lit tower is the token.
 render(p,c){const day=daylight(hourOf(c)),er=ER(c,'sky2');const out=[];
  const skyTop=mix(c.bg,c.ink,day.isNight?0.86:0.24);
  const skyBot=mix(c.bg,c.accent,day.isNight?0.22:0.42);
  const gid=uid(c,'skyg');
  out.push(`<defs>${linGrad(gid,[[0,skyTop],[1,skyBot]],0,0,0,1)}</defs>`);
  out.push(`<rect width="512" height="512" fill="url(#${gid})"/>`);
  if(p.stars&&day.isNight)out.push(starfield(er,256,150,190,geoOf(c).lat,hourOf(c),70,mix(c.bg,'#ffffff',0.65)));
  const sunY=402-day.height*300;
  out.push(`<circle cx="${f1(96+day.height*320)}" cy="${f1(sunY)}" r="${day.isNight?16:24}" fill="${mix(c.accent,'#ffffff',0.35)}" opacity="${day.isNight?0.6:0.9}"/>`);
  const nl=clamp(Math.round(p.layers),2,5);
  const allT=[];
  for(let li=nl-1;li>=0;li--){
   const base=330+li*26;
   const col=mix(c.ink,skyBot,li/nl*0.62);
   let x=-10;
   while(x<520){const bw=22+er()*54,bh=40+er()*(150-li*18);
    out.push(`<rect x="${f1(x)}" y="${f1(base-bh)}" width="${f1(bw-3)}" height="${f1(bh+40)}" fill="${col}"/>`);
    if(er()<0.3)out.push(`<rect x="${f1(x+bw*0.35)}" y="${f1(base-bh-18)}" width="4" height="18" fill="${col}"/>`);
    if(li===0)allT.push([x,base-bh,bw-3,bh]);
    x+=bw;}}
  const mineT=allT.length?c.token%allT.length:0;
  const T=allT[mineT]||[240,220,40,120];
  let d='';
  for(let wy=T[1]+9;wy<T[1]+T[3]-4;wy+=13)for(let wx=T[0]+6;wx<T[0]+T[2]-6;wx+=10)d+='M'+f1(wx)+' '+f1(wy)+'h5v7h-5Z';
  out.push(`<path d="${d}" fill="${c.accent}" opacity="0.9"/>`);
  out.push(`<rect x="${f1(T[0]-4)}" y="${f1(T[1]-6)}" width="${f1(T[2]+8)}" height="${f1(T[3]+8)}" fill="none" stroke="${c.accent}" stroke-width="2"/>`);
  out.push(`<rect x="0" y="418" width="512" height="94" fill="${c.bg}"/>`);
  out.push(txt(28,404,day.key+'  ·  '+hhmm(c)+' UTC  ·  TOWER '+pad3(c.token),{f:c.bg,s:9,ls:3,op:0.9}));
  out.push(placeFoot(c,c.ink,452,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'block_iso',name:'Block Isometric',fam:'PLACE',tier:1,
 note:'one city block built from the seed, one roof standing taller',
 params:[{k:'n',l:'Block grid',t:'range',min:3,max:6,d:4},
         {k:'roof',l:'Roof detail',t:'toggle',d:true}],
 // The block is the event. The building you were in is the token.
 render(p,c){const er=ER(c,'iso'),day=daylight(hourOf(c));const out=[];
  const n=clamp(Math.round(p.n),3,6),cell=22,s=3.4;
  const ox=256,oy=176;
  out.push(`<rect width="512" height="512" fill="${c.bg}"/>`);
  // ground slab
  const g0=iso(0,0,0,ox,oy,s),g1=iso(n*cell,0,0,ox,oy,s),g2=iso(n*cell,n*cell,0,ox,oy,s),g3=iso(0,n*cell,0,ox,oy,s);
  out.push(`<polygon points="${[g0,g1,g2,g3].map(q=>f1(q[0])+','+f1(q[1])).join(' ')}" fill="${mix(c.bg,c.ink,0.14)}"/>`);
  const mine=c.token%(n*n);
  const items=[];
  for(let gy=0;gy<n;gy++)for(let gx=0;gx<n;gx++){
   const i=gy*n+gx;
   const on=i===mine;
   const hgt=(on?26:8)+er()*30;
   items.push({gx,gy,i,on,hgt});}
  items.sort((a,b)=>(a.gx+a.gy)-(b.gx+b.gy));
  for(const it of items){
   const base=it.on?c.accent:mix(c.ink,c.bg,0.32+((it.gx*3+it.gy*5)%5)*0.06);
   out.push(box3d(it.gx*cell+3,it.gy*cell+3,0,cell-6,cell-6,it.hgt,ox,oy,s,base));
   if(p.roof&&it.hgt>22){const t=iso(it.gx*cell+cell/2,it.gy*cell+cell/2,it.hgt,ox,oy,s);
    out.push(`<circle cx="${f1(t[0])}" cy="${f1(t[1])}" r="2.6" fill="${shade(base,0.4)}"/>`);}
   if(it.on){const t=iso(it.gx*cell+cell/2,it.gy*cell+cell/2,it.hgt,ox,oy,s);
    out.push(`<line x1="${f1(t[0])}" y1="${f1(t[1])}" x2="${f1(t[0])}" y2="${f1(t[1]-46)}" stroke="${c.accent}" stroke-width="2"/>`);
    out.push(`<circle cx="${f1(t[0])}" cy="${f1(t[1]-52)}" r="7" fill="${c.accent}"/>`);
    out.push(txt(t[0]+14,t[1]-48,pad3(c.token),{f:c.accent,s:12,ls:1,w:700}));}}
  out.push(txt(28,60,'ONE BLOCK  ·  '+(n*n)+' ADDRESSES',{f:c.ink,fam:'s',s:20,w:700}));
  out.push(txt(484,60,day.key,{f:c.ink,s:9,ls:3,an:'end',op:0.55}));
  out.push(placeFoot(c,c.ink,448,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'fingerpost',name:'Fingerpost',fam:'PLACE',tier:1,
 note:'arms pointing everywhere, and one of them pointing home',
 params:[{k:'arms',l:'Arms',t:'range',min:3,max:6,d:4},
         {k:'side',l:'First arm side',t:'select',o:['auto','left','right'],d:'auto'}],
 // The post is the event. Which arm is yours is the token.
 render(p,c){const er=ER(c,'fp2'),day=daylight(hourOf(c));const out=[];
  const gy=444,px=256;
  out.push(`<rect width="512" height="512" fill="${c.bg}"/>`);
  out.push(`<rect x="0" y="${gy}" width="512" height="${512-gy}" fill="${mix(c.bg,c.ink,0.16)}"/>`);
  out.push(groundShadow(px,gy+6,60,day,c.ink));
  out.push(`<rect x="${px-8}" y="72" width="16" height="${gy-72}" fill="${c.ink}"/>`);
  out.push(`<circle cx="${px}" cy="66" r="16" fill="${c.accent}"/>`);
  const n=clamp(Math.round(p.arms),3,6);
  const mine=c.token%n;
  for(let i=0;i<n;i++){
   const y=118+i*54;
   const auto=p.side==='auto'?((c.token+i)%2===0):(p.side==='left');
   const left=auto;
   const on=i===mine;
   const L=180+er()*40;
   const col=on?c.accent:c.ink;
   const x1=left?px-L:px+L;
   const tip=left?x1-26:x1+26;
   out.push(`<path d="M${px} ${y-19}H${f1(x1)}L${f1(tip)} ${y}L${f1(x1)} ${y+19}H${px}Z" fill="${col}"/>`);
   const lbl=on?(up(c.place)||up(c.name)||'HERE'):stopName(er);
   out.push(txt(left?x1+14:x1-14,y+5,lbl.slice(0,16),{f:readable(col,c.bg,'#ffffff'),s:13,ls:1,w:700,an:left?'start':'end'}));
   out.push(txt(left?px-12:px+12,y+5,on?'0':String(1+((c.token*7+i*23)%42)),{f:readable(col,c.bg,'#ffffff'),s:11,an:left?'end':'start',op:0.8}));}
  out.push(txt(28,52,'FINGERPOST '+pad3(c.token),{f:c.accent,s:13,ls:3,w:700}));
  out.push(txt(484,52,placeTag(c),{f:c.ink,s:9,ls:2,an:'end',op:0.6}));
  out.push(txt(28,482,up(c.name||'EVENT').slice(0,34),{f:c.ink,fam:'s',s:18,w:700}));
  out.push(txt(484,482,up(c.date)||'',{f:c.ink,s:9,ls:2,an:'end',op:0.6}));
  return wrap(out.join(''),c.bg);}},

{id:'postmark',name:'Postmark',fam:'PLACE',tier:1,
 note:'struck once, at a place, at a time, and never struck again',
 params:[{k:'bars',l:'Killer bars',t:'range',min:0,max:9,d:6},
         {k:'ink',l:'Strike weight',t:'range',min:0,max:10,d:5}],
 // The town die is the event. The angle of the strike is the token.
 render(p,c){const tr=TR(c,'pm'),g=geoOf(c);const out=[];
  out.push(`<rect width="512" height="512" fill="${c.bg}"/>`);
  // the envelope under it
  out.push(`<rect x="34" y="96" width="444" height="300" fill="${mix(c.bg,c.ink,0.05)}" stroke="${c.ink}" stroke-width="1" stroke-opacity="0.4"/>`);
  out.push(`<path d="M34 96L256 258L478 96" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.22"/>`);
  const rot=(tr()-0.5)*22;
  const cx=180,cy=196,R=94;
  const w=1.6+(clamp(p.ink,0,10)/10)*2.6;
  const opq=(0.6+(clamp(p.ink,0,10)/10)*0.4).toFixed(2);
  out.push(`<g transform="rotate(${f1(rot)} ${cx} ${cy})" opacity="${opq}">`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c.ink}" stroke-width="${f1(w+1.4)}"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R-16}" fill="none" stroke="${c.ink}" stroke-width="${f1(w*0.7)}"/>`);
  const town=(up(c.place)||up(c.name)||'UNRECORDED').slice(0,22);
  out.push(ringText(uid(c,'pmr'),cx,cy,R-8,town+'  ·  '+town,{f:c.ink,s:11,ls:3}));
  out.push(txt(cx,cy-8,hhmm(c),{f:c.ink,s:26,ls:2,an:'middle',w:700}));
  out.push(txt(cx,cy+16,up(c.date)||'NO DATE',{f:c.ink,s:12,ls:2,an:'middle'}));
  out.push(txt(cx,cy+36,'NO '+pad3(c.token),{f:c.ink,s:9,ls:3,an:'middle',op:0.75}));
  const nb=clamp(Math.round(p.bars),0,9);
  for(let i=0;i<nb;i++){const y=cy-((nb-1)/2)*13+i*13;
   out.push(`<path d="M${cx+R+6} ${f1(y)}q46 -5 92 0t92 0" fill="none" stroke="${c.ink}" stroke-width="${f1(w+1)}" stroke-linecap="round"/>`);}
  out.push('</g>');
  // the stamp it cancelled
  out.push(`<rect x="358" y="122" width="98" height="118" fill="${c.accent}" opacity="0.9"/>`);
  out.push(bloom(ER(c,'pms'),368,140,78,mix(c.accent,c.ink,0.6),c.bg));
  out.push(txt(407,232,'MEMORY',{f:readable(c.accent,c.bg,c.ink),s:9,ls:2,an:'middle',w:700}));
  out.push(txt(34,436,up(c.name||'EVENT').slice(0,34),{f:c.ink,fam:'s',s:19,w:700}));
  out.push(txt(34,458,g.real?coordLabel(g):'PLACE OF POSTING NOT RECORDED',{f:c.ink,s:9,ls:3,op:0.62}));
  out.push(txt(478,450,'NO '+pad3(c.token),{f:c.accent,s:14,an:'end',w:700}));
  return wrap(out.join(''),c.bg);}},

// ================================= GLOBE =================================
{id:'terminator_globe',name:'Terminator Globe',fam:'GLOBE',tier:1,
 note:'the line between day and night, drawn for the hour it was kept',
 params:[{k:'grat',l:'Graticule step',t:'range',min:10,max:40,d:20},
         {k:'land',l:'Landmasses',t:'range',min:0,max:5,d:3},
         {k:'ring',l:'Limb ring',t:'toggle',d:true}],
 // The point and the hour are the event. The station you view it from is the token.
 render(p,c){const g=geoOf(c),tr=TR(c,'term'),er=ER(c,'term');const out=[];
  const cx=256,cy=250,R=176;
  const lat0=clamp(g.lat+(tr()-0.5)*26,-88,88),lon0=g.lon+(tr()-0.5)*34;
  const B=viewBasis(lat0,lon0);
  const ss=subSolar(c),S=v3.unit(ss.lat,ss.lon);
  const cid=uid(c,'tg');
  out.push(`<rect width="512" height="512" fill="${c.bg}"/>`);
  out.push(`<clipPath id="${cid}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>`);
  out.push(`<g clip-path="url(#${cid})">`);
  const night=mix(c.ink,'#000000',0.34),dayc=mix(c.bg,c.accent,0.4);
  out.push(bandFill(cx-R,cy-R,R*2,R*2,84,84,(u,v)=>{
    const sx=(u-0.5)*2,sy=(0.5-v)*2,rr=sx*sx+sy*sy;
    if(rr>1)return 0.99;
    const sz=Math.sqrt(1-rr);
    const P=[sx*B.X[0]+sy*B.Y[0]+sz*B.C[0],sx*B.X[1]+sy*B.Y[1]+sz*B.C[1],sx*B.X[2]+sy*B.Y[2]+sz*B.C[2]];
    return v3.dot(P,S)>0?0.99:0.25;},[night,dayc]));
  const nl=clamp(Math.round(p.land),0,5);
  for(let i=0;i<nl;i++){const q=ortho((er()-0.5)*150,(er()-0.5)*350,lat0,lon0,cx,cy,R);
   if(!q)continue;
   out.push(`<path d="${landmass(er,q[0],q[1],26+er()*54,4)}" fill="${c.ink}" opacity="0.22"/>`);}
  out.push(graticule(cx,cy,R,lat0,lon0,clamp(Math.round(p.grat),10,40),c.bg,0.8,0.34));
  out.push('</g>');
  if(p.ring)out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c.ink}" stroke-width="3"/>`);
  const me=ortho(g.lat,g.lon,lat0,lon0,cx,cy,R);
  if(me){out.push(`<circle cx="${f1(me[0])}" cy="${f1(me[1])}" r="20" fill="none" stroke="${c.accent}" stroke-width="2" opacity="0.8"/>`);
   out.push(`<circle cx="${f1(me[0])}" cy="${f1(me[1])}" r="6" fill="${c.accent}"/>`);
   out.push(`<line x1="${f1(me[0])}" y1="${f1(me[1])}" x2="${f1(me[0]+70)}" y2="${f1(me[1]-70)}" stroke="${c.accent}" stroke-width="1.2"/>`);
   out.push(txt(me[0]+76,me[1]-72,up(c.name||'HERE').slice(0,16),{f:c.accent,s:10,ls:1.5,w:700}));}
  const P=v3.unit(g.lat,g.lon);
  const lit=v3.dot(P,S)>0;
  out.push(txt(28,58,lit?'IN DAYLIGHT':'IN SHADOW',{f:c.accent,s:15,ls:4,w:700}));
  out.push(txt(28,78,hhmm(c)+' UTC  ·  DECLINATION '+declOf(c).toFixed(1)+'°',{f:c.ink,s:9,ls:2,op:0.62}));
  out.push(txt(484,58,g.real?coordLabel(g):'POSITION SEEDED',{f:c.ink,s:10,ls:1,an:'end',op:0.8}));
  out.push(txt(484,78,'NO '+pad3(c.token),{f:c.accent,s:13,an:'end',w:700}));
  out.push(txt(256,478,up(c.name||'EVENT').slice(0,36),{f:c.ink,fam:'s',s:19,w:700,an:'middle'}));
  out.push(txt(256,498,[c.date,c.place].filter(Boolean).map(up).join('  ·  '),{f:c.ink,s:9,ls:3,an:'middle',op:0.6}));
  return wrap(out.join(''),c.bg);}},

{id:'wire_globe',name:'Wire Globe',fam:'GLOBE',tier:1,
 note:'nothing but the grid and the point, which is all that is known',
 params:[{k:'grat',l:'Graticule step',t:'range',min:8,max:30,d:15},
         {k:'circle',l:'Small circle',t:'toggle',d:true}],
 // The point is the event. The radius of the circle drawn round it is the token.
 render(p,c){const g=geoOf(c);const out=[];
  const cx=256,cy=248,R=180;
  const lat0=clamp(g.lat*0.7,-80,80),lon0=g.lon;
  out.push(`<rect width="512" height="512" fill="${c.bg}"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${c.ink}" opacity="0.05"/>`);
  out.push(graticule(cx,cy,R,lat0,lon0,clamp(Math.round(p.grat),8,30),c.ink,0.9,0.42));
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c.ink}" stroke-width="2.4"/>`);
  // the equator and the prime meridian, drawn heavier
  const heavy=(la,lo)=>{let d='',pen=false;
   for(let t=-180;t<=180;t+=4){const q=la==null?ortho(t/2,lo,lat0,lon0,cx,cy,R):ortho(la,t,lat0,lon0,cx,cy,R);
    if(!q){pen=false;continue;}d+=(pen?'L':'M')+f1(q[0])+' '+f1(q[1]);pen=true;}
   return d?`<path d="${d}" fill="none" stroke="${c.ink}" stroke-width="1.8" opacity="0.8"/>`:'';};
  out.push(heavy(0,null));
  out.push(heavy(null,0));
  const rad=4+(c.token%9)*3.5;
  if(p.circle){let d='',pen=false;
   for(let i=0;i<=48;i++){const a=(i/48)*TAU;
    const la=g.lat+Math.sin(a)*rad,lo=g.lon+Math.cos(a)*rad/Math.max(0.2,Math.cos(g.lat*Math.PI/180));
    const q=ortho(clamp(la,-89,89),lo,lat0,lon0,cx,cy,R);
    if(!q){pen=false;continue;}d+=(pen?'L':'M')+f1(q[0])+' '+f1(q[1]);pen=true;}
   if(d)out.push(`<path d="${d}" fill="none" stroke="${c.accent}" stroke-width="2" opacity="0.9"/>`);}
  const me=ortho(g.lat,g.lon,lat0,lon0,cx,cy,R);
  if(me)out.push(markX(me[0],me[1],c.accent,11));
  out.push(txt(28,58,'EVERYTHING WITHIN '+Math.round(rad*111)+' KM',{f:c.accent,s:13,ls:2,w:700}));
  out.push(txt(28,78,'THE GRID IS TRUE. THE COASTLINES ARE NOT DRAWN.',{f:c.ink,s:8.5,ls:2,op:0.55}));
  out.push(placeFoot(c,c.ink,458,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'antipode',name:'Antipode',fam:'GLOBE',tier:1,
 note:'the place, and the exact spot on the far side of the world',
 params:[{k:'grat',l:'Graticule step',t:'range',min:15,max:45,d:30},
         {k:'thread',l:'Thread through',t:'toggle',d:true}],
 // Both points are the event. The lean of the pair is the token.
 render(p,c){const g=geoOf(c),tr=TR(c,'ant');const out=[];
  const R=118,cy=232;
  const alat=-g.lat,alon=((g.lon+360)%360)-180;
  const st=clamp(Math.round(p.grat),15,45);
  const lean=(tr()-0.5)*24;
  out.push(`<rect width="512" height="512" fill="${c.bg}"/>`);
  const drawGlobe=(cx,lat0,lon0,plat,plon,label,col)=>{
   let s=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${c.ink}" opacity="0.06"/>`;
   s+=graticule(cx,cy,R,lat0,lon0,st,c.ink,0.8,0.4);
   s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c.ink}" stroke-width="2.2"/>`;
   const q=ortho(plat,plon,lat0,lon0,cx,cy,R);
   if(q){s+=`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="7" fill="${col}"/>`;
    s+=`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="17" fill="none" stroke="${col}" stroke-width="1.6"/>`;}
   s+=txt(cx,cy+R+30,label,{f:c.ink,s:10,ls:3,an:'middle',op:0.75});
   return s;};
  out.push(drawGlobe(140,clamp(g.lat+lean,-88,88),g.lon,g.lat,g.lon,'THE PLACE',c.accent));
  out.push(drawGlobe(372,clamp(alat-lean,-88,88),alon,alat,alon,'THE FAR SIDE',c.ink));
  if(p.thread){out.push(`<path d="M258 ${cy}h-4M254 ${cy}h0" stroke="${c.accent}" stroke-width="0"/>`);
   out.push(`<line x1="140" y1="${cy}" x2="372" y2="${cy}" stroke="${c.accent}" stroke-width="1.6" stroke-dasharray="5 5" opacity="0.7"/>`);
   out.push(`<circle cx="256" cy="${cy}" r="5" fill="${c.bg}" stroke="${c.accent}" stroke-width="2"/>`);
   out.push(txt(256,cy-14,'STRAIGHT THROUGH',{f:c.accent,s:8,ls:2,an:'middle',w:700}));}
  out.push(txt(28,58,g.real?coordLabel(g):'POSITION SEEDED FROM THE EVENT',{f:c.ink,s:11,ls:1.5,w:700}));
  out.push(txt(28,78,g.real?(dms(alat,'N','S')+'  '+dms(alon,'E','W')):'AND ITS OPPOSITE',{f:c.ink,s:11,ls:1.5,op:0.6}));
  out.push(txt(484,58,'12742 KM APART',{f:c.accent,s:11,ls:2,an:'end',w:700}));
  out.push(txt(484,78,'NO '+pad3(c.token),{f:c.ink,s:11,an:'end',op:0.7}));
  out.push(placeFoot(c,c.ink,436,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'globe_gores',name:'Globe Gores',fam:'GLOBE',tier:1,
 note:'the world peeled into strips, ready to be pasted back onto a ball',
 params:[{k:'n',l:'Gores',t:'range',min:6,max:14,d:10},
         {k:'lift',l:'Lift the gore',t:'toggle',d:true}],
 // The gore the place falls in is the event. Its lift is the token.
 render(p,c){const g=geoOf(c),tr=TR(c,'gore');const out=[];
  const n=clamp(Math.round(p.n),6,14);
  const cy=252,H=300;
  const gw=470/n;
  const mineG=clamp(Math.floor(((g.lon+180)/360)*n),0,n-1);
  for(let i=0;i<n;i++){
   const cx=25+gw*(i+0.5);
   const on=i===mineG;
   const lift=(p.lift&&on)?-16-tr()*12:0;
   let d='';
   for(let k=0;k<=22;k++){const la=-90+(k/22)*180;
    const x=cx+(gw*0.46)*Math.cos((la*Math.PI)/180);
    d+=(k?'L':'M')+f1(x)+' '+f1(cy-((la)/90)*(H/2)+lift);}
   for(let k=22;k>=0;k--){const la=-90+(k/22)*180;
    const x=cx-(gw*0.46)*Math.cos((la*Math.PI)/180);
    d+='L'+f1(x)+' '+f1(cy-((la)/90)*(H/2)+lift);}
   out.push(`<path d="${d}Z" fill="${on?c.accent:mix(c.bg,c.ink,0.1)}" fill-opacity="${on?0.28:1}" stroke="${on?c.accent:c.ink}" stroke-width="${on?2.2:1}" opacity="${on?1:0.75}"/>`);
   for(let la=-60;la<=60;la+=30){
    const x=(gw*0.46)*Math.cos((la*Math.PI)/180);
    const y=cy-(la/90)*(H/2)+lift;
    out.push(`<line x1="${f1(cx-x)}" y1="${f1(y)}" x2="${f1(cx+x)}" y2="${f1(y)}" stroke="${on?c.accent:c.ink}" stroke-width="0.6" opacity="${on?0.6:0.3}"/>`);}
   out.push(`<line x1="${f1(cx)}" y1="${f1(cy-H/2+lift)}" x2="${f1(cx)}" y2="${f1(cy+H/2+lift)}" stroke="${on?c.accent:c.ink}" stroke-width="0.6" opacity="${on?0.6:0.28}"/>`);
   if(on){const py=cy-(clamp(g.lat,-88,88)/90)*(H/2)+lift;
    const px=cx+((((g.lon+180)%(360/n))/(360/n))-0.5)*2*(gw*0.46)*Math.cos((g.lat*Math.PI)/180);
    out.push(`<circle cx="${f1(px)}" cy="${f1(py)}" r="6" fill="${c.accent}"/>`);
    out.push(`<circle cx="${f1(px)}" cy="${f1(py)}" r="15" fill="none" stroke="${c.accent}" stroke-width="1.6"/>`);
    out.push(txt(cx,cy-H/2+lift-10,'GORE '+pad2(i+1),{f:c.accent,s:9,ls:1.5,an:'middle',w:700}));}}
  out.push(`<line x1="25" y1="${cy}" x2="495" y2="${cy}" stroke="${c.ink}" stroke-width="1" opacity="0.35" stroke-dasharray="6 6"/>`);
  out.push(txt(28,62,n+' GORES  ·  CUT AND PASTE TO REBUILD THE WORLD',{f:c.ink,s:9,ls:3,op:0.6}));
  out.push(placeFoot(c,c.ink,448,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'azimuthal_range',name:'Azimuthal Range',fam:'GLOBE',tier:1,
 note:'the world arranged by how far it is from this one place',
 params:[{k:'rings',l:'Range rings',t:'range',min:3,max:8,d:5},
         {k:'spokes',l:'Bearing spokes',t:'range',min:4,max:16,d:12},
         {k:'others',l:'Other places',t:'range',min:0,max:18,d:10}],
 // The centre is the event. The far places plotted around it are the token.
 render(p,c){const g=geoOf(c),tr=TR(c,'az');const out=[];
  const cx=256,cy=252,R=190;
  out.push(`<rect width="512" height="512" fill="${c.bg}"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${c.ink}" opacity="0.05"/>`);
  const nr=clamp(Math.round(p.rings),3,8);
  for(let i=1;i<=nr;i++){const r=(R*i)/nr;
   out.push(`<circle cx="${cx}" cy="${cy}" r="${f1(r)}" fill="none" stroke="${c.ink}" stroke-width="${i===nr?2:1}" opacity="${i===nr?0.8:0.4}" stroke-dasharray="${i===nr?'none':'4 5'}"/>`);
   out.push(txt(cx+5,cy-r+13,Math.round((20015*i)/nr)+' KM',{f:c.ink,s:8,ls:1,op:0.5}));}
  const ns=clamp(Math.round(p.spokes),4,16);
  for(let i=0;i<ns;i++){const a=(i/ns)*TAU-Math.PI/2;
   out.push(`<line x1="${cx}" y1="${cy}" x2="${f1(cx+Math.cos(a)*R)}" y2="${f1(cy+Math.sin(a)*R)}" stroke="${c.ink}" stroke-width="0.6" opacity="0.28"/>`);
   if(i%(Math.max(1,Math.round(ns/8)))===0)out.push(txt(cx+Math.cos(a)*(R+16),cy+Math.sin(a)*(R+16)+4,pad3(Math.round((i/ns)*360)),{f:c.ink,s:8,ls:1,an:'middle',op:0.55}));}
  const no=clamp(Math.round(p.others),0,18);
  const nr2=TR(c,'azn');
  for(let i=0;i<no;i++){
   const la=(tr()-0.5)*170,lo=(tr()-0.5)*358;
   const km=gcKm(g.lat,g.lon,la,lo),brg=initBearing(g.lat,g.lon,la,lo);
   const r=(clamp(km,0,20015)/20015)*R,a=(brg/360)*TAU-Math.PI/2;
   const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
   out.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="3" fill="${c.ink}" opacity="0.6"/>`);
   if(i%2===0)out.push(txt(x+6,y+3,stopName(nr2).split(' ')[0].slice(0,8),{f:c.ink,s:7,ls:0.5,op:0.42}));}
  out.push(`<circle cx="${cx}" cy="${cy}" r="10" fill="${c.accent}"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="24" fill="none" stroke="${c.accent}" stroke-width="2"/>`);
  out.push(txt(cx,cy+44,up(c.name||'HERE').slice(0,20),{f:c.accent,s:12,ls:2,an:'middle',w:700}));
  out.push(txt(28,58,'AZIMUTHAL EQUIDISTANT  ·  CENTRED ON THE EVENT',{f:c.ink,s:9,ls:3,op:0.6}));
  out.push(txt(484,58,'NO '+pad3(c.token),{f:c.accent,s:13,an:'end',w:700}));
  out.push(placeFoot(c,c.ink,466,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'tilted_globe',name:'Tilted Globe',fam:'GLOBE',tier:1,
 note:'the axis leans the way it leans, and your latitude is the lit band',
 params:[{k:'tilt',l:'Show the axis',t:'toggle',d:true},
         {k:'stars',l:'Stars behind',t:'range',min:0,max:160,d:90}],
 // The latitude band is the event. The spin phase is the token.
 render(p,c){const g=geoOf(c),er=ER(c,'tilt'),tr=TR(c,'tilt');const out=[];
  const cx=256,cy=252,R=168;
  const lon0=g.lon+(tr()*140-70);
  const lat0=14;
  out.push(`<rect width="512" height="512" fill="${c.bg}"/>`);
  const ns=clamp(Math.round(p.stars),0,160);
  if(ns)out.push(starfield(er,cx,cy,246,g.lat,hourOf(c),ns,mix(c.bg,c.ink,0.55)));
  out.push(`<g transform="rotate(-23.4 ${cx} ${cy})">`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${mix(c.bg,c.ink,0.12)}"/>`);
  out.push(graticule(cx,cy,R,lat0,lon0,15,c.ink,0.8,0.36));
  // the band of latitude the memory sits on
  let d='',pen=false;
  for(let lo=-180;lo<=180;lo+=4){const q=ortho(clamp(g.lat,-88,88),lo,lat0,lon0,cx,cy,R);
   if(!q){pen=false;continue;}d+=(pen?'L':'M')+f1(q[0])+' '+f1(q[1]);pen=true;}
  if(d)out.push(`<path d="${d}" fill="none" stroke="${c.accent}" stroke-width="3" opacity="0.95"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c.ink}" stroke-width="2.6"/>`);
  const me=ortho(g.lat,g.lon,lat0,lon0,cx,cy,R);
  if(me){out.push(`<circle cx="${f1(me[0])}" cy="${f1(me[1])}" r="6.5" fill="${c.accent}"/>`);
   out.push(`<circle cx="${f1(me[0])}" cy="${f1(me[1])}" r="16" fill="none" stroke="${c.accent}" stroke-width="1.6"/>`);}
  if(p.tilt){out.push(`<line x1="${cx}" y1="${cy-R-34}" x2="${cx}" y2="${cy+R+34}" stroke="${c.ink}" stroke-width="1.6" stroke-dasharray="7 5" opacity="0.7"/>`);
   out.push(`<circle cx="${cx}" cy="${f1(cy-R-34)}" r="4" fill="${c.ink}"/>`);
   out.push(`<circle cx="${cx}" cy="${f1(cy+R+34)}" r="4" fill="${c.ink}"/>`);}
  out.push('</g>');
  out.push(txt(28,58,'AXIAL TILT 23.4°  ·  MERIDIAN '+pad3(Math.round(((lon0+540)%360)-180+180))+'°',{f:c.ink,s:9,ls:2,op:0.6}));
  out.push(txt(28,78,g.real?('LATITUDE '+dms(g.lat,'N','S')):'LATITUDE SEEDED',{f:c.accent,s:13,ls:2,w:700}));
  out.push(txt(484,58,'NO '+pad3(c.token),{f:c.accent,s:13,an:'end',w:700}));
  out.push(txt(256,486,up(c.name||'EVENT').slice(0,36),{f:c.ink,s:11,ls:3,an:'middle',op:0.72}));
  return wrap(out.join(''),c.bg);}},

// ================================= COAST =================================
{id:'sounding_chart',name:'Sounding Chart',fam:'COAST',tier:1,
 note:'a chart of a made-up coast, with one real position on it',
 params:[{k:'sound',l:'Soundings',t:'range',min:10,max:60,d:34},
         {k:'buoys',l:'Buoys',t:'range',min:0,max:8,d:4},
         {k:'compass',l:'Rose',t:'toggle',d:true}],
 // The coast is the event. The soundings taken are the token survey.
 render(p,c){const er=ER(c,'sc'),tr=TR(c,'sc'),g=geoOf(c);const out=[];
  const x0=26,y0=54,w=460,h=350;
  out.push(sheet(x0,y0,w,h,mix(c.bg,c.accent,0.12),c.ink));
  const land=landmass(er,x0+w*0.24,y0+h*0.78,168,5);
  out.push(`<path d="${land}" fill="${mix(c.bg,c.ink,0.2)}" stroke="${c.ink}" stroke-width="1.8"/>`);
  for(let i=1;i<=3;i++)out.push(`<path d="${landmass(ER(c,'sc'),x0+w*0.24,y0+h*0.78,168+i*16,5)}" fill="none" stroke="${c.ink}" stroke-width="0.8" opacity="${0.4-i*0.09}" stroke-dasharray="3 4"/>`);
  const nsd=clamp(Math.round(p.sound),10,60);
  for(let i=0;i<nsd;i++){const q=[x0+12+tr()*(w-24),y0+12+tr()*(h-24)];
   const dep=(2+tr()*46).toFixed(tr()<0.4?1:0);
   out.push(txt(q[0],q[1],dep,{f:c.ink,s:8,ls:0.4,an:'middle',op:0.62}));}
  const nb=clamp(Math.round(p.buoys),0,8);
  for(let i=0;i<nb;i++){const q=[x0+30+er()*(w-60),y0+30+er()*(h-60)];
   const mineB=i===c.token%Math.max(1,nb);
   out.push(`<path d="M${f1(q[0])} ${f1(q[1]+8)}l6 -16h-12Z" fill="${mineB?c.accent:c.ink}"/>`);
   out.push(`<line x1="${f1(q[0])}" y1="${f1(q[1]+8)}" x2="${f1(q[0])}" y2="${f1(q[1]+14)}" stroke="${mineB?c.accent:c.ink}" stroke-width="1.4"/>`);
   out.push(txt(q[0]+9,q[1]+2,'FL '+(2+i),{f:mineB?c.accent:c.ink,s:7,ls:0.5,op:mineB?1:0.5}));}
  const [mx,my]=sheetPos(g,x0,y0,w,h);
  out.push(markX(mx,my,c.accent,12));
  out.push(txt(mx+18,my+22,g.real?coordLabel(g):'DEAD RECKONED',{f:c.accent,s:9,ls:1,w:700}));
  if(p.compass){const rx=x0+w-58,ry=y0+58;
   out.push(`<circle cx="${rx}" cy="${ry}" r="34" fill="${c.bg}" fill-opacity="0.6" stroke="${c.ink}" stroke-width="1"/>`);
   for(let i=0;i<16;i++){const a=(i/16)*TAU-Math.PI/2;
    out.push(`<line x1="${f1(rx+Math.cos(a)*(i%4?26:20))}" y1="${f1(ry+Math.sin(a)*(i%4?26:20))}" x2="${f1(rx+Math.cos(a)*34)}" y2="${f1(ry+Math.sin(a)*34)}" stroke="${c.ink}" stroke-width="${i%4?0.7:1.5}" opacity="0.7"/>`);}
   out.push(`<path d="M${rx} ${ry-28}l6 28l-6 8l-6 -8Z" fill="${c.accent}"/>`);}
  out.push(txt(x0,y0-12,'SOUNDINGS IN METRES AT CHART DATUM  ·  SURVEY '+pad3(c.token),{f:c.ink,s:8.5,ls:2,op:0.6}));
  out.push(placeFoot(c,c.ink,438,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'tide_curve',name:'Tide Curve',fam:'COAST',tier:1,
 note:'where the water stood at the hour it was kept',
 params:[{k:'span',l:'Hours shown',t:'range',min:12,max:48,d:24},
         {k:'fillt',l:'Fill the water',t:'toggle',d:true}],
 // The port and its range are the event. The hour marked is the memory hour.
 render(p,c){const er=ER(c,'tide');const out=[];
  const x0=42,y0=132,w=430,h=210;
  const span=clamp(Math.round(p.span),12,48);
  const per=12.42,phase=er()*TAU,rangeM=1.4+er()*5.6;
  const hr=hourOf(c);
  const level=(t)=>0.5+0.5*Math.sin((t/per)*TAU+phase)+0.06*Math.sin((t/6.21)*TAU+phase*2);
  const pts=[];
  for(let i=0;i<=120;i++){const t=(i/120)*span;
   pts.push([x0+(i/120)*w,y0+h-clamp(level(t),0,1.12)*h*0.86]);}
  let d='';pts.forEach((q,i)=>{d+=(i?'L':'M')+f1(q[0])+' '+f1(q[1]);});
  if(p.fillt)out.push(`<path d="${d}L${x0+w} ${y0+h}L${x0} ${y0+h}Z" fill="${c.accent}" opacity="0.22"/>`);
  out.push(`<path d="${d}" fill="none" stroke="${c.accent}" stroke-width="2.6"/>`);
  out.push(`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="none" stroke="${c.ink}" stroke-width="1.4"/>`);
  for(let i=0;i<=span;i+=Math.max(1,Math.round(span/12))){const tx=x0+(i/span)*w;
   out.push(`<line x1="${f1(tx)}" y1="${y0}" x2="${f1(tx)}" y2="${y0+h}" stroke="${c.ink}" stroke-width="0.5" opacity="0.22"/>`);
   out.push(txt(tx,y0+h+16,pad2((hr+i)%24)+'H',{f:c.ink,s:8,ls:0.5,an:'middle',op:0.55}));}
  for(let i=0;i<=4;i++){const gy=y0+h-(h*0.86*i)/4;
   out.push(`<line x1="${x0}" y1="${f1(gy)}" x2="${x0+w}" y2="${f1(gy)}" stroke="${c.ink}" stroke-width="0.5" opacity="0.22"/>`);
   out.push(txt(x0-8,gy+3,(rangeM*i/4).toFixed(1),{f:c.ink,s:8,an:'end',op:0.55}));}
  const nowL=clamp(level(0),0,1.12);
  const ny=y0+h-nowL*h*0.86;
  out.push(`<line x1="${x0}" y1="${f1(ny)}" x2="${x0+w}" y2="${f1(ny)}" stroke="${c.ink}" stroke-width="1.4" stroke-dasharray="5 4" opacity="0.7"/>`);
  out.push(`<circle cx="${x0}" cy="${f1(ny)}" r="7" fill="${c.accent}"/>`);
  out.push(txt(x0+12,ny-12,(nowL*rangeM).toFixed(2)+' M AT '+hhmm(c),{f:c.accent,s:12,ls:1,w:700}));
  const rising=level(0.5)>level(0);
  out.push(txt(42,100,rising?'FLOOD  ·  THE WATER WAS COMING IN':'EBB  ·  THE WATER WAS GOING OUT',{f:c.ink,fam:'s',s:19,w:700}));
  out.push(txt(42,118,'PORT OF '+(up(c.place)||up(c.name)||'NOWHERE NAMED').slice(0,26)+'  ·  RANGE '+rangeM.toFixed(1)+' M',{f:c.ink,s:9,ls:2,op:0.6}));
  out.push(txt(470,100,'NO '+pad3(c.token),{f:c.accent,s:14,an:'end',w:700}));
  out.push(placeFoot(c,c.ink,410,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'island_index',name:'Island Index',fam:'COAST',tier:1,
 note:'a whole archipelago from one seed, and yours is circled',
 params:[{k:'n',l:'Islands',t:'range',min:6,max:20,d:12},
         {k:'names',l:'Name them',t:'toggle',d:true}],
 // The archipelago is the event. Which island is yours is the token.
 render(p,c){const er=ER(c,'isl');const out=[];
  const n=clamp(Math.round(p.n),6,20);
  const cols=Math.ceil(Math.sqrt(n)),rowsN=Math.ceil(n/cols);
  const x0=36,y0=76,w=440,h=310;
  const cw=w/cols,chh=h/rowsN;
  out.push(`<rect x="${x0-10}" y="${y0-10}" width="${w+20}" height="${h+20}" fill="${mix(c.bg,c.accent,0.13)}"/>`);
  const mine=c.token%n;
  for(let i=0;i<n;i++){const gx=i%cols,gy=Math.floor(i/cols);
   const cx=x0+cw*(gx+0.5),cy=y0+chh*(gy+0.5);
   const on=i===mine;
   const rr=Math.min(cw,chh)*0.3;
   out.push(`<path d="${landmass(er,cx,cy,rr*1.28,4)}" fill="none" stroke="${c.ink}" stroke-width="0.7" opacity="0.3" stroke-dasharray="3 3"/>`);
   out.push(`<path d="${landmass(er,cx,cy,rr,5)}" fill="${on?c.accent:mix(c.bg,c.ink,0.28)}" stroke="${on?c.accent:c.ink}" stroke-width="${on?2.4:1.1}"/>`);
   if(p.names)out.push(txt(cx,cy+chh*0.42,(on?(up(c.place)||up(c.name)||'YOURS'):stopName(er).split(' ')[0]).slice(0,12),{f:on?c.accent:c.ink,s:on?10:8,ls:1,an:'middle',w:on?700:400,op:on?1:0.55}));
   if(on){out.push(`<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rr*1.7)}" ry="${f1(rr*1.5)}" fill="none" stroke="${c.accent}" stroke-width="2.4" transform="rotate(-7 ${f1(cx)} ${f1(cy)})"/>`);
    out.push(txt(cx,cy-rr*1.7-8,pad3(c.token),{f:c.accent,s:11,ls:1,an:'middle',w:700}));}}
  out.push(txt(36,58,n+' ISLANDS FROM ONE SEED',{f:c.ink,fam:'s',s:20,w:700}));
  out.push(txt(476,58,placeTag(c),{f:c.ink,s:9,ls:2,an:'end',op:0.6}));
  out.push(placeFoot(c,c.ink,436,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'harbour_plan',name:'Harbour Plan',fam:'COAST',tier:1,
 note:'the wall, the water inside it, and the berth you tied up at',
 params:[{k:'berths',l:'Berths',t:'range',min:5,max:16,d:10},
         {k:'wall',l:'Breakwater',t:'toggle',d:true}],
 // The harbour is the event. The berth you took is the token.
 render(p,c){const er=ER(c,'hb');const out=[];
  const x0=30,y0=56,w=452,h=344;
  out.push(`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${mix(c.bg,c.accent,0.2)}"/>`);
  // the land, coming in from the bottom
  out.push(`<path d="M${x0} ${y0+h}h${w}v-70q-${w*0.2} -20 -${w*0.34} 10q-${w*0.2} 22 -${w*0.46} -4Z" fill="${mix(c.bg,c.ink,0.24)}" stroke="${c.ink}" stroke-width="1.6"/>`);
  if(p.wall){const wy=y0+70;
   out.push(`<path d="M${x0+30} ${y0+h-90}q${w*0.1} -${h*0.5} ${w*0.42} -${h*0.44}q${w*0.3} 0 ${w*0.34} ${h*0.2}" fill="none" stroke="${c.ink}" stroke-width="11" stroke-linecap="round"/>`);
   out.push(`<path d="M${x0+30} ${y0+h-90}q${w*0.1} -${h*0.5} ${w*0.42} -${h*0.44}q${w*0.3} 0 ${w*0.34} ${h*0.2}" fill="none" stroke="${mix(c.bg,c.ink,0.4)}" stroke-width="5" stroke-linecap="round" stroke-dasharray="9 7"/>`);
   out.push(`<circle cx="${f1(x0+30)}" cy="${f1(y0+h-90)}" r="7" fill="${c.accent}"/>`);
   out.push(txt(x0+42,y0+h-92,'HARBOUR LIGHT',{f:c.accent,s:8,ls:2,w:700}));}
  const nb=clamp(Math.round(p.berths),5,16);
  const mine=c.token%nb;
  const py=y0+h-96;
  for(let i=0;i<nb;i++){const bx=x0+26+i*((w-60)/nb);
   const on=i===mine;
   out.push(`<rect x="${f1(bx)}" y="${f1(py)}" width="${f1((w-60)/nb-6)}" height="20" fill="${on?c.accent:c.ink}" opacity="${on?1:0.35}"/>`);
   out.push(txt(bx+3,py+34,pad2(i+1),{f:on?c.accent:c.ink,s:8,ls:0.5,op:on?1:0.5,w:on?700:400}));
   if(on){out.push(`<path d="M${f1(bx+6)} ${f1(py-8)}l${f1((w-60)/nb-18)} 0l-6 -16h-${f1((w-60)/nb-30)}Z" fill="${c.accent}"/>`);
    out.push(`<line x1="${f1(bx+((w-60)/nb-6)/2)}" y1="${f1(py-24)}" x2="${f1(bx+((w-60)/nb-6)/2)}" y2="${f1(py-56)}" stroke="${c.accent}" stroke-width="2"/>`);
    out.push(txt(bx+((w-60)/nb-6)/2,py-62,'BERTH '+pad2(i+1),{f:c.accent,s:9,ls:1.5,an:'middle',w:700}));}}
  for(let i=0;i<12;i++){const q=[x0+20+er()*(w-40),y0+20+er()*(h*0.5)];
   out.push(txt(q[0],q[1],(1+er()*14).toFixed(1),{f:c.ink,s:8,an:'middle',op:0.45}));}
  out.push(`<rect x="${x0+0.5}" y="${y0+0.5}" width="${w-1}" height="${h-1}" fill="none" stroke="${c.ink}" stroke-width="1.4"/>`);
  out.push(txt(x0,y0-12,'HARBOUR PLAN  ·  '+nb+' BERTHS  ·  '+placeTag(c),{f:c.ink,s:8.5,ls:2,op:0.6}));
  out.push(placeFoot(c,c.ink,436,c.accent));
  return wrap(out.join(''),c.bg);}},

{id:'shoreline_drift',name:'Shoreline Drift',fam:'COAST',tier:1,
 note:'the same coast surveyed again and again, moving each time',
 params:[{k:'surveys',l:'Surveys',t:'range',min:3,max:9,d:6},
         {k:'labels',l:'Date the lines',t:'toggle',d:true}],
 // The coast is the event. The survey that is yours is the token.
 render(p,c){const out=[];
  const cx=256,cy=252;
  const n=clamp(Math.round(p.surveys),3,9);
  const mine=c.token%n;
  out.push(`<rect width="512" height="512" fill="${c.bg}"/>`);
  out.push(`<rect x="26" y="52" width="460" height="352" fill="${mix(c.bg,c.accent,0.1)}"/>`);
  for(let i=n-1;i>=0;i--){
   const r=ER(c,'drift'+i);
   const on=i===mine;
   const t=i/(n-1||1);
   out.push(`<path d="${landmass(r,cx-24+t*44,cy+10-t*22,120+t*40,5)}" fill="${on?c.accent:c.ink}" fill-opacity="${on?0.2:0.05}" stroke="${on?c.accent:c.ink}" stroke-width="${on?2.8:1}" opacity="${on?1:0.42}" stroke-dasharray="${on?'none':'5 4'}"/>`);
   if(p.labels){const ly=90+i*((300)/n);
    out.push(`<line x1="440" y1="${f1(ly)}" x2="466" y2="${f1(ly)}" stroke="${on?c.accent:c.ink}" stroke-width="${on?3:1.4}" opacity="${on?1:0.45}" stroke-dasharray="${on?'none':'5 4'}"/>`);
    out.push(txt(434,ly+4,'SURVEY '+pad2(i+1),{f:on?c.accent:c.ink,s:on?10:8.5,ls:1,an:'end',w:on?700:400,op:on?1:0.55}));}}
  out.push(`<rect x="26" y="52" width="460" height="352" fill="none" stroke="${c.ink}" stroke-width="1.4"/>`);
  out.push(txt(26,42,n+' SURVEYS OF ONE COAST  ·  YOURS IS '+pad2(mine+1),{f:c.ink,s:9,ls:3,op:0.62}));
  out.push(placeFoot(c,c.ink,438,c.accent));
  return wrap(out.join(''),c.bg);}},
];
