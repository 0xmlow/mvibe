// Puts a picture into a photographed scene: warps it to the panel, keeps the scene's own light and shade on top.
import {mk} from './effects.js';
export const SCENES=await fetch('mock/scenes.json').then(r=>r.json());
const pics={},load=u=>pics[u]??=(async()=>{const i=new Image();i.src=u;await i.decode();return i})();
// The matrix that takes the four corners of the panel back to a w by h picture.
function solve(q,w,h){const P=[[0,0],[w,0],[w,h],[0,h]],A=[];q.forEach(([x,y],i)=>{const[u,v]=P[i];A.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v])});
  for(let i=0;i<8;i++){let k=i;for(let r=i+1;r<8;r++)if(Math.abs(A[r][i])>Math.abs(A[k][i]))k=r;[A[i],A[k]]=[A[k],A[i]];for(let r=0;r<8;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let c=i;c<9;c++)A[r][c]-=f*A[i][c]}}return A.map((r,i)=>r[8]/r[i])}
export async function mockup(id,art,{fit='Best fit',ground='#f8f6f0',width=2000}={}){
  const s=SCENES.find(x=>x.id===id),[scene,mask]=await Promise.all([load(`mock/${id}.jpg`),load(`mock/${id}.png`)]),k=Math.min(1,width/s.w),W=Math.round(s.w*k),H=Math.round(s.h*k),q=s.quad.map(p=>[p[0]*k,p[1]*k]);
  const o=mk(W,H),x=o.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(scene,0,0,W,H);
  // On cloth, see-through parts and margins take the colour of the shirt, so the print sits on the fabric.
  if(s.kind==='Wear'){const d=x.getImageData(0,0,W,H).data,[a,b]=q,at=(X,Y)=>{const i=((Y|0)*W+(X|0))*4;return[d[i],d[i+1],d[i+2]]},v=[.2,.4,.6,.8].map(t=>at(a[0]+(b[0]-a[0])*t,a[1]-H*.012)),m=v.reduce((p,c)=>p.map((z,i)=>z+c[i]/v.length),[0,0,0]);ground=`rgb(${m.map(Math.round)})`}
  const len=(a,b)=>Math.hypot(q[a][0]-q[b][0],q[a][1]-q[b][1]),pw=Math.max(2,Math.round(Math.max(len(0,1),len(3,2)))),ph=Math.max(2,Math.round(pw/(s.ratio||pw/Math.max(len(0,3),len(1,2))))),f=mk(pw,ph),y=f.getContext('2d',{willReadFrequently:true});
  // Best fit fills the panel, unless that would cut away more than about a third of the art
  if(fit==='Best fit'){const r=(art.width/art.height)/(pw/ph);fit=Math.min(r,1/r)<.66?'Whole picture':'Fill'}
  y.fillStyle=ground;y.fillRect(0,0,pw,ph);y.imageSmoothingQuality='high';let src=art;while(src.width>pw*3&&src.height>ph*3){const d=mk(src.width/2,src.height/2);d.getContext('2d').drawImage(src,0,0,d.width,d.height);src=d}
  const z=(fit==='Fill'?Math.max:Math.min)(pw/src.width,ph/src.height);y.drawImage(src,(pw-src.width*z)/2,(ph-src.height*z)/2,src.width*z,src.height*z);
  const A=y.getImageData(0,0,pw,ph).data,M=solve(q,pw,ph),x0=Math.max(0,Math.floor(Math.min(...q.map(p=>p[0])))-4),x1=Math.min(W,Math.ceil(Math.max(...q.map(p=>p[0])))+4),y0=Math.max(0,Math.floor(Math.min(...q.map(p=>p[1])))-4),y1=Math.min(H,Math.ceil(Math.max(...q.map(p=>p[1])))+4),w=x1-x0,h=y1-y0,l=mk(w,h),n=l.getContext('2d'),im=n.createImageData(w,h),D=im.data;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=i+x0+.5,Y=j+y0+.5,e=M[6]*X+M[7]*Y+1,u=Math.min(pw-1.001,Math.max(0,(M[0]*X+M[1]*Y+M[2])/e-.5)),v=Math.min(ph-1.001,Math.max(0,(M[3]*X+M[4]*Y+M[5])/e-.5)),a=u|0,b=v|0,fu=u-a,fv=v-b,p=(b*pw+a)*4,r=(j*w+i)*4;for(let c=0;c<3;c++)D[r+c]=(A[p+c]*(1-fu)+A[p+4+c]*fu)*(1-fv)+(A[p+pw*4+c]*(1-fu)+A[p+pw*4+4+c]*fu)*fv;D[r+3]=255}
  n.putImageData(im,0,0);n.globalCompositeOperation='destination-in';n.drawImage(mask,-x0,-y0,W,H);x.globalCompositeOperation='multiply';x.drawImage(l,x0,y0);return o}
