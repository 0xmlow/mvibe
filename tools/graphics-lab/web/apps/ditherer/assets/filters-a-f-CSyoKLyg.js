import{$ as e,$n as s,$t as t,A as c,An as i,B as a,Bn as o,Bt as n,C as r,Cn as l,Cr as u,Ct as d,Dn as f,Dt as p,E as m,En as h,Et as g,Fn as _,Ft as v,G as y,Gn as b,Gt as x,H as S,Ht as C,In as w,It as T,Jn as E,Jt as D,M as O,Mt as k,N as ee,On as A,P as te,Pn as ne,Pt as j,Qt as M,R as re,Rn as N,Sn as P,St as ie,T as ae,Tn,U as se,Un as ce,V as le,Vn as ue,Vt as de,W as fe,Wn as pe,Wt as me,Xn as he,Xt as F,Yn as ge,Yt as _e,Zn as ve,Zt as I,_n as ye,an as be,ar,at,cn as L,ct,dt,en as R,er,et,fn as z,ft,gn as B,gr,gt as V,hn as H,ht as U,in as ut,it,j as ht,jn as W,k as Se,lt,mn,mt,nn as G,nr,nt,on as K,ot,pn as q,pt,qt as Ee,rn,rt,sn,st,tn as J,tr,tt,un as Y,vt,w as Tt,wn,wt,x as Ct,xt,yn as X,yt,z as en,zt as Z}from"./filter-core-DVer08dc.js";const tn=(e,t,n,r,i=1)=>({type:G,range:[e,t],default:n,step:i,desc:r});function nn(e,t,n){let r=`return mix(mix(c,past(p,1),u_retention*0.01),c,motion*0.48);`,i=vt({name:e,description:t,optionTypes:{...n?{mode:{type:R,default:`flow`,options:[{name:`Optical flow`,value:`flow`},{name:`Motion Brush`,value:`brush`}],desc:`Carry trails with motion or paint moving edges in place`}}:{},retention:tn(0,100,n?88:98,`How much paint survives each frame`),sensitivity:tn(1,100,55,`Higher values pick up smaller changes`),...n?{travel:{...tn(0,4,1.4,`Carry trails along the estimated motion`,.1),visibleWhen:e=>e.mode!==`brush`}}:{}},table(e,t){let{width:n,height:r}=e,i=t._prevInput,a=t._prevOutput,o=n*r*4;if(i?.length!==o||a?.length!==o)return{width:1,height:1,data:/* @__PURE__ */ new Uint8Array(4)};let s=new Uint8Array(o*2);return s.set(i),s.set(a,o),{width:n,height:r*2,data:s}},shader:`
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
}`});return V({...i,history:{prevInput:!0,prevOutput:!0},temporal:!0})}const Ce=nn(`Optical Flow Trails`,`Carry fading color along the motion between frames`,!0),an=nn(`Motion Brush`,`Paint moving subjects over the last frame`,!1),on={threshold:tn(0,255,90,`Pixels darker than this become empty space`),steps:tn(1,12,3,`Gravity steps per frame`),direction:{type:R,options:[{name:`Down`,value:`down`},{name:`Up`,value:`up`}],default:`down`,desc:`Direction of gravity`}},gt={threshold:90,steps:3,direction:`down`},cn=V({name:`Falling Sand`,temporal:!0,autoAnimate:!0,autoAnimateFps:24,history:{prevOutput:!0},noGL:`Moving grains reserve empty neighbors in scan order`,optionTypes:on,defaults:gt,options:gt,func(e,t=gt){let n=e.getContext(`2d`);if(!n)return e;let r=f(e,!1),i=r.getContext(`2d`),{width:a,height:o}=r,s=n.getImageData(0,0,a,o),c=s.data,l=t._prevOutput;l?.length===c.length&&c.set(l);let u=new Uint32Array(c.buffer,c.byteOffset,c.length/4),d=new Uint8Array(u.length);for(let e=0;e<d.length;e++)d[e]=Number(c[e*4+3]>0&&c[e*4]+2*c[e*4+1]+c[e*4+2]>=4*Number(t.threshold??90));let p=t.direction!==`up`,m=p?a:-a;for(let e=0;e<Math.min(12,Number(t.steps??3));e++){let n=(Number(t._frameIndex??0)+e)%2?1:-1;for(let t=p?o-2:1;t>=0&&t<o;t+=p?-1:1)for(let r=n===1?0:a-1;r>=0&&r<a;r+=n){let i=t*a+r;if(!d[i])continue;let o=i+m;if(d[o]){let t=(Math.imul(i+31*e,0x9e3779b1)<0?1:-1)*n;if(r+t>=0&&r+t<a&&!d[o+t])o+=t;else if(r-t>=0&&r-t<a&&!d[o-t])o-=t;else continue}let s=u[i];u[i]=u[o],u[o]=s,d[i]=0,d[o]=1}}return i.putImageData(s,0,0),r}}),ln=wt(()=>({frame:-1,previous:[],beat:-1,size:``,frames:[],last:-1})),un={bpm:{...tn(30,240,120,`Fallback tempo when no show clock is running`),rate:!0},divisions:tn(1,8,2,`Slices per beat`),pattern:{type:R,options:[{name:`Repeat`,value:`repeat`},{name:`Reverse`,value:`reverse`},{name:`Shuffle`,value:`shuffle`}],default:`repeat`,desc:`Replay pieces of the previous beat`}},dn={bpm:120,divisions:2,pattern:`repeat`},fn=V({name:`Beat Slicer`,temporal:!0,noGL:`Chronological sample buffer and frame selection`,history:{prevInput:!0},optionTypes:un,defaults:dn,options:dn,func(e,t=dn){let n=e.getContext(`2d`);if(!n)return e;let r=ln(t),i=Number(t._frameIndex??0),{width:a,height:o}=e,c=a+`x`+o,l=Number(t._beats??Number(t._playbackTime??t._mediaTime??i/30)*Number(t.bpm??120)/60),u=Math.floor(l),d=l-u,p=Math.min(1,Math.sqrt(6291456/(8*a*o))),m=Math.max(1,Math.floor(a*p)),h=Math.max(1,Math.floor(o*p)),g=Math.min(48,Math.floor(6291456/(m*h)));!t._prevInput||i<=r.frame||c!==r.size||l<r.last||u>r.beat+1?(r.frames=[],r.previous=[]):u!==r.beat&&(r.previous=r.frames,r.frames=[]),r.size=c,r.frame=i,r.beat=u,r.last=l;let _=Math.max(1,Math.min(8,Number(t.divisions??2))),v=Math.min(g-1,Math.floor(d*g)),y=Math.floor(d*_),b=t.pattern===`reverse`?1-d:t.pattern===`shuffle`?((_-1-y+u)%_+d*_-y)/_:(d*_-y)/_,x=t.pattern===`reverse`,S=Math.min(g-1,x?Math.ceil(b*g)-1:Math.floor(b*g));for(;S>=0&&!r.previous[S];)S--;let C=r.previous[S]??r.previous.find(Boolean),w=C?f(e,!1):e,T=w.getContext(`2d`);if(p===1)r.frames[v]??=n.getImageData(0,0,a,o),C&&T.putImageData(C,0,0);else{let t=s(m,h);try{let n=t.getContext(`2d`);r.frames[v]||(n.drawImage(e,0,0,m,h),r.frames[v]=n.getImageData(0,0,m,h)),C&&(n.putImageData(C,0,0),T.drawImage(t,0,0,a,o))}finally{ce(t)}}return w}}),pn=(e,t,n,r)=>({type:G,range:[e,t],default:n,step:1,desc:r}),_t=([e,t,n])=>e<<16|t<<8|n,hn=(e,t)=>2*((e>>16)-(t>>16))**2+4*((e>>8&255)-(t>>8&255))**2+((e&255)-(t&255))**2;function gn(e,t,n){let r=Object.fromEntries(Object.entries(t).map(([e,t])=>[e,t.default]));return V({name:e,optionTypes:t,defaults:r,options:r,...n===ir?{history:{prevOutput:!0},usesHistory:e=>e.mode===`image`&&Number(e.stability)>0}:{},noGL:`Sequential region and palette decisions`,func(e,i={}){let a=e.getContext(`2d`);if(!a)return e;let o=f(e,!1),s=o.getContext(`2d`),{width:c,height:l}=o,u=a.getImageData(0,0,c,l),d=u.data,p=new Int32Array(c*l);for(let e=0,t=0;e<p.length;e++,t+=4)p[e]=d[t+3]?d[t]<<16|d[t+1]<<8|d[t+2]:-1;let m={...r,...i};for(let[e,n]of Object.entries(t))if(`range`in n){let t=Number(m[e]);m[e]=Number.isFinite(t)?Math.max(n.range[0],Math.min(n.range[1],Math.round(t))):n.default}n(p,c,m);for(let e=0,t=0;e<p.length;e++,t+=4)p[e]>=0&&(d[t]=p[e]>>16,d[t+1]=p[e]>>8&255,d[t+2]=p[e]&255);return s.putImageData(u,0,0),o}})}function _n(e,t,n,r=/* @__PURE__ */ new Set,i=255){if(n<=1)return;let a=new Uint8Array(e.length),o=new Int32Array(e.length),s=/* @__PURE__ */ new Map,c=e.slice();for(let l=0;l<e.length;l++){let u=c[l];if(a[l]||u<0||r.has(u))continue;let d=1;o[0]=l,a[l]=1,s.clear();for(let r=0;r<d;r++){let i=o[r];for(let r=0;r<4;r++){if(r===0&&i%t===0||r===1&&i%t===t-1)continue;let l=i+(r===0?-1:r===1?1:r===2?-t:t);if(l<0||l>=e.length||c[l]<0)continue;let f=c[l];f===u?a[l]||(a[l]=1,o[d++]=l):d<n&&s.set(f,(s.get(f)??0)+1)}}if(d>=n)continue;let f=u,p=0;for(let[e,t]of s)t>p&&hn(u,e)<=7*i*i&&(f=e,p=t);for(let t=0;t<d;t++)e[o[t]]=f}}const vn={type:I,default:!1,desc:`Match palette colors by OKLab distance instead of weighted RGB.`};function yn(e){if(!e)return hn;let t=/* @__PURE__ */ new Map,n=e=>{let n=t.get(e);if(n)return n;let r=E([e>>16,e>>8&255,e&255,255]);return t.size<65536&&t.set(e,r),r};return(e,t)=>{let r=n(e),i=n(t);return 7*255**2*((r[0]-i[0])**2+(r[1]-i[1])**2+(r[2]-i[2])**2)}}function bn(e,t,n,r=0,i=hn){let a=1/0,o=e;for(let s of t){let t=i(e,s)+(n?.get(s)??1)*r;t<a&&(a=t,o=s)}return o}function xn(e,t,n=[]){let r=n.slice(),i=/* @__PURE__ */ new Map;if(!r.length){let t=0,n=0;for(let[r,i]of e)i>t&&(t=i,n=r);t&&r.push(n)}for(;r.length<t&&r.length;){let t=0,a=0;for(let[o,s]of e){let e=Math.min(i.get(o)??(n.length?hn(o,bn(o,n)):1/0),hn(o,r[r.length-1]));i.set(o,e);let c=e*Math.sqrt(s);c>t&&(t=c,a=o)}if(!t)break;r.push(a)}return r}function Sn(e,t){t<0||(e.size>4096&&!e.has(t)&&(t&=0xf8f8f8),e.set(t,(e.get(t)??0)+1))}function Cn(e,t,n,r,i,a=!1){let o=yn(a),s=e.length/t,c=/* @__PURE__ */ new Map,l=/* @__PURE__ */ new Map;for(let a=0;a<s;a+=n)for(let u=0;u<t;u+=n){let d=Math.min(t,u+n),f=Math.min(s,a+n);c.clear(),l.clear();for(let n=a;n<f;n++)for(let r=n*t+u;r<n*t+d;r++)Sn(c,e[r]);if(c.size<=r&&!i)continue;let p=xn(c,r);for(let n=a;n<f;n++)for(let r=n*t+u;r<n*t+d;r++){let s=e[r];if(s<0)continue;let c=l.get(s);if(c===void 0&&(c=bn(s,p,void 0,0,o),l.size<65536&&l.set(s,c)),i){let l=r%t>u?e[r-1]:-1,d=n>a?e[r-t]:-1,f=i*i*2,p=e=>o(s,e)-f*(Number(e===l)+Number(e===d));l>=0&&p(l)<p(c)&&(c=l),d>=0&&p(d)<p(c)&&(c=d)}e[r]=c}}}const St=pn(1,32,1,`Replace islands smaller than this many connected pixels. One leaves dithering intact.`),oe=gn(`Orphan Pixel Cleanup`,{minimum:{...St,default:2},tolerance:pn(0,255,255,`Lower to protect contrasting details`)},(e,t,n)=>_n(e,t,Number(n.minimum),void 0,Number(n.tolerance))),En=gn(`Tile Palette Restriction`,{tile:pn(2,64,8,`Width and height of each tile`),colors:pn(1,16,4,`Maximum colors per tile`)},(e,t,n)=>Cn(e,t,Number(n.tile),Number(n.colors),0)),Te=gn(`Cluster Quantize`,{scope:{type:R,default:`image`,options:[{name:`Whole image`,value:`image`},{name:`Tiles`,value:`tiles`}],desc:`Choose one palette for the picture or a separate palette per tile`},tile:{...pn(2,64,8,`Width and height of each tile`),visibleWhen:e=>e.scope===`tiles`},tileColors:{...pn(1,16,4,`Maximum colors per tile`),visibleWhen:e=>e.scope===`tiles`},colors:{...pn(2,64,12,`Number of representative colors`),visibleWhen:e=>e.scope!==`tiles`},perceptual:vn,cohesion:pn(0,100,48,`Favor colors of adjacent pixels`)},(e,t,n)=>{let r=n.scope===`tiles`;Cn(e,t,r?Number(n.tile):Math.max(t,e.length/t),Number(r?n.tileColors:n.colors),Number(n.cohesion),!!n.perceptual)}),bt=xt.WPLACE_SIMPLE.map(_t),we=xt.WPLACE_COMPLETE.map(_t),rr=e=>String(e??``).match(/[0-9a-f]{6}/gi)?.slice(0,64).map(e=>parseInt(e,16))??[];function ir(e,t,n){let r=Array.isArray(n.background)?_t(n.background):0xffffff,i=yn(n.perceptual),a=new Set(rr(n.locked));if(n.mode===`cleanup`)return _n(e,t,Number(n.islandSize??2),a,Number(n.tolerance??255));let o=/* @__PURE__ */ new Map;if(n.mode===`economy`)for(let e of we)bt.includes(e)||o.set(e,3);for(let e of String(n.costs??``).matchAll(/([0-9a-f]{6})\s*=\s*(\d+(?:\.\d+)?)/gi))o.set(parseInt(e[1],16),Math.min(100,Number(e[2])));let s=n.mode===`free`?bt:n.mode===`economy`?we:n.mode===`custom`?rr(n.inks):[],c=/* @__PURE__ */ new Map,l=/* @__PURE__ */ new Map,u=Number(n.savings??20)**2*3,d=a.size?new Uint8Array(e.length):null,f=0;for(let t=0;t<e.length;t++){let n=e[t];n<0||(f++,d&&a.has(n)&&(d[t]=1),!a.has(n)&&n!==r&&s.length&&(!l.has(n)&&l.size<65536&&l.set(n,bn(n,s,o,u,i)),e[t]=l.get(n)??bn(n,s,o,u,i)),Sn(c,e[t]))}let p=/* @__PURE__ */ new Set([r,...a]),m=[...p].filter(e=>c.has(e)||e===r&&Number(n.budget)<100),h=xn(c,Number(n.colors??32),m),g=n._prevOutput,_=Number(n.stability);if(n.mode===`image`&&_>0&&g instanceof Uint8ClampedArray&&g.length===4*e.length){let e=/* @__PURE__ */ new Set;for(let t=0;t<g.length&&e.size<128;t+=4)g[t+3]===255&&e.add(g[t]<<16|g[t+1]<<8|g[t+2]);let t=[...e].filter(e=>!p.has(e)&&!h.includes(e));for(let e=m.length;e<h.length&&t.length;e++){let n=bn(h[e],t);hn(n,h[e])<=7*_*_&&(h[e]=n,t.splice(t.indexOf(n),1))}}l.clear();for(let t=0;t<e.length;t++){let n=e[t];if(n<0||p.has(n))continue;let r=l.get(n);r===void 0&&(r=bn(n,h,o,u,i),l.size<65536&&l.set(n,r)),e[t]=r}if(_n(e,t,Number(n.minimum??1),p),!(Number(n.budget)<100))return;let v=/* @__PURE__ */ new Uint32Array(65536),y=new Uint16Array(e.length),b=Math.floor(f*Number(n.budget)/100);for(let i=0;i<e.length;i++){let a=e[i];if(a<0||a===r)continue;if(d?.[i]){b--;continue}let s=(i%t&&e[i-1]>=0?hn(e[i-1],a):0)+(i>=t&&e[i-t]>=0?hn(e[i-t],a):0);y[i]=Math.min(65535,1+Math.sqrt(hn(a,r)+s*Number(n.detail??50)/50)*20/Math.max(.1,o.get(a)??1)),v[y[i]]++}let x=65535;for(;x>0&&b>v[x];)b-=v[x--];for(let t=0;t<e.length;t++)y[t]&&(y[t]<x||y[t]===x&&b--<=0)&&(e[t]=r)}const xe=e=>e.mode!==`cleanup`,or=gn(`Palette Optimizer`,{mode:{type:R,default:`image`,options:[{name:`Image colors`,value:`image`},{name:`Wplace Free`,value:`free`},{name:`Wplace Economy`,value:`economy`},{name:`Custom`,value:`custom`},{name:`Orphan Pixel Cleanup`,value:`cleanup`,desc:`Merge tiny islands without reducing the palette`}],desc:`Economy weights unlockable colors three times as much. These are relative weights.`},perceptual:{...vn,visibleWhen:e=>e.mode!==`cleanup`},stability:{...pn(0,40,0,`Reuse similar colors from the previous frame. Higher values reduce flicker but can hold small changes.`),visibleWhen:e=>e.mode===`image`},inks:{type:rn,default:`000000 ffffff`,visibleWhen:e=>e.mode===`custom`,desc:`Up to 64 hex colors separated by spaces`},islandSize:{...St,default:2,visibleWhen:e=>!xe(e)},tolerance:{...pn(0,255,255,`Lower to protect contrasting details`),visibleWhen:e=>!xe(e)},colors:{...pn(2,64,32,`Maximum colors including background. Locks take priority.`),visibleWhen:xe},background:{visibleWhen:xe,type:M,default:[255,255,255],desc:`Free canvas color, exempt from palette matching`},budget:{visibleWhen:xe,...pn(0,100,100,`Maximum percentage of visible pixels to fill. Locks take priority.`)},detail:{...pn(0,100,50,`Prioritize edges when reducing coverage`),visibleWhen:xe},minimum:{...St,visibleWhen:xe},savings:{...pn(0,100,20,`How much color accuracy to trade for cheaper inks`),visibleWhen:xe},costs:{visibleWhen:xe,type:rn,default:``,desc:`Relative costs, e.g. ff0000=3 0066ff=2. Unlisted colors cost one.`},locked:{type:rn,default:``,desc:`Keep these original colors unchanged. Enter hex codes separated by spaces.`}},ir),sr=V(vt({name:`Edge-aware Dither`,description:`Ordered color steps with quieter outlines`,optionTypes:{levels:pn(2,16,3,`Steps per channel`),protection:pn(0,100,80,`Suppress dots at high contrast edges`)},shader:`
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
 }`})),cr={HORIZONTAL:`HORIZONTAL`,VERTICAL:`VERTICAL`,HILBERT:`HILBERT`,SPIRAL:`SPIRAL`,DIAGONAL:`DIAGONAL`,RANDOM_PIXEL:`RANDOM_PIXEL`},lr={BOUSTROPHEDON:`BOUSTROPHEDON`,REVERSE:`REVERSE`,BLOCK2:`BLOCK2`,BLOCK3:`BLOCK3`,BLOCK4:`BLOCK4`,BLOCK8:`BLOCK8`,TRIANGULAR:`TRIANGULAR`,GRAYCODE:`GRAYCODE`,BITREVERSE:`BITREVERSE`,PRIME:`PRIME`,RANDOM:`RANDOM`},ur={RENORMALIZE:`RENORMALIZE`,CLAMPED:`CLAMPED`,DROP:`DROP`,ROTATE:`ROTATE`,SYMMETRIC:`SYMMETRIC`},dr={OFF:`OFF`,BLEED:`BLEED`,VOTE:`VOTE`,HOLD:`HOLD`},fr=/* @__PURE__ */ new Set([cr.HILBERT,cr.SPIRAL,cr.DIAGONAL,cr.RANDOM_PIXEL]),pr=[{dx:-1,dy:-1,weight:1/8},{dx:0,dy:-1,weight:1/8},{dx:1,dy:-1,weight:1/8},{dx:-1,dy:0,weight:1/8},{dx:1,dy:0,weight:1/8},{dx:-1,dy:1,weight:1/8},{dx:0,dy:1,weight:1/8},{dx:1,dy:1,weight:1/8}],mr=(e,t)=>e[t]??0,hr=(e,t)=>e[t]??0,Et=(e,t)=>e[t]??{dx:0,dy:0,weight:0},_r=Math.fround,vr=e=>!fr.has(e.scanOrder||cr.HORIZONTAL),yr=e=>fr.has(e.scanOrder||cr.HORIZONTAL),br=e=>(e.temporalMode||dr.BLEED)===dr.BLEED,xr={serpentine:{type:I,default:!0,visibleWhen:vr,desc:`Alternate scan direction per row to reduce directional artifacts (only affects Horizontal/Vertical scan orders)`},scanOrder:{type:R,options:[{name:`Horizontal`,value:cr.HORIZONTAL},{name:`Vertical`,value:cr.VERTICAL},{name:`Hilbert Curve`,value:cr.HILBERT,desc:`One winding path that stays local, so no direction stands out.`},{name:`Spiral`,value:cr.SPIRAL,desc:`One path that winds around the image.`},{name:`Diagonal`,value:cr.DIAGONAL,desc:`Walks corner to corner.`},{name:`Random Pixel`,value:cr.RANDOM_PIXEL,desc:`Visits pixels in a scattered order, for a grainy look.`}],default:cr.HORIZONTAL,desc:`How pixels are walked. Horizontal/Vertical sweep rows or columns; the rest follow space-filling or chaotic visit orders.`},rowAlternation:{type:R,options:[{name:`Boustrophedon`,value:lr.BOUSTROPHEDON,desc:`Every other row runs backwards. The usual choice.`},{name:`Reverse`,value:lr.REVERSE,desc:`The same, starting with a backwards row.`},{name:`2-Row Blocks`,value:lr.BLOCK2,desc:`Changes direction every 2 rows.`},{name:`3-Row Blocks`,value:lr.BLOCK3,desc:`Changes direction every 3 rows.`},{name:`4-Row Blocks`,value:lr.BLOCK4,desc:`Changes direction every 4 rows.`},{name:`8-Row Blocks`,value:lr.BLOCK8,desc:`Changes direction every 8 rows.`},{name:`Triangular`,value:lr.TRIANGULAR,desc:`Runs of rows in one direction get longer down the image.`},{name:`Gray Code`,value:lr.GRAYCODE,desc:`Changes direction every 2 rows, starting one row in.`},{name:`Thue-Morse`,value:lr.BITREVERSE,desc:`Balanced, but the pattern never repeats.`},{name:`Prime`,value:lr.PRIME,desc:`Only prime-numbered rows run backwards.`},{name:`Random`,value:lr.RANDOM,desc:`Picks a direction for each row by chance.`}],default:lr.BOUSTROPHEDON,visibleWhen:e=>vr(e)&&e.serpentine!==!1,desc:`Per-row direction pattern. Only applies to Horizontal/Vertical scan orders.`},errorStrategy:{type:R,options:[{name:`Renormalize`,value:ur.RENORMALIZE,desc:`Passes on all the error. Accurate, but can leave seams.`},{name:`Renormalize (Clamped)`,value:ur.CLAMPED,desc:`Passes on the error with a limit, which softens seams.`},{name:`Drop`,value:ur.DROP,desc:`Throws away error with nowhere to go. No seams, but darker.`},{name:`Rotate Kernel`,value:ur.ROTATE,desc:`Turns the pattern to follow the path.`},{name:`Symmetric`,value:ur.SYMMETRIC,desc:`Spreads error evenly to all 8 neighbors.`}],default:ur.CLAMPED,visibleWhen:yr,desc:`How error gets distributed to unvisited neighbors in custom-order scans (Hilbert/Spiral/Diagonal/Random Pixel). Renormalize is energy-preserving but creates visible seams at curve sub-quadrant boundaries; Clamped caps the spike; Drop loses energy (darker output) but has no seams; Rotate aligns the kernel with the local curve direction; Symmetric replaces the filter's kernel with a uniform 8-neighbor distribution.`},perceptual:{type:I,default:!1,label:`OKLab diffusion`,desc:`Match and spread error in perceptual color space. Uses a fixed palette or up to 8 levels per channel. Larger level grids use the normal color mode.`,visibleWhen:e=>!!e.palette?.options?.colors||Number(e.palette?.options?.levels??2)<=8},temporalMode:{type:R,options:[{name:`Bleed`,value:dr.BLEED,desc:`Carries leftover error into the next frame.`},{name:`Vote`,value:dr.VOTE,desc:`Each pixel takes its most common recent color, which cuts flicker.`},{name:`Hold still areas`,value:dr.HOLD,desc:`Reuse the previous ink where the input barely changes. Moving pixels update immediately.`},{name:`Off`,value:dr.OFF,desc:`Dithers every frame on its own.`}],default:dr.BLEED,desc:`Temporal carryover via residual bleed, temporal consensus via voting, or fully static diffusion`},temporalBleed:{type:G,range:[0,1],step:.05,default:0,visibleWhen:br,desc:`Carry quantization error across frames — higher = more temporal detail recovery`},voteWindow:{type:G,range:[3,9],step:2,default:5,visibleWhen:e=>e.temporalMode===dr.VOTE,desc:`How many recent quantized frames participate in the temporal vote consensus`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:15,visibleWhen:e=>br(e)&&Number(e.temporalBleed)>0,desc:`How often to redraw an animated still`},animate:{type:F,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},visibleWhen:e=>br(e)&&Number(e.temporalBleed)>0,desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},Sr={serpentine:xr.serpentine.default,scanOrder:xr.scanOrder.default,rowAlternation:xr.rowAlternation.default,errorStrategy:xr.errorStrategy.default,perceptual:!1,temporalMode:xr.temporalMode.default,temporalBleed:xr.temporalBleed.default,voteWindow:xr.voteWindow.default,animSpeed:xr.animSpeed.default,palette:xr.palette.default},Cr=e=>new Uint32Array(e.buffer,e.byteOffset,e.length>>2),wr=(e,t,n)=>{let r=new Uint8ClampedArray(e.length),i=Cr(e),a=Cr(r);for(let e=0;e<n;e+=16){let r=Math.min(n,e+16);for(let o=0;o<t;o+=16){let s=Math.min(t,o+16);for(let c=e;c<r;c+=1)for(let e=o;e<s;e+=1)a[e*n+c]=i[c*t+e]}}return r},Tr=e=>{if(e<2)return!1;if(e<4)return!0;if(!(e&1))return!1;for(let t=3;t*t<=e;t+=2)if(e%t===0)return!1;return!0},Er=e=>{let t=e;return t^=t>>>16,t^=t>>>8,t^=t>>>4,t^=t>>>2,((t^=t>>>1)&1)==1},ei=e=>{let t=Math.imul(e^0x9e3779b9,0x85ebca6b);return(t=Math.imul(t^t>>>13,0xc2b2ae35))>>>31==1},ti=e=>Math.floor((-1+Math.sqrt(1+8*e))/2),ni=(e,t)=>{let n=[],r=0;for(let i=0;i<e.length;i+=1){let a=e[i]??[];for(let e=0;e<a.length;e+=1){let o=a[e];if(o==null)continue;let s=e+(t[0]??0),c=i+(t[1]??0);(s!==0||c!==0)&&(n.push({dx:s,dy:c,weight:o}),r+=o)}}return{tuples:n,total:r}},ri=(e,t)=>e.map(({dx:e,dy:n,weight:r})=>{let i=e,a=n;for(let e=0;e<t;e+=1){let e=i;i=-a,a=e}return{dx:i,dy:a,weight:r}}),ii=(e,t)=>{let n=e<0?-e:e,r=t<0?-t:t;return n+r===0||n+r>2?0:n>=r?e>=0?0:2:t>=0?1:3},ai=(e,t)=>{let n=1;for(;n<e||n<t;)n*=2;let r=new Uint32Array(e*t),i=0;for(let a=0;a<n*n;a+=1){let o=0,s=0,c=a;for(let e=1;e<n;e*=2){let t=1&c>>1,n=1&(c^t);if(n===0){t===1&&(o=e-1-o,s=e-1-s);let n=o;o=s,s=n}o+=e*t,s+=e*n,c>>=2}o<e&&s<t&&(r[i++]=s*e+o)}return r},oi=(e,t)=>{let n=new Uint32Array(e*t),r=0,i=0,a=t-1,o=0,s=e-1;for(;i<=a&&o<=s;){for(let t=o;t<=s;t+=1)n[r++]=i*e+t;i+=1;for(let t=i;t<=a;t+=1)n[r++]=t*e+s;if(--s,i<=a){for(let t=s;t>=o;--t)n[r++]=a*e+t;--a}if(o<=s){for(let t=a;t>=i;--t)n[r++]=t*e+o;o+=1}}return n},si=(e,t)=>{let n=new Uint32Array(e*t),r=0;for(let i=0;i<e+t-1;i+=1){let a=Math.max(0,i-t+1),o=Math.min(e-1,i);if(i&1)for(let t=o;t>=a;--t)n[r++]=(i-t)*e+t;else for(let t=a;t<=o;t+=1)n[r++]=(i-t)*e+t}return n},ci=(e,t)=>{let n=new Uint32Array(e*t);for(let e=0;e<n.length;e+=1)n[e]=e;let r=(e*73856093^t*19349663)>>>0;for(let e=n.length-1;e>0;--e){r=r*0x41c64e6d+12345>>>0;let t=r%(e+1),i=n[e]??0;n[e]=n[t]??0,n[t]=i}return n};let li={key:``,order:/* @__PURE__ */ new Uint32Array};const ui=(e,t,n)=>{let r=`${e} ${t} ${n}`;return li.key!==r&&(li={key:r,order:e===cr.HILBERT?ai(t,n):e===cr.SPIRAL?oi(t,n):e===cr.DIAGONAL?si(t,n):ci(t,n)}),li.order},di=(e,t)=>{let n=0,r=-1,i=-1;for(let a=0;a<e.length;a+=1){let o=e[a][t],s=1,c=a;for(let n=a+1;n<e.length;n+=1)e[n][t]===o&&(s+=1,c=n);if((s>r||s===r&&c>i)&&(n=o,r=s,i=c),s*2>e.length)break}return n};function fi(e){if(Array.isArray(e?.colors)&&e.colors.length)return e.colors;let t=Math.round(Number(e?.levels??2));if(!Number.isFinite(t)||t<2||t>8)return[];let n=Array.from({length:t},(e,n)=>Math.round(255*n/(t-1)));return n.flatMap(e=>n.flatMap(t=>n.map(n=>[e,t,n,255])))}function pi(e){let t=new Float32Array(e.length),n=[0,0,0,255];for(let r=0;r<e.length;r+=4){n[0]=e[r],n[1]=e[r+1],n[2]=e[r+2];let i=E(n);t[r]=i[0],t[r+1]=i[1],t[r+2]=i[2],t[r+3]=e[r+3]/255}return t}const mi=(e,t,n)=>{let r=t.kernel.every(e=>e.every((e,n)=>!e||n+t.offset[0]===0)),a={visibleWhen:()=>!1},o=/* @__PURE__ */ new Map;return{history:{prevInput:!0,prevOutput:!0},name:e,func:(r,a=n)=>{let s=a.palette??n.palette,c=a.serpentine===void 0||a.serpentine,u=a.temporalMode||Sr.temporalMode,p=a.temporalBleed||0,m=Math.max(3,Math.round(a.voteWindow||Sr.voteWindow)),h=Number(a._frameIndex||0),g=a._prevInput??null,v=a._prevOutput??null,y=a.scanOrder||cr.HORIZONTAL,b=a.rowAlternation||lr.BOUSTROPHEDON,x=a.errorStrategy||ur.CLAMPED,S=r.width,C=r.height,w=a._inputPixels?.length===S*C*4?a._inputPixels:null,T=f(r,!w),D=T.getContext(`2d`);if(!D)return r;let O=w?new Uint8ClampedArray(w):D.getImageData(0,0,S,C).data;if(!O)return r;let k=fr.has(y),ee=y===cr.VERTICAL,te=g,j=v;ee&&(O=wr(O,S,C),g&&g.length===S*C*4&&(te=wr(g,S,C)),v&&v.length===S*C*4&&(j=wr(v,S,C)));let M=ee?C:S,re=ee?S:C,P=a.perceptual?fi(s.options):[],ie=P.length?function(e,t){let n=e.map(e=>E(e));return(r,i)=>{if(!t[i+3])return r;let a=1/0,o=0;for(let e=0;e<n.length;e++){let t=n[e],i=(r[0]-t[0])**2+(r[1]-t[1])**2+(r[2]-t[2])**2;i<a&&(a=i,o=e)}let s=e[o];return t[i]=s[0],t[i+1]=s[1],t[i+2]=s[2],n[o]}}(P,O):null,ae=ie?pi:he,se=!!ie||a._linearize,ce=u===dr.HOLD&&g?.length===O.length&&v?.length===O.length?w??(ee?wr(O,M,re):O.slice()):null,le=u===dr.BLEED&&p>0&&te!=null&&j!=null&&te.length===O.length&&j.length===O.length,ue={[lr.BOUSTROPHEDON]:Tn.BOUSTROPHEDON,[lr.REVERSE]:Tn.REVERSE,[lr.BLOCK2]:Tn.BLOCK2,[lr.BLOCK3]:Tn.BLOCK3,[lr.BLOCK4]:Tn.BLOCK4,[lr.BLOCK8]:Tn.BLOCK8,[lr.TRIANGULAR]:Tn.TRIANGULAR,[lr.GRAYCODE]:Tn.GRAYCODE,[lr.BITREVERSE]:Tn.BITREVERSE,[lr.PRIME]:Tn.PRIME,[lr.RANDOM]:Tn.RANDOM},de=!1,fe=``;if(ie?fe=`OKLab diffusion`:a._wasmAcceleration?nr()||(fe=`wasm not loaded yet`):fe=`_wasmAcceleration off`,!fe){let e=s?.options,n=null,r=null,i=0;if(e?.colors){let t=pe(s),i=t?A(t):null;i===null?fe=`palette algo=${t??`none`}`:(n=i,r=e.colors)}if(n===null&&typeof e?.levels==`number`&&(n=wn.LEVELS,i=e.levels),n===null&&!fe&&(fe=`palette ${s?.name??`unknown`} unsupported`),n!==null){let e=le?te:null,a=le?j:null;if(k){let o=ui(y,M,re),{tuples:s,total:c}=ni(t.kernel,t.offset),u=x===ur.DROP,d=x===ur.CLAMPED,f=x===ur.ROTATE,m=x===ur.SYMMETRIC,h=pr.reduce((e,t)=>e+t.weight,0),g,_;f?(g=[0,1,2,3].map(e=>ri(s,e)),_=g.map(()=>c)):m?(g=[pr],_=[h]):(g=[s],_=[c]);let v=g.reduce((e,t)=>e+t.length,0),b=new Float32Array(v*3),S=new Uint32Array(g.length),C=new Uint32Array(g.length),w=0;for(let e=0;e<g.length;e+=1){S[e]=w,C[e]=g[e].length;for(let t of g[e])b[w*3]=t.dx,b[w*3+1]=t.dy,b[w*3+2]=t.weight,w+=1}let T=new Float32Array(_),E=u?l.DROP:d?l.CLAMPED:f?l.ROTATE:m?l.SYMMETRIC:l.RENORMALIZE;tr(O,O,M,re,o,b,S,C,T,E,!!se,e,a,le?p:0,n,i,r),de=!0}else{let o=t.kernel[0].length,s=t.kernel.length,l=new Float64Array(o*s);for(let e=0;e<s;e+=1){let n=t.kernel[e];if(n)for(let t=0;t<o;t+=1){let r=n[t];typeof r==`number`&&(l[e*o+t]=r)}}let u=ue[b]??Tn.BOUSTROPHEDON;er(O,O,M,re,l,o,s,t.offset[0],t.offset[1],!!c,u,!!se,e,a,le?p:0,n,i,r),de=!0}}}N(e,de,de?`palette=${s?.name??`?`}${k?` order=${y}`:``}`:fe||`unknown`);let me=!de&&se?ae(O):null,F=de?/* @__PURE__ */ new Float32Array:new Float32Array(se?me:O);if(!de&&u===dr.BLEED&&p>0&&te&&j&&te.length===O.length&&j.length===O.length){if(se){let e=ae(te),t=ae(j);for(let n=0;n<F.length;n+=4)F[n]=hr(F,n)+(hr(e,n)-hr(t,n))*p,F[n+1]=hr(F,n+1)+(hr(e,n+1)-hr(t,n+1))*p,F[n+2]=hr(F,n+2)+(hr(e,n+2)-hr(t,n+2))*p}else for(let e=0;e<F.length;e+=4)F[e]=hr(F,e)+(mr(te,e)-mr(j,e))*p,F[e+1]=hr(F,e+1)+(mr(te,e+1)-mr(j,e+1))*p,F[e+2]=hr(F,e+2)+(mr(te,e+2)-mr(j,e+2))*p}let ge=t.kernel[0].length,_e=t.kernel.length,ve=t.offset[0],I=t.offset[1],ye=[0,0,0,0];if(!de){if(k){let e=ui(y,M,re),n=new Uint8Array(M*re),{tuples:r,total:a}=ni(t.kernel,t.offset),o=x===ur.DROP,c=x===ur.CLAMPED,l=x===ur.ROTATE,u=x===ur.SYMMETRIC,f=pr.reduce((e,t)=>e+t.weight,0),p=l?[0,1,2,3].map(e=>ri(r,e)):[],m=u?pr:r,h=u?f:a;for(let t=0;t<e.length;t+=1){let u=e[t]??0;n[u]=1;let f=u%M,g=u/M|0,v=u*4,y,b,x,S,C;if(se){ye[0]=hr(F,v),ye[1]=hr(F,v+1),ye[2]=hr(F,v+2),ye[3]=hr(F,v+3);let e=ie?ie(ye,v):_(s,ye,s.options);y=_r(ye[0]-(e[0]??0)),b=_r(ye[1]-(e[1]??0)),x=_r(ye[2]-(e[2]??0)),me[v]=e[0]??0,me[v+1]=e[1]??0,me[v+2]=e[2]??0}else{let e=hr(F,v),t=hr(F,v+1),n=hr(F,v+2);ye[0]=e,ye[1]=t,ye[2]=n,ye[3]=hr(F,v+3);let r=(s.getColor??d.getColor)(ye,s.options);i(O,v,r[0]??0,r[1]??0,r[2]??0,mr(O,v+3)),y=_r(e-(r[0]??0)),b=_r(t-(r[1]??0)),x=_r(n-(r[2]??0))}if(l&&t+1<e.length){let n=e[t+1]??u,i=n%M,o=n/M|0;S=p[ii(i-f,o-g)]??r,C=a}else S=m,C=h;let w=S.length,T=1;if(!o){let e=0;for(let t=0;t<w;t+=1){let r=Et(S,t),i=f+r.dx,a=g+r.dy;i<0||i>=M||a<0||a>=re||n[a*M+i]||(e=_r(e+_r(r.weight)))}if(e===0)continue;T=_r(_r(C)/e),c&&T>2&&(T=2)}for(let e=0;e<w;e+=1){let t=Et(S,e),r=f+t.dx,i=g+t.dy;if(r<0||r>=M||i<0||i>=re)continue;let a=i*M+r;if(n[a])continue;let o=a*4,s=_r(_r(t.weight)*T);F[o]=hr(F,o)+_r(y*s),F[o+1]=hr(F,o+1)+_r(b*s),F[o+2]=hr(F,o+2)+_r(x*s)}}}else for(let e=0;e<re;e+=1){let n;n=c?b===lr.RANDOM?ei(e):b===lr.BITREVERSE?Er(e):b===lr.GRAYCODE?((e^e>>1)&1)==1:b===lr.PRIME?Tr(e):b===lr.TRIANGULAR?(ti(e)&1)==1:b===lr.BLOCK2?(e>>1&1)==1:b===lr.BLOCK3?(e/3&1)==1:b===lr.BLOCK4?(e>>2&1)==1:b===lr.BLOCK8?(e>>3&1)==1:b===lr.REVERSE?!(e&1):(e&1)==1:!1;let r=n?M-1:0,a=n?-1:M,o=n?-1:1;for(let c=r;c!==a;c+=o){let r=(c+M*e)*4;if(se){ye[0]=hr(F,r),ye[1]=hr(F,r+1),ye[2]=hr(F,r+2),ye[3]=hr(F,r+3);let i=ie?ie(ye,r):_(s,ye,s.options),a=_r(ye[0]-(i[0]??0)),o=_r(ye[1]-(i[1]??0)),l=_r(ye[2]-(i[2]??0));me[r]=i[0]??0,me[r+1]=i[1]??0,me[r+2]=i[2]??0;for(let r=0;r<_e;r+=1)for(let i=0;i<ge;i+=1){let s=t.kernel[r]?.[i];if(s==null)continue;let u=i+ve,d=c+(n?-u:u),f=e+r+I;if(d<0||d>=M||f<0||f>=re)continue;let p=(d+M*f)*4,m=_r(s);F[p]=hr(F,p)+_r(a*m),F[p+1]=hr(F,p+1)+_r(o*m),F[p+2]=hr(F,p+2)+_r(l*m)}}else{let a=hr(F,r),o=hr(F,r+1),l=hr(F,r+2);ye[0]=a,ye[1]=o,ye[2]=l,ye[3]=hr(F,r+3);let u=(s.getColor??d.getColor)(ye,s.options);i(O,r,u[0]??0,u[1]??0,u[2]??0,mr(O,r+3));let f=_r(a-(u[0]??0)),p=_r(o-(u[1]??0)),m=_r(l-(u[2]??0));for(let r=0;r<_e;r+=1)for(let i=0;i<ge;i+=1){let a=t.kernel[r]?.[i];if(a==null)continue;let o=i+ve,s=c+(n?-o:o),l=e+r+I;if(s<0||s>=M||l<0||l>=re)continue;let u=(s+M*l)*4,d=_r(a);F[u]=hr(F,u)+_r(f*d),F[u+1]=hr(F,u+1)+_r(p*d),F[u+2]=hr(F,u+2)+_r(m*d)}}}}}!de&&se&&!ie&&ne(me,O);let be=ee?wr(O,M,re):O;if(ce&&g&&v){let e=(e,t,n)=>e<<16|t<<8|n,t=new Set((P.length?P:fi(s.options)).map(([t,n,r])=>e(t,n,r))),n=Number(s.options?.levels),r=Number.isInteger(n)&&n>=2?new Set(Array.from({length:Math.min(n,256)},(e,t)=>Math.round(255*t/(n-1)))):null,i=(h+23)%24;for(let n=0;n<ce.length;n+=4){if((n>>>2)%24===i||!ce[n+3]||ce[n+3]!==g[n+3]||ce[n+3]!==v[n+3]||Math.max(Math.abs(ce[n]-g[n]),Math.abs(ce[n+1]-g[n+1]),Math.abs(ce[n+2]-g[n+2]))>3)continue;let a=v[n],o=v[n+1],s=v[n+2];(t.size?t.has(e(a,o,s)):r?.has(a)&&r.has(o)&&r.has(s))&&(be[n]=a,be[n+1]=o,be[n+2]=s)}}if(u===dr.VOTE){let e=Number(a._chainIndex||0),t=o.get(e);(!t||t.width!==S||t.height!==C||t.depth!==m||h===0&&t.lastFrameIndex>0)&&(t={frames:[],head:0,width:S,height:C,depth:m,lastFrameIndex:-1},o.set(e,t)),t.lastFrameIndex=h,t.frames[t.head%m]=new Uint8ClampedArray(be),t.head+=1;let n=Math.min(t.head,m),r=[];for(let e=0;e<n;e+=1){let i=t.frames[(t.head-n+e)%m];i&&r.push(Cr(i))}let i=new Uint8ClampedArray(be.length),s=Cr(i);for(let e=0;e<s.length;e+=1)s[e]=di(r,e);return D.putImageData(new ImageData(i,S,C),0,0),T}return D.putImageData(new ImageData(be,S,C),0,0),T},optionTypes:r?{...xr,serpentine:{...xr.serpentine,...a},rowAlternation:{...xr.rowAlternation,...a}}:xr,options:Sr,defaults:n,temporal:!0,noGL:`error diffusion is sequential (each pixel's output feeds errors forward); GL is gather-only. Use Ordered for parallel dithering.`}},hi=mi(`Floyd-Steinberg`,{offset:[-1,0],kernel:[[null,null,7/16],[3/16,5/16,1/16]]},Sr),gi=mi(`False Floyd-Steinberg`,{offset:[0,0],kernel:ge([[null,3],[3,2]],1/8)},Sr),_i=mi(`Sierra`,{offset:[-2,0],kernel:ge([[null,null,null,5,3],[2,4,5,4,2],[null,2,3,2,null]],1/32)},Sr),vi=mi(`Sierra 2-row`,{offset:[-2,0],kernel:ge([[null,null,null,4,3],[1,2,3,2,1]],1/16)},Sr),yi=mi(`Sierra lite`,{offset:[-1,0],kernel:ge([[null,null,2],[1,1,null]],.25)},Sr),bi=mi(`Atkinson`,{offset:[-1,0],kernel:ge([[null,null,1,1],[1,1,1,null],[null,1,null,null]],1/8)},Sr),xi=mi(`Jarvis`,{offset:[-2,0],kernel:ge([[null,null,null,7,5],[3,5,7,5,3],[1,3,5,3,1]],1/48)},Sr),Si=mi(`Stucki`,{offset:[-2,0],kernel:ge([[null,null,null,8,4],[2,4,8,4,2],[1,2,4,2,1]],1/42)},Sr),Ci=mi(`Burkes`,{offset:[-2,0],kernel:ge([[null,null,null,8,4],[2,4,8,4,2]],1/32)},Sr),wi=mi(`Stripe (Horizontal)`,{offset:[0,0],kernel:ge([[null],[1],[null],[1]],.25)},Sr),Ti=mi(`Stripe (Vertical)`,{offset:[0,0],kernel:ge([[null,1,null,1]],.25)},Sr),Ei={KNOLL:0,EMA_SWEEP:1,EMA_EXACT:2,EMA_CONSTANT:3},ea={SRGB:0,LINEAR:1,LIQ:2},ta=.57/.45455,na=[.309,.609,.082],ra=[`u_source`,`u_threshold`,`u_res`,`u_mapSize`,`u_algo`,`u_n`,`u_strength`,`u_minT`,`u_maxT`,`u_constantT`,`u_colorspace`,`u_lumaWeighted`,`u_sweepTests`,`u_paletteCount`,`u_palWork[0]`,`u_palOut[0]`],ia=/* @__PURE__ */ new Map,aa=(e,t)=>{let n=ia.get(t);if(n)return n;let r=H(e,`#version 300 es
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

const vec3 LW = vec3(${na[0]}, ${na[1]}, ${na[2]});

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
    return pow(max(c, vec3(0.0)), vec3(${ta})) * vec3(0.5, 1.0, 0.45);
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
          for (int s = 0; s < 16; s++) {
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
`,ra);return ia.set(t,r),r},oa=e=>e>.04045?((e+.055)/1.055)**2.4:e/12.92,sa=(e,t,n=64)=>{let r=e.slice(0,n).map(e=>{let n=((e,t)=>t===ea.LINEAR?[oa(e[0]),oa(e[1]),oa(e[2])]:t===ea.LIQ?[Math.max(e[0],0)**ta*.5,Math.max(e[1],0)**ta,Math.max(e[2],0)**ta*.45]:[e[0],e[1],e[2]])([e[0]/255,e[1]/255,e[2]/255],t);return{work:n,out:e,luma:n[0]*na[0]+n[1]*na[1]+n[2]*na[2]}});return r.sort((e,t)=>e.luma-t.luma),r},ca=/* @__PURE__ */ new Map,la=(e,t,n,r)=>{let i=ca.get(r);if(i&&i.mapRef===t)return{tex:i.tex,w:i.w,h:i.h};let a=t.length,o=t[0]?.length??0;if(o===0||a===0)return null;let s=i?.tex??e.createTexture();if(!s)return null;e.bindTexture(e.TEXTURE_2D,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1);let c=new Float32Array(o*a);for(let e=0;e<a;e++)for(let r=0;r<o;r++)c[e*o+r]=((t[e][r]??0)+.5)/n;return e.texImage2D(e.TEXTURE_2D,0,e.R32F,o,a,0,e.RED,e.FLOAT,c),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),ca.set(r,{tex:s,w:o,h:a,mapRef:t}),{tex:s,w:o,h:a}},ua=(e,t,n,r)=>{let i=Y();if(!i)return null;let{gl:a,canvas:o}=i,s=r.maxPal??64,c=aa(a,s),l=z(a),u=la(a,r.thresholdMap,r.thresholdLevels,r.thresholdMapKey);if(!u)return null;let d=sa(r.paletteRgb,r.colorspace,s),f=d.length;if(f===0)return null;let p=new Float32Array(s*3),m=new Float32Array(s*3);for(let e=0;e<f;e++)p[e*3]=d[e].work[0],p[e*3+1]=d[e].work[1],p[e*3+2]=d[e].work[2],m[e*3]=d[e].out[0],m[e*3+1]=d[e].out[1],m[e*3+2]=d[e].out[2];X(o,t,n);let h=L(a,`nCandidate:source`,t,n);return P(a,h,e),K(a,null,t,n,c,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,h.tex),a.uniform1i(c.uniforms.u_source,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,u.tex),a.uniform1i(c.uniforms.u_threshold,1),a.uniform2f(c.uniforms.u_res,t,n),a.uniform2i(c.uniforms.u_mapSize,u.w,u.h),a.uniform1i(c.uniforms.u_algo,r.algo),a.uniform1i(c.uniforms.u_n,Math.min(64,Math.max(1,r.candidates))),a.uniform1f(c.uniforms.u_strength,r.strength),a.uniform1f(c.uniforms.u_minT,r.minT),a.uniform1f(c.uniforms.u_maxT,r.maxT),a.uniform1f(c.uniforms.u_constantT,r.constantT),a.uniform1i(c.uniforms.u_colorspace,r.colorspace),a.uniform1i(c.uniforms.u_lumaWeighted,+!!r.lumaWeighted),a.uniform1i(c.uniforms.u_sweepTests,Math.min(16,Math.max(1,r.sweepTests))),a.uniform1i(c.uniforms.u_paletteCount,f);let e=c.uniforms[`u_palWork[0]`];e&&a.uniform3fv(e,p);let i=c.uniforms[`u_palOut[0]`];i&&a.uniform3fv(i,m)},l),B(o,t,n)};u(()=>{ca.clear()});const da={KNOLL:`KNOLL`,EMA_SWEEP:`EMA_SWEEP`,EMA_EXACT:`EMA_EXACT`,EMA_CONSTANT:`EMA_CONSTANT`},fa={SRGB:`SRGB`,LINEAR:`LINEAR`,LIQ:`LIQ`},pa=`NC_BAYER_2X2`,ma=`NC_BAYER_4X4`,ha=`NC_BAYER_8X8`,ga={[pa]:{raw:[[0,2],[3,1]],levels:4},[ma]:{raw:[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],levels:16},[ha]:{raw:[[0,48,12,60,3,51,15,63],[32,16,44,28,35,19,47,31],[8,56,4,52,11,59,7,55],[40,24,36,20,43,27,39,23],[2,50,14,62,1,49,13,61],[34,18,46,30,33,17,45,29],[10,58,6,54,9,57,5,53],[42,26,38,22,41,25,37,21]],levels:64}},_a={algo:{type:R,options:[{name:`EMA-Exact (Yliluoma-2, solved)`,value:da.EMA_EXACT,desc:`Works out the best mix of colors directly.`},{name:`EMA-Sweep (Yliluoma-2, original)`,value:da.EMA_SWEEP,desc:`Tries fixed mixes, as the 2011 original did. Slower.`},{name:`EMA-Constant (t = 0.3)`,value:da.EMA_CONSTANT,desc:`Uses one fixed mix that you can set.`},{name:`Knoll (Photoshop)`,value:da.KNOLL,desc:`Corrects each pick's error with the next one.`}],default:da.EMA_EXACT,desc:`Candidate selection. EMA variants track a running mean of chosen colors; Knoll instead compensates each pick's error. Exact solves the mixing factor directly, Sweep tests fixed fractions like the 2011 original, Constant just fixes it at 0.3.`},candidates:{type:G,range:[2,64],step:1,default:32,desc:`How many candidates to collect per pixel (N). Low values look noticeably noisier; roughly 2x the palette size is the sweet spot.`},strength:{type:G,range:[0,1],step:.05,default:.8,desc:`How hard each pick's error pushes the next one. Lower means lighter dithering.`,visibleWhen:e=>e.algo===da.KNOLL},minT:{type:G,range:[0,.9],step:.05,default:.2,desc:`Floor on the mixing factor. At 0 the running mean can stall and never move; 0.2 is the article's compromise.`,visibleWhen:e=>e.algo===da.EMA_EXACT||e.algo===da.EMA_SWEEP},constantT:{type:G,range:[.05,.95],step:.05,default:.3,desc:`The fixed mixing factor. Higher values dither more strongly.`,visibleWhen:e=>e.algo===da.EMA_CONSTANT},sweepTests:{type:G,range:[2,16],step:1,default:8,desc:`How many mixing fractions to test per candidate. More is slower and barely different from solving it exactly.`,visibleWhen:e=>e.algo===da.EMA_SWEEP},lumaWeighted:{type:I,default:!1,desc:`Use Yliluoma-2's original luma-weighted color difference instead of plain Euclidean. Mostly redundant with the LIQ color space.`,visibleWhen:e=>e.algo===da.EMA_SWEEP},colorspace:{type:R,options:[{name:`sRGB`,value:fa.SRGB},{name:`Linear`,value:fa.LINEAR,desc:`Mixes colors as light does, so the average looks closest to the original.`},{name:`Luma-weighted (libimagequant)`,value:fa.LIQ,desc:`Gives brightness more weight than color.`}],default:fa.SRGB,desc:`Space the candidate search runs in. Linear reconstructs the original best when squinting; luma-weighted desaturates first, which greens-up the match without a perceptual distance formula.`},thresholdMap:{type:R,options:[{name:`Bayer 2×2`,value:pa},{name:`Bayer 4×4`,value:ma},{name:`Bayer 8×8`,value:ha}],default:ma,desc:`Threshold matrix used to pick which candidate a pixel lands on`},palette:{type:J,default:ie,desc:`The colors to dither with`}},va={algo:_a.algo.default,candidates:_a.candidates.default,strength:_a.strength.default,minT:_a.minT.default,constantT:_a.constantT.default,sweepTests:_a.sweepTests.default,lumaWeighted:_a.lumaWeighted.default,colorspace:_a.colorspace.default,thresholdMap:_a.thresholdMap.default,palette:{..._a.palette.default,options:{colors:xt.PICO8}}},ya={[da.KNOLL]:Ei.KNOLL,[da.EMA_SWEEP]:Ei.EMA_SWEEP,[da.EMA_EXACT]:Ei.EMA_EXACT,[da.EMA_CONSTANT]:Ei.EMA_CONSTANT},ba={[fa.SRGB]:ea.SRGB,[fa.LINEAR]:ea.LINEAR,[fa.LIQ]:ea.LIQ},xa=e=>{let t=e?.options?.colors;if(t&&t.length>0)return ue(t,64);let n=e?.options?.levels??2,r=Math.max(2,Math.floor(n));for(;r>2&&r**3>64;)r--;let i=255/(r-1),a=[];for(let e=0;e<r;e++)for(let t=0;t<r;t++)for(let n=0;n<r;n++)a.push([Math.round(e*i),Math.round(t*i),Math.round(n*i),255]);return a};var Sa=V({name:`N-Candidate`,func:(e,t=va)=>{let n=String(t.algo??va.algo),r=(e=>e in ga?e:ma)(String(t.thresholdMap??va.thresholdMap)),i=ga[r],a=String(t.colorspace??va.colorspace),o=(t.palette??va.palette)?.options?.colors?.length??0,s=xa(t.palette??va.palette),c=o>s.length?`K=${s.length}<-${o} (median-cut to shader cap)`:`K=${s.length}`,l=a===fa.SRGB&&t._linearize?fa.LINEAR:a,u=ua(e,e.width,e.height,{thresholdMap:i.raw,thresholdLevels:i.levels,thresholdMapKey:r,algo:ya[n]??Ei.EMA_EXACT,candidates:typeof t.candidates==`number`?t.candidates:va.candidates,strength:typeof t.strength==`number`?t.strength:va.strength,minT:typeof t.minT==`number`?t.minT:va.minT,maxT:1,constantT:typeof t.constantT==`number`?t.constantT:va.constantT,colorspace:ba[l]??ea.SRGB,lumaWeighted:!!t.lumaWeighted,sweepTests:typeof t.sweepTests==`number`?t.sweepTests:va.sweepTests,paletteRgb:s});return u?(w(`N-Candidate`,`WebGL2`,`${n} ${l} N=${t.candidates??va.candidates} ${c} ${r}`),u):e},options:va,optionTypes:_a,defaults:va,requiresGL:!0});const Ca=4096,wa=(e,t,n)=>(e>32&&(e-=64),t>32&&(t-=64),e<-32&&(e+=64),t<-32&&(t+=64),Math.exp(-(e*e+t*t)/(2*n*n))),Ta=(()=>{let e=new Uint8Array(Ca),t=new Float64Array(Ca),n=new Uint16Array(Ca),r=42,i=()=>(r=r*0x41c64e6d+12345&0x7fffffff)/0x7fffffff,a=[];for(let e=0;e<Ca;e++)a.push(e);for(let e=a.length-1;e>0;e--){let t=Math.floor(i()*(e+1)),n=a[e];a[e]=a[t],a[t]=n}for(let t=0;t<409;t++)e[a[t]]=1;let o=()=>{t.fill(0);for(let n=0;n<Ca;n++){if(!e[n])continue;let r=n%64,i=n/64|0;for(let e=-6;e<=6;e++)for(let n=-6;n<=6;n++){let a=((r+n)%64+64)%64,o=((i+e)%64+64)%64;t[o*64+a]+=wa(n,e,1.5)}}},s=(e,n)=>{let r=e%64,i=e/64|0;for(let e=-6;e<=6;e++)for(let a=-6;a<=6;a++){let o=((r+a)%64+64)%64,s=((i+e)%64+64)%64;t[s*64+o]+=n*wa(a,e,1.5)}};o();let c=409,l=[];for(;c>0;){let n=-1/0,r=0;for(let i=0;i<Ca;i++)e[i]&&t[i]>n&&(n=t[i],r=i);e[r]=0,s(r,-1),l.push(r),c--}for(let e=l.length-1;e>=0;e--)n[l[e]]=l.length-1-e;for(let t of l)e[t]=1;o();let u=409;for(;u<Ca;){let r=1/0,i=0;for(let n=0;n<Ca;n++)!e[n]&&t[n]<r&&(r=t[n],i=n);e[i]=1,s(i,1),n[i]=u++}let d=[];for(let e=0;e<64;e++){let t=[];for(let r=0;r<64;r++)t.push(n[e*64+r]/Ca);d.push(t)}return d})(),Ea=`#version 300 es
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
${n}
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
`;let eo=null;const to=[`u_source`,`u_threshold`,`u_res`,`u_mapBaseSize`,`u_mapScale`,`u_tempOffset`,`u_paletteLevels`,`u_invertThreshold`,`u_linearize`,`u_byColor`,...de],no=/* @__PURE__ */ new Map,ro=(e,t,n)=>{let r=no.get(n);if(r&&r.mapRef===t)return{tex:r.tex,w:r.w,h:r.h};let i=t.length,a=t[0]?.length??0;if(a===0||i===0)return null;let o=r?.tex??e.createTexture();if(!o)return null;e.bindTexture(e.TEXTURE_2D,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1);let s=new Float32Array(a*i);for(let e=0;e<i;e++)for(let n=0;n<a;n++)s[e*a+n]=t[e][n]??0;return e.texImage2D(e.TEXTURE_2D,0,e.R32F,a,i,0,e.RED,e.FLOAT,s),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),no.set(n,{tex:o,w:a,h:i,mapRef:t}),{tex:o,w:a,h:i}},io=(e,t,n,r)=>{let i=Y();if(!i)return null;let{gl:a,canvas:o}=i,s=(e=>eo||={prog:H(e,Ea,to)})(a),c=z(a),l=ro(a,r.thresholdMap,r.thresholdMapKey);if(!l)return null;let{colors:u,algorithm:d}=r,f=u&&d&&C(u,d);X(o,t,n);let p=L(a,`ordered:source`,t,n);return P(a,p,e),K(a,null,t,n,s.prog,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,p.tex),a.uniform1i(s.prog.uniforms.u_source,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,l.tex),a.uniform1i(s.prog.uniforms.u_threshold,1),a.uniform2f(s.prog.uniforms.u_res,t,n),a.uniform2i(s.prog.uniforms.u_mapBaseSize,l.w,l.h),a.uniform2i(s.prog.uniforms.u_mapScale,r.mapScaleX,r.mapScaleY),a.uniform2i(s.prog.uniforms.u_tempOffset,r.tempOffsetX,r.tempOffsetY),a.uniform1i(s.prog.uniforms.u_paletteLevels,r.paletteLevels),a.uniform1i(s.prog.uniforms.u_invertThreshold,+!!r.invertThreshold),a.uniform1i(s.prog.uniforms.u_linearize,+!!r.linearize),a.uniform1i(s.prog.uniforms.u_byColor,+!!f),f&&me(a,s.prog.uniforms,u,d)},c),B(o,t,n)};u(()=>{no.clear()});const ao=`BAYER_2X2`,oo=`BAYER_3X3`,so=`BAYER_4X4`,co=`BAYER_8X8`,lo=`BAYER_16X16`,uo=`SQUARE_5X5`,fo=`CORNER_4X4`,po=`BLOCK_VERTICAL_4X4`,mo=`BLOCK_HORIZONTAL_4X4`,ho=`HATCH_2X2`,go=`HATCH_3X3`,_o=`HATCH_4X4`,vo=`ALTERNATE_3X3`,yo=`DISPERSED_DOT_3X3`,bo=`PATTERN_5X5`,xo=`BLUE_NOISE_16X16`,So=`BLUE_NOISE_64X64`,Co=`WHITE_NOISE_64X64`,wo=`BAYER_2X2_T`,To=`BAYER_4X4_T`,Eo=`BAYER_8X8_T`,es=`BAYER_16X16_T`,ts={SHADOW:`SHADOW`,CLASSIC:`CLASSIC`},ns=e=>e.map((t,n)=>e.map(e=>e[n]??0)),rs=e=>{let t=e>>>0;return t^=t>>>16,t=Math.imul(t,0x7feb352d),t^=t>>>15,t=Math.imul(t,0x846ca68b),(t^=t>>>16)>>>0},is=(e,t)=>{let n=Array.from({length:e*e},(e,n)=>({i:n,v:rs(n+t)})).sort((e,t)=>e.v-t.v||e.i-t.i),r=Array(e*e);for(let e=0;e<n.length;e++)r[n[e].i]=e/n.length;let i=[];for(let t=0;t<e;t++)i.push(r.slice(t*e,(t+1)*e));return i},as={[ao]:{width:2,thresholdMap:ge([[0,2],[3,1]],.25)},[oo]:{width:3,thresholdMap:ge([[0,7,3],[6,5,2],[4,1,8]],1/9)},[so]:{width:4,thresholdMap:ge([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],1/16)},[co]:{width:8,thresholdMap:ge([[0,48,12,60,3,51,15,63],[32,16,44,28,35,19,47,31],[8,56,4,52,11,59,7,55],[40,24,36,20,43,27,39,23],[2,50,14,62,1,49,13,61],[34,18,46,30,33,17,45,29],[10,58,6,54,9,57,5,53],[42,26,38,22,41,25,37,21]],1/64)},[lo]:{width:16,thresholdMap:ge([[0,192,48,240,12,204,60,252,3,195,51,243,15,207,63,255],[128,64,176,112,140,76,188,124,131,67,179,115,143,79,191,127],[32,224,16,208,44,236,28,220,35,227,19,211,47,239,31,223],[160,96,144,80,172,108,156,92,163,99,147,83,175,111,159,95],[8,200,56,248,4,196,52,244,11,203,59,251,7,199,55,247],[136,72,184,120,132,68,180,116,139,75,187,123,135,71,183,119],[40,232,24,216,36,228,20,212,43,235,27,219,39,231,23,215],[168,104,152,88,164,100,148,84,171,107,155,91,167,103,151,87],[2,194,50,242,14,206,62,254,1,193,49,241,13,205,61,253],[130,66,178,114,142,78,190,126,129,65,177,113,141,77,189,125],[34,226,18,210,46,238,30,222,33,225,17,209,45,237,29,221],[162,98,146,82,174,110,158,94,161,97,145,81,173,109,157,93],[10,202,58,250,6,198,54,246,9,201,57,249,5,197,53,245],[138,74,186,122,134,70,182,118,137,73,185,121,133,69,181,117],[42,234,26,218,38,230,22,214,41,233,25,217,37,229,21,213],[170,106,154,90,166,102,150,86,169,105,153,89,165,101,149,85]],1/256)},[uo]:{width:5,thresholdMap:ge([[40,60,150,90,10],[80,170,240,200,110],[140,210,250,220,130],[120,190,230,180,70],[20,100,160,50,30]],1/255)},[yo]:{width:3,thresholdMap:ge([[0,6,3],[4,7,2],[5,1,8]],1/9)},[fo]:{width:4,thresholdMap:ge([[0,2,5,9],[1,4,8,12],[3,7,11,14],[6,10,13,15]],1/16)},[po]:{width:4,thresholdMap:ge([[0,1,2,3],[0,1,2,3],[0,1,2,3],[0,1,2,3]],.25),levels:4},[mo]:{width:4,thresholdMap:ge([[0,0,0,0],[1,1,1,1],[2,2,2,2],[3,3,3,3]],.25),levels:4},[ho]:{width:2,thresholdMap:ge([[0,1],[1,0]],.5),levels:2},[go]:{width:3,thresholdMap:ge([[0,1,2],[1,2,1],[2,1,0]],1/3),levels:3},[_o]:{width:4,thresholdMap:ge([[0,1,2,3],[1,2,3,2],[2,3,2,1],[3,2,1,0]],.25),levels:4},[vo]:{width:3,thresholdMap:ge([[0,5,1],[6,2,7],[3,8,4]],1/9),levels:9},[bo]:{width:5,thresholdMap:ge([[2,4,2,4,2],[4,1,3,1,4],[2,3,0,3,2],[4,1,3,1,4],[2,4,2,4,2]],.2),levels:5},[xo]:{width:16,thresholdMap:ge([[120,24,200,80,160,40,240,8,136,56,184,96,216,32,176,72],[48,232,144,16,112,208,88,168,104,224,12,152,64,128,248,192],[192,68,100,252,180,60,148,28,244,76,164,212,44,108,20,140],[132,172,36,220,132,4,236,116,52,188,36,92,228,172,84,52],[4,84,156,52,96,196,72,180,140,100,252,132,156,0,204,244],[244,204,116,228,28,164,124,44,216,20,68,196,40,120,60,160],[56,148,8,176,248,84,252,92,152,240,108,176,88,236,148,28],[184,104,72,140,60,212,12,200,60,128,48,220,12,184,100,208],[36,224,188,20,112,168,108,168,232,84,168,144,72,52,124,72],[128,160,44,240,200,32,76,40,4,200,24,96,248,200,16,252],[80,252,96,64,152,244,136,224,120,148,244,56,160,108,176,40],[212,16,136,188,88,48,180,56,92,212,76,184,28,228,136,88],[112,168,204,8,124,228,100,160,28,172,116,232,64,152,48,196],[60,40,236,76,196,16,68,248,132,52,252,140,96,4,216,120],[144,188,104,156,52,144,204,36,216,84,12,192,44,248,80,24],[24,220,68,244,116,84,176,112,188,160,100,72,168,124,164,232]],1/256),levels:256},[So]:{width:64,thresholdMap:Ta,levels:4096},[Co]:{width:64,thresholdMap:is(64,0xd17b3d),levels:4096}},os={...as,[wo]:{width:2,thresholdMap:ns(as[ao].thresholdMap)},[To]:{width:4,thresholdMap:ns(as[so].thresholdMap)},[Eo]:{width:8,thresholdMap:ns(as[co].thresholdMap)},[es]:{width:16,thresholdMap:ns(as[lo].thresholdMap)}},ss={[ao]:`Bayer 2x2`,[oo]:`Bayer 3x3`,[so]:`Bayer 4x4`,[co]:`Bayer 8x8`,[lo]:`Bayer 16x16`,[uo]:`Digital Halftone 5x8`,[fo]:`Corner 4x4`,[po]:`Block Vertical 4x4`,[mo]:`Block Horizontal 4x4`,[ho]:`Hatch 2x2`,[go]:`Hatch 3x3`,[_o]:`Hatch 4x4`,[vo]:`Alternate 3x3`,[yo]:`Dispersed Dot 3x3`,[bo]:`Hatch 2x2 x3`,[xo]:`Blue Noise 16x16`,[So]:`Blue Noise 64x64`,[Co]:`White Noise 64x64`,[wo]:`Bayer 2x2 (transposed)`,[To]:`Bayer 4x4 (transposed)`,[Eo]:`Bayer 8x8 (transposed)`,[es]:`Bayer 16x16 (transposed)`},cs=e=>e in os?e:ho,ls=(e,t=ts.SHADOW)=>{let n=cs(e),r=os[n],i=((e,t)=>t===ts.CLASSIC?e.map(e=>e.map(e=>1-(e??0))):e.map(e=>e.map(e=>e??0)))(r.thresholdMap,t);return{key:n,name:ss[n],width:r.thresholdMap[0]?.length??r.width,height:r.thresholdMap.length,levels:`levels`in r?r.levels:r.width*r.width,thresholdMap:i}},us={thresholdMap:{type:R,options:[{name:`Bayer 2×2`,value:ao},{name:`Bayer 2×2 (transposed)`,value:wo},{name:`Bayer 3×3`,value:oo},{name:`Bayer 4×4`,value:so},{name:`Bayer 4×4 (transposed)`,value:To},{name:`Bayer 8×8`,value:co},{name:`Bayer 8×8 (transposed)`,value:Eo},{name:`Bayer 16×16`,value:lo},{name:`Bayer 16×16 (transposed)`,value:es},{name:`Dispersed Dot 3×3`,value:yo},{name:`Digital Halftone 5×8`,value:uo},{name:`Corner 4×4`,value:fo},{name:`Block Vertical 4×4`,value:po},{name:`Block Horizontal 4×4`,value:mo},{name:`Hatch 2×2`,value:ho},{name:`Hatch 3×3`,value:go},{name:`Hatch 4×4`,value:_o},{name:`Alternate 3×3`,value:vo},{name:`Hatch 2×2 ×3`,value:bo},{name:`Blue Noise 16×16`,value:xo,desc:`Even grain with no visible grid. Repeats every 16 pixels.`},{name:`Blue Noise 64×64`,value:So,desc:`Even grain with no visible grid. Repeats less often.`},{name:`White Noise 64×64`,value:Co,desc:`Rough, uneven grain, like static.`}],default:ho,desc:`Dither pattern — larger matrices produce smoother gradients`},thresholdPolarity:{type:R,options:[{name:`Shadow-preserving`,value:ts.SHADOW,desc:`Keeps dark areas dark.`},{name:`Classic bright`,value:ts.CLASSIC,desc:`The traditional look, which lifts near-black areas.`}],default:ts.SHADOW,desc:`Threshold polarity. Classic Bayer brightens near-black regions; shadow-preserving keeps the existing darker bias.`},thresholdPreview:{type:be,label:`Threshold map`,sourceOption:`thresholdMap`,polarityOption:`thresholdPolarity`,desc:`Preview of the tiled threshold texture`},thresholdMapScaleX:{type:G,range:[1,5],step:1,default:1,desc:`Stretch the dither pattern horizontally`},thresholdMapScaleY:{type:G,range:[1,5],step:1,default:1,desc:`Stretch the dither pattern vertically`},temporalPhases:{type:G,range:[1,8],step:1,default:1,desc:`Cycle threshold offset across frames — higher = more perceived colors over time`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:15,desc:`Preview animation frame rate`,visibleWhen:e=>(e.temporalPhases??1)>1},animate:{type:F,label:`Animate`,toggle:!0,desc:`Start or stop cycling the temporal threshold phases`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},visibleWhen:e=>(e.temporalPhases??1)>1},palette:{type:J,default:d,desc:`Palette and quantization applied by the ordered-dither shader`}},ds=us.thresholdMap.default,fs={thresholdMap:ds,thresholdPolarity:us.thresholdPolarity.default,thresholdMapScaleX:us.thresholdMapScaleX.default,thresholdMapScaleY:us.thresholdMapScaleY.default,temporalPhases:us.temporalPhases.default,animSpeed:us.animSpeed.default,palette:{...us.palette.default,options:{levels:2}}};var ps=V({name:`Ordered`,func:(e,t=fs)=>{let n=t.palette??fs.palette,r=cs(t.thresholdMap??ds),i=t.thresholdPolarity??fs.thresholdPolarity,a=typeof t.thresholdMapScaleX==`number`?t.thresholdMapScaleX:fs.thresholdMapScaleX??1,o=typeof t.thresholdMapScaleY==`number`?t.thresholdMapScaleY:fs.thresholdMapScaleY??1,s=typeof t.temporalPhases==`number`?t.temporalPhases:fs.temporalPhases??1,c=typeof t._frameIndex==`number`?t._frameIndex:0,l=os[r],u=l.width*a,d=l.width*o,f=s>1?c%s:0,p=s>1?Math.floor(f*u/s):0,m=s>1?Math.floor(f*d/s):0,h=n?.options,g=pe(n),_=h?.colors?.length??0,v=h?.colors?ue(h.colors,256):null,y=io(e,e.width,e.height,{thresholdMap:l.thresholdMap,thresholdMapKey:String(r),mapScaleX:a,mapScaleY:o,tempOffsetX:p,tempOffsetY:m,paletteLevels:h?.levels??256,invertThreshold:i===ts.CLASSIC,linearize:!!t._linearize,colors:v,algorithm:g});if(!y)return e;let b=t._linearize?`linear`:`sRGB`,x=v&&_>v.length?` K=${v.length}<-${_} (median-cut to shader cap)`:``,S=v?`algo=${g}${x}`:`levels=${h?.levels??256}`;return w(`Ordered`,`WebGL2`,`${b} ${r} ${i} ${S}`),y},options:fs,optionTypes:us,defaults:fs,temporal:!0,requiresGL:!0});const ms=(e,t=0)=>Number.isFinite(e)?e:t,hs=e=>Math.max(0,Math.min(1,ms(e))),gs=(e,t,n)=>hs((.2126*ms(e)+.7152*ms(t)+.0722*ms(n))/255),_s=(e,t,n)=>{let r=Math.max(1,Math.floor(ms(n,1))),i=Math.max(0,Math.floor(ms(t)));return i>=r?0:hs(hs(e)*r-i)},vs=(e,t,n=.5)=>{let r=Math.max(.001,ms(t,1));return .5*hs(e)*hs(n)*r},ys=(e,t,n=1)=>{let r=Math.max(0,ms(t));if(r<=0)return 0;let i=Math.max(.001,ms(n,1));return hs((r-Math.abs(ms(e)))/i+.5)},bs=[1,4,6,4,1],xs=(e,t,n,r)=>{let i=0;for(let a=0;a<5;a++)for(let o=0;o<5;o++){let s=Math.floor((o-2)*r*.75+.5),c=Math.floor((a-2)*r*.75+.5);i+=e(t+s,n+c)*bs[o]*bs[a]}return i/256},Ss=e=>{let t=hs(e);return{primaryFill:hs(t/.55),secondaryFill:hs((t-.4)/.4),lozengeFill:hs((t-.72)/.28)}},Cs=e=>Math.max(.5,.5*Math.max(1,ms(e,1))),ws=`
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
`,Ts=`#version 300 es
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

${ws}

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
`;let Es=null;const ec=(e,t,n,r,i,a,o,s)=>{let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>Es||={prog:H(e,Ts,[`u_source`,`u_res`,`u_threshold`,`u_lineWeight`,`u_edgeStrength`,`u_inkColor`,`u_paperColor`])})(l),f=z(l);X(u,t,n);let p=L(l,`woodcut:source`,t,n);return P(l,p,e),K(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform2f(d.prog.uniforms.u_res,t,n),l.uniform1f(d.prog.uniforms.u_threshold,r),l.uniform1f(d.prog.uniforms.u_lineWeight,i),l.uniform1f(d.prog.uniforms.u_edgeStrength,a),l.uniform3f(d.prog.uniforms.u_inkColor,o[0],o[1],o[2]),l.uniform3f(d.prog.uniforms.u_paperColor,s[0],s[1],s[2])},f),B(u,t,n)},tc={threshold:{type:G,range:[0,255],step:1,default:128,desc:`Black/white carving threshold`},lineWeight:{type:G,range:[1,5],step:1,default:2,desc:`Carved line thickness`},edgeStrength:{type:G,range:[0,3],step:.1,default:1.5,desc:`Detail edge emphasis`},inkColor:{type:M,default:[20,15,10],desc:`Ink color for printed areas`},paperColor:{type:M,default:[240,230,210],desc:`Uncarved paper/wood color`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},nc={threshold:tc.threshold.default,lineWeight:tc.lineWeight.default,edgeStrength:tc.edgeStrength.default,inkColor:tc.inkColor.default,paperColor:tc.paperColor.default,palette:{...tc.palette.default,options:{levels:256}}};var rc=V({name:`Woodcut`,func:(e,t=nc)=>{let{threshold:n,lineWeight:r,edgeStrength:i,inkColor:a,paperColor:o,palette:s}=t,c=e.width,l=e.height,u=ec(e,c,l,n,r,i,[a[0],a[1],a[2]],[o[0],o[1],o[2]]);if(!u)return e;let d=Z(s),f=d?u:v(u,c,l,s);return w(`Woodcut`,`WebGL2`,`t=${n} lw=${r}${d?``:`+palettePass`}`),f??e},optionTypes:tc,options:nc,defaults:nc,requiresGL:!0});let ic=null;u(()=>{ic=null});const ac=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>ic||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_targetHue`,`u_hueWidth`,`u_desaturate`,`u_softEdge`])})(c),d=z(c);X(l,t,n);let f=L(c,`colorPop:source`,t,n);P(c,f,e);let p=i+o*90;return K(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.prog.uniforms.u_source,0),c.uniform1f(u.prog.uniforms.u_targetHue,r),c.uniform1f(u.prog.uniforms.u_hueWidth,i),c.uniform1f(u.prog.uniforms.u_desaturate,a),c.uniform1f(u.prog.uniforms.u_softEdge,p)},d),B(l,t,n)},oc={targetHue:{type:G,range:[0,360],step:1,default:0,desc:`Hue family to preserve in degrees`},hueWidth:{type:G,range:[5,180],step:1,default:25,desc:`Half-width of the protected hue band`},desaturateOthers:{type:G,range:[0,1],step:.05,default:1,desc:`How much to mute colors outside the selected hue band`},softness:{type:G,range:[0,1],step:.05,default:.25,desc:`Soft falloff around the hue band edge`}},sc={targetHue:oc.targetHue.default,hueWidth:oc.hueWidth.default,desaturateOthers:oc.desaturateOthers.default,softness:oc.softness.default};var cc=V({name:`Color Pop`,func:(e,t=sc)=>{let{targetHue:n,hueWidth:r,desaturateOthers:i,softness:a}=t,o=e.width,s=e.height,c=ac(e,o,s,n,r,i,a);return c?(w(`Color Pop`,`WebGL2`,`hue=${n} w=${r}`),c):e},optionTypes:oc,options:sc,defaults:sc,requiresGL:!0});const lc={iterations:{type:G,range:[1,32],step:1,default:14,desc:`Pigment-diffusion iterations — more = softer bleed`},flow:{type:G,range:[0,.6],step:.02,default:.25,desc:`Per-step diffusion amount — higher = more watery`},wetness:{type:G,range:[0,1],step:.05,default:.7,desc:`How strongly source-derived pigment load modulates mobility — an artistic wetness approximation`},edgeBloom:{type:G,range:[0,1],step:.05,default:.5,desc:`Luminance-based pigment deposition along wash edges`},paperTexture:{type:G,range:[0,1],step:.05,default:.3,desc:`Visible paper grain`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},uc={iterations:lc.iterations.default,flow:lc.flow.default,wetness:lc.wetness.default,edgeBloom:lc.edgeBloom.default,paperTexture:lc.paperTexture.default,palette:{...lc.palette.default,options:{levels:256}}};let dc=null;u(()=>{dc=null});var fc=V({name:`Watercolor Bleed`,func:(e,t=uc)=>{let{iterations:n=uc.iterations,flow:r=uc.flow,wetness:i=uc.wetness,edgeBloom:a=uc.edgeBloom,paperTexture:o=uc.paperTexture,palette:s=uc.palette}=t,c=e.width,l=e.height;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:u,canvas:d}=t,f=(e=>dc||={diffuse:H(e,`#version 300 es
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
`,[`u_prev`,`u_source`,`u_res`,`u_flow`,`u_edgeBloom`,`u_wetness`]),paper:H(e,`#version 300 es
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
`,[`u_pigment`,`u_res`,`u_paper`,`u_levels`])})(u),p=z(u);X(d,c,l);let m=L(u,`watercolorBleed:source`,c,l);P(u,m,e);let h=L(u,`watercolorBleed:A`,c,l),g=L(u,`watercolorBleed:B`,c,l),_=m,y=h,b=Math.max(1,Math.min(32,Math.round(n)));for(let e=0;e<b;e++)K(u,y,c,l,f.diffuse,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,_.tex),u.uniform1i(f.diffuse.uniforms.u_prev,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.diffuse.uniforms.u_source,1),u.uniform2f(f.diffuse.uniforms.u_res,c,l),u.uniform1f(f.diffuse.uniforms.u_flow,r),u.uniform1f(f.diffuse.uniforms.u_edgeBloom,a/b),u.uniform1f(f.diffuse.uniforms.u_wetness,i)},p),e===0?(_=h,y=g):[_,y]=[y,_];K(u,null,c,l,f.paper,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,_.tex),u.uniform1i(f.paper.uniforms.u_pigment,0),u.uniform2f(f.paper.uniforms.u_res,c,l),u.uniform1f(f.paper.uniforms.u_paper,o);let e=Z(s),t=s.options;u.uniform1f(f.paper.uniforms.u_levels,e?t?.levels??256:256)},p);let x=B(d,c,l);if(x){let e=Z(s),t=e?x:v(x,c,l,s);if(t)return w(`Watercolor Bleed`,`WebGL2`,`iters=${b} flow=${r}${e?``:`+palettePass`}`),t}}}return N(`Watercolor Bleed`,!1,`needs WebGL2`),f(e,!0)},optionTypes:lc,options:uc,defaults:uc,description:`Stylized single-field watercolour approximation with eight-neighbour pigment diffusion, luminance-based edge deposition, and paper grain`,requiresGL:!0,noWASM:`Iterative neighborhood diffusion is GPU-bound and has no maintained CPU implementation.`});const pc=(e,t=0)=>Number.isFinite(e)?e:t,mc=e=>Math.max(0,Math.min(1,pc(e))),hc=e=>Math.max(.5,pc(e,1)/3),gc=(e,t)=>{let n=Math.max(.001,pc(t,1));return Math.exp(-(e*e)/(2*n*n))},_c=(e,t)=>{let n=Math.max(0,Math.round(pc(e,1))),r=t===void 0?hc(n):Math.max(.001,pc(t,1)),i=[],a=0;for(let e=-n;e<=n;e++){let t=gc(e,r);i.push(t),a+=t}return i.map(e=>e/a)},vc=e=>{let t=mc(e);return t<=.04045?t/12.92:((t+.055)/1.055)**2.4},yc=e=>{let t=mc(e);return t<=.0031308?t*12.92:1.055*t**(1/2.4)-.055},bc=`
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
`,xc=e=>{if(e.length===0)return 0;let t=[...e].sort((e,t)=>e-t),n=t.length>>1;return t.length%2==1?t[n]:(t[n-1]+t[n])/2},Sc=(e,t,n)=>Math.abs(pc(e)-pc(t))>Math.max(0,pc(n))?pc(t):pc(e),Cc=e=>{let t=[];for(let n=-e;n<=e;n++)for(let r=-e;r<=e;r++)r*r+n*n<=e*e&&t.push(`ivec2(${r}, ${n})`);let n=e<=3;return`#version 300 es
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
`},wc=/* @__PURE__ */ new Map,Tc=(e,t)=>{let n=wc.get(t);return n||(n=H(e,Cc(t),[`u_source`]),wc.set(t,n)),n},Ec=(e,t,n,r)=>{if(r>8)return null;let i=Y();if(!i)return null;let{gl:a,canvas:o}=i,s=Tc(a,Math.max(1,Math.min(8,Math.round(r)))),c=z(a);X(o,t,n);let l=L(a,`medianFilter:source`,t,n);return P(a,l,e),K(a,null,t,n,s,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.tex),a.uniform1i(s.uniforms.u_source,0)},c),B(o,t,n)},el={threshold:{type:G,range:[0,50],step:1,default:15,desc:`How far a pixel must deviate from its neighbourhood median to be treated as speckle`},radius:{type:G,range:[1,5],step:1,default:2,desc:`Neighborhood radius for the median`},palette:{type:J,default:d}},tl={threshold:el.threshold.default,radius:el.radius.default,palette:{...el.palette.default,options:{levels:256}}};let nl=null;u(()=>{nl=null});var rl=V({name:`Despeckle`,func:(e,t=tl)=>{let n=U(t.threshold,tl.threshold,0,50),r=U(t.radius,tl.radius,1,5,!0),a=t.palette??tl.palette,s=e.width,c=e.height;if(q()&&q()&&t._webglAcceleration!==!1){let t=Ec(e,s,c,r),i=Y();if(t&&i){let{gl:o,canvas:l}=i,u=(e=>nl||={gate:H(e,`#version 300 es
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
`,[`u_source`,`u_median`,`u_res`,`u_threshold`,`u_levels`])})(o),d=z(o);X(l,s,c);let f=L(o,`despeckle:source`,s,c),p=L(o,`despeckle:median`,s,c);P(o,f,e),P(o,p,t),ce(t),K(o,null,s,c,u.gate,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,f.tex),o.uniform1i(u.gate.uniforms.u_source,0),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,p.tex),o.uniform1i(u.gate.uniforms.u_median,1),o.uniform2f(u.gate.uniforms.u_res,s,c),o.uniform1f(u.gate.uniforms.u_threshold,n);let e=Z(a),t=a.options;o.uniform1f(u.gate.uniforms.u_levels,e?t?.levels??256:256)},d);let m=B(l,s,c);if(m){let e=Z(a),t=e?m:v(m,s,c,a);if(t)return w(`Despeckle`,`WebGL2`,`r=${r} thresh=${n}${e?``:`+palettePass`}`),t}}}N(`Despeckle`,!1,`fallback JS`);let l=f(e,!1),u=e.getContext(`2d`),d=l.getContext(`2d`);if(!u||!d)return e;let p=u.getImageData(0,0,s,c).data,m=new Uint8ClampedArray(p.length),h=[],g=[],_=[];for(let e=0;e<c;e++)for(let t=0;t<s;t++){let l=W(t,e,s);h.length=0,g.length=0,_.length=0;for(let n=-r;n<=r;n++){let i=Math.max(0,Math.min(c-1,e+n));for(let e=-r;e<=r;e++){let n=Math.max(0,Math.min(s-1,t+e)),r=W(n,i,s);h.push(p[r]),g.push(p[r+1]),_.push(p[r+2])}}let u=Sc(p[l],xc(h),n),d=Sc(p[l+1],xc(g),n),f=Sc(p[l+2],xc(_),n),v=o(a,b(Math.round(u),Math.round(d),Math.round(f),p[l+3]),a.options,!1);i(m,l,v[0],v[1],v[2],p[l+3])}return d.putImageData(new ImageData(m,s,c),0,0),l},optionTypes:el,options:tl,defaults:tl});const il={scale:{type:G,range:[1,1e4],step:10,default:1e3,desc:`Brightness scale`},rMin:{type:G,range:[.1,10],step:.1,default:.5,desc:`Minimum radius sampled (px)`},rMax:{type:G,range:[10,1024],step:1,default:256,desc:`Maximum radius sampled (px)`},fullTurn:{type:I,default:!1,desc:`Show full 2π instead of π (redundant for real images but useful for complex sources)`},palette:{type:J,default:d}},al={scale:il.scale.default,rMin:il.rMin.default,rMax:il.rMax.default,fullTurn:il.fullTurn.default,palette:{...il.palette.default,options:{levels:256}}};let ol=null;u(()=>{ol=null});var sl=V({name:`FFT Log-Polar`,func:(e,t=al)=>{let{scale:n,rMin:r,rMax:i,fullTurn:a,palette:o}=t,s=e.width,c=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:l,canvas:u}=t,d=(e=>ol||={plot:H(e,`#version 300 es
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
`,[`u_fft`,`u_padRes`,`u_outRes`,`u_scale`,`u_rMin`,`u_rMax`,`u_mirror`,`u_levels`])})(l),f=z(l);X(u,s,c);let p=L(l,`fftLogPolar:source`,s,c);P(l,p,e);let m=at(l,p,s,c);if(m){K(l,null,s,c,d.plot,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,m.tex),l.uniform1i(d.plot.uniforms.u_fft,0),l.uniform2f(d.plot.uniforms.u_padRes,m.paddedW,m.paddedH),l.uniform2f(d.plot.uniforms.u_outRes,s,c),l.uniform1f(d.plot.uniforms.u_scale,n),l.uniform1f(d.plot.uniforms.u_rMin,r),l.uniform1f(d.plot.uniforms.u_rMax,Math.min(i,Math.min(m.paddedW,m.paddedH)*.5)),l.uniform1i(d.plot.uniforms.u_mirror,+!!a);let e=Z(o),t=o.options,u=e?t?.levels??256:256;l.uniform1f(d.plot.uniforms.u_levels,u)},f);let e=B(u,s,c);if(e){let t=Z(o),a=t?e:v(e,s,c,o);if(a)return w(`FFT Log-Polar`,`WebGL2`,`scale=${n} r=[${r}, ${i}]${t?``:`+palettePass`}`),a}}}}return N(`FFT Log-Polar`,!1,`needs WebGL2 + EXT_color_buffer_float`),f(e,!0)},optionTypes:il,options:al,defaults:al,description:`Log-polar remap of the FFT magnitude. Rotations → horizontal shifts, scaling → vertical shifts (rotation/scale-invariant up to translation)`,noWASM:`Needs GPU 2D FFT.`});const cl=[{displayName:`Orphan Pixel Cleanup`,filter:oe,category:`Archived`,description:`Merge small isolated islands into neighboring colors`},{displayName:`Tile Palette Restriction`,filter:En,category:`Archived`,description:`Limit the colors available within each tile`},{displayName:`Motion Brush`,filter:an,category:`Archived`,description:`Layer strokes where the picture moves`},{displayName:`Atkinson (Macintosh II color test)`,category:`Archived`,description:`Atkinson dithering with the original Macintosh II 16-color palette`,filter:{...bi,options:{palette:{...ie,options:{colors:xt.MAC2}}}}},{displayName:`Atkinson (Mondrian)`,category:`Archived`,description:`Atkinson dithering with Mondrian's 5-color De Stijl palette`,filter:{...bi,options:{palette:{...ie,options:{colors:xt.MONDRIAN}}}}},{displayName:`Floyd-Steinberg (CGA test)`,category:`Archived`,description:`Floyd-Steinberg with the 16-color CGA palette`,filter:{...hi,options:{palette:{...ie,options:{colors:xt.CGA}}}}},{displayName:`Floyd-Steinberg (Synthwave)`,category:`Archived`,description:`Floyd-Steinberg with a neon synthwave/outrun palette`,filter:{...hi,options:{palette:{...ie,options:{colors:xt.SYNTHWAVE}}}}},{displayName:`Floyd-Steinberg (Vaporwave test)`,category:`Archived`,description:`Floyd-Steinberg with a pastel vaporwave palette`,filter:{...hi,options:{palette:{...ie,options:{colors:xt.VAPORWAVE}}}}},{displayName:`N-Candidate (Knoll)`,category:`Archived`,description:`Thomas Knoll's pattern dither, as used in Photoshop — each candidate compensates for the previous one's error`,filter:{...Sa,options:{...Sa.options,algo:da.KNOLL}}},{displayName:`N-Candidate (Yliluoma 2)`,category:`Archived`,description:`Joel Yliluoma's 2011 algorithm #2 as originally published — fraction sweep with a luma-weighted color difference`,filter:{...Sa,options:{...Sa.options,algo:da.EMA_SWEEP,lumaWeighted:!0}}},{displayName:`N-Candidate (EMA-Constant)`,category:`Archived`,description:`Simplified Yliluoma with a fixed 0.3 mixing factor — lighter dithering, the cheapest of the family`,filter:{...Sa,options:{...Sa.options,algo:da.EMA_CONSTANT}}},{displayName:`N-Candidate (CGA, luma-weighted)`,category:`Archived`,description:`N-candidate dithering to the CGA 16-color palette, desaturated first so the match favors green and bright tones`,filter:{...Sa,options:{...Sa.options,colorspace:fa.LIQ,palette:{...ie,options:{colors:xt.CGA}}}}},{displayName:`Ordered (Blue Noise 1-bit)`,category:`Archived`,description:`Organic 1-bit ordered dithering with a void-and-cluster blue-noise threshold map`,filter:{...ps,options:{...ps.options,thresholdMap:So,thresholdPolarity:ts.SHADOW,palette:{...d,options:{levels:2}}}}},{displayName:`Ordered (Bayer Subject)`,category:`Archived`,description:`High-structure 1-bit Bayer dither intended for edges, figures, and foreground emphasis`,filter:{...ps,options:{...ps.options,thresholdMap:co,thresholdPolarity:ts.CLASSIC,palette:{...d,options:{levels:2}}}}},{displayName:`Ordered (Amber CRT)`,category:`Archived`,description:`Ordered dithering with 4-shade amber phosphor CRT tones`,filter:{...ps,options:{...ps.options,palette:{...ie,options:{colors:xt.PHOSPHOR_AMBER}}}}},{displayName:`Ordered (Cream Detective)`,category:`Archived`,description:`Cream-and-black 1-bit ordered dithering for monochrome mystery-game art`,filter:{...ps,options:{...ps.options,thresholdMap:So,thresholdPolarity:ts.SHADOW,palette:{...ie,options:{colors:[[22,18,16,255],[236,218,176,255]]}}}}},{displayName:`Ordered (Fallwell Greenboy)`,category:`Archived`,description:`Ordered dithering with a muted green Gameboy-style palette`,filter:{...ps,options:{...ps.options,palette:{...ie,options:{colors:xt.FALLWELL_GREENBOY}}}}},{displayName:`Ordered (Gameboy)`,category:`Archived`,description:`Ordered dithering with the 4-shade Gameboy green palette`,filter:{...ps,options:{...ps.options,palette:{...ie,options:{colors:xt.GAMEBOY}}}}},{displayName:`Ordered (PICO-8)`,category:`Archived`,description:`Ordered dithering with the PICO-8 fantasy console 16-color palette`,filter:{...ps,options:{...ps.options,palette:{...ie,options:{colors:xt.PICO8}}}}},{displayName:`Ordered (Windows 16-color)`,category:`Archived`,description:`4x4 Bayer ordered dithering with the classic Windows 16-color palette`,filter:{...ps,options:{...ps.options,thresholdMap:so,palette:{...ie,options:{colors:xt.CGA}}}}},{displayName:`Ordered (White Noise 1-bit)`,category:`Archived`,description:`Deterministic white-noise threshold dithering — noisy but shader-friendly and repeatable`,filter:{...ps,options:{...ps.options,thresholdMap:Co,thresholdPolarity:ts.CLASSIC,palette:{...d,options:{levels:2}}}}},{displayName:`Color Pop`,filter:cc,category:`Archived`,description:`Preserve one hue family while muting the rest toward monochrome`},{displayName:`Watercolor bleed`,filter:fc,category:`Archived`,description:`Stylized eight-neighbor pigment diffusion with edge deposition and multiscale paper fibers`},{displayName:`Woodcut (Ukiyo-e)`,category:`Archived`,description:`Woodcut with Japanese woodblock print colors — sumi ink on cream paper`,filter:{...rc,options:{...rc.options,inkColor:xt.UKIYO_E[0].slice(0,3),paperColor:xt.UKIYO_E[6].slice(0,3)}}},{displayName:`Despeckle`,filter:rl,category:`Archived`,description:`Adaptive noise removal — smooths noisy areas while preserving structured detail`},{displayName:`FFT Log-Polar`,filter:sl,category:`Archived`,description:`Log-polar remap of the FFT magnitude — rotation/scale invariance up to translation`}];let ll=null;const ul=(e,t,n,r,i,a,o,s)=>{let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>ll||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_threshold`,`u_linearize`])})(l),f=z(l);X(u,t,n);let p=L(l,`binarize:source`,t,n);return P(l,p,e),K(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform4f(d.prog.uniforms.u_threshold,r/255,i/255,a/255,o/255),l.uniform1i(d.prog.uniforms.u_linearize,+!!s)},f),B(u,t,n)},dl={thresholdR:{type:G,range:[0,255],step:.5,default:127.5,desc:`Red channel threshold for black/white split`},thresholdG:{type:G,range:[0,255],step:.5,default:127.5,desc:`Green channel threshold for black/white split`},thresholdB:{type:G,range:[0,255],step:.5,default:127.5,desc:`Blue channel threshold for black/white split`},thresholdA:{type:G,range:[0,255],step:.5,default:0,desc:`Alpha channel threshold for black/white split`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},fl={thresholdR:dl.thresholdR.default,thresholdG:dl.thresholdG.default,thresholdB:dl.thresholdB.default,thresholdA:dl.thresholdA.default,palette:dl.palette.default};var pl=V({name:`Binarize`,func:(e,t=fl)=>{let n=(e,t)=>e>t?255:0,{thresholdR:r,thresholdG:a,thresholdB:o,thresholdA:s,palette:c}=t,l=e.width,u=e.height;if(t._webglAcceleration!==!1&&q()){let n=ul(e,l,u,r,a,o,s,!!t._linearize);if(n){let e=Z(c),i=e?n:v(n,l,u,c);if(i)return w(`Binarize`,`WebGL2`,`thresholds=${r}/${a}/${o}/${s}${e?``:`+palettePass`}${t._linearize?` linear`:``}`),i}}let d=f(e,!1),p=e.getContext(`2d`),m=d.getContext(`2d`);if(!p||!m)return e;let h=p.getImageData(0,0,l,u).data;if(t._linearize){let t=he(h),n=(e,t)=>+(e>t/255);for(let l=0;l<e.width;l+=1)for(let u=0;u<e.height;u+=1){let d=W(l,u,e.width),f=[n(t[d],r),n(t[d+1],a),n(t[d+2],o),n(t[d+3],s)],p=_(c,f,c.options);i(t,d,p[0],p[1],p[2],p[3])}ne(t,h)}else for(let t=0;t<e.width;t+=1)for(let l=0;l<e.height;l+=1){let u=W(t,l,e.width),d=b(n(h[u],r),n(h[u+1],a),n(h[u+2],o),n(h[u+3],s)),f=ve(c,d,c.options);i(h,u,f[0],f[1],f[2],f[3])}return m.putImageData(new ImageData(h,d.width,d.height),0,0),d},optionTypes:dl,options:fl,defaults:fl});const ml={rOffsetX:{type:G,range:[0,100],default:10,desc:`Red channel horizontal offset`},rOffsetY:{type:G,range:[0,100],default:0,desc:`Red channel vertical offset`},rOpacity:{type:G,range:[0,1],step:.05,default:1,desc:`Red channel opacity`},gOffsetX:{type:G,range:[0,100],default:0,desc:`Green channel horizontal offset`},gOffsetY:{type:G,range:[0,100],default:5,desc:`Green channel vertical offset`},gOpacity:{type:G,range:[0,1],step:.05,default:1,desc:`Green channel opacity`},bOffsetX:{type:G,range:[0,100],default:8,desc:`Blue channel horizontal offset`},bOffsetY:{type:G,range:[0,100],default:4,desc:`Blue channel vertical offset`},bOpacity:{type:G,range:[0,1],step:.05,default:1,desc:`Blue channel opacity`},aOffsetX:{type:G,range:[0,100],default:0,desc:`Alpha channel horizontal offset`},aOffsetY:{type:G,range:[0,100],default:0,desc:`Alpha channel vertical offset`},aOpacity:{type:G,range:[0,1],step:.05,default:1,desc:`Alpha channel opacity`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},hl={rOffsetX:ml.rOffsetX.default,rOffsetY:ml.rOffsetY.default,rOpacity:ml.rOpacity.default,gOffsetX:ml.gOffsetX.default,gOffsetY:ml.gOffsetY.default,gOpacity:ml.gOpacity.default,bOffsetX:ml.bOffsetX.default,bOffsetY:ml.bOffsetY.default,bOpacity:ml.bOpacity.default,aOffsetX:ml.aOffsetX.default,aOffsetY:ml.aOffsetY.default,aOpacity:ml.aOpacity.default,palette:{...ml.palette.default,options:{levels:256}}};let gl=null;var _l=V({name:`Channel separation`,func:(e,t=hl)=>{let{rOffsetX:n,rOffsetY:r,rOpacity:a,gOffsetX:s,gOffsetY:c,gOpacity:l,bOffsetX:u,bOffsetY:d,bOpacity:p,aOffsetX:m,aOffsetY:h,aOpacity:g,palette:_}=t,y=e.width,x=e.height;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:i,canvas:o}=t,f=(e=>gl||={cs:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_rOff`,`u_gOff`,`u_bOff`,`u_aOff`,`u_opacity`])})(i),b=z(i);X(o,y,x);let S=L(i,`channelSeparation:source`,y,x);P(i,S,e),K(i,null,y,x,f.cs,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,S.tex),i.uniform1i(f.cs.uniforms.u_source,0),i.uniform2f(f.cs.uniforms.u_res,y,x),i.uniform2f(f.cs.uniforms.u_rOff,n,r),i.uniform2f(f.cs.uniforms.u_gOff,s,c),i.uniform2f(f.cs.uniforms.u_bOff,u,d),i.uniform2f(f.cs.uniforms.u_aOff,m,h),i.uniform4f(f.cs.uniforms.u_opacity,a,l,p,g)},b);let C=B(o,y,x);if(C){let e=Z(_),t=e?C:v(C,y,x,_);if(t)return w(`Channel separation`,`WebGL2`,e?`direct`:`direct+palettePass`),t}}}N(`Channel separation`,!1,`fallback JS`);let S=f(e,!1),C=e.getContext(`2d`),T=S.getContext(`2d`);if(!C||!T)return e;let E=C.getImageData(0,0,y,x).data,D=new Uint8ClampedArray(E.length),O=(e,t,n)=>e<y&&t<x?E[W(Math.floor(e),Math.floor(t),y)+n]:0;for(let e=0;e<x;e+=1)for(let t=0;t<y;t+=1){let f=b(O(t+n,e+r,0)*a,O(t+s,e+c,1)*l,O(t+u,e+d,2)*p,O(t+m,e+h,3)*g),v=o(_,f,_.options,!1);i(D,W(t,e,y),v[0],v[1],v[2],v[3])}return T.putImageData(new ImageData(D,y,x),0,0),S},options:hl,optionTypes:ml,defaults:hl});let vl=null;const yl=(e,t,n,r,i,a)=>{if(i<1||i>5)return null;let o=Y();if(!o)return null;let{gl:s,canvas:c}=o,l=(e=>vl||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_kWidth`,`u_linearize`,`u_kernel[0]`])})(s),u=z(s),d=/* @__PURE__ */ new Float32Array(25);for(let e=0;e<i;e++)for(let t=0;t<i;t++)d[e*5+t]=r[e]?.[t]??0;X(c,t,n);let f=L(s,`convolve:source`,t,n);return P(s,f,e),K(s,null,t,n,l.prog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,f.tex),s.uniform1i(l.prog.uniforms.u_source,0),s.uniform2f(l.prog.uniforms.u_res,t,n),s.uniform1i(l.prog.uniforms.u_kWidth,i),s.uniform1i(l.prog.uniforms.u_linearize,+!!a);let e=l.prog.uniforms[`u_kernel[0]`];e&&s.uniform1fv(e,d)},u),B(c,t,n)},bl=`SHARPEN_3X3`,xl=`UNSHARP_5X5`,Sl=`GAUSSIAN_3X3`,Cl=`GAUSSIAN_3X3_WEAK`,wl=`GAUSSIAN_5X5`,Tl=`EMBOSS_3X3`,El=`LAPLACIAN_3X3`,eu=`LAPLACIAN_5X5`,tu=`BRIGHTEN_0_5X`,nu=`BRIGHTEN_2X`,ru=`SOBEL_HORIZONTAL`,iu=`SOBEL_VERTICAL`,au=`OUTLINE_3X3`,ou={[bl]:{width:3,matrix:[[0,-1,0],[-1,5,-1],[0,-1,0]]},[xl]:{width:5,matrix:ge([[1,4,6,4,1],[4,16,24,16,4],[6,24,-476,24,6],[4,16,24,16,4],[1,4,6,4,1]],-1/256)},[Sl]:{width:3,matrix:ge([[1,2,1],[2,4,2],[1,2,1]],1/16),separable:{row:[.25,.5,.25],col:[.25,.5,.25]}},[Cl]:{width:3,matrix:ge([[.5,1,.5],[1,10,1],[.5,1,.5]],1/16)},[wl]:{width:5,matrix:ge([[1,4,6,4,1],[4,16,24,16,4],[6,24,36,24,6],[4,16,24,16,4],[1,4,6,4,1]],1/256),separable:{row:[1/16,.25,.375,.25,1/16],col:[1/16,.25,.375,.25,1/16]}},[nu]:{width:1,matrix:[[2]]},[tu]:{width:1,matrix:[[.5]]},[Tl]:{width:3,matrix:[[-2,-1,0],[-1,1,1],[0,1,2]]},[El]:{width:3,matrix:[[1,1,1],[1,-8,1],[1,1,1]]},[eu]:{width:5,matrix:[[1,1,1,1,1],[1,1,1,1,1],[1,1,-24,1,1],[1,1,1,1,1],[1,1,1,1,1]]},[ru]:{width:3,matrix:[[-1,-2,-1],[0,0,0],[1,2,1]]},[iu]:{width:3,matrix:[[-1,0,1],[-2,0,2],[-1,0,1]]},[au]:{width:3,matrix:[[-1,-1,-1],[-1,8,-1],[-1,-1,-1]]}},su={kernel:{type:R,options:[{name:`Sharpen`,value:bl},{name:`Unsharp mask 5×5`,value:xl},{name:`Brighten 0.5x`,value:tu},{name:`Brighten 2x`,value:nu},{name:`Edge detection (Laplacian 3×3)`,value:El},{name:`Edge detection (Laplacian 5×5)`,value:eu},{name:`Sobel (horizontal)`,value:ru},{name:`Sobel (vertical)`,value:iu},{name:`Gaussian blur 3×3`,value:Sl},{name:`Gaussian blur 3×3 (weak)`,value:Cl},{name:`Gaussian blur 5×5`,value:wl},{name:`Emboss 3×3`,value:Tl},{name:`Outline`,value:au}],default:Sl,desc:`Convolution kernel — blur, sharpen, edge detect, emboss`},strength:{type:G,range:[-10,10],step:.1,default:1,desc:`Multiplier for the kernel — negative values invert the effect`}},cu={kernel:su.kernel.default,strength:su.strength.default};var lu=V({name:`Convolve`,func:(e,t=cu)=>{let n=ou[String(t.kernel)],r=ge(n.matrix,t.strength),a=e.width,o=e.height;if(q()&&t._webglAcceleration!==!1){let i=yl(e,a,o,r,n.width,!!t._linearize);if(i){let e=t._linearize?`linear`:`sRGB`;return w(`Convolve`,`WebGL2`,`${t.kernel} ${n.width}x${n.width} strength=${t.strength} ${e}`),i}}let s=f(e,!1),c=e.getContext(`2d`),l=s.getContext(`2d`);if(!c||!l)return e;let u=c.getImageData(0,0,e.width,e.height).data,d=Math.floor(n.width/2),p=`separable`in n?n.separable:void 0;if(p){let e=p.row.map(e=>e*t.strength),n=p.col,r=e.length,c=(t,n)=>{for(let i=0;i<o;i++){let o=a*i;for(let i=0;i<d;i++){let a=0,s=0,c=0;for(let n=0;n<r;n++){let r=(Math.max(0,i+n-d)+o)*4;a+=t[r]*e[n],s+=t[r+1]*e[n],c+=t[r+2]*e[n]}let l=(i+o)*4;n[l]=a,n[l+1]=s,n[l+2]=c,n[l+3]=t[l+3]}for(let i=d;i<a-d;i++){let a=0,s=0,c=0;for(let n=0;n<r;n++){let r=(i+n-d+o)*4;a+=t[r]*e[n],s+=t[r+1]*e[n],c+=t[r+2]*e[n]}let l=(i+o)*4;n[l]=a,n[l+1]=s,n[l+2]=c,n[l+3]=t[l+3]}for(let i=Math.max(d,a-d);i<a;i++){let s=0,c=0,l=0;for(let n=0;n<r;n++){let r=(Math.min(a-1,i+n-d)+o)*4;s+=t[r]*e[n],c+=t[r+1]*e[n],l+=t[r+2]*e[n]}let u=(i+o)*4;n[u]=s,n[u+1]=c,n[u+2]=l,n[u+3]=t[u+3]}}},f=(e,t,s)=>{for(let o=0;o<d;o++)for(let c=0;c<a;c++){let l=0,u=0,f=0;for(let t=0;t<r;t++){let r=Math.max(0,o+t-d),i=(c+a*r)*4;l+=e[i]*n[t],u+=e[i+1]*n[t],f+=e[i+2]*n[t]}let p=(c+a*o)*4;s?i(t,p,l,u,f,e[p+3]):(t[p]=l,t[p+1]=u,t[p+2]=f,t[p+3]=e[p+3])}for(let c=d;c<o-d;c++)for(let o=0;o<a;o++){let l=0,u=0,f=0;for(let t=0;t<r;t++){let r=(o+a*(c+t-d))*4;l+=e[r]*n[t],u+=e[r+1]*n[t],f+=e[r+2]*n[t]}let p=(o+a*c)*4;s?i(t,p,l,u,f,e[p+3]):(t[p]=l,t[p+1]=u,t[p+2]=f,t[p+3]=e[p+3])}for(let c=Math.max(d,o-d);c<o;c++)for(let l=0;l<a;l++){let u=0,f=0,p=0;for(let t=0;t<r;t++){let r=Math.min(o-1,c+t-d),i=(l+a*r)*4;u+=e[i]*n[t],f+=e[i+1]*n[t],p+=e[i+2]*n[t]}let m=(l+a*c)*4;s?i(t,m,u,f,p,e[m+3]):(t[m]=u,t[m+1]=f,t[m+2]=p,t[m+3]=e[m+3])}};if(t._linearize){let e=he(u),t=new Float32Array(e.length),n=new Float32Array(e.length);c(e,t),f(t,n,!1);let r=new Uint8ClampedArray(u.length);ne(n,r),l.putImageData(new ImageData(r,a,o),0,0)}else{let e=new Float32Array(u.length),t=new Uint8ClampedArray(u.length);c(u,e),f(e,t,!0),l.putImageData(new ImageData(t,a,o),0,0)}return s}if(t._linearize){let t=he(u),c=new Float32Array(t.length);for(let s=0;s<e.height;s+=1)for(let e=0;e<a;e+=1){let l=0,u=0,f=0;for(let i=0;i<n.width;i+=1)for(let c=0;c<n.width;c+=1){let n=r[i][c]||0;if(n===0)continue;let p=(Math.min(a-1,Math.max(0,e+c-d))+a*Math.min(o-1,Math.max(0,s+i-d)))*4;l+=(t[p]||0)*n,u+=(t[p+1]||0)*n,f+=(t[p+2]||0)*n}let p=(e+a*s)*4;i(c,p,l,u,f,t[p+3])}let f=new Uint8ClampedArray(u.length);ne(c,f),l.putImageData(new ImageData(f,s.width,s.height),0,0)}else{let t=new Uint8ClampedArray(u.length);for(let s=0;s<e.height;s+=1)for(let e=0;e<a;e+=1){let c=0,l=0,f=0;for(let t=0;t<n.width;t+=1)for(let i=0;i<n.width;i+=1){let n=r[t][i]||0;if(n===0)continue;let p=(Math.min(a-1,Math.max(0,e+i-d))+a*Math.min(o-1,Math.max(0,s+t-d)))*4;c+=(u[p]||0)*n,l+=(u[p+1]||0)*n,f+=(u[p+2]||0)*n}let p=(e+a*s)*4;i(t,p,c,l,f,u[p+3])}l.putImageData(new ImageData(t,s.width,s.height),0,0)}return s},options:cu,optionTypes:su,defaults:cu});const uu=(e,t)=>{let n=Number(e);return Math.max(1,Math.min(30,Number.isFinite(n)?n:t))},du={mode:{type:R,options:[{name:`320 lines / 10 fps`,value:`320_10`},{name:`1280 lines / 0.625 fps`,value:`1280_0625`}],default:`320_10`,desc:`Apollo camera scan mode from the NASA scan-converter design`},bandwidth:{type:G,range:[.1,.8],step:.01,default:.5,desc:`Slow-scan video bandwidth in MHz; nominal Apollo bandwidth is 0.5 MHz`},phosphorPersistence:{type:G,range:[0,1],step:.01,default:.62,desc:`High-persistence kinescope retention in the RCA converter`},vidiconLag:{type:G,range:[0,1],step:.01,default:.34,desc:`TK-22 vidicon target lag during optical recapture`},vidiconBloom:{type:G,range:[0,1],step:.01,default:.24,desc:`Highlight blooming in the vidicon recapture stage`},discHold:{type:I,default:!0,desc:`Hold the magnetic-disc field until the next slow-scan picture arrives`},interlace:{type:I,default:!0,desc:`Convert to 525-line, 60-field interlaced output`},rfNoise:{type:G,range:[0,1],step:.01,default:.08,desc:`RF link and analogue tape noise`},syncError:{type:G,range:[0,1],step:.01,default:.08,desc:`Pulse/tone synchronizer timing and tape wow/flutter error`},randomSeed:{type:G,range:[0,9999],step:1,default:11,desc:`Deterministic RF and timing fault seed`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:30,desc:`Ground-converter preview frame rate`},animate:{type:F,label:`Animate`,toggle:!0,desc:`Advance the slow raster, field conversion and frame hold`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,uu(r.animSpeed,30))}},palette:{type:J,default:d,desc:`Optional output palette quantization`}},fu={mode:du.mode.default,bandwidth:du.bandwidth.default,phosphorPersistence:du.phosphorPersistence.default,vidiconLag:du.vidiconLag.default,vidiconBloom:du.vidiconBloom.default,discHold:du.discHold.default,interlace:du.interlace.default,rfNoise:du.rfNoise.default,syncError:du.syncError.default,randomSeed:du.randomSeed.default,animSpeed:du.animSpeed.default,palette:{...du.palette.default,options:{levels:256}}};let pu=null;const mu=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},hu=(e,t,n)=>{let r=String(e)===`1280_0625`,i=mu(t,fu.animSpeed,1,30),a=Math.floor(mu(n,0,0,2**53-1)),o=r?5:10,s=r?8:1,c=a*o/(i*s),l=Math.floor(c+1e-12),u=c-l,d=u<1e-10?0:Math.min(1,Math.max(0,u)),f=Math.max(0,a-1)*o/(i*s),p=Math.floor(f+1e-12);return{pictureIndex:l,picturePhase:d,newPicture:a===0||l!==p}};var gu=V({history:{prevOutput:!0},name:`Apollo Slow-Scan TV`,func:(e,t=fu)=>{let n=e.width,r=e.height;if(n<1||r<1)return e;let i=Y();if(!i)return mn(n,r);let{gl:a,canvas:o}=i,s=(e=>pu||=H(e,`#version 300 es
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
`,[`u_source`,`u_history`,`u_res`,`u_haveHistory`,`u_virtualLines`,`u_bandwidth`,`u_persistence`,`u_vidiconLag`,`u_bloom`,`u_hold`,`u_interlace`,`u_frame`,`u_picturePhase`,`u_pictureIndex`,`u_newPicture`,`u_noise`,`u_syncError`,`u_seed`]))(a),c=z(a);X(o,n,r);let l=L(a,`apolloSstv:source`,n,r);P(a,l,e);let u=L(a,`apolloSstv:history`,n,r),d=t._prevOutput??null,f=Math.floor(mu(t._frameIndex,0,0,2**53-1)),p=f>0&&d instanceof Uint8ClampedArray&&d.length===n*r*4;p&&(a.bindTexture(a.TEXTURE_2D,u.tex),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!0),a.texSubImage2D(a.TEXTURE_2D,0,0,0,n,r,a.RGBA,a.UNSIGNED_BYTE,d));let m=String(t.mode)===`1280_0625`,h=hu(t.mode,t.animSpeed,f),g=mu(t.bandwidth,fu.bandwidth,.1,.8),_=mu(t.phosphorPersistence,fu.phosphorPersistence,0,1),y=mu(t.vidiconLag,fu.vidiconLag,0,1),b=mu(t.vidiconBloom,fu.vidiconBloom,0,1),x=mu(t.rfNoise,fu.rfNoise,0,1),S=mu(t.syncError,fu.syncError,0,1),C=mu(t.randomSeed,fu.randomSeed,0,9999);K(a,null,n,r,s,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.tex),a.uniform1i(s.uniforms.u_source,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,p?u.tex:l.tex),a.uniform1i(s.uniforms.u_history,1),a.uniform2f(s.uniforms.u_res,n,r),a.uniform1f(s.uniforms.u_haveHistory,+!!p),a.uniform1f(s.uniforms.u_virtualLines,m?1280:320),a.uniform1f(s.uniforms.u_bandwidth,g),a.uniform1f(s.uniforms.u_persistence,_),a.uniform1f(s.uniforms.u_vidiconLag,y),a.uniform1f(s.uniforms.u_bloom,b),a.uniform1f(s.uniforms.u_hold,t.discHold===!1?0:1),a.uniform1f(s.uniforms.u_interlace,t.interlace===!1?0:1),a.uniform1f(s.uniforms.u_frame,f),a.uniform1f(s.uniforms.u_picturePhase,h.picturePhase),a.uniform1f(s.uniforms.u_pictureIndex,h.pictureIndex),a.uniform1f(s.uniforms.u_newPicture,+!!h.newPicture),a.uniform1f(s.uniforms.u_noise,x),a.uniform1f(s.uniforms.u_syncError,S),a.uniform1f(s.uniforms.u_seed,C)},c);let T=B(o,n,r);if(!T)return mn(n,r);let E=t.palette??fu.palette,D=Z(E),O=D?T:v(T,n,r,E);return w(`Apollo Slow-Scan TV`,`WebGL2`,`${m?`1280/0.625`:`320/10`} NASA converter${D?``:`+palettePass`}`),O??T},optionTypes:du,options:fu,defaults:fu,description:`Apollo slow-scan camera and RCA kinescope/vidicon magnetic-disc ground conversion`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0});const _u=`AUTO`,vu=`PURPLE_GREEN`,yu=`BLUE_ORANGE`,bu=`COLOR`,xu=`GREEN`,Su=`MONO`,Cu={threshold:{type:G,range:[0,1],step:.01,default:.5,desc:`Luminance threshold that sets each 280×192 HGR picture element`},dither:{type:G,range:[0,1],step:.01,default:.42,desc:`Ordered pre-dither used when converting continuous-tone images into the one-bit HGR dot stream`},phase:{type:R,options:[{name:`Automatic per 7-dot byte`,value:_u},{name:`Purple / green`,value:vu},{name:`Blue / orange`,value:yu}],default:_u,desc:`HGR byte bit 7 delays its seven data dots by half a color-clock, selecting the complementary artifact pair`},monitor:{type:R,options:[{name:`NTSC color`,value:bu},{name:`Apple green monitor`,value:xu},{name:`Monochrome`,value:Su}],default:bu,desc:`Display decoder: NTSC artifact color or the common monochrome monitor alternatives`},colorBleed:{type:G,range:[0,.5],step:.01,default:.08,desc:`Horizontal NTSC color-bandwidth blend after exact HGR dot decoding`}},wu={threshold:Cu.threshold.default,dither:Cu.dither.default,phase:Cu.phase.default,monitor:Cu.monitor.default,colorBleed:Cu.colorBleed.default},Tu=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))};var Eu=V({name:`Apple II HGR`,func:(e,t=wu)=>{let n=t.phase===vu?1:t.phase===yu?2:0,r=t.monitor===xu?1:t.monitor===Su?2:0,i=x({source:e,width:e.width,height:e.height,key:`apple-ii-hgr:v1`,fragmentShader:`#version 300 es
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
`,uniformNames:[`u_threshold`,`u_dither`,`u_phaseMode`,`u_monitor`,`u_bleed`],setUniforms:(e,i)=>{e.uniform1f(i.u_threshold,Tu(t.threshold,wu.threshold,0,1)),e.uniform1f(i.u_dither,Tu(t.dither,wu.dither,0,1)),e.uniform1i(i.u_phaseMode,n),e.uniform1i(i.u_monitor,r),e.uniform1f(i.u_bleed,Tu(t.colorBleed,wu.colorBleed,0,.5))}});return i?(w(`Apple II HGR`,`WebGL2`,`280x192 seven-dot bytes + NTSC half-dot phase`),i):e},optionTypes:Cu,defaults:wu,options:wu,description:`Apple II high-resolution bitmap decoded through its phase-dependent NTSC artifact-color rules`,requiresGL:!0});const ed=(e,t)=>{let n=Number.isFinite(e)?Math.max(0,Math.floor(e)):0,r=Math.max(1,Math.round((Number.isFinite(t)?Math.max(1,Math.min(60,t)):50)*16/50));return Math.floor(n/r)%2},td={DIRECT:0,BLUE:1,RED:2,GREEN:3},nd=e=>(e&15)*17,rd=(e,t,n)=>nd(Math.round((e[t*4+n]??0)/17)),id=(e,t)=>{let n=new Uint8ClampedArray(e.length*4),r=rd(t,0,0),i=rd(t,0,1),a=rd(t,0,2);for(let o=0;o<e.length;o++){let s=e[o]??0,c=s>>>4&3,l=s&15;c===td.DIRECT?(r=rd(t,l,0),i=rd(t,l,1),a=rd(t,l,2)):c===td.BLUE?a=nd(l):c===td.RED?r=nd(l):i=nd(l),n[o*4]=r,n[o*4+1]=i,n[o*4+2]=a,n[o*4+3]=255}return n},ad=(e,t)=>{let n=Math.floor(e.length/3),r=new Uint8Array(n),i=Uint8Array.from({length:48},(e,n)=>rd(t,Math.floor(n/3),n%3)),a=i[0],o=i[1],s=i[2];for(let t=0;t<n;t++){let n=t*3,c=e[n],l=e[n+1],u=e[n+2],d=1/0,f=0;for(let e=0;e<16;e++){let t=c-i[e*3],n=l-i[e*3+1],r=u-i[e*3+2],a=t*t+n*n+r*r;a<d&&(d=a,f=e)}let p=td.DIRECT<<4|f,m=Math.round(c/17),h=Math.round(l/17),g=Math.round(u/17),_=e=>e*e,v=_(c-a),y=_(l-o),b=_(u-s),x=v+y+_(u-nd(g)),S=_(c-nd(m))+y+b,C=v+_(l-nd(h))+b;x<d&&(d=x,p=td.BLUE<<4|g),S<d&&(d=S,p=td.RED<<4|m),C<d&&(p=td.GREEN<<4|h),r[t]=p;let w=p>>>4;w===td.DIRECT?(a=i[f*3],o=i[f*3+1],s=i[f*3+2]):w===td.BLUE?s=nd(g):w===td.RED?a=nd(m):o=nd(h)}return{codes:r,output:id(r,t)}},od=(e,t)=>{let n=Number.isFinite(e)?Math.max(0,Math.floor(e)):0,r=Number.isFinite(t)?Math.max(1,Math.min(60,t)):30,i=Math.floor(n*15/r),a=Math.floor(Math.max(0,n-1)*15/r);return{captureIndex:i,newCapture:n===0||i!==a}},sd=`NTSC`,cd=`ADAPTIVE`,ld={standard:{type:R,options:[{name:`NTSC 320×200`,value:sd},{name:`PAL 320×256`,value:`PAL`}],default:sd,desc:`Nominal low-resolution Amiga display geometry used for HAM6 encoding`},paletteMode:{type:R,options:[{name:`Adaptive 16 registers`,value:cd},{name:`OCS demonstration palette`,value:`OCS`}],default:cd,desc:`Six-plane HAM reserves direct opcodes for 16 base color registers; adaptive mode derives them from the image`},paletteIterations:{type:G,range:[1,12],step:1,default:6,desc:`Deterministic clustering passes used to fill the 16 direct-color registers`}},ud={standard:ld.standard.default,paletteMode:ld.paletteMode.default,paletteIterations:ld.paletteIterations.default},dd=[0,4095,90,3968,143,192,3840,221,111,160,1544,3120,1911,2730,3549,1092],fd=e=>Uint8Array.from(e.flatMap(e=>[(e>>>8&15)*17,(e>>>4&15)*17,(e&15)*17,255])),pd=e=>Math.max(0,Math.min(255,Math.round(e/17)*17)),md=(e,t=6)=>{let n=Math.floor(e.length/4);if(n<1)return fd(dd);let r=Math.max(1,Math.floor(n/4096)),i=Math.ceil(n/r),a=new Float64Array(i);for(let t=0;t<i;t++){let n=t*r*4,o=e[n]*3+e[n+1]*6+e[n+2];a[t]=o*i+t}a.sort();let o=new Uint8Array(i*3);for(let t=0;t<i;t++){let n=a[t]%i*r*4;o.set(e.subarray(n,n+3),t*3)}let s=Array.from({length:16},(e,t)=>{let n=Math.min(i-1,Math.floor((t+.5)*i/16));return[...o.subarray(n*3,n*3+3)]}),c=Math.max(1,Math.min(12,Math.round(t))),l=/* @__PURE__ */ new Float64Array(48),u=/* @__PURE__ */ new Float64Array(64);for(let e=0;e<c;e++){l.set(s.flat()),u.fill(0);for(let e=0;e<o.length;e+=3){let t=o[e],n=o[e+1],r=o[e+2],i=0,a=1/0;for(let e=0;e<16;e++){let o=t-l[e*3],s=n-l[e*3+1],c=r-l[e*3+2],u=o*o+s*s+c*c;u<a&&(a=u,i=e)}u[i*4]+=t,u[i*4+1]+=n,u[i*4+2]+=r,u[i*4+3]+=1}for(let e=0;e<16;e++){let[t,n,r,i]=u.subarray(e*4,e*4+4);i>0&&(s[e]=[t/i,n/i,r/i])}}return s.sort((e,t)=>e[0]*3+e[1]*6+e[2]-(t[0]*3+t[1]*6+t[2])),Uint8Array.from(s.flatMap(e=>[pd(e[0]),pd(e[1]),pd(e[2]),255]))};var hd=V({name:`Amiga HAM6`,func:(e,t=ud)=>{if(e.width<1||e.height<1)return e;let n=t.standard===`PAL`?256:200,r=s(320,n),i=r.getContext(`2d`,{willReadFrequently:!0});if(!i)return ce(r),e;i.imageSmoothingEnabled=!0,i.drawImage(e,0,0,320,n);let a=i.getImageData(0,0,320,n),o=Math.max(1,Math.min(12,Math.round(Number(t.paletteIterations)||ud.paletteIterations))),c=t.paletteMode===`OCS`?fd(dd):md(a.data,o),l=/* @__PURE__ */ new Uint8Array(960);for(let e=0;e<n;e++){for(let t=0;t<320;t++){let n=(e*320+t)*4,r=t*3;l[r]=a.data[n]??0,l[r+1]=a.data[n+1]??0,l[r+2]=a.data[n+2]??0}let t=ad(l,c);a.data.set(t.output,e*320*4)}i.putImageData(a,0,0);let u=f(e,!1),d=u.getContext(`2d`);return d?(d.imageSmoothingEnabled=!1,d.drawImage(r,0,0,u.width,u.height),ce(r),w(`Amiga HAM6`,`JavaScript`,`320x${n} sequential hold-and-modify scanlines`),u):(ce(r),e)},optionTypes:ld,defaults:ud,options:ud,description:`Amiga OCS six-plane hold-and-modify encoding with legal direct, red, green, and blue opcodes`,noGL:`HAM6 output is a left-to-right state machine: each modify opcode changes the color held by the next pixel`});const gd=(e,t)=>Number.isFinite(e)?e:t,_d=(e,t)=>{let n=Math.max(0,Math.floor(gd(e,0))),r=Math.max(1,Math.min(120,gd(t,25)));return Math.floor(n*12.5/r)},vd=(e,t,n)=>{let r=Math.max(1,Math.min(12,Math.round(gd(n,1)))),i=gd(e,0)/r,a=gd(t,0)/r;return{red:{x:-i/3,y:-a/3},green:{x:0,y:0},blue:{x:i/3,y:a/3}}},yd=`AMBER`,bd=`MONO`,xd={originalAspect:{type:I,default:!0,desc:`Present the historical narrow 3:7 portrait picture instead of filling the canvas`},tint:{type:R,options:[{name:`Amber neon`,value:yd},{name:`Red neon`,value:`RED`},{name:`Neutral lamp`,value:bd}],default:yd,desc:`Color of the receiver's modulated neon viewing lamp`},spotSize:{type:G,range:[.25,1.5],step:.05,default:.82,desc:`Diameter of the scanning aperture relative to one raster cell`},bandwidth:{type:G,range:[.15,1],step:.05,default:.55,desc:`Audio-channel video bandwidth; lower values smear detail along each vertical scan`},discWobble:{type:G,range:[0,1.5],step:.05,default:.28,desc:`Nipkow-disc eccentricity measured in scan-column widths`},syncDrift:{type:G,range:[0,2],step:.05,default:.18,desc:`Vertical picture slip caused by imperfect motor synchronization`},flicker:{type:G,range:[0,.6],step:.02,default:.16,desc:`Brightness fluctuation at the fixed 12.5-picture-per-second cadence`},animSpeed:{type:G,rate:!0,range:[13,60],step:1,default:25,desc:`Preview frame rate; the simulated picture cadence remains 12.5 Hz`},animate:{type:F,label:`Animate`,toggle:!0,desc:`Run the mechanical disc, synchronization drift, and neon flicker`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,Number(r.animSpeed)||25)}}},Sd={originalAspect:xd.originalAspect.default,tint:xd.tint.default,spotSize:xd.spotSize.default,bandwidth:xd.bandwidth.default,discWobble:xd.discWobble.default,syncDrift:xd.syncDrift.default,flicker:xd.flicker.default,animSpeed:xd.animSpeed.default},Cd=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))};var wd=V({name:`Baird Televisor`,func:(e,t=Sd)=>{let n=Cd(t.animSpeed,Sd.animSpeed,13,60),r=_d(Number(t._frameIndex),n),i=t.tint===`RED`?1:t.tint===bd?2:0,a=x({source:e,width:e.width,height:e.height,key:`baird-televisor:v2`,fragmentShader:`#version 300 es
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
`,uniformNames:[`u_frame`,`u_spotSize`,`u_bandwidth`,`u_wobble`,`u_syncDrift`,`u_flicker`,`u_originalAspect`,`u_tint`],setUniforms:(e,n)=>{e.uniform1f(n.u_frame,r),e.uniform1f(n.u_spotSize,Cd(t.spotSize,Sd.spotSize,.25,1.5)),e.uniform1f(n.u_bandwidth,Cd(t.bandwidth,Sd.bandwidth,.15,1)),e.uniform1f(n.u_wobble,Cd(t.discWobble,Sd.discWobble,0,1.5)),e.uniform1f(n.u_syncDrift,Cd(t.syncDrift,Sd.syncDrift,0,2)),e.uniform1f(n.u_flicker,Cd(t.flicker,Sd.flicker,0,.6)),e.uniform1i(n.u_originalAspect,t.originalAspect===!1?0:1),e.uniform1i(n.u_tint,i)}});return a?(w(`Baird Televisor`,`WebGL2`,`30 vertical lines at 12.5 pictures/s + neon Nipkow aperture`),a):e},optionTypes:xd,defaults:Sd,options:Sd,description:`Baird/BBC 30-line vertical mechanical television with a Nipkow-disc raster and modulated neon lamp`,requiresGL:!0,temporal:!0,autoAnimate:!0,autoAnimateFps:25});const Td=`COMPOSITE`,Ed=`PALETTE_0`,ef=`PALETTE_1`,tf=`RGBI`,nf={mode:{type:R,options:[{name:`Composite artifact color`,value:Td},{name:`320×200 cyan / magenta`,value:Ed},{name:`320×200 red / green`,value:ef},{name:`RGBI 16-color`,value:tf}],default:Td,desc:`CGA output path: phase-sensitive television composite or legal direct-drive RGBI palettes`},hue:{type:G,range:[-180,180],step:1,default:0,desc:`Composite decoder reference phase; rotates artifact colors without changing the bitstream`},saturation:{type:G,range:[0,2],step:.05,default:1.15,desc:`NTSC chroma-demodulation gain for composite artifact colors`},monitorBandwidth:{type:G,range:[.2,1],step:.05,default:.58,desc:`Television luma/chroma bandwidth; lower values blend more adjacent carrier pixels`},blackLevel:{type:G,range:[-.2,.2],step:.01,default:0,desc:`Composite monitor setup and brightness offset`},scanlineStrength:{type:G,range:[0,.6],step:.02,default:.12,desc:`Darkening between the 200 active CGA raster rows`}},rf={mode:nf.mode.default,hue:nf.hue.default,saturation:nf.saturation.default,monitorBandwidth:nf.monitorBandwidth.default,blackLevel:nf.blackLevel.default,scanlineStrength:nf.scanlineStrength.default},af=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))};var of=V({name:`CGA Composite`,func:(e,t=rf)=>{let n=t.mode===Ed?1:t.mode===ef?2:t.mode===tf?3:0,r=x({source:e,width:e.width,height:e.height,key:`cga-composite:v1`,fragmentShader:`#version 300 es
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
`,uniformNames:[`u_mode`,`u_hue`,`u_saturation`,`u_bandwidth`,`u_blackLevel`,`u_scanlines`],setUniforms:(e,r)=>{e.uniform1i(r.u_mode,n),e.uniform1f(r.u_hue,af(t.hue,rf.hue,-180,180)*Math.PI/180),e.uniform1f(r.u_saturation,af(t.saturation,rf.saturation,0,2)),e.uniform1f(r.u_bandwidth,af(t.monitorBandwidth,rf.monitorBandwidth,.2,1)),e.uniform1f(r.u_blackLevel,af(t.blackLevel,rf.blackLevel,-.2,.2)),e.uniform1f(r.u_scanlines,af(t.scanlineStrength,rf.scanlineStrength,0,.6))}});return r?(w(`CGA Composite`,`WebGL2`,n===0?`640-carrier-pixel NTSC artifact decode`:`legal CGA direct-drive palette`),r):e},optionTypes:nf,defaults:rf,options:rf,description:`IBM CGA graphics through legal RGBI palettes or a phase-sensitive NTSC composite artifact-color decoder`,requiresGL:!0});const sf=`RGBW`,cf={wheel:{type:R,options:[{name:`RGB wheel`,value:`RGB`},{name:`RGBW wheel`,value:sf}],default:`RGB`,desc:`Sequential illumination segments; a white segment raises brightness but dilutes saturation`},colorCycles:{type:G,range:[1,6],step:1,default:2,desc:`RGB sequences per video frame; more cycles reduce visible color breakup`},motionX:{type:G,range:[-40,40],step:.5,default:10,desc:`Horizontal eye, camera, or scene motion during one color sequence, in pixels`},motionY:{type:G,range:[-40,40],step:.5,default:-3,desc:`Vertical eye, camera, or scene motion during one color sequence, in pixels`},breakup:{type:G,range:[0,2],step:.05,default:1,desc:`Visibility of sequential red/green/blue subfield separation`},bitplaneSparkle:{type:G,range:[0,.35],step:.01,default:.035,desc:`Micromirror bit-plane contouring and deterministic temporal sparkle`},lensSoftness:{type:G,range:[0,2.5],step:.1,default:.45,desc:`Projection-lens blur applied across each color subfield`},animSpeed:{type:G,rate:!0,range:[24,120],step:1,default:60,desc:`Preview frame rate used to advance color-wheel and bit-plane phase`},animate:{type:F,label:`Animate`,toggle:!0,desc:`Advance the sequential illumination and micromirror phase`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,Number(r.animSpeed)||60)}}},lf={wheel:cf.wheel.default,colorCycles:cf.colorCycles.default,motionX:cf.motionX.default,motionY:cf.motionY.default,breakup:cf.breakup.default,bitplaneSparkle:cf.bitplaneSparkle.default,lensSoftness:cf.lensSoftness.default,animSpeed:cf.animSpeed.default},uf=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))};var df=V({name:`DLP Color Wheel`,func:(e,t=lf)=>{let n=Math.round(uf(t.colorCycles,lf.colorCycles,1,6)),r=vd(uf(t.motionX,lf.motionX,-40,40),uf(t.motionY,lf.motionY,-40,40),n),i=uf(t._frameIndex,0,0,2**53-1),a=x({source:e,width:e.width,height:e.height,key:`dlp-color-wheel:v1`,fragmentShader:`#version 300 es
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
`,uniformNames:[`u_redOffset`,`u_blueOffset`,`u_breakup`,`u_sparkle`,`u_softness`,`u_phase`,`u_rgbw`],setUniforms:(e,n)=>{e.uniform2f(n.u_redOffset,r.red.x,r.red.y),e.uniform2f(n.u_blueOffset,r.blue.x,r.blue.y),e.uniform1f(n.u_breakup,uf(t.breakup,lf.breakup,0,2)),e.uniform1f(n.u_sparkle,uf(t.bitplaneSparkle,lf.bitplaneSparkle,0,.35)),e.uniform1f(n.u_softness,uf(t.lensSoftness,lf.lensSoftness,0,2.5)),e.uniform1f(n.u_phase,i%256),e.uniform1i(n.u_rgbw,+(t.wheel===sf))}});return a?(w(`DLP Color Wheel`,`WebGL2`,`${n}x ${t.wheel===sf?`RGBW`:`RGB`} sequential illumination`),a):e},optionTypes:cf,defaults:lf,options:lf,description:`Single-chip DLP projection with sequential color fields, motion breakup, micromirror bit planes, and lens softness`,requiresGL:!0,temporal:!0,autoAnimate:!0,autoAnimateFps:60}),ff=vt({name:`Chroma key`,description:`Key out a screen color with feathered alpha and spill suppression`,optionTypes:{keyColor:{type:M,default:[0,255,0,255],desc:`Screen color to remove`},tolerance:{type:G,range:[0,1],step:.005,default:.15,desc:`Distance from the key in chroma`},feather:{type:G,range:[0,.5],step:.005,default:.08,desc:`Soften the matte edge`},spill:{type:G,range:[0,1],step:.01,default:.5,desc:`Reduce the screen tint at the edge`},invert:{type:I,default:!1,desc:`Keep the keyed area instead`}},shader:`vec2 chroma(vec3 c){return (c.rb-lum(c))*vec2(0.635,0.539);}
 vec3 shade(vec2 p){
   vec4 pixel=raw(p);
   float d=distance(chroma(pixel.rgb),chroma(u_keyColor));
   float keep=smoothstep(u_tolerance,u_tolerance+max(0.0001,u_feather),d);
   seen=pixel.a*(u_invert>0.5?1.0-keep:keep);
   vec3 axis=u_keyColor-lum(u_keyColor);
   float tint=max(0.0,dot(pixel.rgb-lum(pixel.rgb),axis))/max(0.0001,dot(axis,axis));
   return pixel.rgb-axis*tint*u_spill*(1.0-keep)*(1.0-u_invert);
 }`});const pf={Wave:`// knob1: Bend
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
}`},mf=new Set(Object.values(pf));function hf(e){return(e instanceof Error?e.message:String(e)).split(`--- src ---`)[0].slice(0,512).replace(/(?:ERROR: *)?\d+:(\d+):/g,`Line $1:`)}const gf={type:G,range:[0,1],step:.01,default:.5,desc:`Shader control from zero to one`},_f={type:G,range:[-180,180],step:1,default:0,desc:`Rotate the selected color in degrees. Map or animate this range to vary its hue.`};function vf(e,t){if(!Array.isArray(e)||e.length<3||!e.every(Number.isFinite)||typeof t!=`number`||!Number.isFinite(t)||!t)return e;let n=t*Math.PI/180,r=Math.cos(n),i=Math.sin(n)/Math.sqrt(3),a=(e[0]+e[1]+e[2])/3,o=t=>Math.round(Math.max(0,Math.min(255,a+r*(e[t]-a)+i*(e[(t+2)%3]-e[(t+1)%3]))));return[o(0),o(1),o(2),e[3]??255]}const yf=`Write vec3 shade(vec2 p) in pixels from the top left. Use src(p), previous(p), noise(p), u_res, u_time in seconds, u_beats, u_bar, u_knob1 to u_knob4 and vec3 u_tint and u_accent. Name a knob with // knob1: Depth or // tint: Sky. Map tintHue or accentHue for color sweeps. Single pass, no loops or directives. Signals use u_ followed by `+yt.join(`, `)+`.`,bf=vt({name:`Custom shader`,description:yf,animated:!0,clock:!0,shader:function(e){if(e.length>16384)throw Error(`Shader exceeds 16384 characters`);e=e.replace(/\r\n?/g,`
`);let t=e.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,e=>e.replace(/[^\n]/g,` `)),n=/[#\\]|\b(for|while|do|discard|uniform|layout)\b/.exec(t);if(n)throw Error(`Line `+t.slice(0,n.index).split(`
`).length+`: no loops, directives, discard or extra uniforms`);let r=/\bvoid\s+mainImage\s*\(/.test(t);return`vec3 previous(vec2 p){return texture(u_flow,clamp(p/u_res,0.0,1.0)).rgb;}
#define u_progress u_knob1
${r?`#define iTime u_time
#define iResolution vec3(u_res,1.0)
#define iChannel0 u_source`:``}
#line 1
${e}
${r?`vec3 shade(vec2 p){vec4 c=vec4(0.); mainImage(c,vec2(p.x,u_res.y-p.y));return c.rgb;}`:``}`},table:(e,t)=>{if(!/\b(previous|u_flow)\b/.test(String(t.shader)))return;let n=t._prevOutput;if(n instanceof Uint8ClampedArray&&n.length===e.width*e.height*4)return{width:e.width,height:e.height,data:new Uint8Array(n.buffer,n.byteOffset,n.length)};let r=e.getContext(`2d`).getImageData(0,0,e.width,e.height).data;return{width:e.width,height:e.height,data:new Uint8Array(r.buffer)}},optionTypes:{shader:{type:ut,default:pf.Wave,desc:yf},knob1:gf,knob2:gf,knob3:gf,knob4:gf,tint:{type:M,default:[255,120,42,255],desc:`First shader color`},tintHue:_f,accent:{type:M,default:[43,174,255,255],desc:`Second shader color`},accentHue:_f}});var xf={...bf,history:{prevOutput:!0},func(e,t=bf.defaults){let n=t.shader??pf.Wave;if(typeof n!=`string`)return e;if(typeof document<`u`&&!mf.has(n))throw Error(`Custom shaders require worker support`);try{return bf.func(e,{...t,shader:n,tint:vf(t.tint??bf.defaults.tint,t.tintHue),accent:vf(t.accent??bf.defaults.accent,t.accentHue)})}catch(e){throw e instanceof Error&&e.message===`Graphics context interrupted`?e:Error(`Custom shader: `+hf(e))}}};const Sf={brightness:{type:G,range:[-255,255],step:1,default:0,desc:`Additive brightness offset applied to all channels`},contrast:{type:G,range:[-40,40],step:.1,default:0,desc:`Contrast adjustment — positive increases, negative decreases`},exposure:{type:G,range:[-4,4],step:.1,default:1,desc:`Exposure multiplier applied before contrast`},gamma:{type:G,range:[-1.5,7.5],step:.1,default:1,desc:`Gamma correction curve (>1 brightens midtones, <1 darkens)`},highPrecision:{type:I,default:!1,label:`High precision`,desc:`Keep floating-point precision through following Brightness/Contrast, Grayscale and RGB Invert steps in one GPU pass. Stops at masks, branches, reduced resolution or palette changes.`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},Cf={highPrecision:!1,brightness:Sf.brightness.default,contrast:Sf.contrast.default,exposure:Sf.exposure.default,gamma:Sf.gamma.default,palette:{...Sf.palette.default,options:{levels:256}}};var wf=V({name:`Brightness/Contrast`,func:(e,t)=>k(e,t??Cf),optionTypes:Sf,options:Cf,defaults:Cf,requiresGL:!0,colorOperation:e=>Z(e.palette)?{kind:`adjust`,brightness:Number(e.brightness??0),contrast:Number(e.contrast??0),gamma:Number(e.gamma??1),exposure:Number(e.exposure??1),highPrecision:e.highPrecision===!0}:void 0});const Tf=vt({name:`Depth Map`,description:`Guesses how near everything is from its outlines, and shows near as bright`,shape:!0,optionTypes:{show:{type:R,options:[{name:`Near is bright`,value:`NEAR`},{name:`Far is bright`,value:`FAR`},{name:`Heat colors`,value:`HEAT`,desc:`From blue for far to yellow for near.`}],default:`NEAR`,desc:`How the depth is drawn`},contrast:{type:G,range:[.5,4],step:.1,default:1.9,desc:`How far apart near and far are`},middle:{type:G,range:[0,1],step:.01,default:.37,desc:`The depth that becomes middle gray`},detail:{type:G,range:[0,1],step:.05,default:.15,desc:`How much of the fine texture stands out as well`},layers:{type:G,range:[0,16],step:1,default:0,desc:`Cuts the depth into this many flat layers, as for paper cut-outs. 0 is smooth`}},shader:`
vec3 shade(vec2 p) {
  float s = max(2.0, min(u_res.x, u_res.y) / 90.0);
  float d = nearAt(p) + u_detail * 0.6 * (lum(src(p)) - lum(area(p, s)));
  d = clamp((d - u_middle) * u_contrast + 0.5, 0.0, 1.0);
  if (u_layers >= 1.5) d = min(floor(d * u_layers), u_layers - 1.0) / (u_layers - 1.0);
  if (u_show < 0.5) return vec3(d);
  if (u_show < 1.5) return vec3(1.0 - d);
  return clamp(vec3(1.6 * d - 0.15 + 0.35 * sin(d * PI), d * d * 1.05, 0.35 + 0.75 * sin(d * PI * 1.3) - 0.5 * d), 0.0, 1.0);
}`});var Ef=V(Tf);const ep=`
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
`,tp=(e,t,n,r)=>{let i=Math.max(1,n-1),a=Math.max(0,Math.min(1,e)),o=Math.min(Math.floor(a*i+1e-4),i-1),s=o/i,c=(o+1)/i;return(r?(vc(a)-vc(s))/(vc(c)-vc(s)):a*i-o)>=t?c:s},np=`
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
    float cost = dot(d, d) + 0.02 * t * (1.0 - t) * len2;
    if (cost < best) { best = cost; secondOut = u_ditherColors[i]; share = t; }
  }
  return share > threshold ? secondOut : firstOut;
}
`,rp=[`u_ditherColors[0]`,`u_ditherCount`],ip=e=>{let t=e?.options?.colors;return Array.isArray(t)&&t.length>0?ue(t,256):null},ap=(e,t,n)=>{if(e.uniform1i(t.u_ditherCount,n?.length??0),!n)return;let r=new Float32Array(n.length*3);n.forEach((e,t)=>{for(let n=0;n<3;n++)r[t*3+n]=(e[n]??0)/255}),e.uniform3fv(t[`u_ditherColors[0]`],r)},op=(e,t,n,r)=>{let i=e=>r?vc(e):e,a=e.map(i),o=n.map(e=>e.slice(0,3).map(e=>i(e/255))),s=e=>e[0]*e[0]+e[1]*e[1]+e[2]*e[2],c=0,l=1/0;o.forEach((e,t)=>{let n=s(a.map((t,n)=>t-e[n]));n<l&&(l=n,c=t)});let u=c,d=0;l=1/0;let f=o[c];return o.forEach((e,t)=>{let n=e.map((e,t)=>e-f[t]),r=s(n);if(r<1e-8)return;let i=n.reduce((e,t,n)=>e+t*(a[n]-f[n]),0),o=Math.max(0,Math.min(1,i/r)),c=s(a.map((e,t)=>e-f[t]-n[t]*o))+.02*o*(1-o)*r;c<l&&(l=c,u=t,d=o)}),n[d>t?u:c]},sp={CONSUMER_525:`CONSUMER_525`,CONSUMER_625:`CONSUMER_625`,ARCADE_240P:`ARCADE_240P`,APERTURE_GRILLE:`APERTURE_GRILLE`,BROADCAST:`BROADCAST`,CUSTOM:`CUSTOM`},cp=Object.freeze({red:1,green:.06,blue:.022}),lp={[sp.CONSUMER_525]:{visibleScanlines:240,interlaced:!0,mask:`HEX_GAP`,overscan:.035,curvature:.1,beamMinSigma:.18,beamMaxSigma:.42,cornerFocus:.12,damperWires:0,phosphorT10Ms:cp},[sp.CONSUMER_625]:{visibleScanlines:288,interlaced:!0,mask:`TILED`,overscan:.035,curvature:.1,beamMinSigma:.18,beamMaxSigma:.42,cornerFocus:.12,damperWires:0,phosphorT10Ms:cp},[sp.ARCADE_240P]:{visibleScanlines:240,interlaced:!1,mask:`TILED`,overscan:.025,curvature:.08,beamMinSigma:.16,beamMaxSigma:.39,cornerFocus:.1,damperWires:0,phosphorT10Ms:cp},[sp.APERTURE_GRILLE]:{visibleScanlines:480,interlaced:!1,mask:`VERTICAL`,overscan:.01,curvature:.025,beamMinSigma:.24,beamMaxSigma:.46,cornerFocus:.06,damperWires:2,phosphorT10Ms:cp},[sp.BROADCAST]:{visibleScanlines:480,interlaced:!0,mask:`LADDER`,overscan:.07,curvature:.045,beamMinSigma:.22,beamMaxSigma:.44,cornerFocus:.055,damperWires:0,phosphorT10Ms:cp},[sp.CUSTOM]:{visibleScanlines:240,interlaced:!1,mask:`HEX_GAP`,overscan:0,curvature:0,beamMinSigma:.18,beamMaxSigma:.42,cornerFocus:0,damperWires:0,phosphorT10Ms:cp}},up=e=>{let t=lp[String(e)]??lp[sp.CUSTOM];return{...t,phosphorT10Ms:{...t.phosphorT10Ms}}},dp=(e,t,n)=>{let r=String(e),i=r===sp.CUSTOM?t:(lp[r]??lp[sp.CUSTOM]).visibleScanlines;return Math.max(1,Math.min(Math.max(1,Math.round(n)),Math.round(Number.isFinite(i)?i:240)))},fp=(e,t,n)=>e===t?n:e,pp=(e,t)=>{if(!Number.isFinite(e)||e<=0)return 0;let n=10**(-(1e3/(Number.isFinite(t)&&t>0?t:60))/e);return n<2**-52?0:n},mp={MANUAL:`MANUAL`,MOTION:`MOTION`,FLOW:`FLOW`,SCENE_CUT:`SCENE_CUT`,LUMA_SPIKE:`LUMA_SPIKE`};let hp=-1/0,gp=-1/0,_p=-1/0,vp=!1,yp=-1/0,bp=mp.MANUAL;const xp=(e,t,n)=>{if(!t||t.length!==e.length)return 0;let r=Math.max(1,e.length/4),i=Math.max(1,Math.floor(r/2048)),a=0,o=0;for(let s=0;s<r;s+=i){let r=s*4;if(n===mp.LUMA_SPIKE||n===mp.SCENE_CUT){let i=(e[r]*.2126+e[r+1]*.7152+e[r+2]*.0722-(t[r]*.2126+t[r+1]*.7152+t[r+2]*.0722))/255;a+=n===mp.SCENE_CUT?Math.abs(i):i}else a+=(Math.abs(e[r]-t[r])+Math.abs(e[r+1]-t[r+1])+Math.abs(e[r+2]-t[r+2]))/765;o+=1}return o>0?a/o:0},Sp=(e,t,n,r,i)=>{if(!t||t.length!==e.length)return 0;let a=Math.max(6,Math.min(20,Math.round(Math.min(n,r)/18)||6)),o=Math.max(2,Math.min(8,Math.round(a*.45))),{vectors:s}=le({current:e,previous:t,width:n,height:r,cellSize:a,stride:a*2,searchRadius:o,mode:ar.LUMA},18,i),c=s.reduce((e,{motionStrength:t,confidence:n})=>e+t*(.35+n*.65),0);return s.length>0?c/s.length:0},Cp=(e,t,n)=>{hp=e,gp=e+t,_p=e+n},wp={intensity:{type:G,range:[.25,2.5],step:.05,default:1,desc:`Overall strength of the degauss pulse envelope`},warp:{type:G,range:[0,2],step:.05,default:1,desc:`Raster bending and ring-wave distortion amount`},misconvergence:{type:G,range:[0,2],step:.05,default:1,desc:`RGB channel separation during the magnetic wobble`},hueShimmer:{type:G,range:[0,2],step:.05,default:1,desc:`Rainbow phosphor mislanding from the changing field`},flash:{type:G,range:[0,2],step:.05,default:.9,desc:`Brightness pulse riding on top of the degauss sweep`},triggerMode:{type:R,options:[{name:`Manual`,value:mp.MANUAL,desc:`Only when you press the button.`},{name:`Motion threshold`,value:mp.MOTION,desc:`When enough changes between frames.`},{name:`Flow`,value:mp.FLOW,desc:`When things move across the picture.`},{name:`Scene cut`,value:mp.SCENE_CUT,desc:`When the picture differs from the last second.`},{name:`Luma spike`,value:mp.LUMA_SPIKE,desc:`When the picture suddenly gets brighter.`}],default:mp.MANUAL,desc:`Choose whether the pulse is manual or auto-triggers from source motion and luminance changes`},triggerThreshold:{type:G,range:[.01,1],step:.01,default:.18,desc:`Minimum sampled source energy required to fire an automatic degauss pulse`},cooldownFrames:{type:G,range:[0,180],step:1,default:36,desc:`Minimum wait after a pulse before auto-triggering again`},duration:{type:G,range:[12,90],step:1,default:45,desc:`Length of the degauss decay in rendered frames`},degauss:{type:F,label:`Degauss`,desc:`Trigger one bounded magnetic degauss pulse`,action:(e,t,n,r)=>{vp=!0,e.triggerBurst(t,Math.max(6,Math.round(r.duration||45)),20)}},palette:{type:J,default:d,desc:`Optional output palette quantization`}},Tp={intensity:wp.intensity.default,warp:wp.warp.default,misconvergence:wp.misconvergence.default,hueShimmer:wp.hueShimmer.default,flash:wp.flash.default,triggerMode:wp.triggerMode.default,triggerThreshold:wp.triggerThreshold.default,cooldownFrames:wp.cooldownFrames.default,duration:wp.duration.default,palette:{...wp.palette.default,options:{levels:256}}},Ep=`#version 300 es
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

${j}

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
`;let em=null;var tm=V({history:{prevInput:!0,ema:!0},name:`CRT Degauss`,func:(e,t=Tp)=>{let{intensity:n=Tp.intensity,warp:r=Tp.warp,misconvergence:i=Tp.misconvergence,hueShimmer:a=Tp.hueShimmer,flash:o=Tp.flash,triggerMode:s=Tp.triggerMode,triggerThreshold:c=Tp.triggerThreshold,cooldownFrames:l=Tp.cooldownFrames,duration:u=Tp.duration,palette:d=Tp.palette}=t,p=Number(t._frameIndex??0),m=!!t._isAnimating,h=t._prevInput??null,g=t._ema??null,_=e.width,y=e.height,b=Math.max(6,Math.round(u||45));if((p<=yp||s!==bp)&&(hp=-1/0,gp=-1/0,_p=-1/0,vp=!1),bp=s,!m&&!vp)return hp=-1/0,gp=-1/0,yp=p,f(e,!0);if(vp)Cp(p,b,Math.round(l||0)),vp=!1;else if(s!==mp.MANUAL&&p>=_p){let n=e.getContext(`2d`);if(n){let e=n.getImageData(0,0,_,y).data,r=s===mp.MOTION||s===mp.FLOW?h:g;(s===mp.FLOW?Sp(e,h,_,y,t._webglAcceleration!==!1):xp(e,r,s))>=c&&Cp(p,b,Math.round(l||0))}}if(yp=p,!(p>=hp&&p<gp))return f(e,!0);let x=Y();if(!x)return mn(_,y);let{gl:S,canvas:C}=x,T=p-hp,E=1-T/Math.max(1,b-1),D=Math.max(0,E*E*n),O=Math.sin(T*1.7)*D*_*.05+Math.sin(T*4.1)*D*E*_*.025,k=Math.cos(T*2.3)*D*y*.035+Math.cos(T*5.7)*D*E*y*.018,ee=1+o*D*(.4+.8*Math.abs(Math.sin(T*.8))),A=d.options,te=d===Tp.palette||d.name===`nearest`,ne=te?A?.levels??256:256,j=(e=>em||=H(e,Ep,[`u_source`,`u_resolution`,`u_age`,`u_envelope`,`u_decay`,`u_warp`,`u_misconvergence`,`u_hueShimmer`,`u_flashAmount`,`u_baseWobble`,`u_paletteLevels`]))(S),M=z(S);X(C,_,y);let re=L(S,`crtDegauss:source`,_,y);P(S,re,e),K(S,null,_,y,j,()=>{S.activeTexture(S.TEXTURE0),S.bindTexture(S.TEXTURE_2D,re.tex),S.uniform1i(j.uniforms.u_source,0),S.uniform2f(j.uniforms.u_resolution,_,y),S.uniform1f(j.uniforms.u_age,T),S.uniform1f(j.uniforms.u_envelope,D),S.uniform1f(j.uniforms.u_decay,E),S.uniform1f(j.uniforms.u_warp,r),S.uniform1f(j.uniforms.u_misconvergence,i),S.uniform1f(j.uniforms.u_hueShimmer,a),S.uniform1f(j.uniforms.u_flashAmount,ee),S.uniform2f(j.uniforms.u_baseWobble,O,k),S.uniform1i(j.uniforms.u_paletteLevels,Math.max(1,Math.min(256,Math.round(ne))))},M);let N=B(C,_,y);if(!N)return mn(_,y);let ie=te||Z(d),ae=ie?N:v(N,_,y,d,t._wasmAcceleration!==!1)||N;return w(`CRT Degauss`,`WebGL2`,`age=${T}/${b}${ie?``:`+palettePass`}`),ae},options:Tp,optionTypes:wp,defaults:Tp,autoAnimate:!0,autoAnimateFps:20,description:`A decaying CRT degauss pulse with raster wobble, RGB mislanding, rainbow shimmer, and a bright magnetic flash`,temporal:!0,requiresGL:!0});const nm=`AXIAL`,rm=`INDEPENDENT`,im={mode:{type:R,options:[{name:`Axial (angle + radial)`,value:nm},{name:`Per-channel`,value:rm}],default:nm,desc:`Aberration model — axial or manual per-channel offsets`},strength:{type:G,range:[0,50],step:.5,default:8,desc:`Overall aberration intensity`},angle:{type:G,range:[-180,180],step:1,default:0,desc:`Direction of color fringing in degrees`},radial:{type:I,default:!0,desc:`Increase fringing toward image edges`},rOffsetX:{type:G,range:[-50,50],step:.5,default:-8,desc:`Red channel horizontal offset`},rOffsetY:{type:G,range:[-50,50],step:.5,default:0,desc:`Red channel vertical offset`},gOffsetX:{type:G,range:[-50,50],step:.5,default:0,desc:`Green channel horizontal offset`},gOffsetY:{type:G,range:[-50,50],step:.5,default:0,desc:`Green channel vertical offset`},bOffsetX:{type:G,range:[-50,50],step:.5,default:8,desc:`Blue channel horizontal offset`},bOffsetY:{type:G,range:[-50,50],step:.5,default:0,desc:`Blue channel vertical offset`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},am={mode:im.mode.default,strength:im.strength.default,angle:im.angle.default,radial:im.radial.default,rOffsetX:im.rOffsetX.default,rOffsetY:im.rOffsetY.default,gOffsetX:im.gOffsetX.default,gOffsetY:im.gOffsetY.default,bOffsetX:im.bOffsetX.default,bOffsetY:im.bOffsetY.default,palette:{...im.palette.default,options:{levels:256}}};let om=null;var sm=V({name:`Chromatic aberration`,func:(e,t=am)=>{let{mode:n,strength:r,angle:a,radial:o,rOffsetX:s,rOffsetY:c,gOffsetX:l,gOffsetY:u,bOffsetX:d,bOffsetY:p,palette:m}=t,h=e.width,g=e.height,_=a*Math.PI/180,y=Math.cos(_),x=Math.sin(_);if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:i,canvas:a}=t,f=(e=>om||={ca:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_mode`,`u_strength`,`u_dx`,`u_dy`,`u_radial`,`u_rOffset`,`u_gOffset`,`u_bOffset`,`u_levels`])})(i),_=z(i);X(a,h,g);let b=L(i,`chromaticAberration:source`,h,g);P(i,b,e),K(i,null,h,g,f.ca,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,b.tex),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.uniform1i(f.ca.uniforms.u_source,0),i.uniform2f(f.ca.uniforms.u_res,h,g),i.uniform1i(f.ca.uniforms.u_mode,+(n===rm)),i.uniform1f(f.ca.uniforms.u_strength,r),i.uniform1f(f.ca.uniforms.u_dx,y),i.uniform1f(f.ca.uniforms.u_dy,x),i.uniform1i(f.ca.uniforms.u_radial,+!!o),i.uniform2f(f.ca.uniforms.u_rOffset,s,c),i.uniform2f(f.ca.uniforms.u_gOffset,l,u),i.uniform2f(f.ca.uniforms.u_bOffset,d,p);let e=Z(m),t=m.options;i.uniform1f(f.ca.uniforms.u_levels,e?t?.levels??256:256)},_);let S=B(a,h,g);if(S){let e=Z(m),t=e?S:v(S,h,g,m);if(t)return w(`Chromatic aberration`,`WebGL2`,`${n} strength=${r}${e?``:`+palettePass`}`),t}}}N(`Chromatic aberration`,!1,`fallback JS`);let S=f(e,!1),C=e.getContext(`2d`),T=S.getContext(`2d`);if(!C||!T)return e;let E=C.getImageData(0,0,h,g).data,D=h/2,O=g/2,k=Math.sqrt(D*D+O*O),ee=new Uint8ClampedArray(E.length),A=[0,0,0,0];for(let e=0;e<h;e+=1)for(let t=0;t<g;t+=1){let a=W(e,t,h),f,_,v,S,C,w;if(n===rm)f=e+s,_=t+c,v=e+l,S=t+u,C=e+d,w=t+p;else{let n=1;if(o){let r=e-D,i=t-O;n=Math.sqrt(r*r+i*i)/k}let i=r*n;f=e-y*i,_=t-x*i,v=e,S=t,C=e+y*i,w=t+x*i}let T=gr(E,h,g,f,_,A)[0],te=gr(E,h,g,v,S,A)[1],ne=gr(E,h,g,C,w,A)[2],j=ve(m,b(T,te,ne,E[a+3]),m.options);i(ee,a,j[0],j[1],j[2],j[3])}return T.putImageData(new ImageData(ee,h,g),0,0),S},options:am,optionTypes:im,defaults:am});const cm=`ABSOLUTE`,lm=`RELATIVE`,um={thresholdMode:{type:R,options:[{name:`Absolute (0–255)`,value:cm,desc:`Glows above a fixed brightness.`},{name:`Relative (% of max)`,value:lm,desc:`Glows above a share of the brightest pixel.`}],desc:`How the threshold is measured`,default:cm},threshold:{type:G,range:[0,255],step:1,default:180,desc:`Brightness cutoff — only pixels above this value glow`},strength:{type:G,range:[0,3],step:.05,default:.8,desc:`Intensity of the additive glow composite`},radius:{type:G,range:[1,30],step:1,default:8,desc:`Blur radius for the glow spread`}},dm={thresholdMode:um.thresholdMode.default,threshold:um.threshold.default,strength:um.strength.default,radius:um.radius.default},fm=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform float u_threshold;   // sRGB 0..1
${bc}
void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 lin = oc_srgbToLinear(c.rgb);
  float tLin = oc_srgbToLinear(vec3(u_threshold)).r;
  fragColor = vec4(max(vec3(0.0), lin - tLin), c.a);
}
`,pm=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_b1;
uniform sampler2D u_b2;
uniform sampler2D u_b3;
uniform float u_strength;
${bc}
void main() {
  vec4 src = texture(u_source, v_uv);
  vec3 srcLin = oc_srgbToLinear(src.rgb);
  vec3 bloom = texture(u_b1, v_uv).rgb * 0.5
             + texture(u_b2, v_uv).rgb * 0.3
             + texture(u_b3, v_uv).rgb * 0.2;
  vec3 outLin = srcLin + bloom * u_strength;
  fragColor = vec4(oc_linearToSrgb(outLin), src.a);
}
`;let mm=null;var hm=V({name:`Bloom`,func:(e,t=dm)=>{let n=pt(t.thresholdMode,[cm,lm],dm.thresholdMode),r=U(t.strength,dm.strength,0,3),i=U(t.radius,dm.radius,1,30,!0),o=U(t.threshold,dm.threshold,0,255),s=e.width,c=e.height,l=o;if(n===lm){let t=e.getContext(`2d`);if(t){let e=t.getImageData(0,0,s,c).data,n=0;for(let t=0;t<e.length;t+=4){let r=e[t]*.2126+e[t+1]*.7152+e[t+2]*.0722;r>n&&(n=r)}l=o/255*n}}let u=Y();if(!u)return e;let{gl:d,canvas:f}=u,p=(e=>mm||={extract:H(e,fm,[`u_source`,`u_threshold`]),composite:H(e,pm,[`u_source`,`u_b1`,`u_b2`,`u_b3`,`u_strength`])})(d),m=z(d);X(f,s,c);let h=L(d,`bloom:source`,s,c);P(d,h,e);let g=e=>sn(d,e,s,c)??L(d,e,s,c),_=g(`bloom:extract`),v=g(`bloom:tmp`),y=[g(`bloom:b1`),g(`bloom:b2`),g(`bloom:b3`)],b=hc(i*2);K(d,_,s,c,p.extract,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.extract.uniforms.u_source,0),d.uniform1f(p.extract.uniforms.u_threshold,l/255)},m);let x=_;for(let e of y)a(d,m,x,v,e,s,c,b),x=e;K(d,null,s,c,p.composite,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.composite.uniforms.u_source,0),d.activeTexture(d.TEXTURE1),d.bindTexture(d.TEXTURE_2D,y[0].tex),d.uniform1i(p.composite.uniforms.u_b1,1),d.activeTexture(d.TEXTURE2),d.bindTexture(d.TEXTURE_2D,y[1].tex),d.uniform1i(p.composite.uniforms.u_b2,2),d.activeTexture(d.TEXTURE3),d.bindTexture(d.TEXTURE_2D,y[2].tex),d.uniform1i(p.composite.uniforms.u_b3,3),d.uniform1f(p.composite.uniforms.u_strength,r)},m);let S=B(f,s,c);return S?(w(`Bloom`,`WebGL2`,`radius=${i} thresh=${l.toFixed(0)} linear-multiscale`),S):e},options:dm,optionTypes:um,defaults:dm,requiresGL:!0});const gm={hue:{type:G,range:[-180,180],step:1,default:0,desc:`Hue rotation in degrees`},saturation:{type:G,range:[-1,1],step:.01,default:0,desc:`Saturation adjustment`},value:{type:G,range:[-1,1],step:.01,default:0,desc:`Brightness/value adjustment`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},_m={hue:gm.hue.default,saturation:gm.saturation.default,value:gm.value.default,palette:{...gm.palette.default,options:{levels:256}}};let vm=null;var ym=V({name:`Color shift`,func:(e,t=_m)=>{let{hue:n,saturation:r,value:i,palette:a}=t,o=e.width,s=e.height,c=Y();if(!c)return e;let{gl:l,canvas:u}=c,d=(e=>vm||={cs:H(e,`#version 300 es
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
`,[`u_source`,`u_hue`,`u_saturation`,`u_value`,`u_levels`])})(l),f=z(l);X(u,o,s);let p=L(l,`colorShift:source`,o,s);P(l,p,e);let m=Z(a);K(l,null,o,s,d.cs,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.cs.uniforms.u_source,0),l.uniform1f(d.cs.uniforms.u_hue,n),l.uniform1f(d.cs.uniforms.u_saturation,r),l.uniform1f(d.cs.uniforms.u_value,i);let e=a.options;l.uniform1f(d.cs.uniforms.u_levels,m?e?.levels??256:256)},f);let h=B(u,o,s);if(!h)return e;let g=m?h:v(h,o,s,a);return w(`Color shift`,`WebGL2`,`hsv${m?``:`+palettePass`}`),g??e},options:_m,optionTypes:gm,defaults:_m,requiresGL:!0});let bm=null;const xm=(e,t,n,r)=>{let i=Y();if(!i)return null;let{gl:a,canvas:o}=i,s=(e=>bm||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_step`])})(a),c=z(a);X(o,t,n);let l=L(a,`bitCrush:source`,t,n);P(a,l,e);let u=255/(2**r-1);return K(a,null,t,n,s.prog,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.tex),a.uniform1i(s.prog.uniforms.u_source,0),a.uniform1f(s.prog.uniforms.u_step,u)},c),B(o,t,n)},Sm={bits:{type:G,range:[1,8],step:1,default:3,desc:`Bits per channel — fewer bits = harsher posterization`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},Cm={bits:Sm.bits.default,palette:{...Sm.palette.default,options:{levels:256}}};var wm=V({name:`Bit crush`,func:(e,t=Cm)=>{let{bits:n,palette:r}=t,i=e.width,a=e.height,o=xm(e,i,a,n);if(!o)return e;let s=Z(r),c=s?o:v(o,i,a,r);return w(`Bit crush`,`WebGL2`,`bits=${n}${s?``:`+palettePass`}`),c??e},options:Cm,optionTypes:Sm,defaults:Cm,requiresGL:!0});const Tm={DROP:`DROP`,FREEZE:`FREEZE`,FLIP:`FLIP`},Em=/* @__PURE__ */ new Map,eh=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},th={mode:{type:R,default:Tm.DROP,options:[{name:`Drop bits`,value:Tm.DROP,desc:`Clears the damaged bits, which darkens the image.`},{name:`Freeze from previous`,value:Tm.FREEZE,desc:`Keeps those bits from the last frame.`},{name:`Flip bits`,value:Tm.FLIP,desc:`Inverts the damaged bits, for harsher color.`}],desc:`How corrupted bitplanes are applied`},targetBits:{type:G,range:[1,255],step:1,default:7,desc:`Bitmask of target planes (1=LSB, 128=MSB)`},perChannel:{type:I,default:!0,desc:`Corrupt R/G/B with independent masks instead of one shared mask`},burstChance:{type:G,range:[0,1],step:.01,default:.12,desc:`Chance that a corruption burst starts on this frame`},burstLength:{type:G,range:[1,180],step:1,default:24,desc:`Burst duration in frames before recovery`},recoverRate:{type:G,range:[0,1],step:.01,default:.08,desc:`Extra chance to shorten the active burst each frame`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:12,desc:`How often to redraw an animated still`},animate:{type:F,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},nh={mode:th.mode.default,targetBits:th.targetBits.default,perChannel:th.perChannel.default,burstChance:th.burstChance.default,burstLength:th.burstLength.default,recoverRate:th.recoverRate.default,animSpeed:th.animSpeed.default,palette:{...th.palette.default,options:{levels:256}}};var rh=V({history:{prevOutput:!0},name:`Bitplane Dropout`,func:(e,t=nh)=>{let n=String(t.mode??nh.mode),r=Number(t.targetBits??nh.targetBits),i=!!(t.perChannel??nh.perChannel),a=Number(t.burstChance??nh.burstChance),o=Number(t.burstLength??nh.burstLength),s=Number(t.recoverRate??nh.recoverRate),c=t.palette??nh.palette,l=Number(t._frameIndex??0),u=t._prevOutput??null,d=f(e,!1),p=e.getContext(`2d`),m=d.getContext(`2d`);if(!p||!m)return e;let h=e.width,g=e.height,_=p.getImageData(0,0,h,g).data,v=new Uint8ClampedArray(_.length),y=eh(l*3571+9001),b=t._chainIndex??0,x=Em.get(b);x&&l!==0||(x={framesLeft:0,mask:0},Em.set(b,x));let S=!t._isAnimating&&a>0;if(y()<a&&x.framesLeft<=0||S){x.framesLeft=Math.max(1,Math.round(o));let e=Math.floor(y()*8);x.mask=(r<<e|r>>>8-e)&255,x.mask===0&&(x.mask=r)}let C=x.framesLeft>0;C&&(--x.framesLeft,y()<s&&(x.framesLeft=Math.max(0,x.framesLeft-1)));let w=C?x.mask:0;if(w!==0){let e=i?(w<<1|w>>>7)&255:w,t=i?(w>>>1|w<<7)&255:w,[r]=new Uint32Array(new Uint8Array([e,w,t,0]).buffer),a=new Uint32Array(_.buffer,_.byteOffset,h*g);if(n===Tm.FLIP)for(let e=0;e<a.length;e+=1)a[e]^=r;else if(n!==Tm.DROP&&u&&u.length===_.length){let e=new Uint32Array(u.buffer,u.byteOffset,h*g);for(let t=0;t<a.length;t+=1)a[t]=a[t]&~r|e[t]&r}else for(let e=0;e<a.length;e+=1)a[e]&=~r}return T(_,v,h,g,c,t._wasmAcceleration!==!1),m.putImageData(new ImageData(v,h,g),0,0),d},optionTypes:th,options:nh,defaults:nh,description:`Corrupt specific RGB bitplanes in bursts so significance levels drop, freeze, or flip like real digital faults`,temporal:!0});let ih=null;const ah={X:0,Y:1,BOTH:2},oh=(e,t,n,r,i,a,o,s)=>{let c=ah[i];if(c===void 0)return null;let l=Y();if(!l)return null;let{gl:u,canvas:d}=l,f=(e=>ih||={blurH:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_radius`]),blurV:H(e,`#version 300 es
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
`,[`u_input`,`u_res`,`u_radius`]),final:H(e,`#version 300 es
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
`,[`u_source`,`u_warp`,`u_useBlurred`,`u_res`,`u_strength`,`u_direction`,`u_levels`])})(u),p=z(u),m=a===`BLURRED`,h=Math.max(1,Math.min(50,Math.round(o)));X(d,t,n);let g=L(u,`displace:source`,t,n);P(u,g,e);let _=g;if(m){let e=e=>sn(u,e,t,n)??L(u,`${e}8`,t,n),r=e(`displace:lumH`),i=e(`displace:lumHV`);K(u,r,t,n,f.blurH,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,g.tex),u.uniform1i(f.blurH.uniforms.u_source,0),u.uniform2f(f.blurH.uniforms.u_res,t,n),u.uniform1i(f.blurH.uniforms.u_radius,h)},p),K(u,i,t,n,f.blurV,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,r.tex),u.uniform1i(f.blurV.uniforms.u_input,0),u.uniform2f(f.blurV.uniforms.u_res,t,n),u.uniform1i(f.blurV.uniforms.u_radius,h)},p),_=i}return K(u,null,t,n,f.final,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,g.tex),u.uniform1i(f.final.uniforms.u_source,0),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MIN_FILTER,u.LINEAR),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MAG_FILTER,u.LINEAR),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,_.tex),u.uniform1i(f.final.uniforms.u_warp,1),u.uniform1i(f.final.uniforms.u_useBlurred,+!!m),u.uniform2f(f.final.uniforms.u_res,t,n),u.uniform1f(f.final.uniforms.u_strength,r),u.uniform1i(f.final.uniforms.u_direction,c),u.uniform1f(f.final.uniforms.u_levels,s)},p),B(d,t,n)},sh=`BOTH`,ch=`BLURRED`,lh={strength:{type:G,range:[0,500],step:1,default:20,desc:`Maximum pixel displacement`},direction:{type:R,options:[{name:`Horizontal`,value:`X`},{name:`Vertical`,value:`Y`},{name:`Both`,value:sh}],default:sh,desc:`Displacement axis`},warpSource:{type:R,options:[{name:`Raw (high-freq, noisy)`,value:`RAW`},{name:`Blurred (low-freq, smooth)`,value:ch}],default:`RAW`,desc:`Use raw luminance or pre-blurred for smoother warps`},blurRadius:{type:G,range:[1,50],step:1,default:15,desc:`Blur radius when using blurred warp source`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},uh={strength:lh.strength.default,direction:lh.direction.default,warpSource:lh.warpSource.default,blurRadius:lh.blurRadius.default,palette:{...lh.palette.default,options:{levels:256}}},dh=(e,t,n,r)=>{let i=new Float32Array(e.length);for(let a=0;a<n;a+=1)for(let n=0;n<t;n+=1){let o=0,s=0;for(let i=-r;i<=r;i+=1){let r=Math.max(0,Math.min(t-1,n+i));o+=e[a*t+r],s+=1}i[a*t+n]=o/s}let a=new Float32Array(e.length);for(let e=0;e<t;e+=1)for(let o=0;o<n;o+=1){let s=0,c=0;for(let a=-r;a<=r;a+=1){let r=Math.max(0,Math.min(n-1,o+a));s+=i[r*t+e],c+=1}a[o*t+e]=s/c}return a};var fh=V({name:`Displace`,func:(e,t=uh)=>{let{strength:n,direction:r,warpSource:a,blurRadius:o,palette:s}=t,c=e.width,l=e.height;if(q()&&t._webglAcceleration!==!1){let t=Z(s),i=s.name===`nearest`,u=i?s.options?.levels??256:256,d=oh(e,c,l,n,r,a,o,u);if(d&&typeof d.getContext==`function`){if(t||i)return w(`Displace`,`WebGL2`,`${r} ${a} strength=${n}${i&&!t?` levels=${u}`:``}`),d;let e=d.getContext(`2d`,{willReadFrequently:!0});if(e){let t=e.getImageData(0,0,c,l).data;return T(t,t,c,l,s,!0),e.putImageData(new ImageData(t,c,l),0,0),w(`Displace`,`WebGL2`,`${r} ${a} strength=${n}+palettePass`),d}}}let u=f(e,!1),d=e.getContext(`2d`),p=u.getContext(`2d`);if(!d||!p)return e;let m=d.getImageData(0,0,c,l).data,h=new Float32Array(c*l);for(let e=0;e<l;e+=1)for(let t=0;t<c;t+=1){let n=W(t,e,c);h[e*c+t]=(m[n]*.2126+m[n+1]*.7152+m[n+2]*.0722)/255}let g=a===ch?dh(h,c,l,o):h,_=new Uint8ClampedArray(m.length),v=[0,0,0,0];for(let e=0;e<c;e+=1)for(let t=0;t<l;t+=1){let a=W(e,t,c),o=(g[t*c+e]-.5)*n,u=r===`Y`?e:e+o,d=r===`X`?t:t+o,[f,p,h,y]=gr(m,c,l,u,d,v),x=ve(s,b(f,p,h,y),s.options);i(_,a,x[0],x[1],x[2],x[3])}return p.putImageData(new ImageData(_,c,l),0,0),u},options:uh,optionTypes:lh,defaults:uh});const Q={MATRIX_FILM:`MATRIX_FILM`,TERMINAL:`TERMINAL`,HEX:`HEX`,GLITCH:`GLITCH`,MINIMAL:`MINIMAL`,BLUEPRINT:`BLUEPRINT`,TICKER:`TICKER`,RUNES:`RUNES`,CIRCUIT:`CIRCUIT`,LEGAL:`LEGAL`,TRANSIT:`TRANSIT`,ALCHEMY:`ALCHEMY`,WEATHER:`WEATHER`,CYRILLIC:`CYRILLIC`,JAPANESE:`JAPANESE`,HIRAGANA:`HIRAGANA`,CHINESE:`CHINESE`,KANJI_LEDGER:`KANJI_LEDGER`,COSMIC:`COSMIC`,EMOJI:`EMOJI`,BRAILLE:`BRAILLE`,BOX_DRAWING:`BOX_DRAWING`,BLOCK_ELEMENTS:`BLOCK_ELEMENTS`,ARROWS:`ARROWS`,MATH:`MATH`,CURRENCY:`CURRENCY`,ASCII_ART:`ASCII_ART`,GREEK:`GREEK`,MUSIC:`MUSIC`,ASTROLOGY:`ASTROLOGY`,OCR:`OCR`,HAZARD:`HAZARD`,CHESS:`CHESS`,MAHJONG:`MAHJONG`,PLAYING_CARDS:`PLAYING_CARDS`,HEBREW:`HEBREW`,ARABIC:`ARABIC`,DEVANAGARI:`DEVANAGARI`,MONGOLIAN:`MONGOLIAN`,HIEROGLYPHS:`HIEROGLYPHS`,STAR_MAP:`STAR_MAP`,DNA_LAB:`DNA_LAB`,PIXEL_DEBRIS:`PIXEL_DEBRIS`,ANCIENT_NUMERALS:`ANCIENT_NUMERALS`,CUNEIFORM:`CUNEIFORM`,THAI:`THAI`,BINARY_CONTROL:`BINARY_CONTROL`,SUBWAY_SIGNAGE:`SUBWAY_SIGNAGE`,SCHEMATICS:`SCHEMATICS`,TAROT:`TAROT`,DICE_TABLETOP:`DICE_TABLETOP`,GLITCH_UI:`GLITCH_UI`,TIBETAN:`TIBETAN`,GEORGIAN:`GEORGIAN`,ARMENIAN:`ARMENIAN`,ETHIOPIC:`ETHIOPIC`,CHEROKEE:`CHEROKEE`,MORSE_SIGNAL:`MORSE_SIGNAL`,MAP_SYMBOLS:`MAP_SYMBOLS`,ALCHEMY_EXPANDED:`ALCHEMY_EXPANDED`,DOMINOES:`DOMINOES`,WEATHER_EXTENDED:`WEATHER_EXTENDED`,UI_WIREFRAME:`UI_WIREFRAME`,RAIL_TIMETABLE:`RAIL_TIMETABLE`,BARCODE_SCANNER:`BARCODE_SCANNER`,OGHAM:`OGHAM`,TELETEXT:`TELETEXT`,ORACLE_BONES:`ORACLE_BONES`,INDUSTRIAL_STENCIL:`INDUSTRIAL_STENCIL`,MANCHU:`MANCHU`,SPACE_SIGNAL:`SPACE_SIGNAL`,ALIEN_GLYPHS:`ALIEN_GLYPHS`,YIJING:`YIJING`,LEGACY_COMPUTING:`LEGACY_COMPUTING`,TIFINAGH:`TIFINAGH`,BYZANTINE_MUSIC:`BYZANTINE_MUSIC`,MOJIBAKE:`MOJIBAKE`,MOJIBAKE_UTF8_LATIN1:`MOJIBAKE_UTF8_LATIN1`,MOJIBAKE_CP1252:`MOJIBAKE_CP1252`,MOJIBAKE_REPLACEMENT:`MOJIBAKE_REPLACEMENT`,MOJIBAKE_SHIFT_JIS:`MOJIBAKE_SHIFT_JIS`,MOJIBAKE_HALF_WIDTH:`MOJIBAKE_HALF_WIDTH`,MOJIBAKE_JP_UTF8:`MOJIBAKE_JP_UTF8`,MOJIBAKE_DOUBLE_DECODE:`MOJIBAKE_DOUBLE_DECODE`,MOJIBAKE_ENTITY_LEAK:`MOJIBAKE_ENTITY_LEAK`,MOJIBAKE_FORUM_EXPORT:`MOJIBAKE_FORUM_EXPORT`,MOJIBAKE_CONTROL_ROT:`MOJIBAKE_CONTROL_ROT`,MOJIBAKE_CSV_EXCEL:`MOJIBAKE_CSV_EXCEL`,MOJIBAKE_XML_SCREAM:`MOJIBAKE_XML_SCREAM`,MOJIBAKE_SUBTITLE_RIP:`MOJIBAKE_SUBTITLE_RIP`,MOJIBAKE_EMAIL_HEADER:`MOJIBAKE_EMAIL_HEADER`,MOJIBAKE_PDF_COPY:`MOJIBAKE_PDF_COPY`,MOJIBAKE_TERMINAL_BLEED:`MOJIBAKE_TERMINAL_BLEED`,MOJIBAKE_ZALGO_EXPORT:`MOJIBAKE_ZALGO_EXPORT`},ph={[Q.MATRIX_FILM]:`ﾊﾐﾋｰｳｼﾅﾓﾆｻﾜﾂｵﾘｱﾎﾃﾏｹﾒｴｶｷﾑﾕﾗｾﾈｽﾀﾇﾍ012345789Z:.*+=¦日`,[Q.TERMINAL]:`$#%&@01[]{}<>/\\\\|=+*.-_:;~`,[Q.HEX]:`0123456789ABCDEF`,[Q.GLITCH]:`XZKRNVMW80B%#*@!?/\\\\|~^+-=`,[Q.MINIMAL]:`.:|!Il10`,[Q.BLUEPRINT]:`+-|/\\\\[]{}()<>#=:.0123456789`,[Q.TICKER]:`$%+-=?!0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ`,[Q.RUNES]:`ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛋᛏᛒᛖᛗ`,[Q.CIRCUIT]:`01<>[]{}()=+-_|/*#:&~`,[Q.LEGAL]:`§¶#%/\\()[]{}!?;:.,IVXLC0123456789`,[Q.TRANSIT]:`◉◎○●◇◆□■△▽▷◁|/\\\\+-=0123456789`,[Q.ALCHEMY]:`☉☿♀♁♂♃♄☽☾⚶⚷⚸⚹⚱✶✷✹`,[Q.WEATHER]:`☀☁☂☃☄⚡☼❄✺✹*.:~°`,[Q.CYRILLIC]:`ДЖИЙЛПФЦЧШЩЪЫЬЭЮЯБГЗКМНОРСТУХ0123456789`,[Q.JAPANESE]:`アイウエオカキクケコサシスセソタチツテトナニヌネノマミムメモヤユヨラリルレロワヲン`,[Q.HIRAGANA]:`あいうえおかきくけこさしすせそたちつてとなにぬねのまみむめもやゆよらりるれろわをん`,[Q.CHINESE]:`天地玄黄宇宙洪荒日月盈昃辰宿列张山川云雨雷电风火水木金土`,[Q.KANJI_LEDGER]:`金銀銅鉄円札株証取引利率勘定帳簿売買先物現物`,[Q.COSMIC]:`✦✧⋆✶✷✹✺✹☼☾☽⟁⌁⌘∞`,[Q.EMOJI]:`😀😎🤖👁️🌧️⚡🌙⭐🔥🫧🍄🛰️🧪🎲`,[Q.BRAILLE]:`⠁⠃⠇⠉⠋⠍⠛⠟⠿⡇⡏⡟⡿⣇⣧⣿`,[Q.BOX_DRAWING]:`┆┇┊┋│┃╽╿╎╏┼╋╬`,[Q.BLOCK_ELEMENTS]:`▁▂▃▄▅▆▇█▉▊▋▌▍▎▏`,[Q.ARROWS]:`↑↟↥↯→↠↦↗↓↡↧↺←↞↤↙↔↕⇄⇅`,[Q.MATH]:`∑∏∫∂∆∇∞≈≠≤≥∴∵⊕⊗⋄√`,[Q.CURRENCY]:`$¢£¤¥֏؋৲৳૱௹฿៛₠₡₿`,[Q.ASCII_ART]:` .'\`^",:;Il!i~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$`,[Q.GREEK]:`ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩαβγδεζηθικλμνξοπρστυφχψω`,[Q.MUSIC]:`♩♪♫♬♭♮♯𝄞𝄢𝄡𝄽𝄾𝄿`,[Q.ASTROLOGY]:`☉☽☿♀♁♂♃♄♅♆♇♈♉♊♋♌♍♎♏♐♑♒♓`,[Q.OCR]:`OCRA0O1I7Z2S5B8G6DQUMWXHNVTPEFKLRYCJ`,[Q.HAZARD]:`☢☣⚠☠⚡⛔⛒☤⚕⌁`,[Q.CHESS]:`♔♕♖♗♘♙♚♛♜♝♞♟`,[Q.MAHJONG]:`🀇🀈🀉🀙🀚🀛🀐🀑🀒🀀🀁🀂🀃🀄🀅🀆`,[Q.PLAYING_CARDS]:`♠♡♢♣♤♥♦♧AJKQ10987`,[Q.HEBREW]:`אבגדהוזחטיכלמנסעפצקרשת`,[Q.ARABIC]:`ابتثجحخدذرزسشصضطظعغفقكلمنهوي`,[Q.DEVANAGARI]:`अआइईउऊएऐओऔकखगघचछजझटठडढतथदधनपफबभमयरलवशषसह`,[Q.MONGOLIAN]:`ᠠᠡᠢᠣᠤᠥᠦᠧᠨᠩᠪᠫᠬᠭᠮᠯᠰᠱᠲᠳᠴᠵᠶᠷ`,[Q.HIEROGLYPHS]:`𓀀𓀁𓀂𓀃𓀄𓀅𓁐𓁹𓂀𓂋𓃀𓃭𓄿𓅓𓆣𓇋𓇯𓈖𓉔𓊪𓋴𓌳`,[Q.STAR_MAP]:`☉☌☍☿♀♁♂♃♄♅♆♇✦✧⋆✶✷✹✺⟡◎◌⌖`,[Q.DNA_LAB]:`ACGT⟲⟴⧬⌬⚗⟡+-=:`,[Q.PIXEL_DEBRIS]:`░▒▓█▛▜▟▙▚▞▖▗▘▝▌▐`,[Q.ANCIENT_NUMERALS]:`ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫↀↁↂↇↈ`,[Q.CUNEIFORM]:`𒀀𒀁𒀂𒀸𒁹𒂍𒄑𒆠𒈠𒉌𒋗𒌋`,[Q.THAI]:`กขคงจฉชซญดตถทธนบปผพฟภมยรลวศษสห`,[Q.BINARY_CONTROL]:`01[]{}<>|/\\:-=+*#`,[Q.SUBWAY_SIGNAGE]:`ⓂⓈⓉⓁⒶⒷⒸ●○◎◉→←↑↓1234567890`,[Q.SCHEMATICS]:`⎍⎓⎔⌁⌂⏚⏦⏧⌬⎌⎇∿≈⊣⊢⊥`,[Q.TAROT]:`☉☾✦✧♃♄♅♆♇⚝⚚☽☿`,[Q.DICE_TABLETOP]:`⚀⚁⚂⚃⚄⚅✶✷✹✦✧⚔🛡`,[Q.GLITCH_UI]:`▣□▪▫◉◎⊞⊟☒☐⌫⌧⎋≡⋮⋯`,[Q.TIBETAN]:`ཀཁགངཅཆཇཉཏཐདནཔཕབམཙཚཛཝཞཟའཡརལཤསཧ`,[Q.GEORGIAN]:`აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ`,[Q.ARMENIAN]:`ԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՒՓՔՕՖ`,[Q.ETHIOPIC]:`ሀለሐመሠረሰሸቀበቨተቸኀነኘአከኸወዐዘዠየደጀገጠጨጰጸፀፈ`,[Q.CHEROKEE]:`ᎠᎡᎢᎣᎤᎥᎦᎧᎨᎩᎪᎫᎬᎭᎮᎯᎰᎱᎲᎳᎴᎵᎶᎷᎸᎹᎺᎻᎼ`,[Q.MORSE_SIGNAL]:`.-·-··--/|:;=+<>`,[Q.MAP_SYMBOLS]:`⌖⌘◎◉◌⟡⬠⬡▲△▼▽◀▶↟↡⌂`,[Q.ALCHEMY_EXPANDED]:`☉☿♀♁♂♃♄♅♆♇⚗⚱⚶⚷⚸⚹🜁🜂🜃🜄🜍🜔`,[Q.DOMINOES]:`🀱🀲🀳🀴🀵🀶🀷🀸🀹🀺🀻🀼🀽🀾🀿`,[Q.WEATHER_EXTENDED]:`☀☁☂☃☄⚡☼❄✺✹☾☽🌪🌫⛆⛇`,[Q.UI_WIREFRAME]:`┌┐└┘├┤┬┴┼▣□◫◧◨⊞⊟☐☒`,[Q.RAIL_TIMETABLE]:`⇄⇅⇆⇇⇈⇉↔↕➔➙➜●○◎1234567890`,[Q.BARCODE_SCANNER]:`|¦▌▐▍▎▊█#0123456789:-=`,[Q.OGHAM]:`ᚁᚂᚃᚄᚅᚆᚇᚈᚉᚊᚋᚌᚍᚎᚏᚐᚑᚒᚓᚔᚕᚖᚗᚘᚙᚚ`,[Q.TELETEXT]:`▘▝▖▗▀▄▌▐▚▞▛▜▟▙▒▓█`,[Q.ORACLE_BONES]:`𜼀𜼁𜼂𜼃𜼄𜼅𜼆𜼇𜼈𜼉𜼊𜼋𜼌𜼍`,[Q.INDUSTRIAL_STENCIL]:`AEFHKMPRSTXYZ0123456789/-+[]#`,[Q.MANCHU]:`ᠠᠡᠢᠣᠤᡝᡞᡟᠨᠩᠪᡦᡴᡤᠮᠯᠰᡧᡨᡩᠴᠵᠶᡵ`,[Q.SPACE_SIGNAL]:`✦✧⋆✶✷✹☼☾☽⟁⌖⌬◎◌⟡☄⛢⌁`,[Q.ALIEN_GLYPHS]:`⟟⌇⋔⍜⌖⟒⟁⊬⌬⟑⟊⋉☍⧖⟢⟡`,[Q.YIJING]:`䷀䷁䷂䷃䷄䷅䷆䷇䷈䷉䷊䷋䷌䷍䷎䷏`,[Q.LEGACY_COMPUTING]:`🬀🬁🬂🬃🬄🬅🬆🬇🬈🬉🬊🬋🬌🬍🬎🬏`,[Q.TIFINAGH]:`ⴰⴱⴳⴷⴹⴻⴼⴽⵀⵃⵅⵇⵉⵊⵍⵎⵏⵓⵔⵕⵖⵙⵚⵜⵡⵢⵣ`,[Q.BYZANTINE_MUSIC]:`𝀀𝀁𝀂𝀃𝀄𝀅𝀆𝀇𝀈𝀉𝀊𝀋𝀌𝀍𝀎𝀏`,[Q.MOJIBAKE]:`ÃÂ¢£¥¦¬¯°±²³µ¶·¸»¼½¿ÐÑØÞßæçðñøþÿ`,[Q.MOJIBAKE_UTF8_LATIN1]:`ÃÂâ€šâ€žâ€¦â€¡â€°â€¹â€™â€œâ€”â„¢Å“Å¡Å¸`,[Q.MOJIBAKE_CP1252]:`â€œâ€â€˜â€™â€”â€“â€¦Â©Â®Â°Â±Â·Â»Â¼Â½Â¾`,[Q.MOJIBAKE_REPLACEMENT]:`��?�□�ï¿½Ã�Â�â�`,[Q.MOJIBAKE_SHIFT_JIS]:`縺薙ｓ縺ｫ縺｡縺ｯ繧偵ｊ繧九〒繧後☆繧医％譁�蟄怜喧`,[Q.MOJIBAKE_HALF_WIDTH]:`ﾂｧﾂｲﾂｳﾂｪﾂｫｶﾞｷﾞｸﾞｹﾞｺﾞ｡｢｣､･ｰﾞﾟ`,[Q.MOJIBAKE_JP_UTF8]:`ãããããã«ã¿ã«ãæ¥æ¬èª`,[Q.MOJIBAKE_DOUBLE_DECODE]:`ÃÂ©ÃÂ£ÃÂ¼Ã¢â‚¬â„¢Ãâ€œÃÂ©ÃÂ±`,[Q.MOJIBAKE_ENTITY_LEAK]:`&amp;&lt;&gt;&quot;&#124;&#8212;&#x30A2;&#65533;`,[Q.MOJIBAKE_FORUM_EXPORT]:`ï½±ï½²ï½³Ã¢â‚¬â€â€¹â€œ�ﾂｹﾞ縺ｨ�□`,[Q.MOJIBAKE_CONTROL_ROT]:`�␀␁␂␃␄␇␈␍␟□⌫⍰�`,[Q.MOJIBAKE_CSV_EXCEL]:`ï»¿SEP=,Ã©Â£Å“;#DIV/0!#N/A#####`,[Q.MOJIBAKE_XML_SCREAM]:`&lt;tag&gt;&amp;#65533;&amp;amp;&quot;&lt;/tag&gt;`,[Q.MOJIBAKE_SUBTITLE_RIP]:`â™ªâ€¦ããï½¡ï½£[Music]�`,[Q.MOJIBAKE_EMAIL_HEADER]:`=?UTF-8?Q?Re=3A_=E6=97=A5=E6=9C=AC?=Ã¢â‚¬â€`,[Q.MOJIBAKE_PDF_COPY]:`ﬁﬂÃ—Â·□■···â€ƒâ€‹âˆ’`,[Q.MOJIBAKE_TERMINAL_BLEED]:`^[[31mÃ¢â€°Â¥Â±~$#@�`,[Q.MOJIBAKE_ZALGO_EXPORT]:`a̴̾͠Ã̵̿Â̶̈́�̷͠⍰̸͐□̴̑`},mh=[{label:`Featured`,options:[{name:`Matrix film`,value:Q.MATRIX_FILM}]},{label:`Languages & Scripts`,options:[{name:`Japanese kana`,value:Q.JAPANESE},{name:`Hiragana stream`,value:Q.HIRAGANA},{name:`Chinese hanzi`,value:Q.CHINESE},{name:`Kanji ledger`,value:Q.KANJI_LEDGER},{name:`Cyrillic broadcast`,value:Q.CYRILLIC},{name:`Hebrew scroll`,value:Q.HEBREW},{name:`Arabic signal`,value:Q.ARABIC},{name:`Devanagari mantra`,value:Q.DEVANAGARI},{name:`Mongolian script`,value:Q.MONGOLIAN},{name:`Hieroglyphs`,value:Q.HIEROGLYPHS},{name:`Greek chorus`,value:Q.GREEK},{name:`Thai loops`,value:Q.THAI},{name:`Tibetan prayer flags`,value:Q.TIBETAN},{name:`Georgian script`,value:Q.GEORGIAN},{name:`Armenian manuscript`,value:Q.ARMENIAN},{name:`Ethiopic script`,value:Q.ETHIOPIC},{name:`Cherokee syllabary`,value:Q.CHEROKEE},{name:`Ogham stave`,value:Q.OGHAM},{name:`Oracle bones`,value:Q.ORACLE_BONES},{name:`Manchu script`,value:Q.MANCHU},{name:`Tifinagh`,value:Q.TIFINAGH}]},{label:`Cinematic & Symbolic`,options:[{name:`Glitch sigils`,value:Q.GLITCH},{name:`Cosmic dust`,value:Q.COSMIC},{name:`Space signal`,value:Q.SPACE_SIGNAL},{name:`Alien glyphs`,value:Q.ALIEN_GLYPHS},{name:`Emoji parade`,value:Q.EMOJI},{name:`Astrology chart`,value:Q.ASTROLOGY},{name:`Tarot spread`,value:Q.TAROT},{name:`Hazard tape`,value:Q.HAZARD},{name:`Star map`,value:Q.STAR_MAP},{name:`Alchemy expanded`,value:Q.ALCHEMY_EXPANDED},{name:`Weather extended`,value:Q.WEATHER_EXTENDED}]},{label:`Technical`,options:[{name:`Terminal static`,value:Q.TERMINAL},{name:`Hex dump`,value:Q.HEX},{name:`Blueprint markup`,value:Q.BLUEPRINT},{name:`Circuit traces`,value:Q.CIRCUIT},{name:`Transit map`,value:Q.TRANSIT},{name:`Weather radar`,value:Q.WEATHER},{name:`Box drawing`,value:Q.BOX_DRAWING},{name:`Block elements`,value:Q.BLOCK_ELEMENTS},{name:`Braille grid`,value:Q.BRAILLE},{name:`ASCII portrait`,value:Q.ASCII_ART},{name:`OCR scanline`,value:Q.OCR},{name:`Binary control room`,value:Q.BINARY_CONTROL},{name:`Subway signage`,value:Q.SUBWAY_SIGNAGE},{name:`Schematics`,value:Q.SCHEMATICS},{name:`Glitched UI`,value:Q.GLITCH_UI},{name:`UI wireframe`,value:Q.UI_WIREFRAME},{name:`Rail timetable`,value:Q.RAIL_TIMETABLE},{name:`Barcode scanner`,value:Q.BARCODE_SCANNER},{name:`Teletext mosaic`,value:Q.TELETEXT},{name:`Industrial stencil`,value:Q.INDUSTRIAL_STENCIL},{name:`Legacy computing`,value:Q.LEGACY_COMPUTING}]},{label:`Mojibake & Corruption`,options:[{name:`Mojibake spill`,value:Q.MOJIBAKE},{name:`UTF-8 as Latin-1`,value:Q.MOJIBAKE_UTF8_LATIN1},{name:`CP1252 fallout`,value:Q.MOJIBAKE_CP1252},{name:`Replacement soup`,value:Q.MOJIBAKE_REPLACEMENT},{name:`Shift-JIS wreckage`,value:Q.MOJIBAKE_SHIFT_JIS},{name:`Half-width panic`,value:Q.MOJIBAKE_HALF_WIDTH},{name:`JP UTF-8 spill`,value:Q.MOJIBAKE_JP_UTF8},{name:`Double-decoded ruin`,value:Q.MOJIBAKE_DOUBLE_DECODE},{name:`Entity leak`,value:Q.MOJIBAKE_ENTITY_LEAK},{name:`Forum export hell`,value:Q.MOJIBAKE_FORUM_EXPORT},{name:`Control rot`,value:Q.MOJIBAKE_CONTROL_ROT},{name:`CSV in Excel ruin`,value:Q.MOJIBAKE_CSV_EXCEL},{name:`XML parser scream`,value:Q.MOJIBAKE_XML_SCREAM},{name:`Broken subtitle rip`,value:Q.MOJIBAKE_SUBTITLE_RIP},{name:`Email header poison`,value:Q.MOJIBAKE_EMAIL_HEADER},{name:`PDF copy rot`,value:Q.MOJIBAKE_PDF_COPY},{name:`Terminal bleed`,value:Q.MOJIBAKE_TERMINAL_BLEED},{name:`Zalgo export`,value:Q.MOJIBAKE_ZALGO_EXPORT}]},{label:`Abstract & Encoded`,options:[{name:`Minimal drizzle`,value:Q.MINIMAL},{name:`Ticker tape`,value:Q.TICKER},{name:`Rune storm`,value:Q.RUNES},{name:`Legal boilerplate`,value:Q.LEGAL},{name:`Alchemy table`,value:Q.ALCHEMY},{name:`Arrow storm`,value:Q.ARROWS},{name:`Math notebook`,value:Q.MATH},{name:`Currency board`,value:Q.CURRENCY},{name:`Music notation`,value:Q.MUSIC},{name:`DNA lab`,value:Q.DNA_LAB},{name:`Pixel debris`,value:Q.PIXEL_DEBRIS},{name:`Ancient numerals`,value:Q.ANCIENT_NUMERALS},{name:`Cuneiform shard`,value:Q.CUNEIFORM},{name:`Morse signal`,value:Q.MORSE_SIGNAL},{name:`Map symbols`,value:Q.MAP_SYMBOLS},{name:`Yijing hexagrams`,value:Q.YIJING},{name:`Byzantine musical`,value:Q.BYZANTINE_MUSIC}]},{label:`Games & Glyphs`,options:[{name:`Chess match`,value:Q.CHESS},{name:`Mahjong wall`,value:Q.MAHJONG},{name:`Playing cards`,value:Q.PLAYING_CARDS},{name:`Dice tabletop`,value:Q.DICE_TABLETOP},{name:`Domino rally`,value:Q.DOMINOES}]}],hh=(e,t=Q.MATRIX_FILM)=>ph[e]||ph[t]||``,gh=(e,t)=>{let n=s(e,t);return n.width=e,n.getContext(`2d`,{willReadFrequently:!0})};let _h=null,vh=``;const yh=(e,t,n)=>{let r=[n,...t].join(`
`);if(r===vh)return null;if(_h?.key===r){let{texture:t}=_h;if(L(e,`ascii:atlas`,t.w,t.h)===t)return _h}vh=r;let i=gh(1,1);if(!i)return null;let a=`${n}px monospace`;i.font=a,i.textBaseline=`top`;let o={left:0,right:0,up:0,down:0};for(let e of t){let t=i.measureText(e);o.left=Math.max(o.left,Math.ceil(t.actualBoundingBoxLeft+1)),o.right=Math.max(o.right,Math.ceil(t.actualBoundingBoxRight+1-n)),o.up=Math.max(o.up,Math.ceil(t.actualBoundingBoxAscent+1)),o.down=Math.max(o.down,Math.ceil(t.actualBoundingBoxDescent+1-n))}if(Math.max(o.left,o.right,o.up,o.down)>n)return null;let s=o.left+n+o.right,c=o.up+n+o.down,l=t.length*8,u=Math.min(l,Math.floor(2048/s)),d=u*s,f=Math.ceil(l/u)*c;if(f>e.getParameter(e.MAX_TEXTURE_SIZE))return null;let p=gh(d,f);if(!p)return null;p.font=a,p.textBaseline=`top`;for(let e=0;e<l;e+=1){let n=Math.round(e%8*255/7);p.fillStyle=`rgb(${n},${n},${n})`;let r=e%u*s+o.left,i=Math.floor(e/u)*c+o.up;p.fillText(t[Math.floor(e/8)],r,i)}let{data:m}=p.getImageData(0,0,d,f);for(let e=0;e<m.length;e+=4)if(m[e]!==m[e+1]||m[e]!==m[e+2])return null;let h=L(e,`ascii:atlas`,d,f);return P(e,h,p.canvas),_h={key:r,texture:h,reach:o,tileWidth:s,tileHeight:c,columns:u},vh=``,_h};let bh=null;const xh=e=>{if(bh?.css===e)return bh.color;let t=gh(1,1);if(!t)return[0,0,0,1];t.fillStyle=e,t.fillRect(0,0,1,1);let n=Array.from(t.getImageData(0,0,1,1).data,e=>e/255);return bh={css:e,color:n},n};let Sh=null;const Ch=(e,t,n,r,{size:i,sourceInfluence:a,textDensity:o,coloring:s,background:c})=>{let l=Y();if(!l)return null;let{gl:u,canvas:d}=l,f=yh(u,r,i);if(!f)return null;Sh??={cells:H(u,`#version 300 es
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
  float shade = floor(whole(dot(color.rgb, vec3(0.2126, 0.7152, 0.0722))) * 8.0 / 256.0);
  fragColor = vec4(float(glyph % 256), float(glyph / 256), shade, 255.0) / 255.0;
}`,[`u_source`,`u_res`,`u_size`,`u_glyphs`,`u_sourceInfluence`,`u_textDensity`,`u_coloring`,`u_picksGlyph`]),text:H(u,`#version 300 es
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
      int tile = (pick.r + pick.g * 256) * 8 + pick.b;
      ivec2 place = ivec2(tile % u_columns, tile / u_columns) * tileSize + at;
      vec4 color = texelFetch(u_colors, ivec2(x, y), 0);
      float cover = color.a * texelFetch(u_atlas, ivec2(place.x, atlasHeight - 1 - place.y), 0).a;
      result = vec4(color.rgb * cover, cover) + result * (1.0 - cover);
    }
  }
  fragColor = result.a > 0.0 ? vec4(result.rgb / result.a, result.a) : vec4(0.0);
}`,[`u_colors`,`u_picks`,`u_atlas`,`u_res`,`u_size`,`u_reach`,`u_columns`,`u_background`])};let{cells:p,text:m}=Sh,h=z(u),g=L(u,`ascii:source`,t,n);P(u,g,e);let _=Math.ceil(t/i),v=Math.ceil(n/i),y=L(u,`ascii:colors`,_,v),b=L(u,`ascii:picks`,_,v);for(let e of[y,b])K(u,e,_,v,p,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,g.tex),u.uniform1i(p.uniforms.u_source,0),u.uniform2f(p.uniforms.u_res,t,n),u.uniform1i(p.uniforms.u_size,i),u.uniform1i(p.uniforms.u_glyphs,r.length),u.uniform1f(p.uniforms.u_sourceInfluence,a),u.uniform1f(p.uniforms.u_textDensity,o),u.uniform1i(p.uniforms.u_coloring,[`gray`,`source`,`green`].indexOf(s)),u.uniform1i(p.uniforms.u_picksGlyph,+(e===b))},h);return X(d,t,n),K(u,null,t,n,m,()=>{[y,b,f.texture].forEach((e,t)=>{u.activeTexture(u.TEXTURE0+t),u.bindTexture(u.TEXTURE_2D,e.tex)}),u.uniform1i(m.uniforms.u_colors,0),u.uniform1i(m.uniforms.u_picks,1),u.uniform1i(m.uniforms.u_atlas,2),u.uniform2f(m.uniforms.u_res,t,n),u.uniform1i(m.uniforms.u_size,i);let{left:e,right:r,up:a,down:o}=f.reach;u.uniform4i(m.uniforms.u_reach,e,r,a,o),u.uniform1i(m.uniforms.u_columns,f.columns),u.uniform4fv(m.uniforms.u_background,xh(c))},h),B(d,t,n)};u(()=>{_h=null,vh=``});const wh=`ASCII`,Th=`BRAILLE`,Eh=`BLOCK`,eg={cellSize:{type:G,range:[4,32],step:1,default:8,desc:`Size of each character cell in pixels`},charset:{type:R,options:[{label:`Built-ins`,options:[{name:`ASCII tonal`,value:wh},{name:`Braille density`,value:Th},{name:`Block ramp`,value:Eh}]},...mh],default:wh,desc:`Character set used to represent luminance; includes shared Matrix rain charsets for stylized text rendering`},sourceInfluence:{type:G,range:[0,1],step:.05,default:1,desc:`How much source brightness drives character selection; lower values create denser, fuller text fields`},textDensity:{type:G,range:[.5,2],step:.05,default:1,desc:`Bias character selection toward lighter or fuller glyphs without changing the source image itself`},characterSizeVariation:{type:G,range:[0,.75],step:.05,default:0,desc:`Vary character size from cell to cell for a rougher, more unstable text field`},characterFlip:{type:G,range:[0,1],step:.05,default:0,desc:`Introduce deterministic flips and rotations for glitched, scrambled character shapes`},color:{type:I,default:!0,desc:`Use source colors instead of grayscale`},classicGreen:{type:I,default:!1,desc:`Use an authentic Matrix green monitor look instead of source colors`},greenPhosphorGlow:{type:I,default:!1,desc:`Add a subtle phosphor bloom around characters when classic green mode is enabled`},background:{type:rn,default:`black`,desc:`Background fill color`}},tg={cellSize:eg.cellSize.default,charset:eg.charset.default,sourceInfluence:eg.sourceInfluence.default,textDensity:eg.textDensity.default,characterSizeVariation:eg.characterSizeVariation.default,characterFlip:eg.characterFlip.default,color:eg.color.default,classicGreen:eg.classicGreen.default,greenPhosphorGlow:eg.greenPhosphorGlow.default,background:eg.background.default},ng=(e,t)=>{let n=Math.imul(e+1,374761393)^Math.imul(t+1,668265263);return n=(n^n>>>13)>>>0,(Math.imul(n,0x4bf19f61)>>>0)/0xffffffff},rg=(e,t,n)=>{if(n<=0||ng(e,t)>n)return 0;let r=ng(t,e+17);return r<.25?1:r<.5?2:r<.75?3:4};var ig=V({name:`ASCII`,func:(e,t=tg)=>{let{cellSize:n,charset:r,sourceInfluence:i,textDensity:a,characterSizeVariation:o,characterFlip:s,color:c,classicGreen:l,greenPhosphorGlow:u,background:d}=t,p=(e=>Array.from(e===wh?` .:-=+*#%@`:e===Th?`⠀⠁⠃⠇⠏⠟⠿⡿⣿`:e===Eh?` ░▒▓█`:hh(e,Q.ASCII_ART)))(r),m=Math.max(1,Math.round(n)),h=l&&u;if(t._webglAcceleration!==!1&&o<=0&&s<=0&&!h){let t=Ch(e,e.width,e.height,p,{size:m,sourceInfluence:i,textDensity:a,coloring:l?`green`:c?`source`:`gray`,background:d});if(t)return w(`ASCII`,`WebGL2`,`cells=${m}px`),t}let g=f(e,!1),_=e.getContext(`2d`),v=g.getContext(`2d`);if(!_||!v)return e;let y=e.width,b=e.height,x=_.getImageData(0,0,y,b).data;v.fillStyle=d,v.fillRect(0,0,y,b),v.textBaseline=`top`,v.shadowBlur=h?Math.max(2,m*.45):0,v.shadowColor=h?`rgba(110, 255, 140, 0.45)`:`transparent`;let S=0,C=e=>{e!==S&&(S=e,v.font=`${e}px monospace`)};for(let e=0;e<b;e+=m)for(let t=0;t<y;t+=m){let n=Math.min(m,y-t),r=Math.min(m,b-e),u=n*r,d=0,f=0,h=0,g=0;for(let i=0;i<r;i+=1)for(let r=0;r<n;r+=1){let n=((e+i)*y+(t+r))*4;d+=x[n],f+=x[n+1],h+=x[n+2],g+=x[n+3]}d/=u,f/=u,h/=u,g/=u;let _=.2126*d+.7152*f+.0722*h,S=_/255*i+(1-i),w=Math.min(1,Math.max(0,1-(1-S)**a)),T=p[Math.round(w*(p.length-1))]||p[p.length-1]||` `;if(l){let e=Math.round(S*220);v.fillStyle=`rgb(${Math.round(e*.05)},${e},${Math.round(e*.05)})`}else if(c)v.fillStyle=`rgba(${Math.round(d)},${Math.round(f)},${Math.round(h)},${g/255})`;else{let e=Math.round(_);v.fillStyle=`rgb(${e},${e},${e})`}let E=Math.floor(t/m),D=Math.floor(e/m),O=ng(E+101,D+37)*2-1,k=Math.max(.45,1+O*o),ee=Math.max(1,Math.round(m*k)),A=rg(E,D,s);if(A===0&&o<=0){C(ee),v.fillText(T,t,e);continue}let te=t+m/2,ne=e+m/2;C(ee),v.save(),v.translate(te,ne),A===1?v.scale(-1,1):A===2?v.scale(1,-1):A===3?v.rotate(Math.PI):A===4&&v.rotate(Math.PI/2),v.fillText(T,-ee*.3,-ee*.55),v.restore()}return g},options:tg,optionTypes:eg,defaults:tg,noWASM:`Uses 2D canvas fillText for glyph rasterization — no WASM equivalent, browser text rendering is already native-accelerated.`});let ag=null;const og=(e,t,n,r,i,a,o,s)=>{let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>ag||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_shadowInk`,`u_highlightInk`,`u_paper`,`u_shadowCurve`,`u_highlightCurve`])})(l),f=z(l);X(u,t,n);let p=L(l,`duotone:source`,t,n);return P(l,p,e),K(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform3f(d.prog.uniforms.u_shadowInk,r[0]/255,r[1]/255,r[2]/255),l.uniform3f(d.prog.uniforms.u_highlightInk,i[0]/255,i[1]/255,i[2]/255),l.uniform3f(d.prog.uniforms.u_paper,a[0]/255,a[1]/255,a[2]/255),l.uniform1f(d.prog.uniforms.u_shadowCurve,o),l.uniform1f(d.prog.uniforms.u_highlightCurve,s)},f),B(u,t,n)},sg=e=>{if(Array.isArray(e))return[e[0],e[1],e[2]];if(typeof e==`string`){let t=e.trim().replace(`#`,``);if(t.length===6)return[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)];if(t.length===3)return[parseInt(t[0]+t[0],16),parseInt(t[1]+t[1],16),parseInt(t[2]+t[2],16)]}return[0,0,0]},cg={shadowColor:{type:M,default:[13,2,33],desc:`Shadow ink laid over paper through the deep tones`},highlightColor:{type:M,default:[255,107,107],desc:`Second ink overprinting through the midtones`},paperColor:{type:M,default:[244,237,224],desc:`Paper stock shown through the highlights`},shadowCurve:{type:G,range:[.5,2],step:.05,default:1,desc:`Gamma of the shadow-ink density curve`},highlightCurve:{type:G,range:[.5,2],step:.05,default:1,desc:`Width of the second-ink midtone density bump`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},lg={shadowColor:cg.shadowColor.default,highlightColor:cg.highlightColor.default,paperColor:cg.paperColor.default,shadowCurve:cg.shadowCurve.default,highlightCurve:cg.highlightCurve.default,palette:{...cg.palette.default,options:{levels:256}}};var ug=V({name:`Duotone`,func:(e,t=lg)=>{let n={...lg,...t},r=e.width,i=e.height,a=ft(sg(n.shadowColor),lg.shadowColor),o=ft(sg(n.highlightColor),lg.highlightColor),s=ft(sg(n.paperColor),lg.paperColor),c=U(n.shadowCurve,lg.shadowCurve,.5,2),l=U(n.highlightCurve,lg.highlightCurve,.5,2),u=mt(n.palette,lg.palette),d=og(e,r,i,[a[0],a[1],a[2]],[o[0],o[1],o[2]],[s[0],s[1],s[2]],c,l);if(!d)return e;let f=Z(u),p=f?d:v(d,r,i,u);return w(`Duotone`,`WebGL2`,f?``:`+palettePass`),p??e},options:lg,optionTypes:cg,defaults:lg,description:`Two-ink print duotone: shadow and midtone inks with separate density curves overprinted over paper for a true tonal crossover`,requiresGL:!0});const dg={shadowR:{type:G,range:[-100,100],step:1,default:0,desc:`Red shift in shadows`},shadowG:{type:G,range:[-100,100],step:1,default:0,desc:`Green shift in shadows`},shadowB:{type:G,range:[-100,100],step:1,default:0,desc:`Blue shift in shadows`},midtoneR:{type:G,range:[-100,100],step:1,default:0,desc:`Red shift in midtones`},midtoneG:{type:G,range:[-100,100],step:1,default:0,desc:`Green shift in midtones`},midtoneB:{type:G,range:[-100,100],step:1,default:0,desc:`Blue shift in midtones`},highlightR:{type:G,range:[-100,100],step:1,default:0,desc:`Red shift in highlights`},highlightG:{type:G,range:[-100,100],step:1,default:0,desc:`Green shift in highlights`},highlightB:{type:G,range:[-100,100],step:1,default:0,desc:`Blue shift in highlights`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},fg={shadowR:0,shadowG:0,shadowB:0,midtoneR:0,midtoneG:0,midtoneB:0,highlightR:0,highlightG:0,highlightB:0,palette:{...dg.palette.default,options:{levels:256}}};let pg=null;const mg=e=>Math.max(0,1-e*4),hg=e=>Math.max(0,e*4-3),gg=e=>1-mg(e)-hg(e);var _g=V({name:`Color balance`,func:(e,t=fg)=>{let{shadowR:n,shadowG:r,shadowB:a,midtoneR:o,midtoneG:s,midtoneB:c,highlightR:l,highlightG:u,highlightB:d,palette:p}=t,m=e.width,g=e.height;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:i,canvas:f}=t,h=(e=>pg||={cb:H(e,`#version 300 es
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
`,[`u_source`,`u_shadow`,`u_midtone`,`u_highlight`,`u_levels`])})(i),_=z(i);X(f,m,g);let y=L(i,`colorBalance:source`,m,g);P(i,y,e),K(i,null,m,g,h.cb,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,y.tex),i.uniform1i(h.cb.uniforms.u_source,0),i.uniform3f(h.cb.uniforms.u_shadow,n,r,a),i.uniform3f(h.cb.uniforms.u_midtone,o,s,c),i.uniform3f(h.cb.uniforms.u_highlight,l,u,d);let e=Z(p),t=p.options;i.uniform1f(h.cb.uniforms.u_levels,e?t?.levels??256:256)},_);let b=B(f,m,g);if(b){let e=Z(p),t=e?b:v(b,m,g,p);if(t)return w(`Color balance`,`WebGL2`,e?`direct`:`direct+palettePass`),t}}}N(`Color balance`,!1,`fallback JS`);let _=f(e,!1),y=e.getContext(`2d`),x=_.getContext(`2d`);if(!y||!x)return e;let S=y.getImageData(0,0,m,g).data,C=new Uint8ClampedArray(S.length);for(let e=0;e<m;e+=1)for(let t=0;t<g;t+=1){let f=W(e,t,m),g=(S[f]*.2126+S[f+1]*.7152+S[f+2]*.0722)/255,_=mg(g),v=gg(g),y=hg(g),x=_*n+v*o+y*l,w=_*r+v*s+y*u,T=_*a+v*c+y*d,E=h(0,255,Math.round(S[f]+x*2.55)),D=h(0,255,Math.round(S[f+1]+w*2.55)),O=h(0,255,Math.round(S[f+2]+T*2.55)),k=ve(p,b(E,D,O,S[f+3]),p.options);i(C,f,k[0],k[1],k[2],k[3])}return x.putImageData(new ImageData(C,m,g),0,0),_},options:fg,optionTypes:dg,defaults:fg});const vg={BALANCED:0,CLEAR_DAY:1,GOLDEN_HOUR:2,BLUE_HOUR:3,NEON_NIGHT:4,CHERRY_BLOSSOM:5,NINETIES_CEL:6,RAINY_DAY:7},yg=e=>vg[String(e)]??0,bg=e=>{let t=(Number.isFinite(e)?e:0)*Math.PI/180;return{x:Math.cos(t),y:Math.sin(t)}};let xg=null;const Sg=(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m)=>{let h=Y();if(!h)return null;let{gl:g,canvas:_}=h,v=(e=>xg||=H(e,`#version 300 es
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
}`,[`u_source`,`u_look`,`u_shadowCool`,`u_highlightWarm`,`u_blackPoint`,`u_whitePoint`,`u_contrast`,`u_midtoneLift`,`u_highlightRollOff`,`u_vibrance`,`u_chromaDensity`,`u_skinProtect`,`u_mix`]))(g),y=L(g,`animeColorGrade:source`,t,n);return P(g,y,e),X(_,t,n),K(g,null,t,n,v,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,y.tex),g.uniform1i(v.uniforms.u_source,0),g.uniform1i(v.uniforms.u_look,r),g.uniform1f(v.uniforms.u_shadowCool,i),g.uniform1f(v.uniforms.u_highlightWarm,a),g.uniform1f(v.uniforms.u_blackPoint,o),g.uniform1f(v.uniforms.u_whitePoint,s),g.uniform1f(v.uniforms.u_contrast,c),g.uniform1f(v.uniforms.u_midtoneLift,l),g.uniform1f(v.uniforms.u_highlightRollOff,u),g.uniform1f(v.uniforms.u_vibrance,d),g.uniform1f(v.uniforms.u_chromaDensity,f),g.uniform1f(v.uniforms.u_skinProtect,p),g.uniform1f(v.uniforms.u_mix,m)},z(g)),B(_,t,n)},Cg={look:{type:R,options:[{name:`Balanced`,value:`BALANCED`},{name:`Clear day`,value:`CLEAR_DAY`},{name:`Golden hour`,value:`GOLDEN_HOUR`},{name:`Blue hour`,value:`BLUE_HOUR`},{name:`Neon night`,value:`NEON_NIGHT`},{name:`Cherry blossom`,value:`CHERRY_BLOSSOM`},{name:`Nineties cel`,value:`NINETIES_CEL`},{name:`Rainy day`,value:`RAINY_DAY`}],default:`CLEAR_DAY`,desc:`Scene color script that sets distinct shadow, base, and highlight hues`},shadowCool:{type:G,range:[0,1],step:.05,default:.8,desc:`Strength of the look's authored shadow color`},highlightWarm:{type:G,range:[0,1],step:.05,default:.6,desc:`Strength of the look's authored highlight color`},blackPoint:{type:G,range:[0,128],step:1,default:0,desc:`Input level mapped to display black`},whitePoint:{type:G,range:[128,255],step:1,default:255,desc:`Input level mapped to display white`},contrast:{type:G,range:[-.5,.5],step:.05,default:.08,desc:`Luminance contrast before the scene color script`},midtoneLift:{type:G,range:[-.5,.5],step:.05,default:.08,desc:`Raise or lower middle values without moving black or white`},highlightRollOff:{type:G,range:[0,1],step:.05,default:.35,desc:`Compress bright values into a softer painted shoulder`},vibrance:{type:G,range:[0,1.5],step:.05,default:.6,desc:`Increase muted chroma more than already-saturated colors`},chromaDensity:{type:G,range:[0,1],step:.05,default:.28,desc:`Deepen saturated colors in darker value regions`},skinProtect:{type:G,range:[0,1],step:.05,default:.65,desc:`Keep likely skin hues closer to the balanced tonal result`},mix:{type:G,range:[0,1],step:.05,default:.9,desc:`Opacity of the complete scene grade over the source`},palette:{type:J,default:d,desc:`Optional output palette quantization`}},wg={look:Cg.look.default,shadowCool:Cg.shadowCool.default,highlightWarm:Cg.highlightWarm.default,blackPoint:Cg.blackPoint.default,whitePoint:Cg.whitePoint.default,contrast:Cg.contrast.default,midtoneLift:Cg.midtoneLift.default,highlightRollOff:Cg.highlightRollOff.default,vibrance:Cg.vibrance.default,chromaDensity:Cg.chromaDensity.default,skinProtect:Cg.skinProtect.default,mix:Cg.mix.default,palette:{...Cg.palette.default,options:{levels:256}}};var Tg=V({name:`Anime Color Grade`,func:(e,t=wg)=>{let n={...wg,...t},r=e.width,i=e.height,a=Sg(e,r,i,yg(n.look),n.shadowCool,n.highlightWarm,n.blackPoint,n.whitePoint,n.contrast,n.midtoneLift,n.highlightRollOff,n.vibrance,n.chromaDensity,n.skinProtect,n.mix);if(!a)return e;let o=Z(n.palette),s=o?a:v(a,r,i,n.palette);return w(`Anime Color Grade`,`WebGL2`,`${n.look}${o?``:`+palettePass`}`),s??e},optionTypes:Cg,options:wg,defaults:wg,description:`Scene-scripted anime grading with authored value colors, soft highlights, dense chroma, and skin protection`,requiresGL:!0});const Eg={XDOG:`XDOG`,SOBEL:`SOBEL`,LAPLACIAN:`LAPLACIAN`},e_={SOLID:`SOLID`,OVERLAY:`OVERLAY`},t_=(e,t,n)=>{let r=new Float32Array(t*n);for(let i=1;i<n-1;i+=1)for(let n=1;n<t-1;n+=1){let a=i*t+n;r[a]=Math.abs(e[a-1]+e[a+1]+e[a-t]+e[a+t]-e[a]*4)}return r},n_=(e,t)=>{let n=new Uint8Array(e.length);for(let r=0;r<e.length;r+=1)n[r]=+(e[r]>=t);return n},r_=(e,t,n,r)=>{let i=new Uint8Array(t*n),a=Math.max(0,(r-1)/2),o=Math.ceil(a);for(let r=0;r<n;r+=1)for(let s=0;s<t;s+=1)if(e[r*t+s]!==0)for(let e=-o;e<=o;e+=1)for(let c=-o;c<=o;c+=1){if(Math.hypot(c,e)>a+.35)continue;let o=s+c,l=r+e;o>=0&&o<t&&l>=0&&l<n&&(i[l*t+o]=1)}return i},i_={source:{type:R,options:[{name:`XDoG clean lines`,value:Eg.XDOG,desc:`Clean lines that ignore fine texture.`},{name:`Sobel`,value:Eg.SOBEL},{name:`Laplacian`,value:Eg.LAPLACIAN}],default:Eg.XDOG,desc:`Line extractor: multi-scale XDoG suppresses texture; legacy modes retain saved-chain compatibility`},threshold:{type:G,range:[5,180],step:1,default:74,desc:`Minimum structural edge strength that becomes an ink line`},sigma:{type:G,range:[.5,4],step:.1,default:1.15,desc:`Fine Gaussian scale used by XDoG line extraction`},scaleRatio:{type:G,range:[1.2,4],step:.1,default:2.2,desc:`Ratio between XDoG fine and coarse Gaussian scales`},lineSoftness:{type:G,range:[4,80],step:1,default:34,desc:`Soft-threshold slope of XDoG ink edges`},textureSuppression:{type:G,range:[0,1],step:.05,default:.62,desc:`Remove specks and short marks that texture leaves, and join broken lines`},lineWidth:{type:G,range:[.1,4],step:.1,default:1,desc:`Thickness of the final ink contour`},lineColor:{type:M,default:[34,25,31],desc:`Ink line color`},colorTrace:{type:G,range:[0,1],step:.05,default:.4,desc:`Color the lines like what they surround, as skin and hair have in animation`},renderMode:{type:R,options:[{name:`Overlay`,value:e_.OVERLAY,desc:`Draws the lines over the image.`},{name:`Solid`,value:e_.SOLID,desc:`Shows only the lines.`}],default:e_.OVERLAY,desc:`Composite lines over the source or render a standalone line drawing`},overlayMix:{type:G,range:[0,1],step:.05,default:.85,desc:`Opacity of ink over the source in Overlay mode`},bgColor:{type:M,default:[255,255,255],desc:`Paper color used by Solid mode`},palette:{type:J,default:d,desc:`Optional output palette quantization`}},a_={source:i_.source.default,threshold:i_.threshold.default,sigma:i_.sigma.default,scaleRatio:i_.scaleRatio.default,lineSoftness:i_.lineSoftness.default,textureSuppression:i_.textureSuppression.default,lineWidth:i_.lineWidth.default,lineColor:i_.lineColor.default,colorTrace:i_.colorTrace.default,renderMode:i_.renderMode.default,overlayMix:i_.overlayMix.default,bgColor:i_.bgColor.default,palette:{...i_.palette.default,options:{levels:256}}},o_=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform vec2 u_res;
`,s_=`${o_}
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

void main() { fragColor = vec4(u_mode == 0 ? xdogInk(v_uv) : legacyInk(v_uv), 0.0, 0.0, 1.0); }`,c_=`${o_}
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
}`,l_=`${o_}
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
}`;let u_=null;const d_=e=>{let t=Math.max(.2,e),n=Math.min(16,Math.max(1,Math.ceil(t*3))),r=/* @__PURE__ */ new Float32Array(33),i=0;for(let e=-n;e<=n;e+=1){let n=Math.exp(-(e*e)/(2*t*t));r[e+16]=n,i+=n}for(let e=-n;e<=n;e+=1)r[e+16]/=i;return{radius:n,weights:r}},f_=(e,t,n,r,i,a,o,s,c)=>{let{radius:l,weights:u}=d_(c),d=(r,i,a,c)=>{K(e,i,o,s,t,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,r.tex),e.uniform1i(t.uniforms.u_input,0),e.uniform2f(t.uniforms.u_res,o,s),e.uniform2f(t.uniforms.u_axis,a,c),e.uniform1i(t.uniforms.u_radius,l),e.uniform1fv(t.uniforms.u_weights,u)},n)};d(r,i,1,0),d(i,a,0,1)},p_={XDOG:0,SOBEL:1,LAPLACIAN:2},m_=(e,t)=>{let n=Y();if(!n)return null;let{gl:r,canvas:i}=n,a=(e=>u_||={luma:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
void main() {
  vec3 color = texture(u_source, v_uv).rgb;
  fragColor = vec4(dot(color, vec3(0.2126, 0.7152, 0.0722)), 0.0, 0.0, 1.0);
}`,[`u_source`]),blur:H(e,`#version 300 es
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
  for (int offset = -16; offset <= 16; offset++) {
    if (offset < -u_radius || offset > u_radius) continue;
    vec2 samplePixel = clamp(pixel + u_axis * float(offset), vec2(0.5), u_res - vec2(0.5));
    total += texture(u_input, samplePixel / u_res).r * u_weights[offset + 16];
  }
  fragColor = vec4(total, 0.0, 0.0, 1.0);
}`,[`u_input`,`u_res`,`u_axis`,`u_radius`,`u_weights`]),ink:H(e,s_,[`u_source`,`u_fine`,`u_coarse`,`u_res`,`u_mode`,`u_threshold`,`u_softness`,`u_textureSuppression`]),join:H(e,c_,[`u_ink`,`u_fine`,`u_res`,`u_clean`]),render:H(e,l_,[`u_source`,`u_ink`,`u_res`,`u_radius`,`u_reach`,`u_lineColor`,`u_bgColor`,`u_colorTrace`,`u_overlay`,`u_overlayMix`])})(r),o=z(r),s=e.width,c=e.height;X(i,s,c);let l=L(r,`animeInk:source`,s,c),u=e=>sn(r,e,s,c)??L(r,e,s,c),d=u(`animeInk:luma`),f=u(`animeInk:fineH`),p=u(`animeInk:fine`),m=u(`animeInk:coarseH`),h=u(`animeInk:coarse`);P(r,l,e),K(r,d,s,c,a.luma,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,l.tex),r.uniform1i(a.luma.uniforms.u_source,0)},o),f_(r,a.blur,o,d,f,p,s,c,t.sigma),f_(r,a.blur,o,d,m,h,s,c,t.sigma*t.scaleRatio);let g=L(r,`animeInk:ink`,s,c),_=L(r,`animeInk:joined`,s,c),v=(e,t,n)=>{r.activeTexture(r.TEXTURE0+t),r.bindTexture(r.TEXTURE_2D,n.tex),r.uniform1i(e,t)},y=a.ink.uniforms;K(r,g,s,c,a.ink,()=>{v(y.u_source,0,l),v(y.u_fine,1,p),v(y.u_coarse,2,h),r.uniform2f(y.u_res,s,c),r.uniform1i(y.u_mode,p_[String(t.source)]??0),r.uniform1f(y.u_threshold,t.threshold),r.uniform1f(y.u_softness,t.lineSoftness),r.uniform1f(y.u_textureSuppression,t.textureSuppression)},o);let b=a.join.uniforms;K(r,_,s,c,a.join,()=>{v(b.u_ink,0,g),v(b.u_fine,1,p),r.uniform2f(b.u_res,s,c),r.uniform1f(b.u_clean,t.textureSuppression)},o);let x=Math.min(4,Math.max(0,Math.ceil(t.lineWidth-1))),S=a.render.uniforms;return K(r,null,s,c,a.render,()=>{v(S.u_source,0,l),v(S.u_ink,1,_),r.uniform2f(S.u_res,s,c),r.uniform1i(S.u_radius,x),r.uniform1f(S.u_reach,Math.max(.35,t.lineWidth-.65));let[e,n,i]=t.lineColor;r.uniform3f(S.u_lineColor,e/255,n/255,i/255);let[a,o,u]=t.bgColor;r.uniform3f(S.u_bgColor,a/255,o/255,u/255),r.uniform1f(S.u_colorTrace,t.colorTrace),r.uniform1i(S.u_overlay,+(t.renderMode===e_.OVERLAY)),r.uniform1f(S.u_overlayMix,t.overlayMix)},o),B(i,s,c)};var h_=V({name:`Anime Ink Lines`,func:(e,t=a_)=>{let n={...a_,...t},r=e.width,a=e.height;if(q()&&t._webglAcceleration!==!1){let t=m_(e,n);if(t){let e=Z(n.palette),i=e?t:v(t,r,a,n.palette);if(i)return w(`Anime Ink Lines`,`WebGL2`,`${n.source}${e?``:`+palettePass`}`),i}}N(`Anime Ink Lines`,!1,`legacy CPU line fallback`);let o=f(e,!1),s=e.getContext(`2d`),c=o.getContext(`2d`);if(!s||!c)return e;let l=s.getImageData(0,0,r,a).data,u=re(l,r,a),d=String(n.source)===Eg.LAPLACIAN?t_(u,r,a):en(u,r,a).magnitude,p=r_(n_(d,n.threshold),r,a,n.lineWidth),m=new Uint8ClampedArray(l.length),g=n.renderMode===e_.OVERLAY;for(let e=0;e<a;e+=1)for(let t=0;t<r;t+=1){let a=W(t,e,r),o=p[e*r+t]===1,s=g?[l[a],l[a+1],l[a+2]]:n.bgColor,c=o?g?h(0,1,n.overlayMix):1:0,u=ve(n.palette,b(Math.round(s[0]+(n.lineColor[0]-s[0])*c),Math.round(s[1]+(n.lineColor[1]-s[1])*c),Math.round(s[2]+(n.lineColor[2]-s[2])*c),255),n.palette.options);i(m,a,u[0],u[1],u[2],255)}return c.putImageData(new ImageData(m,r,a),0,0),o},optionTypes:i_,options:a_,defaults:a_,description:`Clean ink lines, joined along the edges, that can take the color of what they surround`});const g_={DARK:`DARK`,LIGHT:`LIGHT`,BOTH:`BOTH`},__={angle:{type:G,range:[-180,180],step:1,default:-38,desc:`Where the light comes from: 0 is the right, -90 the top`},width:{type:G,range:[1,24],step:.5,default:6,desc:`How far the light reaches into a shape`},side:{type:R,options:[{name:`Darker side`,value:g_.DARK,desc:`Lights shapes that stand before something brighter.`},{name:`Brighter side`,value:g_.LIGHT,desc:`Lights shapes that stand before something darker.`},{name:`Both`,value:g_.BOTH}],default:g_.DARK,desc:`Which side of a border is lit`},threshold:{type:G,range:[.01,.4],step:.01,default:.12,desc:`Minimum directional color contrast that receives rim light`},intensity:{type:G,range:[0,2],step:.05,default:.9,desc:`Brightness of the colored contour light`},halo:{type:G,range:[0,1],step:.05,default:.4,desc:`Amount of broader glow surrounding the narrow rim`},color:{type:M,default:[113,221,255],desc:`Color of the composited rim and halo`},protectHighlights:{type:I,default:!0,desc:`Reduce the effect over highlights that are already near white`}},v_={angle:__.angle.default,width:__.width.default,side:__.side.default,threshold:__.threshold.default,intensity:__.intensity.default,halo:__.halo.default,color:__.color.default,protectHighlights:__.protectHighlights.default};var y_=V({name:`Anime Rim Light`,func:(e,t=v_)=>{let n={...v_,...t},r=bg(n.angle),i=n.color,a=x({source:e,width:e.width,height:e.height,key:`anime-rim-light-v2`,fragmentShader:`#version 300 es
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
}`,uniformNames:[`u_direction`,`u_width`,`u_threshold`,`u_intensity`,`u_halo`,`u_color`,`u_side`,`u_protectHighlights`],setUniforms:(e,t)=>{e.uniform2f(t.u_direction,r.x,-r.y),e.uniform1f(t.u_width,n.width),e.uniform1f(t.u_threshold,n.threshold),e.uniform1f(t.u_intensity,n.intensity),e.uniform1f(t.u_halo,n.halo),e.uniform3f(t.u_color,i[0]/255,i[1]/255,i[2]/255),e.uniform1i(t.u_side,n.side===g_.DARK?0:n.side===g_.LIGHT?1:2),e.uniform1i(t.u_protectHighlights,+!!n.protectHighlights)}});return a&&w(`Anime Rim Light`,`WebGL2`,`angle=${n.angle} width=${n.width}`),a??e},optionTypes:__,options:v_,defaults:v_,description:`Directional colored contour light for anime-style compositing and dramatic scene accents`,requiresGL:!0});const b_=`#version 300 es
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
${bc}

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
`;let x_=null;const S_=(e,t,n,r,i,a,o,s,c)=>{let l=Y();if(!l)return null;let{gl:u,canvas:d}=l,f=(e=>x_||={prog:H(e,b_,[`u_source`,`u_res`,`u_strength`,`u_horizon`,`u_softness`,`u_highlightBloom`,`u_tint`,`u_depthMode`])})(u),p=z(u);X(d,t,n);let m=L(u,`atmosphericHaze:source`,t,n);return P(u,m,e),K(u,null,t,n,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.prog.uniforms.u_source,0),u.uniform2f(f.prog.uniforms.u_res,t,n),u.uniform1f(f.prog.uniforms.u_strength,r),u.uniform1f(f.prog.uniforms.u_horizon,i),u.uniform1f(f.prog.uniforms.u_softness,a),u.uniform1f(f.prog.uniforms.u_highlightBloom,o),u.uniform3f(f.prog.uniforms.u_tint,s[0],s[1],s[2]),u.uniform1i(f.prog.uniforms.u_depthMode,c)},p),B(d,t,n)},C_={LUMA:`LUMA`,VERTICAL:`VERTICAL`,HYBRID:`HYBRID`},w_={strength:{type:G,range:[0,1],step:.05,default:.45,desc:`Blend strength of the atmospheric haze`},horizon:{type:G,range:[0,1],step:.01,default:.42,desc:`Approximate horizon line; higher values push haze lower in the frame`},softness:{type:G,range:[.05,.6],step:.01,default:.18,desc:`How gradually the haze rolls in around the horizon`},highlightBloom:{type:G,range:[0,1],step:.05,default:.25,desc:`Extra glow on bright regions within the haze`},tint:{type:M,default:[168,206,255],desc:`Atmospheric tint color`},depthMode:{type:R,options:[{name:`Hybrid`,value:C_.HYBRID,desc:`Uses height in the frame and brightness together.`},{name:`Vertical`,value:C_.VERTICAL,desc:`Goes by height in the frame.`},{name:`Luma`,value:C_.LUMA,desc:`Goes by brightness.`}],default:C_.HYBRID,desc:`How haze depth is estimated from the image`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},T_={strength:w_.strength.default,horizon:w_.horizon.default,softness:w_.softness.default,highlightBloom:w_.highlightBloom.default,tint:w_.tint.default,depthMode:w_.depthMode.default,palette:{...w_.palette.default,options:{levels:256}}};var E_=V({name:`Atmospheric Haze`,func:(e,t=T_)=>{let n=U(t.strength,T_.strength,0,1),r=U(t.horizon,T_.horizon,0,1),i=U(t.softness,T_.softness,.05,.6),a=U(t.highlightBloom,T_.highlightBloom,0,1),o=ft(t.tint,T_.tint),s=pt(t.depthMode,[C_.HYBRID,C_.VERTICAL,C_.LUMA],T_.depthMode),c=t.palette??T_.palette,l=e.width,u=e.height,d=s===C_.HYBRID?0:s===C_.VERTICAL?1:2,f=S_(e,l,u,n,r,i,a,[o[0],o[1],o[2]],d);if(!f)return e;let p=Z(c),m=p?f:v(f,l,u,c);return w(`Atmospheric Haze`,`WebGL2`,`mode=${s} strength=${n}${p?``:`+palettePass`}`),m??e},optionTypes:w_,options:T_,defaults:T_,requiresGL:!0});let e1=null;const t1=(e,t,n,r,i,a,o,s,c,l,u,d,f)=>{let p=Y();if(!p)return null;let{gl:m,canvas:h}=p,g=(e=>e1||=H(e,`#version 300 es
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
}`,[`u_source`,`u_res`,`u_mode`,`u_skyStart`,`u_gradientTop`,`u_gradientBottom`,`u_cloudAmount`,`u_cloudSoftness`,`u_cloudScale`,`u_horizonGlow`,`u_maskTolerance`,`u_blend`]))(m),_=z(m);X(h,t,n);let v=L(m,`animeSky:source`,t,n);return P(m,v,e),K(m,null,t,n,g,()=>{m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,v.tex),m.uniform1i(g.uniforms.u_source,0),m.uniform2f(g.uniforms.u_res,t,n),m.uniform1i(g.uniforms.u_mode,+!!r),m.uniform1f(g.uniforms.u_skyStart,i),m.uniform3f(g.uniforms.u_gradientTop,a[0]/255,a[1]/255,a[2]/255),m.uniform3f(g.uniforms.u_gradientBottom,o[0]/255,o[1]/255,o[2]/255),m.uniform1f(g.uniforms.u_cloudAmount,s),m.uniform1f(g.uniforms.u_cloudSoftness,c),m.uniform1f(g.uniforms.u_cloudScale,l),m.uniform1f(g.uniforms.u_horizonGlow,u),m.uniform1f(g.uniforms.u_maskTolerance,d),m.uniform1f(g.uniforms.u_blend,f)},_),B(h,t,n)},n1={GRADIENT:`GRADIENT`,CLOUDS:`CLOUDS`},r1={mode:{type:R,options:[{name:`Painted gradient`,value:n1.GRADIENT},{name:`Painted gradient + clouds`,value:n1.CLOUDS}],default:n1.CLOUDS,desc:`Environment treatment applied to likely connected sky regions`},skyStart:{type:G,range:[.15,.85],step:.01,default:.5,desc:`Approximate horizon as a fraction of image height`},gradientTop:{type:M,default:[38,118,226],desc:`Zenith color of the painted sky`},gradientBottom:{type:M,default:[190,230,250],desc:`Near-horizon color of the painted sky`},cloudAmount:{type:G,range:[0,1],step:.05,default:.48,desc:`How much of the sky is covered by clouds`},cloudSoftness:{type:G,range:[0,1],step:.05,default:.25,desc:`Feathering of cloud bodies into the sky`},cloudScale:{type:G,range:[1,12],step:.5,default:3.5,desc:`How many clouds there are: higher makes them smaller`},horizonGlow:{type:G,range:[0,1],step:.05,default:.32,desc:`Warm luminous haze concentrated near the horizon`},maskTolerance:{type:G,range:[0,1],step:.05,default:.6,desc:`How readily pale and gray areas count as sky`},blend:{type:G,range:[0,1],step:.05,default:1,desc:`How strongly the painted sky covers the real one`},palette:{type:J,default:d,desc:`Optional output palette quantization`}},i1={mode:r1.mode.default,skyStart:r1.skyStart.default,gradientTop:r1.gradientTop.default,gradientBottom:r1.gradientBottom.default,cloudAmount:r1.cloudAmount.default,cloudSoftness:r1.cloudSoftness.default,cloudScale:r1.cloudScale.default,horizonGlow:r1.horizonGlow.default,maskTolerance:r1.maskTolerance.default,blend:r1.blend.default,palette:{...r1.palette.default,options:{levels:256}}};var a1=V({name:`Anime Sky`,func:(e,t=i1)=>{let n={...i1,...t},r=e.width,i=e.height,a=t1(e,r,i,n.mode===n1.CLOUDS,n.skyStart,n.gradientTop,n.gradientBottom,n.cloudAmount,n.cloudSoftness,n.cloudScale,n.horizonGlow,n.maskTolerance,n.blend);if(!a)return e;let o=Z(n.palette),s=o?a:v(a,r,i,n.palette);return w(`Anime Sky`,`WebGL2`,`${n.mode}${o?``:`+palettePass`}`),s??e},optionTypes:r1,options:i1,defaults:i1,description:`Paints over the sky with a deep blue gradient, heaped clouds and light at the horizon`,requiresGL:!0});const o1={radius:{type:G,range:[1,12],step:1,default:4,desc:`Size of the dabs of paint`},regionMerge:{type:G,range:[0,1],step:.05,default:1,desc:`How much of the leaves is painted over`},edgePreserve:{type:G,range:[0,1],step:.05,default:.7,desc:`Keep the paint inside the leaves, away from what stands before them`},brushiness:{type:G,range:[0,1],step:.05,default:.5,desc:`Fewer steps of light and purer colors, like gouache`},shadowRetention:{type:G,range:[0,1],step:.05,default:.6,desc:`Turn the shadows between the leaves cool and deep`},palette:{type:J,default:d,desc:`Optional output palette quantization`}},s1={radius:o1.radius.default,regionMerge:o1.regionMerge.default,edgePreserve:o1.edgePreserve.default,brushiness:o1.brushiness.default,shadowRetention:o1.shadowRetention.default,palette:{...o1.palette.default,options:{levels:256}}};var c1=V({name:`Foliage Simplifier`,func:(e,t=s1)=>{let{radius:n,regionMerge:r,edgePreserve:i,brushiness:a,shadowRetention:o,palette:s}={...s1,...t},{width:c,height:l}=e,u=x({source:e,width:c,height:l,key:`foliage-dabs`,fragmentShader:`#version 300 es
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
}`,uniformNames:[`u_radius`,`u_merge`,`u_edge`,`u_brush`,`u_shadow`],setUniforms:(e,t)=>{e.uniform1f(t.u_radius,n),e.uniform1f(t.u_merge,r),e.uniform1f(t.u_edge,i),e.uniform1f(t.u_brush,a),e.uniform1f(t.u_shadow,o)}});if(!u)return e;let d=Z(s)?u:v(u,c,l,s);return w(`Foliage Simplifier`,`WebGL2`,`radius=${n} merge=${r}`),d??e},optionTypes:o1,options:s1,defaults:s1,requiresGL:!0});let l1=null;const u1=(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m)=>{let h=Y();if(!h)return null;let{gl:g,canvas:_}=h,v=(e=>l1||={blur:H(e,`#version 300 es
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
}`,[`u_input`,`u_res`,`u_axis`,`u_radius`]),final:H(e,`#version 300 es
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
}`,[`u_source`,`u_structure`,`u_shadowThreshold`,`u_highlightThreshold`,`u_shadowSteps`,`u_highlightSteps`,`u_edgeSoftness`,`u_bandBias`,`u_shadowTint`,`u_highlightTint`,`u_colorSeparation`,`u_preserveSkin`,`u_mix`])})(g),y=z(g);X(_,t,n);let b=L(g,`animeToneBands:source`,t,n),x=L(g,`animeToneBands:horizontal`,t,n),S=L(g,`animeToneBands:structure`,t,n);P(g,b,e);let C=Math.max(1,Math.min(12,Math.round(r))),w=(e,r,i,a)=>{K(g,r,t,n,v.blur,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,e),g.uniform1i(v.blur.uniforms.u_input,0),g.uniform2f(v.blur.uniforms.u_res,t,n),g.uniform2f(v.blur.uniforms.u_axis,i,a),g.uniform1i(v.blur.uniforms.u_radius,C)},y)};return w(b.tex,x,1,0),w(x.tex,S,0,1),w(S.tex,x,1,0),w(x.tex,S,0,1),K(g,null,t,n,v.final,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,b.tex),g.uniform1i(v.final.uniforms.u_source,0),g.activeTexture(g.TEXTURE1),g.bindTexture(g.TEXTURE_2D,S.tex),g.uniform1i(v.final.uniforms.u_structure,1),g.uniform1f(v.final.uniforms.u_shadowThreshold,i),g.uniform1f(v.final.uniforms.u_highlightThreshold,a),g.uniform1f(v.final.uniforms.u_shadowSteps,o),g.uniform1f(v.final.uniforms.u_highlightSteps,s),g.uniform1f(v.final.uniforms.u_edgeSoftness,c),g.uniform1f(v.final.uniforms.u_bandBias,l),g.uniform3f(v.final.uniforms.u_shadowTint,u[0]/255,u[1]/255,u[2]/255),g.uniform3f(v.final.uniforms.u_highlightTint,d[0]/255,d[1]/255,d[2]/255),g.uniform1f(v.final.uniforms.u_colorSeparation,f),g.uniform1i(v.final.uniforms.u_preserveSkin,+!!p),g.uniform1f(v.final.uniforms.u_mix,m)},y),B(_,t,n)},d1={structureScale:{type:G,range:[1,12],step:1,default:5,desc:`How far texture is flattened into one color. Borders stay sharp`},shadowThreshold:{type:G,range:[.05,.65],step:.01,default:.34,desc:`Structural luminance below which pixels receive the authored shadow color`},highlightThreshold:{type:G,range:[.4,.98],step:.01,default:.77,desc:`Structural luminance above which pixels receive the authored highlight color`},shadowSteps:{type:G,range:[2,8],step:1,default:3,desc:`Broad value steps retained in the darker half`},highlightSteps:{type:G,range:[2,8],step:1,default:4,desc:`Broad value steps retained in the brighter half`},edgeSoftness:{type:G,range:[0,.35],step:.01,default:.03,desc:`Narrow transition zone around value-band boundaries`},bandBias:{type:G,range:[-.4,.4],step:.05,default:.03,desc:`Move structural detail toward shadow or highlight regions`},shadowTint:{type:M,default:[82,112,168],desc:`Authored color assigned to shadow value regions`},highlightTint:{type:M,default:[255,240,214],desc:`Authored color assigned to highlight value regions`},colorSeparation:{type:G,range:[0,1],step:.05,default:.4,desc:`Strength of distinct shadow and highlight colors`},preserveSkin:{type:I,default:!0,desc:`Reduce quantization and tinting on likely skin hues`},mix:{type:G,range:[0,1],step:.05,default:.95,desc:`Blend the structured cel-color result over the source`},palette:{type:J,default:d,desc:`Optional output palette quantization`}},f1={structureScale:d1.structureScale.default,shadowThreshold:d1.shadowThreshold.default,highlightThreshold:d1.highlightThreshold.default,shadowSteps:d1.shadowSteps.default,highlightSteps:d1.highlightSteps.default,edgeSoftness:d1.edgeSoftness.default,bandBias:d1.bandBias.default,shadowTint:d1.shadowTint.default,highlightTint:d1.highlightTint.default,colorSeparation:d1.colorSeparation.default,preserveSkin:d1.preserveSkin.default,mix:d1.mix.default,palette:{...d1.palette.default,options:{levels:256}}};var p1=V({name:`Anime Tone Bands`,func:(e,t=f1)=>{let n={...f1,...t},r=e.width,i=e.height,a=u1(e,r,i,n.structureScale,n.shadowThreshold,n.highlightThreshold,n.shadowSteps,n.highlightSteps,n.edgeSoftness,n.bandBias,n.shadowTint,n.highlightTint,n.colorSeparation,n.preserveSkin,n.mix);if(!a)return e;let o=Z(n.palette),s=o?a:v(a,r,i,n.palette);return w(`Anime Tone Bands`,`WebGL2`,`structure=${n.structureScale}${o?``:`+palettePass`}`),s??e},optionTypes:d1,options:f1,defaults:f1,description:`Cel shading: flat paint with crisp steps of light, and tinted shadows and highlights`,requiresGL:!0});let m1=null;const h1=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>m1||={prog:H(e,`#version 300 es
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
`,[`u_input`,`u_res`,`u_kappa`,`u_lambda`,`u_conductance`]),composite:H(e,`#version 300 es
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
`,[`u_diffused`,`u_source`])})(c),d=z(c);X(l,t,n);let f=L(c,`anisotropicDiffusion:src`,t,n);P(c,f,e);let p=sn(c,`anisotropicDiffusion:A16f`,t,n),m=sn(c,`anisotropicDiffusion:B16f`,t,n);if(!p||!m)return null;let h=f.tex,g=p,_=m,v=e=>{K(c,e,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,h),c.uniform1i(u.prog.uniforms.u_input,0),c.uniform2f(u.prog.uniforms.u_res,t,n),c.uniform1f(u.prog.uniforms.u_kappa,i),c.uniform1f(u.prog.uniforms.u_lambda,a),c.uniform1i(u.prog.uniforms.u_conductance,+!o)},d)},y=Math.max(1,Math.min(50,Math.round(r)));for(let e=0;e<y;e++){v(g),h=g.tex;let e=g;g=_,_=e}return K(c,null,t,n,u.composite,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,h),c.uniform1i(u.composite.uniforms.u_diffused,0),c.activeTexture(c.TEXTURE1),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.composite.uniforms.u_source,1)},d),B(l,t,n)},g1=`QUADRATIC`,_1={iterations:{type:G,range:[1,50],step:1,default:10,desc:`Number of diffusion passes`},kappa:{type:G,range:[1,200],step:1,default:30,desc:`Edge threshold — lower preserves weaker edges; higher smooths across stronger transitions`},lambda:{type:G,range:[.05,.25],step:.01,default:.2,desc:`Diffusion rate per iteration`},conductance:{type:R,options:[{name:`Exponential (sharp edges)`,value:`EXP`,desc:`Protects strong edges.`},{name:`Quadratic (wide edges)`,value:g1,desc:`Favors large smooth areas over small ones.`}],default:`EXP`,desc:`Edge-stopping function shape`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},v1={iterations:_1.iterations.default,kappa:_1.kappa.default,lambda:_1.lambda.default,conductance:_1.conductance.default,palette:{..._1.palette.default,options:{levels:256}}},y1=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))};var b1=V({name:`Anisotropic diffusion`,func:(e,t=v1)=>{let n=Math.round(y1(t.iterations,v1.iterations,1,50)),r=y1(t.kappa,v1.kappa,1,200),i=y1(t.lambda,v1.lambda,.05,.25),a=t.conductance===g1?g1:`EXP`,o=t.palette??v1.palette,s=e.width,c=e.height,l=h1(e,s,c,n,r,i,a===`EXP`);if(!l)return mn(s,c);let u=Z(o),d=u?l:v(l,s,c,o);return w(`Anisotropic diffusion`,`WebGL2`,`iter=${n} kappa=${r}${u?``:`+palettePass`}`),d??e},options:v1,optionTypes:_1,defaults:v1,requiresGL:!0});const x1=(e,t=0)=>Number.isFinite(e)?e:t,S1=e=>Math.max(0,Math.min(1,x1(e))),C1=(e,t,n)=>{let r=S1(t),i=Math.max(r,S1(n));return r+Math.round(S1(e)*15)/15*(i-r)},w1=e=>{let t=Math.max(0,Math.floor(x1(e)));return Math.floor(t/3)*3+1},T1=(e,t,n,r,i)=>{let a=S1(e),o=Math.max(0,x1(t,1)),s=Math.max(0,x1(n)),c=Math.max(0,x1(r,1)),l=Math.max(0,x1(i,1));return Math.min(l,a*o+a*s*c)},E1=`GRAYSCALE`,e0=`COLOR`,t0=`FULL`,n0=`PARTIAL`,r0={mode:{type:R,options:[{name:`Carta (16-gray)`,value:E1},{name:`Kaleido CFA (4096-color proxy)`,value:e0}],default:E1,desc:`Reflective monochrome ink or a printed color-filter-array proxy with 16 levels per color channel`},refreshMode:{type:R,options:[{name:`Full GC16 clear`,value:t0},{name:`Partial / direct`,value:n0}],default:n0,desc:`Full updates flash through clearing drives; partial updates retain a changed-pixel residual`},fullRefreshEvery:{type:G,range:[6,240],step:1,default:72,desc:`With video input, begin a full clearing waveform every N frames`},contrast:{type:G,range:[.5,2],step:.05,default:1.2,desc:`Contrast applied before the display's 16-state quantizer`},paperWhite:{type:G,range:[180,255],step:1,default:230,desc:`Brightest achievable reflective-paper value`},inkBlack:{type:G,range:[0,80],step:1,default:15,desc:`Darkest achievable charged-pigment value`},colorSaturation:{type:G,range:[0,1],step:.01,default:.55,desc:`Kaleido color-filter saturation; monochrome mode ignores it`},ghosting:{type:G,range:[0,1],step:.01,default:.25,desc:`Transition-dependent changed-pixel residual in partial refresh mode`},pixelGrid:{type:I,default:!1,desc:`Reveal the three-monochrome-pixel Kaleido color-cell boundaries`},texture:{type:G,range:[0,.3],step:.01,default:.06,desc:`Frame-invariant paper reflectance grain`},pageRefresh:{type:F,label:`Page refresh`,desc:`Run a short full clearing waveform`,action:(e,t)=>{e.triggerBurst(t,10,4)}},refreshRate:{type:G,range:[1,8],step:1,default:2,desc:`Animated update cadence in frames per second`},animate:{type:F,label:`Animate`,toggle:!0,desc:`Start or stop the update-waveform preview`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.refreshRate||2)}},palette:{type:J,default:d,desc:`Optional palette mapping applied after the display and refresh simulation`}},i0={mode:r0.mode.default,refreshMode:r0.refreshMode.default,fullRefreshEvery:r0.fullRefreshEvery.default,contrast:r0.contrast.default,paperWhite:r0.paperWhite.default,inkBlack:r0.inkBlack.default,colorSaturation:r0.colorSaturation.default,ghosting:r0.ghosting.default,pixelGrid:r0.pixelGrid.default,texture:r0.texture.default,refreshRate:r0.refreshRate.default,palette:{...r0.palette.default,options:{levels:256}}},a0=(e,t)=>typeof e==`number`&&Number.isFinite(e)?e:t,o0=(e,t,n)=>Math.max(t,Math.min(n,e)),s0=e=>o0(e,0,1),c0=(e,t)=>{let n=Math.imul(e>>>0,374761393)+Math.imul(t>>>0,668265263)+0x85ebca77>>>0;return n=Math.imul((n^n>>>13)>>>0,0x4bf19f61)>>>0,((n=(n^n>>>16)>>>0)&0xffffff)/0xffffff},l0=(e,t,n,r,i,a,o,s)=>{let c=e[t]/255,l=e[t+1]/255,u=e[t+2]/255,d=c*.2126+l*.7152+u*.0722,f=s0(.5+(d-.5)*r+s);if(!n){let e=C1(f,i,a)*255;return[e,e,e]}let p=Math.max(1/255,a-i),m=i+f*p,h=e=>(i+(e=>Math.round(S1(e)*15)/15)(s0((m+(e-d)*o*p-i)/p))*p)*255;return[h(c),h(l),h(u)]},u0=(e,t,n)=>{let r=Math.abs(e-t)/255,i=s0((r-.01)/.24),a=e>t?1.15:.85,o=s0(n*i*a);return e*(1-o)+t*o};let d0=null;const f0=(e,t,n,r)=>{if(t.prevTex&&t.w===n&&t.h===r)return t.prevTex;t.prevTex&&e.deleteTexture(t.prevTex);let i=e.createTexture();return i?(e.bindTexture(e.TEXTURE_2D,i),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,n,r,0,e.RGBA,e.UNSIGNED_BYTE,null),t.prevTex=i,t.prevBuf=null,t.w=n,t.h=r,i):null};var p0=V({history:{prevOutput:!0},name:`E-ink`,func:(e,t=i0)=>{let n=t.mode===e0?e0:E1,r=t.refreshMode===t0?t0:n0,i=o0(a0(t.contrast,i0.contrast),.5,2),a=o0(a0(t.inkBlack,i0.inkBlack),0,80)/255,o=o0(a0(t.paperWhite,i0.paperWhite),180,255)/255,s=Math.min(a,o-1/255),c=Math.max(o,s+1/255),l=s0(a0(t.colorSaturation,i0.colorSaturation)),u=s0(a0(t.ghosting,i0.ghosting)),d=o0(a0(t.texture,i0.texture),0,.3),p=o0(Math.round(a0(t.fullRefreshEvery,i0.fullRefreshEvery)),6,240),m=t.pixelGrid===!0,h=t.palette??i0.palette,g=t._prevOutput??null,_=Math.max(0,Math.floor(a0(t._frameIndex,0))),y=!!t._isAnimating,b=!!t._hasVideoInput,x=e.width,S=e.height,C=n===e0,T=r===t0,E=2;if(y&&T&&(E=b?_%p<2?_%p:2:_%4),q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:a,canvas:o}=t,f=(e=>d0||={eink:H(e,`#version 300 es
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
`,[`u_source`,`u_prev`,`u_res`,`u_hasPrev`,`u_isColor`,`u_contrast`,`u_inkBlack`,`u_paperWhite`,`u_colorSaturation`,`u_texture`,`u_pixelGrid`,`u_phase`,`u_isFullRefresh`,`u_isAnimLoop`,`u_ghosting`,`u_refreshIsPartial`]),prevTex:null,prevBuf:null,w:0,h:0})(a),p=z(a);X(o,x,S);let _=L(a,`eink:source`,x,S);P(a,_,e);let b=f0(a,f,x,S),D=!!(g&&g.length===x*S*4&&b);D&&b&&g&&(f.prevBuf&&f.prevBuf.length===g.length||(f.prevBuf=new Uint8ClampedArray(g.length)),f.prevBuf.set(g),a.bindTexture(a.TEXTURE_2D,b),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!0),a.texSubImage2D(a.TEXTURE_2D,0,0,0,x,S,a.RGBA,a.UNSIGNED_BYTE,f.prevBuf)),K(a,null,x,S,f.eink,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,_.tex),a.uniform1i(f.eink.uniforms.u_source,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,b),a.uniform1i(f.eink.uniforms.u_prev,1),a.uniform2f(f.eink.uniforms.u_res,x,S),a.uniform1i(f.eink.uniforms.u_hasPrev,+!!D),a.uniform1i(f.eink.uniforms.u_isColor,+!!C),a.uniform1f(f.eink.uniforms.u_contrast,i),a.uniform1f(f.eink.uniforms.u_inkBlack,s),a.uniform1f(f.eink.uniforms.u_paperWhite,c),a.uniform1f(f.eink.uniforms.u_colorSaturation,l),a.uniform1f(f.eink.uniforms.u_texture,d),a.uniform1i(f.eink.uniforms.u_pixelGrid,+!!m),a.uniform1i(f.eink.uniforms.u_phase,E),a.uniform1i(f.eink.uniforms.u_isFullRefresh,+!!T),a.uniform1i(f.eink.uniforms.u_isAnimLoop,+!!y),a.uniform1f(f.eink.uniforms.u_ghosting,u),a.uniform1i(f.eink.uniforms.u_refreshIsPartial,+(r===n0))},p);let O=B(o,x,S);if(O){let e=Z(h),t=e?O:v(O,x,S,h);if(t)return w(`E-ink`,`WebGL2`,`${n} ${r} phase=${E}${e?``:`+palettePass`}`),t}}}N(`E-ink`,!1,`fallback JS`);let D=f(e,!1),O=e.getContext(`2d`),k=D.getContext(`2d`);if(!O||!k)return e;let ee=O.getImageData(0,0,x,S).data,A=new Uint8ClampedArray(ee.length),te=!!(g&&g.length===A.length);for(let e=0;e<S;e+=1)for(let t=0;t<x;t+=1){let n=W(t,e,x);if(A[n+3]=ee[n+3],T&&y&&E<2){let e=(E===0?c:s)*255;A[n]=e,A[n+1]=e,A[n+2]=e;continue}let a=C?Math.min(w1(t),x-1):t,o=C?Math.min(w1(e),S-1):e,f=W(a,o,x),p=(c0(t,e)-.5)*d,h=l0(ee,f,C,i,s,c,l,p);C&&m&&(t%3==0||e%3==0)&&(h[0]*=.92,h[1]*=.92,h[2]*=.92);let _=te?g[n]*.2126+g[n+1]*.7152+g[n+2]*.0722:0;for(let e=0;e<3;e+=1)A[n+e]=r===n0&&te&&u>0?u0(h[e],C?g[n+e]:_,u):h[e]}return k.putImageData(new ImageData(A,x,S),0,0),Z(h)?D:v(D,x,S,h)??D},options:i0,optionTypes:r0,defaults:i0,description:`Reflective Carta/Kaleido proxy with 16 optical states, coarse color cells, waveform clears, and partial-update residuals.`,temporal:!0});u(()=>{d0=null});const m0={FULL:`FULL`,CORNER:`CORNER`},h0={IMAGE:`IMAGE`,CYAN:`CYAN`},g0=`#f2f5f7`,_0=`#35e0ff`,v0=`#ff4df0`,y0=`#3dff7a`,b0={layout:{type:R,options:[{name:`Full frame`,value:m0.FULL,desc:`The display replaces the image.`},{name:`Corner`,value:m0.CORNER,desc:`A small display on top of the image.`}],default:m0.FULL,desc:`Where the display is drawn`},size:{type:G,range:[.3,.9],step:.05,default:.5,desc:`Display size, as a share of the image's shorter side`,visibleWhen:e=>e.layout===m0.CORNER},trace:{type:R,options:[{name:`Image colors`,value:h0.IMAGE,desc:`Each point glows in its own color.`},{name:`Cyan`,value:h0.CYAN,desc:`One color, like a weather radar return.`}],default:h0.IMAGE,desc:`Color of the trace`},zoom:{type:G,range:[1,5],step:.1,default:1,desc:`Magnifies the center, to read images with little color`},intensity:{type:G,range:[.1,5],step:.1,default:1.4,desc:`Brightness of the trace`},readouts:{type:I,default:!0,desc:`Shows hue, saturation, brightness and clipping as numbers`},reflection:{type:G,range:[0,1],step:.05,default:.35,desc:`How strongly the glass reflects light and the image itself`}},x0={layout:b0.layout.default,size:b0.size.default,trace:b0.trace.default,zoom:b0.zoom.default,intensity:b0.intensity.default,readouts:b0.readouts.default,reflection:b0.reflection.default},S0=/* @__PURE__ */ new Map,C0=(e,t,n,r)=>{let{width:i,height:a}=e.canvas,o=`${i}x${a}:${n}`,s=S0.get(t);if(s?.key!==o){s&&ce(s.canvas);let n=f(e.canvas,!1);r(n.getContext(`2d`)),s={key:o,canvas:n},S0.set(t,s)}e.drawImage(s.canvas,0,0)};var w0=V({name:`Black Glass Vectorscope`,func:(e,t=x0)=>{let{layout:n,size:r,trace:i,zoom:a,intensity:o,readouts:s,reflection:l}={...x0,...t},u=n===m0.CORNER,d=f(e,u),p=d.getContext(`2d`);if(!p)return e;let{width:m,height:h}=e,g=Math.min(m,h),_=u?g*r:g,v=u?g*.03:0,y=u?_:m,b=u?_:h,x=u?m-y-v:0,S=u?h-b-v:0,C=x+y/2,T=S+b/2+_*.02,E=_*.36,D=Math.max(1,_/420),k=ee(e),A=O(k),ne=()=>{p.beginPath(),p.roundRect(x,S,y,b,u?_*.05:0)};p.save(),ne(),p.clip();let j=[x,S,y,b].join();C0(p,`glass`,j,e=>{let t=e.createRadialGradient(C,T,0,C,T,Math.max(y,b)*.75);t.addColorStop(0,`#0b0e12`),t.addColorStop(.6,`#050608`),t.addColorStop(1,`#000000`),e.fillStyle=t,e.fillRect(x,S,y,b)}),ht(p,k,{cx:C,cy:T,radius:E},{zoom:a,intensity:o,tint:i===h0.CYAN?[53,224,255]:null,useGL:t._webglAcceleration!==!1});let M=e=>`600 ${_*e}px "Helvetica Neue", "Segoe UI", Arial, sans-serif`,re=(e,t)=>{let n=e*Math.PI/180;return[C+Math.sin(n)*E*t,T-Math.cos(n)*E*t]},N=_>=200;p.textBaseline=`middle`,p.textAlign=`center`,p.lineCap=`round`,p.lineWidth=D,p.strokeStyle=`rgba(242, 245, 247, 0.28)`,p.setLineDash([D*3,D*4]);for(let e of[1/3,2/3])p.beginPath(),p.arc(C,T,E*e,0,Math.PI*2),p.stroke();p.setLineDash([]),p.strokeStyle=g0,p.fillStyle=g0,p.beginPath(),p.arc(C,T,E,0,Math.PI*2);for(let e=0;e<360;e+=5)p.moveTo(...re(e,1)),p.lineTo(...re(e,e%10==0?1.06:1.03));if(p.stroke(),N){p.font=M(.028);for(let e=0;e<360;e+=30){let[t,n]=re(e,1.13);p.fillText(String(e/10),t,n)}}for(let{label:e,rgb:t}of Se){let n=te(t[0]*.75,t[1]*.75,t[2]*.75),r=Math.hypot(n.x,n.y)*a;if(r>.95)continue;let[i,o]=re(c(n.x,n.y),r),s=_*.013;p.strokeStyle=_0,p.beginPath(),p.moveTo(i,o-s),p.lineTo(i+s,o),p.lineTo(i,o+s),p.lineTo(i-s,o),p.closePath(),p.stroke(),N&&(p.font=M(.022),p.fillStyle=_0,p.textAlign=`left`,p.fillText(e.toUpperCase(),i+s*1.5,o-s*1.2),p.textAlign=`center`)}A.hue!==null&&(p.strokeStyle=v0,p.fillStyle=v0,p.lineWidth=D*1.6,p.beginPath(),p.moveTo(C,T),p.lineTo(...re(A.hue,.97)),p.stroke(),p.beginPath(),p.moveTo(...re(A.hue,1)),p.lineTo(...re(A.hue-3.5,1.08)),p.lineTo(...re(A.hue+3.5,1.08)),p.closePath(),p.fill(),p.lineWidth=D),p.strokeStyle=g0,p.lineWidth=D*1.8;let P=_*.022;if(p.beginPath(),p.moveTo(C-P,T),p.lineTo(C+P,T),p.moveTo(C,T-P*.7),p.lineTo(C,T+P),p.moveTo(C-P*.45,T+P),p.lineTo(C+P*.45,T+P),p.stroke(),p.lineWidth=D,s&&N){let e=A.hue===null?`---`:String(Math.round(A.hue)%360).padStart(3,`0`),t=_*.13,n=_*.05,r=T-E*1.2-n;p.strokeStyle=g0,p.fillStyle=`#000`,p.beginPath(),p.rect(C-t/2,r,t,n),p.fill(),p.stroke(),p.fillStyle=g0,p.font=M(.036),p.fillText(e,C,r+n*.54),p.font=M(.022),p.fillStyle=y0,p.textAlign=`right`,p.fillText(`HUE`,C-t*.62,r+n*.54);let i=_*.045,o=(e,t,n,r,i)=>{p.textAlign=n<C?`left`:`right`,p.font=M(.02),p.fillStyle=`rgba(242, 245, 247, 0.72)`,p.fillText(e,n,r),p.font=M(.034),p.fillStyle=i,p.fillText(t,n,r+_*.034)},s=e=>`${Math.round(e*100)}%`,c=S+b-i-_*.045;o(`SAT`,s(A.saturation),x+i,S+i,y0),o(`LUM`,s(A.luminance),x+y-i,S+i,y0),o(`RNG`,`${a.toFixed(1)}×`,x+i,c,_0),o(`CLIP`,s(A.clipped),x+y-i,c,A.clipped>.05?`#ffb52e`:y0)}return l>0&&(p.save(),p.globalCompositeOperation=`screen`,p.globalAlpha=l*.12,p.translate(x+y,S),p.scale(-1,1),p.drawImage(e,0,0,y,b),p.restore(),C0(p,`sheen`,`${j}:${l}`,e=>{let t=e.createLinearGradient(x,S,x+y*.62,S+b);t.addColorStop(0,`rgba(210, 226, 255, ${.2*l})`),t.addColorStop(.42,`rgba(210, 226, 255, ${.05*l})`),t.addColorStop(.425,`rgba(210, 226, 255, 0)`),e.fillStyle=t,e.fillRect(x,S,y,b)})),p.restore(),u&&(ne(),p.strokeStyle=`rgba(255, 255, 255, 0.22)`,p.stroke()),w(`Black Glass Vectorscope`,`JS`,`zoom=${a}`),d},optionTypes:b0,options:x0,defaults:x0,description:`Plots the image's colors on a black-glass cockpit display with live readouts`});const T0={blockSize:{type:G,range:[4,32],step:1,default:16,desc:`Macro-block size for motion compensation`},motionThreshold:{type:G,range:[0,100],step:1,default:20,desc:`Per-pixel error threshold for accepting a block's motion match`},displacement:{type:G,range:[0,30],step:1,default:8,desc:`Motion-vector search radius in pixels`},keyframeInterval:{type:G,range:[0,120],step:1,default:24,desc:`Frames between clean keyframe refreshes (0 = never refresh — smear forever)`},corruptChance:{type:G,range:[0,1],step:.01,default:.15,desc:`Probability a block's motion vector is corrupted (bloom/tearing)`},channelShift:{type:G,range:[0,10],step:1,default:2,desc:`RGB channel misalignment in pixels on moshed blocks`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:12,desc:`How often to redraw an animated still`},animate:{type:F,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},E0={blockSize:T0.blockSize.default,motionThreshold:T0.motionThreshold.default,displacement:T0.displacement.default,keyframeInterval:T0.keyframeInterval.default,corruptChance:T0.corruptChance.default,channelShift:T0.channelShift.default,animSpeed:T0.animSpeed.default,palette:{...T0.palette.default,options:{levels:256}}},ev=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}};let tv=null;const nv=(e,t,n,r)=>{let i=S(e),a=i&&Y();if(!i||!a)return null;let{gl:o,canvas:s}=a,{width:c,height:l,cellSize:u,mode:d}=e,{w:f,h:p}=i;tv??=H(o,`#version 300 es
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
`,[`u_held`,`u_field`,`u_damage`,`u_size`,`u_cell`]);let{uniforms:m}=tv,h=new Int32Array(n.length*4);n.forEach(({x:e,y:t,red:n},i)=>{let a=Math.min(u,c-i%f*u),o=Math.min(u,l-Math.floor(i/f)*u),s=Math.floor(r*se(d)*a*o+.001);h.set([e,t,n,s],i*4)});let g=fe(o,`datamosh:damage`,f,p,`ivec4`);o.bindTexture(o.TEXTURE_2D,g.tex),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!1),o.texSubImage2D(o.TEXTURE_2D,0,0,0,f,p,o.RGBA_INTEGER,o.INT,h),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!0);let _=y(o,`datamosh:held`,t,c,l);return X(s,c,l),K(o,null,c,l,tv,()=>{[[_,m.u_held],[i,m.u_field],[g,m.u_damage]].forEach(([e,t],n)=>{o.activeTexture(o.TEXTURE0+n),o.bindTexture(o.TEXTURE_2D,e.tex),o.uniform1i(t,n)}),o.uniform2i(m.u_size,c,l),o.uniform1i(m.u_cell,u)},z(o)),o.isContextLost()?null:B(s,c,l)};var rv=V({history:{prevInput:!0,prevOutput:!0},name:`Datamosh`,func:(e,t=E0)=>{let n=U(t.blockSize,E0.blockSize,4,32,!0),r=U(t.motionThreshold,E0.motionThreshold,0,100),i=U(t.displacement,E0.displacement,0,30,!0),a=U(t.keyframeInterval,E0.keyframeInterval,0,120,!0),o=U(t.corruptChance,E0.corruptChance,0,1),s=U(t.channelShift,E0.channelShift,0,10,!0),c=mt(t.palette,E0.palette),l=t._prevInput??null,u=t._prevOutput??null,d=Number(t._frameIndex??0),p=e.getContext(`2d`);if(!p)return e;let m=e.width,h=e.height,g=p.getImageData(0,0,m,h).data,_=t._wasmAcceleration!==!1,y=t=>{let n=f(e,!1),r=n.getContext(`2d`);if(!r)return e;let i=new Uint8ClampedArray(t.length);return T(t,i,m,h,c,_),r.putImageData(new ImageData(i,m,h),0,0),n};if(!l||!u||l.length!==g.length||u.length!==g.length||a>0&&d%a===0)return y(g);let b=r/100*255,x={current:g,previous:l,width:m,height:h,cellSize:n,searchRadius:Math.min(i,n*2),mode:ar.LUMA},S=ev(d*7919+31337),C=Array.from({length:Math.ceil(m/n)*Math.ceil(h/n)},()=>{let e=()=>Math.round((S()-.5)*(i+4)*2),t=S()<o;return{x:t?e():0,y:t?e():0,red:s>0?Math.round((S()-.5)*s*2):0}});if(t._webglAcceleration!==!1){let e=nv(x,u,C,b);if(e)return w(`Datamosh`,`WebGL2`,`block=${n} radius=${x.searchRadius}`),v(e,m,h,c,_)||e}let E=new Uint8ClampedArray(g.length),{vectors:D}=le(x,b,!1);return D.forEach((e,t)=>{let{x:r,y:i,red:a}=C[t],o=e.error<=b,s=(o?e.dx:0)+r,c=(o?e.dy:0)+i,l=Math.ceil(m/n),d=t%l*n,f=Math.floor(t/l)*n;for(let e=f;e<Math.min(f+n,h);e++)for(let t=d;t<Math.min(d+n,m);t++){let n=Math.max(0,Math.min(m-1,t+s)),r=Math.max(0,Math.min(h-1,e+c)),i=W(n,r,m),o=W(Math.max(0,Math.min(m-1,n+a)),r,m),l=W(t,e,m);E[l]=u[o],E[l+1]=u[i+1],E[l+2]=u[i+2],E[l+3]=u[i+3]}}),w(`Datamosh`,`JS`,`block=${n} radius=${x.searchRadius}`),y(E)},options:E0,optionTypes:T0,defaults:E0,noWASM:`Per-block full-search motion estimation plus a motion-compensated gather from the previous output frame; the heavy work is the SAD search, not vectorisable pixel math.`,temporal:!0});const iv=e=>Number.isFinite(e)?Math.min(1,Math.max(0,e)):0,av=(e,t)=>{let n=iv(e),r=.2+.8*Math.sqrt(Math.max(0,4*n*(1-n)));return iv(t)*.25*r},ov=(e,t,n)=>{let r=Math.imul(Math.floor(e),521288629)^Math.imul(Math.floor(t),0x5f356495)^(n|0);return r=Math.imul(r^r>>>16,73244475),(((r=Math.imul(r^r>>>16,73244475))^r>>>16)>>>0)/4294967296},sv=e=>e*e*(3-2*e),cv=(e,t,n)=>{let r=Math.floor(e),i=Math.floor(t),a=sv(e-r),o=sv(t-i),s=ov(r,i,n)*(1-a)+ov(r+1,i,n)*a,c=ov(r,i+1,n)*(1-a)+ov(r+1,i+1,n)*a;return s*(1-o)+c*o},lv=(e,t,n)=>(cv(e,t,n)+cv(e+19.1,t+7.3,n+11)+cv(e+3.7,t+29.9,n+29)+cv(e+41.3,t+17.7,n+47)-2)*.5,uv=(e,t,n,r,i=.5,a=.5)=>{let o=Math.max(1,Number.isFinite(e)?e:1),s=o*Math.max(1,Number.isFinite(t)?t:1)/307200,c=o/640,l=e=>.75+iv(e)*.5;return{dust:Math.min(64,Math.max(0,Math.round(iv(n)*24*s*l(i)))),scratches:iv(r)===0?0:Math.min(16,Math.max(1,Math.round(iv(r)*6*c*l(a))))}},dv={contrast:{type:G,range:[1,5],step:.1,default:3,desc:`Extreme contrast boost`},saturation:{type:G,range:[1,5],step:.1,default:3,desc:`Extreme saturation boost`},posterize:{type:G,range:[4,64],step:1,default:16,desc:`Colour reduction — fewer levels = more banded, fried look`},blockiness:{type:G,range:[0,1],step:.01,default:.3,desc:`JPEG-like block artifact intensity — for authentic JPEG artifacts, chain the JPEG Artifact filter after this one`},noise:{type:G,range:[0,1],step:.01,default:.15,desc:`Random noise grain amount`},sharpness:{type:G,range:[0,3],step:.05,default:1.5,desc:`Over-sharpening intensity`},glow:{type:G,range:[0,2],step:.05,default:.6,desc:`Blown-highlight bloom — bright areas bleed and oversaturate`},chromaShift:{type:G,range:[0,8],step:.5,default:2,desc:`RGB channel misalignment from re-compression`},warmth:{type:G,range:[0,1],step:.01,default:.3,desc:`Warm color cast toward orange/red`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:8,desc:`Preview animation frame rate`},animate:{type:F,label:`Animate`,toggle:!0,desc:`Start or stop frame-varying noise in the fried-image preview`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||8)}},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},fv={contrast:dv.contrast.default,saturation:dv.saturation.default,posterize:dv.posterize.default,blockiness:dv.blockiness.default,noise:dv.noise.default,sharpness:dv.sharpness.default,glow:dv.glow.default,chromaShift:dv.chromaShift.default,warmth:dv.warmth.default,animSpeed:dv.animSpeed.default,palette:{...dv.palette.default,options:{levels:256}}};let pv=null;const mv=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},hv=e=>Math.max(0,Math.min(255,e)),gv=(e,t,n)=>{e/=255,t/=255,n/=255;let r=Math.max(e,t,n),i=Math.min(e,t,n),a=(r+i)/2;if(r===i)return[0,0,a];let o=r-i,s=a>.5?o/(2-r-i):o/(r+i);return[r===e?((t-n)/o+(t<n?6:0))/6:r===t?((n-e)/o+2)/6:((e-t)/o+4)/6,s,a]},_v=(e,t,n)=>{if(t===0){let e=Math.round(n*255);return[e,e,e]}let r=(e,t,n)=>(n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*(2/3-n)*6:e),i=n<.5?n*(1+t):n+t-n*t,a=2*n-i;return[Math.round(r(a,i,e+1/3)*255),Math.round(r(a,i,e)*255),Math.round(r(a,i,e-1/3)*255)]};var vv=V({name:`Deep fry`,func:(e,t=fv)=>{let{contrast:n,saturation:r,posterize:a,blockiness:s,noise:c,sharpness:l,glow:u,chromaShift:d,warmth:p,palette:m}=t,h=t._frameIndex||0,g=e.width,_=e.height;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:i,canvas:o}=t,f=(e=>pv||={df:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_contrast`,`u_saturation`,`u_posterize`,`u_blockiness`,`u_noise`,`u_sharpness`,`u_glow`,`u_chromaShift`,`u_warmth`,`u_seed`,`u_levels`])})(i),y=z(i);X(o,g,_);let b=L(i,`deepFry:source`,g,_);P(i,b,e),K(i,null,g,_,f.df,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,b.tex),i.uniform1i(f.df.uniforms.u_source,0),i.uniform2f(f.df.uniforms.u_res,g,_),i.uniform1f(f.df.uniforms.u_contrast,n),i.uniform1f(f.df.uniforms.u_saturation,r),i.uniform1f(f.df.uniforms.u_posterize,a),i.uniform1f(f.df.uniforms.u_blockiness,s),i.uniform1f(f.df.uniforms.u_noise,c),i.uniform1f(f.df.uniforms.u_sharpness,l),i.uniform1f(f.df.uniforms.u_glow,u),i.uniform1f(f.df.uniforms.u_chromaShift,d),i.uniform1f(f.df.uniforms.u_warmth,p),i.uniform1f(f.df.uniforms.u_seed,(h*7919+31337)%1e6*.001);let e=Z(m),t=m.options;i.uniform1f(f.df.uniforms.u_levels,e?t?.levels??256:256)},y);let x=B(o,g,_);if(x){let e=Z(m),t=e?x:v(x,g,_,m);if(t)return w(`Deep fry`,`WebGL2`,`c=${n} s=${r}${e?``:`+palettePass`}`),t}}}N(`Deep fry`,!1,`fallback JS`);let y=f(e,!1),x=e.getContext(`2d`),S=y.getContext(`2d`);if(!x||!S)return e;let C=x.getImageData(0,0,g,_).data,T=mv(h*7919+31337),E=new Float32Array(C.length);if(d>0)for(let e=0;e<_;e++)for(let t=0;t<g;t++){let n=W(t,e,g),r=W(Math.max(0,Math.min(g-1,t-Math.round(d))),e,g),i=W(Math.max(0,Math.min(g-1,t+Math.round(d))),e,g);E[n]=C[r],E[n+1]=C[n+1],E[n+2]=C[i+2],E[n+3]=C[n+3]}else for(let e=0;e<C.length;e++)E[e]=C[e];let D=n*1.2;for(let e=0;e<E.length;e+=4)for(let t=0;t<3;t++){let n=E[e+t]/255;n=(n-.5)*D+.5,n=n<.1?n*.3:n,n=n>.9?1-(1-n)*.3:n,E[e+t]=hv(n*255)}for(let e=0;e<E.length;e+=4){let[t,n,i]=gv(E[e],E[e+1],E[e+2]),[a,o,s]=_v(t,Math.min(1,n*r),i);E[e]=a,E[e+1]=o,E[e+2]=s}if(p>0)for(let e=0;e<E.length;e+=4)E[e]=hv(E[e]+p*60),E[e+1]=hv(E[e+1]+p*20),E[e+2]=hv(E[e+2]-p*30);if(a<64){let e=255/Math.max(1,a-1);for(let t=0;t<E.length;t+=4)E[t]=hv(Math.round(Math.round(E[t]/e)*e)),E[t+1]=hv(Math.round(Math.round(E[t+1]/e)*e)),E[t+2]=hv(Math.round(Math.round(E[t+2]/e)*e))}if(s>0)for(let e=0;e<_;e+=8)for(let t=0;t<g;t+=8){let n=0,r=0,i=0,a=0,o=Math.min(8,g-t),c=Math.min(8,_-e);for(let s=0;s<c;s++)for(let c=0;c<o;c++){let o=W(t+c,e+s,g);n+=E[o],r+=E[o+1],i+=E[o+2],a++}let l=n/a,u=r/a,d=i/a;for(let n=0;n<c;n++)for(let r=0;r<o;r++){let i=W(t+r,e+n,g);E[i]=E[i]*(1-s)+l*s,E[i+1]=E[i+1]*(1-s)+u*s,E[i+2]=E[i+2]*(1-s)+d*s}}if(l>0){let e=new Float32Array(E.length);for(let t=0;t<_;t++)for(let n=0;n<g;n++){let r=0,i=0,a=0,o=0;for(let e=-1;e<=1;e++)for(let s=-1;s<=1;s++){let c=W(Math.max(0,Math.min(g-1,n+s)),Math.max(0,Math.min(_-1,t+e)),g);r+=E[c],i+=E[c+1],a+=E[c+2],o++}let s=W(n,t,g);e[s]=r/o,e[s+1]=i/o,e[s+2]=a/o}for(let t=0;t<E.length;t+=4)E[t]=hv(E[t]+l*(E[t]-e[t])),E[t+1]=hv(E[t+1]+l*(E[t+1]-e[t+1])),E[t+2]=hv(E[t+2]+l*(E[t+2]-e[t+2]))}if(u>0)for(let e=0;e<E.length;e+=4){let t=(.299*E[e]+.587*E[e+1]+.114*E[e+2])/255;if(t>.45){let n=Math.min(1,(t-.45)/.5)*u;E[e]=hv(E[e]+E[e]/255*n*255),E[e+1]=hv(E[e+1]+E[e+1]/255*n*255),E[e+2]=hv(E[e+2]+E[e+2]/255*n*255)}}let O=new Uint8ClampedArray(C.length);for(let e=0;e<_;e++)for(let t=0;t<g;t++){let n=W(t,e,g),r=E[n],a=E[n+1],s=E[n+2];if(c>0){let e=(T()-.5)*c*255;r=hv(r+e),a=hv(a+e),s=hv(s+e)}let l=o(m,b(r,a,s,C[n+3]),m.options,!1);i(O,n,l[0],l[1],l[2],C[n+3])}return S.putImageData(new ImageData(O,g,_),0,0),y},options:fv,optionTypes:dv,defaults:fv,temporal:!0});let yv=null;const bv=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>yv||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_levels`,`u_lineWidth`,`u_lineColor`,`u_fillMode`])})(c),d=z(c);X(l,t,n);let f=L(c,`contourLines:source`,t,n);return P(c,f,e),K(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.prog.uniforms.u_source,0),c.uniform1f(u.prog.uniforms.u_levels,r),c.uniform1f(u.prog.uniforms.u_lineWidth,i),c.uniform3f(u.prog.uniforms.u_lineColor,a[0],a[1],a[2]),c.uniform1i(u.prog.uniforms.u_fillMode,o)},d),B(l,t,n)},xv={LINES:`LINES`,FILLED:`FILLED`,BOTH:`BOTH`},Sv={levels:{type:G,range:[3,30],step:1,default:10,desc:`Number of endpoint-preserving luminance bands`},lineWidth:{type:G,range:[.1,4],step:.1,default:1,desc:`Contour line thickness in pixels`},lineColor:{type:M,default:[0,0,0],desc:`Contour line color`},fillMode:{type:R,options:[{name:`Lines only`,value:xv.LINES},{name:`Filled bands`,value:xv.FILLED},{name:`Lines + Fill`,value:xv.BOTH}],default:xv.BOTH,desc:`Show contour lines, filled bands, or both`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},Cv={levels:Sv.levels.default,lineWidth:Sv.lineWidth.default,lineColor:Sv.lineColor.default,fillMode:Sv.fillMode.default,palette:{...Sv.palette.default,options:{levels:256}}},wv=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))};var Tv=V({name:`Contour Lines`,func:(e,t=Cv)=>{let n=Math.round(wv(t.levels,Cv.levels,3,30)),r=wv(t.lineWidth,Cv.lineWidth,.1,4),i=((e,t)=>Array.isArray(e)&&e.length>=3&&e.slice(0,3).every(e=>Number.isFinite(Number(e)))?e.slice(0,3).map(e=>Math.max(0,Math.min(255,Number(e)))):t)(t.lineColor,Cv.lineColor),a=Object.values(xv).includes(t.fillMode)?t.fillMode:Cv.fillMode,o=t.palette??Cv.palette,s=e.width,c=e.height,l=a===xv.LINES?0:a===xv.FILLED?1:2,u=bv(e,s,c,n,r,[i[0],i[1],i[2]],l);if(!u)return e;let d=Z(o),f=d?u:v(u,s,c,o);return w(`Contour Lines`,`WebGL2`,`levels=${n} lw=${r}${d?``:`+palettePass`}`),f??e},optionTypes:Sv,options:Cv,defaults:Cv,requiresGL:!0});const Ev={pointCount:{type:G,range:[50,800],step:10,default:300,desc:`Number of triangulation vertices`},edgeWeight:{type:G,range:[0,1],step:.05,default:.5,desc:`Bias points toward image edges vs random`},showEdges:{type:I,default:!1,desc:`Draw triangle outlines`},seed:{type:G,range:[0,999],step:1,default:42,desc:`Random seed for point placement`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},ey={pointCount:Ev.pointCount.default,edgeWeight:Ev.edgeWeight.default,showEdges:Ev.showEdges.default,seed:Ev.seed.default,palette:{...Ev.palette.default,options:{levels:256}}},ty=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},ny=(e,t,n,r)=>{let{x:i,y:a}=e[t],{x:o,y:s}=e[n],{x:c,y:l}=e[r],u=2*(i*(s-l)+o*(l-a)+c*(a-s));if(Math.abs(u)<1e-10)return{a:t,b:n,c:r,centerX:0,centerY:0,reach:-1};let d=((i*i+a*a)*(s-l)+(o*o+s*s)*(l-a)+(c*c+l*l)*(a-s))/u,f=((i*i+a*a)*(c-o)+(o*o+s*s)*(i-c)+(c*c+l*l)*(o-i))/u;return{a:t,b:n,c:r,centerX:d,centerY:f,reach:(i-d)*(i-d)+(a-f)*(a-f)}},ry=({a:e,b:t,c:n},r)=>e===r||t===r||n===r,iy=(e,t,n)=>{let r=Math.max(t,n)*2,i=[{x:-r,y:-r},{x:t+r*2,y:-r},{x:t/2,y:n+r*2},...e],a=[ny(i,0,1,2)];for(let e=3;e<i.length;e++){let{x:t,y:n}=i[e],r=[],o=[];for(let e of a){let i=t-e.centerX,a=n-e.centerY;(i*i+a*a<e.reach?r:o).push(e)}for(let t of r){let{a:n,b:a,c:s}=t;for(let[c,l]of[[n,a],[a,s],[s,n]])r.some(e=>e!==t&&ry(e,c)&&ry(e,l))||o.push(ny(i,c,l,e))}a=o}return{triangles:a.filter(e=>e.a>2&&e.b>2&&e.c>2),points:i}};var ay=V({name:`Delaunay`,func:(e,t=ey)=>{let n={...ey,...t},r=Number(n.pointCount)||ey.pointCount,i=Math.max(0,Math.min(1,Number(n.edgeWeight)||0)),a=!!n.showEdges,s=Number(n.seed)||0,c=n.palette??ey.palette,l=f(e,!1),u=e.getContext(`2d`),d=l.getContext(`2d`);if(!u||!d)return e;let p=e.width,m=e.height,h=u.getImageData(0,0,p,m).data,g=ty(s);if(p<=1||m<=1)return d.putImageData(new ImageData(new Uint8ClampedArray(h),p,m),0,0),l;let _=p*m,v=Math.min(800,_>5e5?500:800),y=Math.max(4,Math.min(r|0,v));y<(r|0)&&w(`Delaunay`,`JS`,`points=${y}<-${r|0} (capped for ${p}x${m} image)`);let x=(e,t)=>{let n=W(e,t,p);return .2126*h[n]+.7152*h[n+1]+.0722*h[n+2]},S=(e,t)=>{if(e<1||t<1||e>=p-1||t>=m-1)return 0;let n=x(e-1,t-1),r=x(e+1,t-1),i=x(e-1,t+1),a=x(e+1,t+1),o=2*(x(e+1,t)-x(e-1,t)),s=2*(x(e,t+1)-x(e,t-1)),c=r-n+o+a-i,l=i-n+s+a-r;return Math.fround(Math.sqrt(c*c+l*l))},C=[{x:0,y:0},{x:p-1,y:0},{x:p-1,y:m-1},{x:0,y:m-1}],T=new Set(C.map(e=>`${e.x},${e.y}`)),E=Math.max(0,y-C.length),D=0;for(;C.length<y&&D<Math.max(32,E*8);){D++;let e;if(g()<i){let t=0,n=0,r=-1;for(let e=0;e<5;e++){let e=Math.floor(g()*p),i=Math.floor(g()*m),a=S(e,i);a>r&&(r=a,t=e,n=i)}e={x:t,y:n}}else e={x:Math.floor(g()*p),y:Math.floor(g()*m)};let t=`${e.x},${e.y}`;T.has(t)||(T.add(t),C.push(e))}let{triangles:O,points:k}=iy(C,p,m),ee=new Uint8ClampedArray(h),A=new Uint32Array(ee.buffer),te=/* @__PURE__ */ new Uint8ClampedArray(4),ne=new Uint32Array(te.buffer),j=(e,t,n)=>(te.set([e,t,n,0]),ne[0]),M=j(30,30,30),re=new Int32Array(m),N=new Int32Array(m);for(let{a:e,b:t,c:n}of O){let{x:r,y:i}=k[e],{x:s,y:l}=k[t],{x:u,y:d}=k[n],f=Math.min(r,s,u),m=Math.max(r,s,u),g=Math.min(i,l,d),_=Math.max(i,l,d),v=(l-d)*(r-u)+(u-s)*(i-d);if(v===0)continue;let y=Math.sign(v),x=[(l-d)*y,(d-i)*y,(i-l)*y],S=0,C=0,w=0,T=0;for(let e=g;e<=_;e++){let t=((u-s)*(e-d)-(l-d)*u)*y,n=((r-u)*(e-d)-(d-i)*u)*y,a=[t,n,v*y-t-n],o=f,c=m;for(let e=0;e<3;e++){let t=x[e],n=a[e];t>0?o=Math.max(o,Math.ceil(-n/t)):t<0?c=Math.min(c,Math.floor(n/-t)):n<0&&(c=-1)}re[e]=o,N[e]=c;for(let t=W(o,e,p);t<=W(c,e,p);t+=4){let e=h[t+3]/255;S+=h[t]*e,C+=h[t+1]*e,w+=h[t+2]*e,T+=e}}let E=T>0?Math.round(S/T):0,D=T>0?Math.round(C/T):0,O=T>0?Math.round(w/T):0,ee=o(c,b(E,D,O,255),c.options,!1),te=j(ee[0],ee[1],ee[2]);for(let e=g;e<=_;e++)for(let t=re[e];t<=N[e];t++){let n=e*p+t,o=te;if(a){let n=(l-d)/v*(t-u)+(u-s)/v*(e-d),a=(d-i)/v*(t-u)+(r-u)/v*(e-d);(n<.02||a<.02||1-n-a<.02)&&(o=M)}A[n]=A[n]&0xff000000|o}}return d.putImageData(new ImageData(ee,p,m),0,0),l},optionTypes:Ev,options:ey,defaults:ey,noWASM:`Bowyer-Watson adds the points one at a time, each to the triangles that the last ones left. With its circles kept, it takes a millisecond or two.`,noGL:`The triangles depend on each other, so the CPU finds them. It fills them row by row in less time than a readback takes, so there is little left for the GPU.`});const oy={TOPOGRAPHIC:`TOPOGRAPHIC`,BATHYMETRIC:`BATHYMETRIC`,THERMAL:`THERMAL`},sy={[oy.TOPOGRAPHIC]:[[0,100,0],[34,139,34],[144,238,144],[255,255,150],[210,180,80],[160,82,45],[139,90,43],[200,200,200],[255,255,255]],[oy.BATHYMETRIC]:[[0,0,80],[0,0,140],[0,50,180],[0,100,200],[50,150,220],[100,200,240],[180,230,250],[220,240,255],[245,250,255]],[oy.THERMAL]:[[0,0,50],[20,0,100],[80,0,140],[160,0,100],[220,60,20],[255,160,0],[255,220,50],[255,255,150],[255,255,255]]},cy=(e,t)=>{let n=Math.max(0,Math.min(1,t))*(e.length-1),r=Math.floor(n),i=n-r;if(r>=e.length-1)return[e[e.length-1][0],e[e.length-1][1],e[e.length-1][2]];let a=e[r],o=e[r+1];return[Math.round(a[0]+(o[0]-a[0])*i),Math.round(a[1]+(o[1]-a[1])*i),Math.round(a[2]+(o[2]-a[2])*i)]},ly={bands:{type:G,range:[3,20],step:1,default:8,desc:`Number of elevation bands`},colormap:{type:R,options:[{name:`Topographic`,value:oy.TOPOGRAPHIC},{name:`Bathymetric`,value:oy.BATHYMETRIC},{name:`Thermal`,value:oy.THERMAL}],default:oy.TOPOGRAPHIC,desc:`Color scheme for the contour bands`},lineColor:{type:M,default:[40,30,20],desc:`Iso-contour line color`},lineWidth:{type:G,range:[0,3],step:.1,default:1,desc:`Contour line thickness in pixels (0 disables lines)`},lineOpacity:{type:G,range:[0,1],step:.05,default:1,desc:`Contour line opacity`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},uy={bands:ly.bands.default,colormap:ly.colormap.default,lineColor:ly.lineColor.default,lineWidth:ly.lineWidth.default,lineOpacity:ly.lineOpacity.default,palette:{...ly.palette.default,options:{levels:256}}},dy=Object.values(oy);let fy=null;var py=V({name:`Contour Map`,func:(e,t=uy)=>{let n=U(t.bands,uy.bands,3,20,!0),r=pt(t.colormap,dy,uy.colormap),a=ft(t.lineColor,uy.lineColor),s=U(t.lineWidth,uy.lineWidth,0,3,!1),c=U(t.lineOpacity,uy.lineOpacity,0,1,!1),l=t.palette??uy.palette,u=e.width,d=e.height,p=sy[r]||sy[oy.TOPOGRAPHIC];if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:i,canvas:o}=t,f=(e=>fy||={cm:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform int   u_bands;
uniform int   u_stopCount;
uniform vec3  u_stops[9];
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
    for (int i = 0; i < 9; i++) {
      if (i == u_stopCount - 1) last = u_stops[i];
    }
    return last;
  }
  vec3 a = u_stops[0];
  vec3 b = u_stops[1];
  for (int i = 0; i < 9; i++) {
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
`,[`u_source`,`u_bands`,`u_stopCount`,`u_stops`,`u_levels`,`u_texel`,`u_lineColor`,`u_lineWidth`,`u_lineOpacity`])})(i),m=z(i);X(o,u,d);let h=L(i,`contourMap:source`,u,d);P(i,h,e);let g=/* @__PURE__ */ new Float32Array(27);for(let e=0;e<p.length&&e<9;e++)g[e*3]=p[e][0],g[e*3+1]=p[e][1],g[e*3+2]=p[e][2];K(i,null,u,d,f.cm,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,h.tex),i.uniform1i(f.cm.uniforms.u_source,0),i.uniform1i(f.cm.uniforms.u_bands,n),i.uniform1i(f.cm.uniforms.u_stopCount,Math.min(p.length,9)),i.uniform3fv(f.cm.uniforms.u_stops,g),i.uniform2f(f.cm.uniforms.u_texel,1/u,1/d),i.uniform3f(f.cm.uniforms.u_lineColor,a[0],a[1],a[2]),i.uniform1f(f.cm.uniforms.u_lineWidth,s),i.uniform1f(f.cm.uniforms.u_lineOpacity,c);let e=Z(l),t=l.options;i.uniform1f(f.cm.uniforms.u_levels,e?t?.levels??256:256)},m);let _=B(o,u,d);if(_){let e=Z(l),t=e?_:v(_,u,d,l);if(t)return w(`Contour Map`,`WebGL2`,`${r} bands=${n}${e?``:`+palettePass`}`),t}}}N(`Contour Map`,!1,`fallback JS`);let m=f(e,!1),h=e.getContext(`2d`),g=m.getContext(`2d`);if(!h||!g)return e;let _=h.getImageData(0,0,u,d).data,y=new Uint8ClampedArray(_.length),x=new Float32Array(u*d);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=W(t,e,u);x[e*u+t]=(.2126*_[n]+.7152*_[n+1]+.0722*_[n+2])/255}let S=new Float32Array(u*d);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=0,r=0;for(let i=-1;i<=1;i++)for(let a=-1;a<=1;a++){let o=t+a,s=e+i;o<0||o>=u||s<0||s>=d||(n+=x[s*u+o],r++)}S[e*u+t]=n/r}let C=c*Math.min(1,s),T=(e,t)=>Math.floor(S[t*u+e]*n);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let r=W(t,e,u),s=S[e*u+t],c=Math.floor(s*n)/n,[f,m,h]=cy(p,c),g=T(t,e),v=C>0&&(t+1<u&&T(t+1,e)!==g||e+1<d&&T(t,e+1)!==g),x=f,w=m,E=h;v&&(x=Math.round(f+(a[0]-f)*C),w=Math.round(m+(a[1]-m)*C),E=Math.round(h+(a[2]-h)*C));let D=o(l,b(x,w,E,255),l.options,!1);i(y,r,D[0],D[1],D[2],_[r+3])}return g.putImageData(new ImageData(y,u,d),0,0),m},optionTypes:ly,options:uy,defaults:uy});const my={intensity:{type:G,range:[0,1],step:.05,default:.55,desc:`Heat exposure and outward growth of the destroyed emulsion core`},warmth:{type:G,range:[0,1],step:.05,default:.65,desc:`Amber dye shift in the heat-affected emulsion and exposed projector light`},hotspots:{type:G,range:[0,5],step:1,default:2,desc:`Number of independent projector-gate burn origins`},seed:{type:G,range:[0,999],step:1,default:42,desc:`Deterministic placement and shape seed for the damage`},distortion:{type:G,range:[0,1],step:.05,default:.35,desc:`Local image warping from film-base shrinkage and buckling`},blistering:{type:G,range:[0,1],step:.05,default:.7,desc:`Strength of the hardened dark crust and bright blister boundary`},roughness:{type:G,range:[0,1],step:.05,default:.55,desc:`Multi-scale irregularity of the growing burn front`},palette:{type:J,default:d,desc:`Optional output palette quantization`}},hy={intensity:my.intensity.default,warmth:my.warmth.default,hotspots:my.hotspots.default,seed:my.seed.default,distortion:my.distortion.default,blistering:my.blistering.default,roughness:my.roughness.default,palette:{...my.palette.default,options:{levels:256}}};let gy=null;const _y=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},vy=(e,t,n,r)=>{let i=Y();if(!i)return null;let{gl:a,canvas:o}=i,s=(e=>(gy||={burn:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2 u_res;
uniform int u_spotCount;
uniform vec3 u_spots[5];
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

  for (int index = 0; index < 5; index++) {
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
`,[`u_source`,`u_res`,`u_spotCount`,`u_spots[0]`,`u_intensity`,`u_warmth`,`u_distortion`,`u_blistering`,`u_roughness`,`u_seed`])}).burn)(a),c=z(a),l=_y(r.seed),u=/* @__PURE__ */ new Float32Array(15),d=Math.max(0,Math.min(5,Math.round(r.hotspots))),f=Math.max(t,n);for(let e=0;e<d;e+=1)u[e*3]=(.12+l()*.76)*t,u[e*3+1]=(.12+l()*.76)*n,u[e*3+2]=(.2+l()*.2)*f;X(o,t,n);let p=L(a,`filmBurn:source`,t,n);return P(a,p,e),K(a,null,t,n,s,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,p.tex),a.uniform1i(s.uniforms.u_source,0),a.uniform2f(s.uniforms.u_res,t,n),a.uniform1i(s.uniforms.u_spotCount,d),a.uniform3fv(s.uniforms[`u_spots[0]`],u),a.uniform1f(s.uniforms.u_intensity,r.intensity),a.uniform1f(s.uniforms.u_warmth,r.warmth),a.uniform1f(s.uniforms.u_distortion,r.distortion),a.uniform1f(s.uniforms.u_blistering,r.blistering),a.uniform1f(s.uniforms.u_roughness,r.roughness),a.uniform1f(s.uniforms.u_seed,r.seed*.017)},c),B(o,t,n)};var yy=V({name:`Film Burn`,func:(e,t=hy)=>{let{palette:n,...r}={...hy,...t},i=e.width,a=e.height,o=vy(e,i,a,r);if(!o)return e;let s=Z(n),c=s?o:v(o,i,a,n);return w(`Film Burn`,`WebGL2`,`spots=${r.hotspots} intensity=${r.intensity}${s?``:`+palettePass`}`),c??e},optionTypes:my,options:hy,defaults:hy,description:`Projection-gate heat damage with warped dyes, blistered crust, cracked emulsion, and exposed-lamp cores`,requiresGL:!0});let by=null;const xy=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>by||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_dotSize`,`u_offsetR`,`u_offsetG`,`u_offsetB`])})(c),d=z(c);X(l,t,n);let f=L(c,`colorHalftoneSeparate:source`,t,n);return P(c,f,e),K(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.prog.uniforms.u_source,0),c.uniform2f(u.prog.uniforms.u_res,t,n),c.uniform1f(u.prog.uniforms.u_dotSize,r),c.uniform1f(u.prog.uniforms.u_offsetR,i),c.uniform1f(u.prog.uniforms.u_offsetG,a),c.uniform1f(u.prog.uniforms.u_offsetB,o)},d),B(l,t,n)},Sy={dotSize:{type:G,range:[3,16],step:1,default:6,label:`Screen pitch`,desc:`Halftone screen pitch in pixels`},offsetR:{type:G,range:[0,10],step:1,default:2,desc:`Red plate horizontal misregistration`},offsetG:{type:G,range:[0,10],step:1,default:0,desc:`Green plate horizontal misregistration`},offsetB:{type:G,range:[0,10],step:1,default:3,desc:`Blue plate vertical misregistration`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},Cy={dotSize:Sy.dotSize.default,offsetR:Sy.offsetR.default,offsetG:Sy.offsetG.default,offsetB:Sy.offsetB.default,palette:{...Sy.palette.default,options:{levels:256}}};var wy=V({name:`Color Halftone Separate`,func:(e,t=Cy)=>{let n={...Cy,...t},r=(e,t)=>Number.isFinite(Number(e))?Number(e):t,i=Math.max(3,Math.min(16,r(n.dotSize,Cy.dotSize))),a=Math.max(0,Math.min(10,r(n.offsetR,Cy.offsetR))),o=Math.max(0,Math.min(10,r(n.offsetG,Cy.offsetG))),s=Math.max(0,Math.min(10,r(n.offsetB,Cy.offsetB))),c=n.palette??Cy.palette,l=e.width,u=e.height,d=xy(e,l,u,i,a,o,s);if(!d)return e;let f=Z(c),p=f?d:v(d,l,u,c);return w(`Color Halftone Separate`,`WebGL2`,`dotSize=${i}${f?``:`+palettePass`}`),p??e},optionTypes:Sy,options:Cy,defaults:Cy,requiresGL:!0});const Ty={hueCenter:{type:G,range:[0,360],step:5,default:0,desc:`Target hue to isolate in degrees`},hueRange:{type:G,range:[5,180],step:5,default:30,desc:`Width of hue band around center`},saturationMin:{type:G,range:[0,1],step:.05,default:.2,desc:`Minimum saturation to keep as color`},softness:{type:G,range:[0,1],step:.05,default:0,desc:`Let the color fade out beyond the band instead of ending at once`},mute:{type:G,range:[0,1],step:.05,default:1,desc:`How gray everything else becomes`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},Ey={hueCenter:Ty.hueCenter.default,hueRange:Ty.hueRange.default,saturationMin:Ty.saturationMin.default,softness:Ty.softness.default,mute:Ty.mute.default,palette:{...Ty.palette.default,options:{levels:256}}};let e2=null;const t2=e=>{let t=Math.min(1,e);return t*t*(3-2*t)};var n2=V({name:`Color Threshold`,func:(e,t=Ey)=>{let{hueCenter:n,hueRange:r,saturationMin:a,softness:s,mute:c,palette:l}={...Ey,...t},u=e.width,d=e.height;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:i,canvas:o}=t,f=(e=>e2||={ct:H(e,`#version 300 es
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
`,[`u_source`,`u_hueCenter`,`u_hueRange`,`u_saturationMin`,`u_softness`,`u_mute`,`u_levels`])})(i),p=z(i);X(o,u,d);let m=L(i,`colorThreshold:source`,u,d);P(i,m,e),K(i,null,u,d,f.ct,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,m.tex),i.uniform1i(f.ct.uniforms.u_source,0),i.uniform1f(f.ct.uniforms.u_hueCenter,n),i.uniform1f(f.ct.uniforms.u_hueRange,r),i.uniform1f(f.ct.uniforms.u_saturationMin,a),i.uniform1f(f.ct.uniforms.u_softness,s),i.uniform1f(f.ct.uniforms.u_mute,c);let e=Z(l),t=l.options;i.uniform1f(f.ct.uniforms.u_levels,e?t?.levels??256:256)},p);let h=B(o,u,d);if(h){let e=Z(l),t=e?h:v(h,u,d,l);if(t)return w(`Color Threshold`,`WebGL2`,`center=${n} range=${r}${e?``:`+palettePass`}`),t}}}N(`Color Threshold`,!1,`fallback JS`);let p=f(e,!1),m=e.getContext(`2d`),h=p.getContext(`2d`);if(!m||!h)return e;let g=m.getImageData(0,0,u,d).data,_=new Uint8ClampedArray(g.length);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let d=W(t,e,u),f=g[d]/255,p=g[d+1]/255,m=g[d+2]/255,h=Math.max(f,p,m),v=Math.min(f,p,m),y=(h+v)/2,x=0,S=0;if(h!==v){let e=h-v;S=y>.5?e/(2-h-v):e/(h+v),x=h===f?((p-m)/e+(p<m?6:0))/6:h===p?((m-f)/e+2)/6:((f-p)/e+4)/6}let C=x*360,w=Math.abs(C-n);w>180&&(w=360-w);let T=(1-(1-t2(Math.max(w-r,0)/Math.max(s*90,.001)))*(1-t2(Math.max(a-S,0)/Math.max(s*.3,.001))))*c,E=.2126*g[d]+.7152*g[d+1]+.0722*g[d+2],D=Math.round(g[d]+(E-g[d])*T),O=Math.round(g[d+1]+(E-g[d+1])*T),k=Math.round(g[d+2]+(E-g[d+2])*T),ee=o(l,b(D,O,k,g[d+3]),l.options,!1);i(_,d,ee[0],ee[1],ee[2],g[d+3])}return h.putImageData(new ImageData(_,u,d),0,0),p},optionTypes:Ty,options:Ey,defaults:Ey});let r2=null;const i2=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>r2||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_scale`,`u_stepDist`,`u_steps`,`u_seed`])})(c),d=z(c);X(l,t,n);let f=L(c,`flowField:source`,t,n);P(c,f,e);let p=i/Math.max(1,a);return K(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.prog.uniforms.u_source,0),c.uniform2f(u.prog.uniforms.u_res,t,n),c.uniform1f(u.prog.uniforms.u_scale,r),c.uniform1f(u.prog.uniforms.u_stepDist,p),c.uniform1i(u.prog.uniforms.u_steps,a|0),c.uniform1ui(u.prog.uniforms.u_seed,o>>>0)},d),B(l,t,n)},a2={scale:{type:G,range:[5,200],step:5,default:50,desc:`Flow noise feature size`},strength:{type:G,range:[0,50],step:1,default:15,desc:`Pixel displacement distance`},steps:{type:G,range:[1,20],step:1,default:5,desc:`Flow advection iterations`},seed:{type:G,range:[0,999],step:1,default:42,desc:`Random seed for flow pattern`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},o2={scale:a2.scale.default,strength:a2.strength.default,steps:a2.steps.default,seed:a2.seed.default,palette:{...a2.palette.default,options:{levels:256}}};var s2=V({name:`Flow Field`,func:(e,t=o2)=>{let{scale:n,strength:r,steps:i,seed:a,palette:o}=t,s=e.width,c=e.height,l=i2(e,s,c,n,r,i,a);if(!l)return e;let u=Z(o),d=u?l:v(l,s,c,o);return w(`Flow Field`,`WebGL2`,`scale=${n} strength=${r} steps=${i}${u?``:`+palettePass`}`),d??e},optionTypes:a2,options:o2,defaults:o2,requiresGL:!0});const c2={DODGE:`DODGE`,BURN:`BURN`,BOTH:`BOTH`},l2={DODGE:0,BURN:1,BOTH:2},u2={mode:{type:R,options:[{name:`Dodge (lighten shadows)`,value:c2.DODGE},{name:`Burn (darken highlights)`,value:c2.BURN},{name:`Both`,value:c2.BOTH}],default:c2.BOTH,desc:`Lighten shadows, darken highlights, or both`},strength:{type:G,range:[0,1],step:.05,default:.3,desc:`Effect intensity`},range:{type:G,range:[0,255],step:1,default:128,desc:`Luminance range affected by dodge/burn`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},d2={mode:u2.mode.default,strength:u2.strength.default,range:u2.range.default,palette:{...u2.palette.default,options:{levels:256}}},f2=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform int   u_mode;       // 0 DODGE, 1 BURN, 2 BOTH
uniform float u_strength;
uniform float u_range;      // 0..255 mapped to 0..1
uniform float u_levels;
${bc}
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
`;let p2=null;var m2=V({name:`Dodge / Burn`,func:(e,t=d2)=>{let n=pt(t.mode,[c2.DODGE,c2.BURN,c2.BOTH],d2.mode),r=U(t.strength,d2.strength,0,1),a=U(t.range,d2.range,0,255),s=t.palette??d2.palette,c=e.width,l=e.height;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:i,canvas:o}=t,u=(e=>p2||={db:H(e,f2,[`u_source`,`u_mode`,`u_strength`,`u_range`,`u_levels`])})(i),d=z(i);X(o,c,l);let f=L(i,`dodgeBurn:source`,c,l);P(i,f,e),K(i,null,c,l,u.db,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,f.tex),i.uniform1i(u.db.uniforms.u_source,0),i.uniform1i(u.db.uniforms.u_mode,l2[n]??2),i.uniform1f(u.db.uniforms.u_strength,r),i.uniform1f(u.db.uniforms.u_range,a);let e=Z(s),t=s.options;i.uniform1f(u.db.uniforms.u_levels,e?t?.levels??256:256)},d);let p=B(o,c,l);if(p){let e=Z(s),t=e?p:v(p,c,l,s);if(t)return w(`Dodge / Burn`,`WebGL2`,`${n}${e?``:`+palettePass`}`),t}}}N(`Dodge / Burn`,!1,`fallback JS`);let u=f(e,!1),d=e.getContext(`2d`),p=u.getContext(`2d`);if(!d||!p)return e;let m=d.getImageData(0,0,c,l).data,h=new Uint8ClampedArray(m.length),g=(e,t)=>Math.round(yc(Math.min(1,vc(e/255)*t))*255);for(let e=0;e<l;e++)for(let t=0;t<c;t++){let l=W(t,e,c),u=m[l],d=m[l+1],f=m[l+2],p=.2126*u+.7152*d+.0722*f,_=1;(n===c2.DODGE||n===c2.BOTH)&&p<a&&a>0&&(_*=1+r*(1-p/a)),(n===c2.BURN||n===c2.BOTH)&&p>a&&a<255&&(_*=1-r*((p-a)/(255-a)));let v=o(s,b(g(u,_),g(d,_),g(f,_),m[l+3]),s.options,!1);i(h,l,v[0],v[1],v[2],m[l+3])}return p.putImageData(new ImageData(h,c,l),0,0),u},optionTypes:u2,options:d2,defaults:d2});const h2=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],g2={PRINT:`PRINT`,DREAMY:`DREAMY`},_2={color1:{type:M,default:[28,18,12],desc:`Start color of the gradient`},color2:{type:M,default:[246,214,132],desc:`End color of the gradient`},angle:{type:G,range:[0,360],step:5,default:35,desc:`Gradient direction in degrees`},style:{type:R,options:[{name:`Poster / Print`,value:g2.PRINT},{name:`Dreamy / Color Map`,value:g2.DREAMY}],default:g2.PRINT,desc:`Treat the source as either graphic print structure or a dreamy color-mapped guide`},amount:{type:G,range:[0,1],step:.05,default:.85,desc:`How strongly the ordered dither pattern perturbs the gradient before quantization`},sourceInfluence:{type:G,range:[0,1],step:.05,default:.75,desc:`How much the source luminance remaps the generated gradient`},detailInfluence:{type:G,range:[0,1],step:.05,default:.55,desc:`How much source edges intensify local dither contrast`},sourceColorMix:{type:G,range:[0,1],step:.05,default:.55,desc:`How much source color tints the gradient result`,visibleWhen:e=>e.style===g2.DREAMY},palette:{type:J,default:d,desc:`The colors to dither with`}},v2={color1:_2.color1.default,color2:_2.color2.default,angle:_2.angle.default,style:_2.style.default,amount:_2.amount.default,sourceInfluence:_2.sourceInfluence.default,detailInfluence:_2.detailInfluence.default,sourceColorMix:_2.sourceColorMix.default,palette:{..._2.palette.default,options:{levels:2}}},y2={PRINT:0,DREAMY:1};let b2=null;var x2=V({name:`Dither Gradient`,func:(e,t=v2)=>{let{color1:n,color2:r,angle:a,style:s=v2.style,amount:c,sourceInfluence:l,detailInfluence:u,sourceColorMix:d=v2.sourceColorMix,palette:p}=t,m=e.width,h=e.height,g=a*Math.PI/180,_=Math.cos(g),y=Math.sin(g),x=[[0,0],[m,0],[0,h],[m,h]],S=1/0,C=-1/0;for(let[e,t]of x){let n=e*_+t*y;n<S&&(S=n),n>C&&(C=n)}let T=C-S||1;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:i,canvas:a}=t,o=(e=>b2||={dither:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_color1`,`u_color2`,`u_cosA`,`u_sinA`,`u_minProj`,`u_range`,`u_style`,`u_amount`,`u_sourceInfluence`,`u_detailInfluence`,`u_sourceColorMix`])})(i),f=z(i);X(a,m,h);let g=L(i,`ditherGradient:source`,m,h);P(i,g,e),K(i,null,m,h,o.dither,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,g.tex),i.uniform1i(o.dither.uniforms.u_source,0),i.uniform2f(o.dither.uniforms.u_res,m,h),i.uniform3f(o.dither.uniforms.u_color1,n[0],n[1],n[2]),i.uniform3f(o.dither.uniforms.u_color2,r[0],r[1],r[2]),i.uniform1f(o.dither.uniforms.u_cosA,_),i.uniform1f(o.dither.uniforms.u_sinA,y),i.uniform1f(o.dither.uniforms.u_minProj,S),i.uniform1f(o.dither.uniforms.u_range,T),i.uniform1i(o.dither.uniforms.u_style,y2[s]??0),i.uniform1f(o.dither.uniforms.u_amount,c),i.uniform1f(o.dither.uniforms.u_sourceInfluence,l),i.uniform1f(o.dither.uniforms.u_detailInfluence,u),i.uniform1f(o.dither.uniforms.u_sourceColorMix,d)},f);let b=B(a,m,h);if(b){let e=Z(p),t=e?b:v(b,m,h,p);if(t)return w(`Dither Gradient`,`WebGL2`,`${s}${e?``:`+palettePass`}`),t}}}N(`Dither Gradient`,!1,`fallback JS`);let E=f(e,!1),D=e.getContext(`2d`),O=E.getContext(`2d`);if(!D||!O)return e;let k=D.getImageData(0,0,m,h).data,ee=new Uint8ClampedArray(m*h*4);for(let e=0;e<h;e++)for(let t=0;t<m;t++){let a=(t*_+e*y-S)/T,f=W(t,e,m),g=(.2126*k[f]+.7152*k[f+1]+.0722*k[f+2])/255,v=W(Math.max(0,t-1),e,m),x=W(Math.min(m-1,t+1),e,m),C=W(t,Math.max(0,e-1),m),w=W(t,Math.min(h-1,e+1),m),E=(.2126*k[v]+.7152*k[v+1]+.0722*k[v+2]+.2126*k[x]+.7152*k[x+1]+.0722*k[x+2]+.2126*k[C]+.7152*k[C+1]+.0722*k[C+2]+.2126*k[w]+.7152*k[w+1]+.0722*k[w+2])/1020,D=Math.min(1,Math.abs(g-E)*3),O=s===g2.PRINT?Math.max(0,Math.min(1,a*(1-l)+g*l)):Math.max(0,Math.min(1,a*(1-l*.65)+g*l*.65+D*.12)),A=n[0]+(r[0]-n[0])*O,te=n[1]+(r[1]-n[1])*O,ne=n[2]+(r[2]-n[2])*O;if(s===g2.DREAMY){let e=d*(.55+D*.45),t=.12+l*.1;A=A*(1-e)+k[f]*e+255*t*.35,te=te*(1-e)+k[f+1]*e+255*t*.22,ne=ne*(1-e)+k[f+2]*e+255*t*.5}else{let e=1.15+D*u*1.4;A=(A-127.5)*e+127.5,te=(te-127.5)*e+127.5,ne=(ne-127.5)*e+127.5}let j=(h2[e%4][t%4]+.5)/16-.5,M=s===g2.PRINT?j*255*c*(1+D*u*2):j*255*c*(.55+D*u),re=o(p,b(Math.max(0,Math.min(255,Math.round(A+M))),Math.max(0,Math.min(255,Math.round(te+M))),Math.max(0,Math.min(255,Math.round(ne+M))),255),p.options,!1);i(ee,f,re[0],re[1],re[2],k[f+3])}return O.putImageData(new ImageData(ee,m,h),0,0),E},optionTypes:_2,options:v2,defaults:v2,description:`Map a gradient through the source image's luminance and edge structure, then ordered-dither the result`});let S2=null;const C2=(e,t,n,r,i)=>{let a=Y();if(!a)return null;let{gl:o,canvas:s}=a,c=(e=>S2||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_flipX`,`u_flipY`])})(o),l=z(o);X(s,t,n);let u=L(o,`flip:source`,t,n);return P(o,u,e),K(o,null,t,n,c.prog,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,u.tex),o.uniform1i(c.prog.uniforms.u_source,0),o.uniform2f(c.prog.uniforms.u_res,t,n),o.uniform1i(c.prog.uniforms.u_flipX,+!!r),o.uniform1i(c.prog.uniforms.u_flipY,+!!i)},l),B(s,t,n)},w2={HORIZONTAL:`HORIZONTAL`,VERTICAL:`VERTICAL`,BOTH:`BOTH`},T2={mode:{type:R,options:[{name:`Horizontal`,value:w2.HORIZONTAL},{name:`Vertical`,value:w2.VERTICAL},{name:`Both`,value:w2.BOTH}],default:w2.HORIZONTAL,desc:`Flip axis — horizontal, vertical, or both`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},E2={mode:T2.mode.default,palette:{...T2.palette.default,options:{levels:256}}};var e4=V({name:`Flip`,func:(e,t=E2)=>{let{mode:n,palette:r}=t,i=e.width,a=e.height,o=n===w2.HORIZONTAL||n===w2.BOTH,s=n===w2.VERTICAL||n===w2.BOTH,c=C2(e,i,a,o,s);if(!c)return e;let l=Z(r),u=l?c:v(c,i,a,r);return w(`Flip`,`WebGL2`,`mode=${n}${l?``:`+palettePass`}`),u??e},optionTypes:T2,options:E2,defaults:E2,requiresGL:!0});let t4=null;const n4=(e,t)=>{if(!Number.isFinite(e)||!Number.isFinite(t)||e<1||t<256)return null;let n=Math.ceil(e),r=Math.floor(t),i=Math.max(1,Math.min(n,Math.floor(r/256))),a=i*256,o=Math.ceil(n/i);return a<=r&&o<=r?{width:a,height:o,tilesPerRow:i}:null},r4=(e,t,n,r)=>{let i=n*r;if(i===0)return null;let a=e.getParameter(e.MAX_TEXTURE_SIZE),o=n4(i,a);if(!o)return null;let{width:s,height:c,tilesPerRow:l}=o,u=e.createTexture();if(!u)return null;e.bindTexture(e.TEXTURE_2D,u),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1);let d=new Uint8Array(s*c*4);for(let e=0;e<t.length;e++){let n=t[e];for(let t=0;t<256;t++){let r=e%l*256+t,i=Math.floor(e/l);d[(i*s+r)*4]=n[t],d[(i*s+r)*4+3]=255}}return e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,d),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.getError()===e.NO_ERROR?{tex:u,w:s,h:c,tilesPerRow:l}:(e.deleteTexture(u),null)},i4=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>t4||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_cdfs`,`u_res`,`u_tileSize`,`u_tilesX`,`u_tilesY`,`u_cdfTilesPerRow`,`u_cdfRes`])})(c),d=z(c);X(l,t,n);let f=L(c,`clahe:source`,t,n);P(c,f,e);let p=r4(c,i,a,o);if(!p)return null;K(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.prog.uniforms.u_source,0),c.activeTexture(c.TEXTURE1),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(u.prog.uniforms.u_cdfs,1),c.uniform2f(u.prog.uniforms.u_res,t,n),c.uniform1i(u.prog.uniforms.u_tileSize,r),c.uniform1i(u.prog.uniforms.u_tilesX,a),c.uniform1i(u.prog.uniforms.u_tilesY,o),c.uniform1i(u.prog.uniforms.u_cdfTilesPerRow,p.tilesPerRow),c.uniform2f(u.prog.uniforms.u_cdfRes,p.w,p.h)},d);let m=B(l,t,n);return c.deleteTexture(p.tex),m};u(()=>{t4=null});const a4={tileSize:{type:G,range:[8,64],step:4,default:32,desc:`Size of local histogram regions`},clipLimit:{type:G,range:[1,10],step:.5,default:3,desc:`Contrast amplification limit`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},o4={tileSize:a4.tileSize.default,clipLimit:a4.clipLimit.default,palette:{...a4.palette.default,options:{levels:256}}};var s4=V({name:`CLAHE`,func:(e,t=o4)=>{let n=typeof t.tileSize==`number`?t.tileSize:NaN,r=typeof t.clipLimit==`number`?t.clipLimit:NaN,i=Math.round(Math.max(8,Math.min(64,Number.isFinite(n)?n:o4.tileSize))/4)*4,a=Math.max(1,Math.min(10,Number.isFinite(r)?r:o4.clipLimit)),o=t.palette??o4.palette,s=f(e,!1),c=e.getContext(`2d`),l=s.getContext(`2d`);if(!c||!l)return e;let u=e.width,d=e.height,p=c.getImageData(0,0,u,d).data,m=new Uint8Array(u*d);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=W(t,e,u);m[e*u+t]=(2126*p[n]+7152*p[n+1]+722*p[n+2]+5e3)/1e4}let h=Math.max(1,Math.ceil(u/i)),g=Math.max(1,Math.ceil(d/i)),_=[],y=[],b=(e,t)=>{if(t<=1)return 0;let n=2*t-2,r=(e%n+n)%n;return r<t?r:n-r},x=Int32Array.from({length:h*i},(e,t)=>b(t,u)),S=Int32Array.from({length:g*i},(e,t)=>b(t,d)*u);for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=t*i,r=e*i,o=/* @__PURE__ */ new Uint32Array(256),s=0;for(let e=0;e<i;e++)for(let t=0;t<i;t++){let i=S[r+e]+x[n+t];p[i*4+3]!==0&&(o[m[i]]++,s++)}if(s===0){let e=/* @__PURE__ */ new Uint8Array(256);for(let t=0;t<256;t++)e[t]=t;_.push(e),y.push(!1);continue}y.push(!0);let c=Math.max(1,Math.round(a*s/256)),l=0;for(let e=0;e<256;e++)o[e]>c&&(l+=o[e]-c,o[e]=c);let u=Math.floor(l/256),d=l-u*256;for(let e=0;e<256;e++)o[e]+=u;if(d>0){let e=Math.max(1,Math.floor(256/d));for(let t=0,n=d;t<256&&n>0;t+=e,n--)o[t]++}let f=/* @__PURE__ */ new Uint8Array(256),h=0;for(let e=0;e<256;e++)h+=o[e],f[e]=Math.round(h*255/s);_.push(f)}if(y.some(Boolean)){let e=new Int32Array(_.length);e.fill(-1);let t=new Int32Array(_.length),n=0,r=0;for(let n=0;n<_.length;n++)y[n]&&(e[n]=n,t[r++]=n);for(;n<r;){let i=t[n++],a=i%h,o=Math.floor(i/h),s=n=>{e[n]>=0||(e[n]=e[i],t[r++]=n)};a>0&&s(i-1),a+1<h&&s(i+1),o>0&&s(i-h),o+1<g&&s(i+h)}for(let t=0;t<_.length;t++)!y[t]&&e[t]>=0&&(_[t]=_[e[t]])}let C=(e,t)=>_[t*h+e];if(q()&&t._webglAcceleration!==!1){let t=Z(o),n=i4(e,u,d,i,_,h,g);if(n){let e=t?n:v(n,u,d,o);if(e)return w(`CLAHE`,`WebGL2`,`tileSize=${i} clipLimit=${a} tiles=${h}x${g}${t?``:`+palettePass`}`),e}}let T=i*2,E=new Uint8ClampedArray(p.length);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=W(t,e,u),r=m[e*u+t],a=Math.max(0,t*2+1-i),o=Math.max(0,e*2+1-i),s=Math.floor(a/T),c=Math.floor(o/T),l=Math.min(h-1,s+1),d=Math.min(g-1,c+1),f=a-s*T,_=o-c*T,v=C(s,c)[r]*(T-f)+C(l,c)[r]*f,y=C(s,d)[r]*(T-f)+C(l,d)[r]*f,b=v*(T-_)+y*_,x=Math.max(1,r)*T*T;for(let e=0;e<3;e++)E[n+e]=Math.round((r>0?p[n+e]:1)*b/x);E[n+3]=p[n+3]}return l.putImageData(new ImageData(E,u,d),0,0),Z(o)?s:v(s,u,d,o)??s},optionTypes:a4,options:o4,defaults:o4});const c4=(e,t=0)=>Number.isFinite(e)?e:t,l4=(e,t)=>{let n=Math.max(1,Math.round(c4(t,1)));if(n<=2)return 1;let r=Math.max(0,Math.min(n-1,c4(e)));return .5-.5*Math.cos(2*Math.PI*r/(n-1))},u4=(e,t)=>{let n=Math.max(1,Math.round(c4(e,1))),r=Math.max(1,Math.round(c4(t,1)));return Math.min(r,Math.floor(n/2)+1)},d4=(e,t,n,r,i,a)=>{let o=Math.max(1e-6,Math.abs(c4(n,1))),s=f4(r,i),c=Math.hypot(c4(e),c4(t))/o*s,l=Math.max(20,Math.min(100,c4(a,60))),u=10**(-l/20);return(e=>Math.max(0,Math.min(1,c4(e))))((20*Math.log10(Math.max(u,c))+l)/l)},f4=(e,t)=>{let n=Math.max(0,Math.round(c4(e))),r=Math.max(1,Math.round(c4(t,1))),i=r%2==0&&n===r/2;return n===0||i?1:2},p4=(e,t,n,r)=>{let i=Math.max(2,Math.round(c4(t,2))),a=Math.max(1,Math.round(c4(n,1))),o=1-Math.max(0,Math.min(i-1,c4(e)))/(i-1),s=r?Math.exp(Math.log(a)*o)-1:o*(a-1);return Math.max(0,Math.min(a-1,Math.round(s)))},m4={mode:{type:R,options:[{name:`Low-pass`,value:`LOW`},{name:`High-pass`,value:`HIGH`},{name:`Band-pass`,value:`BAND`}],default:`HIGH`,desc:`Which frequency band to keep — real 2D FFT mask (not a blur proxy)`},cutoff:{type:G,range:[.01,1],step:.01,default:.05,desc:`Inner/primary radius as a fraction of the highest frequency`},bandWidth:{type:G,range:[.01,1],step:.01,default:.15,desc:`Band width (band-pass only) as a fraction of the highest frequency`},softness:{type:G,range:[0,1],step:.01,default:.05,desc:`Rolloff around the mask edge`},gain:{type:G,range:[0,4],step:.05,default:3,desc:`Gain applied to the kept band before IFFT`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},h4={mode:m4.mode.default,cutoff:m4.cutoff.default,bandWidth:m4.bandWidth.default,softness:m4.softness.default,gain:m4.gain.default,palette:{...m4.palette.default,options:{levels:256}}};let g4=null;const _4={LOW:0,HIGH:1,BAND:2};var v4=V({name:`FFT Bandpass`,func:(e,t=h4)=>{let{mode:n,cutoff:r,bandWidth:a,softness:s,gain:c,palette:l}=t,u=e.width,d=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:i,canvas:o}=t,f=(e=>g4||={mask:H(e,`#version 300 es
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
`,[`u_input`,`u_padRes`,`u_mode`,`u_cutoff`,`u_bandWidth`,`u_softness`,`u_gain`])})(i),p=z(i);X(o,u,d);let m=L(i,`fftBandpass:source`,u,d);P(i,m,e);let h=at(i,m,u,d);if(h){let e=tt(i,`fftBandpass:masked`,h.paddedW,h.paddedH,`rg32f`);if(e){K(i,e,h.paddedW,h.paddedH,f.mask,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,h.tex),i.uniform1i(f.mask.uniforms.u_input,0),i.uniform2f(f.mask.uniforms.u_padRes,h.paddedW,h.paddedH),i.uniform1i(f.mask.uniforms.u_mode,_4[n]??1),i.uniform1f(f.mask.uniforms.u_cutoff,r),i.uniform1f(f.mask.uniforms.u_bandWidth,a),i.uniform1f(f.mask.uniforms.u_softness,s),i.uniform1f(f.mask.uniforms.u_gain,c)},p);let t=ct(i,e,h.paddedW,h.paddedH,u,d);if(t){it(i,t,m,u,d,h.paddedW,h.paddedH,u,d);let e=B(o,u,d);if(e){let t=Z(l),i=t?e:v(e,u,d,l);if(i)return w(`FFT Bandpass`,`WebGL2`,`${n} cutoff=${r} gain=${c}${t?``:`+palettePass`}`),i}}}}}}N(`FFT Bandpass`,!1,`needs WebGL2 + EXT_color_buffer_float`);let p=f(e,!1),m=e.getContext(`2d`),h=p.getContext(`2d`);if(!m||!h)return e;let g=m.getImageData(0,0,u,d).data,_=new Uint8ClampedArray(g.length);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=W(t,e,u),r=o(l,b(g[n],g[n+1],g[n+2],g[n+3]),l.options,!1);i(_,n,r[0],r[1],r[2],g[n+3])}return h.putImageData(new ImageData(_,u,d),0,0),p},optionTypes:m4,options:h4,defaults:h4,description:`Radial frequency mask on a real 2D FFT — low/high/band-pass via Fourier domain rather than blur proxies`,noWASM:`2D FFT on CPU is too slow to be useful; WebGL2 + EXT_color_buffer_float is the only practical path.`});const y4={amount:{type:G,range:[0,1],step:.01,default:1,desc:`Phase randomisation strength (0 = passthrough, 1 = full scramble)`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:10,desc:`Preview animation frame rate`},animate:{type:F,label:`Animate`,toggle:!0,desc:`Start or stop frame-varying randomization of the frequency phases`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||10)}},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},b4={amount:y4.amount.default,animSpeed:y4.animSpeed.default,palette:{...y4.palette.default,options:{levels:256}}};let x4=null;var S4=V({name:`FFT Phase Scramble`,func:(e,t=b4)=>{let{amount:n,palette:r}=t,i=t._frameIndex||0,a=e.width,o=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:s,canvas:c}=t,l=(e=>x4||={scramble:H(e,`#version 300 es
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
`,[`u_input`,`u_padRes`,`u_amount`,`u_seed`])})(s),u=z(s);X(c,a,o);let d=L(s,`fftPhaseScramble:source`,a,o);P(s,d,e);let f=at(s,d,a,o);if(f){let e=tt(s,`fftPhaseScramble:masked`,f.paddedW,f.paddedH,`rg32f`);if(e){K(s,e,f.paddedW,f.paddedH,l.scramble,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,f.tex),s.uniform1i(l.scramble.uniforms.u_input,0),s.uniform2f(l.scramble.uniforms.u_padRes,f.paddedW,f.paddedH),s.uniform1f(l.scramble.uniforms.u_amount,n),s.uniform1ui(l.scramble.uniforms.u_seed,i)},u);let t=ct(s,e,f.paddedW,f.paddedH,a,o);if(t){it(s,t,d,a,o,f.paddedW,f.paddedH,a,o);let e=B(c,a,o);if(e){let t=Z(r),i=t?e:v(e,a,o,r);if(i)return w(`FFT Phase Scramble`,`WebGL2`,`amount=${n}${t?``:`+palettePass`}`),i}}}}}}return N(`FFT Phase Scramble`,!1,`needs WebGL2 + EXT_color_buffer_float`),f(e,!0)},optionTypes:y4,options:b4,defaults:b4,description:`Randomise the 2D FFT phase while keeping magnitude — same spectral energy, scrambled spatial structure`,temporal:!0,noWASM:`Real 2D FFT is only practical via GPU butterfly passes; WebGL2 + EXT_color_buffer_float required.`});const C4={radius:{type:G,range:[.01,1],step:.01,default:.3,desc:`Ring centre as a fraction of the highest frequency`},width:{type:G,range:[.005,.5],step:.005,default:.06,desc:`Ring width`},depth:{type:G,range:[0,1],step:.01,default:0,desc:`Depth — 0 fully kills the ring, 1 passes it through`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},w4={radius:C4.radius.default,width:C4.width.default,depth:C4.depth.default,palette:{...C4.palette.default,options:{levels:256}}};let T4=null;var E4=V({name:`FFT Radial Notch`,func:(e,t=w4)=>{let{radius:n,width:r,depth:i,palette:a}=t,o=e.width,s=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:c,canvas:l}=t,u=(e=>T4||={notch:H(e,`#version 300 es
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
`,[`u_input`,`u_padRes`,`u_radius`,`u_width`,`u_depth`])})(c),d=z(c);X(l,o,s);let f=L(c,`fftRadialNotch:source`,o,s);P(c,f,e);let p=at(c,f,o,s);if(p){let e=tt(c,`fftRadialNotch:masked`,p.paddedW,p.paddedH,`rg32f`);if(e){K(c,e,p.paddedW,p.paddedH,u.notch,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(u.notch.uniforms.u_input,0),c.uniform2f(u.notch.uniforms.u_padRes,p.paddedW,p.paddedH),c.uniform1f(u.notch.uniforms.u_radius,n),c.uniform1f(u.notch.uniforms.u_width,r),c.uniform1f(u.notch.uniforms.u_depth,i)},d);let t=ct(c,e,p.paddedW,p.paddedH,o,s);if(t){it(c,t,f,o,s,p.paddedW,p.paddedH,o,s);let e=B(l,o,s);if(e){let t=Z(a),i=t?e:v(e,o,s,a);if(i)return w(`FFT Radial Notch`,`WebGL2`,`radius=${n} width=${r}${t?``:`+palettePass`}`),i}}}}}}return N(`FFT Radial Notch`,!1,`needs WebGL2 + EXT_color_buffer_float`),f(e,!0)},optionTypes:C4,options:w4,defaults:w4,description:`Zero out a circular ring in the 2D FFT — kills periodic artefacts like scan lines, dot screens, weaves`,noWASM:`Real 2D FFT is only practical via GPU butterfly passes.`});const e3={threshold:{type:G,range:[0,.2],step:5e-4,default:.003,desc:`Minimum magnitude (relative to DC) to keep`},softness:{type:G,range:[0,.2],step:5e-4,default:.001,desc:`Smoothstep rolloff around the gate`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},t3={threshold:e3.threshold.default,softness:e3.softness.default,palette:{...e3.palette.default,options:{levels:256}}};let n3=null;var r3=V({name:`FFT Spectral Gate`,func:(e,t=t3)=>{let{threshold:n,softness:r,palette:i}=t,a=e.width,o=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:s,canvas:c}=t,l=(e=>n3||={gate:H(e,`#version 300 es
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
`,[`u_input`,`u_padRes`,`u_threshold`,`u_softness`])})(s),u=z(s);X(c,a,o);let d=L(s,`fftSpectralGate:source`,a,o);P(s,d,e);let f=at(s,d,a,o);if(f){let e=tt(s,`fftSpectralGate:masked`,f.paddedW,f.paddedH,`rg32f`);if(e){K(s,e,f.paddedW,f.paddedH,l.gate,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,f.tex),s.uniform1i(l.gate.uniforms.u_input,0),s.uniform2f(l.gate.uniforms.u_padRes,f.paddedW,f.paddedH),s.uniform1f(l.gate.uniforms.u_threshold,n),s.uniform1f(l.gate.uniforms.u_softness,r)},u);let t=ct(s,e,f.paddedW,f.paddedH,a,o);if(t){it(s,t,d,a,o,f.paddedW,f.paddedH,a,o);let e=B(c,a,o);if(e){let t=Z(i),r=t?e:v(e,a,o,i);if(r)return w(`FFT Spectral Gate`,`WebGL2`,`threshold=${n}${t?``:`+palettePass`}`),r}}}}}}return N(`FFT Spectral Gate`,!1,`needs WebGL2 + EXT_color_buffer_float`),f(e,!0)},optionTypes:e3,options:t3,defaults:t3,description:`Keep only frequency bins above a threshold relative to DC — frequency-domain denoise that preserves dominant structure`,noWASM:`Real 2D FFT is only practical via GPU butterfly passes.`});const i3={VIRIDIS:`VIRIDIS`,MAGMA:`MAGMA`,INFERNO:`INFERNO`,GRAYSCALE:`GRAYSCALE`},a3={[i3.VIRIDIS]:[[68,1,84],[59,82,139],[33,145,140],[94,201,98],[253,231,37]],[i3.MAGMA]:[[0,0,4],[81,18,124],[183,55,121],[252,137,97],[252,253,191]],[i3.INFERNO]:[[0,0,4],[87,16,110],[188,55,84],[249,142,9],[252,255,164]],[i3.GRAYSCALE]:[[0,0,0],[128,128,128],[255,255,255]]},o3={colormap:{type:R,options:[{name:`Viridis`,value:i3.VIRIDIS},{name:`Magma`,value:i3.MAGMA},{name:`Inferno`,value:i3.INFERNO},{name:`Grayscale`,value:i3.GRAYSCALE}],default:i3.VIRIDIS,desc:`False-colour mapping for magnitude`},scale:{type:G,range:[1,1e4],step:10,default:1e3,desc:`Log scale multiplier — higher values compress more`},centred:{type:I,default:!0,desc:`fftshift — place DC at the image centre`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},s3={colormap:o3.colormap.default,scale:o3.scale.default,centred:o3.centred.default,palette:{...o3.palette.default,options:{levels:256}}};let c3=null;var l3=V({name:`FFT Magnitude Plot`,func:(e,t=s3)=>{let{colormap:n,scale:r,centred:i,palette:a}=t,o=e.width,s=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:c,canvas:l}=t,u=(e=>c3||={plot:H(e,`#version 300 es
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
uniform vec3  u_stops[8];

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
`,[`u_fft`,`u_padRes`,`u_outRes`,`u_scale`,`u_shift`,`u_stopCount`,`u_stops[0]`])})(c),d=z(c);X(l,o,s);let f=L(c,`fftMagnitudePlot:source`,o,s);P(c,f,e);let p=at(c,f,o,s);if(p){let e=a3[n]||a3[i3.VIRIDIS],t=Math.min(8,e.length),f=/* @__PURE__ */ new Float32Array(24);for(let n=0;n<t;n++)f[n*3]=e[n][0],f[n*3+1]=e[n][1],f[n*3+2]=e[n][2];K(c,null,o,s,u.plot,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(u.plot.uniforms.u_fft,0),c.uniform2f(u.plot.uniforms.u_padRes,p.paddedW,p.paddedH),c.uniform2f(u.plot.uniforms.u_outRes,o,s),c.uniform1f(u.plot.uniforms.u_scale,r),c.uniform1i(u.plot.uniforms.u_shift,+!!i),c.uniform1i(u.plot.uniforms.u_stopCount,t);let e=u.plot.uniforms[`u_stops[0]`];e&&c.uniform3fv(e,f)},d);let m=B(l,o,s);if(m){let e=Z(a),t=e?m:v(m,o,s,a);if(t)return w(`FFT Magnitude Plot`,`WebGL2`,`${n} scale=${r}${e?``:`+palettePass`}`),t}}}}return N(`FFT Magnitude Plot`,!1,`needs WebGL2 + EXT_color_buffer_float`),f(e,!0)},optionTypes:o3,options:s3,defaults:s3,description:`Log-magnitude visualisation of the 2D FFT — DC centred, false-colour. Horizontal/vertical streaks reveal pattern orientations in the source`,noWASM:`Needs GPU 2D FFT.`});const u3={centred:{type:I,default:!0,desc:`fftshift — place DC at the image centre`},weightByMagnitude:{type:I,default:!0,desc:`Dim low-magnitude bins so noise floor phase doesn't dominate`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},d3={centred:u3.centred.default,weightByMagnitude:u3.weightByMagnitude.default,palette:{...u3.palette.default,options:{levels:256}}};let f3=null;var p3=V({name:`FFT Phase Plot`,func:(e,t=d3)=>{let{centred:n,weightByMagnitude:r,palette:i}=t,a=e.width,o=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:s,canvas:c}=t,l=(e=>f3||={plot:H(e,`#version 300 es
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
`,[`u_fft`,`u_padRes`,`u_outRes`,`u_shift`,`u_weighted`,`u_levels`])})(s),u=z(s);X(c,a,o);let d=L(s,`fftPhasePlot:source`,a,o);P(s,d,e);let f=at(s,d,a,o);if(f){K(s,null,a,o,l.plot,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,f.tex),s.uniform1i(l.plot.uniforms.u_fft,0),s.uniform2f(l.plot.uniforms.u_padRes,f.paddedW,f.paddedH),s.uniform2f(l.plot.uniforms.u_outRes,a,o),s.uniform1i(l.plot.uniforms.u_shift,+!!n),s.uniform1i(l.plot.uniforms.u_weighted,+!!r);let e=Z(i),t=i.options,c=e?t?.levels??256:256;s.uniform1f(l.plot.uniforms.u_levels,c)},u);let e=B(c,a,o);if(e){let t=Z(i),n=t?e:v(e,a,o,i);if(n)return w(`FFT Phase Plot`,`WebGL2`,`${r?`weighted`:`raw`}${t?``:`+palettePass`}`),n}}}}return N(`FFT Phase Plot`,!1,`needs WebGL2 + EXT_color_buffer_float`),f(e,!0)},optionTypes:u3,options:d3,defaults:d3,description:`Hue-mapped phase of the 2D FFT — shows orientation/direction of frequency components`,noWASM:`Needs GPU 2D FFT.`});const m3={stage:{type:G,range:[0,32],step:1,default:4,desc:`FFT pipeline stage to render (0 = spatial, max = fully-forward)`},mode:{type:R,options:[{name:`Magnitude`,value:`MAGNITUDE`},{name:`Real part`,value:`REAL`},{name:`Imaginary part`,value:`IMAGINARY`}],default:`MAGNITUDE`,desc:`Which component of the complex state to plot`},scale:{type:G,range:[1,1e4],step:10,default:500,desc:`Brightness scale — higher compresses dynamic range harder`},centred:{type:I,default:!0,desc:`fftshift — place DC at image centre, along each axis once it is fully transformed`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},h3={stage:m3.stage.default,mode:m3.mode.default,scale:m3.scale.default,centred:m3.centred.default,palette:{...m3.palette.default,options:{levels:256}}},g3={MAGNITUDE:0,REAL:1,IMAGINARY:2};let _3=null;var v3=V({name:`FFT Butterfly Plot`,func:(e,t=h3)=>{let{stage:n,mode:r,scale:i,centred:a,palette:o}=t,s=e.width,c=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:l,canvas:u}=t,d=(e=>_3||={plot:H(e,`#version 300 es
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
`,[`u_state`,`u_padRes`,`u_outRes`,`u_mode`,`u_scale`,`u_shift`,`u_samples`,`u_progress`,`u_levels`])})(l),f=z(l);X(u,s,c);let p=L(l,`fftButterflyPlot:source`,s,c);P(l,p,e);let m=lt(s),h=lt(c),g=rt(m,h),_=Math.max(0,Math.min(g,Math.round(n))),y=st(l,p,s,c,_);if(y){K(l,null,s,c,d.plot,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,y.tex),l.uniform1i(d.plot.uniforms.u_state,0),l.uniform2f(d.plot.uniforms.u_padRes,y.paddedW,y.paddedH),l.uniform2f(d.plot.uniforms.u_outRes,s,c),l.uniform1i(d.plot.uniforms.u_mode,g3[r]??0),l.uniform1f(d.plot.uniforms.u_scale,i),l.uniform2i(d.plot.uniforms.u_shift,a&&_>=y.logW?1:0,a&&_>=g?1:0),l.uniform1f(d.plot.uniforms.u_samples,2**_),l.uniform1f(d.plot.uniforms.u_progress,_/Math.max(1,g));let e=Z(o),t=o.options,n=e?t?.levels??256:256;l.uniform1f(d.plot.uniforms.u_levels,n)},f);let e=B(u,s,c);if(e){let t=Z(o),n=t?e:v(e,s,c,o);if(n)return w(`FFT Butterfly Plot`,`WebGL2`,`stage=${_}/${g} ${r}${t?``:`+palettePass`}`),n}}}}return N(`FFT Butterfly Plot`,!1,`needs WebGL2 + EXT_color_buffer_float`),f(e,!0)},optionTypes:m3,options:h3,defaults:h3,description:`Render the FFT at any pipeline stage — watch the spatial image crystallise into its Fourier representation through the butterfly passes`,noWASM:`Needs GPU 2D FFT.`});const y3={amount:{type:G,range:[0,1],step:.01,default:1,desc:`How strongly to zero the phase (0 = passthrough, 1 = full dephase → autocorrelation)`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},b3={amount:y3.amount.default,palette:{...y3.palette.default,options:{levels:256}}};let x3=null;var S3=V({name:`FFT Dephase`,func:(e,t=b3)=>{let{amount:n,palette:r}=t,i=e.width,a=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:o,canvas:s}=t,c=(e=>x3||={dephase:H(e,`#version 300 es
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
`,[`u_input`,`u_padRes`,`u_centre`,`u_amount`])})(o),l=z(o);X(s,i,a);let u=L(o,`fftDephase:source`,i,a);P(o,u,e);let d=at(o,u,i,a);if(d){let e=tt(o,`fftDephase:modified`,d.paddedW,d.paddedH,`rg32f`);if(e){K(o,e,d.paddedW,d.paddedH,c.dephase,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(c.dephase.uniforms.u_input,0),o.uniform2f(c.dephase.uniforms.u_padRes,d.paddedW,d.paddedH),o.uniform2f(c.dephase.uniforms.u_centre,Math.floor(i/2),Math.floor(a/2)),o.uniform1f(c.dephase.uniforms.u_amount,n)},l);let t=ct(o,e,d.paddedW,d.paddedH,i,a);if(t){it(o,t,u,i,a,d.paddedW,d.paddedH,i,a);let e=B(s,i,a);if(e){let t=Z(r),o=t?e:v(e,i,a,r);if(o)return w(`FFT Dephase`,`WebGL2`,`amount=${n}${t?``:`+palettePass`}`),o}}}}}}return N(`FFT Dephase`,!1,`needs WebGL2 + EXT_color_buffer_float`),f(e,!0)},optionTypes:y3,options:b3,defaults:b3,description:`Zero the 2D FFT's phase, keep magnitude — the inverse transform becomes the image's autocorrelation (symmetric halo of its features)`,noWASM:`Needs GPU 2D FFT.`});const C3={angle:{type:G,range:[0,180],step:1,default:0,desc:`Centre angle in degrees (0 = horizontal, 90 = vertical)`},wedge:{type:G,range:[1,90],step:1,default:20,desc:`Wedge half-width in degrees`},softness:{type:G,range:[0,45],step:.5,default:5,desc:`Smooth rolloff at the wedge edge`},invert:{type:I,default:!1,desc:`Invert — kill the wedge instead of keeping it`},gain:{type:G,range:[0,4],step:.05,default:1,desc:`Gain applied to the kept band`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},w3={angle:C3.angle.default,wedge:C3.wedge.default,softness:C3.softness.default,invert:C3.invert.default,gain:C3.gain.default,palette:{...C3.palette.default,options:{levels:256}}};let T3=null;var E3=V({name:`FFT Angular Wedge`,func:(e,t=w3)=>{let{angle:n,wedge:r,softness:i,invert:a,gain:o,palette:s}=t,c=e.width,l=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:u,canvas:d}=t,f=(e=>T3||={wedge:H(e,`#version 300 es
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
`,[`u_input`,`u_padRes`,`u_angle`,`u_wedge`,`u_softness`,`u_invert`,`u_gain`])})(u),p=z(u);X(d,c,l);let m=L(u,`fftAngularWedge:source`,c,l);P(u,m,e);let h=at(u,m,c,l);if(h){let e=tt(u,`fftAngularWedge:modified`,h.paddedW,h.paddedH,`rg32f`);if(e){let t=n*Math.PI/180,g=r*Math.PI/180,_=i*Math.PI/180;K(u,e,h.paddedW,h.paddedH,f.wedge,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,h.tex),u.uniform1i(f.wedge.uniforms.u_input,0),u.uniform2f(f.wedge.uniforms.u_padRes,h.paddedW,h.paddedH),u.uniform1f(f.wedge.uniforms.u_angle,t),u.uniform1f(f.wedge.uniforms.u_wedge,g),u.uniform1f(f.wedge.uniforms.u_softness,_),u.uniform1i(f.wedge.uniforms.u_invert,+!!a),u.uniform1f(f.wedge.uniforms.u_gain,o)},p);let y=ct(u,e,h.paddedW,h.paddedH,c,l);if(y){it(u,y,m,c,l,h.paddedW,h.paddedH,c,l);let e=B(d,c,l);if(e){let t=Z(s),i=t?e:v(e,c,l,s);if(i)return w(`FFT Angular Wedge`,`WebGL2`,`angle=${n} wedge=${r} ${a?`kill`:`keep`}${t?``:`+palettePass`}`),i}}}}}}return N(`FFT Angular Wedge`,!1,`needs WebGL2 + EXT_color_buffer_float`),f(e,!0)},optionTypes:C3,options:w3,defaults:w3,description:`Keep or kill only the FFT bins within a wedge of angles — isolates directional patterns (horizontal lines, diagonal weaves) or removes them while leaving everything else intact`,noWASM:`Needs GPU 2D FFT.`});const e6={component:{type:R,options:[{name:`Real part`,value:`REAL`},{name:`Imaginary part`,value:`IMAGINARY`},{name:`Both (R=re, G=im)`,value:`BOTH`}],default:`REAL`,desc:`Which component to visualise`},scale:{type:G,range:[1,1e4],step:10,default:300,desc:`Brightness scale`},centred:{type:I,default:!0,desc:`fftshift — DC at centre`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},t6={component:e6.component.default,scale:e6.scale.default,centred:e6.centred.default,palette:{...e6.palette.default,options:{levels:256}}},n6={REAL:0,IMAGINARY:1,BOTH:2};let r6=null;var i6=V({name:`FFT Component Plot`,func:(e,t=t6)=>{let{component:n,scale:r,centred:i,palette:a}=t,o=e.width,s=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:c,canvas:l}=t,u=(e=>r6||={plot:H(e,`#version 300 es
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
`,[`u_fft`,`u_padRes`,`u_outRes`,`u_scale`,`u_mode`,`u_shift`,`u_levels`])})(c),d=z(c);X(l,o,s);let f=L(c,`fftComponentPlot:source`,o,s);P(c,f,e);let p=at(c,f,o,s);if(p){K(c,null,o,s,u.plot,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(u.plot.uniforms.u_fft,0),c.uniform2f(u.plot.uniforms.u_padRes,p.paddedW,p.paddedH),c.uniform2f(u.plot.uniforms.u_outRes,o,s),c.uniform1f(u.plot.uniforms.u_scale,r),c.uniform1i(u.plot.uniforms.u_mode,n6[n]??0),c.uniform1i(u.plot.uniforms.u_shift,+!!i);let e=Z(a),t=a.options,l=e?t?.levels??256:256;c.uniform1f(u.plot.uniforms.u_levels,l)},d);let e=B(l,o,s);if(e){let t=Z(a),i=t?e:v(e,o,s,a);if(i)return w(`FFT Component Plot`,`WebGL2`,`${n} scale=${r}${t?``:`+palettePass`}`),i}}}}return N(`FFT Component Plot`,!1,`needs WebGL2 + EXT_color_buffer_float`),f(e,!0)},optionTypes:e6,options:t6,defaults:t6,description:`Diverging-colormap plot of the FFT's real or imaginary component (or both in R/G). Even-symmetric structure in the source shows up mostly in Re; odd-symmetric in Im`,noWASM:`Needs GPU 2D FFT.`});const a6={amount:{type:G,range:[0,1],step:.01,default:1,desc:`Blend between original magnitudes (0) and uniform magnitude (1)`},gain:{type:G,range:[.1,50],step:.1,default:10,desc:`Contrast of the result: the magnitude given to every frequency`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},o6={amount:a6.amount.default,gain:a6.gain.default,palette:{...a6.palette.default,options:{levels:256}}};let s6=null;var c6=V({name:`FFT Phase Only`,func:(e,t=o6)=>{let{amount:n,gain:r,palette:i}=t,a=e.width,o=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:s,canvas:c}=t,l=(e=>s6||={phaseOnly:H(e,`#version 300 es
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
`,[`u_input`,`u_padRes`,`u_gain`,`u_amount`])})(s),u=z(s);X(c,a,o);let d=L(s,`fftPhaseOnly:source`,a,o);P(s,d,e);let f=at(s,d,a,o);if(f){let e=tt(s,`fftPhaseOnly:modified`,f.paddedW,f.paddedH,`rg32f`);if(e){K(s,e,f.paddedW,f.paddedH,l.phaseOnly,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,f.tex),s.uniform1i(l.phaseOnly.uniforms.u_input,0),s.uniform2f(l.phaseOnly.uniforms.u_padRes,f.paddedW,f.paddedH),s.uniform1f(l.phaseOnly.uniforms.u_gain,r),s.uniform1f(l.phaseOnly.uniforms.u_amount,n)},u);let t=ct(s,e,f.paddedW,f.paddedH,a,o);if(t){it(s,t,d,a,o,f.paddedW,f.paddedH,a,o);let e=B(c,a,o);if(e){let t=Z(i),s=t?e:v(e,a,o,i);if(s)return w(`FFT Phase Only`,`WebGL2`,`amount=${n} gain=${r}${t?``:`+palettePass`}`),s}}}}}}return N(`FFT Phase Only`,!1,`needs WebGL2 + EXT_color_buffer_float`),f(e,!0)},optionTypes:a6,options:o6,defaults:o6,description:`Keep the FFT phase, replace all magnitudes with a constant — classic demo that phase carries most of the image's structure`,noWASM:`Needs GPU 2D FFT.`});const l6=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_srcRes;
uniform vec2  u_padRes;

${e}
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
`,u6=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_fft;
uniform sampler2D u_source;
uniform vec2  u_srcRes;
uniform float u_invN;
uniform float u_amount;
${et}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  float logLum = texelFetch(u_fft, ivec2(p.x, int(u_srcRes.y) - 1 - p.y), 0).r * u_invN;
  vec4 src = texelFetch(u_source, p, 0);
  fragColor = vec4(mix(src.rgb, recolour(src.rgb, exp(logLum) - 0.01), u_amount), src.a);
}
`,d6={lowGain:{type:G,range:[0,2],step:.05,default:.3,desc:`Gain for low-frequency illumination component — lower attenuates uneven lighting`},highGain:{type:G,range:[0,4],step:.05,default:1.8,desc:`Gain for high-frequency reflectance component — higher boosts texture / detail`},cutoff:{type:G,range:[.01,1],step:.01,default:.1,desc:`Frequency cutoff between illumination and reflectance`},softness:{type:G,range:[0,1],step:.01,default:.1,desc:`Smoothness of the cutoff transition`},amount:{type:G,range:[0,1],step:.01,default:1,desc:`Blend between original (0) and filtered (1) image`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},f6={lowGain:d6.lowGain.default,highGain:d6.highGain.default,cutoff:d6.cutoff.default,softness:d6.softness.default,amount:d6.amount.default,palette:{...d6.palette.default,options:{levels:256}}};let p6=null;var m6=V({name:`FFT Homomorphic`,func:(e,t=f6)=>{let{lowGain:n,highGain:r,cutoff:i,softness:a,amount:o,palette:s}=t,c=e.width,l=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:u,canvas:d}=t,f=(e=>p6||={extract:H(e,l6,[`u_source`,`u_srcRes`,`u_padRes`]),filter:H(e,`#version 300 es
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
`,[`u_input`,`u_padRes`,`u_lowGain`,`u_highGain`,`u_cutoff`,`u_softness`]),finalise:H(e,u6,[`u_fft`,`u_source`,`u_srcRes`,`u_invN`,`u_amount`])})(u),p=z(u);X(d,c,l);let m=L(u,`fftHomomorphic:source`,c,l);P(u,m,e);let h=lt(c),g=lt(l),_=tt(u,`fftHomomorphic:extract`,h,g,`rg32f`);if(_){K(u,_,h,g,f.extract,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.extract.uniforms.u_source,0),u.uniform2f(f.extract.uniforms.u_srcRes,c,l),u.uniform2f(f.extract.uniforms.u_padRes,h,g)},p);let e=ot(u,_,h,g);if(e){let t=tt(u,`fftHomomorphic:masked`,h,g,`rg32f`);if(t){K(u,t,h,g,f.filter,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,e.tex),u.uniform1i(f.filter.uniforms.u_input,0),u.uniform2f(f.filter.uniforms.u_padRes,h,g),u.uniform1f(f.filter.uniforms.u_lowGain,n),u.uniform1f(f.filter.uniforms.u_highGain,r),u.uniform1f(f.filter.uniforms.u_cutoff,i),u.uniform1f(f.filter.uniforms.u_softness,a)},p);let _=ct(u,t,h,g,c,l);if(_){let e=1/(h*g);K(u,null,c,l,f.finalise,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,_.tex),u.uniform1i(f.finalise.uniforms.u_fft,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.finalise.uniforms.u_source,1),u.uniform2f(f.finalise.uniforms.u_srcRes,c,l),u.uniform1f(f.finalise.uniforms.u_invN,e),u.uniform1f(f.finalise.uniforms.u_amount,o)},p);let t=B(d,c,l);if(t){let e=Z(s),a=e?t:v(t,c,l,s);if(a)return w(`FFT Homomorphic`,`WebGL2`,`lowG=${n} highG=${r} cut=${i}${e?``:`+palettePass`}`),a}}}}}}}return N(`FFT Homomorphic`,!1,`needs WebGL2 + EXT_color_buffer_float`),f(e,!0)},optionTypes:d6,options:f6,defaults:f6,description:`Homomorphic filter: flatten uneven illumination while boosting local contrast. log(image) → FFT → high-freq emphasis → IFFT → exp`,noWASM:`Needs GPU 2D FFT.`});const h6={logScale:{type:I,default:!0,desc:`Log y-axis over 12 decades, instead of a linear one that only shows the lowest frequencies`},samples:{type:G,range:[4,64],step:1,default:24,desc:`Number of angular samples averaged per radial bin`},showGrid:{type:I,default:!0,desc:`Show reference grid`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},g6={logScale:h6.logScale.default,samples:h6.samples.default,showGrid:h6.showGrid.default,palette:{...h6.palette.default,options:{levels:256}}};let _6=null;var v6=V({name:`FFT Radial Profile`,func:(e,t=g6)=>{let{logScale:n,samples:r,showGrid:i,palette:a}=t,o=e.width,s=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:c,canvas:l}=t,u=(e=>_6||={plot:H(e,`#version 300 es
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
`,[`u_fft`,`u_padRes`,`u_outRes`,`u_logScale`,`u_numSamples`,`u_lineColor`,`u_bgColor`,`u_gridColor`,`u_showGrid`,`u_levels`])})(c),d=z(c);X(l,o,s);let f=L(c,`fftRadialProfile:source`,o,s);P(c,f,e);let p=at(c,f,o,s);if(p){K(c,null,o,s,u.plot,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(u.plot.uniforms.u_fft,0),c.uniform2f(u.plot.uniforms.u_padRes,p.paddedW,p.paddedH),c.uniform2f(u.plot.uniforms.u_outRes,o,s),c.uniform1f(u.plot.uniforms.u_logScale,+!!n),c.uniform1i(u.plot.uniforms.u_numSamples,r),c.uniform3f(u.plot.uniforms.u_lineColor,120,220,120),c.uniform3f(u.plot.uniforms.u_bgColor,20,24,28),c.uniform3f(u.plot.uniforms.u_gridColor,60,70,80),c.uniform1i(u.plot.uniforms.u_showGrid,+!!i);let e=Z(a),t=a.options,l=e?t?.levels??256:256;c.uniform1f(u.plot.uniforms.u_levels,l)},d);let e=B(l,o,s);if(e){let t=Z(a),i=t?e:v(e,o,s,a);if(i)return w(`FFT Radial Profile`,`WebGL2`,`samples=${r} log=${n}${t?``:`+palettePass`}`),i}}}}return N(`FFT Radial Profile`,!1,`needs WebGL2 + EXT_color_buffer_float`),f(e,!0)},optionTypes:h6,options:g6,defaults:g6,description:`Graph of angular-averaged power spectrum vs spatial frequency — natural images show ~1/f slope, patterned sources show sharp peaks`,noWASM:`Needs GPU 2D FFT.`});const y6={scale:{type:G,range:[1,1e4],step:10,default:3e3,desc:`Brightness scale`},centred:{type:I,default:!0,desc:`Centre DC of the cepstrum (the origin = repeating-period 0)`},suppressDC:{type:I,default:!0,desc:`Dim the DC region so pattern peaks dominate instead of the usual bright centre`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},b6={scale:y6.scale.default,centred:y6.centred.default,suppressDC:y6.suppressDC.default,palette:{...y6.palette.default,options:{levels:256}}};let x6=null;var S6=V({name:`FFT Cepstrum`,func:(e,t=b6)=>{let{scale:n,centred:r,suppressDC:i,palette:a}=t,o=e.width,s=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:c,canvas:l}=t,u=(e=>x6||={logMag:H(e,`#version 300 es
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
`,[`u_input`,`u_padRes`]),plot:H(e,`#version 300 es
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
`,[`u_cepstrum`,`u_padRes`,`u_outRes`,`u_invN`,`u_scale`,`u_shift`,`u_suppressDC`,`u_levels`])})(c),d=z(c);X(l,o,s);let f=L(c,`fftCepstrum:source`,o,s);P(c,f,e);let p=at(c,f,o,s);if(p){let e=lt(o),t=lt(s),f=tt(c,`fftCepstrum:logMag`,e,t,`rg32f`);if(f){K(c,f,e,t,u.logMag,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(u.logMag.uniforms.u_input,0),c.uniform2f(u.logMag.uniforms.u_padRes,e,t)},d);let m=ct(c,f,e,t);if(m){let f=1/(e*t);K(c,null,o,s,u.plot,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,m.tex),c.uniform1i(u.plot.uniforms.u_cepstrum,0),c.uniform2f(u.plot.uniforms.u_padRes,e,t),c.uniform2f(u.plot.uniforms.u_outRes,o,s),c.uniform1f(u.plot.uniforms.u_invN,f),c.uniform1f(u.plot.uniforms.u_scale,n),c.uniform1i(u.plot.uniforms.u_shift,+!!r),c.uniform1i(u.plot.uniforms.u_suppressDC,+!!i);let l=Z(a),d=a.options,p=l?d?.levels??256:256;c.uniform1f(u.plot.uniforms.u_levels,p)},d);let p=B(l,o,s);if(p){let e=Z(a),t=e?p:v(p,o,s,a);if(t)return w(`FFT Cepstrum`,`WebGL2`,`scale=${n} shift=${r}${e?``:`+palettePass`}`),t}}}}}}return N(`FFT Cepstrum`,!1,`needs WebGL2 + EXT_color_buffer_float`),f(e,!0)},optionTypes:y6,options:b6,defaults:b6,description:`Cepstrum = inverse FFT of log |FFT|. Repeating patterns / echoes show up as discrete bright points at their spatial period`,noWASM:`Needs GPU 2D FFT.`});const C6={scale:{type:G,range:[1,1e4],step:10,default:1e3,desc:`Brightness scale`},logRadius:{type:I,default:!1,desc:`Log-scale radius — gives the low frequencies at the centre more room`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},w6={scale:C6.scale.default,logRadius:C6.logRadius.default,palette:{...C6.palette.default,options:{levels:256}}};let T6=null;var E6=V({name:`FFT Polar Heatmap`,func:(e,t=w6)=>{let{scale:n,logRadius:r,palette:i}=t,a=e.width,o=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:s,canvas:c}=t,l=(e=>T6||={plot:H(e,`#version 300 es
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
`,[`u_fft`,`u_padRes`,`u_outRes`,`u_scale`,`u_logRadius`,`u_levels`])})(s),u=z(s);X(c,a,o);let d=L(s,`fftPolarHeatmap:source`,a,o);P(s,d,e);let f=at(s,d,a,o);if(f){K(s,null,a,o,l.plot,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,f.tex),s.uniform1i(l.plot.uniforms.u_fft,0),s.uniform2f(l.plot.uniforms.u_padRes,f.paddedW,f.paddedH),s.uniform2f(l.plot.uniforms.u_outRes,a,o),s.uniform1f(l.plot.uniforms.u_scale,n),s.uniform1i(l.plot.uniforms.u_logRadius,+!!r);let e=Z(i),t=i.options,c=e?t?.levels??256:256;s.uniform1f(l.plot.uniforms.u_levels,c)},u);let e=B(c,a,o);if(e){let t=Z(i),s=t?e:v(e,a,o,i);if(s)return w(`FFT Polar Heatmap`,`WebGL2`,`scale=${n} log=${r}${t?``:`+palettePass`}`),s}}}}return N(`FFT Polar Heatmap`,!1,`needs WebGL2 + EXT_color_buffer_float`),f(e,!0)},optionTypes:C6,options:w6,defaults:w6,description:`FFT magnitude rendered on a polar disc — directional streaks in the source become radial spokes, periodic patterns become rings`,noWASM:`Needs GPU 2D FFT.`});const eb={kernel:{type:R,options:[{name:`Gaussian`,value:`GAUSSIAN`},{name:`Motion blur`,value:`MOTION`}],default:`GAUSSIAN`,desc:`Blur kernel to invert`},sigma:{type:G,range:[.5,20],step:.1,default:3,desc:`Gaussian σ (px) to undo`},motionLen:{type:G,range:[1,60],step:1,default:15,desc:`Motion-blur length (px)`},motionAngle:{type:G,range:[0,180],step:1,default:0,desc:`Motion-blur direction (degrees)`},noise:{type:G,range:[1e-4,.5],step:1e-4,default:.01,desc:`Wiener noise damping λ — higher avoids amplifying noise, lower gives sharper result`},gain:{type:G,range:[0,4],step:.05,default:1,desc:`Output gain`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},tb={kernel:eb.kernel.default,sigma:eb.sigma.default,motionLen:eb.motionLen.default,motionAngle:eb.motionAngle.default,noise:eb.noise.default,gain:eb.gain.default,palette:{...eb.palette.default,options:{levels:256}}},nb={GAUSSIAN:0,MOTION:1};let rb=null;var ib=V({name:`FFT Deconvolve`,func:(e,t=tb)=>{let{kernel:n,sigma:r,motionLen:i,motionAngle:a,noise:o,gain:s,palette:c}=t,l=e.width,u=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:d,canvas:f}=t,p=(e=>rb||={wiener:H(e,`#version 300 es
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
`,[`u_input`,`u_padRes`,`u_kernel`,`u_sigma`,`u_motionLen`,`u_motionAngle`,`u_noise`,`u_gain`])})(d),m=z(d);X(f,l,u);let h=L(d,`fftDeconvolve:source`,l,u);P(d,h,e);let g=at(d,h,l,u);if(g){let e=tt(d,`fftDeconvolve:modified`,g.paddedW,g.paddedH,`rg32f`);if(e){K(d,e,g.paddedW,g.paddedH,p.wiener,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,g.tex),d.uniform1i(p.wiener.uniforms.u_input,0),d.uniform2f(p.wiener.uniforms.u_padRes,g.paddedW,g.paddedH),d.uniform1i(p.wiener.uniforms.u_kernel,nb[n]??0),d.uniform1f(p.wiener.uniforms.u_sigma,r),d.uniform1f(p.wiener.uniforms.u_motionLen,i),d.uniform1f(p.wiener.uniforms.u_motionAngle,a*Math.PI/180),d.uniform1f(p.wiener.uniforms.u_noise,o),d.uniform1f(p.wiener.uniforms.u_gain,s)},m);let t=ct(d,e,g.paddedW,g.paddedH,l,u);if(t){it(d,t,h,l,u,g.paddedW,g.paddedH,l,u);let e=B(f,l,u);if(e){let t=Z(c),r=t?e:v(e,l,u,c);if(r)return w(`FFT Deconvolve`,`WebGL2`,`${n} noise=${o}${t?``:`+palettePass`}`),r}}}}}}return N(`FFT Deconvolve`,!1,`needs WebGL2 + EXT_color_buffer_float`),f(e,!0)},optionTypes:eb,options:tb,defaults:tb,description:`Wiener deconvolution against a built-in Gaussian or motion-blur kernel — undoes blur up to the noise-damping limit`,noWASM:`Needs GPU 2D FFT.`});const ab=vt({name:`Deband`,description:`Smooth steps in gradients and add fine grain without blurring edges`,optionTypes:{radius:{type:G,range:[1,32],step:1,default:8,desc:`Distance to sample in pixels`},threshold:{type:G,range:[1,48],step:1,default:7,desc:`Largest channel difference to smooth`},grain:{type:G,range:[0,4],step:.1,default:.8,desc:`Fine, stationary noise in RGB levels`}},shader:`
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
}`}),{optionTypes:ob,defaults:sb}=ab;var cb=V(ab);const lb=`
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
`,ub=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_sourceRes;
uniform vec2 u_workRes;
uniform int u_factor;
uniform bool u_linearize;
${lb}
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
`,db=`#version 300 es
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
${lb}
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
`,fb=`#version 300 es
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
${lb}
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
`;let pb=null;const mb=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>pb||={guide:H(e,ub,[`u_source`,`u_sourceRes`,`u_workRes`,`u_factor`,`u_linearize`]),bilateral:H(e,db,[`u_signal`,`u_guide`,`u_res`,`u_direction`,`u_radius`,`u_sigmaSpatial`,`u_sigmaRange`]),reconstruct:H(e,fb,[`u_source`,`u_blurred`,`u_guide`,`u_sourceRes`,`u_workRes`,`u_factor`,`u_sigmaRange`,`u_linearize`])})(c),d=z(c),f=Math.max(1,Math.ceil(t/a)),p=Math.max(1,Math.ceil(n/a)),m=r/a,h=Math.max(1,Math.min(24,Math.ceil(2*m)));X(l,t,n);let g=L(c,`bilateralBlur:source`,t,n),_=sn(c,`bilateralBlur:guide16f`,f,p),v=sn(c,`bilateralBlur:horizontal16f`,f,p),y=sn(c,`bilateralBlur:blurred16f`,f,p);if(!_||!v||!y)return null;P(c,g,e),K(c,_,f,p,u.guide,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,g.tex),c.uniform1i(u.guide.uniforms.u_source,0),c.uniform2f(u.guide.uniforms.u_sourceRes,t,n),c.uniform2f(u.guide.uniforms.u_workRes,f,p),c.uniform1i(u.guide.uniforms.u_factor,a),c.uniform1i(u.guide.uniforms.u_linearize,+!!o)},d);let b=(e,t,n,r)=>{K(c,e,f,p,u.bilateral,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,t),c.uniform1i(u.bilateral.uniforms.u_signal,0),c.activeTexture(c.TEXTURE1),c.bindTexture(c.TEXTURE_2D,_.tex),c.uniform1i(u.bilateral.uniforms.u_guide,1),c.uniform2f(u.bilateral.uniforms.u_res,f,p),c.uniform2f(u.bilateral.uniforms.u_direction,n,r),c.uniform1i(u.bilateral.uniforms.u_radius,h),c.uniform1f(u.bilateral.uniforms.u_sigmaSpatial,m),c.uniform1f(u.bilateral.uniforms.u_sigmaRange,i)},d)};return b(v,_.tex,1,0),b(y,v.tex,0,1),K(c,null,t,n,u.reconstruct,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,g.tex),c.uniform1i(u.reconstruct.uniforms.u_source,0),c.activeTexture(c.TEXTURE1),c.bindTexture(c.TEXTURE_2D,y.tex),c.uniform1i(u.reconstruct.uniforms.u_blurred,1),c.activeTexture(c.TEXTURE2),c.bindTexture(c.TEXTURE_2D,_.tex),c.uniform1i(u.reconstruct.uniforms.u_guide,2),c.uniform2f(u.reconstruct.uniforms.u_sourceRes,t,n),c.uniform2f(u.reconstruct.uniforms.u_workRes,f,p),c.uniform1i(u.reconstruct.uniforms.u_factor,a),c.uniform1f(u.reconstruct.uniforms.u_sigmaRange,i),c.uniform1i(u.reconstruct.uniforms.u_linearize,+!!o)},d),B(l,t,n)},hb={FULL:`FULL`,HALF:`HALF`,QUARTER:`QUARTER`},gb={sigmaSpatial:{type:G,range:[1,12],step:.5,default:5,desc:`Spatial Gaussian standard deviation in output pixels`},sigmaRange:{type:G,range:[1,100],step:1,default:30,desc:`Color-similarity standard deviation — higher values smooth across stronger color edges`},workingResolution:{type:R,options:[{name:`Half (balanced)`,value:hb.HALF},{name:`Full (high quality)`,value:hb.FULL},{name:`Quarter (fast)`,value:hb.QUARTER}],default:hb.HALF,desc:`Resolution used for filtering; reconstruction remains source-guided and very large images may receive a documented safety reduction`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},_b={sigmaSpatial:gb.sigmaSpatial.default,sigmaRange:gb.sigmaRange.default,workingResolution:gb.workingResolution.default,palette:{...gb.palette.default,options:{levels:256}}},vb=(e,t,n,r)=>{let i=typeof e==`number`?e:NaN;return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},yb=e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4,bb=e=>e<=.0031308?e*12.92:1.055*Math.max(0,e)**(1/2.4)-.055,xb=(e,t,n,r,i)=>{let a=Math.max(1,Math.ceil(t/r)),o=Math.max(1,Math.ceil(n/r)),s=new Float32Array(a*o*4);for(let c=0;c<o;c++)for(let o=0;o<a;o++){let l=0,u=0,d=0,f=0,p=0,m=Math.min(n,(c+1)*r),h=Math.min(t,(o+1)*r);for(let n=c*r;n<m;n++)for(let a=o*r;a<h;a++){let r=(n*t+a)*4,o=e[r+3]/255,s=e[r]/255,c=e[r+1]/255,m=e[r+2]/255;l+=(i?yb(s):s)*o,u+=(i?yb(c):c)*o,d+=(i?yb(m):m)*o,f+=o,p+=1}let g=(c*a+o)*4;f>1e-6&&(s[g]=l/f,s[g+1]=u/f,s[g+2]=d/f),s[g+3]=p>0?f/p:0}return{width:a,height:o,values:s}},Sb=(e,t,n,r,i,a)=>{let o=new Float32Array(e.length),s=Math.max(2*r*r,1e-6),c=Math.max(2*i*i,1e-6);for(let r=0;r<t.height;r++)for(let i=0;i<t.width;i++){let l=(r*t.width+i)*4,u=t.values[l+3];if(u<=1e-6)continue;let d=0,f=0,p=0,m=0;for(let o=-n;o<=n;o++){let n=a?Math.max(0,Math.min(t.width-1,i+o)):i,u=((a?r:Math.max(0,Math.min(t.height-1,r+o)))*t.width+n)*4,h=(t.values[l]-t.values[u])*255,g=(t.values[l+1]-t.values[u+1])*255,_=(t.values[l+2]-t.values[u+2])*255,v=Math.exp(-(o*o)/s)*Math.exp(-(h*h+g*g+_*_)/c)*t.values[u+3];d+=e[u]*v,f+=e[u+1]*v,p+=e[u+2]*v,m+=v}m>1e-6?(o[l]=d/m,o[l+1]=f/m,o[l+2]=p/m):(o[l]=e[l],o[l+1]=e[l+1],o[l+2]=e[l+2]),o[l+3]=u}return o},Cb=(e,t,n,r,i,a,o,s)=>{let c=new Uint8ClampedArray(new ArrayBuffer(e.length)),l=Math.max(2*o*o,1e-6);for(let o=0;o<n;o++)for(let n=0;n<t;n++){let u=(o*t+n)*4,d=e[u+3];if(c[u+3]=d,d===0)continue;let f=e[u]/255,p=e[u+1]/255,m=e[u+2]/255,h=s?yb(f):f,g=s?yb(p):p,_=s?yb(m):m;if(a===1){let e=(o*r.width+n)*4,t=i[e],a=i[e+1],l=i[e+2];s&&(t=bb(t),a=bb(a),l=bb(l)),c[u]=Math.round(Math.max(0,Math.min(1,t))*255),c[u+1]=Math.round(Math.max(0,Math.min(1,a))*255),c[u+2]=Math.round(Math.max(0,Math.min(1,l))*255);continue}let v=(n+.5)/a-.5,y=(o+.5)/a-.5,b=Math.floor(v),x=Math.floor(y),S=0,C=0,w=0,T=0;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=Math.max(0,Math.min(r.width-1,b+t)),a=(Math.max(0,Math.min(r.height-1,x+e))*r.width+n)*4,o=b+t-v,s=x+e-y,c=(h-r.values[a])*255,u=(g-r.values[a+1])*255,d=(_-r.values[a+2])*255,f=Math.exp(-(o*o+s*s)/2)*Math.exp(-(c*c+u*u+d*d)/l)*r.values[a+3];S+=i[a]*f,C+=i[a+1]*f,w+=i[a+2]*f,T+=f}S=T>1e-6?S/T:h,C=T>1e-6?C/T:g,w=T>1e-6?w/T:_,s&&(S=bb(S),C=bb(C),w=bb(w)),c[u]=Math.round(Math.max(0,Math.min(1,S))*255),c[u+1]=Math.round(Math.max(0,Math.min(1,C))*255),c[u+2]=Math.round(Math.max(0,Math.min(1,w))*255)}return c},wb=(e,t,n)=>{let r=e.getContext(`2d`,{willReadFrequently:!0});if(!r)return e;let i=r.getImageData(0,0,t,n),a=!1;for(let e=0;e<i.data.length;e+=4)i.data[e+3]===0&&(i.data[e]!==0||i.data[e+1]!==0||i.data[e+2]!==0)&&(i.data[e]=0,i.data[e+1]=0,i.data[e+2]=0,a=!0);return a&&r.putImageData(i,0,0),e},Tb=(e,t,n)=>{let r=n;for(;r<4&&Math.ceil(e/r)*Math.ceil(t/r)>25e5;)r*=2;return Math.ceil(e/r)*Math.ceil(t/r)<=25e5?Math.min(4,r):null},Eb=(e,t,n)=>{if(e*t>25e5)return null;let r=n;for(;r<64&&Math.ceil(e/r)*Math.ceil(t/r)>262144;)r*=2;return Math.ceil(e/r)*Math.ceil(t/r)<=262144?r:null};var e8=V({name:`Bilateral Blur`,func:(e,t=_b)=>{let n=vb(t.sigmaSpatial,_b.sigmaSpatial,1,12),r=vb(t.sigmaRange,_b.sigmaRange,1,100),i=t.workingResolution===hb.FULL||t.workingResolution===hb.HALF||t.workingResolution===hb.QUARTER?t.workingResolution:`useDownsample`in t&&t.useDownsample===!1?hb.FULL:`downsampleFactor`in t&&typeof t.downsampleFactor==`number`?t.downsampleFactor>=3?hb.QUARTER:t.downsampleFactor<=1?hb.FULL:hb.HALF:hb.HALF,a=i===hb.FULL?1:i===hb.QUARTER?4:2,o=t._linearize===!0,s=t.palette??_b.palette,c=e.width,l=e.height,u=Tb(c,l,a);if(u==null)return N(`Bilateral Blur`,!1,`skipped: image too large for selected quality`),e;if(t._webglAcceleration!==!1&&q()){let t=null;try{t=mb(e,c,l,n,r,u,o)}catch{}if(t){let e=Z(s),d=e?t:v(t,c,l,s);if(d)return e||wb(d,c,l),w(`Bilateral Blur`,`WebGL2`,`σs=${n} σr=${r} ${i}${u===a?``:`→1/${u} safety`}${o?`+linear`:``}${e?``:`+palettePass`}`),d}}let d=Eb(c,l,u);if(d==null)return N(`Bilateral Blur`,!1,`skipped: enable WebGL2 or reduce image size`),e;N(`Bilateral Blur`,!1,`guided separable JS${d===u?``:` (1/${d} safety)`}`);let p=e.getContext(`2d`,{willReadFrequently:!0});if(!p)return e;let m=p.getImageData(0,0,c,l).data,h=xb(m,c,l,d,o),g=n/d,_=Math.max(1,Math.min(24,Math.ceil(2*g))),y=Sb(h.values,h,_,g,r,!0),b=Sb(y,h,_,g,r,!1),x=Cb(m,c,l,h,b,d,r,o),S=f(e,!1),C=S.getContext(`2d`);if(!C)return e;if(C.putImageData(new ImageData(x,c,l),0,0),Z(s))return S;let T=v(S,c,l,s)??S;return wb(T,c,l)},optionTypes:gb,options:_b,defaults:_b});const t8=`#version 300 es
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

${bc}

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
`;let n8=null;const r8=(e,t,n,r,i,o,s,c,l,u,d,f,p,m)=>{let h=Y();if(!h)return null;let{gl:g,canvas:_}=h,v=(e=>n8||={bokehProg:H(e,t8,[`u_input`,`u_source`,`u_res`,`u_radius`,`u_threshold`,`u_intensity`,`u_shape`,`u_softness`,`u_edgeFringe`,`u_rotation`,`u_catsEye`,`u_edgeRing`,`u_bubble`,`u_localDetect`])})(g),y=z(g),b=r/2;X(_,t,n);let x=L(g,`bokeh:source`,t,n);P(g,x,e);let S=L(g,`bokeh:temp1`,t,n),C=L(g,`bokeh:temp2`,t,n);return a(g,y,x,S,C,t,n,b),K(g,null,t,n,v.bokehProg,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,C.tex),g.uniform1i(v.bokehProg.uniforms.u_input,0),g.activeTexture(g.TEXTURE1),g.bindTexture(g.TEXTURE_2D,x.tex),g.uniform1i(v.bokehProg.uniforms.u_source,1),g.uniform2f(v.bokehProg.uniforms.u_res,t,n),g.uniform1f(v.bokehProg.uniforms.u_radius,r),g.uniform1f(v.bokehProg.uniforms.u_threshold,i),g.uniform1f(v.bokehProg.uniforms.u_intensity,o),g.uniform1i(v.bokehProg.uniforms.u_shape,s),g.uniform1f(v.bokehProg.uniforms.u_softness,l),g.uniform1f(v.bokehProg.uniforms.u_edgeFringe,u),g.uniform1f(v.bokehProg.uniforms.u_rotation,d),g.uniform1f(v.bokehProg.uniforms.u_catsEye,f),g.uniform1f(v.bokehProg.uniforms.u_edgeRing,p),g.uniform1f(v.bokehProg.uniforms.u_bubble,m),g.uniform1f(v.bokehProg.uniforms.u_localDetect,c)},y),B(_,t,n)},i8={CIRCLE:0,HEXAGON:1,TRIANGLE:2,PENTAGON:3,OCTAGON:4,STAR:5},a8={radius:{type:G,range:[2,30],step:1,default:10,desc:`Size of blur kernel and bokeh highlight shapes`},threshold:{type:G,range:[100,255],step:1,default:185,desc:`Luminance cutoff — brighter pixels become bokeh highlights`},intensity:{type:G,range:[0,2],step:.1,default:1,desc:`Brightness multiplier for the bokeh highlight shapes`},shape:{type:R,options:[{name:`Circle`,value:`CIRCLE`},{name:`Triangle (3-blade)`,value:`TRIANGLE`},{name:`Pentagon (5-blade)`,value:`PENTAGON`},{name:`Hexagon (6-blade)`,value:`HEXAGON`},{name:`Octagon (8-blade)`,value:`OCTAGON`},{name:`Star (diffraction)`,value:`STAR`}],default:`CIRCLE`,desc:`Shape of the bokeh highlight`},localDetect:{type:G,range:[0,1],step:.05,default:.7,desc:`0 = global threshold; 1 = only pixels brighter than their blurred neighbourhood (real light sources)`},softness:{type:G,range:[0,1],step:.05,default:.15,desc:`Feathering of the bokeh disc edges (smoothstep falloff)`},bubble:{type:G,range:[0,1],step:.05,default:.25,desc:`Hollow out the disc interior — 0 = solid, 1 = ring only (soap bubble)`},edgeRing:{type:G,range:[0,2],step:.1,default:.4,desc:`Boost brightness at the outer rim (combine with Bubble for a soap-bubble look)`},edgeFringe:{type:G,range:[0,1],step:.05,default:.3,desc:`Chromatic aberration: R/B discs shift in size and source position`},rotation:{type:G,range:[0,180],step:1,default:15,desc:`Rotation of the bokeh shape`},catsEye:{type:G,range:[0,1],step:.05,default:.85,desc:`Mechanical vignetting: shapes near frame edges become crescent-shaped`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},o8={radius:a8.radius.default,threshold:a8.threshold.default,intensity:a8.intensity.default,shape:a8.shape.default,localDetect:a8.localDetect.default,softness:a8.softness.default,bubble:a8.bubble.default,edgeRing:a8.edgeRing.default,edgeFringe:a8.edgeFringe.default,rotation:a8.rotation.default,catsEye:a8.catsEye.default,palette:{...a8.palette.default,options:{levels:256}}};var s8=V({name:`Bokeh`,func:(e,t=o8)=>{let{radius:n,threshold:r,intensity:i,shape:a,localDetect:o,softness:s,bubble:c,edgeRing:l,edgeFringe:u,rotation:d,catsEye:f,palette:p}=t,m=e.width,h=e.height,g=i8[a]??0,_=r8(e,m,h,n,r,i,g,o,s,u,d,f,l,c);if(!_)return e;let y=Z(p),b=y?_:v(_,m,h,p);return w(`Bokeh`,`WebGL2`,`radius=${n} shape=${a}${y?``:`+palettePass`}`),b??e},optionTypes:a8,options:o8,defaults:o8,requiresGL:!0});const c8={CONWAY:`CONWAY`,HIGHLIFE:`HIGHLIFE`,SEEDS:`SEEDS`},l8=/* @__PURE__ */ new Map,u8=p(),d8={rule:{type:R,options:[{name:`Conway (B3/S23)`,value:c8.CONWAY},{name:`Highlife (B36/S23)`,value:c8.HIGHLIFE},{name:`Seeds (B2/S)`,value:c8.SEEDS}],default:c8.CONWAY,desc:`Cellular automaton ruleset`},cellSize:{type:G,range:[1,32],step:1,default:4,desc:`Width of a cell in pixels`},steps:{type:G,range:[1,50],step:1,default:5,desc:`Simulation steps per frame`},threshold:{type:G,range:[0,255],step:1,default:128,desc:`Luminance cutoff for initial alive/dead state`},freshInjectionEvery:{type:G,range:[0,120],step:1,default:0,desc:`Inject fresh live cells from the source image every N frames; 0 disables periodic injection`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:8,desc:`How often to redraw an animated still`},animate:{type:F,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||8)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},f8={rule:d8.rule.default,cellSize:d8.cellSize.default,steps:d8.steps.default,threshold:d8.threshold.default,freshInjectionEvery:d8.freshInjectionEvery.default,animSpeed:d8.animSpeed.default,palette:{...d8.palette.default,options:{levels:2}}},p8=(e,t,n,r,i,a=1)=>{let o=Math.ceil(t/a),s=Math.ceil(n/a),c=a>>1;for(let l=0;l<s;l+=1)for(let s=0;s<o;s+=1){let u=W(Math.min(t-1,s*a+c),Math.min(n-1,l*a+c),t);.2126*e[u]+.7152*e[u+1]+.0722*e[u+2]>r&&(i[l*o+s]=1)}},m8=e=>{let t=/* @__PURE__ */ new Uint8Array(32),[n,r]=e===c8.HIGHLIFE?[[3,6],[2,3]]:e===c8.SEEDS?[[2],[]]:[[3],[2,3]];for(let e of n)t[e]=1;for(let e of r)t[16|e]=1;return t},h8=(e,t,n,r,i)=>{let a=new Uint8Array(n);for(let o=0;o<r;o+=1){let s=o*n,c=(o+r-1)%r*n,l=(o+1)%r*n;for(let t=0;t<n;t+=1)a[t]=e[c+t]+e[s+t]+e[l+t];let u=a[n-1],d=a[0];for(let r=0;r<n;r+=1){let o=a[r+1===n?0:r+1],c=e[s+r];t[s+r]=i[c<<4|u+d+o-c],u=d,d=o}}};var g8=V({name:`Cellular Automata`,func:(e,t=f8)=>{let{rule:n,steps:r,threshold:i,freshInjectionEvery:a,palette:o}=t,s=t._frameIndex||0,c=f(e,!1),l=e.getContext(`2d`),u=c.getContext(`2d`);if(!l||!u)return e;let d=e.width,p=e.height,m=l.getImageData(0,0,d,p).data,h=Math.max(1,Math.round(t.cellSize??f8.cellSize)),_=Math.ceil(d/h),v=Math.ceil(p/h),y=g(t),b=l8.get(y);u8(t,d,p,()=>m)||!b||b.rule!==n||b.cellSize!==h||b.threshold!==i||b.freshInjectionEvery!==a?(b={grid:new Uint8Array(_*v),scratch:new Uint8Array(_*v),rule:n,cellSize:h,threshold:i,freshInjectionEvery:a},l8.set(y,b),p8(m,d,p,i,b.grid,h)):a>0&&s>0&&s%a===0&&p8(m,d,p,i,b.grid,h);let x=m8(n);for(let e=0;e<r;e+=1)h8(b.grid,b.scratch,_,v,x),[b.grid,b.scratch]=[b.scratch,b.grid];let{grid:S}=b,C=new Uint8ClampedArray(m.length);for(let e=0;e<m.length;e+=4){let t=(e>>2)%d;S[(((e>>2)/d|0)/h|0)*_+(t/h|0)]&&(C[e]=m[e],C[e+1]=m[e+1],C[e+2]=m[e+2]),C[e+3]=m[e+3]}return T(C,C,d,p,o,t._wasmAcceleration!==!1),u.putImageData(new ImageData(C,d,p),0,0),c},optionTypes:d8,options:f8,defaults:f8,temporal:!0});let _8=null;const v8=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>_8||={blur:H(e,`#version 300 es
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
`,[`u_input`,`u_res`,`u_dir`,`u_radius`]),disp:H(e,`#version 300 es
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
`,[`u_source`,`u_map`,`u_res`,`u_strength`,`u_channelX`,`u_channelY`,`u_mapOrientation`])})(c),d=z(c);X(l,t,n);let f=L(c,`displacementMapXY:source`,t,n);P(c,f,e);let p=Math.min(20,Math.max(0,Math.floor(i))),m,h;if(p>0){let e=L(c,`displacementMapXY:tempH`,t,n),r=L(c,`displacementMapXY:tempV`,t,n);K(c,e,t,n,u.blur,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.blur.uniforms.u_input,0),c.uniform2f(u.blur.uniforms.u_res,t,n),c.uniform2f(u.blur.uniforms.u_dir,1/t,0),c.uniform1i(u.blur.uniforms.u_radius,p)},d),K(c,r,t,n,u.blur,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,e.tex),c.uniform1i(u.blur.uniforms.u_input,0),c.uniform2f(u.blur.uniforms.u_res,t,n),c.uniform2f(u.blur.uniforms.u_dir,0,1/n),c.uniform1i(u.blur.uniforms.u_radius,p)},d),m=r.tex,h=1}else m=f.tex,h=0;return K(c,null,t,n,u.disp,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.disp.uniforms.u_source,0),c.activeTexture(c.TEXTURE1),c.bindTexture(c.TEXTURE_2D,m),c.uniform1i(u.disp.uniforms.u_map,1),c.uniform2f(u.disp.uniforms.u_res,t,n),c.uniform1f(u.disp.uniforms.u_strength,r),c.uniform1i(u.disp.uniforms.u_channelX,a),c.uniform1i(u.disp.uniforms.u_channelY,o),c.uniform1i(u.disp.uniforms.u_mapOrientation,h)},d),B(l,t,n)},y8={strength:{type:G,range:[0,200],step:1,default:30,desc:`Maximum pixel displacement`},blurRadius:{type:G,range:[0,20],step:1,default:5,desc:`Pre-blur the displacement map for smoother warps`},channelX:{type:R,options:[{name:`Red`,value:0},{name:`Green`,value:1},{name:`Blue`,value:2}],default:0,desc:`Color channel driving horizontal displacement`},channelY:{type:R,options:[{name:`Red`,value:0},{name:`Green`,value:1},{name:`Blue`,value:2}],default:1,desc:`Color channel driving vertical displacement`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},b8={strength:y8.strength.default,blurRadius:y8.blurRadius.default,channelX:y8.channelX.default,channelY:y8.channelY.default,palette:{...y8.palette.default,options:{levels:256}}};var x8=V({name:`Displacement Map XY`,func:(e,t=b8)=>{let{strength:n,blurRadius:r,channelX:i,channelY:a,palette:o}=t,s=e.width,c=e.height,l=v8(e,s,c,n,r,i,a);if(!l)return e;let u=Z(o),d=u?l:v(l,s,c,o);return w(`Displacement Map XY`,`WebGL2`,`strength=${n} blur=${r}${u?``:`+palettePass`}`),d??e},optionTypes:y8,options:b8,defaults:b8,requiresGL:!0});const S8={lineSpacing:{type:G,range:[2,12],step:1,default:4,desc:`Distance between engraved lines`},angle:{type:G,range:[0,180],step:5,default:45,desc:`Base burin line angle in degrees`},inkColor:{type:M,default:[10,10,20],desc:`Engraved line color`},paperColor:{type:M,default:[250,245,235],desc:`Background paper color`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},C8={lineSpacing:S8.lineSpacing.default,angle:S8.angle.default,inkColor:S8.inkColor.default,paperColor:S8.paperColor.default,palette:{...S8.palette.default,options:{levels:256}}},w8=`#version 300 es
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

${ws}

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
  float bend = pm_formLuma(u_source, u_res, pos, u_lineSpacing) * u_lineSpacing * ${2 .toFixed(1)};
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
`;let T8=null;var E8=V({name:`Engraving`,func:(e,t=C8)=>{let n=U(t.lineSpacing,C8.lineSpacing,2,12),r=U(t.angle,C8.angle,0,180),a=ft(t.inkColor,C8.inkColor),o=ft(t.paperColor,C8.paperColor),s=t.palette??C8.palette,c=e.width,l=e.height,u=r*Math.PI/180;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:r,canvas:i}=t,d=(e=>T8||={eng:H(e,w8,[`u_source`,`u_res`,`u_lineSpacing`,`u_baseAngle`,`u_inkColor`,`u_paperColor`,`u_levels`])})(r),f=z(r);X(i,c,l);let p=L(r,`engraving:source`,c,l);P(r,p,e),K(r,null,c,l,d.eng,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,p.tex),r.uniform1i(d.eng.uniforms.u_source,0),r.uniform2f(d.eng.uniforms.u_res,c,l),r.uniform1f(d.eng.uniforms.u_lineSpacing,n),r.uniform1f(d.eng.uniforms.u_baseAngle,u),r.uniform3f(d.eng.uniforms.u_inkColor,a[0]/255,a[1]/255,a[2]/255),r.uniform3f(d.eng.uniforms.u_paperColor,o[0]/255,o[1]/255,o[2]/255);let e=Z(s),t=s.options;r.uniform1f(d.eng.uniforms.u_levels,e?t?.levels??256:256)},f);let m=B(i,c,l);if(m){let e=Z(s),t=e?m:v(m,c,l,s);if(t)return w(`Engraving`,`WebGL2`,`spacing=${n}${e?``:`+palettePass`}`),t}}}N(`Engraving`,!1,`fallback JS`);let d=f(e,!1),p=e.getContext(`2d`),m=d.getContext(`2d`);if(!p||!m)return e;let h=p.getImageData(0,0,c,l).data,g=new Uint8ClampedArray(h.length),_=Z(s),y=Math.cos(u),b=Math.sin(u),x=(e,t)=>{let n=Math.max(0,Math.min(c-1,e)),r=Math.max(0,Math.min(l-1,t)),i=W(n,r,c);return gs(h[i],h[i+1],h[i+2])},S=e=>(e%n+n)%n,C=(e,t)=>{let r=S(e),i=Math.min(r,n-r),a=.5*Math.max(0,Math.min(.95,t))*n;return ys(i,a,.75)};for(let e=0;e<l;e++)for(let t=0;t<c;t++){let r=W(t,e,c),s=1-gs(h[r],h[r+1],h[r+2]),{primaryFill:l,secondaryFill:u,lozengeFill:d}=Ss(s),f=xs(x,t,e,n)*n*2,p=e*y-t*b+f,m=t*y+e*b+f,_=C(p,.5*l),v=C(m,.5*u),w=S(p)-n/2,T=S(m)-n/2,E=d*n*.32,D=ys(Math.hypot(w,T),E,.75),O=1-(1-_)*(1-v)*(1-D),k=o[0]+(a[0]-o[0])*O,ee=o[1]+(a[1]-o[1])*O,A=o[2]+(a[2]-o[2])*O;i(g,r,k,ee,A,h[r+3])}return m.putImageData(new ImageData(g,c,l),0,0),_?d:v(d,c,l,s)??d},optionTypes:S8,options:C8,defaults:C8,description:`Copperplate line engraving — swelling burin lines with a crossing set and dot-and-lozenge shadow texture that follow the subject's form`});const ex=(e,t,n=0)=>{let r=e^Math.imul(t+1,0x9e3779b1)^Math.imul(n+1,0x85ebca6b)|0;return r^=r>>>16,r=Math.imul(r,0x7feb352d),r^=r>>>15,r=Math.imul(r,0x846ca68b),((r^=r>>>16)>>>0)/4294967296},tx=[8,6,4,4,4,4,4,4,5,5,5,5,6,6,6,6,6,6,7,7,7,7,7,7,7,7,7,7,7,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8],nx=[10,3,2,2,3,4,4,5,6,6,7,7,7,8,8,9,10,10,10,11,11,11,11,11,11,11,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12],rx=[5,5,6,7,8,8,8,8,8,8,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,6,9],ix=[10,12,12,12,12,12,12,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13],ax=[11,11,11,12,12,12,12,12,12,12,12,12,12],ox=(e,t)=>{let n=Math.max(0,Math.floor(e)),r=0;for(;n>=64;){let e=Math.min(40,Math.floor(n/64));r+=e>=28?ax[e-28]:(t?ix:rx)[e-1],n-=e*64}return r+(t?nx:tx)[n]},sx=e=>{if(e.length===0)return{runs:[],startsBlack:!1,estimatedBits:12};let t=[],n=!1,r=0;for(let i=0;i<e.length;i++){let a=e[i]!==0;a===n?r++:(t.push(r),n=a,r=1)}t.push(r);let i=!1,a=12;for(let e of t)a+=ox(e,i),i=!i;return{runs:t,startsBlack:!1,estimatedBits:a}},cx=(e,t)=>{let n=Number.isFinite(t)?Math.max(0,Math.floor(t)):0,r=new Uint8Array(n),i=0,a=e.startsBlack;for(let t of e.runs){let e=Math.min(n,i+(Number.isFinite(t)?Math.max(0,Math.floor(t)):0));if(a&&r.fill(1,i,e),i=e,a=!a,i>=n)break}return r},lx=(e,t,n,r,i,a=2)=>{if(e.length===0)return{rows:[],damagedRows:[]};let o=e[0].length,s=[],c=[],l=Number.isFinite(n)?Math.max(0,Math.min(1,n)):0,u=Number.isFinite(a)?Math.max(1,Math.floor(a)):2,d=!1;for(let n=0;n<e.length;n++){let a=sx(e[n]),f=t===`MH`||t===`MR`&&n%u===0||t===`MMR`&&n===0,p=f?a.estimatedBits:Math.max(12,Math.round(a.estimatedBits*.58)),m=l>=1?1:-Math.expm1(p*Math.log1p(-l));ex(r,n,p)<m||!f&&d?(c.push(n),d=!0,i===`PREVIOUS`&&s.length?s.push(s[s.length-1].slice()):i!==`DELETE`&&s.push(new Uint8Array(o))):(s.push(cx(a,o)),d=!1)}for(;s.length<e.length;)s.push(new Uint8Array(o));return{rows:s,damagedRows:c}},ux=e=>{let t=e&1,n=e>>>1&1,r=e>>>2&1,i=e>>>3&1,a=1^t^r^i,o=1^t^n^i,s=1^t^n^r,c=1^a^t^o^n^s^r^i;return a|t<<1|o<<2|n<<3|s<<4|r<<5|c<<6|i<<7};Array.from({length:16},(e,t)=>ux(t));const dx={scanMode:{type:R,options:[{name:`Standard — 1728 pels, 3.85 lines/mm`,value:`STANDARD`},{name:`Fine — 1728 pels, 7.7 lines/mm`,value:`FINE`},{name:`Superfine — 3456 pels, 15.4 lines/mm`,value:`SUPERFINE`}],default:`STANDARD`,desc:`T.4 A4 scan density and vertical line pitch`},threshold:{type:G,range:[0,255],step:1,default:128,desc:`Black/white document scanner threshold`},coding:{type:R,options:[{name:`MH — one dimensional`,value:`MH`},{name:`MR — mixed 1D/2D`,value:`MR`},{name:`MMR — two dimensional`,value:`MMR`}],default:`MR`,desc:`ITU-T T.4/T.6 coding dependency; MR/MMR errors can damage dependent rows`},bitErrorRate:{type:G,range:[0,.002],step:1e-5,default:8e-5,desc:`Raw channel bit error probability applied to encoded line payloads`},concealment:{type:R,options:[{name:`Repeat previous line`,value:`PREVIOUS`},{name:`Print white`,value:`WHITE`},{name:`Delete / pull next line`,value:`DELETE`}],default:`PREVIOUS`,desc:`Damaged scan-line concealment strategy from ITU-T E.453`},scanNoise:{type:G,range:[0,1],step:.01,default:.12,desc:`Scanner threshold noise and occasional mechanical row displacement`},yellowing:{type:G,range:[0,1],step:.05,default:.3,desc:`Aged thermal-paper yellowing intensity`},randomSeed:{type:G,range:[0,9999],step:1,default:42,desc:`Deterministic scanner and transmission fault seed`},palette:{type:J,default:{...d,options:{levels:256}},desc:`Optional output palette quantization`}},fx={scanMode:dx.scanMode.default,threshold:dx.threshold.default,coding:dx.coding.default,bitErrorRate:dx.bitErrorRate.default,concealment:dx.concealment.default,scanNoise:dx.scanNoise.default,yellowing:dx.yellowing.default,randomSeed:dx.randomSeed.default,palette:dx.palette.default},px=(e,t)=>{let n=Number(e);return Number.isFinite(n)?n:t},mx=e=>{let t=e.compression===void 0?px(e.bitErrorRate,fx.bitErrorRate):Math.max(0,Math.min(1,px(e.compression,.4)))*2e-4;return Math.max(0,Math.min(.002,t))},hx={STANDARD:{columns:1728,horizontalPelsPerMm:8,verticalLinesPerMm:3.85,mrK:2},FINE:{columns:1728,horizontalPelsPerMm:8,verticalLinesPerMm:7.7,mrK:4},SUPERFINE:{columns:3456,horizontalPelsPerMm:16,verticalLinesPerMm:15.4,mrK:4}},gx=(e,t)=>{let n=Number.isFinite(e)?Math.max(1,Math.floor(e)):1;if(t.resolution!==void 0){let e=Math.max(50,Math.min(300,px(t.resolution,100))),r=Math.max(1,Math.round(n/e));return{scaleX:r,scaleY:r,mrK:2,mode:`LEGACY`}}let r=String(t.scanMode),i=r===`FINE`?`FINE`:r===`SUPERFINE`?`SUPERFINE`:`STANDARD`,a=hx[i],o=Math.max(1,Math.round(n/a.columns));return{scaleX:o,scaleY:Math.max(1,Math.round(o*a.horizontalPelsPerMm/a.verticalLinesPerMm)),mrK:a.mrK,mode:i}};var _x=V({name:`Fax Machine`,func:(e,t=fx)=>{let n=e.width,r=e.height;if(n<1||r<1)return e;let a=f(e,!1),s=e.getContext(`2d`),c=a.getContext(`2d`);if(!s||!c)return e;let l=Math.max(0,Math.min(255,px(t.threshold,fx.threshold))),u=Math.max(0,Math.min(1,px(t.scanNoise,fx.scanNoise))),d=Math.max(0,Math.min(1,px(t.yellowing,fx.yellowing))),p=mx(t),m=[`MH`,`MR`,`MMR`].includes(String(t.coding))?t.coding:fx.coding,h=[`WHITE`,`PREVIOUS`,`DELETE`].includes(String(t.concealment))?t.concealment:fx.concealment,g=Math.trunc(px(t.randomSeed,fx.randomSeed))+Math.trunc(px(t._frameIndex,0))*7919,_=t.palette??fx.palette,v=gx(n,t),y=s.getImageData(0,0,n,r).data,x=[],S=Int32Array.from({length:n},(e,t)=>Math.floor(t/v.scaleX)*v.scaleX),C=new Float64Array(n),T=-1;for(let e=0;e<r;e++){let t=new Uint8Array(n),i=ex(g,e,1)<u*.08?Math.round((ex(g,e,2)-.5)*10):0,a=Math.min(r-1,Math.floor(e/v.scaleY)*v.scaleY);if(a!==T){T=a;for(let e=0;e<n;e++){let t=W(e,a,n);C[e]=y[t]*.2126+y[t+1]*.7152+y[t+2]*.0722}}for(let r=0;r<n;r++){let a=Math.max(0,Math.min(n-1,S[r]+i)),o=(ex(g,r,e+17)-.5)*u*48;t[r]=+(C[a]+o<l)}x.push(t)}let E=lx(x,m,p,g^0x54434f44,h,v.mrK),D=new Uint8ClampedArray(n*r*4),O=[Math.round(245-d*30),Math.round(240-d*40),Math.round(230-d*70)],k=new Uint32Array(D.buffer),ee=(e,t,n)=>{let r=o(_,b(e,t,n,255),_.options,!1),a=/* @__PURE__ */ new Uint8ClampedArray(4);return i(a,0,r[0],r[1],r[2],255),new Uint32Array(a.buffer)[0]},A=ee(O[0],O[1],O[2]),te=/* @__PURE__ */ new Uint32Array(1024);k.fill(A);for(let e=0;e<r;e++){let t=E.rows[e];for(let r=0;r<n;r++){if(t[r]!==1)continue;let i=.86+ex(g,r+101,e+211)*.14,a=Math.round(20*i),o=Math.round(25*i),s=a*32+o;te[s]===0&&(te[s]=ee(a,a,o)),k[e*n+r]=te[s]}}return c.putImageData(new ImageData(D,n,r),0,0),w(`Fax Machine`,`JavaScript`,`${v.mode}/${m} ber=${p} damaged=${E.damagedRows.length}`),a},optionTypes:dx,options:fx,defaults:fx,description:`ITU-T T.4 Group 3 and T.6 Group 4 scan-line channel with dependent-row damage and E.453 concealment`,temporal:!0,noGL:`T.4 variable-length line decoding and dependent-row concealment are sequential`});let vx=null;const yx=(e,t,n,r,i,a,o,s,c,l)=>{let u=Y();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>vx||={blurH:H(e,`#version 300 es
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
`,[`u_input`,`u_res`,`u_radius`]),final:H(e,`#version 300 es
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
`,[`u_blurH`,`u_res`,`u_radius`,`u_silverTone`,`u_vignette`,`u_metallic`,`u_gilding`,`u_viewAngle`,`u_plateAge`])})(d),m=z(d),h=Math.max(0,Math.min(4,Math.round(i)));X(f,t,n);let g=L(d,`daguerreotype:source`,t,n);P(d,g,e);let _=L(d,`daguerreotype:blurH`,t,n);return K(d,_,t,n,p.blurH,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,g.tex),d.uniform1i(p.blurH.uniforms.u_input,0),d.uniform2f(p.blurH.uniforms.u_res,t,n),d.uniform1i(p.blurH.uniforms.u_radius,h)},m),K(d,null,t,n,p.final,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,_.tex),d.uniform1i(p.final.uniforms.u_blurH,0),d.uniform2f(p.final.uniforms.u_res,t,n),d.uniform1i(p.final.uniforms.u_radius,h),d.uniform1f(p.final.uniforms.u_silverTone,r),d.uniform1f(p.final.uniforms.u_vignette,a),d.uniform1f(p.final.uniforms.u_metallic,o),d.uniform1f(p.final.uniforms.u_gilding,s),d.uniform1f(p.final.uniforms.u_viewAngle,c),d.uniform1f(p.final.uniforms.u_plateAge,l)},m),B(f,t,n)},bx={silverTone:{type:G,range:[0,1],step:.05,default:.35,desc:`Warm the neutral silver image particles toward a subtly gilded plate tone`},softFocus:{type:G,range:[0,4],step:1,default:0,desc:`Optional lens diffusion; zero preserves the medium's characteristic fine detail`},vignette:{type:G,range:[0,1],step:.05,default:.18,desc:`Restrained edge falloff from lens coverage and plate presentation`},metallic:{type:G,range:[0,1],step:.05,default:.7,desc:`Strength of the polished silver plate's directional mirror reflection`},gilding:{type:G,range:[0,1],step:.05,default:.65,desc:`Gold-chloride toning that strengthens image contrast and warms highlights`},viewAngle:{type:G,range:[0,360],step:5,default:25,desc:`Direction of the reflected viewing field across the mirror-polished plate`},plateAge:{type:G,range:[0,1],step:.02,default:.08,desc:`Subtle edge tarnish, plate speckling, and handling scratches`},palette:{type:J,default:d,desc:`Optional output palette quantization`}},xx={silverTone:bx.silverTone.default,softFocus:bx.softFocus.default,vignette:bx.vignette.default,metallic:bx.metallic.default,gilding:bx.gilding.default,viewAngle:bx.viewAngle.default,plateAge:bx.plateAge.default,palette:{...bx.palette.default,options:{levels:256}}};var Sx=V({name:`Daguerreotype`,func:(e,t=xx)=>{let{silverTone:n,softFocus:r,vignette:i,metallic:a,gilding:o,viewAngle:s,plateAge:c,palette:l}={...xx,...t},u=e.width,d=e.height,f=yx(e,u,d,n,r,i,a,o,s,c);if(!f)return e;let p=Z(l),m=p?f:v(f,u,d,l);return w(`Daguerreotype`,`WebGL2`,`gilding=${o} reflection=${a}${p?``:`+palettePass`}`),m??e},optionTypes:bx,options:xx,defaults:xx,description:`Highly detailed direct-positive image particles over a mirror-polished, subtly aged silver plate`,requiresGL:!0});const Cx={flashPower:{type:G,range:[0,2],step:.05,default:.85,desc:`Additional on-axis flash exposure in stops; zero disables the flash contribution`},falloff:{type:G,range:[.5,6],step:.05,default:2.2,desc:`Off-axis softness of the flash beam across the flat-scene proxy`},centerX:{type:G,range:[0,1],step:.01,default:.5,desc:`Horizontal center of the projected flash beam`},centerY:{type:G,range:[0,1],step:.01,default:.44,desc:`Vertical center of the projected flash beam`},ambient:{type:G,range:[0,1],step:.01,default:.78,desc:`Ambient exposure retained before the flash contribution is added`},edgeBurn:{type:G,range:[0,1],step:.01,default:.18,desc:`Lens-edge vignetting applied to ambient and flash exposure`},whiteClip:{type:G,range:[200,255],step:1,default:245,desc:`Sensor saturation capacity expressed as an sRGB code value`},warmth:{type:G,range:[-.3,.3],step:.01,default:.02,desc:`Flash-only white-balance tint: warm (+) to cool (−)`},palette:{type:J,default:d,desc:`Optional output palette applied after flash exposure and sensor clipping`}},wx={flashPower:Cx.flashPower.default,falloff:Cx.falloff.default,centerX:Cx.centerX.default,centerY:Cx.centerY.default,ambient:Cx.ambient.default,edgeBurn:Cx.edgeBurn.default,whiteClip:Cx.whiteClip.default,warmth:Cx.warmth.default,palette:{...Cx.palette.default,options:{levels:256}}};let Tx=null;const Ex=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},e5=e=>{let t=Math.max(0,Math.min(1,e/255));return t<=.04045?t/12.92:((t+.055)/1.055)**2.4},t5=e=>{let t=Math.max(0,e);return 255*(t<=.0031308?t*12.92:1.055*t**(1/2.4)-.055)};var n5=V({name:`Digicam Flash`,func:(e,t=wx)=>{let n=e.width,r=e.height,i=Ex(t.flashPower,wx.flashPower,0,2),a=2**i-1,o=Ex(t.falloff,wx.falloff,.5,6),s=Ex(t.centerX,wx.centerX,0,1)*n,c=Ex(t.centerY,wx.centerY,0,1)*r,l=Ex(t.ambient,wx.ambient,0,1),u=Ex(t.edgeBurn,wx.edgeBurn,0,1),d=Ex(t.whiteClip,wx.whiteClip,200,255),p=e5(d),m=Ex(t.warmth,wx.warmth,-.3,.3),h=t.palette??wx.palette;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:d,canvas:f}=t,g=(e=>Tx||=H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_center`,`u_flashGain`,`u_falloff`,`u_ambient`,`u_edgeBurn`,`u_saturation`,`u_warmth`]))(d),_=z(d);X(f,n,r);let y=L(d,`digicamFlash:source`,n,r);P(d,y,e),K(d,null,n,r,g,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,y.tex),d.uniform1i(g.uniforms.u_source,0),d.uniform2f(g.uniforms.u_res,n,r),d.uniform2f(g.uniforms.u_center,s,c),d.uniform1f(g.uniforms.u_flashGain,a),d.uniform1f(g.uniforms.u_falloff,o),d.uniform1f(g.uniforms.u_ambient,l),d.uniform1f(g.uniforms.u_edgeBurn,u),d.uniform1f(g.uniforms.u_saturation,p),d.uniform1f(g.uniforms.u_warmth,m)},_);let b=B(f,n,r);if(b){let e=Z(h),t=e?b:v(b,n,r,h);if(t)return w(`Digicam Flash`,`WebGL2`,`flash=${i.toFixed(2)}EV${e?``:`+palettePass`}`),t}}}N(`Digicam Flash`,!1,`fallback JS`);let g=f(e,!1),_=e.getContext(`2d`),y=g.getContext(`2d`);if(!_||!y)return e;let b=_.getImageData(0,0,n,r).data,x=new Uint8ClampedArray(b.length),S=Math.max(n,r),C=[1+m*.36,1,1-m*.46],T=C[0]*.2126+C[1]*.7152+C[2]*.0722,E=C.map(e=>e/T);for(let e=0;e<r;e+=1)for(let t=0;t<n;t+=1){let r=(e*n+t)*4,i=(t+.5-s)/S,d=(e+.5-c)/S,f=i*i+d*d,m=Math.exp(-o*f*4),h=Math.max(0,Math.min(1,Math.sqrt(f)/.72)),g=1-u*h*h;for(let e=0;e<3;e+=1){let t=e5(b[r+e]),n=T1(t,l*g,a*m*g,E[e],p)/Math.max(.001,p);x[r+e]=t5(Math.min(1,n))}x[r+3]=b[r+3]}return y.putImageData(new ImageData(x,n,r),0,0),Z(h)?g:v(g,n,r,h)??g},optionTypes:Cx,options:wx,defaults:wx,description:`Flat-depth visible-image proxy for on-camera flash: linear ambient-plus-flash exposure, beam falloff, vignetting, white balance, and sensor saturation`});const r5={ECHO:`ECHO`,REVERB:`REVERB`,BITCRUSH:`BITCRUSH`,REVERSE:`REVERSE`},i5=[r5.ECHO,r5.REVERB,r5.BITCRUSH,r5.REVERSE],a5={effect:{type:R,options:[{name:`Echo`,value:r5.ECHO},{name:`Reverb`,value:r5.REVERB},{name:`Bitcrush`,value:r5.BITCRUSH},{name:`Reverse`,value:r5.REVERSE}],default:r5.ECHO,desc:`Audio-style corruption applied to the raw pixel byte stream`},intensity:{type:G,range:[0,1],step:.05,default:.5,desc:`Effect strength`},offset:{type:G,range:[1,500],step:1,default:100,desc:`Byte offset for echo/reverb/reverse — unaligned to the 4-byte pixel stride, so channels bleed`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},o5={effect:a5.effect.default,intensity:a5.intensity.default,offset:a5.offset.default,palette:{...a5.palette.default,options:{levels:256}}},s5=e=>e<0?0:e>255?255:Math.round(e),c5=e=>2**(8-Math.max(1,Math.round(8-e*6))),l5=e=>Math.max(1,Math.round(e/10)),u5=e=>Math.max(2,e);var d5=V({name:`Data Bend`,func:(e,t=o5)=>{let n=pt(t.effect,i5,o5.effect),r=U(t.intensity,o5.intensity,0,1),i=U(t.offset,o5.offset,1,500,!0),a=mt(t.palette,o5.palette),{_webglAcceleration:o,_wasmAcceleration:s}=t;if(o!==!1){let t=x({source:e,width:e.width,height:e.height,key:`dataBend`,fragmentShader:`#version 300 es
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
}`,uniformNames:[`u_effect`,`u_offset`,`u_intensity`,`u_step`],setUniforms:(e,t)=>{let a=n===r5.BITCRUSH?l5(i):n===r5.REVERSE?u5(i):i;e.uniform1i(t.u_effect,i5.indexOf(n)),e.uniform1i(t.u_offset,a),e.uniform1f(t.u_intensity,r),e.uniform1f(t.u_step,c5(r))}});if(t){w(`Data Bend`,`WebGL2`,n);let{width:r,height:i}=e;return v(t,r,i,a,s!==!1)??t}}let c=f(e,!1),l=e.getContext(`2d`),u=c.getContext(`2d`);if(!l||!u)return e;let d=e.width,p=e.height,m=l.getImageData(0,0,d,p).data,h=new Uint8ClampedArray(m.length);h.set(m);let g=h.length;switch(n){case r5.ECHO:for(let e=i;e<g;e++)h[e]=s5(m[e]+(m[e-i]-128)*r);break;case r5.REVERB:{let e=new Float32Array(g);for(let t=0;t<g;t++)e[t]=m[t];for(let t=1;t<=5;t++){let n=i*t,a=r*.6**t;if(n>=g)break;for(let t=n;t<g;t++)e[t]+=(m[t-n]-128)*a}for(let t=0;t<g;t++)h[t]=s5(e[t]);break}case r5.BITCRUSH:{let e=c5(r);for(let t=0;t<g;t++)h[t]=Math.min(255,Math.round(m[t]/e)*e);let t=l5(i);for(let e=0;e<g;e++){let n=Math.floor(e/t)*t;n!==e&&(h[e]=h[n])}break}case r5.REVERSE:{let e=u5(i);for(let t=0;t<g;t+=e*2){let n=Math.min(t+e,g);for(let e=t,r=n-1;e<r;e++,r--){let t=h[e];h[e]=h[r],h[r]=t}}}}for(let e=3;e<g;e+=4)h[e]=m[e];return T(h,h,d,p,a,s!==!1),u.putImageData(new ImageData(h,d,p),0,0),c},optionTypes:a5,options:o5,defaults:o5});let f5=null;const p5=(e,t,n,r)=>{if(t.byteLength!==n*r*4)return null;let{tex:i}=L(e,`crcStripeReject:prev`,n,r);return e.bindTexture(e.TEXTURE_2D,i),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texSubImage2D(e.TEXTURE_2D,0,0,0,n,r,e.RGBA,e.UNSIGNED_BYTE,t),i},m5={STRIPE:0,TILE:1},h5={BLACK:0,HOLD:1,PREV_ROW:2,NEAREST_VALID:3},g5=(e,t,n,r,i,a,o,s,c,l,u,d)=>{let f=m5[r],p=h5[s];if(f===void 0||p===void 0)return null;let m=Y();if(!m)return null;let{gl:h,canvas:g}=m,_=(e=>f5||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_prevOutput`,`u_hasPrev`,`u_res`,`u_pattern`,`u_stripeHeight`,`u_tileSize`,`u_rejectChance`,`u_jitter`,`u_conceal`,`u_frameSeed`,`u_levels`])})(h),v=z(h);X(g,t,n);let y=L(h,`crcStripeReject:source`,t,n);P(h,y,e);let b=s===`HOLD`&&u?p5(h,u,t,n):null;return K(h,null,t,n,_.prog,()=>{h.activeTexture(h.TEXTURE0),h.bindTexture(h.TEXTURE_2D,y.tex),h.uniform1i(_.prog.uniforms.u_source,0),b?(h.activeTexture(h.TEXTURE1),h.bindTexture(h.TEXTURE_2D,b),h.uniform1i(_.prog.uniforms.u_prevOutput,1),h.uniform1i(_.prog.uniforms.u_hasPrev,1)):h.uniform1i(_.prog.uniforms.u_hasPrev,0),h.uniform2f(_.prog.uniforms.u_res,t,n),h.uniform1i(_.prog.uniforms.u_pattern,f),h.uniform1i(_.prog.uniforms.u_stripeHeight,Math.max(1,Math.round(a))),h.uniform1i(_.prog.uniforms.u_tileSize,Math.max(2,Math.round(o))),h.uniform1f(_.prog.uniforms.u_rejectChance,i),h.uniform1i(_.prog.uniforms.u_jitter,Math.max(0,Math.round(c))),h.uniform1i(_.prog.uniforms.u_conceal,p),h.uniform1f(_.prog.uniforms.u_frameSeed,(l+1)*.618034%1),h.uniform1f(_.prog.uniforms.u_levels,d)},v),B(g,t,n)},_5={STRIPE:`STRIPE`,TILE:`TILE`},v5={BLACK:`BLACK`,HOLD:`HOLD`,PREV_ROW:`PREV_ROW`,NEAREST_VALID:`NEAREST_VALID`},y5=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},b5={pattern:{type:R,default:_5.STRIPE,options:[{name:`Horizontal stripes`,value:_5.STRIPE},{name:`Tiles`,value:_5.TILE}],desc:`Corruption region geometry`},rejectChance:{type:G,range:[0,1],step:.01,default:.16,desc:`Chance each stripe/tile fails CRC and gets rejected`},stripeHeight:{type:G,range:[1,96],step:1,default:8,desc:`Stripe height in pixels when pattern is stripes`},tileSize:{type:G,range:[4,160],step:2,default:24,desc:`Tile width/height in pixels when pattern is tiles`},conceal:{type:R,default:v5.HOLD,options:[{name:`Black fill`,value:v5.BLACK},{name:`Hold previous frame`,value:v5.HOLD},{name:`Copy previous row`,value:v5.PREV_ROW},{name:`Nearest valid`,value:v5.NEAREST_VALID,desc:`Stretches in the closest good pixels.`}],desc:`Error concealment used for rejected regions`},jitter:{type:G,range:[0,32],step:1,default:3,desc:`Random region offset to mimic unstable packet boundaries`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:12,desc:`How often to redraw an animated still`},animate:{type:F,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},x5={pattern:b5.pattern.default,rejectChance:b5.rejectChance.default,stripeHeight:b5.stripeHeight.default,tileSize:b5.tileSize.default,conceal:b5.conceal.default,jitter:b5.jitter.default,animSpeed:b5.animSpeed.default,palette:{...b5.palette.default,options:{levels:256}}};var S5=V({history:{prevOutput:!0},name:`CRC Stripe Reject`,func:(e,t=x5)=>{let{pattern:n=x5.pattern,rejectChance:r=x5.rejectChance,stripeHeight:a=x5.stripeHeight,tileSize:s=x5.tileSize,conceal:c=x5.conceal,jitter:l=x5.jitter,palette:u=x5.palette}=t,d=Number(t._frameIndex??0),p=t._prevOutput??null,m=e.width,h=e.height;if(q()&&t._webglAcceleration!==!1){let t=u.name===`nearest`,i=t?u.options?.levels??256:256,o=g5(e,m,h,n,r,a,s,c,l,d,p,i);if(o){let e=t?o:v(o,m,h,u);if(e)return w(`CRC Stripe Reject`,`WebGL2`,`${n} reject=${r} conceal=${c}${t?``:`+palettePass`}`),e}}let g=f(e,!1),_=e.getContext(`2d`),y=g.getContext(`2d`);if(!_||!y)return e;let x=_.getImageData(0,0,m,h).data,S=new Uint8ClampedArray(x),C=y5(d*2851+17),T=(e,t,n,r,a)=>{let s=o(u,b(t,n,r,a),u.options,!1);i(S,e,s[0],s[1],s[2],a)},E=(e,t,n,r,i)=>{for(let a=t;a<r;a++)for(let o=e;o<n;o++){let s=W(o,a,m);if(c===v5.BLACK)T(s,0,0,0,255);else if(c===v5.HOLD&&p&&p.length===S.length)T(s,p[s],p[s+1],p[s+2],p[s+3]);else if(c===v5.PREV_ROW){let e=Math.max(0,a-1),t=W(o,e,m);T(s,x[t],x[t+1],x[t+2],x[t+3])}else if(c===v5.NEAREST_VALID){if(i){let e=t>0?t-1:Math.min(h-1,r),n=W(o,e,m);T(s,x[n],x[n+1],x[n+2],x[n+3])}else{let t=e>0?e-1:n<m?n:o,r=n<m?n:e>0?e-1:o,i=Math.abs(o-t)<=Math.abs(r-o)?t:r,c=W(i,a,m);T(s,x[c],x[c+1],x[c+2],x[c+3])}}else T(s,0,0,0,255)}};if(n===_5.STRIPE){let e=Math.max(1,Math.round(a));for(let t=0;t<h;t+=e){if(C()>=r)continue;let n=l>0?Math.round((C()*2-1)*l):0,i=Math.max(0,Math.min(h-1,t+n));E(0,i,m,Math.min(h,i+e),!0)}}else{let e=Math.max(2,Math.round(s));for(let t=0;t<h;t+=e)for(let n=0;n<m;n+=e){if(C()>=r)continue;let i=l>0?Math.round((C()*2-1)*l):0,a=l>0?Math.round((C()*2-1)*l):0,o=Math.max(0,Math.min(m-1,n+i)),s=Math.max(0,Math.min(h-1,t+a));E(o,s,Math.min(m,o+e),Math.min(h,s+e),!1)}}return y.putImageData(new ImageData(S,m,h),0,0),g},optionTypes:b5,options:x5,defaults:x5,description:`Reject stripes or tiles like failed CRC packets, then conceal with hold, row-copy, or nearest-valid fill`,temporal:!0});const C5={rr:{type:G,range:[-1,2],step:.05,default:1,desc:`Red contribution to output red`},rg:{type:G,range:[-1,2],step:.05,default:0,desc:`Green contribution to output red`},rb:{type:G,range:[-1,2],step:.05,default:0,desc:`Blue contribution to output red`},gr:{type:G,range:[-1,2],step:.05,default:0,desc:`Red contribution to output green`},gg:{type:G,range:[-1,2],step:.05,default:1,desc:`Green contribution to output green`},gb:{type:G,range:[-1,2],step:.05,default:0,desc:`Blue contribution to output green`},br:{type:G,range:[-1,2],step:.05,default:0,desc:`Red contribution to output blue`},bg:{type:G,range:[-1,2],step:.05,default:0,desc:`Green contribution to output blue`},bb:{type:G,range:[-1,2],step:.05,default:1,desc:`Blue contribution to output blue`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},w5={rr:1,rg:0,rb:0,gr:0,gg:1,gb:0,br:0,bg:0,bb:1,palette:{...C5.palette.default,options:{levels:256}}};let T5=null;var E5=V({name:`Channel Mixer`,func:(e,t=w5)=>{let{rr:n,rg:r,rb:a,gr:s,gg:c,gb:l,br:u,bg:d,bb:p,palette:m}=t,h=e.width,g=e.height;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:i,canvas:o}=t,f=(e=>T5||={cm:H(e,`#version 300 es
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
`,[`u_source`,`u_matrix`,`u_levels`])})(i),_=z(i);X(o,h,g);let y=L(i,`channelMixer:source`,h,g);P(i,y,e);let b=new Float32Array([n,s,u,r,c,d,a,l,p]);K(i,null,h,g,f.cm,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,y.tex),i.uniform1i(f.cm.uniforms.u_source,0),i.uniformMatrix3fv(f.cm.uniforms.u_matrix,!1,b);let e=Z(m),t=m.options;i.uniform1f(f.cm.uniforms.u_levels,e?t?.levels??256:256)},_);let x=B(o,h,g);if(x){let e=Z(m),t=e?x:v(x,h,g,m);if(t)return w(`Channel Mixer`,`WebGL2`,e?`mat3`:`mat3+palettePass`),t}}}N(`Channel Mixer`,!1,`fallback JS`);let _=f(e,!1),y=e.getContext(`2d`),x=_.getContext(`2d`);if(!y||!x)return e;let S=y.getImageData(0,0,h,g).data,C=new Uint8ClampedArray(S.length);for(let e=0;e<g;e++)for(let t=0;t<h;t++){let f=W(t,e,h),g=S[f],_=S[f+1],v=S[f+2],y=Math.max(0,Math.min(255,Math.round(g*n+_*r+v*a))),x=Math.max(0,Math.min(255,Math.round(g*s+_*c+v*l))),w=Math.max(0,Math.min(255,Math.round(g*u+_*d+v*p))),T=o(m,b(y,x,w,S[f+3]),m.options,!1);i(C,f,T[0],T[1],T[2],S[f+3])}return x.putImageData(new ImageData(C,h,g),0,0),_},optionTypes:C5,options:w5,defaults:w5});const e7={dotSize:{type:G,range:[2,12],step:1,default:4,desc:`Circular pin-strike diameter in pixels`},spacing:{type:G,range:[1,8],step:1,default:2,desc:`Edge-to-edge gap between pin positions`},inkDensity:{type:G,range:[0,1],step:.05,default:.8,desc:`Maximum fraction of pin positions that fire`},inkColor:{type:M,default:[10,10,40],desc:`Dot ink color`},paperColor:{type:M,default:[240,235,220],desc:`Background paper color`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},t7={dotSize:e7.dotSize.default,spacing:e7.spacing.default,inkDensity:e7.inkDensity.default,inkColor:e7.inkColor.default,paperColor:e7.paperColor.default,palette:{...e7.palette.default,options:{levels:256}}};let n7=null;const r7=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},i7=(e,t)=>Array.isArray(e)&&e.length>=3&&e.slice(0,3).every(e=>Number.isFinite(Number(e)))?e.slice(0,3).map(e=>Math.max(0,Math.min(255,Number(e)))):t;var a7=V({name:`Dot Matrix`,func:(e,t=t7)=>{let n=Math.round(r7(t.dotSize,t7.dotSize,2,12)),r=Math.round(r7(t.spacing,t7.spacing,1,8)),i=r7(t.inkDensity,t7.inkDensity,0,1),a=i7(t.inkColor,t7.inkColor),o=i7(t.paperColor,t7.paperColor),s=t.palette??t7.palette,c=e.width,l=e.height,u=n+r;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:r,canvas:d}=t,f=(e=>n7||={dm:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_cellSize`,`u_dotSize`,`u_inkDensity`,`u_inkColor`,`u_paperColor`])})(r),p=z(r);X(d,c,l);let m=L(r,`dotMatrix:source`,c,l);P(r,m,e),K(r,null,c,l,f.dm,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,m.tex),r.uniform1i(f.dm.uniforms.u_source,0),r.uniform2f(f.dm.uniforms.u_res,c,l),r.uniform1f(f.dm.uniforms.u_cellSize,u),r.uniform1f(f.dm.uniforms.u_dotSize,n),r.uniform1f(f.dm.uniforms.u_inkDensity,i),r.uniform3f(f.dm.uniforms.u_inkColor,a[0]/255,a[1]/255,a[2]/255),r.uniform3f(f.dm.uniforms.u_paperColor,o[0]/255,o[1]/255,o[2]/255)},p);let h=B(d,c,l);if(h){let e=Z(s),t=e?h:v(h,c,l,s);if(t)return w(`Dot Matrix`,`WebGL2`,`size=${n}${e?``:`+palettePass`}`),t}}}N(`Dot Matrix`,!1,`fallback JS`);let d=f(e,!1),p=e.getContext(`2d`),m=d.getContext(`2d`);if(!p||!m)return e;let h=p.getImageData(0,0,c,l).data,g=new Uint8ClampedArray(h.length);for(let e=0;e<l;e+=u)for(let t=0;t<c;t+=u){let r=0,s=0;for(let n=0;n<4;n++)for(let i=0;i<4;i++){let a=Math.max(0,Math.min(c-1,Math.floor(t+(i+.5)*u/4))),o=Math.max(0,Math.min(l-1,Math.floor(e+(n+.5)*u/4))),d=W(a,o,c),f=h[d+3]/255;r+=(.2126*h[d]+.7152*h[d+1]+.0722*h[d+2])/255*f,s+=f}let d=s>1e-5?r/s:1,f=Math.max(0,Math.min(1,(1-d)*i)),p=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],m=Math.floor(t/u)&3,_=f>=(p[(Math.floor(e/u)&3)*4+m]+.5)/16,v=t+u/2,y=e+u/2;for(let r=e;r<Math.min(l,e+u);r++)for(let e=t;e<Math.min(c,t+u);e++){let t=W(e,r,c),i=Math.hypot(e+.5-v,r+.5-y),s=n/2-.5,l=n/2+.5,u=Math.max(0,Math.min(1,(i-s)/Math.max(1e-5,l-s))),d=_?1-u*u*(3-2*u):0;g[t]=Math.round(o[0]+(a[0]-o[0])*d),g[t+1]=Math.round(o[1]+(a[1]-o[1])*d),g[t+2]=Math.round(o[2]+(a[2]-o[2])*d),g[t+3]=h[t+3]}}return m.putImageData(new ImageData(g,c,l),0,0),Z(s)?d:v(d,c,l,s)??d},optionTypes:e7,options:t7,defaults:t7});const o7=()=>({stateBits:null,flipFromBits:null,flipToBits:null,flipProgress:null,stuckMask:null,jitterMap:null,cachedCols:0,cachedRows:0,cachedW:0,cachedH:0,cachedCellSize:0,cachedStuckDotRate:-1,lastFrameIndex:-1}),s7=wt(o7);let $=o7();const c7=0x7f4a7c15,l7=[242,194,48],u7=[27,27,27],d7=[16,18,21],f7=e=>{let t=e+0x6d2b79f5|0;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/0xffffffff},p7=e=>Math.max(0,Math.min(1,e)),m7=e=>Math.max(0,Math.min(255,Math.round(e))),h7=(e,t)=>Array.isArray(e)&&e.length>=3?[m7(Number(e[0])),m7(Number(e[1])),m7(Number(e[2]))]:t,g7={cellSize:{type:G,range:[4,24],step:1,default:10,desc:`Size of each physical dot cell`},threshold:{type:G,range:[0,255],step:1,default:128,desc:`Luminance threshold for dot on/off`},hysteresis:{type:G,range:[0,64],step:1,default:12,desc:`Deadband to avoid rapid state chatter near threshold`},maxFlipRate:{type:G,range:[.01,1],step:.01,default:.2,desc:`Max fraction of dots allowed to flip this frame`},responseFrames:{type:G,range:[1,12],step:1,default:3,desc:`Frames a dot takes to mechanically settle after a flip command`},flipPriority:{type:R,options:[{name:`Largest error first`,value:`errorFirst`},{name:`Random`,value:`random`},{name:`Scanline`,value:`scanline`}],default:`errorFirst`,desc:`How the flip budget is allocated when many dots need updates`},dotRoundness:{type:G,range:[0,1],step:.05,default:1,desc:`Circle (1) to rounded-square (0) dot face shape`},gap:{type:G,range:[0,4],step:.5,default:1,desc:`Visible board gap between neighboring dot faces`},onColor:{type:M,default:l7,desc:`Lit/front-face color of active dots`},offColor:{type:M,default:u7,desc:`Unlit/back-face color of inactive dots`},boardColor:{type:M,default:d7,desc:`Panel color visible between dots`},specular:{type:G,range:[0,1],step:.05,default:.2,desc:`Subtle highlight amount on each dot face`},stuckDotRate:{type:G,range:[0,.2],step:.005,default:0,desc:`Fraction of dots that stay stuck and ignore flips`},invert:{type:I,default:!1,desc:`Turn the dots to their lit side where the picture is dark`},jitter:{type:G,range:[0,1],step:.05,default:.1,desc:`Per-dot brightness variation for mechanical realism`}},_7={cellSize:g7.cellSize.default,threshold:g7.threshold.default,hysteresis:g7.hysteresis.default,maxFlipRate:g7.maxFlipRate.default,responseFrames:g7.responseFrames.default,flipPriority:g7.flipPriority.default,dotRoundness:g7.dotRoundness.default,gap:g7.gap.default,onColor:l7,offColor:u7,boardColor:d7,specular:g7.specular.default,stuckDotRate:g7.stuckDotRate.default,invert:g7.invert.default,jitter:g7.jitter.default},v7=(e,t,n)=>{let r=e*t;$.stateBits=new Uint8Array(r),$.flipFromBits=new Uint8Array(r),$.flipToBits=new Uint8Array(r),$.flipProgress=new Float32Array(r),$.stuckMask=new Uint8Array(r),$.jitterMap=new Float32Array(r);for(let e=0;e<r;e++){let t=f7(c7^e*0x9e3779b1),r=f7(c7^e*0x85ebca6b);$.stuckMask[e]=+(t<n),$.jitterMap[e]=r*2-1}$.cachedCols=e,$.cachedRows=t,$.cachedStuckDotRate=n};var y7=V({name:`Flip-Dot Display`,func:(e,t=_7)=>{$=s7(t);let n=Math.max(1,Math.round(t.cellSize??_7.cellSize)),r=Number(t.threshold??_7.threshold),i=t._isAnimating===!1,a=i?0:Math.max(0,Number(t.hysteresis??_7.hysteresis)),o=i?1:p7(Number(t.maxFlipRate??_7.maxFlipRate)),s=!!(t.invert??_7.invert),c=i?1:Math.max(1,Math.round(t.responseFrames??_7.responseFrames)),l=t.flipPriority??_7.flipPriority,u=p7(Number(t.dotRoundness??_7.dotRoundness)),d=Math.max(0,Number(t.gap??_7.gap)),p=p7(Number(t.specular??_7.specular)),m=p7(Number(t.stuckDotRate??_7.stuckDotRate)),h=p7(Number(t.jitter??_7.jitter)),g=Number(t._frameIndex??0),_=h7(t.onColor,_7.onColor),v=h7(t.offColor,_7.offColor),y=h7(t.boardColor,_7.boardColor),b=f(e,!1),x=e.getContext(`2d`),S=b.getContext(`2d`);if(!x||!S)return e;let C=e.width,w=e.height,T=x.getImageData(0,0,C,w).data,E=new Uint8ClampedArray(T.length),D=Math.ceil(C/n),O=Math.ceil(w/n),k=D*O,ee=i||g===0&&$.lastFrameIndex>0;$.stateBits&&$.stuckMask&&$.jitterMap&&$.cachedW===C&&$.cachedH===w&&$.cachedCellSize===n&&$.cachedCols===D&&$.cachedRows===O&&$.cachedStuckDotRate===m&&!ee||(v7(D,O,m),$.cachedW=C,$.cachedH=w,$.cachedCellSize=n),$.lastFrameIndex=g;let A=[],te=1/c;for(let e=0;e<k;e++){let t=$.flipProgress[e];if(t<=0)continue;let n=t+te;n>=1?($.stateBits[e]=$.flipToBits[e],$.flipProgress[e]=0):$.flipProgress[e]=n}for(let e=0;e<O;e++){let t=e*n,i=Math.min(w,t+n);for(let o=0;o<D;o++){let c=o*n,u=Math.min(C,c+n),d=o+e*D,f=0,p=0;for(let e=t;e<i;e++)for(let t=c;t<u;t++){let n=W(t,e,C);f+=.2126*T[n]+.7152*T[n+1]+.0722*T[n+2],p++}let m=p>0?f/p:0,h=s?255-m:m,_=$.flipProgress[d]>0?$.flipToBits[d]===1:$.stateBits[d]===1,v=_;if(_?h<r-a&&(v=!1):h>r+a&&(v=!0),!($.flipProgress[d]>0)&&v!==_){let e=l===`random`?f7(c7^g^d*668265261):l===`scanline`?-d:Math.abs(r-h);A.push({idx:d,score:e})}}}if(A.length>0&&o>0){let e=Math.min(A.length,Math.max(1,Math.floor(k*o)));A.sort((e,t)=>t.score-e.score);for(let t=0;t<e;t++){let e=A[t].idx;$.stuckMask[e]!==1&&($.flipFromBits[e]=$.stateBits[e],$.flipToBits[e]=$.stateBits[e]===1?0:1,$.flipProgress[e]=Math.min(.999,te))}}for(let e=0;e<E.length;e+=4)E[e]=y[0],E[e+1]=y[1],E[e+2]=y[2],E[e+3]=T[e+3];let ne=Math.max(1,n-d),j=Math.max(.5,ne*.5),M=Math.max(1,Math.ceil(j));for(let e=0;e<O;e++)for(let t=0;t<D;t++){let r=t+e*D,i=t*n+n*.5,a=e*n+n*.5,o=$.flipProgress[r],s=$.stateBits[r],c=1;if(o>0){let e=o*o*(3-2*o);s=$.flipFromBits[r]+($.flipToBits[r]-$.flipFromBits[r])*e,c=1-.35*(1-Math.abs(2*o-1))}let l=v[0]+(_[0]-v[0])*s,d=v[1]+(_[1]-v[1])*s,f=v[2]+(_[2]-v[2])*s,m=1+$.jitterMap[r]*h*.25;for(let e=-M;e<=M;e++){let t=Math.round(a+e);if(!(t<0||t>=w))for(let n=-M;n<=M;n++){let r=Math.round(i+n);if(r<0||r>=C)continue;let a=n/j,o=e/j,s=a*a+o*o,h=Math.max(Math.abs(a),Math.abs(o));if(s*u+h*(1-u)>1)continue;let g=W(r,t,C),_=1-p7(Math.sqrt(s))*.3,v=p*Math.max(0,1-((a+.35)*(a+.35)+(o+.35)*(o+.35))/.2),y=Math.max(0,_+v)*m*c;E[g]=m7(l*y),E[g+1]=m7(d*y),E[g+2]=m7(f*y),E[g+3]=T[g+3]}}}return S.putImageData(new ImageData(E,C,w),0,0),b},optionTypes:g7,options:_7,defaults:_7,description:`Electromechanical split-flap style dot board with hysteresis, flip-rate limits, and subtle mechanical imperfections`,temporal:!0});let b7=null;const x7=(e,t,n,r,i,a,o,s,c)=>{let l=Y();if(!l)return null;let{gl:u,canvas:d}=l,f=(e=>b7||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_dotSize`,`u_angleC`,`u_angleM`,`u_angleY`,`u_angleK`,`u_paperColor`])})(u),p=z(u);X(d,t,n);let m=L(u,`cmykHalftone:source`,t,n);return P(u,m,e),K(u,null,t,n,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.prog.uniforms.u_source,0),u.uniform2f(f.prog.uniforms.u_res,t,n),u.uniform1f(f.prog.uniforms.u_dotSize,r),u.uniform1f(f.prog.uniforms.u_angleC,i*Math.PI/180),u.uniform1f(f.prog.uniforms.u_angleM,a*Math.PI/180),u.uniform1f(f.prog.uniforms.u_angleY,o*Math.PI/180),u.uniform1f(f.prog.uniforms.u_angleK,s*Math.PI/180),u.uniform3f(f.prog.uniforms.u_paperColor,c[0],c[1],c[2])},p),B(d,t,n)},S7={dotSize:{type:G,range:[2,20],step:1,default:6,label:`Screen pitch`,desc:`Screen spacing (cell pitch) in pixels`},angleC:{type:G,range:[0,180],step:5,default:15,desc:`Cyan screen angle in degrees`},angleM:{type:G,range:[0,180],step:5,default:75,desc:`Magenta screen angle in degrees`},angleY:{type:G,range:[0,180],step:5,default:0,desc:`Yellow screen angle in degrees`},angleK:{type:G,range:[0,180],step:5,default:45,desc:`Black (key) screen angle in degrees`},paperColor:{type:M,default:[255,250,245],desc:`Background paper color`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},C7={dotSize:S7.dotSize.default,angleC:S7.angleC.default,angleM:S7.angleM.default,angleY:S7.angleY.default,angleK:S7.angleK.default,paperColor:S7.paperColor.default,palette:{...S7.palette.default,options:{levels:256}}},w7=(e,t,n,r)=>{let i=typeof e==`number`?e:NaN;return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))};var T7=V({name:`CMYK Halftone`,func:(e,t=C7)=>{let n=Math.round(w7(t.dotSize,C7.dotSize,2,20)),r=w7(t.angleC,C7.angleC,0,180),i=w7(t.angleM,C7.angleM,0,180),a=w7(t.angleY,C7.angleY,0,180),o=w7(t.angleK,C7.angleK,0,180),s=((e,t)=>Array.isArray(e)&&e.length>=3&&e.slice(0,3).every(e=>typeof e==`number`&&Number.isFinite(e))?e.slice(0,3).map(e=>Math.max(0,Math.min(255,e))):t)(t.paperColor,C7.paperColor),c=t.palette??C7.palette,l=e.width,u=e.height,d=x7(e,l,u,n,r,i,a,o,[s[0],s[1],s[2]]);if(!d)return e;let f=Z(c),p=f?d:v(d,l,u,c);return w(`CMYK Halftone`,`WebGL2`,`dotSize=${n}${f?``:`+palettePass`}`),p??e},optionTypes:S7,options:C7,defaults:C7,requiresGL:!0});const E7={noiseAmount:{type:G,range:[0,1],step:.01,default:.5,desc:`Intensity of per-pixel random static noise`},barHeight:{type:G,range:[1,100],step:1,default:20,desc:`Height of horizontal noise bars in pixels`},barIntensity:{type:G,range:[0,1],step:.05,default:.6,desc:`Extra snow energy inside horizontal noise bands`},verticalHold:{type:G,range:[0,50],step:1,default:0,desc:`Vertical rolling/shifting of the image per frame`},ghosting:{type:G,range:[0,1],step:.05,default:.3,desc:`Strength of delayed multipath ghost echoes`},ghostDelay:{type:G,range:[1,60],step:1,default:10,desc:`Horizontal delay (px) of the first ghost echo`},color:{type:I,default:!1,desc:`Use color noise instead of monochrome`},persistence:{type:G,range:[0,.5],step:.05,default:0,desc:`Blend previous frame's noise — bright dots linger like real CRT static`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:15,desc:`How often to redraw an animated still`},animate:{type:F,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},e9={noiseAmount:E7.noiseAmount.default,barHeight:E7.barHeight.default,barIntensity:E7.barIntensity.default,verticalHold:E7.verticalHold.default,ghosting:E7.ghosting.default,ghostDelay:E7.ghostDelay.default,color:E7.color.default,persistence:E7.persistence.default,animSpeed:E7.animSpeed.default,palette:{...E7.palette.default,options:{levels:256}}},t9=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}};let n9=null;const r9=(e,t,n,r)=>{if(t.prevTex&&t.w===n&&t.h===r)return t.prevTex;t.prevTex&&e.deleteTexture(t.prevTex);let i=e.createTexture();return i?(e.bindTexture(e.TEXTURE_2D,i),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,n,r,0,e.RGBA,e.UNSIGNED_BYTE,null),t.prevTex=i,t.prevBuf=null,t.w=n,t.h=r,i):null};var i9=V({history:{prevOutput:!0},name:`Analog Static`,func:(e,t=e9)=>{let n=U(t.noiseAmount,e9.noiseAmount,0,1),r=U(t.barHeight,e9.barHeight,1,100,!0),a=U(t.barIntensity,e9.barIntensity,0,1),s=U(t.verticalHold,e9.verticalHold,0,50),c=U(t.ghosting,e9.ghosting,0,1),l=U(t.ghostDelay,e9.ghostDelay,1,60,!0),u=dt(t.color,e9.color),d=U(t.persistence,e9.persistence,0,.5),p=mt(t.palette,e9.palette),m=U(t._frameIndex,0,0,2**53-1,!0),h=t._prevOutput??null,g=e.width,_=e.height,y=Math.round(s*Math.sin(m*.3));if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:i,canvas:o}=t,s=(e=>n9||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_prev`,`u_res`,`u_hasPrev`,`u_noiseAmount`,`u_barHeight`,`u_barIntensity`,`u_vShift`,`u_ghosting`,`u_ghostDelay`,`u_color`,`u_persistence`,`u_seed`,`u_frameIndex`,`u_levels`]),prevTex:null,prevBuf:null,w:0,h:0})(i),f=z(i);X(o,g,_);let b=L(i,`analogStatic:source`,g,_);P(i,b,e);let x=r9(i,s,g,_),S=!!(h&&x&&h.length===g*_*4);S&&x&&h&&(s.prevBuf&&s.prevBuf.length===h.length||(s.prevBuf=new Uint8ClampedArray(h.length)),s.prevBuf.set(h),i.bindTexture(i.TEXTURE_2D,x),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!0),i.texSubImage2D(i.TEXTURE_2D,0,0,0,g,_,i.RGBA,i.UNSIGNED_BYTE,s.prevBuf)),K(i,null,g,_,s.prog,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,b.tex),i.uniform1i(s.prog.uniforms.u_source,0),i.activeTexture(i.TEXTURE1),i.bindTexture(i.TEXTURE_2D,x),i.uniform1i(s.prog.uniforms.u_prev,1),i.uniform2f(s.prog.uniforms.u_res,g,_),i.uniform1i(s.prog.uniforms.u_hasPrev,+!!S),i.uniform1f(s.prog.uniforms.u_noiseAmount,n),i.uniform1f(s.prog.uniforms.u_barHeight,Math.max(1,r)),i.uniform1f(s.prog.uniforms.u_barIntensity,a),i.uniform1i(s.prog.uniforms.u_vShift,y),i.uniform1f(s.prog.uniforms.u_ghosting,c),i.uniform1f(s.prog.uniforms.u_ghostDelay,Math.max(1,l)),i.uniform1i(s.prog.uniforms.u_color,+!!u),i.uniform1f(s.prog.uniforms.u_persistence,d),i.uniform1f(s.prog.uniforms.u_seed,(m*7919+31337)%1e6*.001),i.uniform1f(s.prog.uniforms.u_frameIndex,m);let e=Z(p),t=p.options;i.uniform1f(s.prog.uniforms.u_levels,e?t?.levels??256:256)},f);let C=B(o,g,_);if(C){let e=Z(p),t=e?C:v(C,g,_,p);if(t)return w(`Analog Static`,`WebGL2`,`noise=${n}${e?``:`+palettePass`}`),t}}}N(`Analog Static`,!1,`fallback JS`);let x=f(e,!1),S=e.getContext(`2d`),C=x.getContext(`2d`);if(!S||!C)return e;let T=S.getImageData(0,0,g,_).data,E=new Uint8ClampedArray(T.length),D=t9(m*7919+31337),O=Math.max(1,r),k=m*1.5,ee=new Float32Array(_);for(let e=0;e<_;e++){let t=Math.floor((e+k)/O),n=t9(Math.imul(t,0x9e3779b1)),r=Math.max(0,Math.min(1,(n()-.6)/.4));ee[e]=a*r}let A=c*.5,te=c*.25,ne=c*.125,j=1-(A+te+ne),M=d>0&&!!h&&h.length===T.length,re=1-d;for(let e=0;e<_;e++){let t=((e-y)%_+_)%_,r=n+ee[e];for(let n=0;n<g;n++){let a=W(n,t,g),s=W(n,e,g),f=T[a],m=T[a+1],_=T[a+2];if(c>0){let e=W(Math.max(0,n-l),t,g),r=W(Math.max(0,n-l*2),t,g),i=W(Math.max(0,n-l*3),t,g);f=Math.round(f*j+T[e]*A+T[r]*te+T[i]*ne),m=Math.round(m*j+T[e+1]*A+T[r+1]*te+T[i+1]*ne),_=Math.round(_*j+T[e+2]*A+T[r+2]*te+T[i+2]*ne)}if(r>0){if(u)f=Math.max(0,Math.min(255,Math.round(f+(D()-.5)*r*510))),m=Math.max(0,Math.min(255,Math.round(m+(D()-.5)*r*510))),_=Math.max(0,Math.min(255,Math.round(_+(D()-.5)*r*510)));else{let e=(D()-.5)*r*510;f=Math.max(0,Math.min(255,Math.round(f+e))),m=Math.max(0,Math.min(255,Math.round(m+e))),_=Math.max(0,Math.min(255,Math.round(_+e)))}}M&&(f=Math.round(f*re+h[s]*d),m=Math.round(m*re+h[s+1]*d),_=Math.round(_*re+h[s+2]*d));let v=o(p,b(f,m,_,255),p.options,!1);i(E,s,v[0],v[1],v[2],T[a+3])}}return C.putImageData(new ImageData(E,g,_),0,0),x},optionTypes:E7,options:e9,defaults:e9,temporal:!0});u(()=>{n9=null});let a9=null;const o9=(e,t,n,r,i,a)=>{let o=Y();if(!o)return null;let{gl:s,canvas:c}=o,l=(e=>a9||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_levels`])})(s),u=z(s);X(c,t,n);let d=L(s,`chromaticPosterize:source`,t,n);return P(s,d,e),K(s,null,t,n,l.prog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,d.tex),s.uniform1i(l.prog.uniforms.u_source,0),s.uniform3f(l.prog.uniforms.u_levels,r,i,a)},u),B(c,t,n)},s9={levelsR:{type:G,range:[2,32],step:1,default:4,desc:`Quantization levels for red channel`},levelsG:{type:G,range:[2,32],step:1,default:8,desc:`Quantization levels for green channel`},levelsB:{type:G,range:[2,32],step:1,default:3,desc:`Quantization levels for blue channel`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},c9={levelsR:s9.levelsR.default,levelsG:s9.levelsG.default,levelsB:s9.levelsB.default,palette:{...s9.palette.default,options:{levels:256}}};var l9=V({name:`Chromatic Posterize`,func:(e,t=c9)=>{let{levelsR:n,levelsG:r,levelsB:i,palette:a}=t,o=e.width,s=e.height,c=o9(e,o,s,n,r,i);if(!c)return e;let l=Z(a),u=l?c:v(c,o,s,a);return w(`Chromatic Posterize`,`WebGL2`,`R=${n} G=${r} B=${i}${l?``:`+palettePass`}`),u??e},optionTypes:s9,options:c9,defaults:c9,requiresGL:!0});const u9={MULTIPLY:`MULTIPLY`,SCREEN:`SCREEN`,OVERLAY:`OVERLAY`,SOFT_LIGHT:`SOFT_LIGHT`,HARD_LIGHT:`HARD_LIGHT`,DIFFERENCE:`DIFFERENCE`,EXCLUSION:`EXCLUSION`},d9={MULTIPLY:0,SCREEN:1,OVERLAY:2,SOFT_LIGHT:3,HARD_LIGHT:4,DIFFERENCE:5,EXCLUSION:6},f9={mode:{type:R,options:[{name:`Multiply`,value:u9.MULTIPLY,desc:`Darkens. White has no effect.`},{name:`Screen`,value:u9.SCREEN,desc:`Lightens. Black has no effect.`},{name:`Overlay`,value:u9.OVERLAY,desc:`Darkens darks and lightens lights, for more contrast.`},{name:`Soft Light`,value:u9.SOFT_LIGHT,desc:`A gentler Overlay.`},{name:`Hard Light`,value:u9.HARD_LIGHT,desc:`Like Overlay, but led by the blend color.`},{name:`Difference`,value:u9.DIFFERENCE,desc:`Subtracts one from the other. White inverts.`},{name:`Exclusion`,value:u9.EXCLUSION,desc:`Like Difference, with less contrast.`}],default:u9.MULTIPLY,desc:`Blend mode used to combine the color with the image`},color:{type:M,default:[200,150,100],desc:`Solid color to blend with the image`},opacity:{type:G,range:[0,1],step:.05,default:.5,desc:`Mix amount between original (0) and blended result (1)`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},p9={mode:f9.mode.default,color:f9.color.default,opacity:f9.opacity.default,palette:{...f9.palette.default,options:{levels:256}}};let m9=null;const h9=(e,t,n)=>{let r=e/255,i=t/255,a;switch(n){case u9.MULTIPLY:a=r*i;break;case u9.SCREEN:a=1-(1-r)*(1-i);break;case u9.OVERLAY:a=r<.5?2*r*i:1-2*(1-r)*(1-i);break;case u9.SOFT_LIGHT:a=i<.5?r-(1-2*i)*r*(1-r):r+(2*i-1)*(Math.sqrt(r)-r);break;case u9.HARD_LIGHT:a=i<.5?2*r*i:1-2*(1-r)*(1-i);break;case u9.DIFFERENCE:a=Math.abs(r-i);break;case u9.EXCLUSION:a=r+i-2*r*i;break;default:a=r}return Math.round(Math.max(0,Math.min(1,a))*255)};var g9=V({name:`Blend`,func:(e,t=p9)=>{let{mode:n,color:r,opacity:a,palette:s}=t,c=e.width,l=e.height;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:i,canvas:o}=t,u=(e=>m9||={blend:H(e,`#version 300 es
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
`,[`u_source`,`u_color`,`u_mode`,`u_opacity`,`u_levels`])})(i),d=z(i);X(o,c,l);let f=L(i,`blend:source`,c,l);P(i,f,e),K(i,null,c,l,u.blend,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,f.tex),i.uniform1i(u.blend.uniforms.u_source,0),i.uniform3f(u.blend.uniforms.u_color,r[0]/255,r[1]/255,r[2]/255),i.uniform1i(u.blend.uniforms.u_mode,d9[n]??0),i.uniform1f(u.blend.uniforms.u_opacity,a);let e=Z(s),t=s.options;i.uniform1f(u.blend.uniforms.u_levels,e?t?.levels??256:256)},d);let p=B(o,c,l);if(p){let e=Z(s),t=e?p:v(p,c,l,s);if(t)return w(`Blend`,`WebGL2`,`${n}${e?``:`+palettePass`}`),t}}}N(`Blend`,!1,`fallback JS`);let u=f(e,!1),d=e.getContext(`2d`),p=u.getContext(`2d`);if(!d||!p)return e;let m=d.getImageData(0,0,c,l).data,h=new Uint8ClampedArray(m.length);for(let e=0;e<l;e++)for(let t=0;t<c;t++){let l=W(t,e,c),u=h9(m[l],r[0],n),d=h9(m[l+1],r[1],n),f=h9(m[l+2],r[2],n),p=Math.round(m[l]+(u-m[l])*a),g=Math.round(m[l+1]+(d-m[l+1])*a),_=Math.round(m[l+2]+(f-m[l+2])*a),v=o(s,b(p,g,_,m[l+3]),s.options,!1);i(h,l,v[0],v[1],v[2],m[l+3])}return p.putImageData(new ImageData(h,c,l),0,0),u},optionTypes:f9,options:p9,defaults:p9});let _9=null;const v9=(e,t,n,r,i,a,o,s,c,l,u)=>{let d=Y();if(!d)return null;let{gl:f,canvas:p}=d,m=(e=>_9||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_type`,`u_colorSource`,`u_zoom`,`u_centre`,`u_iterations`,`u_julia`])})(f),h=z(f);X(p,t,n);let g=L(f,`fractal:source`,t,n);return P(f,g,e),K(f,null,t,n,m.prog,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,g.tex),f.uniform1i(m.prog.uniforms.u_source,0),f.uniform2f(m.prog.uniforms.u_res,t,n),f.uniform1i(m.prog.uniforms.u_type,+!!r),f.uniform1i(m.prog.uniforms.u_colorSource,+!i),f.uniform1f(m.prog.uniforms.u_zoom,a),f.uniform2f(m.prog.uniforms.u_centre,o,s),f.uniform1i(m.prog.uniforms.u_iterations,Math.max(1,Math.min(500,Math.round(c)))),f.uniform2f(m.prog.uniforms.u_julia,l,u)},h),B(p,t,n)},y9={MANDELBROT:`MANDELBROT`,JULIA:`JULIA`},b9={PALETTE:`PALETTE`,IMAGE:`IMAGE`},x9={type:{type:R,options:[{name:`Mandelbrot`,value:y9.MANDELBROT},{name:`Julia`,value:y9.JULIA}],default:y9.MANDELBROT,desc:`Fractal set to render`},zoom:{type:G,range:[.1,50],step:.1,default:1,desc:`Zoom level into the fractal`},centerX:{type:G,range:[-2.5,2.5],step:.01,default:-.5,desc:`Horizontal center in complex plane`},centerY:{type:G,range:[-2,2],step:.01,default:0,desc:`Vertical center in complex plane`},iterations:{type:G,range:[10,500],step:10,default:100,desc:`Max escape iterations — more = finer detail`},juliaR:{type:G,range:[-2,2],step:.01,default:-.7,desc:`Julia set real component (c.r)`},juliaI:{type:G,range:[-2,2],step:.01,default:.27,desc:`Julia set imaginary component (c.i)`},colorSource:{type:R,options:[{name:`Palette`,value:b9.PALETTE},{name:`Image`,value:b9.IMAGE}],default:b9.IMAGE,desc:`Color fractal from palette or source image`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},S9={type:x9.type.default,zoom:x9.zoom.default,centerX:x9.centerX.default,centerY:x9.centerY.default,iterations:x9.iterations.default,juliaR:x9.juliaR.default,juliaI:x9.juliaI.default,colorSource:x9.colorSource.default,palette:{...x9.palette.default,options:{levels:256}}};var C9=V({name:`Fractal`,func:(e,t=S9)=>{let{type:n,zoom:r,centerX:i,centerY:a,iterations:o,juliaR:s,juliaI:c,colorSource:l,palette:u}=t,d=e.width,f=e.height,p=v9(e,d,f,n===y9.JULIA,l===b9.IMAGE,r,i,a,o,s,c);if(!p)return e;let m=Z(u),h=m?p:v(p,d,f,u);return w(`Fractal`,`WebGL2`,`type=${n} iter=${o}${m?``:`+palettePass`}`),h??e},optionTypes:x9,options:S9,defaults:S9,requiresGL:!0});const w9={amount:{type:G,range:[0,1],step:.01,default:.4,desc:`RMS-like density fluctuation strength — strongest in middle tones`},size:{type:G,range:[1,4],step:.5,default:1,desc:`Diameter of smoothly correlated grain clusters in output pixels`},monochrome:{type:I,default:!0,desc:`Use one silver-like density field; off adds partially correlated color-layer dye clouds`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:15,desc:`Frame rate for moving motion-picture grain`},animate:{type:F,label:`Animate`,toggle:!0,desc:`Animate independent grain exposure for each motion-picture frame`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)}},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},T9={amount:w9.amount.default,size:w9.size.default,monochrome:w9.monochrome.default,animSpeed:w9.animSpeed.default,palette:{...w9.palette.default,options:{levels:256}}};let E9=null;var eS=V({name:`Film Grain`,func:(e,t=T9)=>{let{amount:n=T9.amount,size:r=T9.size,monochrome:a=T9.monochrome,palette:s=T9.palette}=t,c=t._frameIndex??0,l=e.width,u=e.height;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:i,canvas:o}=t,d=(e=>E9||={fg:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_amount`,`u_size`,`u_monochrome`,`u_seed`,`u_levels`])})(i),f=z(i);X(o,l,u);let p=L(i,`filmGrain:source`,l,u);P(i,p,e),K(i,null,l,u,d.fg,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,p.tex),i.uniform1i(d.fg.uniforms.u_source,0),i.uniform2f(d.fg.uniforms.u_res,l,u),i.uniform1f(d.fg.uniforms.u_amount,n),i.uniform1f(d.fg.uniforms.u_size,r),i.uniform1i(d.fg.uniforms.u_monochrome,+!!a),i.uniform1f(d.fg.uniforms.u_seed,c*7919%1e6*.001);let e=Z(s),t=s.options;i.uniform1f(d.fg.uniforms.u_levels,e?t?.levels??256:256)},f);let m=B(o,l,u);if(m){let e=Z(s),t=e?m:v(m,l,u,s);if(t)return w(`Film Grain`,`WebGL2`,`amount=${n} size=${r}${e?``:`+palettePass`}`),t}}}N(`Film Grain`,!1,`fallback JS`);let d=f(e,!1),p=e.getContext(`2d`),m=d.getContext(`2d`);if(!p||!m)return e;let h=p.getImageData(0,0,l,u).data,g=new Uint8ClampedArray(h.length);for(let e=0;e<u;e++)for(let t=0;t<l;t++){let u=W(t,e,l),d=t/Math.max(r,1),f=e/Math.max(r,1),p=c*7919,m=(.2126*h[u]+.7152*h[u+1]+.0722*h[u+2])/255,_=av(m,n)*255,v=lv(d,f,p),y,x,S;if(a){let e=v*_;y=e,x=e,S=e}else y=(v*.65+lv(d,f,p+101)*.35)*_,x=(v*.65+lv(d,f,p+211)*.35)*_,S=(v*.65+lv(d,f,p+307)*.35)*_;let C=Math.max(0,Math.min(255,Math.round(h[u]+y))),w=Math.max(0,Math.min(255,Math.round(h[u+1]+x))),T=Math.max(0,Math.min(255,Math.round(h[u+2]+S))),E=o(s,b(C,w,T,h[u+3]),s.options,!1);i(g,u,E[0],E[1],E[2],h[u+3])}return m.putImageData(new ImageData(g,l,u),0,0),d},optionTypes:w9,options:T9,defaults:T9,description:`Density-aware film granularity with smooth random dye-cloud clusters, correlated color layers, and optional per-frame motion`,temporal:!0});let tS=null;const nS=(e,t,n,r,i,a,o,s)=>{let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>tS||={detect:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_threshold`]),blurH:H(e,`#version 300 es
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
`,[`u_input`,`u_res`,`u_radius`,`u_sigma`]),final:H(e,`#version 300 es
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
`,[`u_edgeOrig`,`u_edgeBlurH`,`u_res`,`u_radius`,`u_sigma`,`u_bg`,`u_edge`,`u_levels`])})(l),f=z(l),p=Math.max(1e-4,i),m=i>0?Math.min(16,Math.ceil(p*2)):0;X(u,t,n);let h=L(l,`edgeGlow:source`,t,n);P(l,h,e);let g=L(l,`edgeGlow:edge`,t,n),_=L(l,`edgeGlow:edgeH`,t,n);return K(l,g,t,n,d.detect,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,h.tex),l.uniform1i(d.detect.uniforms.u_source,0),l.uniform2f(d.detect.uniforms.u_res,t,n),l.uniform1f(d.detect.uniforms.u_threshold,r)},f),m>0&&K(l,_,t,n,d.blurH,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,g.tex),l.uniform1i(d.blurH.uniforms.u_input,0),l.uniform2f(d.blurH.uniforms.u_res,t,n),l.uniform1i(d.blurH.uniforms.u_radius,m),l.uniform1f(d.blurH.uniforms.u_sigma,p)},f),K(l,null,t,n,d.final,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,g.tex),l.uniform1i(d.final.uniforms.u_edgeOrig,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,(m>0?_:g).tex),l.uniform1i(d.final.uniforms.u_edgeBlurH,1),l.uniform2f(d.final.uniforms.u_res,t,n),l.uniform1i(d.final.uniforms.u_radius,m),l.uniform1f(d.final.uniforms.u_sigma,p),l.uniform3f(d.final.uniforms.u_bg,o[0],o[1],o[2]),l.uniform3f(d.final.uniforms.u_edge,a[0],a[1],a[2]),l.uniform1f(d.final.uniforms.u_levels,s)},f),B(u,t,n)},rS={threshold:{type:G,range:[0,100],step:1,default:30,desc:`Edge detection sensitivity`},glowRadius:{type:G,range:[0,8],step:1,default:3,desc:`Blur radius for the glow effect`},edgeColor:{type:M,default:[0,255,200],desc:`Neon glow color for detected edges`},backgroundColor:{type:M,default:[0,0,10],desc:`Background fill color`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},iS={threshold:rS.threshold.default,glowRadius:rS.glowRadius.default,edgeColor:rS.edgeColor.default,backgroundColor:rS.backgroundColor.default,palette:{...rS.palette.default,options:{levels:256}}};var aS=V({name:`Edge Glow`,func:(e,t=iS)=>{let{threshold:n,glowRadius:r,edgeColor:a,backgroundColor:s,palette:c}=t,l=e.width,u=e.height;if(q()&&t._webglAcceleration!==!1){let t=c.name===`nearest`,i=t?c.options?.levels??256:256,o=nS(e,l,u,n,r,a,s,i);if(o){let e=t?o:v(o,l,u,c);if(e)return w(`Edge Glow`,`WebGL2`,`threshold=${n} glow=${r}${t?``:`+palettePass`}`),e}}let d=f(e,!1),p=e.getContext(`2d`),m=d.getContext(`2d`);if(!p||!m)return e;let h=p.getImageData(0,0,l,u).data,g=new Uint8ClampedArray(h.length),_=re(h,l,u),{magnitude:y}=en(_,l,u),x=new Float32Array(l*u);for(let e=0;e<y.length;e++)x[e]=y[e]>n?Math.min(1,y[e]/255):0;if(r>0){let e=r,t=Math.ceil(e*2),n=new Float32Array(t*2+1),i=0;for(let r=-t;r<=t;r++)n[r+t]=Math.exp(-(r*r)/(2*e*e)),i+=n[r+t];for(let e=0;e<n.length;e++)n[e]/=i;let a=new Float32Array(l*u);for(let e=0;e<u;e++)for(let r=0;r<l;r++){let i=0;for(let a=-t;a<=t;a++){let o=Math.max(0,Math.min(l-1,r+a));i+=x[e*l+o]*n[a+t]}a[e*l+r]=i}for(let e=0;e<u;e++)for(let r=0;r<l;r++){let i=0;for(let o=-t;o<=t;o++){let s=Math.max(0,Math.min(u-1,e+o));i+=a[s*l+r]*n[o+t]}x[e*l+r]=Math.max(x[e*l+r],i)}}for(let e=0;e<u;e++)for(let t=0;t<l;t++){let n=W(t,e,l),r=Math.min(1,x[e*l+t]),u=Math.round(s[0]+(a[0]-s[0])*r),d=Math.round(s[1]+(a[1]-s[1])*r),f=Math.round(s[2]+(a[2]-s[2])*r),p=o(c,b(u,d,f,255),c.options,!1);i(g,n,p[0],p[1],p[2],h[n+3])}return m.putImageData(new ImageData(g,l,u),0,0),d},optionTypes:rS,options:iS,defaults:iS});const oS={density:{type:G,range:[2,20],step:1,default:6,desc:`Hatch line spacing in pixels`},angle1:{type:G,range:[0,180],step:5,default:45,desc:`Primary hatch angle in degrees`},angle2:{type:G,range:[0,180],step:5,default:135,desc:`Secondary hatch angle in degrees`},inkColor:{type:M,default:[0,0,0],desc:`Hatch line color`},paperColor:{type:M,default:[255,255,240],desc:`Background paper color`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},sS={density:oS.density.default,angle1:oS.angle1.default,angle2:oS.angle2.default,inkColor:oS.inkColor.default,paperColor:oS.paperColor.default,palette:{...oS.palette.default,options:{levels:256}}},cS=(e,t)=>{let n=e*Math.PI/180,r=t*Math.PI/180,i=(n+r)/2;return[n,r,i,i+Math.PI/2]},lS=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_density;
uniform vec2  u_across[4];   // per-layer across-line unit vector
uniform vec3  u_inkColor;     // 0..1
uniform vec3  u_paperColor;   // 0..1
uniform float u_levels;

${ws}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 src = texture(u_source, suv);
  float darkness = 1.0 - pm_luma(src.rgb);

  float ink = 0.0;
  for (int k = 0; k < 4; k++) {
    float fill = pm_hatchLayerFill(darkness, float(k), float(4));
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
`;let uS=null;var dS=V({name:`Crosshatch`,func:(e,t=sS)=>{let n=U(t.density,sS.density,2,20),r=U(t.angle1,sS.angle1,0,180),a=U(t.angle2,sS.angle2,0,180),o=ft(t.inkColor,sS.inkColor),s=ft(t.paperColor,sS.paperColor),c=t.palette??sS.palette,l=e.width,u=e.height,d=cS(r,a),p=/* @__PURE__ */ new Float32Array(8);if(d.forEach((e,t)=>{p[t*2]=-Math.sin(e),p[t*2+1]=Math.cos(e)}),q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:r,canvas:i}=t,a=(e=>uS||={ch:H(e,lS,[`u_source`,`u_res`,`u_density`,`u_across`,`u_inkColor`,`u_paperColor`,`u_levels`])})(r),d=z(r);X(i,l,u);let f=L(r,`crosshatch:source`,l,u);P(r,f,e),K(r,null,l,u,a.ch,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,f.tex),r.uniform1i(a.ch.uniforms.u_source,0),r.uniform2f(a.ch.uniforms.u_res,l,u),r.uniform1f(a.ch.uniforms.u_density,n),r.uniform2fv(a.ch.uniforms.u_across,p),r.uniform3f(a.ch.uniforms.u_inkColor,o[0]/255,o[1]/255,o[2]/255),r.uniform3f(a.ch.uniforms.u_paperColor,s[0]/255,s[1]/255,s[2]/255);let e=Z(c),t=c.options;r.uniform1f(a.ch.uniforms.u_levels,e?t?.levels??256:256)},d);let m=B(i,l,u);if(m){let e=Z(c),t=e?m:v(m,l,u,c);if(t)return w(`Crosshatch`,`WebGL2`,`density=${n}${e?``:`+palettePass`}`),t}}}N(`Crosshatch`,!1,`fallback JS`);let m=f(e,!1),h=e.getContext(`2d`),g=m.getContext(`2d`);if(!h||!g)return e;let _=h.getImageData(0,0,l,u).data,y=new Uint8ClampedArray(_.length),b=Z(c),x=d.map(e=>[-Math.sin(e),Math.cos(e)]);for(let e=0;e<u;e++)for(let t=0;t<l;t++){let r=W(t,e,l),a=1-gs(_[r],_[r+1],_[r+2]),c=0;for(let r=0;r<4;r++){let i=_s(a,r,4);if(i<=0)continue;let o=((t*x[r][0]+e*x[r][1])%n+n)%n,s=Math.min(o,n-o),l=vs(i,n),u=ys(s,l,.75);c=1-(1-c)*(1-u)}let u=s[0]+(o[0]-s[0])*c,d=s[1]+(o[1]-s[1])*c,f=s[2]+(o[2]-s[2])*c;i(y,r,u,d,f,_[r+3])}return g.putImageData(new ImageData(y,l,u),0,0),b?m:v(m,l,u,c)??m},optionTypes:oS,options:sS,defaults:sS,description:`Fixed-angle pen-and-ink crosshatching with a continuous tonal ramp — darker areas stack more hatch layers and thicker strokes instead of two hard thresholds`});const fS={angle:{type:G,range:[0,360],step:15,default:135,desc:`Light direction angle for the emboss relief effect`},strength:{type:G,range:[0,3],step:.1,default:1,desc:`Emboss depth — higher values exaggerate the relief`},blend:{type:G,range:[0,1],step:.05,default:0,desc:`Blend between embossed result (0) and original image (1)`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},pS={angle:fS.angle.default,strength:fS.strength.default,blend:fS.blend.default,palette:{...fS.palette.default,options:{levels:256}}};let mS=null;var hS=V({name:`Emboss`,func:(e,t=pS)=>{let{angle:n,strength:r,blend:a,palette:s}=t,c=e.width,l=e.height,u=n*Math.PI/180,d=Math.cos(u),p=-Math.sin(u),m=/* @__PURE__ */ new Float32Array(9);for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=t*d+e*p;m[(e+1)*3+(t+1)]=n*r}let h=0;for(let e=0;e<9;e++)h+=m[e];if(m[4]-=h,q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:r,canvas:i}=t,o=(e=>mS||={em:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_kernel`,`u_blend`,`u_levels`])})(r),u=z(r);X(i,c,l);let d=L(r,`emboss:source`,c,l);P(r,d,e),K(r,null,c,l,o.em,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,d.tex),r.uniform1i(o.em.uniforms.u_source,0),r.uniform2f(o.em.uniforms.u_res,c,l),r.uniform1fv(o.em.uniforms.u_kernel,m),r.uniform1f(o.em.uniforms.u_blend,a);let e=Z(s),t=s.options;r.uniform1f(o.em.uniforms.u_levels,e?t?.levels??256:256)},u);let f=B(i,c,l);if(f){let e=Z(s),t=e?f:v(f,c,l,s);if(t)return w(`Emboss`,`WebGL2`,`angle=${n}${e?``:`+palettePass`}`),t}}}N(`Emboss`,!1,`fallback JS`);let g=f(e,!1),_=e.getContext(`2d`),y=g.getContext(`2d`);if(!_||!y)return e;let x=_.getImageData(0,0,c,l).data,S=new Uint8ClampedArray(x.length);for(let e=0;e<l;e++)for(let t=0;t<c;t++){let n=0,r=0,u=0;for(let i=-1;i<=1;i++)for(let a=-1;a<=1;a++){let o=Math.max(0,Math.min(c-1,t+a)),s=Math.max(0,Math.min(l-1,e+i)),d=W(o,s,c),f=m[(i+1)*3+(a+1)];n+=x[d]*f,r+=x[d+1]*f,u+=x[d+2]*f}n+=128,r+=128,u+=128;let d=W(t,e,c),f=Math.max(0,Math.min(255,Math.round(n*(1-a)+x[d]*a))),p=Math.max(0,Math.min(255,Math.round(r*(1-a)+x[d+1]*a))),h=Math.max(0,Math.min(255,Math.round(u*(1-a)+x[d+2]*a))),g=o(s,b(f,p,h,x[d+3]),s.options,!1);i(S,d,g[0],g[1],g[2],x[d+3])}return y.putImageData(new ImageData(S,c,l),0,0),g},optionTypes:fS,options:pS,defaults:pS});const gS=/* @__PURE__ */ new Map,_S={amountX:{type:G,range:[0,30],step:1,default:2,desc:`Maximum lateral camera drift in pixels`},amountY:{type:G,range:[0,24],step:1,default:1,desc:`Maximum vertical camera bob in pixels`},rotation:{type:G,range:[0,8],step:.1,default:.3,desc:`Maximum rotational shake in degrees`},zoomJitter:{type:G,range:[0,.12],step:.01,default:.01,desc:`Tiny lens breathing mixed into the shake`},frequency:{type:G,rate:!0,range:[.1,4],step:.1,default:.8,desc:`How quickly the underlying motion targets drift`},inertia:{type:G,range:[.2,.95],step:.05,default:.85,desc:`How much the camera lags and settles instead of snapping instantly`},tremor:{type:G,range:[0,1],step:.05,default:.18,desc:`Blend in a finer handheld tremor on top of the main shake`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:12,desc:`How often to redraw an animated still`},animate:{type:F,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},vS={amountX:_S.amountX.default,amountY:_S.amountY.default,rotation:_S.rotation.default,zoomJitter:_S.zoomJitter.default,frequency:_S.frequency.default,inertia:_S.inertia.default,tremor:_S.tremor.default,animSpeed:_S.animSpeed.default,palette:{..._S.palette.default,options:{levels:256}}},yS=(e,t)=>{let n=Math.sin(e*12.9898+t*78.233)*43758.5453123;return(n-Math.floor(n))*2-1},bS=(e,t)=>{let n=Math.floor(e),r=n+1,i=e-n,a=i*i*(3-2*i);return yS(n,t)*(1-a)+yS(r,t)*a},xS=(e,t)=>bS(e,t)*.6+bS(e*2.07,t+11)*.28+bS(e*4.61,t+23)*.12,SS=(e,t,n,r,i)=>{let a=(t+(n-e)*r)*i;return{position:e+a,velocity:a}},CS=(e,t,n)=>{let{amountX:r=vS.amountX,amountY:i=vS.amountY,rotation:a=vS.rotation,zoomJitter:o=vS.zoomJitter,frequency:s=vS.frequency,inertia:c=vS.inertia,tremor:l=vS.tremor}=n,u=t*s*.12,d=.08+(1-c)*.22,f=.72+c*.22,p=xS(u,1)*r*.8+xS(u*5.2,41)*r*l*.25,m=xS(u+9,2)*i*.8+xS(u*4.4,57)*i*l*.22,h=(xS(u*.9,3)*a*.9+xS(u*6.1,73)*a*l*.18)*(Math.PI/180),g=1+xS(u*.7,5)*o*.45+xS(u*3.9,91)*o*l*.1,_=SS(e.x,e.vx,p,d,f),v=SS(e.y,e.vy,m,d,f),y=SS(e.rotation,e.vRotation,h,d*.9,f),b=SS(e.zoom,e.vZoom,g,d*.5,f);e.x=_.position,e.vx=_.velocity,e.y=v.position,e.vy=v.velocity,e.rotation=y.position,e.vRotation=y.velocity,e.zoom=b.position,e.vZoom=b.velocity},wS=`#version 300 es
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

${j}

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
`;let TS=null;var ES=V({name:`Camera Shake`,func:(e,t=vS)=>{let n=typeof t._frameIndex==`number`?t._frameIndex:0,r=e.width,i=e.height,a=Y();if(!a)return mn(r,i);let{gl:o,canvas:s}=a,c=[r,i,t.amountX,t.amountY,t.rotation,t.zoomJitter,t.frequency,t.inertia,t.tremor].join(`|`),l=t._chainIndex??0,u=gS.get(l);(!u||c!==u.key||n<=u.frame||n>u.frame+300)&&(u={rig:{x:0,y:0,rotation:0,zoom:1,vx:0,vy:0,vRotation:0,vZoom:0},key:c,frame:Math.max(-1,Math.floor(n)-300)},gS.set(l,u));let d=u.rig;for(let e=u.frame+1;e<=n;e++)CS(d,e,t);u.frame=n;let f=t.palette??vS.palette,p=f.options,m=f===vS.palette||f.name===`nearest`,h=m?p?.levels??256:256,g=(e=>TS||=H(e,wS,[`u_source`,`u_resolution`,`u_centerPx`,`u_offsetPx`,`u_cosA`,`u_sinA`,`u_invZoom`,`u_paletteLevels`]))(o),_=z(o);X(s,r,i);let y=L(o,`cameraShake:source`,r,i);P(o,y,e);let b=Math.cos(d.rotation),x=Math.sin(d.rotation),S=Math.max(.75,d.zoom);K(o,null,r,i,g,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,y.tex),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.uniform1i(g.uniforms.u_source,0),o.uniform2f(g.uniforms.u_resolution,r,i),o.uniform2f(g.uniforms.u_centerPx,(r-1)*.5,(i-1)*.5),o.uniform2f(g.uniforms.u_offsetPx,d.x,d.y),o.uniform1f(g.uniforms.u_cosA,b),o.uniform1f(g.uniforms.u_sinA,x),o.uniform1f(g.uniforms.u_invZoom,1/S),o.uniform1i(g.uniforms.u_paletteLevels,Math.max(1,Math.min(256,Math.round(h))))},_);let C=B(s,r,i);if(!C)return mn(r,i);let T=m||Z(f),E=T?C:v(C,r,i,f,t._wasmAcceleration!==!1)||C;return w(`Camera Shake`,`WebGL2`,`rot=${d.rotation.toFixed(3)} zoom=${S.toFixed(3)}${T?``:`+palettePass`}`),E},optionTypes:_S,options:vS,defaults:vS,description:`More realistic handheld shake with drift targets, inertia, settling, and fine tremor`,temporal:!0,requiresGL:!0});let eC=null;const tC=(e,t,n,r,i,a,o,s,c)=>{let l=Y();if(!l)return null;let{gl:u,canvas:d}=l,f=(e=>eC||={nms:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_threshold`]),render:H(e,`#version 300 es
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
`,[`u_source`,`u_edgeMap`,`u_res`,`u_lineWidth`,`u_lineColor`,`u_bgColor`,`u_mode`,`u_overlayMix`])})(u),p=z(u);X(d,t,n);let m=L(u,`edgeTrace:source`,t,n);P(u,m,e);let h=L(u,`edgeTrace:edges`,t,n);return K(u,h,t,n,f.nms,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.nms.uniforms.u_source,0),u.uniform2f(f.nms.uniforms.u_res,t,n),u.uniform1f(f.nms.uniforms.u_threshold,r)},p),K(u,null,t,n,f.render,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.render.uniforms.u_source,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,h.tex),u.uniform1i(f.render.uniforms.u_edgeMap,1),u.uniform2f(f.render.uniforms.u_res,t,n),u.uniform1f(f.render.uniforms.u_lineWidth,i),u.uniform3f(f.render.uniforms.u_lineColor,a[0],a[1],a[2]),u.uniform3f(f.render.uniforms.u_bgColor,o[0],o[1],o[2]),u.uniform1i(f.render.uniforms.u_mode,+!!s),u.uniform1f(f.render.uniforms.u_overlayMix,c)},p),B(d,t,n)},nC={SOLID:`SOLID`,OVERLAY:`OVERLAY`},rC={threshold:{type:G,range:[10,100],step:1,default:30,desc:`Minimum gradient strength — higher values trace fewer, stronger edges`},lineWidth:{type:G,range:[.1,3],step:.1,default:1,desc:`Traced line thickness`},lineColor:{type:M,default:[0,0,0],desc:`Edge line color`},renderMode:{type:R,options:[{name:`Solid`,value:nC.SOLID},{name:`Overlay`,value:nC.OVERLAY}],default:nC.SOLID,desc:`Draw traced edges on a flat background or overlay them on the source image`},overlayMix:{type:G,range:[0,1],step:.05,default:.7,desc:`How strongly traced lines blend over the source image`,visibleWhen:e=>e.renderMode===nC.OVERLAY},bgColor:{type:M,default:[255,255,255],desc:`Solid-mode background color`,visibleWhen:e=>e.renderMode!==nC.OVERLAY},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},iC={threshold:rC.threshold.default,lineWidth:rC.lineWidth.default,lineColor:rC.lineColor.default,renderMode:rC.renderMode.default,overlayMix:rC.overlayMix.default,bgColor:rC.bgColor.default,palette:{...rC.palette.default,options:{levels:256}}};var aC=V({name:`Edge Trace`,func:(e,t=iC)=>{let n=(e,t,n,r)=>{let i=typeof e==`number`?e:NaN;return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},r=(e,t)=>Array.isArray(e)&&e.length>=3&&e.slice(0,3).every(e=>typeof e==`number`&&Number.isFinite(e))?e.slice(0,3).map(e=>Math.max(0,Math.min(255,e))):t,i=n(t.threshold,iC.threshold,10,100),a=n(t.lineWidth,iC.lineWidth,.1,3),o=r(t.lineColor,iC.lineColor),s=t.renderMode===nC.OVERLAY?nC.OVERLAY:nC.SOLID,c=n(t.overlayMix,iC.overlayMix,0,1),l=r(t.bgColor,iC.bgColor),u=t.palette??iC.palette;if(s===nC.OVERLAY&&c===0)return e;let d=e.width,f=e.height,p=tC(e,d,f,i,a,[o[0],o[1],o[2]],[l[0],l[1],l[2]],s===nC.OVERLAY,c);if(!p)return e;let m=Z(u),h=m?p:v(p,d,f,u);return w(`Edge Trace`,`WebGL2`,`threshold=${i} mode=${s}${m?``:`+palettePass`}`),h??e},options:iC,optionTypes:rC,defaults:iC,requiresGL:!0});let oC=null;const sC=e=>{let t=/* @__PURE__ */ new Uint8Array(512);for(let e=0;e<256;e++)t[e]=e;let n=e;for(let e=255;e>0;e--){n=(n*16807+0)%0x7fffffff;let r=n%(e+1),i=t[e];t[e]=t[r],t[r]=i}for(let e=0;e<256;e++)t[e+256]=t[e];return t},cC=(e,t,n,r,i,a,o,s)=>{let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>oC||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_perm`,`u_res`,`u_scale`,`u_color1`,`u_color2`,`u_mix`]),permTex:null,permSeed:NaN})(l),f=z(l);if(X(u,t,n),d.permTex===null||d.permSeed!==s){d.permTex&&l.deleteTexture(d.permTex);let e=l.createTexture();if(!e)return null;l.bindTexture(l.TEXTURE_2D,e),l.pixelStorei(l.UNPACK_FLIP_Y_WEBGL,!1),l.pixelStorei(l.UNPACK_ALIGNMENT,1),l.texImage2D(l.TEXTURE_2D,0,l.R8,512,1,0,l.RED,l.UNSIGNED_BYTE,sC(s)),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.NEAREST),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MAG_FILTER,l.NEAREST),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_S,l.CLAMP_TO_EDGE),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_T,l.CLAMP_TO_EDGE),l.pixelStorei(l.UNPACK_FLIP_Y_WEBGL,!0),d.permTex=e,d.permSeed=s}let p=L(l,`colorGradientNoise:source`,t,n);return P(l,p,e),K(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,d.permTex),l.uniform1i(d.prog.uniforms.u_perm,1),l.uniform2f(d.prog.uniforms.u_res,t,n),l.uniform1f(d.prog.uniforms.u_scale,r),l.uniform3f(d.prog.uniforms.u_color1,i[0],i[1],i[2]),l.uniform3f(d.prog.uniforms.u_color2,a[0],a[1],a[2]),l.uniform1f(d.prog.uniforms.u_mix,o)},f),B(u,t,n)};u(()=>{oC=null});const lC={scale:{type:G,range:[5,200],step:1,default:50,desc:`Noise feature size in pixels`},color1:{type:M,default:[20,0,80],desc:`First gradient endpoint color`},color2:{type:M,default:[255,100,50],desc:`Second gradient endpoint color`},mix:{type:G,range:[0,1],step:.01,default:.4,desc:`Blend amount with source image`},seed:{type:G,range:[0,999],step:1,default:42,desc:`Random seed for noise pattern`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},uC={scale:lC.scale.default,color1:lC.color1.default,color2:lC.color2.default,mix:lC.mix.default,seed:lC.seed.default,palette:{...lC.palette.default,options:{levels:256}}};var dC=V({name:`Color Gradient Noise`,func:(e,t=uC)=>{let{scale:n,color1:r,color2:i,mix:a,seed:o,palette:s}=t,c=e.width,l=e.height,u=cC(e,c,l,n,[r[0],r[1],r[2]],[i[0],i[1],i[2]],a,o);if(!u)return e;let d=Z(s),f=d?u:v(u,c,l,s);return w(`Color Gradient Noise`,`WebGL2`,`scale=${n} mix=${a}${d?``:`+palettePass`}`),f??e},options:uC,optionTypes:lC,defaults:uC,requiresGL:!0});const fC={strength:{type:G,range:[0,2],step:.05,default:1.1,desc:`How hard the third beat reflects backward from B toward and past A`},cadenceDrift:{type:G,range:[0,1],step:.05,default:.45,desc:`How much the emphasized bounce beat wanders between strict ABA timing and a looser variable-frame cadence`}},pC={strength:fC.strength.default,cadenceDrift:fC.cadenceDrift.default};let mC=null,hC=null;var gC=V({name:`ABA Bounce`,func:(e,t=pC)=>{let n=Math.max(0,Number(t.strength??pC.strength)),r=Math.max(0,Math.min(1,Number(t.cadenceDrift??pC.cadenceDrift))),i=Number(t._frameIndex??0),a=e.width,o=e.height,s=Y();if(!s)return mn(a,o);let{gl:c,canvas:l}=s,u=L(c,`abaBounce:A`,a,o),d=L(c,`abaBounce:B`,a,o),p=((e,t)=>((e%3+3)%3+(t<=0?0:+((Math.sin(e*.91)+Math.sin(e*.37+1.7))*.25+.5<t)))%3)(i,r),m=hC!==u||i===0;hC=u;let h=t=>{c.bindTexture(c.TEXTURE_2D,t.tex),c.pixelStorei(c.UNPACK_FLIP_Y_WEBGL,!0),c.texImage2D(c.TEXTURE_2D,0,c.RGBA8,c.RGBA,c.UNSIGNED_BYTE,e)};if((p===0||m)&&h(u),(p===1||m)&&h(d),p!==2)return f(e,!0);let g=(e=>mC||=H(e,`#version 300 es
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
`,[`u_a`,`u_b`,`u_strength`]))(c),_=z(c);X(l,a,o),K(c,null,a,o,g,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,u.tex),c.uniform1i(g.uniforms.u_a,0),c.activeTexture(c.TEXTURE1),c.bindTexture(c.TEXTURE_2D,d.tex),c.uniform1i(g.uniforms.u_b,1),c.uniform1f(g.uniforms.u_strength,n)},_);let v=B(l,a,o);return v?(w(`ABA Bounce`,`WebGL2`,`strength=${n}`),v):mn(a,o)},optionTypes:fC,options:pC,defaults:pC,description:`Store A and B, then turn the emphasized beat into a reflected reverse frame whose cadence can drift off the strict ABA grid`,temporal:!0,requiresGL:!0});u(()=>{hC=null});const _C={ghostMix:{type:G,range:[0,1],step:.05,default:.95,desc:`How strongly the stored B frame dominates the returned A beat so the ghost image stays obvious instead of reading like pure stutter`},persistence:{type:G,range:[0,.99],step:.01,default:.85,desc:`How long the ghost image lingers across later beats and triplets`},flash:{type:G,range:[0,1.8],step:.05,default:.15,desc:`Brightness lift applied to the ghosted beat; lower values keep the persistent double exposure dominant`},cadenceDrift:{type:G,range:[0,1],step:.05,default:.45,desc:`How much the emphasized ghost beat wanders between strict ABA timing and a looser variable-frame cadence`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:15,desc:`Playback speed when using the built-in animation toggle`},animate:{type:F,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},desc:`Keeps running the filter, so that it moves on a still image too`}},vC={ghostMix:_C.ghostMix.default,persistence:_C.persistence.default,flash:_C.flash.default,cadenceDrift:_C.cadenceDrift.default,animSpeed:_C.animSpeed.default};let yC=null,bC=null;const xC=wt(()=>({a:null}),(e,t)=>{ye(`abaGhost:A:${t}`),ye(`abaGhost:B:${t}`)});var SC=V({name:`ABA Ghost`,func:(e,t=vC)=>{let n=Math.max(0,Math.min(1,Number(t.ghostMix??vC.ghostMix))),r=Math.max(0,Math.min(.999,Number(t.persistence??vC.persistence))),i=Math.max(0,Number(t.flash??vC.flash)),a=Math.max(0,Math.min(1,Number(t.cadenceDrift??vC.cadenceDrift))),o=Number(t._frameIndex??0),s=e.width,c=e.height,l=Y();if(!l)return mn(s,c);let{gl:u,canvas:d}=l,f=L(u,`abaGhost:A:${g(t)}`,s,c),p=L(u,`abaGhost:B:${g(t)}`,s,c),h=((e,t)=>((e%3+3)%3+(t<=0?0:+((Math.sin(e*.91)+Math.sin(e*.37+1.7))*.25+.5<t)))%3)(o,a),{read:_,write:v,fresh:y}=m(u,`abaGhost:ghost`,s,c,t),b=xC(t),x=b.a!==f||y;b.a=f;let S=t=>{u.bindTexture(u.TEXTURE_2D,t.tex),u.pixelStorei(u.UNPACK_FLIP_Y_WEBGL,!0),u.texImage2D(u.TEXTURE_2D,0,u.RGBA8,u.RGBA,u.UNSIGNED_BYTE,e)};(h===0||x)&&S(f),(h===1||x)&&S(p);let C=(e=>yC||=H(e,`#version 300 es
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
`,[`u_a`,`u_b`,`u_prevGhost`,`u_ghostMix`,`u_persistence`,`u_flash`,`u_ghostWrite`]))(u),T=(e=>bC||=H(e,`#version 300 es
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
`,[`u_source`,`u_ghost`,`u_carry`]))(u),E=z(u);X(d,s,c);let D=L(u,`abaGhost:source`,s,c);P(u,D,e);let O=h===2?1:.18,k=Math.min(1,i*(1+.18*r+.18*r**2)/(1-r**3)),ee=h===2?1:Math.min(.65,r*.55);K(u,v,s,c,C,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,f.tex),u.uniform1i(C.uniforms.u_a,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,p.tex),u.uniform1i(C.uniforms.u_b,1),u.activeTexture(u.TEXTURE2),u.bindTexture(u.TEXTURE_2D,(x?D:_).tex),u.uniform1i(C.uniforms.u_prevGhost,2),u.uniform1f(C.uniforms.u_ghostMix,n),u.uniform1f(C.uniforms.u_persistence,x?r*k:r),u.uniform1f(C.uniforms.u_flash,i),u.uniform1f(C.uniforms.u_ghostWrite,O)},E),K(u,null,s,c,T,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,D.tex),u.uniform1i(T.uniforms.u_source,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,v.tex),u.uniform1i(T.uniforms.u_ghost,1),u.uniform1f(T.uniforms.u_carry,ee)},E);let A=B(d,s,c);return A?(w(`ABA Ghost`,`WebGL2`,`mix=${n}`),A):mn(s,c)},optionTypes:_C,options:vC,defaults:vC,description:`Store A and B, then replay a persistent mostly-B double exposure whose emphasized beat can drift off the strict ABA grid for a looser variable-frame ghost trail`,temporal:!0,requiresGL:!0});const CC={strength:{type:G,range:[0,3],step:.05,default:1.8,desc:`How aggressively the third beat overshoots away from A using the A-to-B motion vector`},threshold:{type:G,range:[0,80],step:1,default:10,desc:`Ignore small A-to-B changes before adding rebound overshoot`},cadenceDrift:{type:G,range:[0,1],step:.05,default:.45,desc:`How much the emphasized rebound beat wanders between strict ABA timing and a looser variable-frame cadence`}},wC={strength:CC.strength.default,threshold:CC.threshold.default,cadenceDrift:CC.cadenceDrift.default},TC=/* @__PURE__ */ new Map;let EC=null;var ew=V({name:`ABA Rebound`,func:(e,t=wC)=>{let n=Math.max(0,Number(t.strength??wC.strength)),r=Math.max(0,Number(t.threshold??wC.threshold)),i=Math.max(0,Math.min(1,Number(t.cadenceDrift??wC.cadenceDrift))),a=Number(t._frameIndex??0),o=e.width,s=e.height,c=Y();if(!c)return mn(o,s);let{gl:l,canvas:u}=c,d=t._chainIndex??0,p=L(l,`abaRebound:A${d}`,o,s),m=L(l,`abaRebound:B${d}`,o,s),h=TC.get(d);h&&a!==0||(h={a:``,b:``},TC.set(d,h));let g=`${o}x${s}`,_=((e,t)=>((e%3+3)%3+(t<=0?0:+((Math.sin(e*.91)+Math.sin(e*.37+1.7))*.25+.5<t)))%3)(a,i);if(_===0)return h.a=g,l.bindTexture(l.TEXTURE_2D,p.tex),l.pixelStorei(l.UNPACK_FLIP_Y_WEBGL,!0),l.texImage2D(l.TEXTURE_2D,0,l.RGBA8,l.RGBA,l.UNSIGNED_BYTE,e),f(e,!0);if(_===1)return h.b=g,l.bindTexture(l.TEXTURE_2D,m.tex),l.pixelStorei(l.UNPACK_FLIP_Y_WEBGL,!0),l.texImage2D(l.TEXTURE_2D,0,l.RGBA8,l.RGBA,l.UNSIGNED_BYTE,e),f(e,!0);if(h.a!==g||h.b!==g)return f(e,!0);let v=(e=>EC||=H(e,`#version 300 es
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
`,[`u_a`,`u_b`,`u_strength`,`u_threshold`]))(l),y=z(l);X(u,o,s),K(l,null,o,s,v,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(v.uniforms.u_a,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,m.tex),l.uniform1i(v.uniforms.u_b,1),l.uniform1f(v.uniforms.u_strength,n),l.uniform1f(v.uniforms.u_threshold,r/255)},y);let b=B(u,o,s);return b?(w(`ABA Rebound`,`WebGL2`,`strength=${n}`),b):mn(o,s)},optionTypes:CC,options:wC,defaults:wC,description:`Store A and B, then slam the emphasized beat forward into an extreme overshoot whose cadence can drift off the strict ABA grid`,temporal:!0,requiresGL:!0});const tw={LIVE_GHOST:`LIVE_GHOST`,STROBE:`STROBE`,HOLD_FLASH:`HOLD_FLASH`},nw={mode:{type:R,default:tw.LIVE_GHOST,options:[{name:`Live ghost`,value:tw.LIVE_GHOST,desc:`Blends in a held frame.`},{name:`Strobe`,value:tw.STROBE,desc:`Pulses the brightness only.`},{name:`Hold flash`,value:tw.HOLD_FLASH,desc:`Pulses the brightness and blends in a held frame.`}],desc:`Flicker model: live ghosting, hard strobe brightness, or held-frame flashing`},amount:{type:G,range:[0,1],step:.05,default:.7,desc:`Overall flicker intensity`},flash:{type:G,range:[.5,2.5],step:.05,default:1.5,desc:`Brightness multiplier on the flashed beat`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:15,desc:`Playback speed when using the built-in animation toggle`},animate:{type:F,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},desc:`Keeps running the filter, so that it moves on a still image too`}},rw={mode:nw.mode.default,amount:nw.amount.default,flash:nw.flash.default,animSpeed:nw.animSpeed.default};let iw=null;const aw=()=>({lastHeld:null}),ow=wt(aw,(e,t)=>ye(`flicker:held:${t}`));let sw=aw();var cw=V({name:`Flicker`,func:(e,t=rw)=>{sw=ow(t);let n=t.mode||rw.mode,r=Math.max(0,Math.min(1,Number(t.amount??rw.amount))),i=Math.max(0,Number(t.flash??rw.flash)),a=Number(t._frameIndex??0),o=e.width,s=e.height,c=(a%3+3)%3,l=Y();if(!l)return mn(o,s);let{gl:u,canvas:d}=l,p=L(u,`flicker:held:${g(t)}`,o,s);if((c===0||sw.lastHeld!==p)&&(sw.lastHeld=p,u.bindTexture(u.TEXTURE_2D,p.tex),u.pixelStorei(u.UNPACK_FLIP_Y_WEBGL,!0),u.texImage2D(u.TEXTURE_2D,0,u.RGBA8,u.RGBA,u.UNSIGNED_BYTE,e)),c!==2)return f(e,!0);let m=(e=>iw||=H(e,`#version 300 es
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
`,[`u_source`,`u_held`,`u_amount`,`u_flash`,`u_mode`]))(u),h=z(u);X(d,o,s);let _=L(u,`flicker:source`,o,s);P(u,_,e),K(u,null,o,s,m,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,_.tex),u.uniform1i(m.uniforms.u_source,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,p.tex),u.uniform1i(m.uniforms.u_held,1),u.uniform1f(m.uniforms.u_amount,r),u.uniform1f(m.uniforms.u_flash,i),u.uniform1i(m.uniforms.u_mode,(e=>e===tw.STROBE?1:e===tw.HOLD_FLASH?2:0)(n))},h);let v=B(d,o,s);return v?(w(`Flicker`,`WebGL2`,`mode=${n} amount=${r}`),v):mn(o,s)},optionTypes:nw,options:rw,defaults:rw,description:`Aggressive projector/monitor flicker with live ghost, strobe, and held-frame flash modes`,temporal:!0,requiresGL:!0});const lw={frames:{type:G,range:[1,60],step:1,default:8,label:`Delay`,desc:`How many frames ago the picture is from`}},uw={frames:lw.frames.default},dw=wt(()=>({kept:[],frame:0,shape:0,most:0,paused:null})),fw=(e,t)=>{let n=t.getContext(`2d`);n&&(n.clearRect(0,0,t.width,t.height),n.drawImage(e,0,0,t.width,t.height))},pw=e=>{let t=f(e,!1);return Object.assign(t,{width:16,height:16}),fw(e,t),t.getContext(`2d`)?.getImageData(0,0,16,16).data??/* @__PURE__ */ new Uint8ClampedArray},mw=(e,t)=>e.reduce((e,n,r)=>e+Math.abs(n-t[r]),0)/Math.max(1,e.length);var hw=V({name:`Delay`,func:(e,t=uw)=>{let n=Number(t.frames??uw.frames),r=Math.max(1,Math.min(60,Math.round(Number.isFinite(n)?n:8))),{width:i,height:a}=e,o=dw(t),s=t._frameIndex??0,c=s-o.frame;(!(Math.abs(o.shape/(i/a)-1)<.02)||c<0||t._isAnimating&&c>4)&&Object.assign(o,{kept:[],most:0});let{kept:l}=o,u=()=>{let t=f(e,!1);return fw(l[Math.min(r,l.length-1)],t),t};if(!t._isAnimating){if(l.length===0)return e;let t=pw(e),n=o.paused?mw(t,o.paused)<.5:mw(t,pw(l[0]))<12;return o.paused??=t,n?u():(o.kept=[],e)}Object.assign(o,{frame:s,shape:i/a,most:Math.max(o.most,r),paused:null});let{most:d}=o,p=(c===0?l.shift():void 0)??(l.length>d?l.pop():void 0)??f(e,!1),m=Math.min(1,Math.sqrt(268435456/(i*a*4*(d+1)))),h={width:Math.max(1,Math.round(i*m)),height:Math.max(1,Math.round(a*m))};return(p.width!==h.width||p.height!==h.height)&&Object.assign(p,h),fw(e,p),l.unshift(p),u()},options:uw,optionTypes:lw,defaults:uw,description:`Shows the video as it was some frames ago. On a branch it makes echoes`,temporal:!0,noGL:`it only keeps frames and shows them later`,noWASM:`it only keeps frames and shows them later`});let gw=null;const _w=(e,t,n,r,i)=>{let a=i?n*3:n;if(t.length<a*r)return null;let o=e.createTexture();if(!o)return null;e.bindTexture(e.TEXTURE_2D,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_ALIGNMENT,1);let s=new Uint8Array(a*r);for(let e=0;e<a*r;e++)s[e]=t[e]?255:0;return e.texImage2D(e.TEXTURE_2D,0,e.R8,a,r,0,e.RED,e.UNSIGNED_BYTE,s),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),o},vw=(e,t,n,r)=>{if(t.byteLength!==n*r*4)return null;let{tex:i}=L(e,`freezeFrameGlitch:prev`,n,r);return e.bindTexture(e.TEXTURE_2D,i),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texSubImage2D(e.TEXTURE_2D,0,0,0,n,r,e.RGBA,e.UNSIGNED_BYTE,t),i},yw=(e,t,n,r,i,a,o,s,c)=>{let l=Y();if(!l)return null;let{gl:u,canvas:d}=l,f=(e=>gw||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_prevOutput`,`u_freezeGrid`,`u_hasPrev`,`u_res`,`u_blockSize`,`u_blocksX`,`u_blocksY`,`u_channelIndependent`])})(u),p=z(u);X(d,t,n);let m=L(u,`freezeFrameGlitch:source`,t,n);P(u,m,e);let h=_w(u,o,i,a,s);if(!h)return null;let g=c?vw(u,c,t,n):null;K(u,null,t,n,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.prog.uniforms.u_source,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,g??m.tex),u.uniform1i(f.prog.uniforms.u_prevOutput,1),u.activeTexture(u.TEXTURE2),u.bindTexture(u.TEXTURE_2D,h),u.uniform1i(f.prog.uniforms.u_freezeGrid,2),u.uniform1i(f.prog.uniforms.u_hasPrev,+!!g),u.uniform2f(f.prog.uniforms.u_res,t,n),u.uniform1i(f.prog.uniforms.u_blockSize,r),u.uniform1i(f.prog.uniforms.u_blocksX,i),u.uniform1i(f.prog.uniforms.u_blocksY,a),u.uniform1i(f.prog.uniforms.u_channelIndependent,+!!s)},p);let _=B(d,t,n);return u.deleteTexture(h),_};u(()=>{gw=null});const bw=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},xw=/* @__PURE__ */ new Map,Sw={blockSize:{type:G,range:[8,64],step:4,default:24,desc:`Dimensions of freeze grid cells`},freezeChance:{type:G,range:[0,.5],step:.01,default:.1,desc:`Probability per block per frame of freezing`},thawRate:{type:G,range:[.01,.2],step:.01,default:.05,desc:`Probability of a frozen block unfreezing each frame`},channelIndependent:{type:I,default:!1,desc:`Freeze R/G/B channels independently for color-split glitches`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:12,desc:`How often to redraw an animated still`},animate:{type:F,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`}},Cw={blockSize:Sw.blockSize.default,freezeChance:Sw.freezeChance.default,thawRate:Sw.thawRate.default,channelIndependent:Sw.channelIndependent.default,animSpeed:Sw.animSpeed.default};var ww=V({history:{prevOutput:!0},name:`Freeze Frame Glitch`,func:(e,t=Cw)=>{let n=Number(t.blockSize??Cw.blockSize),r=Number(t.freezeChance??Cw.freezeChance),i=Number(t.thawRate??Cw.thawRate),a=!!(t.channelIndependent??Cw.channelIndependent),o=t._prevOutput??null,s=Number(t._frameIndex??0),c=e.width,l=e.height,u=Math.ceil(c/n),d=Math.ceil(l/n),p=u*d*(a?3:1),m=t._chainIndex??0,h=`${c}x${l}x${p}`,g=xw.get(m);g&&g.size===h&&s!==0||(g={cells:new Uint8Array(p),size:h},xw.set(m,g));let _=g.cells,v=bw(s*7919+31337);for(let e=0;e<p;e++)_[e]&&v()<i?_[e]=0:!_[e]&&v()<r&&(_[e]=1);if(q()&&t._webglAcceleration!==!1){let t=yw(e,c,l,n,u,d,_,a,o??null);if(t)return w(`Freeze Frame Glitch`,`WebGL2`,`block=${n} freeze=${r} thaw=${i}${a?` channelIndep`:``}`),t}let y=f(e,!1),b=e.getContext(`2d`),x=y.getContext(`2d`);if(!b||!x)return e;let S=b.getImageData(0,0,c,l).data,C=new Uint8ClampedArray(S.length);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let r=e*u+t,i=t*n,s=e*n,d=Math.min(i+n,c),f=Math.min(s+n,l);for(let e=s;e<f;e++)for(let t=i;t<d;t++){let n=W(t,e,c);a&&o?(C[n]=_[r*3]?o[n]:S[n],C[n+1]=_[r*3+1]?o[n+1]:S[n+1],C[n+2]=_[r*3+2]?o[n+2]:S[n+2]):_[r]&&o?(C[n]=o[n],C[n+1]=o[n+1],C[n+2]=o[n+2]):(C[n]=S[n],C[n+1]=S[n+1],C[n+2]=S[n+2]),C[n+3]=S[n+3]}}return x.putImageData(new ImageData(C,c,l),0,0),y},optionTypes:Sw,options:Cw,defaults:Cw,description:`Random blocks freeze in time while the rest continues — corrupted buffer aesthetic`,temporal:!0});const Tw={FOREGROUND:`FOREGROUND`,BACKGROUND:`BACKGROUND`,FREEZE_STILL:`FREEZE_STILL`},Ew={TRANSPARENT:`TRANSPARENT`,SOLID:`SOLID`,SOURCE_DIM:`SOURCE_DIM`},eT={FIRST:`FIRST`,AVERAGE:`AVERAGE`},tT={mode:{type:R,options:[{name:`Foreground`,value:Tw.FOREGROUND,desc:`Keeps only what moves.`},{name:`Background`,value:Tw.BACKGROUND,desc:`Removes what moves.`},{name:`Freeze still areas`,value:Tw.FREEZE_STILL,desc:`Freezes everything except movement.`}],default:Tw.FOREGROUND,desc:`Keep moving subjects, reveal the stable background, or freeze still regions while motion stays live`},threshold:{type:G,range:[5,80],step:1,default:20,desc:`Pixel difference needed to classify a region as moving`},feather:{type:G,range:[0,20],step:1,default:5,desc:`Soft edge around the motion mask`},background:{type:R,options:[{name:`Transparent`,value:Ew.TRANSPARENT},{name:`Solid color`,value:Ew.SOLID},{name:`Dim source`,value:Ew.SOURCE_DIM}],default:Ew.TRANSPARENT,desc:`What to show behind the moving subject in foreground mode`,visibleWhen:e=>e.mode===Tw.FOREGROUND},bgColor:{type:M,default:[0,0,0,255],desc:`Background color when using solid background mode`,visibleWhen:e=>e.mode===Tw.FOREGROUND&&e.background===Ew.SOLID},learnRate:{type:G,range:[.001,.1],step:.001,default:.02,desc:`How much of a moving subject still shows through the reconstructed background`,visibleWhen:e=>e.mode===Tw.BACKGROUND},frozenFrame:{type:R,options:[{name:`First`,value:eT.FIRST},{name:`Average`,value:eT.AVERAGE}],default:eT.FIRST,desc:`Reference image used for frozen regions in freeze-still mode (Average uses the EMA background model)`,visibleWhen:e=>e.mode===Tw.FREEZE_STILL}},nT={mode:tT.mode.default,threshold:tT.threshold.default,feather:tT.feather.default,background:tT.background.default,bgColor:tT.bgColor.default,learnRate:tT.learnRate.default,frozenFrame:tT.frozenFrame.default};let rT=null;const iT=/* @__PURE__ */ new Map;var aT=V({history:{ema:!0},name:`Scene Separation`,func:(e,t=nT)=>{let n=String(t.mode??nT.mode),r=Number(t.threshold??nT.threshold),i=Number(t.feather??nT.feather),a=String(t.background??nT.background),o=Array.isArray(t.bgColor)?t.bgColor:nT.bgColor,s=Number(t.learnRate??nT.learnRate),c=String(t.frozenFrame??nT.frozenFrame),l=t._ema??null,u=Number(t._frameIndex??0),d=e.width,f=e.height,p=Y();if(!p)return mn(d,f);let{gl:m,canvas:h}=p,g=(e=>rT||=H(e,`#version 300 es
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
`,[`u_source`,`u_ema`,`u_frozen`,`u_bgColor`,`u_threshold`,`u_feather`,`u_bgBlend`,`u_haveEma`,`u_emaScale`,`u_mode`,`u_bg`,`u_frozenMode`]))(m),_=z(m);X(h,d,f);let v=L(m,`backgroundSubtraction:source`,d,f);P(m,v,e);let y=!!l&&l.length===d*f*4,b=y?ae(m,`backgroundSubtraction:ema`,l,d,f):null,x=Number(t._chainIndex??0),S=L(m,`backgroundSubtraction:frozen:${x}`,d,f),C=n===Tw.FREEZE_STILL&&c===eT.FIRST;C&&(iT.get(x)!==`${d}x${f}`||u===0)&&P(m,S,e),iT.set(x,C?`${d}x${f}`:``);let T=Math.max(0,Math.min(1,s*12));K(m,null,d,f,g,()=>{m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,v.tex),m.uniform1i(g.uniforms.u_source,0),m.activeTexture(m.TEXTURE1),m.bindTexture(m.TEXTURE_2D,b?.tex??v.tex),m.uniform1i(g.uniforms.u_ema,1),m.activeTexture(m.TEXTURE2),m.bindTexture(m.TEXTURE_2D,S.tex),m.uniform1i(g.uniforms.u_frozen,2),m.uniform3f(g.uniforms.u_bgColor,o[0]/255,o[1]/255,o[2]/255),m.uniform1f(g.uniforms.u_threshold,r/255),m.uniform1f(g.uniforms.u_feather,i/255),m.uniform1f(g.uniforms.u_bgBlend,T),m.uniform1f(g.uniforms.u_haveEma,+!!y),m.uniform1f(g.uniforms.u_emaScale,b?.scale??1),m.uniform1i(g.uniforms.u_mode,(e=>e===Tw.BACKGROUND?1:e===Tw.FREEZE_STILL?2:0)(n)),m.uniform1i(g.uniforms.u_bg,(e=>e===Ew.SOLID?1:e===Ew.SOURCE_DIM?2:0)(a)),m.uniform1i(g.uniforms.u_frozenMode,+(c===eT.AVERAGE))},_);let E=B(h,d,f);return E?(w(`Scene Separation`,`WebGL2`,`mode=${n} thr=${r}`),E):mn(d,f)},optionTypes:tT,options:nT,defaults:nT,description:`Separate moving and static regions to isolate foreground, reconstruct the background, or freeze still parts of the scene`,temporal:!0,requiresGL:!0});const oT={LIGHTEN:`LIGHTEN`,AVERAGE:`AVERAGE`,DARKEN:`DARKEN`},sT={LINEAR:`LINEAR`,TAIL:`TAIL`,HEAD:`HEAD`},cT={exposures:{type:G,range:[2,16],step:1,default:8,desc:`Number of ghost copies visible`},interval:{type:G,range:[1,10],step:1,default:2,desc:`Frames between each exposure capture`},blendMode:{type:R,options:[{name:`Lighten (Marey-style stroboscopic)`,value:oT.LIGHTEN},{name:`Average (ghost trails)`,value:oT.AVERAGE},{name:`Darken (dark subject on light bg)`,value:oT.DARKEN}],default:oT.LIGHTEN,desc:`How exposures combine. Lighten keeps the brightest pixel from any exposure (best for bright subject on dark bg).`},fadeMode:{type:R,options:[{name:`Linear (equal weight)`,value:sT.LINEAR},{name:`Tail (oldest fades most)`,value:sT.TAIL},{name:`Head (newest fades most)`,value:sT.HEAD}],default:sT.LINEAR,desc:`Per-exposure weighting (Average mode only)`},isolateSubject:{type:I,default:!1,desc:`Only show moving parts of each exposure (uses EMA background model)`}},lT={exposures:cT.exposures.default,interval:cT.interval.default,blendMode:cT.blendMode.default,fadeMode:cT.fadeMode.default,isolateSubject:cT.isolateSubject.default};let uT=null;const dT=()=>({arrTex:null,arrSize:``,expW:0,expH:0,expCount:0,expHead:0,expFilled:0,frameSinceCapture:0,expInterval:0}),fT=wt(dT,({arrTex:e})=>{e&&Y()?.gl.deleteTexture(e)});let pT=dT(),mT=null;const hT=(e,t,n,r)=>{let i=`${t}x${n}x${r}`;if(pT.arrTex&&pT.arrSize===i)return pT.arrTex;pT.arrTex&&e.deleteTexture(pT.arrTex);let a=e.createTexture();return a?(e.bindTexture(e.TEXTURE_2D_ARRAY,a),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage3D(e.TEXTURE_2D_ARRAY,0,e.RGBA8,t,n,r,0,e.RGBA,e.UNSIGNED_BYTE,null),pT.arrTex=a,pT.arrSize=i,a):null};var gT=V({history:{ema:!0},name:`Chronophotography`,func:(e,t=lT)=>{pT=fT(t);let n=Math.max(2,Math.min(16,Math.round(Number(t.exposures??lT.exposures)))),r=Math.max(1,Math.round(Number(t.interval??lT.interval))),i=String(t.blendMode??lT.blendMode),a=String(t.fadeMode??lT.fadeMode),o=!!(t.isolateSubject??lT.isolateSubject),s=t._ema??null,c=Number(t._frameIndex??0),l=e.width,u=e.height,d=Y();if(!d)return mn(l,u);let{gl:f,canvas:p}=d,m=(e=>uT||=H(e,`#version 300 es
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

  for (int i = 0; i < 16; i++) {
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
`,[`u_frames`,`u_ema`,`u_filled`,`u_oldestLayer`,`u_capacity`,`u_blendMode`,`u_fadeMode`,`u_isolate`,`u_haveEma`]))(f),h=z(f);X(p,l,u),(pT.expW!==l||pT.expH!==u||pT.expCount!==n||pT.expInterval!==r||c===0)&&(pT.expW=l,pT.expH=u,pT.expCount=n,pT.expInterval=r,pT.expHead=0,pT.expFilled=0,pT.frameSinceCapture=r);let g=hT(f,l,u,n);if(!g)return mn(l,u);if(pT.frameSinceCapture++,pT.frameSinceCapture>=r){let t=pT.expHead%n;f.bindTexture(f.TEXTURE_2D_ARRAY,g),f.pixelStorei(f.UNPACK_FLIP_Y_WEBGL,!0),f.texSubImage3D(f.TEXTURE_2D_ARRAY,0,0,0,t,l,u,1,f.RGBA,f.UNSIGNED_BYTE,e),pT.expHead++,pT.expFilled=Math.min(pT.expFilled+1,n),pT.frameSinceCapture=0}if(pT.expFilled===0){let t=L(f,`chronophotography:passthrough`,l,u);return P(f,t,e),e}let _=L(f,`chronophotography:ema`,l,u),v=!1;if(s&&s.length===l*u*4){mT&&mT.length===s.length||(mT=new Uint8ClampedArray(s.length));for(let e=0;e<s.length;e++)mT[e]=s[e];f.bindTexture(f.TEXTURE_2D,_.tex),f.pixelStorei(f.UNPACK_FLIP_Y_WEBGL,!0),f.texSubImage2D(f.TEXTURE_2D,0,0,0,l,u,f.RGBA,f.UNSIGNED_BYTE,mT),v=!0}let y=((pT.expHead-pT.expFilled)%n+n)%n;K(f,null,l,u,m,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D_ARRAY,g),f.uniform1i(m.uniforms.u_frames,0),f.activeTexture(f.TEXTURE1),f.bindTexture(f.TEXTURE_2D,_.tex),f.uniform1i(m.uniforms.u_ema,1),f.uniform1i(m.uniforms.u_filled,pT.expFilled),f.uniform1i(m.uniforms.u_oldestLayer,y),f.uniform1i(m.uniforms.u_capacity,n),f.uniform1i(m.uniforms.u_blendMode,(e=>e===oT.AVERAGE?1:e===oT.DARKEN?2:0)(i)),f.uniform1i(m.uniforms.u_fadeMode,(e=>e===sT.TAIL?1:e===sT.HEAD?2:0)(a)),f.uniform1f(m.uniforms.u_isolate,+!!o),f.uniform1f(m.uniforms.u_haveEma,+!!v)},h);let b=B(p,l,u);return b?(w(`Chronophotography`,`WebGL2`,`exp=${n} blend=${i}`),b):mn(l,u)},optionTypes:cT,options:lT,defaults:lT,description:`Multiple exposures of moving subjects — Marey's stroboscopic photography`,temporal:!0,requiresGL:!0});const _T={strength:{type:G,range:[0,3],step:.1,default:1.5,desc:`Intensity of the complementary ghost`},threshold:{type:G,range:[5,80],step:1,default:20,desc:`Minimum scene change before a ghost appears`}},vT={strength:_T.strength.default,threshold:_T.threshold.default};let yT=null;const bT=(e,t,n,r)=>{if(t.emaTex&&t.emaW===n&&t.emaH===r)return t.emaTex;t.emaTex&&e.deleteTexture(t.emaTex);let i=e.createTexture();return i?(e.bindTexture(e.TEXTURE_2D,i),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,n,r,0,e.RGBA,e.UNSIGNED_BYTE,null),t.emaTex=i,t.emaW=n,t.emaH=r,t.emaBuf=null,i):null};var xT=V({history:{ema:!0},name:`After-Image`,func:(e,t=vT)=>{let n=Number(t.strength??vT.strength),r=Number(t.threshold??vT.threshold),i=t._ema??null,a=e.width,o=e.height;if(q()&&t._webglAcceleration!==!1&&i){let t=Y();if(t){let{gl:s,canvas:c}=t,l=(e=>yT||={ai:H(e,`#version 300 es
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
`,[`u_source`,`u_ema`,`u_strength`,`u_threshold`]),emaTex:null,emaW:0,emaH:0,emaBuf:null})(s),u=z(s);X(c,a,o);let d=L(s,`afterImage:source`,a,o);P(s,d,e);let f=bT(s,l,a,o);if(f){l.emaBuf&&l.emaBuf.length===i.length||(l.emaBuf=new Uint8ClampedArray(i.length));let e=l.emaBuf;e.set(i),s.bindTexture(s.TEXTURE_2D,f),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!0),s.texSubImage2D(s.TEXTURE_2D,0,0,0,a,o,s.RGBA,s.UNSIGNED_BYTE,e),K(s,null,a,o,l.ai,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,d.tex),s.uniform1i(l.ai.uniforms.u_source,0),s.activeTexture(s.TEXTURE1),s.bindTexture(s.TEXTURE_2D,f),s.uniform1i(l.ai.uniforms.u_ema,1),s.uniform1f(l.ai.uniforms.u_strength,n),s.uniform1f(l.ai.uniforms.u_threshold,r)},u);let t=B(c,a,o);if(t)return w(`After-Image`,`WebGL2`,`strength=${n} thresh=${r}`),t}}}N(`After-Image`,!1,i?`fallback JS`:`no EMA yet`);let s=f(e,!1),c=e.getContext(`2d`),l=s.getContext(`2d`);if(!c||!l)return e;let u=c.getImageData(0,0,a,o).data,d=new Uint8ClampedArray(u.length);if(!i)return d.set(u),l.putImageData(new ImageData(d,a,o),0,0),s;for(let e=0;e<u.length;e+=4){let t=u[e],a=u[e+1],o=u[e+2],s=i[e],c=i[e+1],l=i[e+2],f=(s-t+(c-a)+(l-o))/3,p=0;f>r&&(p=Math.min(1,(f-r)/80)*n*.5);let m=255-s,h=255-c,g=255-l;d[e]=Math.min(255,Math.max(0,Math.round(t+(m-t)*p))),d[e+1]=Math.min(255,Math.max(0,Math.round(a+(h-a)*p))),d[e+2]=Math.min(255,Math.max(0,Math.round(o+(g-o)*p))),d[e+3]=u[e+3]}return l.putImageData(new ImageData(d,a,o),0,0),s},optionTypes:_T,options:vT,defaults:vT,description:`Complementary-colored ghost when bright objects move away — retinal fatigue simulation`,temporal:!0});u(()=>{yT=null});const ST=(e,t=0)=>Number.isFinite(e)?e:t,CT=e=>Math.max(0,Math.min(1,ST(e))),wT=(e,t,n)=>{let r=CT(e),i=Math.max(0,Math.min(40,ST(t)));return(r-CT(n))*i},TT=(e,t)=>{let[n,r,i]=e.map(e=>ST(e)),[a,o,s]=t.map(e=>ST(e));return[.4561*n+.500484*r+.176381*i-.0434706*a-.0879388*o-.00155529*s,-.0400822*n-.0378246*r-.0157589*i+.378476*a+.73364*o-.0184503*s,-.0152161*n-.0205971*r-.00546856*i-.0721527*a-.112961*o+1.2264*s]},ET={RED_CYAN:`RED_CYAN`,RED_GREEN:`RED_GREEN`,MAGENTA_GREEN:`MAGENTA_GREEN`,YELLOW_BLUE:`YELLOW_BLUE`},eE={LUMINANCE:`LUMINANCE`,EDGE:`EDGE`,CONSTANT:`CONSTANT`,SHAPE:`SHAPE`},tE={strength:{type:G,range:[0,40],step:.5,default:12,desc:`Maximum total horizontal disparity between the synthetic eye views`},convergence:{type:G,range:[0,1],step:.01,default:.5,desc:`Depth proxy placed at zero disparity; lower and higher values cross in opposite directions`},mode:{type:R,options:[{name:`Optimized red / cyan`,value:ET.RED_CYAN},{name:`Grayscale red / green`,value:ET.RED_GREEN},{name:`Grayscale magenta / green`,value:ET.MAGENTA_GREEN},{name:`Grayscale yellow / blue`,value:ET.YELLOW_BLUE}],default:ET.RED_CYAN,desc:`Glasses color pair; red/cyan uses the Dubois least-squares projection`},depthSource:{type:R,options:[{name:`Luminance relief`,value:eE.LUMINANCE},{name:`Guessed shape`,value:eE.SHAPE,desc:`Things stand out from the background, whatever their color.`},{name:`Edge relief`,value:eE.EDGE},{name:`Flat plane`,value:eE.CONSTANT}],default:eE.LUMINANCE,desc:`Single-image proxy used to synthesize disparity; it is not true scene depth`}},nE={strength:tE.strength.default,convergence:tE.convergence.default,mode:tE.mode.default,depthSource:tE.depthSource.default},rE={RED_CYAN:0,RED_GREEN:1,MAGENTA_GREEN:2,YELLOW_BLUE:3},iE={LUMINANCE:0,EDGE:1,CONSTANT:2,SHAPE:3};let aE=null;var oE=V({name:`Anaglyph`,func:(e,t=nE)=>{let n={...nE,...t},{strength:r,convergence:i,mode:a,depthSource:o}=n,s=e.width,c=e.height;if(q()&&n._webglAcceleration!==!1){let t=Y();if(t){let{gl:n,canvas:l}=t,u=(e=>aE||={ana:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_strength`,`u_convergence`,`u_mode`,`u_depthSource`,`u_shape`])})(n),d=z(n);X(l,s,c);let f=L(n,`anaglyph:source`,s,c);P(n,f,e);let p=o===eE.SHAPE?_e(n,f,s,c):null;K(n,null,s,c,u.ana,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,f.tex),n.uniform1i(u.ana.uniforms.u_source,0),n.uniform2f(u.ana.uniforms.u_res,s,c),n.uniform1f(u.ana.uniforms.u_strength,r),n.uniform1f(u.ana.uniforms.u_convergence,i),n.uniform1i(u.ana.uniforms.u_mode,rE[a]??0),p&&(n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,p.tex),n.uniform1i(u.ana.uniforms.u_shape,1));let e=p||o!==eE.SHAPE;n.uniform1i(u.ana.uniforms.u_depthSource,e?iE[o]??0:0)},d);let m=B(l,s,c);if(m)return w(`Anaglyph`,`WebGL2`,`${a} ${o}`),m}}N(`Anaglyph`,!1,`fallback JS`);let l=f(e,!1),u=e.getContext(`2d`),d=l.getContext(`2d`);if(!u||!d)return e;let p=u.getImageData(0,0,s,c).data,m=new Uint8ClampedArray(p.length),g=o===eE.CONSTANT?null:re(p,s,c),_=o===eE.EDGE&&g?en(g,s,c).magnitude:null,v=[0,0,0,0],y=[0,0,0,0],b=e=>{let t=h(0,255,e)/255;return t<=.04045?t/12.92:((t+.055)/1.055)**2.4},x=e=>{let t=h(0,1,e),n=t<=.0031308?t*12.92:1.055*t**(1/2.4)-.055;return Math.round(n*255)};for(let e=0;e<c;e++)for(let t=0;t<s;t++){let n=W(t,e,s),l=o===eE.CONSTANT?1:o===eE.EDGE?Math.min(1,(_[e*s+t]||0)/255):(g[e*s+t]||0)/255,u=wT(l,r,i);gr(p,s,c,t-u*.5,e,v),gr(p,s,c,t+u*.5,e,y);let d=[b(v[0]),b(v[1]),b(v[2])],f=[b(y[0]),b(y[1]),b(y[2])],h;if(a===ET.RED_CYAN)h=TT(d,f);else if(a===ET.RED_GREEN)h=[.2126*d[0]+.7152*d[1]+.0722*d[2],.2126*f[0]+.7152*f[1]+.0722*f[2],0];else if(a===ET.MAGENTA_GREEN){let e=.2126*d[0]+.7152*d[1]+.0722*d[2];h=[e,.2126*f[0]+.7152*f[1]+.0722*f[2],e]}else{let e=.2126*d[0]+.7152*d[1]+.0722*d[2];h=[e,e,.2126*f[0]+.7152*f[1]+.0722*f[2]]}m[n]=x(h[0]),m[n+1]=x(h[1]),m[n+2]=x(h[2]),m[n+3]=p[n+3]}return d.putImageData(new ImageData(m,s,c),0,0),l},optionTypes:tE,options:nE,defaults:nE,description:`Single-image synthetic stereo anaglyph with convergence-centered disparity and a linear-light Dubois red/cyan projection`});const sE={RGB:0,R:1,G:2,B:3,LUMA:4,REFERENCE:5},cE=JSON.stringify([[0,0],[255,255]]),lE=e=>{try{let t=JSON.parse(e);if(!Array.isArray(t))return[[0,0],[255,255]];let n=t.filter(e=>Array.isArray(e)&&e.length>=2).map(e=>{let t=Number(e[0]),n=Number(e[1]),r=t<=1&&n<=1?t*255:t,i=t<=1&&n<=1?n*255:n;return[Math.max(0,Math.min(255,Math.round(r))),Math.max(0,Math.min(255,Math.round(i)))]}).sort((e,t)=>e[0]-t[0]);return n.length<2?[[0,0],[255,255]]:(n[0][0]!==0&&n.unshift([0,n[0][1]]),n[n.length-1][0]!==255&&n.push([255,n[n.length-1][1]]),n)}catch{return[[0,0],[255,255]]}},uE=e=>{let t=/* @__PURE__ */ new Uint8Array(256),n=0;for(let r=0;r<256;r++){for(;n<e.length-2&&r>e[n+1][0];)n++;let[i,a]=e[n],[o,s]=e[Math.min(n+1,e.length-1)],c=o===i?0:(r-i)/(o-i);t[r]=Math.max(0,Math.min(255,Math.round(a+(s-a)*c)))}return t},dE={channel:{type:R,options:[{name:`RGB`,value:`RGB`},{name:`Red`,value:`R`},{name:`Green`,value:`G`},{name:`Blue`,value:`B`},{name:`Match reference image`,value:`REFERENCE`,desc:`Match each RGB channel to another picture. Only the curves are saved.`},{name:`Luma`,value:`LUMA`}],default:`RGB`,desc:`Which channel is remapped by the curve`},reference:{type:rn,default:``,referenceImage:!0,visibleWhen:e=>e.channel===`REFERENCE`,desc:`Match the input to a local image. Saved as JSON containing three arrays of 33 channel values, from 0 to 255.`},amount:{type:G,range:[0,100],step:1,default:80,visibleWhen:e=>e.channel===`REFERENCE`,desc:`Strength of the reference grade`},points:{visibleWhen:e=>e.channel!==`REFERENCE`,type:t,default:cE,desc:`Tone curve editor. Points are still stored as JSON pairs for saved chains and URLs.`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},fE={reference:``,amount:80,channel:dE.channel.default,points:dE.points.default,palette:{...dE.palette.default,options:{levels:256}}};let pE=null,mE=null;const hE=e=>{if(mE)return mE;let t=e.createTexture();return t?(e.bindTexture(e.TEXTURE_2D,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),mE=t,t):null},gE=(e,t,n)=>{e.bindTexture(e.TEXTURE_2D,t),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,256,1,0,e.RGBA,e.UNSIGNED_BYTE,n),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0)};function _E(e){let t=/* @__PURE__ */ new Uint8Array(1024);if(e.channel!==`REFERENCE`){let n=uE(lE(String(e.points??cE)));for(let e=0;e<256;e++)t[4*e]=n[e];return t}let n=[];try{let t=JSON.parse(String(e.reference));Array.isArray(t)&&t.length===3&&t.every(e=>Array.isArray(e)&&e.length===33&&e.every(e=>Number.isFinite(e)&&e>=0&&e<=255))&&(n=t)}catch{}let r=Math.max(0,Math.min(1,Number(e.amount??80)/100));for(let e=0;e<256;e++){let i=e>>3,a=e%8/(i===31?7:8);for(let o=0;o<3;o++){let s=n[o];t[4*e+o]=s?Math.round(e+r*(s[i]+a*(s[i+1]-s[i])-e)):e}}return t}var vE=V({name:`Curves`,func:(e,t=fE)=>{let{channel:n,palette:r}=t,i=e.width,a=e.height,o=_E(t),s=Y();if(!s)return e;let{gl:c,canvas:l}=s,u=(e=>pE||={cv:H(e,`#version 300 es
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
`,[`u_source`,`u_lut`,`u_channel`,`u_levels`])})(c),d=z(c),f=hE(c);if(!f)return e;gE(c,f,o),X(l,i,a);let p=L(c,`curves:source`,i,a);P(c,p,e);let m=Z(r);K(c,null,i,a,u.cv,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(u.cv.uniforms.u_source,0),c.activeTexture(c.TEXTURE1),c.bindTexture(c.TEXTURE_2D,f),c.uniform1i(u.cv.uniforms.u_lut,1),c.uniform1i(u.cv.uniforms.u_channel,sE[n]??0);let e=r.options;c.uniform1f(u.cv.uniforms.u_levels,m?e?.levels??256:256)},d);let h=B(l,i,a);if(!h)return e;let g=m?h:v(h,i,a,r);return w(`Curves`,`WebGL2`,`channel=${n}${m?``:` +palettePass`}`),g??e},optionTypes:dE,options:fE,defaults:fE,requiresGL:!0,colorOperation:e=>Z(e.palette)?{kind:`curve`,channel:sE[String(e.channel)]??0,lut:_E(e)}:void 0});u(()=>{mE=null});let yE=null;const bE=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>yE||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_stitchSize`,`u_gapBetween`,`u_threadMode`,`u_fabricColor`])})(c),d=z(c);X(l,t,n);let f=L(c,`crossStitch:source`,t,n);return P(c,f,e),K(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.prog.uniforms.u_source,0),c.uniform2f(u.prog.uniforms.u_res,t,n),c.uniform1f(u.prog.uniforms.u_stitchSize,r),c.uniform1f(u.prog.uniforms.u_gapBetween,i),c.uniform1i(u.prog.uniforms.u_threadMode,+!!o),c.uniform3f(u.prog.uniforms.u_fabricColor,a[0],a[1],a[2])},d),B(l,t,n)},xE={SOURCE:`SOURCE`,PALETTE:`PALETTE`},SE={stitchSize:{type:G,range:[4,32],step:1,default:12,desc:`Size of each stitched tile in pixels`},threadColor:{type:R,options:[{name:`Source color`,value:xE.SOURCE},{name:`Palette-mapped`,value:xE.PALETTE}],default:xE.SOURCE,desc:`How stitch thread colors are chosen`},fabricColor:{type:M,default:[240,232,214],desc:`Fabric base color behind the stitches`},gapBetween:{type:G,range:[0,4],step:1,default:1,desc:`Padding between neighboring stitched tiles`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},CE={stitchSize:SE.stitchSize.default,threadColor:SE.threadColor.default,fabricColor:SE.fabricColor.default,gapBetween:SE.gapBetween.default,palette:{...SE.palette.default,options:{levels:256}}};var wE=V({name:`Cross Stitch`,func:(e,t=CE)=>{let{stitchSize:n,threadColor:r,fabricColor:i,gapBetween:a,palette:o}=t,s=e.width,c=e.height,l=Z(o),u=r===xE.PALETTE&&!l,d=u?ve(o,b(i[0],i[1],i[2],255),o.options):[i[0],i[1],i[2]],f=bE(e,s,c,n,a,[d[0],d[1],d[2]],r===xE.PALETTE);if(!f)return e;let p=u?v(f,s,c,o):f;return w(`Cross Stitch`,`WebGL2`,`size=${n} mode=${r}${u?`+palettePass`:``}`),p??e},optionTypes:SE,options:CE,defaults:CE,requiresGL:!0});const TE={BLACK:`BLACK`,ORIGINAL:`ORIGINAL`},EE={gain:{type:G,range:[.5,5],step:.1,default:2,desc:`Strength of the motion-reactive echo against the static background`},baseline:{type:R,options:[{name:`Black`,value:TE.BLACK},{name:`Original`,value:TE.ORIGINAL}],default:TE.ORIGINAL,desc:`Whether the stable parts of the image stay visible or fall to black`}},eD={gain:EE.gain.default,baseline:EE.baseline.default};let tD=null;var nD=V({history:{ema:!0},name:`Echo Combiner`,func:(e,t=eD)=>{let n=Number(t.gain??eD.gain),r=String(t.baseline??eD.baseline),i=t._ema??null,a=e.width,o=e.height,s=Y();if(!s)return mn(a,o);let{gl:c,canvas:l}=s,u=(e=>tD||=H(e,`#version 300 es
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
`,[`u_source`,`u_ema`,`u_gain`,`u_baseline`,`u_haveEma`,`u_emaScale`]))(c),d=z(c);X(l,a,o);let f=L(c,`echoCombiner:source`,a,o);P(c,f,e);let p=!!i&&i.length===a*o*4,m=p?ae(c,`echoCombiner:ema`,i,a,o):null;K(c,null,a,o,u,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.uniforms.u_source,0),c.activeTexture(c.TEXTURE1),c.bindTexture(c.TEXTURE_2D,m?.tex??f.tex),c.uniform1i(u.uniforms.u_ema,1),c.uniform1f(u.uniforms.u_gain,n),c.uniform1i(u.uniforms.u_baseline,+(r===TE.ORIGINAL)),c.uniform1f(u.uniforms.u_haveEma,+!!p),c.uniform1f(u.uniforms.u_emaScale,m?.scale??1)},d);let h=B(l,a,o);return h?(w(`Echo Combiner`,`WebGL2`,`gain=${n} baseline=${r}`),h):mn(a,o)},optionTypes:EE,options:eD,defaults:eD,description:`Amplify the difference from the recent average so moving regions resonate while static ones stay grounded`,temporal:!0,requiresGL:!0});let rD=null;const iD=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>rD||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_inkA`,`u_inkB`,`u_paper`,`u_curve`])})(c),d=z(c);X(l,t,n);let f=L(c,`duplexPrint:source`,t,n);return P(c,f,e),K(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.prog.uniforms.u_source,0),c.uniform3f(u.prog.uniforms.u_inkA,r[0]/255,r[1]/255,r[2]/255),c.uniform3f(u.prog.uniforms.u_inkB,i[0]/255,i[1]/255,i[2]/255),c.uniform3f(u.prog.uniforms.u_paper,a[0]/255,a[1]/255,a[2]/255),c.uniform1f(u.prog.uniforms.u_curve,o)},d),B(l,t,n)},aD={inkA:{type:M,default:[28,24,24],desc:`Shadow ink color used for the darker end of the print`},inkB:{type:M,default:[194,58,58],desc:`Accent ink color carried through shadows and midtones, clearing in paper highlights`},mixCurve:{type:G,range:[.5,2],step:.05,default:1,desc:`Bias toward the dark or accent plate across the tonal ramp`},paperColor:{type:M,default:[244,237,224],desc:`Paper stock color visible under the duplex inks`}},oD={inkA:aD.inkA.default,inkB:aD.inkB.default,mixCurve:aD.mixCurve.default,paperColor:aD.paperColor.default};var sD=V({name:`Duplex Print`,func:(e,t=oD)=>{let{inkA:n,inkB:r,mixCurve:i,paperColor:a}={...oD,...t},o=e.width,s=e.height,c=iD(e,o,s,[n[0],n[1],n[2]],[r[0],r[1],r[2]],[a[0],a[1],a[2]],i);return c?(w(`Duplex Print`,`WebGL2`,`curve=${i}`),c):e},optionTypes:aD,options:oD,defaults:oD,description:`Two-ink duplex print with sequential accent and dark plates that clear into visible paper highlights`,requiresGL:!0});let cD=null;const lD=(e,t,n,r,i,a,o,s,c)=>{let l=Y();if(!l)return null;let{gl:u,canvas:d}=l,f=(e=>cD||={facet:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_facetSize`,`u_jitter`,`u_seamWidth`,`u_lineColor`,`u_seed`,`u_sourcePremultiplied`]),blur:H(e,`#version 300 es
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
`,[`u_input`,`u_res`,`u_dir`,`u_radius`,`u_inputPremultiplied`])})(u),p=z(u);X(d,t,n);let m=L(u,`facet:source`,t,n);P(u,m,e);let h=m.tex;if(s){let e=Math.max(1,Math.min(32,Math.round(r/2))),i=L(u,`facet:blurH`,t,n),a=L(u,`facet:blurV`,t,n);K(u,i,t,n,f.blur,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.blur.uniforms.u_input,0),u.uniform2f(f.blur.uniforms.u_res,t,n),u.uniform2f(f.blur.uniforms.u_dir,1/t,0),u.uniform1i(f.blur.uniforms.u_radius,e),u.uniform1i(f.blur.uniforms.u_inputPremultiplied,0)},p),K(u,a,t,n,f.blur,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,i.tex),u.uniform1i(f.blur.uniforms.u_input,0),u.uniform2f(f.blur.uniforms.u_res,t,n),u.uniform2f(f.blur.uniforms.u_dir,0,1/n),u.uniform1i(f.blur.uniforms.u_radius,e),u.uniform1i(f.blur.uniforms.u_inputPremultiplied,1)},p),h=a.tex}let g=Number.isFinite(c)?Math.max(0,Math.round(c))>>>0:1;return K(u,null,t,n,f.facet,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,h),u.uniform1i(f.facet.uniforms.u_source,0),u.uniform2f(f.facet.uniforms.u_res,t,n),u.uniform1f(f.facet.uniforms.u_facetSize,r),u.uniform1f(f.facet.uniforms.u_jitter,i),u.uniform1f(f.facet.uniforms.u_seamWidth,a),u.uniform3f(f.facet.uniforms.u_lineColor,o[0],o[1],o[2]),u.uniform1ui(f.facet.uniforms.u_seed,g||1),u.uniform1i(f.facet.uniforms.u_sourcePremultiplied,+!!s)},p),B(d,t,n)},uD={AVERAGE:`AVERAGE`,CENTER:`CENTER`},dD={facetSize:{type:G,range:[6,64],step:1,default:18,desc:`Average width of each faceted cell`},jitter:{type:G,range:[0,1],step:.05,default:.35,desc:`Randomize each cell center for a less rigid grid`},seed:{type:G,range:[0,9999],step:1,default:1618,desc:`Deterministic layout variation independent of size and jitter`},seamWidth:{type:G,range:[0,6],step:1,default:1,desc:`Dark seam width between facets`},lineColor:{type:M,default:[28,26,24],desc:`Color of the facet seams`},fillMode:{type:R,options:[{name:`Local mean`,value:uD.AVERAGE},{name:`Center sample`,value:uD.CENTER}],default:uD.AVERAGE,desc:`Use a nearby square-window mean or sample the exact cell center`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},fD={facetSize:dD.facetSize.default,jitter:dD.jitter.default,seed:dD.seed.default,seamWidth:dD.seamWidth.default,lineColor:dD.lineColor.default,fillMode:dD.fillMode.default,palette:{...dD.palette.default,options:{levels:256}}};var pD=V({name:`Facet`,func:(e,t=fD)=>{let n=t.facetSize??fD.facetSize,r=t.jitter??fD.jitter,i=t.seed??fD.seed,a=t.seamWidth??fD.seamWidth,o=t.lineColor??fD.lineColor,s=t.fillMode??fD.fillMode,c=t.palette??fD.palette,l=e.width,u=e.height,d=lD(e,l,u,Math.max(1,Math.round(n)),r,Math.max(0,Math.round(a)),[o[0],o[1],o[2]],s===uD.AVERAGE,Math.max(0,Math.round(i)));if(!d)return e;let f=Z(c),p=f?d:v(d,l,u,c);return w(`Facet`,`WebGL2`,`size=${n} fill=${s}${f?``:`+palettePass`}`),p??e},options:fD,optionTypes:dD,defaults:fD,description:`Break the image into seeded faceted planes with antialiased seams and center or local-mean color`,requiresGL:!0});const mD={LOW:`LOW`,HIGH:`HIGH`,BAND:`BAND`},hD={mode:{type:R,options:[{name:`Low-pass`,value:mD.LOW,desc:`Keeps broad shapes and blurs detail.`},{name:`High-pass`,value:mD.HIGH,desc:`Keeps edges and fine detail.`},{name:`Band-pass`,value:mD.BAND,desc:`Keeps detail of a chosen size.`}],default:mD.HIGH,desc:`Which frequency band to keep`},radius:{type:G,range:[1,24],step:1,default:6,desc:`Approximate cutoff radius for the low-frequency blur`},bandWidth:{type:G,range:[1,24],step:1,default:6,desc:`Additional blur width used for the outer edge of band-pass mode`},gain:{type:G,range:[0,4],step:.05,default:1.5,desc:`Boost the kept band before remapping back into the image`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},gD={mode:hD.mode.default,radius:hD.radius.default,bandWidth:hD.bandWidth.default,gain:hD.gain.default,palette:{...hD.palette.default,options:{levels:256}}},_D=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_lowA;
uniform sampler2D u_lowB;
uniform float u_gain;
uniform int   u_mode;          // 0 LOW, 1 HIGH, 2 BAND
uniform int   u_paletteLevels;

${j}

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
`;let vD=null,yD=null,bD=null;const xD=(e,t,n,r,i,a,o,s)=>{let c=hc(s),l=(e=>vD||=H(e,`#version 300 es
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
`,[`u_source`,`u_texel`,`u_radius`,`u_sigma`]))(e),u=(e=>yD||=H(e,`#version 300 es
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
`,[`u_source`,`u_texel`,`u_radius`,`u_sigma`]))(e),d=L(e,a,n,r),f=L(e,o,n,r);return K(e,d,n,r,l,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,i),e.uniform1i(l.uniforms.u_source,0),e.uniform2f(l.uniforms.u_texel,1/n,1/r),e.uniform1i(l.uniforms.u_radius,s),e.uniform1f(l.uniforms.u_sigma,c)},t),K(e,f,n,r,u,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,d.tex),e.uniform1i(u.uniforms.u_source,0),e.uniform2f(u.uniforms.u_texel,1/n,1/r),e.uniform1i(u.uniforms.u_radius,s),e.uniform1f(u.uniforms.u_sigma,c)},t),f};var SD=V({name:`Frequency Filter`,func:(e,t=gD)=>{let n=pt(t.mode,[mD.LOW,mD.HIGH,mD.BAND],gD.mode),r=U(t.radius,gD.radius,1,24,!0),i=U(t.bandWidth,gD.bandWidth,1,24,!0),a=U(t.gain,gD.gain,0,4,!1),o=t.palette??gD.palette,s=e.width,c=e.height,l=Y();if(!l)return mn(s,c);let{gl:u,canvas:d}=l,f=z(u);X(d,s,c);let p=L(u,`frequencyFilter:source`,s,c);P(u,p,e);let m=xD(u,f,s,c,p.tex,`frequencyFilter:tempA`,`frequencyFilter:lowA`,r),h=n===mD.BAND?xD(u,f,s,c,p.tex,`frequencyFilter:tempB`,`frequencyFilter:lowB`,r+i):m,g=o.options,_=o===gD.palette||o.name===`nearest`,y=_?g?.levels??256:256,b=(e=>bD||=H(e,_D,[`u_source`,`u_lowA`,`u_lowB`,`u_gain`,`u_mode`,`u_paletteLevels`]))(u);K(u,null,s,c,b,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,p.tex),u.uniform1i(b.uniforms.u_source,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(b.uniforms.u_lowA,1),u.activeTexture(u.TEXTURE2),u.bindTexture(u.TEXTURE_2D,h.tex),u.uniform1i(b.uniforms.u_lowB,2),u.uniform1f(b.uniforms.u_gain,a),u.uniform1i(b.uniforms.u_mode,(e=>e===mD.LOW?0:e===mD.BAND?2:1)(n)),u.uniform1i(b.uniforms.u_paletteLevels,Math.max(1,Math.min(256,Math.round(y))))},f);let x=B(d,s,c);if(!x)return mn(s,c);let S=_||Z(o),C=S?x:v(x,s,c,o,t._wasmAcceleration!==!1)||x;return w(`Frequency Filter`,`WebGL2`,`mode=${n} r=${r}${S?``:`+palettePass`}`),C},optionTypes:hD,options:gD,defaults:gD,description:`Low, high, or mid-band frequency separation via Gaussian (and difference-of-Gaussian) spatial-domain filtering`,requiresGL:!0});const CD={twist:{type:G,range:[-2,2],step:.01,default:.3,desc:`Twist per log-radius step (controls the spiral tightness)`},rInner:{type:G,range:[1,200],step:1,default:40,desc:`Inner radius (px)`},rOuter:{type:G,range:[10,2048],step:1,default:400,desc:`Outer radius (px)`},angle:{type:G,range:[0,360],step:1,default:0,desc:`Overall rotation (degrees)`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},wD={twist:CD.twist.default,rInner:CD.rInner.default,rOuter:CD.rOuter.default,angle:CD.angle.default,palette:{...CD.palette.default,options:{levels:256}}};let TD=null;var ED=V({name:`Droste`,func:(e,t=wD)=>{let{twist:n,angle:r,palette:i}=t,a=Math.max(1,Math.min(t.rInner,t.rOuter)),o=Math.max(a*1.1,t.rInner,t.rOuter),s=e.width,c=e.height;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:l,canvas:u}=t,d=(e=>TD||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_twist`,`u_rInner`,`u_rOuter`,`u_angle`,`u_levels`])})(l),f=z(l);X(u,s,c);let p=L(l,`droste:source`,s,c);P(l,p,e),l.bindTexture(l.TEXTURE_2D,p.tex),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MAG_FILTER,l.LINEAR),K(l,null,s,c,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform2f(d.prog.uniforms.u_res,s,c),l.uniform1f(d.prog.uniforms.u_twist,n),l.uniform1f(d.prog.uniforms.u_rInner,a),l.uniform1f(d.prog.uniforms.u_rOuter,o),l.uniform1f(d.prog.uniforms.u_angle,r*Math.PI/180);let e=Z(i),t=i.options;l.uniform1f(d.prog.uniforms.u_levels,e?t?.levels??256:256)},f);let m=B(u,s,c);if(m){let e=Z(i),t=e?m:v(m,s,c,i);if(t)return w(`Droste`,`WebGL2`,`twist=${n} r=[${a},${o}]${e?``:`+palettePass`}`),t}}}return N(`Droste`,!1,`needs WebGL2`),f(e,!0)},optionTypes:CD,options:wD,defaults:wD,description:`Log-polar spiral recursion — pulls the image into itself Escher-style. Twist controls the spiral, rInner/rOuter bound the recursion radius`,noWASM:`Pure per-pixel warp; GL natural fit.`});const eO={cylinderRadius:{type:G,range:[10,400],step:1,default:80,desc:`Mirror radius (px) — below this is the 'reflection' view`},maxRadius:{type:G,range:[50,2048],step:1,default:500,desc:`Outer radius of the distorted annulus`},twist:{type:G,range:[0,360],step:1,default:0,desc:`Angular twist around the cylinder (degrees)`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},tO={cylinderRadius:eO.cylinderRadius.default,maxRadius:eO.maxRadius.default,twist:eO.twist.default,palette:{...eO.palette.default,options:{levels:256}}};let nO=null;var rO=V({name:`Anamorphic Cylinder`,func:(e,t=tO)=>{let n=U(t.cylinderRadius,tO.cylinderRadius,10,400,!0),r=U(t.maxRadius,tO.maxRadius,50,2048,!0),i=U(t.twist,tO.twist,0,360),a=t.palette??tO.palette,o=e.width,s=e.height;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:c,canvas:l}=t,u=(e=>nO||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_cylR`,`u_maxR`,`u_twist`,`u_levels`])})(c),d=z(c);X(l,o,s);let f=L(c,`anamorph:source`,o,s);P(c,f,e),c.bindTexture(c.TEXTURE_2D,f.tex),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MIN_FILTER,c.LINEAR),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MAG_FILTER,c.LINEAR),K(c,null,o,s,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.prog.uniforms.u_source,0),c.uniform2f(u.prog.uniforms.u_res,o,s),c.uniform1f(u.prog.uniforms.u_cylR,n),c.uniform1f(u.prog.uniforms.u_maxR,Math.max(r,n+10)),c.uniform1f(u.prog.uniforms.u_twist,i*Math.PI/180);let e=Z(a),t=a.options;c.uniform1f(u.prog.uniforms.u_levels,e?t?.levels??256:256)},d);let p=B(l,o,s);if(p){let e=Z(a),t=e?p:v(p,o,s,a);if(t)return w(`Anamorphic Cylinder`,`WebGL2`,`cyl=${n} max=${r}${e?``:`+palettePass`}`),t}}}return N(`Anamorphic Cylinder`,!1,`needs WebGL2`),f(e,!0)},optionTypes:eO,options:tO,defaults:tO,description:`Cylindrical anamorphosis — classic 'stretched disc' distortion that unwarps when viewed in a reflective cylinder placed at the centre`,noWASM:`Pure per-pixel warp; GL natural fit.`});const iO=e=>Number.isFinite(e)?Math.min(1,Math.max(0,e)):0,aO={highlightColor:{type:M,default:[236,242,250],desc:`Color of washed, unexposed paper highlights`},shadowColor:{type:M,default:[21,43,96],desc:`Prussian-blue color at maximum image density`},exposure:{type:G,range:[-1,1],step:.01,default:0,desc:`Print exposure bias before blue-density formation`},contrast:{type:G,range:[.5,3],step:.05,default:1.4,desc:`Separation between washed paper and dense blue image areas`},grain:{type:G,range:[0,.4],step:.005,default:.06,desc:`Bounded Prussian-blue granulation in normalized tone units`},paperTint:{type:G,range:[0,1],step:.01,default:.3,desc:`Warmth of the washed paper base`},wash:{type:G,range:[0,1],step:.05,default:.8,desc:`Clearing of unexposed sensitizer from paper highlights`},blueDensity:{type:G,range:[0,1],step:.05,default:.9,desc:`Maximum retained Prussian-blue image density`},fiberTexture:{type:G,range:[0,1],step:.02,default:.18,desc:`Directional paper-fiber and coating variation`},invert:{type:I,default:!1,desc:`Reverse positive-image mapping to emulate contact-negative exposure`},palette:{type:J,default:d,desc:`Optional output palette quantization`}},oO={highlightColor:aO.highlightColor.default,shadowColor:aO.shadowColor.default,exposure:aO.exposure.default,contrast:aO.contrast.default,grain:aO.grain.default,paperTint:aO.paperTint.default,wash:aO.wash.default,blueDensity:aO.blueDensity.default,fiberTexture:aO.fiberTexture.default,invert:aO.invert.default,palette:{...aO.palette.default,options:{levels:256}}};let sO=null;var cO=V({name:`Cyanotype`,func:(e,t=oO)=>{let{highlightColor:n,shadowColor:r,exposure:i,contrast:a,grain:o,paperTint:s,wash:c,blueDensity:l,fiberTexture:u,invert:d,palette:f}={...oO,...t},p=e.width,m=e.height,h=Y();if(!h)return e;let{gl:g,canvas:_}=h,y=(e=>(sO||={cyanotype:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_highlight`,`u_shadow`,`u_exposure`,`u_contrast`,`u_grain`,`u_paperTint`,`u_wash`,`u_blueDensity`,`u_fiberTexture`,`u_invert`])}).cyanotype)(g),b=z(g);X(_,p,m);let x=L(g,`cyanotype:source`,p,m);P(g,x,e),K(g,null,p,m,y,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,x.tex),g.uniform1i(y.uniforms.u_source,0),g.uniform2f(y.uniforms.u_res,p,m),g.uniform3f(y.uniforms.u_highlight,n[0]/255,n[1]/255,n[2]/255),g.uniform3f(y.uniforms.u_shadow,r[0]/255,r[1]/255,r[2]/255),g.uniform1f(y.uniforms.u_exposure,i),g.uniform1f(y.uniforms.u_contrast,a),g.uniform1f(y.uniforms.u_grain,iO(o)),g.uniform1f(y.uniforms.u_paperTint,s),g.uniform1f(y.uniforms.u_wash,c),g.uniform1f(y.uniforms.u_blueDensity,l),g.uniform1f(y.uniforms.u_fiberTexture,u),g.uniform1i(y.uniforms.u_invert,+!!d)},b);let S=B(_,p,m);if(!S)return e;let C=Z(f),T=C?S:v(S,p,m,f);return w(`Cyanotype`,`WebGL2`,`density=${l} wash=${c}${C?``:`+palettePass`}`),T??e},optionTypes:aO,options:oO,defaults:oO,description:`Washed cyanotype paper with bounded Prussian-blue image density, granulation, and directional fibers`,requiresGL:!0});const lO={scale:{type:G,range:[1,60],step:1,default:16,desc:`Refraction distance (px)`},ior:{type:G,range:[0,4],step:.05,default:1.2,desc:`How strongly the surface bends light`},intensity:{type:G,range:[0,4],step:.05,default:1.6,desc:`Caustic highlight strength`},shadow:{type:G,range:[0,1],step:.05,default:.4,desc:`Defocus shadow strength`},tint:{type:M,default:[255,250,200],desc:`Caustic highlight colour`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},uO={scale:lO.scale.default,ior:lO.ior.default,intensity:lO.intensity.default,shadow:lO.shadow.default,tint:lO.tint.default,palette:{...lO.palette.default,options:{levels:256}}};let dO=null;var fO=V({name:`Caustics`,func:(e,t=uO)=>{let{scale:n,ior:r,intensity:i,shadow:a,tint:o,palette:s}=t,c=t._frameIndex??0,l=e.width,u=e.height;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:d,canvas:f}=t,p=(e=>dO||={caustic:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_ior`,`u_scale`,`u_intensity`,`u_shadow`,`u_tint`,`u_levels`,`u_time`])})(d),m=z(d);X(f,l,u);let h=L(d,`caustics:source`,l,u);P(d,h,e),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_MIN_FILTER,d.LINEAR),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_MAG_FILTER,d.LINEAR),K(d,null,l,u,p.caustic,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.caustic.uniforms.u_source,0),d.uniform2f(p.caustic.uniforms.u_res,l,u),d.uniform1f(p.caustic.uniforms.u_ior,r),d.uniform1f(p.caustic.uniforms.u_scale,n),d.uniform1f(p.caustic.uniforms.u_intensity,i),d.uniform1f(p.caustic.uniforms.u_shadow,a),d.uniform3f(p.caustic.uniforms.u_tint,o[0],o[1],o[2]),d.uniform1f(p.caustic.uniforms.u_time,c*.05%(Math.PI*2));let e=Z(s),t=s.options;d.uniform1f(p.caustic.uniforms.u_levels,e?t?.levels??256:256)},m);let g=B(f,l,u);if(g){let e=Z(s),t=e?g:v(g,l,u,s);if(t)return w(`Caustics`,`WebGL2`,`ior=${r} scale=${n}${e?``:`+palettePass`}`),t}}}return N(`Caustics`,!1,`needs WebGL2`),f(e,!0)},optionTypes:lO,options:uO,defaults:uO,description:`Refract light through the image as if it were a glass surface — bright caustic webs where gradients converge, shadows where they diverge`,noWASM:`Gradient-driven refraction on the GPU has no CPU equivalent that'd be fast enough to be interactive.`});const pO={spacing:{type:G,range:[2,30],step:.5,default:6,desc:`Average space between hatch strokes (px)`},thickness:{type:G,range:[.5,5],step:.1,default:1.2,desc:`Hatch stroke thickness (px)`},t1:{type:G,range:[0,1],step:.01,default:.7,desc:`Luminance threshold for primary hatch`},t2:{type:G,range:[0,1],step:.01,default:.35,desc:`Luminance threshold for cross-hatch (shadow layer)`},inkColor:{type:M,default:[20,22,28],desc:`Ink colour`},paperColor:{type:M,default:[245,240,228],desc:`Paper colour (when not preserving source)`},preserveColor:{type:I,default:!1,desc:`Keep source colour as the paper (ink strokes over photo) instead of flat paper`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},mO={spacing:pO.spacing.default,thickness:pO.thickness.default,t1:pO.t1.default,t2:pO.t2.default,inkColor:pO.inkColor.default,paperColor:pO.paperColor.default,preserveColor:pO.preserveColor.default,palette:{...pO.palette.default,options:{levels:256}}},hO=e=>{let t=Math.sqrt(-2*Math.log(Math.max(.001,Math.min(.5,e))));return t-(2.30753+.27061*t)/(1+.99229*t+.04481*t*t)};let gO=null;var _O=V({name:`Flow Crosshatch`,func:(e,t=mO)=>{let{spacing:n,thickness:r,t1:i,t2:a,inkColor:o,paperColor:s,preserveColor:c,palette:l}=t,u=e.width,d=e.height;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:f,canvas:p}=t,m=(e=>gO||={flow:H(e,`#version 300 es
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
`,[`u_source`,`u_res`]),hatch:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_flow`,`u_grain`,`u_reach`,`u_rarity`,`u_inkColor`,`u_paperColor`,`u_t1`,`u_t2`,`u_preserveColor`,`u_levels`])})(f),h=z(f);X(p,u,d);let g=L(f,`flowCrosshatch:source`,u,d);P(f,g,e);let _=L(f,`flowCrosshatch:flow`,Math.max(1,Math.ceil(u/3)),Math.max(1,Math.ceil(d/3)));f.bindTexture(f.TEXTURE_2D,_.tex),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MIN_FILTER,f.LINEAR),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MAG_FILTER,f.LINEAR),K(f,_,_.w,_.h,m.flow,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,g.tex),f.uniform1i(m.flow.uniforms.u_source,0),f.uniform2f(m.flow.uniforms.u_res,u,d)},h),K(f,null,u,d,m.hatch,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,g.tex),f.uniform1i(m.hatch.uniforms.u_source,0),f.uniform2f(m.hatch.uniforms.u_res,u,d),f.activeTexture(f.TEXTURE1),f.bindTexture(f.TEXTURE_2D,_.tex),f.uniform1i(m.hatch.uniforms.u_flow,1);let e=Math.max(1,r);f.uniform1f(m.hatch.uniforms.u_grain,e),f.uniform1f(m.hatch.uniforms.u_reach,Math.max(3,Math.min(12,Math.round(n*2/e)))),f.uniform1f(m.hatch.uniforms.u_rarity,hO(r/n)),f.uniform3f(m.hatch.uniforms.u_inkColor,o[0],o[1],o[2]),f.uniform3f(m.hatch.uniforms.u_paperColor,s[0],s[1],s[2]),f.uniform1f(m.hatch.uniforms.u_t1,i),f.uniform1f(m.hatch.uniforms.u_t2,a),f.uniform1i(m.hatch.uniforms.u_preserveColor,+!!c);let t=Z(l),p=l.options;f.uniform1f(m.hatch.uniforms.u_levels,t?p?.levels??256:256)},h);let y=B(p,u,d);if(y){let e=Z(l),t=e?y:v(y,u,d,l);if(t)return w(`Flow Crosshatch`,`WebGL2`,`spacing=${n}${e?``:`+palettePass`}`),t}}}return N(`Flow Crosshatch`,!1,`needs WebGL2`),f(e,!0)},optionTypes:pO,options:mO,defaults:mO,description:`Crosshatch ink strokes that follow the image's edge flow — hair curves along its strands, cheeks around the cheekbone, instead of a fixed global angle`,noWASM:`Tangent-field hatching at 1280×720 needs the GPU.`});const vO={SINUSOIDAL:0,SPHERICAL:1,SWIRL:2,HORSESHOE:3,POLAR:4,HEART:5,DISC:6,HYPERBOLIC:7},yO={variation:{type:R,options:[{name:`Sinusoidal`,value:`SINUSOIDAL`},{name:`Spherical`,value:`SPHERICAL`},{name:`Swirl`,value:`SWIRL`},{name:`Horseshoe`,value:`HORSESHOE`},{name:`Polar`,value:`POLAR`},{name:`Heart`,value:`HEART`},{name:`Disc`,value:`DISC`},{name:`Hyperbolic`,value:`HYPERBOLIC`}],default:`SWIRL`,desc:`IFS variation to apply — each produces a distinct fractal-flame warp`},amount:{type:G,range:[0,1],step:.01,default:.9,desc:`Variation strength (0 = passthrough)`},zoom:{type:G,range:[.3,4],step:.05,default:1.2,desc:`Zoom into the variation field`},rotate:{type:G,range:[0,6.2831],step:.01,default:0,desc:`Rotate before / after the variation`},taps:{type:G,range:[1,8],step:1,default:4,desc:`Rotated sample taps — more = smoother layered flame`},tint:{type:M,default:[255,180,80],desc:`Flame tint colour`},palette:{type:J,default:d,desc:`Optional output palette and quantization`}},bO={variation:yO.variation.default,amount:yO.amount.default,zoom:yO.zoom.default,rotate:yO.rotate.default,taps:yO.taps.default,tint:yO.tint.default,palette:{...yO.palette.default,options:{levels:256}}};let xO=null;var SO=V({name:`Fractal Flame`,func:(e,t=bO)=>{let{variation:n,amount:r,zoom:i,rotate:a,taps:o,tint:s,palette:c}=t,l=e.width,u=e.height;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:d,canvas:f}=t,p=(e=>xO||={flame:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_variation`,`u_amount`,`u_zoom`,`u_rotate`,`u_taps`,`u_tint`,`u_levels`])})(d),m=z(d);X(f,l,u);let h=L(d,`fractalFlame:source`,l,u);P(d,h,e),K(d,null,l,u,p.flame,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_MIN_FILTER,d.LINEAR),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_MAG_FILTER,d.LINEAR),d.uniform1i(p.flame.uniforms.u_source,0),d.uniform2f(p.flame.uniforms.u_res,l,u),d.uniform1i(p.flame.uniforms.u_variation,vO[n]??2),d.uniform1f(p.flame.uniforms.u_amount,r),d.uniform1f(p.flame.uniforms.u_zoom,i),d.uniform1f(p.flame.uniforms.u_rotate,a),d.uniform1i(p.flame.uniforms.u_taps,Math.max(1,Math.min(8,Math.round(o)))),d.uniform3f(p.flame.uniforms.u_tint,s[0],s[1],s[2]);let e=Z(c),t=c.options;d.uniform1f(p.flame.uniforms.u_levels,e?t?.levels??256:256)},m);let g=B(f,l,u);if(g){let e=Z(c),t=e?g:v(g,l,u,c);if(t)return w(`Fractal Flame`,`WebGL2`,`${n} taps=${o}${e?``:`+palettePass`}`),t}}}return N(`Fractal Flame`,!1,`needs WebGL2`),f(e,!0)},optionTypes:yO,options:bO,defaults:bO,description:`Per-pixel fractal-flame-style IFS warp — swirl, spherical, horseshoe, heart and other classic variations with layered multi-tap accumulation for the signature flame aesthetic`,noWASM:`Variations evaluated per-pixel with multiple rotated taps — GPU-friendly, CPU-unfriendly.`});const CO={RGGB:`RGGB`,BGGR:`BGGR`,GRBG:`GRBG`,GBRG:`GBRG`},wO={cfa:{type:R,options:Object.values(CO).map(e=>({name:e,value:e})),default:CO.RGGB,desc:`Color-filter-array layout across each 2×2 sensor cell`},method:{type:R,options:[{name:`Nearest`,value:`NEAREST`},{name:`Bilinear`,value:`BILINEAR`},{name:`Gradient-corrected 5×5`,value:`EDGE_AWARE`}],default:`EDGE_AWARE`,desc:`Nearest, true bilinear, or Malvar-He-Cutler gradient-corrected reconstruction`},sensorNoise:{type:G,range:[0,.2],step:.002,default:.025,desc:`Signal-dependent shot-noise coefficient at a full-scale photosite`},readNoise:{type:G,range:[0,.05],step:.001,default:.004,desc:`Signal-independent electronic read-noise floor`},hotPixels:{type:G,range:[0,.02],step:5e-4,default:.001,desc:`Stable probability of saturated or dead photosites`},colorBleed:{type:G,range:[0,.5],step:.01,default:.08,desc:`Optical/electrical photosite crosstalk applied before demosaicing`},opticalBlur:{type:G,range:[0,1],step:.01,default:.12,desc:`Sensor optical low-pass filtering before CFA sampling`}},TO={cfa:wO.cfa.default,method:wO.method.default,sensorNoise:wO.sensorNoise.default,readNoise:wO.readNoise.default,hotPixels:wO.hotPixels.default,colorBleed:wO.colorBleed.default,opticalBlur:wO.opticalBlur.default};let EO=null;const ek=e=>{if(EO)return EO;let t=H(e,`#version 300 es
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
`,[`u_source`,`u_raw`,`u_res`,`u_cfa`,`u_method`]);return EO={raw:H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_cfa`,`u_noise`,`u_readNoise`,`u_hotPixels`,`u_colorBleed`,`u_opticalBlur`,`u_frameSeed`]),demosaic:t}},tk={RGGB:0,BGGR:1,GRBG:2,GBRG:3},nk={NEAREST:0,BILINEAR:1,EDGE_AWARE:2};var rk=V({name:`Bayer Sensor`,func:(e,t=TO)=>{let n={...TO,...t},r=e.width,i=e.height,a=Y();if(!a)return mn(r,i);let{gl:o,canvas:s}=a,{raw:c,demosaic:l}=ek(o),u=z(o);X(s,r,i);let d=L(o,`bayerSensor:source`,r,i);P(o,d,e);let f=sn(o,`bayerSensor:raw`,r,i)??L(o,`bayerSensor:raw8`,r,i);K(o,f,r,i,c,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(c.uniforms.u_source,0),o.uniform2f(c.uniforms.u_res,r,i),o.uniform1i(c.uniforms.u_cfa,tk[n.cfa]??0),o.uniform1f(c.uniforms.u_noise,n.sensorNoise),o.uniform1f(c.uniforms.u_readNoise,n.readNoise),o.uniform1f(c.uniforms.u_hotPixels,n.hotPixels),o.uniform1f(c.uniforms.u_colorBleed,n.colorBleed),o.uniform1f(c.uniforms.u_opticalBlur,n.opticalBlur),o.uniform1f(c.uniforms.u_frameSeed,Number(n._frameIndex??0)%256)},u),K(o,null,r,i,l,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(l.uniforms.u_source,0),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,f.tex),o.uniform1i(l.uniforms.u_raw,1),o.uniform2f(l.uniforms.u_res,r,i),o.uniform1i(l.uniforms.u_cfa,tk[n.cfa]??0),o.uniform1i(l.uniforms.u_method,nk[n.method]??2)},u);let p=B(s,r,i);return p?(w(`Bayer Sensor`,`WebGL2`,`${n.cfa} ${n.method}`),p):mn(r,i)},optionTypes:wO,options:TO,defaults:TO,description:`Bayer CFA capture with true nearest/bilinear or 5×5 gradient-corrected demosaicing, shot/read noise, crosstalk, optical low-pass filtering, and stable defects`,temporal:!0,requiresGL:!0});const ik={UP:`UP`,DOWN:`DOWN`,BOTH:`BOTH`},ak={threshold:{type:G,range:[.5,.99],step:.01,default:.78,desc:`Normalized full-well level above which pixels spill excess charge`},strength:{type:G,range:[0,3],step:.05,default:.8,desc:`Gain applied to accumulated excess charge in the vertical trail`},length:{type:G,range:[1,32],step:1,default:18,desc:`Maximum smear length in pixels`},decay:{type:G,range:[.5,.98],step:.01,default:.86,desc:`How slowly spilled charge fades along the column`},direction:{type:R,options:[{name:`Up`,value:ik.UP},{name:`Down`,value:ik.DOWN},{name:`Both`,value:ik.BOTH}],default:ik.DOWN,desc:`Column direction in which the simulated overflow charge propagates`},antiBlooming:{type:G,range:[0,1],step:.01,default:.2,desc:`Fraction of excess charge removed by a simulated anti-blooming drain`}},ok={threshold:ak.threshold.default,strength:ak.strength.default,length:ak.length.default,decay:ak.decay.default,direction:ak.direction.default,antiBlooming:ak.antiBlooming.default},sk=`#version 300 es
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
${bc}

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
`;let ck=null;const lk=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))};var uk=V({name:`CCD Charge Smear`,func:(e,t=ok)=>{let n=e.width,r=e.height,i=Y();if(!i)return mn(n,r);let{gl:a,canvas:o}=i,s=(e=>ck||=H(e,sk,[`u_source`,`u_res`,`u_threshold`,`u_strength`,`u_decay`,`u_antiBlooming`,`u_length`,`u_direction`]))(a),c=z(a);X(o,n,r);let l=L(a,`ccdChargeSmear:source`,n,r);P(a,l,e);let u=lk(t.threshold,ok.threshold,.5,.99),d=lk(t.strength,ok.strength,0,3),f=lk(t.decay,ok.decay,.5,.98),p=lk(t.antiBlooming,ok.antiBlooming,0,1),m=Math.round(lk(t.length,ok.length,1,32)),h=t.direction===ik.UP||t.direction===ik.BOTH?t.direction:ik.DOWN,g=h===ik.DOWN?0:h===ik.BOTH?2:1;K(a,null,n,r,s,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.tex),a.uniform1i(s.uniforms.u_source,0),a.uniform2f(s.uniforms.u_res,n,r),a.uniform1f(s.uniforms.u_threshold,u),a.uniform1f(s.uniforms.u_strength,d),a.uniform1f(s.uniforms.u_decay,f),a.uniform1f(s.uniforms.u_antiBlooming,p),a.uniform1i(s.uniforms.u_length,m),a.uniform1i(s.uniforms.u_direction,g)},c);let _=B(o,n,r);return _?(w(`CCD Charge Smear`,`WebGL2`,`${h} len=${m}`),_):mn(n,r)},optionTypes:ak,options:ok,defaults:ok,description:`Visible-light proxy for CCD full-well overflow, with additive column blooming and an anti-blooming drain`,requiresGL:!0});const dk={mode:{type:R,options:[{name:`Focus peaking`,value:`FOCUS`},{name:`Exposure zebras`,value:`ZEBRAS`},{name:`False color`,value:`FALSE_COLOR`},{name:`Clipping warnings`,value:`CLIPPING`},{name:`Combined monitor`,value:`COMBINED`}],default:`COMBINED`,desc:`Camera-assist overlay to render`},focusThreshold:{type:G,range:[.02,.6],step:.01,default:.18,desc:`Minimum local contrast for focus peaking`},zebraThreshold:{type:G,range:[.5,1],step:.01,default:.78,desc:`Luminance where exposure zebras begin`},shadowClip:{type:G,range:[0,.2],step:.01,default:.03,desc:`Shadow clipping warning threshold`},highlightClip:{type:G,range:[.8,1],step:.01,default:.98,desc:`Highlight clipping warning threshold`},overlayOpacity:{type:G,range:[0,1],step:.01,default:.8,desc:`Strength of monitoring overlays`},stripeWidth:{type:G,range:[2,16],step:1,default:6,desc:`Exposure zebra stripe width`},focusColor:{type:M,default:[32,255,64],desc:`Focus-peaking overlay color`}},fk={mode:dk.mode.default,focusThreshold:dk.focusThreshold.default,zebraThreshold:dk.zebraThreshold.default,shadowClip:dk.shadowClip.default,highlightClip:dk.highlightClip.default,overlayOpacity:dk.overlayOpacity.default,stripeWidth:dk.stripeWidth.default,focusColor:dk.focusColor.default};let pk=null;const mk={FOCUS:0,ZEBRAS:1,FALSE_COLOR:2,CLIPPING:3,COMBINED:4};var hk=V({name:`Camera Monitor`,func:(e,t=fk)=>{let n=e.width,r=e.height,i=Y();if(!i)return mn(n,r);let{gl:a,canvas:o}=i,s=(e=>pk||=H(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_focusThreshold`,`u_zebraThreshold`,`u_shadowClip`,`u_highlightClip`,`u_opacity`,`u_stripeWidth`,`u_focusColor`,`u_mode`]))(a),c=z(a);X(o,n,r);let l=L(a,`cameraMonitor:source`,n,r);P(a,l,e);let u=t.focusColor;K(a,null,n,r,s,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.tex),a.uniform1i(s.uniforms.u_source,0),a.uniform2f(s.uniforms.u_res,n,r),a.uniform1f(s.uniforms.u_focusThreshold,t.focusThreshold),a.uniform1f(s.uniforms.u_zebraThreshold,t.zebraThreshold),a.uniform1f(s.uniforms.u_shadowClip,t.shadowClip),a.uniform1f(s.uniforms.u_highlightClip,t.highlightClip),a.uniform1f(s.uniforms.u_opacity,t.overlayOpacity),a.uniform1f(s.uniforms.u_stripeWidth,t.stripeWidth),a.uniform3f(s.uniforms.u_focusColor,u[0]/255,u[1]/255,u[2]/255),a.uniform1i(s.uniforms.u_mode,mk[t.mode]??4)},c);let d=B(o,n,r);return d?(w(`Camera Monitor`,`WebGL2`,String(t.mode)),d):mn(n,r)},optionTypes:dk,options:fk,defaults:fk,description:`Production monitor overlays: focus peaking, zebras, false color, and clipping warnings`,requiresGL:!0});const gk={MANDELBULB:`MANDELBULB`,JULIA_BULB:`JULIA_BULB`},_k={fractal:{type:R,options:[{name:`Mandelbulb`,value:gk.MANDELBULB},{name:`Julia bulb`,value:gk.JULIA_BULB}],default:gk.MANDELBULB,desc:`Distance-estimator family to sphere-trace`},power:{type:G,range:[2,12],step:.25,default:8,desc:`Bulb exponent controlling lobes and symmetry`},iterations:{type:G,range:[3,12],step:1,default:8,desc:`Distance-estimator iterations`},detail:{type:G,range:[5e-4,.01],step:5e-4,default:.002,desc:`Surface hit tolerance; lower reveals finer detail`},yaw:{type:G,range:[-180,180],step:1,default:25,desc:`Camera orbit around the fractal`},pitch:{type:G,range:[-80,80],step:1,default:12,desc:`Camera elevation`},zoom:{type:G,range:[1.8,5],step:.05,default:3.1,desc:`Camera distance from the fractal`},materialMix:{type:G,range:[0,1],step:.05,default:.75,desc:`Use source image color instead of procedural orbit color`},rotateSpeed:{type:G,rate:!0,range:[0,2],step:.05,default:.18,desc:`Automatic portal rotation speed`},background:{type:M,default:[8,6,18],desc:`Portal background tint`},palette:{type:J,default:d,desc:`Optional output palette quantization`}},vk={fractal:_k.fractal.default,power:_k.power.default,iterations:_k.iterations.default,detail:_k.detail.default,yaw:_k.yaw.default,pitch:_k.pitch.default,zoom:_k.zoom.default,materialMix:_k.materialMix.default,rotateSpeed:_k.rotateSpeed.default,background:_k.background.default,palette:{..._k.palette.default,options:{levels:256}}};var yk=V({name:`Fractal Portal`,func:(e,t=vk)=>{let n=t,r=e.width,i=e.height,a=x({source:e,width:r,height:i,key:`fractalPortal`,fragmentShader:`#version 300 es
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
}`,smooth:!0,uniformNames:[`u_mode`,`u_power`,`u_iterations`,`u_detail`,`u_yaw`,`u_pitch`,`u_zoom`,`u_materialMix`,`u_time`,`u_background`],setUniforms:(e,r)=>{e.uniform1i(r.u_mode,+(t.fractal===gk.JULIA_BULB)),e.uniform1f(r.u_power,t.power),e.uniform1f(r.u_iterations,t.iterations),e.uniform1f(r.u_detail,t.detail),e.uniform1f(r.u_yaw,t.yaw),e.uniform1f(r.u_pitch,t.pitch),e.uniform1f(r.u_zoom,t.zoom),e.uniform1f(r.u_materialMix,t.materialMix),e.uniform1f(r.u_time,(n._frameIndex??0)*t.rotateSpeed*.012),e.uniform3f(r.u_background,t.background[0],t.background[1],t.background[2])}});if(!a)return e;let o=Z(t.palette);return w(`Fractal Portal`,`WebGL2`,`${t.fractal} iter=${t.iterations}${o?``:`+palettePass`}`),o?a:v(a,r,i,t.palette)??a},optionTypes:_k,options:vk,defaults:vk,description:`Sphere-trace a Mandelbulb or Julia bulb textured by the source image`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0});const bk={centerX:{type:G,range:[0,1],step:.01,default:.5,desc:`Horizontal gravity-well position`},centerY:{type:G,range:[0,1],step:.01,default:.5,desc:`Vertical gravity-well position`},mass:{type:G,range:[.1,3],step:.05,default:1.1,desc:`Strength of gravitational ray bending`},horizon:{type:G,range:[.02,.3],step:.01,default:.105,desc:`Event-horizon radius`},discRadius:{type:G,range:[.08,.7],step:.01,default:.28,desc:`Accretion-disc radius`},discWidth:{type:G,range:[.01,.2],step:.005,default:.055,desc:`Accretion-disc thickness`},spin:{type:G,rate:!0,range:[-3,3],step:.05,default:.8,desc:`Disc rotation and Doppler asymmetry`},exposure:{type:G,range:[.25,3],step:.05,default:1.2,desc:`Tone-mapped lens and disc exposure`},discTint:{type:M,default:[255,142,72],desc:`Accretion and photon-ring color`},palette:{type:J,default:d,desc:`Optional output palette quantization`}},xk={centerX:bk.centerX.default,centerY:bk.centerY.default,mass:bk.mass.default,horizon:bk.horizon.default,discRadius:bk.discRadius.default,discWidth:bk.discWidth.default,spin:bk.spin.default,exposure:bk.exposure.default,discTint:bk.discTint.default,palette:{...bk.palette.default,options:{levels:256}}};var Sk=V({name:`Black Hole Lens`,func:(e,t=xk)=>{let n=t,r=e.width,i=e.height,a=x({source:e,width:r,height:i,key:`blackHoleLens`,fragmentShader:`#version 300 es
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
}`,smooth:!0,uniformNames:[`u_center`,`u_mass`,`u_horizon`,`u_discRadius`,`u_discWidth`,`u_spin`,`u_exposure`,`u_time`,`u_discTint`],setUniforms:(e,r)=>{e.uniform2f(r.u_center,t.centerX,1-t.centerY),e.uniform1f(r.u_mass,t.mass),e.uniform1f(r.u_horizon,t.horizon),e.uniform1f(r.u_discRadius,t.discRadius),e.uniform1f(r.u_discWidth,t.discWidth),e.uniform1f(r.u_spin,t.spin),e.uniform1f(r.u_exposure,t.exposure),e.uniform1f(r.u_time,(n._frameIndex??0)*.012),e.uniform3f(r.u_discTint,t.discTint[0],t.discTint[1],t.discTint[2])}});if(!a)return e;let o=Z(t.palette);return w(`Black Hole Lens`,`WebGL2`,`mass=${t.mass}${o?``:`+palettePass`}`),o?a:v(a,r,i,t.palette)??a},optionTypes:bk,options:xk,defaults:xk,description:`Bend source-image rays around an event horizon and glowing accretion disc`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0});const Ck={ORIGINAL:`ORIGINAL`,STONE:`STONE`,AO_ONLY:`AO_ONLY`},wk={surface:D,height:{type:G,range:[.1,12],step:.1,default:4,desc:`Luminance height scale used by the horizon cones`},radius:{type:G,range:[2,120],step:2,default:42,desc:`Ambient-occlusion search radius in pixels`},strength:{type:G,range:[0,12],step:.25,default:5,desc:`Crease and contact-shadow strength`},bias:{type:G,range:[0,1],step:.01,default:.08,desc:`Height bias that prevents flat surfaces self-occluding`},mode:{type:R,options:[{name:`Original color`,value:Ck.ORIGINAL},{name:`Stone material`,value:Ck.STONE},{name:`AO only`,value:Ck.AO_ONLY}],default:Ck.ORIGINAL,desc:`Base material beneath the occlusion`},stoneColor:{type:M,default:[188,180,165],desc:`Relief material tint in Stone mode`},palette:{type:J,default:d,desc:`Optional output palette quantization`}},Tk={surface:D.default,height:wk.height.default,radius:wk.radius.default,strength:wk.strength.default,bias:wk.bias.default,mode:wk.mode.default,stoneColor:wk.stoneColor.default,palette:{...wk.palette.default,options:{levels:256}}};var Ek=V({name:`Cone-Traced AO`,func:(e,t=Tk)=>{let n=e.width,r=e.height,i=x({source:e,width:n,height:r,key:`coneTracedAO`,fragmentShader:`#version 300 es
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
  fragColor=vec4(clamp(base*ao,0.0,1.0),src.a);}`,shape:t.surface===Ee.SHAPE,uniformNames:[`u_height`,`u_radius`,`u_strength`,`u_bias`,`u_mode`,`u_stoneColor`],setUniforms:(e,n)=>{e.uniform1f(n.u_height,t.height),e.uniform1f(n.u_radius,t.radius),e.uniform1f(n.u_strength,t.strength),e.uniform1f(n.u_bias,t.bias),e.uniform1i(n.u_mode,t.mode===Ck.STONE?1:t.mode===Ck.AO_ONLY?2:0),e.uniform3f(n.u_stoneColor,t.stoneColor[0],t.stoneColor[1],t.stoneColor[2])}});if(!i)return e;let a=Z(t.palette);return w(`Cone-Traced AO`,`WebGL2`,`radius=${t.radius}${a?``:`+palettePass`}`),a?i:v(i,n,r,t.palette)??i},optionTypes:wk,options:Tk,defaults:Tk,description:`Horizon-trace a luminance heightfield to deepen creases and contact shadows`,requiresGL:!0});const eA={centerX:{type:G,range:[0,1],step:.01,default:.5,desc:`Horizontal prism position`},centerY:{type:G,range:[0,1],step:.01,default:.5,desc:`Vertical prism position`},size:{type:G,range:[.1,.9],step:.01,default:.48,desc:`Triangular prism size`},angle:{type:G,range:[-180,180],step:1,default:0,desc:`Prism rotation`},ior:{type:G,range:[1.01,2.5],step:.01,default:1.52,desc:`Base glass index of refraction`},dispersion:{type:G,range:[0,3],step:.05,default:1.1,desc:`Wavelength-dependent ray separation`},reflections:{type:G,range:[0,4],step:1,default:1,desc:`Approximate internal reflection count`},blend:{type:G,range:[0,1],step:.05,default:.9,desc:`Strength of the traced spectral image`},palette:{type:J,default:d,desc:`Optional output palette quantization`}},tA={centerX:eA.centerX.default,centerY:eA.centerY.default,size:eA.size.default,angle:eA.angle.default,ior:eA.ior.default,dispersion:eA.dispersion.default,reflections:eA.reflections.default,blend:eA.blend.default,palette:{...eA.palette.default,options:{levels:256}}};var nA=V({name:`Chromatic Prism Tracer`,func:(e,t=tA)=>{let n=e.width,r=e.height,i=x({source:e,width:n,height:r,key:`chromaticPrismTracer`,fragmentShader:`#version 300 es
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
  float edge=exp(-abs(sdf)*18.0);vec3 rgb=mix(src.rgb,spectrum,u_blend)+edge*vec3(0.35,0.5,0.8);fragColor=vec4(clamp(rgb,0.0,1.0),src.a);}`,smooth:!0,uniformNames:[`u_center`,`u_size`,`u_angle`,`u_ior`,`u_dispersion`,`u_reflections`,`u_blend`],setUniforms:(e,n)=>{e.uniform2f(n.u_center,t.centerX,1-t.centerY),e.uniform1f(n.u_size,t.size),e.uniform1f(n.u_angle,t.angle),e.uniform1f(n.u_ior,t.ior),e.uniform1f(n.u_dispersion,t.dispersion),e.uniform1f(n.u_reflections,t.reflections),e.uniform1f(n.u_blend,t.blend)}});if(!i)return e;let a=Z(t.palette);return w(`Chromatic Prism Tracer`,`WebGL2`,`ior=${t.ior}${a?``:`+palettePass`}`),a?i:v(i,n,r,t.palette)??i},optionTypes:eA,options:tA,defaults:tA,description:`Trace separate red, green, and blue rays through a virtual triangular prism`,requiresGL:!0});const rA=vt({name:`Autostereogram`,description:`Hide the picture's shapes in a pattern that turns 3D when you relax your eyes`,shader:`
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
}`,shape:!0,optionTypes:{surface:D,separation:{type:G,range:[50,200],step:5,default:100,desc:`Width of the repeating pattern in pixels`},depth:{type:G,range:[0,.5],step:.01,default:.2,desc:`How far light parts stand out`},smooth:{type:G,range:[0,40],step:1,default:14,label:`Smoothness`,desc:`Simplify the shapes, which makes them easier to see`},pattern:{type:R,default:`DOTS`,desc:`What the pattern is made of`,options:[{name:`Dots`,value:`DOTS`,desc:`Random colored dots`},{name:`Marble`,value:`MARBLE`,desc:`Soft colored swirls`},{name:`Picture`,value:`PICTURE`,desc:`A strip of the picture itself`}]},dot:{type:G,range:[1,8],step:1,default:2,desc:`Size of a dot in pixels`},crossEyed:{type:I,default:!1,label:`Cross-eyed`,desc:`For viewing with crossed eyes instead of relaxed ones`},colorA:{type:M,default:[30,60,120],label:`Color 1`,desc:`First color of the pattern`},colorB:{type:M,default:[240,190,90],label:`Color 2`,desc:`Second color of the pattern`}}}),{optionTypes:iA,defaults:aA}=rA;var oA=V(rA);const sA=vt({name:`Chladni Plate`,description:`Shake sand on a ringing plate into patterns that carry the picture`,shader:`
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
}`,optionTypes:{modeX:{type:G,range:[1,20],step:1,default:13,label:`Mode N`,desc:`Waves in one direction`},modeY:{type:G,range:[1,20],step:1,default:8,label:`Mode M`,desc:`Waves in the other direction`},influence:{type:G,range:[0,1],step:.05,default:.8,label:`Picture`,desc:`How much sand the picture gathers, against the pure figure`},grain:{type:G,range:[1,5],step:.5,default:1.5,desc:`Size of a grain in pixels`},sand:{type:M,default:[236,214,170],desc:`Color of the sand`},plate:{type:M,default:[24,22,28],desc:`Color of the plate`}}}),{optionTypes:cA,defaults:lA}=sA;var uA=V(sA);const dA=vt({name:`Frost`,description:`Grow ice crystals over the picture from the edges in`,shader:`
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
}`,optionTypes:{amount:{type:G,range:[0,1],step:.01,default:.5,desc:`How far the ice has grown`},size:{type:G,range:[20,200],step:5,default:80,desc:`Size of the crystals in pixels`},refraction:{type:G,range:[0,40],step:1,default:12,desc:`How strongly the ice bends the picture`},white:{type:G,range:[0,1],step:.05,default:.55,label:`Whiteness`,desc:`How white the ice is`},fromDark:{type:I,default:!1,label:`Grow on dark parts`,desc:`Grow on the dark parts of the picture instead of from the edges`},ice:{type:M,default:[222,238,250],desc:`Color of the ice`}}}),{optionTypes:fA,defaults:pA}=dA;var mA=V(dA);const hA=vt({name:`Color E-Paper`,description:`Gray ink under a printed color filter, as in readers with color e-paper`,shader:`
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
}`,optionTypes:{dot:{type:G,range:[1,8],step:1,default:2,desc:`Size of a dot of ink in pixels`},grays:{type:G,range:[2,16],step:1,default:16,desc:`Gray levels of the ink`},color:{type:G,range:[0,1],step:.05,default:.8,desc:`How strong the printed color filter is`},light:{type:I,default:!0,label:`Front light`,desc:`Light the page from the edge`}}}),{optionTypes:gA,defaults:_A}=hA;var vA=V(hA);const yA=vt({name:`Anime Sparkles`,description:`Twinkling stars on what is bright, and soft disks of light`,shader:`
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
}`,animated:!0,optionTypes:{amount:{type:G,range:[0,1],step:.05,default:.45,desc:`How many stars`},size:{type:G,range:[8,160],step:2,default:54,desc:`Size of the largest in pixels`},threshold:{type:G,range:[0,1],step:.01,default:.5,label:`Only where bright`,desc:`How bright a place must be to get stars. At 0 they are everywhere`},disks:{type:G,range:[0,1],step:.05,default:.5,label:`Light disks`,desc:`Soft disks`},tint:{type:M,default:[255,214,236],desc:`Color of the light`},rise:{type:G,range:[0,5],step:.1,default:.6,desc:`How fast they float up`,rate:!0},speed:{type:G,range:[0,3],step:.1,default:1,desc:`How fast they twinkle`,rate:!0}}}),{optionTypes:bA,defaults:xA}=yA;var SA=V(yA);const CA=vt({name:`Fluted Glass`,description:`Look through a pane of ribbed glass that repeats and stretches what is behind it`,shader:`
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
}`,optionTypes:{width:{type:G,range:[4,200],step:1,default:36,label:`Rib width`,desc:`In pixels`},bend:{type:G,range:[-3,3],step:.05,default:1.1,desc:`How strongly a rib bends light`},profile:{type:R,default:`ROUND`,options:[{name:`Round`,value:`ROUND`},{name:`Flat with soft edges`,value:`FLAT`},{name:`Prisms`,value:`PRISM`,desc:`Two flat sides that meet in a ridge`}],desc:`Shape of a rib`},angle:{type:G,range:[-90,90],step:1,default:0,desc:`Turn the ribs`},frost:{type:G,range:[0,1],step:.05,default:.15,desc:`How rough the glass is`},split:{type:G,range:[0,1],step:.05,default:.3,label:`Color fringes`,desc:`Color split`},shine:{type:G,range:[0,1],step:.05,default:.6,desc:`Light on the ribs`}}}),{optionTypes:wA,defaults:TA}=CA;var EA=V(CA);const ej=vt({name:`Fire`,description:`Sets the picture on fire, with flames that rise from what is bright, from the outlines or from the ground`,shader:`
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
}`,animated:!0,optionTypes:{from:{type:R,default:`BRIGHT`,options:[{name:`Bright things`,value:`BRIGHT`,desc:`What is brighter than the threshold burns`},{name:`Outlines`,value:`EDGES`,desc:`The edges in the picture burn`},{name:`The ground`,value:`GROUND`,desc:`Flames along the bottom`}],label:`Burning`,desc:`What burns`},threshold:{type:G,range:[.05,1],step:.01,default:.7,desc:`How bright or how sharp a thing must be to burn. The ground always burns`},height:{type:G,range:[.03,.8],step:.01,default:.22,label:`Flame height`,desc:`How high the flames reach, as a part of the picture`},strength:{type:G,range:[0,2],step:.05,default:1,desc:`How bright the flames are`},sparks:{type:G,range:[0,1],step:.05,default:.5,desc:`How many sparks fly up`},dark:{type:G,range:[0,1],step:.05,default:.5,label:`Darkness`,desc:`Darkens the picture, so that the fire lights it`},color:{type:M,default:[60,120,255],desc:`Color of the flames, as far as the tint goes`},tint:{type:G,range:[0,1],step:.05,default:0,desc:`How much of that color the flames take on`},speed:{type:G,range:[0,3],step:.1,default:1,desc:`How fast it burns`,rate:!0}}}),{optionTypes:tj,defaults:nj}=ej;var rj=V(ej);const ij=vt({name:`Aurora`,description:`Curtains of northern lights over a night version of the picture`,shader:`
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
}`,animated:!0,shape:!0,optionTypes:{strength:{type:G,range:[0,3],step:.05,default:1,desc:`How bright the lights are`},size:{type:G,range:[.3,3],step:.05,default:1,desc:`Size of the folds`},horizon:{type:G,range:[.1,1.2],step:.01,default:.75,desc:`Where the sky ends, from the top to the bottom`},night:{type:G,range:[0,1],step:.05,default:.85,desc:`Turns the picture into night`},stars:{type:G,range:[0,1],step:.05,default:.6,desc:`Stars in the dark sky`},behind:{type:G,range:[0,1],step:.05,default:.7,desc:`Keeps the lights behind what is near`},low:{type:M,default:[62,255,150],label:`Lower color`,desc:`Color of the lower edge`},high:{type:M,default:[150,70,255],label:`Upper color`,desc:`Color far up`},speed:{type:G,range:[0,3],step:.1,default:1,desc:`How fast the curtains move`,rate:!0},surface:{...D,default:Ee.SHAPE}}}),{optionTypes:aj,defaults:oj}=ij;var sj=V(ij);const cj=vt({name:`Ferrofluid`,description:`Magnetic liquid that rises in glossy spikes where the picture is dark`,shader:`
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
}`,animated:!0,optionTypes:{size:{type:G,range:[5,60],step:1,default:14,desc:`Distance between the spikes in pixels`},amount:{type:G,range:[0,1],step:.01,default:.72,desc:`How strong the magnet is`},plate:{type:M,default:[226,226,222],desc:`Color of what it lies on`},tint:{type:G,range:[0,1],step:.05,default:.3,label:`Color`,desc:`Reflect the colors of the picture`},speed:{type:G,range:[0,3],step:.1,default:1,desc:`How fast the spikes tremble`,rate:!0}}}),{optionTypes:lj,defaults:uj}=cj;var dj=V(cj);const fj=vt({name:`Folded Poster`,description:`A poster that was folded and kept in a pocket: creases, worn corners and uneven light`,shader:`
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
}`,optionTypes:{across:{type:G,range:[1,8],step:1,default:4,label:`Across`,desc:`Parts from left to right`},down:{type:G,range:[1,8],step:1,default:3,label:`Down`,desc:`Parts from top to bottom`},depth:{type:G,range:[0,2],step:.05,default:1,desc:`How much the folds stand up`},wear:{type:G,range:[0,1],step:.05,default:.5,desc:`How much ink has come off`},age:{type:G,range:[0,1],step:.05,default:.4,desc:`How yellow the paper is`}}}),{optionTypes:pj,defaults:mj}=fj;var hj=V(fj);const gj=vt({name:`Broken Screen`,description:`A dropped phone: cracks from the point of impact, shifted splinters and dead lines`,shader:`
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
}`,animated:!0,optionTypes:{x:{type:G,range:[0,1],step:.01,default:.68,label:`Impact across`,desc:`Where it was hit`},y:{type:G,range:[0,1],step:.01,default:.3,label:`Impact down`,desc:`Where it was hit`},cracks:{type:G,range:[3,40],step:1,default:15,desc:`How many cracks`},reach:{type:G,range:[.05,2],step:.05,default:1,desc:`How far they run`},shift:{type:G,range:[0,40],step:1,default:9,label:`Splinters`,desc:`How far the splinters moved, in pixels`},ink:{type:G,range:[0,1],step:.05,default:.35,label:`Dead spot`,desc:`Size of the black blot`},lines:{type:G,range:[0,1],step:.05,default:.3,label:`Dead lines`,desc:`Columns that are stuck`},seed:{type:G,range:[0,50],step:1,default:7,desc:`Another way to break`},speed:{type:G,range:[0,3],step:.1,default:1,desc:`How often stuck lines flicker`,rate:!0}}}),{optionTypes:_j,defaults:vj}=gj;var yj=V(gj);const bj=vt({name:`Circuit Board`,description:`Etch the picture in copper traces, pads and chips on a circuit board`,shader:`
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
}`,optionTypes:{size:{type:G,range:[3,24],step:.5,default:6,desc:`Distance between the traces in pixels`},mask:{type:M,default:[22,112,62],label:`Board`,desc:`Lacquer of the board`},bare:{type:G,range:[0,1],step:.05,default:.7,label:`Copper`,desc:`How much copper shows through`},pads:{type:G,range:[0,1],step:.05,default:.4,desc:`Round pads where it is bright`},chips:{type:G,range:[0,1],step:.05,default:.5,desc:`Chips where it is dark`},color:{type:G,range:[0,1],step:.05,default:.45,label:`Picture color`,desc:`Tint with the colors of the picture`}}}),{optionTypes:xj,defaults:Sj}=bj;var Cj=V(bj);const wj=vt({name:`Crayon`,description:`Color the picture in with wax crayons on rough paper`,shader:`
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
}`,optionTypes:{size:{type:G,range:[1,10],step:.5,default:3,label:`Crayon width`,desc:`Width of a stroke in pixels`},press:{type:G,range:[0,1],step:.05,default:.5,label:`Pressure`,desc:`How hard the crayon is pressed`},outline:{type:G,range:[0,1],step:.05,default:.6,desc:`Dark lines around the shapes`}}}),{optionTypes:Tj,defaults:Ej}=wj;var eM=V(wj);const tM=`${Ct}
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
}`,nM=vt({name:`Fresco`,description:`An old wall painting: faded earth colors on cracked plaster that flakes off in places`,shader:tM,optionTypes:{fading:{type:G,range:[0,1],step:.05,default:.6,desc:`How pale the colors have become`},cracks:{type:G,range:[0,1],step:.05,default:.6,desc:`How dark the cracks in the plaster are`},flaking:{type:G,range:[0,1],step:.05,default:.35,desc:`How much of the painting has come off`},size:{type:G,range:[.4,3],step:.1,default:1,desc:`Size of the cracks and the bare places`}}}),{optionTypes:rM,defaults:iM}=nM;var aM=V(nM);const oM=vt({name:`Cubist`,description:`Break the picture into tilted planes, each seen from its own side and shaded on its own`,shader:`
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
}`,optionTypes:{planes:{type:G,range:[3,24],step:1,default:15,label:`Cuts`,desc:`Number of cuts`},shift:{type:G,range:[0,1],step:.05,default:.45,desc:`How far each plane is moved and tilted`},shading:{type:G,range:[0,1],step:.05,default:.75,desc:`How strongly the planes run from dark to light at their edges`},earth:{type:G,range:[0,1],step:.05,default:.65,label:`Muted colors`,desc:`How far the colors turn to cool blue, brown and gray`},line:{type:G,range:[0,8],step:.5,default:0,label:`Outlines`,desc:`Width of dark lines along the cuts in pixels`},seed:{type:G,range:[0,50],step:1,default:7,label:`Arrangement`,desc:`Another arrangement of the cuts`}}}),{optionTypes:sM,defaults:cM}=oM;var lM=V(oM);const uM=`${Tt}
vec3 shade(vec2 p) {
  float s = u_size;
  vec4 c = vec4(dab(p, s) * 0.8 + vec3(0.1, 0.07, 0.04), 0.1);
  float loose = 1.0 - u_detail;
  c = strokesOver(p, c, Brush(s * 1.5, 3.0, 1.0, 7.0, 0.5, 0.9, u_vary * 0.5, 0.0));
  c = strokesOver(p, c, Brush(s * 0.8, 3.4, 2.0, 5.0, 0.55, 0.5, u_vary * 0.45, 0.03 + loose * 0.14));
  if (u_detail > 0.0) c = strokesOver(p, c, Brush(max(s * 0.4, 1.5), 3.4, 3.0, 4.0, 0.5, 0.3, u_vary * 0.3, 0.035 + loose * 0.2));
  high = c.a;
  return c.rgb;
}`,dM=`${r}
vec3 finish(vec2 p) { return litPaint(p, u_relief, u_relief * 0.5); }`,fM=vt({name:`Brush Strokes`,description:`Paint the picture over, from broad strokes to fine ones that follow the shapes`,shader:uM,finish:dM,flow:!0,optionTypes:{size:{type:G,range:[4,48],step:1,default:14,label:`Brush size`,desc:`Width of the middle strokes in pixels`},detail:{type:G,range:[0,1],step:.05,default:.65,desc:`How much is gone over with finer brushes`},vary:{type:G,range:[0,1],step:.05,default:.4,label:`Color variety`,desc:`How much the color differs from stroke to stroke`},relief:{type:G,range:[0,1],step:.05,default:.25,desc:`How much the light picks out the paint`}}}),{optionTypes:pM,defaults:mM}=fM;var hM=V(fM);const gM=vt({name:`Bubble Wrap`,description:`Put the picture under a sheet of bubble wrap`,shader:`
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
}`,optionTypes:{size:{type:G,range:[10,80],step:1,default:28,desc:`Width of a bubble in pixels`},bend:{type:G,range:[0,1.5],step:.05,default:.7,desc:`How strongly the bubbles bend the picture`},shine:{type:G,range:[0,1],step:.05,default:.6,desc:`Strength of the reflections`},popped:{type:G,range:[0,1],step:.05,default:.12,desc:`Share of the bubbles that are popped`}}}),{optionTypes:_M,defaults:vM}=gM;var yM=V(gM);const bM=vt({name:`Chalkboard`,description:`Sketch the picture in chalk on a school blackboard`,shader:`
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
}`,optionTypes:{stroke:{type:G,range:[2,20],step:1,default:6,desc:`Width of the shading strokes in pixels`},angle:{type:G,range:[0,180],step:1,default:52,desc:`Direction of the shading strokes`},lines:{type:G,range:[0,3],step:.05,default:1.3,label:`Outlines`,desc:`Strength of the outlines`},color:{type:G,range:[0,1],step:.05,default:.25,desc:`How much colored chalk is used`},dust:{type:G,range:[0,1],step:.05,default:.5,desc:`Smudges left by the eraser`},board:{type:M,default:[34,58,48],desc:`Color of the board`},chalk:{type:M,default:[244,242,232],desc:`Color of the chalk`}}}),{optionTypes:xM,defaults:SM}=bM;var CM=V(bM);export{dS as $,Cl as $n,vv as $t,iO as A,up as An,xi as Ar,S3 as At,xT as B,ap as Bn,cn as Br,d4 as Bt,hk as C,rh as Cn,ps as Cr,E6 as Ct,_O as D,sm as Dn,gi as Dr,c6 as Dt,SO as E,hm as En,Ci as Er,m6 as Et,sD as F,rp as Fn,Ti as Fr,E4 as Ft,cw as G,df as Gn,m2 as Gt,aT as H,wf as Hn,s4 as Ht,nD as I,ep as In,Te as Ir,S4 as It,gC as J,hd as Jn,wy as Jt,ew as K,of as Kn,s2 as Kt,wE as L,ip as Ln,sr as Lr,v4 as Lt,ED as M,fp as Mn,vi as Mr,p3 as Mt,SD as N,dp as Nn,yi as Nr,l3 as Nt,fO as O,tm as On,hi as Or,i6 as Ot,pD as P,np as Pn,Si as Pr,r3 as Pt,hS as Q,gu as Qn,Tv as Qt,vE as R,op as Rn,or as Rr,l4 as Rt,yk as S,fh as Sn,us as Sr,ib as St,rk as T,ym as Tn,bi as Tr,v6 as Tt,ww as U,xf as Un,e4 as Ut,gT as V,Ef as Vn,Ce as Vr,u4 as Vt,hw as W,ff as Wn,x2 as Wt,aC as X,ed as Xn,py as Xt,dC as Y,od as Yn,yy as Yt,ES as Z,Eu as Zn,ay as Zt,uA as _,ug as _n,co as _r,g8 as _t,aM as a,p0 as an,pl as ar,i9 as at,Ek as b,mh as bn,ts as br,Tb as bt,yj as c,c1 as cn,bc as cr,a7 as ct,sj as d,y_ as dn,hc as dr,d5 as dt,lv as en,El as er,aS as et,rj as f,h_ as fn,vc as fr,n5 as ft,mA as g,_g as gn,so as gr,x8 as gt,vA as h,bg as hn,Cs as hr,E8 as ht,lM as i,w0 as in,_l as ir,l9 as it,rO as j,pp as jn,_i as jr,v3 as jt,cO as k,sp as kn,wi as kr,E3 as kt,hj as l,a1 as ln,_c as lr,E5 as lt,SA as m,yg as mn,ws as mr,_x as mt,yM as n,uv as nn,cu as nr,C9 as nt,eM as o,b1 as on,cl as or,T7 as ot,EA as p,Tg as pn,rc as pr,Sx as pt,SC as q,wd as qn,n2 as qt,hM as r,rv as rn,ou as rr,g9 as rt,Cj as s,p1 as sn,Ec as sr,y7 as st,CM as t,av as tn,lu as tr,eS as tt,dj as u,E_ as un,yc as ur,S5 as ut,oA as v,ig as vn,So as vr,s8 as vt,uk as w,wm as wn,Sa as wr,S6 as wt,Sk as x,hh as xn,ls as xr,cb as xt,nA as y,Q as yn,_o as yr,e8 as yt,oE as z,tp as zn,fn as zr,p4 as zt};