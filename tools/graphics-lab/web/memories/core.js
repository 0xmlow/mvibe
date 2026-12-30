// MEMORIES renderer engine, browser prototype. Every direction from STYLE_DIRECTIONS.md.
// Each renderer: {id,name,fam,tier,note,params,render(p,c)} -> full SVG string, 512x512.
// c: {name,date,place,seed,token,wallet,claims,total,bg,ink,accent,photo,lum,rng}
export function hashStr(s){let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
export function RNG(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
export const ri=(r,a,b)=>a+Math.floor(r()*(b-a+1));
export const pick=(r,arr)=>arr[Math.floor(r()*arr.length)];
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const esc=s=>String(s||'').toWellFormed().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const FAM={m:"ui-monospace,Menlo,Consolas,monospace",s:"Georgia,serif",a:"Arial,Helvetica,sans-serif"};
export function txt(x,y,str,o={}){const f=o.f||'#000',s=o.s||14,fam=FAM[o.fam||'m'],w=o.w||400,ls=o.ls!=null?` letter-spacing="${o.ls}"`:'',an=o.an?` text-anchor="${o.an}"`:'',op=o.op!=null?` opacity="${o.op}"`:'',tr=o.rot?` transform="rotate(${o.rot} ${x} ${y})"`:'';
return `<text x="${x}" y="${y}" font-family="${fam}" font-size="${s}" font-weight="${w}" fill="${f}"${ls}${an}${op}${tr}>${esc(str)}</text>`;}
export function fit(str,maxW,perChar,cap){return Math.min(cap,maxW/Math.max(1,String(str).length)/perChar);}
export const wrap=(body,bg)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${bg?`<rect width="512" height="512" fill="${bg}"/>`:''}${body}</svg>`;
// luminance function: photo grid if present, else seeded generative field (the honest no-photo fallback)
export function lumFn(c){
  if(c.lum){const g=c.lum;return (u,v)=>{const x=clamp(Math.floor(u*g.w),0,g.w-1),y=clamp(Math.floor(v*g.h),0,g.h-1);return g.data[y*g.w+x]/255;};}
  const r=RNG((c.seed^0x9e3779b9)>>>0);const n=ri(r,3,5);const bl=[];for(let i=0;i<n;i++)bl.push({x:r(),y:r(),rd:0.12+r()*0.3,s:r()>0.35?1:-0.7});
  return (u,v)=>{let L=0.28+v*0.3;for(const b of bl){const d=Math.hypot(u-b.x,v-b.y);L+=b.s*Math.max(0,1-d/b.rd)*0.75;}return clamp(L,0,1);};
}
export function tornPath(x,y,w,rng,amp=5,seg=18){let d=`M${x} ${y}`;for(let i=1;i<=seg;i++){d+=` L${(x+w*i/seg).toFixed(1)} ${(y+(rng()-0.5)*2*amp).toFixed(1)}`;}return d;}
export function perfRow(x,y,n,gap,r,fill,vert){let s='';for(let i=0;i<n;i++)s+=`<circle cx="${vert?x:x+i*gap}" cy="${vert?y+i*gap:y}" r="${r}" fill="${fill}"/>`;return s;}
export function barcode(x,y,w,h,rng,fill){let s='',cx=x;while(cx<x+w){const bw=1+Math.floor(rng()*4);if(rng()>0.4)s+=`<rect x="${cx}" y="${y}" width="${bw}" height="${h}" fill="${fill}"/>`;cx+=bw+1;}return s;}
// mini bloom mark: compact version of the current engine, used as generative subject
export function bloom(rng,x,y,size,ink,accent){
  const n=ri(rng,3,5),cell=size/n,out=[];const acc={x:ri(rng,0,n-1),y:ri(rng,0,n-1)};
  for(let gy=0;gy<n;gy++)for(let gx=0;gx<Math.ceil(n/2);gx++){
    if(rng()<0.38)continue;const t=ri(rng,0,4);const fills=(gx===acc.x&&gy===acc.y)?accent:ink;
    const draw=(cx,cy)=>{const px=x+cx*cell,py=y+gy*cell,h=cell/2;
      if(t===0)out.push(`<circle cx="${px+h}" cy="${py+h}" r="${h*0.72}" fill="${fills}"/>`);
      else if(t===1)out.push(`<circle cx="${px+h}" cy="${py+h}" r="${h*0.68}" fill="none" stroke="${fills}" stroke-width="${Math.max(2,cell*0.13)}"/>`);
      else if(t===2)out.push(`<path d="M${px} ${py+cell} A${cell} ${cell} 0 0 1 ${px+cell} ${py}L${px+cell} ${py+cell}Z" fill="${fills}"/>`);
      else if(t===3)out.push(`<rect x="${px+cell*0.14}" y="${py+cell*0.14}" width="${cell*0.72}" height="${cell*0.72}" fill="${fills}"/>`);
      else out.push(`<path d="M${px+h} ${py}Q${px+h*1.16} ${py+h*0.84} ${px+cell} ${py+h}Q${px+h*1.16} ${py+h*1.16} ${px+h} ${py+cell}Q${px+h*0.84} ${py+h*1.16} ${px} ${py+h}Q${px+h*0.84} ${py+h*0.84} ${px+h} ${py}Z" fill="${fills}"/>`);};
    draw(gx,gy);draw(n-1-gx,gy);
  }
  return out.join('');
}
// identicon from wallet
export function identicon(wallet,x,y,size,n,ink,accent){
  const h=hashStr((wallet||'0x0').toLowerCase());const r=RNG(h);const cell=size/n,out=[];const ai=ri(r,0,n*n-1);let k=0;
  for(let gy=0;gy<n;gy++)for(let gx=0;gx<Math.ceil(n/2);gx++){const on=r()>0.5;k++;
    if(!on)continue;const f=(gy*n+gx===ai)?accent:ink;
    out.push(`<rect x="${x+gx*cell}" y="${y+gy*cell}" width="${cell}" height="${cell}" fill="${f}"/>`);
    if(gx!==n-1-gx)out.push(`<rect x="${x+(n-1-gx)*cell}" y="${y+gy*cell}" width="${cell}" height="${cell}" fill="${f}"/>`);}
  return out.join('');
}
export function ringText(id,cx,cy,r,str,o={}){return `<defs><path id="${id}" d="M ${cx-r} ${cy} a ${r} ${r} 0 1 1 ${2*r} 0 a ${r} ${r} 0 1 1 ${-2*r} 0"/></defs><text font-family="${FAM.m}" font-size="${o.s||11}" letter-spacing="${o.ls||3}" fill="${o.f||'#000'}"><textPath href="#${id}">${esc(str)}</textPath></text>`;}
// vector emoji glyphs, original geometry
export const GLYPHS={
 eye:(x,y,s,f,f2)=>`<g transform="translate(${x} ${y}) scale(${s/24})"><path d="M12 4C6 4 1.6 9 0 12c1.6 3 6 8 12 8s10.4-5 12-8c-1.6-3-6-8-12-8Z" fill="${f}"/><circle cx="12" cy="12" r="5.2" fill="${f2||'#fff'}"/><circle cx="12" cy="12" r="2.6" fill="${f}"/></g>`,
 heart:(x,y,s,f)=>`<g transform="translate(${x} ${y}) scale(${s/24})"><path d="M12 21C5 15.5 2 12 2 8.2 2 5.3 4.3 3 7.2 3 9 3 10.9 4 12 5.7 13.1 4 15 3 16.8 3 19.7 3 22 5.3 22 8.2c0 3.8-3 7.3-10 12.8Z" fill="${f}"/></g>`,
 star:(x,y,s,f)=>`<g transform="translate(${x} ${y}) scale(${s/24})"><path d="M12 1.5 15 8.6l7.5.6-5.7 5 1.7 7.3L12 17.6 5.5 21.5l1.7-7.3-5.7-5 7.5-.6Z" fill="${f}"/></g>`,
 flower:(x,y,s,f,f2)=>`<g transform="translate(${x} ${y}) scale(${s/24})"><circle cx="12" cy="5" r="4.4" fill="${f}"/><circle cx="12" cy="19" r="4.4" fill="${f}"/><circle cx="5" cy="12" r="4.4" fill="${f}"/><circle cx="19" cy="12" r="4.4" fill="${f}"/><circle cx="12" cy="12" r="3.4" fill="${f2||'#fff'}"/></g>`,
 bolt:(x,y,s,f)=>`<g transform="translate(${x} ${y}) scale(${s/24})"><path d="M13.5 1 4 14h6l-1.5 9L18 10h-6Z" fill="${f}"/></g>`,
 smile:(x,y,s,f,f2)=>`<g transform="translate(${x} ${y}) scale(${s/24})"><circle cx="12" cy="12" r="11" fill="${f}"/><circle cx="8" cy="9.5" r="1.7" fill="${f2||'#fff'}"/><circle cx="16" cy="9.5" r="1.7" fill="${f2||'#fff'}"/><path d="M6.5 14.5c1.4 2.6 3.2 3.9 5.5 3.9s4.1-1.3 5.5-3.9" fill="none" stroke="${f2||'#fff'}" stroke-width="1.8" stroke-linecap="round"/></g>`};
export const GLYPHKEYS=['eye','heart','star','flower','bolt','smile'];
export const dataBand=(c,y,f,op)=>{const t=[c.date,c.place].filter(Boolean).join('  ·  ').toUpperCase(),k=Math.min(1,480/(t.length*9.6||1));return txt(256,y,t,{f,s:11*k,ls:3*k,an:'middle',op:op??.85});};
export const pad3=n=>String(n).padStart(3,'0');
export function photoImage(c,x,y,w,h,extra){return `<image href="${c.photo}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"${extra||''}/>`;}
export function grain(id,op){return `<filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${op} 0"/></filter>`;}
function hx2rgb(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
export function lum709(hex){const[r,g,b]=hx2rgb(hex);return (0.2126*r+0.7152*g+0.0722*b)/255;}
function duoFilter(id,c1,c2){const a=hx2rgb(c1).map(v=>v/255),b=hx2rgb(c2).map(v=>v/255);
return `<filter id="${id}"><feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues="${a[0]} ${b[0]}"/><feFuncG type="table" tableValues="${a[1]} ${b[1]}"/><feFuncB type="table" tableValues="${a[2]} ${b[2]}"/></feComponentTransfer></filter>`;}

export const DIRECTIONS=[
// ============ TICKETING ============
{id:'ticket_stub',name:'01 Ticket Stub',fam:'TICKETING',tier:1,note:'Tier 2 when the window holds a photo',
 params:[{k:'window',l:'Photo window',t:'select',o:['none','halftone window'],d:'halftone window'},{k:'wearlvl',l:'Ink wear',t:'range',min:0,max:10,d:3}],
 render(p,c){const r=c.rng;const rot=(r()-0.5)*5;const out=[];
  out.push(`<g transform="rotate(${rot.toFixed(2)} 256 256)">`);
  out.push(`<rect x="46" y="116" width="420" height="280" rx="14" fill="${c.ink}"/>`);
  out.push(perfRow(370,132,13,20.5,5.5,c.bg,true));
  out.push(`<line x1="370" y1="126" x2="370" y2="396" stroke="${c.bg}" stroke-width="0" />`);
  const L=lumFn(c);
  if(p.window!=='none'){const wx=66,wy=138,ww=150,wh=118;const step=8;
    out.push(`<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="${c.bg}" opacity="0.12"/>`);
    for(let yy=wy+4;yy<wy+wh-2;yy+=step)for(let xx=wx+4;xx<wx+ww-2;xx+=step){const v=1-L((xx-wx)/ww,(yy-wy)/wh);const rad=v*step*0.52;if(rad>0.7)out.push(`<circle cx="${xx}" cy="${yy}" r="${rad.toFixed(1)}" fill="${c.bg}"/>`);}
    out.push(`<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="none" stroke="${c.bg}" stroke-width="2"/>`);}
  const nm=(c.name||'EVENT').toUpperCase();const fs=fit(nm,280,0.62,44);
  out.push(txt(66,p.window==='none'?200:300,nm,{f:c.bg,fam:'s',w:700,s:fs}));
  out.push(txt(66,326,'ADMIT ONE',{f:c.accent,s:13,ls:5,w:700}));
  out.push(txt(66,352,(c.date||'').toUpperCase(),{f:c.bg,s:11,ls:2,op:0.8}));
  out.push(txt(66,370,(c.place||'').toUpperCase(),{f:c.bg,s:11,ls:2,op:0.8}));
  const row=String.fromCharCode(65+ri(r,0,7)),seat=ri(r,1,48);
  out.push(txt(300,352,`ROW ${row}`,{f:c.bg,s:11,ls:2,op:0.9}));out.push(txt(300,370,`SEAT ${seat}`,{f:c.bg,s:11,ls:2,op:0.9}));
  out.push(txt(452,160,`NO ${pad3(c.token)}`,{f:c.accent,s:15,ls:2,w:700,an:'end',rot:90}));
  out.push(barcode(388,320,64,56,r,c.bg));
  if(p.wearlvl>0){const wr=RNG(hashStr(c.seed+'w'+c.token));for(let i=0;i<p.wearlvl*14;i++){out.push(`<circle cx="${46+wr()*420}" cy="${116+wr()*280}" r="${0.6+wr()*1.6}" fill="${c.bg}" opacity="${0.15+wr()*0.3}"/>`);}}
  out.push('</g>');
  out.push(dataBand(c,470,c.ink,0.55));
  return wrap(out.join(''),c.bg);}},
{id:'queue_slip',name:'02 Queue Slip',fam:'TICKETING',tier:1,
 params:[{k:'caption',l:'Caption line',t:'text',d:'NOW SERVING'},{k:'from',l:'Count from',t:'range',min:0,max:900,d:0}],
 render(p,c){const r=c.rng;const num=(p.from||0)+c.token;const x=146,w=220,top=64,bot=430;const out=[];
  out.push(`<rect x="${x}" y="${top}" width="${w}" height="${bot-top}" fill="${c.ink}"/>`);
  out.push(`<path d="${tornPath(x,top,w,r,6,14)} L${x+w} ${top-14} L${x} ${top-14} Z" fill="${c.bg}"/>`);
  out.push(`<path d="${tornPath(x,bot,w,r,6,14)} L${x+w} ${bot+16} L${x} ${bot+16} Z" fill="${c.bg}"/>`);
  out.push(`<circle cx="256" cy="${top+46}" r="9" fill="${c.bg}"/>`);
  out.push(txt(256,top+92,(p.caption||'').toUpperCase(),{f:c.bg,s:12,ls:5,an:'middle',op:0.85}));
  const ns=String(num);out.push(txt(256,318,ns,{f:c.accent,s:fit(ns,190,0.62,150),w:700,an:'middle'}));
  out.push(`<line x1="${x+28}" y1="352" x2="${x+w-28}" y2="352" stroke="${c.bg}" stroke-width="1" opacity="0.4" stroke-dasharray="2 4"/>`);
  const nm=(c.name||'').toUpperCase();out.push(txt(256,382,nm,{f:c.bg,s:fit(nm,180,0.62,15),ls:2,an:'middle'}));
  out.push(txt(256,404,(c.date||'').toUpperCase(),{f:c.bg,s:10,ls:2,an:'middle',op:0.7}));
  out.push(dataBand(c,486,c.ink,0.5));
  return wrap(out.join(''),c.bg);}},
{id:'boarding_pass',name:'03 Boarding Pass',fam:'TICKETING',tier:1,
 params:[{k:'org',l:'Origin code',t:'text',d:'NYC'},{k:'dst',l:'Destination code',t:'text',d:'TYO'},{k:'guill',l:'Guilloche density',t:'range',min:0,max:10,d:6}],
 render(p,c){const r=c.rng;const out=[];const px=30,py=150,pw=452,ph=212;
  out.push(`<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="12" fill="${c.ink}"/>`);
  if(p.guill>0){let g='';const gr=RNG(hashStr(c.seed+'g'));const cx=px+pw*0.35,cy=py+ph*0.5;
   for(let i=0;i<p.guill*4;i++){const rad=20+i*7,off=Math.sin(i*1.7)*14;g+=`<circle cx="${cx+off}" cy="${cy}" r="${rad}" fill="none" stroke="${c.bg}" stroke-width="0.5" opacity="0.14"/>`;g+=`<circle cx="${cx+120-off}" cy="${cy+10}" r="${rad}" fill="none" stroke="${c.accent}" stroke-width="0.5" opacity="0.12"/>`;}
   out.push(`<g clip-path="inset(0 round 12px)">${g}</g>`);}
  out.push(perfRow(356,py+14,10,19.5,4.5,c.bg,true));
  const org=(p.org||'AAA').slice(0,3).toUpperCase(),dst=(p.dst||'BBB').slice(0,3).toUpperCase();
  out.push(txt(52,py+74,org,{f:c.bg,s:46,w:700,fam:'a'}));
  out.push(txt(330,py+74,dst,{f:c.bg,s:46,w:700,fam:'a',an:'end'}));
  out.push(`<path d="M132 ${py+58} Q 226 ${py+8} 316 ${py+58}" fill="none" stroke="${c.accent}" stroke-width="2" stroke-dasharray="5 5"/>`);
  out.push(`<circle cx="132" cy="${py+58}" r="4" fill="${c.accent}"/><circle cx="316" cy="${py+58}" r="4" fill="${c.accent}"/>`);
  const nm=(c.name||'EVENT').toUpperCase();out.push(txt(52,py+112,nm,{f:c.bg,s:fit(nm,260,0.62,17),ls:2}));
  const gate=ri(r,1,22),grp=pick(r,['A','B','C','D']),seq=pad3(c.token);
  out.push(txt(52,py+146,`GATE ${gate}   GROUP ${grp}   SEAT ${ri(r,1,40)}${pick(r,['A','C','D','F'])}`,{f:c.bg,s:11,ls:2,op:0.85}));
  out.push(txt(52,py+168,`SEQ ${seq}   ${(c.date||'').toUpperCase()}`,{f:c.bg,s:11,ls:2,op:0.6}));
  out.push(txt(376,py+40,'MEMORY PASS',{f:c.bg,s:9,ls:3,op:0.7}));
  out.push(txt(376,py+64,org+'>'+dst,{f:c.accent,s:15,ls:1,w:700}));
  out.push(barcode(376,py+84,86,96,r,c.bg));
  out.push(txt(376,py+196,`NO ${seq}`,{f:c.bg,s:10,ls:2,op:0.8}));
  out.push(dataBand(c,430,c.ink,0.55));
  return wrap(out.join(''),c.bg);}},
{id:'credential',name:'04 Worn Credential',fam:'TICKETING',tier:1,
 params:[{k:'mode',l:'Mode',t:'select',o:['laminate','wristband'],d:'laminate'},{k:'roles',l:'Role words',t:'text',d:'GUEST|CREW|ARTIST|STAFF|VIP'}],
 render(p,c){const r=c.rng;const out=[];const roles=(p.roles||'GUEST').split('|').filter(Boolean);const role=roles[c.token%roles.length]||'GUEST';
  if(p.mode==='laminate'){
   out.push(`<path d="M226 0 L246 96 M286 0 L266 96" stroke="${c.ink}" stroke-width="7" opacity="0.9"/>`);
   out.push(`<rect x="120" y="92" width="272" height="356" rx="18" fill="${c.ink}"/>`);
   out.push(`<rect x="232" y="110" width="48" height="12" rx="6" fill="${c.bg}"/>`);
   out.push(`<rect x="120" y="300" width="272" height="64" fill="${c.accent}"/>`);
   out.push(txt(256,344,role,{f:c.ink,s:fit(role,220,0.66,38),w:700,fam:'a',an:'middle'}));
   const nm=(c.name||'EVENT').toUpperCase();out.push(txt(256,190,nm,{f:c.bg,fam:'s',w:700,s:fit(nm,230,0.6,30),an:'middle'}));
   out.push(txt(256,222,(c.date||'').toUpperCase(),{f:c.bg,s:10,ls:3,an:'middle',op:0.75}));
   out.push(bloom(RNG(hashStr(c.seed+':'+c.token)),206,232,100,c.bg,c.accent));
   out.push(txt(256,398,`ACCESS ${pad3(c.token)}`,{f:c.bg,s:11,ls:4,an:'middle',op:0.85}));
   for(let i=0;i<14;i++)out.push(txt(134,120+i*24,'·',{f:c.bg,s:10,op:0.35}));
   out.push(txt(256,432,(c.place||'').toUpperCase(),{f:c.bg,s:9,ls:3,an:'middle',op:0.55}));
  }else{
   out.push(`<g transform="rotate(-14 256 256)"><rect x="-40" y="216" width="600" height="86" rx="43" fill="${c.ink}"/>`);
   let s='';const step=34;for(let x=-20;x<560;x+=step){s+=GLYPHS.star(x,242,26,c.bg);}
   out.push(`<g opacity="0.25">${s}</g>`);
   const nm=(c.name||'EVENT').toUpperCase();
   out.push(txt(256,268,`${nm}  ·  ${role}  ·  NO ${pad3(c.token)}`,{f:c.bg,s:15,ls:3,an:'middle',w:700}));
   out.push(perfRow(430,232,4,18,3,c.bg));
   out.push(`<rect x="470" y="222" width="26" height="74" rx="6" fill="${c.accent}"/></g>`);
   out.push(txt(256,120,(c.date||'').toUpperCase(),{f:c.ink,s:11,ls:4,an:'middle',op:0.7}));
   out.push(dataBand(c,420,c.ink,0.6));}
  return wrap(out.join(''),c.bg);}},
{id:'claim_tag',name:'05 Claim Tag',fam:'TICKETING',tier:1,
 params:[{k:'ghost',l:'Ghost half',t:'select',o:['show','hide'],d:'show'}],
 render(p,c){const r=c.rng;const out=[];
  if(p.ghost==='show'){const gx=330+r()*40,gy=150+r()*40;out.push(`<circle cx="${gx}" cy="${gy}" r="92" fill="none" stroke="${c.ink}" stroke-width="1.5" opacity="0.25" stroke-dasharray="4 5"/>`);out.push(txt(gx,gy+16,pad3(c.token),{f:c.ink,s:44,an:'middle',op:0.2,w:700}));}
  out.push(`<path d="M226 60 Q 190 140 208 190" fill="none" stroke="${c.ink}" stroke-width="3" opacity="0.8"/>`);
  out.push(`<circle cx="218" cy="266" r="118" fill="${c.ink}"/>`);
  out.push(`<circle cx="218" cy="266" r="106" fill="none" stroke="${c.bg}" stroke-width="1.5" opacity="0.5"/>`);
  out.push(`<circle cx="218" cy="178" r="10" fill="${c.bg}"/>`);
  const tr=RNG(hashStr(c.seed+'t'+c.token));for(let i=0;i<26;i++){out.push(`<circle cx="${218+(tr()-0.5)*200}" cy="${266+(tr()-0.5)*200}" r="${0.5+tr()*1.4}" fill="${c.bg}" opacity="${0.1+tr()*0.2}"/>`);}
  out.push(txt(218,296,pad3(c.token),{f:c.bg,s:64,an:'middle',w:700}));
  const nm=(c.name||'').toUpperCase();
  out.push(ringText('rt'+c.token,218,266,84,(nm+' · '+(c.date||'')).toUpperCase(),{f:c.bg,s:10,ls:4}));
  out.push(txt(256,462,'ONE HALF KEPT · ONE HALF LEFT BEHIND',{f:c.ink,s:10,ls:3,an:'middle',op:0.55}));
  return wrap(out.join(''),c.bg);}},
// ============ PHOTOGRAPHIC ============
{id:'halftone_photo',name:'06 Halftone Photo',fam:'PHOTOGRAPHIC',tier:2,note:'no photo: same screen over a generative form',
 params:[{k:'freq',l:'Dot frequency',t:'range',min:6,max:14,d:9},{k:'angle',l:'Screen angle',t:'range',min:0,max:45,d:15},{k:'inks',l:'Inks',t:'select',o:['one ink','ink and accent'],d:'ink and accent'}],
 render(p,c){const L=lumFn(c);const out=[];const step=p.freq;const ang=p.angle;
  out.push(`<g transform="rotate(${ang} 256 236)">`);
  for(let y=-60;y<520;y+=step)for(let x=-60;x<572;x+=step){const u=(x)/512,v=(y)/440;if(v<0||v>1)continue;const val=1-L(clamp(u,0,1),clamp(v,0,1));const rad=val*step*0.62;if(rad<0.5)continue;
   const f=(p.inks==='ink and accent'&&((x+y)/step)%7<1)?c.accent:c.ink;out.push(`<circle cx="${x}" cy="${y}" r="${rad.toFixed(1)}" fill="${f}"/>`);}
  out.push('</g>');
  out.push(`<rect x="0" y="440" width="512" height="72" fill="${c.ink}"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(20,470,nm,{f:c.bg,fam:'s',w:700,s:fit(nm,330,0.6,24)}));
  out.push(txt(20,492,[c.date,c.place].filter(Boolean).join(' · ').toUpperCase(),{f:c.bg,s:10,ls:2,op:0.75}));
  out.push(txt(492,482,pad3(c.token),{f:c.accent,s:22,w:700,an:'end'}));
  return wrap(out.join(''),c.bg);}},
{id:'dither_photo',name:'07 Dither Photo',fam:'PHOTOGRAPHIC',tier:2,note:'low-res one-bit maps can go fully onchain',
 params:[{k:'res',l:'Resolution',t:'range',min:40,max:96,d:64},{k:'matrix',l:'Matrix',t:'select',o:['bayer','noise'],d:'bayer'}],
 render(p,c){const L=lumFn(c);const out=[];const n=p.res;const cell=512/n;const B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];const nr=RNG(hashStr(c.seed+'d'));
  let path='';
  for(let y=0;y<n*0.86;y++)for(let x=0;x<n;x++){const v=L(x/n,y/(n*0.86));const th=p.matrix==='bayer'?(B[y%4][x%4]+0.5)/16:nr();if(v<th)path+=`M${(x*cell).toFixed(1)} ${(y*cell).toFixed(1)}h${cell.toFixed(1)}v${cell.toFixed(1)}h-${cell.toFixed(1)}Z`;}
  out.push(`<path d="${path}" fill="${c.ink}"/>`);
  out.push(`<rect x="0" y="440" width="512" height="72" fill="${c.bg}"/>`);
  out.push(`<line x1="0" y1="440" x2="512" y2="440" stroke="${c.ink}" stroke-width="2"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(20,472,nm,{f:c.ink,s:fit(nm,300,0.62,20),ls:1,w:700}));
  out.push(txt(20,492,[c.date,c.place].filter(Boolean).join(' TO ').toUpperCase(),{f:c.ink,s:9,ls:2,op:0.7}));
  out.push(txt(492,480,`${pad3(c.token)}/${c.total||'X'}`,{f:c.accent,s:16,w:700,an:'end'}));
  return wrap(out.join(''),c.bg);}},
{id:'duotone',name:'08 Duotone',fam:'PHOTOGRAPHIC',tier:2,
 params:[{k:'swap',l:'Ramp direction',t:'select',o:['shadow ink','shadow accent'],d:'shadow ink'},{k:'scrim',l:'Scrim',t:'select',o:['bottom','top'],d:'bottom'}],
 render(p,c){const out=[];const c1=p.swap==='shadow ink'?c.ink:c.accent,c2=p.swap==='shadow ink'?c.accent:c.ink;
  out.push(`<defs>${duoFilter('duo',c1,c2)}</defs>`);
  if(c.photo){out.push(photoImage(c,0,0,512,512,' filter="url(#duo)"'));}
  else{const L=lumFn(c);const step=10;for(let y=0;y<512;y+=step)for(let x=0;x<512;x+=step){const v=L(x/512,y/512);const [ra,ga,ba]=hx2rgb(c1),[rb,gb,bb]=hx2rgb(c2);const mix=(a,b)=>Math.round(a+(b-a)*v);out.push(`<rect x="${x}" y="${y}" width="${step}" height="${step}" fill="rgb(${mix(ra,rb)},${mix(ga,gb)},${mix(ba,bb)})"/>`);}}
  const sy=p.scrim==='bottom'?400:0;
  out.push(`<rect x="0" y="${sy}" width="512" height="112" fill="${c.ink}"/>`);
  const ty=sy+44;const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(24,ty,nm,{f:c.bg,fam:'s',w:700,s:fit(nm,340,0.6,30)}));
  out.push(txt(24,ty+28,[c.date,c.place].filter(Boolean).join(' · ').toUpperCase(),{f:c.bg,s:10,ls:3,op:0.8}));
  out.push(txt(488,ty+18,pad3(c.token),{f:c.accent,s:26,w:700,an:'end'}));
  return wrap(out.join(''),c.bg);}},
{id:'frame_seq',name:'09 Frame Sequence',fam:'PHOTOGRAPHIC',tier:2,note:'Tier 1 with generative frames',
 params:[{k:'mode',l:'Mode',t:'select',o:['booth strip','contact sheet','negative strip'],d:'booth strip'}],
 render(p,c){const r=c.rng;const out=[];const L=lumFn(c);
  const frame=(x,y,w,h,i)=>{if(c.photo){return photoImage(c,x,y,w,h)+`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c.accent}" opacity="0.06"/>`;}
   const fr=RNG(hashStr(c.seed+'f'+c.token+'_'+i));return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c.ink}"/>`+bloom(fr,x+w*0.16,y+h*0.16,Math.min(w,h)*0.68,c.bg,c.accent);};
  if(p.mode==='booth strip'){const sx=176,sw=160,fh=104;out.push(`<g transform="rotate(${((r()-0.5)*6).toFixed(1)} 256 256)"><rect x="${sx-10}" y="26" width="${sw+20}" height="470" fill="${c.ink}"/><rect x="${sx-10}" y="26" width="${sw+20}" height="470" fill="none" stroke="${c.bg}" stroke-width="0" />`);
   for(let i=0;i<4;i++)out.push(`<g>${frame(sx,40+i*(fh+8),sw,fh,i)}</g>`);
   out.push(`<rect x="${sx}" y="${40+4*(fh+8)}" width="${sw}" height="28" fill="${c.bg}"/>`);
   out.push(txt(sx+sw/2,`${40+4*(fh+8)+18}`,((c.name||'')+' '+pad3(c.token)).toUpperCase(),{f:c.ink,s:9,ls:2,an:'middle'}));
   out.push('</g>');out.push(dataBand(c,500,c.ink,0.5));}
  else if(p.mode==='contact sheet'){out.push(`<rect x="20" y="20" width="472" height="472" fill="${c.ink}"/>`);const circ=ri(r,0,8);
   for(let i=0;i<9;i++){const gx=44+(i%3)*152,gy=52+Math.floor(i/3)*140;out.push(frame(gx,gy,132,104,i));out.push(txt(gx,gy+120,`${pad3(c.token)}·${i+1}`,{f:c.bg,s:9,ls:1,op:0.7}));
    if(i===circ)out.push(`<ellipse cx="${gx+66}" cy="${gy+52}" rx="74" ry="62" fill="none" stroke="${c.accent}" stroke-width="4" opacity="0.9" transform="rotate(-4 ${gx+66} ${gy+52})"/>`);}
   out.push(txt(256,40,((c.name||'')+' · '+(c.date||'')).toUpperCase(),{f:c.bg,s:11,ls:3,an:'middle'}));}
  else{out.push(`<rect x="0" y="150" width="512" height="212" fill="${c.ink}"/>`);
   for(let i=0;i<3;i++){const gx=14+i*168;out.push(`<g>${frame(gx,182,152,148,i)}</g><rect x="${gx}" y="182" width="152" height="148" fill="${c.accent}" opacity="0.18"/>`);}
   out.push(perfRow(20,164,24,20,5,c.bg));out.push(perfRow(20,348,24,20,5,c.bg));
   out.push(txt(18,146,`${(c.name||'').toUpperCase()} ROLL ${pad3(c.token)}`,{f:c.ink,s:11,ls:3}));
   out.push(txt(494,380,(c.date||'').toUpperCase(),{f:c.ink,s:10,ls:3,an:'end',op:0.7}));}
  return wrap(out.join(''),c.bg);}},
{id:'flash_frame',name:'10 Flash Frame',fam:'PHOTOGRAPHIC',tier:2,
 params:[{k:'grainlvl',l:'Grain',t:'range',min:0,max:10,d:6},{k:'stamp',l:'Date stamp',t:'select',o:['corner','none'],d:'corner'}],
 render(p,c){const out=[];const r=c.rng;
  out.push(`<defs><radialGradient id="fl" cx="0.5" cy="0.42" r="0.75"><stop offset="0" stop-color="#fff" stop-opacity="0.34"/><stop offset="0.55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient>${grain('gr',(p.grainlvl/22).toFixed(2))}</defs>`);
  out.push(`<rect x="18" y="18" width="476" height="476" fill="#fff"/>`);
  if(c.photo)out.push(photoImage(c,30,30,452,452));
  else{const L=lumFn(c);const step=12;for(let y=30;y<482;y+=step)for(let x=30;x<482;x+=step){const v=L((x-30)/452,(y-30)/452);const g=Math.round(v*220+14);out.push(`<rect x="${x}" y="${y}" width="${step}" height="${step}" fill="rgb(${g},${g},${Math.min(255,g+14)})"/>`);}}
  out.push(`<rect x="30" y="30" width="452" height="452" fill="url(#fl)"/>`);
  if(p.grainlvl>0)out.push(`<rect x="30" y="30" width="452" height="452" filter="url(#gr)"/>`);
  if(p.stamp==='corner'){const mm=pad3(ri(r,0,59));out.push(txt(462,462,`${(c.date||'2026').toUpperCase()} ${ri(r,18,23)}:${mm.slice(1)}`,{f:'#FF9A3C',s:15,ls:1,an:'end',w:700}));}
  out.push(txt(30,500,((c.name||'')+' · NO '+pad3(c.token)).toUpperCase(),{f:c.ink,s:10,ls:3}));
  return wrap(out.join(''),c.bg);}},
// ============ TYPE AND DATA ============
{id:'number_field',name:'11 Number Field',fam:'TYPE AND DATA',tier:1,
 params:[{k:'figure',l:'Significant figure',t:'text',d:'317'},{k:'dens',l:'Field density',t:'range',min:3,max:9,d:6}],
 render(p,c){const r=c.rng;const out=[];const sizes=[11,14,18,26,36];const litIdx=ri(r,0,60);let k=0;let lit=null;
  for(let y=26;y<500;y+=26){let x=8;while(x<500){const s=pick(r,sizes);const val=r()<0.14?(p.figure||'317'):String(ri(r,0,999));const wpx=val.length*s*0.62;if(x+wpx>508)break;
   if(r()*10<p.dens){const isLit=(k===litIdx);if(isLit)lit={x,y,val:pad3(c.token),s:Math.max(s,22)};else out.push(txt(x,y,val,{f:c.ink,s,op:0.28+r()*0.5}));k++;}
   x+=wpx+10;}}
  out.push(`<circle cx="256" cy="256" r="86" fill="${c.bg}"/>`);
  if(lit)out.push(txt(lit.x,lit.y,lit.val,{f:c.accent,s:lit.s,w:700}));
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(256,248,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,150,0.58,26),an:'middle'}));
  out.push(txt(256,274,pad3(c.token)+' OF '+(c.total||'X'),{f:c.accent,s:13,ls:2,an:'middle',w:700}));
  out.push(txt(256,296,(c.date||'').toUpperCase(),{f:c.ink,s:9,ls:2,an:'middle',op:0.6}));
  return wrap(out.join(''),c.bg);}},
{id:'ascii',name:'12 ASCII Portrait',fam:'TYPE AND DATA',tier:1,
 params:[{k:'ramp',l:'Character ramp',t:'text',d:' .:-=+*#%@'},{k:'cols',l:'Columns',t:'range',min:48,max:96,d:64}],
 render(p,c){const L=lumFn(c);const out=[];const cols=p.cols;const cw=512/cols,ch=cw*1.5;const rows=Math.floor(440/ch);const ramp=(p.ramp&&p.ramp.length>1)?p.ramp:' .:-=+*#%@';
  const ar=RNG(hashStr(c.seed+'a'+c.token));const accRow=ri(ar,Math.floor(rows*0.3),Math.floor(rows*0.7));
  for(let y=0;y<rows;y++){let line='';for(let x=0;x<cols;x++){const v=1-L(x/cols,y/rows);let idx=Math.round(v*(ramp.length-1));if(ar()<0.015)idx=ri(ar,0,ramp.length-1);line+=ramp[idx];}
   out.push(txt(4,12+y*ch,line,{f:y===accRow?c.accent:c.ink,s:cw*1.7,op:y===accRow?1:0.9}));}
  out.push(`<rect x="0" y="450" width="512" height="62" fill="${c.ink}"/>`);
  out.push(txt(16,476,('$ '+(c.name||'event')).toLowerCase(),{f:c.bg,s:15,w:700}));
  out.push(txt(16,496,`token ${pad3(c.token)} · ${(c.date||'').toLowerCase()} · ${(c.place||'').toLowerCase()}`,{f:c.bg,s:10,ls:1,op:0.7}));
  out.push(`<rect x="480" y="464" width="12" height="20" fill="${c.accent}"/>`);
  return wrap(out.join(''),c.bg);}},
{id:'receipt',name:'13 Receipt Print',fam:'TYPE AND DATA',tier:1,
 params:[{k:'items',l:'Line items',t:'text',d:'DOOR|ONE MORE SONG|COAT CHECK|MERCH'},{k:'closing',l:'Closing line',t:'text',d:'YOU WERE THERE'}],
 render(p,c){const r=c.rng;const out=[];const x=140,w=232,top=40;let y=top+38;
  const items=(p.items||'').split('|').filter(Boolean);
  out.push(`<rect x="${x}" y="${top}" width="${w}" height="430" fill="${c.ink}"/>`);
  out.push(`<path d="${tornPath(x,top,w,r,5,16)} L${x+w} ${top-12} L${x} ${top-12}Z" fill="${c.bg}"/>`);
  const dr=RNG(hashStr(c.seed+'r'+c.token));
  const line=(s,o={})=>{out.push(txt(o.an==='middle'?x+w/2:(o.an==='end'?x+w-16:x+16),y,s,Object.assign({f:c.bg,s:10,ls:1,op:0.55+dr()*0.45},o)));y+=o.gap||17;};
  line((c.name||'EVENT').toUpperCase(),{s:13,w:700,an:'middle',op:1,gap:16});
  line((c.place||'').toUpperCase(),{s:8,ls:2,an:'middle',gap:14});
  line((c.date||'').toUpperCase(),{s:8,ls:2,an:'middle',gap:12});
  y+=4;line('- - - - - - - - - - - - - - -',{an:'middle',op:0.4,gap:18});
  items.forEach((it,i)=>{const q=ri(dr,1,3);line(`${q} ${it.toUpperCase().slice(0,18)}`,{gap:0});out.push(txt(x+w-16,y,'0.00',{f:c.bg,s:10,an:'end',op:0.8}));y+=17;});
  line('- - - - - - - - - - - - - - -',{an:'middle',op:0.4,gap:18});
  line('TOTAL',{w:700,op:1,gap:0});out.push(txt(x+w-16,y,'PRICELESS',{f:c.accent,s:10,w:700,an:'end'}));y+=22;
  line(`TXN ${pad3(c.token)}  ${ri(dr,10,23)}:${pad3(ri(dr,0,59)).slice(1)}:${pad3(ri(dr,0,59)).slice(1)}`,{s:8,ls:1,op:0.6,gap:20});
  out.push(barcode(x+28,y,w-56,34,dr,c.bg));y+=52;
  line((p.closing||'').toUpperCase(),{s:11,ls:2,an:'middle',w:700,op:1,gap:14});
  out.push(`<path d="${tornPath(x,470,w,r,5,16)} L${x+w} 484 L${x} 484Z" fill="${c.bg}"/>`);
  return wrap(out.join(''),c.bg);}},
{id:'board_letters',name:'14 Board Letters',fam:'TYPE AND DATA',tier:1,
 params:[{k:'mode',l:'Mode',t:'select',o:['split flap','marquee'],d:'split flap'},{k:'row3',l:'Third row text',t:'text',d:'NOW BOARDING'}],
 render(p,c){const r=c.rng;const out=[];
  if(p.mode==='split flap'){const rows=[(c.name||'EVENT').toUpperCase(),(c.date||'').toUpperCase(),(p.row3||'').toUpperCase(),`TOKEN ${pad3(c.token)} OF ${(c.total||'X')}`];
   const cols=16,cw=27,chh=40,ox=(512-cols*(cw+2))/2;let oy=110;
   out.push(`<rect x="${ox-16}" y="${oy-20}" width="${cols*(cw+2)+32}" height="${rows.length*(chh+10)+34}" rx="8" fill="${c.ink}" opacity="0.14"/>`);
   rows.forEach((row,ri2)=>{const chars=row.slice(0,cols).padEnd(cols,' ');
    for(let i=0;i<cols;i++){const chx=ox+i*(cw+2),chy=oy;const dead=r()<0.012;
     out.push(`<rect x="${chx}" y="${chy}" width="${cw}" height="${chh}" rx="3" fill="${c.ink}"/>`);
     if(!dead)out.push(txt(chx+cw/2,chy+chh*0.72,chars[i],{f:ri2===3?c.accent:c.bg,s:24,w:700,an:'middle'}));
     out.push(`<line x1="${chx}" y1="${chy+chh/2}" x2="${chx+cw}" y2="${chy+chh/2}" stroke="${c.bg}" stroke-width="1" opacity="0.3"/>`);}
    oy+=chh+10;});
   out.push(txt(256,80,(c.place||'').toUpperCase(),{f:c.ink,s:11,ls:5,an:'middle',op:0.6}));
   out.push(txt(256,352,'ALL TIMES LOCAL · ALL MEMORIES FINAL',{f:c.ink,s:9,ls:3,an:'middle',op:0.45}));
  }else{
   out.push(`<rect x="56" y="140" width="400" height="200" rx="16" fill="${c.ink}"/>`);
   let bulbs='';for(let i=0;i<26;i++){const t2=i/26*Math.PI*2;} // frame chase bulbs
   const per=[];const bw=400,bh=200;for(let x=68;x<456;x+=24)per.push([x,152],[x,328]);for(let y=176;y<328;y+=24)per.push([68,y],[444,y]);
   per.forEach(([bx,by],i)=>{const on=(i+c.token)%3!==0;bulbs+=`<circle cx="${bx}" cy="${by}" r="5" fill="${on?c.accent:c.bg}" opacity="${on?1:0.25}"/>`;});
   out.push(bulbs);
   const nm=(c.name||'EVENT').toUpperCase();
   out.push(txt(256,238,nm,{f:c.bg,fam:'s',w:700,s:fit(nm,300,0.6,40),an:'middle'}));
   out.push(txt(256,272,('TONIGHT · NO '+pad3(c.token)).toUpperCase(),{f:c.bg,s:12,ls:4,an:'middle',op:0.8}));
   out.push(txt(256,384,[c.date,c.place].filter(Boolean).join(' · ').toUpperCase(),{f:c.ink,s:10,ls:3,an:'middle',op:0.6}));}
  return wrap(out.join(''),c.bg);}},
{id:'subtitle',name:'15 Subtitle Card',fam:'TYPE AND DATA',tier:1,
 params:[{k:'lines',l:'Lines, | separated',t:'text',d:'you had to be there|did you see that|we stayed until the lights came on'},{k:'timecode',l:'Timecode',t:'select',o:['show','hide'],d:'show'}],
 render(p,c){const out=[];const lines=(p.lines||'').split('|').filter(Boolean);const line=lines.length?lines[(c.token-1)%lines.length]:'you had to be there';
  out.push(`<rect width="512" height="512" fill="${c.ink}"/>`);
  if(p.timecode==='show'){const r=c.rng;out.push(txt(24,40,`${pad3(ri(r,0,1)).slice(1)}:${pad3(ri(r,10,59)).slice(1)}:${pad3(ri(r,10,59)).slice(1)}:${pad3(c.token%24+1).slice(1)}`,{f:c.bg,s:12,ls:2,op:0.5}));}
  out.push(txt(488,40,pad3(c.token),{f:c.accent,s:12,ls:2,an:'end',op:0.9}));
  const fs=fit(line,440,0.55,26);
  out.push(`<rect x="${256-line.length*fs*0.31}" y="${384-fs}" width="${line.length*fs*0.62}" height="${fs*1.7}" fill="#000" opacity="0.4"/>`);
  out.push(txt(256,390,line,{f:'#FFFFFF',fam:'a',s:fs,an:'middle'}));
  out.push(txt(256,470,((c.name||'')+' · '+(c.date||'')).toUpperCase(),{f:c.bg,s:9,ls:4,an:'middle',op:0.4}));
  return wrap(out.join(''),c.bg);}},
// ============ MATERIAL AND PRINT ============
{id:'riso',name:'16 Riso Grain',fam:'MATERIAL',tier:1,note:'vector noise and offsets, honest Tier 1',
 params:[{k:'layers',l:'Ink layers',t:'range',min:2,max:3,d:2},{k:'misreg',l:'Misregistration',t:'range',min:1,max:12,d:5}],
 render(p,c){const r=c.rng;const out=[];out.push(`<defs>${grain('rg','0.10')}</defs>`);
  const inks=[c.ink,c.accent,'#00000088'];
  for(let li=0;li<p.layers;li++){const dx=(r()-0.5)*2*p.misreg,dy=(r()-0.5)*2*p.misreg;const lr=RNG(hashStr(c.seed+'l'+li+':'+c.token));
   out.push(`<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})" opacity="0.82" style="mix-blend-mode:multiply">`);
   out.push(bloom(lr,96,80,320,inks[li],inks[li]));
   out.push('</g>');}
  out.push(`<rect x="0" y="0" width="512" height="512" filter="url(#rg)" opacity="0.5"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(30,452,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,330,0.6,34)}));
  out.push(`<g transform="translate(${(r()*3).toFixed(1)} ${(r()*2).toFixed(1)})" opacity="0.7">${txt(31,453,nm,{f:c.accent,fam:'s',w:700,s:fit(nm,330,0.6,34)})}</g>`);
  out.push(txt(30,478,[c.date,c.place].filter(Boolean).join(' · ').toUpperCase(),{f:c.ink,s:10,ls:3,op:0.75}));
  out.push(txt(482,478,'NO '+pad3(c.token),{f:c.accent,s:12,ls:2,an:'end',w:700}));
  return wrap(out.join(''),c.bg);}},
{id:'pressed',name:'17 Pressed Mark',fam:'MATERIAL',tier:1,
 params:[{k:'mode',l:'Mode',t:'select',o:['wax seal','rubber stamp','deboss'],d:'wax seal'}],
 render(p,c){const r=c.rng;const out=[];const rot=(r()-0.5)*14;
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(256,96,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,380,0.58,34),an:'middle'}));
  out.push(txt(256,126,[c.date,c.place].filter(Boolean).join(' · ').toUpperCase(),{f:c.ink,s:10,ls:3,an:'middle',op:0.6}));
  if(p.mode==='wax seal'){let blob='M ';const cx=256,cy=290,n=15;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;const rad=104+Math.sin(a*3+r()*9)*10+r()*10;blob+=`${(cx+Math.cos(a)*rad).toFixed(1)} ${(cy+Math.sin(a)*rad).toFixed(1)} `;if(i===0)blob+='L ';}
   out.push(`<path d="${blob}Z" fill="${c.accent}"/>`);
   const drips=ri(r,1,3);for(let i=0;i<drips;i++){const a=r()*Math.PI*2;out.push(`<circle cx="${(cx+Math.cos(a)*128).toFixed(0)}" cy="${(cy+Math.sin(a)*118).toFixed(0)}" r="${5+r()*8}" fill="${c.accent}"/>`);}
   out.push(`<circle cx="${cx}" cy="${cy}" r="78" fill="none" stroke="${c.ink}" stroke-width="2" opacity="0.35"/>`);
   out.push(`<g transform="rotate(${rot} ${cx} ${cy})">`+bloom(RNG(hashStr(c.seed+':'+c.token)),cx-52,cy-52,104,c.ink,c.ink)+'</g>');
   out.push(ringText('ps'+c.token,cx,cy,66,('SEALED · '+(c.date||'')+' · NO '+pad3(c.token)).toUpperCase(),{f:c.ink,s:9,ls:3}));
  }else if(p.mode==='rubber stamp'){const cx=256,cy=286;
   out.push(`<g transform="rotate(${rot} ${cx} ${cy})" opacity="0.9">`);
   out.push(`<circle cx="${cx}" cy="${cy}" r="118" fill="none" stroke="${c.accent}" stroke-width="6" stroke-dasharray="${8+r()*6} ${2+r()*4}"/>`);
   out.push(`<circle cx="${cx}" cy="${cy}" r="94" fill="none" stroke="${c.accent}" stroke-width="2" stroke-dasharray="${5+r()*7} ${1+r()*4}"/>`);
   out.push(txt(cx,cy-8,'WITNESSED',{f:c.accent,s:26,ls:3,an:'middle',w:700,op:0.86}));
   out.push(txt(cx,cy+26,('NO '+pad3(c.token)+' · '+(c.date||'')).toUpperCase(),{f:c.accent,s:11,ls:2,an:'middle',op:0.8}));
   const sr=RNG(hashStr(c.seed+'s'+c.token));for(let i=0;i<40;i++)out.push(`<rect x="${cx-120+sr()*240}" y="${cy-120+sr()*240}" width="${2+sr()*7}" height="${1+sr()*3}" fill="${c.bg}" opacity="${0.5+sr()*0.5}" transform="rotate(${sr()*180} ${cx} ${cy})"/>`);
   out.push('</g>');
  }else{const cx=256,cy=290;
   out.push(`<defs><filter id="db"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity="0.35"/></filter></defs>`);
   out.push(`<circle cx="${cx}" cy="${cy}" r="112" fill="${c.bg}" filter="url(#db)"/>`);
   out.push(`<circle cx="${cx}" cy="${cy}" r="112" fill="#000" opacity="0.06"/>`);
   out.push(`<g opacity="0.22">`+bloom(RNG(hashStr(c.seed+':'+c.token)),cx-62,cy-62,124,c.ink,c.ink)+'</g>');
   out.push(ringText('db'+c.token,cx,cy,96,('IMPRESSED · NO '+pad3(c.token)).toUpperCase(),{f:c.ink,s:10,ls:4}));}
  out.push(dataBand(c,472,c.ink,0.5));
  return wrap(out.join(''),c.bg);}},
{id:'blueprint',name:'18 Blueprint',fam:'MATERIAL',tier:1,
 params:[{k:'callout',l:'Identicon callout',t:'select',o:['show','hide'],d:'show'}],
 render(p,c){const r=c.rng;const out=[];const blue='#0B3D91';const bgc=c.bg==='#FFFFFF'?blue:c.ink;const wl='#E8F0FF';
  out.push(`<rect width="512" height="512" fill="${bgc}"/>`);
  for(let i=0;i<512;i+=32)out.push(`<line x1="${i}" y1="0" x2="${i}" y2="512" stroke="${wl}" stroke-width="0.4" opacity="0.14"/><line x1="0" y1="${i}" x2="512" y2="${i}" stroke="${wl}" stroke-width="0.4" opacity="0.14"/>`);
  out.push(`<g fill="none" stroke="${wl}" stroke-width="1.2">`);
  out.push(bloom(RNG(hashStr(c.seed+':'+c.token)),120,110,220,'none','none').replace(/fill="none"/g,'fill="none"'));
  out.push('</g>');
  const mr=RNG(hashStr(c.seed+':'+c.token));
  out.push(`<g opacity="0.9">${bloom(mr,120,110,220,'transparent','transparent').replace(/fill="(transparent)"/g,`fill="none" stroke="${wl}" stroke-width="1.4"`)}</g>`);
  out.push(`<line x1="120" y1="356" x2="340" y2="356" stroke="${wl}" stroke-width="1"/><line x1="120" y1="350" x2="120" y2="362" stroke="${wl}" stroke-width="1"/><line x1="340" y1="350" x2="340" y2="362" stroke="${wl}" stroke-width="1"/>`);
  out.push(txt(230,372,'5040 UNITS',{f:wl,s:9,ls:2,an:'middle',op:0.8}));
  out.push(`<line x1="360" y1="110" x2="360" y2="330" stroke="${wl}" stroke-width="1"/>`);
  out.push(txt(374,224,'317',{f:wl,s:9,ls:2,rot:90,op:0.8}));
  if(p.callout==='show'){out.push(`<circle cx="416" cy="140" r="52" fill="none" stroke="${c.accent}" stroke-width="1.5"/>`);
   out.push(identicon(c.wallet,392,116,48,5,wl,c.accent));
   out.push(`<line x1="380" y1="176" x2="330" y2="230" stroke="${c.accent}" stroke-width="1"/>`);
   out.push(txt(416,208,'DETAIL A · CLAIMER',{f:c.accent,s:8,ls:2,an:'middle'}));}
  out.push(`<rect x="24" y="400" width="464" height="86" fill="none" stroke="${wl}" stroke-width="1.5"/>`);
  out.push(`<line x1="24" y1="428" x2="488" y2="428" stroke="${wl}" stroke-width="0.8"/><line x1="300" y1="400" x2="300" y2="486" stroke="${wl}" stroke-width="0.8"/><line x1="300" y1="457" x2="488" y2="457" stroke="${wl}" stroke-width="0.8"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(34,420,'DRAWING: '+nm.slice(0,26),{f:wl,s:10,ls:1}));
  out.push(txt(34,450,('DATE: '+(c.date||'')).toUpperCase(),{f:wl,s:9,ls:1,op:0.8}));
  out.push(txt(34,474,('SITE: '+(c.place||'')).toUpperCase(),{f:wl,s:9,ls:1,op:0.8}));
  out.push(txt(312,420,'SHEET '+pad3(c.token),{f:c.accent,s:11,ls:2,w:700}));
  out.push(txt(312,450,'REV '+String.fromCharCode(65+(c.token%6)),{f:wl,s:9,ls:2,op:0.8}));
  out.push(txt(312,474,'SCALE 1:317',{f:wl,s:9,ls:2,op:0.8}));
  return wrap(out.join(''),'');}},
{id:'accession',name:'19 Accession File',fam:'MATERIAL',tier:1,note:'Tier 2 if the mounted subject is a photo',
 params:[{k:'medium',l:'Medium line',t:'text',d:'MEMORY ON CHAIN'}],
 render(p,c){const r=c.rng;const out=[];const tilt=(r()-0.5)*3;
  out.push(`<rect x="28" y="28" width="456" height="456" fill="${c.ink}" opacity="0.06"/>`);
  out.push(`<rect x="28" y="28" width="456" height="456" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.3"/>`);
  const fx=RNG(hashStr(c.seed+'x'+c.token));for(let i=0;i<8;i++)out.push(`<circle cx="${40+fx()*430}" cy="${40+fx()*430}" r="${1+fx()*3}" fill="#8a6d3b" opacity="${0.1+fx()*0.2}"/>`);
  out.push(`<g transform="rotate(${tilt} 256 210)">`);
  out.push(`<rect x="136" y="86" width="240" height="240" fill="${c.ink}" opacity="0.1"/>`);
  out.push(`<rect x="146" y="96" width="220" height="220" fill="${c.bg}"/>`);
  out.push(`<rect x="146" y="96" width="220" height="220" fill="none" stroke="${c.ink}" stroke-width="1.5"/>`);
  if(c.photo){out.push(photoImage(c,158,108,196,196));}
  else out.push(bloom(RNG(hashStr(c.seed+':'+c.token)),176,126,160,c.ink,c.accent));
  ['146,96','366,96','146,316','366,316'].forEach(pt=>{const[px,py]=pt.split(',');out.push(`<path d="M${px-0} ${py} l14 0 l-14 14 Z" fill="${c.ink}" opacity="0.35" transform="translate(-7 -7)"/>`);});
  out.push('</g>');
  out.push(`<rect x="106" y="362" width="300" height="108" fill="#FFFFFF" stroke="${c.ink}" stroke-width="1"/>`);
  const t=(s,y,o)=>out.push(txt(120,y,s,Object.assign({f:'#222',s:9,ls:1},o)));
  t('ACCESSION NO  '+(c.date?c.date.slice(-4):'2026')+'.'+pad3(c.token),382,{w:700,s:10});
  t('TITLE  '+(c.name||'UNTITLED').toUpperCase().slice(0,30),400,{});
  t('MEDIUM  '+(p.medium||'').toUpperCase(),418,{});
  t('PROVENANCE  CLAIMED BY '+(c.wallet||'0x').slice(0,10).toUpperCase(),436,{});
  t('DATE  '+(c.date||'UNDATED').toUpperCase(),454,{op:0.8});
  out.push(txt(392,454,pick(RNG(hashStr(c.seed+'h'+c.token)),['aug','jul','sep'])+" '26",{f:'#1a3a8f',s:13,fam:'s',an:'end',rot:-2}));
  return wrap(out.join(''),c.bg);}},
{id:'patch_sticker',name:'20 Patch and Sticker',fam:'MATERIAL',tier:1,
 params:[{k:'mode',l:'Mode',t:'select',o:['sticker','patch'],d:'sticker'}],
 render(p,c){const r=c.rng;const out=[];const cx=256,cy=236;const rot=(r()-0.5)*10;
  let blob='M ';const n=12;const pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const rad=150+Math.sin(a*2.3+c.token)*22;pts.push([cx+Math.cos(a)*rad,cy+Math.sin(a)*rad*0.86]);}
  blob+=pts.map((pt,i)=>`${i?'L':''}${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`).join(' ')+' Z';
  out.push(`<g transform="rotate(${rot} ${cx} ${cy})">`);
  if(p.mode==='sticker'){
   out.push(`<path d="${blob}" fill="#FFFFFF"/>`);
   out.push(`<path d="${blob}" fill="none" stroke="${c.ink}" stroke-width="2" opacity="0.15" transform="translate(4 6)"/>`);
   out.push(`<g transform="scale(0.88) translate(${cx*0.136} ${cy*0.136})"><path d="${blob}" fill="${c.ink}"/></g>`);
   const sr=RNG(hashStr(c.seed+'sc'+c.token));for(let i=0;i<10;i++)out.push(`<line x1="${cx-120+sr()*240}" y1="${cy-100+sr()*200}" x2="${cx-100+sr()*240}" y2="${cy-90+sr()*200}" stroke="#FFFFFF" stroke-width="1" opacity="0.25"/>`);
   out.push(`<path d="M${pts[1][0]} ${pts[1][1]} L${pts[1][0]-34} ${pts[1][1]-6} L${pts[1][0]-12} ${pts[1][1]+24} Z" fill="#FFFFFF" opacity="0.9"/>`);
  }else{
   out.push(`<path d="${blob}" fill="${c.ink}"/>`);
   out.push(`<path d="${blob}" fill="none" stroke="${c.accent}" stroke-width="9" stroke-linejoin="round"/>`);
   let hatch='';for(let yy=cy-140;yy<cy+140;yy+=5)hatch+=`<line x1="${cx-160}" y1="${yy}" x2="${cx+160}" y2="${yy+3}" stroke="${c.bg}" stroke-width="0.7" opacity="0.16"/>`;
   out.push(`<g clip-path="path('${blob}')">${hatch}</g>`);}
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(cx,cy-6,nm,{f:p.mode==='sticker'?'#FFFFFF':c.bg,fam:'s',w:700,s:fit(nm,220,0.58,34),an:'middle'}));
  out.push(txt(cx,cy+26,('EST '+(c.date?c.date.slice(-4):'2026')+' · NO '+pad3(c.token)).toUpperCase(),{f:c.accent,s:11,ls:3,an:'middle',w:700}));
  out.push('</g>');
  out.push(dataBand(c,472,c.ink,0.5));
  return wrap(out.join(''),c.bg);}},
// ============ PAINTERLY AND CHAOTIC ============
{id:'wet_media',name:'21 Wet Media',fam:'PAINTERLY',tier:3,note:'studio pipeline: this is a browser approximation',
 params:[{k:'drips',l:'Drips',t:'range',min:0,max:8,d:3}],
 render(p,c){const r=c.rng;const out=[];out.push(`<defs><filter id="wm"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="${c.seed%100}"/><feDisplacementMap in="SourceGraphic" scale="90"/></filter>${grain('wg','0.06')}</defs>`);
  out.push(`<g filter="url(#wm)">`);
  for(let i=0;i<7;i++){const col=[c.ink,c.accent,c.ink,c.accent][i%4];out.push(`<ellipse cx="${80+r()*350}" cy="${60+r()*330}" rx="${70+r()*130}" ry="${50+r()*110}" fill="${col}" opacity="${0.5+r()*0.5}"/>`);}
  out.push('</g>');
  for(let i=0;i<p.drips;i++){const dx=60+r()*390;out.push(`<rect x="${dx}" y="${140+r()*120}" width="${2+r()*4}" height="${80+r()*220}" rx="3" fill="${r()>0.5?c.ink:c.accent}" opacity="0.8"/>`);}
  out.push(`<circle cx="256" cy="256" r="92" fill="${c.bg}"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(256,250,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,160,0.58,30),an:'middle'}));
  out.push(txt(256,278,('NO '+pad3(c.token)+' · '+(c.date||'')).toUpperCase(),{f:c.ink,s:9,ls:2,an:'middle',op:0.7}));
  out.push(`<rect width="512" height="512" filter="url(#wg)" opacity="0.6"/>`);
  return wrap(out.join(''),c.bg);}},
{id:'spray',name:'22 Spray Stencil',fam:'PAINTERLY',tier:1,note:'overspray drawn as vector stipple, the Tier 1 variant',
 params:[{k:'runs',l:'Paint runs',t:'range',min:0,max:6,d:2}],
 render(p,c){const r=c.rng;const out=[];
  out.push(`<rect x="46" y="46" width="420" height="420" fill="none" stroke="${c.ink}" stroke-width="10" opacity="0.12"/>`);
  const sr=RNG(hashStr(c.seed+'sp'+c.token));
  for(let i=0;i<900;i++){const a=sr()*Math.PI*2,d=Math.pow(sr(),0.5)*230;const x=256+Math.cos(a)*d,y=246+Math.sin(a)*d*0.95;if(x<50||x>462||y<50||y>458)continue;
   out.push(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(0.5+sr()*1.6).toFixed(1)}" fill="${c.accent}" opacity="${(0.2+sr()*0.5).toFixed(2)}"/>`);}
  const nm=(c.name||'EVENT').toUpperCase();const fs=fit(nm,360,0.62,72);
  out.push(txt(256,240,nm,{f:c.ink,fam:'a',w:700,s:fs,an:'middle'}));
  out.push(`<rect x="${256-nm.length*fs*0.31}" y="${228-fs*0.5}" width="${nm.length*fs*0.14}" height="6" fill="${c.bg}"/>`);
  out.push(txt(256,296,('NO '+pad3(c.token)).toUpperCase(),{f:c.ink,s:26,ls:6,an:'middle',w:700}));
  for(let i=0;i<p.runs;i++){const rx=140+sr()*230;out.push(`<rect x="${rx}" y="${250+sr()*40}" width="3" height="${50+sr()*130}" fill="${c.accent}" opacity="0.7"/>`);}
  out.push(dataBand(c,440,c.ink,0.55));
  return wrap(out.join(''),c.bg);}},
{id:'datamosh',name:'23 Datamosh',fam:'PAINTERLY',tier:3,note:'true mosh is raster: this is the chromatic-tear preview',
 params:[{k:'severity',l:'Severity',t:'range',min:1,max:10,d:5}],
 render(p,c){const r=c.rng;const out=[];const base=bloom(RNG(hashStr(c.seed+':'+c.token)),116,96,280,c.ink,c.accent);
  out.push(`<g opacity="0.85" transform="translate(${-p.severity} 0)" style="mix-blend-mode:screen">${base.replace(new RegExp(c.ink,'g'),'#FF2E63')}</g>`);
  out.push(`<g opacity="0.85" transform="translate(${p.severity} 0)" style="mix-blend-mode:screen">${base.replace(new RegExp(c.ink,'g'),'#00E5FF')}</g>`);
  out.push(base);
  const tr=RNG(hashStr(c.seed+'m'+c.token));const tears=p.severity+2;
  for(let i=0;i<tears;i++){const ty=60+tr()*330,th=4+tr()*26,off=(tr()-0.5)*p.severity*10;
   out.push(`<g transform="translate(${off.toFixed(0)} 0)"><rect x="0" y="${ty}" width="512" height="${th}" fill="${c.bg}"/><rect x="${tr()*400}" y="${ty}" width="${40+tr()*140}" height="${th}" fill="${tr()>0.5?c.accent:c.ink}" opacity="0.8"/></g>`);}
  for(let y=0;y<512;y+=4)out.push(`<line x1="0" y1="${y}" x2="512" y2="${y}" stroke="${c.ink}" stroke-width="0.5" opacity="0.05"/>`);
  out.push(`<rect x="0" y="418" width="512" height="60" fill="${c.bg}"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(24,448,nm,{f:c.ink,s:fit(nm,300,0.62,22),ls:1,w:700}));
  out.push(txt(24,466,('SIGNAL RETAINED · NO '+pad3(c.token)).toUpperCase(),{f:c.ink,s:9,ls:2,op:0.6}));
  out.push(txt(488,456,(c.date||'').toUpperCase(),{f:c.accent,s:11,ls:2,an:'end'}));
  return wrap(out.join(''),c.bg);}},
{id:'confetti',name:'24 Confetti Burst',fam:'PAINTERLY',tier:1,
 params:[{k:'count',l:'Piece count',t:'range',min:80,max:340,d:190}],
 render(p,c){const out=[];const cr=RNG(hashStr(c.seed+'c'+c.token));const ox=100+cr()*310,oy=80+cr()*160;
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(256,246,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,420,0.58,58),an:'middle'}));
  out.push(txt(256,296,[c.date,c.place].filter(Boolean).join(' · ').toUpperCase(),{f:c.ink,s:12,ls:4,an:'middle',op:0.7}));
  out.push(txt(256,336,'NO '+pad3(c.token),{f:c.accent,s:17,ls:3,an:'middle',w:700}));
  const cols=[c.ink,c.accent,c.ink,c.accent,'#FFFFFF'];
  for(let i=0;i<p.count;i++){const a=cr()*Math.PI*2,d=Math.pow(cr(),0.6)*330;const x=ox+Math.cos(a)*d,y=oy+Math.sin(a)*d;if(x<-10||x>522||y<-10||y>522)continue;
   const s=3+cr()*9,rot=cr()*360;const col=cols[Math.floor(cr()*cols.length)];
   out.push(`<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${s.toFixed(0)}" height="${(s*(0.5+cr())).toFixed(0)}" fill="${col}" opacity="${(0.7+cr()*0.3).toFixed(2)}" transform="rotate(${rot.toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`);}
  return wrap(out.join(''),c.bg);}},
// ============ SYSTEMIC ============
{id:'minimal',name:'25 Minimal Metaphor',fam:'SYSTEMIC',tier:1,
 params:[{k:'mark',l:'Mark',t:'select',o:['ring','square','petal'],d:'ring'},{k:'grid',l:'Field size',t:'range',min:4,max:9,d:6}],
 render(p,c){const out=[];const n=p.grid;const cell=340/n;const ox=(512-340)/2,oy=70;
  const fillIdx=(c.token-1)%(n*n);
  for(let i=0;i<n*n;i++){const x=ox+(i%n)*cell+cell/2,y=oy+Math.floor(i/n)*cell+cell/2;const on=i===fillIdx;const rr=cell*0.3;
   if(p.mark==='ring')out.push(`<circle cx="${x}" cy="${y}" r="${rr}" fill="${on?c.accent:'none'}" stroke="${on?c.accent:c.ink}" stroke-width="2"/>`);
   else if(p.mark==='square')out.push(`<rect x="${x-rr}" y="${y-rr}" width="${rr*2}" height="${rr*2}" fill="${on?c.accent:'none'}" stroke="${on?c.accent:c.ink}" stroke-width="2"/>`);
   else out.push(`<path d="M${x-rr} ${y+rr} A${rr*2} ${rr*2} 0 0 1 ${x+rr} ${y-rr} L${x+rr} ${y+rr} Z" fill="${on?c.accent:'none'}" stroke="${on?c.accent:c.ink}" stroke-width="2"/>`);}
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(ox,458,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,300,0.6,22)}));
  out.push(txt(ox,480,[c.date,c.place].filter(Boolean).join(' · ').toUpperCase(),{f:c.ink,s:9,ls:3,op:0.6}));
  out.push(txt(512-ox,472,pad3(c.token)+' / '+(c.total||'X'),{f:c.accent,s:13,ls:1,an:'end',w:700}));
  return wrap(out.join(''),c.bg);}},
{id:'identicon_dir',name:'26 Seeded Identicon',fam:'SYSTEMIC',tier:1,
 params:[{k:'cells',l:'Grid cells',t:'range',min:5,max:7,d:5}],
 render(p,c){const out=[];
  out.push(`<rect x="96" y="76" width="320" height="320" fill="none" stroke="${c.ink}" stroke-width="2"/>`);
  out.push(identicon((c.wallet||'0x0')+':'+c.token,126,106,260,p.cells,c.ink,c.accent));
  const w=(c.wallet||'0x0000000000');
  out.push(txt(256,428,(w.slice(0,6)+'····'+w.slice(-4)).toUpperCase(),{f:c.accent,s:14,ls:2,an:'middle',w:700}));
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(256,458,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,340,0.58,22),an:'middle'}));
  out.push(txt(256,480,([c.date,c.place].filter(Boolean).join(' · ')+' · NO '+pad3(c.token)).toUpperCase(),{f:c.ink,s:9,ls:2,an:'middle',op:0.6}));
  out.push(txt(256,56,'PROVABLY YOURS',{f:c.ink,s:10,ls:5,an:'middle',op:0.55}));
  return wrap(out.join(''),c.bg);}},
{id:'constellation',name:'27 Attendee Constellation',fam:'SYSTEMIC',tier:1,
 params:[{k:'links',l:'Neighbor links',t:'range',min:0,max:4,d:2}],
 render(p,c){const out=[];const claims=Math.max(c.claims||c.token,c.token);const pr=RNG(hashStr(c.seed+'const'));const pts=[];
  for(let i=1;i<=Math.min(claims,400);i++){pts.push({x:26+pr()*460,y:26+pr()*380,i});}
  const mine=pts[Math.min(c.token,pts.length)-1];
  if(p.links>0){for(const a of pts){let near=pts.filter(b=>b!==a).map(b=>({b,d:Math.hypot(a.x-b.x,a.y-b.y)})).sort((u,v)=>u.d-v.d).slice(0,p.links);
   for(const {b,d} of near)if(d<90)out.push(`<line x1="${a.x.toFixed(0)}" y1="${a.y.toFixed(0)}" x2="${b.x.toFixed(0)}" y2="${b.y.toFixed(0)}" stroke="${c.ink}" stroke-width="0.5" opacity="0.22"/>`);}}
  for(const pt of pts){if(pt===mine)continue;out.push(`<circle cx="${pt.x.toFixed(0)}" cy="${pt.y.toFixed(0)}" r="${(1.2+((pt.i*7)%10)/6).toFixed(1)}" fill="${c.ink}" opacity="${0.5+((pt.i*13)%10)/22}"/>`);}
  if(mine){out.push(`<circle cx="${mine.x.toFixed(0)}" cy="${mine.y.toFixed(0)}" r="10" fill="${c.accent}"/><circle cx="${mine.x.toFixed(0)}" cy="${mine.y.toFixed(0)}" r="17" fill="none" stroke="${c.accent}" stroke-width="1.5"/>`);
   out.push(txt(mine.x+24,mine.y+4,'YOU · '+pad3(c.token),{f:c.accent,s:11,ls:1,w:700}));}
  out.push(`<line x1="26" y1="428" x2="486" y2="428" stroke="${c.ink}" stroke-width="1" opacity="0.3"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(26,458,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,330,0.6,24)}));
  out.push(txt(26,480,(claims+' PRESENT SO FAR · '+(c.date||'')).toUpperCase(),{f:c.ink,s:9,ls:2,op:0.6}));
  out.push(txt(486,470,pad3(c.token),{f:c.accent,s:22,w:700,an:'end'}));
  return wrap(out.join(''),c.bg);}},
{id:'moire',name:'28 Tile and Moire',fam:'SYSTEMIC',tier:1,
 params:[{k:'mode',l:'Mode',t:'select',o:['moire lines','dot tile','half drop'],d:'moire lines'},{k:'phase',l:'Phase offset',t:'range',min:1,max:12,d:4}],
 render(p,c){const out=[];const r=c.rng;const ang=(c.token%12)+p.phase;
  if(p.mode==='moire lines'){let g1='',g2='';for(let i=-260;i<780;i+=7){g1+=`<line x1="${i}" y1="-140" x2="${i}" y2="652" stroke="${c.ink}" stroke-width="2"/>`;g2+=`<line x1="${i}" y1="-140" x2="${i}" y2="652" stroke="${c.accent}" stroke-width="2"/>`;}
   out.push(`<g opacity="0.55">${g1}</g><g opacity="0.5" transform="rotate(${ang} 256 256)">${g2}</g>`);}
  else if(p.mode==='dot tile'){for(let y=10;y<440;y+=22)for(let x=10;x<512;x+=22){const brk=(Math.floor(y/22)*24+Math.floor(x/22))===(c.token*7)%450;
   out.push(brk?GLYPHS.star(x-8,y-8,18,c.accent):`<circle cx="${x}" cy="${y}" r="${4+((x+y+c.token*13)%3)}" fill="${c.ink}" opacity="0.8"/>`);}}
  else{for(let row=0;row<11;row++)for(let col=0;col<7;col++){const x=col*76+(row%2?38:0)-20,y=row*44;const brk=(row*7+col)===(c.token*3)%70;
   out.push(`<path d="M${x} ${y+34} A34 34 0 0 1 ${x+34} ${y} L${x+34} ${y+34} Z" fill="${brk?c.accent:c.ink}" opacity="${brk?1:0.85}"/>`);}}
  out.push(`<rect x="0" y="430" width="512" height="82" fill="${c.bg}"/>`);
  out.push(`<line x1="0" y1="430" x2="512" y2="430" stroke="${c.ink}" stroke-width="2"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(22,464,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,320,0.6,26)}));
  out.push(txt(22,488,[c.date,c.place].filter(Boolean).join(' · ').toUpperCase(),{f:c.ink,s:9,ls:3,op:0.65}));
  out.push(txt(490,478,pad3(c.token),{f:c.accent,s:24,w:700,an:'end'}));
  return wrap(out.join(''),c.bg);}},
// ============ EMOJI ============
{id:'emoji_seal',name:'29 Emoji Seal',fam:'EMOJI',tier:1,note:'glyphs embedded as vector paths, original geometry',
 params:[{k:'glyph',l:'Glyph',t:'select',o:GLYPHKEYS,d:'eye'}],
 render(p,c){const r=c.rng;const out=[];const cx=256,cy=252;const rot=(r()-0.5)*16;
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(256,84,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,380,0.58,32),an:'middle'}));
  out.push(txt(256,112,'OFFICIAL SEAL',{f:c.ink,s:10,ls:6,an:'middle',op:0.55}));
  let blob='M ';const n=17;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;const rad=112+Math.sin(a*4+r()*7)*8+r()*9;blob+=`${i?'L':''}${(cx+Math.cos(a)*rad).toFixed(1)} ${(cy+Math.sin(a)*rad).toFixed(1)} `;}
  out.push(`<path d="${blob}Z" fill="${c.accent}"/>`);
  const drips=ri(r,0,3);for(let i=0;i<drips;i++){const a=r()*Math.PI*2;out.push(`<circle cx="${(cx+Math.cos(a)*136).toFixed(0)}" cy="${(cy+Math.sin(a)*126).toFixed(0)}" r="${4+r()*8}" fill="${c.accent}"/>`);}
  out.push(`<g transform="rotate(${rot} ${cx} ${cy})">${GLYPHS[p.glyph||'eye'](cx-56,cy-56,112,c.ink,c.accent)}</g>`);
  out.push(ringText('es'+c.token,cx,cy,88,('WITNESSED · NO '+pad3(c.token)+' · '+(c.date||'')).toUpperCase(),{f:c.ink,s:9,ls:3}));
  out.push(dataBand(c,470,c.ink,0.5));
  return wrap(out.join(''),c.bg);}},
{id:'emoji_field',name:'30 Emoji Field',fam:'EMOJI',tier:1,
 params:[{k:'glyph',l:'Field glyph',t:'select',o:GLYPHKEYS,d:'eye'},{k:'anomaly',l:'Anomaly glyph',t:'select',o:GLYPHKEYS,d:'heart'},{k:'size',l:'Glyph size',t:'range',min:22,max:52,d:34}],
 render(p,c){const out=[];const s=p.size;const gap=s+10;const cols=Math.floor(490/gap),rows=Math.floor(400/gap);
  const ar=RNG(hashStr(c.seed+'e'+c.token));const anom=ri(ar,0,cols*rows-1);
  const jr=RNG(hashStr(c.seed+'j'));
  for(let i=0;i<cols*rows;i++){const x=14+(i%cols)*gap+(jr()-0.5)*4,y=16+Math.floor(i/cols)*gap+(jr()-0.5)*4;
   if(i===anom)out.push(GLYPHS[p.anomaly||'heart'](x,y,s,c.accent,c.bg));
   else out.push(`<g opacity="0.9">${GLYPHS[p.glyph||'eye'](x,y,s,c.ink,c.bg)}</g>`);}
  out.push(`<rect x="0" y="436" width="512" height="76" fill="${c.ink}"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(20,468,nm,{f:c.bg,fam:'s',w:700,s:fit(nm,320,0.6,26)}));
  out.push(txt(20,492,('ONE OF THESE IS NOT LIKE THE OTHERS · NO '+pad3(c.token)).toUpperCase(),{f:c.bg,s:8,ls:2,op:0.7}));
  out.push(txt(492,480,(c.date?c.date.slice(-4):''),{f:c.accent,s:20,w:700,an:'end'}));
  return wrap(out.join(''),c.bg);}}
];
export const byId=Object.fromEntries(DIRECTIONS.map(d=>[d.id,d]));
export function defaults(dir){const o={};(dir.params||[]).forEach(p=>o[p.k]=p.d);return o;}
export function render(dirId,params,ctx){
  const d=byId[dirId];if(!d)return wrap('','#888');
  const p=Object.assign(defaults(d),params||{});
  const c=Object.assign({},ctx);
  c.rng=RNG(hashStr(String(ctx.seed)+':'+String(ctx.token)));
  try{return d.render(p,c);}catch(e){return wrap(`<text x="20" y="40" font-size="14" fill="#f00">render error: ${esc(e.message)}</text>`,'#fff');}
}
