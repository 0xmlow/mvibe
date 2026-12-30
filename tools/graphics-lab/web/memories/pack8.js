// MEMORIES renderer engine, expansion pack 8: MADE THINGS.
//
// Craft and material. Fifty directions where the structure is the pattern:
// cloth that is really woven, a twill that really steps, a tartan sett that
// reflects the way a sett reflects, a quilt that fills in as the run is kept.
//
// THREE HOUSE LAWS THIS PACK LEANS ON HARDEST
//   1. The event owns the recipe, the token owns the piece. Every direction
//      here pulls two streams: rngE, keyed to the seed alone, which fixes the
//      cloth, the cane, the block, the sett; and rng2, keyed to seed plus
//      token, which fixes the one object cut from it. That is law three made
//      mechanical rather than hoped for.
//   2. Budget. A forty by forty cloth is 1600 cells and about 96KB of rects.
//      So every woven repeat here is a pattern tile inside a mask: the whole
//      ground costs one tile and two rects. Everywhere else runs are merged
//      and coordinates are rounded.
//   3. defs ids. This pack defines more patterns, masks and clips than any
//      other in the catalog, and two quilts on one contact sheet share a
//      document. Every id goes through uid(), with no exceptions.
import {txt, wrap, fit, pad3, ri, pick, clamp, RNG, hashStr, esc, identicon, lumFn} from './core.js';
import {mix as _mix, shade as _shade, luma as _luma, readable as _readable,
        hourOf, daylight, hhmm, geoOf, noise2d, linGrad, radGrad, uid} from './helpers2.js';

// ------------------------------------------------------------ local tools
/// A creator can hand us '#fff' as easily as '#ffffff'. Normalise once here so
/// no colour helper ever sees a length it cannot parse, which is how a palette
/// turns into NaN halfway down a gradient.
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

const F = (n) => (Number.isFinite(n) ? Math.round(n * 10) / 10 : 0);
const I = (n) => (Number.isFinite(n) ? Math.round(n) : 0);
const XY = (x, y) => F(x) + ' ' + F(y);

/// Two streams, and the difference between them is the whole family idea.
/// rngE is the workshop recipe: every token of one event draws the same sett,
/// the same cane, the same block. rng2 is the piece: this collector's cut.
const rngE = (c, t) => RNG(hashStr(String(c.seed) + ':' + t));
const rng2 = (c, t) => RNG(hashStr(String(c.seed) + ':' + String(c.token) + ':' + t));
const nz = (c, t) => noise2d(hashStr(String(c.seed) + ':' + String(c.token) + ':' + t));

/// Twenty bytes out of the holder address. Initial conditions with provenance.
function wbytes(c) {
  const h = String(c.wallet || '').replace(/^0x/i, '');
  const o = [];
  for (let i = 0; i + 1 < h.length && o.length < 20; i += 2) {
    const v = parseInt(h.slice(i, i + 2), 16);
    o.push(Number.isFinite(v) ? v : 0);
  }
  while (o.length < 20) o.push(0);
  return o;
}
/// One letter, provably the holder's. Worked into samplers and monograms the
/// way a maker works an initial into a corner.
const initialOf = (c) => String.fromCharCode(65 + (hashStr(String(c.wallet || '0x0').toLowerCase() + ':mark') % 26));
/// How much of the run has been kept, guarded against a zero or absent total.
const fillRatio = (c) => clamp((c.claims || 0) / Math.max(1, c.total || c.claims || 1), 0, 1);

const plate = (x, y, w, h, fill, op, r) =>
  `<rect x="${I(x)}" y="${I(y)}" width="${I(w)}" height="${I(h)}"${r ? ` rx="${F(r)}"` : ''} fill="${fill}" opacity="${op == null ? 0.9 : op}"/>`;

/// The credit line. Survives an empty name, an empty date and an empty place,
/// and sizes itself so a forty character name still lands inside the frame.
function foot(c, ink, y) {
  const yy = y == null ? 470 : y;
  const nm = (c.name || 'MEMORY').toUpperCase();
  const sub = [c.date, c.place].filter(Boolean).join('  ·  ').toUpperCase();
  return txt(30, yy, nm, {f: ink, fam: 'a', w: 700, s: fit(nm, 296, 0.62, 21)})
    + (sub ? txt(30, yy + 17, sub, {f: ink, s: 9, ls: 2.2, op: 0.6}) : '')
    + txt(482, yy + 1, 'NO ' + pad3(c.token), {f: ink, s: 12, an: 'end', w: 700, op: 0.92});
}

// -------------------------------------------------------------- the loom
/// The one trick this pack is built on. A woven repeat is periodic, so the
/// interlacing is a pattern tile: `on(i,j)` says whether the weft crosses over
/// the warp in cell i,j of one repeat, and the returned mask shows the weft
/// only there. A whole cloth then costs one tile plus two rects instead of
/// sixteen hundred of them.
function floatMask(c, tag, x0, y0, cell, px, py, on) {
  const pid = uid(c, tag + 'p'), mid = uid(c, tag + 'm');
  const cw = F(cell * 1.04);
  let cells = '';
  for (let j = 0; j < py; j++) for (let i = 0; i < px; i++) {
    if (on(i, j)) cells += `<rect x="${F(i * cell)}" y="${F(j * cell)}" width="${cw}" height="${cw}" fill="#ffffff"/>`;
  }
  return {
    defs: `<pattern id="${pid}" patternUnits="userSpaceOnUse" x="${F(x0)}" y="${F(y0)}" width="${F(px * cell)}" height="${F(py * cell)}">${cells}</pattern>`
        + `<mask id="${mid}"><rect x="0" y="0" width="512" height="512" fill="url(#${pid})"/></mask>`,
    m: `url(#${mid})`,
  };
}
/// Interlacings, written the way a weaver writes them. `over` is true when the
/// weft rides over the warp. Twill steps one end per pick, which is what makes
/// the wale run diagonally; satin steps by a counter that shares no factor
/// with the repeat, which is what stops it forming a visible line at all.
const plainOn = () => (i, j) => (i + j) % 2 === 0;
const twillOn = (up, rep, z) => (i, j) => (((z ? i + j : i - j) % rep) + rep) % rep < up;
const satinOn = (rep, step, flip) => (i, j) => (flip
  ? ((i - j * step) % rep + rep) % rep !== 0
  : ((i - j * step) % rep + rep) % rep === 0);

/// Yarn colours out of the creator's three, warmed and cooled a little so a
/// cloth reads as dyed lots rather than as three flat swatches.
function yarns(c, r, n) {
  const base = [c.ink, c.accent, mix(c.ink, c.accent, 0.5), shade(c.ink, -0.35), shade(c.accent, -0.3), mix(c.accent, c.bg, 0.35)];
  const out = [];
  for (let i = 0; i < n; i++) out.push(shade(mix(base[i % base.length], c.bg, 0.06 + 0.2 * r()), (r() - 0.5) * 0.22));
  return out;
}

// ------------------------------------------------------- the counted font
/// A five by seven counted alphabet. Cross stitch, samplers and quilt labels
/// are all counted work: the letter is built out of the same unit as the
/// cloth, so it has to be drawn on the count and not set in a typeface.
const SF = {
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14],
  D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17], I: [14, 4, 4, 4, 4, 4, 14],
  J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17], N: [17, 25, 21, 19, 17, 17, 17], O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16], Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4], U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 27, 17], X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
  0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31],
  3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14],
  6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 4, 4, 4], 8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 2, 28], ' ': [0, 0, 0, 0, 0, 0, 0], '.': [0, 0, 0, 0, 0, 12, 12],
  ':': [0, 12, 12, 0, 12, 12, 0], '+': [0, 4, 4, 31, 4, 4, 0],
};
const sfWidth = (s, cell) => Math.max(0, String(s).length * 6 - 1) * cell;
/// One merged path for a whole counted string. Runs inside a row are joined,
/// so a sampler band costs a few hundred bytes rather than a few thousand.
function sfText(str, x, y, cell, fill, op) {
  let d = '', cx = x;
  const s = String(str == null ? '' : str).toUpperCase();
  for (let k = 0; k < s.length; k++) {
    const rows = SF[s[k]] || SF[' '];
    for (let j = 0; j < 7; j++) {
      const bits = rows[j];
      let i = 0;
      while (i < 5) {
        if (bits & (16 >> i)) {
          let e = i; while (e < 5 && (bits & (16 >> e))) e++;
          const w = (e - i) * cell;
          d += 'M' + XY(cx + i * cell, y + j * cell) + 'h' + F(w) + 'v' + F(cell) + 'h' + F(-w) + 'Z';
          i = e;
        } else i++;
      }
    }
    cx += 6 * cell;
  }
  return d ? `<path d="${d}" fill="${fill}"${op != null ? ` opacity="${op}"` : ''}/>` : '';
}
/// Counted text that always fits the width it is given, however long the
/// creator's string turns out to be.
function sfFit(str, x, y, maxW, maxCell, fill, op, centre) {
  const s = String(str == null ? '' : str).toUpperCase();
  if (!s.length) return '';
  const cell = Math.min(maxCell, maxW / Math.max(1, s.length * 6 - 1));
  const w = sfWidth(s, cell);
  return sfText(s, centre ? x - w / 2 : x, y, cell, fill, op);
}

/// A ragged, hand torn or hand deckled edge. Returns the path fragment only,
/// so it can be spliced into a larger outline.
function ragged(x0, y0, x1, y1, r, amp, steps) {
  const n = Math.max(2, steps || 14);
  let d = '';
  for (let i = 1; i <= n; i++) {
    const t = i / n, nx = -(y1 - y0), ny = x1 - x0;
    const L = Math.hypot(nx, ny) || 1;
    const k = (r() - 0.5) * 2 * amp * (i === n ? 0 : 1);
    d += 'L' + XY(x0 + (x1 - x0) * t + (nx / L) * k, y0 + (y1 - y0) * t + (ny / L) * k);
  }
  return d;
}

export const DIRECTIONS_PACK8 = [

// ==================================================================== WEAVE
{id:'weave_plain',name:'Plain Weave',fam:'WEAVE',tier:1,
 note:'a real tabby: every pick over one end and under the next, and one end in the warp is the holder’s',
 params:[{k:'count',l:'Threads per inch',t:'range',min:16,max:44,d:28},{k:'slub',l:'Slub in the weft',t:'toggle',d:true}],
 // varies: the warp stripe order is the event's, the marked end and the slub pick are the token's
 render(p,c){const out=[];const re=rngE(c,'plain'),rt=rng2(c,'plain');
  const N=clamp(Math.round(p.count||28),16,44);
  const X0=36,Y0=50,W=440,cell=W/N,rows=Math.floor(364/cell);
  const yarn=yarns(c,re,5);
  // Two warp colours in a seeded stripe order, one weft. Any more and the
  // tabby stops reading as tabby and starts reading as a stripe.
  const wa=yarn[0],wb=shade(yarn[0],luma(yarn[0])>0.5?-0.24:0.24);
  const stripe=[];for(let k=0;k<8;k++)stripe.push(2+((re()*7)|0));
  const warpSeq=[];{let i=0,k=0;while(i<N){const run=stripe[k%stripe.length];
   for(let q=0;q<run&&i<N;q++,i++)warpSeq.push(k%2?wb:wa);k++;}}
  const weftCol=readable(mix(wa,wb,0.5),c.accent,shade(c.ink,0.5));
  const mine=c.token%N;
  const slubPick=rt()*rows|0;
  const fm=floatMask(c,'wp',X0,Y0,cell,2,2,plainOn());
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.06)}"/>`);
  out.push(`<defs>${fm.defs}</defs>`);
  // warp: every end drawn once, full height
  let w='';for(let i=0;i<N;i++)w+=`<rect x="${F(X0+i*cell)}" y="${Y0}" width="${F(cell*1.04)}" height="${F(rows*cell)}" fill="${i===mine?c.accent:warpSeq[i]}"/>`;
  out.push(w);
  // weft: one rect per pick, shown only where the pattern says it rides over
  let f='';for(let j=0;j<rows;j++){const th=(p.slub!==false&&j===slubPick)?cell*1.55:cell*1.04;
   f+=`<rect x="${X0}" y="${F(Y0+j*cell)}" width="${W}" height="${F(th)}" fill="${(p.slub!==false&&j===slubPick)?shade(weftCol,0.22):weftCol}"/>`;}
  out.push(`<g mask="${fm.m}">${f}</g>`);
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${F(rows*cell)}" fill="none" stroke="${shade(c.bg,-0.2)}" stroke-width="1" opacity="0.5"/>`);
  // the holder's end, called out above the cloth
  out.push(`<path d="M${XY(X0+mine*cell+cell/2,Y0-14)}V${F(Y0-2)}" stroke="${c.accent}" stroke-width="1.6"/>`);
  const ink=readable(c.bg,c.accent,c.ink);
  out.push(txt(clamp(X0+mine*cell+cell/2,44,468),Y0-19,'END '+(mine+1),{f:c.accent,s:9,ls:1.6,an:'middle',w:700}));
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(X0,442,'TABBY · '+N+' ENDS · '+rows+' PICKS',{f:ink,s:9,ls:2.6,op:0.55}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'weave_twill',name:'Twill',fam:'WEAVE',tier:1,
 note:'the wale runs because each pick steps one end along, which is the only thing that makes a twill a twill',
 params:[{k:'weave',l:'Twill',t:'select',o:['2/2','3/1','1/3','2/1'],d:'2/2'},{k:'lean',l:'Lean',t:'select',o:['Z','S'],d:'Z'},{k:'count',l:'Ends',t:'range',min:18,max:40,d:26}],
 // varies: the marked pick and the shade lot move with the token, the colouring is the event's
 render(p,c){const out=[];const re=rngE(c,'twill'),rt=rng2(c,'twill');
  const table={'2/2':[2,4],'3/1':[3,4],'1/3':[1,4],'2/1':[2,3]};
  const t=table[p.weave]||table['2/2'];const up=t[0],rep=t[1];
  const z=(p.lean||'Z')==='Z';
  const N=clamp(Math.round(p.count||26),18,40);
  const X0=36,Y0=40,W=440,cell=W/N,rows=Math.floor(376/cell);
  const yarn=yarns(c,re,4);
  const warpC=yarn[0],weftC=shade(mix(yarn[1],c.bg,0.14),0.06);
  const fm=floatMask(c,'tw',X0,Y0,cell,rep,rep,twillOn(up,rep,z));
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.07)}"/>`);
  out.push(`<defs>${fm.defs}</defs>`);
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${F(rows*cell)}" fill="${warpC}"/>`);
  const mine=c.token%rows;
  let f='';for(let j=0;j<rows;j++)f+=`<rect x="${X0}" y="${F(Y0+j*cell)}" width="${W}" height="${F(cell*1.04)}" fill="${weftC}"/>`;
  out.push(`<g mask="${fm.m}">${f}</g>`);
  // one pick laid in a different lot, drawn whole so it reads as a thread
  // rather than as a run of dropped stitches
  out.push(`<rect x="${X0}" y="${F(Y0+mine*cell)}" width="${W}" height="${F(cell*0.5)}" fill="${c.accent}" opacity="0.95"/>`);
  // the wale, traced once so the eye is told where to look
  const dir=z?1:-1;const sx=z?X0:X0+W;
  let d='M'+XY(sx,Y0);let cx=sx,cy=Y0;
  while(cy<Y0+rows*cell&&cx>=X0-2&&cx<=X0+W+2){cx+=dir*cell;cy+=cell;d+='L'+XY(cx,cy);}
  const ink=readable(c.bg,c.accent,c.ink);
  out.push(`<path d="${d}" fill="none" stroke="${shade(c.bg,luma(c.bg)>0.5?-0.55:0.6)}" stroke-width="1.6" opacity="0.5" stroke-linecap="round"/>`);
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(36,442,(p.weave||'2/2')+' TWILL · '+(z?'Z':'S')+' LEAN · PICK '+(mine+1),{f:ink,s:9,ls:2.6,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'weave_tartan',name:'Tartan Sett',fam:'WEAVE',tier:1,
 note:'one sett, reflected at the pivots the way a sett is written, woven 2/2, and every collector is cut from a different place in the bolt',
 params:[{k:'scale',l:'Sett scale',t:'range',min:2,max:6,d:4},{k:'guard',l:'Guard line',t:'toggle',d:true}],
 // varies: the sett is the event's tartan and never changes; the token decides where the cloth was cut from the length
 render(p,c){const out=[];const re=rngE(c,'sett');
  const yarn=yarns(c,re,6);
  const dark=shade(mix(c.ink,'#000000',0.4),0);
  const pool=[dark,yarn[1],yarn[0],yarn[3],mix(yarn[1],c.bg,0.45),yarn[2]];
  const half=[];const nb=4+(hashStr('sett'+c.seed)%3);
  for(let i=0;i<nb;i++)half.push({col:pool[i%pool.length],n:[24,4,8,16,32,6,12][(re()*7)|0]});
  const sett=[];for(const b of half)sett.push(b);
  for(let i=half.length-2;i>=1;i--)sett.push(half[i]);
  const seq=[];for(const b of sett)for(let k=0;k<b.n;k++)seq.push(b.col);
  const S=Math.max(8,seq.length);
  const cell=clamp(Math.round(p.scale||4),2,6);
  const X0=30,Y0=30,W=452,N=Math.floor(W/cell),rows=Math.floor(386/cell);
  const off=(c.token*13)%S;
  const fm=floatMask(c,'ta',X0,Y0,cell,4,4,twillOn(2,4,false));
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.08)}"/>`);
  out.push(`<defs>${fm.defs}</defs>`);
  let w='';for(let i=0;i<N;i++)w+=`<rect x="${F(X0+i*cell)}" y="${Y0}" width="${F(cell*1.05)}" height="${F(rows*cell)}" fill="${seq[(i+off)%S]}"/>`;
  out.push(w);
  let f='';for(let j=0;j<rows;j++)f+=`<rect x="${X0}" y="${F(Y0+j*cell)}" width="${F(N*cell)}" height="${F(cell*1.05)}" fill="${seq[(j+off)%S]}"/>`;
  out.push(`<g mask="${fm.m}">${f}</g>`);
  if(p.guard!==false){const g=((S-off)%S);
   out.push(`<rect x="${F(X0+((g)%N)*cell)}" y="${Y0}" width="${F(cell)}" height="${F(rows*cell)}" fill="${c.accent}" opacity="0.9"/>`);}
  out.push(`<rect x="${X0}" y="${Y0}" width="${F(N*cell)}" height="${F(rows*cell)}" fill="none" stroke="${shade(c.bg,-0.25)}" stroke-width="1.5" opacity="0.6"/>`);
  const ink=readable(c.bg,c.accent,c.ink);
  out.push(plate(0,424,512,88,c.bg,0.95));
  const counts=sett.slice(0,6).map(b=>b.n).join(' ');
  out.push(txt(30,442,'SETT '+counts+' · CUT AT THREAD '+(off+1),{f:ink,s:9,ls:2,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'weave_warp_weft',name:'Warp And Weft',fam:'WEAVE',tier:1,
 note:'the cloth pulled open so the crimp shows: warp under tension, weft riding over and under it',
 params:[{k:'ends',l:'Ends shown',t:'range',min:7,max:17,d:11},{k:'shed',l:'Open the shed',t:'toggle',d:true}],
 // varies: which pick is halfway through the shed, and which end the shuttle is passing
 render(p,c){const out=[];const rt=rng2(c,'ww');
  const ink=readable(c.bg,c.accent,c.ink);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.05)}"/>`);
  const N=clamp(Math.round(p.ends||11),7,17);
  const X0=76,W=360,gap=W/N,Y0=70,H=300;
  const picks=Math.floor(H/gap);
  const warpC=mix(c.ink,c.bg,0.18),weftC=readable(warpC,c.accent,shade(c.ink,0.55));
  const shedAt=p.shed===false?-9:(c.token%Math.max(1,picks-2))+1;
  const tw=gap*0.38;
  // Three passes, which is the only honest way to draw an interlacing: the
  // warp whole, the weft whole over it, then the warp segments that belong on
  // top drawn back in. Two passes would put every pick over every end.
  let wd='';for(let i=0;i<N;i++){const x=X0+gap*(i+0.5);wd+='M'+XY(x,Y0)+'V'+F(Y0+H);}
  out.push(`<path d="${wd}" fill="none" stroke="${warpC}" stroke-width="${F(tw)}" stroke-linecap="round"/>`);
  for(let j=0;j<picks;j++){const y=Y0+gap*(j+0.5);
   let d='M'+XY(X0,y);
   for(let i=0;i<N;i++){const x=X0+gap*(i+0.5);const over=(i+j)%2===0;
    d+='Q'+XY(x,y+(over?gap*0.2:-gap*0.2))+' '+XY(x+gap*0.5,y);}
   d+='L'+XY(X0+W,y);
   const hot=j===shedAt;
   out.push(`<path d="${d}" fill="none" stroke="${hot?c.accent:weftC}" stroke-width="${F(tw*(hot?1.25:1))}" stroke-linecap="round"/>`);}
  let od='';for(let j=0;j<picks;j++){const y=Y0+gap*(j+0.5);
   for(let i=0;i<N;i++){if((i+j)%2===0)continue;const x=X0+gap*(i+0.5);
    od+='M'+XY(x,y-gap*0.46)+'V'+F(y+gap*0.46);}}
  out.push(`<path d="${od}" fill="none" stroke="${warpC}" stroke-width="${F(tw)}" stroke-linecap="round"/>`);
  if(shedAt>=0){const y=Y0+gap*(shedAt+0.5);
   out.push(`<path d="M${XY(X0-30,y)}h22" stroke="${c.accent}" stroke-width="2"/>`);
   out.push(`<ellipse cx="${F(X0-40)}" cy="${F(y)}" rx="13" ry="5" fill="${c.accent}"/>`);
   out.push(txt(X0-40,y-13,'SHUTTLE',{f:c.accent,s:8,ls:1.8,an:'middle',w:700}));}
  out.push(`<rect x="${X0-6}" y="${Y0-12}" width="${W+12}" height="7" rx="3.5" fill="${mix(c.ink,c.bg,0.5)}"/>`);
  out.push(`<rect x="${X0-6}" y="${Y0+H+5}" width="${W+12}" height="7" rx="3.5" fill="${mix(c.ink,c.bg,0.5)}"/>`);
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,'WARP HELD · WEFT CROSSED · PICK '+(shedAt+1),{f:ink,s:9,ls:2.4,op:0.55}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'weave_selvedge',name:'Selvedge',fam:'WEAVE',tier:1,
 note:'the finished edge, close up: the weft turning back on itself and a doubled end holding the turn',
 params:[{k:'count',l:'Picks in view',t:'range',min:14,max:34,d:24},{k:'mark',l:'Mill stripe',t:'toggle',d:true}],
 // varies: how far up the edge the crop sits and which turn carries the tuck
 render(p,c){const out=[];const re=rngE(c,'sel'),rt=rng2(c,'sel');
  const ink=readable(c.bg,c.accent,c.ink);
  const rows=clamp(Math.round(p.count||24),14,34);
  const X0=118,W=364,Y0=46,cell=356/rows;
  const yarn=yarns(c,re,4);
  const fm=floatMask(c,'sv',X0,Y0,cell,2,2,plainOn());
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.07)}"/>`);
  out.push(`<defs>${fm.defs}</defs>`);
  const N=Math.floor(W/cell);
  const warpC=yarn[0],weftC=shade(warpC,luma(warpC)>0.5?-0.2:0.22);
  out.push(`<rect x="${X0}" y="${Y0}" width="${F(N*cell)}" height="${F(rows*cell)}" fill="${warpC}"/>`);
  let f='';for(let j=0;j<rows;j++)f+=`<rect x="${X0}" y="${F(Y0+j*cell)}" width="${F(N*cell)}" height="${F(cell*1.05)}" fill="${weftC}"/>`;
  out.push(`<g mask="${fm.m}">${f}</g>`);
  // the doubled selvedge ends
  out.push(`<rect x="${F(X0-cell*2)}" y="${Y0}" width="${F(cell*2)}" height="${F(rows*cell)}" fill="${shade(warpC,-0.2)}"/>`);
  // the weft turning back: each pair of picks shares one loop
  const tuck=c.token%Math.max(1,Math.floor(rows/2));
  for(let k=0;k<Math.floor(rows/2);k++){const y=Y0+cell*(k*2+1);
   const hot=k===tuck;
   out.push(`<path d="M${XY(X0+cell*0.4,y-cell*0.9)}C${XY(X0-cell*3.2,y-cell*0.9)} ${XY(X0-cell*3.2,y+cell*0.9)} ${XY(X0+cell*0.4,y+cell*0.9)}" fill="none" stroke="${hot?c.accent:weftC}" stroke-width="${F(cell*(hot?0.72:0.52))}" stroke-linecap="round"/>`);}
  if(p.mark!==false){const mx=X0+N*cell-cell*4;
   out.push(`<rect x="${F(mx)}" y="${Y0}" width="${F(cell*1.2)}" height="${F(rows*cell)}" fill="${c.accent}" opacity="0.85"/>`);}
  out.push(`<path d="M${XY(70,Y0-16)}H${F(X0-cell*1.4)}" stroke="${ink}" stroke-width="1.4" opacity="0.7"/>`);
  out.push(txt(70,Y0-22,'SELVEDGE',{f:ink,s:10,ls:3,w:700,op:0.85}));
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,'TUCKED AT TURN '+(tuck+1)+' · '+rows+' PICKS IN VIEW',{f:ink,s:9,ls:2.2,op:0.55}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'weave_loom_draft',name:'Loom Draft',fam:'WEAVE',tier:1,
 note:'threading, tie up, treadling and the drawdown they produce, computed rather than drawn',
 params:[{k:'shafts',l:'Shafts',t:'range',min:4,max:8,d:6},{k:'draw',l:'Threading',t:'select',o:['point','straight','broken'],d:'point'}],
 // varies: the draft is the event's, the token decides which pick is marked and where the repeat is read from
 render(p,c){const out=[];const re=rngE(c,'draft');
  const ink=readable(c.bg,c.accent,c.ink);
  const S=clamp(Math.round(p.shafts||6),4,8),T=S;
  const cell=12,E=24,P=22;
  const X0=34,Y0=42;
  const dw=E*cell,th=S*cell,tw=T*cell;
  const dx=X0,dy=Y0+th+10;
  const tx=X0+dw+10,ty=Y0;
  const mode=p.draw||'point';
  const thread=[];for(let i=0;i<E;i++){
   if(mode==='straight')thread.push(i%S);
   else if(mode==='broken')thread.push((i%S+((i/S|0)%2?1:0))%S);
   else{const q=(S-1)*2;const m=i%q;thread.push(m<S?m:q-m);}}
  const tie=[];for(let t=0;t<T;t++){const row=[];const a=(t+ (re()*S|0))%S,b=(a+1+(re()*(S-1)|0))%S;
   for(let s=0;s<S;s++)row.push(s===a||s===b?1:0);tie.push(row);}
  const tread=[];for(let j=0;j<P;j++)tread.push(((j%(T*2))<T?(j%T):(T-1-(j%T))));
  const upAt=(i,j)=>tie[tread[j]][thread[i]]===1;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.05)}"/>`);
  const grid=(x,y,w,h)=>`<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(h)}" fill="${mix(c.bg,c.ink,0.13)}" stroke="${mix(c.ink,c.bg,0.55)}" stroke-width="0.8"/>`;
  out.push(grid(X0,Y0,dw,th));out.push(grid(tx,ty,tw,th));out.push(grid(dx,dy,dw,P*cell));out.push(grid(tx,dy,tw,P*cell));
  const sq=(x,y,f)=>`<rect x="${F(x+0.7)}" y="${F(y+0.7)}" width="${F(cell-1.4)}" height="${F(cell-1.4)}" fill="${f}"/>`;
  let s1='';for(let i=0;i<E;i++)s1+=sq(X0+i*cell,Y0+(S-1-thread[i])*cell,c.accent);
  out.push(s1);
  let s2='';for(let t=0;t<T;t++)for(let s=0;s<S;s++)if(tie[t][s])s2+=sq(tx+t*cell,ty+(S-1-s)*cell,c.accent);
  out.push(s2);
  let s3='';for(let j=0;j<P;j++)s3+=sq(tx+tread[j]*cell,dy+j*cell,c.accent);
  out.push(s3);
  // the drawdown, with runs merged along each pick
  let d='';for(let j=0;j<P;j++){let i=0;while(i<E){if(upAt(i,j)){let e=i;while(e<E&&upAt(e,j))e++;
    d+='M'+XY(dx+i*cell,dy+j*cell)+'h'+F((e-i)*cell)+'v'+F(cell)+'h'+F(-(e-i)*cell)+'Z';i=e;}else i++;}}
  out.push(`<path d="${d}" fill="${mix(c.ink,c.bg,0.06)}"/>`);
  const mine=c.token%P;
  out.push(`<rect x="${F(dx)}" y="${F(dy+mine*cell)}" width="${F(dw+tw+10)}" height="${F(cell)}" fill="none" stroke="${c.accent}" stroke-width="1.6"/>`);
  out.push(txt(X0,Y0-10,'THREADING',{f:ink,s:8,ls:2.4,op:0.6}));
  out.push(txt(tx,Y0-10,'TIE UP',{f:ink,s:8,ls:2.4,op:0.6}));
  out.push(txt(X0,dy+P*cell+16,'DRAWDOWN · '+S+' SHAFTS · PICK '+(mine+1)+' MARKED',{f:ink,s:9,ls:2,op:0.6}));
  out.push(foot(c,ink,470));
  return wrap(out.join(''),c.bg);}},

{id:'weave_tapestry',name:'Tapestry Cartoon',fam:'WEAVE',tier:2,
 note:'the cartoon drawn on the warp above, the weaving risen from the bottom as far as the run has been kept. Tier 2 when a photo is the cartoon',
 params:[{k:'bands',l:'Colour steps',t:'range',min:3,max:6,d:4},{k:'hatch',l:'Hatching',t:'toggle',d:true}],
 // varies: the woven height follows the claims, the hatching offsets follow the token
 render(p,c){const out=[];const rt=rng2(c,'tap');const L=lumFn(c);
  const ink=readable(c.bg,c.accent,c.ink);
  const X0=52,Y0=44,W=408,H=354;
  const B=clamp(Math.round(p.bands||4),3,6);
  const warpN=28,gap=W/warpN;
  const cols=[];for(let k=0;k<B;k++)cols.push(mix(shade(c.ink,-0.2),c.accent,k/Math.max(1,B-1)));
  const done=clamp(0.25+0.7*fillRatio(c),0.18,0.95);
  const wy=Y0+H*(1-done);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.06)}"/>`);
  // the bare warp above the weaving
  let wp='';for(let i=0;i<warpN;i++)wp+=`<rect x="${F(X0+i*gap+gap*0.34)}" y="${Y0}" width="${F(gap*0.3)}" height="${F(H)}" fill="${mix(c.ink,c.bg,0.62)}"/>`;
  out.push(wp);
  // the cartoon: the drawing the weaver follows, inked on the warp itself and
  // still showing wherever the weaving has not yet reached it
  const CX=38,CY=34;let cd='';
  for(let k=1;k<B;k++){const lv=k/B;
   for(let i=0;i<CX;i++){const u=(i+0.5)/CX;
    for(let j=0;j<CY;j++){const v=(j+0.5)/CY;
     if((L(u,v)>lv)!==(L(u,(j+1.5)/CY)>lv))cd+='M'+XY(X0+i*(W/CX),Y0+(j+1)*(H/CY))+'h'+F(W/CX);
     if((L(u,v)>lv)!==(L((i+1.5)/CX,v)>lv))cd+='M'+XY(X0+(i+1)*(W/CX),Y0+j*(H/CY))+'v'+F(H/CY);}}}
  out.push(`<path d="${cd}" stroke="${shade(c.bg,luma(c.bg)>0.5?-0.45:0.5)}" stroke-width="1.3" fill="none" opacity="0.75"/>`);
  // the woven part, in discontinuous weft blocks with hatched transitions.
  // Runs of one colour inside a pick are merged into one rect, which is the
  // difference between 40KB and 12KB.
  const rowH=9;let body='';
  for(let y=wy;y<Y0+H;y+=rowH){const v=(y-Y0)/H;
   const row=[];
   for(let i=0;i<warpN;i+=2){const u=(i+1)/warpN;
    let k=clamp(Math.floor(L(u,v)*B),0,B-1);
    if(p.hatch!==false&&rt()<0.16)k=clamp(k+(rt()<0.5?-1:1),0,B-1);
    row.push(k);}
   let i=0;while(i<row.length){let e=i;while(e<row.length&&row[e]===row[i])e++;
    body+=`<rect x="${F(X0+i*2*gap)}" y="${F(y)}" width="${F((e-i)*2*gap+0.6)}" height="${F(rowH-1.4)}" fill="${cols[row[i]]}"/>`;i=e;}}
  out.push(body);
  // the beat of the comb: every pick packed down onto the last
  let pk='';for(let y=wy;y<Y0+H;y+=rowH)pk+='M'+XY(X0,y+rowH-1)+'h'+F(W);
  out.push(`<path d="${pk}" stroke="${shade(c.bg,-0.3)}" stroke-width="1" opacity="0.45" fill="none"/>`);
  out.push(`<rect x="${X0}" y="${F(wy-1.6)}" width="${W}" height="3.2" fill="${c.accent}"/>`);
  out.push(`<rect x="${X0-8}" y="${Y0-9}" width="${W+16}" height="9" rx="4.5" fill="${mix(c.ink,c.bg,0.42)}"/>`);
  out.push(`<rect x="${X0-8}" y="${Y0+H}" width="${W+16}" height="9" rx="4.5" fill="${mix(c.ink,c.bg,0.42)}"/>`);
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,'WOVEN TO '+Math.round(done*100)+' PER CENT · '+(c.claims||0)+' OF '+(c.total||c.claims||1),{f:ink,s:9,ls:2,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'weave_damask',name:'Damask',fam:'WEAVE',tier:1,
 note:'figure and ground in one colour, told apart only by which way the satin floats lie',
 params:[{k:'repeat',l:'Repeat',t:'range',min:1,max:3,d:2},{k:'brocade',l:'Brocaded spot',t:'toggle',d:true}],
 // varies: where the cloth was cut across the repeat, and which motif carries the brocaded weft
 render(p,c){const out=[];const re=rngE(c,'dam'),rt=rng2(c,'dam');
  const ink=readable(c.bg,c.accent,c.ink);
  const base=mix(c.ink,c.accent,0.4);
  const face=shade(base,0.2),back=shade(base,-0.24);
  const X0=30,Y0=30,W=452,H=364;
  const R=clamp(Math.round(p.repeat||2),1,3);
  const cw=W/(R*2),chh=H/(R*2);
  const off=(c.token%9);
  // Warp floats run down the cloth, weft floats run across it. That change of
  // direction is the whole of damask: one colour, one yarn, two sheens.
  const pa=uid(c,'dpa'),pb=uid(c,'dpb');
  const defs=`<pattern id="${pa}" patternUnits="userSpaceOnUse" x="${X0}" y="${Y0}" width="6" height="6">`
    +`<rect x="0" y="0" width="2.4" height="6" fill="${face}"/></pattern>`
    +`<pattern id="${pb}" patternUnits="userSpaceOnUse" x="${X0}" y="${F(Y0+off)}" width="6" height="6">`
    +`<rect x="0" y="0" width="6" height="2.4" fill="${face}"/></pattern>`;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.08)}"/>`);
  // the figure: a rosette repeat, the same one for the whole event
  const pts=6+((hashStr('dam'+c.seed)%4));
  const petal=(cx,cy,rr)=>{let d='';
   for(let k=0;k<pts;k++){const a=(k/pts)*Math.PI*2,b=((k+0.5)/pts)*Math.PI*2;
    d+=(k?'':'M'+XY(cx+rr*Math.cos(a),cy+rr*Math.sin(a)))
      +'Q'+XY(cx+rr*1.42*Math.cos(b),cy+rr*1.42*Math.sin(b))+' '+XY(cx+rr*Math.cos(((k+1)/pts)*Math.PI*2),cy+rr*Math.sin(((k+1)/pts)*Math.PI*2));}
   return d+'Z';};
  // Where this length was cut from the repeat. The recipe is the event's, so
  // the figure never changes; what changes is which part of it landed on the
  // piece, which is the whole difference between two cuts off one bolt.
  const ox=((c.token*37)%100)/100*cw,oy=((c.token*61)%100)/100*chh*2;
  const cid=uid(c,'dclip');let clip='';const spots=[];
  for(let gy=-1;gy<R*2+1;gy++)for(let gx=-1;gx<R*2+1;gx++){
   const cx=X0+cw*(gx+0.5)-ox,cy=Y0+chh*(gy+0.5)+((((gx%2)+2)%2)?chh*0.5:0)-oy;
   if(cx<X0-cw||cx>X0+W+cw||cy<Y0-chh||cy>Y0+H+chh)continue;
   clip+=`<path d="${petal(cx,cy,Math.min(cw,chh)*0.3)}"/>`;
   clip+=`<circle cx="${F(cx)}" cy="${F(cy)}" r="${F(Math.min(cw,chh)*0.13)}"/>`;
   if(cx>X0+20&&cx<X0+W-20&&cy>Y0+20&&cy<Y0+H-20)spots.push([cx,cy]);}
  out.push(`<defs>${defs}<clipPath id="${cid}">${clip}</clipPath></defs>`);
  // ground: warp faced, the floats standing on end
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="${back}"/>`);
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="url(#${pa})"/>`);
  // figure: same cloth, floats turned across, so it reads only as a change of sheen
  out.push(`<g clip-path="url(#${cid})"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="${back}"/>`
    +`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="url(#${pb})"/></g>`);
  if(p.brocade!==false&&spots.length){const s=spots[c.token%spots.length];
   out.push(`<circle cx="${F(s[0])}" cy="${F(s[1])}" r="${F(Math.min(cw,chh)*0.15)}" fill="${c.accent}"/>`);}
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="none" stroke="${shade(c.bg,-0.2)}" stroke-width="1.4" opacity="0.6"/>`);
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,'SATIN FACE AND SATIN BACK · CUT AT '+I(ox)+' BY '+I(oy)+' OF THE REPEAT',{f:ink,s:9,ls:1.8,op:0.55}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

// =================================================================== STITCH
{id:'stitch_sampler',name:'Sampler',fam:'STITCH',tier:1,
 note:'alphabet band, border band and the holder’s own initial worked large in the middle, all counted on the linen',
 params:[{k:'linen',l:'Linen count',t:'range',min:5,max:9,d:7},{k:'border',l:'Border band',t:'toggle',d:true}],
 // varies: the initial is the wallet's, the sampler number and the small crooked stitch are the token's
 render(p,c){const out=[];const re=rngE(c,'sam'),rt=rng2(c,'sam');
  const cellL=clamp(Math.round(p.linen||7),5,9);
  const linen=shade(mix(c.bg,c.accent,0.16),luma(c.bg)>0.5?-0.06:0.16);
  const ink=readable(linen,c.ink,c.accent);
  const alt=readable(linen,c.accent,c.ink);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.1)}"/>`);
  out.push(`<rect x="34" y="34" width="444" height="444" fill="${linen}"/>`);
  // the linen count, drawn as the ground it really is
  let g='';for(let x=34;x<478;x+=cellL)g+='M'+XY(x,34)+'v444';
  for(let y=34;y<478;y+=cellL)g+='M'+XY(34,y)+'h444';
  out.push(`<path d="${g}" stroke="${shade(linen,-0.12)}" stroke-width="0.5" opacity="0.6"/>`);
  if(p.border!==false){const bp=[];const kind=hashStr('bd'+c.seed)%3;
   for(let x=52;x<460;x+=cellL*3){
    if(kind===0)bp.push('M'+XY(x,58)+'l'+F(cellL*1.5)+' '+F(-cellL*1.5)+'l'+F(cellL*1.5)+' '+F(cellL*1.5));
    else if(kind===1)bp.push('M'+XY(x,58)+'v'+F(-cellL*1.4)+'h'+F(cellL*1.5)+'v'+F(cellL*1.4));
    else bp.push('M'+XY(x,58)+'l'+F(cellL*1.5)+' '+F(-cellL*1.5)+'l'+F(cellL*1.5)+' '+F(cellL*1.5)+'l'+F(-cellL*1.5)+' '+F(cellL*1.5)+'Z');}
   out.push(`<path d="${bp.join('')}" fill="none" stroke="${alt}" stroke-width="2" stroke-linejoin="round"/>`);}
  // Bands are laid on fixed rows so the sampler composes the same whatever
  // linen count the creator picks and however long their event name runs.
  out.push(sfFit('ABCDEFGHIJKLM',256,84,400,6,ink,0.9,true));
  out.push(sfFit('NOPQRSTUVWXYZ',256,128,400,6,ink,0.9,true));
  // the holder's initial, worked large
  const letter=initialOf(c);
  out.push(sfText(letter,256-sfWidth(letter,16)/2,186,16,alt,1));
  out.push(sfFit((c.name||'MEMORY').toUpperCase(),256,316,400,8,ink,0.95,true));
  const line2=[c.place,c.date].filter(Boolean).join('  ').toUpperCase();
  if(line2)out.push(sfFit(line2,256,386,400,5,ink,0.8,true));
  out.push(sfFit('WROUGHT NO '+pad3(c.token),256,432,400,5,alt,0.9,true));
  // one stitch out of true, which is how you know a hand did it
  const bx=60+Math.floor(rt()*8)*14,by=196+Math.floor(rt()*7)*14;
  out.push(`<path d="M${XY(bx,by)}l${F(cellL)} ${F(cellL)}M${XY(bx+cellL,by)}l${F(-cellL)} ${F(cellL)}" stroke="${c.accent}" stroke-width="1.6" opacity="0.9"/>`);
  out.push(`<rect x="34" y="34" width="444" height="444" fill="none" stroke="${shade(linen,-0.3)}" stroke-width="2"/>`);
  return wrap(out.join(''),c.bg);}},

{id:'stitch_cross',name:'Cross Stitch',fam:'STITCH',tier:2,
 note:'worked on the count from a luminance chart, one stitch left with its thread still trailing. Tier 2 when a photo supplies the chart',
 params:[{k:'count',l:'Aida count',t:'range',min:18,max:30,d:24},{k:'shades',l:'Floss shades',t:'range',min:3,max:5,d:4}],
 // varies: which stitch is unfinished, and the small drift in the shade boundaries
 render(p,c){const out=[];const rt=rng2(c,'cs');const L=lumFn(c);
  const N=clamp(Math.round(p.count||24),18,30);
  const B=clamp(Math.round(p.shades||4),3,5);
  const X0=42,Y0=40,W=428,cell=W/N;
  const aida=shade(mix(c.bg,c.accent,0.12),luma(c.bg)>0.5?-0.05:0.14);
  const ink=readable(c.bg,c.accent,c.ink);
  const floss=[];for(let k=0;k<B;k++)floss.push(mix(shade(c.ink,-0.22),c.accent,k/Math.max(1,B-1)));
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.08)}"/>`);
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${W}" fill="${aida}"/>`);
  let g='';for(let k=0;k<=N;k++){g+='M'+XY(X0+k*cell,Y0)+'v'+F(W);g+='M'+XY(X0,Y0+k*cell)+'h'+F(W);}
  out.push(`<path d="${g}" stroke="${shade(aida,-0.14)}" stroke-width="0.5" opacity="0.7"/>`);
  // one merged path per shade: a cross is two strokes, and this is the whole
  // reason a 576 stitch piece fits inside the budget
  const buckets=[];for(let k=0;k<B;k++)buckets.push('');
  const mine=[c.token%N,(c.token*7)%N];
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   if(i===mine[0]&&j===mine[1])continue;
   const v=clamp(L((i+0.5)/N,(j+0.5)/N),0,1);
   const k=clamp(Math.floor(v*B),0,B-1);
   const x=X0+i*cell,y=Y0+j*cell,m=cell*0.16;
   buckets[k]+='M'+XY(x+m,y+m)+'L'+XY(x+cell-m,y+cell-m)+'M'+XY(x+cell-m,y+m)+'L'+XY(x+m,y+cell-m);}
  for(let k=0;k<B;k++)if(buckets[k])out.push(`<path d="${buckets[k]}" stroke="${floss[k]}" stroke-width="${F(cell*0.3)}" stroke-linecap="round" fill="none"/>`);
  // the collector's stitch: half worked, the thread still going somewhere
  const mx=X0+mine[0]*cell,my=Y0+mine[1]*cell;
  out.push(`<path d="M${XY(mx+cell*0.16,my+cell*0.16)}L${XY(mx+cell*0.84,my+cell*0.84)}" stroke="${c.accent}" stroke-width="${F(cell*0.34)}" stroke-linecap="round"/>`);
  const dirx=mx<256?1:-1;
  const ex=clamp(mx+dirx*118,58,452),ey=clamp(my-46,56,448);
  out.push(`<path d="M${XY(mx+cell*0.84,my+cell*0.16)}C${XY(mx+dirx*40,my-34)} ${XY(ex-dirx*30,ey+22)} ${XY(ex,ey)}" fill="none" stroke="${c.accent}" stroke-width="1.6" opacity="0.85"/>`);
  out.push(`<circle cx="${F(ex)}" cy="${F(ey)}" r="2.6" fill="${c.accent}"/>`);
  out.push(txt(42,492,String(N)+' COUNT AIDA · '+B+' SHADES · STITCH '+(mine[0]+1)+':'+(mine[1]+1),{f:ink,s:9,ls:1.8,op:0.6}));
  out.push(txt(470,492,(c.name||'MEMORY').toUpperCase().slice(0,22),{f:ink,s:9,ls:1.8,an:'end',op:0.7}));
  return wrap(out.join(''),c.bg);}},

{id:'stitch_running_map',name:'Running Stitch Map',fam:'STITCH',tier:3,
 note:'a route worked in running stitch on linen, the needle still in the cloth. The still is the finished route',
 params:[{k:'legs',l:'Legs',t:'range',min:5,max:12,d:8},{k:'hoop',l:'Hoop',t:'toggle',d:true}],
 // varies: the route turns from the wallet, the knot and the resting needle from the token
 render(p,c){const out=[];const rt=rng2(c,'rs');const wb=wbytes(c);
  const linen=shade(mix(c.bg,c.accent,0.14),luma(c.bg)>0.5?-0.05:0.15);
  const ink=readable(linen,c.ink,c.accent);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.1)}"/>`);
  out.push(`<rect x="26" y="26" width="460" height="460" fill="${linen}"/>`);
  let g='';for(let x=26;x<486;x+=6)g+='M'+XY(x,26)+'v460';
  for(let y=26;y<486;y+=6)g+='M'+XY(26,y)+'h460';
  out.push(`<path d="${g}" stroke="${shade(linen,-0.1)}" stroke-width="0.4" opacity="0.5"/>`);
  if(p.hoop!==false){out.push(`<circle cx="256" cy="248" r="196" fill="none" stroke="${shade(linen,-0.34)}" stroke-width="13" opacity="0.55"/>`);
   out.push(`<circle cx="256" cy="248" r="196" fill="none" stroke="${shade(linen,-0.5)}" stroke-width="2" opacity="0.5"/>`);}
  // seed stitch scattered over the ground, the way a worked map has weather
  // and ploughing in it rather than white space
  let sd='';for(let k=0;k<190;k++){const a=rt()*Math.PI*2,rr=Math.sqrt(rt())*186;
   const x=256+Math.cos(a)*rr,y=248+Math.sin(a)*rr*0.98;const ang=rt()*Math.PI;
   sd+='M'+XY(x-Math.cos(ang)*4,y-Math.sin(ang)*4)+'L'+XY(x+Math.cos(ang)*4,y+Math.sin(ang)*4);}
  out.push(`<path d="${sd}" stroke="${ink}" stroke-width="1.6" stroke-linecap="round" opacity="0.24"/>`);
  const N=clamp(Math.round(p.legs||8),5,12);
  const pts=[];for(let i=0;i<=N;i++){const t=i/N;
   pts.push([116+t*284+((wb[i%20]/255)-0.5)*52,clamp(140+Math.sin(t*Math.PI*1.6+wb[(i+3)%20]/40)*84+t*118,84,404)]);}
  let d='M'+XY(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length;i++)d+='L'+XY(pts[i][0],pts[i][1]);
  const dashid=uid(c,'rsd');
  out.push(`<path d="${d}" fill="none" stroke="${shade(linen,-0.3)}" stroke-width="7" stroke-linecap="round" opacity="0.5"/>`);
  out.push(`<path id="${dashid}" d="${d}" fill="none" stroke="${c.accent}" stroke-width="4.6" stroke-linecap="round" stroke-dasharray="11 7">`
    +`<animate attributeName="stroke-dashoffset" values="0;36" dur="7s" repeatCount="indefinite"/></path>`);
  // every waypoint marked with a worked cross, the first and last differently
  for(let i=0;i<pts.length;i++){const q=pts[i],s=5.5;
   out.push(`<path d="M${XY(q[0]-s,q[1]-s)}L${XY(q[0]+s,q[1]+s)}M${XY(q[0]+s,q[1]-s)}L${XY(q[0]-s,q[1]+s)}" stroke="${ink}" stroke-width="2" stroke-linecap="round" opacity="0.8"/>`);}
  // the knot at the start and the needle where the hand stopped
  out.push(`<circle cx="${F(pts[0][0])}" cy="${F(pts[0][1])}" r="6" fill="${ink}"/>`);
  const e=pts[pts.length-1];
  const nx=clamp(e[0]+42,60,452),ny=clamp(e[1]-30,56,440);
  out.push(`<path d="M${XY(e[0],e[1])}L${XY(nx,ny)}" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`);
  out.push(`<ellipse cx="${F(nx)}" cy="${F(ny)}" rx="3.4" ry="6" fill="none" stroke="${ink}" stroke-width="1.8" transform="rotate(36 ${F(nx)} ${F(ny)})"/>`);
  const fi=readable(c.bg,c.accent,c.ink);
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,'RUNNING STITCH · '+N+' LEGS · WORKED IN THE HOOP',{f:fi,s:9,ls:2.2,op:0.55}));
  out.push(foot(c,fi,472));
  return wrap(out.join(''),c.bg);}},

{id:'stitch_darn',name:'Darn',fam:'STITCH',tier:1,
 note:'a hole in the cloth with new warp laid across it and new weft woven through, at the collector’s own place in the cloth',
 params:[{k:'hole',l:'Hole size',t:'range',min:90,max:190,d:140},{k:'weak',l:'Thin the cloth',t:'toggle',d:true}],
 // varies: where the hole is, how big, and the exact interlacing of the mend
 render(p,c){const out=[];const rt=rng2(c,'dn');
  const cloth=mix(c.ink,c.bg,0.28);
  const ink=readable(c.bg,c.accent,c.ink);
  const cell=13;
  const fm=floatMask(c,'dr',30,30,cell,2,2,plainOn());
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.07)}"/>`);
  out.push(`<defs>${fm.defs}</defs>`);
  out.push(`<rect x="30" y="30" width="452" height="386" fill="${cloth}"/>`);
  out.push(`<g mask="${fm.m}"><rect x="30" y="30" width="452" height="386" fill="${shade(cloth,luma(cloth)>0.5?-0.16:0.2)}"/></g>`);
  const R=clamp(Math.round(p.hole||140),90,190)/2;
  const hx=160+((c.token*37)%192),hy=140+((c.token*53)%130);
  let hd='M'+XY(hx+R,hy);
  for(let k=1;k<=22;k++){const a=(k/22)*Math.PI*2,rr=R*(0.78+0.34*((hashStr('h'+c.seed+c.token+k)%100)/100));
   hd+='L'+XY(hx+rr*Math.cos(a),hy+rr*Math.sin(a));}
  hd+='Z';
  // the cloth goes thin before it goes altogether
  if(p.weak!==false)out.push(`<path d="${hd}" fill="${shade(cloth,-0.28)}" opacity="0.85" transform="translate(${F(hx)} ${F(hy)}) scale(1.34) translate(${F(-hx)} ${F(-hy)})"/>`);
  out.push(`<path d="${hd}" fill="${shade(c.bg,luma(c.bg)>0.5?-0.5:-0.35)}"/>`);
  // The mend takes in sound cloth all round the hole, and it is worked to the
  // shape of the tear rather than to a tidy square.
  const dclip=uid(c,'dclip');
  let od='M'+XY(hx+R*1.42,hy);
  for(let k=1;k<=26;k++){const a=(k/26)*Math.PI*2,rr=R*1.42*(0.9+0.16*((hashStr('o'+c.seed+c.token+k)%100)/100));
   od+='L'+XY(hx+rr*Math.cos(a),hy+rr*Math.sin(a)*0.94);}
  od+='Z';
  out.push(`<defs><clipPath id="${dclip}"><path d="${od}"/></clipPath></defs>`);
  out.push(`<g clip-path="url(#${dclip})">`);
  // new warp laid across, running well past the hole into sound cloth
  const step=8;let lw='';
  for(let x=hx-R*1.5;x<=hx+R*1.5;x+=step)lw+='M'+XY(x,hy-R*1.6)+'V'+F(hy+R*1.6);
  out.push(`<path d="${lw}" stroke="${c.accent}" stroke-width="3.4" opacity="0.95"/>`);
  // new weft woven through it: the dash phase alternates row by row, which is
  // exactly what over one under one looks like
  for(let y=hy-R*1.6,k=0;y<=hy+R*1.6;y+=step,k++){
   out.push(`<path d="M${XY(hx-R*1.6,y)}H${F(hx+R*1.6)}" stroke="${shade(c.accent,-0.4)}" stroke-width="3.4" stroke-dasharray="${step} ${step}" stroke-dashoffset="${(k%2)*step}" fill="none"/>`);}
  out.push(`</g>`);
  out.push(`<path d="${od}" fill="none" stroke="${shade(c.accent,-0.5)}" stroke-width="1.4" opacity="0.6"/>`);
  out.push(`<path d="${hd}" fill="none" stroke="${shade(cloth,-0.45)}" stroke-width="2.6"/>`);
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,'MENDED · '+I(R*2)+' ACROSS · AT '+I(hx-30)+' BY '+I(hy-30),{f:ink,s:9,ls:2,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'stitch_quilt_block',name:'Quilt Block',fam:'STITCH',tier:1,
 note:'one pieced block from the event’s pattern, turned the way this collector’s block was set, and quilted over the top',
 params:[{k:'quilting',l:'Quilting lines',t:'toggle',d:true},{k:'sash',l:'Sashing',t:'toggle',d:true}],
 // varies: the block pattern is the event's, the fabric rotation and the accent patch are the token's
 render(p,c){const out=[];const re=rngE(c,'qb'),rt=rng2(c,'qb');
  const ink=readable(c.bg,c.accent,c.ink);
  const fab=yarns(c,re,5);
  const light=shade(mix(c.bg,c.accent,0.3),0.2);
  const BLOCKS=['OHIO STAR','FLYING GEESE','LOG CABIN','NINE PATCH','PINWHEEL','CHURN DASH','BEAR PAW','SHOOFLY'];
  const bi=hashStr('blk'+c.seed)%BLOCKS.length;
  const X0=66,Y0=54,S=380,u=S/6;
  const rot=(c.token%4)*90;
  const tri=(x,y,w,q,f)=>{const pts=[[[x,y],[x+w,y],[x,y+w]],[[x,y],[x+w,y],[x+w,y+w]],[[x+w,y],[x+w,y+w],[x,y+w]],[[x,y],[x+w,y+w],[x,y+w]]][q];
   return `<polygon points="${pts.map(q2=>F(q2[0])+','+F(q2[1])).join(' ')}" fill="${f}"/>`;};
  const patches=[];
  const push=(s)=>patches.push(s);
  if(bi===0){ // Ohio star: quarter square triangles round a centre
   for(let gy=0;gy<3;gy++)for(let gx=0;gx<3;gx++){const x=X0+gx*(S/3),y=Y0+gy*(S/3),w=S/3;
    if(gx===1&&gy===1){push(`<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(w)}" fill="${fab[1]}"/>`);}
    else if((gx+gy)%2===1){push(`<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(w)}" fill="${light}"/>`);
     push(`<polygon points="${F(x)},${F(y+w)} ${F(x+w/2)},${F(y)} ${F(x+w)},${F(y+w)}" fill="${fab[0]}"/>`);}
    else{push(`<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(w)}" fill="${light}"/>`);
     push(tri(x,y,w,(gx+gy*2)%4,fab[2]));}}}
  else if(bi===1){ // flying geese: rows of goose and two sky triangles
   for(let r=0;r<4;r++){const y=Y0+r*(S/4),h=S/4;
    push(`<rect x="${F(X0)}" y="${F(y)}" width="${F(S)}" height="${F(h)}" fill="${light}"/>`);
    push(`<polygon points="${F(X0)},${F(y+h)} ${F(X0+S/2)},${F(y)} ${F(X0+S)},${F(y+h)}" fill="${fab[r%3]}"/>`);}}
  else if(bi===2){ // log cabin: logs added round a hearth
   let x=X0,y=Y0,w=S,h=S;
   push(`<rect x="${F(X0)}" y="${F(Y0)}" width="${F(S)}" height="${F(S)}" fill="${light}"/>`);
   for(let k=0;k<7&&w>u*0.9;k++){const t=u*0.8;const f=fab[k%2?0:2];
    push(`<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(t)}" fill="${f}"/>`);
    push(`<rect x="${F(x+w-t)}" y="${F(y)}" width="${F(t)}" height="${F(h)}" fill="${shade(f,-0.14)}"/>`);
    x+=0;y+=t;w-=t;h-=t;}
   push(`<rect x="${F(x)}" y="${F(y)}" width="${F(Math.max(6,w))}" height="${F(Math.max(6,h))}" fill="${fab[1]}"/>`);}
  else if(bi===3){for(let gy=0;gy<3;gy++)for(let gx=0;gx<3;gx++)
    push(`<rect x="${F(X0+gx*(S/3))}" y="${F(Y0+gy*(S/3))}" width="${F(S/3)}" height="${F(S/3)}" fill="${(gx+gy)%2?light:fab[0]}"/>`);}
  else if(bi===4){ // Pinwheel. The blades only sweep if the diagonal flips from
   // unit to unit: keep the right angle at the block centre in all four and
   // you get a diamond, which is a different block entirely.
   const turn=[1,2,0,3];
   for(let q=0;q<4;q++){const gx=q%2,gy=q>>1,x=X0+gx*(S/2),y=Y0+gy*(S/2),w=S/2;
    push(`<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(w)}" fill="${light}"/>`);
    push(tri(x,y,w,turn[q],fab[0]));}}
  else if(bi===5){for(let gy=0;gy<3;gy++)for(let gx=0;gx<3;gx++){const x=X0+gx*(S/3),y=Y0+gy*(S/3),w=S/3;
    push(`<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(w)}" fill="${light}"/>`);
    if(gx===1&&gy===1)push(`<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(w)}" fill="${fab[1]}"/>`);
    else if(gx===1||gy===1)push(`<rect x="${F(gx===1?x+w*0.25:x)}" y="${F(gy===1?y+w*0.25:y)}" width="${F(gx===1?w*0.5:w)}" height="${F(gy===1?w*0.5:w)}" fill="${fab[0]}"/>`);
    else push(tri(x,y,w,(gx?(gy?2:1):(gy?3:0)),fab[2]));}}
  else if(bi===6){for(let q=0;q<4;q++){const gx=q%2,gy=q>>1,x=X0+gx*(S/2),y=Y0+gy*(S/2),w=S/2;
    push(`<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(w)}" fill="${light}"/>`);
    push(`<rect x="${F(x+w*0.22)}" y="${F(y+w*0.22)}" width="${F(w*0.56)}" height="${F(w*0.56)}" fill="${fab[0]}"/>`);
    for(let k=0;k<3;k++){push(`<polygon points="${F(x+w*0.22+k*w*0.19)},${F(y+w*0.22)} ${F(x+w*0.32+k*w*0.19)},${F(y+w*0.06)} ${F(x+w*0.41+k*w*0.19)},${F(y+w*0.22)}" fill="${fab[2]}"/>`);}}}
  else{for(let gy=0;gy<3;gy++)for(let gx=0;gx<3;gx++){const x=X0+gx*(S/3),y=Y0+gy*(S/3),w=S/3;
    push(`<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(w)}" fill="${(gx+gy)%2?light:fab[1]}"/>`);
    if((gx+gy)%2===0&&!(gx===1&&gy===1))push(tri(x,y,w,(gx+2*gy)%4,fab[0]));}}
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.09)}"/>`);
  if(p.sash!==false){out.push(`<rect x="${X0-16}" y="${Y0-16}" width="${S+32}" height="${S+32}" fill="${shade(fab[3],-0.1)}"/>`);}
  // A block set by hand is never quite square. The wobble runs off the token,
  // so two blocks four apart in the run cannot come out as the same drawing
  // just because their rotations happen to agree.
  const wob=((hashStr('wob'+c.seed+':'+c.token)%200)/100)-1;
  out.push(`<g transform="rotate(${F(rot+wob*1.7)} ${F(X0+S/2)} ${F(Y0+S/2)}) translate(${F(wob*4)} ${F(-wob*3)})">${patches.join('')}</g>`);
  // one patch is this collector's, called out on the grid the block was
  // actually pieced on rather than on a grid that suits the label
  const gN=[3,4,1,3,2,3,2,3][bi],gu=S/gN;
  const mi=hashStr('mp'+c.seed+':'+c.token)%(gN*gN);
  const px=X0+(mi%gN)*gu,py=Y0+(((mi/gN)|0)%gN)*gu;
  out.push(`<rect x="${F(px+5)}" y="${F(py+5)}" width="${F(gu-10)}" height="${F(gu-10)}" fill="none" stroke="${c.accent}" stroke-width="2.6"/>`);
  out.push(`<rect x="${F(px+5)}" y="${F(py+5)}" width="${F(gu-10)}" height="${F(gu-10)}" fill="none" stroke="${shade(c.bg,-0.4)}" stroke-width="2.6" stroke-dasharray="4 6" opacity="0.5"/>`);
  if(p.quilting!==false){let q='';
   // the quilting is worked by hand too, so its pitch and its lean are this
   // quilter's on this block and nobody else's
   const qp=26+(hashStr('q'+c.seed+':'+c.token)%22),ql=(hashStr('ql'+c.seed+':'+c.token)%18)-9;
   for(let k=-10;k<20;k++){q+='M'+XY(X0+k*qp,Y0)+'L'+XY(X0+k*qp+S+ql,Y0+S);q+='M'+XY(X0+k*qp,Y0+S)+'L'+XY(X0+k*qp+S-ql,Y0);}
   out.push(`<g clip-path="url(#${uid(c,'qcl')})"><path d="${q}" stroke="${shade(c.bg,0.5)}" stroke-width="1.2" stroke-dasharray="5 4" fill="none" opacity="0.55"/></g>`);
   out.push(`<defs><clipPath id="${uid(c,'qcl')}"><rect x="${F(X0)}" y="${F(Y0)}" width="${F(S)}" height="${F(S)}"/></clipPath></defs>`);}
  out.push(txt(30,466,BLOCKS[bi]+' · SET '+(rot)+' DEGREES',{f:ink,s:9,ls:2.2,op:0.6}));
  out.push(txt(482,466,'BLOCK '+pad3(c.token),{f:ink,s:11,an:'end',w:700,op:0.9}));
  out.push(txt(30,490,(c.name||'MEMORY').toUpperCase(),{f:ink,fam:'a',w:700,s:fit((c.name||'MEMORY').toUpperCase(),300,0.62,17),op:0.9}));
  return wrap(out.join(''),c.bg);}},

{id:'stitch_patchwork',name:'Patchwork Top',fam:'STITCH',tier:1,
 note:'one block for every memory kept so far, pieced in order, and the collector’s block is the one drawn from their own address',
 params:[{k:'grid',l:'Blocks across',t:'range',min:5,max:9,d:7},{k:'foundation',l:'Show the foundation',t:'toggle',d:true}],
 // varies: how much of the top is pieced follows the claims, which block is theirs follows the token
 render(p,c){const out=[];const re=rngE(c,'pw');
  const ink=readable(c.bg,c.accent,c.ink);
  const G=clamp(Math.round(p.grid||7),5,9);
  const X0=40,Y0=40,S=432,u=S/G;
  const fab=yarns(c,re,5);
  const light=shade(mix(c.bg,c.accent,0.28),0.18);
  const total=G*G;
  const kept=clamp(Math.round(total*fillRatio(c)),1,total);
  const mine=(c.token-1)%total;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.1)}"/>`);
  if(p.foundation!==false){out.push(`<rect x="${X0}" y="${Y0}" width="${S}" height="${S}" fill="${shade(c.bg,luma(c.bg)>0.5?-0.1:0.13)}"/>`);
   let g='';for(let k=0;k<=G;k++){g+='M'+XY(X0+k*u,Y0)+'v'+F(S);g+='M'+XY(X0,Y0+k*u)+'h'+F(S);}
   out.push(`<path d="${g}" stroke="${shade(c.bg,luma(c.bg)>0.5?-0.34:0.42)}" stroke-width="1" stroke-dasharray="4 5" opacity="0.75"/>`);}
  const rr=RNG(hashStr('pw:'+c.seed));
  // Blocks arrive in the order the run is kept, not in reading order, which is
  // how a friendship quilt actually fills: scattered, then closing up.
  const order=[];for(let k=0;k<total;k++)order.push(k);
  {const s=RNG(hashStr('ord:'+c.seed));
   for(let k=total-1;k>0;k--){const j=(s()*(k+1))|0;const t=order[k];order[k]=order[j];order[j]=t;}}
  const rank=[];order.forEach((v,i)=>{rank[v]=i;});
  for(let k=0;k<total;k++){const gx=k%G,gy=(k/G)|0,x=X0+gx*u,y=Y0+gy*u;
   if(rank[k]>=kept&&k!==mine)continue;
   const isMine=k===mine;
   const a=fab[(rr()*fab.length)|0],b=light;
   const q=(rr()*4)|0;
   out.push(`<rect x="${F(x+1)}" y="${F(y+1)}" width="${F(u-2)}" height="${F(u-2)}" fill="${b}"/>`);
   const pts=[[[x,y],[x+u,y],[x,y+u]],[[x,y],[x+u,y],[x+u,y+u]],[[x+u,y],[x+u,y+u],[x,y+u]],[[x,y],[x+u,y+u],[x,y+u]]][q];
   out.push(`<polygon points="${pts.map(t=>F(t[0]+1)+','+F(t[1]+1)).join(' ')}" fill="${isMine?c.accent:a}"/>`);
   if(!isMine)out.push(`<rect x="${F(x+u*0.34)}" y="${F(y+u*0.34)}" width="${F(u*0.32)}" height="${F(u*0.32)}" fill="${shade(a,-0.2)}" opacity="0.8"/>`);}
  // the holder's block, pieced from their own address
  const mx=X0+(mine%G)*u,my=Y0+((mine/G)|0)*u;
  out.push(identicon(c.wallet,mx+u*0.16,my+u*0.16,u*0.68,5,shade(c.bg,luma(c.bg)>0.5?-0.6:0.85),shade(c.accent,-0.3)));
  out.push(`<rect x="${F(mx+1)}" y="${F(my+1)}" width="${F(u-2)}" height="${F(u-2)}" fill="none" stroke="${c.accent}" stroke-width="2.4"/>`);
  out.push(plate(0,478,512,34,c.bg,0.0));
  out.push(txt(40,494,kept+' OF '+total+' BLOCKS PIECED · YOURS IS '+((mine%G)+1)+':'+(((mine/G)|0)+1),{f:ink,s:9,ls:1.8,op:0.6}));
  out.push(txt(472,494,(c.name||'MEMORY').toUpperCase().slice(0,20),{f:ink,s:9,ls:1.8,an:'end',op:0.7}));
  return wrap(out.join(''),c.bg);}},

{id:'stitch_applique',name:'Applique',fam:'STITCH',tier:1,
 note:'shapes cut, turned and laid down, every edge held by blanket stitch worked one tick at a time',
 params:[{k:'shapes',l:'Shapes',t:'range',min:3,max:7,d:5},{k:'shadow',l:'Lift the edges',t:'toggle',d:true}],
 // varies: which shape sits on top, its offset, and the pitch of the blanket stitch
 render(p,c){const out=[];const re=rngE(c,'ap'),rt=rng2(c,'ap');
  const ground=shade(mix(c.bg,c.ink,0.22),0.06);
  const ink=readable(ground,c.accent,c.bg);
  const N=clamp(Math.round(p.shapes||5),3,7);
  const fab=yarns(c,re,4);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.1)}"/>`);
  out.push(`<rect x="30" y="30" width="452" height="452" fill="${ground}"/>`);
  let g='';for(let x=30;x<482;x+=5)g+='M'+XY(x,30)+'v452';
  out.push(`<path d="${g}" stroke="${shade(ground,-0.08)}" stroke-width="0.4" opacity="0.5"/>`);
  const top=c.token%N;
  const shapes=[];
  for(let k=0;k<N;k++){const a=(k/N)*Math.PI*2+(re()-0.5)*0.4;
   const R=64+re()*38;
   const cx=256+Math.cos(a)*(N>3?118:80)+(rt()-0.5)*16,cy=246+Math.sin(a)*(N>3?118:80)+(rt()-0.5)*16;
   const lob=3+((hashStr('ap'+c.seed+k)%4));
   let d='';const M=44;
   for(let i=0;i<=M;i++){const th=(i/M)*Math.PI*2;
    const rr=R*(0.72+0.26*Math.sin(th*lob+k));
    d+=(i?'L':'M')+XY(cx+rr*Math.cos(th),cy+rr*Math.sin(th)*0.94);}
   d+='Z';
   shapes.push({d,cx,cy,R,lob,k,f:k===top?c.accent:fab[k%fab.length]});}
  const order=shapes.slice().sort((a,b)=>(a.k===top?1:0)-(b.k===top?1:0));
  for(const s of order){
   if(p.shadow!==false)out.push(`<path d="${s.d}" fill="${shade(ground,-0.35)}" opacity="0.4" transform="translate(3 4)"/>`);
   out.push(`<path d="${s.d}" fill="${s.f}"/>`);
   // blanket stitch: a line along the edge with a tick turned in at every step
   let bt='';const M=44;
   for(let i=0;i<M;i++){const th=(i/M)*Math.PI*2;
    const rr=s.R*(0.72+0.26*Math.sin(th*s.lob+s.k));
    const x=s.cx+rr*Math.cos(th),y=s.cy+rr*Math.sin(th)*0.94;
    bt+='M'+XY(x,y)+'L'+XY(s.cx+(x-s.cx)*0.86,s.cy+(y-s.cy)*0.86);}
   out.push(`<path d="${bt}" stroke="${shade(s.f,luma(s.f)>0.5?-0.45:0.5)}" stroke-width="1.5" fill="none" opacity="0.85"/>`);
   out.push(`<path d="${s.d}" fill="none" stroke="${shade(s.f,luma(s.f)>0.5?-0.45:0.5)}" stroke-width="1.5" opacity="0.85"/>`);}
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,'LAID AND TURNED · SHAPE '+(top+1)+' ON TOP',{f:readable(c.bg,c.accent,c.ink),s:9,ls:2.2,op:0.55}));
  out.push(foot(c,readable(c.bg,c.accent,c.ink),472));
  return wrap(out.join(''),c.bg);}},

// ===================================================================== KNOT
{id:'knot_macrame',name:'Macrame',fam:'KNOT',tier:1,
 note:'square knots worked in alternating rows so the cords open into diamonds, and one cord carries the bead',
 params:[{k:'cords',l:'Cords',t:'range',min:8,max:16,d:12},{k:'rows',l:'Rows',t:'range',min:5,max:9,d:7}],
 // varies: which cord takes the bead, the fringe, and the small drift in each knot
 render(p,c){const out=[];const rt=rng2(c,'mc');
  const ink=readable(c.bg,c.accent,c.ink);
  const C=clamp(Math.round(p.cords||12),8,16)&~1;
  const R=clamp(Math.round(p.rows||7),5,9);
  const X0=64,W=384,gap=W/C,Y0=92,rowH=40;
  const cord=mix(c.ink,c.bg,0.24);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.08)}"/>`);
  out.push(`<rect x="46" y="66" width="420" height="15" rx="7.5" fill="${shade(c.ink,-0.2)}"/>`);
  out.push(`<rect x="46" y="66" width="420" height="6" rx="3" fill="${shade(c.ink,0.14)}" opacity="0.5"/>`);
  const px=[];for(let i=0;i<C;i++)px.push(X0+gap*(i+0.5));
  // Each row knots a different pairing, which is what opens the diamonds. A
  // cord's path is the polyline through the knots it was pulled into.
  const knotX=[];
  for(let r=0;r<R;r++){const shift=r%2;const ks=[];
   for(let i=shift;i+1<C;i+=2)ks.push([(px[i]+px[i+1])/2,Y0+r*rowH]);
   knotX.push(ks);}
  const mineCord=c.token%C;
  for(let i=0;i<C;i++){let d='M'+XY(px[i],81);
   for(let r=0;r<R;r++){const shift=r%2;
    let tx=px[i];
    if(!(shift===1&&(i===0||i===C-1))){const pair=shift===1?((i-1)>>1)*2+1:(i>>1)*2;
     const a=px[pair],b=px[Math.min(C-1,pair+1)];tx=(a+b)/2+(i===pair?-gap*0.16:gap*0.16);}
    d+='L'+XY(tx,Y0+r*rowH);}
   d+='L'+XY(px[i]+(rt()-0.5)*9,Y0+(R-1)*rowH+52+rt()*24);
   out.push(`<path d="${d}" fill="none" stroke="${i===mineCord?c.accent:cord}" stroke-width="${i===mineCord?4:3}" stroke-linecap="round" opacity="${i===mineCord?1:0.92}"/>`);}
  // the knots themselves: a square knot is a small woven bar
  for(let r=0;r<R;r++)for(const k of knotX[r]){
   out.push(`<rect x="${F(k[0]-gap*0.44)}" y="${F(k[1]-7)}" width="${F(gap*0.88)}" height="14" rx="4" fill="${shade(cord,-0.18)}"/>`);
   out.push(`<path d="M${XY(k[0]-gap*0.4,k[1]-3)}h${F(gap*0.8)}M${XY(k[0]-gap*0.4,k[1]+3)}h${F(gap*0.8)}" stroke="${shade(cord,0.2)}" stroke-width="1.4" opacity="0.7"/>`);}
  const bx=px[mineCord],by=Y0+(R-1)*rowH+38;
  out.push(`<circle cx="${F(bx)}" cy="${F(by)}" r="9" fill="${c.accent}"/>`);
  out.push(`<circle cx="${F(bx)}" cy="${F(by)}" r="3.4" fill="${shade(c.bg,-0.3)}"/>`);
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,C+' CORDS · '+R+' ROWS · BEAD ON CORD '+(mineCord+1),{f:ink,s:9,ls:2.2,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'knot_celtic',name:'Celtic Knot',fam:'KNOT',tier:1,
 note:'one strand travelling a grid and reflecting off the border, over and under alternating cell by cell',
 params:[{k:'grid',l:'Grid',t:'range',min:4,max:8,d:6},{k:'band',l:'Band width',t:'range',min:8,max:20,d:14}],
 // varies: where the strand starts, and which crossings the collector's band rides over
 render(p,c){const out=[];
  const ink=readable(c.bg,c.accent,c.ink);
  const N=clamp(Math.round(p.grid||6),4,8),M=N;
  const S=376,cell=S/N,X0=(512-S)/2,Y0=48;
  const W=clamp(Math.round(p.band||14),8,20)*(cell/60);
  const under=[],over=[];
  const seen={};
  const parity=(c.token%2);
  let strands=0;
  // Walk the plait: a strand runs diagonally and reflects at the border,
  // closing on itself. Repeat from every unused start until the grid is full.
  for(let s0=0;s0<N*M*4;s0++){
   let i=s0%N,j=((s0/N)|0)%M,dx=(s0>=N*M)?-1:1,dy=((s0/(N*M))|0)%2?-1:1;
   if(seen[i+':'+j+':'+dx+':'+dy])continue;
   const sid=strands++;
   for(let step=0;step<N*M*4;step++){
    const key=i+':'+j+':'+dx+':'+dy;
    if(seen[key])break;seen[key]=1;
    const cx=X0+(i+0.5)*cell,cy=Y0+(j+0.5)*cell;
    const seg={d:'M'+XY(cx-dx*cell*0.5,cy-dy*cell*0.5)+'L'+XY(cx,cy)+'L'+XY(cx+dx*cell*0.5,cy+dy*cell*0.5),s:sid};
    if(((i+j)%2===parity)===(dx*dy>0))over.push(seg);else under.push(seg);
    let ni=i+dx,nj=j+dy;
    if(ni<0||ni>=N){dx=-dx;ni=i;}
    if(nj<0||nj>=M){dy=-dy;nj=j;}
    if(ni===i&&nj===j){ni=i+dx;nj=j+dy;
     if(ni<0||ni>=N||nj<0||nj>=M)break;}
    i=ni;j=nj;}}
  const mine=strands?c.token%strands:0;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.09)}"/>`);
  out.push(`<rect x="${F(X0-10)}" y="${F(Y0-10)}" width="${F(S+20)}" height="${F(S+20)}" fill="none" stroke="${mix(c.ink,c.bg,0.5)}" stroke-width="2" opacity="0.5"/>`);
  const cas=shade(c.bg,luma(c.bg)>0.5?-0.12:0.06);
  const band=mix(c.ink,c.accent,0.42);
  // Casing then core, unders first, so the overs cut the unders at every
  // crossing. One band colour throughout: the interlace is told by the casing,
  // not by tinting one family, which is how a knot is actually cut in stone.
  const lay=(list)=>{
   const all=list.map(o=>o.d).join('');
   const mineD=list.filter(o=>o.s===mine).map(o=>o.d).join('');
   let s=`<path d="${all}" fill="none" stroke="${cas}" stroke-width="${F(W+8)}" stroke-linecap="butt" stroke-linejoin="round"/>`
    +`<path d="${all}" fill="none" stroke="${band}" stroke-width="${F(W)}" stroke-linecap="butt" stroke-linejoin="round"/>`;
   if(mineD)s+=`<path d="${mineD}" fill="none" stroke="${c.accent}" stroke-width="${F(W)}" stroke-linecap="butt" stroke-linejoin="round"/>`;
   return s;};
  out.push(lay(under));
  out.push(lay(over));
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,strands+' STRAND'+(strands===1?'':'S')+' ON A '+N+' BY '+M+' PLAIT · YOURS IS '+(mine+1),{f:ink,s:9,ls:2,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'knot_splice',name:'Eye Splice',fam:'KNOT',tier:1,
 note:'a three strand rope laid up, opened at the end and tucked back into itself to make an eye',
 params:[{k:'thick',l:'Rope',t:'range',min:18,max:40,d:28},{k:'whip',l:'Whipping',t:'toggle',d:true}],
 // varies: how many tucks were taken, the lay of the strands and where the whipping sits
 render(p,c){const out=[];const rt=rng2(c,'sp');
  const ink=readable(c.bg,c.accent,c.ink);
  const TH=clamp(Math.round(p.thick||28),18,40);
  const rope=mix(c.ink,c.bg,0.3);
  const mid=uid(c,'rope'),cid=uid(c,'rclip');
  // the rope: the standing part, the eye, and the tail running back
  const eyeR=86,ey=170,ex=256;
  const spine=`M${XY(126,430)}L${XY(196,300)}`
   +`C${XY(150,260)} ${XY(ex-eyeR-6,ey+40)} ${XY(ex-eyeR,ey)}`
   +`A${eyeR} ${eyeR*0.92} 0 1 1 ${XY(ex+eyeR,ey+8)}`
   +`C${XY(ex+eyeR-20,ey+72)} ${XY(250,286)} ${XY(214,306)}`;
  const tail=`M${XY(214,306)}C${XY(238,340)} ${XY(268,352)} ${XY(300,338)}`;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.08)}"/>`);
  out.push(`<defs><mask id="${mid}">`
   +`<path d="${spine}" fill="none" stroke="#ffffff" stroke-width="${TH}" stroke-linecap="round"/>`
   +`<path d="${tail}" fill="none" stroke="#ffffff" stroke-width="${F(TH*0.72)}" stroke-linecap="round"/>`
   +`</mask></defs>`);
  out.push(`<g mask="url(#${mid})"><rect x="60" y="60" width="400" height="400" fill="${rope}"/>`);
  // the lay: three strands means a slanted band every third of a pitch
  let lay='';for(let k=-40;k<70;k++)lay+='M'+XY(60+k*11,470)+'l'+F(TH*1.5)+' '+F(-410);
  out.push(`<path d="${lay}" stroke="${shade(rope,-0.26)}" stroke-width="4" opacity="0.9"/>`);
  let lay2='';for(let k=-40;k<70;k++)lay2+='M'+XY(64+k*11,470)+'l'+F(TH*1.5)+' '+F(-410);
  out.push(`<path d="${lay2}" stroke="${shade(rope,0.2)}" stroke-width="1.6" opacity="0.55"/>`);
  out.push(`</g>`);
  // the tucks: each strand goes over one and under one, and the count is the token's
  const tucks=3+(c.token%3);
  for(let k=0;k<tucks;k++){const y=306+k*24,w=TH*0.9;
   out.push(`<path d="M${XY(196-w*0.7,y)}q${F(w*0.7)} ${F(-10)} ${F(w*1.4)} 0" fill="none" stroke="${k===tucks-1?c.accent:shade(rope,-0.34)}" stroke-width="5" stroke-linecap="round"/>`);}
  if(p.whip!==false){const wy=372;
   for(let k=0;k<9;k++)out.push(`<path d="M${XY(150+k*2.6-4,wy+k*4.6)}l${F(TH*0.9)} ${F(-6)}" stroke="${c.accent}" stroke-width="3.2" stroke-linecap="round" opacity="0.95"/>`);}
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,'EYE SPLICE · '+tucks+' TUCKS TAKEN',{f:ink,s:9,ls:2.4,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'knot_net',name:'Net',fam:'KNOT',tier:1,
 note:'a knotted net hung from its head rope, sagging under its own weight, with one mesh broken and mended at the collector’s place in it',
 params:[{k:'mesh',l:'Meshes across',t:'range',min:7,max:15,d:11},{k:'sag',l:'Sag',t:'range',min:0,max:10,d:5}],
 // varies: which mesh went, how the net hangs, and where the mend was worked
 render(p,c){const out=[];const rt=rng2(c,'nt');
  const ink=readable(c.bg,c.accent,c.ink);
  const N=clamp(Math.round(p.mesh||11),7,15);
  const M=Math.round(N*0.9);
  const SAG=clamp(Number(p.sag)==null?5:Number(p.sag),0,10);
  const X0=44,W=424,Y0=76,H=316;
  const twine=mix(c.ink,c.bg,0.34);
  // Net mesh hangs on the diagonal, so every row is offset half a mesh and the
  // squares open into the diamonds a net actually makes.
  const P=(i,j)=>{const u=(i+(j%2?0.5:0))/N,v=j/M;
   const x=X0+u*W+Math.sin(v*2.2)*6;
   const y=Y0+v*H+Math.sin(u*Math.PI)*SAG*3.4*(0.35+v*0.9);
   return [x,y];};
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.08)}"/>`);
  out.push(`<rect x="${X0-14}" y="${Y0-16}" width="${W+28}" height="9" rx="4.5" fill="${shade(c.ink,-0.14)}"/>`);
  // floats along the head rope
  for(let i=0;i<=N;i+=2){const q=P(i,0);
   out.push(`<ellipse cx="${F(q[0])}" cy="${F(Y0-11)}" rx="8" ry="5" fill="${c.accent}" opacity="0.85"/>`);}
  const brokeI=c.token%N,brokeJ=(c.token*3)%Math.max(1,M-1);
  let d='';
  for(let j=0;j<M;j++)for(let i=0;i<=N;i++){
   const a=P(i,j);
   const legs=(j%2)?[[i,j+1],[i+1,j+1]]:[[i-1,j+1],[i,j+1]];
   for(const g of legs){if(g[0]<0||g[0]>N)continue;
    if(j===brokeJ&&(i===brokeI||i===brokeI+1))continue;
    const b=P(g[0],g[1]);d+='M'+XY(a[0],a[1])+'L'+XY(b[0],b[1]);}}
  out.push(`<path d="${d}" fill="none" stroke="${twine}" stroke-width="2.2" stroke-linecap="round"/>`);
  // a knot at every crossing, which is what a net is
  let kn='';for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=P(i,j);
   kn+='M'+XY(a[0]-2.6,a[1])+'a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0';}
  out.push(`<path d="${kn}" fill="${shade(twine,-0.3)}"/>`);
  // the mend, worked in a different twine because the original ran out
  const m0=P(brokeI,brokeJ),m1=P(brokeI+1,brokeJ),m2=P(brokeI+1,brokeJ+1),m3=P(brokeI,brokeJ+1);
  out.push(`<path d="M${XY(m0[0],m0[1])}Q${XY((m0[0]+m1[0])/2,m0[1]-9)} ${XY(m1[0],m1[1])}L${XY(m2[0],m2[1])}Q${XY((m2[0]+m3[0])/2,m2[1]+9)} ${XY(m3[0],m3[1])}Z" fill="none" stroke="${c.accent}" stroke-width="3" stroke-linejoin="round"/>`);
  // the lead line
  out.push(`<path d="M${XY(P(0,M)[0],P(0,M)[1])}${(()=>{let s='';for(let i=1;i<=N;i++){const q=P(i,M);s+='L'+XY(q[0],q[1]);}return s;})()}" fill="none" stroke="${shade(c.ink,-0.1)}" stroke-width="5" stroke-linecap="round"/>`);
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,N+' MESHES · MENDED AT '+(brokeI+1)+':'+(brokeJ+1),{f:ink,s:9,ls:2.4,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'knot_lace',name:'Lace Ground',fam:'KNOT',tier:1,
 note:'torchon ground worked on a diagonal grid, a solid motif in cloth stitch, and the pricking the whole thing was pinned to',
 params:[{k:'fine',l:'Fineness',t:'range',min:12,max:24,d:17},{k:'pins',l:'Show the pricking',t:'toggle',d:true}],
 // varies: where the motif sits in the length, and which pin holds the collector's corner
 render(p,c){const out=[];const rt=rng2(c,'lc');
  const ink=readable(c.bg,c.accent,c.ink);
  const N=clamp(Math.round(p.fine||17),12,24);
  const X0=40,Y0=48,S=432,cell=S/N;
  const thread=readable(mix(c.bg,c.ink,0.2),c.accent,shade(c.ink,0.6));
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.13)}"/>`);
  out.push(`<rect x="${X0}" y="${Y0}" width="${S}" height="${S*0.82}" fill="${shade(c.bg,luma(c.bg)>0.5?-0.06:0.05)}"/>`);
  const H=S*0.82;
  // the motif the ground is worked around
  const mcx=X0+S*0.5,mcy=Y0+H*(0.28+0.44*((c.token%5)/5));
  const mr=64;
  if(p.pins!==false){let pk='';
   for(let j=0;j*cell<H;j++)for(let i=0;i<N;i++){const x=X0+(i+(j%2?0.5:0))*cell,y=Y0+j*cell;
    pk+='M'+XY(x-1,y)+'a1 1 0 1 0 2 0a1 1 0 1 0 -2 0';}
   out.push(`<path d="${pk}" fill="${ink}" opacity="0.3"/>`);}
  // torchon ground: pairs crossing on both diagonals, twisted between pins
  let g='';
  for(let j=0;j*cell<H;j++)for(let i=0;i<N;i++){const x=X0+(i+(j%2?0.5:0))*cell,y=Y0+j*cell;
   if(Math.hypot(x-mcx,(y-mcy)*1.1)<mr)continue;
   g+='M'+XY(x,y)+'L'+XY(x+cell*0.5,y+cell);
   g+='M'+XY(x,y)+'L'+XY(x-cell*0.5,y+cell);}
  out.push(`<path d="${g}" fill="none" stroke="${thread}" stroke-width="1.3" opacity="0.85"/>`);
  // the motif in cloth stitch, which is dense enough to read as fabric
  const cid=uid(c,'lcl');
  out.push(`<defs><clipPath id="${cid}"><ellipse cx="${F(mcx)}" cy="${F(mcy)}" rx="${F(mr)}" ry="${F(mr/1.1)}"/></clipPath></defs>`);
  let cl='';for(let y=mcy-mr;y<mcy+mr;y+=3)cl+='M'+XY(mcx-mr,y)+'h'+F(mr*2);
  for(let x=mcx-mr;x<mcx+mr;x+=3)cl+='M'+XY(x,mcy-mr)+'v'+F(mr*2);
  out.push(`<g clip-path="url(#${cid})"><path d="${cl}" stroke="${thread}" stroke-width="1.5" opacity="0.95" fill="none"/></g>`);
  // the gimp, the heavy thread that outlines the motif
  out.push(`<ellipse cx="${F(mcx)}" cy="${F(mcy)}" rx="${F(mr)}" ry="${F(mr/1.1)}" fill="none" stroke="${c.accent}" stroke-width="3.4"/>`);
  const px=X0+((c.token*7)%N+0.5)*cell,py=Y0+(((c.token*5)%Math.max(1,Math.floor(H/cell)))+0.5)*cell;
  out.push(`<circle cx="${F(px)}" cy="${F(py)}" r="3.6" fill="${c.accent}"/>`);
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,'TORCHON GROUND · '+N+' PAIRS · PIN '+(c.token%N+1),{f:ink,s:9,ls:2.2,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'knot_braid',name:'Braid',fam:'KNOT',tier:1,
 note:'strands crossing over and under in strict turn, and one of them is the collector’s, followed all the way through',
 params:[{k:'strands',l:'Strands',t:'range',min:3,max:7,d:5},{k:'pitch',l:'Pitch',t:'range',min:50,max:120,d:78}],
 // varies: which strand is theirs and where its crossings fall
 render(p,c){const out=[];
  const ink=readable(c.bg,c.accent,c.ink);
  const S=clamp(Math.round(p.strands||5),3,7);
  const L=clamp(Math.round(p.pitch||78),50,120);
  const X0=48,W=416,cy=228,A=104;
  const mine=c.token%S;
  const cas=shade(c.bg,luma(c.bg)>0.5?-0.1:0.07);
  const cols=[];for(let k=0;k<S;k++)cols.push(k===mine?c.accent:mix(c.ink,c.bg,0.16+0.1*(k%3)));
  const layers=[[],[]];
  for(let k=0;k<S;k++){const ph=(k/S)*Math.PI*2;
   // split at every half period, since that is where two strands trade places
   for(let s=0;s*L/2<W;s++){const x0=X0+s*L/2,x1=Math.min(X0+W,x0+L/2);
    let d='';
    for(let q=0;q<=8;q++){const x=x0+(x1-x0)*q/8;
     const y=cy+A*Math.sin(((x-X0)/L)*Math.PI*2+ph);
     d+=(q?'L':'M')+XY(x,y);}
    const over=((s+k)%2)===0;
    layers[over?1:0].push({d,k});}}
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.08)}"/>`);
  for(const L2 of layers){
   out.push(`<path d="${L2.map(o=>o.d).join('')}" fill="none" stroke="${cas}" stroke-width="26" stroke-linecap="round"/>`);
   for(let k=0;k<S;k++){const dd=L2.filter(o=>o.k===k).map(o=>o.d).join('');
    if(dd)out.push(`<path d="${dd}" fill="none" stroke="${cols[k]}" stroke-width="18" stroke-linecap="round"/>`);}}
  out.push(`<rect x="${X0-20}" y="${cy-A-34}" width="16" height="${F(A*2+68)}" rx="6" fill="${shade(c.ink,-0.2)}"/>`);
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,S+' STRANDS · YOURS IS '+(mine+1)+' · PITCH '+L,{f:ink,s:9,ls:2.4,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'knot_cats_cradle',name:'Cat’s Cradle',fam:'KNOT',tier:1,
 note:'one figure from the string game, held between two pairs of hands, taut where the fingers pull',
 params:[{k:'spread',l:'Hands apart',t:'range',min:0,max:10,d:5},{k:'slack',l:'Slack',t:'range',min:0,max:10,d:3}],
 // varies: how far the hands are apart, the sag in each span, and which loop is on the collector's thumb
 render(p,c){const out=[];const rt=rng2(c,'cc');
  const ink=readable(c.bg,c.accent,c.ink);
  const FIG=['CRADLE','SOLDIER BED','CANDLES','MANGER','DIAMONDS','CAT EYE'];
  const fi=hashStr('fig'+c.seed)%FIG.length;
  const SP=clamp(Number(p.spread)==null?5:Number(p.spread),0,10);
  const SL=clamp(Number(p.slack)==null?3:Number(p.slack),0,10);
  const cx=256,cy=232,half=98+SP*7;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.09)}"/>`);
  const skin=mix(c.ink,c.bg,0.44);
  const str=readable(mix(c.bg,c.ink,0.09),c.accent,shade(c.ink,0.6));
  // Two hands, four fingers apiece, reaching in from the sides. The string is
  // held on the fingers, so the fingers have to be there to hold it.
  const posts=[];
  for(let s=0;s<2;s++){const sgn=s?1:-1,x=cx+sgn*half;
   for(let k=0;k<4;k++){const y=cy-90+k*60;
    posts.push([x,y,s,k]);
    out.push(`<path d="M${XY(x+sgn*74,y)}H${F(x)}" stroke="${skin}" stroke-width="${F(24-k*2)}" stroke-linecap="round"/>`);}
   out.push(`<path d="M${XY(x+sgn*66,cy-108)}L${XY(x+sgn*124,cy-72)}L${XY(x+sgn*124,cy+108)}L${XY(x+sgn*66,cy+108)}Z" fill="${skin}"/>`);
   out.push(`<path d="M${XY(x+sgn*70,cy+96)}L${XY(x+sgn*18,cy+128)}" stroke="${skin}" stroke-width="22" stroke-linecap="round"/>`);}
  // the figure: which fingers are joined is the event's, the sag is the token's
  const pairs=[[[0,0],[1,3]],[[0,1],[1,2]],[[0,2],[1,1]],[[0,3],[1,0]],[[0,0],[1,0]],[[0,3],[1,3]],[[0,1],[1,1]],[[0,2],[1,2]]];
  const chosen=[];
  for(let k=0;k<pairs.length;k++)if(((fi*3+k*5)%8)<5)chosen.push(pairs[k]);
  if(!chosen.length)chosen.push(pairs[0],pairs[3]);
  const mineLoop=c.token%Math.max(1,chosen.length);
  chosen.forEach((pr,idx)=>{
   const a=posts.find(q=>q[2]===pr[0][0]&&q[3]===pr[0][1]);
   const b=posts.find(q=>q[2]===pr[1][0]&&q[3]===pr[1][1]);
   if(!a||!b)return;
   const sag=SL*2.6+rt()*7;
   const d=`M${XY(a[0],a[1])}Q${XY((a[0]+b[0])/2,(a[1]+b[1])/2+sag)} ${XY(b[0],b[1])}`;
   out.push(`<path d="${d}" fill="none" stroke="${idx===mineLoop?c.accent:str}" stroke-width="${idx===mineLoop?5:3.4}" stroke-linecap="round"/>`);});
  // the loop turned round the back of each hand
  for(let s=0;s<2;s++){const sgn=s?1:-1,x=cx+sgn*half;
   out.push(`<path d="M${XY(x,cy-90)}C${XY(x+sgn*54,cy-90)} ${XY(x+sgn*54,cy+90)} ${XY(x,cy+90)}" fill="none" stroke="${str}" stroke-width="3.4" stroke-linecap="round"/>`);}
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,FIG[fi]+' · LOOP '+(mineLoop+1)+' ON YOUR THUMB',{f:ink,s:9,ls:2.2,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

// ================================================================== CERAMIC
{id:'ceramic_glaze_crawl',name:'Glaze Crawl',fam:'CERAMIC',tier:1,
 note:'glaze that pulled itself back into islands in the fire and left the clay bare between them, with the maker’s stamp pressed into what it left',
 params:[{k:'islands',l:'Islands',t:'range',min:40,max:150,d:96},{k:'stamp',l:'Pressed stamp',t:'toggle',d:true}],
 // varies: where the glaze held and where it let go, and the stamp is the holder's own
 render(p,c){const out=[];const rt=rng2(c,'gc');const n=nz(c,'gc');
  const ink=readable(c.bg,c.accent,c.ink);
  const clay=mix(c.ink,c.bg,0.52);
  const glaze=mix(c.accent,c.ink,0.24);
  const N=clamp(Math.round(p.islands||96),40,150);
  const gid=uid(c,'goo');
  out.push(`<rect width="512" height="512" fill="${shade(clay,-0.1)}"/>`);
  // the bare clay, with the grog showing
  let sp='';for(let k=0;k<420;k++){const x=rt()*512,y=rt()*512;
   sp+='M'+XY(x,y)+'a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0';}
  out.push(`<path d="${sp}" fill="${shade(clay,0.24)}" opacity="0.4"/>`);
  // Blur then threshold: two filter primitives do what a thousand hand placed
  // beads would do, and the edge beading comes out for free.
  out.push(`<defs><filter id="${gid}" x="-12%" y="-12%" width="124%" height="124%">`
   +`<feGaussianBlur stdDeviation="9" result="b"/>`
   +`<feColorMatrix in="b" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 26 -11"/>`
   +`</filter></defs>`);
  let blobs='';
  for(let k=0;k<N;k++){const x=rt()*512,y=rt()*512;
   const h=n(x/140,y/140);
   if(h<0.42)continue;
   blobs+=`<circle cx="${F(x)}" cy="${F(y)}" r="${F(14+h*30)}" fill="${glaze}"/>`;}
  out.push(`<g filter="url(#${gid})">${blobs}</g>`);
  if(p.stamp!==false){
   out.push(`<circle cx="404" cy="404" r="46" fill="${shade(clay,-0.18)}"/>`);
   out.push(identicon(c.wallet,376,376,56,5,shade(clay,-0.4),shade(c.accent,-0.2)));
   out.push(`<circle cx="404" cy="404" r="46" fill="none" stroke="${shade(clay,0.2)}" stroke-width="2" opacity="0.7"/>`);}
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,'CRAWLED IN THE FIRE · CLAY LEFT BARE',{f:ink,s:9,ls:2.4,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'ceramic_ash_run',name:'Ash Run',fam:'CERAMIC',tier:1,
 note:'wood ash glaze fluxed and ran down the pot, and one run reached the shelf and had to be ground off the foot',
 params:[{k:'runs',l:'Runs',t:'range',min:6,max:20,d:12},{k:'dry',l:'Dry shoulder',t:'toggle',d:true}],
 // varies: the profile is the event's pot, the runs and which one stuck are the token's
 render(p,c){const out=[];const re=rngE(c,'ar'),rt=rng2(c,'ar');
  const ink=readable(c.bg,c.accent,c.ink);
  const clay=mix(c.ink,c.bg,0.45);
  const gz=mix(c.accent,c.ink,0.35);
  // the profile: foot, belly, shoulder, neck, lip, from the event seed
  const Y0=70,Y1=418,cx=256;
  // lip, neck, shoulder, belly, waist, foot. A pot is a profile, and the
  // profile is the one thing every token of an event shares.
  const ctrl=[[0,40+re()*14],[0.07,30+re()*10],[0.16,44+re()*14],[0.34,88+re()*32],[0.52,96+re()*30],[0.78,68+re()*20],[0.94,44+re()*12],[1,50+re()*10]];
  const rAt=(t)=>{let a=ctrl[0],b=ctrl[ctrl.length-1];
   for(let k=0;k<ctrl.length-1;k++)if(t>=ctrl[k][0]&&t<=ctrl[k+1][0]){a=ctrl[k];b=ctrl[k+1];break;}
   const u=(t-a[0])/Math.max(1e-6,b[0]-a[0]);return a[1]+(b[1]-a[1])*(0.5-0.5*Math.cos(u*Math.PI));};
  let L='',R='';
  for(let k=0;k<=40;k++){const t=k/40,y=Y0+(Y1-Y0)*t,r=rAt(t);
   L+=(k?'L':'M')+XY(cx-r,y);R=('L'+XY(cx+r,y))+R;}
  const body=L+R+'Z';
  const pid=uid(c,'pot');
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.12)}"/>`);
  out.push(`<defs><clipPath id="${pid}"><path d="${body}"/></clipPath>`
   +linGrad(uid(c,'pg'),[[0,shade(clay,0.2)],[0.45,clay],[1,shade(clay,-0.3)]],0,0,1,0)+`</defs>`);
  out.push(`<path d="${body}" fill="url(#${uid(c,'pg')})"/>`);
  out.push(`<g clip-path="url(#${pid})">`);
  const N=clamp(Math.round(p.runs||12),6,20);
  // the glaze was poured on down to the shoulder and left the foot dry, which
  // is the only thing stopping it welding the pot to the shelf
  const dryTop=p.dry===false?Y0+10:Y0+58;
  out.push(`<rect x="0" y="${F(dryTop)}" width="512" height="${F(Y1-dryTop-52)}" fill="${shade(gz,0.2)}" opacity="0.95"/>`);
  const stuck=c.token%N;
  const maxR=rAt(0.44);
  for(let k=0;k<N;k++){const t=(k+0.5)/N;
   const x=cx-maxR*0.94+t*maxR*1.88;
   const len=(k===stuck)?(Y1-dryTop-20):(70+rt()*160);
   const w=5+rt()*12;
   const top=dryTop+10+rt()*36;
   out.push(`<path d="M${XY(x,top)}v${F(len)}" stroke="${shade(gz,-0.34)}" stroke-width="${F(w)}" stroke-linecap="round" opacity="0.95"/>`);
   out.push(`<ellipse cx="${F(x)}" cy="${F(top+len)}" rx="${F(w*0.82)}" ry="${F(w*0.62)}" fill="${k===stuck?c.accent:shade(gz,-0.5)}"/>`);}
  // the wave where the glaze stopped and beaded up
  out.push(`<rect x="0" y="${F(dryTop-4)}" width="512" height="7" fill="${shade(gz,0.34)}" opacity="0.65"/>`);
  out.push(`</g>`);
  out.push(`<path d="${body}" fill="none" stroke="${shade(clay,-0.4)}" stroke-width="1.6" opacity="0.7"/>`);
  out.push(`<ellipse cx="${cx}" cy="${Y0}" rx="${F(rAt(0))}" ry="${F(rAt(0)*0.3)}" fill="${shade(clay,-0.34)}"/>`);
  out.push(`<ellipse cx="${cx}" cy="${Y0}" rx="${F(rAt(0)*0.74)}" ry="${F(rAt(0)*0.22)}" fill="${shade(clay,-0.5)}"/>`);
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,'RUN '+(stuck+1)+' REACHED THE SHELF · GROUND OFF THE FOOT',{f:ink,s:9,ls:1.8,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'ceramic_throwing_rings',name:'Throwing Rings',fam:'CERAMIC',tier:3,
 note:'the spiral the fingers left going up the wall of the bowl, seen from above. Turns on the wheel, and stands still as a finished bowl',
 params:[{k:'pulls',l:'Pulls',t:'range',min:8,max:22,d:14},{k:'pool',l:'Pool the glaze',t:'toggle',d:true}],
 // varies: the number of pulls, the wobble in the wall, and where the finger came off
 render(p,c){const out=[];const rt=rng2(c,'tr');const n=nz(c,'tr');
  const ink=readable(c.bg,c.accent,c.ink);
  const cx=256,cy=244,R=196;
  const N=clamp(Math.round(p.pulls||14),8,22);
  const glaze=mix(c.accent,c.ink,0.3);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.11)}"/>`);
  out.push(`<defs>${radGrad(uid(c,'bw'),[[0,shade(glaze,-0.32)],[0.6,glaze],[1,shade(glaze,0.16)]],0.5,0.5,0.55)}</defs>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${uid(c,'bw')})"/>`);
  // One ridge per pull, not a fine groove: a thrown wall carries the mark of
  // the hand going up it, and the pulls open out as the clay thins.
  const wob=2.2+rt()*3.2;
  let ridge='',shadow='';
  for(let k=0;k<N;k++){const t=Math.pow((k+1)/N,0.72);
   const base=R*(0.2+0.78*t);
   let d='',d2='';
   for(let q=0;q<=64;q++){const a=(q/64)*Math.PI*2;
    const rr=base+Math.sin(a*(2+k%3)+k*1.3)*wob+n(Math.cos(a)*2.4+k*0.3+2,Math.sin(a)*2.4+2)*4.2;
    d+=(q?'L':'M')+XY(cx+rr*Math.cos(a),cy+rr*Math.sin(a));
    d2+=(q?'L':'M')+XY(cx+(rr-3.4)*Math.cos(a),cy+(rr-3.4)*Math.sin(a));}
   ridge+=d+'Z';shadow+=d2+'Z';}
  out.push(`<g><animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="34s" repeatCount="indefinite"/>`
   +`<path d="${shadow}" fill="none" stroke="${shade(glaze,-0.4)}" stroke-width="4.4" opacity="0.7"/>`
   +`<path d="${ridge}" fill="none" stroke="${shade(glaze,0.3)}" stroke-width="2" opacity="0.75"/></g>`);
  if(p.pool!==false){out.push(`<circle cx="${cx}" cy="${cy}" r="${F(R*0.2)}" fill="${shade(glaze,-0.44)}" opacity="0.8"/>`);
   out.push(`<circle cx="${cx}" cy="${cy}" r="${F(R*0.2)}" fill="none" stroke="${shade(glaze,0.3)}" stroke-width="1.6" opacity="0.5"/>`);}
  // where the finger came off the rim
  const a0=((c.token%36)/36)*Math.PI*2;
  out.push(`<path d="M${XY(cx+R*0.94*Math.cos(a0),cy+R*0.94*Math.sin(a0))}L${XY(cx+R*1.06*Math.cos(a0),cy+R*1.06*Math.sin(a0))}" stroke="${c.accent}" stroke-width="5" stroke-linecap="round"/>`);
  // the rim rolled over, and the wall falling away inside it
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${shade(glaze,-0.5)}" stroke-width="9"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${F(R-4)}" fill="none" stroke="${shade(glaze,0.34)}" stroke-width="2.4" opacity="0.7"/>`);
  out.push(`<circle cx="${cx}" cy="${F(cy+7)}" r="${F(R+7)}" fill="none" stroke="${shade(c.bg,-0.4)}" stroke-width="10" opacity="0.35"/>`);
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,N+' PULLS · LIFTED AT '+I((a0*180/Math.PI))+' DEGREES',{f:ink,s:9,ls:2.2,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'ceramic_kiln_stack',name:'Kiln Stack',fam:'CERAMIC',tier:1,
 note:'a section through a loaded kiln, cones bent to the heat it reached, and one pot on one shelf is the collector’s',
 params:[{k:'shelves',l:'Shelves',t:'range',min:3,max:5,d:4},{k:'flame',l:'Flame path',t:'toggle',d:true}],
 // varies: which pot is theirs, its shelf, and the exact stack
 render(p,c){const out=[];const re=rngE(c,'ks'),rt=rng2(c,'ks');
  const ink=readable(c.bg,c.accent,c.ink);
  const S=clamp(Math.round(p.shelves||4),3,5);
  const X0=76,W=360,Y0=52,H=344,shH=H/S;
  const brick=mix(c.ink,c.bg,0.42);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.14)}"/>`);
  out.push(`<rect x="${X0-30}" y="${Y0-18}" width="${W+60}" height="${H+42}" rx="10" fill="${shade(brick,-0.32)}"/>`);
  out.push(`<rect x="${X0-14}" y="${Y0-4}" width="${W+28}" height="${H+18}" fill="${shade(c.bg,luma(c.bg)>0.5?-0.2:0.06)}"/>`);
  if(p.flame!==false){let fl='';
   for(let k=0;k<9;k++){const x=X0-6+k*3;
    fl+='M'+XY(X0-8,Y0+H+8)+'C'+XY(X0-8,Y0+H*0.5)+' '+XY(X0+W*0.3+k*8,Y0+H*0.3)+' '+XY(X0+W+6,Y0+8+k*4);}
   out.push(`<path d="${fl}" fill="none" stroke="${c.accent}" stroke-width="1.4" opacity="0.22"/>`);}
  const mineShelf=c.token%S;
  const pots=[];
  for(let s=0;s<S;s++){const sy=Y0+s*shH+shH-10;
   out.push(`<rect x="${X0-10}" y="${F(sy)}" width="${W+20}" height="8" fill="${brick}"/>`);
   for(let q=0;q<3;q++)out.push(`<rect x="${F(X0-6+q*(W/2.2))}" y="${F(sy+8)}" width="9" height="${F(shH-18)}" fill="${shade(brick,-0.18)}"/>`);
   const n=3+((hashStr('ks'+c.seed+s)%3));
   for(let k=0;k<n;k++){const w=(W-24)/n;
    const px=X0+8+k*w+w*0.5;
    const ph=shH*(0.4+((hashStr('p'+c.seed+s+k)%50)/100));
    const pw=Math.min(w*0.72,ph*0.86);
    pots.push({s,k,px,py:sy,ph,pw});}}
  const mineIdx=c.token%Math.max(1,pots.length);
  pots.forEach((q,idx)=>{
   const isMine=idx===mineIdx;
   const col=isMine?c.accent:mix(c.accent,c.ink,0.4+0.3*((q.k+q.s)%3)/3);
   out.push(`<path d="M${XY(q.px-q.pw*0.32,q.py)}L${XY(q.px-q.pw*0.5,q.py-q.ph*0.55)}Q${XY(q.px-q.pw*0.5,q.py-q.ph)} ${XY(q.px-q.pw*0.24,q.py-q.ph)}L${XY(q.px+q.pw*0.24,q.py-q.ph)}Q${XY(q.px+q.pw*0.5,q.py-q.ph)} ${XY(q.px+q.pw*0.5,q.py-q.ph*0.55)}L${XY(q.px+q.pw*0.32,q.py)}Z" fill="${col}"/>`);
   if(isMine)out.push(`<circle cx="${F(q.px)}" cy="${F(q.py-q.ph-14)}" r="4.4" fill="${c.accent}"/>`);});
  // the cone pack: three cones, bent by how hot it got
  const heat=0.35+((hashStr('heat'+c.seed)%60)/100);
  const cy0=Y0+H-18;
  for(let k=0;k<3;k++){const bend=clamp((heat-0.28*k)*3.2,0,1)*74;
   const cx0=X0+W-64+k*20;
   out.push(`<path d="M${XY(cx0,cy0)}Q${XY(cx0+bend*0.5,cy0-30)} ${XY(cx0+bend,cy0-34+bend*0.28)}" fill="none" stroke="${shade(c.accent,-0.1)}" stroke-width="6" stroke-linecap="round"/>`);}
  out.push(`<rect x="${F(X0+W-76)}" y="${F(cy0)}" width="72" height="8" fill="${shade(brick,-0.3)}"/>`);
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,'SHELF '+(pots[mineIdx]?pots[mineIdx].s+1:1)+' OF '+S+' · YOURS IS POT '+(mineIdx+1),{f:ink,s:9,ls:2,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'ceramic_shard',name:'Shard',fam:'CERAMIC',tier:1,
 note:'a plate that broke where a plate breaks, laid back out with the joins open, and one piece lifted out and numbered',
 params:[{k:'radials',l:'Radial cracks',t:'range',min:6,max:12,d:9},{k:'rings',l:'Ring cracks',t:'range',min:2,max:4,d:3}],
 // varies: which shard the collector holds, and how far the pieces have drifted apart
 render(p,c){const out=[];const re=rngE(c,'sh'),rt=rng2(c,'sh');
  const ink=readable(c.bg,c.accent,c.ink);
  const A=clamp(Math.round(p.radials||9),6,12);
  const B=clamp(Math.round(p.rings||3),2,4);
  const cx=250,cy=236,R=176;
  const impact=(hashStr('imp'+c.seed)%A);
  const glaze=mix(c.accent,c.ink,0.22);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.14)}"/>`);
  out.push(`<ellipse cx="${cx}" cy="${F(cy+8)}" rx="${F(R*1.02)}" ry="${F(R*0.98)}" fill="${shade(c.bg,-0.3)}" opacity="0.45"/>`);
  const ang=[];for(let k=0;k<A;k++)ang.push((k/A)*Math.PI*2+(re()-0.5)*0.42);
  const rad=[0];for(let k=1;k<=B;k++)rad.push(R*(k/(B+1))*(0.9+re()*0.3));
  rad.push(R);
  const shards=[];
  for(let b=0;b<rad.length-1;b++)for(let a=0;a<A;a++){
   const a0=ang[a],a1=ang[(a+1)%A]+(a+1===A?Math.PI*2:0);
   const r0=rad[b],r1=rad[b+1];
   let d='';const K=5;
   for(let q=0;q<=K;q++){const th=a0+(a1-a0)*q/K;const jj=1+(re()-0.5)*0.05;
    d+=(q?'L':'M')+XY(cx+r0*jj*Math.cos(th),cy+r0*jj*Math.sin(th));}
   for(let q=K;q>=0;q--){const th=a0+(a1-a0)*q/K;const jj=1+(re()-0.5)*0.05;
    d+='L'+XY(cx+r1*jj*Math.cos(th),cy+r1*jj*Math.sin(th));}
   d+='Z';
   const mid=(a0+a1)/2,mr=(r0+r1)/2;
   shards.push({d,mid,mr,a,b});}
  const mineIdx=(c.token-1)%shards.length;
  const missing=(hashStr('miss'+c.seed)%shards.length);
  shards.forEach((s,idx)=>{
   if(idx===mineIdx)return;
   const drift=1.6+s.mr/R*5+rt()*2;
   const dx=Math.cos(s.mid)*drift,dy=Math.sin(s.mid)*drift;
   if(idx===missing){out.push(`<path d="${s.d}" fill="none" stroke="${shade(c.bg,-0.4)}" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.6" transform="translate(${F(dx)} ${F(dy)})"/>`);return;}
   const tone=shade(glaze,-0.14+0.28*((s.a+s.b)%3)/3);
   out.push(`<path d="${s.d}" fill="${tone}" transform="translate(${F(dx)} ${F(dy)})"/>`);
   out.push(`<path d="${s.d}" fill="none" stroke="${shade(tone,-0.4)}" stroke-width="0.9" transform="translate(${F(dx)} ${F(dy)})"/>`);});
  // the shard the collector holds, lifted out of the ring and numbered
  const m=shards[mineIdx];
  const hx=396,hy=396;
  out.push(`<g transform="translate(${F(hx-cx-Math.cos(m.mid)*m.mr)} ${F(hy-cy-Math.sin(m.mid)*m.mr)}) rotate(${I((c.token*29)%360)} ${F(cx+Math.cos(m.mid)*m.mr)} ${F(cy+Math.sin(m.mid)*m.mr)})">`
   +`<path d="${m.d}" fill="${shade(c.bg,-0.4)}" opacity="0.4" transform="translate(4 6)"/>`
   +`<path d="${m.d}" fill="${c.accent}"/>`
   +`<path d="${m.d}" fill="none" stroke="${shade(c.accent,-0.4)}" stroke-width="1.2"/></g>`);
  out.push(txt(hx,hy+2,'SHARD '+pad3(c.token),{f:readable(c.accent,c.bg,c.ink),s:10,an:'middle',w:700}));
  out.push(plate(0,436,512,76,c.bg,0.95));
  out.push(txt(30,454,shards.length+' PIECES · ONE STILL MISSING',{f:ink,s:9,ls:2.2,op:0.6}));
  out.push(foot(c,ink,482));
  return wrap(out.join(''),c.bg);}},

{id:'ceramic_slipware',name:'Slipware',fam:'CERAMIC',tier:1,
 note:'lines of slip trailed across a wet dish and then dragged through with a quill, one way and then the other',
 params:[{k:'lines',l:'Slip lines',t:'range',min:9,max:22,d:15},{k:'drags',l:'Drags',t:'range',min:4,max:14,d:9}],
 // varies: where the quill went in and which way it was pulled each time
 render(p,c){const out=[];const re=rngE(c,'sw'),rt=rng2(c,'sw');
  const ink=readable(c.bg,c.accent,c.ink);
  const cx=256,cy=240,RX=204,RY=196;
  const N=clamp(Math.round(p.lines||15),9,22);
  const D=clamp(Math.round(p.drags||9),4,14);
  const body=mix(c.ink,c.bg,0.4);
  const slipA=shade(mix(c.accent,c.bg,0.1),0.16),slipB=shade(mix(c.ink,c.accent,0.5),-0.2);
  const cid=uid(c,'dish');
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.13)}"/>`);
  out.push(`<defs><clipPath id="${cid}"><ellipse cx="${cx}" cy="${cy}" rx="${RX}" ry="${RY}"/></clipPath></defs>`);
  out.push(`<ellipse cx="${cx}" cy="${F(cy+6)}" rx="${F(RX+9)}" ry="${F(RY+9)}" fill="${shade(body,-0.3)}"/>`);
  out.push(`<ellipse cx="${cx}" cy="${cy}" rx="${RX}" ry="${RY}" fill="${body}"/>`);
  // the drags: each one pulls the slip lines into a point as it passes
  const drags=[];
  for(let k=0;k<D;k++)drags.push({x:cx-RX+ (k+0.5)*(RX*2/D)+(rt()-0.5)*8,dir:k%2?1:-1,amp:26+rt()*22,w:16+rt()*10});
  out.push(`<g clip-path="url(#${cid})">`);
  const gap=(RY*2+40)/N;
  for(let j=0;j<N;j++){const y0=cy-RY-20+j*gap;
   let d='';
   for(let q=0;q<=64;q++){const x=cx-RX-10+(RX*2+20)*q/64;
    let y=y0;
    for(const g of drags)y+=g.dir*g.amp*Math.exp(-Math.pow((x-g.x)/g.w,2));
    d+=(q?'L':'M')+XY(x,y);}
   out.push(`<path d="${d}" fill="none" stroke="${j%2?slipA:slipB}" stroke-width="${F(gap*0.92)}" stroke-linecap="butt"/>`);}
  out.push(`</g>`);
  out.push(`<ellipse cx="${cx}" cy="${cy}" rx="${RX}" ry="${RY}" fill="none" stroke="${shade(body,-0.4)}" stroke-width="3"/>`);
  out.push(`<ellipse cx="${cx}" cy="${cy}" rx="${F(RX*0.94)}" ry="${F(RY*0.94)}" fill="none" stroke="${shade(body,0.24)}" stroke-width="1.4" opacity="0.5"/>`);
  // where the quill went in first
  const q0=drags[c.token%D];
  out.push(`<circle cx="${F(q0.x)}" cy="${F(cy-RY+16)}" r="4.4" fill="${c.accent}"/>`);
  out.push(plate(0,440,512,72,c.bg,0.95));
  out.push(txt(30,458,N+' LINES TRAILED · '+D+' DRAGS · FIRST AT '+I(q0.x-cx+RX),{f:ink,s:9,ls:1.8,op:0.6}));
  out.push(foot(c,ink,486));
  return wrap(out.join(''),c.bg);}},

{id:'ceramic_raku',name:'Raku',fam:'CERAMIC',tier:1,
 note:'pulled out of the kiln red hot and buried, so the smoke took the bare clay black and the copper flashed where the air got in',
 params:[{k:'flash',l:'Copper flash',t:'range',min:2,max:8,d:5},{k:'tongs',l:'Tong marks',t:'toggle',d:true}],
 // varies: how the reduction took, where the flash bands landed and where the tongs held it
 render(p,c){const out=[];const rt=rng2(c,'rk');const n=nz(c,'rk');
  const ink=readable(c.bg,c.accent,c.ink);
  const cx=256,cy=250,RX=168,RY=196;
  const smoke=shade(mix(c.ink,'#000000',0.45),0);
  const cid=uid(c,'rkc'),gid=uid(c,'rkg');
  const N=clamp(Math.round(p.flash||5),2,8);
  const stops=[];for(let k=0;k<=N;k++){const t=k/N;
   stops.push([F(t),mix(mix(c.accent,c.ink,(k%3)/2.4),smoke,0.12+0.4*Math.abs(Math.sin(k*1.7+c.token))) ]);}
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.16)}"/>`);
  out.push(`<defs><clipPath id="${cid}">`
   +`<path d="M${XY(cx-RX*0.4,cy+RY*0.72)}C${XY(cx-RX,cy+RY*0.3)} ${XY(cx-RX,cy-RY*0.4)} ${XY(cx-RX*0.42,cy-RY*0.72)}`
   +`L${XY(cx+RX*0.42,cy-RY*0.72)}C${XY(cx+RX,cy-RY*0.4)} ${XY(cx+RX,cy+RY*0.3)} ${XY(cx+RX*0.4,cy+RY*0.72)}Z"/></clipPath>`
   +linGrad(gid,stops,0,0,1,0.4)+`</defs>`);
  out.push(`<ellipse cx="${cx}" cy="${F(cy+RY*0.76)}" rx="${F(RX*0.7)}" ry="14" fill="${shade(c.bg,-0.4)}" opacity="0.5"/>`);
  out.push(`<g clip-path="url(#${cid})">`);
  out.push(`<rect x="0" y="0" width="512" height="512" fill="url(#${gid})"/>`);
  // the smoke, taken by the bare clay wherever it was left unglazed
  let sm='';
  for(let k=0;k<70;k++){const x=cx-RX+rt()*RX*2,y=cy-RY+rt()*RY*2;
   if(n(x/90,y/90)<0.5)continue;
   sm+=`<circle cx="${F(x)}" cy="${F(y)}" r="${F(16+rt()*40)}" fill="${smoke}" opacity="0.36"/>`;}
  out.push(sm);
  // the crackle the smoke got into, kept fine so it stays a texture
  let ck='';for(let k=0;k<58;k++){let x=cx-RX+rt()*RX*2,y=cy-RY+rt()*RY*2;
   let d='M'+XY(x,y);let a=rt()*Math.PI*2;
   for(let q=0;q<5;q++){a+=(rt()-0.5)*1.5;x+=Math.cos(a)*16;y+=Math.sin(a)*16;d+='L'+XY(x,y);}
   ck+=d;}
  out.push(`<path d="${ck}" fill="none" stroke="${smoke}" stroke-width="1" opacity="0.7"/>`);
  out.push(`</g>`);
  if(p.tongs!==false){const ta=((c.token%12)/12)*Math.PI*2;
   for(let s=-1;s<=1;s+=2){const x=cx+Math.cos(ta)*RX*0.78*s,y=cy+Math.sin(ta)*RY*0.3;
    out.push(`<circle cx="${F(x)}" cy="${F(y)}" r="7" fill="${shade(smoke,0.32)}" opacity="0.9"/>`);
    out.push(`<circle cx="${F(x)}" cy="${F(y)}" r="7" fill="none" stroke="${c.accent}" stroke-width="1.6" opacity="0.8"/>`);}}
  out.push(plate(0,438,512,74,c.bg,0.95));
  out.push(txt(30,456,'REDUCED IN THE CAN · '+N+' FLASH BANDS',{f:ink,s:9,ls:2.2,op:0.6}));
  out.push(foot(c,ink,484));
  return wrap(out.join(''),c.bg);}},

// ==================================================================== GLASS
{id:'glass_leaded_light',name:'Leaded Light',fam:'GLASS',tier:1,
 note:'quarries set on the diagonal and held in lead came, with saddle bars across and one quarry glazed in the odd colour',
 params:[{k:'quarry',l:'Quarry size',t:'range',min:38,max:76,d:54},{k:'bars',l:'Saddle bars',t:'toggle',d:true}],
 // varies: which quarry got the odd glass, and the light falling through at the kept hour
 render(p,c){const out=[];const re=rngE(c,'lg'),rt=rng2(c,'lg');
  const ink=readable(c.bg,c.accent,c.ink);
  const day=daylight(hourOf(c));
  const Q=clamp(Math.round(p.quarry||54),38,76);
  const X0=56,Y0=44,W=400,H=372;
  const lead=shade(c.ink,-0.5);
  const cid=uid(c,'lgc'),gid=uid(c,'lgg');
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.2)}"/>`);
  out.push(`<defs><clipPath id="${cid}">`
   +`<path d="M${XY(X0,Y0+H)}V${F(Y0+120)}A${F(W/2)} ${F(W/2)} 0 0 1 ${XY(X0+W,Y0+120)}V${F(Y0+H)}Z"/></clipPath>`
   +linGrad(gid,[[0,day.light],[1,day.far]],0,0,0.6,1)+`</defs>`);
  out.push(`<g clip-path="url(#${cid})">`);
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="${mix(c.accent,c.ink,0.35)}"/>`);
  // quarries: diamonds on the diagonal, one glass to each
  const cols=[mix(c.accent,c.bg,0.12),mix(c.accent,c.ink,0.3),mix(c.ink,c.accent,0.62),shade(c.accent,-0.24)];
  const cells=[];
  for(let j=-2;j*Q*0.7<H+Q*2;j++)for(let i=-2;i*Q<W+Q*2;i++){
   const x=X0+i*Q+((j%2)?Q/2:0),y=Y0+j*Q*0.7;
   cells.push([x,y]);}
  const mineQ=c.token%Math.max(1,cells.length);
  cells.forEach((q,idx)=>{
   const f=idx===mineQ?c.accent:cols[(hashStr('q'+c.seed+idx)%cols.length)];
   out.push(`<path d="M${XY(q[0],q[1]-Q*0.5)}L${XY(q[0]+Q*0.5,q[1])}L${XY(q[0],q[1]+Q*0.5)}L${XY(q[0]-Q*0.5,q[1])}Z" fill="${f}" opacity="${idx===mineQ?1:0.86}"/>`);});
  // the came: a heart with a leaf either side, which is why lead reads doubled
  let cm='';cells.forEach((q)=>{cm+=`M${XY(q[0],q[1]-Q*0.5)}L${XY(q[0]+Q*0.5,q[1])}L${XY(q[0],q[1]+Q*0.5)}L${XY(q[0]-Q*0.5,q[1])}Z`;});
  out.push(`<path d="${cm}" fill="none" stroke="${lead}" stroke-width="6" stroke-linejoin="round"/>`);
  out.push(`<path d="${cm}" fill="none" stroke="${shade(lead,0.34)}" stroke-width="1.6" opacity="0.6"/>`);
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="url(#${gid})" opacity="0.3"/>`);
  out.push(`</g>`);
  out.push(`<path d="M${XY(X0,Y0+H)}V${F(Y0+120)}A${F(W/2)} ${F(W/2)} 0 0 1 ${XY(X0+W,Y0+120)}V${F(Y0+H)}Z" fill="none" stroke="${shade(lead,-0.2)}" stroke-width="10"/>`);
  if(p.bars!==false)for(let k=1;k<=3;k++)
   out.push(`<rect x="${X0-6}" y="${F(Y0+H*k/4)}" width="${W+12}" height="4" fill="${shade(lead,-0.3)}"/>`);
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,cells.length+' QUARRIES · YOURS IS '+(mineQ+1)+' · GLAZED AT '+hhmm(c),{f:ink,s:9,ls:2,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'glass_murrine',name:'Murrine',fam:'GLASS',tier:1,
 note:'one cane pulled and cut into slices, so every slice carries the same star and no two sit the same way',
 params:[{k:'slices',l:'Slices',t:'range',min:12,max:40,d:26},{k:'star',l:'Star core',t:'toggle',d:true}],
 // varies: the arrangement, the rotation of each slice, and which one is lifted out as the collector's
 render(p,c){const out=[];const re=rngE(c,'mu'),rt=rng2(c,'mu');
  const ink=readable(c.bg,c.accent,c.ink);
  const N=clamp(Math.round(p.slices||26),12,40);
  // the cane recipe: layer colours and star points, fixed for the event
  const layers=4+(hashStr('cane'+c.seed)%3);
  const pts=5+(hashStr('pt'+c.seed)%7);
  const rec=[];for(let k=0;k<layers;k++)rec.push(mix(k%2?c.accent:c.ink,k%3?c.bg:c.accent,0.12+0.22*re()));
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.16)}"/>`);
  const cols=Math.ceil(Math.sqrt(N*1.1));
  const cell=340/cols,X0=58,Y0=40;
  const mineIdx=(c.token-1)%N;
  const slice=(cx,cy,r,rot,hot)=>{let s='';
   for(let k=0;k<layers;k++){const rr=r*(1-k/layers);
    s+=`<circle cx="${F(cx)}" cy="${F(cy)}" r="${F(rr)}" fill="${hot&&k===0?c.accent:rec[k]}"/>`;}
   if(p.star!==false){let d='';const R1=r*0.52,R2=r*0.2;
    for(let k=0;k<pts*2;k++){const a=(k/(pts*2))*Math.PI*2+rot;
     const rr=k%2?R2:R1;d+=(k?'L':'M')+XY(cx+rr*Math.cos(a),cy+rr*Math.sin(a));}
    s+=`<path d="${d}Z" fill="${rec[layers-1]===rec[0]?c.bg:rec[0]}"/>`;}
   s+=`<circle cx="${F(cx)}" cy="${F(cy)}" r="${F(r)}" fill="none" stroke="${shade(c.bg,-0.4)}" stroke-width="1" opacity="0.5"/>`;
   return s;};
  for(let k=0;k<N;k++){const gx=k%cols,gy=(k/cols)|0;
   const cx=X0+gx*cell+cell/2+(rt()-0.5)*cell*0.14;
   const cy=Y0+gy*cell+cell/2+(rt()-0.5)*cell*0.14;
   if(cy+cell*0.5>Y0+346)break;
   if(k===mineIdx)continue;
   out.push(slice(cx,cy,cell*0.46,rt()*Math.PI*2,false));}
  // the collector's slice, taken out of the bed and set on its own
  out.push(`<line x1="410" y1="${F(Y0+352)}" x2="410" y2="${F(Y0+362)}" stroke="${ink}" stroke-width="1" opacity="0.4"/>`);
  out.push(`<circle cx="410" cy="${F(Y0+336)}" r="46" fill="${shade(c.bg,-0.3)}" opacity="0.45"/>`);
  out.push(slice(410,Y0+332,42,((c.token%36)/36)*Math.PI*2,true));
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,layers+' LAYERS · '+pts+' POINT STAR · SLICE '+pad3(c.token),{f:ink,s:9,ls:2,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'glass_cane_pull',name:'Cane Pull',fam:'GLASS',tier:1,
 note:'a bundle of rods gathered, twisted and pulled thin, so the twist tightens as the cane runs out',
 params:[{k:'rods',l:'Rods',t:'range',min:4,max:10,d:6},{k:'twist',l:'Twist',t:'range',min:1,max:6,d:3}],
 // varies: how hard it was pulled and where the collector's length was cut from
 render(p,c){const out=[];const re=rngE(c,'cp'),rt=rng2(c,'cp');
  const ink=readable(c.bg,c.accent,c.ink);
  const R=clamp(Math.round(p.rods||6),4,10);
  const TW=clamp(Math.round(p.twist||3),1,6);
  const X0=48,W=416,cy=228;
  const cols=[];for(let k=0;k<R;k++)cols.push(mix(k%2?c.accent:c.ink,k%3?c.bg:c.accent,0.1+0.24*re()));
  const rad=(x)=>{const t=(x-X0)/W;return 74*(1-0.78*t)+6;};
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.15)}"/>`);
  // the rods spiral round the axis, tighter as the cane thins
  const layers=[[],[]];
  for(let k=0;k<R;k++){const ph=(k/R)*Math.PI*2;
   let seg=[];let front=null;
   for(let q=0;q<=140;q++){const x=X0+W*q/140;
    const t=(x-X0)/W;
    const a=ph+t*TW*Math.PI*2*(1+t*1.8);
    const y=cy+Math.sin(a)*rad(x)*0.78;
    const f=Math.cos(a)>0;
    if(front===null)front=f;
    if(f!==front){if(seg.length>1)layers[front?1:0].push({d:seg.join(''),k});
     seg=[seg.length?seg[seg.length-1].replace(/^L/,'M'):'M'+XY(x,y)];front=f;}
    seg.push((seg.length?'L':'M')+XY(x,y));}
   if(seg.length>1)layers[front?1:0].push({d:seg.join(''),k});}
  for(const L of layers)for(let k=0;k<R;k++){
   const dd=L.filter(o=>o.k===k).map(o=>o.d).join('');
   if(!dd)continue;
   out.push(`<path d="${dd}" fill="none" stroke="${shade(c.bg,-0.3)}" stroke-width="15" stroke-linecap="round"/>`);
   out.push(`<path d="${dd}" fill="none" stroke="${cols[k]}" stroke-width="11" stroke-linecap="round"/>`);}
  // the punties at either end, still hot at the gather
  out.push(`<rect x="${X0-44}" y="${cy-5}" width="46" height="10" rx="5" fill="${shade(c.ink,-0.2)}"/>`);
  out.push(`<rect x="${F(X0+W-2)}" y="${cy-4}" width="46" height="8" rx="4" fill="${shade(c.ink,-0.2)}"/>`);
  // where this length was cut from the pull
  const cut=X0+((c.token*37)%100)/100*W;
  out.push(`<path d="M${XY(cut,cy-96)}V${F(cy+96)}" stroke="${c.accent}" stroke-width="2" stroke-dasharray="7 5"/>`);
  out.push(txt(clamp(cut,54,458),cy-104,'CUT HERE',{f:c.accent,s:9,ls:2,an:'middle',w:700}));
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,R+' RODS · '+TW+' TURNS AT THE GATHER · CANE '+pad3(c.token),{f:ink,s:9,ls:1.8,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'glass_blown',name:'Blown Form',fam:'GLASS',tier:3,
 note:'a form still on the pipe with the optic ribs running round it. Turns on the pipe, and stands still as a finished vessel',
 params:[{k:'ribs',l:'Optic ribs',t:'range',min:8,max:20,d:13},{k:'bubble',l:'One bubble',t:'toggle',d:true}],
 // varies: the profile is the event's, the ribs and the bubble are the token's
 render(p,c){const out=[];const re=rngE(c,'bl'),rt=rng2(c,'bl');
  const ink=readable(c.bg,c.accent,c.ink);
  const cx=256,Y0=92,Y1=430;
  const ctrl=[[0,26+re()*10],[0.1,20+re()*8],[0.2,40+re()*16],[0.44,84+re()*36],[0.66,92+re()*30],[0.86,50+re()*18],[1,58+re()*12]];
  const rAt=(t)=>{let a=ctrl[0],b=ctrl[ctrl.length-1];
   for(let k=0;k<ctrl.length-1;k++)if(t>=ctrl[k][0]&&t<=ctrl[k+1][0]){a=ctrl[k];b=ctrl[k+1];break;}
   const u=(t-a[0])/Math.max(1e-6,b[0]-a[0]);return a[1]+(b[1]-a[1])*(0.5-0.5*Math.cos(u*Math.PI));};
  let Lp='',Rp='';
  for(let k=0;k<=40;k++){const t=k/40,y=Y0+(Y1-Y0)*t,r=rAt(t);
   Lp+=(k?'L':'M')+XY(cx-r,y);Rp=('L'+XY(cx+r,y))+Rp;}
  const body=Lp+Rp+'Z';
  const cid=uid(c,'blc'),gid=uid(c,'blg');
  const glass=mix(c.accent,c.ink,0.42);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.16)}"/>`);
  out.push(`<defs><clipPath id="${cid}"><path d="${body}"/></clipPath>`
   +linGrad(gid,[[0,shade(glass,-0.3)],[0.3,shade(glass,0.22)],[0.62,glass],[1,shade(glass,-0.36)]],0,0,1,0)+`</defs>`);
  // the pipe
  out.push(`<rect x="${cx-8}" y="26" width="16" height="${F(Y0+8-26)}" fill="${shade(c.ink,-0.24)}"/>`);
  out.push(`<rect x="${cx-15}" y="30" width="30" height="9" rx="4" fill="${shade(c.ink,-0.14)}"/>`);
  out.push(`<path d="${body}" fill="url(#${gid})"/>`);
  out.push(`<g clip-path="url(#${cid})">`);
  const N=clamp(Math.round(p.ribs||13),8,20);
  const span=Math.max(...ctrl.map(q=>q[1]))*2+20;
  let ribs='';for(let k=-N;k<N*2;k++){const x=cx-span/2+k*(span/N);
   ribs+='M'+XY(x,Y0-10)+'v'+F(Y1-Y0+20);}
  out.push(`<g><animateTransform attributeName="transform" type="translate" values="0 0;${F(span/N)} 0" dur="9s" repeatCount="indefinite"/>`
   +`<path d="${ribs}" stroke="${shade(glass,0.4)}" stroke-width="3.4" opacity="0.4" fill="none"/>`
   +`<path d="${ribs}" stroke="${shade(glass,-0.4)}" stroke-width="1.4" opacity="0.5" fill="none" transform="translate(6 0)"/></g>`);
  if(p.bubble!==false){const by=Y0+(Y1-Y0)*(0.3+0.45*((c.token%7)/7));
   out.push(`<ellipse cx="${F(cx+(rt()-0.5)*60)}" cy="${F(by)}" rx="7" ry="11" fill="none" stroke="${shade(glass,0.55)}" stroke-width="2"/>`);}
  out.push(`</g>`);
  out.push(`<path d="${body}" fill="none" stroke="${shade(glass,0.5)}" stroke-width="2"/>`);
  out.push(`<ellipse cx="${cx}" cy="${Y1}" rx="${F(rAt(1))}" ry="${F(rAt(1)*0.26)}" fill="${shade(glass,-0.4)}"/>`);
  out.push(plate(0,440,512,72,c.bg,0.95));
  out.push(txt(30,458,N+' RIBS IN THE OPTIC MOULD',{f:ink,s:9,ls:2.4,op:0.6}));
  out.push(foot(c,ink,486));
  return wrap(out.join(''),c.bg);}},

{id:'glass_frost_etch',name:'Frosted Etch',fam:'GLASS',tier:1,
 note:'a pane etched back to frost around a stencil, with one place wiped clear by a hand that left its own mark',
 params:[{k:'bands',l:'Bands',t:'range',min:2,max:7,d:4},{k:'wipe',l:'The wiped place',t:'toggle',d:true}],
 // varies: the stencil's registration, and where the hand went through the frost
 render(p,c){const out=[];const rt=rng2(c,'fe');
  // Clear glass takes its colour from the palette, not from the daylight
  // helper, or a warm sun turns a blue window cream.
  const clear=mix(c.accent,c.ink,0.55);
  const frost=shade(mix(c.accent,c.bg,0.1),luma(c.accent)>0.5?0.2:0.55);
  const ink=readable(frost,c.ink,shade(c.ink,-0.4));
  const B=clamp(Math.round(p.bands||4),2,7);
  const X0=52,Y0=44,W=408,H=372;
  const fid=uid(c,'fst'),mid=uid(c,'fmk');
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.2)}"/>`);
  out.push(`<defs><filter id="${fid}"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="${I(c.seed%9000)}" stitchTiles="stitch"/>`
   +`<feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.55 0"/></filter>`
   +`<mask id="${mid}"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="#ffffff"/>`
   +(()=>{let s='';const off=((c.token%9)-4)*4;
     for(let k=0;k<B;k++){const y=Y0+30+k*(H-70)/B;
      s+=`<rect x="${F(X0+24+off)}" y="${F(y)}" width="${F(W-48)}" height="${F((H-70)/B*0.42)}" fill="#000000"/>`;}
     s+=`<circle cx="${F(256+off)}" cy="${F(Y0+H*0.5)}" r="82" fill="#000000"/>`;
     return s;})()
   +`</mask></defs>`);
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="${clear}"/>`);
  out.push(`<g mask="url(#${mid})"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="${frost}"/>`
   +`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" filter="url(#${fid})" opacity="0.5"/></g>`);
  if(p.wipe!==false){
   // where a hand went through the frost, and left its own mark doing it
   out.push(`<rect x="${F(256-70)}" y="${F(Y0+H-146)}" width="140" height="132" rx="18" fill="${clear}"/>`);
   out.push(identicon(c.wallet,256-55,Y0+H-136,110,5,shade(clear,luma(clear)>0.5?-0.3:0.4),c.accent));
   out.push(`<rect x="${F(256-70)}" y="${F(Y0+H-146)}" width="140" height="132" rx="18" fill="none" stroke="${shade(frost,-0.16)}" stroke-width="2.4" opacity="0.7"/>`);}
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="none" stroke="${shade(c.ink,-0.3)}" stroke-width="8"/>`);
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,'ETCHED IN '+B+' BANDS · WIPED CLEAR ONCE',{f:readable(c.bg,c.accent,c.ink),s:9,ls:2.2,op:0.6}));
  out.push(foot(c,readable(c.bg,c.accent,c.ink),472));
  return wrap(out.join(''),c.bg);}},

{id:'glass_prism_cut',name:'Prism Cut',fam:'GLASS',tier:1,
 note:'deep mitre cuts crossed into a hobnail field, and the facets take their light from the hour the memory was kept',
 params:[{k:'cuts',l:'Cuts',t:'range',min:5,max:10,d:7},{k:'star',l:'Star cut',t:'toggle',d:true}],
 // varies: which facet flares, and the light angle from the kept hour
 render(p,c){const out=[];const rt=rng2(c,'pc');
  const day=daylight(hourOf(c));
  const ink=readable(c.bg,c.accent,c.ink);
  const N=clamp(Math.round(p.cuts||7),5,10);
  const X0=56,Y0=48,S=400,u=S/N;
  const glass=mix(c.accent,c.ink,0.3);
  const la=((hourOf(c)/24)*Math.PI*2)-Math.PI/2;
  const lx=Math.cos(la),ly=Math.sin(la);
  const cid=uid(c,'pcc');
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.2)}"/>`);
  out.push(`<defs><clipPath id="${cid}"><circle cx="${F(X0+S/2)}" cy="${F(Y0+S/2)}" r="${F(S/2)}"/></clipPath></defs>`);
  out.push(`<circle cx="${F(X0+S/2)}" cy="${F(Y0+S/2)}" r="${F(S/2+8)}" fill="${shade(glass,-0.45)}"/>`);
  out.push(`<g clip-path="url(#${cid})">`);
  const mine=c.token%(N*N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const x=X0+i*u,y=Y0+j*u,h=u/2;
   // four facets to a hobnail, each turned a quarter, each catching the light
   // by how much its normal agrees with where the sun was
   const nrm=[[0,-1],[1,0],[0,1],[-1,0]];
   const tri=[[[x,y],[x+u,y],[x+h,y+h]],[[x+u,y],[x+u,y+u],[x+h,y+h]],[[x,y+u],[x+u,y+u],[x+h,y+h]],[[x,y],[x,y+u],[x+h,y+h]]];
   for(let q=0;q<4;q++){const dp=nrm[q][0]*lx+nrm[q][1]*ly;
    const t=clamp(0.5+dp*0.46,0,1);
    const f=(j*N+i===mine)?shade(c.accent,0.3*t):shade(glass,-0.34+t*0.68);
    out.push(`<polygon points="${tri[q].map(z=>F(z[0])+','+F(z[1])).join(' ')}" fill="${f}"/>`);}}
  if(p.star!==false){let sd='';const cx0=X0+S/2,cy0=Y0+S/2;
   for(let k=0;k<16;k++){const a=(k/16)*Math.PI*2;
    sd+='M'+XY(cx0,cy0)+'L'+XY(cx0+Math.cos(a)*S*0.52,cy0+Math.sin(a)*S*0.52);}
   out.push(`<path d="${sd}" stroke="${shade(glass,0.55)}" stroke-width="2" opacity="0.42" fill="none"/>`);}
  out.push(`</g>`);
  out.push(`<circle cx="${F(X0+S/2)}" cy="${F(Y0+S/2)}" r="${F(S/2)}" fill="none" stroke="${shade(glass,0.5)}" stroke-width="3" opacity="0.7"/>`);
  out.push(plate(0,440,512,72,c.bg,0.95));
  out.push(txt(30,458,'MITRE CUT '+N+' BY '+N+' · LIT AT '+hhmm(c),{f:ink,s:9,ls:2.2,op:0.6}));
  out.push(foot(c,ink,486));
  return wrap(out.join(''),c.bg);}},

{id:'glass_bottle_wall',name:'Bottle Wall',fam:'GLASS',tier:1,
 note:'bottle ends set in mortar and lit from behind, one course offset on the next, and one bottle is not like the others',
 params:[{k:'courses',l:'Courses',t:'range',min:4,max:8,d:6},{k:'mortar',l:'Mortar',t:'range',min:6,max:18,d:11}],
 // varies: which bottle is the collector's, and how the courses stagger
 render(p,c){const out=[];const re=rngE(c,'bw'),rt=rng2(c,'bw');
  const ink=readable(c.bg,c.accent,c.ink);
  const CR=clamp(Math.round(p.courses||6),4,8);
  const MO=clamp(Math.round(p.mortar||11),6,18);
  const X0=36,Y0=40,W=440,H=372;
  const bh=H/CR,br=(bh-MO)/2;
  const per=Math.floor(W/(br*2+MO));
  const mort=shade(mix(c.ink,c.bg,0.5),-0.12);
  const day=daylight(hourOf(c));
  const cols=[mix(c.accent,c.ink,0.2),mix(c.accent,c.ink,0.5),mix(c.ink,c.accent,0.75),shade(c.accent,-0.3)];
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.2)}"/>`);
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="${mort}"/>`);
  let sp='';for(let k=0;k<520;k++)sp+='M'+XY(X0+rt()*W,Y0+rt()*H)+'a1 1 0 1 0 2 0a1 1 0 1 0 -2 0';
  out.push(`<path d="${sp}" fill="${shade(mort,0.3)}" opacity="0.4"/>`);
  const all=[];
  for(let j=0;j<CR;j++)for(let i=0;i<per;i++){
   const off=(j%2)?(br+MO/2):0;
   const cx=X0+MO/2+br+off+i*(br*2+MO);
   if(cx+br>X0+W)continue;
   all.push([cx,Y0+MO/2+br+j*bh,j,i]);}
  const mineIdx=(c.token-1)%Math.max(1,all.length);
  all.forEach((q,idx)=>{
   const hot=idx===mineIdx;
   const base=hot?c.accent:cols[hashStr('b'+c.seed+idx)%cols.length];
   const gid=uid(c,'bg'+(idx%4));
   out.push(`<circle cx="${F(q[0])}" cy="${F(q[1])}" r="${F(br)}" fill="${shade(base,-0.34)}"/>`);
   out.push(`<circle cx="${F(q[0])}" cy="${F(q[1])}" r="${F(br*0.86)}" fill="${base}"/>`);
   out.push(`<circle cx="${F(q[0])}" cy="${F(q[1])}" r="${F(br*0.52)}" fill="${shade(base,0.24)}" opacity="0.85"/>`);
   out.push(`<circle cx="${F(q[0])}" cy="${F(q[1])}" r="${F(br*0.24)}" fill="${shade(base,-0.4)}"/>`);
   out.push(`<path d="M${XY(q[0]-br*0.6,q[1]-br*0.42)}A${F(br*0.74)} ${F(br*0.74)} 0 0 1 ${XY(q[0]-br*0.14,q[1]-br*0.72)}" fill="none" stroke="${shade(base,0.55)}" stroke-width="2.4" opacity="${F(0.45+0.4*day.height)}"/>`);});
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="none" stroke="${shade(mort,-0.4)}" stroke-width="5"/>`);
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,all.length+' ENDS SET · YOURS IS COURSE '+(all[mineIdx]?all[mineIdx][2]+1:1),{f:ink,s:9,ls:2,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

// ==================================================================== METAL
{id:'metal_planish',name:'Planished Bowl',fam:'METAL',tier:1,
 note:'a raised bowl gone over with the planishing hammer in a spiral, every facet catching the light of the hour it was kept',
 params:[{k:'rings',l:'Courses',t:'range',min:5,max:11,d:8},{k:'deep',l:'One heavy blow',t:'toggle',d:true}],
 // varies: the facet field, and where the hammer went in too far
 render(p,c){const out=[];const rt=rng2(c,'pl');
  const day=daylight(hourOf(c));
  const ink=readable(c.bg,c.accent,c.ink);
  const cx=256,cy=246,R=192;
  const metal=mix(c.ink,c.accent,0.5);
  const la=((hourOf(c)/24)*Math.PI*2)-Math.PI/2;
  const lx=Math.cos(la),ly=Math.sin(la);
  const CR=clamp(Math.round(p.rings||8),5,11);
  const cid=uid(c,'plc');
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.18)}"/>`);
  out.push(`<defs><clipPath id="${cid}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>`
   +radGrad(uid(c,'plg'),[[0,shade(metal,0.34)],[0.65,metal],[1,shade(metal,-0.42)]],0.42,0.36,0.7)+`</defs>`);
  out.push(`<ellipse cx="${cx}" cy="${F(cy+R*0.9)}" rx="${F(R*0.86)}" ry="18" fill="${shade(c.bg,-0.4)}" opacity="0.45"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${uid(c,'plg')})"/>`);
  out.push(`<g clip-path="url(#${cid})">`);
  const deep=c.token%(CR*8);
  let idx=0;
  for(let k=1;k<=CR;k++){const rr=R*k/CR;
   const n=Math.max(6,Math.round(k*7));
   for(let q=0;q<n;q++){const a=(q/n)*Math.PI*2+k*0.5;
    const x=cx+rr*Math.cos(a),y=cy+rr*Math.sin(a);
    const s=R/CR*0.62;
    // the facet tips away from the centre, so its normal is the radius
    const dp=Math.cos(a)*lx+Math.sin(a)*ly;
    const t=clamp(0.5-dp*0.42,0,1);
    const hot=p.deep!==false&&idx===deep;
    // Every facet is a little mirror. Widen the tonal range and give each one
    // an edge, or a planished bowl reads as a plain dome.
    out.push(`<path d="M${XY(x,y-s)}L${XY(x+s,y)}L${XY(x,y+s)}L${XY(x-s,y)}Z" fill="${hot?shade(metal,-0.7):shade(metal,-0.55+t*1.15)}" stroke="${shade(metal,-0.62)}" stroke-width="0.7"/>`);
    idx++;}}
  out.push(`</g>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${shade(metal,0.42)}" stroke-width="5"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${F(R-6)}" fill="none" stroke="${shade(metal,-0.5)}" stroke-width="2" opacity="0.6"/>`);
  out.push(plate(0,438,512,74,c.bg,0.95));
  out.push(txt(30,456,idx+' BLOWS IN '+CR+' COURSES · LIT AT '+hhmm(c),{f:ink,s:9,ls:2,op:0.6}));
  out.push(foot(c,ink,484));
  return wrap(out.join(''),c.bg);}},

{id:'metal_patina',name:'Patina',fam:'METAL',tier:1,
 note:'verdigris coming up out of the fixings and running down the plate, further along the longer the memory has been kept',
 params:[{k:'fixings',l:'Fixings',t:'range',min:2,max:6,d:4},{k:'reach',l:'Reach',t:'range',min:1,max:10,d:6}],
 // varies: which fixing bled worst, and how far the bloom has got
 render(p,c){const out=[];const rt=rng2(c,'pt');const n=nz(c,'pt');
  const ink=readable(c.bg,c.accent,c.ink);
  const X0=44,Y0=40,W=424,H=380;
  // The bronze has to go dark or the bloom has nothing to bloom against.
  const bronze=shade(mix(c.ink,c.accent,0.22),-0.42);
  const verd=shade(mix(c.accent,c.bg,0.16),0.24);
  const N=clamp(Math.round(p.fixings||4),2,6);
  const RE=clamp(Number(p.reach)==null?6:Number(p.reach),1,10);
  const cid=uid(c,'ptc'),bid=uid(c,'ptb');
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.2)}"/>`);
  out.push(`<defs><clipPath id="${cid}"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}"/></clipPath>`
   +`<filter id="${bid}" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="11"/></filter>`
   +linGrad(uid(c,'ptg'),[[0,shade(bronze,0.24)],[0.5,bronze],[1,shade(bronze,-0.34)]],0,0,1,0.7)+`</defs>`);
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="url(#${uid(c,'ptg')})"/>`);
  out.push(`<g clip-path="url(#${cid})">`);
  const fix=[];for(let k=0;k<N;k++)fix.push([X0+W*((k+0.5)/N)+(rt()-0.5)*40,Y0+40+rt()*60]);
  const worst=c.token%N;
  let bloom='';
  for(let k=0;k<N;k++){const f=fix[k];
   const reach=(k===worst?1.6:0.7+rt()*0.5)*RE*18;
   for(let q=0;q<26;q++){const t=q/26;
    const x=f[0]+(n(t*4+k,0.7)-0.5)*44*t;
    const y=f[1]+t*reach;
    bloom+=`<circle cx="${F(x)}" cy="${F(y)}" r="${F(10+t*26)}" fill="${verd}"/>`;}}
  // the lower edge holds water, so the bloom comes up from there too
  for(let q=0;q<24;q++)bloom+=`<circle cx="${F(X0+W*q/23)}" cy="${F(Y0+H-6+ (n(q,3)-0.5)*22)}" r="${F(20+n(q*0.7,9)*30)}" fill="${verd}"/>`;
  out.push(`<g filter="url(#${bid})" opacity="0.85">${bloom}</g>`);
  let sp='';for(let k=0;k<320;k++)sp+='M'+XY(X0+rt()*W,Y0+rt()*H)+'h2';
  out.push(`<path d="${sp}" stroke="${shade(bronze,0.4)}" stroke-width="1" opacity="0.25"/>`);
  out.push(`</g>`);
  for(let k=0;k<N;k++){const f=fix[k];
   out.push(`<circle cx="${F(f[0])}" cy="${F(f[1])}" r="11" fill="${shade(bronze,-0.4)}"/>`);
   out.push(`<circle cx="${F(f[0])}" cy="${F(f[1])}" r="7" fill="${shade(bronze,0.3)}"/>`);
   out.push(`<path d="M${XY(f[0]-5,f[1])}h10" stroke="${shade(bronze,-0.5)}" stroke-width="2.2"/>`);
   if(k===worst)out.push(`<circle cx="${F(f[0])}" cy="${F(f[1])}" r="15" fill="none" stroke="${c.accent}" stroke-width="1.6" opacity="0.9"/>`);}
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="none" stroke="${shade(bronze,-0.5)}" stroke-width="3"/>`);
  out.push(plate(0,432,512,80,c.bg,0.95));
  out.push(txt(30,450,'FIXING '+(worst+1)+' BLED WORST · KEPT SINCE '+(c.date||'THE DAY').toUpperCase(),{f:ink,s:9,ls:1.8,op:0.6}));
  out.push(foot(c,ink,478));
  return wrap(out.join(''),c.bg);}},

{id:'metal_rivet_plate',name:'Rivet Plate',fam:'METAL',tier:1,
 note:'two plates lapped and riveted in staggered rows, one rivet driven late and standing proud of the rest',
 params:[{k:'pitch',l:'Rivet pitch',t:'range',min:34,max:70,d:48},{k:'stamp',l:'Stamped serial',t:'toggle',d:true}],
 // varies: the serial, and which rivet stands proud
 render(p,c){const out=[];const rt=rng2(c,'rv');
  const day=daylight(hourOf(c));
  const ink=readable(c.bg,c.accent,c.ink);
  const PT=clamp(Math.round(p.pitch||48),34,70);
  const steel=mix(c.ink,c.bg,0.34);
  const sx=day.shadowDir*2.6,sy=2.6;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.2)}"/>`);
  out.push(`<rect x="20" y="52" width="472" height="184" fill="${shade(steel,0.12)}"/>`);
  out.push(`<rect x="20" y="220" width="472" height="176" fill="${shade(steel,-0.1)}"/>`);
  out.push(`<path d="M20 220h472" stroke="${shade(steel,-0.42)}" stroke-width="3"/>`);
  out.push(`<path d="M20 224h472" stroke="${shade(steel,0.34)}" stroke-width="1.6" opacity="0.6"/>`);
  // mill scale and the grain of the rolling
  let gr='';for(let k=0;k<160;k++){const y=52+rt()*344;gr+='M'+XY(20+rt()*400,y)+'h'+F(20+rt()*60);}
  out.push(`<path d="${gr}" stroke="${shade(steel,0.24)}" stroke-width="1" opacity="0.2"/>`);
  const rows=[188,252];
  const rivets=[];
  rows.forEach((y,ri)=>{for(let x=42+(ri?PT/2:0);x<480;x+=PT)rivets.push([x,y,ri]);});
  const proud=(c.token-1)%Math.max(1,rivets.length);
  rivets.forEach((q,idx)=>{
   const hot=idx===proud;
   const r=hot?13:11;
   out.push(`<circle cx="${F(q[0]+sx)}" cy="${F(q[1]+sy)}" r="${r}" fill="${shade(c.bg,-0.4)}" opacity="0.5"/>`);
   out.push(`<circle cx="${F(q[0])}" cy="${F(q[1])}" r="${r}" fill="${hot?c.accent:shade(steel,-0.16)}"/>`);
   out.push(`<circle cx="${F(q[0]-r*0.3)}" cy="${F(q[1]-r*0.3)}" r="${F(r*0.44)}" fill="${shade(hot?c.accent:steel,0.42)}" opacity="0.8"/>`);});
  if(p.stamp!==false){
   out.push(`<rect x="330" y="300" width="146" height="66" fill="none" stroke="${shade(steel,-0.4)}" stroke-width="1.4" opacity="0.7"/>`);
   out.push(sfFit('LOT '+pad3(c.token),403,314,124,6,shade(steel,-0.44),0.9,true));
   out.push(sfFit((c.place||'WORKS').toUpperCase().slice(0,10),403,342,124,4,shade(steel,-0.4),0.7,true));}
  out.push(plate(0,406,512,106,c.bg,0.95));
  out.push(txt(30,428,'RIVET '+(proud+1)+' STANDS PROUD · PITCH '+PT,{f:ink,s:9,ls:2,op:0.6}));
  out.push(foot(c,ink,462));
  return wrap(out.join(''),c.bg);}},

{id:'metal_engraving',name:'Engraving',fam:'METAL',tier:1,
 note:'a monogram cut into the plate with a graver, the shading built out of nothing but lines that get closer together',
 params:[{k:'hatch',l:'Hatch',t:'range',min:6,max:18,d:11},{k:'scroll',l:'Scrollwork',t:'toggle',d:true}],
 // varies: the letter is the holder's, the flourishes and the plate number are the token's
 render(p,c){const out=[];const rt=rng2(c,'en');
  const plateC=mix(c.ink,c.accent,0.55);
  const cut=shade(plateC,luma(plateC)>0.5?-0.6:0.6);
  const ink=readable(c.bg,c.accent,c.ink);
  const H=clamp(Math.round(p.hatch||11),6,18);
  const X0=48,Y0=44,W=416,HH=372;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.2)}"/>`);
  out.push(`<rect x="${X0-8}" y="${Y0-8}" width="${W+16}" height="${HH+16}" fill="${shade(plateC,-0.34)}"/>`);
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${HH}" fill="${plateC}"/>`);
  // the ground: lines that crowd together where the plate should read dark
  let hd='';for(let k=0;k<H*4;k++){const t=k/(H*4);
   const y=Y0+HH*t;
   const dens=0.35+0.65*Math.abs(Math.sin(t*Math.PI));
   hd+='M'+XY(X0,y)+'h'+F(W);
   if(dens>0.7)hd+='M'+XY(X0,y+2.2)+'h'+F(W);}
  out.push(`<path d="${hd}" stroke="${cut}" stroke-width="0.9" opacity="0.3" fill="none"/>`);
  const cx=256,cy=Y0+HH*0.44;
  if(p.scroll!==false){let sc='';
   for(let k=0;k<10;k++){const a=(k/10)*Math.PI*2+rt()*0.3;
    const r0=104+rt()*22,sp=1.5+rt()*1.6;
    let d='M'+XY(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0*0.9);
    for(let q=1;q<=22;q++){const t=q/22;
     const rr=r0*(1-0.62*t),aa=a+t*sp;
     d+='L'+XY(cx+Math.cos(aa)*rr+Math.cos(a)*44*t,cy+(Math.sin(aa)*rr)*0.9+Math.sin(a)*40*t);}
    sc+=d;}
   out.push(`<path d="${sc}" fill="none" stroke="${cut}" stroke-width="2.4" stroke-linecap="round" opacity="0.85"/>`);
   out.push(`<path d="${sc}" fill="none" stroke="${plateC}" stroke-width="0.8" opacity="0.5"/>`);}
  // the monogram: cut deep, and doubled with a lighter line so it stands up
  const L=initialOf(c);
  out.push(txt(cx+3,cy+40,L,{f:shade(plateC,-0.34),fam:'s',w:700,s:150,an:'middle'}));
  out.push(txt(cx,cy+36,L,{f:cut,fam:'s',w:700,s:150,an:'middle'}));
  out.push(`<ellipse cx="${cx}" cy="${F(cy)}" rx="150" ry="128" fill="none" stroke="${cut}" stroke-width="2.2" opacity="0.8"/>`);
  out.push(`<ellipse cx="${cx}" cy="${F(cy)}" rx="156" ry="134" fill="none" stroke="${cut}" stroke-width="1" opacity="0.5"/>`);
  out.push(txt(cx,Y0+HH-24,'PLATE '+pad3(c.token),{f:cut,s:11,ls:4,an:'middle',op:0.85}));
  out.push(plate(0,432,512,80,c.bg,0.95));
  out.push(txt(30,450,'CUT WITH THE GRAVER · '+H+' LINES TO THE FIELD',{f:ink,s:9,ls:2,op:0.6}));
  out.push(foot(c,ink,478));
  return wrap(out.join(''),c.bg);}},

{id:'metal_filigree',name:'Filigree',fam:'METAL',tier:1,
 note:'twisted wire coiled into scrolls and soldered into an open panel, with a granule dropped at every junction',
 params:[{k:'scrolls',l:'Scrolls',t:'range',min:6,max:18,d:12},{k:'grain',l:'Granulation',t:'toggle',d:true}],
 // varies: how the scrolls are set and which junction carries the odd granule
 render(p,c){const out=[];const re=rngE(c,'fg'),rt=rng2(c,'fg');
  const ink=readable(c.bg,c.accent,c.ink);
  const N=clamp(Math.round(p.scrolls||12),6,18);
  const wire=mix(c.accent,c.ink,0.24);
  const cx=256,cy=234,RR=178;
  out.push(`<rect width="512" height="512" fill="${shade(mix(c.bg,c.ink,0.24),-0.1)}"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${F(RR+18)}" fill="${shade(c.bg,luma(c.bg)>0.5?-0.12:0.05)}"/>`);
  const twisted=(d,w)=>`<path d="${d}" fill="none" stroke="${shade(wire,-0.3)}" stroke-width="${F(w)}" stroke-linecap="round"/>`
   +`<path d="${d}" fill="none" stroke="${shade(wire,0.44)}" stroke-width="${F(w*0.5)}" stroke-linecap="round" stroke-dasharray="${F(w*0.7)} ${F(w*0.7)}" opacity="0.9"/>`;
  const nodes=[];
  for(let k=0;k<N;k++){const a=(k/N)*Math.PI*2;
   const rr=RR*(0.4+0.42*((k%3)/2));
   const px=cx+Math.cos(a)*rr,py=cy+Math.sin(a)*rr;
   const turns=1.4+re()*1.4,sc=22+re()*20,dir=k%2?1:-1;
   let d='M'+XY(px,py);
   for(let q=1;q<=30;q++){const t=q/30;
    const aa=a+dir*t*turns*Math.PI*2;
    const r2=sc*(1-0.86*t);
    d+='L'+XY(px+Math.cos(aa)*r2,py+Math.sin(aa)*r2);}
   out.push(twisted(d,5));
   nodes.push([px,py]);}
  // the frame wires, one plain and one twisted
  out.push(twisted(`M${XY(cx+RR,cy)}A${RR} ${RR} 0 1 1 ${XY(cx-RR,cy)}A${RR} ${RR} 0 1 1 ${XY(cx+RR,cy)}`,7));
  out.push(twisted(`M${XY(cx+RR*0.42,cy)}A${F(RR*0.42)} ${F(RR*0.42)} 0 1 1 ${XY(cx-RR*0.42,cy)}A${F(RR*0.42)} ${F(RR*0.42)} 0 1 1 ${XY(cx+RR*0.42,cy)}`,5));
  if(p.grain!==false){const mineG=c.token%Math.max(1,nodes.length);
   nodes.forEach((q,idx)=>{
    out.push(`<circle cx="${F(q[0])}" cy="${F(q[1])}" r="${idx===mineG?6.4:4.4}" fill="${idx===mineG?c.accent:shade(wire,0.34)}"/>`);
    out.push(`<circle cx="${F(q[0]-1.4)}" cy="${F(q[1]-1.4)}" r="1.6" fill="${shade(wire,0.7)}" opacity="0.8"/>`);});}
  out.push(plate(0,436,512,76,c.bg,0.95));
  out.push(txt(30,454,N+' SCROLLS · GRANULE '+((c.token%N)+1)+' SET LAST',{f:ink,s:9,ls:2,op:0.6}));
  out.push(foot(c,ink,482));
  return wrap(out.join(''),c.bg);}},

{id:'metal_cast_flash',name:'Cast, Not Yet Cleaned',fam:'METAL',tier:1,
 note:'straight out of the mould with the parting line still on it, the sprue stub bright where it was cut and sand still in the corners',
 params:[{k:'flash',l:'Flash',t:'range',min:1,max:9,d:4},{k:'sand',l:'Sand texture',t:'toggle',d:true}],
 // varies: the shape of the flash, where the gate was, and the pattern number
 render(p,c){const out=[];const re=rngE(c,'cf'),rt=rng2(c,'cf');
  const ink=readable(c.bg,c.accent,c.ink);
  const FL=clamp(Number(p.flash)==null?4:Number(p.flash),1,9);
  const metal=shade(mix(c.ink,c.accent,0.36),-0.24);
  const cx=250,cy=232;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.22)}"/>`);
  // the piece: a seeded silhouette, the event's pattern
  const lob=4+(hashStr('cf'+c.seed)%4);
  let body='';
  for(let k=0;k<=54;k++){const a=(k/54)*Math.PI*2;
   const rr=132*(0.72+0.3*Math.sin(a*lob+re()*0+1.1)+0.12*Math.sin(a*2+0.4));
   body+=(k?'L':'M')+XY(cx+rr*Math.cos(a),cy+rr*Math.sin(a)*0.94);}
  body+='Z';
  const cid=uid(c,'cfc'),gid=uid(c,'cfg');
  out.push(`<defs><clipPath id="${cid}"><path d="${body}"/></clipPath>`
   +linGrad(gid,[[0,shade(metal,0.2)],[0.55,metal],[1,shade(metal,-0.36)]],0,0,0.7,1)+`</defs>`);
  // the register marks of the mould box, because the two halves had to line up
  for(const q of [[64,64],[436,64],[64,400],[436,400]]){
   out.push(`<path d="M${XY(q[0]-13,q[1])}h26M${XY(q[0],q[1]-13)}v26" stroke="${shade(metal,-0.2)}" stroke-width="1.4" opacity="0.45"/>`);}
  // the flash: a thin ragged fin standing proud all round the parting line
  let fin='';
  for(let k=0;k<=54;k++){const a=(k/54)*Math.PI*2;
   const rr=132*(0.72+0.3*Math.sin(a*lob+1.1)+0.12*Math.sin(a*2+0.4))+FL*(0.5+2.4*rt());
   fin+=(k?'L':'M')+XY(cx+rr*Math.cos(a),cy+rr*Math.sin(a)*0.94);}
  out.push(`<path d="${fin}Z" fill="${shade(metal,-0.62)}"/>`);
  out.push(`<path d="${fin}Z" fill="none" stroke="${shade(metal,0.3)}" stroke-width="0.9" opacity="0.6"/>`);
  out.push(`<path d="${body}" fill="url(#${gid})"/>`);
  out.push(`<g clip-path="url(#${cid})">`);
  if(p.sand!==false){let sd='';
   for(let k=0;k<520;k++)sd+='M'+XY(cx-140+rt()*280,cy-140+rt()*280)+'a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0';
   out.push(`<path d="${sd}" fill="${shade(metal,-0.44)}" opacity="0.5"/>`);}
  // the parting line, dead across the middle of the mould box, with the drag
  // half sitting a hair lower than the cope
  out.push(`<rect x="0" y="${F(cy)}" width="512" height="200" fill="${shade(metal,-0.16)}" opacity="0.5"/>`);
  out.push(`<path d="M0 ${F(cy)}h512" stroke="${shade(metal,0.6)}" stroke-width="3" opacity="0.9"/>`);
  out.push(`<path d="M0 ${F(cy+4)}h512" stroke="${shade(metal,-0.62)}" stroke-width="2" opacity="0.8"/>`);
  // a cored hole, which is the thing the sand was holding in place
  out.push(`<circle cx="${F(cx-52)}" cy="${F(cy-46)}" r="26" fill="${shade(metal,-0.6)}"/>`);
  out.push(`<circle cx="${F(cx-52)}" cy="${F(cy-46)}" r="26" fill="none" stroke="${shade(metal,0.44)}" stroke-width="2" opacity="0.7"/>`);
  out.push(`</g>`);
  // the sprue stub, cut off bright, and the gate scar beside it
  const ga=((c.token%12)/12)*Math.PI*2;
  const gx=cx+Math.cos(ga)*126,gy=cy+Math.sin(ga)*118;
  out.push(`<path d="M${XY(gx,gy)}L${XY(gx+Math.cos(ga)*44,gy+Math.sin(ga)*44)}" stroke="${shade(metal,-0.2)}" stroke-width="26" stroke-linecap="butt"/>`);
  out.push(`<circle cx="${F(gx+Math.cos(ga)*46)}" cy="${F(gy+Math.sin(ga)*46)}" r="13" fill="${c.accent}"/>`);
  // bolt lugs at the lobes, each with its cored hole, because a casting is a
  // part and not an ornament
  for(let k=0;k<lob;k++){const a=(k/lob)*Math.PI*2-0.6;
   const rr=132*(0.72+0.3*Math.sin(a*lob+1.1)+0.12*Math.sin(a*2+0.4));
   const bx2=cx+rr*0.82*Math.cos(a),by2=cy+rr*0.82*Math.sin(a)*0.94;
   out.push(`<circle cx="${F(bx2)}" cy="${F(by2)}" r="20" fill="${shade(metal,0.16)}"/>`);
   out.push(`<circle cx="${F(bx2)}" cy="${F(by2)}" r="9" fill="${shade(c.bg,-0.5)}"/>`);
   out.push(`<circle cx="${F(bx2)}" cy="${F(by2)}" r="9" fill="none" stroke="${shade(metal,0.5)}" stroke-width="1.6" opacity="0.8"/>`);}
  out.push(`<path d="${body}" fill="none" stroke="${shade(metal,-0.62)}" stroke-width="2.4"/>`);
  // the pattern number, raised on the piece because it was cut into the mould
  out.push(sfFit('NO '+pad3(c.token),cx+52,cy+66,110,5.4,shade(metal,0.5),0.95,true));
  out.push(plate(0,432,512,80,c.bg,0.95));
  out.push(txt(30,450,'GATE AT '+I(ga*180/Math.PI)+' DEGREES · FLASH NOT YET FETTLED',{f:ink,s:9,ls:1.8,op:0.6}));
  out.push(foot(c,ink,478));
  return wrap(out.join(''),c.bg);}},

{id:'metal_solder_seam',name:'Solder Seam',fam:'METAL',tier:1,
 note:'two sheets run together with silver solder, and the temper colours left in the metal say exactly how hot it got and how far out',
 params:[{k:'heat',l:'Heat spread',t:'range',min:20,max:90,d:52},{k:'flux',l:'Flux residue',t:'toggle',d:true}],
 // varies: how the seam wandered, where the solder pooled and how far the colour ran
 render(p,c){const out=[];const rt=rng2(c,'ss');const n=nz(c,'ss');
  const ink=readable(c.bg,c.accent,c.ink);
  const HT=clamp(Math.round(p.heat||52),20,90);
  const steel=mix(c.ink,c.bg,0.3);
  // temper colours: straw, then bronze, then purple, then blue, all built out
  // of the creator's two inks so the run stays in the palette
  const t1=shade(mix(c.accent,steel,0.24),0.3),t2=mix(c.accent,c.ink,0.35),
        t3=shade(mix(c.ink,c.accent,0.4),-0.15),t4=shade(c.ink,-0.5);
  const mid=uid(c,'ssm'),gid=uid(c,'ssg');
  // the seam itself, wandering the way a hand held torch wanders
  let seam='';
  const pts=[];
  for(let k=0;k<=28;k++){const x=-10+k*(532/28);
   const y=246+(n(k*0.3,4)-0.5)*54;
   pts.push([x,y]);seam+=(k?'L':'M')+XY(x,y);}
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.2)}"/>`);
  out.push(`<rect x="0" y="40" width="512" height="380" fill="${steel}"/>`);
  out.push(`<defs><mask id="${mid}"><rect x="0" y="40" width="512" height="380" fill="#ffffff"/></mask>`
   +linGrad(gid,[[0,steel],[0.16,t1],[0.36,t2],[0.56,t3],[0.78,t4],[1,steel]],0,0,0,1)+`</defs>`);
  // the heat colour band, drawn as a fat stroke along the seam
  out.push(`<g mask="url(#${mid})">`);
  const tcols=[t4,t3,t2,t1,shade(t1,0.3),shade(t1,0.55)];
  for(let k=6;k>=1;k--){const w=HT*2.4*(k/6);
   out.push(`<path d="${seam}" fill="none" stroke="${tcols[6-k]}" stroke-width="${F(w)}" opacity="0.95"/>`);}
  out.push(`</g>`);
  // the fillet: solder run into the joint and pooled where the heat lingered
  out.push(`<path d="${seam}" fill="none" stroke="${shade(steel,-0.45)}" stroke-width="9"/>`);
  out.push(`<path d="${seam}" fill="none" stroke="${shade(c.accent,0.28)}" stroke-width="5"/>`);
  const pool=pts[2+(c.token%(pts.length-4))];
  out.push(`<ellipse cx="${F(pool[0])}" cy="${F(pool[1])}" rx="26" ry="11" fill="${shade(c.accent,0.34)}"/>`);
  out.push(`<ellipse cx="${F(pool[0]-6)}" cy="${F(pool[1]-3)}" rx="10" ry="4" fill="${shade(c.accent,0.6)}" opacity="0.8"/>`);
  if(p.flux!==false){let fx='';
   for(let k=0;k<140;k++){const i=(rt()*(pts.length-1))|0;
    fx+='M'+XY(pts[i][0]+(rt()-0.5)*70,pts[i][1]+(rt()-0.5)*HT*1.3)+'a2 2 0 1 0 4 0a2 2 0 1 0 -4 0';}
   out.push(`<path d="${fx}" fill="${shade(steel,0.5)}" opacity="0.28"/>`);}
  out.push(`<path d="M0 40h512M0 420h512" stroke="${shade(steel,-0.5)}" stroke-width="3"/>`);
  out.push(plate(0,432,512,80,c.bg,0.95));
  out.push(txt(30,450,'RUN AT '+hhmm(c)+' · COLOUR OUT TO '+HT+' EITHER SIDE',{f:ink,s:9,ls:1.8,op:0.6}));
  out.push(foot(c,ink,478));
  return wrap(out.join(''),c.bg);}},

// ==================================================================== PAPER
{id:'paper_marbled',name:'Marbled Sheet',fam:'PAPER',tier:1,
 note:'drops floated on the size, each one pushing the last aside, then raked one way and combed the other',
 params:[{k:'drops',l:'Drops',t:'range',min:20,max:44,d:34},{k:'comb',l:'Comb teeth',t:'range',min:0,max:16,d:9}],
 // varies: where the drops went in, which order, and where the comb was drawn through
 render(p,c){const out=[];const re=rngE(c,'mb'),rt=rng2(c,'mb');
  const ink=readable(c.bg,c.accent,c.ink);
  const D=clamp(Math.round(p.drops||34),20,44);
  const TE=clamp(Math.round(p.comb==null?9:p.comb),0,16);
  const cols=[];for(let k=0;k<5;k++)cols.push(mix(k%2?c.accent:c.ink,k%3?c.bg:c.accent,0.08+0.26*re()));
  const size=shade(mix(c.bg,c.accent,0.18),luma(c.bg)>0.5?-0.04:0.12);
  // The expansion is area preserving, so the drops only close up into a stone
  // pattern once their combined area is more than the sheet. Undershoot that
  // and the size shows through in gaps.
  const drops=[];
  for(let k=0;k<D;k++)drops.push({x:10+rt()*492,y:6+rt()*444,r:34+rt()*26,f:cols[k%cols.length]});
  // A drop pushes every earlier drop outward: a point at distance d from the
  // new centre moves to sqrt(d*d + r*r). That one line is all of marbling.
  const expand=(x,y,dr)=>{const dx=x-dr.x,dy=y-dr.y;const d=Math.hypot(dx,dy)||0.001;
   const k=Math.sqrt(1+(dr.r*dr.r)/(d*d));
   return [dr.x+dx*k,dr.y+dy*k];};
  // then the rake, then the comb across it, which is how non pareil is made
  const rake=(x,y)=>{let yy=y;
   for(let k=0;k<7;k++){const rx=30+k*72+((c.token%7)*10);
    yy+=(k%2?1:-1)*78/(1+Math.pow((x-rx)/30,2));}
   let xx=x;
   if(TE>0)for(let k=0;k<TE;k++){const ry=20+k*(420/TE);
    xx+=(k%2?1:-1)*30/(1+Math.pow((yy-ry)/18,2));}
   return [xx,yy];};
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.14)}"/>`);
  out.push(`<rect x="22" y="22" width="468" height="412" fill="${size}"/>`);
  const cid=uid(c,'mbc');
  out.push(`<defs><clipPath id="${cid}"><rect x="22" y="22" width="468" height="412"/></clipPath></defs>`);
  out.push(`<g clip-path="url(#${cid})">`);
  for(let k=0;k<D;k++){const dr=drops[k];
   let d='';
   for(let q=0;q<=62;q++){const a=(q/62)*Math.PI*2;
    let x=dr.x+dr.r*Math.cos(a),y=dr.y+dr.r*Math.sin(a);
    for(let m=k+1;m<D;m++){const e=expand(x,y,drops[m]);x=e[0];y=e[1];}
    const g=rake(x,y);
    d+=(q?'L':'M')+XY(g[0],g[1]);}
   out.push(`<path d="${d}Z" fill="${dr.f}"/>`);}
  out.push(`</g>`);
  out.push(`<rect x="22" y="22" width="468" height="412" fill="none" stroke="${shade(c.bg,-0.3)}" stroke-width="2" opacity="0.6"/>`);
  out.push(plate(0,442,512,70,c.bg,0.95));
  out.push(txt(30,460,D+' DROPS · '+(TE?TE+' TOOTH COMB':'RAKED ONLY'),{f:ink,s:9,ls:2.2,op:0.6}));
  out.push(foot(c,ink,488));
  return wrap(out.join(''),c.bg);}},

{id:'paper_deckle',name:'Deckle Edge',fam:'PAPER',tier:1,
 note:'one sheet lifted off the mould, feathered on all four edges where the pulp ran under the frame, with the laid and chain lines still in it',
 params:[{k:'rough',l:'Deckle',t:'range',min:3,max:14,d:8},{k:'chain',l:'Chain lines',t:'range',min:3,max:8,d:5}],
 // varies: the exact edge, the cockle in the sheet, and the number in the post
 render(p,c){const out=[];const rt=rng2(c,'dk');
  const RO=clamp(Math.round(p.rough||8),3,14);
  const CH=clamp(Math.round(p.chain||5),3,8);
  const sheet=shade(mix(c.bg,c.accent,0.3),luma(c.bg)>0.5?-0.03:0.42);
  const ink=readable(sheet,c.ink,shade(c.ink,-0.5));
  const x0=52,y0=44,x1=460,y1=414;
  let d='M'+XY(x0,y0);
  d+=ragged(x0,y0,x1,y0,rt,RO,16);
  d+=ragged(x1,y0,x1,y1,rt,RO,15);
  d+=ragged(x1,y1,x0,y1,rt,RO,16);
  d+=ragged(x0,y1,x0,y0,rt,RO,15);
  d+='Z';
  const cid=uid(c,'dkc');
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.16)}"/>`);
  out.push(`<defs><clipPath id="${cid}"><path d="${d}"/></clipPath></defs>`);
  out.push(`<path d="${d}" fill="${shade(c.bg,-0.35)}" opacity="0.45" transform="translate(5 7)"/>`);
  out.push(`<path d="${d}" fill="${sheet}"/>`);
  out.push(`<g clip-path="url(#${cid})">`);
  // laid lines from the wires of the mould, chain lines from the ribs beneath
  let ld='';for(let y=y0-6;y<y1+6;y+=3.4)ld+='M'+XY(x0-8,y)+'h'+F(x1-x0+16);
  out.push(`<path d="${ld}" stroke="${shade(sheet,-0.09)}" stroke-width="1.1" opacity="0.65"/>`);
  let cd='';for(let k=0;k<CH;k++){const x=x0+(k+0.5)*((x1-x0)/CH);
   cd+='M'+XY(x,y0-8)+'v'+F(y1-y0+16);}
  out.push(`<path d="${cd}" stroke="${shade(sheet,-0.17)}" stroke-width="2.6" opacity="0.55"/>`);
  // the cockle, where the sheet dried unevenly
  for(let k=0;k<7;k++)out.push(`<ellipse cx="${F(x0+rt()*(x1-x0))}" cy="${F(y0+rt()*(y1-y0))}" rx="${F(30+rt()*70)}" ry="${F(16+rt()*40)}" fill="${shade(sheet,-0.06)}" opacity="0.5"/>`);
  out.push(`</g>`);
  out.push(`<path d="${d}" fill="none" stroke="${shade(sheet,-0.2)}" stroke-width="1.2" opacity="0.7"/>`);
  out.push(sfFit((c.name||'MEMORY').toUpperCase(),256,300,340,8,ink,0.85,true));
  const sub=[c.place,c.date].filter(Boolean).join('  ').toUpperCase();
  if(sub)out.push(sfFit(sub,256,352,340,5,ink,0.6,true));
  out.push(txt(256,470,'SHEET '+pad3(c.token)+' OF THE POST',{f:readable(c.bg,c.accent,c.ink),s:10,ls:3,an:'middle',op:0.7}));
  return wrap(out.join(''),c.bg);}},

{id:'paper_signature',name:'Signature',fam:'PAPER',tier:1,
 note:'a gathering sewn through the fold onto tapes, kettle stitch at head and tail, and the signature mark that says which one this is',
 params:[{k:'stations',l:'Sewing stations',t:'range',min:3,max:7,d:5},{k:'tapes',l:'Tapes',t:'toggle',d:true}],
 // varies: the collector's signature letter and where the thread crosses over
 render(p,c){const out=[];const rt=rng2(c,'sg');
  const ink=readable(c.bg,c.accent,c.ink);
  const ST=clamp(Math.round(p.stations||5),3,7);
  const paper=shade(mix(c.bg,c.accent,0.28),luma(c.bg)>0.5?-0.04:0.4);
  const X0=110,W=292,Y0=48,H=328;
  const SIGS=6;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.18)}"/>`);
  // the gatherings seen end on, each a folded nest of sheets
  for(let s=0;s<SIGS;s++){const x=X0+s*(W/SIGS);
   out.push(`<path d="M${XY(x+10,Y0)}C${XY(x-6,Y0+H*0.3)} ${XY(x-6,Y0+H*0.7)} ${XY(x+10,Y0+H)}L${XY(x+W/SIGS-4,Y0+H)}L${XY(x+W/SIGS-4,Y0)}Z" fill="${s%2?shade(paper,-0.06):paper}"/>`);
   for(let k=1;k<4;k++)out.push(`<path d="M${XY(x+10+k*2.4,Y0+4)}C${XY(x-6+k*2.4,Y0+H*0.3)} ${XY(x-6+k*2.4,Y0+H*0.7)} ${XY(x+10+k*2.4,Y0+H-4)}" fill="none" stroke="${shade(paper,-0.16)}" stroke-width="0.9" opacity="0.7"/>`);}
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="none" stroke="${shade(paper,-0.24)}" stroke-width="1.2" opacity="0.5"/>`);
  const sy=[];for(let k=0;k<ST;k++)sy.push(Y0+34+k*((H-68)/(ST-1||1)));
  if(p.tapes!==false)for(let k=1;k<ST-1;k++)
   out.push(`<rect x="${X0-16}" y="${F(sy[k]-9)}" width="${W+32}" height="18" fill="${mix(c.ink,c.bg,0.5)}" opacity="0.85"/>`);
  // the thread: in at one station, along inside the fold, out at the next,
  // and a kettle stitch tying each gathering to the one before it
  for(let s=0;s<SIGS;s++){const x=X0+s*(W/SIGS)+6;
   let d='M'+XY(x,sy[0]);
   for(let k=0;k<ST;k++){d+='L'+XY(x,sy[k]);
    if(k<ST-1)d+='L'+XY(x+(k%2?9:-4),sy[k]+ (sy[1]-sy[0])*0.5)+'L'+XY(x,sy[k+1]);}
   out.push(`<path d="${d}" fill="none" stroke="${s===(c.token-1)%SIGS?c.accent:mix(c.accent,c.ink,0.4)}" stroke-width="${s===(c.token-1)%SIGS?3.4:2.2}" stroke-linecap="round"/>`);
   for(const y of sy)out.push(`<circle cx="${F(x)}" cy="${F(y)}" r="2.6" fill="${shade(c.ink,-0.3)}"/>`);
   if(s>0)out.push(`<path d="M${XY(x-W/SIGS+6,sy[0])}L${XY(x,sy[0])}M${XY(x-W/SIGS+6,sy[ST-1])}L${XY(x,sy[ST-1])}" stroke="${mix(c.accent,c.ink,0.4)}" stroke-width="2" stroke-linecap="round"/>`);}
  // the signature mark at the foot, which is how a binder keeps the order
  const mine=(c.token-1)%SIGS;
  const letter=String.fromCharCode(65+mine);
  out.push(sfFit('SIG '+letter,X0+mine*(W/SIGS)+W/SIGS/2,Y0+H+14,W/SIGS+18,4.4,c.accent,1,true));
  out.push(plate(0,424,512,88,c.bg,0.95));
  out.push(txt(30,442,ST+' STATIONS · GATHERING '+letter+' OF '+String.fromCharCode(64+SIGS),{f:ink,s:9,ls:2,op:0.6}));
  out.push(foot(c,ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'paper_crease',name:'Crease Pattern',fam:'PAPER',tier:1,
 note:'a Miura fold written out in the proper notation, mountains dot and dash, valleys dashed, and one vertex is the collector’s',
 params:[{k:'cols',l:'Columns',t:'range',min:5,max:12,d:8},{k:'rows',l:'Rows',t:'range',min:4,max:10,d:7}],
 // varies: the skew of the parallelograms and which vertex is ringed
 render(p,c){const out=[];
  const sheet=shade(mix(c.bg,c.accent,0.24),luma(c.bg)>0.5?-0.04:0.38);
  const ink=readable(sheet,c.ink,shade(c.ink,-0.5));
  const CO=clamp(Math.round(p.cols||8),5,12);
  const RO=clamp(Math.round(p.rows||7),4,10);
  const X0=46,Y0=44,W=420,H=364;
  const a=W/CO,b=H/RO;
  const skew=b*(0.16+0.3*((c.token%7)/7));
  const P=(i,j)=>[X0+i*a,Y0+j*b+((i%2)?skew:0)];
  const mnt=[],val=[];
  // the zigzag folds, alternating mountain and valley by row
  for(let j=0;j<=RO;j++){let d='';
   for(let i=0;i<=CO;i++){const q=P(i,j);d+=(i?'L':'M')+XY(q[0],q[1]);}
   (j%2?mnt:val).push(d);}
  // the uprights, alternating by column, and stepping at every zigzag
  for(let i=0;i<=CO;i++){let d='';
   for(let j=0;j<=RO;j++){const q=P(i,j);d+=(j?'L':'M')+XY(q[0],q[1]);}
   (i%2?val:mnt).push(d);}
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.16)}"/>`);
  out.push(`<rect x="${X0-14}" y="${Y0-14}" width="${W+28}" height="${H+28}" fill="${sheet}"/>`);
  out.push(`<path d="${mnt.join('')}" fill="none" stroke="${ink}" stroke-width="1.8" stroke-dasharray="12 4 2 4" opacity="0.9"/>`);
  out.push(`<path d="${val.join('')}" fill="none" stroke="${c.accent}" stroke-width="1.8" stroke-dasharray="7 5" opacity="0.9"/>`);
  const vi=c.token%(CO+1),vj=(c.token*3)%(RO+1);
  const v=P(vi,vj);
  out.push(`<circle cx="${F(v[0])}" cy="${F(v[1])}" r="9" fill="none" stroke="${c.accent}" stroke-width="2.4"/>`);
  out.push(`<circle cx="${F(v[0])}" cy="${F(v[1])}" r="2.6" fill="${c.accent}"/>`);
  // the key, because the notation is the point
  const ky=Y0+H+34;
  out.push(`<path d="M${XY(X0,ky)}h34" stroke="${ink}" stroke-width="1.8" stroke-dasharray="12 4 2 4"/>`);
  out.push(txt(X0+42,ky+4,'MOUNTAIN',{f:readable(c.bg,c.accent,c.ink),s:9,ls:2,op:0.7}));
  out.push(`<path d="M${XY(X0+150,ky)}h34" stroke="${c.accent}" stroke-width="1.8" stroke-dasharray="7 5"/>`);
  out.push(txt(X0+192,ky+4,'VALLEY',{f:readable(c.bg,c.accent,c.ink),s:9,ls:2,op:0.7}));
  out.push(txt(482,ky+4,'VERTEX '+(vi+1)+':'+(vj+1),{f:c.accent,s:9,ls:2,an:'end',w:700}));
  out.push(foot(c,readable(c.bg,c.accent,c.ink),482));
  return wrap(out.join(''),c.bg);}},

{id:'paper_paste',name:'Paste Paper',fam:'PAPER',tier:1,
 note:'coloured paste brushed on wet and combed through in a few passes, with the tooth of the comb counted in the marks',
 params:[{k:'passes',l:'Passes',t:'range',min:2,max:5,d:3},{k:'teeth',l:'Comb teeth',t:'range',min:6,max:20,d:12}],
 // varies: the angle of each pass and which one went over the others
 render(p,c){const out=[];const re=rngE(c,'pp'),rt=rng2(c,'pp');
  const PA=clamp(Math.round(p.passes||3),2,5);
  const TE=clamp(Math.round(p.teeth||12),6,20);
  const sheet=shade(mix(c.bg,c.accent,0.3),luma(c.bg)>0.5?-0.03:0.42);
  const paste=mix(c.ink,c.accent,0.34);
  const ink=readable(c.bg,c.accent,c.ink);
  const X0=34,Y0=34,W=444,H=386;
  const cid=uid(c,'ppc');
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.16)}"/>`);
  out.push(`<defs><clipPath id="${cid}"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}"/></clipPath></defs>`);
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="${sheet}"/>`);
  out.push(`<g clip-path="url(#${cid})">`);
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="${paste}"/>`);
  // the brush, laid off in one direction before the comb goes near it
  let br='';for(let y=Y0;y<Y0+H;y+=5)br+='M'+XY(X0,y+(rt()-0.5)*3)+'h'+F(W);
  out.push(`<path d="${br}" stroke="${shade(paste,0.12)}" stroke-width="2" opacity="0.3"/>`);
  // each pass: a comb dragged through in an arc, taking the paste off in
  // parallel grooves and letting the sheet show through
  // Each pass goes across the last at a different angle. That crossing is
  // what tells paste paper apart from anything floated on size: the comb was
  // dragged over a sheet that was already combed.
  for(let k=0;k<PA;k++){const ang=(k*180/PA)+re()*26-13;
   const amp=70+re()*90,ph=re()*Math.PI*2;
   const gap=(H*1.5)/TE;
   let g='';
   for(let t=0;t<TE;t++){const base=Y0+H/2-(H*0.75)+t*gap+gap*0.5;
    for(let q=0;q<=40;q++){const x=X0-100+(W+200)*q/40;
     const y=base+Math.sin(x/amp+ph)*14;
     g+=(q?'L':'M')+XY(x,y);}}
   out.push(`<g transform="rotate(${F(ang)} ${F(X0+W/2)} ${F(Y0+H/2)})"><path d="${g}" fill="none" stroke="${k===(c.token%PA)?sheet:shade(sheet,-0.1)}" stroke-width="${F(gap*0.3)}" opacity="${k===(c.token%PA)?0.95:0.55}"/></g>`);}
  // a finger drawn through at the end, which every sheet of paste paper has
  const fx=X0+((c.token*53)%100)/100*W;
  out.push(`<path d="M${XY(fx,Y0)}C${XY(fx+50,Y0+H*0.34)} ${XY(fx-50,Y0+H*0.7)} ${XY(fx+16,Y0+H)}" fill="none" stroke="${sheet}" stroke-width="9" stroke-linecap="round" opacity="0.85"/>`);
  out.push(`</g>`);
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="none" stroke="${shade(c.bg,-0.3)}" stroke-width="2" opacity="0.6"/>`);
  out.push(plate(0,430,512,82,c.bg,0.95));
  out.push(txt(30,448,PA+' PASSES · '+TE+' TOOTH COMB',{f:ink,s:9,ls:2.4,op:0.6}));
  out.push(foot(c,ink,478));
  return wrap(out.join(''),c.bg);}},

{id:'paper_watermark',name:'Watermark',fam:'PAPER',tier:1,
 note:'the sheet held up to the light, so the wire mark and the countermark show as the places where the paper is thinner',
 params:[{k:'chain',l:'Chain lines',t:'range',min:4,max:9,d:6},{k:'counter',l:'Countermark',t:'toggle',d:true}],
 // varies: which of the pair of moulds made this sheet, and the small wire distortion in it
 render(p,c){const out=[];const rt=rng2(c,'wm');
  const CH=clamp(Math.round(p.chain||6),4,9);
  const day=daylight(hourOf(c));
  // Backlit paper: the sheet is a mid tone and the wire mark is the light
  // coming through where the paper is thinner, so it has to be clearly lighter.
  const sheet=mix(c.accent,c.ink,0.4);
  const thin=shade(mix(c.accent,c.bg,0.06),0.5);
  const ink=readable(sheet,c.ink,shade(c.ink,-0.5));
  const X0=64,Y0=40,W=384,H=396;
  const cid=uid(c,'wmc'),gid=uid(c,'wmg');
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.24)}"/>`);
  out.push(`<defs><clipPath id="${cid}"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}"/></clipPath>`
   +radGrad(gid,[[0,shade(sheet,0.22)],[1,shade(sheet,-0.14)]],0.5,0.42,0.72)+`</defs>`);
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="url(#${gid})"/>`);
  out.push(`<g clip-path="url(#${cid})">`);
  let ld='';for(let y=Y0;y<Y0+H;y+=3.2)ld+='M'+XY(X0,y)+'h'+F(W);
  out.push(`<path d="${ld}" stroke="${thin}" stroke-width="1" opacity="0.4"/>`);
  const mould=(c.token%2)?'A':'B';
  let cd='';for(let k=0;k<CH;k++){const x=X0+(k+0.5)*(W/CH)+(mould==='A'?0:4);
   cd+='M'+XY(x,Y0)+'v'+F(H);}
  out.push(`<path d="${cd}" stroke="${thin}" stroke-width="3" opacity="0.55"/>`);
  // the mark itself: a wire figure sewn to the mould, so the paper is thinner
  // where the wire was and the light comes through it
  const mx=X0+W/2,my=Y0+H*0.36,R=88;
  const wob=((c.token%9)-4)*0.7;
  let wm='';
  for(let k=0;k<=60;k++){const a=(k/60)*Math.PI*2;
   const rr=R*(0.62+0.3*Math.abs(Math.sin(a*3))) + wob*Math.sin(a*5);
   wm+=(k?'L':'M')+XY(mx+rr*Math.cos(a),my+rr*Math.sin(a)*0.9);}
  wm+='Z';
  out.push(`<path d="${wm}" fill="none" stroke="${thin}" stroke-width="4" opacity="0.95"/>`);
  out.push(`<circle cx="${F(mx)}" cy="${F(my)}" r="${F(R*0.3)}" fill="none" stroke="${thin}" stroke-width="4" opacity="0.95"/>`);
  out.push(`<path d="M${XY(mx,my-R*0.94)}V${F(my+R*0.94)}M${XY(mx-R*0.86,my)}H${F(mx+R*0.86)}" stroke="${thin}" stroke-width="3" opacity="0.75"/>`);
  if(p.counter!==false){
   out.push(sfFit(initialOf(c)+' '+mould,mx,Y0+H*0.72,150,10,thin,0.9,true));}
  out.push(`</g>`);
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="none" stroke="${shade(sheet,-0.3)}" stroke-width="1.4" opacity="0.6"/>`);
  out.push(txt(64,466,'MOULD '+mould+' OF THE PAIR · SHEET '+pad3(c.token),{f:readable(c.bg,c.accent,c.ink),s:9,ls:2,op:0.65}));
  out.push(txt(448,466,(c.name||'MEMORY').toUpperCase().slice(0,18),{f:readable(c.bg,c.accent,c.ink),s:9,ls:2,an:'end',op:0.75}));
  return wrap(out.join(''),c.bg);}},

{id:'paper_pressed_flower',name:'Pressed Flower',fam:'PAPER',tier:1,
 note:'one specimen flattened under weight and mounted with paper corners, with the label written up in the hand of whoever pressed it',
 params:[{k:'leaves',l:'Leaves',t:'range',min:3,max:10,d:6},{k:'corners',l:'Paper corners',t:'toggle',d:true}],
 // varies: the specimen's form, which leaf went brown, and the accession number
 render(p,c){const out=[];const re=rngE(c,'pf'),rt=rng2(c,'pf');
  const LV=clamp(Math.round(p.leaves||6),3,10);
  const sheet=shade(mix(c.bg,c.accent,0.3),luma(c.bg)>0.5?-0.04:0.44);
  const ink=readable(sheet,c.ink,shade(c.ink,-0.5));
  const green=mix(c.ink,c.accent,0.28);
  const X0=40,Y0=34,W=432,H=444;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.18)}"/>`);
  out.push(`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="${sheet}"/>`);
  let fx='';for(let k=0;k<300;k++)fx+='M'+XY(X0+rt()*W,Y0+rt()*H)+'h1.6';
  out.push(`<path d="${fx}" stroke="${shade(sheet,-0.14)}" stroke-width="1" opacity="0.3"/>`);
  // the stem: pressed flat, so it bends in the plane and nowhere else
  const bx=210,by=Y0+H-96;
  let stem='M'+XY(bx,by);
  const nodes=[];
  for(let k=1;k<=LV+2;k++){const t=k/(LV+2);
   const x=bx+Math.sin(t*2.4+re())*40*t,y=by-t*286;
   stem+='L'+XY(x,y);nodes.push([x,y,t]);}
  out.push(`<path d="${stem}" fill="none" stroke="${green}" stroke-width="4.4" stroke-linecap="round"/>`);
  const brown=c.token%LV;
  for(let k=0;k<LV;k++){const nd=nodes[k];
   const side=k%2?1:-1;
   const L=34+re()*40,wdt=0.42+re()*0.3;
   const ax=nd[0]+side*L,ay=nd[1]-L*0.34;
   const col=k===brown?mix(c.accent,shade(c.ink,0.3),0.5):shade(green,0.06+0.16*re());
   out.push(`<path d="M${XY(nd[0],nd[1])}Q${XY(nd[0]+side*L*0.5,nd[1]-L*wdt)} ${XY(ax,ay)}Q${XY(nd[0]+side*L*0.5,nd[1]+L*wdt*0.5)} ${XY(nd[0],nd[1])}Z" fill="${col}" opacity="0.94"/>`);
   out.push(`<path d="M${XY(nd[0],nd[1])}L${XY(ax,ay)}" stroke="${shade(col,-0.3)}" stroke-width="1" opacity="0.7"/>`);}
  // the head, opened flat by the press
  const hd=nodes[nodes.length-1];
  const petals=5+(hashStr('pf'+c.seed)%4);
  for(let k=0;k<petals;k++){const a=(k/petals)*Math.PI*2+0.3;
   out.push(`<ellipse cx="${F(hd[0]+Math.cos(a)*24)}" cy="${F(hd[1]+Math.sin(a)*24)}" rx="19" ry="12" fill="${mix(c.accent,sheet,0.2)}" opacity="0.92" transform="rotate(${I(a*180/Math.PI)} ${F(hd[0]+Math.cos(a)*24)} ${F(hd[1]+Math.sin(a)*24)})"/>`);}
  out.push(`<circle cx="${F(hd[0])}" cy="${F(hd[1])}" r="13" fill="${shade(c.accent,-0.3)}"/>`);
  if(p.corners!==false){const cn=[[bx-84,by-306],[bx+92,by-306],[bx-84,by+16],[bx+92,by+16]];
   cn.forEach((q,i)=>{const sx=i%2?-1:1,sy=i<2?1:-1;
    out.push(`<path d="M${XY(q[0],q[1])}l${F(30*sx)} 0l0 ${F(30*sy)}Z" fill="${shade(sheet,-0.2)}" opacity="0.85"/>`);});}
  // the label, pasted down bottom right the way a herbarium sheet carries it
  const lx=278,ly=Y0+H-118,lw=182;
  out.push(`<rect x="${lx}" y="${ly}" width="${lw}" height="104" fill="${shade(sheet,0.14)}" stroke="${shade(sheet,-0.24)}" stroke-width="1"/>`);
  out.push(`<path d="M${XY(lx+10,ly+40)}h${lw-20}" stroke="${shade(sheet,-0.2)}" stroke-width="0.8" opacity="0.7"/>`);
  out.push(sfFit((c.name||'MEMORY').toUpperCase(),lx+lw/2,ly+9,lw-22,4.4,ink,0.95,true));
  const loc=[c.place,c.date].filter(Boolean).join('  ').toUpperCase()||'NO LOCALITY';
  out.push(sfFit(loc,lx+lw/2,ly+48,lw-22,3.4,ink,0.75,true));
  out.push(sfFit('ACC '+pad3(c.token),lx+lw/2,ly+76,lw-22,3.4,c.accent,1,true));
  return wrap(out.join(''),c.bg);}},

// PACK8_END
];
