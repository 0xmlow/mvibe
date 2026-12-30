import{$n as i,$t as a,An as o,Cn as m,Cr as e,Ct as t,Dr as n,En as s,F as c,G as l,Gt as u,It as d,Jn as f,Jt as p,K as r,Kt as h,L as g,Ln as _,Lt as v,Mn as y,On as b,Or as x,P as S,Pn as C,Pt as w,Qn as T,Qt as E,R as D,Rn as O,Sn as k,St as A,Tr as j,U as M,Ut as N,W as ee,Wn as te,Xn as ne,Xt as P,Yn as re,Yt as F,Zn as ie,Zt as I,_n as L,ar as ae,b as oe,bn as R,br as z,cr as se,dt as ce,en as B,er,fn as V,gn,gt as H,hn,hr,ht,ir,mt,nr,on as U,or,pt,q as tt,qt as W,rn as G,rr,tn,tr,un,ur,v as st,vr as ct,wn as K,wr as q,x as lt,xt as ut,yr as J,yt as dt,zn as ft,zt as Y}from"./filter-core-Bzknmn-i.js";import{_n,dr,gn as pe,hn as gt,lr,or as en,sr}from"./filters-a-f-Dz6Q3u3M.js";import{p as nn,u as rn}from"./export-vendor-DC4d6rJC.js";var an={jitterX:{type:j,range:[0,100],default:4,desc:`Maximum horizontal pixel displacement per row`},jitterXSpread:{type:j,range:[0,5],default:.5,step:.1,desc:`How much horizontal jitter carries over to the next row`},jitterY:{type:j,range:[0,100],default:0,desc:`Maximum vertical pixel displacement per column`},jitterYSpread:{type:j,range:[0,5],default:.5,step:.1,desc:`How much vertical jitter carries over to the next column`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:12,desc:`Preview animation frame rate`},animate:{type:ct,label:`Animate`,toggle:!0,desc:`Start or stop frame-varying row and column jitter`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)}},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},on={jitterX:an.jitterX.default,jitterXSpread:an.jitterXSpread.default,jitterY:an.jitterY.default,jitterYSpread:an.jitterYSpread.default,animSpeed:an.animSpeed.default,palette:{...an.palette.default,options:{levels:256}}},sn=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},cn=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_maps;
uniform vec2  u_res;

void main() {
  ivec2 size = ivec2(u_res);
  ivec2 p = ivec2(v_uv * u_res);
  p.y = size.y - 1 - p.y;
  int dy = int(texelFetch(u_maps, ivec2(p.x, 0), 0).r);
  int dx = int(texelFetch(u_maps, ivec2(p.y, 0), 0).g);
  ivec2 from = (p + ivec2(dx, dy)) % size;
  fragColor = texelFetch(u_source, ivec2(from.x, size.y - 1 - from.y), 0);
}
`,ln=null,at=(e,t,n)=>{if(t.mapTex&&t.mapLen===n)return t.mapTex;t.mapTex&&e.deleteTexture(t.mapTex);let r=e.createTexture();return r?(e.bindTexture(e.TEXTURE_2D,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RG32F,n,1,0,e.RG,e.FLOAT,null),t.mapTex=r,t.mapLen=n,r):null},dn=H({name:`Jitter`,func:(e,t=on)=>{let{jitterX:n,jitterXSpread:r,jitterY:i,jitterYSpread:o,palette:c}=t,l=t._frameIndex||0,f=e.width,p=e.height,m=sn(l*7919+31337),h=new Int32Array(f),g=new Int32Array(p),_=0;for(let e=0;e<f;e++)_+=m()*i,h[e]=Math.round(_),_*=o;_=0;for(let e=0;e<p;e++)_+=m()*n,g[e]=Math.round(_),_*=r;if(I()&&t._webglAcceleration!==!1){let t=F();if(t){let{gl:r,canvas:o}=t,s=(e=>ln||={prog:a(e,cn,[`u_source`,`u_maps`,`u_res`]),mapTex:null,mapLen:0})(r),l=P(r);G(o,f,p);let m=W(r,`jitter:source`,f,p);U(r,m,e);let _=Math.max(f,p),v=at(r,s,_);if(v){let e=new Float32Array(_*2);for(let t=0;t<f;t++)e[t*2]=h[t];for(let t=0;t<p;t++)e[t*2+1]=g[t];r.bindTexture(r.TEXTURE_2D,v),r.texSubImage2D(r.TEXTURE_2D,0,0,0,_,1,r.RG,r.FLOAT,e),u(r,null,f,p,s.prog,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,m.tex),r.uniform1i(s.prog.uniforms.u_source,0),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,v),r.uniform1i(s.prog.uniforms.u_maps,1),r.uniform2f(s.prog.uniforms.u_res,f,p)},l);let t=B(o,f,p);if(t){let e=Y(c),r=e?t:d(t,f,p,c);if(r)return K(`Jitter`,`WebGL2`,`x=${n} y=${i}${e?``:`+palettePass`}`),r}}}}s(`Jitter`,!1,`fallback JS`);let v=V(e,!1),x=e.getContext(`2d`),S=v.getContext(`2d`);if(!x||!S)return e;let C=x.getImageData(0,0,f,p).data,w=new Uint8ClampedArray(C.length);for(let e=0;e<f;e+=1)for(let t=0;t<p;t+=1){let n=L(e,t,f),r=L((e+g[t])%f,(t+h[e])%p,f),i=y(C[r],C[r+1],C[r+2],C[r+3]),a=b(c,i,c.options,!1);gn(w,n,a[0],a[1],a[2],a[3])}return S.putImageData(new ImageData(w,v.width,v.height),0,0),v},options:on,optionTypes:an,defaults:on,temporal:!0});hr(()=>{ln=null});var fn={},pn={},mn=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform int u_linearize;

vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}
vec3 linearToSrgb(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

void main() {
  vec4 c = texture(u_source, v_uv);
  float g;
  if (u_linearize == 1) {
    vec3 lin = srgbToLinear(c.rgb);
    float y = 0.2126 * lin.r + 0.7152 * lin.g + 0.0722 * lin.b;
    vec3 back = linearToSrgb(vec3(y));
    fragColor = vec4(back, c.a);
  } else {
    g = (c.r + c.g + c.b) / 3.0;
    fragColor = vec4(g, g, g, c.a);
  }
}
`,de=null,ue=H({name:`Grayscale`,func:(e,t={})=>{let n=t._linearize===!0,r=e.width,i=e.height;if(I()&&t._webglAcceleration!==!1){let t=F();if(t){let{gl:o,canvas:s}=t,c=(e=>de||={gray:a(e,mn,[`u_source`,`u_linearize`])})(o),l=P(o);G(s,r,i);let d=W(o,`grayscale:source`,r,i);U(o,d,e),u(o,null,r,i,c.gray,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(c.gray.uniforms.u_source,0),o.uniform1i(c.gray.uniforms.u_linearize,+!!n)},l);let f=B(s,r,i);if(f)return K(`Grayscale`,`WebGL2`,n?`linearized`:`direct`),f}}s(`Grayscale`,!1,`fallback JS`);let o=V(e,!1),c=e.getContext(`2d`),l=o.getContext(`2d`);if(!c||!l)return e;let d=c.getImageData(0,0,e.width,e.height).data;if(n){let t=_(d);for(let n=0;n<e.width;n+=1)for(let r=0;r<e.height;r+=1){let i=L(n,r,e.width),a=.2126*t[i]+.7152*t[i+1]+.0722*t[i+2];gn(t,i,a,a,a,t[i+3])}k(t,d)}else for(let t=0;t<e.width;t+=1)for(let n=0;n<e.height;n+=1){let r=L(t,n,e.width),i=Math.round((d[r]+d[r+1]+d[r+2])/3);gn(d,r,i,i,i,d[r+3])}return l.putImageData(new ImageData(d,o.width,o.height),0,0),o},colorOperation:()=>({kind:`gray`}),options:pn,optionTypes:fn,defaults:pn}),et=`IMAGE_JPEG`,le=`IMAGE_PNG`,it=`IMAGE_WEBP`,ge=`IMAGE_BMP`,nt={ANYWHERE:`ANYWHERE`,TOP:`TOP`,MIDDLE:`MIDDLE`,BOTTOM:`BOTTOM`,BURST:`BURST`},me=e=>e.format===`IMAGE_BMP`||!(String(e.format)in ar),ar={[et]:`image/jpeg`,[le]:`image/png`,[it]:`image/webp`,[ge]:`image/bmp`},_e={format:{type:e,options:[{name:`JPEG`,value:et,desc:`Blocks smear, shift and change color.`},{name:`PNG`,value:le,desc:`Colors run down and across from each hit.`},{name:`WebP`,value:it,desc:`One hit can scramble everything below it.`},{name:`BMP`,value:ge,desc:`Clean horizontal slices. The rest stays intact.`}],default:et,desc:`Image format to corrupt`},errors:{type:j,range:[0,300],step:1,default:30,desc:`How many times the file is hit`},area:{type:e,label:`Where`,options:[{name:`Anywhere`,value:nt.ANYWHERE},{name:`Top`,value:nt.TOP},{name:`Middle`,value:nt.MIDDLE},{name:`Bottom`,value:nt.BOTTOM},{name:`Burst`,value:nt.BURST,desc:`All hits land close together, somewhere random.`}],default:nt.ANYWHERE,desc:`Where the hits land. In compressed formats the damage also spreads down from there.`},hitSize:{type:j,label:`Hit size`,range:[1,100],step:1,default:20,desc:`How much of the file one hit can damage`,visibleWhen:e=>me(e)||!!e.errDrop},errTranspose:{type:J,label:`Move data`,default:!0,desc:`Puts data in the wrong place`},errSubstitute:{type:J,label:`Scramble data`,default:!0,desc:`Overwrites data with wrong values`},errRepeat:{type:J,label:`Repeat data`,default:!1,desc:`Gets stuck and writes the same data again`},errDrop:{type:J,label:`Drop chunks`,default:!1,desc:`Loses pieces of the file. BMP shows black gaps, and other formats slip sideways.`},errShift:{type:J,label:`Shift rows`,default:!1,desc:`Slides strips of the picture sideways`,visibleWhen:me},errSwap:{type:J,label:`Swap channels`,default:!1,desc:`Trades red, green and blue in strips of the picture`,visibleWhen:me},hold:{type:J,label:`Hold still`,default:!1,desc:`Keeps the same damage on every frame, instead of new damage each time`},...ee,seed:{type:j,range:[0,9999],step:1,default:1,desc:`Picks which damage is held`,visibleWhen:e=>!!e.hold},jpegQuality:{type:j,label:`Quality`,range:[0,1],step:.01,default:.92,desc:`Quality before corruption. Lower gives larger, blockier damage.`,visibleWhen:e=>e.format===`IMAGE_JPEG`||e.format===`IMAGE_WEBP`}},rt={area:_e.area.default,hitSize:_e.hitSize.default,errDrop:_e.errDrop.default,errShift:_e.errShift.default,errSwap:_e.errSwap.default,hold:_e.hold.default,...M,seed:_e.seed.default,errRepeat:_e.errRepeat.default,errTranspose:_e.errTranspose.default,errSubstitute:_e.errSubstitute.default,errors:_e.errors.default,format:_e.format.default,jpegQuality:_e.jpegQuality.default},cr=class e extends Error{constructor(...t){super(...t),Error.captureStackTrace?.(this,e)}},_t=54,ot=(e,t,n)=>{let r=_t,i=Math.ceil(t*3/4)*4,a=new Uint8Array(r+i*n),o=new DataView(a.buffer);a.set([66,77]),o.setUint32(2,a.length,!0),o.setUint32(10,r,!0),o.setUint32(14,40,!0),o.setInt32(18,t,!0),o.setInt32(22,n,!0),o.setUint16(26,1,!0),o.setUint16(28,24,!0),o.setUint32(34,i*n,!0);for(let o=0;o<n;o+=1){let s=r+(n-1-o)*i;for(let n=o*t*4;n<(o+1)*t*4;n+=4)a[s++]=e[n+2],a[s++]=e[n+1],a[s++]=e[n]}return a},he=(e,t,n)=>{let r=ar[t];if(t===`IMAGE_BMP`){let t=e.getContext(`2d`);if(!t)return Promise.reject(Error(`Canvas export failed`));let{data:n}=t.getImageData(0,0,e.width,e.height);return Promise.resolve(new Blob([ot(n,e.width,e.height)],{type:r}))}return typeof e.convertToBlob==`function`?e.convertToBlob({type:r,quality:n}):new Promise((t,i)=>{e.toBlob(e=>{e?t(e):i(Error(`Canvas export failed`))},r,n)})},fr=e=>createImageBitmap(e),pr=e=>{if(!(e instanceof Error))return!1;let t=e.message.toLowerCase();return t.includes(`invalid length/literal`)||t.includes(`invalid distance`)||t.includes(`unexpected eof`)||t.includes(`crc`)||t.includes(`image`)||t.includes(`decode`)||t.includes(`usable`)},mr=async e=>new Uint8Array(await e.arrayBuffer()),fe=(e,t,n=Math.random)=>{let r=e+Math.floor(n()*(t.length-e-1)),i=t[r];return t[r]=t[r+1],t[r+1]=i,t},gr=(e,t,n=Math.random)=>{let r=Math.floor(n()*256),i=e+Math.floor(n()*(t.length-e));return t[i]=r,t},_r=(e,t,n=Math.random)=>{let r=e+Math.floor(n()*(t.length-e)),i=t[r],a=new Uint8Array(Math.floor(n()*10));for(let e=0;e<a.length;e+=1)a[e]=i;let o=new Uint8Array(t.length+a.length-1);o.set(t.subarray(0,r),0);let s=r;return o.set(a,s),s+=a.length,o.set(t.subarray(r+1),s),o},ei=(e,t,n,r)=>e+Math.floor(r()*Math.max(0,t.length-e-n)),ti=(e,t,n,r)=>{let i=Math.max(0,t.length-e-1),a=Math.min(i,1+Math.floor(n()*r)),o=ei(e,t,a,n),s=new Uint8Array(t.length-a);return s.set(t.subarray(0,o)),s.set(t.subarray(o+a),o),s},ni=(e,t,n,r,i)=>{let a=Math.min(t.length-e,3+Math.floor(r()**2*i)),o=ei(e,t,a,r),s=t.subarray(o,o+a);if(n===`move`){let n=ei(e,t,a,r);t.copyWithin(o,n,n+a)}else if(n===`mask`){let e=1+Math.floor(r()*255);for(let t=0;t<a;t+=1)s[t]^=e}else if(n===`stick`)for(let e=3;e<a;e+=1)s[e]=s[e-3];else if(n===`drop`)s.fill(0);else if(n===`shift`){let e=Math.floor(r()*a),t=s.slice(0,e);s.copyWithin(0,e),s.set(t,a-e)}else for(let e=0;e+2<a;e+=3){let t=s[e];s[e]=s[e+1],s[e+1]=s[e+2],s[e+2]=t}return t},ri=(e,t)=>{if(e===nt.TOP)return[0,1/3];if(e===nt.MIDDLE)return[1/3,2/3];if(e===nt.BOTTOM)return[2/3,1];if(e===nt.BURST){let e=t()*.85;return[e,e+.15]}return[0,1]},ii=(e,t)=>{let n=new ArrayBuffer(4);new DataView(n).setUint32(0,t),e[0]=new Uint8Array(n)[0],e[1]=new Uint8Array(n)[1],e[2]=new Uint8Array(n)[2],e[3]=new Uint8Array(n)[3]},ai=e=>{let t=new ArrayBuffer(4);return new Uint8Array(t)[0]=e[0],new Uint8Array(t)[1]=e[1],new Uint8Array(t)[2]=e[2],new Uint8Array(t)[3]=e[3],new DataView(t).getUint32(0)},oi=Uint32Array.from({length:256},(e,t)=>{let n=t;for(let e=0;e<8;e+=1)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0}),si=(e,t)=>{let n=0xffffffff;for(let t=0;t<e.length;t+=1)n=n>>>8^oi[(n^e[t])&255];n^=0xffffffff,ii(t,n)},ci=(e,t)=>{let n=ai(t.subarray(8,12)),r=t[16],i={0:1,2:3,3:1,4:2,6:4}[t[17]]??4,a=1+Math.ceil(n*i*r/8);for(let t=0;t<e.length;t+=a)e[t]%=5},li=e=>{let t=8192,n=new Uint8Array([137,80,78,71,13,10,26,10]),r=n.length,i=nn(e.filter,{level:1});for(let t=0;t<e.skippedBeforeIdat.length;t+=1)r+=e.skippedBeforeIdat[t].length;for(let e=0;e<i.length;e+=t)r+=i.subarray(e,e+t).length+12;for(let t=0;t<e.skippedAfterIdat.length;t+=1)r+=e.skippedAfterIdat[t].length;let a=new Uint8Array(r),o=0;a.set(n,o),o+=n.length;for(let t=0;t<e.skippedBeforeIdat.length;t+=1)a.set(e.skippedBeforeIdat[t],o),o+=e.skippedBeforeIdat[t].length;for(let e=0;e<i.length;e+=t){let n=i.subarray(e,e+t),r=new Uint8Array(n.length+12);ii(r.subarray(0,4),n.length),r[4]=73,r[5]=68,r[6]=65,r[7]=84;let s=8;r.set(n,s),s+=n.length,si(r.subarray(4,s),r.subarray(s,s+4)),s+=4,a.set(r.subarray(0,s),o),o+=s}for(let t=0;t<e.skippedAfterIdat.length;t+=1)a.set(e.skippedAfterIdat[t],o),o+=e.skippedAfterIdat[t].length;return a},ui=e=>{let t=0,n=[],r=[],i=new Uint8Array([137,80,78,71,13,10,26,10]);for(;t<i.length;t+=1)if(e[t]!==i[t])throw new cr(`invalid magic`);let a=0;for(;;){if(e.length<t+4)throw new cr(`truncated`);let n=ai(e.subarray(t,t+4));if(n<0)throw Error(`Unreachable?`);if(t+=4,e.length<t+n+4)throw new cr(`truncated`);let r=String.fromCharCode.apply(null,Array.from(e.subarray(t,t+4)));if(t+=4,a+=n,t+=n,t+=4,r===`IEND`)break}t=0;let o=new Uint8Array(a),s=0,c=!0;for(;t<i.length;t+=1)if(e[t]!==i[t])throw new cr(`invalid magic`);for(;;){if(e.length<t+4)throw new cr(`truncated`);let i=t,a=ai(e.subarray(t,t+4));if(t+=4,a<0)throw Error(`Unreachable?`);if(e.length<t+a+4)throw new cr(`truncated`);let l=String.fromCharCode.apply(null,Array.from(e.subarray(t,t+4)));if(t+=4,l===`IDAT`){for(let n=0;n<a;n+=1)o[s]=e[t+n],s+=1;c=!1}if(t+=a,t+=4,l!==`IDAT`){let a=e.subarray(i,t);c?n.push(a):r.push(a)}if(l===`IEND`)break}return{filter:rn(o),skippedBeforeIdat:n,skippedAfterIdat:r}},di=e=>{for(let t=2;t+4<=e.length&&e[t]===255;){let n=t+2+(e[t+2]<<8|e[t+3]);if(e[t+1]===218)return n<e.length?n:null;t=n}return null},fi=10,pi=e=>{let t=new DataView(e.buffer,e.byteOffset,e.byteLength);for(let n=12;n+8<=e.length;){let r=String.fromCharCode(...e.subarray(n,n+4));if(r===`VP8 `||r===`VP8L`)return n+8;let i=t.getUint32(n+4,!0);n+=8+i+i%2}return null},mi=(e,t,n)=>{let r=Math.max(e.length,n)-t,i=r+Math.max(1e3,r>>2),a=new Uint8Array(t+i+i%2);a.set(e);let o=new DataView(a.buffer);return o.setUint32(4,a.length-8,!0),o.setUint32(t-4,i,!0),a},hi=H({name:`Glitch`,func:async(e,t=rt)=>{let{errRepeat:n,errSubstitute:r,errTranspose:i,errDrop:a,errShift:o,errSwap:s,errors:c}=t,u=t.area??rt.area,d=t.hitSize??rt.hitSize,f=t.hold?tt(t.seed??rt.seed):l(t),p=t.format in ar?t.format:ge,m=t.jpegQuality??rt.jpegQuality,h=V(e,!1),g=h.getContext(`2d`);if(!g)return h;let _=(e,t)=>{let l=e,p,m=t===`IMAGE_WEBP`?pi(l):null,h=(m?m+fi:null)??(t===`IMAGE_JPEG`?di(l):null)??Math.round(Math.min(100,.9*l.length));t===`IMAGE_PNG`&&(p=ui(l),l=p.filter,h=0);let g=[];if(t===`IMAGE_BMP`){h=_t;let e=(l.length-h)*.002*d,t=[[i,`move`],[r,`mask`],[n,`stick`],[a,`drop`],[o,`shift`],[s,`swap`]];for(let[n,r]of t)n&&g.push((t,n)=>ni(t,n,r,f,e))}else i&&g.push((e,t)=>fe(e,t,f)),r&&g.push((e,t)=>gr(e,t,f)),n&&g.push((e,t)=>_r(e,t,f)),a&&g.push((e,t)=>ti(e,t,f,d));let[_,v]=ri(u,f),[y,b]=t===`IMAGE_BMP`?[1-v,1-_]:[_,v];for(let e=0;g.length>0&&e<c;e+=1){let e=l.length-h,t=h+Math.floor(e*y),n=h+Math.ceil(e*b);if(n-t<2)break;let r=g[Math.floor(f()*g.length)],i=l.subarray(0,n),a=r(t,i);if(a===i)continue;let o=new Uint8Array(a.length+l.length-n);o.set(a),o.set(l.subarray(n),a.length),l=o}if(m&&(l=mi(l,m,e.length)),t===`IMAGE_PNG`&&p!=null){let e=new Uint8Array(p.filter.length);e.set(l.subarray(0,e.length)),ci(e,p.skippedBeforeIdat[0]),p.filter=e,l=li(p)}return l};for(let t=0;t<=10;t+=1)try{let t=_(await mr(await he(e,p,m)),p),n=await fr(new Blob([Uint8Array.from(t)],{type:ar[p]}));return g.drawImage(n,0,0),h}catch(n){if(t===10)return pr(n)||console.warn(`[glitchblob] async corruption failed`,n),g.drawImage(e,0,0),h}return h},options:rt,optionTypes:_e,defaults:rt,temporal:!0,cacheTick:r,noGL:`JPEG bitstream corruption; needs Blob encode/decode roundtrip, not pixel math`,noWASM:`Hot path is Canvas2D + Blob encode/decode, no shared kernel for WASM to accelerate`}),gi=`#version 300 es
precision highp float;
precision highp int;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_size;
uniform float u_levels;    // 1 = no quantisation, >1 = nearest-palette levels
uniform float u_linearize; // 0 = gamma space, 1 = average cell tone in linear light

${sr}

void main() {
    vec2 cellOrigin = floor(gl_FragCoord.xy) * u_size;

    // Average the whole IN-BOUNDS cell so the dot tone matches the CPU block
    // mean. For cells <= MAX_CELL px every pixel centre is sampled (exact CPU
    // match); for larger cells the samples stratify uniformly across the cell.
    // The extent is clamped to the region actually inside the image, so edge
    // cells average exactly what the CPU does.
    const int MAX_CELL = 32;
    vec2 extent = min(vec2(u_size), u_res - cellOrigin);
    int nx = int(min(extent.x, float(MAX_CELL)));
    int ny = int(min(extent.y, float(MAX_CELL)));
    vec2 stride = extent / vec2(max(nx, 1), max(ny, 1));
    vec3 src = vec3(0.0);
    float alpha = 0.0;
    for (int j = 0; j < MAX_CELL; j++) {
        if (j >= ny) break;
        for (int i = 0; i < MAX_CELL; i++) {
            if (i >= nx) break;
            // A sample exactly between two rows selects the upper row.
            // Avoid a normalized-coordinate round trip at this boundary.
            vec2 at = cellOrigin + (vec2(i, j) + 0.5) * stride;
            vec4 texel = texelFetch(u_source, ivec2(at.x, u_res.y - ceil(at.y)), 0);
            // Colour is averaged in linear light when u_linearize is on (matches
            // the CPU srgbBufToLinearFloat path). Alpha is not gamma-encoded.
            src   += (u_linearize > 0.5) ? oc_srgbToLinear(texel.rgb) : floor(texel.rgb * 255.0 + 0.5);
            alpha += texel.a;
        }
    }
    int count = max(nx * ny, 1);
    alpha /= float(count);
    float q = u_levels - 1.0;
    if (u_linearize > 0.5) {
        src = oc_linearToSrgb(src / float(count));
        if (q > 0.5) src = floor(src * q + 0.5) / q;
    } else if (q > 0.5 && q <= 255.0) {
        // Quantize byte sums once so a half level always rounds upward.
        int divisor = 255 * count;
        src = vec3((ivec3(src) * int(q) + divisor / 2) / divisor) / q;
    } else {
        src /= float(255 * count);
        if (q > 0.5) src = floor(src * q + 0.5) / q;
    }
    fragColor = vec4(src, alpha);
}
`,_i=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_cells;
uniform vec2  u_res;
uniform float u_size;
uniform float u_sizeMultiplier;
uniform float u_offset;
uniform float u_squareDots; // 0 = circles, 1 = squares
uniform int   u_reach;      // cells to look at on each side
uniform vec3  u_background;

const float PI = 3.14159265;

/** What is left of the background under the dots of one channel. */
float uncovered(vec2 p, float angle, int channel) {
    p -= u_size * u_offset * vec2(cos(angle), sin(angle));
    ivec2 cell = ivec2(floor(p / u_size));
    ivec2 count = textureSize(u_cells, 0);
    float left = 1.0;
    for (int j = -4; j <= 4; j++) {
        if (j < -u_reach) continue;
        if (j > u_reach) break;
        for (int i = -4; i <= 4; i++) {
            if (i < -u_reach) continue;
            if (i > u_reach) break;
            ivec2 at = cell + ivec2(i, j);
            if (any(lessThan(at, ivec2(0))) || any(greaterThanEqual(at, count))) continue;
            vec4 tone = texelFetch(u_cells, at, 0);
            float radius = tone[channel] * u_size * 0.5 * u_sizeMultiplier;
            vec2 d = abs(p - (vec2(at) + 0.5) * u_size);
            // Sub-pixel smooth edge. A dot without size leaves no mark.
            float dot_ = u_squareDots > 0.5
                ? clamp(radius - max(d.x, d.y) + 0.5, 0.0, 1.0)
                : 1.0 - smoothstep(radius - 0.7, radius + 0.7, length(d));
            dot_ *= min(1.0, radius * 2.0);
            // Fade each dot by the cell's mean source alpha, as on the CPU.
            left *= 1.0 - dot_ * tone.a;
        }
    }
    return left;
}

void main() {
    vec2 p = vec2(v_uv.x, 1.0 - v_uv.y) * u_res;
    // Angles match JS: 2π/3, 4π/3, 2π.
    vec3 left = vec3(
        uncovered(p, 2.0 * PI / 3.0, 0),
        uncovered(p, 4.0 * PI / 3.0, 1),
        uncovered(p, 2.0 * PI, 2)
    );
    // screen(dst, src) = 1 - (1-dst)*(1-src), applied per channel independently.
    fragColor = vec4(1.0 - (1.0 - u_background) * left, 1.0);
}
`,ea=null,ta=e=>{let t=e.trim().toLowerCase();if(t===`black`||t===`transparent`)return[0,0,0];if(t===`white`)return[1,1,1];let n=t.match(/^#([0-9a-f]{6})$/);if(n){let e=n[1];return[parseInt(e.slice(0,2),16)/255,parseInt(e.slice(2,4),16)/255,parseInt(e.slice(4,6),16)/255]}let r=t.match(/^#([0-9a-f]{3})$/);return r?r[1].split(``).map(e=>parseInt(e+e,16)/255):null},na=(e,t,n,r,i,o,s,c,l,d)=>{let f=F();if(!f)return null;let{gl:p,canvas:m}=f,h=(e=>ea||={cells:a(e,gi,[`u_source`,`u_res`,`u_size`,`u_levels`,`u_linearize`]),dots:a(e,_i,[`u_cells`,`u_res`,`u_size`,`u_sizeMultiplier`,`u_offset`,`u_squareDots`,`u_reach`,`u_background`])})(p),g=P(p);G(m,t,n);let _=W(p,`halftone:source`,t,n);U(p,_,e);let v=W(p,`halftone:cells`,Math.max(1,Math.ceil(t/r)),Math.max(1,Math.ceil(n/r))),{cells:y,dots:b}=h;return u(p,v,v.w,v.h,y,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,_.tex),p.uniform1i(y.uniforms.u_source,0),p.uniform2f(y.uniforms.u_res,t,n),p.uniform1f(y.uniforms.u_size,r),p.uniform1f(y.uniforms.u_levels,s),p.uniform1f(y.uniforms.u_linearize,+!!d)},g),u(p,null,t,n,b,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,v.tex),p.uniform1i(b.uniforms.u_cells,0),p.uniform2f(b.uniforms.u_res,t,n),p.uniform1f(b.uniforms.u_size,r),p.uniform1f(b.uniforms.u_sizeMultiplier,i),p.uniform1f(b.uniforms.u_offset,o),p.uniform1f(b.uniforms.u_squareDots,+!!c),p.uniform1i(b.uniforms.u_reach,Math.min(4,Math.max(0,Math.ceil(i*.5+.7/r-.5)))),p.uniform3f(b.uniforms.u_background,...l)},g),B(m,t,n)},ra={size:{type:j,range:[1,512],step:1,default:6,desc:`Sampling grid cell size in pixels`},sizeMultiplier:{type:j,range:[0,5],step:.1,default:1,desc:`Multiplier for rendered dot size relative to grid cell`},offset:{type:j,range:[0,3],step:.1,default:.3,desc:`RGB channel separation distance as fraction of cell size`},levels:{type:j,range:[0,255],default:32,desc:`Number of distinct dot sizes for quantization`},palette:{type:q,default:w,desc:`Optional output palette and quantization`},squareDots:{type:J,default:!1,desc:`Use square dots instead of circles`},background:{type:n,default:`black`,desc:`Background fill color behind the halftone dots`}},ia={size:ra.size.default,sizeMultiplier:ra.sizeMultiplier.default,offset:ra.offset.default,levels:ra.levels.default,palette:{...ra.palette.default,options:{levels:8}},squareDots:ra.squareDots.default,background:ra.background.default},aa=H({name:`Halftone`,func:(e,t=ia)=>{let n=(e,t,n,r)=>[n+t*Math.cos(e),r+t*Math.sin(e)],{background:r,palette:i}=t,a=parseInt(String(t.size),10),o=i.name===`nearest`,s=Math.max(1,Number(t.levels)|0),c=o&&s>1?s:256;if(I()&&t._webglAcceleration!==!1){let n=ta(typeof r==`string`?r:`black`);if(n){let r=e.width,s=e.height,l=na(e,r,s,a,t.sizeMultiplier,t.offset,c,t.squareDots,n,t._linearize===!0);if(l){let e=o?l:d(l,r,s,i);if(e)return K(`Halftone`,`WebGL2`,`size=${a} levels=${c}${o?``:`+palettePass`}`),e}}}let l=V(e,!1),u=e.getContext(`2d`),f=l.getContext(`2d`);if(!u||!f)return e;f.globalCompositeOperation=`screen`,typeof r==`string`&&(f.fillStyle=r,f.fillRect(0,0,l.width,l.height));let p=u.getImageData(0,0,e.width,e.height).data;if(t._linearize){let r=_(p);for(let o=0;o<e.width;o+=a)for(let s=0;s<e.height;s+=a){let u=[0,0,0,0],d=Math.min(a,e.width-o),p=Math.min(a,e.height-s),h=d*p;for(let e=0;e<d;e+=1)for(let t=0;t<p;t+=1){let n=L(o+e,s+t,l.width);for(let e=0;e<4;e+=1)u[e]+=r[n+e]/h}let g=m(i,u,{...i.options,levels:c}),_=hn(g),v=_.map(e=>e*(a/2/255)*t.sizeMultiplier),y=_[3]/255,b=[`rgba(255, 0, 0, ${y}`,`rgba(0, 255, 0, ${y}`,`rgba(0, 0, 255, ${y}`],x=o+a/2,S=s+a/2,C=a*t.offset,w=[n(2*Math.PI/3,C,x,S),n(4*Math.PI/3,C,x,S),n(2*Math.PI,C,x,S)];for(let e=0;e<3;e+=1)t.squareDots?(f.fillStyle=b[e],f.fillRect(w[e][0]-v[e],w[e][1]-v[e],v[e]*2,v[e]*2)):(f.beginPath(),f.arc(w[e][0],w[e][1],v[e],0,Math.PI*2),f.fillStyle=b[e],f.fill())}}else for(let r=0;r<e.width;r+=a)for(let o=0;o<e.height;o+=a){let s=y(0,0,0,0),u=Math.min(a,e.width-r),d=Math.min(a,e.height-o),m=u*d;for(let e=0;e<u;e+=1)for(let t=0;t<d;t+=1){let n=L(r+e,o+t,l.width);for(let e=0;e<4;e+=1)s[e]+=p[n+e]/m}let h=O(i,s,{...i.options,levels:c}).map(e=>e*(a/2/255)*t.sizeMultiplier),g=[`rgba(255, 0, 0, ${s[3]/255}`,`rgba(0, 255, 0, ${s[3]/255}`,`rgba(0, 0, 255, ${s[3]/255}`],_=r+a/2,v=o+a/2,b=a*t.offset,x=[n(2*Math.PI/3,b,_,v),n(4*Math.PI/3,b,_,v),n(2*Math.PI,b,_,v)];for(let e=0;e<3;e+=1)t.squareDots?(f.fillStyle=g[e],f.fillRect(x[e][0]-h[e],x[e][1]-h[e],h[e]*2,h[e]*2)):(f.beginPath(),f.arc(x[e][0],x[e][1],h[e],0,Math.PI*2),f.fillStyle=g[e],f.fill())}return f.globalCompositeOperation=`source-over`,l},options:ia,optionTypes:ra,defaults:ia}),oa=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform bvec4 u_invert;

void main() {
  vec4 c = texture(u_source, v_uv);
  vec4 inv = vec4(1.0) - c;
  fragColor = vec4(
    u_invert.r ? inv.r : c.r,
    u_invert.g ? inv.g : c.g,
    u_invert.b ? inv.b : c.b,
    u_invert.a ? inv.a : c.a
  );
}
`,sa=null,ca=(e,t,n,r,i,o,s)=>{let c=F();if(!c)return null;let{gl:l,canvas:d}=c,f=(e=>sa||={prog:a(e,oa,[`u_source`,`u_invert`])})(l),p=P(l);G(d,t,n);let m=W(l,`invert:source`,t,n);return U(l,m,e),u(l,null,t,n,f.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,m.tex),l.uniform1i(f.prog.uniforms.u_source,0),l.uniform4i(f.prog.uniforms.u_invert,+!!r,+!!i,+!!o,+!!s)},p),B(d,t,n)},la={invertR:{type:J,default:!0,desc:`Invert red channel`},invertG:{type:J,default:!0,desc:`Invert green channel`},invertB:{type:J,default:!0,desc:`Invert blue channel`},invertA:{type:J,default:!1,desc:`Invert alpha channel`}},ua={invertR:la.invertR.default,invertG:la.invertG.default,invertB:la.invertB.default,invertA:la.invertA.default},da=H({name:`Invert`,func:(e,t=ua)=>{let n=ca(e,e.width,e.height,t.invertR,t.invertG,t.invertB,t.invertA);return n?(K(`Invert`,`WebGL2`,`r=${+!!t.invertR} g=${+!!t.invertG} b=${+!!t.invertB} a=${+!!t.invertA}`),n):e},options:ua,optionTypes:la,defaults:ua,requiresGL:!0,colorOperation:e=>e.invertA?void 0:{kind:`invert`,red:!!e.invertR,green:!!e.invertG,blue:!!e.invertB}}),fa=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform float u_threshold;   // sRGB 0..1
uniform vec3  u_tint;        // sRGB 0..1
${sr}
void main() {
  vec3 lin = oc_srgbToLinear(texture(u_source, v_uv).rgb);
  float l = 0.2126 * lin.r + 0.7152 * lin.g + 0.0722 * lin.b;
  float tLin = oc_srgbToLinear(vec3(u_threshold)).r;
  float excess = max(0.0, l - tLin);
  // Tint the extracted light so halation appears coloured rather than
  // white. Retains a bit of the source colour for naturalness. Both are
  // linear so the mix combines actual radiant energy.
  vec3 extracted = mix(oc_srgbToLinear(u_tint), lin, 0.3) * excess;
  fragColor = vec4(extracted, 1.0);
}
`,pa=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_halation;
uniform float u_strength;
${sr}
void main() {
  vec4 s = texture(u_source, v_uv);
  vec3 sLin = oc_srgbToLinear(s.rgb);
  vec3 h = texture(u_halation, v_uv).rgb * u_strength;
  vec3 screen = vec3(1.0) - (vec3(1.0) - sLin) * (vec3(1.0) - h);
  fragColor = vec4(oc_linearToSrgb(clamp(screen, 0.0, 1.0)), s.a);
}
`,ma=null,ha=(e,t,n,r,i,o,s)=>{let c=F();if(!c)return null;let{gl:l,canvas:d}=c,f=(e=>ma||={extract:a(e,fa,[`u_source`,`u_threshold`,`u_tint`]),composite:a(e,pa,[`u_source`,`u_halation`,`u_strength`])})(l),p=P(l),m=Math.max(1,r);G(d,t,n);let _=W(l,`halation:source`,t,n);U(l,_,e);let v=e=>h(l,e,t,n)??W(l,e,t,n),y=v(`halation:extract`);u(l,y,t,n,f.extract,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,_.tex),l.uniform1i(f.extract.uniforms.u_source,0),l.uniform1f(f.extract.uniforms.u_threshold,i/255),l.uniform3f(f.extract.uniforms.u_tint,s[0]/255,s[1]/255,s[2]/255)},p);let b=v(`halation:blurV`);return g(l,p,y,v(`halation:blurH`),b,t,n,m),u(l,null,t,n,f.composite,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,_.tex),l.uniform1i(f.composite.uniforms.u_source,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,b.tex),l.uniform1i(f.composite.uniforms.u_halation,1),l.uniform1f(f.composite.uniforms.u_strength,o)},p),B(d,t,n)},ga={radius:{type:j,range:[1,60],step:1,default:18,desc:`Glow spread — how far the halation bleed reaches around bright areas`},threshold:{type:j,range:[0,255],step:1,default:100,desc:`Brightness cutoff for what contributes to the halation glow`},strength:{type:j,range:[0,2],step:.05,default:.9,desc:`Intensity of the screen-blended glow`},tint:{type:z,default:[255,60,40],desc:`Halation colour — CineStill 800T's pink-red default emulates the missing anti-halation layer`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},_a={radius:ga.radius.default,threshold:ga.threshold.default,strength:ga.strength.default,tint:ga.tint.default,palette:{...ga.palette.default,options:{levels:256}}},eo=H({name:`Halation`,func:(e,t=_a)=>{let{radius:n,threshold:r,strength:i,tint:a,palette:o}=t,s=e.width,c=e.height,l=ha(e,s,c,n,r,i,a);if(!l)return e;let u=Y(o),f=u?l:d(l,s,c,o);return K(`Halation`,`WebGL2`,`r=${n} thr=${r}${u?``:`+palettePass`}`),f??e},optionTypes:ga,options:_a,defaults:_a,description:`Pink-red glow around highlights — mimics CineStill 800T and other films where light bleeds through a missing anti-halation layer`,requiresGL:!0}),to=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_radius;

vec3 fetch(float jsX, float jsY) {
  float sx = clamp(jsX, 0.0, u_res.x - 1.0);
  float sy = clamp(jsY, 0.0, u_res.y - 1.0);
  return texture(u_source, vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y)).rgb * 255.0;
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  float bestVar = 1e30;
  vec3 bestMean = vec3(0.0);

  int r = u_radius;

  for (int q = 0; q < 4; q++) {
    int qx0 = (q == 0 || q == 2) ? -r : 0;
    int qy0 = (q == 0 || q == 1) ? -r : 0;

    vec3 sum = vec3(0.0);
    vec3 sum2 = vec3(0.0);
    float n = 0.0;
    for (int dy = 0; dy <= 16; dy++) {
      if (dy > r) break;
      for (int dx = 0; dx <= 16; dx++) {
        if (dx > r) break;
        float sx = jsX + float(qx0 + dx);
        float sy = jsY + float(qy0 + dy);
        if (sx < 0.0 || sx >= u_res.x || sy < 0.0 || sy >= u_res.y) continue;
        vec3 c = fetch(sx, sy);
        sum += c;
        sum2 += c * c;
        n += 1.0;
      }
    }

    if (n == 0.0) continue;
    vec3 mean = sum / n;
    vec3 varPerCh = sum2 / n - mean * mean;
    float variance = varPerCh.r + varPerCh.g + varPerCh.b;
    if (variance < bestVar) {
      bestVar = variance;
      bestMean = mean;
    }
  }

  vec3 outRgb = clamp(floor(bestMean + 0.5), 0.0, 255.0);
  fragColor = vec4(outRgb / 255.0, texture(u_source, v_uv).a);
}
`,no=null,ro=(e,t,n,r)=>{let i=F();if(!i)return null;let{gl:o,canvas:s}=i,c=(e=>no||={prog:a(e,to,[`u_source`,`u_res`,`u_radius`])})(o),l=P(o);G(s,t,n);let d=W(o,`kuwahara:source`,t,n);return U(o,d,e),u(o,null,t,n,c.prog,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(c.prog.uniforms.u_source,0),o.uniform2f(c.prog.uniforms.u_res,t,n),o.uniform1i(c.prog.uniforms.u_radius,Math.max(1,Math.min(16,Math.round(r))))},l),B(s,t,n)},io={radius:{type:j,range:[1,16],step:1,default:3,desc:`Filter kernel radius — larger = more painterly`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},ao={radius:io.radius.default,palette:{...io.palette.default,options:{levels:256}}},oo=H({name:`Kuwahara`,func:(e,t=ao)=>{let{radius:n,palette:r}=t,i=e.width,a=e.height,o=ro(e,i,a,n);if(!o)return e;let s=Y(r),c=s?o:d(o,i,a,r);return K(`Kuwahara`,`WebGL2`,`radius=${n}${s?``:`+palettePass`}`),c??e},options:ao,optionTypes:io,defaults:ao,requiresGL:!0}),so={perChannel:{type:J,default:!1,desc:`Equalize each RGB channel independently`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},co={perChannel:so.perChannel.default,palette:{...so.palette.default,options:{levels:256}}},lo=e=>{let t=new Uint8Array(256),n=0,r=-1,i=new Uint32Array(256);for(let t=0;t<256;t+=1)n+=e[t],i[t]=n,r<0&&n>0&&(r=n);let a=n-r;for(let e=0;e<256;e+=1)t[e]=a>0?Math.round((i[e]-r)/a*255):e;return t},uo=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_lut;      // 256×1 RGBA8 CDF (R,G,B channels filled)
uniform int u_perChannel;
uniform float u_levels;

vec3 lutLookup(vec3 v) {
  int ir = int(clamp(floor(v.r * 255.0 + 0.5), 0.0, 255.0));
  int ig = int(clamp(floor(v.g * 255.0 + 0.5), 0.0, 255.0));
  int ib = int(clamp(floor(v.b * 255.0 + 0.5), 0.0, 255.0));
  return vec3(
    texelFetch(u_lut, ivec2(ir, 0), 0).r,
    texelFetch(u_lut, ivec2(ig, 0), 0).g,
    texelFetch(u_lut, ivec2(ib, 0), 0).b
  );
}

float lumaLut(float v) {
  int idx = int(clamp(floor(v * 255.0 + 0.5), 0.0, 255.0));
  return texelFetch(u_lut, ivec2(idx, 0), 0).r;
}

void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 rgb;
  if (u_perChannel == 1) {
    rgb = lutLookup(c.rgb);
  } else {
    float lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    float mapped = lumaLut(lum);
    vec3 scaled = clamp(c.rgb * (mapped / max(lum, 1e-6)), 0.0, 1.0);
    // Black has no color to scale, so near it the lifted value is a gray.
    rgb = mix(vec3(mapped), scaled, clamp(lum * 50.0, 0.0, 1.0));
  }
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, c.a);
}
`,fo=null,po=(e,t)=>{if(t.lutTex)return t.lutTex;let n=e.createTexture();return n?(e.bindTexture(e.TEXTURE_2D,n),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),t.lutTex=n,n):null},mo=H({name:`Histogram equalization`,func:(e,t=co)=>{let{perChannel:n,palette:r}=t,i=e.width,o=e.height,s=e.getContext(`2d`);if(!s)return e;let c=s.getImageData(0,0,i,o).data,l,f,p;if(n){let e=new Uint32Array(256),t=new Uint32Array(256),n=new Uint32Array(256);for(let r=0;r<c.length;r+=4)c[r+3]!==0&&(e[c[r]]+=1,t[c[r+1]]+=1,n[c[r+2]]+=1);l=lo(e),f=lo(t),p=lo(n)}else{let e=new Uint32Array(256);for(let t=0;t<c.length;t+=4){if(c[t+3]===0)continue;let n=Math.round(c[t]*.2126+c[t+1]*.7152+c[t+2]*.0722);e[n]+=1}l=f=p=lo(e)}let m=new Uint8Array(1024);for(let e=0;e<256;e+=1)m[e*4]=l[e],m[e*4+1]=f[e],m[e*4+2]=p[e],m[e*4+3]=255;let h=F();if(!h)return e;let{gl:g,canvas:_}=h,v=(e=>fo||={prog:a(e,uo,[`u_source`,`u_lut`,`u_perChannel`,`u_levels`]),lutTex:null})(g),y=P(g),b=po(g,v);if(!b)return e;G(_,i,o);let x=W(g,`histEq:source`,i,o);U(g,x,e),g.bindTexture(g.TEXTURE_2D,b),g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,!1),g.pixelStorei(g.UNPACK_ALIGNMENT,1),g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,256,1,0,g.RGBA,g.UNSIGNED_BYTE,m),g.pixelStorei(g.UNPACK_ALIGNMENT,4),g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,!0);let S=Y(r);u(g,null,i,o,v.prog,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,x.tex),g.uniform1i(v.prog.uniforms.u_source,0),g.activeTexture(g.TEXTURE1),g.bindTexture(g.TEXTURE_2D,b),g.uniform1i(v.prog.uniforms.u_lut,1),g.uniform1i(v.prog.uniforms.u_perChannel,+!!n);let e=r.options;g.uniform1f(v.prog.uniforms.u_levels,S?e?.levels??256:256)},y);let C=B(_,i,o);if(!C)return e;let w=S?C:d(C,i,o,r);return K(`Histogram equalization`,`WebGL2`,`${n?`perChannel`:`luma`}${S?``:`+palettePass`}`),w??e},options:co,optionTypes:so,defaults:co,requiresGL:!0});hr(()=>{fo=null});var ho=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_k1;
uniform float u_k2;
uniform float u_zoom;
uniform float u_levels;
uniform float u_rFold;   // where the lens folds the picture back on itself

// Newton steps, with a bracket for when one would leave the part before the fold.
float invertRadius(float rDst) {
  float lo = 0.0;
  float hi = u_rFold;
  float r = min(rDst, 0.5 * u_rFold);
  for (int n = 0; n < 12; n++) {
    float r2 = r * r;
    float r4 = r2 * r2;
    float f = r * (1.0 + u_k1 * r2 + u_k2 * r4) - rDst;
    if (abs(f) < 1e-6) break;
    if (f > 0.0) hi = r;
    else lo = r;
    float next = r - f / (1.0 + 3.0 * u_k1 * r2 + 5.0 * u_k2 * r4);
    r = next > lo && next < hi ? next : 0.5 * (lo + hi);
  }
  return r;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float cx = (u_res.x - 1.0) * 0.5;
  float cy = (u_res.y - 1.0) * 0.5;
  float norm = 2.0 / max(u_res.x, u_res.y);

  float dx = (x - cx) * norm / u_zoom;
  float dy = (y - cy) * norm / u_zoom;
  float rDst = sqrt(dx * dx + dy * dy);
  float rSrc = invertRadius(rDst);
  float scale = rDst > 0.0 ? rSrc / rDst : 1.0;
  float sx = cx + dx * scale / norm;
  float sy = cy + dy * scale / norm;

  // Black outside the picture and past the fold, with a smooth edge.
  float inside = clamp(min(min(sx, u_res.x - 1.0 - sx), min(sy, u_res.y - 1.0 - sy)) + 1.0, 0.0, 1.0);
  float f2 = u_rFold * u_rFold;
  float rEnd = u_rFold * (1.0 + u_k1 * f2 + u_k2 * f2 * f2);
  inside *= clamp((rEnd - rDst) / norm * u_zoom + 0.5, 0.0, 1.0);

  vec2 uv = vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y);
  vec4 sampled = mix(vec4(0.0, 0.0, 0.0, 1.0), texture(u_source, uv), inside);
  vec3 rgb = sampled.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, sampled.a);
}
`,go=null,_o=(e,t)=>{let n=5*t,r=3*e,i=r*r-4*n;if(i<0)return 1e3;let a=2/(-r+Math.sqrt(i));return a>0&&Number.isFinite(a)?Math.min(1e3,Math.sqrt(a)):1e3},es=(e,t,n,r,i,o,s)=>{let c=F();if(!c)return null;let{gl:l,canvas:d}=c,f=(e=>go||={prog:a(e,ho,[`u_source`,`u_res`,`u_k1`,`u_k2`,`u_zoom`,`u_levels`,`u_rFold`])})(l),p=P(l);G(d,t,n);let m=W(l,`lensDistortion:source`,t,n);return U(l,m,e),u(l,null,t,n,f.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,m.tex),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MAG_FILTER,l.LINEAR),l.uniform1i(f.prog.uniforms.u_source,0),l.uniform2f(f.prog.uniforms.u_res,t,n),l.uniform1f(f.prog.uniforms.u_k1,r),l.uniform1f(f.prog.uniforms.u_k2,i),l.uniform1f(f.prog.uniforms.u_zoom,o),l.uniform1f(f.prog.uniforms.u_levels,s),l.uniform1f(f.prog.uniforms.u_rFold,_o(r,i))},p),B(d,t,n)},ts={k1:{type:j,range:[-2,2],step:.01,default:.3,desc:`Primary distortion (+pincushion, -barrel)`},k2:{type:j,range:[-1,1],step:.01,default:0,desc:`Secondary radial distortion for fine-tuning edges`},zoom:{type:j,range:[.1,3],step:.01,default:1,desc:`Zoom factor to compensate for distortion cropping`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},ns={k1:ts.k1.default,k2:ts.k2.default,zoom:ts.zoom.default,palette:{...ts.palette.default,options:{levels:256}}},rs=H({name:`Lens distortion`,func:(e,t=ns)=>{let{k1:n,k2:r,zoom:i,palette:a}=t,o=e.width,s=e.height,c=a?.options,l=a?.name===`nearest`,u=es(e,o,s,n,r,i,l?c?.levels??256:256);if(!u)return e;let f=l?u:d(u,o,s,a);return K(`Lens distortion`,`WebGL2`,`k1=${n} k2=${r} zoom=${i}${l?``:`+palettePass`}`),f??e},options:ns,optionTypes:ts,defaults:ns,requiresGL:!0}),is={LAB:`LAB`,RGB:`RGB`},as={k:{type:j,range:[2,32],step:1,default:8,desc:`Number of color clusters`},iterations:{type:j,range:[1,30],step:1,default:10,desc:`Clustering iterations for convergence`},sampleRate:{type:j,range:[1,20],step:1,default:4,desc:`Sample every Nth pixel for speed`},colorSpace:{type:e,options:[{name:`Perceptual CIE Lab`,value:is.LAB,desc:`Groups colors as people see them.`},{name:`Legacy RGB`,value:is.RGB,desc:`Groups by RGB values, as older versions did.`}],default:is.LAB,desc:`Space used for centroid averaging and nearest-cluster distance`},seed:{type:j,range:[0,9999],step:1,default:2718,desc:`Deterministic k-means++ initialization seed`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},os={k:as.k.default,iterations:as.iterations.default,sampleRate:as.sampleRate.default,colorSpace:as.colorSpace.default,seed:as.seed.default,palette:{...as.palette.default,options:{levels:256}}},ss=(e,t)=>(e[0]-t[0])**2+(e[1]-t[1])**2+(e[2]-t[2])**2,cs=(e,t)=>{let n=0,r=1/0;for(let i=0;i<t.length;i+=1){let a=ss(e,t[i]);a<r&&(r=a,n=i)}return n},ls=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},us=(e,t,n,r)=>{if(r===is.RGB)return[e,t,n];let i=C([e,t,n,255]);return[i[0],i[1],i[2]]},ds=(e,t)=>{if(t===is.RGB)return[Math.round(e[0]),Math.round(e[1]),Math.round(e[2])];let n=R([e[0],e[1],e[2],255]);return[n[0],n[1],n[2]]},fs=H({name:`K-means`,func:(e,t=os)=>{let n=Number.isFinite(t.k)?Math.round(Number(t.k)):os.k,r=Number.isFinite(t.iterations)?Math.max(1,Math.min(30,Math.round(Number(t.iterations)))):os.iterations,i=Number.isFinite(t.sampleRate)?Math.max(1,Math.min(20,Math.round(Number(t.sampleRate)))):os.sampleRate,a=String(t.colorSpace)===is.RGB?is.RGB:is.LAB,o=Number.isFinite(t.seed)?Math.round(Number(t.seed)):os.seed,s=t.palette??os.palette,c=V(e,!1),l=e.getContext(`2d`),u=c.getContext(`2d`);if(!l||!u)return e;let d=e.width,f=e.height;if(d<1||f<1)return c;let p=l.getImageData(0,0,d,f).data,m=S(p,d,f,i);m.samples.length===0&&(m=S(p,d,f,1));let{colors:h,weights:g,samples:_,sampleAlphas:v}=m;if(_.length===0)return u.putImageData(new ImageData(new Uint8ClampedArray(p),d,f),0,0),c;let y=new Float64Array(h.length*3);for(let e=0;e<h.length;e+=1){let t=h[e];y.set(us(t>>>16,t>>>8&255,t&255,a),e*3)}let b=e=>[y[e*3],y[e*3+1],y[e*3+2]],x=ls(o),C=new Float64Array(h.length).fill(1),w=()=>{let e=0;for(let t=0;t<_.length;t+=1)e+=C[_[t]]*(v[t]/255);if(!(e>2**-52))return-1;let t=x()*e,n=-1;for(let e=0;e<_.length;e+=1){let r=C[_[e]]*(v[e]/255);if(!(r<=0)&&(n=_[e],(t-=r)<=0))return n}return n},T=[],E=Math.max(1,Math.min(32,n,_.length));for(;T.length<E;){let e=w();if(e<0)break;let t=b(e),n=T.length===0;T.push(t);for(let e=0;e<h.length;e+=1){let r=(y[e*3]-t[0])**2+(y[e*3+1]-t[1])**2+(y[e*3+2]-t[2])**2;(n||r<C[e])&&(C[e]=r)}}let D=T.length,k=Float64Array.from(T.flat()),A=new Float64Array(D*4);for(let e=0;e<r;e+=1){A.fill(0);for(let e=0;e<h.length;e+=1){let t=y[e*3],n=y[e*3+1],r=y[e*3+2],i=0,a=1/0;for(let e=0;e<D;e+=1){let o=t-k[e*3],s=n-k[e*3+1],c=r-k[e*3+2],l=o*o+s*s+c*c;l<a&&(a=l,i=e)}let o=g[e];A[i*4]+=t*o,A[i*4+1]+=n*o,A[i*4+2]+=r*o,A[i*4+3]+=o}let e=!1;for(let t=0;t<D;t+=1){let n=A[t*4+3];if(n<=0)continue;let r=[A[t*4]/n,A[t*4+1]/n,A[t*4+2]/n];ss(r,T[t])>1e-12&&(e=!0),T[t]=r,k.set(r,t*3)}if(!e)break}let j=T.map(e=>{let[t,n,r]=ds(e,a);return[...O(s,[t,n,r,255],s.options)]}),M=t._webglAcceleration===!1?null:N(e,d,f,j,a===is.RGB?`RGB`:`LAB`,T);if(M)return K(`K-means`,`WebGL2`,`k=${D}`),M;let ee=new Int32Array(65536).fill(-1),te=new Uint8Array(65536),ne=(e,t,n)=>{let r=e<<16|t<<8|n,i=Math.imul(r,0x9e3779b1)>>>16;return ee[i]!==r&&(ee[i]=r,te[i]=cs(us(e,t,n,a),T)),te[i]},P=new Uint8ClampedArray(p.length);for(let e=0;e<f;e+=1)for(let t=0;t<d;t+=1){let n=L(t,e,d);if(p[n+3]===0){gn(P,n,p[n],p[n+1],p[n+2],0);continue}let r=j[ne(p[n],p[n+1],p[n+2])];gn(P,n,r[0],r[1],r[2],p[n+3])}return u.putImageData(new ImageData(P,d,f),0,0),c},options:os,optionTypes:as,defaults:os,description:`Seeded alpha-aware k-means color clustering in perceptual Lab or legacy RGB space`}),ps=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2 u_sourceRes;
uniform int u_subsampling;

// The plane has its first row at the top, so that the blocks begin there and any
// cut ones are at the bottom, as in a JPEG.
vec4 sourceAt(ivec2 p) {
  p = clamp(p, ivec2(0), ivec2(u_sourceRes) - ivec2(1));
  return texelFetch(u_source, ivec2(p.x, int(u_sourceRes.y) - 1 - p.y), 0);
}

vec3 ycbcr(vec3 rgb01) {
  vec3 rgb = rgb01 * 255.0;
  float Y  = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
  float Cb = 128.0 - 0.168736 * rgb.r - 0.331264 * rgb.g + 0.5 * rgb.b;
  float Cr = 128.0 + 0.5 * rgb.r - 0.418688 * rgb.g - 0.081312 * rgb.b;
  return vec3(Y, Cb, Cr);
}

void main() {
  ivec2 p = ivec2(floor(gl_FragCoord.xy));
  vec4 s = sourceAt(p);
  vec3 current = ycbcr(s.a > 0.0 ? s.rgb : vec3(0.0));
  if (u_subsampling == 0) { fragColor = vec4(current, s.a); return; }
  ivec2 origin = ivec2((p.x / 2) * 2, u_subsampling == 2 ? (p.y / 2) * 2 : p.y);
  vec2 chroma = vec2(0.0);
  int count = u_subsampling == 2 ? 4 : 2;
  for (int dy = 0; dy < 2; dy++) {
    if (u_subsampling == 1 && dy == 1) break;
    for (int dx = 0; dx < 2; dx++) {
      vec4 sampleValue = sourceAt(origin + ivec2(dx, dy));
      chroma += ycbcr(sampleValue.a > 0.0 ? sampleValue.rgb : vec3(0.0)).gb;
    }
  }
  fragColor = vec4(current.r, chroma / float(count), s.a);
}
`,ms=`
float inv_sqrt2 = 0.7071067811865475;
float dctBasis(int u, int x) {
  // 0.5 * au * cos((2x+1)*u*PI/16), au = 1/sqrt(2) when u=0, else 1.
  float au = u == 0 ? inv_sqrt2 : 1.0;
  return 0.5 * au * cos((float(2 * x + 1) * float(u) * 3.14159265) / 16.0);
}
`,hs=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
${ms}

void main() {
  vec2 px = v_uv * u_res;
  int xo = int(floor(px.x));
  int yo = int(floor(px.y));
  int bx = xo / 8;
  int u  = xo - bx * 8;
  vec3 sum = vec3(0.0);
  for (int x = 0; x < 8; x++) {
    int sx = bx * 8 + x;
    if (sx >= int(u_res.x)) break;
    vec4 s = texelFetch(u_input, ivec2(sx, yo), 0);
    // The DCT convention subtracts 128 before transform.
    sum += (s.rgb - vec3(128.0)) * dctBasis(u, x);
  }
  fragColor = vec4(sum, 1.0);
}
`,gs=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
${ms}

void main() {
  vec2 px = v_uv * u_res;
  int xo = int(floor(px.x));
  int yo = int(floor(px.y));
  int by = yo / 8;
  int v  = yo - by * 8;
  vec3 sum = vec3(0.0);
  for (int y = 0; y < 8; y++) {
    int sy = by * 8 + y;
    if (sy >= int(u_res.y)) break;
    sum += texelFetch(u_input, ivec2(xo, sy), 0).rgb * dctBasis(v, y);
  }
  fragColor = vec4(sum, 1.0);
}
`,_s=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
uniform float u_qLumaScale;
uniform float u_qChromaScale;
uniform float u_gridJitter;
uniform float u_corruptBurstChance;
uniform float u_frameSeed;

float lumaQ(int u, int v) {
  // Hard-coded 8×8 standard luma table, indexed by (v, u).
  if (v == 0) { return u == 0 ? 16.0 : u == 1 ? 11.0 : u == 2 ? 10.0 : u == 3 ? 16.0 : u == 4 ? 24.0 : u == 5 ? 40.0 : u == 6 ? 51.0 : 61.0; }
  if (v == 1) { return u == 0 ? 12.0 : u == 1 ? 12.0 : u == 2 ? 14.0 : u == 3 ? 19.0 : u == 4 ? 26.0 : u == 5 ? 58.0 : u == 6 ? 60.0 : 55.0; }
  if (v == 2) { return u == 0 ? 14.0 : u == 1 ? 13.0 : u == 2 ? 16.0 : u == 3 ? 24.0 : u == 4 ? 40.0 : u == 5 ? 57.0 : u == 6 ? 69.0 : 56.0; }
  if (v == 3) { return u == 0 ? 14.0 : u == 1 ? 17.0 : u == 2 ? 22.0 : u == 3 ? 29.0 : u == 4 ? 51.0 : u == 5 ? 87.0 : u == 6 ? 80.0 : 62.0; }
  if (v == 4) { return u == 0 ? 18.0 : u == 1 ? 22.0 : u == 2 ? 37.0 : u == 3 ? 56.0 : u == 4 ? 68.0 : u == 5 ? 109.0: u == 6 ? 103.0: 77.0; }
  if (v == 5) { return u == 0 ? 24.0 : u == 1 ? 35.0 : u == 2 ? 55.0 : u == 3 ? 64.0 : u == 4 ? 81.0 : u == 5 ? 104.0: u == 6 ? 113.0: 92.0; }
  if (v == 6) { return u == 0 ? 49.0 : u == 1 ? 64.0 : u == 2 ? 78.0 : u == 3 ? 87.0 : u == 4 ? 103.0: u == 5 ? 121.0: u == 6 ? 120.0: 101.0; }
               return u == 0 ? 72.0 : u == 1 ? 92.0 : u == 2 ? 95.0 : u == 3 ? 98.0 : u == 4 ? 112.0: u == 5 ? 100.0: u == 6 ? 103.0: 99.0;
}
float chromaQ(int u, int v) {
  if (v == 0) { return u == 0 ? 17.0 : u == 1 ? 18.0 : u == 2 ? 24.0 : u == 3 ? 47.0 : 99.0; }
  if (v == 1) { return u == 0 ? 18.0 : u == 1 ? 21.0 : u == 2 ? 26.0 : u == 3 ? 66.0 : 99.0; }
  if (v == 2) { return u == 0 ? 24.0 : u == 1 ? 26.0 : u == 2 ? 56.0 : 99.0; }
  if (v == 3) { return u == 0 ? 47.0 : u == 1 ? 66.0 : 99.0; }
  return 99.0;
}


float hash1(vec2 p, float seed) {
  return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453);
}

void main() {
  vec2 px = v_uv * u_res;
  int xo = int(floor(px.x));
  int yo = int(floor(px.y));
  int bx = xo / 8;
  int by = yo / 8;
  int u  = xo - bx * 8;
  int v  = yo - by * 8;
  int i  = v * 8 + u;

  // Per-block pseudo-random burst/jitter. Matches the JS behaviour
  // qualitatively; doesn't share the mulberry32 sequence.
  vec2 blockId = vec2(bx, by);
  float r1 = hash1(blockId, u_frameSeed);
  float burst = r1 < u_corruptBurstChance
    ? 1.8 + hash1(blockId + vec2(13.0, 7.0), u_frameSeed) * 4.5
    : 1.0;
  float r2 = hash1(blockId + vec2(31.0, 17.0), u_frameSeed);
  float jitter = clamp(1.0 + (r2 - 0.5) * 2.0 * u_gridJitter, 0.25, 3.0);

  float highFreqPenalty = (i > 10 && burst > 1.0) ? 1.0 + (burst - 1.0) * 0.3 : 1.0;
  float ql = lumaQ(u, v)   * u_qLumaScale   * burst * jitter * highFreqPenalty;
  float qc = chromaQ(u, v) * u_qChromaScale * burst * jitter * highFreqPenalty;
  ql = max(1.0, ql);
  qc = max(1.0, qc);

  vec3 coef = texelFetch(u_input, ivec2(xo, yo), 0).rgb;
  vec3 q = vec3(ql, qc, qc);
  coef = floor(coef / q + 0.5) * q;

  // High-frequency dropout: probabilistic zero-out for burst > 3.
  if (i > 14 && burst > 3.0) {
    float drop = hash1(vec2(xo, yo), u_frameSeed + 97.0);
    if (drop < 0.15) coef = vec3(0.0);
  }

  fragColor = vec4(coef, 1.0);
}
`,ec=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
${ms}

void main() {
  vec2 px = v_uv * u_res;
  int xo = int(floor(px.x));
  int yo = int(floor(px.y));
  int by = yo / 8;
  int y  = yo - by * 8;
  vec3 sum = vec3(0.0);
  for (int v = 0; v < 8; v++) {
    int sy = by * 8 + v;
    if (sy >= int(u_res.y)) break;
    sum += dctBasis(v, y) * texelFetch(u_input, ivec2(xo, sy), 0).rgb;
  }
  fragColor = vec4(sum, 1.0);
}
`,tc=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
${ms}

void main() {
  vec2 px = v_uv * u_res;
  int xo = int(floor(px.x));
  int yo = int(floor(px.y));
  int bx = xo / 8;
  int x  = xo - bx * 8;
  vec3 sum = vec3(0.0);
  for (int u = 0; u < 8; u++) {
    int sx = bx * 8 + u;
    if (sx >= int(u_res.x)) break;
    sum += texelFetch(u_input, ivec2(sx, yo), 0).rgb * dctBasis(u, x);
  }
  // Undo the 128-offset we applied at DCT time; clamp to valid YCbCr range.
  fragColor = vec4(clamp(sum + vec3(128.0), 0.0, 255.0), 1.0);
}
`,nc=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_plane;   // reconstructed YCbCr in RGB channels
uniform sampler2D u_source;  // original source (for alpha passthrough)
uniform vec2  u_res;
uniform float u_deblock;
uniform float u_ringing;
uniform float u_mosquito;
uniform float u_mosquitoSeed;
uniform int   u_preserveAlpha;

float hash1(vec2 p, float seed) {
  return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453);
}

vec3 sampleP(int x, int y) {
  x = clamp(x, 0, int(u_res.x) - 1);
  y = clamp(y, 0, int(u_res.y) - 1);
  return texelFetch(u_plane, ivec2(x, y), 0).rgb;
}

void main() {
  vec2 px = v_uv * u_res;
  int xo = int(floor(px.x));
  int yo = int(u_res.y) - 1 - int(floor(px.y));

  vec3 c = sampleP(xo, yo);

  // Deblock — soften seams at 8-pixel boundaries when |a-b| < 48.
  // Y uses full deblock strength, Cb/Cr use 0.8×.
  if (u_deblock > 0.0) {
    vec3 blend = vec3(u_deblock, u_deblock * 0.8, u_deblock * 0.8) * 0.5;
    // Horizontal seam — pixel is either just-after (xo%8==0) or just-before.
    int mod8x = xo - (xo / 8) * 8;
    if (mod8x == 0 && xo > 0) {
      vec3 other = sampleP(xo - 1, yo);
      vec3 diff = abs(c - other);
      vec3 mask = step(diff, vec3(48.0));
      vec3 mid = (c + other) * 0.5;
      c = mix(c, c + (mid - c) * blend, mask);
    } else if (mod8x == 7 && xo < int(u_res.x) - 1) {
      vec3 other = sampleP(xo + 1, yo);
      vec3 diff = abs(c - other);
      vec3 mask = step(diff, vec3(48.0));
      vec3 mid = (c + other) * 0.5;
      c = mix(c, c + (mid - c) * blend, mask);
    }
    int mod8y = yo - (yo / 8) * 8;
    if (mod8y == 0 && yo > 0) {
      vec3 other = sampleP(xo, yo - 1);
      vec3 diff = abs(c - other);
      vec3 mask = step(diff, vec3(48.0));
      vec3 mid = (c + other) * 0.5;
      c = mix(c, c + (mid - c) * blend, mask);
    } else if (mod8y == 7 && yo < int(u_res.y) - 1) {
      vec3 other = sampleP(xo, yo + 1);
      vec3 diff = abs(c - other);
      vec3 mask = step(diff, vec3(48.0));
      vec3 mid = (c + other) * 0.5;
      c = mix(c, c + (mid - c) * blend, mask);
    }
  }

  // Ringing — Y-channel Laplacian sharpen.
  if (u_ringing > 0.0 && xo > 0 && yo > 0 && xo < int(u_res.x) - 1 && yo < int(u_res.y) - 1) {
    float yy = c.r;
    float lap = sampleP(xo - 1, yo).r + sampleP(xo + 1, yo).r
              + sampleP(xo, yo - 1).r + sampleP(xo, yo + 1).r - 4.0 * yy;
    c.r = clamp(yy - lap * u_ringing * 0.35, 0.0, 255.0);
  }

  // Mosquito — edge-gated luma/chroma noise.
  if (u_mosquito > 0.0 && xo > 0 && yo > 0 && xo < int(u_res.x) - 1 && yo < int(u_res.y) - 1) {
    float yy = c.r;
    float g = abs(yy - sampleP(xo + 1, yo).r) + abs(yy - sampleP(xo, yo + 1).r);
    if (g > 30.0) {
      float n = (hash1(vec2(xo, yo), u_mosquitoSeed) - 0.5) * u_mosquito * 20.0;
      c.r = clamp(c.r + n, 0.0, 255.0);
      c.g = clamp(c.g + n * 0.8, 0.0, 255.0);
      c.b = clamp(c.b - n * 0.6, 0.0, 255.0);
    }
  }

  // YCbCr → RGB.
  float yv = c.r;
  float cb = c.g - 128.0;
  float cr = c.b - 128.0;
  float r = clamp(yv + 1.402 * cr, 0.0, 255.0);
  float gCh = clamp(yv - 0.344136 * cb - 0.714136 * cr, 0.0, 255.0);
  float b = clamp(yv + 1.772 * cb, 0.0, 255.0);

  float a = u_preserveAlpha == 1 ? texture(u_source, v_uv).a : 1.0;
  fragColor = vec4(r / 255.0, gCh / 255.0, b / 255.0, a);
}
`,rc=null,ic=null,ac=`__jpegFloat:`,oc=(e,t,n,r)=>{let i=`${ac}${t}`,a=e[i];if(a&&a.w===n&&a.h===r)return a;a&&(delete e[i],e.deleteTexture(a.tex),e.deleteFramebuffer(a.fbo));let o=e.createTexture(),s=e.createFramebuffer(),c=()=>{o&&e.deleteTexture(o),s&&e.deleteFramebuffer(s)};if(!o||!s)return c(),null;try{if(e.bindTexture(e.TEXTURE_2D,o),e.texImage2D(e.TEXTURE_2D,0,e.RGBA32F,n,r,0,e.RGBA,e.FLOAT,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,s),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,o,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)return c(),null;let t={tex:o,fbo:s,w:n,h:r};return e[i]=t,t}catch{return c(),null}},sc=e=>{let t=0;for(let n of Object.keys(e)){if(!n.startsWith(ac))continue;let r=e[n];delete e[n],r&&(e.deleteTexture(r.tex),e.deleteFramebuffer(r.fbo),t+=1)}return t},cc=()=>{let e=p();return e?sc(e.gl):0},lc=(e,t,n,r,i,o,s,c,l,d,f,p,m)=>{let h=F();if(!h)return null;let{gl:g,canvas:_}=h;if(!(e=>ic===null?ic=!!e.getExtension(`EXT_color_buffer_float`):ic)(g))return null;let v=(e=>rc||={toYcbcr:a(e,ps,[`u_source`,`u_sourceRes`,`u_subsampling`]),dctRow:a(e,hs,[`u_input`,`u_res`]),dctCol:a(e,gs,[`u_input`,`u_res`]),quant:a(e,_s,[`u_input`,`u_res`,`u_qLumaScale`,`u_qChromaScale`,`u_gridJitter`,`u_corruptBurstChance`,`u_frameSeed`]),idctCol:a(e,ec,[`u_input`,`u_res`]),idctRow:a(e,tc,[`u_input`,`u_res`]),composite:a(e,nc,[`u_plane`,`u_source`,`u_res`,`u_deblock`,`u_ringing`,`u_mosquito`,`u_mosquitoSeed`,`u_preserveAlpha`])})(g),y=P(g);G(_,t,n);let b=W(g,`jpegArtifact:source`,t,n);U(g,b,e);let x=Math.ceil(t/8)*8,S=Math.ceil(n/8)*8,C=oc(g,`ping`,x,S),w=oc(g,`pong`,x,S);if(!C||!w)return null;let T=e=>({tex:e.tex,fbo:e.fbo,w:x,h:S});return u(g,T(C),x,S,v.toYcbcr,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,b.tex),g.uniform1i(v.toYcbcr.uniforms.u_source,0),g.uniform2f(v.toYcbcr.uniforms.u_sourceRes,t,n),g.uniform1i(v.toYcbcr.uniforms.u_subsampling,o===`444`?0:o===`422`?1:2)},y),u(g,T(w),x,S,v.dctRow,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,C.tex),g.uniform1i(v.dctRow.uniforms.u_input,0),g.uniform2f(v.dctRow.uniforms.u_res,x,S)},y),u(g,T(C),x,S,v.dctCol,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,w.tex),g.uniform1i(v.dctCol.uniforms.u_input,0),g.uniform2f(v.dctCol.uniforms.u_res,x,S)},y),u(g,T(w),x,S,v.quant,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,C.tex),g.uniform1i(v.quant.uniforms.u_input,0),g.uniform2f(v.quant.uniforms.u_res,x,S),g.uniform1f(v.quant.uniforms.u_qLumaScale,r),g.uniform1f(v.quant.uniforms.u_qChromaScale,i),g.uniform1f(v.quant.uniforms.u_gridJitter,s),g.uniform1f(v.quant.uniforms.u_corruptBurstChance,c),g.uniform1f(v.quant.uniforms.u_frameSeed,p)},y),u(g,T(C),x,S,v.idctCol,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,w.tex),g.uniform1i(v.idctCol.uniforms.u_input,0),g.uniform2f(v.idctCol.uniforms.u_res,x,S)},y),u(g,T(w),x,S,v.idctRow,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,C.tex),g.uniform1i(v.idctRow.uniforms.u_input,0),g.uniform2f(v.idctRow.uniforms.u_res,x,S)},y),u(g,null,t,n,v.composite,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,w.tex),g.uniform1i(v.composite.uniforms.u_plane,0),g.activeTexture(g.TEXTURE1),g.bindTexture(g.TEXTURE_2D,b.tex),g.uniform1i(v.composite.uniforms.u_source,1),g.uniform2f(v.composite.uniforms.u_res,t,n),g.uniform1f(v.composite.uniforms.u_deblock,l),g.uniform1f(v.composite.uniforms.u_ringing,d),g.uniform1f(v.composite.uniforms.u_mosquito,f),g.uniform1f(v.composite.uniforms.u_mosquitoSeed,p+1),g.uniform1i(v.composite.uniforms.u_preserveAlpha,+!!m)},y),B(_,t,n)};hr(()=>{ic=null;let e=p()?.gl;if(e)for(let t of Object.keys(e))t.startsWith(ac)&&delete e[t]});var uc=e=>{let t=Math.max(1,Math.min(100,Math.round(e))),n=t<50?5e3/t:200-t*2;return Math.max(.01,n/100)},dc=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},fc=e=>typeof e==`object`&&!!e,pc={qualityLuma:{type:j,range:[1,100],step:1,default:28,desc:`Luma quantization quality — lower values produce harsher block loss`},qualityChroma:{type:j,range:[1,100],step:1,default:16,desc:`Chroma quantization quality — lower values cause color bleed and smearing`},subsampling:{type:e,default:`420`,options:[{name:`4:4:4 (none)`,value:`444`,desc:`Full color detail.`},{name:`4:2:2`,value:`422`,desc:`Half the color detail across.`},{name:`4:2:0`,value:`420`,desc:`Half the color detail both ways. The most common.`}],desc:`Chroma resolution: full, half-horizontal, or half-horizontal-and-vertical`},blockSize:{type:j,range:[8,64],step:8,default:16,desc:`Macroblock size controlling burst grouping and temporal hold regions`},ringing:{type:j,range:[0,1],step:.01,default:.25,desc:`Sharpened edge overshoot around blocks (ringing)`},mosquito:{type:j,range:[0,1],step:.01,default:.2,desc:`Edge-adjacent chroma/luma noise similar to mosquito artifacts`},gridJitter:{type:j,range:[0,1],step:.01,default:.15,desc:`Per-macroblock quantization jitter for unstable decode grid`},corruptBurstChance:{type:j,range:[0,1],step:.01,default:.12,desc:`Probability that a macroblock enters severe corruption`},deblock:{type:j,range:[0,1],step:.01,default:.08,desc:`Post-pass seam softening across 8x8 boundaries`},temporalHold:{type:j,range:[0,1],step:.01,default:.1,desc:`Hold previous corrupted macroblocks between keyframes (P-frame smear)`},keyframeInterval:{type:j,range:[1,60],step:1,default:12,desc:`Every Nth frame refreshes all macroblocks from current input`},preserveAlpha:{type:J,default:!0,desc:`Preserve source alpha channel`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},X={qualityLuma:pc.qualityLuma.default,qualityChroma:pc.qualityChroma.default,subsampling:pc.subsampling.default,blockSize:pc.blockSize.default,ringing:pc.ringing.default,mosquito:pc.mosquito.default,gridJitter:pc.gridJitter.default,corruptBurstChance:pc.corruptBurstChance.default,deblock:pc.deblock.default,temporalHold:pc.temporalHold.default,keyframeInterval:pc.keyframeInterval.default,preserveAlpha:pc.preserveAlpha.default,palette:{...pc.palette.default,options:{levels:256}}},mc=(e,t=X)=>{let n=fc(t.palette)?t.palette:X.palette,r=fc(n.options)?n.options:X.palette.options,i={...X,...t,palette:n},a={...X.palette,...n,options:{...X.palette?.options||{},...r}},s=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},c=t.quality===void 0?null:s(t.quality,X.qualityLuma,1,100),l=s(t.qualityLuma??c,X.qualityLuma,1,100),u=s(t.qualityChroma??c,X.qualityChroma,1,100),d=i.subsampling===`444`||i.subsampling===`422`?i.subsampling:`420`,f=Math.max(8,Math.round(s(i.blockSize,X.blockSize,8,64)/8)*8),p=s(i.ringing,X.ringing,0,1),m=s(i.mosquito,X.mosquito,0,1),h=s(i.gridJitter,X.gridJitter,0,1),g=s(i.corruptBurstChance,X.corruptBurstChance,0,1),_=s(i.deblock,X.deblock,0,1),y=s(i.temporalHold,X.temporalHold,0,1),b=Math.max(1,Math.round(s(i.keyframeInterval,X.keyframeInterval,1,60))),x=i.preserveAlpha!==!1,S=t._prevOutput instanceof Uint8ClampedArray?t._prevOutput:null,C=Number.isFinite(t._frameIndex)?Number(t._frameIndex):0,w=e.width,T=e.height,E=(y??0)>0,D=lc(e,w,T,uc(l),uc(u),d,h,g,_,p,m,C,x);if(!D)return null;let O=!1;try{let e=D.getContext(`2d`,{willReadFrequently:!0}),t=!1,n=!1;if(e){let r=!Y(a),i=E&&S&&S.length===w*T*4;if(r||i){let o=e.getImageData(0,0,w,T).data;if(r&&(v(o,o,w,T,a,!0),t=!0),i&&C%b!==0){let e=dc(C*10007+17);for(let t=0;t<T;t+=f){let n=Math.min(T,t+f);for(let r=0;r<w;r+=f){if(e()>=(y??0))continue;let i=Math.min(w,r+f);for(let e=t;e<n;e++){let t=(e*w+r)*4;for(let e=r;e<i;e++,t+=4)o[t]=S[t]??0,o[t+1]=S[t+1]??0,o[t+2]=S[t+2]??0}}}n=!0}e.putImageData(new ImageData(o,w,T),0,0)}}let r=` sub=${d}`;return K(`JPEG Artifact`,`WebGL2`,`qL=${l} qC=${u} block=${f}${r}${t?`+palettePass`:``}${n?`+hold`:``}`),O=!0,D}finally{O||o(D)}},hc=(e,t=X)=>mc(e,t)??E(e.width,e.height),gc=H({history:{prevOutput:!0},name:`JPEG Artifact`,func:(e,t=X)=>hc(e,t),optionTypes:pc,options:X,defaults:X,requiresGL:!0,description:`Codec-style JPEG degradation with DCT quantization, chroma subsampling, and optional temporal hold corruption`,temporal:!0}),_c=(e,t)=>e[t]??0,el=Symbol(`mavica-jpeg-codec-unavailable`),tl=`FINE`,nl=`STANDARD`,rl=`FIELD`,il=`FRAME`,al=`AUTO`,ol=`SOFT_PORTRAIT`,sl=`SPORTS`,cl=`BEACH_SKI`,ll=`SUNSET_MOON`,ul=`LANDSCAPE`,dl=`NONE`,fl=`PASTEL`,pl=`NEG_ART`,ml=`SEPIA`,hl=`BW`,gl=`AUTO`,_l=`DAYLIGHT`,eu=`TUNGSTEN`,tu=`FLUORESCENT`,nu=640,ru=480,iu={captureMode:{type:e,options:[{name:`Field (single interlaced field)`,value:rl},{name:`Frame (combine two fields)`,value:il}],default:rl,desc:`Field uses one interlaced field resampled to full height; Frame combines two fields and can show combing`},quality:{type:e,options:[{name:`Fine (~72–96 KB/frame)`,value:tl},{name:`Standard (~36–48 KB/frame)`,value:nl}],default:nl,desc:`JPEG compression quality preset with floppy-era file-size bias`},sceneMode:{type:e,options:[{name:`Auto`,value:al},{name:`Soft Portrait`,value:ol},{name:`Sports Lesson`,value:sl},{name:`Beach & Ski`,value:cl},{name:`Sunset & Moon`,value:ll},{name:`Landscape`,value:ul}],default:al,desc:`FD7 Program AE presets affecting tone, color, and clarity bias`},pictureEffect:{type:e,options:[{name:`Off`,value:dl},{name:`Pastel`,value:fl},{name:`Neg.Art`,value:pl},{name:`Sepia`,value:ml},{name:`B&W`,value:hl}],default:dl,desc:`FD7 Picture Effect processing in DSP`},lighting:{type:e,options:[{name:`Auto WB (default)`,value:gl},{name:`Daylight (warm bias)`,value:_l},{name:`Tungsten (strong warm cast)`,value:eu},{name:`Fluorescent (green cast)`,value:tu}],default:gl,desc:`Auto white balance (default) or period-accurate lighting overrides`},flash:{type:J,default:!1,desc:`Simulate built-in flash; frame mode falls back to field capture when flash fires`},flashPower:{type:j,range:[0,2],step:.05,default:1,desc:`Built-in flash output strength`},flashFalloff:{type:j,range:[.8,3],step:.05,default:1.55,desc:`How quickly flash illumination falls off with distance`},flashOffsetX:{type:j,range:[-1,1],step:.01,default:0,desc:`Horizontal flash aim offset (for off-center framing)`},flashOffsetY:{type:j,range:[-1,1],step:.01,default:-.08,desc:`Vertical flash aim offset (slightly above center feels more camera-like)`},smear:{type:J,default:!1,desc:`CCD smear artifact on bright highlights`},nativeVgaOutput:{type:J,label:`Native resolution ceiling`,default:!1,desc:`Limit output to the sensor working size, up to 640×480, instead of rescaling it to a larger input canvas`},frameJitter:{type:e,options:[{name:`Off`,value:`0`},{name:`Low`,value:`1`},{name:`Medium`,value:`2`},{name:`High`,value:`3`}],default:`2`,desc:`In frame mode, odd-field offset strength (camera/subject motion between fields)`}},au={captureMode:iu.captureMode.default,quality:iu.quality.default,sceneMode:iu.sceneMode.default,pictureEffect:iu.pictureEffect.default,lighting:iu.lighting.default,flash:iu.flash.default,flashPower:iu.flashPower.default,flashFalloff:iu.flashFalloff.default,flashOffsetX:iu.flashOffsetX.default,flashOffsetY:iu.flashOffsetY.default,smear:iu.smear.default,nativeVgaOutput:iu.nativeVgaOutput.default,frameJitter:iu.frameJitter.default},ou={[gl]:[1,1,1],[_l]:[1.03,1,.9],[eu]:[1.1,.97,.72],[tu]:[.96,1.06,.92]},su={[tl]:{qualityLuma:52,qualityChroma:44,subsampling:`422`,blockSize:16,ringing:.1,mosquito:.04,gridJitter:.03,corruptBurstChance:.01,deblock:.22,temporalHold:0,keyframeInterval:1,preserveAlpha:!0},[nl]:{qualityLuma:38,qualityChroma:26,subsampling:`420`,blockSize:16,ringing:.18,mosquito:.1,gridJitter:.08,corruptBurstChance:.05,deblock:.15,temporalHold:0,keyframeInterval:1,preserveAlpha:!0}},cu={[tl]:{rb:8,g:6},[nl]:{rb:11,g:8}},lu=e=>{let t=0,n=0,r=0,i=0;for(let a=0;a<e.length;a+=4){let o=_c(e,a+3)/255;t+=_c(e,a)*o,n+=_c(e,a+1)*o,r+=_c(e,a+2)*o,i+=o}if(i<=1e-6)return ou[gl];let a=t/i,o=n/i,s=r/i,c=(a+o+s)/3;return[un(.88,1.16,c/Math.max(1,a))*1.015,un(.88,1.16,c/Math.max(1,o))*1.005,un(.88,1.16,c/Math.max(1,s))*.975]},uu=(e,t,n)=>{let r=Math.max(1,Math.floor(Math.min(t,n)/120)),i=0,a=0,o=0,s=0;for(let a=0;a<n-r;a+=r)for(let n=0;n<t-r;n+=r){let c=L(n,a,t),l=L(n+r,a,t),u=L(n,a+r,t),d=.299*_c(e,c)+.587*_c(e,c+1)+.114*_c(e,c+2),f=.299*_c(e,l)+.587*_c(e,l+1)+.114*_c(e,l+2),p=.299*_c(e,u)+.587*_c(e,u+1)+.114*_c(e,u+2);s+=d,i+=Math.abs(d-f)+Math.abs(d-p),o+=1}let c=s/Math.max(1,o);for(let i=0;i<n;i+=r)for(let n=0;n<t;n+=r){let r=L(n,i,t),o=.299*_c(e,r)+.587*_c(e,r+1)+.114*_c(e,r+2)-c;a+=o*o}let l=un(0,1,i/Math.max(1,o)/80),u=un(0,1,Math.sqrt(a/Math.max(1,o))/70);return un(0,1,l*.65+u*.35)},du=(e,t,n)=>{let r=su[e]||su[tl],i=un(0,1,t),a=e===nl?10:7,o=e===nl?14:9,s={...X,...r,qualityLuma:un(8,95,r.qualityLuma-a*i),qualityChroma:un(6,95,r.qualityChroma-o*i),mosquito:un(0,1,r.mosquito+.08*i),ringing:un(0,1,r.ringing+.06*i)};return n&&(s.qualityLuma=un(8,95,s.qualityLuma+2),s.qualityChroma=un(6,95,s.qualityChroma+1),s.mosquito=un(0,1,s.mosquito-.03)),s},fu=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform vec3  u_awb;          // (rMul, gMul, bMul)
uniform int   u_fluorescent;  // 1 = add green flutter noise
uniform float u_seed;

uniform int   u_flash;
uniform float u_flashPower;
uniform float u_flashFalloff;
uniform vec2  u_flashCenter;  // pixel coords
uniform float u_flashMaxR;

uniform int   u_sceneMode;    // 0 AUTO, 1 SOFT_PORTRAIT, 2 SPORTS, 3 BEACH_SKI, 4 SUNSET_MOON, 5 LANDSCAPE
uniform int   u_fx;           // 0 NONE, 1 PASTEL, 2 NEG_ART, 3 SEPIA, 4 BW

float hash2(vec2 p, float s) {
  p = fract(p * vec2(443.897, 441.423) + s);
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

vec4 samplePx(float sx, float sy) {
  float cx = clamp(floor(sx), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy), 0.0, u_res.y - 1.0);
  vec2 uv = vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y);
  vec4 sampleValue = texture(u_source, uv);
  return vec4(sampleValue.rgb * 255.0, sampleValue.a);
}

vec3 processCameraColor(vec3 c, float x, float y) {
  // AWB
  c *= u_awb;
  if (u_fluorescent == 1) {
    c.g += (hash2(vec2(x, y), u_seed + 7.0) - 0.5) * 8.0;
  }

  // Mild saturation (×1.06 around channel mean)
  float grey = (c.r + c.g + c.b) / 3.0;
  c = grey + (c - vec3(grey)) * 1.06;

  // Flash illumination
  if (u_flash == 1) {
    float dx = x - u_flashCenter.x;
    float dy = y - u_flashCenter.y;
    float dist = sqrt(dx * dx + dy * dy) / u_flashMaxR;
    float radial = clamp(1.0 - dist, 0.0, 1.0);
    float illum = u_flashPower * pow(radial, u_flashFalloff);
    float baseGain = 0.74 + illum * 1.35;
    c.r = c.r * baseGain * 1.02;
    c.g = c.g * baseGain;
    c.b = c.b * baseGain * 0.98;
    float lum = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
    float spec = pow(clamp((lum - 120.0) / 135.0, 0.0, 1.0), 2.0) * illum * 125.0;
    c.r += spec;
    c.g += spec;
    c.b += spec * 0.95;
  }

  // Scene mode
  if (u_sceneMode != 0) {
    float lum = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
    if (u_sceneMode == 1) {              // SOFT_PORTRAIT
      c.r = c.r * 1.04 + 6.0;
      c.g = c.g * 1.01 + 3.0;
      c.b = c.b * 0.98 + 1.0;
      float t = lum / 255.0;
      float lift = (0.18 - abs(t - 0.5)) * 24.0;
      c += vec3(lift);
    } else if (u_sceneMode == 2) {       // SPORTS
      c = (c - vec3(128.0)) * 1.08 + vec3(128.0);
    } else if (u_sceneMode == 3) {       // BEACH_SKI
      float hp = lum > 210.0 ? 0.86 : 1.04;
      c.r = c.r * hp * 0.98;
      c.g = c.g * hp * 1.01;
      c.b = c.b * hp * 1.08;
    } else if (u_sceneMode == 4) {       // SUNSET_MOON
      c.r = c.r * 1.12 + 6.0;
      c.g = c.g * 0.98;
      c.b = c.b * 0.86;
      if (lum < 70.0) { c.r += 4.0; c.g += 2.0; }
    } else if (u_sceneMode == 5) {       // LANDSCAPE
      c = (c - vec3(128.0)) * 1.12 + vec3(128.0);
      c.g *= 1.06;
    }
  }

  // Picture effect
  if (u_fx == 1) {                       // PASTEL
    float lum = (c.r + c.g + c.b) / 3.0;
    vec3 boosted = vec3(lum) + (c - vec3(lum)) * 1.18;
    c = floor(boosted / 18.0 + 0.5) * 18.0;
  } else if (u_fx == 2) {                // NEG_ART
    c = vec3(255.0) - c;
  } else if (u_fx == 3) {                // SEPIA
    c = mat3(
      0.393, 0.349, 0.272,
      0.769, 0.686, 0.534,
      0.189, 0.168, 0.131
    ) * c;
  } else if (u_fx == 4) {                // BW
    float y2 = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
    c = vec3(y2);
  }

  // Soul tone: toe/shoulder
  for (int k = 0; k < 3; k++) {
    float v = c[k] / 255.0;
    float toe = v < 0.08 ? v * 0.65 + 0.02 : v;
    float shoulder = toe > 0.78 ? 0.78 + (toe - 0.78) * 0.58 : toe;
    c[k] = clamp(shoulder * 255.0, 0.0, 255.0);
  }

  return c;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec4 self = samplePx(x, y);
  vec4 shifted = samplePx(x - 1.0, y);

  // Finish the per-pixel camera pipeline before the first neighbourhood
  // operation. Chroma delay then converts the signal to coverage-weighted
  // RGB, preventing nearly transparent colour from entering later field and
  // JPEG samples at full strength.
  vec3 selfColor = processCameraColor(self.rgb, x, y);
  vec3 shiftedColor = processCameraColor(shifted.rgb, x - 1.0, y);
  float chromaCoverage = min(shifted.a, self.a);
  vec3 c = vec3(
    shiftedColor.r * chromaCoverage,
    selfColor.g * self.a,
    shiftedColor.b * chromaCoverage
  );
  fragColor = vec4(c / 255.0, self.a);
}
`,pu=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_res;
uniform int   u_captureField;   // 1 = FIELD mode, 0 = FRAME mode
uniform float u_jitter;         // frame-mode jitter strength (0..3)
uniform float u_seed;

float hash2(vec2 p, float s) {
  p = fract(p * vec2(443.897, 441.423) + s);
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

vec4 samplePx(float sx, float sy) {
  float cx = clamp(floor(sx), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy), 0.0, u_res.y - 1.0);
  vec2 uv = vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y);
  return texture(u_input, uv);
}

vec3 sampleForCoverage(float sx, float sy, float destinationCoverage) {
  vec4 sampleValue = samplePx(sx, sy);
  float scale = sampleValue.a > 0.0
    ? min(1.0, destinationCoverage / sampleValue.a)
    : 0.0;
  return sampleValue.rgb * scale;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  bool isOdd = mod(y, 2.0) > 0.5;

  if (u_captureField == 1) {
    // FIELD: odd rows become average of their even neighbours.
    if (isOdd) {
      float destinationCoverage = samplePx(x, y).a;
      vec3 a = sampleForCoverage(x, y - 1.0, destinationCoverage);
      vec3 b = sampleForCoverage(x, min(u_res.y - 1.0, y + 1.0), destinationCoverage);
      fragColor = vec4((a + b) * 0.5, destinationCoverage);
    } else {
      fragColor = samplePx(x, y);
    }
  } else {
    // FRAME: odd rows shifted by jitter (simulates second-field motion).
    if (isOdd && u_jitter > 0.0) {
      // floor(value + 0.5) matches JS Math.round, including negative values,
      // and avoids floor's one-sided jitter bias.
      float sx = floor((hash2(vec2(y, 0.0), u_seed + 211.0) - 0.5) * 2.0 * u_jitter + 0.5);
      float sy = floor((hash2(vec2(y, 0.0), u_seed + 223.0) - 0.5) * u_jitter + 0.5);
      float destinationCoverage = samplePx(x, y).a;
      fragColor = vec4(
        sampleForCoverage(x + sx, y + sy, destinationCoverage),
        destinationCoverage
      );
    } else {
      fragColor = samplePx(x, y);
    }
  }
}
`,mu=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_res;
uniform float u_amount;

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 uv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 mid = texture(u_input, uv);
  if (y < 1.0 || y >= u_res.y - 1.0) {
    fragColor = mid;
    return;
  }
  vec2 uvUp = vec2((x + 0.5) / u_res.x, 1.0 - (y - 1.0 + 0.5) / u_res.y);
  vec2 uvDn = vec2((x + 0.5) / u_res.x, 1.0 - (y + 1.0 + 0.5) / u_res.y);
  vec4 upper = texture(u_input, uvUp);
  vec4 lower = texture(u_input, uvDn);
  float upperScale = upper.a > 0.0 ? min(1.0, mid.a / upper.a) : 0.0;
  float lowerScale = lower.a > 0.0 ? min(1.0, mid.a / lower.a) : 0.0;
  vec3 avg = (upper.rgb * upperScale + lower.rgb * lowerScale) * 0.5;
  fragColor = vec4(mid.rgb * (1.0 - u_amount) + avg * u_amount, mid.a);
}
`,hu=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform sampler2D u_alphaSource;
uniform vec2  u_res;
uniform int   u_smear;
uniform float u_smearThreshold;
uniform int   u_flash;
uniform float u_noiseRB;
uniform float u_noiseG;
uniform float u_shadowCut;
uniform float u_clipPoint;
uniform float u_seed;

float hash2(vec2 p, float s) {
  p = fract(p * vec2(443.897, 441.423) + s);
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

vec4 samplePx(float sx, float sy) {
  float cx = clamp(floor(sx), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy), 0.0, u_res.y - 1.0);
  vec2 uv = vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y);
  return vec4(
    texture(u_input, uv).rgb * 255.0,
    texture(u_alphaSource, uv).a
  );
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  vec4 center = samplePx(x, y);
  float outputAlpha = center.a;
  vec3 c = clamp(center.rgb, vec3(0.0), vec3(255.0 * outputAlpha));

  // Smear: for each vertical offset d in ±25, look at the pixel at (x, y+d).
  // If that pixel is above threshold, it projects a smear onto us whose
  // strength is decay^1.5 times 0.85; blend toward white.
  if (u_smear == 1) {
    for (int d = 1; d <= 25; d++) {
      for (int side = 0; side < 2; side++) {
        float yy = side == 0 ? y - float(d) : y + float(d);
        if (yy < 0.0 || yy >= u_res.y) continue;
        vec4 brightSample = samplePx(x, yy);
        vec3 boundedBright = clamp(
          brightSample.rgb,
          vec3(0.0),
          vec3(255.0 * brightSample.a)
        );
        vec3 bright = brightSample.a > 0.0
          ? boundedBright / brightSample.a
          : vec3(0.0);
        float lum = 0.299 * bright.r + 0.587 * bright.g + 0.114 * bright.b;
        if (lum <= u_smearThreshold) continue;
        float decay = 1.0 - pow(float(d) / 25.0, 1.5);
        float blend = decay * 0.85;
        float smearCoverage = min(brightSample.a, outputAlpha);
        vec3 smearedStraight = bright + (vec3(255.0) - bright) * blend;
        vec3 smeared = smearedStraight * smearCoverage;
        c = max(c, smeared);
      }
    }
  }

  // Shadow noise
  vec3 straightForNoise = outputAlpha > 0.0 ? c / outputAlpha : vec3(0.0);
  float lum = 0.299 * straightForNoise.r + 0.587 * straightForNoise.g + 0.114 * straightForNoise.b;
  if (lum < u_shadowCut) {
    float t = (u_shadowCut - lum) / u_shadowCut;
    c.r += (hash2(vec2(x, y), u_seed + 73.0) - 0.5) * 2.0 * u_noiseRB * t * outputAlpha;
    c.g += (hash2(vec2(x, y), u_seed + 89.0) - 0.5) * 2.0 * u_noiseG  * t * outputAlpha;
    c.b += (hash2(vec2(x, y), u_seed + 97.0) - 0.5) * 2.0 * u_noiseRB * t * outputAlpha;
  }

  // Hard highlight clip + shadow crush
  vec3 straight = outputAlpha > 0.0 ? c / outputAlpha : vec3(0.0);
  c = vec3(
    straight.r > u_clipPoint ? 255.0 * outputAlpha : c.r,
    straight.g > u_clipPoint ? 255.0 * outputAlpha : c.g,
    straight.b > u_clipPoint ? 255.0 * outputAlpha : c.b
  );
  float lum2 = 0.299 * straight.r + 0.587 * straight.g + 0.114 * straight.b;
  if (lum2 < 8.0) c = vec3(0.0);

  vec3 bounded = clamp(c, vec3(0.0), vec3(255.0 * outputAlpha));
  vec3 straightOutput = outputAlpha > 0.0
    ? bounded / (255.0 * outputAlpha)
    : vec3(0.0);
  fragColor = vec4(straightOutput, outputAlpha);
}
`,gu=null,_u={[al]:0,[ol]:1,[sl]:2,[cl]:3,[ll]:4,[ul]:5},ed={[dl]:0,[fl]:1,[pl]:2,[ml]:3,[hl]:4},td=(e,t,n,r,i,o,s,c,l,d,f,p,m,h,g,_,v)=>{let y=F();if(!y)return null;let{gl:b,canvas:x}=y,S=(e=>gu||={pre:a(e,fu,[`u_source`,`u_res`,`u_awb`,`u_fluorescent`,`u_seed`,`u_flash`,`u_flashPower`,`u_flashFalloff`,`u_flashCenter`,`u_flashMaxR`,`u_sceneMode`,`u_fx`]),interlace:a(e,pu,[`u_input`,`u_res`,`u_captureField`,`u_jitter`,`u_seed`]),soften:a(e,mu,[`u_input`,`u_res`,`u_amount`]),post:a(e,hu,[`u_input`,`u_alphaSource`,`u_res`,`u_smear`,`u_smearThreshold`,`u_flash`,`u_noiseRB`,`u_noiseG`,`u_shadowCut`,`u_clipPoint`,`u_seed`])})(b),C=P(b);G(x,t,n);let w=W(b,`mavicaFd7:source`,t,n);U(b,w,e);let T=W(b,`mavicaFd7:pre`,t,n),E=W(b,`mavicaFd7:interlace`,t,n),D=(v*7919+31337)%1e6*.001,O=t*(.5+Math.max(-1,Math.min(1,l))*.2),k=n*(.45+Math.max(-1,Math.min(1,d))*.2),A=Math.max(t,n)*.9;u(b,T,t,n,S.pre,()=>{b.activeTexture(b.TEXTURE0),b.bindTexture(b.TEXTURE_2D,w.tex),b.uniform1i(S.pre.uniforms.u_source,0),b.uniform2f(S.pre.uniforms.u_res,t,n),b.uniform3f(S.pre.uniforms.u_awb,r[0],r[1],r[2]),b.uniform1i(S.pre.uniforms.u_fluorescent,+!!i),b.uniform1f(S.pre.uniforms.u_seed,D),b.uniform1i(S.pre.uniforms.u_flash,+!!o),b.uniform1f(S.pre.uniforms.u_flashPower,s),b.uniform1f(S.pre.uniforms.u_flashFalloff,c),b.uniform2f(S.pre.uniforms.u_flashCenter,O,k),b.uniform1f(S.pre.uniforms.u_flashMaxR,A),b.uniform1i(S.pre.uniforms.u_sceneMode,_u[f]??0),b.uniform1i(S.pre.uniforms.u_fx,ed[p]??0)},C);let j=(o&&m===il?rl:m)===rl;u(b,j?E:null,t,n,S.interlace,()=>{b.activeTexture(b.TEXTURE0),b.bindTexture(b.TEXTURE_2D,T.tex),b.uniform1i(S.interlace.uniforms.u_input,0),b.uniform2f(S.interlace.uniforms.u_res,t,n),b.uniform1i(S.interlace.uniforms.u_captureField,+!!j),b.uniform1f(S.interlace.uniforms.u_jitter,Math.max(0,Math.min(3,h))),b.uniform1f(S.interlace.uniforms.u_seed,D)},C),j&&u(b,null,t,n,S.soften,()=>{b.activeTexture(b.TEXTURE0),b.bindTexture(b.TEXTURE_2D,E.tex),b.uniform1i(S.soften.uniforms.u_input,0),b.uniform2f(S.soften.uniforms.u_res,t,n),b.uniform1f(S.soften.uniforms.u_amount,.22)},C);let M=B(x,t,n);return M?te([M],()=>{let e=M.getContext(`2d`)?.getImageData(0,0,t,n).data,r=du(_,e?uu(e,t,n):.5,o),i=mc(M,r);return i?te(i===M?[]:[i],()=>{G(x,t,n);let e=W(b,`mavicaFd7:postSrc`,t,n);U(b,e,i);let{rb:r,g:a}=cu[_]??cu[tl];return u(b,null,t,n,S.post,()=>{b.activeTexture(b.TEXTURE0),b.bindTexture(b.TEXTURE_2D,e.tex),b.uniform1i(S.post.uniforms.u_input,0),b.activeTexture(b.TEXTURE1),b.bindTexture(b.TEXTURE_2D,w.tex),b.uniform1i(S.post.uniforms.u_alphaSource,1),b.uniform2f(S.post.uniforms.u_res,t,n),b.uniform1i(S.post.uniforms.u_smear,+!!g),b.uniform1f(S.post.uniforms.u_smearThreshold,o?245:235),b.uniform1i(S.post.uniforms.u_flash,+!!o),b.uniform1f(S.post.uniforms.u_noiseRB,r),b.uniform1f(S.post.uniforms.u_noiseG,a),b.uniform1f(S.post.uniforms.u_shadowCut,o?42:50),b.uniform1f(S.post.uniforms.u_clipPoint,o?244:248),b.uniform1f(S.post.uniforms.u_seed,D)},C),B(x,t,n)}):el}):null},nd=H({history:{},name:`Mavica FD7`,func:(e,t=au)=>{if(!I())return e;let n={...au,...t},r={...n,captureMode:pt(n.captureMode,[rl,il],au.captureMode),quality:pt(n.quality,[tl,nl],au.quality),sceneMode:pt(n.sceneMode,[al,ol,sl,cl,ll,ul],au.sceneMode),pictureEffect:pt(n.pictureEffect,[dl,fl,pl,ml,hl],au.pictureEffect),lighting:pt(n.lighting,[gl,_l,eu,tu],au.lighting),flash:ce(n.flash,au.flash),flashPower:ht(n.flashPower,au.flashPower,0,2),flashFalloff:ht(n.flashFalloff,au.flashFalloff,.8,3),flashOffsetX:ht(n.flashOffsetX,au.flashOffsetX,-1,1),flashOffsetY:ht(n.flashOffsetY,au.flashOffsetY,-1,1),smear:ce(n.smear,au.smear),nativeVgaOutput:ce(n.nativeVgaOutput,au.nativeVgaOutput),frameJitter:pt(n.frameJitter,[`0`,`1`,`2`,`3`],au.frameJitter)},{captureMode:i,quality:a,sceneMode:s,pictureEffect:c,lighting:l,flash:u,flashPower:d,flashFalloff:f,flashOffsetX:p,flashOffsetY:m,smear:h,nativeVgaOutput:g,frameJitter:_}=r;if(!e.getContext(`2d`))return e;let v=e.width,y=e.height,b=v>nu||y>ru,x=b?nu:v,S=b?ru:y,C=ft(x,S),w=C.getContext(`2d`,{willReadFrequently:!0});return w?te([C],()=>{w.clearRect(0,0,x,S),b?(w.imageSmoothingEnabled=!0,w.drawImage(e,0,0,x,S)):w.drawImage(e,0,0);let t=w.getImageData(0,0,x,S).data,[n,T,D]=l===gl?lu(t):ou[l]||ou[gl],O=td(C,x,S,[n,T,D],l===tu,!!u,Number(d??1),Number(f??1.55),Number(p??0),Number(m??-.08),s,c,i,Number(_||0),h,a,Number(r._frameIndex||0));return O===el?E(g?x:v,g?S:y):O?te([O],()=>{let t=V(e,!1),n=!1;try{g&&(t.width=x,t.height=S);let r=t.getContext(`2d`);return r?(g?r.drawImage(O,0,0):b?(r.imageSmoothingEnabled=!1,r.drawImage(O,0,0,v,y)):r.drawImage(O,0,0),K(`Mavica FD7`,`WebGL2`,`${a} ${s} ${i}${u?` flash`:``}`),n=!0,t):e}finally{n||o(t)}}):e}):(o(C),e)},options:au,optionTypes:iu,defaults:au,description:`Sony MVC-FD7 still-camera proxy with VGA CCD sampling, interlaced field capture, period JPEG budgets, scene modes, and optional flash artifacts`,temporal:!0,requiresGL:!0}),rd=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;       // original (output) resolution
uniform vec2  u_downRes;   // downscaled resolution
uniform float u_contrast;
uniform float u_exposure;
uniform float u_gain;
uniform float u_bias;
uniform int u_invert;
uniform int u_edgeMode;
uniform float u_edgeEnhance;
uniform vec3 u_kernel;
uniform float u_sensorNoise;
uniform float u_seed;
uniform float u_frame;
uniform float u_ditherStrength;

const vec3 GB_0 = vec3(15.0,  56.0,  15.0);
const vec3 GB_1 = vec3(48.0,  98.0,  48.0);
const vec3 GB_2 = vec3(139.0, 172.0, 15.0);
const vec3 GB_3 = vec3(155.0, 188.0, 15.0);

// The cartridge controller stores three programmable thresholds for every
// position in a 4x4 tile. This ordered default supplies those 16 positions;
// u_ditherStrength blends it toward spatially uniform three-level thresholds.
const float ORDERED_4X4[16] = float[16](
   0.0/16.0,  8.0/16.0,  2.0/16.0, 10.0/16.0,
  12.0/16.0,  4.0/16.0, 14.0/16.0,  6.0/16.0,
   3.0/16.0, 11.0/16.0,  1.0/16.0,  9.0/16.0,
  15.0/16.0,  7.0/16.0, 13.0/16.0,  5.0/16.0
);

float lumaAtDown(float dx, float dy) {
  float cx = clamp(dx, 0.0, u_downRes.x - 1.0);
  float cy = clamp(dy, 0.0, u_downRes.y - 1.0);
  // The source pixel in the middle of the cell.
  float sx = min(u_res.x - 1.0, floor((cx + 0.5) * u_res.x / u_downRes.x));
  float sy = min(u_res.y - 1.0, floor((cy + 0.5) * u_res.y / u_downRes.y));
  vec3 rgb = texture(u_source, vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y)).rgb * 255.0;
  return rgb.r * 0.2126 + rgb.g * 0.7152 + rgb.b * 0.0722;
}

float hash(vec2 p) {
  return fract(sin(dot(p + vec2(u_seed, u_frame * 17.0), vec2(12.9898, 78.233))) * 43758.5453);
}

float sensorAtDown(float dx, float dy) {
  float noise = (hash(vec2(dx, dy)) - 0.5) * u_sensorNoise * 48.0;
  float signal = clamp(lumaAtDown(dx, dy) * u_exposure + noise, 0.0, 255.0);
  return u_invert == 1 ? 255.0 - signal : signal;
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  float dx = floor(min(u_downRes.x - 1.0, jsX * u_downRes.x / u_res.x));
  float dy = floor(min(u_downRes.y - 1.0, jsY * u_downRes.y / u_res.y));

  // Sensor integration/inversion feeds the edge stage. The controller's
  // documented order then applies gain and level before threshold conversion.
  float gray = sensorAtDown(dx, dy);

  if (u_edgeMode > 0 && u_edgeEnhance > 0.0) {
    float horizontal = u_kernel.x * sensorAtDown(dx - 1.0, dy)
      + u_kernel.y * gray + u_kernel.z * sensorAtDown(dx + 1.0, dy);
    float vertical = u_kernel.x * sensorAtDown(dx, dy - 1.0)
      + u_kernel.y * gray + u_kernel.z * sensorAtDown(dx, dy + 1.0);
    float filtered = u_edgeMode == 1 ? horizontal
      : (u_edgeMode == 2 ? vertical : (horizontal + vertical) * 0.5);
    gray = mix(gray, filtered, u_edgeEnhance);
  }

  gray = clamp(128.0 + (gray - 128.0) * u_gain + u_bias * 128.0, 0.0, 255.0);
  gray = clamp(128.0 + (gray - 128.0) * u_contrast, 0.0, 255.0);

  int bx = int(mod(dx, 4.0));
  int by = int(mod(dy, 4.0));
  float ordered = ORDERED_4X4[by * 4 + bx];
  float offset = (ordered - 0.5) * u_ditherStrength * 96.0;
  float threshold0 = 64.0 + offset;
  float threshold1 = 128.0 + offset;
  float threshold2 = 192.0 + offset;

  vec3 palCol;
  if (gray < threshold0)       palCol = GB_0;
  else if (gray < threshold1) palCol = GB_1;
  else if (gray < threshold2) palCol = GB_2;
  else                       palCol = GB_3;

  fragColor = vec4(palCol / 255.0, 1.0);
}
`,id=null,ad=(e,t,n,r,i,o)=>{let s=F();if(!s)return null;let{gl:c,canvas:l}=s,d=(e=>id||={prog:a(e,rd,[`u_source`,`u_res`,`u_downRes`,`u_contrast`,`u_edgeEnhance`,`u_ditherStrength`,`u_exposure`,`u_gain`,`u_bias`,`u_invert`,`u_edgeMode`,`u_kernel`,`u_sensorNoise`,`u_seed`,`u_frame`])})(c),f=P(c);G(l,t,n);let p=W(c,`gameboyCamera:source`,t,n);return U(c,p,e),u(c,null,t,n,d.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(d.prog.uniforms.u_source,0),c.uniform2f(d.prog.uniforms.u_res,t,n),c.uniform2f(d.prog.uniforms.u_downRes,r,i),c.uniform1f(d.prog.uniforms.u_contrast,o.contrast),c.uniform1f(d.prog.uniforms.u_exposure,o.exposure),c.uniform1f(d.prog.uniforms.u_gain,o.gain),c.uniform1f(d.prog.uniforms.u_bias,o.bias),c.uniform1i(d.prog.uniforms.u_invert,o.invert),c.uniform1i(d.prog.uniforms.u_edgeMode,o.edgeMode),c.uniform1f(d.prog.uniforms.u_edgeEnhance,o.edgeEnhance),c.uniform3f(d.prog.uniforms.u_kernel,o.kernelP,o.kernelM,o.kernelX),c.uniform1f(d.prog.uniforms.u_sensorNoise,o.sensorNoise),c.uniform1f(d.prog.uniforms.u_seed,o.randomSeed),c.uniform1f(d.prog.uniforms.u_frame,o.frame%256),c.uniform1f(d.prog.uniforms.u_ditherStrength,o.ditherStrength)},f),B(l,t,n)},od=(e,t)=>{let n=Number(e);return Math.max(1,Math.min(30,Number.isFinite(n)?n:t))},sd={resolution:{type:j,range:[64,256],step:1,default:128,desc:`Horizontal sensor sample count; 128 is the M64282FP nominal width`},contrast:{type:j,range:[.5,3],step:.05,default:1.8,desc:`Contrast boost before quantization`},exposure:{type:j,range:[.1,4],step:.05,default:1,desc:`M64282FP C0/C1 electronic exposure time relative to nominal`},gain:{type:j,range:[.25,4],step:.05,default:1,desc:`M64282FP G gain, applied after the edge-processing stage`},bias:{type:j,range:[-1,1],step:.01,default:0,desc:`M64282FP V/O output-level offset, applied after edge processing`},invertSensor:{type:J,default:!1,desc:`M64282FP I register signal inversion`},edgeMode:{type:e,options:[{name:`Horizontal + vertical`,value:`HV`},{name:`Horizontal`,value:`H`},{name:`Vertical`,value:`V`},{name:`Disabled`,value:`OFF`}],default:`HV`,desc:`M64282FP N/VH edge-extraction direction`},edgeEnhance:{type:j,range:[0,2],step:.05,default:.8,desc:`M64282FP E edge-output ratio`},kernelP:{type:j,range:[-2,2],step:.05,default:-.25,desc:`M64282FP P coefficient of the programmable 1-D filter`},kernelM:{type:j,range:[-2,2],step:.05,default:1.5,desc:`M64282FP M center coefficient of the programmable 1-D filter`},kernelX:{type:j,range:[-2,2],step:.05,default:-.25,desc:`M64282FP X coefficient of the programmable 1-D filter`},sensorNoise:{type:j,range:[0,1],step:.01,default:.06,desc:`Frame-varying M64282FP analogue read noise`},randomSeed:{type:j,range:[0,9999],step:1,default:6428,desc:`Deterministic sensor-noise seed`},ditherStrength:{type:j,range:[0,1],step:.01,default:.7,desc:`Strength of the cartridge controller's 4x4, three-threshold matrix`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:10,desc:`Preview sensor frame rate`},animate:{type:ct,label:`Animate`,toggle:!0,desc:`Advance preview frames`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,od(r.animSpeed,10))}},palette:{type:q,default:w,desc:`Optional output palette quantization`}},cd={resolution:sd.resolution.default,contrast:sd.contrast.default,exposure:sd.exposure.default,gain:sd.gain.default,bias:sd.bias.default,invertSensor:sd.invertSensor.default,edgeMode:sd.edgeMode.default,edgeEnhance:sd.edgeEnhance.default,kernelP:sd.kernelP.default,kernelM:sd.kernelM.default,kernelX:sd.kernelX.default,sensorNoise:sd.sensorNoise.default,randomSeed:sd.randomSeed.default,ditherStrength:sd.ditherStrength.default,animSpeed:sd.animSpeed.default,palette:{...sd.palette.default,options:{levels:256}}},ld=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},ud=e=>{let t=Math.round(ld(e,cd.resolution,64,256));return{width:t,height:Math.max(1,Math.round(t*112/128))}},dd=H({name:`Gameboy Camera`,func:(e,t=cd)=>{let n=e.width,r=e.height;if(n<1||r<1)return e;let i=Math.round(ld(t.resolution,cd.resolution,64,256)),a=ld(t.contrast,cd.contrast,.5,3),o=ld(t.edgeEnhance,cd.edgeEnhance,0,2),s=ld(t.ditherStrength,cd.ditherStrength,0,1),c=t.palette??cd.palette,{width:l,height:u}=ud(i),f=String(t.edgeMode),p=[`OFF`,`H`,`V`,`HV`].includes(f)?f:cd.edgeMode,m={OFF:0,H:1,V:2,HV:3}[p]??3,h=ad(e,n,r,l,u,{contrast:a,exposure:ld(t.exposure,cd.exposure,.1,4),gain:ld(t.gain,cd.gain,.25,4),bias:ld(t.bias,cd.bias,-1,1),invert:+(t.invertSensor===!0),edgeMode:m,edgeEnhance:o,kernelP:ld(t.kernelP,cd.kernelP,-2,2),kernelM:ld(t.kernelM,cd.kernelM,-2,2),kernelX:ld(t.kernelX,cd.kernelX,-2,2),sensorNoise:ld(t.sensorNoise,cd.sensorNoise,0,1),randomSeed:ld(t.randomSeed,cd.randomSeed,0,9999),frame:Math.floor(ld(t._frameIndex,0,0,2**53-1)),ditherStrength:s});if(!h)return e;let g=Y(c),_=g?h:d(h,n,r,c);return K(`Gameboy Camera`,`WebGL2`,`M64282FP ${l}x${u} edge=${p}${g?``:`+palettePass`}`),_??e},options:cd,optionTypes:sd,defaults:cd,requiresGL:!0,temporal:!0,description:`Mitsubishi M64282FP sensor register model with cartridge four-tone dithering`}),fd=(e,t=0)=>Number.isFinite(e)?e:t,pd=(e,t)=>{let n=Math.max(1,Math.round(fd(t,1)));return(1-(e=>Math.max(0,Math.min(1,fd(e))))(e))*(n-1)},md=(e,t)=>{let n=fd(e),r=Math.max(.25,Math.abs(fd(t,1))*.5);return Math.exp(-.5*(n/r)**2)},hd=(e,t=0)=>Number.isFinite(e)?e:t,gd=e=>Math.max(0,Math.min(1,hd(e))),_d=(e,t)=>{let n=gd(e),r=Math.max(1,Math.min(8,hd(t,1)));return gd(1-Math.exp(-n*r))},ef=(e,t)=>{let n=gd(t),r=gd(e);return Math.min(.25,n*(.018+.19*Math.sqrt(r)))},tf=(e,t,n,r,i)=>{let a=gd(e),o=Math.abs(gd(n)-gd(t)),s=Math.abs(gd(i)-gd(r)),c=Math.abs(a-(gd(t)+gd(n)+gd(r)+gd(i))*.25);return gd(.025+o*.72+s*.18+c*.2)},nf=e=>Math.exp(-1.15*gd(e)),rf=(e,t=1)=>{let n=Math.max(1e-6,Math.min(1-1e-6,hd(e,.5))),r=Math.min(3,Math.sqrt(-2*Math.log(1-n))/Math.sqrt(Math.PI/2));return Math.max(0,Math.min(3,1+(r-1)*gd(t)))},af=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform vec2  u_corner;     // pixel coords of leak source (JS-y)
uniform vec3  u_color;      // 0..255
uniform float u_intensity;
uniform float u_maxDist;

vec3 srgbToLinear(vec3 c) {
  bvec3 cutoff = lessThanEqual(c, vec3(0.04045));
  vec3 low = c / 12.92;
  vec3 high = pow((c + 0.055) / 1.055, vec3(2.4));
  return mix(high, low, cutoff);
}

vec3 linearToSrgb(vec3 c) {
  c = max(c, vec3(0.0));
  bvec3 cutoff = lessThanEqual(c, vec3(0.0031308));
  vec3 low = c * 12.92;
  vec3 high = 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055;
  return mix(high, low, cutoff);
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  vec4 c = texture(u_source, v_uv);
  vec3 srcLinear = srgbToLinear(c.rgb);

  vec2 d = vec2(jsX - u_corner.x, jsY - u_corner.y);
  float dist = length(d);
  float t = max(0.0, 1.0 - dist / u_maxDist);
  float leak = t * t * u_intensity;

  vec3 leakLinear = srgbToLinear(u_color / 255.0);
  vec3 exposed = linearToSrgb(srcLinear + leakLinear * leak);
  fragColor = vec4(floor(clamp(exposed, 0.0, 1.0) * 255.0 + 0.5) / 255.0, c.a);
}
`,of=null,sf=(e,t,n,r,i,o,s,c)=>{let l=F();if(!l)return null;let{gl:d,canvas:f}=l,p=(e=>of||={prog:a(e,af,[`u_source`,`u_res`,`u_corner`,`u_color`,`u_intensity`,`u_maxDist`])})(d),m=P(d);G(f,t,n);let h=W(d,`lightLeak:source`,t,n);return U(d,h,e),u(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.prog.uniforms.u_source,0),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform2f(p.prog.uniforms.u_corner,r,i),d.uniform3f(p.prog.uniforms.u_color,o[0],o[1],o[2]),d.uniform1f(p.prog.uniforms.u_intensity,s),d.uniform1f(p.prog.uniforms.u_maxDist,c)},m),B(f,t,n)},cf={TL:`TL`,TR:`TR`,BL:`BL`,BR:`BR`},lf={intensity:{type:j,range:[0,1],step:.05,default:.5,desc:`Additional edge exposure applied in linear light`},position:{type:e,options:[{name:`Top-Left`,value:cf.TL},{name:`Top-Right`,value:cf.TR},{name:`Bottom-Left`,value:cf.BL},{name:`Bottom-Right`,value:cf.BR}],default:cf.TR,desc:`Corner where the light leak originates`},color:{type:z,default:[255,120,50],desc:`Spectral color of the leaking light without hidden channel bias`},spread:{type:j,range:[.1,1],step:.05,default:.4,desc:`How far the leak extends into the image`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},uf={intensity:lf.intensity.default,position:lf.position.default,color:lf.color.default,spread:lf.spread.default,palette:{...lf.palette.default,options:{levels:256}}},df=H({name:`Light Leak`,func:(e,t=uf)=>{let{intensity:n=uf.intensity,position:r=uf.position,color:i=uf.color,spread:a=uf.spread,palette:o=uf.palette}=t,s=e.width,c=e.height,l=r===cf.TR||r===cf.BR?Math.max(0,s-1):0,u=r===cf.BL||r===cf.BR?Math.max(0,c-1):0,f=Math.sqrt(s*s+c*c)*a,p=sf(e,s,c,l,u,[i[0],i[1],i[2]],n,f);if(!p)return e;let m=Y(o),h=m?p:d(p,s,c,o);return K(`Light Leak`,`WebGL2`,m?`pos=${r}`:`pos=${r}+palettePass`),h??e},optionTypes:lf,options:uf,defaults:uf,description:`Edge-entering film fog modeled as spectrally faithful additional exposure in linear light`,requiresGL:!0}),ff=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_density;
uniform float u_dotSize;
uniform float u_burnish;
uniform float u_burrStrength;
uniform float u_plateWear;
uniform vec3 u_inkColor;
uniform vec3 u_paperColor;

vec3 srgbToLinear(vec3 encoded) {
  vec3 low = encoded / 12.92;
  vec3 high = pow((encoded + 0.055) / 1.055, vec3(2.4));
  return mix(low, high, step(vec3(0.04045), encoded));
}

vec3 linearToSrgb(vec3 linear) {
  vec3 low = linear * 12.92;
  vec3 high = 1.055 * pow(max(linear, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
  return mix(low, high, step(vec3(0.0031308), linear));
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float rockerLayer(vec2 pixel, vec2 direction, float scale, float offset) {
  float along = dot(pixel, direction) / scale;
  float tooth = 0.5 + 0.5 * sin(6.2831853 * along + offset
    + 0.35 * sin(along * 1.73 + offset * 2.0));
  return smoothstep(0.18, 0.82, tooth);
}

void main() {
  vec2 texel = 1.0 / u_res;
  vec4 center = texture(u_source, v_uv);
  vec3 structure = srgbToLinear(center.rgb) * 0.4;
  structure += srgbToLinear(texture(u_source, clamp(v_uv + vec2(texel.x, 0.0), texel * 0.5, 1.0 - texel * 0.5)).rgb) * 0.15;
  structure += srgbToLinear(texture(u_source, clamp(v_uv - vec2(texel.x, 0.0), texel * 0.5, 1.0 - texel * 0.5)).rgb) * 0.15;
  structure += srgbToLinear(texture(u_source, clamp(v_uv + vec2(0.0, texel.y), texel * 0.5, 1.0 - texel * 0.5)).rgb) * 0.15;
  structure += srgbToLinear(texture(u_source, clamp(v_uv - vec2(0.0, texel.y), texel * 0.5, 1.0 - texel * 0.5)).rgb) * 0.15;
  // The plate prints a full black, and fully burnished places leave bare paper.
  float luminance = clamp((dot(structure, vec3(0.2126, 0.7152, 0.0722)) - 0.004) / 0.72, 0.0, 1.0);

  float wear = clamp(u_plateWear, 0.0, 1.0);
  float inkCoverage = (1.0 - pow(clamp(luminance, 0.0, 1.0), max(0.05, u_burnish)))
    * clamp(u_density, 0.0, 1.0) * (1.0 - wear * 0.55);

  vec2 pixel = floor(v_uv * u_res);
  float scale = max(1.0, u_dotSize);
  vec2 phaseCell = floor(pixel / (scale * 11.0));
  float phaseA = (hash12(phaseCell + vec2(3.0, 7.0)) - 0.5) * 1.7;
  float phaseB = (hash12(phaseCell + vec2(17.0, 5.0)) - 0.5) * 1.7;
  float rocker = 0.0;
  rocker += rockerLayer(pixel, vec2(1.0, 0.0), scale, 0.31 + phaseA);
  rocker += rockerLayer(pixel, vec2(0.0, 1.0), scale, 1.17 + phaseB);
  rocker += rockerLayer(pixel, vec2(0.7071068, 0.7071068), scale, 2.03 - phaseA);
  rocker += rockerLayer(pixel, vec2(-0.7071068, 0.7071068), scale, 2.89 - phaseB);
  rocker *= 0.25;
  float burrAmplitude = u_burrStrength * (1.0 - wear * 0.75)
    * inkCoverage * (1.0 - inkCoverage * 0.45);
  inkCoverage = clamp(inkCoverage + (rocker - 0.5) * 2.0 * burrAmplitude, 0.0, 1.0);

  vec3 ink = srgbToLinear(clamp(u_inkColor / 255.0, 0.0, 1.0));
  vec3 paper = srgbToLinear(clamp(u_paperColor / 255.0, 0.0, 1.0));
  float paperGrain = (hash12(pixel * 0.37) - 0.5) * 0.025 * (1.0 - inkCoverage);
  vec3 printed = mix(clamp(paper + vec3(paperGrain), 0.0, 1.0), ink, inkCoverage);
  fragColor = vec4(clamp(linearToSrgb(printed), 0.0, 1.0), center.a);
}
`,pf=null,mf=(e,t,n,r,i,o,s,c,l,d)=>{let f=F();if(!f)return null;let{gl:p,canvas:m}=f,h=(e=>pf||={prog:a(e,ff,[`u_source`,`u_res`,`u_density`,`u_dotSize`,`u_burnish`,`u_burrStrength`,`u_plateWear`,`u_inkColor`,`u_paperColor`])})(p),g=P(p);G(m,t,n);let _=W(p,`mezzotint:source`,t,n);return U(p,_,e),u(p,null,t,n,h.prog,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,_.tex),p.uniform1i(h.prog.uniforms.u_source,0),p.uniform2f(h.prog.uniforms.u_res,t,n),p.uniform1f(h.prog.uniforms.u_density,r),p.uniform1f(h.prog.uniforms.u_dotSize,i),p.uniform1f(h.prog.uniforms.u_burnish,o),p.uniform1f(h.prog.uniforms.u_burrStrength,s),p.uniform1f(h.prog.uniforms.u_plateWear,c),p.uniform3f(h.prog.uniforms.u_inkColor,l[0],l[1],l[2]),p.uniform3f(h.prog.uniforms.u_paperColor,d[0],d[1],d[2])},g),B(m,t,n)},hf={density:{type:j,range:[.2,1],step:.01,default:1,desc:`Ink-holding density of the fully rocked plate ground`},dotSize:{type:j,range:[1,8],step:1,default:2,desc:`Scale of the rocker-tooth grain in output pixels`},burnish:{type:j,range:[.4,2],step:.05,default:1.8,desc:`Tonal curve created by scraping and burnishing the dark ground toward paper`},burrStrength:{type:j,range:[0,.5],step:.01,default:.13,desc:`Visibility of the crossed ink-holding rocker burr`},plateWear:{type:j,range:[0,1],step:.05,default:.03,desc:`Flatten the fragile burr as though later impressions were pulled from a worn plate`},inkColor:{type:z,default:[18,16,20],desc:`Intaglio ink color`},paperColor:{type:z,default:[239,232,216],desc:`Damp printmaking paper color`},palette:{type:q,default:w,desc:`Optional output palette quantization`}},gf={density:hf.density.default,dotSize:hf.dotSize.default,burnish:hf.burnish.default,burrStrength:hf.burrStrength.default,plateWear:hf.plateWear.default,inkColor:hf.inkColor.default,paperColor:hf.paperColor.default,palette:{...hf.palette.default,options:{levels:256}}},_f=H({name:`Mezzotint`,func:(e,t=gf)=>{let{density:n,dotSize:r,burnish:i,burrStrength:a,plateWear:o,inkColor:s,paperColor:c,palette:l}={...gf,...t},u=e.width,f=e.height,p=mf(e,u,f,n,r,i,a,o,s,c);if(!p)return e;let m=Y(l),h=m?p:d(p,u,f,l);return K(`Mezzotint`,`WebGL2`,`density=${n} dotSize=${r}${m?``:`+palettePass`}`),h??e},optionTypes:hf,options:gf,defaults:gf,description:`Dark-ground tonal mezzotint with crossed rocker burr, scraped and burnished light, plate wear, ink, and paper`,requiresGL:!0}),ep={blockCount:{type:j,range:[1,50],step:1,default:10,desc:`Number of glitch blocks per frame`},maxBlockSize:{type:j,range:[10,200],step:5,default:60,desc:`Maximum block dimension in pixels`},corruption:{type:j,range:[0,1],step:.05,default:.5,desc:`Intensity of color/offset corruption`},...ee,animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:8,desc:`How often to redraw an animated still`},animate:{type:ct,label:`Animate`,toggle:!0,desc:`Start or stop frame-varying block corruption`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||8)}},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},tp={blockCount:ep.blockCount.default,maxBlockSize:ep.maxBlockSize.default,corruption:ep.corruption.default,...M,animSpeed:ep.animSpeed.default,palette:{...ep.palette.default,options:{levels:256}}},np=50,rp=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_blockCount;
// Pack block data into two vec4 arrays to keep uniform count manageable.
// A: (dstX, dstY, bw, bh);  B: (srcDX, srcDY, chOffX, _)
uniform vec4  u_blockA[50];
uniform vec4  u_blockB[50];
uniform float u_levels;

vec4 samplePx(float sx, float sy) {
  float cx = clamp(floor(sx), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy), 0.0, u_res.y - 1.0);
  return texture(u_source, vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y));
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  vec4 base = samplePx(x, y);
  vec3 rgb = base.rgb;
  float a = base.a;

  int lastHit = -1;
  for (int b = 0; b < 50; b++) {
    if (b >= u_blockCount) break;
    vec4 A = u_blockA[b];
    float dxB = A.x, dyB = A.y, bw = A.z, bh = A.w;
    if (x >= dxB && x < dxB + bw && y >= dyB && y < dyB + bh) {
      lastHit = b;
    }
  }
  if (lastHit >= 0) {
    // GLSL ES 3.00 disallows non-const indexing into uniform arrays in some
    // drivers — walk again to the matching index to read its values.
    vec4 A = vec4(0.0);
    vec4 B = vec4(0.0);
    for (int b = 0; b < 50; b++) {
      if (b == lastHit) { A = u_blockA[b]; B = u_blockB[b]; }
    }
    float dxB = A.x, dyB = A.y;
    float srcDX = B.x, srcDY = B.y, chOff = B.z;
    float lx = x - dxB;
    float ly = y - dyB;
    float sx = srcDX + lx;
    float sy = srcDY + ly;
    vec4 src = samplePx(sx, sy);
    vec4 srcR = samplePx(sx + chOff, sy);
    rgb = vec3(srcR.r, src.g, src.b);
    a = src.a;
  }
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), a);
}
`,ip=null,ap=H({name:`Glitch Blocks`,func:(e,t=tp)=>{let{blockCount:n,maxBlockSize:r,corruption:i,palette:o}=t,c=e.width,f=e.height,p=l(t),m=Math.max(0,Math.min(np,Math.round(n))),h=new Float32Array(200),g=new Float32Array(200),_=[];for(let e=0;e<m;e++){let t=Math.round(10+p()*(r-10)),n=Math.round(10+p()*(r-10)),a=Math.floor(p()*Math.max(1,c-t)),o=Math.floor(p()*Math.max(1,f-n)),s=Math.floor(p()*Math.max(1,c-t)),l=Math.floor(p()*Math.max(1,f-n)),u=i>0?Math.round((p()-.5)*i*20):0;_.push({srcX:a,srcY:o,dstX:s,dstY:l,bw:t,bh:n,chOff:u}),h[e*4]=s,h[e*4+1]=l,h[e*4+2]=t,h[e*4+3]=n,g[e*4]=a,g[e*4+1]=o,g[e*4+2]=u}if(I()&&t._webglAcceleration!==!1){let t=F();if(t){let{gl:n,canvas:r}=t,i=(e=>ip||={glitch:a(e,rp,[`u_source`,`u_res`,`u_blockCount`,`u_blockA`,`u_blockB`,`u_levels`])})(n),s=P(n);G(r,c,f);let l=W(n,`glitchBlocks:source`,c,f);U(n,l,e),u(n,null,c,f,i.glitch,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,l.tex),n.uniform1i(i.glitch.uniforms.u_source,0),n.uniform2f(i.glitch.uniforms.u_res,c,f),n.uniform1i(i.glitch.uniforms.u_blockCount,m),n.uniform4fv(i.glitch.uniforms.u_blockA,h),n.uniform4fv(i.glitch.uniforms.u_blockB,g);let e=Y(o),t=o.options;n.uniform1f(i.glitch.uniforms.u_levels,e?t?.levels??256:256)},s);let p=B(r,c,f);if(p){let e=Y(o),t=e?p:d(p,c,f,o);if(t)return K(`Glitch Blocks`,`WebGL2`,`n=${m}${e?``:`+palettePass`}`),t}}}s(`Glitch Blocks`,!1,`fallback JS`);let v=V(e,!1),x=e.getContext(`2d`),S=v.getContext(`2d`);if(!x||!S)return e;let C=x.getImageData(0,0,c,f).data,w=new Uint8ClampedArray(C.length);w.set(C);for(let e of _){let{srcX:t,srcY:n,dstX:r,dstY:i,bw:a,bh:o,chOff:s}=e;for(let e=0;e<o;e++)for(let o=0;o<a;o++){let a=t+o,l=n+e,u=r+o,d=i+e;if(u<0||u>=c||d<0||d>=f)continue;let p=L(a,l,c),m=L(u,d,c),h=Math.max(0,Math.min(c-1,a+s));w[m]=C[L(h,l,c)],w[m+1]=C[p+1],w[m+2]=C[p+2],w[m+3]=C[p+3]}}for(let e=0;e<f;e++)for(let t=0;t<c;t++){let n=L(t,e,c),r=b(o,y(w[n],w[n+1],w[n+2],w[n+3]),o.options,!1);gn(w,n,r[0],r[1],r[2],w[n+3])}return S.putImageData(new ImageData(w,c,f),0,0),v},optionTypes:ep,options:tp,defaults:tp,temporal:!0,cacheTick:r}),op=`#version 300 es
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
  for (int k = -10; k <= 10; k++) {
    if (k < -u_radius || k > u_radius) continue;
    vec2 uv = clamp(v_uv + u_dir * float(k),
                    vec2(0.5) / u_res, vec2(1.0) - vec2(0.5) / u_res);
    acc += texture(u_input, uv);
    cnt += 1.0;
  }
  fragColor = acc / max(1.0, cnt);
}
`,sp=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_blurred;
uniform float u_strength;

void main() {
  vec4 src = texture(u_source,  v_uv);
  vec4 blr = texture(u_blurred, v_uv);
  vec3 hp = src.rgb - blr.rgb;
  vec3 merged = clamp(src.rgb + hp * u_strength, 0.0, 1.0);
  fragColor = vec4(merged, src.a);
}
`,cp=null,lp=(e,t,n,r,i)=>{if(r>10)return null;let o=F();if(!o)return null;let{gl:s,canvas:c}=o,l=(e=>cp||={blur:a(e,op,[`u_input`,`u_res`,`u_dir`,`u_radius`]),merge:a(e,sp,[`u_source`,`u_blurred`,`u_strength`])})(s),d=P(s);G(c,t,n);let f=W(s,`grainMerge:src`,t,n);U(s,f,e);let p=W(s,`grainMerge:tempH`,t,n),m=W(s,`grainMerge:tempV`,t,n);return u(s,p,t,n,l.blur,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,f.tex),s.uniform1i(l.blur.uniforms.u_input,0),s.uniform2f(l.blur.uniforms.u_res,t,n),s.uniform2f(l.blur.uniforms.u_dir,1/t,0),s.uniform1i(l.blur.uniforms.u_radius,r)},d),u(s,m,t,n,l.blur,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,p.tex),s.uniform1i(l.blur.uniforms.u_input,0),s.uniform2f(l.blur.uniforms.u_res,t,n),s.uniform2f(l.blur.uniforms.u_dir,0,1/n),s.uniform1i(l.blur.uniforms.u_radius,r)},d),u(s,null,t,n,l.merge,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,f.tex),s.uniform1i(l.merge.uniforms.u_source,0),s.activeTexture(s.TEXTURE1),s.bindTexture(s.TEXTURE_2D,m.tex),s.uniform1i(l.merge.uniforms.u_blurred,1),s.uniform1f(l.merge.uniforms.u_strength,i)},d),B(c,t,n)},up={strength:{type:j,range:[0,2],step:.1,default:.5,desc:`Grain merge intensity`},radius:{type:j,range:[1,10],step:1,default:3,desc:`Blur radius for grain extraction`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},dp={strength:up.strength.default,radius:up.radius.default,palette:{...up.palette.default,options:{levels:256}}},fp=H({name:`Grain Merge`,func:(e,t=dp)=>{let{strength:n,radius:r,palette:i}=t,a=e.width,o=e.height,s=lp(e,a,o,r,n);if(!s)return e;let c=Y(i),l=c?s:d(s,a,o,i);return K(`Grain Merge`,`WebGL2`,`r=${r} strength=${n}${c?``:`+palettePass`}`),l??e},optionTypes:up,options:dp,defaults:dp,requiresGL:!0}),pp=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform vec2  u_centre;     // JS-y
uniform vec2  u_imageCentre;
uniform vec3  u_flareColor; // 0..255
uniform float u_intensity;
uniform int   u_ghosts;
uniform float u_bloomRadius;
uniform float u_ghostSpread;
uniform float u_streakStrength;
uniform float u_chromaticSpread;

vec3 srgbToLinear(vec3 encoded) {
  bvec3 cutoff = lessThanEqual(encoded, vec3(0.04045));
  vec3 low = encoded / 12.92;
  vec3 high = pow((encoded + 0.055) / 1.055, vec3(2.4));
  return mix(high, low, cutoff);
}

vec3 linearToSrgb(vec3 linear) {
  linear = max(linear, vec3(0.0));
  bvec3 cutoff = lessThanEqual(linear, vec3(0.0031308));
  vec3 low = linear * 12.92;
  vec3 high = 1.055 * pow(linear, vec3(1.0 / 2.4)) - 0.055;
  return mix(high, low, cutoff);
}

float softRing(float distanceToCenter, float radius, float width) {
  float signedDistance = abs(distanceToCenter - radius) - width;
  float aa = max(fwidth(signedDistance), 0.75);
  return 1.0 - smoothstep(-aa, aa, signedDistance);
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  vec4 source = texture(u_source, v_uv);
  if (u_intensity <= 0.0) {
    fragColor = source;
    return;
  }

  float shortSide = max(1.0, min(u_res.x, u_res.y));
  vec3 flareLinear = srgbToLinear(clamp(u_flareColor / 255.0, 0.0, 1.0));
  vec3 total = srgbToLinear(source.rgb);

  // Soft source bloom, scaled by the short image dimension.
  float bloomR = max(1.0, shortSide * u_bloomRadius);
  vec2 dBloom = vec2(jsX - u_centre.x, jsY - u_centre.y);
  float distBloom = length(dBloom);
  float bloom = exp(-3.2 * pow(distBloom / bloomR, 2.0));
  float core = exp(-18.0 * pow(distBloom / bloomR, 2.0));
  total += flareLinear * (bloom * 0.32 + core * 0.28) * u_intensity;

  // Interreflection ghosts span both sides of the optical centre. Subtly
  // different RGB ring radii imitate lateral chromatic aberration.
  for (int g = 0; g < 6; g++) {
    if (g >= u_ghosts) break;
    float axisPosition = u_ghosts <= 1
      ? 0.0
      : (float(g) + 1.0) / (float(u_ghosts) + 1.0) * 2.0 - 1.0;
    vec2 ghostC = u_imageCentre
      + (u_imageCentre - u_centre) * axisPosition * u_ghostSpread;
    float sequence = float(g) / max(1.0, float(u_ghosts));
    float ghostR = shortSide * (0.035 + sequence * 0.055);
    float ringWidth = max(1.0, ghostR * (0.15 + sequence * 0.05));
    float ghostI = u_intensity * (0.18 / (1.0 + float(g) * 0.42));
    vec2 dG = vec2(jsX - ghostC.x, jsY - ghostC.y);
    float distG = length(dG);
    float shift = ghostR * 0.07 * u_chromaticSpread;
    vec3 rings = vec3(
      softRing(distG, ghostR + shift, ringWidth),
      softRing(distG, ghostR, ringWidth),
      softRing(distG, max(0.0, ghostR - shift), ringWidth)
    );
    float veil = exp(-2.4 * pow(distG / max(1.0, ghostR), 2.0)) * 0.18;
    total += flareLinear * (rings + vec3(veil)) * ghostI;
  }

  // Horizontal anamorphic streak with smooth Gaussian cross-section.
  float streakLength = max(1.0, u_res.x * 0.42);
  float streakHeight = max(1.0, shortSide * 0.008);
  float dyStreak = abs(jsY - u_centre.y);
  float dxStreak = abs(jsX - u_centre.x);
  float streak = exp(-0.5 * pow(dyStreak / streakHeight, 2.0))
    * exp(-4.0 * pow(dxStreak / streakLength, 2.0));
  total += flareLinear * streak * u_intensity * u_streakStrength * 0.42;

  vec3 outRgb = clamp(linearToSrgb(total), 0.0, 1.0);
  fragColor = vec4(floor(outRgb * 255.0 + 0.5) / 255.0, source.a);
}
`,mp=null,hp=(e,t,n,r,i,o,s,c,l,d,f,p)=>{let m=F();if(!m)return null;let{gl:h,canvas:g}=m,_=(e=>mp||={prog:a(e,pp,[`u_source`,`u_res`,`u_centre`,`u_imageCentre`,`u_flareColor`,`u_intensity`,`u_ghosts`,`u_bloomRadius`,`u_ghostSpread`,`u_streakStrength`,`u_chromaticSpread`])})(h),v=P(h);G(g,t,n);let y=W(h,`lensFlare:source`,t,n);return U(h,y,e),u(h,null,t,n,_.prog,()=>{h.activeTexture(h.TEXTURE0),h.bindTexture(h.TEXTURE_2D,y.tex),h.uniform1i(_.prog.uniforms.u_source,0),h.uniform2f(_.prog.uniforms.u_res,t,n),h.uniform2f(_.prog.uniforms.u_centre,r,i),h.uniform2f(_.prog.uniforms.u_imageCentre,t/2,n/2),h.uniform3f(_.prog.uniforms.u_flareColor,s[0],s[1],s[2]),h.uniform1f(_.prog.uniforms.u_intensity,o),h.uniform1i(_.prog.uniforms.u_ghosts,c|0),h.uniform1f(_.prog.uniforms.u_bloomRadius,l),h.uniform1f(_.prog.uniforms.u_ghostSpread,d),h.uniform1f(_.prog.uniforms.u_streakStrength,f),h.uniform1f(_.prog.uniforms.u_chromaticSpread,p)},v),B(g,t,n)},gp={positionX:{type:j,range:[0,1],step:.01,default:.3,desc:`Horizontal light source position`},positionY:{type:j,range:[0,1],step:.01,default:.3,desc:`Vertical light source position`},intensity:{type:j,range:[0,2],step:.1,default:1,desc:`Overall flare brightness`},bloomRadius:{type:j,range:[.03,.35],step:.01,default:.14,desc:`Bloom radius as a fraction of the image's short side`},flareColor:{type:z,default:[255,200,100],desc:`Tint color of the flare`},ghosts:{type:j,range:[0,6],step:1,default:3,desc:`Number of lens ghost reflections`},ghostSpread:{type:j,range:[0,1.5],step:.05,default:1,desc:`How far ghost reflections span along the optical axis`},streakStrength:{type:j,range:[0,1],step:.05,default:.35,desc:`Brightness of the horizontal anamorphic streak`},chromaticSpread:{type:j,range:[0,1],step:.05,default:.25,desc:`Color separation around ghost reflection edges`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},_p={positionX:gp.positionX.default,positionY:gp.positionY.default,intensity:gp.intensity.default,bloomRadius:gp.bloomRadius.default,flareColor:gp.flareColor.default,ghosts:gp.ghosts.default,ghostSpread:gp.ghostSpread.default,streakStrength:gp.streakStrength.default,chromaticSpread:gp.chromaticSpread.default,palette:{...gp.palette.default,options:{levels:256}}},em=H({name:`Lens Flare`,func:(e,t=_p)=>{let n=t.positionX??_p.positionX,r=t.positionY??_p.positionY,i=t.intensity??_p.intensity,a=t.bloomRadius??_p.bloomRadius,o=t.flareColor??_p.flareColor,s=t.ghosts??_p.ghosts,c=t.ghostSpread??_p.ghostSpread,l=t.streakStrength??_p.streakStrength,u=t.chromaticSpread??_p.chromaticSpread,f=t.palette??_p.palette,p=e.width,m=e.height,h=hp(e,p,m,p*n,m*r,i,[o[0],o[1],o[2]],s,a,c,l,u);if(!h)return e;let g=Y(f),_=g?h:d(h,p,m,f);return K(`Lens Flare`,`WebGL2`,`intensity=${i} ghosts=${s}${g?``:`+palettePass`}`),_??e},optionTypes:gp,options:_p,defaults:_p,description:`Add linear-light bloom, anamorphic streaking, and chromatic optical-axis ghosts`,requiresGL:!0}),tm={radius:{type:j,range:[1,8],step:1,default:2,desc:`Neighborhood radius for median calculation`},threshold:{type:j,range:[0,50],step:1,default:0,desc:`Only replace pixels that differ from the median by more than this, which removes specks and keeps detail. 0 replaces every pixel`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},nm={radius:tm.radius.default,threshold:tm.threshold.default,palette:{...tm.palette.default,options:{levels:256}}},rm=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_median;
uniform vec2  u_res;
uniform float u_threshold;   // 0..255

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
  fragColor = vec4(rgb, src.a);
}
`,im=null,am=(e,t,n)=>{let r=F();if(!r)return t;let{gl:i,canvas:s}=r,{width:c,height:l}=e,{gate:d}=(e=>im||={gate:a(e,rm,[`u_source`,`u_median`,`u_res`,`u_threshold`])})(i);G(s,c,l);let f=W(i,`medianFilter:gateSource`,c,l),p=W(i,`medianFilter:gateMedian`,c,l);return U(i,f,e),U(i,p,t),o(t),u(i,null,c,l,d,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,f.tex),i.uniform1i(d.uniforms.u_source,0),i.activeTexture(i.TEXTURE1),i.bindTexture(i.TEXTURE_2D,p.tex),i.uniform1i(d.uniforms.u_median,1),i.uniform2f(d.uniforms.u_res,c,l),i.uniform1f(d.uniforms.u_threshold,n)},P(i)),B(s,c,l)},om=H({name:`Median Filter`,func:(e,t=nm)=>{let n=ht(t.radius,nm.radius,1,8,!0),r=ht(t.threshold,nm.threshold,0,50),i=t.palette??nm.palette,a=e.width,o=e.height,s=en(e,a,o,n);if(!s)return e;let c=r>0?am(e,s,r):s;if(!c)return e;let l=Y(i),u=l?c:d(c,a,o,i);return K(`Median Filter`,`WebGL2`,`r=${n}${l?``:`+palettePass`}`),u??e},optionTypes:tm,options:nm,defaults:nm,requiresGL:!0}),sm=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
uniform int   u_radius;
uniform int   u_isDilate;   // 1 = dilate (max lum), 0 = erode (min lum)

void main() {
  vec4 best = texture(u_input, v_uv);
  float bestLum = u_isDilate == 1 ? -1.0 : 1e9;
  int r = u_radius;
  for (int ky = -10; ky <= 10; ky++) {
    if (ky < -r || ky > r) continue;
    for (int kx = -10; kx <= 10; kx++) {
      if (kx < -r || kx > r) continue;
      if (kx * kx + ky * ky > r * r) continue;
      vec2 off = vec2(float(kx), float(ky)) / u_res;
      vec2 uv = clamp(v_uv + off, vec2(0.5) / u_res, vec2(1.0) - vec2(0.5) / u_res);
      vec4 c = texture(u_input, uv);
      float lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
      if ((u_isDilate == 1 && lum > bestLum) || (u_isDilate == 0 && lum < bestLum)) {
        bestLum = lum;
        best = c;
      }
    }
  }
  fragColor = best;
}
`,cm=null,lm=(e,t,n,r,i)=>{let o=F();if(!o)return null;let{gl:s,canvas:c}=o,l=(e=>cm||={prog:a(e,sm,[`u_input`,`u_res`,`u_radius`,`u_isDilate`])})(s),d=P(s);G(c,t,n);let f=W(s,`morph:input`,t,n);U(s,f,e);let p=(e,r,a)=>{u(s,r,t,n,l.prog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,e),s.uniform1i(l.prog.uniforms.u_input,0),s.uniform2f(l.prog.uniforms.u_res,t,n),s.uniform1i(l.prog.uniforms.u_radius,i),s.uniform1i(l.prog.uniforms.u_isDilate,+!!a)},d)};if(r===`DILATE`||r===`ERODE`)p(f.tex,null,r===`DILATE`);else{let e=W(s,`morph:temp`,t,n),i=r===`CLOSE`;p(f.tex,e,i),p(e.tex,null,!i)}return B(c,t,n)},um={mode:{type:e,options:[{name:`Dilate`,value:`DILATE`,desc:`Grows bright areas.`},{name:`Erode`,value:`ERODE`,desc:`Shrinks bright areas.`},{name:`Open (erode then dilate)`,value:`OPEN`,desc:`Removes small bright specks.`},{name:`Close (dilate then erode)`,value:`CLOSE`,desc:`Fills small dark gaps.`}],default:`DILATE`,desc:`Morphological operation type`},radius:{type:j,range:[1,10],step:1,default:2,desc:`Structuring element radius`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},dm={mode:um.mode.default,radius:um.radius.default,palette:{...um.palette.default,options:{levels:256}}},fm=H({name:`Dilate / Erode`,func:(e,t=dm)=>{let{mode:n,radius:r,palette:i}=t,a=e.width,o=e.height,s=lm(e,a,o,n,r);if(!s)return e;let c=Y(i),l=c?s:d(s,a,o,i);return K(`Dilate / Erode`,`WebGL2`,`mode=${n} r=${r}${c?``:`+palettePass`}`),l??e},optionTypes:um,options:dm,defaults:dm,requiresGL:!0}),pm={SOBEL:`SOBEL`,XDOG:`XDOG`,FDOG:`FDOG`},mm={mode:{type:e,options:[{name:`XDoG (default)`,value:pm.XDOG,desc:`Clean manga-style lines.`},{name:`FDoG (flow-aligned)`,value:pm.FDOG,desc:`Smooth strokes that follow the shapes.`},{name:`Sobel (classic)`,value:pm.SOBEL,desc:`Simple edge outlines.`}],default:pm.XDOG,desc:`Edge detection algorithm — XDoG for clean manga lines, FDoG for contour-following strokes, Sobel for the classic look`},sigma:{type:j,range:[.3,5],step:.1,default:.3,desc:`Fine-scale Gaussian sigma — controls line sensitivity (XDoG/FDoG)`},k:{type:j,range:[1.2,6],step:.1,default:4.5,desc:`Ratio between the two Gaussian scales (XDoG/FDoG)`},sharpness:{type:j,range:[1,200],step:1,default:65,desc:`Soft-threshold steepness — higher = crisper binary lines (XDoG/FDoG)`},threshold:{type:j,range:[0,1],step:.01,default:0,desc:`Edge threshold — XDoG/FDoG: ε for tanh gate; Sobel: scaled to 0-100 sensitivity`},flowSamples:{type:j,range:[5,30],step:1,default:15,desc:`How far each stroke is followed, in pixels. Higher joins gaps and drops short marks.`,visibleWhen:e=>e.mode===pm.FDOG},lineWidth:{type:j,range:[.1,5],step:.1,default:1.2,desc:`Dilate lines for thicker strokes`},cleanupRadius:{type:j,range:[0,3],step:1,default:1,desc:`Remove isolated noise pixels`},lineColor:{type:z,default:[0,0,0],desc:`Ink/line color`},bgColor:{type:z,default:[255,255,255],desc:`Background paper color`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},hm={mode:mm.mode.default,sigma:mm.sigma.default,k:mm.k.default,sharpness:mm.sharpness.default,threshold:mm.threshold.default,flowSamples:mm.flowSamples.default,lineWidth:mm.lineWidth.default,cleanupRadius:mm.cleanupRadius.default,lineColor:mm.lineColor.default,bgColor:mm.bgColor.default,palette:{...mm.palette.default,options:{levels:2}}},gm=30,_m=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
void main() {
  vec4 c = texture(u_source, v_uv);
  fragColor = vec4(0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b, 0.0, 0.0, 1.0);
}
`,eh=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
uniform vec2  u_axis;
uniform int   u_radius;
uniform float u_weights[61];
void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x), y = floor(px.y);
  float acc = 0.0;
  for (int k = -u_radius; k <= ${gm}; k++) {
    if (k > u_radius) break;
    float nx = clamp(x + float(k) * u_axis.x, 0.0, u_res.x - 1.0);
    float ny = clamp(y + float(k) * u_axis.y, 0.0, u_res.y - 1.0);
    acc += texture(u_input, vec2((nx + 0.5) / u_res.x, (ny + 0.5) / u_res.y)).r * u_weights[k + ${gm}];
  }
  fragColor = vec4(acc, 0.0, 0.0, 1.0);
}
`,th=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_blurA;
uniform sampler2D u_blurB;
uniform float u_sharpness;
uniform float u_threshold;
void main() {
  float a = texture(u_blurA, v_uv).r;
  float b = texture(u_blurB, v_uv).r;
  float d = a - b;
  float edge = d >= 0.0 ? 1.0 : 1.0 + tanh(u_sharpness * (d + u_threshold));
  fragColor = vec4(clamp(edge, 0.0, 1.0), 0.0, 0.0, 1.0);
}
`,nh=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
uniform float u_threshold;
float lumAt(float x, float y) {
  float cx = clamp(x, 0.0, u_res.x - 1.0);
  float cy = clamp(y, 0.0, u_res.y - 1.0);
  return texture(u_input, vec2((cx+0.5)/u_res.x, (cy+0.5)/u_res.y)).r;
}
void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x), y = floor(px.y);
  float a=lumAt(x-1.0,y-1.0), b=lumAt(x,y-1.0), c=lumAt(x+1.0,y-1.0);
  float d=lumAt(x-1.0,y),                        f=lumAt(x+1.0,y);
  float g=lumAt(x-1.0,y+1.0), h=lumAt(x,y+1.0), iv=lumAt(x+1.0,y+1.0);
  float gx = (c+2.0*f+iv)-(a+2.0*d+g);
  float gy = (g+2.0*h+iv)-(a+2.0*b+c);
  float mag = sqrt(gx*gx+gy*gy) * 255.0;
  fragColor = vec4(mag > u_threshold ? 0.0 : 1.0, 0.0, 0.0, 1.0);
}
`,rh=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
float lumAt(float x, float y) {
  return texture(u_input, vec2((clamp(x,0.0,u_res.x-1.0)+0.5)/u_res.x, (clamp(y,0.0,u_res.y-1.0)+0.5)/u_res.y)).r;
}
void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x), y = floor(px.y);
  float a=lumAt(x-1.0,y-1.0), b=lumAt(x,y-1.0), c=lumAt(x+1.0,y-1.0);
  float d=lumAt(x-1.0,y),                        f=lumAt(x+1.0,y);
  float g=lumAt(x-1.0,y+1.0), h=lumAt(x,y+1.0), iv=lumAt(x+1.0,y+1.0);
  float gx = (c+2.0*f+iv)-(a+2.0*d+g);
  float gy = (g+2.0*h+iv)-(a+2.0*b+c);
  float mag = sqrt(gx*gx+gy*gy);
  // Tangent = 90° rotated gradient (perpendicular to edge normal).
  vec2 t = mag > 1e-5 ? vec2(-gy, gx) / mag : vec2(1.0, 0.0);
  // Store tangent (RG) + magnitude (B) for ETF weighting.
  fragColor = vec4(t * 0.5 + 0.5, mag / 4.0, 1.0);
}
`,ih=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_tangent;
uniform vec2  u_res;
void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x), y = floor(px.y);
  vec4 self = texture(u_tangent, v_uv);
  vec2 tSelf = self.rg * 2.0 - 1.0;
  float mSelf = self.b;
  vec2 acc = vec2(0.0);
  float wSum = 0.0;
  for (int ky = -2; ky <= 2; ky++) {
    for (int kx = -2; kx <= 2; kx++) {
      float nx = clamp(x + float(kx), 0.0, u_res.x - 1.0);
      float ny = clamp(y + float(ky), 0.0, u_res.y - 1.0);
      vec4 n = texture(u_tangent, vec2((nx+0.5)/u_res.x, (ny+0.5)/u_res.y));
      vec2 tN = n.rg * 2.0 - 1.0;
      float mN = n.b;
      float wd = abs(dot(tSelf, tN));          // direction agreement
      float wm = (0.5 + mN) * (0.5 + mSelf);  // magnitude weighting
      float ws = exp(-float(kx*kx + ky*ky) / 4.0); // spatial falloff
      float w = wd * wm * ws;
      // Flip neighbour tangent if it points opposite to ours so the
      // averaging stays coherent.
      float sign = dot(tSelf, tN) >= 0.0 ? 1.0 : -1.0;
      acc += tN * sign * w;
      wSum += w;
    }
  }
  vec2 tNew = wSum > 1e-6 ? normalize(acc / wSum) : tSelf;
  fragColor = vec4(tNew * 0.5 + 0.5, mSelf, 1.0);
}
`,ah=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;    // luminance
uniform sampler2D u_tangent;  // ETF field
uniform vec2  u_res;
uniform float u_sigma;
uniform float u_k;
void main() {
  vec2 px = floor(v_uv * u_res);
  vec2 t = texture(u_tangent, v_uv).rg * 2.0 - 1.0;
  vec2 n = normalize(vec2(-t.y, t.x));
  float wide = u_sigma * u_k;
  int radius = int(min(${gm}.0, ceil(wide * 3.0)));
  float narrowSum = 0.0, narrowW = 0.0, wideSum = 0.0, wideW = 0.0;
  for (int i = -radius; i <= ${gm}; i++) {
    if (i > radius) break;
    float d = float(i);
    vec2 pos = clamp(px + n * d, vec2(0.0), u_res - vec2(1.0));
    float l = texture(u_input, (pos + 0.5) / u_res).r;
    float wn = exp(-(d * d) / (2.0 * u_sigma * u_sigma));
    float ww = exp(-(d * d) / (2.0 * wide * wide));
    narrowSum += l * wn; narrowW += wn;
    wideSum += l * ww; wideW += ww;
  }
  fragColor = vec4(0.5 + 0.5 * (narrowSum / narrowW - wideSum / wideW), 0.0, 0.0, 1.0);
}
`,oh=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;    // difference from the pass above
uniform sampler2D u_tangent;  // ETF field
uniform vec2  u_res;
uniform int   u_samples;
uniform float u_sharpness;
uniform float u_threshold;
vec2 tangentAt(vec2 pos) {
  return normalize(texture(u_tangent, (pos + 0.5) / u_res).rg * 2.0 - 1.0);
}
void main() {
  vec2 start = floor(v_uv * u_res);
  float sigma = float(u_samples) / 3.0;
  float acc = texture(u_input, v_uv).r, wSum = 1.0;
  for (int side = -1; side <= 1; side += 2) {
    vec2 pos = start;
    vec2 heading = tangentAt(start) * float(side);
    for (int i = 1; i <= 30; i++) {
      if (i > u_samples) break;
      pos += heading;
      if (any(lessThan(pos, vec2(0.0))) || any(greaterThan(pos, u_res - vec2(1.0)))) break;
      float w = exp(-float(i * i) / (2.0 * sigma * sigma));
      acc += texture(u_input, (pos + 0.5) / u_res).r * w;
      wSum += w;
      vec2 next = tangentAt(pos);
      heading = dot(next, heading) < 0.0 ? -next : next;
    }
  }
  float d = (acc / wSum - 0.5) * 2.0;
  // Half a byte of slack: flat areas are stored as 127 or 128, never 0.5.
  float edge = d >= -1.0 / 255.0 ? 1.0 : 1.0 + tanh(u_sharpness * (d + u_threshold));
  fragColor = vec4(clamp(edge, 0.0, 1.0), 0.0, 0.0, 1.0);
}
`,sh=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
uniform int   u_ceilR;
uniform float u_reach;
void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x), y = floor(px.y);
  float minVal = 1.0;
  for (int ky = -4; ky <= 4; ky++) {
    if (ky < -u_ceilR || ky > u_ceilR) continue;
    for (int kx = -4; kx <= 4; kx++) {
      if (kx < -u_ceilR || kx > u_ceilR) continue;
      if (sqrt(float(kx*kx+ky*ky)) > u_reach) continue;
      float nx = clamp(x+float(kx), 0.0, u_res.x-1.0);
      float ny = clamp(y+float(ky), 0.0, u_res.y-1.0);
      minVal = min(minVal, texture(u_input, vec2((nx+0.5)/u_res.x,(ny+0.5)/u_res.y)).r);
    }
  }
  fragColor = vec4(minVal, 0.0, 0.0, 1.0);
}
`,ch=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_edges;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_cleanupR;
uniform vec3  u_lineColor;
uniform vec3  u_bgColor;
float edgeAt(float x, float y) {
  return texture(u_edges, vec2((clamp(x,0.0,u_res.x-1.0)+0.5)/u_res.x, (clamp(y,0.0,u_res.y-1.0)+0.5)/u_res.y)).r;
}
void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x), y = floor(px.y);
  float self = edgeAt(x, y);
  bool isLine;
  if (self > 0.5) { isLine = false; }
  else if (u_cleanupR <= 0) { isLine = true; }
  else {
    int nb = 0;
    for (int ky = -3; ky <= 3; ky++) {
      if (ky < -u_cleanupR || ky > u_cleanupR) continue;
      for (int kx = -3; kx <= 3; kx++) {
        if (kx < -u_cleanupR || kx > u_cleanupR) continue;
        if (kx == 0 && ky == 0) continue;
        if (edgeAt(x+float(kx), y+float(ky)) < 0.5) nb++;
      }
    }
    isLine = nb >= 2;
  }
  fragColor = vec4(isLine ? u_lineColor : u_bgColor, texture(u_source, v_uv).a);
}
`,lh=null,uh=e=>{let t=Math.min(gm,Math.max(1,Math.ceil(e*3))),n=new Float32Array(61),r=0;for(let i=-t;i<=t;i++){let t=Math.exp(-(i*i)/(2*e*e));n[i+gm]=t,r+=t}for(let e=-t;e<=t;e++)n[e+gm]/=r;return{radius:t,weights:n}},dh=(e,t,n,r,i,a,o,s,c)=>{let{radius:l,weights:d}=uh(c);u(e,i,o,s,n.blur,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,r.tex),e.uniform1i(n.blur.uniforms.u_input,0),e.uniform2f(n.blur.uniforms.u_res,o,s),e.uniform2f(n.blur.uniforms.u_axis,1,0),e.uniform1i(n.blur.uniforms.u_radius,l),e.uniform1fv(n.blur.uniforms.u_weights,d)},t),u(e,a,o,s,n.blur,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,i.tex),e.uniform1i(n.blur.uniforms.u_input,0),e.uniform2f(n.blur.uniforms.u_res,o,s),e.uniform2f(n.blur.uniforms.u_axis,0,1),e.uniform1i(n.blur.uniforms.u_radius,l),e.uniform1fv(n.blur.uniforms.u_weights,d)},t)},fh=H({name:`Line Art`,func:(e,t=hm)=>{let{mode:n,sigma:r,k:i,sharpness:o,threshold:l,flowSamples:f,lineWidth:p,cleanupRadius:m,lineColor:h,bgColor:g,palette:_}=t,v=e.width,x=e.height,S=Math.max(0,p-1),C=Math.ceil(S),w=S+.35;if(I()&&t._webglAcceleration!==!1){let t=F();if(t){let{gl:s,canvas:c}=t,y=(e=>lh||={luma:a(e,_m,[`u_source`]),blur:a(e,eh,[`u_input`,`u_res`,`u_axis`,`u_radius`,`u_weights`]),xdog:a(e,th,[`u_blurA`,`u_blurB`,`u_sharpness`,`u_threshold`]),sobel:a(e,nh,[`u_input`,`u_res`,`u_threshold`]),tangent:a(e,rh,[`u_input`,`u_res`]),etf:a(e,ih,[`u_tangent`,`u_res`]),normalDog:a(e,ah,[`u_input`,`u_tangent`,`u_res`,`u_sigma`,`u_k`]),flowLine:a(e,oh,[`u_input`,`u_tangent`,`u_res`,`u_samples`,`u_sharpness`,`u_threshold`]),dilate:a(e,sh,[`u_input`,`u_res`,`u_ceilR`,`u_reach`]),render:a(e,ch,[`u_edges`,`u_source`,`u_res`,`u_cleanupR`,`u_lineColor`,`u_bgColor`])})(s),b=P(s);G(c,v,x);let S=W(s,`lineArt:source`,v,x);U(s,S,e);let T=W(s,`lineArt:luma`,v,x),E=W(s,`lineArt:blurTemp`,v,x),D=W(s,`lineArt:blurA`,v,x),O=W(s,`lineArt:blurB`,v,x),k=W(s,`lineArt:edge`,v,x),A=W(s,`lineArt:dilate`,v,x);if(u(s,T,v,x,y.luma,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,S.tex),s.uniform1i(y.luma.uniforms.u_source,0)},b),n===pm.SOBEL)u(s,k,v,x,y.sobel,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,T.tex),s.uniform1i(y.sobel.uniforms.u_input,0),s.uniform2f(y.sobel.uniforms.u_res,v,x),s.uniform1f(y.sobel.uniforms.u_threshold,l*100)},b);else if(n===pm.FDOG){let e=W(s,`lineArt:tangentA`,v,x),t=W(s,`lineArt:tangentB`,v,x),n=W(s,`lineArt:normalDog`,v,x);u(s,e,v,x,y.tangent,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,T.tex),s.uniform1i(y.tangent.uniforms.u_input,0),s.uniform2f(y.tangent.uniforms.u_res,v,x)},b);let a=e,c=t;for(let e=0;e<3;e++)u(s,c,v,x,y.etf,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,a.tex),s.uniform1i(y.etf.uniforms.u_tangent,0),s.uniform2f(y.etf.uniforms.u_res,v,x)},b),[a,c]=[c,a];let d=a;u(s,n,v,x,y.normalDog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,T.tex),s.uniform1i(y.normalDog.uniforms.u_input,0),s.activeTexture(s.TEXTURE1),s.bindTexture(s.TEXTURE_2D,d.tex),s.uniform1i(y.normalDog.uniforms.u_tangent,1),s.uniform2f(y.normalDog.uniforms.u_res,v,x),s.uniform1f(y.normalDog.uniforms.u_sigma,r),s.uniform1f(y.normalDog.uniforms.u_k,i)},b),u(s,k,v,x,y.flowLine,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,n.tex),s.uniform1i(y.flowLine.uniforms.u_input,0),s.activeTexture(s.TEXTURE1),s.bindTexture(s.TEXTURE_2D,d.tex),s.uniform1i(y.flowLine.uniforms.u_tangent,1),s.uniform2f(y.flowLine.uniforms.u_res,v,x),s.uniform1i(y.flowLine.uniforms.u_samples,Math.max(3,Math.min(30,Math.round(f)))),s.uniform1f(y.flowLine.uniforms.u_sharpness,o),s.uniform1f(y.flowLine.uniforms.u_threshold,l)},b)}else dh(s,b,y,T,E,D,v,x,r),dh(s,b,y,T,E,O,v,x,r*i),u(s,k,v,x,y.xdog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,D.tex),s.uniform1i(y.xdog.uniforms.u_blurA,0),s.activeTexture(s.TEXTURE1),s.bindTexture(s.TEXTURE_2D,O.tex),s.uniform1i(y.xdog.uniforms.u_blurB,1),s.uniform1f(y.xdog.uniforms.u_sharpness,o),s.uniform1f(y.xdog.uniforms.u_threshold,l)},b);let j=k;p>1&&(u(s,A,v,x,y.dilate,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,k.tex),s.uniform1i(y.dilate.uniforms.u_input,0),s.uniform2f(y.dilate.uniforms.u_res,v,x),s.uniform1i(y.dilate.uniforms.u_ceilR,Math.min(4,C)),s.uniform1f(y.dilate.uniforms.u_reach,w)},b),j=A),u(s,null,v,x,y.render,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,j.tex),s.uniform1i(y.render.uniforms.u_edges,0),s.activeTexture(s.TEXTURE1),s.bindTexture(s.TEXTURE_2D,S.tex),s.uniform1i(y.render.uniforms.u_source,1),s.uniform2f(y.render.uniforms.u_res,v,x),s.uniform1i(y.render.uniforms.u_cleanupR,Math.min(3,Math.max(0,Math.round(m)))),s.uniform3f(y.render.uniforms.u_lineColor,h[0]/255,h[1]/255,h[2]/255),s.uniform3f(y.render.uniforms.u_bgColor,g[0]/255,g[1]/255,g[2]/255)},b);let M=B(c,v,x);if(M){let e=Y(_),t=e?M:d(M,v,x,_);if(t)return K(`Line Art`,`WebGL2`,`${n} σ=${r}${n===pm.FDOG?` flow`:``}${e?``:`+palettePass`}`),t}}}s(`Line Art`,!1,`fallback JS`);let T=V(e,!1),E=e.getContext(`2d`),D=T.getContext(`2d`);if(!E||!D)return e;let O=E.getImageData(0,0,v,x).data,k=c(O,v,x),A=new Float32Array(v*x);for(let e=0;e<k.length;e++)A[e]=k[e]/255;let j=(e,t)=>{let n=Math.min(gm,Math.max(1,Math.ceil(t*3))),r=new Float32Array(n*2+1),i=0;for(let e=-n;e<=n;e++)r[e+n]=Math.exp(-(e*e)/(2*t*t)),i+=r[e+n];for(let e=0;e<r.length;e++)r[e]/=i;let a=new Float32Array(v*x);for(let t=0;t<x;t++)for(let i=0;i<v;i++){let o=0;for(let a=-n;a<=n;a++)o+=e[t*v+Math.max(0,Math.min(v-1,i+a))]*r[a+n];a[t*v+i]=o}let o=new Float32Array(v*x);for(let e=0;e<x;e++)for(let t=0;t<v;t++){let i=0;for(let o=-n;o<=n;o++)i+=a[Math.max(0,Math.min(x-1,e+o))*v+t]*r[o+n];o[e*v+t]=i}return o},M;if(n===pm.SOBEL){let e=l*100;M=new Float32Array(v*x);for(let t=0;t<x;t++)for(let n=0;n<v;n++){let r=(e,r)=>A[Math.max(0,Math.min(x-1,t+r))*v+Math.max(0,Math.min(v-1,n+e))],i=r(1,-1)+2*r(1,0)+r(1,1)-r(-1,-1)-2*r(-1,0)-r(-1,1),a=r(-1,1)+2*r(0,1)+r(1,1)-r(-1,-1)-2*r(0,-1)-r(1,-1),o=Math.sqrt(i*i+a*a)*255;M[t*v+n]=o>e?0:1}}else{let e=j(A,r),t=j(A,r*i);M=new Float32Array(v*x);for(let n=0;n<v*x;n++){let r=e[n]-t[n];M[n]=r>=0?1:Math.max(0,Math.min(1,1+Math.tanh(o*(r+l))))}}let N=M;if(p>1){N=new Float32Array(v*x);for(let e=0;e<x;e++)for(let t=0;t<v;t++){let n=1;for(let r=-C;r<=C;r++)for(let i=-C;i<=C;i++)Math.hypot(i,r)>w||(n=Math.min(n,M[Math.max(0,Math.min(x-1,e+r))*v+Math.max(0,Math.min(v-1,t+i))]));N[e*v+t]=n}}if(m>0){let e=new Float32Array(v*x);for(let t=0;t<x;t++)for(let n=0;n<v;n++){if(N[t*v+n]>.5){e[t*v+n]=1;continue}let r=0;for(let e=-m;e<=m;e++)for(let i=-m;i<=m;i++)(i!==0||e!==0)&&N[Math.max(0,Math.min(x-1,t+e))*v+Math.max(0,Math.min(v-1,n+i))]<.5&&r++;e[t*v+n]=r>=2?0:1}N=e}let ee=new Uint8ClampedArray(O.length);for(let e=0;e<x;e++)for(let t=0;t<v;t++){let n=L(t,e,v),r=N[e*v+t]<.5?h:g,i=b(_,y(r[0],r[1],r[2],255),_.options,!1);gn(ee,n,i[0],i[1],i[2],O[n+3])}return D.putImageData(new ImageData(ee,v,x),0,0),T},optionTypes:mm,options:hm,defaults:hm}),ph=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_intensity;
uniform float u_falseColor;
uniform float u_foliageResponse;
uniform float u_skySuppression;
uniform float u_contrast;
uniform float u_grain;

vec3 srgbToLinear(vec3 encoded) {
  vec3 low = encoded / 12.92;
  vec3 high = pow((encoded + 0.055) / 1.055, vec3(2.4));
  return mix(low, high, step(vec3(0.04045), encoded));
}

vec3 linearToSrgb(vec3 linear) {
  vec3 low = linear * 12.92;
  vec3 high = 1.055 * pow(max(linear, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
  return mix(low, high, step(vec3(0.0031308), linear));
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 src = srgbToLinear(c.rgb);
  float luma = dot(src, vec3(0.2126, 0.7152, 0.0722));
  float greenExcess = max(0.0, src.g - (src.r + src.b) * 0.5);
  float skyLikelihood = smoothstep(0.02, 0.3, src.b - max(src.r, src.g));
  float estimatedNir = clamp(
    luma * 0.6 + src.r * 0.25 + src.g * 0.15
      + greenExcess * 1.4 * max(0.0, u_foliageResponse),
    0.0, 1.0
  );
  estimatedNir *= 1.0 - skyLikelihood * clamp(u_skySuppression, 0.0, 1.0);

  vec3 monochrome = vec3(estimatedNir);
  vec3 colorInfrared = vec3(estimatedNir, src.r, src.g);
  vec3 film = mix(monochrome, colorInfrared, clamp(u_falseColor, 0.0, 1.0));
  // Contrast and grain act on density, near enough the encoded value. In linear
  // light the pivot of a half is a bright tone, and all shadows would go black.
  film = linearToSrgb(film);
  film = clamp((film - vec3(0.5)) * u_contrast + vec3(0.5), 0.0, 1.0);

  vec2 pixel = floor(v_uv * u_res);
  float densityGrain = (hash12(pixel) + hash12(pixel * 1.731 + 19.17) - 1.0) * u_grain;
  film = srgbToLinear(clamp(film + vec3(densityGrain), 0.0, 1.0));
  vec3 blended = mix(src, film, clamp(u_intensity, 0.0, 1.0));
  fragColor = vec4(clamp(linearToSrgb(blended), 0.0, 1.0), c.a);
}
`,mh=null,hh=(e,t,n,r,i,o,s,c,l)=>{let d=F();if(!d)return null;let{gl:f,canvas:p}=d,m=(e=>mh||={prog:a(e,ph,[`u_source`,`u_res`,`u_intensity`,`u_falseColor`,`u_foliageResponse`,`u_skySuppression`,`u_contrast`,`u_grain`])})(f),h=P(f);G(p,t,n);let g=W(f,`infrared:source`,t,n);return U(f,g,e),u(f,null,t,n,m.prog,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,g.tex),f.uniform1i(m.prog.uniforms.u_source,0),f.uniform2f(m.prog.uniforms.u_res,t,n),f.uniform1f(m.prog.uniforms.u_intensity,r),f.uniform1f(m.prog.uniforms.u_falseColor,i),f.uniform1f(m.prog.uniforms.u_foliageResponse,o),f.uniform1f(m.prog.uniforms.u_skySuppression,s),f.uniform1f(m.prog.uniforms.u_contrast,c),f.uniform1f(m.prog.uniforms.u_grain,l)},h),B(p,t,n)},gh={intensity:{type:j,range:[0,1],step:.05,default:.9,desc:`Blend from the visible source into the estimated infrared rendering`},falseColor:{type:j,range:[0,1],step:.05,default:.85,desc:`Blend from monochrome Wood effect into Aerochrome-style NIR/red/green channel mapping`},foliageResponse:{type:j,range:[0,2],step:.05,default:1,desc:`How strongly visible green-excess materials contribute to the estimated near-infrared band`},skySuppression:{type:j,range:[0,1],step:.05,default:.65,desc:`Darken blue-dominant sky proxies in the estimated near-infrared band`},contrast:{type:j,range:[.5,2],step:.05,default:1.15,desc:`Film-density contrast applied after infrared channel mapping`},grain:{type:j,range:[0,.12],step:.005,default:.015,desc:`Fine deterministic film-density grain`},palette:{type:q,default:w,desc:`Optional output palette quantization`}},_h={intensity:gh.intensity.default,falseColor:gh.falseColor.default,foliageResponse:gh.foliageResponse.default,skySuppression:gh.skySuppression.default,contrast:gh.contrast.default,grain:gh.grain.default,palette:{...gh.palette.default,options:{levels:256}}},eg=H({name:`Infrared`,func:(e,t=_h)=>{let{intensity:n,falseColor:r,foliageResponse:i,skySuppression:a,contrast:o,grain:s,palette:c}={..._h,...t},l=e.width,u=e.height,f=hh(e,l,u,n,r,i,a,o,s);if(!f)return e;let p=Y(c),m=p?f:d(f,l,u,c);return K(`Infrared`,`WebGL2`,`intensity=${n}${p?``:`+palettePass`}`),m??e},optionTypes:gh,options:_h,defaults:_h,description:`Estimated visible-RGB infrared film response with monochrome Wood effect and Aerochrome-style channel mapping`,requiresGL:!0}),tg=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_pixelSize;
uniform int   u_layout;       // 0 STRIPE, 1 PENTILE, 2 DIAMOND
uniform float u_brightness;
uniform float u_gapDarkness;
uniform float u_levels;

float diamondDistance(vec2 p, vec2 center) {
  return abs(p.x - center.x) + abs(p.y - center.y);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  // JS-y space to match the CPU reference.
  float y = u_res.y - 1.0 - floor(px.y);

  float halfP = floor(u_pixelSize / 2.0);

  // Sample the cell-centre source pixel.
  float gx = floor(x / u_pixelSize) * u_pixelSize + halfP;
  float gy = floor(y / u_pixelSize) * u_pixelSize + halfP;
  gx = min(u_res.x - 1.0, gx);
  gy = min(u_res.y - 1.0, gy);
  vec4 cellSample = texture(u_source, vec2((gx + 0.5) / u_res.x, 1.0 - (gy + 0.5) / u_res.y));
  vec3 src = cellSample.rgb * cellSample.a * 255.0;

  vec2 local = vec2(mod(x, u_pixelSize), mod(y, u_pixelSize)) / u_pixelSize;
  float cellX = floor(x / u_pixelSize);
  float cellY = floor(y / u_pixelSize);
  float matrix = 0.12 * (1.0 - u_gapDarkness);
  float alpha = texture(u_source, vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y)).a;

  vec3 rgb = vec3(0.0);
  if (u_layout == 0) {
    float stripe = local.x * 3.0;
    float withinStripe = fract(stripe);
    bool matrixGap = local.y < 0.06 || local.y > 0.94 || withinStripe < 0.06 || withinStripe > 0.94;
    if (matrixGap) rgb = vec3(matrix * 255.0);
    else if (stripe < 1.0) rgb.r = src.r * u_brightness;
    else if (stripe < 2.0) rgb.g = src.g * u_brightness;
    else rgb.b = src.b * u_brightness;
  } else if (u_layout == 1) {
    bool matrixGap = local.x < 0.06 || local.x > 0.94 || local.y < 0.06 || local.y > 0.94
      || abs(local.x - 0.5) < 0.05;
    if (matrixGap) rgb = vec3(matrix * 255.0);
    else if (local.x >= 0.5) rgb.g = src.g * u_brightness;
    else if (mod(cellX + cellY, 2.0) < 0.5) rgb.r = src.r * u_brightness;
    else rgb.b = src.b * u_brightness;
  } else {
    if (diamondDistance(local, vec2(0.5, 0.25)) <= 0.18
        || diamondDistance(local, vec2(0.5, 0.75)) <= 0.18) {
      rgb.g = src.g * u_brightness;
    } else if (diamondDistance(local, vec2(0.25, 0.5)) <= 0.22) {
      rgb.r = src.r * u_brightness;
    } else if (diamondDistance(local, vec2(0.75, 0.5)) <= 0.22) {
      rgb.b = src.b * u_brightness;
    } else {
      rgb = vec3(matrix * 255.0);
    }
  }

  rgb = clamp(rgb, 0.0, 255.0) / 255.0;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, alpha);
}
`,ng=null,rg={STRIPE:0,PENTILE:1,DIAMOND:2},ig=(e,t,n,r,i,o,s,c)=>{let l=rg[i];if(l===void 0)return null;let d=F();if(!d)return null;let{gl:f,canvas:p}=d,m=(e=>ng||={prog:a(e,tg,[`u_source`,`u_res`,`u_pixelSize`,`u_layout`,`u_brightness`,`u_gapDarkness`,`u_levels`])})(f),h=P(f);G(p,t,n);let g=W(f,`lcdDisplay:source`,t,n);return U(f,g,e),u(f,null,t,n,m.prog,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,g.tex),f.uniform1i(m.prog.uniforms.u_source,0),f.uniform2f(m.prog.uniforms.u_res,t,n),f.uniform1f(m.prog.uniforms.u_pixelSize,r),f.uniform1i(m.prog.uniforms.u_layout,l),f.uniform1f(m.prog.uniforms.u_brightness,o),f.uniform1f(m.prog.uniforms.u_gapDarkness,s),f.uniform1f(m.prog.uniforms.u_levels,c)},h),B(p,t,n)},ag={STRIPE:`STRIPE`,PENTILE:`PENTILE`,DIAMOND:`DIAMOND`},og={pixelSize:{type:j,range:[4,24],step:1,default:9,desc:`Logical pixel-cell size in output pixels`},subpixelLayout:{type:e,options:[{name:`RGB Stripe`,value:ag.STRIPE},{name:`PenTile`,value:ag.PENTILE},{name:`Diamond`,value:ag.DIAMOND}],default:ag.STRIPE,desc:`Emitter topology: equal RGB stripes, shared-chroma RGBG, or diamond-shaped RGBG`},brightness:{type:j,range:[.5,2],step:.05,default:1.6,desc:`Emitting-subpixel brightness multiplier`},gapDarkness:{type:j,range:[0,1],step:.05,default:.65,desc:`Black-matrix darkness between emitting subpixels`},palette:{type:q,default:w,desc:`Optional final palette mapping after subpixel rendering`}},sg={pixelSize:og.pixelSize.default,subpixelLayout:og.subpixelLayout.default,brightness:og.brightness.default,gapDarkness:og.gapDarkness.default,palette:{...og.palette.default,options:{levels:256}}},cg=H({name:`LCD Display`,func:(e,t=sg)=>{let n={...sg,...t},{pixelSize:r,subpixelLayout:i,brightness:a,gapDarkness:o,palette:s}={...n,pixelSize:ht(n.pixelSize,sg.pixelSize,4,24,!0),subpixelLayout:pt(n.subpixelLayout,[ag.STRIPE,ag.PENTILE,ag.DIAMOND],sg.subpixelLayout),brightness:ht(n.brightness,sg.brightness,.5,2),gapDarkness:ht(n.gapDarkness,sg.gapDarkness,0,1),palette:mt(n.palette,sg.palette)},c=e.width,l=e.height,u=s?.options,f=s?.name===`nearest`,p=f?u?.levels??256:256,m=ig(e,c,l,r,i,a,o,p);if(!m)return e;let h=f?m:d(m,c,l,s);return K(`LCD Display`,`WebGL2`,`layout=${i}${f?` levels=${p}`:`+palettePass`}`),h??e},optionTypes:og,options:sg,defaults:sg,description:`Magnified display-emitter proxy with equal RGB stripe, shared-chroma PenTile RGBG, and diamond-shaped RGBG layouts`,requiresGL:!0}),lg=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_stripWidth;
uniform float u_cosA;
uniform float u_sinA;
uniform float u_viewAngle;
uniform int   u_viewCount;
uniform float u_parallax;
uniform float u_crosstalk;
uniform float u_lensStrength;

vec4 samplePx(vec2 sourcePx) {
  vec2 p = clamp(sourcePx, vec2(0.0), u_res - vec2(1.0));
  // Keep the normalized coordinate and Y flip before selecting a texel.
  // Hardware nearest sampling can otherwise round across a view boundary.
  vec2 uv = vec2((p.x + 0.5) / u_res.x, 1.0 - (p.y + 0.5) / u_res.y);
  ivec2 at = ivec2(clamp(uv, 0.0, 1.0) * u_res);
  return texelFetch(u_source, clamp(at, ivec2(0), ivec2(u_res) - 1), 0);
}

float viewPosition(float slot) {
  return slot / max(float(u_viewCount - 1), 1.0) * 2.0 - 1.0;
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  vec2 sourcePx = vec2(jsX, jsY);
  vec2 lensNormal = vec2(u_cosA, u_sinA);
  float projection = dot(sourcePx, lensNormal);
  float lensPhase = fract(projection / max(u_stripWidth, 1.0));
  float viewPhase = fract(lensPhase + u_viewAngle * 0.5);
  float slot = min(float(u_viewCount - 1), floor(viewPhase * float(u_viewCount)));

  vec4 center = samplePx(sourcePx);
  float depth = 0.2126 * center.r + 0.7152 * center.g + 0.0722 * center.b;
  float depthScale = 0.25 + depth * 0.75;
  float offset = viewPosition(slot) * u_parallax * depthScale;
  vec3 selected = samplePx(sourcePx + lensNormal * offset).rgb;

  float previousSlot = max(0.0, slot - 1.0);
  float nextSlot = min(float(u_viewCount - 1), slot + 1.0);
  vec3 neighbours = 0.5 * (
    samplePx(sourcePx + lensNormal * viewPosition(previousSlot) * u_parallax * depthScale).rgb +
    samplePx(sourcePx + lensNormal * viewPosition(nextSlot) * u_parallax * depthScale).rgb
  );
  vec3 interlaced = mix(selected, neighbours, u_crosstalk);

  float lensX = lensPhase * 2.0 - 1.0;
  float centerHighlight = pow(max(0.0, 1.0 - lensX * lensX), 12.0);
  float transmission = 1.0 - u_lensStrength * 0.16 * lensX * lensX
    + u_lensStrength * 0.05 * centerHighlight;
  fragColor = vec4(clamp(interlaced * transmission, 0.0, 1.0), center.a);
}
`,ug=null,dg=(e,t,n,r,i,o,s,c,l,d)=>{let f=F();if(!f)return null;let{gl:p,canvas:m}=f,h=(e=>ug||={prog:a(e,lg,[`u_source`,`u_res`,`u_stripWidth`,`u_cosA`,`u_sinA`,`u_viewAngle`,`u_viewCount`,`u_parallax`,`u_crosstalk`,`u_lensStrength`])})(p),g=P(p);G(m,t,n);let _=W(p,`lenticular:source`,t,n);return U(p,_,e),u(p,null,t,n,h.prog,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,_.tex),p.uniform1i(h.prog.uniforms.u_source,0),p.uniform2f(h.prog.uniforms.u_res,t,n),p.uniform1f(h.prog.uniforms.u_stripWidth,r),p.uniform1f(h.prog.uniforms.u_cosA,Math.cos(i)),p.uniform1f(h.prog.uniforms.u_sinA,Math.sin(i)),p.uniform1f(h.prog.uniforms.u_viewAngle,Math.max(-1,Math.min(1,o))),p.uniform1i(h.prog.uniforms.u_viewCount,Math.max(2,Math.min(12,Math.round(s)))),p.uniform1f(h.prog.uniforms.u_parallax,Math.max(0,Math.min(24,c))),p.uniform1f(h.prog.uniforms.u_crosstalk,Math.max(0,Math.min(.5,l))),p.uniform1f(h.prog.uniforms.u_lensStrength,Math.max(0,Math.min(1,d)))},g),B(m,t,n)},fg={stripWidth:{type:j,range:[6,48],step:1,default:18,desc:`Lenticule pitch in output pixels`},angle:{type:j,range:[0,180],step:1,default:0,desc:`Orientation of the parallel cylindrical lenses`},viewAngle:{type:j,range:[-1,1],step:.01,default:0,desc:`Normalized viewing angle through the lens sheet`},viewCount:{type:j,range:[2,12],step:1,default:6,desc:`Synthetic source views interlaced beneath each lenticule`},parallax:{type:j,range:[0,24],step:.5,default:6,desc:`Maximum source displacement between synthetic views`},crosstalk:{type:j,range:[0,.5],step:.01,default:.12,desc:`Leakage from the neighboring interlaced views`},lensStrength:{type:j,range:[0,1],step:.01,default:.3,desc:`Cylindrical lens transmission and highlight strength`},palette:{type:q,default:w,desc:`Optional final palette mapping after the lens-sheet simulation`}},pg={stripWidth:fg.stripWidth.default,angle:fg.angle.default,viewAngle:fg.viewAngle.default,viewCount:fg.viewCount.default,parallax:fg.parallax.default,crosstalk:fg.crosstalk.default,lensStrength:fg.lensStrength.default,palette:{...fg.palette.default,options:{levels:256}}},mg=H({name:`Lenticular`,func:(e,t=pg)=>{let{stripWidth:n,angle:r,viewAngle:i,viewCount:a,parallax:o,crosstalk:s,lensStrength:c,palette:l}={...pg,...t},u=e.width,f=e.height,p=dg(e,u,f,n,r*Math.PI/180,i,a,o,s,c);if(!p)return e;let m=Y(l),h=m?p:d(p,u,f,l);return K(`Lenticular`,`WebGL2`,`pitch=${n} views=${a} angle=${i}${m?``:`+palettePass`}`),h??e},optionTypes:fg,options:pg,defaults:pg,description:`Single-image lenticular-sheet proxy with synthetic interlaced views, viewing-angle selection, cylindrical transmission, and crosstalk`,requiresGL:!0}),hg={tearOffset:{type:j,range:[0,100],step:1,default:20,desc:`Horizontal shift of torn scan lines`},tearPosition:{type:j,range:[0,1],step:.01,default:.5,desc:`Vertical position of the tear`},fieldShift:{type:j,range:[0,20],step:1,default:3,desc:`Interlace field displacement`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:12,desc:`Preview animation frame rate`},animate:{type:ct,label:`Animate`,toggle:!0,desc:`Start or stop frame-varying interlace tearing`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)}},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},gg={tearOffset:hg.tearOffset.default,tearPosition:hg.tearPosition.default,fieldShift:hg.fieldShift.default,animSpeed:hg.animSpeed.default,palette:{...hg.palette.default,options:{levels:256}}},_g=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_tearOffset;
uniform float u_tearY;
uniform float u_fieldShift;
uniform float u_seed;
uniform float u_levels;

float hash1(float n) {
  return fract(sin(n * 12.9898 + u_seed) * 43758.5453);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float isOdd = mod(y, 2.0);
  float baseShift = isOdd == 1.0 ? u_fieldShift : 0.0;

  float tearShift = 0.0;
  if (y > u_tearY) {
    tearShift = u_tearOffset + floor(hash1(y) * u_tearOffset * 0.3);
  } else if (abs(y - u_tearY) < 5.0) {
    float fade = 1.0 - abs(y - u_tearY) / 5.0;
    tearShift = floor(u_tearOffset * fade + hash1(y + 7.0) * 10.0);
  }

  float totalShift = baseShift + tearShift;
  float srcX = mod(x - totalShift, u_res.x);
  if (srcX < 0.0) srcX += u_res.x;

  vec2 suv = vec2((floor(srcX) + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 c = texture(u_source, suv);
  vec3 rgb = c.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), c.a);
}
`,e_=null,t_=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},n_=H({name:`Interlace Tear`,func:(e,t=gg)=>{let{tearOffset:n,tearPosition:r,fieldShift:i,palette:o}=t,c=t._frameIndex||0,l=e.width,f=e.height,p=Math.round(f*r);if(I()&&t._webglAcceleration!==!1){let t=F();if(t){let{gl:r,canvas:s}=t,m=(e=>e_||={tear:a(e,_g,[`u_source`,`u_res`,`u_tearOffset`,`u_tearY`,`u_fieldShift`,`u_seed`,`u_levels`])})(r),h=P(r);G(s,l,f);let g=W(r,`interlaceTear:source`,l,f);U(r,g,e),u(r,null,l,f,m.tear,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,g.tex),r.uniform1i(m.tear.uniforms.u_source,0),r.uniform2f(m.tear.uniforms.u_res,l,f),r.uniform1f(m.tear.uniforms.u_tearOffset,n),r.uniform1f(m.tear.uniforms.u_tearY,p),r.uniform1f(m.tear.uniforms.u_fieldShift,i),r.uniform1f(m.tear.uniforms.u_seed,(c*7919+31337)%1e6*.001);let e=Y(o),t=o.options;r.uniform1f(m.tear.uniforms.u_levels,e?t?.levels??256:256)},h);let _=B(s,l,f);if(_){let e=Y(o),t=e?_:d(_,l,f,o);if(t)return K(`Interlace Tear`,`WebGL2`,`tearOff=${n}${e?``:`+palettePass`}`),t}}}s(`Interlace Tear`,!1,`fallback JS`);let m=V(e,!1),h=e.getContext(`2d`),g=m.getContext(`2d`);if(!h||!g)return e;let _=h.getImageData(0,0,l,f).data,v=new Uint8ClampedArray(_.length),x=t_(c*7919+31337);for(let e=0;e<f;e++){let t=e%2==1?i:0,r=0;e>p?r=n+Math.round(x()*n*.3):Math.abs(e-p)<5&&(r=Math.round(n*(1-Math.abs(e-p)/5)+x()*10));let a=t+r;for(let t=0;t<l;t++){let n=((t-a)%l+l)%l,r=L(n,e,l),i=L(t,e,l),s=b(o,y(_[r],_[r+1],_[r+2],_[r+3]),o.options,!1);gn(v,i,s[0],s[1],s[2],_[r+3])}}return g.putImageData(new ImageData(v,l,f),0,0),m},optionTypes:hg,options:gg,defaults:gg,temporal:!0}),r_={tileSize:{type:j,range:[4,40],step:1,default:12,desc:`Tile size in pixels`},groutWidth:{type:j,range:[1,6],step:1,default:2,desc:`Gap between tiles`},groutColor:{type:z,default:[60,55,50],desc:`Grout/mortar color`},jitter:{type:j,range:[0,1],step:.05,default:.2,label:`Brightness variation`,desc:`Per-tile brightness variation`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},i_={tileSize:r_.tileSize.default,groutWidth:r_.groutWidth.default,groutColor:r_.groutColor.default,jitter:r_.jitter.default,palette:{...r_.palette.default,options:{levels:256}}},a_=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_tiles;
uniform vec2  u_res;
uniform vec2  u_tileGridRes;
uniform float u_tileSize;
uniform float u_cellSize;
uniform vec3  u_groutColor;

vec4 samplePx(float sx, float sy) {
  float cx = clamp(floor(sx), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy), 0.0, u_res.y - 1.0);
  return texture(u_source, vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y));
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float cellX = floor(x / u_cellSize);
  float cellY = floor(y / u_cellSize);
  float localX = x - cellX * u_cellSize;
  float localY = y - cellY * u_cellSize;
  vec4 source = samplePx(x, y);

  // Grout zone: pixels past tileSize within the cell.
  if (localX >= u_tileSize || localY >= u_tileSize) {
    fragColor = vec4(u_groutColor, source.a);
    return;
  }

  vec2 tileUv = vec2((cellX + 0.5) / u_tileGridRes.x, 1.0 - (cellY + 0.5) / u_tileGridRes.y);
  vec3 rgb = texture(u_tiles, tileUv).rgb;
  fragColor = vec4(rgb, source.a);
}
`,o_=null,s_=(e,t,n,r)=>{let i=typeof e==`number`?e:NaN;return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},c_=(e,t)=>{let n=Math.imul(e,1664525)+Math.imul(t,0x3c6ef35f)+42>>>0;return n=(n^n>>>16)>>>0,n=Math.imul(n,0x85ebca77)>>>0,((n=(n^n>>>13)>>>0)&0xffffff)/16777216},l_=H({name:`Mosaic Tile`,func:(e,t=i_)=>{let n=Math.round(s_(t.tileSize,i_.tileSize,4,40)),r=Math.round(s_(t.groutWidth,i_.groutWidth,1,6)),i=((e,t)=>Array.isArray(e)&&e.length>=3&&e.slice(0,3).every(e=>typeof e==`number`&&Number.isFinite(e))?e.slice(0,3).map(e=>Math.max(0,Math.min(255,e))):t)(t.groutColor,i_.groutColor),o=s_(t.jitter,i_.jitter,0,1),c=t.palette??i_.palette,l=e.width,f=e.height,p=n+r,m=e.getContext(`2d`,{willReadFrequently:!0});if(!m)return e;let h=m.getImageData(0,0,l,f).data,g=Math.ceil(l/p),_=Math.ceil(f/p),v=V(e,!1);v.width=g,v.height=_;let y=v.getContext(`2d`);if(!y)return e;let b=y.createImageData(g,_);for(let e=0;e<_;e++)for(let t=0;t<g;t++){let r=t*p,i=e*p,a=Math.min(l,r+n),s=Math.min(f,i+n),c=0,u=0,d=0,m=0;for(let e=i;e<s;e++)for(let t=r;t<a;t++){let n=L(t,e,l),r=h[n+3]/255;c+=h[n]/255*r,u+=h[n+1]/255*r,d+=h[n+2]/255*r,m+=r}if(m>1e-5?(c/=m,u/=m,d/=m):(c=0,u=0,d=0),o>0){let n=(c_(t,e)-.5)*o*(40/255);c=Math.max(0,Math.min(1,c+n)),u=Math.max(0,Math.min(1,u+n)),d=Math.max(0,Math.min(1,d+n))}let _=(e*g+t)*4;b.data[_]=Math.round(c*255),b.data[_+1]=Math.round(u*255),b.data[_+2]=Math.round(d*255),b.data[_+3]=255}if(y.putImageData(b,0,0),I()&&t._webglAcceleration!==!1){let t=F();if(t){let{gl:r,canvas:o}=t,s=(e=>o_||={mt:a(e,a_,[`u_source`,`u_tiles`,`u_res`,`u_tileGridRes`,`u_tileSize`,`u_cellSize`,`u_groutColor`])})(r),m=P(r);G(o,l,f);let h=W(r,`mosaicTile:source`,l,f),y=W(r,`mosaicTile:tiles`,g,_);U(r,h,e),U(r,y,v),u(r,null,l,f,s.mt,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,h.tex),r.uniform1i(s.mt.uniforms.u_source,0),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,y.tex),r.uniform1i(s.mt.uniforms.u_tiles,1),r.uniform2f(s.mt.uniforms.u_res,l,f),r.uniform2f(s.mt.uniforms.u_tileGridRes,g,_),r.uniform1f(s.mt.uniforms.u_tileSize,n),r.uniform1f(s.mt.uniforms.u_cellSize,p),r.uniform3f(s.mt.uniforms.u_groutColor,i[0]/255,i[1]/255,i[2]/255)},m);let b=B(o,l,f);if(b){let e=Y(c),t=e?b:d(b,l,f,c);if(t)return K(`Mosaic Tile`,`WebGL2`,`size=${n}${e?``:`+palettePass`}`),t}}}s(`Mosaic Tile`,!1,`fallback JS`);let x=V(e,!1),S=x.getContext(`2d`);if(!S)return e;let C=new Uint8ClampedArray(h.length);for(let e=0;e<f;e+=p)for(let t=0;t<l;t+=p){let r=(Math.floor(e/p)*g+Math.floor(t/p))*4,a=b.data[r],o=b.data[r+1],s=b.data[r+2];for(let r=0;r<p&&e+r<f;r++)for(let c=0;c<p&&t+c<l;c++){let u=L(t+c,e+r,l);c>=n||r>=n?(C[u]=i[0],C[u+1]=i[1],C[u+2]=i[2]):(C[u]=a,C[u+1]=o,C[u+2]=s),C[u+3]=h[u+3]}}return S.putImageData(new ImageData(C,l,f),0,0),Y(c)?x:d(x,l,f,c)??x},optionTypes:r_,options:i_,defaults:i_}),u_=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_atlas;     // charCount glyphs side by side, R channel alpha
uniform sampler2D u_laneInfo;  // laneCount × 1: (centerPx, widthPx, _, _)
uniform sampler2D u_cellData;  // laneCount × rows: (charIdx, transformMode, illum, glyphScale)
uniform vec2  u_res;
uniform float u_laneCount;
uniform float u_laneOrigin;  // where lane 0 would be without jitter, px
uniform float u_laneSpacing; // px
uniform float u_laneReach;   // farthest a glyph gets from there, px
uniform int   u_rowReach;    // 1 if glyphs are taller than their row
uniform float u_rows;
uniform float u_charH;
uniform float u_charCount;
uniform float u_bitmapCellSize;
uniform float u_sourceInfluence;
uniform int   u_classicGreen;

// Match the CPU code's flip-mode table, which is a 6-way pick of
// identity, mirror-x, mirror-y, rotate-180, rotate-90-cw, rotate-90-ccw.
vec2 applyTransform(vec2 src, float last, int mode) {
  vec2 t = src;
  if (mode == 1) t.x = last - src.x;
  else if (mode == 2) t.y = last - src.y;
  else if (mode == 3) { t.x = last - src.x; t.y = last - src.y; }
  else if (mode == 4) { t.x = src.y; t.y = last - src.x; }
  else if (mode == 5) { t.x = last - src.y; t.y = src.x; }
  return t;
}

float sampleAtlas(float charIdx, vec2 src) {
  float atlasW = u_charCount * u_bitmapCellSize;
  float atlasH = u_bitmapCellSize;
  float ax = charIdx * u_bitmapCellSize + src.x;
  float ay = src.y;
  // Atlas isn't flipped on upload (we build it with plain texImage2D),
  // so sample directly.
  vec2 uv = vec2((ax + 0.5) / atlasW, (ay + 0.5) / atlasH);
  return texture(u_atlas, uv).r;
}

vec4 laneAt(float lane) {
  return texture(u_laneInfo, vec2((lane + 0.5) / u_laneCount, 0.5));
}

vec4 cellAt(float lane, float row) {
  return texture(u_cellData, vec2((lane + 0.5) / u_laneCount, (row + 0.5) / u_rows));
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float ownRow = floor(y / u_charH);

  vec3 bgColor = vec3(0.0, 2.0 / 255.0, 0.0);
  vec3 bestColor = bgColor;
  float bestLumSum = bgColor.r * 255.0 + bgColor.g * 255.0 + bgColor.b * 255.0;

  vec3 srcRGB = texture(u_source, vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y)).rgb;
  float srcLum = 0.2126 * srcRGB.r + 0.7152 * srcRGB.g + 0.0722 * srcRGB.b;
  float effectiveLum = srcLum * u_sourceInfluence + (1.0 - u_sourceInfluence);

  // Only the lanes whose glyphs can reach this pixel.
  float firstLane = max(0.0, ceil((x - u_laneReach - u_laneOrigin) / u_laneSpacing));
  float lastLane = min(u_laneCount - 1.0, floor((x + u_laneReach - u_laneOrigin) / u_laneSpacing));
  for (int i = 0; i < 128; i++) {
    float lane = firstLane + float(i);
    if (lane > lastLane) break;
    vec4 li = laneAt(lane);
    float centerPx = li.r;
    float baseWidth = li.g;

    for (int below = -u_rowReach; below <= u_rowReach; below++) {
    float row = ownRow + float(below);
    if (row < 0.0 || row >= u_rows) continue;
    vec4 cd = cellAt(lane, row);
    float charIdx = cd.r;
    float transformMode = cd.g;
    float illum = cd.b;
    float glyphScale = cd.a;
    if (illum < 0.01) continue;

    float glyphW = max(2.0, floor(baseWidth * glyphScale + 0.5));
    float glyphH = max(2.0, floor(u_charH * glyphScale + 0.5));
    float cellX = floor(centerPx - glyphW * 0.5 + 0.5);
    float glyphY = floor(row * u_charH + (u_charH - glyphH) * 0.5 + 0.5);

    if (x < cellX || x >= cellX + glyphW) continue;
    if (y < glyphY || y >= glyphY + glyphH) continue;

    float dx = x - cellX;
    float dy = y - glyphY;
    float srcX = min(u_bitmapCellSize - 1.0, floor(dx / glyphW * u_bitmapCellSize));
    float srcY = min(u_bitmapCellSize - 1.0, floor(dy / glyphH * u_bitmapCellSize));
    vec2 tsrc = applyTransform(vec2(srcX, srcY), u_bitmapCellSize - 1.0, int(transformMode));
    float alpha = sampleAtlas(charIdx, tsrc);
    if (alpha < 0.05) continue;

    float brightness = min(1.0, effectiveLum * min(illum, 1.0) * alpha);
    if (brightness < 0.01) continue;

    bool isHead = illum > 1.2;
    bool isNearHead = illum > 0.9 && !isHead;

    vec3 c;
    if (u_classicGreen == 1) {
      if (isHead) {
        float v = floor(brightness * 255.0 + 0.5);
        c = vec3(floor(v * 0.70 + 0.5), v, floor(v * 0.46 + 0.5));
      } else if (isNearHead) {
        float v = floor(brightness * 230.0 + 0.5);
        c = vec3(floor(v * 0.05 + 0.5), v, floor(v * 0.05 + 0.5));
      } else {
        float v = floor(brightness * 180.0 + 0.5);
        c = vec3(floor(v * 0.05 + 0.5), v, floor(v * 0.05 + 0.5));
      }
    } else {
      float srcR = srcRGB.r * 255.0;
      float srcG = srcRGB.g * 255.0;
      float srcB = srcRGB.b * 255.0;
      float mx = max(max(srcR, srcG), srcB);
      float scale = brightness * 230.0 / max(1.0, mx);
      c = vec3(floor(srcR * scale + 0.5), floor(srcG * scale + 0.5), floor(srcB * scale + 0.5));
      if (isHead) {
        float headLum = floor(brightness * 230.0 + 0.5);
        c = floor(c * 0.3 + vec3(headLum) * 0.7 + 0.5);
      }
    }

    c = clamp(c, vec3(0.0), vec3(255.0));
    if (c.r < 3.0 && c.g < 3.0 && c.b < 3.0) continue;
    float newLum = c.r + c.g + c.b;
    if (newLum > bestLumSum) {
      bestLumSum = newLum;
      bestColor = c / 255.0;
    }
    }
  }

  fragColor = vec4(bestColor, 1.0);
}
`,d_=null,f_=(e,t,n)=>{let r=t.length,i=r*n,a=new Uint8Array(i*n);for(let e=0;e<r;e++){let r=t[e];for(let t=0;t<n;t++)for(let o=0;o<n;o++)a[t*i+(e*n+o)]=r[t*n+o]}let o=e.createTexture();e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,o);let s=e.getParameter(e.UNPACK_FLIP_Y_WEBGL);return e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,e.R8,i,n,0,e.RED,e.UNSIGNED_BYTE,a),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,s),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),o},p_=(e,t,n,r,i)=>{let a=e.createTexture();e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,a);let o=e.getParameter(e.UNPACK_FLIP_Y_WEBGL);return e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.texImage2D(e.TEXTURE_2D,0,e.RGBA32F,r,i,0,e.RGBA,e.FLOAT,n),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),a},m_=(e,t,n,r)=>{let i=F();if(!i)return null;let{gl:o,canvas:s}=i,c=(e=>d_||={prog:a(e,u_,[`u_source`,`u_atlas`,`u_laneInfo`,`u_cellData`,`u_res`,`u_laneCount`,`u_laneOrigin`,`u_laneSpacing`,`u_laneReach`,`u_rowReach`,`u_rows`,`u_charH`,`u_charCount`,`u_bitmapCellSize`,`u_sourceInfluence`,`u_classicGreen`])})(o),l=P(o);G(s,t,n);let d=W(o,`matrixRain:source`,t,n);U(o,d,e);let f=f_(o,r.charBitmaps,r.bitmapCellSize),p=p_(o,2,r.laneInfo,r.laneCount,1),m=p_(o,3,r.cellData,r.laneCount,r.rows),h=r.laneSpacing||1,g=0;for(let e=0;e<r.laneCount;e++){let t=r.laneInfo[e*4],n=r.laneInfo[e*4+1]*r.largestGlyph/2,i=Math.abs(t-(r.laneOrigin+e*h));g=Math.max(g,i+n+2)}u(o,null,t,n,c.prog,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(c.prog.uniforms.u_source,0),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,f),o.uniform1i(c.prog.uniforms.u_atlas,1),o.activeTexture(o.TEXTURE2),o.bindTexture(o.TEXTURE_2D,p),o.uniform1i(c.prog.uniforms.u_laneInfo,2),o.activeTexture(o.TEXTURE3),o.bindTexture(o.TEXTURE_2D,m),o.uniform1i(c.prog.uniforms.u_cellData,3),o.uniform2f(c.prog.uniforms.u_res,t,n),o.uniform1f(c.prog.uniforms.u_laneCount,r.laneCount),o.uniform1f(c.prog.uniforms.u_laneOrigin,r.laneOrigin),o.uniform1f(c.prog.uniforms.u_laneSpacing,h),o.uniform1f(c.prog.uniforms.u_laneReach,g),o.uniform1i(c.prog.uniforms.u_rowReach,+(r.largestGlyph>1)),o.uniform1f(c.prog.uniforms.u_rows,r.rows),o.uniform1f(c.prog.uniforms.u_charH,r.charH),o.uniform1f(c.prog.uniforms.u_charCount,r.charBitmaps.length),o.uniform1f(c.prog.uniforms.u_bitmapCellSize,r.bitmapCellSize),o.uniform1f(c.prog.uniforms.u_sourceInfluence,r.sourceInfluence),o.uniform1i(c.prog.uniforms.u_classicGreen,+!!r.classicGreen)},l);let _=B(s,t,n);return o.deleteTexture(f),o.deleteTexture(p),o.deleteTexture(m),_};hr(()=>{d_=null});var h_={GATE:`GATE`,TRIGGER_DROPS:`TRIGGER_DROPS`},g_=`CUSTOM`,__={columnWidth:{type:j,range:[4,20],step:1,default:10,desc:`Width of each character cell in pixels`},columnSizeVariation:{type:j,range:[0,.75],step:.05,default:0,desc:`How much neighboring rain lanes vary in apparent column width`},characterSizeVariation:{type:j,range:[0,.75],step:.05,default:0,desc:`How much glyph size varies from cell to cell within the rain`},characterFlip:{type:j,range:[0,1],step:.05,default:0,desc:`How often glyphs get mirrored or rotated for a scrambled rain feel; 0 keeps characters upright`},speed:{type:j,rate:!0,range:[1,20],step:1,default:2,desc:`How fast rain streams fall`},trailLength:{type:j,rate:!0,range:[3,40],step:1,default:16,desc:`Number of lit characters behind each rain head`},density:{type:j,range:[.05,3],step:.05,default:1,desc:`How much rain to generate overall`},columnOverlap:{type:j,range:[0,1.5],step:.05,default:.1,desc:`How much adjacent columns blend together; raise this to visibly overlap neighboring character lanes`},charset:{type:e,options:[...pe,{label:`Custom`,options:[{name:`Custom set`,value:g_}]}],default:gt.MATRIX_FILM,desc:`Choose the visual vocabulary of the falling glyphs`},editSelectedCharset:{type:ct,label:`Edit Selected Charset`,visibleWhen:e=>(e.charset||gt.MATRIX_FILM)!==g_,action:(e,t,n,r)=>{let i=r.charset||gt.MATRIX_FILM,a=_n(i);e.setFilterOption(`customCharset`,a),e.setFilterOption(`charset`,g_)},desc:`Opens a copy of these characters to change`},customCharset:{type:x,default:_n(gt.MATRIX_FILM),visibleWhen:e=>(e.charset||gt.MATRIX_FILM)===g_,desc:`Editable glyph set used when Charset is set to Custom`},sourceInfluence:{type:j,range:[0,1],step:.05,default:.7,desc:`How much the source image brightness drives glyph intensity`},classicGreen:{type:J,default:!0,desc:`Use authentic Matrix green palette instead of source colors`},motionMode:{type:e,options:[{name:`Gate rain`,value:h_.GATE},{name:`Trigger drops`,value:h_.TRIGGER_DROPS}],default:h_.TRIGGER_DROPS,desc:`Either gate existing rain by motion or let movement spawn local character drops`},motionSensitivity:{type:j,range:[0,3],step:.1,default:.3,desc:`Rain reacts to motion — high values show rain only where movement is detected`},motionDropStrength:{type:j,range:[.25,2],step:.05,default:1,desc:`How bursty and persistent movement-triggered drops feel in Trigger drops mode`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:12,desc:`Animation frames per second`},animate:{type:ct,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},Z={columnWidth:__.columnWidth.default,columnSizeVariation:__.columnSizeVariation.default,characterSizeVariation:__.characterSizeVariation.default,characterFlip:__.characterFlip.default,speed:__.speed.default,trailLength:__.trailLength.default,density:__.density.default,columnOverlap:__.columnOverlap.default,charset:__.charset.default,customCharset:__.customCharset.default,sourceInfluence:__.sourceInfluence.default,classicGreen:__.classicGreen.default,motionMode:__.motionMode.default,motionSensitivity:__.motionSensitivity.default,motionDropStrength:__.motionDropStrength.default,animSpeed:__.animSpeed.default,palette:{...__.palette.default,options:{levels:256}}},e1=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},t1=new Map,n1=(e,t)=>{let n=`${e}:${t}`,r=t1.get(n);if(r)return r;let i=[],a=Array.from(t),o=typeof document<`u`?document.createElement(`canvas`):new OffscreenCanvas(e,e);o.width=e,o.height=e;let s=o.getContext(`2d`,{willReadFrequently:!0});if(!s)return i;s.font=`bold ${Math.max(6,e-1)}px monospace`,s.textAlign=`center`,s.textBaseline=`middle`;for(let t=0;t<a.length;t++){s.clearRect(0,0,e,e),s.fillStyle=`white`,s.fillText(a[t],e/2,e/2+1);let n=s.getImageData(0,0,e,e).data,r=new Uint8Array(e*e);for(let e=0;e<r.length;e++)r[e]=n[e*4+3];i.push(r)}return t1.set(n,i),i},r1=(e,t,n)=>{let r=new Uint8Array(e*t),i=new Uint8Array(e*t),a=e1(51966);for(let e=0;e<r.length;e++)r[e]=Math.floor(a()*n),i[e]=a()<.3?2+Math.floor(a()*6):0;return{grid:r,cyclePeriod:i}},i1=null,a1=(e,t,n,r,i)=>{let a=n,o=r,s=t-1;switch(i){case 1:a=s-n;break;case 2:o=s-r;break;case 3:a=s-n,o=s-r;break;case 4:a=r,o=s-n;break;case 5:a=s-r,o=n}return e[o*t+a]/255},o1=H({history:{ema:!0},name:`Matrix Rain`,func:(e,t=Z)=>{let n=Number(t.columnWidth??Z.columnWidth),r=Number(t.columnSizeVariation??Z.columnSizeVariation),i=Number(t.characterSizeVariation??Z.characterSizeVariation),a=Number(t.characterFlip??Z.characterFlip),o=Number(t.speed??Z.speed),s=Number(t.trailLength??Z.trailLength),c=Number(t.density??Z.density),l=Number(t.columnOverlap??Z.columnOverlap),u=t.charset??Z.charset,f=t.customCharset??Z.customCharset,p=Number(t.sourceInfluence??Z.sourceInfluence),m=!!(t.classicGreen??Z.classicGreen),h=t.motionMode??Z.motionMode,g=Number(t.motionSensitivity??Z.motionSensitivity),_=Number(t.motionDropStrength??Z.motionDropStrength),v=t.palette??Z.palette,y=Number(t._frameIndex??0),b=t._ema??null,x=V(e,!1),S=e.getContext(`2d`),C=x.getContext(`2d`);if(!S||!C)return e;let w=e.width,T=e.height,E=()=>S.getImageData(0,0,w,T).data,D=u===g_?String(f||``).trim()||_n(gt.MATRIX_FILM):_n(u),k=Math.ceil(w/n),A=Math.ceil(T/n),j=Math.max(4,Math.round(n*(1+r+i))),M=n1(j,D);if(M.length===0)return e;let N=Math.max(1,Math.round(k*c*(1+l))),ee=Math.min(.45,.18+l*.22),te=Math.max(.1,k-1-ee*2),ne=N>1?te/(N-1):0;if(!i1||i1.laneCount!==N||i1.rows!==A||i1.charCount!==M.length){let e=r1(N,A,M.length);i1={laneCount:N,rows:A,charCount:M.length,...e}}let{grid:P,cyclePeriod:re}=i1,F=[],ie=A+s,ae=l*.6;for(let e=0;e<N;e++){let t=e1(e*997+42),n=N>1?ee+e*ne:(k-1)*.5,i=Math.max(0,Math.min(k-1,n+(t()-.5)*ae)),a=[],s=1+ +(c>1.5&&t()<Math.min(1,c-1));for(let e=0;e<s;e++)a.push(Math.round(t()*ie));let l=1+(t()-.5)*2*r;F.push({center:i,speed:Math.max(1,Math.round(o*(.5+t()*1))),phases:a,widthScale:l})}let oe=null;if(b&&g>0){let e=E();oe=new Float32Array(N*A);for(let t=0;t<N;t++){let r=F[t]?.center??(t+.5)*ne-.5;for(let i=0;i<A;i++){let a=Math.max(3,Math.round(n*(F[t]?.widthScale??1))),o=(Math.min(w-1,Math.max(0,Math.round(r*n+a*.5)))+w*Math.min(T-1,i*n+(n>>1)))*4,s=Math.abs(e[o]-b[o]),c=Math.abs(e[o+1]-b[o+1]),l=Math.abs(e[o+2]-b[o+2]);oe[t+N*i]=Math.min(1,(s+c+l)/114)}}}let R=new Float32Array(N*A);for(let e=0;e<F.length;e++){let{speed:t,phases:n}=F[e];for(let r=0;r<n.length;r++){let i=(Math.floor(y*t/2)+n[r])%ie;for(let t=0;t<A;t++){let n=i-t,r;if(n<0||n>s)continue;if(r=n===0?1.5:n===1?1:(1-n/s)**1.8,h===h_.GATE&&oe&&g>0){let n=oe[e+N*t],i=1-g+n*g*4;r*=Math.min(i,2)}let a=e+N*t;R[a]=Math.max(R[a],r)}}}if(h===h_.TRIGGER_DROPS&&oe&&g>0){let e=Math.max(.04,.42-g*(.07+_*.02)),t=Math.round(l*1.5+Math.max(0,_-1));for(let n=0;n<N;n++)for(let r=0;r<A;r++){let i=oe[n+N*r];if(i<=e)continue;let a=Math.min(1.8,(i-e)/Math.max(.05,1-e)*(.9+_*.9)),o=Math.max(2,Math.round(s*(.12+a*(.22+_*.14)))),c=_>1.3?1:2,l=(y+n*3+r*5)%c;for(let e=r;e<A&&e<=r+o;e++){let i=e-r,s;if(i>0&&(i+l)%c!==0)continue;s=i===0?1.05*a:i===1?.72*a:(1-i/(o+1))**2.4*a*.45;let u=n+N*e;if(R[u]=Math.max(R[u],s),t>0){let r=n-t,i=n+t;if(r>=0){let t=r+N*e;R[t]=Math.max(R[t],s*.55)}if(i<N){let t=i+N*e;R[t]=Math.max(R[t],s*.55)}}}}}if(t._webglAcceleration!==!1&&I()){let t=new Float32Array(N*4),r=new Float32Array(N*A*4);for(let e=0;e<N;e++){let{center:r,widthScale:i}=F[e]??{center:0,widthScale:1},a=Math.max(3,Math.round(n*i)),o=r*n+a*.5;t[e*4]=o,t[e*4+1]=a}for(let e=0;e<N;e++)for(let t=0;t<A;t++){let n=e+N*t,o=R[n],s=P[n],c=re[n];c>0&&(s=(s+Math.floor(y/c))%M.length);let l=e1((e+1)*13007+(t+1)*17011),u=1+(l()-.5)*2*i,d=l()<a?1+Math.floor(l()*5):0,f=(t*N+e)*4;r[f]=s,r[f+1]=d,r[f+2]=o,r[f+3]=u}let o=m_(e,w,T,{charBitmaps:M,bitmapCellSize:j,laneCount:N,rows:A,charH:n,laneInfo:t,laneOrigin:ee*n,laneSpacing:ne*n,largestGlyph:1+i,cellData:r,sourceInfluence:p,classicGreen:m});if(o){let e=Y(v),t=e?o:d(o,w,T,v);if(t)return K(`Matrix Rain`,`WebGL2`,`lanes=${N} rows=${A}${e?``:`+palettePass`}`),t}}let z=E(),se=new Uint8ClampedArray(z.length);for(let e=0;e<se.length;e+=4)se[e]=0,se[e+1]=2,se[e+2]=0,se[e+3]=255;for(let e=0;e<N;e++){let t=F[e]?.center??(e+.5)*ne-.5,r=Math.max(3,Math.round(n*(F[e]?.widthScale??1))),o=t*n+r*.5;for(let t=0;t<A;t++){let s=e+N*t,c=R[s];if(c<.01)continue;let l=t*n;if(l>=T)continue;let u=P[s],d=re[s];d>0&&(u=(u+Math.floor(y/d))%M.length);let f=M[u],h=e1((e+1)*13007+(t+1)*17011),g=1+(h()-.5)*2*i,_=h()<a?1+Math.floor(h()*5):0,b=Math.max(2,Math.round(r*g)),x=Math.max(2,Math.round(n*g)),S=Math.round(o-b*.5);if(S<=-b||S>=w)continue;let C=Math.round(l+(n-x)*.5),E=c>1.2,D=c>.9&&!E;for(let e=0;e<x&&C+e<T;e++){if(C+e<0)continue;let t=Math.min(j-1,Math.floor(e/x*j));for(let n=0;n<b&&S+n<w;n++){if(S+n<0)continue;let r=a1(f,j,Math.min(j-1,Math.floor(n/b*j)),t,_);if(r<.05)continue;let i=S+n,a=C+e,o=L(i,a,w),s=z[o],l=z[o+1],u=z[o+2],d=(.2126*s+.7152*l+.0722*u)/255*p+(1-p),h=Math.min(1,d*Math.min(c,1)*r),g,y,x;if(h<.01)continue;if(m){if(E){let e=Math.round(h*255);g=Math.round(e*.7),y=e,x=Math.round(e*.46)}else if(D){let e=Math.round(h*230);g=Math.round(e*.05),y=e,x=Math.round(e*.05)}else{let e=Math.round(h*180);g=Math.round(e*.05),y=e,x=Math.round(e*.05)}}else{let e=h*230/Math.max(1,Math.max(s,l,u));if(g=Math.round(s*e),y=Math.round(l*e),x=Math.round(u*e),E){let e=Math.round(h*230);g=Math.round(g*.3+e*.7),y=Math.round(y*.3+e*.7),x=Math.round(x*.3+e*.7)}}if(g=Math.max(0,Math.min(255,g)),y=Math.max(0,Math.min(255,y)),x=Math.max(0,Math.min(255,x)),g<3&&y<3&&x<3)continue;let T=L(i,a,w),k=se[T]+se[T+1]+se[T+2];if(g+y+x>k){let e=O(v,[g,y,x,255],v.options);gn(se,T,e[0],e[1],e[2],255)}}}}}return C.putImageData(new ImageData(se,w,T),0,0),x},optionTypes:__,options:Z,defaults:Z,description:`Digital rain — static character grid with illumination sweep, source overlay, motion gating, and movement-triggered drops`,temporal:!0}),s1=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_radius;

void main() {
  float sum = 0.0;
  float cnt = 0.0;
  vec2 px = v_uv * u_res;
  float y = floor(px.y);
  for (int i = 0; i <= 40; i++) {
    int k = i - u_radius;
    if (k > u_radius) break;
    float nx = clamp(floor(px.x) + float(k), 0.0, u_res.x - 1.0);
    vec3 c = texture(u_source, (vec2(nx, y) + 0.5) / u_res).rgb;
    sum += 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    cnt += 1.0;
  }
  fragColor = vec4(sum / cnt, 0.0, 0.0, 1.0);
}
`,c1=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_res;
uniform int   u_radius;

void main() {
  float sum = 0.0;
  float cnt = 0.0;
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  for (int i = 0; i <= 40; i++) {
    int k = i - u_radius;
    if (k > u_radius) break;
    float ny = clamp(floor(px.y) + float(k), 0.0, u_res.y - 1.0);
    sum += texture(u_input, (vec2(x, ny) + 0.5) / u_res).r;
    cnt += 1.0;
  }
  fragColor = vec4(sum / cnt, 0.0, 0.0, 1.0);
}
`,l1=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_blurred;
uniform vec2  u_res;
uniform float u_strength;
uniform float u_cosD;
uniform float u_sinD;
uniform float u_levels;

vec2 jsUV(vec2 p) {
  return vec2((p.x + 0.5) / u_res.x, 1.0 - (p.y + 0.5) / u_res.y);
}
float readB(float x, float y) {
  return texture(u_blurred, vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y)).r;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float lL = readB(max(0.0, x - 1.0), y);
  float lR = readB(min(u_res.x - 1.0, x + 1.0), y);
  float lT = readB(x, max(0.0, y - 1.0));
  float lB = readB(x, min(u_res.y - 1.0, y + 1.0));
  float gx = (lR - lL) * 0.5;
  float gy = (lB - lT) * 0.5;

  float proj = gx * u_cosD + gy * u_sinD;
  float dispX = proj * u_strength * u_cosD;
  float dispY = proj * u_strength * u_sinD;

  float sx = clamp(x - dispX, 0.0, u_res.x - 1.0);
  float sy = clamp(y - dispY, 0.0, u_res.y - 1.0);

  vec4 sampled = texture(u_source, jsUV(vec2(sx, sy)));
  vec3 rgb = sampled.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, sampled.a);
}
`,u1=null,d1=(e,t,n,r,i,o,s)=>{let c=F();if(!c)return null;let{gl:l,canvas:d}=c,f=(e=>u1||={blurH:a(e,s1,[`u_source`,`u_res`,`u_radius`]),blurV:a(e,c1,[`u_input`,`u_res`,`u_radius`]),finalProg:a(e,l1,[`u_source`,`u_blurred`,`u_res`,`u_strength`,`u_cosD`,`u_sinD`,`u_levels`])})(l),p=P(l),m=Math.max(1,Math.min(20,Math.round(i))),g=o*Math.PI/180,_=Math.cos(g),v=Math.sin(g);G(d,t,n);let y=W(l,`liquify:source`,t,n);U(l,y,e),l.bindTexture(l.TEXTURE_2D,y.tex),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MAG_FILTER,l.LINEAR);let b=e=>h(l,e,t,n)??W(l,`${e}8`,t,n),x=b(`liquify:temp1`),S=b(`liquify:temp2`);return u(l,x,t,n,f.blurH,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,y.tex),l.uniform1i(f.blurH.uniforms.u_source,0),l.uniform2f(f.blurH.uniforms.u_res,t,n),l.uniform1i(f.blurH.uniforms.u_radius,m)},p),u(l,S,t,n,f.blurV,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,x.tex),l.uniform1i(f.blurV.uniforms.u_input,0),l.uniform2f(f.blurV.uniforms.u_res,t,n),l.uniform1i(f.blurV.uniforms.u_radius,m)},p),u(l,null,t,n,f.finalProg,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,y.tex),l.uniform1i(f.finalProg.uniforms.u_source,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,S.tex),l.uniform1i(f.finalProg.uniforms.u_blurred,1),l.uniform2f(f.finalProg.uniforms.u_res,t,n),l.uniform1f(f.finalProg.uniforms.u_strength,r),l.uniform1f(f.finalProg.uniforms.u_cosD,_),l.uniform1f(f.finalProg.uniforms.u_sinD,v),l.uniform1f(f.finalProg.uniforms.u_levels,s)},p),B(d,t,n)},f1={strength:{type:j,range:[0,100],step:1,default:60,desc:`Warp strength. Hard edges move the most.`},smoothness:{type:j,range:[1,20],step:1,default:5,desc:`Blur radius controlling warp smoothness`},direction:{type:j,range:[0,360],step:5,default:90,desc:`Push direction in degrees`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},p1={strength:f1.strength.default,smoothness:f1.smoothness.default,direction:f1.direction.default,palette:{...f1.palette.default,options:{levels:256}}},m1=H({name:`Liquify`,func:(e,t=p1)=>{let{strength:n,smoothness:r,direction:i,palette:a}=t,o=e.width,s=e.height;if(I()&&t._webglAcceleration!==!1){let t=a.name===`nearest`,c=d1(e,o,s,n,r,i,t?a.options?.levels??256:256);if(c){let e=t?c:d(c,o,s,a);if(e)return K(`Liquify`,`WebGL2`,`strength=${n} smoothness=${r}${t?``:`+palettePass`}`),e}}let c=V(e,!1),l=e.getContext(`2d`),u=c.getContext(`2d`);if(!l||!u)return e;let f=l.getImageData(0,0,o,s).data,p=new Uint8ClampedArray(f.length),m=new Float32Array(o*s);for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=L(t,e,o);m[e*o+t]=(.2126*f[n]+.7152*f[n+1]+.0722*f[n+2])/255}let h=r,g=new Float32Array(o*s),_=new Float32Array(o*s);for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=0,r=0;for(let i=-h;i<=h;i++){let a=Math.max(0,Math.min(o-1,t+i));n+=m[e*o+a],r++}_[e*o+t]=n/r}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=0,r=0;for(let i=-h;i<=h;i++){let a=Math.max(0,Math.min(s-1,e+i));n+=_[a*o+t],r++}g[e*o+t]=n/r}let v=i*Math.PI/180,x=Math.cos(v),S=Math.sin(v);for(let e=0;e<s;e++)for(let t=0;t<o;t++){let r=g[e*o+Math.max(0,t-1)],i=g[e*o+Math.min(o-1,t+1)],c=g[Math.max(0,e-1)*o+t],l=g[Math.min(s-1,e+1)*o+t],u=(i-r)*.5,d=(l-c)*.5,m=u*x+d*S,h=m*n*x,_=m*n*S,v=t-h,C=e-_,w=Math.floor(v),T=Math.floor(C),E=v-w,D=C-T,O=e=>{let t=(t,n)=>{let r=Math.max(0,Math.min(o-1,t)),i=Math.max(0,Math.min(s-1,n));return f[L(r,i,o)+e]};return t(w,T)*(1-E)*(1-D)+t(w+1,T)*E*(1-D)+t(w,T+1)*(1-E)*D+t(w+1,T+1)*E*D},k=L(t,e,o),A=Math.round(O(0)),j=Math.round(O(1)),M=Math.round(O(2)),N=Math.round(O(3)),ee=b(a,y(A,j,M,N),a.options,!1);gn(p,k,ee[0],ee[1],ee[2],N)}return u.putImageData(new ImageData(p,o,s),0,0),c},optionTypes:f1,options:p1,defaults:p1}),h1={blackPoint:{type:j,range:[0,255],step:1,default:0,desc:`Input shadow clipping point`},whitePoint:{type:j,range:[0,255],step:1,default:255,desc:`Input highlight clipping point`},gamma:{type:j,range:[.1,3],step:.05,default:1,desc:`Midtone gamma curve (>1 brightens, <1 darkens)`},outputBlack:{type:j,range:[0,255],step:1,default:0,desc:`Minimum output value (lifts shadows)`},outputWhite:{type:j,range:[0,255],step:1,default:255,desc:`Maximum output value (clamps highlights)`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},g1={blackPoint:h1.blackPoint.default,whitePoint:h1.whitePoint.default,gamma:h1.gamma.default,outputBlack:h1.outputBlack.default,outputWhite:h1.outputWhite.default,palette:{...h1.palette.default,options:{levels:256}}},_1=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_inBlack;   // normalised [0,1]
uniform float u_inWhite;
uniform float u_outBlack;
uniform float u_outWhite;
uniform float u_invGamma;
uniform int   u_linearize; // 1 = apply sRGB→linear→remap→linear→sRGB
uniform float u_levels;

vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}
vec3 linearToSrgb(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec3 applyLevels(vec3 c) {
  vec3 t = clamp((c - u_inBlack) / max(1e-6, u_inWhite - u_inBlack), 0.0, 1.0);
  t = pow(t, vec3(u_invGamma));
  return clamp(u_outBlack + t * (u_outWhite - u_outBlack), 0.0, 1.0);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 src = texture(u_source, suv);
  vec3 c = src.rgb;

  vec3 rgb;
  if (u_linearize == 1) {
    vec3 lin = srgbToLinear(c);
    vec3 remapped = applyLevels(lin);
    rgb = linearToSrgb(remapped);
  } else {
    rgb = applyLevels(c);
  }
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), src.a);
}
`,e0=null,t0=H({name:`Levels`,func:(e,t=g1)=>{let{blackPoint:n,whitePoint:r,gamma:i,outputBlack:o,outputWhite:s,palette:c}=t,l=t._linearize===!0,f=e.width,p=e.height,m=F();if(!m)return e;let{gl:h,canvas:g}=m,_=(e=>e0||={levels:a(e,_1,[`u_source`,`u_res`,`u_inBlack`,`u_inWhite`,`u_outBlack`,`u_outWhite`,`u_invGamma`,`u_linearize`,`u_levels`])})(h),v=P(h);G(g,f,p);let y=W(h,`levels:source`,f,p);U(h,y,e);let b=Y(c);u(h,null,f,p,_.levels,()=>{h.activeTexture(h.TEXTURE0),h.bindTexture(h.TEXTURE_2D,y.tex),h.uniform1i(_.levels.uniforms.u_source,0),h.uniform2f(_.levels.uniforms.u_res,f,p),h.uniform1f(_.levels.uniforms.u_inBlack,n/255),h.uniform1f(_.levels.uniforms.u_inWhite,r/255),h.uniform1f(_.levels.uniforms.u_outBlack,o/255),h.uniform1f(_.levels.uniforms.u_outWhite,s/255),h.uniform1f(_.levels.uniforms.u_invGamma,1/Math.max(1e-4,i)),h.uniform1i(_.levels.uniforms.u_linearize,+!!l);let e=c.options;h.uniform1f(_.levels.uniforms.u_levels,b?e?.levels??256:256)},v);let x=B(g,f,p);if(!x)return e;let S=b?x:d(x,f,p,c);return K(`Levels`,`WebGL2`,`${l?`linearized`:`direct`}${b?``:`+palettePass`}`),S??e},optionTypes:h1,options:g1,defaults:g1,requiresGL:!0,colorOperation:e=>Y(e.palette)?{kind:`levels`,black:Number(e.blackPoint??0),white:Number(e.whitePoint??255),gamma:Number(e.gamma??1),low:Number(e.outputBlack??0),high:Number(e.outputWhite??255)}:void 0}),n0=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform bool u_weigh;     // true: rgb * a, false: back again
void main() {
  vec4 c = texture(u_input, v_uv);
  vec3 rgb = u_weigh ? c.rgb * c.a : c.a > 0.0 ? c.rgb / c.a : vec3(0.0);
  fragColor = vec4(rgb, c.a);
}
`,r0=null,i0=(e,t,n,r)=>{let i=F();if(!i)return null;let{gl:o,canvas:s}=i,{prog:c}=(e=>r0||={prog:a(e,n0,[`u_input`,`u_weigh`])})(o),l=P(o);G(s,t,n);let d=W(o,`gauss:input`,t,n);U(o,d,e);let f=e=>h(o,e,t,n)??W(o,e,t,n),p=f(`gauss:weighed`),m=f(`gauss:blurred`),_=(e,r,i)=>u(o,r,t,n,c,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,e.tex),o.uniform1i(c.uniforms.u_input,0),o.uniform1i(c.uniforms.u_weigh,+!!i)},l);return _(d,p,!0),g(o,l,p,f(`gauss:scratch`),m,t,n,r),_(m,null,!1),B(s,t,n)},a0={sigma:{type:j,range:[.5,20],step:.5,default:3,desc:`Blur radius — higher values produce a softer image`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},o0={sigma:a0.sigma.default,palette:{...a0.palette.default,options:{levels:256}}},s0=H({name:`Gaussian Blur`,func:(e,t=o0)=>{let{sigma:n,palette:r}=t,i=e.width,a=e.height,o=i0(e,i,a,n);if(!o)return e;let s=Y(r),c=s?o:d(o,i,a,r);return K(`Gaussian Blur`,`WebGL2`,`sigma=${n}${s?``:`+palettePass`}`),c??e},optionTypes:a0,options:o0,defaults:o0,requiresGL:!0}),c0=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_dx;
uniform float u_dy;
uniform int   u_halfLen;  // length / 2, integer floor; kernel is 2*halfLen+1
uniform float u_levels;
${sr}

void main() {
  // Work in JS-y pixel space throughout so dy = sin(angle) has the same sign
  // convention as the CPU reference (angle=90 → blur downward in display).
  vec2 px = v_uv * u_res;
  float baseX = floor(px.x) + 0.5;
  float baseY = u_res.y - 0.5 - floor(px.y);

  vec3 accLin = vec3(0.0);
  float count = 0.0;
  float centerAlpha = 0.0;
  for (int t = -50; t <= 50; t++) {
    if (t < -u_halfLen || t > u_halfLen) continue;
    float sx = baseX + float(t) * u_dx;
    float sy = baseY + float(t) * u_dy;
    vec2 uv = vec2(sx / u_res.x, 1.0 - sy / u_res.y);
    vec4 c = texture(u_source, clamp(uv, vec2(0.0), vec2(1.0)));
    accLin += oc_srgbToLinear(c.rgb);
    if (t == 0) centerAlpha = c.a;
    count += 1.0;
  }

  vec3 outLin = accLin / count;
  vec3 rgb = oc_linearToSrgb(outLin);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, centerAlpha);
}
`,l0=null,u0=(e,t,n,r,i,o)=>{let s=F();if(!s)return null;let{gl:c,canvas:l}=s,d=(e=>l0||={prog:a(e,c0,[`u_source`,`u_res`,`u_dx`,`u_dy`,`u_halfLen`,`u_levels`])})(c),f=P(c),p=r*Math.PI/180,m=Math.cos(p),h=Math.sin(p),g=Math.floor(i/2);G(l,t,n);let _=W(c,`motionBlur:source`,t,n);return U(c,_,e),c.bindTexture(c.TEXTURE_2D,_.tex),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MIN_FILTER,c.LINEAR),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MAG_FILTER,c.LINEAR),u(c,null,t,n,d.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,_.tex),c.uniform1i(d.prog.uniforms.u_source,0),c.uniform2f(d.prog.uniforms.u_res,t,n),c.uniform1f(d.prog.uniforms.u_dx,m),c.uniform1f(d.prog.uniforms.u_dy,h),c.uniform1i(d.prog.uniforms.u_halfLen,g),c.uniform1f(d.prog.uniforms.u_levels,o)},f),B(l,t,n)},d0={angle:{type:j,range:[0,360],step:5,default:0,desc:`Direction of the blur in degrees`},length:{type:j,range:[1,50],step:1,default:10,desc:`Number of pixels sampled along the blur direction`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},f0={angle:d0.angle.default,length:d0.length.default,palette:{...d0.palette.default,options:{levels:256}}},p0=H({name:`Motion Blur`,func:(e,t=f0)=>{let{angle:n,length:r,palette:i}=t,a=e.width,o=e.height;if(I()&&t._webglAcceleration!==!1){let t=i.name===`nearest`,s=u0(e,a,o,n,r,t?i.options?.levels??256:256);if(s){let e=t?s:d(s,a,o,i);if(e)return K(`Motion Blur`,`WebGL2`,`angle=${n} length=${r}${t?``:`+palettePass`}`),e}}let s=V(e,!1),c=e.getContext(`2d`),l=s.getContext(`2d`);if(!c||!l)return e;let u=c.getImageData(0,0,a,o).data,f=new Uint8ClampedArray(u.length),p=n*Math.PI/180,m=Math.cos(p),h=Math.sin(p),g=r/2;for(let e=0;e<o;e++)for(let t=0;t<a;t++){let n=0,r=0,s=0,c=0;for(let i=-g;i<=g;i++){let l=t+i*m,d=e+i*h,f,p,g,_=Math.floor(l),v=Math.floor(d);if(_<0||_>=a-1||v<0||v>=o-1){let e=Math.max(0,Math.min(a-1,Math.round(l))),t=Math.max(0,Math.min(o-1,Math.round(d))),n=L(e,t,a);f=u[n],p=u[n+1],g=u[n+2]}else{let e=l-_,t=d-v,n=L(_,v,a),r=L(_+1,v,a),i=L(_,v+1,a),o=L(_+1,v+1,a),s=[0,0,0];for(let a=0;a<3;a++)s[a]=u[n+a]*(1-e)*(1-t)+u[r+a]*e*(1-t)+u[i+a]*(1-e)*t+u[o+a]*e*t;f=s[0],p=s[1],g=s[2]}n+=dr(f/255),r+=dr(p/255),s+=dr(g/255),c++}let l=L(t,e,a),d=Math.round(lr(n/c)*255),p=Math.round(lr(r/c)*255),_=Math.round(lr(s/c)*255),v=u[l+3],x=b(i,y(d,p,_,v),i.options,!1);gn(f,l,x[0],x[1],x[2],v)}return l.putImageData(new ImageData(f,a,o),0,0),s},optionTypes:d0,options:f0,defaults:f0}),m0=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec3 u_color1;
uniform vec3 u_color2;
uniform vec3 u_color3;
uniform float u_mix;
void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 src = c.rgb * 255.0;
  float lum = (0.2126 * src.r + 0.7152 * src.g + 0.0722 * src.b) / 255.0;
  vec3 mapped;
  if (lum < 0.5) {
    mapped = mix(u_color1, u_color2, lum * 2.0);
  } else {
    mapped = mix(u_color2, u_color3, (lum - 0.5) * 2.0);
  }
  vec3 fin = floor(mix(src, mapped, u_mix) + 0.5);
  fragColor = vec4(fin / 255.0, c.a);
}
`,h0=null,g0=(e,t,n,r,i,o,s)=>{let c=F();if(!c)return null;let{gl:l,canvas:d}=c,f=(e=>h0||={prog:a(e,m0,[`u_source`,`u_color1`,`u_color2`,`u_color3`,`u_mix`])})(l),p=P(l);G(d,t,n);let m=W(l,`gradientMap:source`,t,n);return U(l,m,e),u(l,null,t,n,f.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,m.tex),l.uniform1i(f.prog.uniforms.u_source,0),l.uniform3f(f.prog.uniforms.u_color1,r[0],r[1],r[2]),l.uniform3f(f.prog.uniforms.u_color2,i[0],i[1],i[2]),l.uniform3f(f.prog.uniforms.u_color3,o[0],o[1],o[2]),l.uniform1f(f.prog.uniforms.u_mix,s)},p),B(d,t,n)},_0={color1:{type:z,default:[0,0,40],desc:`Shadow color (darkest tones)`},color2:{type:z,default:[200,50,50],desc:`Midtone color`},color3:{type:z,default:[255,220,100],desc:`Highlight color (brightest tones)`},mix:{type:j,range:[0,1],step:.05,default:1,desc:`Blend with original image`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},ev={color1:_0.color1.default,color2:_0.color2.default,color3:_0.color3.default,mix:_0.mix.default,palette:{..._0.palette.default,options:{levels:256}}},tv=H({name:`Gradient Map`,func:(e,t=ev)=>{let{color1:n,color2:r,color3:i,mix:a,palette:o}=t,s=e.width,c=e.height,l=g0(e,s,c,[n[0],n[1],n[2]],[r[0],r[1],r[2]],[i[0],i[1],i[2]],a);if(!l)return e;let u=Y(o),f=u?l:d(l,s,c,o);return K(`Gradient Map`,`WebGL2`,u?`direct`:`direct+palettePass`),f??e},optionTypes:_0,options:ev,defaults:ev,requiresGL:!0}),nv=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_mode;        // 0 H, 1 V, 2 Both, 3 Kaleidoscope
uniform int   u_segments;
uniform float u_cx;
uniform float u_cy;
uniform float u_levels;

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  // JS-y pixel space so the flip math matches the CPU reference.
  float y = u_res.y - 1.0 - floor(px.y);

  float sx = x;
  float sy = y;

  if (u_mode == 3) {
    float dx = x - u_cx;
    float dy = y - u_cy;
    float angle = atan(dy, dx);
    float dist = sqrt(dx * dx + dy * dy);
    float sliceAngle = 6.28318530718 / float(u_segments);
    // Fold into first slice, then reflect upper half.
    angle = mod(mod(angle, sliceAngle) + sliceAngle, sliceAngle);
    if (angle > sliceAngle * 0.5) angle = sliceAngle - angle;
    sx = u_cx + cos(angle) * dist;
    sy = u_cy + sin(angle) * dist;
  } else {
    if ((u_mode == 0 || u_mode == 2) && x > u_cx) sx = floor(2.0 * u_cx - x + 0.5);
    if ((u_mode == 1 || u_mode == 2) && y > u_cy) sy = floor(2.0 * u_cy - y + 0.5);
  }

  sx = clamp(sx, 0.0, u_res.x - 1.0);
  sy = clamp(sy, 0.0, u_res.y - 1.0);

  // UNPACK_FLIP_Y: JS-row N → uv.y = 1 - (N+0.5)/H.
  vec2 sampleUV = vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y);
  vec4 sampled = texture(u_source, sampleUV);
  vec3 rgb = sampled.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, sampled.a);
}
`,rv=null,iv={HORIZONTAL:0,VERTICAL:1,BOTH:2,KALEIDOSCOPE:3},av=(e,t,n,r,i,o,s,c)=>{let l=iv[r];if(l===void 0)return null;let d=F();if(!d)return null;let{gl:f,canvas:p}=d,m=(e=>rv||={prog:a(e,nv,[`u_source`,`u_res`,`u_mode`,`u_segments`,`u_cx`,`u_cy`,`u_levels`])})(f),h=P(f),g=t*(.5+o*.5)-.5,_=n*(.5+s*.5)-.5;G(p,t,n);let v=W(f,`mirror:source`,t,n);return U(f,v,e),u(f,null,t,n,m.prog,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,v.tex),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MIN_FILTER,f.LINEAR),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MAG_FILTER,f.LINEAR),f.uniform1i(m.prog.uniforms.u_source,0),f.uniform2f(m.prog.uniforms.u_res,t,n),f.uniform1i(m.prog.uniforms.u_mode,l),f.uniform1i(m.prog.uniforms.u_segments,i),f.uniform1f(m.prog.uniforms.u_cx,g),f.uniform1f(m.prog.uniforms.u_cy,_),f.uniform1f(m.prog.uniforms.u_levels,c)},h),B(p,t,n)},ov={HORIZONTAL:`HORIZONTAL`,VERTICAL:`VERTICAL`,BOTH:`BOTH`,KALEIDOSCOPE:`KALEIDOSCOPE`},sv={mode:{type:e,options:[{name:`Horizontal`,value:ov.HORIZONTAL},{name:`Vertical`,value:ov.VERTICAL},{name:`Both`,value:ov.BOTH},{name:`Kaleidoscope`,value:ov.KALEIDOSCOPE}],default:ov.KALEIDOSCOPE,desc:`Mirror mode — simple flip or kaleidoscope`},segments:{type:j,range:[2,16],step:1,default:6,desc:`Number of kaleidoscope wedge segments`},offsetX:{type:j,range:[-1,1],step:.01,default:0,desc:`Horizontal center offset`},offsetY:{type:j,range:[-1,1],step:.01,default:0,desc:`Vertical center offset`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},cv={mode:sv.mode.default,segments:sv.segments.default,offsetX:sv.offsetX.default,offsetY:sv.offsetY.default,palette:{...sv.palette.default,options:{levels:256}}},lv=H({name:`Mirror`,func:(e,t=cv)=>{let{mode:n,segments:r,offsetX:i,offsetY:a,palette:o}=t,s=e.width,c=e.height;if(I()&&t._webglAcceleration!==!1){let t=o.name===`nearest`,l=av(e,s,c,n,r,i,a,t?o.options?.levels??256:256);if(l){let e=t?l:d(l,s,c,o);if(e)return K(`Mirror`,`WebGL2`,`${n}${n===`KALEIDOSCOPE`?` segments=${r}`:``}${t?``:`+palettePass`}`),e}}let l=V(e,!1),u=e.getContext(`2d`),f=l.getContext(`2d`);if(!u||!f)return e;let p=u.getImageData(0,0,s,c).data,m=new Uint8ClampedArray(p.length),h=s*(.5+i*.5)-.5,g=c*(.5+a*.5)-.5,_=[0,0,0,0];for(let e=0;e<c;e++)for(let t=0;t<s;t++){let i=t,a=e;if(n===ov.KALEIDOSCOPE){let n=t-h,o=e-g,s=Math.atan2(o,n),c=Math.sqrt(n*n+o*o),l=2*Math.PI/r;(s=(s%l+l)%l)>l/2&&(s=l-s),i=h+Math.cos(s)*c,a=g+Math.sin(s)*c}else(n===ov.HORIZONTAL||n===ov.BOTH)&&t>h&&(i=Math.round(2*h-t)),(n===ov.VERTICAL||n===ov.BOTH)&&e>g&&(a=Math.round(2*g-e));let l=L(t,e,s),[u,d,f,v]=or(p,s,c,i,a,_),x=b(o,y(u,d,f,v),o.options,!1);gn(m,l,x[0],x[1],x[2],v)}return f.putImageData(new ImageData(m,s,c),0,0),l},optionTypes:sv,options:cv,defaults:cv}),uv={EMA:`EMA`,PREVIOUS_FRAME:`PREVIOUS_FRAME`},dv={MASK:`MASK`,HEATMAP:`HEATMAP`,SOURCE:`SOURCE`,DIFFERENCE:`DIFFERENCE`,ACCUMULATED_HEAT:`ACCUMULATED_HEAT`},fv={INFERNO:`INFERNO`,VIRIDIS:`VIRIDIS`,HOT:`HOT`},pv={source:{type:e,options:[{name:`EMA background`,value:uv.EMA,desc:`Compares with a slowly updated background, so stopped things fade out.`},{name:`Previous frame`,value:uv.PREVIOUS_FRAME,desc:`Shows only what changed since the last frame.`}],default:uv.EMA,desc:`Compare against the running background model or just the immediately previous frame`},renderMode:{type:e,options:[{name:`Mask`,value:dv.MASK},{name:`Heatmap`,value:dv.HEATMAP},{name:`Source color`,value:dv.SOURCE},{name:`Difference highlight`,value:dv.DIFFERENCE},{name:`Accumulated heat`,value:dv.ACCUMULATED_HEAT}],default:dv.MASK,desc:`How to visualize detected motion`},threshold:{type:j,range:[0,50],step:1,default:10,desc:`Minimum pixel change to register as motion`},sensitivity:{type:j,range:[1,10],step:.5,default:3,desc:`Amplify detected motion intensity`,visibleWhen:e=>e.renderMode!==dv.ACCUMULATED_HEAT},backgroundColor:{type:z,default:[0,0,0],desc:`Background color where no motion is detected`,visibleWhen:e=>e.renderMode!==dv.ACCUMULATED_HEAT},colorMap:{type:e,options:[{name:`Inferno`,value:fv.INFERNO},{name:`Viridis`,value:fv.VIRIDIS},{name:`Hot`,value:fv.HOT}],default:fv.INFERNO,desc:`Color palette for heat visualization`,visibleWhen:e=>e.renderMode===dv.HEATMAP||e.renderMode===dv.ACCUMULATED_HEAT},accumRate:{type:j,range:[.01,.2],step:.01,default:.05,desc:`How quickly motion builds heat over time`,visibleWhen:e=>e.renderMode===dv.ACCUMULATED_HEAT},coolRate:{type:j,range:[.001,.05],step:.001,default:.01,desc:`How quickly idle areas cool in accumulated heat mode`,visibleWhen:e=>e.renderMode===dv.ACCUMULATED_HEAT}},mv={source:pv.source.default,renderMode:pv.renderMode.default,threshold:pv.threshold.default,sensitivity:pv.sensitivity.default,backgroundColor:pv.backgroundColor.default,colorMap:pv.colorMap.default,accumRate:pv.accumRate.default,coolRate:pv.coolRate.default},hv=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_reference;
uniform sampler2D u_prevOutput;
uniform vec3  u_bg;
uniform float u_threshold;     // 0..1
uniform float u_sensitivity;
uniform float u_accumRate;
uniform float u_coolRate;
uniform float u_haveRef;
uniform float u_havePrev;
uniform float u_seed;
uniform int   u_renderMode;    // 0 MASK, 1 HEATMAP, 2 SOURCE, 3 DIFFERENCE, 4 ACCUM_HEAT
uniform int   u_colorMap;      // 0 INFERNO, 1 VIRIDIS, 2 HOT

vec3 inferno(float t) {
  if (t < 0.25) { float s = t * 4.0; return vec3(s * 100.0, 0.0, s * 150.0) / 255.0; }
  if (t < 0.5)  { float s = (t - 0.25) * 4.0; return vec3(100.0 + s * 155.0, s * 50.0, 150.0 - s * 100.0) / 255.0; }
  if (t < 0.75) { float s = (t - 0.5) * 4.0; return vec3(255.0, 50.0 + s * 150.0, 50.0 - s * 50.0) / 255.0; }
  float s = (t - 0.75) * 4.0;
  return vec3(255.0, 200.0 + s * 55.0, s * 200.0) / 255.0;
}
vec3 viridis(float t) {
  if (t < 0.33) { float s = t * 3.0; return vec3(68.0 - s * 40.0, 1.0 + s * 120.0, 84.0 + s * 80.0) / 255.0; }
  if (t < 0.66) { float s = (t - 0.33) * 3.0; return vec3(28.0 + s * 60.0, 121.0 + s * 70.0, 164.0 - s * 80.0) / 255.0; }
  float s = (t - 0.66) * 3.0;
  return vec3(88.0 + s * 165.0, 191.0 + s * 40.0, 84.0 - s * 40.0) / 255.0;
}
vec3 hot(float t) {
  if (t < 0.33) { float s = t * 3.0; return vec3(s * 255.0, 0.0, 0.0) / 255.0; }
  if (t < 0.66) { float s = (t - 0.33) * 3.0; return vec3(255.0, s * 255.0, 0.0) / 255.0; }
  float s = (t - 0.66) * 3.0;
  return vec3(255.0, 255.0, s * 255.0) / 255.0;
}
vec3 mapHeat(float t, int mode) {
  t = clamp(t, 0.0, 1.0);
  if (mode == 1) return viridis(t);
  if (mode == 2) return hot(t);
  return inferno(t);
}

// The last picture holds the heat as a color, so take it back out of the map.
float heatOf(vec3 color, int mode) {
  vec3 c = color * 255.0;
  float t;
  if (mode == 1) {
    t = c.g < 121.0 ? (c.g - 1.0) / 360.0
      : c.g < 191.0 ? 0.33 + (c.g - 121.0) / 210.0
      : 0.66 + (c.g - 191.0) / 120.0;
  } else if (mode == 2) {
    t = c.b > 0.0 ? 0.66 + c.b / 765.0 : c.g > 0.0 ? 0.33 + c.g / 765.0 : c.r / 765.0;
  } else {
    t = c.b > 0.0 && c.g >= 200.0 ? 0.75 + c.b / 800.0
      : c.g >= 50.0 ? 0.5 + (c.g - 50.0) / 600.0
      : c.r > 100.0 ? 0.25 + (c.r - 100.0) / 620.0
      : c.r / 400.0;
  }
  return clamp(t, 0.0, 1.0);
}

void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 cur = c.rgb;
  if (u_haveRef < 0.5) {
    if (u_renderMode == 4) fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    else fragColor = vec4(cur * 0.3, 1.0);
    return;
  }
  vec3 ref = texture(u_reference, v_uv).rgb;
  float diff = (abs(cur.r - ref.r) + abs(cur.g - ref.g) + abs(cur.b - ref.b)) / 3.0;
  float motion = clamp(((diff - u_threshold) / (80.0/255.0)) * u_sensitivity, 0.0, 1.0);

  if (u_renderMode == 4) {
    float prevHeat = u_havePrev > 0.5 ? heatOf(texture(u_prevOutput, v_uv).rgb, u_colorMap) : 0.0;
    float gained = diff < u_threshold ? 0.0 : diff * u_accumRate;
    float heat = clamp(prevHeat * (1.0 - u_coolRate) + gained, 0.0, 1.0);
    // Changes are often smaller than one of 255 steps: round up or down by chance to keep them.
    float chance = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + u_seed) * 43758.5453) - 0.5;
    fragColor = vec4(mapHeat(heat, u_colorMap) + chance * 0.98 / 255.0, 1.0);
    return;
  }

  if (diff < u_threshold) {
    fragColor = vec4(u_bg, 1.0);
    return;
  }

  if (u_renderMode == 0) {
    fragColor = vec4(vec3(motion), 1.0);
  } else if (u_renderMode == 1) {
    fragColor = vec4(mapHeat(motion, u_colorMap), 1.0);
  } else if (u_renderMode == 2) {
    fragColor = vec4(cur, 1.0);
  } else {
    float v = clamp(64.0/255.0 + diff * 3.0, 0.0, 1.0);
    fragColor = vec4(vec3(v), 1.0);
  }
}
`,gv=null,_v=null,ey=H({history:{prevInput:!0,prevOutput:!0,ema:!0},name:`Motion Analysis`,func:(e,t=mv)=>{let n=String(t.source??mv.source),r=String(t.renderMode??mv.renderMode),i=Number(t.threshold??mv.threshold),o=Number(t.sensitivity??mv.sensitivity),s=Array.isArray(t.backgroundColor)?t.backgroundColor:mv.backgroundColor,c=String(t.colorMap??mv.colorMap),l=Number(t.accumRate??mv.accumRate),d=Number(t.coolRate??mv.coolRate),f=t._ema??null,p=t._prevInput??null,m=t._prevOutput??null,h=e.width,g=e.height,_=F();if(!_)return E(h,g);let{gl:v,canvas:y}=_,b=(e=>gv||=a(e,hv,[`u_source`,`u_reference`,`u_prevOutput`,`u_bg`,`u_threshold`,`u_sensitivity`,`u_accumRate`,`u_coolRate`,`u_haveRef`,`u_havePrev`,`u_seed`,`u_renderMode`,`u_colorMap`]))(v),x=P(v);G(y,h,g);let S=W(v,`motionDetect:source`,h,g);U(v,S,e);let C=W(v,`motionDetect:reference`,h,g),w=!1;n===uv.PREVIOUS_FRAME&&p&&p.length===h*g*4?(v.bindTexture(v.TEXTURE_2D,C.tex),v.pixelStorei(v.UNPACK_FLIP_Y_WEBGL,!0),v.texSubImage2D(v.TEXTURE_2D,0,0,0,h,g,v.RGBA,v.UNSIGNED_BYTE,p),w=!0):n===uv.EMA&&f&&f.length===h*g*4&&(_v&&_v.length===f.length||(_v=new Uint8ClampedArray(f.length)),_v.set(f),v.bindTexture(v.TEXTURE_2D,C.tex),v.pixelStorei(v.UNPACK_FLIP_Y_WEBGL,!0),v.texSubImage2D(v.TEXTURE_2D,0,0,0,h,g,v.RGBA,v.UNSIGNED_BYTE,_v),w=!0);let T=W(v,`motionDetect:prevOutput`,h,g),D=r===dv.ACCUMULATED_HEAT&&!!m&&m.length===h*g*4;D&&(v.bindTexture(v.TEXTURE_2D,T.tex),v.pixelStorei(v.UNPACK_FLIP_Y_WEBGL,!0),v.texSubImage2D(v.TEXTURE_2D,0,0,0,h,g,v.RGBA,v.UNSIGNED_BYTE,m)),u(v,null,h,g,b,()=>{v.activeTexture(v.TEXTURE0),v.bindTexture(v.TEXTURE_2D,S.tex),v.uniform1i(b.uniforms.u_source,0),v.activeTexture(v.TEXTURE1),v.bindTexture(v.TEXTURE_2D,C.tex),v.uniform1i(b.uniforms.u_reference,1),v.activeTexture(v.TEXTURE2),v.bindTexture(v.TEXTURE_2D,T.tex),v.uniform1i(b.uniforms.u_prevOutput,2),v.uniform3f(b.uniforms.u_bg,s[0]/255,s[1]/255,s[2]/255),v.uniform1f(b.uniforms.u_threshold,i/255),v.uniform1f(b.uniforms.u_sensitivity,o),v.uniform1f(b.uniforms.u_accumRate,l),v.uniform1f(b.uniforms.u_coolRate,d),v.uniform1f(b.uniforms.u_haveRef,+!!w),v.uniform1f(b.uniforms.u_havePrev,+!!D),v.uniform1f(b.uniforms.u_seed,Number(t._frameIndex??0)%256*7.31),v.uniform1i(b.uniforms.u_renderMode,(e=>e===dv.HEATMAP?1:e===dv.SOURCE?2:e===dv.DIFFERENCE?3:e===dv.ACCUMULATED_HEAT?4:0)(r)),v.uniform1i(b.uniforms.u_colorMap,(e=>e===fv.VIRIDIS?1:e===fv.HOT?2:0)(c))},x);let O=B(y,h,g);return O?(K(`Motion Analysis`,`WebGL2`,`mode=${r} thr=${i}`),O):E(h,g)},optionTypes:pv,options:mv,defaults:mv,description:`Analyze motion against the background model or previous frame and render it as a mask, highlight, or persistent heatmap`,temporal:!0,requiresGL:!0}),ty={BLEND:`BLEND`,SHUTTER:`SHUTTER`,MAX:`MAX`,ADDITIVE:`ADDITIVE`,RUNNING_AVERAGE:`RUNNING_AVERAGE`},ny={mode:{type:e,options:[{name:`Blend`,value:ty.BLEND,desc:`Soft trails that fade behind movement.`},{name:`Shutter average`,value:ty.SHUTTER,desc:`Averages the last few frames, like a slow shutter.`},{name:`Long exposure max`,value:ty.MAX,desc:`Bright things leave trails that slowly fade.`},{name:`Long exposure additive`,value:ty.ADDITIVE,desc:`Light builds up, so trails get brighter.`},{name:`Running average`,value:ty.RUNNING_AVERAGE,desc:`Moving things blur away and still ones stay.`}],default:ty.BLEND,desc:`Choose between soft ghosting, slow-shutter averaging, or brighter long-exposure accumulation`},blendFactor:{type:j,range:[.1,.95],step:.05,default:.7,desc:`Weight of the previous frame in blend mode`,visibleWhen:e=>e.mode===ty.BLEND},windowSize:{type:j,range:[2,30],step:1,default:8,desc:`How many recent frames get averaged in shutter mode`,visibleWhen:e=>e.mode===ty.SHUTTER},decay:{type:j,range:[.01,.3],step:.01,default:.05,desc:`How fast old light fades in accumulation modes`,visibleWhen:e=>e.mode!==ty.SHUTTER},brightnessThreshold:{type:j,range:[0,255],step:5,default:30,desc:`Only accumulate pixels brighter than this in long-exposure modes`,visibleWhen:e=>e.mode===ty.MAX||e.mode===ty.ADDITIVE},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:15,desc:`Playback speed when using the built-in animation toggle`,visibleWhen:e=>e.mode===ty.MAX||e.mode===ty.ADDITIVE},animate:{type:ct,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},visibleWhen:e=>e.mode===ty.MAX||e.mode===ty.ADDITIVE,desc:`Keeps running the filter, so that it moves on a still image too`}},ry={mode:ny.mode.default,blendFactor:ny.blendFactor.default,windowSize:ny.windowSize.default,decay:ny.decay.default,brightnessThreshold:ny.brightnessThreshold.default,animSpeed:ny.animSpeed.default},iy=30,ay=`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2DArray u_frames;
uniform int u_filled;
${sr}
// Slow-shutter accumulation integrates photon flux over time, so the frames
// must be summed in linear light (each layer is stored sRGB-encoded); average
// there and re-encode once at output. Gamma-space averaging crushes midtones.
void main() {
  vec3 acc = vec3(0.0);
  float aAcc = 0.0;
  for (int i = 0; i < ${iy}; i++) {
    if (i >= u_filled) break;
    vec4 s = texture(u_frames, vec3(v_uv, float(i)));
    acc += oc_srgbToLinear(s.rgb);
    aAcc += s.a;
  }
  float inv = 1.0 / float(u_filled);
  fragColor = vec4(oc_linearToSrgb(acc * inv), aAcc * inv);
}
`,oy=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_prev;
uniform float u_havePrev;
uniform int   u_mode;          // 0 BLEND, 1 MAX, 2 ADDITIVE, 3 RUNNING_AVERAGE
uniform float u_blendFactor;
uniform float u_decay;
uniform float u_brightThresh;  // sRGB 0..1
${sr}
// Every accumulation mode integrates light over frames, so blend / max / add /
// running-average all combine in linear light (source and history are stored
// sRGB-encoded) and re-encode once at output. The brightness gate stays in
// sRGB so its 0-255 UI value keeps its perceptual meaning.
// History is 8-bit: rounding would hold a slow fade still for ever, so what is
// not yet at its goal moves by at least one level.
vec3 settle(vec3 next, vec3 prev, vec3 goal) {
  vec3 stuck = step(abs(next - prev), vec3(0.5 / 255.0)) * step(0.75 / 255.0, abs(goal - prev));
  return mix(next, prev + sign(goal - prev) / 255.0, stuck);
}

void main() {
  vec4 curTex = texture(u_source, v_uv);
  vec3 curS = curTex.rgb;              // sRGB
  float a = curTex.a;
  if (u_havePrev < 0.5) {
    fragColor = vec4(curS, a);         // first frame: pass through unchanged
    return;
  }
  vec3 cur = oc_srgbToLinear(curS);
  vec3 prevS = texture(u_prev, v_uv).rgb;
  vec3 prev = oc_srgbToLinear(prevS);
  float retain = 1.0 - u_decay;

  if (u_mode == 0) {
    vec3 o = prev * u_blendFactor + cur * (1.0 - u_blendFactor);
    fragColor = vec4(settle(oc_linearToSrgb(o), prevS, curS), a);
    return;
  }
  if (u_mode == 1 || u_mode == 2) {
    float lum = (curS.r + curS.g + curS.b) / 3.0;
    bool above = lum >= u_brightThresh;
    if (u_mode == 1) {
      vec3 dec = oc_linearToSrgb(prev * retain);
      if (u_decay > 0.0) dec = settle(dec, prevS, vec3(0.0));
      fragColor = vec4(above ? max(curS, dec) : dec, a);
    } else {
      float add = above ? 0.3 : 0.0;
      vec3 sum = oc_linearToSrgb(clamp(prev * retain + cur * add, 0.0, 1.0));
      vec3 goal = oc_linearToSrgb(clamp(cur * add / max(u_decay, 1e-4), 0.0, 1.0));
      fragColor = vec4(u_decay > 0.0 ? settle(sum, prevS, goal) : sum, a);
    }
    return;
  }
  // RUNNING_AVERAGE
  vec3 average = oc_linearToSrgb(prev * retain + cur * u_decay);
  fragColor = vec4(u_decay > 0.0 ? settle(average, prevS, curS) : average, a);
}
`,sy=null,cy=null,ly=0,uy=0,dy=0,fy=0,py=0,my=null,hy=(e,t,n)=>{if(my&&dy===t&&fy===n)return my;my&&e.deleteTexture(my);let r=e.createTexture();return r?(e.bindTexture(e.TEXTURE_2D_ARRAY,r),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage3D(e.TEXTURE_2D_ARRAY,0,e.RGBA8,t,n,iy,0,e.RGBA,e.UNSIGNED_BYTE,null),my=r,r):null},gy=H({history:{prevOutput:!0},name:`Long Exposure`,func:(e,t=ry)=>{let n=String(t.mode??ry.mode),r=Number(t.blendFactor??ry.blendFactor),i=Math.max(2,Math.min(iy,Math.round(Number(t.windowSize??ry.windowSize)))),o=Number(t.decay??ry.decay),s=Number(t.brightnessThreshold??ry.brightnessThreshold),c=t._prevOutput??null,l=Number(t._frameIndex??0),d=e.width,f=e.height,p=F();if(!p)return E(d,f);let{gl:m,canvas:h}=p,g=P(m);G(h,d,f);let _=W(m,`longExposure:source`,d,f);if(U(m,_,e),n===ty.SHUTTER){let t=(e=>sy||=a(e,ay,[`u_frames`,`u_filled`]))(m),n=hy(m,d,f);if(!n)return E(d,f);(dy!==d||fy!==f||py!==i||l===0)&&(dy=d,fy=f,py=i,uy=ly=0);let r=ly%i;m.bindTexture(m.TEXTURE_2D_ARRAY,n),m.pixelStorei(m.UNPACK_FLIP_Y_WEBGL,!0),m.texSubImage3D(m.TEXTURE_2D_ARRAY,0,0,0,r,d,f,1,m.RGBA,m.UNSIGNED_BYTE,e),ly++,uy=Math.min(uy+1,i),u(m,null,d,f,t,()=>{m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D_ARRAY,n),m.uniform1i(t.uniforms.u_frames,0),m.uniform1i(t.uniforms.u_filled,uy)},g)}else{let e=(e=>cy||=a(e,oy,[`u_source`,`u_prev`,`u_havePrev`,`u_mode`,`u_blendFactor`,`u_decay`,`u_brightThresh`]))(m),t=W(m,`longExposure:prev`,d,f),i=!!c&&c.length===d*f*4;i&&(m.bindTexture(m.TEXTURE_2D,t.tex),m.pixelStorei(m.UNPACK_FLIP_Y_WEBGL,!0),m.texSubImage2D(m.TEXTURE_2D,0,0,0,d,f,m.RGBA,m.UNSIGNED_BYTE,c)),u(m,null,d,f,e,()=>{m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,_.tex),m.uniform1i(e.uniforms.u_source,0),m.activeTexture(m.TEXTURE1),m.bindTexture(m.TEXTURE_2D,t.tex),m.uniform1i(e.uniforms.u_prev,1),m.uniform1f(e.uniforms.u_havePrev,+!!i),m.uniform1i(e.uniforms.u_mode,(e=>e===ty.MAX?1:e===ty.ADDITIVE?2:e===ty.RUNNING_AVERAGE?3:0)(n)),m.uniform1f(e.uniforms.u_blendFactor,r),m.uniform1f(e.uniforms.u_decay,o),m.uniform1f(e.uniforms.u_brightThresh,s/255)},g)}let v=B(h,d,f);return v?(K(`Long Exposure`,`WebGL2`,`mode=${n}`),v):E(d,f)},optionTypes:ny,options:ry,defaults:ry,description:`Blend, average, or accumulate recent frames for ghost trails, slow-shutter smear, and long-exposure light painting`,temporal:!0,requiresGL:!0});hr(()=>{my=null,uy=ly=dy=fy=py=0});var _y={CENTER_STACK:`CENTER_STACK`,GRID_2X2:`GRID_2X2`,GRID_3X3:`GRID_3X3`,PIP:`PIP`},e2=e=>Math.max(0,Math.min(255,Math.round(e))),t2=e=>Math.max(0,Math.min(1,e)),n2=(e,t,n)=>{let r=(e%360+360)%360,i=t2(t),a=t2(n),o=(1-Math.abs(2*a-1))*i,s=r/60,c=o*(1-Math.abs(s%2-1)),l=0,u=0,d=0;s>=0&&s<1?(l=o,u=c):s>=1&&s<2?(l=c,u=o):s>=2&&s<3?(u=o,d=c):s>=3&&s<4?(u=c,d=o):s>=4&&s<5?(l=c,d=o):(l=o,d=c);let f=a-o/2;return[e2((l+f)*255),e2((u+f)*255),e2((d+f)*255)]},r2=8,i2=(e,t,n,r=0,i=0)=>{let a=Math.max(r2,Math.round(e*n)),o=Math.max(r2,Math.round(t*n));return{x:Math.round((e-a)/2+r),y:Math.round((t-o)/2+i),w:a,h:o}},a2=(e,t,n)=>{let{x:r,y:i,w:a,h:o}=e;return a<r2||o<r2||r>=t||i>=n||r+a<=0||i+o<=0||(r<0&&(a+=r,r=0),i<0&&(o+=i,i=0),r+a>t&&(a=t-r),i+o>n&&(o=n-i),a<r2||o<r2)?null:{x:r,y:i,w:a,h:o}},o2=(e,t,n,r,i,a,o)=>{let s=a**+(t+1),c=o*Math.min(r,i)*(t+1),l=n*.05+t*.8,u=Math.cos(l)*c,d=Math.sin(l*1.19)*c;if(e===_y.CENTER_STACK)return a2(i2(r,i,s,u,d),r,i);if(e===_y.PIP){let e=Math.max(.14,.42*s),n=Math.max(r2,Math.round(r*e)),a=Math.max(r2,Math.round(i*e)),o=Math.round(12+4*t);return a2({x:Math.round(r-n-o+u*.45),y:Math.round(o+d*.45),w:n,h:a},r,i)}let f=e===_y.GRID_3X3?3:2,p=r/f,m=i/f,h=((n+t)%(f*f)+f*f)%(f*f),g=h%f,_=Math.floor(h/f),v=Math.max(.35,.95*s+.15),y=Math.max(r2,Math.round(p*v)),b=Math.max(r2,Math.round(m*v));return a2({x:Math.round(g*p+(p-y)/2+u*.4),y:Math.round(_*m+(m-b)/2+d*.4),w:y,h:b},r,i)},s2=(e,t,n,r)=>{let{x:i,y:a,w:o,h:s}=t,[c,l,u]=n,d=Math.max(4,Math.round(Math.min(20,s*.12))),f=Math.max(1,Math.round(Math.min(3,d*.18)));e.save(),e.globalAlpha=Math.max(.15,Math.min(.9,r)),e.fillStyle=`rgba(${Math.round(c*.25)}, ${Math.round(l*.28)}, ${Math.round(u*.35)}, 0.8)`,e.fillRect(i,a,o,d),e.strokeStyle=`rgba(${Math.round(c*.7)}, ${Math.round(l*.75)}, ${Math.round(u*.9)}, 0.95)`,e.lineWidth=1,e.strokeRect(i+.5,a+.5,Math.max(1,o-1),Math.max(1,s-1));let p=a+Math.round(d*.5),m=i+Math.round(d*.7);e.fillStyle=`rgba(245, 245, 245, 0.85)`,e.beginPath(),e.arc(m,p,f,0,Math.PI*2),e.fill(),e.fillStyle=`rgba(${Math.round(c*.95)}, ${Math.round(l*.95)}, ${Math.round(u*.95)}, 0.9)`,e.beginPath(),e.arc(m+f*3,p,f,0,Math.PI*2),e.fill(),e.restore()},c2=e=>{let t=t2(e);return{s:t,blockSize:3+Math.round(t*11),quantStep:8+Math.round(t*34),blockBlend:.2+t*.5,lineDim:1-t*.18,shift:Math.round(t*2),chromaMix:t*.45}},l2=(e,t,n,r,i)=>{let{s:a,blockSize:o,quantStep:s,blockBlend:c,lineDim:l,shift:u,chromaMix:d}=c2(r);if(a<=.001)return;for(let r=0;r<n;r+=o){let l=Math.min(n,r+o);for(let n=0;n<t;n+=o){let u=Math.min(t,n+o),d=0,f=0,p=0,m=0;for(let i=r;i<l;i+=1){let r=i*t*4;for(let t=n;t<u;t+=1){let n=r+t*4;e[n+3]!==0&&(d+=e[n],f+=e[n+1],p+=e[n+2],m+=1)}}if(!m)continue;let h=((n*29+r*17+i*11&31)-15.5)*a,g=d/m,_=f/m,v=p/m,y=e2(Math.round(g/s)*s+h),b=e2(Math.round(_/s)*s+h*.75),x=e2(Math.round(v/s)*s+h*1.1);for(let i=r;i<l;i+=1){let r=i*t*4;for(let t=n;t<u;t+=1){let n=r+t*4;e[n+3]!==0&&(e[n]=e2(e[n]*(1-c)+y*c),e[n+1]=e2(e[n+1]*(1-c)+b*c),e[n+2]=e2(e[n+2]*(1-c)+x*c))}}}}for(let r=0;r<n;r+=1){if((r+i)%3!=0)continue;let n=r*t*4;for(let r=0;r<t;r+=1){let t=n+r*4;e[t+3]!==0&&(e[t]=e2(e[t]*l),e[t+1]=e2(e[t+1]*l),e[t+2]=e2(e[t+2]*l))}}if(u<1)return;let f=new Uint8ClampedArray(e);for(let r=0;r<n;r+=1){let n=r*t*4;for(let r=0;r<t;r+=1){let i=n+r*4;if(f[i+3]===0)continue;let a=Math.max(0,r-u),o=Math.min(t-1,r+u),s=n+a*4,c=f[n+o*4],l=f[s+2];e[i]=e2(f[i]*(1-d)+c*d),e[i+2]=e2(f[i+2]*(1-d)+l*d)}}},u2=`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D u_overlay;
uniform ivec2 u_size;
uniform int u_block;
uniform int u_quant;
uniform int u_frame;
uniform float u_strength;
out vec4 fragColor;

void main() {
  ivec2 from = ivec2(gl_FragCoord.xy) * u_block;
  ivec2 to = min(from + u_block, u_size);
  ivec3 sum = ivec3(0);
  int count = 0;
  for (int yy = 0; yy < 14; yy++) {
    if (from.y + yy >= to.y) break;
    for (int xx = 0; xx < 14; xx++) {
      if (from.x + xx >= to.x) break;
      vec4 c = texelFetch(u_overlay, ivec2(from.x + xx, u_size.y - 1 - from.y - yy), 0);
      if (c.a == 0.0) continue;
      sum += ivec3(c.rgb * 255.0 + 0.5);
      count++;
    }
  }
  if (count == 0) {
    fragColor = vec4(0.0);
    return;
  }
  float noise = (float((from.x * 29 + from.y * 17 + u_frame) & 31) - 15.5) * u_strength;
  ivec3 steps = (2 * sum + u_quant * count) / (2 * u_quant * count);
  vec3 level = vec3(steps * u_quant) + noise * vec3(1.0, 0.75, 1.1);
  fragColor = vec4(clamp(floor(level + 0.5), 0.0, 255.0) / 255.0, 1.0);
}
`,d2=`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D u_source;
uniform sampler2D u_overlay;
uniform sampler2D u_blocks;
uniform ivec2 u_size;
uniform int u_block;
uniform int u_line;
uniform int u_shift;
uniform float u_worn;
uniform float u_blend;
uniform float u_dim;
uniform float u_chroma;
uniform float u_mix;
out vec4 fragColor;

vec3 toByte(vec3 c) { return clamp(floor(c + 0.5), 0.0, 255.0); }

vec4 pane(ivec2 p) {
  vec4 c = floor(texelFetch(u_overlay, ivec2(p.x, u_size.y - 1 - p.y), 0) * 255.0 + 0.5);
  if (u_worn < 0.5 || c.a == 0.0) return c;
  vec3 block = floor(texelFetch(u_blocks, p / u_block, 0).rgb * 255.0 + 0.5);
  c.rgb = toByte(c.rgb * (1.0 - u_blend) + block * u_blend);
  if ((p.y + u_line) % 3 == 0) c.rgb = toByte(c.rgb * u_dim);
  return c;
}

void main() {
  ivec2 p = ivec2(int(gl_FragCoord.x), u_size.y - 1 - int(gl_FragCoord.y));
  vec4 c = pane(p);
  if (u_shift > 0 && c.a > 0.0) {
    float red = pane(ivec2(min(p.x + u_shift, u_size.x - 1), p.y)).r;
    float blue = pane(ivec2(max(p.x - u_shift, 0), p.y)).b;
    c.rgb = toByte(vec3(
      c.r * (1.0 - u_chroma) + red * u_chroma,
      c.g,
      c.b * (1.0 - u_chroma) + blue * u_chroma
    ));
  }
  float opacity = c.a / 255.0 * u_mix;
  vec3 under = floor(texelFetch(u_source, ivec2(gl_FragCoord.xy), 0).rgb * 255.0 + 0.5);
  fragColor = vec4(toByte(under * (1.0 - opacity) + c.rgb * opacity) / 255.0, 1.0);
}
`,f2=null,p2=(e,t,n,r,i)=>{let o=F();if(!o)return null;let{gl:s,canvas:c}=o,{width:l,height:d}=e;f2??={blocks:a(s,u2,[`u_overlay`,`u_size`,`u_block`,`u_quant`,`u_frame`,`u_strength`]),panes:a(s,d2,[`u_source`,`u_overlay`,`u_blocks`,`u_size`,`u_block`,`u_line`,`u_shift`,`u_worn`,`u_blend`,`u_dim`,`u_chroma`,`u_mix`])};let{blocks:f,panes:p}=f2,{s:m,blockSize:h,quantStep:g,blockBlend:_,lineDim:v,shift:y,chromaMix:b}=c2(n),x=m>.001,S=(e,t,n)=>{s.activeTexture(s.TEXTURE0+e),s.bindTexture(s.TEXTURE_2D,t),s.uniform1i(n,e)},C=W(s,`infiniteCallWindows:source`,l,d);U(s,C,e);let w=W(s,`infiniteCallWindows:overlay`,l,d);U(s,w,t);let T=Math.ceil(l/h),E=Math.ceil(d/h),D=W(s,`infiniteCallWindows:blocks`,T,E),O=P(s);return x&&u(s,D,T,E,f,()=>{let{uniforms:e}=f;S(0,w.tex,e.u_overlay),s.uniform2i(e.u_size,l,d),s.uniform1i(e.u_block,h),s.uniform1i(e.u_quant,g),s.uniform1i(e.u_frame,i*11&31),s.uniform1f(e.u_strength,m)},O),G(c,l,d),u(s,null,l,d,p,()=>{let{uniforms:e}=p;S(0,C.tex,e.u_source),S(1,w.tex,e.u_overlay),S(2,D.tex,e.u_blocks),s.uniform2i(e.u_size,l,d),s.uniform1i(e.u_block,h),s.uniform1i(e.u_line,i%3),s.uniform1i(e.u_shift,x?y:0),s.uniform1f(e.u_worn,+!!x),s.uniform1f(e.u_blend,_),s.uniform1f(e.u_dim,v),s.uniform1f(e.u_chroma,b),s.uniform1f(e.u_mix,r)},O),s.isContextLost()?null:B(c,l,d)},m2={layout:{type:e,label:`Layout`,options:[{name:`Center stack`,value:_y.CENTER_STACK},{name:`2x2 grid`,value:_y.GRID_2X2},{name:`3x3 grid`,value:_y.GRID_3X3},{name:`Picture-in-picture`,value:_y.PIP}],default:_y.CENTER_STACK,desc:`Choose how recursive windows are arranged across the frame`},depth:{type:j,label:`Depth`,range:[1,12],step:1,default:5,desc:`How many recursive generations of call windows to draw`},scalePerDepth:{type:j,label:`Scale per depth`,range:[.6,.98],step:.01,default:.84,desc:`How aggressively each deeper pane shrinks`},drift:{type:j,label:`UI drift`,range:[0,.08],step:.002,default:.018,desc:`Subtle per-depth motion offset that feels like digital window drift`},mix:{type:j,label:`Mix`,range:[.1,.95],step:.05,default:.72,desc:`Blend amount of recursive panes over the live source`},uiChrome:{type:J,label:`UI chrome`,default:!0,desc:`Draw subtle pane headers, borders, and status dots`},digitalDegrade:{type:j,label:`Digital degrade`,range:[0,1],step:.05,default:.35,desc:`Add block quantization, chroma offset, and scanline cadence to recursive panes`},accentHue:{type:j,label:`Accent hue`,range:[0,360],step:1,default:205,desc:`Hue used for pane chrome and UI highlights`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:15,desc:`How often to redraw an animated still`},animate:{type:ct,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},desc:`Keeps running the filter, so that it moves on a still image too`}},h2={layout:m2.layout.default,depth:m2.depth.default,scalePerDepth:m2.scalePerDepth.default,drift:m2.drift.default,mix:m2.mix.default,uiChrome:m2.uiChrome.default,digitalDegrade:m2.digitalDegrade.default,accentHue:m2.accentHue.default,animSpeed:m2.animSpeed.default},g2=H({history:{prevOutput:!0},name:`Infinite Call Windows`,func:(e,t=h2)=>{let{layout:n,depth:r,scalePerDepth:i,drift:a,mix:s,uiChrome:c,digitalDegrade:l,accentHue:u}=t,d=t._prevOutput??null,f=Number(t._frameIndex??0),p=V(e,!1),m=e.getContext(`2d`),h=p.getContext(`2d`);if(!m||!h)return e;let g=e.width,_=e.height,v=m.getImageData(0,0,g,_).data,y=new Uint8ClampedArray(v.length);if(!d||d.length!==v.length)return y.set(v),h.putImageData(new ImageData(y,g,_),0,0),p;let b=V(e,!1),x=b.getContext(`2d`),S=V(e,!1),C=S.getContext(`2d`),w=()=>{o(b),o(S)};if(!x||!C)return y.set(v),h.putImageData(new ImageData(y,g,_),0,0),p;x.putImageData(new ImageData(new Uint8ClampedArray(d),g,_),0,0);let T=n2(u||0,.72,.58),E=Math.max(1,Math.round(r||1));for(let e=0;e<E;e+=1){let t=o2(n||_y.CENTER_STACK,e,f,g,_,Math.max(.6,Math.min(.98,i||.84)),Math.max(0,Math.min(.08,a||0)));if(!t)continue;let r=Math.max(.08,.84**e);C.save(),C.globalAlpha=r,C.drawImage(b,t.x,t.y,t.w,t.h),C.restore(),c&&s2(C,t,T,Math.max(.15,r*.95))}let D=Math.max(.1,Math.min(.95,s||.72)),O=t._webglAcceleration===!1?null:p2(e,S,l||0,D,f);if(O)return K(`Infinite Call Windows`,`WebGL2`,`depth=${E}`),w(),o(p),O;let k=C.getImageData(0,0,g,_).data;l2(k,g,_,l||0,f);for(let e=0;e<v.length;e+=4){let t=k[e+3]/255*D,n=1-t;y[e]=e2(v[e]*n+k[e]*t),y[e+1]=e2(v[e+1]*n+k[e+1]*t),y[e+2]=e2(v[e+2]*n+k[e+2]*t),y[e+3]=255}return K(`Infinite Call Windows`,`JS`,`depth=${E}`),w(),h.putImageData(new ImageData(y,g,_),0,0),p},optionTypes:m2,options:h2,defaults:h2,description:`Recursive meeting panes with digital UI chrome, blocky compression wear, and endless self-view nesting`,temporal:!0,noWASM:`Canvas2D primitives (fillRect/strokeRect/fillText/drawImage) dominate; WASM can't replace those without re-implementing Canvas2D`}),_2={keyframeInterval:{type:j,range:[2,30],step:1,default:8,desc:`How many frames pass before a new keyframe is captured`},smear:{type:j,range:[0,1],step:.05,default:.65,desc:`How strongly the held keyframe drags into the in-between frames`}},e4={keyframeInterval:_2.keyframeInterval.default,smear:_2.smear.default},t4=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_keyframe;
uniform float u_smearMix;

void main() {
  fragColor = mix(texture(u_source, v_uv), texture(u_keyframe, v_uv), u_smearMix);
}
`,n4=null,r4=()=>({intervalCache:0,framesSinceCapture:0,lastKey:null}),i4=se(r4,(e,t)=>{tn(`keyframeSmear:keyframe:${t}`)}),a4=r4(),o4=H({name:`Keyframe Smear`,func:(e,t=e4)=>{a4=i4(t);let n=Math.max(2,Math.round(Number(t.keyframeInterval??e4.keyframeInterval))),r=Math.max(0,Math.min(1,Number(t.smear??e4.smear))),i=Number(t._frameIndex??0),o=e.width,s=e.height,c=F();if(!c)return E(o,s);let{gl:l,canvas:d}=c,f=(e=>n4||=a(e,t4,[`u_source`,`u_keyframe`,`u_smearMix`]))(l),p=P(l);G(d,o,s);let m=W(l,`keyframeSmear:source`,o,s);U(l,m,e);let h=W(l,`keyframeSmear:keyframe:${ur(t)}`,o,s);(a4.intervalCache!==n||a4.lastKey!==h||i===0)&&(a4.intervalCache=n,a4.lastKey=h,a4.framesSinceCapture=n),a4.framesSinceCapture>=n&&(l.bindTexture(l.TEXTURE_2D,h.tex),l.pixelStorei(l.UNPACK_FLIP_Y_WEBGL,!0),l.texImage2D(l.TEXTURE_2D,0,l.RGBA8,l.RGBA,l.UNSIGNED_BYTE,e),a4.framesSinceCapture=0);let g=r*(1-Math.min(1,a4.framesSinceCapture/Math.max(1,n))*.45);u(l,null,o,s,f,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,m.tex),l.uniform1i(f.uniforms.u_source,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,h.tex),l.uniform1i(f.uniforms.u_keyframe,1),l.uniform1f(f.uniforms.u_smearMix,g)},p),a4.framesSinceCapture++;let _=B(d,o,s);return _?(K(`Keyframe Smear`,`WebGL2`,`interval=${n} smear=${r}`),_):E(o,s)},optionTypes:_2,options:e4,defaults:e4,description:`Capture sparse keyframes and drag them through the in-between frames for compressed, smeared temporal interpolation`,temporal:!0,requiresGL:!0}),s4={blockSize:{type:j,range:[4,32],step:2,default:12,desc:`Pixelation block size for affected areas`},invert:{type:J,default:!1,desc:`Pixelate static areas instead of moving`},threshold:{type:j,range:[1,50],step:1,default:5,desc:`Motion sensitivity — lower = more reactive`}},c4={blockSize:s4.blockSize.default,invert:s4.invert.default,threshold:s4.threshold.default},l4=H({history:{ema:!0},name:`Motion Pixelate`,func:(e,t=c4)=>{let n=Number(t.blockSize??c4.blockSize),r=!!(t.invert??c4.invert),i=Number(t.threshold??c4.threshold),a=t._ema??null,{width:o,height:s}=e,c=V(e,!1),l=e.getContext(`2d`),u=c.getContext(`2d`);if(!l||!u)return e;let d=l.getImageData(0,0,o,s).data;for(let e=0;a&&e<s;e+=n){let t=Math.min(e+n,s);for(let s=0;s<o;s+=n){let c=Math.min(s+n,o),l=(c-s)*(t-e),u=0;for(let n=e;n<t;n++){let e=(n*o+c)*4;for(let t=(n*o+s)*4;t<e;t+=4)u+=(Math.abs(d[t]-a[t])+Math.abs(d[t+1]-a[t+1])+Math.abs(d[t+2]-a[t+2]))/3}let f=u/l;if(!(r?f<i:f>i))continue;let p=0,m=0,h=0,g=0;for(let n=e;n<t;n++){let e=(n*o+c)*4;for(let t=(n*o+s)*4;t<e;t+=4)p+=d[t],m+=d[t+1],h+=d[t+2],g+=d[t+3]}p=Math.round(p/l),m=Math.round(m/l),h=Math.round(h/l),g=Math.round(g/l);for(let n=e;n<t;n++){let e=(n*o+c)*4;for(let t=(n*o+s)*4;t<e;t+=4)d[t]=p,d[t+1]=m,d[t+2]=h,d[t+3]=g}}}return u.putImageData(new ImageData(d,o,s),0,0),c},optionTypes:s4,options:c4,defaults:c4,description:`Moving areas become pixelated — privacy/censorship or artistic motion effect`,temporal:!0}),u4=Math.sqrt(3),d4=(e,t)=>{let n=-e-t,r=Math.round(e),i=Math.round(n),a=Math.round(t),o=Math.abs(r-e),s=Math.abs(i-n),c=Math.abs(a-t);return o>s&&o>c?r=-i-a:c>=s&&(a=-r-i),[r,a]},f4=(e,t,n)=>{let r=e-n,i=t-n;return d4((u4/3*r-i/3)/n,2/3*i/n)},p4=(e,t,n)=>[n*u4*(e+t/2)+n,n*1.5*t+n],m4=(e,t)=>e[0]===t[0]&&e[1]===t[1],h4={cellSize:{type:j,range:[4,64],step:1,default:16,desc:`Hex cell diameter in pixels`},outline:{type:J,default:!1,desc:`Draw 1px seams between neighboring hex cells`},outlineColor:{type:z,default:[0,0,0],desc:`Outline color when seam drawing is enabled`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},g4={cellSize:h4.cellSize.default,outline:h4.outline.default,outlineColor:h4.outlineColor.default,palette:{...h4.palette.default,options:{levels:256}}},_4=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_size;
uniform int   u_outline;
uniform vec3  u_outlineColor;

const float SQRT3 = 1.7320508;

vec2 roundHex(float qf, float rf) {
  float x = qf;
  float z = rf;
  float y = -x - z;
  float rx = floor(x + 0.5);
  float ry = floor(y + 0.5);
  float rz = floor(z + 0.5);
  float xDiff = abs(rx - x);
  float yDiff = abs(ry - y);
  float zDiff = abs(rz - z);
  if (xDiff > yDiff && xDiff > zDiff) rx = -ry - rz;
  else if (zDiff >= yDiff) rz = -rx - ry;
  return vec2(rx, rz);
}

vec2 pxToHex(float x, float y) {
  float px = x - u_size;
  float py = y - u_size;
  float q = (SQRT3 / 3.0 * px - py / 3.0) / u_size;
  float r = (2.0 / 3.0 * py) / u_size;
  return roundHex(q, r);
}

vec2 hexToCenter(vec2 qr) {
  return vec2(
    u_size * SQRT3 * (qr.x + qr.y * 0.5) + u_size,
    u_size * 1.5 * qr.y + u_size
  );
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  vec2 cell = pxToHex(x, y);

  if (u_outline == 1) {
    vec2 right = pxToHex(min(u_res.x - 1.0, x + 1.0), y);
    vec2 down = pxToHex(x, min(u_res.y - 1.0, y + 1.0));
    if (right != cell || down != cell) {
      fragColor = vec4(u_outlineColor, 1.0);
      return;
    }
  }

  vec2 c = hexToCenter(cell);
  float sx = clamp(floor(c.x + 0.5), 0.0, u_res.x - 1.0);
  float sy = clamp(floor(c.y + 0.5), 0.0, u_res.y - 1.0);
  vec2 uv = vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y);
  fragColor = texture(u_source, uv);
}
`,e3=null,t3=H({name:`Hex Pixelate`,func:(e,t=g4)=>{let{cellSize:n,outline:r,outlineColor:i,palette:o}=t,c=e.width,l=e.height,f=Math.max(2,n*.5);if(I()&&t._webglAcceleration!==!1){let t=F();if(t){let{gl:s,canvas:p}=t,m=(e=>e3||={hex:a(e,_4,[`u_source`,`u_res`,`u_size`,`u_outline`,`u_outlineColor`])})(s),h=P(s);G(p,c,l);let g=W(s,`hexPixelate:source`,c,l);U(s,g,e),u(s,null,c,l,m.hex,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,g.tex),s.uniform1i(m.hex.uniforms.u_source,0),s.uniform2f(m.hex.uniforms.u_res,c,l),s.uniform1f(m.hex.uniforms.u_size,f),s.uniform1i(m.hex.uniforms.u_outline,+!!r),s.uniform3f(m.hex.uniforms.u_outlineColor,i[0]/255,i[1]/255,i[2]/255)},h);let _=B(p,c,l);if(_){let e=Y(o),t=e?_:d(_,c,l,o);if(t)return K(`Hex Pixelate`,`WebGL2`,`size=${n}${e?``:`+palettePass`}`),t}}}s(`Hex Pixelate`,!1,`fallback JS`);let p=V(e,!1),m=e.getContext(`2d`),h=p.getContext(`2d`);if(!m||!h)return e;let g=m.getImageData(0,0,c,l).data,_=new Uint8ClampedArray(g.length);for(let e=0;e<l;e++)for(let t=0;t<c;t++){let n=f4(t,e,f),a=L(t,e,c);if(r){let r=f4(Math.min(c-1,t+1),e,f),o=f4(t,Math.min(l-1,e+1),f);if(!m4(n,r)||!m4(n,o)){_[a]=i[0],_[a+1]=i[1],_[a+2]=i[2],_[a+3]=255;continue}}let[s,u]=p4(n[0],n[1],f),d=un(0,c-1,Math.round(s)),p=un(0,l-1,Math.round(u)),m=L(d,p,c),h=O(o,y(g[m],g[m+1],g[m+2],g[m+3]),o.options);_[a]=h[0],_[a+1]=h[1],_[a+2]=h[2],_[a+3]=g[m+3]}return h.putImageData(new ImageData(_,c,l),0,0),p},optionTypes:h4,options:g4,defaults:g4}),n3=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform float u_low;       // 0..255
uniform float u_high;      // 0..255
uniform int   u_invert;    // 1 = invert
uniform int   u_bgMode;    // 0 = transparent, 1 = black, 2 = white

void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 src = c.rgb * 255.0;
  float lum = 0.2126 * src.r + 0.7152 * src.g + 0.0722 * src.b;
  float mask;
  if (u_low == u_high) {
    mask = lum < u_low ? 0.0 : 1.0;
  } else {
    float t = clamp((lum - u_low) / (u_high - u_low), 0.0, 1.0);
    mask = t * t * (3.0 - 2.0 * t);
  }
  if (u_invert == 1) mask = 1.0 - mask;

  if (u_bgMode == 0) {
    float a = floor(mask * c.a * 255.0 + 0.5) / 255.0;
    fragColor = vec4(c.rgb, a);
  } else {
    float bg = u_bgMode == 2 ? 1.0 : 0.0;
    vec3 out3 = floor(src * mask + bg * 255.0 * (1.0 - mask) + 0.5) / 255.0;
    fragColor = vec4(out3, c.a);
  }
}
`,r3=null,i3=(e,t,n,r,i,o,s)=>{let c=F();if(!c)return null;let{gl:l,canvas:d}=c,f=(e=>r3||={prog:a(e,n3,[`u_source`,`u_low`,`u_high`,`u_invert`,`u_bgMode`])})(l),p=P(l);G(d,t,n);let m=W(l,`lumaMatte:source`,t,n);return U(l,m,e),u(l,null,t,n,f.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,m.tex),l.uniform1i(f.prog.uniforms.u_source,0),l.uniform1f(f.prog.uniforms.u_low,r),l.uniform1f(f.prog.uniforms.u_high,i),l.uniform1i(f.prog.uniforms.u_invert,+!!o),l.uniform1i(f.prog.uniforms.u_bgMode,s)},p),B(d,t,n)},a3={TRANSPARENT:`TRANSPARENT`,BLACK:`BLACK`,WHITE:`WHITE`},o3={threshold:{type:j,range:[0,255],step:1,default:128,desc:`Luminance threshold used to build the matte`},feather:{type:j,range:[0,80],step:1,default:16,desc:`Soft transition width around the threshold`},invert:{type:J,default:!1,desc:`Flip which side of the threshold is kept`},backgroundMode:{type:e,options:[{name:`Transparent`,value:a3.TRANSPARENT},{name:`Black`,value:a3.BLACK},{name:`White`,value:a3.WHITE}],default:a3.BLACK,desc:`What to show behind pixels rejected by the matte`}},s3={threshold:o3.threshold.default,feather:o3.feather.default,invert:o3.invert.default,backgroundMode:o3.backgroundMode.default},c3=H({name:`Luma Matte`,func:(e,t=s3)=>{let{threshold:n,feather:r,invert:i,backgroundMode:a}=t,o=i3(e,e.width,e.height,Math.max(0,n-r),Math.min(255,n+r),i,a===a3.TRANSPARENT?0:a===a3.BLACK?1:2);return o?(K(`Luma Matte`,`WebGL2`,`t=${n} feather=${r} bg=${a}`),o):e},optionTypes:o3,options:s3,defaults:s3,requiresGL:!0}),l3={spread:{type:j,range:[0,12],step:1,default:4,desc:`Maximum capillary reach of dark ink along the paper fibers`},absorbency:{type:j,range:[0,1],step:.05,default:.55,desc:`How strongly neighboring ink transfers through the porous sheet`},paperTint:{type:z,default:[242,235,217],desc:`Base color of the unprinted paper`},inkColor:{type:z,default:[24,18,14],desc:`Color of the deposited ink after liquid absorption`},grain:{type:j,range:[0,1],step:.05,default:.22,desc:`Fine and broad paper-fiber texture in the unprinted substrate`},fiberAngle:{type:j,range:[0,180],step:1,default:8,desc:`Dominant in-plane paper-fiber direction in degrees`},anisotropy:{type:j,range:[0,1],step:.05,default:.65,desc:`Difference between capillary reach along and across the fibers`},feather:{type:j,range:[0,1],step:.05,default:.35,desc:`Softness and partial saturation at the outer wet-ink boundary`}},u3={spread:l3.spread.default,absorbency:l3.absorbency.default,paperTint:l3.paperTint.default,inkColor:l3.inkColor.default,grain:l3.grain.default,fiberAngle:l3.fiberAngle.default,anisotropy:l3.anisotropy.default,feather:l3.feather.default},d3=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2 u_res;
uniform int u_spread;
uniform float u_absorbency;
uniform vec3 u_paperTint;
uniform vec3 u_inkColor;
uniform float u_grain;
uniform float u_fiberAngle;
uniform float u_anisotropy;
uniform float u_feather;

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

float inkAt(vec2 pixel) {
  vec3 color = texture(u_source, clamp((pixel + 0.5) / u_res, vec2(0.0), vec2(1.0))).rgb;
  return 1.0 - dot(color, vec3(0.2126, 0.7152, 0.0722));
}

void main() {
  vec2 pixel = floor(v_uv * u_res);
  vec4 source = texture(u_source, (pixel + 0.5) / u_res);
  float coverage = 1.0 - dot(source.rgb, vec3(0.2126, 0.7152, 0.0722));

  float sheetVariation = valueNoise(pixel / 22.0);
  float angle = radians(u_fiberAngle) + (sheetVariation - 0.5) * 1.15 * u_anisotropy;
  vec2 along = vec2(cos(angle), sin(angle));
  vec2 across = vec2(-along.y, along.x);
  float alongReach = mix(0.8, 1.35, u_anisotropy);
  float acrossReach = mix(0.8, 0.42, u_anisotropy);
  float spreadScale = max(1.0, float(u_spread) + 1.0);

  for (int stepIndex = 1; stepIndex <= 12; stepIndex++) {
    if (stepIndex > u_spread) break;
    float stepDistance = float(stepIndex);
    float falloff = max(0.0, 1.0 - stepDistance / spreadScale);
    float poreReach = mix(0.62, 1.18, valueNoise(pixel * 0.11 + float(stepIndex) * 5.7));
    float transfer = u_absorbency * falloff * poreReach;

    vec2 alongOffset = along * stepDistance * alongReach;
    vec2 acrossOffset = across * stepDistance * acrossReach;
    coverage = max(coverage, inkAt(pixel + alongOffset) * transfer);
    coverage = max(coverage, inkAt(pixel - alongOffset) * transfer);
    coverage = max(coverage, inkAt(pixel + acrossOffset) * transfer * 0.82);
    coverage = max(coverage, inkAt(pixel - acrossOffset) * transfer * 0.82);

    vec2 branch = normalize(along + across * (valueNoise(pixel / 9.0 + stepDistance) - 0.5));
    coverage = max(coverage, inkAt(pixel + branch * stepDistance) * transfer * 0.72);
    coverage = max(coverage, inkAt(pixel - branch * stepDistance) * transfer * 0.72);
  }

  coverage = clamp(mix(smoothstep(0.03, 0.94, coverage), coverage, u_feather), 0.0, 1.0);
  // Fiber orientation is axial: 0° and 180° describe the same sheet. Anchor
  // the texture at the image centre and discard coordinate sign so reversing
  // the axis does not select a different paper realization.
  vec2 centredPixel = pixel - u_res * 0.5;
  float longFiber = sin(abs(dot(centredPixel, across)) * 0.19 + valueNoise(pixel / 31.0) * 6.28318);
  float fiberTexture = longFiber * 0.5 + 0.5;
  float fineTexture = hash21(pixel);
  float paperVariation = ((fiberTexture - 0.5) * 0.045 + (fineTexture - 0.5) * 0.035) * u_grain;
  vec3 paper = clamp(u_paperTint * (1.0 + paperVariation), 0.0, 1.0);

  float inkGranulation = mix(0.88, 1.08, valueNoise(pixel * 0.23 + 19.0));
  vec3 depositedInk = clamp(u_inkColor * inkGranulation, 0.0, 1.0);
  vec3 result = mix(paper, depositedInk, coverage);
  fragColor = vec4(result, source.a);
}
`,f3=null,p3=H({name:`Ink Bleed`,func:(e,t=u3)=>{let{spread:n,absorbency:r,paperTint:i,inkColor:o,grain:s,fiberAngle:c,anisotropy:l,feather:d}={...u3,...t},f=e.width,p=e.height,m=F();if(!m)return e;let{gl:h,canvas:g}=m,_=(e=>(f3||={ink:a(e,d3,[`u_source`,`u_res`,`u_spread`,`u_absorbency`,`u_paperTint`,`u_inkColor`,`u_grain`,`u_fiberAngle`,`u_anisotropy`,`u_feather`])}).ink)(h),v=P(h);G(g,f,p);let y=W(h,`inkBleed:source`,f,p);U(h,y,e),u(h,null,f,p,_,()=>{h.activeTexture(h.TEXTURE0),h.bindTexture(h.TEXTURE_2D,y.tex),h.uniform1i(_.uniforms.u_source,0),h.uniform2f(_.uniforms.u_res,f,p),h.uniform1i(_.uniforms.u_spread,Math.max(0,Math.min(12,Math.round(n)))),h.uniform1f(_.uniforms.u_absorbency,r),h.uniform3f(_.uniforms.u_paperTint,i[0]/255,i[1]/255,i[2]/255),h.uniform3f(_.uniforms.u_inkColor,o[0]/255,o[1]/255,o[2]/255),h.uniform1f(_.uniforms.u_grain,s),h.uniform1f(_.uniforms.u_fiberAngle,c),h.uniform1f(_.uniforms.u_anisotropy,l),h.uniform1f(_.uniforms.u_feather,d)},v);let b=B(g,f,p);return K(`Ink Bleed`,`WebGL2`,`spread=${n} absorbency=${r}`),b??e},optionTypes:l3,options:u3,defaults:u3,description:`Dark ink wicks through an anisotropic paper-fiber field with heterogeneous capillary edges`,requiresGL:!0}),m3={ACES:0,REINHARD:1,UNCHARTED2:2,TEAL_ORANGE:3,BLEACH_BYPASS:4,CROSS_PROCESS:5,KODACHROME:6,FADED_FILM:7,TECHNICOLOR:8,MATRIX_GREEN:9,AMBER_NOIR:10,COLD_WINTER:11,LOMO:12,VELVIA:13,PORTRA:14,TRIX_BW:15,DUNE:16,MOONRISE:17,CLARENDON:18,NASHVILLE:19,MAGIC_HOUR:20,JOHN_WICK:21,WES_ANDERSON:22,FURY_ROAD:23,NEGATIVE:24,KODAK_GOLD:25,FUJI_PRO_400H:26,CINESTILL_800T:27,ILFORD_HP5:28,EKTACHROME:29,AGFA_VISTA:30,DEAKINS:31,AMELIE:32,SAVING_RYAN:33,THREE_HUNDRED:34,BLADE_RUNNER:35,SIN_CITY:36,BREAKING_BAD:37,MR_ROBOT:38,REVENANT:39,INCEPTION:40,DRIVE:41,STRANGER_THINGS:42,JOKER_2019:43},h3=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform int   u_preset;
uniform float u_strength;
uniform float u_exposure;   // stops

float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

// ACES filmic, Narkowicz 2015 approximation — widely used real-time tonemap.
vec3 aces(vec3 x) {
  const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

// Simple Reinhard — cheap dynamic-range compression.
vec3 reinhard(vec3 x) { return x / (1.0 + x); }

// Uncharted 2 / Hable — a classic game-engine filmic curve.
vec3 _hable(vec3 x) {
  const float A = 0.15, B = 0.50, C = 0.10, D = 0.20, E = 0.02, F = 0.30;
  return ((x * (A * x + C * B) + D * E) / (x * (A * x + B) + D * F)) - E / F;
}
vec3 uncharted2(vec3 x) {
  const float W = 11.2;
  return _hable(x * 2.0) / _hable(vec3(W));
}

// Teal & Orange — pushes shadows cool, highlights warm, with sat boost.
vec3 tealOrange(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r += (l - 0.4) * 0.22;
  y.g += (l - 0.5) * 0.05;
  y.b -= (l - 0.5) * 0.28;
  y.b = max(y.b, x.b * 0.7);       // don't crush shadows' blue entirely
  vec3 gray = vec3(luma(y));
  return mix(gray, y, 1.25);
}

// Bleach Bypass — film chem skip: washed, contrasty, low-sat.
vec3 bleachBypass(vec3 x) {
  float l = luma(x);
  vec3 desat = mix(vec3(l), x, 0.4);
  return (desat - 0.5) * 1.35 + 0.5;
}

// Cross Process — per-channel S-curves, different offsets.
vec3 crossProcess(vec3 x) {
  vec3 y;
  y.r = pow(clamp(x.r, 0.0, 1.0), 0.85) * 1.05;
  y.g = smoothstep(0.05, 0.95, x.g);
  y.b = mix(0.05, 0.95, pow(clamp(x.b, 0.0, 1.0), 1.25));
  return y;
}

// Kodachrome — warm saturated vintage.
vec3 kodachrome(vec3 x) {
  vec3 y = pow(x, vec3(0.92));
  y.r *= 1.08; y.g *= 1.02; y.b *= 0.92;
  float l = luma(y);
  return mix(vec3(l), y, 1.3);
}

// Faded Film — lifted blacks, reduced contrast, slight warm shadows.
vec3 fadedFilm(vec3 x) {
  vec3 y = x * 0.82 + 0.12;
  y.r += max(0.0, 0.12 - x.r) * 0.6;
  y.b -= max(0.0, 0.12 - x.b) * 0.3;
  return y;
}

// Technicolor — 3-strip saturation pump with slight warm tint.
vec3 technicolor(vec3 x) {
  float l = luma(x);
  vec3 sat = mix(vec3(l), x, 1.5);
  sat.r *= 1.05; sat.g *= 0.98; sat.b *= 1.02;
  return sat;
}

// Matrix — heavy green cast and crushed shadows.
vec3 matrixGreen(vec3 x) {
  float l = luma(x);
  vec3 y = vec3(l * 0.35, l * 1.15, l * 0.4);
  y = (y - 0.5) * 1.2 + 0.5;
  return y;
}

// Amber Noir — Blade Runner 2049 style amber/orange neutral.
vec3 amberNoir(vec3 x) {
  float l = luma(x);
  vec3 amber = vec3(1.0, 0.75, 0.35);
  vec3 shadow = vec3(0.1, 0.08, 0.05);
  vec3 y = mix(shadow, amber, smoothstep(0.0, 1.0, l));
  return mix(vec3(l), y, 0.85);
}

// Cold Winter — desaturated, blue-shifted, lifted blacks.
vec3 coldWinter(vec3 x) {
  float l = luma(x);
  vec3 cool = vec3(0.75, 0.9, 1.05);
  vec3 y = x * cool;
  y = mix(vec3(l), y, 0.55);
  y = y * 0.88 + 0.08;
  return y;
}

// Lomo — punchy saturation + lifted warm shadows. No vignette (that's a
// separate filter); this is pure colour.
vec3 lomo(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 1.45);
  y.r = pow(clamp(y.r, 0.0, 1.0), 0.9);
  y.b = pow(clamp(y.b, 0.0, 1.0), 1.15);
  y += vec3(0.04, 0.02, -0.02);     // warm cast
  y = (y - 0.5) * 1.15 + 0.5;        // contrast
  return y;
}

// Velvia (Fuji) — ultra-saturated, slight blue-green shift. Landscapes.
vec3 velvia(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 1.7);
  y.g *= 1.05;
  y.b *= 1.08;
  return pow(clamp(y, 0.0, 1.0), vec3(0.95));
}

// Portra (Kodak) — soft skin tones, muted saturation, warm lift.
vec3 portra(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 0.82);
  y = y * 0.92 + 0.06;
  y.r *= 1.06;
  y.g *= 1.02;
  y.b *= 0.95;
  return y;
}

// Tri-X B&W — punchy classic film monochrome.
vec3 trixBW(vec3 x) {
  float l = luma(x);
  l = (l - 0.5) * 1.25 + 0.5;
  // Slight mid-tone lift (a mild S-curve).
  l = l + sin(l * 3.14159) * 0.04;
  return vec3(l);
}

// Dune — deep orange desert with crushed shadows.
vec3 dune(vec3 x) {
  float l = luma(x);
  vec3 orange = vec3(1.05, 0.55, 0.15);
  vec3 shadow = vec3(0.12, 0.05, 0.0);
  float t = smoothstep(0.0, 1.0, l);
  vec3 y = mix(shadow, orange, t);
  return mix(vec3(l), y, 0.9);
}

// Moonrise — cool desaturated with slight teal cast.
vec3 moonrise(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 0.55);
  y.r *= 0.92;
  y.g *= 0.98;
  y.b *= 1.08;
  y = y * 0.9 + 0.08;
  return y;
}

// Clarendon — bright punch: cyan shadows, cool highlights, high sat.
vec3 clarendon(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 1.3);
  // Lift shadows toward cyan.
  y += vec3(-0.05, 0.05, 0.08) * (1.0 - l);
  // Brighten highlights slightly.
  y += vec3(0.04, 0.04, 0.06) * l;
  return y;
}

// Nashville — warm pink cast with faded contrast.
vec3 nashville(vec3 x) {
  vec3 y = x * 0.9 + vec3(0.08, 0.02, 0.0);
  y.r = pow(clamp(y.r, 0.0, 1.0), 0.9);
  y.b = pow(clamp(y.b, 0.0, 1.0), 1.1);
  return y;
}

// Magic Hour — golden/magenta sunset wash.
vec3 magicHour(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r += (1.0 - l) * 0.05 + l * 0.1;
  y.g += l * 0.03;
  y.b -= l * 0.08;
  y += vec3(0.03, -0.01, 0.02);      // slight magenta lift in shadows
  return mix(vec3(l), y, 1.1);
}

// John Wick — cool dark teal, heavy contrast, desaturated reds.
vec3 johnWick(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 0.7);
  y.r *= 0.85;
  y.b *= 1.1;
  y.g *= 1.02;
  y = (y - 0.5) * 1.25 + 0.5;
  return y * 0.88;
}

// Wes Anderson — symmetric pastel palette with warm mids.
vec3 wesAnderson(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 0.75);    // desaturate
  y = y * 0.85 + 0.15;                // lift blacks, compress whites
  y.r += 0.03;
  y.b -= 0.02;
  return pow(clamp(y, 0.0, 1.0), vec3(0.92));
}

// Fury Road — extreme teal/orange crunch with crushed blacks.
vec3 furyRoad(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r += (l - 0.4) * 0.35;
  y.b -= (l - 0.5) * 0.4;
  y.b = max(y.b, x.b * 0.5);
  vec3 gray = vec3(luma(y));
  y = mix(gray, y, 1.55);
  y = (y - 0.5) * 1.3 + 0.5;
  return y;
}

// Negative — colour inversion, clipped.
vec3 negativ(vec3 x) {
  return 1.0 - clamp(x, 0.0, 1.0);
}

// Kodak Gold 200 — warm amateur colour negative, amber shadows.
vec3 kodakGold(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r *= 1.08; y.g *= 1.02; y.b *= 0.88;
  y += vec3(0.03, 0.01, -0.02) * (1.0 - l);
  return mix(vec3(luma(y)), y, 1.1);
}

// Fuji Pro 400H — pastel wedding film, lifted blacks, gentle cyan cast.
vec3 fujiPro400H(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 0.7);
  y = y * 0.85 + 0.14;
  y.r *= 0.98; y.g *= 1.01; y.b *= 1.04;
  return y;
}

// CineStill 800T — tungsten-balanced, pink halation in highlights,
// cool shadows. Real halation is spatial; this fakes just the colour shift.
vec3 cinestill800T(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.b += (1.0 - l) * 0.08;
  y.r -= (1.0 - l) * 0.02;
  y.r += l * l * 0.12;
  y.b += l * l * 0.05;
  return mix(vec3(luma(y)), y, 1.15);
}

// Ilford HP5+ — grainy classic B&W, contrastier than Tri-X.
vec3 ilfordHP5(vec3 x) {
  float l = luma(x);
  l = pow(clamp(l, 0.0, 1.0), 0.9);
  l = (l - 0.5) * 1.18 + 0.5;
  return vec3(l);
}

// Ektachrome — cool saturated slide film, cyan shadows.
vec3 ektachrome(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 1.3);
  y.r *= 0.98; y.b *= 1.07;
  return (y - 0.5) * 1.05 + 0.5;
}

// Agfa Vista — red-shifted warm consumer film.
vec3 agfaVista(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r *= 1.12; y.g *= 1.02; y.b *= 0.92;
  y = mix(vec3(l), y, 1.15);
  return y * 0.92 + 0.06;
}

// Deakins — Roger-Deakins-style moody cool desaturation.
vec3 deakins(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 0.5);
  y.r *= 0.96; y.b *= 1.05;
  return (y - 0.5) * 1.1 + 0.5 - 0.03;
}

// Amelie — warm storybook green-red, muted blues.
vec3 amelie(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r *= 1.15; y.g *= 1.1; y.b *= 0.82;
  y += vec3(0.02, 0.03, -0.02);
  return mix(vec3(luma(y)), y, 1.2);
}

// Saving Private Ryan — heavy bleach-bypass war grade: desaturated with
// punched mid contrast, slight warm yellow cast.
vec3 savingRyan(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 0.22);
  y = (y - 0.5) * 1.45 + 0.5;
  y.r *= 1.05; y.g *= 1.02; y.b *= 0.88;
  return y;
}

// 300 — gritty orange-brown with crushed teal-shadow, saturated mids.
vec3 threeHundred(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r += (l - 0.3) * 0.25;
  y.g *= 0.85;
  y.b -= l * 0.25;
  y.b = max(y.b, 0.02);
  y = mix(vec3(luma(y)), y, 1.4);
  return (y - 0.5) * 1.15 + 0.5;
}

// Blade Runner (1982) — smoky blue shadows with neon amber highlights.
vec3 bladeRunner(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.b += (1.0 - l) * 0.18;
  y.r += l * l * 0.2;
  y.g += (1.0 - l) * 0.05;
  y = mix(vec3(luma(y)), y, 0.9);
  return y * 0.92 + 0.04;
}

// Sin City — brutal high-contrast B&W with crushed blacks.
vec3 sinCity(vec3 x) {
  float l = luma(x);
  l = (l - 0.5) * 1.8 + 0.5;
  l = smoothstep(0.05, 0.95, l);
  return vec3(l);
}

// Breaking Bad — Albuquerque desert yellow tint, low cyan.
vec3 breakingBad(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r *= 1.08;
  y.g *= 1.06;
  y.b *= 0.78;
  y += vec3(0.03, 0.02, -0.02);
  return mix(vec3(luma(y)), y, 1.15);
}

// Mr. Robot — desaturated warm-green hacker grade, crushed cyan.
vec3 mrRobot(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 0.55);
  y.r *= 0.95;
  y.g *= 1.08;
  y.b *= 0.88;
  return (y - 0.5) * 1.08 + 0.5;
}

// The Revenant — cold muted blue-gray, lifted blacks, natural-light feel.
vec3 revenant(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 0.55);
  y.r *= 0.92;
  y.g *= 0.96;
  y.b *= 1.08;
  return y * 0.92 + 0.08;
}

// Inception — steel-blue shadows, vivid orange highlights.
vec3 inception(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r += (l - 0.4) * 0.25;
  y.b += (0.5 - l) * 0.25;
  y.b = max(y.b, x.b * 0.6);
  y.g *= 0.98;
  y = mix(vec3(luma(y)), y, 1.3);
  return y;
}

// Drive — neon magenta-pink over teal, low mid-sat.
vec3 drive(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r += l * 0.1;
  y.b += l * 0.08 + (1.0 - l) * 0.1;
  y.g *= 0.88;
  y += vec3(0.03, -0.02, 0.03);
  return mix(vec3(luma(y)), y, 1.15);
}

// Stranger Things — 80s teal shadows with red highlights.
vec3 strangerThings(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.b += (1.0 - l) * 0.12;
  y.g += (1.0 - l) * 0.04;
  y.r += l * l * 0.18;
  y.r = max(y.r, x.r);
  return mix(vec3(luma(y)), y, 1.2);
}

// Joker (2019) — sickly green-yellow cast, crushed shadows.
vec3 joker2019(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r *= 1.05;
  y.g *= 1.1;
  y.b *= 0.75;
  y += vec3(-0.02, 0.04, -0.03);
  y = mix(vec3(luma(y)), y, 1.25);
  return (y - 0.5) * 1.1 + 0.5;
}

void main() {
  vec4 s = texture(u_source, v_uv);
  vec3 rgb = s.rgb * exp2(u_exposure);
  vec3 g;
  if      (u_preset == 0)  g = aces(rgb);
  else if (u_preset == 1)  g = reinhard(rgb);
  else if (u_preset == 2)  g = uncharted2(rgb);
  else if (u_preset == 3)  g = tealOrange(rgb);
  else if (u_preset == 4)  g = bleachBypass(rgb);
  else if (u_preset == 5)  g = crossProcess(rgb);
  else if (u_preset == 6)  g = kodachrome(rgb);
  else if (u_preset == 7)  g = fadedFilm(rgb);
  else if (u_preset == 8)  g = technicolor(rgb);
  else if (u_preset == 9)  g = matrixGreen(rgb);
  else if (u_preset == 10) g = amberNoir(rgb);
  else if (u_preset == 11) g = coldWinter(rgb);
  else if (u_preset == 12) g = lomo(rgb);
  else if (u_preset == 13) g = velvia(rgb);
  else if (u_preset == 14) g = portra(rgb);
  else if (u_preset == 15) g = trixBW(rgb);
  else if (u_preset == 16) g = dune(rgb);
  else if (u_preset == 17) g = moonrise(rgb);
  else if (u_preset == 18) g = clarendon(rgb);
  else if (u_preset == 19) g = nashville(rgb);
  else if (u_preset == 20) g = magicHour(rgb);
  else if (u_preset == 21) g = johnWick(rgb);
  else if (u_preset == 22) g = wesAnderson(rgb);
  else if (u_preset == 23) g = furyRoad(rgb);
  else if (u_preset == 24) g = negativ(rgb);
  else if (u_preset == 25) g = kodakGold(rgb);
  else if (u_preset == 26) g = fujiPro400H(rgb);
  else if (u_preset == 27) g = cinestill800T(rgb);
  else if (u_preset == 28) g = ilfordHP5(rgb);
  else if (u_preset == 29) g = ektachrome(rgb);
  else if (u_preset == 30) g = agfaVista(rgb);
  else if (u_preset == 31) g = deakins(rgb);
  else if (u_preset == 32) g = amelie(rgb);
  else if (u_preset == 33) g = savingRyan(rgb);
  else if (u_preset == 34) g = threeHundred(rgb);
  else if (u_preset == 35) g = bladeRunner(rgb);
  else if (u_preset == 36) g = sinCity(rgb);
  else if (u_preset == 37) g = breakingBad(rgb);
  else if (u_preset == 38) g = mrRobot(rgb);
  else if (u_preset == 39) g = revenant(rgb);
  else if (u_preset == 40) g = inception(rgb);
  else if (u_preset == 41) g = drive(rgb);
  else if (u_preset == 42) g = strangerThings(rgb);
  else                     g = joker2019(rgb);

  vec3 o = mix(s.rgb, g, u_strength);
  fragColor = vec4(clamp(o, 0.0, 1.0), s.a);
}
`,g3=null,_3=(e,t,n,r,i,o)=>{let s=F();if(!s)return null;let{gl:c,canvas:l}=s,d=(e=>g3||={lut:a(e,h3,[`u_source`,`u_preset`,`u_strength`,`u_exposure`])})(c),f=P(c);G(l,t,n);let p=W(c,`lut:source`,t,n);return U(c,p,e),u(c,null,t,n,d.lut,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(d.lut.uniforms.u_source,0),c.uniform1i(d.lut.uniforms.u_preset,r),c.uniform1f(d.lut.uniforms.u_strength,i),c.uniform1f(d.lut.uniforms.u_exposure,o)},f),B(l,t,n)},e6={ACES:`ACES Filmic`,REINHARD:`Reinhard`,UNCHARTED2:`Uncharted 2 (Hable)`,TEAL_ORANGE:`Teal & Orange`,BLEACH_BYPASS:`Bleach Bypass`,CROSS_PROCESS:`Cross Process`,KODACHROME:`Kodachrome`,FADED_FILM:`Faded Film`,TECHNICOLOR:`Technicolor`,MATRIX_GREEN:`Matrix Green`,AMBER_NOIR:`Amber Noir`,COLD_WINTER:`Cold Winter`,LOMO:`Lomo`,VELVIA:`Velvia (Fuji)`,PORTRA:`Portra (Kodak)`,TRIX_BW:`Tri-X B&W`,DUNE:`Dune`,MOONRISE:`Moonrise`,CLARENDON:`Clarendon`,NASHVILLE:`Nashville`,MAGIC_HOUR:`Magic Hour`,JOHN_WICK:`John Wick`,WES_ANDERSON:`Wes Anderson`,FURY_ROAD:`Fury Road`,NEGATIVE:`Negative`,KODAK_GOLD:`Kodak Gold 200`,FUJI_PRO_400H:`Fuji Pro 400H`,CINESTILL_800T:`CineStill 800T`,ILFORD_HP5:`Ilford HP5+`,EKTACHROME:`Kodak Ektachrome`,AGFA_VISTA:`Agfa Vista`,DEAKINS:`Deakins (cool moody)`,AMELIE:`Amélie (storybook)`,SAVING_RYAN:`Saving Private Ryan`,THREE_HUNDRED:`300`,BLADE_RUNNER:`Blade Runner (1982)`,SIN_CITY:`Sin City`,BREAKING_BAD:`Breaking Bad`,MR_ROBOT:`Mr. Robot`,REVENANT:`The Revenant`,INCEPTION:`Inception`,DRIVE:`Drive`,STRANGER_THINGS:`Stranger Things`,JOKER_2019:`Joker (2019)`},t6={preset:{type:e,options:`ACES.REINHARD.UNCHARTED2.TEAL_ORANGE.BLEACH_BYPASS.CROSS_PROCESS.KODACHROME.FADED_FILM.TECHNICOLOR.MATRIX_GREEN.AMBER_NOIR.COLD_WINTER.LOMO.VELVIA.PORTRA.TRIX_BW.DUNE.MOONRISE.CLARENDON.NASHVILLE.MAGIC_HOUR.JOHN_WICK.WES_ANDERSON.FURY_ROAD.NEGATIVE.KODAK_GOLD.FUJI_PRO_400H.CINESTILL_800T.ILFORD_HP5.EKTACHROME.AGFA_VISTA.DEAKINS.AMELIE.SAVING_RYAN.THREE_HUNDRED.BLADE_RUNNER.SIN_CITY.BREAKING_BAD.MR_ROBOT.REVENANT.INCEPTION.DRIVE.STRANGER_THINGS.JOKER_2019`.split(`.`).map(e=>({name:e6[e],value:e})),default:`ACES`,desc:`Colour-grade lookup — iconic tonemap and film-style looks`},strength:{type:j,range:[0,1.5],step:.05,default:1,desc:`Blend/overshoot toward graded image (0 = source, 1 = fully graded, >1 = push past grade for extreme looks)`},exposure:{type:j,range:[-5,5],step:.1,default:0,desc:`Pre-grade exposure in stops (2^exposure multiplier)`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},n6={preset:t6.preset.default,strength:t6.strength.default,exposure:t6.exposure.default,palette:{...t6.palette.default,options:{levels:256}}},r6=H({name:`LUT`,func:(e,t=n6)=>{let{preset:n,strength:r,exposure:i,palette:a}=t,o=e.width,s=e.height,c=_3(e,o,s,m3[n]??0,r,i);if(!c)return e;let l=Y(a),u=l?c:d(c,o,s,a);return K(`LUT`,`WebGL2`,`${n} str=${r}${l?``:`+palettePass`}`),u??e},optionTypes:t6,options:n6,defaults:n6,description:`Colour grading lookup with iconic tonemaps (ACES, Reinhard, Hable) and film styles (Teal & Orange, Bleach Bypass, Kodachrome, Technicolor, Cross Process, Matrix Green, Amber Noir, Faded Film, Cold Winter)`,requiresGL:!0}),i6=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_horizon;
uniform float u_fov;          // degrees
uniform float u_yaw;          // radians
uniform float u_pitch;        // radians
uniform float u_roll;         // radians
uniform float u_cameraX;
uniform float u_cameraY;
uniform float u_cameraZ;
uniform float u_tile;         // 0 or 1
uniform float u_fly;          // 0 or 1 — toggles sy wrap when tile is off
uniform float u_sky;          // 0 or 1
uniform int   u_skyStyle;     // 0 sunsetCircuit, 1 muteCity, 2 stormRun
uniform float u_skyGlow;
uniform float u_skyBands;
uniform float u_skyTwist;
uniform float u_levels;       // >1 = nearest-palette quantise, else pass-through
uniform float u_yawDeg;       // for sky (same as u_yaw * 180/PI but kept separate to avoid accumulated error)
uniform float u_rollDeg;

const float PI = 3.14159265;

vec3 rotateX(vec3 v, float a) {
  float c = cos(a), s = sin(a);
  return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c);
}
vec3 rotateY(vec3 v, float a) {
  float c = cos(a), s = sin(a);
  return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c);
}
vec3 rotateZ(vec3 v, float a) {
  float c = cos(a), s = sin(a);
  return vec3(v.x * c - v.y * s, v.x * s + v.y * c, v.z);
}
vec3 rotateVector(vec3 v, float yaw, float pitch, float roll) {
  return rotateY(rotateX(rotateZ(v, roll), pitch), yaw);
}

float skyNoise(float x, float y) {
  return fract(sin(x * 12.9898 + y * 78.233) * 43758.5453);
}

float clamp01(float v) { return clamp(v, 0.0, 1.0); }

float quantizeColor(float value, float levels) {
  return floor(clamp01(value / 255.0) * (levels - 1.0) + 0.5) / (levels - 1.0) * 255.0;
}

vec3 getSkyColor(float xPx, float yPx) {
  float nx = u_res.x > 1.0 ? xPx / (u_res.x - 1.0) : 0.5;
  float ny = u_res.y > 1.0 ? yPx / (u_res.y - 1.0) : 0.0;
  float skyHeight = max(0.001, u_horizon);
  float altitude = clamp01((skyHeight - ny) / skyHeight);
  float twistedX = nx + u_yawDeg / 180.0 * u_skyTwist + (0.5 - altitude) * u_rollDeg / 120.0;
  float coarseY = floor(altitude * 8.0) / 8.0;
  float bandWave = sin((twistedX * 4.0 + coarseY * 6.0) * PI);
  float bandMix = (bandWave * 0.5 + 0.5) * u_skyBands;
  float haze = clamp01(1.0 - altitude * 1.2);
  float sunX = 0.5 + u_yawDeg / 180.0 * 0.35;
  float sunY = max(0.08, u_horizon * 0.42);
  float dxs = nx - sunX;
  float dys = ny - sunY;
  float sun = exp(-(dxs * dxs * 52.0 + dys * dys * 240.0)) * u_skyGlow;
  float sunStripe = abs(dys) < 0.008 + sun * 0.02 ? 1.0 : 0.0;
  float farMount = 0.18 + skyNoise(floor(twistedX * 18.0) * 0.37, 3.1) * 0.12;
  float nearMount = 0.1 + skyNoise(floor(twistedX * 11.0) * 0.53, 8.4) * 0.18;
  float horizonLine = 1.0 - altitude;
  float mountainMaskFar = horizonLine > 0.72 - farMount && horizonLine < 0.9 ? 1.0 : 0.0;
  float mountainMaskNear = horizonLine > 0.8 - nearMount && horizonLine < 0.98 ? 1.0 : 0.0;
  float cityCell = floor((twistedX + 2.0) * 24.0);
  float cityHeight = 0.08 + skyNoise(cityCell * 0.41, 5.7) * 0.22;
  float cityMask = horizonLine > 0.84 - cityHeight && horizonLine < 0.98 ? 1.0 : 0.0;
  float cityWindowCond = (cityMask > 0.5 && mod(floor(ny * u_res.y * 4.0), 3.0) == 0.0
                         && skyNoise(cityCell * 0.77, floor(ny * u_res.y * 3.0)) > 0.58) ? 1.0 : 0.0;
  float stormWave = sin((twistedX * 2.8 + coarseY * 9.0) * PI);
  float lightning = max(0.0, 1.0 - abs(twistedX - 0.62 - u_yawDeg / 180.0 * 0.15) * 18.0 - abs(altitude - 0.45) * 7.0);

  if (u_skyStyle == 1) { // muteCity
    float baseR = mix(12.0, 180.0, pow(haze, 0.82));
    float baseG = mix(18.0, 122.0, pow(haze, 0.9));
    float baseB = mix(56.0, 255.0, pow(coarseY, 0.68));
    float bandedR = mix(baseR, 120.0, bandMix * 0.3);
    float bandedG = mix(baseG, 220.0, bandMix * 0.35);
    float bandedB = mix(baseB, 255.0, bandMix * 0.4);
    float cityR = cityMask * 24.0;
    float cityG = cityMask * 20.0;
    float cityB = cityMask * 65.0;
    float windowR = cityWindowCond * 255.0;
    float windowG = cityWindowCond * 210.0;
    float windowB = cityWindowCond * 96.0;
    return vec3(
      quantizeColor(bandedR + sun * 90.0 + cityR + windowR, 7.0),
      quantizeColor(bandedG + sun * 110.0 + cityG + windowG, 7.0),
      quantizeColor(bandedB + sun * 45.0 + cityB + windowB, 7.0)
    );
  }
  if (u_skyStyle == 2) { // stormRun
    float baseR = mix(10.0, 100.0, pow(haze, 1.1));
    float baseG = mix(12.0, 126.0, pow(haze, 1.05));
    float baseB = mix(30.0, 170.0, pow(coarseY, 0.72));
    float cloudBand = clamp01((stormWave * 0.5 + 0.5) * u_skyBands * 1.2);
    float bandedR = mix(baseR, 170.0, cloudBand * 0.18);
    float bandedG = mix(baseG, 192.0, cloudBand * 0.22);
    float bandedB = mix(baseB, 210.0, cloudBand * 0.28);
    float flash = lightning * u_skyGlow * 220.0;
    float mountainR = mountainMaskNear > 0.5 ? 18.0 : (mountainMaskFar > 0.5 ? 36.0 : 0.0);
    float mountainG = mountainMaskNear > 0.5 ? 20.0 : (mountainMaskFar > 0.5 ? 40.0 : 0.0);
    float mountainB = mountainMaskNear > 0.5 ? 32.0 : (mountainMaskFar > 0.5 ? 54.0 : 0.0);
    return vec3(
      quantizeColor(bandedR + flash + mountainR, 6.0),
      quantizeColor(bandedG + flash * 0.95 + mountainG, 6.0),
      quantizeColor(bandedB + flash * 1.05 + mountainB, 6.0)
    );
  }
  // sunsetCircuit (default)
  float baseR = mix(20.0, 248.0, pow(haze, 0.7));
  float baseG = mix(26.0, 120.0, pow(haze, 0.88));
  float baseB = mix(66.0, 214.0, pow(coarseY, 0.72));
  float bandedR = mix(baseR, 255.0, bandMix * 0.5);
  float bandedG = mix(baseG, 70.0, bandMix * 0.55);
  float bandedB = mix(baseB, 190.0, bandMix * 0.25);
  float mountainR = mountainMaskNear > 0.5 ? 32.0 : (mountainMaskFar > 0.5 ? 70.0 : 0.0);
  float mountainG = mountainMaskNear > 0.5 ? 18.0 : (mountainMaskFar > 0.5 ? 34.0 : 0.0);
  float mountainB = mountainMaskNear > 0.5 ? 60.0 : (mountainMaskFar > 0.5 ? 92.0 : 0.0);
  return vec3(
    quantizeColor(bandedR + sun * 150.0 + sunStripe * 45.0 + mountainR, 8.0),
    quantizeColor(bandedG + sun * 80.0 + mountainG, 8.0),
    quantizeColor(bandedB + sun * 30.0 + mountainB, 8.0)
  );
}

void main() {
  float W = u_res.x;
  float H = u_res.y;
  // Output pixel in GL-y-up → JS-y-down conversion. drawImage() in readoutToCanvas
  // flips the rendered framebuffer, so we emit in GL-native orientation here but
  // compute screen coords using JS-y pixel position.
  float xPx = floor(v_uv.x * W);
  float yPx_js = H - 1.0 - floor(v_uv.y * H);

  float screenX = (((xPx + 0.5) / max(1.0, W)) - 0.5) * 2.0;
  float horizonShift = (0.5 - u_horizon) * 2.0;
  float screenY = (0.5 - ((yPx_js + 0.5) / max(1.0, H))) * 2.0 + horizonShift;

  float tanHalfFov = tan(u_fov * PI / 360.0);
  float aspect = H / max(1.0, W);

  vec3 ray = rotateVector(
    vec3(screenX * tanHalfFov, screenY * tanHalfFov * aspect, 1.0),
    u_yaw, u_pitch, u_roll
  );
  float rayY = ray.y;

  vec3 outColor;
  if (rayY >= -0.0001) {
    if (u_sky > 0.5) {
      outColor = getSkyColor(xPx, yPx_js) / 255.0;
    } else {
      outColor = vec3(0.0);
    }
    fragColor = vec4(outColor, 1.0);
    return;
  }

  float distance = -u_cameraY / rayY;
  if (distance <= 0.0) {
    fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  float textureScale = 0.35;
  float worldX = u_cameraX + ray.x * distance;
  float worldZ = u_cameraZ + ray.z * distance;
  float sx = (worldX * textureScale + 0.5) * (W - 1.0);
  float sy = (H - 1.0) - worldZ * textureScale * (H - 1.0);

  float maxX = max(1.0, W - 1.0);
  float maxY = max(1.0, H - 1.0);
  if (u_tile > 0.5) {
    sx = mod(sx, maxX);
    sy = mod(sy, maxY);
  } else {
    sx = clamp(sx, 0.0, W - 1.0);
    // JS wraps sy when (tile || fly); clamp otherwise. Mirror both cases here.
    sy = u_fly > 0.5 ? mod(sy, maxY) : clamp(sy, 0.0, H - 1.0);
  }

  // UNPACK_FLIP_Y=true means uv.y=1 samples JS row 0, uv.y=0 samples JS row H-1.
  vec2 sampleUV = vec2((sx + 0.5) / W, 1.0 - (sy + 0.5) / H);
  vec3 sampled = texture(u_source, sampleUV).rgb;

  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    sampled = floor(sampled * q + 0.5) / q;
  }
  fragColor = vec4(sampled, 1.0);
}
`,a6=null,o6={sunsetCircuit:0,muteCity:1,stormRun:2},s6=(e,t,n,r)=>{let i=F();if(!i)return null;let{gl:o,canvas:s}=i,c=(e=>a6||={prog:a(e,i6,[`u_source`,`u_res`,`u_horizon`,`u_fov`,`u_yaw`,`u_pitch`,`u_roll`,`u_cameraX`,`u_cameraY`,`u_cameraZ`,`u_tile`,`u_fly`,`u_sky`,`u_skyStyle`,`u_skyGlow`,`u_skyBands`,`u_skyTwist`,`u_levels`,`u_yawDeg`,`u_rollDeg`])})(o),l=P(o);G(s,t,n);let d=W(o,`mode7:source`,t,n);return U(o,d,e),u(o,null,t,n,c.prog,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(c.prog.uniforms.u_source,0),o.uniform2f(c.prog.uniforms.u_res,t,n),o.uniform1f(c.prog.uniforms.u_horizon,r.horizon),o.uniform1f(c.prog.uniforms.u_fov,r.fov),o.uniform1f(c.prog.uniforms.u_yaw,r.yawDeg*Math.PI/180),o.uniform1f(c.prog.uniforms.u_pitch,r.pitchDeg*Math.PI/180),o.uniform1f(c.prog.uniforms.u_roll,r.rollDeg*Math.PI/180),o.uniform1f(c.prog.uniforms.u_cameraX,r.cameraX),o.uniform1f(c.prog.uniforms.u_cameraY,r.cameraY),o.uniform1f(c.prog.uniforms.u_cameraZ,r.cameraZ),o.uniform1f(c.prog.uniforms.u_tile,+!!r.tile),o.uniform1f(c.prog.uniforms.u_fly,+!!r.fly),o.uniform1f(c.prog.uniforms.u_sky,+!!r.sky),o.uniform1i(c.prog.uniforms.u_skyStyle,o6[r.skyStyle]??0),o.uniform1f(c.prog.uniforms.u_skyGlow,r.skyGlow),o.uniform1f(c.prog.uniforms.u_skyBands,r.skyBands),o.uniform1f(c.prog.uniforms.u_skyTwist,r.skyTwist),o.uniform1f(c.prog.uniforms.u_levels,r.levels),o.uniform1f(c.prog.uniforms.u_yawDeg,r.yawDeg),o.uniform1f(c.prog.uniforms.u_rollDeg,r.rollDeg)},l),B(s,t,n)},Q={fly:{type:J,label:`Auto Flight`,default:!0,desc:`Continuously move forward across the track plane`},forwardSpeed:{type:j,rate:!0,label:`Cruise Speed`,range:[-4,4],step:.1,default:.4,desc:`Forward or reverse travel speed while the animation loop is playing`,visibleWhen:e=>e.fly},strafeSpeed:{type:j,rate:!0,label:`Strafe Speed`,range:[-2,2],step:.05,default:0,desc:`Slide sideways while flying`,visibleWhen:e=>e.fly},liftSpeed:{type:j,rate:!0,label:`Lift Speed`,range:[-1,1],step:.05,default:0,desc:`Rise or descend while flying`,visibleWhen:e=>e.fly},animSpeed:{type:j,rate:!0,label:`Playback FPS`,range:[1,30],step:1,default:15,desc:`Playback speed for the optional flying preview`},animate:{type:ct,label:`Animate`,toggle:!0,desc:`Start or stop automatic flight across the projected floor`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)}},horizon:{type:j,label:`Horizon`,range:[0,1],step:.01,default:.58,desc:`Vertical position of the horizon line`},fov:{type:j,label:`Field of View`,range:[30,120],step:1,default:70,desc:`Field of view across the floor plane`},pitch:{type:j,label:`Pitch`,range:[-10,89],step:1,default:22,desc:`Pitch the camera down toward or up away from the floor`},yaw:{type:j,label:`Yaw`,range:[-45,45],step:1,default:0,desc:`Rotate the camera left or right across the floor plane`},roll:{type:j,label:`Roll`,range:[-45,45],step:1,default:0,desc:`Bank the camera clockwise or counterclockwise`},cameraX:{type:j,label:`Camera X`,range:[-3,3],step:.05,default:0,desc:`Move the camera left or right across the floor plane`},cameraY:{type:j,label:`Camera Height`,range:[.05,3],step:.05,default:1.15,desc:`Camera height above the floor plane`},cameraZ:{type:j,label:`Camera Z`,range:[-3,3],step:.05,default:0,desc:`Move the camera forward or backward through the scene`},tile:{type:J,label:`Tile Floor`,default:!0,desc:`Repeat the source texture instead of clamping it`},sky:{type:J,label:`Procedural Sky`,default:!0,desc:`Generate a stylized procedural sky above the horizon`},skyStyle:{type:e,label:`Sky Style`,default:`sunsetCircuit`,options:[{name:`Sunset Circuit`,value:`sunsetCircuit`},{name:`Mute City`,value:`muteCity`},{name:`Storm Run`,value:`stormRun`}],desc:`Choose a period-style backdrop motif inspired by SNES racing skies`,visibleWhen:e=>e.sky},skyGlow:{type:j,label:`Sky Glow`,range:[0,1],step:.01,default:.75,desc:`Strength of the horizon glow and sun bloom`,visibleWhen:e=>e.sky},skyBands:{type:j,label:`Sky Bands`,range:[0,1],step:.01,default:.6,desc:`Amount of chunky horizon banding in the retro sky`,visibleWhen:e=>e.sky},skyTwist:{type:j,label:`Sky Twist`,range:[-2,2],step:.01,default:.5,desc:`How much the sky shears with yaw like a sweeping arcade backdrop`,visibleWhen:e=>e.sky},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},c6={horizon:Q.horizon.default,fov:Q.fov.default,cameraX:Q.cameraX.default,cameraY:Q.cameraY.default,cameraZ:Q.cameraZ.default,pitch:Q.pitch.default,tile:Q.tile.default,fly:Q.fly.default,forwardSpeed:Q.forwardSpeed.default,strafeSpeed:Q.strafeSpeed.default,liftSpeed:Q.liftSpeed.default,yaw:Q.yaw.default,roll:Q.roll.default,sky:Q.sky.default,skyStyle:Q.skyStyle.default,skyGlow:Q.skyGlow.default,skyBands:Q.skyBands.default,skyTwist:Q.skyTwist.default,animSpeed:Q.animSpeed.default,palette:{...Q.palette.default,options:{levels:256}}},l6=(e,t)=>{let n=e%t;return n<0?n+t:n},u6=(e,t,n,r)=>{let i=Math.cos(r),a=Math.sin(r);return[e,t*i-n*a,t*a+n*i]},d6=(e,t,n,r)=>{let i=Math.cos(r),a=Math.sin(r);return[e*i+n*a,t,-e*a+n*i]},f6=(e,t,n,r)=>{let i=Math.cos(r),a=Math.sin(r);return[e*i-t*a,e*a+t*i,n]},p6=(e,t,n,r,i,a)=>{let o=f6(e,t,n,a),s=u6(o[0],o[1],o[2],i);return d6(s[0],s[1],s[2],r)},m6=e=>Math.max(0,Math.min(1,e)),h6=(e,t,n)=>e+(t-e)*n,g6=(e,t)=>{let n=e*12.9898+t*78.233;return Math.sin(n)*43758.5453%1},_6=(e,t=8)=>Math.round(Math.round(m6(e/255)*(t-1))/(t-1)*255),eb=(e,t,n,r,i,a,o,s,c,l,u)=>{let d=n>1?e/(n-1):.5,f=r>1?t/(r-1):0,p=Math.max(.001,i),m=m6((p-f)/p),h=d+a/180*u+(.5-m)*o/120,g=Math.floor(m*8)/8,_=(Math.sin((h*4+g*6)*Math.PI)*.5+.5)*l,v=m6(1-m*1.2),y=.5+a/180*.35,b=Math.max(.08,i*.42),x=d-y,S=f-b,C=Math.exp(-(x*x*52+S*S*240))*c,w=+(Math.abs(S)<.008+C*.02),T=.18+g6(Math.floor(h*18)*.37,3.1)*.12,E=.1+g6(Math.floor(h*11)*.53,8.4)*.18,D=1-m,O=+(D>.72-T&&D<.9),k=+(D>.8-E&&D<.98),A=Math.floor((h+2)*24),j=+(D>.84-(.08+g6(A*.41,5.7)*.22)&&D<.98),M=j&&Math.floor(f*r*4)%3==0&&g6(A*.77,Math.floor(f*r*3))>.58?1:0,N=Math.sin((h*2.8+g*9)*Math.PI),ee=Math.max(0,1-Math.abs(h-.62-a/180*.15)*18-Math.abs(m-.45)*7);if(s===`muteCity`){let e=h6(12,180,v**.82),t=h6(18,122,v**.9),n=h6(56,255,g**.68),r=h6(e,120,_*.3),i=h6(t,220,_*.35),a=h6(n,255,_*.4),o=j?24:0,s=j?20:0,c=j?65:0,l=M?255:0,u=M?210:0,d=M?96:0;return[_6(r+C*90+o+l,7),_6(i+C*110+s+u,7),_6(a+C*45+c+d,7),255]}if(s===`stormRun`){let e=h6(10,100,v**1.1),t=h6(12,126,v**1.05),n=h6(30,170,g**.72),r=m6((N*.5+.5)*l*1.2),i=h6(e,170,r*.18),a=h6(t,192,r*.22),o=h6(n,210,r*.28),s=ee*c*220,u=k?18:O?36:0,d=k?20:O?40:0,f=k?32:O?54:0;return[_6(i+s+u,6),_6(a+s*.95+d,6),_6(o+s*1.05+f,6),255]}let te=h6(20,248,v**.7),ne=h6(26,120,v**.88),P=h6(66,214,g**.72),re=h6(te,255,_*.5),F=h6(ne,70,_*.55),ie=h6(P,190,_*.25),I=k?32:O?70:0,L=k?18:O?34:0,ae=k?60:O?92:0;return[_6(re+C*150+w*45+I,8),_6(F+C*80+L,8),_6(ie+C*30+ae,8),255]},tb=H({name:`Mode 7`,func:(e,t=c6)=>{let{horizon:n,fov:r,cameraX:i,cameraY:a,cameraZ:o,pitch:s,tile:c,fly:l,forwardSpeed:u,strafeSpeed:d,liftSpeed:f,yaw:p,roll:m,sky:h,skyStyle:g,skyGlow:_,skyBands:b,skyTwist:x,palette:S}=t,C=e.width,w=e.height,T=t._frameIndex||0,E=l?T*u*.05:0,D=l?T*d*.05:0,k=l?T*f*.02:0,A=p*Math.PI/180,j=s*Math.PI/180,M=m*Math.PI/180,N=p6(0,0,1,A,0,0),ee=p6(1,0,0,A,j,M),te=p6(0,1,0,A,j,M),ne=i+N[0]*E+ee[0]*D+te[0]*k,P=Math.max(.05,a+te[1]*k),re=o+N[2]*E+ee[2]*D+te[2]*k;if(I()&&t._webglAcceleration!==!1){let t=Y(S),i=S.name===`nearest`,a=i?S.options?.levels??256:256,o=s6(e,C,w,{horizon:n,fov:r,yawDeg:p,pitchDeg:s,rollDeg:m,cameraX:ne,cameraY:P,cameraZ:re,tile:c,fly:l,sky:h,skyStyle:g,skyGlow:_,skyBands:b,skyTwist:x,levels:a});if(o&&typeof o.getContext==`function`){if(t||i)return K(`Mode 7`,`WebGL2`,`levels=${a} tile=${c} fly=${l} sky=${h}`),o;let e=o.getContext(`2d`,{willReadFrequently:!0});if(e){let t=e.getImageData(0,0,C,w).data;return v(t,t,C,w,S,!0),e.putImageData(new ImageData(t,C,w),0,0),K(`Mode 7`,`WebGL2`,`tile=${c} fly=${l} sky=${h}+palettePass`),o}}}let F=V(e,!1),ie=e.getContext(`2d`),ae=F.getContext(`2d`);if(!ie||!ae)return e;let oe=ie.getImageData(0,0,C,w).data,R=new Uint8ClampedArray(oe.length),z=Math.tan(r*Math.PI/360),se=(.5-n)*2,ce=w/Math.max(1,C),B=[0,0,0,255];for(let e=0;e<w;e++)for(let t=0;t<C;t++){let r=L(t,e,C),i=((t+.5)/Math.max(1,C)-.5)*2,a=(.5-(e+.5)/Math.max(1,w))*2+se,o=p6(i*z,a*z*ce,1,A,j,M),s=o[1];if(s>=-1e-4){if(h){let i=eb(t,e,C,w,n,p,m,g,_,b,x);gn(R,r,i[0],i[1],i[2],255)}else gn(R,r,0,0,0,255);continue}let u=-P/s;if(u<=0){gn(R,r,0,0,0,255);continue}let d=ne+o[0]*u,f=re+o[2]*u,v=(d*.35+.5)*(C-1),T=w-1-f*.35*(w-1);v=c?l6(v,C-1||1):Math.max(0,Math.min(C-1,v)),T=c||l?l6(T,w-1||1):Math.max(0,Math.min(w-1,T)),or(oe,C,w,v,T,B);let E=O(S,y(B[0],B[1],B[2],B[3]),S.options);gn(R,r,E[0],E[1],E[2],255)}return ae.putImageData(new ImageData(R,C,w),0,0),F},optionTypes:Q,options:c6,defaults:c6,temporal:!0}),nb=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_cellSize;
uniform int   u_angleMode;   // 0 = constant, 1 = luminance, 2 = gradient
uniform float u_baseAngle;   // radians
uniform vec3  u_inkColor;    // 0..255
uniform vec3  u_paperColor;  // 0..255

float lumaAt(float jsX, float jsY) {
  float sx = clamp(jsX, 0.0, u_res.x - 1.0);
  float sy = clamp(jsY, 0.0, u_res.y - 1.0);
  vec3 c = texture(u_source, vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y)).rgb;
  return (c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722) * 255.0;
}

// Taken between neighboring cells, as a cell has only one direction.
vec2 sobelAt(float jsX, float jsY) {
  float d = max(1.0, u_cellSize * 0.25);
  float l00 = lumaAt(jsX - d, jsY - d) / 255.0;
  float l10 = lumaAt(jsX,       jsY - d) / 255.0;
  float l20 = lumaAt(jsX + d, jsY - d) / 255.0;
  float l01 = lumaAt(jsX - d, jsY) / 255.0;
  float l21 = lumaAt(jsX + d, jsY) / 255.0;
  float l02 = lumaAt(jsX - d, jsY + d) / 255.0;
  float l12 = lumaAt(jsX,       jsY + d) / 255.0;
  float l22 = lumaAt(jsX + d, jsY + d) / 255.0;
  float gx = (l20 + 2.0 * l21 + l22) - (l00 + 2.0 * l01 + l02);
  float gy = (l02 + 2.0 * l12 + l22) - (l00 + 2.0 * l10 + l20);
  return vec2(atan(gy, gx), length(vec2(gx, gy)));
}

float cellMeanLuma(float cellX, float cellY) {
  float weighted = 0.0;
  float weight = 0.0;
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) {
    float sx = min(u_res.x - 1.0, cellX + (float(x) + 0.5) * u_cellSize / 4.0);
    float sy = min(u_res.y - 1.0, cellY + (float(y) + 0.5) * u_cellSize / 4.0);
    vec4 sampleValue = texture(u_source, vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y));
    float alpha = sampleValue.a;
    weighted += dot(sampleValue.rgb, vec3(0.2126, 0.7152, 0.0722)) * 255.0 * alpha;
    weight += alpha;
  }
  return weight > 0.0 ? weighted / weight : 255.0;
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  float cellX = floor(jsX / u_cellSize) * u_cellSize;
  float cellY = floor(jsY / u_cellSize) * u_cellSize;
  float centreX = min(u_res.x - 1.0, cellX + u_cellSize * 0.5);
  float centreY = min(u_res.y - 1.0, cellY + u_cellSize * 0.5);

  float avgLum = cellMeanLuma(cellX, cellY);

  float angle = u_baseAngle;
  if (u_angleMode == 1) {
    angle += (avgLum / 255.0) * 1.57079632679;
  } else if (u_angleMode == 2) {
    vec2 gradient = sobelAt(centreX, centreY);
    if (gradient.y > 0.01) angle += gradient.x + 1.57079632679;
  }

  float darkness = clamp(1.0 - avgLum / 255.0, 0.0, 1.0);
  vec2 normal = vec2(-sin(angle), cos(angle));
  // Lines with one angle run through the picture. Others go through the middle
  // of their cell, or the corner of the picture would shift them at random.
  vec2 from = u_angleMode == 0 ? vec2(0.0) : vec2(cellX, cellY) + (u_cellSize - 1.0) * 0.5;
  float phase = abs(fract(dot(vec2(jsX, jsY) - from, normal) / u_cellSize + 0.5) - 0.5) * 2.0;
  // The phase rises by this much per pixel; fwidth would jump between cells.
  float aa = 2.0 / u_cellSize * 0.75;
  float coverage = darkness <= 0.0 ? 0.0 : darkness >= 1.0 ? 1.0
    : 1.0 - smoothstep(darkness - aa, darkness + aa, phase);
  vec3 rgb = mix(u_paperColor, u_inkColor, coverage) / 255.0;
  fragColor = vec4(rgb, texture(u_source, v_uv).a);
}
`,rb=null,ib=(e,t,n,r,i,o,s,c)=>{let l=F();if(!l)return null;let{gl:d,canvas:f}=l,p=(e=>rb||={prog:a(e,nb,[`u_source`,`u_res`,`u_cellSize`,`u_angleMode`,`u_baseAngle`,`u_inkColor`,`u_paperColor`])})(d),m=P(d);G(f,t,n);let h=W(d,`halftoneLine:source`,t,n);return U(d,h,e),u(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.prog.uniforms.u_source,0),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform1f(p.prog.uniforms.u_cellSize,r),d.uniform1i(p.prog.uniforms.u_angleMode,i),d.uniform1f(p.prog.uniforms.u_baseAngle,o),d.uniform3f(p.prog.uniforms.u_inkColor,s[0],s[1],s[2]),d.uniform3f(p.prog.uniforms.u_paperColor,c[0],c[1],c[2])},m),B(f,t,n)},ab={CONSTANT:`CONSTANT`,LUMINANCE:`LUMINANCE`,GRADIENT:`GRADIENT`},ob={cellSize:{type:j,range:[8,48],step:1,default:8,desc:`Grid cell size in pixels`},angleMode:{type:e,options:[{name:`Constant`,value:ab.CONSTANT},{name:`Vary by luminance`,value:ab.LUMINANCE},{name:`Vary by gradient`,value:ab.GRADIENT}],default:ab.CONSTANT,desc:`How line angle is chosen per cell`},baseAngle:{type:j,range:[0,180],step:1,default:45,desc:`Base line angle in degrees`},inkColor:{type:z,default:[20,18,15],desc:`Ink color of the rendered line marks`},paperColor:{type:z,default:[245,240,226],desc:`Paper color behind the halftone lines`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},sb={cellSize:ob.cellSize.default,angleMode:ob.angleMode.default,baseAngle:ob.baseAngle.default,inkColor:ob.inkColor.default,paperColor:ob.paperColor.default,palette:{...ob.palette.default,options:{levels:256}}},cb=H({name:`Halftone Line`,func:(e,t=sb)=>{let n={...sb,...t},r=Math.max(8,Math.min(48,Number(n.cellSize)||sb.cellSize)),i=n.angleMode===ab.LUMINANCE||n.angleMode===ab.GRADIENT?n.angleMode:ab.CONSTANT,a=Number.isFinite(Number(n.baseAngle))?Number(n.baseAngle):sb.baseAngle,o=Array.isArray(n.inkColor)?n.inkColor:sb.inkColor,s=Array.isArray(n.paperColor)?n.paperColor:sb.paperColor,c=n.palette??sb.palette,l=e.width,u=e.height,d=O(c,y(o[0],o[1],o[2],255),c.options),f=O(c,y(s[0],s[1],s[2],255),c.options),p=ib(e,l,u,r,i===ab.CONSTANT?0:i===ab.LUMINANCE?1:2,a*Math.PI/180,[d[0],d[1],d[2]],[f[0],f[1],f[2]]);return p?(K(`Halftone Line`,`WebGL2`,`cell=${r} mode=${i}`),p):e},optionTypes:ob,options:sb,defaults:sb,requiresGL:!0}),lb=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_count;                // number of valid palette entries
uniform vec3  u_palette[32]; // 0..255 range (matches JS palette values)

void main() {
  // Sample the exact centre of the JS-pixel; alpha is preserved from source.
  vec2 px = v_uv * u_res;
  vec4 src = texture(u_source, (floor(px) + 0.5) / u_res);
  // Whole bytes, so that ties break the same way as in the CPU path.
  vec3 c255 = floor(src.rgb * 255.0 + 0.5);

  int bestIdx = 0;
  float bestDist = 1e20;
  for (int i = 0; i < 32; i++) {
    if (i >= u_count) break;
    vec3 d = c255 - u_palette[i];
    float dist = dot(d, d);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  vec3 best = u_palette[0];
  for (int i = 0; i < 32; i++) {
    if (i == bestIdx) { best = u_palette[i]; }
  }
  fragColor = vec4(best / 255.0, src.a);
}
`,ub=null,db=(e,t,n,r)=>{if(r.length===0||r.length>32)return null;let i=F();if(!i)return null;let{gl:o,canvas:s}=i,c=(e=>ub||={prog:a(e,lb,[`u_source`,`u_res`,`u_count`,`u_palette[0]`])})(o),l=P(o);G(s,t,n);let d=W(o,`medianCut:source`,t,n);U(o,d,e);let f=new Float32Array(96);for(let e=0;e<r.length;e++)f[e*3]=r[e][0],f[e*3+1]=r[e][1],f[e*3+2]=r[e][2];return u(o,null,t,n,c.prog,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(c.prog.uniforms.u_source,0),o.uniform2f(c.prog.uniforms.u_res,t,n),o.uniform1i(c.prog.uniforms.u_count,r.length);let e=c.prog.uniforms[`u_palette[0]`];e&&o.uniform3fv(e,f)},l),B(s,t,n)},fb=(e,t)=>(e[0]-t[0])**2+(e[1]-t[1])**2+(e[2]-t[2])**2,pb=(e,t)=>{let n=t[0],r=1/0;for(let i=0;i<t.length;i++){let a=t[i],o=fb(e,a);o<r&&(r=o,n=a)}return n},mb=(e,t,n,r)=>{let i={items:e,first:t,axis:n[0],least:0,range:-1,weight:0};for(let t of n){let n=1/0,r=-1/0;for(let i=0;i<e.length;i+=1){let a=t[e[i]];a<n&&(n=a),a>r&&(r=a)}r-n>i.range&&(i.axis=t,i.least=n,i.range=r-n)}for(let t=0;t<e.length;t+=1)i.weight+=r[e[t]];return i},hb=new Float64Array(256),gb=({items:e,axis:t,least:n,range:r,weight:i},a)=>{let o=r>0?Math.min(1,255/r):0;hb.fill(0);for(let r=0;r<e.length;r+=1)hb[(t[e[r]]-n)*o|0]+=a[e[r]];let s=0,c=0;for(;s<255&&c+hb[s]<i*.5;)c+=hb[s],s+=1;let l=[];for(let r=0;r<e.length;r+=1)((t[e[r]]-n)*o|0)===s&&l.push(e[r]);l.sort((e,n)=>t[e]-t[n]||e-n);for(let e of l)if((c+=a[e])>=i*.5)return e;return l[l.length-1]??e[e.length-1]},_b=(e,t,n)=>{let{items:r,axis:i}=e,a=gb(e,n),o=new Uint32Array(r.length),s=new Uint32Array(r.length),c=0,l=0;for(let e=0;e<r.length;e+=1){let t=r[e],n=i[t];n<i[a]||n===i[a]&&t<=a?o[c++]=t:s[l++]=t}if(l===0){c=0;for(let e of r)e!==a&&(o[c++]=e);s[l++]=a}let u=e=>{let r=e[0];for(let t=1;t<e.length;t+=1)i[e[t]]<i[r]&&(r=e[t]);return mb(e,r,t,n)};return[u(o.subarray(0,c)),u(s.subarray(0,l))]},e8=(e,{colors:t,weights:n},r,i,a)=>{if(i!==`AVERAGE`){let r=t[i===`FIRST`?e.first:gb(e,n)];return[r>>>16,r>>>8&255,r&255,255]}let o=r.map(t=>{let r=0;for(let i of e.items)r+=t[i]*n[i];return r/e.weight}),s=a===`LAB`?R([...o,255]):o;return[Math.round(s[0]),Math.round(s[1]),Math.round(s[2]),255]},t8=(e,t,n,r=`RGB`)=>{let i=Math.max(1,Math.floor(Number.isFinite(t)?t:r8.levels)),a=n===`MID`||n===`FIRST`||n===`AVERAGE`?n:r8.adaptMode,o=r===`LAB`?`LAB`:`RGB`,s=S(e,Math.floor(e.length/4),1),{colors:c,weights:l}=s;if(c.length===0)return[];let u=[0,1,2].map(()=>new Float64Array(c.length));for(let e=0;e<c.length;e+=1){let t=[c[e]>>>16,c[e]>>>8&255,c[e]&255,255],n=o===`LAB`?C(t):t;for(let t=0;t<3;t+=1)u[t][e]=n[t]}let d=new Uint32Array(c.length);for(let e=0;e<c.length;e+=1)d[e]=e;let f=[mb(d,0,u,l)];for(;f.length<i;){let e=-1,t=-1;for(let n=0;n<f.length;n++){let{items:r,range:i,weight:a}=f[n];r.length>1&&i*a>t&&(e=n,t=i*a)}if(e<0)break;f.splice(e,1,..._b(f[e],u,l))}return f.map(e=>e8(e,s,u,a,o))},n8={levels:{type:j,range:[2,32],step:1,default:8,desc:`Maximum number of colors retained after median-cut palette generation`},sampleRate:{type:j,range:[1,16],step:1,default:2,desc:`Use every Nth source pixel when building the adaptive palette`},adaptMode:{type:e,options:[{name:`Mid`,value:`MID`,desc:`Uses the middle color of each group.`},{name:`Average`,value:`AVERAGE`,desc:`Blends each group into one color.`},{name:`First`,value:`FIRST`,desc:`Uses the color at the low end of each group.`}],default:`MID`,desc:`How each median-cut bucket is represented in the final palette`},colorMode:{type:e,options:[{name:`RGB`,value:`RGB`},{name:`Lab`,value:`LAB`}],default:`RGB`,desc:`Color space used when splitting buckets during palette generation`}},r8={levels:n8.levels.default,sampleRate:n8.sampleRate.default,adaptMode:n8.adaptMode.default,colorMode:n8.colorMode.default},i8=H({name:`Median Cut`,func:(e,t=r8)=>{let n={...r8,...t},r=Math.max(2,Math.min(32,Math.round(Number(n.levels)||r8.levels))),i=Math.max(1,Math.min(16,Math.round(Number(n.sampleRate)||r8.sampleRate))),a=n.adaptMode,o=n.colorMode,s=V(e,!1),c=e.getContext(`2d`),l=s.getContext(`2d`);if(!c||!l)return e;let u=e.width,d=e.height,f=c.getImageData(0,0,u,d).data,p=Math.max(1,Math.round(i)),m=new Uint8ClampedArray(Math.ceil(u/p)*Math.ceil(d/p)*4),h=0,g=!1;for(let e=0;e<d;e+=p)for(let t=0;t<u;t+=p){let n=L(t,e,u);m[h++]=f[n],m[h++]=f[n+1],m[h++]=f[n+2],m[h++]=f[n+3],f[n+3]>0&&(g=!0)}let _=t8(g?m:f,r,a,o);if(_.length===0)return l.putImageData(new ImageData(new Uint8ClampedArray(f),u,d),0,0),s;if(I()&&t._webglAcceleration!==!1&&_.length>0&&_.length<=32){let t=db(e,u,d,_);if(t)return K(`Median Cut`,`WebGL2`,`levels=${_.length}`),t}let v=new Uint8ClampedArray(f.length);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=L(t,e,u),r=pb([f[n],f[n+1],f[n+2]],_);gn(v,n,r[0],r[1],r[2],f[n+3])}return l.putImageData(new ImageData(v,u,d),0,0),s},optionTypes:n8,options:r8,defaults:r8}),$={ARROWS:`ARROWS`,OVERLAY:`OVERLAY`,HEAT:`HEAT`,HEAT_ARROWS:`HEAT_ARROWS`,TRAILS:`TRAILS`,RGB_SPLIT_ARROWS:`RGB_SPLIT_ARROWS`,RGB_SPLIT_OVERLAY:`RGB_SPLIT_OVERLAY`,RGB_SPLIT_TRAILS:`RGB_SPLIT_TRAILS`,HSV_SPLIT_ARROWS:`HSV_SPLIT_ARROWS`,HSV_SPLIT_OVERLAY:`HSV_SPLIT_OVERLAY`,HSL_SPLIT_ARROWS:`HSL_SPLIT_ARROWS`,HSL_SPLIT_OVERLAY:`HSL_SPLIT_OVERLAY`},a8={DIRECTION:`DIRECTION`,MAGNITUDE:`MAGNITUDE`,SOURCE:`SOURCE`,CHANNEL:`CHANNEL`,CONFIDENCE:`CONFIDENCE`,WHITE:`WHITE`},o8=24,s8=new Map,c8=()=>T(s8),l8=[255,255,255],u8=[f.RED,f.GREEN,f.BLUE],d8=[[255,90,90],[90,255,120],[100,170,255]],f8=[f.HUE,f.HSV_SATURATION,f.VALUE],p8=[[255,180,60],[80,255,200],[255,255,255]],m8=[f.HUE,f.HSL_SATURATION,f.LIGHTNESS],h8=[[255,180,60],[255,120,220],[245,245,245]],g8=[[-.18,-.12],[0,0],[.18,.12]],_8=(e,t)=>{if(s8.has(e)&&s8.delete(e),s8.set(e,t),s8.size>o8){let e=s8.keys().next().value;e&&s8.delete(e)}},ex=e=>{let t=Math.max(0,Math.min(1,e));if(t<.33){let e=t/.33;return[Math.round(20+e*60),Math.round(20+e*80),Math.round(40+e*180)]}if(t<.66){let e=(t-.33)/.33;return[Math.round(80+e*175),Math.round(100+e*120),Math.round(220-e*200)]}let n=(t-.66)/.34;return[255,Math.round(220+n*35),Math.round(20+n*120)]},tx=e=>e===$.RGB_SPLIT_ARROWS||e===$.RGB_SPLIT_OVERLAY||e===$.RGB_SPLIT_TRAILS||e===$.HSV_SPLIT_ARROWS||e===$.HSV_SPLIT_OVERLAY||e===$.HSL_SPLIT_ARROWS||e===$.HSL_SPLIT_OVERLAY,nx=e=>e===$.HEAT||e===$.HEAT_ARROWS,rx=e=>e===$.TRAILS||e===$.RGB_SPLIT_TRAILS,ix=e=>{let t=Math.max(0,Math.min(1,e));return[Math.round(40+t*215),Math.round(40+t*215),Math.round(50+t*80)]},ax=(e,t,n,r,i,a)=>{let o=0,s=0,c=0,l=0;for(let u=0;u<a;u+=1){let d=i+u;if(d>=n)break;for(let n=0;n<a;n+=1){let i=r+n;if(i>=t)break;let a=L(i,d,t);o+=e[a],s+=e[a+1],c+=e[a+2],l+=1}}return l>0?[Math.round(o/l),Math.round(s/l),Math.round(c/l)]:[255,255,255]},ox=(e,t,n,r)=>n===a8.WHITE?[245,245,245]:n===a8.SOURCE?r:n===a8.CHANNEL?t===f.RED?[255,90,90]:t===f.GREEN?[90,255,120]:t===f.BLUE?[100,170,255]:t===f.LUMA?[255,245,180]:[255,255,255]:n===a8.CONFIDENCE?ix(e.confidence):n===a8.MAGNITUDE?ex(e.motionStrength):er(e.dx,e.dy,e.motionStrength,e.confidence,!0),sx={display:{type:e,label:`Render Mode`,options:[{name:`Arrows`,value:$.ARROWS},{name:`Arrows on source`,value:$.OVERLAY},{name:`Magnitude heat`,value:$.HEAT},{name:`Heat + arrows`,value:$.HEAT_ARROWS},{name:`Trails`,value:$.TRAILS},{name:`RGB split arrows`,value:$.RGB_SPLIT_ARROWS},{name:`RGB split overlay`,value:$.RGB_SPLIT_OVERLAY},{name:`RGB split trails`,value:$.RGB_SPLIT_TRAILS},{name:`HSV split arrows`,value:$.HSV_SPLIT_ARROWS},{name:`HSV split overlay`,value:$.HSV_SPLIT_OVERLAY},{name:`HSL split arrows`,value:$.HSL_SPLIT_ARROWS},{name:`HSL split overlay`,value:$.HSL_SPLIT_OVERLAY}],default:$.OVERLAY,desc:`Choose whether motion reads as a clean vector overlay, a heatmap, or persistent trails`},sourceMode:{type:e,label:`Track From`,options:[{name:`RGB`,value:f.RGB},{name:`Red`,value:f.RED},{name:`Green`,value:f.GREEN},{name:`Blue`,value:f.BLUE},{name:`Luma`,value:f.LUMA}],default:f.LUMA,desc:`Pick which signal drives block matching. Luma is usually the most stable starting point`,visibleWhen:e=>!tx(e.display)},cellSize:{type:j,label:`Grid Size`,range:[4,32],step:1,default:12,desc:`Smaller cells capture finer motion; larger cells give a cleaner, more graphic field`},searchRadius:{type:j,label:`Search Radius`,range:[1,20],step:1,default:6,desc:`How far each cell searches into the previous frame for its best match`},threshold:{type:j,label:`Match Threshold`,range:[0,100],step:1,default:14,desc:`Higher values admit weaker matches; lower values keep only cleaner motion estimates`},minMagnitude:{type:j,label:`Minimum Motion`,range:[0,4],step:.1,default:.35,desc:`Hide tiny vectors that mostly read as shimmer or sensor noise`,visibleWhen:e=>!nx(e.display)},confidenceCutoff:{type:j,label:`Confidence Cutoff`,range:[0,1],step:.01,default:.08,desc:`Suppress vectors whose block match is ambiguous`},gain:{type:j,label:`Vector Length`,range:[.5,10],step:.1,default:2.4,desc:`Boost how far vectors extend from each cell center`,visibleWhen:e=>!nx(e.display)},colorMode:{type:e,label:`Color Story`,options:[{name:`Direction wheel`,value:a8.DIRECTION},{name:`Magnitude heat`,value:a8.MAGNITUDE},{name:`Source color`,value:a8.SOURCE},{name:`Channel tint`,value:a8.CHANNEL},{name:`Confidence`,value:a8.CONFIDENCE},{name:`White`,value:a8.WHITE}],default:a8.DIRECTION,desc:`Choose whether color encodes direction, strength, source color, or confidence`,visibleWhen:e=>!nx(e.display)&&!tx(e.display)},glyphMode:{type:e,label:`Glyph Style`,options:[{name:`Arrow`,value:`ARROW`},{name:`Needle`,value:`NEEDLE`},{name:`Line`,value:`LINE`},{name:`Triangle`,value:`TRIANGLE`},{name:`Dot + tail`,value:`DOT`}],default:`NEEDLE`,desc:`Swap classic arrows for cleaner needles, lines, triangles, or comet-like tails`,visibleWhen:e=>!nx(e.display)},temporalSmoothing:{type:j,label:`Temporal Smoothing`,range:[0,.95],step:.05,default:.4,desc:`Blend with the previous vector field to reduce flicker and jitter`},spatialSmoothing:{type:j,label:`Spatial Smoothing`,range:[0,1],step:.05,default:.25,desc:`Average neighboring cells so the field feels more coherent`},showMagnitude:{type:J,label:`Fade By Speed`,default:!0,desc:`Dim short vectors and emphasize stronger motion`,visibleWhen:e=>!nx(e.display)&&!tx(e.display)},backgroundDim:{type:j,label:`Background Amount`,range:[0,1],step:.05,default:.55,desc:`How much of the source image stays visible behind overlays`,visibleWhen:e=>e.display!==$.ARROWS&&e.display!==$.RGB_SPLIT_ARROWS},trailDecay:{type:j,label:`Trail Decay`,range:[.5,.99],step:.01,default:.88,desc:`How slowly older vectors fade when using trail mode`,visibleWhen:e=>rx(e.display)},animSpeed:{type:j,rate:!0,label:`Playback FPS`,range:[1,30],step:1,default:15,desc:`Playback speed when using the built-in animation toggle`,visibleWhen:e=>rx(e.display)},animate:{type:ct,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},visibleWhen:e=>rx(e.display),desc:`Keeps running the filter, so that it moves on a still image too`}},cx={cellSize:sx.cellSize.default,searchRadius:sx.searchRadius.default,threshold:sx.threshold.default,gain:sx.gain.default,display:sx.display.default,sourceMode:sx.sourceMode.default,colorMode:sx.colorMode.default,glyphMode:sx.glyphMode.default,minMagnitude:sx.minMagnitude.default,confidenceCutoff:sx.confidenceCutoff.default,temporalSmoothing:sx.temporalSmoothing.default,spatialSmoothing:sx.spatialSmoothing.default,showMagnitude:sx.showMagnitude.default,backgroundDim:sx.backgroundDim.default,trailDecay:sx.trailDecay.default,animSpeed:sx.animSpeed.default},lx=H({history:{prevInput:!0,prevOutput:!0},name:`Motion Vectors`,func:(e,t=cx)=>{let n=t._prevInput??null,r=t._prevOutput??null,{cellSize:a=cx.cellSize,searchRadius:o=cx.searchRadius,threshold:s=cx.threshold,gain:c=cx.gain,display:l=cx.display,sourceMode:u=cx.sourceMode,colorMode:d=cx.colorMode,glyphMode:f=cx.glyphMode,minMagnitude:p=cx.minMagnitude,confidenceCutoff:m=cx.confidenceCutoff,temporalSmoothing:h=cx.temporalSmoothing,spatialSmoothing:g=cx.spatialSmoothing,showMagnitude:_=cx.showMagnitude,backgroundDim:v=cx.backgroundDim,trailDecay:y=cx.trailDecay}=t,b=tx(l),x=nx(l),S=(e=>e===$.OVERLAY||e===$.RGB_SPLIT_OVERLAY||e===$.HSV_SPLIT_OVERLAY||e===$.HSL_SPLIT_OVERLAY)(l),C=rx(l),w=V(e,!1),T=e.getContext(`2d`),E=w.getContext(`2d`);if(!T||!E)return e;let O=e.width,k=e.height,A=T.getImageData(0,0,O,k).data,j=new Uint8ClampedArray(A.length);if(S?j.set(A):C&&r&&r.length===A.length?(j.set(r),ir(j,y),v>0&&re(j,A,v*.18)):(ae(j),x&&v>0&&re(j,A,v*.15)),!n||n.length!==A.length){for(let e of s8.keys())e.startsWith(`${ur(t)}:`)&&s8.delete(e);return C||(S?j.set(A):(ae(j),v>0&&re(j,A,v*.35))),E.putImageData(new ImageData(j,O,k),0,0),w}let M=Math.ceil(O/a),N=Math.ceil(k/a),ee=M*N,te=l===$.HSV_SPLIT_ARROWS||l===$.HSV_SPLIT_OVERLAY?f8:l===$.HSL_SPLIT_ARROWS||l===$.HSL_SPLIT_OVERLAY?m8:u8,P=l===$.HSV_SPLIT_ARROWS||l===$.HSV_SPLIT_OVERLAY?p8:l===$.HSL_SPLIT_ARROWS||l===$.HSL_SPLIT_OVERLAY?h8:d8,F=b?l:u,I=`${ur(t)}:${O}x${k}:${a}:${o}:${F}`,oe=d===a8.SOURCE&&!b,R=`JS`,z=e=>{let{vectors:r,onGPU:i}=D({current:A,previous:n,width:O,height:k,cellSize:a,searchRadius:o,mode:e},s,t._webglAcceleration!==!1);return i&&(R=`WebGL2`),r},se;if(b){let e=i(s8.get(I)||null,ee*te.length),t=e?te.map((t,n)=>e.slice(n*ee,(n+1)*ee)):[];se=te.map((e,n)=>{let r=z(e),i=ie(r,M,N,g,o);return i=ne(i,t[n],h)}),_8(I,rr(se))}else{let e=z(u),t=i(s8.get(I)||null,e.length),n=ie(e,M,N,g,o);n=ne(n,t,h),_8(I,nr(n)),se=[n]}let ce=0;for(let e=0;e<k;e+=a)for(let t=0;t<O;t+=a){let n=se[0][ce],r=oe?ax(A,O,k,t,e,a):l8;if(x){let r=ex(n.motionStrength),i=Math.max(0,n.motionStrength-m*.5);if(i>0)for(let n=0;n<a;n+=1){let o=e+n;if(o>=k)break;for(let e=0;e<a;e+=1){let n=t+e;if(n>=O)break;let a=L(n,o,O);j[a]=Math.round(j[a]*(1-i)+r[0]*i),j[a+1]=Math.round(j[a+1]*(1-i)+r[1]*i),j[a+2]=Math.round(j[a+2]*(1-i)+r[2]*i),j[a+3]=255}}}if(!b&&(n.error>s||n.magnitude<p||n.confidence<m)){ce+=1;continue}let i=t+Math.min(a,O-t)/2,h=e+Math.min(a,k-e)/2,g=a/Math.max(4,o)*c;if(b)for(let e=0;e<te.length;e+=1){let t=se[e][ce];if(t.error>s||t.magnitude<p||t.confidence<m)continue;let n=i+a*g8[e][0],r=h+a*g8[e][1],o=n+t.dx*g,c=r+t.dy*g,l=Math.round(115+t.motionStrength*120);tr(j,O,k,n,r,o,c,P[e],f,l)}else{let e=i+n.dx*g,t=h+n.dy*g,a=ox(n,u,d,r),o=_?Math.round(120+n.motionStrength*135):235;l!==$.HEAT&&tr(j,O,k,i,h,e,t,a,f,o)}ce+=1}return K(`Motion Vectors`,R,`cell=${a} radius=${o}`),E.putImageData(new ImageData(j,O,k),0,0),w},optionTypes:sx,options:cx,defaults:cx,description:`Estimate local motion between frames and render stable arrows, trails, or heat overlays for debugging and stylized analysis`,temporal:!0}),ux=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_depth;
uniform vec2  u_step;          // (stepX, stepY) in JS-y: stepY>0 is down
uniform float u_threshold;     // 0..255
uniform vec3  u_shadowColor;   // 0..1
uniform float u_shadeFalloff;

const int MAX_DEPTH = 24;

vec4 sampleJS(float jx, float jy) {
  if (jx < 0.0 || jx >= u_res.x || jy < 0.0 || jy >= u_res.y) return vec4(0.0);
  return texture(u_source, vec2((jx + 0.5) / u_res.x, 1.0 - (jy + 0.5) / u_res.y));
}

void main() {
  vec2 px = v_uv * u_res;
  float ox = floor(px.x);
  float oy = u_res.y - 1.0 - floor(px.y);

  vec4 outCol = sampleJS(ox, oy);
  float depthF = float(u_depth);

  for (int d = 0; d <= MAX_DEPTH; d++) {
    if (d > u_depth) break;
    float fd = float(d);
    float sx = ox - u_step.x * fd;
    float sy = oy - u_step.y * fd;
    vec4 srcCol = sampleJS(sx, sy);
    if (srcCol.a == 0.0) continue;
    float lum = (0.2126 * srcCol.r + 0.7152 * srcCol.g + 0.0722 * srcCol.b) * 255.0;
    if (lum < u_threshold) continue;

    if (d == 0) {
      outCol = srcCol;
    } else {
      float shade = pow(1.0 - fd / (depthF + 1.0), 1.0 - u_shadeFalloff);
      vec3 wall = u_shadowColor * (0.4 + shade * 0.6);
      outCol = vec4(wall, srcCol.a);
    }
    break;
  }

  fragColor = outCol;
}
`,dx=null,fx=(e,t,n,r,i,o,s,c,l)=>{let d=F();if(!d)return null;let{gl:f,canvas:p}=d,m=(e=>dx||={ie:a(e,ux,[`u_source`,`u_res`,`u_depth`,`u_step`,`u_threshold`,`u_shadowColor`,`u_shadeFalloff`])})(f),h=P(f);G(p,t,n);let g=W(f,`isoExtrude:source`,t,n);return U(f,g,e),u(f,null,t,n,m.ie,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,g.tex),f.uniform1i(m.ie.uniforms.u_source,0),f.uniform2f(m.ie.uniforms.u_res,t,n),f.uniform1i(m.ie.uniforms.u_depth,Math.min(24,Math.max(0,r))),f.uniform2f(m.ie.uniforms.u_step,i,o),f.uniform1f(m.ie.uniforms.u_threshold,s),f.uniform3f(m.ie.uniforms.u_shadowColor,c[0]/255,c[1]/255,c[2]/255),f.uniform1f(m.ie.uniforms.u_shadeFalloff,l)},h),B(p,t,n)},px={NE:`NE`,NW:`NW`,SE:`SE`,SW:`SW`},mx={depth:{type:j,range:[1,24],step:1,default:8,desc:`How far the pixel slabs extrude in isometric space`},direction:{type:e,options:[{name:`North-East`,value:px.NE},{name:`North-West`,value:px.NW},{name:`South-East`,value:px.SE},{name:`South-West`,value:px.SW}],default:px.NE,desc:`Direction the slabs extrude toward`},threshold:{type:j,range:[0,255],step:1,default:110,desc:`Only pixels at least this bright are raised. The rest stay flat behind them.`},shadowColor:{type:z,default:[32,24,20],desc:`Color of the extrusion side wall / shadow`},shadeFalloff:{type:j,range:[0,1],step:.05,default:.65,desc:`How far the side wall keeps its color. Lower values darken it sooner.`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},hx={depth:mx.depth.default,direction:mx.direction.default,threshold:mx.threshold.default,shadowColor:mx.shadowColor.default,shadeFalloff:mx.shadeFalloff.default,palette:{...mx.palette.default,options:{levels:256}}},gx=e=>{switch(e){case px.NW:return[-1,-1];case px.SE:return[1,1];case px.SW:return[-1,1];default:return[1,-1]}},_x=H({name:`Isometric Extrude`,func:(e,t=hx)=>{let{depth:n,direction:r,threshold:i,shadowColor:a,shadeFalloff:o,palette:s}=t,c=e.width,l=e.height,[u,f]=gx(r),p=fx(e,c,l,n,u,f,i,a,o);if(!p)return e;let m=Y(s),h=m?p:d(p,c,l,s);return K(`Isometric Extrude`,`WebGL2`,`depth=${n} dir=${r}${m?``:`+palettePass`}`),h??e},optionTypes:mx,options:hx,defaults:hx,requiresGL:!0}),e5=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_matrix;      // 0 REC601, 1 REC709, 2 REC2020
uniform int   u_range;       // 0 FULL, 1 LIMITED
uniform int   u_chroma;      // 0 CENTER, 1 LEFT
uniform float u_gamma;
uniform float u_recoveryMix;

vec3 ycbcrAt(float jsX, float jsY) {
  float sx = clamp(jsX, 0.0, u_res.x - 1.0);
  float sy = clamp(jsY, 0.0, u_res.y - 1.0);
  vec3 rgb = texture(u_source, vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y)).rgb * 255.0;
  float yy = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
  float cb = 128.0 - 0.168736 * rgb.r - 0.331264 * rgb.g + 0.5 * rgb.b;
  float cr = 128.0 + 0.5 * rgb.r - 0.418688 * rgb.g - 0.081312 * rgb.b;
  return vec3(yy, cb, cr);
}

vec3 decodeYcbcr(float yy, float cb, float cr) {
  float ccb = cb - 128.0;
  float ccr = cr - 128.0;
  if (u_matrix == 1) {  // REC709
    return vec3(
      yy + 1.5748 * ccr,
      yy - 0.187324 * ccb - 0.468124 * ccr,
      yy + 1.8556 * ccb
    );
  }
  if (u_matrix == 2) {  // REC2020
    return vec3(
      yy + 1.4746 * ccr,
      yy - 0.164553 * ccb - 0.571353 * ccr,
      yy + 1.8814 * ccb
    );
  }
  return vec3(  // REC601
    yy + 1.402 * ccr,
    yy - 0.344136 * ccb - 0.714136 * ccr,
    yy + 1.772 * ccb
  );
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  vec3 ycc = ycbcrAt(jsX, jsY);
  float yy = ycc.r;
  float cb = ycc.g;
  float cr = ycc.b;

  if (u_chroma == 1 && jsX > 0.0) {
    vec3 leftYcc = ycbcrAt(jsX - 1.0, jsY);
    cb = leftYcc.g;
    cr = leftYcc.b;
  }

  if (u_range == 1) {  // LIMITED
    yy = (yy - 16.0) * (255.0 / 219.0);
    cb = 128.0 + (cb - 128.0) * (255.0 / 224.0);
    cr = 128.0 + (cr - 128.0) * (255.0 / 224.0);
  }

  vec3 rgb = clamp(decodeYcbcr(yy, cb, cr), 0.0, 255.0);

  float gamma = max(0.05, u_gamma);
  rgb = pow(rgb / 255.0, vec3(1.0 / gamma)) * 255.0;

  vec4 srcC = texture(u_source, vec2((jsX + 0.5) / u_res.x, 1.0 - (jsY + 0.5) / u_res.y));
  vec3 src255 = srcC.rgb * 255.0;
  rgb = mix(rgb, src255, u_recoveryMix);
  rgb = clamp(floor(rgb + 0.5), 0.0, 255.0);

  fragColor = vec4(rgb / 255.0, srcC.a);
}
`,t5=null,n5=(e,t,n,r,i,o,s,c)=>{let l=F();if(!l)return null;let{gl:d,canvas:f}=l,p=(e=>t5||={prog:a(e,e5,[`u_source`,`u_res`,`u_matrix`,`u_range`,`u_chroma`,`u_gamma`,`u_recoveryMix`])})(d),m=P(d);G(f,t,n);let h=W(d,`metadataMismatchDecode:source`,t,n);return U(d,h,e),u(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.prog.uniforms.u_source,0),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform1i(p.prog.uniforms.u_matrix,r),d.uniform1i(p.prog.uniforms.u_range,i),d.uniform1i(p.prog.uniforms.u_chroma,o),d.uniform1f(p.prog.uniforms.u_gamma,s),d.uniform1f(p.prog.uniforms.u_recoveryMix,c)},m),B(f,t,n)},r5={REC601:`REC601`,REC709:`REC709`,REC2020:`REC2020`},i5={FULL:`FULL`,LIMITED:`LIMITED`},a5={CENTER:`CENTER`,LEFT:`LEFT`},o5={gammaAssumption:{type:j,range:[.8,2.6],step:.01,default:1.35,desc:`Assumed transfer curve gamma during decode`},matrixAssumption:{type:e,default:r5.REC709,options:[{name:`Rec.601`,value:r5.REC601},{name:`Rec.709`,value:r5.REC709},{name:`Rec.2020`,value:r5.REC2020}],desc:`Color matrix assumed by the decoder`},rangeAssumption:{type:e,default:i5.LIMITED,options:[{name:`Full range`,value:i5.FULL},{name:`Limited range`,value:i5.LIMITED}],desc:`Range interpretation used before RGB reconstruction`},chromaPlacement:{type:e,default:a5.LEFT,options:[{name:`Centered`,value:a5.CENTER},{name:`Left-shifted`,value:a5.LEFT}],desc:`Assumed chroma sample location`},recoveryMix:{type:j,range:[0,1],step:.01,default:.25,desc:`Blend back toward original RGB after mismatch decode`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},s5={gammaAssumption:o5.gammaAssumption.default,matrixAssumption:o5.matrixAssumption.default,rangeAssumption:o5.rangeAssumption.default,chromaPlacement:o5.chromaPlacement.default,recoveryMix:o5.recoveryMix.default,palette:{...o5.palette.default,options:{levels:256}}},c5=H({name:`Metadata Mismatch Decode`,func:(e,t=s5)=>{let{gammaAssumption:n,matrixAssumption:r,rangeAssumption:i,chromaPlacement:a,recoveryMix:o,palette:s}=t,c=e.width,l=e.height,u=n5(e,c,l,r===r5.REC709?1:r===r5.REC2020?2:0,+(i===i5.LIMITED),+(a===a5.LEFT),n,o);if(!u)return e;let f=Y(s),p=f?u:d(u,c,l,s);return K(`Metadata Mismatch Decode`,`WebGL2`,`matrix=${r} range=${i}${f?``:`+palettePass`}`),p??e},optionTypes:o5,options:s5,defaults:s5,description:`Apply wrong gamma, matrix, range, and chroma assumptions to mimic authentic decode metadata failures`,requiresGL:!0}),l5=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform vec2  u_a, u_b, u_c, u_d;
uniform float u_levels;

vec2 cmul(vec2 a, vec2 b) { return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x); }
vec2 cdiv(vec2 a, vec2 b) {
  float dn = dot(b, b);
  return vec2(a.x * b.x + a.y * b.y, a.y * b.x - a.x * b.y) / max(dn, 1e-8);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  // Map to complex z ∈ [-1, 1] on shortest axis.
  float scale = min(u_res.x, u_res.y) * 0.5;
  float cx = u_res.x * 0.5;
  float cy = u_res.y * 0.5;
  vec2 z = vec2((x - cx) / scale, (y - cy) / scale);

  vec2 num = cmul(u_a, z) + u_b;
  vec2 den = cmul(u_c, z) + u_d;
  vec2 w = cdiv(num, den);

  // Map back to image pixels.
  vec2 sp = vec2(w.x * scale + cx, w.y * scale + cy);
  sp = clamp(sp, vec2(0.0), u_res - vec2(1.0));

  vec4 c = texture(u_source, vec2((sp.x + 0.5) / u_res.x, 1.0 - (sp.y + 0.5) / u_res.y));
  vec3 rgb = c.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, c.a);
}
`,u5={aRe:{type:j,range:[-2,2],step:.01,default:1,desc:`Parameter a (real part)`},aIm:{type:j,range:[-2,2],step:.01,default:0,desc:`Parameter a (imaginary part)`},bRe:{type:j,range:[-2,2],step:.01,default:.3,desc:`Parameter b (real part)`},bIm:{type:j,range:[-2,2],step:.01,default:0,desc:`Parameter b (imaginary part)`},cRe:{type:j,range:[-2,2],step:.01,default:.3,desc:`Parameter c (real part)`},cIm:{type:j,range:[-2,2],step:.01,default:0,desc:`Parameter c (imaginary part)`},dRe:{type:j,range:[-2,2],step:.01,default:1,desc:`Parameter d (real part)`},dIm:{type:j,range:[-2,2],step:.01,default:0,desc:`Parameter d (imaginary part)`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},d5={aRe:u5.aRe.default,aIm:u5.aIm.default,bRe:u5.bRe.default,bIm:u5.bIm.default,cRe:u5.cRe.default,cIm:u5.cIm.default,dRe:u5.dRe.default,dIm:u5.dIm.default,palette:{...u5.palette.default,options:{levels:256}}},f5=null,p5=H({name:`Möbius`,func:(e,t=d5)=>{let{aRe:n,aIm:r,bRe:i,bIm:o,cRe:c,cIm:l,dRe:f,dIm:p,palette:m}=t,h=e.width,g=e.height;if(I()&&t._webglAcceleration!==!1){let t=F();if(t){let{gl:s,canvas:_}=t,v=(e=>f5||={prog:a(e,l5,[`u_source`,`u_res`,`u_a`,`u_b`,`u_c`,`u_d`,`u_levels`])})(s),y=P(s);G(_,h,g);let b=W(s,`mobius:source`,h,g);U(s,b,e),s.bindTexture(s.TEXTURE_2D,b.tex),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.LINEAR),u(s,null,h,g,v.prog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,b.tex),s.uniform1i(v.prog.uniforms.u_source,0),s.uniform2f(v.prog.uniforms.u_res,h,g),s.uniform2f(v.prog.uniforms.u_a,n,r),s.uniform2f(v.prog.uniforms.u_b,i,o),s.uniform2f(v.prog.uniforms.u_c,c,l),s.uniform2f(v.prog.uniforms.u_d,f,p);let e=Y(m),t=m.options;s.uniform1f(v.prog.uniforms.u_levels,e?t?.levels??256:256)},y);let x=B(_,h,g);if(x){let e=Y(m),t=e?x:d(x,h,g,m);if(t)return K(`Möbius`,`WebGL2`,`a=(${n},${r}) b=(${i},${o}) c=(${c},${l}) d=(${f},${p})${e?``:`+palettePass`}`),t}}}return s(`Möbius`,!1,`needs WebGL2`),V(e,!0)},optionTypes:u5,options:d5,defaults:d5,description:`Möbius transformation z → (az+b)/(cz+d) on the unit disc — conformal swirls and loops`,noWASM:`Pure per-pixel coordinate transform; GL is the natural fit.`}),m5=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_length;     // half-length of the streamline (px)
uniform int   u_steps;      // number of integration samples per direction
uniform float u_contrast;
uniform int   u_colorFromSource;
uniform float u_levels;
uniform float u_seed;

float lum(vec3 c) { return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; }

vec2 tangent(vec2 uv, vec2 px) {
  float l = lum(texture(u_source, uv - vec2(px.x, 0.0)).rgb);
  float r = lum(texture(u_source, uv + vec2(px.x, 0.0)).rgb);
  float d = lum(texture(u_source, uv - vec2(0.0, px.y)).rgb);
  float t = lum(texture(u_source, uv + vec2(0.0, px.y)).rgb);
  vec2 g = vec2(r - l, t - d);
  // Tangent perpendicular to gradient — direction of constant brightness.
  vec2 v = vec2(-g.y, g.x);
  float m = length(v);
  return m > 1e-5 ? v / m : vec2(1.0, 0.0);
}

float hash(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec2 onePx = 1.0 / u_res;

  // Follow the tangent both ways. Its sign turns around on the other side of a
  // ridge, where the walk must not turn back.
  vec2 start = tangent(suv, onePx);
  vec2 before = start;
  vec2 pos = suv;
  float sum = 0.0;
  float w = 0.0;
  float dtStep = u_length / float(u_steps);
  for (int i = 0; i < 64; i++) {
    if (i >= u_steps) break;
    vec2 tg = tangent(pos, onePx);
    if (dot(tg, before) < 0.0) tg = -tg;
    before = tg;
    pos += tg * dtStep * onePx;
    pos = clamp(pos, vec2(0.0), vec2(1.0));
    float n = hash(floor(pos * u_res) + vec2(u_seed));
    float k = 1.0 - float(i) / float(u_steps);
    sum += n * k; w += k;
  }
  pos = suv;
  before = -start;
  for (int i = 0; i < 64; i++) {
    if (i >= u_steps) break;
    vec2 tg = tangent(pos, onePx);
    if (dot(tg, before) < 0.0) tg = -tg;
    before = tg;
    pos += tg * dtStep * onePx;
    pos = clamp(pos, vec2(0.0), vec2(1.0));
    float n = hash(floor(pos * u_res) + vec2(u_seed));
    float k = 1.0 - float(i) / float(u_steps);
    sum += n * k; w += k;
  }

  float licVal = sum / max(w, 1e-5);
  licVal = clamp((licVal - 0.5) * u_contrast + 0.5, 0.0, 1.0);

  vec3 rgb;
  if (u_colorFromSource == 1) {
    vec3 src = texture(u_source, suv).rgb;
    rgb = src * (0.6 + 0.8 * licVal);
  } else {
    rgb = vec3(licVal);
  }
  rgb = clamp(rgb, 0.0, 1.0);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, texture(u_source, v_uv).a);
}
`,h5={length:{type:j,range:[2,60],step:1,default:16,desc:`Streamline length in pixels`},steps:{type:j,range:[4,64],step:1,default:24,desc:`Integration samples per direction`},contrast:{type:j,range:[.5,4],step:.1,default:2,desc:`LIC output contrast`},colorFromSource:{type:J,default:!0,desc:`Modulate the source image by LIC — off = pure monochrome silk`},palette:{type:q,default:w,desc:`Optional output palette and quantization`}},g5={length:h5.length.default,steps:h5.steps.default,contrast:h5.contrast.default,colorFromSource:h5.colorFromSource.default,palette:{...h5.palette.default,options:{levels:256}}},_5=null,e7=H({name:`Line Integral Convolution`,func:(e,t=g5)=>{let{length:n,steps:r,contrast:i,colorFromSource:o,palette:c}=t,l=e.width,f=e.height;if(I()&&t._webglAcceleration!==!1){let t=F();if(t){let{gl:s,canvas:p}=t,m=(e=>_5||={lic:a(e,m5,[`u_source`,`u_res`,`u_length`,`u_steps`,`u_contrast`,`u_colorFromSource`,`u_levels`,`u_seed`])})(s),h=P(s);G(p,l,f);let g=W(s,`lic:source`,l,f);U(s,g,e),u(s,null,l,f,m.lic,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,g.tex),s.uniform1i(m.lic.uniforms.u_source,0),s.uniform2f(m.lic.uniforms.u_res,l,f),s.uniform1f(m.lic.uniforms.u_length,n),s.uniform1i(m.lic.uniforms.u_steps,Math.max(4,Math.min(64,Math.round(r)))),s.uniform1f(m.lic.uniforms.u_contrast,i),s.uniform1i(m.lic.uniforms.u_colorFromSource,+!!o),s.uniform1f(m.lic.uniforms.u_seed,7);let e=Y(c),t=c.options;s.uniform1f(m.lic.uniforms.u_levels,e?t?.levels??256:256)},h);let _=B(p,l,f);if(_){let e=Y(c),t=e?_:d(_,l,f,c);if(t)return K(`Line Integral Convolution`,`WebGL2`,`len=${n} steps=${r}${e?``:`+palettePass`}`),t}}}return s(`Line Integral Convolution`,!1,`needs WebGL2`),V(e,!0)},optionTypes:h5,options:g5,defaults:g5,description:`Line Integral Convolution — convolve noise along the gradient-tangent flow field, revealing the image's edge flow as silky directional streaks`,noWASM:`Per-pixel streamline integration needs the GPU to stay interactive.`}),t7={pattern:{type:e,options:[{name:`Sensor grid`,value:`SENSOR`},{name:`Screen capture`,value:`SCREEN`},{name:`Print rosette`,value:`PRINT`}],default:`SENSOR`,desc:`Interference geometry used to resample the image`},cellSize:{type:j,range:[1.5,16],step:.25,default:4,desc:`Camera or scanner sampling-lattice pitch in pixels`},sourcePitch:{type:j,range:[1,16],step:.25,default:3.5,desc:`Underlying display-emitter or print-screen pitch in pixels`},angle:{type:j,range:[-90,90],step:.25,default:7,desc:`Rotation of the sampling lattice relative to the source lattice`},strength:{type:j,range:[0,1],step:.01,default:.7,desc:`Blend between the original and physically resampled capture`},chroma:{type:j,range:[0,1],step:.01,default:.65,desc:`Visibility of RGB emitter or CMYK screen separation`},opticalBlur:{type:j,range:[0,1],step:.01,default:.2,desc:`Capture-aperture averaging before lattice sampling`},drift:{type:j,rate:!0,range:[0,4],step:.05,default:.25,desc:`Animated subpixel motion of the sampling lattice`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:12,desc:`Preview frame rate`},animate:{type:ct,label:`Animate`,toggle:!0,desc:`Preview sampling-lattice motion at the selected frame rate`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)}}},n7={pattern:t7.pattern.default,cellSize:t7.cellSize.default,sourcePitch:t7.sourcePitch.default,angle:t7.angle.default,strength:t7.strength.default,chroma:t7.chroma.default,opticalBlur:t7.opticalBlur.default,drift:t7.drift.default,animSpeed:t7.animSpeed.default},r7=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_cellSize;
uniform float u_sourcePitch;
uniform float u_angle;
uniform float u_strength;
uniform float u_chroma;
uniform float u_opticalBlur;
uniform float u_phase;
uniform int u_pattern;

vec2 rotate2(vec2 p, float angle) {
  float c = cos(angle), s = sin(angle);
  return mat2(c, -s, s, c) * p;
}

vec2 uvAt(vec2 p) {
  vec2 q = clamp(p, vec2(0.5), u_res - vec2(0.5));
  return vec2(q.x / u_res.x, 1.0 - q.y / u_res.y);
}

vec4 sampleBilinear(vec2 p) {
  vec2 q = clamp(p - vec2(0.5), vec2(0.0), u_res - vec2(1.0));
  vec2 p0 = floor(q);
  vec2 f = q - p0;
  vec4 a = texture(u_source, uvAt(p0 + vec2(0.5)));
  vec4 b = texture(u_source, uvAt(p0 + vec2(1.5, 0.5)));
  vec4 c = texture(u_source, uvAt(p0 + vec2(0.5, 1.5)));
  vec4 d = texture(u_source, uvAt(p0 + vec2(1.5)));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float halftoneDot(vec2 p, float angle, float coverage) {
  if (coverage <= 0.0) return 0.0;
  vec2 local = fract(rotate2(p, angle) / max(u_sourcePitch, 1.0)) - 0.5;
  float radius = sqrt(clamp(coverage, 0.0, 1.0) * 0.5);
  float antialias = max(fwidth(length(local)), 0.015);
  return 1.0 - smoothstep(radius - antialias, radius + antialias, length(local));
}

vec3 displayEmitter(vec2 p, vec3 source) {
  vec2 local = fract(p / max(u_sourcePitch, 1.0));
  float stripe = floor(local.x * 3.0);
  float aperture = step(0.06, local.y) * step(local.y, 0.94)
    * step(0.08, fract(local.x * 3.0)) * step(fract(local.x * 3.0), 0.92);
  vec3 mask = stripe < 1.0 ? vec3(3.0, 0.0, 0.0)
    : stripe < 2.0 ? vec3(0.0, 3.0, 0.0)
    : vec3(0.0, 0.0, 3.0);
  vec3 emitted = source * mask * aperture;
  return mix(source, emitted, u_chroma);
}

vec3 processPrint(vec2 p, vec3 source) {
  float k = min(min(1.0 - source.r, 1.0 - source.g), 1.0 - source.b) * 0.7;
  float denom = max(1.0 - k, 1e-4);
  float c = clamp((1.0 - source.r - k) / denom, 0.0, 1.0);
  float m = clamp((1.0 - source.g - k) / denom, 0.0, 1.0);
  float y = clamp((1.0 - source.b - k) / denom, 0.0, 1.0);
  float dc = halftoneDot(p, radians(15.0), c);
  float dm = halftoneDot(p, radians(75.0), m);
  float dy = halftoneDot(p, radians(0.0), y);
  float dk = halftoneDot(p, radians(45.0), k);
  vec3 paper = vec3(0.96, 0.94, 0.88);
  vec3 colored = paper;
  colored *= mix(vec3(1.0), vec3(0.06, 0.62, 0.72), dc);
  colored *= mix(vec3(1.0), vec3(0.76, 0.10, 0.48), dm);
  colored *= mix(vec3(1.0), vec3(0.94, 0.80, 0.08), dy);
  colored *= mix(vec3(1.0), vec3(0.04), dk);
  float grayCoverage = dot(vec4(dc, dm, dy, dk), vec4(0.22, 0.28, 0.12, 0.38));
  vec3 neutral = mix(paper, vec3(0.04), clamp(grayCoverage, 0.0, 1.0));
  return mix(neutral, colored, u_chroma);
}

vec3 latticeSignal(vec2 p) {
  vec3 source = sampleBilinear(p).rgb;
  if (u_pattern == 1) return displayEmitter(p, source);
  if (u_pattern == 2) return processPrint(p, source);
  return source;
}

vec3 capturedSignal(vec2 p) {
  float radius = u_opticalBlur * u_cellSize * 0.35;
  vec3 center = latticeSignal(p);
  vec3 cross = latticeSignal(p + vec2(radius, 0.0))
    + latticeSignal(p - vec2(radius, 0.0))
    + latticeSignal(p + vec2(0.0, radius))
    + latticeSignal(p - vec2(0.0, radius));
  return mix(center, cross * 0.25, u_opticalBlur);
}

void main() {
  vec2 pixel = vec2(v_uv.x * u_res.x, (1.0 - v_uv.y) * u_res.y);
  vec2 center = u_res * 0.5;
  vec2 phase = vec2(u_phase, u_phase * 0.6180339);
  vec2 grid = rotate2(pixel - center, u_angle) + phase;
  vec2 snappedGrid = (floor(grid / u_cellSize) + 0.5) * u_cellSize - phase;
  vec2 snapped = rotate2(snappedGrid, -u_angle) + center;
  vec4 original = sampleBilinear(pixel);
  vec3 sampled = capturedSignal(snapped);
  fragColor = vec4(clamp(mix(original.rgb, sampled, u_strength), 0.0, 1.0), original.a);
}
`,i7=null,a7={SENSOR:0,SCREEN:1,PRINT:2},o7=H({name:`Moiré / Aliasing`,func:(e,t=n7)=>{let n={...n7,...t},r=e.width,i=e.height,o=F();if(!o)return E(r,i);let{gl:s,canvas:c}=o,l=(e=>i7||=a(e,r7,[`u_source`,`u_res`,`u_cellSize`,`u_sourcePitch`,`u_angle`,`u_strength`,`u_chroma`,`u_opticalBlur`,`u_phase`,`u_pattern`]))(s),d=P(s);G(c,r,i);let f=W(s,`moireAliasing:source`,r,i);U(s,f,e),u(s,null,r,i,l,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,f.tex),s.uniform1i(l.uniforms.u_source,0),s.uniform2f(l.uniforms.u_res,r,i),s.uniform1f(l.uniforms.u_cellSize,Number(n.cellSize)),s.uniform1f(l.uniforms.u_sourcePitch,Number(n.sourcePitch)),s.uniform1f(l.uniforms.u_angle,Number(n.angle)*Math.PI/180),s.uniform1f(l.uniforms.u_strength,Number(n.strength)),s.uniform1f(l.uniforms.u_chroma,Number(n.chroma)),s.uniform1f(l.uniforms.u_opticalBlur,Number(n.opticalBlur)),s.uniform1f(l.uniforms.u_phase,Number(n._frameIndex??0)*Number(n.drift)),s.uniform1i(l.uniforms.u_pattern,a7[String(n.pattern)]??0)},d);let p=B(c,r,i);return p?(K(`Moiré / Aliasing`,`WebGL2`,`${n.pattern} cell=${n.cellSize}`),p):E(r,i)},optionTypes:t7,options:n7,defaults:n7,description:`Lattice-derived capture aliasing from rotated scene sampling, RGB display emitters, or conventional CMYK print screens`,temporal:!0,requiresGL:!0}),s7=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform int u_laser;
uniform float u_grain;
uniform float u_coherence;
uniform int u_diversity;
uniform float u_scanPitch;
uniform float u_scanStrength;
uniform float u_bloom;
uniform float u_time;

float hash(float n) { return fract(sin(n) * 43758.5453123); }

vec3 srgbToLinear(vec3 c) {
  bvec3 cutoff = lessThanEqual(c, vec3(0.04045));
  vec3 low = c / 12.92;
  vec3 high = pow((c + 0.055) / 1.055, vec3(2.4));
  return mix(high, low, cutoff);
}

vec3 linearToSrgb(vec3 c) {
  c = max(c, vec3(0.0));
  bvec3 cutoff = lessThanEqual(c, vec3(0.0031308));
  vec3 low = c * 12.92;
  vec3 high = 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055;
  return mix(high, low, cutoff);
}

float coherentIntensity(vec2 p, float seed) {
  vec2 amplitude = vec2(0.0);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float angle = 6.2831853 * hash(seed * 17.13 + fi * 9.71);
    vec2 direction = vec2(cos(angle), sin(angle));
    float frequency = mix(0.45, 1.45, hash(seed * 5.91 + fi * 3.17));
    float phase = dot(p, direction) * frequency
      + hash(seed * 31.7 + fi * 11.9) * 6.2831853
      + u_time * (hash(seed * 7.3 + fi * 5.3) - 0.5) * 40.0;
    amplitude += vec2(cos(phase), sin(phase));
  }
  return dot(amplitude, amplitude) / 6.0;
}

float averagedSpeckle(vec2 p, float channelSeed) {
  float intensity = 0.0;
  for (int mode = 0; mode < 8; mode++) {
    if (mode >= u_diversity) break;
    // Only the phases move: a seed that changes would draw another pattern in each frame.
    float seed = channelSeed + float(mode) * 19.37;
    intensity += coherentIntensity(p + vec2(hash(seed), hash(seed + 2.0)) * 8.0, seed);
  }
  return intensity / float(max(u_diversity, 1));
}

void main() {
  vec2 texel = 1.0 / max(u_res, vec2(1.0));
  vec4 sourceSample = texture(u_source, v_uv);
  vec3 source = srgbToLinear(sourceSample.rgb);
  vec3 soft = source * 0.42;
  soft += srgbToLinear(texture(u_source, v_uv + vec2(texel.x * 2.0, 0.0)).rgb) * 0.145;
  soft += srgbToLinear(texture(u_source, v_uv - vec2(texel.x * 2.0, 0.0)).rgb) * 0.145;
  soft += srgbToLinear(texture(u_source, v_uv + vec2(0.0, texel.y * 2.0)).rgb) * 0.145;
  soft += srgbToLinear(texture(u_source, v_uv - vec2(0.0, texel.y * 2.0)).rgb) * 0.145;
  vec3 projected = mix(source, max(source, soft), u_bloom);

  float luma = dot(projected, vec3(0.2126, 0.7152, 0.0722));
  if (u_laser == 1) projected = vec3(luma, luma * 0.055, luma * 0.018);
  else if (u_laser == 2) projected = vec3(luma * 0.035, luma, luma * 0.09);
  else if (u_laser == 3) projected = vec3(luma * 0.025, luma * 0.11, luma);

  vec2 pixel = vec2(v_uv.x * u_res.x, (1.0 - v_uv.y) * u_res.y);
  vec2 speckleCoord = pixel / max(u_grain, 0.5);
  vec3 intensity = vec3(
    averagedSpeckle(speckleCoord, 3.1),
    averagedSpeckle(speckleCoord * 1.013, 11.7),
    averagedSpeckle(speckleCoord * 1.027, 23.9)
  );
  intensity = clamp(intensity, vec3(0.0), vec3(4.0));
  vec3 granular = projected * mix(vec3(1.0), intensity, u_coherence);
  float scan = sin(pixel.y / max(u_scanPitch, 1.0) * 6.2831853 + u_time * 2.0);
  granular *= 1.0 + scan * clamp(u_scanStrength, 0.0, 1.0) * 0.18;
  fragColor = vec4(clamp(linearToSrgb(granular), 0.0, 1.0), sourceSample.a);
}`,c7={laser:{type:e,options:[{name:`RGB laser`,value:`RGB`},{name:`638 nm red`,value:`RED`},{name:`520 nm green`,value:`GREEN`},{name:`450 nm blue`,value:`BLUE`}],default:`RGB`,desc:`Laser-primary configuration used to project the source`},grain:{type:j,range:[.5,16],step:.5,default:4.5,desc:`Apparent coherent speckle grain diameter in pixels`},coherence:{type:j,range:[0,1],step:.01,default:.46,desc:`Single-pattern speckle contrast mixed into the projected irradiance`},diversity:{type:j,range:[1,8],step:1,default:4,desc:`Independent equal-power patterns averaged so contrast falls approximately as 1/√M`},scanPitch:{type:j,range:[1,24],step:1,default:7,desc:`Spacing of the projector scan and pulse-width modulation structure`},scanStrength:{type:j,range:[0,1],step:.01,default:.18,desc:`Visibility of scan and pulse-width modulation bands`},bloom:{type:j,range:[0,1],step:.01,default:.28,desc:`Optical flare around bright projected detail`},motion:{type:j,rate:!0,range:[0,2],step:.02,default:.32,desc:`Rate at which changing diffuser phases animate the speckle`}},l7={laser:c7.laser.default,grain:c7.grain.default,coherence:c7.coherence.default,diversity:c7.diversity.default,scanPitch:c7.scanPitch.default,scanStrength:c7.scanStrength.default,bloom:c7.bloom.default,motion:c7.motion.default},u7={RGB:0,RED:1,GREEN:2,BLUE:3},d7=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},f7=H({name:`Laser Speckle Projector`,func:(e,t=l7)=>{let n=e.width,r=e.height,i=d7(t.grain,l7.grain,.5,16),a=d7(t.coherence,l7.coherence,0,1),o=Math.round(d7(t.diversity,l7.diversity,1,8)),s=d7(t.scanPitch,l7.scanPitch,1,24),c=d7(t.scanStrength,l7.scanStrength,0,1),l=d7(t.bloom,l7.bloom,0,1),u=d7(t.motion,l7.motion,0,2),d=d7(t._frameIndex,0,0,2**53-1),f=ut({source:e,width:n,height:r,key:`laserSpeckleProjector`,fragmentShader:s7,uniformNames:[`u_laser`,`u_grain`,`u_coherence`,`u_diversity`,`u_scanPitch`,`u_scanStrength`,`u_bloom`,`u_time`],setUniforms:(e,n)=>{e.uniform1i(n.u_laser,u7[String(t.laser)]??0),e.uniform1f(n.u_grain,i),e.uniform1f(n.u_coherence,a),e.uniform1i(n.u_diversity,o),e.uniform1f(n.u_scanPitch,s),e.uniform1f(n.u_scanStrength,c),e.uniform1f(n.u_bloom,l),e.uniform1f(n.u_time,d*u*.04)}});return f?(K(`Laser Speckle Projector`,`WebGL2`,`${t.laser} M=${o}`),f):e},optionTypes:c7,options:l7,defaults:l7,description:`Linear-light laser-projector irradiance with coherent speckle, independent-pattern diversity, scan structure, and optical bloom`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0}),p7=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform sampler2D u_shape;
uniform float u_hasShape;
uniform float u_depth;
uniform float u_viewAngle;
uniform float u_viewTilt;
uniform float u_lightAngle;
uniform float u_specular;
uniform float u_shadow;
uniform float u_steps;

float heightAt(vec2 uv) {
  if (u_hasShape > 0.5) return texture(u_shape, clamp(uv, 0.0, 1.0)).r;
  vec3 c = texture(u_source, clamp(uv, 0.0, 1.0)).rgb;
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}

void main() {
  float a = radians(u_viewAngle);
  vec2 viewDir = vec2(cos(a), sin(a));
  float layers = clamp(u_steps, 8.0, 64.0);
  vec2 shift = viewDir * u_depth * (0.15 + u_viewTilt * 0.35) / max(u_res, vec2(1.0));
  vec2 uv = v_uv + shift * 0.5;
  vec2 delta = shift / layers;
  float layer = 1.0;
  float layerStep = 1.0 / layers;
  vec2 hitUv = uv;
  for (int i = 0; i < 64; i++) {
    if (float(i) >= layers) break;
    float h = heightAt(uv);
    hitUv = uv;
    if (layer <= h) break;
    uv -= delta;
    layer -= layerStep;
  }

  vec2 px = 1.0 / max(u_res, vec2(1.0));
  float hL = heightAt(hitUv - vec2(px.x, 0.0));
  float hR = heightAt(hitUv + vec2(px.x, 0.0));
  float hD = heightAt(hitUv - vec2(0.0, px.y));
  float hU = heightAt(hitUv + vec2(0.0, px.y));
  vec3 n = normalize(vec3((hL - hR) * u_depth, (hD - hU) * u_depth, 1.0));
  float la = radians(u_lightAngle);
  vec3 light = normalize(vec3(cos(la), sin(la), 0.75));
  float diffuse = max(dot(n, light), 0.0);
  float spec = pow(max(dot(reflect(-light, n), vec3(0.0, 0.0, 1.0)), 0.0), 24.0) * u_specular;

  float occlusion = 0.0;
  vec2 lightStep = light.xy * px * max(1.0, u_depth * 0.35);
  float rayHeight = heightAt(hitUv);
  vec2 shadowUv = hitUv;
  for (int i = 1; i <= 16; i++) {
    shadowUv += lightStep;
    rayHeight += light.z * 0.025;
    if (heightAt(shadowUv) > rayHeight) { occlusion = 1.0; break; }
  }

  vec4 src = texture(u_source, clamp(hitUv, 0.0, 1.0));
  float shade = (0.28 + diffuse * 0.92) * mix(1.0, 0.45, occlusion * u_shadow);
  vec3 rgb = clamp(src.rgb * shade + spec, 0.0, 1.0);
  fragColor = vec4(rgb, src.a);
}`,m7={surface:t,depth:{type:j,range:[1,80],step:1,default:28,desc:`Luminance height and parallax depth in pixels`},viewAngle:{type:j,range:[0,360],step:1,default:225,desc:`Direction from which the height field is viewed`},viewTilt:{type:j,range:[0,1],step:.05,default:.65,desc:`Grazing angle of the virtual camera`},lightAngle:{type:j,range:[0,360],step:1,default:135,desc:`Direction of the surface light`},specular:{type:j,range:[0,2],step:.05,default:.4,desc:`Glossy highlight strength`},shadow:{type:j,range:[0,1],step:.05,default:.65,desc:`Self-shadow strength`},steps:{type:j,range:[8,64],step:4,default:40,desc:`Ray-march steps; more resolves finer relief`},palette:{type:q,default:w,desc:`Optional output palette quantization`}},h7={surface:t.default,depth:m7.depth.default,viewAngle:m7.viewAngle.default,viewTilt:m7.viewTilt.default,lightAngle:m7.lightAngle.default,specular:m7.specular.default,shadow:m7.shadow.default,steps:m7.steps.default,palette:{...m7.palette.default,options:{levels:256}}},g7=H({name:`Heightfield Raymarch`,func:(e,t=h7)=>{let n=e.width,r=e.height,i=ut({source:e,width:n,height:r,key:`heightfieldRaymarch`,fragmentShader:p7,shape:t.surface===A.SHAPE,smooth:!0,uniformNames:[`u_depth`,`u_viewAngle`,`u_viewTilt`,`u_lightAngle`,`u_specular`,`u_shadow`,`u_steps`],setUniforms:(e,n)=>{e.uniform1f(n.u_depth,t.depth),e.uniform1f(n.u_viewAngle,t.viewAngle),e.uniform1f(n.u_viewTilt,t.viewTilt),e.uniform1f(n.u_lightAngle,t.lightAngle),e.uniform1f(n.u_specular,t.specular),e.uniform1f(n.u_shadow,t.shadow),e.uniform1f(n.u_steps,t.steps)}});if(!i)return e;let a=Y(t.palette);return K(`Heightfield Raymarch`,`WebGL2`,`${t.steps} steps${a?``:`+palettePass`}`),a?i:d(i,n,r,t.palette)??i},optionTypes:m7,options:h7,defaults:h7,description:`Ray-march image luminance as a deep, self-shadowing 2.5D relief`,requiresGL:!0}),_7={DOCK:`DOCK`,LENS:`LENS`,TILES:`TILES`,IMAGE:`IMAGE`},e9={[_7.DOCK]:0,[_7.LENS]:1,[_7.TILES]:2,[_7.IMAGE]:3},t9=4,n9=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_sourceRes;
void main() {
  float sum = 0.0;
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) {
    vec2 offset = (vec2(float(x), float(y)) - 1.5) / u_sourceRes;
    vec4 c = texture(u_source, clamp(v_uv + offset, 0.0, 1.0));
    sum += dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)) * c.a;
  }
  fragColor = vec4(sum / 16.0, 0.0, 0.0, 1.0);
}`,r9=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_field;
uniform vec2 u_step;
uniform float u_sigma;
void main() {
  float sum = 0.0, weights = 0.0;
  for (int i = -24; i <= 24; i++) {
    float w = exp(-float(i * i) / (2.0 * u_sigma * u_sigma));
    sum += texture(u_field, clamp(v_uv + u_step * float(i), 0.0, 1.0)).r * w;
    weights += w;
  }
  fragColor = vec4(sum / weights, 0.0, 0.0, 1.0);
}`,i9=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_field;
uniform vec2 u_res;
uniform int u_shape;
uniform float u_size;
uniform vec2 u_center;
uniform float u_level;
uniform float u_bezel;
uniform float u_refraction;
uniform float u_frost;
uniform float u_fringe;
uniform float u_shine;
uniform float u_tint;

float roundedBox(vec2 p, vec2 halfSize, float r) {
  vec2 q = abs(p) - halfSize + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
// Joins two shapes with a neck, as drops do when they touch.
float merge(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

// Signed distance to the glass edge in pixels, negative inside.
float glass(vec2 px) {
  float unit = min(u_res.x, u_res.y);
  vec2 p = px - u_center * u_res;
  if (u_shape == 0) {
    float r = unit * u_size * 0.2;
    float bar = roundedBox(p + vec2(r * 1.25, 0.0), vec2(r * 2.9, r), r);
    float drop = length(p - vec2(r * 3.1, 0.0)) - r;
    return merge(bar, drop, r * 1.7);
  }
  if (u_shape == 1) {
    float r = unit * u_size * 0.5;
    return roundedBox(p, vec2(r), r * 0.62);
  }
  if (u_shape == 2) {
    float cell = max(12.0, unit * u_size * 0.5);
    vec2 q = mod(p + cell * 0.5, cell) - cell * 0.5;
    return roundedBox(q, vec2(cell * 0.46), cell * 0.17);
  }
  // Brightness rises across the edge, so dividing by its slope gives pixels.
  vec2 uv = px / u_res;
  float value = texture(u_field, uv).r;
  vec2 e = ${t9}.0 / u_res;
  vec2 slope = vec2(
    texture(u_field, uv + vec2(e.x, 0.0)).r - texture(u_field, uv - vec2(e.x, 0.0)).r,
    texture(u_field, uv + vec2(0.0, e.y)).r - texture(u_field, uv - vec2(0.0, e.y)).r
  ) / 8.0;
  // The floor keeps gentle peaks from creasing.
  float floorSlope = 1.6 / unit;
  return (u_level - value) / sqrt(dot(slope, slope) + floorSlope * floorSlope);
}

// Height of the glass, 0 at the edge and 1 once past the bezel. The curve is a
// squircle: steep at the rim and flat across the middle.
float height(vec2 px, float bezel) {
  float t = 1.0 - clamp(-glass(px) / bezel, 0.0, 1.0);
  return pow(max(1.0 - t * t * t * t, 0.0), 0.25);
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

vec4 behind(vec2 px) {
  vec2 mirrored = u_res - abs(mod(px, 2.0 * u_res) - u_res);
  vec4 color = texture(u_source, clamp(mirrored / u_res, 0.0, 1.0));
  // Weighted by alpha, so see-through pixels do not add their black.
  return vec4(color.rgb * color.a, color.a);
}
// The colour of a weighted sample, or the pixel's own where there is nothing.
vec3 colorOf(vec4 weighted, vec4 own) {
  // How much is there, next to what this pixel has: an even haze is still a picture.
  float there = weighted.a / max(own.a, 0.01);
  return mix(own.rgb, weighted.rgb / max(weighted.a, 0.01), smoothstep(0.05, 0.6, there));
}
vec4 frosted(vec2 px, float radius) {
  if (radius < 0.5) return behind(px);
  vec4 sum = vec4(0.0);
  float turn = hash(px) * 6.2832;
  for (int i = 0; i < 16; i++) {
    float a = float(i) * 2.39996 + turn;
    sum += behind(px + vec2(cos(a), sin(a)) * radius * sqrt((float(i) + 0.5) / 16.0));
  }
  return sum / 16.0;
}

void main() {
  vec2 px = v_uv * u_res;
  vec4 plain = texture(u_source, v_uv);
  float unit = min(u_res.x, u_res.y);
  float bezel = max(2.0, u_bezel * unit * 0.1);
  float d = glass(px);
  float inside = clamp(0.5 - d, 0.0, 1.0);

  // A soft shadow lifts the glass off the image.
  float shadowDistance = glass(px + vec2(0.0, unit * 0.012));
  float shadow = 0.28 * exp(-max(shadowDistance, 0.0) / (unit * 0.02));
  vec3 outside = plain.rgb * (1.0 - shadow * u_shine);

  vec3 rgb = outside;
  if (inside > 0.0) {
    vec2 e = vec2(max(1.0, bezel * 0.04), 0.0);
    vec2 slope = vec2(
      height(px + e.xy, bezel) - height(px - e.xy, bezel),
      height(px + e.yx, bezel) - height(px - e.yx, bezel)
    ) / (2.0 * e.x) * bezel;
    vec3 normal = normalize(vec3(-slope, 1.0));
    vec3 ray = refract(vec3(0.0, 0.0, -1.0), normal, 1.0 / 1.5);
    float depth = height(px, bezel);
    // Travel through the glass to the image, which sits one bezel behind it.
    vec2 bend = ray.xy / max(0.2, -ray.z) * (depth + 0.6) * bezel * u_refraction;
    float blur = u_frost * unit * 0.03;
    vec3 seen;
    if (u_fringe > 0.0) {
      float spread = u_fringe * 0.16;
      seen = vec3(
        colorOf(frosted(px + bend * (1.0 - spread), blur), plain).r,
        colorOf(frosted(px + bend, blur), plain).g,
        colorOf(frosted(px + bend * (1.0 + spread), blur), plain).b
      );
    } else {
      seen = colorOf(frosted(px + bend, blur), plain);
    }

    // Vibrancy: livelier colour, then a tint that keeps the glass readable.
    float light = dot(seen, vec3(0.2126, 0.7152, 0.0722));
    seen = mix(vec3(light), seen, 1.0 + 0.25 * u_tint);
    seen = mix(seen, vec3(1.0), u_tint * 0.22);

    // The rim catches light on the side facing it and, more faintly, opposite.
    float rim = exp(-max(-d, 0.0) / max(1.0, bezel * 0.1));
    vec2 facing = length(slope) > 1e-4 ? -slope / length(slope) : vec2(0.0);
    float lit = dot(facing, normalize(vec2(-0.55, 0.84)));
    float edge = rim * (0.18 + 0.9 * pow(max(lit, 0.0), 2.0) + 0.5 * pow(max(-lit, 0.0), 2.0));
    vec3 glow = mix(vec3(1.0), colorOf(frosted(px + facing * bezel * 2.0, bezel), plain), 0.35);
    seen += glow * edge * u_shine;
    seen += u_shine * 0.07 * smoothstep(-0.4, 1.0, lit) * (1.0 - depth);
    rgb = mix(outside, clamp(seen, 0.0, 1.0), inside);
  }
  fragColor = vec4(rgb, plain.a);
}`,a9={shape:{type:e,options:[{name:`Dock`,value:_7.DOCK,desc:`A pill and a drop that flow into each other.`},{name:`Lens`,value:_7.LENS,desc:`One rounded square.`},{name:`Tiles`,value:_7.TILES,desc:`Rounded squares across the whole image.`},{name:`From image`,value:_7.IMAGE,desc:`Bright areas swell into drops of glass.`}],default:_7.DOCK,desc:`The outline of the glass`},size:{type:j,range:[.1,1.5],step:.05,default:.75,desc:`Size of the glass`,visibleWhen:e=>e.shape!==_7.IMAGE},x:{type:j,range:[0,1],step:.01,default:.5,desc:`Position from left to right`,visibleWhen:e=>e.shape!==_7.IMAGE},y:{type:j,range:[0,1],step:.01,default:.5,desc:`Position from top to bottom`,visibleWhen:e=>e.shape!==_7.IMAGE},level:{type:j,range:[.05,.95],step:.01,default:.5,desc:`How bright an area must be to turn into glass`,visibleWhen:e=>e.shape===_7.IMAGE},smoothness:{type:j,range:[.1,1],step:.05,default:.4,desc:`Higher rounds the image into fewer, larger drops`,visibleWhen:e=>e.shape===_7.IMAGE},bezel:{type:j,range:[.1,2],step:.05,default:.7,desc:`Width of the curved rim, where the image bends most`},refraction:{type:j,range:[0,3],step:.05,default:1.2,desc:`How far the glass bends what is behind it`},frost:{type:j,range:[0,1],step:.05,default:.1,desc:`Blurs what is seen through the glass`},fringe:{type:j,range:[0,1],step:.05,default:.35,desc:`Rainbow edges where red and blue bend apart`},shine:{type:j,range:[0,2],step:.05,default:1,desc:`Strength of the bright rim and the shadow`},tint:{type:j,range:[0,1],step:.05,default:.3,desc:`Lightens the glass and enriches the colors in it`}},o9={shape:a9.shape.default,size:a9.size.default,x:a9.x.default,y:a9.y.default,level:a9.level.default,smoothness:a9.smoothness.default,bezel:a9.bezel.default,refraction:a9.refraction.default,frost:a9.frost.default,fringe:a9.fringe.default,shine:a9.shine.default,tint:a9.tint.default},s9=null,c9=H({name:`Liquid Glass`,func:(e,t=o9)=>{let n={...o9,...t},r=F();if(!r)return e;let{gl:i,canvas:o}=r,{width:s,height:c}=e,l=(e=>s9??={field:a(e,n9,[`u_source`,`u_sourceRes`]),blur:a(e,r9,[`u_field`,`u_step`,`u_sigma`]),glass:a(e,i9,[`u_source`,`u_field`,`u_res`,`u_shape`,`u_size`,`u_center`,`u_level`,`u_bezel`,`u_refraction`,`u_frost`,`u_fringe`,`u_shine`,`u_tint`])})(i),d=P(i);G(o,s,c);let f=W(i,`liquidGlass:source`,s,c);U(i,f,e);let p=e=>{i.bindTexture(i.TEXTURE_2D,e),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR)};p(f.tex);let m=f;if(n.shape===_7.IMAGE){let e=Math.max(1,Math.ceil(s/t9)),t=Math.max(1,Math.ceil(c/t9)),r=n=>h(i,`liquidGlass:${n}`,e,t)??W(i,`liquidGlass:${n}8`,e,t),[a,o]=[r(`fieldA`),r(`fieldB`)];p(a.tex),p(o.tex),i.activeTexture(i.TEXTURE0),u(i,a,e,t,l.field,()=>{i.bindTexture(i.TEXTURE_2D,f.tex),i.uniform1i(l.field.uniforms.u_source,0),i.uniform2f(l.field.uniforms.u_sourceRes,s,c)},d);let g=Math.max(.6,n.smoothness*Math.min(e,t)*.07),_=Math.max(1,g/8);for(let[n,r,s,c]of[[a,o,1,0],[o,a,0,1]])u(i,r,e,t,l.blur,()=>{i.bindTexture(i.TEXTURE_2D,n.tex),i.uniform1i(l.blur.uniforms.u_field,0),i.uniform2f(l.blur.uniforms.u_step,s*_/e,c*_/t),i.uniform1f(l.blur.uniforms.u_sigma,g/_)},d);m=a}u(i,null,s,c,l.glass,()=>{let e=l.glass.uniforms;i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,f.tex),i.uniform1i(e.u_source,0),i.activeTexture(i.TEXTURE1),i.bindTexture(i.TEXTURE_2D,m.tex),i.uniform1i(e.u_field,1),i.uniform2f(e.u_res,s,c),i.uniform1i(e.u_shape,e9[n.shape]??0),i.uniform1f(e.u_size,n.size),i.uniform2f(e.u_center,n.x,1-n.y),i.uniform1f(e.u_level,n.level),i.uniform1f(e.u_bezel,n.bezel),i.uniform1f(e.u_refraction,n.refraction),i.uniform1f(e.u_frost,n.frost),i.uniform1f(e.u_fringe,n.fringe),i.uniform1f(e.u_shine,n.shine),i.uniform1f(e.u_tint,n.tint)},d);let g=B(o,s,c);return g?(K(`Liquid Glass`,`WebGL2`,n.shape),g):e},optionTypes:a9,options:o9,defaults:o9,description:`Clear glass that bends, magnifies and tints the image behind it`,requiresGL:!0}),l9=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_thickness;
uniform float u_ior;
uniform float u_roughness;
uniform float u_dispersion;
uniform float u_dropletScale;
uniform float u_sourceInfluence;
uniform float u_time;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float dropletField(vec2 uv) {
  vec2 grid = uv * u_dropletScale;
  vec2 id = floor(grid);
  vec2 f = fract(grid) - 0.5;
  vec2 center = vec2(hash(id), hash(id + 17.3)) * 0.55 - 0.275;
  center.y += sin(u_time * 0.7 + hash(id) * 6.283) * 0.08;
  float radius = mix(0.13, 0.38, hash(id + 9.1));
  float d = length(f - center) / radius;
  return max(0.0, 1.0 - d * d);
}
float surface(vec2 uv) {
  vec3 c = texture(u_source, clamp(uv, 0.0, 1.0)).rgb;
  float imageHeight = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return mix(dropletField(uv), imageHeight, u_sourceInfluence);
}

void main() {
  vec2 px = 1.0 / max(u_res, vec2(1.0));
  float l = surface(v_uv - vec2(px.x, 0.0));
  float r = surface(v_uv + vec2(px.x, 0.0));
  float d = surface(v_uv - vec2(0.0, px.y));
  float u = surface(v_uv + vec2(0.0, px.y));
  vec3 normal = normalize(vec3((l - r) * u_thickness, (d - u) * u_thickness, 1.0));
  vec3 eye = vec3(0.0, 0.0, 1.0);
  vec3 ray = refract(-eye, normal, 1.0 / max(1.001, u_ior));

  vec2 marchUv = v_uv;
  float remaining = u_thickness / max(u_res.x, u_res.y);
  for (int i = 0; i < 32; i++) {
    float stepSize = remaining / 32.0;
    marchUv += ray.xy * stepSize;
    remaining -= stepSize;
    if (remaining <= 0.0001) break;
  }
  float jitter = (hash(floor(v_uv * u_res) + floor(u_time * 13.0)) - 0.5) * u_roughness;
  vec2 rough = vec2(jitter, -jitter) * px * 3.0;
  vec2 chroma = normal.xy * u_dispersion * px * u_thickness;
  float cr = texture(u_source, clamp(marchUv + rough + chroma, 0.0, 1.0)).r;
  float cg = texture(u_source, clamp(marchUv + rough, 0.0, 1.0)).g;
  float cb = texture(u_source, clamp(marchUv + rough - chroma, 0.0, 1.0)).b;
  float fresnel = pow(1.0 - max(dot(normal, eye), 0.0), 3.0);
  float highlight = pow(max(dot(reflect(normalize(vec3(-0.4, 0.5, -1.0)), normal), eye), 0.0), 32.0);
  vec3 rgb = vec3(cr, cg, cb) + fresnel * vec3(0.18, 0.24, 0.32) + highlight * (1.0 - u_roughness);
  fragColor = vec4(clamp(rgb, 0.0, 1.0), texture(u_source, v_uv).a);
}`,u9={thickness:{type:j,range:[1,80],step:1,default:28,desc:`Glass thickness and refraction travel distance`},ior:{type:j,range:[1.01,2.5],step:.01,default:1.45,desc:`Index of refraction`},roughness:{type:j,range:[0,1],step:.05,default:.12,desc:`Micro-surface blur and highlight breakup`},dispersion:{type:j,range:[0,3],step:.05,default:.55,desc:`Prismatic separation of red, green, and blue rays`},dropletScale:{type:j,range:[2,40],step:1,default:12,desc:`Scale of the procedural droplet surface`},sourceInfluence:{type:j,range:[0,1],step:.05,default:.35,desc:`How much source luminance shapes the glass`},animateSpeed:{type:j,rate:!0,range:[0,3],step:.05,default:.35,desc:`Droplet motion speed`},palette:{type:q,default:w,desc:`Optional output palette quantization`}},d9={thickness:u9.thickness.default,ior:u9.ior.default,roughness:u9.roughness.default,dispersion:u9.dispersion.default,dropletScale:u9.dropletScale.default,sourceInfluence:u9.sourceInfluence.default,animateSpeed:u9.animateSpeed.default,palette:{...u9.palette.default,options:{levels:256}}},f9=H({name:`Glass Surface`,func:(e,t=d9)=>{let n=t,r=e.width,i=e.height,a=ut({source:e,width:r,height:i,key:`glassSurface`,fragmentShader:l9,smooth:!0,uniformNames:[`u_thickness`,`u_ior`,`u_roughness`,`u_dispersion`,`u_dropletScale`,`u_sourceInfluence`,`u_time`],setUniforms:(e,r)=>{e.uniform1f(r.u_thickness,t.thickness),e.uniform1f(r.u_ior,t.ior),e.uniform1f(r.u_roughness,t.roughness),e.uniform1f(r.u_dispersion,t.dispersion),e.uniform1f(r.u_dropletScale,t.dropletScale),e.uniform1f(r.u_sourceInfluence,t.sourceInfluence),e.uniform1f(r.u_time,(n._frameIndex??0)*t.animateSpeed*.05)}});if(!a)return e;let o=Y(t.palette);return K(`Glass Surface`,`WebGL2`,`ior=${t.ior}${o?``:`+palettePass`}`),o?a:d(a,r,i,t.palette)??a},optionTypes:u9,options:d9,defaults:d9,description:`Trace refracted rays through image-shaped animated glass and droplets`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0}),p9=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_radius;
uniform float u_relief;
uniform float u_twist;
uniform float u_glow;
uniform float u_steps;
uniform float u_time;
uniform vec3 u_lightColor;

float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec2 wallUv(vec3 p) {
  float angle = atan(p.y, p.x) / 6.283185 + 0.5 + p.z * u_twist * 0.03;
  // Mirrored, so that the picture meets itself without a seam.
  return abs(fract(vec2(angle, p.z * 0.04 + u_time * 0.015)) * 2.0 - 1.0);
}
float tunnelRadius(vec3 p) {
  float imageHeight = lum(texture(u_source, wallUv(p)).rgb);
  float strata = sin(p.z * 2.7 + atan(p.y, p.x) * 3.0) * 0.04;
  return u_radius + (imageHeight - 0.5) * u_relief + strata;
}

void main() {
  vec2 screen = v_uv * 2.0 - 1.0;
  screen.x *= u_res.x / max(u_res.y, 1.0);
  vec3 ro = vec3(sin(u_time * 0.17) * 0.08, cos(u_time * 0.13) * 0.08, u_time);
  vec3 rd = normalize(vec3(screen * 0.72, 1.0));
  float travel = 0.0;
  vec3 p = ro;
  bool hit = false;
  float before = 0.0;
  float maxSteps = clamp(u_steps, 24.0, 96.0);
  for (int i = 0; i < 96; i++) {
    if (float(i) >= maxSteps) break;
    p = ro + rd * travel;
    float d = tunnelRadius(p) - length(p.xy);
    if (d < 0.002) { hit = true; break; }
    before = travel;
    travel += max(0.008, d * 0.55);
    if (travel > 14.0) break;
  }
  if (!hit) {
    fragColor = vec4(vec3(0.005, 0.008, 0.015), 1.0);
    return;
  }
  // The last step may have gone through the rock; close in on its surface.
  float inside = travel;
  for (int i = 0; i < 5; i++) {
    travel = 0.5 * (before + inside);
    p = ro + rd * travel;
    if (tunnelRadius(p) - length(p.xy) < 0.0) inside = travel; else before = travel;
  }
  float e = 0.006;
  vec3 n = normalize(vec3(
    (tunnelRadius(p + vec3(e,0,0)) - length((p + vec3(e,0,0)).xy)) - (tunnelRadius(p - vec3(e,0,0)) - length((p - vec3(e,0,0)).xy)),
    (tunnelRadius(p + vec3(0,e,0)) - length((p + vec3(0,e,0)).xy)) - (tunnelRadius(p - vec3(0,e,0)) - length((p - vec3(0,e,0)).xy)),
    (tunnelRadius(p + vec3(0,0,e)) - length((p + vec3(0,0,e)).xy)) - (tunnelRadius(p - vec3(0,0,e)) - length((p - vec3(0,0,e)).xy))
  ));
  vec3 material = texture(u_source, wallUv(p)).rgb;
  vec3 lamp = ro + vec3(0.0, 0.0, 0.35);
  vec3 lightDir = normalize(lamp - p);
  float diffuse = 0.12 + 0.95 * max(dot(n, lightDir), 0.0);
  float mineral = pow(max(lum(material) - 0.55, 0.0) * 2.2, 2.0) * u_glow;
  float fog = exp(-travel * 0.08);
  vec3 rgb = material * diffuse * fog + (u_lightColor / 255.0) * (mineral + 0.08 / (0.2 + travel));
  fragColor = vec4(clamp(rgb, 0.0, 1.0), 1.0);
}`,m9={radius:{type:j,range:[.35,1.4],step:.05,default:.78,desc:`Base radius of the fly-through tunnel`},relief:{type:j,range:[0,1],step:.05,default:.42,desc:`How strongly source luminance carves the cavern wall`},twist:{type:j,range:[-4,4],step:.1,default:.8,desc:`Spiral twist applied along the tunnel`},glow:{type:j,range:[0,4],step:.1,default:1.3,desc:`Emission from bright mineral regions`},steps:{type:j,range:[24,96],step:8,default:72,desc:`Maximum wall-intersection steps`},speed:{type:j,rate:!0,range:[0,3],step:.05,default:.65,desc:`Forward flight speed`},lightColor:{type:z,default:[120,196,255],desc:`Explorer lamp and mineral glow color`},palette:{type:q,default:w,desc:`Optional output palette quantization`}},h9={radius:m9.radius.default,relief:m9.relief.default,twist:m9.twist.default,glow:m9.glow.default,steps:m9.steps.default,speed:m9.speed.default,lightColor:m9.lightColor.default,palette:{...m9.palette.default,options:{levels:256}}},g9=H({name:`Luminance Caverns`,func:(e,t=h9)=>{let n=t,r=e.width,i=e.height,a=ut({source:e,width:r,height:i,key:`luminanceCaverns`,fragmentShader:p9,smooth:!0,uniformNames:[`u_radius`,`u_relief`,`u_twist`,`u_glow`,`u_steps`,`u_time`,`u_lightColor`],setUniforms:(e,r)=>{e.uniform1f(r.u_radius,t.radius),e.uniform1f(r.u_relief,t.relief),e.uniform1f(r.u_twist,t.twist),e.uniform1f(r.u_glow,t.glow),e.uniform1f(r.u_steps,t.steps),e.uniform1f(r.u_time,(n._frameIndex??0)*t.speed*.035),e.uniform3f(r.u_lightColor,t.lightColor[0],t.lightColor[1],t.lightColor[2])}});if(!a)return e;let o=Y(t.palette);return K(`Luminance Caverns`,`WebGL2`,`${t.steps} steps${o?``:`+palettePass`}`),o?a:d(a,r,i,t.palette)??a},optionTypes:m9,options:h9,defaults:h9,description:`Fly through glowing cavern walls carved and colored by the source image`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0}),_9=`#version 300 es
precision highp float;
in vec2 v_uv;out vec4 fragColor;uniform sampler2D u_source;uniform vec2 u_res;uniform float u_depth;uniform float u_strata;
uniform float u_cracks;uniform float u_mineral;uniform float u_lightAngle;uniform vec3 u_stoneColor;uniform vec3 u_fossilColor;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float h(vec2 uv){vec3 c=texture(u_source,clamp(uv,0.0,1.0)).rgb;return dot(c,vec3(0.2126,0.7152,0.0722));}
void main(){vec2 px=1.0/max(u_res,vec2(1.0));float center=h(v_uv);vec2 grad=vec2(h(v_uv+vec2(px.x,0))-h(v_uv-vec2(px.x,0)),h(v_uv+vec2(0,px.y))-h(v_uv-vec2(0,px.y)));
  vec3 n=normalize(vec3(-grad*u_depth,1.0));float a=radians(u_lightAngle);vec3 light=normalize(vec3(cos(a),sin(a),0.75));float diffuse=0.3+0.85*max(dot(n,light),0.0);
  float bands=0.5+0.5*sin((v_uv.y+center*0.09+noise(v_uv*7.0)*0.025)*u_strata*6.28318);bands=smoothstep(0.2,0.8,bands);
  vec2 rock=v_uv*vec2(u_res.x/u_res.y,1.0)*u_cracks*6.0;rock+=(vec2(noise(rock*2.0),noise(rock*2.0+31.7))-0.5)*0.5;vec2 cell=floor(rock);vec2 f=fract(rock);float first=9.0,second=9.0;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y);vec2 point=o+vec2(hash(cell+o),hash(cell+o+19.7));float d=length(f-point);if(d<first){second=first;first=d;}else second=min(second,d);}
  float crack=1.0-smoothstep(0.015,0.06,second-first);float fossilEdge=1.0-smoothstep(0.0,0.02,length(grad));float imprint=smoothstep(0.18,0.78,center)*(0.55+fossilEdge*0.45);
  vec3 stone=(u_stoneColor/255.0)*mix(0.72,1.1,bands);vec3 fossil=(u_fossilColor/255.0)*(0.45+center*0.85);vec3 rgb=mix(stone,fossil,imprint);
  rgb*=diffuse;rgb=mix(rgb,vec3(0.05,0.035,0.025),crack);rgb+=vec3(0.18,0.42,0.52)*crack*u_mineral;fragColor=vec4(clamp(rgb,0.0,1.0),1.0);}`,eS={depth:{type:j,range:[.1,12],step:.1,default:4.5,desc:`Depth of the embedded luminance relief`},strata:{type:j,range:[2,40],step:1,default:14,desc:`Number and tightness of sediment layers`},cracks:{type:j,range:[.1,3],step:.1,default:1.2,desc:`Density of cellular stone fractures`},mineral:{type:j,range:[0,3],step:.05,default:.55,desc:`Blue mineral emission inside cracks`},lightAngle:{type:j,range:[0,360],step:1,default:135,desc:`Directional light across the fossil relief`},stoneColor:{type:z,default:[172,151,117],desc:`Sedimentary stone color`},fossilColor:{type:z,default:[92,70,48],desc:`Color of the embedded source impression`},palette:{type:q,default:w,desc:`Optional output palette quantization`}},tS={depth:eS.depth.default,strata:eS.strata.default,cracks:eS.cracks.default,mineral:eS.mineral.default,lightAngle:eS.lightAngle.default,stoneColor:eS.stoneColor.default,fossilColor:eS.fossilColor.default,palette:{...eS.palette.default,options:{levels:256}}},nS=H({name:`Image Fossil`,func:(e,t=tS)=>{let n=e.width,r=e.height,i=ut({source:e,width:n,height:r,key:`imageFossil`,fragmentShader:_9,smooth:!0,uniformNames:[`u_depth`,`u_strata`,`u_cracks`,`u_mineral`,`u_lightAngle`,`u_stoneColor`,`u_fossilColor`],setUniforms:(e,n)=>{e.uniform1f(n.u_depth,t.depth),e.uniform1f(n.u_strata,t.strata),e.uniform1f(n.u_cracks,t.cracks),e.uniform1f(n.u_mineral,t.mineral),e.uniform1f(n.u_lightAngle,t.lightAngle),e.uniform3f(n.u_stoneColor,t.stoneColor[0],t.stoneColor[1],t.stoneColor[2]),e.uniform3f(n.u_fossilColor,t.fossilColor[0],t.fossilColor[1],t.fossilColor[2])}});if(!i)return e;let a=Y(t.palette);return K(`Image Fossil`,`WebGL2`,`strata=${t.strata}${a?``:`+palettePass`}`),a?i:d(i,n,r,t.palette)??i},optionTypes:eS,options:tS,defaults:tS,description:`Compress source structure into cracked sediment, mineral veins, and fossil relief`,requiresGL:!0}),rS=dt({name:`Knitted`,description:`Knit the picture from rows of yarn stitches`,shader:`
vec3 shade(vec2 p) {
  vec2 stitch = vec2(u_size, u_size * 0.8);
  vec2 g = p / stitch;
  float column = floor(g.x), x = g.x - column - 0.5;
  float v = g.y + abs(x) * 1.1;
  float row = floor(v), y = v - row;
  vec3 c = area(vec2(column + 0.5, row + 0.2) * stitch, u_size);
  float across = 1.0 - pow(abs(abs(x) - 0.25) * 4.0, 2.0);
  float along = sin(PI * y);
  float round_ = sqrt(max(across, 0.0)) * (0.55 + 0.45 * along);
  float fiber = sin((y * 3.0 + abs(x) * 9.0) * PI * 2.0) * 0.5 + noise(p * 0.9) - 0.5;
  return c * mix(1.0, 0.3 + 0.95 * round_, u_depth) * (1.0 + fiber * 0.25 * u_fuzz);
}`,optionTypes:{size:{type:j,range:[5,40],step:1,default:12,desc:`Width of a stitch in pixels`},depth:{type:j,range:[0,1],step:.05,default:.7,desc:`How round the yarn looks`},fuzz:{type:j,range:[0,1],step:.05,default:.4,desc:`Loose fibers in the yarn`}}}),{optionTypes:iS,defaults:aS}=rS,oS=H(rS),sS=`#version 300 es
precision highp float;
in vec2 v_uv; out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
`,cS=`${sS}
uniform vec2 u_axis;
uniform float u_sigma;
uniform float u_first;
float at(vec2 p) {
  vec4 c = texture(u_source, (clamp(p, vec2(0.0), u_res - 1.0) + 0.5) / u_res);
  return u_first > 0.5 ? lum(c.rgb) : (c.r * 255.0 * 256.0 + c.g * 255.0) / 65535.0;
}
void main() {
  vec2 p = floor(v_uv * u_res);
  float sum = at(p), weight = 1.0;
  float reach = ceil(u_sigma * 2.5);
  for (int i = 1; i <= 64; i++) {
    float d = float(i);
    if (d > reach) break;
    float w = exp(-0.5 * d * d / (u_sigma * u_sigma));
    sum += (at(p + u_axis * d) + at(p - u_axis * d)) * w;
    weight += 2.0 * w;
  }
  float v = floor(clamp(sum / weight, 0.0, 1.0) * 65535.0 + 0.5);
  float high = floor(v / 256.0);
  fragColor = vec4(high / 255.0, (v - high * 256.0) / 255.0, 0.0, 1.0);
}
`,lS=`${sS}
uniform sampler2D u_blurred;
uniform float u_layers, u_smooth, u_shadow, u_useColor;
uniform vec3 u_low, u_high;
vec4 raw(vec2 p) { vec2 uv = clamp(p / u_res, 0.0, 1.0); return texture(u_source, vec2(uv.x, 1.0 - uv.y)); }
vec3 area(vec2 p, float size) {
  vec3 sum = vec3(0.0);
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++)
    sum += raw(p + (vec2(x, y) - 1.5) * size * 0.25).rgb;
  return sum / 16.0;
}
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
float level(vec2 p) {
  vec2 uv = clamp(p / u_res, 0.0, 1.0);
  vec2 c = texture(u_blurred, vec2(uv.x, 1.0 - uv.y)).rg * 255.0;
  return min(floor((c.r * 256.0 + c.g) / 65535.0 * u_layers), u_layers - 1.0);
}
vec3 shade(vec2 p) {
  float here = level(p), dark = 0.0;
  for (int i = 1; i <= 5; i++) {
    float far = float(i) / 5.0;
    float over = level(p - vec2(0.6, 0.8) * u_shadow * far) - here;
    dark = max(dark, step(0.5, over) * (1.0 - 0.75 * far / max(over, 1.0)));
  }
  float edge = step(0.5, here - level(p + vec2(1.0, 1.3)));
  float t = here / max(u_layers - 1.0, 1.0);
  vec3 c = mix(u_low, u_high, t);
  if (u_useColor > 0.5) { c = area(p, u_smooth * 6.0); c *= (0.25 + 0.75 * t) / max(lum(c), 0.12); }
  float grain = (noise(p * 0.8 + here * 31.0) - 0.5) * 0.07 + (noise(p * vec2(0.09, 0.4) + here * 7.0) - 0.5) * 0.05;
  return (c + grain) * (1.0 - 0.6 * dark) + edge * 0.12;
}
void main() {
  vec2 p = vec2(v_uv.x, 1.0 - v_uv.y) * u_res;
  fragColor = vec4(clamp(shade(p), 0.0, 1.0), raw(p).a);
}
`,uS={layers:{type:j,range:[2,12],step:1,default:6,desc:`Number of sheets`},smooth:{type:j,range:[1,30],step:1,default:8,label:`Smoothness`,desc:`How simple the cut shapes are`},shadow:{type:j,range:[0,20],step:1,default:8,desc:`How far apart the sheets are`},useColor:{type:J,default:!1,label:`Picture colors`,desc:`Color each sheet from the picture`},low:{type:z,default:[24,44,84],label:`Bottom`,desc:`Color of the lowest sheet`},high:{type:z,default:[250,226,190],label:`Top`,desc:`Color of the highest sheet`},palette:{type:q,default:w,desc:`Optional output palette`}},dS={layers:uS.layers.default,smooth:uS.smooth.default,shadow:uS.shadow.default,useColor:uS.useColor.default,low:uS.low.default,high:uS.high.default,palette:{...uS.palette.default,options:{levels:256}}},fS=null,pS=H({name:`Layered Paper`,func:(e,t=dS)=>{let n={...dS,...t},r=F();if(!r)return e;let{gl:i,canvas:o}=r,{width:s,height:c}=e,{blur:l,paper:f}=(e=>fS??={blur:a(e,cS,[`u_source`,`u_res`,`u_axis`,`u_sigma`,`u_first`]),paper:a(e,lS,[`u_source`,`u_blurred`,`u_res`,`u_layers`,`u_smooth`,`u_shadow`,`u_useColor`,`u_low`,`u_high`])})(i),p=P(i);G(o,s,c);let m=W(i,`layeredPaper:source`,s,c);U(i,m,e);let h=W(i,`layeredPaper:across`,s,c),g=W(i,`layeredPaper:blurred`,s,c),_=(e,t,r,a)=>u(i,e,s,c,l,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,t.tex),i.uniform1i(l.uniforms.u_source,0),i.uniform2f(l.uniforms.u_res,s,c),i.uniform2f(l.uniforms.u_axis,r,a),i.uniform1f(l.uniforms.u_sigma,Math.max(.5,n.smooth*.8)),i.uniform1f(l.uniforms.u_first,+(t===m))},p);_(h,m,1,0),_(g,h,0,1),u(i,null,s,c,f,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,m.tex),i.uniform1i(f.uniforms.u_source,0),i.activeTexture(i.TEXTURE1),i.bindTexture(i.TEXTURE_2D,g.tex),i.uniform1i(f.uniforms.u_blurred,1),i.uniform2f(f.uniforms.u_res,s,c),i.uniform1f(f.uniforms.u_layers,n.layers),i.uniform1f(f.uniforms.u_smooth,n.smooth),i.uniform1f(f.uniforms.u_shadow,n.shadow),i.uniform1f(f.uniforms.u_useColor,+!!n.useColor);let[e,t,r]=n.low,[a,o,l]=n.high;i.uniform3f(f.uniforms.u_low,e/255,t/255,r/255),i.uniform3f(f.uniforms.u_high,a/255,o/255,l/255)},p);let v=B(o,s,c);if(!v)return e;let y=Y(n.palette);return K(`Layered Paper`,`WebGL2`,y?``:`palettePass`),y?v:d(v,s,c,n.palette)??v},optionTypes:uS,options:dS,defaults:dS,description:`Cut the picture from stacked sheets of paper that cast shadows`,requiresGL:!0}),mS=dt({name:`Guilloché`,description:`Engrave the picture with the woven curves of a banknote`,shader:`
float line(float at, float dark) {
  float d = abs(fract(at / u_spacing) - 0.5) * u_spacing;
  return inside(d - 0.15 - dark * u_spacing * 0.42);
}
vec3 shade(vec2 p) {
  float dark = 1.0 - lum(area(p, u_spacing));
  vec2 q = p - u_res * 0.5;
  float a = atan(q.y, q.x), r = length(q);
  float swing = u_amplitude * smoothstep(0.0, u_amplitude * 4.0 + 1.0, r);
  float rosette = line(r + swing * sin(a * u_waves), dark * dark);
  float other = line(r + swing * sin(a * u_waves + PI) + u_spacing * 0.5, dark * dark * 0.7);
  float wave = line(p.y + u_amplitude * sin(p.x / u_res.x * u_waves * PI), max(dark - 0.45, 0.0));
  vec3 c = u_paper * (0.97 + 0.05 * noise(p * 0.7));
  c = mix(c, c * u_second, other * 0.75);
  c = mix(c, u_ink, rosette * 0.9);
  return mix(c, u_ink, wave);
}`,optionTypes:{spacing:{type:j,range:[3,16],step:.5,default:5,desc:`Space between lines in pixels`},waves:{type:j,range:[2,40],step:1,default:14,desc:`Number of petals in the rosettes`},amplitude:{type:j,range:[0,40],step:1,default:14,desc:`How far the lines swing`},ink:{type:z,default:[28,74,62],desc:`Color of the lines`},second:{type:z,default:[150,60,50],label:`Second ink`,desc:`Color of the crossing lines`},paper:{type:z,default:[240,236,218],desc:`Color of the paper`}}}),{optionTypes:hS,defaults:gS}=mS,_S=H(mS),eC=dt({name:`Iron Filings`,description:`Draw with iron filings that line up around the shapes like a magnetic field`,shader:`
vec3 shade(vec2 p) {
  vec2 base = floor(p / u_size);
  float cover = 0.0, shadow = 0.0;
  // The farthest a filing or its shadow reaches from its middle.
  float reach = u_size * (u_length * 0.55 + 0.21) + 3.0;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 cell = base + vec2(x, y);
    vec2 m = (cell + 0.15 + 0.7 * hash2(cell)) * u_size;
    if (length(p - m) > reach) continue;
    float s = u_smooth;
    vec2 slope = vec2(lum(area(m + vec2(s, 0), s * 2.0)) - lum(area(m - vec2(s, 0), s * 2.0)),
                      lum(area(m + vec2(0, s), s * 2.0)) - lum(area(m - vec2(0, s), s * 2.0)));
    float calm = smoothstep(0.004, 0.05, length(slope));
    float angle = atan(slope.y, slope.x) + (u_across > 0.5 ? 0.0 : PI * 0.5);
    angle = mix(hash(cell + 5.0) * PI, angle, calm) + (hash(cell + 9.0) - 0.5) * 0.5;
    float dark = 1.0 - lum(area(m, u_size));
    vec2 along = vec2(cos(angle), sin(angle)) * u_size * u_length * 0.5 * (0.35 + 0.75 * dark);
    float thick = u_size * (0.02 + 0.17 * dark * dark);
    vec2 q = p - m;
    float t = clamp(dot(q, along) / max(dot(along, along), 0.001), -1.0, 1.0);
    cover = max(cover, inside(length(q - along * t) - thick * (1.1 - 0.7 * abs(t))) * smoothstep(0.02, 0.2, dark));
    vec2 below = q - vec2(1.0, 1.4);
    float u = clamp(dot(below, along) / max(dot(along, along), 0.001), -1.0, 1.0);
    shadow = max(shadow, inside(length(below - along * u) - thick) * dark);
  }
  vec3 c = u_paper * (0.97 + 0.04 * noise(p * 0.9)) * (1.0 - 0.3 * shadow);
  return mix(c, u_ink * (0.8 + 0.5 * noise(p * 1.3)), cover);
}`,optionTypes:{size:{type:j,range:[4,24],step:1,default:7,desc:`Space between filings in pixels`},length:{type:j,range:[.5,3],step:.1,default:1.6,label:`Length`,desc:`Length of a filing`},smooth:{type:j,range:[1,20],step:1,default:6,label:`Smoothness`,desc:`How calm the field is`},across:{type:J,default:!1,desc:`Point the filings across the edges instead of along them`},ink:{type:z,default:[34,34,38],label:`Iron`,desc:`Color of the filings`},paper:{type:z,default:[238,236,230],desc:`Color of the paper`}}}),{optionTypes:tC,defaults:nC}=eC,rC=H(eC),iC=dt({name:`Kintsugi`,description:`Break the picture like pottery and mend it with gold`,shader:`
vec3 shade(vec2 p) {
  vec2 rough = vec2(fbm(p / u_size * 4.0 + u_seed), fbm(p / u_size * 4.0 + 40.0 + u_seed)) - 0.5;
  rough += (vec2(noise(p * 0.09), noise(p * 0.09 + 20.0)) - 0.5) * 0.35;
  vec2 q = p / u_size + rough * u_jag * 0.55;
  vec2 base = floor(q), near = vec2(0.0), piece = vec2(0.0);
  float best = 1e5;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 cell = base + vec2(x, y);
    vec2 to = cell + 0.1 + 0.8 * hash2(cell + u_seed * 3.1) - q;
    float d = dot(to, to);
    if (d < best) { best = d; near = to; piece = cell; }
  }
  float seam = 1e5;
  vec2 side = vec2(1.0, 0.0);
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 cell = piece + vec2(x, y);
    vec2 to = cell + 0.1 + 0.8 * hash2(cell + u_seed * 3.1) - q;
    vec2 between = to - near;
    if (dot(between, between) < 0.0001) continue;
    float d = dot(0.5 * (to + near), normalize(between));
    if (d < seam) { seam = d; side = normalize(between); }
  }
  seam *= u_size;
  vec2 move = (hash2(piece + 70.0) - 0.5) * 2.0 * u_shift;
  vec3 c = src(p + turn((hash(piece + 80.0) - 0.5) * u_shift * 0.006) * move);
  float glaze = dot(side, vec2(-0.6, -0.8));
  c *= 1.0 - 0.25 * (1.0 - smoothstep(u_width, u_width * 3.0 + 3.0, seam)) * (0.6 + 0.4 * glaze);
  float width = u_width * (0.7 + 0.7 * noise(p * 0.06 + 11.0));
  float bead = clamp(seam / max(width, 0.01), 0.0, 1.0);
  // The seam is raised, so its two sides catch the light differently.
  float light = 0.55 + 0.45 * sqrt(1.0 - bead * bead) + 0.35 * bead * -glaze;
  light *= 0.85 + 0.3 * noise(p * 0.35);
  vec3 gold = u_gold * light + pow(max(light - 0.55, 0.0), 2.0) * vec3(0.9, 0.8, 0.5);
  return mix(c, gold, inside(seam - width));
}`,optionTypes:{size:{type:j,range:[30,400],step:5,default:130,desc:`Size of the pieces in pixels`},width:{type:j,range:[.5,12],step:.5,default:3.5,desc:`Width of the gold seams in pixels`},jag:{type:j,range:[0,1],step:.05,default:.5,label:`Jaggedness`,desc:`How jagged the breaks are`},shift:{type:j,range:[0,20],step:.5,default:3,desc:`How badly the pieces fit`},seed:{type:j,range:[0,99],step:1,default:4,desc:`Another way to break`},gold:{type:z,default:[226,176,72],desc:`Color of the seams`}}}),{optionTypes:aC,defaults:oC}=iC,sC=H(iC),cC=dt({name:`LED Wall`,description:`A video wall filmed by a camera, with moiré, dark rolling bands and uneven panels`,shader:`
/** The light of the wall at a point, seen by one color of the sensor. */
float wall(vec2 p, vec3 pick) {
  vec2 mid = u_res * 0.5;
  vec2 q = turn(radians(u_angle)) * (p - mid) + mid;
  vec2 cell = floor(q / u_pitch), f = fract(q / u_pitch) - 0.5;
  vec3 c = pow(src(turn(-radians(u_angle)) * ((cell + 0.5) * u_pitch - mid) + mid), vec3(2.2));
  vec2 lamp = pick.r > 0.5 ? vec2(-0.2, 0.12) : pick.g > 0.5 ? vec2(0.2, 0.12) : vec2(0.0, -0.2);
  float d = length(f - lamp);
  float light = exp(-d * d * 26.0) * 3.2 + 0.12;
  // Modules are never quite equal, and join with a dark seam.
  vec2 module = floor(cell / 32.0), edge = abs(mod(cell, 32.0) - 15.5);
  light *= 1.0 + (hash(module + 5.0) - 0.5) * 0.28 * u_panels;
  light *= 1.0 - 0.5 * u_panels * step(15.0, max(edge.x, edge.y));
  return dot(c, pick) * light;
}
vec3 shade(vec2 p) {
  vec2 mid = u_res * 0.5, q = turn(radians(u_angle)) * (p - mid) + mid;
  seen = raw(turn(-radians(u_angle)) * ((floor(q / u_pitch) + 0.5) * u_pitch - mid) + mid).a;
  vec3 fine = vec3(0.0), soft = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    vec3 pick = vec3(i == 0, i == 1, i == 2);
    // The sensor has each color at another place, so the lamps beat with it.
    vec2 site = (vec2(i == 2, i == 0) - 0.5);
    float sharp = wall(p + site, pick), sum = 0.0;
    for (int k = 0; k < 5; k++)
      sum += wall(p + site + turn(float(k) * 1.2566) * vec2(u_pitch * 0.45, 0.0), pick);
    fine[i] = sharp;
    soft[i] = (sharp + sum) / 6.0;
  }
  vec3 c = mix(soft, fine, u_moire);
  // The lamps are refreshed line by line, faster than the shutter but not by much.
  float roll = fract(p.y / u_res.y * 2.3 - u_time * 0.35);
  c *= 1.0 - u_scan * 0.6 * smoothstep(0.0, 0.05, roll) * (1.0 - smoothstep(0.32, 0.37, roll));
  c = c / (1.0 + c * 0.35) * 1.75;
  return pow(max(c, 0.0), vec3(1.0 / 2.2));
}`,animated:!0,optionTypes:{pitch:{type:j,range:[2,24],step:.1,default:4.3,desc:`Distance between lamps in pixels. Small ones give more moiré`},angle:{type:j,range:[-20,20],step:.5,default:3,desc:`Tilt of the camera`},moire:{type:j,range:[0,1],step:.05,default:.6,desc:`How sharp the camera sees it`},scan:{type:j,range:[0,1],step:.05,default:.4,desc:`Dark bands of the refresh`},panels:{type:j,range:[0,1],step:.05,default:.5,desc:`How uneven the panels are`},speed:{type:j,range:[0,3],step:.1,default:1,desc:`Speed of the bands`,rate:!0}}}),{optionTypes:lC,defaults:uC}=cC,dC=H(cC),fC=dt({name:`Manga Page`,description:`Ink lines, solid blacks and sheets of screentone, cut into the panels of a page`,shader:`
float smooth_(vec2 p, float r) {
  float sum = lum(src(p)) * 2.0;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * PI / 4.0;
    sum += lum(src(p + r * vec2(cos(a), sin(a))));
  }
  return sum / 10.0;
}
/** A sheet of printed dots that covers this share of the paper. */
float tone(vec2 p, float cover) {
  if (cover <= 0.0) return 0.0;
  vec2 g = fract(turn(PI / 4.0) * p / u_dots) - 0.5;
  float r = cover < 0.5 ? sqrt(cover / PI) : sqrt((1.0 - cover) / PI);
  if (cover < 0.5) return clamp((r - length(g)) * u_dots + 0.5, 0.0, 1.0);
  vec2 h = fract(g + 1.0) - 0.5;
  return clamp((length(h) - r) * u_dots + 0.5, 0.0, 1.0);
}
/** Distance to the nearest gutter between panels, below zero in it. */
float panel(vec2 p) {
  float d = min(min(p.x, u_res.x - p.x), min(p.y, u_res.y - p.y)) - u_gutter;
  if (u_layout < 0.5) return 1e4;
  if (u_layout < 1.5) return d;
  vec2 n = p / u_res;
  float slope = 0.06, h = u_res.y, w = u_res.x, half_ = u_gutter * 0.5;
  float first = (n.y - (0.42 + slope * (n.x - 0.5))) * h;
  d = min(d, abs(first) - half_);
  if (u_layout < 2.5) {
    if (first > 0.0) d = min(d, abs((n.x - (0.56 - slope * 1.4 * (n.y - 0.7))) * w) - half_);
    return d;
  }
  if (first < 0.0) return min(d, abs((n.x - (0.38 + slope * 1.6 * (n.y - 0.2))) * w) - half_);
  float second = (n.y - (0.72 - slope * (n.x - 0.5))) * h;
  d = min(d, abs(second) - half_);
  if (second > 0.0) d = min(d, abs((n.x - (0.6 - slope * 1.6 * (n.y - 0.85))) * w) - half_);
  return d;
}
vec3 shade(vec2 p) {
  const vec3 PAPER = vec3(0.97, 0.965, 0.95), INK = vec3(0.05, 0.05, 0.06);
  float fine = smooth_(p, 0.8 * u_line), wide = smooth_(p, 2.6 * u_line);
  float ink = smoothstep(0.018, 0.05, (wide - fine) * (0.4 + u_detail * 1.6));
  float l = clamp((smooth_(p, 3.0) - 0.5) * 1.2 + 0.54, 0.0, 1.0);
  // Tone comes in sheets, so there are only a few kinds of gray.
  float dark = 1.0 - l;
  float cover = dark < 0.26 ? 0.0 : dark > u_black ? 1.0
              : (floor((dark - 0.26) / (u_black - 0.26) * u_sheets) + 0.6) / u_sheets * 0.52 + 0.05;
  ink = max(ink, cover >= 1.0 ? 1.0 : tone(p, cover));
  float d = panel(p);
  ink *= inside(-d);
  ink = max(ink, inside(abs(d - 1.2) - 1.3));
  return mix(PAPER, INK, ink);
}`,optionTypes:{layout:{type:e,default:`NONE`,options:[{name:`Whole picture`,value:`NONE`},{name:`One panel`,value:`ONE`},{name:`Three panels`,value:`THREE`},{name:`Five panels`,value:`FIVE`}],desc:`How the page is divided`},dots:{type:j,range:[2.5,16],step:.5,default:5,label:`Dot spacing`,desc:`Size of the tone`},sheets:{type:j,range:[1,6],step:1,default:3,label:`Tones`,desc:`Kinds of gray`},black:{type:j,range:[.4,1],step:.01,default:.76,desc:`What is this dark is solid ink`},line:{type:j,range:[.5,4],step:.1,default:1.3,label:`Pen`,desc:`Width of the lines`},detail:{type:j,range:[0,1],step:.05,default:.5,desc:`How many lines are drawn`},gutter:{type:j,range:[2,60],step:1,default:14,desc:`White between the panels in pixels`,visibleWhen:e=>e.layout!==`NONE`}}}),{optionTypes:pC,defaults:mC}=fC,hC=H(fC),gC=dt({name:`Heat Haze`,description:`Air that shimmers over hot ground, or over whatever glows in the picture`,shader:`
float heatAt(vec2 p) {
  float down = p.y / u_res.y;
  if (u_where < 0.5) {
    // Hot air rises, so it is also over what glows.
    float most = 0.0;
    for (int i = 0; i < 6; i++)
      most = max(most, lum(area(p + vec2(0.0, float(i) * u_res.y * 0.045), 14.0)) - float(i) * 0.07);
    return smoothstep(0.45, 0.85, most);
  }
  return u_where < 1.5 ? smoothstep(0.25, 0.95, down) : 1.0;
}
vec3 shade(vec2 p) {
  float heat = heatAt(p) * u_strength;
  vec2 q = p / u_size;
  float t = u_time * 1.4;
  vec2 rise = vec2(q.x, q.y * 0.55 + t);
  vec2 wobble = vec2(fbm(rise * 2.0 + vec2(0.0, t * 0.4)), fbm(rise * 2.0 + vec2(31.0, t * 0.7))) - 0.5;
  wobble += 0.5 * (vec2(noise(rise * 7.0), noise(rise * 7.0 + 50.0)) - 0.5);
  vec2 move = wobble * vec2(1.0, 0.6) * heat;
  vec3 c = vec3(0.0);
  float all_ = 0.0;
  for (int i = 0; i < 6; i++) {
    float a = float(i) * 2.4;
    vec4 one = raw(p + move + vec2(cos(a), sin(a)) * heat * 0.09 * sqrt(float(i) / 6.0));
    c += one.rgb * one.a;
    all_ += one.a;
  }
  c /= max(all_, 0.001);
  seen = all_ / 6.0;
  return c * (1.0 + 0.012 * heat * wobble.y);
}`,animated:!0,optionTypes:{where:{type:e,default:`GROUND`,options:[{name:`Bright things`,value:`BRIGHT`,desc:`Over lamps, fire and sunlit places`},{name:`The ground`,value:`GROUND`,desc:`Stronger towards the bottom`},{name:`Everywhere`,value:`ALL`}],desc:`What is hot`},strength:{type:j,range:[0,60],step:1,default:16,desc:`How far it bends, in pixels`},size:{type:j,range:[10,200],step:5,default:60,desc:`Size of the waves in pixels`},speed:{type:j,range:[0,3],step:.1,default:1,desc:`How fast the air rises`,rate:!0}}}),{optionTypes:_C,defaults:ew}=gC,tw=H(gC),nw=dt({name:`Macroblock Smear`,description:`A damaged video stream: blocks slide along old motion and drag the picture with them`,shader:`
/** Where the motion of a block says that its pixels came from, since the last whole picture. */
vec2 motion(vec2 block, float age, float gop) {
  vec2 flow = vec2(noise(block * 0.13 + gop * 5.0), noise(block * 0.13 + 40.0 + gop * 5.0)) - 0.5;
  vec2 own = hash2(block + gop * 3.0) - 0.5;
  // Codecs store whole quarters of a pixel, and most blocks move with their neighbors.
  return floor((flow * 7.0 + own * 0.8) * age * u_drag * 4.0 + 0.5) / 4.0;
}
vec3 yuv(vec3 c) {
  return vec3(dot(c, vec3(0.299, 0.587, 0.114)), dot(c, vec3(-0.169, -0.331, 0.5)), dot(c, vec3(0.5, -0.419, -0.081)));
}
vec3 rgb(vec3 y) { return vec3(y.x + 1.402 * y.z, y.x - 0.344 * y.y - 0.714 * y.z, y.x + 1.772 * y.y); }
vec3 shade(vec2 p) {
  float clock = floor(u_time * 25.0) + 14.0;
  float gop = floor(clock / 48.0), age = mod(clock, 48.0) / 14.0;
  vec2 block = floor(p / u_block);
  // Losses come in slices: runs of blocks along a row.
  vec2 slice = vec2(floor((block.x + floor(hash(vec2(block.y, gop)) * 9.0)) / 9.0), block.y);
  float lost = step(1.13 * (1.0 - u_damage), 0.55 * hash(slice + gop * 11.0) + 0.45 * noise(block * vec2(0.09, 0.2) + gop * 9.0) + 0.12);
  if (lost < 0.5) return src(p);
  vec2 q = p;
  // Each step carries on from where the last one left off, so shapes smear out.
  for (int i = 0; i < 4; i++) q += motion(floor(q / u_block), age * 0.5, gop) * u_block * 0.5;
  seen = raw(q).a;
  vec3 c = yuv(src(q));
  // The color is kept at half the size, and its last blocks are often gone.
  float half_ = u_block * 0.5;
  vec3 coarse = yuv(area((floor(q / half_) + 0.5) * half_, half_));
  c.yz = mix(c.yz, coarse.yz, 0.85) * (1.0 + 0.7 * u_color * hash(slice + 21.0));
  float off = hash(slice + 31.0 + gop);
  if (off > 0.86) c.yz = mix(c.yz, vec2(off - 0.93, hash(slice) - 0.5) * 0.8, u_color);
  // What is left of the detail is a few coarse waves in each block.
  vec2 f = (fract(p / u_block) - 0.5) * PI * 2.0;
  float kind = hash(block + gop);
  c.x += u_ringing * 0.09 * (kind > 0.6 ? cos(f.x * 2.0) : kind > 0.35 ? cos(f.y * 1.5) : 0.0) * step(0.5, hash(block + 3.0));
  if (u_blend > 0.5) c.x = mix(c.x, yuv(src(p)).x, 0.25);
  return rgb(c);
}`,animated:!0,optionTypes:{damage:{type:j,range:[0,1],step:.01,default:.5,desc:`How much of the stream is lost`},drag:{type:j,range:[0,3],step:.05,default:1,desc:`How far blocks slide`},block:{type:j,range:[4,64],step:4,default:16,desc:`Size of a block in pixels`},color:{type:j,range:[0,1],step:.05,default:.5,label:`Wrong colors`,desc:`Lost color`},ringing:{type:j,range:[0,1],step:.05,default:.5,desc:`Coarse waves in the blocks`},blend:{type:J,default:!1,label:`New picture bleeds in`,desc:`Mix with the right picture`},speed:{type:j,range:[0,3],step:.1,default:1,desc:`How fast the damage grows`,rate:!0}}}),{optionTypes:rw,defaults:iw}=nw,aw=H(nw),ow=dt({name:`Handheld LCD`,description:`A pocket game of the eighties: printed shapes of liquid crystal that are only on or off`,shader:`
/** Which printed shape a point belongs to, and how far it is from its border. */
vec3 shape(vec2 p) {
  vec2 q = p / u_size, base = floor(q), near = vec2(0.0), piece = vec2(0.0);
  float best = 1e5;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 cell = base + vec2(x, y), to = cell + 0.15 + 0.7 * hash2(cell) - q;
    if (dot(to, to) < best) { best = dot(to, to); near = to; piece = cell; }
  }
  float edge = 1e5;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 cell = piece + vec2(x, y), to = cell + 0.15 + 0.7 * hash2(cell) - q, between = to - near;
    if (dot(between, between) > 0.0001) edge = min(edge, dot(0.5 * (to + near), normalize(between)));
  }
  return vec3(piece, edge * u_size);
}
/** Dark where a shape is on. The picture is cut out of the shapes, so its outline stays sharp. */
float crystal(vec2 p, float ghost) {
  vec3 s = shape(p);
  float gap = inside(u_gap * 0.5 - s.z);
  float l = lum(area(p, 5.0));
  float on = 1.0 - smoothstep(u_threshold - 0.02, u_threshold + 0.02, l);
  float whole = lum(area((s.xy + 0.5) * u_size, u_size));
  on *= 1.0 - smoothstep(u_threshold + 0.1, u_threshold + 0.14, whole);
  return gap * max(on, ghost);
}
vec3 shade(vec2 p) {
  vec3 back = vec3(0.72, 0.755, 0.665) * (0.97 + 0.05 * noise(p * 0.8));
  back *= 1.0 - 0.12 * p.y / u_res.y;
  if (u_overlay > 0.0) {
    // Color comes from a printed sheet under the glass, in a few broad areas.
    vec3 c = area(p, u_size * 3.0);
    c = c / max(max(c.r, max(c.g, c.b)), 0.1);
    back *= mix(vec3(1.0), mix(vec3(lum(c)), c, 1.3), u_overlay * 0.75);
  }
  // The crystal floats above its background and throws a shadow on it.
  float shadow = crystal(p - vec2(1.0, 1.5) * u_depth, 0.0);
  back *= 1.0 - 0.28 * shadow * step(0.01, u_depth);
  return mix(back, vec3(0.1, 0.11, 0.13), crystal(p, u_ghost * 0.16));
}`,optionTypes:{size:{type:j,range:[8,80],step:1,default:30,desc:`Size of the printed shapes in pixels`},gap:{type:j,range:[0,6],step:.5,default:2,desc:`Space between them`},threshold:{type:j,range:[0,1],step:.01,default:.45,desc:`Darker places are on`},ghost:{type:j,range:[0,1],step:.05,default:.4,desc:`How well the shapes that are off can be seen`},depth:{type:j,range:[0,6],step:.5,default:2,desc:`Distance of the shadow`},overlay:{type:j,range:[0,1],step:.05,default:.5,desc:`Printed color behind the crystal`}}}),{optionTypes:sw,defaults:cw}=ow,lw=H(ow),uw=dt({name:`Linocut`,description:`Print the picture from carved lino blocks, one for each ink`,shader:`
float tone(vec2 p, float r) {
  float sum = lum(src(p)) * 2.0;
  for (int i = 0; i < 8; i++) { float a = float(i) * PI / 4.0; sum += lum(src(p + r * vec2(cos(a), sin(a)))); }
  return sum / 10.0;
}
vec3 shade(vec2 p) {
  vec3 paper = vec3(0.95, 0.925, 0.87) * (0.96 + 0.06 * fbm(p * 0.6));
  vec3 c = paper;
  // The gouge follows the form, and leaves marks that begin wide and end in a point.
  float e = 6.0;
  vec2 g = vec2(tone(p + vec2(e, 0.0), 4.0) - tone(p - vec2(e, 0.0), 4.0), tone(p + vec2(0.0, e), 4.0) - tone(p - vec2(0.0, e), 4.0));
  float flat_ = smoothstep(0.08, 0.01, length(g));
  vec2 along = normalize(mix(vec2(-g.y, g.x) / max(length(g), 1e-4), vec2(0.8, 0.6), flat_));
  float bend = atan(along.y, along.x);
  bend = floor(bend / (PI / 8.0) + 0.5) * PI / 8.0;
  vec2 q = turn(bend) * p / u_gouge;
  float lane = floor(q.y), run = q.x * 0.16 + hash(vec2(lane, 3.0)) * 9.0;
  float mark = (1.0 - abs(fract(q.y) - 0.5) * 2.0) * (0.35 + 0.65 * fract(run)) * step(0.12, hash(vec2(lane, floor(run))));
  for (int k = 0; k < 3; k++) {
    float at = k == 0 ? 0.74 : k == 1 ? 0.5 : 0.27;
    at += (u_dark - 0.5) * 0.4;
    vec3 ink = k == 0 ? u_first : k == 1 ? u_second : u_third;
    vec2 off = (hash2(vec2(float(k) + 2.0, 5.0)) - 0.5) * 2.0 * u_shift;
    float l = tone(p + off, 1.6) + (mark - 0.42) * u_carve * 0.24;
    float print = 1.0 - smoothstep(at - 0.012, at + 0.012, l);
    // Ridges the gouge left standing also catch ink.
    float ridge = step(0.965, noise(turn(bend) * p * vec2(0.05, 0.42) + float(k) * 40.0)) * smoothstep(0.3, 0.05, l - at) * step(at, l);
    print = max(print, ridge * u_carve);
    float dry = smoothstep(0.2, 0.42, fbm(p * 0.8 + float(k) * 13.0) + (1.0 - u_dry) * 0.4);
    c = mix(c, ink * mix(vec3(1.0), c, 0.16), print * mix(1.0, dry, 0.85));
  }
  return c;
}`,optionTypes:{first:{type:z,default:[232,186,92],label:`Light ink`,desc:`Ink of the first block`},second:{type:z,default:[196,78,52],label:`Middle ink`,desc:`Ink of the second block`},third:{type:z,default:[34,38,58],label:`Dark ink`,desc:`Ink of the last block`},dark:{type:j,range:[0,1],step:.01,default:.5,label:`Ink`,desc:`How much of the picture is inked`},gouge:{type:j,range:[2,16],step:.5,default:5,desc:`Width of the gouge in pixels`},carve:{type:j,range:[0,1],step:.05,default:.6,label:`Carving`,desc:`How much the carving shows`},dry:{type:j,range:[0,1],step:.05,default:.45,label:`Dry ink`,desc:`How thin the ink is rolled`},shift:{type:j,range:[0,8],step:.25,default:1,label:`Misregistration`,desc:`How far the blocks are apart, in pixels`}}}),{optionTypes:dw,defaults:fw}=uw,pw=H(uw),mw=dt({name:`Hologram`,description:`A flickering blue projection of light, with scan lines and dropouts`,shader:`
float edge(vec2 p) {
  float e = 1.5;
  float x = lum(src(p + vec2(e, 0.0))) - lum(src(p - vec2(e, 0.0)));
  float y = lum(src(p + vec2(0.0, e))) - lum(src(p - vec2(0.0, e)));
  return length(vec2(x, y));
}
vec3 shade(vec2 p) {
  float beat = floor(u_time * 14.0);
  // Now and then a band of rows slips sideways.
  float band = floor(p.y / (6.0 + 22.0 * hash(vec2(beat, 1.0))));
  float slip = step(1.0 - 0.16 * u_glitch, hash(vec2(band, beat))) * (hash(vec2(band, beat + 5.0)) - 0.5) * 60.0;
  slip *= step(hash(vec2(floor(beat / 5.0), 8.0)), 0.25 + 0.5 * u_glitch);
  vec2 q = p + vec2(slip + sin(p.y * 0.03 + u_time * 2.0) * 1.2 * u_glitch, 0.0);
  float split = 1.5 + abs(slip) * 0.1;
  float l = lum(src(q)), left = lum(src(q - vec2(split, 0.0))), right = lum(src(q + vec2(split, 0.0)));
  float rim = smoothstep(0.03, 0.3, edge(q));
  vec3 c = u_tint * (0.12 + 0.95 * pow(l, 1.2)) + vec3(right, 0.0, left) * 0.12;
  c += rim * mix(u_tint, vec3(1.0), 0.55) * 0.8 * u_glow;
  vec3 soft = area(q, 26.0);
  c += u_tint * lum(soft) * 0.25 * u_glow;
  float line = 0.5 + 0.5 * sin((p.y + u_time * 14.0) / u_lines * 2.0 * PI);
  c *= 0.62 + 0.5 * line;
  // A brighter bar travels up through the light.
  float bar = fract(p.y / u_res.y + u_time * 0.22);
  c *= 1.0 + 0.5 * exp(-121.0 * (bar - 0.5) * (bar - 0.5));
  c *= 1.0 - 0.18 * u_glitch * hash(vec2(beat, 3.0)) - 0.35 * u_glitch * step(0.94, hash(vec2(beat, 4.0)));
  c *= 0.9 + 0.2 * hash(floor(p / 2.0) + beat);
  return mix(c, c + src(p) * 0.5, u_solid);
}`,animated:!0,optionTypes:{tint:{type:z,default:[70,190,255],desc:`Color of the light`},lines:{type:j,range:[2,16],step:.5,default:4,label:`Scan lines`,desc:`Distance of the scan lines in pixels`},glow:{type:j,range:[0,2],step:.05,default:1,desc:`Light around edges`},glitch:{type:j,range:[0,1],step:.05,default:.4,desc:`Slips, flicker and dropouts`},solid:{type:j,range:[0,1],step:.05,default:0,label:`Real picture`,desc:`Show the picture behind the light`},speed:{type:j,range:[0,3],step:.1,default:1,desc:`Speed of the flicker`,rate:!0}}}),{optionTypes:hw,defaults:gw}=mw,_w=H(mw),eT=dt({name:`Mirror Ball`,description:`A ball of little mirrors that shows the picture in pieces and throws spots of light`,shader:`
vec3 shade(vec2 p) {
  float r = u_size * min(u_res.x, u_res.y) * 0.5;
  vec2 mid = u_res * vec2(u_x, u_y), d = (p - mid) / r;
  float far = length(d);
  float spin = u_time * 0.35;
  if (far < 1.0) {
    vec3 n = vec3(d, sqrt(1.0 - far * far));
    float row = asin(clamp(n.y, -1.0, 1.0)) / PI * u_tiles;
    float lat = (floor(row) + 0.5) / u_tiles * PI;
    float around = max(3.0, floor(2.0 * u_tiles * cos(lat)));
    float col = (atan(n.x, n.z) + spin) / (2.0 * PI) * around;
    float lon = (floor(col) + 0.5) / around * 2.0 * PI - spin;
    vec2 cell = vec2(mod(floor(col), around), floor(row));
    // A mirror is flat, so all of it looks nearly the same way. None sits quite straight.
    vec2 crooked = (hash2(cell + 3.0) - 0.5) * 0.14;
    vec3 flat_ = vec3(cos(lat) * sin(lon + crooked.x), sin(lat + crooked.y), cos(lat) * cos(lon + crooked.x));
    vec3 look = reflect(vec3(d * 0.12, -1.0), normalize(mix(flat_, n, 0.12)));
    vec2 at = u_res * (0.5 + 0.5 * look.xy * vec2(0.98, 0.98));
    if (look.z < 0.0) at = u_res * (0.5 + 0.5 * normalize(look.xy + 1e-4) * (2.0 - length(look.xy)) * 0.7);
    seen = 1.0;
    vec3 c = src(at) * (0.35 + 0.75 * max(flat_.z, 0.0));
    vec3 lamp = normalize(vec3(-0.45, -0.65, 0.62));
    float hit = max(dot(flat_, lamp), 0.0);
    c += pow(hit, 26.0) * 1.1 + pow(hit, 5.0) * 0.12;
    c += step(0.975, hash(cell + floor(u_time * 5.0))) * 0.5 * max(flat_.z, 0.0);
    vec2 f = vec2(fract(col), fract(row)), size = vec2(2.0 * PI * r * cos(lat) / around * max(cos(lon), 0.1), PI * r / u_tiles * max(cos(lat), 0.1));
    vec2 gap = min(f, 1.0 - f) * size;
    c *= mix(0.2, 1.0, smoothstep(0.2, 1.2, min(gap.x, gap.y)));
    return mix(c, vec3(0.02), smoothstep(1.0 - 1.5 / r, 1.0, far));
  }
  vec3 c = src(p) * (1.0 - u_dim * 0.75);
  // Each mirror throws its own spot on the wall, and they all wander together.
  float light = 0.0;
  vec3 tint = vec3(0.0);
  vec2 w = d * 1.7;
  float a = atan(w.y, w.x) + spin * 0.7, ring = length(w) * 2.1;
  for (int k = -1; k <= 1; k++) {
    float line = floor(ring) + float(k), many = floor(6.0 + line * 6.0);
    float step_ = (a / (2.0 * PI)) * many + hash(vec2(line, 4.0));
    vec2 cell = vec2(mod(floor(step_), many), line);
    vec2 off = vec2((fract(step_) - 0.5) / many * 2.0 * PI * ring, ring - line - 0.5) - (hash2(cell) - 0.5) * 0.4;
    float s = smoothstep(0.24, 0.12, max(abs(off.x) * 0.9, abs(off.y))) * step(hash(cell + 8.0), 0.75);
    light += s;
    tint += s * (0.5 + 0.5 * cos(hash(cell + 2.0) * 6.28 + vec3(0.0, 2.1, 4.2)));
  }
  return c + u_spots * mix(vec3(light), tint, 0.55) * (0.15 + 0.85 * src(p)) * 1.1;
}`,animated:!0,optionTypes:{size:{type:j,range:[.1,1.6],step:.05,default:.8,desc:`Size of the ball`},tiles:{type:j,range:[6,60],step:1,default:22,label:`Mirrors`,desc:`Rows of mirrors`},x:{type:j,range:[0,1],step:.01,default:.5,label:`Across`,desc:`Place of the ball`},y:{type:j,range:[0,1],step:.01,default:.5,label:`Down`,desc:`Place of the ball`},spots:{type:j,range:[0,1],step:.05,default:.6,label:`Light spots`,desc:`Light on the wall`},dim:{type:j,range:[0,1],step:.05,default:.6,label:`Dark room`,desc:`How dark the room is`},speed:{type:j,range:[0,3],step:.1,default:1,desc:`How fast it turns`,rate:!0}}}),{optionTypes:tT,defaults:nT}=eT,rT=H(eT),iT=`${st}
float lit(vec2 p) {
  float l = lum(calm(p, 7.0));
  return u_where < 0.5 ? l - (1.0 - u_amount) : u_amount - l;
}
/** The ornament on the gold. Alpha tells where it covers it. */
vec4 ornament(vec2 p, float l) {
  float s = u_size;
  vec4 c = vec4(0.0);
  float field = fbm(p / (230.0 * s) + 11.0) + (0.5 - l) * 0.35;
  if (field > 0.5) {
    // Upright blocks of black, white and silver in uneven rows.
    float column = floor(p.x / (17.0 * s)), up = hash(vec2(column, 2.0)) * 40.0 * s;
    float tall = (20.0 + 26.0 * hash(vec2(column, 5.0))) * s;
    vec2 id = vec2(column, floor((p.y + up) / tall));
    vec2 q = vec2(fract(p.x / (17.0 * s)) * 17.0 * s, fract((p.y + up) / tall) * tall);
    float pick = hash(id + 7.0);
    vec2 low = vec2(1.5 + 3.0 * hash(id + 1.0), 1.5 + 5.0 * hash(id + 2.0)) * s, top = vec2(17.0 * s, tall) - low.yx * vec2(0.5, 1.0);
    vec2 off = max(low - q, q - top);
    vec3 tint = pick < 0.24 ? vec3(0.09, 0.08, 0.08) : pick < 0.34 ? vec3(0.9, 0.88, 0.8) : vec3(0.6, 0.59, 0.55);
    c = vec4(tint, step(pick, 0.42) * inside(max(off.x, off.y)));
    // Some are only an outline.
    if (hash(id + 9.0) < 0.3) c.a *= inside(-max(off.x, off.y) - 2.2 * s);
  } else {
    float w = 44.0 * s;
    vec2 id = floor(p / w), q = p - (id + 0.5 + (hash2(id + 4.0) - 0.5) * 0.3) * w;
    float r = length(q), big = w * (0.24 + 0.16 * hash(id + 6.0)), pick = hash(id + 8.0);
    float a = atan(q.y, q.x) / (2.0 * PI);
    if (pick < 0.6) {
      float wind = abs(fract(r / (5.2 * s) + a * (pick < 0.3 ? 1.0 : -1.0)) - 0.5) * 5.2 * s;
      c = vec4(0.45, 0.27, 0.06, inside(wind - 0.75 * s) * inside(r - big * 1.25) * 0.75);
    } else {
      vec3 heart = pick < 0.7 ? vec3(0.78, 0.2, 0.12) : pick < 0.8 ? vec3(0.17, 0.25, 0.62) : pick < 0.9 ? vec3(0.5, 0.33, 0.6) : vec3(0.93, 0.9, 0.82);
      float small = big * 0.62;
      c = vec4(0.4, 0.24, 0.06, inside(abs(r - small * 1.35) - 0.7 * s) * 0.8);
      c = mix(c, vec4(heart, 1.0), inside(r - small));
      c = mix(c, vec4(0.95, 0.86, 0.55, 1.0), inside(r - small * 0.45));
      c = mix(c, vec4(heart * 0.5, 1.0), inside(r - small * 0.2));
    }
  }
  return c;
}
vec3 shade(vec2 p) {
  vec2 torn = (vec2(fbm(p * 0.05), fbm(p * 0.05 + 40.0)) - 0.5) * 8.0;
  float at = lit(p + torn), gilt = smoothstep(-0.012, 0.012, at) * step(0.001, u_amount);
  vec3 c = calm(p, 6.0);
  float l = lum(c);
  // The rest is painted thinly, in soft colors.
  c = clamp(mix(vec3(l), c, 1.05), 0.0, 1.0) * (0.92 + 0.14 * noise(p * vec2(0.3, 0.12)));
  float leaf = 74.0 * u_size;
  vec2 cell = p / leaf; cell.x += 0.5 * mod(floor(cell.y), 2.0);
  vec2 id = floor(cell), f = fract(cell);
  float seam = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)) * leaf;
  float cloudy = fbm(p * 0.02 + 3.0) * 0.6 + fbm(p * 0.09 + id * 7.0) * 0.4;
  float shine = 0.3 + 0.5 * (cloudy - 0.35) + 0.1 * (hash(id + 2.0) - 0.5) + 0.34 * l;
  vec3 gold = mix(vec3(0.31, 0.21, 0.07), vec3(0.83, 0.64, 0.22), smoothstep(0.1, 0.6, shine));
  gold = mix(gold, vec3(0.98, 0.88, 0.5), smoothstep(0.55, 0.95, shine));
  gold *= 1.0 - 0.13 * smoothstep(1.4, 0.2, seam);
  // Gold dust.
  vec2 grit = floor(p / 2.5);
  gold += (step(0.985, hash(grit)) * 0.28 - step(hash(grit + 5.0), 0.02) * 0.12) * vec3(1.0, 0.9, 0.55);
  vec4 set_ = ornament(p, l);
  gold = mix(gold, set_.rgb * (0.85 + 0.3 * cloudy) , set_.a * u_pattern * smoothstep(0.012, 0.03, at));
  float crack = abs(fbm(p * 0.045 + 21.0) - 0.5) * 60.0 + noise(p * 0.3) * 1.5;
  float worn = max(smoothstep(1.2, 0.4, crack) * 0.7, smoothstep(0.68, 0.75, fbm(p * 0.09 + 60.0) + 0.1 * noise(p * 0.7)));
  gold = mix(gold, vec3(0.42, 0.15, 0.09) * (0.8 + 0.4 * noise(p * 0.5)), worn * u_wear);
  float rim = smoothstep(0.03, 0.0, abs(at));
  return mix(c, gold, gilt) * (1.0 - 0.3 * rim * step(0.001, u_amount));
}`,aT=dt({name:`Gold Leaf`,description:`Gild the light or the dark parts and set them with spirals, blocks and colored rings, as Klimt did`,shader:iT,optionTypes:{where:{type:e,options:[{name:`Light parts`,value:`LIGHT`,desc:`Gild what is bright`},{name:`Dark parts`,value:`DARK`,desc:`Gild what is dark`}],default:`LIGHT`,label:`Gild`,desc:`What is covered with gold`},amount:{type:j,range:[0,1],step:.05,default:.5,desc:`How much of the picture is gilded`},pattern:{type:j,range:[0,1],step:.05,default:.85,label:`Ornament`,desc:`How strongly spirals, blocks and rings are set into the gold`},size:{type:j,range:[.4,3],step:.1,default:1,desc:`Size of the leaves and the ornament`},wear:{type:j,range:[0,1],step:.05,default:.25,desc:`How much red clay shows where the gold cracked`}}}),{optionTypes:oT,defaults:sT}=aT,cT=H(aT),lT=`${lt}
vec3 shade(vec2 p) {
  float s = u_size, knife = u_tool;
  float hairs = mix(6.0, 1.6, knife), ragged = mix(0.35, 0.22, knife), swing = mix(0.7, 1.5, knife);
  vec4 c = vec4(dab(p, s), 0.2);
  c = strokesOver(p, c, Brush(s * mix(1.3, 1.7, knife), mix(2.8, 1.7, knife), 4.0, hairs, ragged, swing, 0.2, 0.0));
  c = strokesOver(p, c, Brush(s * mix(0.7, 0.95, knife), mix(3.0, 2.0, knife), 5.0, hairs, ragged, swing * 0.6, 0.16, 0.06));
  c = strokesOver(p, c, Brush(s * mix(0.4, 0.5, knife), mix(3.2, 2.2, knife), 8.0, hairs * 0.7, ragged, swing * 0.4, 0.12, 0.13));
  // Paint is thickest where it is light, as the old masters did it.
  high = c.a * (0.65 + 0.45 * lum(c.rgb));
  float g = lum(c.rgb);
  return mix(vec3(g), c.rgb, 1.12);
}`,uT=`${oe}
vec3 finish(vec2 p) { return litPaint(p, u_depth * 1.6, u_shine); }`,dT=dt({name:`Impasto`,description:`Thick paint laid on with a brush or a knife, whose ridges catch the light`,shader:lT,finish:uT,flow:!0,optionTypes:{tool:{type:e,options:[{name:`Brush`,value:`BRUSH`,desc:`Grooves of the bristles`},{name:`Palette knife`,value:`KNIFE`,desc:`Short, smooth slabs with sharp edges`}],default:`BRUSH`,desc:`What the paint is laid on with`},size:{type:j,range:[6,60],step:1,default:16,label:`Stroke width`,desc:`Width of a stroke in pixels`},depth:{type:j,range:[0,1],step:.05,default:.45,label:`Thickness`,desc:`How thick the paint is`},shine:{type:j,range:[0,1],step:.05,default:.4,label:`Gloss`,desc:`How wet the paint looks`}}}),{optionTypes:fT,defaults:pT}=dT,mT=H(dT);export{fh as $,cb as A,ey as B,e7 as C,da as Ct,c8 as D,dn as Dt,_x as E,ue as Et,t3 as F,t0 as G,tv as H,l4 as I,l_ as J,m1 as K,o4 as L,r6 as M,p3 as N,lx as O,c3 as P,eg as Q,g2 as R,o7 as S,eo as St,c5 as T,hi as Tt,p0 as U,lv as V,s0 as W,mg as X,n_ as Y,cg as Z,g9 as _,cc as _t,pw as a,_f as at,g7 as b,mo as bt,tw as c,ef as ct,sC as d,rf as dt,fm as et,rC as f,md as ft,nS as g,gc as gt,oS as h,nd as ht,_w as i,ap as it,tb as j,i8 as k,hC as l,tf as lt,pS as m,dd as mt,cT as n,em as nt,lw as o,df as ot,_S as p,pd as pt,o1 as q,rT as r,fp as rt,aw as s,_d as st,mT as t,om as tt,dC as u,nf as ut,f9 as v,fs as vt,p5 as w,aa as wt,f7 as x,oo as xt,c9 as y,rs as yt,gy as z};