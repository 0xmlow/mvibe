import{$t as i,A as a,An as y,C as w,Cr as e,Ct as t,E as o,En as s,F as c,Gt as l,I as u,It as d,Kt as f,L as p,M as m,Mn as h,N as g,O as _,On as v,Pt as n,Qt as b,Rn as x,S,St as C,Tr as r,Xt as T,Yt as E,Zt as D,_n as O,an as k,br as A,cr as j,dt as M,en as N,fn as P,ft as F,gn as I,gt as L,hr as R,ht as z,j as ee,mt as te,on as B,pt as ne,qt as V,rn as H,un,v as ie,vr as ae,wn as U,wr as W,xt as oe,y as se,yr as G,yt as ce,zn as le,zt as K}from"./filter-core-Bzknmn-i.js";import{$n as ue,An as de,In as fe,Mn as pe,Nn as me,Xn as he,dr,jn as _e,nr,sr,tr,ur}from"./filters-a-f-Dz6Q3u3M.js";import{dt,lt,ut}from"./filters-g-m-BHhlwkJQ.js";var st=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_rowState;   // per row: (shift, rowNoise, staticBar, packedDropout)
uniform sampler2D u_prev;       // previous frame (optional, same-size)
uniform vec2  u_res;
uniform float u_vJitter;
uniform float u_chromaOffX;
uniform float u_chromaOffY;
uniform float u_chromaBandwidth; // horizontal low-pass radius on chroma
uniform float u_saturation;
uniform float u_brightness;     // -100..100
uniform float u_ghosting;       // 0..1
uniform int   u_hasPrev;        // 1 if prev provided
uniform float u_tapeNoise;
uniform float u_frameIndex;     // per-frame hash seed

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

vec3 rgbToYiq(vec3 c) {
  return vec3(
    dot(c, vec3(0.299, 0.587, 0.114)),
    dot(c, vec3(0.5959, -0.2746, -0.3213)),
    dot(c, vec3(0.2115, -0.5227, 0.3112))
  );
}

vec3 yiqToRgb(vec3 c) {
  return vec3(
    c.x + 0.956 * c.y + 0.619 * c.z,
    c.x - 0.272 * c.y - 0.647 * c.z,
    c.x - 1.106 * c.y + 1.703 * c.z
  );
}

vec4 sampleJS(float sx, float sy) {
  float cx = clamp(sx, 0.0, u_res.x - 1.0);
  float cy = clamp(sy, 0.0, u_res.y - 1.0);
  return texture(u_source, vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y));
}

vec3 sampleYiq(float sx, float sy) {
  return rgbToYiq(sampleJS(sx, sy).rgb);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  vec4 rs = texture(u_rowState, vec2(0.5, 1.0 - (y + 0.5) / u_res.y));
  float shift = rs.r;
  float rowNoise = rs.g;
  float barBri = rs.b;
  float dropoutPacked = rs.a;
  bool inDropout = false;
  if (dropoutPacked > 0.0) {
    float dropStart = floor(dropoutPacked) - 1.0;
    float dropW = fract(dropoutPacked) * (u_res.x + 1.0);
    inDropout = x >= dropStart && x < dropStart + dropW;
  }

  vec3 rgb;
  float alpha = 1.0;

  if (barBri > 0.5) {
    float n = hash(vec2(x, y + mod(u_frameIndex, 256.0) * 19.0));
    rgb = vec3(n);
  } else if (inDropout) {
    float n = (180.0 + hash(vec2(x + 7.0, y + mod(u_frameIndex, 256.0) * 13.0)) * 75.0) / 255.0;
    rgb = vec3(n);
  } else {

  // Luma tap at the row's tracking-shifted position + frame vertical jitter.
  float srcY = clamp(y + u_vJitter, 0.0, u_res.y - 1.0);
  float lumaX = clamp(x + shift, 0.0, u_res.x - 1.0);
    vec4 ls = sampleJS(lumaX, srcY);
    vec3 lumaTap = rgbToYiq(ls.rgb);
    float lumaV = lumaTap.x;
    alpha = ls.a;

  // Chroma tap at the delayed position, optionally low-pass filtered
  // horizontally to reproduce VHS 3.58 MHz chroma bandwidth (~250-line
  // colour vs ~330-line luma).
    vec2 chromaSum = vec2(0.0);
    float wsum = 0.0;
    int band = int(clamp(u_chromaBandwidth, 0.0, 16.0));
    for (int k = -16; k <= 16; k++) {
      if (k < -band || k > band) continue;
      float radius = max(float(band) + 1.0, 1.0);
      float weight = 1.0 - abs(float(k)) / radius;
      float cx = x + shift + u_chromaOffX + float(k);
      float cy = srcY + u_chromaOffY;
      vec3 centerYiq = sampleYiq(cx, cy);
      vec3 aboveYiq = sampleYiq(cx, cy - 1.0);
      chromaSum += mix(centerYiq.yz, aboveYiq.yz, 0.22) * weight;
      wsum += weight;
    }
    vec2 chroma = chromaSum / max(wsum, 0.0001);

    // Time-base error rotates the chroma vector by a small, scanline-specific
    // amount. This produces tape-like hue flutter instead of RGB splitting.
    float phaseNoise = (hash(vec2(y * 0.17, floor(mod(u_frameIndex, 512.0) * 0.5))) - 0.5)
      * u_tapeNoise * 0.42;
    float cp = cos(phaseNoise);
    float sp = sin(phaseNoise);
    chroma = mat2(cp, sp, -sp, cp) * chroma;

    // A short delayed luma echo approximates RF reflections/head crosstalk.
    float echoOffset = 5.0 + floor(hash(vec2(y, 71.0)) * 5.0);
    float echoY = sampleYiq(lumaX - echoOffset, srcY).x;
    lumaV = mix(lumaV, lumaV * 0.88 + echoY * 0.12, u_ghosting);

  // Recombine: luma + chroma * saturation + brightness offset, then
  // multiply by per-row tape noise.
    vec3 yiq = vec3(lumaV + u_brightness / 255.0, chroma * u_saturation);
    rgb = clamp(yiqToRgb(yiq) * rowNoise, 0.0, 1.0);
  }

  if (u_hasPrev == 1 && u_ghosting > 0.0) {
    vec3 prev = texture(u_prev, v_uv).rgb;
    rgb = mix(rgb, prev, u_ghosting * 0.72);
  }

  fragColor = vec4(rgb, alpha);
}
`,ct=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
vec3 rgbToYiq(vec3 c) {
  return vec3(
    dot(c, vec3(0.299, 0.587, 0.114)),
    dot(c, vec3(0.5959, -0.2746, -0.3213)),
    dot(c, vec3(0.2115, -0.5227, 0.3112))
  );
}
vec3 yiqToRgb(vec3 c) {
  return vec3(
    c.x + 0.956 * c.y + 0.619 * c.z,
    c.x - 0.272 * c.y - 0.647 * c.z,
    c.x - 1.106 * c.y + 1.703 * c.z
  );
}
void main() {
  vec2 texel = 1.0 / u_res;
  vec4 c = texture(u_input, v_uv);
  vec3 yc = rgbToYiq(c.rgb);
  vec3 yl1 = rgbToYiq(texture(u_input, v_uv - texel * vec2(1.0, 0.0)).rgb);
  vec3 yl2 = rgbToYiq(texture(u_input, v_uv - texel * vec2(2.0, 0.0)).rgb);
  vec3 yr1 = rgbToYiq(texture(u_input, v_uv + texel * vec2(1.0, 0.0)).rgb);
  vec3 ya = rgbToYiq(texture(u_input, v_uv + texel * vec2(0.0, 1.0)).rgb);
  float y = yc.x * 0.55 + yl1.x * 0.25 + yl2.x * 0.12 + yr1.x * 0.08;
  vec2 iq = yc.yz * 0.40 + yl1.yz * 0.22 + yr1.yz * 0.18 + ya.yz * 0.20;
  fragColor = vec4(clamp(yiqToRgb(vec3(y, iq)), 0.0, 1.0), c.a);
}
`,at=null,ot=(e,t,n,r,i,a)=>{let o=new Float32Array(a*4);for(let e=0;e<a;e++)o[e*4]=t[e],o[e*4+1]=n[e],o[e*4+2]=r[e],o[e*4+3]=i[e];let s=e.createTexture();return e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,s),e.texImage2D(e.TEXTURE_2D,0,e.RGBA32F,1,a,0,e.RGBA,e.FLOAT,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),s},it=(e,t,n,r)=>{if(!t||t.length!==n*r*4)return null;let{tex:i}=V(e,`vhs:prev`,n,r);return e.bindTexture(e.TEXTURE_2D,i),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texSubImage2D(e.TEXTURE_2D,0,0,0,n,r,e.RGBA,e.UNSIGNED_BYTE,t),i},ft=(e,t,n,r)=>{let a=E();if(!a)return null;let{gl:o,canvas:s}=a,c=(e=>at||={vhs:i(e,st,[`u_source`,`u_rowState`,`u_prev`,`u_res`,`u_vJitter`,`u_chromaOffX`,`u_chromaOffY`,`u_chromaBandwidth`,`u_saturation`,`u_brightness`,`u_ghosting`,`u_hasPrev`,`u_tapeNoise`,`u_frameIndex`]),blur:i(e,ct,[`u_input`,`u_res`])})(o),u=T(o);H(s,t,n);let d=V(o,`vhs:source`,t,n);B(o,d,e);let f=ot(o,r.rowShift,r.rowNoise,r.staticBar,r.dropoutPacked,n),p=r.ghosting>0?it(o,r.prevOutput,t,n):null,m=r.doBlur?V(o,`vhs:intermediate`,t,n):null;l(o,m,t,n,c.vhs,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(c.vhs.uniforms.u_source,0),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,f),o.uniform1i(c.vhs.uniforms.u_rowState,1),o.activeTexture(o.TEXTURE2),o.bindTexture(o.TEXTURE_2D,p),o.uniform1i(c.vhs.uniforms.u_prev,2),o.uniform2f(c.vhs.uniforms.u_res,t,n),o.uniform1f(c.vhs.uniforms.u_vJitter,r.vJitter),o.uniform1f(c.vhs.uniforms.u_chromaOffX,r.chromaOffX),o.uniform1f(c.vhs.uniforms.u_chromaOffY,r.chromaOffY),o.uniform1f(c.vhs.uniforms.u_chromaBandwidth,r.chromaBandwidth),o.uniform1f(c.vhs.uniforms.u_saturation,r.saturation),o.uniform1f(c.vhs.uniforms.u_brightness,r.brightness),o.uniform1f(c.vhs.uniforms.u_ghosting,r.ghosting),o.uniform1i(c.vhs.uniforms.u_hasPrev,+!!p),o.uniform1f(c.vhs.uniforms.u_tapeNoise,r.tapeNoise),o.uniform1f(c.vhs.uniforms.u_frameIndex,r.frameIndex)},u),r.doBlur&&m&&l(o,null,t,n,c.blur,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,m.tex),o.uniform1i(c.blur.uniforms.u_input,0),o.uniform2f(c.blur.uniforms.u_res,t,n)},u);let h=N(s,t,n);return o.deleteTexture(f),h};R(()=>{at=null});var q={tracking:{type:r,range:[0,30],step:1,default:3,desc:`Random horizontal row shift per scanline`},trackingSpread:{type:r,range:[0,2],step:.05,default:.5,desc:`How much row drift carries over to the next line`},flagging:{type:r,range:[0,40],step:1,default:8,desc:`Horizontal bending at the top of the frame`},flaggingHeight:{type:r,range:[0,60],step:1,default:15,desc:`Number of rows affected by top-edge flagging`},verticalJitter:{type:r,range:[0,20],step:1,default:1,desc:`Whole-frame vertical bounce per frame`},chromaDelay:{type:r,range:[0,10],step:1,default:3,desc:`Color channel horizontal offset from luma (pixels)`},headSwitching:{type:r,range:[0,50],step:1,default:12,desc:`Distortion band intensity near the bottom edge`},headSwitchingHeight:{type:r,range:[0,80],step:1,default:20,desc:`Height of the bottom-edge head switching band`},dropout:{type:r,range:[0,1],step:.01,default:.1,desc:`Probability of white signal-loss streaks per frame`},tapeNoise:{type:r,range:[0,1],step:.01,default:.15,desc:`Per-row brightness noise and static bar frequency`},ghosting:{type:r,range:[0,1],step:.01,default:.3,desc:`Short RF echo plus previous-frame bleed-through`},brightness:{type:r,range:[-100,100],step:1,default:-15,desc:`Overall brightness offset applied after VHS processing`},saturation:{type:r,range:[0,2],step:.05,default:1.1,desc:`Chroma saturation multiplier`},chromaBandwidth:{type:r,range:[0,16],step:1,default:4,desc:`Horizontal chroma low-pass radius — VHS smeared colour relative to luma (0 = off; raise for stronger tape look)`},animSpeed:{type:r,rate:!0,range:[1,30],step:1,default:12,desc:`How often to redraw an animated still`},animate:{type:ae,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`},blur:{type:G,default:!0,desc:`Apply asymmetric luma smear and extra chroma softness`},palette:{type:W,default:n,desc:`Optional output palette and quantization`}},J={tracking:q.tracking.default,trackingSpread:q.trackingSpread.default,flagging:q.flagging.default,flaggingHeight:q.flaggingHeight.default,verticalJitter:q.verticalJitter.default,chromaDelay:q.chromaDelay.default,headSwitching:q.headSwitching.default,headSwitchingHeight:q.headSwitchingHeight.default,dropout:q.dropout.default,tapeNoise:q.tapeNoise.default,ghosting:q.ghosting.default,brightness:q.brightness.default,saturation:q.saturation.default,chromaBandwidth:q.chromaBandwidth.default,animSpeed:q.animSpeed.default,blur:q.blur.default,palette:{...q.palette.default,options:{levels:256}}},pt=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},mt=(e,t)=>{let n=Math.max(0,Math.floor(e));return n+ +(t<e-n)},ht=(e,t,n,r)=>{let i=Math.max(0,r)/8,a=Math.floor(i),o=i-a,s=o*o*(3-2*o),c=pt(a*7919+31337),l=pt((a+1)*7919+31337),u=new Int32Array(e),d=0,f=0;for(let r=0;r<e;r++)d=(d+(c()-.5)*t*2)*n,f=(f+(l()-.5)*t*2)*n,u[r]=Math.round(d*(1-s)+f*s);return u},gt=L({history:{prevOutput:!0},name:`VHS emulation`,func:(e,t=J)=>{let{tracking:n=J.tracking,trackingSpread:r=J.trackingSpread,flagging:i=J.flagging,flaggingHeight:a=J.flaggingHeight,verticalJitter:o=J.verticalJitter,chromaDelay:s=J.chromaDelay,headSwitching:c=J.headSwitching,headSwitchingHeight:l=J.headSwitchingHeight,dropout:u=J.dropout,tapeNoise:f=J.tapeNoise,ghosting:p=J.ghosting,brightness:m=J.brightness,saturation:h=J.saturation,chromaBandwidth:g=J.chromaBandwidth,blur:_=J.blur,palette:v=J.palette}=t,y=t._prevOutput??null,b=Number(t._frameIndex??0),x=P(e,!1),S=e.getContext(`2d`),C=x.getContext(`2d`);if(!S||!C)return e;let w=e.width,T=e.height,E=S.getImageData(0,0,w,T).data,k=new Uint8ClampedArray(E.length),A=pt(b*7919+31337),j=o>0?Math.round(Math.sin(b*3.7+Math.cos(b*1.3))*o):0,M=ht(T,n,r,b);if(i>0&&a>0){let e=Math.sin(b*.9)*.5+.5;for(let t=0;t<Math.min(a,T);t++){let n=1-t/a;M[t]+=Math.round(i*n*n*(1+e*.5)*Math.sin(b*2.1+n*3))}}let N=T-l,F=pt(b*1013+7);for(let e=N;e<T;e++){let t=(e-N)/l;M[e]+=Math.round((F()-.3)*c*t*t)}let L=[];if(u>0){let e=pt(b*4391+17),t=mt(8*u,e());for(let n=0;n<t;n++)L.push({y:Math.floor(e()*T),x:Math.floor(e()*w),w:20+Math.floor(e()*w*.4)})}let R=Math.round(Math.sin(b*.73)*s),z=Math.round(Math.cos(b*.51)*s*.3),ee=new Float32Array(T);for(let e=0;e<T;e++)ee[e]=1+(A()-.5)*f*2;let te=[];if(f>0){let e=mt(4*f,A());for(let t=0;t<e;t++)te.push({y:Math.floor(A()*T),h:2+Math.floor(A()*3)})}if(t._webglAcceleration!==!1&&D()){let t=new Uint8Array(T),n=new Float32Array(T);for(let e of te)for(let n=0;n<e.h;n++){let r=e.y+n;r>=0&&r<T&&(t[r]=1)}for(let e of L)n[e.y]=e.x+1+e.w/(w+1);let r=ft(e,w,T,{rowShift:M,rowNoise:ee,staticBar:t,dropoutPacked:n,vJitter:j,chromaOffX:R,chromaOffY:z,chromaBandwidth:g,saturation:h,brightness:m,ghosting:p,tapeNoise:f,frameIndex:b,prevOutput:y,doBlur:_});if(r){let e=K(v),t=e?r:d(r,w,T,v);if(t)return U(`VHS emulation`,`WebGL2`,`chromaBW=${g}${e?``:`+palettePass`}`),t}}for(let e=0;e<T;e++){let t=M[e],n=ee[e],r=!1;for(let t of te)if(e>=t.y&&e<t.y+t.h){r=!0;break}for(let i=0;i<w;i++){let a=O(i,e,w);if(r){let e=Math.floor(A()*256);I(k,a,e,e,e,255);continue}let o=!1;for(let t of L)if(e===t.y&&i>=t.x&&i<t.x+t.w){o=!0;break}if(o){let e=180+Math.floor(A()*75);I(k,a,e,e,e,255);continue}let s=Math.max(0,Math.min(T-1,e+j)),c=Math.max(0,Math.min(w-1,i+t)),l=O(c,s,w),u=Math.max(0,Math.min(T-1,s+z)),d=E[l]*.2126+E[l+1]*.7152+E[l+2]*.0722,f=0,p=0,_=0,v=0;for(let e=-g;e<=g;e++){let n=Math.max(0,Math.min(w-1,i+t+R+e)),r=O(n,u,w),a=E[r]*.2126+E[r+1]*.7152+E[r+2]*.0722;f+=E[r]-a,p+=E[r+1]-a,_+=E[r+2]-a,v++}f/=v,p/=v,_/=v;let y=(d+f*h+m)*n,b=(d+p*h+m)*n,x=(d+_*h+m)*n;y=Math.max(0,Math.min(255,y)),b=Math.max(0,Math.min(255,b)),x=Math.max(0,Math.min(255,x)),I(k,a,y,b,x,E[l+3])}}if(p>0&&y&&y.length===k.length){let e=p,t=1-e;for(let n=0;n<k.length;n+=4)k[n]=Math.min(255,k[n]*t+y[n]*e),k[n+1]=Math.min(255,k[n+1]*t+y[n+1]*e),k[n+2]=Math.min(255,k[n+2]*t+y[n+2]*e)}if(C.putImageData(new ImageData(k,w,T),0,0),_){let e=tr.func(x,{...nr,kernel:ue});e&&typeof e.getContext==`function`&&(x=e)}return K(v)?x:d(x,w,T,v)??x},options:J,optionTypes:q,defaults:J,temporal:!0}),_t=315e6/88*4,en={NONE:{lumaCutoff:0,chromaCutoff:0,chromaDelay:0},SP:{lumaCutoff:24e5,chromaCutoff:32e4,chromaDelay:4},LP:{lumaCutoff:19e5,chromaCutoff:3e5,chromaDelay:5},EP:{lumaCutoff:14e5,chromaCutoff:28e4,chromaDelay:6}},tn=e=>{let t=1/_t,n=t/(1/(e*2*Math.PI)+t);return{num:[n],den:[-(1-n)]}},nn=(e,t)=>{let n=1/t,r=n/(1/(e*2*Math.PI)+n);return{num:[r],den:[-(1-r)]}},rn=e=>{let t=Math.min(2*e,_t)/_t*Math.PI,n=Math.sin(t),r=Math.cos(t),i=n/(2*Math.SQRT1_2),a=1/(1+i);return{num:[(1-r)*.5*a,(1-r)*a,(1-r)*.5*a],den:[-2*r*a,(1-i)*a]}},an=(e,t)=>{let n=new Float64Array(Math.max(e.num.length,e.den.length+1)),r=new Float32Array(t);for(let i=0;i<t;i++){let t=+(i===0),a=n[0]+e.num[0]*t;for(let r=0;r<n.length-1;r++)n[r]=n[r+1]+(e.num[r+1]??0)*t-(e.den[r]??0)*a;r[i]=a}return r},on=(e,t,n)=>{let r=new Float32Array(n);for(let i=0;i<e.length;i++)for(let a=0;a<t.length&&i+a<n;a++)r[i+a]+=e[i]*t[a];return r},sn=e=>{let t=e.reduce((e,t)=>e+t,0);if(!Number.isFinite(t)||Math.abs(t)<1e-12)return e;for(let n=0;n<e.length;n++)e[n]/=t;return e},cn=(e,t)=>{let n=e.den.length+1,r=Array(n).fill(0);r[0]=t*e.num[0]+(1-t);for(let i=1;i<n;i++)r[i]=t*(e.num[i]??0)+(1-t)*e.den[i-1];return{num:r,den:[...e.den]}},ln=(e,t,n=65)=>{if(e<=0){let e=new Float32Array(n);return e[0]=1,e}if(t===`BUTTERWORTH`)return sn(an(rn(e),n));let r=an(tn(e),n);return sn(on(on(r,r,n),r,n))},re=(e,t=17)=>sn(an(cn(tn(e),-1.6),t)),dn=(e,t=17)=>e===0?ln(0,`BUTTERWORTH`,t):sn(an(cn(tn(315e6/88/2),-e),t)),fn=(e,t,n,r=1,i=17)=>{let a=t===`CONSTANT_K`?4:1;return sn(an(cn(t===`BUTTERWORTH`?rn(e*a*r):tn(e*a*r),-n*2*r),i))},pn=(e,t=17)=>e<=0?ln(0,`BUTTERWORTH`,t):sn(an(nn(2**(-4*e)*.25,1),t)),mn=(e=.45,t=4,n=1,r=17)=>{if(n<=0)return ln(0,`BUTTERWORTH`,r);let i=Math.min(1,Math.max(0,e)),a=i/Math.max(t,1e-4)*Math.PI,o=i*Math.PI,s=1/(1+Math.tan(a*.5));return sn(an(cn({num:[s,-2*Math.cos(o)*s,s],den:[-2*Math.cos(o)*s,2*s-1]},n),r))},hn=(e=.45,t=4,n=4,r=17)=>mn(e,t,n,r),gn=18446744073709551615n,_n=11400714819323198485n,er=e=>{let t=e&gn;return t=(t^t>>30n)*13787848793156543929n&gn,((t=(t^t>>27n)*10723151780598845931n&gn)^t>>31n)&gn},nt=e=>{let t=e&gn;return t=(t^t>>33n)*7109453100751455583n&gn,t=(t^t>>28n)*14638054099313767859n&gn,Number(t>>32n&4294967295n)>>>0},et=class e{constructor(e){this.state=BigInt.asUintN(64,BigInt(e))}clone(){return new e(this.state)}nextU64(){return this.state=this.state+_n&gn,er(this.state)}nextU32(){return this.state=this.state+_n&gn,nt(this.state)}nextFloat(){return(this.nextU32()>>>8)*(1/16777216)}mix(t){let n=new e(this.state+BigInt(t)&gn);return new e(n.nextU64())}},rr=(e,t,n)=>{let r=Math.imul(e,1664525)+0x3c6ef35f>>>0,i=Math.imul(t,1664525)+0x3c6ef35f>>>0,a=Math.imul(n,1664525)+0x3c6ef35f>>>0;return r=r+Math.imul(i,a)>>>0,i=i+Math.imul(a,r)>>>0,a=a+Math.imul(r,i)>>>0,r=(r^r>>>16)>>>0,i=(i^i>>>16)>>>0,a=(a^a>>>16)>>>0,r=r+Math.imul(i,a)>>>0,i=i+Math.imul(a,r)>>>0,a=a+Math.imul(r,i)>>>0,[r,i,a]},ir=(e,t,n)=>{let r=(Math.sqrt(3)-1)*.5,i=(1-1/Math.sqrt(3))*.5,a=(e+t)*r,o=Math.floor(e+a),s=Math.floor(t+a),c=(o+s)*i,l=e-(o-c),u=t-(s-c),d=+(l>=u),f=+(u>l),p=[[o,s,l,u],[o+d,s+f,l-d+i,u-f+i],[o+1,s+1,l-1+2*i,u-1+2*i]],m=0;for(let[e,t,r,i]of p){let a=rr(e>>>0,t>>>0,n>>>0)[0]&7,o=a<4,s=o?1:2,c=o?2:1,l=o?!(a&1):!(a&2),u=o?!(a&2):!(a&1),d=(l?s:-s)*r+(u?c:-c)*i,f=Math.max(0,.5-r*r-i*i);m+=f*f*f*f*d}return m},ar=(e,t,n,r,i,a)=>{let o=e*a,s=t*a,c=ir(o,s,n),l=i;for(let e=1;e<r;e++)o*=2,s*=2,c+=ir(o,s,n)*l,l*=i;return c},or=[0,10,1,9],tt=(e,t,n,r)=>{let i=new Int32Array(t*4),a=new Float32Array(t*4);return or.forEach((o,s)=>{let c=new et(n).mix(o).mix(r);for(let n=0;n<t;n++){let t=c.mix(n);i[n*4+s]=t.nextU32(),a[n*4+s]=t.nextFloat()*e}}),{seeds:i,offsets:a}},cr=(e,t,n,r)=>{let i=new Float32Array(e*4),a=new et(t).mix(4).mix(n),o=new et(t).mix(2).mix(n),s=new et(t).mix(5),c=s.nextU32()|0,l=s.nextFloat()*e;for(let t=0;t<e;t++)i[t*4]=a.clone().mix(t).nextFloat()*2-1,i[t*4+2]=ar(l+t,n*4,c,2,Math.SQRT1_2,.05),i[t*4+3]=o.clone().mix(t).nextFloat()-.5;if(r>0&&r<=1){let a=new et(t).mix(7).mix(n),o=Math.log(1-r),s=0;for(;s<e;)(s+=Math.floor(Math.log(Math.max(a.nextFloat(),2**-52))/o))<e&&(i[s*4+1]=1),s++}return{data:i,width:1,height:e}},lr=`
vec4 signalAt(sampler2D tex, float x, float y, vec2 res) {
  vec2 p = clamp(vec2(x, y), vec2(0.0), res - vec2(1.0));
  return texture(tex, vec2(p.x + 0.5, res.y - 0.5 - p.y) / res);
}
`,rt=`#version 300 es
precision highp float;
precision highp int;
precision highp isampler2D;
out vec4 fragColor;
uniform isampler2D u_seeds;
uniform sampler2D u_offsets;
uvec4 hash1d(uvec4 value) {
  value ^= 2747636419u;
  value *= 2654435769u;
  value = (value ^ (value >> 16u)) * 2654435769u;
  return (value ^ (value >> 16u)) * 2654435769u;
}
vec4 gradient(ivec4 cell, ivec4 seed) {
  uvec4 h = hash1d(uvec4(cell ^ seed)) >> 28u;
  vec4 magnitude = vec4(h & 7u) + 1.0;
  return mix(magnitude, -magnitude, notEqual(h & 8u, uvec4(0u)));
}
vec4 simplex1d(vec4 x, ivec4 seed) {
  vec4 cell = floor(x);
  vec4 near = x - cell;
  vec4 far = near - 1.0;
  vec4 a = 1.0 - near * near;
  vec4 b = 1.0 - far * far;
  return a * a * a * a * gradient(ivec4(cell), seed) * near
    + b * b * b * b * gradient(ivec4(cell) + 1, seed) * far;
}
void main() {
  ivec2 pixel = ivec2(gl_FragCoord.xy);
  ivec4 seed = texelFetch(u_seeds, ivec2(0, pixel.y), 0);
  vec4 x = (float(pixel.x) + texelFetch(u_offsets, ivec2(0, pixel.y), 0))
    * vec4(0.5, 0.5, 0.05, 0.05);
  vec4 value = simplex1d(x, seed);
  value.ba += simplex1d(x * 2.0, seed).ba;
  fragColor = value * 0.25;
}
`,ge=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform vec2 u_sourceRes;
uniform int u_parity;
vec4 sourceAt(float x, float y) {
  vec2 p = clamp(vec2(x, y), vec2(0.0), u_sourceRes - vec2(1.0));
  return texture(u_source, vec2(p.x + 0.5, u_sourceRes.y - 0.5 - p.y) / u_sourceRes);
}
vec3 rgbToYiq(vec3 c) {
  return vec3(dot(c, vec3(0.299, 0.587, 0.114)),
    dot(c, vec3(0.5959, -0.2746, -0.3213)),
    dot(c, vec3(0.2115, -0.5227, 0.3112)));
}
void main() {
  float x = floor(v_uv.x * u_res.x);
  float y = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  float sourceY = u_parity < 0 ? y : y * 2.0 + float(u_parity);
  vec4 source = sourceAt(x, sourceY);
  fragColor = vec4(rgbToYiq(source.rgb), source.a);
}
`,fr=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_yiq;
uniform vec2 u_res;
uniform float u_frame;
uniform int u_parity;
const float PI = 3.14159265358979323846;
${lr}
void main() {
  float x = floor(v_uv.x * u_res.x);
  float y = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  vec4 yiq = signalAt(u_yiq, x, y, u_res);
  float lineIndex = y * 2.0;
  float phaseIndex = floor(mod(floor(u_frame) + lineIndex, 4.0) * 0.5) * 2.0;
  float phase = x * PI * 0.5 + phaseIndex * PI * 0.5;
  fragColor = vec4(yiq.r + yiq.g * cos(phase) + yiq.b * sin(phase), yiq.a, 0.0, 1.0);
}
`,pr=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_composite;
uniform sampler2D u_noise;
uniform sampler2D u_rows;
uniform vec2 u_res;
uniform vec2 u_sourceRes;
uniform int u_parity;
uniform float u_compositeNoise;
uniform float u_snow;
uniform float u_snowAnisotropy;
uniform float u_headSwitching;
uniform float u_headSwitchingHeight;
uniform float u_trackingNoise;
uniform float u_trackingHeight;
${lr}
vec4 noiseAt(float x, float y) { return texture(u_noise, (vec2(x, y) + 0.5) / u_res); }
vec4 rowAt(float y) { return texture(u_rows, vec2(0.5, (y + 0.5) / u_res.y)); }
void main() {
  float x = floor(v_uv.x * u_res.x);
  float y = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  float fullY = u_parity < 0 ? y : y * 2.0 + float(u_parity);
  vec4 row = rowAt(y);
  float headHeight = max(u_headSwitchingHeight, 1.0);
  float headT = clamp((fullY - (u_sourceRes.y - headHeight)) / headHeight, 0.0, 1.0);
  float trackingHeight = max(u_trackingHeight, 1.0);
  float trackingT = clamp((fullY - (u_sourceRes.y - trackingHeight)) / trackingHeight, 0.0, 1.0);
  float shift = pow(headT, 1.5) * u_headSwitching * (1.0 + row.a)
    + row.b * u_trackingNoise * trackingT * trackingT;
  vec4 value = signalAt(u_composite, x + shift, y, u_res);
  vec4 noise = noiseAt(x, y);
  value.r += noise.r * u_compositeNoise;
  float snowGate = mix(abs(noise.g), abs(noise.r), u_snowAnisotropy);
  if (snowGate < u_snow * 0.5) value.r += sign(noise.b) * 0.75;
  fragColor = value;
}
`,mr=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_composite;
uniform sampler2D u_notch;
uniform vec2 u_res;
uniform float u_frame;
uniform int u_parity;
uniform int u_demodulation;
const float PI = 3.14159265358979323846;
${lr}
float sampleComposite(float x, float y) { return signalAt(u_composite, x, y, u_res).r; }
float lumaAt(float x, float y) {
  float current = sampleComposite(x, y);
  float previous = sampleComposite(x, y - 1.0);
  float next = sampleComposite(x, y + 1.0);
  if (u_demodulation == 0) return signalAt(u_notch, x, y, u_res).r;
  if (u_demodulation == 1) return (current + previous) * 0.5;
  if (u_demodulation == 2) return current * 0.5 + (previous + next) * 0.25;
  return current;
}
void main() {
  float x = floor(v_uv.x * u_res.x);
  float y = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  float luma = lumaAt(x, y);
  vec2 chroma = vec2(0.0);
  float lineIndex = y * 2.0;
  float phaseIndex = floor(mod(floor(u_frame) + lineIndex, 4.0) * 0.5) * 2.0;
  for (int k = -1; k <= 1; k++) {
    float sx = x + float(k);
    float residual = sampleComposite(sx, y) - lumaAt(sx, y);
    float phase = sx * PI * 0.5 + phaseIndex * PI * 0.5;
    float weight = k == 0 ? 1.0 : 0.5;
    chroma += vec2(cos(phase), sin(phase)) * residual * weight;
  }
  fragColor = vec4(luma, chroma, signalAt(u_composite, x, y, u_res).g);
}
`,hr=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_yiq;
uniform sampler2D u_noise;
uniform sampler2D u_rows;
uniform vec2 u_res;
uniform float u_lumaNoise;
uniform float u_chromaNoise;
uniform float u_chromaPhaseNoise;
uniform float u_chromaPhaseError;
uniform float u_edgeWave;
const float PI = 3.14159265358979323846;
${lr}
vec4 noiseAt(float x, float y) { return texture(u_noise, (vec2(x, y) + 0.5) / u_res); }
vec4 rowAt(float y) { return texture(u_rows, vec2(0.5, (y + 0.5) / u_res.y)); }
void main() {
  float x = floor(v_uv.x * u_res.x);
  float y = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  vec4 row = rowAt(y);
  float shiftedX = x + (row.b / 0.022) * u_edgeWave * 0.5;
  vec4 center = signalAt(u_yiq, shiftedX, y, u_res);
  float luma = center.r;
  vec4 noise = noiseAt(x, y);
  luma += noise.g * u_lumaNoise;
  vec2 chroma = center.gb + noise.ba * u_chromaNoise;
  float phase = (u_chromaPhaseError + row.r * u_chromaPhaseNoise) * PI * 2.0;
  float s = sin(phase); float c = cos(phase);
  chroma = mat2(c, s, -s, c) * chroma;
  fragColor = vec4(luma, chroma, center.a);
}
`,gr=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_accumulator;
uniform vec2 u_res;
uniform float u_luma[17];
uniform float u_i[17];
uniform float u_q[17];
uniform int u_offset;
uniform int u_first;
uniform float u_iAdvance;
uniform float u_qAdvance;
uniform float u_chromaDelayH;
uniform float u_chromaDelayV;
uniform int u_lumaZeroLeft;
uniform int u_iZeroLeft;
uniform int u_qZeroLeft;
${lr}
float lumaAt(float x, float y) {
  if (u_lumaZeroLeft == 1 && x < 0.0) return 0.0;
  return signalAt(u_source, x, y, u_res).r;
}
float iAt(float x, float y) {
  if (u_iZeroLeft == 1 && x < 0.0) return 0.0;
  return signalAt(u_source, x, y, u_res).g;
}
float qAt(float x, float y) {
  if (u_qZeroLeft == 1 && x < 0.0) return 0.0;
  return signalAt(u_source, x, y, u_res).b;
}
void main() {
  float x = floor(v_uv.x * u_res.x);
  float y = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  vec3 value = u_first == 1 ? vec3(0.0) : signalAt(u_accumulator, x, y, u_res).rgb;
  for (int k = 0; k < 17; k++) {
    float delay = float(u_offset + k);
    value.r += lumaAt(x - delay, y) * u_luma[k];
    value.g += iAt(
      x + u_iAdvance + u_chromaDelayH - delay,
      y + u_chromaDelayV) * u_i[k];
    value.b += qAt(
      x + u_qAdvance + u_chromaDelayH - delay,
      y + u_chromaDelayV) * u_q[k];
  }
  fragColor = vec4(value, signalAt(u_source, x, y, u_res).a);
}
`,_r=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_kernel[17];
uniform float u_advance;
uniform int u_zeroLeft;
${lr}
float lumaAt(float x, float y) {
  if (u_zeroLeft == 1 && x < 0.0) return 0.0;
  return signalAt(u_source, x, y, u_res).r;
}
void main() {
  float x = floor(v_uv.x * u_res.x);
  float y = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  vec4 center = signalAt(u_source, x, y, u_res);
  float luma = 0.0;
  for (int k = 0; k < 17; k++) luma += lumaAt(x + u_advance - float(k), y) * u_kernel[k];
  fragColor = vec4(luma, center.gba);
}
`,ei=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_rows;
uniform vec2 u_res;
${lr}
void main() {
  float x = floor(v_uv.x * u_res.x);
  float y = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  vec4 value = signalAt(u_source, x, y, u_res);
  float lost = texture(u_rows, vec2(0.5, (y + 0.5) / u_res.y)).g;
  value.gb *= 1.0 - step(0.5, lost);
  fragColor = value;
}
`,ti=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
${lr}
vec3 yiqToRgb(vec3 c) {
  return vec3(c.x + 0.956 * c.y + 0.619 * c.z,
    c.x - 0.272 * c.y - 0.647 * c.z,
    c.x - 1.106 * c.y + 1.703 * c.z);
}
void main() {
  float x = floor(v_uv.x * u_res.x);
  float y = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  vec4 value = signalAt(u_source, x, y, u_res);
  fragColor = vec4(clamp(yiqToRgb(value.rgb), 0.0, 1.0), value.a);
}
`,ni=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform int u_enabled;
${lr}
void main() {
  float x = floor(v_uv.x * u_res.x);
  float y = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  vec4 value = signalAt(u_source, x, y, u_res);
  if (u_enabled == 1) value.gb = (value.gb + signalAt(u_source, x, y - 1.0, u_res).gb) * 0.5;
  fragColor = value;
}
`,ri=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_upper;
uniform sampler2D u_lower;
uniform vec2 u_res;
uniform float u_upperHeight;
uniform float u_lowerHeight;
uniform int u_mode;
vec4 fieldAt(sampler2D tex, float x, float row, float fieldHeight) {
  float y = clamp(row, 0.0, fieldHeight - 1.0);
  return texture(tex, vec2((x + 0.5) / u_res.x, (fieldHeight - 0.5 - y) / fieldHeight));
}
void main() {
  float x = floor(v_uv.x * u_res.x);
  float y = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  if (u_mode == 4) fragColor = fieldAt(u_upper, x, y, u_upperHeight);
  else if (u_mode == 2) fragColor = fieldAt(u_upper, x, floor(y * 0.5), u_upperHeight);
  else if (u_mode == 3) fragColor = fieldAt(u_lower, x, floor(y * 0.5), u_lowerHeight);
  else if (mod(y, 2.0) < 1.0) fragColor = fieldAt(u_upper, x, floor(y * 0.5), u_upperHeight);
  else fragColor = fieldAt(u_lower, x, floor(y * 0.5), u_lowerHeight);
}
`,ii=null,ai=e=>{let t=e.createTexture();return e.bindTexture(e.TEXTURE_2D,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),t},Y=(e,t,n)=>{e.activeTexture(e.TEXTURE0+n),e.bindTexture(e.TEXTURE_2D,t)},oi=(e,t)=>{let n=new Float32Array(17);return n.set(e.subarray(t,t+17)),n},si=(e,t,n,r)=>{let a=E();if(!a)return null;let{gl:o,canvas:s}=a;if(!f(o,`vhsNtscConformance:probe`,1,1))return null;let c=(e=>ii??={noise:i(e,rt,[`u_seeds`,`u_offsets`]),streams:[ai(e),ai(e)],encode:i(e,ge,[`u_source`,`u_res`,`u_sourceRes`,`u_parity`]),modulate:i(e,fr,[`u_yiq`,`u_res`,`u_frame`,`u_parity`]),compositeEffects:i(e,pr,[`u_composite`,`u_noise`,`u_rows`,`u_res`,`u_sourceRes`,`u_parity`,`u_compositeNoise`,`u_snow`,`u_snowAnisotropy`,`u_headSwitching`,`u_headSwitchingHeight`,`u_trackingNoise`,`u_trackingHeight`]),demodulate:i(e,mr,[`u_composite`,`u_notch`,`u_res`,`u_frame`,`u_parity`,`u_demodulation`]),preTape:i(e,hr,[`u_yiq`,`u_noise`,`u_rows`,`u_res`,`u_lumaNoise`,`u_chromaNoise`,`u_chromaPhaseNoise`,`u_chromaPhaseError`,`u_edgeWave`]),fir:i(e,gr,[`u_source`,`u_accumulator`,`u_res`,`u_luma[0]`,`u_i[0]`,`u_q[0]`,`u_offset`,`u_first`,`u_iAdvance`,`u_qAdvance`,`u_chromaDelayH`,`u_chromaDelayV`,`u_lumaZeroLeft`,`u_iZeroLeft`,`u_qZeroLeft`]),lumaFir:i(e,_r,[`u_source`,`u_res`,`u_kernel[0]`,`u_advance`,`u_zeroLeft`]),chromaLoss:i(e,ei,[`u_source`,`u_rows`,`u_res`]),verticalBlend:i(e,ni,[`u_source`,`u_res`,`u_enabled`]),output:i(e,ti,[`u_source`,`u_res`]),weave:i(e,ri,[`u_upper`,`u_lower`,`u_res`,`u_upperHeight`,`u_lowerHeight`,`u_mode`])})(o),u=T(o);H(s,t,n);let d=V(o,`vhsNtscConformance:source`,t,n);B(o,d,e);let p=[`NONE`,`SP`,`LP`,`EP`][r.tapeSpeed]??`LP`,m=r.filterType===1?`CONSTANT_K`:`BUTTERWORTH`,h=en[p],g=Number.isFinite(r.tapeSharpness)?r.tapeSharpness:.25,_=ln(h.lumaCutoff,m),v=ln(h.chromaCutoff,m),y=p===`NONE`?ln(0,m,17):re(h.lumaCutoff),b=p===`NONE`?ln(0,m,17):fn(h.lumaCutoff,m,g),x=ln(13e5,m),S=ln(6e5,m),C=ln(0,m),w=pn(r.lumaSmear),D=hn(r.ringingFrequency,r.ringingPower,r.ringing),O=mn(.5,2,1,65),A=dn(r.compositeSharpness),j=(e,i,a,s)=>{let p=`vhsNtscConformance:`,m=f(o,`${p}composite`,t,a),g=f(o,`${p}yiq`,t,a),T=f(o,`${p}preTape`,t,a),E=f(o,`${p}ping`,t,a),j=f(o,`${p}pong`,t,a),M=f(o,`${p}noise`,t,a),N=f(o,`${p}rows`,1,a),P=f(o,`${p}final:${s}`,t,a);if(!m||!g||!T||!E||!j||!M||!N||!P)return`${s}`,null;let F=tt(t,a,r.seed,i),I=cr(a,r.seed,i,r.chromaLoss);o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!1),Y(o,c.streams[0],0),o.texImage2D(o.TEXTURE_2D,0,o.RGBA32I,1,a,0,o.RGBA_INTEGER,o.INT,F.seeds),Y(o,c.streams[1],1),o.texImage2D(o.TEXTURE_2D,0,o.RGBA32F,1,a,0,o.RGBA,o.FLOAT,F.offsets),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!0),l(o,M,t,a,c.noise,()=>{Y(o,c.streams[0],0),o.uniform1i(c.noise.uniforms.u_seeds,0),Y(o,c.streams[1],1),o.uniform1i(c.noise.uniforms.u_offsets,1)},u),k(o,N,1,a,I.data),l(o,g,t,a,c.encode,()=>{Y(o,d.tex,0),o.uniform1i(c.encode.uniforms.u_source,0),o.uniform2f(c.encode.uniforms.u_res,t,a),o.uniform2f(c.encode.uniforms.u_sourceRes,t,n),o.uniform1i(c.encode.uniforms.u_parity,e)},u);let L=E;for(let e=0,n=0;e<65;e+=17,n++){let r=n%2==0?E:j,i=n%2==0?j:E;l(o,r,t,a,c.fir,()=>{Y(o,g.tex,0),o.uniform1i(c.fir.uniforms.u_source,0),Y(o,i.tex,1),o.uniform1i(c.fir.uniforms.u_accumulator,1),o.uniform2f(c.fir.uniforms.u_res,t,a),o.uniform1fv(c.fir.uniforms[`u_luma[0]`],oi(O,e)),o.uniform1fv(c.fir.uniforms[`u_i[0]`],oi(x,e)),o.uniform1fv(c.fir.uniforms[`u_q[0]`],oi(S,e)),o.uniform1i(c.fir.uniforms.u_offset,e),o.uniform1i(c.fir.uniforms.u_first,+(n===0)),o.uniform1f(c.fir.uniforms.u_iAdvance,2),o.uniform1f(c.fir.uniforms.u_qAdvance,4),o.uniform1f(c.fir.uniforms.u_chromaDelayH,0),o.uniform1f(c.fir.uniforms.u_chromaDelayV,0),o.uniform1i(c.fir.uniforms.u_lumaZeroLeft,0),o.uniform1i(c.fir.uniforms.u_iZeroLeft,1),o.uniform1i(c.fir.uniforms.u_qZeroLeft,1)},u),L=r}l(o,m,t,a,c.modulate,()=>{Y(o,L.tex,0),o.uniform1i(c.modulate.uniforms.u_yiq,0),o.uniform2f(c.modulate.uniforms.u_res,t,a),o.uniform1f(c.modulate.uniforms.u_frame,i),o.uniform1i(c.modulate.uniforms.u_parity,e)},u),l(o,T,t,a,c.lumaFir,()=>{Y(o,m.tex,0),o.uniform1i(c.lumaFir.uniforms.u_source,0),o.uniform2f(c.lumaFir.uniforms.u_res,t,a),o.uniform1fv(c.lumaFir.uniforms[`u_kernel[0]`],A),o.uniform1f(c.lumaFir.uniforms.u_advance,0),o.uniform1i(c.lumaFir.uniforms.u_zeroLeft,1)},u),l(o,g,t,a,c.compositeEffects,()=>{Y(o,T.tex,0),o.uniform1i(c.compositeEffects.uniforms.u_composite,0),Y(o,M.tex,1),o.uniform1i(c.compositeEffects.uniforms.u_noise,1),Y(o,N.tex,2),o.uniform1i(c.compositeEffects.uniforms.u_rows,2),o.uniform2f(c.compositeEffects.uniforms.u_res,t,a),o.uniform2f(c.compositeEffects.uniforms.u_sourceRes,t,n),o.uniform1i(c.compositeEffects.uniforms.u_parity,e),o.uniform1f(c.compositeEffects.uniforms.u_compositeNoise,r.compositeNoise),o.uniform1f(c.compositeEffects.uniforms.u_snow,r.snow),o.uniform1f(c.compositeEffects.uniforms.u_snowAnisotropy,r.snowAnisotropy),o.uniform1f(c.compositeEffects.uniforms.u_headSwitching,r.headSwitching),o.uniform1f(c.compositeEffects.uniforms.u_headSwitchingHeight,r.headSwitchingHeight),o.uniform1f(c.compositeEffects.uniforms.u_trackingNoise,r.trackingNoise),o.uniform1f(c.compositeEffects.uniforms.u_trackingHeight,r.trackingHeight)},u);let R=E;for(let e=0,n=0;e<65;e+=17,n++){let r=n%2==0?E:j,i=n%2==0?j:E;l(o,r,t,a,c.fir,()=>{Y(o,g.tex,0),o.uniform1i(c.fir.uniforms.u_source,0),Y(o,i.tex,1),o.uniform1i(c.fir.uniforms.u_accumulator,1),o.uniform2f(c.fir.uniforms.u_res,t,a),o.uniform1fv(c.fir.uniforms[`u_luma[0]`],oi(O,e)),o.uniform1fv(c.fir.uniforms[`u_i[0]`],oi(C,e)),o.uniform1fv(c.fir.uniforms[`u_q[0]`],oi(C,e)),o.uniform1i(c.fir.uniforms.u_offset,e),o.uniform1i(c.fir.uniforms.u_first,+(n===0)),o.uniform1f(c.fir.uniforms.u_iAdvance,0),o.uniform1f(c.fir.uniforms.u_qAdvance,0),o.uniform1f(c.fir.uniforms.u_chromaDelayH,0),o.uniform1f(c.fir.uniforms.u_chromaDelayV,0),o.uniform1i(c.fir.uniforms.u_lumaZeroLeft,1),o.uniform1i(c.fir.uniforms.u_iZeroLeft,1),o.uniform1i(c.fir.uniforms.u_qZeroLeft,1)},u),R=r}l(o,m,t,a,c.demodulate,()=>{Y(o,g.tex,0),o.uniform1i(c.demodulate.uniforms.u_composite,0),Y(o,R.tex,1),o.uniform1i(c.demodulate.uniforms.u_notch,1),o.uniform2f(c.demodulate.uniforms.u_res,t,a),o.uniform1f(c.demodulate.uniforms.u_frame,i),o.uniform1i(c.demodulate.uniforms.u_parity,e),o.uniform1i(c.demodulate.uniforms.u_demodulation,r.demodulation)},u),l(o,g,t,a,c.lumaFir,()=>{Y(o,m.tex,0),o.uniform1i(c.lumaFir.uniforms.u_source,0),o.uniform2f(c.lumaFir.uniforms.u_res,t,a),o.uniform1fv(c.lumaFir.uniforms[`u_kernel[0]`],w),o.uniform1f(c.lumaFir.uniforms.u_advance,0),o.uniform1i(c.lumaFir.uniforms.u_zeroLeft,1)},u),l(o,m,t,a,c.lumaFir,()=>{Y(o,g.tex,0),o.uniform1i(c.lumaFir.uniforms.u_source,0),o.uniform2f(c.lumaFir.uniforms.u_res,t,a),o.uniform1fv(c.lumaFir.uniforms[`u_kernel[0]`],D),o.uniform1f(c.lumaFir.uniforms.u_advance,1),o.uniform1i(c.lumaFir.uniforms.u_zeroLeft,0)},u),l(o,T,t,a,c.preTape,()=>{Y(o,m.tex,0),o.uniform1i(c.preTape.uniforms.u_yiq,0),Y(o,M.tex,1),o.uniform1i(c.preTape.uniforms.u_noise,1),Y(o,N.tex,2),o.uniform1i(c.preTape.uniforms.u_rows,2),o.uniform2f(c.preTape.uniforms.u_res,t,a),o.uniform1f(c.preTape.uniforms.u_lumaNoise,r.lumaNoise),o.uniform1f(c.preTape.uniforms.u_chromaNoise,r.chromaNoise),o.uniform1f(c.preTape.uniforms.u_chromaPhaseNoise,r.chromaPhaseNoise),o.uniform1f(c.preTape.uniforms.u_chromaPhaseError,r.chromaPhaseError),o.uniform1f(c.preTape.uniforms.u_edgeWave,r.edgeWave)},u);let z=E;for(let e=0,n=0;e<65;e+=17,n++){let i=n%2==0?E:j,s=n%2==0?j:E;l(o,i,t,a,c.fir,()=>{Y(o,T.tex,0),o.uniform1i(c.fir.uniforms.u_source,0),Y(o,s.tex,1),o.uniform1i(c.fir.uniforms.u_accumulator,1),o.uniform2f(c.fir.uniforms.u_res,t,a),o.uniform1fv(c.fir.uniforms[`u_luma[0]`],oi(_,e)),o.uniform1fv(c.fir.uniforms[`u_i[0]`],oi(v,e)),o.uniform1fv(c.fir.uniforms[`u_q[0]`],oi(v,e)),o.uniform1i(c.fir.uniforms.u_offset,e),o.uniform1i(c.fir.uniforms.u_first,+(n===0)),o.uniform1f(c.fir.uniforms.u_iAdvance,h.chromaDelay),o.uniform1f(c.fir.uniforms.u_qAdvance,h.chromaDelay),o.uniform1f(c.fir.uniforms.u_chromaDelayH,r.chromaDelayH),o.uniform1f(c.fir.uniforms.u_chromaDelayV,r.chromaDelayV),o.uniform1i(c.fir.uniforms.u_lumaZeroLeft,1),o.uniform1i(c.fir.uniforms.u_iZeroLeft,1),o.uniform1i(c.fir.uniforms.u_qZeroLeft,1)},u),z=i}l(o,g,t,a,c.lumaFir,()=>{Y(o,z.tex,0),o.uniform1i(c.lumaFir.uniforms.u_source,0),o.uniform2f(c.lumaFir.uniforms.u_res,t,a),o.uniform1fv(c.lumaFir.uniforms[`u_kernel[0]`],y),o.uniform1f(c.lumaFir.uniforms.u_advance,0),o.uniform1i(c.lumaFir.uniforms.u_zeroLeft,1)},u),l(o,T,t,a,c.chromaLoss,()=>{Y(o,g.tex,0),o.uniform1i(c.chromaLoss.uniforms.u_source,0),Y(o,N.tex,1),o.uniform1i(c.chromaLoss.uniforms.u_rows,1),o.uniform2f(c.chromaLoss.uniforms.u_res,t,a)},u),l(o,g,t,a,c.lumaFir,()=>{Y(o,T.tex,0),o.uniform1i(c.lumaFir.uniforms.u_source,0),o.uniform2f(c.lumaFir.uniforms.u_res,t,a),o.uniform1fv(c.lumaFir.uniforms[`u_kernel[0]`],b),o.uniform1f(c.lumaFir.uniforms.u_advance,0),o.uniform1i(c.lumaFir.uniforms.u_zeroLeft,1)},u),l(o,T,t,a,c.verticalBlend,()=>{Y(o,g.tex,0),o.uniform1i(c.verticalBlend.uniforms.u_source,0),o.uniform2f(c.verticalBlend.uniforms.u_res,t,a),o.uniform1i(c.verticalBlend.uniforms.u_enabled,+!!r.chromaVertBlend)},u);let ee=E;for(let e=0,n=0;e<65;e+=17,n++){let r=n%2==0?E:j,i=n%2==0?j:E;l(o,r,t,a,c.fir,()=>{Y(o,T.tex,0),o.uniform1i(c.fir.uniforms.u_source,0),Y(o,i.tex,1),o.uniform1i(c.fir.uniforms.u_accumulator,1),o.uniform2f(c.fir.uniforms.u_res,t,a),o.uniform1fv(c.fir.uniforms[`u_luma[0]`],oi(C,e)),o.uniform1fv(c.fir.uniforms[`u_i[0]`],oi(x,e)),o.uniform1fv(c.fir.uniforms[`u_q[0]`],oi(S,e)),o.uniform1i(c.fir.uniforms.u_offset,e),o.uniform1i(c.fir.uniforms.u_first,+(n===0)),o.uniform1f(c.fir.uniforms.u_iAdvance,2),o.uniform1f(c.fir.uniforms.u_qAdvance,4),o.uniform1f(c.fir.uniforms.u_chromaDelayH,0),o.uniform1f(c.fir.uniforms.u_chromaDelayV,0),o.uniform1i(c.fir.uniforms.u_lumaZeroLeft,1),o.uniform1i(c.fir.uniforms.u_iZeroLeft,1),o.uniform1i(c.fir.uniforms.u_qZeroLeft,1)},u),ee=r}return l(o,P,t,a,c.output,()=>{Y(o,ee.tex,0),o.uniform1i(c.output.uniforms.u_source,0),o.uniform2f(c.output.uniforms.u_res,t,a)},u),P};if(r.fieldMode===1){let e=j(-1,r.frame,n,`progressive`);if(!e)return null;l(o,null,t,n,c.weave,()=>{Y(o,e.tex,0),o.uniform1i(c.weave.uniforms.u_upper,0),Y(o,e.tex,1),o.uniform1i(c.weave.uniforms.u_lower,1),o.uniform2f(c.weave.uniforms.u_res,t,n),o.uniform1f(c.weave.uniforms.u_upperHeight,n),o.uniform1f(c.weave.uniforms.u_lowerHeight,n),o.uniform1i(c.weave.uniforms.u_mode,4)},u)}else{let e=Math.ceil(n/2),i=Math.max(1,Math.floor(n/2)),a=r.frame*2,s=r.frame*2+1,d=j(0,a,e,`upper`),f=j(1,s,i,`lower`);if(!d||!f)return null;l(o,null,t,n,c.weave,()=>{Y(o,d.tex,0),o.uniform1i(c.weave.uniforms.u_upper,0),Y(o,f.tex,1),o.uniform1i(c.weave.uniforms.u_lower,1),o.uniform2f(c.weave.uniforms.u_res,t,n),o.uniform1f(c.weave.uniforms.u_upperHeight,e),o.uniform1f(c.weave.uniforms.u_lowerHeight,i),o.uniform1i(c.weave.uniforms.u_mode,r.fieldMode)},u)}return N(s,t,n)};R(()=>{ii=null});var ci=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_frame;
uniform float u_seed;
uniform int u_fieldMode;
uniform float u_compositeSharpness;
uniform float u_compositeNoise;
uniform float u_snow;
uniform float u_snowAnisotropy;
uniform float u_headSwitching;
uniform float u_headSwitchingHeight;
uniform float u_trackingNoise;
uniform float u_trackingHeight;

const float PI = 3.14159265358979323846;

float hash(vec2 p) {
  p += vec2(u_seed * 0.1031, u_seed * 0.11369);
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

vec3 rgbToYiq(vec3 c) {
  return vec3(
    dot(c, vec3(0.299, 0.587, 0.114)),
    dot(c, vec3(0.5959, -0.2746, -0.3213)),
    dot(c, vec3(0.2115, -0.5227, 0.3112))
  );
}

vec4 sourceAt(float x, float y) {
  vec2 cp = clamp(vec2(x, y), vec2(0.0), u_res - vec2(1.0));
  return texture(u_source, vec2(cp.x + 0.5, u_res.y - 0.5 - cp.y) / u_res);
}

float fieldSourceY(float y) {
  if (u_fieldMode == 2) {
    return clamp(floor(y * 0.5) * 2.0, 0.0, u_res.y - 1.0);
  }
  if (u_fieldMode == 3) {
    return clamp(floor(y * 0.5) * 2.0 + 1.0, 0.0, u_res.y - 1.0);
  }
  return y;
}

float smoothLineNoise(float y, float speed, float seed) {
  seed += u_seed * 0.0073;
  float a = sin(y * 0.071 + u_frame * speed + seed);
  float b = sin(y * 0.019 - u_frame * speed * 0.37 + seed * 2.3);
  float c = sin(y * 0.233 + u_frame * speed * 0.11 + seed * 4.7);
  return a * 0.58 + b * 0.29 + c * 0.13;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  float sy = fieldSourceY(y);

  float headHeight = max(u_headSwitchingHeight, 1.0);
  float headT = clamp((y - (u_res.y - headHeight)) / headHeight, 0.0, 1.0);
  float headShift = pow(headT, 1.5) * u_headSwitching
    * (0.82 + hash(vec2(floor(u_frame * 0.5), y)) * 0.36);

  float trackingHeight = max(u_trackingHeight, 1.0);
  float trackingT = clamp((y - (u_res.y - trackingHeight)) / trackingHeight, 0.0, 1.0);
  float trackingShift = smoothLineNoise(y, 0.31, 9.1)
    * u_trackingNoise * trackingT * trackingT;

  float warpedX = x + headShift + trackingShift;
  vec4 center = sourceAt(warpedX, sy);
  vec3 centerYiq = rgbToYiq(center.rgb);

  vec2 chroma = vec2(0.0);
  float chromaWeight = 0.0;
  for (int k = -3; k <= 3; k++) {
    float weight = 4.0 - abs(float(k));
    chroma += rgbToYiq(sourceAt(warpedX + float(k), sy).rgb).yz * weight;
    chromaWeight += weight;
  }
  chroma /= chromaWeight;

  float neighborY = (
    rgbToYiq(sourceAt(warpedX - 1.0, sy).rgb).x
    + rgbToYiq(sourceAt(warpedX + 1.0, sy).rgb).x
  ) * 0.5;
  float luma = centerYiq.x + (centerYiq.x - neighborY) * u_compositeSharpness * 0.18;

  float phaseLine = u_fieldMode == 1 ? y : floor(y * 0.5);
  float framePhase = u_fieldMode == 0 ? floor(u_frame) : 0.0;
  float linePhase = mod(phaseLine + framePhase, 2.0) * PI;
  float carrierPhase = warpedX * (PI * 0.5) + linePhase;
  float composite = luma + chroma.x * cos(carrierPhase) + chroma.y * sin(carrierPhase);

  float broadNoise = smoothLineNoise(y + x * 0.025, 0.43, 17.0);
  composite += broadNoise * u_compositeNoise * 0.12;
  composite += (hash(vec2(x + u_frame * 31.0, y)) - 0.5) * u_compositeNoise * 0.08;

  float lineSnow = hash(vec2(y, floor(u_frame * 0.75) + 29.0));
  float pixelSnow = hash(vec2(floor(x * 0.25), y + u_frame * 13.0));
  float snowGate = mix(pixelSnow, lineSnow, u_snowAnisotropy);
  if (snowGate < u_snow * 0.12) {
    float transient = hash(vec2(x * 1.73 + 7.0, y + u_frame * 43.0));
    composite += (transient * 2.0 - 0.65) * 0.9;
  }

  float packedSignal = clamp(composite * 0.25 + 0.5, 0.0, 1.0);
  fragColor = vec4(packedSignal, centerYiq.x, 0.0, center.a);
}
`,li=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_composite;
uniform vec2 u_res;
uniform float u_frame;
uniform int u_fieldMode;
uniform int u_demodulation;

const float PI = 3.14159265358979323846;
const float IQ_PACK = 0.72;

vec4 packedAt(float x, float y) {
  vec2 cp = clamp(vec2(x, y), vec2(0.0), u_res - vec2(1.0));
  return texture(u_composite, vec2(cp.x + 0.5, u_res.y - 0.5 - cp.y) / u_res);
}

float signalAt(float x, float y) {
  return (packedAt(x, y).r - 0.5) * 4.0;
}

float notchLuma(float x, float y) {
  return signalAt(x, y) * 0.5
    + (signalAt(x - 2.0, y) + signalAt(x + 2.0, y)) * 0.25;
}

float lumaAt(float x, float y) {
  float current = signalAt(x, y);
  float lineStep = u_fieldMode == 1 ? 1.0 : 2.0;
  float prevY = y >= lineStep ? y - lineStep : y + lineStep;
  float nextY = y + lineStep < u_res.y ? y + lineStep : y - lineStep;
  if (u_demodulation == 1) {
    return (current + signalAt(x, prevY)) * 0.5;
  }
  if (u_demodulation == 2) {
    return current * 0.5
      + signalAt(x, prevY) * 0.25
      + signalAt(x, nextY) * 0.25;
  }
  return notchLuma(x, y);
}

float carrierPhase(float x, float y) {
  float phaseLine = u_fieldMode == 1 ? y : floor(y * 0.5);
  float framePhase = u_fieldMode == 0 ? floor(u_frame) : 0.0;
  float linePhase = mod(phaseLine + framePhase, 2.0) * PI;
  return x * (PI * 0.5) + linePhase;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  float luma = lumaAt(x, y);

  vec2 chroma = vec2(0.0);
  for (int k = -1; k <= 1; k++) {
    float fk = float(k);
    float weight = k == 0 ? 1.0 : 0.5;
    float sx = x + fk;
    float residual = signalAt(sx, y) - lumaAt(sx, y);
    float phase = carrierPhase(sx, y);
    chroma += vec2(cos(phase), sin(phase)) * residual * weight;
  }

  fragColor = vec4(
    clamp(luma, 0.0, 1.0),
    clamp(chroma.x * IQ_PACK + 0.5, 0.0, 1.0),
    clamp(chroma.y * IQ_PACK + 0.5, 0.0, 1.0),
    packedAt(x, y).a
  );
}
`,ui=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_yiq;
uniform vec2 u_res;
uniform float u_frame;
uniform float u_seed;
uniform int u_filterType;
uniform int u_lumaRadius;
uniform int u_chromaRadius;
uniform float u_tapeChromaDelay;
uniform float u_chromaDelayH;
uniform float u_chromaDelayV;
uniform bool u_chromaVertBlend;
uniform float u_chromaLoss;
uniform float u_chromaPhaseNoise;
uniform float u_chromaPhaseError;
uniform float u_lumaSmear;
uniform float u_ringing;
uniform float u_lumaNoise;
uniform float u_chromaNoise;
uniform float u_edgeWave;

const float PI = 3.14159265358979323846;
const float IQ_PACK = 0.72;

float hash(vec2 p) {
  p += vec2(u_seed * 0.1031, u_seed * 0.11369);
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

vec4 packedAt(float x, float y) {
  vec2 cp = clamp(vec2(x, y), vec2(0.0), u_res - vec2(1.0));
  return texture(u_yiq, vec2(cp.x + 0.5, u_res.y - 0.5 - cp.y) / u_res);
}

vec3 yiqAt(float x, float y) {
  vec3 p = packedAt(x, y).rgb;
  return vec3(p.r, (p.g - 0.5) / IQ_PACK, (p.b - 0.5) / IQ_PACK);
}

vec3 yiqToRgb(vec3 c) {
  return vec3(
    c.x + 0.956 * c.y + 0.619 * c.z,
    c.x - 0.272 * c.y - 0.647 * c.z,
    c.x - 1.106 * c.y + 1.703 * c.z
  );
}

float tapWeight(int k, int radius) {
  if (radius == 0) return k == 0 ? 1.0 : 0.0;
  float distance = abs(float(k));
  if (distance > float(radius)) return 0.0;
  if (u_filterType == 1) {
    return exp(-distance / max(float(radius) * 0.52, 0.5));
  }
  float normalized = distance / (float(radius) + 1.0);
  return 1.0 / (1.0 + pow(normalized * 2.1, 4.0));
}

float edgeShiftForLine(float y) {
  float seedPhase = u_seed * 0.0073;
  float a = sin(y * 0.071 + u_frame * 0.055 + 1.7 + seedPhase);
  float b = sin(y * 0.019 - u_frame * 0.02035 + 3.91 + seedPhase * 2.3);
  float c = sin(y * 0.233 + u_frame * 0.00605 + 7.99 + seedPhase * 4.7);
  return (a * 0.58 + b * 0.29 + c * 0.13) * u_edgeWave;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float luma = 0.0;
  float lumaWeight = 0.0;
  vec2 chroma = vec2(0.0);
  float chromaWeight = 0.0;
  float baseX = x + edgeShiftForLine(y);
  float chromaX = baseX + u_tapeChromaDelay + u_chromaDelayH;
  float chromaY = y + u_chromaDelayV;

  for (int k = -8; k <= 8; k++) {
    float lw = tapWeight(k, u_lumaRadius);
    float cw = tapWeight(k, u_chromaRadius);
    luma += yiqAt(baseX + float(k), y).x * lw;
    chroma += yiqAt(chromaX + float(k), chromaY).yz * cw;
    lumaWeight += lw;
    chromaWeight += cw;
  }
  luma /= max(lumaWeight, 0.0001);
  chroma /= max(chromaWeight, 0.0001);

  if (u_chromaVertBlend) {
    vec2 above = vec2(0.0);
    float aboveWeight = 0.0;
    for (int k = -8; k <= 8; k++) {
      float cw = tapWeight(k, u_chromaRadius);
      above += yiqAt(chromaX + float(k), chromaY - 1.0).yz * cw;
      aboveWeight += cw;
    }
    chroma = mix(chroma, above / max(aboveWeight, 0.0001), 0.5);
  }

  float smear1 = yiqAt(baseX - 1.0, y).x;
  float smear2 = yiqAt(baseX - 2.0, y).x;
  luma = mix(luma, luma * 0.55 + smear1 * 0.30 + smear2 * 0.15, u_lumaSmear);

  float leftY = yiqAt(baseX - 1.0, y).x;
  float rightY = yiqAt(baseX + 1.0, y).x;
  luma += (luma - (leftY + rightY) * 0.5) * u_ringing * 0.65;

  if (hash(vec2(y, floor(u_frame) + 113.0)) < u_chromaLoss) {
    chroma = vec2(0.0);
  }

  float phase = u_chromaPhaseError * PI * 2.0
    + (hash(vec2(y * 0.37, floor(u_frame * 0.5) + 47.0)) - 0.5)
      * 2.0 * u_chromaPhaseNoise * PI * 2.0;
  float cp = cos(phase);
  float sp = sin(phase);
  chroma = mat2(cp, sp, -sp, cp) * chroma;

  luma += (hash(vec2(x + u_frame * 17.0, y * 1.7)) - 0.5) * u_lumaNoise * 0.16;
  float chromaGrain = hash(vec2(floor(x * 0.25) + u_frame * 5.0, y + 83.0)) - 0.5;
  chroma += vec2(chromaGrain, -chromaGrain * 0.63) * u_chromaNoise * 0.18;

  vec3 rgb = clamp(yiqToRgb(vec3(luma, chroma)), 0.0, 1.0);
  fragColor = vec4(rgb, packedAt(x, y).a);
}
`,di=null,fi=(e,t,n,r)=>{try{let i=si(e,t,n,r);if(i)return i}catch(e){e instanceof Error&&e.message,console.warn(`VHS / NTSC float conformance path failed; using RGBA8 fallback`,e)}let a=E();if(!a)return null;let{gl:o,canvas:s}=a,c=(e=>di||={composite:i(e,ci,[`u_source`,`u_res`,`u_frame`,`u_seed`,`u_fieldMode`,`u_compositeSharpness`,`u_compositeNoise`,`u_snow`,`u_snowAnisotropy`,`u_headSwitching`,`u_headSwitchingHeight`,`u_trackingNoise`,`u_trackingHeight`]),demodulate:i(e,li,[`u_composite`,`u_res`,`u_frame`,`u_fieldMode`,`u_demodulation`]),tape:i(e,ui,[`u_yiq`,`u_res`,`u_frame`,`u_seed`,`u_filterType`,`u_lumaRadius`,`u_chromaRadius`,`u_tapeChromaDelay`,`u_chromaDelayH`,`u_chromaDelayV`,`u_chromaVertBlend`,`u_chromaLoss`,`u_chromaPhaseNoise`,`u_chromaPhaseError`,`u_lumaSmear`,`u_ringing`,`u_lumaNoise`,`u_chromaNoise`,`u_edgeWave`])})(o),u=T(o);H(s,t,n);let d=V(o,`vhsNtsc:source`,t,n),f=V(o,`vhsNtsc:composite`,t,n),p=V(o,`vhsNtsc:yiq`,t,n);return B(o,d,e),l(o,f,t,n,c.composite,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(c.composite.uniforms.u_source,0),o.uniform2f(c.composite.uniforms.u_res,t,n),o.uniform1f(c.composite.uniforms.u_frame,r.frame),o.uniform1f(c.composite.uniforms.u_seed,r.seed),o.uniform1i(c.composite.uniforms.u_fieldMode,r.fieldMode),o.uniform1f(c.composite.uniforms.u_compositeSharpness,r.compositeSharpness),o.uniform1f(c.composite.uniforms.u_compositeNoise,r.compositeNoise),o.uniform1f(c.composite.uniforms.u_snow,r.snow),o.uniform1f(c.composite.uniforms.u_snowAnisotropy,r.snowAnisotropy),o.uniform1f(c.composite.uniforms.u_headSwitching,r.headSwitching),o.uniform1f(c.composite.uniforms.u_headSwitchingHeight,r.headSwitchingHeight),o.uniform1f(c.composite.uniforms.u_trackingNoise,r.trackingNoise),o.uniform1f(c.composite.uniforms.u_trackingHeight,r.trackingHeight)},u),l(o,p,t,n,c.demodulate,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,f.tex),o.uniform1i(c.demodulate.uniforms.u_composite,0),o.uniform2f(c.demodulate.uniforms.u_res,t,n),o.uniform1f(c.demodulate.uniforms.u_frame,r.frame),o.uniform1i(c.demodulate.uniforms.u_fieldMode,r.fieldMode),o.uniform1i(c.demodulate.uniforms.u_demodulation,r.demodulation)},u),l(o,null,t,n,c.tape,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,p.tex),o.uniform1i(c.tape.uniforms.u_yiq,0),o.uniform2f(c.tape.uniforms.u_res,t,n),o.uniform1f(c.tape.uniforms.u_frame,r.frame),o.uniform1f(c.tape.uniforms.u_seed,r.seed),o.uniform1i(c.tape.uniforms.u_filterType,r.filterType),o.uniform1i(c.tape.uniforms.u_lumaRadius,r.lumaRadius),o.uniform1i(c.tape.uniforms.u_chromaRadius,r.chromaRadius),o.uniform1f(c.tape.uniforms.u_tapeChromaDelay,r.tapeChromaDelay),o.uniform1f(c.tape.uniforms.u_chromaDelayH,r.chromaDelayH),o.uniform1f(c.tape.uniforms.u_chromaDelayV,r.chromaDelayV),o.uniform1i(c.tape.uniforms.u_chromaVertBlend,+!!r.chromaVertBlend),o.uniform1f(c.tape.uniforms.u_chromaLoss,r.chromaLoss),o.uniform1f(c.tape.uniforms.u_chromaPhaseNoise,r.chromaPhaseNoise),o.uniform1f(c.tape.uniforms.u_chromaPhaseError,r.chromaPhaseError),o.uniform1f(c.tape.uniforms.u_lumaSmear,r.lumaSmear),o.uniform1f(c.tape.uniforms.u_ringing,r.ringing),o.uniform1f(c.tape.uniforms.u_lumaNoise,r.lumaNoise),o.uniform1f(c.tape.uniforms.u_chromaNoise,r.chromaNoise),o.uniform1f(c.tape.uniforms.u_edgeWave,r.edgeWave)},u),N(s,t,n)},X={tapeSpeed:{type:e,options:[{name:`SP (best quality)`,value:`SP`},{name:`LP`,value:`LP`},{name:`EP / SLP (softest)`,value:`EP`},{name:`Composite only`,value:`NONE`}],default:`LP`,desc:`VHS recording speed; slower modes reduce luma/chroma bandwidth and increase color delay`},fieldMode:{type:e,options:[{name:`Interleaved`,value:`INTERLEAVED`},{name:`Both / progressive`,value:`BOTH`},{name:`Upper field`,value:`UPPER`},{name:`Lower field`,value:`LOWER`}],default:`INTERLEAVED`,desc:`How scanline fields drive carrier phase and source-line selection`},filterType:{type:e,options:[{name:`Butterworth (sharper)`,value:`BUTTERWORTH`},{name:`Constant K (blurrier)`,value:`CONSTANT_K`}],default:`BUTTERWORTH`,desc:`Shape of the luma and chroma bandwidth filters`},demodulation:{type:e,options:[{name:`Notch`,value:`NOTCH`,desc:`Simple, with crawling dots on color edges.`},{name:`One-line comb`,value:`ONE_LINE_COMB`,desc:`Fewer crawling dots, with slight vertical blur.`},{name:`Two-line comb`,value:`TWO_LINE_COMB`,desc:`Fewest crawling dots, with more vertical blur.`}],default:`NOTCH`,desc:`NTSC luma/chroma separation method; comb filters suppress dot crawl at the cost of vertical blending`},compositeSharpness:{type:r,range:[0,2],step:.05,default:1,desc:`Pre-emphasis applied before composite modulation`},compositeNoise:{type:r,range:[0,1],step:.01,default:.05,desc:`Noise injected into the modulated composite waveform`},snow:{type:r,range:[0,.1],step:25e-5,default:25e-5,desc:`Sparse RF transients and white speckles`},snowAnisotropy:{type:r,range:[0,1],step:.01,default:.5,desc:`Clump snow into horizontal tape lines`},headSwitching:{type:r,range:[0,160],step:1,default:72,desc:`Horizontal displacement in the bottom head-switching band`},headSwitchingHeight:{type:r,range:[0,64],step:1,default:8,desc:`Height of the bottom head-switching band`},trackingNoise:{type:r,range:[0,60],step:1,default:15,desc:`Wavy time-base error near the bottom of the image`},trackingHeight:{type:r,range:[0,96],step:1,default:12,desc:`Height of the tracking disturbance region`},edgeWave:{type:r,range:[0,8],step:.1,default:.5,desc:`Slow whole-frame VHS edge waviness`},lumaSmear:{type:r,range:[0,1],step:.01,default:.5,desc:`Asymmetric horizontal luminance smear`},tapeSharpness:{type:r,range:[0,1],step:.01,default:.25,desc:`ntsc-rs VHS luma sharpen stage, applied after tape filtering and chroma loss`},ringing:{type:r,range:[0,8],step:.1,default:4,desc:`ntsc-rs ringing intensity applied through a calibrated notch filter`},ringingFrequency:{type:r,range:[0,1],step:.01,default:.45,desc:`Normalized frequency of the ntsc-rs luma ringing notch`},ringingPower:{type:r,range:[.25,8],step:.25,default:4,desc:`Quality factor (power) of the ntsc-rs luma ringing notch`},lumaNoise:{type:r,range:[0,1],step:.01,default:.01,desc:`Noise added after luma demodulation`},chromaNoise:{type:r,range:[0,1],step:.01,default:.1,desc:`Low-frequency noise in the decoded color signal`},chromaPhaseNoise:{type:r,range:[0,1],step:.001,default:.001,desc:`Random per-line hue flutter from chroma carrier timing error`},chromaPhaseError:{type:r,range:[-1,1],step:.01,default:0,desc:`Constant chroma phase error, expressed as a half-turn`},chromaDelayH:{type:r,range:[-12,12],step:.5,default:0,desc:`Additional horizontal chroma delay in pixels`},chromaDelayV:{type:r,range:[-4,4],step:1,default:0,desc:`Additional vertical chroma delay in scanlines`},chromaLoss:{type:r,range:[0,.25],step:25e-6,default:25e-6,desc:`Probability that a scanline loses all color`},chromaVertBlend:{type:G,default:!0,desc:`Blend each chroma scanline with the preceding line as VHS does`},randomSeed:{type:r,range:[0,9999],step:1,default:0,desc:`Deterministic noise and defect seed`},animSpeed:{type:r,rate:!0,range:[1,30],step:1,default:12,desc:`Preview animation frame rate`},animate:{type:ae,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:W,default:n,desc:`Optional output palette and quantization`}},pi={tapeSpeed:X.tapeSpeed.default,fieldMode:X.fieldMode.default,filterType:X.filterType.default,demodulation:X.demodulation.default,compositeSharpness:X.compositeSharpness.default,compositeNoise:X.compositeNoise.default,snow:X.snow.default,snowAnisotropy:X.snowAnisotropy.default,headSwitching:X.headSwitching.default,headSwitchingHeight:X.headSwitchingHeight.default,trackingNoise:X.trackingNoise.default,trackingHeight:X.trackingHeight.default,edgeWave:X.edgeWave.default,lumaSmear:X.lumaSmear.default,tapeSharpness:X.tapeSharpness.default,ringing:X.ringing.default,ringingFrequency:X.ringingFrequency.default,ringingPower:X.ringingPower.default,lumaNoise:X.lumaNoise.default,chromaNoise:X.chromaNoise.default,chromaPhaseNoise:X.chromaPhaseNoise.default,chromaPhaseError:X.chromaPhaseError.default,chromaDelayH:X.chromaDelayH.default,chromaDelayV:X.chromaDelayV.default,chromaLoss:X.chromaLoss.default,chromaVertBlend:X.chromaVertBlend.default,randomSeed:X.randomSeed.default,animSpeed:X.animSpeed.default,palette:{...X.palette.default,options:{levels:256}}},mi={INTERLEAVED:0,BOTH:1,UPPER:2,LOWER:3},hi={BUTTERWORTH:0,CONSTANT_K:1},gi={NOTCH:0,ONE_LINE_COMB:1,TWO_LINE_COMB:2},_i={NONE:{id:0,lumaRadius:0,chromaRadius:0,chromaDelay:0},SP:{id:1,lumaRadius:1,chromaRadius:4,chromaDelay:4},LP:{id:2,lumaRadius:2,chromaRadius:6,chromaDelay:5},EP:{id:3,lumaRadius:3,chromaRadius:8,chromaDelay:6}},ea=L({name:`VHS / NTSC`,func:(e,t=pi)=>{let n=e.width,r=e.height,i=_i[t.tapeSpeed]??_i.LP,a=fi(e,n,r,{frame:Number(t._frameIndex??0),seed:t.randomSeed,fieldMode:mi[t.fieldMode]??mi.INTERLEAVED,filterType:hi[t.filterType]??hi.BUTTERWORTH,demodulation:gi[t.demodulation]??gi.NOTCH,tapeSpeed:i.id,lumaRadius:i.lumaRadius,chromaRadius:i.chromaRadius,tapeChromaDelay:i.chromaDelay,compositeSharpness:t.compositeSharpness,compositeNoise:t.compositeNoise,snow:t.snow,snowAnisotropy:t.snowAnisotropy,headSwitching:t.headSwitching,headSwitchingHeight:t.headSwitchingHeight,trackingNoise:t.trackingNoise,trackingHeight:t.trackingHeight,edgeWave:t.edgeWave,chromaDelayH:t.chromaDelayH,chromaDelayV:t.chromaDelayV,chromaVertBlend:t.chromaVertBlend,chromaLoss:t.chromaLoss,chromaPhaseNoise:t.chromaPhaseNoise,chromaPhaseError:t.chromaPhaseError,lumaSmear:t.lumaSmear,tapeSharpness:Number.isFinite(t.tapeSharpness)?t.tapeSharpness:pi.tapeSharpness,ringing:t.ringing,ringingFrequency:Number.isFinite(t.ringingFrequency)?t.ringingFrequency:pi.ringingFrequency,ringingPower:Number.isFinite(t.ringingPower)?t.ringingPower:pi.ringingPower,lumaNoise:t.lumaNoise,chromaNoise:t.chromaNoise});if(!a)return e;let o=K(t.palette),s=o?a:d(a,n,r,t.palette);return U(`VHS / NTSC`,`WebGL2`,`${t.tapeSpeed}+${t.demodulation}${o?``:`+palettePass`}`),s??e},options:pi,optionTypes:X,defaults:pi,temporal:!0,requiresGL:!0}),ta={flashProbability:{type:r,range:[0,1],step:.01,default:.08,desc:`Fraction of 8×8 attribute cells assigned the hardware FLASH bit`},flashEnabled:{type:G,default:!0,desc:`Swap INK and PAPER at the Spectrum's 0.64-second full FLASH cycle`},pixelGrid:{type:G,default:!1,desc:`Darken dot and attribute-cell boundaries to expose the 256×192 display geometry`},animSpeed:{type:r,rate:!0,range:[1,50],step:1,default:25,desc:`Preview frame rate used to reproduce the hardware FLASH timing`},animate:{type:ae,label:`Animate`,toggle:!0,desc:`Advance the Spectrum FLASH counter`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,Number(r.animSpeed)||25)}}},na={flashProbability:ta.flashProbability.default,flashEnabled:ta.flashEnabled.default,pixelGrid:ta.pixelGrid.default,animSpeed:ta.animSpeed.default},ra=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;

vec3 spectrumColor(int index, bool bright) {
  float level = bright ? 1.0 : 205.0 / 255.0;
  return vec3(
    (index & 2) != 0 ? level : 0.0,
    (index & 4) != 0 ? level : 0.0,
    (index & 1) != 0 ? level : 0.0
  );
}

vec3 sourceDot(float x, float y) {
  return texture(u_source, vec2((x + 0.5) / 256.0, 1.0 - (y + 0.5) / 192.0)).rgb;
}

void main() {
  int cellX = int(floor(v_uv.x * 32.0));
  int cellY = 23 - int(floor(v_uv.y * 24.0));
  float bestError = 1e20;
  int bestInk = 0;
  int bestPaper = 0;
  int bestBright = 0;

  for (int bright = 0; bright < 2; bright++) {
    for (int paper = 0; paper < 8; paper++) {
      vec3 paperColor = spectrumColor(paper, bright == 1);
      for (int ink = 0; ink < 8; ink++) {
        vec3 inkColor = spectrumColor(ink, bright == 1);
        float error = 0.0;
        for (int py = 0; py < 8; py++) {
          for (int px = 0; px < 8; px++) {
            vec3 source = sourceDot(float(cellX * 8 + px), float(cellY * 8 + py));
            vec3 dp = source - paperColor;
            vec3 di = source - inkColor;
            error += min(dot(dp, dp), dot(di, di));
          }
        }
        if (error < bestError) {
          bestError = error;
          bestInk = ink;
          bestPaper = paper;
          bestBright = bright;
        }
      }
    }
  }
  fragColor = vec4((float(bestInk) + 0.5) / 8.0, (float(bestPaper) + 0.5) / 8.0, float(bestBright), 1.0);
}
`,ia=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_attributes;
uniform vec2 u_res;
uniform float u_flashProbability;
uniform int u_flashPhase;
uniform int u_flashEnabled;
uniform int u_pixelGrid;

vec3 spectrumColor(int index, bool bright) {
  float level = bright ? 1.0 : 205.0 / 255.0;
  return vec3(
    (index & 2) != 0 ? level : 0.0,
    (index & 4) != 0 ? level : 0.0,
    (index & 1) != 0 ? level : 0.0
  );
}

float hash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}

void main() {
  float jsX = floor(v_uv.x * u_res.x);
  float jsY = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  vec2 dotPx = floor(vec2(jsX * 256.0 / u_res.x, jsY * 192.0 / u_res.y));
  vec2 cell = floor(dotPx / 8.0);
  vec4 attrData = texture(u_attributes, vec2((cell.x + 0.5) / 32.0, 1.0 - (cell.y + 0.5) / 24.0));
  int ink = int(floor(attrData.r * 8.0));
  int paper = int(floor(attrData.g * 8.0));
  bool bright = attrData.b > 0.5;
  vec3 inkColor = spectrumColor(ink, bright);
  vec3 paperColor = spectrumColor(paper, bright);
  vec3 source = texture(u_source, vec2((dotPx.x + 0.5) / 256.0, 1.0 - (dotPx.y + 0.5) / 192.0)).rgb;
  vec3 di = source - inkColor;
  vec3 dp = source - paperColor;
  bool useInk = dot(di, di) < dot(dp, dp);
  bool flashCell = u_flashEnabled == 1 && hash(cell + vec2(17.0, 91.0)) < u_flashProbability;
  if (flashCell && u_flashPhase == 1) useInk = !useInk;
  vec3 color = useInk ? inkColor : paperColor;
  if (u_pixelGrid == 1) {
    vec2 within = mod(vec2(jsX * 256.0 / u_res.x, jsY * 192.0 / u_res.y), 8.0);
    float dotEdge = min(fract(jsX * 256.0 / u_res.x), fract(jsY * 192.0 / u_res.y));
    float cellEdge = min(min(within.x, within.y), min(8.0 - within.x, 8.0 - within.y));
    color *= mix(0.76, 1.0, smoothstep(0.0, 0.16, dotEdge)) * mix(0.78, 1.0, smoothstep(0.0, 0.28, cellEdge));
  }
  fragColor = vec4(color, 1.0);
}
`,aa=null,oa=null,sa=L({name:`ZX Spectrum`,func:(e,t=na)=>{let n=E();if(!n||e.width<1||e.height<1)return e;let{gl:r,canvas:a}=n;aa??=i(r,ra,[`u_source`]),oa??=i(r,ia,[`u_source`,`u_attributes`,`u_res`,`u_flashProbability`,`u_flashPhase`,`u_flashEnabled`,`u_pixelGrid`]);let o=V(r,`zx-spectrum:source`,e.width,e.height),s=V(r,`zx-spectrum:attributes`,32,24);B(r,o,e);let c=T(r);l(r,s,32,24,aa,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,o.tex),r.uniform1i(aa?.uniforms.u_source??null,0)},c),H(a,e.width,e.height);let u=Math.max(1,Math.min(50,Number(t.animSpeed)||na.animSpeed)),d=Math.max(0,Math.floor(Number(t._frameIndex)||0));l(r,null,e.width,e.height,oa,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,o.tex),r.uniform1i(oa?.uniforms.u_source??null,0),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,s.tex),r.uniform1i(oa?.uniforms.u_attributes??null,1),r.uniform2f(oa?.uniforms.u_res??null,e.width,e.height),r.uniform1f(oa?.uniforms.u_flashProbability??null,Math.max(0,Math.min(1,Number(t.flashProbability)||0))),r.uniform1i(oa?.uniforms.u_flashPhase??null,he(d,u)),r.uniform1i(oa?.uniforms.u_flashEnabled??null,t.flashEnabled===!1?0:1),r.uniform1i(oa?.uniforms.u_pixelGrid??null,+(t.pixelGrid===!0))},c);let f=N(a,e.width,e.height);return f?(U(`ZX Spectrum`,`WebGL2`,`256x192 bitmap + 32x24 legal attribute map`),f):e},optionTypes:ta,defaults:na,options:na,description:`ZX Spectrum display with one INK/PAPER pair and one brightness bit per 8×8 cell`,requiresGL:!0,temporal:!0}),ca=ce({name:`Transform`,description:`Pan, zoom, scale and rotate inside the frame`,smooth:!0,optionTypes:{zoom:{type:r,range:[.05,8],step:.01,default:1.1,desc:`Scale both axes around the center`},panX:{type:r,range:[-2,2],step:.01,default:0,desc:`Horizontal shift in picture widths`},panY:{type:r,range:[-2,2],step:.01,default:0,desc:`Vertical shift in picture heights`},scaleX:{type:r,range:[.05,4],step:.01,default:1,desc:`Width multiplier`},scaleY:{type:r,range:[.05,4],step:.01,default:1,desc:`Height multiplier`},angle:{type:r,range:[-180,180],step:.5,default:0,desc:`Clockwise turn in degrees`},edges:{type:e,options:[`Mirror`,`Repeat`,`Stretch`,`Empty`].map(e=>({name:e,value:e})),default:`Mirror`,desc:`How to fill the space outside the picture`}},shader:`vec3 shade(vec2 p) {
   vec2 q=turn(-radians(u_angle))*(p-u_res*(0.5+vec2(u_panX,u_panY)));
   vec2 uv=q/(u_res*max(vec2(0.001),u_zoom*vec2(u_scaleX,u_scaleY)))+0.5;
   if(u_edges<0.5) uv=1.0-abs(mod(uv,2.0)-1.0);
   else if(u_edges<1.5) uv=fract(uv);
   else if(u_edges>2.5 && any(notEqual(clamp(uv,0.0,1.0),uv))){seen=0.0;return vec3(0.0);}
   vec4 sampleColor=raw(uv*u_res);
   seen=sampleColor.a;
   return sampleColor.rgb;
 }`}),la={cells:{type:r,range:[5,2e3],step:1,default:80,desc:`Number of Voronoi cells`},seed:{type:r,range:[0,9999],step:1,default:1729,desc:`Deterministic cell-layout seed`},palette:{type:W,default:n,desc:`Optional output palette and quantization`}},ua={cells:la.cells.default,seed:la.seed.default,palette:{...la.palette.default,options:{levels:256}}},da=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},fa=(e,t,n)=>{let r=new Int32Array(t*n),i=Float64Array.from(e,e=>e.x),a=Float64Array.from(e,e=>e.y),o=new Float64Array(e.length),s=new Int32Array(e.length);for(let c=0;c<n;c+=16){let l=Math.min(c+16,n);for(let n=0;n<t;n+=16){let u=Math.min(n+16,t),d=(n+u-1)/2,f=(c+l-1)/2,p=1/0;for(let t=0;t<e.length;t+=1){let e=(i[t]-d)**2+(a[t]-f)**2;o[t]=e,e<p&&(p=e)}let m=Math.hypot(u-1-d,l-1-f),h=(Math.sqrt(p)+m*2+1e-6)**2,g=0;for(let t=0;t<e.length;t+=1)o[t]<=h&&(s[g++]=t);for(let e=c;e<l;e+=1)for(let o=n;o<u;o+=1){let n=s[0],c=1/0;for(let t=0;t<g;t+=1){let r=i[s[t]]-o,l=a[s[t]]-e,u=r*r+l*l;u<c&&(c=u,n=s[t])}r[e*t+o]=n}}}return r},pa=null,ma=L({name:`Voronoi`,func:(e,t=ua)=>{let n=t.palette??ua.palette,r=P(e,!1),i=e.getContext(`2d`),a=r.getContext(`2d`);if(!i||!a)return e;let o=e.width,s=e.height;if(o<1||s<1)return r;let c=i.getImageData(0,0,o,s).data,l=Number.isFinite(t.cells)?Number(t.cells):ua.cells,u=Math.max(1,Math.min(o*s,Math.round(l))),d=Number.isFinite(t.seed)?Math.round(Number(t.seed)):ua.seed,f=da(d),p=Array.from({length:u},()=>({x:f()*o,y:f()*s})),m=[o,s,u,d].join();pa?.key!==m&&(pa={key:m,seedOf:fa(p,o,s)});let g=pa.seedOf,_=new Float64Array(u*4),v=new Uint32Array(u);for(let e=0,t=0;e<g.length;e+=1,t+=4){let n=g[e],r=c[t+3]/255;_[n*4]+=c[t]*r,_[n*4+1]+=c[t+1]*r,_[n*4+2]+=c[t+2]*r,_[n*4+3]+=c[t+3],v[n]+=1}let y=new Uint8ClampedArray(u*4);for(let e=0;e<u;e+=1){let[t,r,i,a]=_.subarray(e*4,e*4+4),o=a/255,s=e=>o>0?Math.round(e/o):0,c=Math.round(a/(v[e]||1)),l=x(n,h(s(t),s(r),s(i),c),n.options);y.set([l[0],l[1],l[2],c],e*4)}let b=new Uint8ClampedArray(c.length),S=new Uint32Array(b.buffer),C=new Uint32Array(y.buffer);for(let e=0;e<S.length;e+=1)S[e]=C[g[e]];return a.putImageData(new ImageData(b,o,s),0,0),r},options:ua,optionTypes:la,defaults:ua,description:`Deterministic seeded Voronoi cells filled with alpha-aware average source colors`,noWASM:`Averaging the cells writes to a different place for every pixel, which SIMD does not speed up. Which cell a pixel is in is kept from frame to frame.`,noGL:`The average of a cell needs every pixel in it, and a fragment shader cannot add to a sum that others share. The CPU does it in a few milliseconds.`}),ha=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_amplitudeX;
uniform float u_frequencyX;
uniform float u_amplitudeY;
uniform float u_frequencyY;
uniform float u_phaseX;
uniform float u_phaseY;
uniform int   u_diagonal;

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  float drivingX = u_diagonal == 1 ? (jsX + jsY) : jsY;
  float drivingY = u_diagonal == 1 ? (jsX + jsY) : jsX;
  float offsetX = sin(drivingX * u_frequencyX + u_phaseX) * u_amplitudeX;
  float offsetY = sin(drivingY * u_frequencyY + u_phaseY) * u_amplitudeY;

  float srcX = clamp(jsX + offsetX, 0.0, u_res.x - 1.0);
  float srcY = clamp(jsY + offsetY, 0.0, u_res.y - 1.0);

  vec2 sampleUV = vec2((srcX + 0.5) / u_res.x, 1.0 - (srcY + 0.5) / u_res.y);
  fragColor = texture(u_source, sampleUV);
}
`,ga=null,_a=(e,t,n,r,a,o,s,c,u,d)=>{let f=E();if(!f)return null;let{gl:p,canvas:m}=f,h=(e=>ga||={prog:i(e,ha,[`u_source`,`u_res`,`u_amplitudeX`,`u_frequencyX`,`u_amplitudeY`,`u_frequencyY`,`u_phaseX`,`u_phaseY`,`u_diagonal`])})(p),g=T(p);H(m,t,n);let _=V(p,`wave:source`,t,n);return B(p,_,e),l(p,null,t,n,h.prog,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,_.tex),p.texParameteri(p.TEXTURE_2D,p.TEXTURE_MIN_FILTER,p.LINEAR),p.texParameteri(p.TEXTURE_2D,p.TEXTURE_MAG_FILTER,p.LINEAR),p.uniform1i(h.prog.uniforms.u_source,0),p.uniform2f(h.prog.uniforms.u_res,t,n),p.uniform1f(h.prog.uniforms.u_amplitudeX,r),p.uniform1f(h.prog.uniforms.u_frequencyX,a),p.uniform1f(h.prog.uniforms.u_amplitudeY,o),p.uniform1f(h.prog.uniforms.u_frequencyY,s),p.uniform1f(h.prog.uniforms.u_phaseX,c),p.uniform1f(h.prog.uniforms.u_phaseY,u),p.uniform1i(h.prog.uniforms.u_diagonal,+!!d)},g),N(m,t,n)},eo={amplitudeX:{type:r,range:[0,100],step:.5,default:10,desc:`Max horizontal displacement in pixels`},frequencyX:{type:r,range:[0,.2],step:.001,default:.02,desc:`Horizontal wave frequency, in radians per pixel (0.02 is a wave every 314 px)`},amplitudeY:{type:r,range:[0,100],step:.5,default:0,desc:`Max vertical displacement in pixels`},frequencyY:{type:r,range:[0,.2],step:.001,default:.02,desc:`Vertical wave frequency, in radians per pixel (0.02 is a wave every 314 px)`},phaseX:{type:r,range:[0,6.28],step:.01,default:0,desc:`Phase offset for horizontal wave (0 to 2pi)`},phaseY:{type:r,range:[0,6.28],step:.01,default:0,desc:`Phase offset for vertical wave (0 to 2pi)`},diagonal:{type:G,default:!1,desc:`Drive waves along diagonal (x+y) instead of axes`},palette:{type:W,default:n,desc:`Optional output palette and quantization`}},to={amplitudeX:eo.amplitudeX.default,frequencyX:eo.frequencyX.default,amplitudeY:eo.amplitudeY.default,frequencyY:eo.frequencyY.default,phaseX:eo.phaseX.default,phaseY:eo.phaseY.default,diagonal:eo.diagonal.default,palette:{...eo.palette.default,options:{levels:256}}},no=L({name:`Wave`,func:(e,t=to)=>{let{amplitudeX:n,frequencyX:r,amplitudeY:i,frequencyY:a,phaseX:o,phaseY:s,diagonal:c,palette:l}=t,u=e.width,f=e.height,p=_a(e,u,f,n,r,i,a,o,s,c);if(!p)return e;let m=K(l),h=m?p:d(p,u,f,l);return U(`Wave`,`WebGL2`,`ampX=${n} ampY=${i}${m?``:`+palettePass`}`),h??e},options:to,optionTypes:eo,defaults:to,requiresGL:!0}),ro=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform uint  u_seed;
uniform float u_levels;
uniform bool  u_linear;
${sr}
${pe}
${de}

uint hash32(int x, int y, uint seed) {
  uint h = seed + uint(x) * 374761393u + uint(y) * 668265263u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  return h ^ (h >> 16u);
}

float hashF01(int x, int y, uint seed) {
  return float(hash32(x, y, seed)) / 4294967296.0;
}

// The share of values v, triangular on 0..1, that lie below t.
vec3 triangularCdf(vec3 t) {
  return mix(2.0 * t * t, 1.0 - 2.0 * (1.0 - t) * (1.0 - t), step(0.5, t));
}

void main() {
  vec2 px = v_uv * u_res;
  int jsX = int(floor(px.x));
  int jsY = int(u_res.y - 1.0 - floor(px.y));

  vec4 c = texture(u_source, vec2((float(jsX) + 0.5) / u_res.x, 1.0 - (float(jsY) + 0.5) / u_res.y));

  // Triangular noise as wide as one step of the output gives each step an S-shaped
  // tone. That curve is applied to the value, which an even threshold then dithers,
  // so that gamma-correct mode shows the same tones.
  float noise = hashF01(jsX, jsY, u_seed);
  vec3 rgb;
  if (u_ditherCount > 0) {
    rgb = dl_pickColor(c.rgb, noise, u_linear);
  } else {
    float levels = max(u_levels, 2.0);
    vec3 position = c.rgb * (levels - 1.0);
    vec3 lower = min(floor(position), levels - 2.0);
    vec3 toned = (lower + triangularCdf(position - lower)) / (levels - 1.0);
    rgb = dl_pickLevel(toned, vec3(noise + 1e-6), vec3(levels), u_linear);
  }
  fragColor = vec4(rgb, c.a);
}
`,io=null,ao=(e,t,n,r,a,o,s)=>{let c=E();if(!c)return null;let{gl:u,canvas:d}=c,f=(e=>io||={prog:i(e,ro,[`u_source`,`u_res`,`u_seed`,`u_levels`,`u_linear`,..._e])})(u),p=T(u);H(d,t,n);let m=V(u,`triangleDither:source`,t,n);return B(u,m,e),l(u,null,t,n,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.prog.uniforms.u_source,0),u.uniform2f(f.prog.uniforms.u_res,t,n),u.uniform1ui(f.prog.uniforms.u_seed,r>>>0),u.uniform1f(f.prog.uniforms.u_levels,a),fe(u,f.prog.uniforms,o),u.uniform1i(f.prog.uniforms.u_linear,+!!s)},p),N(d,t,n)},oo={seed:{type:r,range:[0,999],step:1,default:42,desc:`Noise pattern. The same seed always produces the same grain.`},animateNoise:{type:G,default:!0,desc:`Re-roll the grain each frame so video shimmers. Off holds one static pattern.`},palette:{type:W,default:n,desc:`Palette and quantization applied to the triangular noise threshold`}},so={seed:oo.seed.default,animateNoise:oo.animateNoise.default,palette:oo.palette.default},co=e=>{let t=e>>>0;return t^=t>>>16,t=Math.imul(t,0x7feb352d),t^=t>>>15,t=Math.imul(t,0x846ca68b),(t^=t>>>16)>>>0},lo=L({name:`Triangle dither`,func:(e,t=so)=>{let{palette:n}=t,r=e.width,i=e.height,a=n?.options?.levels??256,o=me(n),s=t.animateNoise!==!1&&typeof t._frameIndex==`number`?t._frameIndex:0,c=ao(e,r,i,co((t.seed??so.seed)+s*0x9e3779b1)||1,a,o,t._linearize===!0);return c?(U(`Triangle dither`,`WebGL2`,o?`colors=${o.length}`:`levels=${a}`),c):e},options:so,optionTypes:oo,defaults:so,temporal:!0,requiresGL:!0}),uo={WHITE:[205,225,255],GREEN:[80,255,140],AMBER:[255,176,60]},fo={beam:{type:e,options:[{name:`White`,value:`WHITE`,desc:`Blue-white, like Asteroids and the Vectrex.`},{name:`Green`,value:`GREEN`,desc:`Like an oscilloscope or radar screen.`},{name:`Amber`,value:`AMBER`,desc:`Like an old computer terminal.`},{name:`Image colors`,value:`IMAGE`,desc:`A color display, like Tempest.`}],default:`WHITE`,desc:`Color of the lines`},levels:{type:r,range:[1,10],step:1,default:4,desc:`How many shades of the image get an outline`},detail:{type:r,range:[60,400],step:10,default:200,desc:`How finely the image is traced`},straightness:{type:r,range:[0,5],step:.1,default:.8,desc:`Higher draws fewer, longer strokes, for a more angular look`},shortest:{type:r,range:[0,60],step:1,default:14,desc:`Leaves out outlines shorter than this, such as specks and noise`},contrast:{type:r,range:[0,1],step:.05,default:.7,desc:`Higher dims the outlines of soft edges, and keeps hard ones bright`},width:{type:r,range:[.5,4],step:.1,default:1.2,desc:`Thickness of the beam`},glow:{type:r,range:[0,2],step:.05,default:.8,desc:`Light that spreads around the lines`},corners:{type:r,range:[0,1],step:.05,default:.5,desc:`Bright dots where the beam slows down to turn`},wobble:{type:r,range:[0,1],step:.05,default:.1,desc:`How much the corners tremble from frame to frame`},trail:{type:r,range:[0,.95],step:.05,default:.6,desc:`How long moving lines linger on the screen`}},po={beam:fo.beam.default,levels:fo.levels.default,detail:fo.detail.default,straightness:fo.straightness.default,shortest:fo.shortest.default,contrast:fo.contrast.default,width:fo.width.default,glow:fo.glow.default,corners:fo.corners.default,wobble:fo.wobble.default,trail:fo.trail.default},mo=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},ho=(e,t,n)=>{let r=(e,t,n,r)=>{let i=new Float32Array(e.length);for(let a=0;a<e.length;a+=1){let o=r(a),s=o>0?e[a-t]:e[a],c=o<n-1?e[a+t]:e[a];i[a]=(s+e[a]*2+c)/4}return i},i=e;for(let e=0;e<2;e+=1)i=r(i,1,t,e=>e%t),i=r(i,t,n,e=>Math.floor(e/t));return i},go=e=>{let t=0;for(let n=2;n<e.length;n+=2)t+=Math.hypot(e[n]-e[n-2],e[n+1]-e[n-1]);return t},_o=L({name:`Vector Display`,func:(e,t=po)=>{let n={...po,...t},{width:r,height:i}=e,a=P(e,!1),o=a.getContext(`2d`,{willReadFrequently:!1});if(!o)return e;let s=Math.min(1,n.detail/Math.max(r,i)),c=Math.max(2,Math.round(r*s)),l=Math.max(2,Math.round(i*s)),u=le(c,l),d=u.getContext(`2d`,{willReadFrequently:!0});d.fillStyle=`#000`,d.fillRect(0,0,c,l),d.imageSmoothingQuality=`medium`,d.drawImage(e,0,0,c,l);let f=d.getImageData(0,0,c,l).data;y(u);let p=new Float32Array(c*l);for(let e=0;e<p.length;e+=1)p[e]=(f[e*4]*.2126+f[e*4+1]*.7152+f[e*4+2]*.0722)/255;let h=ho(p,c,l),_=Float32Array.from(h).sort(),v=_[Math.floor(_.length*.02)],b=_[Math.floor((_.length-1)*.98)];b-v<.01&&(v=_[0],b=_[_.length-1]);let x=Math.max(.5,n.width*Math.max(r,i)/900),S=mo((n._frameIndex??0)*7919+17),C=r/(c-1),w=i/(l-1),T=uo[n.beam],E=0;o.fillStyle=`#000`,o.fillRect(0,0,r,i),o.globalCompositeOperation=`lighter`,o.lineWidth=x,o.lineCap=`round`,o.lineJoin=`round`;let D=b-v<.01?0:Math.round(n.levels);for(let e=0;e<D;e+=1){let t=v+(b-v)*(e+.5)/D;for(let e of g(h,c,l,t)){if(go(e)<n.shortest)continue;let t=0,r=[0,0,0],i=0;for(let n=0;n<e.length;n+=6){let a=Math.min(c-2,Math.max(1,Math.round(e[n]))),o=Math.min(l-2,Math.max(1,Math.round(e[n+1]))),s=Math.max(0,o)*c+Math.max(0,a),u=(h[s+1]??0)-(h[s-1]??0),d=(h[s+c]??0)-(h[s-c]??0);t+=Math.hypot(u,d);let p=Math.min(l-1,Math.max(0,o+Math.sign(d)*2))*c+Math.min(c-1,Math.max(0,a+Math.sign(u)*2));for(let e=0;e<3;e+=1)r[e]+=f[p*4+e];i+=1}let a=Math.min(1,t/i/.16),s=1-n.contrast*(1-a);if(s<.04)continue;let u=Math.max(1,...r),[d,p,g]=T??r.map(e=>35+220*e/u),_=`rgb(${d*s}, ${p*s}, ${g*s})`,v=m(e,n.straightness),y=n.wobble*x*1.5;for(let e=0;e<v.length;e+=2)v[e]=v[e]*C+(S()-.5)*y,v[e+1]=v[e+1]*w+(S()-.5)*y;o.strokeStyle=_,o.beginPath(),o.moveTo(v[0],v[1]);for(let e=2;e<v.length;e+=2)o.lineTo(v[e],v[e+1]);if(o.stroke(),n.corners>0){o.globalAlpha=n.corners,o.fillStyle=_,o.beginPath();let e=x*(.6+.5*n.corners);for(let t=0;t<v.length;t+=2)o.moveTo(v[t]+e,v[t+1]),o.arc(v[t],v[t+1],e,0,Math.PI*2);o.fill(),o.globalAlpha=1}E+=1}}if(n.glow>0){let e=P(a,!0);o.imageSmoothingQuality=`high`;for(let[t,a]of[[3,.75],[12,.6]]){let s=Math.max(1,x*t),c=le(Math.max(1,Math.round(r/s)),Math.max(1,Math.round(i/s))),l=c.getContext(`2d`);l.imageSmoothingQuality=`high`,l.drawImage(e,0,0,c.width,c.height);for(let e=n.glow*a*2;e>0;--e)o.globalAlpha=Math.min(1,e),o.drawImage(c,0,0,r,i);y(c)}o.globalAlpha=1}let O=n._isAnimating?n._prevOutput:null;if(n.trail>0&&O?.length===r*i*4){let e=o.getImageData(0,0,r,i),t=e.data;for(let e=0;e<t.length;e+=4)for(let r=0;r<3;r+=1){let i=O[e+r]*n.trail|0;i>t[e+r]&&(t[e+r]=i)}o.putImageData(e,0,0)}return o.globalCompositeOperation=`source-over`,U(`Vector Display`,`JS`,`strokes=${E}`),a},optionTypes:fo,options:po,defaults:po,description:`Redraws the image with glowing beam strokes, like a Vectrex or Asteroids screen`,temporal:!0,history:{prevOutput:!0},noGL:`Joining outlines into strokes follows each line from point to point, which a fragment shader can't do`,noWASM:`Most of the time goes to Canvas2D strokes`}),es={FULL:`FULL`,CORNER:`CORNER`},ts={IMAGE:`IMAGE`,GREEN:`GREEN`},ns=[70,255,130],rs={layout:{type:e,options:[{name:`Full frame`,value:es.FULL,desc:`The scope replaces the image.`},{name:`Corner`,value:es.CORNER,desc:`A small scope on top of the image.`}],default:es.FULL,desc:`Where the scope is drawn`},size:{type:r,range:[.2,.8],step:.05,default:.4,desc:`Scope size, as a share of the image's shorter side`,visibleWhen:e=>e.layout===es.CORNER},trace:{type:e,options:[{name:`Image colors`,value:ts.IMAGE,desc:`Each point glows in its own color.`},{name:`Green`,value:ts.GREEN,desc:`A single green beam, as on a CRT scope.`}],default:ts.IMAGE,desc:`Color of the trace`},zoom:{type:r,range:[1,5],step:.1,default:1,desc:`Magnifies the center, to read images with little color`},intensity:{type:r,range:[.1,5],step:.1,default:1,desc:`Brightness of the trace`},skinLine:{type:G,default:!0,desc:`Shows the line that skin tones of every shade fall close to`}},is={layout:rs.layout.default,size:rs.size.default,trace:rs.trace.default,zoom:rs.zoom.default,intensity:rs.intensity.default,skinLine:rs.skinLine.default},as=L({name:`Vectorscope`,func:(e,t=is)=>{let{layout:n,size:r,trace:i,zoom:s,intensity:c,skinLine:l}={...is,...t},u=n===es.CORNER,d=P(e,u),f=d.getContext(`2d`);if(!f)return e;let{width:p,height:m}=e,h=Math.min(p,m),g=u?h*r:h,v=u?h*.03:0,y=u?p-g-v:0,b=u?m-g-v:0,x=u?g:p,S=u?g:m,C=y+x/2,w=b+S/2,T=g*.44,E=Math.max(1,g/480);f.fillStyle=u?`rgba(6, 8, 7, 0.88)`:`#060807`,f.fillRect(y,b,x,S),_(f,a(e),{cx:C,cy:w,radius:T},{zoom:s,intensity:c,tint:i===ts.GREEN?ns:null,useGL:t._webglAcceleration!==!1});let D=e=>`rgba(196, 214, 200, ${e})`;f.lineWidth=E,f.strokeStyle=D(.55),f.beginPath(),f.arc(C,w,T,0,Math.PI*2);for(let e=0;e<360;e+=10){let t=e*Math.PI/180,n=T*(e%30==0?.95:.975);f.moveTo(C+Math.cos(t)*n,w+Math.sin(t)*n),f.lineTo(C+Math.cos(t)*T,w+Math.sin(t)*T)}if(f.stroke(),f.strokeStyle=D(.25),f.beginPath(),f.moveTo(C-T,w),f.lineTo(C+T,w),f.moveTo(C,w-T),f.lineTo(C,w+T),f.stroke(),l){let e=Math.atan2(-Math.sin(123*Math.PI/180),Math.cos(123*Math.PI/180));f.strokeStyle=`rgba(255, 190, 140, 0.7)`,f.beginPath(),f.moveTo(C,w),f.lineTo(C+Math.cos(e)*T,w+Math.sin(e)*T),f.stroke()}let O=g*.028;f.font=`500 ${O}px ui-monospace, Menlo, Consolas, monospace`,f.textBaseline=`middle`,f.textAlign=`center`;for(let{label:e,rgb:t}of o){let n=ee(t[0]*.75,t[1]*.75,t[2]*.75),r=n.x*s,i=n.y*s;if(Math.hypot(r,i)>.92)continue;let a=g*.018;if(f.strokeStyle=D(.8),f.strokeRect(C+r*T-a,w+i*T-a,a*2,a*2),O<6)continue;let o=1+(a*2.2+O*.6)/(Math.hypot(r,i)*T);f.fillStyle=D(.9),f.fillText(e,C+r*o*T,w+i*o*T)}return U(`Vectorscope`,`JS`,`zoom=${s}`),d},optionTypes:rs,options:is,defaults:is,description:`Plots the image's hues and color strength on a broadcast vectorscope`}),os=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_srcRes;
uniform vec2  u_cellRes;    // 2*columns × rows — output size
uniform float u_cellW;
uniform float u_cellH;
uniform float u_threshold;

const vec3 TELETEXT_COLORS[8] = vec3[8](
  vec3(0.0,   0.0,   0.0),
  vec3(255.0, 0.0,   0.0),
  vec3(0.0,   255.0, 0.0),
  vec3(255.0, 255.0, 0.0),
  vec3(0.0,   0.0,   255.0),
  vec3(255.0, 0.0,   255.0),
  vec3(0.0,   255.0, 255.0),
  vec3(255.0, 255.0, 255.0)
);

vec3 nearestTeletext(vec3 col) {
  float best = 1e18;
  vec3 ret = TELETEXT_COLORS[0];
  for (int i = 0; i < 8; i++) {
    vec3 d = col - TELETEXT_COLORS[i];
    float dist = dot(d, d);
    if (dist < best) { best = dist; ret = TELETEXT_COLORS[i]; }
  }
  return ret;
}

void main() {
  vec2 px = v_uv * u_cellRes;
  int tx = int(floor(px.x));
  int ty = int(u_cellRes.y - 1.0 - floor(px.y));

  int cx = tx / 2;
  int slot = tx - cx * 2;
  int cy = ty;

  float cellX = float(cx) * u_cellW;
  float cellY = float(cy) * u_cellH;

  vec3 total = vec3(0.0);
  vec3 bright = vec3(0.0);
  vec3 dark = vec3(0.0);
  float brightCount = 0.0;
  float darkCount = 0.0;
  float total_n = 0.0;

  for (int py = 0; py < 8; py++) {
    float y = cellY + (float(py) + 0.5) * u_cellH / 8.0;
    if (y >= u_srcRes.y) break;
    for (int pxi = 0; pxi < 8; pxi++) {
      float x = cellX + (float(pxi) + 0.5) * u_cellW / 8.0;
      if (x >= u_srcRes.x) break;
      vec3 c = texture(u_source, vec2((x + 0.5) / u_srcRes.x, 1.0 - (y + 0.5) / u_srcRes.y)).rgb * 255.0;
      total += c;
      total_n += 1.0;
      float lum = c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722;
      if (lum > u_threshold) { bright += c; brightCount += 1.0; }
      else                   { dark   += c; darkCount   += 1.0; }
    }
  }

  vec3 fg, bg;
  if (brightCount > 0.0) fg = nearestTeletext(bright / brightCount);
  else                   fg = nearestTeletext(total / max(1.0, total_n));
  if (darkCount > 0.0)   bg = nearestTeletext(dark / darkCount);
  else                   bg = TELETEXT_COLORS[0];

  if (fg == bg) {
    bg = TELETEXT_COLORS[0];
    if (fg == TELETEXT_COLORS[0]) fg = TELETEXT_COLORS[7];
  }

  vec3 rgb = slot == 0 ? fg : bg;
  fragColor = vec4(rgb / 255.0, 1.0);
}
`,ss=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_cellMap;
uniform vec2  u_srcRes;
uniform vec2  u_cellMapRes;
uniform float u_cellW;
uniform float u_cellH;
uniform float u_blockW;
uniform float u_blockH;
uniform float u_blockGap;
uniform float u_threshold;
uniform int   u_columns;
uniform int   u_rows;
uniform float u_bitErrorRate;
uniform float u_burstErrors;
uniform int   u_concealment;
uniform float u_seed;

float hash(vec2 p) {
  return fract(sin(dot(p + u_seed, vec2(12.9898, 78.233))) * 43758.5453);
}

// Packet address bytes are Hamming 8/4 protected. One bad bit is corrected;
// two or more make the address uncorrectable. Normal payload bytes use odd
// parity, which detects every odd number of bad bits.
bool addressUncorrectable(float row) {
  float p = clamp(u_bitErrorRate, 0.0, 0.5);
  float byteOk = pow(1.0 - p, 8.0) + 8.0 * p * pow(1.0 - p, 7.0);
  return hash(vec2(row, 91.0)) < 1.0 - byteOk * byteOk;
}
float payloadRoll(float column, float row, float salt) {
  float independent = hash(vec2(column + salt, row * 17.0 + 23.0 + salt));
  float burst = hash(vec2(floor(column / 5.0) + salt, row * 3.0 + 47.0));
  bool useBurst = hash(vec2(column * 0.37 + 11.0 + salt, row + 79.0))
    < clamp(u_burstErrors, 0.0, 1.0);
  return useBurst ? burst : independent;
}
float payloadFaultRoll(float column, float row) {
  return payloadRoll(column, row, 0.0);
}
bool payloadParityFailure(float column, float row, float roll) {
  float p = clamp(u_bitErrorRate, 0.0, 0.5);
  float oddProbability = (1.0 - pow(1.0 - 2.0 * p, 8.0)) * 0.5;
  return roll < oddProbability;
}
bool payloadUndetectedCorruption(float column, float row, float roll) {
  float p = clamp(u_bitErrorRate, 0.0, 0.5);
  float oddProbability = (1.0 - pow(1.0 - 2.0 * p, 8.0)) * 0.5;
  float evenProbability = (1.0 + pow(1.0 - 2.0 * p, 8.0)) * 0.5
    - pow(1.0 - p, 8.0);
  return roll >= oddProbability && roll < oddProbability + evenProbability;
}

void main() {
  vec2 px = v_uv * u_srcRes;
  float jsX = floor(px.x);
  float jsY = u_srcRes.y - 1.0 - floor(px.y);

  int cx = int(floor(jsX / u_cellW));
  int cy = int(floor(jsY / u_cellH));
  if (cx >= u_columns || cy >= u_rows) {
    fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  float cellX = float(cx) * u_cellW;
  float cellY = float(cy) * u_cellH;

  int fgSlotX = cx * 2;
  int bgSlotX = cx * 2 + 1;
  int mapY = int(u_cellMapRes.y - 1.0) - cy;
  bool badAddress = addressUncorrectable(float(cy));
  float faultRoll = payloadFaultRoll(float(cx), float(cy));
  bool badPayload = payloadParityFailure(float(cx), float(cy), faultRoll);
  bool undetectedPayload = payloadUndetectedCorruption(float(cx), float(cy), faultRoll);
  bool badData = badAddress || badPayload;
  bool repeatPrevious = badData && u_concealment == 1 && cy > 0;
  if (repeatPrevious) {
    mapY = int(u_cellMapRes.y - 1.0) - (cy - 1);
  }
  vec3 fg = texelFetch(u_cellMap, ivec2(fgSlotX, mapY), 0).rgb * 255.0;
  vec3 bg = texelFetch(u_cellMap, ivec2(bgSlotX, mapY), 0).rgb * 255.0;

  int bx = int(floor((jsX - cellX) / u_blockW));
  int by = int(floor((jsY - cellY) / u_blockH));
  if (bx > 1) bx = 1;
  if (by > 2) by = 2;
  float subX = cellX + float(bx) * u_blockW;
  float sampleCellY = repeatPrevious ? float(cy - 1) * u_cellH : cellY;
  float subY = sampleCellY + float(by) * u_blockH;
  float displaySubY = cellY + float(by) * u_blockH;

  float subSum = 0.0;
  float subCount = 0.0;
  for (int iy = 0; iy < 4; iy++) {
    float py = subY + (float(iy) + 0.5) * u_blockH / 4.0;
    if (py >= u_srcRes.y) break;
    for (int ix = 0; ix < 4; ix++) {
      float px2 = subX + (float(ix) + 0.5) * u_blockW / 4.0;
      if (px2 >= u_srcRes.x) break;
      vec3 c = texture(u_source, vec2((px2 + 0.5) / u_srcRes.x, 1.0 - (py + 0.5) / u_srcRes.y)).rgb * 255.0;
      subSum += c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722;
      subCount += 1.0;
    }
  }
  float avgLum = subCount > 0.0 ? subSum / subCount : 0.0;
  bool isOn = avgLum > u_threshold;
  if (badData && (u_concealment == 0 || (u_concealment == 1 && cy == 0))) isOn = false;
  if (badData && u_concealment == 2) {
    isOn = hash(vec2(float(cx * 7 + bx), float(cy * 11 + by))) > 0.5;
  }
  if (undetectedPayload && !badAddress) {
    isOn = hash(vec2(float(cx * 13 + bx), float(cy * 19 + by) + 211.0)) > 0.5;
  }
  vec3 col = isOn ? fg : bg;

  float localX = jsX - subX;
  // Concealment may source the mosaic pattern from the prior row, but the
  // separator geometry always belongs to the row currently being drawn.
  float localY = jsY - displaySubY;
  float gapX = min(u_blockGap, u_blockW - 1.0);
  float gapY = min(u_blockGap, u_blockH - 1.0);
  bool inGapX = gapX > 0.0 && localX >= u_blockW - gapX;
  bool inGapY = gapY > 0.0 && localY >= u_blockH - gapY;

  vec3 outRgb;
  if (inGapX || inGapY) outRgb = floor(bg * 0.3 + 0.5);
  else                  outRgb = col;
  fragColor = vec4(clamp(outRgb, 0.0, 255.0) / 255.0, 1.0);
}
`,cs=null,ls=(e,t,n,r,a,o,s,c,u,d,f,p,m,h,g)=>{let _=E();if(!_)return null;let{gl:v,canvas:y}=_,b=(e=>cs||={cell:i(e,os,[`u_source`,`u_srcRes`,`u_cellRes`,`u_cellW`,`u_cellH`,`u_threshold`]),render:i(e,ss,[`u_source`,`u_cellMap`,`u_srcRes`,`u_cellMapRes`,`u_cellW`,`u_cellH`,`u_blockW`,`u_blockH`,`u_blockGap`,`u_threshold`,`u_columns`,`u_rows`,`u_bitErrorRate`,`u_burstErrors`,`u_concealment`,`u_seed`])})(v),x=T(v),S=V(v,`teletext:source`,t,n);B(v,S,e);let C=V(v,`teletext:cellMap`,r*2,u);return l(v,C,r*2,u,b.cell,()=>{v.activeTexture(v.TEXTURE0),v.bindTexture(v.TEXTURE_2D,S.tex),v.uniform1i(b.cell.uniforms.u_source,0),v.uniform2f(b.cell.uniforms.u_srcRes,t,n),v.uniform2f(b.cell.uniforms.u_cellRes,r*2,u),v.uniform1f(b.cell.uniforms.u_cellW,s),v.uniform1f(b.cell.uniforms.u_cellH,c),v.uniform1f(b.cell.uniforms.u_threshold,a)},x),H(y,t,n),l(v,null,t,n,b.render,()=>{v.activeTexture(v.TEXTURE0),v.bindTexture(v.TEXTURE_2D,S.tex),v.uniform1i(b.render.uniforms.u_source,0),v.activeTexture(v.TEXTURE1),v.bindTexture(v.TEXTURE_2D,C.tex),v.uniform1i(b.render.uniforms.u_cellMap,1),v.uniform2f(b.render.uniforms.u_srcRes,t,n),v.uniform2f(b.render.uniforms.u_cellMapRes,r*2,u),v.uniform1f(b.render.uniforms.u_cellW,s),v.uniform1f(b.render.uniforms.u_cellH,c),v.uniform1f(b.render.uniforms.u_blockW,d),v.uniform1f(b.render.uniforms.u_blockH,f),v.uniform1f(b.render.uniforms.u_blockGap,o),v.uniform1f(b.render.uniforms.u_threshold,a),v.uniform1i(b.render.uniforms.u_columns,r),v.uniform1i(b.render.uniforms.u_rows,u),v.uniform1f(b.render.uniforms.u_bitErrorRate,p),v.uniform1f(b.render.uniforms.u_burstErrors,m),v.uniform1i(b.render.uniforms.u_concealment,h),v.uniform1f(b.render.uniforms.u_seed,g)},x),N(y,t,n)},us={columns:{type:r,range:[20,80],step:1,default:40,desc:`Character grid width`},standardPage:{type:G,default:!0,desc:`Use ETSI System B's 24-row geometry while the column count remains 40`},threshold:{type:r,range:[0,255],step:1,default:128,desc:`Luminance threshold per block cell`},blockGap:{type:r,range:[0,3],step:1,default:1,desc:`Pixel gap between character blocks`},bitErrorRate:{type:r,range:[0,.05],step:1e-4,default:.002,desc:`Transmission bit error probability before Hamming/parity decoding`},burstErrors:{type:r,range:[0,1],step:.01,default:.12,desc:`Correlate data errors into horizontal packet bursts`},concealment:{type:e,options:[{name:`Blank bad data`,value:`BLANK`},{name:`Repeat prior row`,value:`REPEAT`},{name:`Show corrupt mosaics`,value:`CORRUPT`}],default:`BLANK`,desc:`Decoder response to uncorrectable packet addresses and parity failures`},randomSeed:{type:r,range:[0,9999],step:1,default:706,desc:`Deterministic System B packet-channel seed`},palette:{type:W,default:n,desc:`Optional output palette quantization`}},ds={columns:us.columns.default,standardPage:us.standardPage.default,threshold:us.threshold.default,blockGap:us.blockGap.default,bitErrorRate:us.bitErrorRate.default,burstErrors:us.burstErrors.default,concealment:us.concealment.default,randomSeed:us.randomSeed.default,palette:{...us.palette.default,options:{levels:8}}},fs=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},ps=(e,t,n)=>{let r=Math.max(1,Math.floor(fs(e,1,1,2**53-1))),i=Math.max(1,Math.floor(fs(t,1,1,2**53-1))),a=Math.round(fs(n.columns,ds.columns,20,80)),o=n.standardPage!==!1&&a===40,s=o?40:a,c=Math.max(1,r/s),l=o?Math.max(1,Math.ceil(i/24)):Math.max(1,Math.round(10/12*c));return{columns:s,rows:o?24:Math.ceil(i/l),cellW:c,cellH:l,blockW:Math.max(.5,c/2),blockH:Math.max(1/3,l/3),standardPage:o}},ms=L({name:`Teletext`,func:(e,t=ds)=>{let n=e.width,r=e.height;if(n<1||r<1)return e;let i=fs(t.threshold,ds.threshold,0,255),a=Math.round(fs(t.blockGap,ds.blockGap,0,3)),o=t.palette??ds.palette,{columns:s,rows:c,cellW:l,cellH:u,blockW:f,blockH:p}=ps(n,r,t),m=ls(e,n,r,s,i,a,l,u,c,f,p,fs(t.bitErrorRate,ds.bitErrorRate,0,.05),fs(t.burstErrors,ds.burstErrors,0,1),t.concealment===`REPEAT`?1:t.concealment===`CORRUPT`?2:0,fs(t.randomSeed,ds.randomSeed,0,9999));if(!m)return e;let h=K(o),g=h?m:d(m,n,r,o);return U(`Teletext`,`WebGL2`,`System B ${s}x${c} ber=${fs(t.bitErrorRate,ds.bitErrorRate,0,.05)}${h?``:`+palettePass`}`),g??e},options:ds,optionTypes:us,defaults:ds,description:`ETSI System B alphamosaics with 45-byte packet, Hamming-address and odd-parity channel faults`,requiresGL:!0}),hs=`IRONBOW`,gs=`RAINBOW`,_s=`WHITE_HOT`,ec=`BLACK_HOT`,tc={[hs]:[[0,0,0],[20,0,80],[80,0,120],[160,0,100],[220,60,20],[255,180,0],[255,255,100],[255,255,255]],[gs]:[[0,0,40],[0,0,200],[0,180,255],[0,220,80],[200,220,0],[255,120,0],[255,0,0],[255,255,255]],[_s]:[[0,0,0],[30,30,30],[80,80,80],[130,130,130],[180,180,180],[220,220,220],[255,255,255]],[ec]:[[255,255,255],[220,220,220],[180,180,180],[130,130,130],[80,80,80],[30,30,30],[0,0,0]]},nc={colormap:{type:e,options:[{name:`Ironbow`,value:hs},{name:`Rainbow`,value:gs},{name:`White Hot`,value:_s},{name:`Black Hot`,value:ec}],default:hs,desc:`Display palette applied to the visible-luminance proxy`},level:{type:r,range:[0,1],step:.01,default:.5,desc:`Center of the visible-proxy display window`},span:{type:r,range:[.05,1],step:.01,default:.8,desc:`Width of the visible-proxy display window`},contrast:{type:r,range:[.5,3],step:.05,default:1.2,desc:`Display contrast after level/span mapping; not temperature contrast`},sensorWidth:{type:r,range:[40,640],step:40,default:160,desc:`Horizontal proxy-sensor resolution; cells remain square`},noiseAmount:{type:r,range:[0,.15],step:.005,default:.015,desc:`Frame-varying sensor read noise`},fixedPatternNoise:{type:r,range:[0,.1],step:.005,default:.01,desc:`Stable per-detector response variation`},crosshair:{type:G,default:!0,desc:`Show a center aiming reticle without a temperature readout`},animSpeed:{type:r,rate:!0,range:[1,30],step:1,default:15,desc:`Preview refresh rate for changing sensor noise`},animate:{type:ae,label:`Animate`,toggle:!0,desc:`Start or stop live sensor-noise preview`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)}},palette:{type:W,default:n,desc:`Optional output palette quantization`}},rc={colormap:nc.colormap.default,level:nc.level.default,span:nc.span.default,contrast:nc.contrast.default,sensorWidth:nc.sensorWidth.default,noiseAmount:nc.noiseAmount.default,fixedPatternNoise:nc.fixedPatternNoise.default,crosshair:nc.crosshair.default,animSpeed:nc.animSpeed.default,palette:{...nc.palette.default,options:{levels:256}}},ic=8,ac=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_level;
uniform float u_span;
uniform float u_contrast;
uniform float u_sensorWidth;
uniform float u_noise;
uniform float u_fixedPatternNoise;
uniform float u_frameSeed;
uniform int u_stopCount;
uniform vec3 u_stops[${ic}];
uniform int u_crosshair;
uniform vec3 u_hotColor;

float hash21(vec2 point, float seed) {
  return fract(sin(dot(point, vec2(12.9898, 78.233)) + seed) * 43758.5453);
}

// A detector center can lie on a texel boundary. Pick the texel in pixel
// coordinates so normalized texture sampling cannot move it to the other side.
float visibleLuma(vec2 pixel) {
  ivec2 at = ivec2(clamp(floor(pixel), vec2(0.0), u_res - 1.0));
  return dot(texelFetch(u_source, at, 0).rgb, vec3(0.2126, 0.7152, 0.0722));
}

vec3 sampleGradient(float value) {
  float position = clamp(value, 0.0, 1.0) * float(u_stopCount - 1);
  int index = int(floor(position));
  if (index >= u_stopCount - 1) return u_stops[u_stopCount - 1];
  return mix(u_stops[index], u_stops[index + 1], position - float(index));
}

void main() {
  vec2 pixel = floor(v_uv * u_res);
  float cellSize = max(1.0, u_res.x / max(1.0, u_sensorWidth));
  vec2 cell = floor(pixel / cellSize);
  vec2 cellCenterPixel = (cell + 0.5) * cellSize;
  vec2 sampleOffset = vec2(cellSize * 0.27);

  float luminance = visibleLuma(cellCenterPixel) * 0.4;
  luminance += visibleLuma(cellCenterPixel + sampleOffset) * 0.15;
  luminance += visibleLuma(cellCenterPixel + vec2(-sampleOffset.x, sampleOffset.y)) * 0.15;
  luminance += visibleLuma(cellCenterPixel + vec2(sampleOffset.x, -sampleOffset.y)) * 0.15;
  luminance += visibleLuma(cellCenterPixel - sampleOffset) * 0.15;

  float safeSpan = max(0.01, u_span);
  float proxy = (luminance - (u_level - safeSpan * 0.5)) / safeSpan;
  proxy = (proxy - 0.5) * u_contrast + 0.5;
  float fixedNoise = (hash21(cell, 9.17) - 0.5) * u_fixedPatternNoise;
  float temporalNoise = (hash21(cell, u_frameSeed) - 0.5) * u_noise;
  proxy = clamp(proxy + fixedNoise + temporalNoise, 0.0, 1.0);
  vec3 result = sampleGradient(proxy);

  if (u_crosshair == 1) {
    vec2 center = floor(u_res * 0.5);
    vec2 delta = abs(pixel - center);
    float armLength = floor(min(u_res.x, u_res.y) * 0.04);
    float gap = max(2.0, floor(armLength * 0.4));
    bool horizontal = delta.y < 0.5 && delta.x >= gap && delta.x <= gap + armLength;
    bool vertical = delta.x < 0.5 && delta.y >= gap && delta.y <= gap + armLength;
    if (horizontal || vertical) result = u_hotColor;
  }

  float sourceAlpha = texture(u_source, v_uv).a;
  fragColor = vec4(clamp(result, 0.0, 1.0), sourceAlpha);
}
`,oc=null,sc=(e,t)=>{let n=Math.min(1,Math.max(0,t))*(e.length-1),r=Math.min(e.length-1,Math.floor(n)),i=Math.min(e.length-1,r+1),a=n-r;return[0,1,2].map(t=>e[r][t]+(e[i][t]-e[r][t])*a)},cc=L({name:`Thermal camera`,func:(e,t=rc)=>{let{colormap:n,level:r,span:a,contrast:o,sensorWidth:s,noiseAmount:c,fixedPatternNoise:u,crosshair:f,palette:p}={...rc,...t},m=e.width,h=e.height,g=E();if(!g)return e;let{gl:_,canvas:v}=g,y=(e=>(oc||={thermal:i(e,ac,[`u_source`,`u_res`,`u_level`,`u_span`,`u_contrast`,`u_sensorWidth`,`u_noise`,`u_fixedPatternNoise`,`u_frameSeed`,`u_stopCount`,`u_stops[0]`,`u_crosshair`,`u_hotColor`])}).thermal)(_),b=T(_),x=tc[n]??tc[hs],S=Math.min(ic,x.length),C=new Float32Array(24);for(let e=0;e<S;e+=1)C[e*3]=x[e][0]/255,C[e*3+1]=x[e][1]/255,C[e*3+2]=x[e][2]/255;let w=sc(x,.85);H(v,m,h);let D=V(_,`thermalCamera:source`,m,h);B(_,D,e),l(_,null,m,h,y,()=>{_.activeTexture(_.TEXTURE0),_.bindTexture(_.TEXTURE_2D,D.tex),_.uniform1i(y.uniforms.u_source,0),_.uniform2f(y.uniforms.u_res,m,h),_.uniform1f(y.uniforms.u_level,r),_.uniform1f(y.uniforms.u_span,a),_.uniform1f(y.uniforms.u_contrast,o),_.uniform1f(y.uniforms.u_sensorWidth,s),_.uniform1f(y.uniforms.u_noise,c),_.uniform1f(y.uniforms.u_fixedPatternNoise,u),_.uniform1f(y.uniforms.u_frameSeed,(t._frameIndex??0)%256*7919+31337),_.uniform1i(y.uniforms.u_stopCount,S),_.uniform3fv(y.uniforms[`u_stops[0]`],C),_.uniform1i(y.uniforms.u_crosshair,+!!f),_.uniform3f(y.uniforms.u_hotColor,w[0]/255,w[1]/255,w[2]/255)},b);let O=N(v,m,h);if(!O)return e;let k=K(p),A=k?O:d(O,m,h,p);return U(`Thermal camera`,`WebGL2`,`visible-proxy ${s}px ${n}${k?``:`+palettePass`}`),A??e},options:rc,optionTypes:nc,defaults:rc,description:`Visible-RGB luminance proxy—not emitted-IR temperature—through a low-resolution thermal-camera display`,temporal:!0,requiresGL:!0}),lc={fanAngle:{type:r,range:[30,150],step:1,default:70,desc:`Convex-probe sector angle`},speckle:{type:r,range:[0,1],step:.01,default:.4,desc:`Correlated Rayleigh-envelope speckle strength`},brightness:{type:r,range:[0,3],step:.05,default:2.5,desc:`B-mode receive gain after depth attenuation`},scanLines:{type:G,default:!0,desc:`Reveal subtle radial beam sampling lines`},markers:{type:G,default:!1,desc:`Show illustrative measurement crosses`},animSpeed:{type:r,rate:!0,range:[1,30],step:1,default:12,desc:`Speckle refresh rate in frames per second`},animate:{type:ae,label:`Animate`,toggle:!0,desc:`Start or stop the changing speckle realization`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)}},palette:{type:W,default:n,desc:`Optional palette mapping after B-mode display compression`}},uc={fanAngle:lc.fanAngle.default,speckle:lc.speckle.default,brightness:lc.brightness.default,scanLines:lc.scanLines.default,markers:lc.markers.default,animSpeed:lc.animSpeed.default,palette:{...lc.palette.default,options:{levels:256}}},dc=(e,t,n)=>{let r=Math.sin(e*127.1+t*311.7+n*74.7)*43758.5453;return r-Math.floor(r)},fc=(e,t,n)=>{let r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i,s=a*a*(3-2*a),c=o*o*(3-2*o),l=dc(r,i,n)*(1-s)+dc(r+1,i,n)*s,u=dc(r,i+1,n)*(1-s)+dc(r+1,i+1,n)*s;return l*(1-c)+u*c},pc=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_halfAngleRad;
uniform float u_speckle;
uniform float u_brightness;
uniform int   u_scanLines;
uniform int   u_numBeams;
uniform float u_minRadius;
uniform float u_maxRadius;
uniform float u_seed;
uniform vec2  u_markers[3];
uniform float u_markerSize;
uniform int u_showMarkers;

float hash2(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

float lum(vec3 c) { return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; }

float valueNoise(vec2 p, float seed) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash2(cell + vec2(seed, seed * 0.37));
  float b = hash2(cell + vec2(1.0, 0.0) + vec2(seed, seed * 0.37));
  float c = hash2(cell + vec2(0.0, 1.0) + vec2(seed, seed * 0.37));
  float d = hash2(cell + vec2(1.0, 1.0) + vec2(seed, seed * 0.37));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float sourceLuma(vec2 sourcePx) {
  vec2 bounded = clamp(sourcePx, vec2(0.0), u_res - vec2(1.0));
  vec2 uv = vec2((bounded.x + 0.5) / u_res.x, 1.0 - (bounded.y + 0.5) / u_res.y);
  vec4 sampleValue = texture(u_source, uv);
  return lum(sampleValue.rgb) * sampleValue.a;
}

float backscatter(vec2 sourcePx) {
  float center = sourceLuma(sourcePx);
  float axial = abs(sourceLuma(sourcePx + vec2(0.0, 1.5)) - sourceLuma(sourcePx - vec2(0.0, 1.5)));
  float lateral = abs(sourceLuma(sourcePx + vec2(1.5, 0.0)) - sourceLuma(sourcePx - vec2(1.5, 0.0)));
  float neighborhood = 0.25 * (
    sourceLuma(sourcePx + vec2(0.0, 1.5)) + sourceLuma(sourcePx - vec2(0.0, 1.5)) +
    sourceLuma(sourcePx + vec2(1.5, 0.0)) + sourceLuma(sourcePx - vec2(1.5, 0.0))
  );
  float mismatch = abs(center - neighborhood);
  return clamp(0.025 + axial * 0.72 + lateral * 0.18 + mismatch * 0.2, 0.0, 1.0);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float outputAlpha = texture(u_source, v_uv).a;

  if (u_showMarkers == 1) {
    for (int m = 0; m < 3; m++) {
      vec2 mp = u_markers[m];
      vec2 md = mp - vec2(u_res.x * 0.5, 0.0);
      float mAngle = atan(abs(md.x), md.y);
      if (mAngle <= u_halfAngleRad &&
          ((abs(x - mp.x) <= u_markerSize && abs(y - mp.y) < 0.5) ||
           (abs(y - mp.y) <= u_markerSize && abs(x - mp.x) < 0.5))) {
        fragColor = vec4(220.0/255.0, 220.0/255.0, 100.0/255.0, outputAlpha);
        return;
      }
    }
  }

  float apexX = u_res.x * 0.5;
  float dx = x - apexX;
  float dy = y;
  float dist = sqrt(dx * dx + dy * dy);
  float angle = atan(dx, dy);

  if (abs(angle) > u_halfAngleRad || dist < u_minRadius || dist > u_maxRadius) {
    fragColor = vec4(0.0, 0.0, 0.0, outputAlpha);
    return;
  }

  float beamT = (angle + u_halfAngleRad) / (2.0 * u_halfAngleRad);
  float beamF = beamT * (float(u_numBeams) - 1.0);
  float depthT = clamp((dist - u_minRadius) / max(1.0, u_maxRadius - u_minRadius), 0.0, 1.0);
  vec2 sourcePx = vec2(beamT * (u_res.x - 1.0), depthT * (u_res.y - 1.0));
  float echo = backscatter(sourcePx) * exp(-1.15 * depthT) * u_brightness;
  float uniformValue = valueNoise(vec2(beamF * 0.42, depthT * u_res.y * 0.24), u_seed);
  float rayleigh = min(3.0, sqrt(-2.0 * log(max(1e-6, 1.0 - uniformValue))) / sqrt(3.14159265 / 2.0));
  float L = echo * mix(1.0, rayleigh, u_speckle);

  if (u_scanLines == 1) {
    float beamDist = abs(beamF - floor(beamF + 0.5));
    float beamLine = 1.0 + 0.12 * exp(-beamDist * beamDist * 120.0);
    L *= beamLine;
  }
  L = clamp(L, 0.0, 1.0);
  L = log(1.0 + 18.0 * L) / log(19.0);

  float amberMix = L * L;
  vec3 rgb = vec3(
    L * (200.0 + 55.0 * amberMix),
    L * (180.0 + 40.0 * amberMix),
    L * (120.0 - 40.0 * amberMix)
  ) / 255.0;
  fragColor = vec4(clamp(rgb, 0.0, 1.0), outputAlpha);
}
`,mc=null,hc=L({name:`Ultrasound`,func:(e,t=uc)=>{let n={...uc,...t},r={...n,fanAngle:z(n.fanAngle,uc.fanAngle,30,150),speckle:z(n.speckle,uc.speckle,0,1),brightness:z(n.brightness,uc.brightness,0,3),scanLines:M(n.scanLines,uc.scanLines),markers:M(n.markers,uc.markers),animSpeed:z(n.animSpeed,uc.animSpeed,1,30,!0),palette:te(n.palette,uc.palette)},{fanAngle:a,speckle:o,brightness:c,scanLines:u,markers:f,palette:p}=r,m=r._frameIndex||0,g=e.width,_=e.height,y=a/2*Math.PI/180,b=_*.08,x=_*.95,S=Math.max(3,Math.floor(Math.min(g,_)*.015)),C=[[Math.floor(g*.35),Math.floor(_*.4)],[Math.floor(g*.65),Math.floor(_*.4)],[Math.floor(g*.5),Math.floor(_*.7)]];if(D()&&r._webglAcceleration!==!1){let t=E();if(t){let{gl:n,canvas:r}=t,s=(e=>mc||={us:i(e,pc,[`u_source`,`u_res`,`u_halfAngleRad`,`u_speckle`,`u_brightness`,`u_scanLines`,`u_numBeams`,`u_minRadius`,`u_maxRadius`,`u_seed`,`u_markers`,`u_markerSize`,`u_showMarkers`])})(n),h=T(n);H(r,g,_);let v=V(n,`ultrasound:source`,g,_);B(n,v,e),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.LINEAR);let w=new Float32Array(6);for(let e=0;e<3;e++)w[e*2]=C[e][0],w[e*2+1]=C[e][1];l(n,null,g,_,s.us,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,v.tex),n.uniform1i(s.us.uniforms.u_source,0),n.uniform2f(s.us.uniforms.u_res,g,_),n.uniform1f(s.us.uniforms.u_halfAngleRad,y),n.uniform1f(s.us.uniforms.u_speckle,o),n.uniform1f(s.us.uniforms.u_brightness,c),n.uniform1i(s.us.uniforms.u_scanLines,+!!u),n.uniform1i(s.us.uniforms.u_numBeams,128),n.uniform1f(s.us.uniforms.u_minRadius,b),n.uniform1f(s.us.uniforms.u_maxRadius,x),n.uniform1f(s.us.uniforms.u_seed,(m*7919+31337)%1e6*.001),n.uniform2fv(s.us.uniforms.u_markers,w),n.uniform1f(s.us.uniforms.u_markerSize,S),n.uniform1i(s.us.uniforms.u_showMarkers,+!!f)},h);let E=N(r,g,_);if(E){let e=K(p),t=e?E:d(E,g,_,p);if(t)return U(`Ultrasound`,`WebGL2`,`fanAngle=${a}${e?``:`+palettePass`}`),t}}}s(`Ultrasound`,!1,`fallback JS`);let w=P(e,!1),k=e.getContext(`2d`),A=w.getContext(`2d`);if(!k||!A)return e;let j=k.getImageData(0,0,g,_).data,F=new Uint8ClampedArray(j.length),L=g/2,R=new Float32Array(g*_);for(let e=0;e<_;e++)for(let t=0;t<g;t++){let n=O(t,e,g);R[e*g+t]=(j[n]*.2126+j[n+1]*.7152+j[n+2]*.0722)/255*(j[n+3]/255)}let ee=(e,t)=>{let n=Math.max(0,Math.min(g-1,e)),r=Math.max(0,Math.min(_-1,t)),i=Math.floor(n),a=Math.floor(r),o=Math.min(g-1,i+1),s=Math.min(_-1,a+1),c=n-i,l=r-a;return R[a*g+i]*(1-c)*(1-l)+R[a*g+o]*c*(1-l)+R[s*g+i]*(1-c)*l+R[s*g+o]*c*l};for(let e=0;e<_;e++)for(let t=0;t<g;t++){let n=O(t,e,g),r=t-L,i=+e,a=Math.sqrt(r*r+i*i),s=Math.atan2(r,i);if(Math.abs(s)>y||a<b||a>x){I(F,n,0,0,0,j[n+3]);continue}let l=(s+y)/(2*y),d=l*127,f=Math.max(0,Math.min(1,(a-b)/Math.max(1,x-b))),S=l*(g-1),C=f*(_-1),w=lt(ee(S,C),ee(S,C-1.5),ee(S,C+1.5),ee(S-1.5,C),ee(S+1.5,C))*ut(f)*c,T=fc(d*.42,f*_*.24,m*7919+31337);if(w*=dt(T,o),u){let e=Math.abs(d-Math.round(d)),t=1+.12*Math.exp(-e*e*120);w*=t}w=Math.max(0,Math.min(1,w)),w=Math.log(1+18*w)/Math.log(19);let E=w*w,D=Math.round(w*(200+55*E)),k=Math.round(w*(180+40*E)),A=Math.round(w*(120-40*E)),M=v(p,h(D,k,A,j[n+3]),p.options,!1);I(F,n,M[0],M[1],M[2],j[n+3])}let ne=[220,220,100];if(f)for(let[e,t]of C){let n=e-L,r=+t;if(!(Math.atan2(Math.abs(n),r)>y)){for(let n=-S;n<=S;n++){let r=e+n;if(r<0||r>=g)continue;let i=O(r,t,g);I(F,i,ne[0],ne[1],ne[2],j[i+3])}for(let n=-S;n<=S;n++){let r=t+n;if(r<0||r>=_)continue;let i=O(e,r,g);I(F,i,ne[0],ne[1],ne[2],j[i+3])}}}return A.putImageData(new ImageData(F,g,_),0,0),w},options:uc,optionTypes:lc,defaults:uc,description:`Source-derived acoustic-impedance proxy rendered as a convex B-mode sector with boundary echoes, depth attenuation, and correlated speckle`,temporal:!0}),gc={scale:{type:r,range:[5,200],step:5,default:50,desc:`Turbulence noise feature size`},strength:{type:r,range:[0,100],step:1,default:20,desc:`Pixel displacement distance`},octaves:{type:r,range:[1,6],step:1,default:3,desc:`Fractal detail layers`},seed:{type:r,range:[0,999],step:1,default:42,desc:`Random seed for noise pattern`},palette:{type:W,default:n,desc:`Optional output palette and quantization`}},_c={scale:gc.scale.default,strength:gc.strength.default,octaves:gc.octaves.default,seed:gc.seed.default,palette:{...gc.palette.default,options:{levels:256}}},el=`#version 300 es
precision highp float;
precision highp int;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_scale;
uniform float u_strength;
uniform int   u_octaves;
uniform uint  u_seed;
uniform float u_levels;

uint imul32(uint a, uint b) { return a * b; }

float hash2(int xi, int yi, uint seed) {
  uint h = seed + uint(xi) * 374761393u + uint(yi) * 668265263u;
  h = (h ^ (h >> 13)) * 1274126177u;
  h = h ^ (h >> 16);
  return float(h) / 4294967295.0;
}

float noise2d(float px, float py, uint seed) {
  int x0 = int(floor(px));
  int y0 = int(floor(py));
  float fx = px - float(x0);
  float fy = py - float(y0);
  float u = fx * fx * (3.0 - 2.0 * fx);
  float v = fy * fy * (3.0 - 2.0 * fy);
  float n00 = hash2(x0, y0, seed) * 2.0 - 1.0;
  float n10 = hash2(x0 + 1, y0, seed) * 2.0 - 1.0;
  float n01 = hash2(x0, y0 + 1, seed) * 2.0 - 1.0;
  float n11 = hash2(x0 + 1, y0 + 1, seed) * 2.0 - 1.0;
  return n00 * (1.0 - u) * (1.0 - v) + n10 * u * (1.0 - v)
       + n01 * (1.0 - u) * v + n11 * u * v;
}

float fbm(float x, float y, int octaves, uint seed) {
  float value = 0.0;
  float amp = 1.0;
  float freq = 1.0;
  float maxAmp = 0.0;
  for (int i = 0; i < 6; i++) {
    if (i >= octaves) break;
    value += noise2d(x * freq, y * freq, seed + uint(i) * 1000u) * amp;
    maxAmp += amp;
    amp *= 0.5;
    freq *= 2.0;
  }
  return value / max(maxAmp, 1e-5);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float nx = x / u_scale, ny = y / u_scale;
  float dx = fbm(nx, ny, u_octaves, u_seed) * u_strength;
  float dy = fbm(nx, ny, u_octaves, u_seed + 500u) * u_strength;
  vec2 src = clamp(vec2(x + dx, y + dy), vec2(0.0), u_res - vec2(1.0));
  vec2 suv = vec2((src.x + 0.5) / u_res.x, 1.0 - (src.y + 0.5) / u_res.y);
  vec4 c = texture(u_source, suv);
  vec3 rgb = c.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, c.a);
}
`,tl=null,nl=(e,t,n)=>{let r=n+Math.imul(e,374761393)+Math.imul(t,668265263)>>>0,i=Math.imul(r^r>>>13,0x4bf19f61)>>>0;return((i^i>>>16)>>>0)/0xffffffff},rl=(e,t,n)=>{let r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i,s=a*a*(3-2*a),c=o*o*(3-2*o),l=nl(r,i,n)*2-1,u=nl(r+1,i,n)*2-1,d=nl(r,i+1,n)*2-1,f=nl(r+1,i+1,n)*2-1;return l*(1-s)*(1-c)+u*s*(1-c)+d*(1-s)*c+f*s*c},il=(e,t,n,r)=>{let i=0,a=1,o=1,s=0;for(let c=0;c<n;c++)i+=rl(e*o,t*o,r+c*1e3)*a,s+=a,a*=.5,o*=2;return i/s},al=L({name:`Turbulence`,func:(e,t=_c)=>{let{scale:n,strength:r,octaves:a,seed:o,palette:c}=t,u=e.width,f=e.height;if(D()&&t._webglAcceleration!==!1){let t=E();if(t){let{gl:s,canvas:p}=t,m=(e=>tl||={turb:i(e,el,[`u_source`,`u_res`,`u_scale`,`u_strength`,`u_octaves`,`u_seed`,`u_levels`])})(s),h=T(s);H(p,u,f);let g=V(s,`turbulence:source`,u,f);B(s,g,e),l(s,null,u,f,m.turb,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,g.tex),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.LINEAR),s.uniform1i(m.turb.uniforms.u_source,0),s.uniform2f(m.turb.uniforms.u_res,u,f),s.uniform1f(m.turb.uniforms.u_scale,n),s.uniform1f(m.turb.uniforms.u_strength,r),s.uniform1i(m.turb.uniforms.u_octaves,Math.max(1,Math.min(6,Math.round(a)))),s.uniform1ui(m.turb.uniforms.u_seed,Math.abs(o|0)>>>0);let e=K(c),t=c.options;s.uniform1f(m.turb.uniforms.u_levels,e?t?.levels??256:256)},h);let _=N(p,u,f);if(_){let e=K(c),t=e?_:d(_,u,f,c);if(t)return U(`Turbulence`,`WebGL2`,`scale=${n} oct=${a}${e?``:`+palettePass`}`),t}}}s(`Turbulence`,!1,`fallback JS`);let p=P(e,!1),m=e.getContext(`2d`),g=p.getContext(`2d`);if(!m||!g)return e;let _=m.getImageData(0,0,u,f).data,y=new Uint8ClampedArray(_.length);for(let e=0;e<f;e++)for(let t=0;t<u;t++){let i=t/n,s=e/n,l=il(i,s,a,o)*r,d=il(i,s,a,o+500)*r,p=t+l,m=e+d,g=Math.floor(p),b=Math.floor(m),x=p-g,S=m-b,C=e=>{let t=(t,n)=>_[O(Math.max(0,Math.min(u-1,t)),Math.max(0,Math.min(f-1,n)),u)+e];return t(g,b)*(1-x)*(1-S)+t(g+1,b)*x*(1-S)+t(g,b+1)*(1-x)*S+t(g+1,b+1)*x*S},w=O(t,e,u),T=v(c,h(Math.round(C(0)),Math.round(C(1)),Math.round(C(2)),Math.round(C(3))),c.options,!1);I(y,w,T[0],T[1],T[2],Math.round(C(3)))}return g.putImageData(new ImageData(y,u,f),0,0),p},optionTypes:gc,options:_c,defaults:_c}),ol=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_scale;
uniform float u_fadeGradient;
uniform float u_dotDensity;

float mulberryFirst(int seed) {
  uint s = uint(seed) + 0x6D2B79F5u;
  uint t = (s ^ (s >> 15u)) * (1u | s);
  t = ((t ^ (t >> 7u)) * (61u | t)) ^ t;
  t = t ^ (t >> 14u);
  return float(t) / 4294967296.0;
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  float sx = floor(jsX / u_scale) * u_scale;
  float sy = floor(jsY / u_scale) * u_scale;
  float sampleX = min(u_res.x - 1.0, sx + floor(u_scale * 0.5));
  float sampleY = min(u_res.y - 1.0, sy + floor(u_scale * 0.5));
  float edgeDist = min(sampleY, u_res.y - 1.0 - sampleY) / max(1.0, u_res.y - 1.0);
  float curlFade = u_fadeGradient > 0.0
    ? min(1.0, edgeDist / (u_fadeGradient * 0.1 + 0.05))
    : 1.0;
  vec3 src = texture(u_source, vec2((sampleX + 0.5) / u_res.x,
                                    1.0 - (sampleY + 0.5) / u_res.y)).rgb;
  float lum = 0.2126 * src.r + 0.7152 * src.g + 0.0722 * src.b;
  float darkness = (1.0 - lum) * u_dotDensity * curlFade;

  int cellX = int(floor(jsX / u_scale));
  int cellY = int(floor(jsY / u_scale));
  int seed = cellX * 31 + cellY * 997 + 42;
  // An even screen carries the picture; a share of chance keeps the uneven burn of a worn head.
  int rank = 0;
  for (int bit = 0; bit < 3; bit++) {
    int bx = (cellX >> bit) & 1;
    int by = (cellY >> bit) & 1;
    rank += ((bx ^ by) * 2 + by) << (2 * (2 - bit));
  }
  float roll = mix((float(rank) + 0.5) / 64.0, mulberryFirst(seed), 0.2);
  bool printed = darkness > roll * 0.8;

  vec3 outRgb;
  if (printed) {
    float fade = 1.0 - u_fadeGradient * (1.0 - curlFade);
    outRgb = vec3(
      floor(30.0 + (1.0 - fade) * 40.0 + 0.5),
      floor(25.0 + (1.0 - fade) * 30.0 + 0.5),
      floor(35.0 + (1.0 - fade) * 20.0 + 0.5)
    );
  } else {
    outRgb = vec3(248.0, 245.0, 240.0);
  }
  fragColor = vec4(outRgb / 255.0, texture(u_source, v_uv).a);
}
`,sl=null,cl=(e,t,n,r,a,o)=>{let s=E();if(!s)return null;let{gl:c,canvas:u}=s,d=(e=>sl||={prog:i(e,ol,[`u_source`,`u_res`,`u_scale`,`u_fadeGradient`,`u_dotDensity`])})(c),f=T(c);H(u,t,n);let p=V(c,`thermalPrinter:source`,t,n);return B(c,p,e),l(c,null,t,n,d.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(d.prog.uniforms.u_source,0),c.uniform2f(d.prog.uniforms.u_res,t,n),c.uniform1f(d.prog.uniforms.u_scale,r),c.uniform1f(d.prog.uniforms.u_fadeGradient,a),c.uniform1f(d.prog.uniforms.u_dotDensity,o)},f),N(u,t,n)},ll={resolution:{type:r,range:[50,400],step:10,default:200,desc:`Print resolution in pixels wide`},fadeGradient:{type:r,range:[0,1],step:.05,default:.3,desc:`Thermal fade toward paper edges`},dotDensity:{type:r,range:[0,1],step:.05,default:.8,desc:`Heat/density response of each fixed print-head dot`},palette:{type:W,default:n,desc:`Optional output palette; defaults to binary receipt-paper tones`}},ul={resolution:ll.resolution.default,fadeGradient:ll.fadeGradient.default,dotDensity:ll.dotDensity.default,palette:{...ll.palette.default,options:{levels:2}}},dl=L({name:`Thermal Printer`,func:(e,t=ul)=>{let{resolution:n=ul.resolution,fadeGradient:r=ul.fadeGradient,dotDensity:i=ul.dotDensity,palette:a=ul.palette}=t,o=e.width,s=e.height,c=cl(e,o,s,Math.max(1,Math.round(o/n)),r,i);if(!c)return e;let l=K(a),u=l?c:d(c,o,s,a);return U(`Thermal Printer`,`WebGL2`,`res=${n} density=${i}${l?``:`+palettePass`}`),u??e},optionTypes:ll,options:ul,defaults:ul,description:`Static direct-thermal receipt print on a discrete line-head dot lattice with density response and edge fading`,requiresGL:!0}),fl={BAYER_8X8:`BAYER_8X8`,BAYER_16X16:`BAYER_16X16`,HALFTONE_DOT:`HALFTONE_DOT`,DIAGONAL:`DIAGONAL`,CROSS:`CROSS`,DIAMOND:`DIAMOND`},pl=(()=>{let e=new Float32Array(64),t=(e,n,r)=>{if(r===1)return 0;let i=r>>1;return[0,2,3,1][+(e>=i)+(n>=i?2:0)]+4*t(e%i,n%i,i)};for(let n=0;n<8;n++)for(let r=0;r<8;r++)e[n*8+r]=t(r,n,8)/64;return e})(),ml=64,hl=e=>{let t=new Map;for(let n of e)t.set(n,(t.get(n)??0)+1);let n=new Map,r=0;for(let[i,a]of[...t].sort((e,t)=>e[0]-t[0]))n.set(i,(r+a/2)/e.length),r+=a;return e.map(e=>n.get(e)??e)},gl=(e,t)=>{let n=new Float32Array(t*t);switch(e){case fl.BAYER_8X8:for(let e=0;e<t;e++)for(let r=0;r<t;r++)n[e*t+r]=pl[e%8*8+r%8];return{data:n,w:t,h:t};case fl.BAYER_16X16:for(let e=0;e<t;e++)for(let r=0;r<t;r++){let i=r%16,a=e%16,o=pl[a%8*8+i%8],s=+(i>=8)+(a>=8?2:0);n[e*t+r]=o+[0,2,3,1][s]/256}return{data:n,w:t,h:t};case fl.HALFTONE_DOT:for(let e=0;e<t;e++)for(let r=0;r<t;r++){let i=r%8-3.5,a=e%8-3.5;n[e*t+r]=i*i+a*a}return{data:hl(n),w:t,h:t};case fl.DIAGONAL:for(let e=0;e<t;e++)for(let r=0;r<t;r++)n[e*t+r]=(r+e)%8/8;return{data:n,w:t,h:t};case fl.CROSS:for(let e=0;e<t;e++)for(let r=0;r<t;r++){let i=Math.abs(r%8-3.5),a=Math.abs(e%8-3.5);n[e*t+r]=Math.min(i,a)+.1*Math.max(i,a)}return{data:hl(n),w:t,h:t};case fl.DIAMOND:for(let e=0;e<t;e++)for(let r=0;r<t;r++){let i=Math.abs(r%8-3.5),a=Math.abs(e%8-3.5);n[e*t+r]=i+a}return{data:hl(n),w:t,h:t};default:return n.fill(.5),{data:n,w:t,h:t}}},_l={pattern:{type:e,options:[{name:`Bayer 8x8`,value:fl.BAYER_8X8},{name:`Bayer 16x16`,value:fl.BAYER_16X16},{name:`Halftone dot`,value:fl.HALFTONE_DOT},{name:`Diagonal`,value:fl.DIAGONAL},{name:`Cross`,value:fl.CROSS},{name:`Diamond`,value:fl.DIAMOND}],default:fl.BAYER_8X8,desc:`Threshold pattern shape`},scale:{type:r,range:[1,8],step:1,default:1,desc:`Pattern tile scale factor`},palette:{type:W,default:n,desc:`Optional output palette and quantization`}},eu={pattern:_l.pattern.default,scale:_l.scale.default,palette:{..._l.palette.default,options:{levels:2}}},tu=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_pattern;
uniform vec2  u_res;
uniform float u_patternSize;
uniform float u_scale;
uniform bool  u_linear;
${sr}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 c = texture(u_source, suv);
  // Measured in light when gamma-correct, so the dots give the source's brightness.
  vec3 light = u_linear ? oc_srgbToLinear(c.rgb) : c.rgb;
  float lum = 0.2126 * light.r + 0.7152 * light.g + 0.0722 * light.b;

  float px_ = floor(x / max(u_scale, 1.0));
  float py_ = floor(y / max(u_scale, 1.0));
  float tx = mod(px_, u_patternSize);
  float ty = mod(py_, u_patternSize);
  float threshold = texelFetch(u_pattern, ivec2(int(tx), int(ty)), 0).r;

  float v = lum > threshold ? 1.0 : 0.0;
  fragColor = vec4(v, v, v, c.a);
}
`,nu=null,ru=(e,t,n)=>{if(t.patternTex&&t.patternKey===n)return t.patternTex;if(!t.patternTex){let n=e.createTexture();if(!n)return null;t.patternTex=n,e.bindTexture(e.TEXTURE_2D,n),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}let{data:r}=gl(n,ml),i=new Uint8Array(r.length);for(let e=0;e<r.length;e++)i[e]=Math.round(r[e]*255);return e.bindTexture(e.TEXTURE_2D,t.patternTex),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,e.R8,ml,ml,0,e.RED,e.UNSIGNED_BYTE,i),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),t.patternKey=n,t.patternTex},iu=L({name:`Threshold Map`,func:(e,t=eu)=>{let{pattern:n=eu.pattern,scale:r=eu.scale,palette:a=eu.palette}=t,o=e.width,c=e.height;if(D()&&t._webglAcceleration!==!1){let s=E();if(s){let{gl:u,canvas:f}=s,p=(e=>nu||={prog:i(e,tu,[`u_source`,`u_pattern`,`u_res`,`u_patternSize`,`u_scale`,`u_linear`]),patternTex:null,patternKey:``})(u),m=T(u),h=ru(u,p,n);if(h){H(f,o,c);let i=V(u,`thresholdMap:source`,o,c);B(u,i,e),l(u,null,o,c,p.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,i.tex),u.uniform1i(p.prog.uniforms.u_source,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,h),u.uniform1i(p.prog.uniforms.u_pattern,1),u.uniform2f(p.prog.uniforms.u_res,o,c),u.uniform1f(p.prog.uniforms.u_patternSize,ml),u.uniform1f(p.prog.uniforms.u_scale,r),u.uniform1i(p.prog.uniforms.u_linear,+!!t._linearize)},m);let s=N(f,o,c);if(s){let e=K(a),t=e?s:d(s,o,c,a);if(t)return U(`Threshold Map`,`WebGL2`,`${n} scale=${r}${e?``:`+palettePass`}`),t}}}}s(`Threshold Map`,!1,`fallback JS`);let u=P(e,!1),f=e.getContext(`2d`),p=u.getContext(`2d`);if(!f||!p)return e;let m=f.getImageData(0,0,o,c).data,g=new Uint8ClampedArray(m.length),{data:_,w:y}=gl(n,ml);for(let e=0;e<c;e++)for(let n=0;n<o;n++){let i=O(n,e,o),s=e=>t._linearize?dr(e/255):e/255,c=.2126*s(m[i])+.7152*s(m[i+1])+.0722*s(m[i+2]),l=Math.floor(n/r)%y,u=c>_[Math.floor(e/r)%y*y+l]?255:0,d=v(a,h(u,u,u,m[i+3]),a.options,!1);I(g,i,d[0],d[1],d[2],m[i+3])}return p.putImageData(new ImageData(g,o,c),0,0),u},optionTypes:_l,options:eu,defaults:eu});R(()=>{nu=null});var au={focusPosition:{type:r,range:[0,1],step:.01,default:.5,desc:`Vertical position of the in-focus band (0=top, 1=bottom)`},focusWidth:{type:r,range:[.01,.5],step:.01,default:.15,desc:`Height of the sharp focus band as fraction of image`},blurAmount:{type:r,range:[1,20],step:1,default:8,desc:`Gaussian blur sigma for out-of-focus areas`},saturationBoost:{type:r,range:[0,.5],step:.05,default:.2,desc:`Extra color saturation for a miniature/toy look`},palette:{type:W,default:n,desc:`Optional output palette and quantization`}},ou={focusPosition:au.focusPosition.default,focusWidth:au.focusWidth.default,blurAmount:au.blurAmount.default,saturationBoost:au.saturationBoost.default,palette:{...au.palette.default,options:{levels:256}}},su=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
${sr}
void main() {
  vec4 c = texture(u_source, v_uv);
  fragColor = vec4(oc_srgbToLinear(c.rgb), c.a);
}
`,cu=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_blur;
uniform vec2  u_res;
uniform float u_focusCenter;   // pixel Y
uniform float u_bandHalf;
uniform float u_transitionZone;
uniform float u_saturationBoost;
uniform float u_levels;
${sr}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);

  vec4 src = texture(u_source, suv);
  vec4 blur = texture(u_blur, suv);
  float dist = abs(y - u_focusCenter);
  float t = dist < u_bandHalf ? 0.0
    : smoothstep(0.0, 1.0, (dist - u_bandHalf) / max(u_transitionZone, 1e-4));
  vec3 srcLin = oc_srgbToLinear(src.rgb);
  vec3 mixedLin = mix(srcLin, blur.rgb, t);
  vec3 rgb = oc_linearToSrgb(mixedLin);

  if (u_saturationBoost > 0.0) {
    float gray = 0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b;
    rgb = clamp(vec3(gray) + (rgb - vec3(gray)) * (1.0 + u_saturationBoost), 0.0, 1.0);
  }

  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, src.a);
}
`,lu=null,uu=L({name:`Tilt Shift`,func:(e,t=ou)=>{let{focusPosition:n,focusWidth:r,blurAmount:a,saturationBoost:o,palette:s}=t,c=e.width,u=e.height,m=s?.options,h=E();if(!h)return e;let{gl:g,canvas:_}=h,v=(e=>lu||={linear:i(e,su,[`u_source`]),comp:i(e,cu,[`u_source`,`u_blur`,`u_res`,`u_focusCenter`,`u_bandHalf`,`u_transitionZone`,`u_saturationBoost`,`u_levels`])})(g),y=T(g);H(_,c,u);let b=V(g,`tiltShift:source`,c,u);B(g,b,e);let x=e=>f(g,e,c,u)??V(g,e,c,u),S=x(`tiltShift:linear`),C=x(`tiltShift:blurH`),w=x(`tiltShift:blurV`);l(g,S,c,u,v.linear,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,b.tex),g.uniform1i(v.linear.uniforms.u_source,0)},y),p(g,y,S,C,w,c,u,Math.max(.5,a));let D=u*n,O=u*r/2,k=u*.3,A=K(s);l(g,null,c,u,v.comp,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,b.tex),g.uniform1i(v.comp.uniforms.u_source,0),g.activeTexture(g.TEXTURE1),g.bindTexture(g.TEXTURE_2D,w.tex),g.uniform1i(v.comp.uniforms.u_blur,1),g.uniform2f(v.comp.uniforms.u_res,c,u),g.uniform1f(v.comp.uniforms.u_focusCenter,D),g.uniform1f(v.comp.uniforms.u_bandHalf,O),g.uniform1f(v.comp.uniforms.u_transitionZone,k),g.uniform1f(v.comp.uniforms.u_saturationBoost,o),g.uniform1f(v.comp.uniforms.u_levels,A?m?.levels??256:256)},y);let j=N(_,c,u);if(!j)return e;let M=A?j:d(j,c,u,s);return U(`Tilt Shift`,`WebGL2`,`sigma=${a}${A?``:`+palettePass`}`),M??e},optionTypes:au,options:ou,defaults:ou,requiresGL:!0}),du={CIRCLE:`CIRCLE`,ELLIPSE:`ELLIPSE`},fu={strength:{type:r,range:[0,1],step:.05,default:.5,desc:`Maximum darkening amount at the edges`},radius:{type:r,range:[.2,1.5],step:.05,default:.8,desc:`Distance from center where darkening begins`},softness:{type:r,range:[.1,1],step:.05,default:.4,desc:`Width of the transition zone between clear and dark`},shape:{type:e,options:[{name:`Circle`,value:du.CIRCLE},{name:`Ellipse`,value:du.ELLIPSE}],default:du.ELLIPSE,desc:`Vignette shape — ellipse matches the image aspect ratio`},palette:{type:W,default:n,desc:`Optional output palette and quantization`}},pu={strength:fu.strength.default,radius:fu.radius.default,softness:fu.softness.default,shape:fu.shape.default,palette:{...fu.palette.default,options:{levels:256}}},mu=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_strength;
uniform float u_radius;
uniform float u_softness;
uniform int   u_shape;        // 0 CIRCLE, 1 ELLIPSE
uniform float u_levels;

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 c = texture(u_source, suv);

  // Both shapes have a distance of sqrt(2) in the corners.
  vec2 fromCenter = vec2(x, y) + 0.5 - u_res * 0.5;
  float dist = u_shape == 1
    ? length(fromCenter / u_res) * 2.0
    : length(fromCenter) / length(u_res) * 2.8284271;
  float vign = smoothstep(u_radius - u_softness, u_radius + u_softness, dist);
  float factor = 1.0 - vign * u_strength;

  vec3 rgb = clamp(c.rgb * factor, 0.0, 1.0);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, c.a);
}
`,hu=null,gu=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},_u=L({name:`Vignette`,func:(e,t=pu)=>{let{strength:n,radius:r,softness:a,shape:o,palette:c}=t,u=e.width,f=e.height;if(D()&&t._webglAcceleration!==!1){let t=E();if(t){let{gl:s,canvas:p}=t,m=(e=>hu||={vig:i(e,mu,[`u_source`,`u_res`,`u_strength`,`u_radius`,`u_softness`,`u_shape`,`u_levels`])})(s),h=T(s);H(p,u,f);let g=V(s,`vignette:source`,u,f);B(s,g,e),l(s,null,u,f,m.vig,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,g.tex),s.uniform1i(m.vig.uniforms.u_source,0),s.uniform2f(m.vig.uniforms.u_res,u,f),s.uniform1f(m.vig.uniforms.u_strength,n),s.uniform1f(m.vig.uniforms.u_radius,r),s.uniform1f(m.vig.uniforms.u_softness,a),s.uniform1i(m.vig.uniforms.u_shape,+(o===du.ELLIPSE));let e=K(c),t=c.options;s.uniform1f(m.vig.uniforms.u_levels,e?t?.levels??256:256)},h);let _=N(p,u,f);if(_){let e=K(c),t=e?_:d(_,u,f,c);if(t)return U(`Vignette`,`WebGL2`,`${o} s=${n}${e?``:`+palettePass`}`),t}}}s(`Vignette`,!1,`fallback JS`);let p=P(e,!1),m=e.getContext(`2d`),g=p.getContext(`2d`);if(!m||!g)return e;let _=m.getImageData(0,0,u,f).data,y=new Uint8ClampedArray(_.length);for(let e=0;e<f;e++)for(let t=0;t<u;t++){let i=O(t,e,u),s=t+.5-u/2,l=e+.5-f/2,d=o===du.ELLIPSE?Math.hypot(s/u,l/f)*2:Math.hypot(s,l)/Math.hypot(u,f)*2*Math.SQRT2,p=1-gu(r-a,r+a,d)*n,m=Math.max(0,Math.min(255,Math.round(_[i]*p))),g=Math.max(0,Math.min(255,Math.round(_[i+1]*p))),b=Math.max(0,Math.min(255,Math.round(_[i+2]*p))),x=v(c,h(m,g,b,_[i+3]),c.options,!1);I(y,i,x[0],x[1],x[2],_[i+3])}return g.putImageData(new ImageData(y,u,f),0,0),p},optionTypes:fu,options:pu,defaults:pu}),ed=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_lineSpacing;
uniform float u_amplitude;
uniform float u_cosA;
uniform float u_sinA;

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  vec3 src = texture(u_source, vec2((jsX + 0.5) / u_res.x, 1.0 - (jsY + 0.5) / u_res.y)).rgb * 255.0;
  float luma = src.r * 0.2126 + src.g * 0.7152 + src.b * 0.0722;
  float darkness = 1.0 - luma / 255.0;

  float perpDist = jsX * u_sinA - jsY * u_cosA;
  float parDist  = jsX * u_cosA + jsY * u_sinA;

  float period = u_lineSpacing * 2.0;
  float rawMod = mod(parDist, period);
  float sawPhase = mod(rawMod + period, period);
  float sawValue = sawPhase < (period * 0.5)
    ? (sawPhase / (period * 0.5)) * u_amplitude
    : ((period - sawPhase) / (period * 0.5)) * u_amplitude;

  float zigzagCentre = floor(perpDist / u_lineSpacing + 0.5) * u_lineSpacing;
  float dist = abs(perpDist - zigzagCentre + sawValue - u_amplitude * 0.5);

  float thickness = darkness * u_lineSpacing * 0.8;
  // dist is measured straight across the base line; a slanted stroke is closer.
  float slope = u_amplitude / u_lineSpacing;
  float ink = clamp((thickness * 0.5 - dist) / sqrt(1.0 + slope * slope) + 0.5, 0.0, 1.0)
    * min(1.0, thickness);
  fragColor = vec4(vec3(1.0 - ink), texture(u_source, v_uv).a);
}
`,td=null,nd=(e,t,n,r,a,o)=>{let s=E();if(!s)return null;let{gl:c,canvas:u}=s,d=(e=>td||={prog:i(e,ed,[`u_source`,`u_res`,`u_lineSpacing`,`u_amplitude`,`u_cosA`,`u_sinA`])})(c),f=T(c);H(u,t,n);let p=V(c,`zigzag:source`,t,n);return B(c,p,e),l(c,null,t,n,d.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(d.prog.uniforms.u_source,0),c.uniform2f(d.prog.uniforms.u_res,t,n),c.uniform1f(d.prog.uniforms.u_lineSpacing,r),c.uniform1f(d.prog.uniforms.u_amplitude,a),c.uniform1f(d.prog.uniforms.u_cosA,Math.cos(o)),c.uniform1f(d.prog.uniforms.u_sinA,Math.sin(o))},f),N(u,t,n)},rd={lineSpacing:{type:r,range:[2,12],step:1,default:4,desc:`Distance between zigzag lines`},angle:{type:r,range:[0,180],step:1,default:45,desc:`Line angle in degrees`},amplitude:{type:r,range:[1,10],step:1,default:3,desc:`Zigzag wave height`},palette:{type:W,default:n,desc:`Optional output palette and quantization`}},id={lineSpacing:rd.lineSpacing.default,angle:rd.angle.default,amplitude:rd.amplitude.default,palette:{...rd.palette.default,options:{levels:256}}},ad=L({name:`Zigzag`,func:(e,t=id)=>{let{lineSpacing:n,angle:r,amplitude:i,palette:a}=t,o=e.width,s=e.height,c=nd(e,o,s,n,i,r*Math.PI/180);if(!c)return e;let l=K(a),u=l?c:d(c,o,s,a);return U(`Zigzag`,`WebGL2`,`spacing=${n} angle=${r}${l?``:`+palettePass`}`),u??e},options:id,optionTypes:rd,defaults:id,requiresGL:!0}),od=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_colorFringe;
uniform int u_chromaRadius;
uniform float u_tuningRadians;
uniform float u_rollOffset;
uniform float u_banding;
uniform float u_rfNoise;
uniform float u_frame;
uniform float u_fieldRate;

vec4 fetchPixel(float x, float yJs) {
  float wrappedY = mod(mod(yJs, u_res.y) + u_res.y, u_res.y);
  float sampleX = clamp(x, 0.0, u_res.x - 1.0);
  return texture(u_source, vec2((sampleX + 0.5) / u_res.x, 1.0 - (wrappedY + 0.5) / u_res.y));
}

vec3 rgbToYiq(vec3 rgb) {
  return vec3(
    dot(rgb, vec3(0.299, 0.587, 0.114)),
    dot(rgb, vec3(0.596, -0.275, -0.321)),
    dot(rgb, vec3(0.212, -0.523, 0.311))
  );
}

vec3 yiqToRgb(vec3 yiq) {
  return vec3(
    yiq.x + 0.956 * yiq.y + 0.621 * yiq.z,
    yiq.x - 0.272 * yiq.y - 0.647 * yiq.z,
    yiq.x - 1.106 * yiq.y + 1.703 * yiq.z
  );
}

float hash(vec2 p, float seed) {
  return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453);
}

void main() {
  float x = floor(v_uv.x * u_res.x);
  float yJs = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  float sourceY = yJs + u_rollOffset;
  vec4 centre = fetchPixel(x, sourceY);
  float ySignal = rgbToYiq(centre.rgb).x;
  vec2 chroma = vec2(0.0);
  float weightSum = 0.0;
  for (int offset = -10; offset <= 10; offset++) {
    if (offset < -u_chromaRadius || offset > u_chromaRadius) continue;
    float weight = float(u_chromaRadius + 1 - abs(offset));
    vec3 yiq = rgbToYiq(fetchPixel(x + u_colorFringe + float(offset), sourceY).rgb);
    chroma += yiq.yz * weight;
    weightSum += weight;
  }
  chroma /= max(1.0, weightSum);
  float cosine = cos(u_tuningRadians);
  float sine = sin(u_tuningRadians);
  chroma = mat2(cosine, -sine, sine, cosine) * chroma;
  float humPhase = (yJs / max(1.0, u_res.y)) * 12.5663706
    + u_frame * (50.0 / max(1.0, u_fieldRate)) * 0.055;
  ySignal += sin(humPhase) * u_banding * 0.08;
  ySignal += (hash(vec2(x, yJs), mod(u_frame, 256.0) * 19.37 + 3.1) - 0.5) * u_rfNoise;
  fragColor = vec4(clamp(yiqToRgb(vec3(ySignal, chroma)), 0.0, 1.0), centre.a);
}
`,sd=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_decoded;
uniform vec2 u_res;

vec3 srgbToLinear(vec3 c) {
  bvec3 cutoff = lessThanEqual(c, vec3(0.04045));
  return mix(pow((c + 0.055) / 1.055, vec3(2.4)), c / 12.92, cutoff);
}

void main() {
  vec2 texel = 1.0 / u_res;
  vec3 sum = srgbToLinear(texture(u_decoded, v_uv).rgb) * 0.4;
  sum += srgbToLinear(texture(u_decoded, v_uv + vec2(texel.x * 2.0, 0.0)).rgb) * 0.15;
  sum += srgbToLinear(texture(u_decoded, v_uv - vec2(texel.x * 2.0, 0.0)).rgb) * 0.15;
  sum += srgbToLinear(texture(u_decoded, v_uv + vec2(texel.x * 4.0, 0.0)).rgb) * 0.15;
  sum += srgbToLinear(texture(u_decoded, v_uv - vec2(texel.x * 4.0, 0.0)).rgb) * 0.15;
  fragColor = vec4(sum, 1.0);
}
`,cd=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_decoded;
uniform sampler2D u_blurH;
uniform vec2 u_res;
uniform float u_glow;
uniform float u_fieldLines;
uniform float u_scanlineStrength;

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
  vec4 decoded = texture(u_decoded, v_uv);
  vec2 texel = 1.0 / u_res;
  vec3 vertical = texture(u_blurH, v_uv).rgb * 0.4;
  vertical += texture(u_blurH, v_uv + vec2(0.0, texel.y * 2.0)).rgb * 0.15;
  vertical += texture(u_blurH, v_uv - vec2(0.0, texel.y * 2.0)).rgb * 0.15;
  vertical += texture(u_blurH, v_uv + vec2(0.0, texel.y * 4.0)).rgb * 0.15;
  vertical += texture(u_blurH, v_uv - vec2(0.0, texel.y * 4.0)).rgb * 0.15;
  vec3 linear = srgbToLinear(decoded.rgb) + vertical * u_glow * 0.42;

  float pixelsPerLine = u_res.y / max(1.0, u_fieldLines);
  float resolvable = smoothstep(0.8, 2.4, pixelsPerLine);
  float phase = fract((v_uv.y * u_res.y + 0.5) / max(1.0, u_res.y) * u_fieldLines);
  float distance = abs(phase - 0.5);
  float beam = exp(-0.5 * pow(distance / 0.22, 2.0));
  float rasterGain = 1.0 - u_scanlineStrength * resolvable * (1.0 - beam);
  linear *= rasterGain;
  fragColor = vec4(clamp(linearToSrgb(linear), 0.0, 1.0), decoded.a);
}
`,ld=null,ud=(e,t,n,r)=>{let a=E();if(!a)return null;let{gl:o,canvas:s}=a,c=(e=>ld||={decode:i(e,od,[`u_source`,`u_res`,`u_colorFringe`,`u_chromaRadius`,`u_tuningRadians`,`u_rollOffset`,`u_banding`,`u_rfNoise`,`u_frame`,`u_fieldRate`]),blurH:i(e,sd,[`u_decoded`,`u_res`]),display:i(e,cd,[`u_decoded`,`u_blurH`,`u_res`,`u_glow`,`u_fieldLines`,`u_scanlineStrength`])})(o),u=T(o);H(s,t,n);let d=V(o,`vintageTV:source`,t,n),f=V(o,`vintageTV:decoded`,t,n),p=V(o,`vintageTV:blurH`,t,n);return B(o,d,e),l(o,f,t,n,c.decode,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(c.decode.uniforms.u_source,0),o.uniform2f(c.decode.uniforms.u_res,t,n),o.uniform1f(c.decode.uniforms.u_colorFringe,r.colorFringe),o.uniform1i(c.decode.uniforms.u_chromaRadius,r.chromaBandwidth),o.uniform1f(c.decode.uniforms.u_tuningRadians,r.tuningError*Math.PI/180),o.uniform1f(c.decode.uniforms.u_rollOffset,r.rollOffset),o.uniform1f(c.decode.uniforms.u_banding,r.banding),o.uniform1f(c.decode.uniforms.u_rfNoise,r.rfNoise),o.uniform1f(c.decode.uniforms.u_frame,r.frameIndex),o.uniform1f(c.decode.uniforms.u_fieldRate,r.fieldRate)},u),l(o,p,t,n,c.blurH,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,f.tex),o.uniform1i(c.blurH.uniforms.u_decoded,0),o.uniform2f(c.blurH.uniforms.u_res,t,n)},u),l(o,null,t,n,c.display,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,f.tex),o.uniform1i(c.display.uniforms.u_decoded,0),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,p.tex),o.uniform1i(c.display.uniforms.u_blurH,1),o.uniform2f(c.display.uniforms.u_res,t,n),o.uniform1f(c.display.uniforms.u_glow,r.glow),o.uniform1f(c.display.uniforms.u_fieldLines,r.fieldLines),o.uniform1f(c.display.uniforms.u_scanlineStrength,r.scanlineStrength)},u),N(s,t,n)},dd={NTSC:`NTSC`,PAL:`PAL`},fd={system:{type:e,options:[{name:`525/59.94 receiver`,value:dd.NTSC},{name:`625/50 receiver`,value:dd.PAL}],default:dd.NTSC,desc:`Analogue raster family used for field-rate motion and visible line structure`},banding:{type:r,range:[0,1],step:.01,default:.12,desc:`Low-frequency power/interference hum added to decoded luminance`},colorFringe:{type:r,range:[0,10],step:.5,default:2,desc:`Horizontal chroma delay relative to the luminance signal in pixels`},chromaBandwidth:{type:r,range:[0,10],step:1,default:4,desc:`Horizontal chroma low-pass radius; analogue color is softer than luminance`},tuningError:{type:r,range:[-30,30],step:1,default:2,desc:`Chrominance phase error that rotates hue during receiver decoding`},verticalRoll:{type:r,range:[0,20],step:.5,default:2,desc:`Peak vertical-hold displacement in output pixels`},scanlineStrength:{type:r,range:[0,1],step:.01,default:.28,desc:`Visibility of the interlaced CRT field raster when output resolution can resolve it`},glow:{type:r,range:[0,1],step:.01,default:.22,desc:`Linear-light optical bloom around bright phosphor detail`},rfNoise:{type:r,range:[0,.3],step:.005,default:.018,desc:`Frame-varying receiver noise added to the luminance channel`},animSpeed:{type:r,rate:!0,range:[1,30],step:1,default:12,desc:`Playback rate for receiver noise and vertical-hold motion`},animate:{type:ae,label:`Animate`,toggle:!0,desc:`Start or stop receiver noise, hum drift, and vertical-hold motion`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)}},palette:{type:W,default:n,desc:`Optional output palette applied after analogue decoding and CRT display`}},pd={system:fd.system.default,banding:fd.banding.default,colorFringe:fd.colorFringe.default,chromaBandwidth:fd.chromaBandwidth.default,tuningError:fd.tuningError.default,verticalRoll:fd.verticalRoll.default,scanlineStrength:fd.scanlineStrength.default,glow:fd.glow.default,rfNoise:fd.rfNoise.default,animSpeed:fd.animSpeed.default,palette:{...fd.palette.default,options:{levels:256}}},md=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},hd=L({name:`Vintage TV`,func:(e,t=pd)=>{let n=e.width,r=e.height,i=t.system===dd.PAL?dd.PAL:dd.NTSC,a=md(t.banding,pd.banding,0,1),o=md(t.colorFringe,pd.colorFringe,0,10),s=Math.round(md(t.chromaBandwidth,pd.chromaBandwidth,0,10)),c=md(t.tuningError,pd.tuningError,-30,30),l=md(t.verticalRoll,pd.verticalRoll,0,20),u=md(t.scanlineStrength,pd.scanlineStrength,0,1),f=md(t.glow,pd.glow,0,1),p=md(t.rfNoise,pd.rfNoise,0,.3),m=md(t._frameIndex,0,0,2**53-1),h=i===dd.PAL?50:59.94,g=i===dd.PAL?288:240,_=l*Math.sin(m*(i===dd.PAL?.083:.1)),v=t.palette??pd.palette,y=ud(e,n,r,{banding:a,colorFringe:o,chromaBandwidth:s,tuningError:c,rollOffset:_,frameIndex:m,fieldRate:h,fieldLines:g,scanlineStrength:u,glow:f,rfNoise:p});if(!y)return e;let b=K(v),x=b?y:d(y,n,r,v);return U(`Vintage TV`,`WebGL2`,`${i} chromaR=${s}${b?``:`+palettePass`}`),x??e},options:pd,optionTypes:fd,defaults:pd,description:`Conventional 525/625-line receiver proxy with luma/chroma bandwidth separation, chroma phase error, vertical hold, interlaced raster, RF hum, and phosphor bloom`,temporal:!0,requiresGL:!0}),gd={threshold:{type:r,range:[5,80],step:1,default:15,desc:`Minimum temporal change to show as an edge`},sensitivity:{type:r,range:[1,10],step:.5,default:3,desc:`Amplify edge brightness`},accumulate:{type:G,default:!0,desc:`Build up edges over time vs show only instantaneous changes`},decayRate:{type:r,range:[.01,.3],step:.01,default:.08,desc:`How fast accumulated edges fade`}},_d={threshold:gd.threshold.default,sensitivity:gd.sensitivity.default,accumulate:gd.accumulate.default,decayRate:gd.decayRate.default},ef=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_prevInput;
uniform sampler2D u_prevOutput;
uniform float u_threshold;     // 0..1
uniform float u_sensitivity;
uniform float u_decayRetain;   // 1 - decayRate
uniform float u_havePrevInput;
uniform float u_haveAccum;

void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 cur = c.rgb;
  vec3 edge = vec3(0.0);

  if (u_havePrevInput > 0.5) {
    vec3 pi = texture(u_prevInput, v_uv).rgb;
    vec3 d = abs(cur - pi);
    vec3 above = max(d - u_threshold, 0.0) * u_sensitivity;
    edge = clamp(above, 0.0, 1.0);
  }

  if (u_haveAccum > 0.5) {
    // Rounded down, or a small decay would leave the last few of 255 steps forever.
    vec3 prevDecay = floor(texture(u_prevOutput, v_uv).rgb * 255.0 * u_decayRetain) / 255.0;
    edge = max(edge, prevDecay);
  }

  fragColor = vec4(edge, c.a);
}
`,tf=null,nf=(e,t,n,r,i)=>{e.bindTexture(e.TEXTURE_2D,t),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texSubImage2D(e.TEXTURE_2D,0,0,0,n,r,e.RGBA,e.UNSIGNED_BYTE,i)},rf=L({history:{prevInput:!0,prevOutput:!0},name:`Temporal Edge`,func:(e,t=_d)=>{let n=Number(t.threshold??_d.threshold),r=Number(t.sensitivity??_d.sensitivity),a=!!(t.accumulate??_d.accumulate),o=Number(t.decayRate??_d.decayRate),s=t._prevInput??null,c=t._prevOutput??null,u=e.width,d=e.height,f=E();if(!f)return b(u,d);let{gl:p,canvas:m}=f,h=(e=>tf||=i(e,ef,[`u_source`,`u_prevInput`,`u_prevOutput`,`u_threshold`,`u_sensitivity`,`u_decayRetain`,`u_havePrevInput`,`u_haveAccum`]))(p),g=T(p);H(m,u,d);let _=V(p,`temporalEdge:source`,u,d);B(p,_,e);let v=V(p,`temporalEdge:prevInput`,u,d),y=V(p,`temporalEdge:prevOutput`,u,d),x=!!s&&s.length===u*d*4,S=a&&!!c&&c.length===u*d*4;x&&nf(p,v.tex,u,d,s),S&&nf(p,y.tex,u,d,c),l(p,null,u,d,h,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,_.tex),p.uniform1i(h.uniforms.u_source,0),p.activeTexture(p.TEXTURE1),p.bindTexture(p.TEXTURE_2D,x?v.tex:_.tex),p.uniform1i(h.uniforms.u_prevInput,1),p.activeTexture(p.TEXTURE2),p.bindTexture(p.TEXTURE_2D,S?y.tex:_.tex),p.uniform1i(h.uniforms.u_prevOutput,2),p.uniform1f(h.uniforms.u_threshold,n/255),p.uniform1f(h.uniforms.u_sensitivity,r),p.uniform1f(h.uniforms.u_decayRetain,1-o),p.uniform1f(h.uniforms.u_havePrevInput,+!!x),p.uniform1f(h.uniforms.u_haveAccum,+!!S)},g);let C=N(m,u,d);return C?(U(`Temporal Edge`,`WebGL2`,`thresh=${n} sens=${r} accum=${a}`),C):b(u,d)},optionTypes:gd,options:_d,defaults:_d,description:`Detect edges in time — moving edges glow, static edges are invisible`,temporal:!0,requiresGL:!0}),af={zoom:{type:r,range:[1.01,1.2],step:.01,default:1.05,desc:`Scale factor per feedback iteration`},rotation:{type:r,range:[-10,10],step:.5,default:1,desc:`Rotation degrees per iteration`},offsetX:{type:r,range:[-.2,.2],step:.01,default:0,desc:`Horizontal drift as fraction of width`},offsetY:{type:r,range:[-.2,.2],step:.01,default:0,desc:`Vertical drift as fraction of height`},mix:{type:r,range:[.3,.95],step:.05,default:.7,desc:`Blend ratio of feedback vs fresh input`},colorShift:{type:r,range:[0,30],step:1,default:5,desc:`Hue rotation degrees per iteration`},animSpeed:{type:r,rate:!0,range:[1,30],step:1,default:15,desc:`How often to redraw an animated still`},animate:{type:ae,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},desc:`Keeps running the filter, so that it moves on a still image too`}},of={zoom:af.zoom.default,rotation:af.rotation.default,offsetX:af.offsetX.default,offsetY:af.offsetY.default,mix:af.mix.default,colorShift:af.colorShift.default,animSpeed:af.animSpeed.default},sf=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_prev;
uniform mat2  u_invAffine;     // inverse rotate*scale
uniform vec2  u_centerUv;      // 0.5 + offset
uniform float u_mix;
uniform float u_shift;         // colorShift / 120
uniform float u_havePrev;

void main() {
  vec4 cur = texture(u_source, v_uv);
  if (u_havePrev < 0.5) {
    fragColor = cur;
    return;
  }
  // Inverse-map: srcUv = invAffine * (v_uv - centerUv) + 0.5
  vec2 src = u_invAffine * (v_uv - u_centerUv) + vec2(0.5);
  vec4 prev = texture(u_prev, src);
  vec3 fb = prev.rgb;
  if (u_shift > 0.0) {
    float s = u_shift;
    vec3 r = fb;
    fb.r = clamp(r.r * (1.0 - s) + r.g * s, 0.0, 1.0);
    fb.g = clamp(r.g * (1.0 - s) + r.b * s, 0.0, 1.0);
    fb.b = clamp(r.b * (1.0 - s) + r.r * s, 0.0, 1.0);
  }
  float curWeight = cur.a * (1.0 - u_mix);
  float prevWeight = prev.a * u_mix;
  float alpha = curWeight + prevWeight;
  fragColor = vec4((fb * prevWeight + cur.rgb * curWeight) / max(alpha, 1e-4), alpha);
}
`,cf=null,lf=L({history:{prevOutput:!0},name:`Video Feedback`,func:(e,t=of)=>{let n=Number(t.zoom??of.zoom),r=Number(t.rotation??of.rotation),a=Number(t.offsetX??of.offsetX),o=Number(t.offsetY??of.offsetY),s=Number(t.mix??of.mix),c=Number(t.colorShift??of.colorShift),u=t._prevOutput??null,d=e.width,f=e.height,p=E();if(!p)return b(d,f);let{gl:m,canvas:h}=p,g=(e=>cf||=i(e,sf,[`u_source`,`u_prev`,`u_invAffine`,`u_centerUv`,`u_mix`,`u_shift`,`u_havePrev`]))(m),_=T(m);H(h,d,f);let v=V(m,`videoFeedback:source`,d,f);B(m,v,e);let y=V(m,`videoFeedback:prev`,d,f),x=!!u&&u.length===d*f*4;x&&(m.bindTexture(m.TEXTURE_2D,y.tex),m.texParameteri(m.TEXTURE_2D,m.TEXTURE_MIN_FILTER,m.LINEAR),m.texParameteri(m.TEXTURE_2D,m.TEXTURE_MAG_FILTER,m.LINEAR),m.pixelStorei(m.UNPACK_FLIP_Y_WEBGL,!0),m.texSubImage2D(m.TEXTURE_2D,0,0,0,d,f,m.RGBA,m.UNSIGNED_BYTE,u));let S=r*Math.PI/180,C=Math.cos(S)*n,w=Math.sin(S)*n,D=C*C+w*w,O=C/D,k=w/D*(f/d),A=-w/D*(d/f),j=C/D;l(m,null,d,f,g,()=>{m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,v.tex),m.uniform1i(g.uniforms.u_source,0),m.activeTexture(m.TEXTURE1),m.bindTexture(m.TEXTURE_2D,y.tex),m.uniform1i(g.uniforms.u_prev,1),m.uniformMatrix2fv(g.uniforms.u_invAffine,!1,[O,A,k,j]),m.uniform2f(g.uniforms.u_centerUv,.5+a,.5+o),m.uniform1f(g.uniforms.u_mix,s),m.uniform1f(g.uniforms.u_shift,c/120),m.uniform1f(g.uniforms.u_havePrev,+!!x)},_);let M=N(h,d,f);return M?(U(`Video Feedback`,`WebGL2`,`mix=${s} zoom=${n}`),M):b(d,f)},optionTypes:af,options:of,defaults:of,description:`Camera-pointing-at-monitor effect — infinite recursive tunnels and fractal patterns`,temporal:!0,requiresGL:!0}),uf={intensity:{type:r,range:[1,20],step:1,default:8,desc:`Max pixel displacement`},turbulence:{type:r,range:[1,5],step:.5,default:2,desc:`Noise frequency in the warp pattern`},settleSpeed:{type:r,range:[.02,.2],step:.01,default:.08,desc:`How fast distortion fades after motion stops`}},df={intensity:uf.intensity.default,turbulence:uf.turbulence.default,settleSpeed:uf.settleSpeed.default},ff=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_ema;
uniform sampler2D u_prevEnergy;
uniform float u_settle;
uniform float u_haveEma;
uniform float u_havePrev;

void main() {
  vec3 cur = texture(u_source, v_uv).rgb;
  float motion = 0.0;
  if (u_haveEma > 0.5) {
    vec3 ema = texture(u_ema, v_uv).rgb;
    motion = (abs(cur.r - ema.r) + abs(cur.g - ema.g) + abs(cur.b - ema.b)) / 3.0;
  }
  float prev = u_havePrev > 0.5 ? texture(u_prevEnergy, v_uv).r : 0.0;
  float energy = clamp(prev * (1.0 - u_settle) + motion * 0.5, 0.0, 1.0);
  fragColor = vec4(energy, 0.0, 0.0, 1.0);
}
`,pf=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_energy;
uniform vec2  u_resolution;
uniform vec2  u_texel;
uniform float u_intensity;
uniform float u_turbulence;
uniform float u_t;


float tf_hash2(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float tf_valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  float a = tf_hash2(i);
  float b = tf_hash2(i + vec2(1.0, 0.0));
  float c = tf_hash2(i + vec2(0.0, 1.0));
  float d = tf_hash2(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y;
}
// Divergence-free curl of the noise potential.
vec2 tf_curlNoise(vec2 p, float eps) {
  float e = max(1e-3, eps);
  float dpdx = (tf_valueNoise(p + vec2(e, 0.0)) - tf_valueNoise(p - vec2(e, 0.0))) / (2.0 * e);
  float dpdy = (tf_valueNoise(p + vec2(0.0, e)) - tf_valueNoise(p - vec2(0.0, e))) / (2.0 * e);
  return vec2(dpdy, -dpdx);
}


void main() {
  vec2 px = v_uv * u_resolution;
  float e = texture(u_energy, v_uv).r;

  // Local flow direction from the motion-energy gradient; the wake trails along
  // it (downstream), so advect the noise field in that direction over time.
  // A wide step finds the slope of the wake rather than the grain in it, and
  // where there is hardly a slope the noise stays where it is.
  vec2 reach = 6.0 * u_texel;
  float eR = texture(u_energy, v_uv + vec2(reach.x, 0.0)).r;
  float eL = texture(u_energy, v_uv - vec2(reach.x, 0.0)).r;
  float eU = texture(u_energy, v_uv + vec2(0.0, reach.y)).r;
  float eD = texture(u_energy, v_uv - vec2(0.0, reach.y)).r;
  vec2 grad = vec2(eR - eL, eU - eD);
  vec2 flow = grad / (length(grad) + 0.02);

  // Neighbors flow in other directions, so one field carried along for good
  // would be torn to grain. Two take turns, each starting anew while unseen.
  float cycle = u_t / 2.0;
  vec2 phase = fract(vec2(cycle, cycle + 0.5));
  vec2 weight = 1.0 - abs(2.0 * phase - 1.0);
  vec2 np = px * (u_turbulence * 0.03) + vec2(0.0, mod(u_t * 0.15, 1024.0));
  vec2 noise =
    weight.x * tf_curlNoise(np - flow * (phase.x - 0.5) * 4.0, 1.0) +
    weight.y * tf_curlNoise(np + vec2(37.0, 91.0) - flow * (phase.y - 0.5) * 4.0, 1.0);
  // Two unlike fields weaken each other. Keep the strength of one.
  vec2 disp = e * u_intensity * noise / length(weight);
  vec2 sampleUv = clamp(v_uv + disp * u_texel, vec2(0.0), vec2(1.0));
  fragColor = texture(u_source, sampleUv);
}
`,mf=null,hf=null,gf=null,_f=new Map,ep=L({history:{ema:!0},name:`Wake Turbulence`,func:(e,t=df)=>{let n=z(t.intensity,df.intensity,1,20),r=z(t.turbulence,df.turbulence,1,5),a=z(t.settleSpeed,df.settleSpeed,.02,.2),o=t._ema??null,s=z(t._frameIndex,0,0,2**53-1,!0),c=e.width,u=e.height,d=E();if(!d)return b(c,u);let{gl:p,canvas:m}=d,h=(e=>mf||=i(e,ff,[`u_source`,`u_ema`,`u_prevEnergy`,`u_settle`,`u_haveEma`,`u_havePrev`]))(p),g=(e=>hf||=i(e,pf,[`u_source`,`u_energy`,`u_resolution`,`u_texel`,`u_intensity`,`u_turbulence`,`u_t`]))(p),_=T(p);H(m,c,u);let v=V(p,`wakeTurbulence:source`,c,u);B(p,v,e),p.bindTexture(p.TEXTURE_2D,v.tex),p.texParameteri(p.TEXTURE_2D,p.TEXTURE_MIN_FILTER,p.LINEAR),p.texParameteri(p.TEXTURE_2D,p.TEXTURE_MAG_FILTER,p.LINEAR);let y=V(p,`wakeTurbulence:ema`,c,u),x=!1;o&&o.length===c*u*4&&(gf&&gf.length===o.length||(gf=new Uint8ClampedArray(o.length)),gf.set(o),p.bindTexture(p.TEXTURE_2D,y.tex),p.pixelStorei(p.UNPACK_FLIP_Y_WEBGL,!0),p.texSubImage2D(p.TEXTURE_2D,0,0,0,c,u,p.RGBA,p.UNSIGNED_BYTE,gf),x=!0);let S=t._chainIndex??0,C=`${c}x${u}`,w=_f.get(S),D=s>0&&w?.size===C,O=w?.last===`A`?`B`:`A`;_f.set(S,{size:C,last:O});let k=e=>{let t=`wakeTurbulence:energy${e}${S}`,n=f(p,t,c,u)??V(p,`${t}:8bit`,c,u);return p.bindTexture(p.TEXTURE_2D,n.tex),p.texParameteri(p.TEXTURE_2D,p.TEXTURE_MIN_FILTER,p.LINEAR),p.texParameteri(p.TEXTURE_2D,p.TEXTURE_MAG_FILTER,p.LINEAR),n},A=k(O),j=k(O===`A`?`B`:`A`);l(p,A,c,u,h,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,v.tex),p.uniform1i(h.uniforms.u_source,0),p.activeTexture(p.TEXTURE1),p.bindTexture(p.TEXTURE_2D,y.tex),p.uniform1i(h.uniforms.u_ema,1),p.activeTexture(p.TEXTURE2),p.bindTexture(p.TEXTURE_2D,j.tex),p.uniform1i(h.uniforms.u_prevEnergy,2),p.uniform1f(h.uniforms.u_settle,a),p.uniform1f(h.uniforms.u_haveEma,+!!x),p.uniform1f(h.uniforms.u_havePrev,+!!D)},_),l(p,null,c,u,g,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,v.tex),p.uniform1i(g.uniforms.u_source,0),p.activeTexture(p.TEXTURE1),p.bindTexture(p.TEXTURE_2D,A.tex),p.uniform1i(g.uniforms.u_energy,1),p.uniform2f(g.uniforms.u_resolution,c,u),p.uniform2f(g.uniforms.u_texel,1/c,1/u),p.uniform1f(g.uniforms.u_intensity,n),p.uniform1f(g.uniforms.u_turbulence,r),p.uniform1f(g.uniforms.u_t,s*.15)},_);let M=N(m,c,u);return M?(U(`Wake Turbulence`,`WebGL2`,`int=${n} turb=${r}`),M):b(c,u)},optionTypes:uf,options:df,defaults:df,description:`Moving objects leave rippling distortion in their wake — heat shimmer effect`,temporal:!0,requiresGL:!0}),tp={RANDOM:`RANDOM`,CHECKERBOARD:`CHECKERBOARD`,RADIAL:`RADIAL`,GRADIENT:`GRADIENT`},np={DELAY_MAP:`DELAY_MAP`,STABILIZER:`STABILIZER`},rp=()=>({ringBuf:[],ringHead:0,ringW:0,ringH:0,ringDepth:0,stabilizerFrame:null,stabilizerAges:null,stabilizerBlocksX:0,stabilizerBlocksY:0,stabilizerTileSize:0,stabilizerBehavior:``}),ip=j(rp),Z=rp(),ap=(e,t,n,r)=>{Z.stabilizerFrame=null,Z.stabilizerBlocksX=Math.ceil(e/n),Z.stabilizerBlocksY=Math.ceil(t/n),Z.stabilizerAges=new Uint16Array(Z.stabilizerBlocksX*Z.stabilizerBlocksY),Z.stabilizerTileSize=n,Z.stabilizerBehavior=r},op={behavior:{type:e,options:[{name:`Delay map`,value:np.DELAY_MAP,desc:`Each tile shows a different moment.`},{name:`Stabilizer`,value:np.STABILIZER,desc:`Each tile holds still until something in it moves or its hold time ends.`}],default:np.DELAY_MAP,desc:`Use a fixed per-tile delay map or hold tiles until motion forces them to refresh`},tileSize:{type:r,range:[8,64],step:4,default:24,desc:`Tile dimensions in pixels`},maxDelay:{type:r,range:[2,30],step:1,default:10,desc:`Maximum frame delay for any tile`},pattern:{type:e,options:[{name:`Random`,value:tp.RANDOM},{name:`Checkerboard`,value:tp.CHECKERBOARD,desc:`Alternates live and delayed tiles.`},{name:`Radial (center live)`,value:tp.RADIAL},{name:`Gradient (left→right)`,value:tp.GRADIENT}],default:tp.RANDOM,desc:`How delays are distributed across tiles`,visibleWhen:e=>(e.behavior||np.DELAY_MAP)===np.DELAY_MAP},motionThreshold:{type:r,range:[0,255],step:1,default:72,desc:`Tile difference needed before the stabilizer refreshes from the live frame`,visibleWhen:e=>e.behavior===np.STABILIZER},holdFrames:{type:r,range:[1,30],step:1,default:8,desc:`Maximum number of quiet frames a stabilizer tile can hold before it refreshes`,visibleWhen:e=>e.behavior===np.STABILIZER}},sp={behavior:op.behavior.default,tileSize:op.tileSize.default,maxDelay:op.maxDelay.default,pattern:op.pattern.default,motionThreshold:op.motionThreshold.default,holdFrames:op.holdFrames.default},cp=(e,t)=>{let n=e*374761393+t*668265263;return(((n=(n^n>>13)*0x4bf19f61)^n>>16)>>>0)/4294967296},lp=L({history:{prevInput:!0},name:`Time Mosaic`,func:(e,t=sp)=>{Z=ip(t);let{behavior:n=sp.behavior,tileSize:r=sp.tileSize,maxDelay:i=sp.maxDelay,pattern:a=sp.pattern,motionThreshold:o=sp.motionThreshold,holdFrames:s=sp.holdFrames}=t,c=t._prevInput??null,l=Number(t._frameIndex??0),u=P(e,!1),d=e.getContext(`2d`),f=u.getContext(`2d`);if(!d||!f)return e;let p=e.width,m=e.height,h=d.getImageData(0,0,p,m).data,g=l===0;if(n===np.STABILIZER){(!Z.stabilizerAges||Z.stabilizerTileSize!==r||Z.stabilizerBlocksX!==Math.ceil(p/r)||Z.stabilizerBlocksY!==Math.ceil(m/r)||Z.stabilizerBehavior!==n||g||Z.ringW!==p||Z.ringH!==m)&&(ap(p,m,r,n),Z.stabilizerFrame=new Uint8ClampedArray(h),Z.ringW=p,Z.ringH=m);let e=Z.stabilizerFrame?new Uint8ClampedArray(Z.stabilizerFrame):new Uint8ClampedArray(h),t=Math.ceil(p/r),i=Math.ceil(m/r);for(let n=0;n<i;n++)for(let i=0;i<t;i++){let a=n*t+i,l=i*r,u=n*r,d=Math.min(l+r,p),f=Math.min(u+r,m),g=0,_=0;if(c)for(let e=u;e<f;e++)for(let t=l;t<d;t++){let n=O(t,e,p);g+=(Math.abs(h[n]-c[n])+Math.abs(h[n+1]-c[n+1])+Math.abs(h[n+2]-c[n+2]))/3,_++}let v=_>0?g/_:255;if(!Z.stabilizerFrame||v>o||Z.stabilizerAges[a]>=s){for(let t=u;t<f;t++)for(let n=l;n<d;n++){let r=O(n,t,p);e[r]=h[r],e[r+1]=h[r+1],e[r+2]=h[r+2],e[r+3]=h[r+3]}Z.stabilizerAges[a]=0}else Z.stabilizerAges[a]+=1}return Z.stabilizerFrame=new Uint8ClampedArray(e),f.putImageData(new ImageData(e,p,m),0,0),u}(g||Z.ringW!==p||Z.ringH!==m||Z.ringDepth!==i)&&(Z.ringBuf=[],Z.ringHead=0,Z.ringW=p,Z.ringH=m,Z.ringDepth=i),Z.ringBuf[Z.ringHead%i]=new Uint8ClampedArray(h),Z.ringHead++;let _=Math.min(Z.ringHead,i),v=new Uint8ClampedArray(h.length),y=Math.ceil(p/r),b=Math.ceil(m/r),x=y/2,S=b/2,C=Math.sqrt(x*x+S*S);for(let e=0;e<b;e++)for(let t=0;t<y;t++){let n;if(a===tp.CHECKERBOARD)n=(t+e)%2==0?0:i-1;else if(a===tp.RADIAL){let r=Math.sqrt((t-x)**2+(e-S)**2)/C;n=Math.floor(r*(i-1))}else n=a===tp.GRADIENT?Math.floor(t/Math.max(1,y-1)*(i-1)):Math.floor(cp(t,e)*i);n=Math.min(n,_-1);let o=Z.ringBuf[((Z.ringHead-1-n)%i+i)%i];if(!o)continue;let s=t*r,c=e*r,l=Math.min(s+r,p),u=Math.min(c+r,m);for(let e=c;e<u;e++)for(let t=s;t<l;t++){let n=O(t,e,p);v[n]=o[n],v[n+1]=o[n+1],v[n+2]=o[n+2],v[n+3]=o[n+3]}}return f.putImageData(new ImageData(v,p,m),0,0),u},optionTypes:op,options:sp,defaults:sp,description:`Use either fixed per-tile delays or motion-triggered tile holds for staggered, patchwork temporal views`,temporal:!0,noGL:`DELAY_MAP behavior is GL-portable (per-tile delay → sampler2DArray) but STABILIZER needs per-tile motion accumulators + age counters that would require a second small render target keyed by tile. Move once the stabilizer is split out or the tile-state pass lands.`}),up={baseSpeed:{type:r,rate:!0,range:[0,10],step:.5,default:2,desc:`Hue rotation degrees per frame for static areas`},motionMultiplier:{type:r,range:[0,20],step:1,default:8,desc:`Extra hue rotation per unit of motion`},saturationBoost:{type:r,range:[0,1],step:.05,default:.3,desc:`Boost saturation in moving areas`},animSpeed:{type:r,rate:!0,range:[1,30],step:1,default:15,desc:`How often to redraw an animated still`},animate:{type:ae,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},desc:`Keeps running the filter, so that it moves on a still image too`}},dp={baseSpeed:up.baseSpeed.default,motionMultiplier:up.motionMultiplier.default,saturationBoost:up.saturationBoost.default,animSpeed:up.animSpeed.default},fp=(e,t,n)=>{e/=255,t/=255,n/=255;let r=Math.max(e,t,n),i=Math.min(e,t,n),a=(r+i)/2;if(r===i)return[0,0,a];let o=r-i,s=a>.5?o/(2-r-i):o/(r+i);return[(r===e?((t-n)/o+(t<n?6:0))/6:r===t?((n-e)/o+2)/6:((e-t)/o+4)/6)*360,s,a]},pp=(e,t,n)=>(n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*(2/3-n)*6:e),mp=(e,t,n)=>{if(e=(e%360+360)%360/360,t===0){let e=Math.round(n*255);return[e,e,e]}let r=n<.5?n*(1+t):n+t-n*t,i=2*n-r;return[Math.round(pp(i,r,e+1/3)*255),Math.round(pp(i,r,e)*255),Math.round(pp(i,r,e-1/3)*255)]},hp=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_ema;
uniform int   u_hasEma;
uniform float u_emaScale;
uniform float u_globalShift;       // degrees
uniform float u_motionMultiplier;
uniform float u_saturationBoost;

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
  return vec3(h * 360.0, s, l);
}

float hue2rgb(float p, float q, float t) {
  if (t < 0.0) t += 1.0;
  if (t > 1.0) t -= 1.0;
  if (t < 1.0 / 6.0) return p + (q - p) * 6.0 * t;
  if (t < 1.0 / 2.0) return q;
  if (t < 2.0 / 3.0) return p + (q - p) * (2.0 / 3.0 - t) * 6.0;
  return p;
}

vec3 hsl2rgb(float h, float s, float l) {
  h = mod(mod(h, 360.0) + 360.0, 360.0) / 360.0;
  if (s == 0.0) return vec3(l);
  float q = l < 0.5 ? l * (1.0 + s) : l + s - l * s;
  float p = 2.0 * l - q;
  return vec3(
    hue2rgb(p, q, h + 1.0 / 3.0),
    hue2rgb(p, q, h),
    hue2rgb(p, q, h - 1.0 / 3.0)
  );
}

void main() {
  vec4 src = texture(u_source, v_uv);
  float motion = 0.0;
  if (u_hasEma == 1) {
    vec4 e = texture(u_ema, v_uv);
    vec3 d = abs(src.rgb - e.rgb * u_emaScale);
    motion = (d.r + d.g + d.b) / 3.0;
  }
  vec3 hsl = rgb2hsl(src.rgb);
  float h = hsl.x + u_globalShift + motion * u_motionMultiplier * 30.0;
  float s = clamp(hsl.y + motion * u_saturationBoost, 0.0, 1.0);
  vec3 rgb = hsl2rgb(h, s, hsl.z);
  fragColor = vec4(clamp(rgb, 0.0, 1.0), src.a);
}
`,gp=null,_p=L({history:{ema:!0},name:`Color Cycle`,func:(e,t=dp)=>{let n=Number(t.baseSpeed??dp.baseSpeed),r=Number(t.motionMultiplier??dp.motionMultiplier),a=Number(t.saturationBoost??dp.saturationBoost),o=t._ema??null,c=Number(t._frameIndex??0),u=e.width,d=e.height,f=c*n%360;if(D()&&t._webglAcceleration!==!1){let t=E();if(t){let{gl:n,canvas:s}=t,c=(e=>gp||={cc:i(e,hp,[`u_source`,`u_ema`,`u_hasEma`,`u_emaScale`,`u_globalShift`,`u_motionMultiplier`,`u_saturationBoost`])})(n),p=T(n);H(s,u,d);let m=V(n,`temporalColorCycle:source`,u,d);B(n,m,e);let h=!!o&&o.length===u*d*4,g=h?S(n,`temporalColorCycle:ema`,o,u,d):null;l(n,null,u,d,c.cc,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,m.tex),n.uniform1i(c.cc.uniforms.u_source,0),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,g?.tex??m.tex),n.uniform1i(c.cc.uniforms.u_ema,1),n.uniform1i(c.cc.uniforms.u_hasEma,+!!h),n.uniform1f(c.cc.uniforms.u_emaScale,g?.scale??1),n.uniform1f(c.cc.uniforms.u_globalShift,f),n.uniform1f(c.cc.uniforms.u_motionMultiplier,r),n.uniform1f(c.cc.uniforms.u_saturationBoost,a)},p);let _=N(s,u,d);if(_)return U(`Color Cycle`,`WebGL2`,`shift=${f.toFixed(1)} motion=${r}`),_}}s(`Color Cycle`,!1,`fallback JS`);let p=P(e,!1),m=e.getContext(`2d`),h=p.getContext(`2d`);if(!m||!h)return e;let g=m.getImageData(0,0,u,d).data,_=new Uint8ClampedArray(g.length);for(let e=0;e<g.length;e+=4){let t=o?(Math.abs(g[e]-o[e])+Math.abs(g[e+1]-o[e+1])+Math.abs(g[e+2]-o[e+2]))/765:0,[n,i,s]=fp(g[e],g[e+1],g[e+2]),[c,l,u]=mp(n+f+t*r*30,Math.min(1,i+t*a),s);_[e]=c,_[e+1]=l,_[e+2]=u,_[e+3]=g[e+3]}return h.putImageData(new ImageData(_,u,d),0,0),p},optionTypes:up,options:dp,defaults:dp,description:`Hue rotates over time — moving areas cycle faster creating rainbow trails`,temporal:!0}),em={levels:{type:r,range:[2,16],step:1,default:5,desc:`Number of posterized tone bands in the held result`},holdThreshold:{type:r,range:[0,96],step:1,default:18,desc:`Tone change required before a held band begins to release`},releaseSpeed:{type:r,range:[.05,1],step:.05,default:.25,desc:`How quickly a conflicting tone pushes the held band to update`}},tm={levels:em.levels.default,holdThreshold:em.holdThreshold.default,releaseSpeed:em.releaseSpeed.default},nm=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_prevState;
uniform float u_levels;
uniform float u_holdThreshold; // 0..1
uniform float u_releaseSpeed;
uniform float u_isFirst;

void main() {
  vec3 c = texture(u_source, v_uv).rgb;
  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float maxBand = u_levels - 1.0;
  float targetBand = clamp(floor(luma * maxBand + 0.5), 0.0, maxBand);

  vec4 prev = texture(u_prevState, v_uv);
  float currentBand = floor(prev.r * maxBand + 0.5);
  float pressure = prev.g;

  if (u_isFirst > 0.5) {
    currentBand = targetBand;
    pressure = 0.0;
  } else if (targetBand == currentBand) {
    pressure = max(0.0, pressure - u_releaseSpeed * 0.5);
  } else {
    float currentLuma = u_levels <= 1.0 ? 0.0 : currentBand / maxBand;
    float targetLuma  = u_levels <= 1.0 ? 0.0 : targetBand / maxBand;
    float delta = abs(targetLuma - currentLuma);
    if (delta > u_holdThreshold) {
      float push = (delta - u_holdThreshold) / max(1.0/255.0, 1.0 - u_holdThreshold) + 0.15;
      pressure += push * u_releaseSpeed;
      if (pressure >= 1.0) { currentBand = targetBand; pressure = 0.0; }
    } else {
      pressure = max(0.0, pressure - u_releaseSpeed * 0.25);
    }
  }

  fragColor = vec4(currentBand / max(1.0, maxBand), pressure, 0.0, 1.0);
}
`,rm=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_state;
uniform float u_levels;

void main() {
  vec4 c = texture(u_source, v_uv);
  float luma = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
  float maxBand = u_levels - 1.0;
  float band = floor(texture(u_state, v_uv).r * maxBand + 0.5);
  float heldLuma = u_levels <= 1.0 ? 0.0 : band / maxBand;
  float scale = heldLuma / max(1.0/255.0, luma);
  fragColor = vec4(clamp(c.rgb * scale, 0.0, 1.0), c.a);
}
`,im=null,am=null,om=L({name:`Poster Hold`,func:(e,t=tm)=>{let n=Math.max(2,Math.round(Number(t.levels??tm.levels))),r=Math.max(0,Number(t.holdThreshold??tm.holdThreshold)),a=Math.max(.01,Number(t.releaseSpeed??tm.releaseSpeed)),o=e.width,s=e.height,c=E();if(!c)return b(o,s);let{gl:u,canvas:d}=c,f=(e=>im||=i(e,nm,[`u_source`,`u_prevState`,`u_levels`,`u_holdThreshold`,`u_releaseSpeed`,`u_isFirst`]))(u),p=(e=>am||=i(e,rm,[`u_source`,`u_state`,`u_levels`]))(u),m=T(u);H(d,o,s);let h=V(u,`temporalPosterHold:source`,o,s);B(u,h,e);let{read:g,write:_,fresh:v}=w(u,`temporalPosterHold:state`,o,s,t,String(n));l(u,_,o,s,f,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,h.tex),u.uniform1i(f.uniforms.u_source,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,g.tex),u.uniform1i(f.uniforms.u_prevState,1),u.uniform1f(f.uniforms.u_levels,n),u.uniform1f(f.uniforms.u_holdThreshold,r/255),u.uniform1f(f.uniforms.u_releaseSpeed,a),u.uniform1f(f.uniforms.u_isFirst,+!!v)},m),l(u,null,o,s,p,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,h.tex),u.uniform1i(p.uniforms.u_source,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,_.tex),u.uniform1i(p.uniforms.u_state,1),u.uniform1f(p.uniforms.u_levels,n)},m);let y=N(d,o,s);return y?(U(`Poster Hold`,`WebGL2`,`levels=${n}`),y):b(o,s)},optionTypes:em,options:tm,defaults:tm,description:`Posterized tone bands update with temporal hysteresis so broad regions stick before snapping to a new tone`,temporal:!0,requiresGL:!0}),Q={FOUNTAIN_PEN:`FOUNTAIN_PEN`,BRUSH_INK:`BRUSH_INK`,MARKER_BLEED:`MARKER_BLEED`},sm={style:{type:e,options:[{name:`Fountain pen`,value:Q.FOUNTAIN_PEN},{name:`Brush ink`,value:Q.BRUSH_INK},{name:`Marker bleed`,value:Q.MARKER_BLEED}],default:Q.FOUNTAIN_PEN,desc:`Choose a restrained pen line, richer brush wash, or heavy marker bleed character`},inkThreshold:{type:r,range:[32,255],step:1,default:176,desc:`Pixels darker than this are treated as freshly inked marks`},dryRate:{type:r,range:[.01,.3],step:.01,default:.05,desc:`How quickly wet marks dry and relax toward the source image`},darkenAmount:{type:r,range:[0,1],step:.05,default:.75,desc:`How much extra darkness wet ink adds before it dries`},edgeShrink:{type:r,range:[0,1],step:.05,default:.4,desc:`How much the wet core recedes as the mark dries`},paperBleed:{type:r,range:[0,1],step:.05,default:.45,desc:`How far neighboring wetness blooms into surrounding pixels`},paperWarmth:{type:r,range:[0,1],step:.05,default:.5,desc:`Warm paper tone that blooms around wet edges as the ink dries`}},cm={style:sm.style.default,inkThreshold:sm.inkThreshold.default,dryRate:sm.dryRate.default,darkenAmount:sm.darkenAmount.default,edgeShrink:sm.edgeShrink.default,paperBleed:sm.paperBleed.default,paperWarmth:sm.paperWarmth.default},lm=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_prevState;
uniform float u_inkThreshold; // 0..1
uniform float u_dryRate;
uniform float u_isFirst;

void main() {
  vec3 c = texture(u_source, v_uv).rgb;
  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float freshInk = clamp((u_inkThreshold - luma) / max(1.0/255.0, u_inkThreshold), 0.0, 1.0);
  vec4 prev = u_isFirst > 0.5 ? vec4(0.0) : texture(u_prevState, v_uv);
  float retainedWet = prev.r * (1.0 - u_dryRate);
  float retainedPig = prev.g * (1.0 - u_dryRate * 0.45);
  float pigment = max(freshInk, retainedPig);
  float wetness = max(max(freshInk, retainedWet), pigment * 0.7);
  fragColor = vec4(wetness, pigment, 0.0, 1.0);
}
`,um=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_prevState;   // sampled in 3x3 for neighbor wetness
uniform sampler2D u_state;       // current frame's state
uniform vec2  u_texel;
uniform float u_darkenAmount;
uniform float u_edgeShrink;
uniform float u_paperBleed;
uniform float u_paperWarmth;
uniform int   u_style; // 0=FOUNTAIN_PEN 1=BRUSH_INK 2=MARKER_BLEED

void main() {
  vec4 c = texture(u_source, v_uv);
  vec2 st = texture(u_state, v_uv).rg;
  float wetness = st.r;
  float pigment = st.g;

  float neighborWet = wetness;
  for (int dy = -1; dy <= 1; dy++) {
    for (int dx = -1; dx <= 1; dx++) {
      neighborWet = max(neighborWet, texture(u_prevState, v_uv + vec2(float(dx), float(dy)) * u_texel).r);
    }
  }

  float dryProgress = clamp(1.0 - wetness, 0.0, 1.0);
  float core = max(0.0, pigment * (1.0 - u_edgeShrink * dryProgress));
  float spread = neighborWet * u_paperBleed;
  float coreSubFactor = u_style == 2 ? 0.22 : 0.4;
  float haloMul = u_style == 1 ? 0.72 : 0.55;
  float halo = clamp((spread - core * coreSubFactor) * haloMul *
                     (1.0 + dryProgress * (u_style == 2 ? 0.15 : 0.35)), 0.0, 1.0);
  float wetnessMul = u_style == 1 ? 0.24 : u_style == 2 ? 0.12 : 0.18;
  float inkAmount = clamp(core * u_darkenAmount + wetness * wetnessMul, 0.0, 1.0);
  float paperTint = halo * u_paperWarmth * (0.55 + dryProgress * 0.45);
  float sourceWeight = u_style == 2 ? 0.86 : u_style == 1 ? 0.8 : 0.9;
  vec3 inkTint = u_style == 2 ? vec3(64.0, 52.0, 68.0) :
                 u_style == 1 ? vec3(18.0, 16.0, 24.0) :
                                vec3(10.0, 10.0, 18.0);
  inkTint /= 255.0;
  vec3 src255 = c.rgb;
  vec3 outRgb = src255 * (1.0 - inkAmount * sourceWeight)
              + inkTint * inkAmount
              + vec3(214.0, 188.0, 156.0) / 255.0 * halo
              + vec3(234.0, 219.0, 190.0) / 255.0 * paperTint;
  fragColor = vec4(clamp(outRgb, 0.0, 1.0), c.a);
}
`,dm=null,fm=null,pm=e=>Math.max(0,Math.min(1,e)),mm=L({name:`Ink Drying`,func:(e,t=cm)=>{let n=t.style??cm.style,r=Number(t.inkThreshold??cm.inkThreshold),a=n===Q.BRUSH_INK?.035:n===Q.MARKER_BLEED?.06:.05,o=n===Q.BRUSH_INK?.9:n===Q.MARKER_BLEED?.7:.82,s=n===Q.BRUSH_INK?.18:n===Q.MARKER_BLEED?.55:.38,c=n===Q.BRUSH_INK?.35:n===Q.MARKER_BLEED?.7:.42,u=n===Q.BRUSH_INK?.65:n===Q.MARKER_BLEED?.28:.52,d=pm(Number(t.dryRate??a)),f=pm(Number(t.darkenAmount??o)),p=pm(Number(t.edgeShrink??s)),m=pm(Number(t.paperBleed??c)),h=pm(Number(t.paperWarmth??u)),g=e.width,_=e.height,v=E();if(!v)return b(g,_);let{gl:y,canvas:x}=v,S=(e=>dm||=i(e,lm,[`u_source`,`u_prevState`,`u_inkThreshold`,`u_dryRate`,`u_isFirst`]))(y),C=(e=>fm||=i(e,um,[`u_source`,`u_prevState`,`u_state`,`u_texel`,`u_darkenAmount`,`u_edgeShrink`,`u_paperBleed`,`u_paperWarmth`,`u_style`]))(y),D=T(y);H(x,g,_);let O=V(y,`temporalInkDrying:source`,g,_);B(y,O,e);let{read:k,write:A,fresh:j}=w(y,`temporalInkDrying:state`,g,_,t);l(y,A,g,_,S,()=>{y.activeTexture(y.TEXTURE0),y.bindTexture(y.TEXTURE_2D,O.tex),y.uniform1i(S.uniforms.u_source,0),y.activeTexture(y.TEXTURE1),y.bindTexture(y.TEXTURE_2D,k.tex),y.uniform1i(S.uniforms.u_prevState,1),y.uniform1f(S.uniforms.u_inkThreshold,r/255),y.uniform1f(S.uniforms.u_dryRate,d),y.uniform1f(S.uniforms.u_isFirst,+!!j)},D),l(y,null,g,_,C,()=>{y.activeTexture(y.TEXTURE0),y.bindTexture(y.TEXTURE_2D,O.tex),y.uniform1i(C.uniforms.u_source,0),y.activeTexture(y.TEXTURE1),y.bindTexture(y.TEXTURE_2D,(j?A:k).tex),y.uniform1i(C.uniforms.u_prevState,1),y.activeTexture(y.TEXTURE2),y.bindTexture(y.TEXTURE_2D,A.tex),y.uniform1i(C.uniforms.u_state,2),y.uniform2f(C.uniforms.u_texel,1/g,1/_),y.uniform1f(C.uniforms.u_darkenAmount,f),y.uniform1f(C.uniforms.u_edgeShrink,p),y.uniform1f(C.uniforms.u_paperBleed,m),y.uniform1f(C.uniforms.u_paperWarmth,h),y.uniform1i(C.uniforms.u_style,(e=>e===`BRUSH_INK`?1:e===`MARKER_BLEED`?2:0)(n))},D);let M=N(x,g,_);return M?(U(`Ink Drying`,`WebGL2`,`style=${n} dry=${d}`),M):b(g,_)},optionTypes:sm,options:cm,defaults:cm,description:`Fresh marks dry like fountain pen lines, brush ink washes, or marker bleed depending on the chosen paper-and-ink style`,temporal:!0,requiresGL:!0}),hm={EMA:`EMA`,PREVIOUS_FRAME:`PREVIOUS_FRAME`},gm={source:{type:e,options:[{name:`EMA background`,value:hm.EMA},{name:`Previous frame`,value:hm.PREVIOUS_FRAME}],default:hm.EMA,desc:`Compare against the running background model or just the previous frame`},depth:{type:r,range:[.5,8],step:.5,default:3,desc:`How strongly temporal changes emboss the surface shading`},decay:{type:r,range:[.01,.3],step:.01,default:.08,desc:`How quickly old change history relaxes out of the relief map`},lightAngle:{type:r,range:[0,360],step:5,default:45,desc:`Direction of the relighting used for the embossed temporal surface`},invert:{type:G,default:!1,desc:`Flip raised and recessed motion structure`}},_m={source:gm.source.default,depth:gm.depth.default,decay:gm.decay.default,lightAngle:gm.lightAngle.default,invert:gm.invert.default},eh=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_reference;
uniform sampler2D u_prevEnergy;
uniform float u_decayRetain;
uniform float u_haveRef;
uniform float u_refScale;
uniform float u_havePrev;

void main() {
  vec3 cur = texture(u_source, v_uv).rgb;
  float diff = 0.0;
  if (u_haveRef > 0.5) {
    vec3 ref = texture(u_reference, v_uv).rgb * u_refScale;
    diff = (abs(cur.r - ref.r) + abs(cur.g - ref.g) + abs(cur.b - ref.b)) / 3.0;
  }
  float prev = u_havePrev > 0.5 ? texture(u_prevEnergy, v_uv).r : 0.0;
  // Rounded down, or a small decay would leave the last few of 255 steps forever.
  float energy = max(diff, floor(prev * 255.0 * u_decayRetain) / 255.0);
  fragColor = vec4(energy, energy, energy, 1.0);
}
`,th=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_energy;
uniform vec2  u_texel;
uniform vec2  u_lightDir;
uniform float u_depthSign;

void main() {
  vec4 c4 = texture(u_source, v_uv);
  vec3 cur = c4.rgb;
  float l = texture(u_energy, v_uv - vec2(u_texel.x, 0.0)).r;
  float r = texture(u_energy, v_uv + vec2(u_texel.x, 0.0)).r;
  float u = texture(u_energy, v_uv - vec2(0.0, u_texel.y)).r;
  float d = texture(u_energy, v_uv + vec2(0.0, u_texel.y)).r;
  float c = texture(u_energy, v_uv).r;

  float gx = r - l;
  float gy = d - u;
  float shade = clamp(0.5 + (gx * u_lightDir.x + gy * u_lightDir.y) * u_depthSign + c * 0.35, 0.0, 1.0);
  float baseLuma = dot(cur, vec3(0.2126, 0.7152, 0.0722));
  float relief = clamp(baseLuma * 0.35 + shade * 0.65, 0.0, 1.0);
  fragColor = vec4(relief, relief, relief, c4.a);
}
`,nh=null,rh=null,ih=L({history:{prevInput:!0,ema:!0},name:`Motion Relief`,func:(e,t=_m)=>{let n=t.source??_m.source,r=Number(t.depth??_m.depth),a=Math.max(0,Math.min(1,Number(t.decay??_m.decay))),o=Number(t.lightAngle??_m.lightAngle)*Math.PI/180,s=!!(t.invert??_m.invert),c=t._prevInput??null,u=t._ema??null,d=e.width,f=e.height,p=E();if(!p)return b(d,f);let{gl:m,canvas:h}=p,g=(e=>nh||=i(e,eh,[`u_source`,`u_reference`,`u_prevEnergy`,`u_decayRetain`,`u_haveRef`,`u_refScale`,`u_havePrev`]))(m),_=(e=>rh||=i(e,th,[`u_source`,`u_energy`,`u_texel`,`u_lightDir`,`u_depthSign`]))(m),v=T(m);H(h,d,f);let y=V(m,`temporalRelief:source`,d,f);B(m,y,e);let x=e=>e?.length===d*f*4,C=null;if(n===hm.PREVIOUS_FRAME&&c&&x(c)){let{tex:e}=V(m,`temporalRelief:reference`,d,f);m.bindTexture(m.TEXTURE_2D,e),m.pixelStorei(m.UNPACK_FLIP_Y_WEBGL,!0),m.texSubImage2D(m.TEXTURE_2D,0,0,0,d,f,m.RGBA,m.UNSIGNED_BYTE,c),C={tex:e,scale:1}}else n===hm.EMA&&u&&x(u)&&(C=S(m,`temporalRelief:ema`,u,d,f));let{read:D,write:O,fresh:k}=w(m,`temporalRelief:energy`,d,f,t);l(m,O,d,f,g,()=>{m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,y.tex),m.uniform1i(g.uniforms.u_source,0),m.activeTexture(m.TEXTURE1),m.bindTexture(m.TEXTURE_2D,C?.tex??y.tex),m.uniform1i(g.uniforms.u_reference,1),m.activeTexture(m.TEXTURE2),m.bindTexture(m.TEXTURE_2D,D.tex),m.uniform1i(g.uniforms.u_prevEnergy,2),m.uniform1f(g.uniforms.u_decayRetain,1-a),m.uniform1f(g.uniforms.u_haveRef,+!!C),m.uniform1f(g.uniforms.u_refScale,C?.scale??1),m.uniform1f(g.uniforms.u_havePrev,+!k)},v),l(m,null,d,f,_,()=>{m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,y.tex),m.uniform1i(_.uniforms.u_source,0),m.activeTexture(m.TEXTURE1),m.bindTexture(m.TEXTURE_2D,O.tex),m.uniform1i(_.uniforms.u_energy,1),m.uniform2f(_.uniforms.u_texel,1/d,1/f),m.uniform2f(_.uniforms.u_lightDir,Math.cos(o),Math.sin(o)),m.uniform1f(_.uniforms.u_depthSign,s?-r:r)},v);let A=N(h,d,f);return A?(U(`Motion Relief`,`WebGL2`,`depth=${r} decay=${a}`),A):b(d,f)},optionTypes:gm,options:_m,defaults:_m,description:`Convert recent motion history into embossed grayscale surface shading so change reads like raised relief`,temporal:!0,requiresGL:!0}),ah={levels:{type:r,range:[2,12],step:1,default:4,desc:`Number of flat color bands used for cel shading`},edgeThreshold:{type:r,range:[0,100],step:1,default:28,desc:`Edge sensitivity for the ink outline`},lineColor:{type:A,default:[24,18,18],desc:`Outline color used for the cartoon ink pass`},lineWidth:{type:r,range:[.1,4],step:.1,default:1,desc:`Thickness of the outline`},palette:{type:W,default:n,desc:`Optional output palette and quantization`}},oh={levels:ah.levels.default,edgeThreshold:ah.edgeThreshold.default,lineColor:ah.lineColor.default,lineWidth:ah.lineWidth.default,palette:{...ah.palette.default,options:{levels:256}}},sh=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_levels;
uniform float u_edgeThreshold;
uniform vec3  u_lineColor;     // 0..1
uniform float u_lineWidth;
uniform int   u_ceilR;
uniform float u_reach;
uniform float u_edgeAlpha;

float lum(vec3 c) { return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; }

vec3 samplePx(float sx, float sy) {
  float cx = clamp(floor(sx), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy), 0.0, u_res.y - 1.0);
  return texture(u_source, vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y)).rgb;
}

float sobelMag(float x, float y) {
  float a = lum(samplePx(x-1.0,y-1.0));
  float b = lum(samplePx(x,   y-1.0));
  float c = lum(samplePx(x+1.0,y-1.0));
  float d = lum(samplePx(x-1.0,y    ));
  float f = lum(samplePx(x+1.0,y    ));
  float g = lum(samplePx(x-1.0,y+1.0));
  float h = lum(samplePx(x,   y+1.0));
  float iv= lum(samplePx(x+1.0,y+1.0));
  float gx = (c + 2.0*f + iv) - (a + 2.0*d + g);
  float gy = (g + 2.0*h + iv) - (a + 2.0*b + c);
  return sqrt(gx*gx + gy*gy) * 255.0;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  // Edge detection + optional dilation (max of neighbourhood Sobel).
  float edgeVal = 0.0;
  if (u_ceilR <= 0) {
    edgeVal = sobelMag(x, y);
  } else {
    for (int ky = -4; ky <= 4; ky++) {
      if (ky < -u_ceilR || ky > u_ceilR) continue;
      for (int kx = -4; kx <= 4; kx++) {
        if (kx < -u_ceilR || kx > u_ceilR) continue;
        if (sqrt(float(kx*kx + ky*ky)) > u_reach) continue;
        edgeVal = max(edgeVal, sobelMag(x + float(kx), y + float(ky)));
      }
    }
  }

  vec3 src = samplePx(x, y);
  // Per-channel posterize to u_levels bands.
  float step = 1.0 / max(1.0, u_levels - 1.0);
  vec3 poster = floor(src / step + 0.5) * step;

  vec3 rgb;
  if (edgeVal > u_edgeThreshold) {
    if (u_lineWidth < 1.0) {
      rgb = mix(poster, u_lineColor, u_edgeAlpha);
    } else {
      rgb = u_lineColor;
    }
  } else {
    rgb = poster;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), texture(u_source, v_uv).a);
}
`,ch=null,lh=L({name:`Toon`,func:(e,t=oh)=>{let{levels:n,edgeThreshold:r,lineColor:a,lineWidth:o,palette:f}=t,p=e.width,m=e.height,g=Math.max(0,o-1),_=Math.ceil(g),v=g+.35,y=Math.min(1,Math.max(.1,o));if(D()&&t._webglAcceleration!==!1){let t=E();if(t){let{gl:s,canvas:c}=t,u=(e=>ch||={toon:i(e,sh,[`u_source`,`u_res`,`u_levels`,`u_edgeThreshold`,`u_lineColor`,`u_lineWidth`,`u_ceilR`,`u_reach`,`u_edgeAlpha`])})(s),h=T(s);H(c,p,m);let g=V(s,`toon:source`,p,m);B(s,g,e),l(s,null,p,m,u.toon,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,g.tex),s.uniform1i(u.toon.uniforms.u_source,0),s.uniform2f(u.toon.uniforms.u_res,p,m),s.uniform1f(u.toon.uniforms.u_levels,n),s.uniform1f(u.toon.uniforms.u_edgeThreshold,r),s.uniform3f(u.toon.uniforms.u_lineColor,a[0]/255,a[1]/255,a[2]/255),s.uniform1f(u.toon.uniforms.u_lineWidth,o),s.uniform1i(u.toon.uniforms.u_ceilR,Math.min(4,_)),s.uniform1f(u.toon.uniforms.u_reach,v),s.uniform1f(u.toon.uniforms.u_edgeAlpha,y)},h);let b=N(c,p,m);if(b){let e=K(f),t=e?b:d(b,p,m,f);if(t)return U(`Toon`,`WebGL2`,`levels=${n} edge=${r}${e?``:`+palettePass`}`),t}}}s(`Toon`,!1,`fallback JS`);let b=P(e,!1),S=e.getContext(`2d`),C=b.getContext(`2d`);if(!S||!C)return e;let w=S.getImageData(0,0,p,m).data,k=new Uint8ClampedArray(w.length),A=c(w,p,m),{magnitude:j}=u(A,p,m),M=o>1?new Float32Array(p*m):j;if(o>1)for(let e=0;e<m;e++)for(let t=0;t<p;t++){let n=0;for(let r=-_;r<=_;r++)for(let i=-_;i<=_;i++){if(Math.hypot(i,r)>v)continue;let a=Math.max(0,Math.min(p-1,t+i)),o=Math.max(0,Math.min(m-1,e+r));n=Math.max(n,j[o*p+a])}M[e*p+t]=n}let F=255/Math.max(1,n-1);for(let e=0;e<m;e++)for(let t=0;t<p;t++){let n=O(t,e,p);if(M[e*p+t]>r){let e=x(f,h(a[0],a[1],a[2],255),f.options);if(o<1){let t=Math.round(Math.round(w[n]/F)*F),r=Math.round(Math.round(w[n+1]/F)*F),i=Math.round(Math.round(w[n+2]/F)*F),a=x(f,h(Math.round(t+(e[0]-t)*y),Math.round(r+(e[1]-r)*y),Math.round(i+(e[2]-i)*y),255),f.options);I(k,n,a[0],a[1],a[2],w[n+3])}else I(k,n,e[0],e[1],e[2],w[n+3]);continue}let i=Math.round(Math.round(w[n]/F)*F),s=Math.round(Math.round(w[n+1]/F)*F),c=Math.round(Math.round(w[n+2]/F)*F),l=x(f,h(i,s,c,w[n+3]),f.options);I(k,n,l[0],l[1],l[2],w[n+3])}return C.putImageData(new ImageData(k,p,m),0,0),b},optionTypes:ah,options:oh,defaults:oh}),uh=(e,t,n)=>{let r=Math.floor(e/n),i=Math.floor(t/n);return[r,i,e-r*n+(t-i*n)<n?0:1]},dh=(e,t)=>e[0]===t[0]&&e[1]===t[1]&&e[2]===t[2],fh=(e,t,n,r)=>{let i=e*r,a=t*r;return n===0?[i+r/3,a+r/3]:[i+r*2/3,a+r*2/3]},ph={cellSize:{type:r,range:[4,64],step:1,default:16,desc:`Triangle cell size in pixels`},outline:{type:G,default:!1,desc:`Draw seams between neighboring triangle cells`},outlineColor:{type:A,default:[0,0,0],desc:`Outline color when seam drawing is enabled`},palette:{type:W,default:n,desc:`Optional output palette and quantization`}},mh={cellSize:ph.cellSize.default,outline:ph.outline.default,outlineColor:ph.outlineColor.default,palette:{...ph.palette.default,options:{levels:256}}},hh=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_size;
uniform int   u_outline;
uniform vec3  u_outlineColor;

vec3 cellOf(float x, float y) {
  float tx = floor(x / u_size);
  float ty = floor(y / u_size);
  float lx = x - tx * u_size;
  float ly = y - ty * u_size;
  float up = (lx + ly) < u_size ? 0.0 : 1.0;
  return vec3(tx, ty, up);
}

vec4 samplePx(float sx, float sy) {
  float cx = clamp(floor(sx + 0.5), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy + 0.5), 0.0, u_res.y - 1.0);
  vec2 uv = vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y);
  return texture(u_source, uv);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  vec3 cell = cellOf(x, y);
  if (u_outline == 1) {
    vec3 right = cellOf(min(u_res.x - 1.0, x + 1.0), y);
    vec3 down  = cellOf(x, min(u_res.y - 1.0, y + 1.0));
    if (right != cell || down != cell) {
      fragColor = vec4(u_outlineColor, 1.0);
      return;
    }
  }

  float baseX = cell.x * u_size;
  float baseY = cell.y * u_size;
  float frac = cell.z < 0.5 ? 1.0 / 3.0 : 2.0 / 3.0;
  float sx = baseX + u_size * frac;
  float sy = baseY + u_size * frac;
  fragColor = samplePx(sx, sy);
}
`,gh=null,_h=L({name:`Triangle Pixelate`,func:(e,t=mh)=>{let{cellSize:n,outline:r,outlineColor:a,palette:o}=t,c=e.width,u=e.height;if(D()&&t._webglAcceleration!==!1){let t=E();if(t){let{gl:s,canvas:f}=t,p=(e=>gh||={tp:i(e,hh,[`u_source`,`u_res`,`u_size`,`u_outline`,`u_outlineColor`])})(s),m=T(s);H(f,c,u);let h=V(s,`trianglePixelate:source`,c,u);B(s,h,e),l(s,null,c,u,p.tp,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,h.tex),s.uniform1i(p.tp.uniforms.u_source,0),s.uniform2f(p.tp.uniforms.u_res,c,u),s.uniform1f(p.tp.uniforms.u_size,n),s.uniform1i(p.tp.uniforms.u_outline,+!!r),s.uniform3f(p.tp.uniforms.u_outlineColor,a[0]/255,a[1]/255,a[2]/255)},m);let g=N(f,c,u);if(g){let e=K(o),t=e?g:d(g,c,u,o);if(t)return U(`Triangle Pixelate`,`WebGL2`,`size=${n}${e?``:`+palettePass`}`),t}}}s(`Triangle Pixelate`,!1,`fallback JS`);let f=P(e,!1),p=e.getContext(`2d`),m=f.getContext(`2d`);if(!p||!m)return e;let g=p.getImageData(0,0,c,u).data,_=new Uint8ClampedArray(g.length);for(let e=0;e<u;e++)for(let t=0;t<c;t++){let i=uh(t,e,n),s=O(t,e,c);if(r){let r=uh(Math.min(c-1,t+1),e,n),o=uh(t,Math.min(u-1,e+1),n);if(!dh(i,r)||!dh(i,o)){_[s]=a[0],_[s+1]=a[1],_[s+2]=a[2],_[s+3]=255;continue}}let[l,d]=fh(i[0],i[1],i[2],n),f=un(0,c-1,Math.round(l)),p=un(0,u-1,Math.round(d)),m=O(f,p,c),v=x(o,h(g[m],g[m+1],g[m+2],g[m+3]),o.options);_[s]=v[0],_[s+1]=v[1],_[s+2]=v[2],_[s+3]=g[m+3]}return m.putImageData(new ImageData(_,c,u),0,0),f},optionTypes:ph,options:mh,defaults:mh}),eg={LUMINANCE:`LUMINANCE`,X:`X`,Y:`Y`},tg={BRIGHT_RECENT:`BRIGHT_RECENT`,BRIGHT_OLDEST:`BRIGHT_OLDEST`},ng={LUMINANCE:0,X:1,Y:2},rg=268435456,ig=new Map,ag={depth:{type:r,range:[4,30],step:1,default:16,desc:`How many frames of history the warp can sample across`},source:{type:e,options:[{name:`Luminance`,value:eg.LUMINANCE},{name:`Position X`,value:eg.X},{name:`Position Y`,value:eg.Y}],default:eg.LUMINANCE,desc:`What drives the per-pixel frame delay`},direction:{type:e,options:[{name:`Bright = recent`,value:tg.BRIGHT_RECENT},{name:`Bright = oldest`,value:tg.BRIGHT_OLDEST}],default:tg.BRIGHT_RECENT,desc:`How the driver maps into older or newer history`}},og={depth:ag.depth.default,source:ag.source.default,direction:ag.direction.default},sg=`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2DArray u_frames;
uniform vec2  u_res;
uniform int   u_filled;
uniform int   u_head;       // ringHead (next write slot)
uniform int   u_depth;
uniform int   u_source;     // 0 LUMINANCE, 1 X, 2 Y
uniform int   u_invert;     // 1 = bright→oldest

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  // Current frame for driving value.
  int newestLayer = ((u_head - 1) % u_depth + u_depth) % u_depth;
  vec4 cur = texture(u_frames, vec3(v_uv, float(newestLayer)));

  float t;
  if (u_source == 1) t = x / max(1.0, u_res.x - 1.0);
  else if (u_source == 2) t = y / max(1.0, u_res.y - 1.0);
  else t = 0.2126 * cur.r + 0.7152 * cur.g + 0.0722 * cur.b;

  if (u_invert == 1) t = 1.0 - t;

  int offset = int(min(float(u_filled - 1), floor(t * float(u_filled - 1) + 0.5)));
  int layer = ((u_head - 1 - offset) % u_depth + u_depth) % u_depth;
  fragColor = texture(u_frames, vec3(v_uv, float(layer)));
}
`,cg=null,lg=new Map,ug=(e,t,n,r,i,a)=>{for(let[r,{tex:i,lastFrame:a}]of lg)r!==t&&Math.abs(n-a)>1&&(e.deleteTexture(i),lg.delete(r));let o=`${r}x${i}x${a}`,s=lg.get(t);if(s&&s.size===o)return n===0&&(s.head=s.filled=0),s.lastFrame=n,s;s&&e.deleteTexture(s.tex),lg.delete(t);let c=e.createTexture();if(!c)return null;e.bindTexture(e.TEXTURE_2D_ARRAY,c),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage3D(e.TEXTURE_2D_ARRAY,0,e.RGBA8,r,i,a,0,e.RGBA,e.UNSIGNED_BYTE,null);let l={tex:c,size:o,head:0,filled:0,lastFrame:n};return lg.set(t,l),l},dg=L({name:`Time-warp Displacement`,func:(e,t=og)=>{let{source:n,direction:r}=t,{_frameIndex:a=0,_chainIndex:o=0}=t,c=e.width,u=e.height,d=Math.min(t.depth,Math.max(2,Math.floor(rg/(c*u*4)))),f=r===tg.BRIGHT_OLDEST;if(D()&&t._webglAcceleration!==!1){let t=E();if(t){let{gl:r,canvas:s}=t,p=(e=>cg||=i(e,sg,[`u_frames`,`u_res`,`u_filled`,`u_head`,`u_depth`,`u_source`,`u_invert`]))(r),m=T(r);H(s,c,u);let h=ug(r,o,a,c,u,d);if(h){let t=h.head%d;r.bindTexture(r.TEXTURE_2D_ARRAY,h.tex),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!0),r.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,t,c,u,1,r.RGBA,r.UNSIGNED_BYTE,e),h.head++,h.filled=Math.min(h.filled+1,d),l(r,null,c,u,p,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D_ARRAY,h.tex),r.uniform1i(p.uniforms.u_frames,0),r.uniform2f(p.uniforms.u_res,c,u),r.uniform1i(p.uniforms.u_filled,h.filled),r.uniform1i(p.uniforms.u_head,h.head),r.uniform1i(p.uniforms.u_depth,d),r.uniform1i(p.uniforms.u_source,ng[n]??0),r.uniform1i(p.uniforms.u_invert,+!!f)},m);let i=N(s,c,u);if(i)return U(`Time-warp Displacement`,`WebGL2`,`${n} depth=${d} filled=${h.filled}`),i}}}s(`Time-warp Displacement`,!1,`fallback JS`);let p=P(e,!1),m=e.getContext(`2d`),h=p.getContext(`2d`);if(!m||!h)return e;let g=m.getImageData(0,0,c,u).data,_=`${c}x${u}x${d}`,v=ig.get(o);v&&v.size===_&&a!==0||(v={frames:[],head:0,size:_},ig.set(o,v));let{frames:y}=v;y[v.head%d]=new Uint8ClampedArray(g),v.head++;let{head:b}=v,x=Math.min(b,d),S=new Uint8ClampedArray(g.length);for(let e=0;e<u;e++)for(let t=0;t<c;t++){let r=O(t,e,c),i=n===eg.X?t/Math.max(1,c-1):n===eg.Y?e/Math.max(1,u-1):(.2126*g[r]+.7152*g[r+1]+.0722*g[r+2])/255;f&&(i=1-i);let a=Math.min(x-1,Math.round(i*(x-1))),o=y[((b-1-a)%d+d)%d]||g;S[r]=o[r],S[r+1]=o[r+1],S[r+2]=o[r+2],S[r+3]=o[r+3]}return h.putImageData(new ImageData(S,c,u),0,0),p},optionTypes:ag,options:og,defaults:og,description:`Sample different moments from recent history on a per-pixel basis for surreal time-sliced motion warping`,temporal:!0});R(()=>{lg.clear()});var fg=()=>({historyFrames:[],historyHead:0,historyWidth:0,historyHeight:0,historyDepth:0,lastFrameIndex:-1,arrTex:null,arrSize:``,glHistoryHead:0,glHistoryFilled:0,glHistoryW:0,glHistoryH:0,glHistoryWindow:0}),pg=j(fg,({arrTex:e})=>{e&&E()?.gl.deleteTexture(e)}),$=fg(),mg=(e,t,n)=>{$.historyFrames=[],$.historyHead=0,$.historyWidth=e,$.historyHeight=t,$.historyDepth=n},hg=(e,t)=>{for(let n=1;n<t;n++){let t=e[n],r=n-1;for(;r>=0&&e[r]>t;)e[r+1]=e[r],r--;e[r+1]=t}},gg=(e,t,n,r)=>{for(let i=0;i<t;i++)r[i]=e[i][n];return hg(r,t),r[Math.floor(t*.5)]},_g={windowSize:{type:r,range:[3,9],step:2,default:5,desc:`How many recent frames participate in the temporal median consensus`}},e_={windowSize:_g.windowSize.default},t_=9,n_=`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2DArray u_frames;
uniform int  u_filled;
uniform int  u_latest;

void sortInPlace(inout float v[${t_}], int n) {
  for (int i = 1; i < ${t_}; i++) {
    if (i >= n) break;
    float x = v[i];
    int j = i - 1;
    for (int k = 0; k < ${t_}; k++) {
      if (j < 0) break;
      if (v[j] <= x) break;
      v[j + 1] = v[j];
      j--;
    }
    v[j + 1] = x;
  }
}

void main() {
  float vr[${t_}];
  float vg[${t_}];
  float vb[${t_}];
  float a = 0.0;
  for (int i = 0; i < ${t_}; i++) {
    if (i >= u_filled) break;
    vec4 s = texture(u_frames, vec3(v_uv, float(i)));
    vr[i] = s.r;
    vg[i] = s.g;
    vb[i] = s.b;
    if (i == u_latest) a = s.a;
  }
  sortInPlace(vr, u_filled);
  sortInPlace(vg, u_filled);
  sortInPlace(vb, u_filled);
  int mid = u_filled / 2;
  // GLSL array[int] — use pick loop to dodge driver quirks on arbitrary index.
  float r = 0.0, g = 0.0, b = 0.0;
  for (int i = 0; i < ${t_}; i++) {
    if (i == mid) { r = vr[i]; g = vg[i]; b = vb[i]; }
  }
  fragColor = vec4(r, g, b, a);
}
`,r_=null,i_=(e,t,n)=>{let r=`${t}x${n}`;if($.arrTex&&$.arrSize===r)return $.arrTex;$.arrTex&&e.deleteTexture($.arrTex);let i=e.createTexture();return i?(e.bindTexture(e.TEXTURE_2D_ARRAY,i),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage3D(e.TEXTURE_2D_ARRAY,0,e.RGBA8,t,n,t_,0,e.RGBA,e.UNSIGNED_BYTE,null),$.arrTex=i,$.arrSize=r,i):null},a_=L({name:`Time Median`,func:(e,t=e_)=>{$=pg(t);let n=Math.min(t_,Math.max(3,Math.round(Number(t.windowSize??e_.windowSize)))),r=Number(t._frameIndex??0),a=e.width,o=e.height;if(D()&&t._webglAcceleration!==!1){let t=E();if(t){let{gl:s,canvas:c}=t,u=(e=>r_||={prog:i(e,n_,[`u_frames`,`u_filled`,`u_latest`])})(s),d=T(s);H(c,a,o);let f=i_(s,a,o);if(f){let t=r===0&&$.lastFrameIndex>0;($.glHistoryW!==a||$.glHistoryH!==o||$.glHistoryWindow!==n||t)&&($.glHistoryW=a,$.glHistoryH=o,$.glHistoryWindow=n,$.glHistoryHead=0,$.glHistoryFilled=0),$.lastFrameIndex=r;let i=$.glHistoryHead%n;s.bindTexture(s.TEXTURE_2D_ARRAY,f),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!0),s.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,i,a,o,1,s.RGBA,s.UNSIGNED_BYTE,e),$.glHistoryHead++,$.glHistoryFilled=Math.min($.glHistoryFilled+1,n);let p=$.glHistoryFilled;l(s,null,a,o,u.prog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D_ARRAY,f),s.uniform1i(u.prog.uniforms.u_frames,0),s.uniform1i(u.prog.uniforms.u_filled,p),s.uniform1i(u.prog.uniforms.u_latest,i)},d);let m=N(c,a,o);if(m)return U(`Time Median`,`WebGL2`,`window=${n} filled=${p}`),m}}}s(`Time Median`,!1,`fallback JS`);let c=P(e,!1),u=e.getContext(`2d`),d=c.getContext(`2d`);if(!u||!d)return e;let f=u.getImageData(0,0,a,o).data,p=r===0&&$.lastFrameIndex>0;($.historyWidth!==a||$.historyHeight!==o||$.historyDepth!==n||p)&&mg(a,o,n),$.lastFrameIndex=r,$.historyFrames[$.historyHead%n]=new Uint8ClampedArray(f),$.historyHead+=1;let m=Math.min($.historyHead,n),h=$.historyFrames.slice(0,m),g=new Uint8ClampedArray(f.length),_=Array(m),v=Array(m),y=Array(m);for(let e=0;e<f.length;e+=4)g[e]=gg(h,m,e,_),g[e+1]=gg(h,m,e+1,v),g[e+2]=gg(h,m,e+2,y),g[e+3]=f[e+3];return d.putImageData(new ImageData(g,a,o),0,0),c},optionTypes:_g,options:e_,defaults:e_,description:`Take the per-pixel median across recent frames to suppress brief motion and flicker while preserving stable structure`,temporal:!0}),o_={blend:{type:r,range:[0,.95],step:.01,default:.85,desc:`How much of the clamped history to keep — higher smooths more but can soften detail`},slack:{type:r,range:[0,32],step:1,default:4,desc:`Extra slack on the 3×3 neighborhood AABB before history clipping — higher allows more ghosting on motion`}},s_={blend:o_.blend.default,slack:o_.slack.default},c_=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_history;
uniform vec2  u_texel;
uniform float u_blend;
uniform float u_slack;

void main() {
  vec4 curC = texture(u_source, v_uv);
  vec3 cur = curC.rgb;

  // 3x3 neighborhood AABB from the current frame.
  vec3 mn = cur, mx = cur;
  for (int dy = -1; dy <= 1; dy++) {
    for (int dx = -1; dx <= 1; dx++) {
      if (dx == 0 && dy == 0) continue;
      vec3 s = texture(u_source, v_uv + vec2(float(dx), float(dy)) * u_texel).rgb;
      mn = min(mn, s);
      mx = max(mx, s);
    }
  }

  vec3 hist = texture(u_history, v_uv).rgb;
  vec3 clipped = clamp(hist, mn - u_slack, mx + u_slack);
  vec3 outRgb = mix(cur, clipped, u_blend);
  fragColor = vec4(outRgb, curC.a);
}
`,l_=null,u_=L({history:{prevOutput:!0},name:`Temporal AA`,func:(e,t=s_)=>{let n=Math.min(.95,Math.max(0,Number(t.blend??s_.blend))),r=Math.max(0,Number(t.slack??s_.slack)),a=t._prevOutput??null,o=e.width,s=e.height,c=E();if(!c)return b(o,s);let{gl:u,canvas:d}=c,f=(e=>l_||=i(e,c_,[`u_source`,`u_history`,`u_texel`,`u_blend`,`u_slack`]))(u),p=T(u);H(d,o,s);let m=V(u,`temporalAA:source`,o,s);B(u,m,e);let h=V(u,`temporalAA:history`,o,s),g=!!a&&a.length===o*s*4&&n>0;g&&(u.bindTexture(u.TEXTURE_2D,h.tex),u.pixelStorei(u.UNPACK_FLIP_Y_WEBGL,!0),u.texSubImage2D(u.TEXTURE_2D,0,0,0,o,s,u.RGBA,u.UNSIGNED_BYTE,a)),l(u,null,o,s,f,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.uniforms.u_source,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,g?h.tex:m.tex),u.uniform1i(f.uniforms.u_history,1),u.uniform2f(f.uniforms.u_texel,1/o,1/s),u.uniform1f(f.uniforms.u_blend,g?n:0),u.uniform1f(f.uniforms.u_slack,r/255)},p);let _=N(d,o,s);return _?(U(`Temporal AA`,`WebGL2`,`blend=${n} slack=${r}`),_):b(o,s)},optionTypes:o_,options:s_,defaults:s_,description:`Blend the previous output back into the current frame, neighborhood-clamped to suppress ghosting — temporal anti-aliasing for video`,temporal:!0,requiresGL:!0,autoAnimate:!0}),d_={P1:`P1`,P2:`P2`,PMM:`PMM`,P4M:`P4M`,P6M:`P6M`},f_=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_group;     // 0 P1, 1 P2, 2 PMM, 3 P4M, 4 P6M
uniform float u_cellSize;  // Fundamental-domain size (px)
uniform vec2  u_centre;    // Tiling centre (px)
uniform float u_angle;     // Overall rotation
uniform float u_levels;


float wf_modPos(float v, float m) { float r = mod(v, m); return r < 0.0 ? r + m : r; }
float wf_foldReflect(float v, float sz) {
  float m = wf_modPos(v, 2.0 * sz);
  return m < sz ? m : 2.0 * sz - m;
}
vec2 wf_p1(vec2 p, float sz) { return vec2(wf_modPos(p.x, sz), wf_modPos(p.y, sz)); }
vec2 wf_p2(vec2 p, float sz) {
  float fx = wf_modPos(p.x, 2.0 * sz);
  float fy = wf_modPos(p.y, sz);
  if (fx >= sz) { fx = 2.0 * sz - fx; fy = sz - fy; }
  return vec2(fx, fy);
}
vec2 wf_pmm(vec2 p, float sz) { return vec2(wf_foldReflect(p.x, sz), wf_foldReflect(p.y, sz)); }
vec2 wf_p4m(vec2 p, float sz) {
  float fx = wf_foldReflect(p.x, sz);
  float fy = wf_foldReflect(p.y, sz);
  if (fy > fx) { float t = fx; fx = fy; fy = t; }
  return vec2(fx, fy);
}
vec2 wf_p6m(vec2 p, float sz) {
  const float S3 = 1.7320508075688772;
  float q = (p.x - p.y / S3) / sz;
  float r = (p.y * 2.0 / S3) / sz;
  // hex round (cube)
  float cx3 = q, cz3 = r, cy3 = -q - r;
  float rx = floor(cx3 + 0.5), ry = floor(cy3 + 0.5), rz = floor(cz3 + 0.5);
  float dx3 = abs(rx - cx3), dy3 = abs(ry - cy3), dz3 = abs(rz - cz3);
  if (dx3 > dy3 && dx3 > dz3) rx = -ry - rz;
  else if (dy3 > dz3) ry = -rx - rz;
  else rz = -rx - ry;
  float cq = rx, cr = rz;
  float cx = (cq + cr / 2.0) * sz;
  float cy = (cr * S3 / 2.0) * sz;
  vec2 d = p - vec2(cx, cy);
  float rr = length(d);
  float a = rr > 0.0 ? atan(d.y, d.x) : 0.0;   // atan(0,0) is spec-undefined
  a = wf_modPos(a, 3.14159265358979 / 3.0);
  a = abs(a - 3.14159265358979 / 6.0);
  return vec2(min(sz, rr * cos(a) * S3), min(sz, rr * sin(a) * 2.0 * S3));
}


void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  // Rotate into the tiling frame.
  float ca = cos(u_angle);
  float sa = sin(u_angle);
  vec2 p = vec2(x - u_centre.x, y - u_centre.y);
  p = vec2(p.x * ca - p.y * sa, p.x * sa + p.y * ca);

  float sz = max(u_cellSize, 4.0);
  vec2 folded =
      u_group == 0 ? wf_p1(p, sz)
    : u_group == 1 ? wf_p2(p, sz)
    : u_group == 2 ? wf_pmm(p, sz)
    : u_group == 3 ? wf_p4m(p, sz)
    :                wf_p6m(p, sz);

  // Sample from source using the folded coord as a UV into a single tile
  // of size sz × sz, scaled to the full source image so we see the whole
  // picture in each tile.
  vec2 scale = vec2(u_res.x / sz, u_res.y / sz);
  vec2 inSrc = folded * scale;
  inSrc = clamp(inSrc, vec2(0.0), u_res - vec2(1.0));
  vec4 c = texture(u_source, vec2((inSrc.x + 0.5) / u_res.x, 1.0 - (inSrc.y + 0.5) / u_res.y));
  vec3 rgb = c.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, c.a);
}
`,p_={group:{type:e,options:[{name:`P1 (translate)`,value:d_.P1},{name:`P2 (rotate 180°)`,value:d_.P2},{name:`PMM (mirror both axes)`,value:d_.PMM},{name:`P4M (square kaleidoscope)`,value:d_.P4M},{name:`P6M (hex kaleidoscope)`,value:d_.P6M}],default:d_.P4M,desc:`Wallpaper symmetry group`},cellSize:{type:r,range:[10,800],step:1,default:120,desc:`Fundamental-domain size (px)`},centerX:{type:r,range:[0,1],step:.01,default:.5,desc:`Tiling centre X (fraction of width)`},centerY:{type:r,range:[0,1],step:.01,default:.5,desc:`Tiling centre Y (fraction of height)`},angle:{type:r,range:[0,360],step:1,default:0,desc:`Overall rotation (degrees)`},palette:{type:W,default:n,desc:`Optional output palette and quantization`}},m_={group:p_.group.default,cellSize:p_.cellSize.default,centerX:p_.centerX.default,centerY:p_.centerY.default,angle:p_.angle.default,palette:{...p_.palette.default,options:{levels:256}}},h_={P1:0,P2:1,PMM:2,P4M:3,P6M:4},g_=null,__=L({name:`Wallpaper Tiling`,func:(e,t=m_)=>{let n=ne(t.group,[d_.P1,d_.P2,d_.PMM,d_.P4M,d_.P6M],m_.group),r=z(t.cellSize,m_.cellSize,10,800,!0),a=z(t.centerX,m_.centerX,0,1),o=z(t.centerY,m_.centerY,0,1),c=z(t.angle,m_.angle,0,360),u=te(t.palette,m_.palette),f=e.width,p=e.height;if(D()&&t._webglAcceleration!==!1){let t=E();if(t){let{gl:s,canvas:m}=t,h=(e=>g_||={prog:i(e,f_,[`u_source`,`u_res`,`u_group`,`u_cellSize`,`u_centre`,`u_angle`,`u_levels`])})(s),g=T(s);H(m,f,p);let _=V(s,`wallpaper:source`,f,p);B(s,_,e),s.bindTexture(s.TEXTURE_2D,_.tex),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.LINEAR),l(s,null,f,p,h.prog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,_.tex),s.uniform1i(h.prog.uniforms.u_source,0),s.uniform2f(h.prog.uniforms.u_res,f,p),s.uniform1i(h.prog.uniforms.u_group,h_[n]??3),s.uniform1f(h.prog.uniforms.u_cellSize,r),s.uniform2f(h.prog.uniforms.u_centre,a*f,o*p),s.uniform1f(h.prog.uniforms.u_angle,c*Math.PI/180);let e=K(u),t=u.options;s.uniform1f(h.prog.uniforms.u_levels,e?t?.levels??256:256)},g);let v=N(m,f,p);if(v){let e=K(u),t=e?v:d(v,f,p,u);if(t)return U(`Wallpaper Tiling`,`WebGL2`,`${n} cell=${r}${e?``:`+palettePass`}`),t}}}return s(`Wallpaper Tiling`,!1,`needs WebGL2`),P(e,!0)},optionTypes:p_,options:m_,defaults:m_,description:`Crystallographic symmetry tiling (P1 / P2 / PMM / P4M / P6M) — reflects & rotates the image into a repeating wallpaper pattern`,noWASM:`Pure per-pixel coordinate remap; GL natural fit.`}),e1={LUMA:`LUMA`,INVERSE_LUMA:`INVERSE_LUMA`},t1={POSITIVE:`POSITIVE`,NEGATIVE:`NEGATIVE`},n1=40,r1=n1,i1={densitySource:{type:e,options:[{name:`Bright is dense`,value:e1.LUMA},{name:`Dark is dense`,value:e1.INVERSE_LUMA}],default:e1.LUMA,desc:`Which end of the luminance range stands in for path-integrated density`},attenuation:{type:r,range:[0,8],step:.05,default:2.6,desc:`Attenuation coefficient × thickness (μ·t) driving the Beer–Lambert exponential`},display:{type:e,options:[{name:`Positive (bone white)`,value:t1.POSITIVE},{name:`Film negative`,value:t1.NEGATIVE}],default:t1.POSITIVE,desc:`Lightbox positive showing 1−T, or the raw transmitted-intensity negative`},scatter:{type:r,range:[0,1],step:.01,default:.28,desc:`Fraction of the detected signal arriving as Compton-scattered veiling glare`},scatterRadius:{type:r,range:[1,n1],step:1,default:32,desc:`Spread of the scattered-radiation pedestal, in pixels`},dose:{type:r,range:[4,400],step:1,default:80,desc:`Relative photon fluence; higher dose means less quantum mottle`},mottle:{type:r,range:[0,1],step:.01,default:.1,desc:`Gain on the Poisson photon noise: the grain is coarsest in the open beam, while dense regions lose signal-to-noise`},tint:{type:A,default:[186,208,255],desc:`Cool viewing-box cast applied to the developed image`},tintStrength:{type:r,range:[0,1],step:.01,default:.3,desc:`How strongly the viewing-box tint colours the result`}},a1={densitySource:i1.densitySource.default,attenuation:i1.attenuation.default,display:i1.display.default,scatter:i1.scatter.default,scatterRadius:i1.scatterRadius.default,dose:i1.dose.default,mottle:i1.mottle.default,tint:i1.tint.default,tintStrength:i1.tintStrength.default},o1=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform float u_attenuation;
uniform int u_densitySource;
${sr}
void main() {
  vec4 src = texture(u_source, v_uv);
  vec3 lin = oc_srgbToLinear(src.rgb);
  float luma = dot(lin, vec3(0.2126, 0.7152, 0.0722));
  // Proxy only: luminance stands in for the path integral of the linear
  // attenuation coefficient. There is no radiodensity data in a photograph.
  float density = u_densitySource == 1 ? 1.0 - luma : luma;
  // I = I0 * exp(-mu * t)
  float transmission = exp(-max(0.0, u_attenuation) * max(0.0, density));
  fragColor = vec4(vec3(transmission), src.a);
}
`,s1=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2 u_res;
uniform vec2 u_axis;
uniform int u_radius;
uniform float u_sigma;
void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x), y = floor(px.y);
  vec3 acc = vec3(0.0);
  float wsum = 0.0;
  float inv2s2 = 1.0 / (2.0 * u_sigma * u_sigma);
  for (int k = -${r1}; k <= ${r1}; k++) {
    if (k < -u_radius || k > u_radius) continue;
    float w = exp(-float(k * k) * inv2s2);
    float nx = clamp(x + float(k) * u_axis.x, 0.0, u_res.x - 1.0);
    float ny = clamp(y + float(k) * u_axis.y, 0.0, u_res.y - 1.0);
    acc += w * texture(u_input, vec2((nx + 0.5) / u_res.x, (ny + 0.5) / u_res.y)).rgb;
    wsum += w;
  }
  fragColor = vec4(acc / wsum, 1.0);
}
`,c1=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_primary;
uniform sampler2D u_scatter;
uniform vec2 u_res;
uniform float u_scatterMix;
uniform float u_dose;
uniform float u_mottle;
uniform float u_seed;
uniform int u_positive;
uniform vec3 u_tint;
uniform float u_tintStrength;
${sr}

// Deterministic per-pixel hash (coords + frame seed) — no Math.random, so the
// mottle is stable for a given frame instead of shimmering between redraws.
float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

void main() {
  vec4 src = texture(u_source, v_uv);
  float primary = texture(u_primary, v_uv).r;
  float scattered = texture(u_scatter, v_uv).r;
  // Veiling glare: detected = (1-s)*primary + s*scatter. The broad pedestal
  // lowers subject contrast, exactly as Compton scatter does on real film.
  float transmission = mix(primary, scattered, clamp(u_scatterMix, 0.0, 1.0));

  // Quantum mottle. N ~ Poisson(dose * T) quanta reach the detector and the
  // transmission estimate is T_hat = N/dose, so Var(T_hat) = T/dose and the
  // ABSOLUTE sigma is sqrt(T/dose). Dense regions look the noisiest not because
  // sigma is bigger there but because the SNR collapses: sigma/T = 1/sqrt(N).
  // Box-Muller turns two uniform hashes into the Gaussian limit of the deviate.
  vec2 pixel = vec2(v_uv.x * u_res.x, (1.0 - v_uv.y) * u_res.y);
  float u1 = max(hash13(vec3(floor(pixel), u_seed)), 1e-6);
  float u2 = hash13(vec3(floor(pixel) + 17.31, u_seed + 5.77));
  float gaussian = sqrt(-2.0 * log(u1)) * cos(6.2831853 * u2);
  float amplitude = max(0.0, u_mottle) * sqrt(max(0.0, transmission) / max(0.000001, u_dose));
  // Only the physical floor is applied: a photon count cannot go negative, but
  // an unattenuated estimate T_hat = N/dose may legitimately exceed 1. Clamping
  // T to [0,1] here would throw away every upward excursion in the open beam
  // and leave one-sided specks, so the deviate stays symmetric and the single
  // range clamp happens once at the linear->sRGB encode.
  transmission = max(0.0, transmission + amplitude * gaussian);

  // Film records TRANSMITTED intensity, so dense material exposes less film and
  // reads white on a lightbox: the positive view shows 1-T.
  float intensity = u_positive == 1 ? 1.0 - transmission : transmission;

  // Radiographs are viewed with a cool cast; tint in linear light.
  vec3 tintLin = oc_srgbToLinear(clamp(u_tint / 255.0, 0.0, 1.0));
  vec3 rgbLin = vec3(intensity) * mix(vec3(1.0), tintLin, clamp(u_tintStrength, 0.0, 1.0));
  fragColor = vec4(oc_linearToSrgb(rgbLin), src.a);
}
`,l1=null,u1=L({name:`X-Ray`,func:(e,t=a1)=>{let n=ne(t.densitySource,[e1.LUMA,e1.INVERSE_LUMA],a1.densitySource),r=ne(t.display,[t1.POSITIVE,t1.NEGATIVE],a1.display),a=z(t.attenuation,a1.attenuation,0,8),o=z(t.scatter,a1.scatter,0,1),s=z(t.scatterRadius,a1.scatterRadius,1,n1,!0),c=z(t.dose,a1.dose,4,400),u=z(t.mottle,a1.mottle,0,1),d=F(t.tint,a1.tint),p=z(t.tintStrength,a1.tintStrength,0,1),m=z(t._frameIndex,0,0,1e9,!0),h=e.width,g=e.height,_=E();if(!_)return b(h,g);let{gl:v,canvas:y}=_,x=(e=>l1||={attenuate:i(e,o1,[`u_source`,`u_attenuation`,`u_densitySource`]),blur:i(e,s1,[`u_input`,`u_res`,`u_axis`,`u_radius`,`u_sigma`]),develop:i(e,c1,[`u_source`,`u_primary`,`u_scatter`,`u_res`,`u_scatterMix`,`u_dose`,`u_mottle`,`u_seed`,`u_positive`,`u_tint`,`u_tintStrength`])})(v),S=T(v);H(y,h,g);let C=V(v,`xray:source`,h,g);B(v,C,e);let w=e=>f(v,e,h,g)??V(v,e,h,g),D=w(`xray:primary`),O=w(`xray:tmp`),k=w(`xray:scatter`);l(v,D,h,g,x.attenuate,()=>{v.activeTexture(v.TEXTURE0),v.bindTexture(v.TEXTURE_2D,C.tex),v.uniform1i(x.attenuate.uniforms.u_source,0),v.uniform1f(x.attenuate.uniforms.u_attenuation,a),v.uniform1i(x.attenuate.uniforms.u_densitySource,+(n===e1.INVERSE_LUMA))},S);let A=ur(s),j=Math.min(r1,Math.max(1,Math.ceil(A*3))),M=(e,t,n,r)=>{l(v,t,h,g,x.blur,()=>{v.activeTexture(v.TEXTURE0),v.bindTexture(v.TEXTURE_2D,e.tex),v.uniform1i(x.blur.uniforms.u_input,0),v.uniform2f(x.blur.uniforms.u_res,h,g),v.uniform2f(x.blur.uniforms.u_axis,n,r),v.uniform1i(x.blur.uniforms.u_radius,j),v.uniform1f(x.blur.uniforms.u_sigma,A)},S)};M(D,O,1,0),M(O,k,0,1),l(v,null,h,g,x.develop,()=>{v.activeTexture(v.TEXTURE0),v.bindTexture(v.TEXTURE_2D,C.tex),v.uniform1i(x.develop.uniforms.u_source,0),v.activeTexture(v.TEXTURE1),v.bindTexture(v.TEXTURE_2D,D.tex),v.uniform1i(x.develop.uniforms.u_primary,1),v.activeTexture(v.TEXTURE2),v.bindTexture(v.TEXTURE_2D,k.tex),v.uniform1i(x.develop.uniforms.u_scatter,2),v.uniform2f(x.develop.uniforms.u_res,h,g),v.uniform1f(x.develop.uniforms.u_scatterMix,o),v.uniform1f(x.develop.uniforms.u_dose,c),v.uniform1f(x.develop.uniforms.u_mottle,u),v.uniform1f(x.develop.uniforms.u_seed,m*1.618),v.uniform1i(x.develop.uniforms.u_positive,+(r===t1.POSITIVE)),v.uniform3f(x.develop.uniforms.u_tint,d[0],d[1],d[2]),v.uniform1f(x.develop.uniforms.u_tintStrength,p)},S);let P=N(y,h,g);return P?(U(`X-Ray`,`WebGL2`,`${r} mu*t=${a} dose=${c}`),P):b(h,g)},optionTypes:i1,options:a1,defaults:a1,description:`Beer–Lambert radiograph proxy — a photograph carries no radiodensity data, so image luminance stands in for path-integrated density — with Compton-scatter veiling glare and dose-dependent quantum mottle`,requiresGL:!0}),d1={REVERSIBLE_53:`REVERSIBLE_53`,IRREVERSIBLE_97:`IRREVERSIBLE_97`},f1={transform:{type:e,options:[{name:`5/3-derived profile`,value:d1.REVERSIBLE_53},{name:`9/7-derived profile`,value:d1.IRREVERSIBLE_97}],default:d1.IRREVERSIBLE_97,desc:`Kernel profile derived from JPEG 2000's 5/3 or 9/7 analysis filters`},scale:{type:e,options:[{name:`2 px`,value:2},{name:`4 px`,value:4},{name:`8 px`,value:8}],default:4,desc:`Base spacing for the first undecimated multiscale decomposition level`},levels:{type:r,range:[1,4],step:1,default:3,desc:`Number of dyadic, undecimated detail levels`},channels:{type:e,options:[{name:`RGB`,value:`RGB`},{name:`Luma detail`,value:`LUMA`},{name:`Chroma detail`,value:`CHROMA`}],default:`LUMA`,desc:`Color components most affected by coefficient loss`},quality:{type:r,range:[1,100],step:1,default:38,desc:`Coefficient precision; lower values produce stronger codec breakup`},detailLoss:{type:r,range:[0,1],step:.01,default:.72,desc:`Attenuation of horizontal, vertical, and diagonal detail bands`},bitplaneDrop:{type:r,range:[0,7],step:1,default:2,desc:`Discard simulated least-significant coefficient bit-planes`},codeblockLoss:{type:r,range:[0,1],step:.01,default:.04,desc:`Drop deterministic 32x32 simulated coefficient blocks`},ringing:{type:r,range:[0,1],step:.01,default:.22,desc:`Haloing around reconstructed high-contrast edges`},randomSeed:{type:r,range:[0,9999],step:1,default:2e3,desc:`Deterministic code-block loss seed`}},p1={transform:f1.transform.default,scale:f1.scale.default,levels:f1.levels.default,channels:f1.channels.default,quality:f1.quality.default,detailLoss:f1.detailLoss.default,bitplaneDrop:f1.bitplaneDrop.default,codeblockLoss:f1.codeblockLoss.default,ringing:f1.ringing.default,randomSeed:f1.randomSeed.default},m1=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_scale;
uniform float u_quantStep;
uniform float u_detailKeep;
uniform float u_ringing;
uniform int u_channels;
uniform int u_transform;
uniform int u_levels;
uniform float u_bitplaneDrop;
uniform float u_codeblockLoss;
uniform float u_seed;
uniform int u_lossless;

vec2 uvAt(vec2 p) {
  vec2 q = clamp(p, vec2(0.5), u_res - vec2(0.5));
  return vec2(q.x / u_res.x, 1.0 - q.y / u_res.y);
}
vec3 quantizeSigned(vec3 value) {
  if (u_lossless == 1) return value;
  vec3 q = sign(value) * floor(abs(value) / u_quantStep + vec3(0.5));
  float plane = exp2(u_bitplaneDrop);
  q = sign(q) * floor(abs(q) / plane) * plane;
  return q * u_quantStep;
}

float hash(vec2 p) { return fract(sin(dot(p + u_seed, vec2(12.9898, 78.233))) * 43758.5453); }

vec3 sourceAt(vec2 p) { return texture(u_source, uvAt(p)).rgb; }

vec3 lowpass53(vec2 p, float stepSize) {
  vec3 h = sourceAt(p) * 0.75
    + (sourceAt(p - vec2(stepSize, 0.0)) + sourceAt(p + vec2(stepSize, 0.0))) * 0.25
    - (sourceAt(p - vec2(stepSize * 2.0, 0.0)) + sourceAt(p + vec2(stepSize * 2.0, 0.0))) * 0.125;
  vec3 v = sourceAt(p) * 0.75
    + (sourceAt(p - vec2(0.0, stepSize)) + sourceAt(p + vec2(0.0, stepSize))) * 0.25
    - (sourceAt(p - vec2(0.0, stepSize * 2.0)) + sourceAt(p + vec2(0.0, stepSize * 2.0))) * 0.125;
  return (h + v) * 0.5;
}

vec3 lowpass97Axis(vec2 p, vec2 axis) {
  return sourceAt(p) * 0.602949018236
    + (sourceAt(p - axis) + sourceAt(p + axis)) * 0.266864118443
    - (sourceAt(p - axis * 2.0) + sourceAt(p + axis * 2.0)) * 0.078223266529
    - (sourceAt(p - axis * 3.0) + sourceAt(p + axis * 3.0)) * 0.016864118443
    + (sourceAt(p - axis * 4.0) + sourceAt(p + axis * 4.0)) * 0.026748757411;
}

vec3 lowpass97(vec2 p, float stepSize) {
  return (lowpass97Axis(p, vec2(stepSize, 0.0)) + lowpass97Axis(p, vec2(0.0, stepSize))) * 0.5;
}

void main() {
  vec2 pixel = vec2(v_uv.x * u_res.x, (1.0 - v_uv.y) * u_res.y);
  vec3 original = sourceAt(pixel);
  vec3 reconstructed = original;
  vec3 previousLow = original;
  float stepSize = max(1.0, u_scale * 0.25);
  for (int level = 0; level < 4; level++) {
    if (level >= u_levels) break;
    vec3 low = u_transform == 0 ? lowpass53(pixel, stepSize) : lowpass97(pixel, stepSize);
    vec3 detail = previousLow - low;
    vec2 codeblock = floor(pixel / 32.0) + vec2(float(level) * 131.0, 0.0);
    float keepBlock = hash(codeblock) < u_codeblockLoss ? 0.0 : 1.0;
    vec3 processedDetail = quantizeSigned(detail) * u_detailKeep * keepBlock;
    reconstructed += processedDetail - detail;
    previousLow = low;
    stepSize *= 2.0;
  }

  float originalLuma = dot(original, vec3(0.2126, 0.7152, 0.0722));
  float reconstructedLuma = dot(reconstructed, vec3(0.2126, 0.7152, 0.0722));
  if (u_channels == 1) {
    reconstructed = original + vec3(reconstructedLuma - originalLuma);
  } else if (u_channels == 2) {
    reconstructed += vec3(originalLuma - reconstructedLuma);
  }

  vec2 ringStep = vec2(max(1.0, u_scale * 0.5) / u_res.x, 0.0);
  vec3 neighborhood = (texture(u_source, clamp(v_uv - ringStep, vec2(0.0), vec2(1.0))).rgb
    + texture(u_source, clamp(v_uv + ringStep, vec2(0.0), vec2(1.0))).rgb) * 0.5;
  reconstructed += (original - neighborhood) * u_ringing;
  fragColor = vec4(clamp(reconstructed, 0.0, 1.0), texture(u_source, v_uv).a);
}
`,h1=null,g1={RGB:0,LUMA:1,CHROMA:2},_1=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},e0=L({name:`Wavelet Codec`,func:(e,t=p1)=>{let n=e.width,r=e.height;if(n<1||r<1)return e;let a=E();if(!a)return b(n,r);let{gl:o,canvas:s}=a,c=(e=>h1||=i(e,m1,[`u_source`,`u_res`,`u_scale`,`u_quantStep`,`u_detailKeep`,`u_ringing`,`u_channels`,`u_transform`,`u_levels`,`u_bitplaneDrop`,`u_codeblockLoss`,`u_seed`,`u_lossless`]))(o),u=T(o);H(s,n,r);let d=V(o,`waveletCodec:source`,n,r);B(o,d,e);let f=String(t.transform)===d1.REVERSIBLE_53?d1.REVERSIBLE_53:d1.IRREVERSIBLE_97,p=[2,4,8].includes(Number(t.scale))?Number(t.scale):p1.scale,m=Math.round(_1(t.levels,p1.levels,1,4)),h=Math.round(_1(t.quality,p1.quality,1,100)),g=_1(t.detailLoss,p1.detailLoss,0,1),_=Math.round(_1(t.bitplaneDrop,p1.bitplaneDrop,0,7)),v=_1(t.codeblockLoss,p1.codeblockLoss,0,1),y=_1(t.ringing,p1.ringing,0,1),x=_1(t.randomSeed,p1.randomSeed,0,9999),S=f===d1.REVERSIBLE_53&&h===100&&g===0&&_===0&&v===0&&y===0,C=.002+((101-h)/100)**1.6*.28;l(o,null,n,r,c,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(c.uniforms.u_source,0),o.uniform2f(c.uniforms.u_res,n,r),o.uniform1f(c.uniforms.u_scale,p),o.uniform1f(c.uniforms.u_quantStep,C),o.uniform1f(c.uniforms.u_detailKeep,1-g),o.uniform1f(c.uniforms.u_ringing,y),o.uniform1i(c.uniforms.u_channels,g1[String(t.channels)]??1),o.uniform1i(c.uniforms.u_transform,f===d1.REVERSIBLE_53?0:1),o.uniform1i(c.uniforms.u_levels,m),o.uniform1f(c.uniforms.u_bitplaneDrop,_),o.uniform1f(c.uniforms.u_codeblockLoss,v),o.uniform1f(c.uniforms.u_seed,x),o.uniform1i(c.uniforms.u_lossless,+!!S)},u);let w=N(s,n,r);return w?(U(`Wavelet Codec`,`WebGL2`,`${f} levels=${m} quality=${h}${S?` lossless`:``}`),w):b(n,r)},optionTypes:f1,options:p1,defaults:p1,description:`JPEG 2000-inspired undecimated multiscale decomposition with 5/3- or 9/7-derived kernels, bit-plane loss and code-block damage`,requiresGL:!0}),t0=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform sampler2D u_shape;
uniform float u_hasShape;
uniform float u_cellSize;
uniform float u_heightScale;
uniform float u_pitch;
uniform float u_yaw;
uniform float u_fog;
uniform float u_sunAngle;
uniform float u_waterLevel;
uniform vec3 u_skyColor;

vec2 cells;    // columns along each side
vec2 ground;   // size of the landscape, in the shape of the picture

float heightAt(vec2 cell) {
  vec3 c = texture(u_source, vec2(cell.x + 0.5, cells.y - cell.y - 0.5) / cells).rgb;
  float high = u_hasShape > 0.5
    ? texture(u_shape, vec2(cell.x + 0.5, cells.y - cell.y - 0.5) / cells).r
    : dot(c, vec3(0.2126, 0.7152, 0.0722));
  return max(u_waterLevel, high * u_heightScale);
}

void main() {
  vec2 screen = v_uv * 2.0 - 1.0;
  screen.x *= u_res.x / max(u_res.y, 1.0);
  cells = max(vec2(2.0), floor(u_res / u_cellSize));
  ground = u_res / max(u_res.x, u_res.y);
  float yaw = radians(u_yaw);
  float pitch = radians(u_pitch);
  vec3 target = vec3(ground.x * 0.5, u_heightScale * 0.35, ground.y * 0.5);
  vec3 ro = target + vec3(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)) * 1.1;
  vec3 forward = normalize(target - ro);
  vec3 right = normalize(cross(forward, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(right, forward);
  vec3 rd = normalize(forward + right * screen.x * 0.6 + up * screen.y * 0.6);
  rd += vec3(lessThan(abs(rd), vec3(1e-5))) * 1e-5;

  // Into the box around the landscape, then from column to column. The faces hit
  // are exact, whatever the size of the columns.
  vec3 box = vec3(ground.x, max(u_heightScale, u_waterLevel), ground.y);
  vec3 toLow = -ro / rd, toHigh = (box - ro) / rd;
  vec3 enter = min(toLow, toHigh), leave = max(toLow, toHigh);
  float t = max(max(enter.x, enter.y), max(enter.z, 0.0));
  float tEnd = min(leave.x, min(leave.y, leave.z));
  vec3 normal = t == enter.x ? vec3(-sign(rd.x), 0.0, 0.0)
    : t == enter.z ? vec3(0.0, 0.0, -sign(rd.z)) : vec3(0.0, 1.0, 0.0);
  vec2 size = ground / cells;
  vec2 cell = clamp(floor((ro.xz + rd.xz * t) / size), vec2(0.0), cells - 1.0);
  bool found = false;
  float height = 0.0;
  if (t < tEnd) {
    for (int i = 0; i < 1024; i++) {
      height = heightAt(cell);
      if (ro.y + rd.y * t <= height) { found = true; break; }
      vec2 next = ((cell + step(0.0, rd.xz)) * size - ro.xz) / rd.xz;
      float tNext = min(next.x, next.y);
      if (rd.y < 0.0) {
        float tTop = (height - ro.y) / rd.y;
        if (tTop <= tNext) { t = tTop; normal = vec3(0.0, 1.0, 0.0); found = true; break; }
      }
      if (tNext >= tEnd) break;
      t = tNext;
      if (next.x < next.y) { cell.x += sign(rd.x); normal = vec3(-sign(rd.x), 0.0, 0.0); }
      else { cell.y += sign(rd.z); normal = vec3(0.0, 0.0, -sign(rd.z)); }
      if (any(lessThan(cell, vec2(0.0))) || any(greaterThanEqual(cell, cells))) break;
    }
  }
  if (!found) {
    float horizon = smoothstep(-0.5, 0.8, screen.y);
    fragColor = vec4((u_skyColor / 255.0) * mix(0.45, 1.25, horizon), 1.0);
    return;
  }

  vec3 hit = ro + rd * t;
  vec3 base = texture(u_source, vec2(cell.x + 0.5, cells.y - cell.y - 0.5) / cells).rgb;
  if (u_waterLevel > 0.0 && height <= u_waterLevel + 0.001) base = mix(base, vec3(0.08, 0.32, 0.48), 0.65);
  float sa = radians(u_sunAngle);
  vec3 light = normalize(vec3(cos(sa), 1.3, -sin(sa)));
  float diffuse = 0.42 + 0.75 * max(dot(normal, light), 0.0);
  // Outlines of the faces, fading where columns get as small as pixels.
  vec2 within = hit.xz / size - cell;
  vec2 across = min(within, 1.0 - within);
  float edge = normal.y > 0.5 ? min(across.x, across.y)
    : min(normal.x != 0.0 ? across.y : across.x, (height - hit.y) / size.x);
  float footprint = t * 1.2 / u_res.y / size.x;
  float line = 1.0 - smoothstep(0.02, 0.05 + footprint * 1.5, edge);
  vec3 rgb = base * diffuse * (1.0 - line * 0.4 * clamp(1.0 - footprint * 4.0, 0.0, 1.0));
  float fogMix = 1.0 - exp(-t * t * u_fog * 0.4);
  rgb = mix(rgb, u_skyColor / 255.0, clamp(fogMix, 0.0, 0.9));
  fragColor = vec4(clamp(rgb, 0.0, 1.0), 1.0);
}`,n0={surface:t,cellSize:{type:r,range:[2,64],step:1,default:12,desc:`Source-pixel block size used to build terrain columns`},heightScale:{type:r,range:[.05,1],step:.05,default:.55,desc:`Maximum luminance-derived column height`},pitch:{type:r,range:[10,80],step:1,default:35,desc:`Virtual camera elevation`},yaw:{type:r,range:[-180,180],step:1,default:28,desc:`Virtual camera orbit around the landscape`},fog:{type:r,range:[0,2],step:.05,default:.35,desc:`Distance fog density`},sunAngle:{type:r,range:[0,360],step:1,default:135,desc:`Directional terrain light`},waterLevel:{type:r,range:[0,.8],step:.02,default:0,desc:`Optional blue floor that fills low terrain`},skyColor:{type:A,default:[104,146,194],desc:`Sky and distance-fog color`},palette:{type:W,default:n,desc:`Optional output palette quantization`}},r0={surface:t.default,cellSize:n0.cellSize.default,heightScale:n0.heightScale.default,pitch:n0.pitch.default,yaw:n0.yaw.default,fog:n0.fog.default,sunAngle:n0.sunAngle.default,waterLevel:n0.waterLevel.default,skyColor:n0.skyColor.default,palette:{...n0.palette.default,options:{levels:256}}},i0=L({name:`Voxel Landscape`,func:(e,t=r0)=>{let n=e.width,r=e.height,i=oe({source:e,width:n,height:r,key:`voxelLandscape`,fragmentShader:t0,shape:t.surface===C.SHAPE,uniformNames:[`u_cellSize`,`u_heightScale`,`u_pitch`,`u_yaw`,`u_fog`,`u_sunAngle`,`u_waterLevel`,`u_skyColor`],setUniforms:(e,n)=>{e.uniform1f(n.u_cellSize,t.cellSize),e.uniform1f(n.u_heightScale,t.heightScale),e.uniform1f(n.u_pitch,t.pitch),e.uniform1f(n.u_yaw,t.yaw),e.uniform1f(n.u_fog,t.fog),e.uniform1f(n.u_sunAngle,t.sunAngle),e.uniform1f(n.u_waterLevel,t.waterLevel),e.uniform3f(n.u_skyColor,t.skyColor[0],t.skyColor[1],t.skyColor[2])}});if(!i)return e;let a=K(t.palette);return U(`Voxel Landscape`,`WebGL2`,`cell=${t.cellSize}${a?``:`+palettePass`}`),a?i:d(i,n,r,t.palette)??i},optionTypes:n0,options:r0,defaults:r0,description:`Raycast source-colored voxel columns into a tiny image-derived landscape`,requiresGL:!0}),a0=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform vec2 u_lightPos;
uniform float u_density;
uniform float u_decay;
uniform float u_exposure;
uniform float u_threshold;
uniform float u_noise;
uniform float u_time;
uniform vec3 u_tint;
${sr}

float hash(vec2 p) { return fract(sin(dot(p, vec2(41.7, 289.1))) * 43758.5453); }
float emitter(vec2 uv) {
  vec3 c = oc_srgbToLinear(texture(u_source, clamp(uv, 0.0, 1.0)).rgb);
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float lo = oc_srgbToLinear(vec3(u_threshold)).r;
  float hi = oc_srgbToLinear(vec3(min(1.0, u_threshold + 0.2))).r;
  return smoothstep(lo, max(lo + 1e-4, hi), lum);
}

void main() {
  vec2 delta = (u_lightPos - v_uv) * u_density / 64.0;
  vec2 uv = v_uv;
  float illumination = 1.0;
  float scattered = 0.0;
  for (int i = 0; i < 64; i++) {
    uv += delta;
    float grain = mix(1.0, 0.55 + 0.9 * hash(floor(uv * u_res * 0.2) + u_time), u_noise);
    scattered += emitter(uv) * illumination * grain;
    illumination *= u_decay;
  }
  vec4 source = texture(u_source, v_uv);
  vec3 srcLin = oc_srgbToLinear(source.rgb);
  vec3 tintLin = oc_srgbToLinear(u_tint / 255.0);
  float radial = 1.0 / (1.0 + distance(v_uv, u_lightPos) * 2.0);
  vec3 shafts = tintLin * scattered * u_exposure * radial;
  fragColor = vec4(oc_linearToSrgb(srcLin + shafts), source.a);
}`,o0={lightX:{type:r,range:[0,1],step:.01,default:.5,desc:`Horizontal light position across the image`},lightY:{type:r,range:[0,1],step:.01,default:.2,desc:`Vertical light position across the image`},density:{type:r,range:[.1,2],step:.05,default:.9,desc:`Length and spacing of the integrated light ray`},decay:{type:r,range:[.85,1],step:.0025,default:.965,desc:`Light retained at each ray-march step`},exposure:{type:r,range:[0,.2],step:.005,default:.055,desc:`Overall volumetric shaft brightness`},threshold:{type:r,range:[0,1],step:.01,default:.62,desc:`Source luminance that emits into the fog`},noise:{type:r,range:[0,1],step:.05,default:.28,desc:`Animated density variation in the fog`},animateSpeed:{type:r,rate:!0,range:[0,3],step:.05,default:.5,desc:`Fog-noise animation speed`},tint:{type:A,default:[255,224,168],desc:`Scattered light color`},palette:{type:W,default:n,desc:`Optional output palette quantization`}},s0={lightX:o0.lightX.default,lightY:o0.lightY.default,density:o0.density.default,decay:o0.decay.default,exposure:o0.exposure.default,threshold:o0.threshold.default,noise:o0.noise.default,animateSpeed:o0.animateSpeed.default,tint:o0.tint.default,palette:{...o0.palette.default,options:{levels:256}}},c0=L({name:`Volumetric Light`,func:(e,t=s0)=>{let n=t,r=e.width,i=e.height,a=oe({source:e,width:r,height:i,key:`volumetricLight`,fragmentShader:a0,uniformNames:[`u_lightPos`,`u_density`,`u_decay`,`u_exposure`,`u_threshold`,`u_noise`,`u_time`,`u_tint`],setUniforms:(e,r)=>{e.uniform2f(r.u_lightPos,t.lightX,1-t.lightY),e.uniform1f(r.u_density,t.density),e.uniform1f(r.u_decay,t.decay),e.uniform1f(r.u_exposure,t.exposure),e.uniform1f(r.u_threshold,t.threshold),e.uniform1f(r.u_noise,t.noise),e.uniform1f(r.u_time,(n._frameIndex??0)*t.animateSpeed*.07),e.uniform3f(r.u_tint,t.tint[0],t.tint[1],t.tint[2])}});if(!a)return e;let o=K(t.palette);return U(`Volumetric Light`,`WebGL2`,`density=${t.density} linear-shafts${o?``:`+palettePass`}`),o?a:d(a,r,i,t.palette)??a},optionTypes:o0,options:s0,defaults:s0,description:`Integrate bright source pixels through animated fog into volumetric light shafts`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0}),l0=`#version 300 es
precision highp float;
in vec2 v_uv; out vec4 fragColor;
uniform sampler2D u_source; uniform vec2 u_res; uniform float u_thickness;
uniform float u_variation; uniform float u_ior; uniform float u_lightAngle;
uniform float u_intensity; uniform float u_roughness; uniform float u_time;
float h(vec2 uv) { return dot(texture(u_source, clamp(uv,0.0,1.0)).rgb, vec3(0.2126,0.7152,0.0722)); }
void main() {
  vec2 px = 1.0 / max(u_res, vec2(1.0));
  vec3 n = normalize(vec3((h(v_uv-vec2(px.x,0))-h(v_uv+vec2(px.x,0))) * u_variation,
                          (h(v_uv-vec2(0,px.y))-h(v_uv+vec2(0,px.y))) * u_variation, 1.0));
  float a = radians(u_lightAngle); vec3 light = normalize(vec3(cos(a), sin(a), 0.8));
  float cosTheta = clamp(dot(n, light), 0.0, 1.0);
  float optical = (u_thickness + h(v_uv) * u_variation * 180.0 + sin(u_time + v_uv.x*9.0)*18.0) * u_ior * max(cosTheta, 0.12);
  vec3 wavelengths = vec3(650.0, 510.0, 440.0);
  vec3 phase = 6.283185 * optical / wavelengths;
  vec3 interference = 0.5 + 0.5 * cos(phase);
  interference = mix(interference, vec3(dot(interference, vec3(0.333))), u_roughness);
  float fresnel = pow(1.0 - max(n.z, 0.0), 3.0);
  vec4 src = texture(u_source, v_uv);
  vec3 rgb = mix(src.rgb, src.rgb * (0.35 + interference * 1.25), u_intensity) + interference * fresnel * 0.35;
  fragColor = vec4(clamp(rgb,0.0,1.0), src.a);
}`,u0={thickness:{type:r,range:[80,1200],step:10,default:420,desc:`Base optical film thickness in nanometers`},variation:{type:r,range:[0,8],step:.1,default:3.2,desc:`Luminance-driven thickness and normal variation`},ior:{type:r,range:[1.01,2.5],step:.01,default:1.42,desc:`Film index of refraction`},lightAngle:{type:r,range:[0,360],step:1,default:135,desc:`Incident light direction`},intensity:{type:r,range:[0,1],step:.05,default:.8,desc:`Interference color strength`},roughness:{type:r,range:[0,1],step:.05,default:.12,desc:`Microscopic disorder that softens spectral bands`},driftSpeed:{type:r,rate:!0,range:[0,2],step:.05,default:.12,desc:`Slow film-thickness drift speed`},palette:{type:W,default:n,desc:`Optional output palette quantization`}},d0={thickness:u0.thickness.default,variation:u0.variation.default,ior:u0.ior.default,lightAngle:u0.lightAngle.default,intensity:u0.intensity.default,roughness:u0.roughness.default,driftSpeed:u0.driftSpeed.default,palette:{...u0.palette.default,options:{levels:256}}},f0=L({name:`Thin-Film Iridescence`,func:(e,t=d0)=>{let n=t,r=e.width,i=e.height,a=oe({source:e,width:r,height:i,key:`thinFilmIridescence`,fragmentShader:l0,uniformNames:[`u_thickness`,`u_variation`,`u_ior`,`u_lightAngle`,`u_intensity`,`u_roughness`,`u_time`],setUniforms:(e,r)=>{e.uniform1f(r.u_thickness,t.thickness),e.uniform1f(r.u_variation,t.variation),e.uniform1f(r.u_ior,t.ior),e.uniform1f(r.u_lightAngle,t.lightAngle),e.uniform1f(r.u_intensity,t.intensity),e.uniform1f(r.u_roughness,t.roughness),e.uniform1f(r.u_time,(n._frameIndex??0)*t.driftSpeed*.02)}});if(!a)return e;let o=K(t.palette);return U(`Thin-Film Iridescence`,`WebGL2`,`thickness=${t.thickness}nm${o?``:`+palettePass`}`),o?a:d(a,r,i,t.palette)??a},optionTypes:u0,options:d0,defaults:d0,description:`Simulate wavelength-dependent soap, oil, shell, and holographic-film interference`,temporal:!0,autoAnimate:!0,autoAnimateFps:24,requiresGL:!0}),p0=`#version 300 es
precision highp float;
in vec2 v_uv;out vec4 fragColor;uniform sampler2D u_source;uniform vec2 u_res;uniform float u_density;uniform float u_depth;
uniform float u_detail;uniform float u_scatter;uniform float u_lightAngle;uniform float u_steps;uniform float u_time;uniform vec3 u_background;
float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec2 halfSize(){return vec2(u_res.x,u_res.y)/max(u_res.y,u_res.x*0.6)*0.95;}
// The picture upright in the volume, thicker where it is brighter.
float sampleDensity(vec3 p,out vec3 color){vec2 at=p.xy/halfSize();vec3 src=texture(u_source,clamp(at*0.5+0.5,0.0,1.0)).rgb;color=src;
  float image=dot(src,vec3(0.2126,0.7152,0.0722));vec2 rim=1.0-smoothstep(0.8,1.0,abs(at));float thick=u_depth*(0.12+0.45*image);
  float volume=max(0.0,1.0-p.z*p.z/(thick*thick))*rim.x*rim.y;if(volume<=0.0)return 0.0;
  float n=noise(p*u_detail+vec3(0.0,u_time*0.3,u_time));return max(0.0,image+n*0.55-0.42)*volume*u_density;}
void main(){vec2 screen=v_uv*2.0-1.0;screen.x*=u_res.x/max(u_res.y,1.0);float orbit=sin(u_time*0.18)*0.9;vec3 ro=vec3(sin(orbit)*2.4,0.15,cos(orbit)*2.4);vec3 forward=normalize(-ro);vec3 right=normalize(cross(forward,vec3(0,1,0)));vec3 up=cross(right,forward);
  vec3 rd=normalize(forward+right*screen.x*0.65+up*screen.y*0.65);rd+=vec3(lessThan(abs(rd),vec3(1e-5)))*1e-5;vec3 accum=vec3(0.0);float alpha=0.0;float count=clamp(u_steps,24.0,96.0);float a=radians(u_lightAngle);vec3 light=normalize(vec3(cos(a),0.65,sin(a)));
  // Only the box around the volume, starting at a random part of a step against bands.
  vec3 box=vec3(halfSize(),u_depth*0.57);vec3 t0=(-box-ro)/rd,t1=(box-ro)/rd;vec3 near=min(t0,t1),far=max(t0,t1);float start=max(max(near.x,near.y),max(near.z,0.0));float span=max(0.0,min(far.x,min(far.y,far.z))-start);
  float stepSize=span/count;float offset=hash(vec3(floor(v_uv*u_res),1.0));
  if(span>0.0)for(int i=0;i<96;i++){if(float(i)>=count||alpha>0.985)break;vec3 p=ro+rd*(start+(float(i)+offset)*stepSize);vec3 material;float d=sampleDensity(p,material);if(d<=0.001)continue;
    vec3 lc;float shadow=sampleDensity(p+light*0.16,lc)+sampleDensity(p+light*0.32,lc);float lighting=0.22+u_scatter*exp(-shadow*0.8);float stepAlpha=1.0-exp(-d*stepSize*3.0);accum+=(1.0-alpha)*material*lighting*stepAlpha;alpha+=(1.0-alpha)*stepAlpha;}
  vec3 bg=u_background/255.0;fragColor=vec4(clamp(accum+bg*(1.0-alpha),0.0,1.0),1.0);}`,m0={density:{type:r,range:[.1,8],step:.1,default:2.8,desc:`Optical density of the source-shaped cloud`},depth:{type:r,range:[.5,2],step:.05,default:1.1,desc:`Depth of the sculpted volume, which is thickest where the picture is bright`},detail:{type:r,range:[.5,12],step:.25,default:4,desc:`Scale of internal turbulent cloud detail`},scatter:{type:r,range:[0,3],step:.05,default:1.15,desc:`Light scattering through low-density regions`},lightAngle:{type:r,range:[0,360],step:1,default:45,desc:`Direction of the volumetric light`},steps:{type:r,range:[24,96],step:8,default:64,desc:`Volume-integration sample count`},speed:{type:r,rate:!0,range:[0,2],step:.05,default:.35,desc:`Camera orbit and cloud-evolution speed`},background:{type:A,default:[9,12,28],desc:`Color behind the cloud sculpture`},palette:{type:W,default:n,desc:`Optional output palette quantization`}},h0={density:m0.density.default,depth:m0.depth.default,detail:m0.detail.default,scatter:m0.scatter.default,lightAngle:m0.lightAngle.default,steps:m0.steps.default,speed:m0.speed.default,background:m0.background.default,palette:{...m0.palette.default,options:{levels:256}}},g0=L({name:`Volumetric Cloud Sculpture`,func:(e,t=h0)=>{let n=t,r=e.width,i=e.height,a=oe({source:e,width:r,height:i,key:`volumetricCloudSculpture`,fragmentShader:p0,smooth:!0,uniformNames:[`u_density`,`u_depth`,`u_detail`,`u_scatter`,`u_lightAngle`,`u_steps`,`u_time`,`u_background`],setUniforms:(e,r)=>{e.uniform1f(r.u_density,t.density),e.uniform1f(r.u_depth,t.depth),e.uniform1f(r.u_detail,t.detail),e.uniform1f(r.u_scatter,t.scatter),e.uniform1f(r.u_lightAngle,t.lightAngle),e.uniform1f(r.u_steps,t.steps),e.uniform1f(r.u_time,(n._frameIndex??0)*t.speed*.025),e.uniform3f(r.u_background,t.background[0],t.background[1],t.background[2])}});if(!a)return e;let o=K(t.palette);return U(`Volumetric Cloud Sculpture`,`WebGL2`,`${t.steps} steps${o?``:`+palettePass`}`),o?a:d(a,r,i,t.palette)??a},optionTypes:m0,options:h0,defaults:h0,description:`Integrate source luminance and color into an animated three-dimensional cloud statue`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0}),_0=ce({name:`Toy Bricks`,description:`Build the picture from plastic bricks with round studs`,shader:`
vec3 shade(vec2 p) {
  vec2 cell = floor(p / u_size), q = fract(p / u_size) - 0.5;
  vec3 c = area((cell + 0.5) * u_size, u_size);
  c = 0.06 + 0.88 * floor(c * (u_colors - 0.001)) / (u_colors - 1.0);
  // Bricks are two studs wide and staggered, so only some sides have a gap.
  float brick = mod(cell.x + mod(cell.y, 2.0), 2.0);
  float side = brick < 0.5 ? q.x + 0.5 : 0.5 - q.x;
  float gap = min(side, 0.5 - abs(q.y));
  c *= mix(0.6, 1.0, smoothstep(0.0, 0.07, gap));
  float r = length(q);
  float shadow = 1.0 - smoothstep(0.28, 0.38, length(q - vec2(0.07, 0.08)));
  c *= 1.0 - 0.35 * shadow * smoothstep(0.29, 0.33, r);
  float rim = smoothstep(0.2, 0.27, r) * (1.0 - smoothstep(0.29, 0.34, r));
  float light = dot(q / max(r, 0.001), vec2(-0.7071));
  c *= 1.0 + rim * light * 0.45 + 0.06 * step(r, 0.3);
  return c + u_gloss * rim * pow(max(light, 0.0), 6.0) * 0.6;
}`,optionTypes:{size:{type:r,range:[6,48],step:1,default:14,desc:`Width of a stud in pixels`},colors:{type:r,range:[2,12],step:1,default:5,desc:`Shades per color channel, as bricks come in few colors`},gloss:{type:r,range:[0,1],step:.05,default:.5,desc:`Shine on the studs`}}}),{optionTypes:ev,defaults:tv}=_0,nv=L(_0),rv=ce({name:`Woven Cloth`,description:`Weave the picture from crossing threads`,shader:`
vec3 shade(vec2 p) {
  vec2 cell = floor(p / u_size), q = fract(p / u_size) - 0.5;
  float over = u_weave < 0.5 ? mod(cell.x + cell.y, 2.0)
    : u_weave < 1.5 ? step(2.0, mod(cell.x + cell.y, 4.0))
    : step(1.0, mod(cell.x * 2.0 + cell.y, 5.0));
  // The upper thread shows the color of its own place along the cloth.
  vec2 r = over > 0.5 ? q : q.yx;
  vec3 c = area((cell + 0.5) * u_size, u_size * 1.5);
  float thread = hash(over > 0.5 ? vec2(cell.x, 3.0) : vec2(9.0, cell.y));
  c *= 1.0 + (over > 0.5 ? 0.35 : -0.45) * u_contrast + (thread - 0.5) * 0.18;
  float body = sqrt(max(1.0 - 4.0 * r.x * r.x, 0.0)) * (0.7 + 0.3 * cos(r.y * PI));
  float twist = 1.0 + 0.08 * sin((r.x + r.y * 2.0) * PI * 4.0);
  return c * mix(1.0, 0.35 + 0.85 * body, u_depth) * twist;
}`,optionTypes:{size:{type:r,range:[2,24],step:1,default:5,desc:`Thickness of a thread in pixels`},weave:{type:e,default:`TWILL`,desc:`How the threads cross`,options:[{name:`Plain`,value:`PLAIN`,desc:`Over one, under one`},{name:`Twill`,value:`TWILL`,desc:`Diagonal ribs, as in denim`},{name:`Satin`,value:`SATIN`,desc:`Mostly one thread on top, for a smooth face`}]},contrast:{type:r,range:[0,1],step:.05,default:.35,desc:`Difference between the two directions of thread`},depth:{type:r,range:[0,1],step:.05,default:.6,desc:`How round the threads look`}}}),{optionTypes:iv,defaults:av}=rv,ov=L(rv),sv=ce({name:`Truchet Tiles`,description:`Draw the picture with quarter-circle tiles that join into loops`,shader:`
vec3 shade(vec2 p) {
  vec2 cell = floor(p / u_size), q = fract(p / u_size);
  float turned = step(0.5, hash(cell + u_seed * 13.7));
  if (u_guide > 0.5) {
    vec2 m = (cell + 0.5) * u_size;
    float s = u_size;
    float dx = lum(area(m + vec2(s, 0), s)) - lum(area(m - vec2(s, 0), s));
    float dy = lum(area(m + vec2(0, s), s)) - lum(area(m - vec2(0, s), s));
    if (abs(dx * dy) > 0.0008) turned = step(0.0, dx * dy);
  }
  if (turned > 0.5) q.x = 1.0 - q.x;
  float d = min(abs(length(q) - 0.5), abs(length(q - 1.0) - 0.5)) * u_size;
  float dark = 1.0 - lum(area(p, u_size * 0.4));
  return mix(u_paper, u_ink, inside(d - 0.2 - dark * dark * u_size * 0.34 * u_weight));
}`,optionTypes:{size:{type:r,range:[6,60],step:1,default:16,desc:`Size of a tile in pixels`},weight:{type:r,range:[.2,1.4],step:.05,default:1,desc:`Thickness of the lines in the dark parts`},guide:{type:G,default:!1,label:`Follow shapes`,desc:`Turn the tiles to follow the shapes in the picture`},seed:{type:r,range:[0,99],step:1,default:7,desc:`Another arrangement of the tiles`},ink:{type:A,default:[22,30,60],desc:`Color of the lines`},paper:{type:A,default:[246,240,226],desc:`Color of the background`}}}),{optionTypes:cv,defaults:lv}=sv,uv=L(sv),dv=ce({name:`Technicolor`,description:`Three black and white strips printed over each other in cyan, magenta and yellow dye`,shader:`
/** What one of the three negatives sees, through its filter. */
float record(vec2 p, vec3 through) {
  vec3 c = pow(src(p), vec3(2.2));
  return clamp(dot(c, through), 0.0, 1.0);
}
vec3 shade(vec2 p) {
  vec2 weave = vec2(noise(vec2(u_time * 6.0, 1.0)), noise(vec2(u_time * 6.0, 9.0))) - 0.5;
  vec2 off = u_shift * vec2(0.8, 0.45) + weave * u_shift * 0.6;
  // The strips are sharper in their color than the eye is.
  float red = record(p + off, vec3(1.18, -0.12, -0.06));
  float green = record(p, vec3(-0.12, 1.2, -0.08));
  float blue = record(p - off, vec3(-0.05, -0.12, 1.17));
  float key = record(p, vec3(0.3, 0.6, 0.1));
  vec3 density = -log(max(vec3(red, green, blue), 0.004)) / 2.3026;
  density = pow(density, vec3(1.0 + 0.25 * u_contrast)) * (0.85 + 0.35 * u_contrast);
  density += (vec3(fbm(p * 0.9 + u_time * 91.0), fbm(p * 0.9 + 50.0 + u_time * 77.0),
                   fbm(p * 0.9 + 90.0 + u_time * 63.0)) - 0.5) * u_grain * 0.22;
  density = max(density, 0.0);
  // Dyes are not pure: each takes a little of the light that is meant for the others.
  vec3 stop = density.r * vec3(1.0, 0.16, 0.05) + density.g * vec3(0.08, 1.0, 0.18)
            + density.b * vec3(0.02, 0.07, 1.0);
  stop = mix(vec3(dot(stop, vec3(0.33))), stop, 0.9 + 0.55 * u_dye);
  stop += u_key * 0.35 * smoothstep(0.35, 0.0, key);
  vec3 c = pow(vec3(10.0), -max(stop, 0.0));
  return pow(c * vec3(1.0, 0.975, 0.93), vec3(1.0 / 2.2));
}`,animated:!0,optionTypes:{dye:{type:r,range:[0,1],step:.05,default:.6,desc:`How rich the dyes are`},contrast:{type:r,range:[0,1],step:.05,default:.4,desc:`Contrast of the print`},shift:{type:r,range:[0,8],step:.25,default:1,label:`Misregistration`,desc:`How far the three strips are apart, in pixels`},key:{type:r,range:[0,1],step:.05,default:.5,label:`Gray print`,desc:`Black and white print under the dyes, which deepens the shadows`},grain:{type:r,range:[0,1],step:.05,default:.35,desc:`Grain of the strips`},speed:{type:r,range:[0,3],step:.1,default:1,desc:`Speed of the grain and the weave`,rate:!0}}}),{optionTypes:fv,defaults:pv}=dv,mv=L(dv),hv=ce({name:`Volumetric Clouds`,description:`A sky of drifting clouds with depth, lit by a sun you can move`,shader:`
float noise3(vec3 p) {
  // Two slices of flat noise, blended.
  float z = floor(p.z), f = p.z - z;
  f = f * f * (3.0 - 2.0 * f);
  return mix(noise(p.xy + z * vec2(37.0, 17.0)), noise(p.xy + (z + 1.0) * vec2(37.0, 17.0)), f);
}
float cloudAt(vec3 q, bool fine) {
  float h = q.y - 1.0;
  if (h < 0.0 || h > 1.0) return 0.0;
  vec3 w = vec3(q.x, q.z, q.y * 1.3) * 1.7 / u_size + vec3(u_time * 0.2, u_time * 0.08, 0.0);
  float d = noise3(w * 0.8) * 0.5 + noise3(w * 1.9 + 5.0) * 0.28;
  if (fine) d += noise3(w * 4.3 + vec3(0.0, 0.0, u_time * 0.06)) * 0.17 + noise3(w * 9.7) * 0.09;
  else d += 0.13;
  // Flat below, billowing above.
  float shape_ = smoothstep(0.0, 0.12, h) * (1.0 - smoothstep(0.35, 1.0, h));
  return clamp((d - (1.0 - u_cover * 0.75) + 0.22 * shape_ - 0.05) * 6.0, 0.0, 1.0) * shape_;
}
float skyAt(vec2 p) {
  float up = 1.0 - smoothstep(u_horizon - 0.12, u_horizon + 0.02, p.y / u_res.y);
  if (u_where < 0.5) return 1.0;
  if (u_where < 1.5) return up;
  // Sky is smooth, and bright or blue.
  float s = max(3.0, u_res.y * 0.012), rough = 0.0;
  vec3 c = area(p, s);
  for (int i = 0; i < 6; i++) {
    float a = float(i) * 1.0472;
    rough += abs(lum(src(p + vec2(cos(a), sin(a)) * s)) - lum(c));
  }
  float blue = c.b - c.r;
  float likely = smoothstep(0.35, 0.65, lum(c) + max(blue, 0.0) * 1.5) * (1.0 - smoothstep(0.12, 0.4, rough));
  return up * likely * smoothstep(-0.18, -0.02, blue);
}
vec3 shade(vec2 p) {
  vec3 back = src(p);
  float sky = skyAt(p) * (1.0 - u_behind * smoothstep(0.4, 0.7, nearAt(p)));
  if (sky < 0.01) return back;
  // Everywhere, there is no ground.
  float line = u_where < 0.5 ? max(u_horizon, 1.05) : max(u_horizon, 0.05);
  float aspect = u_res.x / u_res.y;
  vec2 v = vec2((p.x / u_res.x - 0.5) * aspect, line - p.y / u_res.y);
  vec3 ray = normalize(vec3(v.x, max(v.y, 0.0) * 0.6 + 0.06, 0.95));
  vec2 s = vec2((u_lightX - 0.5) * aspect, line - u_lightY);
  vec3 sun = normalize(vec3(s.x, max(s.y, 0.02) * 0.6 + 0.06, 0.95));
  // Light comes from the sun, and always a little from above.
  vec3 toward = normalize(sun + vec3(0.0, 0.6, 0.0));
  float from = 1.0 / ray.y, till = min(2.0 / ray.y, from + 9.0);
  float len = (till - from) / 40.0;
  float at = from + len * fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
  float facing = dot(ray, sun);
  // Edges in front of the sun shine.
  float phase = 0.86 + 0.5 * pow(max(facing, 0.0), 24.0) + 0.12 * pow(max(facing, 0.0), 4.0);
  vec3 sum = vec3(0.0);
  float clear_ = 1.0, reach = 0.0, all_ = 0.0;
  vec3 shadow = u_shadow;
  for (int i = 0; i < 40; i++) {
    vec3 q = ray * at;
    float d = cloudAt(q, true);
    if (d > 0.01) {
      float thick = 0.0;
      for (int j = 0; j < 2; j++) thick += 1.5 * cloudAt(q + toward * (0.1 + 0.15 * float(j)), false);
      float light = exp(-thick * 1.1) * 0.75 + exp(-thick * 0.3) * 0.35;
      vec3 one = mix(shadow * (0.55 + 0.6 * clamp(q.y - 1.0, 0.0, 1.0)), u_lightColor * phase, clamp(light, 0.0, 1.0));
      float stop_ = 1.0 - exp(-d * min(len, 0.35) * u_density * 20.0);
      sum += one * stop_ * clear_;
      reach += at * stop_ * clear_; all_ += stop_ * clear_;
      clear_ *= 1.0 - stop_;
      if (clear_ < 0.02) break;
    }
    at += len;
  }
  float cloud = 1.0 - clear_;
  // Far clouds sink into the air at the horizon.
  float air = exp(-max(reach / max(all_, 0.001) - 3.0, 0.0) * 0.14);
  back += u_lightColor * (pow(max(facing, 0.0), 1800.0) * 1.2 + pow(max(facing, 0.0), 60.0) * 0.14) * sky;
  vec3 c = back * clear_ + mix(area(vec2(p.x, line * u_res.y), 30.0) * cloud, sum, air);
  return mix(back, c, sky * mix(0.35, 1.0, air));
}`,animated:!0,shape:!0,optionTypes:{where:{type:e,default:`TOP`,options:[{name:`Everywhere`,value:`ALL`},{name:`Above the horizon`,value:`TOP`,desc:`In front of all that is over the horizon`},{name:`In the sky`,value:`SKY`,desc:`Only where the picture looks like sky: smooth, and bright or blue`}],desc:`Where the clouds are`},cover:{type:r,range:[0,1],step:.01,default:.45,desc:`How much of the sky is covered`},density:{type:r,range:[.1,2],step:.05,default:1,desc:`How thick the clouds are`},size:{type:r,range:[.3,4],step:.05,default:1,desc:`Size of the clouds`},behind:{type:r,range:[0,1],step:.05,default:.8,desc:`Keeps the clouds behind what is near`},horizon:{type:r,range:[.05,1.2],step:.01,default:.6,desc:`Where the sky ends, from the top to the bottom`},lightX:{type:r,range:[0,1],step:.01,default:.7,label:`Sun across`,desc:`Where the sun is across`},lightY:{type:r,range:[0,1],step:.01,default:.2,label:`Sun down`,desc:`Where the sun is down`},lightColor:{type:A,default:[255,244,226],label:`Sunlight`,desc:`Color of the sunlight`},shadow:{type:A,default:[128,144,172],desc:`Color of the clouds where no sun gets through`},speed:{type:r,range:[0,3],step:.1,default:1,desc:`How fast the clouds drift`,rate:!0},surface:{...t,default:C.SHAPE}}}),{optionTypes:gv,defaults:_v}=hv,ey=L(hv),ty=ce({name:`Thunderstorm`,description:`Darkens the picture under storm clouds, with rain and lightning that lights it`,shader:`
/** The brightness of a stroke: a leader, then flickers that fade. */
float strokeAt(float age) {
  if (age < 0.0) return 0.0;
  return exp(-age * 5.0) * (0.72 + 0.28 * sin(age * 34.0)) + 0.6 * exp(-abs(age - 0.28) * 16.0);
}
float pathAt(float y, float seed) {
  return (noise(vec2(y * 3.0, seed)) - 0.5) * 0.3 + (noise(vec2(y * 11.0, seed + 5.0)) - 0.5) * 0.11
    + (noise(vec2(y * 37.0, seed + 9.0)) - 0.5) * 0.035 + (noise(vec2(y * 110.0, seed + 13.0)) - 0.5) * 0.012;
}
float line_(float d, float width) { return exp(-d * d / (width * width)) + 0.22 * width / (d + width) * exp(-d * 9.0); }
vec3 shade(vec2 p) {
  vec2 q = vec2(p.x / u_res.y, p.y / u_res.y);
  float aspect = u_res.x / u_res.y;
  // Flashes must stay below three a second at 60 frames a second, so a faster storm does not
  // bring them closer together, and the light on the picture only fades.
  float wait = 3.6 / max(u_strikes, 0.01), strikeTime = u_time / max(u_speed, 1.0);
  float flash = 0.0, bolt = 0.0;
  if (u_strikes > 0.0) {
    float turn_ = strikeTime / wait + 0.92, id = floor(turn_);
    float seed = id * 7.3 + u_seed * 3.7;
    float age = (fract(turn_) - 0.3 * hash(vec2(seed, 1.0))) * wait;
    // Some strike far away.
    bool away = hash(vec2(seed, 8.0)) < 0.35;
    float power = away ? 0.55 : 1.0, on = strokeAt(age) * power;
    float x0 = (0.12 + 0.76 * hash(vec2(seed, 2.0))) * aspect, foot = away ? u_ground * 0.6 : u_ground;
    float width = 0.0022 * (away ? 0.7 : 1.0);
    float x = x0 + pathAt(q.y, seed) - pathAt(0.0, seed);
    float one = line_(abs(q.x - x), width) * (1.0 - smoothstep(foot - 0.01, foot, q.y));
    for (int j = 0; j < 4; j++) {
      // Forks leave the trunk and die out.
      float s = seed + 3.0 + float(j) * 5.0, y0 = foot * (0.12 + 0.7 * hash(vec2(s, 3.0))), reach = 0.12 + 0.22 * hash(vec2(s, 4.0));
      float along = q.y - y0;
      if (along < 0.0 || along > reach) continue;
      float side = hash(vec2(s, 5.0)) < 0.5 ? -1.0 : 1.0;
      float fx = x0 + pathAt(y0, seed) - pathAt(0.0, seed) + side * along * (0.5 + 0.7 * hash(vec2(s, 6.0))) + pathAt(q.y, s) - pathAt(y0, s);
      one += line_(abs(q.x - fx), width * 0.6) * 0.6 * (1.0 - along / reach);
    }
    bolt += one * on;
    flash = (age < 0.0 ? 0.0 : exp(-age * 5.0)) * power * (0.55 + 0.45 * exp(-abs(q.x - x0) * 1.6));
  }
  flash *= u_flash;
  vec3 c = src(p);
  float gray = lum(c);
  vec3 night = mix(vec3(gray), c, 0.55) * vec3(0.62, 0.74, 0.95);
  c = mix(c, night * 0.45, u_dark);
  c *= 1.0 + flash * vec3(1.5, 1.7, 2.1);
  // The belly of the clouds, lit from inside by each stroke.
  vec2 w = vec2(q.x * 1.7 + u_time * 0.1, q.y * 3.6);
  float belly = fbm(w + fbm(w * 1.6 + u_time * 0.06) * 0.9);
  float cover = (1.0 - smoothstep(0.02, 0.55, q.y + (belly - 0.5) * 0.4)) * u_clouds;
  vec3 cloud = mix(vec3(0.07, 0.085, 0.11), vec3(0.34, 0.38, 0.44), belly * belly * 1.4) * (1.0 + flash * 3.2 * belly);
  c = mix(c, cloud, cover);
  c += bolt * vec3(0.78, 0.86, 1.15) * (1.0 - cover * 0.75);
  for (int i = 0; i < 4; i++) {
    float k = float(i), wide = 0.011 + 0.008 * k, tall = 0.16 + 0.12 * k;
    vec2 r = vec2(q.x - q.y * u_wind * 0.45, q.y);
    float column = floor(r.x / wide);
    float fall = r.y / tall - u_time * (3.0 + 0.7 * k) + hash(vec2(column, k)) * 9.0;
    float on = step(hash(vec2(column, floor(fall) + k * 17.0)), u_rain * 0.5);
    float true_ = (0.45 + 0.28 * k) * u_res.y / 480.0, width = max(0.5, true_);
    float drop = min(1.0, true_ / width) * exp(-pow((fract(r.x / wide) - 0.5) * wide * u_res.y / width, 2.0)) * smoothstep(0.0, 0.5, fract(fall)) * (1.0 - smoothstep(0.55, 0.6, fract(fall)));
    c += drop * on * (0.10 + 0.05 * k) * (vec3(0.6, 0.68, 0.78) + flash);
  }
  return c;
}`,animated:!0,optionTypes:{rain:{type:r,range:[0,1],step:.05,default:.6,desc:`How hard it rains`},wind:{type:r,range:[-1.5,1.5],step:.05,default:.35,desc:`How far the wind blows the rain to the side`},strikes:{type:r,range:[0,3],step:.1,default:1,label:`Lightning`,desc:`How often lightning strikes. 0 for none`},flash:{type:r,range:[0,1.5],step:.05,default:.7,desc:`How strongly lightning lights the picture. Lower it if flashes disturb you`},ground:{type:r,range:[.2,1],step:.01,default:.8,label:`Lightning reach`,desc:`How far down the lightning reaches`},clouds:{type:r,range:[0,1],step:.05,default:.85,desc:`Storm clouds at the top`},dark:{type:r,range:[0,1],step:.05,default:.75,label:`Darkness`,desc:`How dark the storm makes it`},seed:{type:r,range:[0,99],step:1,default:3,desc:`Other strokes of lightning`},speed:{type:r,range:[0,3],step:.1,default:1,desc:`How fast the storm goes`,rate:!0}}}),{optionTypes:ny,defaults:ry}=ty,iy=L(ty),ay=ce({name:`Underwater`,description:`Sinks the picture into the sea, with sunbeams, dancing light and bubbles`,shader:`
/** The net of light that waves throw on the ground. */
float netAt(vec2 w, float t) {
  float sum = 0.0;
  for (int i = 0; i < 2; i++) {
    vec2 q = w * (1.0 + 0.7 * float(i)) + float(i) * 5.0;
    q += (vec2(noise(q * 0.9 + t * 0.5), noise(q * 0.9 + 20.0 - t * 0.4)) - 0.5) * 1.5;
    vec2 id = floor(q), f = fract(q);
    float a = 8.0, b = 8.0;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 o = vec2(x, y), h = hash2(id + o);
      float d = length(o + 0.5 + 0.38 * sin(t * 0.9 + 6.283 * h) - f);
      if (d < a) { b = a; a = d; } else b = min(b, d);
    }
    sum += pow(1.0 - clamp((b - a) * 1.15, 0.0, 1.0), 7.0);
  }
  return sum;
}
vec3 shade(vec2 p) {
  float t = u_time;
  vec2 q = p / u_res.y;
  vec2 sway = vec2(sin(q.y * 9.0 + t * 1.3) + 0.6 * sin(q.y * 21.0 - t * 1.9), cos(q.x * 8.0 + t * 1.1)) * 0.0035 * u_sway * u_res.y;
  p += sway;
  float far = 1.0 - nearAt(p), down = p.y / u_res.y;
  vec3 c = src(p);
  // Light gets lost on the way: red first.
  float way = u_depth * (0.35 + 1.3 * far);
  vec3 lost = 1.0 - u_water;
  c *= exp(-lost * way * 1.0);
  vec3 n = normalAt(p, u_res.y * 0.012, 1.3);
  float top = clamp(0.55 - n.y * 0.8, 0.0, 1.2);
  vec2 ground = vec2(q.x, q.y * 1.5 + far * 0.8) * 7.0 / (0.6 + 0.8 * (1.0 - far)) / 1.1;
  c *= 1.0 + netAt(ground, t) * top * u_light * 1.5 * (1.0 - 0.5 * far);
  vec3 water = u_water * mix(1.05, 0.28, smoothstep(0.0, 1.1, down));
  c = mix(c, water, 1.0 - exp(-way * 0.42));
  vec2 sun = vec2((u_lightX) * u_res.x / u_res.y, -0.35);
  vec2 to = q - sun;
  float angle = atan(to.x, to.y);
  float beams = noise(vec2(angle * 13.0 + t * 0.15, t * 0.22)) * noise(vec2(angle * 31.0 - t * 0.2, 4.0 + t * 0.3));
  beams = smoothstep(0.1, 0.9, beams) * exp(-length(to) * 1.2) * 1.7;
  c += (u_water * 0.7 + vec3(0.25, 0.32, 0.3)) * beams * u_rays * (0.45 + 0.55 * far);
  for (int i = 0; i < 3; i++) {
    float k = float(i), cell = 0.09 + 0.07 * k;
    vec2 w = q / cell + vec2(sin(q.y * 14.0 + t * 2.0 + k) * 0.12, t * (0.75 - 0.12 * k)) + k * 9.0, id = floor(w);
    vec2 at = fract(w) - 0.25 - 0.5 * hash2(id);
    float r = 0.05 + 0.13 * pow(hash(id + 2.0), 2.0), d = length(at);
    float on = step(hash(id + 8.0), u_bubbles * 0.5), px = 1.0 / (cell * u_res.y);
    float inner = 1.0 - smoothstep(r - px, r + px, d);
    float ring = inner * smoothstep(r * 0.55, r, d);
    float shine = inner * (1.0 - smoothstep(0.0, r * 0.35 + px, length(at + r * vec2(0.4, 0.45))));
    c = mix(c, c * 1.08 + u_water * 0.12, inner * on) + (ring * 0.32 + shine * 0.75) * on * vec3(0.8, 0.97, 1.0);
  }
  return c;
}`,animated:!0,shape:!0,optionTypes:{depth:{type:r,range:[0,3],step:.05,default:1,desc:`How deep it is, and how much the water hides`},water:{type:A,default:[24,128,150],desc:`Color of the water`},light:{type:r,range:[0,2],step:.05,default:.8,label:`Dancing light`,desc:`The net of light that the waves throw on things`},rays:{type:r,range:[0,2],step:.05,default:.8,label:`Sunbeams`,desc:`Sunbeams from above`},lightX:{type:r,range:[0,1],step:.01,default:.35,label:`Sun across`,desc:`Where the sunbeams come from across`},bubbles:{type:r,range:[0,1],step:.05,default:.3,desc:`How many bubbles rise`},sway:{type:r,range:[0,3],step:.05,default:1,desc:`How much the water bends the picture`},speed:{type:r,range:[0,3],step:.1,default:1,desc:`How fast the water moves`,rate:!0},surface:{...t,default:C.SHAPE}}}),{optionTypes:oy,defaults:sy}=ay,cy=L(ay),ly=`${ie}
/** Each block prints one pigment, flat. These are the ones of Hokusai's and Hiroshige's time. */
const vec3 INKS[12] = vec3[12](
  vec3(0.945, 0.895, 0.77), vec3(0.075, 0.15, 0.3), vec3(0.16, 0.33, 0.53), vec3(0.47, 0.63, 0.7),
  vec3(0.75, 0.83, 0.79), vec3(0.76, 0.25, 0.17), vec3(0.9, 0.56, 0.42), vec3(0.88, 0.68, 0.32),
  vec3(0.27, 0.41, 0.3), vec3(0.6, 0.68, 0.42), vec3(0.45, 0.27, 0.2), vec3(0.86, 0.8, 0.68));
vec3 shade(vec2 p) {
  float s = u_size;
  // Carved curves are smooth.
  vec2 shake = (vec2(noise(p / (s * 2.2)), noise(p / (s * 2.2) + 31.0)) - 0.5) * s * 0.7;
  vec3 c = calm(p + shake, s) * 0.5 + calm(p + shake + s * 0.35, s * 0.8) * 0.5;
  float l = lum(c);
  // Clear tones: paper for the light and dark blue for the shade.
  float lit = floor(clamp(l * 1.12, 0.0, 0.999) * u_blocks + 0.5) / u_blocks;
  vec3 want = clamp(vec3(lit) + (c - l) * 1.35, 0.0, 1.0);
  vec3 best = INKS[0];
  float least = 1e9;
  for (int i = 0; i < 12; i++) {
    vec3 d = want - INKS[i];
    float light = lum(d);
    vec3 tint = d - light;
    float far = light * light * 1.6 + dot(tint, tint) * 1.5;
    if (far < least) { least = far; best = INKS[i]; }
  }
  high = l;
  return best;
}`,uy=`${se}
vec3 finish(vec2 p) {
  vec3 paper = vec3(0.945, 0.895, 0.77);
  // Each color comes from its own block, which never lies quite the same.
  vec3 c = vec3(0.0);
  for (int i = 0; i < 5; i++) c += painted(p + vec2(0.7, -0.4) + (i == 0 ? vec2(0.0) : vec2(cos(float(i) * 1.5708), sin(float(i) * 1.5708)) * 0.6)).rgb * 0.2;
  // The printer wipes the block, so that a dark band fades down from the top.
  float wave = (noise(vec2(p.x / u_res.x * 3.0, 3.0)) - 0.5) * 0.03;
  float top = smoothstep(0.26, 0.0, p.y / u_res.y + wave);
  float open = smoothstep(0.35, 0.75, lum(c));
  c = mix(c, vec3(0.1, 0.24, 0.45), top * top * u_sky * (0.35 + 0.6 * open));
  // Wood grain shows where the ink lies thin.
  vec2 g = vec2(p.x * 0.005, p.y * 0.045);
  float rings = fbm(g + 4.0) * 9.0 + p.y * 0.12;
  float grain = smoothstep(0.25, 0.95, abs(fract(rings) * 2.0 - 1.0)) * 0.6 + noise(vec2(p.x * 0.02, p.y * 0.9)) * 0.4;
  float baren = fbm(p / 60.0 + 12.0);
  float filled = smoothstep(0.02, 0.25, distance(c, paper));
  c = mix(c, paper, filled * u_grain * (0.3 * grain + 0.25 * smoothstep(0.45, 0.75, baren)));
  // The key block: lines that swell and taper like those of a brush.
  if (u_line > 0.01) {
    float swell = noise(p / 34.0 + 5.0);
    vec2 loose = (vec2(noise(p / 15.0), noise(p / 15.0 + 9.0)) - 0.5) * 1.2;
    float edge = inkLine(p + loose, u_line * mix(0.4, 1.15, swell), 3.0);
    float line = smoothstep(0.05, 0.085, edge);
    c = mix(c, vec3(0.06, 0.09, 0.17), line * (0.96 - 0.12 * u_grain * grain));
  }
  // The paper is pressed into the block and keeps its fibers.
  return c * (0.955 + 0.05 * noise(p * vec2(0.6, 0.15)) + 0.035 * noise(p * 0.9));
}`,dy=ce({name:`Ukiyo-e`,description:`A Japanese woodblock print: flat old pigments, a brushed key line, wood grain and a graded sky`,shader:ly,flow:!0,finish:uy,optionTypes:{size:{type:r,range:[2,24],step:1,default:8,label:`Simplify`,desc:`Size of the smallest area of color in pixels`},blocks:{type:r,range:[2,8],step:1,default:5,label:`Tones`,desc:`Steps of light and dark`},line:{type:r,range:[0,4],step:.25,default:1.25,label:`Key line`,desc:`Width of the dark lines in pixels`},sky:{type:r,range:[0,1],step:.05,default:.6,label:`Graded sky`,desc:`How dark the color fades in from the top`},grain:{type:r,range:[0,1],step:.05,default:.5,label:`Wood grain`,desc:`How much the grain of the block shows`}}}),{optionTypes:fy,defaults:py}=dy,my=L(dy),hy=`${ie}
vec3 shade(vec2 p) {
  float s = u_size;
  // The brush does not keep to the lines.
  vec2 shake = (vec2(fbm(p / (s * 3.0)), fbm(p / (s * 3.0) + 31.0)) - 0.5) * s * 2.2 * u_loose;
  vec3 c = calm(p + shake, s);
  float l = lum(c);
  // Washes lie over each other in steps with soft shoulders.
  float bands = 5.0, at = l * bands + (fbm(p / (s * 6.0) + 9.0) - 0.5) * 0.9;
  float stepped = (floor(at) + smoothstep(0.35, 0.65, fract(at))) / bands;
  c *= mix(1.0, clamp(stepped / max(l, 0.02), 0.6, 1.5), 0.6);
  c = mix(vec3(lum(c)), c, 1.35);
  high = stepped;
  return c;
}`,gy=ce({name:`Watercolor`,description:`Washes of thin paint that dry darker at the edge, bloom, and settle in the paper`,shader:hy,finish:`
vec3 finish(vec2 p) {
  float s = u_size;
  vec3 paper = vec3(0.985, 0.975, 0.95);
  float tooth = 0.6 * noise(p * 0.45) + 0.4 * noise(p * 0.9 + 9.0);
  vec4 own = painted(p);
  vec3 around = vec3(0.0);
  float level = 0.0;
  for (int k = 0; k < 8; k++) {
    float a = float(k) * PI / 4.0;
    vec4 n = painted(p + vec2(cos(a), sin(a)) * s * 0.45);
    around += n.rgb; level += n.a;
  }
  around /= 8.0; level /= 8.0;
  // Paint gathers on the dark side of an edge, right where the wash ended.
  float rim = clamp((lum(around) - lum(own.rgb)) * 5.0 + (level - own.a) * 2.0, 0.0, 1.0);
  float bloom = fbm(p / (s * 11.0) + 3.0) + 0.25 * (fbm(p / (s * 2.0)) - 0.5);
  float ring = smoothstep(0.05, 0.0, abs(bloom - 0.54)) * u_water;
  float thin = mix(1.0, 0.35 + 1.15 * fbm(p / (s * 7.0) + 17.0), u_water);
  vec3 ink = -log(clamp(own.rgb, 0.02, 1.0));
  // The lightest parts are bare paper.
  float bare = smoothstep(0.7, 0.86, lum(own.rgb) + (tooth - 0.5) * 0.12);
  ink *= thin * (1.0 - 0.32 * u_water) * (1.0 - bare) * (1.0 + rim * 1.5 * u_edge) * (1.0 + 0.5 * ring) * (1.0 - 0.3 * u_water * smoothstep(0.56, 0.7, bloom));
  ink *= 1.0 + (0.5 - tooth) * 1.1 * u_grain * smoothstep(0.05, 0.6, ink.r + ink.g + ink.b);
  return paper * (0.97 + 0.045 * tooth) * exp(-ink);
}`,optionTypes:{size:{type:r,range:[2,24],step:1,default:8,label:`Brush size`,desc:`Size of the smallest wash in pixels`},water:{type:r,range:[0,1],step:.05,default:.5,desc:`How far the paint is thinned and runs into blooms`},edge:{type:r,range:[0,1],step:.05,default:.6,label:`Dried edges`,desc:`How dark a wash dries at its edge`},grain:{type:r,range:[0,1],step:.05,default:.5,desc:`How much the pigment settles in the paper`},loose:{type:r,range:[0,1],step:.05,default:.5,desc:`How far the washes stray from the shapes`}}}),{optionTypes:_y,defaults:e2}=gy,t2=L(gy);export{hd as A,as as B,mm as C,ep as D,lp as E,dl as F,ca as G,lo as H,al as I,gt as J,sa as K,hc as L,_u as M,uu as N,lf as O,iu as P,cc as R,ih as S,_p as T,no as U,_o as V,ma as W,u_ as _,ey as a,_h as b,ov as c,f0 as d,c0 as f,__ as g,u1 as h,iy as i,ad as j,rf as k,nv as l,e0 as m,my as n,mv as o,i0 as p,ea as q,cy as r,uv as s,t2 as t,g0 as u,a_ as v,om as w,lh as x,dg as y,ms as z};