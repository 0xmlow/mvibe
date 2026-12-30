// MEMORIES renderer engine, expansion pack 5: directions 201 to 250.
// Theme: dimension and space. Isometric worlds, architecture, sculpture,
// depth, and objects you feel you could pick up.
//
// Two house rules carry most of the weight in this pack:
//   1. Every isometric solid goes through paint(), which sorts back to front
//      by (x + y + z). Emitting in loop order is how this theme breaks.
//   2. Nothing ambient. Time comes from hourOf(c), light from daylight(),
//      randomness from c.rng or a tagged stream off the seed and token. A
//      memory has to draw identically forever.
import {txt,wrap,fit,dataBand,pad3,ri,pick,clamp,RNG,hashStr,esc,bloom,identicon,GLYPHS,GLYPHKEYS,barcode,lumFn} from './core.js';
import {mix,shade,luma,readable,hourOf,daylight,hhmm,geoOf,iso,box3d,persp,groundShadow,noise2d,contours,linGrad,radGrad,uid} from './helpers2.js';

// ---------------------------------------------------------------- toolkit
/// Normalise a palette colour. A three digit hex would otherwise poison
/// every shading calculation downstream with NaN.
const hx=(h)=>{let s=String(h==null?'':h).replace('#','').trim();
 if(s.length===3)s=s[0]+s[0]+s[1]+s[1]+s[2]+s[2];
 if(s.length<6)s=(s+'000000').slice(0,6);
 return '#'+s.slice(0,6);};
const sh=(col,a)=>shade(hx(col),clamp(a,-1,1));
const mx=(a,b,t)=>mix(hx(a),hx(b),clamp(t,0,1));
/// The creator palette, guarded. Never trust that all three arrived.
const P=(c)=>{const bg=hx(c.bg||'#efece3'),ink=hx(c.ink||'#141414');return {bg,ink,ac:hx(c.accent||ink)};};
/// A tagged random stream. Same seed and token gives the same stream forever.
const R=(c,tag)=>RNG(hashStr(String(c.seed)+':'+String(c.token)+':'+String(tag)));
const nz=(v,d)=>(typeof v==='number'&&Number.isFinite(v))?v:d;
const NM=(c)=>String(c.name||'').toUpperCase().slice(0,40);
const INI=(c)=>{const n=NM(c).replace(/[^A-Z0-9]/g,'');return n.length>0?n[0]:'M';};
const WAL=(c)=>String(c.wallet||'0x0').replace(/^0[xX]/,'');
/// Nibble i of the wallet as 0 to 15. Guarded against a short or odd wallet.
const nib=(c,i)=>{const w=WAL(c);const ch=w.charAt(Math.abs(i)%Math.max(1,w.length));
 const v=parseInt(ch,16);return Number.isFinite(v)?v:(Math.abs(i)*7)%16;};

/// Painter's algorithm. Each item is {k, s}: k is the depth key, usually
/// x + y + z of the solid's near corner, s is the svg for that solid.
const paint=(items)=>items.slice().sort((a,b)=>a.k-b.k).map((i)=>i.s).join('');
const poly=(pts,fill,extra)=>`<polygon points="${pts.map((q)=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ')}" fill="${fill}"${extra||''}/>`;
/// One flat isometric floor tile of unit size at cell x,y.
const tile=(x,y,ox,oy,s,fill,extra)=>poly([iso(x,y,0,ox,oy,s),iso(x+1,y,0,ox,oy,s),iso(x+1,y+1,0,ox,oy,s),iso(x,y+1,0,ox,oy,s)],fill,extra);

/// A grid of panes on one vertical face of an isometric solid, computed in
/// world space so the panes shear with the face instead of floating on top.
/// axis 'y' is the face at constant y, axis 'x' the face at constant x.
function faceGrid(axis,fixed,u0,u1,z0,z1,cols,rows,ox,oy,s,fill,keep){
 const out=[];const du=(u1-u0)/Math.max(1,cols),dz=(z1-z0)/Math.max(1,rows);
 for(let a=0;a<cols;a++)for(let b=0;b<rows;b++){
  if(keep&&keep(a,b)===false)continue;
  const ua=u0+du*(a+0.22),ub=u0+du*(a+0.78),za=z0+dz*(b+0.2),zb=z0+dz*(b+0.74);
  const pts=axis==='y'
   ?[iso(ua,fixed,za,ox,oy,s),iso(ub,fixed,za,ox,oy,s),iso(ub,fixed,zb,ox,oy,s),iso(ua,fixed,zb,ox,oy,s)]
   :[iso(fixed,ua,za,ox,oy,s),iso(fixed,ub,za,ox,oy,s),iso(fixed,ub,zb,ox,oy,s),iso(fixed,ua,zb,ox,oy,s)];
  out.push(poly(pts,fill));}
 return out.join('');}

/// Text laid flat onto an isometric face rather than pasted over it.
const faceL=(tx,ty)=>`matrix(0.866,0.5,0,1,${tx.toFixed(1)},${ty.toFixed(1)})`;
const faceR=(tx,ty)=>`matrix(0.866,-0.5,0,1,${tx.toFixed(1)},${ty.toFixed(1)})`;
const faceT=(tx,ty)=>`matrix(0.866,0.5,-0.866,0.5,${tx.toFixed(1)},${ty.toFixed(1)})`;

/// The standard caption. Handles an empty name, date and place.
const band=(c,ink,y)=>{const nm=NM(c)||'MEMORY';const sub=[c.date,c.place].filter(Boolean).join(' · ').toUpperCase();
 return txt(28,y,nm,{f:ink,fam:'s',w:700,s:fit(nm,318,0.6,26)})
  +(sub?txt(28,y+20,sub,{f:ink,s:9,ls:3,op:0.6}):'')
  +txt(484,y+6,'NO '+pad3(c.token),{f:hx(c.accent||ink),s:13,ls:1,an:'end',w:700});};
/// A centred caption, for the compositions that want the frame kept clean.
const capC=(c,ink,y,extra)=>{const sub=[c.date,c.place,extra].filter(Boolean).join('  ·  ').toUpperCase();
 return sub?txt(256,y,sub,{f:ink,s:9,ls:3,an:'middle',op:0.6}):'';};

export const DIRECTIONS_PACK5=[
// ============================================================== ISOMETRIC
{id:'iso_city_block',name:'201 City From The Hash',fam:'ISOMETRIC',tier:1,
 note:'the block plan is fixed, the skyline belongs to the wallet',
 params:[{k:'grid',l:'Blocks',t:'range',min:4,max:8,d:6},{k:'tall',l:'Height',t:'range',min:3,max:12,d:7},{k:'lights',l:'Windows',t:'toggle',d:true}],
 // varies: tower heights read the wallet nibbles, the one lit tower is token % cells
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const n=clamp(Math.round(nz(p.grid,6)),4,8),s=224/n,ox=256,oy=126;
  const cells=n*n,lit=c.token%cells,tall=clamp(nz(p.tall,7),3,12)/10;
  const winOn=(p.lights===false)?false:true;const out=[];
  const plate=mx(bg,ink,day.isNight?0.62:0.14);
  out.push(poly([iso(-n/2,-n/2,0,ox,oy,s),iso(n/2,-n/2,0,ox,oy,s),iso(n/2,n/2,0,ox,oy,s),iso(-n/2,n/2,0,ox,oy,s)],plate));
  const items=[];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;
   const h=(0.3+nib(c,i)/16*2.4)*tall*3.2,mine=(i===lit);
   const base=mine?ac:mx(ink,bg,0.22+nib(c,i+5)/16*0.4);
   const wx=x-n/2+0.08,wy=y-n/2+0.08,w=0.84;
   let g=box3d(wx,wy,0,w,w,h,ox,oy,s,hx(base));
   if(winOn&&h>1.1&&(nib(c,i+2)>6||mine)){const wf=mine?mx(ac,'#ffffff',0.6):(day.isNight?mx(ac,'#ffffff',0.4):sh(base,-0.4));
    g+=faceGrid('y',wy+w,wx,wx+w,0.2,h-0.2,2,clamp(Math.floor(h),1,3),ox,oy,s,wf,(a,b)=>((nib(c,i+a+b*3)+a)%5)>0);}
   if(mine){const t=iso(wx+w/2,wy+w/2,h+0.35,ox,oy,s);g+=`<circle cx="${t[0].toFixed(1)}" cy="${t[1].toFixed(1)}" r="4" fill="${ac}"/>`;}
   items.push({k:wx+wy,s:g});}
  out.push(paint(items));
  out.push(band(c,ink,458));return wrap(out.join(''),bg);}},

{id:'iso_room_of_record',name:'202 The Room Where It Was Kept',fam:'ISOMETRIC',tier:1,
 note:'the furniture is the event data',
 params:[{k:'walls',l:'Walls',t:'toggle',d:true},{k:'rug',l:'Floor',t:'select',o:['plain','check','ring'],d:'check'}],
 // varies: seat count follows claims, the lamp lights by the kept hour, the token owns one seat
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));const r=R(c,'room');
  const s=44,ox=256,oy=118,n=5;const out=[];const floor=mx(bg,ink,0.1);
  if(p.walls===false){}else{
   out.push(poly([iso(0,0,0,ox,oy,s),iso(n,0,0,ox,oy,s),iso(n,0,2.4,ox,oy,s),iso(0,0,2.4,ox,oy,s)],mx(bg,ink,0.3)));
   out.push(poly([iso(0,0,0,ox,oy,s),iso(0,n,0,ox,oy,s),iso(0,n,2.4,ox,oy,s),iso(0,0,2.4,ox,oy,s)],mx(bg,ink,0.2)));}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const alt=((x+y)%2===0);
   const f=p.rug==='plain'?floor:(p.rug==='ring'?((Math.abs(x-2)+Math.abs(y-2))===2?mx(floor,ac,0.3):floor):(alt?floor:mx(floor,ink,0.12)));
   out.push(tile(x,y,ox,oy,s,f));}
  const items=[];
  items.push({k:3.2,s:box3d(1.6,1.6,0.72,1.8,1.4,0.08,ox,oy,s,hx(mx(ink,bg,0.42)))});
  items.push({k:3.4,s:box3d(1.72,1.72,0,0.14,0.14,0.72,ox,oy,s,hx(mx(ink,bg,0.55)))+box3d(3.16,2.86,0,0.14,0.14,0.72,ox,oy,s,hx(mx(ink,bg,0.55)))});
  const seats=clamp(2+(c.claims%5),2,6);
  for(let i=0;i<seats;i++){const a=(i/seats)*Math.PI*2;const sx=2.4+Math.cos(a)*1.55,sy=2.2+Math.sin(a)*1.45;
   items.push({k:sx+sy,s:box3d(sx-0.22,sy-0.22,0,0.44,0.44,0.4+r()*0.22,ox,oy,s,hx(i===(c.token%seats)?ac:mx(ink,bg,0.48)))});}
  items.push({k:3.9,s:box3d(0.2,3.6,0,0.5,1.2,1.5,ox,oy,s,hx(mx(ink,bg,0.3)))});
  const lampH=1.6,litLamp=(day.isNight||day.height<0.25);
  const lt=iso(4.15,0.45,lampH+0.2,ox,oy,s);
  items.push({k:6.1,s:box3d(4.1,0.4,0,0.1,0.1,lampH,ox,oy,s,hx(mx(ink,bg,0.5)))
   +`<circle cx="${lt[0].toFixed(1)}" cy="${lt[1].toFixed(1)}" r="11" fill="${litLamp?mx(ac,'#ffffff',0.4):mx(ink,bg,0.6)}" opacity="${litLamp?0.95:0.6}"/>`});
  out.push(paint(items));
  // The name is painted on the wall. faceR skews the text up and to the right,
  // so a long name walked straight off the canvas: the start point has to be
  // chosen from the string's projected width, not from the wall corner. No
  // assertion catches this because the SVG stays perfectly valid while the
  // title is half outside the frame.
  const nm=NM(c);if(nm){
   const fs=fit(nm,132,0.62,18);
   const runW=fs*0.56*nm.length*0.866, runUp=fs*0.56*nm.length*0.5;
   const w=iso(0,1.1,1.5,ox,oy,s);
   const tx=Math.min(Math.max(w[0]-runW*0.5,26),512-runW-26);
   const ty=Math.min(Math.max(w[1],runUp+34),470);
   out.push(`<text transform="${faceR(tx,ty)}" font-family="Georgia,serif" font-weight="700" font-size="${fs.toFixed(1)}" fill="${ink}" opacity="0.8">${esc(nm)}</text>`);}
  out.push(txt(256,470,('KEPT AT '+hhmm(c)),{f:ink,s:9,ls:4,an:'middle',op:0.55}));
  out.push(capC(c,ink,490));return wrap(out.join(''),bg);}},

{id:'iso_stair_of_claims',name:'203 Stair Of Claims',fam:'ISOMETRIC',tier:1,
 note:'one step per claim, yours is the lit one',
 params:[{k:'run',l:'Steps',t:'range',min:6,max:20,d:12},{k:'rail',l:'Handrail',t:'toggle',d:true}],
 // varies: step count follows claims, the accent step is this token's place in the queue
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const want=c.claims>0?c.claims:Math.round(nz(p.run,12));
  const n=clamp(want,6,20),s=248/n,ox=196,oy=372;const out=[];
  const mine=clamp((c.token-1)%n,0,n-1);const items=[];
  for(let i=0;i<n;i++){const base=i===mine?ac:mx(ink,bg,0.2+((i%3)*0.09));
   items.push({k:i*2,s:box3d(i,-0.6,i*0.5,1,2.2,0.5,ox,oy,s,hx(base))});
   if(i===mine){const t=iso(i+0.5,0.5,i*0.5+1.2,ox,oy,s);
    items.push({k:i*2+0.9,s:`<circle cx="${t[0].toFixed(1)}" cy="${t[1].toFixed(1)}" r="6" fill="${ac}"/>`});}}
  if(p.rail===false){}else for(let i=0;i<n;i+=2)items.push({k:i*2+0.5,s:box3d(i+0.4,-0.62,i*0.5+0.5,0.09,0.09,0.85,ox,oy,s,hx(mx(ink,bg,0.35)))});
  out.push(paint(items));
  out.push(groundShadow(200,404,190,day,ink));
  out.push(txt(30,64,'STEP '+pad3(mine+1)+' OF '+pad3(n),{f:ac,s:12,ls:3,w:700}));
  const nm=NM(c);if(nm)out.push(txt(30,42,nm,{f:ink,fam:'s',w:700,s:fit(nm,300,0.6,24)}));
  out.push(capC(c,ink,486));return wrap(out.join(''),bg);}},

{id:'iso_voxel_bloom',name:'204 Voxel Bloom',fam:'ISOMETRIC',tier:1,
 note:'the seeded bloom, given thickness',
 params:[{k:'depth',l:'Thickness',t:'range',min:1,max:5,d:3},{k:'lift',l:'Lift One',t:'toggle',d:true}],
 // varies: the bloom grid is seeded per token, and one voxel lifts free of the field
 render(p,c){const{bg,ink,ac}=P(c);const r=R(c,'vox');const n=7,s=30,ox=256,oy=140;
  const dep=clamp(Math.round(nz(p.depth,3)),1,5);const out=[];const items=[];
  const on=[];for(let y=0;y<n;y++){const row=[];for(let x=0;x<Math.ceil(n/2);x++)row.push(r()>0.42);on.push(row);}
  const hot=c.token%(n*n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const half=x<Math.ceil(n/2)?x:n-1-x;
   if(on[y][half]===false)continue;const i=y*n+x;
   const h=dep*(0.5+((nib(c,i)%4)/6));const up=((p.lift===false)?0:(i===hot?0.9:0));
   const base=i===hot?ac:mx(ink,bg,0.24+((x+y)%4)*0.07);
   items.push({k:x+y+up,s:box3d(x-n/2,y-n/2,up,0.94,0.94,h,ox,oy,s,hx(base))});}
  out.push(paint(items));
  out.push(band(c,ink,452));return wrap(out.join(''),bg);}},

{id:'iso_plinth_field',name:'205 Plinth Field',fam:'ISOMETRIC',tier:1,
 note:'a plinth for every letter of the name',
 params:[{k:'cols',l:'Columns',t:'range',min:3,max:7,d:5},{k:'glyph',l:'On Yours',t:'select',o:['eye','star','flower','bolt','heart','smile'],d:'flower'}],
 // varies: plinth heights come from the letters of the name, the glyph sits on the token's plinth
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const nm=NM(c)||'MEMORY';const cols=clamp(Math.round(nz(p.cols,5)),3,7);
  const cnt=clamp(nm.length,3,cols*cols);const s=200/cols,ox=256,oy=150;const out=[];
  out.push(poly([iso(-0.4,-0.4,0,ox,oy,s),iso(cols+0.4,-0.4,0,ox,oy,s),iso(cols+0.4,cols+0.4,0,ox,oy,s),iso(-0.4,cols+0.4,0,ox,oy,s)],mx(bg,ink,0.09)));
  const mine=c.token%cnt;const items=[];
  for(let i=0;i<cnt;i++){const x=i%cols,y=Math.floor(i/cols);if(y>=cols)break;
   const ch=nm.charCodeAt(i%nm.length);const h=0.5+((ch%9)/9)*2.1;
   const base=i===mine?ac:mx(ink,bg,0.28+((ch%5)/12));
   let g=box3d(x+0.1,y+0.1,0,0.8,0.8,h,ox,oy,s,hx(base));
   const top=iso(x+0.5,y+0.5,h,ox,oy,s);
   if(i===mine){const gk=GLYPHKEYS.indexOf(String(p.glyph))>=0?String(p.glyph):'flower';
    g+=GLYPHS[gk](top[0]-13,top[1]-24,26,ac,bg);}
   else g+=`<text x="${top[0].toFixed(1)}" y="${(top[1]+4).toFixed(1)}" font-family="Georgia,serif" font-size="13" fill="${mx(bg,ink,0.5)}" text-anchor="middle">${esc(nm[i%nm.length])}</text>`;
   items.push({k:x+y,s:g});}
  out.push(paint(items));
  out.push(groundShadow(256,404,200,day,ink));
  out.push(band(c,ink,458));return wrap(out.join(''),bg);}},

{id:'iso_terrain_tiles',name:'206 Terrain Tiles',fam:'ISOMETRIC',tier:1,
 note:'seeded ground, waterline set by the hour it was kept',
 params:[{k:'grid',l:'Grid',t:'range',min:6,max:12,d:9},{k:'relief',l:'Relief',t:'range',min:2,max:10,d:6}],
 // varies: the noise field is seeded per token, the waterline follows the kept hour
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const n=clamp(Math.round(nz(p.grid,9)),6,12),s=216/n,ox=256,oy=126;
  const nsFn=noise2d(hashStr('terr:'+c.seed+':'+c.token));const rel=clamp(nz(p.relief,6),2,10)/4;
  const water=0.42+0.14*Math.sin((hourOf(c)/24)*Math.PI*2);const out=[];const items=[];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=nsFn(x*0.34,y*0.34);
   const wet=v<water;const h=wet?water*rel*0.7:(0.15+(v-water)*rel*2.4);
   const base=wet?mx(mx(ink,bg,0.5),day.sky,0.45):mx(bg,ink,0.2+(v-water)*1.1);
   items.push({k:x+y,s:box3d(x-n/2,y-n/2,0,1,1,Math.max(0.12,h),ox,oy,s,hx(base))});}
  out.push(paint(items));
  const mk=iso((c.token%n)-n/2+0.5,(c.token%5)-n/2+0.5,rel*1.2,ox,oy,s);
  out.push(`<circle cx="${mk[0].toFixed(1)}" cy="${mk[1].toFixed(1)}" r="5" fill="${ac}"/>`);
  out.push(band(c,ink,452));return wrap(out.join(''),bg);}},

{id:'iso_pipeworks',name:'207 Pipeworks',fam:'ISOMETRIC',tier:1,
 note:'a route walked from the wallet, one nibble per turn',
 params:[{k:'len',l:'Length',t:'range',min:8,max:26,d:16},{k:'thick',l:'Gauge',t:'range',min:2,max:8,d:5}],
 // varies: the walk reads the wallet nibbles and the token offsets where it starts reading
 render(p,c){const{bg,ink,ac}=P(c);const s=40,ox=256,oy=268;
  const len=clamp(Math.round(nz(p.len,16)),8,26),g=clamp(nz(p.thick,5),2,8)/10;
  const out=[];const items=[];let x=0,y=0,z=0,last=-1;
  for(let i=-3;i<=4;i++){const a=iso(i,-3,0,ox,oy,s),b=iso(i,4,0,ox,oy,s),d0=iso(-3,i,0,ox,oy,s),e=iso(4,i,0,ox,oy,s);
   out.push(`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${ink}" stroke-width="0.5" opacity="0.14"/>`);
   out.push(`<line x1="${d0[0].toFixed(1)}" y1="${d0[1].toFixed(1)}" x2="${e[0].toFixed(1)}" y2="${e[1].toFixed(1)}" stroke="${ink}" stroke-width="0.5" opacity="0.14"/>`);}
  for(let i=0;i<len;i++){let d=nib(c,i+c.token)%6;
   // never double back on the last move, or the run collapses into one knot
   const opp=(last<0)?-1:(last%2===0?last+1:last-1);
   if(d===opp)d=(d+2)%6;
   last=d;
   const nx=clamp(x+(d===0?1:(d===1?-1:0)),-3,3);
   const ny=clamp(y+(d===2?1:(d===3?-1:0)),-3,3);
   const nzz=clamp(z+(d===4?1:(d===5?-1:0)),0,3);
   const lo=[Math.min(x,nx),Math.min(y,ny),Math.min(z,nzz)];
   const w=Math.abs(nx-x)+g,dd=Math.abs(ny-y)+g,hh=Math.abs(nzz-z)+g;
   const base=i===(c.token%len)?ac:mx(ink,bg,0.24+(i/len)*0.34);
   items.push({k:lo[0]+lo[1]+lo[2],s:box3d(lo[0],lo[1],lo[2],w,dd,hh,ox,oy,s,hx(base))});
   x=nx;y=ny;z=nzz;}
  out.push(paint(items));
  out.push(band(c,ink,452));return wrap(out.join(''),bg);}},

{id:'iso_market_stalls',name:'208 Market Stalls',fam:'ISOMETRIC',tier:1,
 note:'a row of stalls, one of them is yours',
 params:[{k:'rows',l:'Rows',t:'range',min:2,max:4,d:3},{k:'awning',l:'Awnings',t:'toggle',d:true}],
 // varies: awning colours read the wallet, the accented stall is token % stalls
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const rows=clamp(Math.round(nz(p.rows,3)),2,4),cols=4,s=34,ox=256,oy=164;const out=[];
  for(let y=0;y<rows*2;y++)for(let x=0;x<cols*2;x++)out.push(tile(x-cols,y-rows,ox,oy,s,mx(bg,ink,((x+y)%2===0)?0.06:0.11)));
  const stalls=rows*cols,mine=c.token%stalls;const items=[];
  for(let i=0;i<stalls;i++){const gx=(i%cols)*1.7-cols*0.85,gy=Math.floor(i/cols)*1.9-rows*0.95;
   const one=i===mine;const body=one?ac:mx(ink,bg,0.34+nib(c,i)/16*0.3);
   let g=box3d(gx,gy,0,1.2,1.2,0.62,ox,oy,s,hx(body));
   if(p.awning===false){}else{const aw=one?mx(ac,'#ffffff',0.35):mx(bg,ink,0.2+nib(c,i+4)/16*0.3);
    g+=box3d(gx+0.04,gy+0.04,0.62,0.08,0.08,0.45,ox,oy,s,hx(mx(ink,bg,0.4)));
    g+=box3d(gx+1.06,gy+1.06,0.62,0.08,0.08,0.45,ox,oy,s,hx(mx(ink,bg,0.4)));
    g+=box3d(gx-0.14,gy-0.14,1.05,1.48,1.48,0.1,ox,oy,s,hx(aw));}
   if(one){const t=iso(gx+0.6,gy+0.6,1.42,ox,oy,s);g+=`<circle cx="${t[0].toFixed(1)}" cy="${t[1].toFixed(1)}" r="5" fill="${ac}"/>`;}
   items.push({k:gx+gy,s:g});}
  out.push(paint(items));
  out.push(band(c,ink,452));return wrap(out.join(''),bg);}},

// =========================================================== ARCHITECTURE
{id:'facade_lit_windows',name:'209 Facade At The Hour',fam:'ARCHITECTURE',tier:1,
 note:'the building is the set, the lit windows are the token',
 params:[{k:'floors',l:'Floors',t:'range',min:4,max:10,d:7},{k:'bays',l:'Bays',t:'range',min:3,max:8,d:5}],
 // varies: same facade every time, a different pattern of lit windows per token, keyed to the hour
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const fl=clamp(Math.round(nz(p.floors,7)),4,10),by=clamp(Math.round(nz(p.bays,5)),3,8);
  const out=[];const sky=mx(bg,day.sky,day.isNight?0.7:0.34);
  out.push(`<rect width="512" height="512" fill="${sky}"/>`);
  const x0=76,y0=64,w=360,h=326,cw=w/by,chh=h/fl;
  out.push(`<rect x="${x0-14}" y="${y0-16}" width="${w+28}" height="16" fill="${sh(ink,-0.2)}"/>`);
  out.push(`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${mx(ink,bg,0.42)}"/>`);
  out.push(`<polygon points="${x0+w},${y0} ${x0+w+22},${y0+16} ${x0+w+22},${y0+h+16} ${x0+w},${y0+h}" fill="${sh(mx(ink,bg,0.42),-0.3)}"/>`);
  for(let f=0;f<fl;f++)for(let b=0;b<by;b++){const i=f*by+b;
   const on=((nib(c,i)+c.token)%7)<3;const wx=x0+b*cw+cw*0.24,wy=y0+f*chh+chh*0.2;
   const ww=cw*0.52,wh=chh*0.56;
   const glass=day.isNight?(on?mx(ac,'#ffffff',0.5):sh(ink,-0.35)):(on?mx(bg,ac,0.4):mx(ink,bg,0.2));
   out.push(`<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="${ww.toFixed(1)}" height="${wh.toFixed(1)}" fill="${glass}"/>`);
   out.push(`<rect x="${wx.toFixed(1)}" y="${(wy+wh*0.46).toFixed(1)}" width="${ww.toFixed(1)}" height="1.4" fill="${sh(ink,-0.4)}" opacity="0.5"/>`);}
  out.push(`<rect x="${x0+w*0.4}" y="${y0+h-46}" width="${w*0.2}" height="46" fill="${sh(ink,-0.45)}"/>`);
  out.push(`<rect x="${x0-14}" y="${y0+h}" width="${w+50}" height="10" fill="${sh(ink,-0.5)}"/>`);
  out.push(groundShadow(256,414,240,day,ink));
  out.push(band(c,readable(sky,ink,bg),458));return wrap(out.join(''),bg);}},

{id:'colonnade_run',name:'210 Colonnade',fam:'ARCHITECTURE',tier:1,
 note:'columns receding, the name held at the far end',
 params:[{k:'cols',l:'Columns',t:'range',min:4,max:10,d:7},{k:'arch',l:'Arches',t:'toggle',d:true}],
 // varies: the column carrying the accent steps forward one bay per token
 render(p,c){const{bg,ink,ac}=P(c);const out=[];
  const n=clamp(Math.round(nz(p.cols,7)),4,10);const day=daylight(hourOf(c));
  const vx=256,vy=250,f=300;const far=mx(bg,day.far,0.5);
  out.push(`<rect width="512" height="512" fill="${mx(bg,ink,0.08)}"/>`);
  out.push(`<rect x="176" y="176" width="160" height="150" fill="${far}"/>`);
  const mine=c.token%n;
  for(let i=n-1;i>=0;i--){const z=i*54,k=f/(f+z);
   const cw=30*k,ch2=210*k,cy=vy-ch2/2,off=(150+22*i)*k;
   for(const sgn of [-1,1]){const cx2=vx+sgn*off;
    const base=(i===mine)?ac:mx(bg,ink,0.2+i*0.055);
    if(p.arch===false){}else out.push(`<path d="M${cx2.toFixed(1)} ${(cy-6*k).toFixed(1)} Q${vx} ${(cy-54*k).toFixed(1)} ${(vx-sgn*off).toFixed(1)} ${(cy-6*k).toFixed(1)}" fill="none" stroke="${sh(base,-0.18)}" stroke-width="${(6*k).toFixed(1)}" opacity="0.45"/>`);
    out.push(`<rect x="${(cx2-cw/2).toFixed(1)}" y="${cy.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch2.toFixed(1)}" fill="${base}"/>`);
    out.push(`<rect x="${(cx2-cw*0.7).toFixed(1)}" y="${(cy+ch2).toFixed(1)}" width="${(cw*1.4).toFixed(1)}" height="${(9*k).toFixed(1)}" fill="${sh(base,-0.3)}"/>`);
    out.push(`<rect x="${(cx2-cw*0.66).toFixed(1)}" y="${(cy-8*k).toFixed(1)}" width="${(cw*1.32).toFixed(1)}" height="${(8*k).toFixed(1)}" fill="${sh(base,0.16)}"/>`);
    out.push(`<rect x="${(cx2-cw*0.16).toFixed(1)}" y="${cy.toFixed(1)}" width="${(cw*0.14).toFixed(1)}" height="${ch2.toFixed(1)}" fill="${sh(base,-0.22)}" opacity="0.7"/>`);}}
  const nm=NM(c);if(nm)out.push(txt(256,244,nm,{f:ink,fam:'s',w:700,s:fit(nm,140,0.62,22),an:'middle'}));
  out.push(txt(256,268,'NO '+pad3(c.token),{f:ac,s:10,ls:3,an:'middle'}));
  out.push(`<rect x="0" y="366" width="512" height="146" fill="${mx(bg,ink,0.16)}"/>`);
  out.push(band(c,ink,458));return wrap(out.join(''),bg);}},

{id:'plan_extruded',name:'211 Plan, Extruded',fam:'ARCHITECTURE',tier:1,
 note:'a floor plan lifted off the page',
 params:[{k:'rooms',l:'Rooms',t:'range',min:3,max:7,d:5},{k:'wall',l:'Wall Height',t:'range',min:1,max:6,d:3}],
 // varies: the room subdivision reads the wallet, the occupied room is token % rooms
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const n=clamp(Math.round(nz(p.rooms,5)),3,7),wh=clamp(nz(p.wall,3),1,6)*0.32;
  const s=34,ox=256,oy=132;const out=[];const items=[];
  let pool=[{x:-4,y:-4,w:8,h:8}];
  for(let i=0;i<n-1;i++){const t=0.3+nib(c,i+c.token)/16*0.4,vertical=(i%2===0);
   let big=pool[0];for(const q of pool){if(q.w*q.h>big.w*big.h)big=q;}
   const idx=pool.indexOf(big);if(idx<0)break;
   if(vertical){const w1=big.w*t;pool.splice(idx,1,{x:big.x,y:big.y,w:w1,h:big.h},{x:big.x+w1,y:big.y,w:big.w-w1,h:big.h});}
   else{const h1=big.h*t;pool.splice(idx,1,{x:big.x,y:big.y,w:big.w,h:h1},{x:big.x,y:big.y+h1,w:big.w,h:big.h-h1});}}
  const mine=c.token%Math.max(1,pool.length);
  pool.forEach((rm,i)=>{const fill=i===mine?mx(bg,ac,0.42):mx(bg,ink,0.08+((i%3)*0.06));
   items.push({k:rm.x+rm.y-0.02,s:poly([iso(rm.x,rm.y,0,ox,oy,s),iso(rm.x+rm.w,rm.y,0,ox,oy,s),iso(rm.x+rm.w,rm.y+rm.h,0,ox,oy,s),iso(rm.x,rm.y+rm.h,0,ox,oy,s)],fill)});
   items.push({k:rm.x+rm.y,s:box3d(rm.x,rm.y,0,rm.w,0.16,wh,ox,oy,s,hx(mx(ink,bg,0.42)))});
   items.push({k:rm.x+rm.y+0.01,s:box3d(rm.x,rm.y,0,0.16,rm.h,wh,ox,oy,s,hx(mx(ink,bg,0.5)))});
   if(i===mine){const ct=iso(rm.x+rm.w/2,rm.y+rm.h/2,0.06,ox,oy,s);
    items.push({k:rm.x+rm.y+0.4,s:`<circle cx="${ct[0].toFixed(1)}" cy="${ct[1].toFixed(1)}" r="7" fill="${ac}"/>`});}});
  items.push({k:20,s:box3d(3.84,-4,0,0.16,8,wh,ox,oy,s,hx(mx(ink,bg,0.34)))});
  items.push({k:20.5,s:box3d(-4,3.84,0,8,0.16,wh,ox,oy,s,hx(mx(ink,bg,0.3)))});
  out.push(paint(items));
  out.push(groundShadow(256,398,230,day,ink));
  out.push(band(c,ink,456));return wrap(out.join(''),bg);}},

{id:'atrium_section',name:'212 Atrium, In Section',fam:'ARCHITECTURE',tier:1,
 note:'a floor for every claim, cut open',
 params:[{k:'floors',l:'Floors',t:'range',min:3,max:9,d:6},{k:'people',l:'Figures',t:'toggle',d:true}],
 // varies: floor count follows claims, the token decides which balcony is occupied
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const fl=clamp(c.claims>0?Math.min(c.claims,9):Math.round(nz(p.floors,6)),3,9);
  const out=[];const x0=68,y0=70,w=376,h=316,fh=h/fl;
  out.push(`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${mx(bg,ink,0.1)}"/>`);
  out.push(`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="none" stroke="${ink}" stroke-width="2"/>`);
  const light=mx(day.light,bg,0.4);
  out.push(`<polygon points="${x0+w*0.28},${y0} ${x0+w*0.72},${y0} ${x0+w*0.86},${y0+h} ${x0+w*0.14},${y0+h}" fill="${light}" opacity="${(0.1+day.height*0.24).toFixed(2)}"/>`);
  const mine=c.token%fl;const r=R(c,'atr');
  for(let f=0;f<fl;f++){const fy=y0+h-(f+1)*fh;
   const deck=f===mine?ac:mx(ink,bg,0.35);
   out.push(`<rect x="${x0}" y="${fy.toFixed(1)}" width="${(w*0.3).toFixed(1)}" height="9" fill="${deck}"/>`);
   out.push(`<rect x="${(x0+w*0.7).toFixed(1)}" y="${fy.toFixed(1)}" width="${(w*0.3).toFixed(1)}" height="9" fill="${deck}"/>`);
   out.push(`<rect x="${x0}" y="${(fy-16).toFixed(1)}" width="${(w*0.3).toFixed(1)}" height="2" fill="${mx(ink,bg,0.5)}"/>`);
   out.push(`<rect x="${(x0+w*0.7).toFixed(1)}" y="${(fy-16).toFixed(1)}" width="${(w*0.3).toFixed(1)}" height="2" fill="${mx(ink,bg,0.5)}"/>`);
   if(p.people===false){}else{const cnt=1+Math.floor(r()*3);
    for(let i=0;i<cnt;i++){const px=x0+8+r()*(w*0.28-16);
     out.push(`<rect x="${px.toFixed(1)}" y="${(fy-13).toFixed(1)}" width="3.4" height="13" rx="1.7" fill="${f===mine?ac:mx(ink,bg,0.28)}"/>`);}
    if(f===mine)out.push(`<rect x="${(x0+w*0.74).toFixed(1)}" y="${(fy-15).toFixed(1)}" width="4" height="15" rx="2" fill="${ac}"/>`);}}
  out.push(txt(256,y0+h+30,('LEVEL '+pad3(mine+1)+' · KEPT '+hhmm(c)),{f:ink,s:10,ls:3,an:'middle',op:0.65}));
  out.push(band(c,ink,458));return wrap(out.join(''),bg);}},

{id:'vault_ribs',name:'213 Vault',fam:'ARCHITECTURE',tier:1,
 note:'looking down the length of a ribbed vault',
 params:[{k:'ribs',l:'Ribs',t:'range',min:4,max:12,d:8},{k:'oculus',l:'Oculus',t:'toggle',d:true}],
 // varies: the glowing bay steps one rib deeper per token
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const n=clamp(Math.round(nz(p.ribs,8)),4,12);const out=[];const room=mx(bg,ink,0.14);
  out.push(`<rect width="512" height="512" fill="${room}"/>`);
  const vx=256,vy=262,f=280,mine=c.token%n;
  for(let i=n-1;i>=0;i--){const z=i*40,k=f/(f+z);
   const hw=214*k,top=vy-206*k,bot=vy+188*k;
   const d=`M${(vx-hw).toFixed(1)} ${bot.toFixed(1)} L${(vx-hw).toFixed(1)} ${(vy-40*k).toFixed(1)} Q${vx} ${top.toFixed(1)} ${(vx+hw).toFixed(1)} ${(vy-40*k).toFixed(1)} L${(vx+hw).toFixed(1)} ${bot.toFixed(1)}`;
   out.push(`<path d="${d} Z" fill="${mx(bg,ink,0.1+i*0.06)}"/>`);
   out.push(`<path d="${d}" fill="none" stroke="${i===mine?ac:mx(ink,bg,0.34)}" stroke-width="${(6*k).toFixed(1)}"/>`);}
  const kk=f/(f+n*40);
  if(p.oculus===false){}else{const gid=uid(c,'ocu');
   out.push(`<defs>${radGrad(gid,[[0,mx(day.light,bg,0.2),0.95],[1,mx(day.light,bg,0.2),0]],0.5,0.5,0.5)}</defs>`);
   out.push(`<ellipse cx="256" cy="${(vy-150*kk).toFixed(1)}" rx="${(60*kk+16).toFixed(1)}" ry="${(34*kk+10).toFixed(1)}" fill="url(#${gid})"/>`);}
  const nm=NM(c);if(nm)out.push(txt(256,vy+40,nm,{f:mx(bg,ink,0.7),fam:'s',w:700,s:fit(nm,120,0.62,18),an:'middle'}));
  out.push(txt(256,vy+62,'NO '+pad3(c.token),{f:ac,s:9,ls:3,an:'middle'}));
  out.push(band(c,readable(room,ink,bg),462));return wrap(out.join(''),bg);}},

{id:'tower_core',name:'214 Core Tower',fam:'ARCHITECTURE',tier:1,
 note:'one tower, the number cut into the shaft',
 params:[{k:'setback',l:'Setbacks',t:'range',min:1,max:5,d:3},{k:'crown',l:'Crown',t:'toggle',d:true}],
 // varies: setback heights come from the wallet offset by the token, the crown lights by hour
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const segs=clamp(Math.round(nz(p.setback,3)),1,5);const out=[];
  out.push(`<rect width="512" height="512" fill="${mx(bg,day.sky,day.isNight?0.55:0.2)}"/>`);
  // measure the whole tower first, then choose a scale that keeps it in frame
  const hs=[];for(let i=0;i<segs+1;i++)hs.push(1.4+nib(c,i+c.token)/16*2.2);
  const tallZ=hs.reduce((a,b)=>a+b,0)+((p.crown===false)?0:1.7);
  const s=clamp(310/(tallZ+2.6),14,44),ox=256,oy=374-1.7*s;
  const items=[];let z=0,w=3.4;
  for(let i=0;i<segs+1;i++){const h=hs[i];
   const base=mx(ink,bg,0.3+i*0.08);
   const glass=day.isNight?mx(ac,'#ffffff',0.4):sh(base,-0.35);
   items.push({k:i,s:box3d(-w/2,-w/2,z,w,w,h,ox,oy,s,hx(base))
    +faceGrid('y',w/2,-w/2,w/2,z+0.2,z+h-0.2,3,clamp(Math.round(h*1.4),1,4),ox,oy,s,glass,(a,b)=>((nib(c,i*3+a+b)+c.token)%4)>0)});
   z+=h;w=Math.max(1.1,w-0.55);}
  if(p.crown===false){}else{items.push({k:90,s:box3d(-0.08,-0.08,z,0.16,0.16,1.5,ox,oy,s,hx(mx(ink,bg,0.5)))});
   const tp=iso(0,0,z+1.6,ox,oy,s);
   items.push({k:91,s:`<circle cx="${tp[0].toFixed(1)}" cy="${tp[1].toFixed(1)}" r="${day.isNight?6:4}" fill="${ac}" opacity="${day.isNight?1:0.7}"/>`});}
  out.push(paint(items));
  const wall=iso(-1.6,1.7,0.34,ox,oy,s);
  out.push(`<text transform="${faceL(wall[0]+8,wall[1]+10)}" font-family="Georgia,serif" font-weight="700" font-size="${(s*0.78).toFixed(1)}" fill="${sh(ink,0.3)}" opacity="0.7">${esc(pad3(c.token))}</text>`);
  out.push(groundShadow(256,376,3.4*s,day,ink));
  out.push(band(c,ink,458));return wrap(out.join(''),bg);}},

{id:'brutal_stack',name:'215 Brutal Stack',fam:'ARCHITECTURE',tier:1,
 note:'heavy slabs, offset until they nearly disagree',
 params:[{k:'slabs',l:'Slabs',t:'range',min:3,max:8,d:5},{k:'shift',l:'Offset',t:'range',min:0,max:10,d:5}],
 // varies: every slab size and offset reads a different wallet nibble, shifted by the token
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const n=clamp(Math.round(nz(p.slabs,5)),3,8),sf=clamp(nz(p.shift,5),0,10)/10;
  const s=40,ox=256,oy=150;const out=[];const items=[];let z=0;
  for(let i=0;i<n;i++){const w=2.2+((nib(c,i+c.token)%5)/3),d=2.2+((nib(c,i+3+c.token)%5)/3);
   const h=0.5+((nib(c,i+7)%4)/6);
   const dx=(nib(c,i+11)/16-0.5)*2.2*sf,dy=(nib(c,i+13)/16-0.5)*2.2*sf;
   const base=i===(c.token%n)?ac:mx(ink,bg,0.26+i*0.07);
   items.push({k:z,s:box3d(-w/2+dx,-d/2+dy,z,w,d,h,ox,oy,s,hx(base))});z+=h;}
  out.push(paint(items));
  out.push(groundShadow(256,340,170,day,ink));
  out.push(txt(28,60,'MASS '+pad3(n)+' UNITS',{f:ink,s:10,ls:4,op:0.55}));
  out.push(band(c,ink,458));return wrap(out.join(''),bg);}},

{id:'bridge_span',name:'216 Span',fam:'ARCHITECTURE',tier:1,
 note:'a crossing, and the bay you stood in',
 params:[{k:'bays',l:'Bays',t:'range',min:5,max:14,d:9},{k:'kind',l:'Type',t:'select',o:['truss','suspension'],d:'truss'}],
 // varies: the marked bay is token % bays and the diagonals flip on the wallet nibbles
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const n=clamp(Math.round(nz(p.bays,9)),5,14);const out=[];
  out.push(`<rect width="512" height="512" fill="${mx(bg,day.sky,day.isNight?0.5:0.22)}"/>`);
  const x0=34,x1=478,yD=316,yT=176,bw=(x1-x0)/n,mine=c.token%n;
  out.push(`<rect x="0" y="${yD+18}" width="512" height="${512-yD-18}" fill="${mx(bg,ink,0.22)}"/>`);
  if(p.kind==='suspension'){out.push(`<path d="M${x0} ${yT} Q256 ${yD-6} ${x1} ${yT}" fill="none" stroke="${mx(ink,bg,0.3)}" stroke-width="4"/>`);
   for(let i=0;i<=n;i++){const x=x0+i*bw,t=i/n,y=yT+(yD-6-yT)*(4*t*(1-t));
    out.push(`<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${yD}" stroke="${i===mine?ac:mx(ink,bg,0.42)}" stroke-width="${i===mine?3:1.6}"/>`);}
   out.push(`<rect x="${x0-6}" y="${yT-40}" width="12" height="${yD-yT+40}" fill="${mx(ink,bg,0.24)}"/>`);
   out.push(`<rect x="${x1-6}" y="${yT-40}" width="12" height="${yD-yT+40}" fill="${mx(ink,bg,0.24)}"/>`);}
  else{out.push(`<line x1="${x0}" y1="${yT}" x2="${x1}" y2="${yT}" stroke="${mx(ink,bg,0.3)}" stroke-width="5"/>`);
   for(let i=0;i<n;i++){const a=x0+i*bw,b=a+bw,flip=(nib(c,i+c.token)%2===0);
    out.push(`<line x1="${a.toFixed(1)}" y1="${flip?yT:yD}" x2="${b.toFixed(1)}" y2="${flip?yD:yT}" stroke="${i===mine?ac:mx(ink,bg,0.42)}" stroke-width="${i===mine?3.4:2}"/>`);
    out.push(`<line x1="${a.toFixed(1)}" y1="${yT}" x2="${a.toFixed(1)}" y2="${yD}" stroke="${mx(ink,bg,0.46)}" stroke-width="2"/>`);}
   out.push(`<line x1="${x1}" y1="${yT}" x2="${x1}" y2="${yD}" stroke="${mx(ink,bg,0.46)}" stroke-width="2"/>`);}
  out.push(`<rect x="${x0-10}" y="${yD}" width="${x1-x0+20}" height="16" fill="${mx(ink,bg,0.2)}"/>`);
  out.push(`<circle cx="${(x0+mine*bw+bw/2).toFixed(1)}" cy="${yD-8}" r="6" fill="${ac}"/>`);
  out.push(txt(256,yD+52,('BAY '+pad3(mine+1)+' OF '+pad3(n)),{f:ink,s:10,ls:3,an:'middle',op:0.6}));
  out.push(band(c,ink,458));return wrap(out.join(''),bg);}},

// ============================================================== SCULPTURE
{id:'monolith_carved',name:'217 Monolith',fam:'SCULPTURE',tier:1,
 note:'the number is cut into the stone, not printed on it',
 params:[{k:'slim',l:'Slenderness',t:'range',min:2,max:9,d:5},{k:'chip',l:'Weathering',t:'toggle',d:true}],
 // varies: proportion and the chipped edge come from the wallet, the carved number is the token
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const out=[];const gid=uid(c,'msky');
  out.push(`<defs>${linGrad(gid,[[0,mx(bg,day.sky,0.55)],[1,mx(bg,day.far,0.3)]],0,0,0,1)}</defs>`);
  out.push(`<rect width="512" height="512" fill="url(#${gid})"/>`);
  const slim=clamp(nz(p.slim,5),2,9);
  const w=1.0+(9-slim)*0.18,d=w*0.72,h=3.0+nib(c,2)/16*1.6;
  const s=52,ox=256,oy=140;const stone=mx(ink,bg,0.34);
  out.push(groundShadow(256,392,120*w,day,ink));
  out.push(poly([iso(-3,-3,0,ox,oy,s),iso(3,-3,0,ox,oy,s),iso(3,3,0,ox,oy,s),iso(-3,3,0,ox,oy,s)],mx(bg,ink,0.12)));
  out.push(box3d(-w/2,-d/2,0,w,d,h,ox,oy,s,hx(stone)));
  if(p.chip===false){}else{const r=R(c,'chip');
   for(let i=0;i<6;i++){const zz=h*r(),uu=-w/2+w*r();const q=iso(uu,d/2,zz,ox,oy,s);
    out.push(`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${(1.5+r()*3).toFixed(1)}" fill="${sh(stone,-0.5)}" opacity="0.4"/>`);}}
  const anchor=iso(-w/2+0.16,d/2,h*0.52,ox,oy,s);
  const carve=(dx,dy,col,op)=>`<text transform="${faceL(anchor[0]+dx,anchor[1]+dy)}" font-family="Georgia,serif" font-weight="700" font-size="44" fill="${col}" opacity="${op}">${esc(pad3(c.token))}</text>`;
  out.push(carve(1.6,1.6,sh(stone,0.34),0.85));
  out.push(carve(0,0,sh(stone,-0.42),0.95));
  const nm=NM(c);if(nm){const na=iso(w/2,-d/2+0.16,h*0.86,ox,oy,s);
   out.push(`<text transform="${faceR(na[0],na[1])}" font-family="ui-monospace,Menlo,monospace" font-size="${fit(nm,120,0.66,13).toFixed(1)}" letter-spacing="2" fill="${sh(stone,-0.3)}" opacity="0.8">${esc(nm)}</text>`);}
  out.push(band(c,readable(mx(bg,day.far,0.3),ink,bg),458));return wrap(out.join(''),bg);}},

{id:'folded_paper',name:'218 Folded Paper',fam:'SCULPTURE',tier:1,
 note:'one sheet, folded until it stands up',
 params:[{k:'folds',l:'Folds',t:'range',min:5,max:16,d:10},{k:'open',l:'Opening',t:'range',min:2,max:9,d:6}],
 // varies: fold depths read the wallet from a token offset, so every sheet folds differently
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const n=clamp(Math.round(nz(p.folds,10)),5,16),op=clamp(nz(p.open,6),2,9)/10;
  const out=[];const cx=256,cy=268,r0=52,r1=176;
  const start=-Math.PI*0.5-Math.PI*op,span=Math.PI*2*op;
  const sheet=mx(bg,ink,0.05);
  for(let i=0;i<n;i++){const a0=start+span*(i/n),a1=start+span*((i+1)/n);
   const bend=0.55+nib(c,i+c.token)/16*0.5;
   const ri0=r0*(i%2===0?1:0.86),ro=r1*(i%2===0?bend:1);
   const pts=[[cx+Math.cos(a0)*ri0,cy+Math.sin(a0)*ri0*0.72],
              [cx+Math.cos(a0)*ro,cy+Math.sin(a0)*ro*0.72],
              [cx+Math.cos(a1)*ro,cy+Math.sin(a1)*ro*0.72],
              [cx+Math.cos(a1)*ri0,cy+Math.sin(a1)*ri0*0.72]];
   const face=(i%2===0)?sh(sheet,-0.02+0.1*day.height):sh(sheet,-0.24);
   const fill=(i===(c.token%n))?mx(face,ac,0.42):face;
   out.push(poly(pts,fill,` stroke="${sh(ink,0.1)}" stroke-width="0.6" stroke-opacity="0.35"`));}
  out.push(groundShadow(256,392,190,day,ink));
  out.push(txt(256,64,('ONE SHEET · '+pad3(n)+' FOLDS'),{f:ink,s:10,ls:4,an:'middle',op:0.55}));
  out.push(band(c,ink,456));return wrap(out.join(''),bg);}},

{id:'ribbon_twist',name:'219 Ribbon',fam:'SCULPTURE',tier:1,
 note:'a flat band twisting through the frame, front and back shaded apart',
 params:[{k:'turns',l:'Waves',t:'range',min:1,max:5,d:2},{k:'twist',l:'Twists',t:'range',min:1,max:8,d:4}],
 // varies: the phase of the twist steps with the token, so no two ribbons show the same face
 render(p,c){const{bg,ink,ac}=P(c);const out=[];
  const turns=clamp(nz(p.turns,2),1,5),tw=clamp(nz(p.twist,4),1,8);
  const seg=48,x0=58,len=396,cy=250,amp=88,hw=44;
  const ph=(c.token%12)/12*Math.PI*2;
  const pt=(t)=>{const x=x0+len*t,y=cy+amp*Math.sin(t*Math.PI*turns+ph*0.3);
   const a=ph+t*Math.PI*tw;return {x,y,a};};
  for(let i=0;i<seg;i++){const A=pt(i/seg),B=pt((i+1)/seg);
   const ca=Math.cos(A.a),cb=Math.cos(B.a),sa=Math.sin(A.a),sb=Math.sin(B.a);
   const pts=[[A.x+sa*hw*0.3,A.y-ca*hw],[B.x+sb*hw*0.3,B.y-cb*hw],[B.x-sb*hw*0.3,B.y+cb*hw],[A.x-sa*hw*0.3,A.y+ca*hw]];
   const facing=(ca+cb)/2;
   const base=facing>=0?mx(ink,bg,0.3+facing*0.4):mx(ac,ink,0.45-facing*0.3);
   out.push(poly(pts,base,` stroke="${sh(base,-0.3)}" stroke-width="0.5"`));}
  out.push(txt(28,58,'BAND · '+pad3(c.token),{f:ac,s:11,ls:3,w:700}));
  out.push(band(c,ink,458));return wrap(out.join(''),bg);}},

{id:'slab_bust',name:'220 Slab Bust',fam:'SCULPTURE',tier:1,
 note:'a head suggested by stacked stone, never described',
 params:[{k:'slabs',l:'Slabs',t:'range',min:5,max:12,d:8},{k:'lean',l:'Lean',t:'range',min:0,max:8,d:3}],
 // varies: slab widths are the letters of the name, the lean direction flips on the token
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const nm=NM(c)||'MEMORY';const n=clamp(Math.round(nz(p.slabs,8)),5,12);
  const lean=clamp(nz(p.lean,3),0,8)/10*((c.token%2===0)?1:-1);
  const s=36,ox=256,oy=132;const out=[];const items=[];let z=0;
  out.push(poly([iso(-3,-3,0,ox,oy,s),iso(3,-3,0,ox,oy,s),iso(3,3,0,ox,oy,s),iso(-3,3,0,ox,oy,s)],mx(bg,ink,0.1)));
  items.push({k:-1,s:box3d(-1.5,-1.5,0,3,3,0.34,ox,oy,s,hx(mx(ink,bg,0.24)))});z=0.34;
  for(let i=0;i<n;i++){const ch=nm.charCodeAt(i%nm.length);
   const w=0.7+((ch%7)/7)*1.5,d=0.7+((ch%5)/5)*1.3,h=0.24+((ch%4)/9);
   const dx=lean*i*0.14,dy=lean*i*0.08;
   const base=i===(c.token%n)?mx(ac,ink,0.25):mx(ink,bg,0.3+i*0.045);
   items.push({k:z,s:box3d(-w/2+dx,-d/2+dy,z,w,d,h,ox,oy,s,hx(base))});z+=h;}
  out.push(paint(items));
  out.push(groundShadow(256,356,150,day,ink));
  out.push(txt(28,58,'CARVED IN '+pad3(n),{f:ink,s:10,ls:4,op:0.55}));
  out.push(band(c,ink,458));return wrap(out.join(''),bg);}},

{id:'wire_polyhedron',name:'221 Wire Solid',fam:'SCULPTURE',tier:1,
 note:'an icosahedron held at the angle the memory was kept',
 params:[{k:'fill',l:'Faces',t:'toggle',d:true},{k:'size',l:'Scale',t:'range',min:5,max:12,d:9}],
 // varies: the viewing angle is derived from the token, so each solid presents a different face
 render(p,c){const{bg,ink,ac}=P(c);const out=[];
  const g=1.6180339887,R0=clamp(nz(p.size,9),5,12)*15;
  const V=[[-1,g,0],[1,g,0],[-1,-g,0],[1,-g,0],[0,-1,g],[0,1,g],[0,-1,-g],[0,1,-g],[g,0,-1],[g,0,1],[-g,0,-1],[-g,0,1]];
  const ax=0.42+((c.token%17)/17)*0.9,ay=((c.token%23)/23)*Math.PI*2+hourOf(c)*0.05;
  const rot=(v)=>{const[x,y,z]=v;
   const x1=x*Math.cos(ay)+z*Math.sin(ay),z1=-x*Math.sin(ay)+z*Math.cos(ay);
   const y1=y*Math.cos(ax)-z1*Math.sin(ax),z2=y*Math.sin(ax)+z1*Math.cos(ax);
   return [x1,y1,z2];};
  const Q=V.map(rot);const nrm=Math.sqrt(1+g*g);
  const proj=(q)=>[256+q[0]/nrm*R0,244+q[1]/nrm*R0];
  const edges=[];
  for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){
   const dx=V[i][0]-V[j][0],dy=V[i][1]-V[j][1],dz=V[i][2]-V[j][2];
   if(Math.abs(Math.sqrt(dx*dx+dy*dy+dz*dz)-2)<0.05)edges.push([i,j]);}
  if(p.fill===false){}else{
   const tris=[];
   for(let a=0;a<edges.length;a++)for(let b=a+1;b<edges.length;b++){
    const e1=edges[a],e2=edges[b];const sharedA=e1[0]===e2[0]?e1[0]:(e1[1]===e2[0]?e1[1]:(e1[0]===e2[1]?e1[0]:(e1[1]===e2[1]?e1[1]:-1)));
    if(sharedA<0)continue;const u=e1[0]===sharedA?e1[1]:e1[0],w=e2[0]===sharedA?e2[1]:e2[0];
    if(w<=u)continue;
    const ok=edges.some((e)=>(e[0]===u&&e[1]===w)||(e[0]===w&&e[1]===u));
    if(ok===false)continue;
    tris.push([sharedA,u,w]);}
   const seen={};const uniq=tris.filter((t)=>{const k=t.slice().sort((m,q)=>m-q).join(',');if(seen[k])return false;seen[k]=1;return true;});
   uniq.map((t)=>({t,z:(Q[t[0]][2]+Q[t[1]][2]+Q[t[2]][2])/3}))
       .sort((a,b)=>a.z-b.z)
       .forEach((o,i)=>{const pts=o.t.map((k)=>proj(Q[k]));
        const lit=clamp(0.5+o.z/3,0,1);
        const face=i===(c.token%Math.max(1,uniq.length))?ac:mx(bg,ink,0.12+lit*0.4);
        out.push(poly(pts,face,` opacity="0.9"`));});}
  edges.map(([i,j])=>({i,j,z:(Q[i][2]+Q[j][2])/2})).sort((a,b)=>a.z-b.z).forEach(({i,j,z})=>{
   const a=proj(Q[i]),b=proj(Q[j]);
   out.push(`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${ink}" stroke-width="${(0.8+clamp(0.5+z/3,0,1)*1.6).toFixed(2)}" opacity="${(0.28+clamp(0.5+z/3,0,1)*0.6).toFixed(2)}"/>`);});
  Q.map((q,i)=>({q,i})).sort((a,b)=>a.q[2]-b.q[2]).forEach(({q,i})=>{const a=proj(q);
   out.push(`<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="${(1.6+clamp(0.5+q[2]/3,0,1)*2.4).toFixed(1)}" fill="${i===(c.token%12)?ac:ink}"/>`);});
  out.push(band(c,ink,458));return wrap(out.join(''),bg);}},

{id:'cast_relief',name:'222 Relief',fam:'SCULPTURE',tier:1,
 note:'raised, with a shadow that agrees with the hour',
 params:[{k:'sym',l:'Mark',t:'select',o:['initial','glyph','number'],d:'initial'},{k:'depth',l:'Relief',t:'range',min:2,max:12,d:7}],
 // varies: the panel border pattern and the mark itself change with the token, the shadow with the hour
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const out=[];const stone=mx(bg,ink,0.16);
  out.push(`<rect width="512" height="512" fill="${stone}"/>`);
  const dep=clamp(nz(p.depth,7),2,12);const dx=day.shadowDir*dep*0.7,dy=dep*0.9;
  out.push(`<rect x="52" y="52" width="408" height="408" fill="none" stroke="${sh(stone,-0.24)}" stroke-width="10"/>`);
  out.push(`<rect x="52" y="52" width="408" height="408" fill="none" stroke="${sh(stone,0.2)}" stroke-width="2"/>`);
  for(let i=0;i<24;i++){const on=((nib(c,i)+c.token)%3)>0;if(on===false)continue;
   const t=i/24,x=72+t*368;
   out.push(`<rect x="${x.toFixed(1)}" y="76" width="7" height="7" fill="${sh(stone,-0.18)}"/>`);
   out.push(`<rect x="${x.toFixed(1)}" y="429" width="7" height="7" fill="${sh(stone,-0.18)}"/>`);}
  const mark=String(p.sym||'initial');
  const drawMark=(fill,ox2,oy2)=>{
   if(mark==='glyph'){const gk=GLYPHKEYS[(c.token+nib(c,1))%GLYPHKEYS.length];
    return GLYPHS[gk](166+ox2,166+oy2,180,fill,fill);}
   const s2=mark==='number'?120:210;const str=mark==='number'?pad3(c.token):INI(c);
   return txt(256+ox2,(mark==='number'?300:326)+oy2,str,{f:fill,fam:'s',w:700,s:s2,an:'middle'});};
  out.push(drawMark(sh(stone,-0.36),dx,dy));
  out.push(drawMark(sh(stone,0.14),0,0));
  out.push(drawMark(sh(stone,0.3),-1.5,-1.5).replace(/opacity="[^"]*"/,''));
  const nm=NM(c);if(nm)out.push(txt(256,412,nm,{f:sh(stone,-0.3),s:fit(nm,300,0.66,13),ls:4,an:'middle',op:0.9}));
  out.push(txt(256,486,[c.date,c.place].filter(Boolean).join('  ·  ').toUpperCase(),{f:readable(bg,ink,stone),s:9,ls:3,an:'middle',op:0.6}));
  return wrap(out.join(''),bg);}},

{id:'balance_stack',name:'223 Balance',fam:'SCULPTURE',tier:1,
 note:'one stone per claim, resting on the one below',
 params:[{k:'sway',l:'Sway',t:'range',min:0,max:10,d:5},{k:'shadow',l:'Cast Shadow',t:'toggle',d:true}],
 // varies: stone count follows claims, every stone shape reads a wallet nibble at a token offset
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const n=clamp(c.claims>0?c.claims:5,3,9),sway=clamp(nz(p.sway,5),0,10)/10;
  const out=[];let y=404,x=256;const mine=c.token%n;
  if(p.shadow===false){}else out.push(groundShadow(256,414,150,day,ink));
  out.push(`<ellipse cx="256" cy="414" rx="150" ry="18" fill="${mx(bg,ink,0.14)}"/>`);
  for(let i=0;i<n;i++){const k=nib(c,i+c.token);
   const rw=64-i*4.4+((k%5)-2)*3,rh=(15+(k%6)*3.4);
   x=256+Math.sin(i*1.4+c.token*0.7)*sway*20;
   const base=i===mine?ac:mx(ink,bg,0.26+i*0.06);
   out.push(`<ellipse cx="${x.toFixed(1)}" cy="${(y-rh*0.5).toFixed(1)}" rx="${Math.max(14,rw).toFixed(1)}" ry="${rh.toFixed(1)}" fill="${sh(base,-0.16)}"/>`);
   out.push(`<ellipse cx="${x.toFixed(1)}" cy="${(y-rh*0.72).toFixed(1)}" rx="${Math.max(12,rw*0.9).toFixed(1)}" ry="${(rh*0.8).toFixed(1)}" fill="${sh(base,0.1+day.height*0.14)}"/>`);
   y-=rh*1.45;}
  out.push(txt(28,58,'STONES '+pad3(n),{f:ink,s:10,ls:4,op:0.55}));
  out.push(txt(28,78,'YOURS IS '+pad3(mine+1),{f:ac,s:11,ls:2,w:700}));
  out.push(band(c,ink,458));return wrap(out.join(''),bg);}},

// ================================================================== DEPTH
{id:'corridor_vanish',name:'224 Corridor',fam:'DEPTH',tier:1,
 note:'one point perspective, the name at the vanishing point',
 params:[{k:'bays',l:'Bays',t:'range',min:5,max:14,d:9},{k:'doors',l:'Doors',t:'toggle',d:true}],
 // varies: which bay holds the open door steps with the token, the far light follows the hour
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const n=clamp(Math.round(nz(p.bays,9)),5,14);const out=[];
  const vx=256,vy=244,f=300;const mine=c.token%n;
  out.push(`<rect width="512" height="512" fill="${mx(bg,ink,0.06)}"/>`);
  for(let i=n-1;i>=0;i--){const z=i*42,k=f/(f+z),k2=f/(f+z+42);
   const hw=250*k,hh=230*k,hw2=250*k2,hh2=230*k2;
   const L=vx-hw,Rr=vx+hw,T=vy-hh,B=vy+hh;
   const L2=vx-hw2,R2=vx+hw2,T2=vy-hh2,B2=vy+hh2;
   const tone=0.08+i*0.055;
   out.push(poly([[L,T],[L2,T2],[L2,B2],[L,B]],mx(bg,ink,tone+0.12)));
   out.push(poly([[Rr,T],[R2,T2],[R2,B2],[Rr,B]],mx(bg,ink,tone+0.03)));
   out.push(poly([[L,B],[L2,B2],[R2,B2],[Rr,B]],mx(bg,ink,tone+0.2)));
   out.push(poly([[L,T],[L2,T2],[R2,T2],[Rr,T]],mx(bg,ink,tone+0.26)));
   if(i===mine){const glow=mx(ac,day.light,0.35);
    out.push(poly([[L2,T2+hh2*0.42],[L2,B2],[L,B],[L,T+hh*0.42]],glow,' opacity="0.55"'));}
   if(p.doors===false){}else if(i%2===0){
    out.push(`<rect x="${(L2-1).toFixed(1)}" y="${(vy-hh2*0.62).toFixed(1)}" width="${Math.max(2,(L-L2)).toFixed(1)}" height="${(hh2*1.5).toFixed(1)}" fill="${sh(ink,0.12)}" opacity="0.25"/>`);}}
  const kEnd=f/(f+n*42);
  const gid=uid(c,'cend');
  out.push(`<defs>${radGrad(gid,[[0,mx(day.light,bg,0.15),0.9],[1,mx(day.light,bg,0.15),0]],0.5,0.5,0.5)}</defs>`);
  out.push(`<rect x="${(vx-250*kEnd).toFixed(1)}" y="${(vy-230*kEnd).toFixed(1)}" width="${(500*kEnd).toFixed(1)}" height="${(460*kEnd).toFixed(1)}" fill="${mx(bg,day.far,0.5)}"/>`);
  out.push(`<ellipse cx="${vx}" cy="${vy}" rx="${(300*kEnd+40).toFixed(1)}" ry="${(280*kEnd+40).toFixed(1)}" fill="url(#${gid})"/>`);
  const nm=NM(c);if(nm)out.push(txt(vx,vy+2,nm,{f:ink,fam:'s',w:700,s:fit(nm,110,0.62,19),an:'middle'}));
  out.push(txt(vx,vy+22,'NO '+pad3(c.token),{f:ac,s:9,ls:3,an:'middle'}));
  out.push(band(c,ink,470));return wrap(out.join(''),bg);}},

{id:'glass_panes',name:'225 Glass Panes',fam:'DEPTH',tier:1,
 note:'the name floats between sheets, not on one of them',
 params:[{k:'panes',l:'Panes',t:'range',min:3,max:7,d:5},{k:'tint',l:'Tint',t:'range',min:0,max:10,d:4}],
 // varies: which pane carries the name, and the seeded marks on each sheet, move with the token
 render(p,c){const{bg,ink,ac}=P(c);const out=[];const r=R(c,'glass');
  const n=clamp(Math.round(nz(p.panes,5)),3,7),tint=clamp(nz(p.tint,4),0,10)/10;
  out.push(`<rect width="512" height="512" fill="${mx(bg,ink,0.05)}"/>`);
  const hold=c.token%n;let held='';
  for(let i=0;i<n;i++){const t=i/(n-1||1);
   const w=170+t*164,h=190+t*178;
   const cx=256+(t-0.5)*54,cy=250+(t-0.5)*44;
   const x=cx-w/2,y=cy-h/2;
   out.push(`<rect x="${(x+11).toFixed(1)}" y="${(y+15).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${ink}" opacity="${(0.09+t*0.09).toFixed(2)}"/>`);
   out.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${mx(mx(bg,ink,0.08+t*0.16),ac,tint*0.34)}" opacity="0.52" stroke="${mx(ink,bg,0.2)}" stroke-width="2"/>`);
   out.push(`<path d="M${x.toFixed(1)} ${(y+h*0.7).toFixed(1)} L${(x+w*0.42).toFixed(1)} ${y.toFixed(1)} L${(x+w*0.66).toFixed(1)} ${y.toFixed(1)} L${x.toFixed(1)} ${(y+h*0.92).toFixed(1)} Z" fill="#ffffff" opacity="0.13"/>`);
   for(let m=0;m<3;m++){const mx2=x+12+r()*(w-24),my=y+16+r()*(h-32);
    out.push(`<circle cx="${mx2.toFixed(1)}" cy="${my.toFixed(1)}" r="${(1.4+r()*2.6).toFixed(1)}" fill="${ink}" opacity="${(0.2+t*0.3).toFixed(2)}"/>`);}
   if(i===hold){const nm=NM(c)||'MEMORY';const gr=mx(mx(bg,ink,0.1+t*0.12),ac,tint*0.3);
    // held last: the name belongs between the sheets, so nothing may cover it
    held=txt(cx+2,cy+9,nm,{f:ink,fam:'s',w:700,s:fit(nm,w-40,0.6,30),an:'middle',op:0.25})
     +txt(cx,cy+6,nm,{f:readable(gr,ink,bg),fam:'s',w:700,s:fit(nm,w-40,0.6,30),an:'middle'})
     +txt(cx,cy+30,'NO '+pad3(c.token),{f:ac,s:11,ls:3,an:'middle',w:700});}}
  out.push(held);
  out.push(capC(c,ink,472));return wrap(out.join(''),bg);}},

{id:'shadow_box',name:'226 Shadow Box',fam:'DEPTH',tier:1,
 note:'objects at different depths, each casting onto the back wall',
 params:[{k:'items',l:'Objects',t:'range',min:3,max:8,d:5},{k:'rim',l:'Deep Rim',t:'toggle',d:true}],
 // varies: object shapes and depths are seeded per token, the cast direction follows the hour
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const r=R(c,'sbox');const n=clamp(Math.round(nz(p.items,5)),3,8);const out=[];
  const X=64,Y=64,W=384,H=384;
  out.push(`<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="${mx(bg,ink,0.1)}"/>`);
  const inset=34;
  out.push(poly([[X,Y],[X+inset,Y+inset],[X+W-inset,Y+inset],[X+W,Y]],sh(mx(bg,ink,0.1),-0.3)));
  out.push(poly([[X,Y+H],[X+inset,Y+H-inset],[X+W-inset,Y+H-inset],[X+W,Y+H]],sh(mx(bg,ink,0.1),0.12)));
  out.push(poly([[X,Y],[X+inset,Y+inset],[X+inset,Y+H-inset],[X,Y+H]],sh(mx(bg,ink,0.1),-0.16)));
  out.push(poly([[X+W,Y],[X+W-inset,Y+inset],[X+W-inset,Y+H-inset],[X+W,Y+H]],sh(mx(bg,ink,0.1),-0.06)));
  out.push(`<rect x="${X+inset}" y="${Y+inset}" width="${W-inset*2}" height="${H-inset*2}" fill="${mx(bg,ink,0.03)}"/>`);
  const objs=[];
  for(let i=0;i<n;i++){const d=r();const cx=X+inset+26+r()*(W-inset*2-52),cy=Y+inset+26+r()*(H-inset*2-52);
   objs.push({d,cx,cy,k:Math.floor(r()*3),sz:12+r()*22,mine:i===(c.token%n)});}
  objs.sort((a,b)=>a.d-b.d);
  for(const o of objs){const off=(1-o.d)*day.shadowLen*11;
   const sx=o.cx+day.shadowDir*off,sy=o.cy+off*0.8;
   const shp=(x,y,f,op)=>{const e=(op===undefined)?'':` opacity="${op}"`;
    if(o.k===0)return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${o.sz.toFixed(1)}" fill="${f}"${e}/>`;
    if(o.k===1)return `<rect x="${(x-o.sz).toFixed(1)}" y="${(y-o.sz).toFixed(1)}" width="${(o.sz*2).toFixed(1)}" height="${(o.sz*2).toFixed(1)}" fill="${f}"${e}/>`;
    return `<polygon points="${x.toFixed(1)},${(y-o.sz).toFixed(1)} ${(x+o.sz).toFixed(1)},${(y+o.sz*0.8).toFixed(1)} ${(x-o.sz).toFixed(1)},${(y+o.sz*0.8).toFixed(1)}" fill="${f}"${e}/>`;};
   out.push(shp(sx,sy,ink,(0.1+(1-o.d)*0.2).toFixed(2)));
   out.push(shp(o.cx,o.cy,o.mine?ac:mx(ink,bg,0.2+o.d*0.4)));}
  if(p.rim===false){}else out.push(`<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="none" stroke="${sh(ink,-0.2)}" stroke-width="8"/>`);
  out.push(band(c,ink,486));return wrap(out.join(''),bg);}},

{id:'parallax_layers',name:'227 Cut Layers',fam:'DEPTH',tier:1,
 note:'cut paper hills, each layer further and paler',
 params:[{k:'layers',l:'Layers',t:'range',min:4,max:10,d:7},{k:'moon',l:'Sun Or Moon',t:'toggle',d:true}],
 // varies: each ridge is seeded per token, the sky and the disc follow the kept hour
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const n=clamp(Math.round(nz(p.layers,7)),4,10);const out=[];const gid=uid(c,'psky');
  out.push(`<defs>${linGrad(gid,[[0,mx(bg,day.sky,0.8)],[1,mx(bg,day.far,0.7)]],0,0,0,1)}</defs>`);
  out.push(`<rect width="512" height="512" fill="url(#${gid})"/>`);
  if(p.moon===false){}else{const dx=60+((c.token%9)/9)*392,dy=180-day.height*104;
   out.push(`<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="${day.isNight?22:30}" fill="${mx(day.light,bg,0.15)}" opacity="0.9"/>`);}
  for(let i=0;i<n;i++){const t=i/(n-1||1);
   const ns=noise2d(hashStr('lay:'+c.seed+':'+c.token+':'+i));
   const baseY=180+t*230;
   let d=`M0 512 L0 ${baseY.toFixed(1)}`;
   for(let x=0;x<=512;x+=16){const h=(ns(x*0.012,i*3.1)-0.5)*(70-t*38);
    d+=` L${x} ${(baseY+h).toFixed(1)}`;}
   d+=' L512 512 Z';
   const col=mx(mx(bg,day.far,0.5),ink,0.12+t*0.55);
   out.push(`<path d="${d}" fill="${col}"/>`);
   out.push(`<path d="${d}" fill="#ffffff" opacity="${(0.05*(1-t)).toFixed(3)}"/>`);}
  const nm=NM(c);if(nm)out.push(txt(256,84,nm,{f:readable(mx(bg,day.sky,0.8),ink,bg),fam:'s',w:700,s:fit(nm,360,0.6,30),an:'middle'}));
  out.push(txt(256,110,('NO '+pad3(c.token)+' · '+hhmm(c)),{f:ac,s:10,ls:4,an:'middle'}));
  out.push(capC(c,readable(mx(bg,ink,0.6),ink,bg),490));return wrap(out.join(''),bg);}},

{id:'tunnel_frames',name:'228 Frames In Frames',fam:'DEPTH',tier:1,
 note:'the same frame, receding, until it is a dot',
 params:[{k:'depth',l:'Frames',t:'range',min:6,max:20,d:13},{k:'spin',l:'Twist',t:'range',min:0,max:12,d:5}],
 // varies: the twist per frame reads the wallet, the accented ring is token % frames
 render(p,c){const{bg,ink,ac}=P(c);const out=[];
  const n=clamp(Math.round(nz(p.depth,13)),6,20),spin=clamp(nz(p.spin,5),0,12);
  const mine=c.token%n;const base=nib(c,1)/16;
  out.push(`<rect width="512" height="512" fill="${mx(bg,ink,0.05)}"/>`);
  for(let i=0;i<n;i++){const t=i/n,k=Math.pow(0.82,i);
   const w=430*k,h=430*k,ang=(i*spin*(base>0.5?1:-1))+(c.token%36);
   const col=i===mine?ac:mx(bg,ink,0.1+t*0.62);
   out.push(`<rect x="${(256-w/2).toFixed(1)}" y="${(250-h/2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${Math.max(1,10*k).toFixed(1)}" transform="rotate(${ang.toFixed(1)} 256 250)"/>`);}
  out.push(`<circle cx="256" cy="250" r="7" fill="${ac}"/>`);
  const nm=NM(c);if(nm)out.push(txt(256,300,nm,{f:ink,fam:'s',w:700,s:fit(nm,150,0.6,20),an:'middle'}));
  out.push(band(c,ink,470));return wrap(out.join(''),bg);}},

{id:'strata_core',name:'229 Core Sample',fam:'DEPTH',tier:1,
 note:'a drilled column, one band per claim',
 params:[{k:'tube',l:'Glass Tube',t:'toggle',d:true},{k:'width',l:'Bore',t:'range',min:4,max:12,d:8}],
 // varies: band thicknesses and colours read the wallet from a token offset
 render(p,c){const{bg,ink,ac}=P(c);const out=[];
  const n=clamp(c.claims>0?Math.min(c.claims,14):8,4,14);
  const rw=clamp(nz(p.width,8),4,12)*9,rx=rw,ry=rw*0.3;
  const top=92,bot=420,span=bot-top;const cx=256;
  const mine=c.token%n;let y=top;const bands=[];
  let tot=0;const ths=[];for(let i=0;i<n;i++){const t=0.5+nib(c,i+c.token)/16;ths.push(t);tot+=t;}
  for(let i=0;i<n;i++){const h=span*(ths[i]/tot);
   const col=i===mine?ac:mx(mx(bg,ink,0.2+ (nib(c,i+2)/16)*0.55),ac,(nib(c,i+5)%3)*0.08);
   bands.push({y,h,col,i});y+=h;}
  for(const b of bands){
   out.push(`<rect x="${(cx-rx).toFixed(1)}" y="${b.y.toFixed(1)}" width="${(rx*2).toFixed(1)}" height="${b.h.toFixed(1)}" fill="${b.col}"/>`);
   out.push(`<rect x="${(cx-rx).toFixed(1)}" y="${b.y.toFixed(1)}" width="${(rx*0.5).toFixed(1)}" height="${b.h.toFixed(1)}" fill="#000000" opacity="0.16"/>`);
   out.push(`<rect x="${(cx+rx*0.42).toFixed(1)}" y="${b.y.toFixed(1)}" width="${(rx*0.58).toFixed(1)}" height="${b.h.toFixed(1)}" fill="#000000" opacity="0.08"/>`);
   out.push(`<ellipse cx="${cx}" cy="${b.y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${sh(b.col,0.16)}"/>`);
   out.push(`<line x1="${(cx+rx+8).toFixed(1)}" y1="${b.y.toFixed(1)}" x2="${(cx+rx+34).toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${ink}" stroke-width="0.8" opacity="0.5"/>`);
   out.push(txt(cx+rx+40,b.y+4,pad3(b.i+1),{f:b.i===mine?ac:ink,s:9,ls:1,op:b.i===mine?1:0.55}));}
  out.push(`<ellipse cx="${cx}" cy="${bot.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${sh(bands[bands.length-1].col,-0.3)}"/>`);
  if(p.tube===false){}else{
   out.push(`<rect x="${(cx-rx-5).toFixed(1)}" y="${(top-8).toFixed(1)}" width="${(rx*2+10).toFixed(1)}" height="${(span+16).toFixed(1)}" fill="none" stroke="${mx(ink,bg,0.55)}" stroke-width="1.4" opacity="0.7"/>`);
   out.push(`<rect x="${(cx-rx+3).toFixed(1)}" y="${top.toFixed(1)}" width="6" height="${span.toFixed(1)}" fill="#ffffff" opacity="0.14"/>`);}
  out.push(txt(cx-rx-16,top-16,'DEPTH 0',{f:ink,s:9,ls:2,an:'end',op:0.5}));
  out.push(band(c,ink,458));return wrap(out.join(''),bg);}},

{id:'card_depth_stack',name:'230 Stack Of Days',fam:'DEPTH',tier:1,
 note:'a deck fanned out, yours pulled forward',
 params:[{k:'cards',l:'Cards',t:'range',min:4,max:12,d:8},{k:'fan',l:'Fan',t:'range',min:0,max:12,d:6}],
 // varies: the card pulled forward is token % cards, and the fan angle reads the wallet
 render(p,c){const{bg,ink,ac}=P(c);const out=[];
  const n=clamp(Math.round(nz(p.cards,8)),4,12),fan=clamp(nz(p.fan,6),0,12);
  const mine=c.token%n;
  out.push(`<rect width="512" height="512" fill="${mx(bg,ink,0.06)}"/>`);
  let front='';
  for(let i=0;i<n;i++){const t=i/(n-1||1);
   const ang=(t-0.5)*fan*2.4+((nib(c,i)/16)-0.5)*2;
   const pull=i===mine?26:0;
   const x=256-104+(t-0.5)*30,y=118+i*((250-n*6)/n)-pull;
   const col=i===mine?ac:mx(bg,ink,0.08+t*0.3);
   let g=`<g transform="rotate(${ang.toFixed(1)} 256 ${(y+70).toFixed(1)})">`;
   g+=`<rect x="${(x+5).toFixed(1)}" y="${(y+7).toFixed(1)}" width="208" height="132" rx="10" fill="${ink}" opacity="0.12"/>`;
   g+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="208" height="132" rx="10" fill="${col}" stroke="${sh(col,-0.24)}" stroke-width="1.2"/>`;
   g+=`<rect x="${(x+14).toFixed(1)}" y="${(y+14).toFixed(1)}" width="60" height="6" rx="3" fill="${readable(col,ink,bg)}" opacity="0.5"/>`;
   if(i===mine){const nm=NM(c)||'MEMORY';
    g+=txt(x+104,y+72,nm,{f:readable(col,ink,bg),fam:'s',w:700,s:fit(nm,180,0.6,26),an:'middle'});
    g+=txt(x+104,y+98,'NO '+pad3(c.token),{f:readable(col,ink,bg),s:10,ls:3,an:'middle',op:0.75});}
   else g+=txt(x+104,y+76,pad3(i+1),{f:readable(col,ink,bg),s:18,ls:2,an:'middle',op:0.35});
   g+='</g>';
   // the pulled card is out of the deck, so it is out of the deck's stacking too
   if(i===mine)front=g;else out.push(g);}
  out.push(front);
  out.push(capC(c,ink,486));return wrap(out.join(''),bg);}},

// ================================================================= OBJECT
{id:'ticket_exploded',name:'231 Ticket, Exploded',fam:'OBJECT',tier:1,
 note:'every layer of the stub pulled apart and held',
 params:[{k:'gap',l:'Separation',t:'range',min:3,max:14,d:8},{k:'leaders',l:'Leader Lines',t:'toggle',d:true}],
 // varies: the barcode and the seal position are seeded per token, the stub number is the token
 render(p,c){const{bg,ink,ac}=P(c);const out=[];const r=R(c,'tix');
  const gap=clamp(nz(p.gap,8),3,14)*0.16;
  const s=44,ox=256,oy=262,W=4.2,D=2.0;
  const layers=[
   {z:0,col:mx(ink,bg,0.34),tag:'CARD'},
   {z:gap,col:mx(bg,ink,0.07),tag:'FACE'},
   {z:gap*2,col:mx(bg,ac,0.5),tag:'MARK'},
   {z:gap*3,col:mx(bg,ink,0.02),tag:'TYPE'},
   {z:gap*4,col:mx(ac,bg,0.2),tag:'SEAL'}];
  if(p.leaders===false){}else for(const cx2 of [0,W]){for(const cy2 of [0,D]){
   const a=iso(cx2,cy2,0,ox,oy,s),b=iso(cx2,cy2,gap*4+0.3,ox,oy,s);
   out.push(`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${ink}" stroke-width="0.7" stroke-dasharray="3 4" opacity="0.4"/>`);}}
  const items=[];
  layers.forEach((L,i)=>{
   items.push({k:L.z,s:box3d(0,0,L.z,W,D,0.08,ox,oy,s,hx(L.col))});
   const top=iso(0.16,0.3,L.z+0.09,ox,oy,s);
   let deco='';
   if(i===0){for(let k=0;k<9;k++){const q=iso(0.3+k*0.44,D,L.z+0.04,ox,oy,s);
    deco+=`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="2.4" fill="${bg}"/>`;}}
   if(i===2){for(let k=0;k<26;k++){const w=0.03+(r()>0.5?0.03:0);
    const bx=0.3+k*0.13;deco+=poly([iso(bx,0.4,L.z+0.09,ox,oy,s),iso(bx+w,0.4,L.z+0.09,ox,oy,s),iso(bx+w,1.5,L.z+0.09,ox,oy,s),iso(bx,1.5,L.z+0.09,ox,oy,s)],ink);}}
   if(i===3){// type as ruled bars: the plates above cover most of this one, and a
    // fragment of a real word reads as a mistake. The name lives in the caption.
    for(let k=0;k<4;k++){const v=0.42+k*0.36,wln=(0.4+((nib(c,k+c.token)/16)*0.5))*3.4;
     deco+=poly([iso(0.4,v,L.z+0.09,ox,oy,s),iso(0.4+wln,v,L.z+0.09,ox,oy,s),iso(0.4+wln,v+0.14,L.z+0.09,ox,oy,s),iso(0.4,v+0.14,L.z+0.09,ox,oy,s)],ink,` opacity="${(0.5-k*0.07).toFixed(2)}"`);}}
   if(i===4){const ctr=iso(W*0.78,D*0.5,L.z+0.09,ox,oy,s);
    deco+=`<circle cx="${ctr[0].toFixed(1)}" cy="${ctr[1].toFixed(1)}" r="17" fill="${bg}" opacity="0.9"/>`;
    deco+=`<circle cx="${ctr[0].toFixed(1)}" cy="${ctr[1].toFixed(1)}" r="17" fill="none" stroke="${ink}" stroke-width="1.4"/>`;
    deco+=txt(ctr[0],ctr[1]+4,pad3(c.token),{f:ink,s:12,an:'middle',w:700});}
   items.push({k:L.z+0.05,s:deco});
   const lab=iso(W+0.25,D*0.5,L.z+0.05,ox,oy,s);
   items.push({k:L.z+0.06,s:txt(lab[0]+8,lab[1]+4,L.tag,{f:ink,s:9,ls:3,op:0.55})});});
  out.push(paint(items));
  out.push(band(c,ink,470));return wrap(out.join(''),bg);}},

{id:'boxed_memento',name:'232 In The Box',fam:'OBJECT',tier:1,
 note:'the thing arrives packed, flaps open',
 params:[{k:'fill',l:'Packing',t:'select',o:['tissue','foam','none'],d:'tissue'},{k:'tape',l:'Tape',t:'toggle',d:true}],
 // varies: the object inside is the seeded bloom and the shipping marks read the wallet
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const s=52,ox=256,oy=112;const out=[];const card=mx(ink,bg,0.42);
  const items=[];const W2=3.2,D2=3.2,H2=1.9;
  items.push({k:-2,s:poly([iso(-0.6,-0.6,0,ox,oy,s),iso(W2+0.6,-0.6,0,ox,oy,s),iso(W2+0.6,D2+0.6,0,ox,oy,s),iso(-0.6,D2+0.6,0,ox,oy,s)],mx(bg,ink,0.1))});
  items.push({k:-1,s:box3d(0,0,0,W2,D2,H2,ox,oy,s,hx(card))});
  items.push({k:0,s:poly([iso(0.08,0.08,H2*0.35,ox,oy,s),iso(W2-0.08,0.08,H2*0.35,ox,oy,s),iso(W2-0.08,D2-0.08,H2*0.35,ox,oy,s),iso(0.08,D2-0.08,H2*0.35,ox,oy,s)],sh(card,-0.42))});
  if(p.fill==='none'){}else{const pk=p.fill==='foam'?mx(bg,ink,0.06):mx(bg,ac,0.2);
   for(let i=0;i<7;i++){const q=iso(0.4+(i%3)*1.1,0.4+Math.floor(i/3)*1.1,H2*0.4,ox,oy,s);
    items.push({k:0.1+i*0.01,s:`<ellipse cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" rx="34" ry="17" fill="${pk}" opacity="0.85"/>`});}}
  const bl=iso(W2/2,D2/2,H2*0.5,ox,oy,s);
  items.push({k:1,s:`<g transform="translate(${(bl[0]-60).toFixed(1)} ${(bl[1]-50).toFixed(1)})">${bloom(R(c,'boxb'),0,0,120,ink,ac)}</g>`});
  const flap=(a,b,d,e,f)=>poly([iso(a[0],a[1],H2,ox,oy,s),iso(b[0],b[1],H2,ox,oy,s),iso(d[0],d[1],H2+e,ox,oy,s),iso(f[0],f[1],H2+e,ox,oy,s)],sh(card,0.16));
  items.push({k:2,s:flap([0,0],[W2,0],[W2+0.5,-0.9],1.0,[-0.5,-0.9])});
  items.push({k:2.1,s:flap([0,0],[0,D2],[-0.9,D2+0.5],1.0,[-0.9,-0.5])});
  items.push({k:9,s:flap([W2,0],[W2,D2],[W2+0.9,D2+0.5],1.0,[W2+0.9,-0.5])});
  items.push({k:9.1,s:flap([0,D2],[W2,D2],[W2+0.5,D2+0.9],1.0,[-0.5,D2+0.9])});
  out.push(paint(items));
  const side=iso(0.3,D2,0.4,ox,oy,s);
  const nm=NM(c)||'MEMORY';
  out.push(`<text transform="${faceL(side[0],side[1])}" font-family="ui-monospace,Menlo,monospace" font-size="${fit(nm,124,0.66,14).toFixed(1)}" letter-spacing="2" fill="${sh(card,-0.45)}">${esc(nm)}</text>`);
  out.push(`<text transform="${faceL(side[0],side[1]+20)}" font-family="ui-monospace,Menlo,monospace" font-size="11" letter-spacing="2" fill="${sh(card,-0.4)}" opacity="0.8">${esc('LOT '+pad3(c.token)+' OF '+pad3(c.total||0))}</text>`);
  if(p.tape===false){}else{const t1=iso(W2,0.1,H2+1.0,ox,oy,s),t2=iso(W2,D2-0.1,H2+1.0,ox,oy,s);
   out.push(`<line x1="${t1[0].toFixed(1)}" y1="${t1[1].toFixed(1)}" x2="${t2[0].toFixed(1)}" y2="${t2[1].toFixed(1)}" stroke="${mx(ac,bg,0.4)}" stroke-width="7" opacity="0.8"/>`);}
  out.push(groundShadow(256,352,190,day,ink));
  out.push(band(c,ink,470));return wrap(out.join(''),bg);}},

{id:'book_open',name:'233 Open Book',fam:'OBJECT',tier:1,
 note:'left page ruled, right page written',
 params:[{k:'ruled',l:'Ruled Lines',t:'range',min:0,max:14,d:9},{k:'ribbon',l:'Ribbon',t:'toggle',d:true}],
 // varies: the page number is the token, and the ink marks on the left page are seeded per token
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));const r=R(c,'book');
  const out=[];const cx=256,cy=286,pw=178,ph=176,curl=22;
  const paper=mx(bg,'#ffffff',0.42);
  out.push(groundShadow(256,cy+ph*0.62,300,day,ink));
  out.push(`<path d="M${cx-pw-8} ${cy-ph/2+18} L${cx-4} ${cy-ph/2} L${cx-4} ${cy+ph/2} L${cx-pw-8} ${cy+ph/2+18} Z" fill="${sh(paper,-0.34)}"/>`);
  out.push(`<path d="M${cx+pw+8} ${cy-ph/2+18} L${cx+4} ${cy-ph/2} L${cx+4} ${cy+ph/2} L${cx+pw+8} ${cy+ph/2+18} Z" fill="${sh(paper,-0.34)}"/>`);
  const page=(sgn)=>`M${cx+sgn*4} ${cy-ph/2} L${cx+sgn*(pw)} ${cy-ph/2+14} Q${cx+sgn*(pw+curl)} ${cy} ${cx+sgn*(pw)} ${cy+ph/2-6} L${cx+sgn*4} ${cy+ph/2-16} Z`;
  out.push(`<path d="${page(-1)}" fill="${paper}"/>`);
  out.push(`<path d="${page(1)}" fill="${sh(paper,0.06)}"/>`);
  out.push(`<path d="M${cx-4} ${cy-ph/2} L${cx-4} ${cy+ph/2-16} L${cx+4} ${cy+ph/2-16} L${cx+4} ${cy-ph/2} Z" fill="${sh(paper,-0.2)}" opacity="0.7"/>`);
  const rl=clamp(Math.round(nz(p.ruled,9)),0,14);
  for(let i=0;i<rl;i++){const y=cy-ph/2+26+i*((ph-44)/Math.max(1,rl));
   const w=(0.4+r()*0.55)*(pw-30);
   out.push(`<rect x="${(cx-pw+16).toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="2.4" rx="1.2" fill="${ink}" opacity="${(0.16+r()*0.2).toFixed(2)}"/>`);}
  const nm=NM(c)||'MEMORY';
  out.push(txt(cx+pw*0.52,cy-18,nm,{f:ink,fam:'s',w:700,s:fit(nm,150,0.6,24),an:'middle'}));
  out.push(txt(cx+pw*0.52,cy+8,[c.date,c.place].filter(Boolean).join(' · ').toUpperCase(),{f:ink,s:9,ls:2,an:'middle',op:0.6}));
  out.push(txt(cx+pw*0.52,cy+ph/2-28,'PAGE '+pad3(c.token),{f:ac,s:11,ls:2,an:'middle',w:700}));
  if(p.ribbon===false){}else out.push(`<path d="M${cx-2} ${cy-ph/2+6} L${cx-2} ${cy+ph/2+52} L${cx+3} ${cy+ph/2+42} L${cx+8} ${cy+ph/2+52} L${cx+8} ${cy-ph/2+6} Z" fill="${ac}"/>`);
  out.push(txt(256,84,'KEPT AT '+hhmm(c),{f:ink,s:10,ls:4,an:'middle',op:0.5}));
  return wrap(out.join(''),bg);}},

{id:'stamp_and_press',name:'234 Stamp And Impression',fam:'OBJECT',tier:1,
 note:'the block above, the mark it left below',
 params:[{k:'ink',l:'Impression',t:'range',min:2,max:10,d:6},{k:'grid',l:'Register Marks',t:'toggle',d:true}],
 // varies: the stamp face is the identicon of the wallet, the impression roughness is seeded per token
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const out=[];const s=52,ox=256,oy=212;const r=R(c,'stmp');
  out.push(`<rect width="512" height="512" fill="${mx(bg,ink,0.04)}"/>`);
  const items=[];
  items.push({k:0,s:poly([iso(-0.4,-0.4,0,ox,oy,s),iso(3.4,-0.4,0,ox,oy,s),iso(3.4,3.4,0,ox,oy,s),iso(-0.4,3.4,0,ox,oy,s)],mx(bg,'#ffffff',0.4))});
  const dens=clamp(nz(p.ink,6),2,10)/10;
  const gimp=iso(0.5,0.5,0.02,ox,oy,s);
  let imp='';const cellN=6;
  for(let y=0;y<cellN;y++)for(let x=0;x<cellN;x++){
   if(((nib(c,y*cellN+x)+c.token)%7)>4)continue;
   if(r()>0.3+dens*0.7)continue;
   const u0=0.4+x*0.36,v0=0.4+y*0.36;
   imp+=poly([iso(u0,v0,0.02,ox,oy,s),iso(u0+0.32,v0,0.02,ox,oy,s),iso(u0+0.32,v0+0.32,0.02,ox,oy,s),iso(u0,v0+0.32,0.02,ox,oy,s)],ac,` opacity="${(0.5+r()*0.5).toFixed(2)}"`);}
  items.push({k:0.1,s:imp});
  if(p.grid===false){}else for(const q of [[0.2,0.2],[3.0,0.2],[0.2,3.0],[3.0,3.0]]){
   const a=iso(q[0],q[1],0.02,ox,oy,s);
   items.push({k:0.2,s:`<path d="M${(a[0]-7).toFixed(1)} ${a[1].toFixed(1)} h14 M${a[0].toFixed(1)} ${(a[1]-7).toFixed(1)} v14" stroke="${ink}" stroke-width="0.9" opacity="0.4"/>`});}
  const lift=2.4;
  items.push({k:5,s:box3d(0.35,0.35,lift,2.4,2.4,0.34,ox,oy,s,hx(mx(ac,ink,0.35)))});
  items.push({k:5.2,s:box3d(0.6,0.6,lift+0.34,1.9,1.9,0.9,ox,oy,s,hx(mx(ink,bg,0.3)))});
  items.push({k:5.4,s:box3d(1.0,1.0,lift+1.24,1.1,1.1,0.75,ox,oy,s,hx(mx(ink,bg,0.44)))});
  const knob=iso(1.55,1.55,lift+2.2,ox,oy,s);
  items.push({k:5.6,s:`<ellipse cx="${knob[0].toFixed(1)}" cy="${knob[1].toFixed(1)}" rx="30" ry="17" fill="${mx(ink,bg,0.5)}"/>`});
  out.push(paint(items));
  for(const q of [[0.35,0.35],[2.75,2.75]]){const a=iso(q[0],q[1],0.05,ox,oy,s),b=iso(q[0],q[1],lift,ox,oy,s);
   out.push(`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${ink}" stroke-width="0.7" stroke-dasharray="3 4" opacity="0.35"/>`);}
  out.push(txt(28,60,'IMPRESSION '+pad3(c.token),{f:ac,s:11,ls:2,w:700}));
  out.push(band(c,ink,470));return wrap(out.join(''),bg);}},

{id:'keycap_single',name:'235 One Key',fam:'OBJECT',tier:1,
 note:'a single cap, legend struck through',
 params:[{k:'profile',l:'Profile',t:'select',o:['sculpted','flat'],d:'sculpted'},{k:'press',l:'Pressed',t:'toggle',d:false}],
 // varies: the legend is the name initial, the sub legend the token, the cap tint reads the wallet
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const out=[];const drop=(p.press===true)?18:0;
  const cx=256,cy=274+drop,W2=180,H2=150,inset=(p.profile==='flat')?12:34;
  const cap=mx(ink,bg,0.42+nib(c,3)/16*0.24);
  out.push(groundShadow(256,cy+H2*0.58,230,day,ink));
  out.push(`<rect x="${cx-W2/2-14}" y="${cy-H2/2+56}" width="${W2+28}" height="${H2*0.6}" rx="10" fill="${sh(cap,-0.55)}"/>`);
  out.push(`<path d="M${cx-W2/2} ${cy-H2/2} L${cx+W2/2} ${cy-H2/2} L${cx+W2/2} ${cy+H2/2} L${cx-W2/2} ${cy+H2/2} Z" fill="${sh(cap,-0.3)}"/>`);
  out.push(`<path d="M${cx-W2/2} ${cy-H2/2} L${cx-W2/2+inset} ${cy-H2/2-42} L${cx+W2/2-inset} ${cy-H2/2-42} L${cx+W2/2} ${cy-H2/2} Z" fill="${sh(cap,0.02)}"/>`);
  out.push(`<path d="M${cx-W2/2} ${cy-H2/2} L${cx-W2/2+inset} ${cy-H2/2-42} L${cx-W2/2+inset} ${cy+H2/2-42} L${cx-W2/2} ${cy+H2/2} Z" fill="${sh(cap,-0.42)}"/>`);
  out.push(`<path d="M${cx-W2/2+inset} ${cy-H2/2-42} L${cx+W2/2-inset} ${cy-H2/2-42} L${cx+W2/2-inset} ${cy+H2/2-42} L${cx-W2/2+inset} ${cy+H2/2-42} Z" fill="${sh(cap,0.16+day.height*0.1)}"/>`);
  const face=sh(cap,0.16+day.height*0.1);
  out.push(txt(cx,cy-H2/2+22,INI(c),{f:readable(face,ink,bg),fam:'a',w:700,s:64,an:'middle'}));
  out.push(txt(cx,cy+H2/2-56,pad3(c.token),{f:readable(face,ac,bg),s:14,ls:3,an:'middle'}));
  const nm=NM(c);if(nm)out.push(txt(cx,cy+H2/2+38,nm,{f:ink,fam:'s',w:700,s:fit(nm,300,0.6,24),an:'middle'}));
  out.push(capC(c,ink,486));return wrap(out.join(''),bg);}},

{id:'film_can',name:'236 Film Can',fam:'OBJECT',tier:1,
 note:'lid ajar, reel number on the label',
 params:[{k:'open',l:'Lid Lift',t:'range',min:0,max:12,d:6},{k:'label',l:'Label',t:'select',o:['ring','band','plain'],d:'ring'}],
 // varies: the reel number is the token, the wear marks and label tint are seeded per token
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const out=[];const r=R(c,'can');const cx=256,base=352,rx=136,ry=46,h=74;
  const metal=mx(ink,bg,0.4);
  out.push(groundShadow(256,base+10,250,day,ink));
  out.push(`<path d="M${cx-rx} ${base-h} L${cx-rx} ${base} A${rx} ${ry} 0 0 0 ${cx+rx} ${base} L${cx+rx} ${base-h} Z" fill="${sh(metal,-0.24)}"/>`);
  out.push(`<rect x="${cx-rx}" y="${base-h}" width="${rx*0.5}" height="${h}" fill="#000000" opacity="0.14"/>`);
  out.push(`<ellipse cx="${cx}" cy="${base-h}" rx="${rx}" ry="${ry}" fill="${sh(metal,0.06)}"/>`);
  out.push(`<ellipse cx="${cx}" cy="${base-h}" rx="${rx*0.82}" ry="${ry*0.82}" fill="${sh(metal,-0.12)}"/>`);
  for(let i=0;i<7;i++){const a=(i/7)*Math.PI*2;
   out.push(`<circle cx="${(cx+Math.cos(a)*rx*0.62).toFixed(1)}" cy="${(base-h+Math.sin(a)*ry*0.62).toFixed(1)}" r="9" fill="${sh(metal,-0.3)}"/>`);}
  const lift=clamp(nz(p.open,6),0,12)*7;
  const ly=base-h-30-lift,tilt=6+((c.token%7));
  out.push(`<g transform="rotate(${tilt} ${cx} ${ly})">`);
  out.push(`<path d="M${cx-rx-6} ${ly} L${cx-rx-6} ${ly+18} A${rx+6} ${ry+2} 0 0 0 ${cx+rx+6} ${ly+18} L${cx+rx+6} ${ly} Z" fill="${sh(metal,-0.34)}"/>`);
  out.push(`<ellipse cx="${cx}" cy="${ly}" rx="${rx+6}" ry="${ry+2}" fill="${sh(metal,0.2)}"/>`);
  if(p.label==='plain'){}else{const lc=mx(bg,ac,0.55);
   if(p.label==='ring')out.push(`<ellipse cx="${cx}" cy="${ly}" rx="${(rx+6)*0.66}" ry="${(ry+2)*0.66}" fill="${lc}"/>`);
   else out.push(`<ellipse cx="${cx}" cy="${ly}" rx="${(rx+6)*0.9}" ry="${(ry+2)*0.4}" fill="${lc}"/>`);
   const nm=NM(c)||'MEMORY';
   out.push(txt(cx,ly+2,nm,{f:readable(lc,ink,bg),fam:'s',w:700,s:fit(nm,150,0.6,20),an:'middle'}));
   out.push(txt(cx,ly+20,'REEL '+pad3(c.token),{f:readable(lc,ink,bg),s:9,ls:3,an:'middle',op:0.75}));}
  out.push('</g>');
  for(let i=0;i<10;i++){const a=r()*Math.PI*2,rr=r()*rx*0.9;
   out.push(`<circle cx="${(cx+Math.cos(a)*rr).toFixed(1)}" cy="${(base-h*0.5+Math.sin(a)*20).toFixed(1)}" r="${(0.8+r()*1.8).toFixed(1)}" fill="#ffffff" opacity="0.09"/>`);}
  out.push(band(c,ink,470));return wrap(out.join(''),bg);}},

{id:'medal_in_case',name:'237 Fitted Case',fam:'OBJECT',tier:1,
 note:'a medal cut into foam, lid open behind',
 params:[{k:'lid',l:'Lid',t:'toggle',d:true},{k:'shape',l:'Cutout',t:'select',o:['disc','hex','bar'],d:'disc'}],
 // varies: the medal face carries the token, the foam wear and satin sheen are seeded per token
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const out=[];const X=86,Y=176,W2=340,H2=232;
  const shell=mx(ink,bg,0.28),foam=mx(ink,bg,0.16);
  if(p.lid===false){}else{
   out.push(`<path d="M${X+22} ${Y} L${X+W2-22} ${Y} L${X+W2-46} ${Y-118} L${X+46} ${Y-118} Z" fill="${sh(shell,-0.14)}"/>`);
   out.push(`<path d="M${X+34} ${Y-8} L${X+W2-34} ${Y-8} L${X+W2-56} ${Y-108} L${X+56} ${Y-108} Z" fill="${mx(bg,ac,0.28)}"/>`);
   const nm=NM(c)||'MEMORY';
   out.push(txt(256,Y-56,nm,{f:readable(mx(bg,ac,0.28),ink,bg),fam:'s',w:700,s:fit(nm,220,0.6,22),an:'middle'}));
   out.push(txt(256,Y-34,[c.date,c.place].filter(Boolean).join(' · ').toUpperCase(),{f:readable(mx(bg,ac,0.28),ink,bg),s:9,ls:3,an:'middle',op:0.7}));}
  out.push(groundShadow(256,Y+H2+8,300,day,ink));
  out.push(`<rect x="${X}" y="${Y}" width="${W2}" height="${H2}" rx="10" fill="${shell}"/>`);
  out.push(`<rect x="${X+14}" y="${Y+14}" width="${W2-28}" height="${H2-28}" rx="6" fill="${foam}"/>`);
  const cx=256,cy=Y+H2/2,rr=72;
  const cut=String(p.shape||'disc');
  if(cut==='disc')out.push(`<circle cx="${cx}" cy="${cy}" r="${rr+9}" fill="${sh(foam,-0.4)}"/>`);
  else if(cut==='hex'){let d='';for(let i=0;i<6;i++){const a=(i/6)*Math.PI*2-Math.PI/2;d+=(i?'L':'M')+(cx+Math.cos(a)*(rr+9)).toFixed(1)+' '+(cy+Math.sin(a)*(rr+9)).toFixed(1);}
   out.push(`<path d="${d}Z" fill="${sh(foam,-0.4)}"/>`);}
  else out.push(`<rect x="${cx-rr-9}" y="${cy-34}" width="${(rr+9)*2}" height="68" rx="8" fill="${sh(foam,-0.4)}"/>`);
  out.push(`<rect x="${cx-14}" y="${cy-rr-34}" width="28" height="40" fill="${mx(ac,ink,0.2)}"/>`);
  out.push(`<circle cx="${cx}" cy="${cy+4}" r="${rr}" fill="${mx(ac,bg,0.12)}"/>`);
  out.push(`<circle cx="${cx}" cy="${cy+4}" r="${rr}" fill="none" stroke="${sh(mx(ac,bg,0.12),-0.35)}" stroke-width="3"/>`);
  out.push(`<circle cx="${cx}" cy="${cy+4}" r="${rr-12}" fill="none" stroke="${sh(mx(ac,bg,0.12),0.28)}" stroke-width="1.6"/>`);
  out.push(`<path d="M${cx-rr} ${cy+4} A${rr} ${rr} 0 0 1 ${cx} ${cy+4-rr} L${cx} ${cy+4} Z" fill="#ffffff" opacity="${(0.08+day.height*0.1).toFixed(2)}"/>`);
  out.push(txt(cx,cy+16,pad3(c.token),{f:readable(mx(ac,bg,0.12),ink,bg),fam:'s',w:700,s:44,an:'middle'}));
  out.push(txt(256,486,[c.date,c.place].filter(Boolean).join('  ·  ').toUpperCase(),{f:ink,s:9,ls:3,an:'middle',op:0.6}));
  return wrap(out.join(''),bg);}},

// ================================================================ DIORAMA
{id:'diorama_stage',name:'238 Paper Stage',fam:'DIORAMA',tier:1,
 note:'flats receding inside a proscenium',
 params:[{k:'flats',l:'Flats',t:'range',min:3,max:8,d:5},{k:'wings',l:'Side Wings',t:'toggle',d:true}],
 // varies: the silhouette on every flat is seeded per token, the stage wash follows the hour
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const n=clamp(Math.round(nz(p.flats,5)),3,8);const out=[];
  out.push(`<rect width="512" height="512" fill="${sh(ink,-0.3)}"/>`);
  const X=56,Y=76,W2=400,H2=330;
  out.push(`<rect x="${X}" y="${Y}" width="${W2}" height="${H2}" fill="${mx(bg,day.far,0.6)}"/>`);
  for(let i=n-1;i>=0;i--){const t=i/(n-1||1);
   const k=0.5+t*0.5;
   const ns=noise2d(hashStr('flat:'+c.seed+':'+c.token+':'+i));
   const yb=Y+H2-14-t*10,top=Y+H2*(0.32+t*0.34);
   let d=`M${X} ${yb}`;
   for(let x=X;x<=X+W2;x+=14){const hgt=(ns(x*0.014,i*2.7)-0.5)*(96*(1-t*0.5));
    d+=` L${x} ${(top+hgt).toFixed(1)}`;}
   d+=` L${X+W2} ${yb} Z`;
   const col=mx(mx(bg,day.far,0.5),ink,0.2+t*0.62);
   out.push(`<path d="${d}" fill="${col}"/>`);
   if(p.wings===false){}else{const ww=52*(1-t*0.4);
    out.push(`<rect x="${X}" y="${Y}" width="${ww.toFixed(1)}" height="${H2}" fill="${sh(col,-0.2)}"/>`);
    out.push(`<rect x="${(X+W2-ww).toFixed(1)}" y="${Y}" width="${ww.toFixed(1)}" height="${H2}" fill="${sh(col,-0.28)}"/>`);}}
  const gid=uid(c,'stg');
  out.push(`<defs>${radGrad(gid,[[0,mx(day.light,bg,0.1),0.5],[1,mx(day.light,bg,0.1),0]],0.5,0.2,0.6)}</defs>`);
  out.push(`<rect x="${X}" y="${Y}" width="${W2}" height="${H2}" fill="url(#${gid})"/>`);
  out.push(`<rect x="0" y="0" width="512" height="${Y}" fill="${sh(ink,-0.3)}"/>`);
  out.push(`<path d="M${X} ${Y} Q256 ${Y+70} ${X+W2} ${Y} L${X+W2} ${Y-24} L${X} ${Y-24} Z" fill="${mx(ac,ink,0.35)}"/>`);
  out.push(`<rect x="${X-16}" y="${Y+H2}" width="${W2+32}" height="18" fill="${sh(ink,-0.1)}"/>`);
  out.push(txt(256,Y+H2+50,(NM(c)||'MEMORY'),{f:bg,fam:'s',w:700,s:fit(NM(c)||'MEMORY',360,0.6,28),an:'middle'}));
  out.push(txt(256,Y+H2+74,('NO '+pad3(c.token)+' · '+[c.date,c.place].filter(Boolean).join(' · ').toUpperCase()),{f:bg,s:9,ls:3,an:'middle',op:0.6}));
  return wrap(out.join(''),bg);}},

{id:'dome_on_plinth',name:'239 Under Glass',fam:'DIORAMA',tier:1,
 note:'a small thing kept under a dome',
 params:[{k:'base',l:'Plinth',t:'select',o:['round','square'],d:'round'},{k:'motes',l:'Motes',t:'range',min:0,max:30,d:14}],
 // varies: the object under the dome is the seeded bloom and the motes settle differently per token
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const out=[];const r=R(c,'dome');const cx=256,gy=376,rr=128;
  out.push(`<rect width="512" height="512" fill="${mx(bg,ink,0.06)}"/>`);
  out.push(groundShadow(256,gy+26,240,day,ink));
  const wood=mx(ink,bg,0.3);
  if(p.base==='square'){out.push(`<rect x="${cx-rr-22}" y="${gy}" width="${(rr+22)*2}" height="42" rx="4" fill="${wood}"/>`);
   out.push(`<rect x="${cx-rr-30}" y="${gy+34}" width="${(rr+30)*2}" height="16" rx="4" fill="${sh(wood,-0.24)}"/>`);}
  else{out.push(`<ellipse cx="${cx}" cy="${gy+40}" rx="${rr+26}" ry="${(rr+26)*0.26}" fill="${sh(wood,-0.24)}"/>`);
   out.push(`<path d="M${cx-rr-26} ${gy} L${cx-rr-26} ${gy+40} A${rr+26} ${(rr+26)*0.26} 0 0 0 ${cx+rr+26} ${gy+40} L${cx+rr+26} ${gy} Z" fill="${wood}"/>`);
   out.push(`<ellipse cx="${cx}" cy="${gy}" rx="${rr+26}" ry="${(rr+26)*0.26}" fill="${sh(wood,0.1)}"/>`);}
  out.push(`<g transform="translate(${cx-56} ${gy-136})">${bloom(R(c,'domeb'),0,0,112,ink,ac)}</g>`);
  const motes=clamp(Math.round(nz(p.motes,14)),0,30);
  for(let i=0;i<motes;i++){const a=r()*Math.PI*2,rad=r()*rr*0.9;
   out.push(`<circle cx="${(cx+Math.cos(a)*rad).toFixed(1)}" cy="${(gy-16-r()*rr*1.3).toFixed(1)}" r="${(0.8+r()*1.9).toFixed(1)}" fill="${mx(day.light,bg,0.2)}" opacity="${(0.3+r()*0.5).toFixed(2)}"/>`);}
  const gid=uid(c,'dg');
  out.push(`<defs>${linGrad(gid,[[0,'#ffffff',0.26],[0.45,'#ffffff',0.05],[1,'#ffffff',0.16]],0,0,1,0)}</defs>`);
  out.push(`<path d="M${cx-rr} ${gy} L${cx-rr} ${gy-70} A${rr} ${rr} 0 0 1 ${cx+rr} ${gy-70} L${cx+rr} ${gy} Z" fill="url(#${gid})" stroke="${mx(ink,bg,0.55)}" stroke-width="1.6"/>`);
  out.push(`<path d="M${cx-rr+16} ${gy-10} L${cx-rr+16} ${gy-72} A${rr-16} ${rr-16} 0 0 1 ${cx-24} ${gy-176}" fill="none" stroke="#ffffff" stroke-width="7" opacity="0.2"/>`);
  out.push(`<circle cx="${cx}" cy="${gy-rr-74}" r="9" fill="${mx(ink,bg,0.5)}"/>`);
  out.push(txt(cx,gy+26,('NO '+pad3(c.token)),{f:readable(wood,bg,ink),s:12,ls:3,an:'middle',w:700}));
  out.push(band(c,ink,470));return wrap(out.join(''),bg);}},

{id:'terrarium_cube',name:'240 Terrarium',fam:'DIORAMA',tier:1,
 note:'a sealed cube with weather inside',
 params:[{k:'growth',l:'Growth',t:'range',min:2,max:12,d:7},{k:'soil',l:'Soil Layers',t:'range',min:2,max:5,d:3}],
 // varies: what grows inside is seeded per token, the light through the glass follows the hour
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const out=[];const r=R(c,'terr');const s=62,ox=256,oy=134;const E=3.2;
  const glass=mx(bg,'#ffffff',0.3);
  out.push(`<rect width="512" height="512" fill="${mx(bg,ink,0.05)}"/>`);
  out.push(groundShadow(256,392,220,day,ink));
  const items=[];
  items.push({k:-1,s:poly([iso(0,0,0,ox,oy,s),iso(E,0,0,ox,oy,s),iso(E,E,0,ox,oy,s),iso(0,E,0,ox,oy,s)],mx(ink,bg,0.2))});
  const soilN=clamp(Math.round(nz(p.soil,3)),2,5);let z=0;
  for(let i=0;i<soilN;i++){const h=0.16+nib(c,i+c.token)/16*0.2;
   items.push({k:z,s:box3d(0.06,0.06,z,E-0.12,E-0.12,h,ox,oy,s,hx(mx(ink,bg,0.18+i*0.14)))});z+=h;}
  const g=clamp(Math.round(nz(p.growth,7)),2,12);
  for(let i=0;i<g;i++){const gx=0.3+r()*(E-0.6),gy=0.3+r()*(E-0.6);
   const hh=0.3+r()*1.1;const col=i===(c.token%g)?ac:mx(ink,ac,0.35+r()*0.4);
   const a=iso(gx,gy,z,ox,oy,s),b=iso(gx,gy,z+hh,ox,oy,s);
   items.push({k:gx+gy+z,s:`<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${(a[0]+(r()-0.5)*30).toFixed(1)} ${((a[1]+b[1])/2).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(1.6+r()*2).toFixed(1)}" stroke-linecap="round"/>`
    +`<ellipse cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" rx="${(4+r()*7).toFixed(1)}" ry="${(3+r()*5).toFixed(1)}" fill="${col}"/>`});}
  out.push(paint(items));
  const gid=uid(c,'tgl');
  out.push(`<defs>${linGrad(gid,[[0,'#ffffff',0.22],[1,'#ffffff',0.04]],0,0,1,1)}</defs>`);
  out.push(poly([iso(0,E,0,ox,oy,s),iso(E,E,0,ox,oy,s),iso(E,E,E,ox,oy,s),iso(0,E,E,ox,oy,s)],`url(#${gid})`,` stroke="${mx(ink,bg,0.5)}" stroke-width="1.4"`));
  out.push(poly([iso(E,0,0,ox,oy,s),iso(E,E,0,ox,oy,s),iso(E,E,E,ox,oy,s),iso(E,0,E,ox,oy,s)],`url(#${gid})`,` stroke="${mx(ink,bg,0.5)}" stroke-width="1.4"`));
  out.push(poly([iso(0,0,E,ox,oy,s),iso(E,0,E,ox,oy,s),iso(E,E,E,ox,oy,s),iso(0,E,E,ox,oy,s)],`#ffffff`,` opacity="${(0.06+day.height*0.1).toFixed(2)}" stroke="${mx(ink,bg,0.5)}" stroke-width="1.4"`));
  out.push(txt(28,58,'SEALED · '+hhmm(c),{f:ink,s:10,ls:4,op:0.55}));
  out.push(band(c,ink,470));return wrap(out.join(''),bg);}},

{id:'desk_diorama',name:'241 Desk At That Hour',fam:'DIORAMA',tier:1,
 note:'the desk as it was left',
 params:[{k:'clutter',l:'Clutter',t:'range',min:2,max:10,d:6},{k:'lamp',l:'Lamp',t:'toggle',d:true}],
 // varies: what is left on the desk is seeded per token, the lamp answers to the kept hour
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));const r=R(c,'desk');
  const s=50,ox=256,oy=140;const out=[];const wood=mx(ink,bg,0.36);
  out.push(`<rect width="512" height="512" fill="${mx(bg,ink,day.isNight?0.4:0.06)}"/>`);
  const items=[];
  items.push({k:-2,s:box3d(0,0,0,4,2.6,0.16,ox,oy,s,hx(wood))});
  for(const leg of [[0.1,0.1],[3.7,0.1],[0.1,2.3],[3.7,2.3]])
   items.push({k:leg[0]+leg[1]-1,s:box3d(leg[0],leg[1],-1.5,0.2,0.2,1.5,ox,oy,s,hx(sh(wood,-0.3)))});
  items.push({k:0.6,s:box3d(0.35,0.5,0.16,1.5,1.05,0.05,ox,oy,s,hx(mx(bg,'#ffffff',0.5)))});
  const nm=NM(c)||'MEMORY';const pg=iso(0.45,0.65,0.22,ox,oy,s);
  items.push({k:0.7,s:`<text transform="${faceT(pg[0],pg[1])}" font-family="Georgia,serif" font-weight="700" font-size="${fit(nm,110,0.6,17).toFixed(1)}" fill="${ink}">${esc(nm)}</text>`});
  const n=clamp(Math.round(nz(p.clutter,6)),2,10);
  for(let i=0;i<n;i++){const gx=2.0+r()*1.6,gy=0.2+r()*2.0;
   const kind=Math.floor(r()*3);const col=i===(c.token%n)?ac:mx(ink,bg,0.34+r()*0.3);
   if(kind===0)items.push({k:gx+gy,s:box3d(gx,gy,0.16,0.36,0.36,0.12+r()*0.5,ox,oy,s,hx(col))});
   else if(kind===1){const q=iso(gx,gy,0.18,ox,oy,s);
    items.push({k:gx+gy,s:`<ellipse cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" rx="16" ry="9" fill="${col}"/><ellipse cx="${q[0].toFixed(1)}" cy="${(q[1]-13).toFixed(1)}" rx="16" ry="9" fill="${sh(col,0.2)}"/>`});}
   else items.push({k:gx+gy,s:box3d(gx,gy,0.16,0.7,0.5,0.06,ox,oy,s,hx(col))});}
  if(p.lamp===false){}else{const on=(day.isNight||day.height<0.3);
   items.push({k:3.4,s:box3d(3.3,2.0,0.16,0.3,0.3,0.08,ox,oy,s,hx(mx(ink,bg,0.4)))});
   const la=iso(3.45,2.15,0.24,ox,oy,s),lb=iso(3.0,1.7,1.5,ox,oy,s);
   items.push({k:3.5,s:`<line x1="${la[0].toFixed(1)}" y1="${la[1].toFixed(1)}" x2="${lb[0].toFixed(1)}" y2="${lb[1].toFixed(1)}" stroke="${mx(ink,bg,0.4)}" stroke-width="4"/>`
    +`<path d="M${(lb[0]-24).toFixed(1)} ${lb[1].toFixed(1)} L${(lb[0]+24).toFixed(1)} ${lb[1].toFixed(1)} L${(lb[0]+13).toFixed(1)} ${(lb[1]-24).toFixed(1)} L${(lb[0]-13).toFixed(1)} ${(lb[1]-24).toFixed(1)} Z" fill="${on?mx(ac,'#ffffff',0.2):mx(ink,bg,0.44)}"/>`});
   if(on){const gid=uid(c,'lamp');
    items.push({k:3.45,s:`<defs>${radGrad(gid,[[0,mx(ac,'#ffffff',0.5),0.4],[1,mx(ac,'#ffffff',0.5),0]],0.5,0.1,0.6)}</defs><ellipse cx="${lb[0].toFixed(1)}" cy="${(lb[1]+60).toFixed(1)}" rx="120" ry="76" fill="url(#${gid})"/>`});}}
  out.push(paint(items));
  out.push(txt(28,58,'AS LEFT AT '+hhmm(c),{f:readable(mx(bg,ink,day.isNight?0.4:0.06),ink,bg),s:10,ls:4,op:0.6}));
  out.push(band(c,readable(mx(bg,ink,day.isNight?0.4:0.06),ink,bg),470));return wrap(out.join(''),bg);}},

{id:'night_window',name:'242 One Lit Window',fam:'DIORAMA',tier:1,
 note:'a room seen from the street, from outside the frame',
 params:[{k:'wall',l:'Wall Pattern',t:'select',o:['brick','panel','plain'],d:'brick'},{k:'sill',l:'Sill Objects',t:'range',min:0,max:5,d:2}],
 // varies: which room is lit and what stands in the window are seeded per token
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));const r=R(c,'win');
  const out=[];const wall=mx(ink,day.sky,day.isNight?0.12:0.3);
  out.push(`<rect width="512" height="512" fill="${wall}"/>`);
  if(p.wall==='brick'){for(let y=0;y<512;y+=22){const off=((y/22)%2===0)?0:26;
   for(let x=-26;x<512;x+=52)out.push(`<rect x="${x+off+1}" y="${y+1}" width="50" height="20" fill="${sh(wall,0.05+((x+y)%3)*0.02)}"/>`);}}
  else if(p.wall==='panel'){for(let x=0;x<512;x+=64)out.push(`<rect x="${x}" y="0" width="60" height="512" fill="${sh(wall,((x/64)%2===0)?0.04:-0.04)}"/>`);}
  const X=136,Y=120,W2=240,H2=250;
  out.push(`<rect x="${X-16}" y="${Y-16}" width="${W2+32}" height="${H2+32}" fill="${sh(wall,-0.2)}"/>`);
  const glow=day.isNight?mx(ac,'#ffcc88',0.35):mx(day.light,bg,0.3);
  out.push(`<rect x="${X}" y="${Y}" width="${W2}" height="${H2}" fill="${glow}"/>`);
  out.push(`<rect x="${X}" y="${Y}" width="${W2}" height="${H2*0.42}" fill="#ffffff" opacity="0.14"/>`);
  const figs=1+(c.token%3);
  for(let i=0;i<figs;i++){const fx=X+30+r()*(W2-60),fh=70+r()*46;
   out.push(`<rect x="${fx.toFixed(1)}" y="${(Y+H2-fh).toFixed(1)}" width="${(12+r()*8).toFixed(1)}" height="${fh.toFixed(1)}" rx="7" fill="${sh(ink,-0.2)}" opacity="0.8"/>`);
   out.push(`<circle cx="${(fx+8).toFixed(1)}" cy="${(Y+H2-fh-8).toFixed(1)}" r="8" fill="${sh(ink,-0.2)}" opacity="0.8"/>`);}
  const sn=clamp(Math.round(nz(p.sill,2)),0,5);
  for(let i=0;i<sn;i++){const sx=X+22+i*((W2-44)/Math.max(1,sn));
   out.push(`<rect x="${sx.toFixed(1)}" y="${(Y+H2-26).toFixed(1)}" width="18" height="26" rx="4" fill="${sh(ink,-0.1)}" opacity="0.85"/>`);}
  out.push(`<rect x="${X+W2/2-4}" y="${Y}" width="8" height="${H2}" fill="${sh(wall,-0.34)}"/>`);
  out.push(`<rect x="${X}" y="${Y+H2*0.44}" width="${W2}" height="8" fill="${sh(wall,-0.34)}"/>`);
  out.push(`<rect x="${X-24}" y="${Y+H2}" width="${W2+48}" height="14" fill="${sh(wall,0.1)}"/>`);
  out.push(`<polygon points="${X},${Y+H2+14} ${X+W2},${Y+H2+14} ${X+W2+70},${Y+H2+150} ${X-70},${Y+H2+150}" fill="${glow}" opacity="${day.isNight?0.2:0.08}"/>`);
  out.push(txt(256,64,('LIT AT '+hhmm(c)),{f:readable(wall,ink,bg),s:11,ls:5,an:'middle',op:0.7}));
  out.push(band(c,readable(wall,ink,bg),470));return wrap(out.join(''),bg);}},

{id:'model_sprue',name:'243 Kit, Unbuilt',fam:'DIORAMA',tier:1,
 note:'the parts still on the frame, numbered',
 params:[{k:'parts',l:'Parts',t:'range',min:4,max:12,d:8},{k:'nums',l:'Part Numbers',t:'toggle',d:true}],
 // varies: which parts are cut free and which remain is decided by the wallet and the token
 render(p,c){const{bg,ink,ac}=P(c);const out=[];const r=R(c,'sprue');
  const n=clamp(Math.round(nz(p.parts,8)),4,12);
  const X=68,Y=92,W2=376,H2=306;
  out.push(`<rect width="512" height="512" fill="${mx(bg,ink,0.05)}"/>`);
  const plastic=mx(ink,bg,0.44);
  out.push(`<rect x="${X}" y="${Y}" width="${W2}" height="${H2}" fill="none" stroke="${plastic}" stroke-width="13" stroke-linejoin="round"/>`);
  out.push(`<line x1="${X}" y1="${Y+H2/2}" x2="${X+W2}" y2="${Y+H2/2}" stroke="${plastic}" stroke-width="9"/>`);
  out.push(`<line x1="${X+W2/2}" y1="${Y}" x2="${X+W2/2}" y2="${Y+H2}" stroke="${plastic}" stroke-width="9"/>`);
  for(let i=0;i<n;i++){const q=i%4;
   const bx=X+30+(q%2)*(W2/2)+r()*(W2/2-90);
   const by=Y+34+Math.floor(q/2)*(H2/2)+r()*(H2/2-80);
   const cut=((nib(c,i)+c.token)%5)===0;
   const col=cut?mx(bg,ink,0.12):(i===(c.token%n)?ac:plastic);
   const kind=Math.floor(r()*3);
   out.push(`<line x1="${(bx-16).toFixed(1)}" y1="${(by+18).toFixed(1)}" x2="${bx.toFixed(1)}" y2="${(by+18).toFixed(1)}" stroke="${plastic}" stroke-width="4"/>`);
   if(kind===0)out.push(`<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${(40+r()*30).toFixed(1)}" height="${(28+r()*22).toFixed(1)}" rx="5" fill="${col}"/>`);
   else if(kind===1)out.push(`<circle cx="${(bx+22).toFixed(1)}" cy="${(by+20).toFixed(1)}" r="${(15+r()*10).toFixed(1)}" fill="${col}"/>`);
   else out.push(`<polygon points="${(bx+24).toFixed(1)},${by.toFixed(1)} ${(bx+50).toFixed(1)},${(by+40).toFixed(1)} ${bx.toFixed(1)},${(by+40).toFixed(1)}" fill="${col}"/>`);
   if(p.nums===false){}else out.push(txt(bx-22,by+34,String.fromCharCode(65+(i%6))+(i+1),{f:ink,s:9,ls:1,an:'end',op:0.6}));}
  out.push(txt(X,Y-22,(NM(c)||'MEMORY'),{f:ink,fam:'s',w:700,s:fit(NM(c)||'MEMORY',300,0.6,24)}));
  out.push(txt(X+W2,Y-22,'KIT '+pad3(c.token),{f:ac,s:12,ls:2,an:'end',w:700}));
  out.push(capC(c,ink,442));
  out.push(txt(256,470,'SOME ASSEMBLY REQUIRED',{f:ink,s:9,ls:5,an:'middle',op:0.45}));
  return wrap(out.join(''),bg);}},

{id:'museum_vitrine',name:'244 Vitrine',fam:'DIORAMA',tier:1,
 note:'catalogued, labelled, and lit from above',
 params:[{k:'height',l:'Case Height',t:'range',min:2,max:7,d:4},{k:'label',l:'Wall Label',t:'toggle',d:true}],
 // varies: the object inside is seeded per token, the catalogue number is the token
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const out=[];const s=54,ox=240,oy=104;const E=2.9,H2=clamp(nz(p.height,4),2,7)*0.62;
  out.push(`<rect width="512" height="512" fill="${mx(bg,ink,0.09)}"/>`);
  out.push(groundShadow(240,404,200,day,ink));
  const items=[];
  items.push({k:-2,s:box3d(0,0,-1.5,E,E,1.5,ox,oy,s,hx(mx(ink,bg,0.24)))});
  items.push({k:-1,s:poly([iso(0,0,0,ox,oy,s),iso(E,0,0,ox,oy,s),iso(E,E,0,ox,oy,s),iso(0,E,0,ox,oy,s)],mx(bg,ink,0.05))});
  const bl=iso(E/2,E/2,0.05,ox,oy,s);
  items.push({k:1,s:`<g transform="translate(${(bl[0]-52).toFixed(1)} ${(bl[1]-104).toFixed(1)})">${bloom(R(c,'vit'),0,0,104,ink,ac)}</g>`});
  out.push(paint(items));
  const gid=uid(c,'vg');
  out.push(`<defs>${linGrad(gid,[[0,'#ffffff',0.2],[1,'#ffffff',0.03]],0,0,1,1)}</defs>`);
  out.push(poly([iso(0,E,0,ox,oy,s),iso(E,E,0,ox,oy,s),iso(E,E,H2,ox,oy,s),iso(0,E,H2,ox,oy,s)],`url(#${gid})`,` stroke="${mx(ink,bg,0.5)}" stroke-width="1.6"`));
  out.push(poly([iso(E,0,0,ox,oy,s),iso(E,E,0,ox,oy,s),iso(E,E,H2,ox,oy,s),iso(E,0,H2,ox,oy,s)],`url(#${gid})`,` stroke="${mx(ink,bg,0.5)}" stroke-width="1.6"`));
  out.push(poly([iso(0,0,H2,ox,oy,s),iso(E,0,H2,ox,oy,s),iso(E,E,H2,ox,oy,s),iso(0,E,H2,ox,oy,s)],mx(day.light,bg,0.2),` opacity="0.3" stroke="${mx(ink,bg,0.5)}" stroke-width="1.6"`));
  if(p.label===false){}else{
   out.push(`<rect x="352" y="286" width="140" height="96" rx="3" fill="${mx(bg,'#ffffff',0.5)}" stroke="${mx(ink,bg,0.6)}" stroke-width="1"/>`);
   const nm=NM(c)||'MEMORY';
   out.push(txt(362,308,nm,{f:ink,fam:'s',w:700,s:fit(nm,120,0.6,14)}));
   out.push(txt(362,326,(c.date||'').toUpperCase(),{f:ink,s:8,ls:2,op:0.7}));
   out.push(txt(362,340,(c.place||'').toUpperCase(),{f:ink,s:8,ls:2,op:0.7}));
   out.push(txt(362,362,'ACC. '+pad3(c.token)+'/'+pad3(c.total||0),{f:ac,s:9,ls:1,w:700}));}
  out.push(txt(28,58,'ON VIEW',{f:ink,s:10,ls:5,op:0.5}));
  out.push(capC(c,ink,472));return wrap(out.join(''),bg);}},

// ============================================================== EXTRUSION
{id:'extrude_initial',name:'245 Deep Initial',fam:'EXTRUSION',tier:1,
 note:'one letter with real sides and a shadow on the floor',
 params:[{k:'depth',l:'Depth',t:'range',min:8,max:40,d:24},{k:'floor',l:'Floor',t:'toggle',d:true}],
 // varies: the extrusion direction and the sub number follow the token, the light follows the hour
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const out=[];const dep=clamp(Math.round(nz(p.depth,24)),8,40);
  const dirx=day.shadowDir*0.8,diry=0.85;
  const ch=INI(c);const cx=250,cy=320,fs=250;
  if(p.floor===false){}else{out.push(`<rect x="0" y="330" width="512" height="182" fill="${mx(bg,ink,0.14)}"/>`);
   for(let i=0;i<9;i++){const y=336+i*i*2.2;
    out.push(`<line x1="0" y1="${y.toFixed(1)}" x2="512" y2="${y.toFixed(1)}" stroke="${ink}" stroke-width="0.6" opacity="0.12"/>`);}}
  out.push(`<g transform="translate(${(dirx*dep*1.4).toFixed(1)} ${(diry*dep*0.5).toFixed(1)}) skewX(-24) scale(1 0.42)">${txt(cx,cy*2.2,ch,{f:ink,fam:'s',w:700,s:fs,an:'middle',op:0.16})}</g>`);
  for(let i=dep;i>0;i--){const t=i/dep;
   out.push(txt(cx+dirx*i,cy+diry*i,ch,{f:mx(sh(ac,-0.45),sh(ink,-0.1),t*0.6),fam:'s',w:700,s:fs,an:'middle'}));}
  out.push(txt(cx,cy,ch,{f:sh(ac,0.1+day.height*0.16),fam:'s',w:700,s:fs,an:'middle'}));
  out.push(txt(cx,cy,ch,{f:'none',fam:'s',w:700,s:fs,an:'middle'}).replace('fill="none"',`fill="none" stroke="${sh(ac,-0.4)}" stroke-width="2"`));
  out.push(txt(cx+96,cy-8,pad3(c.token),{f:ink,s:15,ls:2,w:700}));
  const nm=NM(c);if(nm)out.push(txt(28,64,nm,{f:ink,fam:'s',w:700,s:fit(nm,340,0.6,30)}));
  out.push(txt(28,88,[c.date,c.place].filter(Boolean).join(' · ').toUpperCase(),{f:ink,s:9,ls:3,op:0.6}));
  out.push(txt(484,486,'DEPTH '+pad3(dep),{f:ink,s:9,ls:2,an:'end',op:0.5}));
  return wrap(out.join(''),bg);}},

{id:'extrude_data_bars',name:'246 Sixteen Columns',fam:'EXTRUSION',tier:1,
 note:'the wallet as a solid bar chart',
 params:[{k:'scale',l:'Scale',t:'range',min:2,max:10,d:6},{k:'axes',l:'Axes',t:'toggle',d:true}],
 // varies: the sixteen heights are wallet nibbles read from a token offset, one column is yours
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const out=[];const s=54,ox=256,oy=138,n=4;
  const k=clamp(nz(p.scale,6),2,10)/3;const mine=c.token%16;
  if(p.axes===false){}else{
   out.push(poly([iso(0,0,0,ox,oy,s),iso(n,0,0,ox,oy,s),iso(n,n,0,ox,oy,s),iso(0,n,0,ox,oy,s)],mx(bg,ink,0.07)));
   for(let i=0;i<=n;i++){const a=iso(i,0,0,ox,oy,s),b=iso(i,n,0,ox,oy,s),d=iso(0,i,0,ox,oy,s),e=iso(n,i,0,ox,oy,s);
    out.push(`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${ink}" stroke-width="0.6" opacity="0.22"/>`);
    out.push(`<line x1="${d[0].toFixed(1)}" y1="${d[1].toFixed(1)}" x2="${e[0].toFixed(1)}" y2="${e[1].toFixed(1)}" stroke="${ink}" stroke-width="0.6" opacity="0.22"/>`);}}
  const items=[];
  for(let i=0;i<16;i++){const x=i%n,y=Math.floor(i/n);
   const v=nib(c,i+c.token),h=0.25+(v/15)*k;
   const one=i===mine;const base=one?ac:mx(ink,bg,0.24+(v/15)*0.4);
   let g=box3d(x+0.14,y+0.14,0,0.72,0.72,h,ox,oy,s,hx(base));
   const t=iso(x+0.5,y+0.5,h+0.06,ox,oy,s);
   g+=txt(t[0],t[1]+3,v.toString(16).toUpperCase(),{f:one?ac:ink,s:11,an:'middle',op:one?1:0.6,w:one?700:400});
   items.push({k:x+y,s:g});}
  out.push(paint(items));
  out.push(txt(28,58,'WALLET, PLOTTED',{f:ink,s:10,ls:4,op:0.55}));
  out.push(txt(484,58,'COL '+pad3(mine+1),{f:ac,s:11,ls:2,an:'end',w:700}));
  out.push(groundShadow(256,382,200,day,ink));
  out.push(band(c,ink,460));return wrap(out.join(''),bg);}},

{id:'relief_terraces',name:'247 Terraced Relief',fam:'EXTRUSION',tier:2,
 note:'a photo read as height, or a seeded field when there is none',
 params:[{k:'steps',l:'Terraces',t:'range',min:4,max:10,d:7},{k:'rise',l:'Rise',t:'range',min:2,max:14,d:8}],
 // varies: the seeded field differs per token, and a photo when present sets the contours instead
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const out=[];const L=lumFn(c);
  const steps=clamp(Math.round(nz(p.steps,7)),4,10),rise=clamp(nz(p.rise,8),2,14);
  const X=52,Y=64,W2=408,H2=344,cols=34,rows=30;
  const ns=noise2d(hashStr('rel:'+c.seed+':'+c.token));
  const h=(i,j)=>clamp(L(clamp(i/cols,0,1),clamp(j/rows,0,1))*0.78+ns(i*0.18,j*0.18)*0.22,0,1);
  out.push(`<rect x="${X}" y="${Y}" width="${W2}" height="${H2}" fill="${mx(bg,ink,0.1)}"/>`);
  for(let i=0;i<steps;i++){const lv=(i+0.5)/steps;
   const dy=(steps-i)*rise*0.5;
   const tread=mx(bg,ink,0.06+ (i/steps)*0.1);
   const riser=sh(mx(bg,ink,0.3+(i/steps)*0.34),-0.1);
   out.push(`<g transform="translate(0 ${(-dy).toFixed(1)})">`);
   out.push(contours(h,X,Y,W2,H2,cols,rows,[lv],riser,rise*0.9,0.95));
   out.push(contours(h,X,Y,W2,H2,cols,rows,[lv],i===(c.token%steps)?ac:tread,1.6,0.95));
   out.push('</g>');}
  out.push(`<rect x="${X}" y="${Y}" width="${W2}" height="${H2}" fill="none" stroke="${ink}" stroke-width="1.2" opacity="0.4"/>`);
  out.push(txt(X,Y-16,'SURFACE, STEPPED IN '+pad3(steps),{f:ink,s:10,ls:3,op:0.55}));
  out.push(txt(X+W2,Y-16,c.photo?'FROM IMAGE':'FROM SEED',{f:ac,s:10,ls:2,an:'end'}));
  out.push(band(c,ink,458));return wrap(out.join(''),bg);}},

{id:'name_wall',name:'248 Name Wall',fam:'EXTRUSION',tier:1,
 note:'each letter a block, standing in a row',
 params:[{k:'gap',l:'Spacing',t:'range',min:0,max:8,d:3},{k:'stagger',l:'Stagger',t:'toggle',d:true}],
 // varies: block depths read the wallet at a token offset, and one letter is pushed forward
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const nm=(NM(c)||'MEMORY').replace(/\s+/g,' ').slice(0,12);
  const cnt=Math.max(1,nm.length);const gap=clamp(nz(p.gap,3),0,8)/10;
  const s=clamp(300/cnt,22,64),ox=256-cnt*s*0.42,oy=170;const out=[];
  const items=[];
  for(let i=0;i<cnt;i++){const ch=nm[i];
   if(ch===' '){continue;}
   const d=0.6+nib(c,i+c.token)/16*1.1;
   const h=1.5+((ch.charCodeAt(0)%5)/5)*1.1;
   const push=(p.stagger===false)?0:((i%2===0)?0:0.5);
   const one=i===(c.token%cnt);
   const base=one?ac:mx(ink,bg,0.28+(i/cnt)*0.26);
   const x=i*(1+gap),y=push;
   let g=box3d(x,y,0,1,d,h,ox,oy,s,hx(base));
   const f=iso(x+0.16,y+d,h*0.28,ox,oy,s);
   g+=`<text transform="${faceL(f[0],f[1])}" font-family="Georgia,serif" font-weight="700" font-size="${(s*0.72).toFixed(1)}" fill="${readable(sh(base,-0.34),bg,ink)}">${esc(ch)}</text>`;
   items.push({k:x+y,s:g});}
  out.push(paint(items));
  out.push(groundShadow(256,376,250,day,ink));
  out.push(txt(28,58,'SET IN '+pad3(cnt)+' BLOCKS',{f:ink,s:10,ls:4,op:0.55}));
  out.push(txt(484,58,'NO '+pad3(c.token),{f:ac,s:12,ls:2,an:'end',w:700}));
  out.push(capC(c,ink,470));return wrap(out.join(''),bg);}},

{id:'identicon_blocks',name:'249 Wallet, Built',fam:'EXTRUSION',tier:1,
 note:'the identicon raised off its plate',
 params:[{k:'cells',l:'Cells',t:'range',min:5,max:9,d:7},{k:'plinth',l:'Plinth',t:'toggle',d:true}],
 // varies: the identicon is the wallet and stays fixed, the raised block and its height follow the token
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const n=clamp(Math.round(nz(p.cells,7)),5,9);const s=210/n,ox=256,oy=142;
  const out=[];const wr=RNG(hashStr(String(c.wallet||'0x0').toLowerCase()));
  const on=[];for(let y=0;y<n;y++){const row=[];for(let x=0;x<Math.ceil(n/2);x++)row.push(wr()>0.5);on.push(row);}
  const items=[];
  if(p.plinth===false){}else items.push({k:-1,s:box3d(-n/2-0.4,-n/2-0.4,-0.5,n+0.8,n+0.8,0.5,ox,oy,s,hx(mx(ink,bg,0.2)))});
  const hot=c.token%(n*n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const half=x<Math.ceil(n/2)?x:n-1-x;
   if(on[y][half]===false)continue;const i=y*n+x;
   const one=i===hot;
   const h=one?(0.9+((c.token%7)/7)*1.1):(0.28+((x*3+y*5)%4)*0.1);
   const base=one?ac:mx(ink,bg,0.26+((x+y)%3)*0.09);
   items.push({k:x+y,s:box3d(x-n/2,y-n/2,0,0.96,0.96,h,ox,oy,s,hx(base))});}
  out.push(paint(items));
  out.push(groundShadow(256,376,210,day,ink));
  const w=String(c.wallet||'0x0');
  out.push(txt(28,58,(w.slice(0,6)+'…'+w.slice(-4)).toUpperCase(),{f:ink,s:11,ls:2,op:0.6}));
  out.push(band(c,ink,460));return wrap(out.join(''),bg);}},

{id:'rod_field',name:'250 Rod Field',fam:'EXTRUSION',tier:3,
 note:'a pin table pressed into a shape, dense by design',
 params:[{k:'grid',l:'Grid',t:'range',min:9,max:15,d:13},{k:'sway',l:'Drift',t:'toggle',d:true}],
 // varies: the pressed shape is seeded per token, and a different ring of rods is accented
 render(p,c){const{bg,ink,ac}=P(c);const day=daylight(hourOf(c));
  const n=clamp(Math.round(nz(p.grid,13)),9,15);const s=232/n,ox=256,oy=150;
  const ns=noise2d(hashStr('rod:'+c.seed+':'+c.token));
  const out=[];const items=[];const swayOn=(p.sway===false)?false:true;
  const hotR=1.2+((c.token%5)/5)*2.2;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x-n/2+0.5,v=y-n/2+0.5;
   const rad=Math.hypot(u,v);
   const hgt=0.4+ns(x*0.28,y*0.28)*2.2+Math.max(0,1.6-Math.abs(rad-hotR))*0.9;
   const a=iso(u,v,0,ox,oy,s),b=iso(u,v,hgt,ox,oy,s);
   const near=Math.abs(rad-hotR)<0.7;
   const col=near?ac:mx(ink,bg,0.2+clamp(hgt/3.2,0,1)*0.44);
   const anim=(swayOn&&((x*7+y*3+c.token)%23)===0)
    ?`<animate attributeName="y2" values="${b[1].toFixed(1)};${(b[1]-7).toFixed(1)};${b[1].toFixed(1)}" dur="${(3.4+((x+y)%5)*0.7).toFixed(1)}s" repeatCount="indefinite"/>`:'';
   items.push({k:u+v,s:`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${col}" stroke-width="${Math.max(1.6,s*0.28).toFixed(1)}" stroke-linecap="round">${anim}</line>`});}
  out.push(paint(items));
  out.push(groundShadow(256,378,220,day,ink));
  out.push(txt(28,58,'PINS '+pad3(n*n),{f:ink,s:10,ls:4,op:0.55}));
  out.push(txt(484,58,'RING '+pad3(c.token),{f:ac,s:11,ls:2,an:'end',w:700}));
  out.push(band(c,ink,460));return wrap(out.join(''),bg);}},
];
