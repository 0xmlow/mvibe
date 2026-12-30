var c=Object.defineProperty,e=(e,t)=>{let n=Object.setPrototypeOf({},null);for(var r in e)c(n,r,{get:e[r],enumerable:!0});return t&1||c(n,Symbol.toStringTag,{value:`Module`}),t&2?n:Object.preventExtensions(n)};function t(e){let t=new Uint8Array(e);for(let e=3;e<t.length;e+=4)if(t[e]!==255)return!1;return!0}let l=0;const i=/* @__PURE__ */ new Set,a=/* @__PURE__ */ new Set,o=/* @__PURE__ */ new Set,s=/* @__PURE__ */ new Set,n=()=>l;function r(e){if(e!==l||a.size)throw Error(`Graphics context interrupted`);for(let e of i)if(e.isContextLost?.())throw Error(`Graphics context interrupted`)}function u(e){return o.add(e),()=>{o.delete(e)}}function d(e){s.add(e)}function f(e,t,n,r=!0){e.addEventListener&&(i.add(t),e.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),a.add(t),l++}),e.addEventListener(`webglcontextrestored`,()=>{if(a.delete(t)){if(l++,n(),r)for(let e of s)e();if(t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!0),!a.size)for(let e of o)e()}}))}const p=e=>a.has(e)||e.isContextLost?.(),m=`RGB_APPROX`,h=`OKLAB`,g=(e,t,n)=>Math.max(e,Math.min(t,n)),_=(e,t,n)=>(t*n+e)*4,v=(e,t,n,r,i,a=[0,0,0,0])=>{let o=Math.round(g(0,t-1,r)),s=Math.round(g(0,n-1,i)),c=_(o,s,t);return a[0]=e[c]??0,a[1]=e[c+1]??0,a[2]=e[c+2]??0,a[3]=e[c+3]??0,a},y=(e,t,n,r,i,a=[0,0,0,0])=>{let o=g(0,t-1,r),s=g(0,n-1,i),c=Math.floor(o),l=Math.floor(s),u=Math.min(t-1,c+1),d=Math.min(n-1,l+1),f=o-c,p=s-l,m=_(c,l,t),h=_(u,l,t),v=_(c,d,t),y=_(u,d,t),b=(1-f)*(1-p),x=f*(1-p),S=(1-f)*p,C=f*p;return a[0]=Math.round((e[m]??0)*b+(e[h]??0)*x+(e[v]??0)*S+(e[y]??0)*C),a[1]=Math.round((e[m+1]??0)*b+(e[h+1]??0)*x+(e[v+1]??0)*S+(e[y+1]??0)*C),a[2]=Math.round((e[m+2]??0)*b+(e[h+2]??0)*x+(e[v+2]??0)*S+(e[y+2]??0)*C),a[3]=Math.round((e[m+3]??0)*b+(e[h+3]??0)*x+(e[v+3]??0)*S+(e[y+3]??0)*C),a},b=(e,t,n)=>(e+n*t)*4,x=(e,t,n,r,i,a)=>{e[t]=n,e[t+1]=r,e[t+2]=i,e[t+3]=a},S={RGB:`RGB`,RED:`RED`,GREEN:`GREEN`,BLUE:`BLUE`,LUMA:`LUMA`,HUE:`HUE`,HSV_SATURATION:`HSV_SATURATION`,VALUE:`VALUE`,HSL_SATURATION:`HSL_SATURATION`,LIGHTNESS:`LIGHTNESS`},C=e=>Math.max(0,Math.min(255,Math.round(e))),w=e=>Math.max(0,Math.min(1,e)),T=(e,t,n)=>Math.max(e,Math.min(t,n)),E=(e,t)=>e[t]??0,D=(e,t)=>e[t]??{dx:0,dy:0,magnitude:0,motionStrength:0,confidence:0,error:1},O=(e,t,n)=>{let r=(e%360+360)%360,i=n*t,a=i*(1-Math.abs(r/60%2-1)),o=n-i,s,c,l;return r<60?[s,c,l]=[i,a,0]:r<120?[s,c,l]=[a,i,0]:r<180?[s,c,l]=[0,i,a]:r<240?[s,c,l]=[0,a,i]:r<300?[s,c,l]=[a,0,i]:[s,c,l]=[i,0,a],[C((s+o)*255),C((c+o)*255),C((l+o)*255)]},ee=(e,t,n,r,i=!0)=>{let a=Math.atan2(-t,e)/(Math.PI*2)*360;return O(a,Math.max(.35,r),i?Math.max(.25,n):.95)},k=(e,t,n,r,i,a,o,s,c=255)=>{let l=Math.round(r),u=Math.round(i),d=Math.round(a),f=Math.round(o),p=Math.abs(d-l),m=Math.abs(f-u),h=l<d?1:-1,g=u<f?1:-1,_=p-m;for(;l>=0&&l<t&&u>=0&&u<n&&x(e,b(l,u,t),s[0],s[1],s[2],c),l!==d||u!==f;){let e=_*2;e>-m&&(_-=m,l+=h),e<p&&(_+=p,u+=g)}},te=(e,t,n,r,i,a,o,s,c,l=255)=>{let u=a-r,d=o-i,f=Math.sqrt(u*u+d*d);if(f<.05)return;if(c===`LINE`){k(e,t,n,r,i,a,o,s,l);return}let p=u/f,m=d/f,h=-m,g=Math.max(2,Math.min(6,f*.35)),_=r-p*Math.min(1.2,f*.08),v=i-m*Math.min(1.2,f*.08);if(c===`DOT`)k(e,t,n,_,v,a,o,s,l),k(e,t,n,r-1,i,r+1,i,s,l),k(e,t,n,r,i-1,r,i+1,s,l);else if(c===`NEEDLE`){k(e,t,n,_,v,a,o,s,l);let r=a-p*g,i=o-m*g;k(e,t,n,a,o,r+h*g*.35,i+p*g*.35,s,l),k(e,t,n,a,o,r-h*g*.35,i-p*g*.35,s,l)}else if(c===`TRIANGLE`){let r=a-p*g,i=o-m*g;k(e,t,n,_,v,r,i,s,l),k(e,t,n,a,o,r+h*g*.55,i+p*g*.55,s,l),k(e,t,n,a,o,r-h*g*.55,i-p*g*.55,s,l),k(e,t,n,r+h*g*.55,i+p*g*.55,r-h*g*.55,i-p*g*.55,s,l)}else k(e,t,n,_,v,a,o,s,l),k(e,t,n,a,o,a-p*g+h*g*.5,o-m*g+p*g*.5,s,l),k(e,t,n,a,o,a-p*g-h*g*.5,o-m*g-p*g*.5,s,l)},ne=(e,t,n,r,i,a,o,s,c,l,u=null,d=null,f=0,p=1/0,m=0)=>{let h=0,g=0,_=m>0?m:0;for(let m=0;m<o;m+=1){let v=a+m;if(v>=r)break;let y=T(0,r-1,v+c),x=v*n,C=y*n;for(let r=0;r<o;r+=1){let a=i+r;if(a>=n)break;let o=b(a,v,n),c=T(0,n-1,a+s);if(l===S.RGB){let r=b(c,y,n);h+=Math.abs(E(e,o)-E(t,r)),h+=Math.abs(E(e,o+1)-E(t,r+1)),h+=Math.abs(E(e,o+2)-E(t,r+2)),g+=3}else{let r=x+a,i=C+c,s=b(c,y,n),p=u?u[r]??0:l===S.RED?E(e,o):l===S.GREEN?E(e,o+1):l===S.BLUE?E(e,o+2):E(e,o)*.2126+E(e,o+1)*.7152+E(e,o+2)*.0722,m=d?d[i]??0:l===S.RED?E(t,s):l===S.GREEN?E(t,s+1):l===S.BLUE?E(t,s+2):E(t,s)*.2126+E(t,s+1)*.7152+E(t,s+2)*.0722,_=Math.abs(p-m);h+=f>0?Math.min(_,f-_):_,g+=1}if(g>0&&h>p*(_>0?_:g))return h/g}}return g>0?h/g:1/0},re=(e,t,n,r,i,a,o,s,c,l,u)=>{let d=0;for(let f=a;f<s;f+=1){let a=f*n,s=T(0,r-1,f+l)*n;for(let r=i;r<o;r+=1){let i=r+c,o=i<0?0:i>=n?n-1:i,l=e[a+r]-t[s+o];if((d+=l<0?-l:l)>u)return 1/0}}return d},A=(e,t,n,r,i)=>{let a=Math.sqrt(e*e+t*t);return{dx:e,dy:t,magnitude:a,motionStrength:w(a/Math.max(1,r)),confidence:w((i-n)/Math.max(1,i)),error:n}},j=(e,t,n,r,i,a,o,s,c,l,u=null)=>{let d=0,f=0,p=u?.currentScalar||null,m=u?.previousScalar||null,h=u?.circularRange||0,g=u?.scale??1,_=l===S.RGB?3:1,v=Math.max(0,Math.min(o,n-i))*Math.max(0,Math.min(o,r-a))*_,y=ne(e,t,n,r,i,a,o,0,0,l,p,m,h,1/0,v),b=p&&m&&h===0&&v>0;for(let c=-s;c<=s&&y>0;c+=1)for(let u=-s;u<=s;u+=1){if(u===0&&c===0)continue;if(b){let e=re(p,m,n,r,i,a,Math.min(n,i+o),Math.min(r,a+o),u,c,y*v)/v;e<y&&(y=e,d=u,f=c);continue}let s=ne(e,t,n,r,i,a,o,u,c,l,p,m,h,y,v);s<y&&(y=s,d=u,f=c)}return A(d,f,y/g,s,c)},M=(e,t,n,r,i)=>{if(r<=0)return e.map(e=>({...e}));let a=Array(e.length);for(let o=0;o<n;o+=1)for(let s=0;s<t;s+=1){let c=0,l=0,u=0,d=0,f=0;for(let r=-1;r<=1;r+=1){let i=o+r;if(!(i<0||i>=n))for(let n=-1;n<=1;n+=1){let a=s+n;if(a<0||a>=t)continue;let o=D(e,i*t+a),p=n===0&&r===0?2:1;c+=o.dx*p,l+=o.dy*p,u+=o.confidence*p,d+=o.error*p,f+=p}}let p=D(e,o*t+s),m=c/f,h=l/f,g=p.dx*(1-r)+m*r,_=p.dy*(1-r)+h*r,v=Math.sqrt(g*g+_*_);a[o*t+s]={dx:g,dy:_,magnitude:v,motionStrength:w(v/Math.max(1,i)),confidence:p.confidence*(1-r)+u/f*r,error:p.error*(1-r)+d/f*r}}return a},ie=(e,t,n)=>{if(!t||n<=0||t.length!==e.length)return e.map(e=>({...e}));let r=Array(e.length);for(let i=0;i<e.length;i+=1){let a=D(e,i),o=D(t,i),s=a.dx*(1-n)+o.dx*n,c=a.dy*(1-n)+o.dy*n,l=Math.sqrt(s*s+c*c);r[i]={dx:s,dy:c,magnitude:l,motionStrength:a.motionStrength*(1-n)+o.motionStrength*n,confidence:a.confidence*(1-n)+o.confidence*n,error:a.error*(1-n)+o.error*n}}return r},ae=e=>{let t=new Float32Array(e.length*4);for(let n=0;n<e.length;n+=1){let r=n*4,i=D(e,n);t[r]=i.dx,t[r+1]=i.dy,t[r+2]=i.confidence,t[r+3]=i.motionStrength}return t},oe=e=>{let t=0;for(let n=0;n<e.length;n+=1)t+=e[n]?.length??0;let n=new Float32Array(t*4),r=0;for(let t=0;t<e.length;t+=1){let i=e[t]??[];for(let e=0;e<i.length;e+=1){let t=D(i,e);n[r]=t.dx,n[r+1]=t.dy,n[r+2]=t.confidence,n[r+3]=t.motionStrength,r+=4}}return n},se=(e,t)=>{if(!e||e.length!==t*4)return;let n=Array(t);for(let r=0;r<t;r+=1){let t=r*4,i=e[t]??0,a=e[t+1]??0,o=e[t+2]??0,s=e[t+3]??0;n[r]={dx:i,dy:a,magnitude:Math.sqrt(i*i+a*a),confidence:o,motionStrength:s,error:Math.max(0,1-o)}}return n},ce=(e,t)=>{for(let n=0;n<e.length;n+=4)e[n]=C((e[n]??0)*t),e[n+1]=C((e[n+1]??0)*t),e[n+2]=C((e[n+2]??0)*t),e[n+3]=255},le=(e,t,n)=>{for(let r=0;r<e.length;r+=4)e[r]=C((e[r]??0)+(t[r]??0)*n),e[r+1]=C((e[r+1]??0)+(t[r+1]??0)*n),e[r+2]=C((e[r+2]??0)+(t[r+2]??0)*n),e[r+3]=255},ue=(e,t=12,n=12,r=14)=>{for(let i=0;i<e.length;i+=4)e[i]=t,e[i+1]=n,e[i+2]=r,e[i+3]=255},de=/* @__PURE__ */ new Float32Array(256);for(let e=0;e<256;e++){let t=e/255;de[e]=t<=.04045?t/12.92:((t+.055)/1.055)**2.4}const N=e=>en(mt(0,255,e)),fe=e=>{let t=e<=.0031308?e*12.92:1.055*e**(1/2.4)-.055;return Math.round(Math.max(0,Math.min(1,t))*255)},pe=e=>{let t=new Float32Array(e.length);for(let n=0;n<e.length;n+=4)t[n]=de[e[n]??0]??0,t[n+1]=de[e[n+1]??0]??0,t[n+2]=de[e[n+2]??0]??0,t[n+3]=(e[n+3]??0)/255;return t},me=(e,t)=>{for(let n=0;n<e.length;n+=4)t[n]=fe(e[n]??0),t[n+1]=fe(e[n+1]??0),t[n+2]=fe(e[n+2]??0),t[n+3]=Math.round(Math.max(0,Math.min(1,e[n+3]??0))*255)},he=[0,0,0,0],ge=[0,0,0,0],_e=e=>(he[0]=N(P(e,0)),he[1]=N(P(e,1)),he[2]=N(P(e,2)),he[3]=P(e,3)/255,he),et=e=>(ge[0]=fe(P(e,0)),ge[1]=fe(P(e,1)),ge[2]=fe(P(e,2)),ge[3]=Math.round(Math.max(0,Math.min(1,P(e,3)))*255),ge),tt=/* @__PURE__ */ new Uint8Array(256),nt=/* @__PURE__ */ new Uint8Array(256);for(let e=0;e<256;e++)tt[e]=Math.round((de[e]??0)*255);{let e=Array.from({length:256},()=>[]);for(let t=0;t<256;t++)e[tt[t]??0]?.push(t);for(let t=0;t<256;t++){let n=e[t]??[];nt[t]=n.length>0?n[Math.floor(n.length/2)]??0:0}nt.length>0&&(nt[0]=0),nt.length>255&&(nt[255]=255)}const P=(e,t)=>e[t]??0,F=(e,t=0)=>[P(e,t),P(e,t+1),P(e,t+2),P(e,t+3)],rt=(e,t)=>F(e[t]??[],0),it=(e,t,n)=>typeof e?.getColor==`function`?e.getColor(t,n):t,at=(e,t,n)=>{if(typeof e?.getColor!=`function`)return t;let r=et(t),i=e.getColor(r,n);return _e(i)},ot=(e,t,n,r)=>{if(!r)return e.getColor(t,n);let i=et(t),a=e.getColor(i,n);return _e(a)},st=e=>Number.isInteger(e)&&e>=0&&e<=255,ct=e=>{let t=/* @__PURE__ */ new Map;return(n,r)=>{let i=P(n,0),a=P(n,1),o=P(n,2),s=P(n,3);if(r!==void 0||!st(i)||!st(a)||!st(o)||!st(s))return e(n,r);let c=(i<<24|a<<16|o<<8|s)>>>0,l=t.get(c);if(l!==void 0)return l;let u=e(n,r);return t.size>=65536&&t.clear(),t.set(c,u),u}};let lt=!1;const ut=()=>lt,dt=e=>{un=e.nearest_lab_precomputed,dn=e.quantize_buffer_rgb,fn=e.quantize_buffer_lab,pn=e.quantize_buffer_rgb_approx,mn=e.quantize_buffer_hsv,hn=e.quantize_buffer_oklab,gn=e.error_diffuse_buffer,_n=e.error_diffuse_custom_order,er=e.riemersma_dither,tr=e.apply_channel_lut,lt=!0};Promise.resolve().then(()=>uv).then(async e=>(await e.default(),dt(e),!0)).catch(e=>(console.error(`WASM module failed to load, using JS fallback:`,e),!1));const ft=e=>{let t=e/255;return t<=.04045?t/12.92:((t+.055)/1.055)**2.4},pt=(e,t=!0)=>{let[n,r,i,a]=F(e),[o,s,c]=t?[ft(n),ft(r),ft(i)]:[n/255,r/255,i/255];return(.299*o+.587*s+.114*c)*a},mt=(e,t,n)=>Math.max(e,Math.min(t,n)),I=(e,t,n,r)=>[e,t,n,r],ht={CIE_1931:{D65:{x:95.047,y:100,z:108.883}},CIE_1964:{D65:{x:94.811,y:100,z:107.304}}},gt=e=>{let[t,n,r,i]=F(e),a=t/255,o=n/255,s=r/255,c=i/255,l,u,d=Math.min(a,o,s),f=Math.max(a,o,s),p=f-d;if(p>0)u=p/f;else return l=u=0,[l,u,f,c];return l=a===f?(o-s)/p:o===f?2+(s-a)/p:4+(a-o)/p,(l*=60)<0&&(l+=360),[l,u,f,c]},_t=e=>{let t=e/255;return t>.04045?((t+.055)/1.055)**2.4:t/12.92},en=e=>st(e)?de[e]:_t(e),tn=(e,t=ht.CIE_1931.D65)=>{let[n,r,i,a]=F(e),o=en(n)*100,s=en(r)*100,c=en(i)*100,l=o*.4124+s*.3576+c*.1805,u=o*.2126+s*.7152+c*.0722,d=o*.0193+s*.1192+c*.9505;return l/=t.x,u/=t.y,d/=t.z,l=l>.008856?l**(1/3):l*7.787+16/116,u=u>.008856?u**(1/3):u*7.787+16/116,d=d>.008856?d**(1/3):d*7.787+16/116,[116*u-16,500*(l-u),200*(u-d),a]},nn=e=>{let[t,n,r,i]=F(e),a=en(t),o=en(n),s=en(r),c=.4122214708*a+.5363325363*o+.0514459929*s,l=.2119034982*a+.6806995451*o+.1073969566*s,u=.0883024619*a+.2817188376*o+.6299787005*s,d=Math.cbrt(c),f=Math.cbrt(l),p=Math.cbrt(u);return[.2104542553*d+.793617785*f-.0040720468*p,1.9779984951*d-2.428592205*f+.4505937099*p,.0259040371*d+.7827717662*f-.808675766*p,i]},rn=()=>(console.error(`WASM module not loaded!`),0),an=()=>(console.error(`WASM module not loaded!`),/* @__PURE__ */ new Uint8Array),on=()=>(console.error(`WASM module not loaded!`),/* @__PURE__ */ new Uint8Array),sn=()=>{console.error(`WASM module not loaded!`)},cn=()=>{console.error(`WASM module not loaded!`)},ln=()=>{console.error(`WASM module not loaded!`)};let un=rn,dn=an,fn=an,pn=an,mn=an,hn=an,gn=on,_n=sn,er=cn,tr=ln;const nr=ct(tn),rr=ct(nn);let ir=null,ar=null,or=null,sr,cr=null;const lr=(e,t,n=ht.CIE_1931.D65)=>{if(cr!==t||sr?.x!==n.x||sr.y!==n.y||sr.z!==n.z){or=new Float64Array(t.length*3);for(let e=0;e<t.length;e++){let r=tn(rt(t,e),n);or[e*3]=r[0]??0,or[e*3+1]=r[1]??0,or[e*3+2]=r[2]??0}cr=t,sr={...n}}return un(P(e,0),P(e,1),P(e,2),or,n.x,n.y,n.z)},ur=e=>{if(ar!==e){ir=new Float64Array(e.length*4);for(let t=0;t<e.length;t++){let[n,r,i,a]=rt(e,t);ir[t*4]=n,ir[t*4+1]=r,ir[t*4+2]=i,ir[t*4+3]=a}ar=e}return ir},dr=(e,t)=>dn(e,ur(t)),fr=(e,t,n=ht.CIE_1931.D65)=>fn(e,ur(t),n.x,n.y,n.z),pr=(e,t)=>pn(e,ur(t)),mr=(e,t)=>mn(e,ur(t)),hr=(e,t)=>hn(e,ur(t)),gr=e=>e?.options?.colorDistanceAlgorithm??e?.defaults?.colorDistanceAlgorithm??null,_r=/* @__PURE__ */ new Set,ei=/* @__PURE__ */ new Set,ti=/* @__PURE__ */ new Map,ni=/* @__PURE__ */ new Map,ri=/* @__PURE__ */ new Set,ii=(e,t)=>{let n=ni.get(e);n||(n=/* @__PURE__ */ new Set,ni.set(e,n));let r=n.size;n.add(t),n.size!==r&&ri.forEach(e=>{try{e()}catch{}})},ai=(e,t,n)=>{ei.add(e);let r=`${t?`WASM`:`JS`} (${n})`;ti.set(e,{didWasm:t,reason:n,label:r}),ii(e,t?`WASM`:`JS`);let i=`${e}|${t}|${n}`;_r.has(i)||(_r.add(i),console.info(`[filter:${e}] ${r}`))},oi=(e,t,n)=>{ei.add(e);let r=`${t} (${n})`;ti.set(e,{didWasm:!0,reason:`${t} ${n}`,label:r}),ii(e,t);let i=`${e}|${t}|${n}`;_r.has(i)||(_r.add(i),console.info(`[filter:${e}] ${r}`))},si=(e,t)=>{if(ei.has(e))return;ei.add(e);let n=[];t?.noWASM&&n.push(`no WASM: ${t.noWASM}`),t?.noGL&&n.push(`no GL: ${t.noGL}`);let r=n.length>0?n.join(`; `):`no wasm/gpu path`,i=`JS (${r})`;ti.set(e,{didWasm:!1,reason:r,label:i}),ii(e,`JS`),console.info(`[filter:${e}] ${i}`)},ci=()=>new Map(ti),li={LEVELS:0,RGB:1,RGB_APPROX:2,HSV:3,LAB:4,OKLAB:5},ui=e=>{switch(e){case`RGB`:return li.RGB;case m:return li.RGB_APPROX;case`HSV`:return li.HSV;case`LAB`:return li.LAB;case h:return li.OKLAB;default:return null}},di=(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g,_,v=ht.CIE_1931.D65)=>gn(e,t,n,r,i,a,o,s,c,l,u,d,f??fi,p??fi,m,h,g,_?ur(_):/* @__PURE__ */ new Float64Array,v.x,v.y,v.z),fi=/* @__PURE__ */ new Uint8Array,pi=(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g,_=ht.CIE_1931.D65)=>_n(e,t,n,r,i,a,o,s,c,l,u,d??fi,f??fi,p,m,h,g?ur(g):/* @__PURE__ */ new Float64Array,_.x,_.y,_.z),mi=(e,t,n,r,i,a,o,s,c,l,u,d=ht.CIE_1931.D65)=>er(e,t,n,r,i,a,o,s,c,l,u?ur(u):/* @__PURE__ */ new Float64Array,d.x,d.y,d.z),hi={RENORMALIZE:0,CLAMPED:1,DROP:2,ROTATE:3,SYMMETRIC:4},gi={BOUSTROPHEDON:0,REVERSE:1,BLOCK2:2,BLOCK3:3,BLOCK4:4,BLOCK8:5,TRIANGULAR:6,GRAYCODE:7,BITREVERSE:8,PRIME:9,RANDOM:10},_i=(e,t=ht.CIE_1931.D65)=>{let[n,r,i,a]=F(e),o=(n+16)/116,s=r/500+o,c=o-i/200;o=o**3>.008856?o**3:(o-16/116)/7.787,s=s**3>.008856?s**3:(s-16/116)/7.787,c=c**3>.008856?c**3:(c-16/116)/7.787,s*=t.x,o*=t.y,c*=t.z,s/=100,o/=100,c/=100;let l=s*3.2406+o*-1.5372+c*-.4986,u=s*-.9689+o*1.8758+c*.0415,d=s*.0557+o*-.204+c*1.057;return l=l>.0031308?1.055*l**(1/2.4)-.055:12.92*l,u=u>.0031308?1.055*u**(1/2.4)-.055:12.92*u,d=d>.0031308?1.055*d**(1/2.4)-.055:12.92*d,l=mt(0,255,Math.round(l*255)),u=mt(0,255,Math.round(u*255)),d=mt(0,255,Math.round(d*255)),[l,u,d,a]},ea=(e,t,n)=>{let[r,i,a]=F(e),[o,s,c]=F(t);switch(n){case`RGB`:return(r-o)**2+(i-s)**2+(a-c)**2;case`LAB`:{let n=nr(e),r=tn(t);return((r[0]??0)-(n[0]??0))**2+((r[1]??0)-(n[1]??0))**2+((r[2]??0)-(n[2]??0))**2}case h:{let n=rr(e),r=nn(t);return((r[0]??0)-(n[0]??0))**2+((r[1]??0)-(n[1]??0))**2+((r[2]??0)-(n[2]??0))**2}case m:{let e=(r+o)/2,t=r-o,n=i-s,l=a-c,u=(2+e/256)*t**2,d=4*n**2,f=(2+(255-e)/256)*l**2;return u+d+f}case`HSV`:{let n=gt(e),r=gt(t),i=Math.min(Math.abs((r[0]??0)-(n[0]??0)),360-Math.abs((r[0]??0)-(n[0]??0)))/180,a=Math.abs((r[1]??0)-(n[1]??0)),o=Math.abs((r[2]??0)-(n[2]??0));return i**2+a**2+o**2}default:return-1}},ta=(e,t,n,r,i=`RGB`)=>{let[a,o,s,c]=F(e),l={r:{min:a,max:a},g:{min:o,max:o},b:{min:s,max:s},a:{min:c,max:c}},u=[];for(let t=0;t<e.length;t+=4){let[n,r,a,o]=F(e,t),s=I(n,r,a,o),c=i===`RGB`?s:nr(s),d=c[0],f=c[1],p=c[2],m=c[3];l.r.min=d<l.r.min?d:l.r.min,l.r.max=d>l.r.max?d:l.r.max,l.g.min=f<l.g.min?f:l.g.min,l.g.max=f>l.g.max?f:l.g.max,l.b.min=p<l.b.min?p:l.b.min,l.b.max=p>l.b.max?p:l.b.max,l.a.min=m<l.a.min?m:l.a.min,l.a.max=m>l.a.max?m:l.a.max,u.push(c)}let d=[{channel:0,range:l.r.max-l.r.min},{channel:1,range:l.g.max-l.g.min},{channel:2,range:l.b.max-l.b.min},{channel:3,range:l.a.max-l.a.min}].sort((e,t)=>t.range-e.range),f=(e,t,n,i,a,o)=>{if(e.length<=1)return e.length===0?[]:[e[0]??[0,0,0,0]];let s=t[i%(a?3:4)]??{channel:0,range:0};e.sort((e,t)=>(t[s.channel]??0)-(e[s.channel]??0));let c=Math.floor(e.length/2);if(n<=0)switch(r){case`AVERAGE`:{let t=[0,0,0,0];return e.forEach(n=>{t[0]+=(n[0]??0)/e.length,t[1]+=(n[1]??0)/e.length,t[2]+=(n[2]??0)/e.length,t[3]+=(n[3]??0)/e.length}),[t.map(e=>Math.floor(e))]}case`FIRST`:return[e[0]??[0,0,0,0]];default:case`MID`:return[e[c]??[0,0,0,0]]}return[e.slice(0,c),e.slice(c,e.length)].map(e=>f(e,t,n-1,i+1,a,o)).reduce((e,t)=>e.concat(t),[])},p=f(u,d,t,0,n,r).filter(e=>e!=null);return i===`RGB`?p:i===`LAB`?p.map(e=>_i(e)):[]},na=(e,t)=>{if(e.length<=t)return e;let n=new Uint8ClampedArray(e.length*4);for(let t=0;t<e.length;t++)n[t*4]=e[t][0],n[t*4+1]=e[t][1],n[t*4+2]=e[t][2],n[t*4+3]=e[t][3]??255;let r=ta(n,Math.max(1,Math.floor(Math.log2(t))),!0,`MID`,`RGB`),i=/* @__PURE__ */ new Set,a=[];for(let e of r){let t=`${e[0]},${e[1]},${e[2]}`;i.has(t)||(i.add(t),a.push([e[0],e[1],e[2],e[3]??255]))}return a.slice(0,t)},ra=(e,t)=>e.map(e=>e.map(e=>e&&e*t)),ia=(e,t,n)=>(e+n*t)*4,aa=(e,t,n,r,i,a)=>{t<e.length&&(e[t]=n),t+1<e.length&&(e[t+1]=r),t+2<e.length&&(e[t+2]=i),t+3<e.length&&(e[t+3]=a)};let oa=0,sa=0;const L=/* @__PURE__ */ new Map,ca=/* @__PURE__ */ new WeakSet,la={allocations:0,reuses:0,releases:0},ua=()=>({...la,pooled:sa,pooledBytes:oa,buckets:L.size}),da=(e,t)=>`${e}x${t}`,fa=e=>{e.width=0,e.height=0},pa=()=>{let e=L.entries().next().value;if(!e)return;let[t,n]=e,r=n.shift();--sa,oa-=r.width*r.height*4,ca.delete(r),n.length||L.delete(t),fa(r)},ma=(e,t)=>{if(typeof document<`u`){let n=document.createElement(`canvas`);return n.width=e,n.height=t,n}return new OffscreenCanvas(e,t)},ha=(e,t)=>{e.width=t;let n=e.getContext(`2d`);n&&(n.setTransform(1,0,0,1,0,0),n.globalAlpha=1,n.globalCompositeOperation=`source-over`,n.filter=`none`,n.shadowBlur=0,n.shadowColor=`rgba(0, 0, 0, 0)`,n.shadowOffsetX=0,n.shadowOffsetY=0,n.setLineDash([]),n.lineDashOffset=0,n.beginPath(),n.clearRect(0,0,e.width,e.height))},R=(e,t)=>{let n=da(e,t),r=L.get(n);if(r&&r.length>0){let t=r.pop();return ca.delete(t),--sa,oa-=t.width*t.height*4,L.delete(n),r.length&&L.set(n,r),la.reuses++,ha(t,e),t}return la.allocations++,ma(e,t)},z=e=>{if(!e||ca.has(e))return;let t=e.width*e.height*4,n=da(e.width,e.height);if(t>67108864||(L.get(n)?.length??0)>=6){fa(e);return}for(;oa+t>67108864||sa>=64;)pa();let r=L.get(n)??[];L.delete(n),L.set(n,r),r.push(e),ca.add(e),oa+=t,sa+=1,la.releases++},ga=(e,t)=>{try{return t()}finally{let t=/* @__PURE__ */ new Set;for(let n of e)n&&!t.has(n)&&(t.add(n),z(n))}},_a=(e,t=!0)=>{let n=R(e.width,e.height),r=(typeof HTMLCanvasElement<`u`&&n instanceof HTMLCanvasElement,n.getContext(`2d`,{willReadFrequently:!0}));return r&&(t?r.drawImage(e,0,0):typeof r.clearRect==`function`&&r.clearRect(0,0,n.width,n.height)),n};let eo=null,to=null,no=!1,ro=!1;const io=(e=1,t=1)=>{if(typeof document<`u`){let n=document.createElement(`canvas`);return n.width=e,n.height=t,n}return typeof OffscreenCanvas<`u`?new OffscreenCanvas(e,t):null},B=()=>{if(eo&&to)return p(eo)?null:{gl:eo,canvas:to};if(no&&!ro)return null;no=!0;let e=io();if(!e)return null;let t=e.getContext(`webgl2`,{premultipliedAlpha:!1,preserveDrawingBuffer:!0,antialias:!1,depth:!1,stencil:!1});return t?(ro=!0,eo=t,to=e,f(e,t,()=>{mo++,go=null;for(let e in W)delete W[e]}),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!0),{gl:t,canvas:e}):null},ao=()=>eo&&to?{gl:eo,canvas:to}:null,oo=()=>B()!==null,so=(e,t)=>{let n=typeof document<`u`?(()=>{let n=document.createElement(`canvas`);return n.width=e,n.height=t,n})():new OffscreenCanvas(e,t),r=n.getContext(`2d`);if(!r)return n;r.fillStyle=`#1a1a1a`,r.fillRect(0,0,e,t);let i=Math.max(10,Math.min(28,Math.round(Math.min(e,t)/16)));return r.fillStyle=`#ffb74d`,r.font=`${i}px monospace`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(`WebGL2 required`,e/2,t/2),n},V={programs:0,textures:0,framebuffers:0,readoutCanvases:0,readoutCanvasReuses:0},co=()=>({...V}),lo=()=>{V.programs=0,V.textures=0,V.framebuffers=0,V.readoutCanvases=0,V.readoutCanvasReuses=0},uo=()=>({texPool:Object.keys(W).length,canvasPool:ua().pooled}),fo=(e,t)=>{let n=ua(),r=R(e,t);return ua().reuses>n.reuses?V.readoutCanvasReuses++:V.readoutCanvases++,r},po=(e,t,n)=>{let r=e.createShader(t);if(!r)throw Error(`createShader failed`);try{if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)){let t=e.getShaderInfoLog(r)||`(no log)`;throw Error(`shader compile failed: ${t}
--- src ---
${n}`)}return r}catch(t){try{e.deleteShader(r)}catch{}throw t}};let mo=0;function H(e,t,n){let r=ho(e,t,n),i=mo;function a(){return i!==mo&&(r=ho(e,t,n),i=mo),r}return{get prog(){return a().prog},get uniforms(){return a().uniforms}}}const ho=(e,t,n)=>{let r=null,i=null,a=null,o=()=>{if(a&&r)try{e.detachShader(a,r)}catch{}if(a&&i)try{e.detachShader(a,i)}catch{}if(r)try{e.deleteShader(r)}catch{}if(i)try{e.deleteShader(i)}catch{}if(a)try{e.deleteProgram(a)}catch{}};try{if(r=po(e,e.VERTEX_SHADER,`#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`),i=po(e,e.FRAGMENT_SHADER,t),!(a=e.createProgram()))throw Error(`createProgram failed`);if(e.attachShader(a,r),e.attachShader(a,i),e.bindAttribLocation(a,0,`a_pos`),e.linkProgram(a),!e.getProgramParameter(a,e.LINK_STATUS)){let t=e.getProgramInfoLog(a)||`(no log)`;throw Error(`program link failed: ${t}`)}let o={};for(let t of n)o[t]=e.getUniformLocation(a,t);return e.detachShader(a,r),e.detachShader(a,i),e.deleteShader(r),e.deleteShader(i),i=r=null,V.programs++,{prog:a,uniforms:o}}catch(e){throw o(),e}};let go=null;const _o=e=>{let t=e.createVertexArray();if(!t)throw Error(`createVertexArray failed`);let n=null;try{if(!(n=e.createBuffer()))throw Error(`createBuffer failed`);return e.bindVertexArray(t),e.bindBuffer(e.ARRAY_BUFFER,n),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindVertexArray(null),t}catch(r){try{e.bindVertexArray(null)}catch{}if(n)try{e.deleteBuffer(n)}catch{}try{e.deleteVertexArray(t)}catch{}throw r}},U=e=>go||=_o(e),W={},es=/* @__PURE__ */ new WeakMap;let ts=0;const ns=/* @__PURE__ */ new WeakSet;function rs(e=0xc000000){let t=Object.keys(W),n=0;for(let e of t){let t=W[e];n+=t.w*t.h*(ns.has(t)?8:4)}if(n>e){let r=t.filter(e=>e.endsWith(`:source`)&&es.has(W[e])).sort((e,t)=>es.get(W[e])-es.get(W[t]));for(let t of r){let r=W[t];if(ss(t),(n-=r.w*r.h*4)<=e)break}}return n}const is=(e,t,n)=>{if(t)try{e.deleteTexture(t)}catch{}if(n)try{e.deleteFramebuffer(n)}catch{}},G=(e,t,n,r)=>{let i=W[t];if(i&&i.w===n&&i.h===r)return i;i&&(delete W[t],is(e,i.tex,i.fbo));let a=null,o=null;try{if(a=e.createTexture(),o=e.createFramebuffer(),!a||!o)throw Error(`createTexture/Framebuffer failed`);e.bindTexture(e.TEXTURE_2D,a),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,n,r,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,a,0);let i={tex:a,fbo:o,w:n,h:r};return W[t]=i,V.textures++,V.framebuffers++,i}catch(t){throw is(e,a,o),t}},as=(e,t,n,r)=>{if(!e.getExtension(`EXT_color_buffer_float`))return null;let i=W[t];if(i&&i.w===n&&i.h===r)return i;i&&(delete W[t],is(e,i.tex,i.fbo));let a=null,o=null;try{if(a=e.createTexture(),o=e.createFramebuffer(),!a||!o||(e.bindTexture(e.TEXTURE_2D,a),e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,n,r,0,e.RGBA,e.HALF_FLOAT,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,a,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))return is(e,a,o),null;let i={tex:a,fbo:o,w:n,h:r};return ns.add(i),W[t]=i,V.textures++,V.framebuffers++,i}catch(t){throw is(e,a,o),t}},os=(e,t,n,r,i)=>{e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.bindTexture(e.TEXTURE_2D,t.tex),e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,n,r,0,e.RGBA,e.FLOAT,i),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0)},ss=e=>{let t=ao(),n=W[e];t&&n&&(t.gl.deleteTexture(n.tex),t.gl.deleteFramebuffer(n.fbo),delete W[e])},cs=e=>{let t=ao();if(!t)return 0;let{gl:n}=t,r=0;for(let t of Object.keys(W)){if(e&&!t.startsWith(e))continue;let i=W[t];n.deleteTexture(i.tex),n.deleteFramebuffer(i.fbo),delete W[t],r++}return r},ls=()=>Object.keys(W),us=(e,t,n)=>{es.set(t,++ts),e.bindTexture(e.TEXTURE_2D,t.tex),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,n)},K=(e,t,n,r,i,a,o)=>{t&&es.delete(t),e.bindFramebuffer(e.FRAMEBUFFER,t?t.fbo:null),e.viewport(0,0,n,r),e.useProgram(i.prog),a(),e.bindVertexArray(o),e.drawArrays(e.TRIANGLE_STRIP,0,4),e.bindVertexArray(null)},ds=(e,t,n)=>{let r=fo(t,n);if(!r)return null;let i=r.getContext(`2d`,{willReadFrequently:!0});return i?(i.drawImage(e,0,0),r):(z(r),null)},fs=(e,t,n)=>{e.width!==t&&(e.width=t),e.height!==n&&(e.height=n)};typeof globalThis<`u`&&(globalThis.__glDiag={getContext:()=>ao()?.gl,getStats:co,resetStats:lo,getPoolSizes:uo,getTexPoolKeys:ls,releaseTextures:cs});const ps=`ACTION`,ms=`BOOL`,hs=`ENUM`,gs=`RANGE`,_s=`STRING`,ec=`TEXT`,tc=`PALETTE`,nc=`COLOR`,rc=`CURVE`,ic=`THRESHOLD_MAP_PREVIEW`,ac={type:hs,options:[{name:`RGB`,value:`RGB`,desc:`Plain distance between RGB values. Fast, but can pick odd hues.`},{name:`RGB (perceptual approx.)`,value:m,desc:`RGB weighted for how eyes see each channel. A quick, good match.`},{name:`HSV`,value:`HSV`,desc:`Compares hue, saturation and brightness.`},{name:`Lab`,value:`LAB`,desc:`Matches color differences as people see them.`},{name:`OKLab`,value:h,desc:`Like Lab, with steadier hues, especially in blues.`}],default:m},oc=[16,32,64,128,256],sc=[40,24,12,5,2],cc=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
`,lc=`${cc}
uniform sampler2D u_source;
uniform vec2 u_size;
void main() {
  vec4 sum = vec4(0.0);
  for (int y = 0; y < 6; y++) for (int x = 0; x < 6; x++) {
    vec4 c = texture(u_source, v_uv + ((vec2(x, y) + 0.5) / 6.0 - 0.5) / u_size);
    sum += vec4(c.rgb * c.a, c.a);
  }
  fragColor = vec4(sum.rgb / max(sum.a, 1e-4), sum.a / 36.0);
}`,uc=`${cc}
uniform sampler2D u_copy;
uniform sampler2D u_state;
uniform vec2 u_size;
uniform float u_isFirst;
float skyColor(vec3 c) { return smoothstep(0.42, 0.66, dot(c, vec3(0.2126, 0.7152, 0.0722))) * smoothstep(-0.09, -0.02, c.b - c.r); }
/** How much of a row has the color of sky. */
float skyAcross(int row, int last) {
  float sum = 0.0;
  for (int i = 0; i < 16; i++) sum += skyColor(texelFetch(u_copy, ivec2((i * 2 + 1) * (last + 1) / 32, row), 0).rgb);
  return sum / 16.0;
}
const ivec2 STEPS[4] = ivec2[4](ivec2(1, 0), ivec2(-1, 0), ivec2(0, 1), ivec2(0, -1));
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy), last = ivec2(u_size) - 1;
  vec4 here = texelFetch(u_copy, at, 0);
  float light = dot(here.rgb, vec3(0.2126, 0.7152, 0.0722));
  float cell = 1.0 / min(u_size.x, u_size.y);
  float bulge = 0.0, behind = 0.0, plain = light * 0.06, all_ = 0.0, sky = 0.0;
  float skyLike = skyColor(here.rgb) * smoothstep(0.25, 0.6, v_uv.y);
  for (int i = 0; i < 4; i++) {
    ivec2 to = at + STEPS[i];
    bool outside = any(lessThan(to, ivec2(0))) || any(greaterThan(to, last));
    if (outside) {
      if (to.y > last.y) sky = smoothstep(0.24, 0.36, skyAcross(last.y, last.x)) * (1.0 - smoothstep(0.45, 0.7, skyAcross(0, last.x)));
      // What is above and beside is far away. Below, the picture may go on either way.
      float up = to.y < 0 ? 0.55 : smoothstep(-0.1, 0.45, v_uv.y) * 0.45 + 0.55;
      float weight = to.y < 0 ? 0.4 : 1.0;
      behind += up * weight; all_ += weight;
      bulge += (to.y < 0 ? 0.8 : 0.3) * (u_isFirst > 0.5 ? 0.0 : texelFetch(u_state, at, 0).r);
      plain += light;
      continue;
    }
    vec4 there = texelFetch(u_copy, to, 0);
    vec3 d = here.rgb - there.rgb;
    float open = exp(-dot(d, d) * 90.0) * (1.0 - min(abs(here.a - there.a) * 2.0, 1.0));
    vec4 state = u_isFirst > 0.5 ? vec4(0.0, 0.5, light, 0.0) : textureLod(u_state, (vec2(to) + 0.5) / u_size, 0.0);
    bulge += open * state.r;
    sky = max(sky, state.a * smoothstep(0.2, 0.7, open));
    behind += (open + 0.004) * state.g;
    plain += open * state.b + (1.0 - open) * light;
    all_ += open + 0.004;
  }
  bulge = (bulge * 0.25 + cell * cell) / (1.0 + 14.0 * cell * cell);
  behind = behind / all_ / (1.0 + 2.0 * cell * cell);
  sky *= skyLike;
  behind = mix(behind, 1.0, sky);
  fragColor = vec4(bulge * (1.0 - sky), here.a < 0.5 ? 1.0 : behind, plain / 4.06, sky);
}`,dc=`${cc}
uniform sampler2D u_source;
uniform sampler2D u_copy;
uniform sampler2D u_state;
uniform vec2 u_size;
void main() {
  vec4 here = texture(u_source, v_uv);
  vec2 q = v_uv * u_size - 0.5, base = floor(q);
  vec3 sum = vec3(0.0);
  float all_ = 0.0;
  for (int y = -1; y <= 2; y++) for (int x = -1; x <= 2; x++) {
    vec2 at = base + vec2(x, y), d = at - q;
    ivec2 texel = ivec2(clamp(at, vec2(0.0), u_size - 1.0));
    vec3 off = texelFetch(u_copy, texel, 0).rgb - here.rgb;
    // Settled on the side of the outline that this pixel has the color of.
    float weight = exp(-dot(d, d) * 0.7) * (exp(-dot(off, off) * 60.0) + 0.002);
    sum += texelFetch(u_state, texel, 0).rgb * weight;
    all_ += weight;
  }
  vec3 s = sum / all_;
  float bulge = sqrt(clamp(s.r * 30.0, 0.0, 1.0)) * (1.0 - 0.8 * s.g);
  float near = 0.45 * (1.0 - s.g) + 0.38 * bulge + 0.12 * s.b + 0.12 * (1.0 - v_uv.y);
  fragColor = vec4(here.a < 0.5 ? 0.0 : near, bulge, s.g, 1.0);
}`;let fc=null;const pc=(e,t,n,r)=>{fc??={copy:H(e,lc,[`u_source`,`u_size`]),spread:H(e,uc,[`u_copy`,`u_state`,`u_size`,`u_isFirst`]),sharpen:H(e,dc,[`u_source`,`u_copy`,`u_state`,`u_size`])};let{copy:i,spread:a,sharpen:o}=fc,s=U(e),c=Math.max(n,r),l=(t,n,r)=>{let i=as(e,`shape:${t}`,n,r);return i?(e.bindTexture(e.TEXTURE_2D,i.tex),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),i):null},u=(t,n,[r,i],a,o=!1)=>K(e,t,t.w,t.h,n,()=>{for(let[t,[r,i]]of Object.entries(a).entries())i&&(e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,i.tex),e.uniform1i(n.uniforms[r]??null,t));e.uniform2f(n.uniforms.u_size??null,r,i),e.uniform1f(n.uniforms.u_isFirst??null,+!!o)},s),d=null,f=null,p=[1,1];for(let[e,o]of oc.entries()){if(e>0&&o>c)break;let s=Math.min(1,o/c);p=[Math.max(1,Math.round(n*s)),Math.max(1,Math.round(r*s))],f=l(`copy${e}`,...p);let m=[l(`state${e}a`,...p),l(`state${e}b`,...p)];if(!f||!m[0]||!m[1])return null;u(f,i,p,{u_source:t});for(let t=0;t<sc[e];t++){let e=m[t%2];u(e,a,p,{u_copy:f,u_state:d},!d),d=e}}let m=l(`result`,n,r);return m?(u(m,o,p,{u_source:t,u_copy:f,u_state:d}),m):null},mc={BRIGHTNESS:`BRIGHTNESS`,SHAPE:`SHAPE`},hc={type:hs,options:[{name:`Brightness`,value:mc.BRIGHTNESS,desc:`Bright is high. Also right for a depth map.`},{name:`Guessed shape`,value:mc.SHAPE,desc:`Things bulge out from the background, whatever their color.`}],default:mc.BRIGHTNESS,label:`Height from`,desc:`What decides how high each place is`},gc=Symbol(`spatialIO`),_c=`#version 300 es
precision highp float;
uniform sampler2D u_source;
out vec4 fragColor;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy), last = textureSize(u_source, 0) - 1;
  fragColor = texelFetch(u_source, at, 0);
  if (fragColor.a > 0.1) return;
  for (float r = 1.5; r < 100.0; r *= 1.8) {
    vec4 sum = vec4(0.0);
    for (int i = 0; i < 12; i++) {
      float a = float(i) * 0.5235988 + r;
      vec4 n = texelFetch(u_source, clamp(at + ivec2(round(vec2(cos(a), sin(a)) * r)), ivec2(0), last), 0);
      sum += vec4(n.rgb, 1.0) * step(0.1, n.a);
    }
    if (sum.a > 0.0) { fragColor.rgb = sum.rgb / sum.a; return; }
  }
}`,el=/* @__PURE__ */ new Map;d(()=>el.clear());const tl=/* @__PURE__ */ new Map,nl=({io:e,flowShader:t,table:n,finishShader:r,source:i,width:a,height:o,key:s,fragmentShader:c,variable:l=!1,uniformNames:u,setUniforms:d,smooth:f=!1,fill:p=!1,shape:m=!1})=>{let h=B();if(!h)return null;let{gl:g,canvas:_}=h,v=(e,t)=>{let n=l&&e===s,r=n?el:tl,i=n?t:e,a=r.get(i);if(a)return a;let o=H(g,t,[`u_source`,`u_res`,`u_flow`,`u_painted`,`u_shape`,`u_hasShape`,...u]);if(n&&r.size>=16){let[e,t]=r.entries().next().value;g.deleteProgram(t.prog),r.delete(e)}return r.set(i,o),o};if(e?.warm)return p&&v(`glSinglePass:fill`,_c),v(s,c),i;let y=`resident:source`,b=G(g,e?.read?y:`${s}:source`,a,o);e?.read?g.bindTexture(g.TEXTURE_2D,b.tex):us(g,b,i);let x=f?g.LINEAR:g.NEAREST;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,x),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,x),fs(_,a,o);let S=U(g),C=(e,t,n)=>{let r=G(g,`${s}:${e}`,t,n);return g.bindTexture(g.TEXTURE_2D,r.tex),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR),r},w=t?C(`flow`,Math.max(1,Math.ceil(a/3)),Math.max(1,Math.ceil(o/3))):n?C(`table`,n.width,n.height):null;n&&(g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,!1),g.texSubImage2D(g.TEXTURE_2D,0,0,0,n.width,n.height,g.RGBA,g.UNSIGNED_BYTE,n.data),g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,!0));let T=r?C(`painted`,a,o):null,E=(e,t,n)=>K(g,t,t?.w??a,t?.h??o,e,()=>{for(let[t,[r,i]]of Object.entries(n).entries())i&&(g.activeTexture(g.TEXTURE0+t),g.bindTexture(g.TEXTURE_2D,i.tex),g.uniform1i(e.uniforms[r]??null,t));g.uniform2f(e.uniforms.u_res??null,a,o),g.uniform1f(e.uniforms.u_hasShape??null,+!!D),d?.(g,e.uniforms)},S),D=null,O=b;return p&&(O=C(`filled`,a,o),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,x),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,x),E(v(`glSinglePass:fill`,_c),O,{u_source:b})),D=m?pc(g,O,a,o):null,t&&E(v(`${s}:flow`,t),w,{u_source:O}),E(v(s,c),e?.write?G(g,y,a,o):T,{u_source:O,u_flow:w,u_shape:D}),r&&E(v(`${s}:finish`,r),null,{u_source:O,u_flow:w,u_painted:T,u_shape:D}),e?.write?i:ds(_,a,o)},rl={RGB:1,[m]:2,HSV:3,LAB:4,[h]:5},{x:il,y:al,z:ol}=ht.CIE_1931.D65,sl=`
uniform int u_space;
uniform int u_count;
uniform vec3 u_colors[256];
uniform vec3 u_places[256];

vec3 toLight(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), greaterThan(c, vec3(0.04045)));
}
vec3 oklab(vec3 c) {
  vec3 light = toLight(c);
  vec3 lms = pow(vec3(
    dot(light, vec3(0.4122214708, 0.5363325363, 0.0514459929)),
    dot(light, vec3(0.2119034982, 0.6806995451, 0.1073969566)),
    dot(light, vec3(0.0883024619, 0.2817188376, 0.6299787005))), vec3(1.0 / 3.0));
  return vec3(
    dot(lms, vec3(0.2104542553, 0.793617785, -0.0040720468)),
    dot(lms, vec3(1.9779984951, -2.428592205, 0.4505937099)),
    dot(lms, vec3(0.0259040371, 0.7827717662, -0.808675766)));
}
vec3 lab(vec3 c) {
  vec3 light = toLight(c) * 100.0;
  vec3 xyz = vec3(
    dot(light, vec3(0.4124, 0.3576, 0.1805)),
    dot(light, vec3(0.2126, 0.7152, 0.0722)),
    dot(light, vec3(0.0193, 0.1192, 0.9505))) / vec3(${il.toFixed(6)}, ${al.toFixed(6)}, ${ol.toFixed(6)});
  xyz = mix(xyz * 7.787 + 16.0 / 116.0, pow(xyz, vec3(1.0 / 3.0)), greaterThan(xyz, vec3(0.008856)));
  return vec3(116.0 * xyz.y - 16.0, 500.0 * (xyz.x - xyz.y), 200.0 * (xyz.y - xyz.z));
}
vec3 hsv(vec3 c) {
  float high = max(c.r, max(c.g, c.b)), span = high - min(c.r, min(c.g, c.b));
  if (span <= 0.0) return vec3(0.0, 0.0, high);
  float hue = c.r == high ? (c.g - c.b) / span
    : c.g == high ? 2.0 + (c.b - c.r) / span : 4.0 + (c.r - c.g) / span;
  hue *= 60.0;
  return vec3(hue < 0.0 ? hue + 360.0 : hue, span / high, high);
}

int nearestColor(vec3 color) {
  vec3 place = color * 255.0;
  if (u_space == 3) place = hsv(color);
  else if (u_space == 4) place = lab(color);
  else if (u_space == 5) place = oklab(color);
  int best = 0;
  float least = 1e20;
  for (int i = 0; i < 256; i++) {
    if (i >= u_count) break;
    vec3 d = place - u_places[i];
    float far;
    if (u_space == 2) {
      float red = (place.r + u_places[i].r) * 0.5;
      far = (2.0 + red / 256.0) * d.r * d.r + 4.0 * d.g * d.g + (2.0 + (255.0 - red) / 256.0) * d.b * d.b;
    } else {
      if (u_space == 3) d.x = min(abs(d.x), 360.0 - abs(d.x)) / 180.0;
      far = dot(d, d);
    }
    if (far < least) { least = far; best = i; }
  }
  return best;
}
`,cl=[`u_space`,`u_count`,`u_colors[0]`,`u_places[0]`],ll=(e,t)=>!!t&&t in rl&&e.length>0&&e.length<=256,ul=(e,t,n,r,i)=>{let a=rl[r],o=new Float32Array(n.length*3),s=new Float32Array(n.length*3);n.forEach((e,t)=>{let n=i?.[t]??(a===3?gt(e):a===4?tn(e):a===5?nn(e):e);for(let r=0;r<3;r+=1)o[t*3+r]=(e[r]??0)/255,s[t*3+r]=n[r]??0}),e.uniform1i(t.u_space??null,a),e.uniform1i(t.u_count??null,n.length),e.uniform3fv(t[`u_colors[0]`]??null,o),e.uniform3fv(t[`u_places[0]`]??null,s)},dl=`#version 300 es
precision highp float;
precision highp int;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
${sl}
void main() {
  vec4 source = texture(u_source, v_uv);
  fragColor = vec4(u_colors[nearestColor(source.rgb)], source.a);
}`;let fl=null;const pl=(e,t,n,r,i,a)=>{if(!ll(r,i))return null;let o=B();if(!o)return null;let{gl:s,canvas:c}=o;if(s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS)<528)return null;fl??=H(s,dl,[`u_source`,...cl]);let{uniforms:l}=fl,u=G(s,`palette:source`,t,n);return us(s,u,e),fs(c,t,n),K(s,null,t,n,fl,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,u.tex),s.uniform1i(l.u_source,0),ul(s,l,r,i,a)},U(s)),ds(c,t,n)},ml=e=>{if(!e)return!0;let t=e.options;if(!t)return!0;let n=Array.isArray(t.colors)&&t.colors.length>0;return(typeof t.levels==`number`?t.levels:256)>=256&&!n},hl=e=>{let t=/* @__PURE__ */ new Uint8Array(256);if(e>=256){for(let e=0;e<256;e+=1)t[e]=e;return t}let n=Math.max(1,Math.min(256,Math.round(e)));if(n===1){for(let e=0;e<256;e+=1)t[e]=0;return t}let r=255/(n-1);for(let e=0;e<256;e+=1)t[e]=Math.round(Math.round(e/r)*r);return t},gl=(e,t,n,r,i,a=!0)=>{if(!i||ml(i)){e!==t&&t.set(e);return}let o=i.options??{},s=Array.isArray(o.colors)&&o.colors.length>0;if(i.name===`nearest`&&!s&&a&&ut()){let n=typeof o.levels==`number`?o.levels:256,r=hl(n);((e,t,n,r,i)=>tr(e,t,n,r,i))(e,t,r,r,r);return}let c=s&&a&&ut()?gr(i):null,l=c?{RGB:dr,LAB:fr,[m]:pr,HSV:mr,[h]:hr}[c]:void 0;if(l){let n=l(e,o.colors);t.set(n);return}if(!i.getColor){e!==t&&t.set(e);return}let u=i.options;for(let n=0;n<e.length;n+=4){let r=ot(i,I(e[n],e[n+1],e[n+2],e[n+3]),u,!1);aa(t,n,r[0],r[1],r[2],e[n+3])}},_l=(e,t,n,r,i=!0)=>{if(!r||ml(r))return e;let a=r.options?.colors;if(i&&Array.isArray(a)&&a.length>0){let i=gr(r),o=i?pl(e,t,n,a,i):null;if(o)return o}let o=e.getContext(`2d`,{willReadFrequently:!0});if(!o)return null;let s=o.getImageData(0,0,t,n).data;return gl(s,s,t,n,r,i),o.putImageData(new ImageData(s,t,n),0,0),e},eu=(e,t,n,r)=>{if(ml(n))return t;let{_webglAcceleration:i,_wasmAcceleration:a}=r,{width:o,height:s}=e,c=n?.options?.colors,l=Array.isArray(c)?gr(n):null,u=(l&&i!==!1?pl(e,o,s,c,l):null)?.getContext(`2d`);if(u)return u.getImageData(0,0,o,s).data;let d=new Uint8ClampedArray(t.length);return gl(t,d,o,s,n,a!==!1),d},tu=`
float applyNearestLevels(float v, int levels) {
  if (levels >= 2 && levels < 256) {
    float step_v = 255.0 / float(levels - 1);
    return floor(floor(v / step_v + 0.5) * step_v + 0.5);
  }
  return v;
}
vec3 applyNearestLevelsRGB(vec3 c, int levels) {
  return vec3(
    applyNearestLevels(c.r, levels),
    applyNearestLevels(c.g, levels),
    applyNearestLevels(c.b, levels)
  );
}
`;let nu=null;function ru(e,t){switch(e.kind){case`adjust`:t.push(e.brightness,e.contrast,e.exposure,e.gamma,0,0,0,0);break;case`invert`:t.push(0,0,0,0,+e.red,+e.green,+e.blue,1);break;case`gray`:t.push(0,0,0,0,0,0,0,2);break;case`sepia`:t.push(e.intensity,0,0,0,0,0,0,3);break;case`posterize`:t.push(255/(e.levels-1),0,0,0,0,0,0,4);break;case`levels`:t.push(e.black/255,e.white/255,e.low/255,e.high/255,1/Math.max(1e-4,e.gamma),0,0,5);break;case`curve`:t.push(e.channel,0,0,0,0,0,0,6)}}const iu=(e,t,n)=>{let{brightness:r,contrast:i,exposure:a,gamma:o,palette:s}=t,c=t._linearize===!0,l=e.width,u=e.height,d=B();if(!d)return e;let{gl:f,canvas:p}=d,m=(e=>nu||={pass:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_curve;
float lookup(float x) {
  return texelFetch(u_curve,ivec2(int(clamp(floor(x*255.0+0.5),0.0,255.0)),0),0).r;
}
uniform vec4 u_ops[32];
uniform int u_count;
uniform int u_round;
uniform int   u_linearize;
uniform float u_levels;
uniform vec3 u_luma;

vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}
vec3 linearToSrgb(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

// Matches utils.contrast: normalise around 0.5, apply cubic shaper, back.
vec3 applyContrast(vec3 c, float factor) {
  vec3 n = c - 0.5;
  return n + factor * (n - 1.0) * n * (n - 0.5) + 0.5;
}

// Matches utils.brightness: (p * exposure) + factor, all in 255 space.
vec3 applyBrightness(vec3 c, float factor, float exposure) {
  return c * exposure + factor / 255.0;
}

vec3 applyGamma(vec3 c, float g) {
  return pow(max(c, 0.0), vec3(1.0 / max(abs(g), 1e-4)));
}

void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 rgb = c.rgb;
  // Two vec4s per instruction. The final component identifies the operation.
  for (int i = 0; i < 16; i++) {
    if (i >= u_count) break;
    vec4 op = u_ops[i * 2], flags = u_ops[i * 2 + 1];
    if (flags.w > 5.5) {
      if(op.x>4.5){
        for(int k=0;k<3;k++)rgb[k]=texelFetch(u_curve,ivec2(int(floor(rgb[k]*255.0+0.5)),0),0)[k];
      }else if(op.x < 0.5) rgb=vec3(lookup(rgb.r),lookup(rgb.g),lookup(rgb.b));
      else if(op.x < 3.5) { int k=int(op.x)-1; rgb[k]=lookup(rgb[k]); }
      else {
        float lum=u_luma.r*rgb.r+u_luma.g*rgb.g+u_luma.b*rgb.b;
        float mapped=lookup(lum);
        vec3 scaled=clamp(rgb*(mapped/max(lum,1e-6)),0.0,1.0);
        rgb=mix(vec3(mapped),scaled,clamp(lum*50.0,0.0,1.0));
      }
    } else if(flags.w > 4.5) {
      vec3 v=u_linearize==1?srgbToLinear(rgb):rgb;
      vec3 t=clamp((v-op.x)/max(1e-6,op.y-op.x),0.0,1.0);
      v=clamp(op.z+pow(t,vec3(flags.x))*(op.w-op.z),0.0,1.0);
      rgb=u_linearize==1?linearToSrgb(v):v;
    } else if(flags.w > 3.5) {
      rgb=clamp(floor(floor(rgb*255.0/op.x+0.5)*op.x+0.5),0.0,255.0)/255.0;
    } else if(flags.w > 2.5) {
      vec3 src=rgb*255.0;
      vec3 sep=min(vec3(255.0),vec3(
        0.393*src.r+0.769*src.g+0.189*src.b,
        0.349*src.r+0.686*src.g+0.168*src.b,
        0.272*src.r+0.534*src.g+0.131*src.b));
      rgb=(src+(sep-src)*op.x)/255.0;
    } else if (flags.w > 1.5) {
      if (u_linearize == 1) {
        vec3 lin = srgbToLinear(rgb);
        rgb = linearToSrgb(vec3(u_luma.r * lin.r + u_luma.g * lin.g + u_luma.b * lin.b));
      } else {
        rgb = vec3((rgb.r + rgb.g + rgb.b) / 3.0);
      }
    } else if (flags.w > 0.5) {
      rgb = mix(rgb, 1.0 - rgb, flags.xyz);
    } else {
      if (u_linearize == 1) rgb = srgbToLinear(rgb);
      rgb = applyGamma(applyContrast(applyBrightness(rgb, op.x, op.z), op.y), op.w);
      if (u_linearize == 1) rgb = linearToSrgb(rgb);
      rgb = clamp(rgb, 0.0, 1.0);
    }
    if (u_round == 1 && i + 1 < u_count) rgb = floor(rgb * 255.0 + 0.5) / 255.0;
  }
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), c.a);
}
`,[`u_source`,`u_curve`,`u_ops[0]`,`u_count`,`u_round`,`u_linearize`,`u_levels`,`u_luma`])})(f),h=U(f);fs(p,l,u);let g=G(f,`brightnessContrast:source`,l,u);us(f,g,e);let _=ml(s),v=g,y=0,b=0,x=n?.ops??[{kind:`adjust`,brightness:r,contrast:i,exposure:a,gamma:o,highPrecision:!1}],S=G(f,`color:curve`,256,1),C=[`color:ping`,`color:pong`];for(;b<x.length;){let e=[],t;for(;b<x.length;){let n=x[b];if(n.kind===`curve`){if(t)break;t=n.lut}ru(n,e),b++}if(t){let e=t;f.bindTexture(f.TEXTURE_2D,S.tex),f.texSubImage2D(f.TEXTURE_2D,0,0,0,256,1,f.RGBA,f.UNSIGNED_BYTE,e)}let r=C[y],i=b===x.length?null:(n?.round?null:as(f,r+`:half`,l,u))??G(f,r+`:byte`,l,u);K(f,i,l,u,m.pass,()=>{let t=m.pass.uniforms;f.activeTexture(f.TEXTURE1),f.bindTexture(f.TEXTURE_2D,S.tex),f.uniform1i(t.u_curve,1),f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,v.tex),f.uniform1i(t.u_source,0),f.uniform3fv(t.u_luma,n?.displayP3?[.22897456,.69173852,.07928692]:[.2126,.7152,.0722]),f.uniform1i(t.u_round,+!!n?.round),f.uniform4fv(t[`u_ops[0]`],e),f.uniform1i(t.u_count,e.length/8),f.uniform1i(t.u_linearize,+!!c);let r=s?.options;f.uniform1f(t.u_levels,i&&!n?.round?0:_?r?.levels??256:256)},h),i&&(v=i,y=1-y)}if(v!==g)for(let e of C)for(let t of[`half`,`byte`])(l*u*16>67108864||t!==(n?.round?`byte`:`half`))&&ss(e+`:`+t);let w=ds(p,l,u);if(!w)return e;let T=_?w:_l(w,l,u,s);return n||oi(`Brightness/Contrast`,`WebGL2`,`${c?`linearized`:`direct`}${_?``:`+palettePass`}`),T??e},au=(e,t,n)=>iu(e,{_linearize:n},t),ou=e=>!e.area&&!e.branch&&!e.mix&&(e.resolution??1)===1;function su(e,t,n,r,i=!1){let a=/* @__PURE__ */ new Map,o=t=>{let r=a.get(t)??n(e[t],t);return a.delete(t),r},s=-1,c;return{plan:(o,l,u)=>{if(o<s)return null;if(o===s)return c;if(i)return c={round:!1,displayP3:!0,ops:e.map((e,r)=>{let i=r===o?l:n(e,r);return r!==o&&a.set(r,i),t(e).colorOperation(i)})},s=e.length-1,o===s?c:null;if(!u||!ou(e[o])||o+1>=e.length)return;let d=t(e[o])?.colorOperation?.(l);if(!d||!ou(e[o+1])||!t(e[o+1])?.colorOperation)return;let f=!(d.kind===`adjust`&&d.highPrecision);if((!f||o===0&&r?.())&&!e.some(e=>e.branch||e.area)&&oo()){c={ops:[],round:f},c.ops.push(d);for(let r=o+1;r<Math.min(e.length,o+16);r++){let i=e[r],o=t(i)?.colorOperation;if(!ou(i)||!o)break;let l=n(i,r);a.set(r,l);let u=o(l);if(!u||f&&u.kind===`adjust`&&u.highPrecision)break;c.ops.push(u),s=r}return s>o?null:void 0}},options:o,prefix:e=>({round:c.round,ops:c.ops.slice(0,c.ops.length-(s-e))})}}const cu=/* @__PURE__ */ new Set;function lu({kind:e,text:t}){if(typeof t!=`string`)throw Error(`Expected source text`);e===`Program`&&cu.add(t)}const uu=({kind:e,text:t})=>e===`Custom shader`||cu.has(t),du=e=>{let t=e.length/4;return Array.from({length:64},(n,r)=>{let i=Math.floor((r+.5)/64*t)*4;return(e[i]+e[i+1]+e[i+2])/3})},fu=e=>e._chainIndex??0,pu=()=>{let e=/* @__PURE__ */ new Map;return(t,n,r,i)=>{let{_frameIndex:a=0,_isAnimating:o}=t,s=fu(t),c=e.get(s),l=o?null:i(),u=l?du(l):null,d=0;if(u&&c?.marks)for(let e=0;e<64;e++)d+=Math.abs(u[e]-c.marks[e])/64;return e.set(s,{width:n,height:r,frame:a,marks:u??c?.marks??null}),!c||c.width!==n||c.height!==r||a<=c.frame||d>4}};let mu=0;const hu=[],gu=()=>{if((mu+=1)%60==0)for(let e of hu)e()},_u=(e,t)=>{let n=/* @__PURE__ */ new Map,r=0;return hu.push(e=>{if(e)n.clear();else for(let[e,{state:r,run:i}]of n)mu-i<=240||(n.delete(e),t?.(r,e))}),i=>{let a=fu(i);r+=1;let o=n.get(a)??{state:e(),used:r,run:mu};o.used=r,o.run=mu,n.set(a,o);for(let[e,{state:i,used:a}]of n)r-a<=32||(n.delete(e),t?.(i,e));return o.state}};d(()=>{for(let e of hu)e(!0)});const ed={levels:{type:gs,range:[1,256],default:2,desc:`How many evenly spaced brightness levels each RGB channel can use. Lower values posterize harder; 256 keeps the original channel precision.`}},td={levels:ed.levels.default},nd=[0,0,0,0],rd={name:`nearest`,getColor:(e,t=td)=>{if(t.levels>=256)return e;let n=255/(t.levels-1);return nd[0]=Math.round(Math.round(e[0]/n)*n),nd[1]=Math.round(Math.round(e[1]/n)*n),nd[2]=Math.round(Math.round(e[2]/n)*n),nd[3]=e[3],nd},options:td,optionTypes:ed,defaults:td},id={BATHHOUSE_BUBBLEBATH:{colors:[[143,146,151,255],[154,156,151,255],[193,154,155,255],[199,192,200,255],[180,220,245,255],[225,215,203,255],[219,235,248,255]],desc:`Ghostly spa day — powder pinks, porcelain neutrals, misty blue`},BATHHOUSE_SOOTSHIFT:{colors:[[15,18,23,255],[26,28,23,255],[65,26,27,255],[71,64,72,255],[52,92,117,255],[97,87,75,255],[91,107,120,255]],desc:`Late-shift boiler room — charcoal, oxblood, stormy teal`},BATHHOUSE_TRAINRIDE:{colors:[[31,38,46,255],[53,56,49,255],[131,52,55,255],[143,128,147,255],[103,185,233,255],[195,175,151,255],[183,217,242,255]],desc:`Dream commute at dusk — mauve, sky blue, warm tan`},BIGFUZZY_CAMPHOLLOW:{colors:[[5,9,10,255],[21,20,18,255],[44,29,22,255],[40,38,41,255],[33,49,72,255],[86,64,41,255],[92,83,68,255]],desc:`Forest creature campfire — bark brown, slate blue, soot gray`},BIGFUZZY_PILLOWFORT:{colors:[[133,137,138,255],[149,148,146,255],[172,157,150,255],[168,166,169,255],[161,177,200,255],[214,192,169,255],[220,211,196,255]],desc:`Gentle giant nap palette — mushroom gray, denim, oatmeal`},BIGFUZZY_RAINYPATH:{colors:[[10,18,21,255],[45,42,37,255],[88,59,43,255],[83,76,83,255],[68,101,144,255],[173,129,82,255],[187,167,140,255]],desc:`Umbrella walk through the woods — wet stone, chestnut, faded blue`},BROOMCOURIER_MIDNIGHTDROP:{colors:[[14,12,15,255],[26,26,34,255],[89,5,20,255],[6,66,90,255],[80,65,42,255],[64,93,97,255],[105,91,80,255]],desc:`After-hours delivery run — plum red, harbor teal, cocoa`},BROOMCOURIER_PASTRYBOX:{colors:[[142,140,143,255],[154,154,162,255],[217,133,148,255],[134,194,218,255],[208,193,170,255],[192,221,225,255],[233,219,208,255]],desc:`Bakery window charm — blush pink, sky blue, frosted cream`},BROOMCOURIER_SIGNPAINT:{colors:[[28,26,31,255],[51,53,68,255],[181,10,42,255],[14,132,180,255],[158,131,86,255],[126,186,194,255],[209,183,158,255]],desc:`Small-town shopfront — poster red, painted blue, warm kraft paper`},BRUTALIST:{colors:[[50,48,45,255],[130,128,125,255],[190,188,185,255],[210,212,215,255]],desc:`Raw concrete minimalism — gray on gray on gray`},GBA:{colors:[[0,0,0,255],[255,255,255,255],[248,56,0,255],[0,112,248,255],[0,176,0,255],[248,200,0,255],[120,56,184,255],[248,120,88,255],[0,200,200,255],[184,184,184,255],[104,104,104,255],[160,82,45,255],[248,168,184,255],[0,80,0,255],[80,48,0,255],[200,216,240,255]],desc:`Game Boy Advance — curated from 15-bit color`},HARVEST_MEMOIR_AFTERNOON:{colors:[[6,26,33,255],[19,46,65,255],[38,67,47,255],[77,109,147,255],[111,179,130,255],[220,202,44,255],[146,187,217,255]],desc:`Country scrapbook in summer — leaf green, cloud blue, sunflower`},HARVEST_MEMOIR_DAYBOOK:{colors:[[118,129,133,255],[126,140,151,255],[136,152,141,255],[157,175,195,255],[177,213,187,255],[236,226,139,255],[195,218,234,255]],desc:`Memory album washed in daylight — sage, butter, schoolbook blue`},HARVEST_MEMOIR_DUSK:{colors:[[3,14,18,255],[11,25,36,255],[21,37,26,255],[42,60,80,255],[62,98,72,255],[121,111,24,255],[80,103,119,255]],desc:`Evening farm road — inky blue, moss, dim lantern gold`},HYPERCARD:{colors:[[0,0,0,255],[85,85,85,255],[170,170,170,255],[255,255,255,255]],desc:`Mac HyperCard — 1-bit with dithered grays (1987)`},LUNAR:{colors:[[20,20,22,255],[80,80,85,255],[160,160,165,255],[220,220,225,255]],desc:`Moon surface — gray regolith from shadow to sunlit`},MARINA_MANOR_AFTER_DARK:{colors:[[21,17,14,255],[47,22,25,255],[0,71,73,255],[14,59,82,255],[99,81,67,255],[51,93,107,255],[115,104,76,255]],desc:`Seaside mystery after curfew — pine black, wine, deep harbor teal`},MARINA_MANOR_MIST:{colors:[[149,145,142,255],[175,150,153,255],[128,199,201,255],[142,187,210,255],[227,209,195,255],[179,221,235,255],[243,232,204,255]],desc:`Coastal manor morning fog — faded rose, sea glass, antique cream`},MARINA_MANOR_MOODY:{colors:[[40,35,29,255],[94,45,48,255],[0,142,144,255],[28,119,163,255],[197,163,135,255],[103,184,214,255],[233,208,151,255]],desc:`Salt-air drama — mahogany, petrol blue, sanded brass`},SALTSPRITE_ABYSSBUBBLE:{colors:[[38,32,32,255],[45,55,64,255],[20,69,76,255],[116,45,51,255],[110,60,49,255],[108,88,29,255],[116,99,83,255]],desc:`Deep tide fantasy — kelp shadow, coral ember, anchor rust`},SALTSPRITE_CANDYFOAM:{colors:[[166,160,160,255],[173,183,192,255],[148,197,204,255],[244,173,179,255],[238,188,177,255],[236,216,157,255],[244,227,211,255]],desc:`Bubblegum shoreline — sherbet pink, aqua, seashell beige`},SALTSPRITE_TIDEPOP:{colors:[[76,65,63,255],[90,111,128,255],[39,139,154,255],[231,91,100,255],[222,120,98,255],[216,175,57,255],[232,196,162,255]],desc:`Sunlit surf chaos — candy coral, sea blue, goldfish yellow`},SKYCASTLE_ENGINE_ROOM:{colors:[[9,13,16,255],[13,19,33,255],[31,25,53,255],[47,44,73,255],[87,74,94,255],[90,109,115,255],[119,106,61,255]],desc:`Ancient flying machine at night — indigo steel, brass, smoke`},SKYCASTLE_POSTCARD:{colors:[[137,141,144,255],[141,147,161,255],[159,153,181,255],[175,172,201,255],[215,202,222,255],[218,237,243,255],[247,234,189,255]],desc:`Floating-island postcard — lavender stone, cloud blue, parchment gold`},SKYCASTLE_STORMSIGNAL:{colors:[[20,25,31,255],[29,38,69,255],[64,51,105,255],[92,89,146,255],[174,147,190,255],[180,218,229,255],[240,215,123,255]],desc:`Adventure serial sky chase — ultramarine, orchid, beacon gold`},TELETEXT_CEEFAX:{colors:[[0,0,0,255],[255,0,0,255],[0,255,0,255],[255,255,0,255],[0,0,255,255],[255,0,255,255],[0,255,255,255],[255,255,255,255]],desc:`UK Ceefax broadcast — pure RGB teletext colors`},TIC80:{colors:[[20,12,28,255],[68,36,52,255],[48,52,109,255],[78,74,78,255],[133,76,48,255],[52,101,36,255],[208,70,72,255],[117,113,97,255],[89,125,206,255],[210,125,44,255],[133,149,161,255],[109,170,44,255],[210,170,153,255],[109,194,202,255],[218,212,94,255],[222,238,214,255]],desc:`Original TIC80 entry using DawnBringer 16. For the corrected palette use SWEETIE_16.`},TINTYPE:{colors:[[25,20,18,255],[80,75,70,255],[140,130,120,255],[200,195,185,255],[60,55,45,255]],desc:`Wet plate collodion tintype — cool metallic silver (1860s)`},WOLFSHADOW_BLUSH:{colors:[[131,138,144,255],[186,150,138,255],[159,167,190,255],[179,184,177,255],[231,167,155,255],[242,198,149,255],[245,237,201,255]],desc:`Mythic forest dawn — clay pink, mist blue, pale amber`},WOLFSHADOW_EMBERROOT:{colors:[[3,10,16,255],[58,22,10,255],[31,39,62,255],[51,56,49,255],[103,39,27,255],[114,70,21,255],[117,109,73,255]],desc:`Ash-and-cedar night hunt — charcoal, ember orange, bog green`},WOLFSHADOW_IRONBARK:{colors:[[6,20,31,255],[116,44,20,255],[61,79,125,255],[101,112,96,255],[205,79,56,255],[228,140,42,255],[234,216,144,255]],desc:`Ancient woodland conflict — iron blue, bark brown, signal red`}},q={BLACK:I(0,0,0,255),BLUE:I(0,0,170,255),GREEN:I(0,170,0,255),CYAN:I(0,170,170,255),RED:I(170,0,0,255),MAGENTA:I(170,0,170,255),BROWN:I(170,85,0,255),WHITE:I(170,170,170,255),BBLACK:I(85,85,85,255),BBLUE:I(85,85,255,255),BGREEN:I(85,255,85,255),BCYAN:I(85,255,255,255),BRED:I(255,85,85,255),BMAGENTA:I(255,85,255,255),BYELLOW:I(255,255,85,255),BWHITE:I(255,255,255,255)},ad=[I(0,0,0,255),I(60,60,60,255),I(120,120,120,255),I(210,210,210,255),I(255,255,255,255),I(96,0,24,255),I(237,28,36,255),I(255,127,39,255),I(246,170,9,255),I(249,221,59,255),I(255,250,188,255),I(14,185,104,255),I(19,230,123,255),I(135,255,94,255),I(12,129,110,255),I(16,174,166,255),I(19,225,190,255),I(96,247,242,255),I(40,80,158,255),I(64,147,228,255),I(107,80,246,255),I(153,177,251,255),I(120,12,153,255),I(170,56,185,255),I(224,159,249,255),I(203,0,122,255),I(236,31,128,255),I(243,141,169,255),I(104,70,52,255),I(149,104,42,255),I(248,178,119,255)],od={CMYK:[I(0,255,255,255),I(255,0,255,255),I(255,255,0,255),I(0,0,0,255),I(255,255,255,255)],EGA_MODE4_PALETTE1_LOW:[q.BLACK,q.WHITE,q.MAGENTA,q.CYAN],EGA_MODE4_PALETTE1_HIGH:[I(0,0,0,255),I(85,255,255,255),I(255,85,255,255),I(255,255,255,255)],EGA_MODE4_PALETTE2_LOW:[q.BLACK,q.GREEN,q.RED,q.BROWN],EGA_MODE4_PALETTE2_HIGH:[q.BLACK,q.BGREEN,q.BRED,q.BYELLOW],EGA_MODE5_PALETTE3_LOW:[I(0,0,0,255),I(0,170,170,255),I(170,0,0,255),I(170,170,170,255)],EGA_MODE5_PALETTE3_HIGH:[q.BLACK,q.BCYAN,q.BRED,q.BWHITE],CGA:[q.BLACK,q.BLUE,q.GREEN,q.CYAN,q.RED,q.MAGENTA,q.BROWN,q.WHITE,q.BBLACK,q.BBLUE,q.BGREEN,q.BCYAN,q.BRED,q.BMAGENTA,q.BYELLOW,q.BWHITE],CGA_NTSC:[I(0,0,0,255),I(0,14,163,255),I(0,119,23,255),I(0,156,118,255),I(111,7,31,255),I(130,34,168,255),I(117,143,26,255),I(162,162,162,255),I(73,73,73,255),I(109,92,253,255),I(94,210,75,255),I(105,250,209,255),I(204,80,116,255),I(224,117,254,255),I(210,237,79,255),I(255,255,255,255)],CGA_MICROSOFT_256:[I(0,0,0,255),I(128,0,0,255),I(0,128,0,255),I(128,128,0,255),I(0,0,128,255),I(128,0,128,255),I(0,128,128,255),I(192,192,192,255),I(128,128,128,255),I(255,0,0,255),I(0,255,0,255),I(255,255,0,255),I(0,0,255,255),I(255,0,255,255),I(0,255,255,255),I(255,255,255,255),I(192,220,192,255),I(166,202,240,255),I(255,251,240,255),I(160,160,164,255)],C64:[I(0,0,0,255),I(255,255,255,255),I(166,77,69,255),I(88,192,199,255),I(164,88,161,255),I(82,171,100,255),I(77,71,152,255),I(203,212,141,255),I(168,104,64,255),I(113,84,28,255),I(210,125,119,255),I(99,99,99,255),I(138,138,138,255),I(144,226,157,255),I(134,126,202,255),I(174,173,174,255)],C64_NTSC:[I(0,0,0,255),I(255,255,255,255),I(255,52,24,255),I(0,222,253,255),I(170,78,199,255),I(95,185,89,255),I(0,77,204,255),I(255,236,84,255),I(255,90,30,255),I(201,65,22,255),I(255,113,77,255),I(96,96,96,255),I(135,152,109,255),I(170,255,157,255),I(35,136,250,255),I(195,184,213,255)],TELETEXT_BBC_MICRO:[I(0,0,0,255),I(255,15,22,255),I(0,254,62,255),I(0,30,250,255),I(0,255,254,255),I(255,27,249,255),I(255,254,64,255),I(255,255,255,255)],MAC2:[I(255,255,255,255),I(255,255,0,255),I(255,102,0,255),I(221,0,0,255),I(255,0,153,255),I(51,0,153,255),I(0,0,204,255),I(0,153,255,255),I(0,170,0,255),I(0,102,0,255),I(102,51,0,255),I(153,102,51,255),I(187,187,187,255),I(136,136,136,255),I(68,68,68,255),I(0,0,0,255)],APPLE2:[I(0,0,0,255),I(137,61,81,255),I(78,74,134,255),I(239,96,235,255),I(0,104,84,255),I(145,145,145,255),I(0,167,237,255),I(199,194,246,255),I(82,92,31,255),I(244,125,51,255),I(145,145,145,255),I(251,184,200,255),I(0,199,63,255),I(203,209,157,255),I(144,219,202,255),I(255,255,255,255)],MSX:[I(0,0,0,0),I(0,0,0,255),I(35,182,83,255),I(103,206,129,255),I(79,88,218,255),I(121,119,236,255),I(191,94,83,255),I(68,218,237,255),I(227,100,91,255),I(255,135,125,255),I(206,193,102,255),I(224,207,138,255),I(41,160,74,255),I(186,102,177,255),I(203,203,203,255),I(255,255,255,255)],MSX2_MODE6:[I(0,0,0,255),I(255,38,23,255),I(110,108,75,255),I(255,216,149,255)],ZX_SPECTRUM:[I(0,0,0,255),I(0,0,215,255),I(215,0,0,255),I(215,0,215,255),I(0,215,0,255),I(0,215,215,255),I(215,215,0,255),I(215,215,215,255),I(0,0,255,255),I(255,0,0,255),I(255,0,255,255),I(0,255,0,255),I(0,255,255,255),I(255,255,0,255),I(255,255,255,255)],AMSTRAD_CPC:[I(0,0,0,255),I(0,0,128,255),I(0,0,255,255),I(128,0,0,255),I(128,0,128,255),I(128,0,255,255),I(255,0,0,255),I(255,0,128,255),I(255,0,255,255),I(0,128,0,255),I(0,128,128,255),I(0,128,255,255),I(128,128,0,255),I(128,128,128,255),I(128,128,255,255),I(255,128,0,255),I(255,128,128,255),I(255,128,255,255),I(0,255,0,255),I(0,255,128,255),I(0,255,255,255),I(128,255,0,255),I(128,255,128,255),I(128,255,255,255),I(255,255,0,255),I(255,255,128,255),I(255,255,255,255)],VIC20:[I(0,0,0,255),I(255,255,255,255),I(182,31,33,255),I(77,240,255,255),I(180,63,255,255),I(68,226,55,255),I(28,32,214,255),I(243,243,135,255),I(202,113,44,255),I(239,168,119,255),I(231,116,118,255),I(154,255,255,255),I(226,139,255,255),I(142,255,130,255),I(109,112,255,255),I(255,255,206,255)],NES:[I(0,0,0,255),I(252,252,252,255),I(248,248,248,255),I(188,188,188,255),I(124,124,124,255),I(164,228,252,255),I(60,188,252,255),I(0,120,248,255),I(0,0,252,255),I(184,184,248,255),I(104,136,252,255),I(0,88,248,255),I(0,0,188,255),I(216,184,248,255),I(152,120,248,255),I(104,68,252,255),I(68,40,188,255),I(248,184,248,255),I(248,120,248,255),I(216,0,204,255),I(148,0,132,255),I(248,164,192,255),I(248,88,152,255),I(228,0,88,255),I(168,0,32,255),I(240,208,176,255),I(248,120,88,255),I(248,56,0,255),I(168,16,0,255),I(252,224,168,255),I(252,160,68,255),I(228,92,16,255),I(136,20,0,255),I(248,216,120,255),I(248,184,0,255),I(172,124,0,255),I(80,48,0,255),I(216,248,120,255),I(184,248,24,255),I(0,184,0,255),I(0,120,0,255),I(184,248,184,255),I(88,216,84,255),I(0,168,0,255),I(0,104,0,255),I(184,248,216,255),I(88,248,152,255),I(0,168,68,255),I(0,88,0,255),I(0,252,252,255),I(0,232,216,255),I(0,136,136,255),I(0,64,88,255),I(248,216,248,255),I(120,120,120,255)],SEGA_MASTER_SYSTEM:[I(0,0,0,255),I(0,0,85,255),I(0,0,170,255),I(0,0,255,255),I(85,0,0,255),I(85,0,85,255),I(85,0,170,255),I(85,0,255,255),I(170,0,0,255),I(170,0,85,255),I(170,0,170,255),I(170,0,255,255),I(255,0,0,255),I(255,0,85,255),I(255,0,170,255),I(255,0,255,255),I(0,85,0,255),I(0,85,85,255),I(0,85,170,255),I(0,85,255,255),I(85,85,0,255),I(85,85,85,255),I(85,85,170,255),I(85,85,255,255),I(170,85,0,255),I(170,85,85,255),I(170,85,170,255),I(170,85,255,255),I(255,85,0,255),I(255,85,85,255),I(255,85,170,255),I(255,85,255,255),I(0,170,0,255),I(0,170,85,255),I(0,170,170,255),I(0,170,255,255),I(85,170,0,255),I(85,170,85,255),I(85,170,170,255),I(85,170,255,255),I(170,170,0,255),I(170,170,85,255),I(170,170,170,255),I(170,170,255,255),I(255,170,0,255),I(255,170,85,255),I(255,170,170,255),I(255,170,255,255),I(0,255,0,255),I(0,255,85,255),I(0,255,170,255),I(0,255,255,255),I(85,255,0,255),I(85,255,85,255),I(85,255,170,255),I(85,255,255,255),I(170,255,0,255),I(170,255,85,255),I(170,255,170,255),I(170,255,255,255),I(255,255,0,255),I(255,255,85,255),I(255,255,170,255),I(255,255,255,255)],PICO8:[I(0,0,0,255),I(29,43,83,255),I(126,37,83,255),I(0,135,81,255),I(171,82,54,255),I(95,87,79,255),I(194,195,199,255),I(255,241,232,255),I(255,0,77,255),I(255,163,0,255),I(255,236,39,255),I(0,228,54,255),I(41,173,255,255),I(131,118,156,255),I(255,119,168,255),I(255,204,170,255)],TERRABOUND_1:[I(6,6,6,255),I(239,239,239,255),I(207,207,207,255),I(142,158,129,255),I(0,174,129,255),I(0,142,112,255),I(93,127,105,255),I(193,174,130,255),I(195,158,108,255),I(154,119,91,255),I(252,16,95,255),I(150,9,51,255),I(228,206,62,255),I(232,150,48,255),I(71,83,195,255),I(53,37,37,255)],SEPIA:[I(8,8,0,255),I(39,34,24,255),I(70,63,48,255),I(101,93,72,255),I(132,122,96,255),I(163,152,120,255),I(194,182,145,255),I(225,211,169,255)],GAMEBOY:[I(155,188,15,255),I(139,172,15,255),I(48,98,48,255),I(15,56,15,255)],GAMEBOY_POCKET:[I(196,207,161,255),I(139,149,109,255),I(77,83,60,255),I(31,31,31,255)],GAMEBOY_COLOR:[I(255,255,255,255),I(255,132,0,255),I(0,100,190,255),I(123,182,97,255),I(155,0,0,255),I(0,0,0,255)],SNES:[I(0,0,0,255),I(255,255,255,255),I(188,0,0,255),I(0,112,224,255),I(0,168,0,255),I(240,208,0,255),I(120,56,184,255),I(248,128,0,255),I(0,200,200,255),I(160,82,45,255),I(248,168,184,255),I(184,184,184,255),I(104,104,104,255),I(0,80,0,255),I(168,136,64,255),I(232,224,208,255)],FALLWELL_GREENBOY:[I(50,59,41,255),I(109,127,87,255),I(98,114,79,255),I(156,173,136,255)],FALLWELL:[I(249,249,249,255),I(247,0,22,255),I(21,127,246,255),I(0,0,0,255)],FALLWELL_NIKAIDO:[I(254,254,254,255),I(252,146,33,255),I(21,127,252,255),I(26,26,13,255)],FALLWELL_FURIOUS:[I(34,31,58,255),I(43,224,184,255),I(240,39,232,255),I(236,153,61,255)],FALLWELL_RGB:[I(91,228,126,255),I(220,0,52,255),I(2,3,109,255),I(25,45,155,255)],FALLWELL_ZENNYAN:[I(254,254,254,255),I(21,127,252,255),I(232,11,195,255),I(87,182,62,255)],ICY_MOUNTAIN:[I(30,20,60,255),I(76,120,180,255),I(148,200,230,255),I(240,245,255,255),I(220,180,160,255),I(200,100,120,255),I(90,60,80,255),I(180,170,80,255)],ONE_BIT:[I(0,0,0,255),I(255,254,244,255)],NEON_DUSK:[I(10,8,30,255),I(25,20,60,255),I(60,30,90,255),I(130,50,100,255),I(200,60,120,255),I(255,100,80,255),I(255,160,100,255),I(255,220,150,255),I(0,200,200,255),I(80,230,200,255),I(60,100,160,255),I(120,180,220,255)],RETRO_KNIGHT:[I(0,0,0,255),I(255,255,255,255),I(30,60,150,255),I(70,130,255,255),I(160,210,255,255),I(200,170,50,255),I(255,220,80,255),I(200,60,40,255),I(0,160,80,255),I(120,200,80,255),I(160,80,40,255),I(240,180,130,255),I(100,60,120,255),I(180,100,200,255),I(80,80,80,255),I(180,180,180,255)],NEON_VIOLENCE:[I(0,0,0,255),I(255,255,255,255),I(255,20,147,255),I(0,255,255,255),I(120,0,200,255),I(180,10,10,255),I(255,240,0,255),I(0,180,160,255)],BAR_11_HALL_B:[I(0,0,0,255),I(2,0,24,255),I(39,8,52,255),I(63,1,71,255),I(109,7,74,255),I(160,16,73,255),I(167,96,130,255),I(187,18,75,255),I(202,93,108,255),I(206,19,76,255),I(243,169,141,255),I(250,58,80,255),I(253,21,102,255),I(254,180,182,255),I(254,238,182,255),I(255,255,255,255)],PC98_DEIMOS:[I(0,0,0,255),I(0,102,119,255),I(68,34,153,255),I(85,102,102,255),I(102,68,187,255),I(119,136,136,255),I(153,119,238,255),I(153,153,102,255),I(153,85,102,255),I(170,187,187,255),I(187,153,153,255),I(204,204,153,255),I(221,187,187,255),I(221,34,85,255),I(255,238,221,255),I(255,255,255,255)],PC98_YUNA:[I(0,0,0,255),I(16,156,140,255),I(66,33,66,255),I(82,99,99,255),I(99,99,239,255),I(140,49,49,255),I(156,173,189,255),I(189,206,255,255),I(189,49,66,255),I(222,140,115,255),I(239,49,82,255),I(255,140,156,255),I(255,173,49,255),I(255,189,173,255),I(255,222,206,255),I(255,255,255,255)],PC98_SPACE_DEPUTIES:[I(1,1,1,255),I(1,84,220,255),I(35,171,35,255),I(69,69,69,255),I(84,186,205,255),I(103,35,16,255),I(137,137,137,255),I(171,69,205,255),I(171,84,69,255),I(186,35,35,255),I(205,186,50,255),I(205,205,205,255),I(205,84,1,255),I(220,152,118,255)],PC98_MAIDEN_CHERUB:[I(0,0,0,255),I(0,136,51,255),I(0,68,85,255),I(85,119,136,255),I(102,102,136,255),I(102,51,51,255),I(153,102,102,255),I(153,187,204,255),I(170,153,204,255),I(187,136,136,255),I(187,68,68,255),I(221,170,170,255),I(255,221,221,255),I(255,238,221,255),I(255,255,255,255)],PC98_NAIVE_VOYAGE:[I(0,0,0,255),I(0,68,153,255),I(34,102,0,255),I(68,34,34,255),I(68,85,85,255),I(85,153,51,255),I(119,68,51,255),I(136,153,153,255),I(153,0,0,255),I(170,102,68,255),I(170,187,238,255),I(238,153,102,255),I(238,153,51,255),I(255,187,153,255),I(255,255,255,255)],PC98_HAUNTSMAN:[I(0,0,0,255),I(0,51,102,255),I(34,119,136,255),I(34,170,187,255),I(68,119,68,255),I(136,0,0,255),I(136,68,34,255),I(153,187,136,255),I(187,187,187,255),I(204,102,85,255),I(238,0,0,255),I(238,153,136,255),I(255,187,170,255),I(255,204,0,255),I(255,255,255,255)],SANDY_STONE_BEACH:[I(232,225,177,255),I(166,161,127,255),I(240,235,202,255),I(0,100,126,255),I(0,51,51,255)],VAPORWAVE:[I(255,106,213,255),I(199,116,232,255),I(173,140,255,255),I(135,149,232,255),I(148,208,255,255),I(0,0,0,255)],WIREDSOUND:[I(210,115,138,255),I(0,0,0,255),I(193,180,146,255)],KODACHROME:[I(200,30,20,255),I(220,170,40,255),I(20,60,120,255),I(40,120,50,255),I(100,60,30,255),I(245,230,200,255),I(40,30,20,255),I(255,240,220,255)],TECHNICOLOR:[I(220,20,20,255),I(0,100,90,255),I(230,190,40,255),I(20,40,140,255),I(220,170,140,255),I(15,10,10,255)],CYANOTYPE:[I(0,35,102,255),I(20,80,150,255),I(80,140,200,255),I(160,200,230,255),I(245,240,225,255)],POLAROID:[I(200,180,160,255),I(160,180,190,255),I(230,220,200,255),I(180,140,120,255),I(190,160,170,255),I(245,240,230,255),I(60,58,68,255),I(110,100,104,255)],DAGUERREOTYPE:[I(20,22,28,255),I(80,85,95,255),I(140,145,155,255),I(200,205,215,255),I(235,230,225,255)],MONDRIAN:[I(221,1,0,255),I(1,1,161,255),I(250,201,1,255),I(0,0,0,255),I(254,254,254,255)],POP_ART:[I(255,20,147,255),I(0,80,255,255),I(255,230,0,255),I(255,120,0,255),I(100,220,0,255),I(230,0,0,255),I(0,0,0,255),I(255,255,255,255)],BAUHAUS:[I(190,30,45,255),I(33,64,154,255),I(248,214,78,255),I(0,0,0,255),I(255,255,255,255),I(155,155,155,255)],UKIYO_E:[I(20,16,12,255),I(40,50,100,255),I(200,50,30,255),I(180,140,60,255),I(60,100,60,255),I(100,150,200,255),I(240,230,210,255),I(180,80,100,255)],SOVIET_POSTER:[I(200,20,20,255),I(0,0,0,255),I(240,230,210,255),I(200,170,50,255),I(60,60,60,255),I(80,90,50,255)],SYNTHWAVE:[I(13,2,33,255),I(255,41,117,255),I(0,240,255,255),I(255,230,0,255),I(21,0,80,255),I(204,0,255,255)],PHOSPHOR_AMBER:[I(0,0,0,255),I(107,52,0,255),I(204,102,0,255),I(255,176,0,255)],PHOSPHOR_GREEN:[I(0,0,0,255),I(0,59,0,255),I(0,168,0,255),I(0,255,51,255)],PHOSPHOR_WHITE:[I(0,0,0,255),I(68,68,102,255),I(153,153,187,255),I(224,224,255,255)],IBM_3278:[I(0,0,0,255),I(10,51,0,255),I(51,255,0,255),I(102,255,102,255)],FOREST:[I(26,47,26,255),I(45,90,39,255),I(74,124,63,255),I(139,105,20,255),I(196,163,90,255),I(232,220,200,255)],SUNSET:[I(26,10,46,255),I(107,29,94,255),I(212,20,90,255),I(255,106,0,255),I(255,179,71,255),I(255,236,210,255)],OCEAN:[I(12,20,69,255),I(27,85,131,255),I(46,157,174,255),I(127,205,205,255),I(240,230,211,255)],DESERT:[I(44,24,16,255),I(139,69,19,255),I(196,149,106,255),I(222,184,135,255),I(245,222,179,255),I(232,216,200,255)],RISOGRAPH:[I(255,72,176,255),I(0,120,191,255),I(255,102,94,255),I(0,169,92,255),I(255,232,0,255),I(0,0,0,255),I(255,108,47,255),I(0,136,138,255)],NEWSPRINT:[I(0,0,0,255),I(90,90,90,255),I(200,184,138,255),I(242,232,213,255)],BLUEPRINT:[I(0,43,92,255),I(26,82,118,255),I(124,185,232,255),I(240,244,248,255)],CYBERPUNK:[I(10,10,10,255),I(26,26,46,255),I(0,255,255,255),I(255,0,255,255),I(57,255,20,255),I(255,230,0,255)],PASTEL:[I(255,179,186,255),I(255,223,186,255),I(255,255,186,255),I(186,255,201,255),I(186,225,255,255),I(232,186,255,255),I(91,84,112,255),I(168,148,184,255)],ATARI_ST:[I(255,255,255,255),I(255,0,0,255),I(0,255,0,255),I(255,255,0,255),I(0,0,255,255),I(255,0,255,255),I(0,255,255,255),I(182,182,182,255),I(109,109,109,255),I(255,109,109,255),I(109,255,109,255),I(255,255,109,255),I(109,109,255,255),I(255,109,255,255),I(109,255,255,255),I(0,0,0,255)],VIRTUAL_BOY:[I(0,0,0,255),I(85,0,0,255),I(170,0,0,255),I(255,0,0,255)],GAME_GEAR:[I(0,0,0,255),I(85,85,85,255),I(170,170,170,255),I(255,255,255,255),I(255,0,0,255),I(0,0,255,255),I(0,170,0,255),I(255,255,0,255),I(255,85,0,255),I(0,170,255,255),I(255,0,170,255),I(170,85,0,255),I(0,170,170,255),I(170,0,255,255),I(255,170,170,255),I(170,255,170,255)],WONDERSWAN:[I(255,255,255,255),I(192,192,192,255),I(160,160,160,255),I(128,128,128,255),I(96,96,96,255),I(64,64,64,255),I(32,32,32,255),I(0,0,0,255)],NEO_GEO_POCKET:[I(0,0,0,255),I(255,255,255,255),I(200,48,48,255),I(48,80,200,255),I(48,176,48,255),I(224,176,48,255),I(176,48,176,255),I(48,176,176,255),I(176,96,48,255),I(240,144,160,255),I(144,144,144,255),I(96,128,48,255),I(96,48,128,255),I(176,176,176,255),I(48,48,48,255),I(224,224,176,255)],TRS80:[I(0,0,0,255),I(0,255,0,255)],THERMAL:[I(0,0,0,255),I(24,0,80,255),I(120,0,160,255),I(200,0,80,255),I(255,60,0,255),I(255,160,0,255),I(255,240,0,255),I(255,255,255,255)],NIGHT_VISION:[I(0,0,0,255),I(0,20,0,255),I(0,60,0,255),I(0,120,0,255),I(10,200,10,255),I(60,255,60,255)],XRAY:[I(0,0,0,255),I(20,30,50,255),I(60,80,120,255),I(120,150,200,255),I(200,220,240,255),I(255,255,255,255)],RADAR:[I(0,0,0,255),I(0,40,0,255),I(0,120,0,255),I(0,200,40,255),I(100,255,100,255),I(255,255,0,255),I(255,60,0,255)],AUTUMN:[I(45,20,10,255),I(140,50,10,255),I(200,80,20,255),I(230,150,30,255),I(180,30,20,255),I(100,80,30,255),I(246,220,168,255),I(138,140,58,255)],WINTER:[I(20,30,50,255),I(60,80,120,255),I(140,170,200,255),I(200,215,230,255),I(240,245,255,255),I(100,120,140,255)],SPRING:[I(255,180,200,255),I(180,230,140,255),I(255,240,150,255),I(150,200,255,255),I(220,160,255,255),I(255,255,240,255),I(63,90,60,255),I(122,90,120,255)],SEVENTIES:[I(140,60,10,255),I(180,140,40,255),I(100,80,40,255),I(80,40,20,255),I(200,160,100,255),I(240,220,180,255)],EIGHTIES:[I(255,0,128,255),I(0,200,255,255),I(180,0,255,255),I(255,255,0,255),I(0,255,128,255),I(255,100,0,255),I(20,10,40,255),I(255,255,255,255)],NINETIES:[I(0,150,150,255),I(150,0,100,255),I(200,200,0,255),I(255,100,0,255),I(0,0,0,255),I(192,192,192,255),I(255,255,255,255)],Y2K:[I(200,200,220,255),I(180,140,255,255),I(255,150,200,255),I(0,200,255,255),I(255,255,255,255),I(100,100,120,255),I(30,30,50,255)],ART_DECO:[I(0,0,0,255),I(195,155,70,255),I(40,70,60,255),I(180,40,30,255),I(230,220,200,255),I(100,120,110,255)],MEMPHIS_MILANO:[I(255,100,120,255),I(0,180,200,255),I(255,200,0,255),I(120,60,200,255),I(0,0,0,255),I(240,240,240,255),I(255,150,50,255),I(50,200,100,255)],ART_NOUVEAU:[I(40,50,30,255),I(80,110,60,255),I(160,140,80,255),I(120,50,70,255),I(60,80,100,255),I(220,210,180,255),I(140,100,60,255),I(180,160,120,255)],BYZANTINE:[I(120,20,50,255),I(180,140,20,255),I(20,40,100,255),I(160,30,20,255),I(40,80,50,255),I(240,230,210,255)],NOIR:[I(0,0,0,255),I(30,30,35,255),I(70,70,80,255),I(120,120,130,255),I(180,180,185,255),I(240,235,230,255)],AUTOCHROME:[I(50,40,30,255),I(80,100,60,255),I(160,100,60,255),I(100,70,100,255),I(140,130,100,255),I(200,180,140,255),I(80,80,110,255),I(180,140,100,255),I(20,16,14,255),I(236,226,204,255)],LOMOGRAPHY:[I(0,0,0,255),I(200,40,60,255),I(40,160,60,255),I(20,60,160,255),I(240,200,0,255),I(220,80,160,255),I(255,240,200,255)],CROSS_PROCESS:[I(0,30,30,255),I(60,180,120,255),I(200,220,80,255),I(255,200,100,255),I(80,40,120,255),I(255,120,80,255),I(245,250,220,255)],MARBLE:[I(240,238,235,255),I(200,195,190,255),I(160,155,148,255),I(120,115,108,255),I(80,75,70,255),I(45,42,38,255)],RUST:[I(40,20,10,255),I(120,50,20,255),I(180,80,30,255),I(200,120,60,255),I(160,140,100,255),I(220,200,170,255)],NEON_SIGN:[I(5,5,15,255),I(255,20,60,255),I(20,200,255,255),I(255,100,200,255),I(50,255,100,255),I(255,200,40,255)],STAINED_GLASS:[I(10,10,10,255),I(180,20,20,255),I(20,40,160,255),I(180,160,20,255),I(20,130,50,255),I(160,40,160,255),I(240,220,180,255)],GRUNGE:[I(30,25,20,255),I(80,60,40,255),I(120,100,70,255),I(60,70,50,255),I(140,130,110,255),I(180,170,150,255),I(220,214,196,255)],JAZZ:[I(10,5,20,255),I(60,20,80,255),I(180,120,40,255),I(140,30,30,255),I(30,50,100,255),I(200,180,140,255)],REGGAE:[I(0,0,0,255),I(200,40,30,255),I(240,190,0,255),I(0,130,40,255),I(255,255,255,255)],PERSIAN_MINIATURE:[I(20,30,100,255),I(0,150,160,255),I(210,170,50,255),I(200,40,30,255),I(220,180,50,255),I(240,230,210,255),I(30,20,80,255)],ABORIGINAL:[I(160,50,20,255),I(200,160,40,255),I(230,220,200,255),I(30,25,20,255),I(120,60,25,255)],MOROCCAN:[I(20,50,140,255),I(220,170,40,255),I(180,80,40,255),I(0,120,60,255),I(240,230,200,255),I(50,30,15,255)],NORDIC:[I(180,195,210,255),I(20,35,60,255),I(240,235,225,255),I(180,40,50,255),I(40,80,50,255),I(90,100,110,255)],CHINESE_PORCELAIN:[I(20,50,130,255),I(120,160,210,255),I(245,242,238,255),I(10,20,60,255),I(250,245,235,255)],MAYAN:[I(70,130,180,255),I(0,120,60,255),I(200,40,20,255),I(20,15,10,255),I(230,220,200,255),I(80,45,25,255)],KINTSUGI:[I(210,170,50,255),I(230,220,200,255),I(40,35,30,255),I(140,180,140,255),I(160,30,20,255)],WABI_SABI:[I(120,95,70,255),I(80,100,60,255),I(160,140,110,255),I(180,180,175,255),I(130,150,100,255),I(44,38,32,255),I(232,224,208,255)],STORM:[I(30,30,35,255),I(60,65,75,255),I(100,110,130,255),I(180,190,200,255),I(240,245,255,255),I(60,120,130,255)],FOG:[I(235,235,230,255),I(200,200,198,255),I(170,165,160,255),I(150,155,165,255),I(140,150,170,255),I(60,68,76,255),I(100,110,120,255)],AURORA:[I(10,15,40,255),I(0,200,80,255),I(0,220,220,255),I(160,50,200,255),I(120,255,120,255),I(200,120,180,255),I(20,25,35,255),I(230,255,240,255)],VOLCANIC:[I(15,10,10,255),I(160,30,0,255),I(255,120,0,255),I(100,90,80,255),I(200,190,180,255)],RAINBOW:[I(255,0,0,255),I(255,127,0,255),I(255,255,0,255),I(0,200,0,255),I(0,0,255,255),I(75,0,130,255),I(148,0,211,255)],COFFEE:[I(28,14,5,255),I(60,31,12,255),I(139,94,60,255),I(212,184,150,255),I(245,237,224,255)],WINE:[I(74,0,32,255),I(114,47,55,255),I(201,123,132,255),I(232,180,184,255),I(247,231,206,255)],CANDY:[I(220,20,40,255),I(255,130,180,255),I(255,240,60,255),I(80,220,60,255),I(140,50,180,255),I(255,140,0,255),I(100,180,255,255),I(255,255,255,255),I(60,20,50,255)],SPICE:[I(220,180,30,255),I(180,50,20,255),I(140,80,40,255),I(60,120,50,255),I(230,190,60,255),I(60,30,15,255),I(246,234,208,255)],ZEN_GARDEN:[I(220,215,200,255),I(80,110,60,255),I(120,115,105,255),I(190,170,90,255),I(40,35,30,255),I(100,140,160,255)],MID_CENTURY:[I(120,70,30,255),I(210,170,40,255),I(80,100,50,255),I(200,90,30,255),I(240,235,220,255),I(50,50,45,255)],TERRACOTTA:[I(100,40,20,255),I(180,100,55,255),I(220,180,140,255),I(245,240,230,255),I(60,35,20,255)],DOS_NAVIGATOR:[I(0,0,170,255),I(0,170,170,255),I(255,255,85,255),I(255,255,255,255)],WIN95:[I(0,0,0,255),I(128,0,0,255),I(0,128,0,255),I(128,128,0,255),I(0,0,128,255),I(128,0,128,255),I(0,128,128,255),I(192,192,192,255),I(128,128,128,255),I(255,0,0,255),I(0,255,0,255),I(255,255,0,255),I(0,0,255,255),I(255,0,255,255),I(0,255,255,255),I(255,255,255,255)],WORKBENCH:[I(0,85,170,255),I(255,255,255,255),I(0,0,0,255),I(255,136,0,255)],TARTAN:[I(180,20,20,255),I(20,30,80,255),I(0,80,40,255),I(230,200,40,255),I(0,0,0,255),I(240,240,240,255)],DENIM:[I(15,20,50,255),I(30,50,100,255),I(70,100,150,255),I(140,160,190,255),I(220,225,235,255)],TIE_DYE:[I(220,30,30,255),I(255,140,0,255),I(255,230,0,255),I(0,180,60,255),I(30,80,220,255),I(130,40,180,255),I(255,255,255,255),I(30,20,50,255)],PLATINUM_PRINT:[I(20,18,15,255),I(80,75,65,255),I(160,152,140,255),I(240,232,218,255)],NEBULA:[I(5,5,15,255),I(180,60,100,255),I(200,150,50,255),I(50,160,160,255),I(255,255,240,255),I(100,60,40,255),I(120,50,160,255)],MARS:[I(160,70,30,255),I(200,160,100,255),I(60,45,35,255),I(210,190,160,255),I(130,50,20,255),I(20,16,15,255),I(240,220,192,255)],GEMSTONE:[I(180,10,30,255),I(15,50,180,255),I(0,130,60,255),I(120,40,180,255),I(220,180,40,255),I(240,240,250,255),I(10,10,10,255),I(200,180,220,255)],PATINA:[I(60,40,20,255),I(50,100,70,255),I(100,160,120,255),I(170,200,170,255),I(180,120,60,255),I(20,12,8,255),I(230,240,224,255)],DUNGEON_CRAWL:[I(10,8,12,255),I(200,140,40,255),I(160,20,20,255),I(120,115,110,255),I(60,90,40,255),I(220,210,190,255),I(140,70,30,255),I(60,30,70,255)],ACID_DREAM:[I(255,0,200,255),I(0,255,60,255),I(255,120,0,255),I(80,0,180,255),I(0,255,255,255),I(255,220,0,255),I(140,0,255,255),I(255,255,255,255),I(20,0,30,255)],PIXEL_NOIR:[I(10,10,15,255),I(20,25,50,255),I(100,110,120,255),I(255,40,60,255),I(200,170,140,255),I(240,240,245,255)],HIGHWAY_SIGN:[I(0,100,60,255),I(255,255,255,255),I(255,200,0,255),I(200,20,20,255),I(0,50,130,255),I(0,0,0,255)],SAFETY:[I(200,20,20,255),I(255,200,0,255),I(0,140,60,255),I(0,80,180,255),I(255,120,0,255),I(255,255,255,255),I(0,0,0,255)],MARINA_MANOR:[I(40,35,29,255),I(14,59,82,255),I(94,45,48,255),I(99,81,67,255),I(51,93,107,255),I(28,119,163,255),I(0,142,144,255),I(149,145,142,255),I(197,163,135,255),I(103,184,214,255),I(142,187,210,255),I(233,208,151,255),I(179,221,235,255),I(243,232,204,255)],SALTSPRITE:[I(38,32,32,255),I(20,69,76,255),I(116,45,51,255),I(76,65,63,255),I(108,88,29,255),I(116,99,83,255),I(90,111,128,255),I(39,139,154,255),I(231,91,100,255),I(222,120,98,255),I(166,160,160,255),I(216,175,57,255),I(148,197,204,255),I(232,196,162,255),I(244,227,211,255)],SKYCASTLE:[I(20,25,31,255),I(29,38,69,255),I(64,51,105,255),I(92,89,146,255),I(119,106,61,255),I(141,147,161,255),I(174,147,190,255),I(215,202,222,255),I(180,218,229,255),I(240,215,123,255),I(218,237,243,255),I(247,234,189,255)],WOLFSHADOW:[I(6,20,31,255),I(58,22,10,255),I(31,39,62,255),I(116,44,20,255),I(61,79,125,255),I(205,79,56,255),I(101,112,96,255),I(131,138,144,255),I(228,140,42,255),I(186,150,138,255),I(231,167,155,255),I(179,184,177,255),I(234,216,144,255),I(245,237,201,255)],BATHHOUSE:[I(65,26,27,255),I(31,38,46,255),I(53,56,49,255),I(131,52,55,255),I(52,92,117,255),I(97,87,75,255),I(91,107,120,255),I(143,128,147,255),I(103,185,233,255),I(195,175,151,255),I(183,217,242,255),I(225,215,203,255),I(219,235,248,255)],HARVEST_MEMOIR:[I(6,26,33,255),I(19,46,65,255),I(38,67,47,255),I(62,98,72,255),I(77,109,147,255),I(121,111,24,255),I(136,152,141,255),I(111,179,130,255),I(146,187,217,255),I(220,202,44,255),I(177,213,187,255),I(195,218,234,255),I(236,226,139,255)],BROOMCOURIER:[I(89,5,20,255),I(28,26,31,255),I(181,10,42,255),I(51,53,68,255),I(6,66,90,255),I(80,65,42,255),I(64,93,97,255),I(105,91,80,255),I(14,132,180,255),I(158,131,86,255),I(217,133,148,255),I(154,154,162,255),I(126,186,194,255),I(209,183,158,255),I(192,221,225,255),I(233,219,208,255)],BIGFUZZY:[I(10,18,21,255),I(45,42,37,255),I(88,59,43,255),I(83,76,83,255),I(68,101,144,255),I(173,129,82,255),I(149,148,146,255),I(187,167,140,255),I(161,177,200,255),I(220,211,196,255)],ANIME_NINETIES_CEL:[I(29,26,38,255),I(59,51,80,255),I(107,74,94,255),I(164,87,79,255),I(217,138,108,255),I(242,189,148,255),I(251,227,196,255),I(255,248,232,255),I(91,127,166,255),I(156,195,214,255),I(77,107,74,255),I(143,174,107,255),I(194,59,67,255),I(232,178,63,255),I(122,106,98,255),I(183,169,154,255)],ANIME_SUMMER_SKY:[I(20,35,63,255),I(31,79,156,255),I(47,134,220,255),I(111,192,242,255),I(191,230,250,255),I(255,255,255,255),I(220,216,236,255),I(169,168,208,255),I(31,90,58,255),I(63,148,72,255),I(142,203,79,255),I(230,238,142,255),I(246,211,176,255),I(232,155,122,255),I(200,85,61,255),I(90,74,72,255)],ANIME_MAGICAL_GIRL:[I(58,32,72,255),I(109,58,134,255),I(167,101,196,255),I(219,166,238,255),I(255,111,174,255),I(255,169,207,255),I(255,216,232,255),I(255,250,253,255),I(86,201,232,255),I(180,240,244,255),I(255,216,79,255),I(255,242,173,255),I(245,183,154,255),I(253,224,204,255),I(122,74,92,255),I(201,58,110,255)],ANIME_NEON_CITY:[I(7,6,15,255),I(21,18,46,255),I(43,31,92,255),I(74,44,143,255),I(138,53,194,255),I(226,63,168,255),I(255,122,184,255),I(255,201,221,255),I(13,74,107,255),I(21,144,184,255),I(63,224,236,255),I(196,251,255,255),I(255,138,60,255),I(255,211,107,255),I(74,58,82,255),I(140,111,134,255)],ANIME_CHERRY_BLOSSOM:[I(46,36,48,255),I(91,63,78,255),I(143,90,102,255),I(201,128,138,255),I(238,170,180,255),I(251,208,214,255),I(255,240,241,255),I(255,255,255,255),I(111,143,184,255),I(169,200,230,255),I(220,235,247,255),I(79,110,74,255),I(138,168,106,255),I(196,210,154,255),I(243,199,164,255),I(168,68,63,255)],ANIME_GIANT_ROBOT:[I(16,19,28,255),I(42,49,66,255),I(78,90,112,255),I(135,148,168,255),I(195,204,216,255),I(247,249,251,255),I(29,63,154,255),I(63,120,224,255),I(176,31,46,255),I(236,74,60,255),I(247,181,29,255),I(255,229,138,255),I(31,107,79,255),I(95,192,138,255),I(107,63,138,255),I(232,166,124,255)],ANIME_GOLDEN_HOUR:[I(36,26,51,255),I(74,47,85,255),I(126,65,99,255),I(185,84,92,255),I(230,127,78,255),I(249,171,77,255),I(255,213,119,255),I(255,240,189,255),I(90,95,143,255),I(154,147,184,255),I(223,185,180,255),I(58,74,60,255),I(111,122,67,255),I(179,160,75,255),I(240,181,140,255),I(138,74,58,255)],ANIME_RAINY_STREET:[I(15,26,34,255),I(31,50,63,255),I(54,82,95,255),I(90,122,132,255),I(138,167,171,255),I(188,207,207,255),I(230,238,236,255),I(42,63,94,255),I(79,111,154,255),I(147,174,203,255),I(51,82,74,255),I(107,143,125,255),I(217,88,74,255),I(240,166,90,255),I(230,193,164,255),I(138,106,98,255)],PICO8_EXTENDED:[I(0,0,0,255),I(29,43,83,255),I(126,37,83,255),I(0,135,81,255),I(171,82,54,255),I(95,87,79,255),I(194,195,199,255),I(255,241,232,255),I(255,0,77,255),I(255,163,0,255),I(255,236,39,255),I(0,228,54,255),I(41,173,255,255),I(131,118,156,255),I(255,119,168,255),I(255,204,170,255),I(41,24,20,255),I(17,29,53,255),I(66,33,54,255),I(18,83,89,255),I(116,47,41,255),I(73,51,59,255),I(162,136,121,255),I(243,239,125,255),I(190,18,80,255),I(255,108,36,255),I(168,231,46,255),I(0,181,67,255),I(6,90,181,255),I(117,70,101,255),I(255,110,89,255),I(255,157,129,255)],AAP_64:[I(6,6,8,255),I(20,16,19,255),I(59,23,37,255),I(115,23,45,255),I(180,32,42,255),I(223,62,35,255),I(250,106,10,255),I(249,163,27,255),I(255,213,65,255),I(255,252,64,255),I(214,242,100,255),I(156,219,67,255),I(89,193,53,255),I(20,160,46,255),I(26,122,62,255),I(36,82,59,255),I(18,32,32,255),I(20,52,100,255),I(40,92,196,255),I(36,159,222,255),I(32,214,199,255),I(166,252,219,255),I(255,255,255,255),I(254,243,192,255),I(250,214,184,255),I(245,160,151,255),I(232,106,115,255),I(188,74,155,255),I(121,58,128,255),I(64,51,83,255),I(36,34,52,255),I(34,28,26,255),I(50,43,40,255),I(113,65,59,255),I(187,117,71,255),I(219,164,99,255),I(244,210,156,255),I(218,224,234,255),I(179,185,209,255),I(139,147,175,255),I(109,117,141,255),I(74,84,98,255),I(51,57,65,255),I(66,36,51,255),I(91,49,56,255),I(142,82,82,255),I(186,117,106,255),I(233,181,163,255),I(227,230,255,255),I(185,191,251,255),I(132,155,228,255),I(88,141,190,255),I(71,125,133,255),I(35,103,78,255),I(50,132,100,255),I(93,175,141,255),I(146,220,186,255),I(205,247,226,255),I(228,210,170,255),I(199,176,139,255),I(160,134,98,255),I(121,103,85,255),I(90,78,68,255),I(66,57,52,255)],APOLLO:[I(23,32,56,255),I(37,58,94,255),I(60,94,139,255),I(79,143,186,255),I(115,190,211,255),I(164,221,219,255),I(25,51,45,255),I(37,86,46,255),I(70,130,50,255),I(117,167,67,255),I(168,202,88,255),I(208,218,145,255),I(77,43,50,255),I(122,72,65,255),I(173,119,87,255),I(192,148,115,255),I(215,181,148,255),I(231,213,179,255),I(52,28,39,255),I(96,44,44,255),I(136,75,43,255),I(190,119,43,255),I(222,158,65,255),I(232,193,112,255),I(36,21,39,255),I(65,29,49,255),I(117,36,56,255),I(165,48,48,255),I(207,87,60,255),I(218,134,62,255),I(30,29,57,255),I(64,39,81,255),I(122,54,123,255),I(162,62,140,255),I(198,81,151,255),I(223,132,165,255),I(9,10,20,255),I(16,20,31,255),I(21,29,40,255),I(32,46,55,255),I(57,74,80,255),I(87,114,119,255),I(129,151,150,255),I(168,181,178,255),I(199,207,204,255),I(235,237,233,255)],ARNE_16:[I(0,0,0,255),I(73,60,43,255),I(190,38,51,255),I(224,111,139,255),I(157,157,157,255),I(164,100,34,255),I(235,137,49,255),I(247,226,107,255),I(255,255,255,255),I(27,38,50,255),I(47,72,78,255),I(68,137,26,255),I(163,206,39,255),I(0,87,132,255),I(49,162,242,255),I(178,220,239,255)],BUBBLEGUM_16:[I(22,23,26,255),I(127,6,34,255),I(214,36,17,255),I(255,132,38,255),I(255,209,0,255),I(250,253,255,255),I(255,128,164,255),I(255,38,116,255),I(148,33,106,255),I(67,0,103,255),I(35,73,117,255),I(104,174,212,255),I(191,255,60,255),I(16,210,117,255),I(0,120,153,255),I(0,40,89,255)],CC_29:[I(242,240,229,255),I(184,181,185,255),I(134,129,136,255),I(100,99,101,255),I(69,68,79,255),I(58,56,88,255),I(33,33,35,255),I(53,43,66,255),I(67,67,106,255),I(75,128,202,255),I(104,194,211,255),I(162,220,199,255),I(237,225,158,255),I(211,160,104,255),I(180,82,82,255),I(106,83,110,255),I(75,65,88,255),I(128,73,58,255),I(167,123,91,255),I(229,206,180,255),I(194,211,104,255),I(138,176,96,255),I(86,123,121,255),I(78,88,74,255),I(123,114,67,255),I(178,180,126,255),I(237,200,196,255),I(207,138,203,255),I(95,85,106,255)],DAWNBRINGER_16:[I(20,12,28,255),I(68,36,52,255),I(48,52,109,255),I(78,74,78,255),I(133,76,48,255),I(52,101,36,255),I(208,70,72,255),I(117,113,97,255),I(89,125,206,255),I(210,125,44,255),I(133,149,161,255),I(109,170,44,255),I(210,170,153,255),I(109,194,202,255),I(218,212,94,255),I(222,238,214,255)],DAWNBRINGER_32:[I(0,0,0,255),I(34,32,52,255),I(69,40,60,255),I(102,57,49,255),I(143,86,59,255),I(223,113,38,255),I(217,160,102,255),I(238,195,154,255),I(251,242,54,255),I(153,229,80,255),I(106,190,48,255),I(55,148,110,255),I(75,105,47,255),I(82,75,36,255),I(50,60,57,255),I(63,63,116,255),I(48,96,130,255),I(91,110,225,255),I(99,155,255,255),I(95,205,228,255),I(203,219,252,255),I(255,255,255,255),I(155,173,183,255),I(132,126,135,255),I(105,106,106,255),I(89,86,82,255),I(118,66,138,255),I(172,50,50,255),I(217,87,99,255),I(215,123,186,255),I(143,151,74,255),I(138,111,48,255)],ENDESGA_16:[I(228,166,114,255),I(184,111,80,255),I(116,63,57,255),I(63,40,50,255),I(158,40,53,255),I(229,59,68,255),I(251,146,43,255),I(255,231,98,255),I(99,198,77,255),I(50,115,69,255),I(25,61,63,255),I(79,103,129,255),I(175,191,210,255),I(255,255,255,255),I(44,232,244,255),I(4,132,209,255)],ENDESGA_32:[I(190,74,47,255),I(215,118,67,255),I(234,212,170,255),I(228,166,114,255),I(184,111,80,255),I(115,62,57,255),I(62,39,49,255),I(162,38,51,255),I(228,59,68,255),I(247,118,34,255),I(254,174,52,255),I(254,231,97,255),I(99,199,77,255),I(62,137,72,255),I(38,92,66,255),I(25,60,62,255),I(18,78,137,255),I(0,153,219,255),I(44,232,245,255),I(255,255,255,255),I(192,203,220,255),I(139,155,180,255),I(90,105,136,255),I(58,68,102,255),I(38,43,68,255),I(24,20,37,255),I(255,0,68,255),I(104,56,108,255),I(181,80,136,255),I(246,117,122,255),I(232,183,150,255),I(194,133,105,255)],ENDESGA_64:[I(255,0,64,255),I(19,19,19,255),I(27,27,27,255),I(39,39,39,255),I(61,61,61,255),I(93,93,93,255),I(133,133,133,255),I(180,180,180,255),I(255,255,255,255),I(199,207,221,255),I(146,161,185,255),I(101,115,146,255),I(66,76,110,255),I(42,47,78,255),I(26,25,50,255),I(14,7,27,255),I(28,18,28,255),I(57,31,33,255),I(93,44,40,255),I(138,72,54,255),I(191,111,74,255),I(230,156,105,255),I(246,202,159,255),I(249,230,207,255),I(237,171,80,255),I(224,116,56,255),I(198,69,36,255),I(142,37,29,255),I(255,80,0,255),I(237,118,20,255),I(255,162,20,255),I(255,200,37,255),I(255,235,87,255),I(211,252,126,255),I(153,230,95,255),I(90,197,79,255),I(51,152,75,255),I(30,111,80,255),I(19,76,76,255),I(12,46,68,255),I(0,57,109,255),I(0,105,170,255),I(0,152,220,255),I(0,205,249,255),I(12,241,255,255),I(148,253,255,255),I(253,210,237,255),I(243,137,245,255),I(219,63,253,255),I(122,9,250,255),I(48,3,217,255),I(12,2,147,255),I(3,25,63,255),I(59,20,67,255),I(98,36,97,255),I(147,56,143,255),I(202,82,201,255),I(200,80,134,255),I(246,129,135,255),I(245,85,93,255),I(234,50,60,255),I(196,36,48,255),I(137,30,43,255),I(87,28,39,255)],FANTASY_24:[I(31,36,10,255),I(57,87,28,255),I(165,140,39,255),I(239,172,40,255),I(239,216,161,255),I(171,92,28,255),I(24,63,57,255),I(239,105,47,255),I(239,183,117,255),I(165,98,67,255),I(119,52,33,255),I(114,65,19,255),I(42,29,13,255),I(57,42,28,255),I(104,76,60,255),I(146,126,106,255),I(39,100,104,255),I(239,58,12,255),I(69,35,13,255),I(60,159,156,255),I(155,26,10,255),I(54,23,12,255),I(85,15,10,255),I(48,15,10,255)],ISLAND_JOY_16:[I(255,255,255,255),I(109,247,193,255),I(17,173,193,255),I(96,108,129,255),I(57,52,87,255),I(30,136,117,255),I(91,179,97,255),I(161,229,90,255),I(247,228,118,255),I(249,146,82,255),I(203,77,104,255),I(106,55,113,255),I(201,36,100,255),I(244,140,182,255),I(247,182,158,255),I(155,156,130,255)],JOURNEY:[I(5,9,20,255),I(17,5,36,255),I(59,6,58,255),I(105,23,73,255),I(156,50,71,255),I(212,100,83,255),I(245,161,93,255),I(255,207,142,255),I(255,122,125,255),I(255,65,125,255),I(214,26,136,255),I(148,0,122,255),I(66,0,78,255),I(34,0,41,255),I(16,7,38,255),I(37,8,44,255),I(61,17,50,255),I(115,38,61,255),I(189,64,53,255),I(237,123,57,255),I(255,184,74,255),I(255,245,64,255),I(198,216,49,255),I(119,176,42,255),I(66,144,88,255),I(44,100,94,255),I(21,60,74,255),I(5,33,55,255),I(14,4,33,255),I(12,11,66,255),I(3,39,105,255),I(20,68,145,255),I(72,139,212,255),I(120,215,255,255),I(176,255,241,255),I(250,255,255,255),I(199,212,225,255),I(146,143,184,255),I(91,83,125,255),I(57,41,70,255),I(36,20,44,255),I(14,15,44,255),I(19,34,67,255),I(26,70,107,255),I(16,144,142,255),I(40,192,116,255),I(61,255,110,255),I(248,255,184,255),I(240,194,151,255),I(207,150,140,255),I(143,87,101,255),I(82,41,75,255),I(15,2,46,255),I(53,0,59,255),I(100,0,76,255),I(155,14,62,255),I(212,30,60,255),I(237,76,64,255),I(255,151,87,255),I(212,102,47,255),I(156,52,26,255),I(105,27,34,255),I(69,12,40,255),I(45,0,46,255)],LOST_CENTURY:[I(209,177,135,255),I(199,123,88,255),I(174,93,64,255),I(121,68,74,255),I(75,61,68,255),I(186,145,88,255),I(146,116,65,255),I(77,69,57,255),I(119,116,59,255),I(179,165,85,255),I(210,201,165,255),I(140,171,161,255),I(75,114,110,255),I(87,72,82,255),I(132,120,117,255),I(171,155,142,255)],LUX2K:[I(37,19,26,255),I(61,37,59,255),I(82,59,64,255),I(31,55,54,255),I(42,90,57,255),I(66,127,59,255),I(128,165,63,255),I(187,196,78,255),I(150,198,65,255),I(204,246,31,255),I(138,150,31,255),I(92,107,83,255),I(137,90,69,255),I(209,133,30,255),I(255,213,105,255),I(191,112,77,255),I(225,161,113,255),I(230,222,202,255),I(155,76,81,255),I(128,41,84,255),I(208,25,70,255),I(232,68,68,255),I(64,54,159,255),I(113,68,255,255),I(175,105,191,255),I(234,165,255,255),I(88,128,204,255),I(98,171,212,255),I(155,240,253,255),I(202,230,245,255),I(255,255,255,255),I(167,172,186,255),I(96,96,96,255),I(86,88,123,255),I(154,133,113,255),I(223,187,179,255)],NA16:[I(140,143,174,255),I(88,69,99,255),I(62,33,55,255),I(154,99,72,255),I(215,155,125,255),I(245,237,186,255),I(192,199,65,255),I(100,125,52,255),I(228,148,58,255),I(157,48,59,255),I(210,100,113,255),I(112,55,127,255),I(126,196,193,255),I(52,133,157,255),I(23,67,75,255),I(31,14,28,255)],RESURRECT_64:[I(46,34,47,255),I(62,53,70,255),I(98,85,101,255),I(150,108,108,255),I(171,148,122,255),I(105,79,98,255),I(127,112,138,255),I(155,171,178,255),I(199,220,208,255),I(255,255,255,255),I(110,39,39,255),I(179,56,49,255),I(234,79,54,255),I(245,125,74,255),I(174,35,52,255),I(232,59,59,255),I(251,107,29,255),I(247,150,23,255),I(249,194,43,255),I(122,48,69,255),I(158,69,57,255),I(205,104,61,255),I(230,144,78,255),I(251,185,84,255),I(76,62,36,255),I(103,102,51,255),I(162,169,71,255),I(213,224,75,255),I(251,255,134,255),I(22,90,76,255),I(35,144,99,255),I(30,188,115,255),I(145,219,105,255),I(205,223,108,255),I(49,54,56,255),I(55,78,74,255),I(84,126,100,255),I(146,169,132,255),I(178,186,144,255),I(11,94,101,255),I(11,138,143,255),I(14,175,155,255),I(48,225,185,255),I(143,248,226,255),I(50,51,83,255),I(72,74,119,255),I(77,101,180,255),I(77,155,230,255),I(143,211,255,255),I(69,41,63,255),I(107,62,117,255),I(144,94,169,255),I(168,132,243,255),I(234,173,237,255),I(117,60,84,255),I(162,75,111,255),I(207,101,127,255),I(237,128,153,255),I(131,28,93,255),I(195,36,84,255),I(240,79,120,255),I(246,129,129,255),I(252,167,144,255),I(253,203,176,255)],ROSY_42:[I(33,24,27,255),I(59,32,39,255),I(125,56,51,255),I(171,81,48,255),I(207,117,43,255),I(240,181,65,255),I(255,238,131,255),I(200,212,93,255),I(99,171,63,255),I(59,125,79,255),I(47,87,83,255),I(40,53,64,255),I(27,31,33,255),I(43,43,69,255),I(58,63,94,255),I(76,104,133,255),I(79,164,184,255),I(146,232,192,255),I(245,255,232,255),I(223,224,232,255),I(163,167,194,255),I(104,111,153,255),I(64,73,115,255),I(44,53,77,255),I(20,24,46,255),I(75,29,82,255),I(105,36,100,255),I(156,42,112,255),I(204,47,123,255),I(255,82,119,255),I(255,194,161,255),I(255,137,51,255),I(230,69,57,255),I(173,47,69,255),I(120,29,79,255),I(79,29,76,255),I(41,29,43,255),I(61,41,54,255),I(82,51,63,255),I(143,77,87,255),I(189,106,98,255),I(255,174,112,255)],SHELTZY32:[I(140,255,222,255),I(69,184,179,255),I(131,151,64,255),I(201,236,133,255),I(70,198,87,255),I(21,137,104,255),I(44,91,109,255),I(34,42,92,255),I(86,106,137,255),I(139,171,191,255),I(204,226,225,255),I(255,219,165,255),I(204,172,104,255),I(163,109,62,255),I(104,60,52,255),I(0,0,0,255),I(56,0,44,255),I(102,59,147,255),I(139,114,222,255),I(156,216,252,255),I(94,150,221,255),I(57,83,192,255),I(128,12,83,255),I(195,75,145,255),I(255,148,179,255),I(189,31,63,255),I(236,97,74,255),I(255,164,104,255),I(255,246,174,255),I(255,218,112,255),I(244,176,60,255),I(255,255,255,255)],STEAM_LORDS:[I(33,59,37,255),I(58,96,74,255),I(79,119,84,255),I(161,159,124,255),I(119,116,79,255),I(119,92,79,255),I(96,59,58,255),I(59,33,55,255),I(23,14,25,255),I(47,33,59,255),I(67,58,96,255),I(79,82,119,255),I(101,115,140,255),I(124,148,161,255),I(160,185,186,255),I(192,209,204,255)],SWEETIE_16:[I(26,28,44,255),I(93,39,93,255),I(177,62,83,255),I(239,125,87,255),I(255,205,117,255),I(167,240,112,255),I(56,183,100,255),I(37,113,121,255),I(41,54,111,255),I(59,93,201,255),I(65,166,246,255),I(115,239,247,255),I(244,244,244,255),I(148,176,194,255),I(86,108,134,255),I(51,60,87,255)],VINIK24:[I(0,0,0,255),I(111,103,118,255),I(154,154,151,255),I(197,204,184,255),I(139,85,128,255),I(195,136,144,255),I(165,147,165,255),I(102,96,146,255),I(154,79,80,255),I(194,141,117,255),I(124,161,192,255),I(65,106,163,255),I(141,98,104,255),I(190,149,92,255),I(104,172,169,255),I(56,112,128,255),I(110,105,98,255),I(147,161,103,255),I(110,170,120,255),I(85,112,100,255),I(157,159,127,255),I(126,158,153,255),I(93,104,114,255),I(67,52,85,255)],ZUGHY_32:[I(71,45,60,255),I(94,54,67,255),I(122,68,74,255),I(160,91,83,255),I(191,121,88,255),I(238,161,96,255),I(244,204,161,255),I(182,213,60,255),I(113,170,52,255),I(57,123,68,255),I(60,89,86,255),I(48,44,46,255),I(90,83,83,255),I(125,112,113,255),I(160,147,142,255),I(207,198,184,255),I(223,246,245,255),I(138,235,241,255),I(40,204,223,255),I(57,120,168,255),I(57,71,120,255),I(57,49,75,255),I(86,64,100,255),I(142,71,140,255),I(205,96,147,255),I(255,174,182,255),I(244,180,27,255),I(244,126,27,255),I(230,72,46,255),I(169,59,59,255),I(130,112,148,255),I(79,84,107,255)],AMMO_8:[I(4,12,6,255),I(17,35,24,255),I(30,58,41,255),I(48,93,66,255),I(77,128,97,255),I(137,162,87,255),I(190,220,127,255),I(238,255,204,255)],BERRY_NEBULA:[I(108,237,237,255),I(108,185,201,255),I(109,133,165,255),I(110,81,129,255),I(111,29,92,255),I(79,20,70,255),I(46,10,48,255),I(13,0,26,255)],BLOODMOON21:[I(19,3,16,255),I(29,5,24,255),I(39,7,33,255),I(60,9,33,255),I(82,11,32,255),I(125,15,31,255),I(168,20,29,255),I(211,24,28,255),I(255,37,43,255)],CURIOSITIES:[I(70,66,94,255),I(21,120,140,255),I(0,185,190,255),I(255,238,204,255),I(255,176,163,255),I(255,105,115,255)],DEMICHROME:[I(33,30,32,255),I(85,85,104,255),I(160,160,139,255),I(233,239,236,255)],DREAMSCAPE8:[I(201,204,161,255),I(202,160,90,255),I(174,106,71,255),I(139,64,73,255),I(84,51,68,255),I(81,82,98,255),I(99,120,125,255),I(142,160,145,255)],FUNKYFUTURE_8:[I(43,15,84,255),I(171,31,101,255),I(255,79,105,255),I(255,247,248,255),I(255,129,66,255),I(255,218,69,255),I(51,104,220,255),I(73,231,236,255)],HOLLOW:[I(15,15,27,255),I(86,90,117,255),I(198,183,190,255),I(250,251,246,255)],ICE_CREAM_GB:[I(124,63,88,255),I(235,107,111,255),I(249,168,117,255),I(255,246,211,255)],KIROKAZE_GAMEBOY:[I(51,44,80,255),I(70,135,143,255),I(148,227,68,255),I(226,243,228,255)],MIDNIGHT_ABLAZE:[I(255,130,116,255),I(213,60,106,255),I(124,24,60,255),I(70,14,43,255),I(49,5,30,255),I(31,5,16,255),I(19,2,8,255)],MIST_GB:[I(45,27,0,255),I(30,96,110,255),I(90,185,168,255),I(196,240,194,255)],MONITOR_GLOW:[I(34,35,35,255),I(240,246,240,255)],NYX8:[I(8,20,30,255),I(15,42,63,255),I(32,57,79,255),I(246,214,189,255),I(195,163,138,255),I(153,117,119,255),I(129,98,113,255),I(78,73,95,255)],OIL_6:[I(251,245,239,255),I(242,211,171,255),I(198,159,165,255),I(139,109,156,255),I(73,77,126,255),I(39,39,68,255)],POLLEN8:[I(115,70,76,255),I(171,86,117,255),I(238,106,124,255),I(255,167,165,255),I(255,224,126,255),I(255,231,214,255),I(114,220,187,255),I(52,172,186,255)],RUST_GOLD_8:[I(246,205,38,255),I(172,107,38,255),I(86,50,38,255),I(51,28,23,255),I(187,127,87,255),I(114,89,86,255),I(57,57,57,255),I(32,32,32,255)],SLSO8:[I(13,43,69,255),I(32,60,86,255),I(84,78,104,255),I(141,105,122,255),I(208,129,89,255),I(255,170,94,255),I(255,212,163,255),I(255,236,214,255)],TWILIGHT_5:[I(251,187,173,255),I(238,134,149,255),I(74,122,150,255),I(51,63,88,255),I(41,40,49,255)],WAVERATOR:[I(12,13,20,255),I(24,28,40,255),I(35,49,61,255),I(51,80,93,255),I(78,127,125,255),I(83,167,136,255),I(112,211,139,255),I(203,255,216,255)],WPLACE_SIMPLE:ad,WPLACE_COMPLETE:[...ad,I(170,170,170,255),I(170,170,170,255),I(165,14,30,255),I(250,128,114,255),I(228,92,26,255),I(156,132,49,255),I(197,173,49,255),I(232,212,95,255),I(74,107,58,255),I(90,148,74,255),I(132,197,115,255),I(15,121,159,255),I(187,250,242,255),I(125,199,255,255),I(77,49,184,255),I(74,66,132,255),I(122,113,196,255),I(181,174,241,255),I(155,82,73,255),I(209,128,120,255),I(250,182,164,255),I(219,164,99,255),I(123,99,82,255),I(156,132,107,255),I(214,181,148,255),I(209,128,81,255),I(255,197,165,255),I(109,100,63,255),I(148,140,107,255),I(205,197,158,255),I(51,57,65,255),I(109,117,141,255),I(179,185,209,255)],EMPTY:[]};for(let[e,{colors:t}]of Object.entries(id))Object.defineProperty(od,e,{value:t,enumerable:!1});const sd={palette:{type:`COLOR_ARRAY`,default:od.CGA},colorDistanceAlgorithm:ac},cd={colors:sd.palette.default,colorDistanceAlgorithm:sd.colorDistanceAlgorithm.default},ld={name:`User/Adaptive`,getColor:(e,t=cd)=>{let{colors:n}=t,r=t.colorDistanceAlgorithm||cd.colorDistanceAlgorithm;if(!n)return e;if(r===`LAB`&&t._wasmAcceleration)return n[lr(e,n)];let i=null,a=0;return n.forEach(t=>{let n=ea(t,e,r);(i===null||n<a)&&(i=t,a=n)}),i||e},options:cd,optionTypes:sd,defaults:cd},ud=[{name:`Nearest`,palette:rd},{name:`User/Adaptive`,palette:ld}],dd=e=>{let t=typeof e?.name==`string`?e.name:``,n=typeof e?.options==`object`&&e.options!=null?e.options:{},r=ud.find(e=>e.palette.name===t);return{...r?r.palette:ud[0].palette,options:n}},fd=/* @__PURE__ */ `level.bass.mid.treble.pulse.beat.bpm.beatHold.onset.spectralCentroid.spectralFlux.bandRatio.stereoWidth.stereoBalance.zeroCrossing.subKick.bassEnvelope.midEnvelope.trebleEnvelope.peakDecay.roughness.harmonic.percussive.tempoPhase.barPhase.barBeat.beatConfidence.macro1.macro2.macro3.macro4`.split(`.`),pd={type:tc,default:rd,desc:`Optional output palette`},md=`
uniform sampler2D u_flow;
/** Twice the angle of the contour in rg, and how clear it is in b. */
vec4 flowAt(vec2 p) { vec2 uv = clamp(p / u_res, 0.0, 1.0); return texture(u_flow, vec2(uv.x, 1.0 - uv.y)); }
/** Its angle, which jumps by half a turn only across the usual direction, where few strokes lie. */
float heading(vec2 p) { vec2 t = flowAt(p).rg * 2.0 - 1.0; return 0.5 * atan(t.x, -t.y + 1e-5) - 0.25 * PI; }
`,hd=(e,t)=>{let n=[`number`,`string`,`boolean`].includes(typeof e)&&e!==``?Number(e):NaN;return Number.isFinite(n)?n:Number(t)||0},gd=({name:e,description:t,optionTypes:n,shader:r,animated:i=!1,clock:a=!1,smooth:o=!1,flow:s=!1,shape:c=!1,table:l,finish:u})=>{let d={...n,palette:pd},f=Object.fromEntries(Object.entries(d).map(([e,t])=>[e,t.default]));f.palette={...pd.default,options:{levels:256}};let p=Object.entries(n).filter(([,{type:e}])=>[gs,ms,hs,nc].includes(e)),m=a?[`beats`,`bar`,...fd]:[],h=`#version 300 es
precision highp float;
in vec2 v_uv; out vec4 fragColor;
uniform sampler2D u_source; uniform vec2 u_res; uniform float u_time;
${p.map(([e,{type:t}])=>`uniform ${t===`COLOR`?`vec3`:`float`} u_${e};`).join(`
`)}
${m.map(e=>`uniform float u_`+e+`;`).join(`
`)}

const float PI = 3.14159265;
/** The alpha of what is shown. A shader sets it when it shows another place than p. */
float seen = -1.0;
float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec4 raw(vec2 p) { vec2 uv = clamp(p / u_res, 0.0, 1.0); return texture(u_source, vec2(uv.x, 1.0 - uv.y)); }
/** The color of the picture. What is cut out has the colors next to it. */
vec3 src(vec2 p) { return raw(p).rgb; }
/** The average of a square around a point. */
vec3 area(vec2 p, float size) {
  vec3 sum = vec3(0.0);
  float coverage=0.0;
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) {
    vec4 sampleColor=raw(p + (vec2(x, y) - 1.5) * size * 0.25);
    sum+=sampleColor.rgb*sampleColor.a;
    coverage+=sampleColor.a;
  }
  return sum/max(coverage,1e-6);
}
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
vec2 hash2(vec2 p) { return vec2(hash(p), hash(p + 57.31)); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  return 0.53 * noise(p) + 0.27 * noise(p * 2.03 + 7.1) + 0.2 * noise(p * 4.01 + 3.7);
}
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
/** 1 inside, 0 outside, with an edge one pixel wide. */
float inside(float d) { return clamp(0.5 - d, 0.0, 1.0); }

${s?md:l?`uniform sampler2D u_flow;`:``}${c?`
uniform sampler2D u_shape;
uniform float u_hasShape;
/** How near a place is, from 0 to 1. */
float nearAt(vec2 p) {
  if (u_hasShape < 0.5) return lum(src(p));
  vec2 uv = clamp(p / u_res, 0.0, 1.0);
  return texture(u_shape, vec2(uv.x, 1.0 - uv.y)).r;
}
/** Where the surface faces: x to the right, y down and z toward us. */
vec3 normalAt(vec2 p, float size, float strength) {
  vec2 slope = vec2(0.0);
  float all_ = 0.0;
  for (int i = 0; i < 16; i++) {
    float r = size * sqrt((float(i) + 0.5) / 16.0), a = float(i) * 2.39996;
    vec2 d = vec2(cos(a), sin(a)) * r;
    float rise = nearAt(p + d) - nearAt(p - d);
    // One thing in front of another is a step, not a steep slope.
    rise /= 1.0 + abs(rise) * 14.0;
    slope += d * rise; all_ += 2.0 * r * r * 0.5;
  }
  return normalize(vec3(-slope / all_ * strength * min(u_res.x, u_res.y), 1.0));
}
`:``}`,g=e=>`${h}
float high = 0.0;
${e}
void main() {
  vec2 p = vec2(v_uv.x, 1.0 - v_uv.y) * u_res;
  vec3 c = shade(p);
  fragColor = vec4(clamp(c, 0.0, 1.0), ${u?`clamp(high, 0.0, 1.0)`:`seen < 0.0 ? raw(p).a : seen`});
}`,_=typeof r==`string`?g(r):``,v=``,y=``,b=s?`${h.replace(md,``)}
void main() {
  vec2 p = vec2(v_uv.x, 1.0 - v_uv.y) * u_res;
  float s = max(2.0, min(u_res.x, u_res.y) / 180.0);
  // Where nothing gives a clear direction, strokes run diagonally. That also keeps the noise
  // of a video from turning them.
  vec2 tensor = vec2(0.0, -0.03);
  float all_ = 0.0;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 q = p + vec2(i, j) * s;
    vec2 g = vec2(lum(src(q + vec2(s * 0.5, 0.0))) - lum(src(q - vec2(s * 0.5, 0.0))),
                  lum(src(q + vec2(0.0, s * 0.5))) - lum(src(q - vec2(0.0, s * 0.5))));
    float w = exp(-0.2 * float(i * i + j * j));
    // Turned by 90 degrees, from the slope to the contour.
    tensor += vec2(g.y * g.y - g.x * g.x, -2.0 * g.x * g.y) * w;
    all_ += dot(g, g) * w;
  }
  fragColor = vec4(normalize(tensor + vec2(1e-7, 0.0)) * 0.5 + 0.5, clamp(sqrt(all_) * 2.0, 0.0, 1.0), 1.0);
}`:void 0,x=u&&`${h}
uniform sampler2D u_painted;
vec4 painted(vec2 p) { vec2 uv = clamp(p / u_res, 0.0, 1.0); return texture(u_painted, vec2(uv.x, 1.0 - uv.y)); }
${u}
void main() {
  vec2 p = vec2(v_uv.x, 1.0 - v_uv.y) * u_res;
  vec3 c = finish(p);
  fragColor = vec4(clamp(c, 0.0, 1.0), seen < 0.0 ? raw(p).a : seen);
}`;return{name:e,func:(t,n=f)=>{let i={...f,...n},{width:h,height:S}=t,C=(d.surface?.options)?.some(({value:e})=>e===i.surface)?i.surface:d.surface?.default,w=c&&C!==mc.BRIGHTNESS;if(typeof r==`function`){let e=String(n.shader??f.shader);y&&v===e||(y=g(r(e)),v=e)}let T=nl({io:n[gc],source:t,width:h,height:S,key:e,fragmentShader:_||y,variable:typeof r==`function`,flowShader:b,table:l?.(t,i),fill:!0,shape:w,finishShader:x,smooth:o||typeof r==`function`||s||w||!!u,uniformNames:[`u_time`,...m.map(e=>`u_`+e),...p.map(([e])=>`u_${e}`)],setUniforms:(e,t)=>{let r=hd(i.speed,d.speed?.default),o=(i._frameIndex??0)*.04;if(e.uniform1f(t.u_time??null,a?hd(n._seconds,o):o*r),a){let r=n._signals,i=hd(n._beats,o*2);e.uniform1f(t.u_beats??null,i),e.uniform1f(t.u_bar??null,hd(n._bar,1+Math.floor(i/4)));for(let n of fd)e.uniform1f(t[`u_`+n]??null,hd(r?.[n],0))}for(let[n,r]of p){let a=i[n],o=t[`u_${n}`]??null;if(r.type===`COLOR`){let[t,n,i]=Array.isArray(a)&&a.slice(0,3).every(Number.isFinite)&&a.length>2?a:r.default;e.uniform3f(o,t/255,n/255,i/255)}else if(r.type===`ENUM`){let t=r.options,n=e=>t.findIndex(t=>t.value===e),i=n(a);e.uniform1f(o,i<0?Math.max(0,n(r.default)):i)}else e.uniform1f(o,hd(a,r.default))}}});if(!T)return t;let E=ml(i.palette);return oi(e,`WebGL2`,E?``:`palettePass`),E?T:_l(T,h,S,i.palette)??T},optionTypes:d,options:f,defaults:f,description:t,spatialPass:typeof r==`string`&&!/\bseen\b/.test(r)&&!c&&!l&&!s&&!u&&!a,requiresGL:!0,...i&&{temporal:!0,autoAnimate:!0,autoAnimateFps:24}}};function _d(e){return e}const ef=(e,t,n,r,i=!1)=>{if(typeof e!=`number`||!Number.isFinite(e))return t;let a=Math.max(n,Math.min(r,e));return i?Math.round(a):a},tf=(e,t)=>typeof e==`boolean`?e:t,nf=(e,t)=>!Array.isArray(e)||e.length<3?[...t]:[0,1,2].map(n=>ef(e[n],t[n],0,255,!0)),rf=(e,t,n)=>t.includes(e)?e:n,af=(e,t)=>{if(typeof e!=`object`||!e||typeof e.getColor!=`function`)return t;let n=typeof t.options==`object`&&t.options!==null?t.options:{},r=typeof e.options==`object`&&e.options!==null?e.options:{},i={...n,...r};return`levels`in n&&(i.levels=ef(r.levels,Number(n.levels),1,256,!0)),{...t,...e,options:i}},of=e=>{let t=1;for(;t<e;)t*=2;return t},sf=e=>{let t=0;for(;1<<t<e;)t++;return t},cf=`
void paddedSource(float x, float size, float padded, out float near, out float far, out float blend) {
  near = x; far = x; blend = 0.0;
  if (x < size) return;
  near = 2.0 * size - 1.0 - x;
  far = padded - 1.0 - x;
  blend = smoothstep(0.0, 1.0, (x - size + 0.5) / (padded - size));
}
`,lf=`
vec3 recolour(vec3 src, float lum) {
  float inLum = dot(src, vec3(0.2126, 0.7152, 0.0722));
  float outLum = clamp(lum, 0.0, 1.0);
  float gain = min(outLum / max(inLum, 1e-4), 4.0);
  vec3 rgb = src * gain + (outLum - inLum * gain);
  float peak = max(rgb.r, max(rgb.g, rgb.b));
  if (peak > 1.0) rgb = mix(vec3(outLum), rgb, (1.0 - outLum) / (peak - outLum));
  return clamp(rgb, 0.0, 1.0);
}
`,uf=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_srcRes;
uniform vec2  u_padRes;
${cf}
float lumAt(float x, float y) {
  vec3 c = texelFetch(u_source, ivec2(x, u_srcRes.y - 1.0 - y), 0).rgb;
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}

void main() {
  vec2 p = floor(gl_FragCoord.xy);
  float x0, x1, bx, y0, y1, by;
  paddedSource(p.x, u_srcRes.x, u_padRes.x, x0, x1, bx);
  paddedSource(p.y, u_srcRes.y, u_padRes.y, y0, y1, by);
  float lum = lumAt(x0, y0);
  if (bx > 0.0) lum = mix(lum, lumAt(x1, y0), bx);
  if (by > 0.0) {
    float below = lumAt(x0, y1);
    if (bx > 0.0) below = mix(below, lumAt(x1, y1), bx);
    lum = mix(lum, below, by);
  }
  fragColor = vec4(lum, 0.0, 0.0, 1.0);
}
`,df=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_fft;        // RG = complex luminance after IFFT stages
uniform sampler2D u_source;
uniform vec2  u_srcRes;
uniform float u_invN;
${lf}
void main() {
  // The picture is in the top-left corner of the padded texture, whose row 0 is
  // the top; the source and the canvas have row 0 at the bottom.
  ivec2 p = ivec2(gl_FragCoord.xy);
  float lum = texelFetch(u_fft, ivec2(p.x, int(u_srcRes.y) - 1 - p.y), 0).r * u_invN;
  vec4 src = texelFetch(u_source, p, 0);
  fragColor = vec4(recolour(src.rgb, lum), src.a);
}
`;let ff=null;const pf=(e,t=H)=>{let n=[],r=(r,i)=>{let a=t(e,r,i);return n.push(a),a};try{return{extract:r(uf,[`u_source`,`u_srcRes`,`u_padRes`]),bitrev:r(`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_res;
uniform int   u_axis;   // 0 rows, 1 cols
uniform int   u_logN;

int bitReverse(int v, int bits) {
  int r = 0;
  for (int b = 0; b < 16; b++) {
    if (b >= bits) break;
    if ((v & (1 << b)) != 0) r = r | (1 << (bits - 1 - b));
  }
  return r;
}

void main() {
  vec2 px = v_uv * u_res;
  int x = int(floor(px.x));
  int y = int(floor(px.y));
  if (u_axis == 0) x = bitReverse(x, u_logN);
  else             y = bitReverse(y, u_logN);
  fragColor = texelFetch(u_input, ivec2(x, y), 0);
}
`,[`u_input`,`u_res`,`u_axis`,`u_logN`]),butterfly:r(`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_res;
uniform int   u_axis;
uniform int   u_m;
uniform int   u_halfM;
uniform float u_sign;

vec2 cmul(vec2 a, vec2 b) {
  return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x);
}

void main() {
  vec2 px = v_uv * u_res;
  int x = int(floor(px.x));
  int y = int(floor(px.y));
  int k = u_axis == 0 ? x : y;

  int grp = k / u_m;
  int pos = k - grp * u_m;
  bool topHalf = pos < u_halfM;
  int j = topHalf ? pos : pos - u_halfM;
  float angle = u_sign * 2.0 * 3.14159265 * float(j) / float(u_m);
  vec2 w = vec2(cos(angle), sin(angle));

  ivec2 kIdx, pIdx;
  if (u_axis == 0) {
    if (topHalf) { kIdx = ivec2(k, y); pIdx = ivec2(k + u_halfM, y); }
    else         { kIdx = ivec2(k - u_halfM, y); pIdx = ivec2(k, y); }
  } else {
    if (topHalf) { kIdx = ivec2(x, k); pIdx = ivec2(x, k + u_halfM); }
    else         { kIdx = ivec2(x, k - u_halfM); pIdx = ivec2(x, k); }
  }

  vec2 a = texelFetch(u_input, kIdx, 0).rg;
  vec2 b = texelFetch(u_input, pIdx, 0).rg;
  vec2 result = topHalf ? a + cmul(w, b) : a - cmul(w, b);
  fragColor = vec4(result, 0.0, 1.0);
}
`,[`u_input`,`u_res`,`u_axis`,`u_m`,`u_halfM`,`u_sign`]),finalise:r(df,[`u_fft`,`u_source`,`u_srcRes`,`u_invN`])}}catch(t){for(let t of n)try{e.deleteProgram(t.prog)}catch{}throw t}},mf=e=>ff||=pf(e);let hf=null;const gf={},_f=(e,t,n)=>{if(t)try{e.deleteTexture(t)}catch{}if(n)try{e.deleteFramebuffer(n)}catch{}},ep=e=>{let t=gf[e],n=B()?.gl;t&&n&&(delete gf[e],_f(n,t.tex,t.fbo))},tp=(e,t,n,r,i=`rgba32f`)=>{let a=gf[t];if(a&&a.w===n&&a.h===r&&a.format===i)return a;a&&(delete gf[t],_f(e,a.tex,a.fbo));let o=null,s=null;try{if(o=e.createTexture(),s=e.createFramebuffer(),!o||!s)return _f(e,o,s),null;e.bindTexture(e.TEXTURE_2D,o),i===`rg32f`?e.texImage2D(e.TEXTURE_2D,0,e.RG32F,n,r,0,e.RG,e.FLOAT,null):i===`rgba16f`?e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,n,r,0,e.RGBA,e.HALF_FLOAT,null):e.texImage2D(e.TEXTURE_2D,0,e.RGBA32F,n,r,0,e.RGBA,e.FLOAT,null);let a=i===`rgba16f`?e.LINEAR:e.NEAREST;if(e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,a),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,a),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,s),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,o,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)return _f(e,o,s),null;let c={tex:o,fbo:s,w:n,h:r,format:i};return gf[t]=c,c}catch(t){throw _f(e,o,s),t}};let np=null;const rp=()=>{let e=B();return e?np===null?np=!!e.gl.getExtension(`EXT_color_buffer_float`):np:!1},ip=(e,t,n)=>{let r=tp(e,`fft2d:ping`,t,n,`rg32f`),i=tp(e,`fft2d:pong`,t,n,`rg32f`);return r&&i?{a:r,b:i}:null},ap=(e,t,n)=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,n),e.uniform1i(t.uniforms.u_input,0)},op=e=>{let t=[],n=e;for(;n>0;){let e=n===4||n===2?2:Math.min(3,n);t.push(1<<e),n-=e}return t},sp=(e,t,n,r,i,a)=>{let o=(e=>hf??=H(e,`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
out vec4 fragColor;

uniform sampler2D u_input;
uniform int   u_axis;    // 0 rows, 1 cols
uniform int   u_n;
uniform int   u_ns;
uniform int   u_radix;
uniform float u_sign;

vec2 cmul(vec2 a, vec2 b) {
  return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x);
}

void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  int k = u_axis == 0 ? p.x : p.y;
  int span = u_ns * u_radix;
  int j = k % span;
  int base = (k / span) * u_ns + j % u_ns;
  ivec2 at = u_axis == 0 ? ivec2(base, p.y) : ivec2(p.x, base);
  ivec2 stride = u_axis == 0 ? ivec2(u_n / u_radix, 0) : ivec2(0, u_n / u_radix);
  float angle = u_sign * 6.283185307179586 * float(j) / float(span);
  vec2 w = vec2(cos(angle), sin(angle));
  vec2 power = w;
  vec2 sum = texelFetch(u_input, at, 0).rg;
  for (int r = 1; r < 8; r++) {
    if (r >= u_radix) break;
    at += stride;
    sum += cmul(texelFetch(u_input, at, 0).rg, power);
    power = cmul(power, w);
  }
  fragColor = vec4(sum, 0.0, 1.0);
}
`,[`u_input`,`u_axis`,`u_n`,`u_ns`,`u_radix`,`u_sign`]))(e),s=U(e),c=n===0?t.dst.w:t.dst.h,l=1;for(let u of op(sf(c))){let d=l*u===c,{src:f,dst:p,spare:m}=t;K(e,p,d?i:p.w,n===0||d?a:p.h,o,()=>{ap(e,o,f.tex),e.uniform1i(o.uniforms.u_axis,n),e.uniform1i(o.uniforms.u_n,c),e.uniform1i(o.uniforms.u_ns,l),e.uniform1i(o.uniforms.u_radix,u),e.uniform1f(o.uniforms.u_sign,r)},s),t.src=p,t.dst=m,t.spare=p,l*=u}},cp=(e,t,n,r,i)=>{let{extract:a}=mf(e);K(e,t,t.w,t.h,a,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,n.tex),e.uniform1i(a.uniforms.u_source,0),e.uniform2f(a.uniforms.u_srcRes,r,i),e.uniform2f(a.uniforms.u_padRes,t.w,t.h)},U(e))},lp=(e,t,n,r)=>{if(!rp())return null;let i=of(n),a=of(r),o=ip(e,i,a);if(!o)return null;cp(e,o.a,t,n,r);let s=fp(e,o.a,i,a);return s?{tex:s.tex,fbo:s.fbo,paddedW:i,paddedH:a,srcW:n,srcH:r,logW:sf(i),logH:sf(a)}:null},up=(e,t,n,r,i=n,a=r)=>{if(!rp())return null;let o=ip(e,n,r);if(!o)return null;let{a:s,b:c}=o,l=t.tex===s.tex?c:s,u={src:t,dst:l,spare:l===s?c:s};return sp(e,u,1,1,n,a),sp(e,u,0,1,i,a),dp(e,u,s,t)},dp=(e,t,n,r)=>t.src===r?(n.fbo!==r.fbo&&(e.bindFramebuffer(e.READ_FRAMEBUFFER,r.fbo),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,n.fbo),e.blitFramebuffer(0,0,n.w,n.h,0,0,n.w,n.h,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.FRAMEBUFFER,null)),n):t.src,fp=(e,t,n,r)=>{if(!rp())return null;let i=ip(e,n,r);if(!i)return null;let{a,b:o}=i,s=t.tex===a.tex?o:a,c={src:t,dst:s,spare:s===a?o:a};return sp(e,c,0,-1,n,r),sp(e,c,1,-1,n,r),dp(e,c,a,t)},pp=(e,t,n,r,i)=>{if(!rp())return null;let{bitrev:a,butterfly:o}=mf(e),s=U(e),c=of(n),l=of(r),u=sf(c),d=sf(l),f=ip(e,c,l);if(!f)return null;cp(e,f.a,t,n,r);let p=f.a,m=f.b,h=(t,n)=>{K(e,m,c,l,t,()=>{ap(e,t,p.tex),e.uniform2f(t.uniforms.u_res,c,l),n()},s),[p,m]=[m,p]};for(let t=1;t<=Math.min(i,u+d);t++){let n=t<=u?0:1,r=n===0?t:t-u;r===1&&h(a,()=>{e.uniform1i(a.uniforms.u_axis,n),e.uniform1i(a.uniforms.u_logN,n===0?u:d)}),h(o,()=>{e.uniform1i(o.uniforms.u_axis,n),e.uniform1i(o.uniforms.u_m,1<<r),e.uniform1i(o.uniforms.u_halfM,1<<r-1),e.uniform1f(o.uniforms.u_sign,-1)})}return{tex:p.tex,fbo:p.fbo,paddedW:c,paddedH:l,srcW:n,srcH:r,logW:u,logH:d}},mp=(e,t)=>sf(e)+sf(t),hp=(e,t,n,r,i,a,o,s,c)=>{let l=mf(e),u=U(e),d=1/(a*o);K(e,null,s,c,l.finalise,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,t.tex),e.uniform1i(l.finalise.uniforms.u_fft,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,n.tex),e.uniform1i(l.finalise.uniforms.u_source,1),e.uniform2f(l.finalise.uniforms.u_srcRes,r,i),e.uniform1f(l.finalise.uniforms.u_invN,d)},u)};d(()=>{np=null;for(let e in gf)delete gf[e]});const gp=/* @__PURE__ */ new Uint32Array(2048),_p=/* @__PURE__ */ new Uint32Array(2048);let em=/* @__PURE__ */ new Uint32Array,tm=/* @__PURE__ */ new Uint32Array,nm=/* @__PURE__ */ new Uint32Array;const rm=e=>{em.length>=e||(em=new Uint32Array(e),tm=new Uint32Array(e),nm=new Uint32Array(e))},im=(e,t,n,r)=>{let i=1/0,a=-1/0;for(let o=t;o<n;o+=1){let t=r[e[o]];t<i&&(i=t),t>a&&(a=t)}if(!(a>i))return;let o=n-t,s=o<256?6:o<4096?8:11,c=(1<<s)-1,l=((1<<s*2)-1)/(a-i);gp.fill(0,0,c+1),_p.fill(0,0,c+1);for(let n=0;n<o;n+=1){let a=(r[e[t+n]]-i)*l|0;em[n]=a,gp[a&c]+=1,_p[a>>>s]+=1}for(let e=0,t=0,n=0;e<=c;e+=1){let r=gp[e];gp[e]=t,t+=r;let i=_p[e];_p[e]=n,n+=i}for(let n=0;n<o;n+=1){let r=gp[em[n]&c]++;nm[r]=e[t+n],tm[r]=em[n]}for(let n=0;n<o;n+=1)e[t+_p[tm[n]>>>s]++]=nm[n]},am=(e,t,n,r)=>{let i=(n-t)*32;for(let a=t+1;a<n;a+=1){let n=e[a],o=r[n],s=a-1;for(;s>=t&&r[e[s]]>o;)e[s+1]=e[s],--s;if(e[s+1]=n,(i-=a-1-s)<0)return!1}return!0},om=(e,t,n,r)=>{let i=n-t;for(let n=1;n<i;n*=2){for(let a=0;a<i;a+=n*2){let o=Math.min(a+n,i),s=Math.min(a+n*2,i),c=a,l=o;for(let n=a;n<s;n+=1){let i=c<o&&(l>=s||r[e[t+c]]<=r[e[t+l]]);nm[n]=e[t+(i?c++:l++)]}}e.set(nm.subarray(0,i),t)}},sm=(e,t,n,r,i=0)=>{if(n-t<2)return;let a=r[i];if(n-t>32&&(rm(n-t),im(e,t,n,a)),am(e,t,n,a)||(rm(n-t),om(e,t,n,a)),!(i+1>=r.length))for(let o=t;o<n;){let t=a[e[o]],s=o+1;for(;s<n&&a[e[s]]===t;)s+=1;sm(e,o,s,r,i+1),o=s}},cm=(e,t,n,r)=>{for(let i=0;i<r;i+=32){let a=Math.min(i+32,r);for(let o=0;o<n;o+=32){let s=Math.min(o+32,n);for(let c=i;c<a;c+=1)for(let i=o;i<s;i+=1)t[i*r+c]=e[c*n+i]}}return t},lm={newDamage:{type:hs,label:`New damage`,options:[{name:`Every video frame`,value:`frame`,desc:`Match the video. On a still, follow the animation.`},{name:`At a set rate`,value:`rate`,desc:`Choose how often the damage changes as the picture moves.`},{name:`Every redraw`,value:`redraw`,desc:`Change each time the picture is drawn, even on the same video frame.`}],default:`frame`,desc:`When to change the damage`,visibleWhen:e=>!e.hold},rate:{type:gs,label:`Rate`,range:[1,60],step:1,default:12,rate:!0,desc:`New patterns per second (fps)`,visibleWhen:e=>!e.hold&&e.newDamage===`rate`}},um={newDamage:lm.newDamage.default,rate:lm.rate.default},dm=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}};function fm(e){if(e.hold)return 0;if(e.newDamage===`rate`){let t=Math.min(60,Math.max(1,Number(e.rate)||um.rate)),n=Number(e._playbackTime??e._mediaTime??performance.now()/1e3);return Math.floor((n+5e-7)*t)}return e.newDamage!==`redraw`&&typeof e._mediaTime==`number`?Math.round(e._mediaTime*1e4):Number(e._frameIndex??0)}function pm(e){let t=Math.imul(fm(e),7919)+31337;return dm(t^Math.imul(Number(e._chainIndex??0),0x9e3779b9))}const mm=/* @__PURE__ */ new Map,hm=(e,t)=>{let n=mm.get(t.key);return n||(n={measure:H(e,`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D u_picture;
uniform ivec2 u_size;
out ivec4 outMeasure;

ivec3 measure(int r, int g, int b) {
${t.glsl}
}

ivec3 at(int x, int y) {
  ivec3 c = ivec3(texelFetch(u_picture, ivec2(clamp(x, 0, u_size.x - 1), y), 0).rgb * 255.0 + 0.5);
  return measure(c.r, c.g, c.b);
}

void main() {
  ivec2 p = ivec2(gl_FragCoord.xy) - ivec2(32, 0);
  ${t.channels===3?`outMeasure = ivec4(at(p.x, p.y), 0);`:`outMeasure = ivec4(at(p.x, p.y).r, at(p.x + 1, p.y).r, at(p.x + 2, p.y).r, at(p.x + 3, p.y).r);`}
}
`,[`u_picture`,`u_size`]),cost:H(e,`#version 300 es
precision highp float;
precision highp int;
precision highp isampler2D;
uniform isampler2D u_current;
uniform isampler2D u_previous;
uniform ivec2 u_size;
uniform ivec2 u_firstBlock;
uniform int u_cell;
uniform int u_stride;
uniform int u_radius;
out uvec4 outSum;

void main() {
  ivec2 texel = ivec2(gl_FragCoord.xy);
  int side = 2 * u_radius + 1;
  ivec2 block = texel / side;
  ivec2 move = texel - block * side - u_radius;
  ivec2 from = (u_firstBlock + block) * u_stride;
  ivec2 to = min(from + u_cell, u_size);
  uint sum = 0u;
  for (int yy = 0; yy < 32; yy++) {
    int y = from.y + yy;
    if (y >= to.y) break;
    int row = clamp(y + move.y, 0, u_size.y - 1);
    for (int xx = 0; xx < 32; xx += ${t.channels===3?1:4}) {
      int x = from.x + xx;
      if (x >= to.x) break;
      ivec4 d = abs(texelFetch(u_current, ivec2(x + 32, y), 0)
        - texelFetch(u_previous, ivec2(x + move.x + 32, row), 0));
      ${t.circular?`d = min(d, ${t.circular} - d);`:``}
      ${t.channels===3?`sum += uint(d.r + d.g + d.b);`:`if (x + 3 >= to.x) d *= ivec4(lessThan(ivec4(x) + ivec4(0, 1, 2, 3), ivec4(to.x)));
      sum += uint(d.r + d.g + d.b + d.a);`}
    }
  }
  outSum = uvec4(sum);
}
`,[`u_current`,`u_previous`,`u_size`,`u_firstBlock`,`u_cell`,`u_stride`,`u_radius`]),least:H(e,`#version 300 es
precision highp float;
precision highp int;
precision highp usampler2D;
uniform usampler2D u_cost;
uniform ivec2 u_firstBlock;
uniform int u_radius;
/** The step, and the sum of the differences as the bits of a uint. */
out ivec4 outVector;

void main() {
  int side = 2 * u_radius + 1;
  ivec2 center = (ivec2(gl_FragCoord.xy) - u_firstBlock) * side + u_radius;
  // Standing still wins a tie, and then the first step in reading order.
  ivec2 best = ivec2(0);
  uint least = texelFetch(u_cost, center, 0).r;
  for (int i = 0; i < 3721; i++) {
    if (i >= side * side || least == 0u) break;
    ivec2 move = ivec2(i % side, i / side) - u_radius;
    uint sum = texelFetch(u_cost, center + move, 0).r;
    if (sum < least) {
      least = sum;
      best = move;
    }
  }
  outVector = ivec4(best, int(least), 0);
}
`,[`u_cost`,`u_firstBlock`,`u_radius`])},mm.set(t.key,n)),n},gm={ivec4:[`RGBA32I`,`RGBA_INTEGER`,`INT`],uint:[`R32UI`,`RED_INTEGER`,`UNSIGNED_INT`]},_m=/* @__PURE__ */ new WeakSet,eh=(e,t,n,r,i)=>{let a=G(e,`${t}:${i}`,n,r);if(_m.has(a))return a;let[o,s,c]=gm[i];return e.bindTexture(e.TEXTURE_2D,a.tex),e.texImage2D(e.TEXTURE_2D,0,e[o],n,r,0,e[s],e[c],null),_m.add(a),a},th=(e,t,n,r,i)=>{let a=G(e,t,r,i);return e.bindTexture(e.TEXTURE_2D,a.tex),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.texSubImage2D(e.TEXTURE_2D,0,0,0,r,i,e.RGBA,e.UNSIGNED_BYTE,n),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),a},nh=({width:e,height:t,cellSize:n,stride:r,radius:i})=>[n,r,i].every(Number.isInteger)&&n>=1&&n<=32&&r>=1&&i>=0&&i<=30&&e>0&&t>0,rh=e=>{if(!nh(e))return null;let t=B();if(!t)return null;let{gl:n}=t,{measure:r,width:i,height:a,cellSize:o,stride:s,radius:c}=e,l=i+64;if(l>n.getParameter(n.MAX_TEXTURE_SIZE))return null;let u=hm(n,r),d=U(n),f=(e,t,r)=>{n.activeTexture(n.TEXTURE0+e),n.bindTexture(n.TEXTURE_2D,t.tex),n.uniform1i(r,e)},[p,m]=[`current`,`previous`].map(t=>{let r=th(n,`motionSearch:picture`,e[t],i,a),o=eh(n,`motionSearch:${t}`,l,a,`ivec4`),{uniforms:s}=u.measure;return K(n,o,l,a,u.measure,()=>{f(0,r,s.u_picture),n.uniform2i(s.u_size,i,a)},d),o}),h=Math.ceil(i/s),g=Math.ceil(a/s),_=2*c+1,v=Math.min(h,Math.floor(2048/_)),y=Math.min(g,Math.floor(2048/_)),b=eh(n,`motionSearch:cost`,v*_,y*_,`uint`),x=eh(n,`motionSearch:field`,h,g,`ivec4`);n.enable(n.SCISSOR_TEST);for(let e=0;e<g;e+=y)for(let t=0;t<h;t+=v){let r=Math.min(v,h-t),l=Math.min(y,g-e);n.scissor(0,0,r*_,l*_),K(n,b,b.w,b.h,u.cost,()=>{let{uniforms:r}=u.cost;f(0,p,r.u_current),f(1,m,r.u_previous),n.uniform2i(r.u_size,i,a),n.uniform2i(r.u_firstBlock,t,e),n.uniform1i(r.u_cell,o),n.uniform1i(r.u_stride,s),n.uniform1i(r.u_radius,c)},d),n.scissor(t,e,r,l),K(n,x,h,g,u.least,()=>{let{uniforms:r}=u.least;f(0,b,r.u_cost),n.uniform2i(r.u_firstBlock,t,e),n.uniform1i(r.u_radius,c)},d)}return n.disable(n.SCISSOR_TEST),x},ih=e=>{let t=B();if(!t)return null;let{gl:n}=t,r=new Int32Array(e.w*e.h*4);return n.bindFramebuffer(n.FRAMEBUFFER,e.fbo),n.readPixels(0,0,e.w,e.h,n.RGBA_INTEGER,n.INT,r),n.bindFramebuffer(n.FRAMEBUFFER,null),n.isContextLost()?null:r},J=4096,Y=(e,t,n,r,i=0)=>({key:e,scale:t,glsl:n,value:r,circular:i,channels:1}),ah=`  int high = max(r, max(g, b));
  int low = min(r, min(g, b));
  int range = high - low;
`,oh={RGB:{...Y(`RGB`,1,`  return ivec3(r, g, b);`,()=>0),channels:3},RED:Y(`RED`,1,`  return ivec3(r);`,e=>e),GREEN:Y(`GREEN`,1,`  return ivec3(g);`,(e,t)=>t),BLUE:Y(`BLUE`,1,`  return ivec3(b);`,(e,t,n)=>n),LUMA:Y(`LUMA`,1e4,`  return ivec3(2126 * r + 7152 * g + 722 * b);`,(e,t,n)=>2126*e+7152*t+722*n),HUE:Y(`HUE`,J,`${ah}  if (range == 0) return ivec3(0);
  int turn = high == r ? g - b + (g < b ? 6 * range : 0)
    : high == g ? b - r + 2 * range
    : r - g + 4 * range;
  return ivec3(${60*J} * turn / range);`,(e,t,n)=>{let r=Math.max(e,t,n),i=r-Math.min(e,t,n);if(i===0)return 0;let a=r===e?t-n+(t<n?6*i:0):r===t?n-e+2*i:e-t+4*i;return Math.floor(60*J*a/i)},360*J),HSV_SATURATION:Y(`HSV_SATURATION`,J,`${ah}  return ivec3(high == 0 ? 0 : ${255*J} * range / high);`,(e,t,n)=>{let r=Math.max(e,t,n);return r===0?0:Math.floor(255*J*(r-Math.min(e,t,n))/r)}),VALUE:Y(`VALUE`,1,`  return ivec3(max(r, max(g, b)));`,(e,t,n)=>Math.max(e,t,n)),HSL_SATURATION:Y(`HSL_SATURATION`,J,`${ah}  if (range == 0) return ivec3(0);
  return ivec3(${255*J} * range / (255 - abs(high + low - 255)));`,(e,t,n)=>{let r=Math.max(e,t,n),i=Math.min(e,t,n);return r===i?0:Math.floor(255*J*(r-i)/(255-Math.abs(r+i-255)))}),LIGHTNESS:Y(`LIGHTNESS`,2,`${ah}  return ivec3(high + low);`,(e,t,n)=>Math.max(e,t,n)+Math.min(e,t,n))},sh=e=>oh[e].scale,ch=e=>rh({...e,measure:oh[e.mode],stride:e.stride??e.cellSize,radius:e.searchRadius}),lh=({current:e,previous:t,mode:n})=>{let{value:r,scale:i,circular:a,channels:o}=oh[n];if(o===3)return{currentScalar:null,previousScalar:null,circularRange:0};let s=e=>{let t=new Float32Array(e.length/4);for(let n=0,i=0;n<t.length;n+=1,i+=4)t[n]=r(e[i],e[i+1],e[i+2]);return t};return{currentScalar:s(e),previousScalar:s(t),circularRange:a,scale:i}},uh=(e,t,n=!0)=>{let{current:r,previous:i,width:a,height:o,cellSize:s,searchRadius:c,mode:l}=e,u=e.stride??s,d=[],f=n?ch(e):null,p=f&&ih(f);if(p){let{scale:e,channels:n}=oh[l],r=0;for(let i=0;i<o;i+=u)for(let l=0;l<a;l+=u,r+=4){let u=Math.min(s,a-l)*Math.min(s,o-i)*n,f=(p[r+2]>>>0)/u/e;d.push(A(p[r],p[r+1],f,c,t))}return{vectors:d,onGPU:!0}}let m=lh(e);for(let e=0;e<o;e+=u)for(let n=0;n<a;n+=u)d.push(j(r,i,a,o,n,e,s,c,t,l,m));return{vectors:d,onGPU:!1}},dh=(e,t)=>{let n=Math.max(0,Math.min(192,Math.round(t))),r=t=>t<=n?Math.exp(-(t*t)/(2*Math.max(1e-6,e*e))):0,i=r(0);for(let e=1;e<=n;e++)i+=2*r(e);let a=[];for(let e=1;e<=n;e+=2){let t=r(e),n=r(e+1);t+n>0&&a.push([e+n/(t+n),(t+n)/i])}return{center:r(0)/i,pairs:a}};let fh=null;const ph=(e,t)=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR)},mh=(e,t,n,r,i,a,o,s,c=Math.ceil(s*3))=>{fh??=H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_axis;               // one texel along the blur
uniform float u_center;             // weight of the middle texel
uniform int   u_pairs;
uniform vec2  u_kernel[96]; // offset in texels, weight
void main() {
  vec4 sum = texture(u_input, v_uv) * u_center;
  for (int i = 0; i < u_pairs; i++) {
    vec2 offset = u_axis * u_kernel[i].x;
    sum += (texture(u_input, v_uv + offset) + texture(u_input, v_uv - offset)) * u_kernel[i].y;
  }
  fragColor = sum;
}
`,[`u_input`,`u_axis`,`u_center`,`u_pairs`,`u_kernel[0]`]);let{prog:l,uniforms:u}=fh,{center:d,pairs:f}=dh(s,c),p=new Float32Array(f.flat()),m=(n,r,i,s)=>K(e,r,a,o,{prog:l,uniforms:u},()=>{ph(e,n.tex),e.uniform1i(u.u_input,0),e.uniform2f(u.u_axis,i,s),e.uniform1f(u.u_center,d),e.uniform1i(u.u_pairs,f.length),p.length>0&&e.uniform2fv(u[`u_kernel[0]`],p)},t);m(n,r,1/a,0),m(r,i,0,1/o)},hh=(e,t,n)=>{let r=new Float32Array(t*n);for(let i=0;i<n;i++)for(let n=0;n<t;n++){let a=ia(n,i,t);r[i*t+n]=.2126*e[a]+.7152*e[a+1]+.0722*e[a+2]}return r},gh=(e,t,n)=>{let r=new Float32Array(t*n),i=new Float32Array(t*n);for(let a=1;a<n-1;a++)for(let n=1;n<t-1;n++){let o=e[(a-1)*t+(n-1)],s=e[(a-1)*t+n],c=e[(a-1)*t+(n+1)],l=e[a*t+(n-1)],u=e[a*t+(n+1)],d=e[(a+1)*t+(n-1)],f=e[(a+1)*t+n],p=e[(a+1)*t+(n+1)],m=-o-2*l-d+c+2*u+p,h=-o-2*s-c+d+2*f+p;r[a*t+n]=Math.sqrt(m*m+h*h),i[a*t+n]=Math.atan2(h,m)}return{magnitude:r,direction:i}},_h=(e,t,n,r=1)=>{let i=Math.ceil(t/r)*Math.ceil(n/r),a=Math.max(4,Math.ceil(Math.log2(i*2+1))),o=new Uint32Array(1<<a),s=new Uint32Array(i),c=new Float64Array(i),l=new Uint32Array(i),u=new Uint8Array(i),d=0,f=0;for(let i=0;i<n;i+=r)for(let n=0;n<t;n+=r){let r=(i*t+n)*4,p=e[r+3];if(p===0)continue;let m=e[r]<<16|e[r+1]<<8|e[r+2],h=Math.imul(m,0x9e3779b1)>>>32-a;for(;o[h]>0&&s[o[h]-1]!==m;)h=h+1&o.length-1;o[h]===0&&(s[d]=m,o[h]=++d);let g=o[h]-1;c[g]+=p,l[f]=g,u[f]=p,f+=1}return{colors:s.subarray(0,d),weights:c.subarray(0,d),samples:l.subarray(0,f),sampleAlphas:u.subarray(0,f)}},eg=(e,t,n,r)=>{let i=new Int32Array(t*n*4).fill(-1),a=[],o=(e,t)=>{for(let[n,r]of[[e,t],[t,e]])i[n*2]<0?(i[n*2]=r,a.push(n)):i[n*2+1]=r};for(let i=0;i+1<n;i+=1)for(let n=0;n+1<t;n+=1){let a=i*t+n,s=e[a]>r,c=e[a+1]>r,l=e[a+t+1]>r,u=e[a+t]>r;if(s===c&&c===l&&l===u)continue;let d=a*2,f=a*2+1,p=(a+1)*2+1,m=(a+t)*2;if(s===l&&c===u){(e[a]+e[a+1]+e[a+t]+e[a+t+1])/4>r===s?(o(d,p),o(m,f)):(o(d,f),o(m,p));continue}let h=[];s!==c&&h.push(d),c!==l&&h.push(p),u!==l&&h.push(m),s!==u&&h.push(f),o(h[0],h[1])}let s=new Uint8Array(t*n*2),c=(n,i)=>{let a=i>>1,o=i%2==1,s=a+(o?t:1),c=(r-e[a])/(e[s]-e[a]),l=a%t,u=Math.floor(a/t);n.push(o?l:l+c,o?u+c:u)},l=e=>{let t=[],n=e;for(;n>=0&&!s[n];){s[n]=1,c(t,n);let r=i[n*2],a=i[n*2+1],o=r>=0&&!s[r]?r:a;if(o===e||o>=0&&s[o]){t.length>4&&t.push(t[0],t[1]);break}n=o}return t},u=[];for(let e of a)!s[e]&&i[e*2+1]<0&&u.push(tg(l(e)));for(let e of a)s[e]||u.push(l(e));return u.filter(e=>e.length>=4)},tg=e=>{let t=e.length;return t>4&&e[0]===e[t-2]&&e[1]===e[t-1]?e.slice(0,-2):e},ng=(e,t)=>{let n=e.length/2;if(n<3||t<=0)return e;let r=new Uint8Array(n);r[0]=r[n-1]=1;let i=[0,n-1];for(;i.length>0;){let n=i.pop(),a=i.pop(),o=e[a*2],s=e[a*2+1],c=e[n*2]-o,l=e[n*2+1]-s,u=Math.hypot(c,l),d=0,f=-1;for(let t=a+1;t<n;t+=1){let n=e[t*2]-o,r=e[t*2+1]-s,i=u>1e-6?Math.abs(n*l-r*c)/u:Math.hypot(n,r);i>d&&(d=i,f=t)}d<=t||(r[f]=1,i.push(a,f,f,n))}return e.filter((e,t)=>r[t>>1])},rg=(e,t,n)=>{let r=.2126*e+.7152*t+.0722*n;return{cb:(n-r)/1.8556/255,cr:(e-r)/1.5748/255}},ig=(e,t,n)=>{let{cb:r,cr:i}=rg(e,t,n);return{x:r/.62,y:-i/.62}},ag=[{label:`R`,rgb:[255,0,0]},{label:`Mg`,rgb:[255,0,255]},{label:`B`,rgb:[0,0,255]},{label:`Cy`,rgb:[0,255,255]},{label:`G`,rgb:[0,255,0]},{label:`Yl`,rgb:[255,255,0]}],og=(e,t)=>(Math.atan2(e,-t)*180/Math.PI+360)%360,sg=e=>{let t=Math.min(288,e.width),n=Math.min(288,e.height),r=R(t,n),i=r.getContext(`2d`,{willReadFrequently:!0});i.clearRect(0,0,t,n),i.imageSmoothingEnabled=!1,i.drawImage(e,0,0,t,n);let a=i.getImageData(0,0,t,n).data;return z(r),a},cg=e=>{let t=0,n=0,r=0,i=0,a=0,o=0;for(let s=0;s<e.length;s+=4){if(e[s+3]===0)continue;let c=e[s],l=e[s+1],u=e[s+2],{x:d,y:f}=ig(c,l,u);t+=1,n+=d,r+=f,i+=Math.hypot(d,f),a+=(.2126*c+.7152*l+.0722*u)/255,(Math.max(c,l,u)===255||Math.max(c,l,u)===0)&&(o+=1)}if(t===0)return{hue:null,saturation:0,luminance:0,clipped:0};let s=n/t,c=r/t;return{hue:Math.hypot(s,c)<.005?null:og(s,c),saturation:Math.min(1,i/t),luminance:a/t,clipped:o/t}};let lg=null;const ug=(e,{cx:t,cy:n,radius:r},i)=>{let a=B();if(!a)return null;let{gl:o}=a;lg??=H(o,`#version 300 es
precision highp float;
uniform sampler2D u_trace;
uniform vec2 u_corner;
uniform float u_side;
uniform float u_halo;
out vec4 fragColor;

vec4 beam(vec2 p) {
  vec2 at = (p - u_corner) / u_side;
  if (any(lessThan(at, vec2(0.0))) || any(greaterThan(at, vec2(1.0)))) return vec4(0.0);
  return texture(u_trace, at);
}

void main() {
  // Rows from the top down, as they are read back.
  vec2 p = gl_FragCoord.xy;
  vec4 light = beam(p) + 0.18 * (
    beam(p + vec2(u_halo, 0.0)) + beam(p - vec2(u_halo, 0.0)) +
    beam(p + vec2(0.0, u_halo)) + beam(p - vec2(0.0, u_halo)));
  light = min(light, 1.0);
  fragColor = light.a > 0.0 ? vec4(light.rgb / light.a, light.a) : vec4(0.0);
}
`,[`u_trace`,`u_corner`,`u_side`,`u_halo`]);let{uniforms:s}=lg,c=Math.floor(t-r-i),l=Math.floor(n-r-i),u=Math.ceil(t+r+i)-c,d=Math.ceil(n+r+i)-l,f=G(o,`vectorscope:trace`,e.width,e.height);o.bindTexture(o.TEXTURE_2D,f.tex),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!1),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),o.texImage2D(o.TEXTURE_2D,0,o.RGBA8,o.RGBA,o.UNSIGNED_BYTE,e),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!0);let p=G(o,`vectorscope:beam`,u,d);K(o,p,u,d,lg,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,f.tex),o.uniform1i(s.u_trace,0),o.uniform2f(s.u_corner,t-r-c,n-r-l),o.uniform1f(s.u_side,r*2),o.uniform1f(s.u_halo,i)},U(o));let m=new ImageData(u,d);return o.readPixels(0,0,u,d,o.RGBA,o.UNSIGNED_BYTE,new Uint8Array(m.data.buffer)),o.bindFramebuffer(o.FRAMEBUFFER,null),o.isContextLost()?null:{image:m,left:c,top:l}},dg=(e,t,{cx:n,cy:r,radius:i},{zoom:a,intensity:o,tint:s,useGL:c=!0})=>{let l=Math.max(8,Math.min(512,Math.round(i*2))),u=l/2,d=new Float32Array(l*l*4),f=0;for(let e=0;e<t.length;e+=4){if(t[e+3]===0)continue;f+=1;let n=ig(t[e],t[e+1],t[e+2]),r=Math.floor(u+n.x*a*u),i=Math.floor(u+n.y*a*u);if((r+.5-u)**2+(i+.5-u)**2>u*u)continue;let o=(i*l+r)*4;d[o]+=t[e],d[o+1]+=t[e+1],d[o+2]+=t[e+2],d[o+3]+=1}if(f===0)return;let p=new ImageData(l,l),m=o*l*l*.02/f;for(let e=0;e<d.length;e+=4){let t=d[e+3];if(t===0)continue;let n=Math.max(d[e],d[e+1],d[e+2],1);for(let t=0;t<3;t+=1)p.data[e+t]=s?s[t]:60+195*d[e+t]/n;p.data[e+3]=255*(1-Math.exp(-t*m-.12))}let h=Math.max(1,i/160);e.save(),e.globalCompositeOperation=`lighter`;let g=c&&i>=200?ug(p,{cx:n,cy:r,radius:i},h):null,_=g?.image??p,v=R(_.width,_.height);if(v.getContext(`2d`,{willReadFrequently:!0}).putImageData(_,0,0),g)e.drawImage(v,g.left,g.top),e.restore(),z(v);else{e.imageSmoothingEnabled=!0,e.drawImage(v,n-i,r-i,i*2,i*2),e.globalAlpha=.18;for(let[t,a]of[[-h,0],[h,0],[0,-h],[0,h]])e.drawImage(v,n-i+t,r-i+a,i*2,i*2);e.restore(),z(v)}},fg=(e,t)=>{let n=Math.sin(e*127.1+t*311.7+13.3)*43758.5453;return n-Math.floor(n)},pg=(e,t)=>{let n=new Float32Array(t*3);for(let r=0;r<t;r++){let t=e[r*4]/255,i=e[r*4+1]/255,a=e[r*4+2]/255;n[r*3]=Math.sqrt(.2126*t*t+.7152*i*i+.0722*a*a),n[r*3+1]=(t-i)*.7,n[r*3+2]=((t+i)/2-a)*.5,e[r*4+3]<128&&n.set([-1,0,0],r*3)}return n},mg=(e,t,n)=>{let r=new Float32Array(e.length);for(let i=0;i<n;i++)for(let a=0;a<t;a++){let o=(i*t+a)*3,s=0,c=0,l=0,u=0;for(let r=-1;r<=1;r++){let d=i+r;if(!(d<0||d>=n))for(let n=-1;n<=1;n++){let r=a+n;if(r<0||r>=t)continue;let i=(d*t+r)*3,f=e[i]-e[o],p=e[i+1]-e[o+1],m=e[i+2]-e[o+2],h=1/(1+(f*f+p*p+m*m)*260);s+=h,c+=e[i]*h,l+=e[i+1]*h,u+=e[i+2]*h}}r[o]=c/s,r[o+1]=l/s,r[o+2]=u/s}return r},hg=(e,t,n)=>{let r=new Int32Array(e.length),i=/* @__PURE__ */ new Int32Array(25),a=/* @__PURE__ */ new Int32Array(25);for(let o=0;o<n;o++)for(let s=0;s<t;s++){let c=o*t+s,l=e[c];if(s>1&&o>1&&s<t-2&&o<n-2&&e[c-2]===l&&e[c+2]===l&&e[c-2*t]===l&&e[c+2*t]===l&&e[c-2*t-2]===l&&e[c-2*t+2]===l&&e[c+2*t-2]===l&&e[c+2*t+2]===l){r[c]=l;continue}let u=0,d=l,f=0;for(let r=-2;r<=2;r++){let c=Math.min(n-1,Math.max(0,o+r));for(let n=-2;n<=2;n++){let r=e[c*t+Math.min(t-1,Math.max(0,s+n))],o=0;for(;o<u&&i[o]!==r;)o++;o===u&&(i[u]=r,a[u++]=0),++a[o]>f&&(f=a[o],d=r)}}r[c]=d}return r},gg=(e,t)=>{let n=new Int32Array(e.length).fill(-1),r=new Int32Array(e.length),i=0;for(let a=0;a<e.length;a++){if(n[a]>=0)continue;let o=0;r[o++]=a,n[a]=i;for(let s=0;s<o;s++){let c=r[s],l=c%t,u=t=>{n[t]>=0||e[t]!==e[a]||(n[t]=i,r[o++]=t)};l>0&&u(c-1),l<t-1&&u(c+1),c>=t&&u(c-t),c<e.length-t&&u(c+t)}i++}return{panes:n,count:i}},_g=(e,t,n,r,i,a)=>{let o=Int32Array.from({length:t},(e,t)=>t),s=e=>{for(;o[e]!==e;)e=o[e]=o[o[e]];return e},c=new Float64Array(t),l=new Float64Array(t*3);e.forEach((e,t)=>{c[e]++;for(let r=0;r<3;r++)l[e*3+r]+=n[t*3+r]});let u=/* @__PURE__ */ new Set,d=(e,n)=>{e!==n&&u.add(Math.min(e,n)*t+Math.max(e,n))};for(let t=0;t<i;t++)for(let n=0;n<r;n++){let a=t*r+n;n<r-1&&d(e[a],e[a+1]),t<i-1&&d(e[a],e[a+r])}let f=Array.from(u,e=>[Math.floor(e/t),e%t]);for(let e=0;e<12;e++){let e=/* @__PURE__ */ new Map;for(let[t,n]of f){let r=s(t),i=s(n);if(r===i||c[r]>=a&&c[i]>=a)continue;let o=0;for(let e=0;e<3;e++)o+=(l[r*3+e]/c[r]-l[i*3+e]/c[i])**2;c[r]<a&&o<(e.get(r)?.far??1/0)&&e.set(r,{other:i,far:o}),c[i]<a&&o<(e.get(i)?.far??1/0)&&e.set(i,{other:r,far:o})}if(e.size===0)break;for(let[t,{other:n}]of e){let e=s(t),r=s(n);if(e!==r){o[e]=r,c[r]+=c[e];for(let t=0;t<3;t++)l[r*3+t]+=l[e*3+t]}}}return e.map(s)},e_=(e,t,n,r)=>{let i=t*n,a=/* @__PURE__ */ new Int32Array(513),o=new Uint16Array(i*2),s=(t,n)=>{let r=Math.hypot(e[t*3]-e[n*3],e[t*3+1]-e[n*3+1],e[t*3+2]-e[n*3+2]);return Math.min(511,Math.floor(r*512*1.5))},c=e=>{for(let n=0;n<i;n++)n%t<t-1&&e(n*2,n,n+1),n<i-t&&e(n*2+1,n,n+t)};c((e,t,n)=>{o[e]=s(t,n),a[o[e]+1]++});for(let e=0;e<512;e++)a[e+1]+=a[e];let l=new Int32Array(a[512]);c(e=>{l[a[o[e]]++]=e});let u=Int32Array.from({length:i},(e,t)=>t),d=e=>{for(;u[e]!==e;)e=u[e]=u[u[e]];return e},f=new Int32Array(i).fill(1),p=new Float32Array(i);for(let e of l){let n=e>>1,i=d(n),a=d(e&1?n+t:n+1);if(i===a)continue;let s=o[e]/768;s>Math.min(p[i]+r/f[i],p[a]+r/f[a])||(u[i]=a,f[a]+=f[i],p[a]=s)}return Int32Array.from({length:i},(e,t)=>d(t))},t_=(e,t,n,r,i,a)=>{let o=Array.from({length:t},()=>[]);e.forEach((e,t)=>o[e].push(t));let s=new Int32Array(e.length),c=0;for(;o.length>0;){let e=o.pop(),t=e.length,l=0,u=0;for(let t of e)l+=t%n,u+=Math.floor(t/n);l/=t,u/=t;let d=fg(Math.round(l/3)+Math.round(u/3)*57,a),f=0,p=0,m=0;for(let t of e){let e=t%n-l,r=Math.floor(t/n)-u;f+=e*e,p+=r*r,m+=e*r}let h=.5*Math.atan2(2*m,f-p),g=(f+p)/2+Math.hypot((f-p)/2,m),_=12*g/t/Math.max(t,1),v=r*(1+i*(d*1.4-.5));if(t<=v*.35||t<=v&&_<4){for(let t of e)s[t]=c;c++;continue}let y=h+(fg(t,a+3)-.5)*i*.9,b=Math.cos(y),x=Math.sin(y),S=(d-.5)*i*Math.sqrt(g/t)*.7,C=[],w=[];for(let t of e)((t%n-l)*b+(Math.floor(t/n)-u)*x<S?C:w).push(t);if(C.length===0||w.length===0){for(let t of e)s[t]=c;c++}else o.push(C,w)}return s},n_=(e,t,n,r)=>{let i=Array.from({length:t},()=>/* @__PURE__ */ new Set),a=[[1,0],[0,1],[1,1],[-1,1],[2,0],[0,2]];for(let t=0;t<r;t++)for(let o=0;o<n;o++){let s=e[t*n+o];for(let[c,l]of a){if(o+c<0||o+c>=n||t+l>=r)continue;let a=e[(t+l)*n+o+c];a!==s&&(i[s].add(a),i[a].add(s))}}let o=new Uint8Array(t);for(let e=0;e<t;e++){let t=new Set([...i[e]].map(e=>o[e])),n=e*7919%24,r=0;for(let e=0;e<24&&(r=5+(n+e)%24*10,t.has(r));e++);o[e]=r}return o},r_=(e,t,n,{size:r,follow:i,irregularity:a,seed:o})=>{let s=pg(e,t*n);for(let e=0;e<4;e++)s=mg(s,t,n);let c=r*r,l=Math.max(3,c*.16),u=e=>{let r=gg(e,t);return gg(_g(r.panes,r.count,s,t,n,l),t)},d=u(e_(s,t,n,c*(.02+.16*(1-i)**2)));for(let e=0;e<2;e++)d.panes=hg(d.panes,t,n);d=u(d.panes);let{panes:f,count:p}=u(t_(d.panes,d.count,t,c*1.7,a,o)),m=n_(f,p,t,n);return{width:t,height:n,panes:Uint16Array.from(f),count:p,tones:m}},i_=({panes:e,count:t,tones:n},r)=>{let i=new Float64Array(t*4);e.forEach((e,t)=>{let n=r[t*4+3];for(let a=0;a<3;a++)i[e*4+a]+=r[t*4+a]*n;i[e*4+3]+=n});let a=new Uint8Array(t*4);for(let e=0;e<t;e++){let t=i[e*4+3];for(let n=0;n<3;n++)a[e*4+n]=t?i[e*4+n]/t:0;a[e*4+3]=n[e]}return a},a_=/* @__PURE__ */ new Map,o_=(e,t,n,r,i,a=``)=>{let o=a_.get(t);o||a_.set(t,o=(e=>_u(()=>({width:0,height:0,frame:0,front:0,config:``,fresh:!0,pair:null}),(t,n)=>{ss(`${e}:${n}:0`),ss(`${e}:${n}:1`)}))(t));let s=o(i),c=`${t}:${fu(i)}`,l=[G(e,`${c}:0`,n,r),G(e,`${c}:1`,n,r)],u=Number(i._frameIndex??0),d=s.pair?.[0]===l[0]&&s.pair[1]===l[1],f=d&&s.width===n&&s.height===r&&s.config===a,p=f&&s.frame===u,m=!f||u===0||u<s.frame||p&&s.fresh,h=p||!d?s.front:+(s.front===0);return Object.assign(s,{width:n,height:r,frame:u,front:h,config:a,fresh:m,pair:l}),{write:l[h],read:l[+(h===0)],fresh:m}},s_=/* @__PURE__ */ new WeakSet,c_=(e,t,n,r,i)=>{let a=G(e,`${t}32f`,r,i);return e.bindTexture(e.TEXTURE_2D,a.tex),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),s_.has(a)?e.texSubImage2D(e.TEXTURE_2D,0,0,0,r,i,e.RGBA,e.FLOAT,n):(e.texImage2D(e.TEXTURE_2D,0,e.RGBA32F,r,i,0,e.RGBA,e.FLOAT,n),s_.add(a)),{tex:a.tex,scale:1/255}},l_=`
struct Brush {
  float width;    // in pixels
  float ratio;    // length by width, up to 3.6
  float seed;
  float hairs;    // bristles across a stroke
  float ragged;   // 0 for a clean stroke, 1 for a dry brush
  float swing;    // how far strokes turn away from the shapes, in radians
  float vary;     // difference in color between strokes
  float need;     // paints only where the picture has this much detail
};
/** The direction of a wide surrounding, so that noise does not turn a stroke. */
float calmHeading(vec2 p, float r) {
  vec2 t = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec4 f = flowAt(p + vec2(x, y) * r);
    t += (f.rg * 2.0 - 1.0) * (f.b * f.b + 0.02);
  }
  t += vec2(0.0, -0.1);
  // In steps, or every stroke would turn a little with each frame of a video, and its bristles too.
  return (floor(0.5 * atan(t.x, -t.y + 1e-5) / PI * 12.0 + 0.5) / 12.0 - 0.25) * PI;
}
vec3 dab(vec2 p, float r) {
  return (src(p) * 2.0 + src(p + vec2(r, 0.0)) + src(p - vec2(r, 0.0)) + src(p + vec2(0.0, r)) + src(p - vec2(0.0, r))) / 6.0;
}
/** A layer of strokes over what lies there. Alpha is the thickness of the paint. */
vec4 strokesOver(vec2 p, vec4 under, Brush b) {
  float cell = b.width * 1.1, reach = b.width * b.ratio * 0.5;
  vec2 base = floor(p / cell);
  vec4 sum = vec4(0.0);
  float total = 0.0, cover = 0.0;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 id = base + vec2(x, y);
    vec2 j = hash2(id + b.seed * 17.0);
    vec2 at = (id + 0.15 + 0.7 * j) * cell, d = p - at;
    if (dot(d, d) > (reach + b.width) * (reach + b.width)) continue;
    float own = hash(id * 1.7 + b.seed * 5.3 + 11.0);
    vec2 q = turn(-calmHeading(at, b.width * 0.5) - (own - 0.5) * b.swing) * d;
    q.y += q.x * q.x / (reach * reach) * (j.x - 0.5) * b.width * 0.5;
    vec2 u = vec2(q.x / reach, q.y / (b.width * 0.5));
    if (abs(u.x) > 1.1 || abs(u.y) > 1.2) continue;
    float hair = noise(vec2(q.x / b.width * 0.7 + own * 40.0, (u.y + own * 9.0) * b.hairs));
    float c = clamp(min((1.0 - abs(u.x) - b.ragged * 0.5 * hair) * reach,
                        (1.0 - abs(u.y) - b.ragged * 0.3 * hair) * b.width * 0.5) + 0.5, 0.0, 1.0);
    c *= 1.0 - b.ragged * smoothstep(-0.1, 1.0, u.x) * smoothstep(0.45, 0.62, hair);
    if (c <= 0.004) continue;
    vec3 tone = dab(at, b.width * 0.3);
    if (b.need > 0.0) c *= smoothstep(b.need * 0.6, b.need * 1.4, distance(tone, dab(at, b.width * 1.6)));
    if (c <= 0.004) continue;
    tone *= 1.0 + (own - 0.5) * b.vary;
    tone += (vec3(j, hash(id + 3.1)) - 0.5) * b.vary * 0.3;
    tone *= 0.92 + 0.16 * hair;
    float ridge = 0.35 + 0.4 * hair + 0.25 * smoothstep(0.55, 0.95, abs(u.y));
    // The stroke that lies on top counts for nearly all, which needs no sorting.
    float w = c * exp(10.0 * hash(id + b.seed * 3.7 + 29.0));
    sum += vec4(tone, ridge) * w;
    total += w;
    cover = max(cover, c);
  }
  return total > 0.0 ? mix(under, sum / total, cover) : under;
}
`,u_=`
vec3 litPaint(vec2 p, float depth, float shine) {
  vec4 c = painted(p);
  float e = 1.2;
  vec2 slope = vec2(painted(p + vec2(e, 0.0)).a - painted(p - vec2(e, 0.0)).a,
                    painted(p + vec2(0.0, e)).a - painted(p - vec2(0.0, e)).a);
  vec3 n = normalize(vec3(-slope * depth * 5.0, 1.0));
  float light = dot(n, normalize(vec3(-0.5, -0.6, 0.85)));
  float glint = pow(max(dot(n, normalize(vec3(-0.35, -0.42, 1.0))), 0.0), 40.0);
  float level = 0.85 / length(vec3(0.5, 0.6, 0.85)), still = pow(1.0 / length(vec3(0.35, 0.42, 1.0)), 40.0);
  return c.rgb * clamp(1.0 + (light - level) * 1.3, 0.55, 1.35) + shine * max(glint - still, 0.0) * 0.6;
}
`,d_=`
/** Smooths within shapes and keeps their edges: the calmest of four corners. */
vec3 calm(vec2 p, float r) {
  vec3 best = vec3(0.0);
  float all_ = 0.0;
  // Turned a little differently everywhere, or the corners would show as squares.
  mat2 way = turn(fbm(p / (r * 5.0) + 70.0) * 6.0);
  for (int k = 0; k < 4; k++) {
    vec2 side = vec2(k < 2 ? -1.0 : 1.0, (k & 1) == 0 ? -1.0 : 1.0) * r * 0.5;
    vec3 m = vec3(0.0), s = vec3(0.0);
    for (int y = 0; y < 3; y++) for (int x = 0; x < 3; x++) {
      vec3 c = src(p + way * (side + (vec2(x, y) - 1.0) * r * 0.5));
      m += c; s += c * c;
    }
    m /= 9.0;
    float spread = dot(max(s / 9.0 - m * m, 0.0), vec3(1.0));
    float w = 1.0 / pow(spread + 0.0008, 3.0);
    best += m * w; all_ += w;
  }
  return best / all_;
}
`,f_=`
/** How much darker a line of width w here is than both its sides. */
float across(vec2 p, vec2 n, float w) {
  float near = lum(src(p)) * 2.0 + lum(src(p + n * w * 0.45)) + lum(src(p - n * w * 0.45));
  float left = lum(src(p + n * w * 1.5)) + lum(src(p + n * w * 2.3)), right = lum(src(p - n * w * 1.5)) + lum(src(p - n * w * 2.3));
  // One bright side is enough, so that outlines are drawn and not only lines.
  return max(max(left, right) * 0.5, (left + right) * 0.25) - near * 0.25;
}
/** Follows the shape both ways and takes the average, so that specks vanish and lines hold together. */
float inkLine(vec2 p, float w, float stride) {
  float sum = 0.0, total = 0.0;
  for (int side = -1; side <= 1; side += 2) {
    vec2 q = p;
    float a = heading(p);
    vec2 way = vec2(cos(a), sin(a)) * float(side);
    for (int i = side < 0 ? 0 : 1; i < 7; i++) {
      float weight = 1.0 - float(i) / 8.0;
      sum += clamp(across(q, vec2(-way.y, way.x), w), -0.12, 0.3) * weight;
      total += weight;
      q += way * stride;
      float b = heading(q);
      vec2 next = vec2(cos(b), sin(b));
      way = dot(next, way) < 0.0 ? -next : next;
    }
  }
  return sum / total;
}
`;let p_=null;const m_=({gl:e,sourceTexture:t,width:n,height:r,threshold:i,key:a})=>{let o=as(e,`${a}:sdfA`,n,r),s=as(e,`${a}:sdfB`,n,r);if(!o||!s)return null;let c=p_||={seed:H(e,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_threshold;

float maskAt(ivec2 p) {
  vec3 c = texelFetch(u_source, clamp(p, ivec2(0), ivec2(u_res) - 1), 0).rgb;
  return dot(c, vec3(0.2126, 0.7152, 0.0722)) >= u_threshold ? 1.0 : 0.0;
}

void main() {
  ivec2 p = ivec2(floor(v_uv * u_res));
  float inside = maskAt(p);
  bool boundary = false;
  const ivec2 offsets[4] = ivec2[4](
    ivec2(-1, 0), ivec2(1, 0), ivec2(0, -1), ivec2(0, 1)
  );
  for (int i = 0; i < 4; i++) {
    ivec2 q = p + offsets[i];
    if (q.x < 0 || q.y < 0 || q.x >= int(u_res.x) || q.y >= int(u_res.y)) {
      boundary = boundary || inside > 0.5;
    } else {
      boundary = boundary || abs(maskAt(q) - inside) > 0.5;
    }
  }
  fragColor = vec4(0.0, 0.0, inside, boundary ? 1.0 : 0.0);
}
`,[`u_source`,`u_res`,`u_threshold`]),jump:H(e,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2 u_res;
uniform float u_step;

void main() {
  ivec2 p = ivec2(floor(v_uv * u_res));
  vec4 best = texelFetch(u_input, p, 0);
  float inside = best.b;
  float bestDistance = best.a < 0.5 ? 1e20 : dot(best.rg, best.rg);

  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      if (x == 0 && y == 0) continue;
      ivec2 jump = ivec2(x, y) * int(u_step);
      ivec2 q = p + jump;
      if (q.x < 0 || q.y < 0 || q.x >= int(u_res.x) || q.y >= int(u_res.y)) continue;
      vec4 candidate = texelFetch(u_input, q, 0);
      if (candidate.a < 0.5) continue;
      candidate.rg += vec2(jump);
      float candidateDistance = dot(candidate.rg, candidate.rg);
      if (candidateDistance < bestDistance) {
        bestDistance = candidateDistance;
        best = candidate;
      }
    }
  }
  fragColor = vec4(best.rg, inside, best.a);
}
`,[`u_input`,`u_res`,`u_step`])},l=U(e);K(e,o,n,r,c.seed,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,t.tex),e.uniform1i(c.seed.uniforms.u_source,0),e.uniform2f(c.seed.uniforms.u_res,n,r),e.uniform1f(c.seed.uniforms.u_threshold,i)},l);let u=o,d=s,f=1;for(;f*2<Math.max(n,r);)f*=2;for(;f>=1;f=Math.floor(f/2))K(e,d,n,r,c.jump,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,u.tex),e.uniform1i(c.jump.uniforms.u_input,0),e.uniform2f(c.jump.uniforms.u_res,n,r),e.uniform1f(c.jump.uniforms.u_step,f)},l),[u,d]=[d,u];return K(e,d,n,r,c.jump,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,u.tex),e.uniform1i(c.jump.uniforms.u_input,0),e.uniform2f(c.jump.uniforms.u_res,n,r),e.uniform1f(c.jump.uniforms.u_step,1)},l),d},h_=`
float signedDistanceAt(sampler2D field, ivec2 p, vec2 res) {
  ivec2 q = clamp(p, ivec2(0), ivec2(res) - 1);
  vec4 site = texelFetch(field, q, 0);
  float distancePx = site.a < 0.5 ? max(res.x, res.y) : length(site.rg);
  return site.b > 0.5 ? -distancePx : distancePx;
}
`,g_=/* @__PURE__ */ new Map,__=({source:e,width:t,height:n,key:r,threshold:i,fragmentShader:a,uniformNames:o,setUniforms:s})=>{let c=B();if(!c)return null;let{gl:l,canvas:u}=c;fs(u,t,n);let d=G(l,`${r}:source`,t,n);us(l,d,e);let f=m_({gl:l,sourceTexture:d,width:t,height:n,threshold:i,key:r});if(!f)return null;let p=g_.get(r);p||(p=H(l,a,[`u_source`,`u_sdf`,`u_res`,...o]),g_.set(r,p));let m=p,h=U(l);return K(l,null,t,n,m,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,d.tex),l.uniform1i(m.uniforms.u_source,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,f.tex),l.uniform1i(m.uniforms.u_sdf,1),l.uniform2f(m.uniforms.u_res,t,n),s?.(l,m.uniforms)},h),ds(u,t,n)},e1=e=>typeof e==`number`&&e>0&&e<1?e:1,t1=(e,t,n,r)=>{let i=R(t,n),a=i.getContext(`2d`,{willReadFrequently:!0});if(!a)throw Error(`Failed to resize a filter's canvas`);return a.imageSmoothingEnabled=r,a.drawImage(e,0,0,t,n),i},n1=(e,t)=>{if(t>=1)return e;let n=Math.max(1,Math.round(e.width*t)),r=Math.max(1,Math.round(e.height*t));return t1(e,n,r,!0)},r1=(e,t,n,r)=>{if(t===n)return e;if(e===t)return n;let i=!ml(r.palette),a=Math.max(1,Math.round(e.width*(n.width/t.width))),o=Math.max(1,Math.round(e.height*(n.height/t.height)));return t1(e,a,o,!i)},i1=(e,{width:t,height:n})=>e&&e.length===t*n*4?e:null,a1=[`dark`,`light`,`color`],o1=(e,t)=>typeof e==`number`&&Number.isFinite(e)?Math.min(1,Math.max(0,e)):t,s1=e=>{if(typeof e!=`object`||!e||!e.by||!a1.includes(e.by))return;let t={by:e.by,at:o1(e.at,.5),soft:o1(e.soft,.1)};if(e.by!==`color`)return t;let n=Array.isArray(e.color)?e.color:[];return{...t,color:[0,1,2].map(e=>Math.round(o1(Number(n[e])/255,0)*255)),...e.invert===!0?{invert:!0}:{}}},c1=e=>{if(typeof e!=`object`||!e)return null;let t=o1(e.strength,1),n=s1(e.mask),r=e.linearLight===!0;return t===1&&!n&&!r?null:{strength:t,...n&&{mask:n},...r&&{linearLight:r}}},l1=e=>e.getContext(`2d`,{willReadFrequently:!0}),u1=[.2126,.7152,.0722],d1=(e,t,n,r)=>{let i;if(e.by===`color`){let[a,o,s]=e.color??[0,0,0];i=Math.hypot(t-a,n-o,r-s)/(255*Math.sqrt(3))-e.at}else{let a=(t*u1[0]+n*u1[1]+r*u1[2])/255;i=e.by===`dark`?a-e.at:e.at-a}let a=1-Math.min(1,Math.max(0,i/Math.max(.001,e.soft)));return e.invert?1-a:a},f1=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_before;
uniform sampler2D u_after;
uniform float u_strength;
uniform int u_by;
uniform float u_at;
uniform float u_soft;
uniform vec3 u_color;
uniform bool u_invert;
uniform bool u_linear;
vec3 decodeRGB(vec3 c){
 return mix(c/12.92,pow((c+0.055)/1.055,vec3(2.4)),step(0.04045,c));
}
vec3 encodeRGB(vec3 c){
 return mix(c*12.92,1.055*pow(c,vec3(1.0/2.4))-0.055,step(0.0031308,c));
}
void main() {
  vec4 before = texture(u_before, v_uv);
  vec4 after = texture(u_after, v_uv);
  float over;
  if (u_by == 2) {
    over = distance(before.rgb, u_color) / sqrt(3.0) - u_at;
  } else {
    float luma = dot(before.rgb, vec3(${u1.join(`, `)}));
    over = u_by == 0 ? luma - u_at : u_at - luma;
  }
  float inside = 1.0 - clamp(over / max(0.001, u_soft), 0.0, 1.0);
  float amount = u_strength * (u_invert ? 1.0 - inside : inside);
  if(u_linear){before.rgb=decodeRGB(before.rgb);after.rgb=decodeRGB(after.rgb);}
  float alpha = mix(before.a, after.a, amount);
  vec3 color = mix(before.rgb * before.a, after.rgb * after.a, amount);
  color = alpha > 0.0 ? color / alpha : vec3(0.0);
  fragColor = vec4(u_linear?encodeRGB(color):color,alpha);
}`;let p1=null;const m1=(e,t,{strength:n,mask:r,linearLight:i})=>{let a=B();if(!a)return null;let{gl:o,canvas:s}=a,{width:c,height:l}=t;p1??=H(o,f1,[`u_before`,`u_after`,`u_strength`,`u_by`,`u_at`,`u_soft`,`u_color`,`u_invert`,`u_linear`]);let{uniforms:u}=p1,d=G(o,`mix:before`,c,l);us(o,d,e);let f=G(o,`mix:after`,c,l);return us(o,f,t),fs(s,c,l),K(o,null,c,l,p1,()=>{o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,f.tex),o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(u.u_before,0),o.uniform1i(u.u_after,1),o.uniform1f(u.u_strength,n),o.uniform1i(u.u_linear,+!!i),o.uniform1i(u.u_by,r?a1.indexOf(r.by):0),o.uniform1f(u.u_at,r?.at??1),o.uniform1f(u.u_soft,r?.soft??0);let[e,t,a]=r?.color??[0,0,0];o.uniform3f(u.u_color,e/255,t/255,a/255),o.uniform1i(u.u_invert,+!!r?.invert)},U(o)),ds(s,c,l)},h1=(e,t,n,r,i=!1)=>{for(let a=0;a<t.length;a+=4){let o=n*(r?d1(r,e[a],e[a+1],e[a+2]):1),s=(1-o)*e[a+3],c=o*t[a+3],l=s+c;for(let n=a;n<a+3;n+=1)t[n]=l<=0?0:i?fe((N(e[n])*s+N(t[n])*c)/l):(e[n]*s+t[n]*c)/l;t[a+3]=l}},g1=(e,t,n,r=!0)=>{if(!n||t===e||n.strength===1&&!n.mask)return t;let{width:i,height:a}=t,o=R(i,a),s=l1(o);if(!s)throw Error(`Failed to mix a filter with its input`);if(!n.mask&&!n.linearLight)return s.globalAlpha=1-n.strength,s.drawImage(e,0,0,i,a),s.globalCompositeOperation=`lighter`,s.globalAlpha=n.strength,s.drawImage(t,0,0),s.globalCompositeOperation=`source-over`,s.globalAlpha=1,o;s.drawImage(e,0,0,i,a);let c=r?m1(o,t,n):null;if(c)return s.clearRect(0,0,i,a),s.drawImage(c,0,0),z(c),o;let l=l1(t);if(!l)throw Error(`Failed to mix a filter with its input`);let u=l.getImageData(0,0,i,a);return h1(s.getImageData(0,0,i,a).data,u.data,n.strength,n.mask,n.linearLight),s.putImageData(u,0,0),o},_1=e=>typeof e?.area==`object`?e.area.id:e?.area,e0=(e,t)=>_1(e)===_1(t)&&e?.branch?.id===t?.branch?.id,t0=(e,t)=>{let{back:n}=e[t]?.branch??{};if(n!==void 0)return Math.max(0,t-n);let r=t,i=e[t]?.branch?.beside??0;for(let n=t-1;n>=0&&i>0&&_1(e[n])===_1(e[t]);--n)e[n].branch||(r=n,--i);return r},n0=(e,t,{blend:n,mix:r},i=!0)=>{let{width:a,height:o}=t,s=R(a,o),c=s.getContext(`2d`,{willReadFrequently:!0});if(!c)throw z(s),Error(`The canvas of a branch could not be created.`);c.save(),c.clearRect(0,0,a,o),c.drawImage(e,0,0,a,o),c.globalCompositeOperation=n??`source-over`,c.drawImage(t,0,0),c.restore();let l=g1(e,s,c1(r),i);return l!==s&&z(s),l},r0=e=>e.getContext(`2d`,{willReadFrequently:!0}),i0=(e,t,n,r)=>{let i=t.length-2,a=e=>[t[e]*n,t[e+1]*r];e.lineCap=e.lineJoin=`round`,e.beginPath();let[o,s]=a(0);if(i===0)e.arc(o,s,e.lineWidth/2,0,Math.PI*2),e.fill();else{e.moveTo(o,s);for(let t=2;t<i;t+=2){let[n,r]=a(t),[i,o]=a(t+2);e.quadraticCurveTo(n,r,(n+i)/2,(r+o)/2)}e.lineTo(...a(i)),e.stroke()}},a0=(e,t,{strokes:n,x:r=0,y:i=0,opacity:a=1})=>{let{width:o,height:s}=t,c=o,l=s,u=0,d=0;for(let{erase:e,size:t,points:a}of n){if(e)continue;let n=Math.max(1,t*o)/2+2;for(let e=0;e+1<a.length;e+=2){let t=(a[e]+r)*o,f=(a[e+1]+i)*s;c=Math.min(c,t-n),l=Math.min(l,f-n),u=Math.max(u,t+n),d=Math.max(d,f+n)}}c=Math.max(0,Math.floor(c)),l=Math.max(0,Math.floor(l));let f=Math.max(1,Math.min(o,Math.ceil(u))-c),p=Math.max(1,Math.min(s,Math.ceil(d))-l),m=R(f,p),h=R(o,s),g=r0(m),_=r0(h);if(!g||!_)throw z(m),z(h),Error(`The canvas of an area could not be created.`);g.save(),g.clearRect(0,0,f,p),g.translate(r*o-c,i*s-l),g.fillStyle=g.strokeStyle=`#000`;for(let{erase:e,size:t,points:r}of n)r.length<2||(g.globalCompositeOperation=e?`destination-out`:`source-over`,g.lineWidth=Math.max(1,t*o),i0(g,r,o,s));return g.restore(),g.save(),g.globalCompositeOperation=`source-in`,g.drawImage(t,-c,-l),g.restore(),_.save(),_.clearRect(0,0,o,s),_.drawImage(e,0,0,o,s),_.globalAlpha=Math.min(1,Math.max(0,a)),_.drawImage(m,c,l),_.restore(),z(m),h},o0=(e,t,n=!0)=>{let r=null,i=null,a=(t,n)=>e[t]?.area?.id===e[n]?.area?.id,o=(t,n)=>e0(e[t],e[n]),s=/* @__PURE__ */ new Map;for(let[t,{branch:n}]of e.entries()){if(!n||n.from===`source`||t>0&&o(t,t-1))continue;let r=t0(e,t);r!==t&&s.set(r,t)}let c=/* @__PURE__ */ new Map;return{enter:(n,l)=>{let{area:u,branch:d}=e[n]??{},f=l;u&&!(r&&a(n,n-1))&&(r=l,f=t);let p=f;if(d&&!(i&&o(n,n-1))){i=f;let r=t0(e,n);f=d.from===`source`?t:c.get(r)??f,s.get(r)===n&&c.delete(r)}return s.has(n)&&c.set(n,p),f},leave:(t,s)=>{let{area:c,branch:l}=e[t]??{},u=s,d=[],f=null;return l&&i&&!o(t,t+1)&&(u=n0(i,s,l,n),d.push(i),i=null),c&&r&&!a(t,t+1)&&(u!==s&&(f=u),u=a0(r,u,c),d.push(r),r=null),d.length>0?{spent:d,between:f,canvas:u}:null},waiting:()=>[r,i,...c.values()].filter(e=>e!==null)}},s0=`
fn asHalf(v:vec4f) -> vec4f {
  return vec4f(unpack2x16float(pack2x16float(v.xy)),unpack2x16float(pack2x16float(v.zw)));
}
`;let c0;d(()=>{c0=void 0});function l0(e,t,n,r,i){let{center:a,pairs:o}=dh(t,n),s=[a,o.length,...o.flat()],c=[],l=i!==void 0,u=e*(l?24:16);for(let e=0;e<(l?3:1);e++)for(let t of[!0,!1]){let n=t&&r===`source`,a=`
fn fetch(q: vec2i) -> vec4f {
  return ${n?`sampleAt(q)`:t?`getFloat(indexAt(q))`:`getFloat(u32(params[3])+indexAt(q))`};
}
`,o=!t&&e===2,d=o?`let glow = getFloat(2u*n+i).rgb*0.5 + getFloat(i).rgb*0.3 + blurred.rgb*0.2;
           c = screen(light(c)+glow*arg(0));`:`storeFloat(${t?`n+i`:`i`},blurred);`;c.push({prepare:!o,native:o,half:!0,scratch:u,args:[i??0,...s],extra:a,body:`
  let n = u32(params[3]);
  let axis = vec2i(${t?`1,0`:`0,-1`});
  var sum = fetch(p)*arg(1);
  for (var j=0u; j<u32(arg(2)); j++) {
    let offset = arg(3u+2u*j);
    let step = axis*i32(offset);
    // Match the texture filter's 8-bit fractional weights.
    let k = round(fract(offset)*256.0)/256.0;
    let a = mix(fetch(p+step),fetch(p+step+axis),k);
    let b = mix(fetch(p-step),fetch(p-step-axis),k);
    sum += ${n?`(filtered(a)+filtered(b))`:`(quantizeToF16(a)+quantizeToF16(b))`}*arg(4u+2u*j);
  }
  let blurred = asHalf(sum);
  ${d}
  ${!t&&l&&e===0?`storeFloat(2u*n+i,blurred);`:``}`})}return c}function u0(e,t,n){let{id:r,filterName:i}=e.chain[t],a=e.width*e.height*4,o=e.prevInputs[r],s=e.prevOutputs[r],c={id:r,needsInput:i===`Temporal Edge`,input:o?.byteLength===a?o:void 0,output:s?.byteLength===a?s:void 0},l=e=>({history:c,index:t,passes:[e]});if(i===`Temporal Edge`)return l({args:[Number(n.threshold)/255,Number(n.sensitivity),1-Number(n.decayRate),+!!c.input,+(!!n.accumulate&&!!c.output)],native:!0,body:`
    var edge=vec3f(0);
    if(arg(3)>0.0){edge=max(vec3f(0),abs(c-unpack4x8unorm(tmp[i]).rgb)-arg(0))*arg(1);}
    if(arg(4)>0.0){edge=max(edge,floor(unpack4x8unorm(tmp[i+u32(size.x*size.y)]).rgb*255.0*arg(2))/255.0);}
    c=edge;`});if(i===`Temporal AA`)return l({args:[+!!c.output,Math.max(0,Math.min(.95,Number(n.blend))),Math.max(0,Number(n.slack))/255],native:!0,body:`
    if(arg(0)>0.0){
      var low=c;var high=c;
      for(var y=-1;y<=1;y++){for(var x=-1;x<=1;x++){
        let other=sampleAt(p+vec2i(x,y)).rgb;
        low=min(low,other);
        high=max(high,other);
      }}
      let last=unpack4x8unorm(tmp[i]).rgb;
      c=mix(c,clamp(last,low-arg(2),high+arg(2)),arg(1));
    }`});let u=[`BLEND`,`MAX`,`ADDITIVE`,`RUNNING_AVERAGE`].indexOf(String(n.mode));return i!==`Long Exposure`||u<0||(u===1||u===2)&&e.chain.slice(0,t).some(t=>![`Flip`,`Invert`,`Posterize`].includes(t.filterName)&&(e.linearize||t.filterName!==`Grayscale`))?null:l({args:[+!!c.output,u,Number(n.blendFactor),Number(n.decay),Number(n.brightnessThreshold)/255],native:!0,extra:`
    fn settle(next:vec3f,last:vec3f,goal:vec3f)->vec3f{
      let stuck=abs(next-last)<=vec3f(0.5/255.0);
      return select(next,last+sign(goal-last)/255.0,stuck & (abs(goal-last)>=vec3f(0.75/255.0)));
    }`,body:`
    if(arg(0)>0.0){
      let last=unpack4x8unorm(tmp[i]).rgb;
      let prev=light(last);
      let cur=light(c);
      let decay=arg(3);
      let retained=prev*(1.0-decay);
      let above=(c.r+c.g+c.b)/3.0>=arg(4);
      switch i32(arg(1)){
        case 0:{c=settle(screen(prev*arg(2)+cur*(1.0-arg(2))),last,c);}
        case 1:{
          var dec=screen(retained);
          if(decay>0.0){dec=settle(dec,last,vec3f(0));}
          c=select(dec,max(c,dec),above);
        }
        case 2:{
          let add=select(vec3f(0),cur*0.3,above);
          let sum=screen(clamp(retained+add,vec3f(0),vec3f(1)));
          let goal=screen(clamp(add/max(decay,0.0001),vec3f(0),vec3f(1)));
          c=select(sum,settle(sum,last,goal),decay>0.0);
        }
        default:{
          let average=screen(retained+cur*decay);
          c=select(average,settle(average,last,c),decay>0.0);
        }
      }
    }`})}function d0(e,t){if(!t||!e||e.byteLength!==t.byteLength)return!1;let n=new Uint32Array(t);for(let t=0;t<n.length;t++)if(n[t]!==e[t])return!1;return!0}var f0=class{constructor(){this.slots=/* @__PURE__ */ new Map,this.bytes=0}remove(e){let t=this.slots.get(e);return t&&(this.slots.delete(e),this.bytes-=t.buffer.size),t}borrow(e,t){let n=this.slots.get(e.id);if(n&&n.buffer.size===t&&d0(n.output,e.output)&&(!e.needsInput||d0(n.input,e.input)))return this.remove(e.id)?.buffer}save(e,t,n,r){if(t.size>33554432)return!1;for(this.remove(e)?.buffer.destroy();this.bytes+t.size>33554432||this.slots.size>=16;)this.remove(this.slots.keys().next().value)?.buffer.destroy();return this.slots.set(e,{buffer:t,output:new Uint32Array(n.slice(0)),...r?{input:new Uint32Array(r.slice(0))}:{}}),this.bytes+=t.size,!0}};const p0=[`
@group(0) @binding(0) var picture: texture_2d<f32>;
@group(0) @binding(1) var<storage, read_write> pixels: array<u32>;
@group(0) @binding(2) var<storage, read_write> transparent: atomic<u32>;

@compute @workgroup_size(256)
fn process(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= arrayLength(&pixels)) { return; }
  let w = textureDimensions(picture).x;
  let pixel = textureLoad(picture, vec2i(i32(i % w), i32(i / w)), 0);
  if (pixel.a < 1.0) { atomicOr(&transparent, 1u); }
  pixels[i] = pack4x8unorm(pixel);
}`,`
@group(0) @binding(0) var picture: texture_storage_2d<rgba8unorm, write>;
@group(0) @binding(1) var<storage, read> pixels: array<u32>;

@compute @workgroup_size(256)
fn process(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= arrayLength(&pixels)) { return; }
  let w = textureDimensions(picture).x;
  textureStore(picture, vec2i(i32(i % w), i32(i / w)), unpack4x8unorm(pixels[i]));
}`];var m0=class{constructor(e,t,n){this.device=e,this.width=t,this.height=n,this.canvas=new OffscreenCanvas(t,n);let r=this.canvas.getContext(`webgpu`);if(!r)throw Error(`Offscreen WebGPU unavailable`);this.context=r,r.configure({device:e,format:`rgba8unorm`,usage:GPUTextureUsage.STORAGE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT,alphaMode:`opaque`}),this.input=e.createTexture({size:[t,n],format:`rgba8unorm`,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT})}dispose(){this.input.destroy(),this.context.unconfigure()}read(e,t,n,r,i){this.device.queue.copyExternalImageToTexture({source:n},{texture:this.input},[this.width,this.height]),this.dispatch(e,t,this.input,r,i)}write(e,t,n){this.dispatch(e,t,this.context.getCurrentTexture(),n)}dispatch(e,t,n,r,i){let a=e.beginComputePass();a.setPipeline(t),a.setBindGroup(0,this.device.createBindGroup({layout:t.getBindGroupLayout(0),entries:[{binding:0,resource:n.createView()},{binding:1,resource:{buffer:r}},...i?[{binding:2,resource:{buffer:i}}]:[]]})),a.dispatchWorkgroups(Math.ceil(this.width*this.height/256)),a.end()}};const h0=/* @__PURE__ */ new WeakMap;function g0(e,t,n){let r=h0.get(e);return h0.delete(e),r?.width===t&&r.height===n?r:(r?.dispose(),new m0(e,t,n))}function _0(e,t){!t||h0.has(e.device)?e.dispose():h0.set(e.device,e)}var ev=class{constructor(e){this.device=e,this.free=[],this.history=new f0,this.retained=0,this.pipelines=/* @__PURE__ */ new Map}pipeline(e){let t=this.pipelines.get(e);return t||(this.pipelines.size>=64&&this.pipelines.delete(this.pipelines.keys().next().value),t=this.device.createComputePipelineAsync({layout:`auto`,compute:{module:this.device.createShaderModule({code:e}),entryPoint:`process`}}),this.pipelines.set(e,t)),t}take(e,t){let n=this.free.findIndex(n=>n.size===e&&n.usage===t);return n<0?this.device.createBuffer({size:e,usage:t}):(this.retained-=e,this.free.splice(n,1)[0])}release(e){if(e.mapState!==`unmapped`&&e.unmap(),e.size>67108864)e.destroy();else for(this.free.push(e),this.retained+=e.size;this.retained>0x6000000||this.free.length>48;){let e=this.free.shift();this.retained-=e.size,e.destroy()}}};let tv=0,nv=!1,rv;function iv(){return rv??=(async()=>{let e=await navigator.gpu?.requestAdapter();if(!e)return null;let t=await e.requestDevice();return nv=e.info?.isFallbackAdapter===!0,t.lost.then(()=>{nv=!1,tv++,rv=void 0}),new ev(t)})().catch(()=>null)}function av(e){return`
@group(0) @binding(0) var<storage,read> src:array<u32>;
@group(0) @binding(1) var<storage,read_write> dst:array<u32>;
@group(0) @binding(2) var<storage,read> params:array<f32>;
@group(0) @binding(3) var<storage,read_write> tmp:array<u32>;
fn arg(i:u32)->f32{return params[i+4u];}
fn triple(i:u32)->vec3f{return vec3f(arg(i),arg(i+1u),arg(i+2u));}
fn dims()->vec2i{return vec2i(i32(params[0]),i32(params[1]));}
fn indexAt(q:vec2i)->u32{let p=clamp(q,vec2i(0),dims()-1);return u32(p.y*dims().x+p.x);}
fn sampleAt(q:vec2i)->vec4f{return unpack4x8unorm(src[indexAt(q)]);}
fn interpolate(p:vec2i,f:vec2f)->vec4f{
 return mix(mix(sampleAt(p),sampleAt(p+vec2i(1,0)),f.x),mix(sampleAt(p+vec2i(0,1)),sampleAt(p+1),f.x),f.y);
}
fn interpolateAt(q:vec2f)->vec4f{
 return interpolate(vec2i(floor(q)),fract(q));
}
// Match normalized RGBA8 linear texture reads on ANGLE Metal. The weights
// carry eight fractional bits and each resulting byte carries four.
fn filtered(v:vec4f)->vec4f{return round(v*4080.0)/4080.0;}
fn bilinear(q:vec2f)->vec4f{
 return filtered(interpolate(vec2i(floor(q)),round(fract(q)*256.0)/256.0));
}
fn light(c:vec3f)->vec3f{return select(c/12.92,pow((c+0.055)/1.055,vec3f(2.4)),c>=vec3f(0.04045));}
fn screen(c:vec3f)->vec3f{return select(c*12.92,1.055*pow(max(c,vec3f(0)),vec3f(1.0/2.4))-0.055,c>=vec3f(0.0031308));}
fn working(c:vec3f)->vec3f{if(params[2]>0.0){return light(c);}return c;}
fn shown(c:vec3f)->vec3f{if(params[2]>0.0){return screen(c);}return c;}
fn lum(c:vec3f)->f32{return dot(c,vec3f(0.2126,0.7152,0.0722));}
fn rounded(c:vec3f)->vec3f{return floor(clamp(c,vec3f(0),vec3f(1))*255.0+0.5)/255.0;}
fn storeFloat(i:u32,v:vec4f){tmp[2u*i]=pack2x16float(v.xy);tmp[2u*i+1u]=pack2x16float(v.zw);}
fn getFloat(i:u32)->vec4f{return vec4f(unpack2x16float(tmp[2u*i]),unpack2x16float(tmp[2u*i+1u]));}
`+(e.guard?`@group(0) @binding(4) var<storage, read_write> rejected: atomic<u32>;
fn uncertain() { atomicOr(&rejected, 1u); }
`:``)+(e.half?function(){if(c0)return c0;let e=ao()?.gl;if(!e||e.isContextLost())return s0;let t=as(e,`gpu:half`,1,1);if(!t)return c0=s0;let n=H(e,`#version 300 es
precision highp float;
uniform float value;
out vec4 pixel;
void main(){pixel=vec4(value);}`,[`value`]);try{let r=/* @__PURE__ */ new Float32Array(4);return K(e,t,1,1,n,()=>e.uniform1f(n.uniforms.value??null,.3),U(e)),e.readPixels(0,0,1,1,e.RGBA,e.FLOAT,r),c0=r[0]>0&&r[0]<.3?`
fn asHalf(value:vec4f) -> vec4f {
  let normal = bitcast<vec4f>(bitcast<vec4u>(value) & vec4u(0xffffe000u));
  let subnormal = trunc(value*16777216.0)/16777216.0;
  return select(subnormal,normal,abs(value) >= vec4f(0.00006103515625));
}
`:s0}finally{e.bindFramebuffer(e.FRAMEBUFFER,null),e.useProgram(null),e.deleteProgram(n.prog)}}():``)+(e.extra??``)+`
 @compute @workgroup_size(256)
 fn process(@builtin(global_invocation_id) global:vec3u){
  let i=global.x;if(i>=u32(params[3])){return;}
  let size=dims();let res=vec2f(size);
  let p=vec2i(i32(i)%size.x,i32(i)/size.x);
  let pos=vec2f(p)+0.5;
  let input=unpack4x8unorm(src[i]);
  var c=input.rgb;var alpha=input.a;
  // All bindings are present even on kernels without scratch or output.
  if(params[3]<0.0){dst[i]=tmp[i];}
  ${e.body}
  ${e.prepare?``:e.native?`dst[i]=pack4x8unorm(vec4f(c,alpha));`:`dst[i]=pack4x8unorm(vec4f(rounded(c),alpha));`}
 }`}const ov=av({args:[],prepare:!0,body:`
  let extent=vec2i(i32(arg(0)),i32(arg(1)));
  let point=vec2i(i32(i)%extent.x,i32(i)/extent.x);
  // Match canvas four-bit weights. It steps across a scanline at high
  // precision but maps each row center through the float inverse scale.
  let x=((point.x*2+1)*size.x*8-i32(arg(2)))/extent.x;
  let y=i32((f32(point.y)+0.5)*16.0*arg(3));
  let q=vec2i(x,y)-8;
  let v=interpolate(q/16,vec2f(q%vec2i(16))/16.0);
  dst[i]=pack4x8unorm(v);`});async function sv(e,t,n,r,i,a,o){let s=await iv();if(!s)return null;let{device:c}=s,l=e.flatMap(e=>e.passes),u=n*r*4,d=e.reduce((e,{history:t})=>e+(t?t.needsInput?2:1:0),0);if(o&&(a||d||o.width!==n||o.height!==r||Math.max(n,r)>c.limits.maxTextureDimension2D||u>33554432))return null;let f=Math.max(4,...l.map(e=>e.scratch??0)),p=/* @__PURE__ */ new Map;if(!o)for(let[t,n]of e.entries())(a||t===e.length-1||n.history||e[t+1]?.history?.needsInput)&&p.set(n.index,p.size*u);let m=l.some(e=>e.over),h=e.some(e=>e.from!==void 0),g=d+(o?4:2)+Number(m)+Number(h)+e.filter(e=>e.save).length,_=!!o||l.some(e=>e.guard),v=u*p.size,y=v+(_?4:0),b=y,x=0;for(let{preview:t}of e)if(t){let e=4*t.width*t.height;b+=e,x=Math.max(x,e)}if(Math.max(f,u*(d?2:1))>c.limits.maxStorageBufferBindingSize||v>67108864||f+g*u+b+x>268435456||l.some(e=>(e.count??n*r)>c.limits.maxComputeWorkgroupsPerDimension*256))return null;let S=await Promise.all(l.map(e=>s.pipeline(av(e)))),C=x?await s.pipeline(ov):null,w=o?await Promise.all(p0.map(e=>s.pipeline(e))):[],T,E=[];function D(e,t=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC){let n=s.take(e,t);return E.push(n),n}c.pushErrorScope(`validation`),c.pushErrorScope(`out-of-memory`);let O=!0,ee=!1;try{let a=D(u),l=D(u),d=D(f),g=D(b,GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST),k=/* @__PURE__ */ new Map,te=h?D(u):null,ne=m?D(u):null,re=x?D(x):null,A=y,j=c.createCommandEncoder(),M=_?D(4):null;M&&j.clearBuffer(M),o&&M?(T=g0(c,n,r)).read(j,w[0],o,a,M):c.queue.writeBuffer(a,0,t);let ie=/* @__PURE__ */ new Map;function ae(e,t,a,o,s,l=!1,u=d){let f=new Float32Array([n,r,+i,o,...s]),p=D(f.byteLength);c.queue.writeBuffer(p,0,f);let m=j.beginComputePass();m.setPipeline(e),m.setBindGroup(0,c.createBindGroup({layout:e.getBindGroupLayout(0),entries:[t,a,p,u,...l&&M?[M]:[]].map((e,t)=>({binding:t,resource:{buffer:e}}))})),m.dispatchWorkgroups(Math.ceil(o/256)),m.end()}let oe=0;for(let[t,i]of e.entries()){if(i.save){let e=D(u);j.copyBufferToBuffer(a,0,e,0,u),k.set(i.index,e)}i.from!==void 0&&te&&(j.copyBufferToBuffer(a,0,te,0,u),i.from!==i.index&&j.copyBufferToBuffer(k.get(i.from),0,a,0,u));let o=i.history,f=d;if(o){let e=o.needsInput?u*2:u,t=s.history.borrow(o,e);t?(E.push(t),f=t):(f=D(e),o.needsInput&&o.input&&c.queue.writeBuffer(f,0,o.input),o.output&&c.queue.writeBuffer(f,o.needsInput?u:0,o.output))}for(let e of i.passes)e.over&&ne?(ae(S[oe++],l,ne,n*r,e.args,!1,e.over===`input`?a:te),[l,ne]=[ne,l]):ae(S[oe++],a,l,e.count??n*r,e.args,e.guard,f);if(i.preview&&re&&C){let{width:e,height:t}=i.preview,a=+(Math.fround(1/Math.fround(e/n))<n/e),o=Math.fround(1/Math.fround(t/r));ae(C,l,re,e*t,[e,t,a,o]),j.copyBufferToBuffer(re,0,g,A,4*e*t),A+=4*e*t}o&&f.size<=33554432&&(o.needsInput&&j.copyBufferToBuffer(a,0,f,0,u),j.copyBufferToBuffer(l,0,f,o.needsInput?u:0,u),ie.set(i,f)),T&&t===e.length-1&&T.write(j,w[1],l);let m=p.get(i.index);m!==void 0&&j.copyBufferToBuffer(l,0,g,m,u),e[t+1]?.prefix||([a,l]=[l,a])}M&&j.copyBufferToBuffer(M,0,g,v,4),c.queue.submit([j.finish()]);let se=c.popErrorScope(),ce=c.popErrorScope();O=!1;let[le,ue]=await Promise.all([se,ce,g.mapAsync(GPUMapMode.READ)]);if(le||ue)throw Error(le?.message??ue?.message);let de=g.getMappedRange();if(ee=!0,M&&new Uint32Array(de,v,1)[0]!==0)return null;let N=[];for(let[e,t]of p)N[e]=de.slice(t,t+u);for(let[{history:e,index:n},r]of ie){let i=e.needsInput?n===0?t:N[n-1]:void 0;s.history.save(e.id,r,N[n],i)&&E.splice(E.indexOf(r),1)}let fe=/* @__PURE__ */ new Map;A=y;for(let{index:t,preview:n}of e)if(n){let e=A+4*n.width*n.height;fe.set(t,de.slice(A,e)),A=e}return{frames:N,previews:fe,output:T?.canvas.transferToImageBitmap()}}finally{O&&(c.popErrorScope(),c.popErrorScope()),T&&_0(T,ee);for(let e of E)ee?s.release(e):e.destroy()}}const cv=e=>Number.isInteger(e)&&e>=2&&e<=256;async function lv(e,t,n){let r=new Uint32Array(t.length+1);r[0]=e.byteLength/4;for(let[e,n]of t.entries())if(n?.kind===`invert`)r[e+1]=(n.red?255:0)|(n.green?65280:0)|(n.blue?0xff0000:0);else if(n?.kind===`gray`)r[e+1]=16777216;else if(n?.kind===`posterize`&&cv(n.levels))new Float32Array(r.buffer)[e+1]=255/(n.levels-1);else return null;let i=await iv();if(!i)return null;let{device:a}=i,o=await i.pipeline(`
@group(0) @binding(0) var<storage,read_write> pixels: array<u32>;
@group(0) @binding(1) var<storage,read> ops: array<u32>;
@compute @workgroup_size(256)
fn process(@builtin(global_invocation_id) id:vec3u) {
  let i=id.x;
  if(i>=ops[0]){return;}
  var c=pixels[i];
  for(var k=1u;k<arrayLength(&ops);k++){
    let op=ops[k];
    if(op==0x1000000u) {
      let y=((c&255u)+((c>>8u)&255u)+((c>>16u)&255u)+1u)/3u;
      c=(c&0xff000000u)|(y*65793u);
    }else if(op>=0x2000000u){
      let band=bitcast<f32>(op);
      let rgb=vec3u(c,c>>8u,c>>16u)&vec3u(255u);
      let level=floor(vec3f(rgb)/band+vec3f(0.5));
      let q=vec3u(floor(level*band+vec3f(0.5)));
      c=(c&0xff000000u)|q.r|(q.g<<8u)|(q.b<<16u);
    }else{ c=c^op; }
    if(arrayLength(&pixels)>ops[0]){pixels[(k-1u)*ops[0]+i]=c;}
  }
  if(arrayLength(&pixels)==ops[0]){pixels[i]=c;}
}`),s=e.byteLength*(n?t.length:1),c=Math.ceil(e.byteLength/1024);if(c>a.limits.maxComputeWorkgroupsPerDimension||s>a.limits.maxStorageBufferBindingSize)return null;let l=[];function u(e,t){let n=i.take(e,t);return l.push(n),n}a.pushErrorScope(`validation`),a.pushErrorScope(`out-of-memory`);let d=!0,f=!1;try{let i=u(s,GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST),l=u(r.byteLength,GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST),p=u(s,GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ);a.queue.writeBuffer(i,0,e),a.queue.writeBuffer(l,0,r);let m=a.createCommandEncoder(),h=m.beginComputePass();h.setPipeline(o),h.setBindGroup(0,a.createBindGroup({layout:o.getBindGroupLayout(0),entries:[i,l].map((e,t)=>({binding:t,resource:{buffer:e}}))})),h.dispatchWorkgroups(c),h.end(),m.copyBufferToBuffer(i,0,p,0,s),a.queue.submit([m.finish()]);let g=a.popErrorScope(),_=a.popErrorScope();d=!1;let[v,y]=await Promise.all([g,_,p.mapAsync(GPUMapMode.READ)]);if(v||y)return null;f=!0;let b=p.getMappedRange();return Array.from({length:n?t.length:1},(t,n)=>b.slice(n*e.byteLength,(n+1)*e.byteLength))}finally{d&&(a.popErrorScope(),a.popErrorScope());for(let e of l)f?i.release(e):e.destroy()}}var uv=/* @__PURE__ */ e({apply_channel_lut:()=>dv,default:()=>t2,error_diffuse_buffer:()=>fv,error_diffuse_custom_order:()=>pv,initSync:()=>e2,nearest_lab_precomputed:()=>mv,quantize_buffer_hsv:()=>hv,quantize_buffer_lab:()=>gv,quantize_buffer_oklab:()=>_v,quantize_buffer_rgb:()=>ey,quantize_buffer_rgb_approx:()=>ty,rgba2laba:()=>ny,rgba_laba_distance:()=>ry,rgba_nearest_lab_index:()=>iy,riemersma_dither:()=>ay});function dv(e,t,n,r,i){let a=X(e,$.__wbindgen_malloc),o=Q;var s=X(t,$.__wbindgen_malloc),c=Q;let l=X(n,$.__wbindgen_malloc),u=Q,d=X(r,$.__wbindgen_malloc),f=Q,p=X(i,$.__wbindgen_malloc),m=Q;$.apply_channel_lut(a,o,s,c,t,l,u,d,f,p,m)}function fv(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g,_,v,y,b){let x=X(e,$.__wbindgen_malloc),S=Q;var C=X(t,$.__wbindgen_malloc),w=Q;let T=Z(i,$.__wbindgen_malloc),E=Q,D=X(f,$.__wbindgen_malloc),O=Q,ee=X(p,$.__wbindgen_malloc),k=Q,te=Z(_,$.__wbindgen_malloc),ne=Q;$.error_diffuse_buffer(x,S,C,w,t,n,r,T,E,a,o,s,c,l,u,d,D,O,ee,k,m,h,g,te,ne,v,y,b)}function pv(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g,_,v,y){let b=X(e,$.__wbindgen_malloc),x=Q;var S=X(t,$.__wbindgen_malloc),C=Q;let w=my(i,$.__wbindgen_malloc),T=Q,E=hy(a,$.__wbindgen_malloc),D=Q,O=my(o,$.__wbindgen_malloc),ee=Q,k=my(s,$.__wbindgen_malloc),te=Q,ne=hy(c,$.__wbindgen_malloc),re=Q,A=X(d,$.__wbindgen_malloc),j=Q,M=X(f,$.__wbindgen_malloc),ie=Q,ae=Z(g,$.__wbindgen_malloc),oe=Q;$.error_diffuse_custom_order(b,x,S,C,t,n,r,w,T,E,D,O,ee,k,te,ne,re,l,u,A,j,M,ie,p,m,h,ae,oe,_,v,y)}function mv(e,t,n,r,i,a,o){let s=Z(r,$.__wbindgen_malloc),c=Q;return $.nearest_lab_precomputed(e,t,n,s,c,i,a,o)>>>0}function hv(e,t){let n=X(e,$.__wbindgen_malloc),r=Q,i=Z(t,$.__wbindgen_malloc),a=Q,o=$.quantize_buffer_hsv(n,r,i,a);var s=sy(o[0],o[1]).slice();return $.__wbindgen_free(o[0],+o[1],1),s}function gv(e,t,n,r,i){let a=X(e,$.__wbindgen_malloc),o=Q,s=Z(t,$.__wbindgen_malloc),c=Q,l=$.quantize_buffer_lab(a,o,s,c,n,r,i);var u=sy(l[0],l[1]).slice();return $.__wbindgen_free(l[0],+l[1],1),u}function _v(e,t){let n=X(e,$.__wbindgen_malloc),r=Q,i=Z(t,$.__wbindgen_malloc),a=Q,o=$.quantize_buffer_oklab(n,r,i,a);var s=sy(o[0],o[1]).slice();return $.__wbindgen_free(o[0],+o[1],1),s}function ey(e,t){let n=X(e,$.__wbindgen_malloc),r=Q,i=Z(t,$.__wbindgen_malloc),a=Q,o=$.quantize_buffer_rgb(n,r,i,a);var s=sy(o[0],o[1]).slice();return $.__wbindgen_free(o[0],+o[1],1),s}function ty(e,t){let n=X(e,$.__wbindgen_malloc),r=Q,i=Z(t,$.__wbindgen_malloc),a=Q,o=$.quantize_buffer_rgb_approx(n,r,i,a);var s=sy(o[0],o[1]).slice();return $.__wbindgen_free(o[0],+o[1],1),s}function ny(e,t,n,r,i,a,o){let s=$.rgba2laba(e,t,n,r,i,a,o);var c=function(e,t){return e>>>=0,uy().subarray(e/8,e/8+t)}(s[0],s[1]).slice();return $.__wbindgen_free(s[0],s[1]*8,8),c}function ry(e,t,n,r,i,a,o,s,c,l,u){return $.rgba_laba_distance(e,t,n,r,i,a,o,s,c,l,u)}function iy(e,t,n,r,i,a,o,s){let c=Z(i,$.__wbindgen_malloc),l=Q;return $.rgba_nearest_lab_index(e,t,n,r,c,l,a,o,s)>>>0}function ay(e,t,n,r,i,a,o,s,c,l,u,d,f,p){let m=X(e,$.__wbindgen_malloc),h=Q;var g=X(t,$.__wbindgen_malloc),_=Q;let v=Z(u,$.__wbindgen_malloc),y=Q;$.riemersma_dither(m,h,g,_,t,n,r,i,a,o,s,c,l,v,y,d,f,p)}function oy(){return{__proto__:null,"./rgba2laba_bg.js":{__proto__:null,__wbg___wbindgen_copy_to_typed_array_a4db337751e0b328:function(e,t,n){new Uint8Array(n.buffer,n.byteOffset,n.byteLength).set(sy(e,t))},__wbindgen_init_externref_table:function(){let e=$.__wbindgen_externrefs,t=e.grow(4);e.set(0,void 0),e.set(t+0,void 0),e.set(t+1,null),e.set(t+2,!0),e.set(t+3,!1)}}}}function sy(e,t){return e>>>=0,py().subarray(+e,+e+t)}let cy=null,ly=null;function uy(){return(ly===null||ly.byteLength===0)&&(ly=new Float64Array($.memory.buffer)),ly}let dy=null,fy=null;function py(){return(fy===null||fy.byteLength===0)&&(fy=new Uint8Array($.memory.buffer)),fy}function my(e,t){let n=t(e.length*4,4)>>>0;return((dy===null||dy.byteLength===0)&&(dy=new Uint32Array($.memory.buffer)),dy).set(e,n/4),Q=e.length,n}function X(e,t){let n=t(+e.length,1)>>>0;return py().set(e,+n),Q=e.length,n}function hy(e,t){let n=t(e.length*4,4)>>>0;return((cy===null||cy.byteLength===0)&&(cy=new Float32Array($.memory.buffer)),cy).set(e,n/4),Q=e.length,n}function Z(e,t){let n=t(e.length*8,8)>>>0;return uy().set(e,n/8),Q=e.length,n}let Q=0,$;function gy(e,t){return $=e.exports,cy=null,ly=null,dy=null,fy=null,$.__wbindgen_start(),$}async function _y(e,t){if(typeof Response==`function`&&e instanceof Response){if(typeof WebAssembly.instantiateStreaming==`function`)try{return await WebAssembly.instantiateStreaming(e,t)}catch(t){if(e.ok&&n(e.type)&&e.headers.get(`Content-Type`)!==`application/wasm`)console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n",t);else throw t}let r=await e.arrayBuffer();return await WebAssembly.instantiate(r,t)}{let n=await WebAssembly.instantiate(e,t);return n instanceof WebAssembly.Instance?{instance:n,module:e}:n}function n(e){switch(e){case`basic`:case`cors`:case`default`:return!0}return!1}}function e2(e){if($!==void 0)return $;e!==void 0&&(Object.getPrototypeOf(e)===Object.prototype?{module:e}=e:console.warn("using deprecated parameters for `initSync()`; pass a single object instead"));let t=oy();return e instanceof WebAssembly.Module||(e=new WebAssembly.Module(e)),gy(new WebAssembly.Instance(e,t),e)}async function t2(e){if($!==void 0)return $;e!==void 0&&(Object.getPrototypeOf(e)===Object.prototype?{module_or_path:e}=e:console.warn(`using deprecated parameters for the initialization function; pass a single object instead`)),e===void 0&&(e=new URL(new URL(`rgba2laba_bg-aHVtsR0P.wasm`,import.meta.url).href,``+import.meta.url));let t=oy();(typeof e==`string`||typeof Request==`function`&&e instanceof Request||typeof URL==`function`&&e instanceof URL)&&(e=fetch(e));let{instance:n,module:r}=await _y(await e,t);return gy(n,r)}export{cf as $,R as $n,rc as $t,og as A,aa as An,su as At,mh as B,ot as Bn,sl as Bt,u_ as C,hi as Cn,d as Cr,rd as Ct,i_ as D,_a as Dn,pu as Dt,o_ as E,mt as En,t as Er,fu as Et,ng as F,at as Fn,_l as Ft,th as G,I as Gn,nl as Gt,ch as H,ht as Hn,ll as Ht,eg as I,oi as In,gl as It,pm as J,nn as Jn,hc as Jt,um as K,gt as Kn,gc as Kt,_h as L,si as Ln,hl as Lt,cg as M,ci as Mn,iu as Mt,sg as N,_i as Nn,au as Nt,r_ as O,ui as On,lu as Ot,ig as P,me as Pn,tu as Pt,sm as Q,N as Qn,nc as Qt,hh as R,ai as Rn,eu as Rt,f_ as S,us as Sn,u as Sr,ld as St,c_ as T,gi as Tn,f as Tr,gu as Tt,sh as U,z as Un,pl as Ut,uh as V,na as Vn,cl as Vt,eh as W,gr as Wn,ul as Wt,dm as X,pe as Xn,ps as Xt,fm as Y,ra as Yn,pc as Yt,cm as Z,it as Zn,ms as Zt,e1 as _,ss as _n,v as _r,hd as _t,nv as a,ic as an,S as ar,lp as at,__ as b,rs as bn,r as br,dd as bt,o0 as c,G as cn,M as cr,up as ct,a1 as d,uo as dn,te as dr,tf as dt,hs as en,di as er,lf as et,g1 as f,U as fn,ae as fr,nf as ft,n1 as g,ds as gn,y as gr,_d as gt,r1 as h,H as hn,ue as hr,ef as ht,sv as i,ec as in,ga as ir,hp as it,dg as j,ia as jn,ru as jt,ag as k,et as kn,uu as kt,t0 as l,ao as ln,se as lr,of as lt,i1 as m,so as mn,ce as mr,af as mt,cv as n,gs as nn,ut as nr,rp as nt,u0 as o,K as on,le as or,fp as ot,c1 as p,oo as pn,oe as pr,rf as pt,lm as q,tn as qn,mc as qt,tv as r,_s as rn,mi as rr,mp as rt,l0 as s,as as sn,ie as sr,pp as st,lv as t,tc as tn,pi as tr,tp as tt,e0 as u,B as un,ee as ur,ep as ut,h_ as v,cs as vn,h as vr,gd as vt,l_ as w,li as wn,p as wr,_u as wt,d_ as x,os as xn,n as xr,od as xt,m_ as y,fs as yn,m as yr,fd as yt,gh as z,pt as zn,ml as zt};