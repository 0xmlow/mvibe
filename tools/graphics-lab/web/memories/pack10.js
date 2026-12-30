// MEMORIES renderer engine, expansion pack 10: KEEPSAKE AND RITUAL.
//
// Fifty things a person actually kept. A pressed flower, a lock of hair, a
// candle in a rack of candles, a handprint, a jar sealed for later, a name in
// a register two lines under somebody else's. None of this is a certificate.
//
// WHAT VARIES PER COLLECTOR
//   Every direction here answers that with an object, not an ornament. Which
//   flower they pressed. Which candle is theirs and whether it was lit. Their
//   handprint, taken from their wallet. Their line in the register, with the
//   earlier names still above it. Number 3 of 900 and number 800 of 900 have
//   to feel different, so c.token, c.claims and c.total drive placement,
//   crowding and wear rather than a hue shift.
//
// HOUSE LAWS THIS PACK LEANS ON
//   1. Determinism. Randomness comes from c.rng or from a stream seeded on
//      c.seed, c.token and c.wallet. Nothing reads a clock. hourOf(c) is the
//      hour the token was kept and it never moves again.
//   2. Palette honesty. A creator can hand us any three colours, including
//      three with no contrast between them. Every surface here is built out of
//      their palette and every mark on it is picked with readable().
//   3. Restraint. One object drawn properly beats a collage. Where a crowd
//      appears it is capped: a wall of nine hundred candles already reads as a
//      wall at forty of them, and ships in a tenth of the bytes.
//
// Local names are prefixed k10 on purpose. The onchain bundler concatenates
// every pack into one scope and lowers top level const to var, so a shared
// helper name silently overrides another pack's.
import {txt, wrap, fit, pad3, ri, pick, clamp, RNG, hashStr, esc, identicon, bloom, perfRow, tornPath, lumFn} from './core.js';
import {mix as _mix, shade as _shade, luma as _luma, readable as _readable, hourOf, daylight, hhmm, geoOf, coordLabel, linGrad, radGrad, uid} from './helpers2.js';

// --------------------------------------------------------------- palette
/// Normalise anything a creator can type into a six digit hex. Shorthand left
/// unexpanded is how a palette turns into NaN halfway down a gradient.
const K10HX = (h) => {
  const s = String(h == null ? '' : h).trim().replace('#', '');
  if (/^[0-9a-fA-F]{3}$/.test(s)) return '#' + s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  if (/^[0-9a-fA-F]{6}$/.test(s)) return '#' + s;
  if (/^[0-9a-fA-F]{8}$/.test(s)) return '#' + s.slice(0, 6);
  return '#808080';
};
const k10mix = (a, b, t) => _mix(K10HX(a), K10HX(b), t);
const k10shade = (a, t) => _shade(K10HX(a), t);
const k10luma = (a) => _luma(K10HX(a));
const k10read = (g, a, b) => _readable(K10HX(g), K10HX(a), K10HX(b));

const k10P = (c) => ({
  bg: K10HX(c.bg || '#0d0d0d'),
  ink: K10HX(c.ink || '#e6e2d8'),
  ac: K10HX(c.accent || '#c8553d'),
});
/// A surface built out of the ground, so a card never fights the palette.
const k10surf = (P, t) => k10mix(P.bg, P.ink, t == null ? 0.12 : t);
/// Two marks that both survive on a given ground: hi carries the drawing, lo
/// is the one reserved for the collector's own element.
function k10duo(g, P) {
  const hi = k10read(g, P.ink, P.ac);
  const lo = hi === P.ac ? P.ink : P.ac;
  return { hi: hi, lo: lo };
}

// ------------------------------------------------------------- numbers
const k10F = (n) => Math.round((Number(n) || 0) * 10) / 10;
const k10I = (n) => Math.round(Number(n) || 0);
const k10rng = (c, t) => RNG(hashStr(String(c.seed) + ':' + String(c.token) + ':' + t));
/// The event's own stream. Same for every token, which is what makes a run
/// look like one event rather than fifty unrelated drawings.
const k10ev = (c, t) => RNG(hashStr(String(c.seed) + ':' + t));
/// A stream keyed to the holder. This is what makes a handprint theirs.
const k10wal = (c, t) => RNG(hashStr(String(c.wallet || '0x0').toLowerCase() + ':' + t));
function k10bytes(c) {
  const h = String(c.wallet || '').replace(/^0x/i, '');
  const o = [];
  for (let i = 0; i + 1 < h.length && o.length < 20; i += 2) {
    const v = parseInt(h.slice(i, i + 2), 16);
    o.push(Number.isFinite(v) ? v : 0);
  }
  while (o.length < 20) o.push(0);
  return o;
}

const k10tok = (c) => Math.max(1, Math.floor(Number(c.token) || 1));
const k10tot = (c) => Math.max(k10tok(c), Math.floor(Number(c.total) || 0) || 1);
const k10cl = (c) => clamp(Math.floor(Number(c.claims) || 0), 0, k10tot(c));
const k10ratio = (c) => clamp(k10cl(c) / Math.max(1, k10tot(c)), 0, 1);
/// How many others to draw, capped. The crowd is at least this collector.
const k10crowd = (c, cap) => clamp(Math.max(k10cl(c), k10tok(c)), 1, cap);
/// The year the token was kept, from the recorded second. Zero when the
/// memory carries no time, and callers print nothing rather than a guess.
const k10year = (c) => {
  const k = Number(c.keptAt) || 0;
  return k > 0 ? 1970 + Math.floor(k / 31556952) : 0;
};

// ---------------------------------------------------------------- copy
const k10NM = (c) => String(c.name || '').replace(/\s+/g, ' ').trim().toUpperCase();
const k10SUB = (c) => [c.date, c.place].filter(Boolean).join('  ·  ').toUpperCase();
function k10foot(c, ink, ac, y) {
  const yy = y == null ? 470 : y;
  const nm = k10NM(c) || 'MEMORY';
  const sub = k10SUB(c);
  return txt(30, yy, nm, { f: ink, fam: 'a', w: 700, s: fit(nm, 300, 0.62, 21) })
    + (sub ? txt(30, yy + 18, sub, { f: ink, s: 9, ls: 2.4, op: 0.6 }) : '')
    + txt(482, yy + 1, 'NO ' + pad3(k10tok(c)), { f: ac, s: 12, an: 'end', w: 700 });
}
const k10plate = (x, y, w, h, f, op) =>
  `<rect x="${k10I(x)}" y="${k10I(y)}" width="${k10I(w)}" height="${k10I(h)}" fill="${f}" opacity="${op == null ? 0.9 : op}"/>`;

// --------------------------------------------------------------- marks
/// Handwriting drawn as a line rather than as letters. We have no font to
/// embed, and the shape of somebody writing is the part worth keeping.
function k10script(r, x, y, w, h, seg) {
  const end = x + Math.max(8, w);
  let d = '';
  let cx = x;
  let guard = 0;
  while (cx < end - 6 && guard++ < 24) {
    const wl = Math.min(end - cx, 16 + r() * 52);
    const steps = Math.max(2, Math.round(wl / 9));
    const dx = wl / steps;
    const base = y + (r() - 0.5) * 2.2;
    d += 'M' + k10F(cx) + ' ' + k10F(base);
    let px = cx;
    for (let i = 0; i < steps; i++) {
      d += 'Q' + k10F(px + dx * 0.3) + ' ' + k10F(base - h * (0.45 + r() * 0.55))
        + ' ' + k10F(px + dx * 0.55) + ' ' + k10F(base - h * 0.12 * r());
      d += 'Q' + k10F(px + dx * 0.8) + ' ' + k10F(base + h * (0.1 + r() * 0.3))
        + ' ' + k10F(px + dx) + ' ' + k10F(base - (r() - 0.5) * 2);
      px += dx;
    }
    cx += wl + 5 + r() * 10;
  }
  return d || ('M' + k10F(x) + ' ' + k10F(y));
}
/// A strip of tape. Slightly translucent, slightly crooked, like tape.
const k10tape = (x, y, w, h, rot, f) =>
  `<g transform="rotate(${k10F(rot)} ${k10I(x + w / 2)} ${k10I(y + h / 2)})">`
  + `<rect x="${k10I(x)}" y="${k10I(y)}" width="${k10I(w)}" height="${k10I(h)}" fill="${f}" opacity="0.34"/>`
  + `<rect x="${k10I(x)}" y="${k10I(y)}" width="${k10I(w)}" height="1" fill="${f}" opacity="0.5"/></g>`;
const k10pin = (x, y, f, g) =>
  `<circle cx="${k10I(x)}" cy="${k10I(y)}" r="5" fill="${f}"/>`
  + `<circle cx="${k10F(x - 1.4)}" cy="${k10F(y - 1.6)}" r="1.8" fill="${g}" opacity="0.65"/>`;
/// A closed blob with a wobbled radius. Pebbles, wax, stones, petals of ink.
function k10blob(r, cx, cy, rad, wob, n) {
  const N = Math.max(8, Math.floor(n || 16));
  let d = '';
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const rr = rad * (1 + Math.sin(a * 3 + wob) * 0.07 + (r() - 0.5) * 0.12);
    d += (i ? 'L' : 'M') + k10F(cx + Math.cos(a) * rr) + ' ' + k10F(cy + Math.sin(a) * rr * 0.86);
  }
  return d + 'Z';
}

export const DIRECTIONS_PACK10 = [

// ============================================================== KEEPSAKE
{id:'keep_pressed_flower',name:'Pressed Flower',fam:'KEEPSAKE',tier:1,
 note:'one specimen, laid between two pages and left there',
 params:[{k:'stain',l:'Stain halo',t:'toggle',d:true},{k:'petals',l:'Petal base',t:'range',min:5,max:11,d:8}],
 // varies: species, petal count, where on the page it was laid, the page number
 render(p,c){const P=k10P(c);const r=k10rng(c,'pf');const out=[];
  const paper=k10surf(P,0.10),D=k10duo(paper,P),B=k10duo(P.bg,P);
  const px=80,py=44,pw=352,ph=392;
  out.push(`<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="${paper}"/>`);
  out.push(`<rect x="${px}" y="${py}" width="9" height="${ph}" fill="${D.hi}" opacity="0.08"/>`);
  for(let i=0;i<14;i++)out.push(`<line x1="${px+28}" y1="${py+70+i*21}" x2="${px+pw-28}" y2="${py+70+i*21}" stroke="${D.hi}" stroke-width="0.6" opacity="0.09"/>`);
  const SP=['COSMOS','YARROW','VETCH','CLOVER','FLAX','ASTER','SORREL','THRIFT','MALLOW','TANSY'];
  const sp=SP[k10tok(c)%SP.length];
  const base=clamp(Math.round(Number(p.petals)||8),5,11);
  const N=clamp(5+((base-5)+(k10tok(c)%4))%7,5,11);
  const bx=256+(r()-0.5)*54,by=py+318,hx=bx+(r()-0.5)*66,hy=py+114+r()*44;
  if(p.stain!==false){const gid=uid(c,'k10st');
   out.push(`<defs>${radGrad(gid,[[0,k10mix(paper,D.hi,0.20),1],[1,paper,0]],0.5,0.5,0.5)}</defs>`);
   out.push(`<ellipse cx="${k10F(hx)}" cy="${k10F(hy+52)}" rx="118" ry="152" fill="url(#${gid})"/>`);}
  out.push(`<path d="M${k10F(bx)} ${k10F(by)}Q${k10F(bx+(hx-bx)*0.1)} ${k10F((by+hy)/2)} ${k10F(hx)} ${k10F(hy)}" fill="none" stroke="${k10mix(D.hi,paper,0.34)}" stroke-width="3" stroke-linecap="round"/>`);
  for(let i=0;i<2;i++){const t=0.3+i*0.3,sg=i%2?1:-1;
   const lx=bx+(hx-bx)*t*0.6,ly=by+(hy-by)*t;
   out.push(`<ellipse cx="${k10F(lx+sg*23)}" cy="${k10F(ly)}" rx="26" ry="9" fill="${k10mix(D.hi,paper,0.44)}" transform="rotate(${k10F(sg*(16+r()*18))} ${k10F(lx+sg*23)} ${k10F(ly)})"/>`);}
  for(let i=0;i<N;i++)
   out.push(`<ellipse cx="${k10F(hx)}" cy="${k10F(hy-24)}" rx="9" ry="24" fill="${k10mix(D.lo,D.hi,0.18)}" opacity="${k10F(0.7+r()*0.28)}" transform="rotate(${k10F((i/N)*360+r()*7)} ${k10F(hx)} ${k10F(hy)})"/>`);
  out.push(`<circle cx="${k10F(hx)}" cy="${k10F(hy)}" r="10" fill="${k10mix(D.hi,D.lo,0.42)}"/>`);
  out.push(txt(px+28,py+ph-44,sp,{f:D.hi,fam:'s',s:21,w:700,op:0.92}));
  out.push(txt(px+28,py+ph-26,String(N)+' PETALS  ·  PRESSED',{f:D.hi,s:9,ls:2,op:0.5}));
  out.push(txt(px+pw-28,py+ph-26,'P '+pad3(k10tok(c)),{f:D.lo,s:11,an:'end',w:700}));
  out.push(k10foot(c,B.hi,B.lo,470));
  return wrap(out.join(''),P.bg);}},

{id:'keep_locket_hair',name:'Locket',fam:'KEEPSAKE',tier:1,
 note:'a lock of hair coiled behind glass, and a chain that goes nowhere now',
 params:[{k:'chain',l:'Chain',t:'toggle',d:true},{k:'coils',l:'Coils',t:'range',min:3,max:9,d:6}],
 // varies: the hair is coiled from the wallet, so the curl and the tone are theirs
 render(p,c){const P=k10P(c);const w=k10wal(c,'lk');const r=k10rng(c,'lk');const out=[];
  const B=k10duo(P.bg,P);const metal=k10mix(P.bg,B.hi,0.5);
  const cy=250,lx=166,rx=346,ry=92;
  if(p.chain!==false){
   const link=(x0,y0,x1,y1,cxp,cyp)=>`<path d="M${k10F(x0)} ${k10F(y0)}Q${k10F(cxp)} ${k10F(cyp)} ${k10F(x1)} ${k10F(y1)}" fill="none" stroke="${metal}" stroke-width="3" opacity="0.75" stroke-dasharray="6 4"/>`;
   out.push(link(60,60,256,132,140,150));
   out.push(link(452,60,256,132,372,150));
   out.push(`<circle cx="256" cy="136" r="9" fill="none" stroke="${metal}" stroke-width="4"/>`);}
  out.push(`<line x1="256" y1="146" x2="256" y2="${cy-ry-6}" stroke="${metal}" stroke-width="4"/>`);
  out.push(`<ellipse cx="${lx}" cy="${cy}" rx="86" ry="${ry+8}" fill="${metal}"/>`);
  out.push(`<ellipse cx="${rx}" cy="${cy}" rx="86" ry="${ry+8}" fill="${metal}"/>`);
  out.push(`<ellipse cx="${lx}" cy="${cy}" rx="76" ry="${ry}" fill="${k10mix(P.bg,B.hi,0.16)}"/>`);
  out.push(`<ellipse cx="${rx}" cy="${cy}" rx="76" ry="${ry}" fill="${k10mix(P.bg,B.hi,0.10)}"/>`);
  const tone=k10mix(B.lo,B.hi,0.25+w()*0.4);
  const co=clamp(Math.round(Number(p.coils)||6),3,9);
  for(let i=0;i<co;i++){const rr=20+i*6.2,ph=w()*Math.PI*2,sq=0.55+w()*0.3;let d='';
   for(let k=0;k<=46;k++){const a=(k/46)*Math.PI*2*1.06+ph;
    d+=(k?'L':'M')+k10F(lx+Math.cos(a)*rr*(1+Math.sin(a*3+ph)*0.08))+' '+k10F(cy+Math.sin(a)*rr*sq);}
   out.push(`<path d="${d}" fill="none" stroke="${tone}" stroke-width="${k10F(1+w()*1.4)}" opacity="${k10F(0.5+w()*0.45)}"/>`);}
  out.push(`<ellipse cx="${lx}" cy="${cy}" rx="76" ry="${ry}" fill="none" stroke="${metal}" stroke-width="5"/>`);
  const nm=(k10NM(c)||'KEPT').slice(0,24);
  out.push(txt(rx,cy-16,nm,{f:B.hi,fam:'s',w:700,s:fit(nm,116,0.58,17),an:'middle',op:0.9}));
  out.push(`<line x1="${rx-34}" y1="${cy-2}" x2="${rx+34}" y2="${cy-2}" stroke="${B.hi}" stroke-width="0.8" opacity="0.4"/>`);
  out.push(txt(rx,cy+18,(c.date||'').toUpperCase().slice(0,14)||'UNDATED',{f:B.hi,s:9,ls:1.6,an:'middle',op:0.55}));
  out.push(txt(rx,cy+40,'NO '+pad3(k10tok(c)),{f:B.lo,s:11,ls:1,an:'middle',w:700}));
  out.push(`<ellipse cx="${rx}" cy="${cy}" rx="76" ry="${ry}" fill="none" stroke="${metal}" stroke-width="5"/>`);
  out.push(txt(256,392,'CLOSED AND OPENED AND CLOSED',{f:B.hi,s:9,ls:3,an:'middle',op:0.4}));
  out.push(k10foot(c,B.hi,B.lo,442));
  return wrap(out.join(''),P.bg);}},

{id:'keep_pebble',name:'A Pebble From There',fam:'KEEPSAKE',tier:1,
 note:'picked up off the ground at a place, and never put back',
 params:[{k:'vein',l:'Vein',t:'toggle',d:true},{k:'scale',l:'Scale bar',t:'toggle',d:true}],
 // varies: the outline, the vein, the size in millimetres, the shadow the hour cast
 render(p,c){const P=k10P(c);const r=k10rng(c,'pb');const out=[];
  const B=k10duo(P.bg,P);const day=daylight(hourOf(c));
  const rad=88+(k10tok(c)%11)*4;const cx=256,cy=246;
  out.push(`<rect x="0" y="330" width="512" height="182" fill="${k10mix(P.bg,B.hi,0.05)}"/>`);
  out.push(`<line x1="0" y1="330" x2="512" y2="330" stroke="${B.hi}" stroke-width="0.8" opacity="0.25"/>`);
  const sl=1.9-1.4*day.height,dir=day.shadowDir;
  out.push(`<ellipse cx="${k10F(cx+dir*rad*sl*0.34)}" cy="${k10F(cy+rad*0.78)}" rx="${k10F(rad*sl*0.72)}" ry="${k10F(rad*0.2)}" fill="${B.hi}" opacity="${k10F(0.1+0.16*(1-day.height))}"/>`);
  const body=k10mix(P.bg,B.hi,0.34);
  out.push(`<path d="${k10blob(r,cx,cy,rad,r()*6,20)}" fill="${body}"/>`);
  out.push(`<path d="${k10blob(r,cx-rad*0.16,cy-rad*0.2,rad*0.62,r()*6,18)}" fill="${k10mix(body,B.hi,0.16)}" opacity="0.55"/>`);
  if(p.vein!==false){const n=1+(k10tok(c)%3);
   for(let i=0;i<n;i++){const y0=cy-rad*0.4+i*rad*0.34+r()*10;
    out.push(`<path d="M${k10F(cx-rad*0.86)} ${k10F(y0)}Q${k10F(cx)} ${k10F(y0-14+r()*28)} ${k10F(cx+rad*0.86)} ${k10F(y0+6)}" fill="none" stroke="${B.lo}" stroke-width="${k10F(2+r()*3)}" opacity="0.8"/>`);}}
  for(let i=0;i<26;i++){const a=r()*Math.PI*2,rr=Math.sqrt(r())*rad*0.88;
   out.push(`<circle cx="${k10F(cx+Math.cos(a)*rr)}" cy="${k10F(cy+Math.sin(a)*rr*0.86)}" r="${k10F(0.6+r()*1.5)}" fill="${B.hi}" opacity="${k10F(0.08+r()*0.16)}"/>`);}
  if(p.scale!==false){const mm=Math.round(rad/2.2);
   out.push(`<line x1="60" y1="392" x2="${60+rad}" y2="392" stroke="${B.hi}" stroke-width="1.4" opacity="0.6"/>`);
   out.push(`<line x1="60" y1="386" x2="60" y2="398" stroke="${B.hi}" stroke-width="1.4" opacity="0.6"/>`);
   out.push(`<line x1="${60+rad}" y1="386" x2="${60+rad}" y2="398" stroke="${B.hi}" stroke-width="1.4" opacity="0.6"/>`);
   out.push(txt(60,412,mm+' MM ACROSS',{f:B.hi,s:9,ls:2,op:0.55}));}
  const g=geoOf(c);
  if(g.real)out.push(txt(482,412,coordLabel(g),{f:B.hi,s:9,ls:1.6,an:'end',op:0.5}));
  out.push(k10foot(c,B.hi,B.lo,458));
  return wrap(out.join(''),P.bg);}},

{id:'keep_shell',name:'Shell',fam:'KEEPSAKE',tier:1,
 note:'a spiral with a chipped lip, carried home in a coat pocket',
 params:[{k:'ribs',l:'Ribs',t:'range',min:14,max:44,d:26},{k:'sand',l:'Sand',t:'toggle',d:true}],
 // varies: the tightness of the spiral, the rib count, whether the lip is chipped
 render(p,c){const P=k10P(c);const r=k10rng(c,'sh');const out=[];
  const B=k10duo(P.bg,P);
  const cx=248,cy=236,turns=2.6+(k10tok(c)%7)*0.14,a0=r()*Math.PI*2;
  const R0=13,R1=150;
  const pt=(t)=>{const a=a0+t*Math.PI*2*turns;const rr=R0*Math.pow(R1/R0,t);
   return [cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*0.82];};
  const body=k10mix(P.bg,B.hi,0.3);
  let outer='';for(let i=0;i<=90;i++){const q=pt(i/90);outer+=(i?'L':'M')+k10F(q[0])+' '+k10F(q[1]);}
  out.push(`<path d="${outer}" fill="${body}" opacity="0.9"/>`);
  out.push(`<path d="${outer}" fill="none" stroke="${B.hi}" stroke-width="2" opacity="0.55"/>`);
  const NB=clamp(Math.round(Number(p.ribs)||26),14,44);
  for(let i=0;i<NB;i++){const t=0.12+(i/NB)*0.88;const q=pt(t),s=pt(Math.max(0,t-0.12));
   out.push(`<line x1="${k10F(q[0])}" y1="${k10F(q[1])}" x2="${k10F(s[0]*0.24+cx*0.76)}" y2="${k10F(s[1]*0.24+cy*0.76)}" stroke="${B.hi}" stroke-width="${k10F(0.6+r()*0.9)}" opacity="${k10F(0.2+r()*0.3)}"/>`);}
  const ap=pt(1),ap2=pt(0.93);
  const amx=(ap[0]+ap2[0])/2,amy=(ap[1]+ap2[1])/2;
  const aang=Math.atan2(ap[1]-cy,ap[0]-cx)*180/Math.PI;
  out.push(`<ellipse cx="${k10F(amx)}" cy="${k10F(amy)}" rx="30" ry="17" fill="${k10mix(P.bg,B.hi,0.14)}" transform="rotate(${k10F(aang)} ${k10F(amx)} ${k10F(amy)})"/>`);
  out.push(`<ellipse cx="${k10F(amx)}" cy="${k10F(amy)}" rx="30" ry="17" fill="none" stroke="${B.hi}" stroke-width="1.6" opacity="0.5" transform="rotate(${k10F(aang)} ${k10F(amx)} ${k10F(amy)})"/>`);
  const chipped=(k10tok(c)%3)===0;
  if(chipped)out.push(`<path d="M${k10F(ap[0])} ${k10F(ap[1])}l${k10F(-16-r()*10)} ${k10F(-14-r()*8)}l${k10F(20+r()*8)} ${k10F(-6)}Z" fill="${P.bg}"/>`);
  if(p.sand!==false){for(let i=0;i<120;i++){const x=r()*512,y=386+r()*46;
   out.push(`<circle cx="${k10F(x)}" cy="${k10F(y)}" r="${k10F(0.5+r()*1.3)}" fill="${B.hi}" opacity="${k10F(0.08+r()*0.2)}"/>`);}}
  out.push(txt(30,424,(chipped?'CHIPPED LIP  ·  ':'')+NB+' RIBS',{f:B.hi,s:9,ls:2.4,op:0.5}));
  out.push(k10foot(c,B.hi,B.lo,458));
  return wrap(out.join(''),P.bg);}},

{id:'keep_ribbon',name:'Ribbon, Cut To Length',fam:'KEEPSAKE',tier:1,
 note:'one roll, cut once per collector, and the cuts got shorter',
 params:[{k:'knot',l:'Knot',t:'toggle',d:true},{k:'fray',l:'Frayed end',t:'toggle',d:true}],
 // varies: length falls as the run fills, and the twist and knot are the token's
 render(p,c){const P=k10P(c);const r=k10rng(c,'rb');const out=[];
  const B=k10duo(P.bg,P);
  const left=1-(k10tok(c)-1)/Math.max(1,k10tot(c));
  const len=clamp(190+left*150,180,344);
  const x0=256+(r()-0.5)*40,y0=74;
  out.push(k10pin(x0,y0,B.hi,P.bg));
  const wob=(r()-0.5)*54;
  const bx1=x0+wob,by1=y0+len*0.42,bx2=x0-wob*0.7,by2=y0+len*0.76,ex=x0+wob*0.4,ey=y0+len;
  const w=44;
  const band=(off,fill,op)=>`<path d="M${k10F(x0+off)} ${k10F(y0)}C${k10F(bx1+off)} ${k10F(by1)} ${k10F(bx2+off)} ${k10F(by2)} ${k10F(ex+off)} ${k10F(ey)}" fill="none" stroke="${fill}" stroke-width="${w}" opacity="${op}" stroke-linecap="butt"/>`;
  out.push(band(0,k10mix(P.bg,B.lo,0.78),1));
  out.push(band(-w*0.3,'#000000',0.1));
  const tw=y0+len*(0.24+r()*0.2);
  out.push(`<path d="M${k10F(x0-w/2+wob*0.4)} ${k10F(tw)}l${w} ${k10F(-13-r()*8)}l0 ${k10F(30+r()*10)}l${-w} ${k10F(-8)}Z" fill="${k10mix(P.bg,B.lo,0.44)}"/>`);
  if(p.knot!==false){const kx=x0+wob*0.15,ky=y0+len*0.62,kr=(r()-0.5)*24;
   out.push(`<g transform="rotate(${k10F(kr)} ${k10F(kx)} ${k10F(ky)})">`);
   out.push(`<rect x="${k10F(kx-34)}" y="${k10F(ky-9)}" width="68" height="18" rx="9" fill="${k10mix(P.bg,B.lo,0.62)}"/>`);
   out.push(`<rect x="${k10F(kx-15)}" y="${k10F(ky-26)}" width="30" height="52" rx="14" fill="${k10mix(P.bg,B.lo,0.86)}"/>`);
   out.push(`<rect x="${k10F(kx-15)}" y="${k10F(ky-26)}" width="30" height="52" rx="14" fill="none" stroke="${P.bg}" stroke-width="1.4" opacity="0.4"/>`);
   out.push('</g>');}
  if(p.fray!==false){for(let i=0;i<15;i++){const fx=ex-w/2+i*(w/14);
   out.push(`<line x1="${k10F(fx)}" y1="${k10F(ey)}" x2="${k10F(fx+(r()-0.5)*9)}" y2="${k10F(ey+7+r()*16)}" stroke="${k10mix(P.bg,B.lo,0.7)}" stroke-width="1.4" opacity="0.85"/>`);}}
  out.push(txt(34,430,'CUT '+pad3(k10tok(c))+' OF '+pad3(k10tot(c)),{f:B.hi,s:11,ls:2.4,op:0.7}));
  out.push(txt(482,430,Math.round(len/2)+' MM LEFT ON THE ROLL',{f:B.lo,s:10,ls:1.6,an:'end',op:0.85}));
  out.push(k10foot(c,B.hi,B.lo,466));
  return wrap(out.join(''),P.bg);}},

{id:'keep_matchbox',name:'Matchbox Of Small Things',fam:'KEEPSAKE',tier:1,
 note:'a drawer pulled open on six things worth nothing',
 params:[{k:'open',l:'Drawer out',t:'range',min:60,max:150,d:120},{k:'label',l:'Sleeve label',t:'toggle',d:true}],
 // varies: which small things are in the drawer, and how far it was pulled out
 render(p,c){const P=k10P(c);const r=k10rng(c,'mb');const out=[];
  const B=k10duo(P.bg,P);
  const open=clamp(Math.round(Number(p.open)||120),60,150);
  const dw=252,dh=132,dx=136,dy=132,sh=136;
  const drawY=dy+open;
  out.push(`<rect x="${dx}" y="${drawY}" width="${dw}" height="${dh}" rx="4" fill="${k10mix(P.bg,B.hi,0.16)}"/>`);
  out.push(`<rect x="${dx+8}" y="${drawY+8}" width="${dw-16}" height="${dh-16}" fill="${k10mix(P.bg,B.hi,0.07)}"/>`);
  const KIND=['tooth','bead','pin','slip','seed','ring','nib'];
  const n=3+(k10tok(c)%4);
  const rowY=Math.max(dy+sh+34,drawY+dh-46);
  for(let i=0;i<n;i++){const kx=dx+34+i*((dw-68)/Math.max(1,n-1))+(r()-0.5)*10, ky=rowY+(r()-0.5)*14;
   const kind=KIND[(k10tok(c)+i*3)%KIND.length];const f=(i===k10tok(c)%n)?B.lo:B.hi;
   if(kind==='tooth')out.push(`<path d="M${k10F(kx-9)} ${k10F(ky-11)}h18l-4 12l-5 12l-5 -12Z" fill="${f}" opacity="0.9"/>`);
   else if(kind==='bead')out.push(`<circle cx="${k10I(kx)}" cy="${k10I(ky)}" r="10" fill="${f}" opacity="0.9"/><circle cx="${k10I(kx)}" cy="${k10I(ky)}" r="3.4" fill="${P.bg}"/>`);
   else if(kind==='pin')out.push(`<line x1="${k10F(kx-12)}" y1="${k10F(ky+9)}" x2="${k10F(kx+12)}" y2="${k10F(ky-9)}" stroke="${f}" stroke-width="2.4"/><circle cx="${k10F(kx-12)}" cy="${k10F(ky+9)}" r="3.4" fill="${f}"/>`);
   else if(kind==='slip')out.push(`<rect x="${k10F(kx-13)}" y="${k10F(ky-9)}" width="26" height="18" fill="${f}" opacity="0.75" transform="rotate(${k10F((r()-0.5)*30)} ${k10I(kx)} ${k10I(ky)})"/>`);
   else if(kind==='seed')out.push(`<ellipse cx="${k10I(kx)}" cy="${k10I(ky)}" rx="7" ry="11" fill="${f}" opacity="0.9" transform="rotate(${k10F(r()*180)} ${k10I(kx)} ${k10I(ky)})"/>`);
   else if(kind==='ring')out.push(`<circle cx="${k10I(kx)}" cy="${k10I(ky)}" r="10" fill="none" stroke="${f}" stroke-width="3"/>`);
   else out.push(`<path d="M${k10F(kx-8)} ${k10F(ky+10)}l10 -20l6 4l-10 20Z" fill="${f}" opacity="0.9"/>`);}
  out.push(`<rect x="${dx-14}" y="${dy}" width="${dw+28}" height="${sh}" rx="5" fill="${k10mix(P.bg,B.hi,0.28)}"/>`);
  out.push(`<rect x="${dx-14}" y="${dy}" width="${dw+28}" height="${sh}" rx="5" fill="none" stroke="${B.hi}" stroke-width="1" opacity="0.35"/>`);
  if(p.label!==false){const nm=k10NM(c)||'KEPT';
   const on=k10read(k10mix(P.bg,B.hi,0.28),P.ink,P.ac);
   out.push(txt(dx+dw/2,dy+54,nm,{f:on,fam:'s',w:700,s:fit(nm,214,0.6,25),an:'middle'}));
   out.push(txt(dx+dw/2,dy+80,'SAFETY MATCHES',{f:B.lo,s:9,ls:3,an:'middle',op:0.9}));
   out.push(txt(dx+dw/2,dy+108,n+' THINGS  ·  NO '+pad3(k10tok(c)),{f:on,s:9,ls:2,an:'middle',op:0.55}));}
  out.push(k10foot(c,B.hi,B.lo,470));
  return wrap(out.join(''),P.bg);}},

{id:'keep_worn_coin',name:'Coin Worn Smooth',fam:'KEEPSAKE',tier:1,
 note:'carried long enough that most of the legend has gone',
 params:[{k:'wear',l:'Wear',t:'range',min:0,max:10,d:6},{k:'nicks',l:'Edge nicks',t:'toggle',d:true}],
 // varies: which letters of the legend survived, the wear, the nicks on the rim
 render(p,c){const P=k10P(c);const r=k10rng(c,'cn');const out=[];
  const B=k10duo(P.bg,P);
  const cx=256,cy=232,R=148;
  const wear=clamp(Number(p.wear)||0,0,10)/10*0.6+k10ratio(c)*0.4;
  const face=k10mix(P.bg,B.hi,0.36);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${face}"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${B.hi}" stroke-width="3" opacity="${k10F(0.7-wear*0.4)}"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R-16}" fill="none" stroke="${B.hi}" stroke-width="1" opacity="${k10F(0.5-wear*0.4)}"/>`);
  out.push(`<g opacity="${k10F(0.62-wear*0.42)}">${bloom(k10ev(c,'coin'),cx-58,cy-58,116,B.hi,B.lo)}</g>`);
  const leg=((k10NM(c)||'KEPT')+'  ·  '+(c.date||'')).toUpperCase().slice(0,30);
  const chars=leg.split('');
  for(let i=0;i<chars.length;i++){
   if(chars[i]===' ')continue;
   const keep=r()>wear*0.92;if(!keep)continue;
   const a=(i/Math.max(1,chars.length))*Math.PI*2-Math.PI/2;
   const rr=R-32;
   out.push(txt(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr+4,chars[i],{f:B.hi,s:15,w:700,an:'middle',op:k10F(0.5+r()*0.5),rot:k10F((a*180/Math.PI)+90)}));}
  if(p.nicks!==false){const nk=2+(k10tok(c)%4);
   for(let i=0;i<nk;i++){const a=r()*Math.PI*2;
    out.push(`<circle cx="${k10F(cx+Math.cos(a)*R)}" cy="${k10F(cy+Math.sin(a)*R)}" r="${k10F(3+r()*5)}" fill="${P.bg}"/>`);}}
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R-70}" fill="${B.hi}" opacity="${k10F(0.04+wear*0.09)}"/>`);
  out.push(txt(30,428,'HANDLED  ·  '+Math.round(wear*100)+' PER CENT GONE',{f:B.hi,s:9,ls:2.4,op:0.5}));
  out.push(k10foot(c,B.hi,B.lo,462));
  return wrap(out.join(''),P.bg);}},

{id:'keep_kept_key',name:'A Key That Opens Nothing',fam:'KEEPSAKE',tier:1,
 note:'the bit is cut from the holder address, so it fits one door and that door is gone',
 params:[{k:'tag',l:'Paper tag',t:'toggle',d:true},{k:'teeth',l:'Teeth',t:'range',min:4,max:8,d:6}],
 // varies: the cut of the key is the wallet, the tag hangs at the token's angle
 render(p,c){const P=k10P(c);const r=k10rng(c,'ky');const bs=k10bytes(c);const out=[];
  const B=k10duo(P.bg,P);const metal=k10mix(P.bg,B.hi,0.52);
  const bx=142,by=214;
  out.push(`<circle cx="${bx}" cy="${by}" r="52" fill="none" stroke="${metal}" stroke-width="16"/>`);
  out.push(`<circle cx="${bx}" cy="${by}" r="52" fill="none" stroke="${B.hi}" stroke-width="1" opacity="0.3"/>`);
  out.push(`<rect x="${bx+44}" y="${by-11}" width="238" height="22" rx="4" fill="${metal}"/>`);
  const NT=clamp(Math.round(Number(p.teeth)||6),4,8);
  let d='M'+(bx+180)+' '+(by+11);
  for(let i=0;i<NT;i++){const h=8+(bs[i%bs.length]%5)*5;const x=bx+186+i*15;
   d+='L'+k10F(x)+' '+k10F(by+11+h)+'L'+k10F(x+9)+' '+k10F(by+11+h)+'L'+k10F(x+9)+' '+k10F(by+11);}
  d+='L'+(bx+282)+' '+(by+11)+'Z';
  out.push(`<path d="${d}" fill="${metal}"/>`);
  out.push(`<circle cx="${bx}" cy="${by}" r="22" fill="${P.bg}"/>`);
  out.push(`<circle cx="${bx-40}" cy="${by-40}" r="15" fill="none" stroke="${metal}" stroke-width="4"/>`);
  if(p.tag!==false){const tx=282,ty=298,rot=(r()-0.5)*22;
   const paper=k10surf(P,0.16),D=k10duo(paper,P);
   out.push(`<line x1="${bx-40}" y1="${by-32}" x2="${k10F(tx+40)}" y2="${ty+6}" stroke="${B.hi}" stroke-width="1.4" opacity="0.6"/>`);
   out.push(`<g transform="rotate(${k10F(rot)} ${tx+70} ${ty+40})">`);
   out.push(`<rect x="${tx}" y="${ty}" width="150" height="82" rx="6" fill="${paper}"/>`);
   out.push(`<circle cx="${tx+16}" cy="${ty+16}" r="5" fill="${P.bg}"/>`);
   const nm=k10NM(c)||'KEPT';
   out.push(txt(tx+30,ty+38,nm.slice(0,14),{f:D.hi,fam:'s',w:700,s:fit(nm.slice(0,14),108,0.6,17)}));
   out.push(txt(tx+30,ty+56,(c.place||'').toUpperCase().slice(0,16),{f:D.hi,s:8,ls:1.6,op:0.6}));
   out.push(txt(tx+30,ty+72,'NO '+pad3(k10tok(c)),{f:D.lo,s:11,w:700}));
   out.push('</g>');}
  out.push(txt(30,424,'CUT '+bs.slice(0,NT).map((v)=>String(v%5+1)).join(' '),{f:B.hi,s:10,ls:3,op:0.5}));
  out.push(k10foot(c,B.hi,B.lo,458));
  return wrap(out.join(''),P.bg);}},

// ======================================================== CORRESPONDENCE
{id:'corr_folded_note',name:'Note, Folded In Four',fam:'CORRESPONDENCE',tier:1,
 note:'passed along, opened, folded back the same way every time',
 params:[{k:'lines',l:'Lines',t:'range',min:4,max:10,d:7},{k:'wear',l:'Crease wear',t:'range',min:0,max:10,d:5}],
 // varies: how much is written, where the hand ran out of room, how worn the folds are
 render(p,c){const P=k10P(c);const r=k10rng(c,'fn');const out=[];
  const paper=k10surf(P,0.13),D=k10duo(paper,P),B=k10duo(P.bg,P);
  const px=98,py=58,pw=316,ph=372;
  out.push(`<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="${paper}"/>`);
  const wear=clamp(Number(p.wear)||0,0,10)/10;
  const mx=px+pw/2,my=py+ph/2;
  out.push(`<rect x="${px}" y="${py}" width="${pw/2}" height="${ph}" fill="${B.hi}" opacity="${k10F(0.012+wear*0.016)}"/>`);
  out.push(`<rect x="${px}" y="${my}" width="${pw}" height="${ph/2}" fill="${P.bg}" opacity="${k10F(0.014+wear*0.02)}"/>`);
  out.push(`<line x1="${mx}" y1="${py}" x2="${mx}" y2="${py+ph}" stroke="${B.hi}" stroke-width="1.2" opacity="${k10F(0.18+wear*0.4)}"/>`);
  out.push(`<line x1="${px}" y1="${my}" x2="${px+pw}" y2="${my}" stroke="${B.hi}" stroke-width="1.2" opacity="${k10F(0.18+wear*0.4)}"/>`);
  for(let i=0;i<Math.round(wear*26);i++){const on=r()>0.5;
   out.push(`<circle cx="${k10F(on?mx:px+r()*pw)}" cy="${k10F(on?py+r()*ph:my)}" r="${k10F(0.7+r()*1.6)}" fill="${P.bg}" opacity="0.45"/>`);}
  const NL=clamp(Math.round(Number(p.lines)||7),4,10);
  for(let i=0;i<NL;i++){const y=py+64+i*34;const last=i===NL-1;
   const w=last?(70+r()*120):(pw-84-r()*30);
   out.push(`<path d="${k10script(r,px+40,y,w,13,Math.max(3,Math.round(w/26)))}" fill="none" stroke="${D.hi}" stroke-width="2" stroke-linecap="round" opacity="${k10F(0.7+r()*0.3)}"/>`);}
  out.push(txt(px+pw-30,py+ph-20,pad3(k10tok(c)),{f:D.lo,s:13,w:700,an:'end'}));
  out.push(k10foot(c,B.hi,B.lo,470));
  return wrap(out.join(''),P.bg);}},

{id:'corr_postcard_back',name:'Postcard, The Back',fam:'CORRESPONDENCE',tier:1,
 note:'the side nobody photographs, which is the side with the writing on it',
 params:[{k:'cancel',l:'Cancel mark',t:'toggle',d:true},{k:'msg',l:'Message lines',t:'range',min:3,max:9,d:6}],
 // varies: how much they wrote, the slant of the cancel, the address they used
 render(p,c){const P=k10P(c);const r=k10rng(c,'pc');const out=[];
  const paper=k10surf(P,0.14),D=k10duo(paper,P),B=k10duo(P.bg,P);
  const px=40,py=92,pw=432,ph=296;
  out.push(`<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="${paper}"/>`);
  out.push(`<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="none" stroke="${D.hi}" stroke-width="1" opacity="0.3"/>`);
  out.push(txt(256,py+26,'POST CARD',{f:D.hi,s:11,ls:7,an:'middle',op:0.6}));
  out.push(`<line x1="${px+14}" y1="${py+36}" x2="${px+pw-14}" y2="${py+36}" stroke="${D.hi}" stroke-width="0.8" opacity="0.3"/>`);
  out.push(`<line x1="256" y1="${py+46}" x2="256" y2="${py+ph-18}" stroke="${D.hi}" stroke-width="1" opacity="0.34"/>`);
  const NL=clamp(Math.round(Number(p.msg)||6),3,9);
  for(let i=0;i<NL;i++){const y=py+72+i*27;const last=i===NL-1;
   const w=last?(50+r()*90):(178-r()*24);
   out.push(`<path d="${k10script(r,px+22,y,w,11,Math.max(3,Math.round(w/24)))}" fill="none" stroke="${D.hi}" stroke-width="1.8" stroke-linecap="round" opacity="${k10F(0.65+r()*0.35)}"/>`);}
  const bx=px+pw-96,by=py+50;
  out.push(`<rect x="${bx}" y="${by}" width="76" height="88" fill="none" stroke="${D.hi}" stroke-width="1" stroke-dasharray="4 4" opacity="0.45"/>`);
  out.push(txt(bx+38,by+48,'STAMP',{f:D.hi,s:9,ls:2,an:'middle',op:0.4}));
  for(let i=0;i<4;i++){const y=py+178+i*30;
   out.push(`<line x1="272" y1="${y+6}" x2="${px+pw-24}" y2="${y+6}" stroke="${D.hi}" stroke-width="0.7" opacity="0.28"/>`);
   const w=(i===3?110:170)-r()*30;
   out.push(`<path d="${k10script(r,278,y,w,10,Math.max(3,Math.round(w/26)))}" fill="none" stroke="${D.hi}" stroke-width="1.6" stroke-linecap="round" opacity="${k10F(0.6+r()*0.3)}"/>`);}
  if(p.cancel!==false){const cx=bx+38,cy=by+50,rot=(r()-0.5)*24;
   out.push(`<g transform="rotate(${k10F(rot)} ${cx} ${cy})" opacity="0.8">`);
   out.push(`<circle cx="${cx}" cy="${cy}" r="34" fill="none" stroke="${D.lo}" stroke-width="2.4"/>`);
   out.push(`<circle cx="${cx}" cy="${cy}" r="26" fill="none" stroke="${D.lo}" stroke-width="1"/>`);
   const pl=(c.place||'').toUpperCase().slice(0,12);
   out.push(txt(cx,cy-4,pl,{f:D.lo,s:fit(pl||'X',44,0.62,9),an:'middle',ls:0.4,w:700}));
   out.push(txt(cx,cy+12,hhmm(c),{f:D.lo,s:10,an:'middle',w:700}));
   for(let i=0;i<5;i++)out.push(`<line x1="${cx-104}" y1="${cy-16+i*8}" x2="${cx-40}" y2="${cy-16+i*8}" stroke="${D.lo}" stroke-width="2.4" opacity="0.75"/>`);
   out.push('</g>');}
  out.push(k10foot(c,B.hi,B.lo,442));
  return wrap(out.join(''),P.bg);}},

{id:'corr_telegram',name:'Telegram',fam:'CORRESPONDENCE',tier:1,
 note:'words paid for one at a time, pasted onto the form in strips',
 params:[{k:'stop',l:'Stop words',t:'toggle',d:true},{k:'skew',l:'Strip skew',t:'range',min:0,max:10,d:4}],
 // varies: the reference number, which strips sit crooked, how many words got sent
 render(p,c){const P=k10P(c);const r=k10rng(c,'tg');const out=[];
  const paper=k10surf(P,0.12),D=k10duo(paper,P),B=k10duo(P.bg,P);
  const px=52,py=48,pw=408,ph=380;
  out.push(`<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="${paper}"/>`);
  out.push(txt(px+22,py+40,'TELEGRAM',{f:D.hi,fam:'a',w:700,s:26,ls:4}));
  out.push(`<line x1="${px+22}" y1="${py+54}" x2="${px+pw-22}" y2="${py+54}" stroke="${D.hi}" stroke-width="2" opacity="0.6"/>`);
  out.push(txt(px+22,py+74,'REF '+pad3(k10tok(c))+'  ·  OF '+pad3(k10tot(c)),{f:D.hi,s:9,ls:2,op:0.55}));
  out.push(txt(px+pw-22,py+74,hhmm(c),{f:D.hi,s:9,ls:2,an:'end',op:0.55}));
  const words=[];const src=(k10NM(c)||'KEPT')+' '+(c.place||'')+' '+(c.date||'');
  src.toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean).slice(0,9).forEach((wd)=>words.push(wd.slice(0,14)));
  if(!words.length)words.push('KEPT');
  const lines=[];let cur='';
  for(const wd of words){const add=(cur?cur+' ':'')+wd;
   if(add.length>18){if(cur)lines.push(cur);cur=wd;}else cur=add;
   if(p.stop!==false&&cur.length<15&&r()>0.6){cur+=' STOP';lines.push(cur);cur='';}}
  if(cur)lines.push(cur);
  if(p.stop!==false)lines.push('STOP');
  const sk=clamp(Number(p.skew)||0,0,10)/10;
  const show=lines.slice(0,6);
  show.forEach((ln,i)=>{const y=py+112+i*44;const rot=(r()-0.5)*6*sk;const x=px+30+r()*10;
   const w=clamp(ln.length*15+26,90,pw-70);
   out.push(`<g transform="rotate(${k10F(rot)} ${k10I(x+w/2)} ${k10I(y+14)})">`);
   out.push(`<rect x="${k10I(x)}" y="${k10I(y)}" width="${k10I(w)}" height="30" fill="${k10mix(paper,D.hi,0.1)}"/>`);
   out.push(txt(x+12,y+21,ln,{f:D.hi,s:fit(ln,w-24,0.62,17),ls:1.4,w:700}));
   out.push('</g>');});
  out.push(`<line x1="${px+22}" y1="${py+ph-52}" x2="${px+pw-22}" y2="${py+ph-52}" stroke="${D.hi}" stroke-width="0.8" opacity="0.4"/>`);
  out.push(txt(px+22,py+ph-30,'NO REPLY PAID',{f:D.lo,s:10,ls:3,w:700}));
  out.push(txt(px+pw-22,py+ph-30,show.length+' STRIPS',{f:D.hi,s:9,ls:2,an:'end',op:0.5}));
  out.push(k10foot(c,B.hi,B.lo,468));
  return wrap(out.join(''),P.bg);}},

{id:'corr_guestbook_line',name:'Your Line In The Book',fam:'CORRESPONDENCE',tier:1,
 note:'the names above yours were already there when you signed',
 params:[{k:'rule',l:'Ruled',t:'toggle',d:true},{k:'above',l:'Names above',t:'range',min:2,max:9,d:6}],
 // varies: their row, their hand, and how many people had already signed the page
 render(p,c){const P=k10P(c);const r=k10rng(c,'gb');const out=[];
  const paper=k10surf(P,0.11),D=k10duo(paper,P),B=k10duo(P.bg,P);
  const px=48,py=40,pw=416,ph=396;
  out.push(`<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="${paper}"/>`);
  out.push(`<rect x="${px}" y="${py}" width="7" height="${ph}" fill="${B.hi}" opacity="0.1"/>`);
  out.push(txt(px+26,py+34,'NO',{f:D.hi,s:9,ls:3,op:0.5}));
  out.push(txt(px+92,py+34,'NAME',{f:D.hi,s:9,ls:3,op:0.5}));
  out.push(txt(px+pw-26,py+34,'MARK',{f:D.hi,s:9,ls:3,an:'end',op:0.5}));
  out.push(`<line x1="${px+22}" y1="${py+44}" x2="${px+pw-22}" y2="${py+44}" stroke="${D.hi}" stroke-width="1.2" opacity="0.5"/>`);
  const tok=k10tok(c);
  const above=clamp(Math.round(Number(p.above)||6),2,9);
  const rows=[];
  const first=Math.max(1,tok-above);
  if(first>3){rows.push({n:1,me:false});rows.push({n:2,me:false});rows.push({n:0,me:false});}
  for(let n=Math.max(first,rows.length?3:1);n<tok;n++)rows.push({n:n,me:false});
  rows.push({n:tok,me:true});
  for(let i=1;i<=3;i++)rows.push({n:tok+i,me:false,blank:tok+i>k10tot(c)});
  const show=rows.slice(-13);
  show.forEach((row,i)=>{const y=py+72+i*24;
   if(p.rule!==false)out.push(`<line x1="${px+22}" y1="${y+5}" x2="${px+pw-22}" y2="${y+5}" stroke="${D.hi}" stroke-width="0.6" opacity="0.22"/>`);
   if(row.n===0){out.push(txt(px+92,y,'·  ·  ·',{f:D.hi,s:11,ls:4,op:0.4}));return;}
   const past=row.n<tok;const mine=row.me;
   out.push(txt(px+26,y,pad3(row.n),{f:mine?D.lo:D.hi,s:11,w:mine?700:400,op:mine?1:(past?0.55:0.25)}));
   if(row.blank)return;
   const rr=RNG(hashStr(String(c.seed)+':row:'+row.n));
   const w=110+rr()*150;
   out.push(`<path d="${k10script(rr,px+92,y+2,w,10,Math.max(3,Math.round(w/26)))}" fill="none" stroke="${mine?D.lo:D.hi}" stroke-width="${mine?2.2:1.5}" stroke-linecap="round" opacity="${mine?1:(past?0.5:0.16)}"/>`);
   if(mine)out.push(`<g opacity="0.9">${identicon(c.wallet,px+pw-52,y-13,26,5,D.lo,D.hi)}</g>`);});
  out.push(txt(px+26,py+ph-16,'SIGNED AT '+hhmm(c),{f:D.hi,s:9,ls:2,op:0.5}));
  out.push(k10foot(c,B.hi,B.lo,470));
  return wrap(out.join(''),P.bg);}},

{id:'corr_napkin_sketch',name:'Napkin Sketch',fam:'CORRESPONDENCE',tier:1,
 note:'drawn in ballpoint on the only paper anybody had',
 params:[{k:'bleed',l:'Ink bleed',t:'range',min:0,max:10,d:5},{k:'quilt',l:'Embossed border',t:'toggle',d:true}],
 // varies: the drawing, the fold it was opened from, where the ink pooled
 render(p,c){const P=k10P(c);const r=k10rng(c,'np');const out=[];
  const paper=k10surf(P,0.16),D=k10duo(paper,P),B=k10duo(P.bg,P);
  const S=336,nx=88,ny=64,rot=(r()-0.5)*9;
  out.push(`<g transform="rotate(${k10F(rot)} ${nx+S/2} ${ny+S/2})">`);
  out.push(`<rect x="${nx}" y="${ny}" width="${S}" height="${S}" fill="${paper}"/>`);
  if(p.quilt!==false){for(let i=0;i<20;i++){const t=nx+10+i*16;
   out.push(`<circle cx="${k10F(t)}" cy="${ny+12}" r="1.6" fill="${D.hi}" opacity="0.2"/>`);
   out.push(`<circle cx="${k10F(t)}" cy="${ny+S-12}" r="1.6" fill="${D.hi}" opacity="0.2"/>`);
   out.push(`<circle cx="${nx+12}" cy="${k10F(ny+10+i*16)}" r="1.6" fill="${D.hi}" opacity="0.2"/>`);
   out.push(`<circle cx="${nx+S-12}" cy="${k10F(ny+10+i*16)}" r="1.6" fill="${D.hi}" opacity="0.2"/>`);}
   out.push(`<rect x="${nx+22}" y="${ny+22}" width="${S-44}" height="${S-44}" fill="none" stroke="${D.hi}" stroke-width="0.8" opacity="0.22"/>`);}
  out.push(`<line x1="${nx+S/2}" y1="${ny}" x2="${nx+S/2}" y2="${ny+S}" stroke="${P.bg}" stroke-width="1.2" opacity="0.12"/>`);
  const bleed=clamp(Number(p.bleed)||0,0,10)/10;
  const cx=nx+S/2,cy=ny+S/2-16;
  const arms=3+(k10tok(c)%4);
  for(let i=0;i<arms;i++){const a=(i/arms)*Math.PI*2+r();
   out.push(`<path d="M${k10F(cx)} ${k10F(cy)}Q${k10F(cx+Math.cos(a)*60)} ${k10F(cy+Math.sin(a)*60-30)} ${k10F(cx+Math.cos(a)*104)} ${k10F(cy+Math.sin(a)*88)}" fill="none" stroke="${D.lo}" stroke-width="${k10F(1.6+bleed*1.6)}" stroke-linecap="round" opacity="0.9"/>`);}
  out.push(`<circle cx="${k10F(cx)}" cy="${k10F(cy)}" r="${k10F(22+ (k10tok(c)%5)*4)}" fill="none" stroke="${D.lo}" stroke-width="${k10F(2+bleed*1.4)}"/>`);
  for(let i=0;i<3;i++)
   out.push(`<path d="${k10script(r,nx+52,ny+S-70+i*22,S-140-r()*40,9,7)}" fill="none" stroke="${D.hi}" stroke-width="1.6" stroke-linecap="round" opacity="${k10F(0.45+r()*0.35)}"/>`);
  for(let i=0;i<Math.round(bleed*9);i++)
   out.push(`<circle cx="${k10F(cx+(r()-0.5)*180)}" cy="${k10F(cy+(r()-0.5)*180)}" r="${k10F(1+r()*3.4)}" fill="${D.lo}" opacity="${k10F(0.15+r()*0.3)}"/>`);
  out.push('</g>');
  out.push(txt(30,442,'BALLPOINT  ·  NO '+pad3(k10tok(c)),{f:B.hi,s:9,ls:2.4,op:0.5}));
  out.push(k10foot(c,B.hi,B.lo,472));
  return wrap(out.join(''),P.bg);}},

{id:'corr_wax_envelope',name:'Sealed Envelope',fam:'CORRESPONDENCE',tier:1,
 note:'the seal is struck from the holder address, so breaking it can only happen once',
 params:[{k:'flap',l:'Flap depth',t:'range',min:60,max:130,d:96},{k:'drips',l:'Wax drips',t:'toggle',d:true}],
 // varies: the impression in the wax is the wallet, the wax spread is the token
 render(p,c){const P=k10P(c);const r=k10rng(c,'we');const out=[];
  const paper=k10surf(P,0.15),D=k10duo(paper,P),B=k10duo(P.bg,P);
  const ex=60,ey=136,ew=392,eh=248;
  out.push(`<rect x="${ex}" y="${ey}" width="${ew}" height="${eh}" fill="${paper}"/>`);
  const fd=clamp(Math.round(Number(p.flap)||96),60,130);
  out.push(`<path d="M${ex} ${ey}L${ex+ew/2} ${ey+fd}L${ex+ew} ${ey}Z" fill="${k10mix(paper,B.hi,0.08)}"/>`);
  out.push(`<path d="M${ex} ${ey}L${ex+ew/2} ${ey+fd}L${ex+ew} ${ey}" fill="none" stroke="${D.hi}" stroke-width="1" opacity="0.35"/>`);
  out.push(`<path d="M${ex} ${ey+eh}L${ex+ew/2} ${ey+fd+10}L${ex+ew} ${ey+eh}" fill="none" stroke="${D.hi}" stroke-width="0.8" opacity="0.2"/>`);
  out.push(`<rect x="${ex}" y="${ey}" width="${ew}" height="${eh}" fill="none" stroke="${D.hi}" stroke-width="1" opacity="0.3"/>`);
  const sx=ex+ew/2,sy=ey+fd;
  if(p.drips!==false){for(let i=0;i<3+(k10tok(c)%3);i++){const a=r()*Math.PI*2;
   out.push(`<circle cx="${k10F(sx+Math.cos(a)*(46+r()*16))}" cy="${k10F(sy+Math.sin(a)*(42+r()*14))}" r="${k10F(3+r()*7)}" fill="${D.lo}" opacity="0.9"/>`);}}
  out.push(`<path d="${k10blob(r,sx,sy,46,r()*6,18)}" fill="${D.lo}"/>`);
  out.push(`<g opacity="0.42">${identicon(c.wallet,sx-24,sy-24,48,6,paper,paper)}</g>`);
  out.push(`<circle cx="${k10F(sx)}" cy="${k10F(sy)}" r="34" fill="none" stroke="${paper}" stroke-width="1.4" opacity="0.5"/>`);
  const nm=k10NM(c)||'KEPT';
  out.push(txt(ex+26,ey+eh-52,nm,{f:D.hi,fam:'s',w:700,s:fit(nm,240,0.6,20),op:0.9}));
  const sub=k10SUB(c);
  if(sub)out.push(txt(ex+26,ey+eh-32,sub,{f:D.hi,s:9,ls:2,op:0.5}));
  out.push(txt(ex+ew-26,ey+eh-32,'SEALED  ·  '+pad3(k10tok(c)),{f:D.lo,s:11,an:'end',w:700}));
  out.push(k10foot(c,B.hi,B.lo,452));
  return wrap(out.join(''),P.bg);}},

{id:'corr_returned_letter',name:'Returned To Sender',fam:'CORRESPONDENCE',tier:1,
 note:'it went out, it came back, and the marks it collected are the record',
 params:[{k:'hops',l:'Transit marks',t:'range',min:1,max:5,d:3},{k:'strike',l:'Struck address',t:'toggle',d:true}],
 // varies: how many offices handled it, where the crossings fell, the postmark hour
 render(p,c){const P=k10P(c);const r=k10rng(c,'rl');const out=[];
  const paper=k10surf(P,0.14),D=k10duo(paper,P),B=k10duo(P.bg,P);
  const ex=44,ey=126,ew=424,eh=260;
  out.push(`<rect x="${ex}" y="${ey}" width="${ew}" height="${eh}" fill="${paper}"/>`);
  out.push(`<rect x="${ex}" y="${ey}" width="${ew}" height="${eh}" fill="none" stroke="${D.hi}" stroke-width="1" opacity="0.3"/>`);
  out.push(`<rect x="${ex+ew-104}" y="${ey+18}" width="76" height="86" fill="${k10mix(paper,D.hi,0.14)}"/>`);
  out.push(perfRow(ex+ew-104,ey+18,9,10.5,2,paper,true));
  out.push(perfRow(ex+ew-28,ey+18,9,10.5,2,paper,true));
  out.push(`<g opacity="0.6">${bloom(k10ev(c,'stmp'),ex+ew-96,ey+30,60,D.hi,D.lo)}</g>`);
  for(let i=0;i<4;i++){const y=ey+72+i*30;const w=(i===3?150:230)-r()*40;
   out.push(`<path d="${k10script(r,ex+40,y,w,11,Math.max(3,Math.round(w/26)))}" fill="none" stroke="${D.hi}" stroke-width="1.8" stroke-linecap="round" opacity="${k10F(0.55+r()*0.3)}"/>`);}
  if(p.strike!==false){for(let i=0;i<2;i++)
   out.push(`<line x1="${k10F(ex+30+r()*10)}" y1="${k10F(ey+62+i*66+r()*10)}" x2="${k10F(ex+296+r()*20)}" y2="${k10F(ey+96+i*56+r()*10)}" stroke="${D.lo}" stroke-width="3" opacity="0.9"/>`);}
  const bx=ex+ew-192,by=ey+eh-92,rot=-8+(r()-0.5)*14;
  out.push(`<g transform="rotate(${k10F(rot)} ${bx+84} ${by+26})" opacity="0.9">`);
  out.push(`<rect x="${bx}" y="${by}" width="168" height="52" fill="none" stroke="${D.lo}" stroke-width="3"/>`);
  out.push(txt(bx+84,by+22,'RETURN TO',{f:D.lo,s:13,ls:2,an:'middle',w:700}));
  out.push(txt(bx+84,by+40,'SENDER',{f:D.lo,s:13,ls:4,an:'middle',w:700}));
  out.push('</g>');
  const hops=clamp(Math.round(Number(p.hops)||3),1,5);
  for(let i=0;i<hops;i++){const cx=ex+70+i*74+r()*16,cy=ey+eh-64+ (r()-0.5)*30;
   out.push(`<circle cx="${k10F(cx)}" cy="${k10F(cy)}" r="${k10F(22+r()*8)}" fill="none" stroke="${D.hi}" stroke-width="1.6" opacity="${k10F(0.3+r()*0.3)}"/>`);
   out.push(txt(cx,cy+4,pad3(k10tok(c)+i),{f:D.hi,s:9,an:'middle',op:0.45}));}
  out.push(txt(ex+30,ey+eh-16,'HANDLED '+hops+' TIMES  ·  '+hhmm(c),{f:D.hi,s:9,ls:2,op:0.5}));
  out.push(k10foot(c,B.hi,B.lo,452));
  return wrap(out.join(''),P.bg);}},

// ============================================================= SCRAPBOOK
{id:'scrap_taped_in',name:'Taped In',fam:'SCRAPBOOK',tier:1,
 note:'stuck down crooked at the corners, the way anyone actually does it',
 params:[{k:'strips',l:'Tape strips',t:'range',min:2,max:4,d:4},{k:'lift',l:'One corner lifting',t:'toggle',d:true}],
 // varies: the skew, the tape, which corner has come away from the page
 render(p,c){const P=k10P(c);const r=k10rng(c,'tp');const out=[];
  const page=k10surf(P,0.08),card=k10surf(P,0.2);
  const D=k10duo(card,P),G=k10duo(page,P),B=k10duo(P.bg,P);
  out.push(`<rect x="0" y="0" width="512" height="512" fill="${page}"/>`);
  for(let i=0;i<40;i++)out.push(`<circle cx="${k10F(r()*512)}" cy="${k10F(r()*440)}" r="${k10F(0.6+r()*1.4)}" fill="${G.hi}" opacity="0.06"/>`);
  const cx=112,cy=104,cw=290,ch=224,rot=(r()-0.5)*7;
  out.push(`<g transform="rotate(${k10F(rot)} ${cx+cw/2} ${cy+ch/2})">`);
  out.push(`<rect x="${cx+4}" y="${cy+6}" width="${cw}" height="${ch}" fill="${P.bg}" opacity="0.2"/>`);
  out.push(`<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" fill="${card}"/>`);
  out.push(`<g opacity="0.9">${bloom(k10ev(c,'tapein'),cx+cw/2-88,cy+18,176,D.hi,D.lo)}</g>`);
  out.push(`<line x1="${cx+56}" y1="${cy+ch-52}" x2="${cx+cw-56}" y2="${cy+ch-52}" stroke="${D.hi}" stroke-width="0.8" opacity="0.35"/>`);
  out.push(txt(cx+58,cy+ch-32,(c.date||'').toUpperCase()||'UNDATED',{f:D.hi,s:9,ls:2,op:0.6}));
  out.push(txt(cx+cw-58,cy+ch-32,'NO '+pad3(k10tok(c)),{f:D.lo,s:13,w:700,an:'end',ls:1.4}));
  if(p.lift!==false){const q=k10tok(c)%4;const lx=cx+(q%2?cw-46:0),ly=cy+(q>1?ch-46:0);
   out.push(`<path d="M${k10F(lx)} ${k10F(ly)}l46 0l-46 46Z" fill="${page}" opacity="0.9"/>`);}
  out.push('</g>');
  const ST=clamp(Math.round(Number(p.strips)||4),2,4);
  const at=[[cx-16,cy-16,-45],[cx+cw-46,cy-16,45],[cx-16,cy+ch-46,45],[cx+cw-46,cy+ch-46,-45]];
  for(let i=0;i<ST;i++)out.push(k10tape(at[i][0],at[i][1],62,24,at[i][2]+(r()-0.5)*10,G.hi));
  const nm=(k10NM(c)||'KEPT').slice(0,26);
  out.push(txt(112,398,nm,{f:G.hi,fam:'s',w:700,s:fit(nm,270,0.6,24)}));
  const sub=k10SUB(c);
  if(sub)out.push(txt(112,422,sub,{f:G.hi,s:9,ls:2.4,op:0.55}));
  out.push(txt(482,422,'PAGE '+pad3(k10tok(c)),{f:G.lo,s:11,an:'end',w:700}));
  out.push(`<line x1="112" y1="440" x2="482" y2="440" stroke="${G.hi}" stroke-width="0.8" opacity="0.25"/>`);
  return wrap(out.join(''),page);}},

{id:'scrap_photo_corners',name:'Photo Corners',fam:'SCRAPBOOK',tier:2,
 note:'no photo: the corners hold a generated tone field, and still hold it',
 params:[{k:'grid',l:'Tone grid',t:'range',min:14,max:34,d:24},{k:'caption',l:'Pencil caption',t:'toggle',d:true}],
 // varies: the tone field is seeded per token, and the corners wear differently
 render(p,c){const P=k10P(c);const r=k10rng(c,'ph');const L=lumFn(c);const out=[];
  const page=k10surf(P,0.09),D=k10duo(page,P),B=k10duo(P.bg,P);
  out.push(`<rect x="0" y="0" width="512" height="512" fill="${page}"/>`);
  const ix=98,iy=76,iw=316,ih=252;
  out.push(`<rect x="${ix-6}" y="${iy-6}" width="${iw+12}" height="${ih+12}" fill="${P.bg}" opacity="0.16"/>`);
  const N=clamp(Math.round(Number(p.grid)||24),14,34);
  const cw=iw/N,chh=ih/Math.round(N*ih/iw);
  const rowsN=Math.round(N*ih/iw);
  for(let j=0;j<rowsN;j++)for(let i=0;i<N;i++){
   const v=clamp(L((i+0.5)/N,(j+0.5)/rowsN),0,1);
   out.push(`<rect x="${k10F(ix+i*cw)}" y="${k10F(iy+j*chh)}" width="${k10F(cw+0.6)}" height="${k10F(chh+0.6)}" fill="${k10mix(P.bg,D.hi,k10F(0.08+v*0.86))}"/>`);}
  out.push(`<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="none" stroke="${D.hi}" stroke-width="1" opacity="0.25"/>`);
  const cor=[[ix,iy,0],[ix+iw,iy,90],[ix+iw,iy+ih,180],[ix,iy+ih,270]];
  cor.forEach((q,i)=>{const worn=i===k10tok(c)%4;
   out.push(`<g transform="rotate(${q[2]} ${q[0]} ${q[1]})" opacity="${worn?0.55:0.95}">`);
   out.push(`<path d="M${q[0]} ${q[1]}l44 0l-44 44Z" fill="${k10mix(P.bg,D.hi,0.14)}"/>`);
   out.push(`<path d="M${q[0]} ${q[1]}l44 0l-44 44Z" fill="none" stroke="${D.hi}" stroke-width="0.8" opacity="0.4"/>`);
   out.push('</g>');});
  if(p.caption!==false){const nm=(k10NM(c)||'KEPT');
   out.push(`<path d="${k10script(r,ix+6,iy+ih+42,150+r()*90,11,8)}" fill="none" stroke="${D.hi}" stroke-width="1.7" stroke-linecap="round" opacity="0.6"/>`);
   out.push(txt(ix+6,iy+ih+74,nm.slice(0,24),{f:D.hi,fam:'s',w:700,s:fit(nm.slice(0,24),250,0.6,19)}));
   const sub=k10SUB(c);
   if(sub)out.push(txt(ix+6,iy+ih+94,sub,{f:D.hi,s:9,ls:2,op:0.5}));
   out.push(txt(ix+iw,iy+ih+94,'NO '+pad3(k10tok(c)),{f:D.lo,s:11,an:'end',w:700}));}
  out.push(k10foot(c,D.hi,D.lo,474));
  return wrap(out.join(''),page);}},

{id:'scrap_margin_note',name:'Note In The Margin',fam:'SCRAPBOOK',tier:1,
 note:'somebody read this and had something to say about one line of it',
 params:[{k:'bracket',l:'Bracket',t:'toggle',d:true},{k:'lines',l:'Body lines',t:'range',min:10,max:22,d:16}],
 // varies: which line got marked, what got written beside it, the underline
 render(p,c){const P=k10P(c);const r=k10rng(c,'mn');const out=[];
  const page=k10surf(P,0.12),D=k10duo(page,P),B=k10duo(P.bg,P);
  out.push(`<rect x="40" y="34" width="432" height="404" fill="${page}"/>`);
  const NL=clamp(Math.round(Number(p.lines)||16),10,22);
  const mark=k10tok(c)%NL;
  const colw=250,x0=66;
  for(let i=0;i<NL;i++){const y=54+i*Math.min(20,364/NL);
   const w=colw-(i===NL-1?90:0)-r()*26;
   out.push(`<rect x="${x0}" y="${k10F(y)}" width="${k10F(w)}" height="4.6" rx="2" fill="${D.hi}" opacity="${i===mark?0.75:0.34}"/>`);
   if(i===mark)out.push(`<line x1="${x0}" y1="${k10F(y+9)}" x2="${k10F(x0+w)}" y2="${k10F(y+9)}" stroke="${D.lo}" stroke-width="2"/>`);}
  const my=54+mark*Math.min(20,364/NL);
  if(p.bracket!==false)out.push(`<path d="M${x0+colw+22} ${k10F(my-8)}q-10 ${k10F(11)} 0 ${k10F(22)}" fill="none" stroke="${D.lo}" stroke-width="2.4"/>`);
  const ax=x0+colw+40;
  for(let i=0;i<3;i++){const w=110-i*14-r()*24;
   out.push(`<path d="${k10script(r,ax,k10F(my+2+i*20),w,9,6)}" fill="none" stroke="${D.lo}" stroke-width="1.7" stroke-linecap="round" opacity="${k10F(0.85-i*0.15)}"/>`);}
  out.push(`<path d="M${k10F(ax-6)} ${k10F(my+4)}l-14 -4l14 -5" fill="none" stroke="${D.lo}" stroke-width="1.6"/>`);
  out.push(txt(66,420,'LINE '+pad3(mark+1)+'  ·  READER '+pad3(k10tok(c)),{f:D.hi,s:9,ls:2.4,op:0.55}));
  out.push(k10foot(c,B.hi,B.lo,472));
  return wrap(out.join(''),P.bg);}},

{id:'scrap_layered',name:'Layered Ephemera',fam:'SCRAPBOOK',tier:1,
 note:'four bits of rubbish glued down in the order they came out of a pocket',
 params:[{k:'pieces',l:'Pieces',t:'range',min:3,max:6,d:5},{k:'thread',l:'Thread',t:'toggle',d:true}],
 // varies: which pieces, the order they were laid, which one is theirs
 render(p,c){const P=k10P(c);const r=k10rng(c,'ly');const out=[];
  const page=k10surf(P,0.08),D=k10duo(page,P),B=k10duo(P.bg,P);
  out.push(`<rect x="0" y="0" width="512" height="512" fill="${page}"/>`);
  const N=clamp(Math.round(Number(p.pieces)||5),3,6);
  const mine=k10tok(c)%N;
  const items=[];
  for(let i=0;i<N;i++)items.push({z:i===mine?9:r(),i:i,x:74+r()*250,y:74+r()*164,w:82+r()*76,h:54+r()*58,rot:(r()-0.5)*34,kind:(k10tok(c)+i*5)%4});
  items.sort((a,b)=>a.z-b.z);
  for(const it of items){const f=it.i===mine?D.lo:k10mix(page,D.hi,0.18+it.z*0.2);
   out.push(`<g transform="rotate(${k10F(it.rot)} ${k10I(it.x+it.w/2)} ${k10I(it.y+it.h/2)})">`);
   out.push(`<rect x="${k10F(it.x+3)}" y="${k10F(it.y+4)}" width="${k10F(it.w)}" height="${k10F(it.h)}" fill="${P.bg}" opacity="0.16"/>`);
   if(it.kind===0){out.push(`<rect x="${k10F(it.x)}" y="${k10F(it.y)}" width="${k10F(it.w)}" height="${k10F(it.h)}" fill="${f}"/>`);
    out.push(perfRow(it.x+it.w*0.72,it.y+8,6,Math.max(6,(it.h-16)/5),2.4,page,true));}
   else if(it.kind===1){out.push(`<path d="${tornPath(it.x,it.y,it.w,r,5,10)}L${k10F(it.x+it.w)} ${k10F(it.y+it.h)}L${k10F(it.x)} ${k10F(it.y+it.h)}Z" fill="${f}"/>`);}
   else if(it.kind===2){out.push(`<rect x="${k10F(it.x)}" y="${k10F(it.y)}" width="${k10F(it.w)}" height="${k10F(it.h)}" rx="8" fill="${f}"/>`);
    for(let k=0;k<3;k++)out.push(`<line x1="${k10F(it.x+10)}" y1="${k10F(it.y+16+k*14)}" x2="${k10F(it.x+it.w-14)}" y2="${k10F(it.y+16+k*14)}" stroke="${page}" stroke-width="2" opacity="0.5"/>`);}
   else {out.push(`<ellipse cx="${k10F(it.x+it.w/2)}" cy="${k10F(it.y+it.h/2)}" rx="${k10F(it.w/2)}" ry="${k10F(it.h/2)}" fill="${f}"/>`);}
   if(it.i===mine)out.push(txt(it.x+it.w/2,it.y+it.h/2+5,pad3(k10tok(c)),{f:page,s:15,w:700,an:'middle'}));
   out.push('</g>');}
  if(p.thread!==false){let d='M70 350';for(let i=1;i<=9;i++)d+='Q'+k10F(70+i*44-22)+' '+k10F(350+Math.sin(i*1.4+r())*26)+' '+k10F(70+i*44)+' '+k10F(350+Math.sin(i*0.9)*14);
   out.push(`<path d="${d}" fill="none" stroke="${D.lo}" stroke-width="1.6" opacity="0.7"/>`);}
  out.push(txt(30,404,N+' PIECES  ·  ONE IS YOURS',{f:D.hi,s:9,ls:2.4,op:0.5}));
  out.push(k10foot(c,D.hi,D.lo,462));
  return wrap(out.join(''),page);}},

{id:'scrap_missing_piece',name:'Where It Was',fam:'SCRAPBOOK',tier:1,
 note:'the page after the thing has been taken out of it',
 params:[{k:'residue',l:'Glue residue',t:'toggle',d:true},{k:'fade',l:'Fade',t:'range',min:0,max:10,d:6}],
 // varies: the shape of the gap, the caption that still describes it, the residue
 render(p,c){const P=k10P(c);const r=k10rng(c,'ms');const out=[];
  const page=k10surf(P,0.1),D=k10duo(page,P),B=k10duo(P.bg,P);
  const fade=clamp(Number(p.fade)||0,0,10)/10;
  out.push(`<rect x="0" y="0" width="512" height="512" fill="${page}"/>`);
  out.push(`<rect x="0" y="0" width="512" height="512" fill="${P.bg}" opacity="${k10F(fade*0.12)}"/>`);
  const gw=200+(k10tok(c)%7)*18,gh=150+(k10tok(c)%5)*16;
  const gx=256-gw/2+(r()-0.5)*60,gy=150+(r()-0.5)*44;
  out.push(`<rect x="${k10F(gx)}" y="${k10F(gy)}" width="${k10F(gw)}" height="${k10F(gh)}" fill="${page}"/>`);
  out.push(`<rect x="${k10F(gx)}" y="${k10F(gy)}" width="${k10F(gw)}" height="${k10F(gh)}" fill="${D.hi}" opacity="${k10F(0.03+fade*0.05)}"/>`);
  const cor=[[gx,gy,0],[gx+gw,gy,90],[gx+gw,gy+gh,180],[gx,gy+gh,270]];
  for(const q of cor){out.push(`<g transform="rotate(${q[2]} ${k10F(q[0])} ${k10F(q[1])})" opacity="0.5">`);
   out.push(`<path d="M${k10F(q[0])} ${k10F(q[1])}l38 0l-38 38Z" fill="none" stroke="${D.hi}" stroke-width="1.4" stroke-dasharray="3 3"/>`);
   out.push('</g>');}
  if(p.residue!==false){for(let i=0;i<14;i++){const on=r();
   const x=gx+ (on<0.5? r()*gw : (r()<0.5?0:gw)) , y=gy+(on<0.5?(r()<0.5?0:gh):r()*gh);
   out.push(`<path d="${k10blob(r,x,y,3+r()*8,r()*6,10)}" fill="${D.hi}" opacity="${k10F(0.08+r()*0.14)}"/>`);}}
  out.push(`<path d="${k10script(r,gx,gy+gh+34,170+r()*70,11,9)}" fill="none" stroke="${D.hi}" stroke-width="1.8" stroke-linecap="round" opacity="0.55"/>`);
  const nm=k10NM(c)||'KEPT';
  out.push(txt(gx,gy+gh+70,nm.slice(0,24),{f:D.hi,fam:'s',w:700,s:fit(nm.slice(0,24),240,0.6,19),op:0.85}));
  out.push(txt(gx,gy+gh+90,'TAKEN OUT  ·  NOT PUT BACK',{f:D.hi,s:9,ls:2,op:0.45}));
  const sub=k10SUB(c);
  if(sub)out.push(txt(30,488,sub,{f:D.hi,s:9,ls:2.4,op:0.5}));
  out.push(txt(482,488,'NO '+pad3(k10tok(c)),{f:D.lo,s:11,an:'end',w:700}));
  return wrap(out.join(''),page);}},

{id:'scrap_pocket_of_scraps',name:'Pocket Of Scraps',fam:'SCRAPBOOK',tier:1,
 note:'a paper pocket glued to the page, filling up as the run fills',
 params:[{k:'slips',l:'Slips',t:'range',min:2,max:11,d:7},{k:'ruled',l:'Ruled page',t:'toggle',d:true}],
 // varies: how many slips are in the pocket, and which one is standing proudest
 render(p,c){const P=k10P(c);const r=k10rng(c,'pk');const out=[];
  const page=k10surf(P,0.09),D=k10duo(page,P);
  out.push(`<rect x="0" y="0" width="512" height="512" fill="${page}"/>`);
  if(p.ruled!==false)for(let i=0;i<9;i++)out.push(`<line x1="52" y1="${60+i*22}" x2="460" y2="${60+i*22}" stroke="${D.hi}" stroke-width="0.6" opacity="0.12"/>`);
  const cap=clamp(Math.round(Number(p.slips)||7),2,11);
  const N=clamp(Math.round(k10ratio(c)*cap)+1,1,cap);
  const px=86,py=286,pw=340,ph=132;
  const mine=k10tok(c)%N;
  for(let i=0;i<N;i++){const t=N===1?0.5:i/(N-1);
   const sx=px+22+t*(pw-118)+(r()-0.5)*10;
   const up=(i===mine?96:44+r()*44);
   const w=64+r()*26,rot=(r()-0.5)*16;
   const f=i===mine?D.lo:k10mix(page,D.hi,0.22+r()*0.2);
   out.push(`<g transform="rotate(${k10F(rot)} ${k10F(sx+w/2)} ${k10F(py+20)})">`);
   out.push(`<rect x="${k10F(sx)}" y="${k10F(py-up)}" width="${k10F(w)}" height="${k10F(up+40)}" fill="${f}"/>`);
   if(i===mine)out.push(txt(sx+w/2,py-up+24,pad3(k10tok(c)),{f:page,s:13,w:700,an:'middle'}));
   else for(let k=0;k<2;k++)out.push(`<line x1="${k10F(sx+8)}" y1="${k10F(py-up+16+k*12)}" x2="${k10F(sx+w-8)}" y2="${k10F(py-up+16+k*12)}" stroke="${page}" stroke-width="1.6" opacity="0.45"/>`);
   out.push('</g>');}
  out.push(`<path d="M${px} ${py}L${px+pw} ${py}L${px+pw-16} ${py+ph}L${px+16} ${py+ph}Z" fill="${k10mix(page,D.hi,0.16)}"/>`);
  out.push(`<path d="M${px} ${py}L${px+pw} ${py}L${px+pw-16} ${py+ph}L${px+16} ${py+ph}Z" fill="none" stroke="${D.hi}" stroke-width="1" opacity="0.4"/>`);
  out.push(txt(256,py+ph-38,'SCRAPS',{f:D.hi,s:12,ls:8,an:'middle',op:0.6}));
  out.push(txt(256,py+ph-16,N+' IN  ·  ROOM FOR '+cap,{f:D.hi,s:9,ls:2,an:'middle',op:0.45}));
  out.push(k10tape(px-14,py-10,60,22,-42,D.hi));
  out.push(k10tape(px+pw-46,py-10,60,22,42,D.hi));
  out.push(k10foot(c,D.hi,D.lo,470));
  return wrap(out.join(''),page);}},

{id:'scrap_album_spread',name:'Album Spread',fam:'SCRAPBOOK',tier:1,
 note:'two pages open at the gutter, one item on them circled in pencil',
 params:[{k:'items',l:'Items',t:'range',min:4,max:9,d:6},{k:'circle',l:'Pencil circle',t:'toggle',d:true}],
 // varies: what is on the pages and which one somebody went back and circled
 render(p,c){const P=k10P(c);const r=k10rng(c,'as');const out=[];
  const page=k10surf(P,0.11),D=k10duo(page,P);
  out.push(`<rect x="18" y="46" width="476" height="380" fill="${page}"/>`);
  const gid=uid(c,'k10gt');
  out.push(`<defs>${linGrad(gid,[[0,P.bg,0],[0.5,P.bg,0.34],[1,P.bg,0]],0,0,1,0)}</defs>`);
  out.push(`<rect x="228" y="46" width="56" height="380" fill="url(#${gid})"/>`);
  const N=clamp(Math.round(Number(p.items)||6),4,9);
  const mine=k10tok(c)%N;
  let target=null;
  for(let i=0;i<N;i++){const leftSide=i%2===0;
   const bx=(leftSide?42:266)+r()*40,by=68+Math.floor(i/2)*112+r()*16;
   const w=140+r()*46,h=74+r()*24,rot=(r()-0.5)*9;
   const f=k10mix(page,D.hi,0.16+r()*0.2);
   out.push(`<g transform="rotate(${k10F(rot)} ${k10F(bx+w/2)} ${k10F(by+h/2)})">`);
   out.push(`<rect x="${k10F(bx)}" y="${k10F(by)}" width="${k10F(w)}" height="${k10F(h)}" fill="${f}"/>`);
   if(i===mine){out.push(`<g opacity="0.95">${bloom(k10ev(c,'alb'+i),bx+w/2-30,by+8,60,D.lo,D.hi)}</g>`);target=[bx+w/2,by+h/2,w,h];}
   else out.push(`<g opacity="0.5">${bloom(k10ev(c,'alb'+i),bx+w/2-26,by+12,52,D.hi,D.hi)}</g>`);
   out.push('</g>');
   out.push(k10tape(bx-8,by-8,40,16,-40+r()*12,D.hi));}
  if(p.circle!==false&&target){const rx=target[2]*0.72,ry=target[3]*0.84;
   let d='';for(let i=0;i<=40;i++){const a=(i/40)*Math.PI*2*1.08;
    d+=(i?'L':'M')+k10F(target[0]+Math.cos(a)*rx*(1+(r()-0.5)*0.05))+' '+k10F(target[1]+Math.sin(a)*ry*(1+(r()-0.5)*0.05));}
   out.push(`<path d="${d}" fill="none" stroke="${D.lo}" stroke-width="2.4" opacity="0.9"/>`);
   out.push(txt(target[0],target[1]+ry+22,'THIS ONE  ·  '+pad3(k10tok(c)),{f:D.lo,s:10,ls:2,an:'middle',w:700}));}
  out.push(k10foot(c,k10duo(P.bg,P).hi,k10duo(P.bg,P).lo,462));
  return wrap(out.join(''),P.bg);}},

// ================================================================ SHRINE
{id:'shrine_offering_left',name:'What You Left',fam:'SHRINE',tier:1,
 note:'a ledge with what other people left on it, and yours at the front',
 params:[{k:'depth',l:'Ledge depth',t:'range',min:40,max:110,d:76},{k:'crowd',l:'Others shown',t:'range',min:6,max:34,d:22}],
 // varies: what they left, where it sits, and how many were there before them
 render(p,c){const P=k10P(c);const r=k10rng(c,'of');const out=[];
  const B=k10duo(P.bg,P);const day=daylight(hourOf(c));
  const dep=clamp(Math.round(Number(p.depth)||76),40,110);
  const ly=286;
  out.push(`<rect x="0" y="0" width="512" height="${ly}" fill="${k10mix(P.bg,B.hi,day.isNight?0.03:0.07)}"/>`);
  out.push(`<path d="M18 ${ly}L494 ${ly}L512 ${ly+dep}L0 ${ly+dep}Z" fill="${k10mix(P.bg,B.hi,0.19)}"/>`);
  out.push(`<rect x="0" y="${ly+dep}" width="512" height="${512-ly-dep}" fill="${k10mix(P.bg,B.hi,0.1)}"/>`);
  out.push(`<line x1="18" y1="${ly}" x2="494" y2="${ly}" stroke="${B.hi}" stroke-width="1.4" opacity="0.4"/>`);
  const N=clamp(Math.round(Number(p.crowd)||22),6,34);
  const others=clamp(Math.round(k10ratio(c)*N),1,N);
  const er=k10ev(c,'offer');
  for(let i=0;i<others;i++){const t=er();
   const y=ly+10+er()*(dep*0.5);
   const x=32+t*448;const sz=16+er()*20;const kind=Math.floor(er()*4);
   const f=k10mix(P.bg,B.hi,0.4+er()*0.28);
   out.push(`<ellipse cx="${k10F(x)}" cy="${k10F(y+3)}" rx="${k10F(sz*0.7)}" ry="${k10F(sz*0.2)}" fill="${P.bg}" opacity="0.3"/>`);
   if(kind===0)out.push(`<circle cx="${k10F(x)}" cy="${k10F(y-sz/2)}" r="${k10F(sz/2)}" fill="${f}"/>`);
   else if(kind===1)out.push(`<rect x="${k10F(x-sz/2)}" y="${k10F(y-sz)}" width="${k10F(sz)}" height="${k10F(sz)}" fill="${f}" transform="rotate(${k10F((er()-0.5)*40)} ${k10F(x)} ${k10F(y)})"/>`);
   else if(kind===2)out.push(`<path d="M${k10F(x-sz*0.6)} ${k10F(y)}l${k10F(sz*0.6)} ${k10F(-sz*1.4)}l${k10F(sz*0.6)} ${k10F(sz*1.4)}Z" fill="${f}"/>`);
   else out.push(`<ellipse cx="${k10F(x)}" cy="${k10F(y-sz*0.42)}" rx="${k10F(sz*0.74)}" ry="${k10F(sz*0.42)}" fill="${f}"/>`);}
  const mx=130+(hashStr(String(c.wallet||'0x0'))%252);
  const my=ly+dep-14;
  out.push(`<ellipse cx="${k10F(mx)}" cy="${k10F(my+5)}" rx="40" ry="9" fill="${P.bg}" opacity="0.45"/>`);
  const kind=k10tok(c)%4;
  if(kind===0){out.push(`<path d="${k10blob(r,mx,my-26,32,r()*6,16)}" fill="${B.lo}"/>`);}
  else if(kind===1){out.push(`<rect x="${k10F(mx-32)}" y="${k10F(my-52)}" width="64" height="50" fill="${B.lo}"/>`);
   out.push(`<line x1="${k10F(mx-32)}" y1="${k10F(my-27)}" x2="${k10F(mx+32)}" y2="${k10F(my-27)}" stroke="${P.bg}" stroke-width="3" opacity="0.5"/>`);}
  else if(kind===2){out.push(`<circle cx="${k10F(mx)}" cy="${k10F(my-30)}" r="28" fill="none" stroke="${B.lo}" stroke-width="9"/>`);}
  else {out.push(`<path d="M${k10F(mx-30)} ${k10F(my)}l30 -62l30 62Z" fill="${B.lo}"/>`);}
  out.push(txt(mx,my+30,'YOURS',{f:B.lo,s:11,ls:4,an:'middle',w:700}));
  out.push(txt(30,ly-26,others+' LEFT SOMETHING BEFORE YOU',{f:B.hi,s:10,ls:2.4,op:0.55}));
  out.push(k10plate(0,436,512,76,P.bg,0.86));
  out.push(k10foot(c,B.hi,B.lo,470));
  return wrap(out.join(''),P.bg);}},

{id:'shrine_candle_wall',name:'Candle Wall',fam:'SHRINE',tier:3,
 note:'flames flicker in SMIL; the still is finished, and yours is lit only if the run had reached you',
 params:[{k:'cols',l:'Columns',t:'range',min:5,max:11,d:9},{k:'rows',l:'Rows',t:'range',min:3,max:6,d:5}],
 // varies: which glass is theirs, whether it is lit, and how much of the rack has been lit
 render(p,c){const P=k10P(c);const out=[];
  const B=k10duo(P.bg,P);const day=daylight(hourOf(c));
  const CO=clamp(Math.round(Number(p.cols)||9),5,11),RO=clamp(Math.round(Number(p.rows)||5),3,6);
  const N=CO*RO;
  const lit=clamp(Math.round(k10ratio(c)*N),0,N);
  const mine=(k10tok(c)-1)%N;
  const mineLit=k10tok(c)<=k10cl(c);
  const gw=Math.floor(392/CO),gh=Math.floor(268/RO);
  const x0=256-(CO*gw)/2,y0=96;
  const glow=k10mix(P.ac,'#ffffff',0.25);
  const gid=uid(c,'k10cg');
  out.push(`<defs>${radGrad(gid,[[0,glow,day.isNight?0.34:0.2],[1,glow,0]],0.5,0.5,0.5)}</defs>`);
  out.push(`<rect x="${x0-18}" y="${y0-18}" width="${CO*gw+36}" height="${RO*gh+36}" fill="${k10mix(P.bg,B.hi,0.09)}"/>`);
  for(let i=0;i<N;i++){const cx=x0+(i%CO)*gw+gw/2,cy=y0+Math.floor(i/CO)*gh+gh-8;
   const on=i<lit||(i===mine&&mineLit);
   const gwid=Math.min(gw-8,26),ghh=Math.min(gh-12,40);
   if(on)out.push(`<circle cx="${k10F(cx)}" cy="${k10F(cy-ghh-6)}" r="${k10F(ghh*0.72)}" fill="url(#${gid})"/>`);
   out.push(`<rect x="${k10F(cx-gwid/2)}" y="${k10F(cy-ghh)}" width="${k10F(gwid)}" height="${k10F(ghh)}" rx="3" fill="${on?k10mix(P.bg,P.ac,0.34):k10mix(P.bg,B.hi,0.14)}"/>`);
   out.push(`<rect x="${k10F(cx-gwid/2)}" y="${k10F(cy-ghh)}" width="${k10F(gwid)}" height="${k10F(ghh)}" rx="3" fill="none" stroke="${B.hi}" stroke-width="0.8" opacity="0.3"/>`);
   if(on){const dur=(2.2+((i*7)%9)*0.22).toFixed(2);
    out.push(`<ellipse cx="${k10F(cx)}" cy="${k10F(cy-ghh-6)}" rx="3.4" ry="7" fill="${glow}"><animate attributeName="ry" values="7;5.2;7.6;7" dur="${dur}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0.72;1" dur="${dur}s" repeatCount="indefinite"/></ellipse>`);}
   if(i===mine){out.push(`<rect x="${k10F(cx-gwid/2-4)}" y="${k10F(cy-ghh-4)}" width="${k10F(gwid+8)}" height="${k10F(ghh+8)}" rx="4" fill="none" stroke="${B.lo}" stroke-width="2"/>`);
    out.push(txt(cx,cy+13,pad3(k10tok(c)),{f:B.lo,s:9,an:'middle',w:700}));}}
  const litShown=lit+((mineLit&&mine>=lit)?1:0);
  out.push(txt(30,408,litShown+' LIT OF '+N+'  ·  YOURS IS '+(mineLit?'LIT':'NOT LIT YET'),{f:B.hi,s:10,ls:2.4,op:0.6}));
  out.push(txt(482,408,hhmm(c),{f:B.lo,s:11,an:'end',w:700}));
  out.push(k10foot(c,B.hi,B.lo,458));
  return wrap(out.join(''),P.bg);}},

{id:'shrine_stones_ledge',name:'Stones On The Ledge',fam:'SHRINE',tier:1,
 note:'one stone per visitor, laid flat on the slab, yours the last one placed',
 params:[{k:'cap',l:'Stones shown',t:'range',min:10,max:60,d:40},{k:'slab',l:'Slab',t:'toggle',d:true}],
 // varies: their stone's shape and where on the slab it went down
 render(p,c){const P=k10P(c);const r=k10rng(c,'st');const out=[];
  const B=k10duo(P.bg,P);const day=daylight(hourOf(c));
  const cap=clamp(Math.round(Number(p.cap)||40),10,60);
  const n=clamp(Math.round(k10ratio(c)*cap),1,cap);
  if(p.slab!==false){out.push(`<path d="M96 214L416 214L468 396L44 396Z" fill="${k10mix(P.bg,B.hi,0.17)}"/>`);
   out.push(`<path d="M96 214L416 214L468 396L44 396Z" fill="none" stroke="${B.hi}" stroke-width="1" opacity="0.3"/>`);
   out.push(`<rect x="44" y="396" width="424" height="26" fill="${k10mix(P.bg,B.hi,0.1)}"/>`);}
  const er=k10ev(c,'stone');
  for(let i=0;i<n;i++){const t=er(),u=er();
   const y=224+u*158;const spread=110+ (y-224)/158*104;
   const x=256+(t-0.5)*2*spread;
   const rad=6+er()*9;
   out.push(`<path d="${k10blob(er,x,y,rad,er()*6,12)}" fill="${k10mix(P.bg,B.hi,0.34+er()*0.26)}"/>`);}
  const mx=256+((hashStr(String(c.wallet||'0x0')+String(c.token))%2000)/1000-1)*150;
  const my=352+(k10tok(c)%5)*7;
  out.push(`<ellipse cx="${k10F(mx+6)}" cy="${k10F(my+9)}" rx="20" ry="6" fill="${P.bg}" opacity="${k10F(0.3+0.2*(1-day.height))}"/>`);
  out.push(`<path d="${k10blob(r,mx,my,19,r()*6,16)}" fill="${B.lo}"/>`);
  out.push(`<line x1="${k10F(mx)}" y1="${k10F(my-24)}" x2="${k10F(mx)}" y2="${k10F(my-40)}" stroke="${B.lo}" stroke-width="1.4" opacity="0.8"/>`);
  out.push(txt(mx,my-48,pad3(k10tok(c)),{f:B.lo,s:11,an:'middle',w:700}));
  out.push(txt(30,178,n+' STONES ON IT WHEN YOU GOT THERE',{f:B.hi,s:10,ls:2.2,op:0.55}));
  out.push(k10foot(c,B.hi,B.lo,462));
  return wrap(out.join(''),P.bg);}},

{id:'shrine_tied_wishes',name:'Tied On',fam:'SHRINE',tier:3,
 note:'the strips sway in SMIL; the still is a rail of knots and one of them is yours',
 params:[{k:'strips',l:'Strips',t:'range',min:8,max:26,d:18},{k:'sway',l:'Sway',t:'toggle',d:true}],
 // varies: their strip's position, length and knot, against everyone else's
 render(p,c){const P=k10P(c);const r=k10rng(c,'tw');const out=[];
  const B=k10duo(P.bg,P);
  const N=clamp(Math.round(Number(p.strips)||18),8,26);
  const mine=(k10tok(c)-1)%N;
  const railY=136;
  out.push(`<rect x="16" y="${railY-6}" width="480" height="12" rx="6" fill="${k10mix(P.bg,B.hi,0.32)}"/>`);
  out.push(`<circle cx="16" cy="${railY}" r="10" fill="${k10mix(P.bg,B.hi,0.22)}"/><circle cx="496" cy="${railY}" r="10" fill="${k10mix(P.bg,B.hi,0.22)}"/>`);
  const er=k10ev(c,'wish');
  for(let i=0;i<N;i++){const x=28+(i+0.5)*(456/N);
   const isMine=i===mine;
   const len=isMine?(150+(k10tok(c)%7)*12):(72+er()*104);
   const w=isMine?15:(8+er()*7);
   const f=isMine?B.lo:k10mix(P.bg,B.hi,0.28+er()*0.34);
   const dur=(3.4+((i*5)%11)*0.3).toFixed(2);
   const ang=(isMine?6:3+er()*4).toFixed(1);
   out.push(`<g transform="translate(${k10F(x)} ${railY})">`);
   if(p.sway!==false)out.push(`<animateTransform attributeName="transform" type="rotate" values="-${ang};${ang};-${ang}" dur="${dur}s" repeatCount="indefinite" additive="sum"/>`);
   out.push(`<path d="M-6 0q6 -9 12 0q3 8 -3 12q-6 4 -9 -1Z" fill="${f}"/>`);
   out.push(`<path d="M${k10F(-w/2)} 10L${k10F(w/2)} 10L${k10F(w/2+ (er()-0.5)*6)} ${k10F(len)}L${k10F(-w/2+(er()-0.5)*6)} ${k10F(len)}Z" fill="${f}" opacity="${isMine?1:0.85}"/>`);
   for(let k=0;k<3;k++)out.push(`<line x1="${k10F(-w/2)}" y1="${k10F(len-4-k*3)}" x2="${k10F(w/2)}" y2="${k10F(len-4-k*3)}" stroke="${P.bg}" stroke-width="0.8" opacity="0.3"/>`);
   out.push('</g>');
   if(isMine)out.push(txt(x,railY+len+26,pad3(k10tok(c)),{f:B.lo,s:12,an:'middle',w:700}));}
  out.push(txt(30,414,N+' TIED ON  ·  YOURS IS THE LONG ONE',{f:B.hi,s:10,ls:2.4,op:0.55}));
  out.push(k10foot(c,B.hi,B.lo,462));
  return wrap(out.join(''),P.bg);}},

{id:'shrine_memorial_wall',name:'Wall Of Names',fam:'SHRINE',tier:1,
 note:'panel, row and line, which is how you find one name on a wall of them',
 params:[{k:'panels',l:'Panels',t:'range',min:2,max:5,d:3},{k:'reflect',l:'Reflection',t:'toggle',d:true}],
 // varies: the panel, row and line their name is cut into
 render(p,c){const P=k10P(c);const out=[];
  const B=k10duo(P.bg,P);
  const wall=k10mix(P.bg,B.hi,0.13);
  const PN=clamp(Math.round(Number(p.panels)||3),2,5);
  const px=40,py=54,pw=432,ph=316;
  out.push(`<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="${wall}"/>`);
  const cw=pw/PN;
  const rowsN=13,linesPer=3;
  const total=PN*rowsN*linesPer;
  const idx=(k10tok(c)-1)%total;
  const myPanel=Math.floor(idx/(rowsN*linesPer));
  const myRow=Math.floor((idx%(rowsN*linesPer))/linesPer);
  const myLine=idx%linesPer;
  const er=k10ev(c,'wall');
  for(let q=0;q<PN;q++){
   out.push(`<line x1="${k10F(px+q*cw)}" y1="${py}" x2="${k10F(px+q*cw)}" y2="${py+ph}" stroke="${P.bg}" stroke-width="2" opacity="0.5"/>`);
   for(let rr=0;rr<rowsN;rr++)for(let l=0;l<linesPer;l++){
    const x=px+q*cw+12+l*((cw-24)/linesPer);
    const y=py+18+rr*((ph-30)/rowsN);
    const w=((cw-24)/linesPer)-10-er()*12;
    const isMine=q===myPanel&&rr===myRow&&l===myLine;
    out.push(`<rect x="${k10F(x)}" y="${k10F(y)}" width="${k10F(w)}" height="3.4" rx="1.6" fill="${isMine?B.lo:B.hi}" opacity="${isMine?1:k10F(0.16+er()*0.2)}"/>`);
    if(isMine){out.push(`<rect x="${k10F(x-5)}" y="${k10F(y-7)}" width="${k10F(w+10)}" height="17" fill="none" stroke="${B.lo}" stroke-width="1.4" opacity="0.85"/>`);}}}
  if(p.reflect!==false){const gid=uid(c,'k10rf');
   out.push(`<defs>${linGrad(gid,[[0,'#ffffff',0.13],[0.5,'#ffffff',0.02],[1,'#ffffff',0]],0,0,1,1)}</defs>`);
   out.push(`<path d="M${px} ${py+ph}L${px+150} ${py}L${px+250} ${py}L${px+100} ${py+ph}Z" fill="url(#${gid})"/>`);}
  out.push(txt(40,402,'PANEL '+(myPanel+1)+'  ·  ROW '+(myRow+1)+'  ·  LINE '+(myLine+1),{f:B.lo,s:12,ls:2.4,w:700}));
  out.push(txt(472,402,total+' CUT INTO IT',{f:B.hi,s:9,ls:2,an:'end',op:0.5}));
  out.push(k10foot(c,B.hi,B.lo,458));
  return wrap(out.join(''),P.bg);}},

{id:'shrine_flowers_spot',name:'Flowers At The Spot',fam:'SHRINE',tier:1,
 note:'the earlier bunches have gone over, yours has not yet',
 params:[{k:'bunches',l:'Bunches',t:'range',min:3,max:11,d:7},{k:'post',l:'Post',t:'toggle',d:true}],
 // varies: their bunch, its place along the rail, and how far the older ones have wilted
 render(p,c){const P=k10P(c);const r=k10rng(c,'fl');const out=[];
  const B=k10duo(P.bg,P);
  out.push(`<rect x="0" y="342" width="512" height="170" fill="${k10mix(P.bg,B.hi,0.07)}"/>`);
  out.push(`<line x1="0" y1="342" x2="512" y2="342" stroke="${B.hi}" stroke-width="1" opacity="0.3"/>`);
  if(p.post!==false){out.push(`<rect x="240" y="96" width="32" height="250" fill="${k10mix(P.bg,B.hi,0.22)}"/>`);
   out.push(`<rect x="212" y="140" width="88" height="12" fill="${k10mix(P.bg,B.hi,0.28)}"/>`);}
  const N=clamp(Math.round(Number(p.bunches)||7),3,11);
  const mine=k10tok(c)%N;
  const er=k10ev(c,'bunch');
  const order=[];for(let i=0;i<N;i++)order.push(i);
  for(const i of order){const spread=Math.min(150,26*N);
   const x=256+((i+0.5)/N-0.5)*2*spread+(er()-0.5)*12;
   const isMine=i===mine;
   const age=isMine?0:0.25+er()*0.7;
   const y=(isMine?372:344+er()*22);
   const lean=isMine?0:18+age*28;
   const f=isMine?B.lo:k10mix(P.bg,B.hi,0.4-age*0.18);
   const sc=isMine?1.25:0.86+er()*0.2;
   out.push(`<g transform="rotate(${k10F(lean*(i%2?1:-1))} ${k10F(x)} ${k10F(y)}) translate(${k10F(x)} ${k10F(y)}) scale(${k10F(sc)}) translate(${k10F(-x)} ${k10F(-y)})" opacity="${isMine?1:k10F(0.92-age*0.42)}">`);
   for(let s=0;s<4;s++){const a=-104+s*36+er()*10;const L=44+er()*26;
    const hx=x+Math.cos(a*Math.PI/180)*L,hy=y+Math.sin(a*Math.PI/180)*L;
    out.push(`<line x1="${k10F(x)}" y1="${k10F(y)}" x2="${k10F(hx)}" y2="${k10F(hy)}" stroke="${k10mix(P.bg,B.hi,0.3)}" stroke-width="2.4"/>`);
    for(let q=0;q<5;q++)out.push(`<ellipse cx="${k10F(hx)}" cy="${k10F(hy-8)}" rx="4.6" ry="9" fill="${f}" transform="rotate(${k10F(q*72)} ${k10F(hx)} ${k10F(hy)})"/>`);
    out.push(`<circle cx="${k10F(hx)}" cy="${k10F(hy)}" r="3.4" fill="${k10mix(P.bg,f,0.5)}"/>`);}
   out.push(`<path d="M${k10F(x-13)} ${k10F(y-4)}l26 0l-6 26l-14 0Z" fill="${k10mix(P.bg,B.hi,0.22)}"/>`);
   out.push('</g>');
   if(isMine)out.push(txt(x,y+46,pad3(k10tok(c)),{f:B.lo,s:12,an:'middle',w:700}));}
  out.push(txt(30,300,N+' BUNCHES  ·  YOURS IS THE NEW ONE',{f:B.hi,s:10,ls:2.2,op:0.55}));
  out.push(k10plate(0,436,512,76,P.bg,0.86));
  out.push(k10foot(c,B.hi,B.lo,462));
  return wrap(out.join(''),P.bg);}},

{id:'shrine_lit_alcove',name:'Lit Alcove',fam:'SHRINE',tier:1,
 note:'a niche with a lamp in it, lit or not according to the hour it was kept',
 params:[{k:'objects',l:'Objects',t:'range',min:1,max:5,d:3},{k:'arch',l:'Arched',t:'toggle',d:true}],
 // varies: what is on the shelf, and the light it sits in at their hour
 render(p,c){const P=k10P(c);const r=k10rng(c,'al');const out=[];
  const B=k10duo(P.bg,P);const day=daylight(hourOf(c));
  const night=day.isNight;
  out.push(`<rect x="0" y="0" width="512" height="512" fill="${k10mix(P.bg,B.hi,night?0.03:0.09)}"/>`);
  const ax=136,ay=92,aw=240,ah=282;
  const d=p.arch!==false
   ?`M${ax} ${ay+ah}L${ax} ${ay+aw/2}A${aw/2} ${aw/2} 0 0 1 ${ax+aw} ${ay+aw/2}L${ax+aw} ${ay+ah}Z`
   :`M${ax} ${ay}L${ax+aw} ${ay}L${ax+aw} ${ay+ah}L${ax} ${ay+ah}Z`;
  out.push(`<path d="${d}" fill="${k10mix(P.bg,B.hi,night?0.1:0.16)}"/>`);
  const gid=uid(c,'k10gl');
  const glow=k10mix(P.ac,'#ffffff',0.2);
  out.push(`<defs>${radGrad(gid,[[0,glow,night?0.62:0.3],[1,glow,0]],0.5,0.62,0.5)}</defs>`);
  out.push(`<path d="${d}" fill="url(#${gid})"/>`);
  out.push(`<path d="${d}" fill="none" stroke="${B.hi}" stroke-width="2" opacity="0.35"/>`);
  const shelf=ay+ah-64;
  out.push(`<rect x="${ax-10}" y="${shelf}" width="${aw+20}" height="12" fill="${k10mix(P.bg,B.hi,0.26)}"/>`);
  const lampx=ax+aw/2,lampy=shelf-26;
  out.push(`<path d="M${lampx-16} ${shelf}l6 -26h20l6 26Z" fill="${k10mix(P.bg,B.hi,0.3)}"/>`);
  if(night)out.push(`<ellipse cx="${lampx}" cy="${lampy-4}" rx="5" ry="10" fill="${glow}"/>`);
  else out.push(`<ellipse cx="${lampx}" cy="${lampy-4}" rx="5" ry="10" fill="${B.hi}" opacity="0.3"/>`);
  const NO=clamp(Math.round(Number(p.objects)||3),1,5);
  for(let i=0;i<NO;i++){const side=i%2?1:-1;const off=44+Math.floor(i/2)*40;
   const x=lampx+side*off,y=shelf;const kind=(k10tok(c)+i)%3;const f=i===0?B.lo:k10mix(P.bg,B.hi,0.4);
   if(kind===0)out.push(`<rect x="${k10F(x-9)}" y="${k10F(y-24)}" width="18" height="24" fill="${f}"/>`);
   else if(kind===1)out.push(`<circle cx="${k10F(x)}" cy="${k10F(y-12)}" r="12" fill="${f}"/>`);
   else out.push(`<path d="M${k10F(x-11)} ${k10F(y)}l11 -26l11 26Z" fill="${f}"/>`);}
  out.push(txt(256,ay+ah+42,(night?'LIT AT ':'DAYLIGHT AT ')+hhmm(c),{f:B.lo,s:11,ls:3,an:'middle',w:700}));
  out.push(k10foot(c,B.hi,B.lo,468));
  return wrap(out.join(''),P.bg);}},

// ================================================================= TRACE
{id:'trace_worn_path',name:'Worn Path',fam:'TRACE',tier:1,
 note:'the shortcut everyone took, widened by exactly as many as took it',
 params:[{k:'ticks',l:'Ground texture',t:'range',min:0,max:400,d:240},{k:'prints',l:'Your prints',t:'toggle',d:true}],
 // varies: the width is the fill of the run, and their own steps sit on it
 render(p,c){const P=k10P(c);const r=k10rng(c,'wp');const out=[];
  const B=k10duo(P.bg,P);const er=k10ev(c,'path');
  const ground=k10mix(P.bg,B.hi,0.07);
  out.push(`<rect x="0" y="0" width="512" height="512" fill="${ground}"/>`);
  const ax=-20,ay=430,bx=534,by=118;
  const c1x=150+er()*80,c1y=430-er()*160,c2x=330+er()*70,c2y=300-er()*180;
  const dpath=`M${ax} ${ay}C${k10F(c1x)} ${k10F(c1y)} ${k10F(c2x)} ${k10F(c2y)} ${bx} ${by}`;
  const T=clamp(Math.round(Number(p.ticks??240)),0,400);
  for(let i=0;i<T;i++){const x=er()*512,y=90+er()*400;
   out.push(`<line x1="${k10F(x)}" y1="${k10F(y)}" x2="${k10F(x+(er()-0.5)*4)}" y2="${k10F(y-3-er()*5)}" stroke="${B.hi}" stroke-width="1" opacity="${k10F(0.08+er()*0.16)}"/>`);}
  const wide=12+k10ratio(c)*54;
  out.push(`<path d="${dpath}" fill="none" stroke="${P.bg}" stroke-width="${k10F(wide+10)}" opacity="0.5" stroke-linecap="round"/>`);
  out.push(`<path d="${dpath}" fill="none" stroke="${k10mix(P.bg,B.hi,0.2)}" stroke-width="${k10F(wide)}" stroke-linecap="round"/>`);
  out.push(`<path d="${dpath}" fill="none" stroke="${k10mix(P.bg,B.hi,0.3)}" stroke-width="${k10F(wide*0.4)}" stroke-linecap="round" opacity="0.7"/>`);
  if(p.prints!==false){const bez=(t)=>{const u=1-t;
    return [u*u*u*ax+3*u*u*t*c1x+3*u*t*t*c2x+t*t*t*bx, u*u*u*ay+3*u*u*t*c1y+3*u*t*t*c2y+t*t*t*by];};
   for(let i=0;i<7;i++){const t=0.1+((k10tok(c)%9)/40)+i*0.11;
    if(t>0.96)break;const q=bez(t),q2=bez(Math.min(0.99,t+0.01));
    const ang=Math.atan2(q2[1]-q[1],q2[0]-q[0])*180/Math.PI+90;
    const side=(i%2?1:-1)*wide*0.22;
    out.push(`<ellipse cx="${k10F(q[0]+side)}" cy="${k10F(q[1])}" rx="5" ry="11" fill="${B.lo}" opacity="${k10F(0.85-i*0.08)}" transform="rotate(${k10F(ang)} ${k10F(q[0]+side)} ${k10F(q[1])})"/>`);}}
  out.push(k10plate(0,436,512,76,P.bg,0.86));
  out.push(txt(30,428,k10cl(c)+' OF '+k10tot(c)+' CAME THIS WAY',{f:B.hi,s:10,ls:2.4,op:0.6}));
  out.push(k10foot(c,B.hi,B.lo,470));
  return wrap(out.join(''),P.bg);}},

{id:'trace_handprint',name:'Handprint',fam:'TRACE',tier:1,
 note:'the hand is cut from the holder address, so no two collectors leave the same print',
 params:[{k:'speckle',l:'Pigment speckle',t:'range',min:0,max:10,d:6},{k:'others',l:'Earlier prints',t:'range',min:0,max:26,d:18}],
 // varies: the hand is the wallet, and the wall behind it fills up as the run does
 render(p,c){const P=k10P(c);const w=k10wal(c,'hp');const r=k10rng(c,'hp');const out=[];
  const B=k10duo(P.bg,P);
  const wall=k10mix(P.bg,B.hi,0.08);
  out.push(`<rect x="0" y="0" width="512" height="512" fill="${wall}"/>`);
  for(let i=0;i<70;i++)out.push(`<circle cx="${k10F(r()*512)}" cy="${k10F(r()*432)}" r="${k10F(0.6+r()*1.6)}" fill="${B.hi}" opacity="0.05"/>`);
  /// One print. The stream decides the hand, so a stream keyed to a wallet
  /// draws that person and a stream keyed to an index draws a stranger.
  const hand=(st,cx,cy,sc,ink,op,rot)=>{const s=[];
   const bs=[];for(let i=0;i<20;i++)bs.push(Math.floor(st()*256));
   s.push(`<g transform="translate(${k10F(cx)} ${k10F(cy)}) rotate(${k10F(rot)}) scale(${k10F(sc)})" fill="${ink}" opacity="${op}">`);
   s.push(`<path d="${k10blob(st,0,0,70,1.4,18)}"/>`);
   s.push(`<ellipse cx="-4" cy="44" rx="54" ry="36"/>`);
   for(let i=0;i<4;i++){const L=84+(bs[i]%56)*1.1;const a=(-126+i*17+((bs[i+4]%9)-4))*Math.PI/180;
    const wd=16+(bs[i+8]%7);
    s.push(`<line x1="${k10F(Math.cos(a)*44)}" y1="${k10F(Math.sin(a)*44)}" x2="${k10F(Math.cos(a)*(44+L))}" y2="${k10F(Math.sin(a)*(44+L))}" stroke="${ink}" stroke-width="${k10F(wd)}" stroke-linecap="round"/>`);
    s.push(`<circle cx="${k10F(Math.cos(a)*(44+L))}" cy="${k10F(Math.sin(a)*(44+L))}" r="${k10F(wd*0.54)}"/>`);}
   const ta=(-24-(bs[12]%22))*Math.PI/180,tL=76+(bs[13]%34);
   s.push(`<line x1="56" y1="26" x2="${k10F(56+Math.cos(ta)*tL)}" y2="${k10F(26+Math.sin(ta)*tL)}" stroke="${ink}" stroke-width="${k10F(22+(bs[14]%6))}" stroke-linecap="round"/>`);
   s.push(`<circle cx="${k10F(56+Math.cos(ta)*tL)}" cy="${k10F(26+Math.sin(ta)*tL)}" r="${k10F(12+(bs[14]%4))}"/>`);
   s.push('</g>');return s.join('');};
  const cap=clamp(Math.round(Number(p.others??18)),0,26);
  const before=clamp(Math.round(((k10tok(c)-1)/Math.max(1,k10tot(c)-1))*cap),0,cap);
  const er=k10ev(c,'ghost');
  for(let i=0;i<before;i++){const gx=64+er()*384,gy=110+er()*300;
   out.push(hand(RNG(hashStr(String(c.seed)+':hand:'+i)),gx,gy,0.34+er()*0.16,B.hi,k10F(0.05+er()*0.07),(er()-0.5)*50));}
  const gid=uid(c,'k10hh');
  out.push(`<defs>${radGrad(gid,[[0,B.lo,0.2],[1,B.lo,0]],0.5,0.5,0.5)}</defs>`);
  out.push(`<ellipse cx="250" cy="280" rx="170" ry="190" fill="url(#${gid})"/>`);
  out.push(hand(w,250,300,1,B.lo,1,(k10tok(c)%11)-5));
  const sp=clamp(Number(p.speckle)||0,0,10);
  for(let i=0;i<sp*30;i++){const a=r()*Math.PI*2,rr=Math.sqrt(r())*116;
   out.push(`<circle cx="${k10F(250+Math.cos(a)*rr)}" cy="${k10F(300+Math.sin(a)*rr*1.1)}" r="${k10F(0.7+r()*2.2)}" fill="${wall}" opacity="${k10F(0.2+r()*0.5)}"/>`);}
  out.push(k10plate(0,436,512,76,P.bg,0.9));
  out.push(txt(30,428,(before?(before+(before===1?' HAND':' HANDS')+' BEFORE YOURS'):'THE FIRST HAND ON IT')+'  ·  '+hhmm(c),{f:B.hi,s:10,ls:2.2,op:0.6}));
  out.push(k10foot(c,B.hi,B.lo,470));
  return wrap(out.join(''),P.bg);}},

{id:'trace_glass_ring',name:'Rings On The Table',fam:'TRACE',tier:1,
 note:'everyone who sat here left one, and the darkest one is the last one down',
 params:[{k:'grain',l:'Wood grain',t:'toggle',d:true},{k:'rings',l:'Rings shown',t:'range',min:3,max:16,d:10}],
 // varies: where their glass went down, its size, and how many rings it landed among
 render(p,c){const P=k10P(c);const r=k10rng(c,'gr');const out=[];
  const B=k10duo(P.bg,P);const er=k10ev(c,'ring');
  const table=k10mix(P.bg,B.hi,0.12);
  out.push(`<rect x="0" y="0" width="512" height="512" fill="${table}"/>`);
  if(p.grain!==false){for(let i=0;i<26;i++){const y=14+i*19;let d='M0 '+k10F(y);
   for(let x=0;x<=512;x+=32)d+='L'+x+' '+k10F(y+Math.sin(x*0.02+i)*3.4+(er()-0.5)*2);
   out.push(`<path d="${d}" fill="none" stroke="${B.hi}" stroke-width="1" opacity="${k10F(0.1+er()*0.14)}"/>`);}}
  const N=clamp(Math.round(Number(p.rings)||10),3,16);
  const n=clamp(Math.round(k10ratio(c)*N)+2,2,N);
  for(let i=0;i<n;i++){const x=70+er()*372,y=90+er()*260,rad=34+er()*22;
   out.push(`<circle cx="${k10F(x)}" cy="${k10F(y)}" r="${k10F(rad)}" fill="${B.hi}" opacity="${k10F(0.03+er()*0.04)}"/>`);
   out.push(`<circle cx="${k10F(x)}" cy="${k10F(y)}" r="${k10F(rad)}" fill="none" stroke="${B.hi}" stroke-width="${k10F(3+er()*2.4)}" opacity="${k10F(0.2+er()*0.24)}"/>`);}
  const mx=110+(hashStr(String(c.wallet||'0x0')+':g')%292),my=130+(k10tok(c)*37)%210,mr=38+(k10tok(c)%7)*3;
  out.push(`<circle cx="${k10F(mx)}" cy="${k10F(my)}" r="${k10F(mr)}" fill="${B.lo}" opacity="0.1"/>`);
  out.push(`<circle cx="${k10F(mx)}" cy="${k10F(my)}" r="${k10F(mr)}" fill="none" stroke="${B.lo}" stroke-width="4"/>`);
  out.push(`<path d="M${k10F(mx-mr)} ${k10F(my)}a${k10F(mr)} ${k10F(mr)} 0 0 0 ${k10F(mr*1.4)} ${k10F(mr*0.92)}" fill="none" stroke="${B.lo}" stroke-width="7" opacity="0.55"/>`);
  for(let i=0;i<9;i++)out.push(`<circle cx="${k10F(mx+(r()-0.5)*mr*2.4)}" cy="${k10F(my+mr+r()*16)}" r="${k10F(1+r()*2.4)}" fill="${B.lo}" opacity="${k10F(0.2+r()*0.4)}"/>`);
  out.push(k10plate(0,436,512,76,P.bg,0.88));
  out.push(txt(30,428,n+' RINGS  ·  YOURS WENT DOWN LAST',{f:B.hi,s:10,ls:2.4,op:0.6}));
  out.push(k10foot(c,B.hi,B.lo,470));
  return wrap(out.join(''),P.bg);}},

{id:'trace_scuff',name:'Scuff',fam:'TRACE',tier:1,
 note:'the arc a door wore into a floor, and the one mark that is yours',
 params:[{k:'arcs',l:'Arcs',t:'range',min:4,max:20,d:12},{k:'boards',l:'Boards',t:'toggle',d:true}],
 // varies: the radius of their scuff, its angle, and how deep the wear had got
 render(p,c){const P=k10P(c);const r=k10rng(c,'sc');const out=[];
  const B=k10duo(P.bg,P);const er=k10ev(c,'scuff');
  out.push(`<rect x="0" y="0" width="512" height="512" fill="${k10mix(P.bg,B.hi,0.1)}"/>`);
  if(p.boards!==false)for(let i=1;i<7;i++)
   out.push(`<line x1="0" y1="${k10I(i*74)}" x2="512" y2="${k10I(i*74)}" stroke="${P.bg}" stroke-width="2" opacity="0.35"/>`);
  const px=44,py=436;
  out.push(`<rect x="0" y="${py}" width="512" height="76" fill="${P.bg}" opacity="0.9"/>`);
  out.push(`<circle cx="${px}" cy="${py}" r="7" fill="${B.hi}" opacity="0.6"/>`);
  const N=clamp(Math.round(Number(p.arcs)||12),4,20);
  const n=clamp(Math.round(k10ratio(c)*N),1,N);
  const arc=(rad,a0,a1,stroke,wid,op)=>{
   const x0=px+Math.cos(a0)*rad,y0=py+Math.sin(a0)*rad;
   const x1=px+Math.cos(a1)*rad,y1=py+Math.sin(a1)*rad;
   return `<path d="M${k10F(x0)} ${k10F(y0)}A${k10F(rad)} ${k10F(rad)} 0 0 1 ${k10F(x1)} ${k10F(y1)}" fill="none" stroke="${stroke}" stroke-width="${wid}" opacity="${op}" stroke-linecap="round"/>`;};
  out.push(arc(300,-Math.PI/2,0,B.hi,58,0.06));
  for(let i=0;i<n;i++){const rad=140+er()*250;
   const a0=-Math.PI/2+er()*0.5,a1=a0+0.4+er()*0.9;
   out.push(arc(rad,a0,a1,B.hi,k10F(1.4+er()*3),k10F(0.12+er()*0.22)));}
  const mrad=170+(k10tok(c)%13)*17;
  const ma0=-Math.PI/2+((k10tok(c)%7)/7)*0.6;
  out.push(arc(mrad,ma0,ma0+0.72,B.lo,4.4,0.95));
  const lx=px+Math.cos(ma0+0.72)*mrad,ly=py+Math.sin(ma0+0.72)*mrad;
  out.push(`<circle cx="${k10F(lx)}" cy="${k10F(ly)}" r="4" fill="${B.lo}"/>`);
  out.push(txt(k10F(clamp(lx+12,20,420)),k10F(clamp(ly-10,40,410)),pad3(k10tok(c)),{f:B.lo,s:12,w:700}));
  for(let i=0;i<14;i++){const x=60+er()*400,y=110+er()*280;
   out.push(`<line x1="${k10F(x)}" y1="${k10F(y)}" x2="${k10F(x+8+er()*26)}" y2="${k10F(y-4+er()*10)}" stroke="${B.hi}" stroke-width="1.4" opacity="${k10F(0.1+er()*0.18)}"/>`);}
  out.push(txt(30,414,'SWING WORN BY '+n+' OPENINGS',{f:B.hi,s:10,ls:2.4,op:0.55}));
  out.push(k10foot(c,B.hi,B.lo,470));
  return wrap(out.join(''),P.bg);}},

{id:'trace_fingerprint',name:'Print Card',fam:'TRACE',tier:1,
 note:'loop, whorl or arch, decided by the holder address and rolled once',
 params:[{k:'ridges',l:'Ridges',t:'range',min:12,max:30,d:22},{k:'fields',l:'Card fields',t:'toggle',d:true}],
 // varies: pattern class, ridge spacing and the core, all taken from the wallet
 render(p,c){const P=k10P(c);const w=k10wal(c,'fp');const bs=k10bytes(c);const out=[];
  const card=k10surf(P,0.13),D=k10duo(card,P),B=k10duo(P.bg,P);
  const cx0=56,cy0=44,cw=400,ch=372;
  out.push(`<rect x="${cx0}" y="${cy0}" width="${cw}" height="${ch}" fill="${card}"/>`);
  out.push(`<rect x="${cx0}" y="${cy0}" width="${cw}" height="${ch}" fill="none" stroke="${D.hi}" stroke-width="1" opacity="0.35"/>`);
  const bx=cx0+70,by=cy0+62,bw=260,bh=228;
  out.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="none" stroke="${D.hi}" stroke-width="1.4" opacity="0.6"/>`);
  const cid=uid(c,'k10fpc');
  out.push(`<defs><clipPath id="${cid}"><rect x="${bx+2}" y="${by+2}" width="${bw-4}" height="${bh-4}"/></clipPath></defs>`);
  const kind=bs[0]%3;
  const KN=['LOOP','WHORL','ARCH'][kind];
  const NR=clamp(Math.round(Number(p.ridges)||22),12,30);
  const ccx=bx+bw/2+((bs[1]%40)-20),ccy=by+bh/2+((bs[2]%30)-15);
  out.push(`<g clip-path="url(#${cid})">`);
  for(let i=0;i<NR;i++){const t=(i+1)/NR;
   const rx=10+t*(bw*0.52),ry=10+t*(bh*0.5);
   const op=k10F(0.35+w()*0.5);
   if(kind===1){out.push(`<ellipse cx="${k10F(ccx)}" cy="${k10F(ccy)}" rx="${k10F(rx)}" ry="${k10F(ry)}" fill="none" stroke="${D.hi}" stroke-width="1.7" opacity="${op}" transform="rotate(${k10F(i*2.2+bs[3]%20)} ${k10F(ccx)} ${k10F(ccy)})"/>`);}
   else if(kind===0){out.push(`<path d="M${k10F(ccx-rx)} ${k10F(ccy+ry*1.1)}Q${k10F(ccx-rx*0.9)} ${k10F(ccy-ry)} ${k10F(ccx)} ${k10F(ccy-ry)}Q${k10F(ccx+rx*0.9)} ${k10F(ccy-ry)} ${k10F(ccx+rx*0.7)} ${k10F(ccy+ry*1.2)}" fill="none" stroke="${D.hi}" stroke-width="1.7" opacity="${op}"/>`);}
   else {out.push(`<path d="M${k10F(ccx-rx*1.3)} ${k10F(ccy+ry*0.7)}Q${k10F(ccx)} ${k10F(ccy-ry*1.05)} ${k10F(ccx+rx*1.3)} ${k10F(ccy+ry*0.7)}" fill="none" stroke="${D.hi}" stroke-width="1.7" opacity="${op}"/>`);}}
  out.push(`<circle cx="${k10F(ccx)}" cy="${k10F(ccy)}" r="3" fill="${D.lo}"/>`);
  if(kind!==2){const dx=ccx+(kind===1?70:56),dy=ccy+48;
   out.push(`<path d="M${k10F(dx-7)} ${k10F(dy+6)}l7 -13l7 13Z" fill="${D.lo}"/>`);}
  out.push('</g>');
  if(p.fields!==false){
   out.push(txt(cx0+22,cy0+34,'RIGHT INDEX',{f:D.hi,s:11,ls:3,op:0.65}));
   out.push(txt(cx0+cw-22,cy0+34,KN,{f:D.lo,s:12,ls:3,an:'end',w:700}));
   out.push(`<line x1="${cx0+22}" y1="${cy0+44}" x2="${cx0+cw-22}" y2="${cy0+44}" stroke="${D.hi}" stroke-width="0.8" opacity="0.35"/>`);
   out.push(txt(cx0+22,cy0+ch-40,'ROLLED '+hhmm(c),{f:D.hi,s:9,ls:2,op:0.5}));
   out.push(txt(cx0+22,cy0+ch-22,'NO '+pad3(k10tok(c))+' OF '+pad3(k10tot(c)),{f:D.hi,s:9,ls:2,op:0.5}));
   out.push(`<g opacity="0.7">${identicon(c.wallet,cx0+cw-84,cy0+ch-72,60,5,D.hi,D.lo)}</g>`);}
  out.push(k10foot(c,B.hi,B.lo,458));
  return wrap(out.join(''),P.bg);}},

{id:'trace_breath_glass',name:'Breath On Glass',fam:'TRACE',tier:3,
 note:'the fog returns on a SMIL loop; the wiped mark stays wiped and the still is finished',
 params:[{k:'drips',l:'Drips',t:'range',min:0,max:9,d:5},{k:'frame',l:'Window frame',t:'toggle',d:true}],
 // varies: what they wiped through it, where the drips ran, the sky behind at their hour
 render(p,c){const P=k10P(c);const r=k10rng(c,'bg');const out=[];
  const B=k10duo(P.bg,P);const day=daylight(hourOf(c));
  const sky=k10mix(P.bg,day.sky,0.55);
  out.push(`<rect x="0" y="0" width="512" height="512" fill="${k10mix(P.bg,B.hi,0.16)}"/>`);
  const gx=52,gy=52,gw=408,gh=372;
  out.push(`<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="${sky}"/>`);
  if(day.isNight){for(let i=0;i<26;i++)
   out.push(`<rect x="${k10F(gx+8+r()*(gw-24))}" y="${k10F(gy+40+r()*(gh-90))}" width="${k10F(3+r()*7)}" height="${k10F(4+r()*8)}" fill="${k10mix(day.warm,'#ffffff',0.3)}" opacity="${k10F(0.3+r()*0.6)}"/>`);}
  else {out.push(`<rect x="${gx}" y="${k10F(gy+gh*0.62)}" width="${gw}" height="${k10F(gh*0.38)}" fill="${k10mix(sky,P.bg,0.35)}"/>`);}
  const mid=uid(c,'k10bm');
  const wipe=[];
  const wx=gx+gw/2,wy=gy+gh/2;
  const arms=3+(k10tok(c)%4);
  for(let i=0;i<arms;i++){const a=(i/arms)*Math.PI*2+r()*0.6;
   wipe.push(`<path d="M${k10F(wx)} ${k10F(wy)}L${k10F(wx+Math.cos(a)*(70+r()*46))} ${k10F(wy+Math.sin(a)*(70+r()*46))}" stroke="#000000" stroke-width="${k10F(16+r()*10)}" stroke-linecap="round" fill="none"/>`);}
  wipe.push(`<circle cx="${k10F(wx)}" cy="${k10F(wy)}" r="${k10F(22+(k10tok(c)%6)*4)}" fill="none" stroke="#000000" stroke-width="16"/>`);
  out.push(`<defs><mask id="${mid}"><rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="#ffffff"/>${wipe.join('')}</mask></defs>`);
  out.push(`<g mask="url(#${mid})"><rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="${k10mix(sky,'#ffffff',0.72)}" opacity="0.62"><animate attributeName="opacity" values="0.62;0.78;0.62" dur="9s" repeatCount="indefinite"/></rect></g>`);
  const DR=clamp(Math.round(Number(p.drips??5)),0,9);
  for(let i=0;i<DR;i++){const x=gx+30+r()*(gw-60),y0=gy+70+r()*180,L=40+r()*130;
   out.push(`<path d="M${k10F(x)} ${k10F(y0)}L${k10F(x+(r()-0.5)*8)} ${k10F(Math.min(gy+gh-6,y0+L))}" stroke="${k10mix(sky,'#ffffff',0.5)}" stroke-width="${k10F(1.4+r()*2)}" opacity="0.7" fill="none"/>`);
   out.push(`<circle cx="${k10F(x)}" cy="${k10F(Math.min(gy+gh-6,y0+L))}" r="${k10F(1.6+r()*2)}" fill="${k10mix(sky,'#ffffff',0.6)}" opacity="0.8"/>`);}
  if(p.frame!==false){out.push(`<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="none" stroke="${k10mix(P.bg,B.hi,0.3)}" stroke-width="14"/>`);
   out.push(`<line x1="${gx+gw/2}" y1="${gy}" x2="${gx+gw/2}" y2="${gy+gh}" stroke="${k10mix(P.bg,B.hi,0.3)}" stroke-width="10"/>`);}
  out.push(k10plate(0,436,512,76,P.bg,0.9));
  out.push(txt(30,428,'DRAWN AT '+hhmm(c)+'  ·  IT WAS COLD',{f:B.hi,s:10,ls:2.4,op:0.6}));
  out.push(k10foot(c,B.hi,B.lo,470));
  return wrap(out.join(''),P.bg);}},

{id:'trace_dust_footprint',name:'One Step In The Dust',fam:'TRACE',tier:1,
 note:'the sole pattern is the holder address, pressed once into a floor nobody swept',
 params:[{k:'faint',l:'Earlier steps',t:'range',min:0,max:8,d:5},{k:'tread',l:'Tread',t:'toggle',d:true}],
 // varies: the tread, the angle they were walking, how many steps came before
 render(p,c){const P=k10P(c);const r=k10rng(c,'df');const bs=k10bytes(c);const out=[];
  const B=k10duo(P.bg,P);
  out.push(`<rect x="0" y="0" width="512" height="512" fill="${k10mix(P.bg,B.hi,0.09)}"/>`);
  for(let i=1;i<8;i++)out.push(`<line x1="${k10I(i*64)}" y1="0" x2="${k10I(i*64)}" y2="440" stroke="${P.bg}" stroke-width="2" opacity="0.3"/>`);
  for(let i=0;i<260;i++)out.push(`<circle cx="${k10F(r()*512)}" cy="${k10F(r()*430)}" r="${k10F(0.5+r()*1.4)}" fill="${B.hi}" opacity="${k10F(0.04+r()*0.1)}"/>`);
  const ang=-14+(bs[5]%28);
  const foot=(x,y,sc,f,op,tread)=>{const s=[];
   s.push(`<g transform="translate(${k10F(x)} ${k10F(y)}) rotate(${k10F(ang)}) scale(${k10F(sc)})" opacity="${op}">`);
   s.push(`<path d="M-22 -60q22 -20 44 0q10 24 4 52q-6 22 -26 22q-20 0 -26 -22q-6 -28 4 -52Z" fill="${f}"/>`);
   s.push(`<ellipse cx="0" cy="52" rx="24" ry="20" fill="${f}"/>`);
   if(tread){for(let i=0;i<6;i++){const w=14+(bs[(i+2)%bs.length]%16);
    s.push(`<rect x="${k10F(-w/2)}" y="${k10F(-52+i*17)}" width="${k10F(w)}" height="6" rx="3" fill="${P.bg}" opacity="0.5"/>`);}
    s.push(`<circle cx="0" cy="52" r="${k10F(6+(bs[7]%7))}" fill="${P.bg}" opacity="0.45"/>`);}
   s.push('</g>');return s.join('');};
  const NF=clamp(Math.round(Number(p.faint??5)),0,8);
  for(let i=NF;i>0;i--){const t=i/(NF+1);
   out.push(foot(410-t*300+(i%2?26:-26),100+t*230,0.72,B.hi,k10F(0.06+0.1*(1-t)),false));}
  out.push(foot(212,272,1.12,B.lo,0.92,p.tread!==false));
  out.push(k10plate(0,436,512,76,P.bg,0.9));
  out.push(txt(30,428,(NF?NF+' STEPS BEFORE YOURS':'NOBODY HAD WALKED THROUGH')+'  ·  '+hhmm(c),{f:B.hi,s:10,ls:2.2,op:0.6}));
  out.push(k10foot(c,B.hi,B.lo,470));
  return wrap(out.join(''),P.bg);}},

// =============================================================== CAPSULE
{id:'caps_sealed_jar',name:'Sealed Jar',fam:'CAPSULE',tier:1,
 note:'filled, waxed and labelled, to be opened by somebody else',
 params:[{k:'layers',l:'Layers',t:'range',min:2,max:7,d:4},{k:'label',l:'Tied label',t:'toggle',d:true}],
 // varies: what went in it and in what order, and the hand on the label
 render(p,c){const P=k10P(c);const r=k10rng(c,'jr');const out=[];
  const B=k10duo(P.bg,P);
  const jx=156,jy=126,jw=200,jh=252;
  const glass=k10mix(P.bg,B.hi,0.1);
  out.push(`<path d="M${jx} ${jy+40}q0 -18 22 -20l${jw-44} 0q22 2 22 20l0 ${jh-40}q0 22 -22 22l${-(jw-44)} 0q-22 0 -22 -22Z" fill="${glass}"/>`);
  const NL=clamp(Math.round(Number(p.layers)||4),2,7);
  const inner=jy+58,ih=jh-72;
  for(let i=0;i<NL;i++){const t=i/NL,h=ih/NL;
   const y=inner+ih-(i+1)*h;
   out.push(`<rect x="${jx+10}" y="${k10F(y)}" width="${jw-20}" height="${k10F(h)}" fill="${i===k10tok(c)%NL?B.lo:k10mix(P.bg,B.hi,0.2+t*0.16)}" opacity="0.92"/>`);
   for(let k=0;k<12;k++)out.push(`<circle cx="${k10F(jx+16+r()*(jw-32))}" cy="${k10F(y+4+r()*(h-8))}" r="${k10F(1+r()*2.6)}" fill="${P.bg}" opacity="${k10F(0.1+r()*0.24)}"/>`);}
  out.push(`<rect x="${jx+22}" y="${jy+56}" width="10" height="${ih-8}" fill="#ffffff" opacity="0.08"/>`);
  out.push(`<path d="M${jx} ${jy+40}q0 -18 22 -20l${jw-44} 0q22 2 22 20l0 ${jh-40}q0 22 -22 22l${-(jw-44)} 0q-22 0 -22 -22Z" fill="none" stroke="${B.hi}" stroke-width="1.6" opacity="0.45"/>`);
  out.push(`<rect x="${jx+14}" y="${jy+6}" width="${jw-28}" height="34" rx="5" fill="${k10mix(P.bg,B.hi,0.3)}"/>`);
  out.push(`<path d="${k10blob(r,jx+jw/2,jy+16,58,r()*6,18)}" fill="${B.lo}" opacity="0.95"/>`);
  if(p.label!==false){const lx=330,ly=250,rot=(r()-0.5)*16;
   const paper=k10surf(P,0.18),D=k10duo(paper,P);
   out.push(`<line x1="${jx+jw-16}" y1="${jy+30}" x2="${lx+10}" y2="${ly+10}" stroke="${B.hi}" stroke-width="1.2" opacity="0.6"/>`);
   out.push(`<g transform="rotate(${k10F(rot)} ${lx+58} ${ly+34})">`);
   out.push(`<rect x="${lx}" y="${ly}" width="116" height="68" rx="4" fill="${paper}"/>`);
   out.push(txt(lx+14,ly+24,'SEALED',{f:D.hi,s:11,ls:2.4,w:700}));
   out.push(txt(lx+14,ly+42,(c.date||'').toUpperCase().slice(0,14)||'UNDATED',{f:D.hi,s:8,ls:1.4,op:0.6}));
   out.push(txt(lx+14,ly+60,'NO '+pad3(k10tok(c)),{f:D.lo,s:11,w:700}));
   out.push('</g>');}
  out.push(txt(30,424,NL+' LAYERS  ·  NOT TO BE OPENED BY YOU',{f:B.hi,s:10,ls:2.2,op:0.55}));
  out.push(k10foot(c,B.hi,B.lo,462));
  return wrap(out.join(''),P.bg);}},

{id:'caps_buried_box',name:'Buried',fam:'CAPSULE',tier:1,
 note:'a section through the ground, with the box at the depth it went in',
 params:[{k:'strata',l:'Strata',t:'range',min:3,max:8,d:5},{k:'marker',l:'Surface marker',t:'toggle',d:true}],
 // varies: the depth, the ground it went into, and the marker left on top
 render(p,c){const P=k10P(c);const r=k10rng(c,'bb');const out=[];
  const B=k10duo(P.bg,P);const day=daylight(hourOf(c));
  const gy=150;
  out.push(`<rect x="0" y="0" width="512" height="${gy}" fill="${k10mix(P.bg,day.sky,0.5)}"/>`);
  const NS=clamp(Math.round(Number(p.strata)||5),3,8);
  const er=k10ev(c,'soil');
  let y=gy;
  for(let i=0;i<NS;i++){const h=(362/NS)*(0.7+er()*0.6);
   out.push(`<rect x="0" y="${k10F(y)}" width="512" height="${k10F(h+2)}" fill="${k10mix(P.bg,B.hi,0.09+i*0.035)}"/>`);
   let d='M0 '+k10F(y);for(let x=0;x<=512;x+=32)d+='L'+x+' '+k10F(y+(er()-0.5)*7);
   out.push(`<path d="${d}" fill="none" stroke="${B.hi}" stroke-width="0.8" opacity="0.18"/>`);
   y+=h;}
  out.push(`<line x1="0" y1="${gy}" x2="512" y2="${gy}" stroke="${B.hi}" stroke-width="1.6" opacity="0.5"/>`);
  const depth=60+(k10tok(c)%9)*24;
  const by=gy+depth,bx=176;
  out.push(`<path d="M${bx-24} ${gy}L${bx+184} ${gy}L${bx+150} ${k10F(by-14)}L${bx+8} ${k10F(by-14)}Z" fill="#000000" opacity="0.13"/>`);
  out.push(`<rect x="${bx}" y="${k10F(by)}" width="160" height="72" rx="4" fill="${B.lo}"/>`);
  out.push(`<rect x="${bx}" y="${k10F(by)}" width="160" height="14" fill="${P.bg}" opacity="0.22"/>`);
  out.push(`<rect x="${bx+68}" y="${k10F(by+10)}" width="24" height="18" fill="${P.bg}" opacity="0.4"/>`);
  out.push(txt(bx+80,k10F(by+52),pad3(k10tok(c)),{f:P.bg,s:16,an:'middle',w:700}));
  for(let i=1;i<=4;i++){const dy=gy+i*(depth/4)*1.4;
   if(dy>500)break;
   out.push(`<line x1="24" y1="${k10F(dy)}" x2="40" y2="${k10F(dy)}" stroke="${B.hi}" stroke-width="1" opacity="0.4"/>`);
   out.push(txt(46,k10F(dy+4),Math.round(i*(depth/4)*1.6)+' CM',{f:B.hi,s:8,ls:1,op:0.4}));}
  if(p.marker!==false){out.push(`<path d="${k10blob(r,bx+80,gy-14,22,r()*6,14)}" fill="${k10mix(P.bg,B.hi,0.4)}"/>`);
   out.push(`<line x1="${bx+80}" y1="${gy-30}" x2="${bx+80}" y2="${k10F(by)}" stroke="${B.lo}" stroke-width="1" opacity="0.35" stroke-dasharray="4 5"/>`);}
  out.push(txt(30,92,Math.round(depth*1.6)+' CM DOWN',{f:k10duo(k10mix(P.bg,day.sky,0.5),P).hi,s:12,ls:3,w:700}));
  out.push(txt(30,116,'PUT IN AT '+hhmm(c),{f:k10duo(k10mix(P.bg,day.sky,0.5),P).hi,s:9,ls:2,op:0.6}));
  out.push(k10plate(0,436,512,76,P.bg,0.9));
  out.push(k10foot(c,B.hi,B.lo,470));
  return wrap(out.join(''),P.bg);}},

{id:'caps_instructions',name:'Instructions For Opening',fam:'CAPSULE',tier:1,
 note:'folded in eight, four steps, and one of them has worn through',
 params:[{k:'steps',l:'Steps',t:'range',min:3,max:6,d:4},{k:'folds',l:'Fold wear',t:'range',min:0,max:10,d:6}],
 // varies: the diagram, which fold has gone soft, the step numbers
 render(p,c){const P=k10P(c);const r=k10rng(c,'in');const out=[];
  const paper=k10surf(P,0.13),D=k10duo(paper,P),B=k10duo(P.bg,P);
  const px=54,py=44,pw=404,ph=384;
  out.push(`<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="${paper}"/>`);
  const fw=clamp(Number(p.folds)||0,0,10)/10;
  for(let i=1;i<4;i++)out.push(`<line x1="${k10F(px+i*pw/4)}" y1="${py}" x2="${k10F(px+i*pw/4)}" y2="${py+ph}" stroke="${B.hi}" stroke-width="1" opacity="${k10F(0.1+fw*0.3)}"/>`);
  out.push(`<line x1="${px}" y1="${k10F(py+ph/2)}" x2="${px+pw}" y2="${k10F(py+ph/2)}" stroke="${B.hi}" stroke-width="1" opacity="${k10F(0.1+fw*0.34)}"/>`);
  const worn=k10tok(c)%3;
  out.push(`<line x1="${k10F(px+(worn+1)*pw/4)}" y1="${py}" x2="${k10F(px+(worn+1)*pw/4)}" y2="${py+ph}" stroke="${P.bg}" stroke-width="2.4" opacity="${k10F(0.2+fw*0.5)}" stroke-dasharray="7 6"/>`);
  out.push(txt(px+24,py+42,'TO OPEN',{f:D.hi,fam:'a',w:700,s:24,ls:4}));
  out.push(`<line x1="${px+24}" y1="${py+54}" x2="${px+pw-24}" y2="${py+54}" stroke="${D.hi}" stroke-width="1.6" opacity="0.5"/>`);
  const NS=clamp(Math.round(Number(p.steps)||4),3,6);
  for(let i=0;i<NS;i++){const y=py+86+i*Math.min(48,(ph-160)/NS);
   out.push(txt(px+24,y,String(i+1),{f:D.lo,s:15,w:700}));
   const w=180+r()*100;
   out.push(`<path d="${k10script(r,px+48,y,w,10,Math.max(3,Math.round(w/26)))}" fill="none" stroke="${D.hi}" stroke-width="1.7" stroke-linecap="round" opacity="${k10F(0.55+r()*0.35)}"/>`);}
  const dx=px+pw-136,dy=py+ph-152;
  out.push(`<rect x="${dx}" y="${dy}" width="112" height="98" fill="none" stroke="${D.hi}" stroke-width="1" opacity="0.5"/>`);
  out.push(`<g opacity="0.85">${bloom(k10ev(c,'diag'),dx+16,dy+14,80,D.hi,D.lo)}</g>`);
  out.push(txt(dx+56,dy+114,'FIG '+pad3(k10tok(c)),{f:D.hi,s:9,ls:2,an:'middle',op:0.55}));
  const yr=k10year(c);
  out.push(txt(px+24,py+ph-28,yr?('NOT BEFORE '+(yr+25)):'NOT BEFORE IT IS FOUND',{f:D.lo,s:12,ls:2.4,w:700}));
  out.push(k10foot(c,B.hi,B.lo,468));
  return wrap(out.join(''),P.bg);}},

{id:'caps_dated_envelope',name:'Not Before',fam:'CAPSULE',tier:1,
 note:'taped shut with a year written across it, and the year is not this one',
 params:[{k:'tapes',l:'Tape strips',t:'range',min:1,max:4,d:2},{k:'wait',l:'Years to wait',t:'range',min:10,max:120,d:50}],
 // varies: the year they set, the tape, the number they were in the run
 render(p,c){const P=k10P(c);const r=k10rng(c,'de');const out=[];
  const paper=k10surf(P,0.15),D=k10duo(paper,P),B=k10duo(P.bg,P);
  const ex=48,ey=132,ew=416,eh=252;
  out.push(`<rect x="${ex}" y="${ey}" width="${ew}" height="${eh}" fill="${paper}"/>`);
  out.push(`<path d="M${ex} ${ey}L${ex+ew/2} ${ey+96}L${ex+ew} ${ey}Z" fill="${k10mix(paper,B.hi,0.07)}"/>`);
  out.push(`<rect x="${ex}" y="${ey}" width="${ew}" height="${eh}" fill="none" stroke="${D.hi}" stroke-width="1" opacity="0.3"/>`);
  const wait=clamp(Math.round(Number(p.wait)||50),10,120)+(k10tok(c)%25);
  const yr=k10year(c);
  const big=yr?String(yr+wait):(wait+' YEARS');
  const NT=clamp(Math.round(Number(p.tapes)||2),1,4);
  out.push(k10tape(ex-16,ey+14,ew+32,28,(r()-0.5)*2.4,D.hi));
  for(let i=1;i<NT;i++){const side=i%2?ex-18:ex+ew-30;
   out.push(k10tape(side,ey+eh*0.4,48,26,90,D.hi));}
  out.push(txt(ex+ew/2,ey+108,'DO NOT OPEN UNTIL',{f:D.hi,s:13,ls:5,an:'middle',op:0.8}));
  out.push(txt(ex+ew/2,ey+184,big,{f:D.lo,fam:'a',w:700,s:fit(big,290,0.6,66),an:'middle'}));
  out.push(txt(ex+ew/2,ey+218,yr?('SEALED '+yr+' TO '+(yr+wait)):'SEALED UNTIL SOMEBODY FINDS IT',{f:D.hi,s:10,ls:2.4,an:'middle',op:0.55}));
  out.push(txt(ex+18,ey+eh-16,'NO '+pad3(k10tok(c))+' OF '+pad3(k10tot(c)),{f:D.hi,s:10,ls:2,op:0.6}));
  out.push(k10foot(c,B.hi,B.lo,452));
  return wrap(out.join(''),P.bg);}},

{id:'caps_lockbox',name:'Lockbox',fam:'CAPSULE',tier:1,
 note:'the dial is stopped on a number that only means something to one person',
 params:[{k:'rivets',l:'Rivets',t:'toggle',d:true},{k:'dents',l:'Dents',t:'range',min:0,max:12,d:5}],
 // varies: the number on the dial, the dents, the wear around the hasp
 render(p,c){const P=k10P(c);const r=k10rng(c,'lb');const out=[];
  const B=k10duo(P.bg,P);
  const bx=76,by=112,bw=360,bh=280;
  const steel=k10mix(P.bg,B.hi,0.24);
  out.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="8" fill="${steel}"/>`);
  out.push(`<rect x="${bx+12}" y="${by+12}" width="${bw-24}" height="${bh-24}" rx="5" fill="none" stroke="${P.bg}" stroke-width="2" opacity="0.4"/>`);
  if(p.rivets!==false){const pts=[[bx+26,by+26],[bx+bw-26,by+26],[bx+26,by+bh-26],[bx+bw-26,by+bh-26]];
   for(const q of pts){out.push(`<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="${k10mix(P.bg,B.hi,0.36)}"/>`);
    out.push(`<circle cx="${q[0]}" cy="${q[1]}" r="2.4" fill="${P.bg}" opacity="0.5"/>`);}}
  const dx=bx+bw/2,dy=by+bh/2-8;
  out.push(`<circle cx="${dx}" cy="${dy}" r="86" fill="${k10mix(P.bg,B.hi,0.3)}"/>`);
  out.push(`<circle cx="${dx}" cy="${dy}" r="86" fill="none" stroke="${P.bg}" stroke-width="3" opacity="0.5"/>`);
  for(let i=0;i<40;i++){const a=(i/40)*Math.PI*2-Math.PI/2;const long=i%5===0;
   out.push(`<line x1="${k10F(dx+Math.cos(a)*(long?70:76))}" y1="${k10F(dy+Math.sin(a)*(long?70:76))}" x2="${k10F(dx+Math.cos(a)*82)}" y2="${k10F(dy+Math.sin(a)*82)}" stroke="${B.hi}" stroke-width="${long?1.6:0.8}" opacity="${long?0.7:0.4}"/>`);}
  const num=k10tok(c)%40;
  const ang=(num/40)*Math.PI*2-Math.PI/2;
  out.push(`<circle cx="${dx}" cy="${dy}" r="46" fill="${k10mix(P.bg,B.hi,0.4)}"/>`);
  out.push(`<line x1="${dx}" y1="${dy}" x2="${k10F(dx+Math.cos(ang)*62)}" y2="${k10F(dy+Math.sin(ang)*62)}" stroke="${B.lo}" stroke-width="5" stroke-linecap="round"/>`);
  out.push(`<circle cx="${dx}" cy="${dy}" r="7" fill="${B.lo}"/>`);
  out.push(txt(dx,dy+34,String(num),{f:B.lo,s:20,an:'middle',w:700}));
  out.push(`<rect x="${bx+bw-58}" y="${by+bh/2-34}" width="46" height="68" rx="4" fill="${k10mix(P.bg,B.hi,0.34)}"/>`);
  out.push(`<circle cx="${bx+bw-35}" cy="${by+bh/2}" r="9" fill="${P.bg}" opacity="0.6"/>`);
  const DN=clamp(Math.round(Number(p.dents??5)),0,12);
  for(let i=0;i<DN;i++)out.push(`<ellipse cx="${k10F(bx+20+r()*(bw-40))}" cy="${k10F(by+20+r()*(bh-40))}" rx="${k10F(4+r()*11)}" ry="${k10F(3+r()*7)}" fill="${P.bg}" opacity="${k10F(0.06+r()*0.12)}"/>`);
  out.push(txt(30,424,'STOPPED ON '+num+'  ·  NO '+pad3(k10tok(c)),{f:B.hi,s:10,ls:2.4,op:0.55}));
  out.push(k10foot(c,B.hi,B.lo,462));
  return wrap(out.join(''),P.bg);}},

{id:'caps_forward_message',name:'Message Forward',fam:'CAPSULE',tier:1,
 note:'addressed to whoever is holding it a long way from the day it was kept',
 params:[{k:'span',l:'Years ahead',t:'range',min:20,max:200,d:100},{k:'ticks',l:'Decade ticks',t:'toggle',d:true}],
 // varies: how far ahead they sent it, and the hand it was written in
 render(p,c){const P=k10P(c);const r=k10rng(c,'fm');const out=[];
  const B=k10duo(P.bg,P);
  const span=clamp(Math.round(Number(p.span)||100),20,200)+(k10tok(c)%40);
  const yr=k10year(c);
  const y0=140;
  out.push(`<line x1="46" y1="${y0}" x2="466" y2="${y0}" stroke="${B.hi}" stroke-width="2" opacity="0.6"/>`);
  if(p.ticks!==false){const dec=Math.max(2,Math.round(span/10));
   for(let i=0;i<=dec;i++){const x=46+(i/dec)*420;const big=i===0||i===dec;
    out.push(`<line x1="${k10F(x)}" y1="${y0-(big?18:8)}" x2="${k10F(x)}" y2="${y0+(big?18:8)}" stroke="${B.hi}" stroke-width="${big?2.4:1}" opacity="${big?0.9:0.4}"/>`);}}
  out.push(`<circle cx="46" cy="${y0}" r="9" fill="${B.hi}"/>`);
  out.push(`<circle cx="466" cy="${y0}" r="12" fill="${B.lo}"/>`);
  out.push(txt(46,y0-32,yr?String(yr):'KEPT',{f:B.hi,s:15,w:700,ls:2}));
  out.push(txt(466,y0-32,yr?String(yr+span):(span+' ON'),{f:B.lo,s:19,w:700,ls:2,an:'end'}));
  out.push(txt(256,y0+40,yr?(yr+' TO '+(yr+span)):(span+' YEARS ON'),{f:B.hi,s:10,ls:4,an:'middle',op:0.6}));
  const paper=k10surf(P,0.13),D=k10duo(paper,P);
  const px=76,py=204,pw=360,ph=190;
  out.push(`<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="${paper}"/>`);
  out.push(txt(px+22,py+40,'TO WHOEVER HAS THIS',{f:D.hi,fam:'a',w:700,s:20,ls:1.6}));
  for(let i=0;i<4;i++){const w=(i===3?150:290)-r()*40;
   out.push(`<path d="${k10script(r,px+22,py+74+i*28,w,10,Math.max(3,Math.round(w/26)))}" fill="none" stroke="${D.hi}" stroke-width="1.7" stroke-linecap="round" opacity="${k10F(0.55+r()*0.3)}"/>`);}
  out.push(txt(px+pw-22,py+ph-16,'NO '+pad3(k10tok(c))+' OF '+pad3(k10tot(c)),{f:D.lo,s:11,an:'end',w:700}));
  out.push(k10foot(c,B.hi,B.lo,462));
  return wrap(out.join(''),P.bg);}},

{id:'caps_seed_packet',name:'Seed Packet',fam:'CAPSULE',tier:1,
 note:'sealed with a count of seeds in it, to be sown by somebody who was not there',
 params:[{k:'window',l:'Cut window',t:'toggle',d:true},{k:'seeds',l:'Seeds',t:'range',min:4,max:24,d:12}],
 // varies: how many seeds are in the packet and the flower printed on the front
 render(p,c){const P=k10P(c);const r=k10rng(c,'sd');const out=[];
  const paper=k10surf(P,0.16),D=k10duo(paper,P),B=k10duo(P.bg,P);
  const px=138,py=54,pw=236,ph=352;
  out.push(`<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="${paper}"/>`);
  let z='M'+px+' '+(py+24);
  for(let i=0;i<=14;i++)z+='L'+k10F(px+i*(pw/14))+' '+k10F(py+(i%2?16:24));
  z+='L'+(px+pw)+' '+py+'L'+px+' '+py+'Z';
  out.push(`<path d="${z}" fill="${k10mix(paper,D.hi,0.14)}"/>`);
  out.push(`<line x1="${px}" y1="${py+30}" x2="${px+pw}" y2="${py+30}" stroke="${D.hi}" stroke-width="0.8" opacity="0.4" stroke-dasharray="3 4"/>`);
  const nm=k10NM(c)||'KEPT';
  out.push(txt(px+pw/2,py+68,nm.slice(0,18),{f:D.hi,fam:'s',w:700,s:fit(nm.slice(0,18),196,0.6,26),an:'middle'}));
  const fx=px+pw/2,fy=py+156;
  const pet=5+(k10tok(c)%4);
  for(let i=0;i<pet;i++)
   out.push(`<ellipse cx="${fx}" cy="${k10F(fy-32)}" rx="13" ry="32" fill="${D.lo}" opacity="0.9" transform="rotate(${k10F(i*(360/pet))} ${fx} ${fy})"/>`);
  out.push(`<circle cx="${fx}" cy="${fy}" r="15" fill="${k10mix(D.hi,D.lo,0.4)}"/>`);
  out.push(`<line x1="${fx}" y1="${fy+16}" x2="${fx}" y2="${fy+64}" stroke="${k10mix(paper,D.hi,0.5)}" stroke-width="4"/>`);
  const NS=clamp(Math.round(Number(p.seeds)||12),4,24);
  const have=clamp(Math.round(NS*(0.4+0.6*(1-k10ratio(c))))+1,1,NS);
  if(p.window!==false){const wx=px+30,wy=py+ph-116,ww=pw-60,wh=64;
   out.push(`<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="4" fill="${P.bg}" opacity="0.5"/>`);
   for(let i=0;i<have;i++){const x=wx+10+r()*(ww-20),y=wy+10+r()*(wh-20);
    out.push(`<ellipse cx="${k10F(x)}" cy="${k10F(y)}" rx="4.6" ry="3" fill="${D.hi}" opacity="0.85" transform="rotate(${k10F(r()*180)} ${k10F(x)} ${k10F(y)})"/>`);}
   out.push(`<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="4" fill="none" stroke="${D.hi}" stroke-width="1" opacity="0.5"/>`);}
  out.push(txt(px+pw/2,py+ph-32,have+' SEEDS  ·  SOW LATER',{f:D.hi,s:10,ls:2.4,an:'middle',op:0.7}));
  out.push(txt(px+pw/2,py+ph-14,'PACKET '+pad3(k10tok(c)),{f:D.lo,s:11,an:'middle',w:700}));
  out.push(k10foot(c,B.hi,B.lo,462));
  return wrap(out.join(''),P.bg);}},

// ================================================================ PEOPLE
{id:'ppl_roll_call',name:'Roll Call',fam:'PEOPLE',tier:1,
 note:'the whole run printed out, with one line underlined',
 params:[{k:'cols',l:'Columns',t:'range',min:2,max:5,d:4},{k:'rows',l:'Rows',t:'range',min:12,max:24,d:20}],
 // varies: where their line falls in the window, and how much of the list is above it
 render(p,c){const P=k10P(c);const out=[];
  const paper=k10surf(P,0.1),D=k10duo(paper,P),B=k10duo(P.bg,P);
  out.push(`<rect x="34" y="34" width="444" height="392" fill="${paper}"/>`);
  const CO=clamp(Math.round(Number(p.cols)||4),2,5),RO=clamp(Math.round(Number(p.rows)||20),12,24);
  const per=CO*RO;
  const tok=k10tok(c),tot=k10tot(c);
  const page=Math.floor((tok-1)/per);
  const start=page*per+1;
  const cw=428/CO;
  out.push(txt(48,58,'PRESENT',{f:D.hi,s:11,ls:5,op:0.6}));
  out.push(txt(462,58,pad3(start)+' TO '+pad3(Math.min(tot,start+per-1)),{f:D.hi,s:9,ls:2,an:'end',op:0.5}));
  out.push(`<line x1="48" y1="66" x2="462" y2="66" stroke="${D.hi}" stroke-width="1.2" opacity="0.5"/>`);
  for(let i=0;i<per;i++){const n=start+i;
   if(n>tot)break;
   const col=Math.floor(i/RO),row=i%RO;
   const x=48+col*cw,y=88+row*Math.min(16,336/RO);
   const mine=n===tok;
   const rr=RNG(hashStr(String(c.seed)+':name:'+n));
   const bw=cw*0.42+rr()*cw*0.3;
   out.push(txt(x,y,pad3(n),{f:mine?D.lo:D.hi,s:8,op:mine?1:0.45,w:mine?700:400}));
   out.push(`<rect x="${k10F(x+30)}" y="${k10F(y-6)}" width="${k10F(bw)}" height="3" rx="1.5" fill="${mine?D.lo:D.hi}" opacity="${mine?1:0.3}"/>`);
   if(mine)out.push(`<line x1="${k10F(x+28)}" y1="${k10F(y+4)}" x2="${k10F(x+34+bw)}" y2="${k10F(y+4)}" stroke="${D.lo}" stroke-width="1.6"/>`);}
  out.push(txt(48,412,'PAGE '+(page+1)+'  ·  '+k10cl(c)+' OF '+tot+' KEPT',{f:D.hi,s:9,ls:2,op:0.5}));
  out.push(k10foot(c,B.hi,B.lo,466));
  return wrap(out.join(''),P.bg);}},

{id:'ppl_thread_between',name:'Threaded To One Other',fam:'PEOPLE',tier:1,
 note:'two pins and a length of thread, picked once and never repicked',
 params:[{k:'others',l:'Other pins',t:'range',min:6,max:60,d:34},{k:'sag',l:'Thread sag',t:'range',min:0,max:60,d:26}],
 // varies: who they are threaded to, where both pins sit, how the thread hangs
 render(p,c){const P=k10P(c);const out=[];
  const B=k10duo(P.bg,P);const board=k10mix(P.bg,B.hi,0.11);
  out.push(`<rect x="24" y="30" width="464" height="400" fill="${board}"/>`);
  out.push(`<rect x="24" y="30" width="464" height="400" fill="none" stroke="${B.hi}" stroke-width="2" opacity="0.3"/>`);
  const er=k10ev(c,'pins');
  const NO=clamp(Math.round(Number(p.others??34)),6,60);
  const shown=clamp(Math.round(k10ratio(c)*NO),2,NO);
  const cols=Math.ceil(Math.sqrt(NO)),rows=Math.ceil(NO/cols);
  const pts=[];
  for(let i=0;i<NO;i++){const gx=i%cols,gy=Math.floor(i/cols);
   pts.push([60+(gx+0.5)*(392/cols)+(er()-0.5)*26,66+(gy+0.5)*(328/rows)+(er()-0.5)*26]);}
  for(let i=0;i<shown;i++)out.push(k10pin(pts[i][0],pts[i][1],k10mix(board,B.hi,0.4),board));
  const tot=k10tot(c),tok=k10tok(c);
  let mate=1+(hashStr(String(c.seed)+':mate:'+tok)%Math.max(1,tot));
  if(mate===tok)mate=tok===tot?Math.max(1,tok-1):tok+1;
  const ai=(tok-1)%NO;
  let bi=(mate-1)%NO;
  if(bi===ai)bi=(ai+Math.max(1,Math.floor(NO/2)))%NO;
  const a=pts[ai],b=pts[bi];
  const sag=clamp(Number(p.sag)||0,0,60);
  const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2+sag;
  out.push(`<path d="M${k10F(a[0])} ${k10F(a[1])}Q${k10F(mx)} ${k10F(my)} ${k10F(b[0])} ${k10F(b[1])}" fill="none" stroke="${B.lo}" stroke-width="2.6" opacity="0.95"/>`);
  out.push(k10pin(a[0],a[1],B.lo,board));
  out.push(k10pin(b[0],b[1],B.lo,board));
  out.push(txt(clamp(a[0],46,420),clamp(a[1]-16,56,414),pad3(tok),{f:B.lo,s:13,an:'middle',w:700}));
  out.push(txt(clamp(b[0],46,420),clamp(b[1]-16,56,414),pad3(mate),{f:B.lo,s:13,an:'middle',w:700,op:0.85}));
  out.push(txt(34,452,'NO '+pad3(tok)+' AND NO '+pad3(mate)+'  ·  '+Math.round(Math.hypot(a[0]-b[0],a[1]-b[1]))+' MM OF THREAD',{f:B.hi,s:10,ls:2,op:0.6}));
  out.push(txt(34,476,k10NM(c)||'MEMORY',{f:B.hi,fam:'a',w:700,s:fit(k10NM(c)||'MEMORY',300,0.62,20)}));
  return wrap(out.join(''),P.bg);}},

{id:'ppl_seating_plan',name:'Seating Plan',fam:'PEOPLE',tier:1,
 note:'somebody decided where everyone sat, and this is where they put you',
 params:[{k:'tables',l:'Tables',t:'range',min:2,max:8,d:6},{k:'seats',l:'Seats each',t:'range',min:4,max:10,d:8}],
 // varies: their table and seat, and how many of the seats around them were taken
 render(p,c){const P=k10P(c);const out=[];
  const paper=k10surf(P,0.1),D=k10duo(paper,P),B=k10duo(P.bg,P);
  out.push(`<rect x="26" y="34" width="460" height="376" fill="${paper}"/>`);
  const NT=clamp(Math.round(Number(p.tables)||6),2,8);
  const NSe=clamp(Math.round(Number(p.seats)||8),4,10);
  const total=NT*NSe;
  const idx=(k10tok(c)-1)%total;
  const myT=Math.floor(idx/NSe),myS=idx%NSe;
  const filled=clamp(Math.round(k10ratio(c)*total),1,total);
  const cols=NT<=4?2:3,rows=Math.ceil(NT/cols);
  const cw=460/cols,ch=376/rows;
  for(let t=0;t<NT;t++){const cx=26+(t%cols)*cw+cw/2,cy=34+Math.floor(t/cols)*ch+ch/2;
   const R=Math.min(cw,ch)*0.24;
   out.push(`<circle cx="${k10F(cx)}" cy="${k10F(cy)}" r="${k10F(R)}" fill="none" stroke="${D.hi}" stroke-width="1.4" opacity="0.5"/>`);
   out.push(txt(cx,cy+5,String(t+1),{f:D.hi,s:14,an:'middle',op:0.5,w:700}));
   for(let s=0;s<NSe;s++){const a=(s/NSe)*Math.PI*2-Math.PI/2;
    const sx=cx+Math.cos(a)*(R+17),sy=cy+Math.sin(a)*(R+17);
    const n=t*NSe+s;const mine=t===myT&&s===myS;
    const took=n<filled;
    out.push(`<circle cx="${k10F(sx)}" cy="${k10F(sy)}" r="8" fill="${mine?D.lo:(took?D.hi:'none')}" stroke="${D.hi}" stroke-width="1" opacity="${mine?1:(took?0.55:0.35)}"/>`);
    if(mine){out.push(`<circle cx="${k10F(sx)}" cy="${k10F(sy)}" r="15" fill="none" stroke="${D.lo}" stroke-width="1.6"/>`);
     out.push(txt(clamp(sx,40,470),clamp(sy-22,46,400),pad3(k10tok(c)),{f:D.lo,s:11,an:'middle',w:700}));}}}
  out.push(txt(30,436,'TABLE '+(myT+1)+'  ·  SEAT '+(myS+1),{f:B.lo,s:14,ls:2.4,w:700}));
  out.push(txt(482,436,filled+' OF '+total+' SEATED',{f:B.hi,s:9,ls:2,an:'end',op:0.55}));
  out.push(txt(30,470,k10NM(c)||'MEMORY',{f:B.hi,fam:'a',w:700,s:fit(k10NM(c)||'MEMORY',300,0.62,20)}));
  const sub=k10SUB(c);
  if(sub)out.push(txt(30,488,sub,{f:B.hi,s:9,ls:2.4,op:0.6}));
  return wrap(out.join(''),P.bg);}},

{id:'ppl_group_portrait',name:'Group Portrait',fam:'PEOPLE',tier:1,
 note:'everyone who turned up, in rows, with your face the only one drawn from a wallet',
 params:[{k:'rows',l:'Rows',t:'range',min:2,max:5,d:4},{k:'cap',l:'Heads shown',t:'range',min:12,max:60,d:44}],
 // varies: which row they ended up in, where they stood, and the crowd behind them
 render(p,c){const P=k10P(c);const out=[];
  const B=k10duo(P.bg,P);const er=k10ev(c,'grp');
  out.push(`<rect x="0" y="0" width="512" height="512" fill="${k10mix(P.bg,B.hi,0.06)}"/>`);
  const RO=clamp(Math.round(Number(p.rows)||4),2,5);
  const cap=clamp(Math.round(Number(p.cap)||44),12,60);
  const n=k10crowd(c,cap);
  const mine=(k10tok(c)-1)%n;
  const perRow=Math.ceil(n/RO);
  let myRow=0,myCol=0;
  for(let i=0;i<n;i++){const row=Math.floor(i/perRow),col=i%perRow;
   if(i===mine){myRow=row;myCol=col;}}
  for(let row=RO-1;row>=0;row--){
   const inRow=Math.min(perRow,Math.max(0,n-row*perRow));
   if(inRow<=0)continue;
   const y=136+row*68;
   const sc=0.78+row*0.1;
   const gap=Math.min(66,420/Math.max(1,inRow));
   const x0=256-(inRow-1)*gap/2;
   for(let col=0;col<inRow;col++){const i=row*perRow+col;
    const x=x0+col*gap+(er()-0.5)*5;
    const isMine=i===mine;
    const f=isMine?B.lo:k10mix(P.bg,B.hi,0.24+er()*0.2);
    const hr=13*sc;
    out.push(`<path d="M${k10F(x-hr*1.5)} ${k10F(y+hr*3.1)}q0 ${k10F(-hr*1.7)} ${k10F(hr*1.5)} ${k10F(-hr*1.7)}q${k10F(hr*1.5)} 0 ${k10F(hr*1.5)} ${k10F(hr*1.7)}Z" fill="${f}"/>`);
    out.push(`<circle cx="${k10F(x)}" cy="${k10F(y)}" r="${k10F(hr)}" fill="${f}"/>`);
    if(isMine){out.push(`<g opacity="0.95">${identicon(c.wallet,x-hr*0.8,y-hr*0.8,hr*1.6,4,P.bg,k10mix(P.bg,B.hi,0.3))}</g>`);
     out.push(`<circle cx="${k10F(x)}" cy="${k10F(y)}" r="${k10F(hr+7)}" fill="none" stroke="${B.lo}" stroke-width="1.6"/>`);
     out.push(txt(clamp(x,30,482),k10F(y-hr-14),pad3(k10tok(c)),{f:B.lo,s:11,an:'middle',w:700}));}}}
  out.push(k10plate(0,436,512,76,P.bg,0.9));
  out.push(txt(30,424,'ROW '+(myRow+1)+' OF '+RO+'  ·  '+n+' IN FRAME',{f:B.hi,s:10,ls:2.4,op:0.6}));
  out.push(k10foot(c,B.hi,B.lo,470));
  return wrap(out.join(''),P.bg);}},

{id:'ppl_stood_near',name:'Who You Stood Near',fam:'PEOPLE',tier:1,
 note:'four numbers you never learned, and how close each of them got',
 params:[{k:'rings',l:'Distance rings',t:'range',min:2,max:5,d:4},{k:'near',l:'Named neighbours',t:'range',min:2,max:6,d:4}],
 // varies: who ended up near them, and the distances, both fixed at claim
 render(p,c){const P=k10P(c);const out=[];
  const B=k10duo(P.bg,P);const er=k10ev(c,'near');
  out.push(`<rect x="0" y="0" width="512" height="512" fill="${k10mix(P.bg,B.hi,0.05)}"/>`);
  const cx=252,cy=228;
  const NR=clamp(Math.round(Number(p.rings)||4),2,5);
  for(let i=1;i<=NR;i++)out.push(`<circle cx="${cx}" cy="${cy}" r="${k10F(i*(176/NR))}" fill="none" stroke="${B.hi}" stroke-width="1" opacity="0.22" stroke-dasharray="3 6"/>`);
  const tot=k10tot(c),tok=k10tok(c);
  const far=clamp(k10crowd(c,60),1,60);
  for(let i=0;i<far;i++){const a=er()*Math.PI*2,rr=60+er()*220;
   out.push(`<circle cx="${k10F(cx+Math.cos(a)*rr)}" cy="${k10F(cy+Math.sin(a)*rr*0.86)}" r="2.4" fill="${B.hi}" opacity="${k10F(0.14+er()*0.2)}"/>`);}
  const NN=clamp(Math.round(Number(p.near)||4),2,6);
  const nr=RNG(hashStr(String(c.seed)+':near:'+tok));
  for(let i=0;i<NN;i++){
   let who=1+(hashStr(String(c.seed)+':n'+i+':'+tok)%Math.max(1,tot));
   if(who===tok)who=tok===tot?Math.max(1,tok-1):tok+1;
   const a=nr()*Math.PI*2,rr=44+nr()*128;
   const x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr*0.86;
   out.push(`<line x1="${cx}" y1="${cy}" x2="${k10F(x)}" y2="${k10F(y)}" stroke="${B.hi}" stroke-width="0.8" opacity="0.35"/>`);
   out.push(`<circle cx="${k10F(x)}" cy="${k10F(y)}" r="6" fill="${B.hi}" opacity="0.8"/>`);
   out.push(txt(clamp(x,26,470),clamp(y-13,40,410),pad3(who),{f:B.hi,s:10,an:'middle',op:0.8}));
   out.push(txt(clamp(x,26,470),clamp(y+22,50,420),Math.round(rr/3)+' STEPS',{f:B.hi,s:8,an:'middle',op:0.4}));}
  out.push(`<circle cx="${cx}" cy="${cy}" r="11" fill="${B.lo}"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="19" fill="none" stroke="${B.lo}" stroke-width="1.6"/>`);
  out.push(txt(cx+28,cy+5,'YOU  ·  '+pad3(tok),{f:B.lo,s:12,w:700}));
  out.push(k10plate(0,436,512,76,P.bg,0.9));
  out.push(txt(30,424,NN+' STOOD CLOSE ENOUGH TO COUNT',{f:B.hi,s:10,ls:2.4,op:0.6}));
  out.push(k10foot(c,B.hi,B.lo,470));
  return wrap(out.join(''),P.bg);}},

{id:'ppl_before_after',name:'Before You, After You',fam:'PEOPLE',tier:1,
 note:'the one who kept it just before, and the one who kept it just after',
 params:[{k:'marks',l:'Mark size',t:'range',min:70,max:130,d:104},{k:'rule',l:'Base rule',t:'toggle',d:true}],
 // varies: the two neighbours, and whether either of them exists yet
 render(p,c){const P=k10P(c);const out=[];
  const B=k10duo(P.bg,P);
  const tok=k10tok(c),tot=k10tot(c);
  const S=clamp(Math.round(Number(p.marks)||104),70,130);
  const slots=[{n:tok-1,l:'BEFORE',ok:tok>1},{n:tok,l:'THIS ONE',ok:true},{n:tok+1,l:'AFTER',ok:tok<tot}];
  slots.forEach((s,i)=>{const cx=112+i*144,cy=224;
   const me=i===1;const sz=me?S:S*0.7;
   const f=me?B.lo:k10mix(P.bg,B.hi,0.34);
   if(s.ok){const seedw=me?(c.wallet||'0x0'):(String(c.seed)+':who:'+s.n);
    out.push(`<rect x="${k10F(cx-sz/2-8)}" y="${k10F(cy-sz/2-8)}" width="${k10F(sz+16)}" height="${k10F(sz+16)}" fill="${k10mix(P.bg,B.hi,0.08)}"/>`);
    out.push(`<g opacity="${me?1:0.7}">${identicon(seedw,cx-sz/2,cy-sz/2,sz,5,f,me?k10mix(B.lo,B.hi,0.5):B.hi)}</g>`);
    out.push(txt(cx,cy+sz/2+30,pad3(s.n),{f:me?B.lo:B.hi,s:me?17:13,an:'middle',w:700,op:me?1:0.8}));}
   else {out.push(`<rect x="${k10F(cx-sz/2-8)}" y="${k10F(cy-sz/2-8)}" width="${k10F(sz+16)}" height="${k10F(sz+16)}" fill="none" stroke="${B.hi}" stroke-width="1.2" opacity="0.35" stroke-dasharray="5 6"/>`);
    out.push(txt(cx,cy+4,s.n<1?'NOBODY':'NOT YET',{f:B.hi,s:11,ls:2,an:'middle',op:0.5}));}
   out.push(txt(cx,cy-sz/2-24,s.l,{f:me?B.lo:B.hi,s:9,ls:3,an:'middle',op:me?0.9:0.5}));});
  if(p.rule!==false)out.push(`<line x1="40" y1="330" x2="472" y2="330" stroke="${B.hi}" stroke-width="1" opacity="0.3"/>`);
  out.push(txt(256,362,'A RUN IS A QUEUE THAT ALREADY HAPPENED',{f:B.hi,s:9,ls:3,an:'middle',op:0.45}));
  out.push(txt(256,392,k10cl(c)+' OF '+tot+' KEPT',{f:B.hi,s:10,ls:2.4,an:'middle',op:0.6}));
  out.push(k10foot(c,B.hi,B.lo,462));
  return wrap(out.join(''),P.bg);}},

{id:'ppl_signature_sheet',name:'Signature Sheet',fam:'PEOPLE',tier:1,
 note:'twenty four ruled slots on the sheet, and one of them has your hand on it',
 params:[{k:'cols',l:'Columns',t:'range',min:2,max:4,d:3},{k:'rows',l:'Rows',t:'range',min:5,max:9,d:8}],
 // varies: their slot, their signature, and how many slots were still empty
 render(p,c){const P=k10P(c);const out=[];
  const paper=k10surf(P,0.11),D=k10duo(paper,P),B=k10duo(P.bg,P);
  out.push(`<rect x="30" y="32" width="452" height="392" fill="${paper}"/>`);
  const CO=clamp(Math.round(Number(p.cols)||3),2,4),RO=clamp(Math.round(Number(p.rows)||8),5,9);
  const per=CO*RO;
  const tok=k10tok(c),tot=k10tot(c);
  const page=Math.floor((tok-1)/per),start=page*per+1;
  const filled=k10cl(c);
  out.push(txt(46,58,'SIGN HERE',{f:D.hi,s:11,ls:5,op:0.6}));
  out.push(txt(466,58,'SHEET '+(page+1),{f:D.hi,s:9,ls:2,an:'end',op:0.5}));
  out.push(`<line x1="46" y1="66" x2="466" y2="66" stroke="${D.hi}" stroke-width="1.2" opacity="0.5"/>`);
  const cw=420/CO,rh=336/RO;
  for(let i=0;i<per;i++){const n=start+i;
   const col=i%CO,row=Math.floor(i/CO);
   const x=46+col*cw,y=92+row*rh;
   const mine=n===tok,taken=n<=filled&&n<=tot,exists=n<=tot;
   out.push(`<line x1="${k10F(x)}" y1="${k10F(y+16)}" x2="${k10F(x+cw-22)}" y2="${k10F(y+16)}" stroke="${D.hi}" stroke-width="0.8" opacity="${exists?0.4:0.15}"/>`);
   out.push(txt(x,y+28,exists?pad3(n):'',{f:mine?D.lo:D.hi,s:8,op:mine?1:0.4,w:mine?700:400}));
   if(!exists)continue;
   if(mine||taken){const rr=mine?k10wal(c,'sig'):RNG(hashStr(String(c.seed)+':sig:'+n));
    const w=cw*0.5+rr()*cw*0.32;
    out.push(`<path d="${k10script(rr,x+6,y+12,w,12,Math.max(3,Math.round(w/22)))}" fill="none" stroke="${mine?D.lo:D.hi}" stroke-width="${mine?2.2:1.5}" stroke-linecap="round" opacity="${mine?1:0.45}"/>`);}
   if(mine)out.push(`<rect x="${k10F(x-8)}" y="${k10F(y-12)}" width="${k10F(cw-6)}" height="${k10F(rh-4)}" fill="none" stroke="${D.lo}" stroke-width="1.4" opacity="0.8"/>`);}
  out.push(txt(46,412,filled+' SIGNED  ·  '+Math.max(0,tot-filled)+' SLOTS STILL RULED AND EMPTY',{f:D.hi,s:9,ls:2,op:0.5}));
  out.push(k10foot(c,B.hi,B.lo,466));
  return wrap(out.join(''),P.bg);}},

];
