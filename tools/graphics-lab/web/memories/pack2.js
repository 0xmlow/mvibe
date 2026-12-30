// MEMORIES renderer engine, expansion pack: directions 31 to 100.
// Animated (SMIL loops), dimensional, TCG and games, glyph and code, objects, generative systems.
import {txt,wrap,fit,tornPath,perfRow,barcode,ringText,GLYPHS,GLYPHKEYS,dataBand,pad3,grain,ri,pick,clamp,RNG,hashStr,esc,bloom,identicon,lumFn,photoImage} from './core.js';
const eye=(x,y,s)=>`<g><circle cx="${x}" cy="${y}" r="${s}" fill="#2962FF"/><circle cx="${x}" cy="${y}" r="${s*0.62}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${s*0.36}" fill="#00E5FF"/><circle cx="${x}" cy="${y}" r="${s*0.18}" fill="#0D0D0D"/></g>`;
const petal=(x,y,s,f,q)=>`<path d="M${x} ${y+s} A${s} ${s} 0 0 1 ${x+s} ${y} L${x+s} ${y+s} Z" fill="${f}"${q?` transform="rotate(${q*90} ${x+s/2} ${y+s/2})"`:''}/>`;
const foil=id=>`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF2E63"/><stop offset="0.25" stop-color="#D7FF1F"/><stop offset="0.5" stop-color="#00E5FF"/><stop offset="0.75" stop-color="#2962FF"/><stop offset="1" stop-color="#FF2E63"/></linearGradient>`;
const rarStroke=(c,id)=>c.rarity==='COMMON'?c.ink:(c.rarity==='RARE'?c.accent:`url(#${id})`);
const spin=(cx,cy,dur,rev)=>`<animateTransform attributeName="transform" type="rotate" from="${rev?360:0} ${cx} ${cy}" to="${rev?0:360} ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>`;
const nameBand=(c,ink2,y=452)=>{const nm=(c.name||'EVENT').toUpperCase();return txt(28,y,nm,{f:ink2,fam:'s',w:700,s:fit(nm,320,0.6,28)})+txt(28,y+22,[c.date,c.place].filter(Boolean).join(' · ').toUpperCase(),{f:ink2,s:9,ls:3,op:0.65})+txt(484,y+8,'NO '+pad3(c.token),{f:c.accent,s:13,ls:1,an:'end',w:700});};
const sprite=(rng,n)=>{const g=[];for(let y=0;y<n;y++){const row=[];for(let x=0;x<Math.ceil(n/2);x++)row.push(rng()>0.5);g.push(row);}return (x0,y0,cell,f,acc)=>{let s='';for(let y=0;y<n;y++)for(let x=0;x<n;x++){const half=x<Math.ceil(n/2)?x:n-1-x;if(!g[y][half])continue;s+=`<rect x="${x0+x*cell}" y="${y0+y*cell}" width="${cell}" height="${cell}" fill="${f}"/>`;}return s;};};
const MORSE={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..'};
const cube=(x,y,s,top,left,right)=>`<path d="M${x} ${y} l${s} ${-s/2} l${s} ${s/2} l${-s} ${s/2} Z" fill="${top}"/><path d="M${x} ${y} l${s} ${s/2} l0 ${s} l${-s} ${-s/2} Z" fill="${left}"/><path d="M${x+s} ${y+s/2} l${s} ${-s/2} l0 ${s} l${-s} ${s/2} Z" fill="${right}"/>`;
const shade=(hex,f)=>{const h=hex.replace('#','');const v=h.length===3?h.split('').map(x=>x+x).join(''):h;const n=[0,2,4].map(i=>clamp(Math.round(parseInt(v.slice(i,i+2),16)*f),0,255));return '#'+n.map(x=>x.toString(16).padStart(2,'0')).join('');};

export const DIRECTIONS2=[
// ===== ANIMATED =====
{id:'marquee_chase',name:'31 Marquee Chase',fam:'ANIMATED',tier:3,note:'loop for animation_url, static poster is Tier 1',params:[],
 render(p,c){const out=[];out.push(`<rect x="46" y="140" width="420" height="220" rx="18" fill="${c.ink}"/>`);
  const per=[];for(let x=62;x<466;x+=22)per.push([x,156],[x,344]);for(let y=178;y<344;y+=22)per.push([62,y],[450,y]);
  per.forEach(([bx,by],i)=>{out.push(`<circle cx="${bx}" cy="${by}" r="5.5" fill="${c.accent}"><animate attributeName="opacity" values="1;0.15;1" dur="1.2s" begin="${(i%6)*0.2}s" repeatCount="indefinite"/></circle>`);});
  const nm=(c.name||'EVENT').toUpperCase();out.push(txt(256,244,nm,{f:c.bg,fam:'s',w:700,s:fit(nm,330,0.6,42),an:'middle'}));
  out.push(txt(256,284,('TONIGHT ONLY · NO '+pad3(c.token)).toUpperCase(),{f:c.bg,s:12,ls:4,an:'middle',op:0.85}));
  out.push(txt(256,318,(c.date||'').toUpperCase(),{f:c.accent,s:11,ls:3,an:'middle'}));
  out.push(dataBand(c,420,c.ink,0.5));return wrap(out.join(''),c.bg);}},
{id:'flap_cycle',name:'32 Flap Cycle',fam:'ANIMATED',tier:3,note:'the settle loop; static board is Tier 1',params:[],
 render(p,c){const out=[];const rows=[(c.name||'EVENT').toUpperCase(),'NOW ARRIVING',('TOKEN '+pad3(c.token))];const cols=14,cw=30,chh=44;const ox=(512-cols*(cw+2))/2;let oy=150;
  rows.forEach((row,ri2)=>{const chars=row.slice(0,cols).padEnd(cols,' ');
   for(let i=0;i<cols;i++){const chx=ox+i*(cw+2);out.push(`<rect x="${chx}" y="${oy}" width="${cw}" height="${chh}" rx="3" fill="${c.ink}"/>`);
    out.push(`<g><text x="${chx+cw/2}" y="${oy+chh*0.72}" font-family="ui-monospace,Menlo,monospace" font-size="26" font-weight="700" fill="${ri2===2?c.accent:c.bg}" text-anchor="middle">${esc(chars[i])}<animate attributeName="opacity" values="1;1;0;1" keyTimes="0;0.85;0.9;1" dur="${3+i*0.13}s" repeatCount="indefinite"/></text></g>`);
    out.push(`<line x1="${chx}" y1="${oy+chh/2}" x2="${chx+cw}" y2="${oy+chh/2}" stroke="${c.bg}" stroke-width="1" opacity="0.3"/>`);}
   oy+=chh+10;});
  out.push(txt(256,120,(c.place||'').toUpperCase(),{f:c.ink,s:11,ls:5,an:'middle',op:0.6}));
  out.push(txt(256,346,(c.date||'').toUpperCase(),{f:c.ink,s:10,ls:3,an:'middle',op:0.5}));return wrap(out.join(''),c.bg);}},
{id:'breath_halftone',name:'33 Breathing Halftone',fam:'ANIMATED',tier:3,params:[],
 render(p,c){const L=lumFn(c);const out=[];const step=16;
  for(let y=step;y<430;y+=step)for(let x=step;x<500;x+=step){const v=1-L(x/512,y/430);const r0=(v*step*0.55).toFixed(1);if(r0<1)continue;
   out.push(`<circle cx="${x}" cy="${y}" r="${r0}" fill="${c.ink}"><animate attributeName="r" values="${r0};${(r0*1.16).toFixed(1)};${r0}" dur="${(3+(x+y)%5*0.6).toFixed(1)}s" repeatCount="indefinite"/></circle>`);}
  out.push(nameBand(c,c.ink));return wrap(out.join(''),c.bg);}},
{id:'orbit_clock',name:'34 Orbit Clock',fam:'ANIMATED',tier:3,params:[],
 render(p,c){const out=[];const cx=256,cy=236;
  for(let i=0;i<5;i++){const r0=52+i*36;out.push(`<circle cx="${cx}" cy="${cy}" r="${r0}" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.35"/>`);
   const mine=i===(c.token%5);out.push(`<g>${spin(cx,cy,10+i*7,i%2)}<circle cx="${cx+r0}" cy="${cy}" r="${mine?11:6}" fill="${mine?c.accent:c.ink}"/>${mine?`<text x="${cx+r0}" y="${cy-18}" font-family="ui-monospace,monospace" font-size="11" fill="${c.accent}" text-anchor="middle">${pad3(c.token)}</text>`:''}</g>`);}
  out.push(`<circle cx="${cx}" cy="${cy}" r="16" fill="${c.ink}"/>`);
  out.push(nameBand(c,c.ink));return wrap(out.join(''),c.bg);}},
{id:'name_rain',name:'35 Name Rain',fam:'ANIMATED',tier:3,params:[],
 render(p,c){const out=[];const nm=(c.name||'EVENT').toUpperCase();const r=c.rng;
  for(let col=0;col<11;col++){const x=24+col*46;const dur=(5+r()*7).toFixed(1);const acc=col===(c.token%11);
   let colStr='';for(let i=0;i<26;i++)colStr+=`<text x="0" y="${i*26}" font-family="ui-monospace,monospace" font-size="17" fill="${acc?c.accent:c.ink}" opacity="${acc?0.95:0.3+r()*0.4}">${esc(nm[(i+col)%nm.length])}</text>`;
   out.push(`<g transform="translate(${x} 0)"><g>${colStr}<animateTransform attributeName="transform" type="translate" from="0 -676" to="0 0" dur="${dur}s" repeatCount="indefinite"/></g><g transform="translate(0 676)">${colStr}<animateTransform attributeName="transform" type="translate" from="0 -676" to="0 676" dur="${dur}s" repeatCount="indefinite"/></g></g>`);}
  out.push(`<rect x="0" y="422" width="512" height="90" fill="${c.bg}"/>`);out.push(nameBand(c,c.ink,458));return wrap(out.join(''),c.bg);}},
{id:'neon_sign',name:'36 Neon Sign',fam:'ANIMATED',tier:3,params:[],
 render(p,c){const out=[];const nm=(c.name||'EVENT').toUpperCase();const fs=fit(nm,420,0.6,64);
  out.push(`<rect width="512" height="512" fill="${c.ink}"/><defs><filter id="ng"><feGaussianBlur stdDeviation="6"/></filter></defs>`);
  out.push(`<rect x="36" y="150" width="440" height="200" rx="22" fill="none" stroke="${c.accent}" stroke-width="3" opacity="0.5" filter="url(#ng)"/>`);
  out.push(`<rect x="36" y="150" width="440" height="200" rx="22" fill="none" stroke="${c.accent}" stroke-width="2"/>`);
  out.push(`<g filter="url(#ng)" opacity="0.9">${txt(256,262,nm,{f:c.accent,fam:'a',w:700,s:fs,an:'middle'})}</g>`);
  out.push(`<g>${txt(256,262,nm,{f:'#FFFFFF',fam:'a',w:700,s:fs,an:'middle'})}<animate attributeName="opacity" values="1;1;0.3;1;1;0.55;1" keyTimes="0;0.7;0.72;0.76;0.9;0.92;1" dur="4s" repeatCount="indefinite"/></g>`);
  out.push(txt(256,318,('OPEN · NO '+pad3(c.token)).toUpperCase(),{f:c.bg,s:12,ls:5,an:'middle',op:0.7}));
  out.push(txt(256,420,[c.date,c.place].filter(Boolean).join(' · ').toUpperCase(),{f:c.bg,s:10,ls:3,an:'middle',op:0.5}));return wrap(out.join(''),'');}},
{id:'scan_reveal',name:'37 Scan Reveal',fam:'ANIMATED',tier:3,params:[],
 render(p,c){const out=[];out.push(bloom(RNG(hashStr(c.seed+':'+c.token)),116,86,280,c.ink,c.accent));
  out.push(`<rect x="0" y="0" width="512" height="6" fill="${c.accent}" opacity="0.9"><animate attributeName="y" values="40;400;40" dur="5s" repeatCount="indefinite"/></rect>`);
  out.push(`<rect x="0" y="0" width="512" height="60" fill="${c.accent}" opacity="0.12"><animate attributeName="y" values="-20;340;-20" dur="5s" repeatCount="indefinite"/></rect>`);
  out.push(txt(28,44,'SCANNING MEMORY '+pad3(c.token),{f:c.ink,s:11,ls:3,op:0.7}));
  out.push(nameBand(c,c.ink));return wrap(out.join(''),c.bg);}},
{id:'pulse_line',name:'38 Pulse Line',fam:'ANIMATED',tier:3,params:[],
 render(p,c){const r=c.rng;const out=[];let d=`M0 256`;let x=0;const spikeX=60+(c.token%20)*19;
  while(x<512){if(Math.abs(x-spikeX)<12){d+=` L${x+3} 150 L${x+7} 360 L${x+11} 256`;x+=11;}else{d+=` L${x+14} ${246+ri(r,0,20)}`;x+=14;}}
  out.push(`<path d="${d}" fill="none" stroke="${c.ink}" stroke-width="2" opacity="0.3"/>`);
  out.push(`<path d="${d}" fill="none" stroke="${c.accent}" stroke-width="2.5" stroke-dasharray="90 1400"><animate attributeName="stroke-dashoffset" from="1490" to="0" dur="4s" repeatCount="indefinite"/></path>`);
  out.push(txt(spikeX,132,'YOU · '+pad3(c.token),{f:c.accent,s:11,ls:1,an:'middle',w:700}));
  for(let gx=0;gx<512;gx+=32)out.push(`<line x1="${gx}" y1="120" x2="${gx}" y2="380" stroke="${c.ink}" stroke-width="0.4" opacity="0.12"/>`);
  out.push(nameBand(c,c.ink));return wrap(out.join(''),c.bg);}},
{id:'confetti_fall',name:'39 Confetti Fall',fam:'ANIMATED',tier:3,note:'the seamless loop of direction 24',params:[],
 render(p,c){const cr=RNG(hashStr(c.seed+'cf'+c.token));const out=[];const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(256,250,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,420,0.58,54),an:'middle'}));
  out.push(txt(256,296,('NO '+pad3(c.token)+' · '+(c.date||'')).toUpperCase(),{f:c.ink,s:11,ls:3,an:'middle',op:0.7}));
  let pieces='';for(let i=0;i<120;i++){const x=cr()*512,y=cr()*512,s=3+cr()*8;const col=[c.ink,c.accent,c.accent,'#FFFFFF'][Math.floor(cr()*4)];
   pieces+=`<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${s.toFixed(0)}" height="${(s*1.4).toFixed(0)}" fill="${col}" transform="rotate(${(cr()*360).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`;}
  out.push(`<g><g>${pieces}<animateTransform attributeName="transform" type="translate" from="0 -512" to="0 0" dur="9s" repeatCount="indefinite"/></g><g>${pieces}<animateTransform attributeName="transform" type="translate" from="0 0" to="0 512" dur="9s" repeatCount="indefinite"/></g></g>`);
  return wrap(out.join(''),c.bg);}},
{id:'glitch_blink',name:'40 Glitch Blink',fam:'ANIMATED',tier:3,params:[],
 render(p,c){const base=bloom(RNG(hashStr(c.seed+':'+c.token)),126,96,260,c.ink,c.accent);const out=[];
  out.push(`<g opacity="0.7" style="mix-blend-mode:screen"><g>${base.replace(new RegExp(c.ink,'g'),'#FF2E63')}<animateTransform attributeName="transform" type="translate" values="0 0;0 0;-9 0;0 0;5 0;0 0" keyTimes="0;0.82;0.85;0.88;0.93;1" dur="3s" repeatCount="indefinite"/></g></g>`);
  out.push(`<g opacity="0.7" style="mix-blend-mode:screen"><g>${base.replace(new RegExp(c.ink,'g'),'#00E5FF')}<animateTransform attributeName="transform" type="translate" values="0 0;0 0;9 0;0 0;-5 0;0 0" keyTimes="0;0.82;0.85;0.88;0.93;1" dur="3s" repeatCount="indefinite"/></g></g>`);
  out.push(base);
  out.push(`<rect x="0" y="200" width="512" height="14" fill="${c.bg}" opacity="0"><animate attributeName="opacity" values="0;0;1;0" keyTimes="0;0.83;0.86;1" dur="3s" repeatCount="indefinite"/></rect>`);
  out.push(nameBand(c,c.ink));return wrap(out.join(''),c.bg);}},
// ===== DIMENSIONAL =====
{id:'iso_room',name:'41 Iso Room',fam:'DIMENSIONAL',tier:1,params:[],
 render(p,c){const out=[];const dk=shade(c.ink,1),md=shade(c.accent,0.8);
  out.push(`<path d="M256 96 L448 192 L256 288 L64 192 Z" fill="${shade(c.bg,0.88)}" stroke="${c.ink}" stroke-width="1.5"/>`);
  out.push(`<path d="M64 192 L256 288 L256 456 L64 360 Z" fill="${shade(c.bg,0.72)}" stroke="${c.ink}" stroke-width="1.5"/>`);
  out.push(`<path d="M448 192 L256 288 L256 456 L448 360 Z" fill="${shade(c.bg,0.6)}" stroke="${c.ink}" stroke-width="1.5"/>`);
  for(let i=1;i<4;i++){out.push(`<line x1="${64+i*48}" y1="${192+i*24}" x2="${256+i*48}" y2="${288-((4-i)*0)+i*24-96+72}" stroke="${c.ink}" stroke-width="0" />`);}
  out.push(`<g transform="translate(96 236) scale(1 0.9) skewY(26.5)" transform-origin="0 0">${bloom(RNG(hashStr(c.seed+':'+c.token)),0,0,120,c.ink,c.accent)}</g>`);
  out.push(`<g transform="translate(300 236) scale(1 0.9) skewY(-26.5)">${bloom(RNG(hashStr(c.seed+'b'+c.token)),0,0,110,c.accent,c.ink)}</g>`);
  out.push(`<line x1="256" y1="40" x2="256" y2="120" stroke="${c.ink}" stroke-width="2"/><circle cx="256" cy="130" r="12" fill="${c.accent}"/>`);
  out.push(txt(256,486,('THE ROOM WHERE IT HAPPENED · NO '+pad3(c.token)).toUpperCase(),{f:c.ink,s:9,ls:2,an:'middle',op:0.6}));
  out.push(txt(256,36,(c.name||'').toUpperCase(),{f:c.ink,fam:'s',w:700,s:fit((c.name||''),380,0.58,26),an:'middle'}));
  return wrap(out.join(''),c.bg);}},
{id:'extrude_type',name:'42 Extruded Type',fam:'DIMENSIONAL',tier:1,params:[{k:'depth',l:'Depth',t:'range',min:6,max:26,d:14}],
 render(p,c){const out=[];const ch=(c.name||'E')[0].toUpperCase();
  for(let i=p.depth;i>0;i--)out.push(txt(256-i*2.4,268-i*2.4,ch,{f:i===p.depth?c.ink:shade(c.accent,0.4+0.6*(1-i/p.depth)),fam:'s',w:700,s:280,an:'middle'}));
  out.push(txt(256,268,ch,{f:c.accent,fam:'s',w:700,s:280,an:'middle'}));
  out.push(txt(256,268,ch,{f:'none',fam:'s',w:700,s:280,an:'middle'}).replace('fill="none"',`fill="none" stroke="${c.ink}" stroke-width="2"`));
  out.push(nameBand(c,c.ink));return wrap(out.join(''),c.bg);}},
{id:'coin_flip',name:'43 Coin Flip',fam:'DIMENSIONAL',tier:3,note:'static coin face is Tier 1',params:[],
 render(p,c){const out=[];const cx=256,cy=226;
  out.push(`<g transform="translate(${cx} ${cy})"><g><animateTransform attributeName="transform" type="scale" values="1 1;0.08 1;1 1;0.08 1;1 1" keyTimes="0;0.25;0.5;0.75;1" dur="6s" repeatCount="indefinite"/>`);
  out.push(`<circle cx="0" cy="0" r="130" fill="${c.accent}"/><circle cx="0" cy="0" r="118" fill="none" stroke="${c.bg}" stroke-width="2"/>`);
  for(let a=0;a<360;a+=12)out.push(`<line x1="${(Math.cos(a*Math.PI/180)*124).toFixed(1)}" y1="${(Math.sin(a*Math.PI/180)*124).toFixed(1)}" x2="${(Math.cos(a*Math.PI/180)*130).toFixed(1)}" y2="${(Math.sin(a*Math.PI/180)*130).toFixed(1)}" stroke="${c.bg}" stroke-width="3"/>`);
  out.push(`<text x="0" y="22" font-family="Georgia,serif" font-weight="700" font-size="64" fill="${c.bg}" text-anchor="middle">${esc(pad3(c.token))}</text>`);
  out.push(`<text x="0" y="-58" font-family="ui-monospace,monospace" font-size="13" letter-spacing="3" fill="${c.bg}" text-anchor="middle">${esc((c.name||'').toUpperCase().slice(0,16))}</text>`);
  out.push(`<text x="0" y="78" font-family="ui-monospace,monospace" font-size="10" letter-spacing="2" fill="${c.bg}" text-anchor="middle">${esc((c.date||'').toUpperCase())}</text>`);
  out.push('</g></g>');
  out.push(`<ellipse cx="${cx}" cy="392" rx="110" ry="14" fill="${c.ink}" opacity="0.18"/>`);
  out.push(dataBand(c,470,c.ink,0.55));return wrap(out.join(''),c.bg);}},
{id:'stage_riser',name:'44 Stage Riser',fam:'DIMENSIONAL',tier:1,params:[],
 render(p,c){const r=c.rng;const out=[];out.push(`<rect width="512" height="512" fill="${c.ink}"/>`);
  for(let i=0;i<3;i++){const bx=120+i*100+ri(r,-20,20);out.push(`<path d="M${bx} 60 L${bx-70} 330 L${bx+70} 330 Z" fill="${c.accent}" opacity="0.14"/>`);out.push(`<circle cx="${bx}" cy="58" r="9" fill="${c.accent}"/>`);}
  out.push(`<path d="M96 330 L416 330 L470 400 L42 400 Z" fill="${shade(c.ink,2.2)}" stroke="${c.bg}" stroke-width="1" opacity="0.9"/>`);
  out.push(`<path d="M42 400 L470 400 L470 430 L42 430 Z" fill="${shade(c.ink,1.6)}"/>`);
  const cr=RNG(hashStr(c.seed+'cr'+c.token));const heads=Math.min(60,Math.max(8,Math.floor((c.claims||20)/3)));
  for(let i=0;i<heads;i++)out.push(`<circle cx="${40+cr()*430}" cy="${446+cr()*44}" r="${7+cr()*6}" fill="${c.bg}" opacity="${0.16+cr()*0.3}"/>`);
  const nm=(c.name||'EVENT').toUpperCase();out.push(txt(256,220,nm,{f:c.bg,fam:'s',w:700,s:fit(nm,360,0.58,44),an:'middle'}));
  out.push(txt(256,256,('LIVE · NO '+pad3(c.token)+' · '+(c.date||'')).toUpperCase(),{f:c.accent,s:11,ls:3,an:'middle'}));
  return wrap(out.join(''),'');}},
{id:'voxel_stack',name:'45 Voxel Stack',fam:'DIMENSIONAL',tier:1,params:[{k:'n',l:'Grid',t:'range',min:4,max:7,d:5}],
 render(p,c){const out=[];const n=p.n;const h=hashStr((c.wallet||'0x0')+':'+c.token);const r=RNG(h);const s=Math.floor(150/n);
  const grid=[];for(let y=0;y<n;y++){grid.push([]);for(let x=0;x<Math.ceil(n/2);x++)grid[y].push(r()>0.45);}
  const cells=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const half=x<Math.ceil(n/2)?x:n-1-x;if(grid[y][half])cells.push([x,y]);}
  cells.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1]));
  const ai=ri(r,0,Math.max(0,cells.length-1));
  cells.forEach(([x,y],i)=>{const px=256+(x-y)*s,py=170+(x+y)*s/2;const col=i===ai?c.accent:c.ink;
   out.push(cube(px-s,py,s,shade(col,1.25),shade(col,0.8),shade(col,0.55)));});
  const w=(c.wallet||'0x0');
  out.push(txt(256,86,'BUILT FROM '+(w.slice(0,6)+'····'+w.slice(-4)).toUpperCase(),{f:c.ink,s:10,ls:3,an:'middle',op:0.6}));
  out.push(nameBand(c,c.ink));return wrap(out.join(''),c.bg);}},
{id:'paper_fold',name:'46 Paper Fold',fam:'DIMENSIONAL',tier:1,params:[],
 render(p,c){const r=c.rng;const out=[];const pts=[];const n=6;
  for(let y=0;y<=n;y++){pts.push([]);for(let x=0;x<=n;x++)pts[y].push([x*512/n+(x>0&&x<n?(r()-0.5)*40:0),y*430/n+(y>0&&y<n?(r()-0.5)*40:0)]);}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const q=[pts[y][x],pts[y][x+1],pts[y+1][x+1],pts[y+1][x]];const lit=0.45+r()*0.75;
   const col=((x+y*n)===(c.token%(n*n)))?c.accent:shade(c.ink,lit);
   out.push(`<path d="M${q.map(pt=>pt[0].toFixed(0)+' '+pt[1].toFixed(0)).join(' L')} Z" fill="${col}" stroke="${c.bg}" stroke-width="1"/>`);}
  out.push(`<rect x="0" y="430" width="512" height="82" fill="${c.bg}"/>`);
  out.push(nameBand(c,c.ink,462));return wrap(out.join(''),c.bg);}},
// ===== TCG AND GAMES =====
{id:'tcg_card',name:'47 Trading Card',fam:'TCG + GAMES',tier:1,note:'rarity from token hash, foil for epic and up',params:[{k:'flavor',l:'Flavor text',t:'text',d:'You had to be there.'}],
 render(p,c){const out=[];const bs=rarStroke(c,'fo1');out.push(`<defs>${foil('fo1')}</defs>`);
  out.push(`<rect x="86" y="26" width="340" height="460" rx="20" fill="${c.ink}"/>`);
  out.push(`<rect x="86" y="26" width="340" height="460" rx="20" fill="none" stroke="${bs}" stroke-width="${c.rarity==='COMMON'?2:5}"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(`<rect x="102" y="42" width="308" height="34" rx="8" fill="${c.bg}"/>`);
  out.push(txt(112,65,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,230,0.6,18)}));
  out.push(txt(402,65,pad3(c.token),{f:c.accent,s:15,w:700,an:'end'}));
  out.push(`<rect x="102" y="84" width="308" height="196" fill="${c.bg}"/>`);
  if(c.photo)out.push(photoImage(c,102,84,308,196));else out.push(bloom(RNG(hashStr(c.seed+':'+c.token)),160,96,180,c.ink,c.accent));
  if(c.rarity==='EPIC'||c.rarity==='LEGENDARY'){let hol='';for(let i=-300;i<600;i+=26)hol+=`<line x1="${i}" y1="84" x2="${i+160}" y2="280" stroke="url(#fo1)" stroke-width="9" opacity="0.16"/>`;out.push(`<g>${hol}</g>`);}
  out.push(`<rect x="102" y="288" width="308" height="24" fill="${c.accent}"/>`);
  out.push(txt(112,305,('MEMORY · '+(c.place||'SOMEWHERE')).toUpperCase().slice(0,30),{f:c.ink,s:11,ls:2,w:700}));
  out.push(`<rect x="102" y="320" width="308" height="112" fill="${c.bg}"/>`);
  out.push(txt(256,352,'"'+(p.flavor||'')+'"',{f:c.ink,fam:'s',s:fit(p.flavor||'',270,0.5,15),an:'middle'}));
  out.push(txt(256,384,(c.date||'').toUpperCase(),{f:c.ink,s:10,ls:3,an:'middle',op:0.7}));
  out.push(txt(256,412,c.rarity+' · '+pad3(c.token)+'/'+(c.total||'X'),{f:c.rarity==='COMMON'?c.ink:c.accent,s:11,ls:3,an:'middle',w:700}));
  out.push(`<circle cx="256" cy="456" r="10" fill="${c.rarity==='COMMON'?c.bg:'none'}" stroke="${bs}" stroke-width="3"/>`);
  return wrap(out.join(''),c.bg);}},
{id:'rarity_frame',name:'48 Rarity Frame',fam:'TCG + GAMES',tier:1,params:[],
 render(p,c){const out=[];out.push(`<defs>${foil('fo2')}</defs>`);const bs=rarStroke(c,'fo2');
  const w2={COMMON:2,RARE:4,EPIC:7,LEGENDARY:11}[c.rarity];
  for(let i=0;i<(c.rarity==='LEGENDARY'?3:c.rarity==='EPIC'?2:1);i++)out.push(`<rect x="${40+i*14}" y="${40+i*14}" width="${432-i*28}" height="${432-i*28}" fill="none" stroke="${bs}" stroke-width="${w2-i*2}"/>`);
  out.push(bloom(RNG(hashStr(c.seed+':'+c.token)),166,150,180,c.ink,c.accent));
  out.push(txt(88,110,c.rarity,{f:c.rarity==='COMMON'?c.ink:c.accent,s:22,ls:8,w:700}));
  out.push(txt(424,110,pad3(c.token),{f:c.ink,s:22,an:'end',w:700}));
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(256,392,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,330,0.58,26),an:'middle'}));
  out.push(txt(256,418,[c.date,c.place].filter(Boolean).join(' · ').toUpperCase(),{f:c.ink,s:9,ls:3,an:'middle',op:0.65}));
  return wrap(out.join(''),c.bg);}},
{id:'booster_pack',name:'49 Booster Pack',fam:'TCG + GAMES',tier:1,params:[],
 render(p,c){const r=c.rng;const out=[];out.push(`<defs>${foil('fo3')}</defs>`);
  out.push(`<rect x="126" y="60" width="260" height="392" fill="${c.ink}"/>`);
  out.push(`<rect x="126" y="60" width="260" height="392" fill="url(#fo3)" opacity="0.14"/>`);
  let z1='M126 92 ';for(let x=126;x<386;x+=12)z1+=`L${x+6} 84 L${x+12} 92 `;out.push(`<path d="${z1}" fill="none" stroke="${c.bg}" stroke-width="2"/>`);
  let z2='M126 420 ';for(let x=126;x<386;x+=12)z2+=`L${x+6} 428 L${x+12} 420 `;out.push(`<path d="${z2}" fill="none" stroke="${c.bg}" stroke-width="2"/>`);
  out.push(`<circle cx="256" cy="216" r="76" fill="${c.bg}"/>`);
  out.push(bloom(RNG(hashStr(c.seed+':'+c.token)),206,166,100,c.ink,c.accent));
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(256,330,nm,{f:c.bg,fam:'s',w:700,s:fit(nm,220,0.6,26),an:'middle'}));
  out.push(txt(256,358,'ONE MEMORY INSIDE',{f:c.accent,s:11,ls:3,an:'middle',w:700}));
  out.push(txt(256,390,('NO '+pad3(c.token)+' OF '+(c.total||'X')).toUpperCase(),{f:c.bg,s:10,ls:3,an:'middle',op:0.8}));
  out.push(dataBand(c,486,c.ink,0.5));return wrap(out.join(''),c.bg);}},
{id:'holo_sticker',name:'50 Holo Sticker',fam:'TCG + GAMES',tier:3,note:'the animated sweep; static foil is Tier 1',params:[],
 render(p,c){const out=[];out.push(`<defs>${foil('fo4')}<clipPath id="hc"><circle cx="256" cy="236" r="150"/></clipPath></defs>`);
  out.push(`<circle cx="256" cy="236" r="162" fill="#FFFFFF"/>`);
  out.push(`<circle cx="256" cy="236" r="150" fill="url(#fo4)"/>`);
  out.push(`<g clip-path="url(#hc)"><rect x="-200" y="60" width="180" height="380" fill="#FFFFFF" opacity="0.35" transform="skewX(-20)"><animate attributeName="x" values="-260;600;-260" dur="4s" repeatCount="indefinite"/></rect></g>`);
  out.push(bloom(RNG(hashStr(c.seed+':'+c.token)),196,176,120,'#0D0D0D','#FFFFFF'));
  out.push(ringText('hs'+c.token,256,236,126,((c.name||'')+' · NO '+pad3(c.token)+' · '+(c.date||'')).toUpperCase(),{f:'#0D0D0D',s:12,ls:3}));
  out.push(dataBand(c,470,c.ink,0.55));return wrap(out.join(''),c.bg);}},
{id:'stat_sheet',name:'51 Stat Sheet',fam:'TCG + GAMES',tier:1,params:[],
 render(p,c){const out=[];const h=RNG(hashStr(c.seed+'st'+c.token));
  const stats=[['PRESENCE',60+ri(h,0,40)],['TIMING',30+ri(h,0,70)],['VOLUME',ri(h,10,100)],['MEMORY',100],['LUCK',ri(h,5,100)]];
  out.push(`<rect x="46" y="36" width="420" height="440" fill="none" stroke="${c.ink}" stroke-width="2.5"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(66,80,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,290,0.6,30)}));
  out.push(txt(446,80,'LV '+(c.token%99+1),{f:c.accent,s:20,w:700,an:'end'}));
  out.push(`<line x1="66" y1="98" x2="446" y2="98" stroke="${c.ink}" stroke-width="1.5"/>`);
  stats.forEach(([lbl,val],i)=>{const y=140+i*52;
   out.push(txt(66,y,lbl,{f:c.ink,s:12,ls:3}));
   out.push(`<rect x="180" y="${y-13}" width="240" height="16" fill="none" stroke="${c.ink}" stroke-width="1.5"/>`);
   out.push(`<rect x="182" y="${y-11}" width="${(val*2.36).toFixed(0)}" height="12" fill="${lbl==='MEMORY'?c.accent:c.ink}"/>`);
   out.push(txt(446,y,String(val),{f:c.ink,s:11,an:'end'}));});
  out.push(txt(66,428,('CLASS: ATTENDEE · ROLL '+(c.token%20+1)+' OF 20').toUpperCase(),{f:c.ink,s:10,ls:2,op:0.7}));
  out.push(txt(66,450,([c.date,c.place].filter(Boolean).join(' · ')).toUpperCase(),{f:c.ink,s:9,ls:2,op:0.55}));
  out.push(txt(446,440,pad3(c.token),{f:c.accent,s:24,w:700,an:'end'}));
  return wrap(out.join(''),c.bg);}},
{id:'achievement',name:'52 Achievement',fam:'TCG + GAMES',tier:1,params:[],
 render(p,c){const out=[];out.push(`<rect width="512" height="512" fill="${c.ink}"/>`);
  const pct=Math.max(0.1,Math.min(99.9,((c.claims||c.token)/(c.total||100))*100)).toFixed(1);
  out.push(`<rect x="46" y="186" width="420" height="140" rx="14" fill="${shade(c.ink,2.4)}" stroke="${c.accent}" stroke-width="2"/>`);
  out.push(`<circle cx="116" cy="256" r="42" fill="${c.accent}"/>`);
  out.push(GLYPHS.star(94,234,44,c.ink));
  out.push(txt(178,232,'MEMORY UNLOCKED',{f:c.accent,s:11,ls:4,w:700}));
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(178,266,nm,{f:c.bg,fam:'s',w:700,s:fit(nm,250,0.6,24)}));
  out.push(txt(178,296,(pct+' PERCENT OF HOLDERS HAVE THIS').toUpperCase(),{f:c.bg,s:9,ls:2,op:0.6}));
  const w=(c.wallet||'0x0');
  out.push(txt(256,382,(w.slice(0,6)+'····'+w.slice(-4)+' · NO '+pad3(c.token)).toUpperCase(),{f:c.bg,s:11,ls:3,an:'middle',op:0.8}));
  out.push(txt(256,414,(c.date||'').toUpperCase(),{f:c.bg,s:9,ls:3,an:'middle',op:0.5}));
  return wrap(out.join(''),'');}},
{id:'arcade_cart',name:'53 Arcade Cartridge',fam:'TCG + GAMES',tier:1,note:'single view has a playable seeded arcade game',params:[],
 render(p,c){const out=[];out.push(`<rect x="116" y="56" width="280" height="360" rx="14" fill="${c.ink}"/>`);
  for(let y=76;y<120;y+=10)out.push(`<line x1="132" y1="${y}" x2="380" y2="${y}" stroke="${c.bg}" stroke-width="3" opacity="0.35"/>`);
  out.push(`<rect x="146" y="140" width="220" height="200" fill="${c.bg}"/>`);
  out.push(bloom(RNG(hashStr(c.seed+':'+c.token)),176,160,160,c.ink,c.accent));
  out.push(`<rect x="146" y="140" width="220" height="30" fill="${c.accent}"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(256,161,nm,{f:c.ink,s:fit(nm,190,0.62,15),ls:1,an:'middle',w:700}));
  out.push(txt(256,368,'PLAYABLE MEMORY',{f:c.bg,s:11,ls:4,an:'middle',w:700}));
  out.push(txt(256,392,('CART NO '+pad3(c.token)+' · 1 CREDIT').toUpperCase(),{f:c.accent,s:10,ls:2,an:'middle'}));
  out.push(`<rect x="166" y="416" width="180" height="16" fill="${shade(c.ink,1.8)}"/>`);
  out.push(dataBand(c,478,c.ink,0.55));return wrap(out.join(''),c.bg);}},
{id:'highscore',name:'54 High Score',fam:'TCG + GAMES',tier:1,params:[],
 render(p,c){const out=[];out.push(`<rect width="512" height="512" fill="${c.ink}"/>`);
  for(let y=0;y<512;y+=4)out.push(`<line x1="0" y1="${y}" x2="512" y2="${y}" stroke="#000" stroke-width="1" opacity="0.14"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(256,80,nm,{f:c.accent,s:fit(nm,380,0.62,30),ls:3,an:'middle',w:700}));
  out.push(txt(256,112,'HALL OF PRESENCE',{f:c.bg,s:11,ls:6,an:'middle',op:0.7}));
  const hr=RNG(hashStr(c.seed+'hs'));const w=(c.wallet||'0XAAA');const ini=(w.replace(/0X/i,'').toUpperCase().replace(/[^A-Z]/g,'')+'AAA').slice(0,3);
  const myRank=Math.min(10,c.token);
  for(let i=1;i<=10;i++){const y=150+i*30;const mine=i===myRank;const f=mine?c.accent:c.bg;
   out.push(txt(96,y,String(i).padStart(2,' ')+'.',{f,s:15,w:700}));
   out.push(txt(160,y,mine?ini:pick(hr,['KAI','REM','LUZ','OBI','MAE','ZED','NIA','ASH','JUN','ORA']),{f,s:15,ls:4,w:700}));
   out.push(txt(416,y,mine?pad3(c.token)+'0':String(ri(hr,100,980))+'0',{f,s:15,an:'end',w:700}));
   if(mine)out.push(txt(440,y,'<',{f:c.accent,s:15,w:700}));}
  out.push(`<g>${txt(256,486,'PRESS CLAIM TO CONTINUE',{f:c.bg,s:11,ls:3,an:'middle'})}<animate attributeName="opacity" values="1;0;1" dur="1.4s" repeatCount="indefinite"/></g>`);
  return wrap(out.join(''),'');}},
{id:'pixel_sprite',name:'55 Pixel Sprite',fam:'TCG + GAMES',tier:1,params:[{k:'n',l:'Sprite cells',t:'range',min:7,max:13,d:9}],
 render(p,c){const out=[];const n=p.n;const r=RNG(hashStr((c.wallet||'0x0')+':'+c.seed+':'+c.token));const cell=Math.floor(300/n);const ox=(512-cell*n)/2,oy=76;
  const cells=[];for(let y=0;y<n;y++)for(let x=0;x<Math.ceil(n/2);x++){if(r()>0.52)continue;cells.push([x,y]);if(x!==n-1-x)cells.push([n-1-x,y]);}
  const ai=ri(r,0,Math.max(0,cells.length-1));
  cells.forEach(([x,y],i)=>out.push(`<rect x="${ox+x*cell}" y="${oy+y*cell}" width="${cell}" height="${cell}" fill="${i===ai?c.accent:c.ink}"/>`));
  out.push(txt(256,52,'PLAYER '+pad3(c.token),{f:c.ink,s:13,ls:5,an:'middle',w:700}));
  out.push(nameBand(c,c.ink));return wrap(out.join(''),c.bg);}},
{id:'level_map',name:'56 Level Map',fam:'TCG + GAMES',tier:1,params:[],
 render(p,c){const r=c.rng;const out=[];const gy=360;
  out.push(`<rect x="0" y="${gy}" width="512" height="40" fill="${c.ink}"/>`);
  for(let x=0;x<512;x+=32)out.push(`<rect x="${x+1}" y="${gy+1}" width="30" height="38" fill="none" stroke="${c.bg}" stroke-width="1" opacity="0.25"/>`);
  let px2=40;for(let i=0;i<5;i++){px2+=ri(r,40,80);const py=gy-ri(r,50,150);const pw=ri(r,60,100);
   out.push(`<rect x="${px2}" y="${py}" width="${pw}" height="14" fill="${c.ink}"/>`);
   if(r()>0.5)out.push(petal(px2+pw/2-9,py-20,18,c.accent,ri(r,0,3)));px2+=pw;}
  const prog=clamp((c.claims||c.token)/(c.total||100),0.05,0.95);
  out.push(`<circle cx="${(40+prog*400).toFixed(0)}" cy="${gy-14}" r="12" fill="${c.accent}"/>`);
  out.push(txt((40+prog*400).toFixed(0),gy-36,'YOU',{f:c.accent,s:10,ls:2,an:'middle',w:700}));
  out.push(`<line x1="472" y1="${gy}" x2="472" y2="${gy-90}" stroke="${c.ink}" stroke-width="4"/><path d="M472 ${gy-90} l30 12 l-30 12 Z" fill="${c.accent}"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(30,70,'WORLD '+((c.token%8)+1)+' · '+nm,{f:c.ink,s:fit('WORLD 8 '+nm,380,0.62,20),ls:2,w:700}));
  out.push(txt(30,96,(pad3(c.token)+' OF '+(c.total||'X')+' CHECKPOINTS CLAIMED').toUpperCase(),{f:c.ink,s:10,ls:2,op:0.6}));
  out.push(dataBand(c,470,c.ink,0.55));return wrap(out.join(''),c.bg);}},
{id:'insert_coin',name:'57 Insert Coin',fam:'TCG + GAMES',tier:3,note:'blink loop; static screen is Tier 1',params:[],
 render(p,c){const out=[];out.push(`<rect width="512" height="512" fill="${c.ink}"/>`);
  for(let y=0;y<512;y+=3)out.push(`<line x1="0" y1="${y}" x2="512" y2="${y}" stroke="#000" stroke-width="1" opacity="0.12"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(256,200,nm,{f:c.accent,fam:'a',w:700,s:fit(nm,420,0.6,54),an:'middle'}));
  out.push(txt(256,240,'THE MEMORY GAME',{f:c.bg,s:12,ls:6,an:'middle',op:0.7}));
  out.push(`<g>${txt(256,330,'INSERT COIN',{f:c.bg,s:24,ls:6,an:'middle',w:700})}<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="1.2s" repeatCount="indefinite"/></g>`);
  out.push(txt(256,380,'CREDITS '+pad3(c.token),{f:c.accent,s:13,ls:3,an:'middle'}));
  out.push(txt(120,470,'© '+(c.date?c.date.slice(-4):'2026'),{f:c.bg,s:10,ls:2,op:0.5}));
  out.push(txt(392,470,(c.place||'').toUpperCase(),{f:c.bg,s:10,ls:2,an:'end',op:0.5}));
  return wrap(out.join(''),'');}},
{id:'dice_roll',name:'58 Dice Roll',fam:'TCG + GAMES',tier:1,params:[],
 render(p,c){const out=[];const d1=(c.token%6)+1,d2=(Math.floor(c.token/6)%6)+1;
  const die=(cx,cy,v,rot)=>{let s=`<g transform="rotate(${rot} ${cx} ${cy})"><rect x="${cx-58}" y="${cy-58}" width="116" height="116" rx="18" fill="#FFFFFF" stroke="${c.ink}" stroke-width="2.5"/>`;
   const P={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
   P[v].forEach(([dx,dy])=>s+=`<circle cx="${cx+dx*30}" cy="${cy+dy*30}" r="11" fill="${v===1?c.accent:c.ink}"/>`);return s+'</g>';};
  out.push(`<rect x="36" y="120" width="440" height="270" rx="22" fill="${c.ink}"/>`);
  out.push(`<rect x="52" y="136" width="408" height="238" rx="14" fill="none" stroke="${c.bg}" stroke-width="1.5" opacity="0.35"/>`);
  out.push(die(180,256,d1,-8));out.push(die(336,256,d2,6));
  out.push(txt(256,110,('THE HOUSE REMEMBERS · ROLL '+pad3(c.token)).toUpperCase(),{f:c.ink,s:11,ls:3,an:'middle',op:0.7}));
  out.push(txt(256,356,('POINT IS '+(d1+d2)).toUpperCase(),{f:c.bg,s:13,ls:5,an:'middle',w:700}));
  out.push(nameBand(c,c.ink,452));return wrap(out.join(''),c.bg);}},
// ===== GLYPH AND CODE =====
{id:'emoji_math',name:'59 Emoji Equation',fam:'GLYPH + CODE',tier:1,params:[{k:'a',l:'First glyph',t:'select',o:GLYPHKEYS,d:'heart'},{k:'b',l:'Second glyph',t:'select',o:GLYPHKEYS,d:'bolt'},{k:'out',l:'Result glyph',t:'select',o:GLYPHKEYS,d:'star'}],
 render(p,c){const out=[];const y=200;
  out.push(GLYPHS[p.a||'heart'](70,y-45,90,c.ink,c.bg));
  out.push(txt(206,y+16,'+',{f:c.ink,s:52,an:'middle',fam:'a'}));
  out.push(GLYPHS[p.b||'bolt'](242,y-45,90,c.ink,c.bg));
  out.push(txt(378,y+16,'=',{f:c.ink,s:52,an:'middle',fam:'a'}));
  out.push(GLYPHS[p.out||'star'](398,y-45,90,c.accent,c.bg));
  out.push(nameBand(c,c.ink));return wrap(out.join(''),c.bg);}},
{id:'kaomoji',name:'60 Kaomoji Card',fam:'GLYPH + CODE',tier:1,params:[],
 render(p,c){const faces=['(  ^ _ ^  )','( o _ o )','\\ ( ^ o ^ ) /','( ; _ ; )','( > _ < )','( ._. )','( ^ . ^ )'];const face=faces[(c.token-1)%faces.length];const out=[];
  out.push(txt(256,246,face,{f:c.ink,s:fit(face,420,0.6,52),an:'middle',w:700}));
  out.push(txt(256,300,('MOOD OF NO '+pad3(c.token)).toUpperCase(),{f:c.accent,s:12,ls:4,an:'middle',w:700}));
  out.push(nameBand(c,c.ink));return wrap(out.join(''),c.bg);}},
{id:'ascii_frame',name:'61 ASCII Window',fam:'GLYPH + CODE',tier:1,params:[],
 render(p,c){const out=[];const nm=(c.name||'EVENT').toUpperCase().slice(0,22);const W=30;
  const bar='+'+'-'.repeat(W)+'+';const pad2=s=>'|'+(' '+s).padEnd(W,' ')+'|';
  const rows=[bar,pad2('[ '+nm+' ]  x'),bar,pad2(''),pad2('MEMORY '+pad3(c.token)+' OF '+(c.total||'X')),pad2(''),pad2((c.date||'').toUpperCase()),pad2((c.place||'').toUpperCase()),pad2(''),pad2('STATUS: WITNESSED'),pad2(''),pad2('[ OK ]      [ KEEP ]'),bar];
  rows.forEach((rw,i)=>out.push(txt(256,150+i*22,rw,{f:i===9?c.accent:c.ink,s:15,an:'middle',w:i===1?700:400})));
  out.push(txt(256,96,'C:\\MEMORIES\\'+pad3(c.token),{f:c.ink,s:11,ls:2,an:'middle',op:0.5}));
  return wrap(out.join(''),c.bg);}},
{id:'punch_tape',name:'62 Punch Tape',fam:'GLYPH + CODE',tier:1,params:[],
 render(p,c){const out=[];const nm=((c.name||'EVENT')+' '+pad3(c.token)).toUpperCase();const rows=Math.min(nm.length,17);
  out.push(`<rect x="176" y="0" width="160" height="512" fill="${c.ink}"/>`);
  for(let i=0;i<rows;i++){const code=nm.charCodeAt(i);const y=36+i*27;
   for(let b=0;b<8;b++){const on=(code>>b)&1;const x=196+b*16+(b>3?10:0);
    if(on)out.push(`<circle cx="${x}" cy="${y}" r="5.5" fill="${b===2?c.accent:c.bg}"/>`);else out.push(`<circle cx="${x}" cy="${y}" r="5.5" fill="none" stroke="${c.bg}" stroke-width="1" opacity="0.25"/>`);}
   out.push(`<circle cx="${196+3*16+5}" cy="${y}" r="2.2" fill="${c.bg}" opacity="0.6"/>`);
   out.push(txt(160,y+4,nm[i],{f:c.ink,s:12,an:'end',op:0.6}));}
  out.push(txt(360,40,'8 BIT RECORD',{f:c.ink,s:10,ls:2,rot:90,op:0.55}));
  out.push(txt(256,496,('READS: '+nm).toUpperCase().slice(0,40),{f:c.ink,s:9,ls:2,an:'middle',op:0.6}));
  return wrap(out.join(''),c.bg);}},
{id:'morse_ring',name:'63 Morse Ring',fam:'GLYPH + CODE',tier:1,params:[],
 render(p,c){const out=[];const nm=(c.name||'EVENT').toUpperCase().replace(/[^A-Z]/g,'');const cx=256,cy=236;
  let code=[];for(const ch of nm){const m=MORSE[ch];if(m){for(const s of m)code.push(s);code.push(' ');}}
  code=code.slice(0,60);const n=code.length;const accIdx=c.token%Math.max(1,n);
  code.forEach((s,i)=>{const a=i/n*Math.PI*2-Math.PI/2;const f=i===accIdx?c.accent:c.ink;
   const x=cx+Math.cos(a)*150,y=cy+Math.sin(a)*150;
   if(s==='.')out.push(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="7" fill="${f}"/>`);
   else if(s==='-')out.push(`<rect x="-13" y="-4.5" width="26" height="9" rx="4.5" fill="${f}" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(a*180/Math.PI+90).toFixed(0)})"/>`);});
  out.push(txt(cx,cy+8,pad3(c.token),{f:c.ink,fam:'s',w:700,s:56,an:'middle'}));
  out.push(txt(cx,cy+34,'SAYS THE NAME',{f:c.ink,s:9,ls:3,an:'middle',op:0.5}));
  out.push(nameBand(c,c.ink));return wrap(out.join(''),c.bg);}},
{id:'barcode_wall',name:'64 Barcode Wall',fam:'GLYPH + CODE',tier:1,params:[],
 render(p,c){const out=[];const br=RNG(hashStr(c.seed+'bw'));const accBand=c.token%5;
  for(let row=0;row<5;row++){const y=30+row*80;
   out.push(barcode(24,y,464,58,br,row===accBand?c.accent:c.ink));
   out.push(txt(24,y+72,row===accBand?('NO '+pad3(c.token)):String(ri(br,10000,99999)),{f:row===accBand?c.accent:c.ink,s:10,ls:4,op:row===accBand?1:0.5,w:row===accBand?700:400}));}
  out.push(nameBand(c,c.ink,462));return wrap(out.join(''),c.bg);}},
{id:'code_grid',name:'65 Code Grid',fam:'GLYPH + CODE',tier:1,note:'scans to nowhere: the memory is the code',params:[],
 render(p,c){const out=[];const n=25;const cell=13;const ox=(512-n*cell)/2,oy=60;const qr=RNG(hashStr(c.seed+':'+c.token+':q'));
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){if((x<8&&y<8)||(x>n-9&&y<8)||(x<8&&y>n-9))continue;if(x>8&&x<16&&y>8&&y<16)continue;
   if(qr()>0.52)out.push(`<rect x="${ox+x*cell}" y="${oy+y*cell}" width="${cell}" height="${cell}" fill="${c.ink}"/>`);}
  const finder=(fx,fy)=>`<rect x="${fx}" y="${fy}" width="${cell*7}" height="${cell*7}" fill="none" stroke="${c.ink}" stroke-width="${cell}"/><rect x="${fx+cell*2}" y="${fy+cell*2}" width="${cell*3}" height="${cell*3}" fill="${c.ink}"/>`;
  out.push(finder(ox,oy));out.push(finder(ox+cell*(n-7),oy));out.push(finder(ox,oy+cell*(n-7)));
  out.push(identicon((c.wallet||'0x0')+':'+c.token,ox+cell*9.5,oy+cell*9.5,cell*6,5,c.accent,c.ink));
  out.push(txt(256,470,('SCANS TO NOWHERE · THE MEMORY IS THE CODE').toUpperCase(),{f:c.ink,s:10,ls:2,an:'middle',op:0.6}));
  out.push(txt(256,494,((c.name||'')+' · NO '+pad3(c.token)).toUpperCase(),{f:c.accent,s:10,ls:2,an:'middle',w:700}));
  return wrap(out.join(''),c.bg);}},
{id:'stamp_sheet',name:'66 Stamp Sheet',fam:'GLYPH + CODE',tier:1,params:[],
 render(p,c){const out=[];const cols=5,rows=5;const sw=88,sh=76;const ox=(512-cols*sw)/2,oy=44;
  const mine=(c.token-1)%(cols*rows);
  for(let i=0;i<cols*rows;i++){const x=ox+(i%cols)*sw,y=oy+Math.floor(i/cols)*sh;const isMine=i===mine;
   out.push(`<rect x="${x+5}" y="${y+5}" width="${sw-10}" height="${sh-10}" fill="${isMine?c.accent:c.ink}" opacity="${isMine?1:0.85}"/>`);
   out.push(`<g opacity="0.9">${petal(x+sw/2-14,y+sh/2-18,28,c.bg,i%4)}</g>`);
   out.push(txt(x+sw-12,y+sh-12,String(i+1),{f:c.bg,s:8,an:'end',op:0.8}));}
  for(let x=0;x<=cols;x++)out.push(perfRow(ox+x*sw,oy,Math.floor(rows*sh/14)+1,14,2.4,c.bg,true));
  for(let y=0;y<=rows;y++)out.push(perfRow(ox,oy+y*sh,Math.floor(cols*sw/14)+1,14,2.4,c.bg));
  out.push(txt(256,472,('SHEET OF '+(c.total||'X')+' · YOURS IS '+pad3(c.token)).toUpperCase(),{f:c.ink,s:10,ls:2,an:'middle',op:0.7}));
  out.push(txt(256,494,((c.name||'')+' · '+(c.date||'')).toUpperCase(),{f:c.ink,s:9,ls:2,an:'middle',op:0.5}));
  return wrap(out.join(''),c.bg);}},
{id:'binary_rain',name:'67 Binary Rain',fam:'GLYPH + CODE',tier:3,note:'static field is Tier 1',params:[],
 render(p,c){const out=[];const r=c.rng;out.push(`<rect width="512" height="512" fill="${c.ink}"/>`);
  for(let col=0;col<16;col++){const x=18+col*31;const dur=(4+r()*8).toFixed(1);const acc=col===(c.token%16);
   let s='';for(let i=0;i<22;i++)s+=`<text x="0" y="${i*26}" font-family="ui-monospace,monospace" font-size="16" fill="${acc?c.accent:c.bg}" opacity="${acc?0.95:(0.15+r()*0.4).toFixed(2)}">${r()>0.5?1:0}</text>`;
   out.push(`<g transform="translate(${x} 0)"><g>${s}<animateTransform attributeName="transform" type="translate" from="0 -572" to="0 0" dur="${dur}s" repeatCount="indefinite"/></g><g>${s}<animateTransform attributeName="transform" type="translate" from="0 0" to="0 572" dur="${dur}s" repeatCount="indefinite"/></g></g>`);}
  out.push(`<rect x="86" y="206" width="340" height="100" fill="${c.ink}" opacity="0.92"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(256,252,nm,{f:c.bg,fam:'s',w:700,s:fit(nm,300,0.6,30),an:'middle'}));
  out.push(txt(256,284,('DECODED · NO '+pad3(c.token)).toUpperCase(),{f:c.accent,s:11,ls:4,an:'middle'}));
  return wrap(out.join(''),'');}},
{id:'crossword',name:'68 Crossword',fam:'GLYPH + CODE',tier:1,params:[],
 render(p,c){const out=[];const nm=(c.name||'EVENT').toUpperCase().replace(/[^A-Z]/g,'').slice(0,11)||'EVENT';const dt=('DAY'+pad3(c.token)).slice(0,6);
  const n=11,cell=32;const ox=(512-n*cell)/2,oy=52;const cr=RNG(hashStr(c.seed+'cw'));
  const rowY=3,colX=clamp(2+(c.token%6),1,n-2);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const inRow=y===rowY&&x<nm.length;const inCol=x===colX&&y>=rowY&&y<rowY+dt.length;
   if(inRow||inCol){out.push(`<rect x="${ox+x*cell}" y="${oy+y*cell}" width="${cell}" height="${cell}" fill="#FFFFFF" stroke="${c.ink}" stroke-width="1.5"/>`);
    const ch=inRow?nm[x]:dt[y-rowY];out.push(txt(ox+x*cell+cell/2,oy+y*cell+cell*0.72,ch,{f:(inRow&&inCol)?c.accent:c.ink,s:18,an:'middle',w:700}));}
   else if(cr()>0.62)out.push(`<rect x="${ox+x*cell}" y="${oy+y*cell}" width="${cell}" height="${cell}" fill="${c.ink}"/>`);
   else out.push(`<rect x="${ox+x*cell}" y="${oy+y*cell}" width="${cell}" height="${cell}" fill="none" stroke="${c.ink}" stroke-width="0.8" opacity="0.3"/>`);}
  out.push(txt(ox,oy+n*cell+34,'1 ACROSS: WHERE YOU WERE',{f:c.ink,s:11,ls:1,op:0.75}));
  out.push(txt(ox,oy+n*cell+54,(colX)+' DOWN: WHEN NO '+pad3(c.token)+' ARRIVED',{f:c.ink,s:11,ls:1,op:0.75}));
  out.push(txt(512-ox,oy+n*cell+44,(c.date||'').toUpperCase(),{f:c.accent,s:10,ls:2,an:'end'}));
  return wrap(out.join(''),c.bg);}},
{id:'letterboard',name:'69 Letterboard',fam:'GLYPH + CODE',tier:1,params:[],
 render(p,c){const out=[];const r=c.rng;out.push(`<rect x="56" y="66" width="400" height="330" rx="10" fill="${c.ink}"/>`);
  for(let y=86;y<380;y+=24)out.push(`<line x1="70" y1="${y}" x2="442" y2="${y}" stroke="${c.bg}" stroke-width="1" opacity="0.12"/>`);
  const rows=[(c.name||'EVENT').toUpperCase(),'',(c.date||'').toUpperCase(),(c.place||'').toUpperCase(),'','NO '+pad3(c.token)];
  rows.forEach((row,i)=>{if(!row)return;let x=86;const y=126+i*48;
   for(const ch of row.slice(0,18)){out.push(txt(x,y+(r()-0.5)*3,ch,{f:i===5?c.accent:'#FFFFFF',fam:'a',s:26,w:700,rot:(r()-0.5)*6}));x+=22;}});
  out.push(txt(430,388,'E',{f:'#FFFFFF',fam:'a',s:26,w:700,rot:34,op:0.9}));
  out.push(dataBand(c,462,c.ink,0.5));return wrap(out.join(''),c.bg);}},
{id:'eye_chart',name:'70 Eye Chart',fam:'GLYPH + CODE',tier:1,params:[],
 render(p,c){const out=[];const src=((c.name||'EVENT')+' '+(c.place||'')).toUpperCase().replace(/[^A-Z0-9]/g,'')||'EVENT';
  let idx=0;const sizes=[64,44,32,24,18,13,10];const counts=[1,2,3,5,7,9,12];
  sizes.forEach((sz,i)=>{let line='';for(let j=0;j<counts[i];j++){line+=src[idx%src.length]+' ';idx++;}
   const y=96+[0,70,124,166,200,228,252][i];
   out.push(txt(256,y,line.trim(),{f:i===4?c.accent:c.ink,s:sz,ls:6,an:'middle',w:700}));
   out.push(txt(58,y,String(i+1),{f:c.ink,s:9,op:0.4}));});
  out.push(`<line x1="80" y1="382" x2="432" y2="382" stroke="${c.accent}" stroke-width="3"/>`);
  out.push(txt(256,412,'IF YOU CAN READ THIS YOU WERE CLOSE ENOUGH',{f:c.ink,s:10,ls:2,an:'middle',op:0.6}));
  out.push(txt(256,444,('NO '+pad3(c.token)+' · '+(c.date||'')).toUpperCase(),{f:c.ink,s:10,ls:3,an:'middle',op:0.8}));
  return wrap(out.join(''),c.bg);}},
// ===== OBJECTS =====
{id:'passport',name:'71 Passport Page',fam:'OBJECTS',tier:1,params:[],
 render(p,c){const r=c.rng;const out=[];
  for(let y=40;y<400;y+=18)out.push(`<line x1="30" y1="${y}" x2="482" y2="${y}" stroke="${c.ink}" stroke-width="0.5" opacity="0.08"/>`);
  out.push(`<line x1="256" y1="20" x2="256" y2="400" stroke="${c.ink}" stroke-width="1" opacity="0.2" stroke-dasharray="3 4"/>`);
  const st=(x,y,rot,acc)=>{const f=acc?c.accent:c.ink;let s=`<g transform="rotate(${rot} ${x} ${y})" opacity="${acc?1:0.5}">`;
   s+=`<rect x="${x-88}" y="${y-52}" width="176" height="104" rx="10" fill="none" stroke="${f}" stroke-width="2.5"/>`;
   s+=txt(x,y-28,acc?'ADMITTED':pick(r,['ENTERED','TRANSIT','EXITED']),{f,s:14,ls:4,an:'middle',w:700});
   s+=txt(x,y-6,acc?(c.name||'EVENT').toUpperCase().slice(0,16):'ELSEWHERE',{f,s:10,ls:2,an:'middle'});
   s+=txt(x,y+14,acc?(c.date||'').toUpperCase():'BEFORE',{f,s:8,ls:1,an:'middle'});
   s+=txt(x,y+34,acc?'NO '+pad3(c.token):'','')+`</g>`;return s;};
  out.push(st(150,120,-9,false));out.push(st(370,150,6,false));out.push(st(256,280,-4,true));
  const nm2=('P<MEM<'+(c.name||'EVENT').toUpperCase().replace(/[^A-Z]/g,'')+'<<'+pad3(c.token)).padEnd(40,'<');
  out.push(txt(256,442,nm2.slice(0,40),{f:c.ink,s:14,ls:2,an:'middle'}));
  out.push(txt(256,464,((c.wallet||'0x0').slice(0,18)+'<<<'+(c.date||'').replace(/ /g,'<')).toUpperCase().slice(0,40),{f:c.ink,s:14,ls:2,an:'middle'}));
  return wrap(out.join(''),c.bg);}},
{id:'library_card',name:'72 Library Card',fam:'OBJECTS',tier:1,params:[],
 render(p,c){const r=c.rng;const out=[];out.push(`<rect x="56" y="60" width="400" height="392" fill="#FFF9EC" stroke="${c.ink}" stroke-width="1.5"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(76,100,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,300,0.6,20)}));
  out.push(txt(76,124,'KEPT BY: '+(c.wallet||'0x0').slice(0,14).toUpperCase(),{f:c.ink,s:10,ls:1,op:0.7}));
  out.push(`<line x1="76" y1="140" x2="436" y2="140" stroke="${c.ink}" stroke-width="1.5"/>`);
  out.push(txt(96,158,'DATE DUE',{f:c.ink,s:9,ls:2,op:0.6}));out.push(txt(300,158,'BORROWER',{f:c.ink,s:9,ls:2,op:0.6}));
  const nstamps=Math.min(9,Math.max(2,Math.floor((c.claims||10)/12)+2));
  for(let i=0;i<9;i++){const y=182+i*28;out.push(`<line x1="76" y1="${y+8}" x2="436" y2="${y+8}" stroke="${c.ink}" stroke-width="0.7" opacity="0.35"/>`);
   if(i<nstamps){const mine=i===nstamps-1;
    out.push(txt(96,y,pick(r,['JUL','AUG','SEP','OCT'])+' '+ri(r,1,28)+" '26",{f:mine?c.accent:'#5A3B8F',s:12,rot:(r()-0.5)*4,w:700,op:mine?1:0.75}));
    out.push(txt(300,y,mine?('NO '+pad3(c.token)+' · YOU'):pick(r,['0X9A','0X4C','0XE1','0X77'])+'····',{f:mine?c.accent:c.ink,s:10,op:mine?1:0.5,w:mine?700:400}));}}
  out.push(txt(256,478,'NEVER DUE BACK',{f:c.ink,s:10,ls:4,an:'middle',op:0.6}));
  return wrap(out.join(''),c.bg);}},
{id:'punch_card',name:'73 Punch Card',fam:'OBJECTS',tier:1,params:[],
 render(p,c){const out=[];const r=c.rng;
  out.push(`<g transform="rotate(-3 256 256)"><path d="M66 140 L420 140 L446 166 L446 372 L66 372 Z" fill="#FFF6E3" stroke="${c.ink}" stroke-width="1.5"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(82,162,nm.slice(0,30)+' · '+pad3(c.token),{f:c.ink,s:10,ls:2}));
  for(let col=0;col<24;col++){const code=hashStr(nm+col+c.token);for(let row=0;row<10;row++){const x=84+col*15,y=186+row*17;
   if((code>>row)&1)out.push(`<rect x="${x}" y="${y}" width="9" height="12" fill="${col===(c.token%24)?c.accent:c.ink}"/>`);
   else out.push(txt(x+4.5,y+10,String(row),{f:c.ink,s:8,an:'middle',op:0.25}));}}
  out.push('</g>');
  out.push(txt(256,462,'DO NOT FOLD SPINDLE OR MUTILATE THE MEMORY',{f:c.ink,s:10,ls:2,an:'middle',op:0.6}));
  return wrap(out.join(''),c.bg);}},
{id:'cassette',name:'74 Cassette',fam:'OBJECTS',tier:3,note:'reels spin; static shell is Tier 1',params:[],
 render(p,c){const out=[];out.push(`<rect x="66" y="116" width="380" height="240" rx="12" fill="${c.ink}"/>`);
  out.push(`<rect x="86" y="136" width="340" height="96" rx="6" fill="${c.bg}"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(100,168,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,240,0.6,20)}));
  out.push(`<line x1="100" y1="186" x2="412" y2="186" stroke="${c.ink}" stroke-width="1"/>`);
  out.push(txt(100,206,('SIDE A · NO '+pad3(c.token)+' · '+(c.date||'')).toUpperCase(),{f:c.ink,s:9,ls:2,op:0.75}));
  out.push(txt(100,222,'RECORDED LIVE · PLAYS FOREVER',{f:c.accent,s:9,ls:2,w:700}));
  out.push(`<rect x="146" y="248" width="220" height="64" rx="32" fill="${c.bg}" opacity="0.15"/>`);
  [186,326].forEach((cx,i)=>{out.push(`<g><circle cx="${cx}" cy="280" r="26" fill="${c.bg}"/><g>${spin(cx,280,i?2.4:3.4)}${[0,60,120,180,240,300].map(a=>`<rect x="${cx-2}" y="${280-24}" width="4" height="10" fill="${c.ink}" transform="rotate(${a} ${cx} ${280})"/>`).join('')}</g></g>`);});
  out.push(`<rect x="206" y="264" width="100" height="32" fill="none" stroke="${c.bg}" stroke-width="1" opacity="0.4"/>`);
  [96,416].forEach(x=>out.push(`<circle cx="${x}" cy="340" r="4" fill="${c.bg}" opacity="0.5"/>`));
  out.push(dataBand(c,436,c.ink,0.55));return wrap(out.join(''),c.bg);}},
{id:'vinyl',name:'75 Vinyl',fam:'OBJECTS',tier:3,note:'rotation loop; the still is Tier 1',params:[],
 render(p,c){const out=[];const cx=256,cy=236;
  out.push(`<g>${spin(cx,cy,8)}<circle cx="${cx}" cy="${cy}" r="186" fill="${c.ink}"/>`);
  for(let r0=88;r0<180;r0+=7)out.push(`<circle cx="${cx}" cy="${cy}" r="${r0}" fill="none" stroke="${c.bg}" stroke-width="0.7" opacity="${r0%21===0?0.3:0.12}"/>`);
  const aAng=(c.token*37)%360;
  out.push(`<path d="M ${cx+Math.cos(aAng*Math.PI/180)*100} ${cy+Math.sin(aAng*Math.PI/180)*100} A 130 130 0 0 1 ${cx+Math.cos((aAng+50)*Math.PI/180)*130} ${cy+Math.sin((aAng+50)*Math.PI/180)*130}" fill="none" stroke="${c.accent}" stroke-width="3"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="70" fill="${c.accent}"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(`<text x="${cx}" y="${cy-14}" font-family="Georgia,serif" font-weight="700" font-size="${fit(nm,110,0.58,17)}" fill="${c.bg}" text-anchor="middle">${esc(nm)}</text>`);
  out.push(`<text x="${cx}" y="${cy+8}" font-family="ui-monospace,monospace" font-size="9" letter-spacing="2" fill="${c.bg}" text-anchor="middle">33 1/3 RPM · NO ${pad3(c.token)}</text>`);
  out.push(`<text x="${cx}" y="${cy+26}" font-family="ui-monospace,monospace" font-size="8" letter-spacing="1" fill="${c.bg}" text-anchor="middle" opacity="0.8">${esc((c.date||'').toUpperCase())}</text>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="6" fill="${c.bg}"/></g>`);
  out.push(txt(256,478,'THE NIGHT ON REPEAT',{f:c.ink,s:10,ls:4,an:'middle',op:0.55}));
  return wrap(out.join(''),c.bg);}},
{id:'matchbook',name:'76 Matchbook',fam:'OBJECTS',tier:1,params:[],
 render(p,c){const out=[];const used=Math.min(8,Math.floor((c.claims||10)/((c.total||100)/8)));
  out.push(`<rect x="146" y="270" width="220" height="150" fill="${c.ink}"/>`);
  for(let i=0;i<8;i++){const x=166+i*24;const burnt=i<used;
   out.push(`<rect x="${x}" y="200" width="9" height="88" fill="${burnt?shade(c.ink,1.6):'#E8C87A'}"/>`);
   out.push(`<circle cx="${x+4.5}" cy="196" r="8" fill="${burnt?c.ink:c.accent}"/>`);}
  out.push(`<rect x="146" y="120" width="220" height="86" fill="${c.ink}"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(256,158,nm,{f:c.bg,fam:'s',w:700,s:fit(nm,180,0.6,20),an:'middle'}));
  out.push(txt(256,182,(c.place||'').toUpperCase(),{f:c.bg,s:9,ls:2,an:'middle',op:0.7}));
  out.push(`<rect x="146" y="420" width="220" height="22" fill="${c.accent}"/>`);
  out.push(txt(256,436,'STRIKE GENTLY · NO '+pad3(c.token),{f:c.ink,s:9,ls:2,an:'middle',w:700}));
  out.push(txt(256,86,(used+' OF 8 MATCHES SPENT').toUpperCase(),{f:c.ink,s:10,ls:3,an:'middle',op:0.6}));
  out.push(dataBand(c,486,c.ink,0.5));return wrap(out.join(''),c.bg);}},
{id:'coaster',name:'77 Coaster',fam:'OBJECTS',tier:1,params:[],
 render(p,c){const r=c.rng;const out=[];const cx=256,cy=236;
  for(let i=0;i<3;i++){const gx=cx+(r()-0.5)*160,gy=cy+(r()-0.5)*160;out.push(`<circle cx="${gx.toFixed(0)}" cy="${gy.toFixed(0)}" r="${54+r()*20}" fill="none" stroke="${c.accent}" stroke-width="${5+r()*6}" opacity="0.18"/>`);}
  out.push(`<circle cx="${cx}" cy="${cy}" r="150" fill="#F6EFDF" stroke="${c.ink}" stroke-width="2"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="136" fill="none" stroke="${c.ink}" stroke-width="1" opacity="0.4"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(cx,cy-8,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,200,0.58,30),an:'middle',op:0.85}));
  out.push(txt(cx,cy+22,(c.date||'').toUpperCase(),{f:c.ink,s:10,ls:3,an:'middle',op:0.6}));
  out.push(ringText('co'+c.token,cx,cy,116,('LAST ROUND · NO '+pad3(c.token)+' · '+(c.place||'')).toUpperCase(),{f:c.ink,s:10,ls:4}));
  out.push(`<circle cx="${cx+70}" cy="${cy-64}" r="46" fill="none" stroke="${c.accent}" stroke-width="8" opacity="0.4"/>`);
  return wrap(out.join(''),c.bg);}},
{id:'polaroid_stack',name:'78 Polaroid Stack',fam:'OBJECTS',tier:2,note:'no photo: generative frames, still a stack',params:[],
 render(p,c){const out=[];const r=c.rng;
  const shot=(x,y,rot,i,top)=>{let s=`<g transform="rotate(${rot} ${x+110} ${y+130})">`;
   s+=`<rect x="${x}" y="${y}" width="220" height="260" fill="#FFFFFF" stroke="${c.ink}" stroke-width="1" opacity="${top?1:0.92}"/>`;
   if(c.photo&&top)s+=photoImage(c,x+14,y+14,192,192);
   else s+=`<rect x="${x+14}" y="${y+14}" width="192" height="192" fill="${c.ink}"/>`+bloom(RNG(hashStr(c.seed+'p'+i+c.token)),x+40,y+40,140,c.bg,c.accent);
   if(top)s+=`<text x="${x+110}" y="${y+240}" font-family="Georgia,serif" font-style="italic" font-size="17" fill="${c.ink}" text-anchor="middle">${esc((c.name||'')+' · no '+pad3(c.token))}</text>`;
   return s+'</g>';};
  out.push(shot(80,80,-8,1,false));out.push(shot(210,100,7,2,false));out.push(shot(140,140,-2,3,true));
  out.push(dataBand(c,478,c.ink,0.55));return wrap(out.join(''),c.bg);}},
{id:'postage',name:'79 Postage Stamp',fam:'OBJECTS',tier:1,params:[],
 render(p,c){const out=[];const x=116,y=86,w=280,h=340;
  out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c.ink}"/>`);
  out.push(perfRow(x,y,Math.floor(w/20)+1,20,6,c.bg));out.push(perfRow(x,y+h,Math.floor(w/20)+1,20,6,c.bg));
  out.push(perfRow(x,y,Math.floor(h/20)+1,20,6,c.bg,true));out.push(perfRow(x+w,y,Math.floor(h/20)+1,20,6,c.bg,true));
  out.push(`<rect x="${x+22}" y="${y+22}" width="${w-44}" height="${h-44}" fill="none" stroke="${c.bg}" stroke-width="1.5" opacity="0.6"/>`);
  out.push(bloom(RNG(hashStr(c.seed+':'+c.token)),x+62,y+70,156,c.bg,c.accent));
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(256,y+48,nm,{f:c.bg,fam:'s',w:700,s:fit(nm,210,0.6,20),an:'middle'}));
  out.push(txt(x+w-30,y+h-36,pad3(c.token),{f:c.accent,s:34,fam:'s',w:700,an:'end'}));
  out.push(txt(x+34,y+h-36,'FOREVER',{f:c.bg,s:10,ls:2,rot:-90,op:0.7}));
  out.push(`<g opacity="0.55"><path d="M60 160 Q 256 120 452 190" fill="none" stroke="${c.ink}" stroke-width="2"/><path d="M60 180 Q 256 140 452 210" fill="none" stroke="${c.ink}" stroke-width="2"/><circle cx="120" cy="130" r="34" fill="none" stroke="${c.ink}" stroke-width="2"/></g>`);
  out.push(dataBand(c,472,c.ink,0.55));return wrap(out.join(''),c.bg);}},
{id:'scratcher',name:'80 Scratcher',fam:'OBJECTS',tier:1,params:[],
 render(p,c){const r=c.rng;const out=[];
  out.push(`<rect x="66" y="76" width="380" height="360" rx="10" fill="${c.accent}"/>`);
  for(let i=0;i<20;i++)out.push(GLYPHS.star(76+(i%5)*76,86+Math.floor(i/5)*88,20,c.bg));
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(`<rect x="86" y="96" width="340" height="56" fill="${c.ink}"/>`);
  out.push(txt(256,132,nm,{f:c.bg,fam:'s',w:700,s:fit(nm,280,0.6,26),an:'middle'}));
  out.push(`<ellipse cx="256" cy="272" rx="140" ry="72" fill="#C9CDD3"/>`);
  let sc='';for(let i=0;i<30;i++){sc+=`<ellipse cx="${186+r()*140}" cy="${232+r()*80}" rx="${16+r()*30}" ry="${6+r()*10}" fill="${c.bg}" transform="rotate(${(r()-0.5)*40} 256 272)"/>`;}
  out.push(sc);
  out.push(txt(256,266,'WITNESSED',{f:c.ink,s:24,ls:4,an:'middle',w:700}));
  out.push(txt(256,294,'NO '+pad3(c.token)+' OF '+(c.total||'X'),{f:c.ink,s:13,ls:2,an:'middle',w:700}));
  out.push(txt(256,388,'EVERY TICKET WINS THE SAME PRIZE: PROOF',{f:c.ink,s:10,ls:2,an:'middle',w:700}));
  out.push(txt(256,414,(c.date||'').toUpperCase(),{f:c.ink,s:9,ls:3,an:'middle',op:0.7}));
  out.push(dataBand(c,478,c.ink,0.5));return wrap(out.join(''),c.bg);}},
{id:'luggage_tag',name:'81 Luggage Tag',fam:'OBJECTS',tier:1,params:[{k:'code',l:'Airport code',t:'text',d:'TYO'}],
 render(p,c){const out=[];const r=c.rng;
  out.push(`<path d="M340 60 Q 300 120 286 150" fill="none" stroke="${c.ink}" stroke-width="3"/>`);
  out.push(`<g transform="rotate(6 256 280)">`);
  out.push(`<path d="M156 150 L356 150 L376 190 L376 430 L136 430 L136 190 Z" fill="#F6EFDF" stroke="${c.ink}" stroke-width="2"/>`);
  out.push(`<circle cx="256" cy="182" r="12" fill="${c.bg}" stroke="${c.ink}" stroke-width="2"/><circle cx="256" cy="182" r="17" fill="none" stroke="${c.ink}" stroke-width="1"/>`);
  const code=(p.code||'AAA').slice(0,3).toUpperCase();
  out.push(txt(256,290,code,{f:c.ink,fam:'a',w:700,s:88,an:'middle'}));
  out.push(`<rect x="156" y="310" width="200" height="26" fill="${c.accent}" transform="rotate(0)"/>`);
  out.push(txt(256,328,(c.name||'EVENT').toUpperCase().slice(0,20),{f:c.ink,s:12,ls:2,an:'middle',w:700}));
  out.push(txt(256,366,('NO '+pad3(c.token)+' · '+(c.date||'')).toUpperCase(),{f:c.ink,s:10,ls:2,an:'middle',op:0.75}));
  out.push(barcode(176,384,160,28,r,c.ink));
  out.push('</g>');
  out.push(txt(256,486,'CARRIED THE WHOLE WAY',{f:c.ink,s:10,ls:4,an:'middle',op:0.5}));
  return wrap(out.join(''),c.bg);}},
{id:'keycard',name:'82 Key Card',fam:'OBJECTS',tier:1,params:[],
 render(p,c){const out=[];out.push(`<g transform="rotate(-4 256 256)">`);
  out.push(`<rect x="96" y="146" width="320" height="210" rx="16" fill="${c.ink}"/>`);
  out.push(`<rect x="96" y="176" width="320" height="34" fill="${shade(c.ink,2.6)}"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(118,254,nm,{f:c.bg,fam:'s',w:700,s:fit(nm,220,0.6,24)}));
  out.push(txt(118,282,'ROOM '+pad3(c.token),{f:c.accent,s:16,ls:3,w:700}));
  out.push(txt(118,308,('CHECK IN '+(c.date||'')).toUpperCase(),{f:c.bg,s:9,ls:2,op:0.7}));
  out.push(txt(118,326,'CHECK OUT NEVER',{f:c.bg,s:9,ls:2,op:0.7}));
  out.push(`<circle cx="374" cy="290" r="24" fill="none" stroke="${c.accent}" stroke-width="2"/><circle cx="374" cy="290" r="8" fill="${c.accent}"/>`);
  out.push('</g>');
  out.push(txt(256,440,'INSERT WITH MEMORY FACING UP',{f:c.ink,s:10,ls:3,an:'middle',op:0.55}));
  out.push(dataBand(c,470,c.ink,0.5));return wrap(out.join(''),c.bg);}},
{id:'parking_stub',name:'83 Parking Stub',fam:'OBJECTS',tier:1,params:[],
 render(p,c){const r=c.rng;const out=[];const x=166,w=180;
  out.push(`<rect x="${x}" y="50" width="${w}" height="410" fill="#FFF6E3" stroke="${c.ink}" stroke-width="1.5"/>`);
  out.push(`<rect x="${x}" y="50" width="${w}" height="70" fill="${c.accent}"/>`);
  out.push(txt(256,96,'LOT '+String.fromCharCode(65+(c.token%9)),{f:c.ink,fam:'a',w:700,s:36,an:'middle'}));
  out.push(txt(256,160,(c.name||'EVENT').toUpperCase().slice(0,16),{f:c.ink,s:12,ls:1,an:'middle',w:700}));
  const times=['ENTER '+ri(r,17,20)+':'+pad3(ri(r,10,59)).slice(1),'EVENT ALL OF IT','EXIT  NEVER QUITE'];
  times.forEach((t2,i)=>out.push(txt(196,200+i*28,t2,{f:c.ink,s:11,ls:1,op:0.8})));
  out.push(`<line x1="${x+16}" y1="290" x2="${x+w-16}" y2="290" stroke="${c.ink}" stroke-width="1" stroke-dasharray="4 4"/>`);
  out.push(txt(256,330,pad3(c.token),{f:c.accent,s:64,an:'middle',w:700}));
  out.push(txt(256,362,'KEEP WITH VEHICLE',{f:c.ink,s:8,ls:2,an:'middle',op:0.6}));
  out.push(barcode(x+30,380,w-60,40,r,c.ink));
  out.push(txt(256,444,(c.date||'').toUpperCase(),{f:c.ink,s:9,ls:2,an:'middle',op:0.7}));
  out.push(perfRow(x,120,Math.floor(w/14)+1,14,3,c.bg));
  return wrap(out.join(''),c.bg);}},
{id:'banknote',name:'84 Banknote',fam:'OBJECTS',tier:1,note:'portrait oval holds the claimer identicon',params:[],
 render(p,c){const out=[];const r=c.rng;
  out.push(`<rect x="36" y="136" width="440" height="240" fill="#F4F0E2" stroke="${c.ink}" stroke-width="2"/>`);
  out.push(`<rect x="48" y="148" width="416" height="216" fill="none" stroke="${c.ink}" stroke-width="1"/>`);
  for(let i=0;i<8;i++)out.push(`<circle cx="150" cy="256" r="${30+i*9}" fill="none" stroke="${c.ink}" stroke-width="0.6" opacity="0.3"/>`);
  for(let i=0;i<8;i++)out.push(`<circle cx="362" cy="256" r="${30+i*9}" fill="none" stroke="${c.accent}" stroke-width="0.6" opacity="0.3"/>`);
  out.push(`<ellipse cx="256" cy="252" rx="64" ry="78" fill="#FFFFFF" stroke="${c.ink}" stroke-width="1.5"/>`);
  out.push(identicon((c.wallet||'0x0'),226,216,60,5,c.ink,c.accent));
  out.push(txt(256,344,'THE BEARER WAS PRESENT',{f:c.ink,s:9,ls:3,an:'middle',op:0.8}));
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(256,178,'MEMORY NOTE OF '+nm.slice(0,22),{f:c.ink,fam:'s',w:700,s:fit('MEMORY NOTE OF '+nm,340,0.55,17),an:'middle'}));
  [[62,178],[450,178],[62,352],[450,352]].forEach(([tx2,ty],i)=>out.push(txt(tx2,ty,pad3(c.token),{f:i%3===0?c.ink:c.accent,s:17,w:700,an:i%2?'end':'start'})));
  let micro='';for(let i=0;i<6;i++)micro+=nm+' · ';
  out.push(txt(256,368,micro.slice(0,88),{f:c.ink,s:5,ls:1,an:'middle',op:0.5}));
  out.push(dataBand(c,440,c.ink,0.55));return wrap(out.join(''),c.bg);}},
{id:'certificate',name:'85 Certificate',fam:'OBJECTS',tier:1,params:[],
 render(p,c){const out=[];
  out.push(`<rect x="46" y="46" width="420" height="420" fill="none" stroke="${c.ink}" stroke-width="3"/>`);
  out.push(`<rect x="58" y="58" width="396" height="396" fill="none" stroke="${c.ink}" stroke-width="1"/>`);
  [[46,46],[466,46],[46,466],[466,466]].forEach(([cx2,cy2])=>out.push(`<circle cx="${cx2}" cy="${cy2}" r="14" fill="${c.bg}" stroke="${c.ink}" stroke-width="2"/><circle cx="${cx2}" cy="${cy2}" r="5" fill="${c.accent}"/>`));
  out.push(txt(256,120,'CERTIFICATE OF WITNESS',{f:c.ink,s:13,ls:6,an:'middle'}));
  out.push(txt(256,156,'this records that the holder of',{f:c.ink,fam:'s',s:14,an:'middle',op:0.75}));
  const w=(c.wallet||'0x0');
  out.push(txt(256,186,(w.slice(0,8)+'····'+w.slice(-6)).toUpperCase(),{f:c.accent,s:15,ls:2,an:'middle',w:700}));
  out.push(txt(256,216,'was in the room at',{f:c.ink,fam:'s',s:14,an:'middle',op:0.75}));
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(256,262,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,340,0.58,36),an:'middle'}));
  out.push(txt(256,294,[c.date,c.place].filter(Boolean).join(' · ').toUpperCase(),{f:c.ink,s:10,ls:3,an:'middle',op:0.7}));
  const sr=c.rng;let burst='';for(let a=0;a<360;a+=15)burst+=`<line x1="${(370+Math.cos(a*Math.PI/180)*30).toFixed(0)}" y1="${(388+Math.sin(a*Math.PI/180)*30).toFixed(0)}" x2="${(370+Math.cos(a*Math.PI/180)*40).toFixed(0)}" y2="${(388+Math.sin(a*Math.PI/180)*40).toFixed(0)}" stroke="${c.accent}" stroke-width="2"/>`;
  out.push(`<circle cx="370" cy="388" r="30" fill="${c.accent}"/>${burst}`);
  out.push(txt(370,394,pad3(c.token),{f:c.ink,s:15,an:'middle',w:700}));
  out.push(`<line x1="110" y1="396" x2="280" y2="396" stroke="${c.ink}" stroke-width="1"/>`);
  out.push(txt(195,414,'MEMORY NO '+pad3(c.token)+' OF '+(c.total||'X'),{f:c.ink,s:9,ls:2,an:'middle',op:0.7}));
  return wrap(out.join(''),c.bg);}},
{id:'newsprint',name:'86 Newsprint',fam:'OBJECTS',tier:2,note:'no photo: halftoned generative form',params:[],
 render(p,c){const out=[];const L=lumFn(c);const r=c.rng;
  out.push(`<rect width="512" height="512" fill="#F6F1E4"/>`);
  out.push(txt(36,52,'THE NIGHT EDITION',{f:c.ink,s:10,ls:4,op:0.7}));
  out.push(txt(476,52,(c.date||'').toUpperCase(),{f:c.ink,s:10,ls:2,an:'end',op:0.7}));
  out.push(`<line x1="36" y1="62" x2="476" y2="62" stroke="${c.ink}" stroke-width="2.5"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(36,116,nm,{f:c.ink,fam:'s',w:700,s:fit(nm,440,0.56,52)}));
  out.push(txt(36,148,'"YOU HAD TO BE THERE," SAYS EVERYONE WHO WAS',{f:c.ink,fam:'s',s:13,op:0.8}));
  const wx=36,wy=170,ww=210,wh=170;const step=7;
  for(let y=wy;y<wy+wh;y+=step)for(let x=wx;x<wx+ww;x+=step){const v=1-L((x-wx)/ww,(y-wy)/wh);const rad=v*step*0.55;if(rad>0.5)out.push(`<circle cx="${x}" cy="${y}" r="${rad.toFixed(1)}" fill="${c.ink}"/>`);}
  out.push(`<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="none" stroke="${c.ink}" stroke-width="1"/>`);
  out.push(txt(wx,wy+wh+16,'THE ROOM, MOMENTS BEFORE. NO '+pad3(c.token)+' WAS THERE.',{f:c.ink,s:8,ls:1,op:0.7}));
  for(let col=0;col<2;col++)for(let i=0;i<11;i++){const lw=col===0?200:440-280;out.push(`<rect x="${270+col*0}" y="${176+i*15}" width="${(270+206)>476?206:206-(i%3)*20}" height="7" fill="${c.ink}" opacity="0.22"/>`);}
  for(let i=0;i<8;i++)out.push(`<rect x="36" y="${372+i*15}" width="${440-(i%4)*30}" height="7" fill="${c.ink}" opacity="0.22"/>`);
  out.push(txt(476,494,'CONTINUED FOREVER, ONCHAIN',{f:c.accent,s:9,ls:2,an:'end',w:700}));
  return wrap(out.join(''),'');}},
{id:'found_poster',name:'87 Found Poster',fam:'OBJECTS',tier:2,note:'no photo: the mark is the subject',params:[],
 render(p,c){const out=[];const r=c.rng;
  out.push(`<rect x="76" y="36" width="360" height="440" fill="#FFFFFF" stroke="${c.ink}" stroke-width="2"/>`);
  out.push(txt(256,96,'FOUND',{f:c.ink,fam:'a',w:700,s:56,ls:6,an:'middle'}));
  out.push(txt(256,122,'ONE SHARED MEMORY',{f:c.ink,s:10,ls:4,an:'middle',op:0.7}));
  if(c.photo)out.push(photoImage(c,146,140,220,160));
  else{out.push(`<rect x="146" y="140" width="220" height="160" fill="${c.bg}" stroke="${c.ink}" stroke-width="1"/>`);out.push(bloom(RNG(hashStr(c.seed+':'+c.token)),186,150,140,c.ink,c.accent));}
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(256,330,'LAST SEEN AT '+nm.slice(0,20),{f:c.ink,s:12,ls:1,an:'middle',w:700}));
  out.push(txt(256,352,[c.date,c.place].filter(Boolean).join(' · ').toUpperCase(),{f:c.ink,s:9,ls:2,an:'middle',op:0.7}));
  out.push(txt(256,374,'ANSWERS TO NO '+pad3(c.token),{f:c.accent,s:11,ls:2,an:'middle',w:700}));
  const torn=Math.min(9,Math.floor((c.claims||5)/((c.total||90)/9)));
  for(let i=0;i<9;i++){const x=86+i*38;
   if(i<torn)out.push(`<path d="M${x+4} 400 L${x+30} 400 L${x+26} ${412+ri(r,0,10)} L${x+8} 408 Z" fill="#FFFFFF" stroke="${c.ink}" stroke-width="1" opacity="0.5"/>`);
   else{out.push(`<rect x="${x+4}" y="400" width="28" height="64" fill="#FFFFFF" stroke="${c.ink}" stroke-width="1"/>`);out.push(txt(x+18,444,pad3(c.token),{f:c.ink,s:8,rot:-90,an:'middle',op:0.7}));}}
  out.push(txt(256,494,torn+' OF 9 TABS TAKEN',{f:c.ink,s:9,ls:2,an:'middle',op:0.6}));
  return wrap(out.join(''),c.bg);}},
{id:'pennant',name:'88 Pennant',fam:'OBJECTS',tier:1,params:[],
 render(p,c){const out=[];
  out.push(`<line x1="86" y1="60" x2="86" y2="460" stroke="${c.ink}" stroke-width="6"/><circle cx="86" cy="56" r="8" fill="${c.accent}"/>`);
  out.push(`<path d="M92 120 L460 220 L92 320 Z" fill="${c.ink}"/>`);
  out.push(`<path d="M92 120 L460 220 L92 320 Z" fill="none" stroke="${c.accent}" stroke-width="5"/>`);
  out.push(`<rect x="92" y="120" width="26" height="200" fill="${c.accent}"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(`<text x="150" y="232" font-family="Arial,sans-serif" font-weight="700" font-size="${fit(nm,240,0.6,34)}" fill="${c.bg}" transform="rotate(8 150 232)" letter-spacing="2">${esc(nm)}</text>`);
  out.push(`<text x="150" y="262" font-family="ui-monospace,monospace" font-size="11" letter-spacing="2" fill="${c.accent}" transform="rotate(8 150 262)">NO ${pad3(c.token)} · ${esc((c.date?c.date.slice(-4):''))}</text>`);
  out.push(dataBand(c,478,c.ink,0.55));return wrap(out.join(''),c.bg);}},
// ===== SYSTEMS =====
{id:'flow_field',name:'89 Flow Field',fam:'SYSTEMS',tier:1,params:[{k:'n',l:'Lines',t:'range',min:30,max:120,d:70}],
 render(p,c){const r=c.rng;const out=[];const ang=(x,y)=>Math.sin(x*0.011+c.seed%7)+Math.cos(y*0.013);
  const accI=ri(r,0,p.n-1);
  for(let i=0;i<p.n;i++){let x=r()*512,y=r()*430;let d=`M${x.toFixed(1)} ${y.toFixed(1)}`;const steps=i===accI?60:ri(r,14,34);
   for(let s2=0;s2<steps;s2++){const a=ang(x,y);x+=Math.cos(a)*9;y+=Math.sin(a)*9;if(x<0||x>512||y<0||y>430)break;d+=` L${x.toFixed(1)} ${y.toFixed(1)}`;}
   out.push(`<path d="${d}" fill="none" stroke="${i===accI?c.accent:c.ink}" stroke-width="${i===accI?3.4:1.4}" opacity="${i===accI?1:0.4+r()*0.4}" stroke-linecap="round"/>`);}
  out.push(`<rect x="0" y="430" width="512" height="82" fill="${c.bg}"/>`);
  out.push(nameBand(c,c.ink,462));return wrap(out.join(''),c.bg);}},
{id:'ten_print',name:'90 Ten Print',fam:'SYSTEMS',tier:1,note:'petal-quadrant truchet on the blossom grid',params:[{k:'n',l:'Grid',t:'range',min:8,max:16,d:12}],
 render(p,c){const out=[];const n=p.n;const cell=Math.floor(430/n);const ox=(512-cell*n)/2;const tr=RNG(hashStr(c.seed+':'+c.token+':t'));
  const ai=ri(tr,0,n*n-1);
  for(let i=0;i<n*n;i++){const x=ox+(i%n)*cell,y=8+Math.floor(i/n)*cell;const q=ri(tr,0,3);
   out.push(petal(x,y,cell,i===ai?c.accent:c.ink,q));}
  out.push(`<rect x="0" y="${8+n*cell+4}" width="512" height="${512-(8+n*cell+4)}" fill="${c.bg}"/>`);
  out.push(nameBand(c,c.ink,468));return wrap(out.join(''),c.bg);}},
{id:'circle_pack',name:'91 Circle Pack',fam:'SYSTEMS',tier:1,params:[],
 render(p,c){const r=c.rng;const out=[];const placed=[];
  for(let tries=0;tries<400&&placed.length<70;tries++){const rad=placed.length<4?40+r()*46:6+r()*26;const x=rad+r()*(512-2*rad),y=rad+r()*(418-2*rad);
   if(placed.every(q=>Math.hypot(q.x-x,q.y-y)>q.r+rad+3))placed.push({x,y,r:rad});}
  const ai=c.token%placed.length;
  placed.forEach((q,i)=>{out.push(`<circle cx="${q.x.toFixed(0)}" cy="${q.y.toFixed(0)}" r="${q.r.toFixed(0)}" fill="${i===ai?c.accent:'none'}" stroke="${i===ai?c.accent:c.ink}" stroke-width="2"/>`);
   if(i===ai&&q.r>16)out.push(txt(q.x,q.y+4,pad3(c.token),{f:c.bg,s:Math.min(16,q.r*0.7),an:'middle',w:700}));});
  out.push(nameBand(c,c.ink));return wrap(out.join(''),c.bg);}},
{id:'weave',name:'92 Weave',fam:'SYSTEMS',tier:1,params:[],
 render(p,c){const out=[];const n=9;const bw=Math.floor(430/n);const accV=c.token%n;
  for(let i=0;i<n;i++){const x=16+i*(bw+6);out.push(`<rect x="${x}" y="8" width="${bw}" height="422" fill="${i===accV?c.accent:c.ink}" opacity="${i===accV?1:0.85}"/>`);}
  for(let j=0;j<n;j++){const y=8+j*(bw+6)*0.94;
   for(let i=0;i<n;i++){if((i+j)%2===0)continue;const x=16+i*(bw+6);
    out.push(`<rect x="${x-6}" y="${y}" width="${bw+12}" height="${bw*0.9}" fill="${shade(c.ink,0.75)}"/>`);}}
  out.push(`<rect x="0" y="430" width="512" height="82" fill="${c.bg}"/>`);
  out.push(nameBand(c,c.ink,462));return wrap(out.join(''),c.bg);}},
{id:'truchet_arcs',name:'93 Truchet Arcs',fam:'SYSTEMS',tier:1,params:[{k:'n',l:'Grid',t:'range',min:6,max:14,d:9}],
 render(p,c){const out=[];const n=p.n;const cell=Math.floor(430/n);const ox=(512-cell*n)/2;const tr=RNG(hashStr(c.seed+':'+c.token+':a'));
  const accRow=ri(tr,0,n-1);
  for(let gy=0;gy<n;gy++)for(let gx=0;gx<n;gx++){const x=ox+gx*cell,y=8+gy*cell;const f=gy===accRow?c.accent:c.ink;const w2=gy===accRow?4:2.6;
   if(tr()>0.5)out.push(`<path d="M${x+cell/2} ${y} A${cell/2} ${cell/2} 0 0 0 ${x} ${y+cell/2} M${x+cell} ${y+cell/2} A${cell/2} ${cell/2} 0 0 0 ${x+cell/2} ${y+cell}" fill="none" stroke="${f}" stroke-width="${w2}"/>`);
   else out.push(`<path d="M${x+cell/2} ${y} A${cell/2} ${cell/2} 0 0 1 ${x+cell} ${y+cell/2} M${x} ${y+cell/2} A${cell/2} ${cell/2} 0 0 1 ${x+cell/2} ${y+cell}" fill="none" stroke="${f}" stroke-width="${w2}"/>`);}
  out.push(`<rect x="0" y="${8+n*cell+2}" width="512" height="${512-(8+n*cell)}" fill="${c.bg}"/>`);
  out.push(nameBand(c,c.ink,466));return wrap(out.join(''),c.bg);}},
{id:'shatter',name:'94 Shatter',fam:'SYSTEMS',tier:1,params:[],
 render(p,c){const r=c.rng;const out=[];const cx=150+r()*212,cy=120+r()*180;const n=14;const accI=c.token%n;
  const angs=[];for(let i=0;i<n;i++)angs.push(i/n*Math.PI*2+(r()-0.5)*0.3);
  for(let i=0;i<n;i++){const a1=angs[i],a2=angs[(i+1)%n]+(i===n-1?Math.PI*2:0);const R=560;
   const pth=`M${cx.toFixed(0)} ${cy.toFixed(0)} L${(cx+Math.cos(a1)*R).toFixed(0)} ${(cy+Math.sin(a1)*R).toFixed(0)} L${(cx+Math.cos((a1+a2)/2)*R).toFixed(0)} ${(cy+Math.sin((a1+a2)/2)*R).toFixed(0)} L${(cx+Math.cos(a2)*R).toFixed(0)} ${(cy+Math.sin(a2)*R).toFixed(0)} Z`;
   out.push(`<path d="${pth}" fill="${i===accI?c.accent:shade(c.ink,0.5+r()*0.9)}" stroke="${c.bg}" stroke-width="2"/>`);}
  out.push(`<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="7" fill="${c.bg}"/>`);
  out.push(`<rect x="0" y="418" width="512" height="94" fill="${c.bg}"/>`);
  out.push(txt(28,412,'POINT OF IMPACT: THE MOMENT',{f:c.bg,s:9,ls:3,op:0.85}));
  out.push(nameBand(c,c.ink,452));return wrap(out.join(''),c.bg);}},
{id:'orbits_sys',name:'95 Orbit System',fam:'SYSTEMS',tier:1,params:[],
 render(p,c){const out=[];const cx=256,cy=226;const nPl=clamp(Math.floor((c.claims||c.token)/((c.total||100)/8))+1,1,8);
  out.push(`<circle cx="${cx}" cy="${cy}" r="26" fill="${c.ink}"/>`);
  for(let i=0;i<8;i++){const r0=54+i*22;out.push(`<ellipse cx="${cx}" cy="${cy}" rx="${r0}" ry="${r0*0.42}" fill="none" stroke="${c.ink}" stroke-width="1" opacity="${i<nPl?0.5:0.15}"/>`);
   if(i<nPl){const a=(c.seed+i*97+c.token*31)%360*Math.PI/180;const px2=cx+Math.cos(a)*r0,py=cy+Math.sin(a)*r0*0.42;const mine=i===(c.token%nPl);
    out.push(`<circle cx="${px2.toFixed(0)}" cy="${py.toFixed(0)}" r="${mine?10:5}" fill="${mine?c.accent:c.ink}"/>`);
    if(mine)out.push(txt(px2+16,py-8,pad3(c.token),{f:c.accent,s:11,w:700}));}}
  out.push(txt(256,410,(nPl+' BODIES IN ORBIT · SYSTEM STILL FORMING').toUpperCase(),{f:c.ink,s:9,ls:3,an:'middle',op:0.55}));
  out.push(nameBand(c,c.ink));return wrap(out.join(''),c.bg);}},
{id:'skyline',name:'96 Skyline',fam:'SYSTEMS',tier:1,params:[],
 render(p,c){const r=c.rng;const out=[];out.push(`<rect width="512" height="512" fill="${c.ink}"/>`);
  out.push(`<circle cx="416" cy="86" r="34" fill="${c.bg}" opacity="0.9"/>`);
  let x=0;const lit=[];while(x<512){const bw=ri(r,40,86),bh=ri(r,120,300);const bx=x;
   out.push(`<rect x="${bx}" y="${400-bh}" width="${bw-6}" height="${bh}" fill="${shade(c.ink,1.9)}"/>`);
   for(let wy=400-bh+12;wy<388;wy+=20)for(let wx=bx+8;wx<bx+bw-16;wx+=16){lit.push([wx,wy]);}
   x+=bw;}
  const myIdx=c.token%Math.max(1,lit.length);
  lit.forEach(([wx,wy],i)=>{const on=i===myIdx;const dim=(hashStr(i+':'+c.seed)%10)<3;
   if(on)out.push(`<rect x="${wx}" y="${wy}" width="8" height="11" fill="${c.accent}"/><circle cx="${wx+4}" cy="${wy+5}" r="14" fill="${c.accent}" opacity="0.25"/>`);
   else if(dim)out.push(`<rect x="${wx}" y="${wy}" width="8" height="11" fill="${c.bg}" opacity="0.35"/>`);});
  out.push(`<rect x="0" y="400" width="512" height="112" fill="${shade(c.ink,0.6)}"/>`);
  const nm=(c.name||'EVENT').toUpperCase();
  out.push(txt(28,446,nm,{f:c.bg,fam:'s',w:700,s:fit(nm,330,0.6,26)}));
  out.push(txt(28,470,('ONE LIGHT STILL ON · NO '+pad3(c.token)).toUpperCase(),{f:c.bg,s:9,ls:2,op:0.7}));
  out.push(txt(484,458,(c.date||'').toUpperCase(),{f:c.accent,s:10,ls:2,an:'end'}));
  return wrap(out.join(''),'');}},
{id:'topo_map',name:'97 Topo Map',fam:'SYSTEMS',tier:1,params:[],
 render(p,c){const r=c.rng;const out=[];const cx=200+r()*112,cy=170+r()*100;
  for(let i=1;i<=9;i++){let d='M ';const n=16;for(let j=0;j<=n;j++){const a=j/n*Math.PI*2;const rad=i*26+Math.sin(a*3+i)*10+Math.sin(a*5+c.seed%10)*7;
    d+=`${j?'L':''}${(cx+Math.cos(a)*rad).toFixed(0)} ${(cy+Math.sin(a)*rad*0.85).toFixed(0)} `;}
   out.push(`<path d="${d}Z" fill="none" stroke="${i===3?c.accent:c.ink}" stroke-width="${i===3?2.4:1.2}" opacity="${i===3?1:0.5}"/>`);}
  out.push(`<path d="M${cx-10} ${cy-10} L${cx+10} ${cy+10} M${cx+10} ${cy-10} L${cx-10} ${cy+10}" stroke="${c.accent}" stroke-width="3"/>`);
  out.push(txt(cx+20,cy-14,'IT HAPPENED HERE',{f:c.accent,s:10,ls:1,w:700}));
  const lat=(ri(r,10,89)+'.'+ri(r,100,999))+' N',lon=(ri(r,10,179)+'.'+ri(r,100,999))+' E';
  out.push(txt(28,58,lat+'  ·  '+lon,{f:c.ink,s:11,ls:2,op:0.7}));
  out.push(txt(28,80,'ELEVATION: PEAK OF THE NIGHT',{f:c.ink,s:9,ls:2,op:0.5}));
  out.push(nameBand(c,c.ink));return wrap(out.join(''),c.bg);}},
{id:'waveform',name:'98 Waveform',fam:'SYSTEMS',tier:1,params:[],
 render(p,c){const r=c.rng;const out=[];const n=72;const bw=512/n;
  const pos=Math.floor(clamp(c.token/(c.total||100),0.02,0.98)*n);
  for(let i=0;i<n;i++){const env=Math.sin(i/n*Math.PI);const h=(14+r()*170*env)*(r()>0.9?1.4:1);const x=i*bw;
   out.push(`<rect x="${x.toFixed(1)}" y="${(236-h/2).toFixed(0)}" width="${(bw*0.6).toFixed(1)}" height="${h.toFixed(0)}" rx="2" fill="${i<=pos?c.accent:c.ink}" opacity="${i<=pos?0.95:0.4}"/>`);}
  out.push(`<line x1="${(pos*bw).toFixed(0)}" y1="100" x2="${(pos*bw).toFixed(0)}" y2="372" stroke="${c.accent}" stroke-width="2"/>`);
  out.push(txt(pos*bw+8,110,'YOU ARRIVED',{f:c.accent,s:10,ls:2,w:700}));
  out.push(txt(28,398,'00:00',{f:c.ink,s:10,ls:1,op:0.5}));
  out.push(txt(484,398,'ALL NIGHT',{f:c.ink,s:10,ls:1,an:'end',op:0.5}));
  out.push(nameBand(c,c.ink));return wrap(out.join(''),c.bg);}},
{id:'star_chart',name:'99 Star Chart',fam:'SYSTEMS',tier:1,params:[],
 render(p,c){const out=[];const cx=256,cy=226,R=190;
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${c.ink}"/>`);
  out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c.bg}" stroke-width="1.5"/>`);
  [0.33,0.66].forEach(f=>out.push(`<circle cx="${cx}" cy="${cy}" r="${R*f}" fill="none" stroke="${c.bg}" stroke-width="0.5" opacity="0.3"/>`));
  for(let a=0;a<360;a+=30)out.push(`<line x1="${cx}" y1="${cy}" x2="${(cx+Math.cos(a*Math.PI/180)*R).toFixed(0)}" y2="${(cy+Math.sin(a*Math.PI/180)*R).toFixed(0)}" stroke="${c.bg}" stroke-width="0.5" opacity="0.16"/>`);
  const sr=RNG(hashStr(c.seed+'sc'));const stars=[];const nst=clamp(c.claims||20,5,90);
  for(let i=0;i<nst;i++){const a=sr()*Math.PI*2,d=Math.sqrt(sr())*R*0.94;stars.push([cx+Math.cos(a)*d,cy+Math.sin(a)*d]);}
  const mine=stars[c.token%stars.length];
  const line=Math.min(7,stars.length-1);
  for(let i=0;i<line;i++)out.push(`<line x1="${stars[i][0].toFixed(0)}" y1="${stars[i][1].toFixed(0)}" x2="${stars[i+1][0].toFixed(0)}" y2="${stars[i+1][1].toFixed(0)}" stroke="${c.accent}" stroke-width="1" opacity="0.6"/>`);
  stars.forEach(([sx,sy],i)=>{if(stars[i]===mine)return;out.push(`<circle cx="${sx.toFixed(0)}" cy="${sy.toFixed(0)}" r="${1.4+(i%3)}" fill="${c.bg}" opacity="${0.5+(i%5)/10}"/>`);});
  out.push(`<circle cx="${mine[0].toFixed(0)}" cy="${mine[1].toFixed(0)}" r="6" fill="${c.accent}"/><circle cx="${mine[0].toFixed(0)}" cy="${mine[1].toFixed(0)}" r="11" fill="none" stroke="${c.accent}" stroke-width="1.2"/>`);
  out.push(ringText('st'+c.token,cx,cy,R-14,('SKY OVER '+(c.place||'THE VENUE')+' · '+(c.date||'')+' · NO '+pad3(c.token)).toUpperCase(),{f:c.bg,s:10,ls:3}));
  out.push(txt(256,478,((c.name||'')+' · '+nst+' STARS AND COUNTING').toUpperCase(),{f:c.ink,s:10,ls:2,an:'middle',op:0.7}));
  return wrap(out.join(''),c.bg);}},
{id:'albers_grid',name:'100 Nested Squares',fam:'SYSTEMS',tier:1,params:[],
 render(p,c){const r=c.rng;const out=[];const anom=c.token%9;
  for(let i=0;i<9;i++){const gx=36+(i%3)*150,gy=24+Math.floor(i/3)*136;
   const cols=i===anom?[c.accent,c.ink,c.bg,c.accent]:[c.ink,shade(c.ink,0.72),shade(c.ink,1.5),c.bg];
   for(let k=0;k<4;k++){const inset=k*17;const off=k*8*(r()>0.5?1:0.6);
    out.push(`<rect x="${gx+inset}" y="${gy+inset+off}" width="${132-inset*2}" height="${118-inset*2}" fill="${cols[k%cols.length]}"/>`);}}
  out.push(`<rect x="0" y="430" width="512" height="82" fill="${c.bg}"/>`);
  out.push(nameBand(c,c.ink,462));return wrap(out.join(''),c.bg);}}
];
