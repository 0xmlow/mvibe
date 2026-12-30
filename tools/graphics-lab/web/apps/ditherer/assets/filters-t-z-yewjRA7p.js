import{$n as i,An as a,B as h,Bn as v,Cr as e,Ct as t,Dn as o,E as s,En as c,F as l,Ft as u,Gn as d,Gt as f,I as p,In as m,Jt as n,N as g,P as _,Qt as r,R as y,Rn as b,S as x,Sn as S,T as C,Un as w,Xt as T,Zn as E,Zt as D,cn as O,dt as k,en as A,fn as j,ft as M,gn as N,gt as P,hn as F,ht as I,j as ee,jn as L,k as te,mn as R,mt as ne,nn as z,on as B,pn,pt,qt as ae,sn,tn as V,un as H,vt as se,wt as ce,x as le,xn as ue,yn as U,z as de,zt as W}from"./filter-core-DVer08dc.js";import{$n as fe,Bn as pe,Fn as me,In as he,Ln as ge,Pn as _e,Xn as et,cr,dr,fr,nr,tr}from"./filters-a-f-CSyoKLyg.js";import{dt,lt,ut}from"./filters-g-m-C5Sv5Idr.js";let st=null;const ct=(e,t,n,r,i,a)=>{let o=new Float32Array(a*4);for(let e=0;e<a;e++)o[e*4]=t[e],o[e*4+1]=n[e],o[e*4+2]=r[e],o[e*4+3]=i[e];let s=e.createTexture();return e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,s),e.texImage2D(e.TEXTURE_2D,0,e.RGBA32F,1,a,0,e.RGBA,e.FLOAT,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),s},ot=(e,t,n,r)=>{if(!t||t.length!==n*r*4)return null;let{tex:i}=O(e,`vhs:prev`,n,r);return e.bindTexture(e.TEXTURE_2D,i),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texSubImage2D(e.TEXTURE_2D,0,0,0,n,r,e.RGBA,e.UNSIGNED_BYTE,t),i},ft=(e,t,n,r)=>{let i=H();if(!i)return null;let{gl:a,canvas:o}=i,s=(e=>st||={vhs:F(e,`#version 300 es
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
`,[`u_source`,`u_rowState`,`u_prev`,`u_res`,`u_vJitter`,`u_chromaOffX`,`u_chromaOffY`,`u_chromaBandwidth`,`u_saturation`,`u_brightness`,`u_ghosting`,`u_hasPrev`,`u_tapeNoise`,`u_frameIndex`]),blur:F(e,`#version 300 es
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
`,[`u_input`,`u_res`])})(a),c=j(a);U(o,t,n);let l=O(a,`vhs:source`,t,n);S(a,l,e);let u=ct(a,r.rowShift,r.rowNoise,r.staticBar,r.dropoutPacked,n),d=r.ghosting>0?ot(a,r.prevOutput,t,n):null,f=r.doBlur?O(a,`vhs:intermediate`,t,n):null;B(a,f,t,n,s.vhs,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.tex),a.uniform1i(s.vhs.uniforms.u_source,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,u),a.uniform1i(s.vhs.uniforms.u_rowState,1),a.activeTexture(a.TEXTURE2),a.bindTexture(a.TEXTURE_2D,d),a.uniform1i(s.vhs.uniforms.u_prev,2),a.uniform2f(s.vhs.uniforms.u_res,t,n),a.uniform1f(s.vhs.uniforms.u_vJitter,r.vJitter),a.uniform1f(s.vhs.uniforms.u_chromaOffX,r.chromaOffX),a.uniform1f(s.vhs.uniforms.u_chromaOffY,r.chromaOffY),a.uniform1f(s.vhs.uniforms.u_chromaBandwidth,r.chromaBandwidth),a.uniform1f(s.vhs.uniforms.u_saturation,r.saturation),a.uniform1f(s.vhs.uniforms.u_brightness,r.brightness),a.uniform1f(s.vhs.uniforms.u_ghosting,r.ghosting),a.uniform1i(s.vhs.uniforms.u_hasPrev,+!!d),a.uniform1f(s.vhs.uniforms.u_tapeNoise,r.tapeNoise),a.uniform1f(s.vhs.uniforms.u_frameIndex,r.frameIndex)},c),r.doBlur&&f&&B(a,null,t,n,s.blur,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,f.tex),a.uniform1i(s.blur.uniforms.u_input,0),a.uniform2f(s.blur.uniforms.u_res,t,n)},c);let p=N(o,t,n);return a.deleteTexture(u),p};e(()=>{st=null});const G={tracking:{type:z,range:[0,30],step:1,default:3,desc:`Random horizontal row shift per scanline`},trackingSpread:{type:z,range:[0,2],step:.05,default:.5,desc:`How much row drift carries over to the next line`},flagging:{type:z,range:[0,40],step:1,default:8,desc:`Horizontal bending at the top of the frame`},flaggingHeight:{type:z,range:[0,60],step:1,default:15,desc:`Number of rows affected by top-edge flagging`},verticalJitter:{type:z,range:[0,20],step:1,default:1,desc:`Whole-frame vertical bounce per frame`},chromaDelay:{type:z,range:[0,10],step:1,default:3,desc:`Color channel horizontal offset from luma (pixels)`},headSwitching:{type:z,range:[0,50],step:1,default:12,desc:`Distortion band intensity near the bottom edge`},headSwitchingHeight:{type:z,range:[0,80],step:1,default:20,desc:`Height of the bottom-edge head switching band`},dropout:{type:z,range:[0,1],step:.01,default:.1,desc:`Probability of white signal-loss streaks per frame`},tapeNoise:{type:z,range:[0,1],step:.01,default:.15,desc:`Per-row brightness noise and static bar frequency`},ghosting:{type:z,range:[0,1],step:.01,default:.3,desc:`Short RF echo plus previous-frame bleed-through`},brightness:{type:z,range:[-100,100],step:1,default:-15,desc:`Overall brightness offset applied after VHS processing`},saturation:{type:z,range:[0,2],step:.05,default:1.1,desc:`Chroma saturation multiplier`},chromaBandwidth:{type:z,range:[0,16],step:1,default:4,desc:`Horizontal chroma low-pass radius — VHS smeared colour relative to luma (0 = off; raise for stronger tape look)`},animSpeed:{type:z,rate:!0,range:[1,30],step:1,default:12,desc:`How often to redraw an animated still`},animate:{type:T,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`},blur:{type:D,default:!0,desc:`Apply asymmetric luma smear and extra chroma softness`},palette:{type:V,default:t,desc:`Optional output palette and quantization`}},K={tracking:G.tracking.default,trackingSpread:G.trackingSpread.default,flagging:G.flagging.default,flaggingHeight:G.flaggingHeight.default,verticalJitter:G.verticalJitter.default,chromaDelay:G.chromaDelay.default,headSwitching:G.headSwitching.default,headSwitchingHeight:G.headSwitchingHeight.default,dropout:G.dropout.default,tapeNoise:G.tapeNoise.default,ghosting:G.ghosting.default,brightness:G.brightness.default,saturation:G.saturation.default,chromaBandwidth:G.chromaBandwidth.default,animSpeed:G.animSpeed.default,blur:G.blur.default,palette:{...G.palette.default,options:{levels:256}}},ie=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},mt=(e,t)=>{let n=Math.max(0,Math.floor(e));return n+ +(t<e-n)},ht=(e,t,n,r)=>{let i=Math.max(0,r)/8,a=Math.floor(i),o=i-a,s=o*o*(3-2*o),c=ie(a*7919+31337),l=ie((a+1)*7919+31337),u=new Int32Array(e),d=0,f=0;for(let r=0;r<e;r++)d=(d+(c()-.5)*t*2)*n,f=(f+(l()-.5)*t*2)*n,u[r]=Math.round(d*(1-s)+f*s);return u};var gt=P({history:{prevOutput:!0},name:`VHS emulation`,func:(e,t=K)=>{let{tracking:n=K.tracking,trackingSpread:r=K.trackingSpread,flagging:i=K.flagging,flaggingHeight:s=K.flaggingHeight,verticalJitter:c=K.verticalJitter,chromaDelay:l=K.chromaDelay,headSwitching:d=K.headSwitching,headSwitchingHeight:f=K.headSwitchingHeight,dropout:p=K.dropout,tapeNoise:h=K.tapeNoise,ghosting:g=K.ghosting,brightness:_=K.brightness,saturation:v=K.saturation,chromaBandwidth:y=K.chromaBandwidth,blur:b=K.blur,palette:x=K.palette}=t,S=t._prevOutput??null,C=Number(t._frameIndex??0),w=o(e,!1),T=e.getContext(`2d`),E=w.getContext(`2d`);if(!T||!E)return e;let D=e.width,O=e.height,k=T.getImageData(0,0,D,O).data,A=new Uint8ClampedArray(k.length),j=ie(C*7919+31337),M=c>0?Math.round(Math.sin(C*3.7+Math.cos(C*1.3))*c):0,N=ht(O,n,r,C);if(i>0&&s>0){let e=Math.sin(C*.9)*.5+.5;for(let t=0;t<Math.min(s,O);t++){let n=1-t/s;N[t]+=Math.round(i*n*n*(1+e*.5)*Math.sin(C*2.1+n*3))}}let P=O-f,F=ie(C*1013+7);for(let e=P;e<O;e++){let t=(e-P)/f;N[e]+=Math.round((F()-.3)*d*t*t)}let I=[];if(p>0){let e=ie(C*4391+17),t=mt(8*p,e());for(let n=0;n<t;n++)I.push({y:Math.floor(e()*O),x:Math.floor(e()*D),w:20+Math.floor(e()*D*.4)})}let ee=Math.round(Math.sin(C*.73)*l),te=Math.round(Math.cos(C*.51)*l*.3),R=new Float32Array(O);for(let e=0;e<O;e++)R[e]=1+(j()-.5)*h*2;let ne=[];if(h>0){let e=mt(4*h,j());for(let t=0;t<e;t++)ne.push({y:Math.floor(j()*O),h:2+Math.floor(j()*3)})}if(t._webglAcceleration!==!1&&pn()){let t=new Uint8Array(O),n=new Float32Array(O);for(let e of ne)for(let n=0;n<e.h;n++){let r=e.y+n;r>=0&&r<O&&(t[r]=1)}for(let e of I)n[e.y]=e.x+1+e.w/(D+1);let r=ft(e,D,O,{rowShift:N,rowNoise:R,staticBar:t,dropoutPacked:n,vJitter:M,chromaOffX:ee,chromaOffY:te,chromaBandwidth:y,saturation:v,brightness:_,ghosting:g,tapeNoise:h,frameIndex:C,prevOutput:S,doBlur:b});if(r){let e=W(x),t=e?r:u(r,D,O,x);if(t)return m(`VHS emulation`,`WebGL2`,`chromaBW=${y}${e?``:`+palettePass`}`),t}}for(let e=0;e<O;e++){let t=N[e],n=R[e],r=!1;for(let t of ne)if(e>=t.y&&e<t.y+t.h){r=!0;break}for(let i=0;i<D;i++){let o=L(i,e,D);if(r){let e=Math.floor(j()*256);a(A,o,e,e,e,255);continue}let s=!1;for(let t of I)if(e===t.y&&i>=t.x&&i<t.x+t.w){s=!0;break}if(s){let e=180+Math.floor(j()*75);a(A,o,e,e,e,255);continue}let c=Math.max(0,Math.min(O-1,e+M)),l=Math.max(0,Math.min(D-1,i+t)),u=L(l,c,D),d=Math.max(0,Math.min(O-1,c+te)),f=k[u]*.2126+k[u+1]*.7152+k[u+2]*.0722,p=0,m=0,h=0,g=0;for(let e=-y;e<=y;e++){let n=Math.max(0,Math.min(D-1,i+t+ee+e)),r=L(n,d,D),a=k[r]*.2126+k[r+1]*.7152+k[r+2]*.0722;p+=k[r]-a,m+=k[r+1]-a,h+=k[r+2]-a,g++}p/=g,m/=g,h/=g;let b=(f+p*v+_)*n,x=(f+m*v+_)*n,S=(f+h*v+_)*n;b=Math.max(0,Math.min(255,b)),x=Math.max(0,Math.min(255,x)),S=Math.max(0,Math.min(255,S)),a(A,o,b,x,S,k[u+3])}}if(g>0&&S&&S.length===A.length){let e=g,t=1-e;for(let n=0;n<A.length;n+=4)A[n]=Math.min(255,A[n]*t+S[n]*e),A[n+1]=Math.min(255,A[n+1]*t+S[n+1]*e),A[n+2]=Math.min(255,A[n+2]*t+S[n+2]*e)}if(E.putImageData(new ImageData(A,D,O),0,0),b){let e=tr.func(w,{...nr,kernel:fe});e&&typeof e.getContext==`function`&&(w=e)}return W(x)?w:u(w,D,O,x)??w},options:K,optionTypes:G,defaults:K,temporal:!0});const _t=315e6/88*4,en={NONE:{lumaCutoff:0,chromaCutoff:0,chromaDelay:0},SP:{lumaCutoff:24e5,chromaCutoff:32e4,chromaDelay:4},LP:{lumaCutoff:19e5,chromaCutoff:3e5,chromaDelay:5},EP:{lumaCutoff:14e5,chromaCutoff:28e4,chromaDelay:6}},tn=e=>{let t=1/_t,n=t/(1/(e*2*Math.PI)+t);return{num:[n],den:[-(1-n)]}},nn=(e,t)=>{let n=1/t,r=n/(1/(e*2*Math.PI)+n);return{num:[r],den:[-(1-r)]}},rn=e=>{let t=Math.min(2*e,_t)/_t*Math.PI,n=Math.sin(t),r=Math.cos(t),i=n/(2*Math.SQRT1_2),a=1/(1+i);return{num:[(1-r)*.5*a,(1-r)*a,(1-r)*.5*a],den:[-2*r*a,(1-i)*a]}},an=(e,t)=>{let n=new Float64Array(Math.max(e.num.length,e.den.length+1)),r=new Float32Array(t);for(let i=0;i<t;i++){let t=+(i===0),a=n[0]+e.num[0]*t;for(let r=0;r<n.length-1;r++)n[r]=n[r+1]+(e.num[r+1]??0)*t-(e.den[r]??0)*a;r[i]=a}return r},on=(e,t,n)=>{let r=new Float32Array(n);for(let i=0;i<e.length;i++)for(let a=0;a<t.length&&i+a<n;a++)r[i+a]+=e[i]*t[a];return r},oe=e=>{let t=e.reduce((e,t)=>e+t,0);if(!Number.isFinite(t)||Math.abs(t)<1e-12)return e;for(let n=0;n<e.length;n++)e[n]/=t;return e},cn=(e,t)=>{let n=e.den.length+1,r=Array(n).fill(0);r[0]=t*e.num[0]+(1-t);for(let i=1;i<n;i++)r[i]=t*(e.num[i]??0)+(1-t)*e.den[i-1];return{num:r,den:[...e.den]}},ln=(e,t,n=65)=>{if(e<=0){let e=new Float32Array(n);return e[0]=1,e}if(t===`BUTTERWORTH`)return oe(an(rn(e),n));let r=an(tn(e),n);return oe(on(on(r,r,n),r,n))},un=(e,t=17)=>oe(an(cn(tn(e),-1.6),t)),dn=(e,t=17)=>e===0?ln(0,`BUTTERWORTH`,t):oe(an(cn(tn(315e6/88/2),-e),t)),fn=(e,t,n,r=1,i=17)=>{let a=t===`CONSTANT_K`?4:1,o=t===`BUTTERWORTH`?rn(e*a*r):tn(e*a*r);return oe(an(cn(o,-n*2*r),i))},re=(e,t=17)=>{if(e<=0)return ln(0,`BUTTERWORTH`,t);let n=2**(-4*e)*.25;return oe(an(nn(n,1),t))},mn=(e=.45,t=4,n=1,r=17)=>{if(n<=0)return ln(0,`BUTTERWORTH`,r);let i=Math.min(1,Math.max(0,e)),a=i/Math.max(t,1e-4)*Math.PI,o=i*Math.PI,s=1/(1+Math.tan(a*.5)),c={num:[s,-2*Math.cos(o)*s,s],den:[-2*Math.cos(o)*s,2*s-1]};return oe(an(cn(c,n),r))},hn=(e=.45,t=4,n=4,r=17)=>mn(e,t,n,r),gn=18446744073709551615n,_n=11400714819323198485n,er=e=>{let t=e&gn;return t=(t^t>>30n)*13787848793156543929n&gn,((t=(t^t>>27n)*10723151780598845931n&gn)^t>>31n)&gn},at=e=>{let t=e&gn;return t=(t^t>>33n)*7109453100751455583n&gn,t=(t^t>>28n)*14638054099313767859n&gn,Number(t>>32n&4294967295n)>>>0};var it=class e{constructor(e){this.state=BigInt.asUintN(64,BigInt(e))}clone(){return new e(this.state)}nextU64(){return this.state=this.state+_n&gn,er(this.state)}nextU32(){return this.state=this.state+_n&gn,at(this.state)}nextFloat(){return(this.nextU32()>>>8)*(1/16777216)}mix(t){let n=new e(this.state+BigInt(t)&gn);return new e(n.nextU64())}};const rr=(e,t,n)=>{let r=Math.imul(e,1664525)+0x3c6ef35f>>>0,i=Math.imul(t,1664525)+0x3c6ef35f>>>0,a=Math.imul(n,1664525)+0x3c6ef35f>>>0;return r=r+Math.imul(i,a)>>>0,i=i+Math.imul(a,r)>>>0,a=a+Math.imul(r,i)>>>0,r=(r^r>>>16)>>>0,i=(i^i>>>16)>>>0,a=(a^a>>>16)>>>0,r=r+Math.imul(i,a)>>>0,i=i+Math.imul(a,r)>>>0,a=a+Math.imul(r,i)>>>0,[r,i,a]},ir=(e,t,n)=>{let r=(Math.sqrt(3)-1)*.5,i=(1-1/Math.sqrt(3))*.5,a=(e+t)*r,o=Math.floor(e+a),s=Math.floor(t+a),c=(o+s)*i,l=e-(o-c),u=t-(s-c),d=+(l>=u),f=+(u>l),p=[[o,s,l,u],[o+d,s+f,l-d+i,u-f+i],[o+1,s+1,l-1+2*i,u-1+2*i]],m=0;for(let[e,t,r,i]of p){let a=rr(e>>>0,t>>>0,n>>>0)[0]&7,o=a<4,s=o?1:2,c=o?2:1,l=o?!(a&1):!(a&2),u=o?!(a&2):!(a&1),d=(l?s:-s)*r+(u?c:-c)*i,f=Math.max(0,.5-r*r-i*i);m+=f*f*f*f*d}return m},ar=(e,t,n,r,i,a)=>{let o=e*a,s=t*a,c=ir(o,s,n),l=i;for(let e=1;e<r;e++)o*=2,s*=2,c+=ir(o,s,n)*l,l*=i;return c},or=[0,10,1,9],sr=(e,t,n,r)=>{let i=new Int32Array(t*4),a=new Float32Array(t*4);return or.forEach((o,s)=>{let c=new it(n).mix(o).mix(r);for(let n=0;n<t;n++){let t=c.mix(n);i[n*4+s]=t.nextU32(),a[n*4+s]=t.nextFloat()*e}}),{seeds:i,offsets:a}},tt=(e,t,n,r)=>{let i=new Float32Array(e*4),a=new it(t).mix(4).mix(n),o=new it(t).mix(2).mix(n),s=new it(t).mix(5),c=s.nextU32()|0,l=s.nextFloat()*e;for(let t=0;t<e;t++)i[t*4]=a.clone().mix(t).nextFloat()*2-1,i[t*4+2]=ar(l+t,n*4,c,2,Math.SQRT1_2,.05),i[t*4+3]=o.clone().mix(t).nextFloat()-.5;if(r>0&&r<=1){let a=new it(t).mix(7).mix(n),o=Math.log(1-r),s=0;for(;s<e;)(s+=Math.floor(Math.log(Math.max(a.nextFloat(),2**-52))/o))<e&&(i[s*4+1]=1),s++}return{data:i,width:1,height:e}},lr=`
vec4 signalAt(sampler2D tex, float x, float y, vec2 res) {
  vec2 p = clamp(vec2(x, y), vec2(0.0), res - vec2(1.0));
  return texture(tex, vec2(p.x + 0.5, res.y - 0.5 - p.y) / res);
}
`,ur=`#version 300 es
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
`,nt=`#version 300 es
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
`,rt=`#version 300 es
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
`,pr=`#version 300 es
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
`,mr=`#version 300 es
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
`,hr=`#version 300 es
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
`,gr=`#version 300 es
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
`,_r=`#version 300 es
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
`,ei=`#version 300 es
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
`;let ti=null;const ni=e=>{let t=e.createTexture();return e.bindTexture(e.TEXTURE_2D,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),t},q=(e,t,n)=>{e.activeTexture(e.TEXTURE0+n),e.bindTexture(e.TEXTURE_2D,t)},J=(e,t)=>{let n=/* @__PURE__ */ new Float32Array(17);return n.set(e.subarray(t,t+17)),n},ri=(e,t,n,r)=>{let i=H();if(!i)return null;let{gl:a,canvas:o}=i;if(!sn(a,`vhsNtscConformance:probe`,1,1))return null;let s=(e=>ti??={noise:F(e,`#version 300 es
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
`,[`u_seeds`,`u_offsets`]),streams:[ni(e),ni(e)],encode:F(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_sourceRes`,`u_parity`]),modulate:F(e,ur,[`u_yiq`,`u_res`,`u_frame`,`u_parity`]),compositeEffects:F(e,nt,[`u_composite`,`u_noise`,`u_rows`,`u_res`,`u_sourceRes`,`u_parity`,`u_compositeNoise`,`u_snow`,`u_snowAnisotropy`,`u_headSwitching`,`u_headSwitchingHeight`,`u_trackingNoise`,`u_trackingHeight`]),demodulate:F(e,rt,[`u_composite`,`u_notch`,`u_res`,`u_frame`,`u_parity`,`u_demodulation`]),preTape:F(e,pr,[`u_yiq`,`u_noise`,`u_rows`,`u_res`,`u_lumaNoise`,`u_chromaNoise`,`u_chromaPhaseNoise`,`u_chromaPhaseError`,`u_edgeWave`]),fir:F(e,mr,[`u_source`,`u_accumulator`,`u_res`,`u_luma[0]`,`u_i[0]`,`u_q[0]`,`u_offset`,`u_first`,`u_iAdvance`,`u_qAdvance`,`u_chromaDelayH`,`u_chromaDelayV`,`u_lumaZeroLeft`,`u_iZeroLeft`,`u_qZeroLeft`]),lumaFir:F(e,hr,[`u_source`,`u_res`,`u_kernel[0]`,`u_advance`,`u_zeroLeft`]),chromaLoss:F(e,gr,[`u_source`,`u_rows`,`u_res`]),verticalBlend:F(e,ei,[`u_source`,`u_res`,`u_enabled`]),output:F(e,_r,[`u_source`,`u_res`]),weave:F(e,`#version 300 es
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
`,[`u_upper`,`u_lower`,`u_res`,`u_upperHeight`,`u_lowerHeight`,`u_mode`])})(a),c=j(a);U(o,t,n);let l=O(a,`vhsNtscConformance:source`,t,n);S(a,l,e);let u=[`NONE`,`SP`,`LP`,`EP`][r.tapeSpeed]??`LP`,d=r.filterType===1?`CONSTANT_K`:`BUTTERWORTH`,f=en[u],p=Number.isFinite(r.tapeSharpness)?r.tapeSharpness:.25,m=ln(f.lumaCutoff,d),h=ln(f.chromaCutoff,d),g=u===`NONE`?ln(0,d,17):un(f.lumaCutoff),_=u===`NONE`?ln(0,d,17):fn(f.lumaCutoff,d,p),v=ln(13e5,d),y=ln(6e5,d),b=ln(0,d),x=re(r.lumaSmear),C=hn(r.ringingFrequency,r.ringingPower,r.ringing),w=mn(.5,2,1,65),T=dn(r.compositeSharpness),E=(e,i,o,u)=>{let d=`vhsNtscConformance:`,p=sn(a,`${d}composite`,t,o),S=sn(a,`${d}yiq`,t,o),E=sn(a,`${d}preTape`,t,o),D=sn(a,`${d}ping`,t,o),O=sn(a,`${d}pong`,t,o),k=sn(a,`${d}noise`,t,o),A=sn(a,`${d}rows`,1,o),j=sn(a,`${d}final:${u}`,t,o);if(!p||!S||!E||!D||!O||!k||!A||!j)return`${u}`,null;let M=sr(t,o,r.seed,i),N=tt(o,r.seed,i,r.chromaLoss);a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),q(a,s.streams[0],0),a.texImage2D(a.TEXTURE_2D,0,a.RGBA32I,1,o,0,a.RGBA_INTEGER,a.INT,M.seeds),q(a,s.streams[1],1),a.texImage2D(a.TEXTURE_2D,0,a.RGBA32F,1,o,0,a.RGBA,a.FLOAT,M.offsets),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!0),B(a,k,t,o,s.noise,()=>{q(a,s.streams[0],0),a.uniform1i(s.noise.uniforms.u_seeds,0),q(a,s.streams[1],1),a.uniform1i(s.noise.uniforms.u_offsets,1)},c),ue(a,A,1,o,N.data),B(a,S,t,o,s.encode,()=>{q(a,l.tex,0),a.uniform1i(s.encode.uniforms.u_source,0),a.uniform2f(s.encode.uniforms.u_res,t,o),a.uniform2f(s.encode.uniforms.u_sourceRes,t,n),a.uniform1i(s.encode.uniforms.u_parity,e)},c);let P=D;for(let e=0,n=0;e<65;e+=17,n++){let r=n%2==0?D:O,i=n%2==0?O:D;B(a,r,t,o,s.fir,()=>{q(a,S.tex,0),a.uniform1i(s.fir.uniforms.u_source,0),q(a,i.tex,1),a.uniform1i(s.fir.uniforms.u_accumulator,1),a.uniform2f(s.fir.uniforms.u_res,t,o),a.uniform1fv(s.fir.uniforms[`u_luma[0]`],J(w,e)),a.uniform1fv(s.fir.uniforms[`u_i[0]`],J(v,e)),a.uniform1fv(s.fir.uniforms[`u_q[0]`],J(y,e)),a.uniform1i(s.fir.uniforms.u_offset,e),a.uniform1i(s.fir.uniforms.u_first,+(n===0)),a.uniform1f(s.fir.uniforms.u_iAdvance,2),a.uniform1f(s.fir.uniforms.u_qAdvance,4),a.uniform1f(s.fir.uniforms.u_chromaDelayH,0),a.uniform1f(s.fir.uniforms.u_chromaDelayV,0),a.uniform1i(s.fir.uniforms.u_lumaZeroLeft,0),a.uniform1i(s.fir.uniforms.u_iZeroLeft,1),a.uniform1i(s.fir.uniforms.u_qZeroLeft,1)},c),P=r}B(a,p,t,o,s.modulate,()=>{q(a,P.tex,0),a.uniform1i(s.modulate.uniforms.u_yiq,0),a.uniform2f(s.modulate.uniforms.u_res,t,o),a.uniform1f(s.modulate.uniforms.u_frame,i),a.uniform1i(s.modulate.uniforms.u_parity,e)},c),B(a,E,t,o,s.lumaFir,()=>{q(a,p.tex,0),a.uniform1i(s.lumaFir.uniforms.u_source,0),a.uniform2f(s.lumaFir.uniforms.u_res,t,o),a.uniform1fv(s.lumaFir.uniforms[`u_kernel[0]`],T),a.uniform1f(s.lumaFir.uniforms.u_advance,0),a.uniform1i(s.lumaFir.uniforms.u_zeroLeft,1)},c),B(a,S,t,o,s.compositeEffects,()=>{q(a,E.tex,0),a.uniform1i(s.compositeEffects.uniforms.u_composite,0),q(a,k.tex,1),a.uniform1i(s.compositeEffects.uniforms.u_noise,1),q(a,A.tex,2),a.uniform1i(s.compositeEffects.uniforms.u_rows,2),a.uniform2f(s.compositeEffects.uniforms.u_res,t,o),a.uniform2f(s.compositeEffects.uniforms.u_sourceRes,t,n),a.uniform1i(s.compositeEffects.uniforms.u_parity,e),a.uniform1f(s.compositeEffects.uniforms.u_compositeNoise,r.compositeNoise),a.uniform1f(s.compositeEffects.uniforms.u_snow,r.snow),a.uniform1f(s.compositeEffects.uniforms.u_snowAnisotropy,r.snowAnisotropy),a.uniform1f(s.compositeEffects.uniforms.u_headSwitching,r.headSwitching),a.uniform1f(s.compositeEffects.uniforms.u_headSwitchingHeight,r.headSwitchingHeight),a.uniform1f(s.compositeEffects.uniforms.u_trackingNoise,r.trackingNoise),a.uniform1f(s.compositeEffects.uniforms.u_trackingHeight,r.trackingHeight)},c);let F=D;for(let e=0,n=0;e<65;e+=17,n++){let r=n%2==0?D:O,i=n%2==0?O:D;B(a,r,t,o,s.fir,()=>{q(a,S.tex,0),a.uniform1i(s.fir.uniforms.u_source,0),q(a,i.tex,1),a.uniform1i(s.fir.uniforms.u_accumulator,1),a.uniform2f(s.fir.uniforms.u_res,t,o),a.uniform1fv(s.fir.uniforms[`u_luma[0]`],J(w,e)),a.uniform1fv(s.fir.uniforms[`u_i[0]`],J(b,e)),a.uniform1fv(s.fir.uniforms[`u_q[0]`],J(b,e)),a.uniform1i(s.fir.uniforms.u_offset,e),a.uniform1i(s.fir.uniforms.u_first,+(n===0)),a.uniform1f(s.fir.uniforms.u_iAdvance,0),a.uniform1f(s.fir.uniforms.u_qAdvance,0),a.uniform1f(s.fir.uniforms.u_chromaDelayH,0),a.uniform1f(s.fir.uniforms.u_chromaDelayV,0),a.uniform1i(s.fir.uniforms.u_lumaZeroLeft,1),a.uniform1i(s.fir.uniforms.u_iZeroLeft,1),a.uniform1i(s.fir.uniforms.u_qZeroLeft,1)},c),F=r}B(a,p,t,o,s.demodulate,()=>{q(a,S.tex,0),a.uniform1i(s.demodulate.uniforms.u_composite,0),q(a,F.tex,1),a.uniform1i(s.demodulate.uniforms.u_notch,1),a.uniform2f(s.demodulate.uniforms.u_res,t,o),a.uniform1f(s.demodulate.uniforms.u_frame,i),a.uniform1i(s.demodulate.uniforms.u_parity,e),a.uniform1i(s.demodulate.uniforms.u_demodulation,r.demodulation)},c),B(a,S,t,o,s.lumaFir,()=>{q(a,p.tex,0),a.uniform1i(s.lumaFir.uniforms.u_source,0),a.uniform2f(s.lumaFir.uniforms.u_res,t,o),a.uniform1fv(s.lumaFir.uniforms[`u_kernel[0]`],x),a.uniform1f(s.lumaFir.uniforms.u_advance,0),a.uniform1i(s.lumaFir.uniforms.u_zeroLeft,1)},c),B(a,p,t,o,s.lumaFir,()=>{q(a,S.tex,0),a.uniform1i(s.lumaFir.uniforms.u_source,0),a.uniform2f(s.lumaFir.uniforms.u_res,t,o),a.uniform1fv(s.lumaFir.uniforms[`u_kernel[0]`],C),a.uniform1f(s.lumaFir.uniforms.u_advance,1),a.uniform1i(s.lumaFir.uniforms.u_zeroLeft,0)},c),B(a,E,t,o,s.preTape,()=>{q(a,p.tex,0),a.uniform1i(s.preTape.uniforms.u_yiq,0),q(a,k.tex,1),a.uniform1i(s.preTape.uniforms.u_noise,1),q(a,A.tex,2),a.uniform1i(s.preTape.uniforms.u_rows,2),a.uniform2f(s.preTape.uniforms.u_res,t,o),a.uniform1f(s.preTape.uniforms.u_lumaNoise,r.lumaNoise),a.uniform1f(s.preTape.uniforms.u_chromaNoise,r.chromaNoise),a.uniform1f(s.preTape.uniforms.u_chromaPhaseNoise,r.chromaPhaseNoise),a.uniform1f(s.preTape.uniforms.u_chromaPhaseError,r.chromaPhaseError),a.uniform1f(s.preTape.uniforms.u_edgeWave,r.edgeWave)},c);let I=D;for(let e=0,n=0;e<65;e+=17,n++){let i=n%2==0?D:O,l=n%2==0?O:D;B(a,i,t,o,s.fir,()=>{q(a,E.tex,0),a.uniform1i(s.fir.uniforms.u_source,0),q(a,l.tex,1),a.uniform1i(s.fir.uniforms.u_accumulator,1),a.uniform2f(s.fir.uniforms.u_res,t,o),a.uniform1fv(s.fir.uniforms[`u_luma[0]`],J(m,e)),a.uniform1fv(s.fir.uniforms[`u_i[0]`],J(h,e)),a.uniform1fv(s.fir.uniforms[`u_q[0]`],J(h,e)),a.uniform1i(s.fir.uniforms.u_offset,e),a.uniform1i(s.fir.uniforms.u_first,+(n===0)),a.uniform1f(s.fir.uniforms.u_iAdvance,f.chromaDelay),a.uniform1f(s.fir.uniforms.u_qAdvance,f.chromaDelay),a.uniform1f(s.fir.uniforms.u_chromaDelayH,r.chromaDelayH),a.uniform1f(s.fir.uniforms.u_chromaDelayV,r.chromaDelayV),a.uniform1i(s.fir.uniforms.u_lumaZeroLeft,1),a.uniform1i(s.fir.uniforms.u_iZeroLeft,1),a.uniform1i(s.fir.uniforms.u_qZeroLeft,1)},c),I=i}B(a,S,t,o,s.lumaFir,()=>{q(a,I.tex,0),a.uniform1i(s.lumaFir.uniforms.u_source,0),a.uniform2f(s.lumaFir.uniforms.u_res,t,o),a.uniform1fv(s.lumaFir.uniforms[`u_kernel[0]`],g),a.uniform1f(s.lumaFir.uniforms.u_advance,0),a.uniform1i(s.lumaFir.uniforms.u_zeroLeft,1)},c),B(a,E,t,o,s.chromaLoss,()=>{q(a,S.tex,0),a.uniform1i(s.chromaLoss.uniforms.u_source,0),q(a,A.tex,1),a.uniform1i(s.chromaLoss.uniforms.u_rows,1),a.uniform2f(s.chromaLoss.uniforms.u_res,t,o)},c),B(a,S,t,o,s.lumaFir,()=>{q(a,E.tex,0),a.uniform1i(s.lumaFir.uniforms.u_source,0),a.uniform2f(s.lumaFir.uniforms.u_res,t,o),a.uniform1fv(s.lumaFir.uniforms[`u_kernel[0]`],_),a.uniform1f(s.lumaFir.uniforms.u_advance,0),a.uniform1i(s.lumaFir.uniforms.u_zeroLeft,1)},c),B(a,E,t,o,s.verticalBlend,()=>{q(a,S.tex,0),a.uniform1i(s.verticalBlend.uniforms.u_source,0),a.uniform2f(s.verticalBlend.uniforms.u_res,t,o),a.uniform1i(s.verticalBlend.uniforms.u_enabled,+!!r.chromaVertBlend)},c);let ee=D;for(let e=0,n=0;e<65;e+=17,n++){let r=n%2==0?D:O,i=n%2==0?O:D;B(a,r,t,o,s.fir,()=>{q(a,E.tex,0),a.uniform1i(s.fir.uniforms.u_source,0),q(a,i.tex,1),a.uniform1i(s.fir.uniforms.u_accumulator,1),a.uniform2f(s.fir.uniforms.u_res,t,o),a.uniform1fv(s.fir.uniforms[`u_luma[0]`],J(b,e)),a.uniform1fv(s.fir.uniforms[`u_i[0]`],J(v,e)),a.uniform1fv(s.fir.uniforms[`u_q[0]`],J(y,e)),a.uniform1i(s.fir.uniforms.u_offset,e),a.uniform1i(s.fir.uniforms.u_first,+(n===0)),a.uniform1f(s.fir.uniforms.u_iAdvance,2),a.uniform1f(s.fir.uniforms.u_qAdvance,4),a.uniform1f(s.fir.uniforms.u_chromaDelayH,0),a.uniform1f(s.fir.uniforms.u_chromaDelayV,0),a.uniform1i(s.fir.uniforms.u_lumaZeroLeft,1),a.uniform1i(s.fir.uniforms.u_iZeroLeft,1),a.uniform1i(s.fir.uniforms.u_qZeroLeft,1)},c),ee=r}return B(a,j,t,o,s.output,()=>{q(a,ee.tex,0),a.uniform1i(s.output.uniforms.u_source,0),a.uniform2f(s.output.uniforms.u_res,t,o)},c),j};if(r.fieldMode===1){let e=E(-1,r.frame,n,`progressive`);if(!e)return null;B(a,null,t,n,s.weave,()=>{q(a,e.tex,0),a.uniform1i(s.weave.uniforms.u_upper,0),q(a,e.tex,1),a.uniform1i(s.weave.uniforms.u_lower,1),a.uniform2f(s.weave.uniforms.u_res,t,n),a.uniform1f(s.weave.uniforms.u_upperHeight,n),a.uniform1f(s.weave.uniforms.u_lowerHeight,n),a.uniform1i(s.weave.uniforms.u_mode,4)},c)}else{let e=Math.ceil(n/2),i=Math.max(1,Math.floor(n/2)),o=r.frame*2,l=r.frame*2+1,u=E(0,o,e,`upper`),d=E(1,l,i,`lower`);if(!u||!d)return null;B(a,null,t,n,s.weave,()=>{q(a,u.tex,0),a.uniform1i(s.weave.uniforms.u_upper,0),q(a,d.tex,1),a.uniform1i(s.weave.uniforms.u_lower,1),a.uniform2f(s.weave.uniforms.u_res,t,n),a.uniform1f(s.weave.uniforms.u_upperHeight,e),a.uniform1f(s.weave.uniforms.u_lowerHeight,i),a.uniform1i(s.weave.uniforms.u_mode,r.fieldMode)},c)}return N(o,t,n)};e(()=>{ti=null});let ii=null;const ai=(e,t,n,r)=>{try{let i=ri(e,t,n,r);if(i)return i}catch(e){e instanceof Error&&e.message,console.warn(`VHS / NTSC float conformance path failed; using RGBA8 fallback`,e)}let i=H();if(!i)return null;let{gl:a,canvas:o}=i,s=(e=>ii||={composite:F(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_frame`,`u_seed`,`u_fieldMode`,`u_compositeSharpness`,`u_compositeNoise`,`u_snow`,`u_snowAnisotropy`,`u_headSwitching`,`u_headSwitchingHeight`,`u_trackingNoise`,`u_trackingHeight`]),demodulate:F(e,`#version 300 es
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
`,[`u_composite`,`u_res`,`u_frame`,`u_fieldMode`,`u_demodulation`]),tape:F(e,`#version 300 es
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
`,[`u_yiq`,`u_res`,`u_frame`,`u_seed`,`u_filterType`,`u_lumaRadius`,`u_chromaRadius`,`u_tapeChromaDelay`,`u_chromaDelayH`,`u_chromaDelayV`,`u_chromaVertBlend`,`u_chromaLoss`,`u_chromaPhaseNoise`,`u_chromaPhaseError`,`u_lumaSmear`,`u_ringing`,`u_lumaNoise`,`u_chromaNoise`,`u_edgeWave`])})(a),c=j(a);U(o,t,n);let l=O(a,`vhsNtsc:source`,t,n),u=O(a,`vhsNtsc:composite`,t,n),d=O(a,`vhsNtsc:yiq`,t,n);return S(a,l,e),B(a,u,t,n,s.composite,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.tex),a.uniform1i(s.composite.uniforms.u_source,0),a.uniform2f(s.composite.uniforms.u_res,t,n),a.uniform1f(s.composite.uniforms.u_frame,r.frame),a.uniform1f(s.composite.uniforms.u_seed,r.seed),a.uniform1i(s.composite.uniforms.u_fieldMode,r.fieldMode),a.uniform1f(s.composite.uniforms.u_compositeSharpness,r.compositeSharpness),a.uniform1f(s.composite.uniforms.u_compositeNoise,r.compositeNoise),a.uniform1f(s.composite.uniforms.u_snow,r.snow),a.uniform1f(s.composite.uniforms.u_snowAnisotropy,r.snowAnisotropy),a.uniform1f(s.composite.uniforms.u_headSwitching,r.headSwitching),a.uniform1f(s.composite.uniforms.u_headSwitchingHeight,r.headSwitchingHeight),a.uniform1f(s.composite.uniforms.u_trackingNoise,r.trackingNoise),a.uniform1f(s.composite.uniforms.u_trackingHeight,r.trackingHeight)},c),B(a,d,t,n,s.demodulate,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,u.tex),a.uniform1i(s.demodulate.uniforms.u_composite,0),a.uniform2f(s.demodulate.uniforms.u_res,t,n),a.uniform1f(s.demodulate.uniforms.u_frame,r.frame),a.uniform1i(s.demodulate.uniforms.u_fieldMode,r.fieldMode),a.uniform1i(s.demodulate.uniforms.u_demodulation,r.demodulation)},c),B(a,null,t,n,s.tape,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,d.tex),a.uniform1i(s.tape.uniforms.u_yiq,0),a.uniform2f(s.tape.uniforms.u_res,t,n),a.uniform1f(s.tape.uniforms.u_frame,r.frame),a.uniform1f(s.tape.uniforms.u_seed,r.seed),a.uniform1i(s.tape.uniforms.u_filterType,r.filterType),a.uniform1i(s.tape.uniforms.u_lumaRadius,r.lumaRadius),a.uniform1i(s.tape.uniforms.u_chromaRadius,r.chromaRadius),a.uniform1f(s.tape.uniforms.u_tapeChromaDelay,r.tapeChromaDelay),a.uniform1f(s.tape.uniforms.u_chromaDelayH,r.chromaDelayH),a.uniform1f(s.tape.uniforms.u_chromaDelayV,r.chromaDelayV),a.uniform1i(s.tape.uniforms.u_chromaVertBlend,+!!r.chromaVertBlend),a.uniform1f(s.tape.uniforms.u_chromaLoss,r.chromaLoss),a.uniform1f(s.tape.uniforms.u_chromaPhaseNoise,r.chromaPhaseNoise),a.uniform1f(s.tape.uniforms.u_chromaPhaseError,r.chromaPhaseError),a.uniform1f(s.tape.uniforms.u_lumaSmear,r.lumaSmear),a.uniform1f(s.tape.uniforms.u_ringing,r.ringing),a.uniform1f(s.tape.uniforms.u_lumaNoise,r.lumaNoise),a.uniform1f(s.tape.uniforms.u_chromaNoise,r.chromaNoise),a.uniform1f(s.tape.uniforms.u_edgeWave,r.edgeWave)},c),N(o,t,n)},Y={tapeSpeed:{type:A,options:[{name:`SP (best quality)`,value:`SP`},{name:`LP`,value:`LP`},{name:`EP / SLP (softest)`,value:`EP`},{name:`Composite only`,value:`NONE`}],default:`LP`,desc:`VHS recording speed; slower modes reduce luma/chroma bandwidth and increase color delay`},fieldMode:{type:A,options:[{name:`Interleaved`,value:`INTERLEAVED`},{name:`Both / progressive`,value:`BOTH`},{name:`Upper field`,value:`UPPER`},{name:`Lower field`,value:`LOWER`}],default:`INTERLEAVED`,desc:`How scanline fields drive carrier phase and source-line selection`},filterType:{type:A,options:[{name:`Butterworth (sharper)`,value:`BUTTERWORTH`},{name:`Constant K (blurrier)`,value:`CONSTANT_K`}],default:`BUTTERWORTH`,desc:`Shape of the luma and chroma bandwidth filters`},demodulation:{type:A,options:[{name:`Notch`,value:`NOTCH`,desc:`Simple, with crawling dots on color edges.`},{name:`One-line comb`,value:`ONE_LINE_COMB`,desc:`Fewer crawling dots, with slight vertical blur.`},{name:`Two-line comb`,value:`TWO_LINE_COMB`,desc:`Fewest crawling dots, with more vertical blur.`}],default:`NOTCH`,desc:`NTSC luma/chroma separation method; comb filters suppress dot crawl at the cost of vertical blending`},compositeSharpness:{type:z,range:[0,2],step:.05,default:1,desc:`Pre-emphasis applied before composite modulation`},compositeNoise:{type:z,range:[0,1],step:.01,default:.05,desc:`Noise injected into the modulated composite waveform`},snow:{type:z,range:[0,.1],step:25e-5,default:25e-5,desc:`Sparse RF transients and white speckles`},snowAnisotropy:{type:z,range:[0,1],step:.01,default:.5,desc:`Clump snow into horizontal tape lines`},headSwitching:{type:z,range:[0,160],step:1,default:72,desc:`Horizontal displacement in the bottom head-switching band`},headSwitchingHeight:{type:z,range:[0,64],step:1,default:8,desc:`Height of the bottom head-switching band`},trackingNoise:{type:z,range:[0,60],step:1,default:15,desc:`Wavy time-base error near the bottom of the image`},trackingHeight:{type:z,range:[0,96],step:1,default:12,desc:`Height of the tracking disturbance region`},edgeWave:{type:z,range:[0,8],step:.1,default:.5,desc:`Slow whole-frame VHS edge waviness`},lumaSmear:{type:z,range:[0,1],step:.01,default:.5,desc:`Asymmetric horizontal luminance smear`},tapeSharpness:{type:z,range:[0,1],step:.01,default:.25,desc:`ntsc-rs VHS luma sharpen stage, applied after tape filtering and chroma loss`},ringing:{type:z,range:[0,8],step:.1,default:4,desc:`ntsc-rs ringing intensity applied through a calibrated notch filter`},ringingFrequency:{type:z,range:[0,1],step:.01,default:.45,desc:`Normalized frequency of the ntsc-rs luma ringing notch`},ringingPower:{type:z,range:[.25,8],step:.25,default:4,desc:`Quality factor (power) of the ntsc-rs luma ringing notch`},lumaNoise:{type:z,range:[0,1],step:.01,default:.01,desc:`Noise added after luma demodulation`},chromaNoise:{type:z,range:[0,1],step:.01,default:.1,desc:`Low-frequency noise in the decoded color signal`},chromaPhaseNoise:{type:z,range:[0,1],step:.001,default:.001,desc:`Random per-line hue flutter from chroma carrier timing error`},chromaPhaseError:{type:z,range:[-1,1],step:.01,default:0,desc:`Constant chroma phase error, expressed as a half-turn`},chromaDelayH:{type:z,range:[-12,12],step:.5,default:0,desc:`Additional horizontal chroma delay in pixels`},chromaDelayV:{type:z,range:[-4,4],step:1,default:0,desc:`Additional vertical chroma delay in scanlines`},chromaLoss:{type:z,range:[0,.25],step:25e-6,default:25e-6,desc:`Probability that a scanline loses all color`},chromaVertBlend:{type:D,default:!0,desc:`Blend each chroma scanline with the preceding line as VHS does`},randomSeed:{type:z,range:[0,9999],step:1,default:0,desc:`Deterministic noise and defect seed`},animSpeed:{type:z,rate:!0,range:[1,30],step:1,default:12,desc:`Preview animation frame rate`},animate:{type:T,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:V,default:t,desc:`Optional output palette and quantization`}},oi={tapeSpeed:Y.tapeSpeed.default,fieldMode:Y.fieldMode.default,filterType:Y.filterType.default,demodulation:Y.demodulation.default,compositeSharpness:Y.compositeSharpness.default,compositeNoise:Y.compositeNoise.default,snow:Y.snow.default,snowAnisotropy:Y.snowAnisotropy.default,headSwitching:Y.headSwitching.default,headSwitchingHeight:Y.headSwitchingHeight.default,trackingNoise:Y.trackingNoise.default,trackingHeight:Y.trackingHeight.default,edgeWave:Y.edgeWave.default,lumaSmear:Y.lumaSmear.default,tapeSharpness:Y.tapeSharpness.default,ringing:Y.ringing.default,ringingFrequency:Y.ringingFrequency.default,ringingPower:Y.ringingPower.default,lumaNoise:Y.lumaNoise.default,chromaNoise:Y.chromaNoise.default,chromaPhaseNoise:Y.chromaPhaseNoise.default,chromaPhaseError:Y.chromaPhaseError.default,chromaDelayH:Y.chromaDelayH.default,chromaDelayV:Y.chromaDelayV.default,chromaLoss:Y.chromaLoss.default,chromaVertBlend:Y.chromaVertBlend.default,randomSeed:Y.randomSeed.default,animSpeed:Y.animSpeed.default,palette:{...Y.palette.default,options:{levels:256}}},si={INTERLEAVED:0,BOTH:1,UPPER:2,LOWER:3},ci={BUTTERWORTH:0,CONSTANT_K:1},li={NOTCH:0,ONE_LINE_COMB:1,TWO_LINE_COMB:2},ui={NONE:{id:0,lumaRadius:0,chromaRadius:0,chromaDelay:0},SP:{id:1,lumaRadius:1,chromaRadius:4,chromaDelay:4},LP:{id:2,lumaRadius:2,chromaRadius:6,chromaDelay:5},EP:{id:3,lumaRadius:3,chromaRadius:8,chromaDelay:6}};var di=P({name:`VHS / NTSC`,func:(e,t=oi)=>{let n=e.width,r=e.height,i=ui[t.tapeSpeed]??ui.LP,a=Number(t._frameIndex??0),o=ai(e,n,r,{frame:a,seed:t.randomSeed,fieldMode:si[t.fieldMode]??si.INTERLEAVED,filterType:ci[t.filterType]??ci.BUTTERWORTH,demodulation:li[t.demodulation]??li.NOTCH,tapeSpeed:i.id,lumaRadius:i.lumaRadius,chromaRadius:i.chromaRadius,tapeChromaDelay:i.chromaDelay,compositeSharpness:t.compositeSharpness,compositeNoise:t.compositeNoise,snow:t.snow,snowAnisotropy:t.snowAnisotropy,headSwitching:t.headSwitching,headSwitchingHeight:t.headSwitchingHeight,trackingNoise:t.trackingNoise,trackingHeight:t.trackingHeight,edgeWave:t.edgeWave,chromaDelayH:t.chromaDelayH,chromaDelayV:t.chromaDelayV,chromaVertBlend:t.chromaVertBlend,chromaLoss:t.chromaLoss,chromaPhaseNoise:t.chromaPhaseNoise,chromaPhaseError:t.chromaPhaseError,lumaSmear:t.lumaSmear,tapeSharpness:Number.isFinite(t.tapeSharpness)?t.tapeSharpness:oi.tapeSharpness,ringing:t.ringing,ringingFrequency:Number.isFinite(t.ringingFrequency)?t.ringingFrequency:oi.ringingFrequency,ringingPower:Number.isFinite(t.ringingPower)?t.ringingPower:oi.ringingPower,lumaNoise:t.lumaNoise,chromaNoise:t.chromaNoise});if(!o)return e;let s=W(t.palette),c=s?o:u(o,n,r,t.palette);return m(`VHS / NTSC`,`WebGL2`,`${t.tapeSpeed}+${t.demodulation}${s?``:`+palettePass`}`),c??e},options:oi,optionTypes:Y,defaults:oi,temporal:!0,requiresGL:!0});const fi={flashProbability:{type:z,range:[0,1],step:.01,default:.08,desc:`Fraction of 8×8 attribute cells assigned the hardware FLASH bit`},flashEnabled:{type:D,default:!0,desc:`Swap INK and PAPER at the Spectrum's 0.64-second full FLASH cycle`},pixelGrid:{type:D,default:!1,desc:`Darken dot and attribute-cell boundaries to expose the 256×192 display geometry`},animSpeed:{type:z,rate:!0,range:[1,50],step:1,default:25,desc:`Preview frame rate used to reproduce the hardware FLASH timing`},animate:{type:T,label:`Animate`,toggle:!0,desc:`Advance the Spectrum FLASH counter`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,Number(r.animSpeed)||25)}}},pi={flashProbability:fi.flashProbability.default,flashEnabled:fi.flashEnabled.default,pixelGrid:fi.pixelGrid.default,animSpeed:fi.animSpeed.default};let mi=null,hi=null;var gi=P({name:`ZX Spectrum`,func:(e,t=pi)=>{let n=H();if(!n||e.width<1||e.height<1)return e;let{gl:r,canvas:i}=n;mi??=F(r,`#version 300 es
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
`,[`u_source`]),hi??=F(r,`#version 300 es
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
`,[`u_source`,`u_attributes`,`u_res`,`u_flashProbability`,`u_flashPhase`,`u_flashEnabled`,`u_pixelGrid`]);let a=O(r,`zx-spectrum:source`,e.width,e.height),o=O(r,`zx-spectrum:attributes`,32,24);S(r,a,e);let s=j(r);B(r,o,32,24,mi,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,a.tex),r.uniform1i(mi?.uniforms.u_source??null,0)},s),U(i,e.width,e.height);let c=Math.max(1,Math.min(50,Number(t.animSpeed)||pi.animSpeed)),l=Math.max(0,Math.floor(Number(t._frameIndex)||0));B(r,null,e.width,e.height,hi,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,a.tex),r.uniform1i(hi?.uniforms.u_source??null,0),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,o.tex),r.uniform1i(hi?.uniforms.u_attributes??null,1),r.uniform2f(hi?.uniforms.u_res??null,e.width,e.height),r.uniform1f(hi?.uniforms.u_flashProbability??null,Math.max(0,Math.min(1,Number(t.flashProbability)||0))),r.uniform1i(hi?.uniforms.u_flashPhase??null,et(l,c)),r.uniform1i(hi?.uniforms.u_flashEnabled??null,t.flashEnabled===!1?0:1),r.uniform1i(hi?.uniforms.u_pixelGrid??null,+(t.pixelGrid===!0))},s);let u=N(i,e.width,e.height);return u?(m(`ZX Spectrum`,`WebGL2`,`256x192 bitmap + 32x24 legal attribute map`),u):e},optionTypes:fi,defaults:pi,options:pi,description:`ZX Spectrum display with one INK/PAPER pair and one brightness bit per 8×8 cell`,requiresGL:!0,temporal:!0}),_i=se({name:`Transform`,description:`Pan, zoom, scale and rotate inside the frame`,smooth:!0,optionTypes:{zoom:{type:z,range:[.05,8],step:.01,default:1.1,desc:`Scale both axes around the center`},panX:{type:z,range:[-2,2],step:.01,default:0,desc:`Horizontal shift in picture widths`},panY:{type:z,range:[-2,2],step:.01,default:0,desc:`Vertical shift in picture heights`},scaleX:{type:z,range:[.05,4],step:.01,default:1,desc:`Width multiplier`},scaleY:{type:z,range:[.05,4],step:.01,default:1,desc:`Height multiplier`},angle:{type:z,range:[-180,180],step:.5,default:0,desc:`Clockwise turn in degrees`},edges:{type:A,options:[`Mirror`,`Repeat`,`Stretch`,`Empty`].map(e=>({name:e,value:e})),default:`Mirror`,desc:`How to fill the space outside the picture`}},shader:`vec3 shade(vec2 p) {
   vec2 q=turn(-radians(u_angle))*(p-u_res*(0.5+vec2(u_panX,u_panY)));
   vec2 uv=q/(u_res*max(vec2(0.001),u_zoom*vec2(u_scaleX,u_scaleY)))+0.5;
   if(u_edges<0.5) uv=1.0-abs(mod(uv,2.0)-1.0);
   else if(u_edges<1.5) uv=fract(uv);
   else if(u_edges>2.5 && any(notEqual(clamp(uv,0.0,1.0),uv))){seen=0.0;return vec3(0.0);}
   vec4 sampleColor=raw(uv*u_res);
   seen=sampleColor.a;
   return sampleColor.rgb;
 }`});const ea={cells:{type:z,range:[5,2e3],step:1,default:80,desc:`Number of Voronoi cells`},seed:{type:z,range:[0,9999],step:1,default:1729,desc:`Deterministic cell-layout seed`},palette:{type:V,default:t,desc:`Optional output palette and quantization`}},ta={cells:ea.cells.default,seed:ea.seed.default,palette:{...ea.palette.default,options:{levels:256}}},na=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},ra=(e,t,n)=>{let r=new Int32Array(t*n),i=Float64Array.from(e,e=>e.x),a=Float64Array.from(e,e=>e.y),o=new Float64Array(e.length),s=new Int32Array(e.length);for(let c=0;c<n;c+=16){let l=Math.min(c+16,n);for(let n=0;n<t;n+=16){let u=Math.min(n+16,t),d=(n+u-1)/2,f=(c+l-1)/2,p=1/0;for(let t=0;t<e.length;t+=1){let e=(i[t]-d)**2+(a[t]-f)**2;o[t]=e,e<p&&(p=e)}let m=Math.hypot(u-1-d,l-1-f),h=(Math.sqrt(p)+m*2+1e-6)**2,g=0;for(let t=0;t<e.length;t+=1)o[t]<=h&&(s[g++]=t);for(let e=c;e<l;e+=1)for(let o=n;o<u;o+=1){let n=s[0],c=1/0;for(let t=0;t<g;t+=1){let r=i[s[t]]-o,l=a[s[t]]-e,u=r*r+l*l;u<c&&(c=u,n=s[t])}r[e*t+o]=n}}}return r};let ia=null;var aa=P({name:`Voronoi`,func:(e,t=ta)=>{let n=t.palette??ta.palette,r=o(e,!1),i=e.getContext(`2d`),a=r.getContext(`2d`);if(!i||!a)return e;let s=e.width,c=e.height;if(s<1||c<1)return r;let l=i.getImageData(0,0,s,c).data,u=Number.isFinite(t.cells)?Number(t.cells):ta.cells,f=Math.max(1,Math.min(s*c,Math.round(u))),p=Number.isFinite(t.seed)?Math.round(Number(t.seed)):ta.seed,m=na(p),h=Array.from({length:f},()=>({x:m()*s,y:m()*c})),g=[s,c,f,p].join();ia?.key!==g&&(ia={key:g,seedOf:ra(h,s,c)});let _=ia.seedOf,v=new Float64Array(f*4),y=new Uint32Array(f);for(let e=0,t=0;e<_.length;e+=1,t+=4){let n=_[e],r=l[t+3]/255;v[n*4]+=l[t]*r,v[n*4+1]+=l[t+1]*r,v[n*4+2]+=l[t+2]*r,v[n*4+3]+=l[t+3],y[n]+=1}let b=new Uint8ClampedArray(f*4);for(let e=0;e<f;e+=1){let[t,r,i,a]=v.subarray(e*4,e*4+4),o=a/255,s=e=>o>0?Math.round(e/o):0,c=Math.round(a/(y[e]||1)),l=E(n,d(s(t),s(r),s(i),c),n.options);b.set([l[0],l[1],l[2],c],e*4)}let x=new Uint8ClampedArray(l.length),S=new Uint32Array(x.buffer),C=new Uint32Array(b.buffer);for(let e=0;e<S.length;e+=1)S[e]=C[_[e]];return a.putImageData(new ImageData(x,s,c),0,0),r},options:ta,optionTypes:ea,defaults:ta,description:`Deterministic seeded Voronoi cells filled with alpha-aware average source colors`,noWASM:`Averaging the cells writes to a different place for every pixel, which SIMD does not speed up. Which cell a pixel is in is kept from frame to frame.`,noGL:`The average of a cell needs every pixel in it, and a fragment shader cannot add to a sum that others share. The CPU does it in a few milliseconds.`});let oa=null;const sa=(e,t,n,r,i,a,o,s,c,l)=>{let u=H();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>oa||={prog:F(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_amplitudeX`,`u_frequencyX`,`u_amplitudeY`,`u_frequencyY`,`u_phaseX`,`u_phaseY`,`u_diagonal`])})(d),m=j(d);U(f,t,n);let h=O(d,`wave:source`,t,n);return S(d,h,e),B(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_MIN_FILTER,d.LINEAR),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_MAG_FILTER,d.LINEAR),d.uniform1i(p.prog.uniforms.u_source,0),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform1f(p.prog.uniforms.u_amplitudeX,r),d.uniform1f(p.prog.uniforms.u_frequencyX,i),d.uniform1f(p.prog.uniforms.u_amplitudeY,a),d.uniform1f(p.prog.uniforms.u_frequencyY,o),d.uniform1f(p.prog.uniforms.u_phaseX,s),d.uniform1f(p.prog.uniforms.u_phaseY,c),d.uniform1i(p.prog.uniforms.u_diagonal,+!!l)},m),N(f,t,n)},ca={amplitudeX:{type:z,range:[0,100],step:.5,default:10,desc:`Max horizontal displacement in pixels`},frequencyX:{type:z,range:[0,.2],step:.001,default:.02,desc:`Horizontal wave frequency, in radians per pixel (0.02 is a wave every 314 px)`},amplitudeY:{type:z,range:[0,100],step:.5,default:0,desc:`Max vertical displacement in pixels`},frequencyY:{type:z,range:[0,.2],step:.001,default:.02,desc:`Vertical wave frequency, in radians per pixel (0.02 is a wave every 314 px)`},phaseX:{type:z,range:[0,6.28],step:.01,default:0,desc:`Phase offset for horizontal wave (0 to 2pi)`},phaseY:{type:z,range:[0,6.28],step:.01,default:0,desc:`Phase offset for vertical wave (0 to 2pi)`},diagonal:{type:D,default:!1,desc:`Drive waves along diagonal (x+y) instead of axes`},palette:{type:V,default:t,desc:`Optional output palette and quantization`}},la={amplitudeX:ca.amplitudeX.default,frequencyX:ca.frequencyX.default,amplitudeY:ca.amplitudeY.default,frequencyY:ca.frequencyY.default,phaseX:ca.phaseX.default,phaseY:ca.phaseY.default,diagonal:ca.diagonal.default,palette:{...ca.palette.default,options:{levels:256}}};var ua=P({name:`Wave`,func:(e,t=la)=>{let{amplitudeX:n,frequencyX:r,amplitudeY:i,frequencyY:a,phaseX:o,phaseY:s,diagonal:c,palette:l}=t,d=e.width,f=e.height,p=sa(e,d,f,n,r,i,a,o,s,c);if(!p)return e;let h=W(l),g=h?p:u(p,d,f,l);return m(`Wave`,`WebGL2`,`ampX=${n} ampY=${i}${h?``:`+palettePass`}`),g??e},options:la,optionTypes:ca,defaults:la,requiresGL:!0});const da=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform uint  u_seed;
uniform float u_levels;
uniform bool  u_linear;
${cr}
${he}
${_e}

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
`;let fa=null;const pa=(e,t,n,r,i,a,o)=>{let s=H();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>fa||={prog:F(e,da,[`u_source`,`u_res`,`u_seed`,`u_levels`,`u_linear`,...me])})(c),d=j(c);U(l,t,n);let f=O(c,`triangleDither:source`,t,n);return S(c,f,e),B(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.prog.uniforms.u_source,0),c.uniform2f(u.prog.uniforms.u_res,t,n),c.uniform1ui(u.prog.uniforms.u_seed,r>>>0),c.uniform1f(u.prog.uniforms.u_levels,i),pe(c,u.prog.uniforms,a),c.uniform1i(u.prog.uniforms.u_linear,+!!o)},d),N(l,t,n)},ma={seed:{type:z,range:[0,999],step:1,default:42,desc:`Noise pattern. The same seed always produces the same grain.`},animateNoise:{type:D,default:!0,desc:`Re-roll the grain each frame so video shimmers. Off holds one static pattern.`},palette:{type:V,default:t,desc:`Palette and quantization applied to the triangular noise threshold`}},ha={seed:ma.seed.default,animateNoise:ma.animateNoise.default,palette:ma.palette.default},ga=e=>{let t=e>>>0;return t^=t>>>16,t=Math.imul(t,0x7feb352d),t^=t>>>15,t=Math.imul(t,0x846ca68b),(t^=t>>>16)>>>0};var _a=P({name:`Triangle dither`,func:(e,t=ha)=>{let{palette:n}=t,r=e.width,i=e.height,a=n?.options?.levels??256,o=ge(n),s=t.animateNoise!==!1&&typeof t._frameIndex==`number`?t._frameIndex:0,c=ga((t.seed??ha.seed)+s*0x9e3779b1)||1,l=pa(e,r,i,c,a,o,t._linearize===!0);return l?(m(`Triangle dither`,`WebGL2`,o?`colors=${o.length}`:`levels=${a}`),l):e},options:ha,optionTypes:ma,defaults:ha,temporal:!0,requiresGL:!0});const eo={WHITE:[205,225,255],GREEN:[80,255,140],AMBER:[255,176,60]},to={beam:{type:A,options:[{name:`White`,value:`WHITE`,desc:`Blue-white, like Asteroids and the Vectrex.`},{name:`Green`,value:`GREEN`,desc:`Like an oscilloscope or radar screen.`},{name:`Amber`,value:`AMBER`,desc:`Like an old computer terminal.`},{name:`Image colors`,value:`IMAGE`,desc:`A color display, like Tempest.`}],default:`WHITE`,desc:`Color of the lines`},levels:{type:z,range:[1,10],step:1,default:4,desc:`How many shades of the image get an outline`},detail:{type:z,range:[60,400],step:10,default:200,desc:`How finely the image is traced`},straightness:{type:z,range:[0,5],step:.1,default:.8,desc:`Higher draws fewer, longer strokes, for a more angular look`},shortest:{type:z,range:[0,60],step:1,default:14,desc:`Leaves out outlines shorter than this, such as specks and noise`},contrast:{type:z,range:[0,1],step:.05,default:.7,desc:`Higher dims the outlines of soft edges, and keeps hard ones bright`},width:{type:z,range:[.5,4],step:.1,default:1.2,desc:`Thickness of the beam`},glow:{type:z,range:[0,2],step:.05,default:.8,desc:`Light that spreads around the lines`},corners:{type:z,range:[0,1],step:.05,default:.5,desc:`Bright dots where the beam slows down to turn`},wobble:{type:z,range:[0,1],step:.05,default:.1,desc:`How much the corners tremble from frame to frame`},trail:{type:z,range:[0,.95],step:.05,default:.6,desc:`How long moving lines linger on the screen`}},no={beam:to.beam.default,levels:to.levels.default,detail:to.detail.default,straightness:to.straightness.default,shortest:to.shortest.default,contrast:to.contrast.default,width:to.width.default,glow:to.glow.default,corners:to.corners.default,wobble:to.wobble.default,trail:to.trail.default},ro=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},io=(e,t,n)=>{let r=(e,t,n,r)=>{let i=new Float32Array(e.length);for(let a=0;a<e.length;a+=1){let o=r(a),s=o>0?e[a-t]:e[a],c=o<n-1?e[a+t]:e[a];i[a]=(s+e[a]*2+c)/4}return i},i=e;for(let e=0;e<2;e+=1)i=r(i,1,t,e=>e%t),i=r(i,t,n,e=>Math.floor(e/t));return i},ao=e=>{let t=0;for(let n=2;n<e.length;n+=2)t+=Math.hypot(e[n]-e[n-2],e[n+1]-e[n-1]);return t};var oo=P({name:`Vector Display`,func:(e,t=no)=>{let n={...no,...t},{width:r,height:a}=e,s=o(e,!1),c=s.getContext(`2d`,{willReadFrequently:!1});if(!c)return e;let u=Math.min(1,n.detail/Math.max(r,a)),d=Math.max(2,Math.round(r*u)),f=Math.max(2,Math.round(a*u)),h=i(d,f),g=h.getContext(`2d`,{willReadFrequently:!0});g.fillStyle=`#000`,g.fillRect(0,0,d,f),g.imageSmoothingQuality=`medium`,g.drawImage(e,0,0,d,f);let _=g.getImageData(0,0,d,f).data;w(h);let v=new Float32Array(d*f);for(let e=0;e<v.length;e+=1)v[e]=(_[e*4]*.2126+_[e*4+1]*.7152+_[e*4+2]*.0722)/255;let y=io(v,d,f),b=Float32Array.from(y).sort(),x=b[Math.floor(b.length*.02)],S=b[Math.floor((b.length-1)*.98)];S-x<.01&&(x=b[0],S=b[b.length-1]);let C=Math.max(.5,n.width*Math.max(r,a)/900),T=ro((n._frameIndex??0)*7919+17),E=r/(d-1),D=a/(f-1),O=eo[n.beam],k=0;c.fillStyle=`#000`,c.fillRect(0,0,r,a),c.globalCompositeOperation=`lighter`,c.lineWidth=C,c.lineCap=`round`,c.lineJoin=`round`;let A=S-x<.01?0:Math.round(n.levels);for(let e=0;e<A;e+=1){let t=x+(S-x)*(e+.5)/A;for(let e of p(y,d,f,t)){if(ao(e)<n.shortest)continue;let t=0,r=[0,0,0],i=0;for(let n=0;n<e.length;n+=6){let a=Math.min(d-2,Math.max(1,Math.round(e[n]))),o=Math.min(f-2,Math.max(1,Math.round(e[n+1]))),s=Math.max(0,o)*d+Math.max(0,a),c=(y[s+1]??0)-(y[s-1]??0),l=(y[s+d]??0)-(y[s-d]??0);t+=Math.hypot(c,l);let u=Math.min(f-1,Math.max(0,o+Math.sign(l)*2))*d+Math.min(d-1,Math.max(0,a+Math.sign(c)*2));for(let e=0;e<3;e+=1)r[e]+=_[u*4+e];i+=1}let a=Math.min(1,t/i/.16),o=1-n.contrast*(1-a);if(o<.04)continue;let s=Math.max(1,...r),[u,p,m]=O??r.map(e=>35+220*e/s),h=`rgb(${u*o}, ${p*o}, ${m*o})`,g=l(e,n.straightness),v=n.wobble*C*1.5;for(let e=0;e<g.length;e+=2)g[e]=g[e]*E+(T()-.5)*v,g[e+1]=g[e+1]*D+(T()-.5)*v;c.strokeStyle=h,c.beginPath(),c.moveTo(g[0],g[1]);for(let e=2;e<g.length;e+=2)c.lineTo(g[e],g[e+1]);if(c.stroke(),n.corners>0){c.globalAlpha=n.corners,c.fillStyle=h,c.beginPath();let e=C*(.6+.5*n.corners);for(let t=0;t<g.length;t+=2)c.moveTo(g[t]+e,g[t+1]),c.arc(g[t],g[t+1],e,0,Math.PI*2);c.fill(),c.globalAlpha=1}k+=1}}if(n.glow>0){let e=o(s,!0);c.imageSmoothingQuality=`high`;for(let[t,o]of[[3,.75],[12,.6]]){let s=Math.max(1,C*t),l=i(Math.max(1,Math.round(r/s)),Math.max(1,Math.round(a/s))),u=l.getContext(`2d`);u.imageSmoothingQuality=`high`,u.drawImage(e,0,0,l.width,l.height);for(let e=n.glow*o*2;e>0;--e)c.globalAlpha=Math.min(1,e),c.drawImage(l,0,0,r,a);w(l)}c.globalAlpha=1}let j=n._isAnimating?n._prevOutput:null;if(n.trail>0&&j?.length===r*a*4){let e=c.getImageData(0,0,r,a),t=e.data;for(let e=0;e<t.length;e+=4)for(let r=0;r<3;r+=1){let i=j[e+r]*n.trail|0;i>t[e+r]&&(t[e+r]=i)}c.putImageData(e,0,0)}return c.globalCompositeOperation=`source-over`,m(`Vector Display`,`JS`,`strokes=${k}`),s},optionTypes:to,options:no,defaults:no,description:`Redraws the image with glowing beam strokes, like a Vectrex or Asteroids screen`,temporal:!0,history:{prevOutput:!0},noGL:`Joining outlines into strokes follows each line from point to point, which a fragment shader can't do`,noWASM:`Most of the time goes to Canvas2D strokes`});const so={FULL:`FULL`,CORNER:`CORNER`},co={IMAGE:`IMAGE`,GREEN:`GREEN`},lo=[70,255,130],uo={layout:{type:A,options:[{name:`Full frame`,value:so.FULL,desc:`The scope replaces the image.`},{name:`Corner`,value:so.CORNER,desc:`A small scope on top of the image.`}],default:so.FULL,desc:`Where the scope is drawn`},size:{type:z,range:[.2,.8],step:.05,default:.4,desc:`Scope size, as a share of the image's shorter side`,visibleWhen:e=>e.layout===so.CORNER},trace:{type:A,options:[{name:`Image colors`,value:co.IMAGE,desc:`Each point glows in its own color.`},{name:`Green`,value:co.GREEN,desc:`A single green beam, as on a CRT scope.`}],default:co.IMAGE,desc:`Color of the trace`},zoom:{type:z,range:[1,5],step:.1,default:1,desc:`Magnifies the center, to read images with little color`},intensity:{type:z,range:[.1,5],step:.1,default:1,desc:`Brightness of the trace`},skinLine:{type:D,default:!0,desc:`Shows the line that skin tones of every shade fall close to`}},fo={layout:uo.layout.default,size:uo.size.default,trace:uo.trace.default,zoom:uo.zoom.default,intensity:uo.intensity.default,skinLine:uo.skinLine.default};var po=P({name:`Vectorscope`,func:(e,t=fo)=>{let{layout:n,size:r,trace:i,zoom:a,intensity:s,skinLine:c}={...fo,...t},l=n===so.CORNER,u=o(e,l),d=u.getContext(`2d`);if(!d)return e;let{width:f,height:p}=e,h=Math.min(f,p),v=l?h*r:h,y=l?h*.03:0,b=l?f-v-y:0,x=l?p-v-y:0,S=l?v:f,C=l?v:p,w=b+S/2,T=x+C/2,E=v*.44,D=Math.max(1,v/480);d.fillStyle=l?`rgba(6, 8, 7, 0.88)`:`#060807`,d.fillRect(b,x,S,C),ee(d,g(e),{cx:w,cy:T,radius:E},{zoom:a,intensity:s,tint:i===co.GREEN?lo:null,useGL:t._webglAcceleration!==!1});let O=e=>`rgba(196, 214, 200, ${e})`;d.lineWidth=D,d.strokeStyle=O(.55),d.beginPath(),d.arc(w,T,E,0,Math.PI*2);for(let e=0;e<360;e+=10){let t=e*Math.PI/180,n=E*(e%30==0?.95:.975);d.moveTo(w+Math.cos(t)*n,T+Math.sin(t)*n),d.lineTo(w+Math.cos(t)*E,T+Math.sin(t)*E)}if(d.stroke(),d.strokeStyle=O(.25),d.beginPath(),d.moveTo(w-E,T),d.lineTo(w+E,T),d.moveTo(w,T-E),d.lineTo(w,T+E),d.stroke(),c){let e=Math.atan2(-Math.sin(123*Math.PI/180),Math.cos(123*Math.PI/180));d.strokeStyle=`rgba(255, 190, 140, 0.7)`,d.beginPath(),d.moveTo(w,T),d.lineTo(w+Math.cos(e)*E,T+Math.sin(e)*E),d.stroke()}let k=v*.028;d.font=`500 ${k}px ui-monospace, Menlo, Consolas, monospace`,d.textBaseline=`middle`,d.textAlign=`center`;for(let{label:e,rgb:t}of te){let n=_(t[0]*.75,t[1]*.75,t[2]*.75),r=n.x*a,i=n.y*a;if(Math.hypot(r,i)>.92)continue;let o=v*.018;if(d.strokeStyle=O(.8),d.strokeRect(w+r*E-o,T+i*E-o,o*2,o*2),k<6)continue;let s=1+(o*2.2+k*.6)/(Math.hypot(r,i)*E);d.fillStyle=O(.9),d.fillText(e,w+r*s*E,T+i*s*E)}return m(`Vectorscope`,`JS`,`zoom=${a}`),u},optionTypes:uo,options:fo,defaults:fo,description:`Plots the image's hues and color strength on a broadcast vectorscope`});let mo=null;const ho=(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m)=>{let h=H();if(!h)return null;let{gl:g,canvas:_}=h,v=(e=>mo||={cell:F(e,`#version 300 es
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
`,[`u_source`,`u_srcRes`,`u_cellRes`,`u_cellW`,`u_cellH`,`u_threshold`]),render:F(e,`#version 300 es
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
`,[`u_source`,`u_cellMap`,`u_srcRes`,`u_cellMapRes`,`u_cellW`,`u_cellH`,`u_blockW`,`u_blockH`,`u_blockGap`,`u_threshold`,`u_columns`,`u_rows`,`u_bitErrorRate`,`u_burstErrors`,`u_concealment`,`u_seed`])})(g),y=j(g),b=O(g,`teletext:source`,t,n);S(g,b,e);let x=O(g,`teletext:cellMap`,r*2,c);return B(g,x,r*2,c,v.cell,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,b.tex),g.uniform1i(v.cell.uniforms.u_source,0),g.uniform2f(v.cell.uniforms.u_srcRes,t,n),g.uniform2f(v.cell.uniforms.u_cellRes,r*2,c),g.uniform1f(v.cell.uniforms.u_cellW,o),g.uniform1f(v.cell.uniforms.u_cellH,s),g.uniform1f(v.cell.uniforms.u_threshold,i)},y),U(_,t,n),B(g,null,t,n,v.render,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,b.tex),g.uniform1i(v.render.uniforms.u_source,0),g.activeTexture(g.TEXTURE1),g.bindTexture(g.TEXTURE_2D,x.tex),g.uniform1i(v.render.uniforms.u_cellMap,1),g.uniform2f(v.render.uniforms.u_srcRes,t,n),g.uniform2f(v.render.uniforms.u_cellMapRes,r*2,c),g.uniform1f(v.render.uniforms.u_cellW,o),g.uniform1f(v.render.uniforms.u_cellH,s),g.uniform1f(v.render.uniforms.u_blockW,l),g.uniform1f(v.render.uniforms.u_blockH,u),g.uniform1f(v.render.uniforms.u_blockGap,a),g.uniform1f(v.render.uniforms.u_threshold,i),g.uniform1i(v.render.uniforms.u_columns,r),g.uniform1i(v.render.uniforms.u_rows,c),g.uniform1f(v.render.uniforms.u_bitErrorRate,d),g.uniform1f(v.render.uniforms.u_burstErrors,f),g.uniform1i(v.render.uniforms.u_concealment,p),g.uniform1f(v.render.uniforms.u_seed,m)},y),N(_,t,n)},go={columns:{type:z,range:[20,80],step:1,default:40,desc:`Character grid width`},standardPage:{type:D,default:!0,desc:`Use ETSI System B's 24-row geometry while the column count remains 40`},threshold:{type:z,range:[0,255],step:1,default:128,desc:`Luminance threshold per block cell`},blockGap:{type:z,range:[0,3],step:1,default:1,desc:`Pixel gap between character blocks`},bitErrorRate:{type:z,range:[0,.05],step:1e-4,default:.002,desc:`Transmission bit error probability before Hamming/parity decoding`},burstErrors:{type:z,range:[0,1],step:.01,default:.12,desc:`Correlate data errors into horizontal packet bursts`},concealment:{type:A,options:[{name:`Blank bad data`,value:`BLANK`},{name:`Repeat prior row`,value:`REPEAT`},{name:`Show corrupt mosaics`,value:`CORRUPT`}],default:`BLANK`,desc:`Decoder response to uncorrectable packet addresses and parity failures`},randomSeed:{type:z,range:[0,9999],step:1,default:706,desc:`Deterministic System B packet-channel seed`},palette:{type:V,default:t,desc:`Optional output palette quantization`}},_o={columns:go.columns.default,standardPage:go.standardPage.default,threshold:go.threshold.default,blockGap:go.blockGap.default,bitErrorRate:go.bitErrorRate.default,burstErrors:go.burstErrors.default,concealment:go.concealment.default,randomSeed:go.randomSeed.default,palette:{...go.palette.default,options:{levels:8}}},es=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},ts=(e,t,n)=>{let r=Math.max(1,Math.floor(es(e,1,1,2**53-1))),i=Math.max(1,Math.floor(es(t,1,1,2**53-1))),a=Math.round(es(n.columns,_o.columns,20,80)),o=n.standardPage!==!1&&a===40,s=o?40:a,c=Math.max(1,r/s),l=o?Math.max(1,Math.ceil(i/24)):Math.max(1,Math.round(10/12*c));return{columns:s,rows:o?24:Math.ceil(i/l),cellW:c,cellH:l,blockW:Math.max(.5,c/2),blockH:Math.max(1/3,l/3),standardPage:o}};var ns=P({name:`Teletext`,func:(e,t=_o)=>{let n=e.width,r=e.height;if(n<1||r<1)return e;let i=es(t.threshold,_o.threshold,0,255),a=Math.round(es(t.blockGap,_o.blockGap,0,3)),o=t.palette??_o.palette,{columns:s,rows:c,cellW:l,cellH:d,blockW:f,blockH:p}=ts(n,r,t),h=ho(e,n,r,s,i,a,l,d,c,f,p,es(t.bitErrorRate,_o.bitErrorRate,0,.05),es(t.burstErrors,_o.burstErrors,0,1),t.concealment===`REPEAT`?1:t.concealment===`CORRUPT`?2:0,es(t.randomSeed,_o.randomSeed,0,9999));if(!h)return e;let g=W(o),_=g?h:u(h,n,r,o);return m(`Teletext`,`WebGL2`,`System B ${s}x${c} ber=${es(t.bitErrorRate,_o.bitErrorRate,0,.05)}${g?``:`+palettePass`}`),_??e},options:_o,optionTypes:go,defaults:_o,description:`ETSI System B alphamosaics with 45-byte packet, Hamming-address and odd-parity channel faults`,requiresGL:!0});const rs=`IRONBOW`,is=`RAINBOW`,as=`WHITE_HOT`,os=`BLACK_HOT`,ss={[rs]:[[0,0,0],[20,0,80],[80,0,120],[160,0,100],[220,60,20],[255,180,0],[255,255,100],[255,255,255]],[is]:[[0,0,40],[0,0,200],[0,180,255],[0,220,80],[200,220,0],[255,120,0],[255,0,0],[255,255,255]],[as]:[[0,0,0],[30,30,30],[80,80,80],[130,130,130],[180,180,180],[220,220,220],[255,255,255]],[os]:[[255,255,255],[220,220,220],[180,180,180],[130,130,130],[80,80,80],[30,30,30],[0,0,0]]},cs={colormap:{type:A,options:[{name:`Ironbow`,value:rs},{name:`Rainbow`,value:is},{name:`White Hot`,value:as},{name:`Black Hot`,value:os}],default:rs,desc:`Display palette applied to the visible-luminance proxy`},level:{type:z,range:[0,1],step:.01,default:.5,desc:`Center of the visible-proxy display window`},span:{type:z,range:[.05,1],step:.01,default:.8,desc:`Width of the visible-proxy display window`},contrast:{type:z,range:[.5,3],step:.05,default:1.2,desc:`Display contrast after level/span mapping; not temperature contrast`},sensorWidth:{type:z,range:[40,640],step:40,default:160,desc:`Horizontal proxy-sensor resolution; cells remain square`},noiseAmount:{type:z,range:[0,.15],step:.005,default:.015,desc:`Frame-varying sensor read noise`},fixedPatternNoise:{type:z,range:[0,.1],step:.005,default:.01,desc:`Stable per-detector response variation`},crosshair:{type:D,default:!0,desc:`Show a center aiming reticle without a temperature readout`},animSpeed:{type:z,rate:!0,range:[1,30],step:1,default:15,desc:`Preview refresh rate for changing sensor noise`},animate:{type:T,label:`Animate`,toggle:!0,desc:`Start or stop live sensor-noise preview`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)}},palette:{type:V,default:t,desc:`Optional output palette quantization`}},ls={colormap:cs.colormap.default,level:cs.level.default,span:cs.span.default,contrast:cs.contrast.default,sensorWidth:cs.sensorWidth.default,noiseAmount:cs.noiseAmount.default,fixedPatternNoise:cs.fixedPatternNoise.default,crosshair:cs.crosshair.default,animSpeed:cs.animSpeed.default,palette:{...cs.palette.default,options:{levels:256}}};let us=null;const ds=(e,t)=>{let n=Math.min(1,Math.max(0,t))*(e.length-1),r=Math.min(e.length-1,Math.floor(n)),i=Math.min(e.length-1,r+1),a=n-r;return[0,1,2].map(t=>e[r][t]+(e[i][t]-e[r][t])*a)};var fs=P({name:`Thermal camera`,func:(e,t=ls)=>{let{colormap:n,level:r,span:i,contrast:a,sensorWidth:o,noiseAmount:s,fixedPatternNoise:c,crosshair:l,palette:d}={...ls,...t},f=e.width,p=e.height,h=H();if(!h)return e;let{gl:g,canvas:_}=h,v=(e=>(us||={thermal:F(e,`#version 300 es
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
uniform vec3 u_stops[8];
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
`,[`u_source`,`u_res`,`u_level`,`u_span`,`u_contrast`,`u_sensorWidth`,`u_noise`,`u_fixedPatternNoise`,`u_frameSeed`,`u_stopCount`,`u_stops[0]`,`u_crosshair`,`u_hotColor`])}).thermal)(g),y=j(g),b=ss[n]??ss[rs],x=Math.min(8,b.length),C=/* @__PURE__ */ new Float32Array(24);for(let e=0;e<x;e+=1)C[e*3]=b[e][0]/255,C[e*3+1]=b[e][1]/255,C[e*3+2]=b[e][2]/255;let w=ds(b,.85);U(_,f,p);let T=O(g,`thermalCamera:source`,f,p);S(g,T,e),B(g,null,f,p,v,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,T.tex),g.uniform1i(v.uniforms.u_source,0),g.uniform2f(v.uniforms.u_res,f,p),g.uniform1f(v.uniforms.u_level,r),g.uniform1f(v.uniforms.u_span,i),g.uniform1f(v.uniforms.u_contrast,a),g.uniform1f(v.uniforms.u_sensorWidth,o),g.uniform1f(v.uniforms.u_noise,s),g.uniform1f(v.uniforms.u_fixedPatternNoise,c),g.uniform1f(v.uniforms.u_frameSeed,(t._frameIndex??0)%256*7919+31337),g.uniform1i(v.uniforms.u_stopCount,x),g.uniform3fv(v.uniforms[`u_stops[0]`],C),g.uniform1i(v.uniforms.u_crosshair,+!!l),g.uniform3f(v.uniforms.u_hotColor,w[0]/255,w[1]/255,w[2]/255)},y);let E=N(_,f,p);if(!E)return e;let D=W(d),k=D?E:u(E,f,p,d);return m(`Thermal camera`,`WebGL2`,`visible-proxy ${o}px ${n}${D?``:`+palettePass`}`),k??e},options:ls,optionTypes:cs,defaults:ls,description:`Visible-RGB luminance proxy—not emitted-IR temperature—through a low-resolution thermal-camera display`,temporal:!0,requiresGL:!0});const ps={fanAngle:{type:z,range:[30,150],step:1,default:70,desc:`Convex-probe sector angle`},speckle:{type:z,range:[0,1],step:.01,default:.4,desc:`Correlated Rayleigh-envelope speckle strength`},brightness:{type:z,range:[0,3],step:.05,default:2.5,desc:`B-mode receive gain after depth attenuation`},scanLines:{type:D,default:!0,desc:`Reveal subtle radial beam sampling lines`},markers:{type:D,default:!1,desc:`Show illustrative measurement crosses`},animSpeed:{type:z,rate:!0,range:[1,30],step:1,default:12,desc:`Speckle refresh rate in frames per second`},animate:{type:T,label:`Animate`,toggle:!0,desc:`Start or stop the changing speckle realization`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)}},palette:{type:V,default:t,desc:`Optional palette mapping after B-mode display compression`}},ms={fanAngle:ps.fanAngle.default,speckle:ps.speckle.default,brightness:ps.brightness.default,scanLines:ps.scanLines.default,markers:ps.markers.default,animSpeed:ps.animSpeed.default,palette:{...ps.palette.default,options:{levels:256}}},hs=(e,t,n)=>{let r=Math.sin(e*127.1+t*311.7+n*74.7)*43758.5453;return r-Math.floor(r)},gs=(e,t,n)=>{let r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i,s=a*a*(3-2*a),c=o*o*(3-2*o),l=hs(r,i,n)*(1-s)+hs(r+1,i,n)*s,u=hs(r,i+1,n)*(1-s)+hs(r+1,i+1,n)*s;return l*(1-c)+u*c};let _s=null;var ec=P({name:`Ultrasound`,func:(e,t=ms)=>{let n={...ms,...t},r={...n,fanAngle:I(n.fanAngle,ms.fanAngle,30,150),speckle:I(n.speckle,ms.speckle,0,1),brightness:I(n.brightness,ms.brightness,0,3),scanLines:k(n.scanLines,ms.scanLines),markers:k(n.markers,ms.markers),animSpeed:I(n.animSpeed,ms.animSpeed,1,30,!0),palette:ne(n.palette,ms.palette)},{fanAngle:i,speckle:s,brightness:c,scanLines:l,markers:f,palette:p}=r,h=r._frameIndex||0,g=e.width,_=e.height,y=i/2*Math.PI/180,x=_*.08,C=_*.95,w=Math.max(3,Math.floor(Math.min(g,_)*.015)),T=[[Math.floor(g*.35),Math.floor(_*.4)],[Math.floor(g*.65),Math.floor(_*.4)],[Math.floor(g*.5),Math.floor(_*.7)]];if(pn()&&r._webglAcceleration!==!1){let t=H();if(t){let{gl:n,canvas:r}=t,a=(e=>_s||={us:F(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_halfAngleRad`,`u_speckle`,`u_brightness`,`u_scanLines`,`u_numBeams`,`u_minRadius`,`u_maxRadius`,`u_seed`,`u_markers`,`u_markerSize`,`u_showMarkers`])})(n),o=j(n);U(r,g,_);let d=O(n,`ultrasound:source`,g,_);S(n,d,e),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.LINEAR);let v=/* @__PURE__ */ new Float32Array(6);for(let e=0;e<3;e++)v[e*2]=T[e][0],v[e*2+1]=T[e][1];B(n,null,g,_,a.us,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,d.tex),n.uniform1i(a.us.uniforms.u_source,0),n.uniform2f(a.us.uniforms.u_res,g,_),n.uniform1f(a.us.uniforms.u_halfAngleRad,y),n.uniform1f(a.us.uniforms.u_speckle,s),n.uniform1f(a.us.uniforms.u_brightness,c),n.uniform1i(a.us.uniforms.u_scanLines,+!!l),n.uniform1i(a.us.uniforms.u_numBeams,128),n.uniform1f(a.us.uniforms.u_minRadius,x),n.uniform1f(a.us.uniforms.u_maxRadius,C),n.uniform1f(a.us.uniforms.u_seed,(h*7919+31337)%1e6*.001),n.uniform2fv(a.us.uniforms.u_markers,v),n.uniform1f(a.us.uniforms.u_markerSize,w),n.uniform1i(a.us.uniforms.u_showMarkers,+!!f)},o);let b=N(r,g,_);if(b){let e=W(p),t=e?b:u(b,g,_,p);if(t)return m(`Ultrasound`,`WebGL2`,`fanAngle=${i}${e?``:`+palettePass`}`),t}}}b(`Ultrasound`,!1,`fallback JS`);let E=o(e,!1),D=e.getContext(`2d`),A=E.getContext(`2d`);if(!D||!A)return e;let M=D.getImageData(0,0,g,_).data,P=new Uint8ClampedArray(M.length),ee=g/2,te=new Float32Array(g*_);for(let e=0;e<_;e++)for(let t=0;t<g;t++){let n=L(t,e,g);te[e*g+t]=(M[n]*.2126+M[n+1]*.7152+M[n+2]*.0722)/255*(M[n+3]/255)}let R=(e,t)=>{let n=Math.max(0,Math.min(g-1,e)),r=Math.max(0,Math.min(_-1,t)),i=Math.floor(n),a=Math.floor(r),o=Math.min(g-1,i+1),s=Math.min(_-1,a+1),c=n-i,l=r-a;return te[a*g+i]*(1-c)*(1-l)+te[a*g+o]*c*(1-l)+te[s*g+i]*(1-c)*l+te[s*g+o]*c*l};for(let e=0;e<_;e++)for(let t=0;t<g;t++){let n=L(t,e,g),r=t-ee,i=+e,o=Math.sqrt(r*r+i*i),u=Math.atan2(r,i);if(Math.abs(u)>y||o<x||o>C){a(P,n,0,0,0,M[n+3]);continue}let f=(u+y)/(2*y),m=f*127,b=Math.max(0,Math.min(1,(o-x)/Math.max(1,C-x))),S=f*(g-1),w=b*(_-1),T=lt(R(S,w),R(S,w-1.5),R(S,w+1.5),R(S-1.5,w),R(S+1.5,w))*ut(b)*c,E=gs(m*.42,b*_*.24,h*7919+31337);if(T*=dt(E,s),l){let e=Math.abs(m-Math.round(m)),t=1+.12*Math.exp(-e*e*120);T*=t}T=Math.max(0,Math.min(1,T)),T=Math.log(1+18*T)/Math.log(19);let D=T*T,O=Math.round(T*(200+55*D)),k=Math.round(T*(180+40*D)),A=Math.round(T*(120-40*D)),j=v(p,d(O,k,A,M[n+3]),p.options,!1);a(P,n,j[0],j[1],j[2],M[n+3])}let z=[220,220,100];if(f)for(let[e,t]of T){let n=e-ee,r=+t;if(!(Math.atan2(Math.abs(n),r)>y)){for(let n=-w;n<=w;n++){let r=e+n;if(r<0||r>=g)continue;let i=L(r,t,g);a(P,i,z[0],z[1],z[2],M[i+3])}for(let n=-w;n<=w;n++){let r=t+n;if(r<0||r>=_)continue;let i=L(e,r,g);a(P,i,z[0],z[1],z[2],M[i+3])}}}return A.putImageData(new ImageData(P,g,_),0,0),E},options:ms,optionTypes:ps,defaults:ms,description:`Source-derived acoustic-impedance proxy rendered as a convex B-mode sector with boundary echoes, depth attenuation, and correlated speckle`,temporal:!0});const tc={scale:{type:z,range:[5,200],step:5,default:50,desc:`Turbulence noise feature size`},strength:{type:z,range:[0,100],step:1,default:20,desc:`Pixel displacement distance`},octaves:{type:z,range:[1,6],step:1,default:3,desc:`Fractal detail layers`},seed:{type:z,range:[0,999],step:1,default:42,desc:`Random seed for noise pattern`},palette:{type:V,default:t,desc:`Optional output palette and quantization`}},nc={scale:tc.scale.default,strength:tc.strength.default,octaves:tc.octaves.default,seed:tc.seed.default,palette:{...tc.palette.default,options:{levels:256}}};let rc=null;const ic=(e,t,n)=>{let r=n+Math.imul(e,374761393)+Math.imul(t,668265263)>>>0,i=Math.imul(r^r>>>13,0x4bf19f61)>>>0;return((i^i>>>16)>>>0)/0xffffffff},ac=(e,t,n)=>{let r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i,s=a*a*(3-2*a),c=o*o*(3-2*o),l=ic(r,i,n)*2-1,u=ic(r+1,i,n)*2-1,d=ic(r,i+1,n)*2-1,f=ic(r+1,i+1,n)*2-1;return l*(1-s)*(1-c)+u*s*(1-c)+d*(1-s)*c+f*s*c},oc=(e,t,n,r)=>{let i=0,a=1,o=1,s=0;for(let c=0;c<n;c++)i+=ac(e*o,t*o,r+c*1e3)*a,s+=a,a*=.5,o*=2;return i/s};var sc=P({name:`Turbulence`,func:(e,t=nc)=>{let{scale:n,strength:r,octaves:i,seed:s,palette:c}=t,l=e.width,f=e.height;if(pn()&&t._webglAcceleration!==!1){let t=H();if(t){let{gl:a,canvas:o}=t,d=(e=>rc||={turb:F(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_scale`,`u_strength`,`u_octaves`,`u_seed`,`u_levels`])})(a),p=j(a);U(o,l,f);let h=O(a,`turbulence:source`,l,f);S(a,h,e),B(a,null,l,f,d.turb,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,h.tex),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR),a.uniform1i(d.turb.uniforms.u_source,0),a.uniform2f(d.turb.uniforms.u_res,l,f),a.uniform1f(d.turb.uniforms.u_scale,n),a.uniform1f(d.turb.uniforms.u_strength,r),a.uniform1i(d.turb.uniforms.u_octaves,Math.max(1,Math.min(6,Math.round(i)))),a.uniform1ui(d.turb.uniforms.u_seed,Math.abs(s|0)>>>0);let e=W(c),t=c.options;a.uniform1f(d.turb.uniforms.u_levels,e?t?.levels??256:256)},p);let g=N(o,l,f);if(g){let e=W(c),t=e?g:u(g,l,f,c);if(t)return m(`Turbulence`,`WebGL2`,`scale=${n} oct=${i}${e?``:`+palettePass`}`),t}}}b(`Turbulence`,!1,`fallback JS`);let p=o(e,!1),h=e.getContext(`2d`),g=p.getContext(`2d`);if(!h||!g)return e;let _=h.getImageData(0,0,l,f).data,y=new Uint8ClampedArray(_.length);for(let e=0;e<f;e++)for(let t=0;t<l;t++){let o=t/n,u=e/n,p=oc(o,u,i,s)*r,m=oc(o,u,i,s+500)*r,h=t+p,g=e+m,b=Math.floor(h),x=Math.floor(g),S=h-b,C=g-x,w=e=>{let t=(t,n)=>_[L(Math.max(0,Math.min(l-1,t)),Math.max(0,Math.min(f-1,n)),l)+e];return t(b,x)*(1-S)*(1-C)+t(b+1,x)*S*(1-C)+t(b,x+1)*(1-S)*C+t(b+1,x+1)*S*C},T=L(t,e,l),E=v(c,d(Math.round(w(0)),Math.round(w(1)),Math.round(w(2)),Math.round(w(3))),c.options,!1);a(y,T,E[0],E[1],E[2],Math.round(w(3)))}return g.putImageData(new ImageData(y,l,f),0,0),p},optionTypes:tc,options:nc,defaults:nc});let cc=null;const lc=(e,t,n,r,i,a)=>{let o=H();if(!o)return null;let{gl:s,canvas:c}=o,l=(e=>cc||={prog:F(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_scale`,`u_fadeGradient`,`u_dotDensity`])})(s),u=j(s);U(c,t,n);let d=O(s,`thermalPrinter:source`,t,n);return S(s,d,e),B(s,null,t,n,l.prog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,d.tex),s.uniform1i(l.prog.uniforms.u_source,0),s.uniform2f(l.prog.uniforms.u_res,t,n),s.uniform1f(l.prog.uniforms.u_scale,r),s.uniform1f(l.prog.uniforms.u_fadeGradient,i),s.uniform1f(l.prog.uniforms.u_dotDensity,a)},u),N(c,t,n)},uc={resolution:{type:z,range:[50,400],step:10,default:200,desc:`Print resolution in pixels wide`},fadeGradient:{type:z,range:[0,1],step:.05,default:.3,desc:`Thermal fade toward paper edges`},dotDensity:{type:z,range:[0,1],step:.05,default:.8,desc:`Heat/density response of each fixed print-head dot`},palette:{type:V,default:t,desc:`Optional output palette; defaults to binary receipt-paper tones`}},dc={resolution:uc.resolution.default,fadeGradient:uc.fadeGradient.default,dotDensity:uc.dotDensity.default,palette:{...uc.palette.default,options:{levels:2}}};var fc=P({name:`Thermal Printer`,func:(e,t=dc)=>{let{resolution:n=dc.resolution,fadeGradient:r=dc.fadeGradient,dotDensity:i=dc.dotDensity,palette:a=dc.palette}=t,o=e.width,s=e.height,c=Math.max(1,Math.round(o/n)),l=lc(e,o,s,c,r,i);if(!l)return e;let d=W(a),f=d?l:u(l,o,s,a);return m(`Thermal Printer`,`WebGL2`,`res=${n} density=${i}${d?``:`+palettePass`}`),f??e},optionTypes:uc,options:dc,defaults:dc,description:`Static direct-thermal receipt print on a discrete line-head dot lattice with density response and edge fading`,requiresGL:!0});const X={BAYER_8X8:`BAYER_8X8`,BAYER_16X16:`BAYER_16X16`,HALFTONE_DOT:`HALFTONE_DOT`,DIAGONAL:`DIAGONAL`,CROSS:`CROSS`,DIAMOND:`DIAMOND`},pc=(()=>{let e=/* @__PURE__ */ new Float32Array(64),t=(e,n,r)=>{if(r===1)return 0;let i=r>>1;return[0,2,3,1][+(e>=i)+(n>=i?2:0)]+4*t(e%i,n%i,i)};for(let n=0;n<8;n++)for(let r=0;r<8;r++)e[n*8+r]=t(r,n,8)/64;return e})(),mc=e=>{let t=/* @__PURE__ */ new Map;for(let n of e)t.set(n,(t.get(n)??0)+1);let n=/* @__PURE__ */ new Map,r=0;for(let[i,a]of[...t].sort((e,t)=>e[0]-t[0]))n.set(i,(r+a/2)/e.length),r+=a;return e.map(e=>n.get(e)??e)},hc=(e,t)=>{let n=new Float32Array(t*t);switch(e){case X.BAYER_8X8:for(let e=0;e<t;e++)for(let r=0;r<t;r++)n[e*t+r]=pc[e%8*8+r%8];return{data:n,w:t,h:t};case X.BAYER_16X16:for(let e=0;e<t;e++)for(let r=0;r<t;r++){let i=r%16,a=e%16,o=pc[a%8*8+i%8],s=+(i>=8)+(a>=8?2:0);n[e*t+r]=o+[0,2,3,1][s]/256}return{data:n,w:t,h:t};case X.HALFTONE_DOT:for(let e=0;e<t;e++)for(let r=0;r<t;r++){let i=r%8-3.5,a=e%8-3.5;n[e*t+r]=i*i+a*a}return{data:mc(n),w:t,h:t};case X.DIAGONAL:for(let e=0;e<t;e++)for(let r=0;r<t;r++)n[e*t+r]=(r+e)%8/8;return{data:n,w:t,h:t};case X.CROSS:for(let e=0;e<t;e++)for(let r=0;r<t;r++){let i=Math.abs(r%8-3.5),a=Math.abs(e%8-3.5);n[e*t+r]=Math.min(i,a)+.1*Math.max(i,a)}return{data:mc(n),w:t,h:t};case X.DIAMOND:for(let e=0;e<t;e++)for(let r=0;r<t;r++){let i=Math.abs(r%8-3.5),a=Math.abs(e%8-3.5);n[e*t+r]=i+a}return{data:mc(n),w:t,h:t};default:return n.fill(.5),{data:n,w:t,h:t}}},gc={pattern:{type:A,options:[{name:`Bayer 8x8`,value:X.BAYER_8X8},{name:`Bayer 16x16`,value:X.BAYER_16X16},{name:`Halftone dot`,value:X.HALFTONE_DOT},{name:`Diagonal`,value:X.DIAGONAL},{name:`Cross`,value:X.CROSS},{name:`Diamond`,value:X.DIAMOND}],default:X.BAYER_8X8,desc:`Threshold pattern shape`},scale:{type:z,range:[1,8],step:1,default:1,desc:`Pattern tile scale factor`},palette:{type:V,default:t,desc:`Optional output palette and quantization`}},_c={pattern:gc.pattern.default,scale:gc.scale.default,palette:{...gc.palette.default,options:{levels:2}}},el=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_pattern;
uniform vec2  u_res;
uniform float u_patternSize;
uniform float u_scale;
uniform bool  u_linear;
${cr}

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
`;let tl=null;const nl=(e,t,n)=>{if(t.patternTex&&t.patternKey===n)return t.patternTex;if(!t.patternTex){let n=e.createTexture();if(!n)return null;t.patternTex=n,e.bindTexture(e.TEXTURE_2D,n),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}let{data:r}=hc(n,64),i=new Uint8Array(r.length);for(let e=0;e<r.length;e++)i[e]=Math.round(r[e]*255);return e.bindTexture(e.TEXTURE_2D,t.patternTex),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,e.R8,64,64,0,e.RED,e.UNSIGNED_BYTE,i),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),t.patternKey=n,t.patternTex};var rl=P({name:`Threshold Map`,func:(e,t=_c)=>{let{pattern:n=_c.pattern,scale:r=_c.scale,palette:i=_c.palette}=t,s=e.width,c=e.height;if(pn()&&t._webglAcceleration!==!1){let a=H();if(a){let{gl:o,canvas:l}=a,d=(e=>tl||={prog:F(e,el,[`u_source`,`u_pattern`,`u_res`,`u_patternSize`,`u_scale`,`u_linear`]),patternTex:null,patternKey:``})(o),f=j(o),p=nl(o,d,n);if(p){U(l,s,c);let a=O(o,`thresholdMap:source`,s,c);S(o,a,e),B(o,null,s,c,d.prog,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,a.tex),o.uniform1i(d.prog.uniforms.u_source,0),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,p),o.uniform1i(d.prog.uniforms.u_pattern,1),o.uniform2f(d.prog.uniforms.u_res,s,c),o.uniform1f(d.prog.uniforms.u_patternSize,64),o.uniform1f(d.prog.uniforms.u_scale,r),o.uniform1i(d.prog.uniforms.u_linear,+!!t._linearize)},f);let h=N(l,s,c);if(h){let e=W(i),t=e?h:u(h,s,c,i);if(t)return m(`Threshold Map`,`WebGL2`,`${n} scale=${r}${e?``:`+palettePass`}`),t}}}}b(`Threshold Map`,!1,`fallback JS`);let l=o(e,!1),f=e.getContext(`2d`),p=l.getContext(`2d`);if(!f||!p)return e;let h=f.getImageData(0,0,s,c).data,g=new Uint8ClampedArray(h.length),{data:_,w:y}=hc(n,64);for(let e=0;e<c;e++)for(let n=0;n<s;n++){let o=L(n,e,s),c=e=>t._linearize?fr(e/255):e/255,l=.2126*c(h[o])+.7152*c(h[o+1])+.0722*c(h[o+2]),u=Math.floor(n/r)%y,f=l>_[Math.floor(e/r)%y*y+u]?255:0,p=v(i,d(f,f,f,h[o+3]),i.options,!1);a(g,o,p[0],p[1],p[2],h[o+3])}return p.putImageData(new ImageData(g,s,c),0,0),l},optionTypes:gc,options:_c,defaults:_c});e(()=>{tl=null});const il={focusPosition:{type:z,range:[0,1],step:.01,default:.5,desc:`Vertical position of the in-focus band (0=top, 1=bottom)`},focusWidth:{type:z,range:[.01,.5],step:.01,default:.15,desc:`Height of the sharp focus band as fraction of image`},blurAmount:{type:z,range:[1,20],step:1,default:8,desc:`Gaussian blur sigma for out-of-focus areas`},saturationBoost:{type:z,range:[0,.5],step:.05,default:.2,desc:`Extra color saturation for a miniature/toy look`},palette:{type:V,default:t,desc:`Optional output palette and quantization`}},al={focusPosition:il.focusPosition.default,focusWidth:il.focusWidth.default,blurAmount:il.blurAmount.default,saturationBoost:il.saturationBoost.default,palette:{...il.palette.default,options:{levels:256}}},ol=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
${cr}
void main() {
  vec4 c = texture(u_source, v_uv);
  fragColor = vec4(oc_srgbToLinear(c.rgb), c.a);
}
`,sl=`#version 300 es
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
${cr}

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
`;let cl=null;var ll=P({name:`Tilt Shift`,func:(e,t=al)=>{let{focusPosition:n,focusWidth:r,blurAmount:i,saturationBoost:a,palette:o}=t,s=e.width,c=e.height,l=o?.options,d=H();if(!d)return e;let{gl:f,canvas:p}=d,g=(e=>cl||={linear:F(e,ol,[`u_source`]),comp:F(e,sl,[`u_source`,`u_blur`,`u_res`,`u_focusCenter`,`u_bandHalf`,`u_transitionZone`,`u_saturationBoost`,`u_levels`])})(f),_=j(f);U(p,s,c);let v=O(f,`tiltShift:source`,s,c);S(f,v,e);let y=e=>sn(f,e,s,c)??O(f,e,s,c),b=y(`tiltShift:linear`),x=y(`tiltShift:blurH`),C=y(`tiltShift:blurV`);B(f,b,s,c,g.linear,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,v.tex),f.uniform1i(g.linear.uniforms.u_source,0)},_),h(f,_,b,x,C,s,c,Math.max(.5,i));let w=c*n,T=c*r/2,E=c*.3,D=W(o);B(f,null,s,c,g.comp,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,v.tex),f.uniform1i(g.comp.uniforms.u_source,0),f.activeTexture(f.TEXTURE1),f.bindTexture(f.TEXTURE_2D,C.tex),f.uniform1i(g.comp.uniforms.u_blur,1),f.uniform2f(g.comp.uniforms.u_res,s,c),f.uniform1f(g.comp.uniforms.u_focusCenter,w),f.uniform1f(g.comp.uniforms.u_bandHalf,T),f.uniform1f(g.comp.uniforms.u_transitionZone,E),f.uniform1f(g.comp.uniforms.u_saturationBoost,a),f.uniform1f(g.comp.uniforms.u_levels,D?l?.levels??256:256)},_);let k=N(p,s,c);if(!k)return e;let A=D?k:u(k,s,c,o);return m(`Tilt Shift`,`WebGL2`,`sigma=${i}${D?``:`+palettePass`}`),A??e},optionTypes:il,options:al,defaults:al,requiresGL:!0});const ul={CIRCLE:`CIRCLE`,ELLIPSE:`ELLIPSE`},dl={strength:{type:z,range:[0,1],step:.05,default:.5,desc:`Maximum darkening amount at the edges`},radius:{type:z,range:[.2,1.5],step:.05,default:.8,desc:`Distance from center where darkening begins`},softness:{type:z,range:[.1,1],step:.05,default:.4,desc:`Width of the transition zone between clear and dark`},shape:{type:A,options:[{name:`Circle`,value:ul.CIRCLE},{name:`Ellipse`,value:ul.ELLIPSE}],default:ul.ELLIPSE,desc:`Vignette shape — ellipse matches the image aspect ratio`},palette:{type:V,default:t,desc:`Optional output palette and quantization`}},fl={strength:dl.strength.default,radius:dl.radius.default,softness:dl.softness.default,shape:dl.shape.default,palette:{...dl.palette.default,options:{levels:256}}};let pl=null;const ml=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)};var hl=P({name:`Vignette`,func:(e,t=fl)=>{let{strength:n,radius:r,softness:i,shape:s,palette:c}=t,l=e.width,f=e.height;if(pn()&&t._webglAcceleration!==!1){let t=H();if(t){let{gl:a,canvas:o}=t,d=(e=>pl||={vig:F(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_strength`,`u_radius`,`u_softness`,`u_shape`,`u_levels`])})(a),p=j(a);U(o,l,f);let h=O(a,`vignette:source`,l,f);S(a,h,e),B(a,null,l,f,d.vig,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,h.tex),a.uniform1i(d.vig.uniforms.u_source,0),a.uniform2f(d.vig.uniforms.u_res,l,f),a.uniform1f(d.vig.uniforms.u_strength,n),a.uniform1f(d.vig.uniforms.u_radius,r),a.uniform1f(d.vig.uniforms.u_softness,i),a.uniform1i(d.vig.uniforms.u_shape,+(s===ul.ELLIPSE));let e=W(c),t=c.options;a.uniform1f(d.vig.uniforms.u_levels,e?t?.levels??256:256)},p);let g=N(o,l,f);if(g){let e=W(c),t=e?g:u(g,l,f,c);if(t)return m(`Vignette`,`WebGL2`,`${s} s=${n}${e?``:`+palettePass`}`),t}}}b(`Vignette`,!1,`fallback JS`);let p=o(e,!1),h=e.getContext(`2d`),g=p.getContext(`2d`);if(!h||!g)return e;let _=h.getImageData(0,0,l,f).data,y=new Uint8ClampedArray(_.length);for(let e=0;e<f;e++)for(let t=0;t<l;t++){let o=L(t,e,l),u=t+.5-l/2,p=e+.5-f/2,m=s===ul.ELLIPSE?Math.hypot(u/l,p/f)*2:Math.hypot(u,p)/Math.hypot(l,f)*2*Math.SQRT2,h=1-ml(r-i,r+i,m)*n,g=Math.max(0,Math.min(255,Math.round(_[o]*h))),b=Math.max(0,Math.min(255,Math.round(_[o+1]*h))),x=Math.max(0,Math.min(255,Math.round(_[o+2]*h))),S=v(c,d(g,b,x,_[o+3]),c.options,!1);a(y,o,S[0],S[1],S[2],_[o+3])}return g.putImageData(new ImageData(y,l,f),0,0),p},optionTypes:dl,options:fl,defaults:fl});let gl=null;const _l=(e,t,n,r,i,a)=>{let o=H();if(!o)return null;let{gl:s,canvas:c}=o,l=(e=>gl||={prog:F(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_lineSpacing`,`u_amplitude`,`u_cosA`,`u_sinA`])})(s),u=j(s);U(c,t,n);let d=O(s,`zigzag:source`,t,n);return S(s,d,e),B(s,null,t,n,l.prog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,d.tex),s.uniform1i(l.prog.uniforms.u_source,0),s.uniform2f(l.prog.uniforms.u_res,t,n),s.uniform1f(l.prog.uniforms.u_lineSpacing,r),s.uniform1f(l.prog.uniforms.u_amplitude,i),s.uniform1f(l.prog.uniforms.u_cosA,Math.cos(a)),s.uniform1f(l.prog.uniforms.u_sinA,Math.sin(a))},u),N(c,t,n)},eu={lineSpacing:{type:z,range:[2,12],step:1,default:4,desc:`Distance between zigzag lines`},angle:{type:z,range:[0,180],step:1,default:45,desc:`Line angle in degrees`},amplitude:{type:z,range:[1,10],step:1,default:3,desc:`Zigzag wave height`},palette:{type:V,default:t,desc:`Optional output palette and quantization`}},tu={lineSpacing:eu.lineSpacing.default,angle:eu.angle.default,amplitude:eu.amplitude.default,palette:{...eu.palette.default,options:{levels:256}}};var nu=P({name:`Zigzag`,func:(e,t=tu)=>{let{lineSpacing:n,angle:r,amplitude:i,palette:a}=t,o=e.width,s=e.height,c=r*Math.PI/180,l=_l(e,o,s,n,i,c);if(!l)return e;let d=W(a),f=d?l:u(l,o,s,a);return m(`Zigzag`,`WebGL2`,`spacing=${n} angle=${r}${d?``:`+palettePass`}`),f??e},options:tu,optionTypes:eu,defaults:tu,requiresGL:!0});let ru=null;const iu=(e,t,n,r)=>{let i=H();if(!i)return null;let{gl:a,canvas:o}=i,s=(e=>ru||={decode:F(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_colorFringe`,`u_chromaRadius`,`u_tuningRadians`,`u_rollOffset`,`u_banding`,`u_rfNoise`,`u_frame`,`u_fieldRate`]),blurH:F(e,`#version 300 es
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
`,[`u_decoded`,`u_res`]),display:F(e,`#version 300 es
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
`,[`u_decoded`,`u_blurH`,`u_res`,`u_glow`,`u_fieldLines`,`u_scanlineStrength`])})(a),c=j(a);U(o,t,n);let l=O(a,`vintageTV:source`,t,n),u=O(a,`vintageTV:decoded`,t,n),d=O(a,`vintageTV:blurH`,t,n);return S(a,l,e),B(a,u,t,n,s.decode,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.tex),a.uniform1i(s.decode.uniforms.u_source,0),a.uniform2f(s.decode.uniforms.u_res,t,n),a.uniform1f(s.decode.uniforms.u_colorFringe,r.colorFringe),a.uniform1i(s.decode.uniforms.u_chromaRadius,r.chromaBandwidth),a.uniform1f(s.decode.uniforms.u_tuningRadians,r.tuningError*Math.PI/180),a.uniform1f(s.decode.uniforms.u_rollOffset,r.rollOffset),a.uniform1f(s.decode.uniforms.u_banding,r.banding),a.uniform1f(s.decode.uniforms.u_rfNoise,r.rfNoise),a.uniform1f(s.decode.uniforms.u_frame,r.frameIndex),a.uniform1f(s.decode.uniforms.u_fieldRate,r.fieldRate)},c),B(a,d,t,n,s.blurH,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,u.tex),a.uniform1i(s.blurH.uniforms.u_decoded,0),a.uniform2f(s.blurH.uniforms.u_res,t,n)},c),B(a,null,t,n,s.display,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,u.tex),a.uniform1i(s.display.uniforms.u_decoded,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,d.tex),a.uniform1i(s.display.uniforms.u_blurH,1),a.uniform2f(s.display.uniforms.u_res,t,n),a.uniform1f(s.display.uniforms.u_glow,r.glow),a.uniform1f(s.display.uniforms.u_fieldLines,r.fieldLines),a.uniform1f(s.display.uniforms.u_scanlineStrength,r.scanlineStrength)},c),N(o,t,n)},au={NTSC:`NTSC`,PAL:`PAL`},ou={system:{type:A,options:[{name:`525/59.94 receiver`,value:au.NTSC},{name:`625/50 receiver`,value:au.PAL}],default:au.NTSC,desc:`Analogue raster family used for field-rate motion and visible line structure`},banding:{type:z,range:[0,1],step:.01,default:.12,desc:`Low-frequency power/interference hum added to decoded luminance`},colorFringe:{type:z,range:[0,10],step:.5,default:2,desc:`Horizontal chroma delay relative to the luminance signal in pixels`},chromaBandwidth:{type:z,range:[0,10],step:1,default:4,desc:`Horizontal chroma low-pass radius; analogue color is softer than luminance`},tuningError:{type:z,range:[-30,30],step:1,default:2,desc:`Chrominance phase error that rotates hue during receiver decoding`},verticalRoll:{type:z,range:[0,20],step:.5,default:2,desc:`Peak vertical-hold displacement in output pixels`},scanlineStrength:{type:z,range:[0,1],step:.01,default:.28,desc:`Visibility of the interlaced CRT field raster when output resolution can resolve it`},glow:{type:z,range:[0,1],step:.01,default:.22,desc:`Linear-light optical bloom around bright phosphor detail`},rfNoise:{type:z,range:[0,.3],step:.005,default:.018,desc:`Frame-varying receiver noise added to the luminance channel`},animSpeed:{type:z,rate:!0,range:[1,30],step:1,default:12,desc:`Playback rate for receiver noise and vertical-hold motion`},animate:{type:T,label:`Animate`,toggle:!0,desc:`Start or stop receiver noise, hum drift, and vertical-hold motion`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)}},palette:{type:V,default:t,desc:`Optional output palette applied after analogue decoding and CRT display`}},su={system:ou.system.default,banding:ou.banding.default,colorFringe:ou.colorFringe.default,chromaBandwidth:ou.chromaBandwidth.default,tuningError:ou.tuningError.default,verticalRoll:ou.verticalRoll.default,scanlineStrength:ou.scanlineStrength.default,glow:ou.glow.default,rfNoise:ou.rfNoise.default,animSpeed:ou.animSpeed.default,palette:{...ou.palette.default,options:{levels:256}}},cu=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))};var lu=P({name:`Vintage TV`,func:(e,t=su)=>{let n=e.width,r=e.height,i=t.system===au.PAL?au.PAL:au.NTSC,a=cu(t.banding,su.banding,0,1),o=cu(t.colorFringe,su.colorFringe,0,10),s=Math.round(cu(t.chromaBandwidth,su.chromaBandwidth,0,10)),c=cu(t.tuningError,su.tuningError,-30,30),l=cu(t.verticalRoll,su.verticalRoll,0,20),d=cu(t.scanlineStrength,su.scanlineStrength,0,1),f=cu(t.glow,su.glow,0,1),p=cu(t.rfNoise,su.rfNoise,0,.3),h=cu(t._frameIndex,0,0,2**53-1),g=i===au.PAL?50:59.94,_=i===au.PAL?288:240,v=l*Math.sin(h*(i===au.PAL?.083:.1)),y=t.palette??su.palette,b=iu(e,n,r,{banding:a,colorFringe:o,chromaBandwidth:s,tuningError:c,rollOffset:v,frameIndex:h,fieldRate:g,fieldLines:_,scanlineStrength:d,glow:f,rfNoise:p});if(!b)return e;let x=W(y),S=x?b:u(b,n,r,y);return m(`Vintage TV`,`WebGL2`,`${i} chromaR=${s}${x?``:`+palettePass`}`),S??e},options:su,optionTypes:ou,defaults:su,description:`Conventional 525/625-line receiver proxy with luma/chroma bandwidth separation, chroma phase error, vertical hold, interlaced raster, RF hum, and phosphor bloom`,temporal:!0,requiresGL:!0});const uu={threshold:{type:z,range:[5,80],step:1,default:15,desc:`Minimum temporal change to show as an edge`},sensitivity:{type:z,range:[1,10],step:.5,default:3,desc:`Amplify edge brightness`},accumulate:{type:D,default:!0,desc:`Build up edges over time vs show only instantaneous changes`},decayRate:{type:z,range:[.01,.3],step:.01,default:.08,desc:`How fast accumulated edges fade`}},du={threshold:uu.threshold.default,sensitivity:uu.sensitivity.default,accumulate:uu.accumulate.default,decayRate:uu.decayRate.default};let fu=null;const pu=(e,t,n,r,i)=>{e.bindTexture(e.TEXTURE_2D,t),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texSubImage2D(e.TEXTURE_2D,0,0,0,n,r,e.RGBA,e.UNSIGNED_BYTE,i)};var mu=P({history:{prevInput:!0,prevOutput:!0},name:`Temporal Edge`,func:(e,t=du)=>{let n=Number(t.threshold??du.threshold),r=Number(t.sensitivity??du.sensitivity),i=!!(t.accumulate??du.accumulate),a=Number(t.decayRate??du.decayRate),o=t._prevInput??null,s=t._prevOutput??null,c=e.width,l=e.height,u=H();if(!u)return R(c,l);let{gl:d,canvas:f}=u,p=(e=>fu||=F(e,`#version 300 es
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
`,[`u_source`,`u_prevInput`,`u_prevOutput`,`u_threshold`,`u_sensitivity`,`u_decayRetain`,`u_havePrevInput`,`u_haveAccum`]))(d),h=j(d);U(f,c,l);let g=O(d,`temporalEdge:source`,c,l);S(d,g,e);let _=O(d,`temporalEdge:prevInput`,c,l),v=O(d,`temporalEdge:prevOutput`,c,l),y=!!o&&o.length===c*l*4,b=i&&!!s&&s.length===c*l*4;y&&pu(d,_.tex,c,l,o),b&&pu(d,v.tex,c,l,s),B(d,null,c,l,p,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,g.tex),d.uniform1i(p.uniforms.u_source,0),d.activeTexture(d.TEXTURE1),d.bindTexture(d.TEXTURE_2D,y?_.tex:g.tex),d.uniform1i(p.uniforms.u_prevInput,1),d.activeTexture(d.TEXTURE2),d.bindTexture(d.TEXTURE_2D,b?v.tex:g.tex),d.uniform1i(p.uniforms.u_prevOutput,2),d.uniform1f(p.uniforms.u_threshold,n/255),d.uniform1f(p.uniforms.u_sensitivity,r),d.uniform1f(p.uniforms.u_decayRetain,1-a),d.uniform1f(p.uniforms.u_havePrevInput,+!!y),d.uniform1f(p.uniforms.u_haveAccum,+!!b)},h);let x=N(f,c,l);return x?(m(`Temporal Edge`,`WebGL2`,`thresh=${n} sens=${r} accum=${i}`),x):R(c,l)},optionTypes:uu,options:du,defaults:du,description:`Detect edges in time — moving edges glow, static edges are invisible`,temporal:!0,requiresGL:!0});const hu={zoom:{type:z,range:[1.01,1.2],step:.01,default:1.05,desc:`Scale factor per feedback iteration`},rotation:{type:z,range:[-10,10],step:.5,default:1,desc:`Rotation degrees per iteration`},offsetX:{type:z,range:[-.2,.2],step:.01,default:0,desc:`Horizontal drift as fraction of width`},offsetY:{type:z,range:[-.2,.2],step:.01,default:0,desc:`Vertical drift as fraction of height`},mix:{type:z,range:[.3,.95],step:.05,default:.7,desc:`Blend ratio of feedback vs fresh input`},colorShift:{type:z,range:[0,30],step:1,default:5,desc:`Hue rotation degrees per iteration`},animSpeed:{type:z,rate:!0,range:[1,30],step:1,default:15,desc:`How often to redraw an animated still`},animate:{type:T,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},desc:`Keeps running the filter, so that it moves on a still image too`}},gu={zoom:hu.zoom.default,rotation:hu.rotation.default,offsetX:hu.offsetX.default,offsetY:hu.offsetY.default,mix:hu.mix.default,colorShift:hu.colorShift.default,animSpeed:hu.animSpeed.default};let _u=null;var ed=P({history:{prevOutput:!0},name:`Video Feedback`,func:(e,t=gu)=>{let n=Number(t.zoom??gu.zoom),r=Number(t.rotation??gu.rotation),i=Number(t.offsetX??gu.offsetX),a=Number(t.offsetY??gu.offsetY),o=Number(t.mix??gu.mix),s=Number(t.colorShift??gu.colorShift),c=t._prevOutput??null,l=e.width,u=e.height,d=H();if(!d)return R(l,u);let{gl:f,canvas:p}=d,h=(e=>_u||=F(e,`#version 300 es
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
`,[`u_source`,`u_prev`,`u_invAffine`,`u_centerUv`,`u_mix`,`u_shift`,`u_havePrev`]))(f),g=j(f);U(p,l,u);let _=O(f,`videoFeedback:source`,l,u);S(f,_,e);let v=O(f,`videoFeedback:prev`,l,u),y=!!c&&c.length===l*u*4;y&&(f.bindTexture(f.TEXTURE_2D,v.tex),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MIN_FILTER,f.LINEAR),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MAG_FILTER,f.LINEAR),f.pixelStorei(f.UNPACK_FLIP_Y_WEBGL,!0),f.texSubImage2D(f.TEXTURE_2D,0,0,0,l,u,f.RGBA,f.UNSIGNED_BYTE,c));let b=r*Math.PI/180,x=Math.cos(b)*n,C=Math.sin(b)*n,w=x*x+C*C,T=x/w,E=C/w*(u/l),D=-C/w*(l/u),k=x/w;B(f,null,l,u,h,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,_.tex),f.uniform1i(h.uniforms.u_source,0),f.activeTexture(f.TEXTURE1),f.bindTexture(f.TEXTURE_2D,v.tex),f.uniform1i(h.uniforms.u_prev,1),f.uniformMatrix2fv(h.uniforms.u_invAffine,!1,[T,D,E,k]),f.uniform2f(h.uniforms.u_centerUv,.5+i,.5+a),f.uniform1f(h.uniforms.u_mix,o),f.uniform1f(h.uniforms.u_shift,s/120),f.uniform1f(h.uniforms.u_havePrev,+!!y)},g);let A=N(p,l,u);return A?(m(`Video Feedback`,`WebGL2`,`mix=${o} zoom=${n}`),A):R(l,u)},optionTypes:hu,options:gu,defaults:gu,description:`Camera-pointing-at-monitor effect — infinite recursive tunnels and fractal patterns`,temporal:!0,requiresGL:!0});const td={intensity:{type:z,range:[1,20],step:1,default:8,desc:`Max pixel displacement`},turbulence:{type:z,range:[1,5],step:.5,default:2,desc:`Noise frequency in the warp pattern`},settleSpeed:{type:z,range:[.02,.2],step:.01,default:.08,desc:`How fast distortion fades after motion stops`}},nd={intensity:td.intensity.default,turbulence:td.turbulence.default,settleSpeed:td.settleSpeed.default};let rd=null,id=null,ad=null;const od=/* @__PURE__ */ new Map;var sd=P({history:{ema:!0},name:`Wake Turbulence`,func:(e,t=nd)=>{let n=I(t.intensity,nd.intensity,1,20),r=I(t.turbulence,nd.turbulence,1,5),i=I(t.settleSpeed,nd.settleSpeed,.02,.2),a=t._ema??null,o=I(t._frameIndex,0,0,2**53-1,!0),s=e.width,c=e.height,l=H();if(!l)return R(s,c);let{gl:u,canvas:d}=l,f=(e=>rd||=F(e,`#version 300 es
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
`,[`u_source`,`u_ema`,`u_prevEnergy`,`u_settle`,`u_haveEma`,`u_havePrev`]))(u),p=(e=>id||=F(e,`#version 300 es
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
`,[`u_source`,`u_energy`,`u_resolution`,`u_texel`,`u_intensity`,`u_turbulence`,`u_t`]))(u),h=j(u);U(d,s,c);let g=O(u,`wakeTurbulence:source`,s,c);S(u,g,e),u.bindTexture(u.TEXTURE_2D,g.tex),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MIN_FILTER,u.LINEAR),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MAG_FILTER,u.LINEAR);let _=O(u,`wakeTurbulence:ema`,s,c),v=!1;a&&a.length===s*c*4&&(ad&&ad.length===a.length||(ad=new Uint8ClampedArray(a.length)),ad.set(a),u.bindTexture(u.TEXTURE_2D,_.tex),u.pixelStorei(u.UNPACK_FLIP_Y_WEBGL,!0),u.texSubImage2D(u.TEXTURE_2D,0,0,0,s,c,u.RGBA,u.UNSIGNED_BYTE,ad),v=!0);let y=t._chainIndex??0,b=`${s}x${c}`,x=od.get(y),C=o>0&&x?.size===b,w=x?.last===`A`?`B`:`A`;od.set(y,{size:b,last:w});let T=e=>{let t=`wakeTurbulence:energy${e}${y}`,n=sn(u,t,s,c)??O(u,`${t}:8bit`,s,c);return u.bindTexture(u.TEXTURE_2D,n.tex),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MIN_FILTER,u.LINEAR),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MAG_FILTER,u.LINEAR),n},E=T(w),D=T(w===`A`?`B`:`A`);B(u,E,s,c,f,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,g.tex),u.uniform1i(f.uniforms.u_source,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,_.tex),u.uniform1i(f.uniforms.u_ema,1),u.activeTexture(u.TEXTURE2),u.bindTexture(u.TEXTURE_2D,D.tex),u.uniform1i(f.uniforms.u_prevEnergy,2),u.uniform1f(f.uniforms.u_settle,i),u.uniform1f(f.uniforms.u_haveEma,+!!v),u.uniform1f(f.uniforms.u_havePrev,+!!C)},h),B(u,null,s,c,p,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,g.tex),u.uniform1i(p.uniforms.u_source,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,E.tex),u.uniform1i(p.uniforms.u_energy,1),u.uniform2f(p.uniforms.u_resolution,s,c),u.uniform2f(p.uniforms.u_texel,1/s,1/c),u.uniform1f(p.uniforms.u_intensity,n),u.uniform1f(p.uniforms.u_turbulence,r),u.uniform1f(p.uniforms.u_t,o*.15)},h);let k=N(d,s,c);return k?(m(`Wake Turbulence`,`WebGL2`,`int=${n} turb=${r}`),k):R(s,c)},optionTypes:td,options:nd,defaults:nd,description:`Moving objects leave rippling distortion in their wake — heat shimmer effect`,temporal:!0,requiresGL:!0});const cd={RANDOM:`RANDOM`,CHECKERBOARD:`CHECKERBOARD`,RADIAL:`RADIAL`,GRADIENT:`GRADIENT`},ld={DELAY_MAP:`DELAY_MAP`,STABILIZER:`STABILIZER`},ud=()=>({ringBuf:[],ringHead:0,ringW:0,ringH:0,ringDepth:0,stabilizerFrame:null,stabilizerAges:null,stabilizerBlocksX:0,stabilizerBlocksY:0,stabilizerTileSize:0,stabilizerBehavior:``}),dd=ce(ud);let Z=ud();const fd=(e,t,n,r)=>{Z.stabilizerFrame=null,Z.stabilizerBlocksX=Math.ceil(e/n),Z.stabilizerBlocksY=Math.ceil(t/n),Z.stabilizerAges=new Uint16Array(Z.stabilizerBlocksX*Z.stabilizerBlocksY),Z.stabilizerTileSize=n,Z.stabilizerBehavior=r},pd={behavior:{type:A,options:[{name:`Delay map`,value:ld.DELAY_MAP,desc:`Each tile shows a different moment.`},{name:`Stabilizer`,value:ld.STABILIZER,desc:`Each tile holds still until something in it moves or its hold time ends.`}],default:ld.DELAY_MAP,desc:`Use a fixed per-tile delay map or hold tiles until motion forces them to refresh`},tileSize:{type:z,range:[8,64],step:4,default:24,desc:`Tile dimensions in pixels`},maxDelay:{type:z,range:[2,30],step:1,default:10,desc:`Maximum frame delay for any tile`},pattern:{type:A,options:[{name:`Random`,value:cd.RANDOM},{name:`Checkerboard`,value:cd.CHECKERBOARD,desc:`Alternates live and delayed tiles.`},{name:`Radial (center live)`,value:cd.RADIAL},{name:`Gradient (left→right)`,value:cd.GRADIENT}],default:cd.RANDOM,desc:`How delays are distributed across tiles`,visibleWhen:e=>(e.behavior||ld.DELAY_MAP)===ld.DELAY_MAP},motionThreshold:{type:z,range:[0,255],step:1,default:72,desc:`Tile difference needed before the stabilizer refreshes from the live frame`,visibleWhen:e=>e.behavior===ld.STABILIZER},holdFrames:{type:z,range:[1,30],step:1,default:8,desc:`Maximum number of quiet frames a stabilizer tile can hold before it refreshes`,visibleWhen:e=>e.behavior===ld.STABILIZER}},md={behavior:pd.behavior.default,tileSize:pd.tileSize.default,maxDelay:pd.maxDelay.default,pattern:pd.pattern.default,motionThreshold:pd.motionThreshold.default,holdFrames:pd.holdFrames.default},hd=(e,t)=>{let n=e*374761393+t*668265263;return(((n=(n^n>>13)*0x4bf19f61)^n>>16)>>>0)/4294967296};var gd=P({history:{prevInput:!0},name:`Time Mosaic`,func:(e,t=md)=>{Z=dd(t);let{behavior:n=md.behavior,tileSize:r=md.tileSize,maxDelay:i=md.maxDelay,pattern:a=md.pattern,motionThreshold:s=md.motionThreshold,holdFrames:c=md.holdFrames}=t,l=t._prevInput??null,u=Number(t._frameIndex??0),d=o(e,!1),f=e.getContext(`2d`),p=d.getContext(`2d`);if(!f||!p)return e;let m=e.width,h=e.height,g=f.getImageData(0,0,m,h).data,_=u===0;if(n===ld.STABILIZER){(!Z.stabilizerAges||Z.stabilizerTileSize!==r||Z.stabilizerBlocksX!==Math.ceil(m/r)||Z.stabilizerBlocksY!==Math.ceil(h/r)||Z.stabilizerBehavior!==n||_||Z.ringW!==m||Z.ringH!==h)&&(fd(m,h,r,n),Z.stabilizerFrame=new Uint8ClampedArray(g),Z.ringW=m,Z.ringH=h);let e=Z.stabilizerFrame?new Uint8ClampedArray(Z.stabilizerFrame):new Uint8ClampedArray(g),t=Math.ceil(m/r),i=Math.ceil(h/r);for(let n=0;n<i;n++)for(let i=0;i<t;i++){let a=n*t+i,o=i*r,u=n*r,d=Math.min(o+r,m),f=Math.min(u+r,h),p=0,_=0;if(l)for(let e=u;e<f;e++)for(let t=o;t<d;t++){let n=L(t,e,m);p+=(Math.abs(g[n]-l[n])+Math.abs(g[n+1]-l[n+1])+Math.abs(g[n+2]-l[n+2]))/3,_++}let v=_>0?p/_:255;if(!Z.stabilizerFrame||v>s||Z.stabilizerAges[a]>=c){for(let t=u;t<f;t++)for(let n=o;n<d;n++){let r=L(n,t,m);e[r]=g[r],e[r+1]=g[r+1],e[r+2]=g[r+2],e[r+3]=g[r+3]}Z.stabilizerAges[a]=0}else Z.stabilizerAges[a]+=1}return Z.stabilizerFrame=new Uint8ClampedArray(e),p.putImageData(new ImageData(e,m,h),0,0),d}(_||Z.ringW!==m||Z.ringH!==h||Z.ringDepth!==i)&&(Z.ringBuf=[],Z.ringHead=0,Z.ringW=m,Z.ringH=h,Z.ringDepth=i),Z.ringBuf[Z.ringHead%i]=new Uint8ClampedArray(g),Z.ringHead++;let v=Math.min(Z.ringHead,i),y=new Uint8ClampedArray(g.length),b=Math.ceil(m/r),x=Math.ceil(h/r),S=b/2,C=x/2,w=Math.sqrt(S*S+C*C);for(let e=0;e<x;e++)for(let t=0;t<b;t++){let n;if(a===cd.CHECKERBOARD)n=(t+e)%2==0?0:i-1;else if(a===cd.RADIAL){let r=Math.sqrt((t-S)**2+(e-C)**2)/w;n=Math.floor(r*(i-1))}else n=a===cd.GRADIENT?Math.floor(t/Math.max(1,b-1)*(i-1)):Math.floor(hd(t,e)*i);n=Math.min(n,v-1);let o=Z.ringBuf[((Z.ringHead-1-n)%i+i)%i];if(!o)continue;let s=t*r,c=e*r,l=Math.min(s+r,m),u=Math.min(c+r,h);for(let e=c;e<u;e++)for(let t=s;t<l;t++){let n=L(t,e,m);y[n]=o[n],y[n+1]=o[n+1],y[n+2]=o[n+2],y[n+3]=o[n+3]}}return p.putImageData(new ImageData(y,m,h),0,0),d},optionTypes:pd,options:md,defaults:md,description:`Use either fixed per-tile delays or motion-triggered tile holds for staggered, patchwork temporal views`,temporal:!0,noGL:`DELAY_MAP behavior is GL-portable (per-tile delay → sampler2DArray) but STABILIZER needs per-tile motion accumulators + age counters that would require a second small render target keyed by tile. Move once the stabilizer is split out or the tile-state pass lands.`});const _d={baseSpeed:{type:z,rate:!0,range:[0,10],step:.5,default:2,desc:`Hue rotation degrees per frame for static areas`},motionMultiplier:{type:z,range:[0,20],step:1,default:8,desc:`Extra hue rotation per unit of motion`},saturationBoost:{type:z,range:[0,1],step:.05,default:.3,desc:`Boost saturation in moving areas`},animSpeed:{type:z,rate:!0,range:[1,30],step:1,default:15,desc:`How often to redraw an animated still`},animate:{type:T,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},desc:`Keeps running the filter, so that it moves on a still image too`}},ef={baseSpeed:_d.baseSpeed.default,motionMultiplier:_d.motionMultiplier.default,saturationBoost:_d.saturationBoost.default,animSpeed:_d.animSpeed.default},tf=(e,t,n)=>{e/=255,t/=255,n/=255;let r=Math.max(e,t,n),i=Math.min(e,t,n),a=(r+i)/2;if(r===i)return[0,0,a];let o=r-i,s=a>.5?o/(2-r-i):o/(r+i);return[(r===e?((t-n)/o+(t<n?6:0))/6:r===t?((n-e)/o+2)/6:((e-t)/o+4)/6)*360,s,a]},nf=(e,t,n)=>(n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*(2/3-n)*6:e),rf=(e,t,n)=>{if(e=(e%360+360)%360/360,t===0){let e=Math.round(n*255);return[e,e,e]}let r=n<.5?n*(1+t):n+t-n*t,i=2*n-r;return[Math.round(nf(i,r,e+1/3)*255),Math.round(nf(i,r,e)*255),Math.round(nf(i,r,e-1/3)*255)]};let af=null;var of=P({history:{ema:!0},name:`Color Cycle`,func:(e,t=ef)=>{let n=Number(t.baseSpeed??ef.baseSpeed),r=Number(t.motionMultiplier??ef.motionMultiplier),i=Number(t.saturationBoost??ef.saturationBoost),a=t._ema??null,s=Number(t._frameIndex??0),c=e.width,l=e.height,u=s*n%360;if(pn()&&t._webglAcceleration!==!1){let t=H();if(t){let{gl:n,canvas:o}=t,s=(e=>af||={cc:F(e,`#version 300 es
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
`,[`u_source`,`u_ema`,`u_hasEma`,`u_emaScale`,`u_globalShift`,`u_motionMultiplier`,`u_saturationBoost`])})(n),d=j(n);U(o,c,l);let f=O(n,`temporalColorCycle:source`,c,l);S(n,f,e);let p=!!a&&a.length===c*l*4,h=p?C(n,`temporalColorCycle:ema`,a,c,l):null;B(n,null,c,l,s.cc,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,f.tex),n.uniform1i(s.cc.uniforms.u_source,0),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,h?.tex??f.tex),n.uniform1i(s.cc.uniforms.u_ema,1),n.uniform1i(s.cc.uniforms.u_hasEma,+!!p),n.uniform1f(s.cc.uniforms.u_emaScale,h?.scale??1),n.uniform1f(s.cc.uniforms.u_globalShift,u),n.uniform1f(s.cc.uniforms.u_motionMultiplier,r),n.uniform1f(s.cc.uniforms.u_saturationBoost,i)},d);let g=N(o,c,l);if(g)return m(`Color Cycle`,`WebGL2`,`shift=${u.toFixed(1)} motion=${r}`),g}}b(`Color Cycle`,!1,`fallback JS`);let d=o(e,!1),f=e.getContext(`2d`),p=d.getContext(`2d`);if(!f||!p)return e;let h=f.getImageData(0,0,c,l).data,g=new Uint8ClampedArray(h.length);for(let e=0;e<h.length;e+=4){let t=a?(Math.abs(h[e]-a[e])+Math.abs(h[e+1]-a[e+1])+Math.abs(h[e+2]-a[e+2]))/765:0,[n,o,s]=tf(h[e],h[e+1],h[e+2]),c=n+u+t*r*30,l=Math.min(1,o+t*i),[d,f,p]=rf(c,l,s);g[e]=d,g[e+1]=f,g[e+2]=p,g[e+3]=h[e+3]}return p.putImageData(new ImageData(g,c,l),0,0),d},optionTypes:_d,options:ef,defaults:ef,description:`Hue rotates over time — moving areas cycle faster creating rainbow trails`,temporal:!0});const sf={levels:{type:z,range:[2,16],step:1,default:5,desc:`Number of posterized tone bands in the held result`},holdThreshold:{type:z,range:[0,96],step:1,default:18,desc:`Tone change required before a held band begins to release`},releaseSpeed:{type:z,range:[.05,1],step:.05,default:.25,desc:`How quickly a conflicting tone pushes the held band to update`}},cf={levels:sf.levels.default,holdThreshold:sf.holdThreshold.default,releaseSpeed:sf.releaseSpeed.default};let lf=null,uf=null;var df=P({name:`Poster Hold`,func:(e,t=cf)=>{let n=Math.max(2,Math.round(Number(t.levels??cf.levels))),r=Math.max(0,Number(t.holdThreshold??cf.holdThreshold)),i=Math.max(.01,Number(t.releaseSpeed??cf.releaseSpeed)),a=e.width,o=e.height,c=H();if(!c)return R(a,o);let{gl:l,canvas:u}=c,d=(e=>lf||=F(e,`#version 300 es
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
`,[`u_source`,`u_prevState`,`u_levels`,`u_holdThreshold`,`u_releaseSpeed`,`u_isFirst`]))(l),f=(e=>uf||=F(e,`#version 300 es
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
`,[`u_source`,`u_state`,`u_levels`]))(l),p=j(l);U(u,a,o);let h=O(l,`temporalPosterHold:source`,a,o);S(l,h,e);let{read:g,write:_,fresh:v}=s(l,`temporalPosterHold:state`,a,o,t,String(n));B(l,_,a,o,d,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,h.tex),l.uniform1i(d.uniforms.u_source,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,g.tex),l.uniform1i(d.uniforms.u_prevState,1),l.uniform1f(d.uniforms.u_levels,n),l.uniform1f(d.uniforms.u_holdThreshold,r/255),l.uniform1f(d.uniforms.u_releaseSpeed,i),l.uniform1f(d.uniforms.u_isFirst,+!!v)},p),B(l,null,a,o,f,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,h.tex),l.uniform1i(f.uniforms.u_source,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,_.tex),l.uniform1i(f.uniforms.u_state,1),l.uniform1f(f.uniforms.u_levels,n)},p);let y=N(u,a,o);return y?(m(`Poster Hold`,`WebGL2`,`levels=${n}`),y):R(a,o)},optionTypes:sf,options:cf,defaults:cf,description:`Posterized tone bands update with temporal hysteresis so broad regions stick before snapping to a new tone`,temporal:!0,requiresGL:!0});const Q={FOUNTAIN_PEN:`FOUNTAIN_PEN`,BRUSH_INK:`BRUSH_INK`,MARKER_BLEED:`MARKER_BLEED`},ff={style:{type:A,options:[{name:`Fountain pen`,value:Q.FOUNTAIN_PEN},{name:`Brush ink`,value:Q.BRUSH_INK},{name:`Marker bleed`,value:Q.MARKER_BLEED}],default:Q.FOUNTAIN_PEN,desc:`Choose a restrained pen line, richer brush wash, or heavy marker bleed character`},inkThreshold:{type:z,range:[32,255],step:1,default:176,desc:`Pixels darker than this are treated as freshly inked marks`},dryRate:{type:z,range:[.01,.3],step:.01,default:.05,desc:`How quickly wet marks dry and relax toward the source image`},darkenAmount:{type:z,range:[0,1],step:.05,default:.75,desc:`How much extra darkness wet ink adds before it dries`},edgeShrink:{type:z,range:[0,1],step:.05,default:.4,desc:`How much the wet core recedes as the mark dries`},paperBleed:{type:z,range:[0,1],step:.05,default:.45,desc:`How far neighboring wetness blooms into surrounding pixels`},paperWarmth:{type:z,range:[0,1],step:.05,default:.5,desc:`Warm paper tone that blooms around wet edges as the ink dries`}},pf={style:ff.style.default,inkThreshold:ff.inkThreshold.default,dryRate:ff.dryRate.default,darkenAmount:ff.darkenAmount.default,edgeShrink:ff.edgeShrink.default,paperBleed:ff.paperBleed.default,paperWarmth:ff.paperWarmth.default};let mf=null,hf=null;const gf=e=>Math.max(0,Math.min(1,e));var _f=P({name:`Ink Drying`,func:(e,t=pf)=>{let n=t.style??pf.style,r=Number(t.inkThreshold??pf.inkThreshold),i=n===Q.BRUSH_INK?.035:n===Q.MARKER_BLEED?.06:.05,a=n===Q.BRUSH_INK?.9:n===Q.MARKER_BLEED?.7:.82,o=n===Q.BRUSH_INK?.18:n===Q.MARKER_BLEED?.55:.38,c=n===Q.BRUSH_INK?.35:n===Q.MARKER_BLEED?.7:.42,l=n===Q.BRUSH_INK?.65:n===Q.MARKER_BLEED?.28:.52,u=gf(Number(t.dryRate??i)),d=gf(Number(t.darkenAmount??a)),f=gf(Number(t.edgeShrink??o)),p=gf(Number(t.paperBleed??c)),h=gf(Number(t.paperWarmth??l)),g=e.width,_=e.height,v=H();if(!v)return R(g,_);let{gl:y,canvas:b}=v,x=(e=>mf||=F(e,`#version 300 es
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
`,[`u_source`,`u_prevState`,`u_inkThreshold`,`u_dryRate`,`u_isFirst`]))(y),C=(e=>hf||=F(e,`#version 300 es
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
`,[`u_source`,`u_prevState`,`u_state`,`u_texel`,`u_darkenAmount`,`u_edgeShrink`,`u_paperBleed`,`u_paperWarmth`,`u_style`]))(y),w=j(y);U(b,g,_);let T=O(y,`temporalInkDrying:source`,g,_);S(y,T,e);let{read:E,write:D,fresh:k}=s(y,`temporalInkDrying:state`,g,_,t);B(y,D,g,_,x,()=>{y.activeTexture(y.TEXTURE0),y.bindTexture(y.TEXTURE_2D,T.tex),y.uniform1i(x.uniforms.u_source,0),y.activeTexture(y.TEXTURE1),y.bindTexture(y.TEXTURE_2D,E.tex),y.uniform1i(x.uniforms.u_prevState,1),y.uniform1f(x.uniforms.u_inkThreshold,r/255),y.uniform1f(x.uniforms.u_dryRate,u),y.uniform1f(x.uniforms.u_isFirst,+!!k)},w),B(y,null,g,_,C,()=>{y.activeTexture(y.TEXTURE0),y.bindTexture(y.TEXTURE_2D,T.tex),y.uniform1i(C.uniforms.u_source,0),y.activeTexture(y.TEXTURE1),y.bindTexture(y.TEXTURE_2D,(k?D:E).tex),y.uniform1i(C.uniforms.u_prevState,1),y.activeTexture(y.TEXTURE2),y.bindTexture(y.TEXTURE_2D,D.tex),y.uniform1i(C.uniforms.u_state,2),y.uniform2f(C.uniforms.u_texel,1/g,1/_),y.uniform1f(C.uniforms.u_darkenAmount,d),y.uniform1f(C.uniforms.u_edgeShrink,f),y.uniform1f(C.uniforms.u_paperBleed,p),y.uniform1f(C.uniforms.u_paperWarmth,h),y.uniform1i(C.uniforms.u_style,(e=>e===`BRUSH_INK`?1:e===`MARKER_BLEED`?2:0)(n))},w);let A=N(b,g,_);return A?(m(`Ink Drying`,`WebGL2`,`style=${n} dry=${u}`),A):R(g,_)},optionTypes:ff,options:pf,defaults:pf,description:`Fresh marks dry like fountain pen lines, brush ink washes, or marker bleed depending on the chosen paper-and-ink style`,temporal:!0,requiresGL:!0});const ep={EMA:`EMA`,PREVIOUS_FRAME:`PREVIOUS_FRAME`},tp={source:{type:A,options:[{name:`EMA background`,value:ep.EMA},{name:`Previous frame`,value:ep.PREVIOUS_FRAME}],default:ep.EMA,desc:`Compare against the running background model or just the previous frame`},depth:{type:z,range:[.5,8],step:.5,default:3,desc:`How strongly temporal changes emboss the surface shading`},decay:{type:z,range:[.01,.3],step:.01,default:.08,desc:`How quickly old change history relaxes out of the relief map`},lightAngle:{type:z,range:[0,360],step:5,default:45,desc:`Direction of the relighting used for the embossed temporal surface`},invert:{type:D,default:!1,desc:`Flip raised and recessed motion structure`}},np={source:tp.source.default,depth:tp.depth.default,decay:tp.decay.default,lightAngle:tp.lightAngle.default,invert:tp.invert.default};let rp=null,ip=null;var ap=P({history:{prevInput:!0,ema:!0},name:`Motion Relief`,func:(e,t=np)=>{let n=t.source??np.source,r=Number(t.depth??np.depth),i=Math.max(0,Math.min(1,Number(t.decay??np.decay))),a=Number(t.lightAngle??np.lightAngle)*Math.PI/180,o=!!(t.invert??np.invert),c=t._prevInput??null,l=t._ema??null,u=e.width,d=e.height,f=H();if(!f)return R(u,d);let{gl:p,canvas:h}=f,g=(e=>rp||=F(e,`#version 300 es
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
`,[`u_source`,`u_reference`,`u_prevEnergy`,`u_decayRetain`,`u_haveRef`,`u_refScale`,`u_havePrev`]))(p),_=(e=>ip||=F(e,`#version 300 es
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
`,[`u_source`,`u_energy`,`u_texel`,`u_lightDir`,`u_depthSign`]))(p),v=j(p);U(h,u,d);let y=O(p,`temporalRelief:source`,u,d);S(p,y,e);let b=e=>e?.length===u*d*4,x=null;if(n===ep.PREVIOUS_FRAME&&c&&b(c)){let{tex:e}=O(p,`temporalRelief:reference`,u,d);p.bindTexture(p.TEXTURE_2D,e),p.pixelStorei(p.UNPACK_FLIP_Y_WEBGL,!0),p.texSubImage2D(p.TEXTURE_2D,0,0,0,u,d,p.RGBA,p.UNSIGNED_BYTE,c),x={tex:e,scale:1}}else n===ep.EMA&&l&&b(l)&&(x=C(p,`temporalRelief:ema`,l,u,d));let{read:w,write:T,fresh:E}=s(p,`temporalRelief:energy`,u,d,t);B(p,T,u,d,g,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,y.tex),p.uniform1i(g.uniforms.u_source,0),p.activeTexture(p.TEXTURE1),p.bindTexture(p.TEXTURE_2D,x?.tex??y.tex),p.uniform1i(g.uniforms.u_reference,1),p.activeTexture(p.TEXTURE2),p.bindTexture(p.TEXTURE_2D,w.tex),p.uniform1i(g.uniforms.u_prevEnergy,2),p.uniform1f(g.uniforms.u_decayRetain,1-i),p.uniform1f(g.uniforms.u_haveRef,+!!x),p.uniform1f(g.uniforms.u_refScale,x?.scale??1),p.uniform1f(g.uniforms.u_havePrev,+!E)},v),B(p,null,u,d,_,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,y.tex),p.uniform1i(_.uniforms.u_source,0),p.activeTexture(p.TEXTURE1),p.bindTexture(p.TEXTURE_2D,T.tex),p.uniform1i(_.uniforms.u_energy,1),p.uniform2f(_.uniforms.u_texel,1/u,1/d),p.uniform2f(_.uniforms.u_lightDir,Math.cos(a),Math.sin(a)),p.uniform1f(_.uniforms.u_depthSign,o?-r:r)},v);let D=N(h,u,d);return D?(m(`Motion Relief`,`WebGL2`,`depth=${r} decay=${i}`),D):R(u,d)},optionTypes:tp,options:np,defaults:np,description:`Convert recent motion history into embossed grayscale surface shading so change reads like raised relief`,temporal:!0,requiresGL:!0});const op={levels:{type:z,range:[2,12],step:1,default:4,desc:`Number of flat color bands used for cel shading`},edgeThreshold:{type:z,range:[0,100],step:1,default:28,desc:`Edge sensitivity for the ink outline`},lineColor:{type:r,default:[24,18,18],desc:`Outline color used for the cartoon ink pass`},lineWidth:{type:z,range:[.1,4],step:.1,default:1,desc:`Thickness of the outline`},palette:{type:V,default:t,desc:`Optional output palette and quantization`}},sp={levels:op.levels.default,edgeThreshold:op.edgeThreshold.default,lineColor:op.lineColor.default,lineWidth:op.lineWidth.default,palette:{...op.palette.default,options:{levels:256}}};let cp=null;var lp=P({name:`Toon`,func:(e,t=sp)=>{let{levels:n,edgeThreshold:r,lineColor:i,lineWidth:s,palette:c}=t,l=e.width,f=e.height,p=Math.max(0,s-1),h=Math.ceil(p),g=p+.35,_=Math.min(1,Math.max(.1,s));if(pn()&&t._webglAcceleration!==!1){let t=H();if(t){let{gl:a,canvas:o}=t,d=(e=>cp||={toon:F(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_levels`,`u_edgeThreshold`,`u_lineColor`,`u_lineWidth`,`u_ceilR`,`u_reach`,`u_edgeAlpha`])})(a),p=j(a);U(o,l,f);let v=O(a,`toon:source`,l,f);S(a,v,e),B(a,null,l,f,d.toon,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,v.tex),a.uniform1i(d.toon.uniforms.u_source,0),a.uniform2f(d.toon.uniforms.u_res,l,f),a.uniform1f(d.toon.uniforms.u_levels,n),a.uniform1f(d.toon.uniforms.u_edgeThreshold,r),a.uniform3f(d.toon.uniforms.u_lineColor,i[0]/255,i[1]/255,i[2]/255),a.uniform1f(d.toon.uniforms.u_lineWidth,s),a.uniform1i(d.toon.uniforms.u_ceilR,Math.min(4,h)),a.uniform1f(d.toon.uniforms.u_reach,g),a.uniform1f(d.toon.uniforms.u_edgeAlpha,_)},p);let y=N(o,l,f);if(y){let e=W(c),t=e?y:u(y,l,f,c);if(t)return m(`Toon`,`WebGL2`,`levels=${n} edge=${r}${e?``:`+palettePass`}`),t}}}b(`Toon`,!1,`fallback JS`);let v=o(e,!1),x=e.getContext(`2d`),C=v.getContext(`2d`);if(!x||!C)return e;let w=x.getImageData(0,0,l,f).data,T=new Uint8ClampedArray(w.length),D=y(w,l,f),{magnitude:k}=de(D,l,f),A=s>1?new Float32Array(l*f):k;if(s>1)for(let e=0;e<f;e++)for(let t=0;t<l;t++){let n=0;for(let r=-h;r<=h;r++)for(let i=-h;i<=h;i++){if(Math.hypot(i,r)>g)continue;let a=Math.max(0,Math.min(l-1,t+i)),o=Math.max(0,Math.min(f-1,e+r));n=Math.max(n,k[o*l+a])}A[e*l+t]=n}let M=255/Math.max(1,n-1);for(let e=0;e<f;e++)for(let t=0;t<l;t++){let n=L(t,e,l);if(A[e*l+t]>r){let e=E(c,d(i[0],i[1],i[2],255),c.options);if(s<1){let t=Math.round(Math.round(w[n]/M)*M),r=Math.round(Math.round(w[n+1]/M)*M),i=Math.round(Math.round(w[n+2]/M)*M),o=E(c,d(Math.round(t+(e[0]-t)*_),Math.round(r+(e[1]-r)*_),Math.round(i+(e[2]-i)*_),255),c.options);a(T,n,o[0],o[1],o[2],w[n+3])}else a(T,n,e[0],e[1],e[2],w[n+3]);continue}let o=Math.round(Math.round(w[n]/M)*M),u=Math.round(Math.round(w[n+1]/M)*M),f=Math.round(Math.round(w[n+2]/M)*M),p=E(c,d(o,u,f,w[n+3]),c.options);a(T,n,p[0],p[1],p[2],w[n+3])}return C.putImageData(new ImageData(T,l,f),0,0),v},optionTypes:op,options:sp,defaults:sp});const up=(e,t,n)=>{let r=Math.floor(e/n),i=Math.floor(t/n);return[r,i,e-r*n+(t-i*n)<n?0:1]},dp=(e,t)=>e[0]===t[0]&&e[1]===t[1]&&e[2]===t[2],fp=(e,t,n,r)=>{let i=e*r,a=t*r;return n===0?[i+r/3,a+r/3]:[i+r*2/3,a+r*2/3]},pp={cellSize:{type:z,range:[4,64],step:1,default:16,desc:`Triangle cell size in pixels`},outline:{type:D,default:!1,desc:`Draw seams between neighboring triangle cells`},outlineColor:{type:r,default:[0,0,0],desc:`Outline color when seam drawing is enabled`},palette:{type:V,default:t,desc:`Optional output palette and quantization`}},mp={cellSize:pp.cellSize.default,outline:pp.outline.default,outlineColor:pp.outlineColor.default,palette:{...pp.palette.default,options:{levels:256}}};let hp=null;var gp=P({name:`Triangle Pixelate`,func:(e,t=mp)=>{let{cellSize:n,outline:r,outlineColor:i,palette:a}=t,s=e.width,l=e.height;if(pn()&&t._webglAcceleration!==!1){let t=H();if(t){let{gl:o,canvas:c}=t,d=(e=>hp||={tp:F(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_size`,`u_outline`,`u_outlineColor`])})(o),f=j(o);U(c,s,l);let p=O(o,`trianglePixelate:source`,s,l);S(o,p,e),B(o,null,s,l,d.tp,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,p.tex),o.uniform1i(d.tp.uniforms.u_source,0),o.uniform2f(d.tp.uniforms.u_res,s,l),o.uniform1f(d.tp.uniforms.u_size,n),o.uniform1i(d.tp.uniforms.u_outline,+!!r),o.uniform3f(d.tp.uniforms.u_outlineColor,i[0]/255,i[1]/255,i[2]/255)},f);let h=N(c,s,l);if(h){let e=W(a),t=e?h:u(h,s,l,a);if(t)return m(`Triangle Pixelate`,`WebGL2`,`size=${n}${e?``:`+palettePass`}`),t}}}b(`Triangle Pixelate`,!1,`fallback JS`);let f=o(e,!1),p=e.getContext(`2d`),h=f.getContext(`2d`);if(!p||!h)return e;let g=p.getImageData(0,0,s,l).data,_=new Uint8ClampedArray(g.length);for(let e=0;e<l;e++)for(let t=0;t<s;t++){let o=up(t,e,n),u=L(t,e,s);if(r){let r=up(Math.min(s-1,t+1),e,n),a=up(t,Math.min(l-1,e+1),n);if(!dp(o,r)||!dp(o,a)){_[u]=i[0],_[u+1]=i[1],_[u+2]=i[2],_[u+3]=255;continue}}let[f,p]=fp(o[0],o[1],o[2],n),m=c(0,s-1,Math.round(f)),h=c(0,l-1,Math.round(p)),v=L(m,h,s),y=E(a,d(g[v],g[v+1],g[v+2],g[v+3]),a.options);_[u]=y[0],_[u+1]=y[1],_[u+2]=y[2],_[u+3]=g[v+3]}return h.putImageData(new ImageData(_,s,l),0,0),f},optionTypes:pp,options:mp,defaults:mp});const _p={LUMINANCE:`LUMINANCE`,X:`X`,Y:`Y`},em={BRIGHT_RECENT:`BRIGHT_RECENT`,BRIGHT_OLDEST:`BRIGHT_OLDEST`},tm={LUMINANCE:0,X:1,Y:2},nm=/* @__PURE__ */ new Map,rm={depth:{type:z,range:[4,30],step:1,default:16,desc:`How many frames of history the warp can sample across`},source:{type:A,options:[{name:`Luminance`,value:_p.LUMINANCE},{name:`Position X`,value:_p.X},{name:`Position Y`,value:_p.Y}],default:_p.LUMINANCE,desc:`What drives the per-pixel frame delay`},direction:{type:A,options:[{name:`Bright = recent`,value:em.BRIGHT_RECENT},{name:`Bright = oldest`,value:em.BRIGHT_OLDEST}],default:em.BRIGHT_RECENT,desc:`How the driver maps into older or newer history`}},im={depth:rm.depth.default,source:rm.source.default,direction:rm.direction.default};let am=null;const om=/* @__PURE__ */ new Map,sm=(e,t,n,r,i,a)=>{for(let[r,{tex:i,lastFrame:a}]of om)r!==t&&Math.abs(n-a)>1&&(e.deleteTexture(i),om.delete(r));let o=`${r}x${i}x${a}`,s=om.get(t);if(s&&s.size===o)return n===0&&(s.head=s.filled=0),s.lastFrame=n,s;s&&e.deleteTexture(s.tex),om.delete(t);let c=e.createTexture();if(!c)return null;e.bindTexture(e.TEXTURE_2D_ARRAY,c),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage3D(e.TEXTURE_2D_ARRAY,0,e.RGBA8,r,i,a,0,e.RGBA,e.UNSIGNED_BYTE,null);let l={tex:c,size:o,head:0,filled:0,lastFrame:n};return om.set(t,l),l};var cm=P({name:`Time-warp Displacement`,func:(e,t=im)=>{let{source:n,direction:r}=t,{_frameIndex:i=0,_chainIndex:a=0}=t,s=e.width,c=e.height,l=Math.min(t.depth,Math.max(2,Math.floor(268435456/(s*c*4)))),u=r===em.BRIGHT_OLDEST;if(pn()&&t._webglAcceleration!==!1){let t=H();if(t){let{gl:r,canvas:o}=t,d=(e=>am||=F(e,`#version 300 es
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
`,[`u_frames`,`u_res`,`u_filled`,`u_head`,`u_depth`,`u_source`,`u_invert`]))(r),f=j(r);U(o,s,c);let p=sm(r,a,i,s,c,l);if(p){let t=p.head%l;r.bindTexture(r.TEXTURE_2D_ARRAY,p.tex),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!0),r.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,t,s,c,1,r.RGBA,r.UNSIGNED_BYTE,e),p.head++,p.filled=Math.min(p.filled+1,l),B(r,null,s,c,d,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D_ARRAY,p.tex),r.uniform1i(d.uniforms.u_frames,0),r.uniform2f(d.uniforms.u_res,s,c),r.uniform1i(d.uniforms.u_filled,p.filled),r.uniform1i(d.uniforms.u_head,p.head),r.uniform1i(d.uniforms.u_depth,l),r.uniform1i(d.uniforms.u_source,tm[n]??0),r.uniform1i(d.uniforms.u_invert,+!!u)},f);let i=N(o,s,c);if(i)return m(`Time-warp Displacement`,`WebGL2`,`${n} depth=${l} filled=${p.filled}`),i}}}b(`Time-warp Displacement`,!1,`fallback JS`);let d=o(e,!1),f=e.getContext(`2d`),p=d.getContext(`2d`);if(!f||!p)return e;let h=f.getImageData(0,0,s,c).data,g=`${s}x${c}x${l}`,_=nm.get(a);_&&_.size===g&&i!==0||(_={frames:[],head:0,size:g},nm.set(a,_));let{frames:v}=_;v[_.head%l]=new Uint8ClampedArray(h),_.head++;let{head:y}=_,x=Math.min(y,l),S=new Uint8ClampedArray(h.length);for(let e=0;e<c;e++)for(let t=0;t<s;t++){let r=L(t,e,s),i=n===_p.X?t/Math.max(1,s-1):n===_p.Y?e/Math.max(1,c-1):(.2126*h[r]+.7152*h[r+1]+.0722*h[r+2])/255;u&&(i=1-i);let a=Math.min(x-1,Math.round(i*(x-1))),o=v[((y-1-a)%l+l)%l]||h;S[r]=o[r],S[r+1]=o[r+1],S[r+2]=o[r+2],S[r+3]=o[r+3]}return p.putImageData(new ImageData(S,s,c),0,0),d},optionTypes:rm,options:im,defaults:im,description:`Sample different moments from recent history on a per-pixel basis for surreal time-sliced motion warping`,temporal:!0});e(()=>{om.clear()});const lm=()=>({historyFrames:[],historyHead:0,historyWidth:0,historyHeight:0,historyDepth:0,lastFrameIndex:-1,arrTex:null,arrSize:``,glHistoryHead:0,glHistoryFilled:0,glHistoryW:0,glHistoryH:0,glHistoryWindow:0}),um=ce(lm,({arrTex:e})=>{e&&H()?.gl.deleteTexture(e)});let $=lm();const dm=(e,t,n)=>{$.historyFrames=[],$.historyHead=0,$.historyWidth=e,$.historyHeight=t,$.historyDepth=n},fm=(e,t)=>{for(let n=1;n<t;n++){let t=e[n],r=n-1;for(;r>=0&&e[r]>t;)e[r+1]=e[r],r--;e[r+1]=t}},pm=(e,t,n,r)=>{for(let i=0;i<t;i++)r[i]=e[i][n];return fm(r,t),r[Math.floor(t*.5)]},mm={windowSize:{type:z,range:[3,9],step:2,default:5,desc:`How many recent frames participate in the temporal median consensus`}},hm={windowSize:mm.windowSize.default};let gm=null;const _m=(e,t,n)=>{let r=`${t}x${n}`;if($.arrTex&&$.arrSize===r)return $.arrTex;$.arrTex&&e.deleteTexture($.arrTex);let i=e.createTexture();return i?(e.bindTexture(e.TEXTURE_2D_ARRAY,i),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage3D(e.TEXTURE_2D_ARRAY,0,e.RGBA8,t,n,9,0,e.RGBA,e.UNSIGNED_BYTE,null),$.arrTex=i,$.arrSize=r,i):null};var eh=P({name:`Time Median`,func:(e,t=hm)=>{$=um(t);let n=Math.min(9,Math.max(3,Math.round(Number(t.windowSize??hm.windowSize)))),r=Number(t._frameIndex??0),i=e.width,a=e.height;if(pn()&&t._webglAcceleration!==!1){let t=H();if(t){let{gl:o,canvas:s}=t,c=(e=>gm||={prog:F(e,`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2DArray u_frames;
uniform int  u_filled;
uniform int  u_latest;

void sortInPlace(inout float v[9], int n) {
  for (int i = 1; i < 9; i++) {
    if (i >= n) break;
    float x = v[i];
    int j = i - 1;
    for (int k = 0; k < 9; k++) {
      if (j < 0) break;
      if (v[j] <= x) break;
      v[j + 1] = v[j];
      j--;
    }
    v[j + 1] = x;
  }
}

void main() {
  float vr[9];
  float vg[9];
  float vb[9];
  float a = 0.0;
  for (int i = 0; i < 9; i++) {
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
  for (int i = 0; i < 9; i++) {
    if (i == mid) { r = vr[i]; g = vg[i]; b = vb[i]; }
  }
  fragColor = vec4(r, g, b, a);
}
`,[`u_frames`,`u_filled`,`u_latest`])})(o),l=j(o);U(s,i,a);let u=_m(o,i,a);if(u){let t=r===0&&$.lastFrameIndex>0;($.glHistoryW!==i||$.glHistoryH!==a||$.glHistoryWindow!==n||t)&&($.glHistoryW=i,$.glHistoryH=a,$.glHistoryWindow=n,$.glHistoryHead=0,$.glHistoryFilled=0),$.lastFrameIndex=r;let d=$.glHistoryHead%n;o.bindTexture(o.TEXTURE_2D_ARRAY,u),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!0),o.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,d,i,a,1,o.RGBA,o.UNSIGNED_BYTE,e),$.glHistoryHead++,$.glHistoryFilled=Math.min($.glHistoryFilled+1,n);let f=$.glHistoryFilled;B(o,null,i,a,c.prog,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D_ARRAY,u),o.uniform1i(c.prog.uniforms.u_frames,0),o.uniform1i(c.prog.uniforms.u_filled,f),o.uniform1i(c.prog.uniforms.u_latest,d)},l);let p=N(s,i,a);if(p)return m(`Time Median`,`WebGL2`,`window=${n} filled=${f}`),p}}}b(`Time Median`,!1,`fallback JS`);let s=o(e,!1),c=e.getContext(`2d`),l=s.getContext(`2d`);if(!c||!l)return e;let u=c.getImageData(0,0,i,a).data,d=r===0&&$.lastFrameIndex>0;($.historyWidth!==i||$.historyHeight!==a||$.historyDepth!==n||d)&&dm(i,a,n),$.lastFrameIndex=r,$.historyFrames[$.historyHead%n]=new Uint8ClampedArray(u),$.historyHead+=1;let f=Math.min($.historyHead,n),p=$.historyFrames.slice(0,f),h=new Uint8ClampedArray(u.length),g=Array(f),_=Array(f),v=Array(f);for(let e=0;e<u.length;e+=4)h[e]=pm(p,f,e,g),h[e+1]=pm(p,f,e+1,_),h[e+2]=pm(p,f,e+2,v),h[e+3]=u[e+3];return l.putImageData(new ImageData(h,i,a),0,0),s},optionTypes:mm,options:hm,defaults:hm,description:`Take the per-pixel median across recent frames to suppress brief motion and flicker while preserving stable structure`,temporal:!0});const th={blend:{type:z,range:[0,.95],step:.01,default:.85,desc:`How much of the clamped history to keep — higher smooths more but can soften detail`},slack:{type:z,range:[0,32],step:1,default:4,desc:`Extra slack on the 3×3 neighborhood AABB before history clipping — higher allows more ghosting on motion`}},nh={blend:th.blend.default,slack:th.slack.default};let rh=null;var ih=P({history:{prevOutput:!0},name:`Temporal AA`,func:(e,t=nh)=>{let n=Math.min(.95,Math.max(0,Number(t.blend??nh.blend))),r=Math.max(0,Number(t.slack??nh.slack)),i=t._prevOutput??null,a=e.width,o=e.height,s=H();if(!s)return R(a,o);let{gl:c,canvas:l}=s,u=(e=>rh||=F(e,`#version 300 es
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
`,[`u_source`,`u_history`,`u_texel`,`u_blend`,`u_slack`]))(c),d=j(c);U(l,a,o);let f=O(c,`temporalAA:source`,a,o);S(c,f,e);let p=O(c,`temporalAA:history`,a,o),h=!!i&&i.length===a*o*4&&n>0;h&&(c.bindTexture(c.TEXTURE_2D,p.tex),c.pixelStorei(c.UNPACK_FLIP_Y_WEBGL,!0),c.texSubImage2D(c.TEXTURE_2D,0,0,0,a,o,c.RGBA,c.UNSIGNED_BYTE,i)),B(c,null,a,o,u,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.uniforms.u_source,0),c.activeTexture(c.TEXTURE1),c.bindTexture(c.TEXTURE_2D,h?p.tex:f.tex),c.uniform1i(u.uniforms.u_history,1),c.uniform2f(u.uniforms.u_texel,1/a,1/o),c.uniform1f(u.uniforms.u_blend,h?n:0),c.uniform1f(u.uniforms.u_slack,r/255)},d);let g=N(l,a,o);return g?(m(`Temporal AA`,`WebGL2`,`blend=${n} slack=${r}`),g):R(a,o)},optionTypes:th,options:nh,defaults:nh,description:`Blend the previous output back into the current frame, neighborhood-clamped to suppress ghosting — temporal anti-aliasing for video`,temporal:!0,requiresGL:!0,autoAnimate:!0});const ah={P1:`P1`,P2:`P2`,PMM:`PMM`,P4M:`P4M`,P6M:`P6M`},oh={group:{type:A,options:[{name:`P1 (translate)`,value:ah.P1},{name:`P2 (rotate 180°)`,value:ah.P2},{name:`PMM (mirror both axes)`,value:ah.PMM},{name:`P4M (square kaleidoscope)`,value:ah.P4M},{name:`P6M (hex kaleidoscope)`,value:ah.P6M}],default:ah.P4M,desc:`Wallpaper symmetry group`},cellSize:{type:z,range:[10,800],step:1,default:120,desc:`Fundamental-domain size (px)`},centerX:{type:z,range:[0,1],step:.01,default:.5,desc:`Tiling centre X (fraction of width)`},centerY:{type:z,range:[0,1],step:.01,default:.5,desc:`Tiling centre Y (fraction of height)`},angle:{type:z,range:[0,360],step:1,default:0,desc:`Overall rotation (degrees)`},palette:{type:V,default:t,desc:`Optional output palette and quantization`}},sh={group:oh.group.default,cellSize:oh.cellSize.default,centerX:oh.centerX.default,centerY:oh.centerY.default,angle:oh.angle.default,palette:{...oh.palette.default,options:{levels:256}}},ch={P1:0,P2:1,PMM:2,P4M:3,P6M:4};let lh=null;var uh=P({name:`Wallpaper Tiling`,func:(e,t=sh)=>{let n=pt(t.group,[ah.P1,ah.P2,ah.PMM,ah.P4M,ah.P6M],sh.group),r=I(t.cellSize,sh.cellSize,10,800,!0),i=I(t.centerX,sh.centerX,0,1),a=I(t.centerY,sh.centerY,0,1),s=I(t.angle,sh.angle,0,360),c=ne(t.palette,sh.palette),l=e.width,d=e.height;if(pn()&&t._webglAcceleration!==!1){let t=H();if(t){let{gl:o,canvas:f}=t,p=(e=>lh||={prog:F(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_group`,`u_cellSize`,`u_centre`,`u_angle`,`u_levels`])})(o),h=j(o);U(f,l,d);let g=O(o,`wallpaper:source`,l,d);S(o,g,e),o.bindTexture(o.TEXTURE_2D,g.tex),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),B(o,null,l,d,p.prog,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,g.tex),o.uniform1i(p.prog.uniforms.u_source,0),o.uniform2f(p.prog.uniforms.u_res,l,d),o.uniform1i(p.prog.uniforms.u_group,ch[n]??3),o.uniform1f(p.prog.uniforms.u_cellSize,r),o.uniform2f(p.prog.uniforms.u_centre,i*l,a*d),o.uniform1f(p.prog.uniforms.u_angle,s*Math.PI/180);let e=W(c),t=c.options;o.uniform1f(p.prog.uniforms.u_levels,e?t?.levels??256:256)},h);let _=N(f,l,d);if(_){let e=W(c),t=e?_:u(_,l,d,c);if(t)return m(`Wallpaper Tiling`,`WebGL2`,`${n} cell=${r}${e?``:`+palettePass`}`),t}}}return b(`Wallpaper Tiling`,!1,`needs WebGL2`),o(e,!0)},optionTypes:oh,options:sh,defaults:sh,description:`Crystallographic symmetry tiling (P1 / P2 / PMM / P4M / P6M) — reflects & rotates the image into a repeating wallpaper pattern`,noWASM:`Pure per-pixel coordinate remap; GL natural fit.`});const dh={LUMA:`LUMA`,INVERSE_LUMA:`INVERSE_LUMA`},fh={POSITIVE:`POSITIVE`,NEGATIVE:`NEGATIVE`},ph={densitySource:{type:A,options:[{name:`Bright is dense`,value:dh.LUMA},{name:`Dark is dense`,value:dh.INVERSE_LUMA}],default:dh.LUMA,desc:`Which end of the luminance range stands in for path-integrated density`},attenuation:{type:z,range:[0,8],step:.05,default:2.6,desc:`Attenuation coefficient × thickness (μ·t) driving the Beer–Lambert exponential`},display:{type:A,options:[{name:`Positive (bone white)`,value:fh.POSITIVE},{name:`Film negative`,value:fh.NEGATIVE}],default:fh.POSITIVE,desc:`Lightbox positive showing 1−T, or the raw transmitted-intensity negative`},scatter:{type:z,range:[0,1],step:.01,default:.28,desc:`Fraction of the detected signal arriving as Compton-scattered veiling glare`},scatterRadius:{type:z,range:[1,40],step:1,default:32,desc:`Spread of the scattered-radiation pedestal, in pixels`},dose:{type:z,range:[4,400],step:1,default:80,desc:`Relative photon fluence; higher dose means less quantum mottle`},mottle:{type:z,range:[0,1],step:.01,default:.1,desc:`Gain on the Poisson photon noise: the grain is coarsest in the open beam, while dense regions lose signal-to-noise`},tint:{type:r,default:[186,208,255],desc:`Cool viewing-box cast applied to the developed image`},tintStrength:{type:z,range:[0,1],step:.01,default:.3,desc:`How strongly the viewing-box tint colours the result`}},mh={densitySource:ph.densitySource.default,attenuation:ph.attenuation.default,display:ph.display.default,scatter:ph.scatter.default,scatterRadius:ph.scatterRadius.default,dose:ph.dose.default,mottle:ph.mottle.default,tint:ph.tint.default,tintStrength:ph.tintStrength.default},hh=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform float u_attenuation;
uniform int u_densitySource;
${cr}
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
`,gh=`#version 300 es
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
${cr}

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
`;let _h=null;var eg=P({name:`X-Ray`,func:(e,t=mh)=>{let n=pt(t.densitySource,[dh.LUMA,dh.INVERSE_LUMA],mh.densitySource),r=pt(t.display,[fh.POSITIVE,fh.NEGATIVE],mh.display),i=I(t.attenuation,mh.attenuation,0,8),a=I(t.scatter,mh.scatter,0,1),o=I(t.scatterRadius,mh.scatterRadius,1,40,!0),s=I(t.dose,mh.dose,4,400),c=I(t.mottle,mh.mottle,0,1),l=M(t.tint,mh.tint),u=I(t.tintStrength,mh.tintStrength,0,1),d=I(t._frameIndex,0,0,1e9,!0),f=e.width,p=e.height,h=H();if(!h)return R(f,p);let{gl:g,canvas:_}=h,v=(e=>_h||={attenuate:F(e,hh,[`u_source`,`u_attenuation`,`u_densitySource`]),blur:F(e,`#version 300 es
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
  for (int k = -40; k <= 40; k++) {
    if (k < -u_radius || k > u_radius) continue;
    float w = exp(-float(k * k) * inv2s2);
    float nx = clamp(x + float(k) * u_axis.x, 0.0, u_res.x - 1.0);
    float ny = clamp(y + float(k) * u_axis.y, 0.0, u_res.y - 1.0);
    acc += w * texture(u_input, vec2((nx + 0.5) / u_res.x, (ny + 0.5) / u_res.y)).rgb;
    wsum += w;
  }
  fragColor = vec4(acc / wsum, 1.0);
}
`,[`u_input`,`u_res`,`u_axis`,`u_radius`,`u_sigma`]),develop:F(e,gh,[`u_source`,`u_primary`,`u_scatter`,`u_res`,`u_scatterMix`,`u_dose`,`u_mottle`,`u_seed`,`u_positive`,`u_tint`,`u_tintStrength`])})(g),y=j(g);U(_,f,p);let b=O(g,`xray:source`,f,p);S(g,b,e);let x=e=>sn(g,e,f,p)??O(g,e,f,p),C=x(`xray:primary`),w=x(`xray:tmp`),T=x(`xray:scatter`);B(g,C,f,p,v.attenuate,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,b.tex),g.uniform1i(v.attenuate.uniforms.u_source,0),g.uniform1f(v.attenuate.uniforms.u_attenuation,i),g.uniform1i(v.attenuate.uniforms.u_densitySource,+(n===dh.INVERSE_LUMA))},y);let E=dr(o),D=Math.min(40,Math.max(1,Math.ceil(E*3))),k=(e,t,n,r)=>{B(g,t,f,p,v.blur,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,e.tex),g.uniform1i(v.blur.uniforms.u_input,0),g.uniform2f(v.blur.uniforms.u_res,f,p),g.uniform2f(v.blur.uniforms.u_axis,n,r),g.uniform1i(v.blur.uniforms.u_radius,D),g.uniform1f(v.blur.uniforms.u_sigma,E)},y)};k(C,w,1,0),k(w,T,0,1),B(g,null,f,p,v.develop,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,b.tex),g.uniform1i(v.develop.uniforms.u_source,0),g.activeTexture(g.TEXTURE1),g.bindTexture(g.TEXTURE_2D,C.tex),g.uniform1i(v.develop.uniforms.u_primary,1),g.activeTexture(g.TEXTURE2),g.bindTexture(g.TEXTURE_2D,T.tex),g.uniform1i(v.develop.uniforms.u_scatter,2),g.uniform2f(v.develop.uniforms.u_res,f,p),g.uniform1f(v.develop.uniforms.u_scatterMix,a),g.uniform1f(v.develop.uniforms.u_dose,s),g.uniform1f(v.develop.uniforms.u_mottle,c),g.uniform1f(v.develop.uniforms.u_seed,d*1.618),g.uniform1i(v.develop.uniforms.u_positive,+(r===fh.POSITIVE)),g.uniform3f(v.develop.uniforms.u_tint,l[0],l[1],l[2]),g.uniform1f(v.develop.uniforms.u_tintStrength,u)},y);let A=N(_,f,p);return A?(m(`X-Ray`,`WebGL2`,`${r} mu*t=${i} dose=${s}`),A):R(f,p)},optionTypes:ph,options:mh,defaults:mh,description:`Beer–Lambert radiograph proxy — a photograph carries no radiodensity data, so image luminance stands in for path-integrated density — with Compton-scatter veiling glare and dose-dependent quantum mottle`,requiresGL:!0});const tg={REVERSIBLE_53:`REVERSIBLE_53`,IRREVERSIBLE_97:`IRREVERSIBLE_97`},ng={transform:{type:A,options:[{name:`5/3-derived profile`,value:tg.REVERSIBLE_53},{name:`9/7-derived profile`,value:tg.IRREVERSIBLE_97}],default:tg.IRREVERSIBLE_97,desc:`Kernel profile derived from JPEG 2000's 5/3 or 9/7 analysis filters`},scale:{type:A,options:[{name:`2 px`,value:2},{name:`4 px`,value:4},{name:`8 px`,value:8}],default:4,desc:`Base spacing for the first undecimated multiscale decomposition level`},levels:{type:z,range:[1,4],step:1,default:3,desc:`Number of dyadic, undecimated detail levels`},channels:{type:A,options:[{name:`RGB`,value:`RGB`},{name:`Luma detail`,value:`LUMA`},{name:`Chroma detail`,value:`CHROMA`}],default:`LUMA`,desc:`Color components most affected by coefficient loss`},quality:{type:z,range:[1,100],step:1,default:38,desc:`Coefficient precision; lower values produce stronger codec breakup`},detailLoss:{type:z,range:[0,1],step:.01,default:.72,desc:`Attenuation of horizontal, vertical, and diagonal detail bands`},bitplaneDrop:{type:z,range:[0,7],step:1,default:2,desc:`Discard simulated least-significant coefficient bit-planes`},codeblockLoss:{type:z,range:[0,1],step:.01,default:.04,desc:`Drop deterministic 32x32 simulated coefficient blocks`},ringing:{type:z,range:[0,1],step:.01,default:.22,desc:`Haloing around reconstructed high-contrast edges`},randomSeed:{type:z,range:[0,9999],step:1,default:2e3,desc:`Deterministic code-block loss seed`}},rg={transform:ng.transform.default,scale:ng.scale.default,levels:ng.levels.default,channels:ng.channels.default,quality:ng.quality.default,detailLoss:ng.detailLoss.default,bitplaneDrop:ng.bitplaneDrop.default,codeblockLoss:ng.codeblockLoss.default,ringing:ng.ringing.default,randomSeed:ng.randomSeed.default};let ig=null;const ag={RGB:0,LUMA:1,CHROMA:2},og=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))};var sg=P({name:`Wavelet Codec`,func:(e,t=rg)=>{let n=e.width,r=e.height;if(n<1||r<1)return e;let i=H();if(!i)return R(n,r);let{gl:a,canvas:o}=i,s=(e=>ig||=F(e,`#version 300 es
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
`,[`u_source`,`u_res`,`u_scale`,`u_quantStep`,`u_detailKeep`,`u_ringing`,`u_channels`,`u_transform`,`u_levels`,`u_bitplaneDrop`,`u_codeblockLoss`,`u_seed`,`u_lossless`]))(a),c=j(a);U(o,n,r);let l=O(a,`waveletCodec:source`,n,r);S(a,l,e);let u=String(t.transform)===tg.REVERSIBLE_53?tg.REVERSIBLE_53:tg.IRREVERSIBLE_97,d=[2,4,8].includes(Number(t.scale))?Number(t.scale):rg.scale,f=Math.round(og(t.levels,rg.levels,1,4)),p=Math.round(og(t.quality,rg.quality,1,100)),h=og(t.detailLoss,rg.detailLoss,0,1),g=Math.round(og(t.bitplaneDrop,rg.bitplaneDrop,0,7)),_=og(t.codeblockLoss,rg.codeblockLoss,0,1),v=og(t.ringing,rg.ringing,0,1),y=og(t.randomSeed,rg.randomSeed,0,9999),b=u===tg.REVERSIBLE_53&&p===100&&h===0&&g===0&&_===0&&v===0,x=.002+((101-p)/100)**1.6*.28;B(a,null,n,r,s,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.tex),a.uniform1i(s.uniforms.u_source,0),a.uniform2f(s.uniforms.u_res,n,r),a.uniform1f(s.uniforms.u_scale,d),a.uniform1f(s.uniforms.u_quantStep,x),a.uniform1f(s.uniforms.u_detailKeep,1-h),a.uniform1f(s.uniforms.u_ringing,v),a.uniform1i(s.uniforms.u_channels,ag[String(t.channels)]??1),a.uniform1i(s.uniforms.u_transform,u===tg.REVERSIBLE_53?0:1),a.uniform1i(s.uniforms.u_levels,f),a.uniform1f(s.uniforms.u_bitplaneDrop,g),a.uniform1f(s.uniforms.u_codeblockLoss,_),a.uniform1f(s.uniforms.u_seed,y),a.uniform1i(s.uniforms.u_lossless,+!!b)},c);let C=N(o,n,r);return C?(m(`Wavelet Codec`,`WebGL2`,`${u} levels=${f} quality=${p}${b?` lossless`:``}`),C):R(n,r)},optionTypes:ng,options:rg,defaults:rg,description:`JPEG 2000-inspired undecimated multiscale decomposition with 5/3- or 9/7-derived kernels, bit-plane loss and code-block damage`,requiresGL:!0});const cg={surface:n,cellSize:{type:z,range:[2,64],step:1,default:12,desc:`Source-pixel block size used to build terrain columns`},heightScale:{type:z,range:[.05,1],step:.05,default:.55,desc:`Maximum luminance-derived column height`},pitch:{type:z,range:[10,80],step:1,default:35,desc:`Virtual camera elevation`},yaw:{type:z,range:[-180,180],step:1,default:28,desc:`Virtual camera orbit around the landscape`},fog:{type:z,range:[0,2],step:.05,default:.35,desc:`Distance fog density`},sunAngle:{type:z,range:[0,360],step:1,default:135,desc:`Directional terrain light`},waterLevel:{type:z,range:[0,.8],step:.02,default:0,desc:`Optional blue floor that fills low terrain`},skyColor:{type:r,default:[104,146,194],desc:`Sky and distance-fog color`},palette:{type:V,default:t,desc:`Optional output palette quantization`}},lg={surface:n.default,cellSize:cg.cellSize.default,heightScale:cg.heightScale.default,pitch:cg.pitch.default,yaw:cg.yaw.default,fog:cg.fog.default,sunAngle:cg.sunAngle.default,waterLevel:cg.waterLevel.default,skyColor:cg.skyColor.default,palette:{...cg.palette.default,options:{levels:256}}};var ug=P({name:`Voxel Landscape`,func:(e,t=lg)=>{let n=e.width,r=e.height,i=f({source:e,width:n,height:r,key:`voxelLandscape`,fragmentShader:`#version 300 es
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
}`,shape:t.surface===ae.SHAPE,uniformNames:[`u_cellSize`,`u_heightScale`,`u_pitch`,`u_yaw`,`u_fog`,`u_sunAngle`,`u_waterLevel`,`u_skyColor`],setUniforms:(e,n)=>{e.uniform1f(n.u_cellSize,t.cellSize),e.uniform1f(n.u_heightScale,t.heightScale),e.uniform1f(n.u_pitch,t.pitch),e.uniform1f(n.u_yaw,t.yaw),e.uniform1f(n.u_fog,t.fog),e.uniform1f(n.u_sunAngle,t.sunAngle),e.uniform1f(n.u_waterLevel,t.waterLevel),e.uniform3f(n.u_skyColor,t.skyColor[0],t.skyColor[1],t.skyColor[2])}});if(!i)return e;let a=W(t.palette);return m(`Voxel Landscape`,`WebGL2`,`cell=${t.cellSize}${a?``:`+palettePass`}`),a?i:u(i,n,r,t.palette)??i},optionTypes:cg,options:lg,defaults:lg,description:`Raycast source-colored voxel columns into a tiny image-derived landscape`,requiresGL:!0});const dg=`#version 300 es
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
${cr}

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
}`,fg={lightX:{type:z,range:[0,1],step:.01,default:.5,desc:`Horizontal light position across the image`},lightY:{type:z,range:[0,1],step:.01,default:.2,desc:`Vertical light position across the image`},density:{type:z,range:[.1,2],step:.05,default:.9,desc:`Length and spacing of the integrated light ray`},decay:{type:z,range:[.85,1],step:.0025,default:.965,desc:`Light retained at each ray-march step`},exposure:{type:z,range:[0,.2],step:.005,default:.055,desc:`Overall volumetric shaft brightness`},threshold:{type:z,range:[0,1],step:.01,default:.62,desc:`Source luminance that emits into the fog`},noise:{type:z,range:[0,1],step:.05,default:.28,desc:`Animated density variation in the fog`},animateSpeed:{type:z,rate:!0,range:[0,3],step:.05,default:.5,desc:`Fog-noise animation speed`},tint:{type:r,default:[255,224,168],desc:`Scattered light color`},palette:{type:V,default:t,desc:`Optional output palette quantization`}},pg={lightX:fg.lightX.default,lightY:fg.lightY.default,density:fg.density.default,decay:fg.decay.default,exposure:fg.exposure.default,threshold:fg.threshold.default,noise:fg.noise.default,animateSpeed:fg.animateSpeed.default,tint:fg.tint.default,palette:{...fg.palette.default,options:{levels:256}}};var mg=P({name:`Volumetric Light`,func:(e,t=pg)=>{let n=t,r=e.width,i=e.height,a=f({source:e,width:r,height:i,key:`volumetricLight`,fragmentShader:dg,uniformNames:[`u_lightPos`,`u_density`,`u_decay`,`u_exposure`,`u_threshold`,`u_noise`,`u_time`,`u_tint`],setUniforms:(e,r)=>{e.uniform2f(r.u_lightPos,t.lightX,1-t.lightY),e.uniform1f(r.u_density,t.density),e.uniform1f(r.u_decay,t.decay),e.uniform1f(r.u_exposure,t.exposure),e.uniform1f(r.u_threshold,t.threshold),e.uniform1f(r.u_noise,t.noise),e.uniform1f(r.u_time,(n._frameIndex??0)*t.animateSpeed*.07),e.uniform3f(r.u_tint,t.tint[0],t.tint[1],t.tint[2])}});if(!a)return e;let o=W(t.palette);return m(`Volumetric Light`,`WebGL2`,`density=${t.density} linear-shafts${o?``:`+palettePass`}`),o?a:u(a,r,i,t.palette)??a},optionTypes:fg,options:pg,defaults:pg,description:`Integrate bright source pixels through animated fog into volumetric light shafts`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0});const hg={thickness:{type:z,range:[80,1200],step:10,default:420,desc:`Base optical film thickness in nanometers`},variation:{type:z,range:[0,8],step:.1,default:3.2,desc:`Luminance-driven thickness and normal variation`},ior:{type:z,range:[1.01,2.5],step:.01,default:1.42,desc:`Film index of refraction`},lightAngle:{type:z,range:[0,360],step:1,default:135,desc:`Incident light direction`},intensity:{type:z,range:[0,1],step:.05,default:.8,desc:`Interference color strength`},roughness:{type:z,range:[0,1],step:.05,default:.12,desc:`Microscopic disorder that softens spectral bands`},driftSpeed:{type:z,rate:!0,range:[0,2],step:.05,default:.12,desc:`Slow film-thickness drift speed`},palette:{type:V,default:t,desc:`Optional output palette quantization`}},gg={thickness:hg.thickness.default,variation:hg.variation.default,ior:hg.ior.default,lightAngle:hg.lightAngle.default,intensity:hg.intensity.default,roughness:hg.roughness.default,driftSpeed:hg.driftSpeed.default,palette:{...hg.palette.default,options:{levels:256}}};var _g=P({name:`Thin-Film Iridescence`,func:(e,t=gg)=>{let n=t,r=e.width,i=e.height,a=f({source:e,width:r,height:i,key:`thinFilmIridescence`,fragmentShader:`#version 300 es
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
}`,uniformNames:[`u_thickness`,`u_variation`,`u_ior`,`u_lightAngle`,`u_intensity`,`u_roughness`,`u_time`],setUniforms:(e,r)=>{e.uniform1f(r.u_thickness,t.thickness),e.uniform1f(r.u_variation,t.variation),e.uniform1f(r.u_ior,t.ior),e.uniform1f(r.u_lightAngle,t.lightAngle),e.uniform1f(r.u_intensity,t.intensity),e.uniform1f(r.u_roughness,t.roughness),e.uniform1f(r.u_time,(n._frameIndex??0)*t.driftSpeed*.02)}});if(!a)return e;let o=W(t.palette);return m(`Thin-Film Iridescence`,`WebGL2`,`thickness=${t.thickness}nm${o?``:`+palettePass`}`),o?a:u(a,r,i,t.palette)??a},optionTypes:hg,options:gg,defaults:gg,description:`Simulate wavelength-dependent soap, oil, shell, and holographic-film interference`,temporal:!0,autoAnimate:!0,autoAnimateFps:24,requiresGL:!0});const e_={density:{type:z,range:[.1,8],step:.1,default:2.8,desc:`Optical density of the source-shaped cloud`},depth:{type:z,range:[.5,2],step:.05,default:1.1,desc:`Depth of the sculpted volume, which is thickest where the picture is bright`},detail:{type:z,range:[.5,12],step:.25,default:4,desc:`Scale of internal turbulent cloud detail`},scatter:{type:z,range:[0,3],step:.05,default:1.15,desc:`Light scattering through low-density regions`},lightAngle:{type:z,range:[0,360],step:1,default:45,desc:`Direction of the volumetric light`},steps:{type:z,range:[24,96],step:8,default:64,desc:`Volume-integration sample count`},speed:{type:z,rate:!0,range:[0,2],step:.05,default:.35,desc:`Camera orbit and cloud-evolution speed`},background:{type:r,default:[9,12,28],desc:`Color behind the cloud sculpture`},palette:{type:V,default:t,desc:`Optional output palette quantization`}},t_={density:e_.density.default,depth:e_.depth.default,detail:e_.detail.default,scatter:e_.scatter.default,lightAngle:e_.lightAngle.default,steps:e_.steps.default,speed:e_.speed.default,background:e_.background.default,palette:{...e_.palette.default,options:{levels:256}}};var n_=P({name:`Volumetric Cloud Sculpture`,func:(e,t=t_)=>{let n=t,r=e.width,i=e.height,a=f({source:e,width:r,height:i,key:`volumetricCloudSculpture`,fragmentShader:`#version 300 es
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
  vec3 bg=u_background/255.0;fragColor=vec4(clamp(accum+bg*(1.0-alpha),0.0,1.0),1.0);}`,smooth:!0,uniformNames:[`u_density`,`u_depth`,`u_detail`,`u_scatter`,`u_lightAngle`,`u_steps`,`u_time`,`u_background`],setUniforms:(e,r)=>{e.uniform1f(r.u_density,t.density),e.uniform1f(r.u_depth,t.depth),e.uniform1f(r.u_detail,t.detail),e.uniform1f(r.u_scatter,t.scatter),e.uniform1f(r.u_lightAngle,t.lightAngle),e.uniform1f(r.u_steps,t.steps),e.uniform1f(r.u_time,(n._frameIndex??0)*t.speed*.025),e.uniform3f(r.u_background,t.background[0],t.background[1],t.background[2])}});if(!a)return e;let o=W(t.palette);return m(`Volumetric Cloud Sculpture`,`WebGL2`,`${t.steps} steps${o?``:`+palettePass`}`),o?a:u(a,r,i,t.palette)??a},optionTypes:e_,options:t_,defaults:t_,description:`Integrate source luminance and color into an animated three-dimensional cloud statue`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0});const r_=se({name:`Toy Bricks`,description:`Build the picture from plastic bricks with round studs`,shader:`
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
}`,optionTypes:{size:{type:z,range:[6,48],step:1,default:14,desc:`Width of a stud in pixels`},colors:{type:z,range:[2,12],step:1,default:5,desc:`Shades per color channel, as bricks come in few colors`},gloss:{type:z,range:[0,1],step:.05,default:.5,desc:`Shine on the studs`}}}),{optionTypes:i_,defaults:a_}=r_;var o_=P(r_);const s_=se({name:`Woven Cloth`,description:`Weave the picture from crossing threads`,shader:`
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
}`,optionTypes:{size:{type:z,range:[2,24],step:1,default:5,desc:`Thickness of a thread in pixels`},weave:{type:A,default:`TWILL`,desc:`How the threads cross`,options:[{name:`Plain`,value:`PLAIN`,desc:`Over one, under one`},{name:`Twill`,value:`TWILL`,desc:`Diagonal ribs, as in denim`},{name:`Satin`,value:`SATIN`,desc:`Mostly one thread on top, for a smooth face`}]},contrast:{type:z,range:[0,1],step:.05,default:.35,desc:`Difference between the two directions of thread`},depth:{type:z,range:[0,1],step:.05,default:.6,desc:`How round the threads look`}}}),{optionTypes:c_,defaults:l_}=s_;var u_=P(s_);const d_=se({name:`Truchet Tiles`,description:`Draw the picture with quarter-circle tiles that join into loops`,shader:`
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
}`,optionTypes:{size:{type:z,range:[6,60],step:1,default:16,desc:`Size of a tile in pixels`},weight:{type:z,range:[.2,1.4],step:.05,default:1,desc:`Thickness of the lines in the dark parts`},guide:{type:D,default:!1,label:`Follow shapes`,desc:`Turn the tiles to follow the shapes in the picture`},seed:{type:z,range:[0,99],step:1,default:7,desc:`Another arrangement of the tiles`},ink:{type:r,default:[22,30,60],desc:`Color of the lines`},paper:{type:r,default:[246,240,226],desc:`Color of the background`}}}),{optionTypes:f_,defaults:p_}=d_;var m_=P(d_);const h_=se({name:`Technicolor`,description:`Three black and white strips printed over each other in cyan, magenta and yellow dye`,shader:`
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
}`,animated:!0,optionTypes:{dye:{type:z,range:[0,1],step:.05,default:.6,desc:`How rich the dyes are`},contrast:{type:z,range:[0,1],step:.05,default:.4,desc:`Contrast of the print`},shift:{type:z,range:[0,8],step:.25,default:1,label:`Misregistration`,desc:`How far the three strips are apart, in pixels`},key:{type:z,range:[0,1],step:.05,default:.5,label:`Gray print`,desc:`Black and white print under the dyes, which deepens the shadows`},grain:{type:z,range:[0,1],step:.05,default:.35,desc:`Grain of the strips`},speed:{type:z,range:[0,3],step:.1,default:1,desc:`Speed of the grain and the weave`,rate:!0}}}),{optionTypes:g_,defaults:__}=h_;var e1=P(h_);const t1=se({name:`Volumetric Clouds`,description:`A sky of drifting clouds with depth, lit by a sun you can move`,shader:`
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
}`,animated:!0,shape:!0,optionTypes:{where:{type:A,default:`TOP`,options:[{name:`Everywhere`,value:`ALL`},{name:`Above the horizon`,value:`TOP`,desc:`In front of all that is over the horizon`},{name:`In the sky`,value:`SKY`,desc:`Only where the picture looks like sky: smooth, and bright or blue`}],desc:`Where the clouds are`},cover:{type:z,range:[0,1],step:.01,default:.45,desc:`How much of the sky is covered`},density:{type:z,range:[.1,2],step:.05,default:1,desc:`How thick the clouds are`},size:{type:z,range:[.3,4],step:.05,default:1,desc:`Size of the clouds`},behind:{type:z,range:[0,1],step:.05,default:.8,desc:`Keeps the clouds behind what is near`},horizon:{type:z,range:[.05,1.2],step:.01,default:.6,desc:`Where the sky ends, from the top to the bottom`},lightX:{type:z,range:[0,1],step:.01,default:.7,label:`Sun across`,desc:`Where the sun is across`},lightY:{type:z,range:[0,1],step:.01,default:.2,label:`Sun down`,desc:`Where the sun is down`},lightColor:{type:r,default:[255,244,226],label:`Sunlight`,desc:`Color of the sunlight`},shadow:{type:r,default:[128,144,172],desc:`Color of the clouds where no sun gets through`},speed:{type:z,range:[0,3],step:.1,default:1,desc:`How fast the clouds drift`,rate:!0},surface:{...n,default:ae.SHAPE}}}),{optionTypes:n1,defaults:r1}=t1;var i1=P(t1);const a1=se({name:`Thunderstorm`,description:`Darkens the picture under storm clouds, with rain and lightning that lights it`,shader:`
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
}`,animated:!0,optionTypes:{rain:{type:z,range:[0,1],step:.05,default:.6,desc:`How hard it rains`},wind:{type:z,range:[-1.5,1.5],step:.05,default:.35,desc:`How far the wind blows the rain to the side`},strikes:{type:z,range:[0,3],step:.1,default:1,label:`Lightning`,desc:`How often lightning strikes. 0 for none`},flash:{type:z,range:[0,1.5],step:.05,default:.7,desc:`How strongly lightning lights the picture. Lower it if flashes disturb you`},ground:{type:z,range:[.2,1],step:.01,default:.8,label:`Lightning reach`,desc:`How far down the lightning reaches`},clouds:{type:z,range:[0,1],step:.05,default:.85,desc:`Storm clouds at the top`},dark:{type:z,range:[0,1],step:.05,default:.75,label:`Darkness`,desc:`How dark the storm makes it`},seed:{type:z,range:[0,99],step:1,default:3,desc:`Other strokes of lightning`},speed:{type:z,range:[0,3],step:.1,default:1,desc:`How fast the storm goes`,rate:!0}}}),{optionTypes:o1,defaults:s1}=a1;var c1=P(a1);const l1=se({name:`Underwater`,description:`Sinks the picture into the sea, with sunbeams, dancing light and bubbles`,shader:`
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
}`,animated:!0,shape:!0,optionTypes:{depth:{type:z,range:[0,3],step:.05,default:1,desc:`How deep it is, and how much the water hides`},water:{type:r,default:[24,128,150],desc:`Color of the water`},light:{type:z,range:[0,2],step:.05,default:.8,label:`Dancing light`,desc:`The net of light that the waves throw on things`},rays:{type:z,range:[0,2],step:.05,default:.8,label:`Sunbeams`,desc:`Sunbeams from above`},lightX:{type:z,range:[0,1],step:.01,default:.35,label:`Sun across`,desc:`Where the sunbeams come from across`},bubbles:{type:z,range:[0,1],step:.05,default:.3,desc:`How many bubbles rise`},sway:{type:z,range:[0,3],step:.05,default:1,desc:`How much the water bends the picture`},speed:{type:z,range:[0,3],step:.1,default:1,desc:`How fast the water moves`,rate:!0},surface:{...n,default:ae.SHAPE}}}),{optionTypes:u1,defaults:d1}=l1;var f1=P(l1);const p1=`${le}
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
}`,m1=`${x}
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
}`,h1=se({name:`Ukiyo-e`,description:`A Japanese woodblock print: flat old pigments, a brushed key line, wood grain and a graded sky`,shader:p1,flow:!0,finish:m1,optionTypes:{size:{type:z,range:[2,24],step:1,default:8,label:`Simplify`,desc:`Size of the smallest area of color in pixels`},blocks:{type:z,range:[2,8],step:1,default:5,label:`Tones`,desc:`Steps of light and dark`},line:{type:z,range:[0,4],step:.25,default:1.25,label:`Key line`,desc:`Width of the dark lines in pixels`},sky:{type:z,range:[0,1],step:.05,default:.6,label:`Graded sky`,desc:`How dark the color fades in from the top`},grain:{type:z,range:[0,1],step:.05,default:.5,label:`Wood grain`,desc:`How much the grain of the block shows`}}}),{optionTypes:g1,defaults:_1}=h1;var e0=P(h1);const t0=`${le}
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
}`,n0=se({name:`Watercolor`,description:`Washes of thin paint that dry darker at the edge, bloom, and settle in the paper`,shader:t0,finish:`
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
}`,optionTypes:{size:{type:z,range:[2,24],step:1,default:8,label:`Brush size`,desc:`Size of the smallest wash in pixels`},water:{type:z,range:[0,1],step:.05,default:.5,desc:`How far the paint is thinned and runs into blooms`},edge:{type:z,range:[0,1],step:.05,default:.6,label:`Dried edges`,desc:`How dark a wash dries at its edge`},grain:{type:z,range:[0,1],step:.05,default:.5,desc:`How much the pigment settles in the paper`},loose:{type:z,range:[0,1],step:.05,default:.5,desc:`How far the washes stray from the shapes`}}}),{optionTypes:r0,defaults:i0}=n0;var a0=P(n0);export{lu as A,ns as B,_f as C,sd as D,gd as E,fc as F,aa as G,oo as H,sc as I,di as J,_i as K,ec as L,hl as M,ll as N,ed as O,rl as P,ss as R,ap as S,of as T,_a as U,po as V,ua as W,gt as Y,ih as _,i1 as a,gp as b,u_ as c,_g as d,mg as f,uh as g,eg as h,c1 as i,nu as j,mu as k,o_ as l,sg as m,e0 as n,e1 as o,ug as p,gi as q,f1 as r,m_ as s,a0 as t,n_ as u,eh as v,df as w,lp as x,cm as y,fs as z};