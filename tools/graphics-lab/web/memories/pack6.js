// MEMORIES renderer engine, expansion pack 6: SYSTEMS, MOTION AND INTERACTION.
//
// Fifty directions built out of rules rather than drawings. A flow field, a
// reaction band, a colony, a pendulum caught mid swing. Same rule every time,
// different initial conditions per token, so the set reads as one family and
// no two members are the same object.
//
// THREE HOUSE LAWS THIS PACK LEANS ON HARDEST
//   1. Determinism. Every random number comes from c.rng or from a seed built
//      out of c.seed and c.token. Nothing here reads a clock. SMIL loops the
//      same way forever, so motion is allowed; a composition seeded off the
//      wall clock would not be.
//   2. Budget. Particle systems explode. Every loop below is capped and every
//      coordinate is rounded, because a field of 300 chosen strokes reads
//      better and ships smaller than 20000 dots.
//   3. Interaction is decoration. Inside an <img> a memory is a still, which
//      is the canonical form. Hover states sit on top of a piece that was
//      already finished before a pointer existed.
import {txt, wrap, fit, pad3, ri, pick, clamp, RNG, hashStr, esc, identicon, barcode, perfRow} from './core.js';
import {mix as _mix, shade as _shade, luma as _luma, readable as _readable, hourOf, daylight, hhmm, geoOf, coordLabel, noise2d, contours, linGrad, radGrad, uid, hoverable, box3d} from './helpers2.js';

// ------------------------------------------------------------ local tools
/// A creator can hand us '#fff' as easily as '#ffffff'. Normalise once here so
/// the colour helpers never see a length they cannot parse, which is how a
/// palette turns into NaN halfway down a gradient.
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
const XY = (x, y) => F(x) + ' ' + F(y);
const XYi = (x, y) => I(x) + ' ' + I(y);

/// A private stream of randomness for one direction, so two systems inside the
/// same render cannot pull each other out of alignment.
const rng2 = (c, t) => RNG(hashStr(String(c.seed) + ':' + String(c.token) + ':' + t));
/// A private smooth field, same idea.
const nz = (c, t) => noise2d(hashStr(String(c.seed) + ':' + String(c.token) + ':' + t));

/// Twenty bytes out of the wallet, zero padded. Initial conditions with a
/// provenance: the holder is literally in the physics.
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

/// The credit line. Handles an empty name, an empty date and an empty place.
function foot(c, ink, y) {
  const yy = y == null ? 470 : y;
  const nm = (c.name || 'MEMORY').toUpperCase();
  const sub = [c.date, c.place].filter(Boolean).join('  ·  ').toUpperCase();
  return txt(30, yy, nm, {f: ink, fam: 'a', w: 700, s: fit(nm, 300, 0.62, 21)})
    + (sub ? txt(30, yy + 18, sub, {f: ink, s: 9, ls: 2.4, op: 0.6}) : '')
    + txt(482, yy + 1, 'NO ' + pad3(c.token), {f: c.accent, s: 12, an: 'end', w: 700});
}
const plate = (x, y, w, h, fill, op) =>
  `<rect x="${I(x)}" y="${I(y)}" width="${I(w)}" height="${I(h)}" fill="${fill}" opacity="${op == null ? 0.9 : op}"/>`;
const cellD = (x, y, w, h) => 'M' + XYi(x, y) + 'h' + I(w) + 'v' + I(h) + 'h' + I(-w) + 'Z';
/// Integrate one streamline through a field. Capped, integer output.
function stream(n, x, y, steps, len, scale, turns) {
  let d = 'M' + XYi(x, y);
  for (let i = 0; i < steps; i++) {
    const a = n(x / scale, y / scale) * Math.PI * 2 * (turns || 2);
    x += Math.cos(a) * len; y += Math.sin(a) * len;
    if (x < -24 || x > 536 || y < -24 || y > 536) break;
    d += 'L' + XYi(x, y);
  }
  return d;
}
/// Claims as a fraction of supply, guarded against a zero or missing total.
const fillRatio = (c) => clamp((c.claims || 0) / Math.max(1, c.total || c.claims || 1), 0, 1);

export const DIRECTIONS_PACK6 = [

// ================================================================ SYSTEMS
{id:'flow_field_wallet',name:'Wallet Flow Field',fam:'SYSTEMS',tier:1,
 note:'the current is derived from the holder address, so no two wallets share a weather',
 params:[{k:'lines',l:'Streams',t:'range',min:40,max:160,d:110},{k:'swirl',l:'Swirl',t:'range',min:1,max:5,d:2},{k:'lit',l:'Marked stream',t:'toggle',d:true}],
 // varies: field seed is wallet plus token, so both the current and the seeding points move
 render(p,c){const out=[];const n=noise2d(hashStr(String(c.wallet)+':'+c.seed+':'+c.token));
  const N=clamp(Math.round(p.lines||110),40,160),SW=clamp(Number(p.swirl)||2,1,5);const r=rng2(c,'ff');
  const gid=uid(c,'ffg');
  out.push(`<defs>${linGrad(gid,[[0,mix(c.bg,c.ink,0.02)],[1,mix(c.bg,c.ink,0.16)]],0,0,0,1)}</defs>`);
  out.push(`<rect width="512" height="512" fill="url(#${gid})"/>`);
  const mark=c.token%Math.max(1,N);
  for(let i=0;i<N;i++){const sx=r()*512,sy=r()*512;
   const d=stream(n,sx,sy,17,8,120,SW);
   const hot=p.lit!==false&&i===mark;
   out.push(`<path d="${d}" fill="none" stroke="${hot?c.accent:c.ink}" stroke-width="${hot?2.4:F(0.5+r()*1.1)}" stroke-linecap="round" opacity="${hot?1:F(0.14+r()*0.4)}"/>`);}
  out.push(plate(0,436,512,76,c.bg,0.88));
  out.push(foot(c,c.ink,470));
  return wrap(out.join(''),c.bg);}},

{id:'reaction_bloom',name:'Reaction Bloom',fam:'SYSTEMS',tier:1,
 note:'banded like a Turing pattern, spells nothing, settles into something that reads as alive',
 params:[{k:'bands',l:'Bands',t:'range',min:3,max:7,d:5},{k:'ground',l:'Tinted ground',t:'toggle',d:true}],
 // varies: two noise octaves and the band offset all key off the token
 render(p,c){const out=[];const a=nz(c,'ra'),b=nz(c,'rb');
  const H=(i,j)=>{const u=i/36,v=j/32;
   return clamp(a(u*3.1+0.7,v*3.1+0.7)*0.62+b(u*7.6,v*7.6)*0.38+0.10*Math.sin((u+v)*6.5),0,1);};
  const B=clamp(Math.round(p.bands||5),3,7);
  const off=((c.token%9)/9)*0.06;
  const lv=[];for(let k=0;k<B;k++)lv.push(0.30+off+(k/B)*0.40);
  if(p.ground!==false)out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.05)}"/>`);
  out.push(contours(H,26,22,460,394,36,32,lv,c.ink,1.3,0.5));
  out.push(contours(H,26,22,460,394,36,32,[0.50+off],c.accent,2.8,0.95));
  out.push(plate(0,436,512,76,c.bg,0.9));
  out.push(txt(30,428,'DIFFUSION · '+B+' BANDS',{f:c.ink,s:9,ls:3,op:0.5}));
  out.push(foot(c,c.ink,470));
  return wrap(out.join(''),c.bg);}},

{id:'chladni_sand',name:'Chladni Sand',fam:'SYSTEMS',tier:1,
 note:'grains settled on the nodal lines of a driven plate, mode numbers taken from the wallet',
 params:[{k:'grains',l:'Grains',t:'range',min:200,max:700,d:520},{k:'plate',l:'Show plate',t:'toggle',d:true}],
 // varies: the two mode numbers come from wallet bytes offset by the token, so the figure changes shape
 render(p,c){const out=[];const r=rng2(c,'ch');const wb=wbytes(c);
  const m=2+((wb[0]+c.token)%7),q=2+((wb[1]+c.token*3)%7);
  const f=(x,y)=>Math.cos(q*Math.PI*x)*Math.cos(m*Math.PI*y)-Math.cos(m*Math.PI*x)*Math.cos(q*Math.PI*y);
  const dark=mix(c.ink,'#000000',0.25),sand=readable(dark,c.bg,c.accent);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.08)}"/>`);
  if(p.plate!==false){out.push(`<rect x="56" y="46" width="400" height="400" rx="6" fill="${dark}"/>`);
   out.push(`<rect x="56" y="46" width="400" height="400" rx="6" fill="none" stroke="${c.accent}" stroke-width="1.5" opacity="0.7"/>`);}
  const cap=clamp(Math.round(p.grains||520),200,700);const g=[];
  for(let t=0;t<9000&&g.length<cap;t++){const u=r(),v=r();
   if(Math.abs(f(u,v))<0.055)g.push([56+u*400,46+v*400,r()]);}
  let s1='',s2='';
  for(const q2 of g){const e=`<circle cx="${I(q2[0])}" cy="${I(q2[1])}" r="${q2[2]>0.82?1.7:1}"/>`;if(q2[2]>0.6)s1+=e;else s2+=e;}
  out.push(`<g fill="${sand}" opacity="0.95">${s1}</g><g fill="${sand}" opacity="0.55">${s2}</g>`);
  out.push(txt(56,472,'MODE '+m+' / '+q+'  ·  '+g.length+' GRAINS',{f:c.ink,s:9,ls:2.4,op:0.65}));
  out.push(txt(456,472,(c.name||'MEMORY').toUpperCase().slice(0,22),{f:c.accent,s:10,ls:1.5,an:'end',w:700}));
  out.push(txt(456,494,'NO '+pad3(c.token),{f:c.ink,s:9,ls:2,an:'end',op:0.6}));
  return wrap(out.join(''),c.bg);}},

{id:'contour_basin',name:'Contour Basin',fam:'SYSTEMS',tier:1,
 note:'a valley that exists only for this token, surveyed at a fixed interval',
 params:[{k:'lines',l:'Intervals',t:'range',min:6,max:16,d:11},{k:'water',l:'Flood',t:'toggle',d:true}],
 // varies: ridge noise and the flood level both step with the token
 render(p,c){const out=[];const a=nz(c,'ba'),b=nz(c,'bb');
  const H=(i,j)=>{const u=i/40,v=j/34;
   const h=a(u*2.3+1.5,v*2.3+1.5)*0.72+b(u*5.8,v*5.8)*0.28;
   const d=Math.hypot(u-0.5,v-0.55);return clamp(h*(1.18-d*0.78),0,1);};
  const L=clamp(Math.round(p.lines||11),6,16);
  const sea=0.26+(c.token%9)*0.011;
  const lv=[];for(let k=1;k<L;k++)lv.push(0.14+(k/L)*0.66);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  // Flooded cells merge into runs along each row. A hundred rectangles say the
  // same thing as a thousand and cost a tenth of the bytes.
  if(p.water!==false){let d='';const cw=460/40,chh=400/34;
   for(let j=0;j<34;j++){let i=0;
    while(i<40){
     if(H(i,j)>=sea){i++;continue;}
     let e=i+1;while(e<40&&H(e,j)<sea)e++;
     d+=cellD(26+i*cw,26+j*chh,(e-i)*cw+0.6,chh+0.6);i=e;}}
   if(d)out.push(`<path d="${d}" fill="${c.accent}" opacity="0.16"/>`);}
  out.push(contours(H,26,26,460,400,40,34,lv,c.ink,1,0.55));
  out.push(contours(H,26,26,460,400,40,34,[sea],c.accent,2.4,0.9));
  out.push(plate(0,438,512,74,c.bg,0.92));
  out.push(txt(30,430,'INTERVAL 1/'+L+'  ·  SHORELINE '+sea.toFixed(2),{f:c.ink,s:9,ls:2.2,op:0.5}));
  out.push(foot(c,c.ink,470));
  return wrap(out.join(''),c.bg);}},

{id:'packing_relaxed',name:'Relaxed Packing',fam:'SYSTEMS',tier:1,
 note:'discs dropped one at a time, each grown until it touches, density steered by a noise field',
 params:[{k:'tries',l:'Attempts',t:'range',min:500,max:2000,d:1300},{k:'ring',l:'Outline only',t:'toggle',d:false}],
 // varies: drop order and the density field are token seeded, so the packing is a different solid every time
 render(p,c){const out=[];const r=rng2(c,'pk');const n=nz(c,'pkn');
  const T=clamp(Math.round(p.tries||1300),500,2000);const cir=[];
  for(let t=0;t<T&&cir.length<175;t++){
   const x=34+r()*444,y=34+r()*380;
   const cap=5+n(x/130,y/130)*34;let rad=cap;
   for(let k=0;k<cir.length;k++){const q=cir[k];const d=Math.hypot(q.x-x,q.y-y)-q.r-2.2;if(d<rad)rad=d;if(rad<3)break;}
   if(rad<3)continue;cir.push({x:x,y:y,r:Math.min(rad,cap)});}
  let big=null;for(const q of cir)if(!big||q.r>big.r)big=q;
  for(const q of cir){const isBig=big&&q===big;
   const fillc=isBig?c.accent:mix(c.bg,c.ink,0.12+0.7*clamp(q.r/40,0,1));
   if(p.ring)out.push(`<circle cx="${I(q.x)}" cy="${I(q.y)}" r="${F(q.r)}" fill="none" stroke="${isBig?c.accent:c.ink}" stroke-width="1.2" opacity="${isBig?1:0.6}"/>`);
   else out.push(`<circle cx="${I(q.x)}" cy="${I(q.y)}" r="${F(q.r)}" fill="${fillc}"/>`);}
  if(big)out.push(txt(I(big.x),I(big.y)+4,pad3(c.token),{f:p.ring?c.accent:readable(c.accent,c.bg,c.ink),s:Math.min(18,big.r*0.7),an:'middle',w:700}));
  out.push(plate(0,436,512,76,c.bg,0.92));
  out.push(txt(30,428,cir.length+' BODIES SETTLED',{f:c.ink,s:9,ls:3,op:0.5}));
  out.push(foot(c,c.ink,470));
  return wrap(out.join(''),c.bg);}},

{id:'dipole_lines',name:'Dipole Lines',fam:'SYSTEMS',tier:1,
 note:'three charges and the field between them, traced rather than drawn',
 params:[{k:'lines',l:'Field lines',t:'range',min:16,max:48,d:34},{k:'poles',l:'Show poles',t:'toggle',d:true}],
 // varies: pole separation, tilt and the sign of the third charge all step with the token
 render(p,c){const out=[];const r=rng2(c,'dp');
  const sep=90+(c.token%11)*11,tilt=((c.token%7)-3)*0.16;
  const A={x:256-Math.cos(tilt)*sep,y:238-Math.sin(tilt)*sep,q:1};
  const B={x:256+Math.cos(tilt)*sep,y:238+Math.sin(tilt)*sep,q:-1};
  const C3={x:256+((c.token%5)-2)*40,y:238+((c.token%3)-1)*60,q:(c.token%2)?1:-1};
  const ps=[A,B,C3];
  const N=clamp(Math.round(p.lines||34),16,48);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.03)}"/>`);
  for(let i=0;i<N;i++){const th=(i/N)*Math.PI*2;
   let x=A.x+Math.cos(th)*11,y=A.y+Math.sin(th)*11;let d='M'+XYi(x,y);let dead=false;
   for(let s=0;s<58;s++){let ex=0,ey=0;
    for(const q of ps){const dx=x-q.x,dy=y-q.y;const d2=Math.max(40,dx*dx+dy*dy);const m=q.q/d2;ex+=dx*m;ey+=dy*m;}
    const len=Math.hypot(ex,ey)||1;x+=(ex/len)*7;y+=(ey/len)*7;
    if(x<-20||x>532||y<-20||y>532)dead=true;
    d+='L'+XYi(x,y);
    for(const q of ps)if(q.q<0&&Math.hypot(x-q.x,y-q.y)<10)dead=true;
    if(dead)break;}
   out.push(`<path d="${d}" fill="none" stroke="${c.ink}" stroke-width="${F(0.7+r()*0.6)}" opacity="0.45"/>`);}
  if(p.poles!==false)for(const q of ps){
   out.push(`<circle cx="${I(q.x)}" cy="${I(q.y)}" r="13" fill="${q.q>0?c.accent:c.ink}"/>`);
   out.push(txt(I(q.x),I(q.y)+5,q.q>0?'+':'-',{f:c.bg,s:16,an:'middle',w:700}));}
  out.push(plate(0,436,512,76,c.bg,0.9));
  out.push(foot(c,c.ink,470));
  return wrap(out.join(''),c.bg);}},

{id:'talus_pile',name:'Talus',fam:'SYSTEMS',tier:1,
 note:'grains dropped one at a time and allowed to topple to the angle of repose',
 params:[{k:'grains',l:'Grains',t:'range',min:200,max:900,d:560},{k:'strata',l:'Strata',t:'toggle',d:true}],
 // varies: the drop sequence is token seeded, so the pile lands with a different profile
 render(p,c){const out=[];const r=rng2(c,'tp');const COLS=46;
  const h=new Array(COLS).fill(0);const G=clamp(Math.round(p.grains||560),200,900);
  for(let g=0;g<G;g++){let i=clamp(Math.floor(COLS/2+(r()-0.5)*COLS*0.55),0,COLS-1);
   for(let step=0;step<24;step++){
    const l=i>0?h[i-1]:99,rr=i<COLS-1?h[i+1]:99;
    if(l<h[i]-1&&l<=rr)i--;else if(rr<h[i]-1)i++;else break;}
   h[i]++;}
  const cw=460/COLS,base=430,unit=1.5;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.03)}"/>`);
  for(let i=0;i<COLS;i++){const hh=h[i]*unit;if(hh<0.5)continue;
   out.push(`<rect x="${F(26+i*cw)}" y="${F(base-hh)}" width="${F(cw-0.6)}" height="${F(hh)}" fill="${mix(c.ink,c.accent,i/COLS*0.7)}" opacity="0.9"/>`);}
  if(p.strata!==false){let mx=1;for(let i=0;i<COLS;i++)if(h[i]>mx)mx=h[i];
   for(let k=1;k<6;k++){const y=base-(mx*unit)*(k/6);
    out.push(`<line x1="26" y1="${F(y)}" x2="486" y2="${F(y)}" stroke="${c.bg}" stroke-width="0.8" opacity="0.35"/>`);}}
  out.push(`<line x1="26" y1="${base}" x2="486" y2="${base}" stroke="${c.ink}" stroke-width="2"/>`);
  out.push(txt(26,452,'ANGLE OF REPOSE  ·  '+G+' GRAINS',{f:c.ink,s:9,ls:2.4,op:0.6}));
  out.push(foot(c,c.ink,478));
  return wrap(out.join(''),c.bg);}},

{id:'pressure_relax',name:'Pressure Relaxation',fam:'SYSTEMS',tier:1,
 note:'heat let out of a few sources and relaxed until the grid stops arguing',
 params:[{k:'iter',l:'Iterations',t:'range',min:10,max:120,d:70},{k:'dots',l:'Dots not squares',t:'toggle',d:false}],
 // varies: source count and placement come from wallet bytes and the token
 render(p,c){const out=[];const wb=wbytes(c);const G=18;
  let a=new Float64Array(G*G);const src=[];
  const nsrc=2+(c.token%4);
  for(let k=0;k<nsrc;k++){const i=wb[(k*3)%20]%G,j=wb[(k*3+1)%20]%G;src.push([i,j,k%2?0:1]);}
  const it=clamp(Math.round(p.iter||70),10,120);
  for(let s=0;s<it;s++){
   for(const q of src)a[q[1]*G+q[0]]=q[2];
   const b=new Float64Array(G*G);
   for(let j=0;j<G;j++)for(let i=0;i<G;i++){
    let sum=0,n2=0;
    if(i>0){sum+=a[j*G+i-1];n2++;}if(i<G-1){sum+=a[j*G+i+1];n2++;}
    if(j>0){sum+=a[(j-1)*G+i];n2++;}if(j<G-1){sum+=a[(j+1)*G+i];n2++;}
    b[j*G+i]=n2?sum/n2:a[j*G+i];}
   a=b;}
  for(const q of src)a[q[1]*G+q[0]]=q[2];
  const cell=440/G;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  for(let j=0;j<G;j++)for(let i=0;i<G;i++){const v=clamp(a[j*G+i],0,1);
   const x=36+i*cell,y=30+j*cell;
   if(p.dots){const rr=1+v*(cell*0.44);if(rr<1.3)continue;
    out.push(`<circle cx="${I(x+cell/2)}" cy="${I(y+cell/2)}" r="${F(rr)}" fill="${mix(c.ink,c.accent,v)}"/>`);}
   else out.push(`<rect x="${I(x)}" y="${I(y)}" width="${I(cell-1)}" height="${I(cell-1)}" fill="${mix(c.bg,c.accent,v*0.92)}"/>`);}
  out.push(plate(0,470,512,42,c.bg,0.92));
  const nm=(c.name||'MEMORY').toUpperCase();
  out.push(txt(30,494,nm,{f:c.ink,fam:'a',w:700,s:fit(nm,260,0.62,16)}));
  out.push(txt(482,494,nsrc+' SOURCES · NO '+pad3(c.token),{f:c.accent,s:9,ls:1.6,an:'end'}));
  return wrap(out.join(''),c.bg);}},

// =================================================================== FLOW
{id:'river_delta',name:'River Delta',fam:'FLOW',tier:1,
 note:'water finds the steepest way down a token seeded terrain and the channels braid on their own',
 params:[{k:'sources',l:'Springs',t:'range',min:8,max:40,d:24},{k:'coast',l:'Coastline',t:'toggle',d:true}],
 // varies: terrain seed sets where the water can go, so the braid pattern is unique per token
 render(p,c){const out=[];const n=nz(c,'rv');const r=rng2(c,'rv2');
  const H=(x,y)=>n(x/150,y/150)*0.7+n(x/48,y/48)*0.18+(1-y/512)*0.55;
  const S=clamp(Math.round(p.sources||24),8,40);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.05)}"/>`);
  if(p.coast!==false)out.push(`<rect x="0" y="410" width="512" height="102" fill="${c.accent}" opacity="0.14"/>`);
  for(let s=0;s<S;s++){let x=20+r()*472,y=16+r()*70;let d='M'+XYi(x,y);
   for(let k=0;k<58;k++){
    let bx=x,by=y,bh=1e9;
    for(let t=0;t<7;t++){const th=Math.PI*(0.15+0.7*(t/6));
     const px=x+Math.cos(th)*8,py=y+Math.sin(th)*8;const hh=H(px,py)-0.02*r();
     if(hh<bh){bh=hh;bx=px;by=py;}}
    x=bx;y=by;d+='L'+XYi(x,y);
    if(y>420||x<4||x>508)break;}
   out.push(`<path d="${d}" fill="none" stroke="${c.ink}" stroke-width="${F(0.7+r()*2.2)}" stroke-linecap="round" opacity="${F(0.3+r()*0.5)}"/>`);}
  out.push(`<path d="${stream(n,256,20,26,10,140,1)}" fill="none" stroke="${c.accent}" stroke-width="2.6" opacity="0.85" stroke-linecap="round"/>`);
  out.push(plate(0,444,512,68,c.bg,0.9));
  out.push(foot(c,c.ink,474));
  return wrap(out.join(''),c.bg);}},

{id:'smoke_column',name:'Smoke Column',fam:'FLOW',tier:1,
 note:'a plume built from advected filaments, laminar at the base and lost by the top',
 params:[{k:'filaments',l:'Filaments',t:'range',min:20,max:70,d:44},{k:'source',l:'Show source',t:'toggle',d:true}],
 // varies: turbulence field and release points move with the token, so each plume breaks differently
 render(p,c){const out=[];const n=nz(c,'sm');const r=rng2(c,'sm2');
  const N=clamp(Math.round(p.filaments||44),20,70);
  const ground=mix(c.bg,c.ink,0.9);
  out.push(`<rect width="512" height="512" fill="${ground}"/>`);
  const light=readable(ground,c.bg,c.accent);
  for(let i=0;i<N;i++){let x=256+(r()-0.5)*26,y=452;let d='M'+XYi(x,y);
   for(let k=0;k<40;k++){const t=k/40;
    const w=(n(x/70,(y-k*3)/70)-0.5)*(2+t*24);
    x+=w*0.55;y-=9;
    if(y<20)break;d+='L'+XYi(x,y);}
   out.push(`<path d="${d}" fill="none" stroke="${i%9===c.token%9?c.accent:light}" stroke-width="${F(0.6+r()*1.4)}" opacity="${F(0.12+r()*0.34)}" stroke-linecap="round"/>`);}
  if(p.source!==false){out.push(`<ellipse cx="256" cy="456" rx="34" ry="7" fill="${c.accent}" opacity="0.85"/>`);
   out.push(`<ellipse cx="256" cy="456" rx="16" ry="4" fill="${c.bg}" opacity="0.8"/>`);}
  const nm=(c.name||'MEMORY').toUpperCase();
  out.push(txt(30,492,nm,{f:light,fam:'a',w:700,s:fit(nm,280,0.62,18)}));
  out.push(txt(482,492,'NO '+pad3(c.token),{f:c.accent,s:11,an:'end',w:700}));
  return wrap(out.join(''),ground);}},

{id:'wind_rose_grid',name:'Wind Grid',fam:'FLOW',tier:1,
 note:'the field sampled on a lattice instead of traced, every needle a reading',
 params:[{k:'grid',l:'Grid',t:'range',min:9,max:20,d:15},{k:'heads',l:'Arrow heads',t:'toggle',d:true}],
 // varies: the field seed shifts per token so every needle in the lattice reads a different angle
 render(p,c){const out=[];const n=nz(c,'wg');
  const G=clamp(Math.round(p.grid||15),9,20);const cell=440/G;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.03)}"/>`);
  let lines='',heads='';
  for(let j=0;j<G;j++)for(let i=0;i<G;i++){
   const x=36+i*cell+cell/2,y=26+j*cell+cell/2;
   const v=n(x/110,y/110);const a=v*Math.PI*4;const L=cell*0.36*(0.5+v);
   const x2=x+Math.cos(a)*L,y2=y+Math.sin(a)*L;
   lines+='M'+XYi(x-Math.cos(a)*L,y-Math.sin(a)*L)+'L'+XYi(x2,y2);
   if(p.heads!==false)heads+=`<circle cx="${I(x2)}" cy="${I(y2)}" r="${F(1.2+v*1.6)}"/>`;}
  out.push(`<path d="${lines}" stroke="${c.ink}" stroke-width="1.1" fill="none" opacity="0.6" stroke-linecap="round"/>`);
  if(heads)out.push(`<g fill="${c.accent}" opacity="0.85">${heads}</g>`);
  out.push(`<rect x="36" y="26" width="${I(cell*G)}" height="${I(cell*G)}" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.4"/>`);
  out.push(plate(0,472,512,40,c.bg,0.94));
  out.push(txt(30,496,'FIELD SAMPLED '+G+' BY '+G,{f:c.ink,s:9,ls:2.6,op:0.6}));
  out.push(txt(482,496,(c.name||'MEMORY').toUpperCase().slice(0,20)+' · '+pad3(c.token),{f:c.accent,s:9,ls:1.4,an:'end',w:700}));
  return wrap(out.join(''),c.bg);}},

{id:'streamline_obstacle',name:'Flow Past The Token',fam:'FLOW',tier:1,
 note:'left to right flow deflected around a disc, the wake carries the number',
 params:[{k:'lines',l:'Streamlines',t:'range',min:24,max:70,d:46},{k:'wake',l:'Wake shading',t:'toggle',d:true}],
 // varies: obstacle radius and vertical position track the token, so the wake sits somewhere new
 render(p,c){const out=[];const n=nz(c,'so');
  const ox=210,oy=200+((c.token%7)-3)*22,orad=44+(c.token%6)*6;
  const N=clamp(Math.round(p.lines||46),24,70);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  if(p.wake!==false){const wid=uid(c,'wk');
   out.push(`<defs>${linGrad(wid,[[0,c.accent,0.3],[1,c.accent,0]],0,0,1,0)}</defs>`);
   out.push(`<rect x="${I(ox)}" y="${I(oy-orad)}" width="${I(500-ox)}" height="${I(orad*2)}" fill="url(#${wid})"/>`);}
  for(let i=0;i<N;i++){const y0=20+(i/Math.max(1,N-1))*400;
   let x=8,y=y0;let d='M'+XYi(x,y);
   for(let k=0;k<58;k++){
    const dx=x-ox,dy=y-oy;const rr=Math.max(orad*0.6,Math.hypot(dx,dy));
    const push=(orad*orad)/(rr*rr);
    let vx=1-push*(dx*dx-dy*dy)/(rr*rr),vy=-push*2*dx*dy/(rr*rr);
    vy+=(n(x/130,y/130)-0.5)*0.35;
    const L=Math.hypot(vx,vy)||1;x+=(vx/L)*8;y+=(vy/L)*8;
    if(Math.hypot(x-ox,y-oy)<orad)y+=(y>oy?4:-4);
    if(x>508||y<2||y>440)break;d+='L'+XYi(x,y);}
   out.push(`<path d="${d}" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.45"/>`);}
  out.push(`<circle cx="${I(ox)}" cy="${I(oy)}" r="${I(orad)}" fill="${c.accent}"/>`);
  out.push(txt(ox,oy+8,pad3(c.token),{f:readable(c.accent,c.bg,c.ink),s:Math.min(26,orad*0.62),an:'middle',w:700}));
  out.push(plate(0,448,512,64,c.bg,0.92));
  out.push(foot(c,c.ink,476));
  return wrap(out.join(''),c.bg);}},

{id:'ink_diffusion',name:'Ink In Water',fam:'FLOW',tier:1,
 note:'one drop released and followed, the tendrils are integration not illustration',
 params:[{k:'walkers',l:'Tendrils',t:'range',min:40,max:150,d:96},{k:'drop',l:'Show drop',t:'toggle',d:true}],
 // varies: release point and turbulence seed both move, so the bloom spreads a different way
 render(p,c){const out=[];const n=nz(c,'ik');const r=rng2(c,'ik2');
  const cx=200+(c.token%9)*14,cy=180+(c.token%5)*20;
  const N=clamp(Math.round(p.walkers||96),40,150);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.accent,0.06)}"/>`);
  for(let i=0;i<N;i++){const th=(i/N)*Math.PI*2+r()*0.3;
   let x=cx+Math.cos(th)*8,y=cy+Math.sin(th)*8;let d='M'+XYi(x,y);
   let sp=7;
   for(let k=0;k<22;k++){
    const a=th+(n(x/90,y/90)-0.5)*2.4;
    x+=Math.cos(a)*sp;y+=Math.sin(a)*sp;sp*=0.97;
    if(x<-10||x>522||y<-10||y>460)break;d+='L'+XYi(x,y);}
   out.push(`<path d="${d}" fill="none" stroke="${c.ink}" stroke-width="${F(0.6+r()*2.4)}" opacity="${F(0.1+r()*0.35)}" stroke-linecap="round"/>`);}
  if(p.drop!==false){out.push(`<circle cx="${I(cx)}" cy="${I(cy)}" r="16" fill="${c.ink}" opacity="0.9"/>`);
   out.push(`<circle cx="${I(cx)}" cy="${I(cy)}" r="7" fill="${c.accent}"/>`);}
  out.push(plate(0,448,512,64,c.bg,0.9));
  out.push(foot(c,c.ink,476));
  return wrap(out.join(''),c.bg);}},

{id:'current_atlas',name:'Current Atlas',fam:'FLOW',tier:1,
 note:'four windows on one rule at four scales, the way an atlas shows one ocean four ways',
 params:[{k:'perPanel',l:'Per panel',t:'range',min:14,max:44,d:26},{k:'frames',l:'Frames',t:'toggle',d:true}],
 // varies: the base field is token seeded and the accented panel rotates with the token
 render(p,c){const out=[];const n=nz(c,'at');const r=rng2(c,'at2');
  const N=clamp(Math.round(p.perPanel||26),14,44);
  const scales=[60,110,180,300];const lit=c.token%4;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  for(let q=0;q<4;q++){const px=26+(q%2)*232,py=26+Math.floor(q/2)*206;
   const w=210,h=184;
   if(p.frames!==false)out.push(`<rect x="${px}" y="${py}" width="${w}" height="${h}" fill="${c.bg}" stroke="${c.ink}" stroke-width="1" opacity="0.95"/>`);
   let d='';
   for(let i=0;i<N;i++){let x=px+r()*w,y=py+r()*h;d+='M'+XYi(x,y);
    for(let k=0;k<13;k++){const a=n(x/scales[q],y/scales[q])*Math.PI*4;
     x+=Math.cos(a)*6;y+=Math.sin(a)*6;
     if(x<px||x>px+w||y<py||y>py+h)break;d+='L'+XYi(x,y);}}
   out.push(`<path d="${d}" fill="none" stroke="${q===lit?c.accent:c.ink}" stroke-width="1" opacity="${q===lit?0.9:0.5}" stroke-linecap="round"/>`);
   out.push(txt(px+7,py+h-8,'SCALE '+scales[q],{f:c.ink,s:8,ls:1.8,op:0.6}));}
  out.push(txt(30,470,'ONE RULE · FOUR MAGNIFICATIONS',{f:c.ink,s:9,ls:2.8,op:0.55}));
  out.push(foot(c,c.ink,496));
  return wrap(out.join(''),c.bg);}},

{id:'drift_records',name:'Drift Record',fam:'FLOW',tier:1,
 note:'a long exposure of drifting particles, bright where the current held them longest',
 params:[{k:'drifters',l:'Drifters',t:'range',min:30,max:110,d:70},{k:'ticks',l:'End marks',t:'toggle',d:true}],
 // varies: release scatter and field seed both key off the token, so the trails write a different record
 render(p,c){const out=[];const n=nz(c,'dr');const r=rng2(c,'dr2');
  const N=clamp(Math.round(p.drifters||70),30,110);
  const ground=mix(c.bg,c.ink,0.86);
  out.push(`<rect width="512" height="512" fill="${ground}"/>`);
  const glow=readable(ground,c.bg,c.accent);
  for(let i=0;i<N;i++){let x=r()*512,y=r()*440;
   let d='M'+XYi(x,y);let lx=x,ly=y;
   for(let k=0;k<24;k++){const a=n(x/125,y/125)*Math.PI*4;
    const sp=4+n(y/70,x/70)*7;x+=Math.cos(a)*sp;y+=Math.sin(a)*sp;
    if(x<-10||x>522||y<-10||y>460)break;d+='L'+XYi(x,y);lx=x;ly=y;}
   out.push(`<path d="${d}" fill="none" stroke="${glow}" stroke-width="${F(0.5+r())}" opacity="${F(0.12+r()*0.3)}" stroke-linecap="round"/>`);
   if(p.ticks!==false)out.push(`<circle cx="${I(lx)}" cy="${I(ly)}" r="1.8" fill="${c.accent}" opacity="0.85"/>`);}
  out.push(plate(0,452,512,60,ground,0.92));
  const nm=(c.name||'MEMORY').toUpperCase();
  out.push(txt(30,482,nm,{f:glow,fam:'a',w:700,s:fit(nm,280,0.62,19)}));
  out.push(txt(30,500,'EXPOSURE '+N+' PATHS',{f:glow,s:9,ls:2.4,op:0.55}));
  out.push(txt(482,486,'NO '+pad3(c.token),{f:c.accent,s:13,an:'end',w:700}));
  return wrap(out.join(''),ground);}},

// =============================================================== EMERGENT
{id:'rule_generation',name:'Rule Generation',fam:'EMERGENT',tier:1,
 note:'an elementary automaton, and the generation drawn bold is the token number',
 params:[{k:'rule',l:'Rule',t:'select',o:['30','90','110','150','seeded'],d:'seeded'},{k:'grid',l:'Rulers',t:'toggle',d:false}],
 // varies: the rule and the initial row are seeded per token, and the highlighted generation IS the token
 render(p,c){const out=[];
  const W=64,ROWS=44;
  const rule=p.rule==='seeded'?[30,90,110,150,54,73,182][hashStr('r'+c.seed+':'+c.token)%7]:(parseInt(p.rule,10)||30);
  let row=new Uint8Array(W);
  if(c.token%2===0){const wb=wbytes(c);for(let i=0;i<W;i++)row[i]=(wb[i%20]>>(i%8))&1;}
  else row[Math.floor(W/2)]=1;
  const cw=460/W,ch=400/ROWS;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  const hi=((c.token-1)%ROWS);
  let d='',dh='';
  for(let g=0;g<ROWS;g++){
   for(let i=0;i<W;i++){if(!row[i])continue;
    const seg=cellD(26+i*cw,26+g*ch,cw+0.4,ch+0.4);
    if(g===hi)dh+=seg;else d+=seg;}
   const nx=new Uint8Array(W);
   for(let i=0;i<W;i++){const l=row[(i-1+W)%W],m=row[i],rr=row[(i+1)%W];
    nx[i]=(rule>>((l<<2)|(m<<1)|rr))&1;}
   row=nx;}
  out.push(`<path d="${d}" fill="${c.ink}" opacity="0.88"/>`);
  out.push(`<path d="${dh}" fill="${c.accent}"/>`);
  if(p.grid){let g='';for(let k=0;k<=ROWS;k+=4)g+='M26 '+F(26+k*ch)+'h460';
   out.push(`<path d="${g}" stroke="${c.bg}" stroke-width="0.6" opacity="0.4" fill="none"/>`);}
  out.push(txt(26,452,'RULE '+rule+'  ·  GENERATION '+(hi+1),{f:c.ink,s:10,ls:2.4,op:0.7}));
  out.push(foot(c,c.ink,478));
  return wrap(out.join(''),c.bg);}},

{id:'life_still',name:'Still Life',fam:'EMERGENT',tier:1,
 note:'the Game of Life run forward until it mostly stops moving, then framed',
 params:[{k:'steps',l:'Generations',t:'range',min:4,max:40,d:18},{k:'ghost',l:'Ghost history',t:'toggle',d:true}],
 // varies: the starting soup is seeded per token, so it settles into a different arrangement of stills
 render(p,c){const out=[];const r=rng2(c,'lf');const G=32;
  let a=new Uint8Array(G*G);
  for(let i=0;i<G*G;i++)a[i]=r()<0.36?1:0;
  const hist=new Uint8Array(G*G);
  const S=clamp(Math.round(p.steps||18),4,40);
  for(let s=0;s<S;s++){const b=new Uint8Array(G*G);
   for(let j=0;j<G;j++)for(let i=0;i<G;i++){
    let n2=0;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){
     if(!di&&!dj)continue;const ii=(i+di+G)%G,jj=(j+dj+G)%G;n2+=a[jj*G+ii];}
    const alive=a[j*G+i];
    b[j*G+i]=alive?((n2===2||n2===3)?1:0):(n2===3?1:0);
    if(b[j*G+i])hist[j*G+i]=1;}
   a=b;}
  const cell=430/G;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.05)}"/>`);
  if(p.ghost!==false){let d='';
   for(let j=0;j<G;j++)for(let i=0;i<G;i++)if(hist[j*G+i]&&!a[j*G+i])d+=cellD(41+i*cell,24+j*cell,cell-1,cell-1);
   out.push(`<path d="${d}" fill="${c.ink}" opacity="0.14"/>`);}
  let d2='';let alive=0;
  for(let j=0;j<G;j++)for(let i=0;i<G;i++)if(a[j*G+i]){d2+=cellD(41+i*cell,24+j*cell,cell-1,cell-1);alive++;}
  out.push(`<path d="${d2}" fill="${c.accent}"/>`);
  out.push(`<rect x="41" y="24" width="${I(cell*G)}" height="${I(cell*G)}" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.45"/>`);
  out.push(txt(41,476,'GENERATION '+S+'  ·  '+alive+' ALIVE',{f:c.ink,s:9,ls:2.4,op:0.65}));
  out.push(txt(471,476,(c.name||'MEMORY').toUpperCase().slice(0,22),{f:c.ink,s:10,an:'end',w:700}));
  out.push(txt(471,498,'NO '+pad3(c.token),{f:c.accent,s:10,an:'end',w:700}));
  return wrap(out.join(''),c.bg);}},

{id:'dla_growth',name:'Aggregate',fam:'EMERGENT',tier:1,
 note:'diffusion limited aggregation, one wanderer at a time sticking to the last',
 params:[{k:'size',l:'Particles',t:'range',min:120,max:520,d:320},{k:'seedShape',l:'Seed',t:'select',o:['point','line','ring'],d:'point'}],
 // varies: walk order and stick order are token seeded, so the dendrite grows a different silhouette
 render(p,c){const out=[];const r=rng2(c,'dla');const G=76;
  const grid=new Uint8Array(G*G);const pts=[];
  const put=(i,j)=>{if(i<0||j<0||i>=G||j>=G)return;if(grid[j*G+i])return;grid[j*G+i]=1;pts.push([i,j]);};
  if(p.seedShape==='line')for(let i=6;i<G-6;i++)put(i,G-4);
  else if(p.seedShape==='ring')for(let k=0;k<70;k++)put(Math.round(G/2+Math.cos(k/70*6.283)*26),Math.round(G/2+Math.sin(k/70*6.283)*26));
  else put(G>>1,G>>1);
  const N=clamp(Math.round(p.size||320),120,520);
  for(let n2=0;n2<N;n2++){
   let i=Math.floor(r()*G),j=Math.floor(r()*G);
   let ok=false;
   for(let s=0;s<200;s++){
    if(grid[j*G+i])break;
    const near=grid[j*G+Math.min(G-1,i+1)]||grid[j*G+Math.max(0,i-1)]||grid[Math.min(G-1,j+1)*G+i]||grid[Math.max(0,j-1)*G+i];
    if(near){ok=true;break;}
    i=clamp(i+(r()<0.5?-1:1),0,G-1);j=clamp(j+(r()<0.5?-1:1),0,G-1);}
   if(ok)put(i,j);}
  const cell=430/G;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.06)}"/>`);
  let d='';
  for(let k=0;k<pts.length;k++)d+=cellD(41+pts[k][0]*cell,22+pts[k][1]*cell,cell+0.4,cell+0.4);
  out.push(`<path d="${d}" fill="${c.ink}" opacity="0.9"/>`);
  const last=pts.length?pts[pts.length-1]:[G>>1,G>>1];
  out.push(`<circle cx="${I(41+last[0]*cell)}" cy="${I(22+last[1]*cell)}" r="6" fill="${c.accent}"/>`);
  out.push(plate(0,462,512,50,c.bg,0.94));
  out.push(txt(30,488,pts.length+' PARTICLES BOUND',{f:c.ink,s:9,ls:2.6,op:0.6}));
  out.push(txt(482,488,(c.name||'MEMORY').toUpperCase().slice(0,18)+' · '+pad3(c.token),{f:c.accent,s:10,an:'end',w:700}));
  return wrap(out.join(''),c.bg);}},

{id:'lsystem_branch',name:'Branch Rule',fam:'EMERGENT',tier:1,
 note:'a recursive branching rule, spread and taper taken from the token',
 params:[{k:'depth',l:'Depth',t:'range',min:6,max:11,d:9},{k:'leaves',l:'Leaves',t:'toggle',d:true}],
 // varies: branch angle and length ratio are token derived, so the tree grows a different habit
 render(p,c){const out=[];const r=rng2(c,'ls');
  const D=clamp(Math.round(p.depth||9),6,11);
  const spread=0.24+((c.token%11)/11)*0.35,ratio=0.66+((c.token%7)/7)*0.12;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.03)}"/>`);
  const segs=[];const leaf=[];let count=0;
  const grow=(x,y,a,len,dep)=>{
   if(dep<=0||len<2||count>1300)return;count++;
   const x2=x+Math.cos(a)*len,y2=y+Math.sin(a)*len;
   segs.push([x,y,x2,y2,dep]);
   if(dep===1){if(p.leaves!==false)leaf.push([x2,y2,len]);return;}
   const j=(r()-0.5)*0.18;
   grow(x2,y2,a-spread+j,len*ratio*(0.9+r()*0.2),dep-1);
   grow(x2,y2,a+spread+j,len*ratio*(0.9+r()*0.2),dep-1);
   if(r()<0.16)grow(x2,y2,a+j*2,len*ratio*0.7,dep-2);};
  grow(256,442,-Math.PI/2,96,D);
  const byDep={};
  for(const s of segs){const k=Math.min(5,s[4]);(byDep[k]=byDep[k]||[]).push(s);}
  for(const k of Object.keys(byDep)){let d='';
   for(const s of byDep[k])d+='M'+XYi(s[0],s[1])+'L'+XYi(s[2],s[3]);
   out.push(`<path d="${d}" stroke="${c.ink}" stroke-width="${F(0.6+Number(k)*0.9)}" fill="none" stroke-linecap="round" opacity="${F(0.45+Number(k)*0.1)}"/>`);}
  if(leaf.length){let lf='';
   for(const l of leaf.slice(0,400))lf+=`<circle cx="${I(l[0])}" cy="${I(l[1])}" r="${F(1.4+l[2]*0.12)}"/>`;
   out.push(`<g fill="${c.accent}" opacity="0.8">${lf}</g>`);}
  out.push(txt(30,474,'DEPTH '+D+'  ·  '+segs.length+' SEGMENTS',{f:c.ink,s:9,ls:2.4,op:0.6}));
  out.push(foot(c,c.ink,498));
  return wrap(out.join(''),c.bg);}},

{id:'voronoi_territory',name:'Territory',fam:'EMERGENT',tier:1,
 note:'nearest neighbour regions around token seeded sites, the holder cell called out',
 params:[{k:'sites',l:'Sites',t:'range',min:8,max:40,d:22},{k:'edges',l:'Edges only',t:'toggle',d:false}],
 // varies: the site scatter comes from the token, and the highlighted cell is the token modulo the count
 render(p,c){const out=[];const r=rng2(c,'vo');
  const N=clamp(Math.round(p.sites||22),8,40);const S=[];
  for(let i=0;i<N;i++)S.push([26+r()*460,22+r()*408]);
  const mine=c.token%N;
  const RES=60,cw=460/RES,ch=408/RES;
  const owner=new Int16Array(RES*RES);
  for(let j=0;j<RES;j++)for(let i=0;i<RES;i++){
   const x=26+i*cw+cw/2,y=22+j*ch+ch/2;let best=0,bd=1e9;
   for(let k=0;k<N;k++){const dx=S[k][0]-x,dy=S[k][1]-y;const d=dx*dx+dy*dy;if(d<bd){bd=d;best=k;}}
   owner[j*RES+i]=best;}
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  // Runs of one owner along a row collapse into a single rectangle. Same
  // picture, a fraction of the bytes, which is the whole game with grids.
  if(!p.edges){const paths=new Array(N).fill('');
   for(let j=0;j<RES;j++){let i=0;
    while(i<RES){const o=owner[j*RES+i];let e2=i+1;
     while(e2<RES&&owner[j*RES+e2]===o)e2++;
     paths[o]+=cellD(26+i*cw,22+j*ch,(e2-i)*cw+0.5,ch+0.5);i=e2;}}
   for(let k=0;k<N;k++)out.push(`<path d="${paths[k]}" fill="${k===mine?c.accent:mix(c.bg,c.ink,0.1+0.55*(((k*37)%N)/N))}"/>`);}
  let e='';
  for(let j=0;j<RES;j++)for(let i=0;i<RES;i++){
   const o=owner[j*RES+i];
   if(i<RES-1&&owner[j*RES+i+1]!==o)e+='M'+XYi(26+(i+1)*cw,22+j*ch)+'v'+I(ch+1);
   if(j<RES-1&&owner[(j+1)*RES+i]!==o)e+='M'+XYi(26+i*cw,22+(j+1)*ch)+'h'+I(cw+1);}
  out.push(`<path d="${e}" stroke="${p.edges?c.ink:c.bg}" stroke-width="1.1" fill="none" opacity="${p.edges?0.8:0.7}"/>`);
  out.push(`<circle cx="${I(S[mine][0])}" cy="${I(S[mine][1])}" r="6" fill="${p.edges?c.accent:c.bg}"/>`);
  out.push(plate(0,442,512,70,c.bg,0.94));
  out.push(txt(30,462,N+' SITES  ·  CELL '+(mine+1)+' IS YOURS',{f:c.ink,s:9,ls:2.2,op:0.6}));
  out.push(foot(c,c.ink,490));
  return wrap(out.join(''),c.bg);}},

{id:'crack_glaze',name:'Glaze Crackle',fam:'EMERGENT',tier:1,
 note:'a rectangle split again and again the way a glaze relieves stress',
 params:[{k:'depth',l:'Splits',t:'range',min:4,max:9,d:7},{k:'fillCells',l:'Fill plates',t:'toggle',d:true}],
 // varies: every split position is token seeded, so the crackle pattern never repeats
 render(p,c){const out=[];const r=rng2(c,'cg');
  const D=clamp(Math.round(p.depth||7),4,9);
  const cells=[];const cuts=[];
  const split=(x,y,w,h,d)=>{
   if(d<=0||w<16||h<16||cells.length>400){cells.push([x,y,w,h]);return;}
   const vert=w>h?(r()<0.82):(r()<0.18);
   const t=0.3+r()*0.4;
   if(vert){const cx2=x+w*t;cuts.push('M'+XYi(cx2,y)+'v'+I(h));split(x,y,w*t,h,d-1);split(cx2,y,w*(1-t),h,d-1);}
   else{const cy2=y+h*t;cuts.push('M'+XYi(x,cy2)+'h'+I(w));split(x,y,w,h*t,d-1);split(x,cy2,w,h*(1-t),d-1);}};
  split(30,26,452,404,D);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.05)}"/>`);
  if(p.fillCells!==false){const mine=c.token%Math.max(1,cells.length);
   for(let k=0;k<cells.length;k++){const q=cells[k];
    out.push(`<rect x="${I(q[0]+1)}" y="${I(q[1]+1)}" width="${I(q[2]-2)}" height="${I(q[3]-2)}" fill="${k===mine?c.accent:mix(c.bg,c.ink,0.06+0.4*(((k*53)%17)/17))}"/>`);}}
  out.push(`<path d="${cuts.join('')}" stroke="${c.ink}" stroke-width="1.4" fill="none" opacity="0.8"/>`);
  out.push(`<rect x="30" y="26" width="452" height="404" fill="none" stroke="${c.ink}" stroke-width="2"/>`);
  out.push(txt(30,454,cells.length+' PLATES  ·  '+cuts.length+' FRACTURES',{f:c.ink,s:9,ls:2.2,op:0.6}));
  out.push(foot(c,c.ink,480));
  return wrap(out.join(''),c.bg);}},

{id:'mycelium_reach',name:'Mycelium',fam:'EMERGENT',tier:1,
 note:'tips that wander and split, a colony reaching out from one point',
 params:[{k:'tips',l:'Starting tips',t:'range',min:3,max:14,d:7},{k:'nodes',l:'Branch marks',t:'toggle',d:true}],
 // varies: seed directions and the wander field are token derived, so the colony reaches elsewhere
 render(p,c){const out=[];const r=rng2(c,'my');const n=nz(c,'my2');
  const T=clamp(Math.round(p.tips||7),3,14);
  let tips=[];
  for(let i=0;i<T;i++){const th=(i/T)*Math.PI*2;
   tips.push({x:256+Math.cos(th)*18,y:230+Math.sin(th)*18,a:th});}
  const segs=[];const nodes=[];
  for(let step=0;step<70&&segs.length<1400;step++){
   const nx=[];
   for(const t of tips){
    const a=t.a+(n(t.x/80,t.y/80)-0.5)*0.9;
    const x2=t.x+Math.cos(a)*7,y2=t.y+Math.sin(a)*7;
    if(x2<14||x2>498||y2<14||y2>430)continue;
    segs.push([t.x,t.y,x2,y2]);
    nx.push({x:x2,y:y2,a:a});
    if(r()<0.06&&nx.length<44){nodes.push([x2,y2]);nx.push({x:x2,y:y2,a:a+(r()<0.5?-1:1)*0.8});}}
   tips=nx;if(!tips.length)break;}
  const ground=mix(c.bg,c.ink,0.9);
  out.push(`<rect width="512" height="512" fill="${ground}"/>`);
  const light=readable(ground,c.bg,c.accent);
  let d='';for(const s of segs)d+='M'+XYi(s[0],s[1])+'L'+XYi(s[2],s[3]);
  out.push(`<path d="${d}" stroke="${light}" stroke-width="0.9" fill="none" opacity="0.55" stroke-linecap="round"/>`);
  if(p.nodes!==false){let nd='';for(const q of nodes.slice(0,260))nd+=`<circle cx="${I(q[0])}" cy="${I(q[1])}" r="1.6"/>`;
   out.push(`<g fill="${c.accent}" opacity="0.85">${nd}</g>`);}
  out.push(`<circle cx="256" cy="230" r="9" fill="${c.accent}"/>`);
  out.push(txt(30,472,segs.length+' HYPHAE  ·  '+nodes.length+' BRANCHES',{f:light,s:9,ls:2.2,op:0.6}));
  const nm=(c.name||'MEMORY').toUpperCase();
  out.push(txt(30,496,nm,{f:light,fam:'a',w:700,s:fit(nm,250,0.62,17)}));
  out.push(txt(482,496,'NO '+pad3(c.token),{f:c.accent,s:12,an:'end',w:700}));
  return wrap(out.join(''),ground);}},

{id:'coral_edge',name:'Coral Edge',fam:'EMERGENT',tier:1,
 note:'a closed curve that keeps inserting points and pushing them apart until it has to fold',
 params:[{k:'steps',l:'Growth steps',t:'range',min:20,max:90,d:55},{k:'shade',l:'Shaded fill',t:'toggle',d:true}],
 // varies: initial jitter and the growth bias field are token seeded, so the folds land elsewhere
 render(p,c){const out=[];const r=rng2(c,'co');const n=nz(c,'co2');
  let pts=[];const N0=42;
  for(let i=0;i<N0;i++){const th=(i/N0)*Math.PI*2;const rad=54+r()*10;
   pts.push([256+Math.cos(th)*rad,224+Math.sin(th)*rad*0.92]);}
  const S=clamp(Math.round(p.steps||55),20,90);
  for(let s=0;s<S&&pts.length<290;s++){
   const nxt=[];
   for(let i=0;i<pts.length;i++){
    const a=pts[i],b=pts[(i+1)%pts.length];
    const dx=b[0]-a[0],dy=b[1]-a[1];const len=Math.hypot(dx,dy)||1;
    const ux=-dy/len,uy=dx/len;
    const gain=0.4+n(a[0]/90,a[1]/90)*1.5;
    nxt.push([a[0]+ux*gain*0.7,a[1]+uy*gain*0.7]);
    if(len>13&&pts.length+nxt.length<290)nxt.push([a[0]+dx*0.5+ux*gain,a[1]+dy*0.5+uy*gain]);}
   for(let i=0;i<nxt.length;i++){const q=nxt[i];
    const j=(i+Math.floor(nxt.length/2))%nxt.length;const o=nxt[j];
    const dd=Math.hypot(q[0]-o[0],q[1]-o[1]);
    if(dd<10&&dd>0.001){q[0]+=(q[0]-o[0])/dd*3;q[1]+=(q[1]-o[1])/dd*3;}
    q[0]=clamp(q[0],18,494);q[1]=clamp(q[1],18,424);}
   pts=nxt;}
  if(!pts.length)pts=[[256,224]];
  let d='M'+XYi(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length;i++)d+='L'+XYi(pts[i][0],pts[i][1]);
  d+='Z';
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  if(p.shade!==false){const gid=uid(c,'cog');
   out.push(`<defs>${radGrad(gid,[[0,c.accent,0.5],[1,c.ink,0.12]],0.5,0.45,0.6)}</defs>`);
   out.push(`<path d="${d}" fill="url(#${gid})"/>`);}
  out.push(`<path d="${d}" fill="none" stroke="${c.ink}" stroke-width="1.6" stroke-linejoin="round"/>`);
  out.push(plate(0,446,512,66,c.bg,0.94));
  out.push(txt(30,466,pts.length+' POINTS AFTER '+S+' STEPS',{f:c.ink,s:9,ls:2.2,op:0.6}));
  out.push(foot(c,c.ink,492));
  return wrap(out.join(''),c.bg);}},

// ================================================================ KINETIC
{id:'orbit_bodies',name:'Orbital Bodies',fam:'KINETIC',tier:3,
 note:'motion is SMIL, so it loops the same way forever; the still frame is the system at its starting phase and reads complete on its own',
 params:[{k:'rings',l:'Orbit rings',t:'toggle',d:true},{k:'period',l:'Base period',t:'range',min:6,max:40,d:18}],
 // varies: the number of bodies follows claims, and radii, phases and sizes follow the token
 render(p,c){const out=[];const r=rng2(c,'ob');
  const N=clamp(2+((c.claims||0)%9),2,10);
  const base=clamp(Number(p.period)||18,6,40);
  const ground=mix(c.bg,c.ink,0.9);
  out.push(`<rect width="512" height="512" fill="${ground}"/>`);
  const light=readable(ground,c.bg,c.accent);
  const cx=256,cy=228;
  out.push(`<circle cx="${cx}" cy="${cy}" r="20" fill="${c.accent}"/>`);
  for(let i=0;i<N;i++){
   const rad=44+i*(180/N)+r()*8;
   const ph=Math.floor(r()*360);
   const dur=F(base*Math.pow(rad/44,1.5)/3);
   const sz=F(3+r()*6);
   if(p.rings!==false)out.push(`<circle cx="${cx}" cy="${cy}" r="${F(rad)}" fill="none" stroke="${light}" stroke-width="0.8" opacity="0.28"/>`);
   out.push(`<g><animateTransform attributeName="transform" type="rotate" from="${ph} ${cx} ${cy}" to="${ph+360} ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/><circle cx="${F(cx+rad)}" cy="${cy}" r="${sz}" fill="${i===c.token%N?c.accent:light}" opacity="${i===c.token%N?1:0.8}"/></g>`);}
  out.push(plate(0,442,512,70,ground,0.9));
  out.push(txt(30,438,N+' BODIES  ·  '+(c.claims||0)+' CLAIMS',{f:light,s:9,ls:2.4,op:0.6}));
  out.push(foot(c,light,474));
  return wrap(out.join(''),ground);}},

{id:'pendulum_caught',name:'Pendulum Caught',fam:'KINETIC',tier:1,
 note:'a still of a swing, the ghosts are earlier positions rather than an animation',
 params:[{k:'ghosts',l:'Ghost frames',t:'range',min:3,max:14,d:9},{k:'arc',l:'Show arc',t:'toggle',d:true}],
 // varies: the caught angle and the damping both come from the token, so the swing is frozen elsewhere
 render(p,c){const out=[];
  const px=256,py=72,L=300;
  const amp=0.30+((c.token%13)/13)*0.55;
  const damp=0.80+((c.token%5)/5)*0.14;
  const G=clamp(Math.round(p.ghosts||9),3,14);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  out.push(`<rect x="146" y="60" width="220" height="12" fill="${c.ink}"/>`);
  if(p.arc!==false){let d='';
   for(let k=0;k<=40;k++){const a=-amp+(k/40)*2*amp;
    d+=(k?'L':'M')+XY(px+Math.sin(a)*L,py+Math.cos(a)*L);}
   out.push(`<path d="${d}" fill="none" stroke="${c.ink}" stroke-width="1" stroke-dasharray="4 5" opacity="0.4"/>`);}
  for(let k=G;k>=1;k--){
   const a=amp*Math.pow(damp,k)*Math.cos(k*0.9);
   const bx=px+Math.sin(a)*L,by=py+Math.cos(a)*L;
   const op=F(0.08+0.4*(1-k/G));
   out.push(`<line x1="${px}" y1="${py}" x2="${F(bx)}" y2="${F(by)}" stroke="${c.ink}" stroke-width="1" opacity="${op}"/>`);
   out.push(`<circle cx="${F(bx)}" cy="${F(by)}" r="14" fill="${c.ink}" opacity="${op}"/>`);}
  const a0=amp;const bx=px+Math.sin(a0)*L,by=py+Math.cos(a0)*L;
  out.push(`<line x1="${px}" y1="${py}" x2="${F(bx)}" y2="${F(by)}" stroke="${c.ink}" stroke-width="2.4"/>`);
  out.push(`<circle cx="${F(bx)}" cy="${F(by)}" r="19" fill="${c.accent}"/>`);
  out.push(txt(F(bx),F(by)+5,pad3(c.token),{f:readable(c.accent,c.bg,c.ink),s:13,an:'middle',w:700}));
  out.push(txt(30,444,'AMPLITUDE '+amp.toFixed(2)+' RAD  ·  DAMPING '+damp.toFixed(2),{f:c.ink,s:9,ls:2,op:0.6}));
  out.push(foot(c,c.ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'metronome_row',name:'Metronome Row',fam:'KINETIC',tier:3,
 note:'a polyrhythm that only closes after a long time; the still frame is a row of arms at their starting angles',
 params:[{k:'count',l:'Arms',t:'range',min:5,max:13,d:9},{k:'plinth',l:'Plinths',t:'toggle',d:true}],
 // varies: the slowest period and the phase offsets are token derived, so the row leans differently
 render(p,c){const out=[];const N=clamp(Math.round(p.count||9),5,13);
  const slow=5+((c.token%9)/9)*4;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  const w=440/N,ox=36;
  for(let i=0;i<N;i++){
   const bx=ox+i*w+w/2,by=396;
   const dur=F(slow-(i*slow*0.045));
   const arm=Math.min(150,w*3.2);
   if(p.plinth!==false)out.push(`<rect x="${F(bx-w*0.34)}" y="396" width="${F(w*0.68)}" height="26" rx="3" fill="${c.ink}" opacity="0.85"/>`);
   out.push(`<g transform="translate(${F(bx)} ${by})"><g><animateTransform attributeName="transform" type="rotate" values="-26;26;-26" keyTimes="0;0.5;1" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1"/><line x1="0" y1="0" x2="0" y2="${F(-arm)}" stroke="${c.ink}" stroke-width="3"/><circle cx="0" cy="${F(-arm)}" r="${F(5+w*0.06)}" fill="${i===c.token%N?c.accent:c.ink}"/></g></g>`);}
  out.push(`<line x1="26" y1="422" x2="486" y2="422" stroke="${c.ink}" stroke-width="2"/>`);
  out.push(txt(30,450,N+' ARMS  ·  SLOWEST '+slow.toFixed(1)+'S',{f:c.ink,s:9,ls:2.2,op:0.6}));
  out.push(foot(c,c.ink,478));
  return wrap(out.join(''),c.bg);}},

{id:'standing_wave',name:'Standing Wave',fam:'KINETIC',tier:3,
 note:'a string driven at a fixed mode; the still frame is the string at full extension with the nodes marked',
 params:[{k:'mode',l:'Mode, 0 is automatic',t:'range',min:0,max:8,d:0},{k:'nodes',l:'Mark nodes',t:'toggle',d:true}],
 // varies: the mode number and the amplitude follow the token when Mode is left at zero
 render(p,c){const out=[];
  const M=(Math.round(p.mode)||0)>0?clamp(Math.round(p.mode),1,8):(1+(c.token%7));
  const A=34+((c.token%11)/11)*46;
  const y0=236,x0=36,x1=476;
  const shape=(k)=>{let d='';
   for(let i=0;i<=64;i++){const t=i/64;const x=x0+t*(x1-x0);
    const y=y0+Math.sin(t*Math.PI*M)*A*k;
    d+=(i?'L':'M')+XY(x,y);}
   return d;};
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.05)}"/>`);
  out.push(`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="${c.ink}" stroke-width="0.8" opacity="0.35" stroke-dasharray="3 5"/>`);
  out.push(`<path d="${shape(1)}" fill="none" stroke="${c.ink}" stroke-width="0.9" opacity="0.2"/>`);
  out.push(`<path d="${shape(-1)}" fill="none" stroke="${c.ink}" stroke-width="0.9" opacity="0.2"/>`);
  const dur=F(1.4+(c.token%7)*0.22);
  out.push(`<path fill="none" stroke="${c.accent}" stroke-width="3" stroke-linecap="round" d="${shape(1)}"><animate attributeName="d" values="${shape(1)};${shape(0)};${shape(-1)};${shape(0)};${shape(1)}" dur="${dur}s" repeatCount="indefinite"/></path>`);
  if(p.nodes!==false)for(let k=0;k<=M;k++){const x=x0+(k/M)*(x1-x0);
   out.push(`<circle cx="${F(x)}" cy="${y0}" r="4" fill="${c.ink}"/>`);}
  out.push(`<rect x="${x0-10}" y="${y0-60}" width="10" height="120" fill="${c.ink}"/>`);
  out.push(`<rect x="${x1}" y="${y0-60}" width="10" height="120" fill="${c.ink}"/>`);
  out.push(txt(30,392,'MODE '+M+'  ·  '+(M+1)+' NODES',{f:c.ink,s:10,ls:2.4,op:0.7}));
  out.push(foot(c,c.ink,466));
  return wrap(out.join(''),c.bg);}},

{id:'gear_drive',name:'Gear Drive',fam:'KINETIC',tier:3,
 note:'ratios are real, so the small wheel turns faster; the still frame is a meshed train at rest',
 params:[{k:'count',l:'Wheels',t:'range',min:3,max:6,d:4},{k:'spokes',l:'Spokes',t:'toggle',d:true}],
 // varies: tooth counts come from wallet bytes and the token, so the train has different ratios
 render(p,c){const out=[];const wb=wbytes(c);
  const N=clamp(Math.round(p.count||4),3,6);
  const ground=mix(c.bg,c.ink,0.06);
  out.push(`<rect width="512" height="512" fill="${ground}"/>`);
  let x=110,y=210,dir=1;
  const teethOf=(i)=>10+((wb[i]+c.token*3)%16);
  const g=[];
  for(let i=0;i<N;i++){const t=teethOf(i);const rad=t*3.1;
   g.push({x:x,y:y,t:t,r:rad,dir:dir});
   const nt=teethOf(i+1),nr=nt*3.1;
   const gap=rad+nr;const ang=(i%2?-0.5:0.5);
   x+=Math.cos(ang)*gap;y+=Math.sin(ang)*gap;dir=-dir;}
  for(let i=0;i<g.length;i++){const q=g[i];
   if(q.x-q.r<8||q.x+q.r>504||q.y-q.r<8||q.y+q.r>420)continue;
   const dur=F(2.4*q.t/12);
   let teeth='';
   for(let k=0;k<q.t;k++){const a=(k/q.t)*Math.PI*2;
    teeth+=`<rect x="${F(q.r-2)}" y="-3.4" width="7" height="6.8" rx="1.4" transform="rotate(${F(a*180/Math.PI)})"/>`;}
   let sp='';
   if(p.spokes!==false)for(let k=0;k<5;k++){const a=(k/5)*Math.PI*2;
    sp+=`<line x1="0" y1="0" x2="${F(Math.cos(a)*(q.r-6))}" y2="${F(Math.sin(a)*(q.r-6))}" stroke="${ground}" stroke-width="4"/>`;}
   const col=i===c.token%g.length?c.accent:c.ink;
   out.push(`<g transform="translate(${F(q.x)} ${F(q.y)})"><g><animateTransform attributeName="transform" type="rotate" from="0" to="${q.dir>0?360:-360}" dur="${dur}s" repeatCount="indefinite"/><circle r="${F(q.r)}" fill="${col}"/><g fill="${col}">${teeth}</g>${sp}<circle r="${F(q.r*0.22)}" fill="${ground}"/></g></g>`);
   out.push(txt(F(q.x),F(q.y+q.r+16),q.t+'T',{f:c.ink,s:9,ls:1.4,an:'middle',op:0.7}));}
  out.push(plate(0,442,512,70,ground,0.94));
  out.push(foot(c,c.ink,472));
  return wrap(out.join(''),ground);}},

{id:'tide_line',name:'Tide Line',fam:'KINETIC',tier:3,
 note:'the mean level is the hour the memory was kept, fixed forever; the swell on top is the only thing that moves',
 params:[{k:'marks',l:'Gauge marks',t:'toggle',d:true},{k:'swell',l:'Swell',t:'range',min:2,max:22,d:10}],
 // varies: the mean water line follows the kept hour and the wave phases follow the token
 render(p,c){const out=[];const h=hourOf(c);const day=daylight(h);
  const S=clamp(Number(p.swell)||10,2,22);
  const level=170+Math.cos((h/24)*Math.PI*2)*90;
  const sky=mix(c.bg,day.sky,0.42);
  out.push(`<rect width="512" height="512" fill="${sky}"/>`);
  const water=mix(c.accent,c.ink,0.32);
  for(let k=0;k<3;k++){
   const amp=S*(1-k*0.25),off=level+k*16;
   let d='M-40 '+F(off);
   for(let i=0;i<=24;i++){const x=-40+i*26;
    d+='L'+XY(x,off+Math.sin(i*0.8+k*1.7+c.token*0.4)*amp);}
   d+='L560 512L-40 512Z';
   out.push(`<path d="${d}" fill="${water}" opacity="${F(0.32+k*0.22)}"><animateTransform attributeName="transform" type="translate" values="0 0;${F(-26)} 0;0 0" dur="${F(5+k*2.4)}s" repeatCount="indefinite"/></path>`);}
  if(p.marks!==false){out.push(`<rect x="428" y="60" width="14" height="400" fill="${c.ink}" opacity="0.8"/>`);
   for(let k=0;k<=10;k++){const y=60+k*40;
    out.push(`<line x1="418" y1="${y}" x2="442" y2="${y}" stroke="${c.ink}" stroke-width="${k%5?1:2}" opacity="0.8"/>`);}
   out.push(`<line x1="404" y1="${F(level)}" x2="456" y2="${F(level)}" stroke="${c.accent}" stroke-width="3"/>`);}
  out.push(txt(30,90,hhmm(c),{f:c.ink,fam:'a',w:700,s:46}));
  out.push(txt(30,114,'MEAN LEVEL AT THE HOUR KEPT',{f:c.ink,s:9,ls:2.4,op:0.6}));
  out.push(foot(c,readable(water,c.bg,c.ink),476));
  return wrap(out.join(''),sky);}},

{id:'ribbon_travel',name:'Ribbon Travel',fam:'KINETIC',tier:3,
 note:'a dash travelling a fixed path; the still frame is the ribbon itself, which is the actual drawing',
 params:[{k:'loops',l:'Ribbons',t:'range',min:1,max:5,d:3},{k:'speed',l:'Travel',t:'range',min:3,max:20,d:9}],
 // varies: the ribbon path is drawn from a token seeded field, so the route is different every time
 render(p,c){const out=[];const n=nz(c,'rb');
  const L=clamp(Math.round(p.loops||3),1,5);
  const sp=clamp(Number(p.speed)||9,3,20);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.05)}"/>`);
  for(let k=0;k<L;k++){
   const d=stream(n,60+k*100,60+k*70,54,11,150,2);
   out.push(`<path d="${d}" fill="none" stroke="${c.ink}" stroke-width="${F(9-k*1.4)}" opacity="0.16" stroke-linecap="round"/>`);
   out.push(`<path d="${d}" fill="none" stroke="${c.accent}" stroke-width="${F(4-k*0.5)}" stroke-linecap="round" stroke-dasharray="46 900"><animate attributeName="stroke-dashoffset" from="946" to="0" dur="${F(sp+k*2)}s" repeatCount="indefinite"/></path>`);}
  out.push(plate(0,440,512,72,c.bg,0.92));
  out.push(txt(30,432,L+' ROUTES THROUGH ONE FIELD',{f:c.ink,s:9,ls:2.6,op:0.55}));
  out.push(foot(c,c.ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'drip_column',name:'Drip Column',fam:'KINETIC',tier:3,
 note:'drops released on a fixed rhythm; the still frame is a column with the drops caught at their release heights',
 params:[{k:'lanes',l:'Lanes',t:'range',min:4,max:12,d:8},{k:'pool',l:'Pool',t:'toggle',d:true}],
 // varies: lane spacing, drop sizes and the fall periods are all token seeded
 render(p,c){const out=[];const r=rng2(c,'dc');
  const N=clamp(Math.round(p.lanes||8),4,12);
  const ground=mix(c.bg,c.ink,0.07);
  out.push(`<rect width="512" height="512" fill="${ground}"/>`);
  out.push(`<rect x="26" y="52" width="460" height="14" fill="${c.ink}"/>`);
  for(let i=0;i<N;i++){const x=26+((i+0.5)/N)*460;
   const dur=F(1.6+r()*2.6);const dly=F(r()*2.4);const rr=F(3+r()*4);
   out.push(`<line x1="${F(x)}" y1="66" x2="${F(x)}" y2="404" stroke="${c.ink}" stroke-width="0.7" opacity="0.2"/>`);
   out.push(`<circle cx="${F(x)}" cy="72" r="${rr}" fill="${i===c.token%N?c.accent:c.ink}"><animate attributeName="cy" values="72;404" dur="${dur}s" begin="-${dly}s" repeatCount="indefinite"/><animate attributeName="r" values="${rr};${F(rr*0.7)}" dur="${dur}s" begin="-${dly}s" repeatCount="indefinite"/></circle>`);
   out.push(`<circle cx="${F(x)}" cy="404" r="2" fill="${c.accent}" opacity="0.5"><animate attributeName="r" values="2;16;2" dur="${dur}s" begin="-${dly}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.5;0;0" dur="${dur}s" begin="-${dly}s" repeatCount="indefinite"/></circle>`);}
  if(p.pool!==false)out.push(`<rect x="26" y="404" width="460" height="26" fill="${c.accent}" opacity="0.3"/>`);
  out.push(`<line x1="26" y1="404" x2="486" y2="404" stroke="${c.ink}" stroke-width="2"/>`);
  out.push(foot(c,c.ink,464));
  return wrap(out.join(''),ground);}},

// ================================================================ PHYSICS
{id:'spring_lattice',name:'Lattice Under Load',fam:'PHYSICS',tier:1,
 note:'a spring grid relaxed under a single load, coloured by strain rather than by taste',
 params:[{k:'grid',l:'Grid',t:'range',min:8,max:18,d:13},{k:'strain',l:'Colour by strain',t:'toggle',d:true}],
 // varies: the load lands in a different cell per token, so the whole lattice bends elsewhere
 render(p,c){const out=[];const G=clamp(Math.round(p.grid||13),8,18);
  const lx=0.2+((c.token%7)/7)*0.6,ly=0.2+((c.token%5)/5)*0.55;
  const load=26+(c.token%9)*4;
  const P=[];const step=420/(G-1);
  for(let j=0;j<G;j++)for(let i=0;i<G;i++){
   const u=i/(G-1),v=j/(G-1);
   const d=Math.hypot(u-lx,v-ly);
   const sag=load*Math.exp(-d*d*9);
   const edge=Math.min(u,v,1-u,1-v);
   P.push({x:46+i*step,y:26+j*step+sag*Math.min(1,edge*4),s:sag});}
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  const buckets=['','','',''];
  const put=(a,b)=>{const s=(a.s+b.s)/2;const k=clamp(Math.floor(s/load*4),0,3);
   buckets[k]+='M'+XY(a.x,a.y)+'L'+XY(b.x,b.y);};
  for(let j=0;j<G;j++)for(let i=0;i<G;i++){
   const a=P[j*G+i];
   if(i<G-1)put(a,P[j*G+i+1]);
   if(j<G-1)put(a,P[(j+1)*G+i]);}
  for(let k=0;k<4;k++){const col=p.strain!==false?mix(c.ink,c.accent,k/3):c.ink;
   out.push(`<path d="${buckets[k]}" stroke="${col}" stroke-width="${F(0.8+k*0.5)}" fill="none" opacity="${F(0.4+k*0.18)}"/>`);}
  let dots='';
  for(const q of P)dots+=`<circle cx="${F(q.x)}" cy="${F(q.y)}" r="1.6"/>`;
  out.push(`<g fill="${c.ink}" opacity="0.55">${dots}</g>`);
  out.push(`<circle cx="${F(46+lx*420)}" cy="${F(26+ly*420+load)}" r="9" fill="${c.accent}"/>`);
  out.push(plate(0,458,512,54,c.bg,0.94));
  out.push(txt(30,452,'LOAD '+load+' AT '+lx.toFixed(2)+' / '+ly.toFixed(2),{f:c.ink,s:9,ls:2,op:0.6}));
  out.push(foot(c,c.ink,486));
  return wrap(out.join(''),c.bg);}},

{id:'catenary_span',name:'Catenary Span',fam:'PHYSICS',tier:1,
 note:'a cable hanging under its own weight, not a parabola drawn to look like one',
 params:[{k:'hangers',l:'Hangers',t:'range',min:6,max:28,d:16},{k:'deck',l:'Deck',t:'toggle',d:true}],
 // varies: the sag constant and the tower heights follow the token, so the curve hangs differently
 render(p,c){const out=[];
  const a=52+((c.token%13)/13)*70;
  const x0=66,x1=446,deck=372;
  const top=120+((c.token%7)/7)*50;
  const cat=(x)=>{const t=(x-(x0+x1)/2)/a;return top+a*(Math.cosh(t)-1);};
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  let d='';
  for(let i=0;i<=60;i++){const x=x0+(i/60)*(x1-x0);d+=(i?'L':'M')+XY(x,cat(x));}
  const H=clamp(Math.round(p.hangers||16),6,28);
  let hd='';
  for(let i=1;i<H;i++){const x=x0+(i/H)*(x1-x0);const y=cat(x);
   if(y<deck)hd+='M'+XY(x,y)+'L'+XY(x,deck);}
  out.push(`<path d="${hd}" stroke="${c.ink}" stroke-width="1.1" fill="none" opacity="0.55"/>`);
  out.push(`<path d="${d}" fill="none" stroke="${c.ink}" stroke-width="3.4" stroke-linecap="round"/>`);
  out.push(`<rect x="${x0-10}" y="${F(cat(x0))}" width="12" height="${F(deck-cat(x0)+30)}" fill="${c.ink}"/>`);
  out.push(`<rect x="${x1-2}" y="${F(cat(x1))}" width="12" height="${F(deck-cat(x1)+30)}" fill="${c.ink}"/>`);
  if(p.deck!==false){out.push(`<rect x="30" y="${deck}" width="452" height="10" fill="${c.accent}"/>`);
   out.push(`<rect x="30" y="${deck+10}" width="452" height="4" fill="${c.ink}" opacity="0.4"/>`);}
  out.push(txt(30,428,'SAG CONSTANT '+a.toFixed(1)+'  ·  '+H+' HANGERS',{f:c.ink,s:9,ls:2,op:0.6}));
  out.push(foot(c,c.ink,470));
  return wrap(out.join(''),c.bg);}},

{id:'domino_row',name:'Domino Row',fam:'PHYSICS',tier:1,
 note:'the fall front sits where the claim ratio puts it, so a full drop shows a fully toppled row',
 params:[{k:'count',l:'Dominoes',t:'range',min:10,max:30,d:20},{k:'shadow',l:'Shadows',t:'toggle',d:true}],
 // varies: the fall front follows claims against supply, and the lean jitter follows the token
 render(p,c){const out=[];const r=rng2(c,'dm');
  const N=clamp(Math.round(p.count||20),10,30);
  const front=fillRatio(c)*N;
  const base=396,w=440/N;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  for(let i=0;i<N;i++){
   const x=36+i*w+w/2;
   const t=clamp(front-i,0,1);
   const ang=t*84*(1+(r()-0.5)*0.06);
   const h=Math.min(84,w*3.4),tw=Math.max(5,w*0.42);
   const col=i<Math.floor(front)?c.accent:c.ink;
   if(p.shadow!==false&&ang>2)out.push(`<ellipse cx="${F(x+ang*0.5)}" cy="${base+3}" rx="${F(h*0.4*(ang/84))}" ry="3" fill="${c.ink}" opacity="0.16"/>`);
   out.push(`<g transform="translate(${F(x)} ${base}) rotate(${F(ang)})"><rect x="${F(-tw/2)}" y="${F(-h)}" width="${F(tw)}" height="${F(h)}" rx="1.5" fill="${col}"/><circle cx="0" cy="${F(-h*0.72)}" r="${F(tw*0.16)}" fill="${c.bg}" opacity="0.8"/><circle cx="0" cy="${F(-h*0.3)}" r="${F(tw*0.16)}" fill="${c.bg}" opacity="0.8"/></g>`);}
  out.push(`<line x1="26" y1="${base}" x2="486" y2="${base}" stroke="${c.ink}" stroke-width="2"/>`);
  out.push(txt(30,428,(c.claims||0)+' OF '+(c.total||'OPEN')+' FALLEN',{f:c.ink,s:10,ls:2.2,op:0.7}));
  out.push(foot(c,c.ink,470));
  return wrap(out.join(''),c.bg);}},

{id:'balance_beam',name:'Balance',fam:'PHYSICS',tier:1,
 note:'claimed on one pan and unclaimed on the other, the beam tilts to whichever is heavier',
 params:[{k:'pans',l:'Pan style',t:'select',o:['bowl','plate','basket'],d:'bowl'},{k:'weights',l:'Show weights',t:'toggle',d:true}],
 // varies: the tilt is set by claims against supply, and the stone scatter in each pan is token seeded
 render(p,c){const out=[];const r=rng2(c,'bl');
  const got=c.claims||0,left=Math.max(0,(c.total||0)-got);
  const tot=Math.max(1,got+left);
  const tilt=clamp(((got-left)/tot)*17,-17,17);
  const px=256,py=170,arm=160;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  out.push(`<rect x="${px-7}" y="${py}" width="14" height="230" fill="${c.ink}"/>`);
  out.push(`<path d="M${px-64} 400L${px+64} 400L${px+34} 416L${px-34} 416Z" fill="${c.ink}"/>`);
  const rad=tilt*Math.PI/180;
  const L=[px-Math.cos(rad)*arm,py-Math.sin(rad)*arm],R=[px+Math.cos(rad)*arm,py+Math.sin(rad)*arm];
  out.push(`<line x1="${F(L[0])}" y1="${F(L[1])}" x2="${F(R[0])}" y2="${F(R[1])}" stroke="${c.ink}" stroke-width="6" stroke-linecap="round"/>`);
  out.push(`<circle cx="${px}" cy="${py}" r="11" fill="${c.accent}"/>`);
  const pan=(x,y,n,col,label)=>{let s='';
   s+=`<line x1="${F(x)}" y1="${F(y)}" x2="${F(x)}" y2="${F(y+58)}" stroke="${c.ink}" stroke-width="1.4"/>`;
   if(p.pans==='plate')s+=`<rect x="${F(x-50)}" y="${F(y+58)}" width="100" height="7" fill="${c.ink}"/>`;
   else if(p.pans==='basket')s+=`<path d="M${F(x-46)} ${F(y+58)}L${F(x+46)} ${F(y+58)}L${F(x+32)} ${F(y+96)}L${F(x-32)} ${F(y+96)}Z" fill="none" stroke="${c.ink}" stroke-width="2.4"/>`;
   else s+=`<path d="M${F(x-50)} ${F(y+58)}A50 34 0 0 0 ${F(x+50)} ${F(y+58)}Z" fill="${c.ink}" opacity="0.9"/>`;
   if(p.weights!==false){const k=clamp(Math.round(n/Math.max(1,tot)*22),0,22);
    for(let i=0;i<k;i++)s+=`<circle cx="${F(x-34+r()*68)}" cy="${F(y+48-r()*20)}" r="${F(3+r()*3)}" fill="${col}"/>`;}
   s+=txt(F(x),F(y+124),label,{f:c.ink,s:10,ls:1.8,an:'middle',op:0.75});
   return s;};
  out.push(pan(L[0],L[1],got,c.accent,got+' KEPT'));
  out.push(pan(R[0],R[1],left,c.ink,(c.total?left+' OPEN':'OPEN')));
  out.push(foot(c,c.ink,466));
  return wrap(out.join(''),c.bg);}},

{id:'stacked_cairn',name:'Cairn',fam:'PHYSICS',tier:1,
 note:'stones stacked until the centre of mass leaves the base, and the plumb line is drawn honestly',
 params:[{k:'stones',l:'Stones',t:'range',min:4,max:14,d:8},{k:'plumb',l:'Plumb line',t:'toggle',d:true}],
 // varies: stone widths and offsets are token seeded, so the stack leans a different way
 render(p,c){const out=[];const r=rng2(c,'cn');
  const N=clamp(Math.round(p.stones||8),4,14);
  const base=418;let y=base;let cxn=256;
  const st=[];let sw=0,sx=0;
  for(let i=0;i<N;i++){
   const w=Math.max(30,132-i*(90/N)+(r()-0.5)*26);
   const h=Math.max(16,34-i*1.2+(r()-0.5)*8);
   cxn+=(r()-0.5)*(w*0.22);
   y-=h;
   st.push({x:cxn,y:y,w:w,h:h});
   sw+=w*h;sx+=cxn*w*h;}
  const com=sw?sx/sw:256;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  for(let i=0;i<st.length;i++){const s=st[i];
   out.push(`<ellipse cx="${F(s.x)}" cy="${F(s.y+s.h/2)}" rx="${F(s.w/2)}" ry="${F(s.h/2)}" fill="${i===st.length-1?c.accent:mix(c.ink,c.bg,i/st.length*0.35)}"/>`);
   out.push(`<ellipse cx="${F(s.x-s.w*0.14)}" cy="${F(s.y+s.h*0.34)}" rx="${F(s.w*0.2)}" ry="${F(s.h*0.2)}" fill="${c.bg}" opacity="0.14"/>`);}
  out.push(`<ellipse cx="256" cy="${base+6}" rx="150" ry="12" fill="${c.ink}" opacity="0.18"/>`);
  out.push(`<line x1="80" y1="${base}" x2="432" y2="${base}" stroke="${c.ink}" stroke-width="2"/>`);
  if(p.plumb!==false){out.push(`<line x1="${F(com)}" y1="60" x2="${F(com)}" y2="${base}" stroke="${c.accent}" stroke-width="1" stroke-dasharray="4 5" opacity="0.8"/>`);
   out.push(`<circle cx="${F(com)}" cy="${F(base)}" r="4" fill="${c.accent}"/>`);
   out.push(txt(F(com)+8,74,'CENTRE OF MASS',{f:c.ink,s:8,ls:1.6,op:0.6}));}
  out.push(txt(30,452,N+' STONES  ·  LEAN '+F(com-256)+'PX',{f:c.ink,s:9,ls:2,op:0.6}));
  out.push(foot(c,c.ink,480));
  return wrap(out.join(''),c.bg);}},

{id:'pulley_load',name:'Pulley Load',fam:'PHYSICS',tier:1,
 note:'the mechanical advantage is the number of rope falls, and the weight hangs at the height that implies',
 params:[{k:'falls',l:'Rope falls',t:'range',min:2,max:6,d:3},{k:'ticks',l:'Height scale',t:'toggle',d:true}],
 // varies: the number of falls and the load height both step with the token
 render(p,c){const out=[];
  const NF=clamp(Math.round(p.falls||3),2,6);
  const lift=fillRatio(c);
  const top=92,bot=364;
  const ly=bot-lift*(bot-top-60);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  out.push(`<rect x="90" y="66" width="332" height="12" fill="${c.ink}"/>`);
  let rope='';
  for(let i=0;i<NF;i++){
   const x=150+i*(212/Math.max(1,NF-1));
   out.push(`<circle cx="${F(x)}" cy="${top}" r="15" fill="${c.ink}"/><circle cx="${F(x)}" cy="${top}" r="5" fill="${c.bg}"/>`);
   if(i<NF-1){const x2=150+(i+0.5)*(212/Math.max(1,NF-1));
    out.push(`<circle cx="${F(x2)}" cy="${F(ly-26)}" r="13" fill="${c.ink}"/><circle cx="${F(x2)}" cy="${F(ly-26)}" r="4" fill="${c.bg}"/>`);
    rope+='M'+XY(x,top)+'L'+XY(x2,ly-26)+'L'+XY(150+(i+1)*(212/Math.max(1,NF-1)),top);}}
  out.push(`<path d="${rope}" stroke="${c.ink}" stroke-width="2" fill="none"/>`);
  out.push(`<line x1="150" y1="${top}" x2="150" y2="${F(ly-26)}" stroke="${c.ink}" stroke-width="2"/>`);
  out.push(`<line x1="${F(150+212)}" y1="${top}" x2="${F(150+212)}" y2="440" stroke="${c.accent}" stroke-width="2.4"/>`);
  out.push(`<circle cx="${F(150+212)}" cy="440" r="9" fill="${c.accent}"/>`);
  out.push(`<rect x="196" y="${F(ly)}" width="120" height="58" rx="4" fill="${c.ink}"/>`);
  out.push(txt(256,F(ly)+36,pad3(c.token),{f:c.bg,s:22,an:'middle',w:700}));
  if(p.ticks!==false)for(let k=0;k<=10;k++){const y=top+(k/10)*(bot-top);
   out.push(`<line x1="70" y1="${F(y)}" x2="${k%5?82:90}" y2="${F(y)}" stroke="${c.ink}" stroke-width="1" opacity="0.6"/>`);}
  out.push(txt(30,470,'ADVANTAGE '+NF+' TO 1  ·  LIFT '+Math.round(lift*100)+' PERCENT',{f:c.ink,s:9,ls:2,op:0.65}));
  out.push(txt(482,470,(c.name||'MEMORY').toUpperCase().slice(0,20),{f:c.accent,s:11,an:'end',w:700}));
  return wrap(out.join(''),c.bg);}},

{id:'water_level',name:'One Level',fam:'PHYSICS',tier:1,
 note:'connected vessels of different shapes, and the water ignores every one of them and finds one line',
 params:[{k:'vessels',l:'Vessels',t:'range',min:3,max:7,d:5},{k:'meniscus',l:'Meniscus',t:'toggle',d:true}],
 // varies: vessel widths and the shared level are token derived, so the row reads differently every time
 render(p,c){const out=[];const r=rng2(c,'wl');
  const N=clamp(Math.round(p.vessels||5),3,7);
  const level=180+((c.token%11)/11)*130;
  const base=402;
  const water=mix(c.accent,c.ink,0.2);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  const slot=440/N;
  for(let i=0;i<N;i++){
   const cx2=36+i*slot+slot/2;
   const wTop=18+r()*(slot*0.5),wBot=18+r()*(slot*0.5);
   const topY=90+r()*50;
   const lx=(y)=>cx2-(wBot+(wTop-wBot)*clamp((base-y)/(base-topY),0,1));
   const rx=(y)=>cx2+(wBot+(wTop-wBot)*clamp((base-y)/(base-topY),0,1));
   let body='M'+XY(lx(topY),topY);
   for(let k=1;k<=8;k++){const y=topY+(k/8)*(base-topY);body+='L'+XY(lx(y),y);}
   for(let k=8;k>=0;k--){const y=topY+(k/8)*(base-topY);body+='L'+XY(rx(y),y);}
   body+='Z';
   out.push(`<path d="${body}" fill="${c.bg}" stroke="${c.ink}" stroke-width="2"/>`);
   let wet='M'+XY(lx(level),level);
   for(let k=0;k<=6;k++){const y=level+(k/6)*(base-level);wet+='L'+XY(lx(y),y);}
   for(let k=6;k>=0;k--){const y=level+(k/6)*(base-level);wet+='L'+XY(rx(y),y);}
   wet+='Z';
   if(level<base)out.push(`<path d="${wet}" fill="${water}" opacity="0.72"/>`);
   if(p.meniscus!==false&&level<base)out.push(`<path d="M${XY(lx(level),level)}Q${XY(cx2,level-4)} ${XY(rx(level),level)}" stroke="${c.accent}" stroke-width="2" fill="none"/>`);}
  out.push(`<rect x="26" y="${base}" width="460" height="12" fill="${c.ink}"/>`);
  out.push(`<line x1="0" y1="${F(level)}" x2="512" y2="${F(level)}" stroke="${c.accent}" stroke-width="0.8" stroke-dasharray="6 8" opacity="0.6"/>`);
  out.push(foot(c,c.ink,462));
  return wrap(out.join(''),c.bg);}},

// ============================================================ INTERACTIVE
{id:'hover_coordinates',name:'Coordinates Under The Field',fam:'INTERACTIVE',tier:3,
 note:'hover reveals the coordinate plate; without a pointer, and inside an img, this is a finished contour field with a survey mark',
 params:[{k:'lines',l:'Contours',t:'range',min:6,max:16,d:10},{k:'mark',l:'Survey mark',t:'toggle',d:true}],
 // varies: the terrain seed is token derived and the mark sits at the event coordinates
 render(p,c){const out=[];const a=nz(c,'hc');const g=geoOf(c);
  const H=(i,j)=>{const u=i/36,v=j/32;return clamp(a(u*2.6,v*2.6)*0.75+a(u*6.4,v*6.4)*0.25,0,1);};
  const L=clamp(Math.round(p.lines||10),6,16);
  const lv=[];for(let k=1;k<L;k++)lv.push(0.16+(k/L)*0.64);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  out.push(contours(H,26,26,460,400,36,32,lv,c.ink,1,0.5));
  const mx=26+((g.lon+180)/360)*460,my=26+((90-g.lat)/180)*400;
  if(p.mark!==false){out.push(`<circle cx="${F(mx)}" cy="${F(my)}" r="9" fill="none" stroke="${c.accent}" stroke-width="2"/>`);
   out.push(`<line x1="${F(mx-16)}" y1="${F(my)}" x2="${F(mx+16)}" y2="${F(my)}" stroke="${c.accent}" stroke-width="1.4"/>`);
   out.push(`<line x1="${F(mx)}" y1="${F(my-16)}" x2="${F(mx)}" y2="${F(my+16)}" stroke="${c.accent}" stroke-width="1.4"/>`);}
  const hid=uid(c,'hov');
  const reveal=plate(26,352,460,74,c.ink,0.94)
   +txt(42,382,coordLabel(g),{f:c.bg,s:15,ls:2,w:700})
   +txt(42,406,(g.real?'SURVEYED':'ESTIMATED')+'  ·  '+(c.place||'PLACE UNRECORDED').toUpperCase(),{f:c.bg,s:9,ls:2.4,op:0.75});
  out.push(hoverable(reveal,'.'+hid+'{opacity:0}svg:hover .'+hid+'{opacity:1}',hid));
  out.push(plate(0,436,512,76,c.bg,0.94));
  out.push(foot(c,c.ink,470));
  return wrap(out.join(''),c.bg);}},

{id:'hover_xray',name:'Field Under The Skin',fam:'INTERACTIVE',tier:3,
 note:'hover fades the solid down to show the field that generated it; as a still it is the solid, which is the piece',
 params:[{k:'sites',l:'Cells',t:'range',min:10,max:32,d:18},{k:'skeleton',l:'Skeleton weight',t:'range',min:1,max:4,d:2}],
 // varies: the site scatter is token seeded, so both the solid and the skeleton under it change
 render(p,c){const out=[];const r=rng2(c,'hx');
  const N=clamp(Math.round(p.sites||18),10,32);const S=[];
  for(let i=0;i<N;i++)S.push([40+r()*432,34+r()*372]);
  const RES=48,cw=432/RES,ch=372/RES;
  const own=new Int16Array(RES*RES);
  for(let j=0;j<RES;j++)for(let i=0;i<RES;i++){
   const x=40+i*cw,y=34+j*ch;let b=0,bd=1e9;
   for(let k=0;k<N;k++){const dx=S[k][0]-x,dy=S[k][1]-y;const d=dx*dx+dy*dy;if(d<bd){bd=d;b=k;}}
   own[j*RES+i]=b;}
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.05)}"/>`);
  const paths=new Array(N).fill('');
  for(let j=0;j<RES;j++){let i=0;
   while(i<RES){const o=own[j*RES+i];let e=i+1;
    while(e<RES&&own[j*RES+e]===o)e++;
    paths[o]+=cellD(40+i*cw,34+j*ch,(e-i)*cw+0.6,ch+0.6);i=e;}}
  const hid=uid(c,'hov');
  let solid='';
  for(let k=0;k<N;k++)solid+=`<path d="${paths[k]}" fill="${k===c.token%N?c.accent:mix(c.bg,c.ink,0.12+0.6*(((k*29)%N)/N))}"/>`;
  let bones='';
  for(let k=0;k<N;k++)for(let m=k+1;m<N;m++){
   const d=Math.hypot(S[k][0]-S[m][0],S[k][1]-S[m][1]);
   if(d<110)bones+='M'+XY(S[k][0],S[k][1])+'L'+XY(S[m][0],S[m][1]);}
  out.push(`<path d="${bones}" stroke="${c.ink}" stroke-width="${clamp(Number(p.skeleton)||2,1,4)}" fill="none" opacity="0.5"/>`);
  let dots='';for(const q of S)dots+=`<circle cx="${F(q[0])}" cy="${F(q[1])}" r="3.4"/>`;
  out.push(`<g fill="${c.accent}">${dots}</g>`);
  out.push(hoverable(solid,'.'+hid+'{opacity:1}svg:hover .'+hid+'{opacity:0.12}',hid));
  out.push(plate(0,428,512,84,c.bg,0.94));
  out.push(txt(30,424,N+' CELLS OVER ONE SKELETON',{f:c.ink,s:9,ls:2.4,op:0.55}));
  out.push(foot(c,c.ink,466));
  return wrap(out.join(''),c.bg);}},

{id:'hover_cell_lift',name:'Lift',fam:'INTERACTIVE',tier:3,
 note:'hover lifts the whole plate a little; the still is an isometric block field standing on its own',
 params:[{k:'grid',l:'Grid',t:'range',min:5,max:10,d:7},{k:'height',l:'Relief',t:'range',min:10,max:60,d:34}],
 // varies: block heights come from a token seeded field, so the skyline is different every time
 render(p,c){const out=[];const n=nz(c,'hl');
  const G=clamp(Math.round(p.grid||7),5,10);
  const HH=clamp(Number(p.height)||34,10,60);
  const s=Math.min(26,168/G);
  const ox=256,oy=150;
  const ground=mix(c.bg,c.ink,0.06);
  out.push(`<rect width="512" height="512" fill="${ground}"/>`);
  const inner=[];
  for(let j=0;j<G;j++)for(let i=0;i<G;i++){
   const h=2+n(i/2.2,j/2.2)*HH/6;
   // box3d shades the base itself, so hand it a normalised hex or the faces go bad
   const base=(i+j)===(c.token%(2*G-1))?HX(c.accent):mix(c.ink,c.accent,((i*G+j)%7)/12);
   inner.push({k:i+j,s:box3d(i,j,0,0.94,0.94,h,ox,oy,s,base)});}
  inner.sort((a,b)=>a.k-b.k);
  const hid=uid(c,'hov');
  out.push(hoverable(inner.map((q)=>q.s).join(''),'svg:hover .'+hid+'{transform:translateY(-10px)}',hid));
  out.push(plate(0,432,512,80,ground,0.94));
  out.push(txt(30,428,G+' BY '+G+' RELIEF',{f:c.ink,s:9,ls:2.6,op:0.55}));
  out.push(foot(c,c.ink,468));
  return wrap(out.join(''),ground);}},

{id:'hover_legend_key',name:'Legend On Demand',fam:'INTERACTIVE',tier:3,
 note:'hover brings the legend forward; without it the plot still reads, because the plot was the point',
 params:[{k:'points',l:'Readings',t:'range',min:40,max:180,d:110},{k:'axes',l:'Axes',t:'toggle',d:true}],
 // varies: the scatter and its clusters are token seeded, so the plot tells a different story
 render(p,c){const out=[];const r=rng2(c,'hg');
  const N=clamp(Math.round(p.points||110),40,180);
  const K=3;const cen=[];
  for(let k=0;k<K;k++)cen.push([90+r()*300,80+r()*250]);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  if(p.axes!==false){out.push(`<line x1="60" y1="380" x2="470" y2="380" stroke="${c.ink}" stroke-width="1.6"/>`);
   out.push(`<line x1="60" y1="40" x2="60" y2="380" stroke="${c.ink}" stroke-width="1.6"/>`);
   for(let k=1;k<=8;k++){out.push(`<line x1="${F(60+k*51)}" y1="376" x2="${F(60+k*51)}" y2="384" stroke="${c.ink}" stroke-width="1" opacity="0.6"/>`);
    out.push(`<line x1="56" y1="${F(380-k*42)}" x2="64" y2="${F(380-k*42)}" stroke="${c.ink}" stroke-width="1" opacity="0.6"/>`);}}
  const cols=[c.accent,c.ink,mix(c.ink,c.accent,0.5)];
  for(let i=0;i<N;i++){const k=i%K;
   const x=clamp(cen[k][0]+(r()-0.5)*120,66,466),y=clamp(cen[k][1]+(r()-0.5)*110,46,374);
   out.push(`<circle cx="${F(x)}" cy="${F(y)}" r="${F(2.4+r()*3.4)}" fill="${cols[k]}" opacity="${F(0.5+r()*0.45)}"/>`);}
  const hid=uid(c,'hov');
  const names=['KEPT','OPEN','LATE'];
  let key=plate(300,52,168,86,c.bg,0.97)+`<rect x="300" y="52" width="168" height="86" fill="none" stroke="${c.ink}" stroke-width="1"/>`;
  for(let k=0;k<K;k++)key+=`<circle cx="318" cy="${78+k*24}" r="6" fill="${cols[k]}"/>`+txt(334,82+k*24,names[k],{f:c.ink,s:10,ls:1.6});
  out.push(hoverable(key,'.'+hid+'{opacity:0.18}svg:hover .'+hid+'{opacity:1}',hid));
  out.push(txt(60,404,'READINGS '+N,{f:c.ink,s:9,ls:2.4,op:0.6}));
  out.push(foot(c,c.ink,452));
  return wrap(out.join(''),c.bg);}},

{id:'hover_parallax',name:'Parallax Strata',fam:'INTERACTIVE',tier:3,
 note:'hover pushes the layers apart a little; the still is a stack of ridges that already sits deep',
 params:[{k:'layers',l:'Layers',t:'range',min:4,max:12,d:8},{k:'fill',l:'Filled ridges',t:'toggle',d:true}],
 // varies: every ridge profile is drawn from a token seeded field, so the horizon changes
 render(p,c){const out=[];const n=nz(c,'pa');
  const L=clamp(Math.round(p.layers||8),4,12);
  const sky=mix(c.bg,c.accent,0.12);
  out.push(`<rect width="512" height="512" fill="${sky}"/>`);
  out.push(`<circle cx="${380}" cy="${118}" r="42" fill="${c.accent}" opacity="0.5"/>`);
  const hid=uid(c,'hov');
  let stack='';
  for(let k=0;k<L;k++){
   const base=150+k*(250/L);
   let d='M-20 512L-20 '+F(base);
   for(let i=0;i<=26;i++){const x=-20+i*21;
    d+='L'+XY(x,base-n(x/(70+k*22),k*3.3)*(20+k*7));}
   d+='L532 512Z';
   const col=mix(c.ink,sky,0.72-k*(0.6/L));
   stack+=`<g class="${hid}_${k}"><path d="${d}" fill="${p.fill!==false?col:'none'}" stroke="${c.ink}" stroke-width="${p.fill!==false?0:1.2}" opacity="${p.fill!==false?1:0.6}"/></g>`;}
  let css='';
  for(let k=0;k<L;k++)css+='svg:hover .'+hid+'_'+k+'{transform:translateY('+(k*2)+'px)}.'+hid+'_'+k+'{transition:transform .3s ease}';
  out.push(hoverable(stack,css,hid));
  out.push(plate(0,452,512,60,c.bg,0.9));
  out.push(foot(c,c.ink,480));
  return wrap(out.join(''),sky);}},

{id:'hover_dial',name:'Dial',fam:'INTERACTIVE',tier:3,
 note:'hover swings the needle up to the true reading; at rest it already points at it, so the still is correct',
 params:[{k:'ticks',l:'Ticks',t:'range',min:20,max:72,d:48},{k:'face',l:'Face',t:'select',o:['open','plate','dark'],d:'plate'}],
 // varies: the reading is the claim ratio and the tick jitter is token seeded
 render(p,c){const out=[];const r=rng2(c,'hd');
  const T=clamp(Math.round(p.ticks||48),20,72);
  const val=fillRatio(c);
  const cx=256,cy=250,R=160;
  const a0=Math.PI*0.78,a1=Math.PI*2.22;
  const face=p.face==='dark'?mix(c.ink,'#000000',0.2):(p.face==='plate'?mix(c.bg,c.ink,0.06):c.bg);
  const fg=readable(face,c.ink,c.bg);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  if(p.face!=='open')out.push(`<circle cx="${cx}" cy="${cy}" r="${R+18}" fill="${face}"/>`);
  let tk='';
  for(let i=0;i<=T;i++){const a=a0+(i/T)*(a1-a0);const maj=i%(T/4===0?T/4:6)===0;
   const r0=R-(maj?18:9);
   tk+='M'+XY(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0)+'L'+XY(cx+Math.cos(a)*R,cy+Math.sin(a)*R);}
  out.push(`<path d="${tk}" stroke="${fg}" stroke-width="1.4" fill="none" opacity="0.8"/>`);
  let arcd='M'+XY(cx+Math.cos(a0)*(R-26),cy+Math.sin(a0)*(R-26));
  for(let i=1;i<=40;i++){const a=a0+(i/40)*(a1-a0)*val;
   arcd+='L'+XY(cx+Math.cos(a)*(R-26),cy+Math.sin(a)*(R-26));}
  out.push(`<path d="${arcd}" stroke="${c.accent}" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.85"/>`);
  const na=a0+(a1-a0)*val;
  const hid=uid(c,'hov');
  const needle=`<g transform="rotate(${F(na*180/Math.PI)} ${cx} ${cy})"><line x1="${cx}" y1="${cy}" x2="${cx+R-34}" y2="${cy}" stroke="${c.accent}" stroke-width="4" stroke-linecap="round"/></g>`;
  out.push(hoverable(needle,'svg:hover .'+hid+'{transform:scale(1.04);transform-origin:'+cx+'px '+cy+'px}',hid));
  out.push(`<circle cx="${cx}" cy="${cy}" r="11" fill="${fg}"/>`);
  out.push(txt(cx,cy+92,Math.round(val*100)+' PERCENT KEPT',{f:fg,s:12,ls:2.4,an:'middle',op:0.8}));
  out.push(foot(c,c.ink,470));
  return wrap(out.join(''),c.bg);}},

// =================================================================== DATA
{id:'claims_queue',name:'The Queue',fam:'DATA',tier:1,
 note:'supply drawn as a line of waiting slots, and the claimed ones have already gone through',
 params:[{k:'cols',l:'Columns',t:'range',min:8,max:24,d:16},{k:'gate',l:'Gate',t:'toggle',d:true}],
 // varies: the drained fraction follows claims and the token slot is marked wherever it falls
 render(p,c){const out=[];
  const cols=clamp(Math.round(p.cols||16),8,24);
  const total=clamp(c.total||c.claims||120,1,480);
  const shown=Math.min(total,cols*18);
  const got=clamp(c.claims||0,0,shown);
  const cw=440/cols,rows=Math.ceil(shown/cols);
  const ch=Math.min(cw,300/Math.max(1,rows));
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.04)}"/>`);
  if(p.gate!==false){out.push(`<rect x="36" y="86" width="440" height="6" fill="${c.ink}"/>`);
   out.push(txt(36,78,'GATE',{f:c.ink,s:9,ls:3,op:0.7}));}
  const mine=(c.token-1)%Math.max(1,shown);
  for(let i=0;i<shown;i++){
   const x=36+(i%cols)*cw,y=110+Math.floor(i/cols)*ch;
   const done=i<got;
   if(i===mine)out.push(`<rect x="${F(x)}" y="${F(y)}" width="${F(cw-3)}" height="${F(ch-3)}" fill="${c.accent}"/>`);
   else if(done)out.push(`<rect x="${F(x)}" y="${F(y)}" width="${F(cw-3)}" height="${F(ch-3)}" fill="${c.ink}" opacity="0.12"/>`);
   else out.push(`<rect x="${F(x)}" y="${F(y)}" width="${F(cw-3)}" height="${F(ch-3)}" fill="${c.ink}" opacity="0.78"/>`);}
  out.push(txt(36,440,(got)+' THROUGH  ·  '+(shown-got)+' WAITING',{f:c.ink,s:11,ls:2,op:0.75}));
  out.push(txt(36,460,'YOURS IS SLOT '+(mine+1),{f:c.accent,s:10,ls:2,w:700}));
  out.push(foot(c,c.ink,490));
  return wrap(out.join(''),c.bg);}},

{id:'supply_sediment',name:'Sediment',fam:'DATA',tier:1,
 note:'supply laid down as strata, the band the token sits in is the one exposed',
 params:[{k:'bands',l:'Strata',t:'range',min:6,max:20,d:12},{k:'grain',l:'Grain speckle',t:'toggle',d:true}],
 // varies: layer thicknesses come from a token seeded field and the exposed band is the token band
 render(p,c){const out=[];const r=rng2(c,'sd');
  const B=clamp(Math.round(p.bands||12),6,20);
  const total=Math.max(1,c.total||120);
  const mine=Math.floor(((c.token-1)%total)/total*B);
  let y=40;const hs=[];
  let sum=0;for(let i=0;i<B;i++){const h=0.5+r();hs.push(h);sum+=h;}
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.05)}"/>`);
  for(let i=0;i<B;i++){
   const h=(hs[i]/sum)*370;
   const col=i===mine?c.accent:mix(c.ink,c.bg,0.15+0.55*(i/B));
   out.push(`<rect x="36" y="${F(y)}" width="440" height="${F(h)}" fill="${col}"/>`);
   if(p.grain!==false&&h>7){let sp='';
    const k=Math.min(30,Math.floor(h*1.2));
    for(let m=0;m<k;m++)sp+=`<circle cx="${I(40+r()*430)}" cy="${I(y+2+r()*(h-4))}" r="1"/>`;
    out.push(`<g fill="${c.bg}" opacity="0.24">${sp}</g>`);}
   if(i===mine)out.push(txt(486,F(y+h/2)+4,'BAND '+(i+1),{f:c.accent,s:10,ls:1.4,an:'end',w:700}));
   y+=h;}
  out.push(`<rect x="36" y="40" width="440" height="370" fill="none" stroke="${c.ink}" stroke-width="1.6"/>`);
  out.push(txt(36,432,B+' STRATA  ·  SUPPLY '+(c.total||'OPEN'),{f:c.ink,s:9,ls:2.2,op:0.6}));
  out.push(foot(c,c.ink,468));
  return wrap(out.join(''),c.bg);}},

{id:'hour_heat_grid',name:'Hour Grid',fam:'DATA',tier:1,
 note:'a day laid out as a grid with the kept hour burning brightest, fixed to the hour it was claimed',
 params:[{k:'shape',l:'Cell',t:'select',o:['square','disc','bar'],d:'square'},{k:'labels',l:'Hour labels',t:'toggle',d:true}],
 // varies: the kept hour and the surrounding falloff move the bright cell around the grid
 render(p,c){const out=[];const h=hourOf(c);const day=daylight(h);
  const cols=6,rows=4,cw=440/cols,chh=280/rows;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,day.sky,0.2)}"/>`);
  for(let k=0;k<24;k++){
   const i=k%cols,j=Math.floor(k/cols);
   const x=36+i*cw,y=90+j*chh;
   const dist=Math.min(Math.abs(k-h),24-Math.abs(k-h));
   const v=clamp(1-dist/7,0,1);
   const col=k===h?c.accent:mix(c.bg,c.ink,0.08+v*0.7);
   if(p.shape==='disc')out.push(`<circle cx="${F(x+cw/2)}" cy="${F(y+chh/2)}" r="${F(Math.min(cw,chh)*0.42*(0.45+v*0.55))}" fill="${col}"/>`);
   else if(p.shape==='bar')out.push(`<rect x="${F(x+3)}" y="${F(y+chh-6-(chh-12)*v)}" width="${F(cw-8)}" height="${F(6+(chh-12)*v)}" fill="${col}"/>`);
   else out.push(`<rect x="${F(x+3)}" y="${F(y+3)}" width="${F(cw-8)}" height="${F(chh-8)}" fill="${col}"/>`);
   if(p.labels!==false)out.push(txt(F(x+cw/2),F(y+chh-9),(k<10?'0':'')+k,{f:k===h?readable(c.accent,c.bg,c.ink):c.ink,s:9,ls:1,an:'middle',op:k===h?1:0.55}));}
  out.push(txt(36,68,hhmm(c)+'  ·  '+day.key,{f:c.ink,fam:'a',w:700,s:26}));
  out.push(txt(36,410,'THE HOUR THIS MEMORY WAS KEPT',{f:c.ink,s:9,ls:2.6,op:0.55}));
  out.push(foot(c,c.ink,456));
  return wrap(out.join(''),mix(c.bg,day.sky,0.2)); }},

{id:'wallet_spectrum',name:'Wallet Spectrum',fam:'DATA',tier:1,
 note:'twenty bytes of the holder address read as a spectrum, so the chart is the provenance',
 params:[{k:'style',l:'Style',t:'select',o:['bars','steps','peaks'],d:'bars'},{k:'mirror',l:'Mirror',t:'toggle',d:true}],
 // varies: the wallet drives the bars and the token shifts the phase and the marked band
 render(p,c){const out=[];const wb=wbytes(c);
  const N=20,mid=250,H=170;
  const x0=36,w=440/N;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.05)}"/>`);
  const vals=wb.map((v,i)=>clamp((v+ (c.token*7)%23)%256,0,255)/255);
  const mark=c.token%N;
  if(p.style==='peaks'){let d='M'+XY(x0,mid);
   for(let i=0;i<N;i++)d+='L'+XY(x0+i*w+w/2,mid-vals[i]*H);
   d+='L'+XY(x0+440,mid);
   out.push(`<path d="${d}" fill="${c.accent}" opacity="0.28"/>`);
   out.push(`<path d="${d}" fill="none" stroke="${c.ink}" stroke-width="2"/>`);}
  else if(p.style==='steps'){let d='M'+XY(x0,mid);
   for(let i=0;i<N;i++){d+='L'+XY(x0+i*w,mid-vals[i]*H)+'L'+XY(x0+(i+1)*w,mid-vals[i]*H);}
   d+='L'+XY(x0+440,mid);
   out.push(`<path d="${d}" fill="none" stroke="${c.ink}" stroke-width="2.2"/>`);}
  else for(let i=0;i<N;i++){
   const hh=vals[i]*H;
   out.push(`<rect x="${F(x0+i*w+1.5)}" y="${F(mid-hh)}" width="${F(w-3)}" height="${F(hh)}" fill="${i===mark?c.accent:c.ink}" opacity="${i===mark?1:0.8}"/>`);
   if(p.mirror!==false)out.push(`<rect x="${F(x0+i*w+1.5)}" y="${mid}" width="${F(w-3)}" height="${F(hh*0.4)}" fill="${i===mark?c.accent:c.ink}" opacity="0.2"/>`);}
  out.push(`<line x1="36" y1="${mid}" x2="476" y2="${mid}" stroke="${c.ink}" stroke-width="1.6"/>`);
  const wa=String(c.wallet||'').slice(0,10)||'NO WALLET';
  out.push(txt(36,362,wa+(c.wallet?'...'+String(c.wallet).slice(-6):''),{f:c.ink,s:13,ls:1.6,w:700}));
  out.push(txt(36,384,'BAND '+(mark+1)+' OF '+N+' MARKED',{f:c.accent,s:9,ls:2.4}));
  out.push(foot(c,c.ink,452));
  return wrap(out.join(''),c.bg);}},

{id:'census_dots',name:'Census',fam:'DATA',tier:1,
 note:'one dot per member of the supply, arranged on a spiral so the count is felt rather than read',
 params:[{k:'turns',l:'Spiral turns',t:'range',min:3,max:12,d:7},{k:'rings',l:'Guide rings',t:'toggle',d:false}],
 // varies: the token dot sits at its own index on the spiral and the phase rotates with the token
 render(p,c){const out=[];
  const total=clamp(c.total||c.claims||200,1,600);
  const got=clamp(c.claims||0,0,total);
  const T=clamp(Number(p.turns)||7,3,12);
  const cx=256,cy=232,R=190;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.05)}"/>`);
  if(p.rings)for(let k=1;k<=T;k++)out.push(`<circle cx="${cx}" cy="${cy}" r="${F(R*k/T)}" fill="none" stroke="${c.ink}" stroke-width="0.6" opacity="0.25"/>`);
  const ph=(c.token%37)/37*Math.PI*2;
  let kept='',open='';
  const mine=(c.token-1)%total;
  let mx=cx,my=cy;
  for(let i=0;i<total;i++){
   const t=i/total;
   const a=ph+t*Math.PI*2*T;const rr=14+t*R;
   const x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;
   if(i===mine){mx=x;my=y;continue;}
   const e=`<circle cx="${I(x)}" cy="${I(y)}" r="${total>380?1.8:2.6}"/>`;
   if(i<got)kept+=e;else open+=e;}
  out.push(`<g fill="${c.ink}" opacity="0.22">${open}</g>`);
  out.push(`<g fill="${c.ink}" opacity="0.85">${kept}</g>`);
  out.push(`<circle cx="${I(mx)}" cy="${I(my)}" r="7" fill="${c.accent}"/>`);
  out.push(`<circle cx="${I(mx)}" cy="${I(my)}" r="13" fill="none" stroke="${c.accent}" stroke-width="1.4" opacity="0.7"/>`);
  out.push(plate(0,442,512,70,c.bg,0.94));
  out.push(txt(30,438,got+' KEPT OF '+total,{f:c.ink,s:11,ls:2.2,op:0.75}));
  out.push(foot(c,c.ink,472));
  return wrap(out.join(''),c.bg);}},

{id:'ledger_rings',name:'Ledger Rings',fam:'DATA',tier:1,
 note:'four facts drawn as four arcs, each ring reading clockwise from the top',
 params:[{k:'thick',l:'Ring weight',t:'range',min:6,max:26,d:16},{k:'caps',l:'Round caps',t:'toggle',d:true}],
 // varies: every arc length is a real quantity of this token, so the rings close to different lengths
 render(p,c){const out=[];
  const cx=256,cy=228,W=clamp(Number(p.thick)||16,6,26);
  const arc=(r,frac)=>{const f=clamp(frac,0.001,0.999);
   const a0=-Math.PI/2,a1=a0+f*Math.PI*2;
   const laf=f>0.5?1:0;
   return 'M'+XY(cx+Math.cos(a0)*r,cy+Math.sin(a0)*r)+'A'+F(r)+' '+F(r)+' 0 '+laf+' 1 '+XY(cx+Math.cos(a1)*r,cy+Math.sin(a1)*r);};
  const total=Math.max(1,c.total||c.claims||1);
  const rows=[
   {l:'CLAIMED',v:fillRatio(c),r:170},
   {l:'HOUR',v:hourOf(c)/24,r:140},
   {l:'POSITION',v:clamp(c.token/total,0,1),r:110},
   {l:'RARITY',v:({COMMON:0.25,RARE:0.5,EPIC:0.75,LEGENDARY:1})[c.rarity]||0.25,r:80}];
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.05)}"/>`);
  const cap=p.caps!==false?'round':'butt';
  for(let i=0;i<rows.length;i++){const q=rows[i];
   out.push(`<circle cx="${cx}" cy="${cy}" r="${q.r}" fill="none" stroke="${c.ink}" stroke-width="${W}" opacity="0.12"/>`);
   out.push(`<path d="${arc(q.r,q.v)}" fill="none" stroke="${mix(c.accent,c.ink,i*0.22)}" stroke-width="${W}" stroke-linecap="${cap}"/>`);}
  out.push(`<circle cx="${cx}" cy="${cy}" r="${F(80-W)}" fill="${c.bg}"/>`);
  out.push(txt(cx,cy-2,pad3(c.token),{f:c.ink,fam:'a',w:700,s:34,an:'middle'}));
  out.push(txt(cx,cy+20,(c.rarity||'COMMON'),{f:c.accent,s:10,ls:2.4,an:'middle'}));
  for(let i=0;i<rows.length;i++){const q=rows[i];
   out.push(txt(30,432+i*17,q.l,{f:c.ink,s:9,ls:2,op:0.6}));
   out.push(txt(190,432+i*17,Math.round(q.v*100)+' PERCENT',{f:c.ink,s:9,ls:1.4,an:'end',op:0.85}));}
  out.push(txt(482,432,(c.name||'MEMORY').toUpperCase().slice(0,22),{f:c.ink,fam:'a',w:700,s:16,an:'end'}));
  const sub=[c.date,c.place].filter(Boolean).join('  ·  ').toUpperCase();
  if(sub)out.push(txt(482,452,sub,{f:c.ink,s:9,ls:2,an:'end',op:0.6}));
  return wrap(out.join(''),c.bg);}},

];
