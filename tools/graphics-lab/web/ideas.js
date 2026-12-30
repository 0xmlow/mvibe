// Finished ideas from a few words, new versions of a board, and a check that finds what is weak and fixes it.
// Nothing here draws. It only makes board notes, so everything stays editable.
const hex=c=>{const n=parseInt(String(c).slice(1,7),16);return[n>>16&255,n>>8&255,n&255]};
export const light=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4},[r,g,b]=Array.isArray(c)?c:hex(c);return .2126*f(r)+.7152*f(g)+.0722*f(b)};
export const contrast=(a,b)=>{const x=light(a),y=light(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const best=(on,list,min=4.5)=>list.find(c=>contrast(c,on)>=min)||[...list].sort((a,b)=>contrast(b,on)-contrast(a,on))[0];
export const mulberry=s=>{let a=(s*2654435761)>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const mix=(a,R)=>{a=[...a];for(let i=a.length-1;i>0;i--){const k=R()*(i+1)|0;[a[i],a[k]]=[a[k],a[i]]}return a};

// Break words into the number of lines that lets them be biggest inside a box.
export function wrap(text,ratio){const W=text.trim().split(/\s+/);if(W.length<2)return W.join('');let top=null;
  for(let n=1;n<=Math.min(W.length,7);n++){const goal=text.length/n,lines=[];let row='';for(const w of W){if(row&&lines.length<n-1&&(row+' '+w).length>goal*1.12){lines.push(row);row=w}else row=row?row+' '+w:w}lines.push(row);const size=Math.min(1/lines.length,ratio/(Math.max(...lines.map(l=>l.length))*.5));if(!top||size>top.size*1.04)top={size,lines}}return top.lines.join('\n')}
const letters=(a,q)=>{const L=a.text.split('\n');return Math.min(a.h/L.length,a.w*q/(Math.max(...L.map(l=>l.length))*.5))};
// Put someone's own words into a design: the biggest words go in the biggest place. Places left over are taken out, with their buttons.
export function fill(t,words,q=1){const said=words.map(w=>w.trim()).filter(Boolean),T=t.layers.filter(a=>a.t==='t'||a.t==='o').sort((a,b)=>letters(b,q)-letters(a,q));if(!said.length||!T.length)return t;
  const give=new Map();T.forEach((a,i)=>{if(i<said.length)give.set(a,i===T.length-1?said.slice(i).join('\n'):said[i])});
  const gone=T.filter(a=>!give.has(a)),inside=(b,a)=>a.x>=b.x-.01&&a.y>=b.y-.01&&a.x+a.w<=b.x+b.w+.01&&a.y+a.h<=b.y+b.h+.01;
  const L=t.layers.filter(a=>!gone.includes(a)&&!(a.t==='b'&&a.w*a.h<.12&&gone.some(g=>inside(a,g))&&![...give.keys()].some(k=>inside(a,k)))).map(a=>{const s=give.get(a);if(s==null)return a;const up=/[A-Z]/.test(a.text)&&a.text===a.text.toUpperCase();return{...a,text:(up?s.toUpperCase():s).split('\n').length>1?(up?s.toUpperCase():s):wrap(up?s.toUpperCase():s,a.w/a.h*q)}});
  return{...t,layers:L}}
// Designs that suit these words and this shape, each a different kind from the last.
export function choose(all,{words,w,h,seed=1,n=12,made={}}){const R=mulberry(seed),q=w/h,count=words.filter(x=>x.trim()).length,head=(words[0]||'').length;
  const fit=mix(all,R).map(t=>{const[a,b]=made[t.size]||[1,1],T=t.layers.filter(l=>l.t==='t'||l.t==='o'),shape=Math.abs(Math.log(q/(a/b))),objs=t.layers.some(l=>l.t==='o');if(!T.length||objs&&head>16||shape>.42&&t.layers.some(l=>l.t==='i'&&l.w*l.h>.7))return null;const top=T.reduce((m,l)=>Math.max(m,l.w*l.h),0);return{t,s:shape*(shape>.5?3:1.6)+Math.abs(T.length-count)*.5+(T.length<count?1:0)+(top<.06?.6:0)+R()*.9}}).filter(Boolean).sort((a,b)=>a.s-b.s);
  const out=[],kinds={},grounds={};for(const loose of[1,2,99])for(const{t}of fit){if(out.length>=n)return out;if(out.includes(t)||(kinds[t.kind]||0)>=loose||(grounds[t.ground]||0)>=loose)continue;kinds[t.kind]=(kinds[t.kind]||0)+1;grounds[t.ground]=(grounds[t.ground]||0)+1;out.push(t)}return out}

// ---------- the same board in other colours and letters. ground, ink, accent, second ground
export const COLOURS=[['Paper and blue','#f8f6f0','#0d0d0d','#2962ff','#e6e9ef'],['Night and pearl','#080d16','#f0ece4','#7fb2ff','#1a2233'],['All blue','#2962ff','#ffffff','#0d0d0d','#1b46c8'],['Pink room','#ffe3ea','#4a0f24','#d81e5b','#ffcbd8'],['Forest','#0b3d2e','#f1ebdc','#8fd8b3','#125341'],['Cream and red','#f1ebdc','#151c33','#c8372d','#e3dac4'],['Red wall','#c8372d','#fff6ee','#151c33','#ab2a22'],['Lilac','#e8dff5','#24123f','#6b3fd4','#d5c5ec'],['Sky','#d9ecff','#0a2a5e','#2962ff','#bcdcff'],['Mint','#dff3e6','#0b3d2e','#12805c','#c3e6d0'],['Violet night','#1b1033','#f3eaff','#c084fc','#2a1b4d'],['Lagoon','#00c2d6','#04222b','#ffffff','#36d2e2'],['Black and white','#ffffff','#0d0d0d','#0d0d0d','#ebebeb'],['White on black','#0d0d0d','#ffffff','#ffffff','#262626']];
export const FACES=[['N3W Redacted','Messapia Bold'],['Anton','Messapia Bold'],['Bluu Next Bold','Messapia Bold'],['Sprat Condensed Black','Format 1452'],['Mattone Black','Format 1452'],['Halibut Condensed','Messapia Bold'],['Ribes Black','Messapia Bold']];
const over=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y))/(a.w*a.h||1);
const below=(D,l,kinds)=>D.layers.slice(0,D.layers.indexOf(l)).reverse().find(b=>!b.hide&&kinds.includes(b.kind)&&over(l,b)>.6);
export function recolour(D,[,ground,ink,accent,second]){D.ground=ground;const B=D.layers.filter(l=>l.kind==='block'&&!l.fill),big=B.filter(l=>l.w*l.h>D.w*D.h*.12);for(const l of B){l.p.fill=big.includes(l)?(l.w*l.h>D.w*D.h*.9?ground:second):accent;delete l.src}
  const T=D.layers.filter(l=>l.kind==='text'),top=[...T].sort((a,b)=>b.w*b.h-a.w*a.h)[0];for(const l of T){const u=below(D,l,['block','image','gen','tile','shader','pattern']);if(u&&u.kind!=='block')continue;const on=u?u.p.fill:ground;l.p.fill=l===top&&!u&&T.length>1&&contrast(accent,on)>=3?accent:best(on,[ink,ground,accent,'#ffffff','#0d0d0d']);delete l.src}return D}
export function reletter(D,[head,rest]){const T=D.layers.filter(l=>l.kind==='text'),size=l=>l.h/l.p.text.split('\n').length,most=Math.max(...T.map(size));for(const l of T){l.p.font=size(l)>most*.45?head:rest;l.box=[l.x,l.y,l.w,l.h];delete l.src;delete l.ratio}return D}

// ---------- what is weak on this board. see(l) gives the average colour behind a layer.
export async function check(D,see){const out=[],T=D.layers.filter(l=>!l.hide&&(l.kind==='text'||l.kind==='object')),m=Math.min(D.w,D.h)*.03,say=(t,fix,l)=>out.push({t,fix,id:l?.id}),short=l=>`"${l.p.text.replace(/\s+/g,' ').slice(0,22)}"`;
  for(const l of T){if(l.kind==='text'){const on=await see(l);if(contrast(l.p.fill,on)<3)say(`${short(l)} is hard to read on its background`,()=>{l.p.fill=best(on,['#0d0d0d','#ffffff']);l.src=null},l)}
    const lines=l.p.text.split('\n').length;if(l.h/lines<Math.min(D.w,D.h)*.017)say(`${short(l)} is very small`,()=>{const k=Math.min(1.8,(D.w-2*m)/l.w),cx=l.x+l.w/2,cy=l.y+l.h/2;l.w*=k;l.h*=k;l.x=cx-l.w/2;l.y=cy-l.h/2},l);
    if(!l.rot&&!l.lock&&(l.x<m*.6||l.y<m*.6||l.x+l.w>D.w-m*.6||l.y+l.h>D.h-m*.6))say(`${short(l)} is too close to the edge`,()=>{const k=Math.min(1,(D.w-2*m)/l.w,(D.h-2*m)/l.h);l.w*=k;l.h*=k;l.x=Math.min(D.w-m-l.w,Math.max(m,l.x));l.y=Math.min(D.h-m-l.h,Math.max(m,l.y))},l)}
  for(let i=0;i<T.length;i++)for(let k=i+1;k<T.length;k++){const a=T[i],b=T[k];if(a.rot||b.rot||over(a,b)<.12&&over(b,a)<.12)continue;const[u,d]=a.y+a.h/2<b.y+b.h/2?[a,b]:[b,a];say(`${short(a)} and ${short(b)} run into each other`,()=>{const room=D.h-m-(u.y+u.h);if(room>d.h*1.05)d.y=u.y+u.h+Math.min(m*.6,(room-d.h)/2);else{const y=Math.max(m,d.y-u.h-m*.4);u.y=y;if(u.y+u.h>d.y){const s=(d.y-m*.4-m)/u.h;if(s>.25){const cx=u.x+u.w/2;u.w*=s;u.h*=s;u.x=cx-u.w/2;u.y=m}}}},b)}
  const all=D.layers.filter(l=>!l.hide&&!l.rot&&!l.lock&&!l.pile&&l.w<D.w*.94),near=D.w*.018;for(const l of all){const off=l.x+l.w/2-D.w/2;if(Math.abs(off)>1.5&&Math.abs(off)<near)say(`${l.kind==='text'?short(l):l.name} is almost in the middle, but not quite`,()=>{l.x=(D.w-l.w)/2},l)}
  return out}

// The biggest clear place for a new piece of this shape (ratio is height over width). Null when the board is full.
export function space(D,ratio,skip){const S=Math.min(D.w,D.h),m=S*.045,pad=S*.018,busy=D.layers.filter(l=>l!==skip&&!l.hide&&l.w*l.h<D.w*D.h*.5).map(l=>{const a=(l.rot||0)*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),w=l.w*c+l.h*s,h=l.w*s+l.h*c;return[l.x+(l.w-w)/2-pad,l.y+(l.h-h)/2-pad,l.x+(l.w+w)/2+pad,l.y+(l.h+h)/2+pad]});
  for(let k=.72;k>=.16;k-=.04){const h=Math.sqrt(D.w*D.h)*k*Math.sqrt(ratio),w=h/ratio;if(w>D.w-2*m||h>D.h-2*m)continue;let top=null;for(let i=0;i<=24;i++)for(let n=0;n<=24;n++){const x=m+(D.w-2*m-w)*i/24,y=m+(D.h-2*m-h)*n/24;if(busy.some(b=>x<b[2]&&x+w>b[0]&&y<b[3]&&y+h>b[1]))continue;const near=Math.min(S*.12,...busy.map(b=>Math.max(b[0]-x-w,x-b[2],b[1]-y-h,y-b[3]))),s=near*2-Math.abs(x+w/2-D.w/2)*.6-Math.abs(y+h/2-D.h/2)*.15;if(!top||s>top.s)top={s,x,y,w,h}}if(top)return top}return null}
// Small lines in a design are drawn a little bigger when somebody's own words are in them.
export function lift(D){const S=Math.min(D.w,D.h),m=S*.045;for(const l of D.layers){if(l.kind!=='text'||l.rot)continue;const size=l.h/l.p.text.split('\n').length;if(size>S*.03)continue;const b=below(D,l,['block']),room=b&&b.w*b.h<D.w*D.h*.2?Math.min(b.w*.88/l.w,b.h*.62/l.h):(D.w-2*m)*.46/l.w,k=Math.min(S*.031/size,Math.max(1,room),2.1),left=l.x+l.w/2<D.w*.4,right=l.x+l.w/2>D.w*.6,w=l.w*k,h=l.h*k;l.x=b?l.x-(w-l.w)/2:left?l.x:right?l.x+l.w-w:l.x-(w-l.w)/2;l.y=b?l.y-(h-l.h)/2:l.y+l.h/2>D.h/2?l.y+l.h-h:l.y;l.w=w;l.h=h}return D}
