import{n as e}from"./rolldown-runtime-BLXQ4ufn.js";var a=new Set;function t({kind:e,text:t}){if(typeof t!=`string`)throw Error(`Expected source text`);e===`Program`&&a.add(t)}var c=({kind:e,text:t})=>e===`Custom shader`||a.has(t);function i(e,t){if(e!==`Program`&&e!==`Custom shader`)return null;let n=t?.[e===`Program`?`program`:`shader`];return typeof n==`string`?{kind:e,text:n}:null}function n(e){let t=i(e.name,e.options);return t&&!c(t)?t:null}var o=`RGB_APPROX`,s=`OKLAB`,r={AUTO:`AUTO`,PIXELATED:`PIXELATED`},l=`ACTION`,u=`BOOL`,d=`ENUM`,f=`RANGE`,p=`STRING`,m=`TEXT`,h=`PALETTE`,g=`COLOR`,_=`COLOR_ARRAY`,v=`CURVE`,y=`THRESHOLD_MAP_PREVIEW`,b={type:d,options:[{name:`RGB`,value:`RGB`,desc:`Plain distance between RGB values. Fast, but can pick odd hues.`},{name:`RGB (perceptual approx.)`,value:o,desc:`RGB weighted for how eyes see each channel. A quick, good match.`},{name:`HSV`,value:`HSV`,desc:`Compares hue, saturation and brightness.`},{name:`Lab`,value:`LAB`,desc:`Matches color differences as people see them.`},{name:`OKLab`,value:s,desc:`Like Lab, with steadier hues, especially in blues.`}],default:o},x={type:d,options:[{name:`Auto`,value:r.AUTO},{name:`Pixelated`,value:r.PIXELATED,desc:`Keeps hard pixel edges when scaled.`}],default:r.AUTO},S=0,C=new Set,w=new Set,T=new Set,E=new Set,ee=()=>S;function D(e){if(e!==S||w.size)throw Error(`Graphics context interrupted`);for(let e of C)if(e.isContextLost?.())throw Error(`Graphics context interrupted`)}function te(e){return T.add(e),()=>{T.delete(e)}}function ne(e){E.add(e)}function re(e,t,n,r=!0){e.addEventListener&&(C.add(t),e.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),w.add(t),S++}),e.addEventListener(`webglcontextrestored`,()=>{if(w.delete(t)){if(S++,n(),r)for(let e of E)e();if(t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!0),!w.size)for(let e of T)e()}}))}var ie=e=>w.has(e)||e.isContextLost?.(),ae=64,oe=4,se=e=>{let t=e.length/4;return Array.from({length:ae},(n,r)=>{let i=Math.floor((r+.5)/ae*t)*4;return(e[i]+e[i+1]+e[i+2])/3})},ce=e=>e._chainIndex??0,le=()=>{let e=new Map;return(t,n,r,i)=>{let{_frameIndex:a=0,_isAnimating:o}=t,s=ce(t),c=e.get(s),l=o?null:i(),u=l?se(l):null,d=0;if(u&&c?.marks)for(let e=0;e<ae;e++)d+=Math.abs(u[e]-c.marks[e])/ae;return e.set(s,{width:n,height:r,frame:a,marks:u??c?.marks??null}),!c||c.width!==n||c.height!==r||a<=c.frame||d>oe}},ue=32,de=240,fe=0,pe=[],me=()=>{if((fe+=1)%60==0)for(let e of pe)e()},he=(e,t)=>{let n=new Map,r=0;return pe.push(e=>{if(e)n.clear();else for(let[e,{state:r,run:i}]of n)fe-i<=de||(n.delete(e),t?.(r,e))}),i=>{let a=ce(i);r+=1;let o=n.get(a)??{state:e(),used:r,run:fe};o.used=r,o.run=fe,n.set(a,o);for(let[e,{state:i,used:a}]of n)r-a<=ue||(n.delete(e),t?.(i,e));return o.state}};ne(()=>{for(let e of pe)e(!0)});var ge=(e,t,n)=>Math.max(e,Math.min(t,n)),_e=(e,t,n)=>(t*n+e)*4,et=(e,t,n,r,i,a=[0,0,0,0])=>{let o=_e(Math.round(ge(0,t-1,r)),Math.round(ge(0,n-1,i)),t);return a[0]=e[o]??0,a[1]=e[o+1]??0,a[2]=e[o+2]??0,a[3]=e[o+3]??0,a},tt=(e,t,n,r,i,a=[0,0,0,0])=>{let o=ge(0,t-1,r),s=ge(0,n-1,i),c=Math.floor(o),l=Math.floor(s),u=Math.min(t-1,c+1),d=Math.min(n-1,l+1),f=o-c,p=s-l,m=_e(c,l,t),h=_e(u,l,t),g=_e(c,d,t),_=_e(u,d,t),v=(1-f)*(1-p),y=f*(1-p),b=(1-f)*p,x=f*p;return a[0]=Math.round((e[m]??0)*v+(e[h]??0)*y+(e[g]??0)*b+(e[_]??0)*x),a[1]=Math.round((e[m+1]??0)*v+(e[h+1]??0)*y+(e[g+1]??0)*b+(e[_+1]??0)*x),a[2]=Math.round((e[m+2]??0)*v+(e[h+2]??0)*y+(e[g+2]??0)*b+(e[_+2]??0)*x),a[3]=Math.round((e[m+3]??0)*v+(e[h+3]??0)*y+(e[g+3]??0)*b+(e[_+3]??0)*x),a},nt=(e,t,n)=>(e+n*t)*4,rt=(e,t,n,r,i,a)=>{e[t]=n,e[t+1]=r,e[t+2]=i,e[t+3]=a},O={RGB:`RGB`,RED:`RED`,GREEN:`GREEN`,BLUE:`BLUE`,LUMA:`LUMA`,HUE:`HUE`,HSV_SATURATION:`HSV_SATURATION`,VALUE:`VALUE`,HSL_SATURATION:`HSL_SATURATION`,LIGHTNESS:`LIGHTNESS`},k=e=>Math.max(0,Math.min(255,Math.round(e))),it=e=>Math.max(0,Math.min(1,e)),at=(e,t,n)=>Math.max(e,Math.min(t,n)),A=(e,t)=>e[t]??0,ot=(e,t)=>e[t]??{dx:0,dy:0,magnitude:0,motionStrength:0,confidence:0,error:1},st=(e,t,n)=>{let r=(e%360+360)%360,i=n*t,a=i*(1-Math.abs(r/60%2-1)),o=n-i,s,c,l;return r<60?[s,c,l]=[i,a,0]:r<120?[s,c,l]=[a,i,0]:r<180?[s,c,l]=[0,i,a]:r<240?[s,c,l]=[0,a,i]:r<300?[s,c,l]=[a,0,i]:[s,c,l]=[i,0,a],[k((s+o)*255),k((c+o)*255),k((l+o)*255)]},ct=(e,t,n,r,i=!0)=>st(Math.atan2(-t,e)/(Math.PI*2)*360,Math.max(.35,r),i?Math.max(.25,n):.95),j=(e,t,n,r,i,a,o,s,c=255)=>{let l=Math.round(r),u=Math.round(i),d=Math.round(a),f=Math.round(o),p=Math.abs(d-l),m=Math.abs(f-u),h=l<d?1:-1,g=u<f?1:-1,_=p-m;for(;l>=0&&l<t&&u>=0&&u<n&&rt(e,nt(l,u,t),s[0],s[1],s[2],c),l!==d||u!==f;){let e=_*2;e>-m&&(_-=m,l+=h),e<p&&(_+=p,u+=g)}},lt=(e,t,n,r,i,a,o,s,c,l=255)=>{let u=a-r,d=o-i,f=Math.sqrt(u*u+d*d);if(f<.05)return;if(c===`LINE`){j(e,t,n,r,i,a,o,s,l);return}let p=u/f,m=d/f,h=-m,g=Math.max(2,Math.min(6,f*.35)),_=r-p*Math.min(1.2,f*.08),v=i-m*Math.min(1.2,f*.08);if(c===`DOT`)j(e,t,n,_,v,a,o,s,l),j(e,t,n,r-1,i,r+1,i,s,l),j(e,t,n,r,i-1,r,i+1,s,l);else if(c===`NEEDLE`){j(e,t,n,_,v,a,o,s,l);let r=a-p*g,i=o-m*g;j(e,t,n,a,o,r+h*g*.35,i+p*g*.35,s,l),j(e,t,n,a,o,r-h*g*.35,i-p*g*.35,s,l)}else if(c===`TRIANGLE`){let r=a-p*g,i=o-m*g;j(e,t,n,_,v,r,i,s,l),j(e,t,n,a,o,r+h*g*.55,i+p*g*.55,s,l),j(e,t,n,a,o,r-h*g*.55,i-p*g*.55,s,l),j(e,t,n,r+h*g*.55,i+p*g*.55,r-h*g*.55,i-p*g*.55,s,l)}else j(e,t,n,_,v,a,o,s,l),j(e,t,n,a,o,a-p*g+h*g*.5,o-m*g+p*g*.5,s,l),j(e,t,n,a,o,a-p*g-h*g*.5,o-m*g-p*g*.5,s,l)},ut=(e,t,n,r,i,a,o,s,c,l,u=null,d=null,f=0,p=1/0,m=0)=>{let h=0,g=0,_=m>0?m:0;for(let m=0;m<o;m+=1){let v=a+m;if(v>=r)break;let y=at(0,r-1,v+c),b=v*n,x=y*n;for(let r=0;r<o;r+=1){let a=i+r;if(a>=n)break;let o=nt(a,v,n),c=at(0,n-1,a+s);if(l===O.RGB){let r=nt(c,y,n);h+=Math.abs(A(e,o)-A(t,r)),h+=Math.abs(A(e,o+1)-A(t,r+1)),h+=Math.abs(A(e,o+2)-A(t,r+2)),g+=3}else{let r=b+a,i=x+c,s=nt(c,y,n),p=u?u[r]??0:l===O.RED?A(e,o):l===O.GREEN?A(e,o+1):l===O.BLUE?A(e,o+2):A(e,o)*.2126+A(e,o+1)*.7152+A(e,o+2)*.0722,m=d?d[i]??0:l===O.RED?A(t,s):l===O.GREEN?A(t,s+1):l===O.BLUE?A(t,s+2):A(t,s)*.2126+A(t,s+1)*.7152+A(t,s+2)*.0722,_=Math.abs(p-m);h+=f>0?Math.min(_,f-_):_,g+=1}if(g>0&&h>p*(_>0?_:g))return h/g}}return g>0?h/g:1/0},dt=(e,t,n,r,i,a,o,s,c,l,u)=>{let d=0;for(let f=a;f<s;f+=1){let a=f*n,s=at(0,r-1,f+l)*n;for(let r=i;r<o;r+=1){let i=r+c,o=i<0?0:i>=n?n-1:i,l=e[a+r]-t[s+o];if((d+=l<0?-l:l)>u)return 1/0}}return d},ft=(e,t,n,r,i)=>{let a=Math.sqrt(e*e+t*t);return{dx:e,dy:t,magnitude:a,motionStrength:it(a/Math.max(1,r)),confidence:it((i-n)/Math.max(1,i)),error:n}},pt=(e,t,n,r,i,a,o,s,c,l,u=null)=>{let d=0,f=0,p=u?.currentScalar||null,m=u?.previousScalar||null,h=u?.circularRange||0,g=u?.scale??1,_=l===O.RGB?3:1,v=Math.max(0,Math.min(o,n-i))*Math.max(0,Math.min(o,r-a))*_,y=ut(e,t,n,r,i,a,o,0,0,l,p,m,h,1/0,v),b=p&&m&&h===0&&v>0;for(let c=-s;c<=s&&y>0;c+=1)for(let u=-s;u<=s;u+=1){if(u===0&&c===0)continue;if(b){let e=dt(p,m,n,r,i,a,Math.min(n,i+o),Math.min(r,a+o),u,c,y*v)/v;e<y&&(y=e,d=u,f=c);continue}let s=ut(e,t,n,r,i,a,o,u,c,l,p,m,h,y,v);s<y&&(y=s,d=u,f=c)}return ft(d,f,y/g,s,c)},mt=(e,t,n,r,i)=>{if(r<=0)return e.map(e=>({...e}));let a=Array(e.length);for(let o=0;o<n;o+=1)for(let s=0;s<t;s+=1){let c=0,l=0,u=0,d=0,f=0;for(let r=-1;r<=1;r+=1){let i=o+r;if(!(i<0||i>=n))for(let n=-1;n<=1;n+=1){let a=s+n;if(a<0||a>=t)continue;let o=ot(e,i*t+a),p=n===0&&r===0?2:1;c+=o.dx*p,l+=o.dy*p,u+=o.confidence*p,d+=o.error*p,f+=p}}let p=ot(e,o*t+s),m=c/f,h=l/f,g=p.dx*(1-r)+m*r,_=p.dy*(1-r)+h*r,v=Math.sqrt(g*g+_*_);a[o*t+s]={dx:g,dy:_,magnitude:v,motionStrength:it(v/Math.max(1,i)),confidence:p.confidence*(1-r)+u/f*r,error:p.error*(1-r)+d/f*r}}return a},ht=(e,t,n)=>{if(!t||n<=0||t.length!==e.length)return e.map(e=>({...e}));let r=Array(e.length);for(let i=0;i<e.length;i+=1){let a=ot(e,i),o=ot(t,i),s=a.dx*(1-n)+o.dx*n,c=a.dy*(1-n)+o.dy*n,l=Math.sqrt(s*s+c*c);r[i]={dx:s,dy:c,magnitude:l,motionStrength:a.motionStrength*(1-n)+o.motionStrength*n,confidence:a.confidence*(1-n)+o.confidence*n,error:a.error*(1-n)+o.error*n}}return r},gt=e=>{let t=new Float32Array(e.length*4);for(let n=0;n<e.length;n+=1){let r=n*4,i=ot(e,n);t[r]=i.dx,t[r+1]=i.dy,t[r+2]=i.confidence,t[r+3]=i.motionStrength}return t},_t=e=>{let t=0;for(let n=0;n<e.length;n+=1)t+=e[n]?.length??0;let n=new Float32Array(t*4),r=0;for(let t=0;t<e.length;t+=1){let i=e[t]??[];for(let e=0;e<i.length;e+=1){let t=ot(i,e);n[r]=t.dx,n[r+1]=t.dy,n[r+2]=t.confidence,n[r+3]=t.motionStrength,r+=4}}return n},en=(e,t)=>{if(!e||e.length!==t*4)return;let n=Array(t);for(let r=0;r<t;r+=1){let t=r*4,i=e[t]??0,a=e[t+1]??0,o=e[t+2]??0,s=e[t+3]??0;n[r]={dx:i,dy:a,magnitude:Math.sqrt(i*i+a*a),confidence:o,motionStrength:s,error:Math.max(0,1-o)}}return n},tn=(e,t)=>{for(let n=0;n<e.length;n+=4)e[n]=k((e[n]??0)*t),e[n+1]=k((e[n+1]??0)*t),e[n+2]=k((e[n+2]??0)*t),e[n+3]=255},nn=(e,t,n)=>{for(let r=0;r<e.length;r+=4)e[r]=k((e[r]??0)+(t[r]??0)*n),e[r+1]=k((e[r+1]??0)+(t[r+1]??0)*n),e[r+2]=k((e[r+2]??0)+(t[r+2]??0)*n),e[r+3]=255},rn=(e,t=12,n=12,r=14)=>{for(let i=0;i<e.length;i+=4)e[i]=t,e[i+1]=n,e[i+2]=r,e[i+3]=255},an=e=>{e.clear()},on=(e,t,n)=>e instanceof ArrayBuffer?{pixels:new Uint8ClampedArray(e),width:t,height:n}:{pixels:new Uint8ClampedArray(e.imageData),width:e.width,height:e.height},sn=`modulepreload`,cn={},ln={},un=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},dn=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=function(e,t){return new URL(e,t).href}(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=i.pathname.endsWith(`.css`);return un(cn,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?ln[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:sn,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete ln[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(ln[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},fn=(e,t,n)=>dn(e,t,n).then(e=>e?.()),pn=new Float32Array(256);for(let e=0;e<256;e++){let t=e/255;pn[e]=t<=.04045?t/12.92:((t+.055)/1.055)**2.4}var mn=e=>ai(ti(0,255,e)),hn=e=>{let t=e<=.0031308?e*12.92:1.055*e**(1/2.4)-.055;return Math.round(Math.max(0,Math.min(1,t))*255)},gn=e=>{let t=new Float32Array(e.length);for(let n=0;n<e.length;n+=4)t[n]=pn[e[n]??0]??0,t[n+1]=pn[e[n+1]??0]??0,t[n+2]=pn[e[n+2]??0]??0,t[n+3]=(e[n+3]??0)/255;return t},_n=(e,t)=>{for(let n=0;n<e.length;n+=4)t[n]=hn(e[n]??0),t[n+1]=hn(e[n+1]??0),t[n+2]=hn(e[n+2]??0),t[n+3]=Math.round(Math.max(0,Math.min(1,e[n+3]??0))*255)},er=[0,0,0,0],tr=[0,0,0,0],nr=e=>(er[0]=mn(M(e,0)),er[1]=mn(M(e,1)),er[2]=mn(M(e,2)),er[3]=M(e,3)/255,er),rr=e=>(tr[0]=hn(M(e,0)),tr[1]=hn(M(e,1)),tr[2]=hn(M(e,2)),tr[3]=Math.round(Math.max(0,Math.min(1,M(e,3)))*255),tr),ir=new Uint8Array(256),ar=new Uint8Array(256);for(let e=0;e<256;e++)ir[e]=Math.round((pn[e]??0)*255);{let e=Array.from({length:256},()=>[]);for(let t=0;t<256;t++)e[ir[t]??0]?.push(t);for(let t=0;t<256;t++){let n=e[t]??[];ar[t]=n.length>0?n[Math.floor(n.length/2)]??0:0}ar.length>0&&(ar[0]=0),ar.length>255&&(ar[255]=255)}var M=(e,t)=>e[t]??0,N=(e,t=0)=>[M(e,t),M(e,t+1),M(e,t+2),M(e,t+3)],or=(e,t)=>N(e[t]??[],0),sr=(e,t,n)=>typeof e?.getColor==`function`?e.getColor(t,n):t,cr=(e,t,n)=>{if(typeof e?.getColor!=`function`)return t;let r=rr(t);return nr(e.getColor(r,n))},lr=(e,t,n,r)=>{if(!r)return e.getColor(t,n);let i=rr(t);return nr(e.getColor(i,n))},ur=e=>Number.isInteger(e)&&e>=0&&e<=255,dr=e=>{let t=new Map;return(n,r)=>{let i=M(n,0),a=M(n,1),o=M(n,2),s=M(n,3);if(r!==void 0||!ur(i)||!ur(a)||!ur(o)||!ur(s))return e(n,r);let c=(i<<24|a<<16|o<<8|s)>>>0,l=t.get(c);if(l!==void 0)return l;let u=e(n,r);return t.size>=65536&&t.clear(),t.set(c,u),u}},fr=!1,pr=()=>fr,mr=e=>{mi=e.nearest_lab_precomputed,hi=e.quantize_buffer_rgb,gi=e.quantize_buffer_lab,_i=e.quantize_buffer_rgb_approx,ea=e.quantize_buffer_hsv,ta=e.quantize_buffer_oklab,na=e.error_diffuse_buffer,ra=e.error_diffuse_custom_order,ia=e.riemersma_dither,aa=e.apply_channel_lut,fr=!0};fn(()=>Promise.resolve().then(()=>c2).then(e=>async()=>(await e.default(),mr(e),!0)),void 0,import.meta.url).catch(e=>(console.error(`WASM module failed to load, using JS fallback:`,e),!1));var hr=(e=0,t=0)=>{let n=document.createElement(`canvas`);return e>0&&(n.width=e),t>0&&(n.height=t),n.getContext(`2d`,{willReadFrequently:!0}),n},gr=e=>e.getContext(`2d`,{willReadFrequently:!0}),_r=e=>{let t=e/255;return t<=.04045?t/12.92:((t+.055)/1.055)**2.4},ei=(e,t=!0)=>{let[n,r,i,a]=N(e),[o,s,c]=t?[_r(n),_r(r),_r(i)]:[n/255,r/255,i/255];return(.299*o+.587*s+.114*c)*a},ti=(e,t,n)=>Math.max(e,Math.min(t,n)),P=(e,t,n,r)=>[e,t,n,r],ni={CIE_1931:{D65:{x:95.047,y:100,z:108.883}},CIE_1964:{D65:{x:94.811,y:100,z:107.304}}},ri=e=>{let[t,n,r,i]=N(e),a=t/255,o=n/255,s=r/255,c=i/255,l,u,d=Math.min(a,o,s),f=Math.max(a,o,s),p=f-d;if(p>0)u=p/f;else return l=u=0,[l,u,f,c];return l=a===f?(o-s)/p:o===f?2+(s-a)/p:4+(a-o)/p,(l*=60)<0&&(l+=360),[l,u,f,c]},ii=e=>{let t=e/255;return t>.04045?((t+.055)/1.055)**2.4:t/12.92},ai=e=>ur(e)?pn[e]:ii(e),oi=(e,t=ni.CIE_1931.D65)=>{let[n,r,i,a]=N(e),o=ai(n)*100,s=ai(r)*100,c=ai(i)*100,l=o*.4124+s*.3576+c*.1805,u=o*.2126+s*.7152+c*.0722,d=o*.0193+s*.1192+c*.9505;return l/=t.x,u/=t.y,d/=t.z,l=l>.008856?l**(1/3):l*7.787+16/116,u=u>.008856?u**(1/3):u*7.787+16/116,d=d>.008856?d**(1/3):d*7.787+16/116,[116*u-16,500*(l-u),200*(u-d),a]},si=e=>{let[t,n,r,i]=N(e),a=ai(t),o=ai(n),s=ai(r),c=.4122214708*a+.5363325363*o+.0514459929*s,l=.2119034982*a+.6806995451*o+.1073969566*s,u=.0883024619*a+.2817188376*o+.6299787005*s,d=Math.cbrt(c),f=Math.cbrt(l),p=Math.cbrt(u);return[.2104542553*d+.793617785*f-.0040720468*p,1.9779984951*d-2.428592205*f+.4505937099*p,.0259040371*d+.7827717662*f-.808675766*p,i]},ci=()=>(console.error(`WASM module not loaded!`),0),li=()=>(console.error(`WASM module not loaded!`),new Uint8Array),ui=()=>(console.error(`WASM module not loaded!`),new Uint8Array),di=()=>{console.error(`WASM module not loaded!`)},fi=()=>{console.error(`WASM module not loaded!`)},pi=()=>{console.error(`WASM module not loaded!`)},mi=ci,hi=li,gi=li,_i=li,ea=li,ta=li,na=ui,ra=di,ia=fi,aa=pi,oa=dr(oi),sa=dr(si),ca=null,la=null,ua=null,da,fa=null,pa=(e,t,n=ni.CIE_1931.D65)=>{if(fa!==t||da?.x!==n.x||da.y!==n.y||da.z!==n.z){ua=new Float64Array(t.length*3);for(let e=0;e<t.length;e++){let r=oi(or(t,e),n);ua[e*3]=r[0]??0,ua[e*3+1]=r[1]??0,ua[e*3+2]=r[2]??0}fa=t,da={...n}}return mi(M(e,0),M(e,1),M(e,2),ua,n.x,n.y,n.z)},F=e=>{if(la!==e){ca=new Float64Array(e.length*4);for(let t=0;t<e.length;t++){let[n,r,i,a]=or(e,t);ca[t*4]=n,ca[t*4+1]=r,ca[t*4+2]=i,ca[t*4+3]=a}la=e}return ca},ma=(e,t)=>hi(e,F(t)),ha=(e,t,n=ni.CIE_1931.D65)=>gi(e,F(t),n.x,n.y,n.z),ga=(e,t)=>_i(e,F(t)),_a=(e,t)=>ea(e,F(t)),eo=(e,t)=>ta(e,F(t)),to=e=>e?.options?.colorDistanceAlgorithm??e?.defaults?.colorDistanceAlgorithm??null,no=new Set,ro=new Set,io=new Map,ao=new Map,oo=new Set,so=(e,t)=>{let n=ao.get(e);n||(n=new Set,ao.set(e,n));let r=n.size;n.add(t),n.size!==r&&oo.forEach(e=>{try{e()}catch{}})},co=(e,t,n)=>{ro.add(e);let r=`${t?`WASM`:`JS`} (${n})`;io.set(e,{didWasm:t,reason:n,label:r}),so(e,t?`WASM`:`JS`);let i=`${e}|${t}|${n}`;no.has(i)||(no.add(i),console.info(`[filter:${e}] ${r}`))},lo=(e,t,n)=>{ro.add(e);let r=`${t} (${n})`;io.set(e,{didWasm:!0,reason:`${t} ${n}`,label:r}),so(e,t);let i=`${e}|${t}|${n}`;no.has(i)||(no.add(i),console.info(`[filter:${e}] ${r}`))},uo=(e,t)=>{if(ro.has(e))return;ro.add(e);let n=[];t?.noWASM&&n.push(`no WASM: ${t.noWASM}`),t?.noGL&&n.push(`no GL: ${t.noGL}`);let r=n.length>0?n.join(`; `):`no wasm/gpu path`,i=`JS (${r})`;io.set(e,{didWasm:!1,reason:r,label:i}),so(e,`JS`),console.info(`[filter:${e}] ${i}`)},fo=()=>new Map(io),po={LEVELS:0,RGB:1,RGB_APPROX:2,HSV:3,LAB:4,OKLAB:5},mo=e=>{switch(e){case`RGB`:return po.RGB;case o:return po.RGB_APPROX;case`HSV`:return po.HSV;case`LAB`:return po.LAB;case s:return po.OKLAB;default:return null}},ho=(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g,_,v=ni.CIE_1931.D65)=>na(e,t,n,r,i,a,o,s,c,l,u,d,f??go,p??go,m,h,g,_?F(_):new Float64Array,v.x,v.y,v.z),go=new Uint8Array,_o=(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g,_=ni.CIE_1931.D65)=>ra(e,t,n,r,i,a,o,s,c,l,u,d??go,f??go,p,m,h,g?F(g):new Float64Array,_.x,_.y,_.z),es=(e,t,n,r,i,a,o,s,c,l,u,d=ni.CIE_1931.D65)=>ia(e,t,n,r,i,a,o,s,c,l,u?F(u):new Float64Array,d.x,d.y,d.z),ts={RENORMALIZE:0,CLAMPED:1,DROP:2,ROTATE:3,SYMMETRIC:4},ns={BOUSTROPHEDON:0,REVERSE:1,BLOCK2:2,BLOCK3:3,BLOCK4:4,BLOCK8:5,TRIANGULAR:6,GRAYCODE:7,BITREVERSE:8,PRIME:9,RANDOM:10},rs=(e,t=ni.CIE_1931.D65)=>{let[n,r,i,a]=N(e),o=(n+16)/116,s=r/500+o,c=o-i/200;o=o**3>.008856?o**3:(o-16/116)/7.787,s=s**3>.008856?s**3:(s-16/116)/7.787,c=c**3>.008856?c**3:(c-16/116)/7.787,s*=t.x,o*=t.y,c*=t.z,s/=100,o/=100,c/=100;let l=s*3.2406+o*-1.5372+c*-.4986,u=s*-.9689+o*1.8758+c*.0415,d=s*.0557+o*-.204+c*1.057;return l=l>.0031308?1.055*l**(1/2.4)-.055:12.92*l,u=u>.0031308?1.055*u**(1/2.4)-.055:12.92*u,d=d>.0031308?1.055*d**(1/2.4)-.055:12.92*d,l=ti(0,255,Math.round(l*255)),u=ti(0,255,Math.round(u*255)),d=ti(0,255,Math.round(d*255)),[l,u,d,a]},is=(e,t,n)=>{let[r,i,a]=N(e),[c,l,u]=N(t);switch(n){case`RGB`:return(r-c)**2+(i-l)**2+(a-u)**2;case`LAB`:{let n=oa(e),r=oi(t);return((r[0]??0)-(n[0]??0))**2+((r[1]??0)-(n[1]??0))**2+((r[2]??0)-(n[2]??0))**2}case s:{let n=sa(e),r=si(t);return((r[0]??0)-(n[0]??0))**2+((r[1]??0)-(n[1]??0))**2+((r[2]??0)-(n[2]??0))**2}case o:{let e=(r+c)/2,t=r-c,n=i-l,o=a-u,s=(2+e/256)*t**2,d=4*n**2,f=(2+(255-e)/256)*o**2;return s+d+f}case`HSV`:{let n=ri(e),r=ri(t),i=Math.min(Math.abs((r[0]??0)-(n[0]??0)),360-Math.abs((r[0]??0)-(n[0]??0)))/180,a=Math.abs((r[1]??0)-(n[1]??0)),o=Math.abs((r[2]??0)-(n[2]??0));return i**2+a**2+o**2}default:return-1}},as=(e,t,n,r,i=`RGB`)=>{let[a,o,s,c]=N(e),l={r:{min:a,max:a},g:{min:o,max:o},b:{min:s,max:s},a:{min:c,max:c}},u=[];for(let t=0;t<e.length;t+=4){let[n,r,a,o]=N(e,t),s=P(n,r,a,o),c=i===`RGB`?s:oa(s),d=c[0],f=c[1],p=c[2],m=c[3];l.r.min=d<l.r.min?d:l.r.min,l.r.max=d>l.r.max?d:l.r.max,l.g.min=f<l.g.min?f:l.g.min,l.g.max=f>l.g.max?f:l.g.max,l.b.min=p<l.b.min?p:l.b.min,l.b.max=p>l.b.max?p:l.b.max,l.a.min=m<l.a.min?m:l.a.min,l.a.max=m>l.a.max?m:l.a.max,u.push(c)}let d=[{channel:0,range:l.r.max-l.r.min},{channel:1,range:l.g.max-l.g.min},{channel:2,range:l.b.max-l.b.min},{channel:3,range:l.a.max-l.a.min}].sort((e,t)=>t.range-e.range),f=(e,t,n,i,a,o)=>{if(e.length<=1)return e.length===0?[]:[e[0]??[0,0,0,0]];let s=t[i%(a?3:4)]??{channel:0,range:0};e.sort((e,t)=>(t[s.channel]??0)-(e[s.channel]??0));let c=Math.floor(e.length/2);if(n<=0)switch(r){case`AVERAGE`:{let t=[0,0,0,0];return e.forEach(n=>{t[0]+=(n[0]??0)/e.length,t[1]+=(n[1]??0)/e.length,t[2]+=(n[2]??0)/e.length,t[3]+=(n[3]??0)/e.length}),[t.map(e=>Math.floor(e))]}case`FIRST`:return[e[0]??[0,0,0,0]];default:case`MID`:return[e[c]??[0,0,0,0]]}return[e.slice(0,c),e.slice(c,e.length)].map(e=>f(e,t,n-1,i+1,a,o)).reduce((e,t)=>e.concat(t),[])},p=f(u,d,t,0,n,r).filter(e=>e!=null);return i===`RGB`?p:i===`LAB`?p.map(e=>rs(e)):[]},os=(e,t)=>{if(e.length<=t)return e;let n=new Uint8ClampedArray(e.length*4);for(let t=0;t<e.length;t++)n[t*4]=e[t][0],n[t*4+1]=e[t][1],n[t*4+2]=e[t][2],n[t*4+3]=e[t][3]??255;let r=as(n,Math.max(1,Math.floor(Math.log2(t))),!0,`MID`,`RGB`),i=new Set,a=[];for(let e of r){let t=`${e[0]},${e[1]},${e[2]}`;i.has(t)||(i.add(t),a.push([e[0],e[1],e[2],e[3]??255]))}return a.slice(0,t)},ss=(e,t)=>e.map(e=>e.map(e=>e&&e*t)),cs=(e,t,n)=>(e+n*t)*4,ls=(e,t,n,r,i,a)=>{t<e.length&&(e[t]=n),t+1<e.length&&(e[t+1]=r),t+2<e.length&&(e[t+2]=i),t+3<e.length&&(e[t+3]=a)},us=6,ds=67108864,fs=64,ps=0,ms=0,I=new Map,hs=new WeakSet,gs={allocations:0,reuses:0,releases:0},_s=()=>({...gs,pooled:ms,pooledBytes:ps,buckets:I.size}),ec=(e,t)=>`${e}x${t}`,tc=e=>{e.width=0,e.height=0},nc=()=>{let e=I.entries().next().value;if(!e)return;let[t,n]=e,r=n.shift();--ms,ps-=r.width*r.height*4,hs.delete(r),n.length||I.delete(t),tc(r)},rc=()=>{for(;I.size;)nc()},ic=(e,t)=>{if(typeof document<`u`){let n=document.createElement(`canvas`);return n.width=e,n.height=t,n}return new OffscreenCanvas(e,t)},ac=(e,t)=>{e.width=t;let n=e.getContext(`2d`);n&&(n.setTransform(1,0,0,1,0,0),n.globalAlpha=1,n.globalCompositeOperation=`source-over`,n.filter=`none`,n.shadowBlur=0,n.shadowColor=`rgba(0, 0, 0, 0)`,n.shadowOffsetX=0,n.shadowOffsetY=0,n.setLineDash([]),n.lineDashOffset=0,n.beginPath(),n.clearRect(0,0,e.width,e.height))},L=(e,t)=>{let n=ec(e,t),r=I.get(n);if(r&&r.length>0){let t=r.pop();return hs.delete(t),--ms,ps-=t.width*t.height*4,I.delete(n),r.length&&I.set(n,r),gs.reuses++,ac(t,e),t}return gs.allocations++,ic(e,t)},R=e=>{if(!e||hs.has(e))return;let t=e.width*e.height*4,n=ec(e.width,e.height);if(t>ds||(I.get(n)?.length??0)>=us){tc(e);return}for(;ps+t>ds||ms>=fs;)nc();let r=I.get(n)??[];I.delete(n),I.set(n,r),r.push(e),hs.add(e),ps+=t,ms+=1,gs.releases++},oc=(e,t)=>{try{return t()}finally{let t=new Set;for(let n of e)n&&!t.has(n)&&(t.add(n),R(n))}},sc=(e,t=!0)=>{let n=L(e.width,e.height),r=(typeof HTMLCanvasElement<`u`&&n instanceof HTMLCanvasElement,n.getContext(`2d`,{willReadFrequently:!0}));return r&&(t?r.drawImage(e,0,0):typeof r.clearRect==`function`&&r.clearRect(0,0,n.width,n.height)),n},cc=null,lc=null,uc=!1,dc=!1,fc=(e=1,t=1)=>{if(typeof document<`u`){let n=document.createElement(`canvas`);return n.width=e,n.height=t,n}return typeof OffscreenCanvas<`u`?new OffscreenCanvas(e,t):null},z=()=>{if(cc&&lc)return ie(cc)?null:{gl:cc,canvas:lc};if(uc&&!dc)return null;uc=!0;let e=fc();if(!e)return null;let t=e.getContext(`webgl2`,{premultipliedAlpha:!1,preserveDrawingBuffer:!0,antialias:!1,depth:!1,stencil:!1});return t?(dc=!0,cc=t,lc=e,re(e,t,()=>{il++,ol=null;for(let e in U)delete U[e]}),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!0),{gl:t,canvas:e}):null},pc=()=>cc&&lc?{gl:cc,canvas:lc}:null,mc=()=>z()!==null,hc=(e,t)=>{let n=typeof document<`u`?(()=>{let n=document.createElement(`canvas`);return n.width=e,n.height=t,n})():new OffscreenCanvas(e,t),r=n.getContext(`2d`);if(!r)return n;r.fillStyle=`#1a1a1a`,r.fillRect(0,0,e,t);let i=Math.max(10,Math.min(28,Math.round(Math.min(e,t)/16)));return r.fillStyle=`#ffb74d`,r.font=`${i}px monospace`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(`WebGL2 required`,e/2,t/2),n},B={programs:0,textures:0,framebuffers:0,readoutCanvases:0,readoutCanvasReuses:0},gc=()=>({...B}),_c=()=>{B.programs=0,B.textures=0,B.framebuffers=0,B.readoutCanvases=0,B.readoutCanvasReuses=0},el=()=>({texPool:Object.keys(U).length,canvasPool:_s().pooled}),tl=(e,t)=>{let n=_s(),r=L(e,t);return _s().reuses>n.reuses?B.readoutCanvasReuses++:B.readoutCanvases++,r},nl=`#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`,rl=(e,t,n)=>{let r=e.createShader(t);if(!r)throw Error(`createShader failed`);try{if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)){let t=e.getShaderInfoLog(r)||`(no log)`;throw Error(`shader compile failed: ${t}
--- src ---
${n}`)}return r}catch(t){try{e.deleteShader(r)}catch{}throw t}},il=0;function V(e,t,n){let r=al(e,t,n),i=il;function a(){return i!==il&&(r=al(e,t,n),i=il),r}return{get prog(){return a().prog},get uniforms(){return a().uniforms}}}var al=(e,t,n)=>{let r=null,i=null,a=null,o=()=>{if(a&&r)try{e.detachShader(a,r)}catch{}if(a&&i)try{e.detachShader(a,i)}catch{}if(r)try{e.deleteShader(r)}catch{}if(i)try{e.deleteShader(i)}catch{}if(a)try{e.deleteProgram(a)}catch{}};try{if(r=rl(e,e.VERTEX_SHADER,nl),i=rl(e,e.FRAGMENT_SHADER,t),!(a=e.createProgram()))throw Error(`createProgram failed`);if(e.attachShader(a,r),e.attachShader(a,i),e.bindAttribLocation(a,0,`a_pos`),e.linkProgram(a),!e.getProgramParameter(a,e.LINK_STATUS)){let t=e.getProgramInfoLog(a)||`(no log)`;throw Error(`program link failed: ${t}`)}let o={};for(let t of n)o[t]=e.getUniformLocation(a,t);return e.detachShader(a,r),e.detachShader(a,i),e.deleteShader(r),e.deleteShader(i),i=r=null,B.programs++,{prog:a,uniforms:o}}catch(e){throw o(),e}},ol=null,sl=e=>{let t=e.createVertexArray();if(!t)throw Error(`createVertexArray failed`);let n=null;try{if(!(n=e.createBuffer()))throw Error(`createBuffer failed`);return e.bindVertexArray(t),e.bindBuffer(e.ARRAY_BUFFER,n),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindVertexArray(null),t}catch(r){try{e.bindVertexArray(null)}catch{}if(n)try{e.deleteBuffer(n)}catch{}try{e.deleteVertexArray(t)}catch{}throw r}},H=e=>ol||=sl(e),U={},cl=new WeakMap,ll=0,ul=new WeakSet;function dl(e=0xc000000){let t=Object.keys(U),n=0;for(let e of t){let t=U[e];n+=t.w*t.h*(ul.has(t)?8:4)}if(n>e){let r=t.filter(e=>e.endsWith(`:source`)&&cl.has(U[e])).sort((e,t)=>cl.get(U[e])-cl.get(U[t]));for(let t of r){let r=U[t];if(hl(t),(n-=r.w*r.h*4)<=e)break}}return n}var fl=(e,t,n)=>{if(t)try{e.deleteTexture(t)}catch{}if(n)try{e.deleteFramebuffer(n)}catch{}},W=(e,t,n,r)=>{let i=U[t];if(i&&i.w===n&&i.h===r)return i;i&&(delete U[t],fl(e,i.tex,i.fbo));let a=null,o=null;try{if(a=e.createTexture(),o=e.createFramebuffer(),!a||!o)throw Error(`createTexture/Framebuffer failed`);e.bindTexture(e.TEXTURE_2D,a),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,n,r,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,a,0);let i={tex:a,fbo:o,w:n,h:r};return U[t]=i,B.textures++,B.framebuffers++,i}catch(t){throw fl(e,a,o),t}},pl=(e,t,n,r)=>{if(!e.getExtension(`EXT_color_buffer_float`))return null;let i=U[t];if(i&&i.w===n&&i.h===r)return i;i&&(delete U[t],fl(e,i.tex,i.fbo));let a=null,o=null;try{if(a=e.createTexture(),o=e.createFramebuffer(),!a||!o||(e.bindTexture(e.TEXTURE_2D,a),e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,n,r,0,e.RGBA,e.HALF_FLOAT,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,a,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))return fl(e,a,o),null;let i={tex:a,fbo:o,w:n,h:r};return ul.add(i),U[t]=i,B.textures++,B.framebuffers++,i}catch(t){throw fl(e,a,o),t}},ml=(e,t,n,r,i)=>{e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.bindTexture(e.TEXTURE_2D,t.tex),e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,n,r,0,e.RGBA,e.FLOAT,i),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0)},hl=e=>{let t=pc(),n=U[e];t&&n&&(t.gl.deleteTexture(n.tex),t.gl.deleteFramebuffer(n.fbo),delete U[e])},gl=e=>{let t=pc();if(!t)return 0;let{gl:n}=t,r=0;for(let t of Object.keys(U)){if(e&&!t.startsWith(e))continue;let i=U[t];n.deleteTexture(i.tex),n.deleteFramebuffer(i.fbo),delete U[t],r++}return r},_l=()=>Object.keys(U),eu=(e,t,n)=>{cl.set(t,++ll),e.bindTexture(e.TEXTURE_2D,t.tex),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,n)},G=(e,t,n,r,i,a,o)=>{t&&cl.delete(t),e.bindFramebuffer(e.FRAMEBUFFER,t?t.fbo:null),e.viewport(0,0,n,r),e.useProgram(i.prog),a(),e.bindVertexArray(o),e.drawArrays(e.TRIANGLE_STRIP,0,4),e.bindVertexArray(null)},tu=(e,t,n)=>{let r=tl(t,n);if(!r)return null;let i=r.getContext(`2d`,{willReadFrequently:!0});return i?(i.drawImage(e,0,0),r):(R(r),null)},nu=(e,t,n)=>{e.width!==t&&(e.width=t),e.height!==n&&(e.height=n)};typeof globalThis<`u`&&(globalThis.__glDiag={getContext:()=>pc()?.gl,getStats:gc,resetStats:_c,getPoolSizes:el,getTexPoolKeys:_l,releaseTextures:gl});var ru={RGB:1,[o]:2,HSV:3,LAB:4,[s]:5},{x:iu,y:au,z:ou}=ni.CIE_1931.D65,su=`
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
    dot(light, vec3(0.0193, 0.1192, 0.9505))) / vec3(${iu.toFixed(6)}, ${au.toFixed(6)}, ${ou.toFixed(6)});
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
`,cu=[`u_space`,`u_count`,`u_colors[0]`,`u_places[0]`],lu=(e,t)=>!!t&&t in ru&&e.length>0&&e.length<=256,uu=(e,t,n,r,i)=>{let a=ru[r],o=new Float32Array(n.length*3),s=new Float32Array(n.length*3);n.forEach((e,t)=>{let n=i?.[t]??(a===3?ri(e):a===4?oi(e):a===5?si(e):e);for(let r=0;r<3;r+=1)o[t*3+r]=(e[r]??0)/255,s[t*3+r]=n[r]??0}),e.uniform1i(t.u_space??null,a),e.uniform1i(t.u_count??null,n.length),e.uniform3fv(t[`u_colors[0]`]??null,o),e.uniform3fv(t[`u_places[0]`]??null,s)},du=`#version 300 es
precision highp float;
precision highp int;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
${su}
void main() {
  vec4 source = texture(u_source, v_uv);
  fragColor = vec4(u_colors[nearestColor(source.rgb)], source.a);
}`,fu=null,pu=(e,t,n,r,i,a)=>{if(!lu(r,i))return null;let o=z();if(!o)return null;let{gl:s,canvas:c}=o;if(s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS)<528)return null;fu??=V(s,du,[`u_source`,...cu]);let{uniforms:l}=fu,u=W(s,`palette:source`,t,n);return eu(s,u,e),nu(c,t,n),G(s,null,t,n,fu,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,u.tex),s.uniform1i(l.u_source,0),uu(s,l,r,i,a)},H(s)),tu(c,t,n)},mu=e=>{if(!e)return!0;let t=e.options;if(!t)return!0;let n=Array.isArray(t.colors)&&t.colors.length>0;return(typeof t.levels==`number`?t.levels:256)>=256&&!n},hu=e=>{let t=new Uint8Array(256);if(e>=256){for(let e=0;e<256;e+=1)t[e]=e;return t}let n=Math.max(1,Math.min(256,Math.round(e)));if(n===1){for(let e=0;e<256;e+=1)t[e]=0;return t}let r=255/(n-1);for(let e=0;e<256;e+=1)t[e]=Math.round(Math.round(e/r)*r);return t},gu=(e,t,n,r,i,a=!0)=>{if(!i||mu(i)){e!==t&&t.set(e);return}let c=i.options??{},l=Array.isArray(c.colors)&&c.colors.length>0;if(i.name===`nearest`&&!l&&a&&pr()){let n=hu(typeof c.levels==`number`?c.levels:256);((e,t,n,r,i)=>aa(e,t,n,r,i))(e,t,n,n,n);return}let u=l&&a&&pr()?to(i):null,d=u?{RGB:ma,LAB:ha,[o]:ga,HSV:_a,[s]:eo}[u]:void 0;if(d){let n=d(e,c.colors);t.set(n);return}if(!i.getColor){e!==t&&t.set(e);return}let f=i.options;for(let n=0;n<e.length;n+=4){let r=lr(i,P(e[n],e[n+1],e[n+2],e[n+3]),f,!1);ls(t,n,r[0],r[1],r[2],e[n+3])}},_u=(e,t,n,r,i=!0)=>{if(!r||mu(r))return e;let a=r.options?.colors;if(i&&Array.isArray(a)&&a.length>0){let i=to(r),o=i?pu(e,t,n,a,i):null;if(o)return o}let o=e.getContext(`2d`,{willReadFrequently:!0});if(!o)return null;let s=o.getImageData(0,0,t,n).data;return gu(s,s,t,n,r,i),o.putImageData(new ImageData(s,t,n),0,0),e},ed=(e,t,n,r)=>{if(mu(n))return t;let{_webglAcceleration:i,_wasmAcceleration:a}=r,{width:o,height:s}=e,c=n?.options?.colors,l=Array.isArray(c)?to(n):null,u=(l&&i!==!1?pu(e,o,s,c,l):null)?.getContext(`2d`);if(u)return u.getImageData(0,0,o,s).data;let d=new Uint8ClampedArray(t.length);return gu(t,d,o,s,n,a!==!1),d},td=`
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
`,nd={levels:{type:f,range:[1,256],default:2,desc:`How many evenly spaced brightness levels each RGB channel can use. Lower values posterize harder; 256 keeps the original channel precision.`}},rd={levels:nd.levels.default},id=[0,0,0,0],ad={name:`nearest`,getColor:(e,t=rd)=>{if(t.levels>=256)return e;let n=255/(t.levels-1);return id[0]=Math.round(Math.round(e[0]/n)*n),id[1]=Math.round(Math.round(e[1]/n)*n),id[2]=Math.round(Math.round(e[2]/n)*n),id[3]=e[3],id},options:rd,optionTypes:nd,defaults:rd},od={BATHHOUSE_BUBBLEBATH:{colors:[[143,146,151,255],[154,156,151,255],[193,154,155,255],[199,192,200,255],[180,220,245,255],[225,215,203,255],[219,235,248,255]],desc:`Ghostly spa day — powder pinks, porcelain neutrals, misty blue`},BATHHOUSE_SOOTSHIFT:{colors:[[15,18,23,255],[26,28,23,255],[65,26,27,255],[71,64,72,255],[52,92,117,255],[97,87,75,255],[91,107,120,255]],desc:`Late-shift boiler room — charcoal, oxblood, stormy teal`},BATHHOUSE_TRAINRIDE:{colors:[[31,38,46,255],[53,56,49,255],[131,52,55,255],[143,128,147,255],[103,185,233,255],[195,175,151,255],[183,217,242,255]],desc:`Dream commute at dusk — mauve, sky blue, warm tan`},BIGFUZZY_CAMPHOLLOW:{colors:[[5,9,10,255],[21,20,18,255],[44,29,22,255],[40,38,41,255],[33,49,72,255],[86,64,41,255],[92,83,68,255]],desc:`Forest creature campfire — bark brown, slate blue, soot gray`},BIGFUZZY_PILLOWFORT:{colors:[[133,137,138,255],[149,148,146,255],[172,157,150,255],[168,166,169,255],[161,177,200,255],[214,192,169,255],[220,211,196,255]],desc:`Gentle giant nap palette — mushroom gray, denim, oatmeal`},BIGFUZZY_RAINYPATH:{colors:[[10,18,21,255],[45,42,37,255],[88,59,43,255],[83,76,83,255],[68,101,144,255],[173,129,82,255],[187,167,140,255]],desc:`Umbrella walk through the woods — wet stone, chestnut, faded blue`},BROOMCOURIER_MIDNIGHTDROP:{colors:[[14,12,15,255],[26,26,34,255],[89,5,20,255],[6,66,90,255],[80,65,42,255],[64,93,97,255],[105,91,80,255]],desc:`After-hours delivery run — plum red, harbor teal, cocoa`},BROOMCOURIER_PASTRYBOX:{colors:[[142,140,143,255],[154,154,162,255],[217,133,148,255],[134,194,218,255],[208,193,170,255],[192,221,225,255],[233,219,208,255]],desc:`Bakery window charm — blush pink, sky blue, frosted cream`},BROOMCOURIER_SIGNPAINT:{colors:[[28,26,31,255],[51,53,68,255],[181,10,42,255],[14,132,180,255],[158,131,86,255],[126,186,194,255],[209,183,158,255]],desc:`Small-town shopfront — poster red, painted blue, warm kraft paper`},BRUTALIST:{colors:[[50,48,45,255],[130,128,125,255],[190,188,185,255],[210,212,215,255]],desc:`Raw concrete minimalism — gray on gray on gray`},GBA:{colors:[[0,0,0,255],[255,255,255,255],[248,56,0,255],[0,112,248,255],[0,176,0,255],[248,200,0,255],[120,56,184,255],[248,120,88,255],[0,200,200,255],[184,184,184,255],[104,104,104,255],[160,82,45,255],[248,168,184,255],[0,80,0,255],[80,48,0,255],[200,216,240,255]],desc:`Game Boy Advance — curated from 15-bit color`},HARVEST_MEMOIR_AFTERNOON:{colors:[[6,26,33,255],[19,46,65,255],[38,67,47,255],[77,109,147,255],[111,179,130,255],[220,202,44,255],[146,187,217,255]],desc:`Country scrapbook in summer — leaf green, cloud blue, sunflower`},HARVEST_MEMOIR_DAYBOOK:{colors:[[118,129,133,255],[126,140,151,255],[136,152,141,255],[157,175,195,255],[177,213,187,255],[236,226,139,255],[195,218,234,255]],desc:`Memory album washed in daylight — sage, butter, schoolbook blue`},HARVEST_MEMOIR_DUSK:{colors:[[3,14,18,255],[11,25,36,255],[21,37,26,255],[42,60,80,255],[62,98,72,255],[121,111,24,255],[80,103,119,255]],desc:`Evening farm road — inky blue, moss, dim lantern gold`},HYPERCARD:{colors:[[0,0,0,255],[85,85,85,255],[170,170,170,255],[255,255,255,255]],desc:`Mac HyperCard — 1-bit with dithered grays (1987)`},LUNAR:{colors:[[20,20,22,255],[80,80,85,255],[160,160,165,255],[220,220,225,255]],desc:`Moon surface — gray regolith from shadow to sunlit`},MARINA_MANOR_AFTER_DARK:{colors:[[21,17,14,255],[47,22,25,255],[0,71,73,255],[14,59,82,255],[99,81,67,255],[51,93,107,255],[115,104,76,255]],desc:`Seaside mystery after curfew — pine black, wine, deep harbor teal`},MARINA_MANOR_MIST:{colors:[[149,145,142,255],[175,150,153,255],[128,199,201,255],[142,187,210,255],[227,209,195,255],[179,221,235,255],[243,232,204,255]],desc:`Coastal manor morning fog — faded rose, sea glass, antique cream`},MARINA_MANOR_MOODY:{colors:[[40,35,29,255],[94,45,48,255],[0,142,144,255],[28,119,163,255],[197,163,135,255],[103,184,214,255],[233,208,151,255]],desc:`Salt-air drama — mahogany, petrol blue, sanded brass`},SALTSPRITE_ABYSSBUBBLE:{colors:[[38,32,32,255],[45,55,64,255],[20,69,76,255],[116,45,51,255],[110,60,49,255],[108,88,29,255],[116,99,83,255]],desc:`Deep tide fantasy — kelp shadow, coral ember, anchor rust`},SALTSPRITE_CANDYFOAM:{colors:[[166,160,160,255],[173,183,192,255],[148,197,204,255],[244,173,179,255],[238,188,177,255],[236,216,157,255],[244,227,211,255]],desc:`Bubblegum shoreline — sherbet pink, aqua, seashell beige`},SALTSPRITE_TIDEPOP:{colors:[[76,65,63,255],[90,111,128,255],[39,139,154,255],[231,91,100,255],[222,120,98,255],[216,175,57,255],[232,196,162,255]],desc:`Sunlit surf chaos — candy coral, sea blue, goldfish yellow`},SKYCASTLE_ENGINE_ROOM:{colors:[[9,13,16,255],[13,19,33,255],[31,25,53,255],[47,44,73,255],[87,74,94,255],[90,109,115,255],[119,106,61,255]],desc:`Ancient flying machine at night — indigo steel, brass, smoke`},SKYCASTLE_POSTCARD:{colors:[[137,141,144,255],[141,147,161,255],[159,153,181,255],[175,172,201,255],[215,202,222,255],[218,237,243,255],[247,234,189,255]],desc:`Floating-island postcard — lavender stone, cloud blue, parchment gold`},SKYCASTLE_STORMSIGNAL:{colors:[[20,25,31,255],[29,38,69,255],[64,51,105,255],[92,89,146,255],[174,147,190,255],[180,218,229,255],[240,215,123,255]],desc:`Adventure serial sky chase — ultramarine, orchid, beacon gold`},TELETEXT_CEEFAX:{colors:[[0,0,0,255],[255,0,0,255],[0,255,0,255],[255,255,0,255],[0,0,255,255],[255,0,255,255],[0,255,255,255],[255,255,255,255]],desc:`UK Ceefax broadcast — pure RGB teletext colors`},TIC80:{colors:[[20,12,28,255],[68,36,52,255],[48,52,109,255],[78,74,78,255],[133,76,48,255],[52,101,36,255],[208,70,72,255],[117,113,97,255],[89,125,206,255],[210,125,44,255],[133,149,161,255],[109,170,44,255],[210,170,153,255],[109,194,202,255],[218,212,94,255],[222,238,214,255]],desc:`Original TIC80 entry using DawnBringer 16. For the corrected palette use SWEETIE_16.`},TINTYPE:{colors:[[25,20,18,255],[80,75,70,255],[140,130,120,255],[200,195,185,255],[60,55,45,255]],desc:`Wet plate collodion tintype — cool metallic silver (1860s)`},WOLFSHADOW_BLUSH:{colors:[[131,138,144,255],[186,150,138,255],[159,167,190,255],[179,184,177,255],[231,167,155,255],[242,198,149,255],[245,237,201,255]],desc:`Mythic forest dawn — clay pink, mist blue, pale amber`},WOLFSHADOW_EMBERROOT:{colors:[[3,10,16,255],[58,22,10,255],[31,39,62,255],[51,56,49,255],[103,39,27,255],[114,70,21,255],[117,109,73,255]],desc:`Ash-and-cedar night hunt — charcoal, ember orange, bog green`},WOLFSHADOW_IRONBARK:{colors:[[6,20,31,255],[116,44,20,255],[61,79,125,255],[101,112,96,255],[205,79,56,255],[228,140,42,255],[234,216,144,255]],desc:`Ancient woodland conflict — iron blue, bark brown, signal red`}},K={BLACK:P(0,0,0,255),BLUE:P(0,0,170,255),GREEN:P(0,170,0,255),CYAN:P(0,170,170,255),RED:P(170,0,0,255),MAGENTA:P(170,0,170,255),BROWN:P(170,85,0,255),WHITE:P(170,170,170,255),BBLACK:P(85,85,85,255),BBLUE:P(85,85,255,255),BGREEN:P(85,255,85,255),BCYAN:P(85,255,255,255),BRED:P(255,85,85,255),BMAGENTA:P(255,85,255,255),BYELLOW:P(255,255,85,255),BWHITE:P(255,255,255,255)},sd=[P(0,0,0,255),P(60,60,60,255),P(120,120,120,255),P(210,210,210,255),P(255,255,255,255),P(96,0,24,255),P(237,28,36,255),P(255,127,39,255),P(246,170,9,255),P(249,221,59,255),P(255,250,188,255),P(14,185,104,255),P(19,230,123,255),P(135,255,94,255),P(12,129,110,255),P(16,174,166,255),P(19,225,190,255),P(96,247,242,255),P(40,80,158,255),P(64,147,228,255),P(107,80,246,255),P(153,177,251,255),P(120,12,153,255),P(170,56,185,255),P(224,159,249,255),P(203,0,122,255),P(236,31,128,255),P(243,141,169,255),P(104,70,52,255),P(149,104,42,255),P(248,178,119,255)],cd={CMYK:[P(0,255,255,255),P(255,0,255,255),P(255,255,0,255),P(0,0,0,255),P(255,255,255,255)],EGA_MODE4_PALETTE1_LOW:[K.BLACK,K.WHITE,K.MAGENTA,K.CYAN],EGA_MODE4_PALETTE1_HIGH:[P(0,0,0,255),P(85,255,255,255),P(255,85,255,255),P(255,255,255,255)],EGA_MODE4_PALETTE2_LOW:[K.BLACK,K.GREEN,K.RED,K.BROWN],EGA_MODE4_PALETTE2_HIGH:[K.BLACK,K.BGREEN,K.BRED,K.BYELLOW],EGA_MODE5_PALETTE3_LOW:[P(0,0,0,255),P(0,170,170,255),P(170,0,0,255),P(170,170,170,255)],EGA_MODE5_PALETTE3_HIGH:[K.BLACK,K.BCYAN,K.BRED,K.BWHITE],CGA:[K.BLACK,K.BLUE,K.GREEN,K.CYAN,K.RED,K.MAGENTA,K.BROWN,K.WHITE,K.BBLACK,K.BBLUE,K.BGREEN,K.BCYAN,K.BRED,K.BMAGENTA,K.BYELLOW,K.BWHITE],CGA_NTSC:[P(0,0,0,255),P(0,14,163,255),P(0,119,23,255),P(0,156,118,255),P(111,7,31,255),P(130,34,168,255),P(117,143,26,255),P(162,162,162,255),P(73,73,73,255),P(109,92,253,255),P(94,210,75,255),P(105,250,209,255),P(204,80,116,255),P(224,117,254,255),P(210,237,79,255),P(255,255,255,255)],CGA_MICROSOFT_256:[P(0,0,0,255),P(128,0,0,255),P(0,128,0,255),P(128,128,0,255),P(0,0,128,255),P(128,0,128,255),P(0,128,128,255),P(192,192,192,255),P(128,128,128,255),P(255,0,0,255),P(0,255,0,255),P(255,255,0,255),P(0,0,255,255),P(255,0,255,255),P(0,255,255,255),P(255,255,255,255),P(192,220,192,255),P(166,202,240,255),P(255,251,240,255),P(160,160,164,255)],C64:[P(0,0,0,255),P(255,255,255,255),P(166,77,69,255),P(88,192,199,255),P(164,88,161,255),P(82,171,100,255),P(77,71,152,255),P(203,212,141,255),P(168,104,64,255),P(113,84,28,255),P(210,125,119,255),P(99,99,99,255),P(138,138,138,255),P(144,226,157,255),P(134,126,202,255),P(174,173,174,255)],C64_NTSC:[P(0,0,0,255),P(255,255,255,255),P(255,52,24,255),P(0,222,253,255),P(170,78,199,255),P(95,185,89,255),P(0,77,204,255),P(255,236,84,255),P(255,90,30,255),P(201,65,22,255),P(255,113,77,255),P(96,96,96,255),P(135,152,109,255),P(170,255,157,255),P(35,136,250,255),P(195,184,213,255)],TELETEXT_BBC_MICRO:[P(0,0,0,255),P(255,15,22,255),P(0,254,62,255),P(0,30,250,255),P(0,255,254,255),P(255,27,249,255),P(255,254,64,255),P(255,255,255,255)],MAC2:[P(255,255,255,255),P(255,255,0,255),P(255,102,0,255),P(221,0,0,255),P(255,0,153,255),P(51,0,153,255),P(0,0,204,255),P(0,153,255,255),P(0,170,0,255),P(0,102,0,255),P(102,51,0,255),P(153,102,51,255),P(187,187,187,255),P(136,136,136,255),P(68,68,68,255),P(0,0,0,255)],APPLE2:[P(0,0,0,255),P(137,61,81,255),P(78,74,134,255),P(239,96,235,255),P(0,104,84,255),P(145,145,145,255),P(0,167,237,255),P(199,194,246,255),P(82,92,31,255),P(244,125,51,255),P(145,145,145,255),P(251,184,200,255),P(0,199,63,255),P(203,209,157,255),P(144,219,202,255),P(255,255,255,255)],MSX:[P(0,0,0,0),P(0,0,0,255),P(35,182,83,255),P(103,206,129,255),P(79,88,218,255),P(121,119,236,255),P(191,94,83,255),P(68,218,237,255),P(227,100,91,255),P(255,135,125,255),P(206,193,102,255),P(224,207,138,255),P(41,160,74,255),P(186,102,177,255),P(203,203,203,255),P(255,255,255,255)],MSX2_MODE6:[P(0,0,0,255),P(255,38,23,255),P(110,108,75,255),P(255,216,149,255)],ZX_SPECTRUM:[P(0,0,0,255),P(0,0,215,255),P(215,0,0,255),P(215,0,215,255),P(0,215,0,255),P(0,215,215,255),P(215,215,0,255),P(215,215,215,255),P(0,0,255,255),P(255,0,0,255),P(255,0,255,255),P(0,255,0,255),P(0,255,255,255),P(255,255,0,255),P(255,255,255,255)],AMSTRAD_CPC:[P(0,0,0,255),P(0,0,128,255),P(0,0,255,255),P(128,0,0,255),P(128,0,128,255),P(128,0,255,255),P(255,0,0,255),P(255,0,128,255),P(255,0,255,255),P(0,128,0,255),P(0,128,128,255),P(0,128,255,255),P(128,128,0,255),P(128,128,128,255),P(128,128,255,255),P(255,128,0,255),P(255,128,128,255),P(255,128,255,255),P(0,255,0,255),P(0,255,128,255),P(0,255,255,255),P(128,255,0,255),P(128,255,128,255),P(128,255,255,255),P(255,255,0,255),P(255,255,128,255),P(255,255,255,255)],VIC20:[P(0,0,0,255),P(255,255,255,255),P(182,31,33,255),P(77,240,255,255),P(180,63,255,255),P(68,226,55,255),P(28,32,214,255),P(243,243,135,255),P(202,113,44,255),P(239,168,119,255),P(231,116,118,255),P(154,255,255,255),P(226,139,255,255),P(142,255,130,255),P(109,112,255,255),P(255,255,206,255)],NES:[P(0,0,0,255),P(252,252,252,255),P(248,248,248,255),P(188,188,188,255),P(124,124,124,255),P(164,228,252,255),P(60,188,252,255),P(0,120,248,255),P(0,0,252,255),P(184,184,248,255),P(104,136,252,255),P(0,88,248,255),P(0,0,188,255),P(216,184,248,255),P(152,120,248,255),P(104,68,252,255),P(68,40,188,255),P(248,184,248,255),P(248,120,248,255),P(216,0,204,255),P(148,0,132,255),P(248,164,192,255),P(248,88,152,255),P(228,0,88,255),P(168,0,32,255),P(240,208,176,255),P(248,120,88,255),P(248,56,0,255),P(168,16,0,255),P(252,224,168,255),P(252,160,68,255),P(228,92,16,255),P(136,20,0,255),P(248,216,120,255),P(248,184,0,255),P(172,124,0,255),P(80,48,0,255),P(216,248,120,255),P(184,248,24,255),P(0,184,0,255),P(0,120,0,255),P(184,248,184,255),P(88,216,84,255),P(0,168,0,255),P(0,104,0,255),P(184,248,216,255),P(88,248,152,255),P(0,168,68,255),P(0,88,0,255),P(0,252,252,255),P(0,232,216,255),P(0,136,136,255),P(0,64,88,255),P(248,216,248,255),P(120,120,120,255)],SEGA_MASTER_SYSTEM:[P(0,0,0,255),P(0,0,85,255),P(0,0,170,255),P(0,0,255,255),P(85,0,0,255),P(85,0,85,255),P(85,0,170,255),P(85,0,255,255),P(170,0,0,255),P(170,0,85,255),P(170,0,170,255),P(170,0,255,255),P(255,0,0,255),P(255,0,85,255),P(255,0,170,255),P(255,0,255,255),P(0,85,0,255),P(0,85,85,255),P(0,85,170,255),P(0,85,255,255),P(85,85,0,255),P(85,85,85,255),P(85,85,170,255),P(85,85,255,255),P(170,85,0,255),P(170,85,85,255),P(170,85,170,255),P(170,85,255,255),P(255,85,0,255),P(255,85,85,255),P(255,85,170,255),P(255,85,255,255),P(0,170,0,255),P(0,170,85,255),P(0,170,170,255),P(0,170,255,255),P(85,170,0,255),P(85,170,85,255),P(85,170,170,255),P(85,170,255,255),P(170,170,0,255),P(170,170,85,255),P(170,170,170,255),P(170,170,255,255),P(255,170,0,255),P(255,170,85,255),P(255,170,170,255),P(255,170,255,255),P(0,255,0,255),P(0,255,85,255),P(0,255,170,255),P(0,255,255,255),P(85,255,0,255),P(85,255,85,255),P(85,255,170,255),P(85,255,255,255),P(170,255,0,255),P(170,255,85,255),P(170,255,170,255),P(170,255,255,255),P(255,255,0,255),P(255,255,85,255),P(255,255,170,255),P(255,255,255,255)],PICO8:[P(0,0,0,255),P(29,43,83,255),P(126,37,83,255),P(0,135,81,255),P(171,82,54,255),P(95,87,79,255),P(194,195,199,255),P(255,241,232,255),P(255,0,77,255),P(255,163,0,255),P(255,236,39,255),P(0,228,54,255),P(41,173,255,255),P(131,118,156,255),P(255,119,168,255),P(255,204,170,255)],TERRABOUND_1:[P(6,6,6,255),P(239,239,239,255),P(207,207,207,255),P(142,158,129,255),P(0,174,129,255),P(0,142,112,255),P(93,127,105,255),P(193,174,130,255),P(195,158,108,255),P(154,119,91,255),P(252,16,95,255),P(150,9,51,255),P(228,206,62,255),P(232,150,48,255),P(71,83,195,255),P(53,37,37,255)],SEPIA:[P(8,8,0,255),P(39,34,24,255),P(70,63,48,255),P(101,93,72,255),P(132,122,96,255),P(163,152,120,255),P(194,182,145,255),P(225,211,169,255)],GAMEBOY:[P(155,188,15,255),P(139,172,15,255),P(48,98,48,255),P(15,56,15,255)],GAMEBOY_POCKET:[P(196,207,161,255),P(139,149,109,255),P(77,83,60,255),P(31,31,31,255)],GAMEBOY_COLOR:[P(255,255,255,255),P(255,132,0,255),P(0,100,190,255),P(123,182,97,255),P(155,0,0,255),P(0,0,0,255)],SNES:[P(0,0,0,255),P(255,255,255,255),P(188,0,0,255),P(0,112,224,255),P(0,168,0,255),P(240,208,0,255),P(120,56,184,255),P(248,128,0,255),P(0,200,200,255),P(160,82,45,255),P(248,168,184,255),P(184,184,184,255),P(104,104,104,255),P(0,80,0,255),P(168,136,64,255),P(232,224,208,255)],FALLWELL_GREENBOY:[P(50,59,41,255),P(109,127,87,255),P(98,114,79,255),P(156,173,136,255)],FALLWELL:[P(249,249,249,255),P(247,0,22,255),P(21,127,246,255),P(0,0,0,255)],FALLWELL_NIKAIDO:[P(254,254,254,255),P(252,146,33,255),P(21,127,252,255),P(26,26,13,255)],FALLWELL_FURIOUS:[P(34,31,58,255),P(43,224,184,255),P(240,39,232,255),P(236,153,61,255)],FALLWELL_RGB:[P(91,228,126,255),P(220,0,52,255),P(2,3,109,255),P(25,45,155,255)],FALLWELL_ZENNYAN:[P(254,254,254,255),P(21,127,252,255),P(232,11,195,255),P(87,182,62,255)],ICY_MOUNTAIN:[P(30,20,60,255),P(76,120,180,255),P(148,200,230,255),P(240,245,255,255),P(220,180,160,255),P(200,100,120,255),P(90,60,80,255),P(180,170,80,255)],ONE_BIT:[P(0,0,0,255),P(255,254,244,255)],NEON_DUSK:[P(10,8,30,255),P(25,20,60,255),P(60,30,90,255),P(130,50,100,255),P(200,60,120,255),P(255,100,80,255),P(255,160,100,255),P(255,220,150,255),P(0,200,200,255),P(80,230,200,255),P(60,100,160,255),P(120,180,220,255)],RETRO_KNIGHT:[P(0,0,0,255),P(255,255,255,255),P(30,60,150,255),P(70,130,255,255),P(160,210,255,255),P(200,170,50,255),P(255,220,80,255),P(200,60,40,255),P(0,160,80,255),P(120,200,80,255),P(160,80,40,255),P(240,180,130,255),P(100,60,120,255),P(180,100,200,255),P(80,80,80,255),P(180,180,180,255)],NEON_VIOLENCE:[P(0,0,0,255),P(255,255,255,255),P(255,20,147,255),P(0,255,255,255),P(120,0,200,255),P(180,10,10,255),P(255,240,0,255),P(0,180,160,255)],BAR_11_HALL_B:[P(0,0,0,255),P(2,0,24,255),P(39,8,52,255),P(63,1,71,255),P(109,7,74,255),P(160,16,73,255),P(167,96,130,255),P(187,18,75,255),P(202,93,108,255),P(206,19,76,255),P(243,169,141,255),P(250,58,80,255),P(253,21,102,255),P(254,180,182,255),P(254,238,182,255),P(255,255,255,255)],PC98_DEIMOS:[P(0,0,0,255),P(0,102,119,255),P(68,34,153,255),P(85,102,102,255),P(102,68,187,255),P(119,136,136,255),P(153,119,238,255),P(153,153,102,255),P(153,85,102,255),P(170,187,187,255),P(187,153,153,255),P(204,204,153,255),P(221,187,187,255),P(221,34,85,255),P(255,238,221,255),P(255,255,255,255)],PC98_YUNA:[P(0,0,0,255),P(16,156,140,255),P(66,33,66,255),P(82,99,99,255),P(99,99,239,255),P(140,49,49,255),P(156,173,189,255),P(189,206,255,255),P(189,49,66,255),P(222,140,115,255),P(239,49,82,255),P(255,140,156,255),P(255,173,49,255),P(255,189,173,255),P(255,222,206,255),P(255,255,255,255)],PC98_SPACE_DEPUTIES:[P(1,1,1,255),P(1,84,220,255),P(35,171,35,255),P(69,69,69,255),P(84,186,205,255),P(103,35,16,255),P(137,137,137,255),P(171,69,205,255),P(171,84,69,255),P(186,35,35,255),P(205,186,50,255),P(205,205,205,255),P(205,84,1,255),P(220,152,118,255)],PC98_MAIDEN_CHERUB:[P(0,0,0,255),P(0,136,51,255),P(0,68,85,255),P(85,119,136,255),P(102,102,136,255),P(102,51,51,255),P(153,102,102,255),P(153,187,204,255),P(170,153,204,255),P(187,136,136,255),P(187,68,68,255),P(221,170,170,255),P(255,221,221,255),P(255,238,221,255),P(255,255,255,255)],PC98_NAIVE_VOYAGE:[P(0,0,0,255),P(0,68,153,255),P(34,102,0,255),P(68,34,34,255),P(68,85,85,255),P(85,153,51,255),P(119,68,51,255),P(136,153,153,255),P(153,0,0,255),P(170,102,68,255),P(170,187,238,255),P(238,153,102,255),P(238,153,51,255),P(255,187,153,255),P(255,255,255,255)],PC98_HAUNTSMAN:[P(0,0,0,255),P(0,51,102,255),P(34,119,136,255),P(34,170,187,255),P(68,119,68,255),P(136,0,0,255),P(136,68,34,255),P(153,187,136,255),P(187,187,187,255),P(204,102,85,255),P(238,0,0,255),P(238,153,136,255),P(255,187,170,255),P(255,204,0,255),P(255,255,255,255)],SANDY_STONE_BEACH:[P(232,225,177,255),P(166,161,127,255),P(240,235,202,255),P(0,100,126,255),P(0,51,51,255)],VAPORWAVE:[P(255,106,213,255),P(199,116,232,255),P(173,140,255,255),P(135,149,232,255),P(148,208,255,255),P(0,0,0,255)],WIREDSOUND:[P(210,115,138,255),P(0,0,0,255),P(193,180,146,255)],KODACHROME:[P(200,30,20,255),P(220,170,40,255),P(20,60,120,255),P(40,120,50,255),P(100,60,30,255),P(245,230,200,255),P(40,30,20,255),P(255,240,220,255)],TECHNICOLOR:[P(220,20,20,255),P(0,100,90,255),P(230,190,40,255),P(20,40,140,255),P(220,170,140,255),P(15,10,10,255)],CYANOTYPE:[P(0,35,102,255),P(20,80,150,255),P(80,140,200,255),P(160,200,230,255),P(245,240,225,255)],POLAROID:[P(200,180,160,255),P(160,180,190,255),P(230,220,200,255),P(180,140,120,255),P(190,160,170,255),P(245,240,230,255),P(60,58,68,255),P(110,100,104,255)],DAGUERREOTYPE:[P(20,22,28,255),P(80,85,95,255),P(140,145,155,255),P(200,205,215,255),P(235,230,225,255)],MONDRIAN:[P(221,1,0,255),P(1,1,161,255),P(250,201,1,255),P(0,0,0,255),P(254,254,254,255)],POP_ART:[P(255,20,147,255),P(0,80,255,255),P(255,230,0,255),P(255,120,0,255),P(100,220,0,255),P(230,0,0,255),P(0,0,0,255),P(255,255,255,255)],BAUHAUS:[P(190,30,45,255),P(33,64,154,255),P(248,214,78,255),P(0,0,0,255),P(255,255,255,255),P(155,155,155,255)],UKIYO_E:[P(20,16,12,255),P(40,50,100,255),P(200,50,30,255),P(180,140,60,255),P(60,100,60,255),P(100,150,200,255),P(240,230,210,255),P(180,80,100,255)],SOVIET_POSTER:[P(200,20,20,255),P(0,0,0,255),P(240,230,210,255),P(200,170,50,255),P(60,60,60,255),P(80,90,50,255)],SYNTHWAVE:[P(13,2,33,255),P(255,41,117,255),P(0,240,255,255),P(255,230,0,255),P(21,0,80,255),P(204,0,255,255)],PHOSPHOR_AMBER:[P(0,0,0,255),P(107,52,0,255),P(204,102,0,255),P(255,176,0,255)],PHOSPHOR_GREEN:[P(0,0,0,255),P(0,59,0,255),P(0,168,0,255),P(0,255,51,255)],PHOSPHOR_WHITE:[P(0,0,0,255),P(68,68,102,255),P(153,153,187,255),P(224,224,255,255)],IBM_3278:[P(0,0,0,255),P(10,51,0,255),P(51,255,0,255),P(102,255,102,255)],FOREST:[P(26,47,26,255),P(45,90,39,255),P(74,124,63,255),P(139,105,20,255),P(196,163,90,255),P(232,220,200,255)],SUNSET:[P(26,10,46,255),P(107,29,94,255),P(212,20,90,255),P(255,106,0,255),P(255,179,71,255),P(255,236,210,255)],OCEAN:[P(12,20,69,255),P(27,85,131,255),P(46,157,174,255),P(127,205,205,255),P(240,230,211,255)],DESERT:[P(44,24,16,255),P(139,69,19,255),P(196,149,106,255),P(222,184,135,255),P(245,222,179,255),P(232,216,200,255)],RISOGRAPH:[P(255,72,176,255),P(0,120,191,255),P(255,102,94,255),P(0,169,92,255),P(255,232,0,255),P(0,0,0,255),P(255,108,47,255),P(0,136,138,255)],NEWSPRINT:[P(0,0,0,255),P(90,90,90,255),P(200,184,138,255),P(242,232,213,255)],BLUEPRINT:[P(0,43,92,255),P(26,82,118,255),P(124,185,232,255),P(240,244,248,255)],CYBERPUNK:[P(10,10,10,255),P(26,26,46,255),P(0,255,255,255),P(255,0,255,255),P(57,255,20,255),P(255,230,0,255)],PASTEL:[P(255,179,186,255),P(255,223,186,255),P(255,255,186,255),P(186,255,201,255),P(186,225,255,255),P(232,186,255,255),P(91,84,112,255),P(168,148,184,255)],ATARI_ST:[P(255,255,255,255),P(255,0,0,255),P(0,255,0,255),P(255,255,0,255),P(0,0,255,255),P(255,0,255,255),P(0,255,255,255),P(182,182,182,255),P(109,109,109,255),P(255,109,109,255),P(109,255,109,255),P(255,255,109,255),P(109,109,255,255),P(255,109,255,255),P(109,255,255,255),P(0,0,0,255)],VIRTUAL_BOY:[P(0,0,0,255),P(85,0,0,255),P(170,0,0,255),P(255,0,0,255)],GAME_GEAR:[P(0,0,0,255),P(85,85,85,255),P(170,170,170,255),P(255,255,255,255),P(255,0,0,255),P(0,0,255,255),P(0,170,0,255),P(255,255,0,255),P(255,85,0,255),P(0,170,255,255),P(255,0,170,255),P(170,85,0,255),P(0,170,170,255),P(170,0,255,255),P(255,170,170,255),P(170,255,170,255)],WONDERSWAN:[P(255,255,255,255),P(192,192,192,255),P(160,160,160,255),P(128,128,128,255),P(96,96,96,255),P(64,64,64,255),P(32,32,32,255),P(0,0,0,255)],NEO_GEO_POCKET:[P(0,0,0,255),P(255,255,255,255),P(200,48,48,255),P(48,80,200,255),P(48,176,48,255),P(224,176,48,255),P(176,48,176,255),P(48,176,176,255),P(176,96,48,255),P(240,144,160,255),P(144,144,144,255),P(96,128,48,255),P(96,48,128,255),P(176,176,176,255),P(48,48,48,255),P(224,224,176,255)],TRS80:[P(0,0,0,255),P(0,255,0,255)],THERMAL:[P(0,0,0,255),P(24,0,80,255),P(120,0,160,255),P(200,0,80,255),P(255,60,0,255),P(255,160,0,255),P(255,240,0,255),P(255,255,255,255)],NIGHT_VISION:[P(0,0,0,255),P(0,20,0,255),P(0,60,0,255),P(0,120,0,255),P(10,200,10,255),P(60,255,60,255)],XRAY:[P(0,0,0,255),P(20,30,50,255),P(60,80,120,255),P(120,150,200,255),P(200,220,240,255),P(255,255,255,255)],RADAR:[P(0,0,0,255),P(0,40,0,255),P(0,120,0,255),P(0,200,40,255),P(100,255,100,255),P(255,255,0,255),P(255,60,0,255)],AUTUMN:[P(45,20,10,255),P(140,50,10,255),P(200,80,20,255),P(230,150,30,255),P(180,30,20,255),P(100,80,30,255),P(246,220,168,255),P(138,140,58,255)],WINTER:[P(20,30,50,255),P(60,80,120,255),P(140,170,200,255),P(200,215,230,255),P(240,245,255,255),P(100,120,140,255)],SPRING:[P(255,180,200,255),P(180,230,140,255),P(255,240,150,255),P(150,200,255,255),P(220,160,255,255),P(255,255,240,255),P(63,90,60,255),P(122,90,120,255)],SEVENTIES:[P(140,60,10,255),P(180,140,40,255),P(100,80,40,255),P(80,40,20,255),P(200,160,100,255),P(240,220,180,255)],EIGHTIES:[P(255,0,128,255),P(0,200,255,255),P(180,0,255,255),P(255,255,0,255),P(0,255,128,255),P(255,100,0,255),P(20,10,40,255),P(255,255,255,255)],NINETIES:[P(0,150,150,255),P(150,0,100,255),P(200,200,0,255),P(255,100,0,255),P(0,0,0,255),P(192,192,192,255),P(255,255,255,255)],Y2K:[P(200,200,220,255),P(180,140,255,255),P(255,150,200,255),P(0,200,255,255),P(255,255,255,255),P(100,100,120,255),P(30,30,50,255)],ART_DECO:[P(0,0,0,255),P(195,155,70,255),P(40,70,60,255),P(180,40,30,255),P(230,220,200,255),P(100,120,110,255)],MEMPHIS_MILANO:[P(255,100,120,255),P(0,180,200,255),P(255,200,0,255),P(120,60,200,255),P(0,0,0,255),P(240,240,240,255),P(255,150,50,255),P(50,200,100,255)],ART_NOUVEAU:[P(40,50,30,255),P(80,110,60,255),P(160,140,80,255),P(120,50,70,255),P(60,80,100,255),P(220,210,180,255),P(140,100,60,255),P(180,160,120,255)],BYZANTINE:[P(120,20,50,255),P(180,140,20,255),P(20,40,100,255),P(160,30,20,255),P(40,80,50,255),P(240,230,210,255)],NOIR:[P(0,0,0,255),P(30,30,35,255),P(70,70,80,255),P(120,120,130,255),P(180,180,185,255),P(240,235,230,255)],AUTOCHROME:[P(50,40,30,255),P(80,100,60,255),P(160,100,60,255),P(100,70,100,255),P(140,130,100,255),P(200,180,140,255),P(80,80,110,255),P(180,140,100,255),P(20,16,14,255),P(236,226,204,255)],LOMOGRAPHY:[P(0,0,0,255),P(200,40,60,255),P(40,160,60,255),P(20,60,160,255),P(240,200,0,255),P(220,80,160,255),P(255,240,200,255)],CROSS_PROCESS:[P(0,30,30,255),P(60,180,120,255),P(200,220,80,255),P(255,200,100,255),P(80,40,120,255),P(255,120,80,255),P(245,250,220,255)],MARBLE:[P(240,238,235,255),P(200,195,190,255),P(160,155,148,255),P(120,115,108,255),P(80,75,70,255),P(45,42,38,255)],RUST:[P(40,20,10,255),P(120,50,20,255),P(180,80,30,255),P(200,120,60,255),P(160,140,100,255),P(220,200,170,255)],NEON_SIGN:[P(5,5,15,255),P(255,20,60,255),P(20,200,255,255),P(255,100,200,255),P(50,255,100,255),P(255,200,40,255)],STAINED_GLASS:[P(10,10,10,255),P(180,20,20,255),P(20,40,160,255),P(180,160,20,255),P(20,130,50,255),P(160,40,160,255),P(240,220,180,255)],GRUNGE:[P(30,25,20,255),P(80,60,40,255),P(120,100,70,255),P(60,70,50,255),P(140,130,110,255),P(180,170,150,255),P(220,214,196,255)],JAZZ:[P(10,5,20,255),P(60,20,80,255),P(180,120,40,255),P(140,30,30,255),P(30,50,100,255),P(200,180,140,255)],REGGAE:[P(0,0,0,255),P(200,40,30,255),P(240,190,0,255),P(0,130,40,255),P(255,255,255,255)],PERSIAN_MINIATURE:[P(20,30,100,255),P(0,150,160,255),P(210,170,50,255),P(200,40,30,255),P(220,180,50,255),P(240,230,210,255),P(30,20,80,255)],ABORIGINAL:[P(160,50,20,255),P(200,160,40,255),P(230,220,200,255),P(30,25,20,255),P(120,60,25,255)],MOROCCAN:[P(20,50,140,255),P(220,170,40,255),P(180,80,40,255),P(0,120,60,255),P(240,230,200,255),P(50,30,15,255)],NORDIC:[P(180,195,210,255),P(20,35,60,255),P(240,235,225,255),P(180,40,50,255),P(40,80,50,255),P(90,100,110,255)],CHINESE_PORCELAIN:[P(20,50,130,255),P(120,160,210,255),P(245,242,238,255),P(10,20,60,255),P(250,245,235,255)],MAYAN:[P(70,130,180,255),P(0,120,60,255),P(200,40,20,255),P(20,15,10,255),P(230,220,200,255),P(80,45,25,255)],KINTSUGI:[P(210,170,50,255),P(230,220,200,255),P(40,35,30,255),P(140,180,140,255),P(160,30,20,255)],WABI_SABI:[P(120,95,70,255),P(80,100,60,255),P(160,140,110,255),P(180,180,175,255),P(130,150,100,255),P(44,38,32,255),P(232,224,208,255)],STORM:[P(30,30,35,255),P(60,65,75,255),P(100,110,130,255),P(180,190,200,255),P(240,245,255,255),P(60,120,130,255)],FOG:[P(235,235,230,255),P(200,200,198,255),P(170,165,160,255),P(150,155,165,255),P(140,150,170,255),P(60,68,76,255),P(100,110,120,255)],AURORA:[P(10,15,40,255),P(0,200,80,255),P(0,220,220,255),P(160,50,200,255),P(120,255,120,255),P(200,120,180,255),P(20,25,35,255),P(230,255,240,255)],VOLCANIC:[P(15,10,10,255),P(160,30,0,255),P(255,120,0,255),P(100,90,80,255),P(200,190,180,255)],RAINBOW:[P(255,0,0,255),P(255,127,0,255),P(255,255,0,255),P(0,200,0,255),P(0,0,255,255),P(75,0,130,255),P(148,0,211,255)],COFFEE:[P(28,14,5,255),P(60,31,12,255),P(139,94,60,255),P(212,184,150,255),P(245,237,224,255)],WINE:[P(74,0,32,255),P(114,47,55,255),P(201,123,132,255),P(232,180,184,255),P(247,231,206,255)],CANDY:[P(220,20,40,255),P(255,130,180,255),P(255,240,60,255),P(80,220,60,255),P(140,50,180,255),P(255,140,0,255),P(100,180,255,255),P(255,255,255,255),P(60,20,50,255)],SPICE:[P(220,180,30,255),P(180,50,20,255),P(140,80,40,255),P(60,120,50,255),P(230,190,60,255),P(60,30,15,255),P(246,234,208,255)],ZEN_GARDEN:[P(220,215,200,255),P(80,110,60,255),P(120,115,105,255),P(190,170,90,255),P(40,35,30,255),P(100,140,160,255)],MID_CENTURY:[P(120,70,30,255),P(210,170,40,255),P(80,100,50,255),P(200,90,30,255),P(240,235,220,255),P(50,50,45,255)],TERRACOTTA:[P(100,40,20,255),P(180,100,55,255),P(220,180,140,255),P(245,240,230,255),P(60,35,20,255)],DOS_NAVIGATOR:[P(0,0,170,255),P(0,170,170,255),P(255,255,85,255),P(255,255,255,255)],WIN95:[P(0,0,0,255),P(128,0,0,255),P(0,128,0,255),P(128,128,0,255),P(0,0,128,255),P(128,0,128,255),P(0,128,128,255),P(192,192,192,255),P(128,128,128,255),P(255,0,0,255),P(0,255,0,255),P(255,255,0,255),P(0,0,255,255),P(255,0,255,255),P(0,255,255,255),P(255,255,255,255)],WORKBENCH:[P(0,85,170,255),P(255,255,255,255),P(0,0,0,255),P(255,136,0,255)],TARTAN:[P(180,20,20,255),P(20,30,80,255),P(0,80,40,255),P(230,200,40,255),P(0,0,0,255),P(240,240,240,255)],DENIM:[P(15,20,50,255),P(30,50,100,255),P(70,100,150,255),P(140,160,190,255),P(220,225,235,255)],TIE_DYE:[P(220,30,30,255),P(255,140,0,255),P(255,230,0,255),P(0,180,60,255),P(30,80,220,255),P(130,40,180,255),P(255,255,255,255),P(30,20,50,255)],PLATINUM_PRINT:[P(20,18,15,255),P(80,75,65,255),P(160,152,140,255),P(240,232,218,255)],NEBULA:[P(5,5,15,255),P(180,60,100,255),P(200,150,50,255),P(50,160,160,255),P(255,255,240,255),P(100,60,40,255),P(120,50,160,255)],MARS:[P(160,70,30,255),P(200,160,100,255),P(60,45,35,255),P(210,190,160,255),P(130,50,20,255),P(20,16,15,255),P(240,220,192,255)],GEMSTONE:[P(180,10,30,255),P(15,50,180,255),P(0,130,60,255),P(120,40,180,255),P(220,180,40,255),P(240,240,250,255),P(10,10,10,255),P(200,180,220,255)],PATINA:[P(60,40,20,255),P(50,100,70,255),P(100,160,120,255),P(170,200,170,255),P(180,120,60,255),P(20,12,8,255),P(230,240,224,255)],DUNGEON_CRAWL:[P(10,8,12,255),P(200,140,40,255),P(160,20,20,255),P(120,115,110,255),P(60,90,40,255),P(220,210,190,255),P(140,70,30,255),P(60,30,70,255)],ACID_DREAM:[P(255,0,200,255),P(0,255,60,255),P(255,120,0,255),P(80,0,180,255),P(0,255,255,255),P(255,220,0,255),P(140,0,255,255),P(255,255,255,255),P(20,0,30,255)],PIXEL_NOIR:[P(10,10,15,255),P(20,25,50,255),P(100,110,120,255),P(255,40,60,255),P(200,170,140,255),P(240,240,245,255)],HIGHWAY_SIGN:[P(0,100,60,255),P(255,255,255,255),P(255,200,0,255),P(200,20,20,255),P(0,50,130,255),P(0,0,0,255)],SAFETY:[P(200,20,20,255),P(255,200,0,255),P(0,140,60,255),P(0,80,180,255),P(255,120,0,255),P(255,255,255,255),P(0,0,0,255)],MARINA_MANOR:[P(40,35,29,255),P(14,59,82,255),P(94,45,48,255),P(99,81,67,255),P(51,93,107,255),P(28,119,163,255),P(0,142,144,255),P(149,145,142,255),P(197,163,135,255),P(103,184,214,255),P(142,187,210,255),P(233,208,151,255),P(179,221,235,255),P(243,232,204,255)],SALTSPRITE:[P(38,32,32,255),P(20,69,76,255),P(116,45,51,255),P(76,65,63,255),P(108,88,29,255),P(116,99,83,255),P(90,111,128,255),P(39,139,154,255),P(231,91,100,255),P(222,120,98,255),P(166,160,160,255),P(216,175,57,255),P(148,197,204,255),P(232,196,162,255),P(244,227,211,255)],SKYCASTLE:[P(20,25,31,255),P(29,38,69,255),P(64,51,105,255),P(92,89,146,255),P(119,106,61,255),P(141,147,161,255),P(174,147,190,255),P(215,202,222,255),P(180,218,229,255),P(240,215,123,255),P(218,237,243,255),P(247,234,189,255)],WOLFSHADOW:[P(6,20,31,255),P(58,22,10,255),P(31,39,62,255),P(116,44,20,255),P(61,79,125,255),P(205,79,56,255),P(101,112,96,255),P(131,138,144,255),P(228,140,42,255),P(186,150,138,255),P(231,167,155,255),P(179,184,177,255),P(234,216,144,255),P(245,237,201,255)],BATHHOUSE:[P(65,26,27,255),P(31,38,46,255),P(53,56,49,255),P(131,52,55,255),P(52,92,117,255),P(97,87,75,255),P(91,107,120,255),P(143,128,147,255),P(103,185,233,255),P(195,175,151,255),P(183,217,242,255),P(225,215,203,255),P(219,235,248,255)],HARVEST_MEMOIR:[P(6,26,33,255),P(19,46,65,255),P(38,67,47,255),P(62,98,72,255),P(77,109,147,255),P(121,111,24,255),P(136,152,141,255),P(111,179,130,255),P(146,187,217,255),P(220,202,44,255),P(177,213,187,255),P(195,218,234,255),P(236,226,139,255)],BROOMCOURIER:[P(89,5,20,255),P(28,26,31,255),P(181,10,42,255),P(51,53,68,255),P(6,66,90,255),P(80,65,42,255),P(64,93,97,255),P(105,91,80,255),P(14,132,180,255),P(158,131,86,255),P(217,133,148,255),P(154,154,162,255),P(126,186,194,255),P(209,183,158,255),P(192,221,225,255),P(233,219,208,255)],BIGFUZZY:[P(10,18,21,255),P(45,42,37,255),P(88,59,43,255),P(83,76,83,255),P(68,101,144,255),P(173,129,82,255),P(149,148,146,255),P(187,167,140,255),P(161,177,200,255),P(220,211,196,255)],ANIME_NINETIES_CEL:[P(29,26,38,255),P(59,51,80,255),P(107,74,94,255),P(164,87,79,255),P(217,138,108,255),P(242,189,148,255),P(251,227,196,255),P(255,248,232,255),P(91,127,166,255),P(156,195,214,255),P(77,107,74,255),P(143,174,107,255),P(194,59,67,255),P(232,178,63,255),P(122,106,98,255),P(183,169,154,255)],ANIME_SUMMER_SKY:[P(20,35,63,255),P(31,79,156,255),P(47,134,220,255),P(111,192,242,255),P(191,230,250,255),P(255,255,255,255),P(220,216,236,255),P(169,168,208,255),P(31,90,58,255),P(63,148,72,255),P(142,203,79,255),P(230,238,142,255),P(246,211,176,255),P(232,155,122,255),P(200,85,61,255),P(90,74,72,255)],ANIME_MAGICAL_GIRL:[P(58,32,72,255),P(109,58,134,255),P(167,101,196,255),P(219,166,238,255),P(255,111,174,255),P(255,169,207,255),P(255,216,232,255),P(255,250,253,255),P(86,201,232,255),P(180,240,244,255),P(255,216,79,255),P(255,242,173,255),P(245,183,154,255),P(253,224,204,255),P(122,74,92,255),P(201,58,110,255)],ANIME_NEON_CITY:[P(7,6,15,255),P(21,18,46,255),P(43,31,92,255),P(74,44,143,255),P(138,53,194,255),P(226,63,168,255),P(255,122,184,255),P(255,201,221,255),P(13,74,107,255),P(21,144,184,255),P(63,224,236,255),P(196,251,255,255),P(255,138,60,255),P(255,211,107,255),P(74,58,82,255),P(140,111,134,255)],ANIME_CHERRY_BLOSSOM:[P(46,36,48,255),P(91,63,78,255),P(143,90,102,255),P(201,128,138,255),P(238,170,180,255),P(251,208,214,255),P(255,240,241,255),P(255,255,255,255),P(111,143,184,255),P(169,200,230,255),P(220,235,247,255),P(79,110,74,255),P(138,168,106,255),P(196,210,154,255),P(243,199,164,255),P(168,68,63,255)],ANIME_GIANT_ROBOT:[P(16,19,28,255),P(42,49,66,255),P(78,90,112,255),P(135,148,168,255),P(195,204,216,255),P(247,249,251,255),P(29,63,154,255),P(63,120,224,255),P(176,31,46,255),P(236,74,60,255),P(247,181,29,255),P(255,229,138,255),P(31,107,79,255),P(95,192,138,255),P(107,63,138,255),P(232,166,124,255)],ANIME_GOLDEN_HOUR:[P(36,26,51,255),P(74,47,85,255),P(126,65,99,255),P(185,84,92,255),P(230,127,78,255),P(249,171,77,255),P(255,213,119,255),P(255,240,189,255),P(90,95,143,255),P(154,147,184,255),P(223,185,180,255),P(58,74,60,255),P(111,122,67,255),P(179,160,75,255),P(240,181,140,255),P(138,74,58,255)],ANIME_RAINY_STREET:[P(15,26,34,255),P(31,50,63,255),P(54,82,95,255),P(90,122,132,255),P(138,167,171,255),P(188,207,207,255),P(230,238,236,255),P(42,63,94,255),P(79,111,154,255),P(147,174,203,255),P(51,82,74,255),P(107,143,125,255),P(217,88,74,255),P(240,166,90,255),P(230,193,164,255),P(138,106,98,255)],PICO8_EXTENDED:[P(0,0,0,255),P(29,43,83,255),P(126,37,83,255),P(0,135,81,255),P(171,82,54,255),P(95,87,79,255),P(194,195,199,255),P(255,241,232,255),P(255,0,77,255),P(255,163,0,255),P(255,236,39,255),P(0,228,54,255),P(41,173,255,255),P(131,118,156,255),P(255,119,168,255),P(255,204,170,255),P(41,24,20,255),P(17,29,53,255),P(66,33,54,255),P(18,83,89,255),P(116,47,41,255),P(73,51,59,255),P(162,136,121,255),P(243,239,125,255),P(190,18,80,255),P(255,108,36,255),P(168,231,46,255),P(0,181,67,255),P(6,90,181,255),P(117,70,101,255),P(255,110,89,255),P(255,157,129,255)],AAP_64:[P(6,6,8,255),P(20,16,19,255),P(59,23,37,255),P(115,23,45,255),P(180,32,42,255),P(223,62,35,255),P(250,106,10,255),P(249,163,27,255),P(255,213,65,255),P(255,252,64,255),P(214,242,100,255),P(156,219,67,255),P(89,193,53,255),P(20,160,46,255),P(26,122,62,255),P(36,82,59,255),P(18,32,32,255),P(20,52,100,255),P(40,92,196,255),P(36,159,222,255),P(32,214,199,255),P(166,252,219,255),P(255,255,255,255),P(254,243,192,255),P(250,214,184,255),P(245,160,151,255),P(232,106,115,255),P(188,74,155,255),P(121,58,128,255),P(64,51,83,255),P(36,34,52,255),P(34,28,26,255),P(50,43,40,255),P(113,65,59,255),P(187,117,71,255),P(219,164,99,255),P(244,210,156,255),P(218,224,234,255),P(179,185,209,255),P(139,147,175,255),P(109,117,141,255),P(74,84,98,255),P(51,57,65,255),P(66,36,51,255),P(91,49,56,255),P(142,82,82,255),P(186,117,106,255),P(233,181,163,255),P(227,230,255,255),P(185,191,251,255),P(132,155,228,255),P(88,141,190,255),P(71,125,133,255),P(35,103,78,255),P(50,132,100,255),P(93,175,141,255),P(146,220,186,255),P(205,247,226,255),P(228,210,170,255),P(199,176,139,255),P(160,134,98,255),P(121,103,85,255),P(90,78,68,255),P(66,57,52,255)],APOLLO:[P(23,32,56,255),P(37,58,94,255),P(60,94,139,255),P(79,143,186,255),P(115,190,211,255),P(164,221,219,255),P(25,51,45,255),P(37,86,46,255),P(70,130,50,255),P(117,167,67,255),P(168,202,88,255),P(208,218,145,255),P(77,43,50,255),P(122,72,65,255),P(173,119,87,255),P(192,148,115,255),P(215,181,148,255),P(231,213,179,255),P(52,28,39,255),P(96,44,44,255),P(136,75,43,255),P(190,119,43,255),P(222,158,65,255),P(232,193,112,255),P(36,21,39,255),P(65,29,49,255),P(117,36,56,255),P(165,48,48,255),P(207,87,60,255),P(218,134,62,255),P(30,29,57,255),P(64,39,81,255),P(122,54,123,255),P(162,62,140,255),P(198,81,151,255),P(223,132,165,255),P(9,10,20,255),P(16,20,31,255),P(21,29,40,255),P(32,46,55,255),P(57,74,80,255),P(87,114,119,255),P(129,151,150,255),P(168,181,178,255),P(199,207,204,255),P(235,237,233,255)],ARNE_16:[P(0,0,0,255),P(73,60,43,255),P(190,38,51,255),P(224,111,139,255),P(157,157,157,255),P(164,100,34,255),P(235,137,49,255),P(247,226,107,255),P(255,255,255,255),P(27,38,50,255),P(47,72,78,255),P(68,137,26,255),P(163,206,39,255),P(0,87,132,255),P(49,162,242,255),P(178,220,239,255)],BUBBLEGUM_16:[P(22,23,26,255),P(127,6,34,255),P(214,36,17,255),P(255,132,38,255),P(255,209,0,255),P(250,253,255,255),P(255,128,164,255),P(255,38,116,255),P(148,33,106,255),P(67,0,103,255),P(35,73,117,255),P(104,174,212,255),P(191,255,60,255),P(16,210,117,255),P(0,120,153,255),P(0,40,89,255)],CC_29:[P(242,240,229,255),P(184,181,185,255),P(134,129,136,255),P(100,99,101,255),P(69,68,79,255),P(58,56,88,255),P(33,33,35,255),P(53,43,66,255),P(67,67,106,255),P(75,128,202,255),P(104,194,211,255),P(162,220,199,255),P(237,225,158,255),P(211,160,104,255),P(180,82,82,255),P(106,83,110,255),P(75,65,88,255),P(128,73,58,255),P(167,123,91,255),P(229,206,180,255),P(194,211,104,255),P(138,176,96,255),P(86,123,121,255),P(78,88,74,255),P(123,114,67,255),P(178,180,126,255),P(237,200,196,255),P(207,138,203,255),P(95,85,106,255)],DAWNBRINGER_16:[P(20,12,28,255),P(68,36,52,255),P(48,52,109,255),P(78,74,78,255),P(133,76,48,255),P(52,101,36,255),P(208,70,72,255),P(117,113,97,255),P(89,125,206,255),P(210,125,44,255),P(133,149,161,255),P(109,170,44,255),P(210,170,153,255),P(109,194,202,255),P(218,212,94,255),P(222,238,214,255)],DAWNBRINGER_32:[P(0,0,0,255),P(34,32,52,255),P(69,40,60,255),P(102,57,49,255),P(143,86,59,255),P(223,113,38,255),P(217,160,102,255),P(238,195,154,255),P(251,242,54,255),P(153,229,80,255),P(106,190,48,255),P(55,148,110,255),P(75,105,47,255),P(82,75,36,255),P(50,60,57,255),P(63,63,116,255),P(48,96,130,255),P(91,110,225,255),P(99,155,255,255),P(95,205,228,255),P(203,219,252,255),P(255,255,255,255),P(155,173,183,255),P(132,126,135,255),P(105,106,106,255),P(89,86,82,255),P(118,66,138,255),P(172,50,50,255),P(217,87,99,255),P(215,123,186,255),P(143,151,74,255),P(138,111,48,255)],ENDESGA_16:[P(228,166,114,255),P(184,111,80,255),P(116,63,57,255),P(63,40,50,255),P(158,40,53,255),P(229,59,68,255),P(251,146,43,255),P(255,231,98,255),P(99,198,77,255),P(50,115,69,255),P(25,61,63,255),P(79,103,129,255),P(175,191,210,255),P(255,255,255,255),P(44,232,244,255),P(4,132,209,255)],ENDESGA_32:[P(190,74,47,255),P(215,118,67,255),P(234,212,170,255),P(228,166,114,255),P(184,111,80,255),P(115,62,57,255),P(62,39,49,255),P(162,38,51,255),P(228,59,68,255),P(247,118,34,255),P(254,174,52,255),P(254,231,97,255),P(99,199,77,255),P(62,137,72,255),P(38,92,66,255),P(25,60,62,255),P(18,78,137,255),P(0,153,219,255),P(44,232,245,255),P(255,255,255,255),P(192,203,220,255),P(139,155,180,255),P(90,105,136,255),P(58,68,102,255),P(38,43,68,255),P(24,20,37,255),P(255,0,68,255),P(104,56,108,255),P(181,80,136,255),P(246,117,122,255),P(232,183,150,255),P(194,133,105,255)],ENDESGA_64:[P(255,0,64,255),P(19,19,19,255),P(27,27,27,255),P(39,39,39,255),P(61,61,61,255),P(93,93,93,255),P(133,133,133,255),P(180,180,180,255),P(255,255,255,255),P(199,207,221,255),P(146,161,185,255),P(101,115,146,255),P(66,76,110,255),P(42,47,78,255),P(26,25,50,255),P(14,7,27,255),P(28,18,28,255),P(57,31,33,255),P(93,44,40,255),P(138,72,54,255),P(191,111,74,255),P(230,156,105,255),P(246,202,159,255),P(249,230,207,255),P(237,171,80,255),P(224,116,56,255),P(198,69,36,255),P(142,37,29,255),P(255,80,0,255),P(237,118,20,255),P(255,162,20,255),P(255,200,37,255),P(255,235,87,255),P(211,252,126,255),P(153,230,95,255),P(90,197,79,255),P(51,152,75,255),P(30,111,80,255),P(19,76,76,255),P(12,46,68,255),P(0,57,109,255),P(0,105,170,255),P(0,152,220,255),P(0,205,249,255),P(12,241,255,255),P(148,253,255,255),P(253,210,237,255),P(243,137,245,255),P(219,63,253,255),P(122,9,250,255),P(48,3,217,255),P(12,2,147,255),P(3,25,63,255),P(59,20,67,255),P(98,36,97,255),P(147,56,143,255),P(202,82,201,255),P(200,80,134,255),P(246,129,135,255),P(245,85,93,255),P(234,50,60,255),P(196,36,48,255),P(137,30,43,255),P(87,28,39,255)],FANTASY_24:[P(31,36,10,255),P(57,87,28,255),P(165,140,39,255),P(239,172,40,255),P(239,216,161,255),P(171,92,28,255),P(24,63,57,255),P(239,105,47,255),P(239,183,117,255),P(165,98,67,255),P(119,52,33,255),P(114,65,19,255),P(42,29,13,255),P(57,42,28,255),P(104,76,60,255),P(146,126,106,255),P(39,100,104,255),P(239,58,12,255),P(69,35,13,255),P(60,159,156,255),P(155,26,10,255),P(54,23,12,255),P(85,15,10,255),P(48,15,10,255)],ISLAND_JOY_16:[P(255,255,255,255),P(109,247,193,255),P(17,173,193,255),P(96,108,129,255),P(57,52,87,255),P(30,136,117,255),P(91,179,97,255),P(161,229,90,255),P(247,228,118,255),P(249,146,82,255),P(203,77,104,255),P(106,55,113,255),P(201,36,100,255),P(244,140,182,255),P(247,182,158,255),P(155,156,130,255)],JOURNEY:[P(5,9,20,255),P(17,5,36,255),P(59,6,58,255),P(105,23,73,255),P(156,50,71,255),P(212,100,83,255),P(245,161,93,255),P(255,207,142,255),P(255,122,125,255),P(255,65,125,255),P(214,26,136,255),P(148,0,122,255),P(66,0,78,255),P(34,0,41,255),P(16,7,38,255),P(37,8,44,255),P(61,17,50,255),P(115,38,61,255),P(189,64,53,255),P(237,123,57,255),P(255,184,74,255),P(255,245,64,255),P(198,216,49,255),P(119,176,42,255),P(66,144,88,255),P(44,100,94,255),P(21,60,74,255),P(5,33,55,255),P(14,4,33,255),P(12,11,66,255),P(3,39,105,255),P(20,68,145,255),P(72,139,212,255),P(120,215,255,255),P(176,255,241,255),P(250,255,255,255),P(199,212,225,255),P(146,143,184,255),P(91,83,125,255),P(57,41,70,255),P(36,20,44,255),P(14,15,44,255),P(19,34,67,255),P(26,70,107,255),P(16,144,142,255),P(40,192,116,255),P(61,255,110,255),P(248,255,184,255),P(240,194,151,255),P(207,150,140,255),P(143,87,101,255),P(82,41,75,255),P(15,2,46,255),P(53,0,59,255),P(100,0,76,255),P(155,14,62,255),P(212,30,60,255),P(237,76,64,255),P(255,151,87,255),P(212,102,47,255),P(156,52,26,255),P(105,27,34,255),P(69,12,40,255),P(45,0,46,255)],LOST_CENTURY:[P(209,177,135,255),P(199,123,88,255),P(174,93,64,255),P(121,68,74,255),P(75,61,68,255),P(186,145,88,255),P(146,116,65,255),P(77,69,57,255),P(119,116,59,255),P(179,165,85,255),P(210,201,165,255),P(140,171,161,255),P(75,114,110,255),P(87,72,82,255),P(132,120,117,255),P(171,155,142,255)],LUX2K:[P(37,19,26,255),P(61,37,59,255),P(82,59,64,255),P(31,55,54,255),P(42,90,57,255),P(66,127,59,255),P(128,165,63,255),P(187,196,78,255),P(150,198,65,255),P(204,246,31,255),P(138,150,31,255),P(92,107,83,255),P(137,90,69,255),P(209,133,30,255),P(255,213,105,255),P(191,112,77,255),P(225,161,113,255),P(230,222,202,255),P(155,76,81,255),P(128,41,84,255),P(208,25,70,255),P(232,68,68,255),P(64,54,159,255),P(113,68,255,255),P(175,105,191,255),P(234,165,255,255),P(88,128,204,255),P(98,171,212,255),P(155,240,253,255),P(202,230,245,255),P(255,255,255,255),P(167,172,186,255),P(96,96,96,255),P(86,88,123,255),P(154,133,113,255),P(223,187,179,255)],NA16:[P(140,143,174,255),P(88,69,99,255),P(62,33,55,255),P(154,99,72,255),P(215,155,125,255),P(245,237,186,255),P(192,199,65,255),P(100,125,52,255),P(228,148,58,255),P(157,48,59,255),P(210,100,113,255),P(112,55,127,255),P(126,196,193,255),P(52,133,157,255),P(23,67,75,255),P(31,14,28,255)],RESURRECT_64:[P(46,34,47,255),P(62,53,70,255),P(98,85,101,255),P(150,108,108,255),P(171,148,122,255),P(105,79,98,255),P(127,112,138,255),P(155,171,178,255),P(199,220,208,255),P(255,255,255,255),P(110,39,39,255),P(179,56,49,255),P(234,79,54,255),P(245,125,74,255),P(174,35,52,255),P(232,59,59,255),P(251,107,29,255),P(247,150,23,255),P(249,194,43,255),P(122,48,69,255),P(158,69,57,255),P(205,104,61,255),P(230,144,78,255),P(251,185,84,255),P(76,62,36,255),P(103,102,51,255),P(162,169,71,255),P(213,224,75,255),P(251,255,134,255),P(22,90,76,255),P(35,144,99,255),P(30,188,115,255),P(145,219,105,255),P(205,223,108,255),P(49,54,56,255),P(55,78,74,255),P(84,126,100,255),P(146,169,132,255),P(178,186,144,255),P(11,94,101,255),P(11,138,143,255),P(14,175,155,255),P(48,225,185,255),P(143,248,226,255),P(50,51,83,255),P(72,74,119,255),P(77,101,180,255),P(77,155,230,255),P(143,211,255,255),P(69,41,63,255),P(107,62,117,255),P(144,94,169,255),P(168,132,243,255),P(234,173,237,255),P(117,60,84,255),P(162,75,111,255),P(207,101,127,255),P(237,128,153,255),P(131,28,93,255),P(195,36,84,255),P(240,79,120,255),P(246,129,129,255),P(252,167,144,255),P(253,203,176,255)],ROSY_42:[P(33,24,27,255),P(59,32,39,255),P(125,56,51,255),P(171,81,48,255),P(207,117,43,255),P(240,181,65,255),P(255,238,131,255),P(200,212,93,255),P(99,171,63,255),P(59,125,79,255),P(47,87,83,255),P(40,53,64,255),P(27,31,33,255),P(43,43,69,255),P(58,63,94,255),P(76,104,133,255),P(79,164,184,255),P(146,232,192,255),P(245,255,232,255),P(223,224,232,255),P(163,167,194,255),P(104,111,153,255),P(64,73,115,255),P(44,53,77,255),P(20,24,46,255),P(75,29,82,255),P(105,36,100,255),P(156,42,112,255),P(204,47,123,255),P(255,82,119,255),P(255,194,161,255),P(255,137,51,255),P(230,69,57,255),P(173,47,69,255),P(120,29,79,255),P(79,29,76,255),P(41,29,43,255),P(61,41,54,255),P(82,51,63,255),P(143,77,87,255),P(189,106,98,255),P(255,174,112,255)],SHELTZY32:[P(140,255,222,255),P(69,184,179,255),P(131,151,64,255),P(201,236,133,255),P(70,198,87,255),P(21,137,104,255),P(44,91,109,255),P(34,42,92,255),P(86,106,137,255),P(139,171,191,255),P(204,226,225,255),P(255,219,165,255),P(204,172,104,255),P(163,109,62,255),P(104,60,52,255),P(0,0,0,255),P(56,0,44,255),P(102,59,147,255),P(139,114,222,255),P(156,216,252,255),P(94,150,221,255),P(57,83,192,255),P(128,12,83,255),P(195,75,145,255),P(255,148,179,255),P(189,31,63,255),P(236,97,74,255),P(255,164,104,255),P(255,246,174,255),P(255,218,112,255),P(244,176,60,255),P(255,255,255,255)],STEAM_LORDS:[P(33,59,37,255),P(58,96,74,255),P(79,119,84,255),P(161,159,124,255),P(119,116,79,255),P(119,92,79,255),P(96,59,58,255),P(59,33,55,255),P(23,14,25,255),P(47,33,59,255),P(67,58,96,255),P(79,82,119,255),P(101,115,140,255),P(124,148,161,255),P(160,185,186,255),P(192,209,204,255)],SWEETIE_16:[P(26,28,44,255),P(93,39,93,255),P(177,62,83,255),P(239,125,87,255),P(255,205,117,255),P(167,240,112,255),P(56,183,100,255),P(37,113,121,255),P(41,54,111,255),P(59,93,201,255),P(65,166,246,255),P(115,239,247,255),P(244,244,244,255),P(148,176,194,255),P(86,108,134,255),P(51,60,87,255)],VINIK24:[P(0,0,0,255),P(111,103,118,255),P(154,154,151,255),P(197,204,184,255),P(139,85,128,255),P(195,136,144,255),P(165,147,165,255),P(102,96,146,255),P(154,79,80,255),P(194,141,117,255),P(124,161,192,255),P(65,106,163,255),P(141,98,104,255),P(190,149,92,255),P(104,172,169,255),P(56,112,128,255),P(110,105,98,255),P(147,161,103,255),P(110,170,120,255),P(85,112,100,255),P(157,159,127,255),P(126,158,153,255),P(93,104,114,255),P(67,52,85,255)],ZUGHY_32:[P(71,45,60,255),P(94,54,67,255),P(122,68,74,255),P(160,91,83,255),P(191,121,88,255),P(238,161,96,255),P(244,204,161,255),P(182,213,60,255),P(113,170,52,255),P(57,123,68,255),P(60,89,86,255),P(48,44,46,255),P(90,83,83,255),P(125,112,113,255),P(160,147,142,255),P(207,198,184,255),P(223,246,245,255),P(138,235,241,255),P(40,204,223,255),P(57,120,168,255),P(57,71,120,255),P(57,49,75,255),P(86,64,100,255),P(142,71,140,255),P(205,96,147,255),P(255,174,182,255),P(244,180,27,255),P(244,126,27,255),P(230,72,46,255),P(169,59,59,255),P(130,112,148,255),P(79,84,107,255)],AMMO_8:[P(4,12,6,255),P(17,35,24,255),P(30,58,41,255),P(48,93,66,255),P(77,128,97,255),P(137,162,87,255),P(190,220,127,255),P(238,255,204,255)],BERRY_NEBULA:[P(108,237,237,255),P(108,185,201,255),P(109,133,165,255),P(110,81,129,255),P(111,29,92,255),P(79,20,70,255),P(46,10,48,255),P(13,0,26,255)],BLOODMOON21:[P(19,3,16,255),P(29,5,24,255),P(39,7,33,255),P(60,9,33,255),P(82,11,32,255),P(125,15,31,255),P(168,20,29,255),P(211,24,28,255),P(255,37,43,255)],CURIOSITIES:[P(70,66,94,255),P(21,120,140,255),P(0,185,190,255),P(255,238,204,255),P(255,176,163,255),P(255,105,115,255)],DEMICHROME:[P(33,30,32,255),P(85,85,104,255),P(160,160,139,255),P(233,239,236,255)],DREAMSCAPE8:[P(201,204,161,255),P(202,160,90,255),P(174,106,71,255),P(139,64,73,255),P(84,51,68,255),P(81,82,98,255),P(99,120,125,255),P(142,160,145,255)],FUNKYFUTURE_8:[P(43,15,84,255),P(171,31,101,255),P(255,79,105,255),P(255,247,248,255),P(255,129,66,255),P(255,218,69,255),P(51,104,220,255),P(73,231,236,255)],HOLLOW:[P(15,15,27,255),P(86,90,117,255),P(198,183,190,255),P(250,251,246,255)],ICE_CREAM_GB:[P(124,63,88,255),P(235,107,111,255),P(249,168,117,255),P(255,246,211,255)],KIROKAZE_GAMEBOY:[P(51,44,80,255),P(70,135,143,255),P(148,227,68,255),P(226,243,228,255)],MIDNIGHT_ABLAZE:[P(255,130,116,255),P(213,60,106,255),P(124,24,60,255),P(70,14,43,255),P(49,5,30,255),P(31,5,16,255),P(19,2,8,255)],MIST_GB:[P(45,27,0,255),P(30,96,110,255),P(90,185,168,255),P(196,240,194,255)],MONITOR_GLOW:[P(34,35,35,255),P(240,246,240,255)],NYX8:[P(8,20,30,255),P(15,42,63,255),P(32,57,79,255),P(246,214,189,255),P(195,163,138,255),P(153,117,119,255),P(129,98,113,255),P(78,73,95,255)],OIL_6:[P(251,245,239,255),P(242,211,171,255),P(198,159,165,255),P(139,109,156,255),P(73,77,126,255),P(39,39,68,255)],POLLEN8:[P(115,70,76,255),P(171,86,117,255),P(238,106,124,255),P(255,167,165,255),P(255,224,126,255),P(255,231,214,255),P(114,220,187,255),P(52,172,186,255)],RUST_GOLD_8:[P(246,205,38,255),P(172,107,38,255),P(86,50,38,255),P(51,28,23,255),P(187,127,87,255),P(114,89,86,255),P(57,57,57,255),P(32,32,32,255)],SLSO8:[P(13,43,69,255),P(32,60,86,255),P(84,78,104,255),P(141,105,122,255),P(208,129,89,255),P(255,170,94,255),P(255,212,163,255),P(255,236,214,255)],TWILIGHT_5:[P(251,187,173,255),P(238,134,149,255),P(74,122,150,255),P(51,63,88,255),P(41,40,49,255)],WAVERATOR:[P(12,13,20,255),P(24,28,40,255),P(35,49,61,255),P(51,80,93,255),P(78,127,125,255),P(83,167,136,255),P(112,211,139,255),P(203,255,216,255)],WPLACE_SIMPLE:sd,WPLACE_COMPLETE:[...sd,P(170,170,170,255),P(170,170,170,255),P(165,14,30,255),P(250,128,114,255),P(228,92,26,255),P(156,132,49,255),P(197,173,49,255),P(232,212,95,255),P(74,107,58,255),P(90,148,74,255),P(132,197,115,255),P(15,121,159,255),P(187,250,242,255),P(125,199,255,255),P(77,49,184,255),P(74,66,132,255),P(122,113,196,255),P(181,174,241,255),P(155,82,73,255),P(209,128,120,255),P(250,182,164,255),P(219,164,99,255),P(123,99,82,255),P(156,132,107,255),P(214,181,148,255),P(209,128,81,255),P(255,197,165,255),P(109,100,63,255),P(148,140,107,255),P(205,197,158,255),P(51,57,65,255),P(109,117,141,255),P(179,185,209,255)],EMPTY:[]};for(let[e,{colors:t}]of Object.entries(od))Object.defineProperty(cd,e,{value:t,enumerable:!1});var ld={"CGA / EGA":[{key:`CGA`,desc:`IBM Color Graphics Adapter — the original 16-color PC palette`},{key:`CGA_MICROSOFT_256`,desc:`The 20 colors that Windows kept for itself on 256-color screens`},{key:`CGA_NTSC`,desc:`CGA colors as they appeared through NTSC composite video`},{key:`CMYK`,desc:`Cyan, magenta, yellow, black — print process primaries`},{key:`EGA_MODE4_PALETTE1_HIGH`,desc:`CGA mode 4 palette 1 high intensity`},{key:`EGA_MODE4_PALETTE1_LOW`,desc:`CGA mode 4 palette 1 — magenta, cyan, white on black`},{key:`EGA_MODE4_PALETTE2_HIGH`,desc:`CGA mode 4 palette 2 high intensity`},{key:`EGA_MODE4_PALETTE2_LOW`,desc:`CGA mode 4 palette 2 — green, red, yellow on black`},{key:`EGA_MODE5_PALETTE3_HIGH`,desc:`CGA mode 5 palette 3 high intensity`},{key:`EGA_MODE5_PALETTE3_LOW`,desc:`CGA mode 5 palette 3 — cyan, red, gray on black`}],"Home Computers":[{key:`AMSTRAD_CPC`,desc:`Amstrad CPC — all 27 colors, three levels for each of red, green and blue`},{key:`APPLE2`,desc:`Apple II — 16-color hi-res palette with artifact colors`},{key:`ATARI_ST`,desc:`Atari ST — the 16 colors the desktop starts with, from 512 possible`},{key:`C64`,desc:`Commodore 64 — the best-selling 8-bit home computer`},{key:`C64_NTSC`,desc:`C64 palette with NTSC color shift`},{key:`MAC2`,desc:`Macintosh II — first color Mac, 16-color system palette`},{key:`MSX`,desc:`MSX home computer — TI TMS9918 video chip palette`},{key:`MSX2_MODE6`,desc:`MSX2 mode 6 — restricted 4-color subpalette`},{key:`TELETEXT_BBC_MICRO`,desc:`BBC Micro teletext — 8 bold broadcast colors`},{key:`TRS80`,desc:`TRS-80 — green phosphor monochrome, 2 colors`},{key:`VIC20`,desc:`Commodore VIC-20 — warm-toned predecessor to the C64`},{key:`ZX_SPECTRUM`,desc:`Sinclair ZX Spectrum — 15 colors, bright and normal variants`}],"Consoles & Handhelds":[{key:`GAME_GEAR`,desc:`Sega Game Gear — 12-bit color, 4096 possible`},{key:`GAMEBOY`,desc:`Game Boy DMG — 4 shades of yellow-green LCD`},{key:`GAMEBOY_COLOR`,desc:`Game Boy Color — boot ROM default palette`},{key:`GAMEBOY_POCKET`,desc:`Game Boy Pocket — cooler gray-green LCD tones`},{key:`NEO_GEO_POCKET`,desc:`Neo Geo Pocket Color — SNK's handheld 16-color palette`},{key:`NES`,desc:`Nintendo Entertainment System — all 55 colors of the 2C02 PPU`},{key:`SEGA_MASTER_SYSTEM`,desc:`Sega Master System — all 64 colors of its 6-bit RGB`},{key:`SNES`,desc:`Super Nintendo — curated from 15-bit color space`},{key:`VIRTUAL_BOY`,desc:`Virtual Boy — 4 shades of red on black`},{key:`WONDERSWAN`,desc:`Bandai WonderSwan — 8-shade grayscale LCD`}],"Fantasy Consoles":[{key:`PICO8`,desc:`PICO-8 — beloved 16-color palette for pixel art`},{key:`PICO8_EXTENDED`,desc:`PICO-8 with its 16 hidden colors — 32 in all`}],"Pixel Art":[{key:`AAP_64`,desc:`64 bright, saturated colors by Adigun A. Polack`},{key:`APOLLO`,desc:`46 natural earth, leaf and sky colors by AdamCYounis`},{key:`ARNE_16`,desc:`A classic of early pixel art by Arne`},{key:`BUBBLEGUM_16`,desc:`Loud candy colors by PineappleOnPizza`},{key:`CC_29`,desc:`29 calm, dusty colors by Alpha6`},{key:`DAWNBRINGER_16`,desc:`Muted all-rounder by DawnBringer, made for the pixel art community`},{key:`DAWNBRINGER_32`,desc:`The larger DawnBringer set, with room for skin and leaves`},{key:`ENDESGA_16`,desc:`Punchy game colors by ENDESGA`},{key:`ENDESGA_32`,desc:`Vivid and versatile, a favorite of indie games, by ENDESGA`},{key:`ENDESGA_64`,desc:`Long, smooth ramps in every hue by ENDESGA`},{key:`FANTASY_24`,desc:`Rust, moss and parchment for old quests`},{key:`ISLAND_JOY_16`,desc:`Tropical and cheerful by Kerrie Lake`},{key:`JOURNEY`,desc:`64 colors from deep space to desert sun by PineappleOnPizza`},{key:`LOST_CENTURY`,desc:`Faded browns and teals by SurrealEmber`},{key:`LUX2K`,desc:`Balanced colors with neon accents`},{key:`NA16`,desc:`Warm and earthy with a plum shadow by Nauris`},{key:`RESURRECT_64`,desc:`64 rich colors with purple shadows by Kerrie Lake`},{key:`ROSY_42`,desc:`42 colors with warm reds and pinks by PineappleOnPizza`},{key:`SHELTZY32`,desc:`Clear, playful colors by NatTorpedia`},{key:`STEAM_LORDS`,desc:`Foggy metal, moss and brick by Slynyrd`},{key:`SWEETIE_16`,desc:`The soft, clear colors of the TIC-80 console by GrafxKid`},{key:`VINIK24`,desc:`24 low-contrast pastels by Vinik`},{key:`WPLACE_SIMPLE`,desc:`Wplace.live — 31 free colors`},{key:`WPLACE_COMPLETE`,desc:`Wplace.live — all free and unlockable colors`},{key:`ZUGHY_32`,desc:`Woodland and ocean colors by Zughy`}],"Pixel Art, Few Colors":[{key:`AMMO_8`,desc:`Eight army greens, from black to pale yellow`},{key:`BERRY_NEBULA`,desc:`From icy blue down to dark berry by LostInIndigo`},{key:`BLOODMOON21`,desc:`Nothing but black and red by Ademack`},{key:`CURIOSITIES`,desc:`Teal shadows and peach light by sukinapan`},{key:`DEMICHROME`,desc:`Four grays with a hint of color by Space Sandwich`},{key:`DREAMSCAPE8`,desc:`Dry grass and dusk by Kerrie Lake`},{key:`FUNKYFUTURE_8`,desc:`Neon on deep violet by Shamaboy`},{key:`HOLLOW`,desc:`Four cold cave tones by Poltergasm`},{key:`ICE_CREAM_GB`,desc:`Four flavors for a handheld by Kerrie Lake`},{key:`KIROKAZE_GAMEBOY`,desc:`Plum, sea blue and lime by Kirokaze`},{key:`MIDNIGHT_ABLAZE`,desc:`Embers in the dark by Inkpendude`},{key:`MIST_GB`,desc:`Brown ink and misty green by Kerrie Lake`},{key:`MONITOR_GLOW`,desc:`Soft black and white by Polyducks`},{key:`NYX8`,desc:`Night blue against warm sand`},{key:`OIL_6`,desc:`Six dreamy steps from navy to cream`},{key:`POLLEN8`,desc:`Pink, yellow and mint by Conker`},{key:`RUST_GOLD_8`,desc:`Gold on rusted iron by Trigo Mathmancer`},{key:`SLSO8`,desc:`Sunset over a dark sea by Luis Miguel Maldonado`},{key:`TWILIGHT_5`,desc:`Five colors of dusk by Star`},{key:`WAVERATOR`,desc:`A green glow from deep water by Mig Moog`}],"Game Aesthetic":[{key:`ACID_DREAM`,desc:`Psychedelic — electric magenta, acid green, ultraviolet`},{key:`BAR_11_HALL_B`,desc:`Cyberpunk bartending — dark purples to neon pink`},{key:`DUNGEON_CRAWL`,desc:`Dark fantasy torch-lit stone — amber, blood, moss`},{key:`FALLWELL`,desc:`Falling action — white, red, blue on black`},{key:`FALLWELL_FURIOUS`,desc:`Falling action fury — cyan, magenta, orange`},{key:`FALLWELL_GREENBOY`,desc:`Falling action handheld — muted green tones`},{key:`FALLWELL_NIKAIDO`,desc:`Falling action Nikaido variant`},{key:`FALLWELL_RGB`,desc:`Falling action RGB variant`},{key:`FALLWELL_ZENNYAN`,desc:`Falling action pastel variant`},{key:`ICY_MOUNTAIN`,desc:`Cold alpine blues with warm skin and golden accents`},{key:`NEON_DUSK`,desc:`Vivid neon-on-dark with cyan and magenta emphasis`},{key:`NEON_VIOLENCE`,desc:`Aggressive neons — hot pink, cyan, purple, blood red`},{key:`ONE_BIT`,desc:`1-bit warm rendering — near-black and warm white`},{key:`PIXEL_NOIR`,desc:`Noir pixel art — dark blues with neon red accent`},{key:`RETRO_KNIGHT`,desc:`NES-inspired but richer — deep blues and warm golds`},{key:`TERRABOUND_1`,desc:`Quirky RPG earth tones with pink and gold accents`}],"PC-98":[{key:`PC98_DEIMOS`,desc:`NEC PC-98 sci-fi palette — Mars moon atmosphere`},{key:`PC98_HAUNTSMAN`,desc:`PC-98 horror — dark supernatural palette`},{key:`PC98_MAIDEN_CHERUB`,desc:`PC-98 fantasy — ethereal pastels and deep tones`},{key:`PC98_NAIVE_VOYAGE`,desc:`PC-98 adventure — warm journey colors`},{key:`PC98_SPACE_DEPUTIES`,desc:`PC-98 space adventure — cinematic blues and oranges`},{key:`PC98_YUNA`,desc:`PC-98 visual novel — soft warm tones`}],"Film & Photography":[{key:`AUTOCHROME`,desc:`Autochrome Lumière — early color photography, muted & dreamy`},{key:`CROSS_PROCESS`,desc:`Cross-processed E6↔C41 — green shift, purple shadows`},{key:`CYANOTYPE`,desc:`Prussian blue sun-printing process on cream paper`},{key:`DAGUERREOTYPE`,desc:`Silver-mercury process — cool metallic tones (1839)`},{key:`KODACHROME`,desc:`Kodachrome slide film — warm, saturated, legendary`},{key:`LOMOGRAPHY`,desc:`Lomo — cross-processed, saturated, crushed blacks`},{key:`NOIR`,desc:`Film noir — high-contrast grayscale with warm whites`},{key:`PLATINUM_PRINT`,desc:`Platinum/palladium print — warm rich blacks on cream`},{key:`POLAROID`,desc:`Faded instant film — desaturated warm with cyan shadows`},{key:`SEPIA`,desc:`Sepia toning — 8-shade warm brown gradient`},{key:`TECHNICOLOR`,desc:`3-strip Technicolor — oversaturated Hollywood primaries`}],Anime:[{key:`ANIME_NINETIES_CEL`,desc:`Hand-painted cels — warm skin, dusty blue, brick, mustard`},{key:`ANIME_SUMMER_SKY`,desc:`Endless vacation — deep sky, heaped clouds, fresh leaves`},{key:`ANIME_MAGICAL_GIRL`,desc:`Transformation scene — candy pink, violet, sparkle gold, aqua`},{key:`ANIME_NEON_CITY`,desc:`Rain and holograms — ink violet, hot pink, cyan, amber`},{key:`ANIME_CHERRY_BLOSSOM`,desc:`First day of school — petals, pale sky, soft green`},{key:`ANIME_GIANT_ROBOT`,desc:`Hangar and hero colors — steel grays, blue, red, yellow`},{key:`ANIME_GOLDEN_HOUR`,desc:`The walk home — orange light, plum shadows, tall grass`},{key:`ANIME_RAINY_STREET`,desc:`Gray-green streets, wet asphalt and one red umbrella`}],"Animated Knockoffs":[{key:`BATHHOUSE`,desc:`Spirit bathhouse and a train over the sea — lacquer red, dusk violet, sky blue`},{key:`BIGFUZZY`,desc:`Forest neighbor in the rain — bark, wet stone, camphor green-blue`},{key:`BROOMCOURIER`,desc:`Harbor town by broom — ribbon red, bakery cream, sea blue`},{key:`HARVEST_MEMOIR`,desc:`Country scrapbook — leaf green, cloud blue, sunflower`},{key:`MARINA_MANOR`,desc:`Seaside mystery — mahogany, petrol blue, sanded brass`},{key:`SALTSPRITE`,desc:`Sunlit surf — coral, deep sea teal, goldfish yellow`},{key:`SKYCASTLE`,desc:`Floating island — ultramarine, orchid, beacon gold`},{key:`WOLFSHADOW`,desc:`Ancient woodland — iron blue, bark brown, signal red`}],"Art & Design":[{key:`ART_DECO`,desc:`Roaring twenties luxury — gold, jade, lacquer, ivory`},{key:`ART_NOUVEAU`,desc:`Organic curves era — sage, antique gold, muted rose`},{key:`BAUHAUS`,desc:`Kandinsky color theory — geometric primaries + gray`},{key:`BYZANTINE`,desc:`Eastern Roman mosaics — Tyrian purple, gold leaf, lapis`},{key:`MEMPHIS_MILANO`,desc:`Memphis-Milano — Sottsass postmodern riot of color (1981)`},{key:`MONDRIAN`,desc:`De Stijl — red, blue, yellow, black, white (1920s)`},{key:`POP_ART`,desc:`Warhol / Lichtenstein — bold commercial primaries`},{key:`SOVIET_POSTER`,desc:`Constructivist propaganda — bold red, black, cream, gold`},{key:`UKIYO_E`,desc:`Japanese woodblock print — sumi, indigo, vermillion`}],"Monochrome CRT":[{key:`IBM_3278`,desc:`IBM 3278 terminal — specific green-on-black tone`},{key:`PHOSPHOR_AMBER`,desc:`P3 amber phosphor — warm IBM terminal glow`},{key:`PHOSPHOR_GREEN`,desc:`P1/P39 green phosphor — classic terminal aesthetic`},{key:`PHOSPHOR_WHITE`,desc:`P4 blue-white phosphor — paper-white terminal`}],Instruments:[{key:`NIGHT_VISION`,desc:`Image intensifier — glowing greens on black`},{key:`RADAR`,desc:`Radar scope — green sweep with yellow and red warnings`},{key:`THERMAL`,desc:`Thermal camera — violet cold to white heat`},{key:`XRAY`,desc:`X-ray film — cold blue shadows and white bone`}],"Nature & Seasons":[{key:`AUTUMN`,desc:`Fall foliage — burnt sienna, rust, maple red, gold`},{key:`DESERT`,desc:`Arid landscape — sand, terracotta, shadow umber`},{key:`FOREST`,desc:`Temperate forest — deep greens, bark browns, golden light`},{key:`OCEAN`,desc:`Deep navy through teal to seafoam and sand`},{key:`SANDY_STONE_BEACH`,desc:`Sandy shore — warm sand, stone gray, ocean teal`},{key:`SPRING`,desc:`Cherry blossom, new leaf, dandelion, lilac`},{key:`SUNSET`,desc:`Golden hour gradient — warm orange to deep purple`},{key:`WINTER`,desc:`Frost and midnight — steel blue, ice, snow, slate`}],"Print & Process":[{key:`BLUEPRINT`,desc:`Diazo/ferro process — Prussian blue on white`},{key:`NEWSPRINT`,desc:`Newspaper halftone — ink black and gray on yellowed paper`},{key:`RISOGRAPH`,desc:`Riso standard ink catalog — fluorescent spot colors`}],Decades:[{key:`EIGHTIES`,desc:`Hot pink, electric blue, purple — neon and hairspray`},{key:`NINETIES`,desc:`Teal, plum, chartreuse — grunge meets early web`},{key:`SEVENTIES`,desc:`Burnt orange, harvest gold, avocado — shag carpet era`},{key:`Y2K`,desc:`Chrome silver, digital lavender, cyber blue — millennium`}],"Regional & Cultural":[{key:`ABORIGINAL`,desc:`Australian ochre palette — earth pigments on bark`},{key:`CHINESE_PORCELAIN`,desc:`Ming dynasty blue-and-white — cobalt on glaze`},{key:`KINTSUGI`,desc:`Japanese gold-repair — beauty in broken ceramics`},{key:`MAYAN`,desc:`Mesoamerican — Maya blue, jade, cinnabar, obsidian`},{key:`MOROCCAN`,desc:`Zellige tile — cobalt, saffron, terracotta, emerald`},{key:`NORDIC`,desc:`Scandinavian winter — fjords, birch white, lingonberry`},{key:`PERSIAN_MINIATURE`,desc:`Manuscript illumination — lapis, turquoise, gold, vermillion`},{key:`WABI_SABI`,desc:`Imperfect beauty — weathered wood, moss, aged clay`}],"Weather & Atmosphere":[{key:`AURORA`,desc:`Northern lights — electric green, cyan, magenta curtains`},{key:`FOG`,desc:`Coastal fog — low contrast, desaturated, muted`},{key:`RAINBOW`,desc:`Full spectrum ROYGBIV — 7 pure hues`},{key:`STORM`,desc:`Thunderstorm — charcoal clouds, lightning white, rain teal`},{key:`VOLCANIC`,desc:`Lava and basalt — obsidian, bright orange, ash`}],"Food & Organic":[{key:`CANDY`,desc:`Confectionery brights — cherry, bubblegum, lime, grape`},{key:`COFFEE`,desc:`Espresso to latte — dark roast through milk foam`},{key:`SPICE`,desc:`Spice rack — turmeric, paprika, cinnamon, cardamom`},{key:`WINE`,desc:`Bordeaux to champagne — deep reds through rosé`}],"Architecture & Interior":[{key:`MID_CENTURY`,desc:`Mid-century modern — teak, mustard, olive, burnt orange`},{key:`TERRACOTTA`,desc:`Mediterranean clay — warm earth to whitewash`},{key:`ZEN_GARDEN`,desc:`Raked gravel, moss, wet stone, bamboo, pond`}],"Digital & Interface":[{key:`DOS_NAVIGATOR`,desc:`Norton Commander — blue background, cyan text, yellow highlight`},{key:`WIN95`,desc:`Windows 95/98 — desktop teal, title bar blue, button gray`},{key:`WORKBENCH`,desc:`Amiga Workbench 1.x — blue, white, black, orange`}],"Textile & Fashion":[{key:`DENIM`,desc:`Indigo gradient — raw indigo through bleached white`},{key:`TARTAN`,desc:`Royal Stewart tartan — deep red, navy, green plaid`},{key:`TIE_DYE`,desc:`Spiral tie-dye — saturated spectrum on white cotton`}],"Space & Astronomy":[{key:`MARS`,desc:`Red planet — rust soil, butterscotch sky, basalt`},{key:`NEBULA`,desc:`Hubble-inspired emission nebula — hydrogen, sulfur, oxygen`}],"Gemstones & Minerals":[{key:`GEMSTONE`,desc:`Precious stones — ruby, sapphire, emerald, amethyst, topaz`},{key:`PATINA`,desc:`Oxidized copper — dark bronze through verdigris to green`}],"Material & Texture":[{key:`MARBLE`,desc:`White marble — veins of warm gray on cool white`},{key:`NEON_SIGN`,desc:`Gas-tube neon on night sky — red, blue, pink, green`},{key:`RUST`,desc:`Iron oxidation — deep oxide to bare metal`},{key:`STAINED_GLASS`,desc:`Leaded glass — ruby, cobalt, amber, emerald on black`}],Music:[{key:`GRUNGE`,desc:`Seattle flannel — dirty brown, khaki, army green, washed out`},{key:`JAZZ`,desc:`Smoky club — deep purple, brass gold, velvet red`},{key:`REGGAE`,desc:`Roots colors — red, gold, green on black`}],"Signage & Safety":[{key:`HIGHWAY_SIGN`,desc:`Road signage — reflective green, warning yellow, stop red`},{key:`SAFETY`,desc:`OSHA/ISO safety — danger red, caution yellow, info blue`}],"Modern Aesthetic":[{key:`CYBERPUNK`,desc:`Neon-on-dark — cyan, magenta, matrix green, yellow`},{key:`PASTEL`,desc:`Soft kawaii — baby pink, peach, mint, lavender`},{key:`SYNTHWAVE`,desc:`Outrun — hot magenta, electric cyan, grid yellow on purple`},{key:`VAPORWAVE`,desc:`Seapunk vaporwave — pastel pinks, purples, blues on black`},{key:`WIREDSOUND`,desc:`Fauux neocities — pink, black, tan minimalism`}]},ud=e=>Array.isArray(e)?JSON.stringify(e):``,dd=(e,t)=>{let n=ud(e);if(!n)return null;if(typeof t==`string`&&Object.prototype.hasOwnProperty.call(od,t)&&ud(cd[t])===n)return t;for(let[e,t]of Object.entries(cd))if(ud(t)===n)return e;return Object.keys(od).find(e=>ud(cd[e])===n)??null},fd=e=>{for(let t of Object.values(ld)){let n=t.find(t=>t.key===e);if(n)return n.desc}return od[e]?.desc??null},pd={palette:{type:_,default:cd.CGA},colorDistanceAlgorithm:b},md={colors:pd.palette.default,colorDistanceAlgorithm:pd.colorDistanceAlgorithm.default},hd={name:`User/Adaptive`,getColor:(e,t=md)=>{let{colors:n}=t,r=t.colorDistanceAlgorithm||md.colorDistanceAlgorithm;if(!n)return e;if(r===`LAB`&&t._wasmAcceleration)return n[pa(e,n)];let i=null,a=0;return n.forEach(t=>{let n=is(t,e,r);(i===null||n<a)&&(i=t,a=n)}),i||e},options:md,optionTypes:pd,defaults:md},gd=e=>({...hd,options:{...hd.options,colors:e,defaults:e}}),_d=[{name:`Nearest`,palette:ad},{name:`User/Adaptive`,palette:hd}],ef=e=>({_serialized:!0,name:e.name,options:e.options}),tf=[16,32,64,128,256],nf=[40,24,12,5,2],rf=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
`,af=`${rf}
uniform sampler2D u_source;
uniform vec2 u_size;
void main() {
  vec4 sum = vec4(0.0);
  for (int y = 0; y < 6; y++) for (int x = 0; x < 6; x++) {
    vec4 c = texture(u_source, v_uv + ((vec2(x, y) + 0.5) / 6.0 - 0.5) / u_size);
    sum += vec4(c.rgb * c.a, c.a);
  }
  fragColor = vec4(sum.rgb / max(sum.a, 1e-4), sum.a / 36.0);
}`,of=`${rf}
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
}`,sf=`${rf}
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
}`,cf=null,lf=(e,t,n,r)=>{cf??={copy:V(e,af,[`u_source`,`u_size`]),spread:V(e,of,[`u_copy`,`u_state`,`u_size`,`u_isFirst`]),sharpen:V(e,sf,[`u_source`,`u_copy`,`u_state`,`u_size`])};let{copy:i,spread:a,sharpen:o}=cf,s=H(e),c=Math.max(n,r),l=(t,n,r)=>{let i=pl(e,`shape:${t}`,n,r);return i?(e.bindTexture(e.TEXTURE_2D,i.tex),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),i):null},u=(t,n,[r,i],a,o=!1)=>G(e,t,t.w,t.h,n,()=>{for(let[t,[r,i]]of Object.entries(a).entries())i&&(e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,i.tex),e.uniform1i(n.uniforms[r]??null,t));e.uniform2f(n.uniforms.u_size??null,r,i),e.uniform1f(n.uniforms.u_isFirst??null,+!!o)},s),d=null,f=null,p=[1,1];for(let[e,o]of tf.entries()){if(e>0&&o>c)break;let s=Math.min(1,o/c);p=[Math.max(1,Math.round(n*s)),Math.max(1,Math.round(r*s))],f=l(`copy${e}`,...p);let m=[l(`state${e}a`,...p),l(`state${e}b`,...p)];if(!f||!m[0]||!m[1])return null;u(f,i,p,{u_source:t});for(let t=0;t<nf[e];t++){let e=m[t%2];u(e,a,p,{u_copy:f,u_state:d},!d),d=e}}let m=l(`result`,n,r);return m?(u(m,o,p,{u_source:t,u_copy:f,u_state:d}),m):null},uf={BRIGHTNESS:`BRIGHTNESS`,SHAPE:`SHAPE`},df={type:d,options:[{name:`Brightness`,value:uf.BRIGHTNESS,desc:`Bright is high. Also right for a depth map.`},{name:`Guessed shape`,value:uf.SHAPE,desc:`Things bulge out from the background, whatever their color.`}],default:uf.BRIGHTNESS,label:`Height from`,desc:`What decides how high each place is`},ff=Symbol(`spatialIO`),pf=`#version 300 es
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
}`,mf=new Map;ne(()=>mf.clear());var hf=new Map,gf=({io:e,flowShader:t,table:n,finishShader:r,source:i,width:a,height:o,key:s,fragmentShader:c,variable:l=!1,uniformNames:u,setUniforms:d,smooth:f=!1,fill:p=!1,shape:m=!1})=>{let h=z();if(!h)return null;let{gl:g,canvas:_}=h,v=(e,t)=>{let n=l&&e===s,r=n?mf:hf,i=n?t:e,a=r.get(i);if(a)return a;let o=V(g,t,[`u_source`,`u_res`,`u_flow`,`u_painted`,`u_shape`,`u_hasShape`,...u]);if(n&&r.size>=16){let[e,t]=r.entries().next().value;g.deleteProgram(t.prog),r.delete(e)}return r.set(i,o),o};if(e?.warm)return p&&v(`glSinglePass:fill`,pf),v(s,c),i;let y=`resident:source`,b=W(g,e?.read?y:`${s}:source`,a,o);e?.read?g.bindTexture(g.TEXTURE_2D,b.tex):eu(g,b,i);let x=f?g.LINEAR:g.NEAREST;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,x),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,x),nu(_,a,o);let S=H(g),C=(e,t,n)=>{let r=W(g,`${s}:${e}`,t,n);return g.bindTexture(g.TEXTURE_2D,r.tex),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR),r},w=t?C(`flow`,Math.max(1,Math.ceil(a/3)),Math.max(1,Math.ceil(o/3))):n?C(`table`,n.width,n.height):null;n&&(g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,!1),g.texSubImage2D(g.TEXTURE_2D,0,0,0,n.width,n.height,g.RGBA,g.UNSIGNED_BYTE,n.data),g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,!0));let T=r?C(`painted`,a,o):null,E=(e,t,n)=>G(g,t,t?.w??a,t?.h??o,e,()=>{for(let[t,[r,i]]of Object.entries(n).entries())i&&(g.activeTexture(g.TEXTURE0+t),g.bindTexture(g.TEXTURE_2D,i.tex),g.uniform1i(e.uniforms[r]??null,t));g.uniform2f(e.uniforms.u_res??null,a,o),g.uniform1f(e.uniforms.u_hasShape??null,+!!ee),d?.(g,e.uniforms)},S),ee=null,D=b;return p&&(D=C(`filled`,a,o),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,x),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,x),E(v(`glSinglePass:fill`,pf),D,{u_source:b})),ee=m?lf(g,D,a,o):null,t&&E(v(`${s}:flow`,t),w,{u_source:D}),E(v(s,c),e?.write?W(g,y,a,o):T,{u_source:D,u_flow:w,u_shape:ee}),r&&E(v(`${s}:finish`,r),null,{u_source:D,u_flow:w,u_painted:T,u_shape:ee}),e?.write?i:tu(_,a,o)},_f=`level.bass.mid.treble.pulse.beat.bpm.beatHold.onset.spectralCentroid.spectralFlux.bandRatio.stereoWidth.stereoBalance.zeroCrossing.subKick.bassEnvelope.midEnvelope.trebleEnvelope.peakDecay.roughness.harmonic.percussive.tempoPhase.barPhase.barBeat.beatConfidence.macro1.macro2.macro3.macro4`.split(`.`),ep={type:h,default:ad,desc:`Optional output palette`},tp=`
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
`,np=`
uniform sampler2D u_flow;
/** Twice the angle of the contour in rg, and how clear it is in b. */
vec4 flowAt(vec2 p) { vec2 uv = clamp(p / u_res, 0.0, 1.0); return texture(u_flow, vec2(uv.x, 1.0 - uv.y)); }
/** Its angle, which jumps by half a turn only across the usual direction, where few strokes lie. */
float heading(vec2 p) { vec2 t = flowAt(p).rg * 2.0 - 1.0; return 0.5 * atan(t.x, -t.y + 1e-5) - 0.25 * PI; }
`,rp=`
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
`,ip=`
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
}`,ap=(e,t)=>{let n=[`number`,`string`,`boolean`].includes(typeof e)&&e!==``?Number(e):NaN;return Number.isFinite(n)?n:Number(t)||0},op=({name:e,description:t,optionTypes:n,shader:r,animated:i=!1,clock:a=!1,smooth:o=!1,flow:s=!1,shape:c=!1,table:l,finish:p})=>{let m={...n,palette:ep},h=Object.fromEntries(Object.entries(m).map(([e,t])=>[e,t.default]));h.palette={...ep.default,options:{levels:256}};let _=Object.entries(n).filter(([,{type:e}])=>[f,u,d,g].includes(e)),v=a?[`beats`,`bar`,..._f]:[],y=`#version 300 es
precision highp float;
in vec2 v_uv; out vec4 fragColor;
uniform sampler2D u_source; uniform vec2 u_res; uniform float u_time;
${_.map(([e,{type:t}])=>`uniform ${t===`COLOR`?`vec3`:`float`} u_${e};`).join(`
`)}
${v.map(e=>`uniform float u_`+e+`;`).join(`
`)}
${tp}
${s?np:l?`uniform sampler2D u_flow;`:``}${c?rp:``}`,b=e=>`${y}
float high = 0.0;
${e}
void main() {
  vec2 p = vec2(v_uv.x, 1.0 - v_uv.y) * u_res;
  vec3 c = shade(p);
  fragColor = vec4(clamp(c, 0.0, 1.0), ${p?`clamp(high, 0.0, 1.0)`:`seen < 0.0 ? raw(p).a : seen`});
}`,x=typeof r==`string`?b(r):``,S=``,C=``,w=s?`${y.replace(np,``)}${ip}`:void 0,T=p&&`${y}
uniform sampler2D u_painted;
vec4 painted(vec2 p) { vec2 uv = clamp(p / u_res, 0.0, 1.0); return texture(u_painted, vec2(uv.x, 1.0 - uv.y)); }
${p}
void main() {
  vec2 p = vec2(v_uv.x, 1.0 - v_uv.y) * u_res;
  vec3 c = finish(p);
  fragColor = vec4(clamp(c, 0.0, 1.0), seen < 0.0 ? raw(p).a : seen);
}`;return{name:e,func:(t,n=h)=>{let i={...h,...n},{width:u,height:d}=t,f=(m.surface?.options)?.some(({value:e})=>e===i.surface)?i.surface:m.surface?.default,g=c&&f!==uf.BRIGHTNESS;if(typeof r==`function`){let e=String(n.shader??h.shader);C&&S===e||(C=b(r(e)),S=e)}let y=gf({io:n[ff],source:t,width:u,height:d,key:e,fragmentShader:x||C,variable:typeof r==`function`,flowShader:w,table:l?.(t,i),fill:!0,shape:g,finishShader:T,smooth:o||typeof r==`function`||s||g||!!p,uniformNames:[`u_time`,...v.map(e=>`u_`+e),..._.map(([e])=>`u_${e}`)],setUniforms:(e,t)=>{let r=ap(i.speed,m.speed?.default),o=(i._frameIndex??0)*.04;if(e.uniform1f(t.u_time??null,a?ap(n._seconds,o):o*r),a){let r=n._signals,i=ap(n._beats,o*2);e.uniform1f(t.u_beats??null,i),e.uniform1f(t.u_bar??null,ap(n._bar,1+Math.floor(i/4)));for(let n of _f)e.uniform1f(t[`u_`+n]??null,ap(r?.[n],0))}for(let[n,r]of _){let a=i[n],o=t[`u_${n}`]??null;if(r.type===`COLOR`){let[t,n,i]=Array.isArray(a)&&a.slice(0,3).every(Number.isFinite)&&a.length>2?a:r.default;e.uniform3f(o,t/255,n/255,i/255)}else if(r.type===`ENUM`){let t=r.options,n=e=>t.findIndex(t=>t.value===e),i=n(a);e.uniform1f(o,i<0?Math.max(0,n(r.default)):i)}else e.uniform1f(o,ap(a,r.default))}}});if(!y)return t;let E=mu(i.palette);return lo(e,`WebGL2`,E?``:`palettePass`),E?y:_u(y,u,d,i.palette)??y},optionTypes:m,options:h,defaults:h,description:t,spatialPass:typeof r==`string`&&!/\bseen\b/.test(r)&&!c&&!l&&!s&&!p&&!a,requiresGL:!0,...i&&{temporal:!0,autoAnimate:!0,autoAnimateFps:24}}};function sp(e){return e}var cp=e=>e.filter?.temporal===!0,lp=(e,t,n,r,i=!1)=>{if(typeof e!=`number`||!Number.isFinite(e))return t;let a=Math.max(n,Math.min(r,e));return i?Math.round(a):a},up=(e,t)=>typeof e==`boolean`?e:t,dp=(e,t)=>!Array.isArray(e)||e.length<3?[...t]:[0,1,2].map(n=>lp(e[n],t[n],0,255,!0)),fp=(e,t,n)=>t.includes(e)?e:n,pp=(e,t)=>{if(typeof e!=`object`||!e||typeof e.getColor!=`function`)return t;let n=typeof t.options==`object`&&t.options!==null?t.options:{},r=typeof e.options==`object`&&e.options!==null?e.options:{},i={...n,...r};return`levels`in n&&(i.levels=lp(r.levels,Number(n.levels),1,256,!0)),{...t,...e,options:i}},mp=e=>{let t=1;for(;t<e;)t*=2;return t},hp=e=>{let t=0;for(;1<<t<e;)t++;return t},gp=`
void paddedSource(float x, float size, float padded, out float near, out float far, out float blend) {
  near = x; far = x; blend = 0.0;
  if (x < size) return;
  near = 2.0 * size - 1.0 - x;
  far = padded - 1.0 - x;
  blend = smoothstep(0.0, 1.0, (x - size + 0.5) / (padded - size));
}
`,_p=`
vec3 recolour(vec3 src, float lum) {
  float inLum = dot(src, vec3(0.2126, 0.7152, 0.0722));
  float outLum = clamp(lum, 0.0, 1.0);
  float gain = min(outLum / max(inLum, 1e-4), 4.0);
  vec3 rgb = src * gain + (outLum - inLum * gain);
  float peak = max(rgb.r, max(rgb.g, rgb.b));
  if (peak > 1.0) rgb = mix(vec3(outLum), rgb, (1.0 - outLum) / (peak - outLum));
  return clamp(rgb, 0.0, 1.0);
}
`,em=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_srcRes;
uniform vec2  u_padRes;
${gp}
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
`,tm=`#version 300 es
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
`,nm=`#version 300 es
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
`,rm=`#version 300 es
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
`,im=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_fft;        // RG = complex luminance after IFFT stages
uniform sampler2D u_source;
uniform vec2  u_srcRes;
uniform float u_invN;
${_p}
void main() {
  // The picture is in the top-left corner of the padded texture, whose row 0 is
  // the top; the source and the canvas have row 0 at the bottom.
  ivec2 p = ivec2(gl_FragCoord.xy);
  float lum = texelFetch(u_fft, ivec2(p.x, int(u_srcRes.y) - 1 - p.y), 0).r * u_invN;
  vec4 src = texelFetch(u_source, p, 0);
  fragColor = vec4(recolour(src.rgb, lum), src.a);
}
`,am=null,om=(e,t=V)=>{let n=[],r=(r,i)=>{let a=t(e,r,i);return n.push(a),a};try{return{extract:r(em,[`u_source`,`u_srcRes`,`u_padRes`]),bitrev:r(tm,[`u_input`,`u_res`,`u_axis`,`u_logN`]),butterfly:r(rm,[`u_input`,`u_res`,`u_axis`,`u_m`,`u_halfM`,`u_sign`]),finalise:r(im,[`u_fft`,`u_source`,`u_srcRes`,`u_invN`])}}catch(t){for(let t of n)try{e.deleteProgram(t.prog)}catch{}throw t}},sm=e=>am||=om(e),cm=null,q={},lm=(e,t,n)=>{if(t)try{e.deleteTexture(t)}catch{}if(n)try{e.deleteFramebuffer(n)}catch{}},um=e=>{let t=q[e],n=z()?.gl;t&&n&&(delete q[e],lm(n,t.tex,t.fbo))},dm=(e,t,n,r,i=`rgba32f`)=>{let a=q[t];if(a&&a.w===n&&a.h===r&&a.format===i)return a;a&&(delete q[t],lm(e,a.tex,a.fbo));let o=null,s=null;try{if(o=e.createTexture(),s=e.createFramebuffer(),!o||!s)return lm(e,o,s),null;e.bindTexture(e.TEXTURE_2D,o),i===`rg32f`?e.texImage2D(e.TEXTURE_2D,0,e.RG32F,n,r,0,e.RG,e.FLOAT,null):i===`rgba16f`?e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,n,r,0,e.RGBA,e.HALF_FLOAT,null):e.texImage2D(e.TEXTURE_2D,0,e.RGBA32F,n,r,0,e.RGBA,e.FLOAT,null);let a=i===`rgba16f`?e.LINEAR:e.NEAREST;if(e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,a),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,a),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,s),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,o,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)return lm(e,o,s),null;let c={tex:o,fbo:s,w:n,h:r,format:i};return q[t]=c,c}catch(t){throw lm(e,o,s),t}},fm=e=>{let t=pc();if(!t)return 0;let{gl:n}=t,r=0;for(let t of Object.keys(q)){if(e&&!t.startsWith(e))continue;let i=q[t];n.deleteTexture(i.tex),n.deleteFramebuffer(i.fbo),delete q[t],r++}return r},pm=null,mm=()=>{let e=z();return e?pm===null?pm=!!e.gl.getExtension(`EXT_color_buffer_float`):pm:!1},hm=(e,t,n)=>{let r=dm(e,`fft2d:ping`,t,n,`rg32f`),i=dm(e,`fft2d:pong`,t,n,`rg32f`);return r&&i?{a:r,b:i}:null},gm=(e,t,n)=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,n),e.uniform1i(t.uniforms.u_input,0)},_m=e=>{let t=[],n=e;for(;n>0;){let e=n===4||n===2?2:Math.min(3,n);t.push(1<<e),n-=e}return t},eh=(e,t,n,r,i,a)=>{let o=(e=>cm??=V(e,nm,[`u_input`,`u_axis`,`u_n`,`u_ns`,`u_radix`,`u_sign`]))(e),s=H(e),c=n===0?t.dst.w:t.dst.h,l=1;for(let u of _m(hp(c))){let d=l*u===c,{src:f,dst:p,spare:m}=t;G(e,p,d?i:p.w,n===0||d?a:p.h,o,()=>{gm(e,o,f.tex),e.uniform1i(o.uniforms.u_axis,n),e.uniform1i(o.uniforms.u_n,c),e.uniform1i(o.uniforms.u_ns,l),e.uniform1i(o.uniforms.u_radix,u),e.uniform1f(o.uniforms.u_sign,r)},s),t.src=p,t.dst=m,t.spare=p,l*=u}},th=(e,t,n,r,i)=>{let{extract:a}=sm(e);G(e,t,t.w,t.h,a,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,n.tex),e.uniform1i(a.uniforms.u_source,0),e.uniform2f(a.uniforms.u_srcRes,r,i),e.uniform2f(a.uniforms.u_padRes,t.w,t.h)},H(e))},nh=(e,t,n,r)=>{if(!mm())return null;let i=mp(n),a=mp(r),o=hm(e,i,a);if(!o)return null;th(e,o.a,t,n,r);let s=ah(e,o.a,i,a);return s?{tex:s.tex,fbo:s.fbo,paddedW:i,paddedH:a,srcW:n,srcH:r,logW:hp(i),logH:hp(a)}:null},rh=(e,t,n,r,i=n,a=r)=>{if(!mm())return null;let o=hm(e,n,r);if(!o)return null;let{a:s,b:c}=o,l=t.tex===s.tex?c:s,u={src:t,dst:l,spare:l===s?c:s};return eh(e,u,1,1,n,a),eh(e,u,0,1,i,a),ih(e,u,s,t)},ih=(e,t,n,r)=>t.src===r?(n.fbo!==r.fbo&&(e.bindFramebuffer(e.READ_FRAMEBUFFER,r.fbo),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,n.fbo),e.blitFramebuffer(0,0,n.w,n.h,0,0,n.w,n.h,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.FRAMEBUFFER,null)),n):t.src,ah=(e,t,n,r)=>{if(!mm())return null;let i=hm(e,n,r);if(!i)return null;let{a,b:o}=i,s=t.tex===a.tex?o:a,c={src:t,dst:s,spare:s===a?o:a};return eh(e,c,0,-1,n,r),eh(e,c,1,-1,n,r),ih(e,c,a,t)},oh=(e,t,n,r,i)=>{if(!mm())return null;let{bitrev:a,butterfly:o}=sm(e),s=H(e),c=mp(n),l=mp(r),u=hp(c),d=hp(l),f=hm(e,c,l);if(!f)return null;th(e,f.a,t,n,r);let p=f.a,m=f.b,h=(t,n)=>{G(e,m,c,l,t,()=>{gm(e,t,p.tex),e.uniform2f(t.uniforms.u_res,c,l),n()},s),[p,m]=[m,p]};for(let t=1;t<=Math.min(i,u+d);t++){let n=t<=u?0:1,r=n===0?t:t-u;r===1&&h(a,()=>{e.uniform1i(a.uniforms.u_axis,n),e.uniform1i(a.uniforms.u_logN,n===0?u:d)}),h(o,()=>{e.uniform1i(o.uniforms.u_axis,n),e.uniform1i(o.uniforms.u_m,1<<r),e.uniform1i(o.uniforms.u_halfM,1<<r-1),e.uniform1f(o.uniforms.u_sign,-1)})}return{tex:p.tex,fbo:p.fbo,paddedW:c,paddedH:l,srcW:n,srcH:r,logW:u,logH:d}},sh=(e,t)=>hp(e)+hp(t),ch=(e,t,n,r,i,a,o,s,c)=>{let l=sm(e),u=H(e),d=1/(a*o);G(e,null,s,c,l.finalise,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,t.tex),e.uniform1i(l.finalise.uniforms.u_fft,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,n.tex),e.uniform1i(l.finalise.uniforms.u_source,1),e.uniform2f(l.finalise.uniforms.u_srcRes,r,i),e.uniform1f(l.finalise.uniforms.u_invN,d)},u)};ne(()=>{pm=null;for(let e in q)delete q[e]});var lh=`#version 300 es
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
`,uh=null;function dh(e,t){switch(e.kind){case`adjust`:t.push(e.brightness,e.contrast,e.exposure,e.gamma,0,0,0,0);break;case`invert`:t.push(0,0,0,0,+e.red,+e.green,+e.blue,1);break;case`gray`:t.push(0,0,0,0,0,0,0,2);break;case`sepia`:t.push(e.intensity,0,0,0,0,0,0,3);break;case`posterize`:t.push(255/(e.levels-1),0,0,0,0,0,0,4);break;case`levels`:t.push(e.black/255,e.white/255,e.low/255,e.high/255,1/Math.max(1e-4,e.gamma),0,0,5);break;case`curve`:t.push(e.channel,0,0,0,0,0,0,6)}}var fh=(e,t,n)=>{let{brightness:r,contrast:i,exposure:a,gamma:o,palette:s}=t,c=t._linearize===!0,l=e.width,u=e.height,d=z();if(!d)return e;let{gl:f,canvas:p}=d,m=(e=>uh||={pass:V(e,lh,[`u_source`,`u_curve`,`u_ops[0]`,`u_count`,`u_round`,`u_linearize`,`u_levels`,`u_luma`])})(f),h=H(f);nu(p,l,u);let g=W(f,`brightnessContrast:source`,l,u);eu(f,g,e);let _=mu(s),v=g,y=0,b=0,x=n?.ops??[{kind:`adjust`,brightness:r,contrast:i,exposure:a,gamma:o,highPrecision:!1}],S=W(f,`color:curve`,256,1),C=[`color:ping`,`color:pong`];for(;b<x.length;){let e=[],t;for(;b<x.length;){let n=x[b];if(n.kind===`curve`){if(t)break;t=n.lut}dh(n,e),b++}if(t){let e=t;f.bindTexture(f.TEXTURE_2D,S.tex),f.texSubImage2D(f.TEXTURE_2D,0,0,0,256,1,f.RGBA,f.UNSIGNED_BYTE,e)}let r=C[y],i=b===x.length?null:(n?.round?null:pl(f,r+`:half`,l,u))??W(f,r+`:byte`,l,u);G(f,i,l,u,m.pass,()=>{let t=m.pass.uniforms;f.activeTexture(f.TEXTURE1),f.bindTexture(f.TEXTURE_2D,S.tex),f.uniform1i(t.u_curve,1),f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,v.tex),f.uniform1i(t.u_source,0),f.uniform3fv(t.u_luma,n?.displayP3?[.22897456,.69173852,.07928692]:[.2126,.7152,.0722]),f.uniform1i(t.u_round,+!!n?.round),f.uniform4fv(t[`u_ops[0]`],e),f.uniform1i(t.u_count,e.length/8),f.uniform1i(t.u_linearize,+!!c);let r=s?.options;f.uniform1f(t.u_levels,i&&!n?.round?0:_?r?.levels??256:256)},h),i&&(v=i,y=1-y)}if(v!==g)for(let e of C)for(let t of[`half`,`byte`])(l*u*16>67108864||t!==(n?.round?`byte`:`half`))&&hl(e+`:`+t);let w=tu(p,l,u);if(!w)return e;let T=_?w:_u(w,l,u,s);return n||lo(`Brightness/Contrast`,`WebGL2`,`${c?`linearized`:`direct`}${_?``:`+palettePass`}`),T??e},ph=(e,t,n)=>fh(e,{_linearize:n},t),mh=32,hh=new Uint32Array(2048),gh=new Uint32Array(2048),_h=new Uint32Array,eg=new Uint32Array,tg=new Uint32Array,ng=e=>{_h.length>=e||(_h=new Uint32Array(e),eg=new Uint32Array(e),tg=new Uint32Array(e))},rg=(e,t,n,r)=>{let i=1/0,a=-1/0;for(let o=t;o<n;o+=1){let t=r[e[o]];t<i&&(i=t),t>a&&(a=t)}if(!(a>i))return;let o=n-t,s=o<256?6:o<4096?8:11,c=(1<<s)-1,l=((1<<s*2)-1)/(a-i);hh.fill(0,0,c+1),gh.fill(0,0,c+1);for(let n=0;n<o;n+=1){let a=(r[e[t+n]]-i)*l|0;_h[n]=a,hh[a&c]+=1,gh[a>>>s]+=1}for(let e=0,t=0,n=0;e<=c;e+=1){let r=hh[e];hh[e]=t,t+=r;let i=gh[e];gh[e]=n,n+=i}for(let n=0;n<o;n+=1){let r=hh[_h[n]&c]++;tg[r]=e[t+n],eg[r]=_h[n]}for(let n=0;n<o;n+=1)e[t+gh[eg[n]>>>s]++]=tg[n]},ig=(e,t,n,r)=>{let i=(n-t)*mh;for(let a=t+1;a<n;a+=1){let n=e[a],o=r[n],s=a-1;for(;s>=t&&r[e[s]]>o;)e[s+1]=e[s],--s;if(e[s+1]=n,(i-=a-1-s)<0)return!1}return!0},ag=(e,t,n,r)=>{let i=n-t;for(let n=1;n<i;n*=2){for(let a=0;a<i;a+=n*2){let o=Math.min(a+n,i),s=Math.min(a+n*2,i),c=a,l=o;for(let n=a;n<s;n+=1){let i=c<o&&(l>=s||r[e[t+c]]<=r[e[t+l]]);tg[n]=e[t+(i?c++:l++)]}}e.set(tg.subarray(0,i),t)}},og=(e,t,n,r,i=0)=>{if(n-t<2)return;let a=r[i];if(n-t>mh&&(ng(n-t),rg(e,t,n,a)),ig(e,t,n,a)||(ng(n-t),ag(e,t,n,a)),!(i+1>=r.length))for(let o=t;o<n;){let t=a[e[o]],s=o+1;for(;s<n&&a[e[s]]===t;)s+=1;og(e,o,s,r,i+1),o=s}},sg=(e,t,n,r)=>{for(let i=0;i<r;i+=32){let a=Math.min(i+32,r);for(let o=0;o<n;o+=32){let s=Math.min(o+32,n);for(let c=i;c<a;c+=1)for(let i=o;i<s;i+=1)t[i*r+c]=e[c*n+i]}}return t},cg={newDamage:{type:d,label:`New damage`,options:[{name:`Every video frame`,value:`frame`,desc:`Match the video. On a still, follow the animation.`},{name:`At a set rate`,value:`rate`,desc:`Choose how often the damage changes as the picture moves.`},{name:`Every redraw`,value:`redraw`,desc:`Change each time the picture is drawn, even on the same video frame.`}],default:`frame`,desc:`When to change the damage`,visibleWhen:e=>!e.hold},rate:{type:f,label:`Rate`,range:[1,60],step:1,default:12,rate:!0,desc:`New patterns per second (fps)`,visibleWhen:e=>!e.hold&&e.newDamage===`rate`}},lg={newDamage:cg.newDamage.default,rate:cg.rate.default},ug=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}};function dg(e){if(e.hold)return 0;if(e.newDamage===`rate`){let t=Math.min(60,Math.max(1,Number(e.rate)||lg.rate)),n=Number(e._playbackTime??e._mediaTime??performance.now()/1e3);return Math.floor((n+5e-7)*t)}return e.newDamage!==`redraw`&&typeof e._mediaTime==`number`?Math.round(e._mediaTime*1e4):Number(e._frameIndex??0)}function fg(e){return ug(Math.imul(dg(e),7919)+31337^Math.imul(Number(e._chainIndex??0),0x9e3779b9))}var pg=32,mg=`#version 300 es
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
`,hg=2048,gg=new Map,_g=(e,t)=>{let n=gg.get(t.key);return n||(n={measure:V(e,`#version 300 es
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
  ivec2 p = ivec2(gl_FragCoord.xy) - ivec2(${pg}, 0);
  ${t.channels===3?`outMeasure = ivec4(at(p.x, p.y), 0);`:`outMeasure = ivec4(at(p.x, p.y).r, at(p.x + 1, p.y).r, at(p.x + 2, p.y).r, at(p.x + 3, p.y).r);`}
}
`,[`u_picture`,`u_size`]),cost:V(e,`#version 300 es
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
      ivec4 d = abs(texelFetch(u_current, ivec2(x + ${pg}, y), 0)
        - texelFetch(u_previous, ivec2(x + move.x + ${pg}, row), 0));
      ${t.circular?`d = min(d, ${t.circular} - d);`:``}
      ${t.channels===3?`sum += uint(d.r + d.g + d.b);`:`if (x + 3 >= to.x) d *= ivec4(lessThan(ivec4(x) + ivec4(0, 1, 2, 3), ivec4(to.x)));
      sum += uint(d.r + d.g + d.b + d.a);`}
    }
  }
  outSum = uvec4(sum);
}
`,[`u_current`,`u_previous`,`u_size`,`u_firstBlock`,`u_cell`,`u_stride`,`u_radius`]),least:V(e,mg,[`u_cost`,`u_firstBlock`,`u_radius`])},gg.set(t.key,n)),n},e_={ivec4:[`RGBA32I`,`RGBA_INTEGER`,`INT`],uint:[`R32UI`,`RED_INTEGER`,`UNSIGNED_INT`]},t_=new WeakSet,n_=(e,t,n,r,i)=>{let a=W(e,`${t}:${i}`,n,r);if(t_.has(a))return a;let[o,s,c]=e_[i];return e.bindTexture(e.TEXTURE_2D,a.tex),e.texImage2D(e.TEXTURE_2D,0,e[o],n,r,0,e[s],e[c],null),t_.add(a),a},r_=(e,t,n,r,i)=>{let a=W(e,t,r,i);return e.bindTexture(e.TEXTURE_2D,a.tex),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.texSubImage2D(e.TEXTURE_2D,0,0,0,r,i,e.RGBA,e.UNSIGNED_BYTE,n),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),a},i_=({width:e,height:t,cellSize:n,stride:r,radius:i})=>[n,r,i].every(Number.isInteger)&&n>=1&&n<=32&&r>=1&&i>=0&&i<=30&&e>0&&t>0,a_=e=>{if(!i_(e))return null;let t=z();if(!t)return null;let{gl:n}=t,{measure:r,width:i,height:a,cellSize:o,stride:s,radius:c}=e,l=i+64;if(l>n.getParameter(n.MAX_TEXTURE_SIZE))return null;let u=_g(n,r),d=H(n),f=(e,t,r)=>{n.activeTexture(n.TEXTURE0+e),n.bindTexture(n.TEXTURE_2D,t.tex),n.uniform1i(r,e)},[p,m]=[`current`,`previous`].map(t=>{let r=r_(n,`motionSearch:picture`,e[t],i,a),o=n_(n,`motionSearch:${t}`,l,a,`ivec4`),{uniforms:s}=u.measure;return G(n,o,l,a,u.measure,()=>{f(0,r,s.u_picture),n.uniform2i(s.u_size,i,a)},d),o}),h=Math.ceil(i/s),g=Math.ceil(a/s),_=2*c+1,v=Math.min(h,Math.floor(hg/_)),y=Math.min(g,Math.floor(hg/_)),b=n_(n,`motionSearch:cost`,v*_,y*_,`uint`),x=n_(n,`motionSearch:field`,h,g,`ivec4`);n.enable(n.SCISSOR_TEST);for(let e=0;e<g;e+=y)for(let t=0;t<h;t+=v){let r=Math.min(v,h-t),l=Math.min(y,g-e);n.scissor(0,0,r*_,l*_),G(n,b,b.w,b.h,u.cost,()=>{let{uniforms:r}=u.cost;f(0,p,r.u_current),f(1,m,r.u_previous),n.uniform2i(r.u_size,i,a),n.uniform2i(r.u_firstBlock,t,e),n.uniform1i(r.u_cell,o),n.uniform1i(r.u_stride,s),n.uniform1i(r.u_radius,c)},d),n.scissor(t,e,r,l),G(n,x,h,g,u.least,()=>{let{uniforms:r}=u.least;f(0,b,r.u_cost),n.uniform2i(r.u_firstBlock,t,e),n.uniform1i(r.u_radius,c)},d)}return n.disable(n.SCISSOR_TEST),x},o_=e=>{let t=z();if(!t)return null;let{gl:n}=t,r=new Int32Array(e.w*e.h*4);return n.bindFramebuffer(n.FRAMEBUFFER,e.fbo),n.readPixels(0,0,e.w,e.h,n.RGBA_INTEGER,n.INT,r),n.bindFramebuffer(n.FRAMEBUFFER,null),n.isContextLost()?null:r},J=4096,Y=(e,t,n,r,i=0)=>({key:e,scale:t,glsl:n,value:r,circular:i,channels:1}),s_=`  int high = max(r, max(g, b));
  int low = min(r, min(g, b));
  int range = high - low;
`,c_={RGB:{...Y(`RGB`,1,`  return ivec3(r, g, b);`,()=>0),channels:3},RED:Y(`RED`,1,`  return ivec3(r);`,e=>e),GREEN:Y(`GREEN`,1,`  return ivec3(g);`,(e,t)=>t),BLUE:Y(`BLUE`,1,`  return ivec3(b);`,(e,t,n)=>n),LUMA:Y(`LUMA`,1e4,`  return ivec3(2126 * r + 7152 * g + 722 * b);`,(e,t,n)=>2126*e+7152*t+722*n),HUE:Y(`HUE`,J,`${s_}  if (range == 0) return ivec3(0);
  int turn = high == r ? g - b + (g < b ? 6 * range : 0)
    : high == g ? b - r + 2 * range
    : r - g + 4 * range;
  return ivec3(${60*J} * turn / range);`,(e,t,n)=>{let r=Math.max(e,t,n),i=r-Math.min(e,t,n);if(i===0)return 0;let a=r===e?t-n+(t<n?6*i:0):r===t?n-e+2*i:e-t+4*i;return Math.floor(60*J*a/i)},360*J),HSV_SATURATION:Y(`HSV_SATURATION`,J,`${s_}  return ivec3(high == 0 ? 0 : ${255*J} * range / high);`,(e,t,n)=>{let r=Math.max(e,t,n);return r===0?0:Math.floor(255*J*(r-Math.min(e,t,n))/r)}),VALUE:Y(`VALUE`,1,`  return ivec3(max(r, max(g, b)));`,(e,t,n)=>Math.max(e,t,n)),HSL_SATURATION:Y(`HSL_SATURATION`,J,`${s_}  if (range == 0) return ivec3(0);
  return ivec3(${255*J} * range / (255 - abs(high + low - 255)));`,(e,t,n)=>{let r=Math.max(e,t,n),i=Math.min(e,t,n);return r===i?0:Math.floor(255*J*(r-i)/(255-Math.abs(r+i-255)))}),LIGHTNESS:Y(`LIGHTNESS`,2,`${s_}  return ivec3(high + low);`,(e,t,n)=>Math.max(e,t,n)+Math.min(e,t,n))},l_=e=>c_[e].scale,u_=e=>a_({...e,measure:c_[e.mode],stride:e.stride??e.cellSize,radius:e.searchRadius}),d_=({current:e,previous:t,mode:n})=>{let{value:r,scale:i,circular:a,channels:o}=c_[n];if(o===3)return{currentScalar:null,previousScalar:null,circularRange:0};let s=e=>{let t=new Float32Array(e.length/4);for(let n=0,i=0;n<t.length;n+=1,i+=4)t[n]=r(e[i],e[i+1],e[i+2]);return t};return{currentScalar:s(e),previousScalar:s(t),circularRange:a,scale:i}},f_=(e,t,n=!0)=>{let{current:r,previous:i,width:a,height:o,cellSize:s,searchRadius:c,mode:l}=e,u=e.stride??s,d=[],f=n?u_(e):null,p=f&&o_(f);if(p){let{scale:e,channels:n}=c_[l],r=0;for(let i=0;i<o;i+=u)for(let l=0;l<a;l+=u,r+=4){let u=Math.min(s,a-l)*Math.min(s,o-i)*n,f=(p[r+2]>>>0)/u/e;d.push(ft(p[r],p[r+1],f,c,t))}return{vectors:d,onGPU:!0}}let m=d_(e);for(let e=0;e<o;e+=u)for(let n=0;n<a;n+=u)d.push(pt(r,i,a,o,n,e,s,c,t,l,m));return{vectors:d,onGPU:!1}},p_=`#version 300 es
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
`,m_=(e,t)=>{let n=Math.max(0,Math.min(192,Math.round(t))),r=t=>t<=n?Math.exp(-(t*t)/(2*Math.max(1e-6,e*e))):0,i=r(0);for(let e=1;e<=n;e++)i+=2*r(e);let a=[];for(let e=1;e<=n;e+=2){let t=r(e),n=r(e+1);t+n>0&&a.push([e+n/(t+n),(t+n)/i])}return{center:r(0)/i,pairs:a}},h_=null,g_=(e,t)=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR)},__=(e,t,n,r,i,a,o,s,c=Math.ceil(s*3))=>{h_??=V(e,p_,[`u_input`,`u_axis`,`u_center`,`u_pairs`,`u_kernel[0]`]);let{prog:l,uniforms:u}=h_,{center:d,pairs:f}=m_(s,c),p=new Float32Array(f.flat()),m=(n,r,i,s)=>G(e,r,a,o,{prog:l,uniforms:u},()=>{g_(e,n.tex),e.uniform1i(u.u_input,0),e.uniform2f(u.u_axis,i,s),e.uniform1f(u.u_center,d),e.uniform1i(u.u_pairs,f.length),p.length>0&&e.uniform2fv(u[`u_kernel[0]`],p)},t);m(n,r,1/a,0),m(r,i,0,1/o)},e1=(e,t,n)=>{let r=new Float32Array(t*n);for(let i=0;i<n;i++)for(let n=0;n<t;n++){let a=cs(n,i,t);r[i*t+n]=.2126*e[a]+.7152*e[a+1]+.0722*e[a+2]}return r},t1=(e,t,n)=>{let r=new Float32Array(t*n),i=new Float32Array(t*n);for(let a=1;a<n-1;a++)for(let n=1;n<t-1;n++){let o=e[(a-1)*t+(n-1)],s=e[(a-1)*t+n],c=e[(a-1)*t+(n+1)],l=e[a*t+(n-1)],u=e[a*t+(n+1)],d=e[(a+1)*t+(n-1)],f=e[(a+1)*t+n],p=e[(a+1)*t+(n+1)],m=-o-2*l-d+c+2*u+p,h=-o-2*s-c+d+2*f+p;r[a*t+n]=Math.sqrt(m*m+h*h),i[a*t+n]=Math.atan2(h,m)}return{magnitude:r,direction:i}},n1=(e,t,n,r=1)=>{let i=Math.ceil(t/r)*Math.ceil(n/r),a=Math.max(4,Math.ceil(Math.log2(i*2+1))),o=new Uint32Array(1<<a),s=new Uint32Array(i),c=new Float64Array(i),l=new Uint32Array(i),u=new Uint8Array(i),d=0,f=0;for(let i=0;i<n;i+=r)for(let n=0;n<t;n+=r){let r=(i*t+n)*4,p=e[r+3];if(p===0)continue;let m=e[r]<<16|e[r+1]<<8|e[r+2],h=Math.imul(m,0x9e3779b1)>>>32-a;for(;o[h]>0&&s[o[h]-1]!==m;)h=h+1&o.length-1;o[h]===0&&(s[d]=m,o[h]=++d);let g=o[h]-1;c[g]+=p,l[f]=g,u[f]=p,f+=1}return{colors:s.subarray(0,d),weights:c.subarray(0,d),samples:l.subarray(0,f),sampleAlphas:u.subarray(0,f)}},r1=(e,t,n,r)=>{let i=new Int32Array(t*n*4).fill(-1),a=[],o=(e,t)=>{for(let[n,r]of[[e,t],[t,e]])i[n*2]<0?(i[n*2]=r,a.push(n)):i[n*2+1]=r};for(let i=0;i+1<n;i+=1)for(let n=0;n+1<t;n+=1){let a=i*t+n,s=e[a]>r,c=e[a+1]>r,l=e[a+t+1]>r,u=e[a+t]>r;if(s===c&&c===l&&l===u)continue;let d=a*2,f=a*2+1,p=(a+1)*2+1,m=(a+t)*2;if(s===l&&c===u){(e[a]+e[a+1]+e[a+t]+e[a+t+1])/4>r===s?(o(d,p),o(m,f)):(o(d,f),o(m,p));continue}let h=[];s!==c&&h.push(d),c!==l&&h.push(p),u!==l&&h.push(m),s!==u&&h.push(f),o(h[0],h[1])}let s=new Uint8Array(t*n*2),c=(n,i)=>{let a=i>>1,o=i%2==1,s=a+(o?t:1),c=(r-e[a])/(e[s]-e[a]),l=a%t,u=Math.floor(a/t);n.push(o?l:l+c,o?u+c:u)},l=e=>{let t=[],n=e;for(;n>=0&&!s[n];){s[n]=1,c(t,n);let r=i[n*2],a=i[n*2+1],o=r>=0&&!s[r]?r:a;if(o===e||o>=0&&s[o]){t.length>4&&t.push(t[0],t[1]);break}n=o}return t},u=[];for(let e of a)!s[e]&&i[e*2+1]<0&&u.push(i1(l(e)));for(let e of a)s[e]||u.push(l(e));return u.filter(e=>e.length>=4)},i1=e=>{let t=e.length;return t>4&&e[0]===e[t-2]&&e[1]===e[t-1]?e.slice(0,-2):e},a1=(e,t)=>{let n=e.length/2;if(n<3||t<=0)return e;let r=new Uint8Array(n);r[0]=r[n-1]=1;let i=[0,n-1];for(;i.length>0;){let n=i.pop(),a=i.pop(),o=e[a*2],s=e[a*2+1],c=e[n*2]-o,l=e[n*2+1]-s,u=Math.hypot(c,l),d=0,f=-1;for(let t=a+1;t<n;t+=1){let n=e[t*2]-o,r=e[t*2+1]-s,i=u>1e-6?Math.abs(n*l-r*c)/u:Math.hypot(n,r);i>d&&(d=i,f=t)}d<=t||(r[f]=1,i.push(a,f,f,n))}return e.filter((e,t)=>r[t>>1])},o1=288,s1=(e,t,n)=>{let r=.2126*e+.7152*t+.0722*n;return{cb:(n-r)/1.8556/255,cr:(e-r)/1.5748/255}},c1=.62,l1=(e,t,n)=>{let{cb:r,cr:i}=s1(e,t,n);return{x:r/c1,y:-i/c1}},u1=[{label:`R`,rgb:[255,0,0]},{label:`Mg`,rgb:[255,0,255]},{label:`B`,rgb:[0,0,255]},{label:`Cy`,rgb:[0,255,255]},{label:`G`,rgb:[0,255,0]},{label:`Yl`,rgb:[255,255,0]}],d1=(e,t)=>(Math.atan2(e,-t)*180/Math.PI+360)%360,f1=e=>{let t=Math.min(o1,e.width),n=Math.min(o1,e.height),r=L(t,n),i=r.getContext(`2d`,{willReadFrequently:!0});i.clearRect(0,0,t,n),i.imageSmoothingEnabled=!1,i.drawImage(e,0,0,t,n);let a=i.getImageData(0,0,t,n).data;return R(r),a},p1=e=>{let t=0,n=0,r=0,i=0,a=0,o=0;for(let s=0;s<e.length;s+=4){if(e[s+3]===0)continue;let c=e[s],l=e[s+1],u=e[s+2],{x:d,y:f}=l1(c,l,u);t+=1,n+=d,r+=f,i+=Math.hypot(d,f),a+=(.2126*c+.7152*l+.0722*u)/255,(Math.max(c,l,u)===255||Math.max(c,l,u)===0)&&(o+=1)}if(t===0)return{hue:null,saturation:0,luminance:0,clipped:0};let s=n/t,c=r/t;return{hue:Math.hypot(s,c)<.005?null:d1(s,c),saturation:Math.min(1,i/t),luminance:a/t,clipped:o/t}},m1=200,h1=.18,g1=`#version 300 es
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
  vec4 light = beam(p) + ${h1} * (
    beam(p + vec2(u_halo, 0.0)) + beam(p - vec2(u_halo, 0.0)) +
    beam(p + vec2(0.0, u_halo)) + beam(p - vec2(0.0, u_halo)));
  light = min(light, 1.0);
  fragColor = light.a > 0.0 ? vec4(light.rgb / light.a, light.a) : vec4(0.0);
}
`,_1=null,e0=(e,{cx:t,cy:n,radius:r},i)=>{let a=z();if(!a)return null;let{gl:o}=a;_1??=V(o,g1,[`u_trace`,`u_corner`,`u_side`,`u_halo`]);let{uniforms:s}=_1,c=Math.floor(t-r-i),l=Math.floor(n-r-i),u=Math.ceil(t+r+i)-c,d=Math.ceil(n+r+i)-l,f=W(o,`vectorscope:trace`,e.width,e.height);o.bindTexture(o.TEXTURE_2D,f.tex),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!1),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),o.texImage2D(o.TEXTURE_2D,0,o.RGBA8,o.RGBA,o.UNSIGNED_BYTE,e),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!0),G(o,W(o,`vectorscope:beam`,u,d),u,d,_1,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,f.tex),o.uniform1i(s.u_trace,0),o.uniform2f(s.u_corner,t-r-c,n-r-l),o.uniform1f(s.u_side,r*2),o.uniform1f(s.u_halo,i)},H(o));let p=new ImageData(u,d);return o.readPixels(0,0,u,d,o.RGBA,o.UNSIGNED_BYTE,new Uint8Array(p.data.buffer)),o.bindFramebuffer(o.FRAMEBUFFER,null),o.isContextLost()?null:{image:p,left:c,top:l}},t0=(e,t,{cx:n,cy:r,radius:i},{zoom:a,intensity:o,tint:s,useGL:c=!0})=>{let l=Math.max(8,Math.min(512,Math.round(i*2))),u=l/2,d=new Float32Array(l*l*4),f=0;for(let e=0;e<t.length;e+=4){if(t[e+3]===0)continue;f+=1;let n=l1(t[e],t[e+1],t[e+2]),r=Math.floor(u+n.x*a*u),i=Math.floor(u+n.y*a*u);if((r+.5-u)**2+(i+.5-u)**2>u*u)continue;let o=(i*l+r)*4;d[o]+=t[e],d[o+1]+=t[e+1],d[o+2]+=t[e+2],d[o+3]+=1}if(f===0)return;let p=new ImageData(l,l),m=o*l*l*.02/f;for(let e=0;e<d.length;e+=4){let t=d[e+3];if(t===0)continue;let n=Math.max(d[e],d[e+1],d[e+2],1);for(let t=0;t<3;t+=1)p.data[e+t]=s?s[t]:60+195*d[e+t]/n;p.data[e+3]=255*(1-Math.exp(-t*m-.12))}let h=Math.max(1,i/160);e.save(),e.globalCompositeOperation=`lighter`;let g=c&&i>=m1?e0(p,{cx:n,cy:r,radius:i},h):null,_=g?.image??p,v=L(_.width,_.height);if(v.getContext(`2d`,{willReadFrequently:!0}).putImageData(_,0,0),g)e.drawImage(v,g.left,g.top),e.restore(),R(v);else{e.imageSmoothingEnabled=!0,e.drawImage(v,n-i,r-i,i*2,i*2),e.globalAlpha=h1;for(let[t,a]of[[-h,0],[h,0],[0,-h],[0,h]])e.drawImage(v,n-i+t,r-i+a,i*2,i*2);e.restore(),R(v)}},n0=512,r0=(e,t)=>{let n=Math.sin(e*127.1+t*311.7+13.3)*43758.5453;return n-Math.floor(n)},i0=(e,t)=>{let n=new Float32Array(t*3);for(let r=0;r<t;r++){let t=e[r*4]/255,i=e[r*4+1]/255,a=e[r*4+2]/255;n[r*3]=Math.sqrt(.2126*t*t+.7152*i*i+.0722*a*a),n[r*3+1]=(t-i)*.7,n[r*3+2]=((t+i)/2-a)*.5,e[r*4+3]<128&&n.set([-1,0,0],r*3)}return n},a0=(e,t,n)=>{let r=new Float32Array(e.length);for(let i=0;i<n;i++)for(let a=0;a<t;a++){let o=(i*t+a)*3,s=0,c=0,l=0,u=0;for(let r=-1;r<=1;r++){let d=i+r;if(!(d<0||d>=n))for(let n=-1;n<=1;n++){let r=a+n;if(r<0||r>=t)continue;let i=(d*t+r)*3,f=e[i]-e[o],p=e[i+1]-e[o+1],m=e[i+2]-e[o+2],h=1/(1+(f*f+p*p+m*m)*260);s+=h,c+=e[i]*h,l+=e[i+1]*h,u+=e[i+2]*h}}r[o]=c/s,r[o+1]=l/s,r[o+2]=u/s}return r},o0=(e,t,n)=>{let r=new Int32Array(e.length),i=new Int32Array(25),a=new Int32Array(25);for(let o=0;o<n;o++)for(let s=0;s<t;s++){let c=o*t+s,l=e[c];if(s>1&&o>1&&s<t-2&&o<n-2&&e[c-2]===l&&e[c+2]===l&&e[c-2*t]===l&&e[c+2*t]===l&&e[c-2*t-2]===l&&e[c-2*t+2]===l&&e[c+2*t-2]===l&&e[c+2*t+2]===l){r[c]=l;continue}let u=0,d=l,f=0;for(let r=-2;r<=2;r++){let c=Math.min(n-1,Math.max(0,o+r));for(let n=-2;n<=2;n++){let r=e[c*t+Math.min(t-1,Math.max(0,s+n))],o=0;for(;o<u&&i[o]!==r;)o++;o===u&&(i[u]=r,a[u++]=0),++a[o]>f&&(f=a[o],d=r)}}r[c]=d}return r},s0=(e,t)=>{let n=new Int32Array(e.length).fill(-1),r=new Int32Array(e.length),i=0;for(let a=0;a<e.length;a++){if(n[a]>=0)continue;let o=0;r[o++]=a,n[a]=i;for(let s=0;s<o;s++){let c=r[s],l=c%t,u=t=>{n[t]>=0||e[t]!==e[a]||(n[t]=i,r[o++]=t)};l>0&&u(c-1),l<t-1&&u(c+1),c>=t&&u(c-t),c<e.length-t&&u(c+t)}i++}return{panes:n,count:i}},c0=(e,t,n,r,i,a)=>{let o=Int32Array.from({length:t},(e,t)=>t),s=e=>{for(;o[e]!==e;)e=o[e]=o[o[e]];return e},c=new Float64Array(t),l=new Float64Array(t*3);e.forEach((e,t)=>{c[e]++;for(let r=0;r<3;r++)l[e*3+r]+=n[t*3+r]});let u=new Set,d=(e,n)=>{e!==n&&u.add(Math.min(e,n)*t+Math.max(e,n))};for(let t=0;t<i;t++)for(let n=0;n<r;n++){let a=t*r+n;n<r-1&&d(e[a],e[a+1]),t<i-1&&d(e[a],e[a+r])}let f=Array.from(u,e=>[Math.floor(e/t),e%t]);for(let e=0;e<12;e++){let e=new Map;for(let[t,n]of f){let r=s(t),i=s(n);if(r===i||c[r]>=a&&c[i]>=a)continue;let o=0;for(let e=0;e<3;e++)o+=(l[r*3+e]/c[r]-l[i*3+e]/c[i])**2;c[r]<a&&o<(e.get(r)?.far??1/0)&&e.set(r,{other:i,far:o}),c[i]<a&&o<(e.get(i)?.far??1/0)&&e.set(i,{other:r,far:o})}if(e.size===0)break;for(let[t,{other:n}]of e){let e=s(t),r=s(n);if(e!==r){o[e]=r,c[r]+=c[e];for(let t=0;t<3;t++)l[r*3+t]+=l[e*3+t]}}}return e.map(s)},l0=(e,t,n,r)=>{let i=t*n,a=new Int32Array(513),o=new Uint16Array(i*2),s=(t,n)=>{let r=Math.hypot(e[t*3]-e[n*3],e[t*3+1]-e[n*3+1],e[t*3+2]-e[n*3+2]);return Math.min(511,Math.floor(r*n0*1.5))},c=e=>{for(let n=0;n<i;n++)n%t<t-1&&e(n*2,n,n+1),n<i-t&&e(n*2+1,n,n+t)};c((e,t,n)=>{o[e]=s(t,n),a[o[e]+1]++});for(let e=0;e<n0;e++)a[e+1]+=a[e];let l=new Int32Array(a[n0]);c(e=>{l[a[o[e]]++]=e});let u=Int32Array.from({length:i},(e,t)=>t),d=e=>{for(;u[e]!==e;)e=u[e]=u[u[e]];return e},f=new Int32Array(i).fill(1),p=new Float32Array(i);for(let e of l){let n=e>>1,i=d(n),a=d(e&1?n+t:n+1);if(i===a)continue;let s=o[e]/(n0*1.5);s>Math.min(p[i]+r/f[i],p[a]+r/f[a])||(u[i]=a,f[a]+=f[i],p[a]=s)}return Int32Array.from({length:i},(e,t)=>d(t))},u0=(e,t,n,r,i,a)=>{let o=Array.from({length:t},()=>[]);e.forEach((e,t)=>o[e].push(t));let s=new Int32Array(e.length),c=0;for(;o.length>0;){let e=o.pop(),t=e.length,l=0,u=0;for(let t of e)l+=t%n,u+=Math.floor(t/n);l/=t,u/=t;let d=r0(Math.round(l/3)+Math.round(u/3)*57,a),f=0,p=0,m=0;for(let t of e){let e=t%n-l,r=Math.floor(t/n)-u;f+=e*e,p+=r*r,m+=e*r}let h=.5*Math.atan2(2*m,f-p),g=(f+p)/2+Math.hypot((f-p)/2,m),_=12*g/t/Math.max(t,1),v=r*(1+i*(d*1.4-.5));if(t<=v*.35||t<=v&&_<4){for(let t of e)s[t]=c;c++;continue}let y=h+(r0(t,a+3)-.5)*i*.9,b=Math.cos(y),x=Math.sin(y),S=(d-.5)*i*Math.sqrt(g/t)*.7,C=[],w=[];for(let t of e)((t%n-l)*b+(Math.floor(t/n)-u)*x<S?C:w).push(t);if(C.length===0||w.length===0){for(let t of e)s[t]=c;c++}else o.push(C,w)}return s},d0=24,f0=(e,t,n,r)=>{let i=Array.from({length:t},()=>new Set),a=[[1,0],[0,1],[1,1],[-1,1],[2,0],[0,2]];for(let t=0;t<r;t++)for(let o=0;o<n;o++){let s=e[t*n+o];for(let[c,l]of a){if(o+c<0||o+c>=n||t+l>=r)continue;let a=e[(t+l)*n+o+c];a!==s&&(i[s].add(a),i[a].add(s))}}let o=new Uint8Array(t);for(let e=0;e<t;e++){let t=new Set([...i[e]].map(e=>o[e])),n=e*7919%d0,r=0;for(let e=0;e<d0&&(r=5+(n+e)%d0*10,t.has(r));e++);o[e]=r}return o},p0=(e,t,n,{size:r,follow:i,irregularity:a,seed:o})=>{let s=i0(e,t*n);for(let e=0;e<4;e++)s=a0(s,t,n);let c=r*r,l=Math.max(3,c*.16),u=e=>{let r=s0(e,t);return s0(c0(r.panes,r.count,s,t,n,l),t)},d=u(l0(s,t,n,c*(.02+.16*(1-i)**2)));for(let e=0;e<2;e++)d.panes=o0(d.panes,t,n);d=u(d.panes);let{panes:f,count:p}=u(u0(d.panes,d.count,t,c*1.7,a,o)),m=f0(f,p,t,n);return{width:t,height:n,panes:Uint16Array.from(f),count:p,tones:m}},m0=({panes:e,count:t,tones:n},r)=>{let i=new Float64Array(t*4);e.forEach((e,t)=>{let n=r[t*4+3];for(let a=0;a<3;a++)i[e*4+a]+=r[t*4+a]*n;i[e*4+3]+=n});let a=new Uint8Array(t*4);for(let e=0;e<t;e++){let t=i[e*4+3];for(let n=0;n<3;n++)a[e*4+n]=t?i[e*4+n]/t:0;a[e*4+3]=n[e]}return a},h0=new Map,g0=(e,t,n,r,i,a=``)=>{let o=h0.get(t);o||h0.set(t,o=(e=>he(()=>({width:0,height:0,frame:0,front:0,config:``,fresh:!0,pair:null}),(t,n)=>{hl(`${e}:${n}:0`),hl(`${e}:${n}:1`)}))(t));let s=o(i),c=`${t}:${ce(i)}`,l=[W(e,`${c}:0`,n,r),W(e,`${c}:1`,n,r)],u=Number(i._frameIndex??0),d=s.pair?.[0]===l[0]&&s.pair[1]===l[1],f=d&&s.width===n&&s.height===r&&s.config===a,p=f&&s.frame===u,m=!f||u===0||u<s.frame||p&&s.fresh,h=p||!d?s.front:+(s.front===0);return Object.assign(s,{width:n,height:r,frame:u,front:h,config:a,fresh:m,pair:l}),{write:l[h],read:l[+(h===0)],fresh:m}},_0=new WeakSet,ev=(e,t,n,r,i)=>{let a=W(e,`${t}32f`,r,i);return e.bindTexture(e.TEXTURE_2D,a.tex),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),_0.has(a)?e.texSubImage2D(e.TEXTURE_2D,0,0,0,r,i,e.RGBA,e.FLOAT,n):(e.texImage2D(e.TEXTURE_2D,0,e.RGBA32F,r,i,0,e.RGBA,e.FLOAT,n),_0.add(a)),{tex:a.tex,scale:1/255}},tv=`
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
`,nv=`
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
`,rv=`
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
`,iv=`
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
`,av=`#version 300 es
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
`,ov=`#version 300 es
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
`,sv=null,cv=({gl:e,sourceTexture:t,width:n,height:r,threshold:i,key:a})=>{let o=pl(e,`${a}:sdfA`,n,r),s=pl(e,`${a}:sdfB`,n,r);if(!o||!s)return null;let c=sv||={seed:V(e,av,[`u_source`,`u_res`,`u_threshold`]),jump:V(e,ov,[`u_input`,`u_res`,`u_step`])},l=H(e);G(e,o,n,r,c.seed,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,t.tex),e.uniform1i(c.seed.uniforms.u_source,0),e.uniform2f(c.seed.uniforms.u_res,n,r),e.uniform1f(c.seed.uniforms.u_threshold,i)},l);let u=o,d=s,f=1;for(;f*2<Math.max(n,r);)f*=2;for(;f>=1;f=Math.floor(f/2))G(e,d,n,r,c.jump,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,u.tex),e.uniform1i(c.jump.uniforms.u_input,0),e.uniform2f(c.jump.uniforms.u_res,n,r),e.uniform1f(c.jump.uniforms.u_step,f)},l),[u,d]=[d,u];return G(e,d,n,r,c.jump,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,u.tex),e.uniform1i(c.jump.uniforms.u_input,0),e.uniform2f(c.jump.uniforms.u_res,n,r),e.uniform1f(c.jump.uniforms.u_step,1)},l),d},lv=`
float signedDistanceAt(sampler2D field, ivec2 p, vec2 res) {
  ivec2 q = clamp(p, ivec2(0), ivec2(res) - 1);
  vec4 site = texelFetch(field, q, 0);
  float distancePx = site.a < 0.5 ? max(res.x, res.y) : length(site.rg);
  return site.b > 0.5 ? -distancePx : distancePx;
}
`,uv=new Map,dv=({source:e,width:t,height:n,key:r,threshold:i,fragmentShader:a,uniformNames:o,setUniforms:s})=>{let c=z();if(!c)return null;let{gl:l,canvas:u}=c;nu(u,t,n);let d=W(l,`${r}:source`,t,n);eu(l,d,e);let f=cv({gl:l,sourceTexture:d,width:t,height:n,threshold:i,key:r});if(!f)return null;let p=uv.get(r);p||(p=V(l,a,[`u_source`,`u_sdf`,`u_res`,...o]),uv.set(r,p));let m=p;return G(l,null,t,n,m,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,d.tex),l.uniform1i(m.uniforms.u_source,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,f.tex),l.uniform1i(m.uniforms.u_sdf,1),l.uniform2f(m.uniforms.u_res,t,n),s?.(l,m.uniforms)},H(l)),tu(u,t,n)},fv=e=>!e.area&&!e.branch&&!e.mix&&(e.resolution??1)===1;function pv(e,t,n,r,i=!1){let a=new Map,o=t=>{let r=a.get(t)??n(e[t],t);return a.delete(t),r},s=-1,c;return{plan:(o,l,u)=>{if(o<s)return null;if(o===s)return c;if(i)return c={round:!1,displayP3:!0,ops:e.map((e,r)=>{let i=r===o?l:n(e,r);return r!==o&&a.set(r,i),t(e).colorOperation(i)})},s=e.length-1,o===s?c:null;if(!u||!fv(e[o])||o+1>=e.length)return;let d=t(e[o])?.colorOperation?.(l);if(!d||!fv(e[o+1])||!t(e[o+1])?.colorOperation)return;let f=!(d.kind===`adjust`&&d.highPrecision);if((!f||o===0&&r?.())&&!e.some(e=>e.branch||e.area)&&mc()){c={ops:[],round:f},c.ops.push(d);for(let r=o+1;r<Math.min(e.length,o+16);r++){let i=e[r],o=t(i)?.colorOperation;if(!fv(i)||!o)break;let l=n(i,r);a.set(r,l);let u=o(l);if(!u||f&&u.kind===`adjust`&&u.highPrecision)break;c.ops.push(u),s=r}return s>o?null:void 0}},options:o,prefix:e=>({round:c.round,ops:c.ops.slice(0,c.ops.length-(s-e))})}}function mv(e,t){let n=pv(e,e=>e.filter,e=>e.options);return(e,r)=>{let i=n.plan(e,n.options(e),!0);return i===null?r:i?ph(r,i,t):void 0}}var hv=e=>typeof e==`number`&&e>0&&e<1?e:1,gv=(e,t,n,r)=>{let i=L(t,n),a=i.getContext(`2d`,{willReadFrequently:!0});if(!a)throw Error(`Failed to resize a filter's canvas`);return a.imageSmoothingEnabled=r,a.drawImage(e,0,0,t,n),i},_v=(e,t)=>t>=1?e:gv(e,Math.max(1,Math.round(e.width*t)),Math.max(1,Math.round(e.height*t)),!0),ey=(e,t,n,r)=>{if(t===n)return e;if(e===t)return n;let i=!mu(r.palette);return gv(e,Math.max(1,Math.round(e.width*(n.width/t.width))),Math.max(1,Math.round(e.height*(n.height/t.height))),!i)},ty=(e,{width:t,height:n})=>e&&e.length===t*n*4?e:null,ny=[`dark`,`light`,`color`],ry=(e,t)=>typeof e==`number`&&Number.isFinite(e)?Math.min(1,Math.max(0,e)):t,iy=e=>{if(typeof e!=`object`||!e||!e.by||!ny.includes(e.by))return;let t={by:e.by,at:ry(e.at,.5),soft:ry(e.soft,.1)};if(e.by!==`color`)return t;let n=Array.isArray(e.color)?e.color:[];return{...t,color:[0,1,2].map(e=>Math.round(ry(Number(n[e])/255,0)*255)),...e.invert===!0?{invert:!0}:{}}},ay=e=>{if(typeof e!=`object`||!e)return null;let t=ry(e.strength,1),n=iy(e.mask),r=e.linearLight===!0;return t===1&&!n&&!r?null:{strength:t,...n&&{mask:n},...r&&{linearLight:r}}},oy=e=>e.getContext(`2d`,{willReadFrequently:!0}),sy=.001,cy=[.2126,.7152,.0722],ly=(e,t,n,r)=>{let i;if(e.by===`color`){let[a,o,s]=e.color??[0,0,0];i=Math.hypot(t-a,n-o,r-s)/(255*Math.sqrt(3))-e.at}else{let a=(t*cy[0]+n*cy[1]+r*cy[2])/255;i=e.by===`dark`?a-e.at:e.at-a}let a=1-Math.min(1,Math.max(0,i/Math.max(sy,e.soft)));return e.invert?1-a:a},uy=`#version 300 es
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
    float luma = dot(before.rgb, vec3(${cy.join(`, `)}));
    over = u_by == 0 ? luma - u_at : u_at - luma;
  }
  float inside = 1.0 - clamp(over / max(${sy}, u_soft), 0.0, 1.0);
  float amount = u_strength * (u_invert ? 1.0 - inside : inside);
  if(u_linear){before.rgb=decodeRGB(before.rgb);after.rgb=decodeRGB(after.rgb);}
  float alpha = mix(before.a, after.a, amount);
  vec3 color = mix(before.rgb * before.a, after.rgb * after.a, amount);
  color = alpha > 0.0 ? color / alpha : vec3(0.0);
  fragColor = vec4(u_linear?encodeRGB(color):color,alpha);
}`,dy=null,fy=(e,t,{strength:n,mask:r,linearLight:i})=>{let a=z();if(!a)return null;let{gl:o,canvas:s}=a,{width:c,height:l}=t;dy??=V(o,uy,[`u_before`,`u_after`,`u_strength`,`u_by`,`u_at`,`u_soft`,`u_color`,`u_invert`,`u_linear`]);let{uniforms:u}=dy,d=W(o,`mix:before`,c,l);eu(o,d,e);let f=W(o,`mix:after`,c,l);return eu(o,f,t),nu(s,c,l),G(o,null,c,l,dy,()=>{o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,f.tex),o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(u.u_before,0),o.uniform1i(u.u_after,1),o.uniform1f(u.u_strength,n),o.uniform1i(u.u_linear,+!!i),o.uniform1i(u.u_by,r?ny.indexOf(r.by):0),o.uniform1f(u.u_at,r?.at??1),o.uniform1f(u.u_soft,r?.soft??0);let[e,t,a]=r?.color??[0,0,0];o.uniform3f(u.u_color,e/255,t/255,a/255),o.uniform1i(u.u_invert,+!!r?.invert)},H(o)),tu(s,c,l)},py=(e,t,n,r,i=!1)=>{for(let a=0;a<t.length;a+=4){let o=n*(r?ly(r,e[a],e[a+1],e[a+2]):1),s=(1-o)*e[a+3],c=o*t[a+3],l=s+c;for(let n=a;n<a+3;n+=1)t[n]=l<=0?0:i?hn((mn(e[n])*s+mn(t[n])*c)/l):(e[n]*s+t[n]*c)/l;t[a+3]=l}},my=(e,t,n,r=!0)=>{if(!n||t===e||n.strength===1&&!n.mask)return t;let{width:i,height:a}=t,o=L(i,a),s=oy(o);if(!s)throw Error(`Failed to mix a filter with its input`);if(!n.mask&&!n.linearLight)return s.globalAlpha=1-n.strength,s.drawImage(e,0,0,i,a),s.globalCompositeOperation=`lighter`,s.globalAlpha=n.strength,s.drawImage(t,0,0),s.globalCompositeOperation=`source-over`,s.globalAlpha=1,o;s.drawImage(e,0,0,i,a);let c=r?fy(o,t,n):null;if(c)return s.clearRect(0,0,i,a),s.drawImage(c,0,0),R(c),o;let l=oy(t);if(!l)throw Error(`Failed to mix a filter with its input`);let u=l.getImageData(0,0,i,a);return py(s.getImageData(0,0,i,a).data,u.data,n.strength,n.mask,n.linearLight),s.putImageData(u,0,0),o},hy=[`multiply`,`screen`,`overlay`,`darken`,`lighten`,`difference`,`color-dodge`,`color-burn`,`luminosity`,`color`],gy=e=>{if(typeof e!=`object`||!e)return null;let{id:t,from:n,beside:r,blend:i,mix:a}=e;if(typeof t!=`string`||t.length===0||t.length>256)return null;let o=hy.find(e=>e===i),s=ay(a);return{id:t,...n===`source`?{from:n}:{},...Number.isInteger(r)&&r>0?{beside:Math.min(r,64)}:{},...o?{blend:o}:{},...s?{mix:s}:{}}},_y=e=>typeof e?.area==`object`?e.area.id:e?.area,e2=(e,t)=>_y(e)===_y(t)&&e?.branch?.id===t?.branch?.id,t2=(e,t)=>{let{back:n}=e[t]?.branch??{};if(n!==void 0)return Math.max(0,t-n);let r=t,i=e[t]?.branch?.beside??0;for(let n=t-1;n>=0&&i>0&&_y(e[n])===_y(e[t]);--n)e[n].branch||(r=n,--i);return r},n2=(e,t)=>{let n=[0];for(let r of e)n.push(n[n.length-1]+ +!!t(r));let r=0;return e.flatMap((i,a)=>{if(a>0&&!e2(e[a-1],i)&&(r=a),!t(i))return[];if(!i.branch)return[i];let o={...i.branch,back:n[r]-n[t2(e,r)]};return delete o.beside,[{...i,branch:o}]})},r2=(e,t,{blend:n,mix:r},i=!0)=>{let{width:a,height:o}=t,s=L(a,o),c=s.getContext(`2d`,{willReadFrequently:!0});if(!c)throw R(s),Error(`The canvas of a branch could not be created.`);c.save(),c.clearRect(0,0,a,o),c.drawImage(e,0,0,a,o),c.globalCompositeOperation=n??`source-over`,c.drawImage(t,0,0),c.restore();let l=my(e,s,ay(r),i);return l!==s&&R(s),l},i2=e=>e.getContext(`2d`,{willReadFrequently:!0}),a2=(e,t,n,r)=>{let i=t.length-2,a=e=>[t[e]*n,t[e+1]*r];e.lineCap=e.lineJoin=`round`,e.beginPath();let[o,s]=a(0);if(i===0)e.arc(o,s,e.lineWidth/2,0,Math.PI*2),e.fill();else{e.moveTo(o,s);for(let t=2;t<i;t+=2){let[n,r]=a(t),[i,o]=a(t+2);e.quadraticCurveTo(n,r,(n+i)/2,(r+o)/2)}e.lineTo(...a(i)),e.stroke()}},o2=(e,t,{strokes:n,x:r=0,y:i=0,opacity:a=1})=>{let{width:o,height:s}=t,c=o,l=s,u=0,d=0;for(let{erase:e,size:t,points:a}of n){if(e)continue;let n=Math.max(1,t*o)/2+2;for(let e=0;e+1<a.length;e+=2){let t=(a[e]+r)*o,f=(a[e+1]+i)*s;c=Math.min(c,t-n),l=Math.min(l,f-n),u=Math.max(u,t+n),d=Math.max(d,f+n)}}c=Math.max(0,Math.floor(c)),l=Math.max(0,Math.floor(l));let f=Math.max(1,Math.min(o,Math.ceil(u))-c),p=Math.max(1,Math.min(s,Math.ceil(d))-l),m=L(f,p),h=L(o,s),g=i2(m),_=i2(h);if(!g||!_)throw R(m),R(h),Error(`The canvas of an area could not be created.`);g.save(),g.clearRect(0,0,f,p),g.translate(r*o-c,i*s-l),g.fillStyle=g.strokeStyle=`#000`;for(let{erase:e,size:t,points:r}of n)r.length<2||(g.globalCompositeOperation=e?`destination-out`:`source-over`,g.lineWidth=Math.max(1,t*o),a2(g,r,o,s));return g.restore(),g.save(),g.globalCompositeOperation=`source-in`,g.drawImage(t,-c,-l),g.restore(),_.save(),_.clearRect(0,0,o,s),_.drawImage(e,0,0,o,s),_.globalAlpha=Math.min(1,Math.max(0,a)),_.drawImage(m,c,l),_.restore(),R(m),h},s2=(e,t,n=!0)=>{let r=null,i=null,a=(t,n)=>e[t]?.area?.id===e[n]?.area?.id,o=(t,n)=>e2(e[t],e[n]),s=new Map;for(let[t,{branch:n}]of e.entries()){if(!n||n.from===`source`||t>0&&o(t,t-1))continue;let r=t2(e,t);r!==t&&s.set(r,t)}let c=new Map;return{enter:(n,l)=>{let{area:u,branch:d}=e[n]??{},f=l;u&&!(r&&a(n,n-1))&&(r=l,f=t);let p=f;if(d&&!(i&&o(n,n-1))){i=f;let r=t2(e,n);f=d.from===`source`?t:c.get(r)??f,s.get(r)===n&&c.delete(r)}return s.has(n)&&c.set(n,p),f},leave:(t,s)=>{let{area:c,branch:l}=e[t]??{},u=s,d=[],f=null;return l&&i&&!o(t,t+1)&&(u=r2(i,s,l,n),d.push(i),i=null),c&&r&&!a(t,t+1)&&(u!==s&&(f=u),u=o2(r,u,c),d.push(r),r=null),d.length>0?{spent:d,between:f,canvas:u}:null},waiting:()=>[r,i,...c.values()].filter(e=>e!==null)}},c2=e({apply_channel_lut:()=>l2,default:()=>_4,error_diffuse_buffer:()=>u2,error_diffuse_custom_order:()=>d2,initSync:()=>g4,nearest_lab_precomputed:()=>f2,quantize_buffer_hsv:()=>p2,quantize_buffer_lab:()=>m2,quantize_buffer_oklab:()=>h2,quantize_buffer_rgb:()=>g2,quantize_buffer_rgb_approx:()=>_2,rgba2laba:()=>e4,rgba_laba_distance:()=>t4,rgba_nearest_lab_index:()=>n4,riemersma_dither:()=>r4});function l2(e,t,n,r,i){let a=X(e,$.__wbindgen_malloc),o=Q;var s=X(t,$.__wbindgen_malloc),c=Q;let l=X(n,$.__wbindgen_malloc),u=Q,d=X(r,$.__wbindgen_malloc),f=Q,p=X(i,$.__wbindgen_malloc),m=Q;$.apply_channel_lut(a,o,s,c,t,l,u,d,f,p,m)}function u2(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g,_,v,y,b){let x=X(e,$.__wbindgen_malloc),S=Q;var C=X(t,$.__wbindgen_malloc),w=Q;let T=Z(i,$.__wbindgen_malloc),E=Q,ee=X(f,$.__wbindgen_malloc),D=Q,te=X(p,$.__wbindgen_malloc),ne=Q,re=Z(_,$.__wbindgen_malloc),ie=Q;$.error_diffuse_buffer(x,S,C,w,t,n,r,T,E,a,o,s,c,l,u,d,ee,D,te,ne,m,h,g,re,ie,v,y,b)}function d2(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g,_,v,y){let b=X(e,$.__wbindgen_malloc),x=Q;var S=X(t,$.__wbindgen_malloc),C=Q;let w=f4(i,$.__wbindgen_malloc),T=Q,E=p4(a,$.__wbindgen_malloc),ee=Q,D=f4(o,$.__wbindgen_malloc),te=Q,ne=f4(s,$.__wbindgen_malloc),re=Q,ie=p4(c,$.__wbindgen_malloc),ae=Q,oe=X(d,$.__wbindgen_malloc),se=Q,ce=X(f,$.__wbindgen_malloc),le=Q,ue=Z(g,$.__wbindgen_malloc),de=Q;$.error_diffuse_custom_order(b,x,S,C,t,n,r,w,T,E,ee,D,te,ne,re,ie,ae,l,u,oe,se,ce,le,p,m,h,ue,de,_,v,y)}function f2(e,t,n,r,i,a,o){let s=Z(r,$.__wbindgen_malloc),c=Q;return $.nearest_lab_precomputed(e,t,n,s,c,i,a,o)>>>0}function p2(e,t){let n=X(e,$.__wbindgen_malloc),r=Q,i=Z(t,$.__wbindgen_malloc),a=Q,o=$.quantize_buffer_hsv(n,r,i,a);var s=a4(o[0],o[1]).slice();return $.__wbindgen_free(o[0],+o[1],1),s}function m2(e,t,n,r,i){let a=X(e,$.__wbindgen_malloc),o=Q,s=Z(t,$.__wbindgen_malloc),c=Q,l=$.quantize_buffer_lab(a,o,s,c,n,r,i);var u=a4(l[0],l[1]).slice();return $.__wbindgen_free(l[0],+l[1],1),u}function h2(e,t){let n=X(e,$.__wbindgen_malloc),r=Q,i=Z(t,$.__wbindgen_malloc),a=Q,o=$.quantize_buffer_oklab(n,r,i,a);var s=a4(o[0],o[1]).slice();return $.__wbindgen_free(o[0],+o[1],1),s}function g2(e,t){let n=X(e,$.__wbindgen_malloc),r=Q,i=Z(t,$.__wbindgen_malloc),a=Q,o=$.quantize_buffer_rgb(n,r,i,a);var s=a4(o[0],o[1]).slice();return $.__wbindgen_free(o[0],+o[1],1),s}function _2(e,t){let n=X(e,$.__wbindgen_malloc),r=Q,i=Z(t,$.__wbindgen_malloc),a=Q,o=$.quantize_buffer_rgb_approx(n,r,i,a);var s=a4(o[0],o[1]).slice();return $.__wbindgen_free(o[0],+o[1],1),s}function e4(e,t,n,r,i,a,o){let s=$.rgba2laba(e,t,n,r,i,a,o);var c=function(e,t){return e>>>=0,c4().subarray(e/8,e/8+t)}(s[0],s[1]).slice();return $.__wbindgen_free(s[0],s[1]*8,8),c}function t4(e,t,n,r,i,a,o,s,c,l,u){return $.rgba_laba_distance(e,t,n,r,i,a,o,s,c,l,u)}function n4(e,t,n,r,i,a,o,s){let c=Z(i,$.__wbindgen_malloc),l=Q;return $.rgba_nearest_lab_index(e,t,n,r,c,l,a,o,s)>>>0}function r4(e,t,n,r,i,a,o,s,c,l,u,d,f,p){let m=X(e,$.__wbindgen_malloc),h=Q;var g=X(t,$.__wbindgen_malloc),_=Q;let v=Z(u,$.__wbindgen_malloc),y=Q;$.riemersma_dither(m,h,g,_,t,n,r,i,a,o,s,c,l,v,y,d,f,p)}function i4(){return{__proto__:null,"./rgba2laba_bg.js":{__proto__:null,__wbg___wbindgen_copy_to_typed_array_a4db337751e0b328:function(e,t,n){new Uint8Array(n.buffer,n.byteOffset,n.byteLength).set(a4(e,t))},__wbindgen_init_externref_table:function(){let e=$.__wbindgen_externrefs,t=e.grow(4);e.set(0,void 0),e.set(t+0,void 0),e.set(t+1,null),e.set(t+2,!0),e.set(t+3,!1)}}}}function a4(e,t){return e>>>=0,d4().subarray(+e,+e+t)}var o4=null,s4=null;function c4(){return(s4===null||s4.byteLength===0)&&(s4=new Float64Array($.memory.buffer)),s4}var l4=null,u4=null;function d4(){return(u4===null||u4.byteLength===0)&&(u4=new Uint8Array($.memory.buffer)),u4}function f4(e,t){let n=t(e.length*4,4)>>>0;return((l4===null||l4.byteLength===0)&&(l4=new Uint32Array($.memory.buffer)),l4).set(e,n/4),Q=e.length,n}function X(e,t){let n=t(+e.length,1)>>>0;return d4().set(e,+n),Q=e.length,n}function p4(e,t){let n=t(e.length*4,4)>>>0;return((o4===null||o4.byteLength===0)&&(o4=new Float32Array($.memory.buffer)),o4).set(e,n/4),Q=e.length,n}function Z(e,t){let n=t(e.length*8,8)>>>0;return c4().set(e,n/8),Q=e.length,n}var Q=0,$;function m4(e,t){return $=e.exports,u4=l4=s4=o4=null,$.__wbindgen_start(),$}async function h4(e,t){if(typeof Response==`function`&&e instanceof Response){if(typeof WebAssembly.instantiateStreaming==`function`)try{return await WebAssembly.instantiateStreaming(e,t)}catch(t){if(e.ok&&n(e.type)&&e.headers.get(`Content-Type`)!==`application/wasm`)console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n",t);else throw t}let r=await e.arrayBuffer();return await WebAssembly.instantiate(r,t)}{let n=await WebAssembly.instantiate(e,t);return n instanceof WebAssembly.Instance?{instance:n,module:e}:n}function n(e){switch(e){case`basic`:case`cors`:case`default`:return!0}return!1}}function g4(e){if($!==void 0)return $;e!==void 0&&(Object.getPrototypeOf(e)===Object.prototype?{module:e}=e:console.warn("using deprecated parameters for `initSync()`; pass a single object instead"));let t=i4();return e instanceof WebAssembly.Module||(e=new WebAssembly.Module(e)),m4(new WebAssembly.Instance(e,t),e)}async function _4(e){if($!==void 0)return $;e!==void 0&&(Object.getPrototypeOf(e)===Object.prototype?{module_or_path:e}=e:console.warn(`using deprecated parameters for the initialization function; pass a single object instead`)),e===void 0&&(e=new URL(new URL(`rgba2laba_bg-aHVtsR0P.wasm`,import.meta.url).href,``+import.meta.url));let t=i4();(typeof e==`string`||typeof Request==`function`&&e instanceof Request||typeof URL==`function`&&e instanceof URL)&&(e=fetch(e));let{instance:n,module:r}=await h4(await e,t);return m4(n,r)}export{_p as $,en as $n,V as $t,f1 as A,R as An,r as Ar,dd as At,l_ as B,ho as Bn,su as Bt,g0 as C,cr as Cn,d as Cr,df as Ct,d1 as D,ei as Dn,p as Dr,cd as Dt,u1 as E,co as En,x as Er,ef as Et,e1 as F,si as Fn,i as Fr,td as Ft,fg as G,dn as Gn,G as Gt,r_ as H,pr as Hn,lu as Ht,t1 as I,ss as In,_u as It,sg as J,O as Jn,pc as Jt,dg as K,fn as Kn,pl as Kt,__ as L,gn as Ln,gu as Lt,a1 as M,P as Mn,t as Mr,hd as Mt,r1 as N,ri as Nn,n as Nr,od as Nt,t0 as O,lr as On,m as Or,ld as Ot,n1 as P,oi as Pn,c as Pr,ad as Pt,gp as Q,an as Qn,hc as Qt,f_ as R,sr as Rn,ed as Rt,ev as S,_n as Sn,v as Sr,uf as St,p0 as T,uo as Tn,f as Tr,_d as Tt,lg as U,es as Un,pu as Ut,n_ as V,_o as Vn,cu as Vt,cg as W,oc as Wn,uu as Wt,fh as X,ht as Xn,H as Xt,og as Y,nn as Yn,z as Yt,ph as Z,mt as Zn,mc as Zt,dv as _,cs as _n,re as _r,cp as _t,gy as a,ml as an,rn as ar,ah as at,nv as b,rs as bn,g as br,_f as bt,ay as c,po as cn,he as cr,mp as ct,_v as d,rc as dn,le as dr,up as dt,tu as en,ct as er,dm as et,hv as f,sc as fn,D as fr,dp as ft,cv as g,ls as gn,ie as gr,sp as gt,lv as h,rr as hn,ne as hr,lp as ht,e2 as i,dl as in,tn as ir,nh as it,l1 as j,to as jn,o as jr,fd as jt,p1 as k,os as kn,y as kr,gd as kt,ty as l,ns as ln,me as lr,um as lt,mv as m,hr as mn,te as mr,pp as mt,hy as n,gl as nn,gt as nr,sh as nt,n2 as o,eu as on,tt as or,oh as ot,pv as p,mo as pn,ee as pr,fp as pt,ug as q,on as qn,W as qt,t2 as r,nu as rn,_t as rr,ch as rt,my as s,ts as sn,et as sr,rh as st,s2 as t,hl as tn,lt as tr,mm as tt,ey as u,ti as un,ce as ur,fm as ut,rv as v,fo as vn,l as vr,ap as vt,m0 as w,lo as wn,h as wr,lf as wt,tv as x,hn as xn,_ as xr,gf as xt,iv as y,gr as yn,u as yr,op as yt,u_ as z,L as zn,mu as zt};