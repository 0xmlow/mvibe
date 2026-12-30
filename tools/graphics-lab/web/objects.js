// Words built from real things: every letter is its own cut out picture. A strip of letters per font, one picture, one list of places.
const strips={};export async function strip(id){return strips[id]??=(async()=>{const m=await(await fetch(`glyphs/${id}.json`)).json(),i=new Image();i.src=`glyphs/${id}.webp`;await i.decode();return{...m,pic:i}})().catch(e=>{delete strips[id];throw Error('That font could not be loaded')})}
const rnd=(s,i)=>{const x=Math.sin(s*127.1+i*311.7)*43758.5453;return(x-Math.floor(x))*2-1};
const plain=t=>t.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[\u2018\u2019`]/g,"'").replace(/[\u201c\u201d]/g,"'");
export const CURVES=['Straight','Arch','Smile','Wave','Circle','Stairs','Slope'];
export async function words(p,limit=2300){const ids=[p.font,...(p.mix&&p.mix!=='None'?[p.mix]:[])],F=await Promise.all(ids.map(strip)),cap=F[0].cap,track=(p.spacing||0)/100*cap,L=(p.curve==='Circle'?plain(p.text||'').replace(/\s*\n\s*/g,' ')+'  ':plain(p.text||'')).split('\n'),rows=[];let n=0;
  for(const line of L){const r=[];let x=0;for(const ch of line){const f=F[F.length>1?(rnd(p.seed||1,n*3+5)>0?1:0):0];let g=f.g[ch],o={};if(ch===' '){x+=cap*.38+track;continue}
      if(!g){if(ch==="'"){g=f.g['.'];o={up:cap*.78,k:.62}}else if(ch===','){g=f.g['.'];o={k:.8,up:-cap*.05}}else if(ch==='-'||ch==='+'){g=f.g.I;o={k:.42,spin:90,up:cap*.32,wide:cap*.42}}else if(ch==='/'){g=f.g.I;o={spin:18}}else if(ch===':'){g=f.g['.'];r.push({f,g,x,k:1,up:cap*.5,n:n+.5})}else if(ch==='@'){g=f.g['&']}}
      if(!g)continue;const k=(o.k||1)*(cap/f.cap)*(1+(p.sizes||0)*.45*rnd(p.seed||1,n*7+1)),w=o.wide||g[1]*k;r.push({f,g,x,k,w,up:o.up||0,spin:o.spin||0,n:n++});x+=w+track-cap*.0}
    rows.push({r,w:Math.max(1,x-track)})}
  const W=Math.max(1,...rows.map(r=>r.w)),lead=cap*1.28*(p.leading||1),A=[];
  rows.forEach((row,j)=>{const off=p.align==='Left'?0:p.align==='Right'?W-row.w:(W-row.w)/2;for(const q of row.r){const w=(q.w||q.g[1]*q.k),h=q.g[2]*q.k;let cx=off+q.x+w/2,by=j*lead,rot=q.spin+(p.tilt||0)*rnd(p.seed||1,q.n*5+2);by-=q.up;by+=(p.bounce||0)*cap*.35*rnd(p.seed||1,q.n*11+3);const b=(p.bend??50)/50,t=(cx/W-.5)*2,c=p.curve||'Straight';
      if(c==='Arch'||c==='Smile'){const s=c==='Arch'?1:-1,an=t*.75*b,Rr=W/2/Math.max(.05,.75*b);const rad=Rr-s*by;cx=W/2+Math.sin(an)*(c==='Arch'?Rr-by:Rr+by);by=s*(Rr-Math.cos(an)*Rr)+by*Math.cos(an);rot+=s*an*57.3}
      if(c==='Wave'){by+=Math.sin(t*4.7+(p.seed||0))*cap*.4*b;rot+=Math.cos(t*4.7+(p.seed||0))*13*b}
      if(c==='Stairs')by-=t*cap*1.1*b;if(c==='Slope'){by-=t*W*.12*b;rot-=Math.atan(.24*b)*57.3}
      if(c==='Circle'){const Rr=Math.max(W/6.6,cap*.8)+(rows.length-1-j)*lead,an=(cx/W-.5)*6.1;cx=Math.sin(an)*Rr;by=-Math.cos(an)*Rr;rot+=an*57.3}
      A.push({...q,w0:q.g[1]*q.k,h,cx,cy:by+(q.g[3]*q.k-h/2)*(q.spin===90?0:1),rot})}});
  if(!A.length)throw Error('Type a word first');
  // Turn each letter about its middle, then measure what was really used.
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of A){const a=q.rot*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),w=(q.w0*c+q.h*s)/2,h=(q.w0*s+q.h*c)/2;x0=Math.min(x0,q.cx-w);x1=Math.max(x1,q.cx+w);y0=Math.min(y0,q.cy-h);y1=Math.max(y1,q.cy+h)}
  const sh=p.shadow?cap*.16*p.shadow:0,pad=6+sh,k=Math.min(1,limit/Math.max(x1-x0+2*pad,y1-y0+2*pad)),cv=document.createElement('canvas');cv.width=Math.ceil((x1-x0+2*pad)*k);cv.height=Math.ceil((y1-y0+2*pad)*k);const x=cv.getContext('2d');x.imageSmoothingQuality='high';if(p.stack==='First on top')A.reverse();
  for(const q of A){x.save();x.scale(k,k);x.translate(q.cx-x0+pad,q.cy-y0+pad);if(sh){x.shadowColor=`rgba(0,0,0,${.2+.35*p.shadow})`;x.shadowBlur=sh*.9*k;x.shadowOffsetX=sh*.35*k;x.shadowOffsetY=sh*.55*k}x.rotate(q.rot*Math.PI/180);x.drawImage(q.f.pic,q.g[0],0,q.g[1],q.g[2],-q.w0/2,-q.h/2,q.w0,q.h);x.restore()}
  return cv}
