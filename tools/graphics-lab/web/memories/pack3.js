// MEMORIES expansion pack 3: TIME AND LIGHT.
// Fifty directions, every one of them about the fact that a memory happened at
// a moment. Sun height, sky colour, shadow length, the small hours, the season,
// the clock. Nothing here reads the wall clock: the hour comes from the token,
// fixed when the memory was kept, and it draws that hour forever.
//
// Families: TIME, LIGHT, SKY, SEASON, CLOCKWORK.
import {txt, wrap, fit, dataBand, pad3, ri, pick, clamp, RNG, hashStr, esc, grain, bloom, barcode, lumFn, photoImage} from './core.js';
import {mix, shade, luma, readable, hourOf, daylight, clockAngles, hhmm, pad2, hasGeo, geoOf, coordLabel, mercator, ortho, graticule, landmass, rangeRings, starfield, iso, box3d, persp, groundShadow, noise2d, contours, linGrad, radGrad, uid, hoverable} from './helpers2.js';

// ------------------------------------------------------------ local tools
/// A private stream per direction, so one renderer changing its draw order
/// cannot shift another. Seeded by seed, token and a tag: deterministic.
const R = (c, t) => RNG(hashStr(String(c.seed) + ':' + String(c.token) + ':' + t));
const NM = (c) => String(c.name || 'A MEMORY').toUpperCase().slice(0, 40);
const META = (c) => [c.date, c.place].filter(Boolean).join('  ·  ').toUpperCase();
const N1 = (v) => (Math.round(v * 10) / 10);

// Calendar facts derived from keptAt, or seeded when the token is a preview.
// `new Date(x)` with an argument is a pure function of x, which is the point.
const minOf = (c) => (c.keptAt ? new Date(c.keptAt * 1000).getUTCMinutes() : hashStr('min:' + c.seed + ':' + c.token) % 60);
const domOf = (c) => (c.keptAt ? new Date(c.keptAt * 1000).getUTCDate() : (hashStr('dom:' + c.seed + ':' + c.token) % 28) + 1);
const monOf = (c) => (c.keptAt ? new Date(c.keptAt * 1000).getUTCMonth() : hashStr('mon:' + c.seed + ':' + c.token) % 12);
const yrOf = (c) => (c.keptAt ? new Date(c.keptAt * 1000).getUTCFullYear() : 2020 + (hashStr('yr:' + c.seed) % 9));

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const SEASONS = ['WINTER', 'WINTER', 'SPRING', 'SPRING', 'SPRING', 'SUMMER', 'SUMMER', 'SUMMER', 'AUTUMN', 'AUTUMN', 'AUTUMN', 'WINTER'];
const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
const DOW = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

/// Seasonal colour, north or south flipped by latitude sign.
function seasonOf(c) {
  const m = monOf(c);
  const g = geoOf(c);
  const shift = g.lat < 0 ? 6 : 0;
  const i = (m + shift) % 12;
  return { m, key: SEASONS[i], i };
}

/// The standard identity plate. Every direction wears it, so fifty very
/// different pictures still read as one set.
function plate(c, ink, y) {
  const yy = y == null ? 468 : y;
  const n = NM(c), mt = META(c);
  return txt(28, yy, n, { f: ink, fam: 's', w: 700, s: fit(n, 300, 0.56, 24) })
    + (mt ? txt(28, yy + 19, mt, { f: ink, s: 9, ls: 3, op: 0.58 }) : '')
    + txt(484, yy - 2, 'NO ' + pad3(c.token), { f: c.accent, s: 12, ls: 1, an: 'end', w: 700 });
}

/// A small time chip: the hour is the subject of this pack, so it is always
/// legible somewhere on the card.
const chip = (c, x, y, ink, an) =>
  txt(x, y, hhmm(c) + ' UTC', { f: ink, s: 11, ls: 4, an: an || 'start', w: 700 });

/// Scene ground tinted by the light of the kept hour, without losing the
/// creator's background.
const ground = (c, d, k) => mix(c.bg, d.sky, k == null ? 0.55 : k);

export const DIRECTIONS_PACK3 = [

// ============================================================ TIME =========
{id:'sundial_shadow',name:'Sundial Shadow',fam:'TIME',tier:1,
 note:'the gnomon shadow falls on the hour the memory was kept',
 params:[{k:'marks',l:'Hour marks',t:'select',o:['roman','numeric','ticks'],d:'roman'},
         {k:'rad',l:'Plate radius',t:'range',min:120,max:196,d:168},
         {k:'weather',l:'Weathering',t:'toggle',d:true}],
 // varies: weathering pits and plate grain seeded by token, shadow arm by hour
 render(p,c){
  const h=hourOf(c),d=daylight(h),r=R(c,'sun'),out=[];
  const cx=256,cy=252,R0=clamp(p.rad||168,120,196);
  const gid=uid(c,'sdg');
  out.push(`<defs>${radGrad(gid,[[0,mix(c.bg,d.light,0.42)],[1,mix(c.bg,d.far,0.5)]],0.5,0.3,0.8)}</defs>`);
  out.push(`<rect width="512" height="512" fill="url(#${gid})"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="${mix(c.bg,c.ink,0.12)}" stroke="${c.ink}" stroke-width="2"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0-14}" fill="none" stroke="${c.ink}" stroke-width="0.8" opacity="0.45"/>`);
  for(let k=0;k<24;k++){
    const th=(k/24)*Math.PI*2+Math.PI,sx=Math.sin(th),sy=-Math.cos(th);
    const major=k%3===0,r1=R0-14,r2=R0-(major?32:22);
    out.push(`<line x1="${N1(cx+sx*r1)}" y1="${N1(cy+sy*r1)}" x2="${N1(cx+sx*r2)}" y2="${N1(cy+sy*r2)}" stroke="${c.ink}" stroke-width="${major?2:0.9}" opacity="${major?0.85:0.4}"/>`);
    if(major&&p.marks!=='ticks')
      out.push(txt(N1(cx+sx*(R0-50)),N1(cy+sy*(R0-50))+4,p.marks==='numeric'?pad2(k):ROMAN[k%12],{f:c.ink,s:12,an:'middle',op:0.8}));
  }
  const th=(h/24)*Math.PI*2+Math.PI,sx=Math.sin(th),sy=-Math.cos(th);
  const len=clamp(R0*(0.32+0.30*d.shadowLen),40,R0-10);
  const px=cx+sx*len,py=cy+sy*len,nx=-sy,ny=sx;
  out.push(`<path d="M${N1(cx+nx*13)} ${N1(cy+ny*13)}L${N1(px+nx*3)} ${N1(py+ny*3)}L${N1(px-nx*3)} ${N1(py-ny*3)}L${N1(cx-nx*13)} ${N1(cy-ny*13)}Z" fill="${c.ink}" opacity="${d.isNight?0.2:0.62}"/>`);
  out.push(`<path d="M${cx-16} ${cy+7}L${cx} ${cy-56}L${cx+16} ${cy+7}Z" fill="${c.accent}"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="6" fill="${c.ink}"/>`);
  if(p.weather!==false)for(let i=0;i<72;i++){const a=r()*Math.PI*2,rr=Math.sqrt(r())*(R0-6);
    out.push(`<circle cx="${N1(cx+Math.cos(a)*rr)}" cy="${N1(cy+Math.sin(a)*rr)}" r="${(0.5+r()*1.6).toFixed(2)}" fill="${c.ink}" opacity="${(0.04+r()*0.12).toFixed(2)}"/>`);}
  out.push(txt(256,64,'I COUNT ONLY THE HOURS THAT WERE KEPT',{f:c.ink,s:10,ls:3,an:'middle',op:0.5}));
  out.push(txt(256,440,hhmm(c)+' UTC  ·  '+(d.isNight?'NO SUN':d.key),{f:c.accent,s:13,ls:4,an:'middle',w:700}));
  out.push(plate(c,c.ink));return wrap(out.join(''),c.bg);}},

{id:'long_exposure',name:'Long Exposure',fam:'TIME',tier:1,
 note:'the shutter was held open for as many seconds as the token number',
 params:[{k:'trails',l:'Trails',t:'range',min:6,max:44,d:24},
         {k:'stop',l:'Aperture',t:'select',o:['f/1.4','f/2.8','f/5.6','f/11'],d:'f/2.8'},
         {k:'marks',l:'Frame marks',t:'toggle',d:true}],
 // varies: every trail path seeded by token, and the exposure is the token number
 render(p,c){
  const h=hourOf(c),d=daylight(h),r=R(c,'lex'),out=[];
  const secs=clamp(c.token,1,999),hy=280+(hashStr('hz'+c.seed)%50)-25;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.sky,d.isNight?0.88:0.46)}"/>`);
  out.push(`<rect x="0" y="${hy}" width="512" height="${512-hy}" fill="${mix(c.bg,c.ink,0.6)}"/>`);
  out.push(`<rect x="0" y="${hy-2}" width="512" height="3" fill="${mix(d.warm,c.bg,0.3)}" opacity="0.7"/>`);
  const n=clamp(p.trails||24,4,44);
  for(let i=0;i<n;i++){
    const y0=hy-150+r()*250,sag=(r()-0.5)*80,w=0.7+r()*3.4;
    const col=(i%5===0)?c.accent:mix(c.ink,d.light,0.6);
    const dd=`M-24 ${N1(y0)}Q256 ${N1(y0+sag)} 536 ${N1(y0+(r()-0.5)*70)}`;
    out.push(`<path d="${dd}" fill="none" stroke="${col}" stroke-width="${N1(w*4)}" opacity="0.08"/>`);
    out.push(`<path d="${dd}" fill="none" stroke="${col}" stroke-width="${w.toFixed(2)}" opacity="${(0.2+r()*0.6).toFixed(2)}" stroke-linecap="round"/>`);
  }
  for(let i=0;i<Math.min(30,10+c.token%22);i++){
    const x=r()*512,y=hy+8+r()*(500-hy);
    out.push(`<rect x="${N1(x)}" y="${N1(y)}" width="${N1(6+r()*40)}" height="1.6" fill="${d.isNight?c.accent:mix(c.ink,c.bg,0.4)}" opacity="${(0.2+r()*0.5).toFixed(2)}"/>`);}
  if(p.marks!==false){
    out.push(`<rect x="16" y="16" width="480" height="480" fill="none" stroke="${mix(c.ink,c.bg,0.5)}" stroke-width="1" opacity="0.5"/>`);
    [[16,16],[496,16],[16,496],[496,496]].forEach(([mx,my])=>out.push(`<path d="M${mx-10} ${my}h20M${mx} ${my-10}v20" stroke="${c.accent}" stroke-width="1.2" opacity="0.7"/>`));
  }
  out.push(txt(32,52,'EXPOSURE  '+secs+'s   '+(p.stop||'f/2.8'),{f:mix(c.ink,d.light,0.3),s:11,ls:3}));
  out.push(chip(c,480,52,c.accent,'end'));
  out.push(plate(c,mix(c.ink,d.light,0.25)));return wrap(out.join(''),c.bg);}},

{id:'calendar_lit',name:'One Square Lit',fam:'TIME',tier:1,
 note:'a whole month in shadow with a single day under the light',
 params:[{k:'week',l:'Week starts',t:'select',o:['monday','sunday'],d:'monday'},
         {k:'glow',l:'Glow',t:'range',min:0,max:10,d:6},
         {k:'grid',l:'Rule lines',t:'toggle',d:true}],
 // varies: the lit square is the token's own day, and the paper fibre is seeded
 render(p,c){
  const h=hourOf(c),d=daylight(h),r=R(c,'cal'),out=[];
  const dom=domOf(c),mon=monOf(c),off=(hashStr('off:'+c.seed)%7);
  const gid=uid(c,'cgl');
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,'#000000',0.5)}"/>`);
  out.push(`<defs>${radGrad(gid,[[0,d.light,0.85],[0.55,d.warm,0.28],[1,d.warm,0]],0.5,0.5,0.5)}</defs>`);
  const x0=48,y0=140,cw=59,ch=52;
  const start=(p.week==='sunday')?(off+6)%7:off;
  let lx=0,ly=0;
  for(let day=1;day<=31;day++){
    const idx=start+day-1,col=idx%7,row=(idx/7)|0;
    if(row>5)break;
    const x=x0+col*cw,y=y0+row*ch,lit=(day===dom);
    if(lit){lx=x;ly=y;}
    out.push(`<rect x="${x}" y="${y}" width="${cw-5}" height="${ch-5}" fill="${lit?mix(c.bg,d.light,0.55):mix(c.bg,'#000000',0.66)}" stroke="${lit?c.accent:c.ink}" stroke-width="${lit?2:0.7}" opacity="${lit?1:0.5}"/>`);
    out.push(txt(x+8,y+20,String(day),{f:lit?c.ink:mix(c.ink,'#000000',0.45),s:lit?15:11,w:lit?700:400,op:lit?1:0.75}));
  }
  if(p.grid!==false)for(let k=0;k<7;k++)out.push(txt(x0+k*cw+4,y0-12,DOW[(start+k)%7],{f:c.ink,s:9,ls:2,op:0.4}));
  const gl=clamp(p.glow==null?6:p.glow,0,10)/10;
  if(gl>0)out.push(`<circle cx="${lx+(cw-5)/2}" cy="${ly+(ch-5)/2}" r="${120+gl*90}" fill="url(#${gid})" opacity="${(0.25+gl*0.6).toFixed(2)}" style="mix-blend-mode:screen"/>`);
  for(let i=0;i<90;i++)out.push(`<rect x="${N1(r()*512)}" y="${N1(r()*512)}" width="${N1(1+r()*22)}" height="0.8" fill="${c.ink}" opacity="${(0.02+r()*0.05).toFixed(3)}"/>`);
  out.push(txt(48,86,MONTHS[mon]+'  '+yrOf(c),{f:c.ink,fam:'s',w:700,s:38}));
  out.push(txt(484,86,pad2(dom),{f:c.accent,fam:'s',w:700,s:38,an:'end'}));
  out.push(chip(c,484,110,c.ink,'end'));
  out.push(plate(c,c.ink));return wrap(out.join(''),c.bg);}},

{id:'hourglass_run',name:'Hourglass Run',fam:'TIME',tier:1,
 note:'the sand has fallen as far through the day as the hour it was kept',
 params:[{k:'grains',l:'Grain count',t:'range',min:60,max:320,d:180},
         {k:'stand',l:'Stand',t:'select',o:['brass','timber','none'],d:'brass'},
         {k:'stream',l:'Falling stream',t:'toggle',d:true}],
 // varies: every grain position seeded by token, fill level by the hour
 render(p,c){
  const h=hourOf(c),d=daylight(h),r=R(c,'hg'),out=[];
  const t=clamp((h+minOf(c)/60)/24,0,1);
  out.push(`<rect width="512" height="512" fill="${ground(c,d,0.3)}"/>`);
  const cx=256,top=112,mid=262,bot=412,hw=96;
  const glass=`M${cx-hw} ${top}L${cx+hw} ${top}L${cx+10} ${mid}L${cx+hw} ${bot}L${cx-hw} ${bot}L${cx-10} ${mid}Z`;
  out.push(`<path d="${glass}" fill="${mix(c.bg,d.light,0.2)}" opacity="0.5"/>`);
  const clip=uid(c,'hgc');
  out.push(`<defs><clipPath id="${clip}"><path d="${glass}"/></clipPath></defs>`);
  const n=clamp(p.grains||180,40,320);
  for(let i=0;i<n;i++){
    const up=r()>t;
    let x,y;
    if(up){const k=r();y=top+8+k*(mid-top-24);const w=hw-(hw-12)*((y-top)/(mid-top))*0.9;x=cx+(r()-0.5)*2*w*0.9;}
    else{const k=Math.sqrt(r());y=bot-6-k*(bot-mid)*(0.28+0.66*t);const w=12+(hw-12)*((y-mid)/(bot-mid));x=cx+(r()-0.5)*2*w*0.92;}
    out.push(`<circle cx="${N1(x)}" cy="${N1(y)}" r="${(1+r()*1.9).toFixed(2)}" fill="${i%17===0?c.accent:mix(c.ink,d.warm,0.35)}" opacity="${(0.55+r()*0.45).toFixed(2)}" clip-path="url(#${clip})"/>`);
  }
  if(p.stream!==false&&t>0.02&&t<0.98)
    out.push(`<rect x="${cx-1.6}" y="${mid}" width="3.2" height="${N1(bot-mid-14-40*t)}" fill="${c.accent}" opacity="0.75" clip-path="url(#${clip})"/>`);
  out.push(`<path d="${glass}" fill="none" stroke="${c.ink}" stroke-width="2.4"/>`);
  out.push(`<path d="M${cx-hw+14} ${top+16}L${cx-hw+30} ${top+16}L${cx-2} ${mid-6}" fill="none" stroke="${d.light}" stroke-width="2" opacity="0.35"/>`);
  if(p.stand!=='none'){const sc=p.stand==='timber'?mix(c.ink,'#000000',0.2):c.accent;
    out.push(`<rect x="${cx-hw-18}" y="${top-20}" width="${hw*2+36}" height="20" rx="5" fill="${sc}"/>`);
    out.push(`<rect x="${cx-hw-18}" y="${bot}" width="${hw*2+36}" height="20" rx="5" fill="${sc}"/>`);
    out.push(`<rect x="${cx-hw-14}" y="${top-20}" width="9" height="${bot-top+40}" fill="${sc}" opacity="0.85"/>`);
    out.push(`<rect x="${cx+hw+5}" y="${top-20}" width="9" height="${bot-top+40}" fill="${sc}" opacity="0.85"/>`);}
  out.push(txt(32,64,'RUN  '+(t*100).toFixed(1)+'%  OF THE DAY',{f:c.ink,s:11,ls:3,op:0.7}));
  out.push(chip(c,480,64,c.accent,'end'));
  out.push(plate(c,c.ink,470));return wrap(out.join(''),c.bg);}},

{id:'epoch_slab',name:'Epoch Slab',fam:'TIME',tier:1,
 note:'a monolith of the unix second, throwing the shadow of its hour',
 params:[{k:'face',l:'Face',t:'select',o:['unix','clock','both'],d:'both'},
         {k:'lean',l:'Lean',t:'range',min:-8,max:8,d:0},
         {k:'ruled',l:'Ground rule',t:'toggle',d:true}],
 // varies: slab proportion and surface pitting from the token, shadow from the hour
 render(p,c){
  const h=hourOf(c),d=daylight(h),r=R(c,'slab'),out=[];
  const gid=uid(c,'slg');
  out.push(`<defs>${linGrad(gid,[[0,mix(c.bg,d.sky,0.75)],[1,mix(c.bg,d.far,0.35)]],0,0,0,1)}</defs>`);
  out.push(`<rect width="512" height="512" fill="url(#${gid})"/>`);
  const gy=392;
  out.push(`<rect x="0" y="${gy}" width="512" height="${512-gy}" fill="${mix(c.bg,c.ink,0.42)}"/>`);
  const w=104+(hashStr('w'+c.seed+c.token)%46),hgt=190+(hashStr('h'+c.seed+c.token)%80);
  const x=256-w/2,y=gy-hgt,lean=clamp(p.lean||0,-8,8);
  const sl=clamp(d.shadowLen*112,30,260)*(d.isNight?0.5:1),sd=d.shadowDir;
  out.push(`<path d="M${x} ${gy}L${x+w} ${gy}L${x+w+sd*sl} ${gy+42}L${x+sd*sl-10} ${gy+42}Z" fill="${c.ink}" opacity="${(0.14+0.24*(1-d.height)).toFixed(2)}"/>`);
  out.push(`<g transform="rotate(${lean} 256 ${gy})">`);
  out.push(`<rect x="${x}" y="${y}" width="${w}" height="${hgt}" fill="${mix(c.ink,d.light,0.12)}"/>`);
  out.push(`<rect x="${x}" y="${y}" width="${w*0.34}" height="${hgt}" fill="${mix(c.ink,d.light,0.3)}" opacity="0.7"/>`);
  out.push(`<rect x="${x+w-8}" y="${y}" width="8" height="${hgt}" fill="${shade(c.ink,-0.4)}"/>`);
  for(let i=0;i<60;i++)out.push(`<circle cx="${N1(x+r()*w)}" cy="${N1(y+r()*hgt)}" r="${(0.6+r()*1.8).toFixed(2)}" fill="${c.bg}" opacity="${(0.03+r()*0.09).toFixed(2)}"/>`);
  const ink2=readable(mix(c.ink,d.light,0.12),c.bg,c.accent);
  if(p.face!=='clock'){const ep=String(c.keptAt||(1600000000+c.token*86400));
    for(let i=0;i<ep.length;i++)out.push(txt(x+w/2,y+34+i*17,ep[i],{f:ink2,s:15,an:'middle',w:700,op:0.9}));}
  if(p.face!=='unix')out.push(txt(x+w/2,y+hgt-18,hhmm(c),{f:c.accent,s:20,an:'middle',w:700,ls:1}));
  out.push('</g>');
  if(p.ruled!==false)for(let i=0;i<9;i++){const yy=gy+10+i*13;
    out.push(`<line x1="0" y1="${yy}" x2="512" y2="${yy}" stroke="${c.bg}" stroke-width="0.6" opacity="${(0.3-i*0.03).toFixed(2)}"/>`);}
  out.push(txt(32,58,'SECONDS SINCE THE EPOCH',{f:mix(c.ink,d.light,0.4),s:10,ls:4,op:0.8}));
  out.push(plate(c,mix(c.ink,d.light,0.5)));return wrap(out.join(''),c.bg);}},

{id:'double_exposure',name:'Noon And Midnight',fam:'TIME',tier:1,
 note:'the same scene shot twice, twelve hours apart, on one frame',
 params:[{k:'shift',l:'Registration',t:'range',min:0,max:30,d:14},
         {k:'blend',l:'Blend',t:'select',o:['screen','multiply','normal'],d:'screen'},
         {k:'rebate',l:'Film rebate',t:'toggle',d:true}],
 // varies: the skyline profile is seeded by token, the pair of hours by keptAt
 render(p,c){
  const h=hourOf(c),other=(h+12)%24,out=[];
  const A=daylight(h),B=daylight(other),r=R(c,'dbl');
  const sh=clamp(p.shift==null?14:p.shift,0,30);
  const skyline=(seed,base)=>{const rr=RNG(seed);let dd='M0 512L0 '+base;let x=0;
    while(x<512){const w=26+rr()*54,hh=base-(30+rr()*150);dd+=`L${N1(x)} ${N1(hh)}L${N1(x+w)} ${N1(hh)}`;x+=w;}
    return dd+`L512 ${base}L512 512Z`;};
  const bl=p.blend==='normal'?'':`style="mix-blend-mode:${p.blend||'screen'}"`;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,A.sky,0.7)}"/>`);
  out.push(`<g ${bl} opacity="0.85"><rect width="512" height="512" fill="${mix(c.bg,B.sky,0.6)}" opacity="0.45"/></g>`);
  const sun=(dd,cx,cy,col,rad)=>`<circle cx="${cx}" cy="${cy}" r="${rad}" fill="${col}" opacity="0.8"/>`;
  out.push(sun(A,120+sh*2,150+(1-A.height)*120,A.warm,34));
  out.push(sun(B,392-sh*2,150+(1-B.height)*120,B.light,20));
  const path=skyline(hashStr('sky:'+c.seed+':'+c.token),400);
  out.push(`<g transform="translate(${-sh} 0)"><path d="${path}" fill="${mix(c.ink,A.far,0.35)}" opacity="0.78"/></g>`);
  out.push(`<g transform="translate(${sh} ${sh*0.4})" ${bl}><path d="${path}" fill="${mix(c.ink,B.far,0.4)}" opacity="0.6"/></g>`);
  for(let i=0;i<70;i++){const x=r()*512,y=340+r()*90;
    out.push(`<rect x="${N1(x)}" y="${N1(y)}" width="3" height="4" fill="${i%4===0?c.accent:B.light}" opacity="${(0.2+r()*0.6).toFixed(2)}"/>`);}
  if(p.rebate!==false){
    out.push(`<rect x="0" y="0" width="512" height="34" fill="${shade(c.ink,-0.55)}"/><rect x="0" y="478" width="512" height="34" fill="${shade(c.ink,-0.55)}"/>`);
    out.push(txt(14,22,'DOUBLE EXPOSURE  '+pad2(h)+':00 / '+pad2(other)+':00',{f:c.accent,s:11,ls:2}));
    out.push(txt(498,22,'NO '+pad3(c.token),{f:c.bg,s:11,ls:2,an:'end'}));
    out.push(txt(14,500,(NM(c)+'   '+META(c)).slice(0,58),{f:c.bg,s:9,ls:2,op:0.7}));
    return wrap(out.join(''),c.bg);}
  out.push(plate(c,c.bg));return wrap(out.join(''),c.bg);}},

{id:'analemma',name:'Analemma',fam:'TIME',tier:1,
 note:'the sun at the same clock hour all year, and the mark is the kept day',
 params:[{k:'samples',l:'Samples',t:'range',min:24,max:96,d:52},
         {k:'labels',l:'Month labels',t:'toggle',d:true},
         {k:'axis',l:'Axis',t:'select',o:['cross','frame','none'],d:'cross'}],
 // varies: the marked bead is the token's own date, latitude tilts the figure
 render(p,c){
  const h=hourOf(c),d=daylight(h),g=geoOf(c),out=[];
  const tilt=clamp(g.lat/90,-1,1);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.sky,0.62)}"/>`);
  out.push(`<rect x="0" y="404" width="512" height="108" fill="${mix(c.bg,c.ink,0.5)}"/>`);
  const cx=256,cy=250;
  const at=(u)=>{const th=u*Math.PI*2;
    return [cx+Math.sin(th*2)*66+tilt*20*Math.sin(th),cy-Math.cos(th)*128-Math.sin(th*2)*6];};
  if(p.axis==='cross'){out.push(`<line x1="${cx}" y1="94" x2="${cx}" y2="406" stroke="${c.ink}" stroke-width="0.8" opacity="0.3"/>`);
    out.push(`<line x1="96" y1="${cy}" x2="416" y2="${cy}" stroke="${c.ink}" stroke-width="0.8" opacity="0.3"/>`);}
  if(p.axis==='frame')out.push(`<rect x="96" y="94" width="320" height="312" fill="none" stroke="${c.ink}" stroke-width="0.8" opacity="0.35"/>`);
  const n=clamp(p.samples||52,12,96);
  let dd='';
  for(let i=0;i<=n;i++){const q=at(i/n);dd+=(i?'L':'M')+N1(q[0])+' '+N1(q[1]);}
  out.push(`<path d="${dd}Z" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.45" stroke-dasharray="2 4"/>`);
  for(let i=0;i<n;i++){const q=at(i/n);
    out.push(`<circle cx="${N1(q[0])}" cy="${N1(q[1])}" r="3.4" fill="${mix(d.warm,c.bg,0.25)}" opacity="0.75"/>`);}
  const u=(monOf(c)+ (domOf(c)-1)/31)/12,mk=at(u);
  out.push(`<circle cx="${N1(mk[0])}" cy="${N1(mk[1])}" r="22" fill="${d.light}" opacity="0.22"/>`);
  out.push(`<circle cx="${N1(mk[0])}" cy="${N1(mk[1])}" r="9" fill="${c.accent}" stroke="${c.ink}" stroke-width="1.4"/>`);
  out.push(`<line x1="${N1(mk[0])}" y1="${N1(mk[1])}" x2="${N1(mk[0])}" y2="404" stroke="${c.accent}" stroke-width="1" stroke-dasharray="3 4" opacity="0.7"/>`);
  if(p.labels!==false)for(let m=0;m<12;m+=2){const q=at(m/12);
    out.push(txt(N1(q[0])+(q[0]>cx?14:-14),N1(q[1])+4,MONTHS[m],{f:c.ink,s:8,ls:1,an:q[0]>cx?'start':'end',op:0.55}));}
  out.push(txt(32,60,'SAME HOUR, EVERY WEEK OF THE YEAR',{f:c.ink,s:10,ls:3,op:0.6}));
  out.push(chip(c,480,60,c.accent,'end'));
  out.push(txt(32,440,coordLabel(g)+(g.real?'':'  (APPROX)'),{f:c.bg,s:9,ls:2,op:0.7}));
  out.push(plate(c,c.bg));return wrap(out.join(''),c.bg);}},

{id:'tide_table',name:'Tide Table',fam:'TIME',tier:1,
 note:'a day of water with the hour it was kept marked on the curve',
 params:[{k:'cycles',l:'Cycles',t:'select',o:['semidiurnal','diurnal'],d:'semidiurnal'},
         {k:'depth',l:'Range',t:'range',min:20,max:100,d:62},
         {k:'grid',l:'Hour grid',t:'toggle',d:true}],
 // varies: tidal phase offset comes from the token, amplitude from latitude
 render(p,c){
  const h=hourOf(c),m=minOf(c),d=daylight(h),g=geoOf(c),out=[];
  const ph=(hashStr('tide:'+c.seed+':'+c.token)%360)*Math.PI/180;
  const k=(p.cycles==='diurnal')?1:2;
  const amp=clamp(p.depth||62,15,110)*(0.6+0.4*Math.cos(g.lat*Math.PI/180));
  const base=300;
  const yAt=(hr)=>base-Math.sin((hr/24)*Math.PI*2*k+ph)*amp;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.sky,0.5)}"/>`);
  let dd='M0 512';
  for(let i=0;i<=96;i++){const hr=i/4;dd+=`L${N1(i*512/96)} ${N1(yAt(hr))}`;}
  dd+='L512 512Z';
  const gid=uid(c,'tdg');
  out.push(`<defs>${linGrad(gid,[[0,mix(c.accent,d.light,0.35),0.85],[1,mix(c.ink,d.far,0.3),0.95]],0,0,0,1)}</defs>`);
  out.push(`<path d="${dd}" fill="url(#${gid})"/>`);
  if(p.grid!==false)for(let hr=0;hr<=24;hr+=3){const x=hr*512/24;
    out.push(`<line x1="${N1(x)}" y1="120" x2="${N1(x)}" y2="470" stroke="${c.ink}" stroke-width="0.6" opacity="0.22"/>`);
    out.push(txt(N1(x)+3,466,pad2(hr%24),{f:c.ink,s:9,ls:1,op:0.5}));}
  const hx=((h+m/60)/24)*512,hy=yAt(h+m/60);
  out.push(`<line x1="${N1(hx)}" y1="110" x2="${N1(hx)}" y2="${N1(hy)}" stroke="${c.accent}" stroke-width="1.6"/>`);
  out.push(`<circle cx="${N1(hx)}" cy="${N1(hy)}" r="8" fill="${c.bg}" stroke="${c.accent}" stroke-width="3"/>`);
  out.push(txt(clamp(hx,40,470),102,hhmm(c),{f:c.accent,s:13,ls:2,an:'middle',w:700}));
  const rising=yAt(h+m/60+0.4)<hy;
  out.push(txt(32,64,'TIDE  '+(rising?'MAKING':'FALLING')+'  ·  '+(k===2?'TWO HIGHS':'ONE HIGH'),{f:c.ink,s:10,ls:3,op:0.7}));
  out.push(txt(480,64,coordLabel(g),{f:c.ink,s:9,ls:1,an:'end',op:0.55}));
  out.push(plate(c,readable(mix(c.ink,d.far,0.3),c.bg,c.ink),482));return wrap(out.join(''),c.bg);}},

{id:'zone_ribbon',name:'Twenty Four Bands',fam:'TIME',tier:1,
 note:'the whole day as a ribbon of sky, with one band pulled forward',
 params:[{k:'dir',l:'Run',t:'select',o:['vertical','horizontal'],d:'vertical'},
         {k:'gap',l:'Gap',t:'range',min:0,max:8,d:2},
         {k:'nums',l:'Hour numbers',t:'toggle',d:true}],
 // varies: the pulled band is the kept hour, the flecks and tilt come from the token
 render(p,c){
  const h=hourOf(c),r=R(c,'zn'),out=[];
  const vert=p.dir!=='horizontal',gap=clamp(p.gap==null?2:p.gap,0,8);
  const span=512/24;
  for(let k=0;k<24;k++){
    const dk=daylight(k),lit=(k===h);
    const col=mix(c.bg,dk.sky,lit?0.95:0.72);
    const a=k*span,sz=span-gap;
    const push=lit?10:0;
    if(vert)out.push(`<rect x="0" y="${N1(a)}" width="${512-(lit?0:22)}" height="${N1(sz)}" fill="${col}"/>`);
    else out.push(`<rect x="${N1(a)}" y="0" width="${N1(sz)}" height="${512-(lit?0:22)}" fill="${col}"/>`);
    if(lit){
      if(vert)out.push(`<rect x="0" y="${N1(a-3)}" width="512" height="${N1(sz+6)}" fill="none" stroke="${c.accent}" stroke-width="2.5"/>`);
      else out.push(`<rect x="${N1(a-3)}" y="0" width="${N1(sz+6)}" height="512" fill="none" stroke="${c.accent}" stroke-width="2.5"/>`);
    }
    if(p.nums!==false){
      const lab=pad2(k),ink=readable(col,'#ffffff','#000000');
      if(vert)out.push(txt(500,N1(a+sz*0.72),lab,{f:lit?c.accent:ink,s:lit?13:10,an:'end',ls:1,op:lit?1:0.5,w:lit?700:400}));
      else out.push(txt(N1(a+sz*0.5),504,lab,{f:lit?c.accent:ink,s:lit?13:10,an:'middle',ls:1,op:lit?1:0.5,w:lit?700:400}));
    }
    if(push)for(let i=0;i<26;i++){const q=r();
      if(vert)out.push(`<circle cx="${N1(q*512)}" cy="${N1(a+r()*sz)}" r="${(0.6+r()*1.6).toFixed(2)}" fill="${c.accent}" opacity="${(0.2+r()*0.5).toFixed(2)}"/>`);
      else out.push(`<circle cx="${N1(a+r()*sz)}" cy="${N1(q*512)}" r="${(0.6+r()*1.6).toFixed(2)}" fill="${c.accent}" opacity="${(0.2+r()*0.5).toFixed(2)}"/>`);}
  }
  const ink=readable(mix(c.bg,daylight(h).sky,0.9),'#ffffff','#000000');
  out.push(txt(28,vert?40:44,NM(c),{f:ink,fam:'s',w:700,s:fit(NM(c),300,0.56,26)}));
  out.push(txt(28,vert?60:64,META(c)+(META(c)?'  ·  ':'')+hhmm(c)+' UTC',{f:ink,s:9,ls:3,op:0.72}));
  out.push(txt(28,vert?486:470,'NO '+pad3(c.token),{f:c.accent,s:12,ls:2,w:700}));
  return wrap(out.join(''),c.bg);}},

{id:'minute_field',name:'One Minute Of Fourteen Forty',fam:'TIME',tier:1,
 note:'every minute of the day as a dot, and one of them is yours',
 params:[{k:'cols',l:'Columns',t:'range',min:24,max:60,d:48},
         {k:'dot',l:'Dot',t:'select',o:['circle','square','tick'],d:'circle'},
         {k:'rule',l:'Hour rules',t:'toggle',d:true}],
 // varies: the lit dot is the token's own minute, the drift field is seeded
 render(p,c){
  const h=hourOf(c),m=minOf(c),d=daylight(h),r=R(c,'mf'),out=[];
  const cols=clamp(p.cols||48,20,60),total=1440,rows=Math.ceil(total/cols);
  const x0=44,y0=112,w=424,cw=w/cols,chh=Math.min(7.2,(340)/rows);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.sky,0.2)}"/>`);
  const mine=h*60+m;
  // One path per hour rather than 1440 elements: zero-length strokes with a
  // round cap draw as dots, and the whole day still stays a small file.
  const cap=p.dot==='tick'?'butt':p.dot==='square'?'square':'round';
  const seg=p.dot==='tick'?'v4':'h0';
  for(let hh=0;hh<24;hh++){
    const dk=daylight(hh);let dd='';
    for(let k=0;k<60;k++){
      const i=hh*60+k;
      if(i===mine)continue;
      const cxx=x0+(i%cols)*cw+cw/2,cyy=y0+((i/cols)|0)*chh+chh/2;
      dd+='M'+N1(cxx)+' '+N1(p.dot==='tick'?cyy-2:cyy)+seg;
    }
    if(!dd)continue;
    out.push(`<path d="${dd}" stroke="${mix(c.ink,dk.sky,0.55)}" stroke-width="${p.dot==='tick'?1.2:3.4}" stroke-linecap="${cap}" opacity="${(0.16+0.5*dk.height).toFixed(2)}" fill="none"/>`);
  }
  const mx=x0+(mine%cols)*cw+cw/2,my=y0+((mine/cols)|0)*chh+chh/2;
  out.push(`<circle cx="${N1(mx)}" cy="${N1(my)}" r="14" fill="${c.accent}" opacity="0.25"/>`);
  out.push(`<circle cx="${N1(mx)}" cy="${N1(my)}" r="4.4" fill="${c.accent}"/>`);
  if(p.rule!==false)for(let hh=0;hh<=24;hh+=6){const i=hh*60,yy=y0+((i/cols)|0)*chh;
    out.push(`<line x1="${x0-10}" y1="${N1(yy)}" x2="${x0+w+10}" y2="${N1(yy)}" stroke="${c.ink}" stroke-width="0.6" opacity="0.22"/>`);
    out.push(txt(x0-16,N1(yy)+3,pad2(hh%24),{f:c.ink,s:8,an:'end',op:0.45}));}
  for(let i=0;i<40;i++)out.push(`<circle cx="${N1(r()*512)}" cy="${N1(r()*512)}" r="${(0.4+r()*0.9).toFixed(2)}" fill="${c.ink}" opacity="${(0.03+r()*0.06).toFixed(2)}"/>`);
  out.push(txt(44,74,'MINUTE '+(mine+1)+' OF 1440',{f:c.ink,s:12,ls:3,w:700}));
  out.push(txt(468,74,hhmm(c),{f:c.accent,s:16,ls:2,an:'end',w:700}));
  out.push(plate(c,c.ink,472));return wrap(out.join(''),c.bg);}},

// =========================================================== LIGHT =========
{id:'long_shadow_floor',name:'Shadows Across A Floor',fam:'LIGHT',tier:1,
 note:'five o clock light laid flat across the boards',
 params:[{k:'objects',l:'Objects',t:'range',min:2,max:9,d:5},
         {k:'boards',l:'Board width',t:'range',min:24,max:60,d:38},
         {k:'dust',l:'Dust',t:'toggle',d:true}],
 // varies: the objects standing on the floor are seeded by token, shadows by hour
 render(p,c){
  const h=hourOf(c),d=daylight(h),r=R(c,'flr'),out=[];
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.far,0.4)}"/>`);
  const hz=176;
  out.push(`<rect x="0" y="0" width="512" height="${hz}" fill="${mix(c.bg,c.ink,0.55)}"/>`);
  const bw=clamp(p.boards||38,20,64);
  for(let x=-120;x<640;x+=bw){
    const a=persp(x,512,0,256,hz,300),b=persp(x,512,900,256,hz,300);
    out.push(`<line x1="${N1(a[0])}" y1="512" x2="${N1(b[0])}" y2="${N1(hz+18)}" stroke="${c.ink}" stroke-width="0.9" opacity="0.2"/>`);
  }
  for(let i=0;i<9;i++){const yy=hz+18+Math.pow(i/9,1.8)*330;
    out.push(`<line x1="0" y1="${N1(yy)}" x2="512" y2="${N1(yy)}" stroke="${c.ink}" stroke-width="0.6" opacity="0.12"/>`);}
  const lit=mix(c.bg,d.light,0.5);
  const wx=110+(hashStr('wx'+c.seed)%160);
  const skew=clamp(d.shadowDir*(1.1+d.shadowLen*0.9),-3.4,3.4);
  out.push(`<path d="M${wx} ${hz+16}L${wx+120} ${hz+16}L${N1(wx+120+skew*150)} 512L${N1(wx+skew*150-40)} 512Z" fill="${lit}" opacity="${(0.16+0.36*d.height).toFixed(2)}"/>`);
  out.push(`<rect x="${wx}" y="${hz-96}" width="120" height="112" fill="${mix(c.bg,d.sky,0.85)}" stroke="${c.ink}" stroke-width="2"/>`);
  out.push(`<line x1="${wx+60}" y1="${hz-96}" x2="${wx+60}" y2="${hz+16}" stroke="${c.ink}" stroke-width="2"/>`);
  out.push(`<line x1="${wx}" y1="${hz-40}" x2="${wx+120}" y2="${hz-40}" stroke="${c.ink}" stroke-width="2"/>`);
  const n=clamp(p.objects||5,1,9);
  for(let i=0;i<n;i++){
    const bx=48+r()*400,by=hz+70+r()*300,hh=26+r()*70,wd=10+r()*26;
    const sl=hh*d.shadowLen*(d.isNight?0.5:1.1);
    out.push(`<path d="M${N1(bx)} ${N1(by)}L${N1(bx+wd)} ${N1(by)}L${N1(bx+wd+skew*sl)} ${N1(by+sl*0.32)}L${N1(bx+skew*sl)} ${N1(by+sl*0.32)}Z" fill="${c.ink}" opacity="${(0.16+0.3*(1-d.height)).toFixed(2)}"/>`);
    const col=(i===c.token%n)?c.accent:mix(c.ink,d.warm,0.2);
    out.push(`<rect x="${N1(bx)}" y="${N1(by-hh)}" width="${N1(wd)}" height="${N1(hh)}" fill="${col}"/>`);
    out.push(`<rect x="${N1(bx)}" y="${N1(by-hh)}" width="${N1(wd*0.35)}" height="${N1(hh)}" fill="${d.light}" opacity="${(0.1+0.3*d.height).toFixed(2)}"/>`);
  }
  if(p.dust!==false)for(let i=0;i<70;i++)out.push(`<circle cx="${N1(r()*512)}" cy="${N1(hz-90+r()*260)}" r="${(0.5+r()*1.5).toFixed(2)}" fill="${d.light}" opacity="${(0.06+r()*0.28).toFixed(2)}"/>`);
  out.push(txt(28,44,pad2(h)+':00  ·  SHADOW '+(d.shadowLen).toFixed(2)+'x',{f:mix(c.bg,d.light,0.7),s:11,ls:3,op:0.85}));
  out.push(plate(c,mix(c.bg,d.light,0.75)));return wrap(out.join(''),c.bg);}},

{id:'screenlight_room',name:'Lit Only By A Screen',fam:'LIGHT',tier:1,
 note:'three in the morning, one rectangle of light and everything it reaches',
 params:[{k:'reach',l:'Reach',t:'range',min:80,max:260,d:170},
         {k:'tint',l:'Screen tint',t:'select',o:['cold','warm','ink'],d:'cold'},
         {k:'clutter',l:'Clutter',t:'toggle',d:true}],
 // varies: the room clutter and the screen text lines are seeded by token
 render(p,c){
  const h=hourOf(c),d=daylight(h),r=R(c,'scr'),out=[];
  const dark=mix(c.bg,'#000000',d.isNight?0.86:0.6);
  out.push(`<rect width="512" height="512" fill="${dark}"/>`);
  const sc=p.tint==='warm'?mix(c.accent,'#ffffff',0.5):p.tint==='ink'?mix(c.ink,'#ffffff',0.6):mix('#9fd8ff',c.accent,0.28);
  const sx=176,sy=222,sw=160,shh=104;
  const gid=uid(c,'scg');
  out.push(`<defs>${radGrad(gid,[[0,sc,0.75],[0.5,sc,0.22],[1,sc,0]],0.5,0.5,0.5)}</defs>`);
  const reach=clamp(p.reach||170,60,300);
  out.push(`<circle cx="${sx+sw/2}" cy="${sy+shh/2}" r="${reach*1.7}" fill="url(#${gid})"/>`);
  out.push(`<path d="M${sx} ${sy+shh}L${sx+sw} ${sy+shh}L${sx+sw+120} 470L${sx-120} 470Z" fill="${sc}" opacity="0.12"/>`);
  if(p.clutter!==false)for(let i=0;i<16;i++){
    const bx=40+r()*420,by=350+r()*110,wd=16+r()*54,hh=6+r()*30;
    const dist=Math.abs(bx+wd/2-(sx+sw/2))/300;
    const l=clamp(0.5-dist*0.5,0.04,0.5);
    out.push(`<rect x="${N1(bx)}" y="${N1(by-hh)}" width="${N1(wd)}" height="${N1(hh)}" rx="2" fill="${mix(dark,sc,l)}"/>`);
  }
  out.push(`<rect x="${sx-8}" y="${sy-8}" width="${sw+16}" height="${shh+16}" rx="10" fill="${mix(dark,c.ink,0.5)}"/>`);
  out.push(`<rect x="${sx}" y="${sy}" width="${sw}" height="${shh}" rx="3" fill="${sc}"/>`);
  for(let i=0;i<7;i++){const w=30+r()*(sw-46);
    out.push(`<rect x="${sx+10}" y="${N1(sy+14+i*12)}" width="${N1(w)}" height="4" rx="2" fill="${dark}" opacity="${(0.25+r()*0.4).toFixed(2)}"/>`);}
  out.push(txt(sx+sw-10,sy+shh-8,hhmm(c),{f:dark,s:12,an:'end',w:700,op:0.75}));
  for(let i=0;i<60;i++){const x=r()*512,y=r()*512,dist=Math.hypot(x-(sx+sw/2),y-(sy+shh/2))/reach;
    out.push(`<circle cx="${N1(x)}" cy="${N1(y)}" r="${(0.5+r()*1.4).toFixed(2)}" fill="${sc}" opacity="${clamp(0.3-dist*0.2,0.02,0.3).toFixed(2)}"/>`);}
  out.push(txt(28,52,'THE ONLY LIGHT IN THE ROOM',{f:sc,s:10,ls:4,op:0.55}));
  out.push(plate(c,mix(sc,c.bg,0.25)));return wrap(out.join(''),c.bg);}},

{id:'window_gobo',name:'Window On The Wall',fam:'LIGHT',tier:1,
 note:'the shape a window makes on a wall, skewed by the hour',
 params:[{k:'panes',l:'Panes',t:'select',o:['2x2','3x2','1x1','georgian'],d:'2x2'},
         {k:'soft',l:'Softness',t:'range',min:0,max:14,d:6},
         {k:'rail',l:'Picture rail',t:'toggle',d:true}],
 // varies: wall texture and skew seed by token, the light patch angle by hour
 render(p,c){
  const h=hourOf(c),d=daylight(h),r=R(c,'gob'),out=[];
  const wall=mix(c.bg,d.far,0.28);
  out.push(`<rect width="512" height="512" fill="${wall}"/>`);
  for(let i=0;i<170;i++)out.push(`<circle cx="${N1(r()*512)}" cy="${N1(r()*512)}" r="${(0.4+r()*1.6).toFixed(2)}" fill="${c.ink}" opacity="${(0.02+r()*0.05).toFixed(3)}"/>`);
  const sk=clamp(d.shadowDir*(0.4+d.shadowLen*0.5),-1.6,1.6);
  const bx=140+(hashStr('bx'+c.seed+c.token)%110),by=150+(hashStr('by'+c.seed)%70);
  const w=190,hh=170;
  const fid=uid(c,'gbf'),sof=clamp(p.soft==null?6:p.soft,0,14);
  out.push(`<defs><filter id="${fid}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${Math.max(0.3,sof)}"/></filter></defs>`);
  const cols=p.panes==='3x2'?3:p.panes==='1x1'?1:p.panes==='georgian'?3:2;
  const rows=p.panes==='1x1'?1:p.panes==='georgian'?4:2;
  const lit=mix(wall,d.light,clamp(0.25+0.55*d.height,0.12,0.85));
  const P=(px,py)=>[bx+px+sk*py*0.6,by+py];
  const quad=(x0,y0,x1,y1)=>{const a=P(x0,y0),b=P(x1,y0),c2=P(x1,y1),e=P(x0,y1);
    return `${N1(a[0])},${N1(a[1])} ${N1(b[0])},${N1(b[1])} ${N1(c2[0])},${N1(c2[1])} ${N1(e[0])},${N1(e[1])}`;};
  out.push(`<g filter="url(#${fid})">`);
  const gw=w/cols,gh=hh/rows;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)
    out.push(`<polygon points="${quad(i*gw+5,j*gh+5,(i+1)*gw-5,(j+1)*gh-5)}" fill="${lit}"/>`);
  out.push('</g>');
  out.push(`<g opacity="0.28" filter="url(#${fid})"><polygon points="${quad(-14,-14,w+14,hh+14)}" fill="${d.warm}"/></g>`);
  if(d.isNight){
    out.push(`<g opacity="0.5"><polygon points="${quad(0,0,w,hh)}" fill="${mix(wall,d.light,0.16)}"/></g>`);
    out.push(txt(28,52,'NO SUN AT THIS HOUR, ONLY STREET LIGHT',{f:c.ink,s:10,ls:3,op:0.5}));
  } else out.push(txt(28,52,'SUN HEIGHT '+(d.height*100).toFixed(0)+'%  ·  '+d.key,{f:c.ink,s:10,ls:3,op:0.5}));
  if(p.rail!==false){
    out.push(`<rect x="0" y="96" width="512" height="7" fill="${shade(wall,-0.18)}"/>`);
    out.push(`<rect x="0" y="103" width="512" height="3" fill="${c.ink}" opacity="0.18"/>`);
    out.push(`<rect x="0" y="424" width="512" height="14" fill="${shade(wall,-0.24)}"/>`);
  }
  out.push(`<circle cx="${N1(bx+w*0.5)}" cy="${N1(by+hh+40)}" r="4" fill="${c.accent}"/>`);
  out.push(chip(c,480,52,c.accent,'end'));
  out.push(plate(c,c.ink));return wrap(out.join(''),c.bg);}},

{id:'eclipse_corona',name:'Eclipse',fam:'LIGHT',tier:1,
 note:'the corona carries one ray for every token in the edition',
 params:[{k:'phase',l:'Phase',t:'select',o:['totality','partial','diamond'],d:'totality'},
         {k:'rays',l:'Ray length',t:'range',min:20,max:120,d:64},
         {k:'stars',l:'Stars',t:'toggle',d:true}],
 // varies: ray count is the token number, ray jitter and star field are seeded
 render(p,c){
  const h=hourOf(c),g=geoOf(c),r=R(c,'ecl'),out=[];
  const cx=256,cy=228,R0=88;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,'#05070f',0.82)}"/>`);
  if(p.stars!==false)out.push(starfield(R(c,'ecs'),256,240,300,g.lat,h,140,mix(c.bg,'#ffffff',0.7)));
  const gid=uid(c,'ecg');
  out.push(`<defs>${radGrad(gid,[[0,'#ffffff',0],[0.62,c.accent,0.34],[0.78,c.accent,0.16],[1,c.accent,0]],0.5,0.5,0.5)}</defs>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="240" fill="url(#${gid})"/>`);
  const n=clamp(c.token,8,180),len=clamp(p.rays||64,16,130);
  for(let i=0;i<n;i++){
    const a=(i/n)*Math.PI*2+r()*0.05;
    const l=len*(0.35+r()*0.95);
    const x1=cx+Math.cos(a)*(R0+3),y1=cy+Math.sin(a)*(R0+3);
    const x2=cx+Math.cos(a)*(R0+3+l),y2=cy+Math.sin(a)*(R0+3+l);
    out.push(`<line x1="${N1(x1)}" y1="${N1(y1)}" x2="${N1(x2)}" y2="${N1(y2)}" stroke="${i%9===0?c.accent:mix('#ffffff',c.accent,0.4)}" stroke-width="${(0.5+r()*1.5).toFixed(2)}" opacity="${(0.15+r()*0.55).toFixed(2)}"/>`);
  }
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0+2}" fill="none" stroke="${mix('#ffffff',c.accent,0.5)}" stroke-width="3" opacity="0.8"/>`);
  if(p.phase==='partial'){
    const mid=uid(c,'ecm'),off=44+(hashStr('of'+c.seed+c.token)%40);
    out.push(`<defs><mask id="${mid}"><circle cx="${cx}" cy="${cy}" r="${R0}" fill="#fff"/><circle cx="${cx-off}" cy="${cy-off*0.5}" r="${R0}" fill="#000"/></mask></defs>`);
    out.push(`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="${mix('#ffffff',c.accent,0.25)}" mask="url(#${mid})"/>`);
  } else {
    out.push(`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="#05070f"/>`);
    if(p.phase==='diamond'){const a=(c.token%360)*Math.PI/180;
      out.push(`<circle cx="${N1(cx+Math.cos(a)*R0)}" cy="${N1(cy+Math.sin(a)*R0)}" r="11" fill="#ffffff"/>`);
      out.push(`<circle cx="${N1(cx+Math.cos(a)*R0)}" cy="${N1(cy+Math.sin(a)*R0)}" r="26" fill="#ffffff" opacity="0.28"/>`);}
  }
  out.push(txt(256,404,n+' RAYS, ONE FOR EACH OF US',{f:mix('#ffffff',c.accent,0.35),s:11,ls:4,an:'middle',op:0.8}));
  out.push(txt(256,428,hhmm(c)+' UTC  ·  '+coordLabel(g),{f:mix('#ffffff',c.accent,0.5),s:9,ls:2,an:'middle',op:0.6}));
  out.push(plate(c,mix('#ffffff',c.bg,0.25)));return wrap(out.join(''),'');}},

{id:'light_meter',name:'Light Meter',fam:'LIGHT',tier:1,
 note:'a needle resting on the exposure the hour actually gave',
 params:[{k:'scale',l:'Scale',t:'select',o:['EV','lux','both'],d:'EV'},
         {k:'body',l:'Body',t:'select',o:['chrome','black','ink'],d:'chrome'},
         {k:'plate',l:'Serial plate',t:'toggle',d:true}],
 // varies: serial number and case wear come from the token, the needle from the hour
 render(p,c){
  const h=hourOf(c),d=daylight(h),r=R(c,'lm'),out=[];
  const ev=(-2+d.height*17);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.far,0.22)}"/>`);
  const body=p.body==='black'?shade(c.ink,-0.5):p.body==='ink'?c.ink:mix(c.ink,'#ffffff',0.62);
  out.push(`<rect x="76" y="96" width="360" height="330" rx="22" fill="${body}"/>`);
  out.push(`<rect x="76" y="96" width="360" height="330" rx="22" fill="none" stroke="${shade(body,-0.35)}" stroke-width="2"/>`);
  out.push(`<rect x="88" y="108" width="336" height="70" rx="8" fill="${shade(body,-0.28)}"/>`);
  const cx=256,cy=310,R0=132;
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="${mix(c.bg,'#ffffff',0.55)}" stroke="${shade(body,-0.4)}" stroke-width="3"/>`);
  const a0=200,a1=340;
  for(let i=0;i<=28;i++){
    const a=(a0+(a1-a0)*i/28)*Math.PI/180,major=i%4===0;
    const r1=R0-8,r2=R0-(major?26:16);
    out.push(`<line x1="${N1(cx+Math.cos(a)*r1)}" y1="${N1(cy+Math.sin(a)*r1)}" x2="${N1(cx+Math.cos(a)*r2)}" y2="${N1(cy+Math.sin(a)*r2)}" stroke="${c.ink}" stroke-width="${major?2:0.8}" opacity="${major?0.9:0.5}"/>`);
    if(major)out.push(txt(N1(cx+Math.cos(a)*(R0-42)),N1(cy+Math.sin(a)*(R0-42))+4,String(-2+i*0.75|0),{f:c.ink,s:10,an:'middle',op:0.7}));
  }
  const t=clamp((ev+2)/19,0,1),na=(a0+(a1-a0)*t)*Math.PI/180;
  out.push(`<line x1="${cx}" y1="${cy}" x2="${N1(cx+Math.cos(na)*(R0-14))}" y2="${N1(cy+Math.sin(na)*(R0-14))}" stroke="${c.accent}" stroke-width="3" stroke-linecap="round"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="9" fill="${c.ink}"/>`);
  out.push(`<path d="M${cx-40} ${cy+30}A40 40 0 0 1 ${cx+40} ${cy+30}" fill="none" stroke="${c.accent}" stroke-width="1" opacity="0.35"/>`);
  const lab=p.scale==='lux'?(Math.round(Math.pow(2,ev)*2.5)+' LUX'):p.scale==='both'?('EV '+ev.toFixed(1)+'  ·  '+Math.round(Math.pow(2,ev)*2.5)+' LUX'):('EV '+ev.toFixed(1));
  out.push(txt(256,152,lab,{f:mix('#ffffff',c.accent,0.4),s:22,ls:2,an:'middle',w:700}));
  out.push(txt(256,172,d.key+'  ·  '+hhmm(c)+' UTC',{f:'#ffffff',s:10,ls:3,an:'middle',op:0.6}));
  if(p.plate!==false){
    out.push(`<rect x="96" y="392" width="150" height="22" rx="3" fill="${shade(body,-0.3)}"/>`);
    out.push(txt(104,408,'SER '+pad3(c.token)+'-'+pad2(hashStr('s'+c.seed)%100),{f:'#ffffff',s:10,ls:1,op:0.8}));}
  for(let i=0;i<40;i++)out.push(`<circle cx="${N1(76+r()*360)}" cy="${N1(96+r()*330)}" r="${(0.5+r()*1.4).toFixed(2)}" fill="#ffffff" opacity="${(0.02+r()*0.07).toFixed(2)}"/>`);
  out.push(plate(c,c.ink,470));return wrap(out.join(''),c.bg);}},

{id:'candle_hours',name:'Candle Hours',fam:'LIGHT',tier:1,
 note:'a marked candle burnt down to the hour it was kept',
 params:[{k:'marks',l:'Hour marks',t:'range',min:6,max:24,d:12},
         {k:'melt',l:'Wax run',t:'range',min:0,max:10,d:5},
         {k:'halo',l:'Halo',t:'toggle',d:true}],
 // varies: the wax runs are seeded by token, the burn line by the hour
 render(p,c){
  const h=hourOf(c),m=minOf(c),d=daylight(h),r=R(c,'cnd'),out=[];
  const dark=mix(c.bg,'#000000',0.62);
  out.push(`<rect width="512" height="512" fill="${dark}"/>`);
  const cx=256,top=120,bot=420,w=68;
  const t=clamp((h+m/60)/24,0,1);
  const burn=top+(bot-top)*t;
  const gid=uid(c,'cdg');
  out.push(`<defs>${radGrad(gid,[[0,d.warm,0.85],[0.4,d.warm,0.3],[1,d.warm,0]],0.5,0.5,0.5)}</defs>`);
  if(p.halo!==false)out.push(`<circle cx="${cx}" cy="${N1(burn-24)}" r="200" fill="url(#${gid})"/>`);
  out.push(`<rect x="${cx-w/2}" y="${N1(burn)}" width="${w}" height="${N1(bot-burn)}" rx="4" fill="${mix('#f5ead2',c.bg,0.25)}"/>`);
  out.push(`<rect x="${cx-w/2}" y="${N1(burn)}" width="${N1(w*0.3)}" height="${N1(bot-burn)}" fill="${d.warm}" opacity="0.3"/>`);
  out.push(`<ellipse cx="${cx}" cy="${N1(burn)}" rx="${w/2}" ry="8" fill="${mix('#f5ead2',d.warm,0.45)}"/>`);
  const nm2=clamp(p.marks||12,4,24);
  for(let i=1;i<nm2;i++){const yy=top+(bot-top)*i/nm2;
    if(yy<burn)continue;
    out.push(`<line x1="${cx-w/2}" y1="${N1(yy)}" x2="${cx+w/2}" y2="${N1(yy)}" stroke="${c.ink}" stroke-width="1" opacity="0.35"/>`);
    out.push(txt(cx+w/2+10,N1(yy)+3,pad2(Math.round(24*i/nm2)),{f:mix(c.bg,d.warm,0.6),s:9,op:0.6}));}
  const mel=clamp(p.melt==null?5:p.melt,0,10);
  for(let i=0;i<mel;i++){const px=cx-w/2+6+r()*(w-12),len=12+r()*70;
    out.push(`<path d="M${N1(px)} ${N1(burn+2)}q${N1((r()-0.5)*8)} ${N1(len*0.6)} 0 ${N1(len)}" fill="none" stroke="${mix('#f5ead2',c.bg,0.1)}" stroke-width="${(3+r()*5).toFixed(1)}" stroke-linecap="round" opacity="0.85"/>`);}
  out.push(`<line x1="${cx}" y1="${N1(burn-16)}" x2="${cx}" y2="${N1(burn-2)}" stroke="${c.ink}" stroke-width="2"/>`);
  out.push(`<path d="M${cx} ${N1(burn-58)}q16 26 0 42q-16 -16 0 -42Z" fill="${d.warm}" opacity="0.9"/>`);
  out.push(`<path d="M${cx} ${N1(burn-42)}q8 16 0 26q-8 -10 0 -26Z" fill="${c.accent}"/>`);
  out.push(`<ellipse cx="${cx}" cy="${bot}" rx="${w*0.85}" ry="12" fill="${c.ink}" opacity="0.4"/>`);
  out.push(txt(28,52,'BURNT TO '+hhmm(c),{f:mix(c.bg,d.warm,0.75),s:12,ls:3,w:700}));
  out.push(plate(c,mix(c.bg,d.warm,0.6)));return wrap(out.join(''),c.bg);}},

{id:'lamp_cone',name:'Under The Lamp',fam:'LIGHT',tier:1,
 note:'one streetlamp and everything that fell through its cone',
 params:[{k:'motes',l:'Motes',t:'range',min:0,max:240,d:120},
         {k:'wet',l:'Wet road',t:'toggle',d:true},
         {k:'head',l:'Lamp head',t:'select',o:['bell','globe','bar'],d:'bell'}],
 // varies: mote positions and lamp placement seeded by token, cone colour by hour
 render(p,c){
  const h=hourOf(c),d=daylight(h),r=R(c,'lmp'),out=[];
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.sky,d.isNight?0.9:0.55)}"/>`);
  const gy=400;
  out.push(`<rect x="0" y="${gy}" width="512" height="${512-gy}" fill="${mix(c.bg,c.ink,0.68)}"/>`);
  const lx=150+(hashStr('lx'+c.seed+c.token)%210),ly=118;
  const gid=uid(c,'lcg');
  out.push(`<defs>${linGrad(gid,[[0,d.warm,0.62],[1,d.warm,0]],0,0,0,1)}</defs>`);
  out.push(`<path d="M${lx-22} ${ly+16}L${lx+22} ${ly+16}L${lx+130} ${gy}L${lx-130} ${gy}Z" fill="url(#${gid})"/>`);
  out.push(`<ellipse cx="${lx}" cy="${gy}" rx="128" ry="22" fill="${d.warm}" opacity="0.28"/>`);
  out.push(`<rect x="${lx-4}" y="${ly}" width="8" height="${gy-ly}" fill="${shade(c.ink,-0.3)}"/>`);
  if(p.head==='globe')out.push(`<circle cx="${lx}" cy="${ly}" r="20" fill="${d.warm}"/>`);
  else if(p.head==='bar')out.push(`<rect x="${lx-34}" y="${ly-8}" width="68" height="16" rx="6" fill="${d.warm}"/>`);
  else out.push(`<path d="M${lx-30} ${ly+14}L${lx-10} ${ly-16}L${lx+10} ${ly-16}L${lx+30} ${ly+14}Z" fill="${shade(c.ink,-0.2)}"/><ellipse cx="${lx}" cy="${ly+14}" rx="30" ry="7" fill="${d.warm}"/>`);
  out.push(`<circle cx="${lx}" cy="${ly+6}" r="42" fill="${d.warm}" opacity="0.2"/>`);
  const mo=clamp(p.motes==null?120:p.motes,0,240);
  for(let i=0;i<mo;i++){
    const yy=ly+20+r()*(gy-ly-24),spread=22+(yy-ly)/(gy-ly)*108;
    const x=lx+(r()-0.5)*2*spread;
    out.push(`<circle cx="${N1(x)}" cy="${N1(yy)}" r="${(0.5+r()*1.7).toFixed(2)}" fill="${i%13===0?c.accent:d.light}" opacity="${(0.12+r()*0.6).toFixed(2)}"/>`);}
  if(p.wet!==false){
    for(let i=0;i<26;i++){const x=lx+(r()-0.5)*280,yy=gy+6+r()*90;
      out.push(`<rect x="${N1(x)}" y="${N1(yy)}" width="${N1(3+r()*30)}" height="1.8" fill="${d.warm}" opacity="${(0.1+r()*0.4).toFixed(2)}"/>`);}
    out.push(`<rect x="${lx-9}" y="${gy}" width="18" height="${512-gy}" fill="${d.warm}" opacity="0.16"/>`);}
  out.push(txt(28,52,d.isNight?'AFTER DARK':'THE LAMP WAS ON ANYWAY',{f:mix(c.bg,d.light,0.7),s:10,ls:4,op:0.7}));
  out.push(chip(c,480,52,c.accent,'end'));
  out.push(plate(c,mix(c.bg,d.light,0.8)));return wrap(out.join(''),c.bg);}},

{id:'prism_split',name:'Prism',fam:'LIGHT',tier:1,
 note:'one hour of white light taken apart into its bands',
 params:[{k:'bands',l:'Bands',t:'range',min:5,max:24,d:9},
         {k:'spread',l:'Spread',t:'range',min:10,max:80,d:44},
         {k:'glass',l:'Glass edges',t:'toggle',d:true}],
 // varies: entry angle from the hour, band jitter and prism tilt from the token
 render(p,c){
  const h=hourOf(c),d=daylight(h),r=R(c,'prm'),out=[];
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,'#000000',0.55)}"/>`);
  const cx=250,cy=250,s=112,tilt=(hashStr('tl'+c.seed+c.token)%40)-20;
  const ang=(h/24)*40-20;
  const ex=cx-s*0.9,ey=cy+Math.tan(ang*Math.PI/180)*40;
  out.push(`<line x1="-10" y1="${N1(ey-((cx-s*0.9)+10)*Math.tan(ang*Math.PI/180)*0)}" x2="${N1(ex)}" y2="${N1(ey)}" stroke="${mix('#ffffff',d.light,0.5)}" stroke-width="3.5" opacity="0.9"/>`);
  out.push(`<line x1="-10" y1="${N1(ey)}" x2="${N1(ex)}" y2="${N1(ey)}" stroke="${mix('#ffffff',d.light,0.5)}" stroke-width="9" opacity="0.15"/>`);
  const n=clamp(p.bands||9,3,24),sp=clamp(p.spread||44,6,90);
  for(let i=0;i<n;i++){
    const t=n===1?0.5:i/(n-1);
    const col=mix(mix(c.accent,c.ink,t),d.light,0.25*(1-t));
    const oy=(t-0.5)*sp*2+(r()-0.5)*3;
    out.push(`<path d="M${N1(cx+s*0.2)} ${N1(cy+10)}L522 ${N1(cy+10+oy*2.4)}L522 ${N1(cy+10+oy*2.4+9)}L${N1(cx+s*0.2)} ${N1(cy+14)}Z" fill="${col}" opacity="${(0.35+0.5*(1-Math.abs(t-0.5)*1.6)).toFixed(2)}"/>`);
  }
  out.push(`<g transform="rotate(${tilt} ${cx} ${cy})">`);
  out.push(`<path d="M${cx} ${cy-s}L${cx+s*0.87} ${cy+s*0.5}L${cx-s*0.87} ${cy+s*0.5}Z" fill="${mix(c.bg,'#ffffff',0.16)}" opacity="0.55"/>`);
  if(p.glass!==false){
    out.push(`<path d="M${cx} ${cy-s}L${cx+s*0.87} ${cy+s*0.5}L${cx-s*0.87} ${cy+s*0.5}Z" fill="none" stroke="${mix('#ffffff',c.accent,0.4)}" stroke-width="2"/>`);
    out.push(`<path d="M${cx-s*0.2} ${cy-s*0.5}L${cx-s*0.62} ${cy+s*0.4}" stroke="#ffffff" stroke-width="2" opacity="0.3"/>`);}
  out.push('</g>');
  for(let i=0;i<50;i++)out.push(`<circle cx="${N1(r()*512)}" cy="${N1(r()*512)}" r="${(0.4+r()*1.2).toFixed(2)}" fill="${d.light}" opacity="${(0.03+r()*0.14).toFixed(2)}"/>`);
  out.push(txt(28,52,'WHITE LIGHT AT '+hhmm(c)+', TAKEN APART',{f:mix('#ffffff',c.accent,0.3),s:10,ls:3,op:0.7}));
  out.push(plate(c,mix('#ffffff',c.bg,0.3)));return wrap(out.join(''),c.bg);}},

{id:'golden_grade',name:'Grade Strip',fam:'LIGHT',tier:2,
 note:'a colourist strip of the day with the kept hour pulled out',
 params:[{k:'steps',l:'Steps',t:'range',min:8,max:24,d:12},
         {k:'shape',l:'Patch',t:'select',o:['strip','stack','wedge'],d:'strip'},
         {k:'ref',l:'Reference image',t:'toggle',d:true}],
 // varies: the pulled step is the kept hour, the reference field is seeded per token
 render(p,c){
  const h=hourOf(c),d=daylight(h),L=lumFn(c),out=[];
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.08)}"/>`);
  const n=clamp(p.steps||12,4,24);
  const bx=40,by=300,bw=432,bh=110;
  if(p.ref!==false){
    const cell=14;
    for(let y=110;y<288;y+=cell)for(let x=bx;x<bx+bw;x+=cell){
      const v=L((x-bx)/bw,(y-110)/178);
      out.push(`<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${mix(mix(c.ink,c.bg,v),d.warm,0.22*v)}"/>`);}
    if(c.photo)out.push(photoImage(c,bx,110,bw,178,' opacity="0.9"'));
    out.push(`<rect x="${bx}" y="110" width="${bw}" height="178" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.5"/>`);
  }
  const sw=bw/n;
  for(let i=0;i<n;i++){
    const hr=Math.round(i*24/n)%24,dk=daylight(hr),lit=(Math.floor(h*n/24)===i);
    const col=mix(c.bg,dk.sky,0.85);
    let x=bx+i*sw,y=by,w=sw-2,hh=bh;
    if(p.shape==='stack'){y=by-(lit?12:0);hh=bh+(lit?24:0);}
    if(p.shape==='wedge'){hh=bh*(0.4+0.6*dk.height)+18;y=by+bh-hh;}
    out.push(`<rect x="${N1(x)}" y="${N1(y)}" width="${N1(w)}" height="${N1(hh)}" fill="${col}"/>`);
    if(lit){out.push(`<rect x="${N1(x-4)}" y="${N1(y-14)}" width="${N1(w+8)}" height="${N1(hh+28)}" fill="none" stroke="${c.accent}" stroke-width="2.5"/>`);
      out.push(txt(N1(x+w/2),N1(y-20),pad2(hr)+':00',{f:c.accent,s:11,an:'middle',w:700,ls:1}));}
    out.push(txt(N1(x+w/2),N1(by+bh+16),pad2(hr),{f:c.ink,s:8,an:'middle',op:0.45}));
  }
  out.push(txt(40,84,'GRADE STRIP  ·  '+d.key,{f:c.ink,s:12,ls:4,w:700}));
  out.push(txt(472,84,hhmm(c)+' UTC',{f:c.accent,s:12,ls:2,an:'end',w:700}));
  out.push(plate(c,c.ink,462));return wrap(out.join(''),c.bg);}},

{id:'lighthouse_sweep',name:'Lighthouse',fam:'LIGHT',tier:1,
 note:'a beam whose character is the token number in flashes',
 params:[{k:'beams',l:'Beams',t:'range',min:1,max:6,d:2},
         {k:'sea',l:'Sea',t:'toggle',d:true},
         {k:'reach',l:'Reach',t:'range',min:200,max:520,d:400}],
 // varies: beam count and flash character from the token, sea and sky from the hour
 render(p,c){
  const h=hourOf(c),d=daylight(h),r=R(c,'lh'),out=[];
  const gid=uid(c,'lhs');
  out.push(`<defs>${linGrad(gid,[[0,mix(c.bg,d.sky,0.9)],[1,mix(c.bg,d.far,0.55)]],0,0,0,1)}</defs>`);
  out.push(`<rect width="512" height="512" fill="url(#${gid})"/>`);
  const hz=286;
  if(p.sea!==false){
    out.push(`<rect x="0" y="${hz}" width="512" height="${512-hz}" fill="${mix(c.ink,d.far,0.4)}"/>`);
    for(let i=0;i<44;i++){const yy=hz+6+Math.pow(r(),1.4)*210;
      out.push(`<rect x="${N1(r()*512)}" y="${N1(yy)}" width="${N1(8+r()*54)}" height="1.6" fill="${d.light}" opacity="${(0.06+r()*0.4).toFixed(2)}"/>`);}}
  const tx=390,ty=hz;
  const beams=clamp(p.beams||2,1,6),reach=clamp(p.reach||400,150,540);
  for(let i=0;i<beams;i++){
    const a=(180+ (i*360/beams) + (c.token*13)%360)*Math.PI/180;
    const sp=0.13;
    const x1=tx+Math.cos(a-sp)*reach,y1=ty-118+Math.sin(a-sp)*reach*0.5;
    const x2=tx+Math.cos(a+sp)*reach,y2=ty-118+Math.sin(a+sp)*reach*0.5;
    out.push(`<path d="M${tx} ${ty-118}L${N1(x1)} ${N1(y1)}L${N1(x2)} ${N1(y2)}Z" fill="${d.warm}" opacity="${d.isNight?0.34:0.18}"/>`);
  }
  out.push(`<path d="M${tx-34} ${ty+6}L${tx-16} ${ty-108}L${tx+16} ${ty-108}L${tx+34} ${ty+6}Z" fill="${mix(c.bg,'#ffffff',0.7)}"/>`);
  for(let i=0;i<3;i++)out.push(`<path d="M${tx-30+i*3} ${ty-16-i*30}L${tx+30-i*3} ${ty-16-i*30}L${tx+27-i*3} ${ty-32-i*30}L${tx-27+i*3} ${ty-32-i*30}Z" fill="${c.accent}" opacity="0.85"/>`);
  out.push(`<rect x="${tx-20}" y="${ty-134}" width="40" height="28" rx="4" fill="${shade(c.ink,-0.3)}"/>`);
  out.push(`<circle cx="${tx}" cy="${ty-120}" r="10" fill="${d.warm}"/>`);
  out.push(`<circle cx="${tx}" cy="${ty-120}" r="26" fill="${d.warm}" opacity="0.3"/>`);
  out.push(`<path d="M0 ${hz+8}Q120 ${hz-14} 250 ${hz+4}T512 ${hz+2}L512 ${hz+20}L0 ${hz+20}Z" fill="${shade(c.ink,-0.25)}" opacity="0.5"/>`);
  const ch=(c.token%5)+1;
  out.push(txt(28,52,'FL('+ch+') '+((c.token%12)+4)+'s  ·  '+d.key,{f:mix(c.bg,d.light,0.75),s:11,ls:3,op:0.85}));
  out.push(chip(c,480,52,c.accent,'end'));
  out.push(plate(c,mix(c.bg,d.light,0.8)));return wrap(out.join(''),c.bg);}},

// ============================================================= SKY =========
{id:'sky_stack',name:'Sky Stack',fam:'SKY',tier:1,
 note:'the sky of the kept hour, banded from zenith to ground',
 params:[{k:'bands',l:'Bands',t:'range',min:6,max:40,d:18},
         {k:'sun',l:'Sun disc',t:'toggle',d:true},
         {k:'edge',l:'Band edge',t:'select',o:['hard','soft','dither'],d:'soft'}],
 // varies: dither seed and horizon profile from the token, colours from the hour
 render(p,c){
  const h=hourOf(c),d=daylight(h),r=R(c,'sks'),out=[];
  const n=clamp(p.bands||18,4,40),hz=352;
  for(let i=0;i<n;i++){
    const t=i/(n-1||1);
    const col=mix(mix(c.bg,d.sky,0.94),mix(c.bg,d.far,0.85),t);
    const y=t*hz,hgt=hz/n+1.5;
    out.push(`<rect x="0" y="${N1(y)}" width="512" height="${N1(hgt)}" fill="${col}"${p.edge==='soft'?` opacity="0.96"`:''}/>`);
    if(p.edge==='dither')for(let k=0;k<26;k++)
      out.push(`<rect x="${N1(r()*512)}" y="${N1(y+hgt-2)}" width="${N1(2+r()*10)}" height="2.4" fill="${col}" opacity="0.85"/>`);
  }
  if(p.sun!==false){
    const sx=64+((c.token*37)%384),sy=hz-40-d.height*250;
    out.push(`<circle cx="${sx}" cy="${N1(sy)}" r="70" fill="${d.warm}" opacity="0.18"/>`);
    out.push(`<circle cx="${sx}" cy="${N1(sy)}" r="${d.isNight?14:30}" fill="${d.isNight?mix(d.light,c.bg,0.2):d.light}"/>`);
    if(d.isNight)out.push(starfield(R(c,'skst'),256,150,240,geoOf(c).lat,h,90,mix(c.bg,'#ffffff',0.8)));
  }
  let dd='M0 512L0 '+hz;
  for(let x=0;x<=512;x+=16)dd+=`L${x} ${N1(hz+Math.sin(x*0.017+ (c.token%17))*7+r()*4)}`;
  out.push(`<path d="${dd}L512 512Z" fill="${mix(c.ink,d.far,0.22)}"/>`);
  for(let i=0;i<24;i++){const x=r()*512,hh=8+r()*40;
    out.push(`<rect x="${N1(x)}" y="${N1(hz-hh+6)}" width="${N1(4+r()*16)}" height="${N1(hh)}" fill="${mix(c.ink,d.far,0.1)}" opacity="0.8"/>`);}
  out.push(txt(28,44,d.key+'  ·  '+hhmm(c)+' UTC',{f:readable(mix(c.bg,d.sky,0.94),'#000000','#ffffff'),s:11,ls:4,op:0.85}));
  out.push(plate(c,mix(c.bg,'#ffffff',0.8)));return wrap(out.join(''),c.bg);}},

{id:'moon_phase',name:'Moon Of That Night',fam:'SKY',tier:1,
 note:'the phase the moon was wearing on the day it was kept',
 params:[{k:'craters',l:'Craters',t:'range',min:0,max:40,d:18},
         {k:'ring',l:'Halo ring',t:'toggle',d:true},
         {k:'label',l:'Phase name',t:'toggle',d:true}],
 // varies: crater field seeded by token, phase driven by the kept date
 render(p,c){
  const h=hourOf(c),g=geoOf(c),r=R(c,'mn'),out=[];
  const day=domOf(c),mon=monOf(c);
  const ph=((mon*30.6+day)%29.53)/29.53;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,'#060a16',0.8)}"/>`);
  out.push(starfield(R(c,'mnst'),256,240,320,g.lat,h,170,mix(c.bg,'#ffffff',0.75)));
  const cx=256,cy=232,R0=124;
  if(p.ring!==false){out.push(`<circle cx="${cx}" cy="${cy}" r="${R0+52}" fill="none" stroke="${mix('#ffffff',c.accent,0.5)}" stroke-width="14" opacity="0.07"/>`);
    out.push(`<circle cx="${cx}" cy="${cy}" r="${R0+30}" fill="none" stroke="${mix('#ffffff',c.accent,0.5)}" stroke-width="6" opacity="0.1"/>`);}
  const face=mix('#e9e6dd',c.bg,0.12);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="${face}"/>`);
  const nc=clamp(p.craters==null?18:p.craters,0,40);
  for(let i=0;i<nc;i++){const a=r()*Math.PI*2,rr=Math.sqrt(r())*(R0-16);
    const x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr,s=3+r()*20;
    out.push(`<circle cx="${N1(x)}" cy="${N1(y)}" r="${N1(s)}" fill="${shade(face,-0.14)}" opacity="0.75"/>`);
    out.push(`<circle cx="${N1(x-s*0.18)}" cy="${N1(y-s*0.18)}" r="${N1(s*0.82)}" fill="${shade(face,-0.05)}" opacity="0.6"/>`);}
  const mid=uid(c,'mnm');
  const k=Math.cos(ph*Math.PI*2);
  out.push(`<defs><mask id="${mid}"><rect width="512" height="512" fill="#000"/>`);
  if(ph<0.5){out.push(`<rect x="${cx}" y="${cy-R0-2}" width="${R0+2}" height="${R0*2+4}" fill="#fff"/>`);
    out.push(`<ellipse cx="${cx}" cy="${cy}" rx="${N1(Math.abs(k)*R0)}" ry="${R0}" fill="${k>0?'#fff':'#000'}"/>`);}
  else{out.push(`<rect x="${cx-R0-2}" y="${cy-R0-2}" width="${R0+2}" height="${R0*2+4}" fill="#fff"/>`);
    out.push(`<ellipse cx="${cx}" cy="${cy}" rx="${N1(Math.abs(k)*R0)}" ry="${R0}" fill="${k>0?'#fff':'#000'}"/>`);}
  out.push(`</mask></defs>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="#060a16" opacity="0.9" mask="url(#${mid})"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="none" stroke="${mix('#ffffff',c.accent,0.4)}" stroke-width="1" opacity="0.35"/>`);
  const names=['NEW','WAXING CRESCENT','FIRST QUARTER','WAXING GIBBOUS','FULL','WANING GIBBOUS','LAST QUARTER','WANING CRESCENT'];
  if(p.label!==false)out.push(txt(256,412,names[Math.round(ph*8)%8],{f:mix('#ffffff',c.accent,0.3),s:13,ls:5,an:'middle',w:700}));
  out.push(txt(256,434,(ph*29.53).toFixed(1)+' DAYS OLD  ·  '+hhmm(c)+' UTC',{f:'#ffffff',s:9,ls:2,an:'middle',op:0.55}));
  out.push(plate(c,mix('#ffffff',c.bg,0.25)));return wrap(out.join(''),'');}},

{id:'star_wheel',name:'Star Wheel',fam:'SKY',tier:1,
 note:'the sky turned to where it stood at that hour, from that latitude',
 params:[{k:'stars',l:'Stars',t:'range',min:120,max:520,d:300},
         {k:'grat',l:'Graticule',t:'toggle',d:true},
         {k:'lines',l:'Asterism',t:'toggle',d:true}],
 // varies: the star pattern is the token's own, the wheel angle is the kept hour
 render(p,c){
  const h=hourOf(c),g=geoOf(c),r=R(c,'sw'),out=[];
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,'#050813',0.86)}"/>`);
  const cx=256,cy=248,R0=196;
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="${mix(c.bg,'#050813',0.94)}" stroke="${c.ink}" stroke-width="2"/>`);
  const cl=uid(c,'swc');
  out.push(`<defs><clipPath id="${cl}"><circle cx="${cx}" cy="${cy}" r="${R0-2}"/></clipPath></defs>`);
  out.push(`<g clip-path="url(#${cl})">`);
  if(p.grat!==false)out.push(graticule(cx,cy,R0,clamp(g.lat,-70,70),0,20,c.accent,0.6,0.22));
  const n=clamp(p.stars||300,60,520);
  out.push(starfield(R(c,'swf'),cx,cy,R0-6,g.lat,h,n,mix('#ffffff',c.accent,0.12)));
  if(p.lines!==false){
    const ar=R(c,'swa');const pts=[];
    for(let i=0;i<7;i++){const a=ar()*Math.PI*2+(h/24)*Math.PI*2,rr=Math.sqrt(ar())*(R0*0.72);
      pts.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*0.9]);}
    let dd='';pts.forEach((q,i)=>{dd+=(i?'L':'M')+N1(q[0])+' '+N1(q[1]);});
    out.push(`<path d="${dd}" fill="none" stroke="${c.accent}" stroke-width="1.2" opacity="0.6"/>`);
    pts.forEach((q)=>out.push(`<circle cx="${N1(q[0])}" cy="${N1(q[1])}" r="3.4" fill="${c.accent}"/>`));
  }
  out.push('</g>');
  const pa=-(h/24)*Math.PI*2*(g.lat>=0?1:-1);
  const px=cx+Math.cos(pa)*R0*0.42,py=cy+Math.sin(pa)*R0*0.42*0.9;
  out.push(`<circle cx="${N1(px)}" cy="${N1(py)}" r="5" fill="${c.accent}"/>`);
  out.push(`<circle cx="${N1(px)}" cy="${N1(py)}" r="14" fill="none" stroke="${c.accent}" stroke-width="1" opacity="0.5"/>`);
  for(let k=0;k<24;k++){const a=(k/24)*Math.PI*2-Math.PI/2;
    const r1=R0,r2=R0-(k%6===0?16:8);
    out.push(`<line x1="${N1(cx+Math.cos(a)*r1)}" y1="${N1(cy+Math.sin(a)*r1)}" x2="${N1(cx+Math.cos(a)*r2)}" y2="${N1(cy+Math.sin(a)*r2)}" stroke="${c.ink}" stroke-width="${k%6===0?2:0.8}" opacity="0.6"/>`);
    if(k%6===0)out.push(txt(N1(cx+Math.cos(a)*(R0+16)),N1(cy+Math.sin(a)*(R0+16))+4,pad2(k),{f:c.ink,s:9,an:'middle',op:0.6}));}
  const ha=(h/24)*Math.PI*2-Math.PI/2;
  out.push(`<line x1="${cx}" y1="${cy}" x2="${N1(cx+Math.cos(ha)*(R0+6))}" y2="${N1(cy+Math.sin(ha)*(R0+6))}" stroke="${c.accent}" stroke-width="2"/>`);
  out.push(txt(28,44,coordLabel(g)+(g.real?'':'  APPROX'),{f:mix('#ffffff',c.bg,0.3),s:9,ls:2,op:0.7}));
  out.push(txt(484,44,hhmm(c)+' UTC',{f:c.accent,s:11,ls:2,an:'end',w:700}));
  out.push(plate(c,mix('#ffffff',c.bg,0.25)));return wrap(out.join(''),c.bg);}},

{id:'sun_arc',name:'Arc Of The Day',fam:'SKY',tier:1,
 note:'the sun path for that latitude with a bead where the memory sits',
 params:[{k:'beads',l:'Beads',t:'range',min:8,max:48,d:24},
         {k:'ridge',l:'Ridge line',t:'toggle',d:true},
         {k:'shade',l:'Night wash',t:'toggle',d:true}],
 // varies: the ridge profile is seeded by token, the arc height by latitude
 render(p,c){
  const h=hourOf(c),m=minOf(c),d=daylight(h),g=geoOf(c),r=R(c,'arc'),out=[];
  const gid=uid(c,'arg');
  out.push(`<defs>${linGrad(gid,[[0,mix(c.bg,d.sky,0.92)],[1,mix(c.bg,d.far,0.7)]],0,0,0,1)}</defs>`);
  out.push(`<rect width="512" height="512" fill="url(#${gid})"/>`);
  const hz=360,peak=hz-(150-Math.abs(g.lat)*0.9);
  const yAt=(hr)=>hz-Math.max(0,Math.sin(((hr-6)/12)*Math.PI))*(hz-peak);
  const xAt=(hr)=>32+((hr)/24)*448;
  let dd='';
  for(let i=0;i<=96;i++){const hr=i/4;dd+=(i?'L':'M')+N1(xAt(hr))+' '+N1(yAt(hr));}
  out.push(`<path d="${dd}" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.4" stroke-dasharray="3 5"/>`);
  const nb=clamp(p.beads||24,4,48);
  for(let i=0;i<=nb;i++){const hr=i*24/nb,dk=daylight(hr);
    out.push(`<circle cx="${N1(xAt(hr))}" cy="${N1(yAt(hr))}" r="${dk.height>0?4:2.4}" fill="${mix(c.bg,dk.warm,0.85)}" opacity="${(0.3+0.6*dk.height).toFixed(2)}"/>`);}
  if(p.shade!==false){
    out.push(`<rect x="0" y="0" width="${N1(xAt(6))}" height="${hz}" fill="#000010" opacity="0.22"/>`);
    out.push(`<rect x="${N1(xAt(20))}" y="0" width="${N1(512-xAt(20))}" height="${hz}" fill="#000010" opacity="0.22"/>`);}
  const hx=xAt(h+m/60),hy=yAt(h+m/60);
  out.push(`<circle cx="${N1(hx)}" cy="${N1(hy)}" r="34" fill="${d.warm}" opacity="0.28"/>`);
  out.push(`<circle cx="${N1(hx)}" cy="${N1(hy)}" r="13" fill="${d.isNight?mix(c.bg,'#ffffff',0.6):d.light}" stroke="${c.accent}" stroke-width="2.5"/>`);
  out.push(`<line x1="${N1(hx)}" y1="${N1(hy)}" x2="${N1(hx)}" y2="${hz}" stroke="${c.accent}" stroke-width="1" stroke-dasharray="2 4" opacity="0.7"/>`);
  if(p.ridge!==false){
    let rg='M0 512L0 '+hz;
    for(let x=0;x<=512;x+=24)rg+=`L${x} ${N1(hz-6-r()*46)}`;
    out.push(`<path d="${rg}L512 512Z" fill="${mix(c.ink,d.far,0.24)}"/>`);}
  else out.push(`<rect x="0" y="${hz}" width="512" height="${512-hz}" fill="${mix(c.ink,d.far,0.24)}"/>`);
  for(let hr=0;hr<=24;hr+=6)out.push(txt(N1(xAt(hr)),hz+22,pad2(hr%24),{f:mix(c.bg,'#ffffff',0.6),s:9,an:'middle',op:0.7}));
  out.push(txt(28,44,'LAT '+g.lat.toFixed(2)+'  ·  ARC '+(d.height*100).toFixed(0)+'% UP',{f:readable(mix(c.bg,d.sky,0.92),'#000000','#ffffff'),s:10,ls:3,op:0.8}));
  out.push(chip(c,484,44,c.accent,'end'));
  out.push(plate(c,mix(c.bg,'#ffffff',0.82)));return wrap(out.join(''),c.bg);}},

{id:'cloud_deck',name:'Cloud Deck',fam:'SKY',tier:1,
 note:'three layers of cloud lit from the side the sun was on',
 params:[{k:'layers',l:'Layers',t:'range',min:1,max:5,d:3},
         {k:'puff',l:'Puffiness',t:'range',min:4,max:20,d:11},
         {k:'birds',l:'Birds',t:'toggle',d:true}],
 // varies: every cloud shape is seeded by token, the lit edge by the sun direction
 render(p,c){
  const h=hourOf(c),d=daylight(h),r=R(c,'cld'),out=[];
  const gid=uid(c,'cdg2');
  out.push(`<defs>${linGrad(gid,[[0,mix(c.bg,d.sky,0.95)],[1,mix(c.bg,d.far,0.8)]],0,0,0,1)}</defs>`);
  out.push(`<rect width="512" height="512" fill="url(#${gid})"/>`);
  const lit=d.shadowDir*-1;
  const nl=clamp(p.layers||3,1,5),pf=clamp(p.puff||11,3,20);
  for(let L=0;L<nl;L++){
    const y=110+L*(250/nl),sc=0.6+L*0.34,op=0.4+L*0.18;
    const nc=2+((c.token+L)%3);
    for(let k=0;k<nc;k++){
      const cx0=(r()*560)-24,base=y+(r()-0.5)*40;
      let body='';
      for(let i=0;i<pf;i++){
        const ox=(i/pf-0.5)*150*sc+(r()-0.5)*30*sc;
        const oy=(r()-0.5)*26*sc-Math.abs(ox)*0.12;
        const rr=(16+r()*30)*sc;
        body+=`<circle cx="${N1(cx0+ox)}" cy="${N1(base+oy)}" r="${N1(rr)}" fill="${mix(c.bg,d.far,0.25)}"/>`;
        body+=`<circle cx="${N1(cx0+ox+lit*rr*0.28)}" cy="${N1(base+oy-rr*0.24)}" r="${N1(rr*0.72)}" fill="${mix(c.bg,d.light,0.6)}" opacity="0.65"/>`;
      }
      out.push(`<g opacity="${op.toFixed(2)}">${body}</g>`);
      out.push(`<ellipse cx="${N1(cx0)}" cy="${N1(base+18*sc)}" rx="${N1(84*sc)}" ry="${N1(12*sc)}" fill="${mix(c.ink,d.far,0.2)}" opacity="${(0.14+0.16*(1-d.height)).toFixed(2)}"/>`);
    }
  }
  if(p.birds!==false){const nb=1+(c.token%5);
    for(let i=0;i<nb;i++){const bx=60+r()*400,by=90+r()*180,s=5+r()*7;
      out.push(`<path d="M${N1(bx-s)} ${N1(by)}q${N1(s*0.5)} ${N1(-s*0.6)} ${N1(s)} 0q${N1(s*0.5)} ${N1(-s*0.6)} ${N1(s)} 0" fill="none" stroke="${c.ink}" stroke-width="1.4" opacity="0.55"/>`);}}
  out.push(`<rect x="0" y="430" width="512" height="82" fill="${mix(c.ink,d.far,0.3)}" opacity="0.9"/>`);
  out.push(txt(28,414,d.key+' SKY  ·  '+hhmm(c)+' UTC',{f:readable(mix(c.bg,d.sky,0.95),'#000000','#ffffff'),s:10,ls:3,op:0.8}));
  out.push(plate(c,mix(c.bg,'#ffffff',0.82)));return wrap(out.join(''),c.bg);}},

{id:'aurora_band',name:'Aurora',fam:'SKY',tier:1,
 note:'ribbons that only stand up when the latitude is high enough',
 params:[{k:'ribbons',l:'Ribbons',t:'range',min:2,max:10,d:5},
         {k:'height',l:'Height',t:'range',min:80,max:300,d:200},
         {k:'ground',l:'Ground',t:'select',o:['ridge','water','flat'],d:'ridge'}],
 // varies: ribbon paths are the token's own, strength follows the latitude
 render(p,c){
  const h=hourOf(c),g=geoOf(c),d=daylight(h),r=R(c,'aur'),out=[];
  const str=clamp((Math.abs(g.lat)-28)/50,0.12,1);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,'#040814',d.isNight?0.9:0.6)}"/>`);
  out.push(starfield(R(c,'aus'),256,200,300,g.lat,h,120,mix(c.bg,'#ffffff',0.7)));
  const nr=clamp(p.ribbons||5,1,10),hh=clamp(p.height||200,60,320);
  for(let i=0;i<nr;i++){
    const gid=uid(c,'aug'+i);
    const top=70+r()*90,x0=-40+r()*200,amp=40+r()*120;
    const col=i%2===0?c.accent:mix(c.accent,c.ink,0.45);
    out.push(`<defs>${linGrad(gid,[[0,col,0],[0.25,col,0.75*str],[1,col,0]],0,0,0,1)}</defs>`);
    let up='',dn='';
    for(let k=0;k<=14;k++){const t=k/14,x=x0+t*560+Math.sin(t*4+i)*amp*0.4;
      up+=(k?'L':'M')+N1(x)+' '+N1(top+Math.sin(t*6+i*1.7)*26);}
    for(let k=14;k>=0;k--){const t=k/14,x=x0+t*560+Math.sin(t*4+i)*amp*0.4+18+r()*20;
      dn+='L'+N1(x)+' '+N1(top+hh+Math.sin(t*6+i*1.7)*26);}
    out.push(`<path d="${up}${dn}Z" fill="url(#${gid})" style="mix-blend-mode:screen"/>`);
    for(let k=0;k<10;k++){const t=k/10,x=x0+t*560+Math.sin(t*4+i)*amp*0.4;
      out.push(`<line x1="${N1(x)}" y1="${N1(top)}" x2="${N1(x+16)}" y2="${N1(top+hh)}" stroke="${col}" stroke-width="1" opacity="${(0.1+r()*0.28*str).toFixed(2)}"/>`);}
  }
  const gy=406;
  if(p.ground==='flat')out.push(`<rect x="0" y="${gy}" width="512" height="${512-gy}" fill="${shade(c.ink,-0.45)}"/>`);
  else if(p.ground==='water'){out.push(`<rect x="0" y="${gy}" width="512" height="${512-gy}" fill="${mix(c.ink,'#040814',0.5)}"/>`);
    for(let i=0;i<40;i++)out.push(`<rect x="${N1(r()*512)}" y="${N1(gy+4+r()*100)}" width="${N1(6+r()*40)}" height="1.5" fill="${c.accent}" opacity="${(0.05+r()*0.3*str).toFixed(2)}"/>`);}
  else{let rg='M0 512L0 '+gy;for(let x=0;x<=512;x+=32)rg+=`L${x} ${N1(gy-10-r()*54)}`;
    out.push(`<path d="${rg}L512 512Z" fill="${shade(c.ink,-0.5)}"/>`);}
  out.push(txt(28,44,'GEOMAGNETIC  '+(str*10).toFixed(1)+'  ·  LAT '+g.lat.toFixed(1),{f:mix('#ffffff',c.accent,0.3),s:10,ls:3,op:0.75}));
  out.push(chip(c,484,44,c.accent,'end'));
  out.push(plate(c,mix('#ffffff',c.bg,0.25)));return wrap(out.join(''),c.bg);}},

{id:'contrail_grid',name:'Contrails',fam:'SKY',tier:1,
 note:'crossing vapour trails and one of them is the memory going over',
 params:[{k:'trails',l:'Trails',t:'range',min:3,max:16,d:8},
         {k:'age',l:'Spread',t:'range',min:0,max:12,d:5},
         {k:'plane',l:'Show plane',t:'toggle',d:true}],
 // varies: trail bearings are the token's own, sky colour is the kept hour
 render(p,c){
  const h=hourOf(c),d=daylight(h),r=R(c,'ctr'),out=[];
  const gid=uid(c,'ctg');
  out.push(`<defs>${linGrad(gid,[[0,mix(c.bg,d.sky,0.96)],[1,mix(c.bg,d.far,0.72)]],0,0,0,1)}</defs>`);
  out.push(`<rect width="512" height="512" fill="url(#${gid})"/>`);
  const n=clamp(p.trails||8,2,16),age=clamp(p.age==null?5:p.age,0,12);
  const mine=c.token%n;
  let mx=256,my=256,ma=0;
  for(let i=0;i<n;i++){
    const a=r()*Math.PI,cx0=r()*512,cy0=r()*440+30;
    const L=300+r()*380;
    const x1=cx0-Math.cos(a)*L/2,y1=cy0-Math.sin(a)*L/2;
    const x2=cx0+Math.cos(a)*L/2,y2=cy0+Math.sin(a)*L/2;
    const own=(i===mine);
    if(own){mx=x2;my=y2;ma=a*180/Math.PI;}
    const w=2+r()*age;
    out.push(`<line x1="${N1(x1)}" y1="${N1(y1)}" x2="${N1(x2)}" y2="${N1(y2)}" stroke="${own?c.accent:mix(c.bg,d.light,0.85)}" stroke-width="${N1(w*3.4)}" opacity="${own?0.16:0.1}"/>`);
    out.push(`<line x1="${N1(x1)}" y1="${N1(y1)}" x2="${N1(x2)}" y2="${N1(y2)}" stroke="${own?c.accent:mix(c.bg,d.light,0.9)}" stroke-width="${N1(w)}" opacity="${own?0.95:(0.25+r()*0.45).toFixed(2)}" stroke-linecap="round"/>`);
  }
  if(p.plane!==false){
    out.push(`<g transform="translate(${N1(clamp(mx,20,492))} ${N1(clamp(my,20,430))}) rotate(${N1(ma)})">`);
    out.push(`<path d="M-11 0L9 0L13 2L9 4L-11 4Z" fill="${c.ink}"/><path d="M-2 2L-9 -12L-5 -12L4 2Z" fill="${c.ink}"/><path d="M-2 2L-9 16L-5 16L4 2Z" fill="${c.ink}"/>`);
    out.push('</g>');}
  out.push(`<rect x="0" y="446" width="512" height="66" fill="${mix(c.ink,d.far,0.28)}"/>`);
  out.push(txt(28,44,'FL'+(300+(c.token%90))+'  ·  '+d.key,{f:readable(mix(c.bg,d.sky,0.96),'#000000','#ffffff'),s:10,ls:3,op:0.75}));
  out.push(chip(c,484,44,c.accent,'end'));
  out.push(plate(c,mix(c.bg,'#ffffff',0.85),474));return wrap(out.join(''),c.bg);}},

{id:'rain_glass',name:'Rain On The Glass',fam:'SKY',tier:2,
 note:'the hour seen through water, each drop holding a small inverted world',
 params:[{k:'drops',l:'Drops',t:'range',min:40,max:180,d:88},
         {k:'runs',l:'Runs',t:'range',min:0,max:16,d:7},
         {k:'fog',l:'Fog',t:'toggle',d:true}],
 // varies: every drop and run is seeded by token, the world behind by the hour
 render(p,c){
  const h=hourOf(c),d=daylight(h),r=R(c,'rn'),L=lumFn(c),out=[];
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.sky,0.7)}"/>`);
  for(let y=0;y<512;y+=34)for(let x=0;x<512;x+=34){
    const v=L(x/512,y/512);
    out.push(`<rect x="${x}" y="${y}" width="34" height="34" fill="${mix(mix(c.bg,d.far,0.6),c.ink,0.45*(1-v))}"/>`);}
  if(c.photo)out.push(photoImage(c,0,0,512,512,' opacity="0.55"'));
  if(p.fog!==false)out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.light,0.5)}" opacity="0.28"/>`);
  const nd=clamp(p.drops||88,20,180);
  for(let i=0;i<nd;i++){
    const x=r()*512,y=r()*512,s=1.6+Math.pow(r(),2)*11;
    out.push(`<circle cx="${N1(x)}" cy="${N1(y)}" r="${N1(s)}" fill="${mix(c.bg,d.far,0.4)}" opacity="0.45"/>`);
    out.push(`<circle cx="${N1(x-s*0.28)}" cy="${N1(y-s*0.3)}" r="${N1(s*0.4)}" fill="${d.light}" opacity="0.6"/>`);
    if(s>4.4)out.push(`<circle cx="${N1(x+s*0.24)}" cy="${N1(y+s*0.3)}" r="${N1(s*0.24)}" fill="${c.ink}" opacity="0.2"/>`);}
  const nr=clamp(p.runs==null?7:p.runs,0,16);
  for(let i=0;i<nr;i++){
    const x=r()*512,y0=r()*220,len=80+r()*260;
    let dd=`M${N1(x)} ${N1(y0)}`;
    for(let k=1;k<=8;k++)dd+=`Q${N1(x+(r()-0.5)*10)} ${N1(y0+len*k/8-len/16)} ${N1(x+(r()-0.5)*8)} ${N1(y0+len*k/8)}`;
    out.push(`<path d="${dd}" fill="none" stroke="${d.light}" stroke-width="${(1.4+r()*2.6).toFixed(1)}" opacity="0.4" stroke-linecap="round"/>`);
    out.push(`<circle cx="${N1(x)}" cy="${N1(y0+len)}" r="${(2.4+r()*4).toFixed(1)}" fill="${d.light}" opacity="0.5"/>`);}
  const bi=readable(mix(c.bg,d.sky,0.7),'#000000','#ffffff');
  out.push(`<rect x="0" y="446" width="512" height="66" fill="${mix(c.ink,d.far,0.35)}" opacity="0.86"/>`);
  out.push(txt(28,44,'THROUGH THE WINDOW AT '+hhmm(c),{f:bi,s:10,ls:3,op:0.8}));
  out.push(plate(c,mix(c.bg,'#ffffff',0.85),474));return wrap(out.join(''),c.bg);}},

{id:'zenith_dome',name:'Zenith',fam:'SKY',tier:1,
 note:'the whole sky in one circle, sun placed where the hour put it',
 params:[{k:'rings',l:'Altitude rings',t:'range',min:2,max:8,d:4},
         {k:'horizon',l:'Horizon ring',t:'toggle',d:true},
         {k:'compass',l:'Compass letters',t:'toggle',d:true}],
 // varies: the sun bearing turns with the hour, cloud speckle is the token's own
 render(p,c){
  const h=hourOf(c),m=minOf(c),d=daylight(h),g=geoOf(c),r=R(c,'zd'),out=[];
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.1)}"/>`);
  const cx=256,cy=252,R0=196;
  const gid=uid(c,'zdg');
  out.push(`<defs>${radGrad(gid,[[0,mix(c.bg,d.sky,0.95)],[1,mix(c.bg,d.far,0.9)]],0.5,0.5,0.5)}</defs>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="url(#${gid})"/>`);
  for(let i=0;i<170;i++){const a=r()*Math.PI*2,rr=Math.sqrt(r())*R0;
    out.push(`<circle cx="${N1(cx+Math.cos(a)*rr)}" cy="${N1(cy+Math.sin(a)*rr)}" r="${(1+r()*13).toFixed(1)}" fill="${mix(c.bg,d.light,0.6)}" opacity="${(0.03+r()*0.14).toFixed(2)}"/>`);}
  const bear=((h+m/60)/24)*Math.PI*2+Math.PI;
  const alt=d.height;
  const sx=cx+Math.sin(bear)*R0*(1-alt)*0.9,sy=cy-Math.cos(bear)*R0*(1-alt)*0.9;
  out.push(`<circle cx="${N1(sx)}" cy="${N1(sy)}" r="76" fill="${d.warm}" opacity="0.24"/>`);
  out.push(`<circle cx="${N1(sx)}" cy="${N1(sy)}" r="${d.isNight?11:22}" fill="${d.isNight?mix(c.bg,'#ffffff',0.75):d.light}" stroke="${c.accent}" stroke-width="2"/>`);
  let tr='';
  for(let k=0;k<=48;k++){const hr=k/2,dk=daylight(hr),b=(hr/24)*Math.PI*2+Math.PI;
    tr+=(k?'L':'M')+N1(cx+Math.sin(b)*R0*(1-dk.height)*0.9)+' '+N1(cy-Math.cos(b)*R0*(1-dk.height)*0.9);}
  out.push(`<path d="${tr}Z" fill="none" stroke="${c.accent}" stroke-width="1" opacity="0.5" stroke-dasharray="3 4"/>`);
  const nr=clamp(p.rings||4,1,8);
  for(let i=1;i<=nr;i++)out.push(`<circle cx="${cx}" cy="${cy}" r="${N1(R0*i/nr)}" fill="none" stroke="${c.ink}" stroke-width="0.7" opacity="0.28"/>`);
  for(let a=0;a<360;a+=30){const th=a*Math.PI/180;
    out.push(`<line x1="${N1(cx+Math.sin(th)*R0*0.1)}" y1="${N1(cy-Math.cos(th)*R0*0.1)}" x2="${N1(cx+Math.sin(th)*R0)}" y2="${N1(cy-Math.cos(th)*R0)}" stroke="${c.ink}" stroke-width="0.6" opacity="0.2"/>`);}
  if(p.horizon!==false)out.push(`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="none" stroke="${c.ink}" stroke-width="2.5"/>`);
  if(p.compass!==false)['N','E','S','W'].forEach((L2,i)=>{const th=i*Math.PI/2;
    out.push(txt(N1(cx+Math.sin(th)*(R0+20)),N1(cy-Math.cos(th)*(R0+20))+4,L2,{f:c.ink,s:13,an:'middle',w:700,op:0.75}));});
  out.push(txt(28,44,'ALT '+(alt*90).toFixed(0)+'  ·  '+d.key,{f:c.ink,s:10,ls:3,op:0.7}));
  out.push(txt(484,44,hhmm(c)+' UTC',{f:c.accent,s:11,ls:2,an:'end',w:700}));
  out.push(plate(c,c.ink,486));return wrap(out.join(''),c.bg);}},

{id:'sun_compass',name:'Sun Compass',fam:'SKY',tier:1,
 note:'a rose with the bearing the sun held at that minute',
 params:[{k:'rose',l:'Rose points',t:'select',o:['8','16','32'],d:'16'},
         {k:'card',l:'Card',t:'select',o:['paper','brass','ink'],d:'paper'},
         {k:'decl',l:'Declination note',t:'toggle',d:true}],
 // varies: card wear and declination are seeded by token, the needle by the hour
 render(p,c){
  const h=hourOf(c),m=minOf(c),d=daylight(h),g=geoOf(c),r=R(c,'sc'),out=[];
  const paper=p.card==='brass'?mix(c.accent,'#ffffff',0.55):p.card==='ink'?shade(c.ink,-0.35):mix(c.bg,'#f7f1e2',0.6);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.far,0.3)}"/>`);
  const cx=256,cy=248,R0=190;
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="${paper}" stroke="${c.ink}" stroke-width="2.5"/>`);
  const ink=readable(paper,c.ink,c.bg);
  const pts=parseInt(p.rose||'16',10)||16;
  for(let i=0;i<pts;i++){
    const a=(i/pts)*Math.PI*2-Math.PI/2,major=(i%(pts/8)===0);
    const rr=major?R0*0.82:R0*0.5;
    const w=major?0.055:0.028;
    const x1=cx+Math.cos(a-w)*rr*0.16,y1=cy+Math.sin(a-w)*rr*0.16;
    const x2=cx+Math.cos(a)*rr,y2=cy+Math.sin(a)*rr;
    const x3=cx+Math.cos(a+w)*rr*0.16,y3=cy+Math.sin(a+w)*rr*0.16;
    out.push(`<path d="M${N1(x1)} ${N1(y1)}L${N1(x2)} ${N1(y2)}L${N1(x3)} ${N1(y3)}Z" fill="${i%2===0?ink:mix(ink,paper,0.55)}" opacity="${major?0.95:0.55}"/>`);
  }
  for(let a=0;a<360;a+=5){const th=(a-90)*Math.PI/180,major=a%45===0;
    out.push(`<line x1="${N1(cx+Math.cos(th)*(R0-6))}" y1="${N1(cy+Math.sin(th)*(R0-6))}" x2="${N1(cx+Math.cos(th)*(R0-(major?22:12)))}" y2="${N1(cy+Math.sin(th)*(R0-(major?22:12)))}" stroke="${ink}" stroke-width="${major?1.8:0.7}" opacity="0.7"/>`);
    if(major)out.push(txt(N1(cx+Math.cos(th)*(R0-38)),N1(cy+Math.sin(th)*(R0-38))+4,String(a),{f:ink,s:9,an:'middle',op:0.6}));}
  const bear=((h+m/60)/24)*360+180;
  const th=(bear-90)*Math.PI/180;
  out.push(`<line x1="${N1(cx-Math.cos(th)*40)}" y1="${N1(cy-Math.sin(th)*40)}" x2="${N1(cx+Math.cos(th)*(R0-30))}" y2="${N1(cy+Math.sin(th)*(R0-30))}" stroke="${c.accent}" stroke-width="3.5" stroke-linecap="round"/>`);
  out.push(`<circle cx="${N1(cx+Math.cos(th)*(R0-30))}" cy="${N1(cy+Math.sin(th)*(R0-30))}" r="12" fill="${d.isNight?ink:d.warm}" stroke="${c.accent}" stroke-width="2"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="10" fill="${ink}"/>`);
  for(let i=0;i<60;i++)out.push(`<circle cx="${N1(cx+(r()-0.5)*2*R0*0.9)}" cy="${N1(cy+(r()-0.5)*2*R0*0.9)}" r="${(0.5+r()*2).toFixed(2)}" fill="${ink}" opacity="${(0.02+r()*0.07).toFixed(2)}"/>`);
  out.push(txt(28,44,'BEARING '+bear.toFixed(1),{f:c.ink,s:11,ls:3,w:700}));
  if(p.decl!==false)out.push(txt(484,44,'VAR '+((hashStr('v'+c.seed+c.token)%240)/10-12).toFixed(1)+'  ·  '+hhmm(c),{f:c.accent,s:10,ls:2,an:'end'}));
  out.push(txt(28,452,coordLabel(g)+(g.real?'':'  APPROX'),{f:c.ink,s:9,ls:2,op:0.55}));
  out.push(plate(c,c.ink,478));return wrap(out.join(''),c.bg);}},

// ========================================================== SEASON =========
{id:'season_wheel',name:'Season Wheel',fam:'SEASON',tier:1,
 note:'twelve wedges of the year with the kept month under light',
 params:[{k:'style',l:'Wedges',t:'select',o:['solid','ring','spoke'],d:'solid'},
         {k:'inner',l:'Inner radius',t:'range',min:20,max:110,d:64},
         {k:'names',l:'Month names',t:'toggle',d:true}],
 // varies: the lit wedge is the token's own month, wedge texture is seeded
 render(p,c){
  const h=hourOf(c),d=daylight(h),s=seasonOf(c),r=R(c,'sw2'),out=[];
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.far,0.14)}"/>`);
  const cx=256,cy=250,R0=186,ri0=clamp(p.inner||64,16,120);
  const tone=(i)=>{const g=geoOf(c);const k=(i+(g.lat<0?6:0))%12;
    const warm=Math.sin(((k-2)/12)*Math.PI*2)*0.5+0.5;
    return mix(mix(c.ink,c.bg,0.55),c.accent,warm*0.75);};
  for(let i=0;i<12;i++){
    const a0=(i/12)*Math.PI*2-Math.PI/2,a1=((i+1)/12)*Math.PI*2-Math.PI/2;
    const lit=(i===s.m);
    const rr=lit?R0+14:R0;
    const x0=cx+Math.cos(a0)*ri0,y0=cy+Math.sin(a0)*ri0;
    const x1=cx+Math.cos(a0)*rr,y1=cy+Math.sin(a0)*rr;
    const x2=cx+Math.cos(a1)*rr,y2=cy+Math.sin(a1)*rr;
    const x3=cx+Math.cos(a1)*ri0,y3=cy+Math.sin(a1)*ri0;
    const dd=`M${N1(x0)} ${N1(y0)}L${N1(x1)} ${N1(y1)}A${N1(rr)} ${N1(rr)} 0 0 1 ${N1(x2)} ${N1(y2)}L${N1(x3)} ${N1(y3)}A${N1(ri0)} ${N1(ri0)} 0 0 0 ${N1(x0)} ${N1(y0)}Z`;
    if(p.style==='spoke'){
      for(let k=0;k<9;k++){const t=(k+0.5)/9,a=a0+(a1-a0)*t;
        out.push(`<line x1="${N1(cx+Math.cos(a)*ri0)}" y1="${N1(cy+Math.sin(a)*ri0)}" x2="${N1(cx+Math.cos(a)*rr)}" y2="${N1(cy+Math.sin(a)*rr)}" stroke="${lit?c.accent:tone(i)}" stroke-width="${lit?3:1.6}" opacity="${lit?1:0.6}"/>`);}
    } else {
      out.push(`<path d="${dd}" fill="${lit?mix(tone(i),d.light,0.35):tone(i)}" opacity="${p.style==='ring'?0.28:(lit?1:0.86)}" stroke="${lit?c.accent:c.bg}" stroke-width="${lit?3:1.2}"/>`);
    }
    if(lit){out.push(`<path d="${dd}" fill="none" stroke="${c.accent}" stroke-width="3"/>`);}
    if(p.names!==false){const am=(a0+a1)/2,lr=(rr+ri0)/2;
      out.push(txt(N1(cx+Math.cos(am)*lr),N1(cy+Math.sin(am)*lr)+4,MONTHS[i],{f:lit?c.bg:readable(tone(i),'#000000','#ffffff'),s:lit?13:10,an:'middle',w:lit?700:400,ls:1,op:lit?1:0.8}));}
  }
  for(let i=0;i<90;i++){const a=r()*Math.PI*2,rr=ri0+r()*(R0-ri0);
    out.push(`<circle cx="${N1(cx+Math.cos(a)*rr)}" cy="${N1(cy+Math.sin(a)*rr)}" r="${(0.5+r()*1.6).toFixed(2)}" fill="${c.bg}" opacity="${(0.04+r()*0.12).toFixed(2)}"/>`);}
  out.push(`<circle cx="${cx}" cy="${cy}" r="${ri0-6}" fill="${c.bg}" stroke="${c.ink}" stroke-width="1.5"/>`);
  out.push(txt(cx,cy-2,s.key,{f:c.ink,s:fit(s.key,ri0*1.7,0.6,15),an:'middle',ls:2,w:700}));
  out.push(txt(cx,cy+16,pad2(domOf(c))+' '+MONTHS[s.m],{f:c.accent,s:11,an:'middle',ls:1}));
  out.push(txt(28,44,'THE YEAR IT HAPPENED IN',{f:c.ink,s:10,ls:4,op:0.55}));
  out.push(chip(c,484,44,c.accent,'end'));
  out.push(plate(c,c.ink,470));return wrap(out.join(''),c.bg);}},

{id:'one_tree',name:'One Tree, One Season',fam:'SEASON',tier:1,
 note:'the same tree drawn in the season the memory belongs to',
 params:[{k:'depth',l:'Branch depth',t:'range',min:4,max:8,d:6},
         {k:'leaves',l:'Leaves',t:'range',min:0,max:260,d:150},
         {k:'ground',l:'Ground line',t:'toggle',d:true}],
 // varies: the branching is the token's own tree, the foliage is the season
 render(p,c){
  const h=hourOf(c),d=daylight(h),s=seasonOf(c),r=R(c,'tr'),out=[];
  const gid=uid(c,'trg');
  out.push(`<defs>${linGrad(gid,[[0,mix(c.bg,d.sky,0.8)],[1,mix(c.bg,d.far,0.5)]],0,0,0,1)}</defs>`);
  out.push(`<rect width="512" height="512" fill="url(#${gid})"/>`);
  const gy=430;
  out.push(`<rect x="0" y="${gy}" width="512" height="${512-gy}" fill="${mix(c.ink,d.far,0.35)}"/>`);
  const leafCol=s.key==='SPRING'?mix(c.accent,'#ffffff',0.35):s.key==='SUMMER'?mix(c.accent,c.ink,0.35):s.key==='AUTUMN'?mix(c.accent,'#ff8a3d',0.4):mix(c.bg,'#ffffff',0.7);
  const tips=[];
  const dep=clamp(p.depth||6,3,8);
  // Segments are collected per level and emitted as one path each, so a deep
  // tree costs eight elements rather than several hundred.
  const lvls=[];
  const branch=(x,y,len,ang,w,lev)=>{
    const x2=x+Math.cos(ang)*len,y2=y+Math.sin(ang)*len;
    lvls[lev]=(lvls[lev]||'')+'M'+N1(x)+' '+N1(y)+'L'+N1(x2)+' '+N1(y2);
    if(lev>=dep){tips.push([x2,y2]);return;}
    const k=r()>0.82?3:2;
    for(let i=0;i<k;i++){
      const spread=(i-(k-1)/2)*(0.42+r()*0.4);
      branch(x2,y2,len*(0.66+r()*0.16),ang+spread,w*0.66,lev+1);}
  };
  branch(256,gy,96+r()*22,-Math.PI/2,15,0);
  for(let i=lvls.length-1;i>=0;i--){if(!lvls[i])continue;
    out.push(`<path d="${lvls[i]}" fill="none" stroke="${mix(c.ink,d.far,0.12)}" stroke-width="${N1(Math.max(0.8,15*Math.pow(0.66,i)))}" stroke-linecap="round"/>`);}
  const nl=clamp(p.leaves==null?150:p.leaves,0,260);
  const cnt=s.key==='WINTER'?Math.round(nl*0.06):s.key==='AUTUMN'?Math.round(nl*0.55):nl;
  for(let i=0;i<cnt&&tips.length;i++){
    const t=tips[(i*7)%tips.length];
    const x=t[0]+(r()-0.5)*26,y=t[1]+(r()-0.5)*26;
    out.push(`<ellipse cx="${N1(x)}" cy="${N1(y)}" rx="${(2.4+r()*4).toFixed(1)}" ry="${(1.6+r()*3).toFixed(1)}" fill="${i%11===0?c.accent:leafCol}" opacity="${(0.5+r()*0.5).toFixed(2)}" transform="rotate(${N1(r()*180)} ${N1(x)} ${N1(y)})"/>`);}
  if(s.key==='AUTUMN')for(let i=0;i<26;i++)
    out.push(`<ellipse cx="${N1(60+r()*392)}" cy="${N1(gy-4-r()*90)}" rx="4" ry="2.4" fill="${leafCol}" opacity="${(0.4+r()*0.5).toFixed(2)}" transform="rotate(${N1(r()*180)} 256 ${gy})"/>`);
  if(s.key==='WINTER')for(let i=0;i<120;i++)
    out.push(`<circle cx="${N1(r()*512)}" cy="${N1(r()*gy)}" r="${(0.8+r()*2).toFixed(1)}" fill="#ffffff" opacity="${(0.2+r()*0.6).toFixed(2)}"/>`);
  if(p.ground!==false)out.push(groundShadow(256,gy+4,120,d,c.ink));
  out.push(txt(28,44,s.key+'  ·  '+MONTHS[s.m]+' '+pad2(domOf(c)),{f:readable(mix(c.bg,d.sky,0.8),'#000000','#ffffff'),s:11,ls:3,w:700}));
  out.push(chip(c,484,44,c.accent,'end'));
  out.push(plate(c,mix(c.bg,'#ffffff',0.85),472));return wrap(out.join(''),c.bg);}},

{id:'daylength_bars',name:'Length Of Days',fam:'SEASON',tier:1,
 note:'how long the light lasted each month, with one bar marked',
 params:[{k:'orient',l:'Bars',t:'select',o:['vertical','horizontal'],d:'vertical'},
         {k:'split',l:'Show night',t:'toggle',d:true},
         {k:'grid',l:'Grid',t:'toggle',d:true}],
 // varies: the marked month is the token's own, the curve amplitude is the latitude
 render(p,c){
  const h=hourOf(c),d=daylight(h),g=geoOf(c),s=seasonOf(c),out=[];
  const amp=clamp(Math.abs(g.lat)/90,0,1)*7.4;
  const hoursIn=(m)=>clamp(12+Math.sin(((m-2.6)/12)*Math.PI*2)*(g.lat>=0?amp:-amp),4.2,19.8);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.05)}"/>`);
  const vert=p.orient!=='horizontal';
  const x0=48,y0=116,w=420,hh=286;
  if(p.grid!==false)for(let k=0;k<=24;k+=6){
    if(vert){const yy=y0+hh-(k/24)*hh;
      out.push(`<line x1="${x0}" y1="${N1(yy)}" x2="${x0+w}" y2="${N1(yy)}" stroke="${c.ink}" stroke-width="0.6" opacity="0.2"/>`);
      out.push(txt(x0-8,N1(yy)+3,String(k)+'h',{f:c.ink,s:8,an:'end',op:0.5}));}
    else{const xx=x0+(k/24)*w;
      out.push(`<line x1="${N1(xx)}" y1="${y0}" x2="${N1(xx)}" y2="${y0+hh}" stroke="${c.ink}" stroke-width="0.6" opacity="0.2"/>`);
      out.push(txt(N1(xx),y0-8,String(k)+'h',{f:c.ink,s:8,an:'middle',op:0.5}));}}
  for(let m=0;m<12;m++){
    const dl=hoursIn(m),lit=(m===s.m);
    const dk=daylight(12);
    if(vert){
      const bw=w/12-8,bx=x0+m*(w/12)+4;
      const bh=(dl/24)*hh,by=y0+hh-bh;
      if(p.split!==false)out.push(`<rect x="${N1(bx)}" y="${y0}" width="${N1(bw)}" height="${N1(hh-bh)}" fill="${mix(c.ink,'#0a1024',0.4)}" opacity="0.55"/>`);
      out.push(`<rect x="${N1(bx)}" y="${N1(by)}" width="${N1(bw)}" height="${N1(bh)}" fill="${lit?c.accent:mix(c.ink,dk.warm,0.35)}" opacity="${lit?1:0.7}"/>`);
      if(lit)out.push(`<rect x="${N1(bx-4)}" y="${N1(by-8)}" width="${N1(bw+8)}" height="${N1(bh+8)}" fill="none" stroke="${c.accent}" stroke-width="2"/>`);
      out.push(txt(N1(bx+bw/2),y0+hh+18,MONTHS[m],{f:lit?c.accent:c.ink,s:9,an:'middle',op:lit?1:0.55,w:lit?700:400}));
      if(lit)out.push(txt(N1(bx+bw/2),N1(by-16),dl.toFixed(1)+'h',{f:c.accent,s:11,an:'middle',w:700}));
    } else {
      const bh=hh/12-8,by=y0+m*(hh/12)+4;
      const bw=(dl/24)*w;
      if(p.split!==false)out.push(`<rect x="${N1(x0+bw)}" y="${N1(by)}" width="${N1(w-bw)}" height="${N1(bh)}" fill="${mix(c.ink,'#0a1024',0.4)}" opacity="0.55"/>`);
      out.push(`<rect x="${x0}" y="${N1(by)}" width="${N1(bw)}" height="${N1(bh)}" fill="${lit?c.accent:mix(c.ink,dk.warm,0.35)}" opacity="${lit?1:0.7}"/>`);
      out.push(txt(x0-8,N1(by+bh*0.75),MONTHS[m],{f:lit?c.accent:c.ink,s:9,an:'end',op:lit?1:0.55,w:lit?700:400}));
      if(lit)out.push(txt(N1(x0+bw+8),N1(by+bh*0.75),dl.toFixed(1)+'h',{f:c.accent,s:11,w:700}));
    }
  }
  out.push(txt(48,74,'DAYLIGHT AT LAT '+g.lat.toFixed(2),{f:c.ink,s:12,ls:3,w:700}));
  out.push(txt(468,74,hhmm(c)+' UTC',{f:c.accent,s:11,ls:2,an:'end'}));
  out.push(plate(c,c.ink,462));return wrap(out.join(''),c.bg);}},

{id:'frost_edge',name:'Frost On The Pane',fam:'SEASON',tier:1,
 note:'ice growing in from the corners, thicker the colder the season',
 params:[{k:'seeds',l:'Growth points',t:'range',min:3,max:14,d:7},
         {k:'reach',l:'Reach',t:'range',min:60,max:240,d:150},
         {k:'view',l:'View through',t:'toggle',d:true}],
 // varies: every crystal is the token's own, coverage follows the season
 render(p,c){
  const h=hourOf(c),d=daylight(h),s=seasonOf(c),r=R(c,'fr'),out=[];
  const cold=s.key==='WINTER'?1:s.key==='AUTUMN'?0.5:s.key==='SPRING'?0.3:0.12;
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.sky,0.75)}"/>`);
  if(p.view!==false){
    for(let i=0;i<18;i++){const x=r()*512,hh=30+r()*130;
      out.push(`<rect x="${N1(x)}" y="${N1(330-hh)}" width="${N1(10+r()*30)}" height="${N1(hh+90)}" fill="${mix(c.ink,d.far,0.3)}" opacity="0.5"/>`);}
    out.push(`<rect x="0" y="416" width="512" height="96" fill="${mix(c.ink,d.far,0.4)}" opacity="0.6"/>`);}
  const ice=mix('#ffffff',d.light,0.35);
  const ns=clamp(p.seeds||7,2,14),reach=clamp(p.reach||150,40,260)*(0.35+cold*0.8);
  const corners=[[0,0],[512,0],[0,512],[512,512]];
  for(let ci=0;ci<4;ci++){
    const [ox,oy]=corners[ci];
    // Each crystal is two paths, stem and barbs, so a dense frost stays a
    // small file instead of a thousand line elements.
    for(let k=0;k<ns;k++){
      const a0=Math.atan2(256-oy,256-ox)+(r()-0.5)*1.5;
      let x=ox,y=oy,a=a0,stem='M'+N1(x)+' '+N1(y),barb='';
      const segs=5+((c.token+k)%5);
      for(let sgi=0;sgi<segs;sgi++){
        const len=reach/segs*(0.6+r()*0.9);
        const x2=x+Math.cos(a)*len,y2=y+Math.sin(a)*len;
        stem+='L'+N1(x2)+' '+N1(y2);
        for(let b=0;b<2;b++){const ba=a+(b?0.9:-0.9),bl=len*0.55;
          barb+='M'+N1(x2)+' '+N1(y2)+'L'+N1(x2+Math.cos(ba)*bl)+' '+N1(y2+Math.sin(ba)*bl);}
        x=x2;y=y2;a+=(r()-0.5)*0.6;
      }
      out.push(`<path d="${stem}" fill="none" stroke="${ice}" stroke-width="2.2" opacity="0.7" stroke-linecap="round"/>`);
      out.push(`<path d="${barb}" fill="none" stroke="${ice}" stroke-width="1.2" opacity="0.42" stroke-linecap="round"/>`);
    }
  }
  const gid=uid(c,'frg');
  out.push(`<defs>${radGrad(gid,[[0,ice,0],[1,ice,0.4*cold+0.08]],0.5,0.5,0.72)}</defs>`);
  out.push(`<rect width="512" height="512" fill="url(#${gid})"/>`);
  out.push(`<rect x="14" y="14" width="484" height="484" fill="none" stroke="${c.ink}" stroke-width="7" opacity="0.5"/>`);
  out.push(txt(34,50,s.key+'  ·  '+hhmm(c),{f:c.ink,s:11,ls:3,w:700}));
  out.push(plate(c,c.ink,464));return wrap(out.join(''),c.bg);}},

{id:'leaf_drift',name:'Leaf Drift',fam:'SEASON',tier:1,
 note:'as many leaves in the air as the token number, and they land',
 params:[{k:'wind',l:'Wind',t:'range',min:-10,max:10,d:4},
         {k:'pile',l:'Pile depth',t:'range',min:0,max:70,d:30},
         {k:'shape',l:'Leaf',t:'select',o:['oval','maple','needle'],d:'oval'}],
 // varies: leaf count is the token number, every path is seeded, palette is the season
 render(p,c){
  const h=hourOf(c),d=daylight(h),s=seasonOf(c),r=R(c,'lf'),out=[];
  const gid=uid(c,'lfg');
  out.push(`<defs>${linGrad(gid,[[0,mix(c.bg,d.sky,0.85)],[1,mix(c.bg,d.far,0.55)]],0,0,0,1)}</defs>`);
  out.push(`<rect width="512" height="512" fill="url(#${gid})"/>`);
  const pal=s.key==='AUTUMN'?[mix(c.accent,'#ff7a2a',0.45),mix(c.accent,'#c94b17',0.4),c.accent,mix(c.ink,c.accent,0.5)]
    :s.key==='SPRING'?[mix(c.accent,'#ffffff',0.5),c.accent,mix(c.accent,c.ink,0.3)]
    :s.key==='SUMMER'?[mix(c.accent,c.ink,0.45),c.accent]
    :[mix(c.bg,'#ffffff',0.7),mix(c.ink,c.bg,0.5)];
  const gy=440-clamp(p.pile==null?30:p.pile,0,70);
  const wind=clamp(p.wind==null?4:p.wind,-10,10);
  const n=clamp(c.token,4,120);
  const leaf=(x,y,sz,col,rot)=>{
    if(p.shape==='needle')return `<line x1="${N1(x-sz)}" y1="${N1(y)}" x2="${N1(x+sz)}" y2="${N1(y)}" stroke="${col}" stroke-width="1.8" transform="rotate(${N1(rot)} ${N1(x)} ${N1(y)})"/>`;
    if(p.shape==='maple')return `<path d="M${N1(x)} ${N1(y-sz)}L${N1(x+sz*0.6)} ${N1(y-sz*0.2)}L${N1(x+sz)} ${N1(y)}L${N1(x+sz*0.4)} ${N1(y+sz*0.6)}L${N1(x)} ${N1(y+sz)}L${N1(x-sz*0.4)} ${N1(y+sz*0.6)}L${N1(x-sz)} ${N1(y)}L${N1(x-sz*0.6)} ${N1(y-sz*0.2)}Z" fill="${col}" transform="rotate(${N1(rot)} ${N1(x)} ${N1(y)})"/>`;
    return `<ellipse cx="${N1(x)}" cy="${N1(y)}" rx="${N1(sz)}" ry="${N1(sz*0.55)}" fill="${col}" transform="rotate(${N1(rot)} ${N1(x)} ${N1(y)})"/>`;
  };
  for(let i=0;i<n;i++){
    const t=r();
    const y=60+t*(gy-70);
    const x=clamp(r()*512+wind*t*14,-10,520);
    const sz=4+r()*8*(0.6+t*0.7);
    out.push(leaf(x,y,sz,pal[(i+c.token)%pal.length],r()*360));
    if(r()>0.72){
      out.push(`<path d="M${N1(x)} ${N1(y)}q${N1(wind*4)} ${N1(-22-r()*30)} ${N1(wind*7)} ${N1(-50-r()*40)}" fill="none" stroke="${c.ink}" stroke-width="0.7" opacity="0.14"/>`);}
  }
  out.push(`<rect x="0" y="${N1(gy+30)}" width="512" height="${N1(512-gy-30)}" fill="${mix(c.ink,d.far,0.3)}"/>`);
  for(let i=0;i<Math.min(90,n);i++){
    const x=r()*512,y=gy+24+r()*46;
    out.push(leaf(x,y,4+r()*8,pal[(i*3)%pal.length],r()*360));}
  out.push(txt(28,44,s.key+' AIR  ·  '+n+' LEAVES',{f:readable(mix(c.bg,d.sky,0.85),'#000000','#ffffff'),s:10,ls:3,op:0.8}));
  out.push(chip(c,484,44,c.accent,'end'));
  out.push(plate(c,mix(c.bg,'#ffffff',0.85),474));return wrap(out.join(''),c.bg);}},

{id:'solstice_gate',name:'Solstice Gate',fam:'SEASON',tier:1,
 note:'two stones and the light that comes through the gap on one day',
 params:[{k:'stones',l:'Outer stones',t:'range',min:0,max:8,d:4},
         {k:'gap',l:'Gap',t:'range',min:20,max:90,d:48},
         {k:'beam',l:'Beam',t:'toggle',d:true}],
 // varies: stone silhouettes are seeded by token, beam angle by the hour
 render(p,c){
  const h=hourOf(c),d=daylight(h),s=seasonOf(c),r=R(c,'sol'),out=[];
  const gid=uid(c,'slgg');
  out.push(`<defs>${linGrad(gid,[[0,mix(c.bg,d.sky,0.9)],[1,mix(c.bg,d.warm,0.55)]],0,0,0,1)}</defs>`);
  out.push(`<rect width="512" height="512" fill="url(#${gid})"/>`);
  const gy=418,gap=clamp(p.gap||48,14,100);
  const sunY=gy-40-d.height*230;
  out.push(`<circle cx="256" cy="${N1(sunY)}" r="86" fill="${d.warm}" opacity="0.24"/>`);
  out.push(`<circle cx="256" cy="${N1(sunY)}" r="${d.isNight?14:36}" fill="${d.isNight?mix(c.bg,'#ffffff',0.7):d.light}"/>`);
  if(p.beam!==false){
    out.push(`<path d="M${256-gap/2} ${N1(sunY)}L${256+gap/2} ${N1(sunY)}L${256+gap/2+34} 512L${256-gap/2-34} 512Z" fill="${d.light}" opacity="${(0.16+0.3*d.height).toFixed(2)}"/>`);}
  const stone=(x,w,hh,tilt)=>{
    let dd=`M${N1(x-w/2)} ${gy}`;
    const pts=7;
    for(let i=0;i<=pts;i++){const t=i/pts;
      dd+=`L${N1(x-w/2+w*t+(r()-0.5)*9)} ${N1(gy-hh*(0.62+0.38*Math.sin(t*Math.PI))+(r()-0.5)*12)}`;}
    dd+=`L${N1(x+w/2)} ${gy}Z`;
    return `<g transform="rotate(${N1(tilt)} ${N1(x)} ${gy})"><path d="${dd}" fill="${mix(c.ink,d.far,0.2)}"/><path d="${dd}" fill="${d.light}" opacity="${(0.05+0.16*d.height).toFixed(2)}"/></g>`;
  };
  const ns=clamp(p.stones==null?4:p.stones,0,8);
  for(let i=0;i<ns;i++){
    const side=i%2?1:-1,k=Math.floor(i/2)+1;
    out.push(stone(256+side*(gap/2+70+k*72),44+r()*24,110+r()*90,(r()-0.5)*8));}
  out.push(stone(256-gap/2-40,74,242,(r()-0.5)*5));
  out.push(stone(256+gap/2+40,74,238,(r()-0.5)*5));
  out.push(`<rect x="${256-gap/2-96}" y="${gy-268}" width="${gap+192}" height="26" rx="6" fill="${mix(c.ink,d.far,0.12)}"/>`);
  out.push(`<rect x="0" y="${gy}" width="512" height="${512-gy}" fill="${mix(c.ink,d.far,0.4)}"/>`);
  const sl=clamp(d.shadowLen*70,20,150)*d.shadowDir;
  out.push(`<path d="M${256-gap/2-78} ${gy}L${256-gap/2-2} ${gy}L${N1(256-gap/2-2+sl)} ${gy+52}L${N1(256-gap/2-78+sl)} ${gy+52}Z" fill="#000000" opacity="0.22"/>`);
  out.push(`<path d="M${256+gap/2+2} ${gy}L${256+gap/2+78} ${gy}L${N1(256+gap/2+78+sl)} ${gy+52}L${N1(256+gap/2+2+sl)} ${gy+52}Z" fill="#000000" opacity="0.22"/>`);
  out.push(txt(28,44,s.key+' ALIGNMENT  ·  '+hhmm(c),{f:readable(mix(c.bg,d.sky,0.9),'#000000','#ffffff'),s:10,ls:3,op:0.85}));
  out.push(plate(c,mix(c.bg,'#ffffff',0.85),474));return wrap(out.join(''),c.bg);}},

{id:'harvest_grid',name:'Field In Season',fam:'SEASON',tier:1,
 note:'rows worked to the season, one plot marked as the memory',
 params:[{k:'rows',l:'Rows',t:'range',min:5,max:16,d:9},
         {k:'cols',l:'Plots',t:'range',min:4,max:14,d:8},
         {k:'road',l:'Track',t:'toggle',d:true}],
 // varies: the marked plot is the token's own, crop colour is the season
 render(p,c){
  const h=hourOf(c),d=daylight(h),s=seasonOf(c),r=R(c,'hv'),out=[];
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.sky,0.55)}"/>`);
  const hz=120;
  out.push(`<rect x="0" y="0" width="512" height="${hz}" fill="${mix(c.bg,d.sky,0.95)}"/>`);
  out.push(`<circle cx="${96+((c.token*29)%320)}" cy="${N1(hz-16-d.height*60)}" r="${d.isNight?10:24}" fill="${d.isNight?mix(c.bg,'#ffffff',0.7):d.warm}" opacity="0.9"/>`);
  const base=s.key==='SPRING'?mix(c.accent,'#ffffff',0.35):s.key==='SUMMER'?mix(c.accent,c.ink,0.25):s.key==='AUTUMN'?mix(c.accent,'#c9821c',0.4):mix(c.bg,'#ffffff',0.55);
  const rows=clamp(p.rows||9,3,16),cols=clamp(p.cols||8,3,14);
  const mine=c.token%(rows*cols);
  for(let j=0;j<rows;j++){
    const t0=j/rows,t1=(j+1)/rows;
    const y0=hz+Math.pow(t0,1.7)*(470-hz),y1=hz+Math.pow(t1,1.7)*(470-hz);
    for(let i=0;i<cols;i++){
      const sp0=(i/cols-0.5),sp1=((i+1)/cols-0.5);
      const w0=140+t0*760,w1=140+t1*760;
      const ax=256+sp0*w0,bx=256+sp1*w0,cx2=256+sp1*w1,dx=256+sp0*w1;
      const idx=j*cols+i,lit=(idx===mine);
      const tone=mix(base,c.ink,0.12+((i*7+j*3)%5)*0.07);
      out.push(`<polygon points="${N1(ax)},${N1(y0)} ${N1(bx)},${N1(y0)} ${N1(cx2)},${N1(y1)} ${N1(dx)},${N1(y1)}" fill="${lit?c.accent:tone}" stroke="${mix(c.ink,base,0.4)}" stroke-width="0.7" opacity="${lit?1:0.92}"/>`);
      if(!lit&&s.key!=='WINTER')for(let k=0;k<3;k++){const t=(k+0.5)/3;
        const lx0=ax+(bx-ax)*t,ly0=y0,lx1=dx+(cx2-dx)*t,ly1=y1;
        out.push(`<line x1="${N1(lx0)}" y1="${N1(ly0)}" x2="${N1(lx1)}" y2="${N1(ly1)}" stroke="${mix(c.ink,base,0.55)}" stroke-width="0.6" opacity="0.4"/>`);}
      if(lit){out.push(`<polygon points="${N1(ax)},${N1(y0)} ${N1(bx)},${N1(y0)} ${N1(cx2)},${N1(y1)} ${N1(dx)},${N1(y1)}" fill="none" stroke="${c.bg}" stroke-width="2.4"/>`);}
    }
  }
  if(p.road!==false){
    out.push(`<path d="M246 ${hz}L266 ${hz}L340 470L172 470Z" fill="${mix(c.ink,base,0.35)}" opacity="0.8"/>`);
    for(let i=0;i<9;i++){const t=i/9,y=hz+Math.pow(t,1.7)*(470-hz);
      out.push(`<rect x="${N1(252-t*4)}" y="${N1(y)}" width="${N1(8+t*10)}" height="${N1(4+t*8)}" fill="${c.bg}" opacity="0.35"/>`);}}
  out.push(`<rect x="0" y="470" width="512" height="42" fill="${mix(c.ink,d.far,0.4)}"/>`);
  out.push(txt(28,44,s.key+'  ·  PLOT '+pad3(mine+1),{f:readable(mix(c.bg,d.sky,0.95),'#000000','#ffffff'),s:10,ls:3,op:0.85}));
  out.push(chip(c,484,44,c.accent,'end'));
  out.push(plate(c,mix(c.bg,'#ffffff',0.85),492));return wrap(out.join(''),c.bg);}},

{id:'snow_line',name:'Snow Line',fam:'SEASON',tier:1,
 note:'a ridge whose white starts wherever the season puts it',
 params:[{k:'peaks',l:'Ranges',t:'range',min:2,max:5,d:3},
         {k:'rough',l:'Roughness',t:'range',min:2,max:12,d:6},
         {k:'moon',l:'Night moon',t:'toggle',d:true}],
 // varies: every ridge profile is the token's own, snow height is the season
 render(p,c){
  const h=hourOf(c),d=daylight(h),s=seasonOf(c),g=geoOf(c),r=R(c,'sn'),out=[];
  const gid=uid(c,'sng');
  out.push(`<defs>${linGrad(gid,[[0,mix(c.bg,d.sky,0.95)],[1,mix(c.bg,d.far,0.7)]],0,0,0,1)}</defs>`);
  out.push(`<rect width="512" height="512" fill="url(#${gid})"/>`);
  if(d.isNight){
    out.push(starfield(R(c,'sns'),256,180,280,g.lat,h,110,mix(c.bg,'#ffffff',0.72)));
    if(p.moon!==false){const mx=90+((c.token*41)%330);
      out.push(`<circle cx="${mx}" cy="112" r="26" fill="${mix('#ffffff',c.bg,0.15)}"/>`);
      out.push(`<circle cx="${mx-10}" cy="106" r="24" fill="${mix(c.bg,d.sky,0.95)}"/>`);}
  } else {
    out.push(`<circle cx="${90+((c.token*41)%330)}" cy="${N1(160-d.height*90)}" r="30" fill="${d.warm}" opacity="0.85"/>`);}
  const cold=s.key==='WINTER'?1:s.key==='AUTUMN'?0.62:s.key==='SPRING'?0.5:0.24;
  const np=clamp(p.peaks||3,1,5),rough=clamp(p.rough||6,1,14);
  for(let L=0;L<np;L++){
    const baseY=300+L*54,amp=120-L*22;
    const pts=[];
    for(let x=-20;x<=532;x+=26)pts.push([x,baseY-Math.abs(Math.sin(x*0.008+L*1.7+r()*0.1))*amp-r()*rough*3]);
    let dd='M-20 512';
    pts.forEach((q)=>{dd+=`L${N1(q[0])} ${N1(q[1])}`;});
    dd+='L532 512Z';
    const rock=mix(c.ink,d.far,0.12+L*0.16);
    out.push(`<path d="${dd}" fill="${rock}"/>`);
    const minY=Math.min.apply(null,pts.map((q)=>q[1]));
    const snowY=minY+(baseY-minY)*(1-cold*0.85);
    const cid=uid(c,'snc'+L);
    out.push(`<defs><clipPath id="${cid}"><path d="${dd}"/></clipPath></defs>`);
    let sd=`M-20 ${N1(snowY)}`;
    pts.forEach((q)=>{sd+=`L${N1(q[0])} ${N1(Math.min(q[1],snowY))}`;});
    sd+=`L532 ${N1(snowY)}Z`;
    out.push(`<path d="${sd}" fill="${mix('#ffffff',d.light,0.3)}" opacity="${(0.55+0.4*cold).toFixed(2)}" clip-path="url(#${cid})"/>`);
    out.push(`<path d="${dd}" fill="${c.accent}" opacity="${(0.05+0.05*L).toFixed(2)}"/>`);
  }
  out.push(`<line x1="0" y1="${N1(300-((s.key==='WINTER')?110:60))}" x2="512" y2="${N1(300-((s.key==='WINTER')?110:60))}" stroke="${c.accent}" stroke-width="1" stroke-dasharray="6 6" opacity="0.5"/>`);
  out.push(txt(28,44,'SNOW LINE  ·  '+s.key,{f:readable(mix(c.bg,d.sky,0.95),'#000000','#ffffff'),s:10,ls:3,op:0.85}));
  out.push(chip(c,484,44,c.accent,'end'));
  out.push(plate(c,mix(c.bg,'#ffffff',0.86),474));return wrap(out.join(''),c.bg);}},

{id:'equinox_scale',name:'Light Against Dark',fam:'SEASON',tier:1,
 note:'a beam weighing the hours of day against the hours of night',
 params:[{k:'pans',l:'Pans',t:'select',o:['dish','box','ring'],d:'dish'},
         {k:'grains',l:'Counters',t:'range',min:6,max:40,d:22},
         {k:'post',l:'Post',t:'toggle',d:true}],
 // varies: counter scatter is the token's own, the tilt is the season and latitude
 render(p,c){
  const h=hourOf(c),d=daylight(h),g=geoOf(c),s=seasonOf(c),r=R(c,'eq'),out=[];
  const amp=clamp(Math.abs(g.lat)/90,0,1)*7.4;
  const dayH=clamp(12+Math.sin(((s.m-2.6)/12)*Math.PI*2)*(g.lat>=0?amp:-amp),4.2,19.8);
  const tilt=clamp((dayH-12)*2.6,-22,22);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.far,0.16)}"/>`);
  const cx=256,py=180;
  if(p.post!==false){
    out.push(`<path d="M${cx-40} 452L${cx-8} ${py+16}L${cx+8} ${py+16}L${cx+40} 452Z" fill="${mix(c.ink,d.far,0.15)}"/>`);
    out.push(`<rect x="${cx-72}" y="452" width="144" height="14" rx="4" fill="${c.ink}"/>`);}
  out.push(`<g transform="rotate(${N1(tilt)} ${cx} ${py})">`);
  out.push(`<line x1="${cx-170}" y1="${py}" x2="${cx+170}" y2="${py}" stroke="${c.ink}" stroke-width="5" stroke-linecap="round"/>`);
  const armY=py;
  [[-170,'#ffffff'],[170,'#000000']].forEach(([ox,tone2],si)=>{
    const px=cx+ox;
    out.push(`<line x1="${px}" y1="${armY}" x2="${px}" y2="${armY+64}" stroke="${c.ink}" stroke-width="1.5"/>`);
    const col=si===0?mix(c.bg,d.warm,0.7):mix(c.ink,'#050a18',0.55);
    if(p.pans==='box')out.push(`<rect x="${px-46}" y="${armY+64}" width="92" height="40" fill="${col}" stroke="${c.ink}" stroke-width="1.5"/>`);
    else if(p.pans==='ring')out.push(`<circle cx="${px}" cy="${armY+84}" r="42" fill="none" stroke="${col}" stroke-width="8"/>`);
    else out.push(`<path d="M${px-48} ${armY+64}A48 30 0 0 0 ${px+48} ${armY+64}Z" fill="${col}" stroke="${c.ink}" stroke-width="1.5"/>`);
    const ng=Math.round(clamp(p.grains||22,4,40)*(si===0?dayH/24:(24-dayH)/24)*2);
    for(let i=0;i<ng;i++){
      const x=px+(r()-0.5)*70,y=armY+70+r()*22;
      out.push(`<circle cx="${N1(x)}" cy="${N1(y)}" r="${(2+r()*4).toFixed(1)}" fill="${si===0?c.accent:mix(c.bg,c.ink,0.75)}" opacity="${(0.55+r()*0.45).toFixed(2)}"/>`);}
    out.push(txt(px,armY+130,si===0?dayH.toFixed(1)+'h LIGHT':(24-dayH).toFixed(1)+'h DARK',{f:c.ink,s:10,ls:2,an:'middle',op:0.8}));
  });
  out.push(`<circle cx="${cx}" cy="${py}" r="11" fill="${c.accent}"/>`);
  out.push('</g>');
  out.push(txt(28,44,s.key+'  ·  LAT '+g.lat.toFixed(1),{f:c.ink,s:10,ls:3,op:0.65}));
  out.push(chip(c,484,44,c.accent,'end'));
  out.push(plate(c,c.ink,486));return wrap(out.join(''),c.bg);}},

{id:'season_swatch',name:'Season Swatch',fam:'SEASON',tier:1,
 note:'a paint card for the exact light of that month at that hour',
 params:[{k:'chips',l:'Chips',t:'range',min:3,max:8,d:5},
         {k:'punch',l:'Punch hole',t:'toggle',d:true},
         {k:'codes',l:'Codes',t:'toggle',d:true}],
 // varies: chip mixes are seeded by token, the base pair is hour and season
 render(p,c){
  const h=hourOf(c),d=daylight(h),s=seasonOf(c),r=R(c,'ss'),out=[];
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.07)}"/>`);
  const cardX=96,cardY=52,cw=320,chh=414;
  out.push(`<rect x="${cardX+6}" y="${cardY+8}" width="${cw}" height="${chh}" rx="6" fill="${c.ink}" opacity="0.2"/>`);
  out.push(`<rect x="${cardX}" y="${cardY}" width="${cw}" height="${chh}" rx="6" fill="${mix(c.bg,'#ffffff',0.75)}" stroke="${c.ink}" stroke-width="1.2"/>`);
  const n=clamp(p.chips||5,2,8);
  const seasonTint=s.key==='SPRING'?mix(c.accent,'#ffffff',0.4):s.key==='SUMMER'?c.accent:s.key==='AUTUMN'?mix(c.accent,'#c9701c',0.45):mix(c.accent,'#9fb4ff',0.4);
  const top=cardY+64,ch2=(chh-104)/n;
  for(let i=0;i<n;i++){
    const t=i/(n-1||1);
    const col=mix(mix(d.sky,seasonTint,0.45),mix(d.warm,c.ink,0.3),t*0.85+r()*0.06);
    const y=top+i*ch2;
    out.push(`<rect x="${cardX+18}" y="${N1(y)}" width="${cw-36}" height="${N1(ch2-8)}" fill="${col}"/>`);
    const ink=readable(col,'#000000','#ffffff');
    if(p.codes!==false){
      out.push(txt(cardX+30,N1(y+22),(s.key.slice(0,2)+pad2(h)+'-'+pad3(c.token)+'-'+String(i+1)),{f:ink,s:11,ls:2,w:700,op:0.9}));
      out.push(txt(cardX+cw-30,N1(y+22),col.toUpperCase(),{f:ink,s:9,ls:1,an:'end',op:0.7}));}
    if(i===Math.min(n-1,Math.floor(d.height*n))){
      out.push(`<rect x="${cardX+18}" y="${N1(y)}" width="${cw-36}" height="${N1(ch2-8)}" fill="none" stroke="${c.bg}" stroke-width="3"/>`);
      out.push(txt(cardX+cw-30,N1(y+ch2-22),'KEPT HERE',{f:ink,s:9,ls:3,an:'end',op:0.85}));}
  }
  if(p.punch!==false)out.push(`<circle cx="${cardX+cw/2}" cy="${cardY+30}" r="11" fill="${mix(c.bg,c.ink,0.07)}" stroke="${c.ink}" stroke-width="1"/>`);
  out.push(txt(cardX+22,cardY+38,s.key,{f:c.ink,s:14,ls:4,w:700}));
  out.push(txt(cardX+cw-22,cardY+38,hhmm(c),{f:c.accent,s:13,ls:2,an:'end',w:700}));
  out.push(txt(28,44,MONTHS[s.m]+' '+pad2(domOf(c))+'  ·  '+d.key,{f:c.ink,s:10,ls:3,op:0.6}));
  out.push(txt(28,492,(NM(c)+'   '+META(c)).slice(0,62),{f:c.ink,s:9,ls:2,op:0.6}));
  out.push(txt(484,492,'NO '+pad3(c.token),{f:c.accent,s:11,ls:1,an:'end',w:700}));
  return wrap(out.join(''),c.bg);}},

// ======================================================= CLOCKWORK =========
{id:'analog_face',name:'The Face At That Minute',fam:'CLOCKWORK',tier:1,
 note:'hands set to the minute the memory was kept, and left there',
 params:[{k:'dial',l:'Dial',t:'select',o:['roman','arabic','baton'],d:'baton'},
         {k:'sweep',l:'Second hand',t:'toggle',d:true},
         {k:'patina',l:'Patina',t:'range',min:0,max:10,d:4}],
 // varies: case patina and the seconds bead come from the token, hands from keptAt
 render(p,c){
  const h=hourOf(c),m=minOf(c),d=daylight(h),r=R(c,'af'),out=[];
  const A=clockAngles(h,m);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.far,0.2)}"/>`);
  const cx=256,cy=246,R0=190;
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0+14}" fill="${mix(c.ink,d.light,0.2)}"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0+8}" fill="${shade(c.ink,-0.3)}"/>`);
  const face=mix(c.bg,d.light,0.35);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="${face}"/>`);
  const ink=readable(face,c.ink,c.bg);
  for(let i=0;i<60;i++){const a=(i/60)*Math.PI*2-Math.PI/2,maj=i%5===0;
    out.push(`<line x1="${N1(cx+Math.cos(a)*(R0-8))}" y1="${N1(cy+Math.sin(a)*(R0-8))}" x2="${N1(cx+Math.cos(a)*(R0-(maj?26:15)))}" y2="${N1(cy+Math.sin(a)*(R0-(maj?26:15)))}" stroke="${ink}" stroke-width="${maj?3:1}" opacity="${maj?0.95:0.5}"/>`);}
  for(let i=0;i<12;i++){const a=(i/12)*Math.PI*2-Math.PI/2;
    const lx=cx+Math.cos(a)*(R0-52),ly=cy+Math.sin(a)*(R0-52)+6;
    if(p.dial==='roman')out.push(txt(N1(lx),N1(ly),ROMAN[i],{f:ink,s:17,an:'middle',w:700,op:0.9}));
    else if(p.dial==='arabic')out.push(txt(N1(lx),N1(ly),String(i===0?12:i),{f:ink,s:19,an:'middle',w:700,op:0.9}));
    else out.push(`<rect x="${N1(lx-3)}" y="${N1(ly-16)}" width="6" height="20" rx="2" fill="${ink}" opacity="0.85" transform="rotate(${N1((i/12)*360)} ${N1(lx)} ${N1(ly-6)})"/>`);}
  out.push(txt(cx,cy-52,d.key,{f:c.accent,s:10,ls:4,an:'middle',op:0.75}));
  out.push(txt(cx,cy+72,'NO '+pad3(c.token),{f:ink,s:11,ls:3,an:'middle',op:0.6}));
  const hand=(ang,len,w,col)=>{const a=(ang-90)*Math.PI/180;
    const tipx=cx+Math.cos(a)*len,tipy=cy+Math.sin(a)*len;
    const bx=cx-Math.cos(a)*22,by=cy-Math.sin(a)*22;
    return `<line x1="${N1(bx)}" y1="${N1(by)}" x2="${N1(tipx)}" y2="${N1(tipy)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;};
  out.push(`<g opacity="0.2" transform="translate(3 4)">${hand(A.h,R0*0.55,9,'#000000')}${hand(A.m,R0*0.8,6,'#000000')}</g>`);
  out.push(hand(A.h,R0*0.55,9,ink));
  out.push(hand(A.m,R0*0.8,6,ink));
  if(p.sweep!==false){const sa=(c.token%60)*6;
    out.push(hand(sa,R0*0.86,2,c.accent));
    const a=(sa-90)*Math.PI/180;
    out.push(`<circle cx="${N1(cx+Math.cos(a)*R0*0.62)}" cy="${N1(cy+Math.sin(a)*R0*0.62)}" r="5" fill="${c.accent}"/>`);}
  out.push(`<circle cx="${cx}" cy="${cy}" r="8" fill="${c.accent}"/><circle cx="${cx}" cy="${cy}" r="3" fill="${ink}"/>`);
  const pat=clamp(p.patina==null?4:p.patina,0,10);
  for(let i=0;i<pat*9;i++){const a=r()*Math.PI*2,rr=Math.sqrt(r())*R0;
    out.push(`<circle cx="${N1(cx+Math.cos(a)*rr)}" cy="${N1(cy+Math.sin(a)*rr)}" r="${(0.5+r()*2.2).toFixed(2)}" fill="${c.ink}" opacity="${(0.02+r()*0.07).toFixed(2)}"/>`);}
  out.push(plate(c,c.ink,478));return wrap(out.join(''),c.bg);}},

{id:'escapement',name:'Escapement',fam:'CLOCKWORK',tier:1,
 note:'the tooth the pallet caught, counted out by the token number',
 params:[{k:'teeth',l:'Teeth',t:'range',min:15,max:40,d:24},
         {k:'jewel',l:'Jewels',t:'toggle',d:true},
         {k:'plate',l:'Plate finish',t:'select',o:['perlage','stripes','none'],d:'perlage'}],
 // varies: the caught tooth is the token modulo the tooth count, finish is seeded
 render(p,c){
  const h=hourOf(c),d=daylight(h),r=R(c,'esc'),out=[];
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.12)}"/>`);
  const cx=222,cy=262,R0=140,n=clamp(p.teeth||24,8,40);
  if(p.plate==='perlage')for(let y=40;y<480;y+=32){let dd='';
    for(let x=20;x<500;x+=32)dd+=`M${x+17} ${y}a17 17 0 1 0 -34 0a17 17 0 1 0 34 0`;
    out.push(`<path d="${dd}" fill="none" stroke="${c.ink}" stroke-width="0.6" opacity="0.1"/>`);}
  if(p.plate==='stripes')for(let x=-40;x<560;x+=16)
    out.push(`<line x1="${x}" y1="0" x2="${x+120}" y2="512" stroke="${c.ink}" stroke-width="5" opacity="0.06"/>`);
  const caught=c.token%n;
  let dd='';
  for(let i=0;i<n;i++){
    const a0=(i/n)*Math.PI*2,a1=((i+0.55)/n)*Math.PI*2,a2=((i+1)/n)*Math.PI*2;
    const p0=[cx+Math.cos(a0)*R0,cy+Math.sin(a0)*R0];
    const p1=[cx+Math.cos(a1)*(R0-26),cy+Math.sin(a1)*(R0-26)];
    const p2=[cx+Math.cos(a2)*R0,cy+Math.sin(a2)*R0];
    dd+=(i?'L':'M')+N1(p0[0])+' '+N1(p0[1])+'L'+N1(p1[0])+' '+N1(p1[1])+'L'+N1(p2[0])+' '+N1(p2[1]);
  }
  out.push(`<path d="${dd}Z" fill="${mix(c.ink,d.light,0.28)}" stroke="${shade(c.ink,-0.3)}" stroke-width="1.4"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0-48}" fill="${mix(c.bg,c.ink,0.12)}"/>`);
  for(let i=0;i<6;i++){const a=(i/6)*Math.PI*2+0.3;
    out.push(`<line x1="${N1(cx+Math.cos(a)*18)}" y1="${N1(cy+Math.sin(a)*18)}" x2="${N1(cx+Math.cos(a)*(R0-50))}" y2="${N1(cy+Math.sin(a)*(R0-50))}" stroke="${mix(c.ink,d.light,0.28)}" stroke-width="9"/>`);}
  const ca=(caught/n)*Math.PI*2;
  const tx=cx+Math.cos(ca)*R0,ty=cy+Math.sin(ca)*R0;
  out.push(`<circle cx="${N1(tx)}" cy="${N1(ty)}" r="16" fill="${c.accent}" opacity="0.28"/>`);
  const fx=402,fy=200;
  out.push(`<g transform="rotate(${N1(-12+ (caught/n)*24)} ${fx} ${fy})">`);
  out.push(`<path d="M${fx} ${fy}L${fx-96} ${fy+58}L${fx-88} ${fy+74}L${fx+6} ${fy+18}Z" fill="${mix(c.ink,d.light,0.4)}"/>`);
  out.push(`<path d="M${fx} ${fy}L${fx-70} ${fy+126}L${fx-56} ${fy+134}L${fx+12} ${fy+14}Z" fill="${mix(c.ink,d.light,0.4)}"/>`);
  out.push(`<circle cx="${fx}" cy="${fy}" r="13" fill="${shade(c.ink,-0.2)}"/>`);
  if(p.jewel!==false){out.push(`<circle cx="${fx}" cy="${fy}" r="6" fill="${c.accent}"/>`);
    out.push(`<rect x="${fx-92}" y="${fy+56}" width="12" height="18" rx="3" fill="${c.accent}" opacity="0.9"/>`);
    out.push(`<rect x="${fx-64}" y="${fy+120}" width="12" height="18" rx="3" fill="${c.accent}" opacity="0.9"/>`);}
  out.push('</g>');
  out.push(`<circle cx="${cx}" cy="${cy}" r="12" fill="${shade(c.ink,-0.25)}"/>`);
  if(p.jewel!==false)out.push(`<circle cx="${cx}" cy="${cy}" r="6" fill="${c.accent}"/>`);
  out.push(txt(28,44,'TOOTH '+(caught+1)+' OF '+n+'  ·  '+hhmm(c),{f:c.ink,s:11,ls:3,w:700}));
  out.push(plate(c,c.ink,466));return wrap(out.join(''),c.bg);}},

{id:'gear_train',name:'Gear Train',fam:'CLOCKWORK',tier:1,
 note:'a train geared so the last wheel turns once for the kept hour',
 params:[{k:'stages',l:'Stages',t:'range',min:2,max:5,d:4},
         {k:'style',l:'Wheels',t:'select',o:['spoked','solid','skeleton'],d:'spoked'},
         {k:'labels',l:'Tooth counts',t:'toggle',d:true}],
 // varies: tooth counts and wheel placement come from the token, phase from the hour
 render(p,c){
  const h=hourOf(c),m=minOf(c),d=daylight(h),r=R(c,'gt'),out=[];
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.1)}"/>`);
  const ns=clamp(p.stages||4,1,5);
  let x=118,y=180,rad=86;
  const metal=mix(c.ink,d.light,0.3);
  for(let i=0;i<ns;i++){
    const teeth=10+((hashStr('t'+c.seed+c.token+i)%22));
    const phase=((h+m/60)/24)*Math.PI*2*(i%2?-1:1)*(i+1);
    let dd='';
    for(let k=0;k<teeth;k++){
      const a0=(k/teeth)*Math.PI*2+phase,a1=((k+0.38)/teeth)*Math.PI*2+phase;
      const a2=((k+0.5)/teeth)*Math.PI*2+phase,a3=((k+0.88)/teeth)*Math.PI*2+phase;
      dd+=(k?'L':'M')+N1(x+Math.cos(a0)*rad)+' '+N1(y+Math.sin(a0)*rad);
      dd+='L'+N1(x+Math.cos(a1)*(rad+9))+' '+N1(y+Math.sin(a1)*(rad+9));
      dd+='L'+N1(x+Math.cos(a2)*(rad+9))+' '+N1(y+Math.sin(a2)*(rad+9));
      dd+='L'+N1(x+Math.cos(a3)*rad)+' '+N1(y+Math.sin(a3)*rad);
    }
    const last=(i===ns-1);
    out.push(`<path d="${dd}Z" fill="${last?c.accent:metal}" stroke="${shade(c.ink,-0.3)}" stroke-width="1.2"/>`);
    if(p.style!=='solid'){
      out.push(`<circle cx="${N1(x)}" cy="${N1(y)}" r="${N1(rad*0.62)}" fill="${mix(c.bg,c.ink,0.1)}"/>`);
      const sp=p.style==='skeleton'?3:5;
      for(let k=0;k<sp;k++){const a=(k/sp)*Math.PI*2+phase;
        out.push(`<line x1="${N1(x+Math.cos(a)*rad*0.2)}" y1="${N1(y+Math.sin(a)*rad*0.2)}" x2="${N1(x+Math.cos(a)*rad*0.68)}" y2="${N1(y+Math.sin(a)*rad*0.68)}" stroke="${last?c.accent:metal}" stroke-width="${p.style==='skeleton'?7:11}" stroke-linecap="round"/>`);}
    }
    out.push(`<circle cx="${N1(x)}" cy="${N1(y)}" r="${N1(rad*0.16)}" fill="${shade(c.ink,-0.3)}"/>`);
    out.push(`<circle cx="${N1(x)}" cy="${N1(y)}" r="${N1(rad*0.08)}" fill="${c.accent}"/>`);
    if(p.labels!==false)out.push(txt(N1(x),N1(y+rad+22),String(teeth)+'T',{f:c.ink,s:10,ls:1,an:'middle',op:0.6}));
    const nrad=Math.max(30,rad*(0.58+r()*0.3));
    const ang=(i%2?0.7:-0.62)+ (r()-0.5)*0.3;
    x=x+Math.cos(ang)*(rad+nrad+6);
    y=y+Math.sin(ang)*(rad+nrad+6);
    x=clamp(x,70,442);y=clamp(y,80,380);
    rad=nrad;
  }
  out.push(txt(28,44,'TRAIN OF '+ns+'  ·  ONE TURN PER '+hhmm(c),{f:c.ink,s:10,ls:3,op:0.7}));
  out.push(plate(c,c.ink,466));return wrap(out.join(''),c.bg);}},

{id:'split_flap_hour',name:'Split Flap',fam:'CLOCKWORK',tier:1,
 note:'the board settled on the hour and never turned again',
 params:[{k:'rows',l:'Rows',t:'range',min:2,max:5,d:3},
         {k:'gap',l:'Card gap',t:'range',min:2,max:12,d:6},
         {k:'seam',l:'Centre seam',t:'toggle',d:true}],
 // varies: the message rows carry the token and its own name, colours per token
 render(p,c){
  const h=hourOf(c),d=daylight(h),out=[];
  const rows=clamp(p.rows||3,1,5);
  const msgs=[hhmm(c),NM(c),(c.place||'KEPT').toUpperCase(),'NO '+pad3(c.token),(c.date||'').toUpperCase()].filter((s2,i)=>i<rows);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.7)}"/>`);
  const cols=10,cw=44,gap=clamp(p.gap==null?6:p.gap,0,12),chh=62;
  const totH=rows*(chh+gap)-gap;
  const ox=(512-cols*(cw+3))/2;
  let oy=(512-totH)/2-16;
  msgs.forEach((row,ri2)=>{
    const chars=String(row||'').slice(0,cols).padStart(Math.floor((cols+String(row||'').slice(0,cols).length)/2),' ').padEnd(cols,' ');
    for(let i=0;i<cols;i++){
      const x=ox+i*(cw+3),ch2=chars[i]||' ';
      const on=ch2!==' ';
      const card=on?mix(c.ink,d.far,0.16):shade(c.ink,-0.35);
      out.push(`<rect x="${N1(x)}" y="${N1(oy)}" width="${cw}" height="${chh}" rx="4" fill="${card}"/>`);
      out.push(`<rect x="${N1(x)}" y="${N1(oy)}" width="${cw}" height="${N1(chh/2)}" rx="4" fill="#ffffff" opacity="0.05"/>`);
      const col=ri2===0?c.accent:mix(c.bg,d.light,0.7);
      if(on)out.push(`<text x="${N1(x+cw/2)}" y="${N1(oy+chh*0.72)}" font-family="ui-monospace,Menlo,monospace" font-size="34" font-weight="700" fill="${col}" text-anchor="middle">${esc(ch2)}</text>`);
      if(p.seam!==false)out.push(`<line x1="${N1(x)}" y1="${N1(oy+chh/2)}" x2="${N1(x+cw)}" y2="${N1(oy+chh/2)}" stroke="${c.bg}" stroke-width="1.2" opacity="0.3"/>`);
    }
    oy+=chh+gap;
  });
  out.push(`<rect x="${N1(ox-14)}" y="${N1((512-totH)/2-30)}" width="${N1(cols*(cw+3)+28)}" height="${N1(totH+28)}" fill="none" stroke="${mix(c.bg,d.light,0.5)}" stroke-width="2" opacity="0.35" rx="6"/>`);
  out.push(txt(28,50,'ARRIVED  ·  '+d.key,{f:mix(c.bg,d.light,0.7),s:10,ls:4,op:0.8}));
  out.push(txt(484,50,META(c).slice(0,34),{f:mix(c.bg,d.light,0.6),s:9,ls:2,an:'end',op:0.7}));
  out.push(txt(28,478,'NO '+pad3(c.token),{f:c.accent,s:12,ls:2,w:700}));
  return wrap(out.join(''),c.bg);}},

{id:'metronome',name:'Metronome',fam:'CLOCKWORK',tier:1,
 note:'the weight set to a tempo the token chose, arm stopped on the hour',
 params:[{k:'bpm',l:'Scale top',t:'range',min:120,max:240,d:208},
         {k:'case',l:'Case',t:'select',o:['timber','lacquer','ink'],d:'timber'},
         {k:'bell',l:'Bell',t:'toggle',d:true}],
 // varies: the tempo is derived from the token, the arm angle from the hour
 render(p,c){
  const h=hourOf(c),m=minOf(c),d=daylight(h),r=R(c,'mt'),out=[];
  const top=clamp(p.bpm||208,80,260);
  const bpm=40+(c.token*7)%(top-40);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.far,0.2)}"/>`);
  const body=p.case==='lacquer'?mix(c.accent,c.ink,0.55):p.case==='ink'?shade(c.ink,-0.35):mix(c.ink,'#8a5a2b',0.5);
  const apex=[256,84],bl=[152,452],br=[360,452];
  out.push(`<path d="M${apex[0]} ${apex[1]}L${br[0]} ${br[1]}L${bl[0]} ${bl[1]}Z" fill="${body}"/>`);
  out.push(`<path d="M${apex[0]} ${apex[1]}L${br[0]} ${br[1]}L${256} ${br[1]}Z" fill="#000000" opacity="0.16"/>`);
  out.push(`<path d="M${apex[0]+2} ${apex[1]+24}L${br[0]-22} ${br[1]-14}L${bl[0]+22} ${br[1]-14}Z" fill="${shade(body,-0.35)}"/>`);
  const sy0=140,sy1=420;
  for(let i=0;i<=14;i++){
    const t=i/14,y=sy0+t*(sy1-sy0),w=16+t*24;
    out.push(`<line x1="${N1(256-w)}" y1="${N1(y)}" x2="${N1(256-w+10)}" y2="${N1(y)}" stroke="${mix(c.bg,'#ffffff',0.7)}" stroke-width="${i%2?1:2}" opacity="0.8"/>`);
    if(i%2===0)out.push(txt(N1(256-w-6),N1(y)+3,String(Math.round(top-(top-40)*t)),{f:mix(c.bg,'#ffffff',0.7)  ,s:8,an:'end',op:0.7}));}
  const ang=clamp((h/24-0.5)*54,-27,27)+ (m/60-0.5)*6;
  out.push(`<g transform="rotate(${N1(ang)} 256 440)">`);
  out.push(`<line x1="256" y1="440" x2="256" y2="70" stroke="${mix(c.bg,'#ffffff',0.85)}" stroke-width="5"/>`);
  const wy=sy0+((top-bpm)/(top-40))*(sy1-sy0);
  out.push(`<rect x="234" y="${N1(wy-18)}" width="44" height="34" rx="4" fill="${c.accent}"/>`);
  out.push(`<rect x="234" y="${N1(wy-18)}" width="44" height="9" rx="4" fill="#ffffff" opacity="0.25"/>`);
  out.push(`<circle cx="256" cy="70" r="7" fill="${mix(c.bg,'#ffffff',0.85)}"/>`);
  out.push('</g>');
  out.push(`<circle cx="256" cy="440" r="9" fill="${shade(body,-0.5)}"/>`);
  if(p.bell!==false){out.push(`<circle cx="${bl[0]+22}" cy="${br[1]-40}" r="14" fill="${c.accent}" opacity="0.9"/>`);
    out.push(txt(bl[0]+22,br[1]-36,String((c.token%4)+2),{f:body,s:12,an:'middle',w:700}));}
  for(let i=0;i<50;i++)out.push(`<line x1="${N1(160+r()*192)}" y1="${N1(120+r()*320)}" x2="${N1(160+r()*192)}" y2="${N1(120+r()*320)}" stroke="#ffffff" stroke-width="0.6" opacity="${(0.02+r()*0.05).toFixed(2)}"/>`);
  out.push(txt(28,44,bpm+' BPM  ·  '+hhmm(c),{f:c.ink,s:11,ls:3,w:700}));
  out.push(plate(c,c.ink,478));return wrap(out.join(''),c.bg);}},

{id:'water_clock',name:'Water Clock',fam:'CLOCKWORK',tier:1,
 note:'a vessel emptied to the level the hour called for',
 params:[{k:'marks',l:'Marks',t:'range',min:6,max:24,d:12},
         {k:'drip',l:'Drips',t:'range',min:0,max:14,d:6},
         {k:'bowl',l:'Vessel',t:'select',o:['cone','jar','column'],d:'cone'}],
 // varies: drip placement and vessel wear are seeded, the level is the hour
 render(p,c){
  const h=hourOf(c),m=minOf(c),d=daylight(h),r=R(c,'wc'),out=[];
  const t=clamp((h+m/60)/24,0,1);
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.far,0.24)}"/>`);
  const top=132,bot=418,cx=256;
  const wAt=(y)=>{const u=(y-top)/(bot-top);
    if(p.bowl==='column')return 78;
    if(p.bowl==='jar')return 60+Math.sin(u*Math.PI)*46;
    return 108-u*62;};
  let left='';
  for(let y=bot;y>=top;y-=8)left+=`L${N1(cx-wAt(y))} ${N1(y)}`;
  let right='';
  for(let y=top;y<=bot;y+=8)right+=`L${N1(cx+wAt(y))} ${N1(y)}`;
  const shape=`M${N1(cx-wAt(top))} ${top}${right}${left}Z`;
  const cid=uid(c,'wcc');
  out.push(`<defs><clipPath id="${cid}"><path d="${shape}"/></clipPath></defs>`);
  out.push(`<path d="${shape}" fill="${mix(c.bg,d.light,0.2)}" opacity="0.4"/>`);
  const lvl=top+(bot-top)*t;
  out.push(`<rect x="${cx-120}" y="${N1(lvl)}" width="240" height="${N1(bot-lvl+4)}" fill="${mix(c.accent,d.sky,0.4)}" opacity="0.85" clip-path="url(#${cid})"/>`);
  out.push(`<ellipse cx="${cx}" cy="${N1(lvl)}" rx="${N1(wAt(lvl))}" ry="7" fill="${mix(c.accent,'#ffffff',0.4)}" opacity="0.8" clip-path="url(#${cid})"/>`);
  for(let i=0;i<26;i++){const y=lvl+6+r()*(bot-lvl);
    out.push(`<circle cx="${N1(cx+(r()-0.5)*2*wAt(y)*0.8)}" cy="${N1(y)}" r="${(0.8+r()*2.4).toFixed(1)}" fill="#ffffff" opacity="${(0.1+r()*0.3).toFixed(2)}" clip-path="url(#${cid})"/>`);}
  const nm2=clamp(p.marks||12,4,24);
  for(let i=1;i<nm2;i++){const y=top+(bot-top)*i/nm2;
    out.push(`<line x1="${N1(cx-wAt(y))}" y1="${N1(y)}" x2="${N1(cx-wAt(y)+16)}" y2="${N1(y)}" stroke="${c.ink}" stroke-width="1.2" opacity="0.6"/>`);
    out.push(txt(N1(cx-wAt(y)-8),N1(y)+3,pad2(Math.round(24*i/nm2)),{f:c.ink,s:8,an:'end',op:0.55}));}
  out.push(`<path d="${shape}" fill="none" stroke="${c.ink}" stroke-width="2.4"/>`);
  out.push(`<rect x="${cx-96}" y="${top-18}" width="192" height="18" rx="4" fill="${c.ink}"/>`);
  const nd=clamp(p.drip==null?6:p.drip,0,14);
  for(let i=0;i<nd;i++){const y=top-40-r()*70;
    out.push(`<ellipse cx="${N1(cx+(r()-0.5)*10)}" cy="${N1(y)}" rx="3" ry="5" fill="${mix(c.accent,d.sky,0.4)}" opacity="${(0.4+r()*0.6).toFixed(2)}"/>`);}
  out.push(`<rect x="${cx-24}" y="60" width="48" height="26" rx="4" fill="${shade(c.ink,-0.2)}"/>`);
  out.push(`<rect x="${cx-90}" y="${bot}" width="180" height="16" rx="4" fill="${c.ink}"/>`);
  out.push(txt(28,44,'RUN OUT TO '+hhmm(c),{f:c.ink,s:11,ls:3,w:700}));
  out.push(plate(c,c.ink,470));return wrap(out.join(''),c.bg);}},

{id:'pendulum_trace',name:'Pendulum Trace',fam:'CLOCKWORK',tier:1,
 note:'the figure two pendulums drew while the memory was being made',
 params:[{k:'turns',l:'Turns',t:'range',min:6,max:40,d:22},
         {k:'decay',l:'Decay',t:'range',min:0,max:10,d:5},
         {k:'ghost',l:'Ghost pass',t:'toggle',d:true}],
 // varies: the frequency pair is drawn from the token, damping from the hour
 render(p,c){
  const h=hourOf(c),d=daylight(h),out=[];
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.far,0.18)}"/>`);
  const cx=256,cy=252,A=176;
  const f1=2+(hashStr('f1'+c.seed+c.token)%7);
  const f2=2+(hashStr('f2'+c.seed+c.token)%9);
  const ph=(h/24)*Math.PI*2;
  const dec=clamp(p.decay==null?5:p.decay,0,10)/2400;
  const turns=clamp(p.turns||22,3,40);
  const steps=Math.min(1100,turns*44);
  const build=(off,scale)=>{
    let dd='';
    for(let i=0;i<=steps;i++){
      const t=i/steps*turns*Math.PI*2;
      const e=Math.exp(-dec*i);
      const x=cx+Math.sin(t*f1/4+ph+off)*A*e*scale;
      const y=cy+Math.sin(t*f2/4+off*0.5)*A*e*scale*0.92;
      dd+=(i?'L':'M')+N1(x)+' '+N1(y);
    }
    return dd;};
  if(p.ghost!==false)out.push(`<path d="${build(0.35,1.04)}" fill="none" stroke="${c.ink}" stroke-width="0.7" opacity="0.22"/>`);
  out.push(`<path d="${build(0,1)}" fill="none" stroke="${c.accent}" stroke-width="1" opacity="0.9"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${A+22}" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.25"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="4" fill="${c.ink}"/>`);
  out.push(txt(28,44,'RATIO '+f1+':'+f2+'  ·  '+hhmm(c),{f:c.ink,s:11,ls:3,w:700}));
  out.push(txt(484,44,'DAMPING '+(dec*2400).toFixed(1),{f:c.ink,s:9,ls:2,an:'end',op:0.55}));
  out.push(plate(c,c.ink,470));return wrap(out.join(''),c.bg);}},

{id:'tick_ring',name:'Tick Ring',fam:'CLOCKWORK',tier:1,
 note:'every minute of the hour on the outside, every hour of the day within',
 params:[{k:'inner',l:'Inner ring',t:'select',o:['hours','months','none'],d:'hours'},
         {k:'fill',l:'Fill elapsed',t:'toggle',d:true},
         {k:'text',l:'Ring text',t:'toggle',d:true}],
 // varies: the elapsed arcs are the token's own hour and minute
 render(p,c){
  const h=hourOf(c),m=minOf(c),d=daylight(h),out=[];
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.sky,0.22)}"/>`);
  const cx=256,cy=248,R0=200,R1=150,R2=104;
  for(let i=0;i<60;i++){
    const a=(i/60)*Math.PI*2-Math.PI/2,past=i<=m;
    const len=i%5===0?22:12;
    out.push(`<line x1="${N1(cx+Math.cos(a)*R0)}" y1="${N1(cy+Math.sin(a)*R0)}" x2="${N1(cx+Math.cos(a)*(R0-len))}" y2="${N1(cy+Math.sin(a)*(R0-len))}" stroke="${past?c.accent:c.ink}" stroke-width="${i%5===0?2.6:1.1}" opacity="${past?0.95:0.32}"/>`);}
  if(p.fill!==false){
    const a1=(m/60)*Math.PI*2-Math.PI/2;
    const lg=m/60>0.5?1:0;
    out.push(`<path d="M${cx} ${N1(cy-R0+26)}A${R0-26} ${R0-26} 0 ${lg} 1 ${N1(cx+Math.cos(a1)*(R0-26))} ${N1(cy+Math.sin(a1)*(R0-26))}" fill="none" stroke="${c.accent}" stroke-width="6" opacity="0.5" stroke-linecap="round"/>`);}
  if(p.inner!=='none'){
    const n=p.inner==='months'?12:24;
    const cur=p.inner==='months'?monOf(c):h;
    for(let i=0;i<n;i++){
      const a=(i/n)*Math.PI*2-Math.PI/2,past=i<=cur;
      const dk=p.inner==='months'?daylight(12):daylight(i);
      out.push(`<line x1="${N1(cx+Math.cos(a)*R1)}" y1="${N1(cy+Math.sin(a)*R1)}" x2="${N1(cx+Math.cos(a)*(R1-26))}" y2="${N1(cy+Math.sin(a)*(R1-26))}" stroke="${i===cur?c.accent:mix(c.ink,dk.sky,0.4)}" stroke-width="${i===cur?7:4}" opacity="${past?0.9:0.3}" stroke-linecap="round"/>`);
      if(i%(n/6)===0)out.push(txt(N1(cx+Math.cos(a)*(R1+16)),N1(cy+Math.sin(a)*(R1+16))+4,p.inner==='months'?MONTHS[i]:pad2(i),{f:c.ink,s:8,an:'middle',op:0.5}));}
  }
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R2}" fill="${mix(c.bg,d.light,0.28)}" stroke="${c.ink}" stroke-width="1.5"/>`);
  out.push(txt(cx,cy+6,hhmm(c),{f:c.ink,s:44,an:'middle',w:700,ls:2}));
  out.push(txt(cx,cy+30,d.key,{f:c.accent,s:11,an:'middle',ls:4}));
  out.push(txt(cx,cy-34,'NO '+pad3(c.token),{f:c.ink,s:10,an:'middle',ls:3,op:0.55}));
  if(p.text!==false)out.push(txt(28,44,(m+1)+' MINUTES INTO THE HOUR',{f:c.ink,s:10,ls:3,op:0.6}));
  out.push(plate(c,c.ink,482));return wrap(out.join(''),c.bg);}},

{id:'chronograph',name:'Chronograph',fam:'CLOCKWORK',tier:1,
 note:'three subdials that between them hold the whole timestamp',
 params:[{k:'layout',l:'Layout',t:'select',o:['tri','bi','stack'],d:'tri'},
         {k:'tach',l:'Tachymeter',t:'toggle',d:true},
         {k:'lume',l:'Lume',t:'toggle',d:true}],
 // varies: pusher positions and lume tint from the token, hands from keptAt
 render(p,c){
  const h=hourOf(c),m=minOf(c),d=daylight(h),r=R(c,'chr'),out=[];
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,d.far,0.24)}"/>`);
  const cx=256,cy=252,R0=196;
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0+12}" fill="${shade(c.ink,-0.28)}"/>`);
  const face=mix(c.bg,d.light,0.22);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="${face}"/>`);
  const ink=readable(face,c.ink,c.bg);
  if(p.tach!==false){
    out.push(`<circle cx="${cx}" cy="${cy}" r="${R0-4}" fill="none" stroke="${c.accent}" stroke-width="26" opacity="0.12"/>`);
    for(let i=0;i<36;i++){const a=(i/36)*Math.PI*2-Math.PI/2;
      out.push(`<line x1="${N1(cx+Math.cos(a)*(R0-4))}" y1="${N1(cy+Math.sin(a)*(R0-4))}" x2="${N1(cx+Math.cos(a)*(R0-16))}" y2="${N1(cy+Math.sin(a)*(R0-16))}" stroke="${ink}" stroke-width="0.9" opacity="0.4"/>`);
      if(i%6===0)out.push(txt(N1(cx+Math.cos(a)*(R0-30)),N1(cy+Math.sin(a)*(R0-30))+3,String(60+i*10),{f:ink,s:7,an:'middle',op:0.5}));}}
  const subs=p.layout==='bi'?[[cx-88,cy,'HOUR',h,24],[cx+88,cy,'MIN',m,60]]
    :p.layout==='stack'?[[cx,cy-78,'HOUR',h,24],[cx,cy+16,'MIN',m,60],[cx,cy+110,'TOKEN',c.token%60,60]]
    :[[cx-88,cy+10,'HOUR',h,24],[cx+88,cy+10,'MIN',m,60],[cx,cy+96,'NO',c.token%60,60]];
  subs.forEach((s2)=>{
    const [sx,sy,lab,val,mx]=s2;
    const sr=52;
    out.push(`<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${shade(face,-0.1)}" stroke="${ink}" stroke-width="1" opacity="0.95"/>`);
    for(let i=0;i<mx;i+=(mx===24?2:5)){const a=(i/mx)*Math.PI*2-Math.PI/2;
      out.push(`<line x1="${N1(sx+Math.cos(a)*(sr-4))}" y1="${N1(sy+Math.sin(a)*(sr-4))}" x2="${N1(sx+Math.cos(a)*(sr-11))}" y2="${N1(sy+Math.sin(a)*(sr-11))}" stroke="${ink}" stroke-width="1" opacity="0.55"/>`);}
    const a=((val%mx)/mx)*Math.PI*2-Math.PI/2;
    out.push(`<line x1="${N1(sx-Math.cos(a)*10)}" y1="${N1(sy-Math.sin(a)*10)}" x2="${N1(sx+Math.cos(a)*(sr-14))}" y2="${N1(sy+Math.sin(a)*(sr-14))}" stroke="${c.accent}" stroke-width="2.6" stroke-linecap="round"/>`);
    out.push(`<circle cx="${sx}" cy="${sy}" r="4" fill="${ink}"/>`);
    out.push(txt(sx,sy-20,lab,{f:ink,s:8,ls:2,an:'middle',op:0.6}));
  });
  out.push(txt(cx,cy-104,NM(c).slice(0,18),{f:ink,fam:'s',w:700,s:fit(NM(c).slice(0,18),200,0.58,20),an:'middle'}));
  out.push(txt(cx,cy-84,META(c).slice(0,28),{f:ink,s:8,ls:2,an:'middle',op:0.55}));
  if(p.lume!==false){for(let i=0;i<12;i++){const a=(i/12)*Math.PI*2-Math.PI/2;
    out.push(`<circle cx="${N1(cx+Math.cos(a)*(R0-44))}" cy="${N1(cy+Math.sin(a)*(R0-44))}" r="5" fill="${mix(c.accent,d.light,0.5)}" opacity="0.85"/>`);}}
  const pk=(hashStr('pk'+c.seed+c.token)%20)-10;
  out.push(`<rect x="${cx+R0+4}" y="${N1(cy-58+pk)}" width="16" height="22" rx="4" fill="${shade(c.ink,-0.2)}"/>`);
  out.push(`<rect x="${cx+R0+4}" y="${N1(cy+36+pk)}" width="16" height="22" rx="4" fill="${shade(c.ink,-0.2)}"/>`);
  out.push(`<rect x="${cx+R0+2}" y="${N1(cy-12)}" width="20" height="26" rx="5" fill="${c.accent}"/>`);
  for(let i=0;i<30;i++)out.push(`<circle cx="${N1(cx+(r()-0.5)*2*R0*0.9)}" cy="${N1(cy+(r()-0.5)*2*R0*0.9)}" r="${(0.4+r()*1.4).toFixed(2)}" fill="${ink}" opacity="${(0.02+r()*0.05).toFixed(2)}"/>`);
  out.push(txt(28,44,hhmm(c)+' UTC',{f:c.ink,s:11,ls:3,w:700}));
  out.push(txt(484,44,'NO '+pad3(c.token),{f:c.accent,s:11,ls:2,an:'end',w:700}));
  out.push(txt(28,492,(NM(c)+'   '+META(c)).slice(0,60),{f:c.ink,s:9,ls:2,op:0.55}));
  return wrap(out.join(''),c.bg);}},

{id:'movement_plate',name:'Movement Plate',fam:'CLOCKWORK',tier:1,
 note:'the back of the mechanism, one jewel for every claim made',
 params:[{k:'jewels',l:'Max jewels',t:'range',min:6,max:36,d:21},
         {k:'finish',l:'Finish',t:'select',o:['geneva','perlage','frosted'],d:'geneva'},
         {k:'balance',l:'Balance wheel',t:'toggle',d:true}],
 // varies: jewel count follows the claims and token, bridge shapes are seeded
 render(p,c){
  const h=hourOf(c),d=daylight(h),r=R(c,'mp'),out=[];
  out.push(`<rect width="512" height="512" fill="${mix(c.bg,c.ink,0.16)}"/>`);
  const cx=256,cy=252,R0=204;
  const metal=mix(c.ink,d.light,0.34);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="${metal}" stroke="${shade(c.ink,-0.3)}" stroke-width="2"/>`);
  const cid=uid(c,'mpc');
  out.push(`<defs><clipPath id="${cid}"><circle cx="${cx}" cy="${cy}" r="${R0-2}"/></clipPath></defs>`);
  out.push(`<g clip-path="url(#${cid})">`);
  if(p.finish==='geneva')for(let y=-40;y<560;y+=22)
    out.push(`<rect x="0" y="${y}" width="512" height="11" fill="#ffffff" opacity="0.07"/>`);
  else if(p.finish==='perlage')for(let y=40;y<470;y+=18)for(let x=40;x<480;x+=18)
    out.push(`<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#ffffff" stroke-width="0.7" opacity="0.09"/>`);
  else for(let i=0;i<420;i++)
    out.push(`<circle cx="${N1(r()*512)}" cy="${N1(r()*512)}" r="${(0.5+r()*2).toFixed(2)}" fill="#ffffff" opacity="${(0.02+r()*0.06).toFixed(2)}"/>`);
  const bridge=(ax,ay,w,hgt,rot)=>{
    let dd=`M${N1(ax)} ${N1(ay)}`;
    const pts=8;
    for(let i=0;i<=pts;i++){const t=i/pts;
      dd+=`L${N1(ax+w*t)} ${N1(ay-Math.sin(t*Math.PI)*hgt*(0.5+r()*0.4))}`;}
    for(let i=pts;i>=0;i--){const t=i/pts;
      dd+=`L${N1(ax+w*t)} ${N1(ay+hgt*0.4+Math.sin(t*Math.PI)*hgt*0.3)}`;}
    return `<path d="${dd}Z" fill="${shade(metal,0.1)}" stroke="${shade(c.ink,-0.35)}" stroke-width="1.2" transform="rotate(${N1(rot)} ${N1(ax)} ${N1(ay)})"/>`;};
  out.push(bridge(90,200,240,74,-8+(hashStr('b1'+c.seed+c.token)%16)));
  out.push(bridge(140,360,220,58,4-(hashStr('b2'+c.seed+c.token)%14)));
  out.push('</g>');
  const claims=clamp(c.claims||((c.token%18)+3),1,clamp(p.jewels||21,4,36));
  for(let i=0;i<claims;i++){
    const a=(i/claims)*Math.PI*2+(h/24)*Math.PI*2,rr=54+((i*37)%3)*44;
    const x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;
    out.push(`<circle cx="${N1(x)}" cy="${N1(y)}" r="9" fill="${shade(c.ink,-0.35)}"/>`);
    out.push(`<circle cx="${N1(x)}" cy="${N1(y)}" r="6" fill="${c.accent}"/>`);
    out.push(`<circle cx="${N1(x-2)}" cy="${N1(y-2)}" r="2" fill="#ffffff" opacity="0.55"/>`);}
  if(p.balance!==false){
    const bx=cx+72,by=cy-56;
    out.push(`<circle cx="${bx}" cy="${by}" r="58" fill="none" stroke="${shade(metal,0.16)}" stroke-width="9"/>`);
    for(let i=0;i<4;i++){const a=(i/4)*Math.PI*2+(h/24)*Math.PI*2;
      out.push(`<line x1="${N1(bx)}" y1="${N1(by)}" x2="${N1(bx+Math.cos(a)*54)}" y2="${N1(by+Math.sin(a)*54)}" stroke="${shade(metal,0.16)}" stroke-width="5"/>`);}
    let sp='';
    for(let i=0;i<=120;i++){const t=i/120,a=t*Math.PI*8+(h/24)*Math.PI*2;
      sp+=(i?'L':'M')+N1(bx+Math.cos(a)*(6+t*40))+' '+N1(by+Math.sin(a)*(6+t*40));}
    out.push(`<path d="${sp}" fill="none" stroke="${c.accent}" stroke-width="1" opacity="0.85"/>`);
    out.push(`<circle cx="${bx}" cy="${by}" r="6" fill="${shade(c.ink,-0.3)}"/>`);}
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="none" stroke="${shade(c.ink,-0.4)}" stroke-width="3"/>`);
  out.push(txt(cx,468,claims+' JEWELS  ·  '+hhmm(c)+' UTC',{f:readable(mix(c.bg,c.ink,0.16),c.ink,c.bg),s:11,ls:3,an:'middle',w:700}));
  out.push(txt(cx,46,NM(c),{f:c.ink,fam:'s',w:700,s:fit(NM(c),330,0.56,24),an:'middle'}));
  out.push(txt(cx,492,META(c)+(META(c)?'  ·  ':'')+'NO '+pad3(c.token),{f:c.accent,s:9,ls:2,an:'middle',op:0.85}));
  return wrap(out.join(''),c.bg);}},
];
