// Smart collages. Reads the real outline of every cutout, then finds each one a place that keeps clear of the others.
export const ARRANGE={
  'Hero and friends':'One big piece, a few small ones, one quiet side',
  'Corner garden':'Everything grows out of one corner',
  'Orbit':'A ring of small pieces round one big one',
  'Diagonal sweep':'Big to small, corner to corner',
  'Empty middle':'A border of pieces with room inside for words',
  'Specimen sheet':'Straight rows, even gaps, nothing tilted',
  'Falling':'Loose at the top, gathered at the bottom',
  'Standing row':'Everyone stands on the same ground line',
  'Totem':'Stacked up the middle',
  'Even scatter':'Loose and balanced, like good wallpaper',
  'Hug the words':'Pieces gather close round your lettering',
  'One giant':'One piece runs off the edge, two answer it',
  'Cut paper pile':'Layers that overlap on purpose, hero on top'};
export const ROOM=['No words','Room at the top','Room at the bottom','Room on the left','Room on the right'];
const rng=s=>{let a=(s*2654435761)>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const N=150; // cells along the long side
// pieces: [{ratio (h/w), pic (small image or canvas), key}] keep: [{x,y,w,h,rot}] in board units
export function compose(pieces,W,H,keep=[],o={}){
  const R=rng(o.seed||1),u=Math.max(W,H)/N,gw=Math.ceil(W/u),gh=Math.ceil(H/u),busy=new Uint8Array(gw*gh),air=o.air??.35,tilt=o.tilt??10,big=o.contrast??.6,how=o.how||'Hero and friends',n=pieces.length,area=gw*gh;
  const at=(x,y)=>y*gw+x,room=[0,0,gw,gh];
  if(o.room===ROOM[1])room[1]=gh*.34;if(o.room===ROOM[2])room[3]=gh*.66;if(o.room===ROOM[3])room[0]=gw*.42;if(o.room===ROOM[4])room[2]=gw*.58;
  const pad=Math.max(1,Math.round(air*6)),edge=how==='One giant'||how==='Cut paper pile'?-3:Math.round(gw*.025+air*4);
  for(const k of keep){const g=Math.round(pad*.8+1);for(let y=Math.floor(k.y/u-g);y<(k.y+k.h)/u+g;y++)for(let x=Math.floor(k.x/u-g);x<(k.x+k.w)/u+g;x++)if(x>=0&&y>=0&&x<gw&&y<gh)busy[at(x,y)]=2}
  const words=keep.length?[keep.reduce((a,k)=>a+k.x+k.w/2,0)/keep.length/u,keep.reduce((a,k)=>a+k.y+k.h/2,0)/keep.length/u]:null;
  // The outline of a piece at a size and a tilt: a list of filled cells, and a fatter one for breathing room.
  const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
  const mask=(p,w,a)=>{const h=w*p.ratio,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),bw=Math.ceil(w*c+h*s)+2,bh=Math.ceil(w*s+h*c)+2;cv.width=bw;cv.height=bh;cx.translate(bw/2,bh/2);cx.rotate(a);cx.drawImage(p.pic,-w/2,-h/2,w,h);const d=cx.getImageData(0,0,bw,bh).data,cells=[];for(let y=0;y<bh;y++)for(let x=0;x<bw;x++)if(d[(y*bw+x)*4+3]>70)cells.push([x-(bw>>1),y-(bh>>1)]);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[x,y]of cells){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return{cells,x0,x1,y0,y1,w,h,a}};
  const hits=(m,X,Y,allow=0)=>{let k=0,lim=allow*m.cells.length;for(let i=0;i<m.cells.length;i++){const x=X+m.cells[i][0],y=Y+m.cells[i][1];if(x<0||y<0||x>=gw||y>=gh)continue;const b=busy[y*gw+x];if(b===2)return true;if(b&&++k>lim)return true}return false};
  const stamp=(m,X,Y)=>{const q=pad;for(let i=0;i<m.cells.length;i++){const cx=X+m.cells[i][0],cy=Y+m.cells[i][1];for(let b=-q;b<=q;b+=Math.max(1,q>>1))for(let a=-q;a<=q;a+=Math.max(1,q>>1)){const x=cx+a,y=cy+b;if(x>=0&&y>=0&&x<gw&&y<gh&&a*a+b*b<=q*q+1&&!busy[at(x,y)])busy[at(x,y)]=1}}};
  const L=room[0],T=room[1],RR=room[2],BB=room[3],rw=RR-L,rh=BB-T,free=rw*rh,mx=L+rw/2,my=T+rh/2,flip=R()<.5?-1:1,flop=R()<.5?-1:1;
  const len=Math.min(rw,rh),fill=(how==='Cut paper pile'?1.15:.46)*(1-air*.45),avg=Math.sqrt(free*fill/n*1.55);
  // How large each one is: first the hero, then a steady fall. Contrast sets how steep.
  const rank=i=>n<2?0:i/(n-1),sizeOf=i=>{const f=1-rank(i);const s=avg*(1+big*(1.5*f**2.4-.42));return i?s:Math.max(s,avg*(1+big*1.25))};
  const out=[];
  // Each arrangement is only a taste: a number for how good a spot is. Lower is better.
  const hyp=Math.hypot,dg=hyp(rw,rh),golden=[mx+flip*rw*.12,my+flop*rh*.06],corner=[flip>0?RR:L,flop>0||how==='Corner garden'&&R()<.8?BB:T];
  const taste={
    'Hero and friends':(x,y,i)=>i?hyp(x-golden[0],(y-golden[1]))*.8+Math.max(0,(x-mx)*-flip)*1.1*(1-air*.3)+R()*3:hyp(x-golden[0],y-golden[1]),
    'Corner garden':(x,y,i)=>hyp((x-corner[0])*(rh/rw)**.4,(y-corner[1])*(rw/rh)**.4)+R()*2,
    'Orbit':(x,y,i)=>{if(!i)return hyp(x-mx,y-my);const a=i/(n-1)*6.283+o.seed,r=.4+.02*(i%2);return hyp(x-mx-Math.cos(a)*rw*r,y-my-Math.sin(a)*rh*r)},
    'Diagonal sweep':(x,y,i)=>{const t=.2+.62*rank(i),X=flip>0?L+rw*t:RR-rw*t,Y=BB-rh*t,d=((x-L)/rw*flip+(flip<0?1:0))+(y-T)/rh-1;return hyp(x-X,y-Y)*.7+Math.abs(d)*len*.9},
    'Empty middle':(x,y,i)=>{const e=Math.min((x-L)/rw,(RR-x)/rw,(y-T)/rh,(BB-y)/rh),a=i*2.399+o.seed;return e*len*2.4+hyp(x-mx-Math.cos(a)*rw*.5,y-my-Math.sin(a)*rh*.5)*.35},
    'Falling':(x,y,i)=>{const t=1-(rank(i))**.75;return Math.abs((y-T)/rh-(.12+.8*t))*rh*1.3+Math.abs(x-(L+rw*((i*.618+R()*.05+.21)%1)))*.8},
    
    'Even scatter':(x,y,i)=>{let d=1e9;for(const q of out)d=Math.min(d,hyp(x-q.X,y-q.Y)-q.m.w*.5);for(const e of[x-L,RR-x,y-T,BB-y])d=Math.min(d,e*1.5);return-Math.min(d,len*.6)+R()*2},
    'Hug the words':(x,y,i)=>{const k=words||[mx,my],a=i*2.399+o.seed;let d=1e9;for(const q of keep)d=Math.min(d,Math.max(Math.abs(x-(q.x+q.w/2)/u)-q.w/u/2,Math.abs(y-(q.y+q.h/2)/u)-q.h/u/2));return(keep.length?Math.max(0,d):hyp(x-k[0],y-k[1]))*1.2+hyp(x-k[0]-Math.cos(a)*len*.45,y-k[1]-Math.sin(a)*len*.45)*.35},
    'One giant':(x,y,i)=>i?hyp(x-(flip>0?L+rw*(.18+.1*i):RR-rw*(.18+.1*i)),y-(flop>0?T+rh*(.14+.14*i):BB-rh*(.14+.14*i))):hyp(x-(flip>0?RR-rw*.2:L+rw*.2),y-(flop>0?BB-rh*.24:T+rh*.24)),
    'Cut paper pile':(x,y,i)=>{const a=i*2.399+o.seed;return i?hyp(x-mx-Math.cos(a)*rw*.27*Math.sqrt(i/n+.15)*1.4,y-my-Math.sin(a)*rh*.27*Math.sqrt(i/n+.15)*1.4):hyp(x-mx,y-my)}};
  if(how==='Specimen sheet'){let best=[1,n],z=0;for(let c=1;c<=n;c++){const r=Math.ceil(n/c),k=Math.min(rw/c,rh/r)*(c*r===n?1.04:1);if(k>z){z=k;best=[c,r]}}const[c,r]=best,m=len*(.03+air*.05),cw=(rw-2*m)/c,ch=(rh-2*m)/r,z2=Math.min(cw,ch)*(1-air*.3);pieces.forEach((p,i)=>{const row=i/c|0,cnt=Math.min(c,n-row*c),w=Math.min(z2,z2/p.ratio,z2/Math.sqrt(p.ratio)*.98);out.push({i,X:L+m+(i%c+.5+(c-cnt)/2)*cw,Y:T+m+(row+.5)*ch,m:{w,h:w*p.ratio,a:0}})})}
  else if(how==='Standing row'){const hs=pieces.map((p,i)=>(1-big*.75*(1-Math.cos(i*2.4+o.seed))/2)*(p.ratio<.8?.62:1)),raw=pieces.map((p,i)=>hs[i]/p.ratio),gap=1.02+air*.2;let best=null;for(let c=1;c<=Math.min(5,n);c++){const per=Math.ceil(n/c),rows=[...Array(c)].map((_,q)=>pieces.map((_,i)=>i).slice(q*per,q*per+per)).filter(q=>q.length),wide=Math.max(...rows.map(q=>q.reduce((t,i)=>t+raw[i],0)*gap)),H1=Math.min(rh*.92/(rows.length*(1.04+air*.12)),rw*.92/wide);if(!best||H1*(c>1?.92:1)>best.H1)best={H1,rows}}
    const{H1,rows}=best,step=H1*(1.04+air*.12);rows.forEach((I,q)=>{const t=I.reduce((v,i)=>v+raw[i],0)*gap;let x=mx-t*H1/2;const y=my+step*(q-(rows.length-1)/2)+H1/2;for(const i of I){const h=hs[i]*H1,w=h/pieces[i].ratio;x+=w*gap/2;out.push({i,X:x,Y:y-h/2,m:{w,h,a:0}});x+=w*gap/2}})}
  else if(how==='Totem'){const ord=pieces.map((_,i)=>i),wd=ord.map(i=>1-big*.62*(i/Math.max(1,n-1))),tot=ord.reduce((t,i)=>t+wd[i]*Math.min(pieces[i].ratio,1.5),0)*(1.0+air*.16),k=Math.min(rh*.92/tot,rw*.74);let y=my+tot*k/2;for(const i of ord){const h=wd[i]*k*Math.min(pieces[i].ratio,1.5),w=h/pieces[i].ratio;y-=h/2*(1+air*.16);out.push({i,X:mx,Y:y,m:{w,h,a:(i%2?1:-1)*R()*tilt*.35*Math.PI/180}});y-=h/2*(1+air*.16)}}
  else{const f=taste[how]||taste['Hero and friends'],lap=how==='Cut paper pile'?.42:0;
    for(let i=0;i<n;i++){const p=pieces[i];let s=sizeOf(i);if(how==='One giant')s=i?len*.24:len*1.02;if(how==='Orbit')s=i?Math.min(s,len*(n>9?.17:.24)):len*.52*(1-air*.25);if(how==='Hero and friends')s*=i?.8:1.32;if(how==='Corner garden')s*=.86;if(how==='Empty middle')s=Math.min(s,len*.3);
      let done=false;for(let t=0;t<9&&!done;t++){const w=s/Math.sqrt(p.ratio)*.9**t,a=(i?1:.45)*(R()-.5)*2*tilt*Math.PI/180,m=mask(p,w,a);if(!m.cells.length)break;let b=null,v=1e9;const st=3;
        const x0=how==='One giant'&&!i?L+rw*.1:L+edge-m.x0,x1=how==='One giant'&&!i?RR-rw*.1:RR-edge-m.x1,y0=how==='One giant'&&!i?T+rh*.1:T+edge-m.y0,y1=how==='One giant'&&!i?BB-rh*.1:BB-edge-m.y1;
        const S=[];for(let y=y0;y<=y1;y+=st)for(let x=x0;x<=x1;x+=st)S.push([f(x,y,i),Math.round(x),Math.round(y)]);S.sort((a,b)=>a[0]-b[0]);
        for(const c of S){if(!hits(m,c[1],c[2],lap)){b=c;break}}
        if(b){stamp(m,b[1],b[2]);out.push({i,X:b[1],Y:b[2],m});done=true}}}
    // Settle: pull the whole group to the middle of its own space, unless leaning to one side is the point.
    if(!keep.length&&['Orbit','Even scatter','Cut paper pile'].includes(how)&&out.length){const x0=Math.min(...out.map(q=>q.X+(q.m.x0??0))),x1=Math.max(...out.map(q=>q.X+(q.m.x1??0))),y0=Math.min(...out.map(q=>q.Y+(q.m.y0??0))),y1=Math.max(...out.map(q=>q.Y+(q.m.y1??0))),dx=mx-(x0+x1)/2,dy=my-(y0+y1)/2;for(const q of out){q.X+=dx;q.Y+=dy}}}
  return out.map(q=>({i:q.i,x:(q.X-q.m.w/2)*u,y:(q.Y-q.m.h/2)*u,w:q.m.w*u,h:q.m.h*u,rot:Math.round(q.m.a*1800/Math.PI)/10}))}
// The strongest colours of a small picture, skipping see-through, near white and near black.
export function tones(pic){const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(pic,0,0,24,24);const d=x.getImageData(0,0,24,24).data,b={};let l=0,k=0;for(let i=0;i<d.length;i+=4){if(d[i+3]<150)continue;const m=Math.max(d[i],d[i+1],d[i+2]),n=Math.min(d[i],d[i+1],d[i+2]);l+=(m+n)/2;k++;if(m-n<42)continue;const r=d[i],g=d[i+1],e=d[i+2],h=m===r?((g-e)/(m-n)+6)%6:m===g?(e-r)/(m-n)+2:(r-g)/(m-n)+4,q=Math.floor(h*2);(b[q]??=[0,0,0,0]);b[q][0]+=r;b[q][1]+=g;b[q][2]+=e;b[q][3]++}
  const s=Object.entries(b).sort((a,z)=>z[1][3]-a[1][3]);return{hue:s.length?+s[0][0]/2:null,light:k?l/k/255:.5,rgb:s.length?s[0][1].slice(0,3).map(v=>v/s[0][1][3]):null}}
export const GROUNDS=['#f8f6f0','#f1ebdc','#ffffff','#a9cdf2','#ff8fb1','#2962ff','#c8372d','#1f4b36','#151c33','#0d0d0d','#d9d4c8','#b9a7e8'];
// A ground the pieces stand out from: far in lightness, and not the same hue as the hero.
export function groundFor(T,seed){const l=T.reduce((a,t)=>a+t.light,0)/Math.max(1,T.length),hue=T[0]?.hue,S=GROUNDS.map(g=>{const c=[1,3,5].map(i=>parseInt(g.slice(i,i+2),16)),m=Math.max(...c),n=Math.min(...c),h=m-n<30?null:m===c[0]?((c[1]-c[2])/(m-n)+6)%6:m===c[1]?(c[2]-c[0])/(m-n)+2:(c[0]-c[1])/(m-n)+4,d=hue==null||h==null?1:Math.min(Math.abs(h-hue),6-Math.abs(h-hue))/3;return[g,Math.abs((m+n)/510-l)+d*.35+(h==null?0:.16)]}).sort((a,b)=>b[1]-a[1]);return S[(seed||0)%6][0]}
