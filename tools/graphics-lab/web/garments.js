// What we print on, with the design where it will really sit. Every blank is a photo of a plain white one with nobody in it,
// measured so that inches on screen are inches on the garment. The print bends with the folds and takes their light.
import {mk} from './effects.js';
export const MERCH=await fetch('merch.json').then(r=>r.json());
const VIEW=MERCH.views,kept=new Map(),rgb=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]},lum=([r,g,b])=>(.2126*r+.7152*g+.0722*b)/255;
const pic=u=>{if(!kept.has(u))kept.set(u,new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>{kept.delete(u);no(Error('A picture of the garment did not load'))};i.src=u}));return kept.get(u)};
const ctx=c=>c.getContext('2d',{willReadFrequently:true});
// The printer's fifteen standard threads. One design uses six at most.
const THREAD=['#FFFFFF','#000000','#96A1A8','#A67843','#FFCC00','#E25C27','#CC3366','#CC3333','#660000','#333366','#005397','#3399FF','#6B5294','#01784E','#7BA35A'].map(rgb);
const near=(P,r,g,b)=>{let m=0,v=1e9;P.forEach((p,i)=>{const d=2*(p[0]-r)**2+4*(p[1]-g)**2+3*(p[2]-b)**2;if(d<v){v=d;m=i}});return m};
const small=(a,most)=>{const s=Math.min(1,most/Math.max(a.width,a.height)),c=mk(Math.max(1,a.width*s),Math.max(1,a.height*s)),x=ctx(c);x.imageSmoothingQuality='high';let q=a;while(q.width>c.width*2.6){const d=mk(q.width/2,q.height/2),y=d.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(q,0,0,d.width,d.height);q=d}x.drawImage(q,0,0,c.width,c.height);return c};
// Few flat inks, picked from the design itself. The first is the most used.
export function inks(art,n){const s=small(art,120),D=ctx(s).getImageData(0,0,s.width,s.height).data,P=[];for(let i=0;i<D.length;i+=4)if(D[i+3]>140)P.push([D[i],D[i+1],D[i+2]]);if(!P.length)return[];let C=[P[0]];while(C.length<n){let far=null,v=300;for(let i=0;i<P.length;i+=3){const p=P[i],d=Math.min(...C.map(c=>(c[0]-p[0])**2+(c[1]-p[1])**2+(c[2]-p[2])**2));if(d>v){v=d;far=p}}if(!far)break;C.push(far)}
  for(let k=0;k<7;k++){const T=C.map(()=>[0,0,0,0]);for(const p of P){const t=T[near(C,...p)];t[0]+=p[0];t[1]+=p[1];t[2]+=p[2];t[3]++}C=T.filter(t=>t[3]>P.length*.004).map(t=>[t[0]/t[3],t[1]/t[3],t[2]/t[3],t[3]])}return C.sort((a,b)=>b[3]-a[3]).map(c=>c.slice(0,3).map(Math.round))}
export const hex=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');
export function flat(c,P){const x=ctx(c),d=x.getImageData(0,0,c.width,c.height),D=d.data;for(let i=0;i<D.length;i+=4){if(D[i+3]<110){D[i+3]=0;continue}const p=P[near(P,D[i],D[i+1],D[i+2])];D[i]=p[0];D[i+1]=p[1];D[i+2]=p[2];D[i+3]=255}x.putImageData(d,0,0);return c}
export function threads(art){const s=small(art,120),D=ctx(s).getImageData(0,0,s.width,s.height).data,n=THREAD.map(()=>0);let all=0;for(let i=0;i<D.length;i+=4)if(D[i+3]>140){n[near(THREAD,D[i],D[i+1],D[i+2])]++;all++}return n.map((v,i)=>[v,i]).filter(v=>v[0]>all*.015).sort((a,b)=>b[0]-a[0]).slice(0,6).map(v=>THREAD[v[1]])}
function stitched(a){const c=flat(a,threads(a)),x=ctx(c),w=c.width,h=c.height,d=x.getImageData(0,0,w,h),D=d.data,A=new Uint8Array(w*h),K=new Int32Array(w*h);for(let i=0;i<w*h;i++){A[i]=D[i*4+3];K[i]=D[i*4]<<16|D[i*4+1]<<8|D[i*4+2]}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=j*w+i;if(!A[n])continue;const t=((i+j*.45)%4+4)%4,row=((j-i*.12)%9+9)%9;let v=t<1?-26:t<2.4?16:-4;if(row<1)v-=14;const e=(di,dj)=>{const x=i+di,y=j+dj;return x<0||y<0||x>=w||y>=h||!A[y*w+x]||K[y*w+x]!==K[n]};if(e(-2,-2))v+=26;if(e(2,2))v-=34;for(let q=0;q<3;q++)D[n*4+q]=Math.max(0,Math.min(255,D[n*4+q]+v))}x.putImageData(d,0,0);return c}
// ---- where a design looks best on a place. Works from the ink itself, not from the edges of the picture.
const weigh=art=>{const s=small(art,90),D=ctx(s).getImageData(0,0,s.width,s.height).data;let a=0,m=0;for(let j=0;j<s.height;j++)for(let i=0;i<s.width;i++){const v=D[(j*s.width+i)*4+3];a+=v;m+=v*i}return a?m/a/s.width+.5/s.width-.5:0};
export const FITS=['Best fit','As big as it goes','Center chest','Small, left chest','Upper back'];
export function fit(place,art,how='Best fit'){const[W,H]=place.area,a=art.height/art.width,h=/^hoodie-f/.test(place.view),back=/-b$/.test(place.view),big=Math.min(W,H/a);let w=big,down=0,x=0;
  if(place.how==='Embroidery'){w=Math.min(W,H/a)*.96;return{wide:w,down:(H-w*a)/2,x:0}}
  if(how==='Small, left chest'){w=Math.min(3.5,4/a);return{wide:w,down:h?.1:2,x:4.1}}
  if(how==='Center chest')w=Math.min(8,8/a,big);
  else if(how==='Upper back')w=Math.min(11,6/a,big);
  else if(how!=='As big as it goes')w=Math.min(a<.5?11:a<1.15?10.5:10,(back?14:13)/a,big);
  if(h&&how!=='As big as it goes')w=Math.min(w,(H-1.9)/a);const room=H-w*a;down=how==='As big as it goes'?room/2:h?Math.min(1.9+(room-1.9)*.4,4.4):Math.min(room*.5,/hoodie/.test(place.view)?.6:/tote/.test(place.view)?1:back?2.2:a<.5?3.6:2.2);
  x=how==='As big as it goes'?0:Math.max(-(W-w)/2,Math.min((W-w)/2,-weigh(art)*w*.6));return{wide:w,down,x}}
// ---- the pictures
const soft=(c,n)=>{const s=mk(c.width/n,c.height/n),x=s.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,s.width,s.height);const b=mk(c.width,c.height),y=ctx(b);y.imageSmoothingQuality='high';y.drawImage(s,0,0,b.width,b.height);return b};
function onto(x,side,paint){x.fillStyle='#ffffff';x.fillRect(0,0,side,side);x.save();x.shadowColor='rgba(13,13,13,.3)';x.shadowBlur=side*.032;x.shadowOffsetY=side*.014;paint();x.restore()}
async function worn(place,colour,parts,side){const v=VIEW[place.view],s=side/1000,im=await pic(`blanks/${place.view}.webp`),b=mk(side,side),bx=ctx(b);bx.drawImage(im,0,0,side,side);const G=bx.getImageData(0,0,side,side),B=G.data,C=rgb(colour),dark=1-lum(C),F=ctx(soft(b,Math.max(3,Math.round(9*s)))).getImageData(0,0,side,side).data;
  const layer=mk(side,side),lx=ctx(layer);let any=false;
  for(const p of parts){if(!p.art)continue;any=true;const w=p.wide*v.u*s,h=w*p.art.height/p.art.width,[ax,ay]=p.place.at||[0,0],X=(v.cx+(ax+(p.x||0))*v.u)*s-w/2,Y=(v.y+(ay+p.down)*v.u)*s;let a=small(p.art,Math.max(w,h));if(p.place.how==='Embroidery')a=stitched(a);if(p.place.how==='Silk screen')a=flat(a,inks(p.art,p.inks||3));lx.drawImage(a,X,Y,w,h)}
  const A=any?lx.getImageData(0,0,side,side).data:null,pull=5.2*s,sew=parts.some(p=>p.place.how==='Embroidery');
  for(let j=0;j<side;j++)for(let i=0;i<side;i++){const n=(j*side+i)*4;if(!B[n+3])continue;const L=B[n]/225,hi=Math.max(0,L-.72);let r=C[0]*L+hi*46*dark,g=C[1]*L+hi*46*dark,bl=C[2]*L+hi*48*dark;
    if(A){const l=n-12>=0?F[n-12]:F[n],q=F[n+12]??F[n],u=F[n-12*side]??F[n],d=F[n+12*side]??F[n],dx=Math.max(-7*s,Math.min(7*s,(q-l)/14*pull)),dy=Math.max(-7*s,Math.min(7*s,(d-u)/14*pull)),fx=i+dx,fy=j+dy,x0=Math.max(0,Math.min(side-2,fx|0)),y0=Math.max(0,Math.min(side-2,fy|0)),tx=Math.min(1,Math.max(0,fx-x0)),ty=Math.min(1,Math.max(0,fy-y0)),o=(y0*side+x0)*4,w0=(1-tx)*(1-ty),w1=tx*(1-ty),w2=(1-tx)*ty,w3=tx*ty,o2=o+side*4,a0=A[o+3]*w0,a1=A[o+7]*w1,a2=A[o2+3]*w2,a3=A[o2+7]*w3,a=a0+a1+a2+a3;
      if(a>1){const k=sew?.72+.28*L:.16+.86*L,al=a/255*(sew?1:.965),m=q=>(A[o+q]*a0+A[o+4+q]*a1+A[o2+q]*a2+A[o2+4+q]*a3)/a*k;r=r*(1-al)+m(0)*al;g=g*(1-al)+m(1)*al;bl=bl*(1-al)+m(2)*al}}
    B[n]=r;B[n+1]=g;B[n+2]=bl}
  bx.putImageData(G,0,0);
  if(v.over&&A){const o=mk(side,side),y=ctx(o);y.drawImage(await pic(`blanks/${place.view}-over.webp`),0,0,side,side);const d=y.getImageData(0,0,side,side),D=d.data;for(let i=0;i<D.length;i+=4){const L=D[i]/225,hi=Math.max(0,L-.72);D[i]=C[0]*L+hi*70*dark;D[i+1]=C[1]*L+hi*70*dark;D[i+2]=C[2]*L+hi*72*dark}y.putImageData(d,0,0);bx.save();bx.shadowColor='rgba(13,13,13,.45)';bx.shadowBlur=5*s;bx.shadowOffsetY=2*s;bx.shadowOffsetX=1.5*s;bx.drawImage(o,0,0);bx.restore()}return b}
const cover=(x,a,X,Y,w,h)=>{const z=Math.max(w/a.width,h/a.height),q=small(a,Math.max(a.width,a.height)*z);x.drawImage(q,X+(w-a.width*z)/2,Y+(h-a.height*z)/2,a.width*z,a.height*z)};
async function sheet(k,place,colour,art,side){const s=side/1000,c=mk(side,side),x=ctx(c),[w,h]=place.area;
  if(k.photo){const im=await pic(`blanks/${k.photo}.webp`),[a,b,d,e]=VIEW[k.photo].panel.map(v=>v*s),o=mk(side,side),y=ctx(o);y.drawImage(im,0,0,side,side);if(art){const p=mk(d-a,e-b),q=ctx(p);
      if(k.wrap){const all=mk(p.height*w/h,p.height);cover(ctx(all),art,0,0,all.width,all.height);const seen=all.width*.55,from=all.width-seen;for(let i=0;i<p.width;i++){const t=Math.acos(1-2*(i+.5)/p.width)/Math.PI;q.drawImage(all,from+t*seen,0,Math.max(1,seen/p.width),all.height,i,p.height*.04,1.2,p.height*.92)}}else cover(q,art,0,0,p.width,p.height);
      const m=mk(side,side),z=ctx(m);z.save();z.beginPath();z.roundRect(a,b,d-a,e-b,(k.photo==='tin-f'?46:k.photo==='sketch-f'?14:6)*s);z.clip();z.drawImage(p,a,b);z.restore();z.globalCompositeOperation='destination-in';z.drawImage(im,0,0,side,side);y.globalCompositeOperation='multiply';y.drawImage(m,0,0);y.globalCompositeOperation='source-over';y.globalAlpha=.1;y.drawImage(m,0,0)}onto(x,side,()=>x.drawImage(o,0,0));return c}
  const f=(k.frame||0),u=Math.min(820/(w+f*2),820/(h+f*2))*s,W=w*u,H=h*u,X=(side-W)/2,Y=(side-H)/2,F=f*u,r=(k.cut?.12:0)*u;
  if(k.cut){const q=small(art||mk(10,10),760*s),X2=(side-q.width)/2,Y2=(side-q.height)/2,m=mk(side,side),y=ctx(m);for(let i=0;i<40;i++){const t=i/40*6.283;y.drawImage(q,X2+Math.cos(t)*22*s,Y2+Math.sin(t)*22*s)}y.globalCompositeOperation='source-in';y.fillStyle='#ffffff';y.fillRect(0,0,side,side);onto(x,side,()=>x.drawImage(m,0,0));x.drawImage(q,X2,Y2);return c}
  onto(x,side,()=>{x.fillStyle=f?colour:'#fdfdfd';x.fillRect(X-F,Y-F,W+F*2,H+F*2)});
  x.fillStyle='#fdfdfd';x.fillRect(X,Y,W,H);if(art)cover((x.save(),x.beginPath(),x.rect(X,Y,W,H),x.clip(),x),art,X,Y,W,H),x.restore();
  if(f){const g=x.createLinearGradient(X,Y,X,Y+.3*u);g.addColorStop(0,'rgba(13,13,13,.4)');g.addColorStop(1,'rgba(13,13,13,0)');x.fillStyle=g;x.fillRect(X,Y,W,.3*u);x.strokeStyle='rgba(13,13,13,.35)';x.lineWidth=1.5*s;x.strokeRect(X,Y,W,H);x.strokeStyle='rgba(255,255,255,.25)';x.strokeRect(X-F+2*s,Y-F+2*s,W+F*2-4*s,H+F*2-4*s)}
  if(k.depth){const g=x.createLinearGradient(X,Y,X+W,Y+H);g.addColorStop(0,'rgba(255,255,255,.14)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(13,13,13,.14)');x.fillStyle=g;x.fillRect(X,Y,W,H)}
  if(k.spine){const g=x.createLinearGradient(X,0,X+.55*u,0);g.addColorStop(0,'rgba(13,13,13,.22)');g.addColorStop(.55,'rgba(13,13,13,.02)');g.addColorStop(.7,'rgba(13,13,13,.28)');g.addColorStop(1,'rgba(13,13,13,0)');x.fillStyle=g;x.fillRect(X,Y,.55*u,H)}
  if(k.spiral){x.lineWidth=3.4*s;x.lineCap='round';for(let i=.35;i<h-.2;i+=.32){const y=Y+i*u;x.fillStyle='rgba(13,13,13,.75)';x.beginPath();x.arc(X+.22*u,y,4.4*s,0,7);x.fill();x.strokeStyle='#24282c';x.beginPath();x.moveTo(X+.22*u,y);x.bezierCurveTo(X+.05*u,y-11*s,X-.2*u,y-9*s,X-.2*u,y+1*s);x.stroke()}}return c}
// parts: [{place, art, wide, down, x, inks}], every print on this side of the garment
export async function garment(k,place,colour,parts,{side=1000,guide=false}={}){if(k.sheet)return sheet(k,place,colour,parts[0]?.art,side);const c=mk(side,side),x=ctx(c),b=await worn(place,colour,parts,side);onto(x,side,()=>x.drawImage(b,0,0));
  if(guide){const v=VIEW[place.view],s=side/1000,[w,h]=place.area,[ax,ay]=place.at||[0,0];x.setLineDash([8*s,7*s]);x.lineWidth=2*s;x.strokeStyle='#2962ff';x.strokeRect((v.cx+(ax-w/2)*v.u)*s,(v.y+ay*v.u)*s,w*v.u*s,h*v.u*s)}return c}
