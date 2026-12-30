// MEMORIES renderer engine, expansion pack 7: SOUND AND CROWD.
//
// Fifty directions about what a room full of people sounds and feels like.
// Seven families: the signal itself (SOUND), the way it gets written down
// (NOTATION), the bodies making it (CROWD), the way it travels (BROADCAST),
// the way it rings (RESONANCE), the way it was cut and kept (RECORD), and the
// voices in it (VOICE).
//
// WHAT THE EVENT OWNS AND WHAT THE TOKEN OWNS
//   The event owns the night: the palette, the running order, the room, the callsign,
//   the shape of the envelope. Every one of those is seeded from c.seed alone,
//   so all three hundred people who were there are holding the same night.
//   The token owns the person: which frequency band is lit, where in the crowd
//   they stood, which track they caught, their place in the queue, which
//   harmonic answered them. That split is what makes a run read as a family
//   rather than as three hundred copies or three hundred strangers.
//
// THREE THINGS THIS PACK IS CAREFUL ABOUT
//   1. Determinism. Nothing reads a clock. Time comes from hourOf(c), which is
//      the hour the token was claimed, recorded once and never updated.
//   2. Budget. A crowd is thousands of marks. Every field below merges its
//      runs into a handful of paths rather than emitting a node per body.
//   3. Creator copy. Names arrive at one character and at forty. Every string
//      is sized with fit() and clamped into the frame.
import {txt, wrap, fit, pad3, ri, pick, clamp, RNG, hashStr, esc, identicon, barcode, perfRow, tornPath, ringText, lumFn} from './core.js';
import {mix as _mix, shade as _shade, luma as _luma, readable as _readable, hourOf, daylight, hhmm, pad2, geoOf, coordLabel, hasGeo, noise2d, contours, linGrad, radGrad, uid, hoverable} from './helpers2.js';

// ------------------------------------------------------------ local tools
/// A creator can hand us '#fff' as easily as '#ffffff'. Normalise once here so
/// the colour helpers never see a length they cannot parse, which is how a
/// palette quietly turns into NaN halfway down a gradient.
const HX7 = (h) => {
  const s = String(h == null ? '' : h).trim().replace('#', '');
  if (/^[0-9a-fA-F]{3}$/.test(s)) return '#' + s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  if (/^[0-9a-fA-F]{6}$/.test(s)) return '#' + s;
  if (/^[0-9a-fA-F]{8}$/.test(s)) return '#' + s.slice(0, 6);
  return '#808080';
};
const mix7 = (a, b, t) => _mix(HX7(a), HX7(b), t);
const shade7 = (a, t) => _shade(HX7(a), t);
const luma7 = (a) => _luma(HX7(a));
const read7 = (g, a, b) => _readable(HX7(g), HX7(a), HX7(b));

const F7 = (n) => (Number.isFinite(n) ? Math.round(n * 10) / 10 : 0);
const I7 = (n) => (Number.isFinite(n) ? Math.round(n) : 0);
const up7 = (s) => String(s == null ? '' : s).toUpperCase();
const num7 = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);

/// A private stream of randomness, so two systems inside one render cannot
/// pull each other out of alignment.
const rng7 = (c, t) => RNG(hashStr(String(c.seed) + ':' + String(c.token) + ':' + t));
/// Seeded from the event alone: the things everybody who was there shares.
const rngE7 = (c, t) => RNG(hashStr(String(c.seed) + ':' + t));
/// A private smooth field, same idea.
const nz7 = (c, t) => noise2d(hashStr(String(c.seed) + ':' + String(c.token) + ':' + t));
/// A number in 0..n-1 keyed to the holder rather than to the token index, so
/// the lit element is provably this wallet's and not just a counter.
const wpick7 = (c, t, n) => hashStr(t + ':' + String(c.wallet) + ':' + String(c.token)) % Math.max(1, n);

/// Twenty bytes out of the wallet. Initial conditions with a provenance.
function wbytes7(c) {
  const h = String(c.wallet || '').replace(/^0x/i, '');
  const o = [];
  for (let i = 0; i + 1 < h.length && o.length < 20; i += 2) {
    const v = parseInt(h.slice(i, i + 2), 16);
    o.push(Number.isFinite(v) ? v : 0);
  }
  while (o.length < 20) o.push(0);
  return o;
}
/// How full the room is. Guarded against a zero or missing supply.
const ratio7 = (c) => clamp((c.claims || 0) / Math.max(1, c.total || c.claims || 1), 0, 1);

// ------------------------------------------------------------- primitives
const arcPt7 = (cx, cy, r, deg) => [cx + r * Math.cos(deg * Math.PI / 180), cy + r * Math.sin(deg * Math.PI / 180)];
/// One arc as a path string. Used by every dial, meter and polar plot here.
function arcD7(cx, cy, r, a0, a1) {
  const p = arcPt7(cx, cy, r, a0), q = arcPt7(cx, cy, r, a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0, sweep = a1 > a0 ? 1 : 0;
  return 'M' + F7(p[0]) + ' ' + F7(p[1]) + 'A' + F7(r) + ' ' + F7(r) + ' 0 ' + large + ' ' + sweep + ' ' + F7(q[0]) + ' ' + F7(q[1]);
}
/// A circle as path data, so a thousand of them can share one node.
const dotD7 = (x, y, r) =>
  'M' + F7(x - r) + ' ' + F7(y) + 'a' + F7(r) + ' ' + F7(r) + ' 0 1 0 ' + F7(2 * r) + ' 0a' + F7(r) + ' ' + F7(r) + ' 0 1 0 ' + F7(-2 * r) + ' 0';
const rectD7 = (x, y, w, h) => 'M' + F7(x) + ' ' + F7(y) + 'h' + F7(w) + 'v' + F7(h) + 'h' + F7(-w) + 'Z';
const plate7 = (x, y, w, h, fill, op) =>
  `<rect x="${I7(x)}" y="${I7(y)}" width="${I7(w)}" height="${I7(h)}" fill="${fill}"${op == null ? '' : ` opacity="${op}"`}/>`;
const hair7 = (x1, y1, x2, y2, s, w, op) =>
  `<line x1="${F7(x1)}" y1="${F7(y1)}" x2="${F7(x2)}" y2="${F7(y2)}" stroke="${s}" stroke-width="${w == null ? 1 : w}"${op == null ? '' : ` opacity="${op}"`}/>`;
const sp7 = (d, s, w, op, cap) =>
  d ? `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}"${cap ? ` stroke-linecap="${cap}"` : ''}${op == null ? '' : ` opacity="${op}"`}/>` : '';
const fp7 = (d, f, op) => (d ? `<path d="${d}" fill="${f}"${op == null ? '' : ` opacity="${op}"`}/>` : '');

/// The credit line, left aligned. A forty character name and a one character
/// name both land inside the frame because the size is computed, never fixed.
function foot7(c, ink, y, accent) {
  const yy = y == null ? 468 : y;
  const nm = up7(c.name || 'MEMORY');
  const sub = [c.date, c.place].filter(Boolean).join('  ·  ').toUpperCase();
  return txt(28, yy, nm, {f: ink, fam: 'a', w: 700, s: fit(nm, 300, 0.62, 20)})
    + (sub ? txt(28, yy + 17, sub, {f: ink, s: 8.5, ls: 2.2, op: 0.62}) : '')
    + txt(484, yy + 1, 'NO ' + pad3(c.token), {f: accent || c.accent, s: 12, an: 'end', w: 700});
}
/// The centred variant, for pieces built on an axis.
function footC7(c, ink, y, accent) {
  const nm = up7(c.name || 'MEMORY');
  const sub = [c.date, c.place].filter(Boolean).join('  ·  ').toUpperCase();
  return txt(256, y, nm, {f: ink, fam: 'a', w: 700, s: fit(nm, 340, 0.60, 19), an: 'middle'})
    + (sub ? txt(256, y + 16, sub, {f: ink, s: 8.5, ls: 2.4, op: 0.6, an: 'middle'}) : '')
    + txt(256, y + 31, 'NO ' + pad3(c.token) + ' OF ' + I7(c.total || c.claims || 1), {f: accent || c.accent, s: 9, ls: 1.6, an: 'middle'});
}
/// A small caps label with a rule under it. The section head of this pack.
function head7(x, y, s, ink, accent, w) {
  return txt(x, y, s, {f: ink, s: 9.5, ls: 3.4, w: 700})
    + hair7(x, y + 7, x + (w || 120), y + 7, accent, 1, 0.5);
}

/// A stave: five lines, returned as one path.
function stave7(x, y, w, gap, stroke, op) {
  let d = '';
  for (let i = 0; i < 5; i++) d += 'M' + F7(x) + ' ' + F7(y + i * gap) + 'h' + F7(w);
  return sp7(d, stroke, 1, op == null ? 0.8 : op);
}
/// A hand built treble clef. Four moves: tail, loop, crook, head.
function clefG7(x, y, s, fill) {
  const d = 'M0 0c-6 -10 -15 -12 -21 -5c-7 8 -2 19 8 22c15 5 29 -6 30 -22c1 -18 -13 -29 -23 -37'
    + 'c-9 -8 -15 -18 -11 -29c3 -9 12 -13 17 -7c8 9 5 27 -3 41c-9 15 -21 29 -21 46c0 14 9 24 21 27';
  return `<path d="${d}" transform="translate(${F7(x)} ${F7(y)}) scale(${F7(s)})" fill="none" stroke="${fill}" stroke-width="${F7(3 / Math.max(0.05, s))}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
/// A sharp and a flat, drawn rather than typed, so no font is required.
function sharpG7(x, y, s, fill) {
  return sp7('M' + F7(x - s * 0.3) + ' ' + F7(y - s) + 'v' + F7(s * 2) + 'M' + F7(x + s * 0.3) + ' ' + F7(y - s * 1.2) + 'v' + F7(s * 2)
    + 'M' + F7(x - s * 0.8) + ' ' + F7(y - s * 0.25) + 'l' + F7(s * 1.6) + ' ' + F7(-s * 0.4)
    + 'M' + F7(x - s * 0.8) + ' ' + F7(y + s * 0.55) + 'l' + F7(s * 1.6) + ' ' + F7(-s * 0.4), fill, F7(s * 0.24), 1, 'round');
}
function flatG7(x, y, s, fill) {
  return sp7('M' + F7(x - s * 0.4) + ' ' + F7(y - s * 1.4) + 'v' + F7(s * 2.2)
    + 'c' + F7(s * 0.3) + ' ' + F7(-s * 0.7) + ' ' + F7(s * 1.2) + ' ' + F7(-s * 0.4) + ' ' + F7(s * 0.5) + ' ' + F7(s * 0.35)
    + 'c' + F7(-s * 0.3) + ' ' + F7(s * 0.2) + ' ' + F7(-s * 0.7) + ' ' + F7(s * 0.4) + ' ' + F7(-s * 0.5) + ' ' + F7(s * 0.5), fill, F7(s * 0.24), 1, 'round');
}
/// One notehead with an optional stem. Filled or open.
function note7(x, y, r, fill, stemDir, open) {
  const nh = `<ellipse cx="${F7(x)}" cy="${F7(y)}" rx="${F7(r * 1.22)}" ry="${F7(r)}" fill="${open ? 'none' : fill}" stroke="${fill}" stroke-width="${F7(r * 0.42)}" transform="rotate(-18 ${F7(x)} ${F7(y)})"/>`;
  const sx = x + (stemDir > 0 ? r * 1.15 : -r * 1.15);
  const st = stemDir ? hair7(sx, y, sx, y - stemDir * r * 6.4, fill, F7(r * 0.36)) : '';
  return nh + st;
}

/// The house word bank. Two word titles, no proper nouns, so a setlist reads
/// like a setlist without ever pretending to be a real one.
const W1_7 = ['SLOW', 'NIGHT', 'PAPER', 'IRON', 'GLASS', 'QUIET', 'LONG', 'FIRST', 'LAST', 'OPEN', 'WHITE', 'RIVER', 'HOLLOW', 'BRIGHT', 'SALT', 'WIRE', 'BLUE', 'HALF'];
const W2_7 = ['ROOM', 'LIGHT', 'HANDS', 'ENGINE', 'WEATHER', 'HOURS', 'SIGNAL', 'GARDEN', 'STATIC', 'MORNING', 'FLOOR', 'WINDOW', 'CHORUS', 'TRAIN', 'FIRE', 'RADIO', 'TIDE', 'ANSWER'];
/// The night's running order. Seeded from the event only: everyone who was
/// there heard the same songs in the same order.
function setlist7(c, n) {
  const r = rngE7(c, 'setlist');
  const out = [];
  for (let i = 0; i < n; i++) out.push(pick(r, W1_7) + ' ' + pick(r, W2_7));
  return out;
}
/// Minutes and seconds for a track length, seeded the same way.
const mmss7 = (r) => pad2(ri(r, 2, 7)) + ':' + pad2(ri(r, 0, 59));
/// A frequency label that reads like one.
const hz7 = (hz) => (hz >= 1000 ? F7(hz / 1000) + 'k' : I7(hz) + '');

export const DIRECTIONS_PACK7 = [

// ================================================================== SOUND
{id:'snd_night_waveform',name:'Waveform Of A Night',fam:'SOUND',tier:1,
 note:'the whole night rendered end to end, with the minute this token was kept struck through it',
 params:[{k:'bars',l:'Bars',t:'range',min:64,max:160,d:128},{k:'mirror',l:'Mirrored',t:'toggle',d:true},{k:'ruler',l:'Hour ruler',t:'toggle',d:true}],
 // varies: the struck minute is keyed to the wallet, so every holder marks a different moment of the same envelope
 render(p,c){const out=[];const n=nz7(c,'nw');
  const N=clamp(I7(num7(p.bars,128)),64,160);
  const X0=36,W=440,bw=W/N,cy=250,H=100;
  const mark=wpick7(c,'nw',N);
  out.push(plate7(0,132,512,236,mix7(c.bg,c.ink,0.06)));
  out.push(hair7(X0,cy,X0+W,cy,c.ink,0.6,0.45));
  let d='';
  for(let i=0;i<N;i++){if(i===mark)continue;
   const u=i/Math.max(1,N-1);
   const env=0.14+0.86*Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(u,0.8))),0.66);
   const a=clamp(env*(0.26+0.74*n(u*7.4,0.5))*H,1.6,H);
   const x=X0+i*bw+bw*0.5;
   d+='M'+F7(x)+' '+F7(cy-a)+'V'+F7(cy+(p.mirror===false?0:a));}
  out.push(sp7(d,c.ink,F7(Math.max(0.9,bw*0.6)),0.8));
  const um=mark/Math.max(1,N-1);
  const am=clamp((0.14+0.86*Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(um,0.8))),0.66))*(0.26+0.74*n(um*7.4,0.5))*H,10,H);
  const mx=X0+mark*bw+bw*0.5;
  out.push(hair7(mx,140,mx,360,c.accent,0.7,0.5));
  out.push(sp7('M'+F7(mx)+' '+F7(cy-am)+'V'+F7(cy+am),c.accent,F7(Math.max(1.6,bw*0.9)),1,'round'));
  out.push(txt(clamp(mx,44,468),132,hhmm(c),{f:c.accent,s:11,ls:1.6,an:mx>430?'end':(mx<70?'start':'middle'),w:700}));
  if(p.ruler!==false){const h0=(hourOf(c)-Math.round(um*5)+24)%24;
   let td='';for(let k=0;k<=5;k++){const x=X0+W*k/5;td+='M'+F7(x)+' 368v7';
    out.push(txt(clamp(x,30,482),388,pad2((h0+k)%24)+':00',{f:c.ink,s:8,ls:1.2,an:'middle',op:0.55}));}
   out.push(sp7(td,c.ink,1,0.5));}
  out.push(head7(28,116,'ONE NIGHT, END TO END',c.ink,c.accent,180));
  out.push(foot7(c,c.ink,462));
  return wrap(out.join(''),c.bg);}},

{id:'snd_spectrogram',name:'Spectrogram',fam:'SOUND',tier:1,
 note:'time across, frequency up7, energy as tone; the holder owns one band of it',
 params:[{k:'cols',l:'Time slices',t:'range',min:28,max:56,d:46},{k:'steps',l:'Tone steps',t:'range',min:3,max:6,d:5},{k:'labels',l:'Frequency scale',t:'toggle',d:true}],
 // varies: which frequency band is boxed and named comes from the wallet, the energy field from the token
 render(p,c){const out=[];const n=nz7(c,'sg');
  const COLS=clamp(I7(num7(p.cols,46)),28,56),ROWS=24;
  const X0=64,Y0=110,W=404,H=286,cw=W/COLS,ch=H/ROWS;
  const S=clamp(I7(num7(p.steps,5)),3,6);
  const band=wpick7(c,'sg',ROWS);
  const cols=[];for(let k=0;k<S;k++)cols.push(mix7(c.ink,c.accent,k/Math.max(1,S-1)));
  out.push(plate7(X0,Y0,W,H,mix7(c.bg,c.ink,0.08)));
  const runs=[];for(let k=0;k<S;k++)runs.push('');
  for(let j=0;j<ROWS;j++){let cur=-1,st=0;
   for(let i=0;i<=COLS;i++){
    let q=-1;
    if(i<COLS){const u=i/COLS,v=j/ROWS;
     let a=n(u*6.1,v*4.3)*0.68+n(u*13.4,v*9.1)*0.32;
     a*=(0.44+0.56*(1-v))*(0.34+0.66*Math.sin(Math.PI*clamp(u*1.04,0,1)));
     q=clamp(Math.floor(a*S*1.75),0,S-1);}
    if(q!==cur){if(cur>0)runs[cur]+=rectD7(X0+st*cw,Y0+(ROWS-1-j)*ch,(i-st)*cw,ch);cur=q;st=i;}}}
  for(let k=1;k<S;k++)out.push(fp7(runs[k],cols[k],F7(0.32+0.68*k/Math.max(1,S-1))));
  const by=Y0+(ROWS-1-band)*ch;
  out.push(`<rect x="${F7(X0-3)}" y="${F7(by-1.5)}" width="${F7(W+6)}" height="${F7(ch+3)}" fill="none" stroke="${c.accent}" stroke-width="1.6"/>`);
  const hz=I7(31*Math.pow(2,band*11/ROWS));
  out.push(txt(X0+W+6,by+ch*0.5+3,hz7(hz),{f:c.accent,s:9,w:700}));
  if(p.labels!==false){for(let k=0;k<=5;k++){const j=Math.round(k*(ROWS-1)/5);
    out.push(txt(X0-8,Y0+(ROWS-1-j)*ch+ch*0.6+2,hz7(I7(31*Math.pow(2,j*11/ROWS)))+'Hz',{f:c.ink,s:7.5,an:'end',op:0.55}));}}
  out.push(head7(64,90,'SPECTROGRAM, ONE SET',c.ink,c.accent,160));
  out.push(txt(468,90,'YOUR BAND',{f:c.accent,s:8,ls:2,an:'end',op:0.9}));
  out.push(foot7(c,c.ink,446));
  return wrap(out.join(''),c.bg);}},

{id:'snd_vu_pair',name:'A Pair Of VU Meters',fam:'SOUND',tier:1,
 note:'the needles stopped where they were when this one was kept, and they stay there',
 params:[{k:'case',l:'Case',t:'toggle',d:true},{k:'redzone',l:'Red zone',t:'toggle',d:true},{k:'peak',l:'Peak lamp',t:'toggle',d:true}],
 // varies: left and right levels are separate draws off the token, so no two pairs sit the same
 render(p,c){const out=[];const r=rng7(c,'vu');
  const lv=[0.34+r()*0.62,0.34+r()*0.62];
  const hot=c.rarity==='LEGENDARY'||c.rarity==='EPIC';
  if(p.case!==false){out.push(plate7(28,96,456,268,shade7(c.bg,luma7(c.bg)>0.5?-0.06:0.1)));
   out.push(`<rect x="28" y="96" width="456" height="268" fill="none" stroke="${c.ink}" stroke-width="1.4" opacity="0.5"/>`);}
  ['L','R'].forEach((ch,k)=>{const cx=142+k*228,cy=300,R=104;
   out.push(plate7(cx-98,cy-118,196,140,mix7(c.bg,c.accent,0.09)));
   out.push(sp7(arcD7(cx,cy,R,-146,-34),c.ink,1.4,0.75));
   if(p.redzone!==false)out.push(sp7(arcD7(cx,cy,R,-58,-34),c.accent,3.4,0.95));
   let td='';for(let i=0;i<=8;i++){const a=-146+i*14;const p0=arcPt7(cx,cy,R-(i%2?5:9),a),p1=arcPt7(cx,cy,R,a);
    td+='M'+F7(p0[0])+' '+F7(p0[1])+'L'+F7(p1[0])+' '+F7(p1[1]);}
   out.push(sp7(td,c.ink,1,0.6));
   ['-20','-10','-3','0','+3'].forEach((s,i)=>{const p0=arcPt7(cx,cy,R-19,-146+i*28);
    out.push(txt(p0[0],p0[1]+3,s,{f:c.ink,s:7.5,an:'middle',op:0.7}));});
   const ang=-146+112*clamp(lv[k],0,1);const tip=arcPt7(cx,cy,R-4,ang),tail=arcPt7(cx,cy,-16,ang);
   out.push(hair7(tail[0],tail[1],tip[0],tip[1],c.accent,2.2));
   out.push(`<circle cx="${cx}" cy="${cy}" r="5" fill="${c.ink}"/>`);
   out.push(txt(cx,cy-114,ch,{f:c.ink,s:11,ls:2,an:'middle',w:700,op:0.85}));
   out.push(txt(cx,cy+32,(lv[k]>0.78?'+':'')+F7((lv[k]-0.78)*26)+' VU',{f:c.ink,s:8.5,an:'middle',op:0.7}));});
  if(p.peak!==false){out.push(`<circle cx="256" cy="128" r="7" fill="${hot?c.accent:mix7(c.bg,c.ink,0.28)}"/>`);
   out.push(txt(256,148,'PEAK',{f:c.ink,s:7.5,ls:2,an:'middle',op:hot?0.95:0.45}));}
  out.push(foot7(c,c.ink,446));
  return wrap(out.join(''),c.bg);}},

{id:'snd_db_bloom',name:'Decibel Bloom',fam:'SOUND',tier:1,
 note:'loudness falling off from the stack, with the ring this one stood on named',
 params:[{k:'rings',l:'Rings',t:'range',min:6,max:14,d:10},{k:'petals',l:'Petals',t:'toggle',d:true},{k:'scale',l:'Numbered',t:'toggle',d:true}],
 // varies: distance from the source is the token's, so the lit ring and the dB reading move with it
 render(p,c){const out=[];const r=rng7(c,'db');
  const cx=256,cy=250,N=clamp(I7(num7(p.rings,10)),6,14);
  const gid=uid(c,'dbg');
  out.push(`<defs>${radGrad(gid,[[0,c.accent,0.5],[0.45,c.accent,0.14],[1,c.bg,0]],0.5,0.5,0.5)}</defs>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="196" fill="url(#${gid})"/>`);
  const mine=1+wpick7(c,'db',N-1);
  for(let i=1;i<=N;i++){const rr=18+i*(178/N);
   const lit=i===mine;
   out.push(`<circle cx="${cx}" cy="${cy}" r="${F7(rr)}" fill="none" stroke="${lit?c.accent:c.ink}" stroke-width="${lit?2.2:0.9}" opacity="${lit?1:F7(0.5-0.024*i)}"${lit?'':' stroke-dasharray="3 6"'}/>`);
   if(p.scale!==false&&(lit||i%3===0)){const lp=arcPt7(cx,cy,rr,236+i*8);out.push(txt(lp[0],lp[1],I7(112-i*5)+' dB',{f:lit?c.accent:c.ink,s:lit?9.5:7.5,op:lit?1:0.5,w:lit?700:400,an:'middle'}));}}
  if(p.petals!==false){let d='';for(let k=0;k<18;k++){const a=k*20+((c.token*7)%20);
   const p0=arcPt7(cx,cy,20,a),p1=arcPt7(cx,cy,20+r()*176,a);
   d+='M'+F7(p0[0])+' '+F7(p0[1])+'L'+F7(p1[0])+' '+F7(p1[1]);}
   out.push(sp7(d,c.ink,0.7,0.28));}
  out.push(`<circle cx="${cx}" cy="${cy}" r="13" fill="${c.accent}"/>`);
  out.push(txt(cx,cy+4,'PA',{f:c.bg,s:9,an:'middle',w:700}));
  const ma=(hashStr('ang:'+String(c.wallet))%360);const mp=arcPt7(cx,cy,18+mine*(178/N),ma);
  out.push(`<circle cx="${F7(mp[0])}" cy="${F7(mp[1])}" r="5.5" fill="${c.bg}" stroke="${c.accent}" stroke-width="2.4"/>`);
  out.push(head7(28,72,'DECIBEL BLOOM',c.ink,c.accent,132));
  out.push(txt(484,72,I7(112-mine*5)+' dB WHERE YOU STOOD',{f:c.accent,s:8.5,ls:1.2,an:'end'}));
  out.push(foot7(c,c.ink,466));
  return wrap(out.join(''),c.bg);}},

{id:'snd_feedback_ring',name:'Feedback Ring',fam:'SOUND',tier:3,
 note:'the howl round loop drawn as a circuit; the still is the diagram at full gain',
 params:[{k:'gain',l:'Loop gain',t:'range',min:2,max:9,d:6},{k:'spin',l:'Circulate',t:'toggle',d:true}],
 // varies: the frequency that took off and the phase the loop is caught at both come from the token
 render(p,c){const out=[];const G=clamp(I7(num7(p.gain,6)),2,9);
  const cx=256,cy=248,R=138;
  const hz=I7(420+wpick7(c,'fb',46)*82);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R+34}" fill="${mix7(c.bg,c.accent,0.05)}"/>`);
  for(let i=0;i<G;i++){const rr=R-i*13;
   out.push(`<circle cx="${cx}" cy="${cy}" r="${F7(rr)}" fill="none" stroke="${c.accent}" stroke-width="${F7(0.8+i*0.22)}" opacity="${F7(0.16+i*0.09)}"/>`);}
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c.ink}" stroke-width="2" opacity="0.85"/>`);
  const dash=2*Math.PI*R;
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c.accent}" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="${F7(dash*0.13)} ${F7(dash*0.87)}" stroke-dashoffset="${F7(dash*(c.token%100)/100)}">`
   +(p.spin===false?'':`<animate attributeName="stroke-dashoffset" values="${F7(dash*(c.token%100)/100)};${F7(dash*(c.token%100)/100-dash)}" dur="3.4s" repeatCount="indefinite"/>`)+`</circle>`);
  // The mic, top of the loop.
  out.push(`<rect x="${cx-16}" y="${cy-R-26}" width="32" height="44" rx="16" fill="${c.ink}"/>`);
  out.push(hair7(cx,cy-R+18,cx,cy-R+30,c.ink,3));
  out.push(txt(cx,cy-R-34,'MIC',{f:c.ink,s:8,ls:2,an:'middle',op:0.8}));
  // The cabinet, bottom of the loop.
  out.push(plate7(cx-34,cy+R-24,68,54,c.ink));
  out.push(`<circle cx="${cx}" cy="${cy+R+4}" r="17" fill="${c.bg}" opacity="0.85"/><circle cx="${cx}" cy="${cy+R+4}" r="7" fill="${c.ink}"/>`);
  out.push(txt(cx,cy+R+46,'CAB',{f:c.ink,s:8,ls:2,an:'middle',op:0.8}));
  out.push(txt(cx,cy-6,hz+' Hz',{f:c.accent,s:26,an:'middle',w:700}));
  out.push(txt(cx,cy+16,'TOOK OFF AT '+hhmm(c),{f:c.ink,s:8.5,ls:1.6,an:'middle',op:0.7}));
  out.push(txt(cx,cy+34,'LOOP GAIN '+G+'.0 dB',{f:c.ink,s:8,ls:1.2,an:'middle',op:0.5}));
  out.push(foot7(c,c.ink,462));
  return wrap(out.join(''),c.bg);}},

{id:'snd_reverb_tail',name:'Reverb Tail',fam:'SOUND',tier:1,
 note:'the impulse and everything the room gave back, out to the point it fell under the floor',
 params:[{k:'reflections',l:'Reflections',t:'range',min:40,max:120,d:80},{k:'floor',l:'Noise floor',t:'toggle',d:true}],
 // varies: the room's decay time and the scatter of early reflections are the token's
 render(p,c){const out=[];const r=rng7(c,'rv');
  const N=clamp(I7(num7(p.reflections,80)),40,120);
  const X0=48,W=416,base=356,H=224;
  const rt=1.1+(wpick7(c,'rv',26)/26)*2.6;
  out.push(plate7(X0,base-H,W,H,mix7(c.bg,c.ink,0.05)));
  out.push(hair7(X0,base,X0+W,base,c.ink,1,0.6));
  out.push(sp7('M'+F7(X0+12)+' '+F7(base)+'V'+F7(base-H+4),c.accent,3,1,'round'));
  let d='';
  for(let i=0;i<N;i++){const t=Math.pow((i+1)/N,0.86);
   const x=X0+14+t*(W-24);
   const env=Math.exp(-3.2*t*(2.2/rt));
   const a=Math.max(1.5,env*(0.35+0.65*r())*(H-14));
   d+='M'+F7(x)+' '+F7(base)+'V'+F7(base-a);}
  out.push(sp7(d,c.ink,1.1,0.62));
  let ed='M'+F7(X0+12)+' '+F7(base-H+4);
  for(let i=1;i<=48;i++){const t=i/48;ed+='L'+F7(X0+14+t*(W-24))+' '+F7(base-Math.exp(-3.2*t*(2.2/rt))*(H-14));}
  out.push(sp7(ed,c.accent,1.4,0.85));
  if(p.floor!==false){out.push(sp7('M'+F7(X0)+' '+F7(base-14)+'h'+F7(W),c.ink,1,0.4,'round'));
   out.push(txt(X0+W-2,base-18,'NOISE FLOOR',{f:c.ink,s:7.5,ls:1.4,an:'end',op:0.5}));}
  [0,1,2,3].forEach((k)=>{const x=X0+14+(k/3)*(W-24);
   out.push(hair7(x,base,x,base+6,c.ink,1,0.5));
   out.push(txt(x,base+18,F7(k*rt/3)+'s',{f:c.ink,s:7.5,an:'middle',op:0.55}));});
  out.push(head7(48,104,'IMPULSE AND TAIL',c.ink,c.accent,148));
  out.push(txt(464,104,'RT60  '+F7(rt)+' s',{f:c.accent,s:10,an:'end',w:700}));
  out.push(foot7(c,c.ink,448));
  return wrap(out.join(''),c.bg);}},

{id:'snd_room_modes',name:'Room Modes',fam:'SOUND',tier:1,
 note:'pressure standing in the room, plotted on the plan, with the spot this one held',
 params:[{k:'mx',l:'Mode across',t:'range',min:1,max:5,d:3},{k:'my',l:'Mode along',t:'range',min:1,max:5,d:2},{k:'grid',l:'Plan grid',t:'toggle',d:true}],
 // varies: the mode pair is drawn from the wallet and the marked spot from the token
 render(p,c){const out=[];
  const wb=wbytes7(c);
  const M=clamp(I7(num7(p.mx,3))+ (wb[0]%2),1,6),NN=clamp(I7(num7(p.my,2))+(wb[1]%2),1,6);
  const X0=52,Y0=104,W=408,H=250;
  const H2=(i,j)=>{const u=i/48,v=j/30;return Math.cos(M*Math.PI*u)*Math.cos(NN*Math.PI*v);};
  out.push(plate7(X0,Y0,W,H,mix7(c.bg,c.ink,0.06)));
  out.push(contours(H2,X0,Y0,W,H,48,30,[-0.62,-0.28,0.28,0.62],c.ink,1,0.42));
  out.push(contours(H2,X0,Y0,W,H,48,30,[0],c.accent,2,0.95));
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="none" stroke="${c.ink}" stroke-width="1.6" opacity="0.8"/>`);
  if(p.grid!==false){let g='';for(let k=1;k<8;k++)g+='M'+F7(X0+W*k/8)+' '+F7(Y0)+'v'+F7(H);
   out.push(sp7(g,c.ink,0.5,0.14));}
  out.push(plate7(X0,Y0-9,W,9,c.accent,0.9));
  out.push(txt(X0+W/2,Y0-1.5,'STAGE',{f:c.bg,s:6.5,ls:3,an:'middle',w:700}));
  const r=rng7(c,'rm');
  const px=X0+18+r()*(W-36),py=Y0+22+r()*(H-40);
  const pr=H2((px-X0)/W*48,(py-Y0)/H*30);
  out.push(`<circle cx="${F7(px)}" cy="${F7(py)}" r="7" fill="none" stroke="${c.accent}" stroke-width="2.4"/>`);
  out.push(`<circle cx="${F7(px)}" cy="${F7(py)}" r="2" fill="${c.accent}"/>`);
  out.push(txt(clamp(px,X0+4,X0+W-4),clamp(py-13,Y0+10,Y0+H),Math.abs(pr)>0.55?'ANTINODE':(Math.abs(pr)<0.2?'NODE':'BETWEEN'),{f:c.accent,s:8,ls:1.4,an:'middle',w:700}));
  out.push(head7(52,92,'MODE '+M+','+NN+'  AXIAL',c.ink,c.accent,128));
  out.push(foot7(c,c.ink,446));
  return wrap(out.join(''),c.bg);}},

{id:'snd_cone',name:'Coverage Cone',fam:'SOUND',tier:1,
 note:'the pattern the hang throws, and whether this one was inside it or off axis',
 params:[{k:'wide',l:'Horizontal degrees',t:'range',min:50,max:120,d:90},{k:'falloff',l:'Falloff',t:'toggle',d:true},{k:'axis',l:'Axis lines',t:'toggle',d:true}],
 // varies: the seat is placed off the token, so the on axis reading changes person to person
 render(p,c){const out=[];const r=rng7(c,'cn');
  const wide=clamp(I7(num7(p.wide,90)),50,120);
  const ax=256,ay=112;
  const half=wide/2;
  const gid=uid(c,'cng');
  if(p.falloff!==false)out.push(`<defs>${linGrad(gid,[[0,c.ink,0.66],[1,c.ink,0.05]],0,0,0,1)}</defs>`);
  const L=306;
  const e0=arcPt7(ax,ay,L,90-half),e1=arcPt7(ax,ay,L,90+half);
  out.push(`<path d="M${ax} ${ay}L${F7(e0[0])} ${F7(e0[1])}A${L} ${L} 0 0 0 ${F7(e1[0])} ${F7(e1[1])}Z" fill="${p.falloff===false?c.ink:'url(#'+gid+')'}" opacity="${p.falloff===false?0.2:1}"/>`);
  for(let k=1;k<=5;k++){const rr=L*k/5;
   out.push(sp7(arcD7(ax,ay,rr,90-half,90+half),c.ink,1,0.3));
   {const lp=arcPt7(ax,ay,rr,90-half+2.5);out.push(txt(lp[0]+5,lp[1],'-'+I7(k*4)+' dB',{f:c.ink,s:7.5,op:0.6}));}}
  if(p.axis!==false){let d='';for(let a=-half;a<=half;a+=half/3){const q=arcPt7(ax,ay,L,90+a);d+='M'+ax+' '+ay+'L'+F7(q[0])+' '+F7(q[1]);}
   out.push(sp7(d,c.ink,0.7,0.3));}
  out.push(sp7('M'+ax+' '+ay+'V'+(ay+L),c.accent,1.2,0.6));
  // The box on the hang.
  out.push(`<path d="M${ax-30} ${ay-30}L${ax+30} ${ay-30}L${ax+20} ${ay}L${ax-20} ${ay}Z" fill="${c.ink}"/>`);
  out.push(txt(ax,ay-36,'HANG',{f:c.ink,s:8,ls:2.4,an:'middle',op:0.8}));
  const sa=(r()*2-1)*(half*1.42),sd=110+r()*180;
  const sp=arcPt7(ax,ay,sd,90+sa);
  const inside=Math.abs(sa)<=half;
  out.push(`<circle cx="${F7(sp[0])}" cy="${F7(sp[1])}" r="6.5" fill="${c.bg}" stroke="${c.accent}" stroke-width="2.4"/>`);
  out.push(txt(clamp(sp[0],40,472),clamp(sp[1]+20,140,430),inside?'ON AXIS '+I7(Math.abs(sa))+' DEG':'OFF AXIS '+I7(Math.abs(sa))+' DEG',{f:c.accent,s:8.5,ls:1.2,an:'middle',w:700}));
  out.push(head7(28,72,'COVERAGE '+wide+' DEGREES',c.ink,c.accent,150));
  out.push(foot7(c,c.ink,462));
  return wrap(out.join(''),c.bg);}},

// =============================================================== NOTATION
{id:'not_one_bar',name:'One Bar',fam:'NOTATION',tier:1,
 note:'a single bar of the night written out, with the beat this one landed on filled in',
 params:[{k:'beats',l:'Beats in the bar',t:'range',min:3,max:7,d:4},{k:'counts',l:'Count row',t:'toggle',d:true},{k:'ledger',l:'Bar lines',t:'toggle',d:true}],
 // varies: the pitches come from the wallet and the filled beat from the token, so the bar is scored per person
 render(p,c){const out=[];const wb=wbytes7(c);
  const B=clamp(I7(num7(p.beats,4)),3,7);
  const X0=112,W=352,gap=17,ty=196;
  out.push(plate7(48,150,416,168,mix7(c.bg,c.ink,0.05)));
  out.push(stave7(X0-46,ty,W+58,gap,c.ink,0.75));
  out.push(clefG7(X0-22,ty+34,0.86,c.ink));
  out.push(txt(X0-4,ty+30,String(B),{f:c.ink,s:26,an:'middle',w:700}));
  out.push(txt(X0-4,ty+62,'4',{f:c.ink,s:26,an:'middle',w:700}));
  if(p.ledger!==false){out.push(hair7(X0+14,ty,X0+14,ty+gap*4,c.ink,1,0.6));
   out.push(hair7(X0+W,ty,X0+W,ty+gap*4,c.ink,2.2,0.9));}
  const mine=wpick7(c,'bar',B);
  for(let i=0;i<B;i++){const x=X0+34+(i+0.5)*((W-46)/B);
   const deg=clamp(1+(wb[i]%8),0,8);
   const y=ty+gap*4-deg*gap*0.5;
   const lit=i===mine;
   out.push(note7(x,y,6,lit?c.accent:c.ink,y>ty+gap*2?1:-1,!lit&&(wb[i+7]%3===0)));
   if(lit)out.push(`<circle cx="${F7(x)}" cy="${F7(y)}" r="15" fill="none" stroke="${c.accent}" stroke-width="1.2" opacity="0.7"/>`);
   if(p.counts!==false)out.push(txt(x,ty+gap*4+34,String(i+1),{f:lit?c.accent:c.ink,s:11,an:'middle',w:lit?700:400,op:lit?1:0.5}));}
  out.push(head7(48,132,'ONE BAR, '+B+' BEATS',c.ink,c.accent,146));
  out.push(txt(464,132,'BEAT '+(mine+1)+' IS YOURS',{f:c.accent,s:8.5,ls:1.2,an:'end'}));
  out.push(foot7(c,c.ink,446));
  return wrap(out.join(''),c.bg);}},

{id:'not_setlist',name:'Setlist',fam:'NOTATION',tier:1,
 note:'the running order is the events, the same for everyone; the circled song is the tokens',
 params:[{k:'songs',l:'Songs',t:'range',min:7,max:13,d:10},{k:'tape',l:'Gaffer tape',t:'toggle',d:true},{k:'encore',l:'Encore rule',t:'toggle',d:true}],
 // varies: which song was playing when this one was kept, circled and timed
 render(p,c){const out=[];const N=clamp(I7(num7(p.songs,10)),7,13);
  const list=setlist7(c,N);const rt=rngE7(c,'times');
  const paper=mix7(c.bg,c.accent,luma7(c.bg)>0.5?0.05:0.9);
  const inkp=read7(paper,c.bg,c.ink);
  const accP=read7(paper,c.accent,c.ink);
  const tilt=((c.token%7)-3)*0.5;
  out.push(`<g transform="rotate(${F7(tilt)} 256 256)">`);
  out.push(plate7(84,50,344,372,paper));
  out.push(`<rect x="84" y="50" width="344" height="372" fill="none" stroke="${inkp}" stroke-width="1" opacity="0.25"/>`);
  out.push(txt(256,86,'SET',{f:inkp,s:15,ls:8,an:'middle',w:700}));
  out.push(hair7(112,98,400,98,inkp,1.4,0.6));
  const mine=wpick7(c,'set',N);
  const top=124,step=Math.min(28,286/N);
  for(let i=0;i<N;i++){const y=top+i*step;const lit=i===mine;
   const t=list[i];
   out.push(txt(120,y,String(i+1).padStart(2,'0'),{f:inkp,s:9,op:0.5}));
   out.push(txt(146,y,t,{f:lit?accP:inkp,s:Math.min(16,fit(t,232,0.6,16)),w:700,fam:'a',op:lit?1:0.9}));
   out.push(txt(392,y,mmss7(rt),{f:inkp,s:9,an:'end',op:0.5}));
   if(lit){out.push(`<rect x="136" y="${F7(y-14)}" width="270" height="20" rx="9" fill="${accP}" opacity="0.13"/><rect x="136" y="${F7(y-14)}" width="270" height="20" rx="9" fill="none" stroke="${accP}" stroke-width="1.6"/>`);}
   if(p.encore!==false&&i===N-2)out.push(hair7(118,y+step*0.42,398,y+step*0.42,inkp,1,0.35));}
  if(p.encore!==false)out.push(txt(256,Math.min(410,top+(N-1)*step+24),'ENCORE',{f:inkp,s:8,ls:4,an:'middle',op:0.55}));
  if(p.tape!==false){out.push(`<rect x="72" y="38" width="52" height="20" rx="2" fill="${inkp}" opacity="0.35" transform="rotate(-38 98 48)"/>`);
   out.push(`<rect x="388" y="38" width="52" height="20" rx="2" fill="${inkp}" opacity="0.35" transform="rotate(38 414 48)"/>`);}
  out.push('</g>');
  out.push(foot7(c,c.ink,462));
  return wrap(out.join(''),c.bg);}},

{id:'not_tablature',name:'Tablature',fam:'NOTATION',tier:1,
 note:'six strings and the numbers to put your fingers on, boxed at the chord this one caught',
 params:[{k:'bars',l:'Bars',t:'range',min:2,max:4,d:3},{k:'chordbox',l:'Chord box',t:'toggle',d:true},{k:'tuning',l:'Tuning column',t:'toggle',d:true}],
 // varies: every fret number is a wallet byte, so the part is literally the holders
 render(p,c){const out=[];const wb=wbytes7(c);
  const BARS=clamp(I7(num7(p.bars,3)),2,4);
  const X0=96,W=364,gap=15,y0=142,STR=['E','B','G','D','A','E'];
  for(let b=0;b<BARS;b++){const ty=y0+b*104;
   let d='';for(let i=0;i<6;i++)d+='M'+X0+' '+F7(ty+i*gap)+'h'+W;
   out.push(sp7(d,c.ink,1,0.55));
   out.push(hair7(X0,ty,X0,ty+gap*5,c.ink,1.6,0.8));
   out.push(hair7(X0+W,ty,X0+W,ty+gap*5,c.ink,1.6,0.8));
   if(p.tuning!==false)STR.forEach((s,i)=>out.push(txt(X0-10,ty+i*gap+3.5,s,{f:c.ink,s:8.5,an:'end',op:0.55})));
   for(let k=0;k<8;k++){const idx=(b*8+k)%20;
    if(wb[idx]%5===0)continue;
    const str=wb[idx]%6,fret=wb[(idx+5)%20]%13;
    const x=X0+26+k*((W-40)/8);
    out.push(plate7(x-7,ty+str*gap-6,14,12,c.bg,0.95));
    out.push(txt(x,ty+str*gap+3.5,String(fret),{f:c.ink,s:10,an:'middle',w:700}));}
   out.push(txt(X0+W+8,ty+gap*5+4,String(b+1),{f:c.ink,s:9,op:0.4}));}
  if(p.chordbox!==false){const bb=wpick7(c,'tab',BARS),kk=wpick7(c,'tabk',6);
   const bx=X0+26+kk*((W-40)/8)-19,by=y0+bb*104-10;
   out.push(`<rect x="${F7(bx)}" y="${F7(by)}" width="38" height="${F7(gap*5+20)}" rx="4" fill="none" stroke="${c.accent}" stroke-width="1.8"/>`);
   out.push(txt(bx+19,by-6,'YOURS',{f:c.accent,s:7.5,ls:1.6,an:'middle',w:700}));}
  out.push(head7(96,124,'TAB, '+BARS+' BARS',c.ink,c.accent,120));
  out.push(foot7(c,c.ink,462));
  return wrap(out.join(''),c.bg);}},

{id:'not_conductor_mark',name:"A Conductor's Mark",fam:'NOTATION',tier:1,
 note:'the beat pattern drawn as one gesture, stopped on the beat this one came in on',
 params:[{k:'pattern',l:'Beats',t:'select',o:['3','4','6'],d:'4'},{k:'ictus',l:'Ictus dots',t:'toggle',d:true},{k:'trail',l:'Ghost strokes',t:'toggle',d:true}],
 // varies: the ghost strokes and the stopped beat move per token, the gesture stays the events
 render(p,c){const out=[];const r=rng7(c,'cd');
  const B=({'3':3,'4':4,'6':6})[String(p.pattern)]||4;
  const cx=256,cy=262,S=132;
  const PT={3:[[0,-1],[0.9,0.55],[-0.9,0.55]],
            4:[[0,-1],[-0.85,0.3],[0.85,0.3],[0,0.95]],
            6:[[0,-1],[-0.5,-0.2],[-0.95,0.5],[0.95,0.5],[0.5,-0.2],[0,0.95]]}[B];
  const pts=PT.map((q)=>[cx+q[0]*S,cy+q[1]*S*0.86]);
  if(p.trail!==false){for(let g=0;g<4;g++){let d='M'+F7(pts[0][0]+(r()-0.5)*14)+' '+F7(pts[0][1]+(r()-0.5)*14);
    for(let i=1;i<pts.length;i++)d+='Q'+F7(cx+(r()-0.5)*70)+' '+F7(cy+(r()-0.5)*70)+' '+F7(pts[i][0]+(r()-0.5)*14)+' '+F7(pts[i][1]+(r()-0.5)*14);
    out.push(sp7(d,c.ink,2.4,0.1,'round'));}}
  let d='M'+F7(pts[0][0])+' '+F7(pts[0][1]);
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];
   d+='Q'+F7((a[0]+b[0])/2+(b[1]-a[1])*0.24)+' '+F7((a[1]+b[1])/2-(b[0]-a[0])*0.24)+' '+F7(b[0])+' '+F7(b[1]);}
  d+='Q'+F7(pts[pts.length-1][0]-40)+' '+F7(cy-S*0.9)+' '+F7(pts[0][0])+' '+F7(pts[0][1]);
  out.push(sp7(d,c.ink,4.2,0.9,'round'));
  const mine=wpick7(c,'cd',B);
  if(p.ictus!==false)pts.forEach((q,i)=>{const lit=i===mine;
   out.push(`<circle cx="${F7(q[0])}" cy="${F7(q[1])}" r="${lit?10:6}" fill="${lit?c.accent:c.bg}" stroke="${lit?c.accent:c.ink}" stroke-width="2"/>`);
   out.push(txt(q[0],q[1]-(lit?19:15),String(i+1),{f:lit?c.accent:c.ink,s:lit?13:11,an:'middle',w:700,op:lit?1:0.85}));});
  out.push(head7(28,78,'BEAT PATTERN IN '+B,c.ink,c.accent,140));
  out.push(txt(484,78,'YOU CAME IN ON '+(mine+1),{f:c.accent,s:8.5,ls:1.2,an:'end'}));
  out.push(foot7(c,c.ink,462));
  return wrap(out.join(''),c.bg);}},

{id:'not_rest_and_beat',name:'Rest And Beat',fam:'NOTATION',tier:1,
 note:'mostly silence, which is what a bar of music actually is, with the hits marked',
 params:[{k:'slots',l:'Slots',t:'range',min:12,max:24,d:16},{k:'systems',l:'Systems',t:'range',min:2,max:4,d:3},{k:'tally',l:'Silence figure',t:'toggle',d:true}],
 // varies: the hit pattern is the tokens, so two people hold two different rhythms of the same night
 render(p,c){const out=[];const r=rng7(c,'rb');
  const S=clamp(I7(num7(p.slots,16)),12,24),SY=clamp(I7(num7(p.systems,3)),2,4);
  const X0=56,W=400,y0=132,step=88;
  let hits=0,slots=S*SY;
  const mineSys=wpick7(c,'rbs',SY),mineSlot=wpick7(c,'rbk',S);
  for(let s=0;s<SY;s++){const ty=y0+s*step;
   out.push(hair7(X0,ty,X0+W,ty,c.ink,1.2,0.55));
   for(let i=0;i<S;i++){const x=X0+(i+0.5)*(W/S);
    const on=r()<0.3+0.16*Math.sin(i*0.9+s);
    const lit=(s===mineSys&&i===mineSlot);
    if(on||lit){hits++;
     out.push(hair7(x,ty,x,ty-(lit?42:18+r()*20),lit?c.accent:c.ink,lit?3.4:2.2,lit?1:0.85));
     out.push(`<circle cx="${F7(x)}" cy="${F7(ty)}" r="${lit?5:3}" fill="${lit?c.accent:c.ink}"/>`);
    }else{out.push(hair7(x-4,ty+9,x+4,ty+9,c.ink,2,0.3));}}
   out.push(txt(X0-8,ty+3.5,String(s+1),{f:c.ink,s:9,an:'end',op:0.4}));}
  if(p.tally!==false){const q=I7(100*(1-hits/Math.max(1,slots)));
   out.push(txt(28,412,q+'%',{f:c.accent,s:40,w:700,fam:'a'}));
   out.push(txt(28,430,'OF IT WAS SILENCE',{f:c.ink,s:9,ls:2.4,op:0.65}));}
  out.push(head7(56,110,'REST AND BEAT',c.ink,c.accent,124));
  out.push(txt(484,412,'YOUR HIT',{f:c.accent,s:8.5,ls:2,an:'end'}));
  out.push(txt(484,430,'SYSTEM '+(mineSys+1)+', SLOT '+(mineSlot+1),{f:c.ink,s:8.5,ls:1.2,an:'end',op:0.65}));
  out.push(foot7(c,c.ink,470));
  return wrap(out.join(''),c.bg);}},

{id:'not_key_signature',name:'Key Signature',fam:'NOTATION',tier:1,
 note:'the key the night was in, written on the stave and found on the circle',
 params:[{k:'circle',l:'Circle of fifths',t:'toggle',d:true},{k:'flatside',l:'Prefer flats',t:'toggle',d:false}],
 // varies: the key is drawn from the wallet, so the same night is remembered in a different key by each holder
 render(p,c){const out=[];
  const SH=['G','D','A','E','B','F#','C#'],FL=['F','Bb','Eb','Ab','Db','Gb','Cb'];
  const idx=wpick7(c,'key',7);
  const flats=p.flatside===true||(wpick7(c,'kf',2)===1&&p.flatside!==false);
  const nAcc=idx+1;
  const keyName=(flats?FL:SH)[idx];
  const X0=76,W=290,gap=17,ty=120;
  out.push(stave7(X0,ty,W,gap,c.ink,0.8));
  out.push(clefG7(X0+34,ty+34,0.82,c.ink));
  const SHY=[0,1.5,-0.5,1,2.5,1.75,3.25],FLY=[2,0.5,2.5,1,3,1.5,3.5];
  for(let i=0;i<nAcc;i++){const x=X0+92+i*20;
   const yy=ty+((flats?FLY:SHY)[i])*gap*0.5+gap*0.5;
   out.push(flats?flatG7(x,yy,7,c.ink):sharpG7(x,yy,7,c.ink));}
  out.push(txt(400,ty+42,keyName,{f:c.accent,s:52,w:700,fam:'s'}));
  out.push(txt(400,ty+62,(flats?'MAJOR, FLATS':'MAJOR, SHARPS'),{f:c.ink,s:8,ls:2,op:0.6}));
  if(p.circle!==false){const cx=256,cy=318,R=94;
   const ORDER=['C','G','D','A','E','B','F#','C#','Ab','Eb','Bb','F'];
   out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.4"/>`);
   ORDER.forEach((k,i)=>{const a=-90+i*30;const q=arcPt7(cx,cy,R,a);
    const lit=k===keyName||(flats&&FL[idx]===k);
    if(lit)out.push(`<circle cx="${F7(q[0])}" cy="${F7(q[1])}" r="13" fill="${c.accent}"/>`);
    out.push(txt(q[0],q[1]+3.5,k,{f:lit?c.bg:c.ink,s:lit?12:10.5,an:'middle',w:700,op:lit?1:0.8}));});
   out.push(txt(cx,cy+4,'FIFTHS',{f:c.ink,s:8,ls:3,an:'middle',op:0.5}));}
  out.push(foot7(c,c.ink,452));
  return wrap(out.join(''),c.bg);}},

{id:'not_score_fragment',name:'Score Fragment',fam:'NOTATION',tier:1,
 note:'a torn piece of the part, running off both edges, because nobody kept the whole thing',
 params:[{k:'systems',l:'Systems',t:'range',min:2,max:4,d:3},{k:'dens',l:'Notes per system',t:'range',min:6,max:16,d:11},{k:'age',l:'Foxing',t:'toggle',d:true}],
 // varies: the tear, the note run and the one circled bar all key off the token
 render(p,c){const out=[];const r=rng7(c,'sf');
  const SY=clamp(I7(num7(p.systems,3)),2,4),D=clamp(I7(num7(p.dens,11)),6,16);
  const paper=mix7(c.bg,c.accent,luma7(c.bg)>0.5?0.06:0.88);
  const inkp=read7(paper,c.bg,c.ink);
  const accP=read7(paper,c.accent,c.ink);
  const topY=88,botY=402;
  let d='M0 '+topY;
  const tt=tornPath(0,topY,512,r,7,16).replace('M0 '+topY,'');
  d+=tt+'L512 '+botY+tornPath(512,botY,-512,r,7,16).replace(/^M[^L]*/,'')+'Z';
  out.push(`<path d="${d}" fill="${paper}"/>`);
  const gap=13,step=(botY-topY-40)/SY;
  const mineSys=wpick7(c,'sf',SY);
  for(let s=0;s<SY;s++){const ty=topY+30+s*step;
   out.push(stave7(-10,ty,532,gap,inkp,0.75));
   let beam='';
   for(let i=0;i<D;i++){const x=6+(i+0.4)*(500/D);
    const deg=clamp(1+I7(r()*8),0,8);
    const y=ty+gap*4-deg*gap*0.5;
    out.push(note7(x,y,4.6,inkp,y>ty+gap*2?1:-1,r()>0.72));
    if(i%4===0&&i+2<D)beam+='M'+F7(x+5)+' '+F7(y-28)+'h'+F7((500/D)*2);}
   out.push(sp7(beam,inkp,2.6,0.55));
   if(s===mineSys){const bx=40+wpick7(c,'sfb',3)*150;
    out.push(`<rect x="${bx}" y="${F7(ty-22)}" width="120" height="${F7(gap*4+44)}" rx="6" fill="none" stroke="${accP}" stroke-width="2"/>`);
    out.push(txt(bx+60,ty-28,'YOUR BAR',{f:accP,s:8,ls:2,an:'middle',w:700}));}}
  if(p.age!==false){let fx='';for(let i=0;i<26;i++)fx+=dotD7(r()*512,topY+10+r()*(botY-topY-20),1+r()*3.6);
   out.push(fp7(fx,inkp,0.12));}
  out.push(foot7(c,c.ink,452));
  return wrap(out.join(''),c.bg);}},

// ================================================================== CROWD
{id:'crd_density_floor',name:'Density Of A Floor',fam:'CROWD',tier:2,
 note:'no photo: the same heatmap built from a seeded field, which is how it composes either way',
 params:[{k:'cols',l:'Cells across',t:'range',min:24,max:44,d:34},{k:'steps',l:'Density steps',t:'range',min:3,max:6,d:5},{k:'legend',l:'Legend',t:'toggle',d:true}],
 // varies: the spot this one held on the floor, and the density reading under their feet
 render(p,c){const out=[];const L=lumFn(c);const r=rng7(c,'df');
  const COLS=clamp(I7(num7(p.cols,34)),24,44),ROWS=Math.round(COLS*0.72);
  const X0=52,Y0=118,W=408,H=272,cw=W/COLS,ch=H/ROWS;
  const S=clamp(I7(num7(p.steps,5)),3,6);
  out.push(plate7(X0,Y0,W,H,mix7(c.bg,c.ink,0.06)));
  const dens=(i,j)=>{const u=(i+0.5)/COLS,v=(j+0.5)/ROWS;
   return clamp(L(u,v)*0.62+(1-v)*0.42+0.16*Math.sin(u*Math.PI),0,1);};
  const runs=[];for(let k=0;k<S;k++)runs.push('');
  for(let j=0;j<ROWS;j++){let cur=-1,st=0;
   for(let i=0;i<=COLS;i++){const q=i<COLS?clamp(Math.floor(dens(i,j)*S),0,S-1):-1;
    if(q!==cur){if(cur>0)runs[cur]+=rectD7(X0+st*cw,Y0+j*ch,(i-st)*cw,ch);cur=q;st=i;}}}
  for(let k=1;k<S;k++)out.push(fp7(runs[k],mix7(c.ink,c.accent,(k-1)/Math.max(1,S-2)),F7(0.26+0.7*k/Math.max(1,S-1))));
  let bod='',nb=0;
  for(let j=0;j<ROWS&&nb<460;j++)for(let i=0;i<COLS&&nb<460;i++){if(dens(i,j)>0.58){bod+=dotD7(X0+(i+0.5)*cw,Y0+(j+0.5)*ch,1.7);nb++;}}
  out.push(fp7(bod,c.bg,0.5));
  let gd='';for(let k=1;k<8;k++)gd+='M'+F7(X0+W*k/8)+' '+F7(Y0)+'v'+F7(H);
  for(let k=1;k<6;k++)gd+='M'+F7(X0)+' '+F7(Y0+H*k/6)+'h'+F7(W);
  out.push(sp7(gd,c.bg,0.6,0.22));
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="none" stroke="${c.ink}" stroke-width="1.4" opacity="0.7"/>`);
  out.push(plate7(X0,Y0-10,W,10,c.accent,0.9));
  out.push(txt(X0+W/2,Y0-2,'STAGE',{f:c.bg,s:7,ls:3.6,an:'middle',w:700}));
  const gi=I7(r()*COLS),gj=I7(r()*ROWS);
  const px=X0+(gi+0.5)*cw,py=Y0+(gj+0.5)*ch;
  out.push(`<circle cx="${F7(px)}" cy="${F7(py)}" r="8" fill="none" stroke="${c.bg}" stroke-width="4"/>`);
  out.push(`<circle cx="${F7(px)}" cy="${F7(py)}" r="8" fill="none" stroke="${c.accent}" stroke-width="2"/>`);
  out.push(`<circle cx="${F7(px)}" cy="${F7(py)}" r="2.4" fill="${c.accent}"/>`);
  if(p.legend!==false){for(let k=1;k<S;k++){const x=X0+(k-1)*30;
    out.push(plate7(x,Y0+H+12,26,8,mix7(c.ink,c.accent,(k-1)/Math.max(1,S-2)),F7(0.26+0.7*k/Math.max(1,S-1))));}
   out.push(txt(X0,Y0+H+34,'THIN',{f:c.ink,s:7.5,ls:1.6,op:0.55}));
   out.push(txt(X0+(S-2)*30+26,Y0+H+34,'PACKED',{f:c.ink,s:7.5,ls:1.6,an:'end',op:0.55}));}
  out.push(head7(52,104,'WHERE EVERYBODY STOOD',c.ink,c.accent,176));
  out.push(txt(460,Y0+H+34,I7(dens(gi,gj)*100)+'% DENSE UNDER YOU',{f:c.accent,s:8.5,ls:1,an:'end'}));
  out.push(foot7(c,c.ink,470));
  return wrap(out.join(''),c.bg);}},

{id:'crd_one_lit',name:'One Lit In A Mass',fam:'CROWD',tier:1,
 note:'as many bodies as there are claims, and exactly one of them is the holder',
 params:[{k:'beam',l:'Light beam',t:'toggle',d:true},{k:'rows',l:'Depth bands',t:'range',min:3,max:6,d:4},{k:'stage',l:'Stage glow',t:'toggle',d:true}],
 // varies: the whole field is reseeded per token, and the lit body moves with the wallet
 render(p,c){const out=[];const r=rng7(c,'ol');
  const N=clamp(c.claims||1,16,420);
  const BANDS=clamp(I7(num7(p.rows,4)),3,6);
  const yT=176,yB=414;
  if(p.stage!==false){const gid=uid(c,'olg');
   out.push(`<defs>${radGrad(gid,[[0,c.accent,0.38],[1,c.accent,0]],0.5,0,0.72)}</defs>`);
   out.push(`<rect x="0" y="92" width="512" height="236" fill="url(#${gid})"/>`);}
  out.push(plate7(56,96,400,26,c.ink,0.85));
  out.push(txt(256,113,'STAGE',{f:c.bg,s:9,ls:6,an:'middle',w:700}));
  const mine=wpick7(c,'ol',N);
  const stems=[],heads=[];for(let k=0;k<BANDS;k++){stems.push('');heads.push('');}
  let mx=256,my=300;
  for(let i=0;i<N;i++){const t=r();
   const y=yT+Math.pow(t,0.82)*(yB-yT);
   const spread=0.30+0.66*((y-yT)/(yB-yT));
   const x=256+(r()-0.5)*2*(232*spread);
   const s=8+10*((y-yT)/(yB-yT));
   const b=clamp(Math.floor(((y-yT)/(yB-yT))*BANDS),0,BANDS-1);
   if(i===mine){mx=x;my=y;continue;}
   stems[b]+='M'+F7(x)+' '+F7(y)+'v'+F7(-s*0.52);
   heads[b]+=dotD7(x,y-s*0.72,s*0.2);}
  for(let k=0;k<BANDS;k++){const op=F7(0.24+0.62*k/Math.max(1,BANDS-1));
   out.push(sp7(stems[k],c.ink,F7(2.4+k*0.7),op,'round'));
   out.push(fp7(heads[k],c.ink,op));}
  const ms=8+10*clamp((my-yT)/(yB-yT),0,1);
  if(p.beam!==false)out.push(`<path d="M${F7(mx-9)} ${F7(my-ms)}L${F7(mx-30)} 94L${F7(mx+30)} 94L${F7(mx+9)} ${F7(my-ms)}Z" fill="${c.accent}" opacity="0.14"/>`);
  out.push(sp7('M'+F7(mx)+' '+F7(my)+'v'+F7(-ms*0.52),c.accent,F7(ms*0.34),1,'round'));
  out.push(fp7(dotD7(mx,my-ms*0.72,ms*0.22),c.accent));
  out.push(`<circle cx="${F7(mx)}" cy="${F7(my-ms*0.4)}" r="${F7(ms*1.5)}" fill="none" stroke="${c.accent}" stroke-width="1.2" opacity="0.7"/>`);
  out.push(head7(28,72,I7(N)+' IN THE ROOM',c.ink,c.accent,132));
  out.push(txt(484,72,'ONE OF THEM IS YOURS',{f:c.accent,s:8.5,ls:1.2,an:'end'}));
  out.push(plate7(0,444,512,68,c.bg,0.9));
  out.push(foot7(c,c.ink,470));
  return wrap(out.join(''),c.bg);}},

{id:'crd_queue_snake',name:'Queue Snake',fam:'CROWD',tier:1,
 note:'the line folded back on itself, with the place in it this one held',
 params:[{k:'legs',l:'Folds',t:'range',min:4,max:8,d:6},{k:'barrier',l:'Barriers',t:'toggle',d:true},{k:'door',l:'Door',t:'toggle',d:true}],
 // varies: position in the queue is the token index inside the claims, so everyone stands somewhere else
 render(p,c){const out=[];
  const LEGS=clamp(I7(num7(p.legs,6)),4,8);
  const N=clamp(c.claims||1,10,320);
  const X0=64,W=384,yT=132,yB=396;
  const legY=(i)=>yT+i*((yB-yT)/Math.max(1,LEGS-1));
  if(p.barrier!==false){let bd='';for(let i=0;i<LEGS;i++){const y=legY(i);bd+='M'+X0+' '+F7(y+13)+'h'+W;}
   out.push(sp7(bd,c.ink,1,0.22));}
  let path='';const pos=[];
  for(let i=0;i<LEGS;i++){const y=legY(i),rev=i%2===1;
   const x0=rev?X0+W:X0,x1=rev?X0:X0+W;
   path+=(i?'L':'M')+F7(x0)+' '+F7(y)+'L'+F7(x1)+' '+F7(y);
   pos.push([x0,x1,y]);}
  out.push(sp7(path,c.ink,2,0.4,'round'));
  const mine=clamp(c.token,1,N);
  const perLeg=Math.ceil(N/LEGS);
  let dots='',mp=[X0,yT];
  for(let i=0;i<N;i++){const leg=Math.min(LEGS-1,Math.floor(i/perLeg));
   const k=(i-leg*perLeg)/Math.max(1,perLeg-1);
   const seg=pos[leg];const x=seg[0]+(seg[1]-seg[0])*clamp(k,0,1);
   if(i===mine-1){mp=[x,seg[2]];continue;}
   dots+=dotD7(x,seg[2],3.1);}
  out.push(fp7(dots,c.ink,0.62));
  out.push(`<circle cx="${F7(mp[0])}" cy="${F7(mp[1])}" r="7" fill="${c.accent}"/>`);
  out.push(`<circle cx="${F7(mp[0])}" cy="${F7(mp[1])}" r="13" fill="none" stroke="${c.accent}" stroke-width="1.4" opacity="0.8"/>`);
  out.push(txt(clamp(mp[0],60,452),mp[1]<160?mp[1]+24:mp[1]-19,'POSITION '+mine,{f:c.accent,s:9.5,ls:1,an:'middle',w:700}));
  if(p.door!==false){out.push(plate7(X0+W-4,yT-40,44,30,c.accent,0.9));
   out.push(txt(X0+W+18,yT-20,'DOOR',{f:c.bg,s:8,ls:1.6,an:'middle',w:700}));
   out.push(sp7('M'+F7(X0+W)+' '+F7(yT)+'V'+F7(yT-10),c.accent,2,0.8));}
  out.push(head7(64,114,'THE LINE OUTSIDE',c.ink,c.accent,140));
  out.push(txt(448,114,I7(N)+' AHEAD OF THE DOOR',{f:c.ink,s:8.5,ls:1,an:'end',op:0.65}));
  out.push(foot7(c,c.ink,452));
  return wrap(out.join(''),c.bg);}},

{id:'crd_capacity_meter',name:'Capacity',fam:'CROWD',tier:1,
 note:'the room filling as the run is claimed; a token kept late finds it fuller',
 params:[{k:'ticks',l:'Tick marks',t:'toggle',d:true},{k:'stipple',l:'Bodies in the fill',t:'toggle',d:true}],
 // varies: the fill is the events claim count, the marker line is where this token joined
 render(p,c){const out=[];const r=rng7(c,'cm');
  const ratio=ratio7(c);
  const X0=76,Y0=112,W=360,H=272;
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="none" stroke="${c.ink}" stroke-width="2" opacity="0.8"/>`);
  let seats='';for(let j=0;j<13;j++)for(let i=0;i<17;i++)seats+=dotD7(X0+12+i*((W-24)/16),Y0+12+j*((H-24)/12),2);
  out.push(fp7(seats,c.ink,0.14));
  const fh=Math.max(2,H*ratio);
  out.push(plate7(X0,Y0+H-fh,W,fh,c.ink,0.2));
  if(p.stipple!==false){const N=clamp(I7(190*ratio)+12,12,240);
   let dots='';for(let i=0;i<N;i++)dots+=dotD7(X0+8+r()*(W-16),Y0+H-4-r()*(fh-6),2.4);
   out.push(fp7(dots,c.ink,0.78));}
  out.push(hair7(X0,Y0+H-fh,X0+W,Y0+H-fh,c.accent,2.6));
  if(p.ticks!==false){let td='';for(let k=0;k<=10;k++){const y=Y0+H-H*k/10;
    td+='M'+F7(X0-9)+' '+F7(y)+'h9';
    if(k%2===0)out.push(txt(X0-14,y+3.5,k*10+'%',{f:c.ink,s:8,an:'end',op:0.75}));}
   out.push(sp7(td,c.ink,1,0.5));}
  const my=Y0+H-H*clamp((c.token)/Math.max(1,c.total||c.claims||1),0,1);
  out.push(sp7('M'+F7(X0+W)+' '+F7(my)+'h16',c.accent,2,0.9));
  out.push(txt(X0+W+20,my+3.5,'YOU',{f:c.accent,s:9,ls:1.4,w:700}));
  out.push(txt(X0+W/2,Y0+H-fh-16,I7(ratio*100)+'%',{f:c.accent,s:34,an:'middle',w:700,fam:'a'}));
  out.push(txt(X0+W/2,Y0+H-fh+22,I7(c.claims||0)+' OF '+I7(c.total||c.claims||1)+' KEPT',{f:read7(c.bg,c.ink,c.accent),s:9,ls:2,an:'middle',op:0.8}));
  out.push(head7(76,96,ratio>=0.999?'AT CAPACITY':'FILLING',c.ink,c.accent,110));
  out.push(foot7(c,c.ink,436));
  return wrap(out.join(''),c.bg);}},

{id:'crd_the_pit',name:'The Pit',fam:'CROWD',tier:3,
 note:'rings turning against each other; the still is the vortex at rest with one body marked',
 params:[{k:'rings',l:'Rings',t:'range',min:3,max:6,d:5},{k:'turn',l:'Turning',t:'toggle',d:true}],
 // varies: which ring and which body belong to the holder, and the seeded scatter in every ring
 render(p,c){const out=[];const r=rng7(c,'pt');
  const R=clamp(I7(num7(p.rings,5)),3,6);
  const cx=256,cy=262;
  const mineRing=wpick7(c,'pr',R);
  out.push(`<circle cx="${cx}" cy="${cy}" r="176" fill="${mix7(c.bg,c.ink,0.07)}"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="176" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.3"/>`);
  let mp=[cx,cy-40];
  for(let k=0;k<R;k++){const rr=34+k*(140/R);
   const n=6+k*7;
   const dir=k%2===0?1:-1;
   const dur=F7(9+k*3.5);
   const off=(hashStr('pt'+k+':'+c.seed+':'+c.token)%360);
   let d='',tr='';
   const mineIdx=k===mineRing?wpick7(c,'pb',n):-1;
   for(let i=0;i<n;i++){const a=off+i*(360/n)+(r()-0.5)*10;
    const q=arcPt7(cx,cy,rr+(r()-0.5)*11,a);
    if(i===mineIdx){mp=q;continue;}
    d+=dotD7(q[0],q[1],F7(2.6+k*0.6+r()*1.6));
    if(i%3===0)tr+=arcD7(cx,cy,rr+(r()-0.5)*8,a,a+dir*13);}
   out.push(`<g>${p.turn===false?'':`<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="${dir*360} ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>`}${sp7(tr,c.ink,1.4,F7(0.14+0.16*k/Math.max(1,R-1)),'round')}${fp7(d,c.ink,F7(0.35+0.5*k/Math.max(1,R-1)))}</g>`);
   out.push(`<circle cx="${cx}" cy="${cy}" r="${F7(rr)}" fill="none" stroke="${c.ink}" stroke-width="0.7" opacity="0.18" stroke-dasharray="2 6"/>`);}
  out.push(`<circle cx="${F7(mp[0])}" cy="${F7(mp[1])}" r="7" fill="${c.accent}"/>`);
  out.push(`<circle cx="${F7(mp[0])}" cy="${F7(mp[1])}" r="14" fill="none" stroke="${c.accent}" stroke-width="1.4" opacity="0.75"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="18" fill="${c.bg}"/><circle cx="${cx}" cy="${cy}" r="18" fill="${c.accent}" opacity="0.18"/>`);
  out.push(txt(cx,cy+4,'EYE',{f:c.accent,s:9,ls:1.6,an:'middle',w:700}));
  out.push(head7(28,72,'THE PIT, '+R+' RINGS',c.ink,c.accent,136));
  out.push(txt(484,72,'RING '+(mineRing+1)+' WAS YOURS',{f:c.accent,s:8.5,ls:1.2,an:'end'}));
  out.push(foot7(c,c.ink,470));
  return wrap(out.join(''),c.bg);}},

{id:'crd_shoulders',name:'Shoulders',fam:'CROWD',tier:1,
 note:'the view everybody actually had, painted back to front so the depth holds',
 params:[{k:'rows',l:'Rows',t:'range',min:4,max:8,d:6},{k:'lit',l:'One head lit',t:'toggle',d:true},{k:'haze',l:'Haze',t:'toggle',d:true}],
 // varies: the row the holder stood in, and the whole silhouette field, are reseeded per token
 render(p,c){const out=[];const r=rng7(c,'sh');
  const ROWS=clamp(I7(num7(p.rows,6)),4,8);
  const mineRow=wpick7(c,'sh',ROWS);
  const gid=uid(c,'shg');
  out.push(`<defs>${linGrad(gid,[[0,c.accent,0.30],[1,c.bg,0]],0,0,0,1)}</defs>`);
  out.push(`<rect x="0" y="52" width="512" height="260" fill="url(#${gid})"/>`);
  out.push(plate7(96,96,320,20,c.ink,0.7));
  out.push(txt(256,110,'STAGE',{f:c.bg,s:8,ls:5,an:'middle',w:700}));
  let mx=256,my=300,mw=30;
  for(let k=0;k<ROWS;k++){const t=k/Math.max(1,ROWS-1);
   const baseY=196+Math.pow(t,1.15)*250;
   const w=17+t*22,h=w*0.78;
   const n=Math.max(3,Math.round(512/(w*1.9)));
   const mineI=k===mineRow?wpick7(c,'shi',n):-1;
   let d='',hd='';
   for(let i=0;i<n;i++){const x=-10+(i+0.5)*(532/n)+(r()-0.5)*10;
    const yy=baseY+(r()-0.5)*8;
    if(i===mineI){mx=x;my=yy;mw=w;continue;}
    d+='M'+F7(x-w)+' '+F7(yy)+'a'+F7(w)+' '+F7(h)+' 0 0 1 '+F7(2*w)+' 0Z';
    hd+=dotD7(x,yy-h-w*0.36,F7(w*0.34));}
   const col=mix7(c.bg,c.ink,0.3+0.7*t);
   out.push(fp7(d,col));out.push(fp7(hd,col));}
  if(p.lit!==false){const h=mw*0.78;
   out.push(fp7('M'+F7(mx-mw)+' '+F7(my)+'a'+F7(mw)+' '+F7(h)+' 0 0 1 '+F7(2*mw)+' 0Z',c.accent));
   out.push(fp7(dotD7(mx,my-h-mw*0.36,F7(mw*0.34)),c.accent));
   out.push(`<circle cx="${F7(mx)}" cy="${F7(my-h-mw*0.36)}" r="${F7(mw*0.72)}" fill="none" stroke="${c.accent}" stroke-width="1.2" opacity="0.7"/>`);}
  if(p.haze!==false){let hz='';for(let i=0;i<30;i++)hz+=dotD7(r()*512,110+r()*180,2+r()*9);
   out.push(fp7(hz,c.accent,0.05));}
  out.push(plate7(0,448,512,64,c.bg,0.92));
  out.push(head7(28,76,'ROW '+(mineRow+1)+' OF '+ROWS,c.ink,c.accent,124));
  out.push(foot7(c,c.ink,474));
  return wrap(out.join(''),c.bg);}},

{id:'crd_sea_of_hands',name:'Sea Of Hands',fam:'CROWD',tier:1,
 note:'how high each one got, which is the only measurement anybody took that night',
 params:[{k:'hands',l:'Hands',t:'range',min:26,max:70,d:44},{k:'arms',l:'Arms',t:'toggle',d:true},{k:'level',l:'Height rule',t:'toggle',d:true}],
 // varies: the height of the holder's hand is the token's, drawn against everybody else's
 render(p,c){const out=[];const r=rng7(c,'hs');
  const N=clamp(I7(num7(p.hands,44)),26,70);
  const base=452;
  const mine=wpick7(c,'hs',N);
  const gid=uid(c,'hsg');
  out.push(`<defs>${linGrad(gid,[[0,c.accent,0.24],[1,c.bg,0]],0,0,0,1)}</defs>`);
  out.push(`<rect x="0" y="48" width="512" height="300" fill="url(#${gid})"/>`);
  let palms='',fing='',arms='';let mh=300,mxx=256;
  const hand=(x,y,s,intoPalm,intoFing)=>{
   intoPalm.d+='M'+F7(x-s*0.52)+' '+F7(y+s*1.5)+'v'+F7(-s*0.85)+'a'+F7(s*0.52)+' '+F7(s*0.52)+' 0 0 1 '+F7(s*1.04)+' 0v'+F7(s*0.85)+'Z';
   for(let f=0;f<4;f++){const fx=x-s*0.42+f*(s*0.28);
    intoFing.d+='M'+F7(fx)+' '+F7(y+s*0.1)+'v'+F7(-s*(0.5+((f===1||f===2)?0.22:0)));}
  };
  const P={d:''},Fg={d:''};
  for(let i=0;i<N;i++){const x=12+(i+0.5)*(488/N)+(r()-0.5)*22;
   const hgt=104+r()*196;
   const s=11+r()*5;
   if(i===mine){mh=hgt;mxx=x;continue;}
   const y=base-hgt;
   if(p.arms!==false)arms+='M'+F7(x)+' '+F7(base+10)+'L'+F7(x)+' '+F7(y+s*1.5);
   hand(x,y,s,P,Fg);}
  out.push(sp7(arms,c.ink,3.4,0.34,'round'));
  out.push(fp7(P.d,c.ink,0.85));
  out.push(sp7(Fg.d,c.ink,F7(3.6),0.85,'round'));
  const my=base-mh,ms=14;
  const MP={d:''},MF={d:''};hand(mxx,my,ms,MP,MF);
  if(p.arms!==false)out.push(sp7('M'+F7(mxx)+' '+F7(base+10)+'L'+F7(mxx)+' '+F7(my+ms*1.5),c.accent,4.6,0.95,'round'));
  out.push(fp7(MP.d,c.accent));
  out.push(sp7(MF.d,c.accent,4.4,1,'round'));
  if(p.level!==false){out.push(sp7('M20 '+F7(my-ms*1.1)+'H492',c.accent,1,0.55));
   out.push(txt(20,my-ms*1.1-7,I7(mh)+' CM UP',{f:c.accent,s:9,ls:1.2,w:700}));}
  out.push(plate7(0,base+14,512,98,c.bg,0.94));
  out.push(head7(28,86,I7(N)+' HANDS UP',c.ink,c.accent,120));
  out.push(foot7(c,c.ink,478));
  return wrap(out.join(''),c.bg);}},

// ============================================================== BROADCAST
{id:'bcs_radio_dial',name:'Radio Dial',fam:'BROADCAST',tier:1,
 note:'the band laid out flat, lit from behind, with the needle left where it was tuned',
 params:[{k:'stations',l:'Stations',t:'range',min:5,max:14,d:9},{k:'glow',l:'Backlight',t:'toggle',d:true},{k:'knob',l:'Tuning knob',t:'toggle',d:true}],
 // varies: the frequency this token was tuned to, which is a real position on a shared band
 render(p,c){const out=[];const re=rngE7(c,'dial');
  const NS=clamp(I7(num7(p.stations,9)),5,14);
  const X0=52,W=408,y=200,H=104;
  const gid=uid(c,'dg');
  if(p.glow!==false){out.push(`<defs>${linGrad(gid,[[0,c.accent,0.30],[0.5,c.accent,0.10],[1,c.accent,0.03]],0,0,0,1)}</defs>`);
   out.push(`<rect x="${X0}" y="${y-26}" width="${W}" height="${H}" fill="url(#${gid})"/>`);}
  out.push(`<rect x="${X0}" y="${y-26}" width="${W}" height="${H}" fill="none" stroke="${c.ink}" stroke-width="1.6" opacity="0.8"/>`);
  let td='';
  for(let k=0;k<=40;k++){const x=X0+8+k*((W-16)/40);
   const big=k%5===0;td+='M'+F7(x)+' '+F7(y+30)+'v'+F7(big?-16:-8);
   if(big)out.push(txt(x,y+46,String(88+k/5*5),{f:c.ink,s:8,an:'middle',op:0.65}));}
  out.push(sp7(td,c.ink,1,0.6));
  const st=[];for(let i=0;i<NS;i++)st.push(88+re()*20);
  const mineI=wpick7(c,'dl',NS);
  st.forEach((f,i)=>{const x=X0+8+((f-88)/20)*(W-16);const lit=i===mineI;
   out.push(hair7(x,y-18,x,y+8,lit?c.accent:c.ink,lit?2.4:1.2,lit?1:0.4));
   if(lit)out.push(`<circle cx="${F7(x)}" cy="${F7(y-22)}" r="4" fill="${c.accent}"/>`);});
  const mf=st[mineI]||98;
  const mx=X0+8+((mf-88)/20)*(W-16);
  out.push(`<path d="M${F7(mx)} ${F7(y-34)}l7 -12h-14Z" fill="${c.accent}"/>`);
  out.push(hair7(mx,y-34,mx,y+30,c.accent,1.6,0.9));
  out.push(txt(clamp(mx,60,452),y-46,F7(mf)+' FM',{f:c.accent,s:14,an:'middle',w:700}));
  if(p.knob!==false){const kx=256,ky=326;
   out.push(`<circle cx="${kx}" cy="${ky}" r="34" fill="none" stroke="${c.ink}" stroke-width="2" opacity="0.7"/>`);
   let kd='';for(let k=0;k<24;k++){const a=k*15;const q0=arcPt7(kx,ky,28,a),q1=arcPt7(kx,ky,34,a);
    kd+='M'+F7(q0[0])+' '+F7(q0[1])+'L'+F7(q1[0])+' '+F7(q1[1]);}
   out.push(sp7(kd,c.ink,1,0.4));
   const ka=-90+((mf-88)/20)*300;const kp=arcPt7(kx,ky,26,ka);
   out.push(hair7(kx,ky,kp[0],kp[1],c.accent,3,1));}
  out.push(head7(52,148,'TUNED AND LEFT THERE',c.ink,c.accent,164));
  out.push(foot7(c,c.ink,412));
  return wrap(out.join(''),c.bg);}},

{id:'bcs_signal_bars',name:'Signal Bars',fam:'BROADCAST',tier:1,
 note:'how much of it was getting through when this one was kept',
 params:[{k:'bars',l:'Bars',t:'range',min:4,max:7,d:5},{k:'trace',l:'Night trace',t:'toggle',d:true},{k:'dbm',l:'Readout',t:'toggle',d:true}],
 // varies: signal strength is drawn from the token, so a run spans full bars to almost none
 render(p,c){const out=[];const n=nz7(c,'sb');
  const B=clamp(I7(num7(p.bars,5)),4,7);
  const lit=1+wpick7(c,'sb',B);
  const X0=44,BW=Math.min(52,300/B),GAP=14,base=376;
  for(let i=0;i<B;i++){const h=46+i*(196/B);
   const x=X0+i*(BW+GAP);
   const on=i<lit;
   out.push(`<rect x="${F7(x)}" y="${F7(base-h)}" width="${F7(BW)}" height="${F7(h)}" rx="4" fill="${on?c.accent:c.ink}" opacity="${on?1:0.18}"/>`);}
  if(p.dbm!==false){const dbm=-104+lit*11;
   out.push(txt(484,318,dbm+' dBm',{f:c.accent,s:30,w:700,fam:'a',an:'end'}));
   out.push(txt(484,338,lit+' OF '+B+' BARS',{f:c.ink,s:9,ls:2.2,op:0.7,an:'end'}));
   out.push(hair7(388,352,484,352,c.ink,1,0.3));
   out.push(txt(484,370,'AS IT WAS RECEIVED',{f:c.ink,s:8,ls:1.6,op:0.5,an:'end'}));}
  if(p.trace!==false){const X1=44,W1=440,ty=140,TH=60;
   let d='M'+X1+' '+F7(ty+TH);
   for(let k=0;k<=64;k++){const u=k/64;d+='L'+F7(X1+u*W1)+' '+F7(ty+TH-clamp(n(u*5.4,0.3),0,1)*TH);}
   out.push(sp7(d,c.ink,1.4,0.6));
   out.push(hair7(X1,ty+TH,X1+W1,ty+TH,c.ink,1,0.35));
   out.push(txt(X1,ty-8,'THE NIGHT, AS IT CAME AND WENT',{f:c.ink,s:8,ls:2.2,op:0.55}));}
  out.push(head7(44,104,'SIGNAL',c.ink,c.accent,86));
  out.push(txt(484,104,'RECEIVED AT '+hhmm(c),{f:c.accent,s:8.5,ls:1.2,an:'end'}));
  out.push(foot7(c,c.ink,438));
  return wrap(out.join(''),c.bg);}},

{id:'bcs_transmission_log',name:'Transmission Log',fam:'BROADCAST',tier:1,
 note:'the page the operator kept, one line per contact, with this one underlined',
 params:[{k:'rows',l:'Entries',t:'range',min:8,max:16,d:12},{k:'rule',l:'Ruled paper',t:'toggle',d:true},{k:'stamp',l:'Stamp',t:'toggle',d:true}],
 // varies: the entry that is this token, its time, its report and its place in the page
 render(p,c){const out=[];const re=rngE7(c,'log');
  const N=clamp(I7(num7(p.rows,12)),8,16);
  const X0=36,W=440,top=132,step=Math.min(21,268/N);
  out.push(plate7(X0,110,W,top-110+N*step+18,mix7(c.bg,c.ink,0.06)));
  ['TIME','CALL','FREQ','RST'].forEach((h,i)=>out.push(txt(X0+14+i*112,124,h,{f:c.ink,s:8,ls:2.4,op:0.7})));
  out.push(hair7(X0+8,130,X0+W-8,130,c.accent,1.2,0.7));
  const mine=wpick7(c,'lg',N);
  const pre=String.fromCharCode(75+ri(rngE7(c,'pre'),0,3));
  for(let i=0;i<N;i++){const y=top+16+i*step;const lit=i===mine;
   if(p.rule!==false&&!lit)out.push(hair7(X0+8,y+4,X0+W-8,y+4,c.ink,0.6,0.14));
   const h=(hourOf(c)-Math.round((mine-i)*0.4)+24)%24;
   const cs=pre+ri(re,0,9)+String.fromCharCode(65+ri(re,0,25))+String.fromCharCode(65+ri(re,0,25));
   const fq=F7(3.5+re()*24)+' MHz';
   const rst=String(ri(re,3,5))+String(ri(re,5,9))+String(ri(re,5,9));
   const f=lit?c.accent:c.ink,op=lit?1:0.72;
   if(lit)out.push(plate7(X0+8,y-11,W-16,step,c.accent,0.12));
   out.push(txt(X0+14,y,pad2(h)+':'+pad2((i*7+13)%60),{f,s:9.5,op}));
   out.push(txt(X0+126,y,cs,{f,s:9.5,w:lit?700:400,op}));
   out.push(txt(X0+238,y,fq,{f,s:9.5,op}));
   out.push(txt(X0+350,y,rst,{f,s:9.5,op}));
   if(lit)out.push(txt(X0+W-14,y,'YOU',{f:c.accent,s:8,ls:1.4,an:'end',w:700}));}
  if(p.stamp!==false){out.push(`<g transform="rotate(-9 410 424)"><rect x="344" y="404" width="132" height="38" rx="3" fill="none" stroke="${c.accent}" stroke-width="2" opacity="0.75"/>`);
   out.push(txt(410,421,'CONFIRMED',{f:c.accent,s:11,ls:2,an:'middle',w:700,op:0.85}));
   out.push(txt(410,434,c.date?up7(c.date):'LOGGED',{f:c.accent,s:7,ls:1.4,an:'middle',op:0.7})+'</g>');}
  out.push(txt(36,424,up7(c.name||'MEMORY'),{f:c.ink,fam:'a',w:700,s:fit(up7(c.name||'MEMORY'),262,0.62,19)}));
  out.push(txt(36,441,'STATION LOG  ·  NO '+pad3(c.token),{f:c.ink,s:8.5,ls:2,op:0.6}));
  return wrap(out.join(''),c.bg);}},

{id:'bcs_call_sign',name:'Call Sign',fam:'BROADCAST',tier:1,
 note:'the card you post to somebody to prove the two of you were on the air together',
 params:[{k:'grid',l:'Grid square',t:'toggle',d:true},{k:'rule',l:'Border rule',t:'toggle',d:true},{k:'mark',l:'Wallet mark',t:'toggle',d:true}],
 // varies: the suffix of the callsign is the tokens, the prefix is the events
 render(p,c){const out=[];const g=geoOf(c);
  const re=rngE7(c,'cs');
  const pre=String.fromCharCode(75+ri(re,0,3))+String(ri(re,0,9));
  const suf=String.fromCharCode(65+wpick7(c,'c1',26))+String.fromCharCode(65+wpick7(c,'c2',26))+String.fromCharCode(65+wpick7(c,'c3',26));
  const call=pre+suf;
  out.push(plate7(32,64,448,300,mix7(c.bg,c.ink,0.08)));
  if(p.rule!==false){out.push(`<rect x="32" y="64" width="448" height="300" fill="none" stroke="${c.accent}" stroke-width="2"/>`);
   out.push(`<rect x="40" y="72" width="432" height="284" fill="none" stroke="${c.ink}" stroke-width="0.8" opacity="0.4"/>`);}
  out.push(txt(256,196,call,{f:c.accent,s:fit(call,400,0.62,72),an:'middle',w:700,fam:'a',ls:2}));
  out.push(hair7(96,216,416,216,c.ink,1,0.4));
  out.push(txt(256,244,'CONFIRMING TWO WAY CONTACT',{f:c.ink,s:9,ls:3.2,an:'middle',op:0.8}));
  const rows=[['DATE',up7(c.date||'UNLOGGED')],['TIME',hhmm(c)+' UTC'],['BAND',F7(3.5+(wpick7(c,'bd',40)/40)*24)+' MHz'],['RST','5'+(5+wpick7(c,'rs',5))+'9']];
  rows.forEach((rw,i)=>{const x=64+i*104;
   out.push(txt(x,286,rw[0],{f:c.ink,s:7.5,ls:2,op:0.55}));
   out.push(txt(x,304,rw[1],{f:c.ink,s:11,w:700}));});
  if(p.grid!==false&&g){const sq=String.fromCharCode(65+clamp(I7((g.lon+180)/20),0,17))+String.fromCharCode(65+clamp(I7((g.lat+90)/10),0,17))+I7(Math.abs(g.lon)%10)+I7(Math.abs(g.lat)%10);
   out.push(txt(64,338,'GRID  '+sq,{f:c.accent,s:10,ls:1.6,w:700}));
   if(g.real)out.push(txt(448,338,coordLabel(g),{f:c.ink,s:8.5,an:'end',op:0.6}));}
  if(p.mark!==false)out.push(identicon(c.wallet,392,268,64,4,c.ink,c.accent));
  out.push(txt(32,112,up7(c.name||'MEMORY'),{f:c.ink,s:fit(up7(c.name||'MEMORY'),0,0.62,11),ls:3,op:0}));
  out.push(head7(56,104,up7(c.name||'MEMORY').slice(0,26),c.ink,c.accent,150));
  out.push(foot7(c,c.ink,420));
  return wrap(out.join(''),c.bg);}},

{id:'bcs_static_field',name:'Static Field',fam:'BROADCAST',tier:3,
 note:'snow with something underneath it; the still is the field frozen on one frame',
 params:[{k:'rows',l:'Scan rows',t:'range',min:40,max:90,d:64},{k:'flicker',l:'Flicker',t:'toggle',d:true},{k:'carrier',l:'Carrier under it',t:'toggle',d:true}],
 // varies: the snow is reseeded per token and the carrier word underneath is the holders callsign
 render(p,c){const out=[];const r=rng7(c,'st');
  const ROWS=clamp(I7(num7(p.rows,64)),40,90);
  const X0=36,Y0=88,W=440,H=284;
  out.push(plate7(X0,Y0,W,H,mix7(c.bg,c.ink,0.1)));
  if(p.carrier!==false){const cw=String.fromCharCode(65+wpick7(c,'s1',26))+String.fromCharCode(65+wpick7(c,'s2',26))+pad3(c.token);
   out.push(txt(256,Y0+H*0.58,cw,{f:c.accent,s:fit(cw,380,0.62,74),an:'middle',w:700,fam:'a',op:0.34,ls:3}));}
  const A=[],B=[];
  for(let j=0;j<ROWS;j++){const y=Y0+(j+0.5)*(H/ROWS);
   let x=X0;const into=j%2?B:A;
   while(x<X0+W){const w=1+r()*13;
    if(r()>0.52)into.push('M'+F7(x)+' '+F7(y)+'h'+F7(Math.min(w,X0+W-x)));
    x+=w+0.6;}}
  const sw=F7(H/ROWS*0.92);
  out.push(`<g>${sp7(A.join(''),c.accent,sw,0.34)}${p.flicker===false?'':'<animate attributeName="opacity" values="1;0.25;0.85;0.4;1" dur="0.9s" repeatCount="indefinite"/>'}</g>`);
  out.push(`<g>${sp7(B.join(''),c.accent,sw,0.22)}${p.flicker===false?'':'<animate attributeName="opacity" values="0.35;1;0.5;1;0.35" dur="1.3s" repeatCount="indefinite"/>'}</g>`);
  let bd='';for(let k=0;k<5;k++)bd+='M'+X0+' '+F7(Y0+r()*H)+'h'+W;
  out.push(sp7(bd,c.bg,F7(H/ROWS*2.2),0.5));
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="none" stroke="${c.ink}" stroke-width="1.6" opacity="0.7"/>`);
  out.push(head7(36,74,'NO SIGNAL, STILL LISTENING',c.ink,c.accent,190));
  out.push(foot7(c,c.ink,414));
  return wrap(out.join(''),c.bg);}},

{id:'bcs_antenna_array',name:'Antenna Array',fam:'BROADCAST',tier:1,
 note:'the pattern the array actually throws, with the bearing this one was received on',
 params:[{k:'elements',l:'Elements',t:'range',min:2,max:6,d:4},{k:'lobes',l:'Side lobes',t:'toggle',d:true},{k:'ring',l:'Bearing ring',t:'toggle',d:true}],
 // varies: the bearing is the tokens, so the same array is remembered from a different direction
 render(p,c){const out=[];
  const E=clamp(I7(num7(p.elements,4)),2,6);
  const cx=256,cy=232,R=140;
  const bear=wpick7(c,'aa',360);
  if(p.ring!==false){out.push(`<circle cx="${cx}" cy="${cy}" r="${R+18}" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.35"/>`);
   let td='';for(let k=0;k<36;k++){const a=k*10-90;const q0=arcPt7(cx,cy,R+18,a),q1=arcPt7(cx,cy,R+(k%3===0?8:13),a);
    td+='M'+F7(q0[0])+' '+F7(q0[1])+'L'+F7(q1[0])+' '+F7(q1[1]);
    if(k%9===0)out.push(txt(arcPt7(cx,cy,R+30,a)[0],arcPt7(cx,cy,R+30,a)[1]+3,String((k*10)%360),{f:c.ink,s:7.5,an:'middle',op:0.5}));}
   out.push(sp7(td,c.ink,1,0.4));}
  let d='';
  for(let k=0;k<=180;k++){const a=k*2-90;
   const th=(a+90)*Math.PI/180;
   let g=Math.abs(Math.cos(th/2));
   g=Math.pow(g,1.5)*Math.abs(Math.sin(E*th/2)/Math.max(0.18,E*Math.sin(th/2)));
   if(p.lobes===false)g=Math.pow(Math.abs(Math.cos(th/2)),2.4);
   const rr=14+clamp(g,0,1)*(R-14);
   const q=arcPt7(cx,cy,rr,a);
   d+=(k?'L':'M')+F7(q[0])+' '+F7(q[1]);}
  out.push(`<path d="${d}Z" fill="${c.ink}" opacity="0.22"/>`);
  out.push(sp7(d+'Z',c.ink,1.8,0.85));
  const bp=arcPt7(cx,cy,R+18,bear-90);
  out.push(hair7(cx,cy,bp[0],bp[1],c.accent,2,0.9));
  out.push(`<circle cx="${F7(bp[0])}" cy="${F7(bp[1])}" r="5.5" fill="${c.accent}"/>`);
  let md='';for(let i=0;i<E;i++){const x=cx-((E-1)/2)*26+i*26;
   md+='M'+F7(x)+' '+F7(cy+8)+'v'+F7(-26);
   md+='M'+F7(x-9)+' '+F7(cy-4)+'h18';}
  out.push(sp7(md,c.accent,2.2,1,'round'));
  out.push(`<circle cx="${cx}" cy="${cy}" r="6" fill="${c.bg}" stroke="${c.accent}" stroke-width="2"/>`);
  out.push(head7(28,72,E+' ELEMENT ARRAY',c.ink,c.accent,138));
  out.push(txt(484,72,'BEARING '+pad3(bear),{f:c.accent,s:9,ls:1.2,an:'end',w:700}));
  out.push(foot7(c,c.ink,446));
  return wrap(out.join(''),c.bg);}},

{id:'bcs_tuning_sweep',name:'Tuning Sweep',fam:'BROADCAST',tier:1,
 note:'one pass across the band, every peak a station, one of them locked',
 params:[{k:'peaks',l:'Stations found',t:'range',min:5,max:13,d:8},{k:'floorline',l:'Noise floor',t:'toggle',d:true},{k:'lock',l:'Lock box',t:'toggle',d:true}],
 // varies: which peak this token locked onto, and the noise between the stations
 render(p,c){const out=[];const re=rngE7(c,'sw');const r=rng7(c,'sw');
  const NP=clamp(I7(num7(p.peaks,8)),5,13);
  const X0=40,W=432,base=346,H=214;
  const pk=[];for(let i=0;i<NP;i++)pk.push({u:0.05+re()*0.9,h:0.35+re()*0.65,w:0.006+re()*0.014});
  const mineI=wpick7(c,'sw',NP);
  let d='M'+X0+' '+F7(base);
  const SN=220;
  for(let k=0;k<=SN;k++){const u=k/SN;
   let v=0.03+0.05*r();
   for(const q of pk)v+=q.h*Math.exp(-Math.pow((u-q.u)/q.w,2)/2);
   d+='L'+F7(X0+u*W)+' '+F7(base-clamp(v,0,1.05)*H);}
  d+='L'+F7(X0+W)+' '+F7(base);
  out.push(fp7(d+'Z',c.ink,0.18));
  out.push(sp7(d,c.ink,1.4,0.9));
  out.push(hair7(X0,base,X0+W,base,c.ink,1.2,0.6));
  if(p.floorline!==false){out.push(sp7('M'+X0+' '+F7(base-H*0.09)+'h'+W,c.ink,1,0.3));
   out.push(txt(X0+W,base-H*0.09-6,'NOISE FLOOR',{f:c.ink,s:7.5,ls:1.4,an:'end',op:0.5}));}
  pk.forEach((q,i)=>{const x=X0+q.u*W,y=base-q.h*H;
   const lit=i===mineI;
   out.push(`<circle cx="${F7(x)}" cy="${F7(y)}" r="${lit?5:3}" fill="${lit?c.accent:c.ink}" opacity="${lit?1:0.6}"/>`);
   if(lit&&p.lock!==false){out.push(`<rect x="${F7(x-24)}" y="${F7(y-20)}" width="48" height="40" fill="none" stroke="${c.accent}" stroke-width="1.6"/>`);
    out.push(txt(clamp(x,50,462),y-28,'LOCK',{f:c.accent,s:8.5,ls:2,an:'middle',w:700}));}});
  let td='';for(let k=0;k<=8;k++){const x=X0+k*(W/8);td+='M'+F7(x)+' '+F7(base)+'v7';
   out.push(txt(x,base+20,F7(0.5+k*0.75)+'M',{f:c.ink,s:7.5,an:'middle',op:0.5}));}
  out.push(sp7(td,c.ink,1,0.5));
  out.push(head7(40,110,'SWEEP OF THE BAND',c.ink,c.accent,152));
  out.push(txt(472,110,NP+' STATIONS FOUND',{f:c.ink,s:8.5,ls:1.2,an:'end',op:0.7}));
  out.push(foot7(c,c.ink,420));
  return wrap(out.join(''),c.bg);}},

// ============================================================== RESONANCE
{id:'res_bell',name:'Bell',fam:'RESONANCE',tier:1,
 note:'a bell is five notes at once; this one names which of them belongs to the holder',
 params:[{k:'strike',l:'Strike rings',t:'toggle',d:true},{k:'crown',l:'Crown',t:'toggle',d:true},{k:'partials',l:'Partial column',t:'toggle',d:true}],
 // varies: which partial is lit, and the fundamental it is measured against
 render(p,c){const out=[];
  const NAMES=['HUM','PRIME','TIERCE','QUINT','NOMINAL'];
  const RAT=[0.5,1,1.2,1.5,2];
  const mine=wpick7(c,'be',5);
  const f0=I7(180+wpick7(c,'bf',60)*4.5);
  const cx=196,top=118,w=190,h=222;
  if(p.strike!==false){for(let k=1;k<=4;k++)out.push(`<circle cx="${cx}" cy="${F7(top+h*0.82)}" r="${F7(96+k*34)}" fill="none" stroke="${c.accent}" stroke-width="1" opacity="${F7(0.26-k*0.05)}"/>`);}
  const L=(g)=>'C'+F7(cx+g*w*0.21)+' '+F7(top+h*0.30)+' '+F7(cx+g*w*0.30)+' '+F7(top+h*0.52)+' '+F7(cx+g*w*0.36)+' '+F7(top+h*0.74)
   +'C'+F7(cx+g*w*0.40)+' '+F7(top+h*0.86)+' '+F7(cx+g*w*0.48)+' '+F7(top+h*0.93)+' '+F7(cx+g*w*0.62)+' '+F7(top+h);
  const Lr=(g)=>'C'+F7(cx+g*w*0.48)+' '+F7(top+h*0.93)+' '+F7(cx+g*w*0.40)+' '+F7(top+h*0.86)+' '+F7(cx+g*w*0.36)+' '+F7(top+h*0.74)
   +'C'+F7(cx+g*w*0.30)+' '+F7(top+h*0.52)+' '+F7(cx+g*w*0.21)+' '+F7(top+h*0.30)+' '+F7(cx+g*w*0.20)+' '+F7(top);
  const body='M'+F7(cx-w*0.2)+' '+F7(top)+L(-1)+'L'+F7(cx+w*0.62)+' '+F7(top+h)+Lr(1)+'Z';
  out.push(fp7(body,c.ink,0.92));
  out.push(fp7('M'+F7(cx-w*0.62)+' '+F7(top+h)+'h'+F7(w*1.24)+'v10h'+F7(-w*1.24)+'Z',c.ink,0.6));
  if(p.crown!==false){out.push(`<path d="M${F7(cx-14)} ${F7(top)}a14 15 0 0 1 28 0" fill="none" stroke="${c.ink}" stroke-width="6"/>`);
   out.push(`<rect x="${F7(cx-24)}" y="${F7(top-4)}" width="48" height="7" rx="3" fill="${c.ink}"/>`);}
  out.push(`<circle cx="${cx}" cy="${F7(top+h*0.70)}" r="9" fill="${c.bg}" opacity="0.5"/>`);
  out.push(hair7(cx,top+h*0.34,cx,top+h*0.70,c.bg,2,0.4));
  if(p.partials!==false){const X=336;
   out.push(txt(X,132,'PARTIALS',{f:c.ink,s:8,ls:3,op:0.7}));
   NAMES.forEach((nm,i)=>{const y=160+i*42;const lit=i===mine;
    out.push(hair7(X,y,X+clamp(RAT[i]*54,20,132),y,lit?c.accent:c.ink,lit?4:2,lit?1:0.42));
    out.push(txt(X,y-9,nm,{f:lit?c.accent:c.ink,s:lit?10:9,w:lit?700:400,op:lit?1:0.7}));
    out.push(txt(X,y+16,I7(f0*RAT[i])+' Hz',{f:lit?c.accent:c.ink,s:8.5,op:lit?0.9:0.45}));});}
  out.push(head7(28,88,'FIVE NOTES AT ONCE',c.ink,c.accent,158));
  out.push(txt(484,88,NAMES[mine]+' IS YOURS',{f:c.accent,s:8.5,ls:1.2,an:'end'}));
  out.push(foot7(c,c.ink,432));
  return wrap(out.join(''),c.bg);}},

{id:'res_tuning_fork',name:'Tuning Fork',fam:'RESONANCE',tier:3,
 note:'the tines swing; the still is the fork at full deflection with its pitch stamped on it',
 params:[{k:'ghosts',l:'Ghost tines',t:'range',min:2,max:6,d:4},{k:'swing',l:'Swing',t:'toggle',d:true}],
 // varies: the pitch stamped into the steel is derived from the wallet, one fork per holder
 render(p,c){const out=[];
  const G=clamp(I7(num7(p.ghosts,4)),2,6);
  const hz=I7(196+wpick7(c,'tf',56)*5.5);
  const cx=256,topY=104,tineH=196,gapT=30;
  const tine=(dx,op,wdt)=>sp7('M'+F7(cx+dx-gapT)+' '+F7(topY)+'V'+F7(topY+tineH)
   +'M'+F7(cx-dx+gapT)+' '+F7(topY)+'V'+F7(topY+tineH),c.ink,wdt,op,'round');
  for(let k=G;k>=1;k--){const dx=-k*4.2;
   out.push(tine(dx,F7(0.08+0.04*(G-k)),9));}
  out.push(`<g>${p.swing===false?'':`<animateTransform attributeName="transform" type="translate" values="0 0;-3 0;0 0;3 0;0 0" dur="0.6s" repeatCount="indefinite"/>`}`
   +tine(0,0.95,10)+'</g>');
  out.push(sp7('M'+F7(cx-gapT)+' '+F7(topY+tineH)+'Q'+cx+' '+F7(topY+tineH+34)+' '+F7(cx+gapT)+' '+F7(topY+tineH),c.ink,10,0.95,'round'));
  out.push(`<rect x="${cx-7}" y="${F7(topY+tineH+22)}" width="14" height="88" rx="6" fill="${c.ink}"/>`);
  out.push(`<circle cx="${cx}" cy="${F7(topY+tineH+116)}" r="13" fill="${c.ink}"/>`);
  out.push(txt(cx+56,topY+tineH+60,hz+' Hz',{f:c.accent,s:26,w:700,fam:'a'}));
  out.push(txt(cx+56,topY+tineH+80,'STAMPED IN THE STEEL',{f:c.ink,s:8,ls:1.8,op:0.6}));
  let wd='';for(let k=1;k<=4;k++){const rr=22+k*17;
   wd+=arcD7(cx-gapT-6,topY+22,rr,120,240);
   wd+=arcD7(cx+gapT+6,topY+22,rr,-60,60);}
  out.push(sp7(wd,c.accent,1.2,0.3));
  out.push(head7(28,76,'ONE PURE THING',c.ink,c.accent,124));
  out.push(foot7(c,c.ink,462));
  return wrap(out.join(''),c.bg);}},

{id:'res_glass_rim',name:'Rim Tone',fam:'RESONANCE',tier:1,
 note:'a wet finger round a glass, seen from above as the mode it settles into',
 params:[{k:'mode',l:'Mode lobes',t:'range',min:2,max:6,d:3},{k:'profile',l:'Profile',t:'toggle',d:true},{k:'wet',l:'Water line',t:'toggle',d:true}],
 // varies: the number of lobes and the water level, both taken off the wallet
 render(p,c){const out=[];
  const M=clamp(I7(num7(p.mode,3))+wpick7(c,'gm',2),2,7);
  const cx=176,cy=214,R=112;
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c.ink}" stroke-width="1.4" opacity="0.45" stroke-dasharray="3 5"/>`);
  for(let g=0;g<3;g++){const amp=(g===1?1:0.52)*13;
   let d='';
   for(let k=0;k<=96;k++){const a=k*(360/96);
    const rr=R+amp*Math.cos(M*a*Math.PI/180)*(g===2?-1:1);
    const q=arcPt7(cx,cy,rr,a);d+=(k?'L':'M')+F7(q[0])+' '+F7(q[1]);}
   out.push(sp7(d+'Z',g===1?c.accent:c.ink,g===1?2.4:1.4,g===1?1:0.4));}
  for(let k=0;k<2*M;k++){const a=(k+0.5)*(180/M);const q=arcPt7(cx,cy,R,a);
   out.push(`<circle cx="${F7(q[0])}" cy="${F7(q[1])}" r="3.4" fill="${c.ink}"/>`);}
  out.push(txt(cx,cy+4,M+' LOBES',{f:c.ink,s:11,ls:1.6,an:'middle',w:700,op:0.7}));
  if(p.profile!==false){const gx=396,gy=150,gw=52,gh=130;
   out.push(sp7('M'+F7(gx-gw*0.62)+' '+F7(gy)+'C'+F7(gx-gw*0.6)+' '+F7(gy+gh*0.62)+' '+F7(gx-gw*0.22)+' '+F7(gy+gh*0.7)+' '+F7(gx-gw*0.14)+' '+F7(gy+gh)
    +'M'+F7(gx+gw*0.62)+' '+F7(gy)+'C'+F7(gx+gw*0.6)+' '+F7(gy+gh*0.62)+' '+F7(gx+gw*0.22)+' '+F7(gy+gh*0.7)+' '+F7(gx+gw*0.14)+' '+F7(gy+gh),c.ink,2.4,0.9,'round'));
   out.push(sp7('M'+F7(gx-28)+' '+F7(gy+gh)+'h56',c.ink,3,0.9,'round'));
   out.push(hair7(gx,gy+gh,gx,gy+gh-6,c.ink,3));
   const lvl=gy+gh*0.30+(wpick7(c,'gw',40)/40)*gh*0.34;
   if(p.wet!==false){out.push(fp7('M'+F7(gx-gw*0.55)+' '+F7(lvl)+'h'+F7(gw*1.1)+'v'+F7(gy+gh*0.66-lvl)+'h'+F7(-gw*1.1)+'Z',c.accent,0.24));
    out.push(sp7('M'+F7(gx-gw*0.55)+' '+F7(lvl)+'h'+F7(gw*1.1),c.accent,2,0.9));
    out.push(txt(gx+gw*0.62+8,lvl+3.5,'WATER',{f:c.accent,s:8,ls:1.4,op:0.85}));}
   let rd='';for(let k=1;k<=3;k++)rd+=arcD7(gx,gy,26+k*13,-150,-30);
   out.push(sp7(rd,c.accent,1.2,0.35));}
  out.push(head7(28,84,'RIM TONE',c.ink,c.accent,104));
  out.push(txt(484,84,'MODE '+M+' WAS YOURS',{f:c.accent,s:8.5,ls:1.2,an:'end'}));
  out.push(foot7(c,c.ink,406));
  return wrap(out.join(''),c.bg);}},

{id:'res_interference',name:'Interference',fam:'RESONANCE',tier:1,
 note:'two sources and the lines where they cancel; the holder stood on one of them',
 params:[{k:'fronts',l:'Wavefronts',t:'range',min:8,max:20,d:14},{k:'fringes',l:'Fringe lines',t:'toggle',d:true},{k:'sep',l:'Separation',t:'range',min:80,max:200,d:150}],
 // varies: where the listener stood between the two stacks, and whether it cancelled or doubled there
 render(p,c){const out=[];const r=rng7(c,'if');
  const NF=clamp(I7(num7(p.fronts,14)),8,20);
  const sep=clamp(I7(num7(p.sep,150)),80,200);
  const cy=250,ax=256-sep/2,bx=256+sep/2;
  const lam=34;
  let d='';
  for(let k=1;k<=NF;k++){const rr=k*lam*0.62;
   d+=arcD7(ax,cy,rr,0,180)+arcD7(ax,cy,rr,180,360);
   d+=arcD7(bx,cy,rr,0,180)+arcD7(bx,cy,rr,180,360);}
  out.push(sp7(d,c.ink,0.9,0.34));
  if(p.fringes!==false){const D=(x,y)=>Math.hypot(x-ax,y-cy)-Math.hypot(x-bx,y-cy);
   for(let m=-4;m<=3;m++){const target=(m+0.5)*lam;
    if(Math.abs(target)>=sep-2)continue;
    let fd='',pen=false;
    for(let y=84;y<=430;y+=5){
     let prev=D(34,y)-target,hit=null;
     for(let x=36;x<=478;x+=3){const cur=D(x,y)-target;
      if(prev===0||(prev<0)!==(cur<0)){hit=x-3+3*(Math.abs(prev)/Math.max(1e-6,Math.abs(prev)+Math.abs(cur)));break;}
      prev=cur;}
     if(hit==null){pen=false;continue;}
     fd+=(pen?'L':'M')+F7(hit)+' '+F7(y);pen=true;}
    out.push(sp7(fd,c.ink,1.4,0.42,'round'));}
   out.push(sp7('M256 84V430',c.accent,1.8,0.6));
   out.push(txt(262,96,'CENTRE',{f:c.accent,s:7.5,ls:1.6,op:0.8}));}
  [ax,bx].forEach((x,i)=>{out.push(`<rect x="${F7(x-17)}" y="${F7(cy-22)}" width="34" height="44" rx="3" fill="${c.ink}"/>`);
   out.push(`<circle cx="${F7(x)}" cy="${F7(cy)}" r="9" fill="${c.bg}"/>`);
   out.push(txt(x,cy+42,i?'B':'A',{f:c.ink,s:10,ls:1.4,an:'middle',w:700,op:0.8}));});
  const px=72+r()*368,py=300+r()*112;
  const dd=Math.abs(Math.hypot(px-ax,py-cy)-Math.hypot(px-bx,py-cy));
  const phase=(dd%lam)/lam;
  const dead=phase>0.32&&phase<0.68;
  out.push(`<circle cx="${F7(px)}" cy="${F7(py)}" r="8" fill="${c.bg}" stroke="${c.accent}" stroke-width="2.4"/>`);
  out.push(`<circle cx="${F7(px)}" cy="${F7(py)}" r="2.4" fill="${c.accent}"/>`);
  out.push(txt(clamp(px,54,458),clamp(py+24,120,436),dead?'IT CANCELLED HERE':'IT DOUBLED HERE',{f:c.accent,s:9,ls:1.2,an:'middle',w:700}));
  out.push(head7(28,72,'TWO STACKS, ONE ROOM',c.ink,c.accent,158));
  out.push(plate7(0,446,512,66,c.bg,0.9));
  out.push(foot7(c,c.ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'res_harmonic_series',name:'Harmonic Series',fam:'RESONANCE',tier:1,
 note:'the whole ladder a string can climb, with the rung that answered for this one',
 params:[{k:'n',l:'Harmonics',t:'range',min:8,max:16,d:12},{k:'nodes',l:'Node dots',t:'toggle',d:true},{k:'ratios',l:'Ratios',t:'toggle',d:true}],
 // varies: which harmonic belongs to the holder, named and measured against the fundamental
 render(p,c){const out=[];
  const N=clamp(I7(num7(p.n,12)),8,16);
  const X0=86,W=336,top=98,step=Math.min(26,300/N);
  const mine=1+wpick7(c,'hm',N);
  const f0=I7(48+wpick7(c,'hf',40)*2.2);
  for(let k=1;k<=N;k++){const y=top+(k-1)*step;
   const lit=k===mine;
   const amp=Math.min(step*0.44,11);
   let d='M'+F7(X0)+' '+F7(y);
   const SEG=Math.max(24,k*8);
   for(let i=1;i<=SEG;i++){const u=i/SEG;
    d+='L'+F7(X0+u*W)+' '+F7(y-Math.sin(u*Math.PI*k)*amp);}
   out.push(sp7(d,lit?c.accent:c.ink,lit?2.4:1.2,lit?1:0.55));
   if(p.nodes!==false){let nd='';for(let i=0;i<=k;i++)nd+=dotD7(X0+(i/k)*W,y,lit?3.2:2.2);
    out.push(fp7(nd,lit?c.accent:c.ink,lit?1:0.5));}
   out.push(txt(X0-12,y+3.5,String(k),{f:lit?c.accent:c.ink,s:lit?11:9,an:'end',w:lit?700:400,op:lit?1:0.6}));
   if(p.ratios!==false)out.push(txt(X0+W+12,y+3.5,I7(f0*k)+' Hz',{f:lit?c.accent:c.ink,s:lit?9.5:8,w:lit?700:400,op:lit?1:0.45}));}
  out.push(head7(28,80,'HARMONIC SERIES ON '+f0+' Hz',c.ink,c.accent,190));
  out.push(txt(484,80,'THE '+mine+(mine===1?'ST':(mine===2?'ND':(mine===3?'RD':'TH')))+' IS YOURS',{f:c.accent,s:8.5,ls:1.2,an:'end'}));
  out.push(foot7(c,c.ink,446));
  return wrap(out.join(''),c.bg);}},

{id:'res_sympathetic',name:'Sympathetic Strings',fam:'RESONANCE',tier:1,
 note:'one string is struck and the ones that share its arithmetic answer on their own',
 params:[{k:'strings',l:'Strings',t:'range',min:9,max:17,d:13},{k:'bridge',l:'Bridge',t:'toggle',d:true},{k:'label',l:'Answer labels',t:'toggle',d:true}],
 // varies: which string was struck, so a different set answers for every holder
 render(p,c){const out=[];
  const N=clamp(I7(num7(p.strings,13)),9,17);
  const X0=56,W=400,topY=110,botY=384;
  const struck=wpick7(c,'sy',N);
  for(let i=0;i<N;i++){const x=X0+(i+0.5)*(W/N);
   const rel=(i+1)/(struck+1);
   const answers=i!==struck&&(Math.abs(rel-Math.round(rel))<0.02||Math.abs(1/rel-Math.round(1/rel))<0.02);
   const amp=i===struck?15:(answers?6:0);
   if(amp>0){for(let g=-1;g<=1;g+=2){let d='M'+F7(x)+' '+F7(topY);
     for(let k=1;k<=30;k++){const u=k/30;
      d+='L'+F7(x+g*Math.sin(u*Math.PI)*amp)+' '+F7(topY+u*(botY-topY));}
     out.push(sp7(d,i===struck?c.accent:c.ink,i===struck?1.8:1.2,i===struck?0.85:0.45));}}
   out.push(hair7(x,topY,x,botY,i===struck?c.accent:c.ink,i===struck?2.6:1.2,i===struck?1:(answers?0.75:0.34)));
   if(p.label!==false&&answers)out.push(txt(x,botY+30,'ANS',{f:c.ink,s:7,ls:0.8,an:'middle',op:0.7}));
   if(i===struck)out.push(txt(x,botY+30,'STRUCK',{f:c.accent,s:7.5,ls:0.8,an:'middle',w:700}));
   out.push(txt(x,topY-10,String(i+1),{f:c.ink,s:7.5,an:'middle',op:0.45}));}
  if(p.bridge!==false){out.push(plate7(X0-10,topY-4,W+20,7,c.ink,0.9));
   out.push(plate7(X0-10,botY-3,W+20,7,c.ink,0.9));}
  out.push(head7(28,80,'STRING '+(struck+1)+' WAS STRUCK',c.ink,c.accent,164));
  out.push(txt(484,80,'THE REST ANSWERED',{f:c.accent,s:8.5,ls:1.2,an:'end'}));
  out.push(foot7(c,c.ink,452));
  return wrap(out.join(''),c.bg);}},

{id:'res_helmholtz',name:'Helmholtz Resonator',fam:'RESONANCE',tier:1,
 note:'a bottle is a spring made of air; the neck the holder got decides the note',
 params:[{k:'neck',l:'Neck length',t:'range',min:20,max:70,d:44},{k:'plug',l:'Air plug',t:'toggle',d:true},{k:'wave',l:'Blown note',t:'toggle',d:true}],
 // varies: neck length and body volume come from the wallet, and the note follows from the geometry
 render(p,c){const out=[];
  const nk=clamp(I7(num7(p.neck,44))+wpick7(c,'hn',24)-12,16,78);
  const vol=0.72+wpick7(c,'hv',40)/60;
  const cx=180,neckW=34,bodyW=132,topY=112;
  const bodyTop=topY+nk,bodyH=F7(140*vol);
  const f=I7(343/(2*Math.PI)*Math.sqrt((Math.PI*Math.pow(neckW/2,2))/Math.max(1,(bodyW*bodyH*0.6*nk)))*1000);
  const d='M'+F7(cx-neckW/2)+' '+F7(topY)+'V'+F7(bodyTop)
   +'C'+F7(cx-neckW/2)+' '+F7(bodyTop+22)+' '+F7(cx-bodyW/2)+' '+F7(bodyTop+14)+' '+F7(cx-bodyW/2)+' '+F7(bodyTop+46)
   +'V'+F7(bodyTop+bodyH)+'h'+F7(bodyW)+'V'+F7(bodyTop+46)
   +'C'+F7(cx+bodyW/2)+' '+F7(bodyTop+14)+' '+F7(cx+neckW/2)+' '+F7(bodyTop+22)+' '+F7(cx+neckW/2)+' '+F7(bodyTop)
   +'V'+F7(topY)+'Z';
  out.push(fp7(d,c.ink,0.14));
  out.push(sp7(d,c.ink,2.2,0.9,'round'));
  if(p.plug!==false){out.push(plate7(cx-neckW/2+2,topY+2,neckW-4,nk-4,c.accent,0.5));
   out.push(txt(cx+neckW/2+14,topY+nk*0.5,'AIR PLUG',{f:c.accent,s:8.5,ls:1.4}));
   out.push(hair7(cx+neckW/2+2,topY+nk*0.5-4,cx+neckW/2+10,topY+nk*0.5-4,c.accent,1,0.8));
   let sd='';for(let k=1;k<=5;k++)sd+='M'+F7(cx-bodyW*0.32)+' '+F7(bodyTop+52+k*((bodyH-60)/6))+'q'+F7(bodyW*0.16)+' -9 '+F7(bodyW*0.32)+' 0q'+F7(bodyW*0.16)+' 9 '+F7(bodyW*0.32)+' 0';
   out.push(sp7(sd,c.accent,1.4,0.42));}
  if(p.wave!==false){let wd='';for(let k=1;k<=4;k++)wd+=arcD7(cx,topY-2,16+k*15,-150,-30);
   out.push(sp7(wd,c.accent,1.4,F7(0.5)));}
  out.push(txt(346,214,f+' Hz',{f:c.accent,s:32,w:700,fam:'a'}));
  out.push(txt(346,236,'THE NOTE IT BLOWS',{f:c.ink,s:8.5,ls:1.8,op:0.65}));
  out.push(txt(346,272,'NECK  '+nk+' mm',{f:c.ink,s:10,op:0.85}));
  out.push(txt(346,292,'BODY  '+I7(vol*100)+' ml',{f:c.ink,s:10,op:0.85}));
  out.push(hair7(346,308,464,308,c.ink,1,0.35));
  out.push(txt(346,326,'A SPRING MADE OF AIR',{f:c.ink,s:8,ls:1.6,op:0.5}));
  out.push(head7(28,84,'HELMHOLTZ',c.ink,c.accent,108));
  out.push(foot7(c,c.ink,452));
  return wrap(out.join(''),c.bg);}},

// ================================================================= RECORD
{id:'rec_groove_macro',name:'Groove, Magnified',fam:'RECORD',tier:1,
 note:'close enough to see the two walls wiggling, which is the sound itself and nothing else',
 params:[{k:'grooves',l:'Grooves',t:'range',min:3,max:7,d:5},{k:'stylus',l:'Stylus',t:'toggle',d:true},{k:'scale',l:'Scale bar',t:'toggle',d:true}],
 // varies: the wiggle is a field seeded off the token, so each holder owns a different half second
 render(p,c){const out=[];const n=nz7(c,'gr');
  const G=clamp(I7(num7(p.grooves,5)),3,7);
  const X0=36,W=440,top=112,H=252;
  const mid=Math.floor(G/2);
  for(let g=0;g<G;g++){const yc=top+(g+0.5)*(H/G);
   const big=g===mid;
   const wall=big?15:8;
   const amp=big?11:5.5;
   for(const sgn of [-1,1]){let d='';
    for(let k=0;k<=110;k++){const u=k/110;
     const m=(n(u*7.2+g*3.1,g*1.7)-0.5)*2*amp;
     d+=(k?'L':'M')+F7(X0+u*W)+' '+F7(yc+sgn*wall+m);}
    out.push(sp7(d,big?c.accent:c.ink,big?2:1.2,big?0.95:0.4));}
   let fl='';
   for(let k=0;k<=110;k++){const u=k/110;
    const m=(n(u*7.2+g*3.1,g*1.7)-0.5)*2*amp;
    fl+=(k?'L':'M')+F7(X0+u*W)+' '+F7(yc+m);}
   out.push(sp7(fl,big?c.accent:c.ink,big?1:0.7,big?0.35:0.16));}
  if(p.stylus!==false){const yc=top+(mid+0.5)*(H/G);
   const sx=X0+W*0.5+((c.token%17)-8)*11;
   const m=(n((sx-X0)/W*7.2+mid*3.1,mid*1.7)-0.5)*2*11;
   out.push(fp7('M'+F7(sx-16)+' '+F7(yc+m-58)+'L'+F7(sx+16)+' '+F7(yc+m-58)+'L'+F7(sx)+' '+F7(yc+m-6)+'Z',c.ink,0.9));
   out.push(`<circle cx="${F7(sx)}" cy="${F7(yc+m)}" r="5.5" fill="${c.accent}"/>`);
   out.push(hair7(sx,yc+m-58,sx,yc+m-84,c.ink,4,0.85));
   out.push(txt(clamp(sx,52,460),yc+m-92,'STYLUS',{f:c.ink,s:8,ls:2,an:'middle',op:0.75}));}
  if(p.scale!==false){out.push(sp7('M'+X0+' '+F7(top+H+22)+'h68m0 -5v10m-68 -10v10',c.ink,1.4,0.7));
   out.push(txt(X0+78,top+H+26,'50 MICRONS',{f:c.ink,s:8,ls:1.6,op:0.6}));}
  out.push(head7(36,96,'ONE GROOVE, MAGNIFIED',c.ink,c.accent,178));
  out.push(foot7(c,c.ink,432));
  return wrap(out.join(''),c.bg);}},

{id:'rec_tape_spool',name:'Tape Spool',fam:'RECORD',tier:1,
 note:'how far into the reel this one was, read off the amount left on each side',
 params:[{k:'spokes',l:'Spokes',t:'range',min:3,max:6,d:4},{k:'counter',l:'Counter',t:'toggle',d:true},{k:'heads',l:'Head block',t:'toggle',d:true}],
 // varies: the position through the reel is the tokens place in the run, so the spools sit differently
 render(p,c){const out=[];
  const S=clamp(I7(num7(p.spokes,4)),3,6);
  const t=clamp(c.token/Math.max(1,c.total||c.claims||1),0.05,0.95);
  const cyy=214,lx=142,rx=370,HUB=30,MAXR=88;
  const reel=(x,fill)=>{const rr=HUB+Math.sqrt(clamp(fill,0,1))*(MAXR-HUB);
   let s='';
   s+=`<circle cx="${x}" cy="${cyy}" r="${MAXR+8}" fill="none" stroke="${c.ink}" stroke-width="1.4" opacity="0.4"/>`;
   s+=`<circle cx="${x}" cy="${cyy}" r="${F7(rr)}" fill="${c.ink}" opacity="0.72"/>`;
   for(let k=1;k<=6;k++){const q=HUB+(rr-HUB)*k/7;
    if(q>HUB+1)s+=`<circle cx="${x}" cy="${cyy}" r="${F7(q)}" fill="none" stroke="${c.bg}" stroke-width="0.6" opacity="0.35"/>`;}
   s+=`<circle cx="${x}" cy="${cyy}" r="${HUB}" fill="${c.bg}"/>`;
   s+=`<circle cx="${x}" cy="${cyy}" r="${HUB}" fill="none" stroke="${c.ink}" stroke-width="2"/>`;
   let sd='';for(let k=0;k<S;k++){const a=k*(360/S)+(x===lx?12:-24);
    const q0=arcPt7(x,cyy,10,a),q1=arcPt7(x,cyy,HUB-2,a);
    sd+='M'+F7(q0[0])+' '+F7(q0[1])+'L'+F7(q1[0])+' '+F7(q1[1]);}
   s+=sp7(sd,c.ink,4,0.8,'round');
   s+=`<circle cx="${x}" cy="${cyy}" r="6" fill="${c.ink}"/>`;
   return s;};
  out.push(reel(lx,1-t));
  out.push(reel(rx,t));
  const lr=HUB+Math.sqrt(1-t)*(MAXR-HUB),rr2=HUB+Math.sqrt(t)*(MAXR-HUB);
  out.push(sp7('M'+F7(lx)+' '+F7(cyy-lr)+'Q'+256+' '+F7(cyy-MAXR-26)+' '+F7(rx)+' '+F7(cyy-rr2),c.accent,2.4,0.95));
  if(p.heads!==false){out.push(plate7(232,cyy-MAXR-40,48,26,c.ink,0.9));
   out.push(txt(256,cyy-MAXR-24,'HEAD',{f:c.bg,s:8,ls:1.6,an:'middle',w:700}));}
  if(p.counter!==false){out.push(plate7(196,336,120,42,mix7(c.bg,c.ink,0.16)));
   out.push(`<rect x="196" y="336" width="120" height="42" fill="none" stroke="${c.ink}" stroke-width="1.2" opacity="0.6"/>`);
   const cnt=pad3(I7(t*999)).slice(-3);
   out.push(txt(256,367,cnt+'.'+String(c.token%10),{f:c.accent,s:26,an:'middle',w:700}));
   out.push(txt(256,392,'COUNTER',{f:c.ink,s:7.5,ls:3,an:'middle',op:0.55}));}
  out.push(head7(28,86,I7(t*100)+'% THROUGH THE REEL',c.ink,c.accent,182));
  out.push(foot7(c,c.ink,452));
  return wrap(out.join(''),c.bg);}},

{id:'rec_cue_sheet',name:'Cue Sheet',fam:'RECORD',tier:1,
 note:'the running sheet somebody worked off, with the cue that was live when this was kept',
 params:[{k:'cues',l:'Cues',t:'range',min:7,max:14,d:10},{k:'onair',l:'On air lamp',t:'toggle',d:true},{k:'grid',l:'Column rules',t:'toggle',d:true}],
 // varies: the live cue, its timecode and its source, all indexed off the token
 render(p,c){const out=[];const re=rngE7(c,'cue');
  const N=clamp(I7(num7(p.cues,10)),7,14);
  const SRC=['FLOOR','HOUSE','ROOM','TAPE','LINE','AMBI'];
  const X0=32,W=448,top=126,step=Math.min(24,268/N);
  out.push(head7(32,100,'CUE SHEET',c.ink,c.accent,110));
  ['CUE','IN','NAME','SRC'].forEach((h,i)=>out.push(txt(X0+12+[0,54,140,352][i],116,h,{f:c.ink,s:7.5,ls:2.2,op:0.6})));
  out.push(hair7(X0,121,X0+W,121,c.ink,1.2,0.5));
  const mine=wpick7(c,'cu',N);
  const names=setlist7(c,N);
  let acc=0;
  for(let i=0;i<N;i++){const y=top+14+i*step;const lit=i===mine;
   const dur=ri(re,120,420);
   const tc=pad2(I7(acc/60))+':'+pad2(acc%60)+':'+pad2(ri(re,0,24));
   acc+=dur;
   if(lit)out.push(plate7(X0,y-12,W,step,c.accent,0.14));
   const f=lit?c.accent:c.ink,op=lit?1:0.75;
   out.push(txt(X0+12,y,'Q'+pad2(i+1),{f,s:10,w:700,op}));
   out.push(txt(X0+66,y,tc,{f,s:9.5,op:lit?0.95:0.6}));
   out.push(txt(X0+152,y,names[i],{f,s:11,fam:'a',w:lit?700:400,op}));
   out.push(txt(X0+364,y,SRC[i%SRC.length],{f,s:9,ls:1.2,op:lit?0.95:0.5}));
   if(p.grid!==false)out.push(hair7(X0,y+step-12,X0+W,y+step-12,c.ink,0.6,0.12));
   if(lit)out.push(txt(X0+W-12,y,'LIVE',{f:c.accent,s:8.5,ls:1.6,an:'end',w:700}));}
  if(p.onair!==false){const y=top+14+N*step+26;
   out.push(`<rect x="${X0}" y="${F7(y-20)}" width="150" height="34" rx="17" fill="${c.accent}"/>`);
   out.push(txt(X0+75,y+3,'ON AIR',{f:c.bg,s:14,ls:4,an:'middle',w:700}));
   out.push(txt(X0+166,y+3,'SINCE '+hhmm(c),{f:c.ink,s:10,ls:1.4,op:0.7}));}
  out.push(foot7(c,c.ink,470));
  return wrap(out.join(''),c.bg);}},

{id:'rec_needle_drop',name:'Needle Drop',fam:'RECORD',tier:1,
 note:'the arm put down on one band of the side, which is the track this one walked in on',
 params:[{k:'bands',l:'Bands',t:'range',min:4,max:8,d:6},{k:'arm',l:'Tonearm',t:'toggle',d:true},{k:'dust',l:'Dust',t:'toggle',d:true}],
 // varies: which band the stylus is resting in, named from the running order
 render(p,c){const out=[];const r=rng7(c,'nd');
  const B=clamp(I7(num7(p.bands,6)),4,8);
  const cx=112,cy=442,R0=72,R1=392;
  const mine=wpick7(c,'nd',B);
  const names=setlist7(c,B);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R1}" fill="${mix7(c.bg,c.ink,0.13)}"/>`);
  for(let b=0;b<B;b++){const r0=R0+b*((R1-R0)/B)+6,r1=R0+(b+1)*((R1-R0)/B)-4;
   const lit=b===mine;
   let d='';const n=Math.max(3,Math.round((r1-r0)/4));
   for(let k=0;k<n;k++){const rr=r0+k*((r1-r0)/n);
    d+=arcD7(cx,cy,rr,-92,-2);}
   out.push(sp7(d,lit?c.accent:c.ink,lit?1.1:0.8,lit?0.75:0.3));
   out.push(sp7(arcD7(cx,cy,r1+2,-92,-2),c.bg,2.6,0.8));}
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="${c.accent}" opacity="0.9"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="4" fill="${c.bg}"/>`);
  const mr=R0+(mine+0.5)*((R1-R0)/B);
  const sp0=arcPt7(cx,cy,mr,-46);
  if(p.arm!==false){out.push(hair7(sp0[0],sp0[1],470,116,c.ink,7,0.95));
   out.push(hair7(470,116,494,102,c.ink,7,0.95));
   out.push(`<rect x="476" y="84" width="30" height="22" rx="5" fill="${c.ink}"/>`);
   out.push(`<circle cx="470" cy="116" r="15" fill="${c.ink}"/>`);
   out.push(`<circle cx="470" cy="116" r="5" fill="${c.bg}"/>`);
   const ang=Math.atan2(sp0[1]-96,sp0[0]-486)*180/Math.PI;
   out.push(`<g transform="rotate(${F7(ang)} ${F7(sp0[0])} ${F7(sp0[1])})"><rect x="${F7(sp0[0]-24)}" y="${F7(sp0[1]-11)}" width="34" height="22" rx="3" fill="${c.ink}"/></g>`);
   out.push(`<circle cx="${F7(sp0[0])}" cy="${F7(sp0[1])}" r="5" fill="${c.accent}"/>`);
   out.push(`<circle cx="${F7(sp0[0])}" cy="${F7(sp0[1])}" r="13" fill="none" stroke="${c.accent}" stroke-width="1.4" opacity="0.8"/>`);}
  if(p.dust!==false){let dd='';for(let i=0;i<40;i++){const a=-92+r()*90,rr=R0+r()*(R1-R0);
    const q=arcPt7(cx,cy,rr,a);dd+=dotD7(q[0],q[1],0.7+r()*1.3);}
   out.push(fp7(dd,c.accent,0.3));}
  out.push(plate7(150,62,236,96,c.bg,0.82));
  out.push(txt(164,88,'BAND '+(mine+1),{f:c.accent,s:11,ls:2,w:700}));
  out.push(txt(164,116,names[mine],{f:c.ink,s:fit(names[mine],218,0.62,22),fam:'a',w:700}));
  out.push(txt(164,140,'IS WHERE YOU CAME IN',{f:c.ink,s:8.5,ls:2,op:0.6}));
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0-13}" fill="none" stroke="${c.bg}" stroke-width="1" opacity="0.35"/>`);
  out.push(txt(cx+30,cy-40,'SIDE A',{f:c.bg,s:9,ls:1.6,an:'middle',w:700,op:0.7,rot:-45}));
  out.push(plate7(0,458,512,54,c.bg,0.86));
  out.push(txt(28,486,up7(c.name||'MEMORY'),{f:c.ink,fam:'a',w:700,s:fit(up7(c.name||'MEMORY'),250,0.62,16)}));
  out.push(txt(484,486,'NO '+pad3(c.token),{f:c.accent,s:11,an:'end',w:700}));
  return wrap(out.join(''),c.bg);}},

{id:'rec_track_listing',name:'Track Listing',fam:'RECORD',tier:1,
 note:'both sides printed out, with a dot against the one that was playing',
 params:[{k:'perside',l:'Tracks a side',t:'range',min:4,max:7,d:5},{k:'times',l:'Times',t:'toggle',d:true},{k:'spine',l:'Centre rule',t:'toggle',d:true}],
 // varies: the marked track, and the total running time printed under it
 render(p,c){const out=[];const re=rngE7(c,'tl');
  const PS=clamp(I7(num7(p.perside,5)),4,7);
  const all=setlist7(c,PS*2);
  const mine=wpick7(c,'tl',PS*2);
  const times=[];let tot=0;
  for(let i=0;i<PS*2;i++){const m=ri(re,2,7),s=ri(re,0,59);times.push(pad2(m)+':'+pad2(s));tot+=m*60+s;}
  ['A','B'].forEach((side,sd)=>{const X=sd?282:44;
   out.push(txt(X,120,'SIDE '+side,{f:c.accent,s:13,ls:4,w:700}));
   out.push(hair7(X,130,X+186,130,c.ink,1.2,0.5));
   for(let i=0;i<PS;i++){const gi=sd*PS+i;const y=162+i*46;const lit=gi===mine;
    out.push(txt(X,y,String(i+1),{f:c.ink,s:9,op:0.45}));
    const nm=all[gi];
    out.push(txt(X+18,y,nm,{f:lit?c.accent:c.ink,s:Math.min(15,fit(nm,150,0.6,15)),fam:'a',w:700,op:lit?1:0.9}));
    if(p.times!==false)out.push(txt(X+186,y,times[gi],{f:c.ink,s:9,an:'end',op:0.55}));
    if(lit){out.push(`<circle cx="${X-11}" cy="${F7(y-4)}" r="4.5" fill="${c.accent}"/>`);
     out.push(txt(X+18,y+15,'PLAYING WHEN YOU KEPT IT',{f:c.accent,s:7.5,ls:1.4,op:0.9}));}
    out.push(hair7(X,y+26,X+186,y+26,c.ink,0.6,0.14));}});
  if(p.spine!==false)out.push(hair7(256,112,256,400,c.ink,0.8,0.25));
  out.push(txt(44,428,'TOTAL '+pad2(I7(tot/60))+':'+pad2(tot%60),{f:c.ink,s:10,ls:1.6,op:0.75}));
  out.push(txt(468,428,I7(c.total||c.claims||1)+' PRESSED',{f:c.ink,s:10,ls:1.6,an:'end',op:0.75}));
  out.push(head7(44,94,'TRACK LISTING',c.ink,c.accent,124));
  out.push(foot7(c,c.ink,470));
  return wrap(out.join(''),c.bg);}},

{id:'rec_runout_etch',name:'Run Out Groove',fam:'RECORD',tier:1,
 note:'the dead wax, where whoever cut it scratched something in by hand',
 params:[{k:'rings',l:'Run out rings',t:'range',min:10,max:26,d:18},{k:'etch',l:'Etched line',t:'toggle',d:true},{k:'lock',l:'Lock groove',t:'toggle',d:true}],
 // varies: the matrix number carries the token, and the hand scratch is a different word each time
 render(p,c){const out=[];const r=rng7(c,'ro');
  const N=clamp(I7(num7(p.rings,18)),10,26);
  const cx=256,cy=252,R0=88,R1=214;
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R1+34}" fill="${mix7(c.bg,c.ink,0.11)}"/>`);
  let d='';
  for(let k=0;k<N;k++){const rr=R0+k*((R1-R0)/N)+(r()-0.5)*1.6;
   d+=arcD7(cx,cy,rr,0,180)+arcD7(cx,cy,rr,180,360);}
  out.push(sp7(d,c.ink,0.8,0.42));
  if(p.lock!==false){out.push(`<circle cx="${cx}" cy="${cy}" r="${R0-9}" fill="none" stroke="${c.accent}" stroke-width="2.2" opacity="0.9"/>`);
   out.push(txt(cx,cy+R0+2,'LOCK GROOVE',{f:c.accent,s:7.5,ls:2.4,an:'middle',op:0.85}));}
  out.push(`<circle cx="${cx}" cy="${cy}" r="52" fill="${c.accent}" opacity="0.9"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="4" fill="${c.bg}"/>`);
  const mat=(c.name?up7(c.name).replace(/[^A-Z0-9]/g,'').slice(0,4):'MEM')+'-'+pad3(c.token)+'-A';
  const rid=uid(c,'roe');
  out.push(ringText(rid,cx,cy,R1+16,'  '+mat+'   '+up7(c.place||'')+'  ',{s:11,ls:4,f:c.accent}));
  if(p.etch!==false){const WORDS=['THANKS','FOR THE ROOM','LOUDER','ONE MORE','KEEP IT','STILL HERE','WE WERE THERE'];
   const w=WORDS[wpick7(c,'et',WORDS.length)];
   let sd='';const a0=104+wpick7(c,'ea',80);
   for(let k=0;k<w.length;k++){const a=a0+k*3.4;
    const q0=arcPt7(cx,cy,R0+16,a),q1=arcPt7(cx,cy,R1-14,a);
    if(k%2===0)sd+='M'+F7(q0[0])+' '+F7(q0[1])+'L'+F7(q1[0])+' '+F7(q1[1]);}
   out.push(sp7(sd,c.accent,0.7,0.3));
   const ep=arcPt7(cx,cy,R0+30,a0+w.length*1.7);
   out.push(txt(clamp(ep[0],40,472),clamp(ep[1],110,400),w,{f:c.accent,s:13,ls:1.4,an:'middle',fam:'s',rot:F7(a0+w.length*1.7-270)}));}
  out.push(txt(cx,cy+4,'MATRIX',{f:c.bg,s:9,ls:3,an:'middle',w:700,op:0.7}));
  out.push(head7(28,74,'DEAD WAX',c.ink,c.accent,102));
  out.push(txt(484,74,mat,{f:c.accent,s:9,ls:1.2,an:'end',w:700}));
  out.push(foot7(c,c.ink,486));
  return wrap(out.join(''),c.bg);}},

{id:'rec_cut_lathe',name:'Cut On A Lathe',fam:'RECORD',tier:1,
 note:'the moment it stops being a performance and starts being an object',
 params:[{k:'turns',l:'Turns cut',t:'range',min:10,max:30,d:20},{k:'swarf',l:'Swarf',t:'toggle',d:true},{k:'specs',l:'Pitch and depth',t:'toggle',d:true}],
 // varies: how far in the cut has got, plus the pitch and depth this holder was cut at
 render(p,c){const out=[];const r=rng7(c,'cl');
  const T=clamp(I7(num7(p.turns,20)),10,30);
  const cx=214,cy=274,R1=176;
  const prog=clamp(0.28+wpick7(c,'cl',60)/90,0.2,0.94);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R1}" fill="${mix7(c.bg,c.ink,0.16)}"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R1}" fill="none" stroke="${c.ink}" stroke-width="1.4" opacity="0.5"/>`);
  let d='';
  const cut=Math.round(T*prog);
  for(let k=0;k<=cut*24;k++){const u=k/(T*24);
   const rr=R1-14-u*(R1-52);
   const a=k*15;
   const q=arcPt7(cx,cy,rr,a);
   d+=(k?'L':'M')+F7(q[0])+' '+F7(q[1]);}
  out.push(sp7(d,c.accent,1,0.8));
  const endR=R1-14-prog*(R1-52);
  const ep=arcPt7(cx,cy,endR,cut*24*15%360);
  out.push(`<circle cx="${cx}" cy="${cy}" r="30" fill="${c.bg}"/><circle cx="${cx}" cy="${cy}" r="30" fill="none" stroke="${c.ink}" stroke-width="1.6" opacity="0.6"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="4" fill="${c.ink}"/>`);
  out.push(fp7('M'+F7(ep[0]-13)+' '+F7(ep[1]-74)+'L'+F7(ep[0]+13)+' '+F7(ep[1]-74)+'L'+F7(ep[0])+' '+F7(ep[1]-5)+'Z',c.ink,0.95));
  out.push(hair7(ep[0],ep[1]-74,ep[0],ep[1]-124,c.ink,7,0.9));
  out.push(txt(clamp(ep[0],46,466),clamp(ep[1]-132,84,420),'CUTTER',{f:c.ink,s:8.5,ls:2.4,an:'middle',op:0.8}));
  if(p.swarf!==false){let sd='M'+F7(ep[0])+' '+F7(ep[1]);
   for(let k=1;k<=22;k++){const u=k/22;
    sd+='L'+F7(ep[0]+u*84+Math.sin(u*11)*13)+' '+F7(ep[1]-u*112+Math.cos(u*9)*11);}
   out.push(sp7(sd,c.accent,1.4,0.55,'round'));
   let cd='';for(let i=0;i<12;i++)cd+=dotD7(ep[0]+40+r()*90,ep[1]-40-r()*110,0.9+r()*1.6);
   out.push(fp7(cd,c.accent,0.4));}
  if(p.specs!==false){out.push(txt(410,376,I7(cut)+' / '+T,{f:c.accent,s:22,an:'end',w:700,fam:'a'}));
   out.push(txt(410,394,'TURNS CUT',{f:c.ink,s:8,ls:2.2,an:'end',op:0.6}));
   out.push(txt(410,420,'PITCH  '+I7(180+wpick7(c,'cp',80))+' LPI',{f:c.ink,s:9,an:'end',op:0.75}));
   out.push(txt(410,436,'DEPTH  '+I7(24+wpick7(c,'cd',26))+' MICRONS',{f:c.ink,s:9,an:'end',op:0.75}));}
  out.push(head7(28,72,'LACQUER, BEING CUT',c.ink,c.accent,158));
  out.push(txt(28,484,up7(c.name||'MEMORY'),{f:c.ink,fam:'a',w:700,s:fit(up7(c.name||'MEMORY'),260,0.62,17)}));
  out.push(txt(484,484,'NO '+pad3(c.token),{f:c.accent,s:11,an:'end',w:700}));
  return wrap(out.join(''),c.bg);}},

// ================================================================== VOICE
{id:'voc_chant',name:'Chant',fam:'VOICE',tier:1,
 note:'the same syllable getting bigger and more certain the further down the page it goes',
 params:[{k:'reps',l:'Repetitions',t:'range',min:6,max:14,d:9},{k:'drift',l:'Drift',t:'toggle',d:true},{k:'tail',l:'Trailing off',t:'toggle',d:true}],
 // varies: which repetition is the holder's, and the drift of every line
 render(p,c){const out=[];const r=rng7(c,'ch');
  const N=clamp(I7(num7(p.reps,9)),6,14);
  const ws=up7(c.name||'').split(/[^A-Z]+/).filter(Boolean).sort((x,y)=>y.length-x.length);
  const word=(ws[0]||'HEY').slice(0,8);
  const mine=wpick7(c,'ch',N);
  const top=98,H=308;
  for(let i=0;i<N;i++){const u=i/Math.max(1,N-1);
   const y=top+u*H;
   const s=clamp(14+u*44,12,fit(word,470,0.60,58));
   const lit=i===mine;
   const dx=p.drift===false?0:(r()-0.5)*2*(10+u*26);
   const op=p.tail===false?1:clamp(0.28+u*0.72,0.2,1);
   out.push(txt(clamp(256+dx,90,422),y,word,{f:lit?c.accent:c.ink,s,an:'middle',w:700,fam:'a',op:lit?1:op*0.85,ls:F7(1+u*4)}));
   if(lit){out.push(sp7('M'+F7(clamp(256+dx,90,422)-s*word.length*0.34)+' '+F7(y+8)+'h'+F7(s*word.length*0.68),c.accent,2,0.9));}}
  out.push(head7(28,74,N+' TIMES, LOUDER EVERY TIME',c.ink,c.accent,198));
  out.push(txt(484,74,'THE '+(mine+1)+(mine===0?'ST':(mine===1?'ND':(mine===2?'RD':'TH')))+' IS YOURS',{f:c.accent,s:8.5,ls:1.2,an:'end'}));
  out.push(plate7(0,438,512,74,c.bg,0.92));
  out.push(foot7(c,c.ink,468));
  return wrap(out.join(''),c.bg);}},

{id:'voc_call_response',name:'Call And Response',fam:'VOICE',tier:1,
 note:'one side asks and the other answers, and one of those exchanges belongs to the holder',
 params:[{k:'pairs',l:'Exchanges',t:'range',min:4,max:9,d:6},{k:'arcs',l:'Arcs',t:'toggle',d:true},{k:'sides',l:'Side labels',t:'toggle',d:true}],
 // varies: which exchange is lit and how loud each side was, drawn per token
 render(p,c){const out=[];const r=rng7(c,'cr');
  const N=clamp(I7(num7(p.pairs,6)),4,9);
  const LX=112,RX=400,top=132,step=Math.min(46,286/N);
  const mine=wpick7(c,'cr',N);
  if(p.sides!==false){out.push(txt(LX,110,'CALL',{f:c.ink,s:10,ls:4,an:'middle',w:700,op:0.7}));
   out.push(txt(RX,110,'RESPONSE',{f:c.ink,s:10,ls:4,an:'middle',w:700,op:0.7}));
   out.push(hair7(LX,top-14,LX,top+N*step-10,c.ink,1,0.2));
   out.push(hair7(RX,top-14,RX,top+N*step-10,c.ink,1,0.2));}
  for(let i=0;i<N;i++){const y=top+i*step;const lit=i===mine;
   const la=12+r()*30,ra=12+r()*30;
   const col=lit?c.accent:c.ink;
   out.push(fp7(dotD7(LX,y,lit?7:4.6),col,lit?1:0.7));
   out.push(fp7(dotD7(RX,y+step*0.42,lit?7:4.6),col,lit?1:0.7));
   let bl='';for(let k=0;k<5;k++)bl+='M'+F7(LX-26-k*7)+' '+F7(y-la*0.5)+'v'+F7(la);
   out.push(sp7(bl,col,2,lit?0.9:0.4,'round'));
   let br='';for(let k=0;k<5;k++)br+='M'+F7(RX+26+k*7)+' '+F7(y+step*0.42-ra*0.5)+'v'+F7(ra);
   out.push(sp7(br,col,2,lit?0.9:0.4,'round'));
   if(p.arcs!==false)out.push(sp7('M'+F7(LX+10)+' '+F7(y)+'Q'+256+' '+F7(y+step*0.06)+' '+F7(RX-10)+' '+F7(y+step*0.42),col,lit?2.2:1,lit?0.95:0.28));
   if(lit)out.push(txt(256,y+step*0.42+22,'YOURS',{f:c.accent,s:8.5,ls:2.4,an:'middle',w:700}));}
  out.push(head7(28,80,N+' EXCHANGES',c.ink,c.accent,124));
  out.push(foot7(c,c.ink,458));
  return wrap(out.join(''),c.bg);}},

{id:'voc_shout_room',name:'A Shout In A Room',fam:'VOICE',tier:1,
 note:'what one voice does to four walls, timed in milliseconds off the geometry',
 params:[{k:'rays',l:'Rays',t:'range',min:6,max:18,d:11},{k:'bounce',l:'Bounces',t:'range',min:1,max:3,d:2},{k:'times',l:'Delay labels',t:'toggle',d:true}],
 // varies: where the shout came from in the room, so the delays and the ray fan differ every time
 render(p,c){const out=[];const r=rng7(c,'sr');
  const N=clamp(I7(num7(p.rays,11)),6,18);
  const B=clamp(I7(num7(p.bounce,2)),1,3);
  const X0=52,Y0=112,W=408,H=278;
  out.push(plate7(X0,Y0,W,H,mix7(c.bg,c.ink,0.05)));
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="none" stroke="${c.ink}" stroke-width="2" opacity="0.85"/>`);
  const sx=X0+40+r()*(W-80),sy=Y0+40+r()*(H-80);
  let far=0;
  let d='';
  for(let i=0;i<N;i++){let x=sx,y=sy,a=(i/N)*360+r()*8;
   let vx=Math.cos(a*Math.PI/180),vy=Math.sin(a*Math.PI/180);
   let dist=0;
   d+='M'+F7(x)+' '+F7(y);
   for(let b=0;b<=B;b++){
    const tx=vx>0?(X0+W-x)/vx:(vx<0?(X0-x)/vx:1e9);
    const ty=vy>0?(Y0+H-y)/vy:(vy<0?(Y0-y)/vy:1e9);
    const t=Math.max(1,Math.min(tx,ty));
    x+=vx*t;y+=vy*t;dist+=t;
    d+='L'+F7(x)+' '+F7(y);
    if(tx<ty)vx=-vx;else vy=-vy;
    x+=vx*0.5;y+=vy*0.5;}
   if(dist>far)far=dist;}
  out.push(sp7(d,c.ink,0.9,0.4,'round'));
  out.push(`<circle cx="${F7(sx)}" cy="${F7(sy)}" r="9" fill="${c.accent}"/>`);
  let wd='';for(let k=1;k<=5;k++)wd+=arcD7(sx,sy,10+k*15,0,180)+arcD7(sx,sy,10+k*15,180,360);
  out.push(sp7(wd,c.accent,1.2,0.3));
  if(p.times!==false){const walls=[['LEFT',sx-X0],['RIGHT',X0+W-sx],['FRONT',sy-Y0],['BACK',Y0+H-sy]];
   walls.forEach((w,i)=>{const ms=I7(w[1]*2/34.3*10)/10;
    out.push(txt(X0+8+i*104,Y0+H+22,w[0],{f:c.ink,s:7.5,ls:1.6,op:0.55}));
    out.push(txt(X0+8+i*104,Y0+H+40,F7(ms)+' ms',{f:c.accent,s:11,w:700}));});}
  out.push(txt(clamp(sx,X0+30,X0+W-30),clamp(sy-20,Y0+16,Y0+H),'YOU SHOUTED HERE',{f:c.accent,s:8.5,ls:1.2,an:'middle',w:700}));
  out.push(head7(52,98,'ONE VOICE, FOUR WALLS',c.ink,c.accent,176));
  out.push(foot7(c,c.ink,476));
  return wrap(out.join(''),c.bg);}},

{id:'voc_whisper',name:'Whisper',fam:'VOICE',tier:1,
 note:'nearly nothing on the page, which is the point; one word comes through',
 params:[{k:'lines',l:'Lines',t:'range',min:14,max:34,d:24},{k:'clear',l:'One word clear',t:'toggle',d:true},{k:'breath',l:'Breath field',t:'toggle',d:true}],
 // varies: which word survives and where in the murmur it sits
 render(p,c){const out=[];const r=rng7(c,'wh');
  const N=clamp(I7(num7(p.lines,24)),14,34);
  const WORDS=['nearly','listen','again','closer','under','almost','between','after','still','quiet','hold','wait','here','soft'];
  const mineLine=wpick7(c,'wh',N);
  const top=104,H=300;
  for(let i=0;i<N;i++){const y=top+(i+0.5)*(H/N);
   const lit=i===mineLine&&p.clear!==false;
   let line='';const wc=2+I7(r()*5);
   for(let k=0;k<wc;k++)line+=(k?' ':'')+WORDS[I7(r()*WORDS.length)%WORDS.length];
   const s=clamp(9+r()*3,8,13);
   const x=60+r()*90;
   out.push(txt(x,y,line,{f:lit?c.accent:c.ink,s:lit?13:s,fam:'s',op:lit?0.95:F7(0.09+r()*0.16),ls:F7(0.5+r())}));}
  if(p.clear!==false){const w=WORDS[wpick7(c,'ww',WORDS.length)];
   out.push(txt(256,254,w,{f:c.accent,s:fit(w,300,0.5,54),an:'middle',fam:'s',op:0.95}));
   out.push(hair7(180,268,332,268,c.accent,1,0.35));
   out.push(txt(256,288,'IS ALL ANYBODY CAUGHT',{f:c.ink,s:8.5,ls:2.6,an:'middle',op:0.5}));}
  if(p.breath!==false){let bd='';for(let i=0;i<70;i++)bd+=dotD7(40+r()*432,top+r()*H,0.6+r()*1.5);
   out.push(fp7(bd,c.accent,0.16));}
  out.push(head7(28,76,'WHISPER',c.ink,c.accent,96));
  out.push(foot7(c,c.ink,452));
  return wrap(out.join(''),c.bg);}},

{id:'voc_name_spoken',name:'A Name, Spoken',fam:'VOICE',tier:1,
 note:'the events own name cut into the pieces a mouth actually makes of it',
 params:[{k:'wave',l:'Envelope',t:'toggle',d:true},{k:'ticks',l:'Millisecond ruler',t:'toggle',d:true},{k:'stress',l:'Stress mark',t:'toggle',d:true}],
 // varies: which segment is the holders, and the durations, which shift the whole alignment
 render(p,c){const out=[];const r=rng7(c,'ns');const n=nz7(c,'ns');
  const raw=up7(c.name||'MEMORY').replace(/[^A-Z0-9 ]/g,'');
  const segs=[];
  for(let i=0;i<raw.length&&segs.length<11;){const take=1+I7(r()*2);
   const s=raw.slice(i,i+take).trim();
   if(s)segs.push(s);
   i+=take;}
  if(!segs.length)segs.push('M','E','M');
  const durs=segs.map(()=>60+I7(r()*130));
  const tot=durs.reduce((a,b)=>a+b,0);
  const X0=36,W=440,top=150,H=110;
  const mine=wpick7(c,'ns',segs.length);
  out.push(plate7(X0,top,W,H,mix7(c.bg,c.ink,0.06)));
  if(p.wave!==false){let d='';
   for(let k=0;k<=180;k++){const u=k/180;
    const a=(n(u*9,0.4)-0.5)*2*(0.35+0.65*Math.sin(Math.PI*u));
    d+=(k?'L':'M')+F7(X0+u*W)+' '+F7(top+H*0.5-a*H*0.42);}
   out.push(sp7(d,c.ink,1.2,0.55));}
  let acc=0;
  segs.forEach((s,i)=>{const w=W*durs[i]/tot;
   const x=X0+W*acc/tot;acc+=durs[i];
   const lit=i===mine;
   out.push(`<rect x="${F7(x)}" y="${F7(top+H+14)}" width="${F7(w-2)}" height="34" fill="${lit?c.accent:c.ink}" opacity="${lit?1:0.2}"/>`);
   out.push(txt(x+w/2,top+H+37,s,{f:lit?c.bg:c.ink,s:Math.min(17,fit(s,w,0.62,17)),an:'middle',w:700,fam:'a'}));
   out.push(txt(x+w/2,top+H+64,durs[i]+'ms',{f:lit?c.accent:c.ink,s:7.5,an:'middle',op:lit?1:0.45}));
   out.push(hair7(x,top,x,top+H+48,c.ink,0.7,0.3));});
  out.push(hair7(X0+W,top,X0+W,top+H+48,c.ink,0.7,0.3));
  if(p.ticks!==false){let td='';for(let k=0;k<=10;k++){const x=X0+k*(W/10);td+='M'+F7(x)+' '+F7(top+H+72)+'v6';
    if(k%2===0)out.push(txt(x,top+H+90,I7(tot*k/10)+'',{f:c.ink,s:7.5,an:'middle',op:0.5}));}
   out.push(sp7(td,c.ink,1,0.45));
   out.push(txt(X0+W,top+H+90,'ms',{f:c.ink,s:7.5,an:'end',op:0.5}));}
  if(p.stress!==false){const sx=X0+W*(segs.slice(0,mine).reduce((a,b,i)=>a+durs[i],0)+durs[mine]/2)/tot;
   out.push(fp7('M'+F7(sx-7)+' '+F7(top-12)+'L'+F7(sx+7)+' '+F7(top-12)+'L'+F7(sx)+' '+F7(top-2)+'Z',c.accent));
   out.push(txt(clamp(sx,60,452),top-18,'YOUR SYLLABLE',{f:c.accent,s:8,ls:1.6,an:'middle',w:700}));}
  out.push(head7(36,110,'SAID OUT LOUD, '+tot+' ms',c.ink,c.accent,172));
  out.push(foot7(c,c.ink,406));
  return wrap(out.join(''),c.bg);}},

{id:'voc_applause',name:'Applause',fam:'VOICE',tier:3,
 note:'as many claps as there are claims; the still is one frame of the room going off',
 params:[{k:'flicker',l:'Flicker',t:'toggle',d:true},{k:'swell',l:'Swell line',t:'toggle',d:true}],
 // varies: the whole clap field is reseeded per token and one clap is drawn as the holders
 render(p,c){const out=[];const r=rng7(c,'ap');
  const N=clamp(c.claims||1,40,420);
  const top=96,H=310;
  const mine=wpick7(c,'ap',N);
  const G=3;const bands=[];for(let k=0;k<G;k++)bands.push('');
  let mp=[256,250];
  for(let i=0;i<N;i++){const x=26+r()*460,y=top+r()*H;
   const a=r()*180;
   const L=5+r()*10;
   const q0=arcPt7(x,y,L,a),q1=arcPt7(x,y,L,a+180);
   if(i===mine){mp=[x,y];continue;}
   bands[i%G]+='M'+F7(q0[0])+' '+F7(q0[1])+'L'+F7(q1[0])+' '+F7(q1[1]);}
  bands.forEach((b,k)=>{out.push(`<g>${p.flicker===false?'':`<animate attributeName="opacity" values="${k===0?'1;0.35;0.9;0.5;1':(k===1?'0.5;1;0.4;1;0.5':'0.8;0.45;1;0.35;0.8')}" dur="${F7(0.7+k*0.31)}s" repeatCount="indefinite"/>`}${sp7(b,c.ink,2.6,F7(0.52+k*0.18),'round')}</g>`);});
  out.push(`<circle cx="${F7(mp[0])}" cy="${F7(mp[1])}" r="15" fill="none" stroke="${c.accent}" stroke-width="1.4" opacity="0.8"/>`);
  let md='';for(let k=0;k<3;k++){const a=k*60+18;const q0=arcPt7(mp[0],mp[1],9,a),q1=arcPt7(mp[0],mp[1],9,a+180);
   md+='M'+F7(q0[0])+' '+F7(q0[1])+'L'+F7(q1[0])+' '+F7(q1[1]);}
  out.push(sp7(md,c.accent,3,1,'round'));
  if(p.swell!==false){let sd='M26 '+F7(top+H+30);
   for(let k=0;k<=48;k++){const u=k/48;
    sd+='L'+F7(26+u*460)+' '+F7(top+H+30-Math.pow(Math.sin(Math.PI*Math.pow(u,0.7)),0.8)*44);}
   out.push(sp7(sd,c.accent,1.6,0.7));
   out.push(hair7(26,top+H+30,486,top+H+30,c.ink,1,0.35));}
  out.push(head7(28,74,I7(N)+' PAIRS OF HANDS',c.ink,c.accent,150));
  out.push(foot7(c,c.ink,486));
  return wrap(out.join(''),c.bg);}},

{id:'voc_count_in',name:'Count In',fam:'VOICE',tier:1,
 note:'the four words before anything happens, with the one this token came in on',
 params:[{k:'count',l:'Count',t:'select',o:['3','4','6'],d:'4'},{k:'sticks',l:'Sticks',t:'toggle',d:true},{k:'words',l:'Words',t:'toggle',d:true}],
 // varies: the beat the holder came in on, and the stick angle at that beat
 render(p,c){const out=[];
  const B=({'3':3,'4':4,'6':6})[String(p.count)]||4;
  const WORDS=['ONE','TWO','THREE','FOUR','FIVE','SIX'];
  const mine=wpick7(c,'ci',B);
  const X0=40,W=432,y=232;
  const cw=W/B;
  for(let i=0;i<B;i++){const x=X0+i*cw;const lit=i===mine;
   out.push(`<rect x="${F7(x+4)}" y="${F7(y-96)}" width="${F7(cw-8)}" height="192" fill="${lit?c.accent:c.ink}" opacity="${lit?0.16:0.05}"/>`);
   out.push(txt(x+cw/2,y+30,String(i+1),{f:lit?c.accent:c.ink,s:Math.min(96,cw*0.9),an:'middle',w:700,fam:'a',op:lit?1:0.35}));
   if(p.words!==false)out.push(txt(x+cw/2,y+62,WORDS[i],{f:lit?c.accent:c.ink,s:12,ls:3,an:'middle',w:700,op:lit?1:0.4}));
   if(p.sticks!==false){const a=-64+i*(52/Math.max(1,B-1));
    const q0=[x+cw/2-26,y-118],q1=[q0[0]+Math.cos(a*Math.PI/180)*54,q0[1]+Math.sin(a*Math.PI/180)*54];
    out.push(sp7('M'+F7(q0[0])+' '+F7(q0[1])+'L'+F7(q1[0])+' '+F7(q1[1]),lit?c.accent:c.ink,4,lit?1:0.35,'round'));
    const b=-64+(B-1-i)*(52/Math.max(1,B-1));
    const r0=[x+cw/2+26,y-118],r1=[r0[0]-Math.cos(b*Math.PI/180)*54,r0[1]+Math.sin(b*Math.PI/180)*54];
    out.push(sp7('M'+F7(r0[0])+' '+F7(r0[1])+'L'+F7(r1[0])+' '+F7(r1[1]),lit?c.accent:c.ink,4,lit?1:0.35,'round'));}}
  out.push(hair7(X0,y+82,X0+W,y+82,c.ink,1.2,0.4));
  out.push(head7(40,86,'COUNT IN, '+B,c.ink,c.accent,118));
  out.push(txt(472,86,'YOU CAME IN ON '+WORDS[mine],{f:c.accent,s:8.5,ls:1.2,an:'end'}));
  out.push(foot7(c,c.ink,452));
  return wrap(out.join(''),c.bg);}},

];
