// Finished files from a board: every social size, carousels, print files, icons, ink separations and repeats.
import {mk} from './effects.js';
import {paletteOf} from './algos.js';
import {ZipWriter} from './zip.js';
const ctx=c=>c.getContext('2d',{willReadFrequently:true});
export const png=c=>new Promise((y,n)=>c.toBlob(b=>b?y(b):n(Error('That picture is too large for this browser')),'image/png')),jpg=c=>new Promise((y,n)=>c.toBlob(b=>b?y(b):n(Error('That picture is too large for this browser')),'image/jpeg',.94));
export async function zip(fs){const z=new ZipWriter();for(const[n,b]of fs)z.add(n,new Uint8Array(await b.arrayBuffer()));return z.finish()}
// Fill crops to the new shape. Whole picture keeps everything, on a soft copy of itself or on plain colour.
export function fitTo(src,w,h,how='Fill',ground='#ffffff'){const c=mk(w,h),x=ctx(c);x.imageSmoothingQuality='high';x.fillStyle=ground;x.fillRect(0,0,w,h);const put=k=>x.drawImage(src,(w-src.width*k)/2,(h-src.height*k)/2,src.width*k,src.height*k),F=Math.max(w/src.width,h/src.height);
  if(how==='Fill'){put(F);return c}if(how==='Whole, soft edges'){x.filter=`blur(${Math.max(w,h)/28}px) brightness(.82)`;put(F*1.15);x.filter='none'}put(Math.min(w/src.width,h/src.height));return c}
export const SOCIAL=[['Instagram square',1080,1080],['Instagram portrait',1080,1350],['Story, Reel, TikTok',1080,1920],['X post',1600,900],['X header',1500,500],['YouTube thumbnail',1280,720],['YouTube banner',2560,1440],['Pinterest',1000,1500],['LinkedIn',1200,627],['Link preview',1200,630],['OpenSea banner',1400,400],['Avatar',800,800]];
export const social=async(src,how,g)=>zip(await Promise.all(SOCIAL.map(async([n,w,h])=>[`${n} ${w}x${h}.jpg`,await jpg(fitTo(src,w,h,how,g))])));
// One wide picture cut into slides that swipe as a single image, or a square cut into a profile grid.
export const slices=async(src,n,shape,g)=>{const[w,h]=shape==='Square'?[1080,1080]:[1080,1350],c=fitTo(src,w*n,h,'Fill',g),fs=[];for(let i=0;i<n;i++){const s=mk(w,h);ctx(s).drawImage(c,-i*w,0);fs.push([`slide ${i+1}.jpg`,await jpg(s)])}return zip(fs)};
export const grid=async(src,rows,g)=>{const c=fitTo(src,3240,1080*rows,'Fill',g),fs=[],n=rows*3;for(let i=0;i<n;i++){const s=mk(1080,1080);ctx(s).drawImage(c,-(i%3)*1080,-(i/3|0)*1080);fs.push([`post this ${n-i} (${['left','middle','right'][i%3]}, row ${(i/3|0)+1}).jpg`,await jpg(s)])}return zip(fs)};
// Print: the art runs past the trim on every side, with crop marks outside it.
export const PAPERS={'11 x 14 in':[11,14],'12 x 18 in':[12,18],'16 x 20 in':[16,20],'18 x 24 in':[18,24],'24 x 36 in':[24,36],'8 x 8 in':[8,8],'12 x 12 in':[12,12],'5 x 7 in':[5,7],'4 x 6 in':[4,6],'A4':[8.27,11.69],'A3':[11.69,16.54],'A2':[16.54,23.39],'Business card':[2,3.5]};
export function printSheet(src,paper,{bleed=.125,marks=true,how='Fill',ground='#ffffff'}={}){let[a,b]=PAPERS[paper];if(src.width>src.height)[a,b]=[b,a];const m=marks?.5:0,W=a+2*(bleed+m),H=b+2*(bleed+m),dpi=Math.floor(Math.min(300,7600/Math.max(W,H),Math.sqrt(4.4e7/(W*H)))),c=mk(W*dpi,H*dpi),x=ctx(c),q=v=>v*dpi;x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(fitTo(src,q(a+2*bleed),q(b+2*bleed),how,ground),q(m),q(m));
  if(marks){x.strokeStyle='#000';x.lineWidth=Math.max(1,dpi/150);const t=m+bleed,l=.32;for(const X of[t,W-t])for(const[y0,y1]of[[.08,.08+l],[H-.08-l,H-.08]]){x.beginPath();x.moveTo(q(X),q(y0));x.lineTo(q(X),q(y1));x.stroke()}for(const Y of[t,H-t])for(const[x0,x1]of[[.08,.08+l],[W-.08-l,W-.08]]){x.beginPath();x.moveTo(q(x0),q(Y));x.lineTo(q(x1),q(Y));x.stroke()}}
  return{c,dpi,sharp:Math.round(Math.min(src.width/a,src.height/b)),size:[W,H]}}
export const ICONS=[1024,512,192,180,167,152,120,64,48,32,16];
export const icons=async(src,g,ico)=>{const sq=n=>fitTo(src,n,n,'Fill',g),round=mk(1024,1024),x=ctx(round);x.beginPath();x.roundRect(0,0,1024,1024,230);x.clip();x.drawImage(sq(1024),0,0);const fs=[['icon rounded 1024.png',await png(round)]];for(const n of ICONS)fs.push([`icon ${n}.png`,await png(sq(n))]);if(ico)fs.push(['favicon.ico',await ico(await png(sq(256)))]);return zip(fs)};
// Every ink on its own black plate, plus the plates put back together as a proof.
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export function separate(src,n,own){const k=Math.min(1,3000/Math.max(src.width,src.height)),c=fitTo(src,src.width*k,src.height*k,'Fill'),x=ctx(c),w=c.width,h=c.height,d=x.getImageData(0,0,w,h).data,inks=own||paletteOf(fitTo(src,220,220*src.height/src.width),n),I=inks.map(rgb),proof=mk(w,h),P=ctx(proof).createImageData(w,h),plates=inks.map(()=>new ImageData(w,h));
  for(let i=0;i<d.length;i+=4){let b=0,m=1e9;for(let j=0;j<I.length;j++){const e=I[j],r=(d[i]+e[0])/2,v=(2+r/256)*(d[i]-e[0])**2+4*(d[i+1]-e[1])**2+(2+(255-r)/256)*(d[i+2]-e[2])**2;if(v<m){m=v;b=j}}for(let j=0;j<I.length;j++){const q=j===b?0:255,D=plates[j].data;D[i]=D[i+1]=D[i+2]=q;D[i+3]=255}P.data.set([...I[b],255],i)}
  ctx(proof).putImageData(P,0,0);return{inks,proof,plates:plates.map(p=>{const o=mk(w,h);ctx(o).putImageData(p,0,0);return o})}}
// Edges that meet: mirrored, or cross-faded so the join disappears.
export function tile(src,how='Blend edges',side=1400){const k=side/Math.max(src.width,src.height),w=Math.round(src.width*k),h=Math.round(src.height*k),c=fitTo(src,w,h,'Fill');if(how==='Mirror'){const o=mk(w*2,h*2),x=ctx(o);for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){x.setTransform(a?-1:1,0,0,b?-1:1,a?w*2:0,b?h*2:0);x.drawImage(c,0,0)}return o}
  const m=.22,fade=(img,W,H,down)=>{const L=down?H:W,b=Math.round(L*m),nw=down?W:W-b,nh=down?H-b:H,o=mk(nw,nh),x=ctx(o);x.drawImage(img,0,0);const s=mk(down?W:b,down?b:H),y=ctx(s);y.drawImage(img,down?0:-(W-b),down?-(H-b):0);const g=down?y.createLinearGradient(0,0,0,b):y.createLinearGradient(0,0,b,0);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');y.globalCompositeOperation='destination-in';y.fillStyle=g;y.fillRect(0,0,s.width,s.height);x.drawImage(s,0,0);return o};
  const a=fade(c,w,h,false);return fade(a,a.width,a.height,true)}
export const repeat=(t,n=3)=>{const o=mk(t.width*n/2,t.height*n/2),x=ctx(o);for(let i=0;i<n;i++)for(let j=0;j<n;j++)x.drawImage(t,i*t.width/2,j*t.height/2,t.width/2,t.height/2);return o};
// A colour card: the picture above, its colours below.
export function card(src,n=6){const c=paletteOf(fitTo(src,220,220*src.height/src.width),n),w=1200,h=Math.round(w*Math.min(1.6,src.height/src.width)),o=mk(w,h+300),x=ctx(o);x.drawImage(fitTo(src,w,h),0,0);c.forEach((k,i)=>{x.fillStyle=k;x.fillRect(i*w/n,h,w/n+1,300);const[r,g,b]=rgb(k);x.fillStyle=.299*r+.587*g+.114*b>150?'#0d0d0d':'#fff';x.font='700 26px Archivo';x.fillText(k.slice(1).toUpperCase(),i*w/n+18,h+272)});return{c:o,colours:c}}
