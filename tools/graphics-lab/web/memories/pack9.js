// MEMORIES renderer engine, expansion pack 9: INSTRUMENT AND SPECIMEN.
//
// Fifty directions in the language of measurement and collection. A drawer of
// pinned moths, a spectrum plate, a board with one live trace, a drum with the
// pen sitting exactly where it was when this token was kept.
//
// WHAT THE PACK IS FOR
//   Every direction answers one question concretely: which one is yours. Which
//   specimen in the drawer carries the label, which spectral line is bright,
//   which trace on the board carries signal, what the gauge reads, where the
//   pen was when you arrived, which part is exploded out. The event owns the
//   collection. The token owns the single element that is lit.
//
// THREE HOUSE LAWS THIS PACK LEANS ON HARDEST
//   1. Determinism. Every stream is built from c.seed, c.token or c.wallet.
//      Time is hourOf(c), the hour recorded onchain at claim, never a clock.
//      A pen parked at 07 is parked at 07 forever.
//   2. Restraint. Hairlines, small mono annotation, generous ground, and one
//      accent spent on a single element rather than sprinkled over the plate.
//      A good specimen plate looks printed in 1890 and is still legible.
//   3. Budget and legibility. Texture loops accumulate into one path rather
//      than ten thousand nodes, and nothing is annotated below eight pixels,
//      because at thumbnail size everything smaller turns to mud.
//
// Every latin-looking name in here is invented from a syllable table. Nothing
// in this pack reports a finding, a place or a person that exists.
import {txt, wrap, fit, pad3, ri, pick, clamp, RNG, hashStr, esc, identicon, barcode, perfRow, lumFn} from './core.js';
import {mix as _mix, shade as _shade, luma as _luma, readable as _readable, hourOf, hhmm, pad2, geoOf, coordLabel, daylight, noise2d, linGrad, radGrad, uid} from './helpers2.js';

// ---------------------------------------------------------------- colour
/// A creator can hand us '#fff' as easily as '#ffffff'. Normalise once, here,
/// so no colour helper ever sees a length it cannot parse. A shorthand hex
/// that slips through turns into NaN channels and draws nothing at all.
const HX = (h) => {
  const s = String(h == null ? '' : h).trim().replace('#', '');
  if (/^[0-9a-fA-F]{3}$/.test(s)) return '#' + s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  if (/^[0-9a-fA-F]{6}$/.test(s)) return '#' + s;
  if (/^[0-9a-fA-F]{8}$/.test(s)) return '#' + s.slice(0, 6);
  return '#808080';
};
const mix = (a, b, t) => _mix(HX(a), HX(b), t);
const shade = (a, t) => _shade(HX(a), t);
const luma = (a) => _luma(HX(a));
const readable = (g, a, b) => _readable(HX(g), HX(a), HX(b));

const F = (n) => Math.round(n * 10) / 10;
const I = (n) => Math.round(n);

const HAIR9 = 0.9, FINE9 = 0.6, RULE9 = 1.5;

/// The instrument palette. The creator picks three colours and any of them can
/// arrive with no contrast against the others, so ink and accent are pushed
/// away from the ground until both are legible. Everything downstream reads
/// from here rather than from c.bg directly.
function p9plate(c) {
  const bg = HX(c.bg);
  const light = luma(bg) > 0.5;
  let ink = HX(c.ink);
  if (Math.abs(luma(ink) - luma(bg)) < 0.32) ink = light ? shade(ink, -0.62) : shade(ink, 0.68);
  let acc = HX(c.accent);
  if (Math.abs(luma(acc) - luma(bg)) < 0.26) acc = light ? shade(acc, -0.48) : shade(acc, 0.55);
  if (Math.abs(luma(acc) - luma(ink)) < 0.10) acc = light ? shade(acc, 0.28) : shade(acc, -0.24);
  return {
    bg, ink, acc, light,
    faint: mix(bg, ink, 0.16),
    mid: mix(bg, ink, 0.46),
    rule: mix(bg, ink, 0.62),
    card: mix(bg, light ? '#000000' : '#ffffff', 0.05),
    deep: mix(bg, ink, 0.86),
  };
}

// ------------------------------------------------------------- primitives
const p9line = (x1, y1, x2, y2, s, w, o) =>
  `<line x1="${F(x1)}" y1="${F(y1)}" x2="${F(x2)}" y2="${F(y2)}" stroke="${s}" stroke-width="${w == null ? HAIR9 : w}"${o != null ? ` opacity="${o}"` : ''}/>`;
const p9rect = (x, y, w, h, f, s, sw, o) =>
  `<rect x="${F(x)}" y="${F(y)}" width="${F(Math.max(0, w))}" height="${F(Math.max(0, h))}" fill="${f || 'none'}"${s ? ` stroke="${s}" stroke-width="${sw == null ? HAIR9 : sw}"` : ''}${o != null ? ` opacity="${o}"` : ''}/>`;
const p9circ = (x, y, r, f, s, sw, o) =>
  `<circle cx="${F(x)}" cy="${F(y)}" r="${F(Math.max(0, r))}" fill="${f || 'none'}"${s ? ` stroke="${s}" stroke-width="${sw == null ? HAIR9 : sw}"` : ''}${o != null ? ` opacity="${o}"` : ''}/>`;
const p9path = (d, f, s, sw, o) =>
  `<path d="${d}" fill="${f || 'none'}"${s ? ` stroke="${s}" stroke-width="${sw == null ? HAIR9 : sw}" stroke-linejoin="round"` : ''}${o != null ? ` opacity="${o}"` : ''}/>`;
const p9poly = (pts, f, s, sw, o) =>
  `<polygon points="${pts.map((q) => F(q[0]) + ',' + F(q[1])).join(' ')}" fill="${f || 'none'}"${s ? ` stroke="${s}" stroke-width="${sw == null ? HAIR9 : sw}" stroke-linejoin="round"` : ''}${o != null ? ` opacity="${o}"` : ''}/>`;

const UP9 = (s) => String(s == null ? '' : s).toUpperCase();
/// Size a creator string to a width. Never trust a fixed font size: the same
/// slot holds a one character name and a forty character one.
const p9fit = (s, w, cap, min) => F(Math.max(min == null ? 7 : min, Math.min(cap, fit(String(s), w, 0.60, cap))));

// ------------------------------------------------------------------ seeds
/// The event stream. Every token of one event sees the same collection drawn
/// from this, which is what makes siblings a family rather than strangers.
const p9evt = (c, tag) => RNG(hashStr('p9:' + tag + ':' + c.seed));
/// The token stream, for the one element that belongs to this collector.
const p9tok = (c, tag) => RNG(hashStr('p9:' + tag + ':' + c.seed + ':' + c.token));
/// The holder stream. A form seeded here is provably that wallet's.
const p9wal = (c, tag) => RNG(hashStr('p9:' + tag + ':' + String(c.wallet || '0x0').toLowerCase()));

/// Which element of a set of n belongs to this token. Always this, never
/// `c.token % n`: a raw modulo aliases hard, and tokens 20, 200 and 317 all
/// landed on the same trace of a nine net board. Siblings have to look
/// different, and a hash spreads where a modulo repeats.
const p9pick = (c, tag, n) => (n <= 1 ? 0 : hashStr('p9sel:' + tag + ':' + c.seed + ':' + c.token) % n);

/// geoOf() treats a recorded 0,0 as real, because zero is a number. A plate
/// that prints "0 degrees 00 N  0 degrees 00 E" is printing a hole, so treat
/// the null island as no coordinates and say so instead.
const p9geo = (c) => {
  const g = geoOf(c);
  return g.real && Math.abs(g.lat) < 1e-9 && Math.abs(g.lon) < 1e-9 ? { lat: g.lat, lon: g.lon, real: false } : g;
};

const p9total = (c) => Math.max(1, c.total || c.claims || c.token || 1);
const p9short = (c) => {
  const w = String(c.wallet || '');
  return w.length > 10 ? UP9(w.slice(2, 6) + w.slice(-4)) : UP9(w.replace('0x', '')) || '000000';
};

// -------------------------------------------------------------- furniture
/// The border every plate in this pack shares: one rule and one hairline
/// inside it. Two lines, no ornament.
const p9frame = (P, m, gap) =>
  p9rect(m, m, 512 - 2 * m, 512 - 2 * m, 'none', P.rule, HAIR9) +
  p9rect(m + gap, m + gap, 512 - 2 * (m + gap), 512 - 2 * (m + gap), 'none', P.faint, FINE9);

/// The bottom-left label block: title set to fit, metadata line, accession.
/// Returns markup only, so a caller can put it anywhere it has room.
function p9label(c, P, x, y, w, o) {
  const opt = o || {};
  const name = UP9(c.name) || (opt.fallback || 'UNTITLED');
  const out = [txt(x, y, name, { f: P.ink, fam: opt.fam || 's', w: 600, s: p9fit(name, w, opt.cap || 21, 9) })];
  const meta = [UP9(c.date), UP9(c.place)].filter(Boolean).join('    ');
  if (meta) out.push(txt(x, y + 15, meta, { f: P.mid, s: p9fit(meta, w, 9, 6.8), ls: 1.4 }));
  const acc = 'NO ' + pad3(c.token) + ' OF ' + pad3(p9total(c));
  out.push(txt(x, y + (meta ? 29 : 16), acc, { f: opt.accCol || P.mid, s: 8.6, ls: 1.6 }));
  return out.join('');
}

/// A rubber stamp, used sparingly and only where an archive would use one.
function p9stamp(x, y, w, h, lbl, col, rot) {
  return `<g transform="rotate(${rot == null ? -7 : rot} ${F(x + w / 2)} ${F(y + h / 2)})">` +
    p9rect(x, y, w, h, 'none', col, 1.7, 0.85) +
    txt(x + w / 2, y + h / 2 + 3.4, lbl, { f: col, s: p9fit(lbl, w - 10, 11, 7), an: 'middle', ls: 1.5, op: 0.85 }) +
    `</g>`;
}

/// Diagonal section hatching inside a rectangle. The first version clipped the
/// lines by hand and got the arithmetic wrong, so the hatch silently drew
/// nothing on half the plates. A clip rect cannot be got wrong.
function p9hatch(x, y, w, h, step, col, sw, dir) {
  if (w <= 0 || h <= 0) return '';
  const k = dir === -1 ? -1 : 1;
  const id = 'h9' + [I(x), I(y), I(w), I(h), I(step), k > 0 ? 'a' : 'b'].join('_').replace(/-/g, 'n');
  let d = '';
  for (let i = -h; i < w + h; i += step) {
    d += 'M' + F(x + i) + ' ' + F(y) + 'L' + F(x + i + k * h) + ' ' + F(y + h);
  }
  return `<clipPath id="${id}">${p9rect(x, y, w, h, '#000')}</clipPath>` +
    `<g clip-path="url(#${id})">${p9path(d, 'none', col, sw == null ? FINE9 : sw)}</g>`;
}

/// A scale bar. Instruments earn their look from the small print beside them.
function p9scalebar(x, y, w, lbl, P, s) {
  const n = 4, seg = w / n;
  let out = p9line(x, y, x + w, y, P.mid, 1.1);
  for (let i = 0; i <= n; i++) out += p9line(x + i * seg, y - 3, x + i * seg, y + 3, P.mid, 1.1);
  for (let i = 0; i < n; i += 2) out += p9rect(x + i * seg, y - 2.4, seg, 4.8, P.mid, null, 0, 0.9);
  out += txt(x + w / 2, y + 13, lbl, { f: P.mid, s: 8.4, an: 'middle', ls: 1.4 });
  return out;
}

// ---------------------------------------------------------- invented names
const GEN9 = ['ALETHA', 'CORDINA', 'VESPERIS', 'NYXELLA', 'HALYMERA', 'OMBRIA', 'SPERANTIA', 'CALYXIS', 'MORVELLA', 'TESSARIA', 'LUMICORA', 'BRINTHIA'];
const SPE9 = ['MINUTA', 'BOREALIS', 'VESPERA', 'STRIGATA', 'TENUIS', 'CLARIA', 'NOCTURNA', 'PALLIDA', 'SERRATA', 'AURELIA', 'CINEREA', 'LONGIPES'];
/// An invented binomial for a plate label. Fixed per event, so the whole run
/// is one species and the token is one individual of it.
const p9binom = (c, tag) => {
  const r = p9evt(c, 'name:' + tag);
  return pick(r, GEN9) + ' ' + pick(r, SPE9);
};

// ============================================================== SPECIMEN
/// One pinned insect: a symmetric body drawn once and mirrored, so the animal
/// is bilaterally correct the way a real pinned specimen is. Colours come in
/// from the caller so the same form can be drawn as a shadow and as itself.
function p9insect(rng, s, bodyC, wingC, lineC) {
  const w1 = (0.46 + rng() * 0.28) * s, h1 = (0.40 + rng() * 0.14) * s;
  const w2 = (0.30 + rng() * 0.18) * s, h2 = (0.32 + rng() * 0.14) * s;
  const notch = 0.55 + rng() * 0.3;
  const half =
    p9path(`M0 ${F(-h1 * 0.74)}C${F(-w1 * 0.9)} ${F(-h1 * 1.02)} ${F(-w1)} ${F(-h1 * notch * 0.3)} 0 ${F(h1 * 0.06)}Z`, wingC, lineC, FINE9) +
    p9path(`M0 ${F(h1 * 0.04)}C${F(-w2)} ${F(h2 * 0.2)} ${F(-w2 * 0.82)} ${F(h2 * 0.94)} 0 ${F(h2 * 0.78)}Z`, wingC, lineC, FINE9);
  const marks = [];
  const nm = 2 + (rng() * 3 | 0);
  for (let i = 0; i < nm; i++) {
    const mx = -w1 * (0.30 + rng() * 0.5), my = -h1 * (0.10 + rng() * 0.62);
    marks.push(p9circ(mx, my, s * (0.03 + rng() * 0.035), lineC, null, 0, 0.42));
  }
  const ant = p9path(`M0 ${F(-h1 * 0.66)}C${F(-s * 0.10)} ${F(-h1 * 0.95)} ${F(-s * 0.20)} ${F(-h1 * 1.05)} ${F(-s * 0.26)} ${F(-h1 * 1.16)}`, 'none', lineC, FINE9);
  const wingG = half + marks.join('') + ant;
  return `<g>${wingG}<g transform="scale(-1,1)">${wingG}</g>` +
    `<ellipse cx="0" cy="${F(h2 * 0.10)}" rx="${F(s * 0.055)}" ry="${F(h2 * 0.72)}" fill="${bodyC}"/>` +
    p9circ(0, -h1 * 0.68, s * 0.062, bodyC) + `</g>`;
}

/// A pressed sprig: a stem with alternating leaves, one node per step. The
/// species is the event's, the number of nodes is the token's.
function p9sprig(rng, x, y, len, nodes, lean, leafC, stemC) {
  let d = 'M' + F(x) + ' ' + F(y);
  const pts = [];
  for (let i = 1; i <= 16; i++) {
    const t = i / 16;
    const px = x + Math.sin(t * 1.9) * lean * len * 0.14, py = y - len * t;
    d += 'L' + F(px) + ' ' + F(py);
    pts.push([px, py, t]);
  }
  const out = [p9path(d, 'none', stemC, 1.3)];
  for (let i = 0; i < nodes; i++) {
    const t = 0.12 + (i / Math.max(1, nodes - 1)) * 0.82;
    const idx = clamp(I(t * 15), 0, 15);
    const q = pts[idx], side = i % 2 ? 1 : -1;
    const lw = len * (0.30 - 0.13 * t) * (0.8 + rng() * 0.4), lh = len * 0.085 * (0.8 + rng() * 0.5);
    const tipx = q[0] + side * lw, tipy = q[1] - lh * 1.5;
    out.push(p9path(`M${F(q[0])} ${F(q[1])}C${F(q[0] + side * lw * 0.4)} ${F(q[1] - lh * 1.9)} ${F(tipx - side * lw * 0.2)} ${F(tipy - lh * 0.3)} ${F(tipx)} ${F(tipy)}` +
      `C${F(tipx - side * lw * 0.35)} ${F(tipy + lh * 1.5)} ${F(q[0] + side * lw * 0.45)} ${F(q[1] + lh * 0.8)} ${F(q[0])} ${F(q[1])}Z`, leafC, stemC, FINE9, 0.92));
    out.push(p9path(`M${F(q[0])} ${F(q[1])}L${F(tipx)} ${F(tipy)}`, 'none', stemC, FINE9, 0.6));
  }
  return out.join('');
}

/// A logarithmic spiral shell, drawn as one path. Whorl count is the variable
/// a taxonomy plate actually sorts on.
function p9shell(cx, cy, r, whorls, tight, squash) {
  const steps = clamp(I(whorls * 22), 12, 200);
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * whorls * Math.PI * 2;
    const rr = r * Math.pow(tight, t / (Math.PI * 2));
    d += (i ? 'L' : 'M') + F(cx + rr * Math.cos(t)) + ' ' + F(cy + rr * Math.sin(t) * squash);
  }
  return d;
}

/// One feather: a closed vane, then barbs, then the rachis. Barbs alone drew a
/// needle rather than a feather at thumbnail size, so the vane outline carries
/// the silhouette and the barbs are texture inside it. Both accumulate into a
/// single path each, which is what keeps a fan of seven inside a few kilobytes.
function p9feather(x, y, len, wid, rng, rachisC, barbC, vaneC) {
  const n = clamp(I(len / 5), 12, 38);
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const w = wid * Math.sin(Math.pow(t, 0.56) * Math.PI) * (0.9 + rng() * 0.14);
    pts.push([y - len * t, w, len * 0.045 * (1 - t)]);
  }
  let vane = 'M' + F(x) + ' ' + F(y);
  for (const q of pts) vane += 'L' + F(x - q[1]) + ' ' + F(q[0] + q[2]);
  for (let i = pts.length - 1; i >= 0; i--) vane += 'L' + F(x + pts[i][1]) + ' ' + F(pts[i][0] + pts[i][2]);
  vane += 'Z';
  let barbs = '';
  for (const q of pts) {
    barbs += 'M' + F(x) + ' ' + F(q[0]) + 'L' + F(x - q[1]) + ' ' + F(q[0] + q[2]);
    barbs += 'M' + F(x) + ' ' + F(q[0]) + 'L' + F(x + q[1]) + ' ' + F(q[0] + q[2]);
  }
  return p9path(vane, vaneC || 'none', 'none', 0, 0.95) +
    p9path(barbs, 'none', barbC, 0.75, 0.6) +
    p9path('M' + F(x) + ' ' + F(y) + 'L' + F(x) + ' ' + F(y - len), 'none', rachisC, 1.7);
}

export const DIRECTIONS_PACK9 = [

// ---------------------------------------------------------------- SPECIMEN
{id:'spec_insect_drawer',name:'Pinned Drawer',fam:'SPECIMEN',tier:1,
 note:'the drawer belongs to the event, the labelled cell belongs to the token',
 params:[{k:'cols',l:'Columns',t:'range',min:3,max:5,d:4},{k:'tickets',l:'Label tickets',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'drawer'),out=[];
  const cols=clamp(I(p.cols==null?4:p.cols),3,5),rows=cols===3?3:4;
  const n=cols*rows,mine=hashStr('cell:'+c.seed+':'+c.token)%n;
  const m=44,W=512-2*m,H=340;
  out.push(p9rect(m-6,m-6,W+12,H+12,P.card,P.rule,RULE9));
  out.push(p9rect(m,m,W,H,'none',P.faint,FINE9));
  const cw=W/cols,ch=H/rows;
  let grid='';
  for(let i=1;i<cols;i++)grid+='M'+F(m+i*cw)+' '+F(m)+'L'+F(m+i*cw)+' '+F(m+H);
  for(let j=1;j<rows;j++)grid+='M'+F(m)+' '+F(m+j*ch)+'L'+F(m+W)+' '+F(m+j*ch);
  out.push(p9path(grid,'none',P.faint,FINE9));
  const day=daylight(hourOf(c)),dx=day.shadowDir*2.6;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const k=j*cols+i,cx=m+i*cw+cw/2,cy=m+j*ch+ch*0.44;
   const s=Math.min(cw,ch)*0.74,isMine=k===mine;
   const mk=(bC,wC,lC)=>p9insect(RNG(hashStr('bug:'+c.seed+':'+k)),s,bC,wC,lC);
   // The cast shadow is a blob, not a second copy of the animal. Sixteen
   // duplicated specimens doubled this drawing to 51KB for detail that is
   // invisible under thirteen percent opacity.
   out.push(`<ellipse cx="${F(cx+dx)}" cy="${F(cy+4)}" rx="${F(s*0.52)}" ry="${F(s*0.4)}" fill="${P.ink}" opacity="0.1"/>`);
   const wc=isMine?mix(P.acc,P.bg,0.22):mix(P.ink,P.bg,0.46+er()*0.18);
   out.push(`<g transform="translate(${F(cx)} ${F(cy)})">${mk(isMine?P.acc:mix(P.ink,P.bg,0.1),wc,mix(P.ink,P.bg,0.22))}</g>`);
   out.push(p9line(cx,cy-s*0.66,cx,cy+s*0.16,mix(P.ink,P.bg,0.4),FINE9));
   out.push(p9circ(cx,cy-s*0.66,1.7,mix(P.ink,P.bg,0.3)));
   if(p.tickets!==false){
    const ty=m+j*ch+ch-12,tw=cw*0.56;
    out.push(p9rect(cx-tw/2,ty-9,tw,12,P.bg,isMine?P.acc:P.faint,isMine?1.1:FINE9));
    if(isMine)out.push(txt(cx,ty,pad3(c.token),{f:P.acc,s:8.4,an:'middle',ls:1}));
    else out.push(p9path('M'+F(cx-tw*0.36)+' '+F(ty-5)+'L'+F(cx+tw*0.36)+' '+F(ty-5)+'M'+F(cx-tw*0.36)+' '+F(ty-1.6)+'L'+F(cx+tw*0.1)+' '+F(ty-1.6),'none',P.faint,FINE9));}}
  out.push(txt(m-6,28,p9binom(c,'bug'),{f:P.mid,fam:'s',s:12,ls:1}));
  out.push(txt(512-m+6,28,'DRAWER '+pad2(1+hashStr('dw:'+c.seed)%40),{f:P.mid,s:9,ls:2,an:'end'}));
  out.push(p9label(c,P,m-6,436,300,{fallback:'UNTITLED COLLECTION'}));
  out.push(txt(512-m+6,436,'PINNED',{f:P.mid,s:8.6,ls:2,an:'end'}));
  out.push(txt(512-m+6,452,hhmm(c),{f:P.acc,s:14,ls:1.6,an:'end'}));
  return wrap(out.join(''),P.bg);}},

{id:'spec_pressed_plate',name:'Pressed Plate',fam:'SPECIMEN',tier:1,
 note:'the species is the event, the number of nodes and the taped node are the token',
 params:[{k:'nodes',l:'Nodes',t:'range',min:3,max:9,d:6},{k:'tape',l:'Paper straps',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),wr=p9wal(c,'sprig'),out=[];
  out.push(p9rect(0,0,512,512,P.card));
  out.push(p9frame(P,26,7));
  const nodes=clamp(I(p.nodes==null?6:p.nodes),3,9);
  const lean=(hashStr('lean:'+c.seed)%100)/100-0.5;
  const leafC=mix(P.ink,P.bg,0.62),stemC=mix(P.ink,P.bg,0.24);
  out.push(`<g transform="translate(0 0)">${p9sprig(wr,196,392,268,nodes,lean,leafC,stemC)}</g>`);
  out.push(`<g transform="translate(0 0)">${p9sprig(p9wal(c,'sprig2'),286,392,206,Math.max(2,nodes-2),-lean,leafC,stemC)}</g>`);
  const markN=p9pick(c,'node',Math.max(1,nodes));
  const my=392-268*(0.12+(markN/Math.max(1,nodes-1))*0.82);
  out.push(p9circ(196+lean*16,my,13,'none',P.acc,1.2));
  out.push(p9line(196+lean*16+13,my,352,my,P.acc,FINE9));
  out.push(txt(356,my+3.4,'NODE '+pad2(markN+1),{f:P.acc,s:9,ls:1.4}));
  if(p.tape!==false){const ty=[262,336];
   for(const t of ty){const off=(hashStr('tp:'+c.token+':'+t)%18)-9;
    out.push(p9rect(178+off,t,52,15,mix(P.bg,P.ink,0.09),P.faint,FINE9,0.95));
    out.push(p9line(178+off,t+7.5,230+off,t+7.5,P.faint,FINE9,0.6));}}
  out.push(txt(44,66,p9binom(c,'plant'),{f:P.ink,fam:'s',s:15,ls:0.8}));
  out.push(p9line(44,74,220,74,P.faint,FINE9));
  out.push(txt(44,88,'PRESSED SHEET',{f:P.mid,s:8.6,ls:2}));
  out.push(p9label(c,P,44,432,268,{fallback:'UNTITLED PRESSING'}));
  out.push(p9scalebar(348,430,110,'SCALE',P));
  out.push(txt(468,458,pad3(c.token),{f:P.acc,s:16,an:'end',ls:1}));
  return wrap(out.join(''),P.bg);}},

{id:'spec_herbarium_sheet',name:'Herbarium Sheet',fam:'SPECIMEN',tier:1,
 note:'three fragments mounted, the token decides which one is marked as the type',
 params:[{k:'stamp',l:'Rarity stamp',t:'toggle',d:true},{k:'grid',l:'Mount grid',t:'toggle',d:false}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'herb'),out=[],g=p9geo(c);
  out.push(p9rect(0,0,512,512,P.card));
  out.push(p9frame(P,22,0));
  if(p.grid){let d='';for(let i=1;i<8;i++){d+='M'+F(22+i*58.5)+' 22L'+F(22+i*58.5)+' 490';d+='M22 '+F(22+i*58.5)+'L490 '+F(22+i*58.5);}
   out.push(p9path(d,'none',P.faint,FINE9,0.5));}
  const frag=[[128,336,190],[236,300,140],[318,362,168]];
  const typ=p9pick(c,'frag',3);
  frag.forEach((f,i)=>{
   const on=i===typ;
   out.push(p9sprig(RNG(hashStr('hb:'+c.seed+':'+i)),f[0],f[1],f[2],4+((hashStr('n'+c.seed+i)%4)),(i-1)*0.5,
    on?mix(P.acc,P.bg,0.5):mix(P.ink,P.bg,0.66),on?P.acc:mix(P.ink,P.bg,0.3)));
   if(on){out.push(p9rect(f[0]-46,f[1]-f[2]-14,92,f[2]+26,'none',P.acc,FINE9,0.6));
    out.push(txt(f[0],f[1]-f[2]-20,'TYPE',{f:P.acc,s:9,ls:2.4,an:'middle'}));}});
  for(let i=0;i<3;i++){const sx=100+i*116,sy=132+(er()*40|0);
   out.push(p9rect(sx,sy,30,11,mix(P.bg,P.ink,0.08),P.faint,FINE9,0.9));}
  const bx=280,by=386,bw=204,bh=88;
  out.push(p9rect(bx,by,bw,bh,P.bg,P.rule,1.1));
  out.push(p9line(bx,by+16,bx+bw,by+16,P.faint,FINE9));
  out.push(txt(bx+8,by+11.6,'HERBARIUM LABEL',{f:P.mid,s:8,ls:2}));
  out.push(txt(bx+8,by+31,p9binom(c,'herb'),{f:P.ink,fam:'s',s:p9fit(p9binom(c,'herb'),bw-16,13,8)}));
  const meta=[UP9(c.place)||'LOCALITY NOT GIVEN'];
  out.push(txt(bx+8,by+46,meta[0],{f:P.mid,s:p9fit(meta[0],bw-16,8.6,7),ls:1.2}));
  out.push(txt(bx+8,by+59,g.real?coordLabel(g):'COORDINATES WITHHELD',{f:P.mid,s:8.4,ls:1}));
  out.push(txt(bx+8,by+72,UP9(c.date)||'DATE NOT GIVEN',{f:P.mid,s:8.4,ls:1.2}));
  out.push(txt(bx+bw-8,by+72,'NO '+pad3(c.token),{f:P.acc,s:10,ls:1,an:'end'}));
  out.push(txt(30,60,UP9(c.name)||'UNTITLED SHEET',{f:P.ink,fam:'s',w:600,s:p9fit(UP9(c.name)||'UNTITLED SHEET',280,20,10)}));
  out.push(txt(30,76,'SHEET '+pad3(c.token)+' OF '+pad3(p9total(c)),{f:P.mid,s:8.6,ls:1.8}));
  if(p.stamp!==false&&(c.rarity==='EPIC'||c.rarity==='LEGENDARY'))
   out.push(p9stamp(56,394,120,40,c.rarity,P.acc,-8));
  return wrap(out.join(''),P.bg);}},

{id:'spec_mineral_card',name:'Mineral Card',fam:'SPECIMEN',tier:1,
 note:'the habit is the wallet, the lit facet is the token',
 params:[{k:'facets',l:'Facets',t:'range',min:5,max:9,d:7},{k:'table',l:'Property table',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),wr=p9wal(c,'min'),out=[];
  out.push(p9rect(0,0,512,512,P.card));
  out.push(p9frame(P,24,6));
  const n=clamp(I(p.facets==null?7:p.facets),5,9);
  const cx=256,cy=214,R=118;
  const pts=[];
  for(let i=0;i<n;i++){const a=(i/n)*Math.PI*2-Math.PI/2;const rr=R*(0.66+wr()*0.42);
   pts.push([cx+rr*Math.cos(a),cy+rr*Math.sin(a)*0.94]);}
  const top=[cx+(wr()-0.5)*40,cy-R*0.98];
  out.push(p9poly(pts,mix(P.ink,P.bg,0.74),P.ink,1.1));
  const lit=p9pick(c,'facet',n);
  for(let i=0;i<n;i++){
   const a=pts[i],b=pts[(i+1)%n];
   const tone=0.44+((i*3)%n)/n*0.34;
   out.push(p9poly([a,b,top],i===lit?mix(P.acc,P.bg,0.26):mix(P.ink,P.bg,tone),P.ink,FINE9));}
  out.push(p9poly(pts,'none',P.ink,1.2));
  const a=pts[lit],b=pts[(lit+1)%n];
  const mxp=(a[0]+b[0]+top[0])/3,myp=(a[1]+b[1]+top[1])/3;
  out.push(p9line(mxp,myp,404,150,P.acc,FINE9));
  out.push(p9circ(mxp,myp,3,P.acc));
  out.push(txt(408,153,'FACET '+pad2(lit+1),{f:P.acc,s:9,ls:1.4}));
  if(p.table!==false){
   const rows=[['FORM',pick(p9evt(c,'f1'),['PRISMATIC','TABULAR','BLADED','ACICULAR','BOTRYOIDAL'])],
    ['LUSTRE',pick(p9evt(c,'f2'),['VITREOUS','RESINOUS','SILKY','ADAMANTINE','WAXY'])],
    ['HABIT',pick(p9evt(c,'f3'),['TWINNED','MASSIVE','DRUSY','COLUMNAR','GRANULAR'])],
    ['FACETS',String(n)],['SPECIMEN','NO '+pad3(c.token)]];
   let y=356;
   out.push(p9line(48,344,464,344,P.rule,HAIR9));
   for(const r of rows){
    out.push(txt(48,y,r[0],{f:P.mid,s:8.6,ls:1.8}));
    out.push(txt(224,y,r[1],{f:r[0]==='SPECIMEN'?P.acc:P.ink,s:9.4,ls:1}));
    out.push(p9line(48,y+5,464,y+5,P.faint,FINE9,0.7));y+=21;}}
  out.push(txt(48,60,p9binom(c,'min'),{f:P.ink,fam:'s',s:15,ls:0.8}));
  out.push(txt(464,60,'MINERAL CARD',{f:P.mid,s:8.6,ls:2,an:'end'}));
  const nm=UP9(c.name)||'UNTITLED';
  out.push(txt(48,478,nm,{f:P.mid,s:p9fit(nm,300,10,7),ls:1.4}));
  out.push(txt(464,478,hhmm(c),{f:P.mid,s:10,ls:1.4,an:'end'}));
  return wrap(out.join(''),P.bg);}},

{id:'spec_feather_study',name:'Feather Study',fam:'SPECIMEN',tier:1,
 note:'one feather in the fan is drawn out and named, and it is this collector',
 params:[{k:'count',l:'Feathers',t:'range',min:5,max:9,d:7},{k:'fan',l:'Fan spread',t:'range',min:2,max:12,d:7}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'feath'),out=[];
  out.push(p9rect(0,0,512,512,P.card));
  out.push(p9frame(P,26,0));
  const n=clamp(I(p.count==null?7:p.count),5,9);
  const spread=clamp(I(p.fan==null?7:p.fan),2,12);
  const mine=p9pick(c,'feather',n);
  const baseY=400;
  for(let i=0;i<n;i++){
   const t=n===1?0.5:i/(n-1);
   // The swing is taken off the rotated tip, not the base. At the first
   // spread the outer feathers rotated their tips clean off the canvas.
   const rot=(t-0.5)*spread*4.6;
   const len=176+er()*62,wid=15+er()*7;
   const on=i===mine;
   const x=122+i*(268/(n-1||1));
   out.push(`<g transform="rotate(${F(rot)} ${F(x)} ${F(baseY)})">`+
    p9feather(x,baseY-(on?24:0),len+(on?24:0),wid,RNG(hashStr('ft:'+c.seed+':'+i)),
     on?P.acc:mix(P.ink,P.bg,0.16),on?mix(P.acc,P.bg,0.34):mix(P.ink,P.bg,0.36),
     on?mix(P.acc,P.bg,0.74):mix(P.ink,P.bg,0.8))+`</g>`);}
  const mxx=122+mine*(268/(n-1||1));
  out.push(p9circ(mxx,baseY-26,5,'none',P.acc,1.1));
  out.push(p9line(mxx,baseY-20,mxx,baseY+14,P.acc,FINE9,0.7));
  out.push(txt(mxx,baseY+26,'NO '+pad2(mine+1),{f:P.acc,s:9,ls:1.4,an:'middle'}));
  out.push(txt(42,62,p9binom(c,'bird'),{f:P.ink,fam:'s',s:15,ls:0.8}));
  out.push(txt(470,62,'REMEX STUDY',{f:P.mid,s:8.6,ls:2,an:'end'}));
  out.push(p9line(42,72,470,72,P.faint,FINE9));
  out.push(p9label(c,P,42,452,290,{fallback:'UNTITLED STUDY',cap:15}));
  out.push(txt(470,452,'SPREAD '+pad2(spread),{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  return wrap(out.join(''),P.bg);}},

{id:'spec_shell_taxonomy',name:'Shell Taxonomy',fam:'SPECIMEN',tier:1,
 note:'the plate sorts on whorl count, and the token sits in its own cell',
 params:[{k:'cols',l:'Columns',t:'range',min:3,max:5,d:4},{k:'sections',l:'Section lines',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'shell'),out=[];
  out.push(p9rect(0,0,512,512,P.card));
  out.push(p9frame(P,24,6));
  const cols=clamp(I(p.cols==null?4:p.cols),3,5),rows=cols===3?3:3;
  const n=cols*rows,mine=hashStr('sh:'+c.seed+':'+c.token)%n;
  const x0=54,y0=104,W=404,H=264,cw=W/cols,ch=H/rows;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const k=j*cols+i,cx=x0+i*cw+cw/2,cy=y0+j*ch+ch/2;
   const on=k===mine;
   const whorls=2.4+er()*2.4+(on?0.9:0);
   const r=Math.min(cw,ch)*0.38*(on?1.1:1);
   const col=on?P.acc:mix(P.ink,P.bg,0.08);
   out.push(p9circ(cx,cy,r*0.96,on?mix(P.acc,P.bg,0.84):mix(P.ink,P.bg,0.9),'none',0,0.9));
   out.push(p9path(p9shell(cx,cy,r,whorls,0.62,0.88),'none',col,on?1.9:1.4));
   if(p.sections!==false)out.push(p9path(p9shell(cx,cy,r*0.7,whorls*0.7,0.6,0.88),'none',col,0.8,0.6));
   out.push(txt(cx,y0+j*ch+ch-8,pad2(k+1),{f:on?P.acc:P.mid,s:8.6,an:'middle',ls:1.2}));
   if(on){out.push(p9rect(x0+i*cw+3,y0+j*ch+3,cw-6,ch-6,'none',P.acc,FINE9,0.8));}}
  out.push(txt(54,64,p9binom(c,'shell'),{f:P.ink,fam:'s',s:15,ls:0.8}));
  out.push(txt(458,64,'PLATE '+pad2(1+hashStr('pl:'+c.seed)%24),{f:P.mid,s:9,ls:2,an:'end'}));
  out.push(p9line(54,74,458,74,P.faint,FINE9));
  out.push(txt(54,404,'CELL '+pad2(mine+1)+' IS SPECIMEN NO '+pad3(c.token),{f:P.acc,s:9.4,ls:1.2}));
  out.push(p9label(c,P,54,442,286,{fallback:'UNTITLED PLATE',cap:16}));
  out.push(p9scalebar(360,440,98,'SCALE',P));
  return wrap(out.join(''),P.bg);}},

{id:'spec_egg_set',name:'Egg Set',fam:'SPECIMEN',tier:1,
 note:'the set fills with the claims, the speckled egg is drawn from the wallet',
 params:[{k:'rows',l:'Tray rows',t:'range',min:2,max:4,d:3},{k:'cotton',l:'Cotton bed',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'egg'),wr=p9wal(c,'egg'),out=[];
  out.push(p9rect(0,0,512,512,P.card));
  out.push(p9frame(P,26,7));
  const rows=clamp(I(p.rows==null?3:p.rows),2,4);
  const per=4,cap=rows*per;
  const n=clamp(c.claims||1,1,cap);
  const x0=88,y0=150,cw=84,ch=88;
  out.push(p9rect(70,128,344,rows*ch+22,'none',P.rule,1.2));
  if(p.cotton!==false){let d='';
   for(let i=0;i<70;i++){const x=74+er()*336,y=132+er()*(rows*ch+14);
    d+='M'+F(x)+' '+F(y)+'L'+F(x+3+er()*7)+' '+F(y+(er()-0.5)*3);}
   out.push(p9path(d,'none',P.faint,FINE9,0.7));}
  for(let i=0;i<cap;i++){
   const r=(i/per)|0,q=i%per;
   const cx=x0+q*cw,cy=y0+r*ch;
   const filled=i<n,mine=i===p9pick(c,'egg',cap);
   const rx=21+er()*4,ry=rx*1.32;
   if(!filled){out.push(`<ellipse cx="${F(cx)}" cy="${F(cy)}" rx="${F(rx)}" ry="${F(ry)}" fill="none" stroke="${P.faint}" stroke-width="${FINE9}" stroke-dasharray="2 3"/>`);continue;}
   out.push(`<ellipse cx="${F(cx)}" cy="${F(cy)}" rx="${F(rx)}" ry="${F(ry)}" fill="${mine?mix(P.acc,P.bg,0.7):mix(P.ink,P.bg,0.84)}" stroke="${mine?P.acc:mix(P.ink,P.bg,0.36)}" stroke-width="${mine?1.3:HAIR9}"/>`);
   const sr=mine?wr:RNG(hashStr('eg:'+c.seed+':'+i));
   let dd='';const sn=mine?26:12;
   for(let k=0;k<sn;k++){const a=sr()*Math.PI*2,rad=Math.sqrt(sr())*0.82;
    const px=cx+Math.cos(a)*rx*rad,py=cy+Math.sin(a)*ry*rad;
    dd+='M'+F(px)+' '+F(py)+'a1.1 1.1 0 1 0 0.1 0';}
   out.push(p9path(dd,mine?P.acc:mix(P.ink,P.bg,0.42),'none',0,mine?0.85:0.5));
   if(mine)out.push(`<ellipse cx="${F(cx)}" cy="${F(cy)}" rx="${F(rx+7)}" ry="${F(ry+7)}" fill="none" stroke="${P.acc}" stroke-width="${FINE9}" opacity="0.8"/>`);}
  out.push(txt(70,66,p9binom(c,'egg'),{f:P.ink,fam:'s',s:15,ls:0.8}));
  out.push(txt(442,66,'CLUTCH SET',{f:P.mid,s:8.6,ls:2,an:'end'}));
  out.push(p9line(70,76,442,76,P.faint,FINE9));
  out.push(txt(70,100,'SET OF '+pad2(n)+' IN A TRAY OF '+pad2(cap),{f:P.mid,s:9,ls:1.4}));
  out.push(txt(442,100,'YOURS IS '+pad2(p9pick(c,'egg',cap)+1),{f:P.acc,s:9,ls:1.4,an:'end'}));
  out.push(p9label(c,P,70,452,290,{fallback:'UNTITLED SET',cap:16}));
  out.push(txt(442,468,pad3(c.token),{f:P.acc,s:17,an:'end',ls:1}));
  return wrap(out.join(''),P.bg);}},

{id:'spec_pin_label',name:'Pin And Label',fam:'SPECIMEN',tier:1,
 note:'the three labels under one pin, at the angle the hour cast them',
 params:[{k:'labels',l:'Labels',t:'range',min:2,max:4,d:3},{k:'shadow',l:'Cast shadow',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),tr=p9tok(c,'pin'),out=[],g=p9geo(c);
  out.push(p9rect(0,0,512,512,P.card));
  out.push(p9frame(P,26,0));
  const day=daylight(hourOf(c)),dir=day.shadowDir,len=10+day.shadowLen*12;
  const n=clamp(I(p.labels==null?3:p.labels),2,4);
  const cx=250,top=150,gap=76,lw=248,lh=58;
  const rowsFor=[
   ['ACCESSION','NO '+pad3(c.token)+'  OF  '+pad3(p9total(c))],
   ['LOCALITY',g.real?coordLabel(g):(UP9(c.place)||'NOT RECORDED')],
   ['KEPT',(UP9(c.date)||'DATE NOT GIVEN')+'   '+hhmm(c)],
   ['COLLECTOR',p9short(c)]];
  for(let i=0;i<n;i++){
   const y=top+i*gap,sk=(tr()-0.5)*5;
   if(p.shadow!==false)out.push(`<g transform="rotate(${F(sk)} ${cx} ${F(y+lh/2)})">`+
    p9rect(cx-lw/2+dir*len*0.5,y+len*0.42,lw,lh,P.ink,null,0,0.12)+`</g>`);
   out.push(`<g transform="rotate(${F(sk)} ${cx} ${F(y+lh/2)})">`+
    p9rect(cx-lw/2,y,lw,lh,P.bg,i===0?P.acc:P.rule,i===0?1.3:HAIR9)+
    txt(cx-lw/2+12,y+18,rowsFor[i][0],{f:P.mid,s:8,ls:2.2})+
    txt(cx-lw/2+12,y+38,rowsFor[i][1],{f:i===0?P.acc:P.ink,s:p9fit(rowsFor[i][1],lw-24,12.5,7.4),ls:0.8})+
    p9line(cx-lw/2+12,y+24,cx+lw/2-12,y+24,P.faint,FINE9,0.7)+`</g>`);}
  out.push(p9line(cx,72,cx,top+(n-1)*gap+lh-6,mix(P.ink,P.bg,0.24),2.2));
  out.push(p9circ(cx,72,7,mix(P.ink,P.bg,0.1)));
  out.push(p9circ(cx-2,70,2.4,mix(P.bg,P.ink,0.2),null,0,0.8));
  out.push(txt(44,60,'PIN AND LABEL',{f:P.mid,s:8.6,ls:2.4}));
  out.push(txt(468,60,hhmm(c),{f:P.acc,s:12,ls:1.4,an:'end'}));
  const nm=UP9(c.name)||'UNTITLED';
  out.push(txt(44,470,nm,{f:P.ink,fam:'s',w:600,s:p9fit(nm,300,17,9)}));
  out.push(txt(468,470,'SPECIMEN',{f:P.mid,s:8.6,ls:2,an:'end'}));
  return wrap(out.join(''),P.bg);}},

// ------------------------------------------------------------- MICROSCOPY
{id:'micro_cell_field',name:'Cell Field',fam:'MICROSCOPY',tier:1,
 note:'one cell in the field is dividing, and it is at the token position',
 params:[{k:'dens',l:'Density',t:'range',min:20,max:70,d:44},{k:'vignette',l:'Field stop',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'cell'),out=[];
  const cx=250,cy=234,R=180;
  const gid=uid(c,'cellv');
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(`<defs>${radGrad(gid,[[0,mix(P.bg,P.ink,0.05)],[0.78,mix(P.bg,P.ink,0.1)],[1,mix(P.bg,P.ink,0.3)]],0.5,0.5,0.5)}</defs>`);
  out.push(p9circ(cx,cy,R,`url(#${gid})`));
  const n=clamp(I(p.dens==null?44:p.dens),20,70);
  const mine=hashStr('cl:'+c.seed+':'+c.token)%n;
  const cells=[];
  for(let i=0;i<n;i++){
   const a=er()*Math.PI*2,rad=Math.sqrt(er())*R*0.92;
   cells.push({x:cx+Math.cos(a)*rad,y:cy+Math.sin(a)*rad,r:10+er()*11,e:0.72+er()*0.4,rot:er()*180});}
  // The field stop is a clip, not a painted mask. The first version punched a
  // hole with a second subpath and the winding rule filled the whole frame
  // with the ground colour, which erased the drawing.
  const clipId=uid(c,'cellclip');
  out.push(`<clipPath id="${clipId}">${p9circ(cx,cy,R,'#000')}</clipPath>`);
  out.push(`<g clip-path="url(#${clipId})">`);
  cells.forEach((q,i)=>{
   const on=i===mine;
   out.push(`<ellipse cx="${F(q.x)}" cy="${F(q.y)}" rx="${F(q.r)}" ry="${F(q.r*q.e)}" transform="rotate(${F(q.rot)} ${F(q.x)} ${F(q.y)})" fill="${on?mix(P.acc,P.bg,0.74):mix(P.ink,P.bg,0.88)}" stroke="${on?P.acc:mix(P.ink,P.bg,0.44)}" stroke-width="${on?1.3:HAIR9}"/>`);
   if(on){
    out.push(p9circ(q.x-q.r*0.34,q.y,q.r*0.3,P.acc,null,0,0.9));
    out.push(p9circ(q.x+q.r*0.34,q.y,q.r*0.3,P.acc,null,0,0.9));
    let sp='';for(let k=0;k<7;k++){const t=-1+k/3;
     sp+='M'+F(q.x-q.r*0.34)+' '+F(q.y+t*q.r*0.3)+'L'+F(q.x+q.r*0.34)+' '+F(q.y+t*q.r*0.3);}
    out.push(p9path(sp,'none',P.acc,FINE9,0.8));}
   else out.push(p9circ(q.x,q.y,q.r*0.34,mix(P.ink,P.bg,0.4),null,0,0.85));});
  out.push(`</g>`);
  if(p.vignette!==false)out.push(p9circ(cx,cy,R,'none',P.rule,1.8));
  const q=cells[mine];
  out.push(p9line(q.x+q.r+4,q.y,462,86,P.acc,FINE9,0.85));
  out.push(txt(462,80,'MITOSIS',{f:P.acc,s:9,ls:1.6,an:'end'}));
  out.push(txt(462,68,'FIELD CELL '+pad2(mine+1),{f:P.mid,s:8.4,ls:1.2,an:'end'}));
  out.push(txt(38,60,p9binom(c,'cell'),{f:P.ink,fam:'s',s:14,ls:0.8}));
  out.push(p9scalebar(348,452,110,'FIELD SCALE',P));
  out.push(p9label(c,P,38,442,272,{fallback:'UNTITLED FIELD',cap:16}));
  return wrap(out.join(''),P.bg);}},

{id:'micro_polarised',name:'Crossed Polars',fam:'MICROSCOPY',tier:1,
 note:'interference colours built from the palette, one domain at extinction',
 params:[{k:'domains',l:'Domains',t:'range',min:6,max:16,d:10},{k:'needles',l:'Needle habit',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'pol'),out=[];
  const cx=256,cy=232,R=178;
  out.push(p9rect(0,0,512,512,P.bg));
  // The ground under the section is nearly the ground colour. At 0.9 toward
  // ink it was a saturated blue disc that swallowed every interference tint
  // painted on top of it and read as a pie chart.
  out.push(p9circ(cx,cy,R,mix(P.bg,P.ink,0.08)));
  const n=clamp(I(p.domains==null?10:p.domains),6,16);
  const dark=p9pick(c,'extinct',n);
  const ang=[];for(let i=0;i<=n;i++)ang.push(i/n*Math.PI*2+er()*0.2);
  for(let i=0;i<n;i++){
   const a0=ang[i],a1=ang[i+1];
   const rr=R*(0.62+er()*0.38);
   const x0=cx+Math.cos(a0)*rr,y0=cy+Math.sin(a0)*rr;
   const x1=cx+Math.cos(a1)*rr,y1=cy+Math.sin(a1)*rr;
   const t=(i/n+er()*0.12)%1;
   // Quieter than the first pass, which read as a pie chart. The interference
   // tints stay close to the ground and the extinct wedge does the work.
   const col=i===dark?mix(P.bg,P.ink,0.96)
    :mix(mix(P.acc,P.ink,t),P.bg,0.62+0.26*Math.abs(Math.sin(t*Math.PI*2)));
   out.push(p9path(`M${F(cx)} ${F(cy)}L${F(x0)} ${F(y0)}A${F(rr)} ${F(rr)} 0 0 1 ${F(x1)} ${F(y1)}Z`,col,mix(P.bg,P.ink,0.7),FINE9));
   if(p.needles!==false&&i!==dark){let d='';
    for(let k=0;k<5;k++){const a=a0+(a1-a0)*(k+0.5)/5;const r0=rr*0.18,r1=rr*(0.6+er()*0.36);
     d+='M'+F(cx+Math.cos(a)*r0)+' '+F(cy+Math.sin(a)*r0)+'L'+F(cx+Math.cos(a)*r1)+' '+F(cy+Math.sin(a)*r1);}
    out.push(p9path(d,'none',mix(P.bg,'#ffffff',0.4),FINE9,0.3));}}
  out.push(p9circ(cx,cy,R,'none',P.rule,1.8));
  out.push(p9circ(cx,cy,R*0.14,mix(P.bg,P.ink,0.94),P.rule,HAIR9));
  const ad=(dark+0.5)/n*Math.PI*2;
  out.push(p9line(cx+Math.cos(ad)*R,cy+Math.sin(ad)*R,cx+Math.cos(ad)*(R+26),cy+Math.sin(ad)*(R+26),P.acc,1.1));
  out.push(p9circ(cx+Math.cos(ad)*(R+30),cy+Math.sin(ad)*(R+30),3.4,P.acc));
  out.push(p9line(46,46,60,46,P.mid,1.1));out.push(p9line(46,46,46,60,P.mid,1.1));
  out.push(txt(66,50,'POLARS CROSSED',{f:P.mid,s:8.6,ls:1.8}));
  out.push(txt(466,50,'EXTINCTION AT '+pad2(dark+1),{f:P.acc,s:8.6,ls:1.4,an:'end'}));
  out.push(p9label(c,P,46,450,290,{fallback:'UNTITLED SECTION',cap:16}));
  out.push(txt(466,466,pad3(c.token),{f:P.acc,s:17,an:'end',ls:1}));
  return wrap(out.join(''),P.bg);}},

{id:'micro_diatom',name:'Diatom Arrangement',fam:'MICROSCOPY',tier:1,
 note:'a mounted rosette, arms set by the run, and the token holds the centre',
 params:[{k:'arms',l:'Arms',t:'range',min:6,max:14,d:10},{k:'ring2',l:'Outer ring',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'dia'),out=[];
  const cx=256,cy=238;
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9circ(cx,cy,196,mix(P.bg,P.ink,0.05),P.faint,FINE9));
  const arms=clamp(I(p.arms==null?10:p.arms),6,14);
  const mine=p9pick(c,'valve',arms);
  /// One valve: an outline plus a striae comb, drawn as a single path so a
  /// rosette of twenty stays inside a couple of kilobytes.
  const valve=(x,y,rot,len,wid,col,sw,kind)=>{
   const body=kind===0?`M${F(-len)} 0Q0 ${F(-wid)} ${F(len)} 0Q0 ${F(wid)} ${F(-len)} 0Z`
    :kind===1?`M${F(-len)} ${F(-wid*0.5)}L${F(len)} ${F(-wid*0.5)}L${F(len)} ${F(wid*0.5)}L${F(-len)} ${F(wid*0.5)}Z`
    :`M0 ${F(-len)}L${F(wid)} 0L0 ${F(len)}L${F(-wid)} 0Z`;
   let st='';const m=clamp(I(len/4),3,18);
   for(let i=-m;i<=m;i++){const t=i/m;const hw=wid*Math.sqrt(Math.max(0,1-t*t))*0.86;
    st+='M'+F(t*len)+' '+F(-hw)+'L'+F(t*len)+' '+F(hw);}
   return `<g transform="translate(${F(x)} ${F(y)}) rotate(${F(rot)})">`+
    p9path(body,mix(P.bg,P.ink,0.16),col,sw)+p9path(st,'none',col,FINE9,0.7)+`</g>`;};
  for(let i=0;i<arms;i++){
   const a=i/arms*360,rad=118;
   const x=cx+Math.cos(a*Math.PI/180)*rad,y=cy+Math.sin(a*Math.PI/180)*rad;
   const on=i===mine;
   out.push(valve(x,y,a,32+er()*10,13+er()*5,on?P.acc:mix(P.ink,P.bg,0.06),on?1.8:1.3,(hashStr('k'+c.seed+i)%3)));}
  if(p.ring2!==false)for(let i=0;i<arms;i++){
   const a=(i+0.5)/arms*360,rad=176;
   const x=cx+Math.cos(a*Math.PI/180)*rad,y=cy+Math.sin(a*Math.PI/180)*rad;
   out.push(valve(x,y,a+90,18,8,mix(P.ink,P.bg,0.34),1,2));}
  out.push(valve(cx,cy,c.token*7%180,46,21,P.acc,2,1));
  out.push(p9circ(cx,cy,58,'none',P.acc,FINE9,0.55));
  out.push(txt(42,58,'ARRANGED MOUNT',{f:P.mid,s:8.6,ls:2}));
  out.push(txt(470,58,pad2(arms)+' ARMS',{f:P.mid,s:8.6,ls:2,an:'end'}));
  out.push(p9line(42,66,470,66,P.faint,FINE9));
  out.push(txt(256,468,'CENTRE VALVE IS NO '+pad3(c.token),{f:P.acc,s:9.4,ls:1.4,an:'middle'}));
  const nm=UP9(c.name)||'UNTITLED MOUNT';
  out.push(txt(256,450,nm,{f:P.ink,fam:'s',w:600,s:p9fit(nm,380,19,10),an:'middle'}));
  return wrap(out.join(''),P.bg);}},

{id:'micro_stained_section',name:'Stained Section',fam:'MICROSCOPY',tier:2,
 note:'no photo: the same stain over a seeded field, which is the honest fallback',
 params:[{k:'grid',l:'Sampling grid',t:'range',min:18,max:34,d:26},{k:'roi',l:'Region of interest',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),L=lumFn(c),out=[];
  const n=clamp(I(p.grid==null?26:p.grid),18,34);
  const x0=86,y0=86,S=340,cell=S/n;
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9rect(x0,y0,S,S,mix(P.bg,P.ink,0.06)));
  const buckets=[[],[],[],[]];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const u=(i+0.5)/n,v=(j+0.5)/n,l=clamp(L(u,v),0,1);
   const b=clamp(Math.floor(l*4),0,3);
   const r=cell*(0.12+0.5*(1-l));
   buckets[b].push('M'+F(x0+i*cell+cell/2-r)+' '+F(y0+j*cell+cell/2)+'a'+F(r)+' '+F(r)+' 0 1 0 '+F(r*2)+' 0a'+F(r)+' '+F(r)+' 0 1 0 '+F(-r*2)+' 0');}
  buckets.forEach((b,i)=>{if(!b.length)return;
   out.push(p9path(b.join(''),mix(P.ink,P.acc,i/3),'none',0,0.28+i*0.16));});
  out.push(p9rect(x0,y0,S,S,'none',P.rule,1.4));
  if(p.roi!==false){
   const gx=hashStr('rx:'+c.seed+':'+c.token)%(n-6),gy=hashStr('ry:'+c.seed+':'+c.token)%(n-6);
   const bx=x0+gx*cell,by=y0+gy*cell,bs=cell*6;
   out.push(p9rect(bx,by,bs,bs,'none',P.acc,1.4));
   for(const q of [[bx,by],[bx+bs,by],[bx,by+bs],[bx+bs,by+bs]])out.push(p9circ(q[0],q[1],2.2,P.acc));
   out.push(txt(clamp(bx,x0,x0+S-96),by-6>y0+8?by-6:by+bs+13,'FIELD '+pad2(gx+1)+' '+pad2(gy+1),{f:P.acc,s:8.6,ls:1.2}));}
  out.push(txt(48,60,p9binom(c,'sect'),{f:P.ink,fam:'s',s:14,ls:0.8}));
  out.push(txt(464,60,c.photo?'PHOTOMICROGRAPH':'SEEDED FIELD',{f:P.mid,s:8.4,ls:1.8,an:'end'}));
  out.push(p9line(48,70,464,70,P.faint,FINE9));
  out.push(p9label(c,P,48,452,280,{fallback:'UNTITLED SECTION',cap:15}));
  out.push(txt(464,452,'NO '+pad3(c.token),{f:P.acc,s:11,ls:1.2,an:'end'}));
  return wrap(out.join(''),P.bg);}},

{id:'micro_petri_growth',name:'Petri Growth',fam:'MICROSCOPY',tier:1,
 note:'the colonies count the claims, the haloed one carries the accession',
 params:[{k:'agar',l:'Agar tone',t:'range',min:0,max:10,d:4},{k:'streak',l:'Streak lines',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'petri'),out=[];
  const cx=256,cy=246,R=182;
  const tone=clamp(I(p.agar==null?4:p.agar),0,10)/10;
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9circ(cx,cy+4,R+9,mix(P.bg,P.ink,0.12),null,0,0.7));
  out.push(p9circ(cx,cy,R,mix(P.bg,P.ink,0.06+tone*0.16),P.rule,1.6));
  out.push(p9circ(cx,cy,R-11,'none',P.faint,FINE9));
  if(p.streak!==false){let d='';
   for(let i=0;i<5;i++){const a=-0.6+i*0.34;
    d+='M'+F(cx+Math.cos(a)*(R*0.2))+' '+F(cy+Math.sin(a)*(R*0.2));
    for(let k=1;k<=8;k++){const t=k/8;
     d+='L'+F(cx+Math.cos(a+t*0.9)*(R*0.2+t*R*0.68))+' '+F(cy+Math.sin(a+t*0.9)*(R*0.2+t*R*0.68));}}
   out.push(p9path(d,'none',mix(P.ink,P.bg,0.72),FINE9,0.6));}
  const n=clamp(c.claims||1,3,34);
  const mine=p9pick(c,'colony',n);
  for(let i=0;i<n;i++){
   const a=er()*Math.PI*2,rad=Math.sqrt(er())*(R-30);
   const x=cx+Math.cos(a)*rad,y=cy+Math.sin(a)*rad;
   const r=5+er()*11,on=i===mine;
   out.push(p9circ(x,y,r,on?mix(P.acc,P.bg,0.32):mix(P.ink,P.bg,0.5),on?P.acc:mix(P.ink,P.bg,0.3),on?1.2:FINE9));
   out.push(p9circ(x,y,r*0.5,on?P.acc:mix(P.ink,P.bg,0.24),null,0,0.75));
   if(on){out.push(p9circ(x,y,r+11,'none',P.acc,FINE9,0.85));
    out.push(p9line(x+r+11,y,442,124,P.acc,FINE9,0.8));
    out.push(txt(446,120,'NO '+pad3(c.token),{f:P.acc,s:10,ls:1.2,an:'end'}));
    out.push(txt(446,134,'COLONY '+pad2(mine+1),{f:P.mid,s:8.4,ls:1.2,an:'end'}));}}
  out.push(txt(44,54,'PLATE COUNT '+pad3(n),{f:P.mid,s:9,ls:1.8}));
  out.push(txt(468,54,hhmm(c),{f:P.mid,s:9,ls:1.6,an:'end'}));
  out.push(p9line(44,62,468,62,P.faint,FINE9));
  const nm=UP9(c.name)||'UNTITLED CULTURE';
  out.push(txt(256,470,nm,{f:P.ink,fam:'s',w:600,s:p9fit(nm,400,19,10),an:'middle'}));
  const sub=[UP9(c.date),UP9(c.place)].filter(Boolean).join('    ');
  if(sub)out.push(txt(256,488,sub,{f:P.mid,s:p9fit(sub,400,9,7),ls:1.6,an:'middle'}));
  return wrap(out.join(''),P.bg);}},

{id:'micro_grain_boundary',name:'Grain Boundary',fam:'MICROSCOPY',tier:1,
 note:'an etched metallographic field, with the indent placed in the token grain',
 params:[{k:'grains',l:'Grains',t:'range',min:14,max:40,d:26},{k:'twins',l:'Twin bands',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'grain'),out=[];
  const x0=52,y0=94,S=376;
  const n=clamp(I(p.grains==null?26:p.grains),14,40);
  const site=[];
  for(let i=0;i<n;i++)site.push([x0+er()*S,y0+er()*S]);
  const mine=hashStr('gr:'+c.seed+':'+c.token)%n;
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9rect(x0,y0,S,S,mix(P.bg,P.ink,0.08)));
  // Nearest site per sample: the boundaries fall out of where the winner
  // changes, which is what an etched grain field actually looks like.
  const step=4;
  const own=(x,y)=>{let b=0,bd=1e9;for(let i=0;i<n;i++){const d=(site[i][0]-x)*(site[i][0]-x)+(site[i][1]-y)*(site[i][1]-y);if(d<bd){bd=d;b=i;}}return b;};
  let bd='',mineFill='';
  for(let y=y0;y<y0+S;y+=step)for(let x=x0;x<x0+S;x+=step){
   const o=own(x,y);
   if(o===mine)mineFill+='M'+F(x)+' '+F(y)+'h'+step+'v'+step+'h-'+step+'Z';
   if(x+step<x0+S&&own(x+step,y)!==o)bd+='M'+F(x+step)+' '+F(y)+'v'+step;
   if(y+step<y0+S&&own(x,y+step)!==o)bd+='M'+F(x)+' '+F(y+step)+'h'+step;}
  out.push(p9path(mineFill,mix(P.acc,P.bg,0.68),'none',0,0.9));
  out.push(p9path(bd,'none',mix(P.ink,P.bg,0.18),1.1));
  if(p.twins!==false){let td='';
   for(let i=0;i<n;i+=2){const s=site[i],a=er()*Math.PI;
    for(let k=-2;k<=2;k++){const ox=Math.cos(a+Math.PI/2)*k*4,oy=Math.sin(a+Math.PI/2)*k*4;
     td+='M'+F(clamp(s[0]+ox-Math.cos(a)*15,x0,x0+S))+' '+F(clamp(s[1]+oy-Math.sin(a)*15,y0,y0+S))+
      'L'+F(clamp(s[0]+ox+Math.cos(a)*15,x0,x0+S))+' '+F(clamp(s[1]+oy+Math.sin(a)*15,y0,y0+S));}}
   out.push(p9path(td,'none',mix(P.ink,P.bg,0.5),FINE9,0.55));}
  const m=site[mine];
  const d=13;
  out.push(p9poly([[m[0],m[1]-d],[m[0]+d,m[1]],[m[0],m[1]+d],[m[0]-d,m[1]]],'none',P.acc,1.5));
  out.push(p9line(m[0]-d,m[1],m[0]+d,m[1],P.acc,FINE9,0.7));
  out.push(p9line(m[0],m[1]-d,m[0],m[1]+d,P.acc,FINE9,0.7));
  out.push(p9rect(x0,y0,S,S,'none',P.rule,1.4));
  out.push(txt(52,62,'ETCHED SECTION',{f:P.mid,s:8.6,ls:2}));
  out.push(txt(460,62,pad2(n)+' GRAINS',{f:P.mid,s:8.6,ls:2,an:'end'}));
  out.push(p9line(52,70,460,70,P.faint,FINE9));
  out.push(txt(52,494,'INDENT IN GRAIN '+pad2(mine+1),{f:P.acc,s:9,ls:1.4}));
  const nm=UP9(c.name)||'UNTITLED FIELD';
  out.push(txt(52,482,nm,{f:P.ink,fam:'s',w:600,s:p9fit(nm,290,16,9)}));
  out.push(p9scalebar(370,486,90,'SCALE',P));
  return wrap(out.join(''),P.bg);}},

{id:'micro_pollen_plate',name:'Pollen Plate',fam:'MICROSCOPY',tier:1,
 note:'six vignettes, and the ruled one is the collector',
 params:[{k:'spines',l:'Spine density',t:'range',min:6,max:26,d:16},{k:'nums',l:'Figure numbers',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'poll'),out=[];
  out.push(p9rect(0,0,512,512,P.card));
  out.push(p9frame(P,24,6));
  const cols=3,rows=2,mine=p9pick(c,'fig',6);
  const sp=clamp(I(p.spines==null?16:p.spines),6,26);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const k=j*cols+i,cx=104+i*152,cy=176+j*156,r=54;
   const on=k===mine;
   out.push(p9circ(cx,cy,r+12,'none',on?P.acc:P.faint,on?1.4:FINE9));
   const kind=hashStr('pk:'+c.seed+':'+k)%3;
   const col=on?P.acc:mix(P.ink,P.bg,0.06);
   out.push(p9circ(cx,cy,r*0.78,on?mix(P.acc,P.bg,0.76):mix(P.ink,P.bg,0.82),col,on?1.9:1.4));
   let d='';
   const m=sp+(hashStr('pm:'+c.seed+':'+k)%7);
   for(let q=0;q<m;q++){const a=q/m*Math.PI*2+er()*0.05;
    const r0=r*0.78,r1=r*(kind===0?0.94:kind===1?0.86:1.0);
    if(kind===1)d+='M'+F(cx+Math.cos(a)*r0)+' '+F(cy+Math.sin(a)*r0)+'a3 3 0 1 0 0.1 0';
    else d+='M'+F(cx+Math.cos(a)*r0)+' '+F(cy+Math.sin(a)*r0)+'L'+F(cx+Math.cos(a)*r1)+' '+F(cy+Math.sin(a)*r1);}
   out.push(p9path(d,kind===1?col:'none',kind===1?'none':col,1.1,0.95));
   if(kind===2){let g='';for(let q=0;q<3;q++){const a=q/3*Math.PI*2;
    g+='M'+F(cx+Math.cos(a)*r*0.2)+' '+F(cy+Math.sin(a)*r*0.2)+'L'+F(cx+Math.cos(a)*r*0.7)+' '+F(cy+Math.sin(a)*r*0.7);}
    out.push(p9path(g,'none',col,1.3,0.85));}
   if(p.nums!==false)out.push(txt(cx,cy+r+30,'FIG '+pad2(k+1),{f:on?P.acc:P.mid,s:8.8,ls:1.6,an:'middle'}));}
  out.push(txt(44,62,p9binom(c,'poll'),{f:P.ink,fam:'s',s:14,ls:0.8}));
  out.push(txt(468,62,'POLLEN PLATE',{f:P.mid,s:8.6,ls:2,an:'end'}));
  out.push(p9line(44,72,468,72,P.faint,FINE9));
  out.push(txt(44,428,'FIG '+pad2(mine+1)+' IS SPECIMEN NO '+pad3(c.token),{f:P.acc,s:9,ls:1.2}));
  out.push(p9label(c,P,44,446,300,{fallback:'UNTITLED PLATE',cap:15}));
  return wrap(out.join(''),P.bg);}},

// ---------------------------------------------------------------- SPECTRUM
{id:'spct_absorption_lines',name:'Absorption Lines',fam:'SPECTRUM',tier:1,
 note:'the ruled line is this collector, read off a plate that belongs to the event',
 params:[{k:'lines',l:'Lines',t:'range',min:8,max:26,d:16},{k:'ruler',l:'Ruled scale',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'abs'),out=[];
  const x0=52,w=408,y=176,h=104;
  const gid=uid(c,'absb');
  out.push(p9rect(0,0,512,512,P.bg));
  // The continuum is built from the creator palette, not a real colour space:
  // this is a plate, not a measurement of anything.
  out.push(`<defs>${linGrad(gid,[[0,mix(P.ink,P.acc,0.06)],[0.28,mix(P.acc,P.ink,0.4)],[0.55,P.acc],[0.8,mix(P.acc,P.bg,0.24)],[1,mix(P.bg,P.acc,0.4)]],0,0,1,0)}</defs>`);
  out.push(p9rect(x0,y,w,h,`url(#${gid})`));
  const n=clamp(I(p.lines==null?16:p.lines),8,26);
  const pos=[];for(let i=0;i<n;i++)pos.push(0.03+er()*0.94);
  pos.sort((a,b)=>a-b);
  const mine=hashStr('ab:'+c.seed+':'+c.token)%n;
  let d='';
  pos.forEach((t,i)=>{if(i===mine)return;
   const lw=0.9+er()*2.2;
   d+='M'+F(x0+t*w-lw/2)+' '+F(y)+'h'+F(lw)+'v'+F(h)+'h'+F(-lw)+'Z';});
  out.push(p9path(d,mix(P.bg,'#000000',0.55),'none',0,0.85));
  const mt=pos[mine];
  out.push(p9rect(x0+mt*w-2.6,y-14,5.2,h+28,P.bg,null,0,0.95));
  out.push(p9line(x0+mt*w,y-22,x0+mt*w,y+h+22,P.acc,1.4));
  out.push(p9circ(x0+mt*w,y-28,3.6,P.acc));
  out.push(txt(clamp(x0+mt*w,x0+30,x0+w-30),y-38,'LINE '+String.fromCharCode(65+mine%26),{f:P.acc,s:10,ls:1.6,an:'middle'}));
  if(p.ruler!==false){let r='';
   for(let i=0;i<=40;i++){const big=i%5===0;
    r+='M'+F(x0+i/40*w)+' '+F(y+h+6)+'v'+(big?9:5);}
   out.push(p9path(r,'none',P.mid,FINE9,0.8));
   for(let i=0;i<=40;i+=10)out.push(txt(x0+i/40*w,y+h+30,pad2(i),{f:P.mid,s:8,an:'middle',ls:1}));}
  out.push(p9rect(x0,y,w,h,'none',P.rule,1.3));
  out.push(txt(52,74,'ABSORPTION PLATE',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(460,74,pad2(n)+' LINES RESOLVED',{f:P.mid,s:8.6,ls:1.4,an:'end'}));
  out.push(p9line(52,84,460,84,P.faint,FINE9));
  out.push(txt(52,120,'THE DARK LINE AT '+pad2(I(mt*40))+' IS YOURS',{f:P.acc,s:9.4,ls:1.2}));
  out.push(p9label(c,P,52,392,300,{fallback:'UNTITLED PLATE',cap:20}));
  out.push(txt(460,392,hhmm(c),{f:P.mid,s:11,ls:1.4,an:'end'}));
  out.push(txt(460,436,pad3(c.token),{f:P.acc,s:19,an:'end',ls:1}));
  return wrap(out.join(''),P.bg);}},

{id:'spct_emission_bands',name:'Emission Bands',fam:'SPECTRUM',tier:1,
 note:'bright bands on a dark ground, the brightest one placed by the token',
 params:[{k:'bands',l:'Bands',t:'range',min:5,max:18,d:11},{k:'stack',l:'Comparison strip',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'em'),out=[];
  const dark=mix(P.bg,'#000000',P.light?0.86:0.42);
  out.push(p9rect(0,0,512,512,P.bg));
  const x0=54,w=404,y=150,h=126;
  out.push(p9rect(x0,y,w,h,dark,P.rule,1.3));
  const n=clamp(I(p.bands==null?11:p.bands),5,18);
  const mine=p9pick(c,'band',n);
  for(let i=0;i<n;i++){
   const t=(i+0.5)/n+(er()-0.5)*0.03;
   const bw=1.6+er()*4.4,on=i===mine;
   const col=on?P.acc:mix(P.acc,P.ink,0.25+er()*0.5);
   out.push(p9rect(x0+t*w-bw/2,y+(on?0:10),on?bw+2.4:bw,on?h:h-20,col,null,0,on?1:0.42+er()*0.3));
   if(on){out.push(p9rect(x0+t*w-bw/2-3,y,bw+8.4,h,col,null,0,0.22));
    out.push(p9line(x0+t*w,y-8,x0+t*w,y-22,P.acc,1.3));
    out.push(txt(clamp(x0+t*w,x0+34,x0+w-34),y-28,'BAND '+pad2(mine+1),{f:P.acc,s:9.4,ls:1.4,an:'middle'}));}}
  if(p.stack!==false){
   const y2=y+h+22;
   out.push(p9rect(x0,y2,w,26,dark,P.faint,FINE9));
   let d='';
   for(let i=0;i<n*2;i++){const t=er();d+='M'+F(x0+t*w)+' '+F(y2)+'v26';}
   out.push(p9path(d,'none',mix(P.acc,P.ink,0.5),FINE9,0.5));
   out.push(txt(x0,y2+40,'COMPARISON STRIP',{f:P.mid,s:8.4,ls:1.8}));
   out.push(txt(x0+w,y2+40,'REFERENCE',{f:P.mid,s:8.4,ls:1.8,an:'end'}));}
  out.push(txt(54,70,'EMISSION PLATE',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(458,70,hhmm(c),{f:P.mid,s:9,ls:1.6,an:'end'}));
  out.push(p9line(54,80,458,80,P.faint,FINE9));
  out.push(p9label(c,P,54,420,300,{fallback:'UNTITLED EXPOSURE',cap:20}));
  out.push(txt(458,458,pad3(c.token),{f:P.acc,s:19,an:'end',ls:1}));
  return wrap(out.join(''),P.bg);}},

{id:'spct_chromatography',name:'Chromatography Strip',fam:'SPECTRUM',tier:1,
 note:'four lanes, and the token lane is the one that ran',
 params:[{k:'lanes',l:'Lanes',t:'range',min:3,max:6,d:4},{k:'front',l:'Solvent front',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'chrom'),out=[];
  const lanes=clamp(I(p.lanes==null?4:p.lanes),3,6);
  const mine=p9pick(c,'lane',lanes);
  const x0=92,W=328,yTop=98,yBase=406;
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9rect(x0,yTop,W,yBase-yTop,mix(P.bg,P.ink,0.05),P.rule,1.3));
  const lw=W/lanes;
  for(let i=1;i<lanes;i++)out.push(p9line(x0+i*lw,yTop,x0+i*lw,yBase,P.faint,FINE9));
  const frontT=0.82;
  const fy=yBase-(yBase-yTop)*frontT;
  if(p.front!==false){
   out.push(`<line x1="${F(x0)}" y1="${F(fy)}" x2="${F(x0+W)}" y2="${F(fy)}" stroke="${P.mid}" stroke-width="1" stroke-dasharray="4 3"/>`);
   out.push(txt(x0+W+8,fy+3.4,'FRONT',{f:P.mid,s:8.4,ls:1.4}));}
  out.push(`<line x1="${F(x0)}" y1="${F(yBase-14)}" x2="${F(x0+W)}" y2="${F(yBase-14)}" stroke="${P.mid}" stroke-width="1" stroke-dasharray="4 3"/>`);
  out.push(txt(x0-8,yBase-10.6,'ORIGIN',{f:P.mid,s:8.4,ls:1.4,an:'end'}));
  for(let i=0;i<lanes;i++){
   const cx=x0+i*lw+lw/2,on=i===mine;
   const spots=2+(hashStr('sp:'+c.seed+':'+i)%3)+(on?1:0);
   for(let k=0;k<spots;k++){
    const rf=0.12+(k+1)/(spots+1)*0.68*(0.85+er()*0.3);
    const y=yBase-14-(yBase-14-fy)*rf;
    const rx=lw*0.32*(0.66+er()*0.44),ry=rx*0.5;
    const col=on?P.acc:mix(P.ink,P.bg,0.14+er()*0.18);
    out.push(`<ellipse cx="${F(cx)}" cy="${F(y)}" rx="${F(rx)}" ry="${F(ry)}" fill="${col}" opacity="${F(on?0.62+0.32*(k/spots):0.6+er()*0.3)}"/>`);
    if(on&&k===spots-1){
     out.push(`<ellipse cx="${F(cx)}" cy="${F(y)}" rx="${F(rx+7)}" ry="${F(ry+7)}" fill="none" stroke="${P.acc}" stroke-width="${FINE9}"/>`);
     out.push(p9line(cx+rx+7,y,x0+W+6,y,P.acc,FINE9,0.8));
     out.push(txt(x0+W+10,y+3.4,'RF '+F(rf*100)/100,{f:P.acc,s:8.6,ls:1}));}}
   out.push(txt(cx,yBase+16,'LANE '+pad2(i+1),{f:on?P.acc:P.mid,s:8.4,an:'middle',ls:1}));}
  out.push(txt(52,66,'CHROMATOGRAM',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(460,66,pad2(lanes)+' LANES',{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  out.push(p9line(52,76,460,76,P.faint,FINE9));
  out.push(p9label(c,P,52,452,290,{fallback:'UNTITLED RUN',cap:16}));
  out.push(txt(460,468,'LANE '+pad2(mine+1)+'  NO '+pad3(c.token),{f:P.acc,s:9.4,ls:1.2,an:'end'}));
  return wrap(out.join(''),P.bg);}},

{id:'spct_colour_scale',name:'Colour Scale',fam:'SPECTRUM',tier:1,
 note:'a twenty four step scale with the marker at the hour the token was kept',
 params:[{k:'steps',l:'Steps',t:'range',min:12,max:24,d:24},{k:'swatch',l:'Held swatch',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),out=[];
  const n=clamp(I(p.steps==null?24:p.steps),12,24);
  const h=hourOf(c),idx=clamp(Math.floor(h/24*n),0,n-1);
  // The step height is computed from the count so twenty four steps fill the
  // same block that twelve do. A fixed step height ran the scale, the swatch
  // and the caption straight off the bottom of the frame.
  const x0=64,W=384,y0=148,BLK=252,row=BLK/n,gap=Math.min(3,row*0.22),sh=row-gap;
  out.push(p9rect(0,0,512,512,P.bg));
  const warm=mix(P.acc,'#ffffff',0.1),cool=mix(P.ink,'#ffffff',0.16);
  for(let i=0;i<n;i++){
   const t=i/(n-1),y=y0+i*row,on=i===idx;
   const col=mix(warm,cool,t);
   // Every step is the same width. Shortening the unselected ones turned a
   // colour ramp into something that read as a bar chart.
   out.push(p9rect(x0,y,W,sh,col,on?P.acc:'none',on?1.4:0,on?1:0.88));
   out.push(txt(x0-10,y+sh-0.6,pad2(i),{f:on?P.acc:P.mid,s:Math.min(8,row-1.5),an:'end',ls:0.8}));
   if(on){out.push(p9path('M'+F(x0+W+10)+' '+F(y+sh/2)+'l10 -6v12Z',P.acc));
    out.push(txt(x0+W+26,y+sh/2+3.4,'STEP '+pad2(i),{f:P.acc,s:9.4,ls:1.2}));}}
  const yEnd=y0+BLK;
  out.push(p9rect(x0-1,y0-1,W+2,BLK-gap+2,'none',P.rule,1.2));
  out.push(p9line(x0,y0-8,x0+W,y0-8,P.rule,HAIR9));
  out.push(txt(x0,y0-14,'WARM END',{f:P.mid,s:8.4,ls:1.8}));
  out.push(txt(x0+W,y0-14,'COOL END',{f:P.mid,s:8.4,ls:1.8,an:'end'}));
  out.push(p9line(x0,yEnd+4,x0+W,yEnd+4,P.rule,HAIR9));
  if(p.swatch!==false){
   const sw=mix(warm,cool,idx/(n-1));
   out.push(p9rect(x0,yEnd+22,64,44,sw,P.rule,1.2));
   out.push(txt(x0+76,yEnd+40,'HELD SWATCH',{f:P.mid,s:8.6,ls:1.8}));
   out.push(txt(x0+76,yEnd+58,'KEPT AT '+hhmm(c),{f:P.acc,s:10.4,ls:1.2}));}
  out.push(txt(64,74,'COLOUR SCALE',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(448,74,pad2(n)+' STEPS',{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  out.push(p9line(64,84,448,84,P.faint,FINE9));
  const nm=UP9(c.name)||'UNTITLED SCALE';
  out.push(txt(64,114,nm,{f:P.ink,fam:'s',w:600,s:p9fit(nm,384,20,10)}));
  out.push(txt(448,yEnd+58,pad3(c.token),{f:P.acc,s:17,an:'end',ls:1}));
  return wrap(out.join(''),P.bg);}},

{id:'spct_filter_stack',name:'Filter Stack',fam:'SPECTRUM',tier:1,
 note:'the token filter sits on top of the stack and is the one outlined',
 params:[{k:'count',l:'Filters',t:'range',min:3,max:6,d:4},{k:'table',l:'Transmission table',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'filt'),out=[];
  const n=clamp(I(p.count==null?4:p.count),3,6);
  const top=p9pick(c,'filter',n);
  out.push(p9rect(0,0,512,512,P.bg));
  const size=168,cx=214,cy=214;
  const order=[];for(let i=0;i<n;i++)if(i!==top)order.push(i);
  order.push(top);
  const cols=[];for(let i=0;i<n;i++)cols.push(mix(mix(P.acc,P.ink,i/Math.max(1,n-1)),P.bg,0.12));
  order.forEach((i,k)=>{
   const off=(k-(n-1)/2)*26;
   const x=cx+off*0.9,y=cy+off*0.62;
   const on=i===top;
   out.push(p9rect(x-size/2,y-size/2,size,size,cols[i],on?P.acc:mix(P.ink,P.bg,0.3),on?1.8:HAIR9,on?0.72:0.5));
   out.push(txt(x-size/2+8,y-size/2+16,'F'+pad2(i+1),{f:on?P.acc:P.mid,s:9,ls:1.2}));});
  const tx=cx+((n-1)/2)*26*0.9+size/2;
  out.push(p9line(tx+6,cy+((n-1)/2)*26*0.62-size/2+10,tx+34,96,P.acc,FINE9,0.85));
  out.push(txt(tx+38,94,'ON TOP',{f:P.acc,s:9.4,ls:1.4}));
  out.push(txt(tx+38,108,'FILTER F'+pad2(top+1),{f:P.mid,s:8.6,ls:1.2}));
  if(p.table!==false){
   out.push(p9line(48,382,464,382,P.rule,HAIR9));
   out.push(txt(48,396,'FILTER',{f:P.mid,s:8.2,ls:1.8}));
   out.push(txt(150,396,'TONE',{f:P.mid,s:8.2,ls:1.8}));
   out.push(txt(464,396,'ORDER',{f:P.mid,s:8.2,ls:1.8,an:'end'}));
   for(let i=0;i<n;i++){const y=414+i*17,on=i===top;
    out.push(txt(48,y,'F'+pad2(i+1),{f:on?P.acc:P.ink,s:9,ls:1}));
    out.push(p9rect(150,y-8,44,10,cols[i],P.faint,FINE9));
    out.push(txt(464,y,on?'TOP':pad2(order.indexOf(i)+1),{f:on?P.acc:P.mid,s:9,ls:1,an:'end'}));}}
  out.push(txt(48,66,'FILTER STACK',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(464,66,pad2(n)+' GELS',{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  out.push(p9line(48,76,464,76,P.faint,FINE9));
  const nm=UP9(c.name)||'UNTITLED STACK';
  out.push(txt(48,106,nm,{f:P.ink,fam:'s',w:600,s:p9fit(nm,300,18,9)}));
  out.push(txt(464,414+n*17+8,'NO '+pad3(c.token),{f:P.acc,s:11,ls:1.2,an:'end'}));
  return wrap(out.join(''),P.bg);}},

{id:'spct_step_wedge',name:'Step Wedge',fam:'SPECTRUM',tier:1,
 note:'a densitometry target with the notch cut at the token step',
 params:[{k:'steps',l:'Steps',t:'range',min:9,max:21,d:15},{k:'patch',l:'Corner patches',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),out=[];
  const n=clamp(I(p.steps==null?15:p.steps),9,21);
  const mine=p9pick(c,'wedge',n);
  const x0=56,W=400,y=176,H=132;
  const sw=W/n;
  out.push(p9rect(0,0,512,512,P.bg));
  for(let i=0;i<n;i++){
   const t=i/(n-1),on=i===mine;
   out.push(p9rect(x0+i*sw,y,sw,H,mix(P.light?'#ffffff':P.bg,P.light?P.ink:'#ffffff',t)));
   out.push(txt(x0+i*sw+sw/2,y+H+16,pad2(i),{f:on?P.acc:P.mid,s:8,an:'middle'}));
   if(on){
    out.push(p9rect(x0+i*sw-1.5,y-13,sw+3,H+26,'none',P.acc,1.6));
    out.push(p9path('M'+F(x0+i*sw+sw/2)+' '+F(y-18)+'l7 -11h-14Z',P.acc));
    out.push(txt(clamp(x0+i*sw+sw/2,x0+40,x0+W-40),y-36,'STEP '+pad2(i),{f:P.acc,s:9.4,ls:1.4,an:'middle'}));}}
  out.push(p9rect(x0,y,W,H,'none',P.rule,1.3));
  if(p.patch!==false){
   const pc=[['MIN',mix(P.light?'#ffffff':P.bg,P.light?P.ink:'#ffffff',0)],['MID',mix(P.light?'#ffffff':P.bg,P.light?P.ink:'#ffffff',0.5)],['MAX',mix(P.light?'#ffffff':P.bg,P.light?P.ink:'#ffffff',1)],['KEY',P.acc]];
   pc.forEach((q,i)=>{const x=x0+i*102;
    out.push(p9rect(x,352,74,40,q[1],P.rule,HAIR9));
    out.push(txt(x,404,q[0],{f:P.mid,s:8.4,ls:1.8}));});}
  out.push(txt(56,72,'STEP WEDGE',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(456,72,pad2(n)+' STEPS',{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  out.push(p9line(56,82,456,82,P.faint,FINE9));
  out.push(p9label(c,P,56,442,290,{fallback:'UNTITLED TARGET',cap:17}));
  out.push(txt(456,458,pad3(c.token),{f:P.acc,s:19,an:'end',ls:1}));
  return wrap(out.join(''),P.bg);}},

{id:'spct_grating_orders',name:'Grating Orders',fam:'SPECTRUM',tier:1,
 note:'a ruled grating throwing orders either side of zero, one of them yours',
 params:[{k:'orders',l:'Orders',t:'range',min:1,max:4,d:3},{k:'ruling',l:'Ruling detail',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),out=[];
  const m=clamp(I(p.orders==null?3:p.orders),1,4);
  const list=[];for(let i=-m;i<=m;i++)list.push(i);
  const mine=list[p9pick(c,'order',list.length)];
  const sx=256,sy=112,gy=250,scr=436;
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9rect(146,gy,220,18,mix(P.bg,P.ink,0.14),P.rule,1.3));
  if(p.ruling!==false){let d='';
   for(let i=0;i<=55;i++)d+='M'+F(148+i*4)+' '+F(gy+2)+'v14';
   out.push(p9path(d,'none',mix(P.ink,P.bg,0.24),FINE9,0.9));}
  out.push(p9line(sx,sy,sx,gy,mix(P.ink,P.bg,0.2),1.4));
  out.push(p9circ(sx,sy,7,'none',P.rule,1.2));
  out.push(p9circ(sx,sy,2.6,P.mid));
  out.push(txt(sx+16,sy+4,'SLIT',{f:P.mid,s:8.4,ls:1.6}));
  // A screen at the bottom gives the orders somewhere to land, which is what
  // turns a fan of rays into an instrument.
  out.push(p9line(44,scr,468,scr,P.rule,1.4));
  out.push(txt(44,scr+16,'SCREEN',{f:P.mid,s:8.2,ls:1.8}));
  for(const o of list){
   const spread=o*(58/Math.max(1,m))*Math.PI/180;
   const x2=clamp(sx+Math.tan(spread)*(scr-gy-18),42,470),y2=scr;
   const on=o===mine;
   out.push(p9line(sx,gy+18,x2,y2,on?P.acc:mix(P.ink,P.bg,0.34),on?2.2:1,on?1:0.7));
   out.push(p9circ(x2,y2,on?6:3.4,on?P.acc:mix(P.ink,P.bg,0.3)));
   out.push(txt(clamp(x2,40,472),scr+16,(o>0?'+':'')+String(o),{f:on?P.acc:P.mid,s:on?11:9,an:'middle',ls:1}));
   if(on)out.push(p9circ(x2,y2,13,'none',P.acc,FINE9,0.8));}
  out.push(txt(48,60,'DIFFRACTION ORDERS',{f:P.mid,s:9,ls:2}));
  out.push(txt(464,60,'ZERO AT CENTRE',{f:P.mid,s:8.4,ls:1.4,an:'end'}));
  out.push(p9line(48,70,464,70,P.faint,FINE9));
  out.push(txt(48,176,'ORDER '+(mine>0?'PLUS ':mine<0?'MINUS ':'')+String(Math.abs(mine)),{f:P.acc,s:15,ls:1.4}));
  out.push(txt(48,194,'IS SPECIMEN NO '+pad3(c.token),{f:P.mid,s:8.6,ls:1.4}));
  const nm=UP9(c.name)||'UNTITLED RULING';
  out.push(txt(48,494,nm,{f:P.ink,fam:'s',w:600,s:p9fit(nm,290,16,9)}));
  out.push(txt(464,494,hhmm(c),{f:P.mid,s:10,ls:1.4,an:'end'}));
  return wrap(out.join(''),P.bg);}},

// ----------------------------------------------------------------- CIRCUIT
{id:'circ_pcb_trace',name:'Board Trace',fam:'CIRCUIT',tier:1,
 note:'one net on the board carries signal, and that net is the token',
 params:[{k:'nets',l:'Nets',t:'range',min:5,max:14,d:9},{k:'silk',l:'Silkscreen',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'pcb'),out=[];
  const board=mix(P.bg,P.ink,P.light?0.1:0.14);
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9rect(30,30,452,452,board,P.rule,1.5));
  for(const q of [[52,52],[460,52],[52,460],[460,460]]){
   out.push(p9circ(q[0],q[1],9,'none',P.mid,1.4));
   out.push(p9circ(q[0],q[1],4.4,P.bg));}
  const n=clamp(I(p.nets==null?9:p.nets),5,14);
  const mine=p9pick(c,'net',n);
  const G=22,x0=68,y0=68;
  // Orthogonal routing with mitred corners, which is what a board looks like
  // and what a plain polyline does not.
  const route=(sx,sy,ex,ey,rng)=>{
   let d='M'+F(sx)+' '+F(sy);
   let x=sx,y=sy;
   const legs=2+(rng()*2|0);
   for(let i=0;i<legs;i++){
    const t=(i+1)/legs;
    const nx=sx+(ex-sx)*t,ny=sy+(ey-sy)*t;
    const mid=(x+nx)/2;
    d+='L'+F(mid-6)+' '+F(y)+'L'+F(mid+6)+' '+F(y+(ny>y?6:ny<y?-6:0));
    d+='L'+F(mid+6)+' '+F(ny-(ny>y?6:ny<y?-6:0))+'L'+F(mid+12)+' '+F(ny);
    x=mid+12;y=ny;}
   d+='L'+F(ex)+' '+F(ey);
   return d;};
  const nets=[];
  for(let i=0;i<n;i++){
   const sy=y0+((i*3)%16)*G+er()*8,ey=y0+((i*5+3)%16)*G+er()*8;
   nets.push({sx:x0,sy:clamp(sy,60,452),ex:444,ey:clamp(ey,60,452),r:RNG(hashStr('net:'+c.seed+':'+i))});}
  nets.forEach((q,i)=>{if(i===mine)return;
   out.push(p9path(route(q.sx,q.sy,q.ex,q.ey,q.r),'none',mix(P.ink,board,0.34),1.8,0.75));});
  const M=nets[mine];
  out.push(p9path(route(M.sx,M.sy,M.ex,M.ey,M.r),'none',mix(P.acc,board,0.55),5.4,0.5));
  out.push(p9path(route(M.sx,M.sy,M.ex,M.ey,M.r),'none',P.acc,2.4));
  nets.forEach((q,i)=>{
   const on=i===mine;
   for(const e of [[q.sx,q.sy],[q.ex,q.ey]]){
    out.push(p9circ(e[0],e[1],on?7:5.4,on?P.acc:mix(P.ink,board,0.28)));
    out.push(p9circ(e[0],e[1],on?3:2.4,board));}});
  if(p.silk!==false){
   // The silkscreen sits between the mounting holes, not under them. The
   // first pass put the board name and the number straight through the two
   // top corner pads.
   out.push(txt(48,470,'NET '+pad2(mine+1)+' LIVE',{f:P.acc,s:9,ls:1.6}));
   out.push(txt(464,470,'REV '+pad2(1+hashStr('rv:'+c.seed)%20),{f:mix(P.ink,board,0.4),s:8.4,ls:1.6,an:'end'}));
   const silk=UP9(c.name).slice(0,26)||'UNTITLED BOARD';
   out.push(txt(256,52,silk,{f:P.mid,s:p9fit(silk,300,11,7),ls:1.6,an:'middle'}));
   out.push(txt(256,470,'NO '+pad3(c.token),{f:P.acc,s:10,ls:1.4,an:'middle'}));
   for(let i=0;i<n;i++)out.push(txt(x0-18,nets[i].sy+3.2,'N'+pad2(i+1),{f:i===mine?P.acc:mix(P.ink,board,0.45),s:7.6,an:'end'}));}
  out.push(txt(256,500,[UP9(c.date),UP9(c.place)].filter(Boolean).join('    '),{f:P.mid,s:8.4,ls:2,an:'middle'}));
  return wrap(out.join(''),P.bg);}},

{id:'circ_breadboard',name:'Breadboard',fam:'CIRCUIT',tier:1,
 note:'the jumper the token laid down is the one in accent',
 params:[{k:'jumpers',l:'Jumpers',t:'range',min:3,max:9,d:5},{k:'chip',l:'Chip across the gutter',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'bb'),out=[];
  const body=mix(P.bg,P.light?'#000000':'#ffffff',0.06);
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9rect(38,74,436,368,body,P.rule,1.4));
  const cols=24,rows=10,x0=56,y0=104,gx=17.4,gy=28;
  let holes='';
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const y=y0+j*gy+(j>=rows/2?26:0);
   holes+='M'+F(x0+i*gx-1.8)+' '+F(y)+'a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0';}
  out.push(p9path(holes,mix(P.ink,body,0.16),'none',0,0.9));
  const gut=y0+(rows/2-1)*gy+13;
  out.push(p9rect(x0-10,gut+2,cols*gx+8,20,mix(body,P.ink,0.08),P.faint,FINE9));
  for(const r of [86,424]){
   out.push(p9line(46,r,466,r,mix(P.acc,body,0.5),1.2,0.7));
   out.push(p9line(46,r+8,466,r+8,mix(P.ink,body,0.4),1.2,0.5));}
  if(p.chip!==false){
   out.push(p9rect(x0+5*gx,gut-6,gx*6,34,mix(P.ink,body,0.12),P.rule,HAIR9));
   out.push(p9circ(x0+5*gx+8,gut+2,3,'none',mix(body,P.bg,0.6),FINE9));
   out.push(txt(x0+5*gx+gx*3,gut+16,'IC '+pad2(1+hashStr('ic:'+c.seed)%40),{f:mix(body,P.bg,0.8),s:7.6,an:'middle',ls:1}));}
  const n=clamp(I(p.jumpers==null?5:p.jumpers),3,9);
  const mine=p9pick(c,'jumper',n);
  for(let i=0;i<n;i++){
   const a=(hashStr('ja:'+c.seed+':'+i)%cols),b=(hashStr('jb:'+c.seed+':'+i)%cols);
   const ra=(hashStr('jra:'+c.seed+':'+i)%(rows/2)),rb=rows/2+(hashStr('jrb:'+c.seed+':'+i)%(rows/2));
   const ax=x0+a*gx,ay=y0+ra*gy,bx=x0+b*gx,by=y0+rb*gy+26;
   const on=i===mine;
   // A quadratic with one peak reads as a jumper lying over the board. The
   // cubic version tucked its control points behind the endpoints and drew a
   // straight diagonal scratch instead.
   const lift=22+er()*22;
   out.push(p9path(`M${F(ax)} ${F(ay)}Q${F((ax+bx)/2)} ${F(Math.min(ay,by)-lift)} ${F(bx)} ${F(by)}`,'none',
    on?P.acc:mix(P.ink,body,0.14),on?3.4:2.4,on?1:0.9));
   out.push(p9circ(ax,ay,on?3.4:2.6,on?P.acc:mix(P.ink,body,0.2)));
   out.push(p9circ(bx,by,on?3.4:2.6,on?P.acc:mix(P.ink,body,0.2)));}
  out.push(txt(38,60,'BREADBOARD',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(474,60,pad2(n)+' JUMPERS',{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  out.push(txt(474,462,'JUMPER '+pad2(mine+1)+' IS YOURS',{f:P.acc,s:9,ls:1.4,an:'end'}));
  out.push(p9label(c,P,38,466,290,{fallback:'UNTITLED BUILD',cap:15}));
  out.push(txt(474,492,pad3(c.token),{f:P.acc,s:16,an:'end',ls:1}));
  return wrap(out.join(''),P.bg);}},

{id:'circ_schematic',name:'Schematic',fam:'CIRCUIT',tier:1,
 note:'a ladder of parts with the token part called out and valued',
 params:[{k:'rungs',l:'Rungs',t:'range',min:3,max:7,d:5},{k:'refs',l:'Reference designators',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),out=[];
  const n=clamp(I(p.rungs==null?5:p.rungs),3,7);
  const mine=p9pick(c,'rung',n);
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9frame(P,26,0));
  const xL=94,xR=418,yT=112,yB=yT+n*54;
  out.push(p9line(xL,yT-24,xL,yB+24,P.ink,1.3));
  out.push(p9line(xR,yT-24,xR,yB+24,P.ink,1.3));
  out.push(p9line(xL,yT-24,xR,yT-24,P.ink,1.3));
  out.push(p9line(xL-14,yB+24,xL+14,yB+24,P.ink,1.4));
  out.push(p9line(xL-9,yB+30,xL+9,yB+30,P.ink,1.4));
  out.push(p9line(xL-4,yB+36,xL+4,yB+36,P.ink,1.4));
  out.push(p9line(xL,yB+24,xR,yB+24,P.ink,1.3));
  const kinds=['RES','CAP','IND','LED'];
  for(let i=0;i<n;i++){
   const y=yT+i*54,on=i===mine;
   const col=on?P.acc:P.ink,sw=on?1.9:1.2;
   const k=kinds[hashStr('kd:'+c.seed+':'+i)%4];
   out.push(p9line(xL,y,232,y,col,sw));
   out.push(p9line(280,y,xR,y,col,sw));
   if(k==='RES'){let d='M232 '+F(y);
    for(let z=0;z<6;z++)d+='L'+F(236+z*8)+' '+F(y+(z%2?7:-7));
    d+='L280 '+F(y);out.push(p9path(d,'none',col,sw));}
   else if(k==='CAP'){out.push(p9line(232,y,250,y,col,sw));out.push(p9line(250,y-11,250,y+11,col,sw+0.4));
    out.push(p9line(262,y-11,262,y+11,col,sw+0.4));out.push(p9line(262,y,280,y,col,sw));}
   else if(k==='IND'){let d='M232 '+F(y);
    for(let z=0;z<4;z++)d+='a6 6 0 0 1 12 0';d+='L280 '+F(y);
    out.push(p9path(d,'none',col,sw));}
   else{out.push(p9circ(256,y,12,'none',col,sw));
    out.push(p9path('M250 '+F(y-6)+'l12 6l-12 6Z',col));
    out.push(p9path('M266 '+F(y-9)+'l7 -7M270 '+F(y-4)+'l7 -7','none',col,FINE9));}
   if(p.refs!==false){
    out.push(txt(256,y-18,k+pad2(i+1),{f:col,s:9,an:'middle',ls:1.2}));
    out.push(txt(256,y+26,on?'NO '+pad3(c.token):pad2(10+((hashStr('vv:'+c.seed+':'+i))%89))+' UNITS',{f:on?P.acc:P.mid,s:8.4,an:'middle',ls:1}));}
   if(on){out.push(p9rect(224,y-30,64,60,'none',P.acc,FINE9,0.7));
    out.push(p9line(288,y-30,384,72,P.acc,FINE9,0.7));
    out.push(txt(388,70,'THIS ONE',{f:P.acc,s:9.4,ls:1.4}));}}
  out.push(txt(44,62,'SCHEMATIC',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(468,62,'SHEET 1 OF 1',{f:P.mid,s:8.4,ls:1.6,an:'end'}));
  out.push(p9label(c,P,44,446,290,{fallback:'UNTITLED CIRCUIT',cap:15}));
  out.push(txt(468,446,hhmm(c),{f:P.mid,s:10,ls:1.4,an:'end'}));
  return wrap(out.join(''),P.bg);}},

{id:'circ_resistor_bands',name:'Resistor Bands',fam:'CIRCUIT',tier:1,
 note:'the bands spell the token number, and the tolerance band is the rarity',
 params:[{k:'row',l:'Reel below',t:'toggle',d:true},{k:'lead',l:'Lead length',t:'range',min:20,max:70,d:44}],
 render(p,c){
  const P=p9plate(c),out=[];
  const digits=pad3(c.token%1000).split('').map(Number);
  const mult=String(c.token).length-1;
  const tolCol={LEGENDARY:P.acc,EPIC:mix(P.acc,P.ink,0.35),RARE:mix(P.ink,P.acc,0.35),COMMON:mix(P.ink,P.bg,0.3)}[c.rarity||'COMMON'];
  const swatch=(v)=>mix(mix(P.ink,P.acc,(v%5)/4),P.bg,v>=5?0.34:0.06);
  const lead=clamp(I(p.lead==null?44:p.lead),20,70);
  const bx=140,bw=232,by=180,bh=88;
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9line(bx-lead,by+bh/2,bx,by+bh/2,mix(P.ink,P.bg,0.2),3.4));
  out.push(p9line(bx+bw,by+bh/2,bx+bw+lead,by+bh/2,mix(P.ink,P.bg,0.2),3.4));
  out.push(`<rect x="${F(bx)}" y="${F(by)}" width="${F(bw)}" height="${F(bh)}" rx="26" fill="${mix(P.bg,P.ink,0.16)}" stroke="${P.rule}" stroke-width="1.4"/>`);
  const bands=[digits[0],digits[1],digits[2],mult];
  bands.forEach((v,i)=>{
   const x=bx+28+i*36;
   out.push(p9rect(x,by+4,17,bh-8,swatch(v),null,0,0.95));
   out.push(txt(x+8.5,by+bh+18,String(v),{f:P.mid,s:9,an:'middle'}));});
  out.push(p9rect(bx+bw-30,by+4,13,bh-8,tolCol,null,0,0.95));
  out.push(txt(bx+bw-23.5,by+bh+18,'T',{f:P.mid,s:9,an:'middle'}));
  out.push(txt(bx,by-16,'BANDS READ '+pad3(c.token),{f:P.acc,s:10,ls:1.4}));
  out.push(txt(bx+bw,by-16,(c.rarity||'COMMON')+' TOLERANCE',{f:P.mid,s:8.6,ls:1.4,an:'end'}));
  if(p.row!==false){
   const er=p9evt(c,'reel');
   out.push(p9line(56,392,456,392,P.faint,FINE9));
   out.push(p9line(56,346,456,346,P.faint,FINE9));
   for(let i=0;i<10;i++){
    const x=68+i*40,on=i===((c.token-1)%10);
    out.push(p9line(x,346,x,392,mix(P.ink,P.bg,0.5),1.1,0.8));
    out.push(`<rect x="${F(x-13)}" y="${F(358)}" width="26" height="22" rx="7" fill="${mix(P.bg,P.ink,on?0.3:0.12)}" stroke="${on?P.acc:P.faint}" stroke-width="${on?1.3:FINE9}"/>`);
    for(let k=0;k<3;k++)out.push(p9rect(x-8+k*6,360,3,18,swatch((hashStr('rb:'+c.seed+':'+i+':'+k))%10),null,0,0.9));
    if(on)out.push(txt(x,408,'YOURS',{f:P.acc,s:8,an:'middle',ls:1.2}));}
   out.push(txt(56,332,'TAPED REEL',{f:P.mid,s:8.4,ls:1.8}));}
  out.push(txt(56,72,'COLOUR CODE',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(456,72,'FOUR BAND',{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  out.push(p9line(56,82,456,82,P.faint,FINE9));
  out.push(p9label(c,P,56,452,300,{fallback:'UNTITLED PART',cap:16}));
  return wrap(out.join(''),P.bg);}},

{id:'circ_logic_gates',name:'Logic Gates',fam:'CIRCUIT',tier:1,
 note:'the input word is the token in binary, and the high lines are lit',
 params:[{k:'stages',l:'Stages',t:'range',min:2,max:4,d:3},{k:'labels',l:'State labels',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),out=[];
  const st=clamp(I(p.stages==null?3:p.stages),2,4);
  const nIn=Math.pow(2,st);
  const bits=[];for(let i=0;i<nIn;i++)bits.push((c.token>>i)&1);
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9frame(P,26,0));
  const x0=86,xEnd=440,yTop=118,H=280;
  const hot=(v)=>v?P.acc:mix(P.ink,P.bg,0.42);
  let level=bits.slice();
  let ys=[];for(let i=0;i<nIn;i++)ys.push(yTop+(i+0.5)*(H/nIn));
  const kinds=['AND','OR','XOR','NAND'];
  for(let s=0;s<st;s++){
   const x=x0+ (s+1)*((xEnd-x0)/(st+1));
   const next=[],ny=[];
   for(let i=0;i<level.length;i+=2){
    const y=(ys[i]+ys[i+1])/2;
    const k=kinds[hashStr('gk:'+c.seed+':'+s+':'+i)%4];
    const v=k==='AND'?(level[i]&level[i+1]):k==='OR'?(level[i]|level[i+1]):k==='XOR'?(level[i]^level[i+1]):(1-(level[i]&level[i+1]));
    out.push(p9line(x-70,ys[i],x-24,ys[i],hot(level[i]),level[i]?1.9:1.1));
    out.push(p9line(x-70,ys[i+1],x-24,ys[i+1],hot(level[i+1]),level[i+1]?1.9:1.1));
    out.push(p9line(x-24,ys[i],x-24,ys[i+1],mix(P.ink,P.bg,0.5),1));
    const gh=Math.max(26,Math.abs(ys[i+1]-ys[i])*0.9);
    out.push(p9path(`M${F(x-24)} ${F(y-gh/2)}h14a${F(gh/2)} ${F(gh/2)} 0 0 1 0 ${F(gh)}h-14Z`,mix(P.bg,P.ink,0.06),P.ink,1.3));
    if(k==='NAND')out.push(p9circ(x+gh/2-8,y,4,P.bg,P.ink,1.1));
    out.push(txt(x-19,y+3.4,k==='NAND'?'ND':k.slice(0,2),{f:P.mid,s:7.6,ls:0.6}));
    out.push(p9line(x+gh/2-(k==='NAND'?2:10),y,x+52,y,hot(v),v?1.9:1.1));
    next.push(v);ny.push(y);}
   level=next;ys=ny;}
  for(let i=0;i<nIn;i++){
   out.push(p9circ(x0-4,yTop+(i+0.5)*(H/nIn),4.4,hot(bits[i])));
   if(p.labels!==false)out.push(txt(x0-16,yTop+(i+0.5)*(H/nIn)+3.4,String(bits[i]),{f:hot(bits[i]),s:9,an:'end'}));}
  out.push(p9circ(ys.length?xEnd-4:xEnd,ys[0],6.4,hot(level[0])));
  if(p.labels!==false)out.push(txt(xEnd+12,ys[0]+3.4,level[0]?'HIGH':'LOW',{f:hot(level[0]),s:9.4,ls:1.2}));
  out.push(txt(44,62,'LOGIC LADDER',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(468,62,'WORD '+pad3(c.token),{f:P.acc,s:9,ls:1.4,an:'end'}));
  out.push(p9line(44,72,468,72,P.faint,FINE9));
  out.push(txt(44,424,'INPUT IS THE TOKEN IN BINARY',{f:P.mid,s:8.6,ls:1.4}));
  out.push(p9label(c,P,44,446,300,{fallback:'UNTITLED LOGIC',cap:16}));
  return wrap(out.join(''),P.bg);}},

{id:'circ_solder_side',name:'Solder Side',fam:'CIRCUIT',tier:1,
 note:'the flagged joint is the one this token reworked',
 params:[{k:'pads',l:'Pad rows',t:'range',min:4,max:8,d:6},{k:'plane',l:'Ground plane',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'sold'),out=[];
  const board=mix(P.bg,P.ink,P.light?0.12:0.16);
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9rect(34,34,444,444,board,P.rule,1.5));
  const rows=clamp(I(p.pads==null?6:p.pads),4,8),cols=rows+1;
  const x0=88,y0=110,gx=(336)/(cols-1),gy=(268)/(rows-1);
  // The ground plane is hatch clipped to the board. Unclipped it ran off the
  // copper and hatched the page, which is invisible on a dark palette and
  // obvious on a light one.
  if(p.plane!==false)out.push(`<g opacity="0.16">${p9hatch(38,38,436,436,10,P.ink,FINE9,-1)}</g>`);
  const n=rows*cols;
  const mine=hashStr('so:'+c.seed+':'+c.token)%n;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const k=j*cols+i,x=x0+i*gx,y=y0+j*gy,on=k===mine;
   const r=7+er()*3;
   out.push(p9circ(x,y,r+2.4,on?mix(P.acc,board,0.4):mix(P.ink,board,0.62),null,0,0.9));
   out.push(p9circ(x,y,r,on?P.acc:mix(P.ink,board,0.24),null,0,1));
   out.push(p9circ(x,y,r*0.34,board));
   if(er()>0.62){const dx=(er()-0.5)*gx*0.8,dy=(er()-0.5)*gy*0.5;
    out.push(p9line(x,y,x+dx,y+dy,mix(P.ink,board,0.44),1.6,0.8));}
   if(on){out.push(p9circ(x,y,r+11,'none',P.acc,1.2));
    out.push(p9line(x+r+11,y,404,84,P.acc,FINE9,0.8));
    out.push(txt(404,80,'REWORKED',{f:P.acc,s:9.4,ls:1.4,an:'end'}));
    out.push(txt(404,94,'JOINT '+pad3(k+1),{f:mix(P.ink,board,0.45),s:8.4,ls:1.2,an:'end'}));}}
  out.push(txt(48,72,'SOLDER SIDE',{f:mix(P.ink,board,0.3),s:9,ls:2.2}));
  out.push(txt(464,458,'NO '+pad3(c.token),{f:P.acc,s:11,ls:1.4,an:'end'}));
  out.push(txt(48,458,UP9(c.name)||'UNTITLED BOARD',{f:mix(P.ink,board,0.28),fam:'s',w:600,s:p9fit(UP9(c.name)||'UNTITLED BOARD',290,17,9)}));
  out.push(txt(256,498,[UP9(c.date),UP9(c.place)].filter(Boolean).join('    '),{f:P.mid,s:8.4,ls:2,an:'middle'}));
  return wrap(out.join(''),P.bg);}},

{id:'circ_signal_path',name:'Signal Path',fam:'CIRCUIT',tier:3,
 note:'SMIL: a pulse walks the live path. Finished as a still without it',
 params:[{k:'blocks',l:'Blocks',t:'range',min:4,max:7,d:5},{k:'speed',l:'Pulse seconds',t:'range',min:2,max:9,d:5}],
 render(p,c){
  const P=p9plate(c),out=[];
  const n=clamp(I(p.blocks==null?5:p.blocks),4,7);
  const dur=clamp(I(p.speed==null?5:p.speed),2,9);
  const names=['INPUT','FILTER','GAIN','MIX','DETECT','DRIVE','OUTPUT'];
  const pid=uid(c,'sig');
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9frame(P,26,0));
  const bw=112,bh=48,x=200;
  const y0=104,step=(300)/(n-1);
  const tap=p9pick(c,'tap',n);
  let d='M'+F(x+bw/2)+' '+F(y0);
  for(let i=0;i<n;i++){
   const y=y0+i*step,on=i===tap;
   const off=(i%2?1:-1)*(i===0||i===n-1?0:34);
   out.push(p9rect(x+off,y-bh/2,bw,bh,mix(P.bg,P.ink,0.05),on?P.acc:P.ink,on?1.9:1.2));
   out.push(txt(x+off+bw/2,y+4,names[i%names.length],{f:on?P.acc:P.ink,s:10,an:'middle',ls:1.4}));
   out.push(txt(x+off-10,y+4,pad2(i+1),{f:P.mid,s:8.4,an:'end'}));
   if(i)d+='L'+F(x+off+bw/2)+' '+F(y-bh/2);
   d+='L'+F(x+off+bw/2)+' '+F(y+bh/2);}
  out.push(`<path id="${pid}" d="${d}" fill="none" stroke="${mix(P.ink,P.bg,0.4)}" stroke-width="1.6"/>`);
  out.push(`<circle r="5.4" fill="${P.acc}"><animateMotion dur="${dur}s" repeatCount="indefinite"><mpath href="#${pid}"/></animateMotion></circle>`);
  out.push(`<circle r="11" fill="${P.acc}" opacity="0.22"><animateMotion dur="${dur}s" repeatCount="indefinite"><mpath href="#${pid}"/></animateMotion></circle>`);
  const ty=y0+tap*step;
  const tox=(tap%2?1:-1)*(tap===0||tap===n-1?0:34);
  out.push(p9line(x+tox+bw+6,ty,412,ty,P.acc,FINE9,0.8));
  out.push(txt(416,ty+3.4,'TAP',{f:P.acc,s:9.4,ls:1.4}));
  out.push(txt(44,60,'SIGNAL PATH',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(468,60,pad2(n)+' BLOCKS',{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  out.push(p9line(44,70,468,70,P.faint,FINE9));
  out.push(p9label(c,P,44,452,290,{fallback:'UNTITLED CHAIN',cap:16}));
  out.push(txt(468,468,'TAP AT '+pad2(tap+1)+'  NO '+pad3(c.token),{f:P.acc,s:9.4,ls:1.2,an:'end'}));
  return wrap(out.join(''),P.bg);}},

// --------------------------------------------------------------- APPARATUS
{id:'appa_retort_flask',name:'Retort And Flask',fam:'APPARATUS',tier:1,
 note:'the level in the flask is the claims, the bubble count is the token',
 params:[{k:'burner',l:'Burner lit',t:'toggle',d:true},{k:'clamp',l:'Stand and clamp',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),tr=p9tok(c,'ret'),out=[];
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9frame(P,26,0));
  const glass=mix(P.ink,P.bg,0.3);
  if(p.clamp!==false){
   out.push(p9rect(66,148,10,268,mix(P.ink,P.bg,0.34)));
   out.push(p9rect(52,414,120,12,mix(P.ink,P.bg,0.24)));
   out.push(p9rect(74,206,74,9,mix(P.ink,P.bg,0.3)));}
  // The retort is one closed vessel: bulb, tapering neck, spout. Drawing the
  // bulb and the neck as three unrelated strokes left a circle with two
  // whiskers, which is not an object anybody would keep.
  const lvlT=clamp((c.claims||0)/Math.max(1,c.total||1),0.12,0.9);
  const bcx=186,bcy=222,br=54;
  const bulb=`M${F(bcx+br*0.72)} ${F(bcy-br*0.7)}`+
   `C${F(bcx+br*0.3)} ${F(bcy-br*1.02)} ${F(bcx-br)} ${F(bcy-br*0.72)} ${F(bcx-br)} ${F(bcy)}`+
   `C${F(bcx-br)} ${F(bcy+br)} ${F(bcx+br)} ${F(bcy+br)} ${F(bcx+br)} ${F(bcy)}`+
   `C${F(bcx+br)} ${F(bcy-br*0.24)} ${F(bcx+br*0.94)} ${F(bcy-br*0.5)} ${F(bcx+br*0.72)} ${F(bcy-br*0.7)}Z`;
  out.push(p9path(bulb,mix(P.bg,P.ink,0.03),glass,1.9));
  out.push(p9path(`M${F(bcx+br*0.62)} ${F(bcy-br*0.86)}C${F(bcx+br*1.5)} ${F(bcy-br*1.2)} ${F(bcx+br*2.3)} ${F(bcy-br*0.9)} ${F(bcx+br*2.72)} ${F(bcy-br*0.34)}`+
   `L${F(bcx+br*2.5)} ${F(bcy-br*0.06)}C${F(bcx+br*2.0)} ${F(bcy-br*0.56)} ${F(bcx+br*1.4)} ${F(bcy-br*0.8)} ${F(bcx+br*0.82)} ${F(bcy-br*0.62)}Z`,
   mix(P.bg,P.ink,0.03),glass,1.7));
  // The charge is a rect clipped to the bulb. Hand fitting a meniscus curve to
  // the vessel wall put the liquid at the top of the flask instead of the
  // bottom, which is the kind of thing only looking at it catches.
  const bid=uid(c,'bulb');
  const lz=bcy+br*0.98-br*1.9*lvlT;
  out.push(`<clipPath id="${bid}"><path d="${bulb}"/></clipPath>`);
  out.push(`<g clip-path="url(#${bid})">`+p9rect(bcx-br-2,lz,br*2+4,br*2,mix(P.acc,P.bg,0.42),'none',0,0.55)+`</g>`);
  out.push(p9line(bcx-br*0.92,lz,bcx+br*0.92,lz,P.acc,1.2,0.8));
  const fx=352,fy=336,fw=88;
  out.push(p9path(`M${F(fx-16)} ${F(fy-84)}v34L${F(fx-fw/2)} ${F(fy+30)}h${F(fw)}L${F(fx+16)} ${F(fy-50)}v-34Z`,'none',glass,1.6));
  const lh=52*lvlT;
  out.push(p9path(`M${F(fx-fw/2*(lh/62)-14)} ${F(fy+30-lh)}L${F(fx-fw/2)} ${F(fy+30)}h${F(fw)}L${F(fx+fw/2*(lh/62)+14)} ${F(fy+30-lh)}Z`,mix(P.acc,P.bg,0.42),P.acc,HAIR9,0.75));
  const nb=clamp(3+(c.token%9),3,12);
  for(let i=0;i<nb;i++){
   const x=fx+(tr()-0.5)*fw*0.7,y=fy+28-tr()*lh*0.9;
   out.push(p9circ(x,y,1.6+tr()*2.6,'none',P.acc,FINE9,0.85));}
  if(p.burner!==false){
   out.push(p9rect(fx-9,fy+72,18,34,mix(P.ink,P.bg,0.26)));
   out.push(p9rect(fx-24,fy+106,48,8,mix(P.ink,P.bg,0.2)));
   out.push(p9path(`M${F(fx-13)} ${F(fy+72)}C${F(fx-9)} ${F(fy+44)} ${F(fx+9)} ${F(fy+44)} ${F(fx+13)} ${F(fy+72)}Z`,mix(P.acc,P.bg,0.3),'none',0,0.8));
   out.push(p9path(`M${F(fx-6)} ${F(fy+72)}C${F(fx-4)} ${F(fy+56)} ${F(fx+4)} ${F(fy+56)} ${F(fx+6)} ${F(fy+72)}Z`,P.acc,'none',0,0.9));}
  out.push(p9line(300,258,304,268,glass,1.4));
  out.push(txt(44,62,'RETORT AND FLASK',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(468,62,hhmm(c),{f:P.mid,s:9,ls:1.6,an:'end'}));
  out.push(p9line(44,72,468,72,P.faint,FINE9));
  out.push(txt(44,118,'CHARGE '+I(lvlT*100)+' PERCENT',{f:P.acc,s:9.4,ls:1.2}));
  out.push(txt(44,132,pad3(c.claims||0)+' OF '+pad3(p9total(c))+' KEPT',{f:P.mid,s:8.6,ls:1.2}));
  out.push(p9label(c,P,44,444,290,{fallback:'UNTITLED RUN',cap:16}));
  out.push(txt(468,444,pad3(c.token),{f:P.acc,s:17,an:'end',ls:1}));
  return wrap(out.join(''),P.bg);}},

{id:'appa_caliper_read',name:'Caliper Reading',fam:'APPARATUS',tier:1,
 note:'the jaws close on a dimension derived from the token, and the vernier reads it',
 params:[{k:'scale',l:'Main divisions',t:'range',min:10,max:20,d:14},{k:'part',l:'Part between jaws',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),out=[];
  const div=clamp(I(p.scale==null?14:p.scale),10,20);
  const steel=mix(P.ink,P.bg,0.3);
  out.push(p9rect(0,0,512,512,P.bg));
  const bx=52,bw=408,by=200;
  out.push(p9rect(bx,by,bw,26,mix(P.bg,P.ink,0.1),steel,1.4));
  let tk='';
  for(let i=0;i<=div*5;i++){const big=i%5===0;
   tk+='M'+F(bx+8+i*((bw-24)/(div*5)))+' '+F(by)+'v'+(big?13:7);}
  out.push(p9path(tk,'none',steel,FINE9));
  for(let i=0;i<=div;i+=2)out.push(txt(bx+8+i*5*((bw-24)/(div*5)),by-6,pad2(i),{f:P.mid,s:8,an:'middle'}));
  const frac=(c.token%1000)/1000;
  const openT=0.18+frac*0.62;
  const jx=bx+8+openT*(bw-32);
  out.push(p9rect(bx-4,by-84,16,86,steel));
  out.push(p9path(`M${F(bx-4)} ${F(by-84)}l-16 -22h16Z`,steel));
  out.push(p9rect(jx,by-84,16,116,steel));
  out.push(p9path(`M${F(jx+16)} ${F(by-84)}l16 -22h-16Z`,steel));
  out.push(p9rect(jx-2,by+26,58,34,mix(P.bg,P.ink,0.08),P.acc,1.4));
  let vt='';
  for(let i=0;i<=10;i++)vt+='M'+F(jx+2+i*5.2)+' '+F(by+26)+'v'+(i%5===0?11:6);
  out.push(p9path(vt,'none',P.acc,FINE9));
  const vidx=I(frac*10)%10;
  out.push(p9line(jx+2+vidx*5.2,by+26,jx+2+vidx*5.2,by+44,P.acc,1.8));
  out.push(txt(jx+28,by+56,'VERNIER',{f:P.acc,s:7.6,an:'middle',ls:1}));
  if(p.part!==false){
   const w=jx-(bx+12);
   out.push(p9rect(bx+12,by-72,w,60,mix(P.ink,P.bg,0.72),P.ink,1.2));
   out.push(p9hatch(bx+12,by-72,w,60,9,mix(P.ink,P.bg,0.5),FINE9,1));
   out.push(p9line(bx+12,by-84,jx,by-84,P.acc,HAIR9));
   out.push(p9line(bx+12,by-90,bx+12,by-78,P.acc,HAIR9));
   out.push(p9line(jx,by-90,jx,by-78,P.acc,HAIR9));
   out.push(txt((bx+12+jx)/2,by-90,F(openT*div*10)+' UNITS',{f:P.acc,s:9.4,an:'middle',ls:1.2}));}
  out.push(txt(52,74,'CALIPER READING',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(460,74,'MAIN AND VERNIER',{f:P.mid,s:8.4,ls:1.4,an:'end'}));
  out.push(p9line(52,84,460,84,P.faint,FINE9));
  out.push(txt(52,344,'READS '+F(openT*div*10),{f:P.acc,fam:'m',s:26,ls:1}));
  out.push(txt(52,364,'DIMENSION SET BY SPECIMEN NO '+pad3(c.token),{f:P.mid,s:8.6,ls:1.2}));
  out.push(p9label(c,P,52,442,300,{fallback:'UNTITLED PART',cap:17}));
  out.push(txt(460,458,hhmm(c),{f:P.mid,s:10,ls:1.4,an:'end'}));
  return wrap(out.join(''),P.bg);}},

{id:'appa_gauge_cluster',name:'Gauge Cluster',fam:'APPARATUS',tier:1,
 note:'four needles, one per fact about the token, and one of them is in the red',
 params:[{k:'red',l:'Warning arc',t:'toggle',d:true},{k:'ticks',l:'Tick density',t:'range',min:8,max:24,d:16}],
 render(p,c){
  const P=p9plate(c),out=[];
  const tk=clamp(I(p.ticks==null?16:p.ticks),8,24);
  const vals=[
   ['HOUR',hourOf(c)/24,hhmm(c)],
   ['CLAIMED',clamp((c.claims||0)/Math.max(1,c.total||1),0,1),pad3(c.claims||0)],
   ['POSITION',clamp(c.token/p9total(c),0,1),pad3(c.token)],
   ['GRADE',({COMMON:0.22,RARE:0.5,EPIC:0.76,LEGENDARY:0.97})[c.rarity]||0.22,(c.rarity||'COMMON').slice(0,4)]];
  const hotIdx=vals.reduce((b,q,i,a)=>q[1]>a[b][1]?i:b,0);
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9rect(34,96,444,300,mix(P.bg,P.ink,0.05),P.rule,1.5));
  vals.forEach((q,i)=>{
   const cx=134+(i%2)*244,cy=178+((i/2)|0)*152,R=64;
   const on=i===hotIdx;
   out.push(p9circ(cx,cy,R,mix(P.bg,P.ink,0.03),P.rule,1.3));
   out.push(p9circ(cx,cy,R-6,'none',P.faint,FINE9));
   let d='';
   for(let k=0;k<=tk;k++){const a=(-210+k*(240/tk))*Math.PI/180;const big=k%4===0;
    d+='M'+F(cx+Math.cos(a)*(R-10))+' '+F(cy+Math.sin(a)*(R-10))+
     'L'+F(cx+Math.cos(a)*(R-(big?21:15)))+' '+F(cy+Math.sin(a)*(R-(big?21:15)));}
   out.push(p9path(d,'none',P.mid,FINE9,0.9));
   if(p.red!==false){
    const a0=(-210+0.78*240)*Math.PI/180,a1=(30)*Math.PI/180;
    out.push(p9path(`M${F(cx+Math.cos(a0)*(R-8))} ${F(cy+Math.sin(a0)*(R-8))}A${F(R-8)} ${F(R-8)} 0 0 1 ${F(cx+Math.cos(a1)*(R-8))} ${F(cy+Math.sin(a1)*(R-8))}`,'none',P.acc,3,on?0.95:0.35));}
   const a=(-210+clamp(q[1],0,1)*240)*Math.PI/180;
   out.push(p9line(cx,cy,cx+Math.cos(a)*(R-18),cy+Math.sin(a)*(R-18),on?P.acc:P.ink,on?2.6:2));
   out.push(p9line(cx,cy,cx-Math.cos(a)*10,cy-Math.sin(a)*10,on?P.acc:P.ink,2));
   out.push(p9circ(cx,cy,5,on?P.acc:P.ink));
   out.push(txt(cx,cy+R-16,q[0],{f:P.mid,s:8,an:'middle',ls:1.6}));
   out.push(txt(cx,cy+R+20,q[2],{f:on?P.acc:P.ink,s:11,an:'middle',ls:1.2}));});
  out.push(txt(34,74,'GAUGE CLUSTER',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(478,74,'FOUR CHANNEL',{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  out.push(txt(34,428,vals[hotIdx][0]+' IS HIGHEST',{f:P.acc,s:9.4,ls:1.4}));
  out.push(p9label(c,P,34,452,300,{fallback:'UNTITLED PANEL',cap:16}));
  return wrap(out.join(''),P.bg);}},

{id:'appa_valve_manifold',name:'Valve Manifold',fam:'APPARATUS',tier:1,
 note:'the token in binary opens the valves, and the open route runs in accent',
 params:[{k:'branches',l:'Branches',t:'range',min:4,max:8,d:6},{k:'nums',l:'Valve numbers',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),out=[];
  const n=clamp(I(p.branches==null?6:p.branches),4,8);
  const pipe=mix(P.ink,P.bg,0.28);
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9frame(P,26,0));
  const yHead=140,yFoot=404,x0=76,W=360;
  out.push(p9line(x0-22,yHead,x0+W+22,yHead,pipe,7));
  out.push(p9line(x0-22,yHead,x0+W+22,yHead,mix(P.bg,P.ink,0.06),2.4));
  out.push(p9line(x0-22,yFoot,x0+W+22,yFoot,pipe,7));
  out.push(p9line(x0-22,yFoot,x0+W+22,yFoot,mix(P.bg,P.ink,0.06),2.4));
  const open=[];
  for(let i=0;i<n;i++)open.push((c.token>>i)&1);
  if(!open.some(Boolean))open[p9pick(c,'valve',n)]=1;
  for(let i=0;i<n;i++){
   const x=x0+(n===1?W/2:i*(W/(n-1)));
   const on=!!open[i];
   out.push(p9line(x,yHead,x,yFoot,on?P.acc:pipe,on?5:4.4,on?1:0.75));
   const vy=(yHead+yFoot)/2;
   out.push(p9path(`M${F(x-16)} ${F(vy-16)}L${F(x+16)} ${F(vy+16)}L${F(x+16)} ${F(vy-16)}L${F(x-16)} ${F(vy+16)}Z`,
    on?mix(P.acc,P.bg,0.55):mix(P.bg,P.ink,0.07),on?P.acc:P.ink,1.4));
   out.push(p9line(x,vy-24,x,vy-16,on?P.acc:P.ink,1.6));
   out.push(p9line(x-13,vy-24,x+13,vy-24,on?P.acc:P.ink,2.4));
   if(p.nums!==false){
    out.push(txt(x,vy+34,'V'+pad2(i+1),{f:on?P.acc:P.mid,s:8.8,an:'middle',ls:1}));
    out.push(txt(x,vy+46,on?'OPEN':'SHUT',{f:on?P.acc:P.mid,s:7.6,an:'middle',ls:1.2}));}
   for(const y of [yHead,yFoot])out.push(p9circ(x,y,5.4,on?P.acc:pipe));}
  out.push(txt(44,62,'VALVE MANIFOLD',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(468,62,pad2(open.filter(Boolean).length)+' OF '+pad2(n)+' OPEN',{f:P.acc,s:8.8,ls:1.4,an:'end'}));
  out.push(p9line(44,72,468,72,P.faint,FINE9));
  out.push(txt(44,110,'SUPPLY HEADER',{f:P.mid,s:8.2,ls:1.6}));
  out.push(txt(44,432,'RETURN HEADER',{f:P.mid,s:8.2,ls:1.6}));
  out.push(p9label(c,P,44,446,290,{fallback:'UNTITLED RIG',cap:16}));
  out.push(txt(468,446,'PATTERN '+pad3(c.token),{f:P.acc,s:10,ls:1.2,an:'end'}));
  return wrap(out.join(''),P.bg);}},

{id:'appa_centrifuge',name:'Centrifuge Rotor',fam:'APPARATUS',tier:3,
 note:'SMIL: the rotor turns. The still already reads, the tubes are placed by claims',
 params:[{k:'wells',l:'Wells',t:'range',min:6,max:12,d:8},{k:'spin',l:'Seconds per turn',t:'range',min:3,max:14,d:7}],
 render(p,c){
  const P=p9plate(c),out=[];
  const n=clamp(I(p.wells==null?8:p.wells),6,12);
  const dur=clamp(I(p.spin==null?7:p.spin),3,14);
  const cx=256,cy=232,R=150;
  const filled=clamp(c.claims||1,1,n);
  const mine=p9pick(c,'well',n);
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9circ(cx,cy,R+34,mix(P.bg,P.ink,0.05),P.rule,1.5));
  out.push(p9circ(cx,cy,R+22,'none',P.faint,FINE9));
  const rot=[];
  rot.push(p9circ(cx,cy,R,mix(P.bg,P.ink,0.1),P.rule,1.4));
  rot.push(p9circ(cx,cy,26,mix(P.bg,P.ink,0.18),P.ink,1.4));
  for(let i=0;i<n;i++){
   const a=i/n*Math.PI*2-Math.PI/2;
   const x=cx+Math.cos(a)*(R-38),y=cy+Math.sin(a)*(R-38);
   const on=i===mine,has=i<filled;
   rot.push(`<g transform="rotate(${F(a*180/Math.PI+90)} ${F(x)} ${F(y)})">`+
    p9rect(x-11,y-28,22,56,mix(P.bg,P.ink,0.14),on?P.acc:P.ink,on?1.6:1.1)+
    (has?p9rect(x-8,y+2,16,23,on?P.acc:mix(P.ink,P.bg,0.44),null,0,0.9):'')+
    `</g>`);
   rot.push(txt(cx+Math.cos(a)*(R-4),cy+Math.sin(a)*(R-4)+3,pad2(i+1),{f:on?P.acc:P.mid,s:8,an:'middle'}));}
  out.push(`<g><animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>${rot.join('')}</g>`);
  out.push(p9path(`M${cx} ${F(cy-R-30)}l8 -14h-16Z`,P.acc));
  out.push(txt(44,62,'ROTOR LOAD',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(468,62,pad2(filled)+' OF '+pad2(n)+' LOADED',{f:P.mid,s:8.6,ls:1.4,an:'end'}));
  out.push(p9line(44,72,468,72,P.faint,FINE9));
  out.push(txt(44,428,'WELL '+pad2(mine+1)+' HOLDS NO '+pad3(c.token),{f:P.acc,s:9.4,ls:1.2}));
  out.push(p9label(c,P,44,452,300,{fallback:'UNTITLED RUN',cap:16}));
  return wrap(out.join(''),P.bg);}},

{id:'appa_burette',name:'Burette',fam:'APPARATUS',tier:1,
 note:'the meniscus sits at the token reading, and the flask has turned at the endpoint',
 params:[{k:'divs',l:'Divisions',t:'range',min:20,max:50,d:40},{k:'drop',l:'Drop in flight',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),out=[];
  const div=clamp(I(p.divs==null?40:p.divs),20,50);
  const glass=mix(P.ink,P.bg,0.28);
  const bx=176,top=76,bot=336,bw=30;
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9rect(56,top-14,10,336,mix(P.ink,P.bg,0.34)));
  out.push(p9rect(44,322,110,10,mix(P.ink,P.bg,0.24)));
  out.push(p9rect(66,150,116,8,mix(P.ink,P.bg,0.3)));
  // Spread the reading over the scale: the raw token put every early token at
  // the very top of the tube, where the meniscus has nothing to sit against.
  const t=((c.token*37)%1000)/1000;
  const lvl=top+18+t*(bot-top-52);
  out.push(p9rect(bx+1.5,lvl,bw-3,bot-lvl-4,mix(P.acc,P.bg,0.6),null,0,0.34));
  out.push(p9path(`M${F(bx+1.5)} ${F(lvl+3)}Q${F(bx+bw/2)} ${F(lvl-4)} ${F(bx+bw-1.5)} ${F(lvl+3)}`,'none',P.acc,1.5));
  out.push(p9rect(bx,top,bw,bot-top,'none',glass,1.6));
  let tk='';
  for(let i=0;i<=div;i++){const y=top+8+i*((bot-top-32)/div);const big=i%5===0;
   tk+='M'+F(bx+bw)+' '+F(y)+'h'+(big?12:6);}
  out.push(p9path(tk,'none',P.mid,FINE9,0.9));
  for(let i=0;i<=div;i+=10)out.push(txt(bx+bw+16,top+8+i*((bot-top-32)/div)+3,pad2(i),{f:P.mid,s:8}));
  const readIdx=clamp(I((lvl-top-8)/((bot-top-32)/div)),0,div);
  out.push(p9line(bx-40,lvl,bx,lvl,P.acc,1.2));
  out.push(txt(bx-44,lvl+3.4,'READ '+pad2(readIdx),{f:P.acc,s:9.4,ls:1.2,an:'end'}));
  out.push(p9path(`M${F(bx+6)} ${F(bot)}v14h${F(bw-12)}v-14Z`,mix(P.bg,P.ink,0.1),glass,1.3));
  out.push(p9circ(bx+bw/2,bot+7,9,mix(P.bg,P.ink,0.14),P.ink,1.3));
  out.push(p9line(bx+bw/2-15,bot+7,bx+bw/2+15,bot+7,P.ink,2.4));
  out.push(p9path(`M${F(bx+bw/2-2)} ${F(bot+16)}v14h4v-14Z`,glass,'none',0));
  if(p.drop!==false)out.push(p9path(`M${F(bx+bw/2)} ${F(bot+40)}c-5 6 -5 11 0 11c5 0 5 -5 0 -11Z`,P.acc,'none',0,0.9));
  const fx=bx+bw/2,fy=452;
  out.push(p9path(`M${F(fx-13)} ${F(fy-84)}v20L${F(fx-56)} ${F(fy)}h112L${F(fx+13)} ${F(fy-64)}v-20Z`,'none',glass,1.6));
  const end=(c.token%3)===0;
  out.push(p9path(`M${F(fx-38)} ${F(fy-28)}L${F(fx-56)} ${F(fy)}h112l-18 -28Z`,end?mix(P.acc,P.bg,0.35):mix(P.ink,P.bg,0.72),'none',0,0.8));
  out.push(txt(44,54,'TITRATION',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(468,54,end?'ENDPOINT REACHED':'BEFORE ENDPOINT',{f:end?P.acc:P.mid,s:8.6,ls:1.4,an:'end'}));
  out.push(p9line(44,62,468,62,P.faint,FINE9));
  out.push(txt(300,392,UP9(c.name)||'UNTITLED RUN',{f:P.ink,fam:'s',w:600,s:p9fit(UP9(c.name)||'UNTITLED RUN',180,15,8)}));
  out.push(txt(300,408,[UP9(c.date),UP9(c.place)].filter(Boolean).join('  ')||'NOT RECORDED',{f:P.mid,s:8,ls:1.2}));
  out.push(txt(300,432,'NO '+pad3(c.token),{f:P.acc,s:13,ls:1.2}));
  out.push(txt(300,448,hhmm(c),{f:P.mid,s:9,ls:1.4}));
  return wrap(out.join(''),P.bg);}},

{id:'appa_weight_case',name:'Weight Case',fam:'APPARATUS',tier:1,
 note:'one slot in the fitted case is empty, because that weight is the token',
 params:[{k:'cols',l:'Columns',t:'range',min:4,max:7,d:5},{k:'felt',l:'Lined case',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'wt'),out=[];
  const cols=clamp(I(p.cols==null?5:p.cols),4,7),rows=3;
  const n=cols*rows,mine=hashStr('wt:'+c.seed+':'+c.token)%n;
  out.push(p9rect(0,0,512,512,P.bg));
  const x0=46,y0=112,W=420,H=252;
  out.push(p9rect(x0-8,y0-8,W+16,H+16,mix(P.bg,P.ink,0.2),P.rule,1.6));
  out.push(p9rect(x0,y0,W,H,p.felt===false?P.bg:mix(P.bg,P.ink,0.1),P.faint,FINE9));
  const cw=W/cols,ch=H/rows;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const k=j*cols+i,cx=x0+i*cw+cw/2,cy=y0+j*ch+ch/2;
   const r=Math.min(cw,ch)*0.3;
   const gone=k===mine;
   out.push(p9circ(cx,cy+2,r+3,mix(P.bg,P.ink,0.3),null,0,0.9));
   if(gone){
    out.push(p9circ(cx,cy,r+1,mix(P.bg,P.ink,0.34),P.acc,1.4));
    out.push(p9circ(cx,cy,r*0.4,'none',P.acc,FINE9,0.7));
    out.push(txt(cx,cy+3.4,'OUT',{f:P.acc,s:8.4,an:'middle',ls:1}));}
   else{
    const h=r*(1.0+er()*0.5);
    out.push(p9path(`M${F(cx-r*0.62)} ${F(cy+r*0.7)}L${F(cx-r*0.42)} ${F(cy-r*0.55)}h${F(r*0.84)}L${F(cx+r*0.62)} ${F(cy+r*0.7)}Z`,mix(P.ink,P.bg,0.36),P.ink,HAIR9));
    out.push(p9path(`M${F(cx-r*0.22)} ${F(cy-r*0.55)}q${F(r*0.22)} ${F(-r*0.36)} ${F(r*0.44)} 0`,'none',P.ink,1.3));
    out.push(txt(cx,cy+r*0.4,pad2(k+1),{f:mix(P.bg,P.ink,0.1),s:7.6,an:'middle'}));}}
  out.push(txt(46,78,'FITTED WEIGHT CASE',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(466,78,pad2(n)+' SLOTS',{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  out.push(p9line(46,88,466,88,P.faint,FINE9));
  out.push(txt(46,400,'SLOT '+pad2(mine+1)+' IS SIGNED OUT TO NO '+pad3(c.token),{f:P.acc,s:9.4,ls:1.2}));
  out.push(p9label(c,P,46,432,300,{fallback:'UNTITLED SET',cap:17}));
  out.push(txt(466,448,hhmm(c),{f:P.mid,s:10,ls:1.4,an:'end'}));
  return wrap(out.join(''),P.bg);}},

// --------------------------------------------------------------- RECORDING
{id:'rec_seismo_drum',name:'Helicorder Drum',fam:'RECORDING',tier:1,
 note:'twenty four lines, one per hour, and the burst falls on the hour it was kept',
 params:[{k:'lines',l:'Lines',t:'range',min:12,max:24,d:24},{k:'burst',l:'Event size',t:'range',min:2,max:14,d:8}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'seis'),out=[];
  const n=clamp(I(p.lines==null?24:p.lines),12,24);
  const amp0=clamp(I(p.burst==null?8:p.burst),2,14);
  const h=hourOf(c),row=clamp(Math.floor(h/24*n),0,n-1);
  const nz=noise2d(hashStr('sm:'+c.seed));
  const x0=62,W=390,y0=96,H=300,gap=H/n;
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9rect(x0-10,y0-12,W+20,H+24,mix(P.bg,P.ink,0.04),P.rule,1.4));
  let calm='';
  const burstT=((hashStr('bt:'+c.seed+':'+c.token)%70)+15)/100;
  for(let j=0;j<n;j++){
   const y=y0+j*gap+gap/2;
   const on=j===row;
   let d='M'+F(x0)+' '+F(y);
   for(let i=1;i<=126;i++){
    const t=i/126;
    let a=(nz(t*24+j*3.7,j*1.7)-0.5)*7;
    if(on){const dd=Math.abs(t-burstT);
     a+=(nz(t*220,j)-0.5)*amp0*7*Math.exp(-dd*dd*120);}
    d+='L'+F(x0+t*W)+' '+F(clamp(y+a,y-gap*2.1,y+gap*2.1));}
   if(on)out.push(p9path(d,'none',P.acc,1.4));
   else calm+=d;}
  out.push(p9path(calm,'none',mix(P.ink,P.bg,0.2),FINE9,0.95));
  for(let j=0;j<n;j+=Math.max(1,I(n/8)))out.push(txt(x0-16,y0+j*gap+gap/2+3,pad2(I(j/n*24)),{f:j===row?P.acc:P.mid,s:7.8,an:'end'}));
  out.push(p9line(x0+burstT*W,y0+row*gap-8,x0+burstT*W,y0+row*gap+gap+8,P.acc,FINE9,0.7));
  out.push(txt(clamp(x0+burstT*W,x0+40,x0+W-40),y0-20,'EVENT AT '+hhmm(c),{f:P.acc,s:9.4,ls:1.2,an:'middle'}));
  out.push(txt(62,72,'HELICORDER',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(452,72,pad2(n)+' TRACES',{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  out.push(p9label(c,P,62,442,300,{fallback:'UNTITLED RECORD',cap:17}));
  out.push(txt(452,458,pad3(c.token),{f:P.acc,s:18,an:'end',ls:1}));
  return wrap(out.join(''),P.bg);}},

{id:'rec_barograph_drum',name:'Barograph Drum',fam:'RECORDING',tier:1,
 note:'the pen is parked at the hour the token was kept, on a chart that is the event',
 params:[{k:'days',l:'Days on the drum',t:'range',min:3,max:7,d:7},{k:'ruled',l:'Ruled arcs',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),out=[];
  const days=clamp(I(p.days==null?7:p.days),3,7);
  const nz=noise2d(hashStr('bg:'+c.seed));
  const cx=256,cy=252,R=176,r0=64;
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9circ(cx,cy,R+16,mix(P.bg,P.ink,0.04),P.rule,1.5));
  out.push(p9circ(cx,cy,r0-14,mix(P.bg,P.ink,0.12),P.rule,1.3));
  if(p.ruled!==false){
   for(let k=0;k<=5;k++)out.push(p9circ(cx,cy,r0+(R-r0)*k/5,'none',P.faint,FINE9,0.85));
   let sp='';
   for(let k=0;k<24;k++){const a=k/24*Math.PI*2-Math.PI/2;
    sp+='M'+F(cx+Math.cos(a)*r0)+' '+F(cy+Math.sin(a)*r0)+'L'+F(cx+Math.cos(a)*R)+' '+F(cy+Math.sin(a)*R);}
   out.push(p9path(sp,'none',P.faint,FINE9,0.7));
   for(let k=0;k<24;k+=6){const a=k/24*Math.PI*2-Math.PI/2;
    out.push(txt(cx+Math.cos(a)*(R+26),cy+Math.sin(a)*(R+26)+3,pad2(k),{f:P.mid,s:8.4,an:'middle'}));}}
  const hNow=hourOf(c),turns=days;
  const endT=(hNow/24);
  let d='';
  const steps=460;
  for(let i=0;i<=steps;i++){
   const t=i/steps;
   const total=(turns-1+endT)*t;
   const a=(total%1)*Math.PI*2-Math.PI/2;
   const band=r0+(R-r0)*(0.16+((total/turns)*0.66));
   const wob=(nz(total*5.4,c.token*0.01)-0.5)*(R-r0)*0.13;
   const rr=clamp(band+wob,r0+3,R-3);
   d+=(i?'L':'M')+F(cx+Math.cos(a)*rr)+' '+F(cy+Math.sin(a)*rr);}
  out.push(p9path(d,'none',mix(P.ink,P.bg,0.14),1.2));
  const aEnd=endT*Math.PI*2-Math.PI/2;
  const bandE=r0+(R-r0)*(0.16+0.66);
  const wE=(nz((turns-1+endT)*5.4,c.token*0.01)-0.5)*(R-r0)*0.13;
  const rE=clamp(bandE+wE,r0+3,R-3);
  const px=cx+Math.cos(aEnd)*rE,py=cy+Math.sin(aEnd)*rE;
  out.push(p9line(cx+Math.cos(aEnd)*(R+40),cy+Math.sin(aEnd)*(R+40),px,py,P.acc,1.6));
  out.push(p9circ(px,py,4.6,P.acc));
  out.push(p9circ(px,py,11,'none',P.acc,FINE9,0.8));
  out.push(txt(44,60,'BAROGRAPH DRUM',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(468,60,pad2(days)+' DAY DRUM',{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  out.push(p9line(44,70,468,70,P.faint,FINE9));
  out.push(txt(cx,cy+4,hhmm(c),{f:P.acc,s:16,an:'middle',ls:1.2}));
  out.push(txt(cx,cy+20,'PEN HERE',{f:P.mid,s:7.8,an:'middle',ls:1.6}));
  out.push(p9label(c,P,44,472,300,{fallback:'UNTITLED CHART',cap:15}));
  out.push(txt(468,488,pad3(c.token),{f:P.acc,s:16,an:'end',ls:1}));
  return wrap(out.join(''),P.bg);}},

{id:'rec_plotter_pen',name:'Plotter Bed',fam:'RECORDING',tier:1,
 note:'a flatbed plot of a figure seeded from the wallet, carriage parked at the last point',
 params:[{k:'detail',l:'Detail',t:'range',min:60,max:220,d:140},{k:'grid',l:'Bed grid',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),wr=p9wal(c,'plot'),out=[];
  const x0=58,y0=104,S=372;
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9rect(x0-10,y0-10,S+20,S+20,mix(P.bg,P.ink,0.05),P.rule,1.5));
  if(p.grid!==false){let g='';
   for(let i=1;i<10;i++){g+='M'+F(x0+i*S/10)+' '+F(y0)+'v'+F(S);g+='M'+F(x0)+' '+F(y0+i*S/10)+'h'+F(S);}
   out.push(p9path(g,'none',P.faint,FINE9,0.7));}
  out.push(p9rect(x0,y0,S,S,'none',P.mid,HAIR9));
  // A harmonograph figure: four constants out of the wallet, so no two
  // holders draw the same curve from one event.
  const a1=1+(wr()*4|0),a2=1+(wr()*4|0),ph=wr()*Math.PI*2,dcy=0.0006+wr()*0.0016;
  const n=clamp(I(p.detail==null?140:p.detail),60,220)*8;
  let d='',lx=0,ly=0;
  for(let i=0;i<=n;i++){
   const t=i/n*Math.PI*2*7;
   const e=Math.exp(-dcy*i);
   const x=x0+S/2+Math.sin(t*a1+ph)*S*0.42*e;
   const y=y0+S/2+Math.sin(t*a2)*S*0.42*e;
   d+=(i?'L':'M')+F(x)+' '+F(y);lx=x;ly=y;}
  out.push(p9path(d,'none',mix(P.ink,P.bg,0.16),1.1,0.95));
  const cxr=clamp(lx,x0,x0+S);
  out.push(p9rect(x0-16,clamp(ly,y0,y0+S)-7,S+32,14,mix(P.bg,P.ink,0.16),P.rule,1.2));
  out.push(p9rect(cxr-11,clamp(ly,y0,y0+S)-13,22,26,mix(P.bg,P.ink,0.26),P.acc,1.5));
  out.push(p9circ(cxr,clamp(ly,y0,y0+S),3.4,P.acc));
  out.push(p9line(cxr,y0-10,cxr,y0-20,P.acc,1.2));
  out.push(txt(clamp(cxr,x0+40,x0+S-40),y0-26,'PEN PARKED',{f:P.acc,s:9,ls:1.4,an:'middle'}));
  out.push(txt(58,80,'PLOTTER BED',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(452,80,'FIGURE '+p9short(c).slice(0,4),{f:P.mid,s:8.6,ls:1.4,an:'end'}));
  out.push(p9label(c,P,58,508-42,300,{fallback:'UNTITLED PLOT',cap:16}));
  out.push(txt(452,482,pad3(c.token),{f:P.acc,s:17,an:'end',ls:1}));
  return wrap(out.join(''),P.bg);}},

{id:'rec_scope_face',name:'Scope Face',fam:'RECORDING',tier:3,
 note:'SMIL: the phosphor breathes and the trigger lamp blinks. The still is the piece',
 params:[{k:'cycles',l:'Cycles',t:'range',min:1,max:6,d:3},{k:'glow',l:'Phosphor breath',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),out=[];
  const screen=mix(P.bg,'#000000',P.light?0.9:0.4);
  const trace=mix(P.acc,'#ffffff',0.15);
  const cyc=clamp(I(p.cycles==null?3:p.cycles),1,6);
  const x0=56,y0=92,W=352,H=252;
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9rect(38,74,436,292,mix(P.bg,P.ink,0.12),P.rule,1.6));
  out.push(`<rect x="${x0}" y="${y0}" width="${W}" height="${H}" rx="14" fill="${screen}" stroke="${P.rule}" stroke-width="1.4"/>`);
  let g='';
  for(let i=1;i<10;i++)g+='M'+F(x0+i*W/10)+' '+F(y0)+'v'+F(H);
  for(let i=1;i<8;i++)g+='M'+F(x0)+' '+F(y0+i*H/8)+'h'+F(W);
  out.push(p9path(g,'none',mix(screen,trace,0.24),FINE9,0.8));
  out.push(p9line(x0,y0+H/2,x0+W,y0+H/2,mix(screen,trace,0.4),HAIR9));
  out.push(p9line(x0+W/2,y0,x0+W/2,y0+H,mix(screen,trace,0.4),HAIR9));
  const shp=hashStr('sh:'+c.seed)%3;
  const dutyT=0.2+((c.token%80)/100);
  let d='';
  for(let i=0;i<=300;i++){
   const t=i/300,a=t*Math.PI*2*cyc;
   let v=shp===0?Math.sin(a)
    :shp===1?(((a/(Math.PI*2))%1)<dutyT?1:-1)
    :(2*Math.abs(2*(((a/(Math.PI*2))+0.25)%1)-1)-1);
   const damp=1-0.36*t*((c.token%5)/5);
   d+=(i?'L':'M')+F(x0+t*W)+' '+F(y0+H/2-v*H*0.32*damp);}
  out.push(p9path(d,'none',trace,5.4,0.16));
  const tid=uid(c,'sctr');
  out.push(`<path id="${tid}" d="${d}" fill="none" stroke="${trace}" stroke-width="2.2">`+
   (p.glow===false?'':`<animate attributeName="opacity" values="1;0.62;1" dur="4s" repeatCount="indefinite"/>`)+`</path>`);
  out.push(p9path('M'+F(x0+6)+' '+F(y0+H/2)+'l0 -8l8 8l-8 8Z',P.acc));
  out.push(txt(x0+8,y0+18,'CH 1',{f:trace,s:9,ls:1.4,op:0.9}));
  out.push(txt(x0+W-8,y0+18,pad2(cyc)+' CYCLES',{f:trace,s:8.6,ls:1.2,an:'end',op:0.7}));
  out.push(txt(x0+8,y0+H-10,'TRIG '+hhmm(c),{f:P.acc,s:9,ls:1.2}));
  for(let i=0;i<3;i++){
   const cx=444,cy=124+i*80;
   out.push(p9circ(cx,cy,20,mix(P.bg,P.ink,0.1),P.rule,1.3));
   const a=(-140+((hashStr('kn:'+c.seed+':'+i+':'+c.token)%280)))*Math.PI/180;
   out.push(p9line(cx,cy,cx+Math.cos(a)*14,cy+Math.sin(a)*14,P.ink,2.2));
   out.push(txt(cx,cy+32,['GAIN','TIME','POS'][i],{f:P.mid,s:7.6,an:'middle',ls:1.2}));}
  out.push(`<circle cx="444" cy="352" r="6" fill="${P.acc}"><animate attributeName="opacity" values="1;0.15;1" dur="2s" repeatCount="indefinite"/></circle>`);
  out.push(txt(444,372,'TRIG',{f:P.mid,s:7.6,an:'middle',ls:1.2}));
  out.push(p9label(c,P,38,412,300,{fallback:'UNTITLED TRACE',cap:18}));
  out.push(txt(474,412,pad3(c.token),{f:P.acc,s:17,an:'end',ls:1}));
  out.push(txt(474,430,'SHAPE '+pad2(shp+1),{f:P.mid,s:8.4,ls:1.4,an:'end'}));
  return wrap(out.join(''),P.bg);}},

{id:'rec_strip_chart',name:'Strip Chart',fam:'RECORDING',tier:1,
 note:'three channels on fanfold paper, with the marker dropped at the claim',
 params:[{k:'chans',l:'Channels',t:'range',min:2,max:4,d:3},{k:'fold',l:'Fold perforations',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),out=[];
  const n=clamp(I(p.chans==null?3:p.chans),2,4);
  const nz=noise2d(hashStr('st:'+c.seed));
  const x0=74,W=364,y0=88,H=336;
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9rect(x0,y0,W,H,mix(P.bg,P.ink,0.03),P.rule,1.3));
  if(p.fold!==false){
   for(let i=1;i<4;i++)out.push(`<line x1="${F(x0)}" y1="${F(y0+i*H/4)}" x2="${F(x0+W)}" y2="${F(y0+i*H/4)}" stroke="${P.faint}" stroke-width="${FINE9}" stroke-dasharray="2 4"/>`);
   out.push(perfRow(x0-13,y0+12,11,(H-24)/10,2.4,P.faint,true));
   out.push(perfRow(x0+W+13,y0+12,11,(H-24)/10,2.4,P.faint,true));}
  let g='';
  for(let i=1;i<12;i++)g+='M'+F(x0+i*W/12)+' '+F(y0)+'v'+F(H);
  out.push(p9path(g,'none',P.faint,FINE9,0.7));
  const markT=clamp(hourOf(c)/24,0.04,0.96);
  const mineCh=p9pick(c,'chan',n);
  for(let ch=0;ch<n;ch++){
   const band=H/n,yb=y0+ch*band+band/2;
   let d='';
   for(let i=0;i<=180;i++){
    const t=i/180;
    let v=(nz(t*(5+ch*3)+ch*11,ch*3.1)-0.5)*2;
    if(Math.abs(t-markT)<0.03)v+=(ch===mineCh?1.5:0.4);
    d+=(i?'L':'M')+F(x0+t*W)+' '+F(clamp(yb-v*band*0.34,y0+2,y0+H-2));}
   const on=ch===mineCh;
   out.push(p9path(d,'none',on?P.acc:mix(P.ink,P.bg,0.28),on?1.5:1.1));
   out.push(txt(x0+6,yb-band*0.4,'CH '+pad2(ch+1),{f:on?P.acc:P.mid,s:8.4,ls:1.4}));
   out.push(p9line(x0,yb,x0+W,yb,P.faint,FINE9,0.6));}
  out.push(p9line(x0+markT*W,y0-10,x0+markT*W,y0+H+10,P.acc,1.3));
  out.push(p9path('M'+F(x0+markT*W)+' '+F(y0-12)+'l6 -10h-12Z',P.acc));
  out.push(txt(clamp(x0+markT*W,x0+50,x0+W-50),y0-24,'MARK '+hhmm(c),{f:P.acc,s:9.4,ls:1.2,an:'middle'}));
  out.push(txt(48,60,'CHART RECORDER',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(464,60,pad2(n)+' CHANNELS',{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  out.push(p9label(c,P,48,452,300,{fallback:'UNTITLED RUN',cap:16}));
  out.push(txt(464,468,'CH '+pad2(mineCh+1)+'  NO '+pad3(c.token),{f:P.acc,s:9.4,ls:1.2,an:'end'}));
  return wrap(out.join(''),P.bg);}},

{id:'rec_smoked_drum',name:'Smoked Drum',fam:'RECORDING',tier:1,
 note:'a stylus scratching soot, which is the oldest way an instrument kept a record',
 params:[{k:'events',l:'Kicks',t:'range',min:1,max:9,d:4},{k:'base',l:'Baseline drift',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'soot'),out=[];
  const soot=mix(P.bg,'#000000',P.light?0.92:0.55);
  // The soot ground is near black whatever the creator picked, so the stylus
  // has to be light in both palettes. Deriving it from a dark bg made the
  // scratch invisible on exactly the palettes this direction is built for.
  const stylus=mix('#ffffff',P.acc,0.3);
  const nz=noise2d(hashStr('sd:'+c.seed));
  const x0=52,W=408,y0=132,H=228;
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9rect(x0-8,y0-10,W+16,H+20,mix(P.bg,P.ink,0.24),P.rule,1.5));
  out.push(p9rect(x0,y0,W,H,soot));
  let sp='';
  for(let i=0;i<220;i++)sp+='M'+F(x0+er()*W)+' '+F(y0+er()*H)+'h1';
  out.push(p9path(sp,'none',mix(soot,'#ffffff',0.3),FINE9,0.25));
  const kicks=clamp(I(p.events==null?4:p.events),1,9);
  const kt=[];for(let i=0;i<kicks;i++)kt.push(0.08+er()*0.84);
  const mine=p9pick(c,'kick',kicks);
  const rows=3;
  for(let r=0;r<rows;r++){
   const yb=y0+ (r+0.5)*(H/rows);
   let d='';
   for(let i=0;i<=240;i++){
    const t=i/240;
    let v=p.base===false?0:(nz(t*4+r*5,r*2.2)-0.5)*8;
    kt.forEach((k,q)=>{
     const dd=t-k;
     if(dd>0&&dd<0.09)v-=Math.sin(dd/0.09*Math.PI)*(q===mine&&r===1?38:16)*Math.exp(-dd*8);});
    d+=(i?'L':'M')+F(x0+t*W)+' '+F(clamp(yb+v,y0+3,y0+H-3));}
   out.push(p9path(d,'none',r===1?stylus:mix(stylus,soot,0.4),r===1?1.7:1.2,r===1?1:0.85));}
  const mx=x0+kt[mine]*W;
  out.push(p9line(mx,y0,mx,y0+H,P.acc,FINE9,0.65));
  out.push(p9circ(mx,y0+H/2,5,'none',P.acc,1.3));
  out.push(txt(clamp(mx,x0+46,x0+W-46),y0-18,'KICK '+pad2(mine+1),{f:P.acc,s:9.4,ls:1.4,an:'middle'}));
  out.push(txt(52,74,'SMOKED DRUM',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(460,74,pad2(kicks)+' KICKS',{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  out.push(p9line(52,84,460,84,P.faint,FINE9));
  out.push(txt(52,392,'STYLUS ON SOOT   '+hhmm(c),{f:P.mid,s:8.6,ls:1.4}));
  out.push(p9label(c,P,52,430,300,{fallback:'UNTITLED TRACE',cap:17}));
  out.push(txt(460,446,pad3(c.token),{f:P.acc,s:18,an:'end',ls:1}));
  return wrap(out.join(''),P.bg);}},

{id:'rec_galvanometer',name:'Galvanometer',fam:'RECORDING',tier:1,
 note:'a mirror throws a light spot onto the scale, and it rests on the token deflection',
 params:[{k:'span',l:'Scale span',t:'range',min:20,max:60,d:40},{k:'lamp',l:'Lamp housing',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),out=[];
  const span=clamp(I(p.span==null?40:p.span),20,60);
  const half=span/2;
  const dv=((c.token%1000)/1000-0.5)*2*half*0.86;
  const x0=54,W=404,sy=150;
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9rect(x0-8,sy-46,W+16,72,mix(P.bg,P.ink,0.05),P.rule,1.4));
  out.push(p9line(x0,sy,x0+W,sy,P.mid,1.2));
  let tkd='';
  for(let i=-half;i<=half;i++){
   const x=x0+W/2+(i/half)*(W/2-14);
   const big=i%10===0,mid=i%5===0;
   tkd+='M'+F(x)+' '+F(sy)+'v'+(big?-18:mid?-12:-7);}
  out.push(p9path(tkd,'none',P.mid,FINE9,0.95));
  for(let i=-half;i<=half;i+=10)
   out.push(txt(x0+W/2+(i/half)*(W/2-14),sy+15,(i>0?'+':'')+String(i),{f:P.mid,s:8,an:'middle'}));
  const sx=x0+W/2+(dv/half)*(W/2-14);
  const cx=256,cy=364;
  if(p.lamp!==false){
   out.push(p9rect(58,326,52,64,mix(P.bg,P.ink,0.14),P.rule,1.3));
   out.push(p9circ(110,358,7,P.acc,null,0,0.9));
   out.push(txt(84,404,'LAMP',{f:P.mid,s:8,an:'middle',ls:1.4}));
   out.push(p9path(`M117 358L${F(cx-16)} ${F(cy-4)}L${F(cx-16)} ${F(cy+4)}L117 362Z`,P.acc,'none',0,0.3));}
  out.push(p9circ(cx,cy,34,mix(P.bg,P.ink,0.1),P.rule,1.4));
  out.push(p9circ(cx,cy,20,'none',P.mid,HAIR9));
  const mr=(dv/half)*22;
  out.push(`<g transform="rotate(${F(mr)} ${cx} ${cy})">`+p9rect(cx-2,cy-24,4,48,P.ink)+`</g>`);
  out.push(p9line(cx,cy,sx,sy+2,P.acc,1.3,0.85));
  out.push(p9path(`M${F(cx)} ${F(cy)}L${F(sx-9)} ${F(sy+2)}L${F(sx+9)} ${F(sy+2)}Z`,P.acc,'none',0,0.14));
  out.push(p9circ(sx,sy-4,6,P.acc,null,0,0.95));
  out.push(p9circ(sx,sy-4,13,'none',P.acc,FINE9,0.6));
  out.push(p9line(sx,sy-22,sx,sy-40,P.acc,1.2));
  out.push(txt(clamp(sx,x0+50,x0+W-50),sy-46,'SPOT AT '+(dv>0?'+':'')+F(dv),{f:P.acc,s:9.4,ls:1.2,an:'middle'}));
  out.push(txt(54,86,'MIRROR GALVANOMETER',{f:P.mid,s:9,ls:2}));
  out.push(txt(458,86,'SPAN '+pad2(span),{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  out.push(p9line(54,96,458,96,P.faint,FINE9));
  out.push(txt(202,352,'COIL AND MIRROR',{f:P.mid,s:8.2,ls:1.4,an:'end'}));
  out.push(p9label(c,P,54,442,300,{fallback:'UNTITLED READING',cap:16}));
  out.push(txt(458,458,pad3(c.token),{f:P.acc,s:18,an:'end',ls:1}));
  return wrap(out.join(''),P.bg);}},

// ----------------------------------------------------------------- ANATOMY
{id:'anat_exploded_parts',name:'Exploded Parts',fam:'ANATOMY',tier:1,
 note:'every part lifts off the axis, and the token part lifts furthest and is numbered',
 params:[{k:'parts',l:'Parts',t:'range',min:4,max:8,d:6},{k:'axis',l:'Assembly axis',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'exp'),out=[];
  const n=clamp(I(p.parts==null?6:p.parts),4,8);
  const mine=p9pick(c,'part',n);
  const cx=214,top=96,step=(320)/n;
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9frame(P,24,0));
  if(p.axis!==false)out.push(`<line x1="${cx}" y1="${top-24}" x2="${cx}" y2="${F(top+n*step+16)}" stroke="${P.mid}" stroke-width="${FINE9}" stroke-dasharray="7 5"/>`);
  for(let i=0;i<n;i++){
   const on=i===mine;
   const y=top+i*step+(on?18:0);
   const kind=hashStr('pt:'+c.seed+':'+i)%4;
   const w=48+er()*52,h=16+er()*16;
   const col=on?P.acc:P.ink;
   const fillC=on?mix(P.acc,P.bg,0.78):mix(P.ink,P.bg,0.9);
   if(kind===0){
    out.push(`<ellipse cx="${cx}" cy="${F(y)}" rx="${F(w)}" ry="${F(w*0.3)}" fill="${fillC}" stroke="${col}" stroke-width="${on?1.8:1.2}"/>`);
    out.push(`<ellipse cx="${cx}" cy="${F(y)}" rx="${F(w*0.32)}" ry="${F(w*0.1)}" fill="${P.bg}" stroke="${col}" stroke-width="${HAIR9}"/>`);}
   else if(kind===1){
    out.push(p9path(`M${F(cx-w)} ${F(y-h/2)}h${F(w*2)}v${F(h)}h${F(-w*2)}Z`,fillC,col,on?1.8:1.2));
    out.push(p9hatch(cx-w,y-h/2,w*2,h,7,mix(col,P.bg,0.6),FINE9,1));}
   else if(kind===2){
    out.push(`<ellipse cx="${cx}" cy="${F(y)}" rx="${F(w*0.7)}" ry="${F(w*0.22)}" fill="${fillC}" stroke="${col}" stroke-width="${on?1.8:1.2}"/>`);
    let td='';const teeth=12;
    for(let k=0;k<teeth;k++){const a=k/teeth*Math.PI*2;
     td+='M'+F(cx+Math.cos(a)*w*0.7)+' '+F(y+Math.sin(a)*w*0.22)+
      'L'+F(cx+Math.cos(a)*w*0.86)+' '+F(y+Math.sin(a)*w*0.27);}
    out.push(p9path(td,'none',col,1.2));}
   else{
    out.push(p9path(`M${F(cx-w*0.5)} ${F(y+h/2)}L${F(cx-w*0.3)} ${F(y-h/2)}h${F(w*0.6)}L${F(cx+w*0.5)} ${F(y+h/2)}Z`,fillC,col,on?1.8:1.2));}
   const lx=cx+w+18,ly=y;
   out.push(p9line(lx-8,ly,398,ly,on?P.acc:P.faint,FINE9,on?0.9:0.7));
   out.push(p9circ(404,ly,10,'none',on?P.acc:P.mid,on?1.5:HAIR9));
   out.push(txt(404,ly+3.4,String(i+1),{f:on?P.acc:P.mid,s:9.4,an:'middle'}));
   if(on){out.push(txt(424,ly+3.4,'NO '+pad3(c.token),{f:P.acc,s:9,ls:1.2}));}}
  out.push(txt(42,60,'EXPLODED VIEW',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(470,60,pad2(n)+' PARTS',{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  out.push(p9line(42,70,470,70,P.faint,FINE9));
  out.push(p9label(c,P,42,446,300,{fallback:'UNTITLED ASSEMBLY',cap:16}));
  out.push(txt(470,446,'PART '+pad2(mine+1)+' IS YOURS',{f:P.acc,s:9,ls:1.2,an:'end'}));
  return wrap(out.join(''),P.bg);}},

{id:'anat_cutaway',name:'Cutaway',fam:'ANATOMY',tier:1,
 note:'a quarter of the case removed, and what it uncovers depends on the token',
 params:[{k:'shells',l:'Shells',t:'range',min:2,max:5,d:3},{k:'torn',l:'Torn cut edge',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'cut'),out=[];
  const n=clamp(I(p.shells==null?3:p.shells),2,5);
  const cx=246,cy=246,R=168;
  out.push(p9rect(0,0,512,512,P.bg));
  const cutQ=p9pick(c,'quarter',4);
  const mineShell=p9pick(c,'shell',n);
  const a0=cutQ*90-90,a1=a0+90;
  const pol=(a,r)=>[cx+Math.cos(a*Math.PI/180)*r,cy+Math.sin(a*Math.PI/180)*r];
  for(let i=0;i<n;i++){
   const r=R*(1-i/n*0.72);
   const on=i===mineShell;
   const col=on?P.acc:mix(P.ink,P.bg,0.2+i*0.14);
   const A=pol(a1,r),B=pol(a0,r);
   out.push(p9path(`M${F(A[0])} ${F(A[1])}A${F(r)} ${F(r)} 0 1 1 ${F(B[0])} ${F(B[1])}`,i===0?mix(P.bg,P.ink,0.05):'none',col,on?2.2:1.4));
   out.push(p9line(cx,cy,A[0],A[1],col,1.2,0.85));
   out.push(p9line(cx,cy,B[0],B[1],col,1.2,0.85));
   if(p.torn!==false){
    const t=(a0+45)*Math.PI/180;
    out.push(p9hatch(cx+Math.cos(t)*r*0.2-16,cy+Math.sin(t)*r*0.2-16,32,32,5,col,FINE9,1));}}
  const inner=R*(1-((n-1)/n)*0.72);
  out.push(p9circ(cx,cy,inner*0.62,mix(P.acc,P.bg,0.86),P.acc,1.6));
  let gd='';
  for(let k=0;k<10;k++){const a=k/10*Math.PI*2;
   gd+='M'+F(cx+Math.cos(a)*inner*0.62)+' '+F(cy+Math.sin(a)*inner*0.62)+
    'L'+F(cx+Math.cos(a)*inner*0.78)+' '+F(cy+Math.sin(a)*inner*0.78);}
  out.push(p9path(gd,'none',P.acc,1.2,0.9));
  for(let i=0;i<n;i++){
   const r=R*(1-i/n*0.72);
   const a=(a1+18+i*10)*Math.PI/180;
   const px=cx+Math.cos(a)*r,py=cy+Math.sin(a)*r;
   const ly=112+i*26;
   out.push(p9line(px,py,438,ly,i===mineShell?P.acc:P.faint,FINE9,0.8));
   out.push(p9circ(px,py,2.6,i===mineShell?P.acc:P.mid));
   out.push(txt(444,ly+3.4,'SHELL '+pad2(i+1),{f:i===mineShell?P.acc:P.mid,s:8.4,ls:1,an:'end'}));}
  out.push(txt(38,60,'CUTAWAY',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(474,60,'QUARTER '+pad2(cutQ+1)+' REMOVED',{f:P.mid,s:8.4,ls:1.4,an:'end'}));
  out.push(p9line(38,70,474,70,P.faint,FINE9));
  out.push(p9label(c,P,38,462,300,{fallback:'UNTITLED CASE',cap:16}));
  out.push(txt(474,478,pad3(c.token),{f:P.acc,s:17,an:'end',ls:1}));
  return wrap(out.join(''),P.bg);}},

{id:'anat_cross_section',name:'Cross Section',fam:'ANATOMY',tier:1,
 note:'a stack of materials with a key, and one course belongs to the token',
 params:[{k:'courses',l:'Courses',t:'range',min:4,max:9,d:6},{k:'key',l:'Material key',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'xs'),out=[];
  const n=clamp(I(p.courses==null?6:p.courses),4,9);
  const mine=p9pick(c,'course',n);
  const x0=48,W=300,y0=94,H=300;
  out.push(p9rect(0,0,512,512,P.bg));
  const hs=[];let tot=0;
  for(let i=0;i<n;i++){const h=0.6+er();hs.push(h);tot+=h;}
  let y=y0;
  const kinds=['SOLID','HATCH','GRAIN','VOID','GRAVEL'];
  for(let i=0;i<n;i++){
   const h=H*hs[i]/tot,on=i===mine;
   const kind=hashStr('mk:'+c.seed+':'+i)%5;
   const col=on?P.acc:mix(P.ink,P.bg,0.24+i*0.06);
   if(kind===0)out.push(p9rect(x0,y,W,h,mix(col,P.bg,on?0.62:0.78)));
   else if(kind===1)out.push(p9hatch(x0,y,W,h,8,col,FINE9,i%2?1:-1));
   else if(kind===2){let d='';
    for(let k=0;k<I(h/5)+1;k++)d+='M'+F(x0)+' '+F(y+k*5+2)+'h'+F(W);
    out.push(p9path(d,'none',col,FINE9,0.7));}
   else if(kind===3)out.push(p9rect(x0,y,W,h,P.bg));
   else{let d='';
    for(let k=0;k<I(W*h/90);k++)d+='M'+F(x0+er()*W)+' '+F(y+er()*h)+'a2 2 0 1 0 0.1 0';
    out.push(p9path(d,col,'none',0,0.6));}
   out.push(p9rect(x0,y,W,h,'none',on?P.acc:P.rule,on?2.2:HAIR9));
   out.push(p9line(x0+W+4,y+h/2,388,y+h/2,on?P.acc:P.faint,FINE9,0.8));
   out.push(txt(394,y+h/2+3.4,'C'+pad2(i+1)+'  '+kinds[kind],{f:on?P.acc:P.mid,s:8.4,ls:0.9}));
   if(on)out.push(txt(394,y+h/2+15,'NO '+pad3(c.token),{f:P.acc,s:8.6,ls:1.2}));
   y+=h;}
  out.push(p9line(x0-14,y0,x0-14,y0+H,P.mid,1.1));
  out.push(p9line(x0-19,y0,x0-9,y0,P.mid,1.1));
  out.push(p9line(x0-19,y0+H,x0-9,y0+H,P.mid,1.1));
  out.push(txt(x0-20,y0+H/2,'FULL DEPTH',{f:P.mid,s:8,an:'middle',ls:1.4,rot:-90}));
  if(p.key!==false){
   out.push(p9line(48,418,464,418,P.rule,HAIR9));
   out.push(txt(48,434,'COURSE '+pad2(mine+1)+' IS THIS SPECIMEN',{f:P.acc,s:9.4,ls:1.2}));}
  out.push(txt(48,72,'CROSS SECTION',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(464,72,pad2(n)+' COURSES',{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  out.push(p9label(c,P,48,462,300,{fallback:'UNTITLED SECTION',cap:16}));
  return wrap(out.join(''),P.bg);}},

{id:'anat_wear_map',name:'Wear Map',fam:'ANATOMY',tier:1,
 note:'contact patches graded one to five, with the worst grade on the token zone',
 params:[{k:'zones',l:'Zones',t:'range',min:5,max:12,d:8},{k:'legend',l:'Grade legend',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'wear'),out=[];
  const n=clamp(I(p.zones==null?8:p.zones),5,12);
  const mine=p9pick(c,'zone',n);
  const cx=232,cy=252;
  out.push(p9rect(0,0,512,512,P.bg));
  // The body outline is the event's, so every token wears the same object.
  const lobes=[];
  for(let i=0;i<5;i++)lobes.push({f:1+i,a:(er()-0.5)*0.3/(i+1),ph:er()*Math.PI*2});
  let od='';
  for(let i=0;i<=64;i++){
   const th=i/64*Math.PI*2;
   let rr=150;
   for(const q of lobes)rr+=150*q.a*Math.sin(th*q.f+q.ph);
   od+=(i?'L':'M')+F(cx+rr*Math.cos(th))+' '+F(cy+rr*Math.sin(th)*0.86);}
  od+='Z';
  out.push(p9path(od,mix(P.bg,P.ink,0.04),P.ink,1.6));
  for(let i=0;i<n;i++){
   const th=i/n*Math.PI*2+0.2;
   let rr=150;
   for(const q of lobes)rr+=150*q.a*Math.sin(th*q.f+q.ph);
   const r2=rr*(0.42+er()*0.42);
   const x=cx+r2*Math.cos(th),y=cy+r2*Math.sin(th)*0.86;
   const grade=i===mine?5:1+(hashStr('wg:'+c.seed+':'+i)%4);
   const rad=10+grade*3.4;
   const on=i===mine;
   out.push(p9circ(x,y,rad,on?mix(P.acc,P.bg,0.5):mix(P.ink,P.bg,0.86-grade*0.06),on?P.acc:mix(P.ink,P.bg,0.4),on?1.6:HAIR9,0.95));
   for(let k=1;k<grade;k++)out.push(p9circ(x,y,rad*(1-k/grade*0.7),'none',on?P.acc:mix(P.ink,P.bg,0.5),FINE9,0.6));
   out.push(txt(x,y+3.4,String(grade),{f:on?P.acc:P.mid,s:9,an:'middle'}));
   if(on){out.push(p9line(x+rad+3,y,400,148,P.acc,FINE9,0.85));
    out.push(txt(404,146,'ZONE '+pad2(i+1),{f:P.acc,s:9.4,ls:1.2}));
    out.push(txt(404,160,'GRADE 5',{f:P.mid,s:8.4,ls:1.2}));}}
  if(p.legend!==false){
   out.push(p9line(48,430,464,430,P.rule,HAIR9));
   for(let g=1;g<=5;g++){
    const x=56+(g-1)*84;
    out.push(p9circ(x+10,452,9,mix(P.ink,P.bg,0.86-g*0.06),mix(P.ink,P.bg,0.4),HAIR9));
    out.push(txt(x+10,455.4,String(g),{f:P.mid,s:8.4,an:'middle'}));
    out.push(txt(x+24,455.4,['LIGHT','MILD','SET','HEAVY','SEVERE'][g-1],{f:P.mid,s:7.8,ls:0.8}));}}
  out.push(txt(48,66,'WEAR MAP',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(464,66,pad2(n)+' ZONES',{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  out.push(p9line(48,76,464,76,P.faint,FINE9));
  const nm=UP9(c.name)||'UNTITLED PART';
  out.push(txt(48,494,nm,{f:P.ink,fam:'s',w:600,s:p9fit(nm,290,16,9)}));
  out.push(txt(464,494,'NO '+pad3(c.token),{f:P.acc,s:11,ls:1.2,an:'end'}));
  return wrap(out.join(''),P.bg);}},

{id:'anat_assembly_order',name:'Assembly Order',fam:'ANATOMY',tier:1,
 note:'the sequence is the event, and the boxed step is where this token joined',
 params:[{k:'steps',l:'Steps',t:'range',min:4,max:8,d:6},{k:'arrows',l:'Step arrows',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),out=[];
  const n=clamp(I(p.steps==null?6:p.steps),4,8);
  const mine=p9pick(c,'astep',n);
  // Rows share a fixed block. Sizing the block off the row count instead put
  // eight steps and their caption past the bottom of the frame.
  const cols=n<=4?2:3,rows=Math.ceil(n/cols);
  const x0=52,y0=100,W=408,H=300;
  const cw=W/cols,ch=H/rows;
  out.push(p9rect(0,0,512,512,P.bg));
  for(let i=0;i<n;i++){
   const r=(i/cols)|0,q=i%cols;
   const bx=x0+q*cw,by=y0+r*ch,on=i===mine;
   out.push(p9rect(bx+5,by+5,cw-10,ch-16,on?mix(P.acc,P.bg,0.9):'none',on?P.acc:P.faint,on?1.8:FINE9));
   const cx=bx+cw/2,cy=by+ch/2-4;
   // Each step adds one more block to the stack, so the sequence reads.
   const step=Math.min(11,(ch-46)/Math.max(1,n));
   for(let k=0;k<=i;k++){
    const w=Math.min(cw*0.52,52)-k*3.4,h=Math.max(5,step-2);
    const isNew=k===i;
    out.push(p9rect(cx-w/2,cy+ch*0.22-k*step,w,h,isNew?(on?P.acc:mix(P.ink,P.bg,0.3)):mix(P.ink,P.bg,0.74),
     isNew?(on?P.acc:P.ink):mix(P.ink,P.bg,0.5),isNew?1.3:FINE9));}
   out.push(txt(bx+14,by+24,pad2(i+1),{f:on?P.acc:P.mid,s:11,ls:1}));
   if(on)out.push(txt(bx+cw-14,by+24,'HERE',{f:P.acc,s:8.4,ls:1.4,an:'end'}));
   if(p.arrows!==false&&i<n-1&&q<cols-1)
    out.push(p9path('M'+F(bx+cw-4)+' '+F(cy+16)+'l9 5l-9 5Z',P.mid,'none',0,0.8));}
  out.push(txt(52,72,'ASSEMBLY ORDER',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(460,72,pad2(n)+' STEPS',{f:P.mid,s:8.6,ls:1.6,an:'end'}));
  out.push(p9line(52,82,460,82,P.faint,FINE9));
  out.push(txt(52,y0+H+26,'JOINED AT STEP '+pad2(mine+1),{f:P.acc,s:9.4,ls:1.2}));
  out.push(p9label(c,P,52,y0+H+56,300,{fallback:'UNTITLED BUILD',cap:16}));
  out.push(txt(460,y0+H+72,pad3(c.token),{f:P.acc,s:17,an:'end',ls:1}));
  return wrap(out.join(''),P.bg);}},

{id:'anat_patent_plate',name:'Patent Plate',fam:'ANATOMY',tier:1,
 note:'two figures with numbered leaders, one leader ringed for this holder',
 params:[{k:'leads',l:'Leaders',t:'range',min:4,max:10,d:7},{k:'sig',l:'Signature block',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'pat'),wr=p9wal(c,'pat'),out=[];
  const n=clamp(I(p.leads==null?7:p.leads),4,10);
  const mine=p9pick(c,'leader',n);
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9frame(P,22,6));
  out.push(txt(256,58,'FIG 1',{f:P.ink,s:11,ls:2.4,an:'middle'}));
  const cx=180,cy=176;
  let d='M'+F(cx-72)+' '+F(cy+52);
  for(let i=0;i<=10;i++){const t=i/10;
   d+='L'+F(cx-72+t*144)+' '+F(cy+52-Math.sin(t*Math.PI)*88*(0.6+wr()*0.5));}
  d+='Z';
  out.push(p9path(d,mix(P.bg,P.ink,0.04),P.ink,1.5));
  out.push(p9circ(cx,cy+14,34,'none',P.ink,1.3));
  out.push(p9circ(cx,cy+14,16,'none',P.ink,1.2));
  out.push(p9hatch(cx-72,cy+38,144,14,7,mix(P.ink,P.bg,0.4),FINE9,1));
  out.push(txt(256,268,'FIG 2',{f:P.ink,s:11,ls:2.4,an:'middle'}));
  const bx=112,by=292,bw=290,bh=112;
  out.push(p9rect(bx,by,bw,bh,mix(P.bg,P.ink,0.03),P.ink,1.5));
  let g='';
  for(let i=1;i<8;i++)g+='M'+F(bx+i*bw/8)+' '+F(by)+'v'+F(bh);
  out.push(p9path(g,'none',mix(P.ink,P.bg,0.5),FINE9,0.8));
  out.push(p9rect(bx+bw*0.3,by+bh*0.24,bw*0.4,bh*0.5,'none',P.ink,1.3));
  const anchors=[];
  for(let i=0;i<n;i++){
   const onFig1=i<Math.ceil(n/2);
   const ax=onFig1?cx+(er()-0.5)*120:bx+20+er()*(bw-40);
   const ay=onFig1?cy+(er()-0.5)*70:by+12+er()*(bh-24);
   anchors.push([ax,ay,onFig1]);}
  anchors.forEach((a,i)=>{
   const on=i===mine;
   const side=a[0]<256?-1:1;
   const lx=side<0?62:452,ly=clamp(a[1]+(i%3-1)*26,84,420);
   out.push(p9line(a[0],a[1],lx+side*-14,ly,on?P.acc:P.mid,FINE9,on?1:0.75));
   out.push(p9circ(a[0],a[1],2.4,on?P.acc:P.mid));
   out.push(txt(lx,ly+3.4,String((i+1)*2),{f:on?P.acc:P.mid,s:on?11:9.4,an:side<0?'end':'start',ls:0.8}));
   if(on)out.push(p9circ(lx+side*-2,ly-1,12,'none',P.acc,1.2));});
  if(p.sig!==false){
   out.push(p9line(56,436,456,436,P.rule,HAIR9));
   out.push(txt(56,452,UP9(c.name)||'UNTITLED APPARATUS',{f:P.ink,fam:'s',w:600,s:p9fit(UP9(c.name)||'UNTITLED APPARATUS',260,15,8)}));
   out.push(txt(56,468,[UP9(c.date),UP9(c.place)].filter(Boolean).join('    ')||'NOT RECORDED',{f:P.mid,s:8.4,ls:1.4}));
   out.push(txt(456,452,'FILED BY '+p9short(c),{f:P.mid,s:8.4,ls:1.2,an:'end'}));
   out.push(txt(456,470,'NO '+pad3(c.token),{f:P.acc,s:13,ls:1.2,an:'end'}));
   out.push(txt(56,486,'LEADER '+String((mine+1)*2)+' RINGED',{f:P.acc,s:8.4,ls:1.2}));}
  return wrap(out.join(''),P.bg);}},

{id:'anat_tolerance_plate',name:'Tolerance Plate',fam:'ANATOMY',tier:1,
 note:'a dimensioned drawing, and the driving dimension carries the token value',
 params:[{k:'dims',l:'Dimensions',t:'range',min:3,max:6,d:4},{k:'datum',l:'Datum flags',t:'toggle',d:true}],
 render(p,c){
  const P=p9plate(c),er=p9evt(c,'tol'),out=[];
  const n=clamp(I(p.dims==null?4:p.dims),3,6);
  const mine=p9pick(c,'dim',n);
  const x0=126,y0=150,W=252,H=176;
  out.push(p9rect(0,0,512,512,P.bg));
  out.push(p9rect(x0,y0,W,H,mix(P.bg,P.ink,0.04),P.ink,1.6));
  const hx=x0+W*0.28,hy=y0+H*0.42,hr=32;
  out.push(p9circ(hx,hy,hr,P.bg,P.ink,1.4));
  out.push(p9line(hx-hr-8,hy,hx+hr+8,hy,P.mid,FINE9,0.8));
  out.push(p9line(hx,hy-hr-8,hx,hy+hr+8,P.mid,FINE9,0.8));
  out.push(p9path(`M${F(x0+W*0.62)} ${F(y0+16)}h${F(W*0.28)}v${F(H*0.36)}h${F(-W*0.28)}Z`,P.bg,P.ink,1.3));
  out.push(p9hatch(x0+4,y0+H-30,W-8,26,8,mix(P.ink,P.bg,0.55),FINE9,1));
  const dim=(x1,y1,x2,y2,off,label,on,vert)=>{
   const s=[];
   if(vert){
    s.push(p9line(x1,y1,x1-off,y1,on?P.acc:P.mid,FINE9,0.8));
    s.push(p9line(x2,y2,x2-off,y2,on?P.acc:P.mid,FINE9,0.8));
    s.push(p9line(x1-off,y1,x2-off,y2,on?P.acc:P.mid,on?1.4:HAIR9));
    s.push(p9path('M'+F(x1-off)+' '+F(y1)+'l-3 7h6Z',on?P.acc:P.mid));
    s.push(p9path('M'+F(x2-off)+' '+F(y2)+'l-3 -7h6Z',on?P.acc:P.mid));
    s.push(txt(x1-off-6,(y1+y2)/2+3.4,label,{f:on?P.acc:P.mid,s:on?10:8.6,an:'end',ls:0.8}));}
   else{
    s.push(p9line(x1,y1,x1,y1+off,on?P.acc:P.mid,FINE9,0.8));
    s.push(p9line(x2,y2,x2,y2+off,on?P.acc:P.mid,FINE9,0.8));
    s.push(p9line(x1,y1+off,x2,y2+off,on?P.acc:P.mid,on?1.4:HAIR9));
    s.push(p9path('M'+F(x1)+' '+F(y1+off)+'l7 -3v6Z',on?P.acc:P.mid));
    s.push(p9path('M'+F(x2)+' '+F(y2+off)+'l-7 -3v6Z',on?P.acc:P.mid));
    s.push(txt((x1+x2)/2,y1+off-6,label,{f:on?P.acc:P.mid,s:on?10:8.6,an:'middle',ls:0.8}));}
   return s.join('');};
  const vals=[];
  for(let i=0;i<n;i++)vals.push(i===mine?F(40+(c.token%600)/10):F(20+er()*90));
  const specs=[
   ()=>dim(x0,y0+H,x0+W,y0+H,44,vals[0]+' PLUS OR MINUS 0.2',0===mine,false),
   ()=>dim(x0,y0,x0,y0+H,46,vals[1]+' PLUS OR MINUS 0.5',1===mine,true),
   ()=>dim(hx-hr,hy,hx+hr,hy,-((hy-y0)+34),'DIA '+vals[2],2===mine,false),
   ()=>dim(x0+W*0.62,y0+16,x0+W*0.9,y0+16,-34,vals[3]+' REF',3===mine,false),
   ()=>dim(x0+W,y0,x0+W,y0+H*0.5,-64,vals[4]+' MAX',4===mine,true),
   ()=>dim(x0,y0+H*0.62,x0+W*0.4,y0+H*0.62,72,vals[5]+' MIN',5===mine,false)];
  for(let i=0;i<n;i++)out.push(specs[i]());
  if(p.datum!==false){
   const dl=['A','B','C'];
   for(let i=0;i<3;i++){
    const px=[x0-30,x0+W+22,x0+W*0.5][i],py=[y0+H+6,y0+H*0.2,y0-38][i];
    out.push(p9rect(px-11,py-9,22,18,P.bg,P.ink,1.2));
    out.push(txt(px,py+4,dl[i],{f:P.ink,s:10,an:'middle'}));}}
  out.push(txt(48,62,'TOLERANCE PLATE',{f:P.mid,s:9,ls:2.2}));
  out.push(txt(464,62,pad2(n)+' DIMENSIONS',{f:P.mid,s:8.6,ls:1.4,an:'end'}));
  out.push(p9line(48,72,464,72,P.faint,FINE9));
  out.push(txt(48,436,'DRIVING DIMENSION READS '+vals[mine],{f:P.acc,s:9.4,ls:1.2}));
  out.push(p9label(c,P,48,462,300,{fallback:'UNTITLED PART',cap:16}));
  out.push(txt(464,478,'NO '+pad3(c.token),{f:P.acc,s:11,ls:1.2,an:'end'}));
  return wrap(out.join(''),P.bg);}},

];
