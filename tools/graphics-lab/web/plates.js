// Ink as layers. A plate is one flat ink cut from a picture, so every colour on a poster can be moved, recoloured or switched off by itself.
import {FX} from './effects.js';
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const S=(k,label,min,max,def,step=1)=>({k,label,min,max,def,step}),O=(k,label,opts,def)=>({k,label,opts,def:def??opts[0]}),C=(k,label,def)=>({k,label,color:1,def});
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hash=(x,y,s)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const soft=(x,y,s)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,f=t=>t*t*(3-2*t),p=f(u),q=f(v);return(hash(a,b,s)*(1-p)+hash(a+1,b,s)*p)*(1-q)+(hash(a,b+1,s)*(1-p)+hash(a+1,b+1,s)*p)*q};
export const SCREENS=['Solid','Dots','Lines','Waves','Cross lines','Grain'];
FX.plate={label:'One ink plate',group:'Print',by:'Graphics Lab',params:[C('ink','Ink','#151c33'),O('screen','Screen',SCREENS,'Dots'),S('size','Dot size',3,40,9),S('angle','Angle',0,90,45),S('from','Full ink from',0,1,.15,.01),S('to','No ink after',0,1,.8,.01),O('side','Prints',['The dark parts','The light parts','One colour']),C('near','That colour','#2962ff'),S('reach','How close',.05,1,.35,.05),S('even','Rescue pale or dark pictures',0,1,1,.1)],
  run(c,p){const up=Math.max(1,1500/Math.max(c.width,c.height)),w=Math.round(c.width*up),h=Math.round(c.height*up),o=mk(w,h),x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,w,h);const im=x.getImageData(0,0,w,h),d=im.data,[r,g,b]=rgb(p.ink),a=p.angle*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),z=p.size*Math.max(w,h)/1500,q=2*Math.PI/z,k=Math.max(1.4,z*.55),span=Math.max(.02,p.to-p.from),N=rgb(p.near),R=p.reach*441;
    // A white chair or a black cat has almost no greys. Measure it first and spread what is there, so its shape still prints.
    const LUT=new Float32Array(256);{const H=new Float64Array(256);let n=0;for(let i=0;i<d.length;i+=16)if(d[i+3]>127){H[.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]|0]++;n++}const at=f=>{let s=0;for(let i=0;i<256;i++){s+=H[i];if(s>=n*f)return i/255}return 1},lo=at(.02),hi=Math.max(lo+.05,at(.98)),st=v=>Math.max(0,Math.min(1,(v-lo)/(hi-lo))),low=at(.15),top=at(.85),e=p.even??1;let g=1,on=0;if(n&&low>.5){on=1;g=Math.log(.42)/Math.log(Math.max(.05,Math.min(.95,st(at(.3)))))}else if(n&&top<.42){on=1;g=Math.log(.5)/Math.log(Math.max(.05,Math.min(.95,st(at(.6)))))}g=Math.max(.4,Math.min(5,g));for(let i=0;i<256;i++){const v=i/255;LUT[i]=on?v+(st(v)**g-v)*e:v}}
    for(let i=0,y=0;y<h;y++)for(let X=0;X<w;X++,i+=4){const A=d[i+3];if(!A)continue;let L=LUT[.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]|0];if(p.side==='The light parts')L=1-L;let v;
      if(p.side==='One colour'){v=1-Math.hypot(d[i]-N[0],d[i+1]-N[1],d[i+2]-N[2])/R;v=Math.max(0,Math.min(1,v*2))}else v=Math.max(0,Math.min(1,(p.to-L)/span));
      let t=.5;const u=X*ca+y*sa,n=-X*sa+y*ca;
      if(p.screen==='Dots')t=.5-.25*(Math.cos(u*q)+Math.cos(n*q));else if(p.screen==='Lines')t=.5-.5*Math.cos(n*q);else if(p.screen==='Waves')t=.5-.5*Math.cos((n+Math.sin(u*q/9)*z*1.6)*q);else if(p.screen==='Cross lines')t=Math.min(.5-.5*Math.cos(n*q),(v>.55?.5-.5*Math.cos(u*q):1));else if(p.screen==='Grain')t=hash(X/Math.max(1,z/6),y/Math.max(1,z/6),7);
      const e=p.screen==='Solid'?(v-.5)*6+.5:v<=.004?0:v>=.996?1:(v-t)*(p.screen==='Grain'?8:k)+.5;
      d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=A*Math.max(0,Math.min(1,e))}
    x.putImageData(im,0,0);return o}};
FX.worn={label:'Worn ink',group:'Print',by:'Graphics Lab',params:[S('amt','Wear',0,1,.35,.05),S('size','Patch size',2,60,16),S('fine','Dry specks',0,1,.4,.05),S('seed','Different wear',1,99,1)],
  run(c,p){const w=c.width,h=c.height,o=mk(w,h),x=o.getContext('2d');x.drawImage(c,0,0);const im=x.getImageData(0,0,w,h),d=im.data,z=p.size*Math.max(w,h)/1500,f=Math.max(1,Math.max(w,h)/1300);
    for(let i=3,y=0;y<h;y++)for(let X=0;X<w;X++,i+=4){if(!d[i])continue;const n=soft(X/z,y/z,p.seed)*.6+soft(X/z*3.1,y/z*3.1,p.seed+5)*.4,g=hash(X/f,y/f,p.seed);let k=1;if(n<p.amt*.42)k=g<.75?0:.6;else if(g<p.fine*.16*(1.5-n))k=.1;d[i]*=k}
    x.putImageData(im,0,0);return o}};

// Drawn printer's marks and shapes. One or two inks, clear behind, sharp at any size.
export const MARKS=['Barcode','Registration marks','Colour bar','Dots, fading','Sunburst','Rings','Stripes','Waves','Checker','Grid','Plus signs','Ruler','Half circle','Quarter circle','Star','Arrow','Cross','Brackets'];
export function markSVG(p){const w=1000,h=Math.max(10,Math.round(1000*p.h/p.w)),c=p.ink,e=p.ink2||p.ink,n=Math.max(1,p.n||8),t=p.weight??10,o=[],M=Math.min(w,h),R=(x,y,a,b,f=c)=>o.push(`<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${Math.max(0,a).toFixed(2)}" height="${Math.max(0,b).toFixed(2)}" fill="${f}"/>`),P=(d,f=c)=>o.push(`<path d="${d}" fill="${f}"/>`),L=(d,s=t,f=c)=>o.push(`<path d="${d}" fill="none" stroke="${f}" stroke-width="${s}"/>`),J=(x,y,r,f=c)=>o.push(`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${r.toFixed(2)}" fill="${f}"/>`);
  let s=(p.seed||1)*9301+49297;const rnd=()=>(s=(s*9301+49297)%233280)/233280;
  const K={Barcode(){let x=0;while(x<w){const a=(1+(rnd()*4|0))*w/190;R(x,0,Math.min(a,w-x),h);x+=a+(1+(rnd()*3|0))*w/190}},
    'Registration marks'(){const r=M*.022,g=M*.03;for(const[x,y]of[[g,g],[w-g,g],[g,h-g],[w-g,h-g]]){o.push(`<circle cx="${x}" cy="${y}" r="${r*.62}" fill="none" stroke="${c}" stroke-width="${r*.12}"/>`);L(`M${x-r} ${y}H${x+r}M${x} ${y-r}V${y+r}`,r*.12)}},
    'Colour bar'(){const A=p.bar?.length?p.bar:[c,e];A.forEach((f,i)=>{const a=w/A.length;h>w?R(0,i*h/A.length,w,h/A.length+.5,f):R(i*a,0,a+.5,h,f)})},
    'Dots, fading'(){const g=w/n,m=Math.ceil(h/g);for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const r=g*.68*(1-j/m);if(r>g*.03)J((i+(j%2?.5:0))*g,j*g,r)}},
    Sunburst(){const x=w/2,y=h/2,r=Math.hypot(w,h);let d='';for(let i=0;i<n;i++){const a=2*Math.PI*i/n,b=a+Math.PI/n;d+=`M${x} ${y}L${(x+r*Math.sin(a)).toFixed(1)} ${(y-r*Math.cos(a)).toFixed(1)}L${(x+r*Math.sin(b)).toFixed(1)} ${(y-r*Math.cos(b)).toFixed(1)}Z`}P(d)},
    Rings(){for(let i=0;i<n;i++){const r=M/2*(1-(i+.5)/n)+M/4/n;o.push(`<circle cx="${w/2}" cy="${h/2}" r="${(r-M/8/n).toFixed(2)}" fill="none" stroke="${i%2?e:c}" stroke-width="${(M/4/n).toFixed(2)}"/>`)}},
    Stripes(){for(let i=0;i<n;i++)h>w*1.4&&p.up?R(i*w/n,0,w/n/2,h,i%2?e:c):R(0,i*h/n,w,h/n/2,i%2?e:c)},
    Waves(){for(let i=0;i<n;i++){const y=(i+.5)*h/n,a=h/n*.32;let d=`M-20 ${y}`;for(let k=0;k<11;k++)d+=`q50 ${k%2?a:-a} 100 0`;L(d,h/n*.36,i%2?e:c)}},
    Checker(){const g=w/n,m=Math.max(1,Math.round(h/g)),v=h/m;let d='';for(let j=0;j<m;j++)for(let i=0;i<n;i++)if((i+j)%2===0)d+=`M${(i*g).toFixed(2)} ${(j*v).toFixed(2)}h${g.toFixed(2)}v${v.toFixed(2)}h-${g.toFixed(2)}z`;P(d)},
    Grid(){const g=w/n;let d='';for(let i=0;i<=n;i++)d+=`M${Math.min(w-t/2,Math.max(t/2,i*g))} 0V${h}`;for(let y=0;y<=h+1;y+=h/Math.max(1,Math.round(h/g)))d+=`M0 ${Math.min(h-t/2,Math.max(t/2,y))}H${w}`;L(d)},
    'Plus signs'(){const g=w/n,r=g*.16,m=Math.max(1,Math.round(h/g));let d='';for(let j=0;j<m;j++)for(let i=0;i<n;i++){const x=(i+.5)*g,y=(j+.5)*h/m;d+=`M${x-r} ${y}H${x+r}M${x} ${y-r}V${y+r}`}L(d)},
    Ruler(){const v=h>w,a=v?h:w,b=v?w:h;let d='';for(let i=0;i<=n*10;i++){const q=Math.min(a-t/2,Math.max(t/2,i*a/n/10)),l=b*(i%10?i%5?.35:.6:1);d+=v?`M0 ${q}H${l}`:`M${q} 0V${l}`}L(d)},
    'Half circle'(){P(`M0 ${h}A${w/2} ${h} 0 0 1 ${w} ${h}Z`)},'Quarter circle'(){P(`M0 ${h}V0A${w} ${h} 0 0 1 ${w} ${h}Z`)},
    Star(){let d='';for(let i=0;i<n*2;i++){const a=i*Math.PI/n,r=(i%2?1-Math.min(.9,t/40):1)/2;d+=`${i?'L':'M'}${(w/2+r*w*Math.sin(a)).toFixed(1)} ${(h/2-r*h*Math.cos(a)).toFixed(1)}`}P(d+'Z')},
    Arrow(){P(`M0 ${h*.36}H${w*.62}V0L${w} ${h/2}L${w*.62} ${h}V${h*.64}H0Z`)},Cross(){const q=M*Math.min(.45,t/60);P(`M${(w-q)/2} 0h${q}V${(h-q)/2}H${w}v${q}H${(w+q)/2}V${h}h-${q}V${(h+q)/2}H0v-${q}H${(w-q)/2}Z`)},
    Brackets(){const g=M*.12,q=t/2;L(`M${q} ${g}V${q}H${g}M${w-g} ${q}H${w-q}V${g}M${w-q} ${h-g}V${h-q}H${w-g}M${g} ${h-q}H${q}V${h-g}`)}};
  (K[p.type]||K.Stripes)();return`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${o.join('')}</svg>`}
