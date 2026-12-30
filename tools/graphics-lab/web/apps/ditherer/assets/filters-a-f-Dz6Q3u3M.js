import{$ as e,$t as o,A as u,An as f,B as i,Bn as a,Bt as t,C as s,Cn as c,Cr as l,Ct as n,D as d,Dr as r,Dt as p,E as m,En as h,F as g,Fn as _,Ft as v,Gt as y,H as b,Hn as x,Ht as S,I as C,In as w,It as T,Jn as E,Kt as D,L as ee,Ln as O,Lt as te,Mn as k,Mt as A,O as j,On as M,Or as ne,Pt as N,Q as re,Qt as ie,R as ae,Rn as oe,S as se,Sn,Sr as le,St as ue,Tr as P,V as de,Vn as fe,Vt as F,Wt as pe,X as me,Xt as I,Yt as L,Zt as R,_n as z,at,b as ge,br as B,bt,cn,cr,ct,dr,dt,en as V,et,fn as H,ft,gn,gt as U,hr,ht as W,it,j as _t,jn as be,k as we,kn as Ce,kr as he,ln,mt,nt,on as G,or,ot,pn,pt,qt as K,rn as q,rt,sn,st,tn,tt,un,ur,v as _e,vr,wn as J,wr as Y,wt,x as Ct,xt,yr as X,yt,z as Et,zn as en,zt as Z}from"./filter-core-Bzknmn-i.js";var gt=(e,t,n,r,i=1)=>({type:P,range:[e,t],default:n,step:i,desc:r});function nn(e,t,n){let r=`return mix(mix(c,past(p,1),u_retention*0.01),c,motion*0.48);`,i=yt({name:e,description:t,optionTypes:{...n?{mode:{type:l,default:`flow`,options:[{name:`Optical flow`,value:`flow`},{name:`Motion Brush`,value:`brush`}],desc:`Carry trails with motion or paint moving edges in place`}}:{},retention:gt(0,100,n?88:98,`How much paint survives each frame`),sensitivity:gt(1,100,55,`Higher values pick up smaller changes`),...n?{travel:{...gt(0,4,1.4,`Carry trails along the estimated motion`,.1),visibleWhen:e=>e.mode!==`brush`}}:{}},table(e,t){let{width:n,height:r}=e,i=t._prevInput,a=t._prevOutput,o=n*r*4;if(i?.length!==o||a?.length!==o)return{width:1,height:1,data:new Uint8Array(4)};let s=new Uint8Array(o*2);return s.set(i),s.set(a,o),{width:n,height:r*2,data:s}},shader:`
vec3 past(vec2 p,int layer){
 ivec2 t=ivec2(clamp(p,vec2(0),u_res-1.0));
 return texelFetch(u_flow,t+ivec2(0,int(u_res.y)*layer),0).rgb;
}
vec3 shade(vec2 p){
 vec3 c=src(p);
 if(textureSize(u_flow,0).y==1)return c;
 float delta=length(c-past(p,0));
 float low=0.002+(100.0-u_sensitivity)*0.002;
 float motion=smoothstep(low,low+0.12,delta);
 ${n?`
 if(u_mode>0.5){${r}}
 // Solve the two-dimensional brightness constraint in a 3x3 window.
 mat2 structure=mat2(0.002);
 vec2 rhs=vec2(0);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
 vec2 q=p+vec2(x,y)*2.0;
 vec2 g=vec2(lum(src(q+vec2(1,0)))-lum(src(q-vec2(1,0))),lum(src(q+vec2(0,1)))-lum(src(q-vec2(0,1))))*0.5;
 structure+=outerProduct(g,g);
 rhs+=g*(lum(past(q,0))-lum(src(q)));
 }
 vec2 v=clamp(inverse(structure)*rhs,vec2(-5),vec2(5));
 vec3 trail=past(p-v*u_travel*motion,1);
 return mix(c,trail,u_retention*0.01*(1.0-0.3*motion));
 `:r}
}`});return U({...i,history:{prevInput:!0,prevOutput:!0},temporal:!0})}var rn=nn(`Optical Flow Trails`,`Carry fading color along the motion between frames`,!0),an=nn(`Motion Brush`,`Paint moving subjects over the last frame`,!1),on={threshold:gt(0,255,90,`Pixels darker than this become empty space`),steps:gt(1,12,3,`Gravity steps per frame`),direction:{type:l,options:[{name:`Down`,value:`down`},{name:`Up`,value:`up`}],default:`down`,desc:`Direction of gravity`}},ht={threshold:90,steps:3,direction:`down`},ve=U({name:`Falling Sand`,temporal:!0,autoAnimate:!0,autoAnimateFps:24,history:{prevOutput:!0},noGL:`Moving grains reserve empty neighbors in scan order`,optionTypes:on,defaults:ht,options:ht,func(e,t=ht){let n=e.getContext(`2d`);if(!n)return e;let r=H(e,!1),i=r.getContext(`2d`),{width:a,height:o}=r,s=n.getImageData(0,0,a,o),c=s.data,l=t._prevOutput;l?.length===c.length&&c.set(l);let u=new Uint32Array(c.buffer,c.byteOffset,c.length/4),d=new Uint8Array(u.length);for(let e=0;e<d.length;e++)d[e]=Number(c[e*4+3]>0&&c[e*4]+2*c[e*4+1]+c[e*4+2]>=4*Number(t.threshold??90));let f=t.direction!==`up`,p=f?a:-a;for(let e=0;e<Math.min(12,Number(t.steps??3));e++){let n=(Number(t._frameIndex??0)+e)%2?1:-1;for(let t=f?o-2:1;t>=0&&t<o;t+=f?-1:1)for(let r=n===1?0:a-1;r>=0&&r<a;r+=n){let i=t*a+r;if(!d[i])continue;let o=i+p;if(d[o]){let t=(Math.imul(i+31*e,0x9e3779b1)<0?1:-1)*n;if(r+t>=0&&r+t<a&&!d[o+t])o+=t;else if(r-t>=0&&r-t<a&&!d[o-t])o-=t;else continue}let s=u[i];u[i]=u[o],u[o]=s,d[i]=0,d[o]=1}}return i.putImageData(s,0,0),r}}),ut=cr(()=>({frame:-1,previous:[],beat:-1,size:``,frames:[],last:-1})),vt={bpm:{...gt(30,240,120,`Fallback tempo when no show clock is running`),rate:!0},divisions:gt(1,8,2,`Slices per beat`),pattern:{type:l,options:[{name:`Repeat`,value:`repeat`},{name:`Reverse`,value:`reverse`},{name:`Shuffle`,value:`shuffle`}],default:`repeat`,desc:`Replay pieces of the previous beat`}},dn={bpm:120,divisions:2,pattern:`repeat`},fn=U({name:`Beat Slicer`,temporal:!0,noGL:`Chronological sample buffer and frame selection`,history:{prevInput:!0},optionTypes:vt,defaults:dn,options:dn,func(e,t=dn){let n=e.getContext(`2d`);if(!n)return e;let r=ut(t),i=Number(t._frameIndex??0),{width:a,height:o}=e,s=a+`x`+o,c=Number(t._beats??Number(t._playbackTime??t._mediaTime??i/30)*Number(t.bpm??120)/60),l=Math.floor(c),u=c-l,d=Math.min(1,Math.sqrt(6291456/(8*a*o))),p=Math.max(1,Math.floor(a*d)),m=Math.max(1,Math.floor(o*d)),h=Math.min(48,Math.floor(6291456/(p*m)));!t._prevInput||i<=r.frame||s!==r.size||c<r.last||l>r.beat+1?(r.frames=[],r.previous=[]):l!==r.beat&&(r.previous=r.frames,r.frames=[]),r.size=s,r.frame=i,r.beat=l,r.last=c;let g=Math.max(1,Math.min(8,Number(t.divisions??2))),_=Math.min(h-1,Math.floor(u*h)),v=Math.floor(u*g),y=t.pattern===`reverse`?1-u:t.pattern===`shuffle`?((g-1-v+l)%g+u*g-v)/g:(u*g-v)/g,b=t.pattern===`reverse`,x=Math.min(h-1,b?Math.ceil(y*h)-1:Math.floor(y*h));for(;x>=0&&!r.previous[x];)x--;let S=r.previous[x]??r.previous.find(Boolean),C=S?H(e,!1):e,w=C.getContext(`2d`);if(d===1)r.frames[_]??=n.getImageData(0,0,a,o),S&&w.putImageData(S,0,0);else{let t=en(p,m);try{let n=t.getContext(`2d`);r.frames[_]||(n.drawImage(e,0,0,p,m),r.frames[_]=n.getImageData(0,0,p,m)),S&&(n.putImageData(S,0,0),w.drawImage(t,0,0,a,o))}finally{f(t)}}return C}}),Se=(e,t,n,r)=>({type:P,range:[e,t],default:n,step:1,desc:r}),mn=([e,t,n])=>e<<16|t<<8|n,hn=(e,t)=>2*((e>>16)-(t>>16))**2+4*((e>>8&255)-(t>>8&255))**2+((e&255)-(t&255))**2;function Te(e,t,n){let r=Object.fromEntries(Object.entries(t).map(([e,t])=>[e,t.default]));return U({name:e,optionTypes:t,defaults:r,options:r,...n===ir?{history:{prevOutput:!0},usesHistory:e=>e.mode===`image`&&Number(e.stability)>0}:{},noGL:`Sequential region and palette decisions`,func(e,i={}){let a=e.getContext(`2d`);if(!a)return e;let o=H(e,!1),s=o.getContext(`2d`),{width:c,height:l}=o,u=a.getImageData(0,0,c,l),d=u.data,f=new Int32Array(c*l);for(let e=0,t=0;e<f.length;e++,t+=4)f[e]=d[t+3]?d[t]<<16|d[t+1]<<8|d[t+2]:-1;let p={...r,...i};for(let[e,n]of Object.entries(t))if(`range`in n){let t=Number(p[e]);p[e]=Number.isFinite(t)?Math.max(n.range[0],Math.min(n.range[1],Math.round(t))):n.default}n(f,c,p);for(let e=0,t=0;e<f.length;e++,t+=4)f[e]>=0&&(d[t]=f[e]>>16,d[t+1]=f[e]>>8&255,d[t+2]=f[e]&255);return s.putImageData(u,0,0),o}})}function _n(e,t,n,r=new Set,i=255){if(n<=1)return;let a=new Uint8Array(e.length),o=new Int32Array(e.length),s=new Map,c=e.slice();for(let l=0;l<e.length;l++){let u=c[l];if(a[l]||u<0||r.has(u))continue;let d=1;o[0]=l,a[l]=1,s.clear();for(let r=0;r<d;r++){let i=o[r];for(let r=0;r<4;r++){if(r===0&&i%t===0||r===1&&i%t===t-1)continue;let l=i+(r===0?-1:r===1?1:r===2?-t:t);if(l<0||l>=e.length||c[l]<0)continue;let f=c[l];f===u?a[l]||(a[l]=1,o[d++]=l):d<n&&s.set(f,(s.get(f)??0)+1)}}if(d>=n)continue;let f=u,p=0;for(let[e,t]of s)t>p&&hn(u,e)<=7*i*i&&(f=e,p=t);for(let t=0;t<d;t++)e[o[t]]=f}}var vn={type:X,default:!1,desc:`Match palette colors by OKLab distance instead of weighted RGB.`};function yn(e){if(!e)return hn;let t=new Map,n=e=>{let n=t.get(e);if(n)return n;let r=_([e>>16,e>>8&255,e&255,255]);return t.size<65536&&t.set(e,r),r};return(e,t)=>{let r=n(e),i=n(t);return 7*255**2*((r[0]-i[0])**2+(r[1]-i[1])**2+(r[2]-i[2])**2)}}function bn(e,t,n,r=0,i=hn){let a=1/0,o=e;for(let s of t){let t=i(e,s)+(n?.get(s)??1)*r;t<a&&(a=t,o=s)}return o}function xn(e,t,n=[]){let r=n.slice(),i=new Map;if(!r.length){let t=0,n=0;for(let[r,i]of e)i>t&&(t=i,n=r);t&&r.push(n)}for(;r.length<t&&r.length;){let t=0,a=0;for(let[o,s]of e){let e=Math.min(i.get(o)??(n.length?hn(o,bn(o,n)):1/0),hn(o,r[r.length-1]));i.set(o,e);let c=e*Math.sqrt(s);c>t&&(t=c,a=o)}if(!t)break;r.push(a)}return r}function ce(e,t){t<0||(e.size>4096&&!e.has(t)&&(t&=0xf8f8f8),e.set(t,(e.get(t)??0)+1))}function Cn(e,t,n,r,i,a=!1){let o=yn(a),s=e.length/t,c=new Map,l=new Map;for(let a=0;a<s;a+=n)for(let u=0;u<t;u+=n){let d=Math.min(t,u+n),f=Math.min(s,a+n);c.clear(),l.clear();for(let n=a;n<f;n++)for(let r=n*t+u;r<n*t+d;r++)ce(c,e[r]);if(c.size<=r&&!i)continue;let p=xn(c,r);for(let n=a;n<f;n++)for(let r=n*t+u;r<n*t+d;r++){let s=e[r];if(s<0)continue;let c=l.get(s);if(c===void 0&&(c=bn(s,p,void 0,0,o),l.size<65536&&l.set(s,c)),i){let l=r%t>u?e[r-1]:-1,d=n>a?e[r-t]:-1,f=i*i*2,p=e=>o(s,e)-f*(Number(e===l)+Number(e===d));l>=0&&p(l)<p(c)&&(c=l),d>=0&&p(d)<p(c)&&(c=d)}e[r]=c}}}var wn=Se(1,32,1,`Replace islands smaller than this many connected pixels. One leaves dithering intact.`),Tn=Te(`Orphan Pixel Cleanup`,{minimum:{...wn,default:2},tolerance:Se(0,255,255,`Lower to protect contrasting details`)},(e,t,n)=>_n(e,t,Number(n.minimum),void 0,Number(n.tolerance))),En=Te(`Tile Palette Restriction`,{tile:Se(2,64,8,`Width and height of each tile`),colors:Se(1,16,4,`Maximum colors per tile`)},(e,t,n)=>Cn(e,t,Number(n.tile),Number(n.colors),0)),er=Te(`Cluster Quantize`,{scope:{type:l,default:`image`,options:[{name:`Whole image`,value:`image`},{name:`Tiles`,value:`tiles`}],desc:`Choose one palette for the picture or a separate palette per tile`},tile:{...Se(2,64,8,`Width and height of each tile`),visibleWhen:e=>e.scope===`tiles`},tileColors:{...Se(1,16,4,`Maximum colors per tile`),visibleWhen:e=>e.scope===`tiles`},colors:{...Se(2,64,12,`Number of representative colors`),visibleWhen:e=>e.scope!==`tiles`},perceptual:vn,cohesion:Se(0,100,48,`Favor colors of adjacent pixels`)},(e,t,n)=>{let r=n.scope===`tiles`;Cn(e,t,r?Number(n.tile):Math.max(t,e.length/t),Number(r?n.tileColors:n.colors),Number(n.cohesion),!!n.perceptual)}),tr=p.WPLACE_SIMPLE.map(mn),nr=p.WPLACE_COMPLETE.map(mn),rr=e=>String(e??``).match(/[0-9a-f]{6}/gi)?.slice(0,64).map(e=>parseInt(e,16))??[];function ir(e,t,n){let r=Array.isArray(n.background)?mn(n.background):0xffffff,i=yn(n.perceptual),a=new Set(rr(n.locked));if(n.mode===`cleanup`)return _n(e,t,Number(n.islandSize??2),a,Number(n.tolerance??255));let o=new Map;if(n.mode===`economy`)for(let e of nr)tr.includes(e)||o.set(e,3);for(let e of String(n.costs??``).matchAll(/([0-9a-f]{6})\s*=\s*(\d+(?:\.\d+)?)/gi))o.set(parseInt(e[1],16),Math.min(100,Number(e[2])));let s=n.mode===`free`?tr:n.mode===`economy`?nr:n.mode===`custom`?rr(n.inks):[],c=new Map,l=new Map,u=Number(n.savings??20)**2*3,d=a.size?new Uint8Array(e.length):null,f=0;for(let t=0;t<e.length;t++){let n=e[t];n<0||(f++,d&&a.has(n)&&(d[t]=1),!a.has(n)&&n!==r&&s.length&&(!l.has(n)&&l.size<65536&&l.set(n,bn(n,s,o,u,i)),e[t]=l.get(n)??bn(n,s,o,u,i)),ce(c,e[t]))}let p=new Set([r,...a]),m=[...p].filter(e=>c.has(e)||e===r&&Number(n.budget)<100),h=xn(c,Number(n.colors??32),m),g=n._prevOutput,_=Number(n.stability);if(n.mode===`image`&&_>0&&g instanceof Uint8ClampedArray&&g.length===4*e.length){let e=new Set;for(let t=0;t<g.length&&e.size<128;t+=4)g[t+3]===255&&e.add(g[t]<<16|g[t+1]<<8|g[t+2]);let t=[...e].filter(e=>!p.has(e)&&!h.includes(e));for(let e=m.length;e<h.length&&t.length;e++){let n=bn(h[e],t);hn(n,h[e])<=7*_*_&&(h[e]=n,t.splice(t.indexOf(n),1))}}l.clear();for(let t=0;t<e.length;t++){let n=e[t];if(n<0||p.has(n))continue;let r=l.get(n);r===void 0&&(r=bn(n,h,o,u,i),l.size<65536&&l.set(n,r)),e[t]=r}if(_n(e,t,Number(n.minimum??1),p),!(Number(n.budget)<100))return;let v=new Uint32Array(65536),y=new Uint16Array(e.length),b=Math.floor(f*Number(n.budget)/100);for(let i=0;i<e.length;i++){let a=e[i];if(a<0||a===r)continue;if(d?.[i]){b--;continue}let s=(i%t&&e[i-1]>=0?hn(e[i-1],a):0)+(i>=t&&e[i-t]>=0?hn(e[i-t],a):0);y[i]=Math.min(65535,1+Math.sqrt(hn(a,r)+s*Number(n.detail??50)/50)*20/Math.max(.1,o.get(a)??1)),v[y[i]]++}let x=65535;for(;x>0&&b>v[x];)b-=v[x--];for(let t=0;t<e.length;t++)y[t]&&(y[t]<x||y[t]===x&&b--<=0)&&(e[t]=r)}var ar=e=>e.mode!==`cleanup`,lt=Te(`Palette Optimizer`,{mode:{type:l,default:`image`,options:[{name:`Image colors`,value:`image`},{name:`Wplace Free`,value:`free`},{name:`Wplace Economy`,value:`economy`},{name:`Custom`,value:`custom`},{name:`Orphan Pixel Cleanup`,value:`cleanup`,desc:`Merge tiny islands without reducing the palette`}],desc:`Economy weights unlockable colors three times as much. These are relative weights.`},perceptual:{...vn,visibleWhen:e=>e.mode!==`cleanup`},stability:{...Se(0,40,0,`Reuse similar colors from the previous frame. Higher values reduce flicker but can hold small changes.`),visibleWhen:e=>e.mode===`image`},inks:{type:r,default:`000000 ffffff`,visibleWhen:e=>e.mode===`custom`,desc:`Up to 64 hex colors separated by spaces`},islandSize:{...wn,default:2,visibleWhen:e=>!ar(e)},tolerance:{...Se(0,255,255,`Lower to protect contrasting details`),visibleWhen:e=>!ar(e)},colors:{...Se(2,64,32,`Maximum colors including background. Locks take priority.`),visibleWhen:ar},background:{visibleWhen:ar,type:B,default:[255,255,255],desc:`Free canvas color, exempt from palette matching`},budget:{visibleWhen:ar,...Se(0,100,100,`Maximum percentage of visible pixels to fill. Locks take priority.`)},detail:{...Se(0,100,50,`Prioritize edges when reducing coverage`),visibleWhen:ar},minimum:{...wn,visibleWhen:ar},savings:{...Se(0,100,20,`How much color accuracy to trade for cheaper inks`),visibleWhen:ar},costs:{visibleWhen:ar,type:r,default:``,desc:`Relative costs, e.g. ff0000=3 0066ff=2. Unlisted colors cost one.`},locked:{type:r,default:``,desc:`Keep these original colors unchanged. Enter hex codes separated by spaces.`}},ir),sr=U(yt({name:`Edge-aware Dither`,description:`Ordered color steps with quieter outlines`,optionTypes:{levels:Se(2,16,3,`Steps per channel`),protection:Se(0,100,80,`Suppress dots at high contrast edges`)},shader:`
 vec3 shade(vec2 p){
 vec3 c=src(p);float edge=0.0;
 for(int i=0;i<4;i++){
 vec2 d=i<2?vec2(i==0?1:-1,0):vec2(0,i==2?1:-1);
 edge=max(edge,length(c-src(p+d)));
 }
 ivec2 q=ivec2(p)%4;
 const int order[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
 float t=(float(order[q.y*4+q.x])+0.5)/16.0-0.5;
 float n=max(1.0,floor(u_levels)-1.0);
 return floor(c*n+0.5+t*(1.0-smoothstep(0.03,0.45,edge)*u_protection*0.01))/n;
 }`})),ye={HORIZONTAL:`HORIZONTAL`,VERTICAL:`VERTICAL`,HILBERT:`HILBERT`,SPIRAL:`SPIRAL`,DIAGONAL:`DIAGONAL`,RANDOM_PIXEL:`RANDOM_PIXEL`},lr={BOUSTROPHEDON:`BOUSTROPHEDON`,REVERSE:`REVERSE`,BLOCK2:`BLOCK2`,BLOCK3:`BLOCK3`,BLOCK4:`BLOCK4`,BLOCK8:`BLOCK8`,TRIANGULAR:`TRIANGULAR`,GRAYCODE:`GRAYCODE`,BITREVERSE:`BITREVERSE`,PRIME:`PRIME`,RANDOM:`RANDOM`},Tt={RENORMALIZE:`RENORMALIZE`,CLAMPED:`CLAMPED`,DROP:`DROP`,ROTATE:`ROTATE`,SYMMETRIC:`SYMMETRIC`},xe={OFF:`OFF`,BLEED:`BLEED`,VOTE:`VOTE`,HOLD:`HOLD`},fr=new Set([ye.HILBERT,ye.SPIRAL,ye.DIAGONAL,ye.RANDOM_PIXEL]),pr=2,mr=[{dx:-1,dy:-1,weight:1/8},{dx:0,dy:-1,weight:1/8},{dx:1,dy:-1,weight:1/8},{dx:-1,dy:0,weight:1/8},{dx:1,dy:0,weight:1/8},{dx:-1,dy:1,weight:1/8},{dx:0,dy:1,weight:1/8},{dx:1,dy:1,weight:1/8}],Ee=(e,t)=>e[t]??0,gr=(e,t)=>e[t]??0,_r=(e,t)=>e[t]??{dx:0,dy:0,weight:0},St=Math.fround,yr=e=>!fr.has(e.scanOrder||ye.HORIZONTAL),br=e=>fr.has(e.scanOrder||ye.HORIZONTAL),xr=e=>(e.temporalMode||xe.BLEED)===xe.BLEED,Sr={serpentine:{type:X,default:!0,visibleWhen:yr,desc:`Alternate scan direction per row to reduce directional artifacts (only affects Horizontal/Vertical scan orders)`},scanOrder:{type:l,options:[{name:`Horizontal`,value:ye.HORIZONTAL},{name:`Vertical`,value:ye.VERTICAL},{name:`Hilbert Curve`,value:ye.HILBERT,desc:`One winding path that stays local, so no direction stands out.`},{name:`Spiral`,value:ye.SPIRAL,desc:`One path that winds around the image.`},{name:`Diagonal`,value:ye.DIAGONAL,desc:`Walks corner to corner.`},{name:`Random Pixel`,value:ye.RANDOM_PIXEL,desc:`Visits pixels in a scattered order, for a grainy look.`}],default:ye.HORIZONTAL,desc:`How pixels are walked. Horizontal/Vertical sweep rows or columns; the rest follow space-filling or chaotic visit orders.`},rowAlternation:{type:l,options:[{name:`Boustrophedon`,value:lr.BOUSTROPHEDON,desc:`Every other row runs backwards. The usual choice.`},{name:`Reverse`,value:lr.REVERSE,desc:`The same, starting with a backwards row.`},{name:`2-Row Blocks`,value:lr.BLOCK2,desc:`Changes direction every 2 rows.`},{name:`3-Row Blocks`,value:lr.BLOCK3,desc:`Changes direction every 3 rows.`},{name:`4-Row Blocks`,value:lr.BLOCK4,desc:`Changes direction every 4 rows.`},{name:`8-Row Blocks`,value:lr.BLOCK8,desc:`Changes direction every 8 rows.`},{name:`Triangular`,value:lr.TRIANGULAR,desc:`Runs of rows in one direction get longer down the image.`},{name:`Gray Code`,value:lr.GRAYCODE,desc:`Changes direction every 2 rows, starting one row in.`},{name:`Thue-Morse`,value:lr.BITREVERSE,desc:`Balanced, but the pattern never repeats.`},{name:`Prime`,value:lr.PRIME,desc:`Only prime-numbered rows run backwards.`},{name:`Random`,value:lr.RANDOM,desc:`Picks a direction for each row by chance.`}],default:lr.BOUSTROPHEDON,visibleWhen:e=>yr(e)&&e.serpentine!==!1,desc:`Per-row direction pattern. Only applies to Horizontal/Vertical scan orders.`},errorStrategy:{type:l,options:[{name:`Renormalize`,value:Tt.RENORMALIZE,desc:`Passes on all the error. Accurate, but can leave seams.`},{name:`Renormalize (Clamped)`,value:Tt.CLAMPED,desc:`Passes on the error with a limit, which softens seams.`},{name:`Drop`,value:Tt.DROP,desc:`Throws away error with nowhere to go. No seams, but darker.`},{name:`Rotate Kernel`,value:Tt.ROTATE,desc:`Turns the pattern to follow the path.`},{name:`Symmetric`,value:Tt.SYMMETRIC,desc:`Spreads error evenly to all 8 neighbors.`}],default:Tt.CLAMPED,visibleWhen:br,desc:`How error gets distributed to unvisited neighbors in custom-order scans (Hilbert/Spiral/Diagonal/Random Pixel). Renormalize is energy-preserving but creates visible seams at curve sub-quadrant boundaries; Clamped caps the spike; Drop loses energy (darker output) but has no seams; Rotate aligns the kernel with the local curve direction; Symmetric replaces the filter's kernel with a uniform 8-neighbor distribution.`},perceptual:{type:X,default:!1,label:`OKLab diffusion`,desc:`Match and spread error in perceptual color space. Uses a fixed palette or up to 8 levels per channel. Larger level grids use the normal color mode.`,visibleWhen:e=>!!e.palette?.options?.colors||Number(e.palette?.options?.levels??2)<=8},temporalMode:{type:l,options:[{name:`Bleed`,value:xe.BLEED,desc:`Carries leftover error into the next frame.`},{name:`Vote`,value:xe.VOTE,desc:`Each pixel takes its most common recent color, which cuts flicker.`},{name:`Hold still areas`,value:xe.HOLD,desc:`Reuse the previous ink where the input barely changes. Moving pixels update immediately.`},{name:`Off`,value:xe.OFF,desc:`Dithers every frame on its own.`}],default:xe.BLEED,desc:`Temporal carryover via residual bleed, temporal consensus via voting, or fully static diffusion`},temporalBleed:{type:P,range:[0,1],step:.05,default:0,visibleWhen:xr,desc:`Carry quantization error across frames — higher = more temporal detail recovery`},voteWindow:{type:P,range:[3,9],step:2,default:5,visibleWhen:e=>e.temporalMode===xe.VOTE,desc:`How many recent quantized frames participate in the temporal vote consensus`},animSpeed:{type:P,rate:!0,range:[1,30],step:1,default:15,visibleWhen:e=>xr(e)&&Number(e.temporalBleed)>0,desc:`How often to redraw an animated still`},animate:{type:vr,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},visibleWhen:e=>xr(e)&&Number(e.temporalBleed)>0,desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},Cr={serpentine:Sr.serpentine.default,scanOrder:Sr.scanOrder.default,rowAlternation:Sr.rowAlternation.default,errorStrategy:Sr.errorStrategy.default,perceptual:!1,temporalMode:Sr.temporalMode.default,temporalBleed:Sr.temporalBleed.default,voteWindow:Sr.voteWindow.default,animSpeed:Sr.animSpeed.default,palette:Sr.palette.default},wr=e=>new Uint32Array(e.buffer,e.byteOffset,e.length>>2),Tr=(e,t,n)=>{let r=new Uint8ClampedArray(e.length),i=wr(e),a=wr(r);for(let e=0;e<n;e+=16){let r=Math.min(n,e+16);for(let o=0;o<t;o+=16){let s=Math.min(t,o+16);for(let c=e;c<r;c+=1)for(let e=o;e<s;e+=1)a[e*n+c]=i[c*t+e]}}return r},Er=e=>{if(e<2)return!1;if(e<4)return!0;if(!(e&1))return!1;for(let t=3;t*t<=e;t+=2)if(e%t===0)return!1;return!0},ei=e=>{let t=e;return t^=t>>>16,t^=t>>>8,t^=t>>>4,t^=t>>>2,((t^=t>>>1)&1)==1},ti=e=>{let t=Math.imul(e^0x9e3779b9,0x85ebca6b);return(t=Math.imul(t^t>>>13,0xc2b2ae35))>>>31==1},ni=e=>Math.floor((-1+Math.sqrt(1+8*e))/2),ri=(e,t)=>{let n=[],r=0;for(let i=0;i<e.length;i+=1){let a=e[i]??[];for(let e=0;e<a.length;e+=1){let o=a[e];if(o==null)continue;let s=e+(t[0]??0),c=i+(t[1]??0);(s!==0||c!==0)&&(n.push({dx:s,dy:c,weight:o}),r+=o)}}return{tuples:n,total:r}},ii=(e,t)=>e.map(({dx:e,dy:n,weight:r})=>{let i=e,a=n;for(let e=0;e<t;e+=1){let e=i;i=-a,a=e}return{dx:i,dy:a,weight:r}}),ai=(e,t)=>{let n=e<0?-e:e,r=t<0?-t:t;return n+r===0||n+r>2?0:n>=r?e>=0?0:2:t>=0?1:3},oi=(e,t)=>{let n=1;for(;n<e||n<t;)n*=2;let r=new Uint32Array(e*t),i=0;for(let a=0;a<n*n;a+=1){let o=0,s=0,c=a;for(let e=1;e<n;e*=2){let t=1&c>>1,n=1&(c^t);if(n===0){t===1&&(o=e-1-o,s=e-1-s);let n=o;o=s,s=n}o+=e*t,s+=e*n,c>>=2}o<e&&s<t&&(r[i++]=s*e+o)}return r},si=(e,t)=>{let n=new Uint32Array(e*t),r=0,i=0,a=t-1,o=0,s=e-1;for(;i<=a&&o<=s;){for(let t=o;t<=s;t+=1)n[r++]=i*e+t;i+=1;for(let t=i;t<=a;t+=1)n[r++]=t*e+s;if(--s,i<=a){for(let t=s;t>=o;--t)n[r++]=a*e+t;--a}if(o<=s){for(let t=a;t>=i;--t)n[r++]=t*e+o;o+=1}}return n},ci=(e,t)=>{let n=new Uint32Array(e*t),r=0;for(let i=0;i<e+t-1;i+=1){let a=Math.max(0,i-t+1),o=Math.min(e-1,i);if(i&1)for(let t=o;t>=a;--t)n[r++]=(i-t)*e+t;else for(let t=a;t<=o;t+=1)n[r++]=(i-t)*e+t}return n},li=(e,t)=>{let n=new Uint32Array(e*t);for(let e=0;e<n.length;e+=1)n[e]=e;let r=(e*73856093^t*19349663)>>>0;for(let e=n.length-1;e>0;--e){r=r*0x41c64e6d+12345>>>0;let t=r%(e+1),i=n[e]??0;n[e]=n[t]??0,n[t]=i}return n},ui={key:``,order:new Uint32Array},di=(e,t,n)=>{let r=`${e} ${t} ${n}`;return ui.key!==r&&(ui={key:r,order:e===ye.HILBERT?oi(t,n):e===ye.SPIRAL?si(t,n):e===ye.DIAGONAL?ci(t,n):li(t,n)}),ui.order},fi=(e,t)=>{let n=0,r=-1,i=-1;for(let a=0;a<e.length;a+=1){let o=e[a][t],s=1,c=a;for(let n=a+1;n<e.length;n+=1)e[n][t]===o&&(s+=1,c=n);if((s>r||s===r&&c>i)&&(n=o,r=s,i=c),s*2>e.length)break}return n};function pi(e){if(Array.isArray(e?.colors)&&e.colors.length)return e.colors;let t=Math.round(Number(e?.levels??2));if(!Number.isFinite(t)||t<2||t>8)return[];let n=Array.from({length:t},(e,n)=>Math.round(255*n/(t-1)));return n.flatMap(e=>n.flatMap(t=>n.map(n=>[e,t,n,255])))}function mi(e){let t=new Float32Array(e.length),n=[0,0,0,255];for(let r=0;r<e.length;r+=4){n[0]=e[r],n[1]=e[r+1],n[2]=e[r+2];let i=_(n);t[r]=i[0],t[r+1]=i[1],t[r+2]=i[2],t[r+3]=e[r+3]/255}return t}var hi=(e,t,n)=>{let r=t.kernel.every(e=>e.every((e,n)=>!e||n+t.offset[0]===0)),i={visibleWhen:()=>!1},o=new Map;return{history:{prevInput:!0,prevOutput:!0},name:e,func:(r,i=n)=>{let s=i.palette??n.palette,l=i.serpentine===void 0||i.serpentine,u=i.temporalMode||Cr.temporalMode,d=i.temporalBleed||0,f=Math.max(3,Math.round(i.voteWindow||Cr.voteWindow)),p=Number(i._frameIndex||0),m=i._prevInput??null,g=i._prevOutput??null,v=i.scanOrder||ye.HORIZONTAL,y=i.rowAlternation||lr.BOUSTROPHEDON,b=i.errorStrategy||Tt.CLAMPED,S=r.width,C=r.height,w=i._inputPixels?.length===S*C*4?i._inputPixels:null,T=H(r,!w),E=T.getContext(`2d`);if(!E)return r;let D=w?new Uint8ClampedArray(w):E.getImageData(0,0,S,C).data;if(!D)return r;let ee=fr.has(v),te=v===ye.VERTICAL,k=m,A=g;te&&(D=Tr(D,S,C),m&&m.length===S*C*4&&(k=Tr(m,S,C)),g&&g.length===S*C*4&&(A=Tr(g,S,C)));let j=te?C:S,M=te?S:C,ne=i.perceptual?pi(s.options):[],re=ne.length?function(e,t){let n=e.map(e=>_(e));return(r,i)=>{if(!t[i+3])return r;let a=1/0,o=0;for(let e=0;e<n.length;e++){let t=n[e],i=(r[0]-t[0])**2+(r[1]-t[1])**2+(r[2]-t[2])**2;i<a&&(a=i,o=e)}let s=e[o];return t[i]=s[0],t[i+1]=s[1],t[i+2]=s[2],n[o]}}(ne,D):null,ie=re?mi:O,ae=!!re||i._linearize,oe=u===xe.HOLD&&m?.length===D.length&&g?.length===D.length?w??(te?Tr(D,j,M):D.slice()):null,se=u===xe.BLEED&&d>0&&k!=null&&A!=null&&k.length===D.length&&A.length===D.length,le={[lr.BOUSTROPHEDON]:ln.BOUSTROPHEDON,[lr.REVERSE]:ln.REVERSE,[lr.BLOCK2]:ln.BLOCK2,[lr.BLOCK3]:ln.BLOCK3,[lr.BLOCK4]:ln.BLOCK4,[lr.BLOCK8]:ln.BLOCK8,[lr.TRIANGULAR]:ln.TRIANGULAR,[lr.GRAYCODE]:ln.GRAYCODE,[lr.BITREVERSE]:ln.BITREVERSE,[lr.PRIME]:ln.PRIME,[lr.RANDOM]:ln.RANDOM},ue=!1,P=``;if(re?P=`OKLab diffusion`:i._wasmAcceleration?x()||(P=`wasm not loaded yet`):P=`_wasmAcceleration off`,!P){let e=s?.options,n=null,r=null,i=0;if(e?.colors){let t=be(s),i=t?pn(t):null;i===null?P=`palette algo=${t??`none`}`:(n=i,r=e.colors)}if(n===null&&typeof e?.levels==`number`&&(n=cn.LEVELS,i=e.levels),n===null&&!P&&(P=`palette ${s?.name??`unknown`} unsupported`),n!==null){let e=se?k:null,o=se?A:null;if(ee){let a=di(v,j,M),{tuples:s,total:c}=ri(t.kernel,t.offset),l=b===Tt.DROP,u=b===Tt.CLAMPED,f=b===Tt.ROTATE,p=b===Tt.SYMMETRIC,m=mr.reduce((e,t)=>e+t.weight,0),h,g;f?(h=[0,1,2,3].map(e=>ii(s,e)),g=h.map(()=>c)):p?(h=[mr],g=[m]):(h=[s],g=[c]);let _=h.reduce((e,t)=>e+t.length,0),y=new Float32Array(_*3),x=new Uint32Array(h.length),S=new Uint32Array(h.length),C=0;for(let e=0;e<h.length;e+=1){x[e]=C,S[e]=h[e].length;for(let t of h[e])y[C*3]=t.dx,y[C*3+1]=t.dy,y[C*3+2]=t.weight,C+=1}let w=new Float32Array(g),T=l?sn.DROP:u?sn.CLAMPED:f?sn.ROTATE:p?sn.SYMMETRIC:sn.RENORMALIZE;fe(D,D,j,M,a,y,x,S,w,T,!!ae,e,o,se?d:0,n,i,r),ue=!0}else{let s=t.kernel[0].length,c=t.kernel.length,u=new Float64Array(s*c);for(let e=0;e<c;e+=1){let n=t.kernel[e];if(n)for(let t=0;t<s;t+=1){let r=n[t];typeof r==`number`&&(u[e*s+t]=r)}}let f=le[y]??ln.BOUSTROPHEDON;a(D,D,j,M,u,s,c,t.offset[0],t.offset[1],!!l,f,!!ae,e,o,se?d:0,n,i,r),ue=!0}}}h(e,ue,ue?`palette=${s?.name??`?`}${ee?` order=${v}`:``}`:P||`unknown`);let de=!ue&&ae?ie(D):null,F=ue?new Float32Array:new Float32Array(ae?de:D);if(!ue&&u===xe.BLEED&&d>0&&k&&A&&k.length===D.length&&A.length===D.length){if(ae){let e=ie(k),t=ie(A);for(let n=0;n<F.length;n+=4)F[n]=gr(F,n)+(gr(e,n)-gr(t,n))*d,F[n+1]=gr(F,n+1)+(gr(e,n+1)-gr(t,n+1))*d,F[n+2]=gr(F,n+2)+(gr(e,n+2)-gr(t,n+2))*d}else for(let e=0;e<F.length;e+=4)F[e]=gr(F,e)+(Ee(k,e)-Ee(A,e))*d,F[e+1]=gr(F,e+1)+(Ee(k,e+1)-Ee(A,e+1))*d,F[e+2]=gr(F,e+2)+(Ee(k,e+2)-Ee(A,e+2))*d}let pe=t.kernel[0].length,me=t.kernel.length,I=t.offset[0],L=t.offset[1],R=[0,0,0,0];if(!ue){if(ee){let e=di(v,j,M),n=new Uint8Array(j*M),{tuples:r,total:i}=ri(t.kernel,t.offset),a=b===Tt.DROP,o=b===Tt.CLAMPED,l=b===Tt.ROTATE,u=b===Tt.SYMMETRIC,d=mr.reduce((e,t)=>e+t.weight,0),f=l?[0,1,2,3].map(e=>ii(r,e)):[],p=u?mr:r,m=u?d:i;for(let t=0;t<e.length;t+=1){let u=e[t]??0;n[u]=1;let d=u%j,h=u/j|0,g=u*4,_,v,y,b,x;if(ae){R[0]=gr(F,g),R[1]=gr(F,g+1),R[2]=gr(F,g+2),R[3]=gr(F,g+3);let e=re?re(R,g):c(s,R,s.options);_=St(R[0]-(e[0]??0)),v=St(R[1]-(e[1]??0)),y=St(R[2]-(e[2]??0)),de[g]=e[0]??0,de[g+1]=e[1]??0,de[g+2]=e[2]??0}else{let e=gr(F,g),t=gr(F,g+1),n=gr(F,g+2);R[0]=e,R[1]=t,R[2]=n,R[3]=gr(F,g+3);let r=(s.getColor??N.getColor)(R,s.options);gn(D,g,r[0]??0,r[1]??0,r[2]??0,Ee(D,g+3)),_=St(e-(r[0]??0)),v=St(t-(r[1]??0)),y=St(n-(r[2]??0))}if(l&&t+1<e.length){let n=e[t+1]??u,a=n%j,o=n/j|0;b=f[ai(a-d,o-h)]??r,x=i}else b=p,x=m;let S=b.length,C=1;if(!a){let e=0;for(let t=0;t<S;t+=1){let r=_r(b,t),i=d+r.dx,a=h+r.dy;i<0||i>=j||a<0||a>=M||n[a*j+i]||(e=St(e+St(r.weight)))}if(e===0)continue;C=St(St(x)/e),o&&C>pr&&(C=pr)}for(let e=0;e<S;e+=1){let t=_r(b,e),r=d+t.dx,i=h+t.dy;if(r<0||r>=j||i<0||i>=M)continue;let a=i*j+r;if(n[a])continue;let o=a*4,s=St(St(t.weight)*C);F[o]=gr(F,o)+St(_*s),F[o+1]=gr(F,o+1)+St(v*s),F[o+2]=gr(F,o+2)+St(y*s)}}}else for(let e=0;e<M;e+=1){let n;n=l?y===lr.RANDOM?ti(e):y===lr.BITREVERSE?ei(e):y===lr.GRAYCODE?((e^e>>1)&1)==1:y===lr.PRIME?Er(e):y===lr.TRIANGULAR?(ni(e)&1)==1:y===lr.BLOCK2?(e>>1&1)==1:y===lr.BLOCK3?(e/3&1)==1:y===lr.BLOCK4?(e>>2&1)==1:y===lr.BLOCK8?(e>>3&1)==1:y===lr.REVERSE?!(e&1):(e&1)==1:!1;let r=n?j-1:0,i=n?-1:j,a=n?-1:1;for(let o=r;o!==i;o+=a){let r=(o+j*e)*4;if(ae){R[0]=gr(F,r),R[1]=gr(F,r+1),R[2]=gr(F,r+2),R[3]=gr(F,r+3);let i=re?re(R,r):c(s,R,s.options),a=St(R[0]-(i[0]??0)),l=St(R[1]-(i[1]??0)),u=St(R[2]-(i[2]??0));de[r]=i[0]??0,de[r+1]=i[1]??0,de[r+2]=i[2]??0;for(let r=0;r<me;r+=1)for(let i=0;i<pe;i+=1){let s=t.kernel[r]?.[i];if(s==null)continue;let c=i+I,d=o+(n?-c:c),f=e+r+L;if(d<0||d>=j||f<0||f>=M)continue;let p=(d+j*f)*4,m=St(s);F[p]=gr(F,p)+St(a*m),F[p+1]=gr(F,p+1)+St(l*m),F[p+2]=gr(F,p+2)+St(u*m)}}else{let i=gr(F,r),a=gr(F,r+1),c=gr(F,r+2);R[0]=i,R[1]=a,R[2]=c,R[3]=gr(F,r+3);let l=(s.getColor??N.getColor)(R,s.options);gn(D,r,l[0]??0,l[1]??0,l[2]??0,Ee(D,r+3));let u=St(i-(l[0]??0)),d=St(a-(l[1]??0)),f=St(c-(l[2]??0));for(let r=0;r<me;r+=1)for(let i=0;i<pe;i+=1){let a=t.kernel[r]?.[i];if(a==null)continue;let s=i+I,c=o+(n?-s:s),l=e+r+L;if(c<0||c>=j||l<0||l>=M)continue;let p=(c+j*l)*4,m=St(a);F[p]=gr(F,p)+St(u*m),F[p+1]=gr(F,p+1)+St(d*m),F[p+2]=gr(F,p+2)+St(f*m)}}}}}!ue&&ae&&!re&&Sn(de,D);let z=te?Tr(D,j,M):D;if(oe&&m&&g){let e=(e,t,n)=>e<<16|t<<8|n,t=new Set((ne.length?ne:pi(s.options)).map(([t,n,r])=>e(t,n,r))),n=Number(s.options?.levels),r=Number.isInteger(n)&&n>=2?new Set(Array.from({length:Math.min(n,256)},(e,t)=>Math.round(255*t/(n-1)))):null,i=(p+23)%24;for(let n=0;n<oe.length;n+=4){if((n>>>2)%24===i||!oe[n+3]||oe[n+3]!==m[n+3]||oe[n+3]!==g[n+3]||Math.max(Math.abs(oe[n]-m[n]),Math.abs(oe[n+1]-m[n+1]),Math.abs(oe[n+2]-m[n+2]))>3)continue;let a=g[n],o=g[n+1],s=g[n+2];(t.size?t.has(e(a,o,s)):r?.has(a)&&r.has(o)&&r.has(s))&&(z[n]=a,z[n+1]=o,z[n+2]=s)}}if(u===xe.VOTE){let e=Number(i._chainIndex||0),t=o.get(e);(!t||t.width!==S||t.height!==C||t.depth!==f||p===0&&t.lastFrameIndex>0)&&(t={frames:[],head:0,width:S,height:C,depth:f,lastFrameIndex:-1},o.set(e,t)),t.lastFrameIndex=p,t.frames[t.head%f]=new Uint8ClampedArray(z),t.head+=1;let n=Math.min(t.head,f),r=[];for(let e=0;e<n;e+=1){let i=t.frames[(t.head-n+e)%f];i&&r.push(wr(i))}let a=new Uint8ClampedArray(z.length),s=wr(a);for(let e=0;e<s.length;e+=1)s[e]=fi(r,e);return E.putImageData(new ImageData(a,S,C),0,0),T}return E.putImageData(new ImageData(z,S,C),0,0),T},optionTypes:r?{...Sr,serpentine:{...Sr.serpentine,...i},rowAlternation:{...Sr.rowAlternation,...i}}:Sr,options:Cr,defaults:n,temporal:!0,noGL:`error diffusion is sequential (each pixel's output feeds errors forward); GL is gather-only. Use Ordered for parallel dithering.`}},gi=hi(`Floyd-Steinberg`,{offset:[-1,0],kernel:[[null,null,7/16],[3/16,5/16,1/16]]},Cr),_i=hi(`False Floyd-Steinberg`,{offset:[0,0],kernel:w([[null,3],[3,2]],1/8)},Cr),vi=hi(`Sierra`,{offset:[-2,0],kernel:w([[null,null,null,5,3],[2,4,5,4,2],[null,2,3,2,null]],1/32)},Cr),yi=hi(`Sierra 2-row`,{offset:[-2,0],kernel:w([[null,null,null,4,3],[1,2,3,2,1]],1/16)},Cr),bi=hi(`Sierra lite`,{offset:[-1,0],kernel:w([[null,null,2],[1,1,null]],.25)},Cr),xi=hi(`Atkinson`,{offset:[-1,0],kernel:w([[null,null,1,1],[1,1,1,null],[null,1,null,null]],1/8)},Cr),Si=hi(`Jarvis`,{offset:[-2,0],kernel:w([[null,null,null,7,5],[3,5,7,5,3],[1,3,5,3,1]],1/48)},Cr),Ci=hi(`Stucki`,{offset:[-2,0],kernel:w([[null,null,null,8,4],[2,4,8,4,2],[1,2,4,2,1]],1/42)},Cr),wi=hi(`Burkes`,{offset:[-2,0],kernel:w([[null,null,null,8,4],[2,4,8,4,2]],1/32)},Cr),Ti=hi(`Stripe (Horizontal)`,{offset:[0,0],kernel:w([[null],[1],[null],[1]],.25)},Cr),Ei=hi(`Stripe (Vertical)`,{offset:[0,0],kernel:w([[null,1,null,1]],.25)},Cr),ea=16,ta={KNOLL:0,EMA_SWEEP:1,EMA_EXACT:2,EMA_CONSTANT:3},na={SRGB:0,LINEAR:1,LIQ:2},ra=.57/.45455,ia=[.309,.609,.082],aa=[`u_source`,`u_threshold`,`u_res`,`u_mapSize`,`u_algo`,`u_n`,`u_strength`,`u_minT`,`u_maxT`,`u_constantT`,`u_colorspace`,`u_lumaWeighted`,`u_sweepTests`,`u_paletteCount`,`u_palWork[0]`,`u_palOut[0]`],oa=new Map,sa=(e,t)=>{let n=oa.get(t);if(n)return n;let r=o(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_threshold;      // R32F, already normalized to (raw+0.5)/levels
uniform vec2  u_res;
uniform ivec2 u_mapSize;
uniform int   u_algo;               // 0 KNOLL, 1 EMA_SWEEP, 2 EMA_EXACT, 3 EMA_CONSTANT
uniform int   u_n;                  // candidate iterations
uniform float u_strength;           // Knoll error-compensation scale
uniform float u_minT;
uniform float u_maxT;
uniform float u_constantT;
uniform int   u_colorspace;         // 0 SRGB, 1 LINEAR, 2 LIQ
uniform int   u_lumaWeighted;       // EMA_SWEEP only — Yliluoma-2's original distance
uniform int   u_sweepTests;
uniform int   u_paletteCount;
uniform vec3  u_palWork[${t}];  // working space, luma-ascending
uniform vec3  u_palOut[${t}];   // sRGB 0..255, same permutation

const vec3 LW = vec3(${ia[0]}, ${ia[1]}, ${ia[2]});

float srgbToLinearC(float c) {
  return c > 0.04045 ? pow((c + 0.055) / 1.055, 2.4) : c / 12.92;
}

// The candidate search, the luma ordering, and the distance metric all run in
// this space — matching the reference, which derives luma from the already
// transformed palette.
vec3 toWorking(vec3 c) {
  if (u_colorspace == 1) {
    return vec3(srgbToLinearC(c.r), srgbToLinearC(c.g), srgbToLinearC(c.b));
  }
  if (u_colorspace == 2) {
    return pow(max(c, vec3(0.0)), vec3(${ra})) * vec3(0.5, 1.0, 0.45);
  }
  return c;
}

// Yliluoma-2's luma-weighted color difference. The article's point is that you
// don't need this — it's here so EMA-Sweep can reproduce the original exactly.
float lumaDist2(vec3 p, vec3 m) {
  vec3 d = p - m;
  float ld = dot(p, LW) - dot(m, LW);
  return dot(d * d, LW) * 0.75 + ld * ld;
}

int findClosest(vec3 c) {
  int best = 0;
  float bestD = 1e30;
  for (int k = 0; k < ${t}; k++) {
    if (k >= u_paletteCount) break;
    vec3 dv = c - u_palWork[k];
    float d = dot(dv, dv);
    if (d < bestD) { bestD = d; best = k; }
  }
  return best;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  // JS-y space so threshold indexing matches the CPU reference.
  float y = u_res.y - 1.0 - floor(px.y);

  vec4 src = texture(u_source, vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y));
  vec3 p = toWorking(src.rgb);

  int tix = int(mod(x, float(u_mapSize.x)));
  int tiy = int(mod(y, float(u_mapSize.y)));
  float threshold = texelFetch(u_threshold, ivec2(tix, tiy), 0).r;

  float weights[${t}];
  for (int i = 0; i < ${t}; i++) weights[i] = 0.0;

  if (u_algo == 0) {
    // Knoll: repeatedly snap to the closest color, then push the goal back by
    // the error just made so the next pick compensates for it.
    vec3 err = vec3(0.0);
    float wsum = 0.0;
    for (int i = 0; i < 64; i++) {
      if (i >= u_n) break;
      int idx = findClosest(p + err * u_strength);
      weights[idx] += 1.0;
      wsum += 1.0;
      err += p - u_palWork[idx];
    }
    for (int k = 0; k < ${t}; k++) {
      if (k >= u_paletteCount) break;
      weights[k] /= wsum;
    }
  } else {
    // EMA family: keep a running mean of the candidates chosen so far, seeded
    // with the closest palette color at weight 1.
    int seed = findClosest(p);
    vec3 mean = u_palWork[seed];
    weights[seed] = 1.0;

    // Nudge the open ends off 0/1: t=0 never moves the mean, t=1 discards it.
    float minT = u_minT;
    float maxT = u_maxT;
    if (u_algo == 1) {
      if (minT == 0.0) minT += 0.05;
    } else if (u_algo == 2) {
      if (minT == 0.0) minT += 0.025;
      if (maxT == 1.0) maxT -= 0.025;
    }
    float sweepStep = (maxT - minT) / float(u_sweepTests);

    for (int i = 0; i < 64; i++) {
      if (i >= u_n) break;
      int bestK = 0;
      float bestT = 0.0;
      float bestDist = 1e30;

      // Of all palette colors, pick the one whose segment from the current
      // mean passes closest to the input color.
      for (int k = 0; k < ${t}; k++) {
        if (k >= u_paletteCount) break;
        vec3 ck = u_palWork[k];

        if (u_algo == 1) {
          for (int s = 0; s < ${ea}; s++) {
            if (s >= u_sweepTests) break;
            float t = minT + float(s) * sweepStep;
            vec3 r = mix(mean, ck, t);
            float d = (u_lumaWeighted == 1) ? lumaDist2(p, r) : dot(p - r, p - r);
            if (d < bestDist) { bestDist = d; bestT = t; bestK = k; }
          }
        } else {
          float t;
          if (u_algo == 3) {
            t = u_constantT;
          } else {
            // Closest point on segment [mean, ck] to p, solved directly.
            vec3 delta = ck - mean;
            float delta2 = dot(delta, delta);
            t = 0.0;
            if (delta2 >= 1e-9) t = dot(p - mean, delta) / delta2;
            t = clamp(t, minT, maxT);
          }
          vec3 r = mix(mean, ck, t);
          vec3 dv = p - r;
          float d = dot(dv, dv);
          if (d < bestDist) { bestDist = d; bestT = t; bestK = k; }
        }
      }

      weights[bestK] += bestT;
      mean = mix(mean, u_palWork[bestK], bestT);
    }

    float sum = 0.0;
    for (int k = 0; k < ${t}; k++) {
      if (k >= u_paletteCount) break;
      sum += weights[k];
    }
    float norm = max(1e-6, sum);
    for (int k = 0; k < ${t}; k++) {
      if (k >= u_paletteCount) break;
      weights[k] /= norm;
    }
  }

  // Unused candidates have weight 0 and are skipped for free.
  float cumulative = 0.0;
  int idx = u_paletteCount - 1;
  for (int k = 0; k < ${t}; k++) {
    if (k >= u_paletteCount) break;
    idx = k;
    cumulative += weights[k];
    if (cumulative > threshold) break;
  }

  fragColor = vec4(u_palOut[idx] / 255.0, src.a);
}
`,aa);return oa.set(t,r),r},ca=e=>e>.04045?((e+.055)/1.055)**2.4:e/12.92,la=(e,t,n=64)=>{let r=e.slice(0,n).map(e=>{let n=((e,t)=>t===na.LINEAR?[ca(e[0]),ca(e[1]),ca(e[2])]:t===na.LIQ?[Math.max(e[0],0)**+ra*.5,Math.max(e[1],0)**+ra,Math.max(e[2],0)**+ra*.45]:[e[0],e[1],e[2]])([e[0]/255,e[1]/255,e[2]/255],t);return{work:n,out:e,luma:n[0]*ia[0]+n[1]*ia[1]+n[2]*ia[2]}});return r.sort((e,t)=>e.luma-t.luma),r},ua=new Map,da=(e,t,n,r)=>{let i=ua.get(r);if(i&&i.mapRef===t)return{tex:i.tex,w:i.w,h:i.h};let a=t.length,o=t[0]?.length??0;if(o===0||a===0)return null;let s=i?.tex??e.createTexture();if(!s)return null;e.bindTexture(e.TEXTURE_2D,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1);let c=new Float32Array(o*a);for(let e=0;e<a;e++)for(let r=0;r<o;r++)c[e*o+r]=((t[e][r]??0)+.5)/n;return e.texImage2D(e.TEXTURE_2D,0,e.R32F,o,a,0,e.RED,e.FLOAT,c),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),ua.set(r,{tex:s,w:o,h:a,mapRef:t}),{tex:s,w:o,h:a}},fa=(e,t,n,r)=>{let i=L();if(!i)return null;let{gl:a,canvas:o}=i,s=r.maxPal??64,c=sa(a,s),l=I(a),u=da(a,r.thresholdMap,r.thresholdLevels,r.thresholdMapKey);if(!u)return null;let d=la(r.paletteRgb,r.colorspace,s),f=d.length;if(f===0)return null;let p=new Float32Array(s*3),m=new Float32Array(s*3);for(let e=0;e<f;e++)p[e*3]=d[e].work[0],p[e*3+1]=d[e].work[1],p[e*3+2]=d[e].work[2],m[e*3]=d[e].out[0],m[e*3+1]=d[e].out[1],m[e*3+2]=d[e].out[2];q(o,t,n);let h=K(a,`nCandidate:source`,t,n);return G(a,h,e),y(a,null,t,n,c,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,h.tex),a.uniform1i(c.uniforms.u_source,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,u.tex),a.uniform1i(c.uniforms.u_threshold,1),a.uniform2f(c.uniforms.u_res,t,n),a.uniform2i(c.uniforms.u_mapSize,u.w,u.h),a.uniform1i(c.uniforms.u_algo,r.algo),a.uniform1i(c.uniforms.u_n,Math.min(64,Math.max(1,r.candidates))),a.uniform1f(c.uniforms.u_strength,r.strength),a.uniform1f(c.uniforms.u_minT,r.minT),a.uniform1f(c.uniforms.u_maxT,r.maxT),a.uniform1f(c.uniforms.u_constantT,r.constantT),a.uniform1i(c.uniforms.u_colorspace,r.colorspace),a.uniform1i(c.uniforms.u_lumaWeighted,+!!r.lumaWeighted),a.uniform1i(c.uniforms.u_sweepTests,Math.min(ea,Math.max(1,r.sweepTests))),a.uniform1i(c.uniforms.u_paletteCount,f);let e=c.uniforms[`u_palWork[0]`];e&&a.uniform3fv(e,p);let i=c.uniforms[`u_palOut[0]`];i&&a.uniform3fv(i,m)},l),V(o,t,n)};hr(()=>{ua.clear()});var pa={KNOLL:`KNOLL`,EMA_SWEEP:`EMA_SWEEP`,EMA_EXACT:`EMA_EXACT`,EMA_CONSTANT:`EMA_CONSTANT`},ma={SRGB:`SRGB`,LINEAR:`LINEAR`,LIQ:`LIQ`},ha=`NC_BAYER_2X2`,ga=`NC_BAYER_4X4`,_a=`NC_BAYER_8X8`,va={[ha]:{raw:[[0,2],[3,1]],levels:4},[ga]:{raw:[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],levels:16},[_a]:{raw:[[0,48,12,60,3,51,15,63],[32,16,44,28,35,19,47,31],[8,56,4,52,11,59,7,55],[40,24,36,20,43,27,39,23],[2,50,14,62,1,49,13,61],[34,18,46,30,33,17,45,29],[10,58,6,54,9,57,5,53],[42,26,38,22,41,25,37,21]],levels:64}},ya={algo:{type:l,options:[{name:`EMA-Exact (Yliluoma-2, solved)`,value:pa.EMA_EXACT,desc:`Works out the best mix of colors directly.`},{name:`EMA-Sweep (Yliluoma-2, original)`,value:pa.EMA_SWEEP,desc:`Tries fixed mixes, as the 2011 original did. Slower.`},{name:`EMA-Constant (t = 0.3)`,value:pa.EMA_CONSTANT,desc:`Uses one fixed mix that you can set.`},{name:`Knoll (Photoshop)`,value:pa.KNOLL,desc:`Corrects each pick's error with the next one.`}],default:pa.EMA_EXACT,desc:`Candidate selection. EMA variants track a running mean of chosen colors; Knoll instead compensates each pick's error. Exact solves the mixing factor directly, Sweep tests fixed fractions like the 2011 original, Constant just fixes it at 0.3.`},candidates:{type:P,range:[2,64],step:1,default:32,desc:`How many candidates to collect per pixel (N). Low values look noticeably noisier; roughly 2x the palette size is the sweet spot.`},strength:{type:P,range:[0,1],step:.05,default:.8,desc:`How hard each pick's error pushes the next one. Lower means lighter dithering.`,visibleWhen:e=>e.algo===pa.KNOLL},minT:{type:P,range:[0,.9],step:.05,default:.2,desc:`Floor on the mixing factor. At 0 the running mean can stall and never move; 0.2 is the article's compromise.`,visibleWhen:e=>e.algo===pa.EMA_EXACT||e.algo===pa.EMA_SWEEP},constantT:{type:P,range:[.05,.95],step:.05,default:.3,desc:`The fixed mixing factor. Higher values dither more strongly.`,visibleWhen:e=>e.algo===pa.EMA_CONSTANT},sweepTests:{type:P,range:[2,16],step:1,default:8,desc:`How many mixing fractions to test per candidate. More is slower and barely different from solving it exactly.`,visibleWhen:e=>e.algo===pa.EMA_SWEEP},lumaWeighted:{type:X,default:!1,desc:`Use Yliluoma-2's original luma-weighted color difference instead of plain Euclidean. Mostly redundant with the LIQ color space.`,visibleWhen:e=>e.algo===pa.EMA_SWEEP},colorspace:{type:l,options:[{name:`sRGB`,value:ma.SRGB},{name:`Linear`,value:ma.LINEAR,desc:`Mixes colors as light does, so the average looks closest to the original.`},{name:`Luma-weighted (libimagequant)`,value:ma.LIQ,desc:`Gives brightness more weight than color.`}],default:ma.SRGB,desc:`Space the candidate search runs in. Linear reconstructs the original best when squinting; luma-weighted desaturates first, which greens-up the match without a perceptual distance formula.`},thresholdMap:{type:l,options:[{name:`Bayer 2×2`,value:ha},{name:`Bayer 4×4`,value:ga},{name:`Bayer 8×8`,value:_a}],default:ga,desc:`Threshold matrix used to pick which candidate a pixel lands on`},palette:{type:Y,default:A,desc:`The colors to dither with`}},ba={algo:ya.algo.default,candidates:ya.candidates.default,strength:ya.strength.default,minT:ya.minT.default,constantT:ya.constantT.default,sweepTests:ya.sweepTests.default,lumaWeighted:ya.lumaWeighted.default,colorspace:ya.colorspace.default,thresholdMap:ya.thresholdMap.default,palette:{...ya.palette.default,options:{colors:p.PICO8}}},xa={[pa.KNOLL]:ta.KNOLL,[pa.EMA_SWEEP]:ta.EMA_SWEEP,[pa.EMA_EXACT]:ta.EMA_EXACT,[pa.EMA_CONSTANT]:ta.EMA_CONSTANT},Sa={[ma.SRGB]:na.SRGB,[ma.LINEAR]:na.LINEAR,[ma.LIQ]:na.LIQ},Ca=e=>{let t=e?.options?.colors;if(t&&t.length>0)return Ce(t,64);let n=e?.options?.levels??2,r=Math.max(2,Math.floor(n));for(;r>2&&r**3>64;)r--;let i=255/(r-1),a=[];for(let e=0;e<r;e++)for(let t=0;t<r;t++)for(let n=0;n<r;n++)a.push([Math.round(e*i),Math.round(t*i),Math.round(n*i),255]);return a},wa=U({name:`N-Candidate`,func:(e,t=ba)=>{let n=String(t.algo??ba.algo),r=(e=>e in va?e:ga)(String(t.thresholdMap??ba.thresholdMap)),i=va[r],a=String(t.colorspace??ba.colorspace),o=(t.palette??ba.palette)?.options?.colors?.length??0,s=Ca(t.palette??ba.palette),c=o>s.length?`K=${s.length}<-${o} (median-cut to shader cap)`:`K=${s.length}`,l=a===ma.SRGB&&t._linearize?ma.LINEAR:a,u=fa(e,e.width,e.height,{thresholdMap:i.raw,thresholdLevels:i.levels,thresholdMapKey:r,algo:xa[n]??ta.EMA_EXACT,candidates:typeof t.candidates==`number`?t.candidates:ba.candidates,strength:typeof t.strength==`number`?t.strength:ba.strength,minT:typeof t.minT==`number`?t.minT:ba.minT,maxT:1,constantT:typeof t.constantT==`number`?t.constantT:ba.constantT,colorspace:Sa[l]??na.SRGB,lumaWeighted:!!t.lumaWeighted,sweepTests:typeof t.sweepTests==`number`?t.sweepTests:ba.sweepTests,paletteRgb:s});return u?(J(`N-Candidate`,`WebGL2`,`${n} ${l} N=${t.candidates??ba.candidates} ${c} ${r}`),u):e},options:ba,optionTypes:ya,defaults:ba,requiresGL:!0}),Ta=64,Ea=4096,eo=(e,t,n)=>(e>Ta/2&&(e-=Ta),t>Ta/2&&(t-=Ta),e<-32&&(e+=Ta),t<-32&&(t+=Ta),Math.exp(-(e*e+t*t)/(2*n*n))),to=(()=>{let e=new Uint8Array(Ea),t=new Float64Array(Ea),n=new Uint16Array(Ea),r=42,i=()=>(r=r*0x41c64e6d+12345&0x7fffffff)/0x7fffffff,a=Math.floor(Ea*.1),o=[];for(let e=0;e<Ea;e++)o.push(e);for(let e=o.length-1;e>0;e--){let t=Math.floor(i()*(e+1)),n=o[e];o[e]=o[t],o[t]=n}for(let t=0;t<a;t++)e[o[t]]=1;let s=()=>{t.fill(0);for(let n=0;n<Ea;n++){if(!e[n])continue;let r=n%Ta,i=n/Ta|0;for(let e=-6;e<=6;e++)for(let n=-6;n<=6;n++){let a=((r+n)%Ta+Ta)%Ta,o=((i+e)%Ta+Ta)%Ta;t[o*Ta+a]+=eo(n,e,1.5)}}},c=(e,n)=>{let r=e%Ta,i=e/Ta|0;for(let e=-6;e<=6;e++)for(let a=-6;a<=6;a++){let o=((r+a)%Ta+Ta)%Ta,s=((i+e)%Ta+Ta)%Ta;t[s*Ta+o]+=n*eo(a,e,1.5)}};s();let l=a,u=[];for(;l>0;){let n=-1/0,r=0;for(let i=0;i<Ea;i++)e[i]&&t[i]>n&&(n=t[i],r=i);e[r]=0,c(r,-1),u.push(r),l--}for(let e=u.length-1;e>=0;e--)n[u[e]]=u.length-1-e;for(let t of u)e[t]=1;s();let d=a;for(;d<Ea;){let r=1/0,i=0;for(let n=0;n<Ea;n++)!e[n]&&t[n]<r&&(r=t[n],i=n);e[i]=1,c(i,1),n[i]=d++}let f=[];for(let e=0;e<Ta;e++){let t=[];for(let r=0;r<Ta;r++)t.push(n[e*Ta+r]/Ea);f.push(t)}return f})(),no=`#version 300 es
precision highp float;
precision highp int;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_threshold;
uniform vec2  u_res;
uniform ivec2 u_mapBaseSize;        // unscaled threshold-map dimensions
uniform ivec2 u_mapScale;           // thresholdMapScaleX, thresholdMapScaleY
uniform ivec2 u_tempOffset;         // temporalOffsetX, temporalOffsetY
uniform int   u_paletteLevels;      // levels of each channel, without a list of colors
uniform int   u_invertThreshold;    // 1 = 1.0 - threshold before bias
uniform int   u_linearize;          // 0 = sRGB, 1 = linear
uniform int   u_byColor;            // 1 = a list of colors
${t}
vec3 toScreen(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}
vec3 jsRound(vec3 v) { return floor(v + 0.5); }

/** Where colors are mixed. */
vec3 mixing(vec3 c) { return u_linearize == 1 ? toLight(c) : c; }

vec3 byColor(vec3 color, float threshold) {
  int first = nearestColor(color);
  vec3 here = mixing(color), a = mixing(u_colors[first]);
  int second = first;
  float least = dot(here - a, here - a), share = 0.0;
  for (int i = 0; i < 256; i++) {
    if (i >= u_count) break;
    vec3 line = mixing(u_colors[i]) - a;
    float size = dot(line, line);
    if (size < 1e-6) continue;
    float t = clamp(dot(here - a, line) / size, 0.0, 1.0);
    vec3 miss = here - a - line * t;
    // Colors far apart make a rough pattern, so they need to fit better.
    float cost = dot(miss, miss) + size * 0.02 * t * (1.0 - t);
    if (cost < least) { least = cost; second = i; share = t; }
  }
  if (second == first) return u_colors[first];
  // The same way round for both orders of the pair, or the pattern breaks halfway between them.
  vec3 luma = vec3(0.2126, 0.7152, 0.0722);
  bool rises = dot(u_colors[second], luma) >= dot(u_colors[first], luma);
  float light = rises ? share : 1.0 - share;
  bool lighter = light > mix(0.999, 0.001, threshold);
  return u_colors[lighter == rises ? second : first];
}

vec3 byLevel(vec3 color, float threshold) {
  if (u_paletteLevels <= 1) return vec3(0.0);
  float count = float(u_paletteLevels - 1);
  float bias = (threshold - 0.5) / count;
  if (u_linearize == 1) {
    vec3 stepped = jsRound((toLight(color) + bias) * count) / count;
    // Rounded as the CPU did it, so that borders fall on the same pixels.
    stepped = clamp(floor(stepped * 1e6 + 0.5) / 1e6, 0.0, 1.0);
    vec3 shown = clamp(toScreen(stepped), 0.0, 1.0);
    if (u_paletteLevels >= 256) return shown;
    return jsRound(jsRound(shown * count) / count * 255.0) / 255.0;
  }
  return clamp(jsRound(jsRound((color + bias) * count) / count * 255.0) / 255.0, 0.0, 1.0);
}

void main() {
  vec2 px = floor(v_uv * u_res);
  // Counted from the top, like the maps.
  px.y = u_res.y - 1.0 - px.y;
  vec4 source = texture(u_source, v_uv);

  ivec2 cell = ivec2(mod(px + vec2(u_tempOffset), vec2(u_mapBaseSize * u_mapScale))) / u_mapScale;
  float threshold = texelFetch(u_threshold, cell, 0).r;
  if (u_invertThreshold == 1) threshold = 1.0 - threshold;

  vec3 color = u_byColor == 1 ? byColor(source.rgb, threshold) : byLevel(source.rgb, threshold);
  fragColor = vec4(color, source.a);
}
`,ro=null,io=[`u_source`,`u_threshold`,`u_res`,`u_mapBaseSize`,`u_mapScale`,`u_tempOffset`,`u_paletteLevels`,`u_invertThreshold`,`u_linearize`,`u_byColor`,...F],ao=new Map,oo=(e,t,n)=>{let r=ao.get(n);if(r&&r.mapRef===t)return{tex:r.tex,w:r.w,h:r.h};let i=t.length,a=t[0]?.length??0;if(a===0||i===0)return null;let o=r?.tex??e.createTexture();if(!o)return null;e.bindTexture(e.TEXTURE_2D,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1);let s=new Float32Array(a*i);for(let e=0;e<i;e++)for(let n=0;n<a;n++)s[e*a+n]=t[e][n]??0;return e.texImage2D(e.TEXTURE_2D,0,e.R32F,a,i,0,e.RED,e.FLOAT,s),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),ao.set(n,{tex:o,w:a,h:i,mapRef:t}),{tex:o,w:a,h:i}},so=(e,t,n,r)=>{let i=L();if(!i)return null;let{gl:a,canvas:s}=i,c=(e=>ro||={prog:o(e,no,io)})(a),l=I(a),u=oo(a,r.thresholdMap,r.thresholdMapKey);if(!u)return null;let{colors:d,algorithm:f}=r,p=d&&f&&S(d,f);q(s,t,n);let m=K(a,`ordered:source`,t,n);return G(a,m,e),y(a,null,t,n,c.prog,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,m.tex),a.uniform1i(c.prog.uniforms.u_source,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,u.tex),a.uniform1i(c.prog.uniforms.u_threshold,1),a.uniform2f(c.prog.uniforms.u_res,t,n),a.uniform2i(c.prog.uniforms.u_mapBaseSize,u.w,u.h),a.uniform2i(c.prog.uniforms.u_mapScale,r.mapScaleX,r.mapScaleY),a.uniform2i(c.prog.uniforms.u_tempOffset,r.tempOffsetX,r.tempOffsetY),a.uniform1i(c.prog.uniforms.u_paletteLevels,r.paletteLevels),a.uniform1i(c.prog.uniforms.u_invertThreshold,+!!r.invertThreshold),a.uniform1i(c.prog.uniforms.u_linearize,+!!r.linearize),a.uniform1i(c.prog.uniforms.u_byColor,+!!p),p&&pe(a,c.prog.uniforms,d,f)},l),V(s,t,n)};hr(()=>{ao.clear()});var co=`BAYER_2X2`,lo=`BAYER_3X3`,uo=`BAYER_4X4`,fo=`BAYER_8X8`,po=`BAYER_16X16`,mo=`SQUARE_5X5`,ho=`CORNER_4X4`,go=`BLOCK_VERTICAL_4X4`,_o=`BLOCK_HORIZONTAL_4X4`,vo=`HATCH_2X2`,yo=`HATCH_3X3`,bo=`HATCH_4X4`,xo=`ALTERNATE_3X3`,So=`DISPERSED_DOT_3X3`,Co=`PATTERN_5X5`,wo=`BLUE_NOISE_16X16`,To=`BLUE_NOISE_64X64`,Eo=`WHITE_NOISE_64X64`,es=`BAYER_2X2_T`,ts=`BAYER_4X4_T`,ns=`BAYER_8X8_T`,rs=`BAYER_16X16_T`,is={SHADOW:`SHADOW`,CLASSIC:`CLASSIC`},as=e=>e.map((t,n)=>e.map(e=>e[n]??0)),os=e=>{let t=e>>>0;return t^=t>>>16,t=Math.imul(t,0x7feb352d),t^=t>>>15,t=Math.imul(t,0x846ca68b),(t^=t>>>16)>>>0},ss=(e,t)=>{let n=Array.from({length:e*e},(e,n)=>({i:n,v:os(n+t)})).sort((e,t)=>e.v-t.v||e.i-t.i),r=Array(e*e);for(let e=0;e<n.length;e++)r[n[e].i]=e/n.length;let i=[];for(let t=0;t<e;t++)i.push(r.slice(t*e,(t+1)*e));return i},cs={[co]:{width:2,thresholdMap:w([[0,2],[3,1]],.25)},[lo]:{width:3,thresholdMap:w([[0,7,3],[6,5,2],[4,1,8]],1/9)},[uo]:{width:4,thresholdMap:w([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],1/16)},[fo]:{width:8,thresholdMap:w([[0,48,12,60,3,51,15,63],[32,16,44,28,35,19,47,31],[8,56,4,52,11,59,7,55],[40,24,36,20,43,27,39,23],[2,50,14,62,1,49,13,61],[34,18,46,30,33,17,45,29],[10,58,6,54,9,57,5,53],[42,26,38,22,41,25,37,21]],1/64)},[po]:{width:16,thresholdMap:w([[0,192,48,240,12,204,60,252,3,195,51,243,15,207,63,255],[128,64,176,112,140,76,188,124,131,67,179,115,143,79,191,127],[32,224,16,208,44,236,28,220,35,227,19,211,47,239,31,223],[160,96,144,80,172,108,156,92,163,99,147,83,175,111,159,95],[8,200,56,248,4,196,52,244,11,203,59,251,7,199,55,247],[136,72,184,120,132,68,180,116,139,75,187,123,135,71,183,119],[40,232,24,216,36,228,20,212,43,235,27,219,39,231,23,215],[168,104,152,88,164,100,148,84,171,107,155,91,167,103,151,87],[2,194,50,242,14,206,62,254,1,193,49,241,13,205,61,253],[130,66,178,114,142,78,190,126,129,65,177,113,141,77,189,125],[34,226,18,210,46,238,30,222,33,225,17,209,45,237,29,221],[162,98,146,82,174,110,158,94,161,97,145,81,173,109,157,93],[10,202,58,250,6,198,54,246,9,201,57,249,5,197,53,245],[138,74,186,122,134,70,182,118,137,73,185,121,133,69,181,117],[42,234,26,218,38,230,22,214,41,233,25,217,37,229,21,213],[170,106,154,90,166,102,150,86,169,105,153,89,165,101,149,85]],1/256)},[mo]:{width:5,thresholdMap:w([[40,60,150,90,10],[80,170,240,200,110],[140,210,250,220,130],[120,190,230,180,70],[20,100,160,50,30]],1/255)},[So]:{width:3,thresholdMap:w([[0,6,3],[4,7,2],[5,1,8]],1/9)},[ho]:{width:4,thresholdMap:w([[0,2,5,9],[1,4,8,12],[3,7,11,14],[6,10,13,15]],1/16)},[go]:{width:4,thresholdMap:w([[0,1,2,3],[0,1,2,3],[0,1,2,3],[0,1,2,3]],.25),levels:4},[_o]:{width:4,thresholdMap:w([[0,0,0,0],[1,1,1,1],[2,2,2,2],[3,3,3,3]],.25),levels:4},[vo]:{width:2,thresholdMap:w([[0,1],[1,0]],.5),levels:2},[yo]:{width:3,thresholdMap:w([[0,1,2],[1,2,1],[2,1,0]],1/3),levels:3},[bo]:{width:4,thresholdMap:w([[0,1,2,3],[1,2,3,2],[2,3,2,1],[3,2,1,0]],.25),levels:4},[xo]:{width:3,thresholdMap:w([[0,5,1],[6,2,7],[3,8,4]],1/9),levels:9},[Co]:{width:5,thresholdMap:w([[2,4,2,4,2],[4,1,3,1,4],[2,3,0,3,2],[4,1,3,1,4],[2,4,2,4,2]],.2),levels:5},[wo]:{width:16,thresholdMap:w([[120,24,200,80,160,40,240,8,136,56,184,96,216,32,176,72],[48,232,144,16,112,208,88,168,104,224,12,152,64,128,248,192],[192,68,100,252,180,60,148,28,244,76,164,212,44,108,20,140],[132,172,36,220,132,4,236,116,52,188,36,92,228,172,84,52],[4,84,156,52,96,196,72,180,140,100,252,132,156,0,204,244],[244,204,116,228,28,164,124,44,216,20,68,196,40,120,60,160],[56,148,8,176,248,84,252,92,152,240,108,176,88,236,148,28],[184,104,72,140,60,212,12,200,60,128,48,220,12,184,100,208],[36,224,188,20,112,168,108,168,232,84,168,144,72,52,124,72],[128,160,44,240,200,32,76,40,4,200,24,96,248,200,16,252],[80,252,96,64,152,244,136,224,120,148,244,56,160,108,176,40],[212,16,136,188,88,48,180,56,92,212,76,184,28,228,136,88],[112,168,204,8,124,228,100,160,28,172,116,232,64,152,48,196],[60,40,236,76,196,16,68,248,132,52,252,140,96,4,216,120],[144,188,104,156,52,144,204,36,216,84,12,192,44,248,80,24],[24,220,68,244,116,84,176,112,188,160,100,72,168,124,164,232]],1/256),levels:256},[To]:{width:64,thresholdMap:to,levels:Ea},[Eo]:{width:64,thresholdMap:ss(64,0xd17b3d),levels:4096}},ls={...cs,[es]:{width:2,thresholdMap:as(cs[co].thresholdMap)},[ts]:{width:4,thresholdMap:as(cs[uo].thresholdMap)},[ns]:{width:8,thresholdMap:as(cs[fo].thresholdMap)},[rs]:{width:16,thresholdMap:as(cs[po].thresholdMap)}},us={[co]:`Bayer 2x2`,[lo]:`Bayer 3x3`,[uo]:`Bayer 4x4`,[fo]:`Bayer 8x8`,[po]:`Bayer 16x16`,[mo]:`Digital Halftone 5x8`,[ho]:`Corner 4x4`,[go]:`Block Vertical 4x4`,[_o]:`Block Horizontal 4x4`,[vo]:`Hatch 2x2`,[yo]:`Hatch 3x3`,[bo]:`Hatch 4x4`,[xo]:`Alternate 3x3`,[So]:`Dispersed Dot 3x3`,[Co]:`Hatch 2x2 x3`,[wo]:`Blue Noise 16x16`,[To]:`Blue Noise 64x64`,[Eo]:`White Noise 64x64`,[es]:`Bayer 2x2 (transposed)`,[ts]:`Bayer 4x4 (transposed)`,[ns]:`Bayer 8x8 (transposed)`,[rs]:`Bayer 16x16 (transposed)`},ds=e=>e in ls?e:vo,fs=(e,t=is.SHADOW)=>{let n=ds(e),r=ls[n],i=((e,t)=>t===is.CLASSIC?e.map(e=>e.map(e=>1-(e??0))):e.map(e=>e.map(e=>e??0)))(r.thresholdMap,t);return{key:n,name:us[n],width:r.thresholdMap[0]?.length??r.width,height:r.thresholdMap.length,levels:`levels`in r?r.levels:r.width*r.width,thresholdMap:i}},ps={thresholdMap:{type:l,options:[{name:`Bayer 2×2`,value:co},{name:`Bayer 2×2 (transposed)`,value:es},{name:`Bayer 3×3`,value:lo},{name:`Bayer 4×4`,value:uo},{name:`Bayer 4×4 (transposed)`,value:ts},{name:`Bayer 8×8`,value:fo},{name:`Bayer 8×8 (transposed)`,value:ns},{name:`Bayer 16×16`,value:po},{name:`Bayer 16×16 (transposed)`,value:rs},{name:`Dispersed Dot 3×3`,value:So},{name:`Digital Halftone 5×8`,value:mo},{name:`Corner 4×4`,value:ho},{name:`Block Vertical 4×4`,value:go},{name:`Block Horizontal 4×4`,value:_o},{name:`Hatch 2×2`,value:vo},{name:`Hatch 3×3`,value:yo},{name:`Hatch 4×4`,value:bo},{name:`Alternate 3×3`,value:xo},{name:`Hatch 2×2 ×3`,value:Co},{name:`Blue Noise 16×16`,value:wo,desc:`Even grain with no visible grid. Repeats every 16 pixels.`},{name:`Blue Noise 64×64`,value:To,desc:`Even grain with no visible grid. Repeats less often.`},{name:`White Noise 64×64`,value:Eo,desc:`Rough, uneven grain, like static.`}],default:vo,desc:`Dither pattern — larger matrices produce smoother gradients`},thresholdPolarity:{type:l,options:[{name:`Shadow-preserving`,value:is.SHADOW,desc:`Keeps dark areas dark.`},{name:`Classic bright`,value:is.CLASSIC,desc:`The traditional look, which lifts near-black areas.`}],default:is.SHADOW,desc:`Threshold polarity. Classic Bayer brightens near-black regions; shadow-preserving keeps the existing darker bias.`},thresholdPreview:{type:he,label:`Threshold map`,sourceOption:`thresholdMap`,polarityOption:`thresholdPolarity`,desc:`Preview of the tiled threshold texture`},thresholdMapScaleX:{type:P,range:[1,5],step:1,default:1,desc:`Stretch the dither pattern horizontally`},thresholdMapScaleY:{type:P,range:[1,5],step:1,default:1,desc:`Stretch the dither pattern vertically`},temporalPhases:{type:P,range:[1,8],step:1,default:1,desc:`Cycle threshold offset across frames — higher = more perceived colors over time`},animSpeed:{type:P,rate:!0,range:[1,30],step:1,default:15,desc:`Preview animation frame rate`,visibleWhen:e=>(e.temporalPhases??1)>1},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Start or stop cycling the temporal threshold phases`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},visibleWhen:e=>(e.temporalPhases??1)>1},palette:{type:Y,default:N,desc:`Palette and quantization applied by the ordered-dither shader`}},ms=ps.thresholdMap.default,hs={thresholdMap:ms,thresholdPolarity:ps.thresholdPolarity.default,thresholdMapScaleX:ps.thresholdMapScaleX.default,thresholdMapScaleY:ps.thresholdMapScaleY.default,temporalPhases:ps.temporalPhases.default,animSpeed:ps.animSpeed.default,palette:{...ps.palette.default,options:{levels:2}}},gs=U({name:`Ordered`,func:(e,t=hs)=>{let n=t.palette??hs.palette,r=ds(t.thresholdMap??ms),i=t.thresholdPolarity??hs.thresholdPolarity,a=typeof t.thresholdMapScaleX==`number`?t.thresholdMapScaleX:hs.thresholdMapScaleX??1,o=typeof t.thresholdMapScaleY==`number`?t.thresholdMapScaleY:hs.thresholdMapScaleY??1,s=typeof t.temporalPhases==`number`?t.temporalPhases:hs.temporalPhases??1,c=typeof t._frameIndex==`number`?t._frameIndex:0,l=ls[r],u=l.width*a,d=l.width*o,f=s>1?c%s:0,p=s>1?Math.floor(f*u/s):0,m=s>1?Math.floor(f*d/s):0,h=n?.options,g=be(n),_=h?.colors?.length??0,v=h?.colors?Ce(h.colors,256):null,y=so(e,e.width,e.height,{thresholdMap:l.thresholdMap,thresholdMapKey:String(r),mapScaleX:a,mapScaleY:o,tempOffsetX:p,tempOffsetY:m,paletteLevels:h?.levels??256,invertThreshold:i===is.CLASSIC,linearize:!!t._linearize,colors:v,algorithm:g});if(!y)return e;let b=t._linearize?`linear`:`sRGB`,x=v&&_>v.length?` K=${v.length}<-${_} (median-cut to shader cap)`:``,S=v?`algo=${g}${x}`:`levels=${h?.levels??256}`;return J(`Ordered`,`WebGL2`,`${b} ${r} ${i} ${S}`),y},options:hs,optionTypes:ps,defaults:hs,temporal:!0,requiresGL:!0}),_s=(e,t=0)=>Number.isFinite(e)?e:t,vs=e=>Math.max(0,Math.min(1,_s(e))),ys=(e,t,n)=>vs((.2126*_s(e)+.7152*_s(t)+.0722*_s(n))/255),bs=.5,xs=(e,t,n)=>{let r=Math.max(1,Math.floor(_s(n,1))),i=Math.max(0,Math.floor(_s(t)));return i>=r?0:vs(vs(e)*r-i)},Ss=(e,t,n=bs)=>{let r=Math.max(.001,_s(t,1));return .5*vs(e)*vs(n)*r},Cs=(e,t,n=1)=>{let r=Math.max(0,_s(t));if(r<=0)return 0;let i=Math.max(.001,_s(n,1));return vs((r-Math.abs(_s(e)))/i+.5)},ws=[1,4,6,4,1],Ts=(e,t,n,r)=>{let i=0;for(let a=0;a<5;a++)for(let o=0;o<5;o++){let s=Math.floor((o-2)*r*.75+.5),c=Math.floor((a-2)*r*.75+.5);i+=e(t+s,n+c)*ws[o]*ws[a]}return i/256},Es=e=>{let t=vs(e);return{primaryFill:vs(t/.55),secondaryFill:vs((t-.4)/.4),lozengeFill:vs((t-.72)/.28)}},ec=e=>Math.max(.5,.5*Math.max(1,_s(e,1))),tc=`
float pm_clamp01(float v) { return clamp(v, 0.0, 1.0); }
float pm_luma(vec3 c) { return pm_clamp01(0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b); }

// Within-layer fill for hatch layer k of n as darkness rises.
float pm_hatchLayerFill(float darkness, float layerIndex, float layerCount) {
  if (layerIndex >= layerCount) return 0.0;
  return pm_clamp01(pm_clamp01(darkness) * layerCount - layerIndex);
}

// Half-width (px) so a spacing-S screen reaches fill*maxCoverage area.
float pm_hatchHalfWidth(float fill, float spacing, float maxCoverage) {
  return 0.5 * pm_clamp01(fill) * pm_clamp01(maxCoverage) * max(spacing, 1e-3);
}

// Anti-aliased mark coverage, ½ at the geometric edge; zero width => no ink.
float pm_lineCoverage(float distToCenter, float halfWidth, float aa) {
  if (halfWidth <= 0.0) return 0.0;
  return pm_clamp01((halfWidth - abs(distToCenter)) / max(aa, 1e-3) + 0.5);
}

// Unit tangent perpendicular to the gradient (runs along contours).
vec2 pm_gradientTangent(float gx, float gy) {
  float mag = length(vec2(gx, gy));
  if (mag < 1e-4) return vec2(1.0, 0.0);
  return vec2(-gy, gx) / mag;
}

// Principal tangent angle of the structure tensor [[gxx,gxy],[gxy,gyy]].
// atan(0,0) is spec-undefined, so a flat neighbourhood returns a stable axis.
float pm_tensorTangentAngle(float gxx, float gyy, float gxy) {
  if (abs(gxy) < 1e-8 && abs(gxx - gyy) < 1e-8) return 1.57079632679;
  return 0.5 * atan(2.0 * gxy, gxx - gyy) + 1.57079632679;
}

// Luminance smoothed over a few lines around pixel p (from the top left).
const float PM_TAPS[3] = float[3](6.0, 4.0, 1.0);
float pm_formLuma(sampler2D source, vec2 res, vec2 p, float spacing) {
  float sum = 0.0;
  for (int j = -2; j <= 2; j++) {
    for (int i = -2; i <= 2; i++) {
      vec2 d = floor(vec2(i, j) * spacing * 0.75 + 0.5);
      vec2 at = (clamp(p + d, vec2(0.0), res - 1.0) + 0.5) / res;
      float w = PM_TAPS[abs(i)] * PM_TAPS[abs(j)];
      sum += pm_luma(texture(source, vec2(at.x, 1.0 - at.y)).rgb) * w;
    }
  }
  return sum / 256.0;
}
`,nc=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_threshold;    // 0..255, luma mapped to 50% ink
uniform float u_lineWeight;   // gouge spacing scale
uniform float u_edgeStrength; // solid-contour emphasis
uniform vec3  u_inkColor;     // 0..255
uniform vec3  u_paperColor;   // 0..255

${tc}

float lumaAt(float jsX, float jsY) {
  float sx = clamp(jsX, 0.0, u_res.x - 1.0);
  float sy = clamp(jsY, 0.0, u_res.y - 1.0);
  return pm_luma(texture(u_source, vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y)).rgb);
}

// Central-difference luma gradient at an integer pixel.
vec2 gradAt(float jsX, float jsY) {
  float gx = lumaAt(jsX + 1.0, jsY) - lumaAt(jsX - 1.0, jsY);
  float gy = lumaAt(jsX, jsY + 1.0) - lumaAt(jsX, jsY - 1.0);
  return vec2(gx, gy);
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((jsX + 0.5) / u_res.x, 1.0 - (jsY + 0.5) / u_res.y);
  vec4 srcRGBA = texture(u_source, suv);
  float l = pm_luma(srcRGBA.rgb);

  // Edge strength, smoothed over 3x3 pixels.
  float mag = 0.0;
  for (int dy = -1; dy <= 1; dy++) {
    for (int dx = -1; dx <= 1; dx++) {
      mag += length(gradAt(jsX + float(dx), jsY + float(dy)));
    }
  }
  mag /= 9.0;
  // Gouges run almost level and bend by three lines between black and white.
  float spacing = max(2.0, u_lineWeight + 2.0);
  vec2 at = vec2(jsX, jsY);
  float proj = dot(at, vec2(-0.2588, 0.9659))
    + pm_formLuma(u_source, u_res, at, spacing) * spacing * 3.0;
  float m = mod(proj, spacing);
  float dist = min(m, spacing - m);

  // Carved (paper) half-width grows with lightness so ink fraction = darkness.
  // u_threshold is the luma that maps to a 50% carve.
  float t = clamp(u_threshold / 255.0, 0.02, 0.98);
  float lightness = pm_clamp01(l / (2.0 * t));
  float carveHalf = 0.5 * spacing * lightness;
  float paperCov = pm_lineCoverage(dist, carveHalf, 0.75);
  float ink = 1.0 - paperCov;

  // Solid ink contour along strong edges.
  float edge = pm_clamp01((mag * 255.0 * u_edgeStrength - 18.0) / 40.0);
  ink = max(ink, edge);

  vec3 rgb = mix(u_paperColor / 255.0, u_inkColor / 255.0, ink);
  fragColor = vec4(rgb, srcRGBA.a);
}
`,rc=null,ic=(e,t,n,r,i,a,s,c)=>{let l=L();if(!l)return null;let{gl:u,canvas:d}=l,f=(e=>rc||={prog:o(e,nc,[`u_source`,`u_res`,`u_threshold`,`u_lineWeight`,`u_edgeStrength`,`u_inkColor`,`u_paperColor`])})(u),p=I(u);q(d,t,n);let m=K(u,`woodcut:source`,t,n);return G(u,m,e),y(u,null,t,n,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.prog.uniforms.u_source,0),u.uniform2f(f.prog.uniforms.u_res,t,n),u.uniform1f(f.prog.uniforms.u_threshold,r),u.uniform1f(f.prog.uniforms.u_lineWeight,i),u.uniform1f(f.prog.uniforms.u_edgeStrength,a),u.uniform3f(f.prog.uniforms.u_inkColor,s[0],s[1],s[2]),u.uniform3f(f.prog.uniforms.u_paperColor,c[0],c[1],c[2])},p),V(d,t,n)},ac={threshold:{type:P,range:[0,255],step:1,default:128,desc:`Black/white carving threshold`},lineWeight:{type:P,range:[1,5],step:1,default:2,desc:`Carved line thickness`},edgeStrength:{type:P,range:[0,3],step:.1,default:1.5,desc:`Detail edge emphasis`},inkColor:{type:B,default:[20,15,10],desc:`Ink color for printed areas`},paperColor:{type:B,default:[240,230,210],desc:`Uncarved paper/wood color`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},oc={threshold:ac.threshold.default,lineWeight:ac.lineWeight.default,edgeStrength:ac.edgeStrength.default,inkColor:ac.inkColor.default,paperColor:ac.paperColor.default,palette:{...ac.palette.default,options:{levels:256}}},sc=U({name:`Woodcut`,func:(e,t=oc)=>{let{threshold:n,lineWeight:r,edgeStrength:i,inkColor:a,paperColor:o,palette:s}=t,c=e.width,l=e.height,u=ic(e,c,l,n,r,i,[a[0],a[1],a[2]],[o[0],o[1],o[2]]);if(!u)return e;let d=Z(s),f=d?u:T(u,c,l,s);return J(`Woodcut`,`WebGL2`,`t=${n} lw=${r}${d?``:`+palettePass`}`),f??e},optionTypes:ac,options:oc,defaults:oc,requiresGL:!0}),cc=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform float u_targetHue;      // 0..360
uniform float u_hueWidth;
uniform float u_desaturate;
uniform float u_softEdge;

void main() {
  vec4 c = texture(u_source, v_uv);
  float r = c.r, g = c.g, b = c.b;
  float mx = max(r, max(g, b));
  float mn = min(r, min(g, b));
  float delta = mx - mn;
  float hue = 0.0;
  if (delta > 0.0) {
    if (mx == r) hue = mod((g - b) / delta + (g < b ? 6.0 : 0.0), 6.0) / 6.0;
    else if (mx == g) hue = ((b - r) / delta + 2.0) / 6.0;
    else hue = ((r - g) / delta + 4.0) / 6.0;
  }
  float hueDist = abs(hue * 360.0 - u_targetHue);
  if (hueDist > 180.0) hueDist = 360.0 - hueDist;

  float protectedMix = 1.0 - smoothstep(u_hueWidth, u_softEdge, hueDist);
  float mute = u_desaturate * (1.0 - protectedMix);
  // Match JS: round(0.2126*R + 0.7152*G + 0.0722*B) on bytes, then mix
  // bytes linearly. In shader we stay in 0..1 and do the same arithmetic
  // using the byte values so rounding behaves.
  float gray = (0.2126 * r * 255.0 + 0.7152 * g * 255.0 + 0.0722 * b * 255.0);
  gray = floor(gray + 0.5) / 255.0;
  fragColor = vec4(
    mix(r, gray, mute),
    mix(g, gray, mute),
    mix(b, gray, mute),
    c.a
  );
}
`,lc=null;hr(()=>{lc=null});var uc=(e,t,n,r,i,a,s)=>{let c=L();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>lc||={prog:o(e,cc,[`u_source`,`u_targetHue`,`u_hueWidth`,`u_desaturate`,`u_softEdge`])})(l),f=I(l);q(u,t,n);let p=K(l,`colorPop:source`,t,n);G(l,p,e);let m=i+s*90;return y(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform1f(d.prog.uniforms.u_targetHue,r),l.uniform1f(d.prog.uniforms.u_hueWidth,i),l.uniform1f(d.prog.uniforms.u_desaturate,a),l.uniform1f(d.prog.uniforms.u_softEdge,m)},f),V(u,t,n)},dc={targetHue:{type:P,range:[0,360],step:1,default:0,desc:`Hue family to preserve in degrees`},hueWidth:{type:P,range:[5,180],step:1,default:25,desc:`Half-width of the protected hue band`},desaturateOthers:{type:P,range:[0,1],step:.05,default:1,desc:`How much to mute colors outside the selected hue band`},softness:{type:P,range:[0,1],step:.05,default:.25,desc:`Soft falloff around the hue band edge`}},fc={targetHue:dc.targetHue.default,hueWidth:dc.hueWidth.default,desaturateOthers:dc.desaturateOthers.default,softness:dc.softness.default},pc=U({name:`Color Pop`,func:(e,t=fc)=>{let{targetHue:n,hueWidth:r,desaturateOthers:i,softness:a}=t,o=uc(e,e.width,e.height,n,r,i,a);return o?(J(`Color Pop`,`WebGL2`,`hue=${n} w=${r}`),o):e},optionTypes:dc,options:fc,defaults:fc,requiresGL:!0}),mc=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_prev;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_flow;       // how much pigment diffuses per step
uniform float u_edgeBloom;  // edge-ring darkening strength
uniform float u_wetness;    // how strongly wet regions bleed into dry

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = floor(px.y);
  vec2 onePx = 1.0 / u_res;
  vec2 uv = (vec2(x, y) + 0.5) / u_res;

  vec4 c = texture(u_prev, uv);
  vec4 l = texture(u_prev, uv - vec2(onePx.x, 0.0));
  vec4 r = texture(u_prev, uv + vec2(onePx.x, 0.0));
  vec4 d = texture(u_prev, uv - vec2(0.0, onePx.y));
  vec4 t = texture(u_prev, uv + vec2(0.0, onePx.y));
  vec4 ld = texture(u_prev, uv - onePx);
  vec4 lt = texture(u_prev, uv + vec2(-onePx.x, onePx.y));
  vec4 rd = texture(u_prev, uv + vec2(onePx.x, -onePx.y));
  vec4 rt = texture(u_prev, uv + onePx);
  // Darker source values approximate higher pigment load, not water content.
  // Wetness controls how strongly that source-derived load changes mobility.
  float cL = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  float wet = mix(1.0, 1.0 - cL, u_wetness);

  // Isotropic eight-neighbour migration. Cardinal samples receive twice the
  // weight of diagonals to reduce grid-aligned diffusion artifacts.
  vec4 avg = ((l + r + d + t) * 2.0 + ld + lt + rd + rt) / 12.0;
  vec4 diff = avg - c;
  vec4 migrated = c + diff * u_flow * wet;

  // Edge deposition follows pigment concentration (inverse luminance), not
  // one arbitrary RGB channel, so saturated washes receive equal treatment.
  float avgL = dot(avg.rgb, vec3(0.2126, 0.7152, 0.0722));
  float pigmentPile = max(0.0, (1.0 - cL) - (1.0 - avgL));
  float edge = clamp(pigmentPile * 4.0, 0.0, 1.0);
  migrated.rgb *= 1.0 - edge * u_edgeBloom * 0.4;
  fragColor = vec4(clamp(migrated.rgb, 0.0, 1.0), texture(u_source, uv).a);
}
`,hc=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_pigment;
uniform vec2  u_res;
uniform float u_paper;
uniform float u_levels;

float hash(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

float valueNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  vec2 smoothF = f * f * (3.0 - 2.0 * f);
  float a = hash(cell);
  float b = hash(cell + vec2(1.0, 0.0));
  float c = hash(cell + vec2(0.0, 1.0));
  float d = hash(cell + vec2(1.0, 1.0));
  return mix(mix(a, b, smoothF.x), mix(c, d, smoothF.x), smoothF.y);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec4 pig = texelFetch(u_pigment, ivec2(x, floor(px.y)), 0);
  vec3 rgb = pig.rgb;
  if (u_paper > 0.0) {
    vec2 paperPx = vec2(x, y);
    float fine = valueNoise(vec2(paperPx.x * 0.72, paperPx.y * 0.28));
    float coarse = valueNoise(paperPx * 0.065);
    float fiber = valueNoise(vec2(paperPx.x * 0.9, paperPx.y * 0.035));
    float grain = (fine - 0.5) * 0.10
                + (coarse - 0.5) * 0.18
                + (fiber - 0.5) * 0.08;
    rgb = rgb * (1.0 + grain * u_paper);
    // Warm paper tint blends in proportionally.
    vec3 paperTint = vec3(248.0, 243.0, 226.0) / 255.0;
    rgb = mix(rgb, paperTint * max(max(rgb.r, rgb.g), rgb.b), u_paper * 0.18);
  }
  rgb = clamp(rgb, 0.0, 1.0);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, pig.a);
}
`,gc={iterations:{type:P,range:[1,32],step:1,default:14,desc:`Pigment-diffusion iterations — more = softer bleed`},flow:{type:P,range:[0,.6],step:.02,default:.25,desc:`Per-step diffusion amount — higher = more watery`},wetness:{type:P,range:[0,1],step:.05,default:.7,desc:`How strongly source-derived pigment load modulates mobility — an artistic wetness approximation`},edgeBloom:{type:P,range:[0,1],step:.05,default:.5,desc:`Luminance-based pigment deposition along wash edges`},paperTexture:{type:P,range:[0,1],step:.05,default:.3,desc:`Visible paper grain`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},_c={iterations:gc.iterations.default,flow:gc.flow.default,wetness:gc.wetness.default,edgeBloom:gc.edgeBloom.default,paperTexture:gc.paperTexture.default,palette:{...gc.palette.default,options:{levels:256}}},vc=null;hr(()=>{vc=null});var yc=U({name:`Watercolor Bleed`,func:(e,t=_c)=>{let{iterations:n=_c.iterations,flow:r=_c.flow,wetness:i=_c.wetness,edgeBloom:a=_c.edgeBloom,paperTexture:s=_c.paperTexture,palette:c=_c.palette}=t,l=e.width,u=e.height;if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:d,canvas:f}=t,p=(e=>vc||={diffuse:o(e,mc,[`u_prev`,`u_source`,`u_res`,`u_flow`,`u_edgeBloom`,`u_wetness`]),paper:o(e,hc,[`u_pigment`,`u_res`,`u_paper`,`u_levels`])})(d),m=I(d);q(f,l,u);let h=K(d,`watercolorBleed:source`,l,u);G(d,h,e);let g=K(d,`watercolorBleed:A`,l,u),_=K(d,`watercolorBleed:B`,l,u),v=h,b=g,x=Math.max(1,Math.min(32,Math.round(n)));for(let e=0;e<x;e++)y(d,b,l,u,p.diffuse,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,v.tex),d.uniform1i(p.diffuse.uniforms.u_prev,0),d.activeTexture(d.TEXTURE1),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.diffuse.uniforms.u_source,1),d.uniform2f(p.diffuse.uniforms.u_res,l,u),d.uniform1f(p.diffuse.uniforms.u_flow,r),d.uniform1f(p.diffuse.uniforms.u_edgeBloom,a/x),d.uniform1f(p.diffuse.uniforms.u_wetness,i)},m),e===0?(v=g,b=_):[v,b]=[b,v];y(d,null,l,u,p.paper,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,v.tex),d.uniform1i(p.paper.uniforms.u_pigment,0),d.uniform2f(p.paper.uniforms.u_res,l,u),d.uniform1f(p.paper.uniforms.u_paper,s);let e=Z(c),t=c.options;d.uniform1f(p.paper.uniforms.u_levels,e?t?.levels??256:256)},m);let S=V(f,l,u);if(S){let e=Z(c),t=e?S:T(S,l,u,c);if(t)return J(`Watercolor Bleed`,`WebGL2`,`iters=${x} flow=${r}${e?``:`+palettePass`}`),t}}}return h(`Watercolor Bleed`,!1,`needs WebGL2`),H(e,!0)},optionTypes:gc,options:_c,defaults:_c,description:`Stylized single-field watercolour approximation with eight-neighbour pigment diffusion, luminance-based edge deposition, and paper grain`,requiresGL:!0,noWASM:`Iterative neighborhood diffusion is GPU-bound and has no maintained CPU implementation.`}),bc=(e,t=0)=>Number.isFinite(e)?e:t,xc=e=>Math.max(0,Math.min(1,bc(e))),Sc=e=>Math.max(.5,bc(e,1)/3),Cc=(e,t)=>{let n=Math.max(.001,bc(t,1));return Math.exp(-(e*e)/(2*n*n))},wc=(e,t)=>{let n=Math.max(0,Math.round(bc(e,1))),r=t===void 0?Sc(n):Math.max(.001,bc(t,1)),i=[],a=0;for(let e=-n;e<=n;e++){let t=Cc(e,r);i.push(t),a+=t}return i.map(e=>e/a)},Tc=e=>{let t=xc(e);return t<=.04045?t/12.92:((t+.055)/1.055)**2.4},Ec=e=>{let t=xc(e);return t<=.0031308?t*12.92:1.055*t**(1/2.4)-.055},el=`
vec3 oc_srgbToLinear(vec3 c) {
  vec3 lo = c / 12.92;
  vec3 hi = pow((c + 0.055) / 1.055, vec3(2.4));
  return mix(lo, hi, step(vec3(0.04045), c));
}
vec3 oc_linearToSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  vec3 lo = c * 12.92;
  vec3 hi = 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055;
  return mix(lo, hi, step(vec3(0.0031308), c));
}
`,tl=e=>{if(e.length===0)return 0;let t=[...e].sort((e,t)=>e-t),n=t.length>>1;return t.length%2==1?t[n]:(t[n-1]+t[n])/2},nl=(e,t,n)=>Math.abs(bc(e)-bc(t))>Math.max(0,bc(n))?bc(t):bc(e),rl=3,il=e=>{let t=[];for(let n=-e;n<=e;n++)for(let r=-e;r<=e;r++)r*r+n*n<=e*e&&t.push(`ivec2(${r}, ${n})`);let n=e<=rl;return`#version 300 es
precision highp float;
precision highp int;
out vec4 fragColor;
uniform sampler2D u_source;
const int COUNT = ${t.length};
const ivec2 TEXELS[COUNT] = ivec2[COUNT](${t.join(`, `)});

vec3 read(int i) {
  ivec2 last = textureSize(u_source, 0) - 1;
  ivec2 texel = clamp(ivec2(gl_FragCoord.xy) + TEXELS[i], ivec2(0), last);
  return floor(texelFetch(u_source, texel, 0).rgb * 255.0 + 0.5);
}

void main() {
  ${n?`vec3 kept[COUNT];
  for (int i = 0; i < COUNT; i++) kept[i] = read(i);`:``}
  float middle = float(COUNT / 2);
  vec3 median = vec3(0.0);
  for (float bit = 128.0; bit >= 1.0; bit *= 0.5) {
    vec3 candidate = median + bit;
    vec3 below = vec3(0.0);
    for (int i = 0; i < COUNT; i++) below += vec3(lessThan(${n?`kept[i]`:`read(i)`}, candidate));
    median += bit * vec3(lessThanEqual(below, vec3(middle)));
  }
  fragColor = vec4(median / 255.0, texelFetch(u_source, ivec2(gl_FragCoord.xy), 0).a);
}
`},al=new Map,ol=(e,t)=>{let n=al.get(t);return n||(n=o(e,il(t),[`u_source`]),al.set(t,n)),n},sl=(e,t,n,r)=>{if(r>8)return null;let i=L();if(!i)return null;let{gl:a,canvas:o}=i,s=ol(a,Math.max(1,Math.min(8,Math.round(r)))),c=I(a);q(o,t,n);let l=K(a,`medianFilter:source`,t,n);return G(a,l,e),y(a,null,t,n,s,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.tex),a.uniform1i(s.uniforms.u_source,0)},c),V(o,t,n)},cl={threshold:{type:P,range:[0,50],step:1,default:15,desc:`How far a pixel must deviate from its neighbourhood median to be treated as speckle`},radius:{type:P,range:[1,5],step:1,default:2,desc:`Neighborhood radius for the median`},palette:{type:Y,default:N}},ll={threshold:cl.threshold.default,radius:cl.radius.default,palette:{...cl.palette.default,options:{levels:256}}},ul=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_median;
uniform vec2  u_res;
uniform float u_threshold;   // 0..255
uniform float u_levels;

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 src = texture(u_source, suv);
  vec3 s = src.rgb * 255.0;
  vec3 m = texture(u_median, suv).rgb * 255.0;
  vec3 d = abs(s - m);
  // Per channel: outlier (|s-m| > threshold) takes the median, else keeps s.
  vec3 pick = mix(s, m, step(u_threshold + 0.5, d));
  vec3 rgb = clamp(pick / 255.0, 0.0, 1.0);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, src.a);
}
`,dl=null;hr(()=>{dl=null});var fl=U({name:`Despeckle`,func:(e,t=ll)=>{let n=W(t.threshold,ll.threshold,0,50),r=W(t.radius,ll.radius,1,5,!0),i=t.palette??ll.palette,a=e.width,s=e.height;if(R()&&R()&&t._webglAcceleration!==!1){let t=sl(e,a,s,r),c=L();if(t&&c){let{gl:l,canvas:u}=c,d=(e=>dl||={gate:o(e,ul,[`u_source`,`u_median`,`u_res`,`u_threshold`,`u_levels`])})(l),p=I(l);q(u,a,s);let m=K(l,`despeckle:source`,a,s),h=K(l,`despeckle:median`,a,s);G(l,m,e),G(l,h,t),f(t),y(l,null,a,s,d.gate,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,m.tex),l.uniform1i(d.gate.uniforms.u_source,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,h.tex),l.uniform1i(d.gate.uniforms.u_median,1),l.uniform2f(d.gate.uniforms.u_res,a,s),l.uniform1f(d.gate.uniforms.u_threshold,n);let e=Z(i),t=i.options;l.uniform1f(d.gate.uniforms.u_levels,e?t?.levels??256:256)},p);let g=V(u,a,s);if(g){let e=Z(i),t=e?g:T(g,a,s,i);if(t)return J(`Despeckle`,`WebGL2`,`r=${r} thresh=${n}${e?``:`+palettePass`}`),t}}}h(`Despeckle`,!1,`fallback JS`);let c=H(e,!1),l=e.getContext(`2d`),u=c.getContext(`2d`);if(!l||!u)return e;let d=l.getImageData(0,0,a,s).data,p=new Uint8ClampedArray(d.length),m=[],g=[],_=[];for(let e=0;e<s;e++)for(let t=0;t<a;t++){let o=z(t,e,a);m.length=0,g.length=0,_.length=0;for(let n=-r;n<=r;n++){let i=Math.max(0,Math.min(s-1,e+n));for(let e=-r;e<=r;e++){let n=Math.max(0,Math.min(a-1,t+e)),r=z(n,i,a);m.push(d[r]),g.push(d[r+1]),_.push(d[r+2])}}let c=nl(d[o],tl(m),n),l=nl(d[o+1],tl(g),n),u=nl(d[o+2],tl(_),n),f=M(i,k(Math.round(c),Math.round(l),Math.round(u),d[o+3]),i.options,!1);gn(p,o,f[0],f[1],f[2],d[o+3])}return u.putImageData(new ImageData(p,a,s),0,0),c},optionTypes:cl,options:ll,defaults:ll}),pl=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_fft;
uniform vec2  u_padRes;
uniform vec2  u_outRes;
uniform float u_scale;
uniform float u_rMin;
uniform float u_rMax;
uniform int   u_mirror;        // 0 = [0, π), 1 = [0, 2π) (rarely useful for real images)
uniform float u_levels;

vec3 magCmap(float t) {
  vec3 a = vec3(68.0, 1.0, 84.0);
  vec3 b = vec3(59.0, 82.0, 139.0);
  vec3 c = vec3(33.0, 145.0, 140.0);
  vec3 d = vec3(94.0, 201.0, 98.0);
  vec3 e = vec3(253.0, 231.0, 37.0);
  float tc = clamp(t, 0.0, 1.0) * 4.0;
  int idx = int(floor(tc));
  float frac = tc - float(idx);
  vec3 stops[5] = vec3[5](a, b, c, d, e);
  if (idx >= 4) return e;
  return stops[idx] + (stops[idx + 1] - stops[idx]) * frac;
}

void main() {
  vec2 px = v_uv * u_outRes;
  float ox = floor(px.x);
  float oy = floor(px.y);
  // Output y = 0 maps to r = rMin (top); y = outH maps to r = rMax (bottom).
  // Flip so higher-up = higher frequency (more intuitive).
  float u = ox / u_outRes.x;
  float v = 1.0 - (oy / u_outRes.y);

  float thetaSpan = u_mirror == 1 ? 6.28318530718 : 3.14159265359;
  float theta = u * thetaSpan;
  float logRad = mix(log(u_rMin), log(u_rMax), v);
  float r = exp(logRad);

  float kx = r * cos(theta);
  float ky = r * sin(theta);
  float fx = kx < 0.0 ? kx + u_padRes.x : kx;
  float fy = ky < 0.0 ? ky + u_padRes.y : ky;
  fx = mod(fx, u_padRes.x);
  fy = mod(fy, u_padRes.y);

  vec4 c = texelFetch(u_fft, ivec2(fx, fy), 0);
  float mag = length(c.rg);
  float t = log(1.0 + mag * u_scale) / log(1.0 + u_scale);
  vec3 rgb = magCmap(t) / 255.0;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, 1.0);
}
`,ml={scale:{type:P,range:[1,1e4],step:10,default:1e3,desc:`Brightness scale`},rMin:{type:P,range:[.1,10],step:.1,default:.5,desc:`Minimum radius sampled (px)`},rMax:{type:P,range:[10,1024],step:1,default:256,desc:`Maximum radius sampled (px)`},fullTurn:{type:X,default:!1,desc:`Show full 2π instead of π (redundant for real images but useful for complex sources)`},palette:{type:Y,default:N}},hl={scale:ml.scale.default,rMin:ml.rMin.default,rMax:ml.rMax.default,fullTurn:ml.fullTurn.default,palette:{...ml.palette.default,options:{levels:256}}},gl=null;hr(()=>{gl=null});var _l=U({name:`FFT Log-Polar`,func:(e,t=hl)=>{let{scale:n,rMin:r,rMax:i,fullTurn:a,palette:s}=t,c=e.width,l=e.height;if(R()&&tt()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:u,canvas:d}=t,f=(e=>gl||={plot:o(e,pl,[`u_fft`,`u_padRes`,`u_outRes`,`u_scale`,`u_rMin`,`u_rMax`,`u_mirror`,`u_levels`])})(u),p=I(u);q(d,c,l);let m=K(u,`fftLogPolar:source`,c,l);G(u,m,e);let h=it(u,m,c,l);if(h){y(u,null,c,l,f.plot,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,h.tex),u.uniform1i(f.plot.uniforms.u_fft,0),u.uniform2f(f.plot.uniforms.u_padRes,h.paddedW,h.paddedH),u.uniform2f(f.plot.uniforms.u_outRes,c,l),u.uniform1f(f.plot.uniforms.u_scale,n),u.uniform1f(f.plot.uniforms.u_rMin,r),u.uniform1f(f.plot.uniforms.u_rMax,Math.min(i,Math.min(h.paddedW,h.paddedH)*.5)),u.uniform1i(f.plot.uniforms.u_mirror,+!!a);let e=Z(s),t=s.options,o=e?t?.levels??256:256;u.uniform1f(f.plot.uniforms.u_levels,o)},p);let e=V(d,c,l);if(e){let t=Z(s),a=t?e:T(e,c,l,s);if(a)return J(`FFT Log-Polar`,`WebGL2`,`scale=${n} r=[${r}, ${i}]${t?``:`+palettePass`}`),a}}}}return h(`FFT Log-Polar`,!1,`needs WebGL2 + EXT_color_buffer_float`),H(e,!0)},optionTypes:ml,options:hl,defaults:hl,description:`Log-polar remap of the FFT magnitude. Rotations → horizontal shifts, scaling → vertical shifts (rotation/scale-invariant up to translation)`,noWASM:`Needs GPU 2D FFT.`}),vl=[{displayName:`Orphan Pixel Cleanup`,filter:Tn,category:`Archived`,description:`Merge small isolated islands into neighboring colors`},{displayName:`Tile Palette Restriction`,filter:En,category:`Archived`,description:`Limit the colors available within each tile`},{displayName:`Motion Brush`,filter:an,category:`Archived`,description:`Layer strokes where the picture moves`},{displayName:`Atkinson (Macintosh II color test)`,category:`Archived`,description:`Atkinson dithering with the original Macintosh II 16-color palette`,filter:{...xi,options:{palette:{...A,options:{colors:p.MAC2}}}}},{displayName:`Atkinson (Mondrian)`,category:`Archived`,description:`Atkinson dithering with Mondrian's 5-color De Stijl palette`,filter:{...xi,options:{palette:{...A,options:{colors:p.MONDRIAN}}}}},{displayName:`Floyd-Steinberg (CGA test)`,category:`Archived`,description:`Floyd-Steinberg with the 16-color CGA palette`,filter:{...gi,options:{palette:{...A,options:{colors:p.CGA}}}}},{displayName:`Floyd-Steinberg (Synthwave)`,category:`Archived`,description:`Floyd-Steinberg with a neon synthwave/outrun palette`,filter:{...gi,options:{palette:{...A,options:{colors:p.SYNTHWAVE}}}}},{displayName:`Floyd-Steinberg (Vaporwave test)`,category:`Archived`,description:`Floyd-Steinberg with a pastel vaporwave palette`,filter:{...gi,options:{palette:{...A,options:{colors:p.VAPORWAVE}}}}},{displayName:`N-Candidate (Knoll)`,category:`Archived`,description:`Thomas Knoll's pattern dither, as used in Photoshop — each candidate compensates for the previous one's error`,filter:{...wa,options:{...wa.options,algo:pa.KNOLL}}},{displayName:`N-Candidate (Yliluoma 2)`,category:`Archived`,description:`Joel Yliluoma's 2011 algorithm #2 as originally published — fraction sweep with a luma-weighted color difference`,filter:{...wa,options:{...wa.options,algo:pa.EMA_SWEEP,lumaWeighted:!0}}},{displayName:`N-Candidate (EMA-Constant)`,category:`Archived`,description:`Simplified Yliluoma with a fixed 0.3 mixing factor — lighter dithering, the cheapest of the family`,filter:{...wa,options:{...wa.options,algo:pa.EMA_CONSTANT}}},{displayName:`N-Candidate (CGA, luma-weighted)`,category:`Archived`,description:`N-candidate dithering to the CGA 16-color palette, desaturated first so the match favors green and bright tones`,filter:{...wa,options:{...wa.options,colorspace:ma.LIQ,palette:{...A,options:{colors:p.CGA}}}}},{displayName:`Ordered (Blue Noise 1-bit)`,category:`Archived`,description:`Organic 1-bit ordered dithering with a void-and-cluster blue-noise threshold map`,filter:{...gs,options:{...gs.options,thresholdMap:To,thresholdPolarity:is.SHADOW,palette:{...N,options:{levels:2}}}}},{displayName:`Ordered (Bayer Subject)`,category:`Archived`,description:`High-structure 1-bit Bayer dither intended for edges, figures, and foreground emphasis`,filter:{...gs,options:{...gs.options,thresholdMap:fo,thresholdPolarity:is.CLASSIC,palette:{...N,options:{levels:2}}}}},{displayName:`Ordered (Amber CRT)`,category:`Archived`,description:`Ordered dithering with 4-shade amber phosphor CRT tones`,filter:{...gs,options:{...gs.options,palette:{...A,options:{colors:p.PHOSPHOR_AMBER}}}}},{displayName:`Ordered (Cream Detective)`,category:`Archived`,description:`Cream-and-black 1-bit ordered dithering for monochrome mystery-game art`,filter:{...gs,options:{...gs.options,thresholdMap:To,thresholdPolarity:is.SHADOW,palette:{...A,options:{colors:[[22,18,16,255],[236,218,176,255]]}}}}},{displayName:`Ordered (Fallwell Greenboy)`,category:`Archived`,description:`Ordered dithering with a muted green Gameboy-style palette`,filter:{...gs,options:{...gs.options,palette:{...A,options:{colors:p.FALLWELL_GREENBOY}}}}},{displayName:`Ordered (Gameboy)`,category:`Archived`,description:`Ordered dithering with the 4-shade Gameboy green palette`,filter:{...gs,options:{...gs.options,palette:{...A,options:{colors:p.GAMEBOY}}}}},{displayName:`Ordered (PICO-8)`,category:`Archived`,description:`Ordered dithering with the PICO-8 fantasy console 16-color palette`,filter:{...gs,options:{...gs.options,palette:{...A,options:{colors:p.PICO8}}}}},{displayName:`Ordered (Windows 16-color)`,category:`Archived`,description:`4x4 Bayer ordered dithering with the classic Windows 16-color palette`,filter:{...gs,options:{...gs.options,thresholdMap:uo,palette:{...A,options:{colors:p.CGA}}}}},{displayName:`Ordered (White Noise 1-bit)`,category:`Archived`,description:`Deterministic white-noise threshold dithering — noisy but shader-friendly and repeatable`,filter:{...gs,options:{...gs.options,thresholdMap:Eo,thresholdPolarity:is.CLASSIC,palette:{...N,options:{levels:2}}}}},{displayName:`Color Pop`,filter:pc,category:`Archived`,description:`Preserve one hue family while muting the rest toward monochrome`},{displayName:`Watercolor bleed`,filter:yc,category:`Archived`,description:`Stylized eight-neighbor pigment diffusion with edge deposition and multiscale paper fibers`},{displayName:`Woodcut (Ukiyo-e)`,category:`Archived`,description:`Woodcut with Japanese woodblock print colors — sumi ink on cream paper`,filter:{...sc,options:{...sc.options,inkColor:p.UKIYO_E[0].slice(0,3),paperColor:p.UKIYO_E[6].slice(0,3)}}},{displayName:`Despeckle`,filter:fl,category:`Archived`,description:`Adaptive noise removal — smooths noisy areas while preserving structured detail`},{displayName:`FFT Log-Polar`,filter:_l,category:`Archived`,description:`Log-polar remap of the FFT magnitude — rotation/scale invariance up to translation`}],yl=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec4  u_threshold;  // R, G, B, A thresholds in 0..1
uniform int   u_linearize;  // 1 = linearize RGB before threshold

float srgbToLinear(float c) {
  return c <= 0.04045 ? c / 12.92 : pow((c + 0.055) / 1.055, 2.4);
}

void main() {
  vec4 c = texture(u_source, v_uv);
  if (u_linearize == 1) {
    c.r = srgbToLinear(c.r);
    c.g = srgbToLinear(c.g);
    c.b = srgbToLinear(c.b);
  }
  fragColor = vec4(
    c.r > u_threshold.r ? 1.0 : 0.0,
    c.g > u_threshold.g ? 1.0 : 0.0,
    c.b > u_threshold.b ? 1.0 : 0.0,
    c.a > u_threshold.a ? 1.0 : 0.0
  );
}
`,bl=null,xl=(e,t,n,r,i,a,s,c)=>{let l=L();if(!l)return null;let{gl:u,canvas:d}=l,f=(e=>bl||={prog:o(e,yl,[`u_source`,`u_threshold`,`u_linearize`])})(u),p=I(u);q(d,t,n);let m=K(u,`binarize:source`,t,n);return G(u,m,e),y(u,null,t,n,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.prog.uniforms.u_source,0),u.uniform4f(f.prog.uniforms.u_threshold,r/255,i/255,a/255,s/255),u.uniform1i(f.prog.uniforms.u_linearize,+!!c)},p),V(d,t,n)},Sl={thresholdR:{type:P,range:[0,255],step:.5,default:127.5,desc:`Red channel threshold for black/white split`},thresholdG:{type:P,range:[0,255],step:.5,default:127.5,desc:`Green channel threshold for black/white split`},thresholdB:{type:P,range:[0,255],step:.5,default:127.5,desc:`Blue channel threshold for black/white split`},thresholdA:{type:P,range:[0,255],step:.5,default:0,desc:`Alpha channel threshold for black/white split`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},Cl={thresholdR:Sl.thresholdR.default,thresholdG:Sl.thresholdG.default,thresholdB:Sl.thresholdB.default,thresholdA:Sl.thresholdA.default,palette:Sl.palette.default},wl=U({name:`Binarize`,func:(e,t=Cl)=>{let n=(e,t)=>e>t?255:0,{thresholdR:r,thresholdG:i,thresholdB:a,thresholdA:o,palette:s}=t,l=e.width,u=e.height;if(t._webglAcceleration!==!1&&R()){let n=xl(e,l,u,r,i,a,o,!!t._linearize);if(n){let e=Z(s),c=e?n:T(n,l,u,s);if(c)return J(`Binarize`,`WebGL2`,`thresholds=${r}/${i}/${a}/${o}${e?``:`+palettePass`}${t._linearize?` linear`:``}`),c}}let d=H(e,!1),f=e.getContext(`2d`),p=d.getContext(`2d`);if(!f||!p)return e;let m=f.getImageData(0,0,l,u).data;if(t._linearize){let t=O(m),n=(e,t)=>+(e>t/255);for(let l=0;l<e.width;l+=1)for(let u=0;u<e.height;u+=1){let d=z(l,u,e.width),f=[n(t[d],r),n(t[d+1],i),n(t[d+2],a),n(t[d+3],o)],p=c(s,f,s.options);gn(t,d,p[0],p[1],p[2],p[3])}Sn(t,m)}else for(let t=0;t<e.width;t+=1)for(let c=0;c<e.height;c+=1){let l=z(t,c,e.width),u=k(n(m[l],r),n(m[l+1],i),n(m[l+2],a),n(m[l+3],o)),d=oe(s,u,s.options);gn(m,l,d[0],d[1],d[2],d[3])}return p.putImageData(new ImageData(m,d.width,d.height),0,0),d},optionTypes:Sl,options:Cl,defaults:Cl}),Tl={rOffsetX:{type:P,range:[0,100],default:10,desc:`Red channel horizontal offset`},rOffsetY:{type:P,range:[0,100],default:0,desc:`Red channel vertical offset`},rOpacity:{type:P,range:[0,1],step:.05,default:1,desc:`Red channel opacity`},gOffsetX:{type:P,range:[0,100],default:0,desc:`Green channel horizontal offset`},gOffsetY:{type:P,range:[0,100],default:5,desc:`Green channel vertical offset`},gOpacity:{type:P,range:[0,1],step:.05,default:1,desc:`Green channel opacity`},bOffsetX:{type:P,range:[0,100],default:8,desc:`Blue channel horizontal offset`},bOffsetY:{type:P,range:[0,100],default:4,desc:`Blue channel vertical offset`},bOpacity:{type:P,range:[0,1],step:.05,default:1,desc:`Blue channel opacity`},aOffsetX:{type:P,range:[0,100],default:0,desc:`Alpha channel horizontal offset`},aOffsetY:{type:P,range:[0,100],default:0,desc:`Alpha channel vertical offset`},aOpacity:{type:P,range:[0,1],step:.05,default:1,desc:`Alpha channel opacity`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},El={rOffsetX:Tl.rOffsetX.default,rOffsetY:Tl.rOffsetY.default,rOpacity:Tl.rOpacity.default,gOffsetX:Tl.gOffsetX.default,gOffsetY:Tl.gOffsetY.default,gOpacity:Tl.gOpacity.default,bOffsetX:Tl.bOffsetX.default,bOffsetY:Tl.bOffsetY.default,bOpacity:Tl.bOpacity.default,aOffsetX:Tl.aOffsetX.default,aOffsetY:Tl.aOffsetY.default,aOpacity:Tl.aOpacity.default,palette:{...Tl.palette.default,options:{levels:256}}},eu=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform vec2  u_rOff;
uniform vec2  u_gOff;
uniform vec2  u_bOff;
uniform vec2  u_aOff;
uniform vec4  u_opacity;  // (rOp, gOp, bOp, aOp)

// Transparent black outside the picture.
vec4 samplePx(float sx, float sy) {
  if (sx < 0.0 || sx >= u_res.x || sy < 0.0 || sy >= u_res.y) return vec4(0.0);
  float cx = floor(sx);
  float cy = floor(sy);
  vec2 uv = vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y);
  return texture(u_source, uv);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float r = samplePx(x + u_rOff.x, y + u_rOff.y).r;
  float g = samplePx(x + u_gOff.x, y + u_gOff.y).g;
  float b = samplePx(x + u_bOff.x, y + u_bOff.y).b;
  float a = samplePx(x + u_aOff.x, y + u_aOff.y).a;

  vec4 rgba4 = vec4(r, g, b, a) * u_opacity;
  fragColor = clamp(rgba4, 0.0, 1.0);
}
`,tu=null,nu=U({name:`Channel separation`,func:(e,t=El)=>{let{rOffsetX:n,rOffsetY:r,rOpacity:i,gOffsetX:a,gOffsetY:s,gOpacity:c,bOffsetX:l,bOffsetY:u,bOpacity:d,aOffsetX:f,aOffsetY:p,aOpacity:m,palette:g}=t,_=e.width,v=e.height;if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:h,canvas:b}=t,x=(e=>tu||={cs:o(e,eu,[`u_source`,`u_res`,`u_rOff`,`u_gOff`,`u_bOff`,`u_aOff`,`u_opacity`])})(h),S=I(h);q(b,_,v);let C=K(h,`channelSeparation:source`,_,v);G(h,C,e),y(h,null,_,v,x.cs,()=>{h.activeTexture(h.TEXTURE0),h.bindTexture(h.TEXTURE_2D,C.tex),h.uniform1i(x.cs.uniforms.u_source,0),h.uniform2f(x.cs.uniforms.u_res,_,v),h.uniform2f(x.cs.uniforms.u_rOff,n,r),h.uniform2f(x.cs.uniforms.u_gOff,a,s),h.uniform2f(x.cs.uniforms.u_bOff,l,u),h.uniform2f(x.cs.uniforms.u_aOff,f,p),h.uniform4f(x.cs.uniforms.u_opacity,i,c,d,m)},S);let w=V(b,_,v);if(w){let e=Z(g),t=e?w:T(w,_,v,g);if(t)return J(`Channel separation`,`WebGL2`,e?`direct`:`direct+palettePass`),t}}}h(`Channel separation`,!1,`fallback JS`);let b=H(e,!1),x=e.getContext(`2d`),S=b.getContext(`2d`);if(!x||!S)return e;let C=x.getImageData(0,0,_,v).data,w=new Uint8ClampedArray(C.length),E=(e,t,n)=>e<_&&t<v?C[z(Math.floor(e),Math.floor(t),_)+n]:0;for(let e=0;e<v;e+=1)for(let t=0;t<_;t+=1){let o=k(E(t+n,e+r,0)*i,E(t+a,e+s,1)*c,E(t+l,e+u,2)*d,E(t+f,e+p,3)*m),h=M(g,o,g.options,!1);gn(w,z(t,e,_),h[0],h[1],h[2],h[3])}return S.putImageData(new ImageData(w,_,v),0,0),b},options:El,optionTypes:Tl,defaults:El}),ru=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_kWidth;                // 1, 3, or 5
uniform int   u_linearize;             // 0 = sRGB-space convolve, 1 = linear
uniform float u_kernel[25]; // row-major, kernel[ky*MAX_KW + kx]

// IEC 61966-2-1 sRGB transfer. Matches the CPU's SRGB_TO_LINEAR_F LUT within
// one LSB for inputs snapped to /255 steps.
vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}
vec3 linearToSrgb(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = floor(px.y);
  float halfK = floor(float(u_kWidth) * 0.5);

  vec3 acc = vec3(0.0);
  for (int ky = 0; ky < 5; ky++) {
    if (ky >= u_kWidth) break;
    for (int kx = 0; kx < 5; kx++) {
      if (kx >= u_kWidth) break;
      float k = u_kernel[ky * 5 + kx];
      if (k == 0.0) continue;
      float sx = clamp(x + float(kx) - halfK, 0.0, u_res.x - 1.0);
      float sy = clamp(y + float(ky) - halfK, 0.0, u_res.y - 1.0);
      vec3 c = texture(u_source, (vec2(sx, sy) + 0.5) / u_res).rgb;
      if (u_linearize == 1) c = srgbToLinear(c);
      acc += c * k;
    }
  }

  vec4 centre = texture(u_source, (vec2(x, y) + 0.5) / u_res);
  vec3 outRgb = u_linearize == 1 ? linearToSrgb(clamp(acc, 0.0, 1.0)) : clamp(acc, 0.0, 1.0);
  fragColor = vec4(outRgb, centre.a);
}
`,iu=null,au=(e,t,n,r,i,a)=>{if(i<1||i>5)return null;let s=L();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>iu||={prog:o(e,ru,[`u_source`,`u_res`,`u_kWidth`,`u_linearize`,`u_kernel[0]`])})(c),d=I(c),f=new Float32Array(25);for(let e=0;e<i;e++)for(let t=0;t<i;t++)f[e*5+t]=r[e]?.[t]??0;q(l,t,n);let p=K(c,`convolve:source`,t,n);return G(c,p,e),y(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(u.prog.uniforms.u_source,0),c.uniform2f(u.prog.uniforms.u_res,t,n),c.uniform1i(u.prog.uniforms.u_kWidth,i),c.uniform1i(u.prog.uniforms.u_linearize,+!!a);let e=u.prog.uniforms[`u_kernel[0]`];e&&c.uniform1fv(e,f)},d),V(l,t,n)},ou=`SHARPEN_3X3`,su=`UNSHARP_5X5`,cu=`GAUSSIAN_3X3`,lu=`GAUSSIAN_3X3_WEAK`,uu=`GAUSSIAN_5X5`,du=`EMBOSS_3X3`,fu=`LAPLACIAN_3X3`,pu=`LAPLACIAN_5X5`,mu=`BRIGHTEN_0_5X`,hu=`BRIGHTEN_2X`,gu=`SOBEL_HORIZONTAL`,_u=`SOBEL_VERTICAL`,vu=`OUTLINE_3X3`,yu={[ou]:{width:3,matrix:[[0,-1,0],[-1,5,-1],[0,-1,0]]},[su]:{width:5,matrix:w([[1,4,6,4,1],[4,16,24,16,4],[6,24,-476,24,6],[4,16,24,16,4],[1,4,6,4,1]],-1/256)},[cu]:{width:3,matrix:w([[1,2,1],[2,4,2],[1,2,1]],1/16),separable:{row:[.25,.5,.25],col:[.25,.5,.25]}},[lu]:{width:3,matrix:w([[.5,1,.5],[1,10,1],[.5,1,.5]],1/16)},[uu]:{width:5,matrix:w([[1,4,6,4,1],[4,16,24,16,4],[6,24,36,24,6],[4,16,24,16,4],[1,4,6,4,1]],1/256),separable:{row:[1/16,.25,.375,.25,1/16],col:[1/16,.25,.375,.25,1/16]}},[hu]:{width:1,matrix:[[2]]},[mu]:{width:1,matrix:[[.5]]},[du]:{width:3,matrix:[[-2,-1,0],[-1,1,1],[0,1,2]]},[fu]:{width:3,matrix:[[1,1,1],[1,-8,1],[1,1,1]]},[pu]:{width:5,matrix:[[1,1,1,1,1],[1,1,1,1,1],[1,1,-24,1,1],[1,1,1,1,1],[1,1,1,1,1]]},[gu]:{width:3,matrix:[[-1,-2,-1],[0,0,0],[1,2,1]]},[_u]:{width:3,matrix:[[-1,0,1],[-2,0,2],[-1,0,1]]},[vu]:{width:3,matrix:[[-1,-1,-1],[-1,8,-1],[-1,-1,-1]]}},bu={kernel:{type:l,options:[{name:`Sharpen`,value:ou},{name:`Unsharp mask 5×5`,value:su},{name:`Brighten 0.5x`,value:mu},{name:`Brighten 2x`,value:hu},{name:`Edge detection (Laplacian 3×3)`,value:fu},{name:`Edge detection (Laplacian 5×5)`,value:pu},{name:`Sobel (horizontal)`,value:gu},{name:`Sobel (vertical)`,value:_u},{name:`Gaussian blur 3×3`,value:cu},{name:`Gaussian blur 3×3 (weak)`,value:lu},{name:`Gaussian blur 5×5`,value:uu},{name:`Emboss 3×3`,value:du},{name:`Outline`,value:vu}],default:cu,desc:`Convolution kernel — blur, sharpen, edge detect, emboss`},strength:{type:P,range:[-10,10],step:.1,default:1,desc:`Multiplier for the kernel — negative values invert the effect`}},xu={kernel:bu.kernel.default,strength:bu.strength.default},Su=U({name:`Convolve`,func:(e,t=xu)=>{let n=yu[String(t.kernel)],r=w(n.matrix,t.strength),i=e.width,a=e.height;if(R()&&t._webglAcceleration!==!1){let o=au(e,i,a,r,n.width,!!t._linearize);if(o){let e=t._linearize?`linear`:`sRGB`;return J(`Convolve`,`WebGL2`,`${t.kernel} ${n.width}x${n.width} strength=${t.strength} ${e}`),o}}let o=H(e,!1),s=e.getContext(`2d`),c=o.getContext(`2d`);if(!s||!c)return e;let l=s.getImageData(0,0,e.width,e.height).data,u=Math.floor(n.width/2),d=`separable`in n?n.separable:void 0;if(d){let e=d.row.map(e=>e*t.strength),n=d.col,r=e.length,s=(t,n)=>{for(let o=0;o<a;o++){let a=i*o;for(let i=0;i<u;i++){let o=0,s=0,c=0;for(let n=0;n<r;n++){let r=(Math.max(0,i+n-u)+a)*4;o+=t[r]*e[n],s+=t[r+1]*e[n],c+=t[r+2]*e[n]}let l=(i+a)*4;n[l]=o,n[l+1]=s,n[l+2]=c,n[l+3]=t[l+3]}for(let o=u;o<i-u;o++){let i=0,s=0,c=0;for(let n=0;n<r;n++){let r=(o+n-u+a)*4;i+=t[r]*e[n],s+=t[r+1]*e[n],c+=t[r+2]*e[n]}let l=(o+a)*4;n[l]=i,n[l+1]=s,n[l+2]=c,n[l+3]=t[l+3]}for(let o=Math.max(u,i-u);o<i;o++){let s=0,c=0,l=0;for(let n=0;n<r;n++){let r=(Math.min(i-1,o+n-u)+a)*4;s+=t[r]*e[n],c+=t[r+1]*e[n],l+=t[r+2]*e[n]}let d=(o+a)*4;n[d]=s,n[d+1]=c,n[d+2]=l,n[d+3]=t[d+3]}}},f=(e,t,o)=>{for(let a=0;a<u;a++)for(let s=0;s<i;s++){let c=0,l=0,d=0;for(let t=0;t<r;t++){let r=Math.max(0,a+t-u),o=(s+i*r)*4;c+=e[o]*n[t],l+=e[o+1]*n[t],d+=e[o+2]*n[t]}let f=(s+i*a)*4;o?gn(t,f,c,l,d,e[f+3]):(t[f]=c,t[f+1]=l,t[f+2]=d,t[f+3]=e[f+3])}for(let s=u;s<a-u;s++)for(let a=0;a<i;a++){let c=0,l=0,d=0;for(let t=0;t<r;t++){let r=(a+i*(s+t-u))*4;c+=e[r]*n[t],l+=e[r+1]*n[t],d+=e[r+2]*n[t]}let f=(a+i*s)*4;o?gn(t,f,c,l,d,e[f+3]):(t[f]=c,t[f+1]=l,t[f+2]=d,t[f+3]=e[f+3])}for(let s=Math.max(u,a-u);s<a;s++)for(let c=0;c<i;c++){let l=0,d=0,f=0;for(let t=0;t<r;t++){let r=Math.min(a-1,s+t-u),o=(c+i*r)*4;l+=e[o]*n[t],d+=e[o+1]*n[t],f+=e[o+2]*n[t]}let p=(c+i*s)*4;o?gn(t,p,l,d,f,e[p+3]):(t[p]=l,t[p+1]=d,t[p+2]=f,t[p+3]=e[p+3])}};if(t._linearize){let e=O(l),t=new Float32Array(e.length),n=new Float32Array(e.length);s(e,t),f(t,n,!1);let r=new Uint8ClampedArray(l.length);Sn(n,r),c.putImageData(new ImageData(r,i,a),0,0)}else{let e=new Float32Array(l.length),t=new Uint8ClampedArray(l.length);s(l,e),f(e,t,!0),c.putImageData(new ImageData(t,i,a),0,0)}return o}if(t._linearize){let t=O(l),s=new Float32Array(t.length);for(let o=0;o<e.height;o+=1)for(let e=0;e<i;e+=1){let c=0,l=0,d=0;for(let s=0;s<n.width;s+=1)for(let f=0;f<n.width;f+=1){let n=r[s][f]||0;if(n===0)continue;let p=(Math.min(i-1,Math.max(0,e+f-u))+i*Math.min(a-1,Math.max(0,o+s-u)))*4;c+=(t[p]||0)*n,l+=(t[p+1]||0)*n,d+=(t[p+2]||0)*n}let f=(e+i*o)*4;gn(s,f,c,l,d,t[f+3])}let d=new Uint8ClampedArray(l.length);Sn(s,d),c.putImageData(new ImageData(d,o.width,o.height),0,0)}else{let t=new Uint8ClampedArray(l.length);for(let o=0;o<e.height;o+=1)for(let e=0;e<i;e+=1){let s=0,c=0,d=0;for(let t=0;t<n.width;t+=1)for(let f=0;f<n.width;f+=1){let n=r[t][f]||0;if(n===0)continue;let p=(Math.min(i-1,Math.max(0,e+f-u))+i*Math.min(a-1,Math.max(0,o+t-u)))*4;s+=(l[p]||0)*n,c+=(l[p+1]||0)*n,d+=(l[p+2]||0)*n}let f=(e+i*o)*4;gn(t,f,s,c,d,l[f+3])}c.putImageData(new ImageData(t,o.width,o.height),0,0)}return o},options:xu,optionTypes:bu,defaults:xu}),Cu=(e,t)=>{let n=Number(e);return Math.max(1,Math.min(30,Number.isFinite(n)?n:t))},wu={mode:{type:l,options:[{name:`320 lines / 10 fps`,value:`320_10`},{name:`1280 lines / 0.625 fps`,value:`1280_0625`}],default:`320_10`,desc:`Apollo camera scan mode from the NASA scan-converter design`},bandwidth:{type:P,range:[.1,.8],step:.01,default:.5,desc:`Slow-scan video bandwidth in MHz; nominal Apollo bandwidth is 0.5 MHz`},phosphorPersistence:{type:P,range:[0,1],step:.01,default:.62,desc:`High-persistence kinescope retention in the RCA converter`},vidiconLag:{type:P,range:[0,1],step:.01,default:.34,desc:`TK-22 vidicon target lag during optical recapture`},vidiconBloom:{type:P,range:[0,1],step:.01,default:.24,desc:`Highlight blooming in the vidicon recapture stage`},discHold:{type:X,default:!0,desc:`Hold the magnetic-disc field until the next slow-scan picture arrives`},interlace:{type:X,default:!0,desc:`Convert to 525-line, 60-field interlaced output`},rfNoise:{type:P,range:[0,1],step:.01,default:.08,desc:`RF link and analogue tape noise`},syncError:{type:P,range:[0,1],step:.01,default:.08,desc:`Pulse/tone synchronizer timing and tape wow/flutter error`},randomSeed:{type:P,range:[0,9999],step:1,default:11,desc:`Deterministic RF and timing fault seed`},animSpeed:{type:P,rate:!0,range:[1,30],step:1,default:30,desc:`Ground-converter preview frame rate`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Advance the slow raster, field conversion and frame hold`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,Cu(r.animSpeed,30))}},palette:{type:Y,default:N,desc:`Optional output palette quantization`}},Tu={mode:wu.mode.default,bandwidth:wu.bandwidth.default,phosphorPersistence:wu.phosphorPersistence.default,vidiconLag:wu.vidiconLag.default,vidiconBloom:wu.vidiconBloom.default,discHold:wu.discHold.default,interlace:wu.interlace.default,rfNoise:wu.rfNoise.default,syncError:wu.syncError.default,randomSeed:wu.randomSeed.default,animSpeed:wu.animSpeed.default,palette:{...wu.palette.default,options:{levels:256}}},Eu=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_history;
uniform vec2 u_res;
uniform float u_haveHistory;
uniform float u_virtualLines;
uniform float u_bandwidth;
uniform float u_persistence;
uniform float u_vidiconLag;
uniform float u_bloom;
uniform float u_hold;
uniform float u_interlace;
uniform float u_frame;
uniform float u_picturePhase;
uniform float u_pictureIndex;
uniform float u_newPicture;
uniform float u_noise;
uniform float u_syncError;
uniform float u_seed;

float hash(vec2 p) { return fract(sin(dot(p + u_seed, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 srcAt(vec2 p) {
  vec2 q = clamp(p, vec2(0.0), u_res - vec2(1.0));
  return texture(u_source, vec2((q.x + 0.5) / u_res.x, 1.0 - (q.y + 0.5) / u_res.y)).rgb;
}
float lumAt(vec2 p) { return dot(srcAt(p), vec3(0.299, 0.587, 0.114)); }

void main() {
  vec2 p = vec2(floor(v_uv.x * u_res.x), floor((1.0 - v_uv.y) * u_res.y));
  float virtualY = floor(p.y * u_virtualLines / u_res.y);
  float sampleY = (virtualY + 0.5) * u_res.y / u_virtualLines;
  float wobble = sin(virtualY * 0.071 + u_pictureIndex * 1.73)
    * u_syncError * 3.5;
  float radius = clamp((0.5 / max(0.1, u_bandwidth)) * 2.0, 1.0, 6.0);
  float signal = 0.0, weight = 0.0;
  for (int k = -6; k <= 6; k++) {
    float fk = float(k);
    float w = exp(-abs(fk) / radius);
    signal += lumAt(vec2(p.x + fk + wobble, sampleY)) * w;
    weight += w;
  }
  signal /= weight;

  float bloom = 0.0;
  for (int k = -3; k <= 3; k++) {
    bloom += max(0.0, lumAt(vec2(p.x + float(k) * 2.0, sampleY)) - 0.68);
  }
  signal += bloom / 7.0 * u_bloom * 0.8;

  // These belong to the incoming slow-scan/recording path. Apply them before
  // the magnetic-disc hold so replaying a held field does not repeatedly add
  // noise or multiply the optical edge falloff into its own history.
  float n = (hash(p + vec2(u_pictureIndex, virtualY)) - 0.5) * u_noise * 0.24;
  signal += n;
  signal *= 0.93 + 0.07 * smoothstep(0.0, 0.08, p.x / u_res.x)
    * (1.0 - smoothstep(0.92, 1.0, p.x / u_res.x));

  vec3 history = texture(u_history, v_uv).rgb;
  float historyLum = dot(history, vec3(0.299, 0.587, 0.114));
  float scanned = step(p.y / u_res.y, u_picturePhase);
  if (u_haveHistory > 0.5) {
    signal = mix(historyLum, signal, mix(scanned, u_newPicture, u_hold));
    signal = max(signal, historyLum * u_persistence);
    signal = mix(signal, historyLum, u_vidiconLag * (1.0 - scanned) * 0.75);
  }
  if (u_interlace > 0.5 && mod(p.y + u_frame, 2.0) > 0.5) signal *= 0.965;
  fragColor = vec4(vec3(clamp(signal, 0.0, 1.0)), 1.0);
}
`,ed=null,td=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},nd=(e,t,n)=>{let r=String(e)===`1280_0625`,i=td(t,Tu.animSpeed,1,30),a=Math.floor(td(n,0,0,2**53-1)),o=r?5:10,s=r?8:1,c=a*o/(i*s),l=Math.floor(c+1e-12),u=c-l,d=u<1e-10?0:Math.min(1,Math.max(0,u)),f=Math.max(0,a-1)*o/(i*s),p=Math.floor(f+1e-12);return{pictureIndex:l,picturePhase:d,newPicture:a===0||l!==p}},rd=U({history:{prevOutput:!0},name:`Apollo Slow-Scan TV`,func:(e,t=Tu)=>{let n=e.width,r=e.height;if(n<1||r<1)return e;let i=L();if(!i)return ie(n,r);let{gl:a,canvas:s}=i,c=(e=>ed||=o(e,Eu,[`u_source`,`u_history`,`u_res`,`u_haveHistory`,`u_virtualLines`,`u_bandwidth`,`u_persistence`,`u_vidiconLag`,`u_bloom`,`u_hold`,`u_interlace`,`u_frame`,`u_picturePhase`,`u_pictureIndex`,`u_newPicture`,`u_noise`,`u_syncError`,`u_seed`]))(a),l=I(a);q(s,n,r);let u=K(a,`apolloSstv:source`,n,r);G(a,u,e);let d=K(a,`apolloSstv:history`,n,r),f=t._prevOutput??null,p=Math.floor(td(t._frameIndex,0,0,2**53-1)),m=p>0&&f instanceof Uint8ClampedArray&&f.length===n*r*4;m&&(a.bindTexture(a.TEXTURE_2D,d.tex),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!0),a.texSubImage2D(a.TEXTURE_2D,0,0,0,n,r,a.RGBA,a.UNSIGNED_BYTE,f));let h=String(t.mode)===`1280_0625`,g=nd(t.mode,t.animSpeed,p),_=td(t.bandwidth,Tu.bandwidth,.1,.8),v=td(t.phosphorPersistence,Tu.phosphorPersistence,0,1),b=td(t.vidiconLag,Tu.vidiconLag,0,1),x=td(t.vidiconBloom,Tu.vidiconBloom,0,1),S=td(t.rfNoise,Tu.rfNoise,0,1),C=td(t.syncError,Tu.syncError,0,1),w=td(t.randomSeed,Tu.randomSeed,0,9999);y(a,null,n,r,c,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,u.tex),a.uniform1i(c.uniforms.u_source,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,m?d.tex:u.tex),a.uniform1i(c.uniforms.u_history,1),a.uniform2f(c.uniforms.u_res,n,r),a.uniform1f(c.uniforms.u_haveHistory,+!!m),a.uniform1f(c.uniforms.u_virtualLines,h?1280:320),a.uniform1f(c.uniforms.u_bandwidth,_),a.uniform1f(c.uniforms.u_persistence,v),a.uniform1f(c.uniforms.u_vidiconLag,b),a.uniform1f(c.uniforms.u_bloom,x),a.uniform1f(c.uniforms.u_hold,t.discHold===!1?0:1),a.uniform1f(c.uniforms.u_interlace,t.interlace===!1?0:1),a.uniform1f(c.uniforms.u_frame,p),a.uniform1f(c.uniforms.u_picturePhase,g.picturePhase),a.uniform1f(c.uniforms.u_pictureIndex,g.pictureIndex),a.uniform1f(c.uniforms.u_newPicture,+!!g.newPicture),a.uniform1f(c.uniforms.u_noise,S),a.uniform1f(c.uniforms.u_syncError,C),a.uniform1f(c.uniforms.u_seed,w)},l);let E=V(s,n,r);if(!E)return ie(n,r);let D=t.palette??Tu.palette,ee=Z(D),O=ee?E:T(E,n,r,D);return J(`Apollo Slow-Scan TV`,`WebGL2`,`${h?`1280/0.625`:`320/10`} NASA converter${ee?``:`+palettePass`}`),O??E},optionTypes:wu,options:Tu,defaults:Tu,description:`Apollo slow-scan camera and RCA kinescope/vidicon magnetic-disc ground conversion`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0}),id=`AUTO`,ad=`PURPLE_GREEN`,od=`BLUE_ORANGE`,sd=`COLOR`,cd=`GREEN`,ld=`MONO`,ud={threshold:{type:P,range:[0,1],step:.01,default:.5,desc:`Luminance threshold that sets each 280×192 HGR picture element`},dither:{type:P,range:[0,1],step:.01,default:.42,desc:`Ordered pre-dither used when converting continuous-tone images into the one-bit HGR dot stream`},phase:{type:l,options:[{name:`Automatic per 7-dot byte`,value:id},{name:`Purple / green`,value:ad},{name:`Blue / orange`,value:od}],default:id,desc:`HGR byte bit 7 delays its seven data dots by half a color-clock, selecting the complementary artifact pair`},monitor:{type:l,options:[{name:`NTSC color`,value:sd},{name:`Apple green monitor`,value:cd},{name:`Monochrome`,value:ld}],default:sd,desc:`Display decoder: NTSC artifact color or the common monochrome monitor alternatives`},colorBleed:{type:P,range:[0,.5],step:.01,default:.08,desc:`Horizontal NTSC color-bandwidth blend after exact HGR dot decoding`}},dd={threshold:ud.threshold.default,dither:ud.dither.default,phase:ud.phase.default,monitor:ud.monitor.default,colorBleed:ud.colorBleed.default},fd=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_threshold;
uniform float u_dither;
uniform int u_phaseMode;
uniform int u_monitor;
uniform float u_bleed;

const vec3 BLACK = vec3(0.0);
const vec3 WHITE = vec3(1.0);
const vec3 PURPLE = vec3(208.0, 64.0, 255.0) / 255.0;
const vec3 GREEN = vec3(64.0, 220.0, 64.0) / 255.0;
const vec3 BLUE = vec3(64.0, 128.0, 255.0) / 255.0;
const vec3 ORANGE = vec3(255.0, 128.0, 32.0) / 255.0;

vec3 sourceAt(float x, float y) {
  float sx = (clamp(x, 0.0, 279.0) + 0.5) / 280.0;
  float sy = 1.0 - (clamp(y, 0.0, 191.0) + 0.5) / 192.0;
  return texture(u_source, vec2(sx, sy)).rgb;
}

float bitAt(float x, float y) {
  if (x < 0.0 || x >= 280.0) return 0.0;
  vec3 rgb = sourceAt(x, y);
  int bx = int(mod(x, 4.0));
  int by = int(mod(y, 4.0));
  const float BAYER[16] = float[16](
    0.0, 8.0, 2.0, 10.0,
    12.0, 4.0, 14.0, 6.0,
    3.0, 11.0, 1.0, 9.0,
    15.0, 7.0, 13.0, 5.0
  );
  float offset = (BAYER[by * 4 + bx] / 16.0 - 0.5) * u_dither * 0.7;
  return dot(rgb, vec3(0.2126, 0.7152, 0.0722)) >= u_threshold + offset ? 1.0 : 0.0;
}

float phaseAt(float x, float y) {
  if (u_phaseMode == 1) return 0.0;
  if (u_phaseMode == 2) return 1.0;
  float byteStart = floor(x / 7.0) * 7.0;
  float phase0Error = 0.0;
  float phase1Error = 0.0;
  for (int index = 0; index < 7; index++) {
    float px = byteStart + float(index);
    vec3 src = sourceAt(px, y);
    bool even = mod(px, 2.0) < 1.0;
    vec3 c0 = even ? PURPLE : GREEN;
    vec3 c1 = even ? BLUE : ORANGE;
    phase0Error += dot(src - c0, src - c0);
    phase1Error += dot(src - c1, src - c1);
  }
  return phase1Error < phase0Error ? 1.0 : 0.0;
}

vec3 artifactAt(float x, float y) {
  if (bitAt(x, y) < 0.5) return BLACK;
  if (bitAt(x - 1.0, y) > 0.5 || bitAt(x + 1.0, y) > 0.5) return WHITE;
  bool even = mod(x, 2.0) < 1.0;
  bool delayed = phaseAt(x, y) > 0.5;
  return delayed ? (even ? BLUE : ORANGE) : (even ? PURPLE : GREEN);
}

void main() {
  float jsX = floor(v_uv.x * u_res.x);
  float jsY = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  float x = floor(jsX * 280.0 / u_res.x);
  float y = floor(jsY * 192.0 / u_res.y);
  vec3 rgb = artifactAt(x, y);
  if (u_bleed > 0.0) {
    rgb = mix(rgb, (artifactAt(x - 1.0, y) + artifactAt(x + 1.0, y)) * 0.5, u_bleed);
  }
  if (u_monitor == 1) {
    float level = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
    rgb = vec3(0.10, 1.0, 0.18) * level;
  } else if (u_monitor == 2) {
    rgb = vec3(dot(rgb, vec3(0.2126, 0.7152, 0.0722)));
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), 1.0);
}
`,pd=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},md=U({name:`Apple II HGR`,func:(e,t=dd)=>{let n=t.phase===ad?1:t.phase===od?2:0,r=t.monitor===cd?1:t.monitor===ld?2:0,i=xt({source:e,width:e.width,height:e.height,key:`apple-ii-hgr:v1`,fragmentShader:fd,uniformNames:[`u_threshold`,`u_dither`,`u_phaseMode`,`u_monitor`,`u_bleed`],setUniforms:(e,i)=>{e.uniform1f(i.u_threshold,pd(t.threshold,dd.threshold,0,1)),e.uniform1f(i.u_dither,pd(t.dither,dd.dither,0,1)),e.uniform1i(i.u_phaseMode,n),e.uniform1i(i.u_monitor,r),e.uniform1f(i.u_bleed,pd(t.colorBleed,dd.colorBleed,0,.5))}});return i?(J(`Apple II HGR`,`WebGL2`,`280x192 seven-dot bytes + NTSC half-dot phase`),i):e},optionTypes:ud,defaults:dd,options:dd,description:`Apple II high-resolution bitmap decoded through its phase-dependent NTSC artifact-color rules`,requiresGL:!0}),hd=(e,t)=>{let n=Number.isFinite(e)?Math.max(0,Math.floor(e)):0,r=Math.max(1,Math.round((Number.isFinite(t)?Math.max(1,Math.min(60,t)):50)*16/50));return Math.floor(n/r)%2},gd={DIRECT:0,BLUE:1,RED:2,GREEN:3},_d=e=>(e&15)*17,vd=(e,t,n)=>_d(Math.round((e[t*4+n]??0)/17)),yd=(e,t)=>{let n=new Uint8ClampedArray(e.length*4),r=vd(t,0,0),i=vd(t,0,1),a=vd(t,0,2);for(let o=0;o<e.length;o++){let s=e[o]??0,c=s>>>4&3,l=s&15;c===gd.DIRECT?(r=vd(t,l,0),i=vd(t,l,1),a=vd(t,l,2)):c===gd.BLUE?a=_d(l):c===gd.RED?r=_d(l):i=_d(l),n[o*4]=r,n[o*4+1]=i,n[o*4+2]=a,n[o*4+3]=255}return n},bd=(e,t)=>{let n=Math.floor(e.length/3),r=new Uint8Array(n),i=Uint8Array.from({length:48},(e,n)=>vd(t,Math.floor(n/3),n%3)),a=i[0],o=i[1],s=i[2];for(let t=0;t<n;t++){let n=t*3,c=e[n],l=e[n+1],u=e[n+2],d=1/0,f=0;for(let e=0;e<16;e++){let t=c-i[e*3],n=l-i[e*3+1],r=u-i[e*3+2],a=t*t+n*n+r*r;a<d&&(d=a,f=e)}let p=gd.DIRECT<<4|f,m=Math.round(c/17),h=Math.round(l/17),g=Math.round(u/17),_=e=>e*e,v=_(c-a),y=_(l-o),b=_(u-s),x=v+y+_(u-_d(g)),S=_(c-_d(m))+y+b,C=v+_(l-_d(h))+b;x<d&&(d=x,p=gd.BLUE<<4|g),S<d&&(d=S,p=gd.RED<<4|m),C<d&&(p=gd.GREEN<<4|h),r[t]=p;let w=p>>>4;w===gd.DIRECT?(a=i[f*3],o=i[f*3+1],s=i[f*3+2]):w===gd.BLUE?s=_d(g):w===gd.RED?a=_d(m):o=_d(h)}return{codes:r,output:yd(r,t)}},xd=(e,t)=>{let n=Number.isFinite(e)?Math.max(0,Math.floor(e)):0,r=Number.isFinite(t)?Math.max(1,Math.min(60,t)):30,i=Math.floor(n*15/r),a=Math.floor(Math.max(0,n-1)*15/r);return{captureIndex:i,newCapture:n===0||i!==a}},Sd=`NTSC`,Cd=`PAL`,wd=`ADAPTIVE`,Td=`OCS`,Ed={standard:{type:l,options:[{name:`NTSC 320×200`,value:Sd},{name:`PAL 320×256`,value:Cd}],default:Sd,desc:`Nominal low-resolution Amiga display geometry used for HAM6 encoding`},paletteMode:{type:l,options:[{name:`Adaptive 16 registers`,value:wd},{name:`OCS demonstration palette`,value:Td}],default:wd,desc:`Six-plane HAM reserves direct opcodes for 16 base color registers; adaptive mode derives them from the image`},paletteIterations:{type:P,range:[1,12],step:1,default:6,desc:`Deterministic clustering passes used to fill the 16 direct-color registers`}},ef={standard:Ed.standard.default,paletteMode:Ed.paletteMode.default,paletteIterations:Ed.paletteIterations.default},tf=[0,4095,90,3968,143,192,3840,221,111,160,1544,3120,1911,2730,3549,1092],nf=e=>Uint8Array.from(e.flatMap(e=>[(e>>>8&15)*17,(e>>>4&15)*17,(e&15)*17,255])),rf=e=>Math.max(0,Math.min(255,Math.round(e/17)*17)),af=(e,t=6)=>{let n=Math.floor(e.length/4);if(n<1)return nf(tf);let r=Math.max(1,Math.floor(n/4096)),i=Math.ceil(n/r),a=new Float64Array(i);for(let t=0;t<i;t++){let n=t*r*4,o=e[n]*3+e[n+1]*6+e[n+2];a[t]=o*i+t}a.sort();let o=new Uint8Array(i*3);for(let t=0;t<i;t++){let n=a[t]%i*r*4;o.set(e.subarray(n,n+3),t*3)}let s=Array.from({length:16},(e,t)=>{let n=Math.min(i-1,Math.floor((t+.5)*i/16));return[...o.subarray(n*3,n*3+3)]}),c=Math.max(1,Math.min(12,Math.round(t))),l=new Float64Array(48),u=new Float64Array(64);for(let e=0;e<c;e++){l.set(s.flat()),u.fill(0);for(let e=0;e<o.length;e+=3){let t=o[e],n=o[e+1],r=o[e+2],i=0,a=1/0;for(let e=0;e<16;e++){let o=t-l[e*3],s=n-l[e*3+1],c=r-l[e*3+2],u=o*o+s*s+c*c;u<a&&(a=u,i=e)}u[i*4]+=t,u[i*4+1]+=n,u[i*4+2]+=r,u[i*4+3]+=1}for(let e=0;e<16;e++){let[t,n,r,i]=u.subarray(e*4,e*4+4);i>0&&(s[e]=[t/i,n/i,r/i])}}return s.sort((e,t)=>e[0]*3+e[1]*6+e[2]-(t[0]*3+t[1]*6+t[2])),Uint8Array.from(s.flatMap(e=>[rf(e[0]),rf(e[1]),rf(e[2]),255]))},of=U({name:`Amiga HAM6`,func:(e,t=ef)=>{if(e.width<1||e.height<1)return e;let n=t.standard===Cd?256:200,r=en(320,n),i=r.getContext(`2d`,{willReadFrequently:!0});if(!i)return f(r),e;i.imageSmoothingEnabled=!0,i.drawImage(e,0,0,320,n);let a=i.getImageData(0,0,320,n),o=Math.max(1,Math.min(12,Math.round(Number(t.paletteIterations)||ef.paletteIterations))),s=t.paletteMode===Td?nf(tf):af(a.data,o),c=new Uint8Array(960);for(let e=0;e<n;e++){for(let t=0;t<320;t++){let n=(e*320+t)*4,r=t*3;c[r]=a.data[n]??0,c[r+1]=a.data[n+1]??0,c[r+2]=a.data[n+2]??0}let t=bd(c,s);a.data.set(t.output,e*320*4)}i.putImageData(a,0,0);let l=H(e,!1),u=l.getContext(`2d`);return u?(u.imageSmoothingEnabled=!1,u.drawImage(r,0,0,l.width,l.height),f(r),J(`Amiga HAM6`,`JavaScript`,`320x${n} sequential hold-and-modify scanlines`),l):(f(r),e)},optionTypes:Ed,defaults:ef,options:ef,description:`Amiga OCS six-plane hold-and-modify encoding with legal direct, red, green, and blue opcodes`,noGL:`HAM6 output is a left-to-right state machine: each modify opcode changes the color held by the next pixel`}),sf=(e,t)=>Number.isFinite(e)?e:t,cf=(e,t)=>{let n=Math.max(0,Math.floor(sf(e,0))),r=Math.max(1,Math.min(120,sf(t,25)));return Math.floor(n*12.5/r)},lf=(e,t,n)=>{let r=Math.max(1,Math.min(12,Math.round(sf(n,1)))),i=sf(e,0)/r,a=sf(t,0)/r;return{red:{x:-i/3,y:-a/3},green:{x:0,y:0},blue:{x:i/3,y:a/3}}},uf=`AMBER`,df=`RED`,ff=`MONO`,pf={originalAspect:{type:X,default:!0,desc:`Present the historical narrow 3:7 portrait picture instead of filling the canvas`},tint:{type:l,options:[{name:`Amber neon`,value:uf},{name:`Red neon`,value:df},{name:`Neutral lamp`,value:ff}],default:uf,desc:`Color of the receiver's modulated neon viewing lamp`},spotSize:{type:P,range:[.25,1.5],step:.05,default:.82,desc:`Diameter of the scanning aperture relative to one raster cell`},bandwidth:{type:P,range:[.15,1],step:.05,default:.55,desc:`Audio-channel video bandwidth; lower values smear detail along each vertical scan`},discWobble:{type:P,range:[0,1.5],step:.05,default:.28,desc:`Nipkow-disc eccentricity measured in scan-column widths`},syncDrift:{type:P,range:[0,2],step:.05,default:.18,desc:`Vertical picture slip caused by imperfect motor synchronization`},flicker:{type:P,range:[0,.6],step:.02,default:.16,desc:`Brightness fluctuation at the fixed 12.5-picture-per-second cadence`},animSpeed:{type:P,rate:!0,range:[13,60],step:1,default:25,desc:`Preview frame rate; the simulated picture cadence remains 12.5 Hz`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Run the mechanical disc, synchronization drift, and neon flicker`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,Number(r.animSpeed)||25)}}},mf={originalAspect:pf.originalAspect.default,tint:pf.tint.default,spotSize:pf.spotSize.default,bandwidth:pf.bandwidth.default,discWobble:pf.discWobble.default,syncDrift:pf.syncDrift.default,flicker:pf.flicker.default,animSpeed:pf.animSpeed.default},hf=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_frame;
uniform float u_spotSize;
uniform float u_bandwidth;
uniform float u_wobble;
uniform float u_syncDrift;
uniform float u_flicker;
uniform int u_originalAspect;
uniform int u_tint;

float sourceLuma(vec2 uv) {
  vec3 rgb = texture(u_source, vec2(clamp(uv.x, 0.0, 1.0), 1.0 - clamp(uv.y, 0.0, 1.0))).rgb;
  return dot(rgb, vec3(0.2126, 0.7152, 0.0722));
}

void main() {
  vec2 js = vec2(v_uv.x * u_res.x, (1.0 - v_uv.y) * u_res.y);
  vec2 panelSize = u_res;
  if (u_originalAspect == 1) {
    panelSize.x = min(u_res.x, u_res.y * 3.0 / 7.0);
    panelSize.y = min(u_res.y, panelSize.x * 7.0 / 3.0);
  }
  vec2 origin = (u_res - panelSize) * 0.5;
  vec2 p = (js - origin) / panelSize;
  if (p.x < 0.0 || p.x >= 1.0 || p.y < 0.0 || p.y >= 1.0) {
    fragColor = vec4(vec3(0.006, 0.004, 0.002), 1.0);
    return;
  }

  float verticalSlip = sin(u_frame * 0.71) * u_syncDrift / 70.0;
  float scanY = fract(p.y + verticalSlip);
  float line = floor(p.x * 30.0);
  float row = floor(scanY * 70.0);
  float eccentricity = sin(row * 0.31 + u_frame * 0.83) * u_wobble;
  float sourceX = (line + 0.5 + eccentricity) / 30.0;
  float sourceY = (row + 0.5) / 70.0;
  float blur = mix(2.8, 0.35, u_bandwidth) / 70.0;
  float level = sourceLuma(vec2(sourceX, sourceY)) * 0.42
    + (sourceLuma(vec2(sourceX, sourceY - blur)) + sourceLuma(vec2(sourceX, sourceY + blur))) * 0.22
    + (sourceLuma(vec2(sourceX, sourceY - blur * 2.0)) + sourceLuma(vec2(sourceX, sourceY + blur * 2.0))) * 0.07;

  vec2 within = vec2(fract(p.x * 30.0), fract(scanY * 70.0)) - 0.5;
  float aperture = exp(-dot(within, within) * 7.5 / max(0.08, u_spotSize * u_spotSize));
  float edge = pow(max(0.0, 1.0 - length((p - 0.5) * vec2(1.15, 0.72))), 0.32);
  float lamp = fract(sin(mod(u_frame, 1024.0) * 12.9898) * 43758.5453);
  float flicker = 1.0 - u_flicker * (0.35 + 0.65 * lamp);
  float glow = clamp(level * (0.34 + aperture * 1.35) * edge * flicker, 0.0, 1.0);
  vec3 tint = u_tint == 1 ? vec3(1.0, 0.16, 0.045)
    : u_tint == 2 ? vec3(1.0)
    : vec3(1.0, 0.43, 0.075);
  vec3 color = tint * glow + tint * glow * glow * 0.32;
  fragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`,gf=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},_f=U({name:`Baird Televisor`,func:(e,t=mf)=>{let n=gf(t.animSpeed,mf.animSpeed,13,60),r=cf(Number(t._frameIndex),n),i=t.tint===df?1:t.tint===ff?2:0,a=xt({source:e,width:e.width,height:e.height,key:`baird-televisor:v2`,fragmentShader:hf,uniformNames:[`u_frame`,`u_spotSize`,`u_bandwidth`,`u_wobble`,`u_syncDrift`,`u_flicker`,`u_originalAspect`,`u_tint`],setUniforms:(e,n)=>{e.uniform1f(n.u_frame,r),e.uniform1f(n.u_spotSize,gf(t.spotSize,mf.spotSize,.25,1.5)),e.uniform1f(n.u_bandwidth,gf(t.bandwidth,mf.bandwidth,.15,1)),e.uniform1f(n.u_wobble,gf(t.discWobble,mf.discWobble,0,1.5)),e.uniform1f(n.u_syncDrift,gf(t.syncDrift,mf.syncDrift,0,2)),e.uniform1f(n.u_flicker,gf(t.flicker,mf.flicker,0,.6)),e.uniform1i(n.u_originalAspect,t.originalAspect===!1?0:1),e.uniform1i(n.u_tint,i)}});return a?(J(`Baird Televisor`,`WebGL2`,`30 vertical lines at 12.5 pictures/s + neon Nipkow aperture`),a):e},optionTypes:pf,defaults:mf,options:mf,description:`Baird/BBC 30-line vertical mechanical television with a Nipkow-disc raster and modulated neon lamp`,requiresGL:!0,temporal:!0,autoAnimate:!0,autoAnimateFps:25}),vf=`COMPOSITE`,yf=`PALETTE_0`,bf=`PALETTE_1`,xf=`RGBI`,Sf={mode:{type:l,options:[{name:`Composite artifact color`,value:vf},{name:`320×200 cyan / magenta`,value:yf},{name:`320×200 red / green`,value:bf},{name:`RGBI 16-color`,value:xf}],default:vf,desc:`CGA output path: phase-sensitive television composite or legal direct-drive RGBI palettes`},hue:{type:P,range:[-180,180],step:1,default:0,desc:`Composite decoder reference phase; rotates artifact colors without changing the bitstream`},saturation:{type:P,range:[0,2],step:.05,default:1.15,desc:`NTSC chroma-demodulation gain for composite artifact colors`},monitorBandwidth:{type:P,range:[.2,1],step:.05,default:.58,desc:`Television luma/chroma bandwidth; lower values blend more adjacent carrier pixels`},blackLevel:{type:P,range:[-.2,.2],step:.01,default:0,desc:`Composite monitor setup and brightness offset`},scanlineStrength:{type:P,range:[0,.6],step:.02,default:.12,desc:`Darkening between the 200 active CGA raster rows`}},Cf={mode:Sf.mode.default,hue:Sf.hue.default,saturation:Sf.saturation.default,monitorBandwidth:Sf.monitorBandwidth.default,blackLevel:Sf.blackLevel.default,scanlineStrength:Sf.scanlineStrength.default},wf=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform int u_mode;
uniform float u_hue;
uniform float u_saturation;
uniform float u_bandwidth;
uniform float u_blackLevel;
uniform float u_scanlines;

vec3 sourceAt(float x, float y, float width) {
  return texture(u_source, vec2((clamp(x, 0.0, width - 1.0) + 0.5) / width, 1.0 - (clamp(y, 0.0, 199.0) + 0.5) / 200.0)).rgb;
}

vec3 rgbi(int index) {
  float intensity = (index & 8) != 0 ? 1.0 : 0.6667;
  vec3 color = vec3((index & 4) != 0 ? intensity : 0.0, (index & 2) != 0 ? intensity : 0.0, (index & 1) != 0 ? intensity : 0.0);
  if (index == 6) color.g *= 0.5;
  if (index == 8) color = vec3(0.3333);
  if (index == 7) color = vec3(0.6667);
  if (index == 15) color = vec3(1.0);
  return color;
}

vec3 nearestRgbi(vec3 source) {
  vec3 best = vec3(0.0);
  float bestError = 1e10;
  for (int index = 0; index < 16; index++) {
    vec3 candidate = rgbi(index);
    float error = dot(source - candidate, source - candidate);
    if (error < bestError) { bestError = error; best = candidate; }
  }
  return best;
}

vec3 nearestFour(vec3 source, int palette) {
  vec3 colors[4];
  colors[0] = vec3(0.0);
  if (palette == 0) {
    colors[1] = vec3(0.0, 0.67, 0.67);
    colors[2] = vec3(0.67, 0.0, 0.67);
  } else {
    colors[1] = vec3(0.0, 0.67, 0.0);
    colors[2] = vec3(0.67, 0.0, 0.0);
  }
  colors[3] = vec3(0.67);
  vec3 best = colors[0];
  float bestError = 1e10;
  for (int index = 0; index < 4; index++) {
    float error = dot(source - colors[index], source - colors[index]);
    if (error < bestError) { bestError = error; best = colors[index]; }
  }
  return best;
}

vec3 rgbToYiq(vec3 rgb) {
  return vec3(dot(rgb, vec3(0.299, 0.587, 0.114)), dot(rgb, vec3(0.596, -0.274, -0.322)), dot(rgb, vec3(0.211, -0.523, 0.312)));
}

// The four dots of a cell that come closest to its color, as bits.
int encodedCell(float macroX, float y) {
  vec3 source = sourceAt(macroX, y, 160.0);
  int bestPattern = 0;
  float bestError = 1e10;
  for (int pattern = 0; pattern < 16; pattern++) {
    float b0 = (pattern & 1) != 0 ? 1.0 : 0.0;
    float b1 = (pattern & 2) != 0 ? 1.0 : 0.0;
    float b2 = (pattern & 4) != 0 ? 1.0 : 0.0;
    float b3 = (pattern & 8) != 0 ? 1.0 : 0.0;
    float yy = (b0 + b1 + b2 + b3) * 0.25;
    float ii = (b0 - b2) * 0.22;
    float qq = (b1 - b3) * 0.22;
    vec3 candidate = clamp(vec3(
      yy + 0.956 * ii + 0.621 * qq,
      yy - 0.272 * ii - 0.647 * qq,
      yy - 1.106 * ii + 1.703 * qq
    ), 0.0, 1.0);
    float error = dot(source - candidate, source - candidate);
    if (error < bestError) { bestError = error; bestPattern = pattern; }
  }
  return bestPattern;
}

vec3 decodeComposite(float x, float y) {
  // The nine dots of the filter lie in three cells at most.
  float firstCell = floor((x - 4.0) / 4.0);
  int cells[3];
  for (int cell = 0; cell < 3; cell++) cells[cell] = encodedCell(firstCell + float(cell), y);
  float dots[9];
  for (int tap = 0; tap < 9; tap++) {
    float dotX = x + float(tap - 4);
    int cell = int(floor(dotX / 4.0) - firstCell);
    dots[tap] = (cells[cell] & (1 << int(mod(dotX, 4.0)))) != 0 ? 1.0 : 0.0;
  }
  float luma = 0.0;
  float weight = 0.0;
  float radius = mix(4.0, 1.0, u_bandwidth);
  for (int tap = -4; tap <= 4; tap++) {
    float w = max(0.0, radius + 1.0 - abs(float(tap)));
    luma += dots[tap + 4] * w;
    weight += w;
  }
  luma /= max(weight, 1.0);
  float i = 0.0;
  float q = 0.0;
  float chromaWeight = 0.0;
  for (int tap = -4; tap <= 4; tap++) {
    float w = max(0.0, 5.0 - abs(float(tap)));
    float phase = mod(floor(x + float(tap)), 4.0) * 1.5707963 + u_hue;
    float centered = dots[tap + 4] - luma;
    i += centered * cos(phase) * w;
    q += centered * sin(phase) * w;
    chromaWeight += w;
  }
  i = i / max(chromaWeight, 1.0) * 0.85 * u_saturation;
  q = q / max(chromaWeight, 1.0) * 0.85 * u_saturation;
  float yy = luma + u_blackLevel;
  return vec3(yy + 0.956 * i + 0.621 * q, yy - 0.272 * i - 0.647 * q, yy - 1.106 * i + 1.703 * q);
}

void main() {
  float jsX = floor(v_uv.x * u_res.x);
  float jsY = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  float rasterY = floor(jsY * 200.0 / u_res.y);
  vec3 color;
  if (u_mode == 0) {
    float rasterX = floor(jsX * 640.0 / u_res.x);
    color = decodeComposite(rasterX, rasterY);
  } else {
    float rasterX = floor(jsX * 320.0 / u_res.x);
    vec3 source = sourceAt(rasterX, rasterY, 320.0);
    color = u_mode == 3 ? nearestRgbi(source) : nearestFour(source, u_mode - 1);
  }
  float rowPhase = fract(jsY * 200.0 / u_res.y);
  color *= 1.0 - u_scanlines * (1.0 - smoothstep(0.0, 0.18, min(rowPhase, 1.0 - rowPhase)));
  fragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`,Tf=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},Ef=U({name:`CGA Composite`,func:(e,t=Cf)=>{let n=t.mode===yf?1:t.mode===bf?2:t.mode===xf?3:0,r=xt({source:e,width:e.width,height:e.height,key:`cga-composite:v1`,fragmentShader:wf,uniformNames:[`u_mode`,`u_hue`,`u_saturation`,`u_bandwidth`,`u_blackLevel`,`u_scanlines`],setUniforms:(e,r)=>{e.uniform1i(r.u_mode,n),e.uniform1f(r.u_hue,Tf(t.hue,Cf.hue,-180,180)*Math.PI/180),e.uniform1f(r.u_saturation,Tf(t.saturation,Cf.saturation,0,2)),e.uniform1f(r.u_bandwidth,Tf(t.monitorBandwidth,Cf.monitorBandwidth,.2,1)),e.uniform1f(r.u_blackLevel,Tf(t.blackLevel,Cf.blackLevel,-.2,.2)),e.uniform1f(r.u_scanlines,Tf(t.scanlineStrength,Cf.scanlineStrength,0,.6))}});return r?(J(`CGA Composite`,`WebGL2`,n===0?`640-carrier-pixel NTSC artifact decode`:`legal CGA direct-drive palette`),r):e},optionTypes:Sf,defaults:Cf,options:Cf,description:`IBM CGA graphics through legal RGBI palettes or a phase-sensitive NTSC composite artifact-color decoder`,requiresGL:!0}),ep=`RGBW`,tp={wheel:{type:l,options:[{name:`RGB wheel`,value:`RGB`},{name:`RGBW wheel`,value:ep}],default:`RGB`,desc:`Sequential illumination segments; a white segment raises brightness but dilutes saturation`},colorCycles:{type:P,range:[1,6],step:1,default:2,desc:`RGB sequences per video frame; more cycles reduce visible color breakup`},motionX:{type:P,range:[-40,40],step:.5,default:10,desc:`Horizontal eye, camera, or scene motion during one color sequence, in pixels`},motionY:{type:P,range:[-40,40],step:.5,default:-3,desc:`Vertical eye, camera, or scene motion during one color sequence, in pixels`},breakup:{type:P,range:[0,2],step:.05,default:1,desc:`Visibility of sequential red/green/blue subfield separation`},bitplaneSparkle:{type:P,range:[0,.35],step:.01,default:.035,desc:`Micromirror bit-plane contouring and deterministic temporal sparkle`},lensSoftness:{type:P,range:[0,2.5],step:.1,default:.45,desc:`Projection-lens blur applied across each color subfield`},animSpeed:{type:P,rate:!0,range:[24,120],step:1,default:60,desc:`Preview frame rate used to advance color-wheel and bit-plane phase`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Advance the sequential illumination and micromirror phase`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,Number(r.animSpeed)||60)}}},np={wheel:tp.wheel.default,colorCycles:tp.colorCycles.default,motionX:tp.motionX.default,motionY:tp.motionY.default,breakup:tp.breakup.default,bitplaneSparkle:tp.bitplaneSparkle.default,lensSoftness:tp.lensSoftness.default,animSpeed:tp.animSpeed.default},rp=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform vec2 u_redOffset;
uniform vec2 u_blueOffset;
uniform float u_breakup;
uniform float u_sparkle;
uniform float u_softness;
uniform float u_phase;
uniform int u_rgbw;

float hash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33 + u_phase * 0.017);
  return fract((p.x + p.y) * p.x);
}

vec3 sampleSoft(vec2 uv) {
  vec2 px = vec2(1.0) / u_res;
  vec3 center = texture(u_source, clamp(uv, vec2(0.0), vec2(1.0))).rgb;
  vec3 sides = texture(u_source, clamp(uv + vec2(px.x, 0.0), vec2(0.0), vec2(1.0))).rgb
    + texture(u_source, clamp(uv - vec2(px.x, 0.0), vec2(0.0), vec2(1.0))).rgb
    + texture(u_source, clamp(uv + vec2(0.0, px.y), vec2(0.0), vec2(1.0))).rgb
    + texture(u_source, clamp(uv - vec2(0.0, px.y), vec2(0.0), vec2(1.0))).rgb;
  return mix(center, sides * 0.25, clamp(u_softness / 2.5, 0.0, 1.0));
}

void main() {
  vec2 redUv = v_uv + vec2(u_redOffset.x, -u_redOffset.y) / u_res * u_breakup;
  vec2 blueUv = v_uv + vec2(u_blueOffset.x, -u_blueOffset.y) / u_res * u_breakup;
  vec3 middle = sampleSoft(v_uv);
  vec3 separated = vec3(sampleSoft(redUv).r, middle.g, sampleSoft(blueUv).b);
  if (u_rgbw == 1) {
    float whiteSegment = min(min(middle.r, middle.g), middle.b);
    separated = mix(separated, vec3(whiteSegment) + separated * 0.78, 0.22);
  }
  vec2 pixel = floor(vec2(v_uv.x * u_res.x, v_uv.y * u_res.y));
  float bitBand = floor(max(max(separated.r, separated.g), separated.b) * 16.0) / 16.0;
  float sparkle = (hash(pixel + floor(u_phase)) - 0.5) * u_sparkle * (0.35 + bitBand);
  separated += sparkle;
  fragColor = vec4(clamp(separated, 0.0, 1.0), 1.0);
}
`,ip=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},ap=U({name:`DLP Color Wheel`,func:(e,t=np)=>{let n=Math.round(ip(t.colorCycles,np.colorCycles,1,6)),r=lf(ip(t.motionX,np.motionX,-40,40),ip(t.motionY,np.motionY,-40,40),n),i=ip(t._frameIndex,0,0,2**53-1),a=xt({source:e,width:e.width,height:e.height,key:`dlp-color-wheel:v1`,fragmentShader:rp,uniformNames:[`u_redOffset`,`u_blueOffset`,`u_breakup`,`u_sparkle`,`u_softness`,`u_phase`,`u_rgbw`],setUniforms:(e,n)=>{e.uniform2f(n.u_redOffset,r.red.x,r.red.y),e.uniform2f(n.u_blueOffset,r.blue.x,r.blue.y),e.uniform1f(n.u_breakup,ip(t.breakup,np.breakup,0,2)),e.uniform1f(n.u_sparkle,ip(t.bitplaneSparkle,np.bitplaneSparkle,0,.35)),e.uniform1f(n.u_softness,ip(t.lensSoftness,np.lensSoftness,0,2.5)),e.uniform1f(n.u_phase,i%256),e.uniform1i(n.u_rgbw,+(t.wheel===ep))}});return a?(J(`DLP Color Wheel`,`WebGL2`,`${n}x ${t.wheel===ep?`RGBW`:`RGB`} sequential illumination`),a):e},optionTypes:tp,defaults:np,options:np,description:`Single-chip DLP projection with sequential color fields, motion breakup, micromirror bit planes, and lens softness`,requiresGL:!0,temporal:!0,autoAnimate:!0,autoAnimateFps:60}),op=yt({name:`Chroma key`,description:`Key out a screen color with feathered alpha and spill suppression`,optionTypes:{keyColor:{type:B,default:[0,255,0,255],desc:`Screen color to remove`},tolerance:{type:P,range:[0,1],step:.005,default:.15,desc:`Distance from the key in chroma`},feather:{type:P,range:[0,.5],step:.005,default:.08,desc:`Soften the matte edge`},spill:{type:P,range:[0,1],step:.01,default:.5,desc:`Reduce the screen tint at the edge`},invert:{type:X,default:!1,desc:`Keep the keyed area instead`}},shader:`vec2 chroma(vec3 c){return (c.rb-lum(c))*vec2(0.635,0.539);}
 vec3 shade(vec2 p){
   vec4 pixel=raw(p);
   float d=distance(chroma(pixel.rgb),chroma(u_keyColor));
   float keep=smoothstep(u_tolerance,u_tolerance+max(0.0001,u_feather),d);
   seen=pixel.a*(u_invert>0.5?1.0-keep:keep);
   vec3 axis=u_keyColor-lum(u_keyColor);
   float tint=max(0.0,dot(pixel.rgb-lum(pixel.rgb),axis))/max(0.0001,dot(axis,axis));
   return pixel.rgb-axis*tint*u_spill*(1.0-keep)*(1.0-u_invert);
 }`}),sp={Wave:`// knob1: Bend
// knob2: Speed
vec3 shade(vec2 p) {
  p.x += sin(p.y * 0.05 + u_time * 6.0 * u_knob2) * 40.0 * u_knob1;
  return src(p);
}`,"Beat ink":`// tint: Ink
// knob1: Depth
vec3 shade(vec2 p) {
  float edge = noise(p / 32.0 + u_bar);
  return mix(src(p), u_tint, edge * u_knob1 * (0.4 + 0.6 * max(u_bass, fract(u_beats))));
}`,Trails:`// knob1: Trail length
// knob2: Drift
vec3 shade(vec2 p) {
  return mix(src(p), previous(p - vec2(u_knob2 * 6.0, 0.0)), u_knob1 * 0.95);
}`},cp=new Set(Object.values(sp));function lp(e){return Object.fromEntries([...e.slice(0,16384).matchAll(/^[ \t]*\/\/ *(knob[1-4]|tint|accent) *: *([^\n]{1,40})$/gm)].map(e=>[e[1],e[2].trim()]))}function up(e){return(e instanceof Error?e.message:String(e)).split(`--- src ---`)[0].slice(0,512).replace(/(?:ERROR: *)?\d+:(\d+):/g,`Line $1:`)}function dp(e){if(e.length>16384)throw Error(`Shader exceeds 16384 characters`);e=e.replace(/\r\n?/g,`
`);let t=e.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,e=>e.replace(/[^\n]/g,` `)),n=/[#\\]|\b(for|while|do|discard|uniform|layout)\b/.exec(t);if(n)throw Error(`Line `+t.slice(0,n.index).split(`
`).length+`: no loops, directives, discard or extra uniforms`);let r=/\bvoid\s+mainImage\s*\(/.test(t);return`vec3 previous(vec2 p){return texture(u_flow,clamp(p/u_res,0.0,1.0)).rgb;}
#define u_progress u_knob1
${r?`#define iTime u_time
#define iResolution vec3(u_res,1.0)
#define iChannel0 u_source`:``}
#line 1
${e}
${r?`vec3 shade(vec2 p){vec4 c=vec4(0.); mainImage(c,vec2(p.x,u_res.y-p.y));return c.rgb;}`:``}`}var fp={type:P,range:[0,1],step:.01,default:.5,desc:`Shader control from zero to one`},pp={type:P,range:[-180,180],step:1,default:0,desc:`Rotate the selected color in degrees. Map or animate this range to vary its hue.`};function mp(e,t){if(!Array.isArray(e)||e.length<3||!e.every(Number.isFinite)||typeof t!=`number`||!Number.isFinite(t)||!t)return e;let n=t*Math.PI/180,r=Math.cos(n),i=Math.sin(n)/Math.sqrt(3),a=(e[0]+e[1]+e[2])/3,o=t=>Math.round(Math.max(0,Math.min(255,a+r*(e[t]-a)+i*(e[(t+2)%3]-e[(t+1)%3]))));return[o(0),o(1),o(2),e[3]??255]}var hp=`Write vec3 shade(vec2 p) in pixels from the top left. Use src(p), previous(p), noise(p), u_res, u_time in seconds, u_beats, u_bar, u_knob1 to u_knob4 and vec3 u_tint and u_accent. Name a knob with // knob1: Depth or // tint: Sky. Map tintHue or accentHue for color sweeps. Single pass, no loops or directives. Signals use u_ followed by `+bt.join(`, `)+`.`,gp=yt({name:`Custom shader`,description:hp,animated:!0,clock:!0,shader:dp,table:(e,t)=>{if(!/\b(previous|u_flow)\b/.test(String(t.shader)))return;let n=t._prevOutput;if(n instanceof Uint8ClampedArray&&n.length===e.width*e.height*4)return{width:e.width,height:e.height,data:new Uint8Array(n.buffer,n.byteOffset,n.length)};let r=e.getContext(`2d`).getImageData(0,0,e.width,e.height).data;return{width:e.width,height:e.height,data:new Uint8Array(r.buffer)}},optionTypes:{shader:{type:ne,default:sp.Wave,desc:hp},knob1:fp,knob2:fp,knob3:fp,knob4:fp,tint:{type:B,default:[255,120,42,255],desc:`First shader color`},tintHue:pp,accent:{type:B,default:[43,174,255,255],desc:`Second shader color`},accentHue:pp}}),_p={...gp,history:{prevOutput:!0},func(e,t=gp.defaults){let n=t.shader??sp.Wave;if(typeof n!=`string`)return e;if(typeof document<`u`&&!cp.has(n))throw Error(`Custom shaders require worker support`);try{return gp.func(e,{...t,shader:n,tint:mp(t.tint??gp.defaults.tint,t.tintHue),accent:mp(t.accent??gp.defaults.accent,t.accentHue)})}catch(e){throw e instanceof Error&&e.message===`Graphics context interrupted`?e:Error(`Custom shader: `+up(e))}}},vp={brightness:{type:P,range:[-255,255],step:1,default:0,desc:`Additive brightness offset applied to all channels`},contrast:{type:P,range:[-40,40],step:.1,default:0,desc:`Contrast adjustment — positive increases, negative decreases`},exposure:{type:P,range:[-4,4],step:.1,default:1,desc:`Exposure multiplier applied before contrast`},gamma:{type:P,range:[-1.5,7.5],step:.1,default:1,desc:`Gamma correction curve (>1 brightens midtones, <1 darkens)`},highPrecision:{type:X,default:!1,label:`High precision`,desc:`Keep floating-point precision through following Brightness/Contrast, Grayscale and RGB Invert steps in one GPU pass. Stops at masks, branches, reduced resolution or palette changes.`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},yp={highPrecision:!1,brightness:vp.brightness.default,contrast:vp.contrast.default,exposure:vp.exposure.default,gamma:vp.gamma.default,palette:{...vp.palette.default,options:{levels:256}}},bp=U({name:`Brightness/Contrast`,func:(e,t)=>me(e,t??yp),optionTypes:vp,options:yp,defaults:yp,requiresGL:!0,colorOperation:e=>Z(e.palette)?{kind:`adjust`,brightness:Number(e.brightness??0),contrast:Number(e.contrast??0),gamma:Number(e.gamma??1),exposure:Number(e.exposure??1),highPrecision:e.highPrecision===!0}:void 0}),xp=yt({name:`Depth Map`,description:`Guesses how near everything is from its outlines, and shows near as bright`,shape:!0,optionTypes:{show:{type:l,options:[{name:`Near is bright`,value:`NEAR`},{name:`Far is bright`,value:`FAR`},{name:`Heat colors`,value:`HEAT`,desc:`From blue for far to yellow for near.`}],default:`NEAR`,desc:`How the depth is drawn`},contrast:{type:P,range:[.5,4],step:.1,default:1.9,desc:`How far apart near and far are`},middle:{type:P,range:[0,1],step:.01,default:.37,desc:`The depth that becomes middle gray`},detail:{type:P,range:[0,1],step:.05,default:.15,desc:`How much of the fine texture stands out as well`},layers:{type:P,range:[0,16],step:1,default:0,desc:`Cuts the depth into this many flat layers, as for paper cut-outs. 0 is smooth`}},shader:`
vec3 shade(vec2 p) {
  float s = max(2.0, min(u_res.x, u_res.y) / 90.0);
  float d = nearAt(p) + u_detail * 0.6 * (lum(src(p)) - lum(area(p, s)));
  d = clamp((d - u_middle) * u_contrast + 0.5, 0.0, 1.0);
  if (u_layers >= 1.5) d = min(floor(d * u_layers), u_layers - 1.0) / (u_layers - 1.0);
  if (u_show < 0.5) return vec3(d);
  if (u_show < 1.5) return vec3(1.0 - d);
  return clamp(vec3(1.6 * d - 0.15 + 0.35 * sin(d * PI), d * d * 1.05, 0.35 + 0.75 * sin(d * PI * 1.3) - 0.5 * d), 0.0, 1.0);
}`}),Sp=U(xp),Cp=.02,wp=`
vec3 dl_pickLevel(vec3 srgb, vec3 threshold, vec3 levels, bool linearLight) {
  vec3 steps = max(levels - 1.0, vec3(1.0));
  vec3 s = clamp(srgb, 0.0, 1.0);
  vec3 lo = min(floor(s * steps + 1e-4), steps - 1.0);
  vec3 a = lo / steps;
  vec3 b = (lo + 1.0) / steps;
  vec3 f = s * steps - lo;
  if (linearLight) {
    vec3 la = oc_srgbToLinear(a);
    f = (oc_srgbToLinear(s) - la) / (oc_srgbToLinear(b) - la);
  }
  return mix(a, b, step(threshold, f));
}
`,Tp=(e,t,n,r)=>{let i=Math.max(1,n-1),a=Math.max(0,Math.min(1,e)),o=Math.min(Math.floor(a*i+1e-4),i-1),s=o/i,c=(o+1)/i;return(r?(Tc(a)-Tc(s))/(Tc(c)-Tc(s)):a*i-o)>=t?c:s},Ep=`
uniform vec3 u_ditherColors[256];
uniform int  u_ditherCount;
vec3 dl_pickColor(vec3 srgb, float threshold, bool linearLight) {
  vec3 p = linearLight ? oc_srgbToLinear(srgb) : srgb;
  vec3 first = vec3(0.0);
  vec3 firstOut = vec3(0.0);
  float best = 1e9;
  for (int i = 0; i < u_ditherCount; i++) {
    vec3 c = linearLight ? oc_srgbToLinear(u_ditherColors[i]) : u_ditherColors[i];
    vec3 d = p - c;
    float dist = dot(d, d);
    if (dist < best) { best = dist; first = c; firstOut = u_ditherColors[i]; }
  }
  vec3 secondOut = firstOut;
  float share = 0.0;
  best = 1e9;
  for (int i = 0; i < u_ditherCount; i++) {
    vec3 c = linearLight ? oc_srgbToLinear(u_ditherColors[i]) : u_ditherColors[i];
    vec3 axis = c - first;
    float len2 = dot(axis, axis);
    if (len2 < 1e-8) continue;
    float t = clamp(dot(p - first, axis) / len2, 0.0, 1.0);
    vec3 d = p - first - axis * t;
    float cost = dot(d, d) + ${Cp} * t * (1.0 - t) * len2;
    if (cost < best) { best = cost; secondOut = u_ditherColors[i]; share = t; }
  }
  return share > threshold ? secondOut : firstOut;
}
`,em=[`u_ditherColors[0]`,`u_ditherCount`],tm=e=>{let t=e?.options?.colors;return Array.isArray(t)&&t.length>0?Ce(t,256):null},nm=(e,t,n)=>{if(e.uniform1i(t.u_ditherCount,n?.length??0),!n)return;let r=new Float32Array(n.length*3);n.forEach((e,t)=>{for(let n=0;n<3;n++)r[t*3+n]=(e[n]??0)/255}),e.uniform3fv(t[`u_ditherColors[0]`],r)},rm=(e,t,n,r)=>{let i=e=>r?Tc(e):e,a=e.map(i),o=n.map(e=>e.slice(0,3).map(e=>i(e/255))),s=e=>e[0]*e[0]+e[1]*e[1]+e[2]*e[2],c=0,l=1/0;o.forEach((e,t)=>{let n=s(a.map((t,n)=>t-e[n]));n<l&&(l=n,c=t)});let u=c,d=0;l=1/0;let f=o[c];return o.forEach((e,t)=>{let n=e.map((e,t)=>e-f[t]),r=s(n);if(r<1e-8)return;let i=n.reduce((e,t,n)=>e+t*(a[n]-f[n]),0),o=Math.max(0,Math.min(1,i/r)),c=s(a.map((e,t)=>e-f[t]-n[t]*o))+Cp*o*(1-o)*r;c<l&&(l=c,u=t,d=o)}),n[d>t?u:c]},im={CONSUMER_525:`CONSUMER_525`,CONSUMER_625:`CONSUMER_625`,ARCADE_240P:`ARCADE_240P`,APERTURE_GRILLE:`APERTURE_GRILLE`,BROADCAST:`BROADCAST`,CUSTOM:`CUSTOM`},am=Object.freeze({red:1,green:.06,blue:.022}),om={[im.CONSUMER_525]:{visibleScanlines:240,interlaced:!0,mask:`HEX_GAP`,overscan:.035,curvature:.1,beamMinSigma:.18,beamMaxSigma:.42,cornerFocus:.12,damperWires:0,phosphorT10Ms:am},[im.CONSUMER_625]:{visibleScanlines:288,interlaced:!0,mask:`TILED`,overscan:.035,curvature:.1,beamMinSigma:.18,beamMaxSigma:.42,cornerFocus:.12,damperWires:0,phosphorT10Ms:am},[im.ARCADE_240P]:{visibleScanlines:240,interlaced:!1,mask:`TILED`,overscan:.025,curvature:.08,beamMinSigma:.16,beamMaxSigma:.39,cornerFocus:.1,damperWires:0,phosphorT10Ms:am},[im.APERTURE_GRILLE]:{visibleScanlines:480,interlaced:!1,mask:`VERTICAL`,overscan:.01,curvature:.025,beamMinSigma:.24,beamMaxSigma:.46,cornerFocus:.06,damperWires:2,phosphorT10Ms:am},[im.BROADCAST]:{visibleScanlines:480,interlaced:!0,mask:`LADDER`,overscan:.07,curvature:.045,beamMinSigma:.22,beamMaxSigma:.44,cornerFocus:.055,damperWires:0,phosphorT10Ms:am},[im.CUSTOM]:{visibleScanlines:240,interlaced:!1,mask:`HEX_GAP`,overscan:0,curvature:0,beamMinSigma:.18,beamMaxSigma:.42,cornerFocus:0,damperWires:0,phosphorT10Ms:am}},sm=e=>{let t=om[String(e)]??om[im.CUSTOM];return{...t,phosphorT10Ms:{...t.phosphorT10Ms}}},cm=(e,t,n)=>{let r=String(e),i=r===im.CUSTOM?t:(om[r]??om[im.CUSTOM]).visibleScanlines;return Math.max(1,Math.min(Math.max(1,Math.round(n)),Math.round(Number.isFinite(i)?i:240)))},lm=(e,t,n)=>e===t?n:e,um=(e,t)=>{if(!Number.isFinite(e)||e<=0)return 0;let n=10**(-(1e3/(Number.isFinite(t)&&t>0?t:60))/e);return n<2**-52?0:n},dm={MANUAL:`MANUAL`,MOTION:`MOTION`,FLOW:`FLOW`,SCENE_CUT:`SCENE_CUT`,LUMA_SPIKE:`LUMA_SPIKE`},fm=-1/0,pm=-1/0,mm=-1/0,hm=!1,gm=-1/0,_m=dm.MANUAL,vm=(e,t,n)=>{if(!t||t.length!==e.length)return 0;let r=Math.max(1,e.length/4),i=Math.max(1,Math.floor(r/2048)),a=0,o=0;for(let s=0;s<r;s+=i){let r=s*4;if(n===dm.LUMA_SPIKE||n===dm.SCENE_CUT){let i=(e[r]*.2126+e[r+1]*.7152+e[r+2]*.0722-(t[r]*.2126+t[r+1]*.7152+t[r+2]*.0722))/255;a+=n===dm.SCENE_CUT?Math.abs(i):i}else a+=(Math.abs(e[r]-t[r])+Math.abs(e[r+1]-t[r+1])+Math.abs(e[r+2]-t[r+2]))/765;o+=1}return o>0?a/o:0},ym=(e,t,n,r,i)=>{if(!t||t.length!==e.length)return 0;let a=Math.max(6,Math.min(20,Math.round(Math.min(n,r)/18)||6)),o=Math.max(2,Math.min(8,Math.round(a*.45))),{vectors:s}=ae({current:e,previous:t,width:n,height:r,cellSize:a,stride:a*2,searchRadius:o,mode:E.LUMA},18,i),c=s.reduce((e,{motionStrength:t,confidence:n})=>e+t*(.35+n*.65),0);return s.length>0?c/s.length:0},bm=(e,t,n)=>{fm=e,pm=e+t,mm=e+n},xm={intensity:{type:P,range:[.25,2.5],step:.05,default:1,desc:`Overall strength of the degauss pulse envelope`},warp:{type:P,range:[0,2],step:.05,default:1,desc:`Raster bending and ring-wave distortion amount`},misconvergence:{type:P,range:[0,2],step:.05,default:1,desc:`RGB channel separation during the magnetic wobble`},hueShimmer:{type:P,range:[0,2],step:.05,default:1,desc:`Rainbow phosphor mislanding from the changing field`},flash:{type:P,range:[0,2],step:.05,default:.9,desc:`Brightness pulse riding on top of the degauss sweep`},triggerMode:{type:l,options:[{name:`Manual`,value:dm.MANUAL,desc:`Only when you press the button.`},{name:`Motion threshold`,value:dm.MOTION,desc:`When enough changes between frames.`},{name:`Flow`,value:dm.FLOW,desc:`When things move across the picture.`},{name:`Scene cut`,value:dm.SCENE_CUT,desc:`When the picture differs from the last second.`},{name:`Luma spike`,value:dm.LUMA_SPIKE,desc:`When the picture suddenly gets brighter.`}],default:dm.MANUAL,desc:`Choose whether the pulse is manual or auto-triggers from source motion and luminance changes`},triggerThreshold:{type:P,range:[.01,1],step:.01,default:.18,desc:`Minimum sampled source energy required to fire an automatic degauss pulse`},cooldownFrames:{type:P,range:[0,180],step:1,default:36,desc:`Minimum wait after a pulse before auto-triggering again`},duration:{type:P,range:[12,90],step:1,default:45,desc:`Length of the degauss decay in rendered frames`},degauss:{type:vr,label:`Degauss`,desc:`Trigger one bounded magnetic degauss pulse`,action:(e,t,n,r)=>{hm=!0,e.triggerBurst(t,Math.max(6,Math.round(r.duration||45)),20)}},palette:{type:Y,default:N,desc:`Optional output palette quantization`}},Sm={intensity:xm.intensity.default,warp:xm.warp.default,misconvergence:xm.misconvergence.default,hueShimmer:xm.hueShimmer.default,flash:xm.flash.default,triggerMode:xm.triggerMode.default,triggerThreshold:xm.triggerThreshold.default,cooldownFrames:xm.cooldownFrames.default,duration:xm.duration.default,palette:{...xm.palette.default,options:{levels:256}}},Cm=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_resolution;
uniform float u_age;
uniform float u_envelope;
uniform float u_decay;
uniform float u_warp;
uniform float u_misconvergence;
uniform float u_hueShimmer;
uniform float u_flashAmount;
uniform vec2  u_baseWobble;
uniform int   u_paletteLevels;

${v}

vec3 readChannel(vec2 px) {
  vec2 snapped = clamp(floor(px) + 0.5, vec2(0.5), u_resolution - vec2(0.5));
  return texture(u_source, snapped / u_resolution).rgb * 255.0;
}

vec3 rotateHue(vec3 c, float angle) {
  float cs = cos(angle);
  float sn = sin(angle);
  float r = c.r * (0.213 + 0.787 * cs - 0.213 * sn)
          + c.g * (0.715 - 0.715 * cs - 0.715 * sn)
          + c.b * (0.072 - 0.072 * cs + 0.928 * sn);
  float g = c.r * (0.213 - 0.213 * cs + 0.143 * sn)
          + c.g * (0.715 + 0.285 * cs + 0.140 * sn)
          + c.b * (0.072 - 0.072 * cs - 0.283 * sn);
  float b = c.r * (0.213 - 0.213 * cs - 0.787 * sn)
          + c.g * (0.715 - 0.715 * cs + 0.715 * sn)
          + c.b * (0.072 + 0.928 * cs + 0.072 * sn);
  return clamp(vec3(r, g, b), 0.0, 255.0);
}

void main() {
  vec2 px = v_uv * u_resolution;
  float x = px.x;
  float y = px.y;
  vec2 center = u_resolution * 0.5;
  float dx = (x - center.x) / max(1.0, center.x);
  float dy = (y - center.y) / max(1.0, center.y);
  float radial = sqrt(dx * dx + dy * dy);

  float ring = sin(radial * 18.0 - u_age * 1.85) * u_envelope * u_warp * min(u_resolution.x, u_resolution.y) * 0.04;
  float sweepX = sin(y / max(1.0, u_resolution.y) * 3.14159265 * (2.8 + u_age * 0.12) + u_age * 1.9)
               * u_envelope * u_warp * u_resolution.x * 0.045;
  float sweepY = sin(x / max(1.0, u_resolution.x) * 3.14159265 * (3.5 + u_age * 0.08) + u_age * 2.7)
               * u_envelope * u_warp * u_resolution.y * 0.024;

  vec2 src = vec2(x + sweepX + dx * ring, y + sweepY + dy * ring * 0.7);
  // Match the JS path: pixels mapping outside the frame collapse to black.
  if (src.x < 0.0 || src.x >= u_resolution.x || src.y < 0.0 || src.y >= u_resolution.y) {
    fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  float channelOffset = u_misconvergence * u_envelope * (2.0 + radial * 6.0);
  vec2 wob = u_baseWobble * (0.3 + radial * 0.7);

  vec3 r = readChannel(vec2(src.x + dx * channelOffset + wob.x, src.y + dy * channelOffset * 0.35 + wob.y));
  vec3 g = readChannel(vec2(src.x + wob.x * 0.18, src.y + wob.y * 0.22));
  vec3 b = readChannel(vec2(src.x - dx * channelOffset - wob.x * 0.7, src.y - dy * channelOffset * 0.35 - wob.y * 0.7));

  vec3 rgb = vec3(r.r, g.g, b.b);
  float hueAngle = u_hueShimmer * u_envelope * 3.14159265 * 1.35
                 * sin(dx * 2.7 + u_age * 1.25)
                 * cos(dy * 2.1 + u_age * 0.92);
  rgb = rotateHue(rgb, hueAngle);

  float edgeDarken = 1.0 - min(0.22, radial * radial * u_envelope * 0.2);
  vec3 lit = clamp(rgb * u_flashAmount * edgeDarken, 0.0, 255.0);
  if (u_paletteLevels >= 2 && u_paletteLevels < 256) {
    lit = applyNearestLevelsRGB(lit, u_paletteLevels);
  }
  fragColor = vec4(lit / 255.0, 1.0);
}
`,wm=null,Tm=U({history:{prevInput:!0,ema:!0},name:`CRT Degauss`,func:(e,t=Sm)=>{let{intensity:n=Sm.intensity,warp:r=Sm.warp,misconvergence:i=Sm.misconvergence,hueShimmer:a=Sm.hueShimmer,flash:s=Sm.flash,triggerMode:c=Sm.triggerMode,triggerThreshold:l=Sm.triggerThreshold,cooldownFrames:u=Sm.cooldownFrames,duration:d=Sm.duration,palette:f=Sm.palette}=t,p=Number(t._frameIndex??0),m=!!t._isAnimating,h=t._prevInput??null,g=t._ema??null,_=e.width,v=e.height,b=Math.max(6,Math.round(d||45));if((p<=gm||c!==_m)&&(mm=pm=fm=-1/0,hm=!1),_m=c,!m&&!hm)return pm=fm=-1/0,gm=p,H(e,!0);if(hm)bm(p,b,Math.round(u||0)),hm=!1;else if(c!==dm.MANUAL&&p>=mm){let n=e.getContext(`2d`);if(n){let e=n.getImageData(0,0,_,v).data,r=c===dm.MOTION||c===dm.FLOW?h:g;(c===dm.FLOW?ym(e,h,_,v,t._webglAcceleration!==!1):vm(e,r,c))>=l&&bm(p,b,Math.round(u||0))}}if(gm=p,!(p>=fm&&p<pm))return H(e,!0);let x=L();if(!x)return ie(_,v);let{gl:S,canvas:C}=x,w=p-fm,E=1-w/Math.max(1,b-1),D=Math.max(0,E*E*n),ee=Math.sin(w*1.7)*D*_*.05+Math.sin(w*4.1)*D*E*_*.025,O=Math.cos(w*2.3)*D*v*.035+Math.cos(w*5.7)*D*E*v*.018,te=1+s*D*(.4+.8*Math.abs(Math.sin(w*.8))),k=f.options,A=f===Sm.palette||f.name===`nearest`,j=A?k?.levels??256:256,M=(e=>wm||=o(e,Cm,[`u_source`,`u_resolution`,`u_age`,`u_envelope`,`u_decay`,`u_warp`,`u_misconvergence`,`u_hueShimmer`,`u_flashAmount`,`u_baseWobble`,`u_paletteLevels`]))(S),ne=I(S);q(C,_,v);let N=K(S,`crtDegauss:source`,_,v);G(S,N,e),y(S,null,_,v,M,()=>{S.activeTexture(S.TEXTURE0),S.bindTexture(S.TEXTURE_2D,N.tex),S.uniform1i(M.uniforms.u_source,0),S.uniform2f(M.uniforms.u_resolution,_,v),S.uniform1f(M.uniforms.u_age,w),S.uniform1f(M.uniforms.u_envelope,D),S.uniform1f(M.uniforms.u_decay,E),S.uniform1f(M.uniforms.u_warp,r),S.uniform1f(M.uniforms.u_misconvergence,i),S.uniform1f(M.uniforms.u_hueShimmer,a),S.uniform1f(M.uniforms.u_flashAmount,te),S.uniform2f(M.uniforms.u_baseWobble,ee,O),S.uniform1i(M.uniforms.u_paletteLevels,Math.max(1,Math.min(256,Math.round(j))))},ne);let re=V(C,_,v);if(!re)return ie(_,v);let ae=A||Z(f),oe=ae?re:T(re,_,v,f,t._wasmAcceleration!==!1)||re;return J(`CRT Degauss`,`WebGL2`,`age=${w}/${b}${ae?``:`+palettePass`}`),oe},options:Sm,optionTypes:xm,defaults:Sm,autoAnimate:!0,autoAnimateFps:20,description:`A decaying CRT degauss pulse with raster wobble, RGB mislanding, rainbow shimmer, and a bright magnetic flash`,temporal:!0,requiresGL:!0}),Em=`AXIAL`,eh=`INDEPENDENT`,th={mode:{type:l,options:[{name:`Axial (angle + radial)`,value:Em},{name:`Per-channel`,value:eh}],default:Em,desc:`Aberration model — axial or manual per-channel offsets`},strength:{type:P,range:[0,50],step:.5,default:8,desc:`Overall aberration intensity`},angle:{type:P,range:[-180,180],step:1,default:0,desc:`Direction of color fringing in degrees`},radial:{type:X,default:!0,desc:`Increase fringing toward image edges`},rOffsetX:{type:P,range:[-50,50],step:.5,default:-8,desc:`Red channel horizontal offset`},rOffsetY:{type:P,range:[-50,50],step:.5,default:0,desc:`Red channel vertical offset`},gOffsetX:{type:P,range:[-50,50],step:.5,default:0,desc:`Green channel horizontal offset`},gOffsetY:{type:P,range:[-50,50],step:.5,default:0,desc:`Green channel vertical offset`},bOffsetX:{type:P,range:[-50,50],step:.5,default:8,desc:`Blue channel horizontal offset`},bOffsetY:{type:P,range:[-50,50],step:.5,default:0,desc:`Blue channel vertical offset`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},nh={mode:th.mode.default,strength:th.strength.default,angle:th.angle.default,radial:th.radial.default,rOffsetX:th.rOffsetX.default,rOffsetY:th.rOffsetY.default,gOffsetX:th.gOffsetX.default,gOffsetY:th.gOffsetY.default,bOffsetX:th.bOffsetX.default,bOffsetY:th.bOffsetY.default,palette:{...th.palette.default,options:{levels:256}}},rh=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_mode;         // 0 AXIAL, 1 INDEPENDENT
uniform float u_strength;
uniform float u_dx;           // cos(angle)
uniform float u_dy;           // sin(angle)
uniform int   u_radial;
uniform vec2  u_rOffset;
uniform vec2  u_gOffset;
uniform vec2  u_bOffset;
uniform float u_levels;

vec3 samplePx(float sx, float sy) {
  return texture(u_source, vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y)).rgb;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float rx, ry, gx, gy, bx, by;
  if (u_mode == 1) {
    rx = x + u_rOffset.x; ry = y + u_rOffset.y;
    gx = x + u_gOffset.x; gy = y + u_gOffset.y;
    bx = x + u_bOffset.x; by = y + u_bOffset.y;
  } else {
    float distFactor = 1.0;
    if (u_radial == 1) {
      float cx = u_res.x * 0.5;
      float cy = u_res.y * 0.5;
      float maxDist = sqrt(cx * cx + cy * cy);
      float ddx = x - cx;
      float ddy = y - cy;
      distFactor = sqrt(ddx * ddx + ddy * ddy) / maxDist;
    }
    float offset = u_strength * distFactor;
    rx = x - u_dx * offset; ry = y - u_dy * offset;
    gx = x;                 gy = y;
    bx = x + u_dx * offset; by = y + u_dy * offset;
  }

  float r = samplePx(rx, ry).r;
  float g = samplePx(gx, gy).g;
  float b = samplePx(bx, by).b;

  vec3 rgb = vec3(r, g, b);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  // Alpha from the centre pixel, matching the CPU reference.
  float a = texture(u_source, vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y)).a;
  fragColor = vec4(clamp(rgb, 0.0, 1.0), a);
}
`,ih=null,ah=U({name:`Chromatic aberration`,func:(e,t=nh)=>{let{mode:n,strength:r,angle:i,radial:a,rOffsetX:s,rOffsetY:c,gOffsetX:l,gOffsetY:u,bOffsetX:d,bOffsetY:f,palette:p}=t,m=e.width,g=e.height,_=i*Math.PI/180,v=Math.cos(_),b=Math.sin(_);if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:i,canvas:h}=t,_=(e=>ih||={ca:o(e,rh,[`u_source`,`u_res`,`u_mode`,`u_strength`,`u_dx`,`u_dy`,`u_radial`,`u_rOffset`,`u_gOffset`,`u_bOffset`,`u_levels`])})(i),x=I(i);q(h,m,g);let S=K(i,`chromaticAberration:source`,m,g);G(i,S,e),y(i,null,m,g,_.ca,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,S.tex),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.uniform1i(_.ca.uniforms.u_source,0),i.uniform2f(_.ca.uniforms.u_res,m,g),i.uniform1i(_.ca.uniforms.u_mode,+(n===eh)),i.uniform1f(_.ca.uniforms.u_strength,r),i.uniform1f(_.ca.uniforms.u_dx,v),i.uniform1f(_.ca.uniforms.u_dy,b),i.uniform1i(_.ca.uniforms.u_radial,+!!a),i.uniform2f(_.ca.uniforms.u_rOffset,s,c),i.uniform2f(_.ca.uniforms.u_gOffset,l,u),i.uniform2f(_.ca.uniforms.u_bOffset,d,f);let e=Z(p),t=p.options;i.uniform1f(_.ca.uniforms.u_levels,e?t?.levels??256:256)},x);let C=V(h,m,g);if(C){let e=Z(p),t=e?C:T(C,m,g,p);if(t)return J(`Chromatic aberration`,`WebGL2`,`${n} strength=${r}${e?``:`+palettePass`}`),t}}}h(`Chromatic aberration`,!1,`fallback JS`);let x=H(e,!1),S=e.getContext(`2d`),C=x.getContext(`2d`);if(!S||!C)return e;let w=S.getImageData(0,0,m,g).data,E=m/2,D=g/2,ee=Math.sqrt(E*E+D*D),O=new Uint8ClampedArray(w.length),te=[0,0,0,0];for(let e=0;e<m;e+=1)for(let t=0;t<g;t+=1){let i=z(e,t,m),o,h,_,y,x,S;if(n===eh)o=e+s,h=t+c,_=e+l,y=t+u,x=e+d,S=t+f;else{let n=1;if(a){let r=e-E,i=t-D;n=Math.sqrt(r*r+i*i)/ee}let i=r*n;o=e-v*i,h=t-b*i,_=e,y=t,x=e+v*i,S=t+b*i}let C=or(w,m,g,o,h,te)[0],T=or(w,m,g,_,y,te)[1],A=or(w,m,g,x,S,te)[2],j=oe(p,k(C,T,A,w[i+3]),p.options);gn(O,i,j[0],j[1],j[2],j[3])}return C.putImageData(new ImageData(O,m,g),0,0),x},options:nh,optionTypes:th,defaults:nh}),oh=`ABSOLUTE`,sh=`RELATIVE`,ch={thresholdMode:{type:l,options:[{name:`Absolute (0–255)`,value:oh,desc:`Glows above a fixed brightness.`},{name:`Relative (% of max)`,value:sh,desc:`Glows above a share of the brightest pixel.`}],desc:`How the threshold is measured`,default:oh},threshold:{type:P,range:[0,255],step:1,default:180,desc:`Brightness cutoff — only pixels above this value glow`},strength:{type:P,range:[0,3],step:.05,default:.8,desc:`Intensity of the additive glow composite`},radius:{type:P,range:[1,30],step:1,default:8,desc:`Blur radius for the glow spread`}},lh={thresholdMode:ch.thresholdMode.default,threshold:ch.threshold.default,strength:ch.strength.default,radius:ch.radius.default},uh=30,dh=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform float u_threshold;   // sRGB 0..1
${el}
void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 lin = oc_srgbToLinear(c.rgb);
  float tLin = oc_srgbToLinear(vec3(u_threshold)).r;
  fragColor = vec4(max(vec3(0.0), lin - tLin), c.a);
}
`,fh=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_b1;
uniform sampler2D u_b2;
uniform sampler2D u_b3;
uniform float u_strength;
${el}
void main() {
  vec4 src = texture(u_source, v_uv);
  vec3 srcLin = oc_srgbToLinear(src.rgb);
  vec3 bloom = texture(u_b1, v_uv).rgb * 0.5
             + texture(u_b2, v_uv).rgb * 0.3
             + texture(u_b3, v_uv).rgb * 0.2;
  vec3 outLin = srcLin + bloom * u_strength;
  fragColor = vec4(oc_linearToSrgb(outLin), src.a);
}
`,ph=null,mh=U({name:`Bloom`,func:(e,t=lh)=>{let n=pt(t.thresholdMode,[oh,sh],lh.thresholdMode),r=W(t.strength,lh.strength,0,3),i=W(t.radius,lh.radius,1,uh,!0),a=W(t.threshold,lh.threshold,0,255),s=e.width,c=e.height,l=a;if(n===sh){let t=e.getContext(`2d`);if(t){let e=t.getImageData(0,0,s,c).data,n=0;for(let t=0;t<e.length;t+=4){let r=e[t]*.2126+e[t+1]*.7152+e[t+2]*.0722;r>n&&(n=r)}l=a/255*n}}let u=L();if(!u)return e;let{gl:d,canvas:f}=u,p=(e=>ph||={extract:o(e,dh,[`u_source`,`u_threshold`]),composite:o(e,fh,[`u_source`,`u_b1`,`u_b2`,`u_b3`,`u_strength`])})(d),m=I(d);q(f,s,c);let h=K(d,`bloom:source`,s,c);G(d,h,e);let g=e=>D(d,e,s,c)??K(d,e,s,c),_=g(`bloom:extract`),v=g(`bloom:tmp`),b=[g(`bloom:b1`),g(`bloom:b2`),g(`bloom:b3`)],x=Sc(i*2);y(d,_,s,c,p.extract,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.extract.uniforms.u_source,0),d.uniform1f(p.extract.uniforms.u_threshold,l/255)},m);let S=_;for(let e of b)ee(d,m,S,v,e,s,c,x),S=e;y(d,null,s,c,p.composite,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.composite.uniforms.u_source,0),d.activeTexture(d.TEXTURE1),d.bindTexture(d.TEXTURE_2D,b[0].tex),d.uniform1i(p.composite.uniforms.u_b1,1),d.activeTexture(d.TEXTURE2),d.bindTexture(d.TEXTURE_2D,b[1].tex),d.uniform1i(p.composite.uniforms.u_b2,2),d.activeTexture(d.TEXTURE3),d.bindTexture(d.TEXTURE_2D,b[2].tex),d.uniform1i(p.composite.uniforms.u_b3,3),d.uniform1f(p.composite.uniforms.u_strength,r)},m);let C=V(f,s,c);return C?(J(`Bloom`,`WebGL2`,`radius=${i} thresh=${l.toFixed(0)} linear-multiscale`),C):e},options:lh,optionTypes:ch,defaults:lh,requiresGL:!0}),hh={hue:{type:P,range:[-180,180],step:1,default:0,desc:`Hue rotation in degrees`},saturation:{type:P,range:[-1,1],step:.01,default:0,desc:`Saturation adjustment`},value:{type:P,range:[-1,1],step:.01,default:0,desc:`Brightness/value adjustment`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},gh={hue:hh.hue.default,saturation:hh.saturation.default,value:hh.value.default,palette:{...hh.palette.default,options:{levels:256}}},_h=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform float u_hue;          // degrees
uniform float u_saturation;   // -1..1 additive
uniform float u_value;        // -1..1 additive
uniform float u_levels;

// RGB (0..1) → HSV (h in degrees, s/v in 0..1) matching utils.rgba2hsva.
vec3 rgb2hsv(vec3 c) {
  float mx = max(max(c.r, c.g), c.b);
  float mn = min(min(c.r, c.g), c.b);
  float d = mx - mn;
  float h = 0.0;
  if (d > 1e-5) {
    if (mx == c.r)      h = mod((c.g - c.b) / d, 6.0);
    else if (mx == c.g) h = (c.b - c.r) / d + 2.0;
    else                h = (c.r - c.g) / d + 4.0;
    h *= 60.0;
    if (h < 0.0) h += 360.0;
  }
  float s = mx > 1e-5 ? d / mx : 0.0;
  return vec3(h, s, mx);
}

// HSV → RGB matching the JS hsva2rgba sector switch.
vec3 hsv2rgb(float h, float s, float v) {
  if (s == 0.0) return vec3(v);
  float hh = mod(mod(h, 360.0) + 360.0, 360.0) / 60.0;
  float sector = floor(hh);
  float f = hh - sector;
  float p = v * (1.0 - s);
  float q = v * (1.0 - s * f);
  float t = v * (1.0 - s * (1.0 - f));
  if (sector < 1.0) return vec3(v, t, p);
  if (sector < 2.0) return vec3(q, v, p);
  if (sector < 3.0) return vec3(p, v, t);
  if (sector < 4.0) return vec3(p, q, v);
  if (sector < 5.0) return vec3(t, p, v);
  return vec3(v, p, q);
}

void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 hsv = rgb2hsv(c.rgb);
  float h = hsv.x + u_hue;
  // Gray has no hue to strengthen: adding saturation to it would turn it red.
  float boost = u_saturation > 0.0 ? smoothstep(0.0, 0.15, hsv.y) : 1.0;
  float s = clamp(hsv.y + u_saturation * boost, 0.0, 1.0);
  float v = clamp(hsv.z + u_value, 0.0, 1.0);
  vec3 rgb = hsv2rgb(h, s, v);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), c.a);
}
`,vh=null,yh=U({name:`Color shift`,func:(e,t=gh)=>{let{hue:n,saturation:r,value:i,palette:a}=t,s=e.width,c=e.height,l=L();if(!l)return e;let{gl:u,canvas:d}=l,f=(e=>vh||={cs:o(e,_h,[`u_source`,`u_hue`,`u_saturation`,`u_value`,`u_levels`])})(u),p=I(u);q(d,s,c);let m=K(u,`colorShift:source`,s,c);G(u,m,e);let h=Z(a);y(u,null,s,c,f.cs,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.cs.uniforms.u_source,0),u.uniform1f(f.cs.uniforms.u_hue,n),u.uniform1f(f.cs.uniforms.u_saturation,r),u.uniform1f(f.cs.uniforms.u_value,i);let e=a.options;u.uniform1f(f.cs.uniforms.u_levels,h?e?.levels??256:256)},p);let g=V(d,s,c);if(!g)return e;let _=h?g:T(g,s,c,a);return J(`Color shift`,`WebGL2`,`hsv${h?``:`+palettePass`}`),_??e},options:gh,optionTypes:hh,defaults:gh,requiresGL:!0}),bh=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform float u_step;

void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 rgb = c.rgb * 255.0;
  rgb = floor(floor(rgb / u_step + 0.5) * u_step + 0.5);
  fragColor = vec4(clamp(rgb, 0.0, 255.0) / 255.0, c.a);
}
`,xh=null,Sh=(e,t,n,r)=>{let i=L();if(!i)return null;let{gl:a,canvas:s}=i,c=(e=>xh||={prog:o(e,bh,[`u_source`,`u_step`])})(a),l=I(a);q(s,t,n);let u=K(a,`bitCrush:source`,t,n);G(a,u,e);let d=255/(2**r-1);return y(a,null,t,n,c.prog,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,u.tex),a.uniform1i(c.prog.uniforms.u_source,0),a.uniform1f(c.prog.uniforms.u_step,d)},l),V(s,t,n)},Ch={bits:{type:P,range:[1,8],step:1,default:3,desc:`Bits per channel — fewer bits = harsher posterization`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},wh={bits:Ch.bits.default,palette:{...Ch.palette.default,options:{levels:256}}},Th=U({name:`Bit crush`,func:(e,t=wh)=>{let{bits:n,palette:r}=t,i=e.width,a=e.height,o=Sh(e,i,a,n);if(!o)return e;let s=Z(r),c=s?o:T(o,i,a,r);return J(`Bit crush`,`WebGL2`,`bits=${n}${s?``:`+palettePass`}`),c??e},options:wh,optionTypes:Ch,defaults:wh,requiresGL:!0}),Eh={DROP:`DROP`,FREEZE:`FREEZE`,FLIP:`FLIP`},eg=new Map,tg=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},ng={mode:{type:l,default:Eh.DROP,options:[{name:`Drop bits`,value:Eh.DROP,desc:`Clears the damaged bits, which darkens the image.`},{name:`Freeze from previous`,value:Eh.FREEZE,desc:`Keeps those bits from the last frame.`},{name:`Flip bits`,value:Eh.FLIP,desc:`Inverts the damaged bits, for harsher color.`}],desc:`How corrupted bitplanes are applied`},targetBits:{type:P,range:[1,255],step:1,default:7,desc:`Bitmask of target planes (1=LSB, 128=MSB)`},perChannel:{type:X,default:!0,desc:`Corrupt R/G/B with independent masks instead of one shared mask`},burstChance:{type:P,range:[0,1],step:.01,default:.12,desc:`Chance that a corruption burst starts on this frame`},burstLength:{type:P,range:[1,180],step:1,default:24,desc:`Burst duration in frames before recovery`},recoverRate:{type:P,range:[0,1],step:.01,default:.08,desc:`Extra chance to shorten the active burst each frame`},animSpeed:{type:P,rate:!0,range:[1,30],step:1,default:12,desc:`How often to redraw an animated still`},animate:{type:vr,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},rg={mode:ng.mode.default,targetBits:ng.targetBits.default,perChannel:ng.perChannel.default,burstChance:ng.burstChance.default,burstLength:ng.burstLength.default,recoverRate:ng.recoverRate.default,animSpeed:ng.animSpeed.default,palette:{...ng.palette.default,options:{levels:256}}},ig=U({history:{prevOutput:!0},name:`Bitplane Dropout`,func:(e,t=rg)=>{let n=String(t.mode??rg.mode),r=Number(t.targetBits??rg.targetBits),i=!!(t.perChannel??rg.perChannel),a=Number(t.burstChance??rg.burstChance),o=Number(t.burstLength??rg.burstLength),s=Number(t.recoverRate??rg.recoverRate),c=t.palette??rg.palette,l=Number(t._frameIndex??0),u=t._prevOutput??null,d=H(e,!1),f=e.getContext(`2d`),p=d.getContext(`2d`);if(!f||!p)return e;let m=e.width,h=e.height,g=f.getImageData(0,0,m,h).data,_=new Uint8ClampedArray(g.length),v=tg(l*3571+9001),y=t._chainIndex??0,b=eg.get(y);b&&l!==0||(b={framesLeft:0,mask:0},eg.set(y,b));let x=!t._isAnimating&&a>0;if(v()<a&&b.framesLeft<=0||x){b.framesLeft=Math.max(1,Math.round(o));let e=Math.floor(v()*8);b.mask=(r<<e|r>>>8-e)&255,b.mask===0&&(b.mask=r)}let S=b.framesLeft>0;S&&(--b.framesLeft,v()<s&&(b.framesLeft=Math.max(0,b.framesLeft-1)));let C=S?b.mask:0;if(C!==0){let e=i?(C<<1|C>>>7)&255:C,t=i?(C>>>1|C<<7)&255:C,[r]=new Uint32Array(new Uint8Array([e,C,t,0]).buffer),a=new Uint32Array(g.buffer,g.byteOffset,m*h);if(n===Eh.FLIP)for(let e=0;e<a.length;e+=1)a[e]^=r;else if(n!==Eh.DROP&&u&&u.length===g.length){let e=new Uint32Array(u.buffer,u.byteOffset,m*h);for(let t=0;t<a.length;t+=1)a[t]=a[t]&~r|e[t]&r}else for(let e=0;e<a.length;e+=1)a[e]&=~r}return te(g,_,m,h,c,t._wasmAcceleration!==!1),p.putImageData(new ImageData(_,m,h),0,0),d},optionTypes:ng,options:rg,defaults:rg,description:`Corrupt specific RGB bitplanes in bursts so significance levels drop, freeze, or flip like real digital faults`,temporal:!0}),ag=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_radius;

void main() {
  vec2 px = v_uv * u_res;
  float y = floor(px.y);
  float sum = 0.0;
  float cnt = 0.0;
  for (int i = 0; i <= 100; i++) {
    int k = i - u_radius;
    if (k > u_radius) break;
    float nx = clamp(floor(px.x) + float(k), 0.0, u_res.x - 1.0);
    vec3 c = texture(u_source, (vec2(nx, y) + 0.5) / u_res).rgb;
    sum += 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    cnt += 1.0;
  }
  fragColor = vec4(sum / cnt, 0.0, 0.0, 1.0);
}
`,og=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_res;
uniform int   u_radius;

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float sum = 0.0;
  float cnt = 0.0;
  for (int i = 0; i <= 100; i++) {
    int k = i - u_radius;
    if (k > u_radius) break;
    float ny = clamp(floor(px.y) + float(k), 0.0, u_res.y - 1.0);
    sum += texture(u_input, (vec2(x, ny) + 0.5) / u_res).r;
    cnt += 1.0;
  }
  fragColor = vec4(sum / cnt, 0.0, 0.0, 1.0);
}
`,sg=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_warp;    // R channel = warp luminance; when u_useBlurred=0 we ignore and compute from source
uniform int   u_useBlurred;
uniform vec2  u_res;
uniform float u_strength;
uniform int   u_direction;   // 0 X, 1 Y, 2 BOTH
uniform float u_levels;

vec2 jsUV(float x, float y_js) {
  return vec2((x + 0.5) / u_res.x, 1.0 - (y_js + 0.5) / u_res.y);
}

float warpAt(float x, float y_js) {
  if (u_useBlurred == 1) {
    return texture(u_warp, jsUV(x, y_js)).r;
  }
  vec3 c = texture(u_source, jsUV(x, y_js)).rgb;
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y_js = u_res.y - 1.0 - floor(px.y);

  float disp = (warpAt(x, y_js) - 0.5) * u_strength;

  float sx = u_direction == 1 ? x : clamp(x + disp, 0.0, u_res.x - 1.0);
  float sy = u_direction == 0 ? y_js : clamp(y_js + disp, 0.0, u_res.y - 1.0);

  vec4 sampled = texture(u_source, jsUV(sx, sy));
  vec3 rgb = sampled.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, sampled.a);
}
`,cg=null,lg={X:0,Y:1,BOTH:2},ug=(e,t,n,r,i,a,s,c)=>{let l=lg[i];if(l===void 0)return null;let u=L();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>cg||={blurH:o(e,ag,[`u_source`,`u_res`,`u_radius`]),blurV:o(e,og,[`u_input`,`u_res`,`u_radius`]),final:o(e,sg,[`u_source`,`u_warp`,`u_useBlurred`,`u_res`,`u_strength`,`u_direction`,`u_levels`])})(d),m=I(d),h=a===`BLURRED`,g=Math.max(1,Math.min(50,Math.round(s)));q(f,t,n);let _=K(d,`displace:source`,t,n);G(d,_,e);let v=_;if(h){let e=e=>D(d,e,t,n)??K(d,`${e}8`,t,n),r=e(`displace:lumH`),i=e(`displace:lumHV`);y(d,r,t,n,p.blurH,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,_.tex),d.uniform1i(p.blurH.uniforms.u_source,0),d.uniform2f(p.blurH.uniforms.u_res,t,n),d.uniform1i(p.blurH.uniforms.u_radius,g)},m),y(d,i,t,n,p.blurV,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,r.tex),d.uniform1i(p.blurV.uniforms.u_input,0),d.uniform2f(p.blurV.uniforms.u_res,t,n),d.uniform1i(p.blurV.uniforms.u_radius,g)},m),v=i}return y(d,null,t,n,p.final,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,_.tex),d.uniform1i(p.final.uniforms.u_source,0),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_MIN_FILTER,d.LINEAR),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_MAG_FILTER,d.LINEAR),d.activeTexture(d.TEXTURE1),d.bindTexture(d.TEXTURE_2D,v.tex),d.uniform1i(p.final.uniforms.u_warp,1),d.uniform1i(p.final.uniforms.u_useBlurred,+!!h),d.uniform2f(p.final.uniforms.u_res,t,n),d.uniform1f(p.final.uniforms.u_strength,r),d.uniform1i(p.final.uniforms.u_direction,l),d.uniform1f(p.final.uniforms.u_levels,c)},m),V(f,t,n)},dg=`X`,fg=`Y`,pg=`BOTH`,mg=`BLURRED`,hg={strength:{type:P,range:[0,500],step:1,default:20,desc:`Maximum pixel displacement`},direction:{type:l,options:[{name:`Horizontal`,value:dg},{name:`Vertical`,value:fg},{name:`Both`,value:pg}],default:pg,desc:`Displacement axis`},warpSource:{type:l,options:[{name:`Raw (high-freq, noisy)`,value:`RAW`},{name:`Blurred (low-freq, smooth)`,value:mg}],default:`RAW`,desc:`Use raw luminance or pre-blurred for smoother warps`},blurRadius:{type:P,range:[1,50],step:1,default:15,desc:`Blur radius when using blurred warp source`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},gg={strength:hg.strength.default,direction:hg.direction.default,warpSource:hg.warpSource.default,blurRadius:hg.blurRadius.default,palette:{...hg.palette.default,options:{levels:256}}},_g=(e,t,n,r)=>{let i=new Float32Array(e.length);for(let a=0;a<n;a+=1)for(let n=0;n<t;n+=1){let o=0,s=0;for(let i=-r;i<=r;i+=1){let r=Math.max(0,Math.min(t-1,n+i));o+=e[a*t+r],s+=1}i[a*t+n]=o/s}let a=new Float32Array(e.length);for(let e=0;e<t;e+=1)for(let o=0;o<n;o+=1){let s=0,c=0;for(let a=-r;a<=r;a+=1){let r=Math.max(0,Math.min(n-1,o+a));s+=i[r*t+e],c+=1}a[o*t+e]=s/c}return a},vg=U({name:`Displace`,func:(e,t=gg)=>{let{strength:n,direction:r,warpSource:i,blurRadius:a,palette:o}=t,s=e.width,c=e.height;if(R()&&t._webglAcceleration!==!1){let t=Z(o),l=o.name===`nearest`,u=l?o.options?.levels??256:256,d=ug(e,s,c,n,r,i,a,u);if(d&&typeof d.getContext==`function`){if(t||l)return J(`Displace`,`WebGL2`,`${r} ${i} strength=${n}${l&&!t?` levels=${u}`:``}`),d;let e=d.getContext(`2d`,{willReadFrequently:!0});if(e){let t=e.getImageData(0,0,s,c).data;return te(t,t,s,c,o,!0),e.putImageData(new ImageData(t,s,c),0,0),J(`Displace`,`WebGL2`,`${r} ${i} strength=${n}+palettePass`),d}}}let l=H(e,!1),u=e.getContext(`2d`),d=l.getContext(`2d`);if(!u||!d)return e;let f=u.getImageData(0,0,s,c).data,p=new Float32Array(s*c);for(let e=0;e<c;e+=1)for(let t=0;t<s;t+=1){let n=z(t,e,s);p[e*s+t]=(f[n]*.2126+f[n+1]*.7152+f[n+2]*.0722)/255}let m=i===mg?_g(p,s,c,a):p,h=new Uint8ClampedArray(f.length),g=[0,0,0,0];for(let e=0;e<s;e+=1)for(let t=0;t<c;t+=1){let i=z(e,t,s),a=(m[t*s+e]-.5)*n,l=r===fg?e:e+a,u=r===dg?t:t+a,[d,p,_,v]=or(f,s,c,l,u,g),y=oe(o,k(d,p,_,v),o.options);gn(h,i,y[0],y[1],y[2],y[3])}return d.putImageData(new ImageData(h,s,c),0,0),l},options:gg,optionTypes:hg,defaults:gg}),Q={MATRIX_FILM:`MATRIX_FILM`,TERMINAL:`TERMINAL`,HEX:`HEX`,GLITCH:`GLITCH`,MINIMAL:`MINIMAL`,BLUEPRINT:`BLUEPRINT`,TICKER:`TICKER`,RUNES:`RUNES`,CIRCUIT:`CIRCUIT`,LEGAL:`LEGAL`,TRANSIT:`TRANSIT`,ALCHEMY:`ALCHEMY`,WEATHER:`WEATHER`,CYRILLIC:`CYRILLIC`,JAPANESE:`JAPANESE`,HIRAGANA:`HIRAGANA`,CHINESE:`CHINESE`,KANJI_LEDGER:`KANJI_LEDGER`,COSMIC:`COSMIC`,EMOJI:`EMOJI`,BRAILLE:`BRAILLE`,BOX_DRAWING:`BOX_DRAWING`,BLOCK_ELEMENTS:`BLOCK_ELEMENTS`,ARROWS:`ARROWS`,MATH:`MATH`,CURRENCY:`CURRENCY`,ASCII_ART:`ASCII_ART`,GREEK:`GREEK`,MUSIC:`MUSIC`,ASTROLOGY:`ASTROLOGY`,OCR:`OCR`,HAZARD:`HAZARD`,CHESS:`CHESS`,MAHJONG:`MAHJONG`,PLAYING_CARDS:`PLAYING_CARDS`,HEBREW:`HEBREW`,ARABIC:`ARABIC`,DEVANAGARI:`DEVANAGARI`,MONGOLIAN:`MONGOLIAN`,HIEROGLYPHS:`HIEROGLYPHS`,STAR_MAP:`STAR_MAP`,DNA_LAB:`DNA_LAB`,PIXEL_DEBRIS:`PIXEL_DEBRIS`,ANCIENT_NUMERALS:`ANCIENT_NUMERALS`,CUNEIFORM:`CUNEIFORM`,THAI:`THAI`,BINARY_CONTROL:`BINARY_CONTROL`,SUBWAY_SIGNAGE:`SUBWAY_SIGNAGE`,SCHEMATICS:`SCHEMATICS`,TAROT:`TAROT`,DICE_TABLETOP:`DICE_TABLETOP`,GLITCH_UI:`GLITCH_UI`,TIBETAN:`TIBETAN`,GEORGIAN:`GEORGIAN`,ARMENIAN:`ARMENIAN`,ETHIOPIC:`ETHIOPIC`,CHEROKEE:`CHEROKEE`,MORSE_SIGNAL:`MORSE_SIGNAL`,MAP_SYMBOLS:`MAP_SYMBOLS`,ALCHEMY_EXPANDED:`ALCHEMY_EXPANDED`,DOMINOES:`DOMINOES`,WEATHER_EXTENDED:`WEATHER_EXTENDED`,UI_WIREFRAME:`UI_WIREFRAME`,RAIL_TIMETABLE:`RAIL_TIMETABLE`,BARCODE_SCANNER:`BARCODE_SCANNER`,OGHAM:`OGHAM`,TELETEXT:`TELETEXT`,ORACLE_BONES:`ORACLE_BONES`,INDUSTRIAL_STENCIL:`INDUSTRIAL_STENCIL`,MANCHU:`MANCHU`,SPACE_SIGNAL:`SPACE_SIGNAL`,ALIEN_GLYPHS:`ALIEN_GLYPHS`,YIJING:`YIJING`,LEGACY_COMPUTING:`LEGACY_COMPUTING`,TIFINAGH:`TIFINAGH`,BYZANTINE_MUSIC:`BYZANTINE_MUSIC`,MOJIBAKE:`MOJIBAKE`,MOJIBAKE_UTF8_LATIN1:`MOJIBAKE_UTF8_LATIN1`,MOJIBAKE_CP1252:`MOJIBAKE_CP1252`,MOJIBAKE_REPLACEMENT:`MOJIBAKE_REPLACEMENT`,MOJIBAKE_SHIFT_JIS:`MOJIBAKE_SHIFT_JIS`,MOJIBAKE_HALF_WIDTH:`MOJIBAKE_HALF_WIDTH`,MOJIBAKE_JP_UTF8:`MOJIBAKE_JP_UTF8`,MOJIBAKE_DOUBLE_DECODE:`MOJIBAKE_DOUBLE_DECODE`,MOJIBAKE_ENTITY_LEAK:`MOJIBAKE_ENTITY_LEAK`,MOJIBAKE_FORUM_EXPORT:`MOJIBAKE_FORUM_EXPORT`,MOJIBAKE_CONTROL_ROT:`MOJIBAKE_CONTROL_ROT`,MOJIBAKE_CSV_EXCEL:`MOJIBAKE_CSV_EXCEL`,MOJIBAKE_XML_SCREAM:`MOJIBAKE_XML_SCREAM`,MOJIBAKE_SUBTITLE_RIP:`MOJIBAKE_SUBTITLE_RIP`,MOJIBAKE_EMAIL_HEADER:`MOJIBAKE_EMAIL_HEADER`,MOJIBAKE_PDF_COPY:`MOJIBAKE_PDF_COPY`,MOJIBAKE_TERMINAL_BLEED:`MOJIBAKE_TERMINAL_BLEED`,MOJIBAKE_ZALGO_EXPORT:`MOJIBAKE_ZALGO_EXPORT`},yg={[Q.MATRIX_FILM]:`ﾊﾐﾋｰｳｼﾅﾓﾆｻﾜﾂｵﾘｱﾎﾃﾏｹﾒｴｶｷﾑﾕﾗｾﾈｽﾀﾇﾍ012345789Z:.*+=¦日`,[Q.TERMINAL]:`$#%&@01[]{}<>/\\\\|=+*.-_:;~`,[Q.HEX]:`0123456789ABCDEF`,[Q.GLITCH]:`XZKRNVMW80B%#*@!?/\\\\|~^+-=`,[Q.MINIMAL]:`.:|!Il10`,[Q.BLUEPRINT]:`+-|/\\\\[]{}()<>#=:.0123456789`,[Q.TICKER]:`$%+-=?!0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ`,[Q.RUNES]:`ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛋᛏᛒᛖᛗ`,[Q.CIRCUIT]:`01<>[]{}()=+-_|/*#:&~`,[Q.LEGAL]:`§¶#%/\\()[]{}!?;:.,IVXLC0123456789`,[Q.TRANSIT]:`◉◎○●◇◆□■△▽▷◁|/\\\\+-=0123456789`,[Q.ALCHEMY]:`☉☿♀♁♂♃♄☽☾⚶⚷⚸⚹⚱✶✷✹`,[Q.WEATHER]:`☀☁☂☃☄⚡☼❄✺✹*.:~°`,[Q.CYRILLIC]:`ДЖИЙЛПФЦЧШЩЪЫЬЭЮЯБГЗКМНОРСТУХ0123456789`,[Q.JAPANESE]:`アイウエオカキクケコサシスセソタチツテトナニヌネノマミムメモヤユヨラリルレロワヲン`,[Q.HIRAGANA]:`あいうえおかきくけこさしすせそたちつてとなにぬねのまみむめもやゆよらりるれろわをん`,[Q.CHINESE]:`天地玄黄宇宙洪荒日月盈昃辰宿列张山川云雨雷电风火水木金土`,[Q.KANJI_LEDGER]:`金銀銅鉄円札株証取引利率勘定帳簿売買先物現物`,[Q.COSMIC]:`✦✧⋆✶✷✹✺✹☼☾☽⟁⌁⌘∞`,[Q.EMOJI]:`😀😎🤖👁️🌧️⚡🌙⭐🔥🫧🍄🛰️🧪🎲`,[Q.BRAILLE]:`⠁⠃⠇⠉⠋⠍⠛⠟⠿⡇⡏⡟⡿⣇⣧⣿`,[Q.BOX_DRAWING]:`┆┇┊┋│┃╽╿╎╏┼╋╬`,[Q.BLOCK_ELEMENTS]:`▁▂▃▄▅▆▇█▉▊▋▌▍▎▏`,[Q.ARROWS]:`↑↟↥↯→↠↦↗↓↡↧↺←↞↤↙↔↕⇄⇅`,[Q.MATH]:`∑∏∫∂∆∇∞≈≠≤≥∴∵⊕⊗⋄√`,[Q.CURRENCY]:`$¢£¤¥֏؋৲৳૱௹฿៛₠₡₿`,[Q.ASCII_ART]:` .'\`^",:;Il!i~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$`,[Q.GREEK]:`ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩαβγδεζηθικλμνξοπρστυφχψω`,[Q.MUSIC]:`♩♪♫♬♭♮♯𝄞𝄢𝄡𝄽𝄾𝄿`,[Q.ASTROLOGY]:`☉☽☿♀♁♂♃♄♅♆♇♈♉♊♋♌♍♎♏♐♑♒♓`,[Q.OCR]:`OCRA0O1I7Z2S5B8G6DQUMWXHNVTPEFKLRYCJ`,[Q.HAZARD]:`☢☣⚠☠⚡⛔⛒☤⚕⌁`,[Q.CHESS]:`♔♕♖♗♘♙♚♛♜♝♞♟`,[Q.MAHJONG]:`🀇🀈🀉🀙🀚🀛🀐🀑🀒🀀🀁🀂🀃🀄🀅🀆`,[Q.PLAYING_CARDS]:`♠♡♢♣♤♥♦♧AJKQ10987`,[Q.HEBREW]:`אבגדהוזחטיכלמנסעפצקרשת`,[Q.ARABIC]:`ابتثجحخدذرزسشصضطظعغفقكلمنهوي`,[Q.DEVANAGARI]:`अआइईउऊएऐओऔकखगघचछजझटठडढतथदधनपफबभमयरलवशषसह`,[Q.MONGOLIAN]:`ᠠᠡᠢᠣᠤᠥᠦᠧᠨᠩᠪᠫᠬᠭᠮᠯᠰᠱᠲᠳᠴᠵᠶᠷ`,[Q.HIEROGLYPHS]:`𓀀𓀁𓀂𓀃𓀄𓀅𓁐𓁹𓂀𓂋𓃀𓃭𓄿𓅓𓆣𓇋𓇯𓈖𓉔𓊪𓋴𓌳`,[Q.STAR_MAP]:`☉☌☍☿♀♁♂♃♄♅♆♇✦✧⋆✶✷✹✺⟡◎◌⌖`,[Q.DNA_LAB]:`ACGT⟲⟴⧬⌬⚗⟡+-=:`,[Q.PIXEL_DEBRIS]:`░▒▓█▛▜▟▙▚▞▖▗▘▝▌▐`,[Q.ANCIENT_NUMERALS]:`ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫↀↁↂↇↈ`,[Q.CUNEIFORM]:`𒀀𒀁𒀂𒀸𒁹𒂍𒄑𒆠𒈠𒉌𒋗𒌋`,[Q.THAI]:`กขคงจฉชซญดตถทธนบปผพฟภมยรลวศษสห`,[Q.BINARY_CONTROL]:`01[]{}<>|/\\:-=+*#`,[Q.SUBWAY_SIGNAGE]:`ⓂⓈⓉⓁⒶⒷⒸ●○◎◉→←↑↓1234567890`,[Q.SCHEMATICS]:`⎍⎓⎔⌁⌂⏚⏦⏧⌬⎌⎇∿≈⊣⊢⊥`,[Q.TAROT]:`☉☾✦✧♃♄♅♆♇⚝⚚☽☿`,[Q.DICE_TABLETOP]:`⚀⚁⚂⚃⚄⚅✶✷✹✦✧⚔🛡`,[Q.GLITCH_UI]:`▣□▪▫◉◎⊞⊟☒☐⌫⌧⎋≡⋮⋯`,[Q.TIBETAN]:`ཀཁགངཅཆཇཉཏཐདནཔཕབམཙཚཛཝཞཟའཡརལཤསཧ`,[Q.GEORGIAN]:`აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ`,[Q.ARMENIAN]:`ԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՒՓՔՕՖ`,[Q.ETHIOPIC]:`ሀለሐመሠረሰሸቀበቨተቸኀነኘአከኸወዐዘዠየደጀገጠጨጰጸፀፈ`,[Q.CHEROKEE]:`ᎠᎡᎢᎣᎤᎥᎦᎧᎨᎩᎪᎫᎬᎭᎮᎯᎰᎱᎲᎳᎴᎵᎶᎷᎸᎹᎺᎻᎼ`,[Q.MORSE_SIGNAL]:`.-·-··--/|:;=+<>`,[Q.MAP_SYMBOLS]:`⌖⌘◎◉◌⟡⬠⬡▲△▼▽◀▶↟↡⌂`,[Q.ALCHEMY_EXPANDED]:`☉☿♀♁♂♃♄♅♆♇⚗⚱⚶⚷⚸⚹🜁🜂🜃🜄🜍🜔`,[Q.DOMINOES]:`🀱🀲🀳🀴🀵🀶🀷🀸🀹🀺🀻🀼🀽🀾🀿`,[Q.WEATHER_EXTENDED]:`☀☁☂☃☄⚡☼❄✺✹☾☽🌪🌫⛆⛇`,[Q.UI_WIREFRAME]:`┌┐└┘├┤┬┴┼▣□◫◧◨⊞⊟☐☒`,[Q.RAIL_TIMETABLE]:`⇄⇅⇆⇇⇈⇉↔↕➔➙➜●○◎1234567890`,[Q.BARCODE_SCANNER]:`|¦▌▐▍▎▊█#0123456789:-=`,[Q.OGHAM]:`ᚁᚂᚃᚄᚅᚆᚇᚈᚉᚊᚋᚌᚍᚎᚏᚐᚑᚒᚓᚔᚕᚖᚗᚘᚙᚚ`,[Q.TELETEXT]:`▘▝▖▗▀▄▌▐▚▞▛▜▟▙▒▓█`,[Q.ORACLE_BONES]:`𜼀𜼁𜼂𜼃𜼄𜼅𜼆𜼇𜼈𜼉𜼊𜼋𜼌𜼍`,[Q.INDUSTRIAL_STENCIL]:`AEFHKMPRSTXYZ0123456789/-+[]#`,[Q.MANCHU]:`ᠠᠡᠢᠣᠤᡝᡞᡟᠨᠩᠪᡦᡴᡤᠮᠯᠰᡧᡨᡩᠴᠵᠶᡵ`,[Q.SPACE_SIGNAL]:`✦✧⋆✶✷✹☼☾☽⟁⌖⌬◎◌⟡☄⛢⌁`,[Q.ALIEN_GLYPHS]:`⟟⌇⋔⍜⌖⟒⟁⊬⌬⟑⟊⋉☍⧖⟢⟡`,[Q.YIJING]:`䷀䷁䷂䷃䷄䷅䷆䷇䷈䷉䷊䷋䷌䷍䷎䷏`,[Q.LEGACY_COMPUTING]:`🬀🬁🬂🬃🬄🬅🬆🬇🬈🬉🬊🬋🬌🬍🬎🬏`,[Q.TIFINAGH]:`ⴰⴱⴳⴷⴹⴻⴼⴽⵀⵃⵅⵇⵉⵊⵍⵎⵏⵓⵔⵕⵖⵙⵚⵜⵡⵢⵣ`,[Q.BYZANTINE_MUSIC]:`𝀀𝀁𝀂𝀃𝀄𝀅𝀆𝀇𝀈𝀉𝀊𝀋𝀌𝀍𝀎𝀏`,[Q.MOJIBAKE]:`ÃÂ¢£¥¦¬¯°±²³µ¶·¸»¼½¿ÐÑØÞßæçðñøþÿ`,[Q.MOJIBAKE_UTF8_LATIN1]:`ÃÂâ€šâ€žâ€¦â€¡â€°â€¹â€™â€œâ€”â„¢Å“Å¡Å¸`,[Q.MOJIBAKE_CP1252]:`â€œâ€â€˜â€™â€”â€“â€¦Â©Â®Â°Â±Â·Â»Â¼Â½Â¾`,[Q.MOJIBAKE_REPLACEMENT]:`��?�□�ï¿½Ã�Â�â�`,[Q.MOJIBAKE_SHIFT_JIS]:`縺薙ｓ縺ｫ縺｡縺ｯ繧偵ｊ繧九〒繧後☆繧医％譁�蟄怜喧`,[Q.MOJIBAKE_HALF_WIDTH]:`ﾂｧﾂｲﾂｳﾂｪﾂｫｶﾞｷﾞｸﾞｹﾞｺﾞ｡｢｣､･ｰﾞﾟ`,[Q.MOJIBAKE_JP_UTF8]:`ãããããã«ã¿ã«ãæ¥æ¬èª`,[Q.MOJIBAKE_DOUBLE_DECODE]:`ÃÂ©ÃÂ£ÃÂ¼Ã¢â‚¬â„¢Ãâ€œÃÂ©ÃÂ±`,[Q.MOJIBAKE_ENTITY_LEAK]:`&amp;&lt;&gt;&quot;&#124;&#8212;&#x30A2;&#65533;`,[Q.MOJIBAKE_FORUM_EXPORT]:`ï½±ï½²ï½³Ã¢â‚¬â€â€¹â€œ�ﾂｹﾞ縺ｨ�□`,[Q.MOJIBAKE_CONTROL_ROT]:`�␀␁␂␃␄␇␈␍␟□⌫⍰�`,[Q.MOJIBAKE_CSV_EXCEL]:`ï»¿SEP=,Ã©Â£Å“;#DIV/0!#N/A#####`,[Q.MOJIBAKE_XML_SCREAM]:`&lt;tag&gt;&amp;#65533;&amp;amp;&quot;&lt;/tag&gt;`,[Q.MOJIBAKE_SUBTITLE_RIP]:`â™ªâ€¦ããï½¡ï½£[Music]�`,[Q.MOJIBAKE_EMAIL_HEADER]:`=?UTF-8?Q?Re=3A_=E6=97=A5=E6=9C=AC?=Ã¢â‚¬â€`,[Q.MOJIBAKE_PDF_COPY]:`ﬁﬂÃ—Â·□■···â€ƒâ€‹âˆ’`,[Q.MOJIBAKE_TERMINAL_BLEED]:`^[[31mÃ¢â€°Â¥Â±~$#@�`,[Q.MOJIBAKE_ZALGO_EXPORT]:`a̴̾͠Ã̵̿Â̶̈́�̷͠⍰̸͐□̴̑`},bg=[{label:`Featured`,options:[{name:`Matrix film`,value:Q.MATRIX_FILM}]},{label:`Languages & Scripts`,options:[{name:`Japanese kana`,value:Q.JAPANESE},{name:`Hiragana stream`,value:Q.HIRAGANA},{name:`Chinese hanzi`,value:Q.CHINESE},{name:`Kanji ledger`,value:Q.KANJI_LEDGER},{name:`Cyrillic broadcast`,value:Q.CYRILLIC},{name:`Hebrew scroll`,value:Q.HEBREW},{name:`Arabic signal`,value:Q.ARABIC},{name:`Devanagari mantra`,value:Q.DEVANAGARI},{name:`Mongolian script`,value:Q.MONGOLIAN},{name:`Hieroglyphs`,value:Q.HIEROGLYPHS},{name:`Greek chorus`,value:Q.GREEK},{name:`Thai loops`,value:Q.THAI},{name:`Tibetan prayer flags`,value:Q.TIBETAN},{name:`Georgian script`,value:Q.GEORGIAN},{name:`Armenian manuscript`,value:Q.ARMENIAN},{name:`Ethiopic script`,value:Q.ETHIOPIC},{name:`Cherokee syllabary`,value:Q.CHEROKEE},{name:`Ogham stave`,value:Q.OGHAM},{name:`Oracle bones`,value:Q.ORACLE_BONES},{name:`Manchu script`,value:Q.MANCHU},{name:`Tifinagh`,value:Q.TIFINAGH}]},{label:`Cinematic & Symbolic`,options:[{name:`Glitch sigils`,value:Q.GLITCH},{name:`Cosmic dust`,value:Q.COSMIC},{name:`Space signal`,value:Q.SPACE_SIGNAL},{name:`Alien glyphs`,value:Q.ALIEN_GLYPHS},{name:`Emoji parade`,value:Q.EMOJI},{name:`Astrology chart`,value:Q.ASTROLOGY},{name:`Tarot spread`,value:Q.TAROT},{name:`Hazard tape`,value:Q.HAZARD},{name:`Star map`,value:Q.STAR_MAP},{name:`Alchemy expanded`,value:Q.ALCHEMY_EXPANDED},{name:`Weather extended`,value:Q.WEATHER_EXTENDED}]},{label:`Technical`,options:[{name:`Terminal static`,value:Q.TERMINAL},{name:`Hex dump`,value:Q.HEX},{name:`Blueprint markup`,value:Q.BLUEPRINT},{name:`Circuit traces`,value:Q.CIRCUIT},{name:`Transit map`,value:Q.TRANSIT},{name:`Weather radar`,value:Q.WEATHER},{name:`Box drawing`,value:Q.BOX_DRAWING},{name:`Block elements`,value:Q.BLOCK_ELEMENTS},{name:`Braille grid`,value:Q.BRAILLE},{name:`ASCII portrait`,value:Q.ASCII_ART},{name:`OCR scanline`,value:Q.OCR},{name:`Binary control room`,value:Q.BINARY_CONTROL},{name:`Subway signage`,value:Q.SUBWAY_SIGNAGE},{name:`Schematics`,value:Q.SCHEMATICS},{name:`Glitched UI`,value:Q.GLITCH_UI},{name:`UI wireframe`,value:Q.UI_WIREFRAME},{name:`Rail timetable`,value:Q.RAIL_TIMETABLE},{name:`Barcode scanner`,value:Q.BARCODE_SCANNER},{name:`Teletext mosaic`,value:Q.TELETEXT},{name:`Industrial stencil`,value:Q.INDUSTRIAL_STENCIL},{name:`Legacy computing`,value:Q.LEGACY_COMPUTING}]},{label:`Mojibake & Corruption`,options:[{name:`Mojibake spill`,value:Q.MOJIBAKE},{name:`UTF-8 as Latin-1`,value:Q.MOJIBAKE_UTF8_LATIN1},{name:`CP1252 fallout`,value:Q.MOJIBAKE_CP1252},{name:`Replacement soup`,value:Q.MOJIBAKE_REPLACEMENT},{name:`Shift-JIS wreckage`,value:Q.MOJIBAKE_SHIFT_JIS},{name:`Half-width panic`,value:Q.MOJIBAKE_HALF_WIDTH},{name:`JP UTF-8 spill`,value:Q.MOJIBAKE_JP_UTF8},{name:`Double-decoded ruin`,value:Q.MOJIBAKE_DOUBLE_DECODE},{name:`Entity leak`,value:Q.MOJIBAKE_ENTITY_LEAK},{name:`Forum export hell`,value:Q.MOJIBAKE_FORUM_EXPORT},{name:`Control rot`,value:Q.MOJIBAKE_CONTROL_ROT},{name:`CSV in Excel ruin`,value:Q.MOJIBAKE_CSV_EXCEL},{name:`XML parser scream`,value:Q.MOJIBAKE_XML_SCREAM},{name:`Broken subtitle rip`,value:Q.MOJIBAKE_SUBTITLE_RIP},{name:`Email header poison`,value:Q.MOJIBAKE_EMAIL_HEADER},{name:`PDF copy rot`,value:Q.MOJIBAKE_PDF_COPY},{name:`Terminal bleed`,value:Q.MOJIBAKE_TERMINAL_BLEED},{name:`Zalgo export`,value:Q.MOJIBAKE_ZALGO_EXPORT}]},{label:`Abstract & Encoded`,options:[{name:`Minimal drizzle`,value:Q.MINIMAL},{name:`Ticker tape`,value:Q.TICKER},{name:`Rune storm`,value:Q.RUNES},{name:`Legal boilerplate`,value:Q.LEGAL},{name:`Alchemy table`,value:Q.ALCHEMY},{name:`Arrow storm`,value:Q.ARROWS},{name:`Math notebook`,value:Q.MATH},{name:`Currency board`,value:Q.CURRENCY},{name:`Music notation`,value:Q.MUSIC},{name:`DNA lab`,value:Q.DNA_LAB},{name:`Pixel debris`,value:Q.PIXEL_DEBRIS},{name:`Ancient numerals`,value:Q.ANCIENT_NUMERALS},{name:`Cuneiform shard`,value:Q.CUNEIFORM},{name:`Morse signal`,value:Q.MORSE_SIGNAL},{name:`Map symbols`,value:Q.MAP_SYMBOLS},{name:`Yijing hexagrams`,value:Q.YIJING},{name:`Byzantine musical`,value:Q.BYZANTINE_MUSIC}]},{label:`Games & Glyphs`,options:[{name:`Chess match`,value:Q.CHESS},{name:`Mahjong wall`,value:Q.MAHJONG},{name:`Playing cards`,value:Q.PLAYING_CARDS},{name:`Dice tabletop`,value:Q.DICE_TABLETOP},{name:`Domino rally`,value:Q.DOMINOES}]}],xg=(e,t=Q.MATRIX_FILM)=>yg[e]||yg[t]||``,Sg=8,Cg=(e,t)=>{let n=en(e,t);return n.width=e,n.getContext(`2d`,{willReadFrequently:!0})},wg=null,Tg=``,Eg=(e,t,n)=>{let r=[n,...t].join(`
`);if(r===Tg)return null;if(wg?.key===r){let{texture:t}=wg;if(K(e,`ascii:atlas`,t.w,t.h)===t)return wg}Tg=r;let i=Cg(1,1);if(!i)return null;let a=`${n}px monospace`;i.font=a,i.textBaseline=`top`;let o={left:0,right:0,up:0,down:0};for(let e of t){let t=i.measureText(e);o.left=Math.max(o.left,Math.ceil(t.actualBoundingBoxLeft+1)),o.right=Math.max(o.right,Math.ceil(t.actualBoundingBoxRight+1-n)),o.up=Math.max(o.up,Math.ceil(t.actualBoundingBoxAscent+1)),o.down=Math.max(o.down,Math.ceil(t.actualBoundingBoxDescent+1-n))}if(Math.max(o.left,o.right,o.up,o.down)>n)return null;let s=o.left+n+o.right,c=o.up+n+o.down,l=t.length*Sg,u=Math.min(l,Math.floor(2048/s)),d=u*s,f=Math.ceil(l/u)*c;if(f>e.getParameter(e.MAX_TEXTURE_SIZE))return null;let p=Cg(d,f);if(!p)return null;p.font=a,p.textBaseline=`top`;for(let e=0;e<l;e+=1){let n=Math.round(e%Sg*255/7);p.fillStyle=`rgb(${n},${n},${n})`;let r=e%u*s+o.left,i=Math.floor(e/u)*c+o.up;p.fillText(t[Math.floor(e/Sg)],r,i)}let{data:m}=p.getImageData(0,0,d,f);for(let e=0;e<m.length;e+=4)if(m[e]!==m[e+1]||m[e]!==m[e+2])return null;let h=K(e,`ascii:atlas`,d,f);return G(e,h,p.canvas),wg={key:r,texture:h,reach:o,tileWidth:s,tileHeight:c,columns:u},Tg=``,wg},e_=null,t_=e=>{if(e_?.css===e)return e_.color;let t=Cg(1,1);if(!t)return[0,0,0,1];t.fillStyle=e,t.fillRect(0,0,1,1);let n=Array.from(t.getImageData(0,0,1,1).data,e=>e/255);return e_={css:e,color:n},n},n_=`#version 300 es
precision highp float;
precision highp int;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform int u_size;
uniform int u_glyphs;
uniform float u_sourceInfluence;
uniform float u_textDensity;
uniform int u_coloring; // 0 gray, 1 source, 2 green
uniform bool u_picksGlyph;

float whole(float value) { return floor(value + 0.5); }

void main() {
  ivec2 res = ivec2(u_res);
  ivec2 start = ivec2(gl_FragCoord.xy) * u_size;
  ivec2 end = min(start + u_size, res);
  vec4 sum = vec4(0.0);
  for (int y = start.y; y < end.y; y++) {
    for (int x = start.x; x < end.x; x++) {
      sum += floor(texelFetch(u_source, ivec2(x, res.y - 1 - y), 0) * 255.0 + 0.5);
    }
  }
  vec4 mean = sum / float((end.x - start.x) * (end.y - start.y));
  float lum = dot(mean.rgb, vec3(0.2126, 0.7152, 0.0722));
  float effective = lum / 255.0 * u_sourceInfluence + (1.0 - u_sourceInfluence);

  vec4 color = vec4(vec3(whole(lum)), 255.0);
  if (u_coloring == 1) color = vec4(floor(mean.rgb + 0.5), mean.a);
  if (u_coloring == 2) {
    float green = whole(effective * 220.0);
    color = vec4(whole(green * 0.05), green, whole(green * 0.05), 255.0);
  }
  if (!u_picksGlyph) {
    fragColor = color / 255.0;
    return;
  }
  float density = clamp(1.0 - pow(max(1.0 - effective, 0.0), u_textDensity), 0.0, 1.0);
  int glyph = int(whole(density * float(u_glyphs - 1)));
  float shade = floor(whole(dot(color.rgb, vec3(0.2126, 0.7152, 0.0722))) * ${Sg}.0 / 256.0);
  fragColor = vec4(float(glyph % 256), float(glyph / 256), shade, 255.0) / 255.0;
}`,r_=`#version 300 es
precision highp float;
precision highp int;
out vec4 fragColor;
uniform sampler2D u_colors;
uniform sampler2D u_picks;
uniform sampler2D u_atlas;
uniform vec2 u_res;
uniform int u_size;
uniform ivec4 u_reach; // left, right, up, down
uniform int u_columns;
uniform vec4 u_background;

void main() {
  ivec2 here = ivec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
  ivec2 cell = here / u_size;
  ivec2 cells = textureSize(u_picks, 0);
  ivec2 tileSize = ivec2(u_reach.x + u_size + u_reach.y, u_reach.z + u_size + u_reach.w);
  int atlasHeight = textureSize(u_atlas, 0).y;
  vec4 result = vec4(u_background.rgb * u_background.a, u_background.a);
  // Glyphs that reach into this cell, in the order in which text is written.
  ivec2 from = max(cell - ivec2(u_reach.y > 0, u_reach.w > 0), ivec2(0));
  ivec2 to = min(cell + ivec2(u_reach.x > 0, u_reach.z > 0), cells - 1);
  for (int y = from.y; y <= to.y; y++) {
    for (int x = from.x; x <= to.x; x++) {
      ivec2 at = here - ivec2(x, y) * u_size + u_reach.xz;
      if (any(lessThan(at, ivec2(0))) || any(greaterThanEqual(at, tileSize))) continue;
      ivec3 pick = ivec3(texelFetch(u_picks, ivec2(x, y), 0).rgb * 255.0 + 0.5);
      int tile = (pick.r + pick.g * 256) * ${Sg} + pick.b;
      ivec2 place = ivec2(tile % u_columns, tile / u_columns) * tileSize + at;
      vec4 color = texelFetch(u_colors, ivec2(x, y), 0);
      float cover = color.a * texelFetch(u_atlas, ivec2(place.x, atlasHeight - 1 - place.y), 0).a;
      result = vec4(color.rgb * cover, cover) + result * (1.0 - cover);
    }
  }
  fragColor = result.a > 0.0 ? vec4(result.rgb / result.a, result.a) : vec4(0.0);
}`,i_=null,a_=(e,t,n,r,{size:i,sourceInfluence:a,textDensity:s,coloring:c,background:l})=>{let u=L();if(!u)return null;let{gl:d,canvas:f}=u,p=Eg(d,r,i);if(!p)return null;i_??={cells:o(d,n_,[`u_source`,`u_res`,`u_size`,`u_glyphs`,`u_sourceInfluence`,`u_textDensity`,`u_coloring`,`u_picksGlyph`]),text:o(d,r_,[`u_colors`,`u_picks`,`u_atlas`,`u_res`,`u_size`,`u_reach`,`u_columns`,`u_background`])};let{cells:m,text:h}=i_,g=I(d),_=K(d,`ascii:source`,t,n);G(d,_,e);let v=Math.ceil(t/i),b=Math.ceil(n/i),x=K(d,`ascii:colors`,v,b),S=K(d,`ascii:picks`,v,b);for(let e of[x,S])y(d,e,v,b,m,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,_.tex),d.uniform1i(m.uniforms.u_source,0),d.uniform2f(m.uniforms.u_res,t,n),d.uniform1i(m.uniforms.u_size,i),d.uniform1i(m.uniforms.u_glyphs,r.length),d.uniform1f(m.uniforms.u_sourceInfluence,a),d.uniform1f(m.uniforms.u_textDensity,s),d.uniform1i(m.uniforms.u_coloring,[`gray`,`source`,`green`].indexOf(c)),d.uniform1i(m.uniforms.u_picksGlyph,+(e===S))},g);return q(f,t,n),y(d,null,t,n,h,()=>{[x,S,p.texture].forEach((e,t)=>{d.activeTexture(d.TEXTURE0+t),d.bindTexture(d.TEXTURE_2D,e.tex)}),d.uniform1i(h.uniforms.u_colors,0),d.uniform1i(h.uniforms.u_picks,1),d.uniform1i(h.uniforms.u_atlas,2),d.uniform2f(h.uniforms.u_res,t,n),d.uniform1i(h.uniforms.u_size,i);let{left:e,right:r,up:a,down:o}=p.reach;d.uniform4i(h.uniforms.u_reach,e,r,a,o),d.uniform1i(h.uniforms.u_columns,p.columns),d.uniform4fv(h.uniforms.u_background,t_(l))},g),V(f,t,n)};hr(()=>{wg=null,Tg=``});var o_=`ASCII`,s_=`BRAILLE`,c_=`BLOCK`,l_=` .:-=+*#%@`,u_=` ░▒▓█`,d_=`⠀⠁⠃⠇⠏⠟⠿⡿⣿`,f_={cellSize:{type:P,range:[4,32],step:1,default:8,desc:`Size of each character cell in pixels`},charset:{type:l,options:[{label:`Built-ins`,options:[{name:`ASCII tonal`,value:o_},{name:`Braille density`,value:s_},{name:`Block ramp`,value:c_}]},...bg],default:o_,desc:`Character set used to represent luminance; includes shared Matrix rain charsets for stylized text rendering`},sourceInfluence:{type:P,range:[0,1],step:.05,default:1,desc:`How much source brightness drives character selection; lower values create denser, fuller text fields`},textDensity:{type:P,range:[.5,2],step:.05,default:1,desc:`Bias character selection toward lighter or fuller glyphs without changing the source image itself`},characterSizeVariation:{type:P,range:[0,.75],step:.05,default:0,desc:`Vary character size from cell to cell for a rougher, more unstable text field`},characterFlip:{type:P,range:[0,1],step:.05,default:0,desc:`Introduce deterministic flips and rotations for glitched, scrambled character shapes`},color:{type:X,default:!0,desc:`Use source colors instead of grayscale`},classicGreen:{type:X,default:!1,desc:`Use an authentic Matrix green monitor look instead of source colors`},greenPhosphorGlow:{type:X,default:!1,desc:`Add a subtle phosphor bloom around characters when classic green mode is enabled`},background:{type:r,default:`black`,desc:`Background fill color`}},p_={cellSize:f_.cellSize.default,charset:f_.charset.default,sourceInfluence:f_.sourceInfluence.default,textDensity:f_.textDensity.default,characterSizeVariation:f_.characterSizeVariation.default,characterFlip:f_.characterFlip.default,color:f_.color.default,classicGreen:f_.classicGreen.default,greenPhosphorGlow:f_.greenPhosphorGlow.default,background:f_.background.default},m_=(e,t)=>{let n=Math.imul(e+1,374761393)^Math.imul(t+1,668265263);return n=(n^n>>>13)>>>0,(Math.imul(n,0x4bf19f61)>>>0)/0xffffffff},h_=(e,t,n)=>{if(n<=0||m_(e,t)>n)return 0;let r=m_(t,e+17);return r<.25?1:r<.5?2:r<.75?3:4},g_=U({name:`ASCII`,func:(e,t=p_)=>{let{cellSize:n,charset:r,sourceInfluence:i,textDensity:a,characterSizeVariation:o,characterFlip:s,color:c,classicGreen:l,greenPhosphorGlow:u,background:d}=t,f=(e=>Array.from(e===o_?l_:e===s_?d_:e===c_?u_:xg(e,Q.ASCII_ART)))(r),p=Math.max(1,Math.round(n)),m=l&&u;if(t._webglAcceleration!==!1&&o<=0&&s<=0&&!m){let t=a_(e,e.width,e.height,f,{size:p,sourceInfluence:i,textDensity:a,coloring:l?`green`:c?`source`:`gray`,background:d});if(t)return J(`ASCII`,`WebGL2`,`cells=${p}px`),t}let h=H(e,!1),g=e.getContext(`2d`),_=h.getContext(`2d`);if(!g||!_)return e;let v=e.width,y=e.height,b=g.getImageData(0,0,v,y).data;_.fillStyle=d,_.fillRect(0,0,v,y),_.textBaseline=`top`,_.shadowBlur=m?Math.max(2,p*.45):0,_.shadowColor=m?`rgba(110, 255, 140, 0.45)`:`transparent`;let x=0,S=e=>{e!==x&&(x=e,_.font=`${e}px monospace`)};for(let e=0;e<y;e+=p)for(let t=0;t<v;t+=p){let n=Math.min(p,v-t),r=Math.min(p,y-e),u=n*r,d=0,m=0,h=0,g=0;for(let i=0;i<r;i+=1)for(let r=0;r<n;r+=1){let n=((e+i)*v+(t+r))*4;d+=b[n],m+=b[n+1],h+=b[n+2],g+=b[n+3]}d/=u,m/=u,h/=u,g/=u;let x=.2126*d+.7152*m+.0722*h,C=x/255*i+(1-i),w=Math.min(1,Math.max(0,1-(1-C)**a)),T=f[Math.round(w*(f.length-1))]||f[f.length-1]||` `;if(l){let e=Math.round(C*220);_.fillStyle=`rgb(${Math.round(e*.05)},${e},${Math.round(e*.05)})`}else if(c)_.fillStyle=`rgba(${Math.round(d)},${Math.round(m)},${Math.round(h)},${g/255})`;else{let e=Math.round(x);_.fillStyle=`rgb(${e},${e},${e})`}let E=Math.floor(t/p),D=Math.floor(e/p),ee=m_(E+101,D+37)*2-1,O=Math.max(.45,1+ee*o),te=Math.max(1,Math.round(p*O)),k=h_(E,D,s);if(k===0&&o<=0){S(te),_.fillText(T,t,e);continue}let A=t+p/2,j=e+p/2;S(te),_.save(),_.translate(A,j),k===1?_.scale(-1,1):k===2?_.scale(1,-1):k===3?_.rotate(Math.PI):k===4&&_.rotate(Math.PI/2),_.fillText(T,-te*.3,-te*.55),_.restore()}return h},options:p_,optionTypes:f_,defaults:p_,noWASM:`Uses 2D canvas fillText for glyph rasterization — no WASM equivalent, browser text rendering is already native-accelerated.`}),__=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec3  u_shadowInk;
uniform vec3  u_highlightInk;
uniform vec3  u_paper;
uniform float u_shadowCurve;
uniform float u_highlightCurve;

void main() {
  vec4 c = texture(u_source, v_uv);
  float lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  float density = max(0.0, 1.0 - lum);
  // Shadow ink density: full in the deep tones, clearing to paper in highlights.
  float dShadow = clamp(pow(density, max(0.25, u_shadowCurve)), 0.0, 1.0);
  // Second ink density: a midtone bump that clears at both black and white, so it
  // overprints the shadow ink through the midtones instead of tracking it linearly.
  float bump = 4.0 * lum * density;
  float dHighlight = clamp(0.72 * pow(bump, max(0.25, u_highlightCurve)), 0.0, 1.0);
  // Subtractive composite over paper, density-ordered like a duplex print:
  // paper base -> second ink -> shadow ink on top.
  vec3 outRgb = mix(u_paper, u_highlightInk, dHighlight);
  outRgb = mix(outRgb, u_shadowInk, dShadow);
  fragColor = vec4(clamp(outRgb, 0.0, 1.0), c.a);
}
`,v_=null,y_=(e,t,n,r,i,a,s,c)=>{let l=L();if(!l)return null;let{gl:u,canvas:d}=l,f=(e=>v_||={prog:o(e,__,[`u_source`,`u_shadowInk`,`u_highlightInk`,`u_paper`,`u_shadowCurve`,`u_highlightCurve`])})(u),p=I(u);q(d,t,n);let m=K(u,`duotone:source`,t,n);return G(u,m,e),y(u,null,t,n,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.prog.uniforms.u_source,0),u.uniform3f(f.prog.uniforms.u_shadowInk,r[0]/255,r[1]/255,r[2]/255),u.uniform3f(f.prog.uniforms.u_highlightInk,i[0]/255,i[1]/255,i[2]/255),u.uniform3f(f.prog.uniforms.u_paper,a[0]/255,a[1]/255,a[2]/255),u.uniform1f(f.prog.uniforms.u_shadowCurve,s),u.uniform1f(f.prog.uniforms.u_highlightCurve,c)},p),V(d,t,n)},b_=e=>{if(Array.isArray(e))return[e[0],e[1],e[2]];if(typeof e==`string`){let t=e.trim().replace(`#`,``);if(t.length===6)return[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)];if(t.length===3)return[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]}return[0,0,0]},x_={shadowColor:{type:B,default:[13,2,33],desc:`Shadow ink laid over paper through the deep tones`},highlightColor:{type:B,default:[255,107,107],desc:`Second ink overprinting through the midtones`},paperColor:{type:B,default:[244,237,224],desc:`Paper stock shown through the highlights`},shadowCurve:{type:P,range:[.5,2],step:.05,default:1,desc:`Gamma of the shadow-ink density curve`},highlightCurve:{type:P,range:[.5,2],step:.05,default:1,desc:`Width of the second-ink midtone density bump`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},S_={shadowColor:x_.shadowColor.default,highlightColor:x_.highlightColor.default,paperColor:x_.paperColor.default,shadowCurve:x_.shadowCurve.default,highlightCurve:x_.highlightCurve.default,palette:{...x_.palette.default,options:{levels:256}}},C_=U({name:`Duotone`,func:(e,t=S_)=>{let n={...S_,...t},r=e.width,i=e.height,a=ft(b_(n.shadowColor),S_.shadowColor),o=ft(b_(n.highlightColor),S_.highlightColor),s=ft(b_(n.paperColor),S_.paperColor),c=W(n.shadowCurve,S_.shadowCurve,.5,2),l=W(n.highlightCurve,S_.highlightCurve,.5,2),u=mt(n.palette,S_.palette),d=y_(e,r,i,[a[0],a[1],a[2]],[o[0],o[1],o[2]],[s[0],s[1],s[2]],c,l);if(!d)return e;let f=Z(u),p=f?d:T(d,r,i,u);return J(`Duotone`,`WebGL2`,f?``:`+palettePass`),p??e},options:S_,optionTypes:x_,defaults:S_,description:`Two-ink print duotone: shadow and midtone inks with separate density curves overprinted over paper for a true tonal crossover`,requiresGL:!0}),w_={shadowR:{type:P,range:[-100,100],step:1,default:0,desc:`Red shift in shadows`},shadowG:{type:P,range:[-100,100],step:1,default:0,desc:`Green shift in shadows`},shadowB:{type:P,range:[-100,100],step:1,default:0,desc:`Blue shift in shadows`},midtoneR:{type:P,range:[-100,100],step:1,default:0,desc:`Red shift in midtones`},midtoneG:{type:P,range:[-100,100],step:1,default:0,desc:`Green shift in midtones`},midtoneB:{type:P,range:[-100,100],step:1,default:0,desc:`Blue shift in midtones`},highlightR:{type:P,range:[-100,100],step:1,default:0,desc:`Red shift in highlights`},highlightG:{type:P,range:[-100,100],step:1,default:0,desc:`Green shift in highlights`},highlightB:{type:P,range:[-100,100],step:1,default:0,desc:`Blue shift in highlights`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},T_={shadowR:0,shadowG:0,shadowB:0,midtoneR:0,midtoneG:0,midtoneB:0,highlightR:0,highlightG:0,highlightB:0,palette:{...w_.palette.default,options:{levels:256}}},E_=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec3  u_shadow;       // (R, G, B) shift -100..100
uniform vec3  u_midtone;
uniform vec3  u_highlight;
uniform float u_levels;

void main() {
  vec4 c = texture(u_source, v_uv);
  float t = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  float sw = max(0.0, 1.0 - t * 4.0);
  float hw = max(0.0, t * 4.0 - 3.0);
  float mw = 1.0 - sw - hw;

  vec3 d = sw * u_shadow + mw * u_midtone + hw * u_highlight;
  vec3 rgb = clamp(c.rgb + d * (2.55 / 255.0), 0.0, 1.0);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, c.a);
}
`,e1=null,t1=e=>Math.max(0,1-e*4),n1=e=>Math.max(0,e*4-3),r1=e=>1-t1(e)-n1(e),i1=U({name:`Color balance`,func:(e,t=T_)=>{let{shadowR:n,shadowG:r,shadowB:i,midtoneR:a,midtoneG:s,midtoneB:c,highlightR:l,highlightG:u,highlightB:d,palette:f}=t,p=e.width,m=e.height;if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:h,canvas:g}=t,_=(e=>e1||={cb:o(e,E_,[`u_source`,`u_shadow`,`u_midtone`,`u_highlight`,`u_levels`])})(h),v=I(h);q(g,p,m);let b=K(h,`colorBalance:source`,p,m);G(h,b,e),y(h,null,p,m,_.cb,()=>{h.activeTexture(h.TEXTURE0),h.bindTexture(h.TEXTURE_2D,b.tex),h.uniform1i(_.cb.uniforms.u_source,0),h.uniform3f(_.cb.uniforms.u_shadow,n,r,i),h.uniform3f(_.cb.uniforms.u_midtone,a,s,c),h.uniform3f(_.cb.uniforms.u_highlight,l,u,d);let e=Z(f),t=f.options;h.uniform1f(_.cb.uniforms.u_levels,e?t?.levels??256:256)},v);let x=V(g,p,m);if(x){let e=Z(f),t=e?x:T(x,p,m,f);if(t)return J(`Color balance`,`WebGL2`,e?`direct`:`direct+palettePass`),t}}}h(`Color balance`,!1,`fallback JS`);let g=H(e,!1),_=e.getContext(`2d`),v=g.getContext(`2d`);if(!_||!v)return e;let b=_.getImageData(0,0,p,m).data,x=new Uint8ClampedArray(b.length);for(let e=0;e<p;e+=1)for(let t=0;t<m;t+=1){let o=z(e,t,p),m=(b[o]*.2126+b[o+1]*.7152+b[o+2]*.0722)/255,h=t1(m),g=r1(m),_=n1(m),v=h*n+g*a+_*l,y=h*r+g*s+_*u,S=h*i+g*c+_*d,C=un(0,255,Math.round(b[o]+v*2.55)),w=un(0,255,Math.round(b[o+1]+y*2.55)),T=un(0,255,Math.round(b[o+2]+S*2.55)),E=oe(f,k(C,w,T,b[o+3]),f.options);gn(x,o,E[0],E[1],E[2],E[3])}return v.putImageData(new ImageData(x,p,m),0,0),g},options:T_,optionTypes:w_,defaults:T_}),a1={BALANCED:0,CLEAR_DAY:1,GOLDEN_HOUR:2,BLUE_HOUR:3,NEON_NIGHT:4,CHERRY_BLOSSOM:5,NINETIES_CEL:6,RAINY_DAY:7},o1=e=>{let t=(Number.isFinite(e)?e:0)*Math.PI/180;return{x:Math.cos(t),y:Math.sin(t)}},s1=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform int u_look;
uniform float u_shadowCool;
uniform float u_highlightWarm;
uniform float u_blackPoint;
uniform float u_whitePoint;
uniform float u_contrast;
uniform float u_midtoneLift;
uniform float u_highlightRollOff;
uniform float u_vibrance;
uniform float u_chromaDensity;
uniform float u_skinProtect;
uniform float u_mix;

float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

void lookProfile(out vec3 shadow, out vec3 middle, out vec3 highlight) {
  if (u_look == 1) {
    shadow = vec3(0.78, 1.03, 1.18);
    middle = vec3(0.98, 1.02, 1.06);
    highlight = vec3(1.11, 1.055, 0.92);
  } else if (u_look == 2) {
    shadow = vec3(0.83, 0.91, 1.13);
    middle = vec3(1.06, 1.0, 0.91);
    highlight = vec3(1.18, 1.075, 0.78);
  } else if (u_look == 3) {
    shadow = vec3(0.68, 0.83, 1.2);
    middle = vec3(0.87, 0.94, 1.08);
    highlight = vec3(1.08, 0.96, 1.08);
  } else if (u_look == 4) {
    shadow = vec3(0.64, 0.78, 1.22);
    middle = vec3(1.01, 0.84, 1.12);
    highlight = vec3(1.18, 0.9, 1.08);
  } else if (u_look == 5) {
    shadow = vec3(0.98, 0.84, 1.16);
    middle = vec3(1.08, 0.95, 1.02);
    highlight = vec3(1.14, 0.98, 1.02);
  } else if (u_look == 6) {
    shadow = vec3(0.92, 0.98, 0.94);
    middle = vec3(1.07, 1.01, 0.88);
    highlight = vec3(1.1, 1.05, 0.84);
  } else if (u_look == 7) {
    shadow = vec3(0.76, 0.99, 1.16);
    middle = vec3(0.88, 1.01, 1.06);
    highlight = vec3(0.95, 1.03, 1.05);
  } else {
    shadow = vec3(0.86, 0.98, 1.1);
    middle = vec3(1.0);
    highlight = vec3(1.08, 1.035, 0.92);
  }
}

float toneCurve(float value) {
  float black = u_blackPoint / 255.0;
  float white = max(black + 1.0 / 255.0, u_whitePoint / 255.0);
  float n = clamp((value - black) / (white - black), 0.0, 1.0);
  n = clamp(0.5 + (n - 0.5) * (1.0 + u_contrast), 0.0, 1.0);
  n = pow(n, exp(-u_midtoneLift * 1.8));
  float shoulder = 1.0 - pow(max(1.0 - n, 0.0), 1.0 / (1.0 + u_highlightRollOff * 0.75));
  return mix(n, shoulder, u_highlightRollOff * 0.7);
}

float skinConfidence(vec3 source, float y) {
  float cb = source.b - y;
  float cr = source.r - y;
  float warm = smoothstep(0.025, 0.09, cr) * (1.0 - smoothstep(0.3, 0.42, cr));
  float blue = smoothstep(-0.3, -0.035, cb) * (1.0 - smoothstep(-0.035, 0.025, cb));
  float ordering = smoothstep(0.0, 0.055, source.r - source.g)
    * smoothstep(-0.035, 0.05, source.g - source.b);
  return clamp(warm * blue * ordering, 0.0, 1.0);
}

void main() {
  vec4 sampleColor = texture(u_source, v_uv);
  vec3 source = sampleColor.rgb;
  float sourceLuma = lum(source);
  float targetLuma = toneCurve(sourceLuma);
  // Evening and night are darker, not only bluer. Lights stay lights.
  float dusk = u_look == 3 ? 1.35 : u_look == 4 ? 1.7 : u_look == 7 ? 1.12 : 1.0;
  targetLuma = pow(targetLuma, dusk);
  vec3 base = sourceLuma > 0.0001 ? source * (targetLuma / sourceLuma) : vec3(targetLuma);
  base = clamp(base, 0.0, 1.0);

  vec3 shadowTint, middleTint, highlightTint;
  lookProfile(shadowTint, middleTint, highlightTint);
  float shadowWeight = 1.0 - smoothstep(0.16, 0.58, targetLuma);
  float highlightWeight = smoothstep(0.54, 0.91, targetLuma);
  float middleWeight = max(0.0, 1.0 - shadowWeight - highlightWeight);

  // The source gets purer first, so that a tint is not made stronger with it.
  float saturation = max(base.r, max(base.g, base.b)) - min(base.r, min(base.g, base.b));
  float chromaScale = 1.0 + u_vibrance * (1.0 - saturation) * 0.72
    + u_chromaDensity * saturation * (1.0 - targetLuma) * 0.38;
  if (u_look == 7) chromaScale *= 0.72;
  vec3 graded = max(vec3(targetLuma) + (base - vec3(targetLuma)) * chromaScale, 0.0);
  graded *= mix(vec3(1.0), shadowTint, shadowWeight * u_shadowCool);
  graded *= mix(vec3(1.0), middleTint, middleWeight * 0.7);
  graded *= mix(vec3(1.0), highlightTint, highlightWeight * u_highlightWarm);

  float gradedLuma = max(lum(graded), 0.0001);
  vec3 lumaRestored = graded * (targetLuma / gradedLuma);
  graded = mix(graded, lumaRestored, 0.68);

  float protectedSkin = skinConfidence(source, sourceLuma) * u_skinProtect;
  graded = mix(graded, base, protectedSkin * 0.78);
  vec3 result = mix(source, clamp(graded, 0.0, 1.0), u_mix);
  fragColor = vec4(result, sampleColor.a);
}`,c1=null,l1=(e,t,n,r,i,a,s,c,l,u,d,f,p,m,h)=>{let g=L();if(!g)return null;let{gl:_,canvas:v}=g,b=(e=>c1||=o(e,s1,[`u_source`,`u_look`,`u_shadowCool`,`u_highlightWarm`,`u_blackPoint`,`u_whitePoint`,`u_contrast`,`u_midtoneLift`,`u_highlightRollOff`,`u_vibrance`,`u_chromaDensity`,`u_skinProtect`,`u_mix`]))(_),x=K(_,`animeColorGrade:source`,t,n);return G(_,x,e),q(v,t,n),y(_,null,t,n,b,()=>{_.activeTexture(_.TEXTURE0),_.bindTexture(_.TEXTURE_2D,x.tex),_.uniform1i(b.uniforms.u_source,0),_.uniform1i(b.uniforms.u_look,r),_.uniform1f(b.uniforms.u_shadowCool,i),_.uniform1f(b.uniforms.u_highlightWarm,a),_.uniform1f(b.uniforms.u_blackPoint,s),_.uniform1f(b.uniforms.u_whitePoint,c),_.uniform1f(b.uniforms.u_contrast,l),_.uniform1f(b.uniforms.u_midtoneLift,u),_.uniform1f(b.uniforms.u_highlightRollOff,d),_.uniform1f(b.uniforms.u_vibrance,f),_.uniform1f(b.uniforms.u_chromaDensity,p),_.uniform1f(b.uniforms.u_skinProtect,m),_.uniform1f(b.uniforms.u_mix,h)},I(_)),V(v,t,n)},u1={look:{type:l,options:[{name:`Balanced`,value:`BALANCED`},{name:`Clear day`,value:`CLEAR_DAY`},{name:`Golden hour`,value:`GOLDEN_HOUR`},{name:`Blue hour`,value:`BLUE_HOUR`},{name:`Neon night`,value:`NEON_NIGHT`},{name:`Cherry blossom`,value:`CHERRY_BLOSSOM`},{name:`Nineties cel`,value:`NINETIES_CEL`},{name:`Rainy day`,value:`RAINY_DAY`}],default:`CLEAR_DAY`,desc:`Scene color script that sets distinct shadow, base, and highlight hues`},shadowCool:{type:P,range:[0,1],step:.05,default:.8,desc:`Strength of the look's authored shadow color`},highlightWarm:{type:P,range:[0,1],step:.05,default:.6,desc:`Strength of the look's authored highlight color`},blackPoint:{type:P,range:[0,128],step:1,default:0,desc:`Input level mapped to display black`},whitePoint:{type:P,range:[128,255],step:1,default:255,desc:`Input level mapped to display white`},contrast:{type:P,range:[-.5,.5],step:.05,default:.08,desc:`Luminance contrast before the scene color script`},midtoneLift:{type:P,range:[-.5,.5],step:.05,default:.08,desc:`Raise or lower middle values without moving black or white`},highlightRollOff:{type:P,range:[0,1],step:.05,default:.35,desc:`Compress bright values into a softer painted shoulder`},vibrance:{type:P,range:[0,1.5],step:.05,default:.6,desc:`Increase muted chroma more than already-saturated colors`},chromaDensity:{type:P,range:[0,1],step:.05,default:.28,desc:`Deepen saturated colors in darker value regions`},skinProtect:{type:P,range:[0,1],step:.05,default:.65,desc:`Keep likely skin hues closer to the balanced tonal result`},mix:{type:P,range:[0,1],step:.05,default:.9,desc:`Opacity of the complete scene grade over the source`},palette:{type:Y,default:N,desc:`Optional output palette quantization`}},d1={look:u1.look.default,shadowCool:u1.shadowCool.default,highlightWarm:u1.highlightWarm.default,blackPoint:u1.blackPoint.default,whitePoint:u1.whitePoint.default,contrast:u1.contrast.default,midtoneLift:u1.midtoneLift.default,highlightRollOff:u1.highlightRollOff.default,vibrance:u1.vibrance.default,chromaDensity:u1.chromaDensity.default,skinProtect:u1.skinProtect.default,mix:u1.mix.default,palette:{...u1.palette.default,options:{levels:256}}},f1=U({name:`Anime Color Grade`,func:(e,t=d1)=>{let n={...d1,...t},r=e.width,i=e.height,a=l1(e,r,i,(e=>a1[String(e)]??0)(n.look),n.shadowCool,n.highlightWarm,n.blackPoint,n.whitePoint,n.contrast,n.midtoneLift,n.highlightRollOff,n.vibrance,n.chromaDensity,n.skinProtect,n.mix);if(!a)return e;let o=Z(n.palette),s=o?a:T(a,r,i,n.palette);return J(`Anime Color Grade`,`WebGL2`,`${n.look}${o?``:`+palettePass`}`),s??e},optionTypes:u1,options:d1,defaults:d1,description:`Scene-scripted anime grading with authored value colors, soft highlights, dense chroma, and skin protection`,requiresGL:!0}),p1={XDOG:`XDOG`,SOBEL:`SOBEL`,LAPLACIAN:`LAPLACIAN`},m1={SOLID:`SOLID`,OVERLAY:`OVERLAY`},h1=(e,t,n)=>{let r=new Float32Array(t*n);for(let i=1;i<n-1;i+=1)for(let n=1;n<t-1;n+=1){let a=i*t+n;r[a]=Math.abs(e[a-1]+e[a+1]+e[a-t]+e[a+t]-e[a]*4)}return r},g1=(e,t)=>{let n=new Uint8Array(e.length);for(let r=0;r<e.length;r+=1)n[r]=+(e[r]>=t);return n},_1=(e,t,n,r)=>{let i=new Uint8Array(t*n),a=Math.max(0,(r-1)/2),o=Math.ceil(a);for(let r=0;r<n;r+=1)for(let s=0;s<t;s+=1)if(e[r*t+s]!==0)for(let e=-o;e<=o;e+=1)for(let c=-o;c<=o;c+=1){if(Math.hypot(c,e)>a+.35)continue;let o=s+c,l=r+e;o>=0&&o<t&&l>=0&&l<n&&(i[l*t+o]=1)}return i},v1={source:{type:l,options:[{name:`XDoG clean lines`,value:p1.XDOG,desc:`Clean lines that ignore fine texture.`},{name:`Sobel`,value:p1.SOBEL},{name:`Laplacian`,value:p1.LAPLACIAN}],default:p1.XDOG,desc:`Line extractor: multi-scale XDoG suppresses texture; legacy modes retain saved-chain compatibility`},threshold:{type:P,range:[5,180],step:1,default:74,desc:`Minimum structural edge strength that becomes an ink line`},sigma:{type:P,range:[.5,4],step:.1,default:1.15,desc:`Fine Gaussian scale used by XDoG line extraction`},scaleRatio:{type:P,range:[1.2,4],step:.1,default:2.2,desc:`Ratio between XDoG fine and coarse Gaussian scales`},lineSoftness:{type:P,range:[4,80],step:1,default:34,desc:`Soft-threshold slope of XDoG ink edges`},textureSuppression:{type:P,range:[0,1],step:.05,default:.62,desc:`Remove specks and short marks that texture leaves, and join broken lines`},lineWidth:{type:P,range:[.1,4],step:.1,default:1,desc:`Thickness of the final ink contour`},lineColor:{type:B,default:[34,25,31],desc:`Ink line color`},colorTrace:{type:P,range:[0,1],step:.05,default:.4,desc:`Color the lines like what they surround, as skin and hair have in animation`},renderMode:{type:l,options:[{name:`Overlay`,value:m1.OVERLAY,desc:`Draws the lines over the image.`},{name:`Solid`,value:m1.SOLID,desc:`Shows only the lines.`}],default:m1.OVERLAY,desc:`Composite lines over the source or render a standalone line drawing`},overlayMix:{type:P,range:[0,1],step:.05,default:.85,desc:`Opacity of ink over the source in Overlay mode`},bgColor:{type:B,default:[255,255,255],desc:`Paper color used by Solid mode`},palette:{type:Y,default:N,desc:`Optional output palette quantization`}},y1={source:v1.source.default,threshold:v1.threshold.default,sigma:v1.sigma.default,scaleRatio:v1.scaleRatio.default,lineSoftness:v1.lineSoftness.default,textureSuppression:v1.textureSuppression.default,lineWidth:v1.lineWidth.default,lineColor:v1.lineColor.default,colorTrace:v1.colorTrace.default,renderMode:v1.renderMode.default,overlayMix:v1.overlayMix.default,bgColor:v1.bgColor.default,palette:{...v1.palette.default,options:{levels:256}}},b1=16,x1=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
void main() {
  vec3 color = texture(u_source, v_uv).rgb;
  fragColor = vec4(dot(color, vec3(0.2126, 0.7152, 0.0722)), 0.0, 0.0, 1.0);
}`,S1=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2 u_res;
uniform vec2 u_axis;
uniform int u_radius;
uniform float u_weights[33];
void main() {
  vec2 pixel = v_uv * u_res;
  float total = 0.0;
  for (int offset = -${b1}; offset <= ${b1}; offset++) {
    if (offset < -u_radius || offset > u_radius) continue;
    vec2 samplePixel = clamp(pixel + u_axis * float(offset), vec2(0.5), u_res - vec2(0.5));
    total += texture(u_input, samplePixel / u_res).r * u_weights[offset + ${b1}];
  }
  fragColor = vec4(total, 0.0, 0.0, 1.0);
}`,C1=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform vec2 u_res;
`,w1=`${C1}
uniform sampler2D u_source;
uniform sampler2D u_fine;
uniform sampler2D u_coarse;
uniform int u_mode;
uniform float u_threshold;
uniform float u_softness;
uniform float u_textureSuppression;

float lumAt(vec2 uv) { return dot(texture(u_source, clamp(uv, 0.0, 1.0)).rgb, vec3(0.2126, 0.7152, 0.0722)); }

float legacyInk(vec2 uv) {
  vec2 p = 1.0 / u_res;
  float center = lumAt(uv) * 255.0;
  if (u_mode == 2) {
    float laplacian = abs(lumAt(uv - vec2(p.x, 0.0)) * 255.0
      + lumAt(uv + vec2(p.x, 0.0)) * 255.0
      + lumAt(uv - vec2(0.0, p.y)) * 255.0
      + lumAt(uv + vec2(0.0, p.y)) * 255.0 - center * 4.0);
    return smoothstep(u_threshold, u_threshold + 8.0, laplacian);
  }
  float a=lumAt(uv+p*vec2(-1,-1))*255.0, b=lumAt(uv+p*vec2(0,-1))*255.0;
  float c=lumAt(uv+p*vec2(1,-1))*255.0, d=lumAt(uv+p*vec2(-1,0))*255.0;
  float f=lumAt(uv+p*vec2(1,0))*255.0, g=lumAt(uv+p*vec2(-1,1))*255.0;
  float h=lumAt(uv+p*vec2(0,1))*255.0, i=lumAt(uv+p*vec2(1,1))*255.0;
  float gx=(c+2.0*f+i)-(a+2.0*d+g), gy=(g+2.0*h+i)-(a+2.0*b+c);
  return smoothstep(u_threshold, u_threshold + 12.0, length(vec2(gx, gy)));
}

float xdogInk(vec2 uv) {
  float difference = texture(u_fine, uv).r - texture(u_coarse, uv).r;
  float epsilon = (70.0 - u_threshold) / 1024.0;
  float ink = difference >= epsilon ? 0.0 : clamp(-tanh(u_softness * (difference - epsilon)), 0.0, 1.0);
  float structural = smoothstep(0.006, 0.055, abs(difference));
  return ink * mix(1.0, structural, u_textureSuppression);
}

void main() { fragColor = vec4(u_mode == 0 ? xdogInk(v_uv) : legacyInk(v_uv), 0.0, 0.0, 1.0); }`,T1=`${C1}
uniform sampler2D u_ink;
uniform sampler2D u_fine;
uniform float u_clean;
vec2 along(vec2 uv) {
  vec2 p = 1.0 / u_res;
  float x = texture(u_fine, uv + vec2(p.x, 0.0)).r - texture(u_fine, uv - vec2(p.x, 0.0)).r;
  float y = texture(u_fine, uv + vec2(0.0, p.y)).r - texture(u_fine, uv - vec2(0.0, p.y)).r;
  float size = length(vec2(x, y));
  return size > 0.004 ? vec2(-y, x) / size : vec2(0.0);
}
void main() {
  float here = texture(u_ink, v_uv).r;
  float total = here;
  for (int side = -1; side <= 1; side += 2) {
    vec2 uv = v_uv;
    vec2 last = along(uv) * float(side);
    for (int k = 0; k < 5; k++) {
      uv += last / u_res;
      total += texture(u_ink, uv).r;
      vec2 next = along(uv);
      if (next == vec2(0.0)) continue;
      last = dot(next, last) < 0.0 ? -next : next;
    }
  }
  float joined = smoothstep(0.22, 0.62, total / 11.0);
  fragColor = vec4(mix(here, joined, u_clean), 0.0, 0.0, 1.0);
}`,E1=`${C1}
uniform sampler2D u_source;
uniform sampler2D u_ink;
uniform int u_radius;
uniform float u_reach;
uniform vec3 u_lineColor;
uniform vec3 u_bgColor;
uniform float u_colorTrace;
uniform int u_overlay;
uniform float u_overlayMix;

void main() {
  float ink = 0.0;
  vec2 texel = 1.0 / u_res;
  for (int y = -u_radius; y <= u_radius; y++) {
    for (int x = -u_radius; x <= u_radius; x++) {
      if (length(vec2(float(x), float(y))) > u_reach) continue;
      ink = max(ink, texture(u_ink, v_uv + texel * vec2(float(x), float(y))).r);
    }
  }
  vec4 source = texture(u_source, v_uv);
  // A traced line has the color it runs through, much darker and purer.
  float value = dot(source.rgb, vec3(0.2126, 0.7152, 0.0722));
  vec3 traced = clamp(mix(vec3(value), source.rgb, 1.6), 0.0, 1.0) * 0.34;
  vec3 line = mix(u_lineColor, traced, u_colorTrace);
  vec3 base = u_overlay == 1 ? source.rgb : u_bgColor;
  float opacity = ink * (u_overlay == 1 ? u_overlayMix : 1.0);
  fragColor = vec4(mix(base, line, opacity), u_overlay == 1 ? source.a : 1.0);
}`,e0=null,t0=e=>{let t=Math.max(.2,e),n=Math.min(b1,Math.max(1,Math.ceil(t*3))),r=new Float32Array(33),i=0;for(let e=-n;e<=n;e+=1){let n=Math.exp(-(e*e)/(2*t*t));r[e+b1]=n,i+=n}for(let e=-n;e<=n;e+=1)r[e+b1]/=i;return{radius:n,weights:r}},n0=(e,t,n,r,i,a,o,s,c)=>{let{radius:l,weights:u}=t0(c),d=(r,i,a,c)=>{y(e,i,o,s,t,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,r.tex),e.uniform1i(t.uniforms.u_input,0),e.uniform2f(t.uniforms.u_res,o,s),e.uniform2f(t.uniforms.u_axis,a,c),e.uniform1i(t.uniforms.u_radius,l),e.uniform1fv(t.uniforms.u_weights,u)},n)};d(r,i,1,0),d(i,a,0,1)},r0={XDOG:0,SOBEL:1,LAPLACIAN:2},i0=(e,t)=>{let n=L();if(!n)return null;let{gl:r,canvas:i}=n,a=(e=>e0||={luma:o(e,x1,[`u_source`]),blur:o(e,S1,[`u_input`,`u_res`,`u_axis`,`u_radius`,`u_weights`]),ink:o(e,w1,[`u_source`,`u_fine`,`u_coarse`,`u_res`,`u_mode`,`u_threshold`,`u_softness`,`u_textureSuppression`]),join:o(e,T1,[`u_ink`,`u_fine`,`u_res`,`u_clean`]),render:o(e,E1,[`u_source`,`u_ink`,`u_res`,`u_radius`,`u_reach`,`u_lineColor`,`u_bgColor`,`u_colorTrace`,`u_overlay`,`u_overlayMix`])})(r),s=I(r),c=e.width,l=e.height;q(i,c,l);let u=K(r,`animeInk:source`,c,l),d=e=>D(r,e,c,l)??K(r,e,c,l),f=d(`animeInk:luma`),p=d(`animeInk:fineH`),m=d(`animeInk:fine`),h=d(`animeInk:coarseH`),g=d(`animeInk:coarse`);G(r,u,e),y(r,f,c,l,a.luma,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,u.tex),r.uniform1i(a.luma.uniforms.u_source,0)},s),n0(r,a.blur,s,f,p,m,c,l,t.sigma),n0(r,a.blur,s,f,h,g,c,l,t.sigma*t.scaleRatio);let _=K(r,`animeInk:ink`,c,l),v=K(r,`animeInk:joined`,c,l),b=(e,t,n)=>{r.activeTexture(r.TEXTURE0+t),r.bindTexture(r.TEXTURE_2D,n.tex),r.uniform1i(e,t)},x=a.ink.uniforms;y(r,_,c,l,a.ink,()=>{b(x.u_source,0,u),b(x.u_fine,1,m),b(x.u_coarse,2,g),r.uniform2f(x.u_res,c,l),r.uniform1i(x.u_mode,r0[String(t.source)]??0),r.uniform1f(x.u_threshold,t.threshold),r.uniform1f(x.u_softness,t.lineSoftness),r.uniform1f(x.u_textureSuppression,t.textureSuppression)},s);let S=a.join.uniforms;y(r,v,c,l,a.join,()=>{b(S.u_ink,0,_),b(S.u_fine,1,m),r.uniform2f(S.u_res,c,l),r.uniform1f(S.u_clean,t.textureSuppression)},s);let C=Math.min(4,Math.max(0,Math.ceil(t.lineWidth-1))),w=a.render.uniforms;return y(r,null,c,l,a.render,()=>{b(w.u_source,0,u),b(w.u_ink,1,v),r.uniform2f(w.u_res,c,l),r.uniform1i(w.u_radius,C),r.uniform1f(w.u_reach,Math.max(.35,t.lineWidth-.65));let[e,n,i]=t.lineColor;r.uniform3f(w.u_lineColor,e/255,n/255,i/255);let[a,o,s]=t.bgColor;r.uniform3f(w.u_bgColor,a/255,o/255,s/255),r.uniform1f(w.u_colorTrace,t.colorTrace),r.uniform1i(w.u_overlay,+(t.renderMode===m1.OVERLAY)),r.uniform1f(w.u_overlayMix,t.overlayMix)},s),V(i,c,l)},a0=U({name:`Anime Ink Lines`,func:(e,t=y1)=>{let n={...y1,...t},r=e.width,i=e.height;if(R()&&t._webglAcceleration!==!1){let t=i0(e,n);if(t){let e=Z(n.palette),a=e?t:T(t,r,i,n.palette);if(a)return J(`Anime Ink Lines`,`WebGL2`,`${n.source}${e?``:`+palettePass`}`),a}}h(`Anime Ink Lines`,!1,`legacy CPU line fallback`);let a=H(e,!1),o=e.getContext(`2d`),s=a.getContext(`2d`);if(!o||!s)return e;let c=o.getImageData(0,0,r,i).data,l=g(c,r,i),u=_1(g1(String(n.source)===p1.LAPLACIAN?h1(l,r,i):C(l,r,i).magnitude,n.threshold),r,i,n.lineWidth),d=new Uint8ClampedArray(c.length),f=n.renderMode===m1.OVERLAY;for(let e=0;e<i;e+=1)for(let t=0;t<r;t+=1){let i=z(t,e,r),a=u[e*r+t]===1,o=f?[c[i],c[i+1],c[i+2]]:n.bgColor,s=a?f?un(0,1,n.overlayMix):1:0,l=oe(n.palette,k(Math.round(o[0]+(n.lineColor[0]-o[0])*s),Math.round(o[1]+(n.lineColor[1]-o[1])*s),Math.round(o[2]+(n.lineColor[2]-o[2])*s),255),n.palette.options);gn(d,i,l[0],l[1],l[2],255)}return s.putImageData(new ImageData(d,r,i),0,0),a},optionTypes:v1,options:y1,defaults:y1,description:`Clean ink lines, joined along the edges, that can take the color of what they surround`}),o0={DARK:`DARK`,LIGHT:`LIGHT`,BOTH:`BOTH`},s0=`#version 300 es
precision highp float;

uniform sampler2D u_source;
uniform vec2 u_res;
uniform vec2 u_direction;
uniform float u_width;
uniform float u_threshold;
uniform float u_intensity;
uniform float u_halo;
uniform vec3 u_color;
uniform int u_side;
uniform bool u_protectHighlights;

in vec2 v_uv;
out vec4 outColor;

const int STEPS = 8;

float luma(vec3 color) {
  return dot(color, vec3(0.2126, 0.7152, 0.0722));
}

// Preserve the interpolated UV at half-texel ties, but choose the texel
// before a lower-precision nearest sampler can move a diagonal tap.
vec3 tap(vec2 uv) {
  ivec2 at = ivec2(clamp(uv, 0.0, 1.0) * u_res);
  return texelFetch(u_source, clamp(at, ivec2(0), ivec2(u_res) - 1), 0).rgb;
}

// The picture without its texture, so that a rim follows shapes.
vec3 shape(vec2 uv) {
  vec2 p = max(1.0, u_width * 0.4) / u_res;
  return (tap(uv) * 2.0
    + tap(uv + vec2(p.x, p.y)) + tap(uv + vec2(-p.x, p.y))
    + tap(uv + vec2(p.x, -p.y)) + tap(uv - vec2(p.x, p.y))) / 6.0;
}

// How much of a border lies between two places, seen from the side that is lit.
float border(vec3 here, vec3 there) {
  vec3 delta = there - here;
  float size = sqrt(dot(delta, delta) / 3.0);
  float brighter = luma(there) - luma(here);
  if (u_side == 0) size *= smoothstep(0.0, 0.06, brighter);
  else if (u_side == 1) size *= smoothstep(0.0, 0.06, -brighter);
  return smoothstep(u_threshold, u_threshold + 0.14, size);
}

void main() {
  vec4 source = texture(u_source, v_uv);
  vec3 here = shape(v_uv);
  float rim = 0.0;
  float glow = 0.0;
  for (int k = 1; k <= STEPS; k++) {
    float part = float(k) / float(STEPS);
    // The closer the border, the brighter: a rim fades into the shape.
    float near = border(here, shape(v_uv + u_direction * u_width * part / u_res));
    rim = max(rim, near * (1.0 - part * part * 0.75));
    glow += border(here, shape(v_uv + u_direction * u_width * (1.0 + part * 4.0) / u_res)) * (1.0 - part);
  }
  float guard = u_protectHighlights ? 1.0 - smoothstep(0.76, 1.0, luma(source.rgb)) * 0.75 : 1.0;
  float strength = (rim + glow / float(STEPS) * 1.6 * u_halo) * u_intensity * guard;
  vec3 light = clamp(u_color * strength, 0.0, 1.0);
  // Past full strength the core of the rim burns out to white.
  light = mix(light, vec3(1.0), clamp(strength - 1.0, 0.0, 1.0) * rim * 0.7);
  outColor = vec4(1.0 - (1.0 - source.rgb) * (1.0 - light), source.a);
}`,c0={angle:{type:P,range:[-180,180],step:1,default:-38,desc:`Where the light comes from: 0 is the right, -90 the top`},width:{type:P,range:[1,24],step:.5,default:6,desc:`How far the light reaches into a shape`},side:{type:l,options:[{name:`Darker side`,value:o0.DARK,desc:`Lights shapes that stand before something brighter.`},{name:`Brighter side`,value:o0.LIGHT,desc:`Lights shapes that stand before something darker.`},{name:`Both`,value:o0.BOTH}],default:o0.DARK,desc:`Which side of a border is lit`},threshold:{type:P,range:[.01,.4],step:.01,default:.12,desc:`Minimum directional color contrast that receives rim light`},intensity:{type:P,range:[0,2],step:.05,default:.9,desc:`Brightness of the colored contour light`},halo:{type:P,range:[0,1],step:.05,default:.4,desc:`Amount of broader glow surrounding the narrow rim`},color:{type:B,default:[113,221,255],desc:`Color of the composited rim and halo`},protectHighlights:{type:X,default:!0,desc:`Reduce the effect over highlights that are already near white`}},l0={angle:c0.angle.default,width:c0.width.default,side:c0.side.default,threshold:c0.threshold.default,intensity:c0.intensity.default,halo:c0.halo.default,color:c0.color.default,protectHighlights:c0.protectHighlights.default},u0=U({name:`Anime Rim Light`,func:(e,t=l0)=>{let n={...l0,...t},r=o1(n.angle),i=n.color,a=xt({source:e,width:e.width,height:e.height,key:`anime-rim-light-v2`,fragmentShader:s0,uniformNames:[`u_direction`,`u_width`,`u_threshold`,`u_intensity`,`u_halo`,`u_color`,`u_side`,`u_protectHighlights`],setUniforms:(e,t)=>{e.uniform2f(t.u_direction,r.x,-r.y),e.uniform1f(t.u_width,n.width),e.uniform1f(t.u_threshold,n.threshold),e.uniform1f(t.u_intensity,n.intensity),e.uniform1f(t.u_halo,n.halo),e.uniform3f(t.u_color,i[0]/255,i[1]/255,i[2]/255),e.uniform1i(t.u_side,n.side===o0.DARK?0:n.side===o0.LIGHT?1:2),e.uniform1i(t.u_protectHighlights,+!!n.protectHighlights)}});return a&&J(`Anime Rim Light`,`WebGL2`,`angle=${n.angle} width=${n.width}`),a??e},optionTypes:c0,options:l0,defaults:l0,description:`Directional colored contour light for anime-style compositing and dramatic scene accents`,requiresGL:!0}),d0=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_strength;
uniform float u_horizon;
uniform float u_softness;
uniform float u_highlightBloom;
uniform vec3  u_tint;       // 0..255
uniform int   u_depthMode;  // 0 hybrid, 1 vertical, 2 luma
${el}

float ss(float a, float b, float v) {
  float t = clamp((v - a) / max(1e-6, b - a), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  vec4 c = texture(u_source, vec2((jsX + 0.5) / u_res.x, 1.0 - (jsY + 0.5) / u_res.y));
  vec3 srcN = c.rgb;

  float yNorm = u_res.y <= 1.0 ? 0.0 : jsY / (u_res.y - 1.0);
  float verticalDepth = 1.0 - ss(u_horizon - u_softness, u_horizon + u_softness, yNorm);

  float luma = 0.2126 * srcN.r + 0.7152 * srcN.g + 0.0722 * srcN.b;
  float depth = u_depthMode == 1
    ? verticalDepth
    : u_depthMode == 2
      ? luma
      : verticalDepth * 0.65 + luma * 0.35;

  // Koschmieder transmission and linear-light airlight composite.
  float beta = u_strength * 4.0;
  float t = exp(-beta * clamp(depth, 0.0, 1.0));
  vec3 srcLin = oc_srgbToLinear(srcN);
  vec3 airLin = oc_srgbToLinear(u_tint / 255.0);
  vec3 outLin = srcLin * t + airLin * (1.0 - t);

  // Highlight bloom: bright regions within the haze glow toward white.
  float bloom = u_highlightBloom * (1.0 - t) * ss(0.55, 1.0, luma);
  outLin += (vec3(1.0) - outLin) * (bloom * 0.5);

  fragColor = vec4(oc_linearToSrgb(clamp(outLin, 0.0, 1.0)), c.a);
}
`,f0=null,p0=(e,t,n,r,i,a,s,c,l)=>{let u=L();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>f0||={prog:o(e,d0,[`u_source`,`u_res`,`u_strength`,`u_horizon`,`u_softness`,`u_highlightBloom`,`u_tint`,`u_depthMode`])})(d),m=I(d);q(f,t,n);let h=K(d,`atmosphericHaze:source`,t,n);return G(d,h,e),y(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.prog.uniforms.u_source,0),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform1f(p.prog.uniforms.u_strength,r),d.uniform1f(p.prog.uniforms.u_horizon,i),d.uniform1f(p.prog.uniforms.u_softness,a),d.uniform1f(p.prog.uniforms.u_highlightBloom,s),d.uniform3f(p.prog.uniforms.u_tint,c[0],c[1],c[2]),d.uniform1i(p.prog.uniforms.u_depthMode,l)},m),V(f,t,n)},m0={LUMA:`LUMA`,VERTICAL:`VERTICAL`,HYBRID:`HYBRID`},h0={strength:{type:P,range:[0,1],step:.05,default:.45,desc:`Blend strength of the atmospheric haze`},horizon:{type:P,range:[0,1],step:.01,default:.42,desc:`Approximate horizon line; higher values push haze lower in the frame`},softness:{type:P,range:[.05,.6],step:.01,default:.18,desc:`How gradually the haze rolls in around the horizon`},highlightBloom:{type:P,range:[0,1],step:.05,default:.25,desc:`Extra glow on bright regions within the haze`},tint:{type:B,default:[168,206,255],desc:`Atmospheric tint color`},depthMode:{type:l,options:[{name:`Hybrid`,value:m0.HYBRID,desc:`Uses height in the frame and brightness together.`},{name:`Vertical`,value:m0.VERTICAL,desc:`Goes by height in the frame.`},{name:`Luma`,value:m0.LUMA,desc:`Goes by brightness.`}],default:m0.HYBRID,desc:`How haze depth is estimated from the image`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},g0={strength:h0.strength.default,horizon:h0.horizon.default,softness:h0.softness.default,highlightBloom:h0.highlightBloom.default,tint:h0.tint.default,depthMode:h0.depthMode.default,palette:{...h0.palette.default,options:{levels:256}}},_0=U({name:`Atmospheric Haze`,func:(e,t=g0)=>{let n=W(t.strength,g0.strength,0,1),r=W(t.horizon,g0.horizon,0,1),i=W(t.softness,g0.softness,.05,.6),a=W(t.highlightBloom,g0.highlightBloom,0,1),o=ft(t.tint,g0.tint),s=pt(t.depthMode,[m0.HYBRID,m0.VERTICAL,m0.LUMA],g0.depthMode),c=t.palette??g0.palette,l=e.width,u=e.height,d=s===m0.HYBRID?0:s===m0.VERTICAL?1:2,f=p0(e,l,u,n,r,i,a,[o[0],o[1],o[2]],d);if(!f)return e;let p=Z(c),m=p?f:T(f,l,u,c);return J(`Atmospheric Haze`,`WebGL2`,`mode=${s} strength=${n}${p?``:`+palettePass`}`),m??e},optionTypes:h0,options:g0,defaults:g0,requiresGL:!0}),v0=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform int u_mode;
uniform float u_skyStart;
uniform vec3 u_gradientTop;
uniform vec3 u_gradientBottom;
uniform float u_cloudAmount;
uniform float u_cloudSoftness;
uniform float u_cloudScale;
uniform float u_horizonGlow;
uniform float u_maskTolerance;
uniform float u_blend;

float hash(vec2 p) {
  uvec2 q = uvec2(ivec2(p) + 32768) * uvec2(1597334673u, 3812015801u);
  return float((q.x ^ q.y) * 1597334673u >> 8u) / 16777215.0;
}
float noise(vec2 p) {
  vec2 cell = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(cell), hash(cell + vec2(1,0)), f.x),
    mix(hash(cell + vec2(0,1)), hash(cell + vec2(1)), f.x), f.y);
}
float fbm(vec2 p) {
  float value = 0.0, amplitude = 0.5;
  mat2 rotateScale = mat2(1.58, 1.17, -1.17, 1.58);
  for (int octave = 0; octave < 4; octave++) {
    value += noise(p) * amplitude;
    p = rotateScale * p + vec2(7.3, 3.9);
    amplitude *= 0.5;
  }
  return value;
}
// Heaped clouds: round heads that stick out upwards, over a flatter base.
float cloudBody(vec2 p) {
  float mass = fbm(p * vec2(0.55, 0.9) + vec2(3.1, 8.7));
  float heads = 0.0, amplitude = 0.5;
  vec2 q = p * 2.1;
  for (int octave = 0; octave < 4; octave++) {
    heads += (1.0 - abs(noise(q) * 2.0 - 1.0)) * amplitude;
    q = q * 2.05 + vec2(1.7, 9.2);
    amplitude *= 0.5;
  }
  return mass * 0.72 + heads * 0.3;
}

// How much a color looks like sky: blue, or pale and not too dark.
float skyColor(vec3 c) {
  float high = max(c.r, max(c.g, c.b)), low = min(c.r, min(c.g, c.b));
  float saturation = high > 0.001 ? (high - low) / high : 0.0;
  float blue = smoothstep(0.0, 0.12, c.b - max(c.r * 1.02, c.g * 0.9)) * smoothstep(0.28, 0.6, high);
  float pale = smoothstep(0.38, 0.66, high) * (1.0 - smoothstep(0.12, 0.4, saturation));
  return max(blue, pale * mix(0.2, 1.0, u_maskTolerance));
}

void main() {
  vec4 sampleColor = texture(u_source, v_uv);
  vec3 source = sampleColor.rgb;
  float imageY = 1.0 - v_uv.y;
  float region = 1.0 - smoothstep(max(0.02, u_skyStart - 0.1), u_skyStart + 0.035, imageY);
  float skyPosition = clamp(imageY / max(u_skyStart, 0.001), 0.0, 1.0);

  // What lies around decides too, so a dark spot in the sky is no hole, and a white wall is no sky.
  float evidence = 0.0;
  vec3 mean = vec3(0.0);
  for (int k = 0; k < 16; k++) {
    float turn = float(k) * 2.39996323;
    vec2 offset = vec2(cos(turn), sin(turn)) * sqrt((float(k) + 0.5) / 16.0) * u_res.y * 0.035;
    vec3 near = texture(u_source, clamp(v_uv + offset / u_res, 0.5 / u_res, 1.0 - 0.5 / u_res)).rgb;
    evidence += skyColor(near) / 16.0;
    mean += near / 16.0;
  }
  float own = smoothstep(0.2, 0.55, skyColor(source));
  float around = smoothstep(0.3, 0.7, evidence);
  float smooth_ = 1.0 - smoothstep(0.16, 0.42, length(source - mean));
  float skyMask = region * own * around * smooth_ * u_blend;

  vec3 target = mix(u_gradientTop, u_gradientBottom, pow(skyPosition, 0.82));
  float near_ = (skyPosition - 0.95) / 0.22;
  float horizon = exp(-near_ * near_);
  target = mix(target, vec3(1.0, 0.82, 0.66), horizon * u_horizonGlow * 0.4);

  if (u_mode == 1 && u_cloudAmount > 0.0) {
    vec2 at = vec2(v_uv.x * u_res.x / max(u_res.y, 1.0), imageY) * u_cloudScale;
    // Clouds get flatter and smaller towards the horizon.
    at.y *= 1.0 + skyPosition * 0.9;
    at.x *= 1.0 + skyPosition * 0.35;
    float body = cloudBody(at);
    float cover = mix(0.74, 0.4, u_cloudAmount);
    float feather = mix(0.012, 0.13, u_cloudSoftness);
    float cloud = smoothstep(cover - feather, cover + feather, body);
    // Lit from above: what has cloud over it lies in shadow.
    float above = cloudBody(at - vec2(0.12, 0.34));
    float shade = smoothstep(-0.02, 0.16, above - cover + 0.02) * smoothstep(0.0, 0.2, body - cover + 0.04);
    vec3 shadow = mix(u_gradientTop, vec3(0.86, 0.88, 0.97), 0.72);
    vec3 lit = mix(vec3(1.0, 0.995, 0.98), vec3(1.0, 0.93, 0.85), horizon * u_horizonGlow);
    vec3 cloudColor = mix(lit, shadow, smoothstep(0.3, 0.42 + feather * 2.0, shade) * 0.85);
    target = mix(target, cloudColor, cloud);
  }

  fragColor = vec4(clamp(mix(source, target, skyMask), 0.0, 1.0), sampleColor.a);
}`,y0=null,b0=(e,t,n,r,i,a,s,c,l,u,d,f,p)=>{let m=L();if(!m)return null;let{gl:h,canvas:g}=m,_=(e=>y0||=o(e,v0,[`u_source`,`u_res`,`u_mode`,`u_skyStart`,`u_gradientTop`,`u_gradientBottom`,`u_cloudAmount`,`u_cloudSoftness`,`u_cloudScale`,`u_horizonGlow`,`u_maskTolerance`,`u_blend`]))(h),v=I(h);q(g,t,n);let b=K(h,`animeSky:source`,t,n);return G(h,b,e),y(h,null,t,n,_,()=>{h.activeTexture(h.TEXTURE0),h.bindTexture(h.TEXTURE_2D,b.tex),h.uniform1i(_.uniforms.u_source,0),h.uniform2f(_.uniforms.u_res,t,n),h.uniform1i(_.uniforms.u_mode,+!!r),h.uniform1f(_.uniforms.u_skyStart,i),h.uniform3f(_.uniforms.u_gradientTop,a[0]/255,a[1]/255,a[2]/255),h.uniform3f(_.uniforms.u_gradientBottom,s[0]/255,s[1]/255,s[2]/255),h.uniform1f(_.uniforms.u_cloudAmount,c),h.uniform1f(_.uniforms.u_cloudSoftness,l),h.uniform1f(_.uniforms.u_cloudScale,u),h.uniform1f(_.uniforms.u_horizonGlow,d),h.uniform1f(_.uniforms.u_maskTolerance,f),h.uniform1f(_.uniforms.u_blend,p)},v),V(g,t,n)},x0={GRADIENT:`GRADIENT`,CLOUDS:`CLOUDS`},S0={mode:{type:l,options:[{name:`Painted gradient`,value:x0.GRADIENT},{name:`Painted gradient + clouds`,value:x0.CLOUDS}],default:x0.CLOUDS,desc:`Environment treatment applied to likely connected sky regions`},skyStart:{type:P,range:[.15,.85],step:.01,default:.5,desc:`Approximate horizon as a fraction of image height`},gradientTop:{type:B,default:[38,118,226],desc:`Zenith color of the painted sky`},gradientBottom:{type:B,default:[190,230,250],desc:`Near-horizon color of the painted sky`},cloudAmount:{type:P,range:[0,1],step:.05,default:.48,desc:`How much of the sky is covered by clouds`},cloudSoftness:{type:P,range:[0,1],step:.05,default:.25,desc:`Feathering of cloud bodies into the sky`},cloudScale:{type:P,range:[1,12],step:.5,default:3.5,desc:`How many clouds there are: higher makes them smaller`},horizonGlow:{type:P,range:[0,1],step:.05,default:.32,desc:`Warm luminous haze concentrated near the horizon`},maskTolerance:{type:P,range:[0,1],step:.05,default:.6,desc:`How readily pale and gray areas count as sky`},blend:{type:P,range:[0,1],step:.05,default:1,desc:`How strongly the painted sky covers the real one`},palette:{type:Y,default:N,desc:`Optional output palette quantization`}},C0={mode:S0.mode.default,skyStart:S0.skyStart.default,gradientTop:S0.gradientTop.default,gradientBottom:S0.gradientBottom.default,cloudAmount:S0.cloudAmount.default,cloudSoftness:S0.cloudSoftness.default,cloudScale:S0.cloudScale.default,horizonGlow:S0.horizonGlow.default,maskTolerance:S0.maskTolerance.default,blend:S0.blend.default,palette:{...S0.palette.default,options:{levels:256}}},w0=U({name:`Anime Sky`,func:(e,t=C0)=>{let n={...C0,...t},r=e.width,i=e.height,a=b0(e,r,i,n.mode===x0.CLOUDS,n.skyStart,n.gradientTop,n.gradientBottom,n.cloudAmount,n.cloudSoftness,n.cloudScale,n.horizonGlow,n.maskTolerance,n.blend);if(!a)return e;let o=Z(n.palette),s=o?a:T(a,r,i,n.palette);return J(`Anime Sky`,`WebGL2`,`${n.mode}${o?``:`+palettePass`}`),s??e},optionTypes:S0,options:C0,defaults:C0,description:`Paints over the sky with a deep blue gradient, heaped clouds and light at the horizon`,requiresGL:!0}),T0=`#version 300 es
precision highp float;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_radius;
uniform float u_merge;
uniform float u_edge;
uniform float u_brush;
uniform float u_shadow;
in vec2 v_uv;
out vec4 fragColor;

float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

vec4 hash(uvec2 cell, uint layer) {
  uvec4 v = uvec4(cell, layer, cell.x ^ (cell.y << 7)) * 1664525u + 1013904223u;
  v.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z;
  v ^= v >> 16u;
  v.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z;
  return vec4(v >> 8u) / 16777215.0;
}

// Greens and autumn colors, but not skin, which is paler and redder.
float leaf(vec3 c) {
  float high = max(c.r, max(c.g, c.b));
  float saturation = high > 0.0 ? (high - min(c.r, min(c.g, c.b))) / high : 0.0;
  float green = smoothstep(-0.02, 0.1, c.g - max(c.r * 0.9, c.b * 0.95));
  float autumn = smoothstep(0.12, 0.35, min(c.r, c.g) - c.b) * smoothstep(0.35, 0.6, saturation);
  return smoothstep(0.08, 0.25, saturation) * max(green, autumn * 0.8);
}

vec3 paintAt(vec2 px, float size) {
  vec2 p = size * 0.45 / u_res;
  vec2 uv = clamp(px / u_res, 0.5 / u_res, 1.0 - 0.5 / u_res);
  return (texture(u_source, uv).rgb * 2.0
    + texture(u_source, uv + vec2(p.x, 0.0)).rgb + texture(u_source, uv - vec2(p.x, 0.0)).rgb
    + texture(u_source, uv + vec2(0.0, p.y)).rgb + texture(u_source, uv - vec2(0.0, p.y)).rgb) / 6.0;
}

// The dab on top at a place: its center, and how much of it covers the pixel.
vec3 dab(vec2 px, float size, uint layer) {
  vec2 cell = floor(px / size);
  vec3 found = vec3(px, 0.0);
  float top = -1.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 at = cell + vec2(float(x), float(y));
    vec4 h = hash(uvec2(ivec2(at) + 4096), layer);
    if (h.w <= top) continue;
    vec2 center = (at + 0.15 + h.xy * 0.7) * size;
    float angle = h.z * 6.2831853;
    vec2 d = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * (px - center) / size;
    // Pointed like a leaf, or like the mark of a round brush.
    float r = length(d * vec2(0.95, 1.75)) + 0.1 * sin(atan(d.y, d.x) * 5.0 + h.x * 6.0) * length(d);
    float cover = 1.0 - smoothstep(0.86 - 1.2 / size, 0.86, r);
    if (cover > 0.5) { top = h.w; found = vec3(center, 1.0); }
  }
  return found;
}

void main() {
  vec2 px = v_uv * u_res;
  vec4 source = texture(u_source, v_uv);
  float size = u_radius * 2.4 + 2.0;
  vec3 paint = paintAt(px, size);
  vec3 large = dab(px, size * 1.7, 1u);
  if (large.z > 0.0) paint = paintAt(large.xy, size * 1.4);
  vec3 small = dab(px, size, 2u);
  if (small.z > 0.0) {
    vec3 color = paintAt(small.xy, size * 0.6);
    // Only the light catches single leaves. Shadows stay one mass.
    if (lum(color) > lum(paint) - 0.02) paint = color;
  }

  float value = lum(paint);
  float steps = mix(24.0, 5.0, u_brush);
  float stepped = (floor(value * steps) + 0.5) / steps;
  vec3 painted = paint * mix(1.0, stepped / max(value, 0.02), 0.85);
  // Cool, deep shadows and warm tips.
  painted = mix(painted, painted * vec3(0.72, 0.92, 1.05), u_shadow * (1.0 - smoothstep(0.1, 0.4, value)));
  painted = mix(painted, painted * vec3(1.1, 1.05, 0.86), smoothstep(0.35, 0.75, value) * 0.6);
  painted = mix(vec3(lum(painted)), painted, 1.0 + 0.35 * u_brush);

  float mask = max(leaf(paint), leaf(source.rgb) * 0.6);
  // A dab must not cross onto something of another color.
  vec3 delta = paint - paintAt(px, size * 0.5);
  mask *= 1.0 - u_edge * smoothstep(0.12, 0.35, length(delta));
  fragColor = vec4(clamp(mix(source.rgb, painted, clamp(mask * u_merge, 0.0, 1.0)), 0.0, 1.0), source.a);
}`,E0={radius:{type:P,range:[1,12],step:1,default:4,desc:`Size of the dabs of paint`},regionMerge:{type:P,range:[0,1],step:.05,default:1,desc:`How much of the leaves is painted over`},edgePreserve:{type:P,range:[0,1],step:.05,default:.7,desc:`Keep the paint inside the leaves, away from what stands before them`},brushiness:{type:P,range:[0,1],step:.05,default:.5,desc:`Fewer steps of light and purer colors, like gouache`},shadowRetention:{type:P,range:[0,1],step:.05,default:.6,desc:`Turn the shadows between the leaves cool and deep`},palette:{type:Y,default:N,desc:`Optional output palette quantization`}},ev={radius:E0.radius.default,regionMerge:E0.regionMerge.default,edgePreserve:E0.edgePreserve.default,brushiness:E0.brushiness.default,shadowRetention:E0.shadowRetention.default,palette:{...E0.palette.default,options:{levels:256}}},tv=U({name:`Foliage Simplifier`,func:(e,t=ev)=>{let{radius:n,regionMerge:r,edgePreserve:i,brushiness:a,shadowRetention:o,palette:s}={...ev,...t},{width:c,height:l}=e,u=xt({source:e,width:c,height:l,key:`foliage-dabs`,fragmentShader:T0,uniformNames:[`u_radius`,`u_merge`,`u_edge`,`u_brush`,`u_shadow`],setUniforms:(e,t)=>{e.uniform1f(t.u_radius,n),e.uniform1f(t.u_merge,r),e.uniform1f(t.u_edge,i),e.uniform1f(t.u_brush,a),e.uniform1f(t.u_shadow,o)}});if(!u)return e;let d=Z(s)?u:T(u,c,l,s);return J(`Foliage Simplifier`,`WebGL2`,`radius=${n} merge=${r}`),d??e},optionTypes:E0,options:ev,defaults:ev,requiresGL:!0}),nv=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2 u_res;
uniform vec2 u_axis;
uniform int u_radius;
void main() {
  vec4 center = texture(u_input, v_uv);
  vec4 total = center;
  float weightSum = 1.0;
  for (int offset = -12; offset <= 12; offset++) {
    if (offset == 0 || offset < -u_radius || offset > u_radius) continue;
    float distance = float(offset) / float(u_radius);
    vec4 near = texture(u_input, clamp(v_uv + u_axis * float(offset) / u_res, 0.5 / u_res, 1.0 - 0.5 / u_res));
    vec3 delta = near.rgb - center.rgb;
    float weight = exp(-distance * distance * 1.6 - dot(delta, delta) * 55.0);
    total += near * weight;
    weightSum += weight;
  }
  fragColor = total / weightSum;
}`,rv=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_structure;
uniform float u_shadowThreshold;
uniform float u_highlightThreshold;
uniform float u_shadowSteps;
uniform float u_highlightSteps;
uniform float u_edgeSoftness;
uniform float u_bandBias;
uniform vec3 u_shadowTint;
uniform vec3 u_highlightTint;
uniform float u_colorSeparation;
uniform int u_preserveSkin;
uniform float u_mix;

float lum(vec3 color) { return dot(color, vec3(0.2126, 0.7152, 0.0722)); }

float biasTone(float value) { return clamp(value + u_bandBias * (0.5 - value), 0.0, 1.0); }

float toneAt(ivec2 p) { return biasTone(lum(texelFetch(u_structure, p, 0).rgb)); }

// Rounds to a step, with a border as wide as a pixel or the wanted softness.
float quantizeRange(float value, float low, float high, float steps, float border) {
  float count = max(2.0, floor(steps + 0.5)) - 1.0;
  float span = max(high - low, 0.0001);
  float place = clamp((value - low) / span, 0.0, 1.0) * count;
  float width = clamp(border * count / span, 0.001, 0.5);
  float stepped = floor(place) + smoothstep(0.5 - width, 0.5 + width, fract(place));
  return mix(low, high, stepped / count);
}

float skinConfidence(vec3 source, float y) {
  float cb = source.b - y;
  float cr = source.r - y;
  return smoothstep(0.025, 0.09, cr) * (1.0 - smoothstep(0.3, 0.42, cr))
    * smoothstep(-0.3, -0.035, cb) * (1.0 - smoothstep(-0.035, 0.025, cb));
}

void main() {
  vec4 sampleColor = texture(u_source, v_uv);
  vec3 source = sampleColor.rgb;
  vec3 flat_ = texture(u_structure, v_uv).rgb;
  float value = lum(flat_);
  float biased = biasTone(value);
  float shadowEdge = min(u_shadowThreshold, u_highlightThreshold - 0.01);
  float highlightEdge = max(u_highlightThreshold, shadowEdge + 0.01);
  // fwidth can use one slope for a whole 2x2 quad. Use this pixel's row
  // and column, clamping the unpaired last column and top row.
  ivec2 p = ivec2(gl_FragCoord.xy), last = textureSize(u_structure, 0) - 1;
  float dx = toneAt(min(p ^ ivec2(1, 0), last)) - biased;
  float dy = toneAt(min(p ^ ivec2(0, 1), last)) - biased;
  float border = max((abs(dx) + abs(dy)) * 0.75, u_edgeSoftness * 0.25);

  float target;
  if (biased < shadowEdge) {
    target = quantizeRange(biased, min(0.055, shadowEdge * 0.3), shadowEdge, u_shadowSteps, border);
  } else if (biased < highlightEdge) {
    target = quantizeRange(biased, shadowEdge, highlightEdge, max(u_shadowSteps, u_highlightSteps), border);
  } else {
    target = quantizeRange(biased, highlightEdge, 0.97, u_highlightSteps, border);
  }

  // Scaling keeps the paint as pure in the shadow as in the light. Very dark pixels have no hue to keep.
  vec3 paint = mix(vec3(target), flat_ * (target / max(value, 0.02)), smoothstep(0.01, 0.06, value));
  float shadow = 1.0 - smoothstep(shadowEdge - border, shadowEdge + border, biased);
  float light = smoothstep(highlightEdge - border, highlightEdge + border, biased);
  // A cel has its own paint for the shadow, so the color multiplies, and stays as dark as it was.
  vec3 shadowPaint = paint * u_shadowTint / max(lum(u_shadowTint), 0.05);
  vec3 lightPaint = paint * u_highlightTint / max(lum(u_highlightTint), 0.05);
  vec3 authored = mix(paint, shadowPaint, shadow * u_colorSeparation);
  authored = mix(authored, lightPaint, light * u_colorSeparation);
  // Paint is purer than a photo.
  authored = mix(vec3(lum(authored)), authored, 1.22);

  if (u_preserveSkin == 1) {
    float skin = skinConfidence(flat_, value);
    authored = mix(authored, mix(flat_, paint, 0.6), skin * 0.7);
  }
  fragColor = vec4(clamp(mix(source, authored, u_mix), 0.0, 1.0), sampleColor.a);
}`,iv=null,av=(e,t,n,r,i,a,s,c,l,u,d,f,p,m,h)=>{let g=L();if(!g)return null;let{gl:_,canvas:v}=g,b=(e=>iv||={blur:o(e,nv,[`u_input`,`u_res`,`u_axis`,`u_radius`]),final:o(e,rv,[`u_source`,`u_structure`,`u_shadowThreshold`,`u_highlightThreshold`,`u_shadowSteps`,`u_highlightSteps`,`u_edgeSoftness`,`u_bandBias`,`u_shadowTint`,`u_highlightTint`,`u_colorSeparation`,`u_preserveSkin`,`u_mix`])})(_),x=I(_);q(v,t,n);let S=K(_,`animeToneBands:source`,t,n),C=K(_,`animeToneBands:horizontal`,t,n),w=K(_,`animeToneBands:structure`,t,n);G(_,S,e);let T=Math.max(1,Math.min(12,Math.round(r))),E=(e,r,i,a)=>{y(_,r,t,n,b.blur,()=>{_.activeTexture(_.TEXTURE0),_.bindTexture(_.TEXTURE_2D,e),_.uniform1i(b.blur.uniforms.u_input,0),_.uniform2f(b.blur.uniforms.u_res,t,n),_.uniform2f(b.blur.uniforms.u_axis,i,a),_.uniform1i(b.blur.uniforms.u_radius,T)},x)};return E(S.tex,C,1,0),E(C.tex,w,0,1),E(w.tex,C,1,0),E(C.tex,w,0,1),y(_,null,t,n,b.final,()=>{_.activeTexture(_.TEXTURE0),_.bindTexture(_.TEXTURE_2D,S.tex),_.uniform1i(b.final.uniforms.u_source,0),_.activeTexture(_.TEXTURE1),_.bindTexture(_.TEXTURE_2D,w.tex),_.uniform1i(b.final.uniforms.u_structure,1),_.uniform1f(b.final.uniforms.u_shadowThreshold,i),_.uniform1f(b.final.uniforms.u_highlightThreshold,a),_.uniform1f(b.final.uniforms.u_shadowSteps,s),_.uniform1f(b.final.uniforms.u_highlightSteps,c),_.uniform1f(b.final.uniforms.u_edgeSoftness,l),_.uniform1f(b.final.uniforms.u_bandBias,u),_.uniform3f(b.final.uniforms.u_shadowTint,d[0]/255,d[1]/255,d[2]/255),_.uniform3f(b.final.uniforms.u_highlightTint,f[0]/255,f[1]/255,f[2]/255),_.uniform1f(b.final.uniforms.u_colorSeparation,p),_.uniform1i(b.final.uniforms.u_preserveSkin,+!!m),_.uniform1f(b.final.uniforms.u_mix,h)},x),V(v,t,n)},ov={structureScale:{type:P,range:[1,12],step:1,default:5,desc:`How far texture is flattened into one color. Borders stay sharp`},shadowThreshold:{type:P,range:[.05,.65],step:.01,default:.34,desc:`Structural luminance below which pixels receive the authored shadow color`},highlightThreshold:{type:P,range:[.4,.98],step:.01,default:.77,desc:`Structural luminance above which pixels receive the authored highlight color`},shadowSteps:{type:P,range:[2,8],step:1,default:3,desc:`Broad value steps retained in the darker half`},highlightSteps:{type:P,range:[2,8],step:1,default:4,desc:`Broad value steps retained in the brighter half`},edgeSoftness:{type:P,range:[0,.35],step:.01,default:.03,desc:`Narrow transition zone around value-band boundaries`},bandBias:{type:P,range:[-.4,.4],step:.05,default:.03,desc:`Move structural detail toward shadow or highlight regions`},shadowTint:{type:B,default:[82,112,168],desc:`Authored color assigned to shadow value regions`},highlightTint:{type:B,default:[255,240,214],desc:`Authored color assigned to highlight value regions`},colorSeparation:{type:P,range:[0,1],step:.05,default:.4,desc:`Strength of distinct shadow and highlight colors`},preserveSkin:{type:X,default:!0,desc:`Reduce quantization and tinting on likely skin hues`},mix:{type:P,range:[0,1],step:.05,default:.95,desc:`Blend the structured cel-color result over the source`},palette:{type:Y,default:N,desc:`Optional output palette quantization`}},sv={structureScale:ov.structureScale.default,shadowThreshold:ov.shadowThreshold.default,highlightThreshold:ov.highlightThreshold.default,shadowSteps:ov.shadowSteps.default,highlightSteps:ov.highlightSteps.default,edgeSoftness:ov.edgeSoftness.default,bandBias:ov.bandBias.default,shadowTint:ov.shadowTint.default,highlightTint:ov.highlightTint.default,colorSeparation:ov.colorSeparation.default,preserveSkin:ov.preserveSkin.default,mix:ov.mix.default,palette:{...ov.palette.default,options:{levels:256}}},cv=U({name:`Anime Tone Bands`,func:(e,t=sv)=>{let n={...sv,...t},r=e.width,i=e.height,a=av(e,r,i,n.structureScale,n.shadowThreshold,n.highlightThreshold,n.shadowSteps,n.highlightSteps,n.edgeSoftness,n.bandBias,n.shadowTint,n.highlightTint,n.colorSeparation,n.preserveSkin,n.mix);if(!a)return e;let o=Z(n.palette),s=o?a:T(a,r,i,n.palette);return J(`Anime Tone Bands`,`WebGL2`,`structure=${n.structureScale}${o?``:`+palettePass`}`),s??e},optionTypes:ov,options:sv,defaults:sv,description:`Cel shading: flat paint with crisp steps of light, and tinted shadows and highlights`,requiresGL:!0}),lv=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
uniform float u_kappa;
uniform float u_lambda;
uniform int   u_conductance;  // 0 = exp, 1 = quadratic

float conductance(float grad) {
  float t = grad / u_kappa;
  return u_conductance == 0 ? exp(-(t * t)) : 1.0 / (1.0 + t * t);
}

vec4 sampleAt(vec2 uv) {
  uv = clamp(uv, vec2(0.5) / u_res, vec2(1.0) - vec2(0.5) / u_res);
  return texture(u_input, uv);
}

void main() {
  vec4 center = texture(u_input, v_uv);
  vec4 n = sampleAt(v_uv + vec2(0.0,  1.0 / u_res.y));
  vec4 s = sampleAt(v_uv + vec2(0.0, -1.0 / u_res.y));
  vec4 w = sampleAt(v_uv + vec2(-1.0 / u_res.x, 0.0));
  vec4 e = sampleAt(v_uv + vec2( 1.0 / u_res.x, 0.0));
  vec3 dN = n.rgb - center.rgb;
  vec3 dS = s.rgb - center.rgb;
  vec3 dW = w.rgb - center.rgb;
  vec3 dE = e.rgb - center.rgb;
  float centerVisible = step(0.5 / 255.0, center.a);
  float wN = centerVisible * step(0.5 / 255.0, n.a) * min(center.a, n.a);
  float wS = centerVisible * step(0.5 / 255.0, s.a) * min(center.a, s.a);
  float wW = centerVisible * step(0.5 / 255.0, w.a) * min(center.a, w.a);
  float wE = centerVisible * step(0.5 / 255.0, e.a) * min(center.a, e.a);
  float gN = length(dN) * (255.0 / sqrt(3.0));
  float gS = length(dS) * (255.0 / sqrt(3.0));
  float gW = length(dW) * (255.0 / sqrt(3.0));
  float gE = length(dE) * (255.0 / sqrt(3.0));
  vec3 next = center.rgb + u_lambda * (
    wN * conductance(gN) * dN + wS * conductance(gS) * dS
    + wW * conductance(gW) * dW + wE * conductance(gE) * dE
  );
  fragColor = vec4(clamp(next, 0.0, 1.0), center.a);
}
`,uv=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_diffused;
uniform sampler2D u_source;
void main() {
  vec3 rgb = texture(u_diffused, v_uv).rgb;
  float alpha = texture(u_source, v_uv).a;
  fragColor = vec4(clamp(rgb, 0.0, 1.0), alpha);
}
`,dv=null,fv=(e,t,n,r,i,a,s)=>{let c=L();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>dv||={prog:o(e,lv,[`u_input`,`u_res`,`u_kappa`,`u_lambda`,`u_conductance`]),composite:o(e,uv,[`u_diffused`,`u_source`])})(l),f=I(l);q(u,t,n);let p=K(l,`anisotropicDiffusion:src`,t,n);G(l,p,e);let m=D(l,`anisotropicDiffusion:A16f`,t,n),h=D(l,`anisotropicDiffusion:B16f`,t,n);if(!m||!h)return null;let g=p.tex,_=m,v=h,b=e=>{y(l,e,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,g),l.uniform1i(d.prog.uniforms.u_input,0),l.uniform2f(d.prog.uniforms.u_res,t,n),l.uniform1f(d.prog.uniforms.u_kappa,i),l.uniform1f(d.prog.uniforms.u_lambda,a),l.uniform1i(d.prog.uniforms.u_conductance,+!s)},f)},x=Math.max(1,Math.min(50,Math.round(r)));for(let e=0;e<x;e++){b(_),g=_.tex;let e=_;_=v,v=e}return y(l,null,t,n,d.composite,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,g),l.uniform1i(d.composite.uniforms.u_diffused,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.composite.uniforms.u_source,1)},f),V(u,t,n)},pv=`EXP`,mv=`QUADRATIC`,hv={iterations:{type:P,range:[1,50],step:1,default:10,desc:`Number of diffusion passes`},kappa:{type:P,range:[1,200],step:1,default:30,desc:`Edge threshold — lower preserves weaker edges; higher smooths across stronger transitions`},lambda:{type:P,range:[.05,.25],step:.01,default:.2,desc:`Diffusion rate per iteration`},conductance:{type:l,options:[{name:`Exponential (sharp edges)`,value:pv,desc:`Protects strong edges.`},{name:`Quadratic (wide edges)`,value:mv,desc:`Favors large smooth areas over small ones.`}],default:pv,desc:`Edge-stopping function shape`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},gv={iterations:hv.iterations.default,kappa:hv.kappa.default,lambda:hv.lambda.default,conductance:hv.conductance.default,palette:{...hv.palette.default,options:{levels:256}}},_v=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},vv=U({name:`Anisotropic diffusion`,func:(e,t=gv)=>{let n=Math.round(_v(t.iterations,gv.iterations,1,50)),r=_v(t.kappa,gv.kappa,1,200),i=_v(t.lambda,gv.lambda,.05,.25),a=t.conductance===mv?mv:pv,o=t.palette??gv.palette,s=e.width,c=e.height,l=fv(e,s,c,n,r,i,a===pv);if(!l)return ie(s,c);let u=Z(o),d=u?l:T(l,s,c,o);return J(`Anisotropic diffusion`,`WebGL2`,`iter=${n} kappa=${r}${u?``:`+palettePass`}`),d??e},options:gv,optionTypes:hv,defaults:gv,requiresGL:!0}),yv=(e,t=0)=>Number.isFinite(e)?e:t,bv=e=>Math.max(0,Math.min(1,yv(e))),xv=(e,t,n)=>{let r=bv(t),i=Math.max(r,bv(n));return r+Math.round(bv(e)*15)/15*(i-r)},Sv=e=>{let t=Math.max(0,Math.floor(yv(e)));return Math.floor(t/3)*3+1},Cv=(e,t,n,r,i)=>{let a=bv(e),o=Math.max(0,yv(t,1)),s=Math.max(0,yv(n)),c=Math.max(0,yv(r,1)),l=Math.max(0,yv(i,1));return Math.min(l,a*o+a*s*c)},wv=`GRAYSCALE`,Tv=`COLOR`,Ev=`FULL`,ey=`PARTIAL`,ty={mode:{type:l,options:[{name:`Carta (16-gray)`,value:wv},{name:`Kaleido CFA (4096-color proxy)`,value:Tv}],default:wv,desc:`Reflective monochrome ink or a printed color-filter-array proxy with 16 levels per color channel`},refreshMode:{type:l,options:[{name:`Full GC16 clear`,value:Ev},{name:`Partial / direct`,value:ey}],default:ey,desc:`Full updates flash through clearing drives; partial updates retain a changed-pixel residual`},fullRefreshEvery:{type:P,range:[6,240],step:1,default:72,desc:`With video input, begin a full clearing waveform every N frames`},contrast:{type:P,range:[.5,2],step:.05,default:1.2,desc:`Contrast applied before the display's 16-state quantizer`},paperWhite:{type:P,range:[180,255],step:1,default:230,desc:`Brightest achievable reflective-paper value`},inkBlack:{type:P,range:[0,80],step:1,default:15,desc:`Darkest achievable charged-pigment value`},colorSaturation:{type:P,range:[0,1],step:.01,default:.55,desc:`Kaleido color-filter saturation; monochrome mode ignores it`},ghosting:{type:P,range:[0,1],step:.01,default:.25,desc:`Transition-dependent changed-pixel residual in partial refresh mode`},pixelGrid:{type:X,default:!1,desc:`Reveal the three-monochrome-pixel Kaleido color-cell boundaries`},texture:{type:P,range:[0,.3],step:.01,default:.06,desc:`Frame-invariant paper reflectance grain`},pageRefresh:{type:vr,label:`Page refresh`,desc:`Run a short full clearing waveform`,action:(e,t)=>{e.triggerBurst(t,10,4)}},refreshRate:{type:P,range:[1,8],step:1,default:2,desc:`Animated update cadence in frames per second`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Start or stop the update-waveform preview`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.refreshRate||2)}},palette:{type:Y,default:N,desc:`Optional palette mapping applied after the display and refresh simulation`}},ny={mode:ty.mode.default,refreshMode:ty.refreshMode.default,fullRefreshEvery:ty.fullRefreshEvery.default,contrast:ty.contrast.default,paperWhite:ty.paperWhite.default,inkBlack:ty.inkBlack.default,colorSaturation:ty.colorSaturation.default,ghosting:ty.ghosting.default,pixelGrid:ty.pixelGrid.default,texture:ty.texture.default,refreshRate:ty.refreshRate.default,palette:{...ty.palette.default,options:{levels:256}}},ry=(e,t)=>typeof e==`number`&&Number.isFinite(e)?e:t,iy=(e,t,n)=>Math.max(t,Math.min(n,e)),ay=e=>iy(e,0,1),oy=(e,t)=>{let n=Math.imul(e>>>0,374761393)+Math.imul(t>>>0,668265263)+0x85ebca77>>>0;return n=Math.imul((n^n>>>13)>>>0,0x4bf19f61)>>>0,((n=(n^n>>>16)>>>0)&0xffffff)/0xffffff},sy=(e,t,n,r,i,a,o,s)=>{let c=e[t]/255,l=e[t+1]/255,u=e[t+2]/255,d=c*.2126+l*.7152+u*.0722,f=ay(.5+(d-.5)*r+s);if(!n){let e=xv(f,i,a)*255;return[e,e,e]}let p=Math.max(1/255,a-i),m=i+f*p,h=e=>(i+(e=>Math.round(bv(e)*15)/15)(ay((m+(e-d)*o*p-i)/p))*p)*255;return[h(c),h(l),h(u)]},cy=(e,t,n)=>{let r=ay((Math.abs(e-t)/255-.01)/.24),i=e>t?1.15:.85,a=ay(n*r*i);return e*(1-a)+t*a},ly=`#version 300 es
precision highp float;
precision highp int;
precision highp usampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_prev;
uniform vec2 u_res;
uniform int u_hasPrev;
uniform int u_isColor;
uniform float u_contrast;
uniform float u_inkBlack;
uniform float u_paperWhite;
uniform float u_colorSaturation;
uniform float u_texture;
uniform int u_pixelGrid;
uniform int u_phase;
uniform int u_isFullRefresh;
uniform int u_isAnimLoop;
uniform float u_ghosting;
uniform int u_refreshIsPartial;

float paperNoise(float x, float y) {
  uint hash = uint(x) * 374761393u + uint(y) * 668265263u + 2246822519u;
  hash = (hash ^ (hash >> 13u)) * 1274126177u;
  hash ^= hash >> 16u;
  return float(hash & 0x00ffffffu) / 16777215.0;
}

float quantize16(float value) {
  return floor(clamp(value, 0.0, 1.0) * 15.0 + 0.5) / 15.0;
}

vec3 opticalTarget(vec3 source, float grain) {
  float luma = dot(source, vec3(0.2126, 0.7152, 0.0722));
  float contrasted = clamp(0.5 + (luma - 0.5) * u_contrast + grain, 0.0, 1.0);
  float span = max(1.0 / 255.0, u_paperWhite - u_inkBlack);
  if (u_isColor == 0) {
    return vec3(u_inkBlack + quantize16(contrasted) * span);
  }
  float base = u_inkBlack + contrasted * span;
  vec3 optical = clamp((base + (source - vec3(luma)) * u_colorSaturation * span - u_inkBlack) / span, 0.0, 1.0);
  return vec3(u_inkBlack) + vec3(quantize16(optical.r), quantize16(optical.g), quantize16(optical.b)) * span;
}

float residual(float target, float previous) {
  float change = abs(target - previous);
  float transition = clamp((change - 0.01) / 0.24, 0.0, 1.0);
  float direction = target > previous ? 1.15 : 0.85;
  float keep = clamp(u_ghosting * transition * direction, 0.0, 1.0);
  return mix(target, previous, keep);
}

void main() {
  float x = floor(v_uv.x * u_res.x);
  float y = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  vec2 pixelUv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 sourcePixel = texture(u_source, pixelUv);

  if (u_isFullRefresh == 1 && u_isAnimLoop == 1 && u_phase < 2) {
    float drive = u_phase == 0 ? u_paperWhite : u_inkBlack;
    fragColor = vec4(vec3(drive), sourcePixel.a);
    return;
  }

  float sampleX = u_isColor == 1 ? min(floor(x / 3.0) * 3.0 + 1.0, u_res.x - 1.0) : x;
  float sampleY = u_isColor == 1 ? min(floor(y / 3.0) * 3.0 + 1.0, u_res.y - 1.0) : y;
  vec2 sampleUv = vec2((sampleX + 0.5) / u_res.x, 1.0 - (sampleY + 0.5) / u_res.y);
  vec3 sampled = texture(u_source, sampleUv).rgb;
  float grain = (paperNoise(x, y) - 0.5) * u_texture;
  vec3 target = opticalTarget(sampled, grain);

  if (u_isColor == 1 && u_pixelGrid == 1 && (mod(x, 3.0) < 0.5 || mod(y, 3.0) < 0.5)) {
    target *= 0.92;
  }

  if (u_refreshIsPartial == 1 && u_hasPrev == 1 && u_ghosting > 0.0) {
    vec3 previous = texture(u_prev, pixelUv).rgb;
    if (u_isColor == 0) previous = vec3(dot(previous, vec3(0.2126, 0.7152, 0.0722)));
    target = vec3(residual(target.r, previous.r), residual(target.g, previous.g), residual(target.b, previous.b));
  }
  fragColor = vec4(clamp(target, 0.0, 1.0), sourcePixel.a);
}
`,uy=null,dy=(e,t,n,r)=>{if(t.prevTex&&t.w===n&&t.h===r)return t.prevTex;t.prevTex&&e.deleteTexture(t.prevTex);let i=e.createTexture();return i?(e.bindTexture(e.TEXTURE_2D,i),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,n,r,0,e.RGBA,e.UNSIGNED_BYTE,null),t.prevTex=i,t.prevBuf=null,t.w=n,t.h=r,i):null},fy=U({history:{prevOutput:!0},name:`E-ink`,func:(e,t=ny)=>{let n=t.mode===Tv?Tv:wv,r=t.refreshMode===Ev?Ev:ey,i=iy(ry(t.contrast,ny.contrast),.5,2),a=iy(ry(t.inkBlack,ny.inkBlack),0,80)/255,s=iy(ry(t.paperWhite,ny.paperWhite),180,255)/255,c=Math.min(a,s-1/255),l=Math.max(s,c+1/255),u=ay(ry(t.colorSaturation,ny.colorSaturation)),d=ay(ry(t.ghosting,ny.ghosting)),f=iy(ry(t.texture,ny.texture),0,.3),p=iy(Math.round(ry(t.fullRefreshEvery,ny.fullRefreshEvery)),6,240),m=t.pixelGrid===!0,g=t.palette??ny.palette,_=t._prevOutput??null,v=Math.max(0,Math.floor(ry(t._frameIndex,0))),b=!!t._isAnimating,x=!!t._hasVideoInput,S=e.width,C=e.height,w=n===Tv,E=r===Ev,D=2;if(b&&E&&(D=x?v%p<2?v%p:2:v%4),R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:a,canvas:s}=t,p=(e=>uy||={eink:o(e,ly,[`u_source`,`u_prev`,`u_res`,`u_hasPrev`,`u_isColor`,`u_contrast`,`u_inkBlack`,`u_paperWhite`,`u_colorSaturation`,`u_texture`,`u_pixelGrid`,`u_phase`,`u_isFullRefresh`,`u_isAnimLoop`,`u_ghosting`,`u_refreshIsPartial`]),prevTex:null,prevBuf:null,w:0,h:0})(a),h=I(a);q(s,S,C);let v=K(a,`eink:source`,S,C);G(a,v,e);let x=dy(a,p,S,C),ee=!!(_&&_.length===S*C*4&&x);ee&&x&&_&&(p.prevBuf&&p.prevBuf.length===_.length||(p.prevBuf=new Uint8ClampedArray(_.length)),p.prevBuf.set(_),a.bindTexture(a.TEXTURE_2D,x),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!0),a.texSubImage2D(a.TEXTURE_2D,0,0,0,S,C,a.RGBA,a.UNSIGNED_BYTE,p.prevBuf)),y(a,null,S,C,p.eink,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,v.tex),a.uniform1i(p.eink.uniforms.u_source,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,x),a.uniform1i(p.eink.uniforms.u_prev,1),a.uniform2f(p.eink.uniforms.u_res,S,C),a.uniform1i(p.eink.uniforms.u_hasPrev,+!!ee),a.uniform1i(p.eink.uniforms.u_isColor,+!!w),a.uniform1f(p.eink.uniforms.u_contrast,i),a.uniform1f(p.eink.uniforms.u_inkBlack,c),a.uniform1f(p.eink.uniforms.u_paperWhite,l),a.uniform1f(p.eink.uniforms.u_colorSaturation,u),a.uniform1f(p.eink.uniforms.u_texture,f),a.uniform1i(p.eink.uniforms.u_pixelGrid,+!!m),a.uniform1i(p.eink.uniforms.u_phase,D),a.uniform1i(p.eink.uniforms.u_isFullRefresh,+!!E),a.uniform1i(p.eink.uniforms.u_isAnimLoop,+!!b),a.uniform1f(p.eink.uniforms.u_ghosting,d),a.uniform1i(p.eink.uniforms.u_refreshIsPartial,+(r===ey))},h);let O=V(s,S,C);if(O){let e=Z(g),t=e?O:T(O,S,C,g);if(t)return J(`E-ink`,`WebGL2`,`${n} ${r} phase=${D}${e?``:`+palettePass`}`),t}}}h(`E-ink`,!1,`fallback JS`);let ee=H(e,!1),O=e.getContext(`2d`),te=ee.getContext(`2d`);if(!O||!te)return e;let k=O.getImageData(0,0,S,C).data,A=new Uint8ClampedArray(k.length),j=!!(_&&_.length===A.length);for(let e=0;e<C;e+=1)for(let t=0;t<S;t+=1){let n=z(t,e,S);if(A[n+3]=k[n+3],E&&b&&D<2){let e=(D===0?l:c)*255;A[n]=e,A[n+1]=e,A[n+2]=e;continue}let a=w?Math.min(Sv(t),S-1):t,o=w?Math.min(Sv(e),C-1):e,s=sy(k,z(a,o,S),w,i,c,l,u,(oy(t,e)-.5)*f);w&&m&&(t%3==0||e%3==0)&&(s[0]*=.92,s[1]*=.92,s[2]*=.92);let p=j?_[n]*.2126+_[n+1]*.7152+_[n+2]*.0722:0;for(let e=0;e<3;e+=1)A[n+e]=r===ey&&j&&d>0?cy(s[e],w?_[n+e]:p,d):s[e]}return te.putImageData(new ImageData(A,S,C),0,0),Z(g)?ee:T(ee,S,C,g)??ee},options:ny,optionTypes:ty,defaults:ny,description:`Reflective Carta/Kaleido proxy with 16 optical states, coarse color cells, waveform clears, and partial-update residuals.`,temporal:!0});hr(()=>{uy=null});var py={FULL:`FULL`,CORNER:`CORNER`},my={IMAGE:`IMAGE`,CYAN:`CYAN`},hy=`#f2f5f7`,gy=`#35e0ff`,_y=`#ff4df0`,vy=`#3dff7a`,yy=`#ffb52e`,by={layout:{type:l,options:[{name:`Full frame`,value:py.FULL,desc:`The display replaces the image.`},{name:`Corner`,value:py.CORNER,desc:`A small display on top of the image.`}],default:py.FULL,desc:`Where the display is drawn`},size:{type:P,range:[.3,.9],step:.05,default:.5,desc:`Display size, as a share of the image's shorter side`,visibleWhen:e=>e.layout===py.CORNER},trace:{type:l,options:[{name:`Image colors`,value:my.IMAGE,desc:`Each point glows in its own color.`},{name:`Cyan`,value:my.CYAN,desc:`One color, like a weather radar return.`}],default:my.IMAGE,desc:`Color of the trace`},zoom:{type:P,range:[1,5],step:.1,default:1,desc:`Magnifies the center, to read images with little color`},intensity:{type:P,range:[.1,5],step:.1,default:1.4,desc:`Brightness of the trace`},readouts:{type:X,default:!0,desc:`Shows hue, saturation, brightness and clipping as numbers`},reflection:{type:P,range:[0,1],step:.05,default:.35,desc:`How strongly the glass reflects light and the image itself`}},xy={layout:by.layout.default,size:by.size.default,trace:by.trace.default,zoom:by.zoom.default,intensity:by.intensity.default,readouts:by.readouts.default,reflection:by.reflection.default},Sy=new Map,Cy=(e,t,n,r)=>{let{width:i,height:a}=e.canvas,o=`${i}x${a}:${n}`,s=Sy.get(t);if(s?.key!==o){s&&f(s.canvas);let n=H(e.canvas,!1);r(n.getContext(`2d`)),s={key:o,canvas:n},Sy.set(t,s)}e.drawImage(s.canvas,0,0)},wy=U({name:`Black Glass Vectorscope`,func:(e,t=xy)=>{let{layout:n,size:r,trace:i,zoom:a,intensity:o,readouts:s,reflection:c}={...xy,...t},l=n===py.CORNER,f=H(e,l),p=f.getContext(`2d`);if(!p)return e;let{width:h,height:g}=e,_=Math.min(h,g),v=l?_*r:_,y=l?_*.03:0,b=l?v:h,x=l?v:g,S=l?h-b-y:0,C=l?g-x-y:0,w=S+b/2,T=C+x/2+v*.02,E=v*.36,D=Math.max(1,v/420),ee=u(e),O=we(ee),te=()=>{p.beginPath(),p.roundRect(S,C,b,x,l?v*.05:0)};p.save(),te(),p.clip();let k=[S,C,b,x].join();Cy(p,`glass`,k,e=>{let t=e.createRadialGradient(w,T,0,w,T,Math.max(b,x)*.75);t.addColorStop(0,`#0b0e12`),t.addColorStop(.6,`#050608`),t.addColorStop(1,`#000000`),e.fillStyle=t,e.fillRect(S,C,b,x)}),j(p,ee,{cx:w,cy:T,radius:E},{zoom:a,intensity:o,tint:i===my.CYAN?[53,224,255]:null,useGL:t._webglAcceleration!==!1});let A=e=>`600 ${v*e}px "Helvetica Neue", "Segoe UI", Arial, sans-serif`,M=(e,t)=>{let n=e*Math.PI/180;return[w+Math.sin(n)*E*t,T-Math.cos(n)*E*t]},ne=v>=200;p.textBaseline=`middle`,p.textAlign=`center`,p.lineCap=`round`,p.lineWidth=D,p.strokeStyle=`rgba(242, 245, 247, 0.28)`,p.setLineDash([D*3,D*4]);for(let e of[1/3,2/3])p.beginPath(),p.arc(w,T,E*e,0,Math.PI*2),p.stroke();p.setLineDash([]),p.strokeStyle=hy,p.fillStyle=hy,p.beginPath(),p.arc(w,T,E,0,Math.PI*2);for(let e=0;e<360;e+=5)p.moveTo(...M(e,1)),p.lineTo(...M(e,e%10==0?1.06:1.03));if(p.stroke(),ne){p.font=A(.028);for(let e=0;e<360;e+=30){let[t,n]=M(e,1.13);p.fillText(String(e/10),t,n)}}for(let{label:e,rgb:t}of m){let n=_t(t[0]*.75,t[1]*.75,t[2]*.75),r=Math.hypot(n.x,n.y)*a;if(r>.95)continue;let[i,o]=M(d(n.x,n.y),r),s=v*.013;p.strokeStyle=gy,p.beginPath(),p.moveTo(i,o-s),p.lineTo(i+s,o),p.lineTo(i,o+s),p.lineTo(i-s,o),p.closePath(),p.stroke(),ne&&(p.font=A(.022),p.fillStyle=gy,p.textAlign=`left`,p.fillText(e.toUpperCase(),i+s*1.5,o-s*1.2),p.textAlign=`center`)}O.hue!==null&&(p.strokeStyle=_y,p.fillStyle=_y,p.lineWidth=D*1.6,p.beginPath(),p.moveTo(w,T),p.lineTo(...M(O.hue,.97)),p.stroke(),p.beginPath(),p.moveTo(...M(O.hue,1)),p.lineTo(...M(O.hue-3.5,1.08)),p.lineTo(...M(O.hue+3.5,1.08)),p.closePath(),p.fill(),p.lineWidth=D),p.strokeStyle=hy,p.lineWidth=D*1.8;let N=v*.022;if(p.beginPath(),p.moveTo(w-N,T),p.lineTo(w+N,T),p.moveTo(w,T-N*.7),p.lineTo(w,T+N),p.moveTo(w-N*.45,T+N),p.lineTo(w+N*.45,T+N),p.stroke(),p.lineWidth=D,s&&ne){let e=O.hue===null?`---`:String(Math.round(O.hue)%360).padStart(3,`0`),t=v*.13,n=v*.05,r=T-E*1.2-n;p.strokeStyle=hy,p.fillStyle=`#000`,p.beginPath(),p.rect(w-t/2,r,t,n),p.fill(),p.stroke(),p.fillStyle=hy,p.font=A(.036),p.fillText(e,w,r+n*.54),p.font=A(.022),p.fillStyle=vy,p.textAlign=`right`,p.fillText(`HUE`,w-t*.62,r+n*.54);let i=v*.045,o=(e,t,n,r,i)=>{p.textAlign=n<w?`left`:`right`,p.font=A(.02),p.fillStyle=`rgba(242, 245, 247, 0.72)`,p.fillText(e,n,r),p.font=A(.034),p.fillStyle=i,p.fillText(t,n,r+v*.034)},s=e=>`${Math.round(e*100)}%`,c=C+x-i-v*.045;o(`SAT`,s(O.saturation),S+i,C+i,vy),o(`LUM`,s(O.luminance),S+b-i,C+i,vy),o(`RNG`,`${a.toFixed(1)}×`,S+i,c,gy),o(`CLIP`,s(O.clipped),S+b-i,c,O.clipped>.05?yy:vy)}return c>0&&(p.save(),p.globalCompositeOperation=`screen`,p.globalAlpha=c*.12,p.translate(S+b,C),p.scale(-1,1),p.drawImage(e,0,0,b,x),p.restore(),Cy(p,`sheen`,`${k}:${c}`,e=>{let t=e.createLinearGradient(S,C,S+b*.62,C+x);t.addColorStop(0,`rgba(210, 226, 255, ${.2*c})`),t.addColorStop(.42,`rgba(210, 226, 255, ${.05*c})`),t.addColorStop(.425,`rgba(210, 226, 255, 0)`),e.fillStyle=t,e.fillRect(S,C,b,x)})),p.restore(),l&&(te(),p.strokeStyle=`rgba(255, 255, 255, 0.22)`,p.stroke()),J(`Black Glass Vectorscope`,`JS`,`zoom=${a}`),f},optionTypes:by,options:xy,defaults:xy,description:`Plots the image's colors on a black-glass cockpit display with live readouts`}),Ty={blockSize:{type:P,range:[4,32],step:1,default:16,desc:`Macro-block size for motion compensation`},motionThreshold:{type:P,range:[0,100],step:1,default:20,desc:`Per-pixel error threshold for accepting a block's motion match`},displacement:{type:P,range:[0,30],step:1,default:8,desc:`Motion-vector search radius in pixels`},keyframeInterval:{type:P,range:[0,120],step:1,default:24,desc:`Frames between clean keyframe refreshes (0 = never refresh — smear forever)`},corruptChance:{type:P,range:[0,1],step:.01,default:.15,desc:`Probability a block's motion vector is corrupted (bloom/tearing)`},channelShift:{type:P,range:[0,10],step:1,default:2,desc:`RGB channel misalignment in pixels on moshed blocks`},animSpeed:{type:P,rate:!0,range:[1,30],step:1,default:12,desc:`How often to redraw an animated still`},animate:{type:vr,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},Ey={blockSize:Ty.blockSize.default,motionThreshold:Ty.motionThreshold.default,displacement:Ty.displacement.default,keyframeInterval:Ty.keyframeInterval.default,corruptChance:Ty.corruptChance.default,channelShift:Ty.channelShift.default,animSpeed:Ty.animSpeed.default,palette:{...Ty.palette.default,options:{levels:256}}},e2=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},t2=`#version 300 es
precision highp float;
precision highp int;
precision highp isampler2D;
uniform sampler2D u_held;
uniform isampler2D u_field;
/** Per block: the corruption, the shift of red, and the largest sum of a good match. */
uniform isampler2D u_damage;
uniform ivec2 u_size;
uniform int u_cell;
out vec4 fragColor;

void main() {
  ivec2 p = ivec2(int(gl_FragCoord.x), u_size.y - 1 - int(gl_FragCoord.y));
  ivec4 vector = texelFetch(u_field, p / u_cell, 0);
  ivec4 damage = texelFetch(u_damage, p / u_cell, 0);
  ivec2 move = uint(vector.b) > uint(damage.a) ? ivec2(0) : vector.rg;
  ivec2 from = clamp(p + move + damage.rg, ivec2(0), u_size - 1);
  ivec2 red = ivec2(clamp(from.x + damage.b, 0, u_size.x - 1), from.y);
  fragColor = vec4(texelFetch(u_held, red, 0).r, texelFetch(u_held, from, 0).gba);
}
`,n2=null,r2=(e,t,n,r)=>{let a=Et(e),s=a&&L();if(!a||!s)return null;let{gl:c,canvas:l}=s,{width:u,height:d,cellSize:f,mode:p}=e,{w:m,h}=a;n2??=o(c,t2,[`u_held`,`u_field`,`u_damage`,`u_size`,`u_cell`]);let{uniforms:g}=n2,_=new Int32Array(n.length*4);n.forEach(({x:e,y:t,red:n},a)=>{let o=Math.min(f,u-a%m*f),s=Math.min(f,d-Math.floor(a/m)*f),c=Math.floor(r*i(p)*o*s+.001);_.set([e,t,n,c],a*4)});let v=de(c,`datamosh:damage`,m,h,`ivec4`);c.bindTexture(c.TEXTURE_2D,v.tex),c.pixelStorei(c.UNPACK_FLIP_Y_WEBGL,!1),c.texSubImage2D(c.TEXTURE_2D,0,0,0,m,h,c.RGBA_INTEGER,c.INT,_),c.pixelStorei(c.UNPACK_FLIP_Y_WEBGL,!0);let x=b(c,`datamosh:held`,t,u,d);return q(l,u,d),y(c,null,u,d,n2,()=>{[[x,g.u_held],[a,g.u_field],[v,g.u_damage]].forEach(([e,t],n)=>{c.activeTexture(c.TEXTURE0+n),c.bindTexture(c.TEXTURE_2D,e.tex),c.uniform1i(t,n)}),c.uniform2i(g.u_size,u,d),c.uniform1i(g.u_cell,f)},I(c)),c.isContextLost()?null:V(l,u,d)},i2=U({history:{prevInput:!0,prevOutput:!0},name:`Datamosh`,func:(e,t=Ey)=>{let n=W(t.blockSize,Ey.blockSize,4,32,!0),r=W(t.motionThreshold,Ey.motionThreshold,0,100),i=W(t.displacement,Ey.displacement,0,30,!0),a=W(t.keyframeInterval,Ey.keyframeInterval,0,120,!0),o=W(t.corruptChance,Ey.corruptChance,0,1),s=W(t.channelShift,Ey.channelShift,0,10,!0),c=mt(t.palette,Ey.palette),l=t._prevInput??null,u=t._prevOutput??null,d=Number(t._frameIndex??0),f=e.getContext(`2d`);if(!f)return e;let p=e.width,m=e.height,h=f.getImageData(0,0,p,m).data,g=t._wasmAcceleration!==!1,_=t=>{let n=H(e,!1),r=n.getContext(`2d`);if(!r)return e;let i=new Uint8ClampedArray(t.length);return te(t,i,p,m,c,g),r.putImageData(new ImageData(i,p,m),0,0),n};if(!l||!u||l.length!==h.length||u.length!==h.length||a>0&&d%a===0)return _(h);let v=r/100*255,y={current:h,previous:l,width:p,height:m,cellSize:n,searchRadius:Math.min(i,n*2),mode:E.LUMA},b=e2(d*7919+31337),x=Array.from({length:Math.ceil(p/n)*Math.ceil(m/n)},()=>{let e=()=>Math.round((b()-.5)*(i+4)*2),t=b()<o;return{x:t?e():0,y:t?e():0,red:s>0?Math.round((b()-.5)*s*2):0}});if(t._webglAcceleration!==!1){let e=r2(y,u,x,v);if(e)return J(`Datamosh`,`WebGL2`,`block=${n} radius=${y.searchRadius}`),T(e,p,m,c,g)||e}let S=new Uint8ClampedArray(h.length),{vectors:C}=ae(y,v,!1);return C.forEach((e,t)=>{let{x:r,y:i,red:a}=x[t],o=e.error<=v,s=(o?e.dx:0)+r,c=(o?e.dy:0)+i,l=Math.ceil(p/n),d=t%l*n,f=Math.floor(t/l)*n;for(let e=f;e<Math.min(f+n,m);e++)for(let t=d;t<Math.min(d+n,p);t++){let n=Math.max(0,Math.min(p-1,t+s)),r=Math.max(0,Math.min(m-1,e+c)),i=z(n,r,p),o=z(Math.max(0,Math.min(p-1,n+a)),r,p),l=z(t,e,p);S[l]=u[o],S[l+1]=u[i+1],S[l+2]=u[i+2],S[l+3]=u[i+3]}}),J(`Datamosh`,`JS`,`block=${n} radius=${y.searchRadius}`),_(S)},options:Ey,optionTypes:Ty,defaults:Ey,noWASM:`Per-block full-search motion estimation plus a motion-compensated gather from the previous output frame; the heavy work is the SAD search, not vectorisable pixel math.`,temporal:!0}),a2=e=>Number.isFinite(e)?Math.min(1,Math.max(0,e)):0,o2=(e,t)=>{let n=a2(e),r=.2+.8*Math.sqrt(Math.max(0,4*n*(1-n)));return a2(t)*.25*r},s2=(e,t,n)=>{let r=Math.imul(Math.floor(e),521288629)^Math.imul(Math.floor(t),0x5f356495)^(n|0);return r=Math.imul(r^r>>>16,73244475),(((r=Math.imul(r^r>>>16,73244475))^r>>>16)>>>0)/4294967296},c2=e=>e*e*(3-2*e),l2=(e,t,n)=>{let r=Math.floor(e),i=Math.floor(t),a=c2(e-r),o=c2(t-i),s=s2(r,i,n)*(1-a)+s2(r+1,i,n)*a,c=s2(r,i+1,n)*(1-a)+s2(r+1,i+1,n)*a;return s*(1-o)+c*o},u2=(e,t,n)=>(l2(e,t,n)+l2(e+19.1,t+7.3,n+11)+l2(e+3.7,t+29.9,n+29)+l2(e+41.3,t+17.7,n+47)-2)*.5,d2=(e,t,n,r,i=.5,a=.5)=>{let o=Math.max(1,Number.isFinite(e)?e:1),s=o*Math.max(1,Number.isFinite(t)?t:1)/307200,c=o/640,l=e=>.75+a2(e)*.5;return{dust:Math.min(64,Math.max(0,Math.round(a2(n)*24*s*l(i)))),scratches:a2(r)===0?0:Math.min(16,Math.max(1,Math.round(a2(r)*6*c*l(a))))}},f2={contrast:{type:P,range:[1,5],step:.1,default:3,desc:`Extreme contrast boost`},saturation:{type:P,range:[1,5],step:.1,default:3,desc:`Extreme saturation boost`},posterize:{type:P,range:[4,64],step:1,default:16,desc:`Colour reduction — fewer levels = more banded, fried look`},blockiness:{type:P,range:[0,1],step:.01,default:.3,desc:`JPEG-like block artifact intensity — for authentic JPEG artifacts, chain the JPEG Artifact filter after this one`},noise:{type:P,range:[0,1],step:.01,default:.15,desc:`Random noise grain amount`},sharpness:{type:P,range:[0,3],step:.05,default:1.5,desc:`Over-sharpening intensity`},glow:{type:P,range:[0,2],step:.05,default:.6,desc:`Blown-highlight bloom — bright areas bleed and oversaturate`},chromaShift:{type:P,range:[0,8],step:.5,default:2,desc:`RGB channel misalignment from re-compression`},warmth:{type:P,range:[0,1],step:.01,default:.3,desc:`Warm color cast toward orange/red`},animSpeed:{type:P,rate:!0,range:[1,30],step:1,default:8,desc:`Preview animation frame rate`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Start or stop frame-varying noise in the fried-image preview`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||8)}},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},p2={contrast:f2.contrast.default,saturation:f2.saturation.default,posterize:f2.posterize.default,blockiness:f2.blockiness.default,noise:f2.noise.default,sharpness:f2.sharpness.default,glow:f2.glow.default,chromaShift:f2.chromaShift.default,warmth:f2.warmth.default,animSpeed:f2.animSpeed.default,palette:{...f2.palette.default,options:{levels:256}}},m2=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_contrast;
uniform float u_saturation;
uniform float u_posterize;
uniform float u_blockiness;
uniform float u_noise;
uniform float u_sharpness;
uniform float u_glow;
uniform float u_chromaShift;
uniform float u_warmth;
uniform float u_seed;
uniform float u_levels;

float hash(vec2 p, float s) {
  p = fract(p * vec2(443.897, 441.423) + s);
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

vec3 samplePx(float sx, float sy) {
  float cx = clamp(floor(sx), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy), 0.0, u_res.y - 1.0);
  return texture(u_source, vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y)).rgb;
}

vec3 rgb2hsl(vec3 c) {
  float mx = max(max(c.r, c.g), c.b);
  float mn = min(min(c.r, c.g), c.b);
  float l = (mx + mn) * 0.5;
  if (mx == mn) return vec3(0.0, 0.0, l);
  float d = mx - mn;
  float s = l > 0.5 ? d / (2.0 - mx - mn) : d / (mx + mn);
  float h;
  if (mx == c.r) h = ((c.g - c.b) / d + (c.g < c.b ? 6.0 : 0.0)) / 6.0;
  else if (mx == c.g) h = ((c.b - c.r) / d + 2.0) / 6.0;
  else h = ((c.r - c.g) / d + 4.0) / 6.0;
  return vec3(h, s, l);
}

float hue2rgb(float p, float q, float t) {
  if (t < 0.0) t += 1.0;
  if (t > 1.0) t -= 1.0;
  if (t < 1.0/6.0) return p + (q - p) * 6.0 * t;
  if (t < 0.5) return q;
  if (t < 2.0/3.0) return p + (q - p) * (2.0/3.0 - t) * 6.0;
  return p;
}

vec3 hsl2rgb(float h, float s, float l) {
  if (s == 0.0) return vec3(l);
  float q = l < 0.5 ? l * (1.0 + s) : l + s - l * s;
  float p = 2.0 * l - q;
  return vec3(hue2rgb(p, q, h + 1.0/3.0), hue2rgb(p, q, h), hue2rgb(p, q, h - 1.0/3.0));
}

// Core per-pixel processing pipeline.
vec3 processPixel(vec3 c) {
  // S-curve contrast with crushed blacks / blown highlights.
  float cf = u_contrast * 1.2;
  c = (c - 0.5) * cf + 0.5;
  c = mix(c * 0.3, c, step(vec3(0.1), c));
  c = mix(c, 1.0 - (1.0 - c) * 0.3, step(vec3(0.9), c));
  c = clamp(c, 0.0, 1.0);

  // Saturation boost.
  vec3 hsl = rgb2hsl(c);
  hsl.y = clamp(hsl.y * u_saturation, 0.0, 1.0);
  c = hsl2rgb(hsl.x, hsl.y, hsl.z);

  // Warm cast.
  c.r = clamp(c.r + u_warmth * (60.0 / 255.0), 0.0, 1.0);
  c.g = clamp(c.g + u_warmth * (20.0 / 255.0), 0.0, 1.0);
  c.b = clamp(c.b - u_warmth * (30.0 / 255.0), 0.0, 1.0);

  // Posterize — banded colour reduction.
  if (u_posterize < 63.5) {
    float q = max(1.0, u_posterize - 1.0);
    c = floor(c * q + 0.5) / q;
  }

  return c;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  // Chromatic shift: sample R/G/B from slightly offset positions.
  vec3 src;
  if (u_chromaShift > 0.0) {
    float off = u_chromaShift;
    src.r = samplePx(x - off, y).r;
    src.g = samplePx(x, y).g;
    src.b = samplePx(x + off, y).b;
  } else {
    src = samplePx(x, y);
  }

  vec3 c = processPixel(src);

  // Blockiness: blend toward 8×8 block centre.
  if (u_blockiness > 0.0) {
    float bx = floor(x / 8.0) * 8.0 + 3.5;
    float by = floor(y / 8.0) * 8.0 + 3.5;
    vec3 blockAvg = processPixel(samplePx(bx, by));
    c = mix(c, blockAvg, u_blockiness);
  }

  // Unsharp mask: over-sharpen via 3×3 box blur.
  if (u_sharpness > 0.0) {
    vec3 blurred = vec3(0.0);
    for (int ky = -1; ky <= 1; ky++)
      for (int kx = -1; kx <= 1; kx++)
        blurred += processPixel(samplePx(x + float(kx), y + float(ky)));
    blurred /= 9.0;
    c = clamp(c + u_sharpness * (c - blurred), 0.0, 1.0);
  }

  // Bloom / glow: bright areas bleed outward and oversaturate.
  if (u_glow > 0.0) {
    float lum = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
    // Self-glow: push already-bright pixels toward white, tinted by their
    // own colour, for the classic blown-out deep-fried highlight halo.
    float glowAmount = smoothstep(0.45, 0.95, lum) * u_glow;
    c = clamp(c + c * glowAmount, 0.0, 1.0);
    // Neighbourhood bleed: average 4 diagonal samples for a cheap cross-glow.
    vec3 cross = (
      processPixel(samplePx(x - 2.0, y - 2.0)) +
      processPixel(samplePx(x + 2.0, y - 2.0)) +
      processPixel(samplePx(x - 2.0, y + 2.0)) +
      processPixel(samplePx(x + 2.0, y + 2.0))
    ) * 0.25;
    float crossLum = 0.299 * cross.r + 0.587 * cross.g + 0.114 * cross.b;
    float crossGlow = smoothstep(0.5, 1.0, crossLum) * u_glow * 0.4;
    c = clamp(c + cross * crossGlow, 0.0, 1.0);
  }

  // Noise.
  if (u_noise > 0.0) {
    float n = (hash(vec2(x, y), u_seed) - 0.5) * u_noise;
    c = clamp(c + vec3(n), 0.0, 1.0);
  }

  if (u_levels > 1.5) {
    float q2 = u_levels - 1.0;
    c = floor(c * q2 + 0.5) / q2;
  }
  fragColor = vec4(c, texture(u_source, v_uv).a);
}
`,h2=null,g2=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},_2=e=>Math.max(0,Math.min(255,e)),v2=(e,t,n)=>{e/=255,t/=255,n/=255;let r=Math.max(e,t,n),i=Math.min(e,t,n),a=(r+i)/2;if(r===i)return[0,0,a];let o=r-i,s=a>.5?o/(2-r-i):o/(r+i);return[r===e?((t-n)/o+(t<n?6:0))/6:r===t?((n-e)/o+2)/6:((e-t)/o+4)/6,s,a]},y2=(e,t,n)=>{if(t===0){let e=Math.round(n*255);return[e,e,e]}let r=(e,t,n)=>(n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*(2/3-n)*6:e),i=n<.5?n*(1+t):n+t-n*t,a=2*n-i;return[Math.round(r(a,i,e+1/3)*255),Math.round(r(a,i,e)*255),Math.round(r(a,i,e-1/3)*255)]},b2=U({name:`Deep fry`,func:(e,t=p2)=>{let{contrast:n,saturation:r,posterize:i,blockiness:a,noise:s,sharpness:c,glow:l,chromaShift:u,warmth:d,palette:f}=t,p=t._frameIndex||0,m=e.width,g=e.height;if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:h,canvas:_}=t,v=(e=>h2||={df:o(e,m2,[`u_source`,`u_res`,`u_contrast`,`u_saturation`,`u_posterize`,`u_blockiness`,`u_noise`,`u_sharpness`,`u_glow`,`u_chromaShift`,`u_warmth`,`u_seed`,`u_levels`])})(h),b=I(h);q(_,m,g);let x=K(h,`deepFry:source`,m,g);G(h,x,e),y(h,null,m,g,v.df,()=>{h.activeTexture(h.TEXTURE0),h.bindTexture(h.TEXTURE_2D,x.tex),h.uniform1i(v.df.uniforms.u_source,0),h.uniform2f(v.df.uniforms.u_res,m,g),h.uniform1f(v.df.uniforms.u_contrast,n),h.uniform1f(v.df.uniforms.u_saturation,r),h.uniform1f(v.df.uniforms.u_posterize,i),h.uniform1f(v.df.uniforms.u_blockiness,a),h.uniform1f(v.df.uniforms.u_noise,s),h.uniform1f(v.df.uniforms.u_sharpness,c),h.uniform1f(v.df.uniforms.u_glow,l),h.uniform1f(v.df.uniforms.u_chromaShift,u),h.uniform1f(v.df.uniforms.u_warmth,d),h.uniform1f(v.df.uniforms.u_seed,(p*7919+31337)%1e6*.001);let e=Z(f),t=f.options;h.uniform1f(v.df.uniforms.u_levels,e?t?.levels??256:256)},b);let S=V(_,m,g);if(S){let e=Z(f),t=e?S:T(S,m,g,f);if(t)return J(`Deep fry`,`WebGL2`,`c=${n} s=${r}${e?``:`+palettePass`}`),t}}}h(`Deep fry`,!1,`fallback JS`);let _=H(e,!1),v=e.getContext(`2d`),b=_.getContext(`2d`);if(!v||!b)return e;let x=v.getImageData(0,0,m,g).data,S=g2(p*7919+31337),C=new Float32Array(x.length);if(u>0)for(let e=0;e<g;e++)for(let t=0;t<m;t++){let n=z(t,e,m),r=z(Math.max(0,Math.min(m-1,t-Math.round(u))),e,m),i=z(Math.max(0,Math.min(m-1,t+Math.round(u))),e,m);C[n]=x[r],C[n+1]=x[n+1],C[n+2]=x[i+2],C[n+3]=x[n+3]}else for(let e=0;e<x.length;e++)C[e]=x[e];let w=n*1.2;for(let e=0;e<C.length;e+=4)for(let t=0;t<3;t++){let n=C[e+t]/255;n=(n-.5)*w+.5,n=n<.1?n*.3:n,n=n>.9?1-(1-n)*.3:n,C[e+t]=_2(n*255)}for(let e=0;e<C.length;e+=4){let[t,n,i]=v2(C[e],C[e+1],C[e+2]),[a,o,s]=y2(t,Math.min(1,n*r),i);C[e]=a,C[e+1]=o,C[e+2]=s}if(d>0)for(let e=0;e<C.length;e+=4)C[e]=_2(C[e]+d*60),C[e+1]=_2(C[e+1]+d*20),C[e+2]=_2(C[e+2]-d*30);if(i<64){let e=255/Math.max(1,i-1);for(let t=0;t<C.length;t+=4)C[t]=_2(Math.round(Math.round(C[t]/e)*e)),C[t+1]=_2(Math.round(Math.round(C[t+1]/e)*e)),C[t+2]=_2(Math.round(Math.round(C[t+2]/e)*e))}if(a>0)for(let e=0;e<g;e+=8)for(let t=0;t<m;t+=8){let n=0,r=0,i=0,o=0,s=Math.min(8,m-t),c=Math.min(8,g-e);for(let a=0;a<c;a++)for(let c=0;c<s;c++){let s=z(t+c,e+a,m);n+=C[s],r+=C[s+1],i+=C[s+2],o++}let l=n/o,u=r/o,d=i/o;for(let n=0;n<c;n++)for(let r=0;r<s;r++){let i=z(t+r,e+n,m);C[i]=C[i]*(1-a)+l*a,C[i+1]=C[i+1]*(1-a)+u*a,C[i+2]=C[i+2]*(1-a)+d*a}}if(c>0){let e=new Float32Array(C.length);for(let t=0;t<g;t++)for(let n=0;n<m;n++){let r=0,i=0,a=0,o=0;for(let e=-1;e<=1;e++)for(let s=-1;s<=1;s++){let c=z(Math.max(0,Math.min(m-1,n+s)),Math.max(0,Math.min(g-1,t+e)),m);r+=C[c],i+=C[c+1],a+=C[c+2],o++}let s=z(n,t,m);e[s]=r/o,e[s+1]=i/o,e[s+2]=a/o}for(let t=0;t<C.length;t+=4)C[t]=_2(C[t]+c*(C[t]-e[t])),C[t+1]=_2(C[t+1]+c*(C[t+1]-e[t+1])),C[t+2]=_2(C[t+2]+c*(C[t+2]-e[t+2]))}if(l>0)for(let e=0;e<C.length;e+=4){let t=(.299*C[e]+.587*C[e+1]+.114*C[e+2])/255;if(t>.45){let n=Math.min(1,(t-.45)/.5)*l;C[e]=_2(C[e]+C[e]/255*n*255),C[e+1]=_2(C[e+1]+C[e+1]/255*n*255),C[e+2]=_2(C[e+2]+C[e+2]/255*n*255)}}let E=new Uint8ClampedArray(x.length);for(let e=0;e<g;e++)for(let t=0;t<m;t++){let n=z(t,e,m),r=C[n],i=C[n+1],a=C[n+2];if(s>0){let e=(S()-.5)*s*255;r=_2(r+e),i=_2(i+e),a=_2(a+e)}let o=M(f,k(r,i,a,x[n+3]),f.options,!1);gn(E,n,o[0],o[1],o[2],x[n+3])}return b.putImageData(new ImageData(E,m,g),0,0),_},options:p2,optionTypes:f2,defaults:p2,temporal:!0}),x2=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform float u_levels;
uniform float u_lineWidth;
uniform vec3  u_lineColor;   // 0..255
uniform int   u_fillMode;    // 0 = lines only, 1 = filled bands, 2 = both

float luma(vec3 rgb) { return dot(rgb, vec3(0.2126, 0.7152, 0.0722)); }

float scaledAt(ivec2 p, float intervals) {
  return clamp(luma(texelFetch(u_source, p, 0).rgb), 0.0, 1.0) * intervals;
}

vec3 bandColour(vec3 source, float sourceLuma, float bandLuma) {
  vec3 chroma = source - vec3(sourceLuma);
  float scale = 1.0;
  for (int channel = 0; channel < 3; channel++) {
    float component = chroma[channel];
    if (component > 0.0) scale = min(scale, (1.0 - bandLuma) / component);
    if (component < 0.0) scale = min(scale, bandLuma / -component);
  }
  return clamp(vec3(bandLuma) + chroma * max(0.0, scale), 0.0, 1.0);
}

void main() {
  vec4 source = texture(u_source, v_uv);
  float sourceLuma = luma(source.rgb);
  float intervals = max(2.0, floor(u_levels + 0.5) - 1.0);
  float scaled = clamp(sourceLuma, 0.0, 1.0) * intervals;
  float bandIndex = floor(scaled + 0.5);
  float bandLuma = floor(bandIndex * 255.0 / intervals + 0.5) / 255.0;
  vec3 fill = bandColour(source.rgb, sourceLuma, bandLuma);
  vec3 base = u_fillMode == 0 ? vec3(1.0) : fill;

  float scalarDistance = abs(fract(scaled) - 0.5);
  // fwidth can use one slope for a whole 2x2 quad. Use this pixel's row
  // and column, clamping the unpaired last column and top row.
  ivec2 p = ivec2(gl_FragCoord.xy), last = textureSize(u_source, 0) - 1;
  float dx = scaledAt(min(p ^ ivec2(1, 0), last), intervals) - scaled;
  float dy = scaledAt(min(p ^ ivec2(0, 1), last), intervals) - scaled;
  float scalarPerPixel = max(abs(dx) + abs(dy), 1e-5);
  float pixelDistance = scalarDistance / scalarPerPixel;
  float halfWidth = u_lineWidth * 0.5;
  float coverage = 1.0 - smoothstep(max(0.0, halfWidth - 0.5), halfWidth + 0.5, pixelDistance);
  coverage *= step(1e-4, scalarPerPixel);
  if (u_fillMode == 1) coverage = 0.0;
  vec3 outRgb = mix(base, u_lineColor / 255.0, coverage);
  fragColor = vec4(clamp(outRgb, 0.0, 1.0), source.a);
}
`,S2=null,C2=(e,t,n,r,i,a,s)=>{let c=L();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>S2||={prog:o(e,x2,[`u_source`,`u_levels`,`u_lineWidth`,`u_lineColor`,`u_fillMode`])})(l),f=I(l);q(u,t,n);let p=K(l,`contourLines:source`,t,n);return G(l,p,e),y(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform1f(d.prog.uniforms.u_levels,r),l.uniform1f(d.prog.uniforms.u_lineWidth,i),l.uniform3f(d.prog.uniforms.u_lineColor,a[0],a[1],a[2]),l.uniform1i(d.prog.uniforms.u_fillMode,s)},f),V(u,t,n)},w2={LINES:`LINES`,FILLED:`FILLED`,BOTH:`BOTH`},T2={levels:{type:P,range:[3,30],step:1,default:10,desc:`Number of endpoint-preserving luminance bands`},lineWidth:{type:P,range:[.1,4],step:.1,default:1,desc:`Contour line thickness in pixels`},lineColor:{type:B,default:[0,0,0],desc:`Contour line color`},fillMode:{type:l,options:[{name:`Lines only`,value:w2.LINES},{name:`Filled bands`,value:w2.FILLED},{name:`Lines + Fill`,value:w2.BOTH}],default:w2.BOTH,desc:`Show contour lines, filled bands, or both`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},E2={levels:T2.levels.default,lineWidth:T2.lineWidth.default,lineColor:T2.lineColor.default,fillMode:T2.fillMode.default,palette:{...T2.palette.default,options:{levels:256}}},e4=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},t4=U({name:`Contour Lines`,func:(e,t=E2)=>{let n=Math.round(e4(t.levels,E2.levels,3,30)),r=e4(t.lineWidth,E2.lineWidth,.1,4),i=((e,t)=>Array.isArray(e)&&e.length>=3&&e.slice(0,3).every(e=>Number.isFinite(Number(e)))?e.slice(0,3).map(e=>Math.max(0,Math.min(255,Number(e)))):t)(t.lineColor,E2.lineColor),a=Object.values(w2).includes(t.fillMode)?t.fillMode:E2.fillMode,o=t.palette??E2.palette,s=e.width,c=e.height,l=a===w2.LINES?0:a===w2.FILLED?1:2,u=C2(e,s,c,n,r,[i[0],i[1],i[2]],l);if(!u)return e;let d=Z(o),f=d?u:T(u,s,c,o);return J(`Contour Lines`,`WebGL2`,`levels=${n} lw=${r}${d?``:`+palettePass`}`),f??e},optionTypes:T2,options:E2,defaults:E2,requiresGL:!0}),n4=800,r4={pointCount:{type:P,range:[50,n4],step:10,default:300,desc:`Number of triangulation vertices`},edgeWeight:{type:P,range:[0,1],step:.05,default:.5,desc:`Bias points toward image edges vs random`},showEdges:{type:X,default:!1,desc:`Draw triangle outlines`},seed:{type:P,range:[0,999],step:1,default:42,desc:`Random seed for point placement`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},i4={pointCount:r4.pointCount.default,edgeWeight:r4.edgeWeight.default,showEdges:r4.showEdges.default,seed:r4.seed.default,palette:{...r4.palette.default,options:{levels:256}}},a4=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},o4=(e,t,n,r)=>{let{x:i,y:a}=e[t],{x:o,y:s}=e[n],{x:c,y:l}=e[r],u=2*(i*(s-l)+o*(l-a)+c*(a-s));if(Math.abs(u)<1e-10)return{a:t,b:n,c:r,centerX:0,centerY:0,reach:-1};let d=((i*i+a*a)*(s-l)+(o*o+s*s)*(l-a)+(c*c+l*l)*(a-s))/u,f=((i*i+a*a)*(c-o)+(o*o+s*s)*(i-c)+(c*c+l*l)*(o-i))/u;return{a:t,b:n,c:r,centerX:d,centerY:f,reach:(i-d)*(i-d)+(a-f)*(a-f)}},s4=({a:e,b:t,c:n},r)=>e===r||t===r||n===r,c4=(e,t,n)=>{let r=Math.max(t,n)*2,i=[{x:-r,y:-r},{x:t+r*2,y:-r},{x:t/2,y:n+r*2},...e],a=[o4(i,0,1,2)];for(let e=3;e<i.length;e++){let{x:t,y:n}=i[e],r=[],o=[];for(let e of a){let i=t-e.centerX,a=n-e.centerY;(i*i+a*a<e.reach?r:o).push(e)}for(let t of r){let{a:n,b:a,c:s}=t;for(let[c,l]of[[n,a],[a,s],[s,n]])r.some(e=>e!==t&&s4(e,c)&&s4(e,l))||o.push(o4(i,c,l,e))}a=o}return{triangles:a.filter(e=>e.a>2&&e.b>2&&e.c>2),points:i}},l4=U({name:`Delaunay`,func:(e,t=i4)=>{let n={...i4,...t},r=Number(n.pointCount)||i4.pointCount,i=Math.max(0,Math.min(1,Number(n.edgeWeight)||0)),a=!!n.showEdges,o=Number(n.seed)||0,s=n.palette??i4.palette,c=H(e,!1),l=e.getContext(`2d`),u=c.getContext(`2d`);if(!l||!u)return e;let d=e.width,f=e.height,p=l.getImageData(0,0,d,f).data,m=a4(o);if(d<=1||f<=1)return u.putImageData(new ImageData(new Uint8ClampedArray(p),d,f),0,0),c;let h=d*f,g=Math.min(n4,h>5e5?500:n4),_=Math.max(4,Math.min(r|0,g));_<(r|0)&&J(`Delaunay`,`JS`,`points=${_}<-${r|0} (capped for ${d}x${f} image)`);let v=(e,t)=>{let n=z(e,t,d);return .2126*p[n]+.7152*p[n+1]+.0722*p[n+2]},y=(e,t)=>{if(e<1||t<1||e>=d-1||t>=f-1)return 0;let n=v(e-1,t-1),r=v(e+1,t-1),i=v(e-1,t+1),a=v(e+1,t+1),o=2*(v(e+1,t)-v(e-1,t)),s=2*(v(e,t+1)-v(e,t-1)),c=r-n+o+a-i,l=i-n+s+a-r;return Math.fround(Math.sqrt(c*c+l*l))},b=[{x:0,y:0},{x:d-1,y:0},{x:d-1,y:f-1},{x:0,y:f-1}],x=new Set(b.map(e=>`${e.x},${e.y}`)),S=Math.max(0,_-b.length),C=0;for(;b.length<_&&C<Math.max(32,S*8);){C++;let e;if(m()<i){let t=0,n=0,r=-1;for(let e=0;e<5;e++){let e=Math.floor(m()*d),i=Math.floor(m()*f),a=y(e,i);a>r&&(r=a,t=e,n=i)}e={x:t,y:n}}else e={x:Math.floor(m()*d),y:Math.floor(m()*f)};let t=`${e.x},${e.y}`;x.has(t)||(x.add(t),b.push(e))}let{triangles:w,points:T}=c4(b,d,f),E=new Uint8ClampedArray(p),D=new Uint32Array(E.buffer),ee=new Uint8ClampedArray(4),O=new Uint32Array(ee.buffer),te=(e,t,n)=>(ee.set([e,t,n,0]),O[0]),A=te(30,30,30),j=new Int32Array(f),ne=new Int32Array(f);for(let{a:e,b:t,c:n}of w){let{x:r,y:i}=T[e],{x:o,y:c}=T[t],{x:l,y:u}=T[n],f=Math.min(r,o,l),m=Math.max(r,o,l),h=Math.min(i,c,u),g=Math.max(i,c,u),_=(c-u)*(r-l)+(l-o)*(i-u);if(_===0)continue;let v=Math.sign(_),y=[(c-u)*v,(u-i)*v,(i-c)*v],b=0,x=0,S=0,C=0;for(let e=h;e<=g;e++){let t=((l-o)*(e-u)-(c-u)*l)*v,n=((r-l)*(e-u)-(u-i)*l)*v,a=[t,n,_*v-t-n],s=f,h=m;for(let e=0;e<3;e++){let t=y[e],n=a[e];t>0?s=Math.max(s,Math.ceil(-n/t)):t<0?h=Math.min(h,Math.floor(n/-t)):n<0&&(h=-1)}j[e]=s,ne[e]=h;for(let t=z(s,e,d);t<=z(h,e,d);t+=4){let e=p[t+3]/255;b+=p[t]*e,x+=p[t+1]*e,S+=p[t+2]*e,C+=e}}let w=C>0?Math.round(b/C):0,E=C>0?Math.round(x/C):0,ee=C>0?Math.round(S/C):0,O=M(s,k(w,E,ee,255),s.options,!1),N=te(O[0],O[1],O[2]);for(let e=h;e<=g;e++)for(let t=j[e];t<=ne[e];t++){let n=e*d+t,s=N;if(a){let n=(c-u)/_*(t-l)+(l-o)/_*(e-u),a=(u-i)/_*(t-l)+(r-l)/_*(e-u);(n<.02||a<.02||1-n-a<.02)&&(s=A)}D[n]=D[n]&0xff000000|s}}return u.putImageData(new ImageData(E,d,f),0,0),c},optionTypes:r4,options:i4,defaults:i4,noWASM:`Bowyer-Watson adds the points one at a time, each to the triangles that the last ones left. With its circles kept, it takes a millisecond or two.`,noGL:`The triangles depend on each other, so the CPU finds them. It fills them row by row in less time than a readback takes, so there is little left for the GPU.`}),u4={TOPOGRAPHIC:`TOPOGRAPHIC`,BATHYMETRIC:`BATHYMETRIC`,THERMAL:`THERMAL`},d4={[u4.TOPOGRAPHIC]:[[0,100,0],[34,139,34],[144,238,144],[255,255,150],[210,180,80],[160,82,45],[139,90,43],[200,200,200],[255,255,255]],[u4.BATHYMETRIC]:[[0,0,80],[0,0,140],[0,50,180],[0,100,200],[50,150,220],[100,200,240],[180,230,250],[220,240,255],[245,250,255]],[u4.THERMAL]:[[0,0,50],[20,0,100],[80,0,140],[160,0,100],[220,60,20],[255,160,0],[255,220,50],[255,255,150],[255,255,255]]},f4=9,p4=(e,t)=>{let n=Math.max(0,Math.min(1,t))*(e.length-1),r=Math.floor(n),i=n-r;if(r>=e.length-1)return[e[e.length-1][0],e[e.length-1][1],e[e.length-1][2]];let a=e[r],o=e[r+1];return[Math.round(a[0]+(o[0]-a[0])*i),Math.round(a[1]+(o[1]-a[1])*i),Math.round(a[2]+(o[2]-a[2])*i)]},m4={bands:{type:P,range:[3,20],step:1,default:8,desc:`Number of elevation bands`},colormap:{type:l,options:[{name:`Topographic`,value:u4.TOPOGRAPHIC},{name:`Bathymetric`,value:u4.BATHYMETRIC},{name:`Thermal`,value:u4.THERMAL}],default:u4.TOPOGRAPHIC,desc:`Color scheme for the contour bands`},lineColor:{type:B,default:[40,30,20],desc:`Iso-contour line color`},lineWidth:{type:P,range:[0,3],step:.1,default:1,desc:`Contour line thickness in pixels (0 disables lines)`},lineOpacity:{type:P,range:[0,1],step:.05,default:1,desc:`Contour line opacity`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},h4={bands:m4.bands.default,colormap:m4.colormap.default,lineColor:m4.lineColor.default,lineWidth:m4.lineWidth.default,lineOpacity:m4.lineOpacity.default,palette:{...m4.palette.default,options:{levels:256}}},g4=Object.values(u4),_4=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform int   u_bands;
uniform int   u_stopCount;
uniform vec3  u_stops[${f4}];
uniform float u_levels;
uniform vec2  u_texel;       // 1 / resolution, for neighbourhood smoothing
uniform vec3  u_lineColor;   // 0..255
uniform float u_lineWidth;   // contour line thickness in pixels
uniform float u_lineOpacity; // 0..1

float lumAt(vec2 uv) {
  vec4 s = texture(u_source, uv);
  return 0.2126 * s.r + 0.7152 * s.g + 0.0722 * s.b;
}

vec3 sampleGradient(float t) {
  float ct = clamp(t, 0.0, 1.0);
  float pos = ct * float(u_stopCount - 1);
  int idx = int(floor(pos));
  float frac = pos - float(idx);
  if (idx >= u_stopCount - 1) {
    vec3 last = u_stops[0];
    for (int i = 0; i < ${f4}; i++) {
      if (i == u_stopCount - 1) last = u_stops[i];
    }
    return last;
  }
  vec3 a = u_stops[0];
  vec3 b = u_stops[1];
  for (int i = 0; i < ${f4}; i++) {
    if (i == idx) a = u_stops[i];
    if (i == idx + 1) b = u_stops[i];
  }
  return mix(a, b, frac);
}

void main() {
  vec4 c = texture(u_source, v_uv);
  // Smoothed luminance as the elevation proxy: a 5-tap plus average over
  // neighbouring pixels decouples elevation from per-pixel noise so contour
  // lines are clean rather than jagged.
  float h = (
    lumAt(v_uv) +
    lumAt(v_uv + vec2(u_texel.x, 0.0)) +
    lumAt(v_uv - vec2(u_texel.x, 0.0)) +
    lumAt(v_uv + vec2(0.0, u_texel.y)) +
    lumAt(v_uv - vec2(0.0, u_texel.y))
  ) / 5.0;

  // Hypsometric fill: colormap band from the smoothed height.
  float band = floor(h * float(u_bands)) / float(u_bands);
  vec3 rgb = sampleGradient(band) / 255.0;

  // Iso-contour lines at each elevation level via screen-space derivatives.
  float scaled = clamp(h, 0.0, 1.0) * float(u_bands);
  float dist = min(fract(scaled), 1.0 - fract(scaled));
  float aa = fwidth(scaled);
  float line = 1.0 - smoothstep(0.0, max(u_lineWidth * aa, 1e-6), dist);
  line *= step(1e-5, aa);
  // Lines lie between bands, so there is none at the lowest and the highest level.
  line *= step(0.5, scaled) * step(scaled, float(u_bands) - 0.5);
  // Fade lines out across cliffs where many bands cross a single pixel, so a
  // hard edge reads as a cluster of contours rather than a solid colour block.
  line *= 1.0 - smoothstep(0.5, 1.0, aa);
  rgb = mix(rgb, u_lineColor / 255.0, line * u_lineOpacity);

  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), c.a);
}
`,v4=null,y4=U({name:`Contour Map`,func:(e,t=h4)=>{let n=W(t.bands,h4.bands,3,20,!0),r=pt(t.colormap,g4,h4.colormap),i=ft(t.lineColor,h4.lineColor),a=W(t.lineWidth,h4.lineWidth,0,3,!1),s=W(t.lineOpacity,h4.lineOpacity,0,1,!1),c=t.palette??h4.palette,l=e.width,u=e.height,d=d4[r]||d4[u4.TOPOGRAPHIC];if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:f,canvas:p}=t,m=(e=>v4||={cm:o(e,_4,[`u_source`,`u_bands`,`u_stopCount`,`u_stops`,`u_levels`,`u_texel`,`u_lineColor`,`u_lineWidth`,`u_lineOpacity`])})(f),h=I(f);q(p,l,u);let g=K(f,`contourMap:source`,l,u);G(f,g,e);let _=new Float32Array(27);for(let e=0;e<d.length&&e<f4;e++)_[e*3]=d[e][0],_[e*3+1]=d[e][1],_[e*3+2]=d[e][2];y(f,null,l,u,m.cm,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,g.tex),f.uniform1i(m.cm.uniforms.u_source,0),f.uniform1i(m.cm.uniforms.u_bands,n),f.uniform1i(m.cm.uniforms.u_stopCount,Math.min(d.length,f4)),f.uniform3fv(m.cm.uniforms.u_stops,_),f.uniform2f(m.cm.uniforms.u_texel,1/l,1/u),f.uniform3f(m.cm.uniforms.u_lineColor,i[0],i[1],i[2]),f.uniform1f(m.cm.uniforms.u_lineWidth,a),f.uniform1f(m.cm.uniforms.u_lineOpacity,s);let e=Z(c),t=c.options;f.uniform1f(m.cm.uniforms.u_levels,e?t?.levels??256:256)},h);let v=V(p,l,u);if(v){let e=Z(c),t=e?v:T(v,l,u,c);if(t)return J(`Contour Map`,`WebGL2`,`${r} bands=${n}${e?``:`+palettePass`}`),t}}}h(`Contour Map`,!1,`fallback JS`);let f=H(e,!1),p=e.getContext(`2d`),m=f.getContext(`2d`);if(!p||!m)return e;let g=p.getImageData(0,0,l,u).data,_=new Uint8ClampedArray(g.length),v=new Float32Array(l*u);for(let e=0;e<u;e++)for(let t=0;t<l;t++){let n=z(t,e,l);v[e*l+t]=(.2126*g[n]+.7152*g[n+1]+.0722*g[n+2])/255}let b=new Float32Array(l*u);for(let e=0;e<u;e++)for(let t=0;t<l;t++){let n=0,r=0;for(let i=-1;i<=1;i++)for(let a=-1;a<=1;a++){let o=t+a,s=e+i;o<0||o>=l||s<0||s>=u||(n+=v[s*l+o],r++)}b[e*l+t]=n/r}let x=s*Math.min(1,a),S=(e,t)=>Math.floor(b[t*l+e]*n);for(let e=0;e<u;e++)for(let t=0;t<l;t++){let r=z(t,e,l),a=b[e*l+t],[o,s,f]=p4(d,Math.floor(a*n)/n),p=S(t,e),m=x>0&&(t+1<l&&S(t+1,e)!==p||e+1<u&&S(t,e+1)!==p),h=o,v=s,y=f;m&&(h=Math.round(o+(i[0]-o)*x),v=Math.round(s+(i[1]-s)*x),y=Math.round(f+(i[2]-f)*x));let C=M(c,k(h,v,y,255),c.options,!1);gn(_,r,C[0],C[1],C[2],g[r+3])}return m.putImageData(new ImageData(_,l,u),0,0),f},optionTypes:m4,options:h4,defaults:h4}),b4={intensity:{type:P,range:[0,1],step:.05,default:.55,desc:`Heat exposure and outward growth of the destroyed emulsion core`},warmth:{type:P,range:[0,1],step:.05,default:.65,desc:`Amber dye shift in the heat-affected emulsion and exposed projector light`},hotspots:{type:P,range:[0,5],step:1,default:2,desc:`Number of independent projector-gate burn origins`},seed:{type:P,range:[0,999],step:1,default:42,desc:`Deterministic placement and shape seed for the damage`},distortion:{type:P,range:[0,1],step:.05,default:.35,desc:`Local image warping from film-base shrinkage and buckling`},blistering:{type:P,range:[0,1],step:.05,default:.7,desc:`Strength of the hardened dark crust and bright blister boundary`},roughness:{type:P,range:[0,1],step:.05,default:.55,desc:`Multi-scale irregularity of the growing burn front`},palette:{type:Y,default:N,desc:`Optional output palette quantization`}},x4={intensity:b4.intensity.default,warmth:b4.warmth.default,hotspots:b4.hotspots.default,seed:b4.seed.default,distortion:b4.distortion.default,blistering:b4.blistering.default,roughness:b4.roughness.default,palette:{...b4.palette.default,options:{levels:256}}},S4=5,C4=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2 u_res;
uniform int u_spotCount;
uniform vec3 u_spots[${S4}];
uniform float u_intensity;
uniform float u_warmth;
uniform float u_distortion;
uniform float u_blistering;
uniform float u_roughness;
uniform float u_seed;

float hash21(vec2 point) {
  vec3 p = fract(vec3(point.xyx) * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float valueNoise(vec2 point) {
  vec2 cell = floor(point);
  vec2 local = fract(point);
  local = local * local * (3.0 - 2.0 * local);
  float a = hash21(cell + u_seed);
  float b = hash21(cell + vec2(1.0, 0.0) + u_seed);
  float c = hash21(cell + vec2(0.0, 1.0) + u_seed);
  float d = hash21(cell + vec2(1.0) + u_seed);
  return mix(mix(a, b, local.x), mix(c, d, local.x), local.y);
}

float fbm(vec2 point) {
  float result = 0.0;
  float weight = 0.57;
  for (int octave = 0; octave < 4; octave++) {
    result += valueNoise(point) * weight;
    point = point * 2.03 + vec2(17.1, 9.7);
    weight *= 0.5;
  }
  return result / 1.06875;
}

float safeAngle(vec2 direction) {
  return dot(direction, direction) > 1e-10 ? atan(direction.y, direction.x) : 0.0;
}

void main() {
  vec2 pixel = v_uv * u_res;
  float closestFront = 10.0;
  vec2 closestDirection = vec2(0.0);
  float closestRadius = 1.0;

  for (int index = 0; index < ${S4}; index++) {
    if (index >= u_spotCount) break;
    vec3 spot = u_spots[index];
    vec2 delta = pixel - spot.xy;
    float radius = max(spot.z, 1.0);
    vec2 normalizedDelta = delta / radius;
    float distanceFromOrigin = length(normalizedDelta);
    float angle = safeAngle(normalizedDelta);
    float organicNoise = fbm(pixel / max(radius * 0.18, 2.0) + float(index) * 8.3) - 0.5;
    float lobes = sin(angle * (5.0 + float(index)) + u_seed * 3.1) * 0.045;
    float irregularity = (organicNoise * 0.3 + lobes) * u_roughness;
    float front = 0.12 + u_intensity * 0.75;
    float signedDistance = distanceFromOrigin - front - irregularity;
    if (signedDistance < closestFront) {
      closestFront = signedDistance;
      closestDirection = normalizedDelta;
      closestRadius = radius;
    }
  }

  float activity = smoothstep(0.0, 0.25, u_intensity) * step(1.0, float(u_spotCount));
  float heat = (1.0 - smoothstep(0.0, 0.42, closestFront)) * activity;
  float blister = (1.0 - smoothstep(0.025, 0.13, abs(closestFront))) * activity;
  float destroyedCore = (1.0 - smoothstep(-0.2, -0.045, closestFront)) * activity;

  vec2 direction = length(closestDirection) > 0.0001 ? normalize(closestDirection) : vec2(0.0);
  float buckleBand = heat * (1.0 - destroyedCore) * (1.0 - blister * 0.4);
  float buckleWave = sin(length(closestDirection) * 34.0 + fbm(pixel * 0.035) * 5.0);
  vec2 warpPixels = direction * buckleWave * u_distortion * min(12.0, closestRadius * 0.08) * buckleBand;
  warpPixels += vec2(valueNoise(pixel * 0.08) - 0.5, valueNoise(pixel.yx * 0.075 + 23.0) - 0.5)
    * u_distortion * 4.0 * buckleBand;

  vec2 sourceUv = clamp((pixel + warpPixels) / u_res, vec2(0.0), vec2(1.0));
  vec4 source = texture(u_source, sourceUv);
  float luminance = dot(source.rgb, vec3(0.2126, 0.7152, 0.0722));

  vec3 fadedDyes = mix(vec3(luminance), vec3(luminance * 1.12, luminance * 0.72, luminance * 0.32), u_warmth);
  vec3 result = mix(source.rgb, fadedDyes, buckleBand * 0.72);

  float crackPattern = smoothstep(0.91, 0.985, abs(sin(
    safeAngle(closestDirection) * 11.0
    + length(closestDirection) * 47.0
    + fbm(pixel * 0.06) * 7.0
  ))) * blister;
  vec3 crust = mix(vec3(0.055, 0.012, 0.004), vec3(0.24, 0.045, 0.006), u_warmth);
  result = mix(result, crust, blister * u_blistering * (0.82 + crackPattern * 0.18));

  float innerBlister = smoothstep(-0.21, -0.08, closestFront) * (1.0 - smoothstep(-0.08, 0.015, closestFront));
  vec3 hotEdge = mix(vec3(1.0, 0.78, 0.22), vec3(1.0, 0.95, 0.72), u_warmth);
  result = mix(result, hotEdge, innerBlister * u_blistering * activity * 0.9);

  float coreTexture = fbm(pixel * 0.055 + u_seed * 4.0);
  vec3 projectorLight = mix(vec3(1.0, 0.93, 0.72), vec3(1.0, 0.995, 0.96), coreTexture);
  float coreBreakup = destroyedCore * smoothstep(0.08, 0.42, -closestFront + (coreTexture - 0.5) * 0.1);
  result = mix(result, projectorLight, coreBreakup);

  fragColor = vec4(clamp(result, 0.0, 1.0), texture(u_source, v_uv).a);
}
`,w4=null,T4=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},E4=(e,t,n,r)=>{let i=L();if(!i)return null;let{gl:a,canvas:s}=i,c=(e=>(w4||={burn:o(e,C4,[`u_source`,`u_res`,`u_spotCount`,`u_spots[0]`,`u_intensity`,`u_warmth`,`u_distortion`,`u_blistering`,`u_roughness`,`u_seed`])}).burn)(a),l=I(a),u=T4(r.seed),d=new Float32Array(15),f=Math.max(0,Math.min(S4,Math.round(r.hotspots))),p=Math.max(t,n);for(let e=0;e<f;e+=1)d[e*3]=(.12+u()*.76)*t,d[e*3+1]=(.12+u()*.76)*n,d[e*3+2]=(.2+u()*.2)*p;q(s,t,n);let m=K(a,`filmBurn:source`,t,n);return G(a,m,e),y(a,null,t,n,c,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,m.tex),a.uniform1i(c.uniforms.u_source,0),a.uniform2f(c.uniforms.u_res,t,n),a.uniform1i(c.uniforms.u_spotCount,f),a.uniform3fv(c.uniforms[`u_spots[0]`],d),a.uniform1f(c.uniforms.u_intensity,r.intensity),a.uniform1f(c.uniforms.u_warmth,r.warmth),a.uniform1f(c.uniforms.u_distortion,r.distortion),a.uniform1f(c.uniforms.u_blistering,r.blistering),a.uniform1f(c.uniforms.u_roughness,r.roughness),a.uniform1f(c.uniforms.u_seed,r.seed*.017)},l),V(s,t,n)},e3=U({name:`Film Burn`,func:(e,t=x4)=>{let{palette:n,...r}={...x4,...t},i=e.width,a=e.height,o=E4(e,i,a,r);if(!o)return e;let s=Z(n),c=s?o:T(o,i,a,n);return J(`Film Burn`,`WebGL2`,`spots=${r.hotspots} intensity=${r.intensity}${s?``:`+palettePass`}`),c??e},optionTypes:b4,options:x4,defaults:x4,description:`Projection-gate heat damage with warped dyes, blistered crust, cracked emulsion, and exposed-lamp cores`,requiresGL:!0}),t3=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_dotSize;
uniform float u_offsetR;
uniform float u_offsetG;
uniform float u_offsetB;

vec3 sourceAt(vec2 p) {
  p = clamp(p, vec2(0.0), u_res - vec2(1.0));
  return texture(u_source, vec2((p.x + 0.5) / u_res.x, 1.0 - (p.y + 0.5) / u_res.y)).rgb;
}

// How fast the length of v changes from pixel to pixel. Worked out, as derivatives
// are undefined after a branch that only some pixels take.
float lengthSlope(vec2 v) {
  float len = length(v);
  return len > 0.0 ? (abs(v.x) + abs(v.y)) / len : 1.0;
}

float channelContribution(vec2 outputPosition, vec2 displacement, int channel) {
  vec2 platePosition = outputPosition - displacement;
  vec2 cell = floor(platePosition / u_dotSize);
  vec2 centre = (cell + 0.5) * u_dotSize;
  vec3 rgb = vec3(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    rgb += sourceAt(centre + vec2(x, y) * u_dotSize / 3.0);
  }
  rgb /= 9.0;
  float value = channel == 0 ? rgb.r : channel == 1 ? rgb.g : rgb.b;
  if (value <= 0.0) return 0.0;
  if (value >= 1.0) return 1.0;
  vec2 local = platePosition - cell * u_dotSize;
  const float CONTACT = 0.78539816339;
  if (value <= CONTACT) {
    float radius = u_dotSize * sqrt(value / 3.14159265359);
    vec2 fromCentre = local - vec2(u_dotSize * 0.5);
    float distanceToCentre = length(fromCentre);
    float aa = lengthSlope(fromCentre);
    return 1.0 - smoothstep(radius - aa, radius + aa, distanceToCentre);
  }
  float holeRadius = u_dotSize * sqrt((1.0 - value) / 3.14159265359);
  vec2 fromCorner = min(local, vec2(u_dotSize) - local);
  float distanceToCorner = length(fromCorner);
  float aa = lengthSlope(fromCorner);
  return smoothstep(holeRadius - aa, holeRadius + aa, distanceToCorner);
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  vec2 position = vec2(jsX, jsY);
  float r = channelContribution(position, vec2(u_offsetR, 0.0), 0);
  float g = channelContribution(position, vec2(u_offsetG, 0.0), 1);
  float b = channelContribution(position, vec2(0.0, u_offsetB), 2);

  float alpha = texture(u_source, v_uv).a;
  fragColor = vec4(clamp(vec3(r, g, b), 0.0, 1.0), alpha);
}
`,n3=null,r3=(e,t,n,r,i,a,s)=>{let c=L();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>n3||={prog:o(e,t3,[`u_source`,`u_res`,`u_dotSize`,`u_offsetR`,`u_offsetG`,`u_offsetB`])})(l),f=I(l);q(u,t,n);let p=K(l,`colorHalftoneSeparate:source`,t,n);return G(l,p,e),y(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform2f(d.prog.uniforms.u_res,t,n),l.uniform1f(d.prog.uniforms.u_dotSize,r),l.uniform1f(d.prog.uniforms.u_offsetR,i),l.uniform1f(d.prog.uniforms.u_offsetG,a),l.uniform1f(d.prog.uniforms.u_offsetB,s)},f),V(u,t,n)},i3={dotSize:{type:P,range:[3,16],step:1,default:6,label:`Screen pitch`,desc:`Halftone screen pitch in pixels`},offsetR:{type:P,range:[0,10],step:1,default:2,desc:`Red plate horizontal misregistration`},offsetG:{type:P,range:[0,10],step:1,default:0,desc:`Green plate horizontal misregistration`},offsetB:{type:P,range:[0,10],step:1,default:3,desc:`Blue plate vertical misregistration`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},a3={dotSize:i3.dotSize.default,offsetR:i3.offsetR.default,offsetG:i3.offsetG.default,offsetB:i3.offsetB.default,palette:{...i3.palette.default,options:{levels:256}}},o3=U({name:`Color Halftone Separate`,func:(e,t=a3)=>{let n={...a3,...t},r=(e,t)=>Number.isFinite(Number(e))?Number(e):t,i=Math.max(3,Math.min(16,r(n.dotSize,a3.dotSize))),a=Math.max(0,Math.min(10,r(n.offsetR,a3.offsetR))),o=Math.max(0,Math.min(10,r(n.offsetG,a3.offsetG))),s=Math.max(0,Math.min(10,r(n.offsetB,a3.offsetB))),c=n.palette??a3.palette,l=e.width,u=e.height,d=r3(e,l,u,i,a,o,s);if(!d)return e;let f=Z(c),p=f?d:T(d,l,u,c);return J(`Color Halftone Separate`,`WebGL2`,`dotSize=${i}${f?``:`+palettePass`}`),p??e},optionTypes:i3,options:a3,defaults:a3,requiresGL:!0}),s3={hueCenter:{type:P,range:[0,360],step:5,default:0,desc:`Target hue to isolate in degrees`},hueRange:{type:P,range:[5,180],step:5,default:30,desc:`Width of hue band around center`},saturationMin:{type:P,range:[0,1],step:.05,default:.2,desc:`Minimum saturation to keep as color`},softness:{type:P,range:[0,1],step:.05,default:0,desc:`Let the color fade out beyond the band instead of ending at once`},mute:{type:P,range:[0,1],step:.05,default:1,desc:`How gray everything else becomes`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},c3={hueCenter:s3.hueCenter.default,hueRange:s3.hueRange.default,saturationMin:s3.saturationMin.default,softness:s3.softness.default,mute:s3.mute.default,palette:{...s3.palette.default,options:{levels:256}}},l3=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform float u_hueCenter;
uniform float u_hueRange;
uniform float u_saturationMin;
uniform float u_softness;
uniform float u_mute;
uniform float u_levels;

void main() {
  vec4 c = texture(u_source, v_uv);
  float r = c.r, g = c.g, b = c.b;
  float mx = max(max(r, g), b);
  float mn = min(min(r, g), b);
  float l = (mx + mn) * 0.5;
  float h = 0.0;
  float s = 0.0;
  if (mx != mn) {
    float d = mx - mn;
    s = l > 0.5 ? d / (2.0 - mx - mn) : d / (mx + mn);
    if (mx == r) h = ((g - b) / d + (g < b ? 6.0 : 0.0)) / 6.0;
    else if (mx == g) h = ((b - r) / d + 2.0) / 6.0;
    else h = ((r - g) / d + 4.0) / 6.0;
  }
  float hueDeg = h * 360.0;

  float hueDist = abs(hueDeg - u_hueCenter);
  if (hueDist > 180.0) hueDist = 360.0 - hueDist;
  float outside = max(hueDist - u_hueRange, 0.0) / max(u_softness * 90.0, 0.001);
  float pale = max(u_saturationMin - s, 0.0) / max(u_softness * 0.3, 0.001);
  float kept = (1.0 - smoothstep(0.0, 1.0, outside)) * (1.0 - smoothstep(0.0, 1.0, pale));
  float gray = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  vec3 rgb = mix(c.rgb, vec3(gray), (1.0 - kept) * u_mute);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), c.a);
}
`,u3=null,d3=e=>{let t=Math.min(1,e);return t*t*(3-2*t)},f3=U({name:`Color Threshold`,func:(e,t=c3)=>{let{hueCenter:n,hueRange:r,saturationMin:i,softness:a,mute:s,palette:c}={...c3,...t},l=e.width,u=e.height;if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:d,canvas:f}=t,p=(e=>u3||={ct:o(e,l3,[`u_source`,`u_hueCenter`,`u_hueRange`,`u_saturationMin`,`u_softness`,`u_mute`,`u_levels`])})(d),m=I(d);q(f,l,u);let h=K(d,`colorThreshold:source`,l,u);G(d,h,e),y(d,null,l,u,p.ct,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.ct.uniforms.u_source,0),d.uniform1f(p.ct.uniforms.u_hueCenter,n),d.uniform1f(p.ct.uniforms.u_hueRange,r),d.uniform1f(p.ct.uniforms.u_saturationMin,i),d.uniform1f(p.ct.uniforms.u_softness,a),d.uniform1f(p.ct.uniforms.u_mute,s);let e=Z(c),t=c.options;d.uniform1f(p.ct.uniforms.u_levels,e?t?.levels??256:256)},m);let g=V(f,l,u);if(g){let e=Z(c),t=e?g:T(g,l,u,c);if(t)return J(`Color Threshold`,`WebGL2`,`center=${n} range=${r}${e?``:`+palettePass`}`),t}}}h(`Color Threshold`,!1,`fallback JS`);let d=H(e,!1),f=e.getContext(`2d`),p=d.getContext(`2d`);if(!f||!p)return e;let m=f.getImageData(0,0,l,u).data,g=new Uint8ClampedArray(m.length);for(let e=0;e<u;e++)for(let t=0;t<l;t++){let o=z(t,e,l),u=m[o]/255,d=m[o+1]/255,f=m[o+2]/255,p=Math.max(u,d,f),h=Math.min(u,d,f),_=(p+h)/2,v=0,y=0;if(p!==h){let e=p-h;y=_>.5?e/(2-p-h):e/(p+h),v=p===u?((d-f)/e+(d<f?6:0))/6:p===d?((f-u)/e+2)/6:((u-d)/e+4)/6}let b=v*360,x=Math.abs(b-n);x>180&&(x=360-x);let S=(1-(1-d3(Math.max(x-r,0)/Math.max(a*90,.001)))*(1-d3(Math.max(i-y,0)/Math.max(a*.3,.001))))*s,C=.2126*m[o]+.7152*m[o+1]+.0722*m[o+2],w=Math.round(m[o]+(C-m[o])*S),T=Math.round(m[o+1]+(C-m[o+1])*S),E=Math.round(m[o+2]+(C-m[o+2])*S),D=M(c,k(w,T,E,m[o+3]),c.options,!1);gn(g,o,D[0],D[1],D[2],m[o+3])}return p.putImageData(new ImageData(g,l,u),0,0),d},optionTypes:s3,options:c3,defaults:c3}),p3=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_scale;
uniform float u_stepDist;
uniform int   u_steps;
uniform uint  u_seed;

uint hash32(int ix, int iy) {
  uint h = u_seed + uint(ix) * 374761393u + uint(iy) * 668265263u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  return h ^ (h >> 16u);
}

float hashFloat(int ix, int iy) {
  return float(hash32(ix, iy)) / 4294967296.0;
}

float noise2d(float px, float py) {
  int x0 = int(floor(px));
  int y0 = int(floor(py));
  float fx = px - float(x0);
  float fy = py - float(y0);
  float u = fx * fx * (3.0 - 2.0 * fx);
  float v = fy * fy * (3.0 - 2.0 * fy);
  float n00 = hashFloat(x0,     y0)     * 2.0 - 1.0;
  float n10 = hashFloat(x0 + 1, y0)     * 2.0 - 1.0;
  float n01 = hashFloat(x0,     y0 + 1) * 2.0 - 1.0;
  float n11 = hashFloat(x0 + 1, y0 + 1) * 2.0 - 1.0;
  return n00 * (1.0 - u) * (1.0 - v)
       + n10 *  u        * (1.0 - v)
       + n01 * (1.0 - u) *  v
       + n11 *  u        *  v;
}

float curlAngle(float px, float py) {
  float eps = 0.01;
  float dndx = (noise2d(px + eps, py) - noise2d(px - eps, py)) / (2.0 * eps);
  float dndy = (noise2d(px, py + eps) - noise2d(px, py - eps)) / (2.0 * eps);
  return atan(dndx, -dndy);
}

vec4 sampleBilinearJS(float px, float py) {
  float clampedX = clamp(px, 0.0, u_res.x - 1.0);
  float clampedY = clamp(py, 0.0, u_res.y - 1.0);
  float x0 = floor(clampedX);
  float y0 = floor(clampedY);
  float fx = clampedX - x0;
  float fy = clampedY - y0;
  float x1 = min(x0 + 1.0, u_res.x - 1.0);
  float y1 = min(y0 + 1.0, u_res.y - 1.0);
  vec4 a00 = texture(u_source, vec2((x0 + 0.5) / u_res.x, 1.0 - (y0 + 0.5) / u_res.y));
  vec4 a10 = texture(u_source, vec2((x1 + 0.5) / u_res.x, 1.0 - (y0 + 0.5) / u_res.y));
  vec4 a01 = texture(u_source, vec2((x0 + 0.5) / u_res.x, 1.0 - (y1 + 0.5) / u_res.y));
  vec4 a11 = texture(u_source, vec2((x1 + 0.5) / u_res.x, 1.0 - (y1 + 0.5) / u_res.y));
  return (a00 * (1.0 - fx) + a10 * fx) * (1.0 - fy)
       + (a01 * (1.0 - fx) + a11 * fx) *  fy;
}

void main() {
  vec2 ppx = v_uv * u_res;
  float jsX = floor(ppx.x);
  float jsY = u_res.y - 1.0 - floor(ppx.y);

  float px = jsX;
  float py = jsY;

  vec4 acc = texture(u_source, vec2((jsX + 0.5) / u_res.x, 1.0 - (jsY + 0.5) / u_res.y));

  for (int s = 0; s < 20; s++) {
    if (s >= u_steps) break;
    float angle = curlAngle(px / u_scale, py / u_scale);
    px += cos(angle) * u_stepDist;
    py += sin(angle) * u_stepDist;
    acc += sampleBilinearJS(px, py);
  }

  float n = float(u_steps) + 1.0;
  fragColor = acc / n;
}
`,m3=null,h3=(e,t,n,r,i,a,s)=>{let c=L();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>m3||={prog:o(e,p3,[`u_source`,`u_res`,`u_scale`,`u_stepDist`,`u_steps`,`u_seed`])})(l),f=I(l);q(u,t,n);let p=K(l,`flowField:source`,t,n);G(l,p,e);let m=i/Math.max(1,a);return y(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform2f(d.prog.uniforms.u_res,t,n),l.uniform1f(d.prog.uniforms.u_scale,r),l.uniform1f(d.prog.uniforms.u_stepDist,m),l.uniform1i(d.prog.uniforms.u_steps,a|0),l.uniform1ui(d.prog.uniforms.u_seed,s>>>0)},f),V(u,t,n)},g3={scale:{type:P,range:[5,200],step:5,default:50,desc:`Flow noise feature size`},strength:{type:P,range:[0,50],step:1,default:15,desc:`Pixel displacement distance`},steps:{type:P,range:[1,20],step:1,default:5,desc:`Flow advection iterations`},seed:{type:P,range:[0,999],step:1,default:42,desc:`Random seed for flow pattern`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},_3={scale:g3.scale.default,strength:g3.strength.default,steps:g3.steps.default,seed:g3.seed.default,palette:{...g3.palette.default,options:{levels:256}}},v3=U({name:`Flow Field`,func:(e,t=_3)=>{let{scale:n,strength:r,steps:i,seed:a,palette:o}=t,s=e.width,c=e.height,l=h3(e,s,c,n,r,i,a);if(!l)return e;let u=Z(o),d=u?l:T(l,s,c,o);return J(`Flow Field`,`WebGL2`,`scale=${n} strength=${r} steps=${i}${u?``:`+palettePass`}`),d??e},optionTypes:g3,options:_3,defaults:_3,requiresGL:!0}),y3={DODGE:`DODGE`,BURN:`BURN`,BOTH:`BOTH`},b3={DODGE:0,BURN:1,BOTH:2},x3={mode:{type:l,options:[{name:`Dodge (lighten shadows)`,value:y3.DODGE},{name:`Burn (darken highlights)`,value:y3.BURN},{name:`Both`,value:y3.BOTH}],default:y3.BOTH,desc:`Lighten shadows, darken highlights, or both`},strength:{type:P,range:[0,1],step:.05,default:.3,desc:`Effect intensity`},range:{type:P,range:[0,255],step:1,default:128,desc:`Luminance range affected by dodge/burn`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},S3={mode:x3.mode.default,strength:x3.strength.default,range:x3.range.default,palette:{...x3.palette.default,options:{levels:256}}},C3=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform int   u_mode;       // 0 DODGE, 1 BURN, 2 BOTH
uniform float u_strength;
uniform float u_range;      // 0..255 mapped to 0..1
uniform float u_levels;
${el}
void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 rgb = c.rgb;
  float lum = 0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b;
  float rangeN = u_range / 255.0;

  float factor = 1.0;
  if ((u_mode == 0 || u_mode == 2) && lum < rangeN && rangeN > 0.0) {
    factor *= 1.0 + u_strength * (1.0 - lum / rangeN);
  }
  if ((u_mode == 1 || u_mode == 2) && lum > rangeN && rangeN < 1.0) {
    factor *= 1.0 - u_strength * ((lum - rangeN) / (1.0 - rangeN));
  }
  rgb = oc_linearToSrgb(clamp(oc_srgbToLinear(rgb) * factor, 0.0, 1.0));
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, c.a);
}
`,w3=null,T3=U({name:`Dodge / Burn`,func:(e,t=S3)=>{let n=pt(t.mode,[y3.DODGE,y3.BURN,y3.BOTH],S3.mode),r=W(t.strength,S3.strength,0,1),i=W(t.range,S3.range,0,255),a=t.palette??S3.palette,s=e.width,c=e.height;if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:l,canvas:u}=t,d=(e=>w3||={db:o(e,C3,[`u_source`,`u_mode`,`u_strength`,`u_range`,`u_levels`])})(l),f=I(l);q(u,s,c);let p=K(l,`dodgeBurn:source`,s,c);G(l,p,e),y(l,null,s,c,d.db,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.db.uniforms.u_source,0),l.uniform1i(d.db.uniforms.u_mode,b3[n]??2),l.uniform1f(d.db.uniforms.u_strength,r),l.uniform1f(d.db.uniforms.u_range,i);let e=Z(a),t=a.options;l.uniform1f(d.db.uniforms.u_levels,e?t?.levels??256:256)},f);let m=V(u,s,c);if(m){let e=Z(a),t=e?m:T(m,s,c,a);if(t)return J(`Dodge / Burn`,`WebGL2`,`${n}${e?``:`+palettePass`}`),t}}}h(`Dodge / Burn`,!1,`fallback JS`);let l=H(e,!1),u=e.getContext(`2d`),d=l.getContext(`2d`);if(!u||!d)return e;let f=u.getImageData(0,0,s,c).data,p=new Uint8ClampedArray(f.length),m=(e,t)=>Math.round(Ec(Math.min(1,Tc(e/255)*t))*255);for(let e=0;e<c;e++)for(let t=0;t<s;t++){let o=z(t,e,s),c=f[o],l=f[o+1],u=f[o+2],d=.2126*c+.7152*l+.0722*u,h=1;(n===y3.DODGE||n===y3.BOTH)&&d<i&&i>0&&(h*=1+r*(1-d/i)),(n===y3.BURN||n===y3.BOTH)&&d>i&&i<255&&(h*=1-r*((d-i)/(255-i)));let g=M(a,k(m(c,h),m(l,h),m(u,h),f[o+3]),a.options,!1);gn(p,o,g[0],g[1],g[2],f[o+3])}return d.putImageData(new ImageData(p,s,c),0,0),l},optionTypes:x3,options:S3,defaults:S3}),E3=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],e6={PRINT:`PRINT`,DREAMY:`DREAMY`},t6={color1:{type:B,default:[28,18,12],desc:`Start color of the gradient`},color2:{type:B,default:[246,214,132],desc:`End color of the gradient`},angle:{type:P,range:[0,360],step:5,default:35,desc:`Gradient direction in degrees`},style:{type:l,options:[{name:`Poster / Print`,value:e6.PRINT},{name:`Dreamy / Color Map`,value:e6.DREAMY}],default:e6.PRINT,desc:`Treat the source as either graphic print structure or a dreamy color-mapped guide`},amount:{type:P,range:[0,1],step:.05,default:.85,desc:`How strongly the ordered dither pattern perturbs the gradient before quantization`},sourceInfluence:{type:P,range:[0,1],step:.05,default:.75,desc:`How much the source luminance remaps the generated gradient`},detailInfluence:{type:P,range:[0,1],step:.05,default:.55,desc:`How much source edges intensify local dither contrast`},sourceColorMix:{type:P,range:[0,1],step:.05,default:.55,desc:`How much source color tints the gradient result`,visibleWhen:e=>e.style===e6.DREAMY},palette:{type:Y,default:N,desc:`The colors to dither with`}},n6={color1:t6.color1.default,color2:t6.color2.default,angle:t6.angle.default,style:t6.style.default,amount:t6.amount.default,sourceInfluence:t6.sourceInfluence.default,detailInfluence:t6.detailInfluence.default,sourceColorMix:t6.sourceColorMix.default,palette:{...t6.palette.default,options:{levels:2}}},r6={PRINT:0,DREAMY:1},i6=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform vec3  u_color1;
uniform vec3  u_color2;
uniform float u_cosA;
uniform float u_sinA;
uniform float u_minProj;
uniform float u_range;
uniform int   u_style;        // 0 PRINT, 1 DREAMY
uniform float u_amount;
uniform float u_sourceInfluence;
uniform float u_detailInfluence;
uniform float u_sourceColorMix;

const float BAYER[16] = float[16](
  0.0,  8.0,  2.0, 10.0,
  12.0, 4.0, 14.0,  6.0,
  3.0, 11.0,  1.0,  9.0,
  15.0, 7.0, 13.0,  5.0
);

float lum(vec3 c) { return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; }

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 onePx = 1.0 / u_res;
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);

  vec4 src = texture(u_source, suv);
  vec3 srcRGB = src.rgb;
  float srcLuma = lum(srcRGB);

  vec3 l = texture(u_source, suv - vec2(onePx.x, 0.0)).rgb;
  vec3 r = texture(u_source, suv + vec2(onePx.x, 0.0)).rgb;
  vec3 d = texture(u_source, suv - vec2(0.0, onePx.y)).rgb;
  vec3 t = texture(u_source, suv + vec2(0.0, onePx.y)).rgb;
  float neighborAvg = (lum(l) + lum(r) + lum(d) + lum(t)) * 0.25;
  float edge = clamp(abs(srcLuma - neighborAvg) * 3.0, 0.0, 1.0);

  float proj = x * u_cosA + y * u_sinA;
  float baseT = (proj - u_minProj) / u_range;
  float warpedT = u_style == 0
    ? clamp(baseT * (1.0 - u_sourceInfluence) + srcLuma * u_sourceInfluence, 0.0, 1.0)
    : clamp(baseT * (1.0 - u_sourceInfluence * 0.65) + srcLuma * u_sourceInfluence * 0.65 + edge * 0.12, 0.0, 1.0);

  vec3 rgb = mix(u_color1, u_color2, warpedT);

  if (u_style == 1) {
    float tintMix = u_sourceColorMix * (0.55 + edge * 0.45);
    float haze = 0.12 + u_sourceInfluence * 0.1;
    vec3 src255 = srcRGB * 255.0;
    rgb = rgb * (1.0 - tintMix) + src255 * tintMix
        + vec3(255.0 * haze * 0.35, 255.0 * haze * 0.22, 255.0 * haze * 0.5);
  } else {
    float contrast = 1.15 + edge * u_detailInfluence * 1.4;
    rgb = (rgb - 127.5) * contrast + 127.5;
  }

  int bx = int(mod(x, 4.0));
  int by = int(mod(y, 4.0));
  float threshold = (BAYER[by * 4 + bx] + 0.5) / 16.0 - 0.5;
  float ditherBias = u_style == 0
    ? threshold * 255.0 * u_amount * (1.0 + edge * u_detailInfluence * 2.0)
    : threshold * 255.0 * u_amount * (0.55 + edge * u_detailInfluence);

  rgb = clamp(rgb + ditherBias, 0.0, 255.0) / 255.0;
  fragColor = vec4(rgb, src.a);
}
`,a6=null,o6=U({name:`Dither Gradient`,func:(e,t=n6)=>{let{color1:n,color2:r,angle:i,style:a=n6.style,amount:s,sourceInfluence:c,detailInfluence:l,sourceColorMix:u=n6.sourceColorMix,palette:d}=t,f=e.width,p=e.height,m=i*Math.PI/180,g=Math.cos(m),_=Math.sin(m),v=[[0,0],[f,0],[0,p],[f,p]],b=1/0,x=-1/0;for(let[e,t]of v){let n=e*g+t*_;n<b&&(b=n),n>x&&(x=n)}let S=x-b||1;if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:i,canvas:m}=t,h=(e=>a6||={dither:o(e,i6,[`u_source`,`u_res`,`u_color1`,`u_color2`,`u_cosA`,`u_sinA`,`u_minProj`,`u_range`,`u_style`,`u_amount`,`u_sourceInfluence`,`u_detailInfluence`,`u_sourceColorMix`])})(i),v=I(i);q(m,f,p);let x=K(i,`ditherGradient:source`,f,p);G(i,x,e),y(i,null,f,p,h.dither,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,x.tex),i.uniform1i(h.dither.uniforms.u_source,0),i.uniform2f(h.dither.uniforms.u_res,f,p),i.uniform3f(h.dither.uniforms.u_color1,n[0],n[1],n[2]),i.uniform3f(h.dither.uniforms.u_color2,r[0],r[1],r[2]),i.uniform1f(h.dither.uniforms.u_cosA,g),i.uniform1f(h.dither.uniforms.u_sinA,_),i.uniform1f(h.dither.uniforms.u_minProj,b),i.uniform1f(h.dither.uniforms.u_range,S),i.uniform1i(h.dither.uniforms.u_style,r6[a]??0),i.uniform1f(h.dither.uniforms.u_amount,s),i.uniform1f(h.dither.uniforms.u_sourceInfluence,c),i.uniform1f(h.dither.uniforms.u_detailInfluence,l),i.uniform1f(h.dither.uniforms.u_sourceColorMix,u)},v);let C=V(m,f,p);if(C){let e=Z(d),t=e?C:T(C,f,p,d);if(t)return J(`Dither Gradient`,`WebGL2`,`${a}${e?``:`+palettePass`}`),t}}}h(`Dither Gradient`,!1,`fallback JS`);let C=H(e,!1),w=e.getContext(`2d`),E=C.getContext(`2d`);if(!w||!E)return e;let D=w.getImageData(0,0,f,p).data,ee=new Uint8ClampedArray(f*p*4);for(let e=0;e<p;e++)for(let t=0;t<f;t++){let i=(t*g+e*_-b)/S,o=z(t,e,f),m=(.2126*D[o]+.7152*D[o+1]+.0722*D[o+2])/255,h=z(Math.max(0,t-1),e,f),v=z(Math.min(f-1,t+1),e,f),y=z(t,Math.max(0,e-1),f),x=z(t,Math.min(p-1,e+1),f),C=(.2126*D[h]+.7152*D[h+1]+.0722*D[h+2]+.2126*D[v]+.7152*D[v+1]+.0722*D[v+2]+.2126*D[y]+.7152*D[y+1]+.0722*D[y+2]+.2126*D[x]+.7152*D[x+1]+.0722*D[x+2])/1020,w=Math.min(1,Math.abs(m-C)*3),T=a===e6.PRINT?Math.max(0,Math.min(1,i*(1-c)+m*c)):Math.max(0,Math.min(1,i*(1-c*.65)+m*c*.65+w*.12)),E=n[0]+(r[0]-n[0])*T,O=n[1]+(r[1]-n[1])*T,te=n[2]+(r[2]-n[2])*T;if(a===e6.DREAMY){let e=u*(.55+w*.45),t=.12+c*.1;E=E*(1-e)+D[o]*e+255*t*.35,O=O*(1-e)+D[o+1]*e+255*t*.22,te=te*(1-e)+D[o+2]*e+255*t*.5}else{let e=1.15+w*l*1.4;E=(E-127.5)*e+127.5,O=(O-127.5)*e+127.5,te=(te-127.5)*e+127.5}let A=(E3[e%4][t%4]+.5)/16-.5,j=a===e6.PRINT?A*255*s*(1+w*l*2):A*255*s*(.55+w*l),ne=M(d,k(Math.max(0,Math.min(255,Math.round(E+j))),Math.max(0,Math.min(255,Math.round(O+j))),Math.max(0,Math.min(255,Math.round(te+j))),255),d.options,!1);gn(ee,o,ne[0],ne[1],ne[2],D[o+3])}return E.putImageData(new ImageData(ee,f,p),0,0),C},optionTypes:t6,options:n6,defaults:n6,description:`Map a gradient through the source image's luminance and edge structure, then ordered-dither the result`}),s6=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_flipX;
uniform int   u_flipY;

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  float sx = u_flipX == 1 ? u_res.x - 1.0 - jsX : jsX;
  float sy = u_flipY == 1 ? u_res.y - 1.0 - jsY : jsY;
  fragColor = texture(u_source, vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y));
}
`,c6=null,l6=(e,t,n,r,i)=>{let a=L();if(!a)return null;let{gl:s,canvas:c}=a,l=(e=>c6||={prog:o(e,s6,[`u_source`,`u_res`,`u_flipX`,`u_flipY`])})(s),u=I(s);q(c,t,n);let d=K(s,`flip:source`,t,n);return G(s,d,e),y(s,null,t,n,l.prog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,d.tex),s.uniform1i(l.prog.uniforms.u_source,0),s.uniform2f(l.prog.uniforms.u_res,t,n),s.uniform1i(l.prog.uniforms.u_flipX,+!!r),s.uniform1i(l.prog.uniforms.u_flipY,+!!i)},u),V(c,t,n)},u6={HORIZONTAL:`HORIZONTAL`,VERTICAL:`VERTICAL`,BOTH:`BOTH`},d6={mode:{type:l,options:[{name:`Horizontal`,value:u6.HORIZONTAL},{name:`Vertical`,value:u6.VERTICAL},{name:`Both`,value:u6.BOTH}],default:u6.HORIZONTAL,desc:`Flip axis — horizontal, vertical, or both`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},f6={mode:d6.mode.default,palette:{...d6.palette.default,options:{levels:256}}},p6=U({name:`Flip`,func:(e,t=f6)=>{let{mode:n,palette:r}=t,i=e.width,a=e.height,o=l6(e,i,a,n===u6.HORIZONTAL||n===u6.BOTH,n===u6.VERTICAL||n===u6.BOTH);if(!o)return e;let s=Z(r),c=s?o:T(o,i,a,r);return J(`Flip`,`WebGL2`,`mode=${n}${s?``:`+palettePass`}`),c??e},optionTypes:d6,options:f6,defaults:f6,requiresGL:!0}),m6=`#version 300 es
precision highp float;
precision highp int;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_cdfs;          // R-channel packed CDFs
uniform vec2  u_res;
uniform int u_tileSize;
uniform int   u_tilesX;
uniform int   u_tilesY;
uniform int   u_cdfTilesPerRow;
uniform vec2  u_cdfRes;

int sampleCdf(int tx, int ty, int lum255) {
  int t = ty * u_tilesX + tx;
  int atlasX = (t % u_cdfTilesPerRow) * 256 + lum255;
  int atlasY = t / u_cdfTilesPerRow;
  vec2 uv = (vec2(float(atlasX), float(atlasY)) + 0.5) / u_cdfRes;
  return int(texture(u_cdfs, uv).r * 255.0 + 0.5);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  // JS-y space for tile indexing. For source sampling we can read v_uv
  // directly since UNPACK_FLIP_Y aligns output JS-row with the sampled row.
  float y = u_res.y - 1.0 - floor(px.y);

  vec4 src = texture(u_source, (floor(px) + 0.5) / u_res);
  // Match the histogram exactly, including colors on a half-level.
  ivec3 bytes = ivec3(floor(src.rgb * 255.0 + 0.5));
  int l255 = (2126 * bytes.r + 7152 * bytes.g + 722 * bytes.b + 5000) / 10000;

  // Match the CPU's half-pixel interpolation and round only on output.
  int span = u_tileSize * 2;
  ivec2 offset = max(ivec2(0), ivec2(x,y) * 2 + 1 - u_tileSize);
  ivec2 a = offset / span;
  ivec2 b = min(ivec2(u_tilesX, u_tilesY) - 1, a + 1);
  ivec2 f = offset - a * span;
  int top = sampleCdf(a.x,a.y,l255) * (span - f.x) + sampleCdf(b.x,a.y,l255) * f.x;
  int bottom = sampleCdf(a.x,b.y,l255) * (span - f.x) + sampleCdf(b.x,b.y,l255) * f.x;
  int mapped = top * (span - f.y) + bottom * f.y;
  int divisor = max(l255, 1) * span * span;
  ivec3 base = l255 > 0 ? bytes : ivec3(1);
  vec3 rgb = vec3((base * mapped + divisor / 2) / divisor) / 255.0;
  fragColor = vec4(rgb, src.a);
}
`,h6=null,g6=(e,t)=>{if(!Number.isFinite(e)||!Number.isFinite(t)||e<1||t<256)return null;let n=Math.ceil(e),r=Math.floor(t),i=Math.max(1,Math.min(n,Math.floor(r/256))),a=i*256,o=Math.ceil(n/i);return a<=r&&o<=r?{width:a,height:o,tilesPerRow:i}:null},_6=(e,t,n,r)=>{let i=n*r;if(i===0)return null;let a=g6(i,e.getParameter(e.MAX_TEXTURE_SIZE));if(!a)return null;let{width:o,height:s,tilesPerRow:c}=a,l=e.createTexture();if(!l)return null;e.bindTexture(e.TEXTURE_2D,l),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1);let u=new Uint8Array(o*s*4);for(let e=0;e<t.length;e++){let n=t[e];for(let t=0;t<256;t++){let r=e%c*256+t,i=Math.floor(e/c);u[(i*o+r)*4]=n[t],u[(i*o+r)*4+3]=255}}return e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,o,s,0,e.RGBA,e.UNSIGNED_BYTE,u),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.getError()===e.NO_ERROR?{tex:l,w:o,h:s,tilesPerRow:c}:(e.deleteTexture(l),null)},v6=(e,t,n,r,i,a,s)=>{let c=L();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>h6||={prog:o(e,m6,[`u_source`,`u_cdfs`,`u_res`,`u_tileSize`,`u_tilesX`,`u_tilesY`,`u_cdfTilesPerRow`,`u_cdfRes`])})(l),f=I(l);q(u,t,n);let p=K(l,`clahe:source`,t,n);G(l,p,e);let m=_6(l,i,a,s);if(!m)return null;y(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,m.tex),l.uniform1i(d.prog.uniforms.u_cdfs,1),l.uniform2f(d.prog.uniforms.u_res,t,n),l.uniform1i(d.prog.uniforms.u_tileSize,r),l.uniform1i(d.prog.uniforms.u_tilesX,a),l.uniform1i(d.prog.uniforms.u_tilesY,s),l.uniform1i(d.prog.uniforms.u_cdfTilesPerRow,m.tilesPerRow),l.uniform2f(d.prog.uniforms.u_cdfRes,m.w,m.h)},f);let h=V(u,t,n);return l.deleteTexture(m.tex),h};hr(()=>{h6=null});var y6={tileSize:{type:P,range:[8,64],step:4,default:32,desc:`Size of local histogram regions`},clipLimit:{type:P,range:[1,10],step:.5,default:3,desc:`Contrast amplification limit`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},b6={tileSize:y6.tileSize.default,clipLimit:y6.clipLimit.default,palette:{...y6.palette.default,options:{levels:256}}},x6=U({name:`CLAHE`,func:(e,t=b6)=>{let n=typeof t.tileSize==`number`?t.tileSize:NaN,r=typeof t.clipLimit==`number`?t.clipLimit:NaN,i=Math.round(Math.max(8,Math.min(64,Number.isFinite(n)?n:b6.tileSize))/4)*4,a=Math.max(1,Math.min(10,Number.isFinite(r)?r:b6.clipLimit)),o=t.palette??b6.palette,s=H(e,!1),c=e.getContext(`2d`),l=s.getContext(`2d`);if(!c||!l)return e;let u=e.width,d=e.height,f=c.getImageData(0,0,u,d).data,p=new Uint8Array(u*d);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=z(t,e,u);p[e*u+t]=(2126*f[n]+7152*f[n+1]+722*f[n+2]+5e3)/1e4}let m=Math.max(1,Math.ceil(u/i)),h=Math.max(1,Math.ceil(d/i)),g=[],_=[],v=(e,t)=>{if(t<=1)return 0;let n=2*t-2,r=(e%n+n)%n;return r<t?r:n-r},y=Int32Array.from({length:m*i},(e,t)=>v(t,u)),b=Int32Array.from({length:h*i},(e,t)=>v(t,d)*u);for(let e=0;e<h;e++)for(let t=0;t<m;t++){let n=t*i,r=e*i,o=new Uint32Array(256),s=0;for(let e=0;e<i;e++)for(let t=0;t<i;t++){let i=b[r+e]+y[n+t];f[i*4+3]!==0&&(o[p[i]]++,s++)}if(s===0){let e=new Uint8Array(256);for(let t=0;t<256;t++)e[t]=t;g.push(e),_.push(!1);continue}_.push(!0);let c=Math.max(1,Math.round(a*s/256)),l=0;for(let e=0;e<256;e++)o[e]>c&&(l+=o[e]-c,o[e]=c);let u=Math.floor(l/256),d=l-u*256;for(let e=0;e<256;e++)o[e]+=u;if(d>0){let e=Math.max(1,Math.floor(256/d));for(let t=0,n=d;t<256&&n>0;t+=e,n--)o[t]++}let m=new Uint8Array(256),h=0;for(let e=0;e<256;e++)h+=o[e],m[e]=Math.round(h*255/s);g.push(m)}if(_.some(Boolean)){let e=new Int32Array(g.length);e.fill(-1);let t=new Int32Array(g.length),n=0,r=0;for(let n=0;n<g.length;n++)_[n]&&(e[n]=n,t[r++]=n);for(;n<r;){let i=t[n++],a=i%m,o=Math.floor(i/m),s=n=>{e[n]>=0||(e[n]=e[i],t[r++]=n)};a>0&&s(i-1),a+1<m&&s(i+1),o>0&&s(i-m),o+1<h&&s(i+m)}for(let t=0;t<g.length;t++)!_[t]&&e[t]>=0&&(g[t]=g[e[t]])}let x=(e,t)=>g[t*m+e];if(R()&&t._webglAcceleration!==!1){let t=Z(o),n=v6(e,u,d,i,g,m,h);if(n){let e=t?n:T(n,u,d,o);if(e)return J(`CLAHE`,`WebGL2`,`tileSize=${i} clipLimit=${a} tiles=${m}x${h}${t?``:`+palettePass`}`),e}}let S=i*2,C=new Uint8ClampedArray(f.length);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=z(t,e,u),r=p[e*u+t],a=Math.max(0,t*2+1-i),o=Math.max(0,e*2+1-i),s=Math.floor(a/S),c=Math.floor(o/S),l=Math.min(m-1,s+1),d=Math.min(h-1,c+1),g=a-s*S,_=o-c*S,v=x(s,c)[r]*(S-g)+x(l,c)[r]*g,y=x(s,d)[r]*(S-g)+x(l,d)[r]*g,b=v*(S-_)+y*_,w=Math.max(1,r)*S*S;for(let e=0;e<3;e++)C[n+e]=Math.round((r>0?f[n+e]:1)*b/w);C[n+3]=f[n+3]}return l.putImageData(new ImageData(C,u,d),0,0),Z(o)?s:T(s,u,d,o)??s},optionTypes:y6,options:b6,defaults:b6}),S6=(e,t=0)=>Number.isFinite(e)?e:t,C6=(e,t)=>{let n=Math.max(1,Math.round(S6(t,1)));if(n<=2)return 1;let r=Math.max(0,Math.min(n-1,S6(e)));return .5-.5*Math.cos(2*Math.PI*r/(n-1))},w6=(e,t)=>{let n=Math.max(1,Math.round(S6(e,1))),r=Math.max(1,Math.round(S6(t,1)));return Math.min(r,Math.floor(n/2)+1)},T6=(e,t,n,r,i,a)=>{let o=Math.max(1e-6,Math.abs(S6(n,1))),s=E6(r,i),c=Math.hypot(S6(e),S6(t))/o*s,l=Math.max(20,Math.min(100,S6(a,60))),u=10**(-l/20);return(e=>Math.max(0,Math.min(1,S6(e))))((20*Math.log10(Math.max(u,c))+l)/l)},E6=(e,t)=>{let n=Math.max(0,Math.round(S6(e))),r=Math.max(1,Math.round(S6(t,1))),i=r%2==0&&n===r/2;return n===0||i?1:2},eb=(e,t,n,r)=>{let i=Math.max(2,Math.round(S6(t,2))),a=Math.max(1,Math.round(S6(n,1))),o=1-Math.max(0,Math.min(i-1,S6(e)))/(i-1),s=r?Math.exp(Math.log(a)*o)-1:o*(a-1);return Math.max(0,Math.min(a-1,Math.round(s)))},tb={mode:{type:l,options:[{name:`Low-pass`,value:`LOW`},{name:`High-pass`,value:`HIGH`},{name:`Band-pass`,value:`BAND`}],default:`HIGH`,desc:`Which frequency band to keep — real 2D FFT mask (not a blur proxy)`},cutoff:{type:P,range:[.01,1],step:.01,default:.05,desc:`Inner/primary radius as a fraction of the highest frequency`},bandWidth:{type:P,range:[.01,1],step:.01,default:.15,desc:`Band width (band-pass only) as a fraction of the highest frequency`},softness:{type:P,range:[0,1],step:.01,default:.05,desc:`Rolloff around the mask edge`},gain:{type:P,range:[0,4],step:.05,default:3,desc:`Gain applied to the kept band before IFFT`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},nb={mode:tb.mode.default,cutoff:tb.cutoff.default,bandWidth:tb.bandWidth.default,softness:tb.softness.default,gain:tb.gain.default,palette:{...tb.palette.default,options:{levels:256}}},rb=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_padRes;
uniform int   u_mode;       // 0 LOW, 1 HIGH, 2 BAND
uniform float u_cutoff;
uniform float u_bandWidth;
uniform float u_softness;
uniform float u_gain;

void main() {
  vec2 px = v_uv * u_padRes;
  float x = floor(px.x);
  float y = floor(px.y);

  // Wrap the FFT coordinates so DC is at origin. For an N-wide FFT, the
  // "natural" frequency index at column k (for k < N/2) is k; otherwise it
  // is k - N (negative frequency). Distance to DC is min(k, N-k) / (N/2).
  float fx = min(x, u_padRes.x - x) / (u_padRes.x * 0.5);
  float fy = min(y, u_padRes.y - y) / (u_padRes.y * 0.5);
  float r = sqrt(fx * fx + fy * fy) / sqrt(2.0);  // normalised to [0, 1]

  float mask;
  float soft = max(u_softness, 0.001);
  if (u_mode == 0) {
    // Low-pass: pass below cutoff with smooth rolloff.
    mask = 1.0 - smoothstep(u_cutoff - soft * 0.5, u_cutoff + soft * 0.5, r);
  } else if (u_mode == 1) {
    // High-pass.
    mask = smoothstep(u_cutoff - soft * 0.5, u_cutoff + soft * 0.5, r);
  } else {
    // Band-pass — pass between cutoff and cutoff+bandWidth.
    float outer = u_cutoff + u_bandWidth;
    float lo = smoothstep(u_cutoff - soft * 0.5, u_cutoff + soft * 0.5, r);
    float hi = 1.0 - smoothstep(outer - soft * 0.5, outer + soft * 0.5, r);
    mask = lo * hi;
  }
  mask *= u_gain;

  vec4 c = texelFetch(u_input, ivec2(x, y), 0);
  fragColor = vec4(c.rg * mask, 0.0, 1.0);
}
`,ib=null,ab={LOW:0,HIGH:1,BAND:2},ob=U({name:`FFT Bandpass`,func:(e,t=nb)=>{let{mode:n,cutoff:r,bandWidth:i,softness:a,gain:s,palette:c}=t,l=e.width,u=e.height;if(R()&&tt()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:d,canvas:f}=t,p=(e=>ib||={mask:o(e,rb,[`u_input`,`u_padRes`,`u_mode`,`u_cutoff`,`u_bandWidth`,`u_softness`,`u_gain`])})(d),m=I(d);q(f,l,u);let h=K(d,`fftBandpass:source`,l,u);G(d,h,e);let g=it(d,h,l,u);if(g){let e=et(d,`fftBandpass:masked`,g.paddedW,g.paddedH,`rg32f`);if(e){y(d,e,g.paddedW,g.paddedH,p.mask,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,g.tex),d.uniform1i(p.mask.uniforms.u_input,0),d.uniform2f(p.mask.uniforms.u_padRes,g.paddedW,g.paddedH),d.uniform1i(p.mask.uniforms.u_mode,ab[n]??1),d.uniform1f(p.mask.uniforms.u_cutoff,r),d.uniform1f(p.mask.uniforms.u_bandWidth,i),d.uniform1f(p.mask.uniforms.u_softness,a),d.uniform1f(p.mask.uniforms.u_gain,s)},m);let t=st(d,e,g.paddedW,g.paddedH,l,u);if(t){rt(d,t,h,l,u,g.paddedW,g.paddedH,l,u);let e=V(f,l,u);if(e){let t=Z(c),i=t?e:T(e,l,u,c);if(i)return J(`FFT Bandpass`,`WebGL2`,`${n} cutoff=${r} gain=${s}${t?``:`+palettePass`}`),i}}}}}}h(`FFT Bandpass`,!1,`needs WebGL2 + EXT_color_buffer_float`);let d=H(e,!1),f=e.getContext(`2d`),p=d.getContext(`2d`);if(!f||!p)return e;let m=f.getImageData(0,0,l,u).data,g=new Uint8ClampedArray(m.length);for(let e=0;e<u;e++)for(let t=0;t<l;t++){let n=z(t,e,l),r=M(c,k(m[n],m[n+1],m[n+2],m[n+3]),c.options,!1);gn(g,n,r[0],r[1],r[2],m[n+3])}return p.putImageData(new ImageData(g,l,u),0,0),d},optionTypes:tb,options:nb,defaults:nb,description:`Radial frequency mask on a real 2D FFT — low/high/band-pass via Fourier domain rather than blur proxies`,noWASM:`2D FFT on CPU is too slow to be useful; WebGL2 + EXT_color_buffer_float is the only practical path.`}),sb=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_padRes;
uniform float u_amount;     // 0 = keep phase, 1 = fully random
uniform uint  u_seed;

uint pcg(uint v) {
  uint state = v * 747796405u + 2891336453u;
  uint word = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;
  return (word >> 22u) ^ word;
}

void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec2 c = texelFetch(u_input, p, 0).rg;
  // Bins k and -k of a real picture are conjugate, so they turn by opposite
  // angles. Otherwise half of the result is imaginary and lost. DC is its own
  // partner and stays, which keeps the brightness.
  ivec2 res = ivec2(u_padRes);
  ivec2 partner = (res - p) % res;
  int id = p.y * res.x + p.x;
  int partnerId = partner.y * res.x + partner.x;
  float side = sign(float(id - partnerId));
  float rand = float(pcg(uint(min(id, partnerId)) ^ pcg(u_seed)) >> 8u) / 16777216.0;
  float angle = side * (rand * 2.0 - 1.0) * 3.14159265 * u_amount;
  vec2 turn = vec2(cos(angle), sin(angle));
  fragColor = vec4(c.x * turn.x - c.y * turn.y, c.x * turn.y + c.y * turn.x, 0.0, 1.0);
}
`,cb={amount:{type:P,range:[0,1],step:.01,default:1,desc:`Phase randomisation strength (0 = passthrough, 1 = full scramble)`},animSpeed:{type:P,rate:!0,range:[1,30],step:1,default:10,desc:`Preview animation frame rate`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Start or stop frame-varying randomization of the frequency phases`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||10)}},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},lb={amount:cb.amount.default,animSpeed:cb.animSpeed.default,palette:{...cb.palette.default,options:{levels:256}}},ub=null,db=U({name:`FFT Phase Scramble`,func:(e,t=lb)=>{let{amount:n,palette:r}=t,i=t._frameIndex||0,a=e.width,s=e.height;if(R()&&tt()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:c,canvas:l}=t,u=(e=>ub||={scramble:o(e,sb,[`u_input`,`u_padRes`,`u_amount`,`u_seed`])})(c),d=I(c);q(l,a,s);let f=K(c,`fftPhaseScramble:source`,a,s);G(c,f,e);let p=it(c,f,a,s);if(p){let e=et(c,`fftPhaseScramble:masked`,p.paddedW,p.paddedH,`rg32f`);if(e){y(c,e,p.paddedW,p.paddedH,u.scramble,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(u.scramble.uniforms.u_input,0),c.uniform2f(u.scramble.uniforms.u_padRes,p.paddedW,p.paddedH),c.uniform1f(u.scramble.uniforms.u_amount,n),c.uniform1ui(u.scramble.uniforms.u_seed,i)},d);let t=st(c,e,p.paddedW,p.paddedH,a,s);if(t){rt(c,t,f,a,s,p.paddedW,p.paddedH,a,s);let e=V(l,a,s);if(e){let t=Z(r),i=t?e:T(e,a,s,r);if(i)return J(`FFT Phase Scramble`,`WebGL2`,`amount=${n}${t?``:`+palettePass`}`),i}}}}}}return h(`FFT Phase Scramble`,!1,`needs WebGL2 + EXT_color_buffer_float`),H(e,!0)},optionTypes:cb,options:lb,defaults:lb,description:`Randomise the 2D FFT phase while keeping magnitude — same spectral energy, scrambled spatial structure`,temporal:!0,noWASM:`Real 2D FFT is only practical via GPU butterfly passes; WebGL2 + EXT_color_buffer_float required.`}),fb=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_padRes;
uniform float u_radius;
uniform float u_width;
uniform float u_depth;      // 0 = notch fully kills (1 - multiplier); 1 = passthrough

void main() {
  vec2 px = v_uv * u_padRes;
  float x = floor(px.x);
  float y = floor(px.y);
  float fx = min(x, u_padRes.x - x) / (u_padRes.x * 0.5);
  float fy = min(y, u_padRes.y - y) / (u_padRes.y * 0.5);
  float r = sqrt(fx * fx + fy * fy) / sqrt(2.0);

  float hw = u_width * 0.5;
  float inside = smoothstep(u_radius - hw, u_radius, r)
               * (1.0 - smoothstep(u_radius, u_radius + hw, r));
  float mask = 1.0 - inside * (1.0 - u_depth);
  vec4 c = texelFetch(u_input, ivec2(x, y), 0);
  fragColor = vec4(c.rg * mask, 0.0, 1.0);
}
`,pb={radius:{type:P,range:[.01,1],step:.01,default:.3,desc:`Ring centre as a fraction of the highest frequency`},width:{type:P,range:[.005,.5],step:.005,default:.06,desc:`Ring width`},depth:{type:P,range:[0,1],step:.01,default:0,desc:`Depth — 0 fully kills the ring, 1 passes it through`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},mb={radius:pb.radius.default,width:pb.width.default,depth:pb.depth.default,palette:{...pb.palette.default,options:{levels:256}}},hb=null,gb=U({name:`FFT Radial Notch`,func:(e,t=mb)=>{let{radius:n,width:r,depth:i,palette:a}=t,s=e.width,c=e.height;if(R()&&tt()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:l,canvas:u}=t,d=(e=>hb||={notch:o(e,fb,[`u_input`,`u_padRes`,`u_radius`,`u_width`,`u_depth`])})(l),f=I(l);q(u,s,c);let p=K(l,`fftRadialNotch:source`,s,c);G(l,p,e);let m=it(l,p,s,c);if(m){let e=et(l,`fftRadialNotch:masked`,m.paddedW,m.paddedH,`rg32f`);if(e){y(l,e,m.paddedW,m.paddedH,d.notch,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,m.tex),l.uniform1i(d.notch.uniforms.u_input,0),l.uniform2f(d.notch.uniforms.u_padRes,m.paddedW,m.paddedH),l.uniform1f(d.notch.uniforms.u_radius,n),l.uniform1f(d.notch.uniforms.u_width,r),l.uniform1f(d.notch.uniforms.u_depth,i)},f);let t=st(l,e,m.paddedW,m.paddedH,s,c);if(t){rt(l,t,p,s,c,m.paddedW,m.paddedH,s,c);let e=V(u,s,c);if(e){let t=Z(a),i=t?e:T(e,s,c,a);if(i)return J(`FFT Radial Notch`,`WebGL2`,`radius=${n} width=${r}${t?``:`+palettePass`}`),i}}}}}}return h(`FFT Radial Notch`,!1,`needs WebGL2 + EXT_color_buffer_float`),H(e,!0)},optionTypes:pb,options:mb,defaults:mb,description:`Zero out a circular ring in the 2D FFT — kills periodic artefacts like scan lines, dot screens, weaves`,noWASM:`Real 2D FFT is only practical via GPU butterfly passes.`}),_b=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_padRes;
uniform float u_threshold;
uniform float u_softness;

void main() {
  vec2 px = v_uv * u_padRes;
  float x = floor(px.x);
  float y = floor(px.y);
  vec4 c = texelFetch(u_input, ivec2(x, y), 0);
  float mag = length(c.rg);
  float rel = mag / max(length(texelFetch(u_input, ivec2(0), 0).rg), 1e-6);
  // Always keep DC exactly (bin at 0,0) so global brightness is preserved.
  if (x < 0.5 && y < 0.5) {
    fragColor = vec4(c.rg, 0.0, 1.0);
    return;
  }
  float soft = max(u_softness, 1e-5);
  float keep = smoothstep(u_threshold - soft * 0.5, u_threshold + soft * 0.5, rel);
  fragColor = vec4(c.rg * keep, 0.0, 1.0);
}
`,vb={threshold:{type:P,range:[0,.2],step:5e-4,default:.003,desc:`Minimum magnitude (relative to DC) to keep`},softness:{type:P,range:[0,.2],step:5e-4,default:.001,desc:`Smoothstep rolloff around the gate`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},yb={threshold:vb.threshold.default,softness:vb.softness.default,palette:{...vb.palette.default,options:{levels:256}}},bb=null,xb=U({name:`FFT Spectral Gate`,func:(e,t=yb)=>{let{threshold:n,softness:r,palette:i}=t,a=e.width,s=e.height;if(R()&&tt()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:c,canvas:l}=t,u=(e=>bb||={gate:o(e,_b,[`u_input`,`u_padRes`,`u_threshold`,`u_softness`])})(c),d=I(c);q(l,a,s);let f=K(c,`fftSpectralGate:source`,a,s);G(c,f,e);let p=it(c,f,a,s);if(p){let e=et(c,`fftSpectralGate:masked`,p.paddedW,p.paddedH,`rg32f`);if(e){y(c,e,p.paddedW,p.paddedH,u.gate,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(u.gate.uniforms.u_input,0),c.uniform2f(u.gate.uniforms.u_padRes,p.paddedW,p.paddedH),c.uniform1f(u.gate.uniforms.u_threshold,n),c.uniform1f(u.gate.uniforms.u_softness,r)},d);let t=st(c,e,p.paddedW,p.paddedH,a,s);if(t){rt(c,t,f,a,s,p.paddedW,p.paddedH,a,s);let e=V(l,a,s);if(e){let t=Z(i),r=t?e:T(e,a,s,i);if(r)return J(`FFT Spectral Gate`,`WebGL2`,`threshold=${n}${t?``:`+palettePass`}`),r}}}}}}return h(`FFT Spectral Gate`,!1,`needs WebGL2 + EXT_color_buffer_float`),H(e,!0)},optionTypes:vb,options:yb,defaults:yb,description:`Keep only frequency bins above a threshold relative to DC — frequency-domain denoise that preserves dominant structure`,noWASM:`Real 2D FFT is only practical via GPU butterfly passes.`}),Sb={VIRIDIS:`VIRIDIS`,MAGMA:`MAGMA`,INFERNO:`INFERNO`,GRAYSCALE:`GRAYSCALE`},Cb={[Sb.VIRIDIS]:[[68,1,84],[59,82,139],[33,145,140],[94,201,98],[253,231,37]],[Sb.MAGMA]:[[0,0,4],[81,18,124],[183,55,121],[252,137,97],[252,253,191]],[Sb.INFERNO]:[[0,0,4],[87,16,110],[188,55,84],[249,142,9],[252,255,164]],[Sb.GRAYSCALE]:[[0,0,0],[128,128,128],[255,255,255]]},wb=8,Tb=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_fft;
uniform vec2  u_padRes;
uniform vec2  u_outRes;
uniform float u_scale;       // log-scale multiplier
uniform int   u_shift;       // 0 = raw, 1 = fftshift (DC centred)
uniform int   u_stopCount;
uniform vec3  u_stops[${wb}];

vec3 sampleCmap(float t) {
  float tc = clamp(t, 0.0, 1.0);
  float pos = tc * float(u_stopCount - 1);
  int idx = int(floor(pos));
  float frac = pos - float(idx);
  if (idx >= u_stopCount - 1) return u_stops[u_stopCount - 1];
  return u_stops[idx] + (u_stops[idx + 1] - u_stops[idx]) * frac;
}

void main() {
  vec2 px = v_uv * u_outRes;
  float ox = floor(px.x);
  float oy = u_outRes.y - 1.0 - floor(px.y);

  // Map output (ox, oy) → padded FFT coords (fx, fy), optionally shifted.
  float u = ox / u_outRes.x;
  float v = oy / u_outRes.y;
  float fx = floor(u * u_padRes.x);
  float fy = floor(v * u_padRes.y);
  if (u_shift == 1) {
    fx = mod(fx + u_padRes.x * 0.5, u_padRes.x);
    fy = mod(fy + u_padRes.y * 0.5, u_padRes.y);
  }

  vec4 c = texelFetch(u_fft, ivec2(fx, fy), 0);
  // Log-scale for readability — magnitudes span many decades.
  // Per pixel of the picture, so that the plot is the same at every size.
  float mag = length(c.rg) / (u_padRes.x * u_padRes.y);
  float range = u_scale * 1000.0;
  float t = log(1.0 + mag * range) / log(1.0 + range);
  vec3 rgb = sampleCmap(t) / 255.0;
  fragColor = vec4(rgb, 1.0);
}
`,Eb={colormap:{type:l,options:[{name:`Viridis`,value:Sb.VIRIDIS},{name:`Magma`,value:Sb.MAGMA},{name:`Inferno`,value:Sb.INFERNO},{name:`Grayscale`,value:Sb.GRAYSCALE}],default:Sb.VIRIDIS,desc:`False-colour mapping for magnitude`},scale:{type:P,range:[1,1e4],step:10,default:1e3,desc:`Log scale multiplier — higher values compress more`},centred:{type:X,default:!0,desc:`fftshift — place DC at the image centre`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},e8={colormap:Eb.colormap.default,scale:Eb.scale.default,centred:Eb.centred.default,palette:{...Eb.palette.default,options:{levels:256}}},t8=null,n8=U({name:`FFT Magnitude Plot`,func:(e,t=e8)=>{let{colormap:n,scale:r,centred:i,palette:a}=t,s=e.width,c=e.height;if(R()&&tt()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:l,canvas:u}=t,d=(e=>t8||={plot:o(e,Tb,[`u_fft`,`u_padRes`,`u_outRes`,`u_scale`,`u_shift`,`u_stopCount`,`u_stops[0]`])})(l),f=I(l);q(u,s,c);let p=K(l,`fftMagnitudePlot:source`,s,c);G(l,p,e);let m=it(l,p,s,c);if(m){let e=Cb[n]||Cb[Sb.VIRIDIS],t=Math.min(wb,e.length),o=new Float32Array(24);for(let n=0;n<t;n++)o[n*3]=e[n][0],o[n*3+1]=e[n][1],o[n*3+2]=e[n][2];y(l,null,s,c,d.plot,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,m.tex),l.uniform1i(d.plot.uniforms.u_fft,0),l.uniform2f(d.plot.uniforms.u_padRes,m.paddedW,m.paddedH),l.uniform2f(d.plot.uniforms.u_outRes,s,c),l.uniform1f(d.plot.uniforms.u_scale,r),l.uniform1i(d.plot.uniforms.u_shift,+!!i),l.uniform1i(d.plot.uniforms.u_stopCount,t);let e=d.plot.uniforms[`u_stops[0]`];e&&l.uniform3fv(e,o)},f);let p=V(u,s,c);if(p){let e=Z(a),t=e?p:T(p,s,c,a);if(t)return J(`FFT Magnitude Plot`,`WebGL2`,`${n} scale=${r}${e?``:`+palettePass`}`),t}}}}return h(`FFT Magnitude Plot`,!1,`needs WebGL2 + EXT_color_buffer_float`),H(e,!0)},optionTypes:Eb,options:e8,defaults:e8,description:`Log-magnitude visualisation of the 2D FFT — DC centred, false-colour. Horizontal/vertical streaks reveal pattern orientations in the source`,noWASM:`Needs GPU 2D FFT.`}),r8=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_fft;
uniform vec2  u_padRes;
uniform vec2  u_outRes;
uniform int   u_shift;
uniform int   u_weighted;
uniform float u_levels;

vec3 hsv2rgb(vec3 hsv) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(vec3(hsv.x) + K.xyz) * 6.0 - vec3(K.w));
  return hsv.z * mix(vec3(K.x), clamp(p - vec3(K.x), 0.0, 1.0), hsv.y);
}

void main() {
  vec2 px = v_uv * u_outRes;
  float ox = floor(px.x);
  float oy = u_outRes.y - 1.0 - floor(px.y);

  float u = ox / u_outRes.x;
  float v = oy / u_outRes.y;
  float fx = floor(u * u_padRes.x);
  float fy = floor(v * u_padRes.y);
  if (u_shift == 1) {
    fx = mod(fx + u_padRes.x * 0.5, u_padRes.x);
    fy = mod(fy + u_padRes.y * 0.5, u_padRes.y);
  }

  vec4 c = texelFetch(u_fft, ivec2(fx, fy), 0);
  float phase = atan(c.g, c.r);
  float hue = phase / 6.28318530718 + 0.5;  // [0, 1]

  float val = 1.0;
  if (u_weighted == 1) {
    float mag = length(c.rg) / (u_padRes.x * u_padRes.y);
    val = log(1.0 + mag * 1e7) / log(1.0 + 1e7);
  }

  vec3 rgb = hsv2rgb(vec3(hue, 0.9, val));
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, 1.0);
}
`,i8={centred:{type:X,default:!0,desc:`fftshift — place DC at the image centre`},weightByMagnitude:{type:X,default:!0,desc:`Dim low-magnitude bins so noise floor phase doesn't dominate`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},a8={centred:i8.centred.default,weightByMagnitude:i8.weightByMagnitude.default,palette:{...i8.palette.default,options:{levels:256}}},o8=null,s8=U({name:`FFT Phase Plot`,func:(e,t=a8)=>{let{centred:n,weightByMagnitude:r,palette:i}=t,a=e.width,s=e.height;if(R()&&tt()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:c,canvas:l}=t,u=(e=>o8||={plot:o(e,r8,[`u_fft`,`u_padRes`,`u_outRes`,`u_shift`,`u_weighted`,`u_levels`])})(c),d=I(c);q(l,a,s);let f=K(c,`fftPhasePlot:source`,a,s);G(c,f,e);let p=it(c,f,a,s);if(p){y(c,null,a,s,u.plot,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(u.plot.uniforms.u_fft,0),c.uniform2f(u.plot.uniforms.u_padRes,p.paddedW,p.paddedH),c.uniform2f(u.plot.uniforms.u_outRes,a,s),c.uniform1i(u.plot.uniforms.u_shift,+!!n),c.uniform1i(u.plot.uniforms.u_weighted,+!!r);let e=Z(i),t=i.options,o=e?t?.levels??256:256;c.uniform1f(u.plot.uniforms.u_levels,o)},d);let e=V(l,a,s);if(e){let t=Z(i),n=t?e:T(e,a,s,i);if(n)return J(`FFT Phase Plot`,`WebGL2`,`${r?`weighted`:`raw`}${t?``:`+palettePass`}`),n}}}}return h(`FFT Phase Plot`,!1,`needs WebGL2 + EXT_color_buffer_float`),H(e,!0)},optionTypes:i8,options:a8,defaults:a8,description:`Hue-mapped phase of the 2D FFT — shows orientation/direction of frequency components`,noWASM:`Needs GPU 2D FFT.`}),c8=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_state;
uniform vec2  u_padRes;
uniform vec2  u_outRes;
uniform int   u_mode;        // 0 magnitude (log-scaled), 1 real, 2 imaginary
uniform float u_scale;
uniform ivec2 u_shift;        // which axes are fully transformed
uniform float u_samples;     // pixels summed into each value so far
uniform float u_progress;    // 0 = spatial, 1 = fully-forward
uniform float u_levels;

vec3 magCmap(float t) {
  // Viridis-like
  vec3 a = vec3(68.0, 1.0, 84.0);
  vec3 b = vec3(59.0, 82.0, 139.0);
  vec3 c = vec3(33.0, 145.0, 140.0);
  vec3 d = vec3(94.0, 201.0, 98.0);
  vec3 e = vec3(253.0, 231.0, 37.0);
  float tc = clamp(t, 0.0, 1.0) * 4.0;
  int idx = int(floor(tc));
  float frac = tc - float(idx);
  vec3 stops[5] = vec3[5](a, b, c, d, e);
  if (idx >= 4) return e;
  return stops[idx] + (stops[idx + 1] - stops[idx]) * frac;
}

// Signed diverging colormap: negative = blue, zero = grey, positive = red.
vec3 divergingCmap(float v) {
  // v expected in [-1, 1]
  float t = clamp((v + 1.0) * 0.5, 0.0, 1.0);
  vec3 neg = vec3(33.0, 89.0, 201.0);
  vec3 mid = vec3(200.0, 200.0, 200.0);
  vec3 pos = vec3(201.0, 45.0, 33.0);
  return t < 0.5 ? mix(neg, mid, t * 2.0) : mix(mid, pos, (t - 0.5) * 2.0);
}

// The picture is linear, the spectrum spans many decades: go from one to the
// other with the stages.
float compress(float v) {
  float range = max(pow(1.0 + u_scale * 1000.0, u_progress) - 1.0, 0.01);
  return log(1.0 + v / u_samples * range) / log(1.0 + range);
}

void main() {
  vec2 px = v_uv * u_outRes;
  float ox = floor(px.x);
  float oy = u_outRes.y - 1.0 - floor(px.y);

  float u = ox / u_outRes.x;
  float v = oy / u_outRes.y;
  float fx = floor(u * u_padRes.x);
  float fy = floor(v * u_padRes.y);
  if (u_shift.x == 1) fx = mod(fx + u_padRes.x * 0.5, u_padRes.x);
  if (u_shift.y == 1) fy = mod(fy + u_padRes.y * 0.5, u_padRes.y);

  vec4 c = texelFetch(u_state, ivec2(fx, fy), 0);
  vec3 rgb;
  if (u_mode == 0) {
    rgb = magCmap(compress(length(c.rg)));
  } else if (u_mode == 1) {
    rgb = divergingCmap(sign(c.r) * compress(abs(c.r)));
  } else {
    rgb = divergingCmap(sign(c.g) * compress(abs(c.g)));
  }
  rgb = clamp(rgb, 0.0, 255.0) / 255.0;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, 1.0);
}
`,l8={stage:{type:P,range:[0,32],step:1,default:4,desc:`FFT pipeline stage to render (0 = spatial, max = fully-forward)`},mode:{type:l,options:[{name:`Magnitude`,value:`MAGNITUDE`},{name:`Real part`,value:`REAL`},{name:`Imaginary part`,value:`IMAGINARY`}],default:`MAGNITUDE`,desc:`Which component of the complex state to plot`},scale:{type:P,range:[1,1e4],step:10,default:500,desc:`Brightness scale — higher compresses dynamic range harder`},centred:{type:X,default:!0,desc:`fftshift — place DC at image centre, along each axis once it is fully transformed`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},u8={stage:l8.stage.default,mode:l8.mode.default,scale:l8.scale.default,centred:l8.centred.default,palette:{...l8.palette.default,options:{levels:256}}},d8={MAGNITUDE:0,REAL:1,IMAGINARY:2},f8=null,p8=U({name:`FFT Butterfly Plot`,func:(e,t=u8)=>{let{stage:n,mode:r,scale:i,centred:a,palette:s}=t,c=e.width,l=e.height;if(R()&&tt()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:u,canvas:d}=t,f=(e=>f8||={plot:o(e,c8,[`u_state`,`u_padRes`,`u_outRes`,`u_mode`,`u_scale`,`u_shift`,`u_samples`,`u_progress`,`u_levels`])})(u),p=I(u);q(d,c,l);let m=K(u,`fftButterflyPlot:source`,c,l);G(u,m,e);let h=ct(c),g=ct(l),_=nt(h,g),v=Math.max(0,Math.min(_,Math.round(n))),b=ot(u,m,c,l,v);if(b){y(u,null,c,l,f.plot,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,b.tex),u.uniform1i(f.plot.uniforms.u_state,0),u.uniform2f(f.plot.uniforms.u_padRes,b.paddedW,b.paddedH),u.uniform2f(f.plot.uniforms.u_outRes,c,l),u.uniform1i(f.plot.uniforms.u_mode,d8[r]??0),u.uniform1f(f.plot.uniforms.u_scale,i),u.uniform2i(f.plot.uniforms.u_shift,a&&v>=b.logW?1:0,a&&v>=_?1:0),u.uniform1f(f.plot.uniforms.u_samples,2**v),u.uniform1f(f.plot.uniforms.u_progress,v/Math.max(1,_));let e=Z(s),t=s.options,n=e?t?.levels??256:256;u.uniform1f(f.plot.uniforms.u_levels,n)},p);let e=V(d,c,l);if(e){let t=Z(s),n=t?e:T(e,c,l,s);if(n)return J(`FFT Butterfly Plot`,`WebGL2`,`stage=${v}/${_} ${r}${t?``:`+palettePass`}`),n}}}}return h(`FFT Butterfly Plot`,!1,`needs WebGL2 + EXT_color_buffer_float`),H(e,!0)},optionTypes:l8,options:u8,defaults:u8,description:`Render the FFT at any pipeline stage — watch the spatial image crystallise into its Fourier representation through the butterfly passes`,noWASM:`Needs GPU 2D FFT.`}),m8=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_padRes;
uniform vec2  u_centre;    // where the zero shift of the autocorrelation goes
uniform float u_amount;    // 0 = passthrough, 1 = fully dephased

void main() {
  vec2 px = v_uv * u_padRes;
  float x = floor(px.x);
  float y = floor(px.y);
  vec4 c = texelFetch(u_input, ivec2(x, y), 0);
  float mag = length(c.rg);
  float phase = atan(c.g, c.r);
  vec2 k = vec2(x, y) - u_padRes * step(u_padRes * 0.5, vec2(x, y));
  float target = -6.28318530718 * dot(k / u_padRes, u_centre);
  float off = phase - target;
  off -= 6.28318530718 * round(off / 6.28318530718);
  float newPhase = target + off * (1.0 - u_amount);
  fragColor = vec4(mag * cos(newPhase), mag * sin(newPhase), 0.0, 1.0);
}
`,h8={amount:{type:P,range:[0,1],step:.01,default:1,desc:`How strongly to zero the phase (0 = passthrough, 1 = full dephase → autocorrelation)`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},g8={amount:h8.amount.default,palette:{...h8.palette.default,options:{levels:256}}},_8=null,v8=U({name:`FFT Dephase`,func:(e,t=g8)=>{let{amount:n,palette:r}=t,i=e.width,a=e.height;if(R()&&tt()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:s,canvas:c}=t,l=(e=>_8||={dephase:o(e,m8,[`u_input`,`u_padRes`,`u_centre`,`u_amount`])})(s),u=I(s);q(c,i,a);let d=K(s,`fftDephase:source`,i,a);G(s,d,e);let f=it(s,d,i,a);if(f){let e=et(s,`fftDephase:modified`,f.paddedW,f.paddedH,`rg32f`);if(e){y(s,e,f.paddedW,f.paddedH,l.dephase,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,f.tex),s.uniform1i(l.dephase.uniforms.u_input,0),s.uniform2f(l.dephase.uniforms.u_padRes,f.paddedW,f.paddedH),s.uniform2f(l.dephase.uniforms.u_centre,Math.floor(i/2),Math.floor(a/2)),s.uniform1f(l.dephase.uniforms.u_amount,n)},u);let t=st(s,e,f.paddedW,f.paddedH,i,a);if(t){rt(s,t,d,i,a,f.paddedW,f.paddedH,i,a);let e=V(c,i,a);if(e){let t=Z(r),o=t?e:T(e,i,a,r);if(o)return J(`FFT Dephase`,`WebGL2`,`amount=${n}${t?``:`+palettePass`}`),o}}}}}}return h(`FFT Dephase`,!1,`needs WebGL2 + EXT_color_buffer_float`),H(e,!0)},optionTypes:h8,options:g8,defaults:g8,description:`Zero the 2D FFT's phase, keep magnitude — the inverse transform becomes the image's autocorrelation (symmetric halo of its features)`,noWASM:`Needs GPU 2D FFT.`}),y8=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_padRes;
uniform float u_angle;       // centre angle in radians
uniform float u_wedge;       // half-width of the wedge in radians
uniform float u_softness;
uniform int   u_invert;      // 0 = pass the wedge, 1 = kill the wedge
uniform float u_gain;

void main() {
  vec2 px = v_uv * u_padRes;
  float x = floor(px.x);
  float y = floor(px.y);
  // Signed frequency index (negative for the wrap-around half).
  float kx = x > u_padRes.x * 0.5 ? x - u_padRes.x : x;
  float ky = y > u_padRes.y * 0.5 ? y - u_padRes.y : y;

  // Always keep DC.
  if (abs(kx) < 0.5 && abs(ky) < 0.5) {
    fragColor = texelFetch(u_input, ivec2(x, y), 0);
    return;
  }

  // Bins are only square in frequency when the padded picture is.
  float freqAngle = atan(ky / u_padRes.y, kx / u_padRes.x);
  // Fold into [-π/2, π/2] since the FFT of a real image is 180°-symmetric;
  // a "wedge" test against ±u_angle is the same as against u_angle + π.
  float diff = freqAngle - u_angle;
  diff = atan(sin(diff), cos(diff));          // wrap to [-π, π]
  if (diff > 1.5707963) diff -= 3.1415927;    // fold 180° ambiguity
  if (diff < -1.5707963) diff += 3.1415927;

  float ad = abs(diff);
  float soft = max(u_softness, 1e-3);
  float mask = 1.0 - smoothstep(u_wedge - soft * 0.5, u_wedge + soft * 0.5, ad);
  if (u_invert == 1) mask = 1.0 - mask;
  mask *= u_gain;

  vec4 c = texelFetch(u_input, ivec2(x, y), 0);
  fragColor = vec4(c.rg * mask, 0.0, 1.0);
}
`,b8={angle:{type:P,range:[0,180],step:1,default:0,desc:`Centre angle in degrees (0 = horizontal, 90 = vertical)`},wedge:{type:P,range:[1,90],step:1,default:20,desc:`Wedge half-width in degrees`},softness:{type:P,range:[0,45],step:.5,default:5,desc:`Smooth rolloff at the wedge edge`},invert:{type:X,default:!1,desc:`Invert — kill the wedge instead of keeping it`},gain:{type:P,range:[0,4],step:.05,default:1,desc:`Gain applied to the kept band`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},x8={angle:b8.angle.default,wedge:b8.wedge.default,softness:b8.softness.default,invert:b8.invert.default,gain:b8.gain.default,palette:{...b8.palette.default,options:{levels:256}}},S8=null,C8=U({name:`FFT Angular Wedge`,func:(e,t=x8)=>{let{angle:n,wedge:r,softness:i,invert:a,gain:s,palette:c}=t,l=e.width,u=e.height;if(R()&&tt()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:d,canvas:f}=t,p=(e=>S8||={wedge:o(e,y8,[`u_input`,`u_padRes`,`u_angle`,`u_wedge`,`u_softness`,`u_invert`,`u_gain`])})(d),m=I(d);q(f,l,u);let h=K(d,`fftAngularWedge:source`,l,u);G(d,h,e);let g=it(d,h,l,u);if(g){let e=et(d,`fftAngularWedge:modified`,g.paddedW,g.paddedH,`rg32f`);if(e){let t=n*Math.PI/180,o=r*Math.PI/180,_=i*Math.PI/180;y(d,e,g.paddedW,g.paddedH,p.wedge,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,g.tex),d.uniform1i(p.wedge.uniforms.u_input,0),d.uniform2f(p.wedge.uniforms.u_padRes,g.paddedW,g.paddedH),d.uniform1f(p.wedge.uniforms.u_angle,t),d.uniform1f(p.wedge.uniforms.u_wedge,o),d.uniform1f(p.wedge.uniforms.u_softness,_),d.uniform1i(p.wedge.uniforms.u_invert,+!!a),d.uniform1f(p.wedge.uniforms.u_gain,s)},m);let v=st(d,e,g.paddedW,g.paddedH,l,u);if(v){rt(d,v,h,l,u,g.paddedW,g.paddedH,l,u);let e=V(f,l,u);if(e){let t=Z(c),i=t?e:T(e,l,u,c);if(i)return J(`FFT Angular Wedge`,`WebGL2`,`angle=${n} wedge=${r} ${a?`kill`:`keep`}${t?``:`+palettePass`}`),i}}}}}}return h(`FFT Angular Wedge`,!1,`needs WebGL2 + EXT_color_buffer_float`),H(e,!0)},optionTypes:b8,options:x8,defaults:x8,description:`Keep or kill only the FFT bins within a wedge of angles — isolates directional patterns (horizontal lines, diagonal weaves) or removes them while leaving everything else intact`,noWASM:`Needs GPU 2D FFT.`}),w8=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_fft;
uniform vec2  u_padRes;
uniform vec2  u_outRes;
uniform float u_scale;
uniform int   u_mode;        // 0 REAL, 1 IMAGINARY, 2 BOTH (R=re, G=im)
uniform int   u_shift;
uniform float u_levels;

vec3 diverging(float v) {
  // v in [-1, 1]. Blue → grey → red. Matches scientific "coolwarm" roughly.
  float t = clamp((v + 1.0) * 0.5, 0.0, 1.0);
  vec3 neg = vec3(33.0, 89.0, 201.0);
  vec3 mid = vec3(220.0, 220.0, 220.0);
  vec3 pos = vec3(201.0, 45.0, 33.0);
  return t < 0.5 ? mix(neg, mid, t * 2.0) : mix(mid, pos, (t - 0.5) * 2.0);
}

// Magnitudes span many decades, so compress them and keep the sign.
float signedLog(float v) {
  float range = u_scale * 1000.0;
  return sign(v) * log(1.0 + abs(v) / (u_padRes.x * u_padRes.y) * range) / log(1.0 + range);
}

void main() {
  vec2 px = v_uv * u_outRes;
  float ox = floor(px.x);
  float oy = u_outRes.y - 1.0 - floor(px.y);

  float u = ox / u_outRes.x;
  float v = oy / u_outRes.y;
  float fx = floor(u * u_padRes.x);
  float fy = floor(v * u_padRes.y);
  if (u_shift == 1) {
    fx = mod(fx + u_padRes.x * 0.5, u_padRes.x);
    fy = mod(fy + u_padRes.y * 0.5, u_padRes.y);
  }

  vec4 c = texelFetch(u_fft, ivec2(fx, fy), 0);
  vec3 rgb;
  if (u_mode == 2) {
    // Both: re in R and im in G, centre-grey for small values.
    rgb = vec3(128.0 + signedLog(c.r) * 127.0, 128.0 + signedLog(c.g) * 127.0, 128.0);
  } else if (u_mode == 0) {
    rgb = diverging(signedLog(c.r));
  } else {
    rgb = diverging(signedLog(c.g));
  }
  rgb = clamp(rgb, 0.0, 255.0) / 255.0;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, 1.0);
}
`,T8={component:{type:l,options:[{name:`Real part`,value:`REAL`},{name:`Imaginary part`,value:`IMAGINARY`},{name:`Both (R=re, G=im)`,value:`BOTH`}],default:`REAL`,desc:`Which component to visualise`},scale:{type:P,range:[1,1e4],step:10,default:300,desc:`Brightness scale`},centred:{type:X,default:!0,desc:`fftshift — DC at centre`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},E8={component:T8.component.default,scale:T8.scale.default,centred:T8.centred.default,palette:{...T8.palette.default,options:{levels:256}}},ex={REAL:0,IMAGINARY:1,BOTH:2},tx=null,nx=U({name:`FFT Component Plot`,func:(e,t=E8)=>{let{component:n,scale:r,centred:i,palette:a}=t,s=e.width,c=e.height;if(R()&&tt()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:l,canvas:u}=t,d=(e=>tx||={plot:o(e,w8,[`u_fft`,`u_padRes`,`u_outRes`,`u_scale`,`u_mode`,`u_shift`,`u_levels`])})(l),f=I(l);q(u,s,c);let p=K(l,`fftComponentPlot:source`,s,c);G(l,p,e);let m=it(l,p,s,c);if(m){y(l,null,s,c,d.plot,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,m.tex),l.uniform1i(d.plot.uniforms.u_fft,0),l.uniform2f(d.plot.uniforms.u_padRes,m.paddedW,m.paddedH),l.uniform2f(d.plot.uniforms.u_outRes,s,c),l.uniform1f(d.plot.uniforms.u_scale,r),l.uniform1i(d.plot.uniforms.u_mode,ex[n]??0),l.uniform1i(d.plot.uniforms.u_shift,+!!i);let e=Z(a),t=a.options,o=e?t?.levels??256:256;l.uniform1f(d.plot.uniforms.u_levels,o)},f);let e=V(u,s,c);if(e){let t=Z(a),i=t?e:T(e,s,c,a);if(i)return J(`FFT Component Plot`,`WebGL2`,`${n} scale=${r}${t?``:`+palettePass`}`),i}}}}return h(`FFT Component Plot`,!1,`needs WebGL2 + EXT_color_buffer_float`),H(e,!0)},optionTypes:T8,options:E8,defaults:E8,description:`Diverging-colormap plot of the FFT's real or imaginary component (or both in R/G). Even-symmetric structure in the source shows up mostly in Re; odd-symmetric in Im`,noWASM:`Needs GPU 2D FFT.`}),rx=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_padRes;
uniform float u_gain;
uniform float u_amount;     // 0 = passthrough, 1 = pure phase-only

void main() {
  vec2 px = v_uv * u_padRes;
  float x = floor(px.x);
  float y = floor(px.y);
  vec4 c = texelFetch(u_input, ivec2(x, y), 0);
  float mag = length(c.rg);
  float phase = atan(c.g, c.r);

  // Preserve DC so the mean brightness survives.
  if (x < 0.5 && y < 0.5) {
    fragColor = vec4(c.rg, 0.0, 1.0);
    return;
  }

  // The contrast of the result is the magnitude over sqrt(N), so scale by that to
  // look the same at every size.
  float flatMag = u_gain * 0.01 * sqrt(u_padRes.x * u_padRes.y);
  float newMag = mix(mag, flatMag, u_amount);
  fragColor = vec4(newMag * cos(phase), newMag * sin(phase), 0.0, 1.0);
}
`,ix={amount:{type:P,range:[0,1],step:.01,default:1,desc:`Blend between original magnitudes (0) and uniform magnitude (1)`},gain:{type:P,range:[.1,50],step:.1,default:10,desc:`Contrast of the result: the magnitude given to every frequency`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},ax={amount:ix.amount.default,gain:ix.gain.default,palette:{...ix.palette.default,options:{levels:256}}},ox=null,sx=U({name:`FFT Phase Only`,func:(e,t=ax)=>{let{amount:n,gain:r,palette:i}=t,a=e.width,s=e.height;if(R()&&tt()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:c,canvas:l}=t,u=(e=>ox||={phaseOnly:o(e,rx,[`u_input`,`u_padRes`,`u_gain`,`u_amount`])})(c),d=I(c);q(l,a,s);let f=K(c,`fftPhaseOnly:source`,a,s);G(c,f,e);let p=it(c,f,a,s);if(p){let e=et(c,`fftPhaseOnly:modified`,p.paddedW,p.paddedH,`rg32f`);if(e){y(c,e,p.paddedW,p.paddedH,u.phaseOnly,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(u.phaseOnly.uniforms.u_input,0),c.uniform2f(u.phaseOnly.uniforms.u_padRes,p.paddedW,p.paddedH),c.uniform1f(u.phaseOnly.uniforms.u_gain,r),c.uniform1f(u.phaseOnly.uniforms.u_amount,n)},d);let t=st(c,e,p.paddedW,p.paddedH,a,s);if(t){rt(c,t,f,a,s,p.paddedW,p.paddedH,a,s);let e=V(l,a,s);if(e){let t=Z(i),o=t?e:T(e,a,s,i);if(o)return J(`FFT Phase Only`,`WebGL2`,`amount=${n} gain=${r}${t?``:`+palettePass`}`),o}}}}}}return h(`FFT Phase Only`,!1,`needs WebGL2 + EXT_color_buffer_float`),H(e,!0)},optionTypes:ix,options:ax,defaults:ax,description:`Keep the FFT phase, replace all magnitudes with a constant — classic demo that phase carries most of the image's structure`,noWASM:`Needs GPU 2D FFT.`}),cx=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_srcRes;
uniform vec2  u_padRes;

${re}
float logLumAt(float x, float y) {
  vec3 c = texelFetch(u_source, ivec2(x, u_srcRes.y - 1.0 - y), 0).rgb;
  return log(dot(c, vec3(0.2126, 0.7152, 0.0722)) + 0.01);
}

void main() {
  vec2 p = floor(gl_FragCoord.xy);
  float x0, x1, bx, y0, y1, by;
  paddedSource(p.x, u_srcRes.x, u_padRes.x, x0, x1, bx);
  paddedSource(p.y, u_srcRes.y, u_padRes.y, y0, y1, by);
  float lum = mix(
    mix(logLumAt(x0, y0), logLumAt(x1, y0), bx),
    mix(logLumAt(x0, y1), logLumAt(x1, y1), bx),
    by
  );
  fragColor = vec4(lum, 0.0, 0.0, 1.0);
}
`,lx=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_padRes;
uniform float u_lowGain;
uniform float u_highGain;
uniform float u_cutoff;
uniform float u_softness;

void main() {
  vec2 px = v_uv * u_padRes;
  float x = floor(px.x);
  float y = floor(px.y);
  float fx = min(x, u_padRes.x - x) / (u_padRes.x * 0.5);
  float fy = min(y, u_padRes.y - y) / (u_padRes.y * 0.5);
  float r = sqrt(fx * fx + fy * fy) / sqrt(2.0);
  float soft = max(u_softness, 0.001);
  float t = smoothstep(u_cutoff - soft * 0.5, u_cutoff + soft * 0.5, r);
  float gain = mix(u_lowGain, u_highGain, t);
  vec4 c = texelFetch(u_input, ivec2(x, y), 0);
  fragColor = vec4(c.rg * gain, 0.0, 1.0);
}
`,ux=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_fft;
uniform sampler2D u_source;
uniform vec2  u_srcRes;
uniform float u_invN;
uniform float u_amount;
${e}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  float logLum = texelFetch(u_fft, ivec2(p.x, int(u_srcRes.y) - 1 - p.y), 0).r * u_invN;
  vec4 src = texelFetch(u_source, p, 0);
  fragColor = vec4(mix(src.rgb, recolour(src.rgb, exp(logLum) - 0.01), u_amount), src.a);
}
`,dx={lowGain:{type:P,range:[0,2],step:.05,default:.3,desc:`Gain for low-frequency illumination component — lower attenuates uneven lighting`},highGain:{type:P,range:[0,4],step:.05,default:1.8,desc:`Gain for high-frequency reflectance component — higher boosts texture / detail`},cutoff:{type:P,range:[.01,1],step:.01,default:.1,desc:`Frequency cutoff between illumination and reflectance`},softness:{type:P,range:[0,1],step:.01,default:.1,desc:`Smoothness of the cutoff transition`},amount:{type:P,range:[0,1],step:.01,default:1,desc:`Blend between original (0) and filtered (1) image`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},fx={lowGain:dx.lowGain.default,highGain:dx.highGain.default,cutoff:dx.cutoff.default,softness:dx.softness.default,amount:dx.amount.default,palette:{...dx.palette.default,options:{levels:256}}},px=null,mx=U({name:`FFT Homomorphic`,func:(e,t=fx)=>{let{lowGain:n,highGain:r,cutoff:i,softness:a,amount:s,palette:c}=t,l=e.width,u=e.height;if(R()&&tt()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:d,canvas:f}=t,p=(e=>px||={extract:o(e,cx,[`u_source`,`u_srcRes`,`u_padRes`]),filter:o(e,lx,[`u_input`,`u_padRes`,`u_lowGain`,`u_highGain`,`u_cutoff`,`u_softness`]),finalise:o(e,ux,[`u_fft`,`u_source`,`u_srcRes`,`u_invN`,`u_amount`])})(d),m=I(d);q(f,l,u);let h=K(d,`fftHomomorphic:source`,l,u);G(d,h,e);let g=ct(l),_=ct(u),v=et(d,`fftHomomorphic:extract`,g,_,`rg32f`);if(v){y(d,v,g,_,p.extract,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.extract.uniforms.u_source,0),d.uniform2f(p.extract.uniforms.u_srcRes,l,u),d.uniform2f(p.extract.uniforms.u_padRes,g,_)},m);let e=at(d,v,g,_);if(e){let t=et(d,`fftHomomorphic:masked`,g,_,`rg32f`);if(t){y(d,t,g,_,p.filter,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,e.tex),d.uniform1i(p.filter.uniforms.u_input,0),d.uniform2f(p.filter.uniforms.u_padRes,g,_),d.uniform1f(p.filter.uniforms.u_lowGain,n),d.uniform1f(p.filter.uniforms.u_highGain,r),d.uniform1f(p.filter.uniforms.u_cutoff,i),d.uniform1f(p.filter.uniforms.u_softness,a)},m);let o=st(d,t,g,_,l,u);if(o){let e=1/(g*_);y(d,null,l,u,p.finalise,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,o.tex),d.uniform1i(p.finalise.uniforms.u_fft,0),d.activeTexture(d.TEXTURE1),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.finalise.uniforms.u_source,1),d.uniform2f(p.finalise.uniforms.u_srcRes,l,u),d.uniform1f(p.finalise.uniforms.u_invN,e),d.uniform1f(p.finalise.uniforms.u_amount,s)},m);let t=V(f,l,u);if(t){let e=Z(c),a=e?t:T(t,l,u,c);if(a)return J(`FFT Homomorphic`,`WebGL2`,`lowG=${n} highG=${r} cut=${i}${e?``:`+palettePass`}`),a}}}}}}}return h(`FFT Homomorphic`,!1,`needs WebGL2 + EXT_color_buffer_float`),H(e,!0)},optionTypes:dx,options:fx,defaults:fx,description:`Homomorphic filter: flatten uneven illumination while boosting local contrast. log(image) → FFT → high-freq emphasis → IFFT → exp`,noWASM:`Needs GPU 2D FFT.`}),hx=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_fft;
uniform vec2  u_padRes;
uniform vec2  u_outRes;
uniform float u_logScale;    // 0 = linear y-axis, 1 = log
uniform int   u_numSamples;  // FFT samples to average per radial bin
uniform vec3  u_lineColor;
uniform vec3  u_bgColor;
uniform vec3  u_gridColor;
uniform int   u_showGrid;
uniform float u_levels;

void main() {
  vec2 px = v_uv * u_outRes;
  float ox = floor(px.x);
  float oy = floor(px.y);  // up from the bottom of the graph

  // Output-x → frequency, up to Nyquist (half a cycle per pixel).
  float freq = 0.5 * ox / u_outRes.x;
  // Sample the FFT on the circle of that frequency by stepping
  // angle. Averaging a few angles keeps the profile smooth.
  float sum = 0.0;
  float weight = 0.0;
  for (int i = 0; i < 64; i++) {
    if (i >= u_numSamples) break;
    float theta = 6.28318530718 * float(i) / float(u_numSamples);
    float kx = freq * u_padRes.x * cos(theta);
    float ky = freq * u_padRes.y * sin(theta);
    // FFT indexing wraps: negative freq → add padRes.
    float fx = kx < 0.0 ? kx + u_padRes.x : kx;
    float fy = ky < 0.0 ? ky + u_padRes.y : ky;
    fx = mod(fx, u_padRes.x);
    fy = mod(fy, u_padRes.y);
    vec4 c = texelFetch(u_fft, ivec2(fx, fy), 0);
    sum += c.r * c.r + c.g * c.g;
    weight += 1.0;
  }
  // Per pixel of the picture, so that the graph is the same at every size.
  float pixels = u_padRes.x * u_padRes.y;
  float power = sum / max(weight, 1.0) / pixels / pixels;

  // Convert to [0, 1] y coordinate.
  float y01;
  if (u_logScale > 0.5) {
    y01 = clamp(1.0 + log(max(power, 1e-20)) / log(1e12), 0.0, 1.0);  // 12 decades
  } else {
    y01 = clamp(power * 1e3, 0.0, 1.0);
  }

  // Draw: line thickness 2 px; under-line shade; grid every 10% of height.
  float lineY = y01 * u_outRes.y;
  float distFromLine = abs(oy - lineY);
  float lineMask = 1.0 - smoothstep(0.0, 1.5, distFromLine);
  float underLine = oy < lineY ? 0.35 : 0.0;

  vec3 rgb = u_bgColor;
  // Grid
  if (u_showGrid == 1) {
    float gridY = mod(oy / u_outRes.y, 0.1);
    float gridX = mod(ox / u_outRes.x, 0.1);
    if (gridY < 0.005 || gridY > 0.095) rgb = mix(rgb, u_gridColor, 0.3);
    if (gridX < 0.005 || gridX > 0.095) rgb = mix(rgb, u_gridColor, 0.3);
  }
  rgb = mix(rgb, u_lineColor, underLine);
  rgb = mix(rgb, u_lineColor, lineMask);

  rgb = clamp(rgb, 0.0, 255.0) / 255.0;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, 1.0);
}
`,gx={logScale:{type:X,default:!0,desc:`Log y-axis over 12 decades, instead of a linear one that only shows the lowest frequencies`},samples:{type:P,range:[4,64],step:1,default:24,desc:`Number of angular samples averaged per radial bin`},showGrid:{type:X,default:!0,desc:`Show reference grid`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},_x={logScale:gx.logScale.default,samples:gx.samples.default,showGrid:gx.showGrid.default,palette:{...gx.palette.default,options:{levels:256}}},vx=null,yx=U({name:`FFT Radial Profile`,func:(e,t=_x)=>{let{logScale:n,samples:r,showGrid:i,palette:a}=t,s=e.width,c=e.height;if(R()&&tt()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:l,canvas:u}=t,d=(e=>vx||={plot:o(e,hx,[`u_fft`,`u_padRes`,`u_outRes`,`u_logScale`,`u_numSamples`,`u_lineColor`,`u_bgColor`,`u_gridColor`,`u_showGrid`,`u_levels`])})(l),f=I(l);q(u,s,c);let p=K(l,`fftRadialProfile:source`,s,c);G(l,p,e);let m=it(l,p,s,c);if(m){y(l,null,s,c,d.plot,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,m.tex),l.uniform1i(d.plot.uniforms.u_fft,0),l.uniform2f(d.plot.uniforms.u_padRes,m.paddedW,m.paddedH),l.uniform2f(d.plot.uniforms.u_outRes,s,c),l.uniform1f(d.plot.uniforms.u_logScale,+!!n),l.uniform1i(d.plot.uniforms.u_numSamples,r),l.uniform3f(d.plot.uniforms.u_lineColor,120,220,120),l.uniform3f(d.plot.uniforms.u_bgColor,20,24,28),l.uniform3f(d.plot.uniforms.u_gridColor,60,70,80),l.uniform1i(d.plot.uniforms.u_showGrid,+!!i);let e=Z(a),t=a.options,o=e?t?.levels??256:256;l.uniform1f(d.plot.uniforms.u_levels,o)},f);let e=V(u,s,c);if(e){let t=Z(a),i=t?e:T(e,s,c,a);if(i)return J(`FFT Radial Profile`,`WebGL2`,`samples=${r} log=${n}${t?``:`+palettePass`}`),i}}}}return h(`FFT Radial Profile`,!1,`needs WebGL2 + EXT_color_buffer_float`),H(e,!0)},optionTypes:gx,options:_x,defaults:_x,description:`Graph of angular-averaged power spectrum vs spatial frequency — natural images show ~1/f slope, patterned sources show sharp peaks`,noWASM:`Needs GPU 2D FFT.`}),bx=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_padRes;

void main() {
  vec2 px = v_uv * u_padRes;
  int x = int(floor(px.x));
  int y = int(floor(px.y));
  vec4 c = texelFetch(u_input, ivec2(x, y), 0);
  float mag = length(c.rg);
  // log(1 + |X|) so zero-mag bins stay finite; cepstrum pipeline inputs
  // the real part so G stays 0 (real-valued input to IFFT).
  fragColor = vec4(log(1.0 + mag), 0.0, 0.0, 1.0);
}
`,xx=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_cepstrum;
uniform vec2  u_padRes;
uniform vec2  u_outRes;
uniform float u_invN;
uniform float u_scale;
uniform int   u_shift;
uniform int   u_suppressDC;
uniform float u_levels;

vec3 magCmap(float t) {
  vec3 a = vec3(0.0, 0.0, 4.0);
  vec3 b = vec3(81.0, 18.0, 124.0);
  vec3 c = vec3(183.0, 55.0, 121.0);
  vec3 d = vec3(252.0, 137.0, 97.0);
  vec3 e = vec3(252.0, 253.0, 191.0);
  float tc = clamp(t, 0.0, 1.0) * 4.0;
  int idx = int(floor(tc));
  float frac = tc - float(idx);
  vec3 stops[5] = vec3[5](a, b, c, d, e);
  if (idx >= 4) return e;
  return stops[idx] + (stops[idx + 1] - stops[idx]) * frac;
}

void main() {
  vec2 px = v_uv * u_outRes;
  float ox = floor(px.x);
  float oy = u_outRes.y - 1.0 - floor(px.y);

  float u = ox / u_outRes.x;
  float v = oy / u_outRes.y;
  float fx = floor(u * u_padRes.x);
  float fy = floor(v * u_padRes.y);
  if (u_shift == 1) {
    fx = mod(fx + u_padRes.x * 0.5, u_padRes.x);
    fy = mod(fy + u_padRes.y * 0.5, u_padRes.y);
  }

  vec4 c = texelFetch(u_cepstrum, ivec2(fx, fy), 0);
  float cep = abs(c.r * u_invN);
  // Suppress the DC / low-quefrency region so repeating-pattern peaks
  // stand out instead of the usual bright-centre glare.
  if (u_suppressDC == 1) {
    // The origin is the bin (0, 0), and the far half are negative periods.
    float rad = length(min(vec2(fx, fy), u_padRes - vec2(fx, fy)));
    float attn = smoothstep(2.0, 10.0, rad);
    cep *= attn;
  }
  float t = log(1.0 + cep * u_scale) / log(1.0 + u_scale);
  vec3 rgb = magCmap(t) / 255.0;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, 1.0);
}
`,Sx={scale:{type:P,range:[1,1e4],step:10,default:3e3,desc:`Brightness scale`},centred:{type:X,default:!0,desc:`Centre DC of the cepstrum (the origin = repeating-period 0)`},suppressDC:{type:X,default:!0,desc:`Dim the DC region so pattern peaks dominate instead of the usual bright centre`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},Cx={scale:Sx.scale.default,centred:Sx.centred.default,suppressDC:Sx.suppressDC.default,palette:{...Sx.palette.default,options:{levels:256}}},wx=null,Tx=U({name:`FFT Cepstrum`,func:(e,t=Cx)=>{let{scale:n,centred:r,suppressDC:i,palette:a}=t,s=e.width,c=e.height;if(R()&&tt()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:l,canvas:u}=t,d=(e=>wx||={logMag:o(e,bx,[`u_input`,`u_padRes`]),plot:o(e,xx,[`u_cepstrum`,`u_padRes`,`u_outRes`,`u_invN`,`u_scale`,`u_shift`,`u_suppressDC`,`u_levels`])})(l),f=I(l);q(u,s,c);let p=K(l,`fftCepstrum:source`,s,c);G(l,p,e);let m=it(l,p,s,c);if(m){let e=ct(s),t=ct(c),o=et(l,`fftCepstrum:logMag`,e,t,`rg32f`);if(o){y(l,o,e,t,d.logMag,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,m.tex),l.uniform1i(d.logMag.uniforms.u_input,0),l.uniform2f(d.logMag.uniforms.u_padRes,e,t)},f);let p=st(l,o,e,t);if(p){let o=1/(e*t);y(l,null,s,c,d.plot,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.plot.uniforms.u_cepstrum,0),l.uniform2f(d.plot.uniforms.u_padRes,e,t),l.uniform2f(d.plot.uniforms.u_outRes,s,c),l.uniform1f(d.plot.uniforms.u_invN,o),l.uniform1f(d.plot.uniforms.u_scale,n),l.uniform1i(d.plot.uniforms.u_shift,+!!r),l.uniform1i(d.plot.uniforms.u_suppressDC,+!!i);let u=Z(a),f=a.options,m=u?f?.levels??256:256;l.uniform1f(d.plot.uniforms.u_levels,m)},f);let m=V(u,s,c);if(m){let e=Z(a),t=e?m:T(m,s,c,a);if(t)return J(`FFT Cepstrum`,`WebGL2`,`scale=${n} shift=${r}${e?``:`+palettePass`}`),t}}}}}}return h(`FFT Cepstrum`,!1,`needs WebGL2 + EXT_color_buffer_float`),H(e,!0)},optionTypes:Sx,options:Cx,defaults:Cx,description:`Cepstrum = inverse FFT of log |FFT|. Repeating patterns / echoes show up as discrete bright points at their spatial period`,noWASM:`Needs GPU 2D FFT.`}),Ex=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_fft;
uniform vec2  u_padRes;
uniform vec2  u_outRes;
uniform float u_scale;
uniform int   u_logRadius;
uniform float u_levels;

vec3 magCmap(float t) {
  vec3 a = vec3(0.0, 0.0, 4.0);
  vec3 b = vec3(87.0, 16.0, 110.0);
  vec3 c = vec3(188.0, 55.0, 84.0);
  vec3 d = vec3(249.0, 142.0, 9.0);
  vec3 e = vec3(252.0, 255.0, 164.0);
  float tc = clamp(t, 0.0, 1.0) * 4.0;
  int idx = int(floor(tc));
  float frac = tc - float(idx);
  vec3 stops[5] = vec3[5](a, b, c, d, e);
  if (idx >= 4) return e;
  return stops[idx] + (stops[idx + 1] - stops[idx]) * frac;
}

void main() {
  vec2 px = v_uv * u_outRes;
  float ox = floor(px.x);
  float oy = u_outRes.y - 1.0 - floor(px.y);

  // Centre the disc; make radius fill the shorter axis.
  float cx = u_outRes.x * 0.5;
  float cy = u_outRes.y * 0.5;
  float dx = ox - cx;
  float dy = oy - cy;
  float rPx = sqrt(dx * dx + dy * dy);
  float rMax = min(cx, cy);
  if (rPx > rMax + 0.5) {
    fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }
  float theta = atan(dy, dx);
  // Disc radius → frequency in cycles per pixel, 0.5 at the rim (optionally
  // log-scaled so the low frequencies at the centre spread out).
  float rNorm = min(rPx / rMax, 1.0);
  float freq;
  float fftRMax = min(u_padRes.x, u_padRes.y) * 0.5;
  if (u_logRadius == 1) {
    freq = 0.5 * (exp(rNorm * log(fftRMax + 1.0)) - 1.0) / fftRMax;
  } else {
    freq = 0.5 * rNorm;
  }

  float kx = freq * u_padRes.x * cos(theta);
  float ky = freq * u_padRes.y * sin(theta);
  float fx = kx < 0.0 ? kx + u_padRes.x : kx;
  float fy = ky < 0.0 ? ky + u_padRes.y : ky;
  fx = mod(fx, u_padRes.x);
  fy = mod(fy, u_padRes.y);

  vec4 c = texelFetch(u_fft, ivec2(fx, fy), 0);
  // Per pixel of the picture, so that the plot is the same at every size.
  float mag = length(c.rg) / (u_padRes.x * u_padRes.y);
  float range = u_scale * 1000.0;
  float t = log(1.0 + mag * range) / log(1.0 + range);
  vec3 rgb = magCmap(t) / 255.0 * clamp(rMax + 0.5 - rPx, 0.0, 1.0);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, 1.0);
}
`,e5={scale:{type:P,range:[1,1e4],step:10,default:1e3,desc:`Brightness scale`},logRadius:{type:X,default:!1,desc:`Log-scale radius — gives the low frequencies at the centre more room`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},t5={scale:e5.scale.default,logRadius:e5.logRadius.default,palette:{...e5.palette.default,options:{levels:256}}},n5=null,r5=U({name:`FFT Polar Heatmap`,func:(e,t=t5)=>{let{scale:n,logRadius:r,palette:i}=t,a=e.width,s=e.height;if(R()&&tt()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:c,canvas:l}=t,u=(e=>n5||={plot:o(e,Ex,[`u_fft`,`u_padRes`,`u_outRes`,`u_scale`,`u_logRadius`,`u_levels`])})(c),d=I(c);q(l,a,s);let f=K(c,`fftPolarHeatmap:source`,a,s);G(c,f,e);let p=it(c,f,a,s);if(p){y(c,null,a,s,u.plot,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(u.plot.uniforms.u_fft,0),c.uniform2f(u.plot.uniforms.u_padRes,p.paddedW,p.paddedH),c.uniform2f(u.plot.uniforms.u_outRes,a,s),c.uniform1f(u.plot.uniforms.u_scale,n),c.uniform1i(u.plot.uniforms.u_logRadius,+!!r);let e=Z(i),t=i.options,o=e?t?.levels??256:256;c.uniform1f(u.plot.uniforms.u_levels,o)},d);let e=V(l,a,s);if(e){let t=Z(i),o=t?e:T(e,a,s,i);if(o)return J(`FFT Polar Heatmap`,`WebGL2`,`scale=${n} log=${r}${t?``:`+palettePass`}`),o}}}}return h(`FFT Polar Heatmap`,!1,`needs WebGL2 + EXT_color_buffer_float`),H(e,!0)},optionTypes:e5,options:t5,defaults:t5,description:`FFT magnitude rendered on a polar disc — directional streaks in the source become radial spokes, periodic patterns become rings`,noWASM:`Needs GPU 2D FFT.`}),i5=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_padRes;
uniform int   u_kernel;       // 0 Gaussian, 1 motion
uniform float u_sigma;        // Gaussian radius
uniform float u_motionLen;    // Motion-blur length (px)
uniform float u_motionAngle;  // Motion-blur angle (radians)
uniform float u_noise;        // Wiener λ — damps inverse at weak freqs
uniform float u_gain;

vec2 cmul(vec2 a, vec2 b) { return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x); }

float gaussianH(float kx, float ky) {
  float s = u_sigma;
  // Continuous-Fourier of Gaussian: exp(-2π²·σ²·f²). We're in DFT bin
  // indices — f = k / padRes, so substitute.
  float fx = kx / u_padRes.x;
  float fy = ky / u_padRes.y;
  return exp(-2.0 * 9.8696044 * s * s * (fx * fx + fy * fy));
}

vec2 motionH(float kx, float ky) {
  // DFT of a length-L segment in direction (cosθ, sinθ) is sinc(π·L·f·d̂).
  float fx = kx / u_padRes.x;
  float fy = ky / u_padRes.y;
  float dot = fx * cos(u_motionAngle) + fy * sin(u_motionAngle);
  float arg = 3.14159265 * u_motionLen * dot;
  float sincVal = abs(arg) < 1e-5 ? 1.0 : sin(arg) / arg;
  // Motion kernel is real (even), so H is real too.
  return vec2(sincVal, 0.0);
}

void main() {
  vec2 px = v_uv * u_padRes;
  float x = floor(px.x);
  float y = floor(px.y);
  float kx = x > u_padRes.x * 0.5 ? x - u_padRes.x : x;
  float ky = y > u_padRes.y * 0.5 ? y - u_padRes.y : y;

  vec2 H;
  if (u_kernel == 0) {
    H = vec2(gaussianH(kx, ky), 0.0);
  } else {
    H = motionH(kx, ky);
  }

  float Hmag2 = H.x * H.x + H.y * H.y;
  // Wiener: conj(H) / (|H|² + λ) — preserve DC exactly to keep mean brightness.
  vec2 conjH = vec2(H.x, -H.y);
  vec2 W = conjH / max(Hmag2 + u_noise, 1e-6);

  vec4 c = texelFetch(u_input, ivec2(x, y), 0);
  vec2 y_out = cmul(W, c.rg) * u_gain;
  if (x < 0.5 && y < 0.5) y_out = c.rg;
  fragColor = vec4(y_out, 0.0, 1.0);
}
`,a5={kernel:{type:l,options:[{name:`Gaussian`,value:`GAUSSIAN`},{name:`Motion blur`,value:`MOTION`}],default:`GAUSSIAN`,desc:`Blur kernel to invert`},sigma:{type:P,range:[.5,20],step:.1,default:3,desc:`Gaussian σ (px) to undo`},motionLen:{type:P,range:[1,60],step:1,default:15,desc:`Motion-blur length (px)`},motionAngle:{type:P,range:[0,180],step:1,default:0,desc:`Motion-blur direction (degrees)`},noise:{type:P,range:[1e-4,.5],step:1e-4,default:.01,desc:`Wiener noise damping λ — higher avoids amplifying noise, lower gives sharper result`},gain:{type:P,range:[0,4],step:.05,default:1,desc:`Output gain`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},o5={kernel:a5.kernel.default,sigma:a5.sigma.default,motionLen:a5.motionLen.default,motionAngle:a5.motionAngle.default,noise:a5.noise.default,gain:a5.gain.default,palette:{...a5.palette.default,options:{levels:256}}},s5={GAUSSIAN:0,MOTION:1},c5=null,l5=U({name:`FFT Deconvolve`,func:(e,t=o5)=>{let{kernel:n,sigma:r,motionLen:i,motionAngle:a,noise:s,gain:c,palette:l}=t,u=e.width,d=e.height;if(R()&&tt()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:f,canvas:p}=t,m=(e=>c5||={wiener:o(e,i5,[`u_input`,`u_padRes`,`u_kernel`,`u_sigma`,`u_motionLen`,`u_motionAngle`,`u_noise`,`u_gain`])})(f),h=I(f);q(p,u,d);let g=K(f,`fftDeconvolve:source`,u,d);G(f,g,e);let _=it(f,g,u,d);if(_){let e=et(f,`fftDeconvolve:modified`,_.paddedW,_.paddedH,`rg32f`);if(e){y(f,e,_.paddedW,_.paddedH,m.wiener,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,_.tex),f.uniform1i(m.wiener.uniforms.u_input,0),f.uniform2f(m.wiener.uniforms.u_padRes,_.paddedW,_.paddedH),f.uniform1i(m.wiener.uniforms.u_kernel,s5[n]??0),f.uniform1f(m.wiener.uniforms.u_sigma,r),f.uniform1f(m.wiener.uniforms.u_motionLen,i),f.uniform1f(m.wiener.uniforms.u_motionAngle,a*Math.PI/180),f.uniform1f(m.wiener.uniforms.u_noise,s),f.uniform1f(m.wiener.uniforms.u_gain,c)},h);let t=st(f,e,_.paddedW,_.paddedH,u,d);if(t){rt(f,t,g,u,d,_.paddedW,_.paddedH,u,d);let e=V(p,u,d);if(e){let t=Z(l),r=t?e:T(e,u,d,l);if(r)return J(`FFT Deconvolve`,`WebGL2`,`${n} noise=${s}${t?``:`+palettePass`}`),r}}}}}}return h(`FFT Deconvolve`,!1,`needs WebGL2 + EXT_color_buffer_float`),H(e,!0)},optionTypes:a5,options:o5,defaults:o5,description:`Wiener deconvolution against a built-in Gaussian or motion-blur kernel — undoes blur up to the noise-damping limit`,noWASM:`Needs GPU 2D FFT.`}),u5=yt({name:`Deband`,description:`Smooth steps in gradients and add fine grain without blurring edges`,optionTypes:{radius:{type:P,range:[1,32],step:1,default:8,desc:`Distance to sample in pixels`},threshold:{type:P,range:[1,48],step:1,default:7,desc:`Largest channel difference to smooth`},grain:{type:P,range:[0,4],step:.1,default:.8,desc:`Fine, stationary noise in RGB levels`}},shader:`
vec3 shade(vec2 p){
 vec4 center=raw(p);
 vec3 sum=center.rgb*center.a;
 float total=center.a;
 for(int i=0;i<16;i++){
 float a=float(i)*2.399963;
 vec4 s=raw(p+round(vec2(cos(a),sin(a))*sqrt((float(i)+0.5)/16.0)*u_radius));
 vec3 delta=abs(s.rgb-center.rgb);
 float d=max(max(delta.x,delta.y),delta.z)*255.0;
 float w=s.a*(1.0-smoothstep(0.5*u_threshold,u_threshold,d));
 sum+=s.rgb*w;
 total+=w;
 }
 return sum/max(total,0.00001)+(hash(p)-hash(p+37.0))*u_grain/255.0;
}`}),{optionTypes:d5,defaults:f5}=u5,p5=U(u5),m5=`
vec3 srgbToLinear(vec3 c) {
  bvec3 low = lessThanEqual(c, vec3(0.04045));
  vec3 lo = c / 12.92;
  vec3 hi = pow((c + 0.055) / 1.055, vec3(2.4));
  return mix(hi, lo, low);
}
vec3 linearToSrgb(vec3 c) {
  c = max(c, vec3(0.0));
  bvec3 low = lessThanEqual(c, vec3(0.0031308));
  vec3 lo = c * 12.92;
  vec3 hi = 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055;
  return mix(hi, lo, low);
}
vec4 readPx(sampler2D source, vec2 pixel, vec2 resolution) {
  vec2 clampedPixel = clamp(pixel, vec2(0.0), resolution - vec2(1.0));
  return texture(source, vec2(clampedPixel.x + 0.5, resolution.y - 0.5 - clampedPixel.y) / resolution);
}
`,h5=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_sourceRes;
uniform vec2 u_workRes;
uniform int u_factor;
uniform bool u_linearize;
${m5}
void main() {
  vec2 workPixel = vec2(floor(v_uv.x * u_workRes.x), u_workRes.y - 1.0 - floor(v_uv.y * u_workRes.y));
  vec2 origin = workPixel * float(u_factor);
  vec3 weightedRgb = vec3(0.0);
  float alphaSum = 0.0;
  float sampleCount = 0.0;
  for (int y = 0; y < 4; y++) {
    if (y >= u_factor) continue;
    for (int x = 0; x < 4; x++) {
      if (x >= u_factor) continue;
      vec2 sourcePixel = origin + vec2(float(x), float(y));
      if (sourcePixel.x >= u_sourceRes.x || sourcePixel.y >= u_sourceRes.y) continue;
      vec4 sampleValue = readPx(u_source, sourcePixel, u_sourceRes);
      vec3 rgb = u_linearize ? srgbToLinear(sampleValue.rgb) : sampleValue.rgb;
      weightedRgb += rgb * sampleValue.a;
      alphaSum += sampleValue.a;
      sampleCount += 1.0;
    }
  }
  vec3 rgb = alphaSum > 1e-6 ? weightedRgb / alphaSum : vec3(0.0);
  fragColor = vec4(rgb, sampleCount > 0.0 ? alphaSum / sampleCount : 0.0);
}
`,g5=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_signal;
uniform sampler2D u_guide;
uniform vec2 u_res;
uniform vec2 u_direction;
uniform int u_radius;
uniform float u_sigmaSpatial;
uniform float u_sigmaRange;
${m5}
void main() {
  vec2 pixel = vec2(floor(v_uv.x * u_res.x), u_res.y - 1.0 - floor(v_uv.y * u_res.y));
  vec4 centerGuide = readPx(u_guide, pixel, u_res);
  vec4 centerSignal = readPx(u_signal, pixel, u_res);
  if (centerGuide.a <= 1e-6) {
    fragColor = vec4(0.0);
    return;
  }
  float spatialDenom = max(2.0 * u_sigmaSpatial * u_sigmaSpatial, 1e-6);
  float rangeDenom = max(2.0 * u_sigmaRange * u_sigmaRange, 1e-6);
  vec3 sum = vec3(0.0);
  float weightSum = 0.0;
  for (int offset = -24; offset <= 24; offset++) {
    if (offset < -u_radius || offset > u_radius) continue;
    vec2 neighborPixel = pixel + u_direction * float(offset);
    vec4 neighborGuide = readPx(u_guide, neighborPixel, u_res);
    vec3 neighborSignal = readPx(u_signal, neighborPixel, u_res).rgb;
    vec3 delta = (centerGuide.rgb - neighborGuide.rgb) * 255.0;
    float spatialWeight = exp(-float(offset * offset) / spatialDenom);
    float rangeWeight = exp(-dot(delta, delta) / rangeDenom);
    float weight = spatialWeight * rangeWeight * neighborGuide.a;
    sum += neighborSignal * weight;
    weightSum += weight;
  }
  vec3 rgb = weightSum > 1e-6 ? sum / weightSum : centerSignal.rgb;
  fragColor = vec4(rgb, centerGuide.a);
}
`,_5=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_blurred;
uniform sampler2D u_guide;
uniform vec2 u_sourceRes;
uniform vec2 u_workRes;
uniform int u_factor;
uniform float u_sigmaRange;
uniform bool u_linearize;
${m5}
void main() {
  vec2 pixel = vec2(floor(v_uv.x * u_sourceRes.x), u_sourceRes.y - 1.0 - floor(v_uv.y * u_sourceRes.y));
  vec4 source = readPx(u_source, pixel, u_sourceRes);
  if (source.a <= 0.5 / 255.0) {
    fragColor = vec4(0.0);
    return;
  }
  vec3 centerGuide = u_linearize ? srgbToLinear(source.rgb) : source.rgb;
  if (u_factor == 1) {
    vec3 rgb = readPx(u_blurred, pixel, u_workRes).rgb;
    if (u_linearize) rgb = linearToSrgb(rgb);
    fragColor = vec4(clamp(rgb, 0.0, 1.0), source.a);
    return;
  }
  vec2 workPosition = (pixel + vec2(0.5)) / float(u_factor) - vec2(0.5);
  vec2 base = floor(workPosition);
  float rangeDenom = max(2.0 * u_sigmaRange * u_sigmaRange, 1e-6);
  vec3 sum = vec3(0.0);
  float weightSum = 0.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 candidate = base + vec2(float(x), float(y));
      vec4 guide = readPx(u_guide, candidate, u_workRes);
      vec3 signal = readPx(u_blurred, candidate, u_workRes).rgb;
      vec2 spatialDelta = candidate - workPosition;
      vec3 rangeDelta = (centerGuide - guide.rgb) * 255.0;
      float spatialWeight = exp(-dot(spatialDelta, spatialDelta) / 2.0);
      float rangeWeight = exp(-dot(rangeDelta, rangeDelta) / rangeDenom);
      float weight = spatialWeight * rangeWeight * guide.a;
      sum += signal * weight;
      weightSum += weight;
    }
  }
  vec3 rgb = weightSum > 1e-6 ? sum / weightSum : centerGuide;
  if (u_linearize) rgb = linearToSrgb(rgb);
  fragColor = vec4(clamp(rgb, 0.0, 1.0), source.a);
}
`,v5=null,y5=(e,t,n,r,i,a,s)=>{let c=L();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>v5||={guide:o(e,h5,[`u_source`,`u_sourceRes`,`u_workRes`,`u_factor`,`u_linearize`]),bilateral:o(e,g5,[`u_signal`,`u_guide`,`u_res`,`u_direction`,`u_radius`,`u_sigmaSpatial`,`u_sigmaRange`]),reconstruct:o(e,_5,[`u_source`,`u_blurred`,`u_guide`,`u_sourceRes`,`u_workRes`,`u_factor`,`u_sigmaRange`,`u_linearize`])})(l),f=I(l),p=Math.max(1,Math.ceil(t/a)),m=Math.max(1,Math.ceil(n/a)),h=r/a,g=Math.max(1,Math.min(24,Math.ceil(2*h)));q(u,t,n);let _=K(l,`bilateralBlur:source`,t,n),v=D(l,`bilateralBlur:guide16f`,p,m),b=D(l,`bilateralBlur:horizontal16f`,p,m),x=D(l,`bilateralBlur:blurred16f`,p,m);if(!v||!b||!x)return null;G(l,_,e),y(l,v,p,m,d.guide,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,_.tex),l.uniform1i(d.guide.uniforms.u_source,0),l.uniform2f(d.guide.uniforms.u_sourceRes,t,n),l.uniform2f(d.guide.uniforms.u_workRes,p,m),l.uniform1i(d.guide.uniforms.u_factor,a),l.uniform1i(d.guide.uniforms.u_linearize,+!!s)},f);let S=(e,t,n,r)=>{y(l,e,p,m,d.bilateral,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,t),l.uniform1i(d.bilateral.uniforms.u_signal,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,v.tex),l.uniform1i(d.bilateral.uniforms.u_guide,1),l.uniform2f(d.bilateral.uniforms.u_res,p,m),l.uniform2f(d.bilateral.uniforms.u_direction,n,r),l.uniform1i(d.bilateral.uniforms.u_radius,g),l.uniform1f(d.bilateral.uniforms.u_sigmaSpatial,h),l.uniform1f(d.bilateral.uniforms.u_sigmaRange,i)},f)};return S(b,v.tex,1,0),S(x,b.tex,0,1),y(l,null,t,n,d.reconstruct,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,_.tex),l.uniform1i(d.reconstruct.uniforms.u_source,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,x.tex),l.uniform1i(d.reconstruct.uniforms.u_blurred,1),l.activeTexture(l.TEXTURE2),l.bindTexture(l.TEXTURE_2D,v.tex),l.uniform1i(d.reconstruct.uniforms.u_guide,2),l.uniform2f(d.reconstruct.uniforms.u_sourceRes,t,n),l.uniform2f(d.reconstruct.uniforms.u_workRes,p,m),l.uniform1i(d.reconstruct.uniforms.u_factor,a),l.uniform1f(d.reconstruct.uniforms.u_sigmaRange,i),l.uniform1i(d.reconstruct.uniforms.u_linearize,+!!s)},f),V(u,t,n)},b5={FULL:`FULL`,HALF:`HALF`,QUARTER:`QUARTER`},x5={sigmaSpatial:{type:P,range:[1,12],step:.5,default:5,desc:`Spatial Gaussian standard deviation in output pixels`},sigmaRange:{type:P,range:[1,100],step:1,default:30,desc:`Color-similarity standard deviation — higher values smooth across stronger color edges`},workingResolution:{type:l,options:[{name:`Half (balanced)`,value:b5.HALF},{name:`Full (high quality)`,value:b5.FULL},{name:`Quarter (fast)`,value:b5.QUARTER}],default:b5.HALF,desc:`Resolution used for filtering; reconstruction remains source-guided and very large images may receive a documented safety reduction`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},S5={sigmaSpatial:x5.sigmaSpatial.default,sigmaRange:x5.sigmaRange.default,workingResolution:x5.workingResolution.default,palette:{...x5.palette.default,options:{levels:256}}},C5=(e,t,n,r)=>{let i=typeof e==`number`?e:NaN;return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},w5=e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4,T5=e=>e<=.0031308?e*12.92:1.055*Math.max(0,e)**(1/2.4)-.055,E5=(e,t,n,r,i)=>{let a=Math.max(1,Math.ceil(t/r)),o=Math.max(1,Math.ceil(n/r)),s=new Float32Array(a*o*4);for(let c=0;c<o;c++)for(let o=0;o<a;o++){let l=0,u=0,d=0,f=0,p=0,m=Math.min(n,(c+1)*r),h=Math.min(t,(o+1)*r);for(let n=c*r;n<m;n++)for(let a=o*r;a<h;a++){let r=(n*t+a)*4,o=e[r+3]/255,s=e[r]/255,c=e[r+1]/255,m=e[r+2]/255;l+=(i?w5(s):s)*o,u+=(i?w5(c):c)*o,d+=(i?w5(m):m)*o,f+=o,p+=1}let g=(c*a+o)*4;f>1e-6&&(s[g]=l/f,s[g+1]=u/f,s[g+2]=d/f),s[g+3]=p>0?f/p:0}return{width:a,height:o,values:s}},e7=(e,t,n,r,i,a)=>{let o=new Float32Array(e.length),s=Math.max(2*r*r,1e-6),c=Math.max(2*i*i,1e-6);for(let r=0;r<t.height;r++)for(let i=0;i<t.width;i++){let l=(r*t.width+i)*4,u=t.values[l+3];if(u<=1e-6)continue;let d=0,f=0,p=0,m=0;for(let o=-n;o<=n;o++){let n=a?Math.max(0,Math.min(t.width-1,i+o)):i,u=((a?r:Math.max(0,Math.min(t.height-1,r+o)))*t.width+n)*4,h=(t.values[l]-t.values[u])*255,g=(t.values[l+1]-t.values[u+1])*255,_=(t.values[l+2]-t.values[u+2])*255,v=Math.exp(-(o*o)/s)*Math.exp(-(h*h+g*g+_*_)/c)*t.values[u+3];d+=e[u]*v,f+=e[u+1]*v,p+=e[u+2]*v,m+=v}m>1e-6?(o[l]=d/m,o[l+1]=f/m,o[l+2]=p/m):(o[l]=e[l],o[l+1]=e[l+1],o[l+2]=e[l+2]),o[l+3]=u}return o},t7=(e,t,n,r,i,a,o,s)=>{let c=new Uint8ClampedArray(new ArrayBuffer(e.length)),l=Math.max(2*o*o,1e-6);for(let o=0;o<n;o++)for(let n=0;n<t;n++){let u=(o*t+n)*4,d=e[u+3];if(c[u+3]=d,d===0)continue;let f=e[u]/255,p=e[u+1]/255,m=e[u+2]/255,h=s?w5(f):f,g=s?w5(p):p,_=s?w5(m):m;if(a===1){let e=(o*r.width+n)*4,t=i[e],a=i[e+1],l=i[e+2];s&&(t=T5(t),a=T5(a),l=T5(l)),c[u]=Math.round(Math.max(0,Math.min(1,t))*255),c[u+1]=Math.round(Math.max(0,Math.min(1,a))*255),c[u+2]=Math.round(Math.max(0,Math.min(1,l))*255);continue}let v=(n+.5)/a-.5,y=(o+.5)/a-.5,b=Math.floor(v),x=Math.floor(y),S=0,C=0,w=0,T=0;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=Math.max(0,Math.min(r.width-1,b+t)),a=(Math.max(0,Math.min(r.height-1,x+e))*r.width+n)*4,o=b+t-v,s=x+e-y,c=(h-r.values[a])*255,u=(g-r.values[a+1])*255,d=(_-r.values[a+2])*255,f=Math.exp(-(o*o+s*s)/2)*Math.exp(-(c*c+u*u+d*d)/l)*r.values[a+3];S+=i[a]*f,C+=i[a+1]*f,w+=i[a+2]*f,T+=f}S=T>1e-6?S/T:h,C=T>1e-6?C/T:g,w=T>1e-6?w/T:_,s&&(S=T5(S),C=T5(C),w=T5(w)),c[u]=Math.round(Math.max(0,Math.min(1,S))*255),c[u+1]=Math.round(Math.max(0,Math.min(1,C))*255),c[u+2]=Math.round(Math.max(0,Math.min(1,w))*255)}return c},n7=(e,t,n)=>{let r=e.getContext(`2d`,{willReadFrequently:!0});if(!r)return e;let i=r.getImageData(0,0,t,n),a=!1;for(let e=0;e<i.data.length;e+=4)i.data[e+3]===0&&(i.data[e]!==0||i.data[e+1]!==0||i.data[e+2]!==0)&&(i.data[e]=0,i.data[e+1]=0,i.data[e+2]=0,a=!0);return a&&r.putImageData(i,0,0),e},r7=25e5,i7=262144,a7=25e5,o7=(e,t,n)=>{let r=n;for(;r<4&&Math.ceil(e/r)*Math.ceil(t/r)>r7;)r*=2;return Math.ceil(e/r)*Math.ceil(t/r)<=r7?Math.min(4,r):null},s7=(e,t,n)=>{if(e*t>a7)return null;let r=n;for(;r<64&&Math.ceil(e/r)*Math.ceil(t/r)>i7;)r*=2;return Math.ceil(e/r)*Math.ceil(t/r)<=i7?r:null},c7=U({name:`Bilateral Blur`,func:(e,t=S5)=>{let n=C5(t.sigmaSpatial,S5.sigmaSpatial,1,12),r=C5(t.sigmaRange,S5.sigmaRange,1,100),i=t.workingResolution===b5.FULL||t.workingResolution===b5.HALF||t.workingResolution===b5.QUARTER?t.workingResolution:`useDownsample`in t&&t.useDownsample===!1?b5.FULL:`downsampleFactor`in t&&typeof t.downsampleFactor==`number`?t.downsampleFactor>=3?b5.QUARTER:t.downsampleFactor<=1?b5.FULL:b5.HALF:b5.HALF,a=i===b5.FULL?1:i===b5.QUARTER?4:2,o=t._linearize===!0,s=t.palette??S5.palette,c=e.width,l=e.height,u=o7(c,l,a);if(u==null)return h(`Bilateral Blur`,!1,`skipped: image too large for selected quality`),e;if(t._webglAcceleration!==!1&&R()){let t=null;try{t=y5(e,c,l,n,r,u,o)}catch{}if(t){let e=Z(s),d=e?t:T(t,c,l,s);if(d)return e||n7(d,c,l),J(`Bilateral Blur`,`WebGL2`,`σs=${n} σr=${r} ${i}${u===a?``:`→1/${u} safety`}${o?`+linear`:``}${e?``:`+palettePass`}`),d}}let d=s7(c,l,u);if(d==null)return h(`Bilateral Blur`,!1,`skipped: enable WebGL2 or reduce image size`),e;h(`Bilateral Blur`,!1,`guided separable JS${d===u?``:` (1/${d} safety)`}`);let f=e.getContext(`2d`,{willReadFrequently:!0});if(!f)return e;let p=f.getImageData(0,0,c,l).data,m=E5(p,c,l,d,o),g=n/d,_=Math.max(1,Math.min(24,Math.ceil(2*g))),v=t7(p,c,l,m,e7(e7(m.values,m,_,g,r,!0),m,_,g,r,!1),d,r,o),y=H(e,!1),b=y.getContext(`2d`);return b?(b.putImageData(new ImageData(v,c,l),0,0),Z(s)?y:n7(T(y,c,l,s)??y,c,l)):e},optionTypes:x5,options:S5,defaults:S5}),l7=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;   // Blurred image
uniform sampler2D u_source;  // Original image
uniform vec2  u_res;
uniform float u_radius;
uniform float u_threshold;
uniform float u_intensity;
uniform int   u_shape; // 0:circle 1:hexagon 2:triangle 3:pentagon 4:octagon 5:star
uniform float u_softness;
uniform float u_edgeFringe;
uniform float u_rotation;
uniform float u_catsEye;
uniform float u_edgeRing;
uniform float u_bubble;
uniform float u_localDetect;

${el}

const float PI = 3.14159265;

float getLuminance(vec3 color) {
    return 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;
}

// Smoothstep falloff so softness feathers more naturally than linear clamp.
// Shapes: 0=circle 1=hexagon 2=triangle 3=pentagon 4=octagon 5=star
float getInShape(float d, float r, float s, int sh, vec2 delta) {
    float t;
    if (sh == 0) { // CIRCLE
        t = clamp((d - r) / (s * r + 0.1), 0.0, 1.0);
    } else if (sh == 5) { // STAR — 6-pointed diffraction star
        // Fold angle into one spoke sector; radius alternates outer↔inner.
        float b = PI / 6.0;
        float fa = abs(mod(atan(delta.y, delta.x) + b, 2.0 * b) - b); // 0=point, b=valley
        float ri = mix(r, r * 0.42, (fa / b) * (fa / b));
        t = clamp((d - ri) / (s * r + 0.1), 0.0, 1.0);
    } else { // N-GON via folded-angle SDF: HEXAGON(1)=6, TRIANGLE(2)=3, PENTAGON(3)=5, OCTAGON(4)=8
        float n = sh == 1 ? 6.0 : (sh == 2 ? 3.0 : (sh == 3 ? 5.0 : 8.0));
        float sector = 6.28318530 / n;
        float fa = mod(atan(delta.y, delta.x) + PI / n, sector) - PI / n;
        float cs = cos(PI / n); // apothem / circumradius
        float poly_d = d * cos(fa) - r * cs;
        t = clamp(poly_d / (s * r * cs + 0.1), 0.0, 1.0);
    }
    return 1.0 - t * t * (3.0 - 2.0 * t);
}

void main() {
    vec4 baseColor = texture(u_input, v_uv);
    vec3 highlightAcc = vec3(0.0);

    // Sample the circle of confusion densely enough to avoid lattice gaps and
    // beating that the previous floor(radius/2) step produced at large radii.
    float stepSize = max(1.0, floor(u_radius / 4.0));
    vec2 pixelPos = v_uv * u_res;
    vec2 center = u_res * 0.5;

    float startI = floor((pixelPos.x - u_radius * 1.5) / stepSize);
    float endI = ceil((pixelPos.x + u_radius * 1.5) / stepSize);
    float startJ = floor((pixelPos.y - u_radius * 1.5) / stepSize);
    float endJ = ceil((pixelPos.y + u_radius * 1.5) / stepSize);

    float rotRad = u_rotation * PI / 180.0;
    mat2 rotMat = mat2(cos(rotRad), sin(rotRad), -sin(rotRad), cos(rotRad));

    for (float i = startI; i <= endI; i++) {
        for (float j = startJ; j <= endJ; j++) {
            vec2 gridPos = vec2(i * stepSize, j * stepSize);
            if (gridPos.x < 0.0 || gridPos.x >= u_res.x || gridPos.y < 0.0 || gridPos.y >= u_res.y) continue;

            vec2 gridUV = (gridPos + vec2(0.5)) / u_res;
            vec4 sourceColor = texture(u_source, gridUV);
            float lum = getLuminance(sourceColor.rgb) * 255.0;

            // Local-contrast detection: blend between global threshold and local excess
            // over the blurred neighbourhood. At localDetect=1 only real light sources
            // (specular highlights, lamps) produce bokeh — a large uniform bright area won't.
            float blurLumG = getLuminance(texture(u_input, gridUV).rgb) * 255.0;
            float baseline = blurLumG * u_localDetect;
            float adjThreshold = u_threshold * (1.0 - u_localDetect * 0.85);
            float bokehStrength = max(0.0, (lum - baseline - adjThreshold) / max(1.0, 255.0 - baseline - adjThreshold));

            if (bokehStrength > 0.0) {
                vec2 delta = pixelPos - gridPos;

                // Rotation
                delta = rotMat * delta;

                float dist = length(delta);
                float inShapeVal = getInShape(dist, u_radius, u_softness, u_shape, delta);

                // Cat's eye: two-disc intersection produces crescent shapes near frame edges.
                // The second disc is offset toward the frame center, so shapes near corners
                // are clipped into almond/crescent forms — matching real mechanical vignetting.
                if (u_catsEye > 0.0) {
                    vec2 toCenter = center - gridPos;
                    float distToCenter = length(toCenter);
                    float normDist = clamp(distToCenter / (length(center) + 0.001), 0.0, 1.0);
                    vec2 radialDir = toCenter / max(distToCenter, 0.001);
                    // Rotate the radial direction to match the shape's rotated frame.
                    vec2 radialRot = rotMat * radialDir;
                    vec2 catsOffset = radialRot * u_catsEye * normDist * u_radius * 0.6;
                    vec2 delta2 = delta - catsOffset;
                    float inShape2 = getInShape(length(delta2), u_radius, u_softness, u_shape, delta2);
                    inShapeVal = min(inShapeVal, inShape2);
                }

                if (inShapeVal > 0.0) {
                    // Bubble: hollow out the disc interior so only the rim glows.
                    if (u_bubble > 0.0) {
                        float innerFade = smoothstep(0.0, u_radius * 0.75, dist);
                        inShapeVal *= mix(1.0, innerFade, u_bubble);
                    }

                    float ringFade = inShapeVal;
                    if (u_edgeRing > 0.0 && dist > u_radius * 0.7) {
                        float ringT = clamp((dist - u_radius * 0.7) / (u_radius * 0.3), 0.0, 1.0);
                        ringFade = 1.0 + u_edgeRing * ringT * 2.0;
                    }

                    float bokehIntensity = bokehStrength * u_intensity;
                    // Energy gather is in linear light; the 20.0 scale offsets
                    // the 4x denser sampling so brightness is unchanged.
                    float addBase = bokehIntensity * ringFade * 20.0;
                    vec3 srcLin = oc_srgbToLinear(sourceColor.rgb);

                    vec3 colorAdd;
                    if (u_edgeFringe != 0.0) {
                        // Shape-size fringe: R disc slightly smaller, B disc slightly larger.
                        float scaleFringe = u_edgeFringe * 0.05;
                        float rDist = dist / (1.0 + scaleFringe);
                        float bDist = dist / (1.0 - scaleFringe);
                        float rFringe = getInShape(rDist, u_radius, u_softness, u_shape, delta / (1.0 + scaleFringe));
                        float bFringe = getInShape(bDist, u_radius, u_softness, u_shape, delta / (1.0 - scaleFringe));
                        // Lateral UV shift: R and B source samples displaced radially from centre,
                        // producing visible color fringing on high-contrast edges.
                        vec2 fringeShift = (gridUV - vec2(0.5)) * u_edgeFringe * 0.012;
                        vec3 rSample = oc_srgbToLinear(texture(u_source, clamp(gridUV + fringeShift, vec2(0.0), vec2(1.0))).rgb);
                        vec3 bSample = oc_srgbToLinear(texture(u_source, clamp(gridUV - fringeShift, vec2(0.0), vec2(1.0))).rgb);
                        colorAdd = vec3(rFringe * rSample.r, inShapeVal * srcLin.g, bFringe * bSample.b) * addBase / 255.0;
                    } else {
                        colorAdd = vec3(inShapeVal) * addBase * srcLin / 255.0;
                    }

                    highlightAcc += colorAdd;
                }
            }
        }
    }

    // Composite the accumulated highlight energy onto the defocused base in
    // linear light, then re-encode to sRGB. Alpha comes from the source, not
    // the blurred base, to match the other filters' passthrough contract.
    vec3 outLin = oc_srgbToLinear(baseColor.rgb) + highlightAcc;
    float srcAlpha = texture(u_source, v_uv).a;
    fragColor = vec4(clamp(oc_linearToSrgb(outLin), 0.0, 1.0), srcAlpha);
}
`,u7=null,d7=(e,t,n,r,i,a,s,c,l,u,d,f,p,m)=>{let h=L();if(!h)return null;let{gl:g,canvas:_}=h,v=(e=>u7||={bokehProg:o(e,l7,[`u_input`,`u_source`,`u_res`,`u_radius`,`u_threshold`,`u_intensity`,`u_shape`,`u_softness`,`u_edgeFringe`,`u_rotation`,`u_catsEye`,`u_edgeRing`,`u_bubble`,`u_localDetect`])})(g),b=I(g),x=r/2;q(_,t,n);let S=K(g,`bokeh:source`,t,n);G(g,S,e);let C=K(g,`bokeh:temp1`,t,n),w=K(g,`bokeh:temp2`,t,n);return ee(g,b,S,C,w,t,n,x),y(g,null,t,n,v.bokehProg,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,w.tex),g.uniform1i(v.bokehProg.uniforms.u_input,0),g.activeTexture(g.TEXTURE1),g.bindTexture(g.TEXTURE_2D,S.tex),g.uniform1i(v.bokehProg.uniforms.u_source,1),g.uniform2f(v.bokehProg.uniforms.u_res,t,n),g.uniform1f(v.bokehProg.uniforms.u_radius,r),g.uniform1f(v.bokehProg.uniforms.u_threshold,i),g.uniform1f(v.bokehProg.uniforms.u_intensity,a),g.uniform1i(v.bokehProg.uniforms.u_shape,s),g.uniform1f(v.bokehProg.uniforms.u_softness,l),g.uniform1f(v.bokehProg.uniforms.u_edgeFringe,u),g.uniform1f(v.bokehProg.uniforms.u_rotation,d),g.uniform1f(v.bokehProg.uniforms.u_catsEye,f),g.uniform1f(v.bokehProg.uniforms.u_edgeRing,p),g.uniform1f(v.bokehProg.uniforms.u_bubble,m),g.uniform1f(v.bokehProg.uniforms.u_localDetect,c)},b),V(_,t,n)},f7={CIRCLE:0,HEXAGON:1,TRIANGLE:2,PENTAGON:3,OCTAGON:4,STAR:5},p7={radius:{type:P,range:[2,30],step:1,default:10,desc:`Size of blur kernel and bokeh highlight shapes`},threshold:{type:P,range:[100,255],step:1,default:185,desc:`Luminance cutoff — brighter pixels become bokeh highlights`},intensity:{type:P,range:[0,2],step:.1,default:1,desc:`Brightness multiplier for the bokeh highlight shapes`},shape:{type:l,options:[{name:`Circle`,value:`CIRCLE`},{name:`Triangle (3-blade)`,value:`TRIANGLE`},{name:`Pentagon (5-blade)`,value:`PENTAGON`},{name:`Hexagon (6-blade)`,value:`HEXAGON`},{name:`Octagon (8-blade)`,value:`OCTAGON`},{name:`Star (diffraction)`,value:`STAR`}],default:`CIRCLE`,desc:`Shape of the bokeh highlight`},localDetect:{type:P,range:[0,1],step:.05,default:.7,desc:`0 = global threshold; 1 = only pixels brighter than their blurred neighbourhood (real light sources)`},softness:{type:P,range:[0,1],step:.05,default:.15,desc:`Feathering of the bokeh disc edges (smoothstep falloff)`},bubble:{type:P,range:[0,1],step:.05,default:.25,desc:`Hollow out the disc interior — 0 = solid, 1 = ring only (soap bubble)`},edgeRing:{type:P,range:[0,2],step:.1,default:.4,desc:`Boost brightness at the outer rim (combine with Bubble for a soap-bubble look)`},edgeFringe:{type:P,range:[0,1],step:.05,default:.3,desc:`Chromatic aberration: R/B discs shift in size and source position`},rotation:{type:P,range:[0,180],step:1,default:15,desc:`Rotation of the bokeh shape`},catsEye:{type:P,range:[0,1],step:.05,default:.85,desc:`Mechanical vignetting: shapes near frame edges become crescent-shaped`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},m7={radius:p7.radius.default,threshold:p7.threshold.default,intensity:p7.intensity.default,shape:p7.shape.default,localDetect:p7.localDetect.default,softness:p7.softness.default,bubble:p7.bubble.default,edgeRing:p7.edgeRing.default,edgeFringe:p7.edgeFringe.default,rotation:p7.rotation.default,catsEye:p7.catsEye.default,palette:{...p7.palette.default,options:{levels:256}}},h7=U({name:`Bokeh`,func:(e,t=m7)=>{let{radius:n,threshold:r,intensity:i,shape:a,localDetect:o,softness:s,bubble:c,edgeRing:l,edgeFringe:u,rotation:d,catsEye:f,palette:p}=t,m=e.width,h=e.height,g=d7(e,m,h,n,r,i,f7[a]??0,o,s,u,d,f,l,c);if(!g)return e;let _=Z(p),v=_?g:T(g,m,h,p);return J(`Bokeh`,`WebGL2`,`radius=${n} shape=${a}${_?``:`+palettePass`}`),v??e},optionTypes:p7,options:m7,defaults:m7,requiresGL:!0}),g7={CONWAY:`CONWAY`,HIGHLIFE:`HIGHLIFE`,SEEDS:`SEEDS`},_7=new Map,v7=dr(),y7={rule:{type:l,options:[{name:`Conway (B3/S23)`,value:g7.CONWAY},{name:`Highlife (B36/S23)`,value:g7.HIGHLIFE},{name:`Seeds (B2/S)`,value:g7.SEEDS}],default:g7.CONWAY,desc:`Cellular automaton ruleset`},cellSize:{type:P,range:[1,32],step:1,default:4,desc:`Width of a cell in pixels`},steps:{type:P,range:[1,50],step:1,default:5,desc:`Simulation steps per frame`},threshold:{type:P,range:[0,255],step:1,default:128,desc:`Luminance cutoff for initial alive/dead state`},freshInjectionEvery:{type:P,range:[0,120],step:1,default:0,desc:`Inject fresh live cells from the source image every N frames; 0 disables periodic injection`},animSpeed:{type:P,rate:!0,range:[1,30],step:1,default:8,desc:`How often to redraw an animated still`},animate:{type:vr,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||8)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},b7={rule:y7.rule.default,cellSize:y7.cellSize.default,steps:y7.steps.default,threshold:y7.threshold.default,freshInjectionEvery:y7.freshInjectionEvery.default,animSpeed:y7.animSpeed.default,palette:{...y7.palette.default,options:{levels:2}}},x7=(e,t,n,r,i,a=1)=>{let o=Math.ceil(t/a),s=Math.ceil(n/a),c=a>>1;for(let l=0;l<s;l+=1)for(let s=0;s<o;s+=1){let u=z(Math.min(t-1,s*a+c),Math.min(n-1,l*a+c),t);.2126*e[u]+.7152*e[u+1]+.0722*e[u+2]>r&&(i[l*o+s]=1)}},S7=e=>{let t=new Uint8Array(32),[n,r]=e===g7.HIGHLIFE?[[3,6],[2,3]]:e===g7.SEEDS?[[2],[]]:[[3],[2,3]];for(let e of n)t[e]=1;for(let e of r)t[16|e]=1;return t},C7=(e,t,n,r,i)=>{let a=new Uint8Array(n);for(let o=0;o<r;o+=1){let s=o*n,c=(o+r-1)%r*n,l=(o+1)%r*n;for(let t=0;t<n;t+=1)a[t]=e[c+t]+e[s+t]+e[l+t];let u=a[n-1],d=a[0];for(let r=0;r<n;r+=1){let o=a[r+1===n?0:r+1],c=e[s+r];t[s+r]=i[c<<4|u+d+o-c],u=d,d=o}}},w7=U({name:`Cellular Automata`,func:(e,t=b7)=>{let{rule:n,steps:r,threshold:i,freshInjectionEvery:a,palette:o}=t,s=t._frameIndex||0,c=H(e,!1),l=e.getContext(`2d`),u=c.getContext(`2d`);if(!l||!u)return e;let d=e.width,f=e.height,p=l.getImageData(0,0,d,f).data,m=Math.max(1,Math.round(t.cellSize??b7.cellSize)),h=Math.ceil(d/m),g=Math.ceil(f/m),_=ur(t),v=_7.get(_);v7(t,d,f,()=>p)||!v||v.rule!==n||v.cellSize!==m||v.threshold!==i||v.freshInjectionEvery!==a?(v={grid:new Uint8Array(h*g),scratch:new Uint8Array(h*g),rule:n,cellSize:m,threshold:i,freshInjectionEvery:a},_7.set(_,v),x7(p,d,f,i,v.grid,m)):a>0&&s>0&&s%a===0&&x7(p,d,f,i,v.grid,m);let y=S7(n);for(let e=0;e<r;e+=1)C7(v.grid,v.scratch,h,g,y),[v.grid,v.scratch]=[v.scratch,v.grid];let{grid:b}=v,x=new Uint8ClampedArray(p.length);for(let e=0;e<p.length;e+=4){let t=(e>>2)%d;b[(((e>>2)/d|0)/m|0)*h+(t/m|0)]&&(x[e]=p[e],x[e+1]=p[e+1],x[e+2]=p[e+2]),x[e+3]=p[e+3]}return te(x,x,d,f,o,t._wasmAcceleration!==!1),u.putImageData(new ImageData(x,d,f),0,0),c},optionTypes:y7,options:b7,defaults:b7,temporal:!0}),T7=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
uniform vec2  u_dir;     // (1/W, 0) or (0, 1/H)
uniform int   u_radius;

void main() {
  vec4 acc = vec4(0.0);
  float cnt = 0.0;
  for (int k = -20; k <= 20; k++) {
    if (k < -u_radius || k > u_radius) continue;
    vec2 uv = clamp(v_uv + u_dir * float(k),
                    vec2(0.5) / u_res, vec2(1.0) - vec2(0.5) / u_res);
    acc += texture(u_input, uv);
    cnt += 1.0;
  }
  fragColor = acc / max(1.0, cnt);
}
`,E7=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_map;   // blurred (or original) source
uniform vec2  u_res;
uniform float u_strength;
uniform int   u_channelX;
uniform int   u_channelY;
uniform int   u_mapOrientation;  // 0 = source-flip (upload FLIP_Y), 1 = FBO (no flip)

float pickChannel(vec4 c, int ch) {
  return ch == 0 ? c.r : ch == 1 ? c.g : c.b;
}

vec4 sampleSourceBilinear(vec2 p) {
  vec2 p0 = floor(p);
  vec2 f = p - p0;
  vec2 p1 = p0 + 1.0;
  vec2 c0 = clamp(p0, vec2(0.0), u_res - 1.0);
  vec2 c1 = clamp(p1, vec2(0.0), u_res - 1.0);
  vec2 uv00 = vec2((c0.x + 0.5) / u_res.x, 1.0 - (c0.y + 0.5) / u_res.y);
  vec2 uv10 = vec2((c1.x + 0.5) / u_res.x, 1.0 - (c0.y + 0.5) / u_res.y);
  vec2 uv01 = vec2((c0.x + 0.5) / u_res.x, 1.0 - (c1.y + 0.5) / u_res.y);
  vec2 uv11 = vec2((c1.x + 0.5) / u_res.x, 1.0 - (c1.y + 0.5) / u_res.y);
  vec4 a00 = texture(u_source, uv00);
  vec4 a10 = texture(u_source, uv10);
  vec4 a01 = texture(u_source, uv01);
  vec4 a11 = texture(u_source, uv11);
  return (a00 * (1.0 - f.x) + a10 * f.x) * (1.0 - f.y)
       + (a01 * (1.0 - f.x) + a11 * f.x) * f.y;
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  vec2 mapUV = u_mapOrientation == 1
    ? vec2((jsX + 0.5) / u_res.x, (jsY + 0.5) / u_res.y)          // FBO — no flip
    : vec2((jsX + 0.5) / u_res.x, 1.0 - (jsY + 0.5) / u_res.y);   // source — FLIP_Y
  vec4 m = texture(u_map, mapUV);
  float dx = (pickChannel(m, u_channelX) - 0.5) * u_strength * 2.0;
  float dy = (pickChannel(m, u_channelY) - 0.5) * u_strength * 2.0;

  fragColor = sampleSourceBilinear(vec2(jsX + dx, jsY + dy));
}
`,e9=null,t9=(e,t,n,r,i,a,s)=>{let c=L();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>e9||={blur:o(e,T7,[`u_input`,`u_res`,`u_dir`,`u_radius`]),disp:o(e,E7,[`u_source`,`u_map`,`u_res`,`u_strength`,`u_channelX`,`u_channelY`,`u_mapOrientation`])})(l),f=I(l);q(u,t,n);let p=K(l,`displacementMapXY:source`,t,n);G(l,p,e);let m=Math.min(20,Math.max(0,Math.floor(i))),h,g;if(m>0){let e=K(l,`displacementMapXY:tempH`,t,n),r=K(l,`displacementMapXY:tempV`,t,n);y(l,e,t,n,d.blur,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.blur.uniforms.u_input,0),l.uniform2f(d.blur.uniforms.u_res,t,n),l.uniform2f(d.blur.uniforms.u_dir,1/t,0),l.uniform1i(d.blur.uniforms.u_radius,m)},f),y(l,r,t,n,d.blur,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,e.tex),l.uniform1i(d.blur.uniforms.u_input,0),l.uniform2f(d.blur.uniforms.u_res,t,n),l.uniform2f(d.blur.uniforms.u_dir,0,1/n),l.uniform1i(d.blur.uniforms.u_radius,m)},f),h=r.tex,g=1}else h=p.tex,g=0;return y(l,null,t,n,d.disp,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.disp.uniforms.u_source,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,h),l.uniform1i(d.disp.uniforms.u_map,1),l.uniform2f(d.disp.uniforms.u_res,t,n),l.uniform1f(d.disp.uniforms.u_strength,r),l.uniform1i(d.disp.uniforms.u_channelX,a),l.uniform1i(d.disp.uniforms.u_channelY,s),l.uniform1i(d.disp.uniforms.u_mapOrientation,g)},f),V(u,t,n)},n9={strength:{type:P,range:[0,200],step:1,default:30,desc:`Maximum pixel displacement`},blurRadius:{type:P,range:[0,20],step:1,default:5,desc:`Pre-blur the displacement map for smoother warps`},channelX:{type:l,options:[{name:`Red`,value:0},{name:`Green`,value:1},{name:`Blue`,value:2}],default:0,desc:`Color channel driving horizontal displacement`},channelY:{type:l,options:[{name:`Red`,value:0},{name:`Green`,value:1},{name:`Blue`,value:2}],default:1,desc:`Color channel driving vertical displacement`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},r9={strength:n9.strength.default,blurRadius:n9.blurRadius.default,channelX:n9.channelX.default,channelY:n9.channelY.default,palette:{...n9.palette.default,options:{levels:256}}},i9=U({name:`Displacement Map XY`,func:(e,t=r9)=>{let{strength:n,blurRadius:r,channelX:i,channelY:a,palette:o}=t,s=e.width,c=e.height,l=t9(e,s,c,n,r,i,a);if(!l)return e;let u=Z(o),d=u?l:T(l,s,c,o);return J(`Displacement Map XY`,`WebGL2`,`strength=${n} blur=${r}${u?``:`+palettePass`}`),d??e},optionTypes:n9,options:r9,defaults:r9,requiresGL:!0}),a9=2,o9={lineSpacing:{type:P,range:[2,12],step:1,default:4,desc:`Distance between engraved lines`},angle:{type:P,range:[0,180],step:5,default:45,desc:`Base burin line angle in degrees`},inkColor:{type:B,default:[10,10,20],desc:`Engraved line color`},paperColor:{type:B,default:[250,245,235],desc:`Background paper color`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},s9={lineSpacing:o9.lineSpacing.default,angle:o9.angle.default,inkColor:o9.inkColor.default,paperColor:o9.paperColor.default,palette:{...o9.palette.default,options:{levels:256}}},c9=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_lineSpacing;
uniform float u_baseAngle;    // radians
uniform vec3  u_inkColor;     // 0..1
uniform vec3  u_paperColor;
uniform float u_levels;

${tc}

float ruledCoverage(float proj, float spacing, float coverage) {
  float m = mod(proj, spacing);
  float dist = min(m, spacing - m);
  float hw = 0.5 * clamp(coverage, 0.0, 0.95) * spacing;
  return pm_lineCoverage(dist, hw, 0.75);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 src = texture(u_source, suv);
  float darkness = 1.0 - pm_luma(src.rgb);

  // Copperplate tone ladder.
  float primaryFill = clamp(darkness / 0.55, 0.0, 1.0);
  float secondaryFill = clamp((darkness - 0.4) / 0.4, 0.0, 1.0);
  float lozengeFill = clamp((darkness - 0.72) / 0.28, 0.0, 1.0);

  // The ruled lines, bent around the form.
  vec2 pos = vec2(x, y);
  vec2 dir = vec2(cos(u_baseAngle), sin(u_baseAngle));
  float bend = pm_formLuma(u_source, u_res, pos, u_lineSpacing) * u_lineSpacing * ${a9.toFixed(1)};
  float primary = dot(pos, vec2(-dir.y, dir.x)) + bend;
  float secondary = dot(pos, dir) + bend;
  float c1 = ruledCoverage(primary, u_lineSpacing, 0.5 * primaryFill);
  float c2 = ruledCoverage(secondary, u_lineSpacing, 0.5 * secondaryFill);

  // Lozenge / dot texture on a lattice aligned to the line grid.
  float cellX = mod(primary, u_lineSpacing) - u_lineSpacing * 0.5;
  float cellY = mod(secondary, u_lineSpacing) - u_lineSpacing * 0.5;
  float dotDist = length(vec2(cellX, cellY));
  float dotR = lozengeFill * u_lineSpacing * 0.32;
  float c3 = pm_lineCoverage(dotDist, dotR, 0.75);

  float ink = 1.0 - (1.0 - c1) * (1.0 - c2) * (1.0 - c3);
  vec3 rgb = mix(u_paperColor, u_inkColor, ink);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), src.a);
}
`,l9=null,u9=U({name:`Engraving`,func:(e,t=s9)=>{let n=W(t.lineSpacing,s9.lineSpacing,2,12),r=W(t.angle,s9.angle,0,180),i=ft(t.inkColor,s9.inkColor),a=ft(t.paperColor,s9.paperColor),s=t.palette??s9.palette,c=e.width,l=e.height,u=r*Math.PI/180;if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:r,canvas:d}=t,f=(e=>l9||={eng:o(e,c9,[`u_source`,`u_res`,`u_lineSpacing`,`u_baseAngle`,`u_inkColor`,`u_paperColor`,`u_levels`])})(r),p=I(r);q(d,c,l);let m=K(r,`engraving:source`,c,l);G(r,m,e),y(r,null,c,l,f.eng,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,m.tex),r.uniform1i(f.eng.uniforms.u_source,0),r.uniform2f(f.eng.uniforms.u_res,c,l),r.uniform1f(f.eng.uniforms.u_lineSpacing,n),r.uniform1f(f.eng.uniforms.u_baseAngle,u),r.uniform3f(f.eng.uniforms.u_inkColor,i[0]/255,i[1]/255,i[2]/255),r.uniform3f(f.eng.uniforms.u_paperColor,a[0]/255,a[1]/255,a[2]/255);let e=Z(s),t=s.options;r.uniform1f(f.eng.uniforms.u_levels,e?t?.levels??256:256)},p);let h=V(d,c,l);if(h){let e=Z(s),t=e?h:T(h,c,l,s);if(t)return J(`Engraving`,`WebGL2`,`spacing=${n}${e?``:`+palettePass`}`),t}}}h(`Engraving`,!1,`fallback JS`);let d=H(e,!1),f=e.getContext(`2d`),p=d.getContext(`2d`);if(!f||!p)return e;let m=f.getImageData(0,0,c,l).data,g=new Uint8ClampedArray(m.length),_=Z(s),v=Math.cos(u),b=Math.sin(u),x=(e,t)=>{let n=Math.max(0,Math.min(c-1,e)),r=Math.max(0,Math.min(l-1,t)),i=z(n,r,c);return ys(m[i],m[i+1],m[i+2])},S=e=>(e%n+n)%n,C=(e,t)=>{let r=S(e);return Cs(Math.min(r,n-r),.5*Math.max(0,Math.min(.95,t))*n,.75)};for(let e=0;e<l;e++)for(let t=0;t<c;t++){let r=z(t,e,c),{primaryFill:o,secondaryFill:s,lozengeFill:l}=Es(1-ys(m[r],m[r+1],m[r+2])),u=Ts(x,t,e,n)*n*a9,d=e*v-t*b+u,f=t*v+e*b+u,p=C(d,.5*o),h=C(f,.5*s),_=S(d)-n/2,y=S(f)-n/2,w=l*n*.32,T=Cs(Math.hypot(_,y),w,.75),E=1-(1-p)*(1-h)*(1-T),D=a[0]+(i[0]-a[0])*E,ee=a[1]+(i[1]-a[1])*E,O=a[2]+(i[2]-a[2])*E;gn(g,r,D,ee,O,m[r+3])}return p.putImageData(new ImageData(g,c,l),0,0),_?d:T(d,c,l,s)??d},optionTypes:o9,options:s9,defaults:s9,description:`Copperplate line engraving — swelling burin lines with a crossing set and dot-and-lozenge shadow texture that follow the subject's form`}),d9=(e,t,n=0)=>{let r=e^Math.imul(t+1,0x9e3779b1)^Math.imul(n+1,0x85ebca6b)|0;return r^=r>>>16,r=Math.imul(r,0x7feb352d),r^=r>>>15,r=Math.imul(r,0x846ca68b),((r^=r>>>16)>>>0)/4294967296},f9=[8,6,4,4,4,4,4,4,5,5,5,5,6,6,6,6,6,6,7,7,7,7,7,7,7,7,7,7,7,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8],p9=[10,3,2,2,3,4,4,5,6,6,7,7,7,8,8,9,10,10,10,11,11,11,11,11,11,11,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12],m9=[5,5,6,7,8,8,8,8,8,8,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,6,9],h9=[10,12,12,12,12,12,12,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13],g9=[11,11,11,12,12,12,12,12,12,12,12,12,12],_9=(e,t)=>{let n=Math.max(0,Math.floor(e)),r=0;for(;n>=64;){let e=Math.min(40,Math.floor(n/64));r+=e>=28?g9[e-28]:(t?h9:m9)[e-1],n-=e*64}return r+(t?p9:f9)[n]},v9=e=>{if(e.length===0)return{runs:[],startsBlack:!1,estimatedBits:12};let t=[],n=!1,r=0;for(let i=0;i<e.length;i++){let a=e[i]!==0;a===n?r++:(t.push(r),n=a,r=1)}t.push(r);let i=!1,a=12;for(let e of t)a+=_9(e,i),i=!i;return{runs:t,startsBlack:!1,estimatedBits:a}},y9=(e,t)=>{let n=Number.isFinite(t)?Math.max(0,Math.floor(t)):0,r=new Uint8Array(n),i=0,a=e.startsBlack;for(let t of e.runs){let e=Math.min(n,i+(Number.isFinite(t)?Math.max(0,Math.floor(t)):0));if(a&&r.fill(1,i,e),i=e,a=!a,i>=n)break}return r},b9=(e,t,n,r,i,a=2)=>{if(e.length===0)return{rows:[],damagedRows:[]};let o=e[0].length,s=[],c=[],l=Number.isFinite(n)?Math.max(0,Math.min(1,n)):0,u=Number.isFinite(a)?Math.max(1,Math.floor(a)):2,d=!1;for(let n=0;n<e.length;n++){let a=v9(e[n]),f=t===`MH`||t===`MR`&&n%u===0||t===`MMR`&&n===0,p=f?a.estimatedBits:Math.max(12,Math.round(a.estimatedBits*.58)),m=l>=1?1:-Math.expm1(p*Math.log1p(-l));d9(r,n,p)<m||!f&&d?(c.push(n),d=!0,i===`PREVIOUS`&&s.length?s.push(s[s.length-1].slice()):i!==`DELETE`&&s.push(new Uint8Array(o))):(s.push(y9(a,o)),d=!1)}for(;s.length<e.length;)s.push(new Uint8Array(o));return{rows:s,damagedRows:c}},x9=e=>{let t=e&1,n=e>>>1&1,r=e>>>2&1,i=e>>>3&1,a=1^t^r^i,o=1^t^n^i,s=1^t^n^r,c=1^a^t^o^n^s^r^i;return a|t<<1|o<<2|n<<3|s<<4|r<<5|c<<6|i<<7};Array.from({length:16},(e,t)=>x9(t));var S9={scanMode:{type:l,options:[{name:`Standard — 1728 pels, 3.85 lines/mm`,value:`STANDARD`},{name:`Fine — 1728 pels, 7.7 lines/mm`,value:`FINE`},{name:`Superfine — 3456 pels, 15.4 lines/mm`,value:`SUPERFINE`}],default:`STANDARD`,desc:`T.4 A4 scan density and vertical line pitch`},threshold:{type:P,range:[0,255],step:1,default:128,desc:`Black/white document scanner threshold`},coding:{type:l,options:[{name:`MH — one dimensional`,value:`MH`},{name:`MR — mixed 1D/2D`,value:`MR`},{name:`MMR — two dimensional`,value:`MMR`}],default:`MR`,desc:`ITU-T T.4/T.6 coding dependency; MR/MMR errors can damage dependent rows`},bitErrorRate:{type:P,range:[0,.002],step:1e-5,default:8e-5,desc:`Raw channel bit error probability applied to encoded line payloads`},concealment:{type:l,options:[{name:`Repeat previous line`,value:`PREVIOUS`},{name:`Print white`,value:`WHITE`},{name:`Delete / pull next line`,value:`DELETE`}],default:`PREVIOUS`,desc:`Damaged scan-line concealment strategy from ITU-T E.453`},scanNoise:{type:P,range:[0,1],step:.01,default:.12,desc:`Scanner threshold noise and occasional mechanical row displacement`},yellowing:{type:P,range:[0,1],step:.05,default:.3,desc:`Aged thermal-paper yellowing intensity`},randomSeed:{type:P,range:[0,9999],step:1,default:42,desc:`Deterministic scanner and transmission fault seed`},palette:{type:Y,default:{...N,options:{levels:256}},desc:`Optional output palette quantization`}},C9={scanMode:S9.scanMode.default,threshold:S9.threshold.default,coding:S9.coding.default,bitErrorRate:S9.bitErrorRate.default,concealment:S9.concealment.default,scanNoise:S9.scanNoise.default,yellowing:S9.yellowing.default,randomSeed:S9.randomSeed.default,palette:S9.palette.default},w9=(e,t)=>{let n=Number(e);return Number.isFinite(n)?n:t},T9=e=>{let t=e.compression===void 0?w9(e.bitErrorRate,C9.bitErrorRate):Math.max(0,Math.min(1,w9(e.compression,.4)))*2e-4;return Math.max(0,Math.min(.002,t))},E9={STANDARD:{columns:1728,horizontalPelsPerMm:8,verticalLinesPerMm:3.85,mrK:2},FINE:{columns:1728,horizontalPelsPerMm:8,verticalLinesPerMm:7.7,mrK:4},SUPERFINE:{columns:3456,horizontalPelsPerMm:16,verticalLinesPerMm:15.4,mrK:4}},eS=(e,t)=>{let n=Number.isFinite(e)?Math.max(1,Math.floor(e)):1;if(t.resolution!==void 0){let e=Math.max(50,Math.min(300,w9(t.resolution,100))),r=Math.max(1,Math.round(n/e));return{scaleX:r,scaleY:r,mrK:2,mode:`LEGACY`}}let r=String(t.scanMode),i=r===`FINE`?`FINE`:r===`SUPERFINE`?`SUPERFINE`:`STANDARD`,a=E9[i],o=Math.max(1,Math.round(n/a.columns));return{scaleX:o,scaleY:Math.max(1,Math.round(o*a.horizontalPelsPerMm/a.verticalLinesPerMm)),mrK:a.mrK,mode:i}},tS=U({name:`Fax Machine`,func:(e,t=C9)=>{let n=e.width,r=e.height;if(n<1||r<1)return e;let i=H(e,!1),a=e.getContext(`2d`),o=i.getContext(`2d`);if(!a||!o)return e;let s=Math.max(0,Math.min(255,w9(t.threshold,C9.threshold))),c=Math.max(0,Math.min(1,w9(t.scanNoise,C9.scanNoise))),l=Math.max(0,Math.min(1,w9(t.yellowing,C9.yellowing))),u=T9(t),d=[`MH`,`MR`,`MMR`].includes(String(t.coding))?t.coding:C9.coding,f=[`WHITE`,`PREVIOUS`,`DELETE`].includes(String(t.concealment))?t.concealment:C9.concealment,p=Math.trunc(w9(t.randomSeed,C9.randomSeed))+Math.trunc(w9(t._frameIndex,0))*7919,m=t.palette??C9.palette,h=eS(n,t),g=a.getImageData(0,0,n,r).data,_=[],v=Int32Array.from({length:n},(e,t)=>Math.floor(t/h.scaleX)*h.scaleX),y=new Float64Array(n),b=-1;for(let e=0;e<r;e++){let t=new Uint8Array(n),i=d9(p,e,1)<c*.08?Math.round((d9(p,e,2)-.5)*10):0,a=Math.min(r-1,Math.floor(e/h.scaleY)*h.scaleY);if(a!==b){b=a;for(let e=0;e<n;e++){let t=z(e,a,n);y[e]=g[t]*.2126+g[t+1]*.7152+g[t+2]*.0722}}for(let r=0;r<n;r++){let a=Math.max(0,Math.min(n-1,v[r]+i)),o=(d9(p,r,e+17)-.5)*c*48;t[r]=+(y[a]+o<s)}_.push(t)}let x=b9(_,d,u,p^0x54434f44,f,h.mrK),S=new Uint8ClampedArray(n*r*4),C=[Math.round(245-l*30),Math.round(240-l*40),Math.round(230-l*70)],w=new Uint32Array(S.buffer),T=(e,t,n)=>{let r=M(m,k(e,t,n,255),m.options,!1),i=new Uint8ClampedArray(4);return gn(i,0,r[0],r[1],r[2],255),new Uint32Array(i.buffer)[0]},E=T(C[0],C[1],C[2]),D=new Uint32Array(1024);w.fill(E);for(let e=0;e<r;e++){let t=x.rows[e];for(let r=0;r<n;r++){if(t[r]!==1)continue;let i=.86+d9(p,r+101,e+211)*.14,a=Math.round(20*i),o=Math.round(25*i),s=a*32+o;D[s]===0&&(D[s]=T(a,a,o)),w[e*n+r]=D[s]}}return o.putImageData(new ImageData(S,n,r),0,0),J(`Fax Machine`,`JavaScript`,`${h.mode}/${d} ber=${u} damaged=${x.damagedRows.length}`),i},optionTypes:S9,options:C9,defaults:C9,description:`ITU-T T.4 Group 3 and T.6 Group 4 scan-line channel with dependent-row damage and E.453 concealment`,temporal:!0,noGL:`T.4 variable-length line decoding and dependent-row concealment are sequential`}),nS=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2 u_res;
uniform int u_radius;

void main() {
  vec2 pixel = v_uv * u_res;
  float row = floor(pixel.y);
  vec3 sum = vec3(0.0);
  float count = 0.0;
  for (int offset = -4; offset <= 4; offset++) {
    if (offset < -u_radius || offset > u_radius) continue;
    float column = clamp(floor(pixel.x) + float(offset), 0.0, u_res.x - 1.0);
    sum += texture(u_input, (vec2(column, row) + 0.5) / u_res).rgb;
    count += 1.0;
  }
  float sourceAlpha = texture(u_input, (vec2(floor(pixel.x), row) + 0.5) / u_res).a;
  fragColor = vec4(sum / count, sourceAlpha);
}
`,rS=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_blurH;
uniform vec2 u_res;
uniform int u_radius;
uniform float u_silverTone;
uniform float u_vignette;
uniform float u_metallic;
uniform float u_gilding;
uniform float u_viewAngle;
uniform float u_plateAge;

float hash21(vec2 point) {
  vec3 p = fract(vec3(point.xyx) * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

vec3 srgbToLinear(vec3 value) {
  bvec3 cutoff = lessThanEqual(value, vec3(0.04045));
  vec3 low = value / 12.92;
  vec3 high = pow((value + 0.055) / 1.055, vec3(2.4));
  return mix(high, low, cutoff);
}

vec3 linearToSrgb(vec3 value) {
  value = max(value, vec3(0.0));
  bvec3 cutoff = lessThanEqual(value, vec3(0.0031308));
  vec3 low = value * 12.92;
  vec3 high = 1.055 * pow(value, vec3(1.0 / 2.4)) - 0.055;
  return mix(high, low, cutoff);
}

float sourceLuma(vec2 uv) {
  vec3 linear = srgbToLinear(texture(u_blurH, clamp(uv, vec2(0.0), vec2(1.0))).rgb);
  return dot(linear, vec3(0.2126, 0.7152, 0.0722));
}

void main() {
  vec2 pixel = v_uv * u_res;
  float column = floor(pixel.x);
  float row = floor(pixel.y);
  vec3 sum = vec3(0.0);
  float count = 0.0;
  for (int offset = -4; offset <= 4; offset++) {
    if (offset < -u_radius || offset > u_radius) continue;
    float sampleRow = clamp(row + float(offset), 0.0, u_res.y - 1.0);
    sum += texture(u_blurH, (vec2(column, sampleRow) + 0.5) / u_res).rgb;
    count += 1.0;
  }
  float sourceAlpha = texture(u_blurH, (vec2(column, row) + 0.5) / u_res).a;
  vec4 source = vec4(sum / count, sourceAlpha);
  vec3 linearSource = srgbToLinear(source.rgb);
  float luminance = dot(linearSource, vec3(0.2126, 0.7152, 0.0722));

  vec2 texel = 1.0 / u_res;
  float neighbourhood = (
    sourceLuma(v_uv + vec2(texel.x, 0.0))
    + sourceLuma(v_uv - vec2(texel.x, 0.0))
    + sourceLuma(v_uv + vec2(0.0, texel.y))
    + sourceLuma(v_uv - vec2(0.0, texel.y))
  ) * 0.25;
  float fineDetail = luminance - neighbourhood;

  float imageScatter = pow(clamp(luminance, 0.0, 1.0), 0.9);
  imageScatter = clamp((imageScatter - 0.5) * (1.0 + u_gilding * 0.5) + 0.5 + fineDetail * 1.1, 0.0, 1.0);

  vec2 platePosition = v_uv * 2.0 - 1.0;
  float angle = radians(u_viewAngle);
  vec2 lightDirection = vec2(cos(angle), sin(angle));
  float directionalField = clamp(0.5 + 0.5 * dot(platePosition, lightDirection), 0.0, 1.0);
  float reflection = (0.12 + 0.88 * directionalField) * u_metallic;

  vec3 plateShadow = vec3(0.018, 0.021, 0.026);
  vec3 plateReflection = mix(vec3(0.13, 0.145, 0.17), vec3(0.68, 0.72, 0.79), reflection);
  vec3 silverParticles = mix(vec3(0.7, 0.72, 0.76), vec3(0.92, 0.84, 0.68), u_silverTone);
  vec3 plate = mix(plateShadow, plateReflection, 0.32 + reflection * 0.48);
  vec3 result = mix(plate, silverParticles, imageScatter);

  float distanceFromCentre = length(platePosition * vec2(0.84, 1.0));
  float edgeFalloff = smoothstep(0.58, 1.35, distanceFromCentre);
  result *= 1.0 - edgeFalloff * u_vignette * 0.52;

  float speckle = smoothstep(0.988, 1.0, hash21(floor(pixel * 0.5)));
  float diagonalScratch = smoothstep(0.493, 0.5, abs(fract((pixel.x * 0.19 + pixel.y) / 83.0) - 0.5));
  float ageMask = u_plateAge * clamp(edgeFalloff * 0.42 + speckle * 0.7 + diagonalScratch * 0.18, 0.0, 1.0);
  result = mix(result, vec3(0.22, 0.13, 0.075), ageMask * 0.58);

  fragColor = vec4(clamp(linearToSrgb(result), 0.0, 1.0), source.a);
}
`,iS=null,aS=(e,t,n,r,i,a,s,c,l,u)=>{let d=L();if(!d)return null;let{gl:f,canvas:p}=d,m=(e=>iS||={blurH:o(e,nS,[`u_input`,`u_res`,`u_radius`]),final:o(e,rS,[`u_blurH`,`u_res`,`u_radius`,`u_silverTone`,`u_vignette`,`u_metallic`,`u_gilding`,`u_viewAngle`,`u_plateAge`])})(f),h=I(f),g=Math.max(0,Math.min(4,Math.round(i)));q(p,t,n);let _=K(f,`daguerreotype:source`,t,n);G(f,_,e);let v=K(f,`daguerreotype:blurH`,t,n);return y(f,v,t,n,m.blurH,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,_.tex),f.uniform1i(m.blurH.uniforms.u_input,0),f.uniform2f(m.blurH.uniforms.u_res,t,n),f.uniform1i(m.blurH.uniforms.u_radius,g)},h),y(f,null,t,n,m.final,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,v.tex),f.uniform1i(m.final.uniforms.u_blurH,0),f.uniform2f(m.final.uniforms.u_res,t,n),f.uniform1i(m.final.uniforms.u_radius,g),f.uniform1f(m.final.uniforms.u_silverTone,r),f.uniform1f(m.final.uniforms.u_vignette,a),f.uniform1f(m.final.uniforms.u_metallic,s),f.uniform1f(m.final.uniforms.u_gilding,c),f.uniform1f(m.final.uniforms.u_viewAngle,l),f.uniform1f(m.final.uniforms.u_plateAge,u)},h),V(p,t,n)},oS={silverTone:{type:P,range:[0,1],step:.05,default:.35,desc:`Warm the neutral silver image particles toward a subtly gilded plate tone`},softFocus:{type:P,range:[0,4],step:1,default:0,desc:`Optional lens diffusion; zero preserves the medium's characteristic fine detail`},vignette:{type:P,range:[0,1],step:.05,default:.18,desc:`Restrained edge falloff from lens coverage and plate presentation`},metallic:{type:P,range:[0,1],step:.05,default:.7,desc:`Strength of the polished silver plate's directional mirror reflection`},gilding:{type:P,range:[0,1],step:.05,default:.65,desc:`Gold-chloride toning that strengthens image contrast and warms highlights`},viewAngle:{type:P,range:[0,360],step:5,default:25,desc:`Direction of the reflected viewing field across the mirror-polished plate`},plateAge:{type:P,range:[0,1],step:.02,default:.08,desc:`Subtle edge tarnish, plate speckling, and handling scratches`},palette:{type:Y,default:N,desc:`Optional output palette quantization`}},sS={silverTone:oS.silverTone.default,softFocus:oS.softFocus.default,vignette:oS.vignette.default,metallic:oS.metallic.default,gilding:oS.gilding.default,viewAngle:oS.viewAngle.default,plateAge:oS.plateAge.default,palette:{...oS.palette.default,options:{levels:256}}},cS=U({name:`Daguerreotype`,func:(e,t=sS)=>{let{silverTone:n,softFocus:r,vignette:i,metallic:a,gilding:o,viewAngle:s,plateAge:c,palette:l}={...sS,...t},u=e.width,d=e.height,f=aS(e,u,d,n,r,i,a,o,s,c);if(!f)return e;let p=Z(l),m=p?f:T(f,u,d,l);return J(`Daguerreotype`,`WebGL2`,`gilding=${o} reflection=${a}${p?``:`+palettePass`}`),m??e},optionTypes:oS,options:sS,defaults:sS,description:`Highly detailed direct-positive image particles over a mirror-polished, subtly aged silver plate`,requiresGL:!0}),lS={flashPower:{type:P,range:[0,2],step:.05,default:.85,desc:`Additional on-axis flash exposure in stops; zero disables the flash contribution`},falloff:{type:P,range:[.5,6],step:.05,default:2.2,desc:`Off-axis softness of the flash beam across the flat-scene proxy`},centerX:{type:P,range:[0,1],step:.01,default:.5,desc:`Horizontal center of the projected flash beam`},centerY:{type:P,range:[0,1],step:.01,default:.44,desc:`Vertical center of the projected flash beam`},ambient:{type:P,range:[0,1],step:.01,default:.78,desc:`Ambient exposure retained before the flash contribution is added`},edgeBurn:{type:P,range:[0,1],step:.01,default:.18,desc:`Lens-edge vignetting applied to ambient and flash exposure`},whiteClip:{type:P,range:[200,255],step:1,default:245,desc:`Sensor saturation capacity expressed as an sRGB code value`},warmth:{type:P,range:[-.3,.3],step:.01,default:.02,desc:`Flash-only white-balance tint: warm (+) to cool (−)`},palette:{type:Y,default:N,desc:`Optional output palette applied after flash exposure and sensor clipping`}},uS={flashPower:lS.flashPower.default,falloff:lS.falloff.default,centerX:lS.centerX.default,centerY:lS.centerY.default,ambient:lS.ambient.default,edgeBurn:lS.edgeBurn.default,whiteClip:lS.whiteClip.default,warmth:lS.warmth.default,palette:{...lS.palette.default,options:{levels:256}}},dS=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform vec2 u_center;
uniform float u_flashGain;
uniform float u_falloff;
uniform float u_ambient;
uniform float u_edgeBurn;
uniform float u_saturation;
uniform float u_warmth;

vec3 srgbToLinear(vec3 c) {
  bvec3 cutoff = lessThanEqual(c, vec3(0.04045));
  return mix(pow((c + 0.055) / 1.055, vec3(2.4)), c / 12.92, cutoff);
}

vec3 linearToSrgb(vec3 c) {
  c = max(c, vec3(0.0));
  bvec3 cutoff = lessThanEqual(c, vec3(0.0031308));
  return mix(1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, c * 12.92, cutoff);
}

void main() {
  vec4 source = texture(u_source, v_uv);
  vec3 reflectance = srgbToLinear(source.rgb);
  vec2 pixel = vec2(v_uv.x * u_res.x, (1.0 - v_uv.y) * u_res.y);
  vec2 delta = (pixel - u_center) / max(u_res.x, u_res.y);
  float radiusSquared = dot(delta, delta);
  float beam = exp(-max(0.0, u_falloff) * radiusSquared * 4.0);
  float edgeRadius = clamp(sqrt(radiusSquared) / 0.72, 0.0, 1.0);
  float lensTransmission = 1.0 - clamp(u_edgeBurn, 0.0, 1.0) * edgeRadius * edgeRadius;

  vec3 tint = vec3(1.0 + u_warmth * 0.36, 1.0, 1.0 - u_warmth * 0.46);
  tint /= max(0.001, dot(tint, vec3(0.2126, 0.7152, 0.0722)));
  vec3 exposure = reflectance * u_ambient
    + reflectance * (u_flashGain * beam) * tint;
  exposure *= lensTransmission;
  vec3 captured = min(exposure / max(0.001, u_saturation), vec3(1.0));
  fragColor = vec4(clamp(linearToSrgb(captured), 0.0, 1.0), source.a);
}
`,fS=null,pS=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},mS=e=>{let t=Math.max(0,Math.min(1,e/255));return t<=.04045?t/12.92:((t+.055)/1.055)**2.4},hS=e=>{let t=Math.max(0,e);return 255*(t<=.0031308?t*12.92:1.055*t**(1/2.4)-.055)},gS=U({name:`Digicam Flash`,func:(e,t=uS)=>{let n=e.width,r=e.height,i=pS(t.flashPower,uS.flashPower,0,2),a=2**i-1,s=pS(t.falloff,uS.falloff,.5,6),c=pS(t.centerX,uS.centerX,0,1)*n,l=pS(t.centerY,uS.centerY,0,1)*r,u=pS(t.ambient,uS.ambient,0,1),d=pS(t.edgeBurn,uS.edgeBurn,0,1),f=mS(pS(t.whiteClip,uS.whiteClip,200,255)),p=pS(t.warmth,uS.warmth,-.3,.3),m=t.palette??uS.palette;if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:h,canvas:g}=t,_=(e=>fS||=o(e,dS,[`u_source`,`u_res`,`u_center`,`u_flashGain`,`u_falloff`,`u_ambient`,`u_edgeBurn`,`u_saturation`,`u_warmth`]))(h),v=I(h);q(g,n,r);let b=K(h,`digicamFlash:source`,n,r);G(h,b,e),y(h,null,n,r,_,()=>{h.activeTexture(h.TEXTURE0),h.bindTexture(h.TEXTURE_2D,b.tex),h.uniform1i(_.uniforms.u_source,0),h.uniform2f(_.uniforms.u_res,n,r),h.uniform2f(_.uniforms.u_center,c,l),h.uniform1f(_.uniforms.u_flashGain,a),h.uniform1f(_.uniforms.u_falloff,s),h.uniform1f(_.uniforms.u_ambient,u),h.uniform1f(_.uniforms.u_edgeBurn,d),h.uniform1f(_.uniforms.u_saturation,f),h.uniform1f(_.uniforms.u_warmth,p)},v);let x=V(g,n,r);if(x){let e=Z(m),t=e?x:T(x,n,r,m);if(t)return J(`Digicam Flash`,`WebGL2`,`flash=${i.toFixed(2)}EV${e?``:`+palettePass`}`),t}}}h(`Digicam Flash`,!1,`fallback JS`);let g=H(e,!1),_=e.getContext(`2d`),v=g.getContext(`2d`);if(!_||!v)return e;let b=_.getImageData(0,0,n,r).data,x=new Uint8ClampedArray(b.length),S=Math.max(n,r),C=[1+p*.36,1,1-p*.46],w=C[0]*.2126+C[1]*.7152+C[2]*.0722,E=C.map(e=>e/w);for(let e=0;e<r;e+=1)for(let t=0;t<n;t+=1){let r=(e*n+t)*4,i=(t+.5-c)/S,o=(e+.5-l)/S,p=i*i+o*o,m=Math.exp(-s*p*4),h=Math.max(0,Math.min(1,Math.sqrt(p)/.72)),g=1-d*h*h;for(let e=0;e<3;e+=1){let t=Cv(mS(b[r+e]),u*g,a*m*g,E[e],f)/Math.max(.001,f);x[r+e]=hS(Math.min(1,t))}x[r+3]=b[r+3]}return v.putImageData(new ImageData(x,n,r),0,0),Z(m)?g:T(g,n,r,m)??g},optionTypes:lS,options:uS,defaults:uS,description:`Flat-depth visible-image proxy for on-camera flash: linear ambient-plus-flash exposure, beam falloff, vignetting, white balance, and sensor saturation`}),_S={ECHO:`ECHO`,REVERB:`REVERB`,BITCRUSH:`BITCRUSH`,REVERSE:`REVERSE`},vS=[_S.ECHO,_S.REVERB,_S.BITCRUSH,_S.REVERSE],yS={effect:{type:l,options:[{name:`Echo`,value:_S.ECHO},{name:`Reverb`,value:_S.REVERB},{name:`Bitcrush`,value:_S.BITCRUSH},{name:`Reverse`,value:_S.REVERSE}],default:_S.ECHO,desc:`Audio-style corruption applied to the raw pixel byte stream`},intensity:{type:P,range:[0,1],step:.05,default:.5,desc:`Effect strength`},offset:{type:P,range:[1,500],step:1,default:100,desc:`Byte offset for echo/reverb/reverse — unaligned to the 4-byte pixel stride, so channels bleed`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},bS={effect:yS.effect.default,intensity:yS.intensity.default,offset:yS.offset.default,palette:{...yS.palette.default,options:{levels:256}}},xS=e=>e<0?0:e>255?255:Math.round(e),SS=`#version 300 es
precision highp float;
precision highp int;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform int u_effect;
uniform int u_offset;
uniform float u_intensity;
uniform float u_step;

float byteAt(int i) {
  int width = int(u_res.x);
  int pixel = i >> 2;
  vec4 color = texelFetch(u_source, ivec2(pixel % width, int(u_res.y) - 1 - pixel / width), 0);
  return floor(color[i & 3] * 255.0 + 0.5);
}

float whole(float value) { return floor(value + 0.5002); }

float bend(int i) {
  if (u_effect == 0) {
    float value = byteAt(i);
    return i < u_offset ? value : whole(value + (byteAt(i - u_offset) - 128.0) * u_intensity);
  }
  if (u_effect == 1) {
    float value = byteAt(i);
    float decay = u_intensity;
    for (int echo = 1; echo <= 5; echo++) {
      decay *= 0.6;
      if (i < u_offset * echo) break;
      value += (byteAt(i - u_offset * echo) - 128.0) * decay;
    }
    return whole(value);
  }
  if (u_effect == 2) {
    return whole(byteAt(i - i % u_offset) / u_step) * u_step;
  }
  int count = int(u_res.x) * int(u_res.y) * 4;
  int place = i % (u_offset * 2);
  if (place >= u_offset) return byteAt(i);
  int start = i - place;
  return byteAt(start + min(start + u_offset, count) - 1 - i);
}

void main() {
  ivec2 here = ivec2(v_uv * u_res);
  int i = ((int(u_res.y) - 1 - here.y) * int(u_res.x) + here.x) * 4;
  vec3 color = vec3(bend(i), bend(i + 1), bend(i + 2));
  fragColor = vec4(clamp(color, 0.0, 255.0), byteAt(i + 3)) / 255.0;
}`,CS=e=>2**(8-Math.max(1,Math.round(8-e*6))),wS=e=>Math.max(1,Math.round(e/10)),TS=e=>Math.max(2,e),ES=U({name:`Data Bend`,func:(e,t=bS)=>{let n=pt(t.effect,vS,bS.effect),r=W(t.intensity,bS.intensity,0,1),i=W(t.offset,bS.offset,1,500,!0),a=mt(t.palette,bS.palette),{_webglAcceleration:o,_wasmAcceleration:s}=t;if(o!==!1){let t=xt({source:e,width:e.width,height:e.height,key:`dataBend`,fragmentShader:SS,uniformNames:[`u_effect`,`u_offset`,`u_intensity`,`u_step`],setUniforms:(e,t)=>{let a=n===_S.BITCRUSH?wS(i):n===_S.REVERSE?TS(i):i;e.uniform1i(t.u_effect,vS.indexOf(n)),e.uniform1i(t.u_offset,a),e.uniform1f(t.u_intensity,r),e.uniform1f(t.u_step,CS(r))}});if(t){J(`Data Bend`,`WebGL2`,n);let{width:r,height:i}=e;return T(t,r,i,a,s!==!1)??t}}let c=H(e,!1),l=e.getContext(`2d`),u=c.getContext(`2d`);if(!l||!u)return e;let d=e.width,f=e.height,p=l.getImageData(0,0,d,f).data,m=new Uint8ClampedArray(p.length);m.set(p);let h=m.length;switch(n){case _S.ECHO:for(let e=i;e<h;e++)m[e]=xS(p[e]+(p[e-i]-128)*r);break;case _S.REVERB:{let e=new Float32Array(h);for(let t=0;t<h;t++)e[t]=p[t];for(let t=1;t<=5;t++){let n=i*t,a=r*.6**t;if(n>=h)break;for(let t=n;t<h;t++)e[t]+=(p[t-n]-128)*a}for(let t=0;t<h;t++)m[t]=xS(e[t]);break}case _S.BITCRUSH:{let e=CS(r);for(let t=0;t<h;t++)m[t]=Math.min(255,Math.round(p[t]/e)*e);let t=wS(i);for(let e=0;e<h;e++){let n=Math.floor(e/t)*t;n!==e&&(m[e]=m[n])}break}case _S.REVERSE:{let e=TS(i);for(let t=0;t<h;t+=e*2){let n=Math.min(t+e,h);for(let e=t,r=n-1;e<r;e++,r--){let t=m[e];m[e]=m[r],m[r]=t}}}}for(let e=3;e<h;e+=4)m[e]=p[e];return te(m,m,d,f,a,s!==!1),u.putImageData(new ImageData(m,d,f),0,0),c},optionTypes:yS,options:bS,defaults:bS}),eC=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_prevOutput;
uniform int   u_hasPrev;

uniform vec2  u_res;
uniform int   u_pattern;          // 0 stripe, 1 tile
uniform int   u_stripeHeight;
uniform int   u_tileSize;
uniform float u_rejectChance;
uniform int   u_jitter;
uniform int   u_conceal;          // 0 BLACK, 1 HOLD, 2 PREV_ROW, 3 NEAREST_VALID
uniform float u_frameSeed;
uniform float u_levels;

float hash1(vec2 p, float seed) {
  return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453);
}

vec2 jsUV(int x, int y_js) {
  return vec2((float(x) + 0.5) / u_res.x, 1.0 - (float(y_js) + 0.5) / u_res.y);
}

vec4 sampleSrc(int x, int y_js) {
  int cx = clamp(x, 0, int(u_res.x) - 1);
  int cy = clamp(y_js, 0, int(u_res.y) - 1);
  return texture(u_source, jsUV(cx, cy));
}

void main() {
  vec2 px = v_uv * u_res;
  int xo = int(floor(px.x));
  int yo_js = int(u_res.y) - 1 - int(floor(px.y));
  int W = int(u_res.x);
  int H = int(u_res.y);

  // By default the pixel is a passthrough of source.
  vec4 color = sampleSrc(xo, yo_js);
  bool rejected = false;
  int x0 = 0, y0 = 0, x1 = 0, y1 = 0;

  if (u_pattern == 0) {
    // Stripe: determine baseY = floor(yo_js / band) * band, hash(baseY), add
    // jitter offset, clamp. Pixel is rejected if its row falls into the
    // jittered stripe AND the stripe's hash rolls below rejectChance.
    int band = max(1, u_stripeHeight);
    // Jitter can bring a stripe here from as far away as u_jitter.
    int reach = (u_jitter + band - 1) / band;
    for (int i = 0; i <= 64; i++) {
      int k = i - reach;
      if (k > reach) break;
      int baseY = ((yo_js / band) + k) * band;
      if (baseY < -band || baseY >= H) continue;
      float r1 = hash1(vec2(float(baseY), 0.0), u_frameSeed);
      if (r1 >= u_rejectChance) continue;
      int offset = 0;
      if (u_jitter > 0) {
        float r2 = hash1(vec2(float(baseY), 1.0), u_frameSeed) * 2.0 - 1.0;
        offset = int(floor(r2 * float(u_jitter) + 0.5));
      }
      int syStart = clamp(baseY + offset, 0, H - 1);
      int syEnd = min(H, syStart + band);
      if (yo_js >= syStart && yo_js < syEnd) {
        rejected = true;
        x0 = 0; y0 = syStart; x1 = W; y1 = syEnd;
        break;
      }
    }
  } else {
    int cell = max(2, u_tileSize);
    int reach = (u_jitter + cell - 1) / cell;
    for (int j = 0; j <= 32; j++) {
      int kj = j - reach;
      if (kj > reach) break;
      for (int i = 0; i <= 32; i++) {
        int ki = i - reach;
        if (ki > reach) break;
        int baseY = ((yo_js / cell) + kj) * cell;
        int baseX = ((xo / cell) + ki) * cell;
        if (baseX < -cell || baseX >= W || baseY < -cell || baseY >= H) continue;
        float r1 = hash1(vec2(float(baseX), float(baseY)), u_frameSeed);
        if (r1 >= u_rejectChance) continue;
        int jx = 0, jy = 0;
        if (u_jitter > 0) {
          float rx = hash1(vec2(float(baseX), float(baseY) + 1.0), u_frameSeed) * 2.0 - 1.0;
          float ry = hash1(vec2(float(baseX), float(baseY) + 2.0), u_frameSeed) * 2.0 - 1.0;
          jx = int(floor(rx * float(u_jitter) + 0.5));
          jy = int(floor(ry * float(u_jitter) + 0.5));
        }
        int sxStart = clamp(baseX + jx, 0, W - 1);
        int syStart = clamp(baseY + jy, 0, H - 1);
        int sxEnd = min(W, sxStart + cell);
        int syEnd = min(H, syStart + cell);
        if (xo >= sxStart && xo < sxEnd && yo_js >= syStart && yo_js < syEnd) {
          rejected = true;
          x0 = sxStart; y0 = syStart; x1 = sxEnd; y1 = syEnd;
          break;
        }
      }
      if (rejected) break;
    }
  }

  if (rejected) {
    if (u_conceal == 0) {
      color = vec4(0.0, 0.0, 0.0, 1.0);
    } else if (u_conceal == 1 && u_hasPrev == 1) {
      color = texture(u_prevOutput, jsUV(xo, yo_js));
    } else if (u_conceal == 2) {
      int sy = max(0, yo_js - 1);
      color = sampleSrc(xo, sy);
    } else if (u_conceal == 3) {
      if (u_pattern == 0) {
        int sy = y0 > 0 ? y0 - 1 : min(H - 1, y1);
        color = sampleSrc(xo, sy);
      } else {
        int leftX  = x0 > 0 ? x0 - 1 : (x1 < W ? x1 : xo);
        int rightX = x1 < W ? x1 : (x0 > 0 ? x0 - 1 : xo);
        bool useLeft = abs(xo - leftX) <= abs(rightX - xo);
        int sx = useLeft ? leftX : rightX;
        color = sampleSrc(sx, yo_js);
      }
    } else {
      // Missing prevOutput in HOLD mode → fall back to black rather than the
      // source pixel (matches JS: writePixel(0,0,0) when prev isn't set).
      if (u_conceal == 1) color = vec4(0.0, 0.0, 0.0, 1.0);
    }
  }

  vec3 rgb = color.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, color.a);
}
`,tC=null,nC=(e,t,n,r)=>{if(t.byteLength!==n*r*4)return null;let{tex:i}=K(e,`crcStripeReject:prev`,n,r);return e.bindTexture(e.TEXTURE_2D,i),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texSubImage2D(e.TEXTURE_2D,0,0,0,n,r,e.RGBA,e.UNSIGNED_BYTE,t),i},rC={STRIPE:0,TILE:1},iC={BLACK:0,HOLD:1,PREV_ROW:2,NEAREST_VALID:3},aC=(e,t,n,r,i,a,s,c,l,u,d,f)=>{let p=rC[r],m=iC[c];if(p===void 0||m===void 0)return null;let h=L();if(!h)return null;let{gl:g,canvas:_}=h,v=(e=>tC||={prog:o(e,eC,[`u_source`,`u_prevOutput`,`u_hasPrev`,`u_res`,`u_pattern`,`u_stripeHeight`,`u_tileSize`,`u_rejectChance`,`u_jitter`,`u_conceal`,`u_frameSeed`,`u_levels`])})(g),b=I(g);q(_,t,n);let x=K(g,`crcStripeReject:source`,t,n);G(g,x,e);let S=c===`HOLD`&&d?nC(g,d,t,n):null;return y(g,null,t,n,v.prog,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,x.tex),g.uniform1i(v.prog.uniforms.u_source,0),S?(g.activeTexture(g.TEXTURE1),g.bindTexture(g.TEXTURE_2D,S),g.uniform1i(v.prog.uniforms.u_prevOutput,1),g.uniform1i(v.prog.uniforms.u_hasPrev,1)):g.uniform1i(v.prog.uniforms.u_hasPrev,0),g.uniform2f(v.prog.uniforms.u_res,t,n),g.uniform1i(v.prog.uniforms.u_pattern,p),g.uniform1i(v.prog.uniforms.u_stripeHeight,Math.max(1,Math.round(a))),g.uniform1i(v.prog.uniforms.u_tileSize,Math.max(2,Math.round(s))),g.uniform1f(v.prog.uniforms.u_rejectChance,i),g.uniform1i(v.prog.uniforms.u_jitter,Math.max(0,Math.round(l))),g.uniform1i(v.prog.uniforms.u_conceal,m),g.uniform1f(v.prog.uniforms.u_frameSeed,(u+1)*.618034%1),g.uniform1f(v.prog.uniforms.u_levels,f)},b),V(_,t,n)},oC={STRIPE:`STRIPE`,TILE:`TILE`},sC={BLACK:`BLACK`,HOLD:`HOLD`,PREV_ROW:`PREV_ROW`,NEAREST_VALID:`NEAREST_VALID`},cC=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},lC={pattern:{type:l,default:oC.STRIPE,options:[{name:`Horizontal stripes`,value:oC.STRIPE},{name:`Tiles`,value:oC.TILE}],desc:`Corruption region geometry`},rejectChance:{type:P,range:[0,1],step:.01,default:.16,desc:`Chance each stripe/tile fails CRC and gets rejected`},stripeHeight:{type:P,range:[1,96],step:1,default:8,desc:`Stripe height in pixels when pattern is stripes`},tileSize:{type:P,range:[4,160],step:2,default:24,desc:`Tile width/height in pixels when pattern is tiles`},conceal:{type:l,default:sC.HOLD,options:[{name:`Black fill`,value:sC.BLACK},{name:`Hold previous frame`,value:sC.HOLD},{name:`Copy previous row`,value:sC.PREV_ROW},{name:`Nearest valid`,value:sC.NEAREST_VALID,desc:`Stretches in the closest good pixels.`}],desc:`Error concealment used for rejected regions`},jitter:{type:P,range:[0,32],step:1,default:3,desc:`Random region offset to mimic unstable packet boundaries`},animSpeed:{type:P,rate:!0,range:[1,30],step:1,default:12,desc:`How often to redraw an animated still`},animate:{type:vr,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},uC={pattern:lC.pattern.default,rejectChance:lC.rejectChance.default,stripeHeight:lC.stripeHeight.default,tileSize:lC.tileSize.default,conceal:lC.conceal.default,jitter:lC.jitter.default,animSpeed:lC.animSpeed.default,palette:{...lC.palette.default,options:{levels:256}}},dC=U({history:{prevOutput:!0},name:`CRC Stripe Reject`,func:(e,t=uC)=>{let{pattern:n=uC.pattern,rejectChance:r=uC.rejectChance,stripeHeight:i=uC.stripeHeight,tileSize:a=uC.tileSize,conceal:o=uC.conceal,jitter:s=uC.jitter,palette:c=uC.palette}=t,l=Number(t._frameIndex??0),u=t._prevOutput??null,d=e.width,f=e.height;if(R()&&t._webglAcceleration!==!1){let t=c.name===`nearest`,p=aC(e,d,f,n,r,i,a,o,s,l,u,t?c.options?.levels??256:256);if(p){let e=t?p:T(p,d,f,c);if(e)return J(`CRC Stripe Reject`,`WebGL2`,`${n} reject=${r} conceal=${o}${t?``:`+palettePass`}`),e}}let p=H(e,!1),m=e.getContext(`2d`),h=p.getContext(`2d`);if(!m||!h)return e;let g=m.getImageData(0,0,d,f).data,_=new Uint8ClampedArray(g),v=cC(l*2851+17),y=(e,t,n,r,i)=>{let a=M(c,k(t,n,r,i),c.options,!1);gn(_,e,a[0],a[1],a[2],i)},b=(e,t,n,r,i)=>{for(let a=t;a<r;a++)for(let s=e;s<n;s++){let c=z(s,a,d);if(o===sC.BLACK)y(c,0,0,0,255);else if(o===sC.HOLD&&u&&u.length===_.length)y(c,u[c],u[c+1],u[c+2],u[c+3]);else if(o===sC.PREV_ROW){let e=Math.max(0,a-1),t=z(s,e,d);y(c,g[t],g[t+1],g[t+2],g[t+3])}else if(o===sC.NEAREST_VALID){if(i){let e=t>0?t-1:Math.min(f-1,r),n=z(s,e,d);y(c,g[n],g[n+1],g[n+2],g[n+3])}else{let t=e>0?e-1:n<d?n:s,r=n<d?n:e>0?e-1:s,i=Math.abs(s-t)<=Math.abs(r-s)?t:r,o=z(i,a,d);y(c,g[o],g[o+1],g[o+2],g[o+3])}}else y(c,0,0,0,255)}};if(n===oC.STRIPE){let e=Math.max(1,Math.round(i));for(let t=0;t<f;t+=e){if(v()>=r)continue;let n=s>0?Math.round((v()*2-1)*s):0,i=Math.max(0,Math.min(f-1,t+n));b(0,i,d,Math.min(f,i+e),!0)}}else{let e=Math.max(2,Math.round(a));for(let t=0;t<f;t+=e)for(let n=0;n<d;n+=e){if(v()>=r)continue;let i=s>0?Math.round((v()*2-1)*s):0,a=s>0?Math.round((v()*2-1)*s):0,o=Math.max(0,Math.min(d-1,n+i)),c=Math.max(0,Math.min(f-1,t+a));b(o,c,Math.min(d,o+e),Math.min(f,c+e),!1)}}return h.putImageData(new ImageData(_,d,f),0,0),p},optionTypes:lC,options:uC,defaults:uC,description:`Reject stripes or tiles like failed CRC packets, then conceal with hold, row-copy, or nearest-valid fill`,temporal:!0}),fC={rr:{type:P,range:[-1,2],step:.05,default:1,desc:`Red contribution to output red`},rg:{type:P,range:[-1,2],step:.05,default:0,desc:`Green contribution to output red`},rb:{type:P,range:[-1,2],step:.05,default:0,desc:`Blue contribution to output red`},gr:{type:P,range:[-1,2],step:.05,default:0,desc:`Red contribution to output green`},gg:{type:P,range:[-1,2],step:.05,default:1,desc:`Green contribution to output green`},gb:{type:P,range:[-1,2],step:.05,default:0,desc:`Blue contribution to output green`},br:{type:P,range:[-1,2],step:.05,default:0,desc:`Red contribution to output blue`},bg:{type:P,range:[-1,2],step:.05,default:0,desc:`Green contribution to output blue`},bb:{type:P,range:[-1,2],step:.05,default:1,desc:`Blue contribution to output blue`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},pC={rr:1,rg:0,rb:0,gr:0,gg:1,gb:0,br:0,bg:0,bb:1,palette:{...fC.palette.default,options:{levels:256}}},mC=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform mat3 u_matrix;
uniform float u_levels;
void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 rgb = clamp(u_matrix * c.rgb, 0.0, 1.0);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, c.a);
}
`,hC=null,gC=U({name:`Channel Mixer`,func:(e,t=pC)=>{let{rr:n,rg:r,rb:i,gr:a,gg:s,gb:c,br:l,bg:u,bb:d,palette:f}=t,p=e.width,m=e.height;if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:h,canvas:g}=t,_=(e=>hC||={cm:o(e,mC,[`u_source`,`u_matrix`,`u_levels`])})(h),v=I(h);q(g,p,m);let b=K(h,`channelMixer:source`,p,m);G(h,b,e);let x=new Float32Array([n,a,l,r,s,u,i,c,d]);y(h,null,p,m,_.cm,()=>{h.activeTexture(h.TEXTURE0),h.bindTexture(h.TEXTURE_2D,b.tex),h.uniform1i(_.cm.uniforms.u_source,0),h.uniformMatrix3fv(_.cm.uniforms.u_matrix,!1,x);let e=Z(f),t=f.options;h.uniform1f(_.cm.uniforms.u_levels,e?t?.levels??256:256)},v);let S=V(g,p,m);if(S){let e=Z(f),t=e?S:T(S,p,m,f);if(t)return J(`Channel Mixer`,`WebGL2`,e?`mat3`:`mat3+palettePass`),t}}}h(`Channel Mixer`,!1,`fallback JS`);let g=H(e,!1),_=e.getContext(`2d`),v=g.getContext(`2d`);if(!_||!v)return e;let b=_.getImageData(0,0,p,m).data,x=new Uint8ClampedArray(b.length);for(let e=0;e<m;e++)for(let t=0;t<p;t++){let o=z(t,e,p),m=b[o],h=b[o+1],g=b[o+2],_=Math.max(0,Math.min(255,Math.round(m*n+h*r+g*i))),v=Math.max(0,Math.min(255,Math.round(m*a+h*s+g*c))),y=Math.max(0,Math.min(255,Math.round(m*l+h*u+g*d))),S=M(f,k(_,v,y,b[o+3]),f.options,!1);gn(x,o,S[0],S[1],S[2],b[o+3])}return v.putImageData(new ImageData(x,p,m),0,0),g},optionTypes:fC,options:pC,defaults:pC}),_C={dotSize:{type:P,range:[2,12],step:1,default:4,desc:`Circular pin-strike diameter in pixels`},spacing:{type:P,range:[1,8],step:1,default:2,desc:`Edge-to-edge gap between pin positions`},inkDensity:{type:P,range:[0,1],step:.05,default:.8,desc:`Maximum fraction of pin positions that fire`},inkColor:{type:B,default:[10,10,40],desc:`Dot ink color`},paperColor:{type:B,default:[240,235,220],desc:`Background paper color`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},vC={dotSize:_C.dotSize.default,spacing:_C.spacing.default,inkDensity:_C.inkDensity.default,inkColor:_C.inkColor.default,paperColor:_C.paperColor.default,palette:{..._C.palette.default,options:{levels:256}}},yC=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_cellSize;
uniform float u_dotSize;
uniform float u_inkDensity;
uniform vec3  u_inkColor;
uniform vec3  u_paperColor;

float lum(vec3 c) { return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; }

float bayer4(ivec2 cell) {
  int x = ((cell.x % 4) + 4) % 4;
  int y = ((cell.y % 4) + 4) % 4;
  int ranks[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  return (float(ranks[y * 4 + x]) + 0.5) / 16.0;
}

float smoothUnit(float edge0, float edge1, float value) {
  float t = clamp((value - edge0) / max(edge1 - edge0, 1e-5), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  // Which cell does this pixel belong to?
  float cx = floor(x / u_cellSize) * u_cellSize;
  float cy = floor(y / u_cellSize) * u_cellSize;
  float centerX = cx + u_cellSize * 0.5;
  float centerY = cy + u_cellSize * 0.5;

  float weightedLuma = 0.0;
  float alphaWeight = 0.0;
  for (int sy = 0; sy < 4; sy++) {
    for (int sx = 0; sx < 4; sx++) {
      float sampleX = clamp(floor(cx + (float(sx) + 0.5) * u_cellSize / 4.0), 0.0, u_res.x - 1.0);
      float sampleY = clamp(floor(cy + (float(sy) + 0.5) * u_cellSize / 4.0), 0.0, u_res.y - 1.0);
      vec4 sampleValue = texture(u_source, vec2((sampleX + 0.5) / u_res.x, 1.0 - (sampleY + 0.5) / u_res.y));
      weightedLuma += lum(sampleValue.rgb) * sampleValue.a;
      alphaWeight += sampleValue.a;
    }
  }
  float averageLuma = alphaWeight > 1e-5 ? weightedLuma / alphaWeight : 1.0;
  float density = clamp((1.0 - averageLuma) * u_inkDensity, 0.0, 1.0);
  ivec2 cell = ivec2(floor(cx / u_cellSize), floor(cy / u_cellSize));
  float fired = step(bayer4(cell), density);
  float distanceToPin = length(vec2(x + 0.5 - centerX, y + 0.5 - centerY));
  float radius = u_dotSize * 0.5;
  float coverage = fired * (1.0 - smoothUnit(radius - 0.5, radius + 0.5, distanceToPin));
  vec4 source = texture(u_source, vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y));
  fragColor = vec4(mix(u_paperColor, u_inkColor, coverage), source.a);
}
`,bC=null,xC=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},SC=(e,t)=>Array.isArray(e)&&e.length>=3&&e.slice(0,3).every(e=>Number.isFinite(Number(e)))?e.slice(0,3).map(e=>Math.max(0,Math.min(255,Number(e)))):t,CC=U({name:`Dot Matrix`,func:(e,t=vC)=>{let n=Math.round(xC(t.dotSize,vC.dotSize,2,12)),r=Math.round(xC(t.spacing,vC.spacing,1,8)),i=xC(t.inkDensity,vC.inkDensity,0,1),a=SC(t.inkColor,vC.inkColor),s=SC(t.paperColor,vC.paperColor),c=t.palette??vC.palette,l=e.width,u=e.height,d=n+r;if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:r,canvas:f}=t,p=(e=>bC||={dm:o(e,yC,[`u_source`,`u_res`,`u_cellSize`,`u_dotSize`,`u_inkDensity`,`u_inkColor`,`u_paperColor`])})(r),m=I(r);q(f,l,u);let h=K(r,`dotMatrix:source`,l,u);G(r,h,e),y(r,null,l,u,p.dm,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,h.tex),r.uniform1i(p.dm.uniforms.u_source,0),r.uniform2f(p.dm.uniforms.u_res,l,u),r.uniform1f(p.dm.uniforms.u_cellSize,d),r.uniform1f(p.dm.uniforms.u_dotSize,n),r.uniform1f(p.dm.uniforms.u_inkDensity,i),r.uniform3f(p.dm.uniforms.u_inkColor,a[0]/255,a[1]/255,a[2]/255),r.uniform3f(p.dm.uniforms.u_paperColor,s[0]/255,s[1]/255,s[2]/255)},m);let g=V(f,l,u);if(g){let e=Z(c),t=e?g:T(g,l,u,c);if(t)return J(`Dot Matrix`,`WebGL2`,`size=${n}${e?``:`+palettePass`}`),t}}}h(`Dot Matrix`,!1,`fallback JS`);let f=H(e,!1),p=e.getContext(`2d`),m=f.getContext(`2d`);if(!p||!m)return e;let g=p.getImageData(0,0,l,u).data,_=new Uint8ClampedArray(g.length);for(let e=0;e<u;e+=d)for(let t=0;t<l;t+=d){let r=0,o=0;for(let n=0;n<4;n++)for(let i=0;i<4;i++){let a=Math.max(0,Math.min(l-1,Math.floor(t+(i+.5)*d/4))),s=Math.max(0,Math.min(u-1,Math.floor(e+(n+.5)*d/4))),c=z(a,s,l),f=g[c+3]/255;r+=(.2126*g[c]+.7152*g[c+1]+.0722*g[c+2])/255*f,o+=f}let c=o>1e-5?r/o:1,f=Math.max(0,Math.min(1,(1-c)*i)),p=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],m=Math.floor(t/d)&3,h=f>=(p[(Math.floor(e/d)&3)*4+m]+.5)/16,v=t+d/2,y=e+d/2;for(let r=e;r<Math.min(u,e+d);r++)for(let e=t;e<Math.min(l,t+d);e++){let t=z(e,r,l),i=Math.hypot(e+.5-v,r+.5-y),o=n/2-.5,c=n/2+.5,u=Math.max(0,Math.min(1,(i-o)/Math.max(1e-5,c-o))),d=h?1-u*u*(3-2*u):0;_[t]=Math.round(s[0]+(a[0]-s[0])*d),_[t+1]=Math.round(s[1]+(a[1]-s[1])*d),_[t+2]=Math.round(s[2]+(a[2]-s[2])*d),_[t+3]=g[t+3]}}return m.putImageData(new ImageData(_,l,u),0,0),Z(c)?f:T(f,l,u,c)??f},optionTypes:_C,options:vC,defaults:vC}),wC=()=>({stateBits:null,flipFromBits:null,flipToBits:null,flipProgress:null,stuckMask:null,jitterMap:null,cachedCols:0,cachedRows:0,cachedW:0,cachedH:0,cachedCellSize:0,cachedStuckDotRate:-1,lastFrameIndex:-1}),TC=cr(wC),$=wC(),EC=0x7f4a7c15,ew=[242,194,48],tw=[27,27,27],nw=[16,18,21],rw=e=>{let t=e+0x6d2b79f5|0;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/0xffffffff},iw=e=>Math.max(0,Math.min(1,e)),aw=e=>Math.max(0,Math.min(255,Math.round(e))),ow=(e,t)=>Array.isArray(e)&&e.length>=3?[aw(Number(e[0])),aw(Number(e[1])),aw(Number(e[2]))]:t,sw={cellSize:{type:P,range:[4,24],step:1,default:10,desc:`Size of each physical dot cell`},threshold:{type:P,range:[0,255],step:1,default:128,desc:`Luminance threshold for dot on/off`},hysteresis:{type:P,range:[0,64],step:1,default:12,desc:`Deadband to avoid rapid state chatter near threshold`},maxFlipRate:{type:P,range:[.01,1],step:.01,default:.2,desc:`Max fraction of dots allowed to flip this frame`},responseFrames:{type:P,range:[1,12],step:1,default:3,desc:`Frames a dot takes to mechanically settle after a flip command`},flipPriority:{type:l,options:[{name:`Largest error first`,value:`errorFirst`},{name:`Random`,value:`random`},{name:`Scanline`,value:`scanline`}],default:`errorFirst`,desc:`How the flip budget is allocated when many dots need updates`},dotRoundness:{type:P,range:[0,1],step:.05,default:1,desc:`Circle (1) to rounded-square (0) dot face shape`},gap:{type:P,range:[0,4],step:.5,default:1,desc:`Visible board gap between neighboring dot faces`},onColor:{type:B,default:ew,desc:`Lit/front-face color of active dots`},offColor:{type:B,default:tw,desc:`Unlit/back-face color of inactive dots`},boardColor:{type:B,default:nw,desc:`Panel color visible between dots`},specular:{type:P,range:[0,1],step:.05,default:.2,desc:`Subtle highlight amount on each dot face`},stuckDotRate:{type:P,range:[0,.2],step:.005,default:0,desc:`Fraction of dots that stay stuck and ignore flips`},invert:{type:X,default:!1,desc:`Turn the dots to their lit side where the picture is dark`},jitter:{type:P,range:[0,1],step:.05,default:.1,desc:`Per-dot brightness variation for mechanical realism`}},cw={cellSize:sw.cellSize.default,threshold:sw.threshold.default,hysteresis:sw.hysteresis.default,maxFlipRate:sw.maxFlipRate.default,responseFrames:sw.responseFrames.default,flipPriority:sw.flipPriority.default,dotRoundness:sw.dotRoundness.default,gap:sw.gap.default,onColor:ew,offColor:tw,boardColor:nw,specular:sw.specular.default,stuckDotRate:sw.stuckDotRate.default,invert:sw.invert.default,jitter:sw.jitter.default},lw=(e,t,n)=>{let r=e*t;$.stateBits=new Uint8Array(r),$.flipFromBits=new Uint8Array(r),$.flipToBits=new Uint8Array(r),$.flipProgress=new Float32Array(r),$.stuckMask=new Uint8Array(r),$.jitterMap=new Float32Array(r);for(let e=0;e<r;e++){let t=rw(EC^e*0x9e3779b1),r=rw(EC^e*0x85ebca6b);$.stuckMask[e]=+(t<n),$.jitterMap[e]=r*2-1}$.cachedCols=e,$.cachedRows=t,$.cachedStuckDotRate=n},uw=U({name:`Flip-Dot Display`,func:(e,t=cw)=>{$=TC(t);let n=Math.max(1,Math.round(t.cellSize??cw.cellSize)),r=Number(t.threshold??cw.threshold),i=t._isAnimating===!1,a=i?0:Math.max(0,Number(t.hysteresis??cw.hysteresis)),o=i?1:iw(Number(t.maxFlipRate??cw.maxFlipRate)),s=!!(t.invert??cw.invert),c=i?1:Math.max(1,Math.round(t.responseFrames??cw.responseFrames)),l=t.flipPriority??cw.flipPriority,u=iw(Number(t.dotRoundness??cw.dotRoundness)),d=Math.max(0,Number(t.gap??cw.gap)),f=iw(Number(t.specular??cw.specular)),p=iw(Number(t.stuckDotRate??cw.stuckDotRate)),m=iw(Number(t.jitter??cw.jitter)),h=Number(t._frameIndex??0),g=ow(t.onColor,cw.onColor),_=ow(t.offColor,cw.offColor),v=ow(t.boardColor,cw.boardColor),y=H(e,!1),b=e.getContext(`2d`),x=y.getContext(`2d`);if(!b||!x)return e;let S=e.width,C=e.height,w=b.getImageData(0,0,S,C).data,T=new Uint8ClampedArray(w.length),E=Math.ceil(S/n),D=Math.ceil(C/n),ee=E*D,O=i||h===0&&$.lastFrameIndex>0;$.stateBits&&$.stuckMask&&$.jitterMap&&$.cachedW===S&&$.cachedH===C&&$.cachedCellSize===n&&$.cachedCols===E&&$.cachedRows===D&&$.cachedStuckDotRate===p&&!O||(lw(E,D,p),$.cachedW=S,$.cachedH=C,$.cachedCellSize=n),$.lastFrameIndex=h;let te=[],k=1/c;for(let e=0;e<ee;e++){let t=$.flipProgress[e];if(t<=0)continue;let n=t+k;n>=1?($.stateBits[e]=$.flipToBits[e],$.flipProgress[e]=0):$.flipProgress[e]=n}for(let e=0;e<D;e++){let t=e*n,i=Math.min(C,t+n);for(let o=0;o<E;o++){let c=o*n,u=Math.min(S,c+n),d=o+e*E,f=0,p=0;for(let e=t;e<i;e++)for(let t=c;t<u;t++){let n=z(t,e,S);f+=.2126*w[n]+.7152*w[n+1]+.0722*w[n+2],p++}let m=p>0?f/p:0,g=s?255-m:m,_=$.flipProgress[d]>0?$.flipToBits[d]===1:$.stateBits[d]===1,v=_;if(_?g<r-a&&(v=!1):g>r+a&&(v=!0),!($.flipProgress[d]>0)&&v!==_){let e=l===`random`?rw(EC^h^d*668265261):l===`scanline`?-d:Math.abs(r-g);te.push({idx:d,score:e})}}}if(te.length>0&&o>0){let e=Math.min(te.length,Math.max(1,Math.floor(ee*o)));te.sort((e,t)=>t.score-e.score);for(let t=0;t<e;t++){let e=te[t].idx;$.stuckMask[e]!==1&&($.flipFromBits[e]=$.stateBits[e],$.flipToBits[e]=$.stateBits[e]===1?0:1,$.flipProgress[e]=Math.min(.999,k))}}for(let e=0;e<T.length;e+=4)T[e]=v[0],T[e+1]=v[1],T[e+2]=v[2],T[e+3]=w[e+3];let A=Math.max(1,n-d),j=Math.max(.5,A*.5),M=Math.max(1,Math.ceil(j));for(let e=0;e<D;e++)for(let t=0;t<E;t++){let r=t+e*E,i=t*n+n*.5,a=e*n+n*.5,o=$.flipProgress[r],s=$.stateBits[r],c=1;if(o>0){let e=o*o*(3-2*o);s=$.flipFromBits[r]+($.flipToBits[r]-$.flipFromBits[r])*e,c=1-.35*(1-Math.abs(2*o-1))}let l=_[0]+(g[0]-_[0])*s,d=_[1]+(g[1]-_[1])*s,p=_[2]+(g[2]-_[2])*s,h=1+$.jitterMap[r]*m*.25;for(let e=-M;e<=M;e++){let t=Math.round(a+e);if(!(t<0||t>=C))for(let n=-M;n<=M;n++){let r=Math.round(i+n);if(r<0||r>=S)continue;let a=n/j,o=e/j,s=a*a+o*o,m=Math.max(Math.abs(a),Math.abs(o));if(s*u+m*(1-u)>1)continue;let g=z(r,t,S),_=1-iw(Math.sqrt(s))*.3,v=f*Math.max(0,1-((a+.35)*(a+.35)+(o+.35)*(o+.35))/.2),y=Math.max(0,_+v)*h*c;T[g]=aw(l*y),T[g+1]=aw(d*y),T[g+2]=aw(p*y),T[g+3]=w[g+3]}}}return x.putImageData(new ImageData(T,S,C),0,0),y},optionTypes:sw,options:cw,defaults:cw,description:`Electromechanical split-flap style dot board with hysteresis, flip-rate limits, and subtle mechanical imperfections`,temporal:!0}),dw=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_dotSize;
uniform float u_angleC;   // radians
uniform float u_angleM;
uniform float u_angleY;
uniform float u_angleK;
uniform vec3  u_paperColor; // 0..255

vec4 sourceAt(vec2 p) {
  p = clamp(p, vec2(0.0), u_res - vec2(1.0));
  return texture(u_source, vec2((p.x + 0.5) / u_res.x, 1.0 - (p.y + 0.5) / u_res.y));
}

vec2 rotatePoint(vec2 point, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return vec2(point.x * c + point.y * s, -point.x * s + point.y * c);
}

float separation(vec3 rgb, int channel) {
  float k = 1.0 - max(rgb.r, max(rgb.g, rgb.b));
  if (channel == 3) return k;
  if (k >= 1.0 - 1e-5) return 0.0;
  if (channel == 0) return clamp((1.0 - rgb.r - k) / (1.0 - k), 0.0, 1.0);
  if (channel == 1) return clamp((1.0 - rgb.g - k) / (1.0 - k), 0.0, 1.0);
  return clamp((1.0 - rgb.b - k) / (1.0 - k), 0.0, 1.0);
}

float circularSpotRank(vec2 local) {
  vec2 centred = local / u_dotSize - 0.5;
  float radius = length(centred);
  if (radius <= 0.5) return 3.14159265359 * radius * radius;
  float outsideSegment = radius * radius * acos(clamp(0.5 / radius, 0.0, 1.0))
    - 0.5 * sqrt(max(0.0, radius * radius - 0.25));
  return clamp(3.14159265359 * radius * radius - 4.0 * outsideSegment, 0.0, 1.0);
}

float screenAt(vec2 position, float angle, int channel) {
  vec2 imageCentre = u_res * 0.5;
  vec2 screened = rotatePoint(position - imageCentre, angle);
  vec2 cell = floor(screened / u_dotSize);
  vec2 screenCentre = (cell + 0.5) * u_dotSize;
  vec2 sourceCentre = rotatePoint(screenCentre, -angle) + imageCentre;
  float plateSum = 0.0;
  float alphaSum = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec4 sampleValue = sourceAt(sourceCentre + vec2(x, y) * u_dotSize / 3.0);
    plateSum += separation(sampleValue.rgb, channel) * sampleValue.a;
    alphaSum += sampleValue.a;
  }
  float value = alphaSum > 1e-5 ? plateSum / alphaSum : 0.0;
  if (value <= 0.0) return 0.0;
  if (value >= 1.0) return 1.0;
  float coverage = 0.0;
  for (int sy = 0; sy < 4; sy++) for (int sx = 0; sx < 4; sx++) {
    vec2 subpixel = position + vec2((float(sx) + 0.5) / 4.0 - 0.5, (float(sy) + 0.5) / 4.0 - 0.5);
    vec2 subScreened = rotatePoint(subpixel - imageCentre, angle);
    vec2 local = subScreened - floor(subScreened / u_dotSize) * u_dotSize;
    coverage += step(circularSpotRank(local), value);
  }
  return coverage / 16.0;
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  vec2 position = vec2(jsX + 0.5, jsY + 0.5);
  float cVal = screenAt(position, u_angleC, 0);
  float mVal = screenAt(position, u_angleM, 1);
  float yVal = screenAt(position, u_angleY, 2);
  float kVal = screenAt(position, u_angleK, 3);
  vec3 acc = u_paperColor / 255.0;
  acc *= vec3(1.0 - cVal, 1.0 - mVal, 1.0 - yVal) * (1.0 - kVal);

  vec3 outRgb = floor(clamp(acc, 0.0, 1.0) * 255.0 + 0.5);
  float alpha = texture(u_source, v_uv).a;
  fragColor = vec4(outRgb / 255.0, alpha);
}
`,fw=null,pw=(e,t,n,r,i,a,s,c,l)=>{let u=L();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>fw||={prog:o(e,dw,[`u_source`,`u_res`,`u_dotSize`,`u_angleC`,`u_angleM`,`u_angleY`,`u_angleK`,`u_paperColor`])})(d),m=I(d);q(f,t,n);let h=K(d,`cmykHalftone:source`,t,n);return G(d,h,e),y(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.prog.uniforms.u_source,0),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform1f(p.prog.uniforms.u_dotSize,r),d.uniform1f(p.prog.uniforms.u_angleC,i*Math.PI/180),d.uniform1f(p.prog.uniforms.u_angleM,a*Math.PI/180),d.uniform1f(p.prog.uniforms.u_angleY,s*Math.PI/180),d.uniform1f(p.prog.uniforms.u_angleK,c*Math.PI/180),d.uniform3f(p.prog.uniforms.u_paperColor,l[0],l[1],l[2])},m),V(f,t,n)},mw={dotSize:{type:P,range:[2,20],step:1,default:6,label:`Screen pitch`,desc:`Screen spacing (cell pitch) in pixels`},angleC:{type:P,range:[0,180],step:5,default:15,desc:`Cyan screen angle in degrees`},angleM:{type:P,range:[0,180],step:5,default:75,desc:`Magenta screen angle in degrees`},angleY:{type:P,range:[0,180],step:5,default:0,desc:`Yellow screen angle in degrees`},angleK:{type:P,range:[0,180],step:5,default:45,desc:`Black (key) screen angle in degrees`},paperColor:{type:B,default:[255,250,245],desc:`Background paper color`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},hw={dotSize:mw.dotSize.default,angleC:mw.angleC.default,angleM:mw.angleM.default,angleY:mw.angleY.default,angleK:mw.angleK.default,paperColor:mw.paperColor.default,palette:{...mw.palette.default,options:{levels:256}}},gw=(e,t,n,r)=>{let i=typeof e==`number`?e:NaN;return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},_w=U({name:`CMYK Halftone`,func:(e,t=hw)=>{let n=Math.round(gw(t.dotSize,hw.dotSize,2,20)),r=gw(t.angleC,hw.angleC,0,180),i=gw(t.angleM,hw.angleM,0,180),a=gw(t.angleY,hw.angleY,0,180),o=gw(t.angleK,hw.angleK,0,180),s=((e,t)=>Array.isArray(e)&&e.length>=3&&e.slice(0,3).every(e=>typeof e==`number`&&Number.isFinite(e))?e.slice(0,3).map(e=>Math.max(0,Math.min(255,e))):t)(t.paperColor,hw.paperColor),c=t.palette??hw.palette,l=e.width,u=e.height,d=pw(e,l,u,n,r,i,a,o,[s[0],s[1],s[2]]);if(!d)return e;let f=Z(c),p=f?d:T(d,l,u,c);return J(`CMYK Halftone`,`WebGL2`,`dotSize=${n}${f?``:`+palettePass`}`),p??e},optionTypes:mw,options:hw,defaults:hw,requiresGL:!0}),vw={noiseAmount:{type:P,range:[0,1],step:.01,default:.5,desc:`Intensity of per-pixel random static noise`},barHeight:{type:P,range:[1,100],step:1,default:20,desc:`Height of horizontal noise bars in pixels`},barIntensity:{type:P,range:[0,1],step:.05,default:.6,desc:`Extra snow energy inside horizontal noise bands`},verticalHold:{type:P,range:[0,50],step:1,default:0,desc:`Vertical rolling/shifting of the image per frame`},ghosting:{type:P,range:[0,1],step:.05,default:.3,desc:`Strength of delayed multipath ghost echoes`},ghostDelay:{type:P,range:[1,60],step:1,default:10,desc:`Horizontal delay (px) of the first ghost echo`},color:{type:X,default:!1,desc:`Use color noise instead of monochrome`},persistence:{type:P,range:[0,.5],step:.05,default:0,desc:`Blend previous frame's noise — bright dots linger like real CRT static`},animSpeed:{type:P,rate:!0,range:[1,30],step:1,default:15,desc:`How often to redraw an animated still`},animate:{type:vr,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},yw={noiseAmount:vw.noiseAmount.default,barHeight:vw.barHeight.default,barIntensity:vw.barIntensity.default,verticalHold:vw.verticalHold.default,ghosting:vw.ghosting.default,ghostDelay:vw.ghostDelay.default,color:vw.color.default,persistence:vw.persistence.default,animSpeed:vw.animSpeed.default,palette:{...vw.palette.default,options:{levels:256}}},bw=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},xw=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_prev;
uniform vec2  u_res;
uniform int   u_hasPrev;
uniform float u_noiseAmount;
uniform float u_barHeight;
uniform float u_barIntensity;
uniform int   u_vShift;
uniform float u_ghosting;
uniform float u_ghostDelay;
uniform int   u_color;
uniform float u_persistence;
uniform float u_seed;
uniform float u_frameIndex;
uniform float u_levels;

float hash(vec2 p, float s) {
  vec3 q = fract(p.xyx * 0.1031 + s);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

vec4 samplePx4(float sx, float sy) {
  float cx = clamp(floor(sx), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy), 0.0, u_res.y - 1.0);
  vec2 uv = vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y);
  return texture(u_source, uv);
}

vec3 samplePx(float sx, float sy) {
  return samplePx4(sx, sy).rgb;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float srcY = mod(y - float(u_vShift), u_res.y);
  if (srcY < 0.0) srcY += u_res.y;

  vec4 baseS = samplePx4(x, srcY);
  vec3 c = baseS.rgb;
  float outA = baseS.a;   // preserve source alpha (out.a = src.a)

  // Multipath ghosting: a few attenuated, delay-shifted full-RGB echoes.
  if (u_ghosting > 0.0) {
    float delay = max(u_ghostDelay, 1.0);
    float g1 = u_ghosting * 0.5;
    float g2 = u_ghosting * 0.25;
    float g3 = u_ghosting * 0.125;
    vec3 e1 = samplePx(x - delay,       srcY);
    vec3 e2 = samplePx(x - delay * 2.0, srcY);
    vec3 e3 = samplePx(x - delay * 3.0, srcY);
    c = c * (1.0 - (g1 + g2 + g3)) + e1 * g1 + e2 * g2 + e3 * g3;
  }

  // Noise bands: drifting horizontal bands of ELEVATED per-pixel snow variance
  // (not a DC luminance offset). Band pattern scrolls over frames.
  float barDrift = u_frameIndex * 1.5;
  float barId = floor((y + barDrift) / max(u_barHeight, 1.0));
  float barA = clamp((hash(vec2(barId, 7.0), 1.0) - 0.6) / 0.4, 0.0, 1.0);
  float amp = u_noiseAmount + u_barIntensity * barA;

  if (amp > 0.0) {
    if (u_color == 1) {
      // Parts of one, as the hash drops whole numbers.
      float nr = (hash(vec2(x, y), u_seed + 0.17) - 0.5) * amp * 2.0;
      float ng = (hash(vec2(x, y), u_seed + 0.43) - 0.5) * amp * 2.0;
      float nb = (hash(vec2(x, y), u_seed + 0.71) - 0.5) * amp * 2.0;
      c += vec3(nr, ng, nb);
    } else {
      float n = (hash(vec2(x, y), u_seed) - 0.5) * amp * 2.0;
      c += vec3(n);
    }
  }

  vec3 rgb = clamp(c, 0.0, 1.0);

  if (u_persistence > 0.0 && u_hasPrev == 1) {
    vec4 prev = texture(u_prev, vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y));
    rgb = rgb * (1.0 - u_persistence) + prev.rgb * u_persistence;
  }

  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, outA);
}
`,Sw=null,Cw=(e,t,n,r)=>{if(t.prevTex&&t.w===n&&t.h===r)return t.prevTex;t.prevTex&&e.deleteTexture(t.prevTex);let i=e.createTexture();return i?(e.bindTexture(e.TEXTURE_2D,i),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,n,r,0,e.RGBA,e.UNSIGNED_BYTE,null),t.prevTex=i,t.prevBuf=null,t.w=n,t.h=r,i):null},ww=U({history:{prevOutput:!0},name:`Analog Static`,func:(e,t=yw)=>{let n=W(t.noiseAmount,yw.noiseAmount,0,1),r=W(t.barHeight,yw.barHeight,1,100,!0),i=W(t.barIntensity,yw.barIntensity,0,1),a=W(t.verticalHold,yw.verticalHold,0,50),s=W(t.ghosting,yw.ghosting,0,1),c=W(t.ghostDelay,yw.ghostDelay,1,60,!0),l=dt(t.color,yw.color),u=W(t.persistence,yw.persistence,0,.5),d=mt(t.palette,yw.palette),f=W(t._frameIndex,0,0,2**53-1,!0),p=t._prevOutput??null,m=e.width,g=e.height,_=Math.round(a*Math.sin(f*.3));if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:a,canvas:h}=t,v=(e=>Sw||={prog:o(e,xw,[`u_source`,`u_prev`,`u_res`,`u_hasPrev`,`u_noiseAmount`,`u_barHeight`,`u_barIntensity`,`u_vShift`,`u_ghosting`,`u_ghostDelay`,`u_color`,`u_persistence`,`u_seed`,`u_frameIndex`,`u_levels`]),prevTex:null,prevBuf:null,w:0,h:0})(a),b=I(a);q(h,m,g);let x=K(a,`analogStatic:source`,m,g);G(a,x,e);let S=Cw(a,v,m,g),C=!!(p&&S&&p.length===m*g*4);C&&S&&p&&(v.prevBuf&&v.prevBuf.length===p.length||(v.prevBuf=new Uint8ClampedArray(p.length)),v.prevBuf.set(p),a.bindTexture(a.TEXTURE_2D,S),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!0),a.texSubImage2D(a.TEXTURE_2D,0,0,0,m,g,a.RGBA,a.UNSIGNED_BYTE,v.prevBuf)),y(a,null,m,g,v.prog,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,x.tex),a.uniform1i(v.prog.uniforms.u_source,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,S),a.uniform1i(v.prog.uniforms.u_prev,1),a.uniform2f(v.prog.uniforms.u_res,m,g),a.uniform1i(v.prog.uniforms.u_hasPrev,+!!C),a.uniform1f(v.prog.uniforms.u_noiseAmount,n),a.uniform1f(v.prog.uniforms.u_barHeight,Math.max(1,r)),a.uniform1f(v.prog.uniforms.u_barIntensity,i),a.uniform1i(v.prog.uniforms.u_vShift,_),a.uniform1f(v.prog.uniforms.u_ghosting,s),a.uniform1f(v.prog.uniforms.u_ghostDelay,Math.max(1,c)),a.uniform1i(v.prog.uniforms.u_color,+!!l),a.uniform1f(v.prog.uniforms.u_persistence,u),a.uniform1f(v.prog.uniforms.u_seed,(f*7919+31337)%1e6*.001),a.uniform1f(v.prog.uniforms.u_frameIndex,f);let e=Z(d),t=d.options;a.uniform1f(v.prog.uniforms.u_levels,e?t?.levels??256:256)},b);let w=V(h,m,g);if(w){let e=Z(d),t=e?w:T(w,m,g,d);if(t)return J(`Analog Static`,`WebGL2`,`noise=${n}${e?``:`+palettePass`}`),t}}}h(`Analog Static`,!1,`fallback JS`);let v=H(e,!1),b=e.getContext(`2d`),x=v.getContext(`2d`);if(!b||!x)return e;let S=b.getImageData(0,0,m,g).data,C=new Uint8ClampedArray(S.length),w=bw(f*7919+31337),E=Math.max(1,r),D=f*1.5,ee=new Float32Array(g);for(let e=0;e<g;e++){let t=Math.floor((e+D)/E),n=bw(Math.imul(t,0x9e3779b1)),r=Math.max(0,Math.min(1,(n()-.6)/.4));ee[e]=i*r}let O=s*.5,te=s*.25,A=s*.125,j=1-(O+te+A),ne=u>0&&!!p&&p.length===S.length,N=1-u;for(let e=0;e<g;e++){let t=((e-_)%g+g)%g,r=n+ee[e];for(let n=0;n<m;n++){let i=z(n,t,m),a=z(n,e,m),o=S[i],f=S[i+1],h=S[i+2];if(s>0){let e=z(Math.max(0,n-c),t,m),r=z(Math.max(0,n-c*2),t,m),i=z(Math.max(0,n-c*3),t,m);o=Math.round(o*j+S[e]*O+S[r]*te+S[i]*A),f=Math.round(f*j+S[e+1]*O+S[r+1]*te+S[i+1]*A),h=Math.round(h*j+S[e+2]*O+S[r+2]*te+S[i+2]*A)}if(r>0){if(l)o=Math.max(0,Math.min(255,Math.round(o+(w()-.5)*r*510))),f=Math.max(0,Math.min(255,Math.round(f+(w()-.5)*r*510))),h=Math.max(0,Math.min(255,Math.round(h+(w()-.5)*r*510)));else{let e=(w()-.5)*r*510;o=Math.max(0,Math.min(255,Math.round(o+e))),f=Math.max(0,Math.min(255,Math.round(f+e))),h=Math.max(0,Math.min(255,Math.round(h+e)))}}ne&&(o=Math.round(o*N+p[a]*u),f=Math.round(f*N+p[a+1]*u),h=Math.round(h*N+p[a+2]*u));let g=M(d,k(o,f,h,255),d.options,!1);gn(C,a,g[0],g[1],g[2],S[i+3])}}return x.putImageData(new ImageData(C,m,g),0,0),v},optionTypes:vw,options:yw,defaults:yw,temporal:!0});hr(()=>{Sw=null});var Tw=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec3 u_levels;   // R, G, B quantization levels

float quantize(float v, float levels) {
  float step255 = 255.0 / (levels - 1.0);
  float byte = v * 255.0;
  float q = floor(byte / step255 + 0.5) * step255;
  return floor(q + 0.5) / 255.0;
}

void main() {
  vec4 c = texture(u_source, v_uv);
  fragColor = vec4(
    quantize(c.r, u_levels.x),
    quantize(c.g, u_levels.y),
    quantize(c.b, u_levels.z),
    c.a
  );
}
`,Ew=null,eT=(e,t,n,r,i,a)=>{let s=L();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>Ew||={prog:o(e,Tw,[`u_source`,`u_levels`])})(c),d=I(c);q(l,t,n);let f=K(c,`chromaticPosterize:source`,t,n);return G(c,f,e),y(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.prog.uniforms.u_source,0),c.uniform3f(u.prog.uniforms.u_levels,r,i,a)},d),V(l,t,n)},tT={levelsR:{type:P,range:[2,32],step:1,default:4,desc:`Quantization levels for red channel`},levelsG:{type:P,range:[2,32],step:1,default:8,desc:`Quantization levels for green channel`},levelsB:{type:P,range:[2,32],step:1,default:3,desc:`Quantization levels for blue channel`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},nT={levelsR:tT.levelsR.default,levelsG:tT.levelsG.default,levelsB:tT.levelsB.default,palette:{...tT.palette.default,options:{levels:256}}},rT=U({name:`Chromatic Posterize`,func:(e,t=nT)=>{let{levelsR:n,levelsG:r,levelsB:i,palette:a}=t,o=e.width,s=e.height,c=eT(e,o,s,n,r,i);if(!c)return e;let l=Z(a),u=l?c:T(c,o,s,a);return J(`Chromatic Posterize`,`WebGL2`,`R=${n} G=${r} B=${i}${l?``:`+palettePass`}`),u??e},optionTypes:tT,options:nT,defaults:nT,requiresGL:!0}),iT={MULTIPLY:`MULTIPLY`,SCREEN:`SCREEN`,OVERLAY:`OVERLAY`,SOFT_LIGHT:`SOFT_LIGHT`,HARD_LIGHT:`HARD_LIGHT`,DIFFERENCE:`DIFFERENCE`,EXCLUSION:`EXCLUSION`},aT={MULTIPLY:0,SCREEN:1,OVERLAY:2,SOFT_LIGHT:3,HARD_LIGHT:4,DIFFERENCE:5,EXCLUSION:6},oT={mode:{type:l,options:[{name:`Multiply`,value:iT.MULTIPLY,desc:`Darkens. White has no effect.`},{name:`Screen`,value:iT.SCREEN,desc:`Lightens. Black has no effect.`},{name:`Overlay`,value:iT.OVERLAY,desc:`Darkens darks and lightens lights, for more contrast.`},{name:`Soft Light`,value:iT.SOFT_LIGHT,desc:`A gentler Overlay.`},{name:`Hard Light`,value:iT.HARD_LIGHT,desc:`Like Overlay, but led by the blend color.`},{name:`Difference`,value:iT.DIFFERENCE,desc:`Subtracts one from the other. White inverts.`},{name:`Exclusion`,value:iT.EXCLUSION,desc:`Like Difference, with less contrast.`}],default:iT.MULTIPLY,desc:`Blend mode used to combine the color with the image`},color:{type:B,default:[200,150,100],desc:`Solid color to blend with the image`},opacity:{type:P,range:[0,1],step:.05,default:.5,desc:`Mix amount between original (0) and blended result (1)`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},sT={mode:oT.mode.default,color:oT.color.default,opacity:oT.opacity.default,palette:{...oT.palette.default,options:{levels:256}}},cT=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec3  u_color;      // 0..1
uniform int   u_mode;       // 0 MUL..6 EXCL
uniform float u_opacity;
uniform float u_levels;

vec3 blendAll(vec3 a, vec3 b, int mode) {
  if (mode == 0) return a * b;                          // MULTIPLY
  if (mode == 1) return vec3(1.0) - (vec3(1.0) - a) * (vec3(1.0) - b); // SCREEN
  if (mode == 2) return mix(                            // OVERLAY
    2.0 * a * b,
    vec3(1.0) - 2.0 * (vec3(1.0) - a) * (vec3(1.0) - b),
    step(vec3(0.5), a));
  if (mode == 3) {                                      // SOFT_LIGHT
    vec3 lo = a - (vec3(1.0) - 2.0 * b) * a * (vec3(1.0) - a);
    vec3 hi = a + (2.0 * b - vec3(1.0)) * (sqrt(a) - a);
    return mix(lo, hi, step(vec3(0.5), b));
  }
  if (mode == 4) return mix(                            // HARD_LIGHT
    2.0 * a * b,
    vec3(1.0) - 2.0 * (vec3(1.0) - a) * (vec3(1.0) - b),
    step(vec3(0.5), b));
  if (mode == 5) return abs(a - b);                     // DIFFERENCE
  return a + b - 2.0 * a * b;                           // EXCLUSION
}

void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 blended = clamp(blendAll(c.rgb, u_color, u_mode), 0.0, 1.0);
  vec3 rgb = mix(c.rgb, blended, u_opacity);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), c.a);
}
`,lT=null,uT=(e,t,n)=>{let r=e/255,i=t/255,a;switch(n){case iT.MULTIPLY:a=r*i;break;case iT.SCREEN:a=1-(1-r)*(1-i);break;case iT.OVERLAY:a=r<.5?2*r*i:1-2*(1-r)*(1-i);break;case iT.SOFT_LIGHT:a=i<.5?r-(1-2*i)*r*(1-r):r+(2*i-1)*(Math.sqrt(r)-r);break;case iT.HARD_LIGHT:a=i<.5?2*r*i:1-2*(1-r)*(1-i);break;case iT.DIFFERENCE:a=Math.abs(r-i);break;case iT.EXCLUSION:a=r+i-2*r*i;break;default:a=r}return Math.round(Math.max(0,Math.min(1,a))*255)},dT=U({name:`Blend`,func:(e,t=sT)=>{let{mode:n,color:r,opacity:i,palette:a}=t,s=e.width,c=e.height;if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:l,canvas:u}=t,d=(e=>lT||={blend:o(e,cT,[`u_source`,`u_color`,`u_mode`,`u_opacity`,`u_levels`])})(l),f=I(l);q(u,s,c);let p=K(l,`blend:source`,s,c);G(l,p,e),y(l,null,s,c,d.blend,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.blend.uniforms.u_source,0),l.uniform3f(d.blend.uniforms.u_color,r[0]/255,r[1]/255,r[2]/255),l.uniform1i(d.blend.uniforms.u_mode,aT[n]??0),l.uniform1f(d.blend.uniforms.u_opacity,i);let e=Z(a),t=a.options;l.uniform1f(d.blend.uniforms.u_levels,e?t?.levels??256:256)},f);let m=V(u,s,c);if(m){let e=Z(a),t=e?m:T(m,s,c,a);if(t)return J(`Blend`,`WebGL2`,`${n}${e?``:`+palettePass`}`),t}}}h(`Blend`,!1,`fallback JS`);let l=H(e,!1),u=e.getContext(`2d`),d=l.getContext(`2d`);if(!u||!d)return e;let f=u.getImageData(0,0,s,c).data,p=new Uint8ClampedArray(f.length);for(let e=0;e<c;e++)for(let t=0;t<s;t++){let o=z(t,e,s),c=uT(f[o],r[0],n),l=uT(f[o+1],r[1],n),u=uT(f[o+2],r[2],n),d=Math.round(f[o]+(c-f[o])*i),m=Math.round(f[o+1]+(l-f[o+1])*i),h=Math.round(f[o+2]+(u-f[o+2])*i),g=M(a,k(d,m,h,f[o+3]),a.options,!1);gn(p,o,g[0],g[1],g[2],f[o+3])}return d.putImageData(new ImageData(p,s,c),0,0),l},optionTypes:oT,options:sT,defaults:sT}),fT=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_type;        // 0 = Mandelbrot, 1 = Julia
uniform int   u_colorSource; // 0 = image, 1 = palette hue
uniform float u_zoom;
uniform vec2  u_centre;
uniform int   u_iterations;
uniform vec2  u_julia;

vec3 hslToRgb(float hue, float sat, float lit) {
  float c = (1.0 - abs(2.0 * lit - 1.0)) * sat;
  float hh = mod(mod(hue, 360.0) + 360.0, 360.0);
  float xc = c * (1.0 - abs(mod(hh / 60.0, 2.0) - 1.0));
  float m = lit - c * 0.5;
  vec3 rgb;
  if (hh < 60.0)       rgb = vec3(c, xc, 0.0);
  else if (hh < 120.0) rgb = vec3(xc, c, 0.0);
  else if (hh < 180.0) rgb = vec3(0.0, c, xc);
  else if (hh < 240.0) rgb = vec3(0.0, xc, c);
  else if (hh < 300.0) rgb = vec3(xc, 0.0, c);
  else                 rgb = vec3(c, 0.0, xc);
  return floor((rgb + vec3(m)) * 255.0 + 0.5);
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  float aspect = u_res.x / u_res.y;
  float rangeX = 3.0 / u_zoom;
  float rangeY = rangeX / aspect;

  float x0 = u_centre.x + (jsX / u_res.x - 0.5) * rangeX;
  float y0 = u_centre.y + (jsY / u_res.y - 0.5) * rangeY;

  float zr, zi, cr, ci;
  if (u_type == 1) {
    zr = x0; zi = y0;
    cr = u_julia.x; ci = u_julia.y;
  } else {
    zr = 0.0; zi = 0.0;
    cr = x0; ci = y0;
  }

  int iter = 0;
  for (int i = 0; i < 500; i++) {
    if (i >= u_iterations) break;
    // Far beyond 2, where the smooth count below no longer shows its steps.
    if (zr * zr + zi * zi >= 65536.0) break;
    float tmp = zr * zr - zi * zi + cr;
    zi = 2.0 * zr * zi + ci;
    zr = tmp;
    iter = i + 1;
  }

  vec3 outRgb;
  if (iter == u_iterations) {
    outRgb = vec3(0.0);
  } else {
    float mag = sqrt(zr * zr + zi * zi);
    float t = (float(iter) + 1.0 - log2(log2(mag))) / float(u_iterations);
    if (u_colorSource == 0) {
      float srcX = mod(floor(t * u_res.x), u_res.x);
      float srcY = mod(floor(t * u_res.y), u_res.y);
      outRgb = texture(u_source, vec2((srcX + 0.5) / u_res.x, 1.0 - (srcY + 0.5) / u_res.y)).rgb * 255.0;
    } else {
      outRgb = hslToRgb(t * 360.0 * 3.0, 0.9, 0.5);
    }
  }

  fragColor = vec4(clamp(outRgb, 0.0, 255.0) / 255.0, 1.0);
}
`,pT=null,mT=(e,t,n,r,i,a,s,c,l,u,d)=>{let f=L();if(!f)return null;let{gl:p,canvas:m}=f,h=(e=>pT||={prog:o(e,fT,[`u_source`,`u_res`,`u_type`,`u_colorSource`,`u_zoom`,`u_centre`,`u_iterations`,`u_julia`])})(p),g=I(p);q(m,t,n);let _=K(p,`fractal:source`,t,n);return G(p,_,e),y(p,null,t,n,h.prog,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,_.tex),p.uniform1i(h.prog.uniforms.u_source,0),p.uniform2f(h.prog.uniforms.u_res,t,n),p.uniform1i(h.prog.uniforms.u_type,+!!r),p.uniform1i(h.prog.uniforms.u_colorSource,+!i),p.uniform1f(h.prog.uniforms.u_zoom,a),p.uniform2f(h.prog.uniforms.u_centre,s,c),p.uniform1i(h.prog.uniforms.u_iterations,Math.max(1,Math.min(500,Math.round(l)))),p.uniform2f(h.prog.uniforms.u_julia,u,d)},g),V(m,t,n)},hT={MANDELBROT:`MANDELBROT`,JULIA:`JULIA`},gT={PALETTE:`PALETTE`,IMAGE:`IMAGE`},_T={type:{type:l,options:[{name:`Mandelbrot`,value:hT.MANDELBROT},{name:`Julia`,value:hT.JULIA}],default:hT.MANDELBROT,desc:`Fractal set to render`},zoom:{type:P,range:[.1,50],step:.1,default:1,desc:`Zoom level into the fractal`},centerX:{type:P,range:[-2.5,2.5],step:.01,default:-.5,desc:`Horizontal center in complex plane`},centerY:{type:P,range:[-2,2],step:.01,default:0,desc:`Vertical center in complex plane`},iterations:{type:P,range:[10,500],step:10,default:100,desc:`Max escape iterations — more = finer detail`},juliaR:{type:P,range:[-2,2],step:.01,default:-.7,desc:`Julia set real component (c.r)`},juliaI:{type:P,range:[-2,2],step:.01,default:.27,desc:`Julia set imaginary component (c.i)`},colorSource:{type:l,options:[{name:`Palette`,value:gT.PALETTE},{name:`Image`,value:gT.IMAGE}],default:gT.IMAGE,desc:`Color fractal from palette or source image`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},vT={type:_T.type.default,zoom:_T.zoom.default,centerX:_T.centerX.default,centerY:_T.centerY.default,iterations:_T.iterations.default,juliaR:_T.juliaR.default,juliaI:_T.juliaI.default,colorSource:_T.colorSource.default,palette:{..._T.palette.default,options:{levels:256}}},yT=U({name:`Fractal`,func:(e,t=vT)=>{let{type:n,zoom:r,centerX:i,centerY:a,iterations:o,juliaR:s,juliaI:c,colorSource:l,palette:u}=t,d=e.width,f=e.height,p=mT(e,d,f,n===hT.JULIA,l===gT.IMAGE,r,i,a,o,s,c);if(!p)return e;let m=Z(u),h=m?p:T(p,d,f,u);return J(`Fractal`,`WebGL2`,`type=${n} iter=${o}${m?``:`+palettePass`}`),h??e},optionTypes:_T,options:vT,defaults:vT,requiresGL:!0}),bT={amount:{type:P,range:[0,1],step:.01,default:.4,desc:`RMS-like density fluctuation strength — strongest in middle tones`},size:{type:P,range:[1,4],step:.5,default:1,desc:`Diameter of smoothly correlated grain clusters in output pixels`},monochrome:{type:X,default:!0,desc:`Use one silver-like density field; off adds partially correlated color-layer dye clouds`},animSpeed:{type:P,rate:!0,range:[1,30],step:1,default:15,desc:`Frame rate for moving motion-picture grain`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Animate independent grain exposure for each motion-picture frame`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)}},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},xT={amount:bT.amount.default,size:bT.size.default,monochrome:bT.monochrome.default,animSpeed:bT.animSpeed.default,palette:{...bT.palette.default,options:{levels:256}}},ST=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_amount;
uniform float u_size;
uniform int   u_monochrome;
uniform float u_seed;
uniform float u_levels;

float hash(vec2 p, float s) {
  p = fract(p * vec2(443.897, 441.423) + s);
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

float vnoise(vec2 p, float seed) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  vec2 smoothF = f * f * (3.0 - 2.0 * f);
  float a = hash(cell, seed);
  float b = hash(cell + vec2(1.0, 0.0), seed);
  float c = hash(cell + vec2(0.0, 1.0), seed);
  float d = hash(cell + vec2(1.0, 1.0), seed);
  return mix(mix(a, b, smoothF.x), mix(c, d, smoothF.x), smoothF.y);
}

float densityNoise(vec2 p, float seed) {
  float sum = vnoise(p, seed)
            + vnoise(p + vec2(19.1, 7.3), seed + 11.0)
            + vnoise(p + vec2(3.7, 29.9), seed + 29.0)
            + vnoise(p + vec2(41.3, 17.7), seed + 47.0);
  return (sum - 2.0) * 0.5;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 c = texture(u_source, suv);

  vec2 grainCoord = vec2(x, y) / max(u_size, 1.0);
  float luma = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
  float envelope = 0.2 + 0.8 * sqrt(max(0.0, 4.0 * luma * (1.0 - luma)));
  float amplitude = u_amount * 0.25 * envelope;

  vec3 noise;
  if (u_monochrome == 1) {
    float n = densityNoise(grainCoord, u_seed) * amplitude;
    noise = vec3(n);
  } else {
    float shared = densityNoise(grainCoord, u_seed);
    noise = vec3(
      mix(shared, densityNoise(grainCoord, u_seed + 101.0), 0.35),
      mix(shared, densityNoise(grainCoord, u_seed + 211.0), 0.35),
      mix(shared, densityNoise(grainCoord, u_seed + 307.0), 0.35)
    ) * amplitude;
  }

  vec3 rgb = clamp(c.rgb + noise, 0.0, 1.0);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, c.a);
}
`,CT=null,wT=U({name:`Film Grain`,func:(e,t=xT)=>{let{amount:n=xT.amount,size:r=xT.size,monochrome:i=xT.monochrome,palette:a=xT.palette}=t,s=t._frameIndex??0,c=e.width,l=e.height;if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:u,canvas:d}=t,f=(e=>CT||={fg:o(e,ST,[`u_source`,`u_res`,`u_amount`,`u_size`,`u_monochrome`,`u_seed`,`u_levels`])})(u),p=I(u);q(d,c,l);let m=K(u,`filmGrain:source`,c,l);G(u,m,e),y(u,null,c,l,f.fg,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.fg.uniforms.u_source,0),u.uniform2f(f.fg.uniforms.u_res,c,l),u.uniform1f(f.fg.uniforms.u_amount,n),u.uniform1f(f.fg.uniforms.u_size,r),u.uniform1i(f.fg.uniforms.u_monochrome,+!!i),u.uniform1f(f.fg.uniforms.u_seed,s*7919%1e6*.001);let e=Z(a),t=a.options;u.uniform1f(f.fg.uniforms.u_levels,e?t?.levels??256:256)},p);let h=V(d,c,l);if(h){let e=Z(a),t=e?h:T(h,c,l,a);if(t)return J(`Film Grain`,`WebGL2`,`amount=${n} size=${r}${e?``:`+palettePass`}`),t}}}h(`Film Grain`,!1,`fallback JS`);let u=H(e,!1),d=e.getContext(`2d`),f=u.getContext(`2d`);if(!d||!f)return e;let p=d.getImageData(0,0,c,l).data,m=new Uint8ClampedArray(p.length);for(let e=0;e<l;e++)for(let t=0;t<c;t++){let o=z(t,e,c),l=t/Math.max(r,1),u=e/Math.max(r,1),d=s*7919,f=o2((.2126*p[o]+.7152*p[o+1]+.0722*p[o+2])/255,n)*255,h=u2(l,u,d),g,_,v;if(i){let e=h*f;g=e,_=e,v=e}else g=(h*.65+u2(l,u,d+101)*.35)*f,_=(h*.65+u2(l,u,d+211)*.35)*f,v=(h*.65+u2(l,u,d+307)*.35)*f;let y=Math.max(0,Math.min(255,Math.round(p[o]+g))),b=Math.max(0,Math.min(255,Math.round(p[o+1]+_))),x=Math.max(0,Math.min(255,Math.round(p[o+2]+v))),S=M(a,k(y,b,x,p[o+3]),a.options,!1);gn(m,o,S[0],S[1],S[2],p[o+3])}return f.putImageData(new ImageData(m,c,l),0,0),u},optionTypes:bT,options:xT,defaults:xT,description:`Density-aware film granularity with smooth random dye-cloud clusters, correlated color layers, and optional per-frame motion`,temporal:!0}),TT=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_threshold;

float lumAt(float x, float y) {
  x = clamp(x, 0.0, u_res.x - 1.0);
  y = clamp(y, 0.0, u_res.y - 1.0);
  vec3 c = texture(u_source, (vec2(x, y) + 0.5) / u_res).rgb * 255.0;
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = floor(px.y);

  // Border pixels stay at 0 (JS only computes y=1..H-2, x=1..W-2).
  if (x < 1.0 || y < 1.0 || x > u_res.x - 2.0 || y > u_res.y - 2.0) {
    fragColor = vec4(0.0, texture(u_source, v_uv).a, 0.0, 1.0);
    return;
  }

  float tl = lumAt(x - 1.0, y - 1.0);
  float tc = lumAt(x,        y - 1.0);
  float tr = lumAt(x + 1.0,  y - 1.0);
  float ml = lumAt(x - 1.0,  y);
  float mr = lumAt(x + 1.0,  y);
  float bl = lumAt(x - 1.0,  y + 1.0);
  float bc = lumAt(x,        y + 1.0);
  float br = lumAt(x + 1.0,  y + 1.0);
  float gx = -tl - 2.0 * ml - bl + tr + 2.0 * mr + br;
  float gy = -tl - 2.0 * tc - tr + bl + 2.0 * bc + br;
  float mag = sqrt(gx * gx + gy * gy);

  float edge = mag > u_threshold ? min(1.0, mag / 255.0) : 0.0;
  fragColor = vec4(edge, texture(u_source, v_uv).a, 0.0, 1.0);
}
`,ET=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_res;
uniform int   u_radius;
uniform float u_sigma;

void main() {
  float sum = 0.0;
  float wsum = 0.0;
  float tss = 2.0 * u_sigma * u_sigma;
  vec2 px = v_uv * u_res;
  float y = floor(px.y);
  for (int k = -u_radius; k <= 16; k++) {
    if (k > u_radius) break;
    float fk = float(k);
    float w = exp(-(fk * fk) / tss);
    float nx = clamp(floor(px.x) + fk, 0.0, u_res.x - 1.0);
    sum += texture(u_input, (vec2(nx, y) + 0.5) / u_res).r * w;
    wsum += w;
  }
  fragColor = vec4(sum / wsum, 0.0, 0.0, 1.0);
}
`,eE=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_edgeOrig;  // pass 1 result
uniform sampler2D u_edgeBlurH; // pass 2 result (H-blurred)
uniform vec2  u_res;
uniform int   u_radius;
uniform float u_sigma;
uniform vec3  u_bg;            // 0..255
uniform vec3  u_edge;          // 0..255
uniform float u_levels;

void main() {
  float sum = 0.0;
  float wsum = 0.0;
  float tss = 2.0 * u_sigma * u_sigma;
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  for (int k = -u_radius; k <= 16; k++) {
    if (k > u_radius) break;
    float fk = float(k);
    float w = exp(-(fk * fk) / tss);
    float ny = clamp(floor(px.y) + fk, 0.0, u_res.y - 1.0);
    sum += texture(u_edgeBlurH, (vec2(x, ny) + 0.5) / u_res).r * w;
    wsum += w;
  }
  float vblur = u_radius > 0 ? sum / wsum : 0.0;
  vec2 kept = texture(u_edgeOrig, (vec2(x, floor(px.y)) + 0.5) / u_res).rg;
  float orig = kept.r;
  float t = min(1.0, max(orig, u_radius > 0 ? vblur : orig));

  vec3 c = u_bg + (u_edge - u_bg) * t;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    c = floor(c / 255.0 * q + 0.5) / q * 255.0;
  }
  fragColor = vec4(c / 255.0, kept.g);
}
`,tE=null,nE=(e,t,n,r,i,a,s,c)=>{let l=L();if(!l)return null;let{gl:u,canvas:d}=l,f=(e=>tE||={detect:o(e,TT,[`u_source`,`u_res`,`u_threshold`]),blurH:o(e,ET,[`u_input`,`u_res`,`u_radius`,`u_sigma`]),final:o(e,eE,[`u_edgeOrig`,`u_edgeBlurH`,`u_res`,`u_radius`,`u_sigma`,`u_bg`,`u_edge`,`u_levels`])})(u),p=I(u),m=Math.max(1e-4,i),h=i>0?Math.min(16,Math.ceil(m*2)):0;q(d,t,n);let g=K(u,`edgeGlow:source`,t,n);G(u,g,e);let _=K(u,`edgeGlow:edge`,t,n),v=K(u,`edgeGlow:edgeH`,t,n);return y(u,_,t,n,f.detect,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,g.tex),u.uniform1i(f.detect.uniforms.u_source,0),u.uniform2f(f.detect.uniforms.u_res,t,n),u.uniform1f(f.detect.uniforms.u_threshold,r)},p),h>0&&y(u,v,t,n,f.blurH,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,_.tex),u.uniform1i(f.blurH.uniforms.u_input,0),u.uniform2f(f.blurH.uniforms.u_res,t,n),u.uniform1i(f.blurH.uniforms.u_radius,h),u.uniform1f(f.blurH.uniforms.u_sigma,m)},p),y(u,null,t,n,f.final,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,_.tex),u.uniform1i(f.final.uniforms.u_edgeOrig,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,(h>0?v:_).tex),u.uniform1i(f.final.uniforms.u_edgeBlurH,1),u.uniform2f(f.final.uniforms.u_res,t,n),u.uniform1i(f.final.uniforms.u_radius,h),u.uniform1f(f.final.uniforms.u_sigma,m),u.uniform3f(f.final.uniforms.u_bg,s[0],s[1],s[2]),u.uniform3f(f.final.uniforms.u_edge,a[0],a[1],a[2]),u.uniform1f(f.final.uniforms.u_levels,c)},p),V(d,t,n)},rE={threshold:{type:P,range:[0,100],step:1,default:30,desc:`Edge detection sensitivity`},glowRadius:{type:P,range:[0,8],step:1,default:3,desc:`Blur radius for the glow effect`},edgeColor:{type:B,default:[0,255,200],desc:`Neon glow color for detected edges`},backgroundColor:{type:B,default:[0,0,10],desc:`Background fill color`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},iE={threshold:rE.threshold.default,glowRadius:rE.glowRadius.default,edgeColor:rE.edgeColor.default,backgroundColor:rE.backgroundColor.default,palette:{...rE.palette.default,options:{levels:256}}},aE=U({name:`Edge Glow`,func:(e,t=iE)=>{let{threshold:n,glowRadius:r,edgeColor:i,backgroundColor:a,palette:o}=t,s=e.width,c=e.height;if(R()&&t._webglAcceleration!==!1){let t=o.name===`nearest`,l=nE(e,s,c,n,r,i,a,t?o.options?.levels??256:256);if(l){let e=t?l:T(l,s,c,o);if(e)return J(`Edge Glow`,`WebGL2`,`threshold=${n} glow=${r}${t?``:`+palettePass`}`),e}}let l=H(e,!1),u=e.getContext(`2d`),d=l.getContext(`2d`);if(!u||!d)return e;let f=u.getImageData(0,0,s,c).data,p=new Uint8ClampedArray(f.length),m=g(f,s,c),{magnitude:h}=C(m,s,c),_=new Float32Array(s*c);for(let e=0;e<h.length;e++)_[e]=h[e]>n?Math.min(1,h[e]/255):0;if(r>0){let e=r,t=Math.ceil(e*2),n=new Float32Array(t*2+1),i=0;for(let r=-t;r<=t;r++)n[r+t]=Math.exp(-(r*r)/(2*e*e)),i+=n[r+t];for(let e=0;e<n.length;e++)n[e]/=i;let a=new Float32Array(s*c);for(let e=0;e<c;e++)for(let r=0;r<s;r++){let i=0;for(let a=-t;a<=t;a++){let o=Math.max(0,Math.min(s-1,r+a));i+=_[e*s+o]*n[a+t]}a[e*s+r]=i}for(let e=0;e<c;e++)for(let r=0;r<s;r++){let i=0;for(let o=-t;o<=t;o++){let l=Math.max(0,Math.min(c-1,e+o));i+=a[l*s+r]*n[o+t]}_[e*s+r]=Math.max(_[e*s+r],i)}}for(let e=0;e<c;e++)for(let t=0;t<s;t++){let n=z(t,e,s),r=Math.min(1,_[e*s+t]),c=Math.round(a[0]+(i[0]-a[0])*r),l=Math.round(a[1]+(i[1]-a[1])*r),u=Math.round(a[2]+(i[2]-a[2])*r),d=M(o,k(c,l,u,255),o.options,!1);gn(p,n,d[0],d[1],d[2],f[n+3])}return d.putImageData(new ImageData(p,s,c),0,0),l},optionTypes:rE,options:iE,defaults:iE}),oE=4,sE={density:{type:P,range:[2,20],step:1,default:6,desc:`Hatch line spacing in pixels`},angle1:{type:P,range:[0,180],step:5,default:45,desc:`Primary hatch angle in degrees`},angle2:{type:P,range:[0,180],step:5,default:135,desc:`Secondary hatch angle in degrees`},inkColor:{type:B,default:[0,0,0],desc:`Hatch line color`},paperColor:{type:B,default:[255,255,240],desc:`Background paper color`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},cE={density:sE.density.default,angle1:sE.angle1.default,angle2:sE.angle2.default,inkColor:sE.inkColor.default,paperColor:sE.paperColor.default,palette:{...sE.palette.default,options:{levels:256}}},lE=(e,t)=>{let n=e*Math.PI/180,r=t*Math.PI/180,i=(n+r)/2;return[n,r,i,i+Math.PI/2]},uE=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_density;
uniform vec2  u_across[${oE}];   // per-layer across-line unit vector
uniform vec3  u_inkColor;     // 0..1
uniform vec3  u_paperColor;   // 0..1
uniform float u_levels;

${tc}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 src = texture(u_source, suv);
  float darkness = 1.0 - pm_luma(src.rgb);

  float ink = 0.0;
  for (int k = 0; k < ${oE}; k++) {
    float fill = pm_hatchLayerFill(darkness, float(k), float(${oE}));
    if (fill <= 0.0) continue;
    float proj = dot(vec2(x, y), u_across[k]);
    float m = mod(proj, u_density);
    float dist = min(m, u_density - m);
    float hw = pm_hatchHalfWidth(fill, u_density, 0.5);
    float cov = pm_lineCoverage(dist, hw, 0.75);
    ink = 1.0 - (1.0 - ink) * (1.0 - cov);
  }

  vec3 rgb = mix(u_paperColor, u_inkColor, ink);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), src.a);
}
`,dE=null,fE=U({name:`Crosshatch`,func:(e,t=cE)=>{let n=W(t.density,cE.density,2,20),r=W(t.angle1,cE.angle1,0,180),i=W(t.angle2,cE.angle2,0,180),a=ft(t.inkColor,cE.inkColor),s=ft(t.paperColor,cE.paperColor),c=t.palette??cE.palette,l=e.width,u=e.height,d=lE(r,i),f=new Float32Array(8);if(d.forEach((e,t)=>{f[t*2]=-Math.sin(e),f[t*2+1]=Math.cos(e)}),R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:r,canvas:i}=t,d=(e=>dE||={ch:o(e,uE,[`u_source`,`u_res`,`u_density`,`u_across`,`u_inkColor`,`u_paperColor`,`u_levels`])})(r),p=I(r);q(i,l,u);let m=K(r,`crosshatch:source`,l,u);G(r,m,e),y(r,null,l,u,d.ch,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,m.tex),r.uniform1i(d.ch.uniforms.u_source,0),r.uniform2f(d.ch.uniforms.u_res,l,u),r.uniform1f(d.ch.uniforms.u_density,n),r.uniform2fv(d.ch.uniforms.u_across,f),r.uniform3f(d.ch.uniforms.u_inkColor,a[0]/255,a[1]/255,a[2]/255),r.uniform3f(d.ch.uniforms.u_paperColor,s[0]/255,s[1]/255,s[2]/255);let e=Z(c),t=c.options;r.uniform1f(d.ch.uniforms.u_levels,e?t?.levels??256:256)},p);let h=V(i,l,u);if(h){let e=Z(c),t=e?h:T(h,l,u,c);if(t)return J(`Crosshatch`,`WebGL2`,`density=${n}${e?``:`+palettePass`}`),t}}}h(`Crosshatch`,!1,`fallback JS`);let p=H(e,!1),m=e.getContext(`2d`),g=p.getContext(`2d`);if(!m||!g)return e;let _=m.getImageData(0,0,l,u).data,v=new Uint8ClampedArray(_.length),b=Z(c),x=d.map(e=>[-Math.sin(e),Math.cos(e)]);for(let e=0;e<u;e++)for(let t=0;t<l;t++){let r=z(t,e,l),i=1-ys(_[r],_[r+1],_[r+2]),o=0;for(let r=0;r<oE;r++){let a=xs(i,r,oE);if(a<=0)continue;let s=((t*x[r][0]+e*x[r][1])%n+n)%n,c=Cs(Math.min(s,n-s),Ss(a,n),.75);o=1-(1-o)*(1-c)}let c=s[0]+(a[0]-s[0])*o,u=s[1]+(a[1]-s[1])*o,d=s[2]+(a[2]-s[2])*o;gn(v,r,c,u,d,_[r+3])}return g.putImageData(new ImageData(v,l,u),0,0),b?p:T(p,l,u,c)??p},optionTypes:sE,options:cE,defaults:cE,description:`Fixed-angle pen-and-ink crosshatching with a continuous tonal ramp — darker areas stack more hatch layers and thicker strokes instead of two hard thresholds`}),pE={angle:{type:P,range:[0,360],step:15,default:135,desc:`Light direction angle for the emboss relief effect`},strength:{type:P,range:[0,3],step:.1,default:1,desc:`Emboss depth — higher values exaggerate the relief`},blend:{type:P,range:[0,1],step:.05,default:0,desc:`Blend between embossed result (0) and original image (1)`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},mE={angle:pE.angle.default,strength:pE.strength.default,blend:pE.blend.default,palette:{...pE.palette.default,options:{levels:256}}},hE=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_kernel[9];
uniform float u_blend;
uniform float u_levels;

vec3 samplePx(float sx, float sy) {
  float cx = clamp(floor(sx), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy), 0.0, u_res.y - 1.0);
  vec2 uv = vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y);
  return texture(u_source, uv).rgb;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  vec3 acc = vec3(0.0);
  for (int ky = -1; ky <= 1; ky++) {
    for (int kx = -1; kx <= 1; kx++) {
      float w = u_kernel[(ky + 1) * 3 + (kx + 1)];
      acc += samplePx(x + float(kx), y + float(ky)) * 255.0 * w;
    }
  }
  acc += vec3(128.0);

  vec3 self = samplePx(x, y) * 255.0;
  vec3 mixed = acc * (1.0 - u_blend) + self * u_blend;
  vec3 rgb = clamp(mixed, 0.0, 255.0) / 255.0;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  float a = texture(u_source, suv).a;
  fragColor = vec4(rgb, a);
}
`,gE=null,_E=U({name:`Emboss`,func:(e,t=mE)=>{let{angle:n,strength:r,blend:i,palette:a}=t,s=e.width,c=e.height,l=n*Math.PI/180,u=Math.cos(l),d=-Math.sin(l),f=new Float32Array(9);for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=t*u+e*d;f[(e+1)*3+(t+1)]=n*r}let p=0;for(let e=0;e<9;e++)p+=f[e];if(f[4]-=p,R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:r,canvas:l}=t,u=(e=>gE||={em:o(e,hE,[`u_source`,`u_res`,`u_kernel`,`u_blend`,`u_levels`])})(r),d=I(r);q(l,s,c);let p=K(r,`emboss:source`,s,c);G(r,p,e),y(r,null,s,c,u.em,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,p.tex),r.uniform1i(u.em.uniforms.u_source,0),r.uniform2f(u.em.uniforms.u_res,s,c),r.uniform1fv(u.em.uniforms.u_kernel,f),r.uniform1f(u.em.uniforms.u_blend,i);let e=Z(a),t=a.options;r.uniform1f(u.em.uniforms.u_levels,e?t?.levels??256:256)},d);let m=V(l,s,c);if(m){let e=Z(a),t=e?m:T(m,s,c,a);if(t)return J(`Emboss`,`WebGL2`,`angle=${n}${e?``:`+palettePass`}`),t}}}h(`Emboss`,!1,`fallback JS`);let m=H(e,!1),g=e.getContext(`2d`),_=m.getContext(`2d`);if(!g||!_)return e;let v=g.getImageData(0,0,s,c).data,b=new Uint8ClampedArray(v.length);for(let e=0;e<c;e++)for(let t=0;t<s;t++){let n=0,r=0,o=0;for(let i=-1;i<=1;i++)for(let a=-1;a<=1;a++){let l=Math.max(0,Math.min(s-1,t+a)),u=Math.max(0,Math.min(c-1,e+i)),d=z(l,u,s),p=f[(i+1)*3+(a+1)];n+=v[d]*p,r+=v[d+1]*p,o+=v[d+2]*p}n+=128,r+=128,o+=128;let l=z(t,e,s),u=Math.max(0,Math.min(255,Math.round(n*(1-i)+v[l]*i))),d=Math.max(0,Math.min(255,Math.round(r*(1-i)+v[l+1]*i))),p=Math.max(0,Math.min(255,Math.round(o*(1-i)+v[l+2]*i))),m=M(a,k(u,d,p,v[l+3]),a.options,!1);gn(b,l,m[0],m[1],m[2],v[l+3])}return _.putImageData(new ImageData(b,s,c),0,0),m},optionTypes:pE,options:mE,defaults:mE}),vE=new Map,yE=300,bE={amountX:{type:P,range:[0,30],step:1,default:2,desc:`Maximum lateral camera drift in pixels`},amountY:{type:P,range:[0,24],step:1,default:1,desc:`Maximum vertical camera bob in pixels`},rotation:{type:P,range:[0,8],step:.1,default:.3,desc:`Maximum rotational shake in degrees`},zoomJitter:{type:P,range:[0,.12],step:.01,default:.01,desc:`Tiny lens breathing mixed into the shake`},frequency:{type:P,rate:!0,range:[.1,4],step:.1,default:.8,desc:`How quickly the underlying motion targets drift`},inertia:{type:P,range:[.2,.95],step:.05,default:.85,desc:`How much the camera lags and settles instead of snapping instantly`},tremor:{type:P,range:[0,1],step:.05,default:.18,desc:`Blend in a finer handheld tremor on top of the main shake`},animSpeed:{type:P,rate:!0,range:[1,30],step:1,default:12,desc:`How often to redraw an animated still`},animate:{type:vr,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},xE={amountX:bE.amountX.default,amountY:bE.amountY.default,rotation:bE.rotation.default,zoomJitter:bE.zoomJitter.default,frequency:bE.frequency.default,inertia:bE.inertia.default,tremor:bE.tremor.default,animSpeed:bE.animSpeed.default,palette:{...bE.palette.default,options:{levels:256}}},SE=(e,t)=>{let n=Math.sin(e*12.9898+t*78.233)*43758.5453123;return(n-Math.floor(n))*2-1},CE=(e,t)=>{let n=Math.floor(e),r=n+1,i=e-n,a=i*i*(3-2*i);return SE(n,t)*(1-a)+SE(r,t)*a},wE=(e,t)=>CE(e,t)*.6+CE(e*2.07,t+11)*.28+CE(e*4.61,t+23)*.12,TE=(e,t,n,r,i)=>{let a=(t+(n-e)*r)*i;return{position:e+a,velocity:a}},EE=(e,t,n)=>{let{amountX:r=xE.amountX,amountY:i=xE.amountY,rotation:a=xE.rotation,zoomJitter:o=xE.zoomJitter,frequency:s=xE.frequency,inertia:c=xE.inertia,tremor:l=xE.tremor}=n,u=t*s*.12,d=.08+(1-c)*.22,f=.72+c*.22,p=wE(u,1)*r*.8+wE(u*5.2,41)*r*l*.25,m=wE(u+9,2)*i*.8+wE(u*4.4,57)*i*l*.22,h=(wE(u*.9,3)*a*.9+wE(u*6.1,73)*a*l*.18)*(Math.PI/180),g=1+wE(u*.7,5)*o*.45+wE(u*3.9,91)*o*l*.1,_=TE(e.x,e.vx,p,d,f),v=TE(e.y,e.vy,m,d,f),y=TE(e.rotation,e.vRotation,h,d*.9,f),b=TE(e.zoom,e.vZoom,g,d*.5,f);e.x=_.position,e.vx=_.velocity,e.y=v.position,e.vy=v.velocity,e.rotation=y.position,e.vRotation=y.velocity,e.zoom=b.position,e.vZoom=b.velocity},eD=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_resolution;
uniform vec2  u_centerPx;
uniform vec2  u_offsetPx;
uniform float u_cosA;
uniform float u_sinA;
uniform float u_invZoom;
uniform int   u_paletteLevels;

${v}

void main() {
  // Whole numbers at pixel centers, as the center below expects.
  vec2 p = v_uv * u_resolution - 0.5;
  vec2 d = (p - u_centerPx) * u_invZoom;
  // [c -s; s c] * d  matches the JS: srcX = cx + dx*c - dy*s + offX
  vec2 samplePx = u_centerPx + vec2(d.x * u_cosA - d.y * u_sinA, d.x * u_sinA + d.y * u_cosA) + u_offsetPx;
  vec4 c = texture(u_source, (samplePx + 0.5) / u_resolution);
  vec3 q = c.rgb * 255.0;
  if (u_paletteLevels >= 2 && u_paletteLevels < 256) {
    q = applyNearestLevelsRGB(q, u_paletteLevels);
  }
  fragColor = vec4(q / 255.0, c.a);
}
`,tD=null,nD=U({name:`Camera Shake`,func:(e,t=xE)=>{let n=typeof t._frameIndex==`number`?t._frameIndex:0,r=e.width,i=e.height,a=L();if(!a)return ie(r,i);let{gl:s,canvas:c}=a,l=[r,i,t.amountX,t.amountY,t.rotation,t.zoomJitter,t.frequency,t.inertia,t.tremor].join(`|`),u=t._chainIndex??0,d=vE.get(u);(!d||l!==d.key||n<=d.frame||n>d.frame+yE)&&(d={rig:{x:0,y:0,rotation:0,zoom:1,vx:0,vy:0,vRotation:0,vZoom:0},key:l,frame:Math.max(-1,Math.floor(n)-yE)},vE.set(u,d));let f=d.rig;for(let e=d.frame+1;e<=n;e++)EE(f,e,t);d.frame=n;let p=t.palette??xE.palette,m=p.options,h=p===xE.palette||p.name===`nearest`,g=h?m?.levels??256:256,_=(e=>tD||=o(e,eD,[`u_source`,`u_resolution`,`u_centerPx`,`u_offsetPx`,`u_cosA`,`u_sinA`,`u_invZoom`,`u_paletteLevels`]))(s),v=I(s);q(c,r,i);let b=K(s,`cameraShake:source`,r,i);G(s,b,e);let x=Math.cos(f.rotation),S=Math.sin(f.rotation),C=Math.max(.75,f.zoom);y(s,null,r,i,_,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,b.tex),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.LINEAR),s.uniform1i(_.uniforms.u_source,0),s.uniform2f(_.uniforms.u_resolution,r,i),s.uniform2f(_.uniforms.u_centerPx,(r-1)*.5,(i-1)*.5),s.uniform2f(_.uniforms.u_offsetPx,f.x,f.y),s.uniform1f(_.uniforms.u_cosA,x),s.uniform1f(_.uniforms.u_sinA,S),s.uniform1f(_.uniforms.u_invZoom,1/C),s.uniform1i(_.uniforms.u_paletteLevels,Math.max(1,Math.min(256,Math.round(g))))},v);let w=V(c,r,i);if(!w)return ie(r,i);let E=h||Z(p),D=E?w:T(w,r,i,p,t._wasmAcceleration!==!1)||w;return J(`Camera Shake`,`WebGL2`,`rot=${f.rotation.toFixed(3)} zoom=${C.toFixed(3)}${E?``:`+palettePass`}`),D},optionTypes:bE,options:xE,defaults:xE,description:`More realistic handheld shake with drift targets, inertia, settling, and fine tremor`,temporal:!0,requiresGL:!0}),rD=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_threshold;

float signalAt(float jsX, float jsY) {
  float sx = clamp(jsX, 0.0, u_res.x - 1.0);
  float sy = clamp(jsY, 0.0, u_res.y - 1.0);
  vec4 c = texture(u_source, vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y));
  return dot(c.rgb * c.a, vec3(0.2126, 0.7152, 0.0722)) + 0.5 * c.a;
}

float sobelMagAt(float jsX, float jsY) {
  float l00 = signalAt(jsX - 1.0, jsY - 1.0);
  float l10 = signalAt(jsX,       jsY - 1.0);
  float l20 = signalAt(jsX + 1.0, jsY - 1.0);
  float l01 = signalAt(jsX - 1.0, jsY);
  float l21 = signalAt(jsX + 1.0, jsY);
  float l02 = signalAt(jsX - 1.0, jsY + 1.0);
  float l12 = signalAt(jsX,       jsY + 1.0);
  float l22 = signalAt(jsX + 1.0, jsY + 1.0);
  float gx = (l20 + 2.0 * l21 + l22) - (l00 + 2.0 * l01 + l02);
  float gy = (l02 + 2.0 * l12 + l22) - (l00 + 2.0 * l10 + l20);
  return sqrt(gx * gx + gy * gy) * 255.0;
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  // Interior only — JS skips the 1-pixel border.
  if (jsX < 1.0 || jsY < 1.0 || jsX >= u_res.x - 1.0 || jsY >= u_res.y - 1.0) {
    fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  float l00 = signalAt(jsX - 1.0, jsY - 1.0);
  float l10 = signalAt(jsX,       jsY - 1.0);
  float l20 = signalAt(jsX + 1.0, jsY - 1.0);
  float l01 = signalAt(jsX - 1.0, jsY);
  float l21 = signalAt(jsX + 1.0, jsY);
  float l02 = signalAt(jsX - 1.0, jsY + 1.0);
  float l12 = signalAt(jsX,       jsY + 1.0);
  float l22 = signalAt(jsX + 1.0, jsY + 1.0);
  float gx = (l20 + 2.0 * l21 + l22) - (l00 + 2.0 * l01 + l02);
  float gy = (l02 + 2.0 * l12 + l22) - (l00 + 2.0 * l10 + l20);
  float mag = sqrt(gx * gx + gy * gy) * 255.0;

  if (mag < u_threshold) {
    fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  float dir = atan(gy, gx);
  if (dir < 0.0) dir += 3.14159265;
  float deg = dir * 57.2957795;

  float n1X, n1Y, n2X, n2Y;
  if (deg < 22.5 || deg >= 157.5) {
    n1X = jsX - 1.0; n1Y = jsY;
    n2X = jsX + 1.0; n2Y = jsY;
  } else if (deg < 67.5) {
    n1X = jsX - 1.0; n1Y = jsY - 1.0;
    n2X = jsX + 1.0; n2Y = jsY + 1.0;
  } else if (deg < 112.5) {
    n1X = jsX; n1Y = jsY - 1.0;
    n2X = jsX; n2Y = jsY + 1.0;
  } else {
    n1X = jsX + 1.0; n1Y = jsY - 1.0;
    n2X = jsX - 1.0; n2Y = jsY + 1.0;
  }

  float m1 = sobelMagAt(n1X, n1Y);
  float m2 = sobelMagAt(n2X, n2Y);
  bool isMax = mag >= m1 && mag > m2;
  fragColor = vec4(isMax ? 1.0 : 0.0, 0.0, 0.0, 1.0);
}
`,iD=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_edgeMap;
uniform vec2  u_res;
uniform float u_lineWidth;
uniform vec3  u_lineColor;   // 0..255
uniform vec3  u_bgColor;     // 0..255
uniform int   u_mode;        // 0 = solid, 1 = overlay
uniform float u_overlayMix;

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  float nearest = 1e6;
  for (int ky = -3; ky <= 3; ky++) {
      for (int kx = -3; kx <= 3; kx++) {
        float distance = length(vec2(float(kx), float(ky)));
        if (distance >= u_lineWidth) continue;
        vec2 off = vec2(float(kx) / u_res.x, float(ky) / u_res.y);
        vec2 uv = v_uv + vec2(off.x, -off.y);
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) continue;
        if (texture(u_edgeMap, uv).r > 0.5) nearest = min(nearest, distance);
      }
  }
  float coverage = clamp(u_lineWidth - nearest, 0.0, 1.0);

  vec4 source = texture(u_source, vec2((jsX + 0.5) / u_res.x, 1.0 - (jsY + 0.5) / u_res.y));
  vec3 srcRgb = source.rgb * 255.0;
  vec3 base = u_mode == 1 ? srcRgb : u_bgColor;

  float mixAmount = coverage * (u_mode == 1 ? u_overlayMix : 1.0);
  vec3 outRgb = floor(base + (u_lineColor - base) * mixAmount + 0.5);
  fragColor = vec4(clamp(outRgb, 0.0, 255.0) / 255.0, source.a);
}
`,aD=null,oD=(e,t,n,r,i,a,s,c,l)=>{let u=L();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>aD||={nms:o(e,rD,[`u_source`,`u_res`,`u_threshold`]),render:o(e,iD,[`u_source`,`u_edgeMap`,`u_res`,`u_lineWidth`,`u_lineColor`,`u_bgColor`,`u_mode`,`u_overlayMix`])})(d),m=I(d);q(f,t,n);let h=K(d,`edgeTrace:source`,t,n);G(d,h,e);let g=K(d,`edgeTrace:edges`,t,n);return y(d,g,t,n,p.nms,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.nms.uniforms.u_source,0),d.uniform2f(p.nms.uniforms.u_res,t,n),d.uniform1f(p.nms.uniforms.u_threshold,r)},m),y(d,null,t,n,p.render,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.render.uniforms.u_source,0),d.activeTexture(d.TEXTURE1),d.bindTexture(d.TEXTURE_2D,g.tex),d.uniform1i(p.render.uniforms.u_edgeMap,1),d.uniform2f(p.render.uniforms.u_res,t,n),d.uniform1f(p.render.uniforms.u_lineWidth,i),d.uniform3f(p.render.uniforms.u_lineColor,a[0],a[1],a[2]),d.uniform3f(p.render.uniforms.u_bgColor,s[0],s[1],s[2]),d.uniform1i(p.render.uniforms.u_mode,+!!c),d.uniform1f(p.render.uniforms.u_overlayMix,l)},m),V(f,t,n)},sD={SOLID:`SOLID`,OVERLAY:`OVERLAY`},cD={threshold:{type:P,range:[10,100],step:1,default:30,desc:`Minimum gradient strength — higher values trace fewer, stronger edges`},lineWidth:{type:P,range:[.1,3],step:.1,default:1,desc:`Traced line thickness`},lineColor:{type:B,default:[0,0,0],desc:`Edge line color`},renderMode:{type:l,options:[{name:`Solid`,value:sD.SOLID},{name:`Overlay`,value:sD.OVERLAY}],default:sD.SOLID,desc:`Draw traced edges on a flat background or overlay them on the source image`},overlayMix:{type:P,range:[0,1],step:.05,default:.7,desc:`How strongly traced lines blend over the source image`,visibleWhen:e=>e.renderMode===sD.OVERLAY},bgColor:{type:B,default:[255,255,255],desc:`Solid-mode background color`,visibleWhen:e=>e.renderMode!==sD.OVERLAY},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},lD={threshold:cD.threshold.default,lineWidth:cD.lineWidth.default,lineColor:cD.lineColor.default,renderMode:cD.renderMode.default,overlayMix:cD.overlayMix.default,bgColor:cD.bgColor.default,palette:{...cD.palette.default,options:{levels:256}}},uD=U({name:`Edge Trace`,func:(e,t=lD)=>{let n=(e,t,n,r)=>{let i=typeof e==`number`?e:NaN;return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},r=(e,t)=>Array.isArray(e)&&e.length>=3&&e.slice(0,3).every(e=>typeof e==`number`&&Number.isFinite(e))?e.slice(0,3).map(e=>Math.max(0,Math.min(255,e))):t,i=n(t.threshold,lD.threshold,10,100),a=n(t.lineWidth,lD.lineWidth,.1,3),o=r(t.lineColor,lD.lineColor),s=t.renderMode===sD.OVERLAY?sD.OVERLAY:sD.SOLID,c=n(t.overlayMix,lD.overlayMix,0,1),l=r(t.bgColor,lD.bgColor),u=t.palette??lD.palette;if(s===sD.OVERLAY&&c===0)return e;let d=e.width,f=e.height,p=oD(e,d,f,i,a,[o[0],o[1],o[2]],[l[0],l[1],l[2]],s===sD.OVERLAY,c);if(!p)return e;let m=Z(u),h=m?p:T(p,d,f,u);return J(`Edge Trace`,`WebGL2`,`threshold=${i} mode=${s}${m?``:`+palettePass`}`),h??e},options:lD,optionTypes:cD,defaults:lD,requiresGL:!0}),dD=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_perm;     // 512×1 R8, values 0..255
uniform vec2  u_res;
uniform float u_scale;
uniform vec3  u_color1;
uniform vec3  u_color2;
uniform float u_mix;

float fade(float t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

int permAt(int i) {
  // texelFetch returns float in [0, 1] for R8; scale back to the byte.
  return int(floor(texelFetch(u_perm, ivec2(i, 0), 0).r * 255.0 + 0.5));
}

float gradVal(int hash, float x, float y) {
  int h = hash & 3;
  float u = (h < 2) ? x : -x;
  float v = (h == 0 || h == 3) ? y : -y;
  return u + v;
}

float perlin(float px, float py) {
  int X = int(floor(px)) & 255;
  int Y = int(floor(py)) & 255;
  float xf = px - floor(px);
  float yf = py - floor(py);
  float u = fade(xf);
  float v = fade(yf);
  int aa = permAt(permAt(X) + Y);
  int ab = permAt(permAt(X) + Y + 1);
  int ba = permAt(permAt(X + 1) + Y);
  int bb = permAt(permAt(X + 1) + Y + 1);
  float lx0 = mix(gradVal(aa, xf, yf),       gradVal(ba, xf - 1.0, yf),       u);
  float lx1 = mix(gradVal(ab, xf, yf - 1.0), gradVal(bb, xf - 1.0, yf - 1.0), u);
  return (mix(lx0, lx1, v) + 1.0) * 0.5;
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  vec4 srcSample = texture(u_source, vec2((jsX + 0.5) / u_res.x, 1.0 - (jsY + 0.5) / u_res.y));
  vec3 src = srcSample.rgb * 255.0;
  float n = perlin(jsX / u_scale, jsY / u_scale);
  vec3 noiseCol = mix(u_color1, u_color2, n);
  vec3 outRgb = clamp(floor(src * (1.0 - u_mix) + noiseCol * u_mix + 0.5), 0.0, 255.0);
  fragColor = vec4(outRgb / 255.0, srcSample.a);
}
`,fD=null,pD=e=>{let t=new Uint8Array(512);for(let e=0;e<256;e++)t[e]=e;let n=e;for(let e=255;e>0;e--){n=(n*16807+0)%0x7fffffff;let r=n%(e+1),i=t[e];t[e]=t[r],t[r]=i}for(let e=0;e<256;e++)t[e+256]=t[e];return t},mD=(e,t,n,r,i,a,s,c)=>{let l=L();if(!l)return null;let{gl:u,canvas:d}=l,f=(e=>fD||={prog:o(e,dD,[`u_source`,`u_perm`,`u_res`,`u_scale`,`u_color1`,`u_color2`,`u_mix`]),permTex:null,permSeed:NaN})(u),p=I(u);if(q(d,t,n),f.permTex===null||f.permSeed!==c){f.permTex&&u.deleteTexture(f.permTex);let e=u.createTexture();if(!e)return null;u.bindTexture(u.TEXTURE_2D,e),u.pixelStorei(u.UNPACK_FLIP_Y_WEBGL,!1),u.pixelStorei(u.UNPACK_ALIGNMENT,1),u.texImage2D(u.TEXTURE_2D,0,u.R8,512,1,0,u.RED,u.UNSIGNED_BYTE,pD(c)),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MIN_FILTER,u.NEAREST),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MAG_FILTER,u.NEAREST),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_WRAP_S,u.CLAMP_TO_EDGE),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_WRAP_T,u.CLAMP_TO_EDGE),u.pixelStorei(u.UNPACK_FLIP_Y_WEBGL,!0),f.permTex=e,f.permSeed=c}let m=K(u,`colorGradientNoise:source`,t,n);return G(u,m,e),y(u,null,t,n,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.prog.uniforms.u_source,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,f.permTex),u.uniform1i(f.prog.uniforms.u_perm,1),u.uniform2f(f.prog.uniforms.u_res,t,n),u.uniform1f(f.prog.uniforms.u_scale,r),u.uniform3f(f.prog.uniforms.u_color1,i[0],i[1],i[2]),u.uniform3f(f.prog.uniforms.u_color2,a[0],a[1],a[2]),u.uniform1f(f.prog.uniforms.u_mix,s)},p),V(d,t,n)};hr(()=>{fD=null});var hD={scale:{type:P,range:[5,200],step:1,default:50,desc:`Noise feature size in pixels`},color1:{type:B,default:[20,0,80],desc:`First gradient endpoint color`},color2:{type:B,default:[255,100,50],desc:`Second gradient endpoint color`},mix:{type:P,range:[0,1],step:.01,default:.4,desc:`Blend amount with source image`},seed:{type:P,range:[0,999],step:1,default:42,desc:`Random seed for noise pattern`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},gD={scale:hD.scale.default,color1:hD.color1.default,color2:hD.color2.default,mix:hD.mix.default,seed:hD.seed.default,palette:{...hD.palette.default,options:{levels:256}}},_D=U({name:`Color Gradient Noise`,func:(e,t=gD)=>{let{scale:n,color1:r,color2:i,mix:a,seed:o,palette:s}=t,c=e.width,l=e.height,u=mD(e,c,l,n,[r[0],r[1],r[2]],[i[0],i[1],i[2]],a,o);if(!u)return e;let d=Z(s),f=d?u:T(u,c,l,s);return J(`Color Gradient Noise`,`WebGL2`,`scale=${n} mix=${a}${d?``:`+palettePass`}`),f??e},options:gD,optionTypes:hD,defaults:gD,requiresGL:!0}),vD={strength:{type:P,range:[0,2],step:.05,default:1.1,desc:`How hard the third beat reflects backward from B toward and past A`},cadenceDrift:{type:P,range:[0,1],step:.05,default:.45,desc:`How much the emphasized bounce beat wanders between strict ABA timing and a looser variable-frame cadence`}},yD={strength:vD.strength.default,cadenceDrift:vD.cadenceDrift.default},bD=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_a;
uniform sampler2D u_b;
uniform float u_strength;

void main() {
  vec4 first = texture(u_a, v_uv);
  vec3 a = first.rgb;
  vec3 b = texture(u_b, v_uv).rgb;
  vec3 d = b - a;
  fragColor = vec4(clamp(a - d * u_strength, 0.0, 1.0), first.a);
}
`,xD=null,SD=null,CD=U({name:`ABA Bounce`,func:(e,t=yD)=>{let n=Math.max(0,Number(t.strength??yD.strength)),r=Math.max(0,Math.min(1,Number(t.cadenceDrift??yD.cadenceDrift))),i=Number(t._frameIndex??0),a=e.width,s=e.height,c=L();if(!c)return ie(a,s);let{gl:l,canvas:u}=c,d=K(l,`abaBounce:A`,a,s),f=K(l,`abaBounce:B`,a,s),p=((e,t)=>((e%3+3)%3+(t<=0?0:+((Math.sin(e*.91)+Math.sin(e*.37+1.7))*.25+.5<t)))%3)(i,r),m=SD!==d||i===0;SD=d;let h=t=>{l.bindTexture(l.TEXTURE_2D,t.tex),l.pixelStorei(l.UNPACK_FLIP_Y_WEBGL,!0),l.texImage2D(l.TEXTURE_2D,0,l.RGBA8,l.RGBA,l.UNSIGNED_BYTE,e)};if((p===0||m)&&h(d),(p===1||m)&&h(f),p!==2)return H(e,!0);let g=(e=>xD||=o(e,bD,[`u_a`,`u_b`,`u_strength`]))(l),_=I(l);q(u,a,s),y(l,null,a,s,g,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,d.tex),l.uniform1i(g.uniforms.u_a,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,f.tex),l.uniform1i(g.uniforms.u_b,1),l.uniform1f(g.uniforms.u_strength,n)},_);let v=V(u,a,s);return v?(J(`ABA Bounce`,`WebGL2`,`strength=${n}`),v):ie(a,s)},optionTypes:vD,options:yD,defaults:yD,description:`Store A and B, then turn the emphasized beat into a reflected reverse frame whose cadence can drift off the strict ABA grid`,temporal:!0,requiresGL:!0});hr(()=>{SD=null});var wD={ghostMix:{type:P,range:[0,1],step:.05,default:.95,desc:`How strongly the stored B frame dominates the returned A beat so the ghost image stays obvious instead of reading like pure stutter`},persistence:{type:P,range:[0,.99],step:.01,default:.85,desc:`How long the ghost image lingers across later beats and triplets`},flash:{type:P,range:[0,1.8],step:.05,default:.15,desc:`Brightness lift applied to the ghosted beat; lower values keep the persistent double exposure dominant`},cadenceDrift:{type:P,range:[0,1],step:.05,default:.45,desc:`How much the emphasized ghost beat wanders between strict ABA timing and a looser variable-frame cadence`},animSpeed:{type:P,rate:!0,range:[1,30],step:1,default:15,desc:`Playback speed when using the built-in animation toggle`},animate:{type:vr,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},desc:`Keeps running the filter, so that it moves on a still image too`}},TD={ghostMix:wD.ghostMix.default,persistence:wD.persistence.default,flash:wD.flash.default,cadenceDrift:wD.cadenceDrift.default,animSpeed:wD.animSpeed.default},ED=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_a;
uniform sampler2D u_b;
uniform sampler2D u_prevGhost;
uniform float u_ghostMix;
uniform float u_persistence;
uniform float u_flash;
uniform float u_ghostWrite;

void main() {
  vec3 a = texture(u_a, v_uv).rgb;
  vec3 b = texture(u_b, v_uv).rgb;
  vec3 inj = (a * (1.0 - u_ghostMix) + b * u_ghostMix) * u_flash;
  vec3 prev = texture(u_prevGhost, v_uv).rgb;
  // The accumulator can exceed 1.0 mathematically; clamp on store so we
  // can keep using RGBA8.
  fragColor = vec4(clamp(prev * u_persistence + inj * u_ghostWrite, 0.0, 1.0), 1.0);
}
`,eO=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_ghost;
uniform float u_carry;

void main() {
  vec4 source = texture(u_source, v_uv);
  vec3 c = source.rgb;
  vec3 g = texture(u_ghost, v_uv).rgb;
  fragColor = vec4(clamp(c * (1.0 - u_carry) + g * u_carry, 0.0, 1.0), source.a);
}
`,tO=null,nO=null,rO=cr(()=>({a:null}),(e,t)=>{tn(`abaGhost:A:${t}`),tn(`abaGhost:B:${t}`)}),iO=U({name:`ABA Ghost`,func:(e,t=TD)=>{let n=Math.max(0,Math.min(1,Number(t.ghostMix??TD.ghostMix))),r=Math.max(0,Math.min(.999,Number(t.persistence??TD.persistence))),i=Math.max(0,Number(t.flash??TD.flash)),a=Math.max(0,Math.min(1,Number(t.cadenceDrift??TD.cadenceDrift))),c=Number(t._frameIndex??0),l=e.width,u=e.height,d=L();if(!d)return ie(l,u);let{gl:f,canvas:p}=d,m=K(f,`abaGhost:A:${ur(t)}`,l,u),h=K(f,`abaGhost:B:${ur(t)}`,l,u),g=((e,t)=>((e%3+3)%3+(t<=0?0:+((Math.sin(e*.91)+Math.sin(e*.37+1.7))*.25+.5<t)))%3)(c,a),{read:_,write:v,fresh:b}=s(f,`abaGhost:ghost`,l,u,t),x=rO(t),S=x.a!==m||b;x.a=m;let C=t=>{f.bindTexture(f.TEXTURE_2D,t.tex),f.pixelStorei(f.UNPACK_FLIP_Y_WEBGL,!0),f.texImage2D(f.TEXTURE_2D,0,f.RGBA8,f.RGBA,f.UNSIGNED_BYTE,e)};(g===0||S)&&C(m),(g===1||S)&&C(h);let w=(e=>tO||=o(e,ED,[`u_a`,`u_b`,`u_prevGhost`,`u_ghostMix`,`u_persistence`,`u_flash`,`u_ghostWrite`]))(f),T=(e=>nO||=o(e,eO,[`u_source`,`u_ghost`,`u_carry`]))(f),E=I(f);q(p,l,u);let D=K(f,`abaGhost:source`,l,u);G(f,D,e);let ee=g===2?1:.18,O=Math.min(1,i*(1+.18*r+.18*r**2)/(1-r**3)),te=g===2?1:Math.min(.65,r*.55);y(f,v,l,u,w,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,m.tex),f.uniform1i(w.uniforms.u_a,0),f.activeTexture(f.TEXTURE1),f.bindTexture(f.TEXTURE_2D,h.tex),f.uniform1i(w.uniforms.u_b,1),f.activeTexture(f.TEXTURE2),f.bindTexture(f.TEXTURE_2D,(S?D:_).tex),f.uniform1i(w.uniforms.u_prevGhost,2),f.uniform1f(w.uniforms.u_ghostMix,n),f.uniform1f(w.uniforms.u_persistence,S?r*O:r),f.uniform1f(w.uniforms.u_flash,i),f.uniform1f(w.uniforms.u_ghostWrite,ee)},E),y(f,null,l,u,T,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,D.tex),f.uniform1i(T.uniforms.u_source,0),f.activeTexture(f.TEXTURE1),f.bindTexture(f.TEXTURE_2D,v.tex),f.uniform1i(T.uniforms.u_ghost,1),f.uniform1f(T.uniforms.u_carry,te)},E);let k=V(p,l,u);return k?(J(`ABA Ghost`,`WebGL2`,`mix=${n}`),k):ie(l,u)},optionTypes:wD,options:TD,defaults:TD,description:`Store A and B, then replay a persistent mostly-B double exposure whose emphasized beat can drift off the strict ABA grid for a looser variable-frame ghost trail`,temporal:!0,requiresGL:!0}),aO={strength:{type:P,range:[0,3],step:.05,default:1.8,desc:`How aggressively the third beat overshoots away from A using the A-to-B motion vector`},threshold:{type:P,range:[0,80],step:1,default:10,desc:`Ignore small A-to-B changes before adding rebound overshoot`},cadenceDrift:{type:P,range:[0,1],step:.05,default:.45,desc:`How much the emphasized rebound beat wanders between strict ABA timing and a looser variable-frame cadence`}},oO={strength:aO.strength.default,threshold:aO.threshold.default,cadenceDrift:aO.cadenceDrift.default},sO=new Map,cO=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_a;
uniform sampler2D u_b;
uniform float u_strength;
uniform float u_threshold;     // 0..1

void main() {
  vec3 a = texture(u_a, v_uv).rgb;
  vec3 b = texture(u_b, v_uv).rgb;
  vec3 d = b - a;
  float magnitude = (abs(d.r) + abs(d.g) + abs(d.b)) / 3.0;
  float overshoot = magnitude <= u_threshold ? 0.0 : (1.5 + u_strength * 2.0);
  fragColor = vec4(clamp(b + d * overshoot, 0.0, 1.0), texture(u_b, v_uv).a);
}
`,lO=null,uO=U({name:`ABA Rebound`,func:(e,t=oO)=>{let n=Math.max(0,Number(t.strength??oO.strength)),r=Math.max(0,Number(t.threshold??oO.threshold)),i=Math.max(0,Math.min(1,Number(t.cadenceDrift??oO.cadenceDrift))),a=Number(t._frameIndex??0),s=e.width,c=e.height,l=L();if(!l)return ie(s,c);let{gl:u,canvas:d}=l,f=t._chainIndex??0,p=K(u,`abaRebound:A${f}`,s,c),m=K(u,`abaRebound:B${f}`,s,c),h=sO.get(f);h&&a!==0||(h={a:``,b:``},sO.set(f,h));let g=`${s}x${c}`,_=((e,t)=>((e%3+3)%3+(t<=0?0:+((Math.sin(e*.91)+Math.sin(e*.37+1.7))*.25+.5<t)))%3)(a,i);if(_===0)return h.a=g,u.bindTexture(u.TEXTURE_2D,p.tex),u.pixelStorei(u.UNPACK_FLIP_Y_WEBGL,!0),u.texImage2D(u.TEXTURE_2D,0,u.RGBA8,u.RGBA,u.UNSIGNED_BYTE,e),H(e,!0);if(_===1)return h.b=g,u.bindTexture(u.TEXTURE_2D,m.tex),u.pixelStorei(u.UNPACK_FLIP_Y_WEBGL,!0),u.texImage2D(u.TEXTURE_2D,0,u.RGBA8,u.RGBA,u.UNSIGNED_BYTE,e),H(e,!0);if(h.a!==g||h.b!==g)return H(e,!0);let v=(e=>lO||=o(e,cO,[`u_a`,`u_b`,`u_strength`,`u_threshold`]))(u),b=I(u);q(d,s,c),y(u,null,s,c,v,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,p.tex),u.uniform1i(v.uniforms.u_a,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(v.uniforms.u_b,1),u.uniform1f(v.uniforms.u_strength,n),u.uniform1f(v.uniforms.u_threshold,r/255)},b);let x=V(d,s,c);return x?(J(`ABA Rebound`,`WebGL2`,`strength=${n}`),x):ie(s,c)},optionTypes:aO,options:oO,defaults:oO,description:`Store A and B, then slam the emphasized beat forward into an extreme overshoot whose cadence can drift off the strict ABA grid`,temporal:!0,requiresGL:!0}),dO={LIVE_GHOST:`LIVE_GHOST`,STROBE:`STROBE`,HOLD_FLASH:`HOLD_FLASH`},fO={mode:{type:l,default:dO.LIVE_GHOST,options:[{name:`Live ghost`,value:dO.LIVE_GHOST,desc:`Blends in a held frame.`},{name:`Strobe`,value:dO.STROBE,desc:`Pulses the brightness only.`},{name:`Hold flash`,value:dO.HOLD_FLASH,desc:`Pulses the brightness and blends in a held frame.`}],desc:`Flicker model: live ghosting, hard strobe brightness, or held-frame flashing`},amount:{type:P,range:[0,1],step:.05,default:.7,desc:`Overall flicker intensity`},flash:{type:P,range:[.5,2.5],step:.05,default:1.5,desc:`Brightness multiplier on the flashed beat`},animSpeed:{type:P,rate:!0,range:[1,30],step:1,default:15,desc:`Playback speed when using the built-in animation toggle`},animate:{type:vr,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},desc:`Keeps running the filter, so that it moves on a still image too`}},pO={mode:fO.mode.default,amount:fO.amount.default,flash:fO.flash.default,animSpeed:fO.animSpeed.default},mO=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_held;
uniform float u_amount;
uniform float u_flash;
uniform int   u_mode;   // 0 LIVE_GHOST, 1 STROBE, 2 HOLD_FLASH

void main() {
  vec4 source = texture(u_source, v_uv);
  vec3 c = source.rgb;
  vec3 h = texture(u_held, v_uv).rgb;
  vec3 r;
  if (u_mode == 0) {
    r = (h * u_amount + c * (1.0 - u_amount)) * u_flash;
  } else if (u_mode == 1) {
    float pulse = 1.0 + u_amount * (u_flash - 1.0);
    r = c * pulse;
  } else {
    vec3 mix = h * u_amount + c * (1.0 - u_amount * 0.5);
    float pulse = 1.0 + u_amount * (u_flash - 1.0);
    r = mix * pulse;
  }
  fragColor = vec4(clamp(r, 0.0, 1.0), source.a);
}
`,hO=null,gO=()=>({lastHeld:null}),_O=cr(gO,(e,t)=>tn(`flicker:held:${t}`)),vO=gO(),yO=U({name:`Flicker`,func:(e,t=pO)=>{vO=_O(t);let n=t.mode||pO.mode,r=Math.max(0,Math.min(1,Number(t.amount??pO.amount))),i=Math.max(0,Number(t.flash??pO.flash)),a=Number(t._frameIndex??0),s=e.width,c=e.height,l=(a%3+3)%3,u=L();if(!u)return ie(s,c);let{gl:d,canvas:f}=u,p=K(d,`flicker:held:${ur(t)}`,s,c);if((l===0||vO.lastHeld!==p)&&(vO.lastHeld=p,d.bindTexture(d.TEXTURE_2D,p.tex),d.pixelStorei(d.UNPACK_FLIP_Y_WEBGL,!0),d.texImage2D(d.TEXTURE_2D,0,d.RGBA8,d.RGBA,d.UNSIGNED_BYTE,e)),l!==2)return H(e,!0);let m=(e=>hO||=o(e,mO,[`u_source`,`u_held`,`u_amount`,`u_flash`,`u_mode`]))(d),h=I(d);q(f,s,c);let g=K(d,`flicker:source`,s,c);G(d,g,e),y(d,null,s,c,m,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,g.tex),d.uniform1i(m.uniforms.u_source,0),d.activeTexture(d.TEXTURE1),d.bindTexture(d.TEXTURE_2D,p.tex),d.uniform1i(m.uniforms.u_held,1),d.uniform1f(m.uniforms.u_amount,r),d.uniform1f(m.uniforms.u_flash,i),d.uniform1i(m.uniforms.u_mode,(e=>e===dO.STROBE?1:e===dO.HOLD_FLASH?2:0)(n))},h);let _=V(f,s,c);return _?(J(`Flicker`,`WebGL2`,`mode=${n} amount=${r}`),_):ie(s,c)},optionTypes:fO,options:pO,defaults:pO,description:`Aggressive projector/monitor flicker with live ghost, strobe, and held-frame flash modes`,temporal:!0,requiresGL:!0}),bO={frames:{type:P,range:[1,60],step:1,default:8,label:`Delay`,desc:`How many frames ago the picture is from`}},xO={frames:bO.frames.default},SO=268435456,CO=4,wO=cr(()=>({kept:[],frame:0,shape:0,most:0,paused:null})),TO=(e,t)=>{let n=t.getContext(`2d`);n&&(n.clearRect(0,0,t.width,t.height),n.drawImage(e,0,0,t.width,t.height))},EO=16,ek=e=>{let t=H(e,!1);return Object.assign(t,{width:EO,height:EO}),TO(e,t),t.getContext(`2d`)?.getImageData(0,0,EO,EO).data??new Uint8ClampedArray},tk=(e,t)=>e.reduce((e,n,r)=>e+Math.abs(n-t[r]),0)/Math.max(1,e.length),nk=U({name:`Delay`,func:(e,t=xO)=>{let n=Number(t.frames??xO.frames),r=Math.max(1,Math.min(60,Math.round(Number.isFinite(n)?n:8))),{width:i,height:a}=e,o=wO(t),s=t._frameIndex??0,c=s-o.frame;(!(Math.abs(o.shape/(i/a)-1)<.02)||c<0||t._isAnimating&&c>CO)&&Object.assign(o,{kept:[],most:0});let{kept:l}=o,u=()=>{let t=H(e,!1);return TO(l[Math.min(r,l.length-1)],t),t};if(!t._isAnimating){if(l.length===0)return e;let t=ek(e),n=o.paused?tk(t,o.paused)<.5:tk(t,ek(l[0]))<12;return o.paused??=t,n?u():(o.kept=[],e)}Object.assign(o,{frame:s,shape:i/a,most:Math.max(o.most,r),paused:null});let{most:d}=o,f=(c===0?l.shift():void 0)??(l.length>d?l.pop():void 0)??H(e,!1),p=Math.min(1,Math.sqrt(SO/(i*a*4*(d+1)))),m={width:Math.max(1,Math.round(i*p)),height:Math.max(1,Math.round(a*p))};return(f.width!==m.width||f.height!==m.height)&&Object.assign(f,m),TO(e,f),l.unshift(f),u()},options:xO,optionTypes:bO,defaults:xO,description:`Shows the video as it was some frames ago. On a branch it makes echoes`,temporal:!0,noGL:`it only keeps frames and shows them later`,noWASM:`it only keeps frames and shows them later`}),rk=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_prevOutput;
uniform sampler2D u_freezeGrid;    // R channel: 0 = thawed, 255 = frozen
uniform int   u_hasPrev;
uniform vec2  u_res;
uniform int   u_blockSize;
uniform int   u_blocksX;
uniform int   u_blocksY;
uniform int   u_channelIndependent;

// Sample the freeze grid at (blockIdx, channel); channel is always 0 in
// unified mode, 0/1/2 for RGB in channel-independent mode.
float getFreeze(int blockIdx, int channel) {
  int w = u_channelIndependent == 1 ? u_blocksX * 3 : u_blocksX;
  int col = u_channelIndependent == 1 ? blockIdx * 3 + channel : blockIdx;
  int row = col / w;
  int x = col - row * w;
  vec2 uv = vec2((float(x) + 0.5) / float(w), (float(row) + 0.5) / float(u_blocksY));
  return texture(u_freezeGrid, uv).r;
}

void main() {
  vec2 px = v_uv * u_res;
  int xo = int(floor(px.x));
  int yo_js = int(u_res.y) - 1 - int(floor(px.y));
  int bx = xo / u_blockSize;
  int by = yo_js / u_blockSize;
  bx = min(bx, u_blocksX - 1);
  by = min(by, u_blocksY - 1);
  int blockIdx = by * u_blocksX + bx;

  vec2 suv = vec2((float(xo) + 0.5) / u_res.x, 1.0 - (float(yo_js) + 0.5) / u_res.y);
  vec4 src = texture(u_source, suv);
  vec4 prev = u_hasPrev == 1 ? texture(u_prevOutput, suv) : src;

  vec3 out3;
  if (u_channelIndependent == 1 && u_hasPrev == 1) {
    float fR = getFreeze(blockIdx, 0);
    float fG = getFreeze(blockIdx, 1);
    float fB = getFreeze(blockIdx, 2);
    out3 = vec3(
      fR > 0.5 ? prev.r : src.r,
      fG > 0.5 ? prev.g : src.g,
      fB > 0.5 ? prev.b : src.b
    );
  } else {
    float f = getFreeze(blockIdx, 0);
    out3 = (f > 0.5 && u_hasPrev == 1) ? prev.rgb : src.rgb;
  }

  fragColor = vec4(out3, src.a);
}
`,ik=null,ak=(e,t,n,r,i)=>{let a=i?n*3:n;if(t.length<a*r)return null;let o=e.createTexture();if(!o)return null;e.bindTexture(e.TEXTURE_2D,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_ALIGNMENT,1);let s=new Uint8Array(a*r);for(let e=0;e<a*r;e++)s[e]=t[e]?255:0;return e.texImage2D(e.TEXTURE_2D,0,e.R8,a,r,0,e.RED,e.UNSIGNED_BYTE,s),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),o},ok=(e,t,n,r)=>{if(t.byteLength!==n*r*4)return null;let{tex:i}=K(e,`freezeFrameGlitch:prev`,n,r);return e.bindTexture(e.TEXTURE_2D,i),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texSubImage2D(e.TEXTURE_2D,0,0,0,n,r,e.RGBA,e.UNSIGNED_BYTE,t),i},sk=(e,t,n,r,i,a,s,c,l)=>{let u=L();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>ik||={prog:o(e,rk,[`u_source`,`u_prevOutput`,`u_freezeGrid`,`u_hasPrev`,`u_res`,`u_blockSize`,`u_blocksX`,`u_blocksY`,`u_channelIndependent`])})(d),m=I(d);q(f,t,n);let h=K(d,`freezeFrameGlitch:source`,t,n);G(d,h,e);let g=ak(d,s,i,a,c);if(!g)return null;let _=l?ok(d,l,t,n):null;y(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.prog.uniforms.u_source,0),d.activeTexture(d.TEXTURE1),d.bindTexture(d.TEXTURE_2D,_??h.tex),d.uniform1i(p.prog.uniforms.u_prevOutput,1),d.activeTexture(d.TEXTURE2),d.bindTexture(d.TEXTURE_2D,g),d.uniform1i(p.prog.uniforms.u_freezeGrid,2),d.uniform1i(p.prog.uniforms.u_hasPrev,+!!_),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform1i(p.prog.uniforms.u_blockSize,r),d.uniform1i(p.prog.uniforms.u_blocksX,i),d.uniform1i(p.prog.uniforms.u_blocksY,a),d.uniform1i(p.prog.uniforms.u_channelIndependent,+!!c)},m);let v=V(f,t,n);return d.deleteTexture(g),v};hr(()=>{ik=null});var ck=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},lk=new Map,uk={blockSize:{type:P,range:[8,64],step:4,default:24,desc:`Dimensions of freeze grid cells`},freezeChance:{type:P,range:[0,.5],step:.01,default:.1,desc:`Probability per block per frame of freezing`},thawRate:{type:P,range:[.01,.2],step:.01,default:.05,desc:`Probability of a frozen block unfreezing each frame`},channelIndependent:{type:X,default:!1,desc:`Freeze R/G/B channels independently for color-split glitches`},animSpeed:{type:P,rate:!0,range:[1,30],step:1,default:12,desc:`How often to redraw an animated still`},animate:{type:vr,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`}},dk={blockSize:uk.blockSize.default,freezeChance:uk.freezeChance.default,thawRate:uk.thawRate.default,channelIndependent:uk.channelIndependent.default,animSpeed:uk.animSpeed.default},fk=U({history:{prevOutput:!0},name:`Freeze Frame Glitch`,func:(e,t=dk)=>{let n=Number(t.blockSize??dk.blockSize),r=Number(t.freezeChance??dk.freezeChance),i=Number(t.thawRate??dk.thawRate),a=!!(t.channelIndependent??dk.channelIndependent),o=t._prevOutput??null,s=Number(t._frameIndex??0),c=e.width,l=e.height,u=Math.ceil(c/n),d=Math.ceil(l/n),f=u*d*(a?3:1),p=t._chainIndex??0,m=`${c}x${l}x${f}`,h=lk.get(p);h&&h.size===m&&s!==0||(h={cells:new Uint8Array(f),size:m},lk.set(p,h));let g=h.cells,_=ck(s*7919+31337);for(let e=0;e<f;e++)g[e]&&_()<i?g[e]=0:!g[e]&&_()<r&&(g[e]=1);if(R()&&t._webglAcceleration!==!1){let t=sk(e,c,l,n,u,d,g,a,o??null);if(t)return J(`Freeze Frame Glitch`,`WebGL2`,`block=${n} freeze=${r} thaw=${i}${a?` channelIndep`:``}`),t}let v=H(e,!1),y=e.getContext(`2d`),b=v.getContext(`2d`);if(!y||!b)return e;let x=y.getImageData(0,0,c,l).data,S=new Uint8ClampedArray(x.length);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let r=e*u+t,i=t*n,s=e*n,d=Math.min(i+n,c),f=Math.min(s+n,l);for(let e=s;e<f;e++)for(let t=i;t<d;t++){let n=z(t,e,c);a&&o?(S[n]=g[r*3]?o[n]:x[n],S[n+1]=g[r*3+1]?o[n+1]:x[n+1],S[n+2]=g[r*3+2]?o[n+2]:x[n+2]):g[r]&&o?(S[n]=o[n],S[n+1]=o[n+1],S[n+2]=o[n+2]):(S[n]=x[n],S[n+1]=x[n+1],S[n+2]=x[n+2]),S[n+3]=x[n+3]}}return b.putImageData(new ImageData(S,c,l),0,0),v},optionTypes:uk,options:dk,defaults:dk,description:`Random blocks freeze in time while the rest continues — corrupted buffer aesthetic`,temporal:!0}),pk={FOREGROUND:`FOREGROUND`,BACKGROUND:`BACKGROUND`,FREEZE_STILL:`FREEZE_STILL`},mk={TRANSPARENT:`TRANSPARENT`,SOLID:`SOLID`,SOURCE_DIM:`SOURCE_DIM`},hk={FIRST:`FIRST`,AVERAGE:`AVERAGE`},gk={mode:{type:l,options:[{name:`Foreground`,value:pk.FOREGROUND,desc:`Keeps only what moves.`},{name:`Background`,value:pk.BACKGROUND,desc:`Removes what moves.`},{name:`Freeze still areas`,value:pk.FREEZE_STILL,desc:`Freezes everything except movement.`}],default:pk.FOREGROUND,desc:`Keep moving subjects, reveal the stable background, or freeze still regions while motion stays live`},threshold:{type:P,range:[5,80],step:1,default:20,desc:`Pixel difference needed to classify a region as moving`},feather:{type:P,range:[0,20],step:1,default:5,desc:`Soft edge around the motion mask`},background:{type:l,options:[{name:`Transparent`,value:mk.TRANSPARENT},{name:`Solid color`,value:mk.SOLID},{name:`Dim source`,value:mk.SOURCE_DIM}],default:mk.TRANSPARENT,desc:`What to show behind the moving subject in foreground mode`,visibleWhen:e=>e.mode===pk.FOREGROUND},bgColor:{type:B,default:[0,0,0,255],desc:`Background color when using solid background mode`,visibleWhen:e=>e.mode===pk.FOREGROUND&&e.background===mk.SOLID},learnRate:{type:P,range:[.001,.1],step:.001,default:.02,desc:`How much of a moving subject still shows through the reconstructed background`,visibleWhen:e=>e.mode===pk.BACKGROUND},frozenFrame:{type:l,options:[{name:`First`,value:hk.FIRST},{name:`Average`,value:hk.AVERAGE}],default:hk.FIRST,desc:`Reference image used for frozen regions in freeze-still mode (Average uses the EMA background model)`,visibleWhen:e=>e.mode===pk.FREEZE_STILL}},_k={mode:gk.mode.default,threshold:gk.threshold.default,feather:gk.feather.default,background:gk.background.default,bgColor:gk.bgColor.default,learnRate:gk.learnRate.default,frozenFrame:gk.frozenFrame.default},vk=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_ema;
uniform sampler2D u_frozen;
uniform vec3  u_bgColor;
uniform float u_threshold;     // 0..1
uniform float u_feather;       // 0..1
uniform float u_bgBlend;       // 0..1
uniform float u_haveEma;
uniform float u_emaScale;
uniform int   u_mode;          // 0 FG, 1 BG, 2 FREEZE
uniform int   u_bg;            // 0 TRANSP, 1 SOLID, 2 DIM
uniform int   u_frozenMode;    // 0 FIRST, 1 AVERAGE

void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 cur = c.rgb;
  if (u_haveEma < 0.5) {
    fragColor = vec4(cur, c.a);
    return;
  }
  vec3 ema = texture(u_ema, v_uv).rgb * u_emaScale;
  float diff = (abs(cur.r - ema.r) + abs(cur.g - ema.g) + abs(cur.b - ema.b)) / 3.0;
  float edge0 = max(0.0, u_threshold - u_feather);
  float edge1 = max(u_threshold + u_feather, edge0 + 1e-4);
  float moving = smoothstep(edge0, edge1, diff);
  float still = 1.0 - moving;

  if (u_mode == 1) {
    vec3 bg = ema * (1.0 - u_bgBlend) + cur * u_bgBlend;
    fragColor = vec4(ema * still + bg * moving, c.a);
    return;
  }
  if (u_mode == 2) {
    vec3 frozen = u_frozenMode == 1 ? ema : texture(u_frozen, v_uv).rgb;
    fragColor = vec4(frozen * still + cur * moving, c.a);
    return;
  }
  // FOREGROUND
  if (u_bg == 0) {
    fragColor = vec4(cur, moving * c.a);
    return;
  }
  if (u_bg == 2) {
    fragColor = vec4(cur * moving + cur * 0.2 * still, c.a);
    return;
  }
  fragColor = vec4(cur * moving + u_bgColor * still, c.a);
}
`,yk=null,bk=new Map,xk=U({history:{ema:!0},name:`Scene Separation`,func:(e,t=_k)=>{let n=String(t.mode??_k.mode),r=Number(t.threshold??_k.threshold),i=Number(t.feather??_k.feather),a=String(t.background??_k.background),s=Array.isArray(t.bgColor)?t.bgColor:_k.bgColor,c=Number(t.learnRate??_k.learnRate),l=String(t.frozenFrame??_k.frozenFrame),u=t._ema??null,d=Number(t._frameIndex??0),f=e.width,p=e.height,m=L();if(!m)return ie(f,p);let{gl:h,canvas:g}=m,_=(e=>yk||=o(e,vk,[`u_source`,`u_ema`,`u_frozen`,`u_bgColor`,`u_threshold`,`u_feather`,`u_bgBlend`,`u_haveEma`,`u_emaScale`,`u_mode`,`u_bg`,`u_frozenMode`]))(h),v=I(h);q(g,f,p);let b=K(h,`backgroundSubtraction:source`,f,p);G(h,b,e);let x=!!u&&u.length===f*p*4,S=x?se(h,`backgroundSubtraction:ema`,u,f,p):null,C=Number(t._chainIndex??0),w=K(h,`backgroundSubtraction:frozen:${C}`,f,p),T=n===pk.FREEZE_STILL&&l===hk.FIRST;T&&(bk.get(C)!==`${f}x${p}`||d===0)&&G(h,w,e),bk.set(C,T?`${f}x${p}`:``);let E=Math.max(0,Math.min(1,c*12));y(h,null,f,p,_,()=>{h.activeTexture(h.TEXTURE0),h.bindTexture(h.TEXTURE_2D,b.tex),h.uniform1i(_.uniforms.u_source,0),h.activeTexture(h.TEXTURE1),h.bindTexture(h.TEXTURE_2D,S?.tex??b.tex),h.uniform1i(_.uniforms.u_ema,1),h.activeTexture(h.TEXTURE2),h.bindTexture(h.TEXTURE_2D,w.tex),h.uniform1i(_.uniforms.u_frozen,2),h.uniform3f(_.uniforms.u_bgColor,s[0]/255,s[1]/255,s[2]/255),h.uniform1f(_.uniforms.u_threshold,r/255),h.uniform1f(_.uniforms.u_feather,i/255),h.uniform1f(_.uniforms.u_bgBlend,E),h.uniform1f(_.uniforms.u_haveEma,+!!x),h.uniform1f(_.uniforms.u_emaScale,S?.scale??1),h.uniform1i(_.uniforms.u_mode,(e=>e===pk.BACKGROUND?1:e===pk.FREEZE_STILL?2:0)(n)),h.uniform1i(_.uniforms.u_bg,(e=>e===mk.SOLID?1:e===mk.SOURCE_DIM?2:0)(a)),h.uniform1i(_.uniforms.u_frozenMode,+(l===hk.AVERAGE))},v);let D=V(g,f,p);return D?(J(`Scene Separation`,`WebGL2`,`mode=${n} thr=${r}`),D):ie(f,p)},optionTypes:gk,options:_k,defaults:_k,description:`Separate moving and static regions to isolate foreground, reconstruct the background, or freeze still parts of the scene`,temporal:!0,requiresGL:!0}),Sk={LIGHTEN:`LIGHTEN`,AVERAGE:`AVERAGE`,DARKEN:`DARKEN`},Ck={LINEAR:`LINEAR`,TAIL:`TAIL`,HEAD:`HEAD`},wk=16,Tk={exposures:{type:P,range:[2,16],step:1,default:8,desc:`Number of ghost copies visible`},interval:{type:P,range:[1,10],step:1,default:2,desc:`Frames between each exposure capture`},blendMode:{type:l,options:[{name:`Lighten (Marey-style stroboscopic)`,value:Sk.LIGHTEN},{name:`Average (ghost trails)`,value:Sk.AVERAGE},{name:`Darken (dark subject on light bg)`,value:Sk.DARKEN}],default:Sk.LIGHTEN,desc:`How exposures combine. Lighten keeps the brightest pixel from any exposure (best for bright subject on dark bg).`},fadeMode:{type:l,options:[{name:`Linear (equal weight)`,value:Ck.LINEAR},{name:`Tail (oldest fades most)`,value:Ck.TAIL},{name:`Head (newest fades most)`,value:Ck.HEAD}],default:Ck.LINEAR,desc:`Per-exposure weighting (Average mode only)`},isolateSubject:{type:X,default:!1,desc:`Only show moving parts of each exposure (uses EMA background model)`}},Ek={exposures:Tk.exposures.default,interval:Tk.interval.default,blendMode:Tk.blendMode.default,fadeMode:Tk.fadeMode.default,isolateSubject:Tk.isolateSubject.default},eA=`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2DArray u_frames;
uniform sampler2D u_ema;
uniform int   u_filled;
uniform int   u_oldestLayer;
uniform int   u_capacity;
uniform int   u_blendMode;     // 0 LIGHTEN, 1 AVERAGE, 2 DARKEN
uniform int   u_fadeMode;      // 0 LINEAR, 1 TAIL, 2 HEAD
uniform float u_isolate;       // 1 if isolating subject
uniform float u_haveEma;

void main() {
  if (u_filled == 0) {
    fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }
  vec3 emaC = texture(u_ema, v_uv).rgb;

  vec3 acc = u_blendMode == 2 ? vec3(1.0) : vec3(0.0);
  vec3 weighted = vec3(0.0);
  float weightSum = 0.0;

  for (int i = 0; i < ${wk}; i++) {
    if (i >= u_filled) break;
    int layer = (u_oldestLayer + i) - (((u_oldestLayer + i) / u_capacity) * u_capacity);
    vec3 f = texture(u_frames, vec3(v_uv, float(layer))).rgb;
    if (u_isolate > 0.5 && u_haveEma > 0.5) {
      float diff = (abs(f.r - emaC.r) + abs(f.g - emaC.g) + abs(f.b - emaC.b)) / 3.0;
      if (diff < 15.0/255.0) continue;
    }
    if (u_blendMode == 0) {
      acc = max(acc, f);
    } else if (u_blendMode == 2) {
      acc = min(acc, f);
    } else {
      float w = u_fadeMode == 1 ? float(i + 1)
              : u_fadeMode == 2 ? float(u_filled - i)
              : 1.0;
      weighted += f * w;
      weightSum += w;
    }
  }

  if (u_blendMode == 1 && weightSum > 0.0) {
    fragColor = vec4(weighted / weightSum, 1.0);
  } else {
    fragColor = vec4(acc, 1.0);
  }
}
`,tA=null,nA=()=>({arrTex:null,arrSize:``,expW:0,expH:0,expCount:0,expHead:0,expFilled:0,frameSinceCapture:0,expInterval:0}),rA=cr(nA,({arrTex:e})=>{e&&L()?.gl.deleteTexture(e)}),iA=nA(),aA=null,oA=(e,t,n,r)=>{let i=`${t}x${n}x${r}`;if(iA.arrTex&&iA.arrSize===i)return iA.arrTex;iA.arrTex&&e.deleteTexture(iA.arrTex);let a=e.createTexture();return a?(e.bindTexture(e.TEXTURE_2D_ARRAY,a),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage3D(e.TEXTURE_2D_ARRAY,0,e.RGBA8,t,n,r,0,e.RGBA,e.UNSIGNED_BYTE,null),iA.arrTex=a,iA.arrSize=i,a):null},sA=U({history:{ema:!0},name:`Chronophotography`,func:(e,t=Ek)=>{iA=rA(t);let n=Math.max(2,Math.min(wk,Math.round(Number(t.exposures??Ek.exposures)))),r=Math.max(1,Math.round(Number(t.interval??Ek.interval))),i=String(t.blendMode??Ek.blendMode),a=String(t.fadeMode??Ek.fadeMode),s=!!(t.isolateSubject??Ek.isolateSubject),c=t._ema??null,l=Number(t._frameIndex??0),u=e.width,d=e.height,f=L();if(!f)return ie(u,d);let{gl:p,canvas:m}=f,h=(e=>tA||=o(e,eA,[`u_frames`,`u_ema`,`u_filled`,`u_oldestLayer`,`u_capacity`,`u_blendMode`,`u_fadeMode`,`u_isolate`,`u_haveEma`]))(p),g=I(p);q(m,u,d),(iA.expW!==u||iA.expH!==d||iA.expCount!==n||iA.expInterval!==r||l===0)&&(iA.expW=u,iA.expH=d,iA.expCount=n,iA.expInterval=r,iA.expHead=0,iA.expFilled=0,iA.frameSinceCapture=r);let _=oA(p,u,d,n);if(!_)return ie(u,d);if(iA.frameSinceCapture++,iA.frameSinceCapture>=r){let t=iA.expHead%n;p.bindTexture(p.TEXTURE_2D_ARRAY,_),p.pixelStorei(p.UNPACK_FLIP_Y_WEBGL,!0),p.texSubImage3D(p.TEXTURE_2D_ARRAY,0,0,0,t,u,d,1,p.RGBA,p.UNSIGNED_BYTE,e),iA.expHead++,iA.expFilled=Math.min(iA.expFilled+1,n),iA.frameSinceCapture=0}if(iA.expFilled===0){let t=K(p,`chronophotography:passthrough`,u,d);return G(p,t,e),e}let v=K(p,`chronophotography:ema`,u,d),b=!1;if(c&&c.length===u*d*4){aA&&aA.length===c.length||(aA=new Uint8ClampedArray(c.length));for(let e=0;e<c.length;e++)aA[e]=c[e];p.bindTexture(p.TEXTURE_2D,v.tex),p.pixelStorei(p.UNPACK_FLIP_Y_WEBGL,!0),p.texSubImage2D(p.TEXTURE_2D,0,0,0,u,d,p.RGBA,p.UNSIGNED_BYTE,aA),b=!0}let x=((iA.expHead-iA.expFilled)%n+n)%n;y(p,null,u,d,h,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D_ARRAY,_),p.uniform1i(h.uniforms.u_frames,0),p.activeTexture(p.TEXTURE1),p.bindTexture(p.TEXTURE_2D,v.tex),p.uniform1i(h.uniforms.u_ema,1),p.uniform1i(h.uniforms.u_filled,iA.expFilled),p.uniform1i(h.uniforms.u_oldestLayer,x),p.uniform1i(h.uniforms.u_capacity,n),p.uniform1i(h.uniforms.u_blendMode,(e=>e===Sk.AVERAGE?1:e===Sk.DARKEN?2:0)(i)),p.uniform1i(h.uniforms.u_fadeMode,(e=>e===Ck.TAIL?1:e===Ck.HEAD?2:0)(a)),p.uniform1f(h.uniforms.u_isolate,+!!s),p.uniform1f(h.uniforms.u_haveEma,+!!b)},g);let S=V(m,u,d);return S?(J(`Chronophotography`,`WebGL2`,`exp=${n} blend=${i}`),S):ie(u,d)},optionTypes:Tk,options:Ek,defaults:Ek,description:`Multiple exposures of moving subjects — Marey's stroboscopic photography`,temporal:!0,requiresGL:!0}),cA={strength:{type:P,range:[0,3],step:.1,default:1.5,desc:`Intensity of the complementary ghost`},threshold:{type:P,range:[5,80],step:1,default:20,desc:`Minimum scene change before a ghost appears`}},lA={strength:cA.strength.default,threshold:cA.threshold.default},uA=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_ema;
uniform float u_strength;
uniform float u_threshold;

void main() {
  vec4 cur = texture(u_source, v_uv);
  vec4 emaC = texture(u_ema, v_uv);
  vec3 c = cur.rgb * 255.0;
  vec3 e = emaC.rgb * 255.0;

  float lumaLoss = ((e.r - c.r) + (e.g - c.g) + (e.b - c.b)) / 3.0;
  float ghost = 0.0;
  if (lumaLoss > u_threshold) {
    ghost = min(1.0, (lumaLoss - u_threshold) / 80.0) * u_strength * 0.5;
  }
  vec3 inv = vec3(255.0) - e;
  vec3 rgb = clamp(c + (inv - c) * ghost, 0.0, 255.0) / 255.0;
  fragColor = vec4(rgb, cur.a);
}
`,dA=null,fA=(e,t,n,r)=>{if(t.emaTex&&t.emaW===n&&t.emaH===r)return t.emaTex;t.emaTex&&e.deleteTexture(t.emaTex);let i=e.createTexture();return i?(e.bindTexture(e.TEXTURE_2D,i),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,n,r,0,e.RGBA,e.UNSIGNED_BYTE,null),t.emaTex=i,t.emaW=n,t.emaH=r,t.emaBuf=null,i):null},pA=U({history:{ema:!0},name:`After-Image`,func:(e,t=lA)=>{let n=Number(t.strength??lA.strength),r=Number(t.threshold??lA.threshold),i=t._ema??null,a=e.width,s=e.height;if(R()&&t._webglAcceleration!==!1&&i){let t=L();if(t){let{gl:c,canvas:l}=t,u=(e=>dA||={ai:o(e,uA,[`u_source`,`u_ema`,`u_strength`,`u_threshold`]),emaTex:null,emaW:0,emaH:0,emaBuf:null})(c),d=I(c);q(l,a,s);let f=K(c,`afterImage:source`,a,s);G(c,f,e);let p=fA(c,u,a,s);if(p){u.emaBuf&&u.emaBuf.length===i.length||(u.emaBuf=new Uint8ClampedArray(i.length));let e=u.emaBuf;e.set(i),c.bindTexture(c.TEXTURE_2D,p),c.pixelStorei(c.UNPACK_FLIP_Y_WEBGL,!0),c.texSubImage2D(c.TEXTURE_2D,0,0,0,a,s,c.RGBA,c.UNSIGNED_BYTE,e),y(c,null,a,s,u.ai,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.ai.uniforms.u_source,0),c.activeTexture(c.TEXTURE1),c.bindTexture(c.TEXTURE_2D,p),c.uniform1i(u.ai.uniforms.u_ema,1),c.uniform1f(u.ai.uniforms.u_strength,n),c.uniform1f(u.ai.uniforms.u_threshold,r)},d);let t=V(l,a,s);if(t)return J(`After-Image`,`WebGL2`,`strength=${n} thresh=${r}`),t}}}h(`After-Image`,!1,i?`fallback JS`:`no EMA yet`);let c=H(e,!1),l=e.getContext(`2d`),u=c.getContext(`2d`);if(!l||!u)return e;let d=l.getImageData(0,0,a,s).data,f=new Uint8ClampedArray(d.length);if(!i)return f.set(d),u.putImageData(new ImageData(f,a,s),0,0),c;for(let e=0;e<d.length;e+=4){let t=d[e],a=d[e+1],o=d[e+2],s=i[e],c=i[e+1],l=i[e+2],u=(s-t+(c-a)+(l-o))/3,p=0;u>r&&(p=Math.min(1,(u-r)/80)*n*.5);let m=255-s,h=255-c,g=255-l;f[e]=Math.min(255,Math.max(0,Math.round(t+(m-t)*p))),f[e+1]=Math.min(255,Math.max(0,Math.round(a+(h-a)*p))),f[e+2]=Math.min(255,Math.max(0,Math.round(o+(g-o)*p))),f[e+3]=d[e+3]}return u.putImageData(new ImageData(f,a,s),0,0),c},optionTypes:cA,options:lA,defaults:lA,description:`Complementary-colored ghost when bright objects move away — retinal fatigue simulation`,temporal:!0});hr(()=>{dA=null});var mA=(e,t=0)=>Number.isFinite(e)?e:t,hA=e=>Math.max(0,Math.min(1,mA(e))),gA=(e,t,n)=>{let r=hA(e),i=Math.max(0,Math.min(40,mA(t)));return(r-hA(n))*i},_A=(e,t)=>{let[n,r,i]=e.map(e=>mA(e)),[a,o,s]=t.map(e=>mA(e));return[.4561*n+.500484*r+.176381*i-.0434706*a-.0879388*o-.00155529*s,-.0400822*n-.0378246*r-.0157589*i+.378476*a+.73364*o-.0184503*s,-.0152161*n-.0205971*r-.00546856*i-.0721527*a-.112961*o+1.2264*s]},vA={RED_CYAN:`RED_CYAN`,RED_GREEN:`RED_GREEN`,MAGENTA_GREEN:`MAGENTA_GREEN`,YELLOW_BLUE:`YELLOW_BLUE`},yA={LUMINANCE:`LUMINANCE`,EDGE:`EDGE`,CONSTANT:`CONSTANT`,SHAPE:`SHAPE`},bA={strength:{type:P,range:[0,40],step:.5,default:12,desc:`Maximum total horizontal disparity between the synthetic eye views`},convergence:{type:P,range:[0,1],step:.01,default:.5,desc:`Depth proxy placed at zero disparity; lower and higher values cross in opposite directions`},mode:{type:l,options:[{name:`Optimized red / cyan`,value:vA.RED_CYAN},{name:`Grayscale red / green`,value:vA.RED_GREEN},{name:`Grayscale magenta / green`,value:vA.MAGENTA_GREEN},{name:`Grayscale yellow / blue`,value:vA.YELLOW_BLUE}],default:vA.RED_CYAN,desc:`Glasses color pair; red/cyan uses the Dubois least-squares projection`},depthSource:{type:l,options:[{name:`Luminance relief`,value:yA.LUMINANCE},{name:`Guessed shape`,value:yA.SHAPE,desc:`Things stand out from the background, whatever their color.`},{name:`Edge relief`,value:yA.EDGE},{name:`Flat plane`,value:yA.CONSTANT}],default:yA.LUMINANCE,desc:`Single-image proxy used to synthesize disparity; it is not true scene depth`}},xA={strength:bA.strength.default,convergence:bA.convergence.default,mode:bA.mode.default,depthSource:bA.depthSource.default},SA={RED_CYAN:0,RED_GREEN:1,MAGENTA_GREEN:2,YELLOW_BLUE:3},CA={LUMINANCE:0,EDGE:1,CONSTANT:2,SHAPE:3},wA=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_strength;
uniform float u_convergence;
uniform int   u_mode;       // 0 RED_CYAN .. 3 YELLOW_BLUE
uniform int   u_depthSource; // 0 LUMINANCE, 1 EDGE, 2 CONSTANT, 3 SHAPE
uniform sampler2D u_shape;

float lum(vec3 c) { return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; }

vec4 samplePoint(float sx, float sy) {
  float cx = clamp(floor(sx + 0.5), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy + 0.5), 0.0, u_res.y - 1.0);
  return texture(u_source, vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y));
}

vec4 sampleBilinearPx(float sx, float sy) {
  vec2 p = clamp(vec2(sx, sy), vec2(0.0), u_res - vec2(1.0));
  vec2 p0 = floor(p);
  vec2 f = p - p0;
  vec4 a = samplePoint(p0.x, p0.y);
  vec4 b = samplePoint(p0.x + 1.0, p0.y);
  vec4 c = samplePoint(p0.x, p0.y + 1.0);
  vec4 d = samplePoint(p0.x + 1.0, p0.y + 1.0);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

vec3 srgbToLinear(vec3 c) {
  vec3 low = c / 12.92;
  vec3 high = pow((c + 0.055) / 1.055, vec3(2.4));
  return mix(low, high, step(vec3(0.04045), c));
}

vec3 linearToSrgb(vec3 c) {
  vec3 v = max(c, vec3(0.0));
  vec3 low = v * 12.92;
  vec3 high = 1.055 * pow(v, vec3(1.0 / 2.4)) - 0.055;
  return mix(low, high, step(vec3(0.0031308), v));
}

// Sobel magnitude on the luminance channel.
float sobelLum(float x, float y) {
  float a = lum(samplePoint(x - 1.0, y - 1.0).rgb);
  float b = lum(samplePoint(x,       y - 1.0).rgb);
  float c = lum(samplePoint(x + 1.0, y - 1.0).rgb);
  float d = lum(samplePoint(x - 1.0, y      ).rgb);
  float f = lum(samplePoint(x + 1.0, y      ).rgb);
  float g = lum(samplePoint(x - 1.0, y + 1.0).rgb);
  float h = lum(samplePoint(x,       y + 1.0).rgb);
  float i = lum(samplePoint(x + 1.0, y + 1.0).rgb);
  float gx = (c + 2.0 * f + i) - (a + 2.0 * d + g);
  float gy = (g + 2.0 * h + i) - (a + 2.0 * b + c);
  return clamp(sqrt(gx * gx + gy * gy), 0.0, 1.0);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float depth;
  if (u_depthSource == 2) depth = 1.0;
  else if (u_depthSource == 3) depth = texture(u_shape, v_uv).r;
  else if (u_depthSource == 1) depth = sobelLum(x, y);
  else depth = lum(samplePoint(x, y).rgb);

  float disparity = (clamp(depth, 0.0, 1.0) - u_convergence) * u_strength;
  vec3 L = srgbToLinear(sampleBilinearPx(x - disparity * 0.5, y).rgb);
  vec3 R = srgbToLinear(sampleBilinearPx(x + disparity * 0.5, y).rgb);

  vec3 linearRgb;
  if (u_mode == 0) {
    linearRgb = vec3(
      dot(vec3( 0.4561,     0.500484,   0.176381),   L) + dot(vec3(-0.0434706, -0.0879388, -0.00155529), R),
      dot(vec3(-0.0400822, -0.0378246, -0.0157589),  L) + dot(vec3( 0.378476,   0.73364,   -0.0184503),  R),
      dot(vec3(-0.0152161, -0.0205971, -0.00546856), L) + dot(vec3(-0.0721527, -0.112961,   1.2264),      R)
    );
  } else {
    float leftY = lum(L);
    float rightY = lum(R);
    if (u_mode == 1) linearRgb = vec3(leftY, rightY, 0.0);
    else if (u_mode == 2) linearRgb = vec3(leftY, rightY, leftY);
    else linearRgb = vec3(leftY, leftY, rightY);
  }
  vec3 rgb = linearToSrgb(clamp(linearRgb, 0.0, 1.0));

  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  float a = texture(u_source, suv).a;
  fragColor = vec4(clamp(rgb, 0.0, 1.0), a);
}
`,TA=null,EA=U({name:`Anaglyph`,func:(e,t=xA)=>{let n={...xA,...t},{strength:r,convergence:i,mode:a,depthSource:s}=n,c=e.width,l=e.height;if(R()&&n._webglAcceleration!==!1){let t=L();if(t){let{gl:n,canvas:u}=t,d=(e=>TA||={ana:o(e,wA,[`u_source`,`u_res`,`u_strength`,`u_convergence`,`u_mode`,`u_depthSource`,`u_shape`])})(n),f=I(n);q(u,c,l);let p=K(n,`anaglyph:source`,c,l);G(n,p,e);let m=s===yA.SHAPE?wt(n,p,c,l):null;y(n,null,c,l,d.ana,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,p.tex),n.uniform1i(d.ana.uniforms.u_source,0),n.uniform2f(d.ana.uniforms.u_res,c,l),n.uniform1f(d.ana.uniforms.u_strength,r),n.uniform1f(d.ana.uniforms.u_convergence,i),n.uniform1i(d.ana.uniforms.u_mode,SA[a]??0),m&&(n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,m.tex),n.uniform1i(d.ana.uniforms.u_shape,1));let e=m||s!==yA.SHAPE;n.uniform1i(d.ana.uniforms.u_depthSource,e?CA[s]??0:0)},f);let h=V(u,c,l);if(h)return J(`Anaglyph`,`WebGL2`,`${a} ${s}`),h}}h(`Anaglyph`,!1,`fallback JS`);let u=H(e,!1),d=e.getContext(`2d`),f=u.getContext(`2d`);if(!d||!f)return e;let p=d.getImageData(0,0,c,l).data,m=new Uint8ClampedArray(p.length),_=s===yA.CONSTANT?null:g(p,c,l),v=s===yA.EDGE&&_?C(_,c,l).magnitude:null,b=[0,0,0,0],x=[0,0,0,0],S=e=>{let t=un(0,255,e)/255;return t<=.04045?t/12.92:((t+.055)/1.055)**2.4},w=e=>{let t=un(0,1,e),n=t<=.0031308?t*12.92:1.055*t**(1/2.4)-.055;return Math.round(n*255)};for(let e=0;e<l;e++)for(let t=0;t<c;t++){let n=z(t,e,c),o=gA(s===yA.CONSTANT?1:s===yA.EDGE?Math.min(1,(v[e*c+t]||0)/255):(_[e*c+t]||0)/255,r,i);or(p,c,l,t-o*.5,e,b),or(p,c,l,t+o*.5,e,x);let u=[S(b[0]),S(b[1]),S(b[2])],d=[S(x[0]),S(x[1]),S(x[2])],f;if(a===vA.RED_CYAN)f=_A(u,d);else if(a===vA.RED_GREEN)f=[.2126*u[0]+.7152*u[1]+.0722*u[2],.2126*d[0]+.7152*d[1]+.0722*d[2],0];else if(a===vA.MAGENTA_GREEN){let e=.2126*u[0]+.7152*u[1]+.0722*u[2];f=[e,.2126*d[0]+.7152*d[1]+.0722*d[2],e]}else{let e=.2126*u[0]+.7152*u[1]+.0722*u[2];f=[e,e,.2126*d[0]+.7152*d[1]+.0722*d[2]]}m[n]=w(f[0]),m[n+1]=w(f[1]),m[n+2]=w(f[2]),m[n+3]=p[n+3]}return f.putImageData(new ImageData(m,c,l),0,0),u},optionTypes:bA,options:xA,defaults:xA,description:`Single-image synthetic stereo anaglyph with convergence-centered disparity and a linear-light Dubois red/cyan projection`}),ej={RGB:0,R:1,G:2,B:3,LUMA:4,REFERENCE:5},tj=JSON.stringify([[0,0],[255,255]]),nj=e=>{try{let t=JSON.parse(e);if(!Array.isArray(t))return[[0,0],[255,255]];let n=t.filter(e=>Array.isArray(e)&&e.length>=2).map(e=>{let t=Number(e[0]),n=Number(e[1]),r=t<=1&&n<=1?t*255:t,i=t<=1&&n<=1?n*255:n;return[Math.max(0,Math.min(255,Math.round(r))),Math.max(0,Math.min(255,Math.round(i)))]}).sort((e,t)=>e[0]-t[0]);return n.length<2?[[0,0],[255,255]]:(n[0][0]!==0&&n.unshift([0,n[0][1]]),n[n.length-1][0]!==255&&n.push([255,n[n.length-1][1]]),n)}catch{return[[0,0],[255,255]]}},rj=e=>{let t=new Uint8Array(256),n=0;for(let r=0;r<256;r++){for(;n<e.length-2&&r>e[n+1][0];)n++;let[i,a]=e[n],[o,s]=e[Math.min(n+1,e.length-1)],c=o===i?0:(r-i)/(o-i);t[r]=Math.max(0,Math.min(255,Math.round(a+(s-a)*c)))}return t},ij={channel:{type:l,options:[{name:`RGB`,value:`RGB`},{name:`Red`,value:`R`},{name:`Green`,value:`G`},{name:`Blue`,value:`B`},{name:`Match reference image`,value:`REFERENCE`,desc:`Match each RGB channel to another picture. Only the curves are saved.`},{name:`Luma`,value:`LUMA`}],default:`RGB`,desc:`Which channel is remapped by the curve`},reference:{type:r,default:``,referenceImage:!0,visibleWhen:e=>e.channel===`REFERENCE`,desc:`Match the input to a local image. Saved as JSON containing three arrays of 33 channel values, from 0 to 255.`},amount:{type:P,range:[0,100],step:1,default:80,visibleWhen:e=>e.channel===`REFERENCE`,desc:`Strength of the reference grade`},points:{visibleWhen:e=>e.channel!==`REFERENCE`,type:le,default:tj,desc:`Tone curve editor. Points are still stored as JSON pairs for saved chains and URLs.`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},aj={reference:``,amount:80,channel:ij.channel.default,points:ij.points.default,palette:{...ij.palette.default,options:{levels:256}}},oj=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_lut;     // 256×1 RGBA LUT
uniform int   u_channel;     // 0 RGB, 1 R, 2 G, 3 B, 4 LUMA
uniform float u_levels;

float lutSample(float v) {
  int idx = int(clamp(floor(v * 255.0 + 0.5), 0.0, 255.0));
  return texelFetch(u_lut, ivec2(idx, 0), 0).r;
}

void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 rgb = c.rgb;

  if(u_channel==5){
    for(int i=0;i<3;i++)rgb[i]=texelFetch(u_lut,ivec2(int(floor(rgb[i]*255.0+0.5)),0),0)[i];
  }else if (u_channel == 0) {
    rgb = vec3(lutSample(rgb.r), lutSample(rgb.g), lutSample(rgb.b));
  } else if (u_channel == 1) {
    rgb.r = lutSample(rgb.r);
  } else if (u_channel == 2) {
    rgb.g = lutSample(rgb.g);
  } else if (u_channel == 3) {
    rgb.b = lutSample(rgb.b);
  } else {
    // LUMA mode: build scale = mappedLum/lum and apply uniformly.
    float lum = 0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b;
    float mapped = lutSample(lum);
    vec3 scaled = clamp(rgb * (mapped / max(lum, 1e-6)), 0.0, 1.0);
    // Black has no color to scale, so near it the lifted value is a gray.
    rgb = mix(vec3(mapped), scaled, clamp(lum * 50.0, 0.0, 1.0));
  }

  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), c.a);
}
`,sj=null,cj=null,lj=e=>{if(cj)return cj;let t=e.createTexture();return t?(e.bindTexture(e.TEXTURE_2D,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),cj=t,t):null},uj=(e,t,n)=>{e.bindTexture(e.TEXTURE_2D,t),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,256,1,0,e.RGBA,e.UNSIGNED_BYTE,n),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0)};function dj(e){let t=new Uint8Array(1024);if(e.channel!==`REFERENCE`){let n=rj(nj(String(e.points??tj)));for(let e=0;e<256;e++)t[4*e]=n[e];return t}let n=[];try{let t=JSON.parse(String(e.reference));Array.isArray(t)&&t.length===3&&t.every(e=>Array.isArray(e)&&e.length===33&&e.every(e=>Number.isFinite(e)&&e>=0&&e<=255))&&(n=t)}catch{}let r=Math.max(0,Math.min(1,Number(e.amount??80)/100));for(let e=0;e<256;e++){let i=e>>3,a=e%8/(i===31?7:8);for(let o=0;o<3;o++){let s=n[o];t[4*e+o]=s?Math.round(e+r*(s[i]+a*(s[i+1]-s[i])-e)):e}}return t}var fj=U({name:`Curves`,func:(e,t=aj)=>{let{channel:n,palette:r}=t,i=e.width,a=e.height,s=dj(t),c=L();if(!c)return e;let{gl:l,canvas:u}=c,d=(e=>sj||={cv:o(e,oj,[`u_source`,`u_lut`,`u_channel`,`u_levels`])})(l),f=I(l),p=lj(l);if(!p)return e;uj(l,p,s),q(u,i,a);let m=K(l,`curves:source`,i,a);G(l,m,e);let h=Z(r);y(l,null,i,a,d.cv,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,m.tex),l.uniform1i(d.cv.uniforms.u_source,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,p),l.uniform1i(d.cv.uniforms.u_lut,1),l.uniform1i(d.cv.uniforms.u_channel,ej[n]??0);let e=r.options;l.uniform1f(d.cv.uniforms.u_levels,h?e?.levels??256:256)},f);let g=V(u,i,a);if(!g)return e;let _=h?g:T(g,i,a,r);return J(`Curves`,`WebGL2`,`channel=${n}${h?``:` +palettePass`}`),_??e},optionTypes:ij,options:aj,defaults:aj,requiresGL:!0,colorOperation:e=>Z(e.palette)?{kind:`curve`,channel:ej[String(e.channel)]??0,lut:dj(e)}:void 0});hr(()=>{cj=null});var pj=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_stitchSize;
uniform float u_gapBetween;
uniform int   u_threadMode;   // 0 = source, 1 = palette-mapped — palette pass applied after readout
uniform vec3  u_fabricColor;  // 0..255

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  // Which tile?
  float cx = floor(jsX / u_stitchSize) * u_stitchSize;
  float cy = floor(jsY / u_stitchSize) * u_stitchSize;

  float startX = cx + u_gapBetween;
  float endX   = min(u_res.x, cx + u_stitchSize - u_gapBetween);
  float startY = cy + u_gapBetween;
  float endY   = min(u_res.y, cy + u_stitchSize - u_gapBetween);

  if (jsX < startX || jsX >= endX || jsY < startY || jsY >= endY) {
    fragColor = vec4(u_fabricColor / 255.0, texture(u_source, v_uv).a);
    return;
  }

  vec4 sum = vec4(0.0);
  for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) {
    vec2 at = min(floor(vec2(cx, cy) + (vec2(i, j) + 0.5) * u_stitchSize / 4.0), u_res - 1.0);
    vec4 c = texture(u_source, vec2((at.x + 0.5) / u_res.x, 1.0 - (at.y + 0.5) / u_res.y));
    sum += vec4(c.rgb * c.a, c.a);
  }
  // No stitch where there is no picture.
  float stitched = clamp(sum.a / 16.0, 0.0, 1.0);
  vec3 thread = sum.a > 0.0 ? sum.rgb / sum.a : u_fabricColor / 255.0;

  float localX = jsX - cx;
  float localY = jsY - cy;
  float d1 = abs(localX - localY) * 0.70710678;
  float d2 = abs(localX + localY - (u_stitchSize - 1.0)) * 0.70710678;
  float halfWidth = max(0.6, u_stitchSize * 0.15);
  float under = clamp(halfWidth - d1 + 0.5, 0.0, 1.0) * stitched;
  float over = clamp(halfWidth - d2 + 0.5, 0.0, 1.0) * stitched;
  float shade1 = 0.9 - 0.25 * (d1 / halfWidth) * (d1 / halfWidth);
  float shade2 = 1.0 - 0.25 * (d2 / halfWidth) * (d2 / halfWidth);
  // The upper thread shades the lower one beside it.
  shade1 *= 1.0 - 0.3 * clamp(halfWidth + 1.5 - d2, 0.0, 1.0);

  vec3 rgb = mix(u_fabricColor / 255.0, thread * max(shade1, 0.0), under);
  rgb = mix(rgb, thread * max(shade2, 0.0), over);
  fragColor = vec4(rgb, texture(u_source, v_uv).a);
}
`,mj=null,hj=(e,t,n,r,i,a,s)=>{let c=L();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>mj||={prog:o(e,pj,[`u_source`,`u_res`,`u_stitchSize`,`u_gapBetween`,`u_threadMode`,`u_fabricColor`])})(l),f=I(l);q(u,t,n);let p=K(l,`crossStitch:source`,t,n);return G(l,p,e),y(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform2f(d.prog.uniforms.u_res,t,n),l.uniform1f(d.prog.uniforms.u_stitchSize,r),l.uniform1f(d.prog.uniforms.u_gapBetween,i),l.uniform1i(d.prog.uniforms.u_threadMode,+!!s),l.uniform3f(d.prog.uniforms.u_fabricColor,a[0],a[1],a[2])},f),V(u,t,n)},gj={SOURCE:`SOURCE`,PALETTE:`PALETTE`},_j={stitchSize:{type:P,range:[4,32],step:1,default:12,desc:`Size of each stitched tile in pixels`},threadColor:{type:l,options:[{name:`Source color`,value:gj.SOURCE},{name:`Palette-mapped`,value:gj.PALETTE}],default:gj.SOURCE,desc:`How stitch thread colors are chosen`},fabricColor:{type:B,default:[240,232,214],desc:`Fabric base color behind the stitches`},gapBetween:{type:P,range:[0,4],step:1,default:1,desc:`Padding between neighboring stitched tiles`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},vj={stitchSize:_j.stitchSize.default,threadColor:_j.threadColor.default,fabricColor:_j.fabricColor.default,gapBetween:_j.gapBetween.default,palette:{..._j.palette.default,options:{levels:256}}},yj=U({name:`Cross Stitch`,func:(e,t=vj)=>{let{stitchSize:n,threadColor:r,fabricColor:i,gapBetween:a,palette:o}=t,s=e.width,c=e.height,l=Z(o),u=r===gj.PALETTE&&!l,d=u?oe(o,k(i[0],i[1],i[2],255),o.options):[i[0],i[1],i[2]],f=hj(e,s,c,n,a,[d[0],d[1],d[2]],r===gj.PALETTE);if(!f)return e;let p=u?T(f,s,c,o):f;return J(`Cross Stitch`,`WebGL2`,`size=${n} mode=${r}${u?`+palettePass`:``}`),p??e},optionTypes:_j,options:vj,defaults:vj,requiresGL:!0}),bj={BLACK:`BLACK`,ORIGINAL:`ORIGINAL`},xj={gain:{type:P,range:[.5,5],step:.1,default:2,desc:`Strength of the motion-reactive echo against the static background`},baseline:{type:l,options:[{name:`Black`,value:bj.BLACK},{name:`Original`,value:bj.ORIGINAL}],default:bj.ORIGINAL,desc:`Whether the stable parts of the image stay visible or fall to black`}},Sj={gain:xj.gain.default,baseline:xj.baseline.default},Cj=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_ema;
uniform float u_gain;
uniform int   u_baseline; // 0 BLACK, 1 ORIGINAL
uniform float u_haveEma;
uniform float u_emaScale;

void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 cur = c.rgb;
  vec3 base = u_baseline == 1 ? cur : vec3(0.0);
  if (u_haveEma < 0.5) {
    fragColor = vec4(base, c.a);
    return;
  }
  vec3 e = texture(u_ema, v_uv).rgb * u_emaScale;
  vec3 d = abs(cur - e) * u_gain;
  fragColor = vec4(clamp(base + d, 0.0, 1.0), c.a);
}
`,wj=null,Tj=U({history:{ema:!0},name:`Echo Combiner`,func:(e,t=Sj)=>{let n=Number(t.gain??Sj.gain),r=String(t.baseline??Sj.baseline),i=t._ema??null,a=e.width,s=e.height,c=L();if(!c)return ie(a,s);let{gl:l,canvas:u}=c,d=(e=>wj||=o(e,Cj,[`u_source`,`u_ema`,`u_gain`,`u_baseline`,`u_haveEma`,`u_emaScale`]))(l),f=I(l);q(u,a,s);let p=K(l,`echoCombiner:source`,a,s);G(l,p,e);let m=!!i&&i.length===a*s*4,h=m?se(l,`echoCombiner:ema`,i,a,s):null;y(l,null,a,s,d,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.uniforms.u_source,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,h?.tex??p.tex),l.uniform1i(d.uniforms.u_ema,1),l.uniform1f(d.uniforms.u_gain,n),l.uniform1i(d.uniforms.u_baseline,+(r===bj.ORIGINAL)),l.uniform1f(d.uniforms.u_haveEma,+!!m),l.uniform1f(d.uniforms.u_emaScale,h?.scale??1)},f);let g=V(u,a,s);return g?(J(`Echo Combiner`,`WebGL2`,`gain=${n} baseline=${r}`),g):ie(a,s)},optionTypes:xj,options:Sj,defaults:Sj,description:`Amplify the difference from the recent average so moving regions resonate while static ones stay grounded`,temporal:!0,requiresGL:!0}),Ej=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec3  u_inkA;
uniform vec3  u_inkB;
uniform vec3  u_paper;
uniform float u_curve;

void main() {
  vec4 c = texture(u_source, v_uv);
  float lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  float density = max(0.0, 1.0 - lum);
  float darkPlate = clamp(pow(density, max(0.25, u_curve)) * 0.9, 0.0, 1.0);
  float accentPlate = clamp(pow(density, 1.0 / max(0.25, u_curve)) * 0.65, 0.0, 1.0);
  vec3 outRgb = mix(u_paper, u_inkB, accentPlate);
  outRgb = mix(outRgb, u_inkA, darkPlate);
  fragColor = vec4(clamp(outRgb, 0.0, 1.0), c.a);
}
`,eM=null,tM=(e,t,n,r,i,a,s)=>{let c=L();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>eM||={prog:o(e,Ej,[`u_source`,`u_inkA`,`u_inkB`,`u_paper`,`u_curve`])})(l),f=I(l);q(u,t,n);let p=K(l,`duplexPrint:source`,t,n);return G(l,p,e),y(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform3f(d.prog.uniforms.u_inkA,r[0]/255,r[1]/255,r[2]/255),l.uniform3f(d.prog.uniforms.u_inkB,i[0]/255,i[1]/255,i[2]/255),l.uniform3f(d.prog.uniforms.u_paper,a[0]/255,a[1]/255,a[2]/255),l.uniform1f(d.prog.uniforms.u_curve,s)},f),V(u,t,n)},nM={inkA:{type:B,default:[28,24,24],desc:`Shadow ink color used for the darker end of the print`},inkB:{type:B,default:[194,58,58],desc:`Accent ink color carried through shadows and midtones, clearing in paper highlights`},mixCurve:{type:P,range:[.5,2],step:.05,default:1,desc:`Bias toward the dark or accent plate across the tonal ramp`},paperColor:{type:B,default:[244,237,224],desc:`Paper stock color visible under the duplex inks`}},rM={inkA:nM.inkA.default,inkB:nM.inkB.default,mixCurve:nM.mixCurve.default,paperColor:nM.paperColor.default},iM=U({name:`Duplex Print`,func:(e,t=rM)=>{let{inkA:n,inkB:r,mixCurve:i,paperColor:a}={...rM,...t},o=tM(e,e.width,e.height,[n[0],n[1],n[2]],[r[0],r[1],r[2]],[a[0],a[1],a[2]],i);return o?(J(`Duplex Print`,`WebGL2`,`curve=${i}`),o):e},optionTypes:nM,options:rM,defaults:rM,description:`Two-ink duplex print with sequential accent and dark plates that clear into visible paper highlights`,requiresGL:!0}),aM=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
uniform vec2  u_dir;     // (1/W, 0) or (0, 1/H)
uniform int   u_radius;  // capped at 32
uniform int   u_inputPremultiplied;

void main() {
  vec4 acc = vec4(0.0);
  float cnt = 0.0;
  for (int k = 0; k <= 64; k++) {
    if (k > 2 * u_radius) break;
    vec2 uv = clamp(v_uv + u_dir * float(k - u_radius),
                    vec2(0.5) / u_res, vec2(1.0) - vec2(0.5) / u_res);
    vec4 sampleColor = texture(u_input, uv);
    if (u_inputPremultiplied == 0) sampleColor.rgb *= sampleColor.a;
    acc += sampleColor;
    cnt += 1.0;
  }
  fragColor = acc / max(1.0, cnt);
}
`,oM=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_facetSize;
uniform float u_jitter;
uniform float u_seamWidth;
uniform vec3  u_lineColor;   // 0..255
uniform uint  u_seed;
uniform int   u_sourcePremultiplied;

uint hashU(int x, int y, int axis) {
  uint h = u_seed
    + uint(x + 1024) * 374761393u
    + uint(y + 1024) * 668265263u
    + uint(axis) * 0xC2B2AE35u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  return h ^ (h >> 16u);
}

float hashF01(int x, int y, int axis) {
  return float(hashU(x, y, axis)) / 4294967296.0;
}

vec2 seedPos(int gx, int gy) {
  float ox = (hashF01(gx, gy, 0) - 0.5) * u_facetSize * u_jitter;
  float oy = (hashF01(gx, gy, 1) - 0.5) * u_facetSize * u_jitter;
  return vec2((float(gx) + 0.5) * u_facetSize + ox,
              (float(gy) + 0.5) * u_facetSize + oy);
}

float distanceSquared(vec2 point, vec2 seed) {
  vec2 d = point - seed;
  return d.x * d.x + d.y * d.y;
}

void main() {
  // fwidth may use one row and column for a whole quad. Measure the two
  // neighbors of this pixel explicitly, sharing its seed calculations.
  ivec2 px = ivec2(v_uv * u_res);
  ivec2 adjacent = px ^ ivec2(1);
  vec2 here = vec2(px.x, u_res.y - 1.0 - float(px.y));
  vec2 pair = vec2(adjacent.x, u_res.y - 1.0 - float(adjacent.y));
  ivec2 cell = ivec2(floor(here / u_facetSize));
  ivec2 other = ivec2(floor(pair / u_facetSize));

  vec3 bestDist = vec3(1e30);
  vec3 secondDist = vec3(1e30);
  vec2  bestSeed = vec2(0.0);

  for (int dy = -1; dy <= 1; dy++) {
    for (int dx = -1; dx <= 1; dx++) {
      vec2 s = seedPos(cell.x + dx, cell.y + dy);
      vec3 dd = vec3(distanceSquared(here, s));
      if (u_seamWidth > 0.0) {
        vec2 sx = cell.x == other.x ? s : seedPos(other.x + dx, cell.y + dy);
        vec2 sy = cell.y == other.y ? s : seedPos(cell.x + dx, other.y + dy);
        dd.y = distanceSquared(vec2(pair.x, here.y), sx);
        dd.z = distanceSquared(vec2(here.x, pair.y), sy);
      }
      if (dd.x < bestDist.x) bestSeed = s;
      secondDist = min(secondDist, max(bestDist, dd));
      bestDist = min(bestDist, dd);
    }
  }

  vec3 border = (sqrt(secondDist) - sqrt(bestDist)) * 0.5;

  float sx = clamp(bestSeed.x, 0.0, u_res.x - 1.0);
  float sy = clamp(bestSeed.y, 0.0, u_res.y - 1.0);
  // Choose the texel before the sampler can round a near-boundary UV.
  vec2 uv = vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y);
  vec4 sampled = texelFetch(u_source, ivec2(uv * u_res), 0);
  if (u_sourcePremultiplied == 1) {
    sampled.rgb = sampled.a > 0.00001 ? sampled.rgb / sampled.a : vec3(0.0);
  }

  float seam = 0.0;
  if (u_seamWidth > 0.0) {
    float aa = max(abs(border.x - border.y) + abs(border.x - border.z), 0.5);
    seam = 1.0 - smoothstep(u_seamWidth - aa, u_seamWidth + aa, border.x);
  }
  vec3 outRgb = mix(sampled.rgb, clamp(u_lineColor / 255.0, 0.0, 1.0), seam);
  fragColor = vec4(clamp(outRgb, 0.0, 1.0), sampled.a);
}
`,sM=null,cM=(e,t,n,r,i,a,s,c,l)=>{let u=L();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>sM||={facet:o(e,oM,[`u_source`,`u_res`,`u_facetSize`,`u_jitter`,`u_seamWidth`,`u_lineColor`,`u_seed`,`u_sourcePremultiplied`]),blur:o(e,aM,[`u_input`,`u_res`,`u_dir`,`u_radius`,`u_inputPremultiplied`])})(d),m=I(d);q(f,t,n);let h=K(d,`facet:source`,t,n);G(d,h,e);let g=h.tex;if(c){let e=Math.max(1,Math.min(32,Math.round(r/2))),i=K(d,`facet:blurH`,t,n),a=K(d,`facet:blurV`,t,n);y(d,i,t,n,p.blur,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.blur.uniforms.u_input,0),d.uniform2f(p.blur.uniforms.u_res,t,n),d.uniform2f(p.blur.uniforms.u_dir,1/t,0),d.uniform1i(p.blur.uniforms.u_radius,e),d.uniform1i(p.blur.uniforms.u_inputPremultiplied,0)},m),y(d,a,t,n,p.blur,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,i.tex),d.uniform1i(p.blur.uniforms.u_input,0),d.uniform2f(p.blur.uniforms.u_res,t,n),d.uniform2f(p.blur.uniforms.u_dir,0,1/n),d.uniform1i(p.blur.uniforms.u_radius,e),d.uniform1i(p.blur.uniforms.u_inputPremultiplied,1)},m),g=a.tex}let _=Number.isFinite(l)?Math.max(0,Math.round(l))>>>0:1;return y(d,null,t,n,p.facet,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,g),d.uniform1i(p.facet.uniforms.u_source,0),d.uniform2f(p.facet.uniforms.u_res,t,n),d.uniform1f(p.facet.uniforms.u_facetSize,r),d.uniform1f(p.facet.uniforms.u_jitter,i),d.uniform1f(p.facet.uniforms.u_seamWidth,a),d.uniform3f(p.facet.uniforms.u_lineColor,s[0],s[1],s[2]),d.uniform1ui(p.facet.uniforms.u_seed,_||1),d.uniform1i(p.facet.uniforms.u_sourcePremultiplied,+!!c)},m),V(f,t,n)},lM={AVERAGE:`AVERAGE`,CENTER:`CENTER`},uM={facetSize:{type:P,range:[6,64],step:1,default:18,desc:`Average width of each faceted cell`},jitter:{type:P,range:[0,1],step:.05,default:.35,desc:`Randomize each cell center for a less rigid grid`},seed:{type:P,range:[0,9999],step:1,default:1618,desc:`Deterministic layout variation independent of size and jitter`},seamWidth:{type:P,range:[0,6],step:1,default:1,desc:`Dark seam width between facets`},lineColor:{type:B,default:[28,26,24],desc:`Color of the facet seams`},fillMode:{type:l,options:[{name:`Local mean`,value:lM.AVERAGE},{name:`Center sample`,value:lM.CENTER}],default:lM.AVERAGE,desc:`Use a nearby square-window mean or sample the exact cell center`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},dM={facetSize:uM.facetSize.default,jitter:uM.jitter.default,seed:uM.seed.default,seamWidth:uM.seamWidth.default,lineColor:uM.lineColor.default,fillMode:uM.fillMode.default,palette:{...uM.palette.default,options:{levels:256}}},fM=U({name:`Facet`,func:(e,t=dM)=>{let n=t.facetSize??dM.facetSize,r=t.jitter??dM.jitter,i=t.seed??dM.seed,a=t.seamWidth??dM.seamWidth,o=t.lineColor??dM.lineColor,s=t.fillMode??dM.fillMode,c=t.palette??dM.palette,l=e.width,u=e.height,d=cM(e,l,u,Math.max(1,Math.round(n)),r,Math.max(0,Math.round(a)),[o[0],o[1],o[2]],s===lM.AVERAGE,Math.max(0,Math.round(i)));if(!d)return e;let f=Z(c),p=f?d:T(d,l,u,c);return J(`Facet`,`WebGL2`,`size=${n} fill=${s}${f?``:`+palettePass`}`),p??e},options:dM,optionTypes:uM,defaults:dM,description:`Break the image into seeded faceted planes with antialiased seams and center or local-mean color`,requiresGL:!0}),pM={LOW:`LOW`,HIGH:`HIGH`,BAND:`BAND`},mM={mode:{type:l,options:[{name:`Low-pass`,value:pM.LOW,desc:`Keeps broad shapes and blurs detail.`},{name:`High-pass`,value:pM.HIGH,desc:`Keeps edges and fine detail.`},{name:`Band-pass`,value:pM.BAND,desc:`Keeps detail of a chosen size.`}],default:pM.HIGH,desc:`Which frequency band to keep`},radius:{type:P,range:[1,24],step:1,default:6,desc:`Approximate cutoff radius for the low-frequency blur`},bandWidth:{type:P,range:[1,24],step:1,default:6,desc:`Additional blur width used for the outer edge of band-pass mode`},gain:{type:P,range:[0,4],step:.05,default:1.5,desc:`Boost the kept band before remapping back into the image`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},hM={mode:mM.mode.default,radius:mM.radius.default,bandWidth:mM.bandWidth.default,gain:mM.gain.default,palette:{...mM.palette.default,options:{levels:256}}},gM=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_texel;
uniform int   u_radius;
uniform float u_sigma;

void main() {
  vec4 acc = vec4(0.0);
  float wsum = 0.0;
  float inv2s2 = 1.0 / (2.0 * u_sigma * u_sigma);
  for (int k = -u_radius; k <= u_radius; k++) {
    float w = exp(-float(k * k) * inv2s2);
    acc += w * texture(u_source, v_uv + vec2(float(k), 0.0) * u_texel);
    wsum += w;
  }
  fragColor = acc / wsum;
}
`,_M=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_texel;
uniform int   u_radius;
uniform float u_sigma;

void main() {
  vec4 acc = vec4(0.0);
  float wsum = 0.0;
  float inv2s2 = 1.0 / (2.0 * u_sigma * u_sigma);
  for (int k = -u_radius; k <= u_radius; k++) {
    float w = exp(-float(k * k) * inv2s2);
    acc += w * texture(u_source, v_uv + vec2(0.0, float(k)) * u_texel);
    wsum += w;
  }
  fragColor = acc / wsum;
}
`,vM=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_lowA;
uniform sampler2D u_lowB;
uniform float u_gain;
uniform int   u_mode;          // 0 LOW, 1 HIGH, 2 BAND
uniform int   u_paletteLevels;

${v}

void main() {
  vec4 src = texture(u_source, v_uv);
  vec3 a = texture(u_lowA, v_uv).rgb;
  vec3 rgb;
  if (u_mode == 0) {
    rgb = a * 255.0;
  } else if (u_mode == 1) {
    rgb = clamp(128.0 + (src.rgb - a) * 255.0 * u_gain, 0.0, 255.0);
  } else {
    vec3 b = texture(u_lowB, v_uv).rgb;
    rgb = clamp(128.0 + (a - b) * 255.0 * u_gain, 0.0, 255.0);
  }
  if (u_paletteLevels >= 2 && u_paletteLevels < 256) {
    rgb = applyNearestLevelsRGB(rgb, u_paletteLevels);
  }
  fragColor = vec4(rgb / 255.0, src.a);
}
`,yM=null,bM=null,xM=null,SM=(e,t,n,r,i,a,s,c)=>{let l=Sc(c),u=(e=>yM||=o(e,gM,[`u_source`,`u_texel`,`u_radius`,`u_sigma`]))(e),d=(e=>bM||=o(e,_M,[`u_source`,`u_texel`,`u_radius`,`u_sigma`]))(e),f=K(e,a,n,r),p=K(e,s,n,r);return y(e,f,n,r,u,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,i),e.uniform1i(u.uniforms.u_source,0),e.uniform2f(u.uniforms.u_texel,1/n,1/r),e.uniform1i(u.uniforms.u_radius,c),e.uniform1f(u.uniforms.u_sigma,l)},t),y(e,p,n,r,d,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,f.tex),e.uniform1i(d.uniforms.u_source,0),e.uniform2f(d.uniforms.u_texel,1/n,1/r),e.uniform1i(d.uniforms.u_radius,c),e.uniform1f(d.uniforms.u_sigma,l)},t),p},CM=U({name:`Frequency Filter`,func:(e,t=hM)=>{let n=pt(t.mode,[pM.LOW,pM.HIGH,pM.BAND],hM.mode),r=W(t.radius,hM.radius,1,24,!0),i=W(t.bandWidth,hM.bandWidth,1,24,!0),a=W(t.gain,hM.gain,0,4,!1),s=t.palette??hM.palette,c=e.width,l=e.height,u=L();if(!u)return ie(c,l);let{gl:d,canvas:f}=u,p=I(d);q(f,c,l);let m=K(d,`frequencyFilter:source`,c,l);G(d,m,e);let h=SM(d,p,c,l,m.tex,`frequencyFilter:tempA`,`frequencyFilter:lowA`,r),g=n===pM.BAND?SM(d,p,c,l,m.tex,`frequencyFilter:tempB`,`frequencyFilter:lowB`,r+i):h,_=s.options,v=s===hM.palette||s.name===`nearest`,b=v?_?.levels??256:256,x=(e=>xM||=o(e,vM,[`u_source`,`u_lowA`,`u_lowB`,`u_gain`,`u_mode`,`u_paletteLevels`]))(d);y(d,null,c,l,x,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,m.tex),d.uniform1i(x.uniforms.u_source,0),d.activeTexture(d.TEXTURE1),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(x.uniforms.u_lowA,1),d.activeTexture(d.TEXTURE2),d.bindTexture(d.TEXTURE_2D,g.tex),d.uniform1i(x.uniforms.u_lowB,2),d.uniform1f(x.uniforms.u_gain,a),d.uniform1i(x.uniforms.u_mode,(e=>e===pM.LOW?0:e===pM.BAND?2:1)(n)),d.uniform1i(x.uniforms.u_paletteLevels,Math.max(1,Math.min(256,Math.round(b))))},p);let S=V(f,c,l);if(!S)return ie(c,l);let C=v||Z(s),w=C?S:T(S,c,l,s,t._wasmAcceleration!==!1)||S;return J(`Frequency Filter`,`WebGL2`,`mode=${n} r=${r}${C?``:`+palettePass`}`),w},optionTypes:mM,options:hM,defaults:hM,description:`Low, high, or mid-band frequency separation via Gaussian (and difference-of-Gaussian) spatial-domain filtering`,requiresGL:!0}),wM=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_twist;     // turns per log-radius step
uniform float u_rInner;
uniform float u_rOuter;
uniform float u_angle;     // overall rotation (radians)
uniform float u_levels;

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float cx = u_res.x * 0.5;
  float cy = u_res.y * 0.5;
  float dx = x - cx;
  float dy = y - cy;
  // Keep the spiral's center fixed. atan(0, 0) has no defined value.
  bool center = dx == 0.0 && dy == 0.0;
  float r = max(1e-3, sqrt(dx * dx + dy * dy));
  float theta = atan(dy, center ? 1.0 : dx);

  // Log-polar → apply twist → back to polar. The twist shears along the
  // log-radius axis, which is what makes the recursion visually "spiral".
  float logR = log(r);
  // Shift theta by u_twist * logR so the spiral self-matches.
  float theta2 = theta + u_twist * logR + u_angle;
  // Wrap the log-radius into [log(rInner), log(rOuter)] so the spiral
  // loops back into the visible image at each period.
  float logMin = log(u_rInner);
  float logMax = log(u_rOuter);
  float span = logMax - logMin;
  float logR2 = logMin + mod(logR - logMin, span);
  float r2 = center ? 0.0 : exp(logR2);

  float sx = cx + r2 * cos(theta2);
  float sy = cy + r2 * sin(theta2);
  sx = clamp(sx, 0.0, u_res.x - 1.0);
  sy = clamp(sy, 0.0, u_res.y - 1.0);
  vec4 c = texture(u_source, vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y));

  vec3 rgb = c.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, c.a);
}
`,TM={twist:{type:P,range:[-2,2],step:.01,default:.3,desc:`Twist per log-radius step (controls the spiral tightness)`},rInner:{type:P,range:[1,200],step:1,default:40,desc:`Inner radius (px)`},rOuter:{type:P,range:[10,2048],step:1,default:400,desc:`Outer radius (px)`},angle:{type:P,range:[0,360],step:1,default:0,desc:`Overall rotation (degrees)`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},EM={twist:TM.twist.default,rInner:TM.rInner.default,rOuter:TM.rOuter.default,angle:TM.angle.default,palette:{...TM.palette.default,options:{levels:256}}},eN=null,tN=U({name:`Droste`,func:(e,t=EM)=>{let{twist:n,angle:r,palette:i}=t,a=Math.max(1,Math.min(t.rInner,t.rOuter)),s=Math.max(a*1.1,t.rInner,t.rOuter),c=e.width,l=e.height;if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:u,canvas:d}=t,f=(e=>eN||={prog:o(e,wM,[`u_source`,`u_res`,`u_twist`,`u_rInner`,`u_rOuter`,`u_angle`,`u_levels`])})(u),p=I(u);q(d,c,l);let m=K(u,`droste:source`,c,l);G(u,m,e),u.bindTexture(u.TEXTURE_2D,m.tex),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MIN_FILTER,u.LINEAR),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MAG_FILTER,u.LINEAR),y(u,null,c,l,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.prog.uniforms.u_source,0),u.uniform2f(f.prog.uniforms.u_res,c,l),u.uniform1f(f.prog.uniforms.u_twist,n),u.uniform1f(f.prog.uniforms.u_rInner,a),u.uniform1f(f.prog.uniforms.u_rOuter,s),u.uniform1f(f.prog.uniforms.u_angle,r*Math.PI/180);let e=Z(i),t=i.options;u.uniform1f(f.prog.uniforms.u_levels,e?t?.levels??256:256)},p);let h=V(d,c,l);if(h){let e=Z(i),t=e?h:T(h,c,l,i);if(t)return J(`Droste`,`WebGL2`,`twist=${n} r=[${a},${s}]${e?``:`+palettePass`}`),t}}}return h(`Droste`,!1,`needs WebGL2`),H(e,!0)},optionTypes:TM,options:EM,defaults:EM,description:`Log-polar spiral recursion — pulls the image into itself Escher-style. Twist controls the spiral, rInner/rOuter bound the recursion radius`,noWASM:`Pure per-pixel warp; GL natural fit.`}),nN=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_cylR;        // Mirror radius (px)
uniform float u_maxR;        // Outer radius of the anamorphic annulus
uniform float u_twist;       // Angular twist around the cylinder (radians)
uniform float u_levels;

float am_annulusHeight(float r, float cylR, float maxR) {
  float span = max(1e-3, maxR - cylR);
  return clamp((maxR - r) / span, 0.0, 1.0);
}
float am_discHeight(float r, float cylR) {
  return clamp(r / max(1e-3, cylR), 0.0, 1.0);
}
float am_angleU(float theta, float twist) {
  float u = (theta + twist) / 6.28318530717958647;
  return u - floor(u);
}


void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float cx = u_res.x * 0.5;
  float cy = u_res.y * 0.5;
  float dx = x - cx;
  float dy = y - cy;
  float r = length(vec2(dx, dy));
  float theta = atan(dy, dx);
  float u = am_angleU(theta, u_twist);

  float v;
  if (r < u_cylR) {
    v = am_discHeight(r, u_cylR);            // inner mirror-preview disc
  } else if (r <= u_maxR) {
    v = am_annulusHeight(r, u_cylR, u_maxR); // linear reflection map
  } else {
    fragColor = vec4(0.0, 0.0, 0.0, 0.0);    // beyond the drawing
    return;
  }

  float sx = clamp(u * u_res.x, 0.0, u_res.x - 1.0);
  float sy = clamp(v * u_res.y, 0.0, u_res.y - 1.0);
  vec4 c = texture(u_source, vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y));
  vec3 rgb = c.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, c.a);
}
`,rN={cylinderRadius:{type:P,range:[10,400],step:1,default:80,desc:`Mirror radius (px) — below this is the 'reflection' view`},maxRadius:{type:P,range:[50,2048],step:1,default:500,desc:`Outer radius of the distorted annulus`},twist:{type:P,range:[0,360],step:1,default:0,desc:`Angular twist around the cylinder (degrees)`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},iN={cylinderRadius:rN.cylinderRadius.default,maxRadius:rN.maxRadius.default,twist:rN.twist.default,palette:{...rN.palette.default,options:{levels:256}}},aN=null,oN=U({name:`Anamorphic Cylinder`,func:(e,t=iN)=>{let n=W(t.cylinderRadius,iN.cylinderRadius,10,400,!0),r=W(t.maxRadius,iN.maxRadius,50,2048,!0),i=W(t.twist,iN.twist,0,360),a=t.palette??iN.palette,s=e.width,c=e.height;if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:l,canvas:u}=t,d=(e=>aN||={prog:o(e,nN,[`u_source`,`u_res`,`u_cylR`,`u_maxR`,`u_twist`,`u_levels`])})(l),f=I(l);q(u,s,c);let p=K(l,`anamorph:source`,s,c);G(l,p,e),l.bindTexture(l.TEXTURE_2D,p.tex),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MAG_FILTER,l.LINEAR),y(l,null,s,c,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform2f(d.prog.uniforms.u_res,s,c),l.uniform1f(d.prog.uniforms.u_cylR,n),l.uniform1f(d.prog.uniforms.u_maxR,Math.max(r,n+10)),l.uniform1f(d.prog.uniforms.u_twist,i*Math.PI/180);let e=Z(a),t=a.options;l.uniform1f(d.prog.uniforms.u_levels,e?t?.levels??256:256)},f);let m=V(u,s,c);if(m){let e=Z(a),t=e?m:T(m,s,c,a);if(t)return J(`Anamorphic Cylinder`,`WebGL2`,`cyl=${n} max=${r}${e?``:`+palettePass`}`),t}}}return h(`Anamorphic Cylinder`,!1,`needs WebGL2`),H(e,!0)},optionTypes:rN,options:iN,defaults:iN,description:`Cylindrical anamorphosis — classic 'stretched disc' distortion that unwarps when viewed in a reflective cylinder placed at the centre`,noWASM:`Pure per-pixel warp; GL natural fit.`}),sN={highlightColor:{type:B,default:[236,242,250],desc:`Color of washed, unexposed paper highlights`},shadowColor:{type:B,default:[21,43,96],desc:`Prussian-blue color at maximum image density`},exposure:{type:P,range:[-1,1],step:.01,default:0,desc:`Print exposure bias before blue-density formation`},contrast:{type:P,range:[.5,3],step:.05,default:1.4,desc:`Separation between washed paper and dense blue image areas`},grain:{type:P,range:[0,.4],step:.005,default:.06,desc:`Bounded Prussian-blue granulation in normalized tone units`},paperTint:{type:P,range:[0,1],step:.01,default:.3,desc:`Warmth of the washed paper base`},wash:{type:P,range:[0,1],step:.05,default:.8,desc:`Clearing of unexposed sensitizer from paper highlights`},blueDensity:{type:P,range:[0,1],step:.05,default:.9,desc:`Maximum retained Prussian-blue image density`},fiberTexture:{type:P,range:[0,1],step:.02,default:.18,desc:`Directional paper-fiber and coating variation`},invert:{type:X,default:!1,desc:`Reverse positive-image mapping to emulate contact-negative exposure`},palette:{type:Y,default:N,desc:`Optional output palette quantization`}},cN={highlightColor:sN.highlightColor.default,shadowColor:sN.shadowColor.default,exposure:sN.exposure.default,contrast:sN.contrast.default,grain:sN.grain.default,paperTint:sN.paperTint.default,wash:sN.wash.default,blueDensity:sN.blueDensity.default,fiberTexture:sN.fiberTexture.default,invert:sN.invert.default,palette:{...sN.palette.default,options:{levels:256}}},lN=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2 u_res;
uniform vec3 u_highlight;
uniform vec3 u_shadow;
uniform float u_exposure;
uniform float u_contrast;
uniform float u_grain;
uniform float u_paperTint;
uniform float u_wash;
uniform float u_blueDensity;
uniform float u_fiberTexture;
uniform int u_invert;

float hash21(vec2 point) {
  vec3 p = fract(vec3(point.xyx) * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float valueNoise(vec2 point) {
  vec2 cell = floor(point);
  vec2 local = fract(point);
  local = local * local * (3.0 - 2.0 * local);
  float a = hash21(cell);
  float b = hash21(cell + vec2(1.0, 0.0));
  float c = hash21(cell + vec2(0.0, 1.0));
  float d = hash21(cell + vec2(1.0));
  return mix(mix(a, b, local.x), mix(c, d, local.x), local.y);
}

vec3 srgbToLinear(vec3 value) {
  bvec3 cutoff = lessThanEqual(value, vec3(0.04045));
  vec3 low = value / 12.92;
  vec3 high = pow((value + 0.055) / 1.055, vec3(2.4));
  return mix(high, low, cutoff);
}

void main() {
  vec2 pixel = floor(v_uv * u_res);
  vec4 source = texture(u_source, (pixel + 0.5) / u_res);
  vec3 linearSource = srgbToLinear(source.rgb);
  float luminance = dot(linearSource, vec3(0.2126, 0.7152, 0.0722));

  float shifted = clamp(luminance + u_exposure * 0.35, 0.0, 1.0);
  float paperSignal = clamp((shifted - 0.5) * u_contrast + 0.5, 0.0, 1.0);
  float density = u_invert == 1 ? paperSignal : 1.0 - paperSignal;
  density *= u_blueDensity;

  float washedDensity = smoothstep(0.07, 0.78, density);
  density = mix(density, washedDensity, u_wash * 0.72);
  float densityMask = 4.0 * density * (1.0 - density);
  float granulation = (hash21(pixel + 19.0) - 0.5) * u_grain * densityMask;
  density = clamp(density + granulation, 0.0, 1.0);

  float longFiber = sin(pixel.x * 0.12 + valueNoise(pixel / 29.0) * 5.5) * 0.5 + 0.5;
  float crossFiber = sin(pixel.y * 0.21 + valueNoise(pixel.yx / 17.0) * 4.2) * 0.5 + 0.5;
  float fiber = (longFiber * 0.65 + crossFiber * 0.35) - 0.5;
  density = clamp(density + fiber * u_fiberTexture * 0.075 * densityMask, 0.0, 1.0);

  vec3 warmPaper = vec3(0.973, 0.953, 0.902);
  vec3 paper = mix(u_highlight, warmPaper, u_paperTint);
  paper *= 1.0 + fiber * u_fiberTexture * 0.04;
  vec3 blue = u_shadow * mix(0.88, 1.08, valueNoise(pixel * 0.18 + 7.0));
  vec3 result = mix(paper, blue, density);
  fragColor = vec4(clamp(result, 0.0, 1.0), source.a);
}
`,uN=null,dN=U({name:`Cyanotype`,func:(e,t=cN)=>{let{highlightColor:n,shadowColor:r,exposure:i,contrast:a,grain:s,paperTint:c,wash:l,blueDensity:u,fiberTexture:d,invert:f,palette:p}={...cN,...t},m=e.width,h=e.height,g=L();if(!g)return e;let{gl:_,canvas:v}=g,b=(e=>(uN||={cyanotype:o(e,lN,[`u_source`,`u_res`,`u_highlight`,`u_shadow`,`u_exposure`,`u_contrast`,`u_grain`,`u_paperTint`,`u_wash`,`u_blueDensity`,`u_fiberTexture`,`u_invert`])}).cyanotype)(_),x=I(_);q(v,m,h);let S=K(_,`cyanotype:source`,m,h);G(_,S,e),y(_,null,m,h,b,()=>{_.activeTexture(_.TEXTURE0),_.bindTexture(_.TEXTURE_2D,S.tex),_.uniform1i(b.uniforms.u_source,0),_.uniform2f(b.uniforms.u_res,m,h),_.uniform3f(b.uniforms.u_highlight,n[0]/255,n[1]/255,n[2]/255),_.uniform3f(b.uniforms.u_shadow,r[0]/255,r[1]/255,r[2]/255),_.uniform1f(b.uniforms.u_exposure,i),_.uniform1f(b.uniforms.u_contrast,a),_.uniform1f(b.uniforms.u_grain,(e=>Number.isFinite(e)?Math.min(1,Math.max(0,e)):0)(s)),_.uniform1f(b.uniforms.u_paperTint,c),_.uniform1f(b.uniforms.u_wash,l),_.uniform1f(b.uniforms.u_blueDensity,u),_.uniform1f(b.uniforms.u_fiberTexture,d),_.uniform1i(b.uniforms.u_invert,+!!f)},x);let C=V(v,m,h);if(!C)return e;let w=Z(p),E=w?C:T(C,m,h,p);return J(`Cyanotype`,`WebGL2`,`density=${u} wash=${l}${w?``:`+palettePass`}`),E??e},optionTypes:sN,options:cN,defaults:cN,description:`Washed cyanotype paper with bounded Prussian-blue image density, granulation, and directional fibers`,requiresGL:!0}),fN=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_ior;        // "index of refraction" — how much gradients bend rays
uniform float u_scale;      // distortion distance (px)
uniform float u_intensity;  // caustic highlight strength
uniform float u_shadow;     // shadow (defocus) strength
uniform vec3  u_tint;       // caustic highlight colour
uniform float u_levels;
uniform float u_time;

float lum(vec3 c) { return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; }

vec2 grad(vec2 uv, vec2 px) {
  float l = lum(texture(u_source, uv - vec2(px.x, 0.0)).rgb);
  float r = lum(texture(u_source, uv + vec2(px.x, 0.0)).rgb);
  float d = lum(texture(u_source, uv - vec2(0.0, px.y)).rgb);
  float t = lum(texture(u_source, uv + vec2(0.0, px.y)).rgb);
  return vec2(r - l, t - d);
}

void main() {
  vec2 suv = v_uv;
  vec2 onePx = 1.0 / u_res;

  // Refract along the two-octave gradient field. Second octave samples at
  // a coarser step to pick up larger-scale convergence.
  vec2 g1 = grad(suv, onePx);
  vec2 g2 = grad(suv, onePx * 4.0);
  vec2 warp = -(g1 + g2 * 0.6) * u_ior * u_scale;
  vec2 refracted = suv + warp * onePx;

  // Jacobian-of-warp magnitude → caustic brightness. High |dWarp/dpos|
  // means rays are converging/diverging fast → bright or dark focusing. Taken
  // over a few pixels, as a second derivative of single ones is mostly noise.
  vec2 wide = onePx * 3.0;
  vec2 gx = grad(suv + vec2(wide.x, 0.0), wide) - grad(suv - vec2(wide.x, 0.0), wide);
  vec2 gy = grad(suv + vec2(0.0, wide.y), wide) - grad(suv - vec2(0.0, wide.y), wide);
  float div = (gx.x + gy.y) * u_ior;

  vec4 source = texture(u_source, refracted);
  vec3 base = source.rgb;
  // Levels off, so that strong edges do not all turn into flat white.
  float focus = -div * 5.0;
  focus /= 1.0 + abs(focus);
  // Shimmer: a tiny time-driven offset in highlight colour
  float shimmer = 0.5 + 0.5 * sin(u_time + (suv.x + suv.y) * 20.0);

  vec3 rgb;
  if (focus > 0.0) {
    vec3 hl = mix(u_tint / 255.0, vec3(1.0), 0.4 + shimmer * 0.2);
    rgb = base + hl * focus * u_intensity;
  } else {
    rgb = base * mix(1.0, 0.25, -focus * u_shadow);
  }
  rgb = clamp(rgb, 0.0, 1.0);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, source.a);
}
`,pN={scale:{type:P,range:[1,60],step:1,default:16,desc:`Refraction distance (px)`},ior:{type:P,range:[0,4],step:.05,default:1.2,desc:`How strongly the surface bends light`},intensity:{type:P,range:[0,4],step:.05,default:1.6,desc:`Caustic highlight strength`},shadow:{type:P,range:[0,1],step:.05,default:.4,desc:`Defocus shadow strength`},tint:{type:B,default:[255,250,200],desc:`Caustic highlight colour`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},mN={scale:pN.scale.default,ior:pN.ior.default,intensity:pN.intensity.default,shadow:pN.shadow.default,tint:pN.tint.default,palette:{...pN.palette.default,options:{levels:256}}},hN=null,gN=U({name:`Caustics`,func:(e,t=mN)=>{let{scale:n,ior:r,intensity:i,shadow:a,tint:s,palette:c}=t,l=t._frameIndex??0,u=e.width,d=e.height;if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:f,canvas:p}=t,m=(e=>hN||={caustic:o(e,fN,[`u_source`,`u_res`,`u_ior`,`u_scale`,`u_intensity`,`u_shadow`,`u_tint`,`u_levels`,`u_time`])})(f),h=I(f);q(p,u,d);let g=K(f,`caustics:source`,u,d);G(f,g,e),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MIN_FILTER,f.LINEAR),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MAG_FILTER,f.LINEAR),y(f,null,u,d,m.caustic,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,g.tex),f.uniform1i(m.caustic.uniforms.u_source,0),f.uniform2f(m.caustic.uniforms.u_res,u,d),f.uniform1f(m.caustic.uniforms.u_ior,r),f.uniform1f(m.caustic.uniforms.u_scale,n),f.uniform1f(m.caustic.uniforms.u_intensity,i),f.uniform1f(m.caustic.uniforms.u_shadow,a),f.uniform3f(m.caustic.uniforms.u_tint,s[0],s[1],s[2]),f.uniform1f(m.caustic.uniforms.u_time,l*.05%(Math.PI*2));let e=Z(c),t=c.options;f.uniform1f(m.caustic.uniforms.u_levels,e?t?.levels??256:256)},h);let _=V(p,u,d);if(_){let e=Z(c),t=e?_:T(_,u,d,c);if(t)return J(`Caustics`,`WebGL2`,`ior=${r} scale=${n}${e?``:`+palettePass`}`),t}}}return h(`Caustics`,!1,`needs WebGL2`),H(e,!0)},optionTypes:pN,options:mN,defaults:mN,description:`Refract light through the image as if it were a glass surface — bright caustic webs where gradients converge, shadows where they diverge`,noWASM:`Gradient-driven refraction on the GPU has no CPU equivalent that'd be fast enough to be interactive.`}),_N=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2 u_res;

float lum(vec2 at) {
  return dot(texture(u_source, at / u_res).rgb, vec3(0.2126, 0.7152, 0.0722));
}

void main() {
  vec2 p = v_uv * u_res;
  // Where nothing gives a direction, the strokes run diagonally.
  vec2 tensor = vec2(0.0, 0.006);
  for (int j = -2; j <= 2; j++) {
    for (int i = -2; i <= 2; i++) {
      vec2 q = p + vec2(i, j) * 4.0;
      vec2 g = vec2(lum(q + vec2(1.5, 0.0)) - lum(q - vec2(1.5, 0.0)),
                    lum(q + vec2(0.0, 1.5)) - lum(q - vec2(0.0, 1.5)));
      float w = exp(-0.2 * float(i * i + j * j));
      // Twice the angle, turned by 90 degrees from the gradient to the contour.
      tensor += vec2(g.y * g.y - g.x * g.x, -2.0 * g.x * g.y) * w;
    }
  }
  fragColor = vec4(normalize(tensor + vec2(1e-7, 0.0)) * 0.5 + 0.5, 0.0, 1.0);
}
`,vN=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_flow;
uniform vec2  u_res;
uniform float u_grain;    // width of a stroke
uniform float u_reach;    // half its length, in steps
uniform float u_rarity;   // how strong a streak must be, in deviations
uniform vec3  u_inkColor;
uniform vec3  u_paperColor;
uniform float u_t1;       // luminance threshold for 1st hatch layer
uniform float u_t2;       // threshold for the perpendicular 2nd layer
uniform int   u_preserveColor;
uniform float u_levels;

float lum(vec3 c) { return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; }

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

vec2 flowAt(vec2 p, float turned) {
  vec2 twice = texture(u_flow, p / u_res).rg * 2.0 - 1.0;
  float angle = 0.5 * atan(twice.y, twice.x + 1e-6) + turned * 1.57079633;
  return vec2(cos(angle), sin(angle));
}

// Noise along the flow through p, with a mean of 0 and a deviation near 1.
float streak(vec2 p, float turned) {
  vec2 seed = vec2(17.0 + 60.0 * turned, 5.0);
  float sum = noise(p / u_grain + seed) - 0.5, power = 1.0;
  vec2 start = flowAt(p, turned);
  for (int side = 0; side < 2; side++) {
    vec2 at = p, before = side == 0 ? start : -start;
    for (int i = 1; i <= 12; i++) {
      if (float(i) > u_reach) break;
      vec2 dir = flowAt(at, turned);
      if (dot(dir, before) < 0.0) dir = -dir;
      before = dir;
      at += dir * u_grain;
      float w = 1.0 - float(i) / (u_reach + 1.0);
      sum += (noise(at / u_grain + seed) - 0.5) * w;
      power += w * w;
    }
  }
  // Interpolated noise deviates by about 0.2.
  return sum / (0.2 * sqrt(power));
}

// Ink where the streak is stronger than its tone asks for. Thinner strokes
// remain where the tone gets lighter.
float strokes(vec2 p, float turned, float amount) {
  if (amount <= 0.0) return 0.0;
  float limit = u_rarity + (1.0 - amount) * 2.0;
  return smoothstep(limit - 0.2, limit + 0.2, streak(p, turned));
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec3 src = texture(u_source, suv).rgb;
  float L = lum(src);

  // Darker areas get both hatch layers; mid tones only one; bright tones none.
  float layer1 = 1.0 - smoothstep(u_t1 - 0.05, u_t1 + 0.05, L);
  float layer2 = 1.0 - smoothstep(u_t2 - 0.05, u_t2 + 0.05, L);
  float ink = max(strokes(px, 0.0, layer1), strokes(px, 1.0, layer2));

  vec3 paper = u_preserveColor == 1 ? src : u_paperColor / 255.0;
  vec3 inkC = u_inkColor / 255.0;
  vec3 rgb = mix(paper, inkC, ink);
  rgb = clamp(rgb, 0.0, 1.0);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, texture(u_source, v_uv).a);
}
`,yN={spacing:{type:P,range:[2,30],step:.5,default:6,desc:`Average space between hatch strokes (px)`},thickness:{type:P,range:[.5,5],step:.1,default:1.2,desc:`Hatch stroke thickness (px)`},t1:{type:P,range:[0,1],step:.01,default:.7,desc:`Luminance threshold for primary hatch`},t2:{type:P,range:[0,1],step:.01,default:.35,desc:`Luminance threshold for cross-hatch (shadow layer)`},inkColor:{type:B,default:[20,22,28],desc:`Ink colour`},paperColor:{type:B,default:[245,240,228],desc:`Paper colour (when not preserving source)`},preserveColor:{type:X,default:!1,desc:`Keep source colour as the paper (ink strokes over photo) instead of flat paper`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},bN={spacing:yN.spacing.default,thickness:yN.thickness.default,t1:yN.t1.default,t2:yN.t2.default,inkColor:yN.inkColor.default,paperColor:yN.paperColor.default,preserveColor:yN.preserveColor.default,palette:{...yN.palette.default,options:{levels:256}}},xN=e=>{let t=Math.sqrt(-2*Math.log(Math.max(.001,Math.min(.5,e))));return t-(2.30753+.27061*t)/(1+.99229*t+.04481*t*t)},SN=null,CN=U({name:`Flow Crosshatch`,func:(e,t=bN)=>{let{spacing:n,thickness:r,t1:i,t2:a,inkColor:s,paperColor:c,preserveColor:l,palette:u}=t,d=e.width,f=e.height;if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:p,canvas:m}=t,h=(e=>SN||={flow:o(e,_N,[`u_source`,`u_res`]),hatch:o(e,vN,[`u_source`,`u_res`,`u_flow`,`u_grain`,`u_reach`,`u_rarity`,`u_inkColor`,`u_paperColor`,`u_t1`,`u_t2`,`u_preserveColor`,`u_levels`])})(p),g=I(p);q(m,d,f);let _=K(p,`flowCrosshatch:source`,d,f);G(p,_,e);let v=K(p,`flowCrosshatch:flow`,Math.max(1,Math.ceil(d/3)),Math.max(1,Math.ceil(f/3)));p.bindTexture(p.TEXTURE_2D,v.tex),p.texParameteri(p.TEXTURE_2D,p.TEXTURE_MIN_FILTER,p.LINEAR),p.texParameteri(p.TEXTURE_2D,p.TEXTURE_MAG_FILTER,p.LINEAR),y(p,v,v.w,v.h,h.flow,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,_.tex),p.uniform1i(h.flow.uniforms.u_source,0),p.uniform2f(h.flow.uniforms.u_res,d,f)},g),y(p,null,d,f,h.hatch,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,_.tex),p.uniform1i(h.hatch.uniforms.u_source,0),p.uniform2f(h.hatch.uniforms.u_res,d,f),p.activeTexture(p.TEXTURE1),p.bindTexture(p.TEXTURE_2D,v.tex),p.uniform1i(h.hatch.uniforms.u_flow,1);let e=Math.max(1,r);p.uniform1f(h.hatch.uniforms.u_grain,e),p.uniform1f(h.hatch.uniforms.u_reach,Math.max(3,Math.min(12,Math.round(n*2/e)))),p.uniform1f(h.hatch.uniforms.u_rarity,xN(r/n)),p.uniform3f(h.hatch.uniforms.u_inkColor,s[0],s[1],s[2]),p.uniform3f(h.hatch.uniforms.u_paperColor,c[0],c[1],c[2]),p.uniform1f(h.hatch.uniforms.u_t1,i),p.uniform1f(h.hatch.uniforms.u_t2,a),p.uniform1i(h.hatch.uniforms.u_preserveColor,+!!l);let t=Z(u),o=u.options;p.uniform1f(h.hatch.uniforms.u_levels,t?o?.levels??256:256)},g);let b=V(m,d,f);if(b){let e=Z(u),t=e?b:T(b,d,f,u);if(t)return J(`Flow Crosshatch`,`WebGL2`,`spacing=${n}${e?``:`+palettePass`}`),t}}}return h(`Flow Crosshatch`,!1,`needs WebGL2`),H(e,!0)},optionTypes:yN,options:bN,defaults:bN,description:`Crosshatch ink strokes that follow the image's edge flow — hair curves along its strands, cheeks around the cheekbone, instead of a fixed global angle`,noWASM:`Tangent-field hatching at 1280×720 needs the GPU.`}),wN=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_variation;   // 0 Sinusoidal, 1 Spherical, 2 Swirl, 3 Horseshoe, 4 Polar, 5 Heart, 6 Disc, 7 Hyperbolic
uniform float u_amount;
uniform float u_zoom;
uniform float u_rotate;
uniform int   u_taps;        // number of rotated samples to accumulate
uniform vec3  u_tint;
uniform float u_levels;

vec2 variation(vec2 p, int v) {
  float r = length(p);
  float theta = atan(p.y, p.x);
  if (v == 0) return sin(p);
  if (v == 1) return p / (r * r + 1e-4);
  if (v == 2) return vec2(p.x * sin(r * r) - p.y * cos(r * r), p.x * cos(r * r) + p.y * sin(r * r));
  if (v == 3) return (1.0 / (r + 1e-4)) * vec2((p.x - p.y) * (p.x + p.y), 2.0 * p.x * p.y);
  if (v == 4) return vec2(theta / 3.14159, r - 1.0);
  if (v == 5) return r * vec2(sin(theta * r), -cos(theta * r));
  if (v == 6) return (theta / 3.14159) * vec2(sin(3.14159 * r), cos(3.14159 * r));
  return vec2(sin(theta) / max(r, 1e-4), cos(theta) * r);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 uv = (vec2(x, y) + 0.5) / u_res;

  // Map to centred [-1, 1] with aspect preserved.
  vec2 aspect = vec2(u_res.x / u_res.y, 1.0);
  vec2 p = (uv - 0.5) * 2.0 * aspect / u_zoom;

  vec4 accum = vec4(0.0);
  float wSum = 0.0;
  float rot = u_rotate;
  int taps = int(clamp(float(u_taps), 1.0, 8.0));
  for (int i = 0; i < 8; i++) {
    if (i >= taps) break;
    float a = rot + float(i) * 6.2831853 / float(taps);
    float ca = cos(a), sa = sin(a);
    vec2 pr = mat2(ca, -sa, sa, ca) * p;
    vec2 warped = mix(pr, variation(pr, u_variation), u_amount);
    vec2 unrot = mat2(ca, sa, -sa, ca) * warped;
    vec2 back = unrot / aspect / 2.0 + 0.5;
    back = clamp(back, vec2(0.0), vec2(1.0));
    // Flip Y for JS-y source sampling.
    vec4 sampleC = texture(u_source, vec2(back.x, 1.0 - back.y));
    float w = 1.0 / float(taps);
    accum += sampleC * w;
    wSum += w;
  }
  accum /= max(wSum, 1e-4);
  vec3 rgb = accum.rgb;
  // Tint the mean toward flame palette.
  float L = 0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b;
  rgb = mix(rgb, u_tint / 255.0 * (0.4 + L), 0.25);
  rgb = clamp(rgb, 0.0, 1.0);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, accum.a);
}
`,TN={SINUSOIDAL:0,SPHERICAL:1,SWIRL:2,HORSESHOE:3,POLAR:4,HEART:5,DISC:6,HYPERBOLIC:7},EN={variation:{type:l,options:[{name:`Sinusoidal`,value:`SINUSOIDAL`},{name:`Spherical`,value:`SPHERICAL`},{name:`Swirl`,value:`SWIRL`},{name:`Horseshoe`,value:`HORSESHOE`},{name:`Polar`,value:`POLAR`},{name:`Heart`,value:`HEART`},{name:`Disc`,value:`DISC`},{name:`Hyperbolic`,value:`HYPERBOLIC`}],default:`SWIRL`,desc:`IFS variation to apply — each produces a distinct fractal-flame warp`},amount:{type:P,range:[0,1],step:.01,default:.9,desc:`Variation strength (0 = passthrough)`},zoom:{type:P,range:[.3,4],step:.05,default:1.2,desc:`Zoom into the variation field`},rotate:{type:P,range:[0,6.2831],step:.01,default:0,desc:`Rotate before / after the variation`},taps:{type:P,range:[1,8],step:1,default:4,desc:`Rotated sample taps — more = smoother layered flame`},tint:{type:B,default:[255,180,80],desc:`Flame tint colour`},palette:{type:Y,default:N,desc:`Optional output palette and quantization`}},eP={variation:EN.variation.default,amount:EN.amount.default,zoom:EN.zoom.default,rotate:EN.rotate.default,taps:EN.taps.default,tint:EN.tint.default,palette:{...EN.palette.default,options:{levels:256}}},tP=null,nP=U({name:`Fractal Flame`,func:(e,t=eP)=>{let{variation:n,amount:r,zoom:i,rotate:a,taps:s,tint:c,palette:l}=t,u=e.width,d=e.height;if(R()&&t._webglAcceleration!==!1){let t=L();if(t){let{gl:f,canvas:p}=t,m=(e=>tP||={flame:o(e,wN,[`u_source`,`u_res`,`u_variation`,`u_amount`,`u_zoom`,`u_rotate`,`u_taps`,`u_tint`,`u_levels`])})(f),h=I(f);q(p,u,d);let g=K(f,`fractalFlame:source`,u,d);G(f,g,e),y(f,null,u,d,m.flame,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,g.tex),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MIN_FILTER,f.LINEAR),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MAG_FILTER,f.LINEAR),f.uniform1i(m.flame.uniforms.u_source,0),f.uniform2f(m.flame.uniforms.u_res,u,d),f.uniform1i(m.flame.uniforms.u_variation,TN[n]??2),f.uniform1f(m.flame.uniforms.u_amount,r),f.uniform1f(m.flame.uniforms.u_zoom,i),f.uniform1f(m.flame.uniforms.u_rotate,a),f.uniform1i(m.flame.uniforms.u_taps,Math.max(1,Math.min(8,Math.round(s)))),f.uniform3f(m.flame.uniforms.u_tint,c[0],c[1],c[2]);let e=Z(l),t=l.options;f.uniform1f(m.flame.uniforms.u_levels,e?t?.levels??256:256)},h);let _=V(p,u,d);if(_){let e=Z(l),t=e?_:T(_,u,d,l);if(t)return J(`Fractal Flame`,`WebGL2`,`${n} taps=${s}${e?``:`+palettePass`}`),t}}}return h(`Fractal Flame`,!1,`needs WebGL2`),H(e,!0)},optionTypes:EN,options:eP,defaults:eP,description:`Per-pixel fractal-flame-style IFS warp — swirl, spherical, horseshoe, heart and other classic variations with layered multi-tap accumulation for the signature flame aesthetic`,noWASM:`Variations evaluated per-pixel with multiple rotated taps — GPU-friendly, CPU-unfriendly.`}),rP={RGGB:`RGGB`,BGGR:`BGGR`,GRBG:`GRBG`,GBRG:`GBRG`},iP={cfa:{type:l,options:Object.values(rP).map(e=>({name:e,value:e})),default:rP.RGGB,desc:`Color-filter-array layout across each 2×2 sensor cell`},method:{type:l,options:[{name:`Nearest`,value:`NEAREST`},{name:`Bilinear`,value:`BILINEAR`},{name:`Gradient-corrected 5×5`,value:`EDGE_AWARE`}],default:`EDGE_AWARE`,desc:`Nearest, true bilinear, or Malvar-He-Cutler gradient-corrected reconstruction`},sensorNoise:{type:P,range:[0,.2],step:.002,default:.025,desc:`Signal-dependent shot-noise coefficient at a full-scale photosite`},readNoise:{type:P,range:[0,.05],step:.001,default:.004,desc:`Signal-independent electronic read-noise floor`},hotPixels:{type:P,range:[0,.02],step:5e-4,default:.001,desc:`Stable probability of saturated or dead photosites`},colorBleed:{type:P,range:[0,.5],step:.01,default:.08,desc:`Optical/electrical photosite crosstalk applied before demosaicing`},opticalBlur:{type:P,range:[0,1],step:.01,default:.12,desc:`Sensor optical low-pass filtering before CFA sampling`}},aP={cfa:iP.cfa.default,method:iP.method.default,sensorNoise:iP.sensorNoise.default,readNoise:iP.readNoise.default,hotPixels:iP.hotPixels.default,colorBleed:iP.colorBleed.default,opticalBlur:iP.opticalBlur.default},oP=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform int u_cfa;
uniform float u_noise;
uniform float u_readNoise;
uniform float u_hotPixels;
uniform float u_colorBleed;
uniform float u_opticalBlur;
uniform float u_frameSeed;

vec2 uvAt(vec2 p) {
  vec2 q = clamp(floor(p) + 0.5, vec2(0.5), u_res - vec2(0.5));
  return vec2(q.x / u_res.x, 1.0 - q.y / u_res.y);
}

float hash12(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float gaussian(vec2 p) {
  vec2 seeded = p + vec2(u_frameSeed * 37.13, u_frameSeed * 19.71);
  float u1 = max(1e-6, hash12(seeded + vec2(17.13, 9.71)));
  float u2 = hash12(seeded * 1.913 + vec2(3.17, 21.91));
  return sqrt(-2.0 * log(u1)) * cos(6.2831853 * u2);
}

vec3 srgbToLinear(vec3 c) {
  vec3 low = c / 12.92;
  vec3 high = pow((c + 0.055) / 1.055, vec3(2.4));
  return mix(low, high, step(vec3(0.04045), c));
}

int baseColor(int x, int y) {
  int cell = (y & 1) * 2 + (x & 1);
  if (u_cfa == 0) { int v[4] = int[4](0, 1, 1, 2); return v[cell]; }
  if (u_cfa == 1) { int v[4] = int[4](2, 1, 1, 0); return v[cell]; }
  if (u_cfa == 2) { int v[4] = int[4](1, 0, 2, 1); return v[cell]; }
  int v[4] = int[4](1, 2, 0, 1); return v[cell];
}

vec3 sourceAt(vec2 p) {
  vec2 q = clamp(floor(p), vec2(0.0), u_res - vec2(1.0));
  vec3 center = srgbToLinear(texture(u_source, uvAt(q)).rgb);
  vec3 cross = srgbToLinear(texture(u_source, uvAt(q + vec2(-1.0, 0.0))).rgb)
    + srgbToLinear(texture(u_source, uvAt(q + vec2(1.0, 0.0))).rgb)
    + srgbToLinear(texture(u_source, uvAt(q + vec2(0.0, -1.0))).rgb)
    + srgbToLinear(texture(u_source, uvAt(q + vec2(0.0, 1.0))).rgb);
  return mix(center, cross * 0.25, u_opticalBlur);
}

float rawAt(vec2 p) {
  vec2 q = floor(p);
  vec3 c = sourceAt(q);
  int channel = baseColor(int(q.x), int(q.y));
  float raw = channel == 0 ? c.r : channel == 1 ? c.g : c.b;
  float luminance = dot(c, vec3(0.2126, 0.7152, 0.0722));
  raw = mix(raw, luminance, u_colorBleed);
  float sigma = sqrt(max(0.0, raw) * u_noise * u_noise + u_readNoise * u_readNoise);
  raw += gaussian(q) * sigma;
  float defect = hash12(q * 19.17 + 3.1);
  if (defect < u_hotPixels * 0.65) raw = 1.0;
  else if (defect < u_hotPixels) raw = 0.0;
  return clamp(raw, 0.0, 1.0);
}

void main() {
  vec2 pixel = vec2(floor(v_uv.x * u_res.x), u_res.y - 1.0 - floor(v_uv.y * u_res.y));
  fragColor = vec4(rawAt(pixel), 0.0, 0.0, 1.0);
}
`,sP=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_raw;
uniform vec2 u_res;
uniform int u_cfa;
uniform int u_method;

vec2 uvAt(vec2 p) {
  vec2 q = clamp(floor(p) + 0.5, vec2(0.5), u_res - vec2(0.5));
  return vec2(q.x / u_res.x, 1.0 - q.y / u_res.y);
}

vec3 linearToSrgb(vec3 c) {
  vec3 v = max(c, vec3(0.0));
  vec3 low = v * 12.92;
  vec3 high = 1.055 * pow(v, vec3(1.0 / 2.4)) - 0.055;
  return mix(low, high, step(vec3(0.0031308), v));
}

int baseColor(int x, int y) {
  int cell = (y & 1) * 2 + (x & 1);
  if (u_cfa == 0) { int v[4] = int[4](0, 1, 1, 2); return v[cell]; }
  if (u_cfa == 1) { int v[4] = int[4](2, 1, 1, 0); return v[cell]; }
  if (u_cfa == 2) { int v[4] = int[4](1, 0, 2, 1); return v[cell]; }
  int v[4] = int[4](1, 2, 0, 1); return v[cell];
}

float rawAt(vec2 p) {
  // Mirrored at the borders: a clamped position would be a site of another color.
  vec2 last = u_res - vec2(1.0);
  vec2 q = clamp(last - abs(last - abs(floor(p))), vec2(0.0), last);
  return texelFetch(u_raw, ivec2(q.x, last.y - q.y), 0).r;
}

float nearestChannel(vec2 p, int target) {
  if (baseColor(int(p.x), int(p.y)) == target) return rawAt(p);
  float bestDistance = 99.0;
  float nearestValue = 0.0;
  for (int dy = -1; dy <= 1; dy++) {
    for (int dx = -1; dx <= 1; dx++) {
      vec2 q = p + vec2(float(dx), float(dy));
      vec2 qc = clamp(q, vec2(0.0), u_res - vec2(1.0));
      if (baseColor(int(qc.x), int(qc.y)) != target) continue;
      float distance = float(dx * dx + dy * dy);
      float sampleValue = rawAt(qc);
      if (distance < bestDistance) {
        bestDistance = distance;
        nearestValue = sampleValue;
      }
    }
  }
  return nearestValue;
}

float bilinearChannel(vec2 p, int target) {
  int current = baseColor(int(p.x), int(p.y));
  if (current == target) return rawAt(p);
  if (target == 1) {
    return 0.25 * (
      rawAt(p + vec2(-1.0, 0.0)) + rawAt(p + vec2(1.0, 0.0))
      + rawAt(p + vec2(0.0, -1.0)) + rawAt(p + vec2(0.0, 1.0))
    );
  }
  if (current == 1) {
    bool horizontal = baseColor(int(p.x) - 1, int(p.y)) == target;
    return horizontal
      ? 0.5 * (rawAt(p + vec2(-1.0, 0.0)) + rawAt(p + vec2(1.0, 0.0)))
      : 0.5 * (rawAt(p + vec2(0.0, -1.0)) + rawAt(p + vec2(0.0, 1.0)));
  }
  return 0.25 * (
    rawAt(p + vec2(-1.0, -1.0)) + rawAt(p + vec2(1.0, -1.0))
    + rawAt(p + vec2(-1.0, 1.0)) + rawAt(p + vec2(1.0, 1.0))
  );
}

float sameColorAxial2Average(vec2 p) {
  return 0.25 * (
    rawAt(p + vec2(-2.0, 0.0)) + rawAt(p + vec2(2.0, 0.0))
    + rawAt(p + vec2(0.0, -2.0)) + rawAt(p + vec2(0.0, 2.0))
  );
}

float gradientCorrectedChannel(vec2 p, int target) {
  int current = baseColor(int(p.x), int(p.y));
  if (current == target) return rawAt(p);

  if (target == 1) {
    float estimate = bilinearChannel(p, target);
    return estimate + 0.5 * (rawAt(p) - sameColorAxial2Average(p));
  }

  if (current != 1) {
    float estimate = bilinearChannel(p, target);
    return estimate + 0.75 * (rawAt(p) - sameColorAxial2Average(p));
  }

  bool horizontal = baseColor(int(p.x) - 1, int(p.y)) == target;
  float estimate = bilinearChannel(p, target);
  float center = rawAt(p);
  float diagonal = rawAt(p + vec2(-1.0, -1.0)) + rawAt(p + vec2(1.0, -1.0))
    + rawAt(p + vec2(-1.0, 1.0)) + rawAt(p + vec2(1.0, 1.0));
  float primary2 = horizontal
    ? rawAt(p + vec2(-2.0, 0.0)) + rawAt(p + vec2(2.0, 0.0))
    : rawAt(p + vec2(0.0, -2.0)) + rawAt(p + vec2(0.0, 2.0));
  float secondary2 = horizontal
    ? rawAt(p + vec2(0.0, -2.0)) + rawAt(p + vec2(0.0, 2.0))
    : rawAt(p + vec2(-2.0, 0.0)) + rawAt(p + vec2(2.0, 0.0));
  float correction = (5.0 * center - primary2 + 0.5 * secondary2 - diagonal) / 8.0;
  return estimate + correction;
}

float reconstruct(vec2 p, int target) {
  if (u_method == 0) return nearestChannel(p, target);
  if (u_method == 1) return bilinearChannel(p, target);
  return gradientCorrectedChannel(p, target);
}

void main() {
  vec2 pixel = vec2(floor(v_uv.x * u_res.x), u_res.y - 1.0 - floor(v_uv.y * u_res.y));
  vec3 reconstructed = vec3(
    reconstruct(pixel, 0), reconstruct(pixel, 1), reconstruct(pixel, 2)
  );
  float alpha = texture(u_source, uvAt(pixel)).a;
  fragColor = vec4(linearToSrgb(clamp(reconstructed, 0.0, 1.0)), alpha);
}
`,cP=null,lP=e=>{if(cP)return cP;let t=o(e,sP,[`u_source`,`u_raw`,`u_res`,`u_cfa`,`u_method`]);return cP={raw:o(e,oP,[`u_source`,`u_res`,`u_cfa`,`u_noise`,`u_readNoise`,`u_hotPixels`,`u_colorBleed`,`u_opticalBlur`,`u_frameSeed`]),demosaic:t}},uP={RGGB:0,BGGR:1,GRBG:2,GBRG:3},dP={NEAREST:0,BILINEAR:1,EDGE_AWARE:2},fP=U({name:`Bayer Sensor`,func:(e,t=aP)=>{let n={...aP,...t},r=e.width,i=e.height,a=L();if(!a)return ie(r,i);let{gl:o,canvas:s}=a,{raw:c,demosaic:l}=lP(o),u=I(o);q(s,r,i);let d=K(o,`bayerSensor:source`,r,i);G(o,d,e);let f=D(o,`bayerSensor:raw`,r,i)??K(o,`bayerSensor:raw8`,r,i);y(o,f,r,i,c,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(c.uniforms.u_source,0),o.uniform2f(c.uniforms.u_res,r,i),o.uniform1i(c.uniforms.u_cfa,uP[n.cfa]??0),o.uniform1f(c.uniforms.u_noise,n.sensorNoise),o.uniform1f(c.uniforms.u_readNoise,n.readNoise),o.uniform1f(c.uniforms.u_hotPixels,n.hotPixels),o.uniform1f(c.uniforms.u_colorBleed,n.colorBleed),o.uniform1f(c.uniforms.u_opticalBlur,n.opticalBlur),o.uniform1f(c.uniforms.u_frameSeed,Number(n._frameIndex??0)%256)},u),y(o,null,r,i,l,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(l.uniforms.u_source,0),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,f.tex),o.uniform1i(l.uniforms.u_raw,1),o.uniform2f(l.uniforms.u_res,r,i),o.uniform1i(l.uniforms.u_cfa,uP[n.cfa]??0),o.uniform1i(l.uniforms.u_method,dP[n.method]??2)},u);let p=V(s,r,i);return p?(J(`Bayer Sensor`,`WebGL2`,`${n.cfa} ${n.method}`),p):ie(r,i)},optionTypes:iP,options:aP,defaults:aP,description:`Bayer CFA capture with true nearest/bilinear or 5×5 gradient-corrected demosaicing, shot/read noise, crosstalk, optical low-pass filtering, and stable defects`,temporal:!0,requiresGL:!0}),pP={UP:`UP`,DOWN:`DOWN`,BOTH:`BOTH`},mP={threshold:{type:P,range:[.5,.99],step:.01,default:.78,desc:`Normalized full-well level above which pixels spill excess charge`},strength:{type:P,range:[0,3],step:.05,default:.8,desc:`Gain applied to accumulated excess charge in the vertical trail`},length:{type:P,range:[1,32],step:1,default:18,desc:`Maximum smear length in pixels`},decay:{type:P,range:[.5,.98],step:.01,default:.86,desc:`How slowly spilled charge fades along the column`},direction:{type:l,options:[{name:`Up`,value:pP.UP},{name:`Down`,value:pP.DOWN},{name:`Both`,value:pP.BOTH}],default:pP.DOWN,desc:`Column direction in which the simulated overflow charge propagates`},antiBlooming:{type:P,range:[0,1],step:.01,default:.2,desc:`Fraction of excess charge removed by a simulated anti-blooming drain`}},hP={threshold:mP.threshold.default,strength:mP.strength.default,length:mP.length.default,decay:mP.decay.default,direction:mP.direction.default,antiBlooming:mP.antiBlooming.default},gP=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_threshold;
uniform float u_strength;
uniform float u_decay;
uniform float u_antiBlooming;
uniform int u_length;
uniform int u_direction;
${el}

float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

void main() {
  vec4 source = texture(u_source, v_uv);
  // Zero strength is an exact identity by construction: skip the linear
  // round-trip (whose ~1e-6 pow error, while sub-quantization, is not
  // guaranteed bit-exact across drivers) and pass the source straight through.
  if (u_strength <= 0.0) { fragColor = source; return; }
  // Sensor charge is proportional to LINEAR photon count, not the
  // gamma-encoded pixel value: the full-well threshold, the excess above it,
  // and the additive spill must all be computed in linear light. u_threshold
  // is exposed as a perceptual (sRGB) control, so it is linearized once here
  // to match the linearized samples it is compared against.
  float thresholdLin = oc_srgbToLinear(vec3(u_threshold)).r;
  vec3 spilledCharge = vec3(0.0);
  for (int i = 1; i <= 32; i++) {
    if (i > u_length) break;
    float fi = float(i);
    float weight = pow(u_decay, fi);
    if (u_direction == 0 || u_direction == 2) {
      float sampleY = v_uv.y + fi / u_res.y;
      if (sampleY <= 1.0) {
        vec3 c = oc_srgbToLinear(texture(u_source, vec2(v_uv.x, sampleY)).rgb);
        float excess = max(0.0, luma(c) - thresholdLin) / max(0.001, 1.0 - thresholdLin);
        vec3 spectralRatio = c / max(0.001, max(c.r, max(c.g, c.b)));
        spilledCharge += spectralRatio * excess * weight;
      }
    }
    if (u_direction == 1 || u_direction == 2) {
      float sampleY = v_uv.y - fi / u_res.y;
      if (sampleY >= 0.0) {
        vec3 c = oc_srgbToLinear(texture(u_source, vec2(v_uv.x, sampleY)).rgb);
        float excess = max(0.0, luma(c) - thresholdLin) / max(0.001, 1.0 - thresholdLin);
        vec3 spectralRatio = c / max(0.001, max(c.r, max(c.g, c.b)));
        spilledCharge += spectralRatio * excess * weight;
      }
    }
  }
  float drain = 1.0 - clamp(u_antiBlooming, 0.0, 1.0);
  vec3 rgbLin = oc_srgbToLinear(source.rgb) + spilledCharge * max(0.0, u_strength) * drain;
  fragColor = vec4(clamp(oc_linearToSrgb(rgbLin), 0.0, 1.0), source.a);
}
`,_P=null,vP=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},yP=U({name:`CCD Charge Smear`,func:(e,t=hP)=>{let n=e.width,r=e.height,i=L();if(!i)return ie(n,r);let{gl:a,canvas:s}=i,c=(e=>_P||=o(e,gP,[`u_source`,`u_res`,`u_threshold`,`u_strength`,`u_decay`,`u_antiBlooming`,`u_length`,`u_direction`]))(a),l=I(a);q(s,n,r);let u=K(a,`ccdChargeSmear:source`,n,r);G(a,u,e);let d=vP(t.threshold,hP.threshold,.5,.99),f=vP(t.strength,hP.strength,0,3),p=vP(t.decay,hP.decay,.5,.98),m=vP(t.antiBlooming,hP.antiBlooming,0,1),h=Math.round(vP(t.length,hP.length,1,32)),g=t.direction===pP.UP||t.direction===pP.BOTH?t.direction:pP.DOWN,_=g===pP.DOWN?0:g===pP.BOTH?2:1;y(a,null,n,r,c,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,u.tex),a.uniform1i(c.uniforms.u_source,0),a.uniform2f(c.uniforms.u_res,n,r),a.uniform1f(c.uniforms.u_threshold,d),a.uniform1f(c.uniforms.u_strength,f),a.uniform1f(c.uniforms.u_decay,p),a.uniform1f(c.uniforms.u_antiBlooming,m),a.uniform1i(c.uniforms.u_length,h),a.uniform1i(c.uniforms.u_direction,_)},l);let v=V(s,n,r);return v?(J(`CCD Charge Smear`,`WebGL2`,`${g} len=${h}`),v):ie(n,r)},optionTypes:mP,options:hP,defaults:hP,description:`Visible-light proxy for CCD full-well overflow, with additive column blooming and an anti-blooming drain`,requiresGL:!0}),bP={mode:{type:l,options:[{name:`Focus peaking`,value:`FOCUS`},{name:`Exposure zebras`,value:`ZEBRAS`},{name:`False color`,value:`FALSE_COLOR`},{name:`Clipping warnings`,value:`CLIPPING`},{name:`Combined monitor`,value:`COMBINED`}],default:`COMBINED`,desc:`Camera-assist overlay to render`},focusThreshold:{type:P,range:[.02,.6],step:.01,default:.18,desc:`Minimum local contrast for focus peaking`},zebraThreshold:{type:P,range:[.5,1],step:.01,default:.78,desc:`Luminance where exposure zebras begin`},shadowClip:{type:P,range:[0,.2],step:.01,default:.03,desc:`Shadow clipping warning threshold`},highlightClip:{type:P,range:[.8,1],step:.01,default:.98,desc:`Highlight clipping warning threshold`},overlayOpacity:{type:P,range:[0,1],step:.01,default:.8,desc:`Strength of monitoring overlays`},stripeWidth:{type:P,range:[2,16],step:1,default:6,desc:`Exposure zebra stripe width`},focusColor:{type:B,default:[32,255,64],desc:`Focus-peaking overlay color`}},xP={mode:bP.mode.default,focusThreshold:bP.focusThreshold.default,zebraThreshold:bP.zebraThreshold.default,shadowClip:bP.shadowClip.default,highlightClip:bP.highlightClip.default,overlayOpacity:bP.overlayOpacity.default,stripeWidth:bP.stripeWidth.default,focusColor:bP.focusColor.default},SP=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_focusThreshold;
uniform float u_zebraThreshold;
uniform float u_shadowClip;
uniform float u_highlightClip;
uniform float u_opacity;
uniform float u_stripeWidth;
uniform vec3 u_focusColor;
uniform int u_mode;

float lumaAt(vec2 uv) { return dot(texture(u_source, clamp(uv, vec2(0.0), vec2(1.0))).rgb, vec3(0.2126, 0.7152, 0.0722)); }
vec3 falseColor(float y) {
  if (y < 0.05) return vec3(0.35, 0.0, 0.55);
  if (y < 0.18) return mix(vec3(0.0, 0.1, 0.8), vec3(0.0, 0.75, 1.0), (y - 0.05) / 0.13);
  if (y < 0.42) return mix(vec3(0.0, 0.75, 1.0), vec3(0.1, 0.85, 0.15), (y - 0.18) / 0.24);
  if (y < 0.62) return mix(vec3(0.1, 0.85, 0.15), vec3(0.55), (y - 0.42) / 0.20);
  if (y < 0.78) return mix(vec3(0.55), vec3(1.0, 0.75, 0.0), (y - 0.62) / 0.16);
  return mix(vec3(1.0, 0.75, 0.0), vec3(1.0, 0.0, 0.1), (y - 0.78) / 0.22);
}

void main() {
  vec4 source = texture(u_source, v_uv);
  vec2 texel = 1.0 / u_res;
  float gx = lumaAt(v_uv + vec2(texel.x, 0.0)) - lumaAt(v_uv - vec2(texel.x, 0.0));
  float gy = lumaAt(v_uv + vec2(0.0, texel.y)) - lumaAt(v_uv - vec2(0.0, texel.y));
  float edge = length(vec2(gx, gy));
  float y = dot(source.rgb, vec3(0.2126, 0.7152, 0.0722));
  vec2 pixel = floor(v_uv * u_res);
  float stripe = mod(pixel.x + pixel.y, u_stripeWidth * 2.0) < u_stripeWidth ? 1.0 : 0.0;
  vec3 focus = mix(source.rgb, u_focusColor, step(u_focusThreshold, edge) * u_opacity);
  vec3 zebras = mix(source.rgb, vec3(1.0 - stripe), step(u_zebraThreshold, y) * u_opacity * 0.85);
  vec3 falseMapped = mix(source.rgb, falseColor(y), u_opacity);
  vec3 clipped = source.rgb;
  if (y <= u_shadowClip) clipped = mix(clipped, vec3(0.0, 0.25, 1.0), u_opacity);
  if (y >= u_highlightClip) clipped = mix(clipped, vec3(1.0, 0.0, 0.15), u_opacity);
  vec3 result = focus;
  if (u_mode == 1) result = zebras;
  else if (u_mode == 2) result = falseMapped;
  else if (u_mode == 3) result = clipped;
  else if (u_mode == 4) {
    result = mix(source.rgb, falseColor(y), u_opacity * 0.28);
    result = mix(result, u_focusColor, step(u_focusThreshold, edge) * u_opacity);
    result = mix(result, vec3(1.0 - stripe), step(u_zebraThreshold, y) * u_opacity * 0.7);
    if (y <= u_shadowClip) result = mix(result, vec3(0.0, 0.25, 1.0), u_opacity);
    if (y >= u_highlightClip) result = mix(result, vec3(1.0, 0.0, 0.15), u_opacity);
  }
  fragColor = vec4(clamp(result, 0.0, 1.0), source.a);
}
`,CP=null,wP={FOCUS:0,ZEBRAS:1,FALSE_COLOR:2,CLIPPING:3,COMBINED:4},TP=U({name:`Camera Monitor`,func:(e,t=xP)=>{let n=e.width,r=e.height,i=L();if(!i)return ie(n,r);let{gl:a,canvas:s}=i,c=(e=>CP||=o(e,SP,[`u_source`,`u_res`,`u_focusThreshold`,`u_zebraThreshold`,`u_shadowClip`,`u_highlightClip`,`u_opacity`,`u_stripeWidth`,`u_focusColor`,`u_mode`]))(a),l=I(a);q(s,n,r);let u=K(a,`cameraMonitor:source`,n,r);G(a,u,e);let d=t.focusColor;y(a,null,n,r,c,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,u.tex),a.uniform1i(c.uniforms.u_source,0),a.uniform2f(c.uniforms.u_res,n,r),a.uniform1f(c.uniforms.u_focusThreshold,t.focusThreshold),a.uniform1f(c.uniforms.u_zebraThreshold,t.zebraThreshold),a.uniform1f(c.uniforms.u_shadowClip,t.shadowClip),a.uniform1f(c.uniforms.u_highlightClip,t.highlightClip),a.uniform1f(c.uniforms.u_opacity,t.overlayOpacity),a.uniform1f(c.uniforms.u_stripeWidth,t.stripeWidth),a.uniform3f(c.uniforms.u_focusColor,d[0]/255,d[1]/255,d[2]/255),a.uniform1i(c.uniforms.u_mode,wP[t.mode]??4)},l);let f=V(s,n,r);return f?(J(`Camera Monitor`,`WebGL2`,String(t.mode)),f):ie(n,r)},optionTypes:bP,options:xP,defaults:xP,description:`Production monitor overlays: focus peaking, zebras, false color, and clipping warnings`,requiresGL:!0}),EP={MANDELBULB:`MANDELBULB`,JULIA_BULB:`JULIA_BULB`},eF=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform int u_mode;
uniform float u_power;
uniform float u_iterations;
uniform float u_detail;
uniform float u_yaw;
uniform float u_pitch;
uniform float u_zoom;
uniform float u_materialMix;
uniform float u_time;
uniform vec3 u_background;

float de(vec3 p) {
  vec3 z = p;
  float dr = 1.0;
  float r = 0.0;
  vec3 c = u_mode == 1 ? vec3(-0.22, 0.31, -0.17) : p;
  for (int i = 0; i < 12; i++) {
    if (float(i) >= u_iterations) break;
    r = length(z);
    if (r > 2.4) break;
    float theta = acos(clamp(z.z / max(r, 0.00001), -1.0, 1.0));
    float phi = atan(z.y, z.x);
    float zr = pow(r, u_power);
    dr = pow(r, u_power - 1.0) * u_power * dr + 1.0;
    theta *= u_power;
    phi *= u_power;
    z = zr * vec3(sin(theta) * cos(phi), sin(phi) * sin(theta), cos(theta)) + c;
  }
  return 0.5 * log(max(r, 0.00001)) * r / max(dr, 0.00001);
}
vec3 normalAt(vec3 p) {
  float e = 0.0015;
  return normalize(vec3(
    de(p + vec3(e,0,0)) - de(p - vec3(e,0,0)),
    de(p + vec3(0,e,0)) - de(p - vec3(0,e,0)),
    de(p + vec3(0,0,e)) - de(p - vec3(0,0,e))
  ));
}

void main() {
  vec2 screen = v_uv * 2.0 - 1.0;
  screen.x *= u_res.x / max(u_res.y, 1.0);
  float yaw = radians(u_yaw) + u_time;
  float pitch = radians(u_pitch);
  vec3 ro = vec3(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)) * u_zoom;
  vec3 forward = normalize(-ro);
  vec3 right = normalize(cross(forward, vec3(0,1,0)));
  vec3 up = cross(right, forward);
  vec3 rd = normalize(forward + right * screen.x * 0.65 + up * screen.y * 0.65);
  float t = 0.0;
  bool hit = false;
  vec3 p = ro;
  for (int i = 0; i < 96; i++) {
    p = ro + rd * t;
    float dist = de(p);
    if (dist < u_detail) { hit = true; break; }
    t += dist * 0.72;
    if (t > 7.0) break;
  }
  vec4 backdrop = texture(u_source, v_uv);
  if (!hit) {
    vec3 bg = mix(u_background / 255.0, backdrop.rgb, 0.45);
    fragColor = vec4(bg, backdrop.a);
    return;
  }
  vec3 n = normalAt(p);
  vec3 light = normalize(vec3(-0.5, 0.7, 0.8));
  float diffuse = 0.2 + 0.85 * max(dot(n, light), 0.0);
  float rim = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);
  // Upright, with the middle of the picture at the front.
  vec2 sphereUv = vec2(atan(n.x, n.z) / 6.28318 + 0.5, asin(clamp(n.y, -1.0, 1.0)) / 3.14159 + 0.5);
  vec3 imageMaterial = texture(u_source, sphereUv).rgb;
  vec3 orbitColor = 0.5 + 0.5 * cos(vec3(0.0, 2.1, 4.2) + length(p) * 8.0 + float(u_mode));
  vec3 material = mix(orbitColor, imageMaterial, u_materialMix);
  fragColor = vec4(clamp(material * diffuse + rim * vec3(0.4, 0.65, 1.0), 0.0, 1.0), 1.0);
}`,tF={fractal:{type:l,options:[{name:`Mandelbulb`,value:EP.MANDELBULB},{name:`Julia bulb`,value:EP.JULIA_BULB}],default:EP.MANDELBULB,desc:`Distance-estimator family to sphere-trace`},power:{type:P,range:[2,12],step:.25,default:8,desc:`Bulb exponent controlling lobes and symmetry`},iterations:{type:P,range:[3,12],step:1,default:8,desc:`Distance-estimator iterations`},detail:{type:P,range:[5e-4,.01],step:5e-4,default:.002,desc:`Surface hit tolerance; lower reveals finer detail`},yaw:{type:P,range:[-180,180],step:1,default:25,desc:`Camera orbit around the fractal`},pitch:{type:P,range:[-80,80],step:1,default:12,desc:`Camera elevation`},zoom:{type:P,range:[1.8,5],step:.05,default:3.1,desc:`Camera distance from the fractal`},materialMix:{type:P,range:[0,1],step:.05,default:.75,desc:`Use source image color instead of procedural orbit color`},rotateSpeed:{type:P,rate:!0,range:[0,2],step:.05,default:.18,desc:`Automatic portal rotation speed`},background:{type:B,default:[8,6,18],desc:`Portal background tint`},palette:{type:Y,default:N,desc:`Optional output palette quantization`}},nF={fractal:tF.fractal.default,power:tF.power.default,iterations:tF.iterations.default,detail:tF.detail.default,yaw:tF.yaw.default,pitch:tF.pitch.default,zoom:tF.zoom.default,materialMix:tF.materialMix.default,rotateSpeed:tF.rotateSpeed.default,background:tF.background.default,palette:{...tF.palette.default,options:{levels:256}}},rF=U({name:`Fractal Portal`,func:(e,t=nF)=>{let n=t,r=e.width,i=e.height,a=xt({source:e,width:r,height:i,key:`fractalPortal`,fragmentShader:eF,smooth:!0,uniformNames:[`u_mode`,`u_power`,`u_iterations`,`u_detail`,`u_yaw`,`u_pitch`,`u_zoom`,`u_materialMix`,`u_time`,`u_background`],setUniforms:(e,r)=>{e.uniform1i(r.u_mode,+(t.fractal===EP.JULIA_BULB)),e.uniform1f(r.u_power,t.power),e.uniform1f(r.u_iterations,t.iterations),e.uniform1f(r.u_detail,t.detail),e.uniform1f(r.u_yaw,t.yaw),e.uniform1f(r.u_pitch,t.pitch),e.uniform1f(r.u_zoom,t.zoom),e.uniform1f(r.u_materialMix,t.materialMix),e.uniform1f(r.u_time,(n._frameIndex??0)*t.rotateSpeed*.012),e.uniform3f(r.u_background,t.background[0],t.background[1],t.background[2])}});if(!a)return e;let o=Z(t.palette);return J(`Fractal Portal`,`WebGL2`,`${t.fractal} iter=${t.iterations}${o?``:`+palettePass`}`),o?a:T(a,r,i,t.palette)??a},optionTypes:tF,options:nF,defaults:nF,description:`Sphere-trace a Mandelbulb or Julia bulb textured by the source image`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0}),iF=`#version 300 es
precision highp float;
in vec2 v_uv; out vec4 fragColor;
uniform sampler2D u_source; uniform vec2 u_res; uniform vec2 u_center;
uniform float u_mass; uniform float u_horizon; uniform float u_discRadius;
uniform float u_discWidth; uniform float u_spin; uniform float u_exposure; uniform float u_time;
uniform vec3 u_discTint;
void main() {
  vec2 aspect = vec2(u_res.x / max(u_res.y, 1.0), 1.0);
  vec2 p = (v_uv - u_center) * aspect;
  // Light that passes at distance b is bent by an angle that goes with 1 / b. What
  // lies straight behind the hole becomes a ring, at a radius of sqrt(bend).
  float b = max(length(p), 0.0001);
  float bend = u_mass * 0.03;
  vec2 source = p * (1.0 - bend / (b * b));
  vec2 lensedUv = abs(mod(u_center + source / aspect + 1.0, 2.0) - 1.0);
  vec3 background = texture(u_source, lensedUv).rgb;

  float ring = abs(b - u_discRadius);
  float glow = max(0.0, 1.0 - ring / max(u_discWidth, 0.001));
  // Matter near the hole goes round faster, which winds the disc up into streaks.
  float turn = atan(p.y, p.x) / 6.283185 + u_time * u_spin * pow(u_discRadius / b, 1.5);
  vec3 disc = textureLod(u_source, vec2(abs(fract(turn) * 2.0 - 1.0), fract(b * 3.0)), 0.0).rgb;
  disc *= (u_discTint / 255.0) * glow * 2.4;
  float doppler = max(0.0, 0.65 + 0.7 * p.x / b * u_spin);
  float eventMask = 1.0 - smoothstep(u_horizon * 0.92, u_horizon * 1.08, b);
  float photonRing = exp(-abs(b - u_horizon * 1.15) * 90.0) * u_mass;
  vec3 rgb = background + disc * doppler + (u_discTint / 255.0) * photonRing;
  rgb *= 1.0 - eventMask;
  rgb = vec3(1.0) - exp(-rgb * u_exposure);
  fragColor = vec4(clamp(rgb, 0.0, 1.0), 1.0);
}`,aF={centerX:{type:P,range:[0,1],step:.01,default:.5,desc:`Horizontal gravity-well position`},centerY:{type:P,range:[0,1],step:.01,default:.5,desc:`Vertical gravity-well position`},mass:{type:P,range:[.1,3],step:.05,default:1.1,desc:`Strength of gravitational ray bending`},horizon:{type:P,range:[.02,.3],step:.01,default:.105,desc:`Event-horizon radius`},discRadius:{type:P,range:[.08,.7],step:.01,default:.28,desc:`Accretion-disc radius`},discWidth:{type:P,range:[.01,.2],step:.005,default:.055,desc:`Accretion-disc thickness`},spin:{type:P,rate:!0,range:[-3,3],step:.05,default:.8,desc:`Disc rotation and Doppler asymmetry`},exposure:{type:P,range:[.25,3],step:.05,default:1.2,desc:`Tone-mapped lens and disc exposure`},discTint:{type:B,default:[255,142,72],desc:`Accretion and photon-ring color`},palette:{type:Y,default:N,desc:`Optional output palette quantization`}},oF={centerX:aF.centerX.default,centerY:aF.centerY.default,mass:aF.mass.default,horizon:aF.horizon.default,discRadius:aF.discRadius.default,discWidth:aF.discWidth.default,spin:aF.spin.default,exposure:aF.exposure.default,discTint:aF.discTint.default,palette:{...aF.palette.default,options:{levels:256}}},sF=U({name:`Black Hole Lens`,func:(e,t=oF)=>{let n=t,r=e.width,i=e.height,a=xt({source:e,width:r,height:i,key:`blackHoleLens`,fragmentShader:iF,smooth:!0,uniformNames:[`u_center`,`u_mass`,`u_horizon`,`u_discRadius`,`u_discWidth`,`u_spin`,`u_exposure`,`u_time`,`u_discTint`],setUniforms:(e,r)=>{e.uniform2f(r.u_center,t.centerX,1-t.centerY),e.uniform1f(r.u_mass,t.mass),e.uniform1f(r.u_horizon,t.horizon),e.uniform1f(r.u_discRadius,t.discRadius),e.uniform1f(r.u_discWidth,t.discWidth),e.uniform1f(r.u_spin,t.spin),e.uniform1f(r.u_exposure,t.exposure),e.uniform1f(r.u_time,(n._frameIndex??0)*.012),e.uniform3f(r.u_discTint,t.discTint[0],t.discTint[1],t.discTint[2])}});if(!a)return e;let o=Z(t.palette);return J(`Black Hole Lens`,`WebGL2`,`mass=${t.mass}${o?``:`+palettePass`}`),o?a:T(a,r,i,t.palette)??a},optionTypes:aF,options:oF,defaults:oF,description:`Bend source-image rays around an event horizon and glowing accretion disc`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0}),cF={ORIGINAL:`ORIGINAL`,STONE:`STONE`,AO_ONLY:`AO_ONLY`},lF=`#version 300 es
precision highp float;
in vec2 v_uv;out vec4 fragColor;uniform sampler2D u_source;uniform vec2 u_res;
uniform sampler2D u_shape;
uniform float u_hasShape;
uniform float u_height;uniform float u_radius;uniform float u_strength;uniform float u_bias;uniform int u_mode;uniform vec3 u_stoneColor;
float h(vec2 uv){if(u_hasShape>0.5)return texture(u_shape,clamp(uv,0.0,1.0)).r*u_height;return dot(texture(u_source,clamp(uv,0.0,1.0)).rgb,vec3(0.2126,0.7152,0.0722))*u_height;}
void main(){vec2 px=1.0/max(u_res,vec2(1.0));float center=h(v_uv);float occlusion=0.0;
  for(int d=0;d<8;d++){float a=float(d)*0.785398;vec2 dir=vec2(cos(a),sin(a));float horizon=-1e4;
    for(int i=1;i<=12;i++){float t=float(i)/12.0;float distancePx=t*u_radius;float slope=(h(v_uv+dir*px*distancePx)-center-u_bias)/max(distancePx,0.1);horizon=max(horizon,slope);}
    occlusion+=max(horizon,0.0);}
  float ao=exp(-occlusion*u_strength/8.0);vec4 src=texture(u_source,v_uv);vec3 base=src.rgb;
  if(u_mode==1)base=(u_stoneColor/255.0)*(0.45+center/max(u_height,0.001)*0.75);if(u_mode==2)base=vec3(1.0);
  fragColor=vec4(clamp(base*ao,0.0,1.0),src.a);}`,uF={surface:n,height:{type:P,range:[.1,12],step:.1,default:4,desc:`Luminance height scale used by the horizon cones`},radius:{type:P,range:[2,120],step:2,default:42,desc:`Ambient-occlusion search radius in pixels`},strength:{type:P,range:[0,12],step:.25,default:5,desc:`Crease and contact-shadow strength`},bias:{type:P,range:[0,1],step:.01,default:.08,desc:`Height bias that prevents flat surfaces self-occluding`},mode:{type:l,options:[{name:`Original color`,value:cF.ORIGINAL},{name:`Stone material`,value:cF.STONE},{name:`AO only`,value:cF.AO_ONLY}],default:cF.ORIGINAL,desc:`Base material beneath the occlusion`},stoneColor:{type:B,default:[188,180,165],desc:`Relief material tint in Stone mode`},palette:{type:Y,default:N,desc:`Optional output palette quantization`}},dF={surface:n.default,height:uF.height.default,radius:uF.radius.default,strength:uF.strength.default,bias:uF.bias.default,mode:uF.mode.default,stoneColor:uF.stoneColor.default,palette:{...uF.palette.default,options:{levels:256}}},fF=U({name:`Cone-Traced AO`,func:(e,t=dF)=>{let n=e.width,r=e.height,i=xt({source:e,width:n,height:r,key:`coneTracedAO`,fragmentShader:lF,shape:t.surface===ue.SHAPE,uniformNames:[`u_height`,`u_radius`,`u_strength`,`u_bias`,`u_mode`,`u_stoneColor`],setUniforms:(e,n)=>{e.uniform1f(n.u_height,t.height),e.uniform1f(n.u_radius,t.radius),e.uniform1f(n.u_strength,t.strength),e.uniform1f(n.u_bias,t.bias),e.uniform1i(n.u_mode,t.mode===cF.STONE?1:t.mode===cF.AO_ONLY?2:0),e.uniform3f(n.u_stoneColor,t.stoneColor[0],t.stoneColor[1],t.stoneColor[2])}});if(!i)return e;let a=Z(t.palette);return J(`Cone-Traced AO`,`WebGL2`,`radius=${t.radius}${a?``:`+palettePass`}`),a?i:T(i,n,r,t.palette)??i},optionTypes:uF,options:dF,defaults:dF,description:`Horizon-trace a luminance heightfield to deepen creases and contact shadows`,requiresGL:!0}),pF=`#version 300 es
precision highp float;
in vec2 v_uv;out vec4 fragColor;uniform sampler2D u_source;uniform vec2 u_res;uniform vec2 u_center;
uniform float u_size;uniform float u_angle;uniform float u_ior;uniform float u_dispersion;uniform float u_reflections;uniform float u_blend;
vec2 rotate2(vec2 p,float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c)*p;}
float triangleSdf(vec2 p){const float k=1.7320508;p.x=abs(p.x)-1.0;p.y=p.y+0.5773503;if(p.x+k*p.y>0.0)p=vec2(p.x-k*p.y,-k*p.x-p.y)/2.0;p.x-=clamp(p.x,-2.0,0.0);return -length(p)*sign(p.y);}
vec2 traceChannel(vec2 local,float eta){vec2 direction=normalize(vec2(0.32+eta*0.08,-0.95));vec2 p=local;
  for(int i=0;i<28;i++){float d=triangleSdf(p);if(d>0.0&&i>0)break;p+=direction*max(0.012,abs(d)*0.32);if(float(i)<u_reflections*5.0&&abs(d)<0.025)direction=reflect(direction,normalize(p+vec2(0.0001)));}
  return p;}
void main(){float a=radians(u_angle);vec2 aspect=vec2(u_res.x/max(u_res.y,1.0),1.0);vec2 local=rotate2((v_uv-u_center)*aspect/u_size,-a);
  float sdf=triangleSdf(local);vec4 src=texture(u_source,v_uv);if(sdf>0.0){fragColor=src;return;}
  vec2 pr=traceChannel(local,u_ior-u_dispersion*0.08);vec2 pg=traceChannel(local,u_ior);vec2 pb=traceChannel(local,u_ior+u_dispersion*0.08);
  vec2 ur=u_center+rotate2(pr,a)*u_size/aspect;vec2 ug=u_center+rotate2(pg,a)*u_size/aspect;vec2 ub=u_center+rotate2(pb,a)*u_size/aspect;
  vec3 spectrum=vec3(texture(u_source,clamp(ur,0.0,1.0)).r,texture(u_source,clamp(ug,0.0,1.0)).g,texture(u_source,clamp(ub,0.0,1.0)).b);
  float edge=exp(-abs(sdf)*18.0);vec3 rgb=mix(src.rgb,spectrum,u_blend)+edge*vec3(0.35,0.5,0.8);fragColor=vec4(clamp(rgb,0.0,1.0),src.a);}`,mF={centerX:{type:P,range:[0,1],step:.01,default:.5,desc:`Horizontal prism position`},centerY:{type:P,range:[0,1],step:.01,default:.5,desc:`Vertical prism position`},size:{type:P,range:[.1,.9],step:.01,default:.48,desc:`Triangular prism size`},angle:{type:P,range:[-180,180],step:1,default:0,desc:`Prism rotation`},ior:{type:P,range:[1.01,2.5],step:.01,default:1.52,desc:`Base glass index of refraction`},dispersion:{type:P,range:[0,3],step:.05,default:1.1,desc:`Wavelength-dependent ray separation`},reflections:{type:P,range:[0,4],step:1,default:1,desc:`Approximate internal reflection count`},blend:{type:P,range:[0,1],step:.05,default:.9,desc:`Strength of the traced spectral image`},palette:{type:Y,default:N,desc:`Optional output palette quantization`}},hF={centerX:mF.centerX.default,centerY:mF.centerY.default,size:mF.size.default,angle:mF.angle.default,ior:mF.ior.default,dispersion:mF.dispersion.default,reflections:mF.reflections.default,blend:mF.blend.default,palette:{...mF.palette.default,options:{levels:256}}},gF=U({name:`Chromatic Prism Tracer`,func:(e,t=hF)=>{let n=e.width,r=e.height,i=xt({source:e,width:n,height:r,key:`chromaticPrismTracer`,fragmentShader:pF,smooth:!0,uniformNames:[`u_center`,`u_size`,`u_angle`,`u_ior`,`u_dispersion`,`u_reflections`,`u_blend`],setUniforms:(e,n)=>{e.uniform2f(n.u_center,t.centerX,1-t.centerY),e.uniform1f(n.u_size,t.size),e.uniform1f(n.u_angle,t.angle),e.uniform1f(n.u_ior,t.ior),e.uniform1f(n.u_dispersion,t.dispersion),e.uniform1f(n.u_reflections,t.reflections),e.uniform1f(n.u_blend,t.blend)}});if(!i)return e;let a=Z(t.palette);return J(`Chromatic Prism Tracer`,`WebGL2`,`ior=${t.ior}${a?``:`+palettePass`}`),a?i:T(i,n,r,t.palette)??i},optionTypes:mF,options:hF,defaults:hF,description:`Trace separate red, green, and blue rays through a virtual triangular prism`,requiresGL:!0}),_F=yt({name:`Autostereogram`,description:`Hide the picture's shapes in a pattern that turns 3D when you relax your eyes`,shader:`
vec3 shade(vec2 p) {
  float row = floor(p.y) + 0.5, x = floor(p.x) + 0.5;
  // Step back one repeat at a time to the first strip. Shapes shorten the step.
  for (int i = 0; i < 160; i++) {
    if (x < u_separation) break;
    vec2 at = vec2(x - u_separation * 0.5, row);
    float z = u_hasShape > 0.5 ? nearAt(at) * 1.3 - 0.1 : u_smooth < 0.5 ? lum(src(at)) : lum(area(at, u_smooth * 2.0));
    if (u_crossEyed > 0.5) z = 1.0 - z;
    x -= floor(u_separation * (1.0 - u_depth * smoothstep(0.1, 0.8, z)));
  }
  x = mod(x, u_separation);
  if (u_pattern > 1.5) return area(vec2(x * u_res.x / u_separation * 0.5 + u_res.x * 0.25, row), 2.0);
  if (u_pattern > 0.5) {
    vec2 q = vec2(x, row) * 0.05;
    float swirl = sin(fbm(q + fbm(q * 1.7) * 3.0) * 26.0) * 0.5 + 0.5;
    return mix(u_colorA, u_colorB, swirl) * (0.8 + 0.35 * noise(vec2(x, row) * 0.6));
  }
  vec2 dot_ = floor(vec2(x, row) / u_dot);
  float pick = hash(dot_);
  return mix(u_colorA, u_colorB, step(0.5, pick)) * (0.45 + 0.75 * hash(dot_ + 91.0));
}`,shape:!0,optionTypes:{surface:n,separation:{type:P,range:[50,200],step:5,default:100,desc:`Width of the repeating pattern in pixels`},depth:{type:P,range:[0,.5],step:.01,default:.2,desc:`How far light parts stand out`},smooth:{type:P,range:[0,40],step:1,default:14,label:`Smoothness`,desc:`Simplify the shapes, which makes them easier to see`},pattern:{type:l,default:`DOTS`,desc:`What the pattern is made of`,options:[{name:`Dots`,value:`DOTS`,desc:`Random colored dots`},{name:`Marble`,value:`MARBLE`,desc:`Soft colored swirls`},{name:`Picture`,value:`PICTURE`,desc:`A strip of the picture itself`}]},dot:{type:P,range:[1,8],step:1,default:2,desc:`Size of a dot in pixels`},crossEyed:{type:X,default:!1,label:`Cross-eyed`,desc:`For viewing with crossed eyes instead of relaxed ones`},colorA:{type:B,default:[30,60,120],label:`Color 1`,desc:`First color of the pattern`},colorB:{type:B,default:[240,190,90],label:`Color 2`,desc:`Second color of the pattern`}}}),{optionTypes:vF,defaults:yF}=_F,bF=U(_F),xF=yt({name:`Chladni Plate`,description:`Shake sand on a ringing plate into patterns that carry the picture`,shader:`
vec3 shade(vec2 p) {
  vec2 q = (p - u_res * 0.5) / max(u_res.x, u_res.y) + 0.5;
  float n = u_modeX, m = u_modeY == u_modeX ? u_modeX + 1.0 : u_modeY;
  float still = abs(cos(n * PI * q.x) * cos(m * PI * q.y) - cos(m * PI * q.x) * cos(n * PI * q.y));
  float light = smoothstep(0.08, 0.7, lum(area(p, u_grain * 2.0)));
  float line = exp(-still * mix(9.0, 12.0 * pow(1.0 - light, 2.0) + 0.35, u_influence));
  float amount = line * mix(1.0, 0.45 + 0.65 * light, u_influence);
  vec2 cell = floor(p / u_grain);
  float here = step(hash(cell), amount * amount * 1.15);
  float up = step(hash(cell - 1.0), amount * amount * 1.15);
  vec3 metal = u_plate * (0.85 + 0.35 * noise(vec2(length(p - u_res * 0.5) * 0.7, 1.0)));
  metal *= 1.0 - 0.45 * up;
  return mix(metal, u_sand * (0.7 + 0.45 * hash(cell + 17.0)), here);
}`,optionTypes:{modeX:{type:P,range:[1,20],step:1,default:13,label:`Mode N`,desc:`Waves in one direction`},modeY:{type:P,range:[1,20],step:1,default:8,label:`Mode M`,desc:`Waves in the other direction`},influence:{type:P,range:[0,1],step:.05,default:.8,label:`Picture`,desc:`How much sand the picture gathers, against the pure figure`},grain:{type:P,range:[1,5],step:.5,default:1.5,desc:`Size of a grain in pixels`},sand:{type:B,default:[236,214,170],desc:`Color of the sand`},plate:{type:B,default:[24,22,28],desc:`Color of the plate`}}}),{optionTypes:SF,defaults:CF}=xF,wF=U(xF),TF=yt({name:`Frost`,description:`Grow ice crystals over the picture from the edges in`,shader:`
/** Feathers: ridges that branch off at 60 degrees, smaller each time. */
float feather(vec2 q) {
  float sum = 0.0, weight = 0.55;
  for (int i = 0; i < 4; i++) {
    vec2 bent = q + (vec2(noise(q * 1.3), noise(q * 1.3 + 9.0)) - 0.5) * 0.9;
    float spine = abs(fract(bent.x) - 0.5) * 2.0;
    float barb = abs(fract(bent.y * 2.0 + spine * 1.7) - 0.5) * 2.0;
    sum += weight * max(pow(1.0 - spine, 5.0), pow(1.0 - barb, 3.0) * (1.0 - spine * 0.6));
    q = turn(1.0472) * q * 1.9 + 4.7;
    weight *= 0.62;
  }
  return sum;
}
vec3 shade(vec2 p) {
  vec2 near = min(p, u_res - p) / min(u_res.x, u_res.y);
  float reach = u_fromDark > 0.5 ? lum(area(p, u_size * 0.2)) : min(near.x, near.y) * 2.0;
  vec2 q = p / u_size;
  // Each patch of crystals grows in its own direction.
  float patch_ = floor(noise(q * 0.7 + 3.0) * 6.0);
  vec2 local = turn(patch_ * 1.0472 + 0.3) * q;
  float f = feather(local);
  float e = 1.5 / u_size;
  vec2 slope = vec2(feather(local + vec2(e, 0)) - f, feather(local + vec2(0, e)) - f) / e;
  float edge = reach + (0.5 - f) * 0.35 + (fbm(q * 1.5) - 0.5) * 0.4;
  float ice = (1.0 - smoothstep(u_amount * 1.25 - 0.3, u_amount * 1.25, edge)) * step(0.005, u_amount);
  vec3 through = area(p + slope * u_refraction * 0.12 * ice, 1.0 + 9.0 * ice);
  float glint = clamp(dot(slope, vec2(-0.09, -0.11)), -0.25, 0.6);
  vec3 c = mix(through, u_ice, ice * u_white * (0.35 + 0.85 * f));
  return c + ice * glint * 0.4;
}`,optionTypes:{amount:{type:P,range:[0,1],step:.01,default:.5,desc:`How far the ice has grown`},size:{type:P,range:[20,200],step:5,default:80,desc:`Size of the crystals in pixels`},refraction:{type:P,range:[0,40],step:1,default:12,desc:`How strongly the ice bends the picture`},white:{type:P,range:[0,1],step:.05,default:.55,label:`Whiteness`,desc:`How white the ice is`},fromDark:{type:X,default:!1,label:`Grow on dark parts`,desc:`Grow on the dark parts of the picture instead of from the edges`},ice:{type:B,default:[222,238,250],desc:`Color of the ice`}}}),{optionTypes:EF,defaults:eI}=TF,tI=U(TF),nI=yt({name:`Color E-Paper`,description:`Gray ink under a printed color filter, as in readers with color e-paper`,shader:`
float bayer(vec2 c) {
  float v = 0.0, weight = 0.25;
  for (int i = 0; i < 3; i++) {
    vec2 b = mod(floor(c), 2.0);
    v += weight * (3.0 * b.y + 2.0 * b.x - 4.0 * b.x * b.y);
    weight *= 0.25; c *= 0.5;
  }
  return v + 0.0078;
}
vec3 shade(vec2 p) {
  vec2 cell = floor(p / u_dot);
  vec2 at = (cell + 0.5) * u_dot;
  // Each dot of ink sits under one color of a printed filter, in diagonal stripes.
  float which = mod(cell.x + cell.y, 3.0);
  vec3 pick = which < 0.5 ? vec3(1, 0, 0) : which < 1.5 ? vec3(0, 1, 0) : vec3(0, 0, 1);
  vec3 c = area(at, u_dot);
  c = clamp(mix(vec3(lum(c)), c, 1.35), 0.0, 1.0);
  float ink = dot(c, pick);
  ink = floor(ink * (u_grays - 1.0) + bayer(cell)) / (u_grays - 1.0);
  // White ink is gray paper, and black ink is not black. Dots of light add up, so this is linear.
  float reflect = mix(0.025, 0.62, pow(clamp(ink, 0.0, 1.0), 1.7));
  reflect *= 0.94 + 0.12 * hash(cell + 3.0);
  // The filter takes away light, which the page is lit more strongly for.
  vec3 tint = mix(vec3(1.0), mix(vec3(0.09), vec3(1.55), pick), u_color);
  vec3 lit = reflect * tint;
  // The front light adds a soft warm glow from the bottom edge.
  if (u_light > 0.5) lit *= mix(vec3(1.12, 1.08, 0.98), vec3(1.22, 1.14, 0.98), p.y / u_res.y);
  vec2 f = fract(p / u_dot);
  float gap = u_dot >= 3.0 ? step(f.x * u_dot, 1.0) + step(f.y * u_dot, 1.0) : 0.0;
  return pow(min(lit, 1.0), vec3(1.0 / 2.2)) * (1.0 - 0.06 * min(gap, 1.0));
}`,optionTypes:{dot:{type:P,range:[1,8],step:1,default:2,desc:`Size of a dot of ink in pixels`},grays:{type:P,range:[2,16],step:1,default:16,desc:`Gray levels of the ink`},color:{type:P,range:[0,1],step:.05,default:.8,desc:`How strong the printed color filter is`},light:{type:X,default:!0,label:`Front light`,desc:`Light the page from the edge`}}}),{optionTypes:rI,defaults:iI}=nI,aI=U(nI),oI=yt({name:`Anime Sparkles`,description:`Twinkling stars on what is bright, and soft disks of light`,shader:`
/** A star with four long, thin rays, and a round glow in its middle. */
float star(vec2 d, float size) {
  d = abs(d) / size;
  float rays = max(0.0, 1.0 - d.x) * max(0.0, 1.0 - 14.0 * d.y / max(1.0 - d.x, 0.05))
             + max(0.0, 1.0 - d.y) * max(0.0, 1.0 - 14.0 * d.x / max(1.0 - d.y, 0.05));
  float r = length(d);
  return min(rays, 1.0) + 0.9 * smoothstep(0.16, 0.04, r) + 0.28 * exp(-r * r * 16.0);
}
vec3 shade(vec2 p) {
  vec3 c = src(p), light = vec3(0.0);
  for (int layer = 0; layer < 3; layer++) {
    float k = float(layer), size = u_size * (1.0 - 0.28 * k), grid = size * 1.25;
    vec2 q = p + vec2(0.0, u_time * u_rise * (6.0 + 5.0 * k)) + k * 37.0;
    vec2 base = floor(q / grid);
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 cell = base + vec2(x, y), chance = hash2(cell + k * 19.0);
      if (chance.x > u_amount) continue;
      vec2 at = (cell + 0.15 + 0.7 * hash2(cell + 7.0 + k)) * grid;
      vec2 away = abs(q - at);
      if (max(away.x, away.y) > size) continue;
      // They sit where it is bright, or anywhere when the picture is not asked.
      float bright = smoothstep(u_threshold - 0.08, u_threshold + 0.12, lum(area(at - q + p, 8.0)));
      float life = 0.5 + 0.5 * sin(u_time * (1.5 + 2.5 * chance.y) + chance.x * 90.0);
      life = smoothstep(0.1, 1.0, life);
      float s = size * (0.35 + 0.65 * chance.y) * (0.45 + 0.55 * life);
      vec3 tint = mix(vec3(1.0), u_tint, 0.35 + 0.65 * hash(cell + 3.0));
      vec2 d = q - at;
      light += mix(tint, vec3(1.0), smoothstep(s * 0.2, 0.0, length(d))) * star(d, s) * life * bright;
    }
  }
  // Soft disks of light float behind, as in a scene of first love.
  vec2 big = p / (u_size * 3.2) + vec2(0.0, u_time * 0.05);
  vec2 cell = floor(big);
  float disk = smoothstep(0.03, -0.06, length(fract(big) - 0.35 - 0.3 * hash2(cell)) - 0.1 - 0.18 * hash(cell + 5.0));
  light += u_disks * disk * 0.32 * step(hash(cell + 8.0), 0.55) * mix(vec3(1.0), u_tint, hash(cell));
  return 1.0 - (1.0 - c) * (1.0 - min(light, 1.0));
}`,animated:!0,optionTypes:{amount:{type:P,range:[0,1],step:.05,default:.45,desc:`How many stars`},size:{type:P,range:[8,160],step:2,default:54,desc:`Size of the largest in pixels`},threshold:{type:P,range:[0,1],step:.01,default:.5,label:`Only where bright`,desc:`How bright a place must be to get stars. At 0 they are everywhere`},disks:{type:P,range:[0,1],step:.05,default:.5,label:`Light disks`,desc:`Soft disks`},tint:{type:B,default:[255,214,236],desc:`Color of the light`},rise:{type:P,range:[0,5],step:.1,default:.6,desc:`How fast they float up`,rate:!0},speed:{type:P,range:[0,3],step:.1,default:1,desc:`How fast they twinkle`,rate:!0}}}),{optionTypes:sI,defaults:cI}=oI,lI=U(oI),uI=yt({name:`Fluted Glass`,description:`Look through a pane of ribbed glass that repeats and stretches what is behind it`,shader:`
vec3 shade(vec2 p) {
  vec2 mid = u_res * 0.5;
  mat2 to = turn(radians(u_angle));
  vec2 q = to * (p - mid);
  float rib = floor(q.x / u_width), x = fract(q.x / u_width) * 2.0 - 1.0;
  // A rib is a lens: a full one turns what is behind it around.
  float bend = u_profile < 0.5 ? x : u_profile < 1.5 ? x * x * x : sign(x) * (1.0 - abs(x));
  float slope = u_profile < 0.5 ? x : u_profile < 1.5 ? x * x * x : x > 0.0 ? 0.6 : -0.6;
  vec3 c = vec3(0.0), all_ = vec3(0.0);
  for (int k = 0; k < 9; k++) {
    float t = (float(k) - 4.0) / 4.0;
    vec2 at = q + vec2(-bend * u_bend * u_width, t * u_frost * 14.0);
    at.x += (hash(p + float(k) * 9.0) - 0.5) * u_frost * 5.0;
    vec2 split = vec2(bend * u_split * 0.12 * u_width, 0.0);
    mat2 back = turn(-radians(u_angle));
    vec4 one = raw(back * (at - split) + mid), two = raw(back * at + mid), three = raw(back * (at + split) + mid);
    c += vec3(one.r * one.a, two.g * two.a, three.b * three.a);
    all_ += vec3(one.a, two.a, three.a);
  }
  c /= max(all_, 0.001);
  seen = all_.g / 9.0;
  float edge = 1.0 - abs(x);
  c *= 1.0 - 0.35 * u_shine * (1.0 - smoothstep(0.0, 0.22, edge));
  c += u_shine * (0.16 * smoothstep(0.16, 0.0, abs(slope + 0.55)) + 0.07 * smoothstep(0.1, 0.0, abs(slope - 0.72)));
  return c * (1.0 + 0.04 * (hash(vec2(rib, 2.0)) - 0.5));
}`,optionTypes:{width:{type:P,range:[4,200],step:1,default:36,label:`Rib width`,desc:`In pixels`},bend:{type:P,range:[-3,3],step:.05,default:1.1,desc:`How strongly a rib bends light`},profile:{type:l,default:`ROUND`,options:[{name:`Round`,value:`ROUND`},{name:`Flat with soft edges`,value:`FLAT`},{name:`Prisms`,value:`PRISM`,desc:`Two flat sides that meet in a ridge`}],desc:`Shape of a rib`},angle:{type:P,range:[-90,90],step:1,default:0,desc:`Turn the ribs`},frost:{type:P,range:[0,1],step:.05,default:.15,desc:`How rough the glass is`},split:{type:P,range:[0,1],step:.05,default:.3,label:`Color fringes`,desc:`Color split`},shine:{type:P,range:[0,1],step:.05,default:.6,desc:`Light on the ribs`}}}),{optionTypes:dI,defaults:fI}=uI,pI=U(uI),mI=yt({name:`Fire`,description:`Sets the picture on fire, with flames that rise from what is bright, from the outlines or from the ground`,shader:`
/** Whether a place burns. It reads the picture there only, so that small things burn too. */
float burnsAt(vec2 p) {
  if (u_from > 1.5) return smoothstep(0.0, 0.05, p.y / u_res.y - 0.97 + 0.03 * noise(vec2(p.x * 0.02, u_time)));
  if (p.y > u_res.y) return 0.0;
  float here = lum(src(p));
  if (u_from < 0.5) return smoothstep(u_threshold - 0.08, u_threshold + 0.16, here);
  float r = max(1.5, u_res.y / 200.0);
  float edge = 1.6 * length(vec2(lum(src(p + vec2(r, 0))) - here, lum(src(p + vec2(0, r))) - here));
  return smoothstep(u_threshold * 0.35, u_threshold * 0.35 + 0.3, edge);
}
/** Even noise, to hide the steps of a search. */
float ditherAt(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
/** How hot the flame is at a place. */
float flameAt(vec2 p) {
  float tall = u_height * u_res.y, t = u_time * 2.2;
  vec2 q = p / (tall * 0.42 + 8.0);
  float hot = 0.0;
  // A bed of flames needs no search for what burns.
  if (u_from > 1.5) hot = clamp(1.0 - (u_res.y - p.y) / tall * (1.0 + 0.7 * (noise(vec2(q.x * 0.8, t * 0.5)) - 0.5)), 0.0, 1.0);
  else {
    float sway = (fbm(vec2(q.x * 1.3, q.y * 0.9 + t) + 3.0) - 0.5) * tall * 0.75, start = ditherAt(p), sum = 0.0;
    for (int i = 0; i < 96; i++) {
      float up = (float(i) + start) / 96.0;
      // The higher, the farther the air has carried it to the side.
      sum += pow(burnsAt(p + vec2(sway, tall) * up) * (1.0 - up), 6.0);
    }
    // Nearly the hottest of them, but without a jump from one to the next.
    hot = min(1.0, pow(sum * 0.17, 1.0 / 6.0));
  }
  float tongues = fbm(vec2(q.x * 2.6, q.y * 1.1 + t * 1.25)) * 0.65 + noise(vec2(q.x * 7.0, q.y * 2.6 + t * 2.1)) * 0.35;
  return clamp(hot * 1.55 - tongues * (1.35 - 0.6 * hot), 0.0, 1.0);
}
vec3 glowOf(float h) {
  vec3 c = vec3(1.7 * h, 1.25 * pow(h, 2.2), 0.85 * pow(h, 5.0));
  return mix(c, u_color * lum(c) * 2.1 + pow(h, 5.0), u_tint);
}
vec3 shade(vec2 p) {
  float flame = flameAt(p);
  float heat = 0.0;
  // The light of the fire on what is around it.
  for (int i = 0; i < 48; i++) {
    float a = float(i) * 2.39996, r = u_height * u_res.y * 1.3 * sqrt((float(i) + 0.5) / 48.0);
    heat += burnsAt(p + vec2(cos(a), abs(sin(a))) * r);
  }
  heat = heat / 48.0 * (0.85 + 0.15 * noise(vec2(u_time * 5.0, 1.0)));
  vec2 shimmer = (vec2(noise(p * 0.05 + vec2(0, u_time * 4.0)), noise(p * 0.05 + vec2(9, u_time * 4.0))) - 0.5) * heat * 12.0;
  vec3 c = src(p + shimmer);
  c *= mix(1.0, 0.5, u_dark);
  c += c * glowOf(0.6) * heat * 1.6 * min(u_strength, 1.0);
  c = c * (1.0 - 0.7 * min(u_strength, 1.0) * smoothstep(0.1, 0.7, flame)) + glowOf(flame) * u_strength;
  // Sparks that the hot air carries up.
  for (int k = 0; k < 2; k++) {
    float cell = u_res.y / (13.0 + 7.0 * float(k));
    vec2 q = p / cell + vec2(sin(p.y / cell * 0.7 + u_time * 2.0) * 0.35, u_time * (2.6 + float(k)));
    vec2 id = floor(q), at = fract(q) - 0.2 - 0.6 * hash2(id + float(k) * 31.0);
    if (hash(id + 9.0) > u_sparks * 0.6) continue;
    // They fly well above the flames.
    vec2 spot = p - at * cell;
    float near = 0.0, size = max(0.9, u_res.y / 300.0);
    for (int i = 0; i < 10; i++) {
      float up = (float(i) + 0.5) / 10.0;
      near += burnsAt(spot + vec2((noise(spot * 0.02) - 0.5) * 0.5, 1.0) * up * u_height * u_res.y * 2.4) * (1.0 - up);
    }
    float spark = exp(-dot(at, at) * cell * cell / (size * size));
    c += glowOf(0.85) * spark * clamp(near * 0.9, 0.0, 1.0) * (0.55 + 0.45 * sin(u_time * 9.0 + hash(id) * 40.0)) * min(u_strength, 1.0);
  }
  return c;
}`,animated:!0,optionTypes:{from:{type:l,default:`BRIGHT`,options:[{name:`Bright things`,value:`BRIGHT`,desc:`What is brighter than the threshold burns`},{name:`Outlines`,value:`EDGES`,desc:`The edges in the picture burn`},{name:`The ground`,value:`GROUND`,desc:`Flames along the bottom`}],label:`Burning`,desc:`What burns`},threshold:{type:P,range:[.05,1],step:.01,default:.7,desc:`How bright or how sharp a thing must be to burn. The ground always burns`},height:{type:P,range:[.03,.8],step:.01,default:.22,label:`Flame height`,desc:`How high the flames reach, as a part of the picture`},strength:{type:P,range:[0,2],step:.05,default:1,desc:`How bright the flames are`},sparks:{type:P,range:[0,1],step:.05,default:.5,desc:`How many sparks fly up`},dark:{type:P,range:[0,1],step:.05,default:.5,label:`Darkness`,desc:`Darkens the picture, so that the fire lights it`},color:{type:B,default:[60,120,255],desc:`Color of the flames, as far as the tint goes`},tint:{type:P,range:[0,1],step:.05,default:0,desc:`How much of that color the flames take on`},speed:{type:P,range:[0,3],step:.1,default:1,desc:`How fast it burns`,rate:!0}}}),{optionTypes:hI,defaults:gI}=mI,_I=U(mI),vI=yt({name:`Aurora`,description:`Curtains of northern lights over a night version of the picture`,shader:`
/** The folded sheet of light seen from below: bright along winding lines. */
float curtain(vec2 w, float t) {
  vec2 bend = vec2(fbm(w * 0.45 + vec2(t * 0.11, 0.0)), fbm(w * 0.45 + vec2(9.0, -t * 0.09))) - 0.5;
  w += bend * 3.2;
  float a = abs(noise(w * vec2(0.55, 1.1) + vec2(t * 0.05, 0.0)) - 0.5);
  float rays = 0.55 + 0.45 * noise(vec2(w.x * 7.0 + t * 0.4, w.y * 1.5));
  return exp(-a * 17.0) * rays;
}
vec3 shade(vec2 p) {
  vec3 c = src(p);
  float y = p.y / u_res.y, line = u_horizon;
  vec3 night = mix(vec3(lum(c)), c, 0.45) * vec3(0.26, 0.36, 0.58);
  vec3 base = mix(c, night, u_night);
  float up = (line - y) / max(line, 0.05);
  float sky = smoothstep(-0.02, 0.22, up) * (1.0 - u_behind * smoothstep(0.42, 0.72, nearAt(p)));
  vec3 sum = vec3(0.0);
  float aspect = u_res.x / u_res.y;
  vec3 ray = normalize(vec3((p.x / u_res.x - 0.5) * aspect, max(up, 0.0) * 0.75 + 0.16, 0.8));
  float start = hash(p);
  for (int i = 0; i < 28; i++) {
    float h = (float(i) + start) / 28.0;
    vec2 w = ray.xz / ray.y * (1.0 + h * 0.85) * 1.6 / u_size;
    float on = curtain(w, u_time);
    // Sharp below, fading far up, where the color changes.
    float fade = smoothstep(0.0, 0.08, h) * exp(-h * 2.7);
    sum += mix(u_low, u_high, smoothstep(0.12, 0.75, h)) * on * fade;
  }
  sum *= 0.36 * u_strength;
  vec2 cell = p / (u_res.y / 90.0), id = floor(cell);
  vec2 at = (fract(cell) - 0.15 - 0.7 * hash2(id)) * u_res.y / 90.0 / max(1.0, u_res.y / 400.0);
  float star = step(0.86, hash(id + 5.0)) * exp(-dot(at, at) * 1.6) * (0.55 + 0.45 * sin(u_time * 3.0 + hash(id) * 50.0));
  base += star * u_stars * sky * (1.0 - smoothstep(0.15, 0.5, lum(base)));
  // The snow and the water below take on its color.
  vec3 tint = mix(u_low, u_high, 0.2) * u_strength * (0.6 + 0.4 * noise(vec2(p.x / u_res.x * 3.0 + u_time * 0.2, 2.0)));
  base += c * tint * 0.32 * u_night;
  return base + sum * sky * (1.0 - 0.5 * lum(base));
}`,animated:!0,shape:!0,optionTypes:{strength:{type:P,range:[0,3],step:.05,default:1,desc:`How bright the lights are`},size:{type:P,range:[.3,3],step:.05,default:1,desc:`Size of the folds`},horizon:{type:P,range:[.1,1.2],step:.01,default:.75,desc:`Where the sky ends, from the top to the bottom`},night:{type:P,range:[0,1],step:.05,default:.85,desc:`Turns the picture into night`},stars:{type:P,range:[0,1],step:.05,default:.6,desc:`Stars in the dark sky`},behind:{type:P,range:[0,1],step:.05,default:.7,desc:`Keeps the lights behind what is near`},low:{type:B,default:[62,255,150],label:`Lower color`,desc:`Color of the lower edge`},high:{type:B,default:[150,70,255],label:`Upper color`,desc:`Color far up`},speed:{type:P,range:[0,3],step:.1,default:1,desc:`How fast the curtains move`,rate:!0},surface:{...n,default:ue.SHAPE}}}),{optionTypes:yI,defaults:bI}=vI,xI=U(vI),SI=yt({name:`Ferrofluid`,description:`Magnetic liquid that rises in glossy spikes where the picture is dark`,shader:`
/** Height of the liquid and its slope. */
vec3 liquid(vec2 p) {
  vec2 q = p / u_size;
  q = vec2(q.x, q.y * 1.1547);
  float row0 = floor(q.y), height = 0.0;
  vec2 slope = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    float row = row0 + float(y), shift = 0.5 * mod(row, 2.0);
    float col = floor(q.x - shift) + float(x);
    vec2 cell = vec2(col, row);
    vec2 at = (vec2(col + 0.5 + shift, (row + 0.5) / 1.1547)) * u_size;
    at += 0.05 * u_size * vec2(sin(u_time * 1.3 + hash(cell) * 40.0), cos(u_time * 1.1 + hash(cell + 9.0) * 40.0));
    float dark = 1.0 - lum(area(at, u_size));
    float pull = smoothstep(1.02 - u_amount, 1.5 - u_amount, dark) * (0.92 + 0.08 * sin(u_time * 2.0 + hash(cell) * 30.0));
    if (pull <= 0.0) continue;
    vec2 d = (p - at) / u_size;
    float r = length(d), wide = 0.2 + 0.36 * pull;
    float foot = max(0.0, 1.0 - r / (wide * 1.7));
    float tip = foot * foot * (0.55 + 0.45 * foot) * pull;
    height += tip;
    slope -= normalize(d + 1e-5) * foot * (1.4 + 1.0 * foot) * pull / (wide * 1.7);
  }
  return vec3(height, slope);
}
vec3 shade(vec2 p) {
  vec3 h = liquid(p);
  vec3 plate = u_plate * (0.96 + 0.05 * noise(vec2(p.x * 0.02, p.y * 0.9)));
  float shadow = liquid(p - vec2(0.18, 0.24) * u_size).x;
  plate *= 1.0 - 0.5 * smoothstep(0.02, 0.3, shadow);
  vec3 n = normalize(vec3(-h.yz * 0.5, 1.0));
  vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
  // Two soft boxes and a horizon are what the liquid mirrors.
  float key = smoothstep(0.42, 0.2, length(r.xy - vec2(-0.5, -0.6)));
  float fill = smoothstep(0.28, 0.12, abs(r.x - 0.72)) * smoothstep(0.8, 0.3, abs(r.y - 0.1));
  float rim = pow(1.0 - n.z, 2.0);
  vec3 c = vec3(0.012, 0.012, 0.016) + key * vec3(1.0, 0.99, 0.96) + fill * vec3(0.18, 0.24, 0.34) + rim * vec3(0.1, 0.11, 0.14);
  c += u_tint * 0.5 * src(p) * rim;
  return mix(plate, c, smoothstep(0.012, 0.05, h.x));
}`,animated:!0,optionTypes:{size:{type:P,range:[5,60],step:1,default:14,desc:`Distance between the spikes in pixels`},amount:{type:P,range:[0,1],step:.01,default:.72,desc:`How strong the magnet is`},plate:{type:B,default:[226,226,222],desc:`Color of what it lies on`},tint:{type:P,range:[0,1],step:.05,default:.3,label:`Color`,desc:`Reflect the colors of the picture`},speed:{type:P,range:[0,3],step:.1,default:1,desc:`How fast the spikes tremble`,rate:!0}}}),{optionTypes:CI,defaults:wI}=SI,TI=U(SI),EI=yt({name:`Folded Poster`,description:`A poster that was folded and kept in a pocket: creases, worn corners and uneven light`,shader:`
vec3 shade(vec2 p) {
  vec2 size = u_res / vec2(u_across, u_down);
  vec2 q = p / size, cell = floor(q), f = fract(q);
  // Folds go up and down in turn, so each part of the sheet leans another way.
  vec2 up = mod(cell, 2.0) * 2.0 - 1.0;
  vec2 lean = (f - 0.5) * 2.0;
  vec3 c = src(p + lean * up * u_depth * 3.0 * (1.0 - abs(lean)));
  float light = 1.0 + u_depth * 0.2 * (up.x * (0.6 + 0.4 * lean.x) + 0.7 * up.y * (0.6 + 0.4 * lean.y));
  light += u_depth * 0.05 * (fbm(p * 0.012 + 3.0) - 0.5) * 4.0;
  vec2 near = min(f, 1.0 - f) * size;
  vec2 line = floor(q + 0.5);
  bvec2 inner = bvec2(line.x > 0.0 && line.x < u_across, line.y > 0.0 && line.y < u_down);
  float wear = 0.0, ridge = 0.0;
  for (int k = 0; k < 2; k++) {
    if (!(k == 0 ? inner.x : inner.y)) continue;
    float along = k == 0 ? p.y : p.x, seed = (k == 0 ? line.x : line.y + 40.0) * 13.0;
    float d = (k == 0 ? f.x < 0.5 ? near.x : -near.x : f.y < 0.5 ? near.y : -near.y) + (noise(vec2(along * 0.08, seed)) - 0.5) * 2.5;
    float worn = u_wear * (0.5 + 1.1 * fbm(vec2(along * 0.03, seed)));
    // Ink comes off along the fold, most of all where two of them cross.
    float cross_ = exp(-(k == 0 ? near.y : near.x) / 14.0) * float(k == 0 ? inner.y : inner.x);
    float width = 0.4 + 3.2 * worn * worn + 5.0 * u_wear * cross_ * noise(p * 0.2);
    wear = max(wear, smoothstep(width, width * 0.3, abs(d) + 1.6 * (noise(p * 0.5) - 0.3)) * step(0.01, u_wear));
    ridge += (d > 0.0 ? 1.0 : -1.0) * exp(-abs(d) / 5.0) * (k == 0 ? up.x : up.y) * 0.5;
  }
  light += ridge * 0.22 * u_depth;
  // The rim is scuffed.
  float rim = min(min(p.x, u_res.x - p.x), min(p.y, u_res.y - p.y));
  wear = max(wear, u_wear * smoothstep(7.0 * noise(p * 0.07), 0.0, rim));
  float scuff = smoothstep(0.8, 0.88, fbm(p * vec2(0.05, 0.4) + 5.0)) * u_wear * 0.5;
  c = mix(c, c * vec3(1.0, 0.955, 0.84) + vec3(0.04, 0.03, 0.0), u_age);
  c = mix(c, vec3(0.93, 0.91, 0.86), clamp(max(wear, scuff), 0.0, 1.0));
  return c * light;
}`,optionTypes:{across:{type:P,range:[1,8],step:1,default:4,label:`Across`,desc:`Parts from left to right`},down:{type:P,range:[1,8],step:1,default:3,label:`Down`,desc:`Parts from top to bottom`},depth:{type:P,range:[0,2],step:.05,default:1,desc:`How much the folds stand up`},wear:{type:P,range:[0,1],step:.05,default:.5,desc:`How much ink has come off`},age:{type:P,range:[0,1],step:.05,default:.4,desc:`How yellow the paper is`}}}),{optionTypes:eL,defaults:tL}=EI,nL=U(EI),rL=yt({name:`Broken Screen`,description:`A dropped phone: cracks from the point of impact, shifted splinters and dead lines`,shader:`
vec3 shade(vec2 p) {
  vec2 hit = u_res * vec2(u_x, u_y), d = p - hit;
  float size = length(u_res) * 0.5, r = length(d) / size;
  float a = atan(d.y, d.x) / (2.0 * PI) + 0.5;
  // Cracks run outwards with kinks, and split on their way.
  float n = floor(u_cracks), kink = (noise(vec2(r * 9.0, floor(a * n) * 3.0 + u_seed)) - 0.5) * 0.35 * smoothstep(0.0, 0.2, r);
  float ray = a * n + kink, spoke = mod(floor(ray), n);
  vec2 chance = hash2(vec2(spoke, u_seed + 1.0));
  float place = fract(ray) - 0.15 - 0.7 * chance.x;
  float side = place > 0.0 ? 1.0 : 0.0;
  float px = max(length(d) * 2.0 * PI / n, 0.5);
  float reach = u_reach * (0.55 + 0.9 * chance.y);
  float crack = inside((abs(place) * px) - 0.7) * step(r, reach);
  // Rings join the cracks near the middle.
  float ring = log(max(r, 0.004) * 60.0) * 2.1 + (hash(vec2(spoke + side, u_seed + 7.0)) - 0.5) * 0.9 + place * 0.5;
  float hoop = floor(ring), inRing = fract(ring);
  float ringPx = r * size / 2.1;
  float has = step(hash(vec2(spoke + side * 0.5, hoop + u_seed)), 0.85 - r * 1.3 / max(u_reach, 0.05));
  crack = max(crack, inside(min(inRing, 1.0 - inRing) * ringPx - 0.55) * has * step(r, reach * 0.9));
  vec2 splinter = vec2(spoke + side * 0.5, hoop) + u_seed;
  float loose = smoothstep(reach, reach * 0.3, r);
  vec2 q = p + (hash2(splinter) - 0.5) * u_shift * 2.0 * loose;
  seen = raw(q).a;
  vec3 c = src(q) * (1.0 + (hash(splinter + 3.0) - 0.5) * 0.3 * loose);
  // The layer below is dead around the hit: black ink that spreads, with a purple rim.
  float blot = r / max(u_ink * 0.36, 0.001) + (fbm(p / size * 7.0 + u_seed) - 0.5) * 1.1;
  if (u_ink > 0.0) {
    c = mix(c, c * vec3(0.55, 0.2, 0.75) + vec3(0.07, 0.0, 0.12), smoothstep(1.3, 1.0, blot));
    c = mix(c, vec3(0.01, 0.0, 0.015), smoothstep(1.02, 0.94, blot));
  }
  // Whole columns stay on in one color.
  float column = floor(p.x / 2.0), lost = hash(vec2(column, u_seed + 11.0));
  if (lost < u_lines * 0.05) {
    float flick = step(0.15, hash(vec2(column, floor(u_time * 12.0))));
    float k = hash(vec2(column, 2.0));
    vec3 lit = k < 0.3 ? vec3(0.1, 1.0, 0.35) : k < 0.6 ? vec3(1.0, 0.15, 0.7) : k < 0.8 ? vec3(0.95) : vec3(0.0);
    c = mix(c, lit, 0.85 * flick);
  }
  vec3 glint = mix(vec3(0.03), vec3(0.95, 0.98, 1.0), smoothstep(0.25, 0.75, hash(splinter + 5.0) * 0.6 + 0.4 * noise(p * 0.1)));
  c = mix(c, glint, crack * 0.85);
  c = mix(c, vec3(0.88, 0.93, 0.96) * noise(p * 0.6), smoothstep(0.022, 0.008, r) * 0.8);
  return c;
}`,animated:!0,optionTypes:{x:{type:P,range:[0,1],step:.01,default:.68,label:`Impact across`,desc:`Where it was hit`},y:{type:P,range:[0,1],step:.01,default:.3,label:`Impact down`,desc:`Where it was hit`},cracks:{type:P,range:[3,40],step:1,default:15,desc:`How many cracks`},reach:{type:P,range:[.05,2],step:.05,default:1,desc:`How far they run`},shift:{type:P,range:[0,40],step:1,default:9,label:`Splinters`,desc:`How far the splinters moved, in pixels`},ink:{type:P,range:[0,1],step:.05,default:.35,label:`Dead spot`,desc:`Size of the black blot`},lines:{type:P,range:[0,1],step:.05,default:.3,label:`Dead lines`,desc:`Columns that are stuck`},seed:{type:P,range:[0,50],step:1,default:7,desc:`Another way to break`},speed:{type:P,range:[0,3],step:.1,default:1,desc:`How often stuck lines flicker`,rate:!0}}}),{optionTypes:iL,defaults:aL}=rL,oL=U(rL),sL=yt({name:`Circuit Board`,description:`Etch the picture in copper traces, pads and chips on a circuit board`,shader:`
vec3 shade(vec2 p) {
  float s = u_size;
  // Whole blocks of traces run the same way and turn by an eighth.
  vec2 block = floor(p / (s * 7.0) );
  float way = floor(hash(block + 2.0) * 4.0) * PI / 4.0;
  vec2 q = turn(way) * p / s;
  float lane = floor(q.y), across = abs(fract(q.y) - 0.5);
  vec2 spot = floor(p / s);
  float l = lum(area(p, s * 1.4));
  l = clamp((l - 0.5) * 1.5 + 0.44, 0.0, 1.0);
  float width = 0.03 + 0.45 * l;
  float gap = step(hash(vec2(lane, floor(q.x / 9.0) + block.x * 7.0)), 0.96);
  float copper = clamp((width - across) * s + 0.5, 0.0, 1.0) * gap * step(0.06, l);
  vec3 board = u_mask * (0.42 + 0.06 * noise(p * 1.3));
  vec3 trace = mix(u_mask * 1.35 + 0.05, vec3(0.86, 0.62, 0.3), 0.3 + 0.6 * u_bare);
  float bevel = clamp((fract(q.y) - 0.5) / max(width, 0.05), -1.0, 1.0);
  vec3 c = mix(board, trace * (1.0 - 0.18 * bevel), copper);
  // Pads with a hole sit where it is bright.
  vec2 g = p / (s * 2.0), pad = floor(g);
  float want = lum(area((pad + 0.5) * s * 2.0, s * 2.0));
  if (hash(pad + 5.0) < u_pads * 0.5 * smoothstep(0.25, 0.75, want)) {
    float r = length(fract(g) - 0.5) * s * 2.0, big = s * (0.42 + 0.34 * want);
    float shine = 0.75 + 0.4 * noise(p * 0.7) - 0.25 * (fract(g).y - 0.5);
    c = mix(c, board, inside(r - big - s * 0.22));
    c = mix(c, vec3(0.93, 0.8, 0.5) * shine, inside(r - big));
    c = mix(c, vec3(0.03), inside(r - big * 0.42));
  }
  // The darkest places carry chips.
  vec2 h = p / (s * 7.0), chip = floor(h), f = (fract(h) - 0.5) * s * 7.0;
  float dark = 1.0 - lum(area((chip + 0.5) * s * 7.0, s * 6.0));
  if (hash(chip + 17.0) < u_chips * smoothstep(0.62, 0.9, dark)) {
    vec2 half_ = s * vec2(2.7, 1.7);
    vec2 e = abs(f) - half_;
    float legs = step(abs(fract(f.x / s) - 0.5), 0.24) * inside(abs(abs(f.y) - half_.y - s * 0.4) - s * 0.45) * step(abs(f.x), half_.x);
    c = mix(c, vec3(0.78, 0.78, 0.8), legs);
    float body = inside(max(e.x, e.y));
    vec3 case_ = vec3(0.075, 0.075, 0.08) * (1.0 + 0.5 * smoothstep(half_.y, -half_.y, f.y)) * (0.9 + 0.2 * hash(floor(p)));
    case_ = mix(case_, vec3(0.16), inside(length(f - vec2(-half_.x + s * 0.6, half_.y - s * 0.6)) - s * 0.25));
    float text = step(0.42, hash(floor(f / (s * 0.16)) + chip)) * step(abs(f.y), s * 0.35) * step(abs(f.x), s * 1.6) * step(fract(f.x / s * 1.4), 0.7);
    c = mix(c, mix(case_, vec3(0.62), text * 0.6), body);
  }
  return mix(c, c * (0.3 + 1.6 * area(p, s * 2.0)), u_color);
}`,optionTypes:{size:{type:P,range:[3,24],step:.5,default:6,desc:`Distance between the traces in pixels`},mask:{type:B,default:[22,112,62],label:`Board`,desc:`Lacquer of the board`},bare:{type:P,range:[0,1],step:.05,default:.7,label:`Copper`,desc:`How much copper shows through`},pads:{type:P,range:[0,1],step:.05,default:.4,desc:`Round pads where it is bright`},chips:{type:P,range:[0,1],step:.05,default:.5,desc:`Chips where it is dark`},color:{type:P,range:[0,1],step:.05,default:.45,label:`Picture color`,desc:`Tint with the colors of the picture`}}}),{optionTypes:cL,defaults:lL}=sL,uL=U(sL),dL=yt({name:`Crayon`,description:`Color the picture in with wax crayons on rough paper`,shader:`
vec3 wax(vec3 c) {
  // A box of crayons has strong colors and no in-between grays.
  float l = lum(c);
  c = clamp(mix(vec3(l), c, 1.75), 0.0, 1.0);
  return mix(c, floor(c * 5.0 + 0.5) / 5.0, 0.6);
}
float strokes(vec2 p, float angle, float seed) {
  vec2 q = turn(angle) * p / u_size;
  // The hand swings, so strokes are a little curved.
  q.y += sin(q.x * 0.06 + seed) * 1.6 + (noise(q * 0.05 + seed) - 0.5) * 4.0;
  float lane = noise(vec2(q.x * 0.035, q.y * 0.8 + seed * 9.0));
  return 0.65 * lane + 0.35 * noise(vec2(q.x * 0.3, q.y * 2.4 + seed));
}
vec3 shade(vec2 p) {
  float tooth = 0.55 * noise(p * 0.55) + 0.45 * noise(p * 1.1 + 9.0);
  vec3 paper = vec3(0.965, 0.95, 0.91) * (0.95 + 0.07 * tooth);
  vec2 shake = (vec2(noise(p * 0.05), noise(p * 0.05 + 44.0)) - 0.5) * u_size * 1.6;
  vec3 c = area(p + shake, u_size * 1.8);
  float light = lum(c), colorful = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  float press = clamp((1.0 - light) * 0.75 + colorful * 0.75, 0.0, 1.0) * (0.55 + 0.9 * u_press);
  vec2 region = floor((p + shake * 6.0) / (u_size * 26.0));
  float angle = 0.7 + (hash(region) - 0.5) * 0.9;
  // Wax stays on the tips of the paper, and fills it only when pressed hard.
  float first = strokes(p, angle, 1.0) * 0.6 + tooth * 0.4;
  float cover = smoothstep(0.78 - press * 0.72, 0.9 - press * 0.72, first);
  vec3 ink = wax(c);
  vec3 out_ = mix(paper, ink * mix(vec3(1.0), paper, 0.4) , cover * 0.94);
  float second = strokes(p, angle + 0.9, 5.0) * 0.55 + tooth * 0.45;
  float deep = smoothstep(0.55, 0.05, light) * (0.4 + 0.8 * u_press);
  out_ = mix(out_, out_ * ink * 0.55, smoothstep(0.8 - deep * 0.6, 0.92 - deep * 0.6, second) * 0.8);
  vec2 q = p + shake * 0.6;
  float e = u_size * 0.55;
  float dx = lum(area(q + vec2(e, 0.0), e)) - lum(area(q - vec2(e, 0.0), e));
  float dy = lum(area(q + vec2(0.0, e), e)) - lum(area(q - vec2(0.0, e), e));
  float line = smoothstep(0.06, 0.24, length(vec2(dx, dy))) * smoothstep(0.25, 0.55, tooth + 0.25);
  return mix(out_, ink * 0.22, line * u_outline);
}`,optionTypes:{size:{type:P,range:[1,10],step:.5,default:3,label:`Crayon width`,desc:`Width of a stroke in pixels`},press:{type:P,range:[0,1],step:.05,default:.5,label:`Pressure`,desc:`How hard the crayon is pressed`},outline:{type:P,range:[0,1],step:.05,default:.6,desc:`Dark lines around the shapes`}}}),{optionTypes:fL,defaults:pL}=dL,mL=U(dL),hL=`${_e}
float web(vec2 p) {
  vec2 q = p + (vec2(fbm(p * 1.7), fbm(p * 1.7 + 20.0)) - 0.5) * 0.7, id = floor(q);
  float a = 9.0, b = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 i = id + vec2(x, y);
    float d = length(q - i - hash2(i + 3.0));
    if (d < a) { b = a; a = d; } else b = min(b, d);
  }
  return b - a;
}
float lost(vec2 p) {
  float w = fbm(p / (90.0 * u_size)) * 0.72 + fbm(p / (26.0 * u_size) + 8.0) * 0.28;
  return w - (0.78 - 0.36 * u_flaking);
}
vec3 shade(vec2 p) {
  float s = u_size;
  float rough = 0.5 * noise(p * 0.35) + 0.3 * noise(p * 0.8 + 4.0) + 0.2 * fbm(p * 0.02);
  vec3 plaster = mix(vec3(0.82, 0.76, 0.65), vec3(0.93, 0.89, 0.8), fbm(p * 0.012 + 3.0)) * (0.9 + 0.17 * rough);
  vec3 c = calm(p, 5.0);
  float l = lum(c);
  // Lime takes the strength out of every pigment.
  c = mix(vec3(l), c, 1.0 - 0.45 * u_fading);
  c = mix(c, vec3(0.86, 0.8, 0.69) * (0.42 + 0.68 * l) * vec3(1.03, 0.98, 0.9), 0.5 * u_fading);
  c = c * (1.0 - 0.12 * u_fading) + 0.1 * u_fading;
  float worn = smoothstep(0.42, 0.75, fbm(p * vec2(0.02, 0.03) + 14.0) * 0.6 + rough * 0.45);
  c = mix(c, plaster, worn * 0.5 * u_fading);
  c *= 0.9 + 0.18 * rough;
  float fine = web(p / (34.0 * s)), wide = web(p / (150.0 * s) + 7.0);
  float some = smoothstep(0.35, 0.6, fbm(p / (120.0 * s) + 30.0));
  float crack = max(smoothstep(0.045, 0.01, fine) * 0.55 * some, smoothstep(0.02, 0.004, wide)) * u_cracks;
  float gone = lost(p), e = 2.0;
  vec2 slope = vec2(lost(p + vec2(e, 0.0)) - lost(p - vec2(e, 0.0)), lost(p + vec2(0.0, e)) - lost(p - vec2(0.0, e)));
  float hole = u_flaking > 0.0 ? smoothstep(-0.002, 0.004, gone) : 0.0;
  // The coat has a thickness: its upper left edge casts a shadow into the hole.
  float edge = exp(-abs(gone) * 60.0) * (u_flaking > 0.0 ? 1.0 : 0.0);
  float slant = dot(normalize(slope + 1e-6), vec2(0.6, 0.8));
  vec3 bare = plaster * vec3(0.86, 0.82, 0.76) * (0.86 + 0.24 * noise(p * 0.9 + 2.0));
  c = mix(c, bare, hole);
  c *= 1.0 - edge * hole * 0.55 * max(slant, 0.0);
  c += edge * (0.1 * hole * max(-slant, 0.0) + 0.05 * (1.0 - hole));
  return c * (1.0 - 0.62 * crack);
}`,gL=yt({name:`Fresco`,description:`An old wall painting: faded earth colors on cracked plaster that flakes off in places`,shader:hL,optionTypes:{fading:{type:P,range:[0,1],step:.05,default:.6,desc:`How pale the colors have become`},cracks:{type:P,range:[0,1],step:.05,default:.6,desc:`How dark the cracks in the plaster are`},flaking:{type:P,range:[0,1],step:.05,default:.35,desc:`How much of the painting has come off`},size:{type:P,range:[.4,3],step:.1,default:1,desc:`Size of the cracks and the bare places`}}}),{optionTypes:_L,defaults:vL}=gL,yL=U(gL),bL=yt({name:`Cubist`,description:`Break the picture into tilted planes, each seen from its own side and shaded on its own`,shader:`
vec3 shade(vec2 p) {
  float least = min(u_res.x, u_res.y);
  vec2 q = (p - 0.5 * u_res) / least, wide = u_res / least;
  float near = 9.0, dark = 0.0, light = 0.0;
  vec2 id = vec2(0.31, 0.77);
  float sides[24];
  int count = int(u_planes);
  for (int i = 0; i < 24; i++) {
    if (i >= count) break;
    float n = float(i);
    vec2 h = hash2(vec2(n * 7.1, u_seed * 3.3 + 1.0));
    float kind = hash(vec2(n * 3.7, u_seed + 4.0));
    // Gris built on a few directions: one slant above all, its opposite, level and upright.
    float a = (kind < 0.45 ? 0.72 : kind < 0.65 ? -0.62 : kind < 0.85 ? 1.5708 : 0.0) + (h.x - 0.5) * 0.22;
    vec2 across = vec2(cos(a), sin(a));
    float d = dot(q - (h - 0.5) * wide, across);
    sides[i] = d;
    // A cut ends where it meets an older one.
    if (i > 1) {
      int older = int(floor(hash(vec2(n, 31.0 + u_seed)) * n * 0.999));
      if (sides[older] * (h.y - 0.5) < 0.0) continue;
    }
    id = fract(id * 1.37 + (d > 0.0 ? vec2(0.173, 0.619) : vec2(0.711, 0.287)) * (n + 1.0));
    near = min(near, abs(d));
    // One side of a cut is dark and clears up away from it, the other catches light.
    float to = d * (h.x < 0.5 ? 1.0 : -1.0);
    if (to > 0.0) dark = max(dark, exp(-to * 11.0)); else light = max(light, exp(to * 9.0));
  }
  vec2 own = hash2(floor(id * 997.0));
  float own3 = hash(floor(id * 991.0) + 5.0);
  vec2 at = turn((own3 - 0.5) * 0.5 * u_shift) * q * (1.0 + (own.x - 0.5) * 0.5 * u_shift) + (own - 0.5) * 0.17 * u_shift;
  vec2 from = abs(fract((at / wide + 0.5) * 0.5) * 2.0 - 1.0);
  vec2 there = (1.0 - from) * u_res;
  seen = raw(there).a;
  vec3 c = pow(area(there, 4.0), vec3(0.85));
  float l = lum(c);
  // Cool blue, brown and gray, which shine beside each other.
  vec3 cool = mix(vec3(0.09, 0.12, 0.2), vec3(0.36, 0.49, 0.66), smoothstep(0.0, 0.5, l));
  vec3 warm = mix(vec3(0.15, 0.11, 0.09), vec3(0.56, 0.47, 0.38), smoothstep(0.0, 0.5, l));
  vec3 few = mix(own3 < 0.45 ? cool : warm, vec3(0.88, 0.86, 0.81), smoothstep(0.35, 0.95, l));
  c = mix(c, few, u_earth);
  c *= 1.0 - 0.66 * u_shading * dark;
  c += (vec3(0.95, 0.93, 0.88) - c) * 0.55 * u_shading * light * (1.0 - dark);
  // Short level dabs of a small brush.
  float dabs = noise(vec2(p.x * 0.11 + 9.0 * floor(p.y * 0.25), p.y * 0.25)) * 0.65 + noise(p * vec2(0.3, 0.9)) * 0.35;
  c *= 0.87 + 0.26 * dabs;
  c += (dabs - 0.5) * vec3(-0.03, 0.0, 0.05);
  float line = near * least - u_line * 0.5;
  return mix(c, vec3(0.09, 0.08, 0.09), inside(line) * 0.85 * step(0.01, u_line));
}`,optionTypes:{planes:{type:P,range:[3,24],step:1,default:15,label:`Cuts`,desc:`Number of cuts`},shift:{type:P,range:[0,1],step:.05,default:.45,desc:`How far each plane is moved and tilted`},shading:{type:P,range:[0,1],step:.05,default:.75,desc:`How strongly the planes run from dark to light at their edges`},earth:{type:P,range:[0,1],step:.05,default:.65,label:`Muted colors`,desc:`How far the colors turn to cool blue, brown and gray`},line:{type:P,range:[0,8],step:.5,default:0,label:`Outlines`,desc:`Width of dark lines along the cuts in pixels`},seed:{type:P,range:[0,50],step:1,default:7,label:`Arrangement`,desc:`Another arrangement of the cuts`}}}),{optionTypes:xL,defaults:SL}=bL,CL=U(bL),wL=`${Ct}
vec3 shade(vec2 p) {
  float s = u_size;
  vec4 c = vec4(dab(p, s) * 0.8 + vec3(0.1, 0.07, 0.04), 0.1);
  float loose = 1.0 - u_detail;
  c = strokesOver(p, c, Brush(s * 1.5, 3.0, 1.0, 7.0, 0.5, 0.9, u_vary * 0.5, 0.0));
  c = strokesOver(p, c, Brush(s * 0.8, 3.4, 2.0, 5.0, 0.55, 0.5, u_vary * 0.45, 0.03 + loose * 0.14));
  if (u_detail > 0.0) c = strokesOver(p, c, Brush(max(s * 0.4, 1.5), 3.4, 3.0, 4.0, 0.5, 0.3, u_vary * 0.3, 0.035 + loose * 0.2));
  high = c.a;
  return c.rgb;
}`,TL=`${ge}
vec3 finish(vec2 p) { return litPaint(p, u_relief, u_relief * 0.5); }`,EL=yt({name:`Brush Strokes`,description:`Paint the picture over, from broad strokes to fine ones that follow the shapes`,shader:wL,finish:TL,flow:!0,optionTypes:{size:{type:P,range:[4,48],step:1,default:14,label:`Brush size`,desc:`Width of the middle strokes in pixels`},detail:{type:P,range:[0,1],step:.05,default:.65,desc:`How much is gone over with finer brushes`},vary:{type:P,range:[0,1],step:.05,default:.4,label:`Color variety`,desc:`How much the color differs from stroke to stroke`},relief:{type:P,range:[0,1],step:.05,default:.25,desc:`How much the light picks out the paint`}}}),{optionTypes:eR,defaults:tR}=EL,nR=U(EL),rR=yt({name:`Bubble Wrap`,description:`Put the picture under a sheet of bubble wrap`,shader:`
vec3 shade(vec2 p) {
  vec2 grid = vec2(u_size, u_size * 0.866);
  vec2 base = floor(p / grid), center = vec2(0.0), id = vec2(0.0);
  float best = 1e5;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 cell = base + vec2(x, y);
    vec2 m = (cell + vec2(0.5 + mod(cell.y, 2.0) * 0.5, 0.5)) * grid;
    float d = length(p - m);
    if (d < best) { best = d; center = m; id = cell; }
  }
  vec2 q = (p - center) / (u_size * 0.45);
  float r = length(q);
  vec3 flat_ = src(p) * 0.93 + 0.04;
  flat_ += 0.05 * (noise(p * 0.06) - 0.3);
  if (r > 1.0) return flat_ * (0.86 + 0.14 * smoothstep(1.0, 1.12, r));
  float up = sqrt(max(1.0 - r * r, 0.0));
  if (hash(id + 6.0) < u_popped) {
    float crease = fbm(p / u_size * 5.0 + id * 9.0);
    float fold = pow(1.0 - abs(crease * 2.0 - 1.0), 7.0);
    vec3 c = src(p + (crease - 0.5) * u_size * 0.12);
    return c * (0.88 + 0.12 * up) + fold * 0.3 * u_shine;
  }
  vec3 c = src(center + (p - center) * (1.0 - u_bend * up * 0.75));
  float edge = pow(r, 5.0);
  c *= 1.0 - 0.45 * edge * (0.55 + 0.45 * dot(q, vec2(0.6, 0.8)));
  float window_ = 1.0 - smoothstep(0.2, 0.34, length((q - vec2(-0.38, -0.42)) * vec2(1.0, 1.5)));
  float bounce = (1.0 - smoothstep(0.0, 0.12, abs(r - 0.8))) * smoothstep(0.5, 1.0, dot(q / max(r, 0.01), vec2(0.6, 0.8)));
  return c + u_shine * (window_ * 0.75 + bounce * 0.4) + 0.04 * up;
}`,optionTypes:{size:{type:P,range:[10,80],step:1,default:28,desc:`Width of a bubble in pixels`},bend:{type:P,range:[0,1.5],step:.05,default:.7,desc:`How strongly the bubbles bend the picture`},shine:{type:P,range:[0,1],step:.05,default:.6,desc:`Strength of the reflections`},popped:{type:P,range:[0,1],step:.05,default:.12,desc:`Share of the bubbles that are popped`}}}),{optionTypes:iR,defaults:aR}=rR,oR=U(rR),sR=yt({name:`Chalkboard`,description:`Sketch the picture in chalk on a school blackboard`,shader:`
vec3 shade(vec2 p) {
  vec2 q = turn(-radians(u_angle)) * p;
  q.y += (noise(q * vec2(0.02, 0.05)) - 0.5) * u_stroke * 2.0;
  vec3 seen = area(p, u_stroke * 0.6);
  float light = lum(seen);
  float s = 1.5;
  vec2 edge = vec2(lum(area(p + vec2(s, 0), 3.0)) - lum(area(p - vec2(s, 0), 3.0)),
                   lum(area(p + vec2(0, s), 3.0)) - lum(area(p - vec2(0, s), 3.0)));
  float outline = smoothstep(0.05, 0.28, length(edge) * u_lines);
  float lane = abs(fract(q.y / u_stroke) - 0.5) * 2.0;
  float hatch = (1.0 - smoothstep(light * 1.35 - 0.35, light * 1.35, lane)) * smoothstep(0.12, 0.4, light);
  float broad = smoothstep(0.62, 0.95, light);
  // Chalk only takes on the high spots of the board.
  float tooth = 0.6 * noise(p * 0.85) + 0.4 * noise(q * vec2(0.12, 1.3));
  float cover = max(max(hatch * 0.75, broad * 0.9), outline);
  cover *= smoothstep(0.62 - cover * 0.55, 0.78 - cover * 0.35, tooth + 0.18);
  float smear = fbm(p * vec2(0.006, 0.012) + 5.0) * fbm(turn(0.5) * p * vec2(0.01, 0.12));
  vec3 board = u_board * (0.85 + 0.2 * noise(p * 0.4)) + u_dust * (smear * 0.3 + light * 0.05);
  vec3 stick = mix(u_chalk, mix(vec3(lum(seen)), seen, 1.8) * 0.6 + 0.45, u_color);
  return mix(board, clamp(stick, 0.0, 1.0), clamp(cover, 0.0, 1.0));
}`,optionTypes:{stroke:{type:P,range:[2,20],step:1,default:6,desc:`Width of the shading strokes in pixels`},angle:{type:P,range:[0,180],step:1,default:52,desc:`Direction of the shading strokes`},lines:{type:P,range:[0,3],step:.05,default:1.3,label:`Outlines`,desc:`Strength of the outlines`},color:{type:P,range:[0,1],step:.05,default:.25,desc:`How much colored chalk is used`},dust:{type:P,range:[0,1],step:.05,default:.5,desc:`Smudges left by the eraser`},board:{type:B,default:[34,58,48],desc:`Color of the board`},chalk:{type:B,default:[244,242,232],desc:`Color of the chalk`}}}),{optionTypes:cR,defaults:lR}=sR,uR=U(sR);export{aE as $,lu as $n,o2 as $t,oN as A,Ep as An,bi as Ar,s8 as At,sA as B,sp as Bn,x6 as Bt,TP as C,ah as Cn,wi as Cr,yx as Ct,CN as D,um as Dn,Si as Dr,C8 as Dt,nP as E,sm as En,Ti as Er,nx as Et,Tj as F,Tp as Fn,lt as Fr,ob as Ft,uO as G,ap as Gn,f3 as Gt,fk as H,lp as Hn,o6 as Ht,yj as I,nm as In,fn as Ir,C6 as It,_D as J,of as Jn,y4 as Jt,iO as K,Ef as Kn,o3 as Kt,fj as L,Sp as Ln,ve as Lr,eb as Lt,CM as M,wp as Mn,Ei as Mr,xb as Mt,fM as N,tm as Nn,er as Nr,gb as Nt,gN as O,lm as On,vi as Or,v8 as Ot,iM as P,rm as Pn,sr as Pr,db as Pt,fE as Q,rd as Qn,u2 as Qt,EA as R,bp as Rn,rn as Rr,T6 as Rt,rF as S,mh as Sn,xi as Sr,Tx as St,fP as T,im as Tn,gi as Tr,sx as Tt,nk as U,hp as Un,T3 as Ut,xk as V,dp as Vn,p6 as Vt,yO as W,op as Wn,v3 as Wt,nD as X,hd as Xn,t4 as Xt,uD as Y,xd as Yn,l4 as Yt,_E as Z,md as Zn,b2 as Zt,wF as _,xg as _n,To as _r,h7 as _t,yL as a,cv as an,vl as ar,_w as at,fF as b,Th as bn,gs as br,l5 as bt,oL as c,_0 as cn,wc as cr,gC as ct,xI as d,f1 as dn,Tc as dr,gS as dt,d2 as en,fu as er,wT as et,_I as f,i1 as fn,sc as fr,cS as ft,tI as g,bg as gn,fo as gr,w7 as gt,aI as h,Q as hn,uo as hr,i9 as ht,CL as i,vv as in,wl as ir,ww as it,tN as j,em as jn,Ci as jr,n8 as jt,dN as k,cm as kn,yi as kr,p8 as kt,nL as l,u0 as ln,Ec as lr,dC as lt,lI as m,g_ as mn,ec as mr,u9 as mt,oR as n,wy as nn,xu as nr,dT as nt,mL as o,tv as on,sl as or,uw as ot,pI as p,C_ as pn,tc as pr,tS as pt,CD as q,_f as qn,e3 as qt,nR as r,fy as rn,nu as rr,rT as rt,uL as s,w0 as sn,el as sr,CC as st,uR as t,i2 as tn,Su as tr,yT as tt,TI as u,a0 as un,Sc as ur,ES as ut,bF as v,vg as vn,bo as vr,c7 as vt,yP as w,Tm as wn,_i as wr,mx as wt,sF as x,yh as xn,wa as xr,r5 as xt,gF as y,ig as yn,fs as yr,p5 as yt,pA as z,_p as zn,w6 as zt};