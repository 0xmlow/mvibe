import{$n as i,An as a,B as o,Bn as u,Bt as e,C as t,Cr as n,Ct as s,D as c,Dn as l,Dt as r,Et as d,Ft as f,G as p,Gn as m,Gt as h,H as g,Ht as _,In as v,Jt as y,Kn as b,L as x,O as S,On as C,Ot as w,Q as T,Qt as E,R as D,Rn as O,Rt as ee,S as k,Sn as A,Tr as j,Un as M,Ut as te,Vn as ne,Vt as N,Wn as P,Wt as F,Xt as re,Z as ie,Zn as ae,Zt as I,_r as oe,_t as se,ar as ce,b as le,cn as L,dt as ue,en as R,fn as z,ft as de,gn as B,gr as fe,gt as V,hn as H,ht as U,in as pe,jn as W,kt as me,mn as he,mt as ge,nn as G,nr,nt,on as K,pn as q,pt,qn as be,qt as xe,rr,sn,tn as J,tt,un as Y,ut,v as Ee,vn,vt,w as ve,wn,wr,wt,x as ot,xt,y as yn,yn as X,zn as lt,zt as Z}from"./filter-core-DVer08dc.js";import{$n as Te,An as dt,Bn as bn,Bt as ye,Fn as mt,In as ht,Ln as gt,Mn as _t,Nn as we,Pn as yt,Rn as bt,Rt as Sn,Vt as St,Yn as Ct,_r,cr,dr,en,fr,gr,hr,jn as an,kn as on,lr,mr,nn,nr as un,tn,tr,ur,vr,xr,yr,zn as _n,zt as et}from"./filters-a-f-CSyoKLyg.js";import{ct,ft,pt as xn,st}from"./filters-g-m-C5Sv5Idr.js";const Cn={},rt={};var Tn=V({name:`None`,func:e=>l(e,!0),options:rt,optionTypes:Cn,defaults:rt,noGL:`Passthrough — no pixel work to accelerate.`,noWASM:`Passthrough — no pixel work to accelerate.`});const En={PAL:`PAL`,SECAM:`SECAM`},er=(e,t)=>{let n=Number(e);return Math.max(1,Math.min(30,Number.isFinite(n)?n:t))},fn={system:{type:R,options:[{name:`PAL B/G — 625/50`,value:En.PAL},{name:`SECAM L — 625/50`,value:En.SECAM}],default:En.PAL,desc:`BT.1700 composite color system`},chromaBandwidth:{type:G,range:[.1,1.3],step:.05,default:.65,desc:`Decoded chroma bandwidth in MHz`},lumaBandwidth:{type:G,range:[2,6],step:.1,default:5,desc:`Decoded luminance bandwidth in MHz`},phaseError:{type:G,range:[-45,45],step:.5,default:8,desc:`PAL subcarrier phase error in degrees; alternating phase exposes delay-line cancellation`},tuningError:{type:G,range:[-1,1],step:.01,default:.08,desc:`SECAM FM discriminator mistuning or PAL burst-reference error`},delayLine:{type:I,default:!0,desc:`Use the one-line chroma delay required by PAL/SECAM decoders`},crossColor:{type:G,range:[0,1],step:.01,default:.16,desc:`Luma energy misidentified as chroma near the color subcarrier`},crossLuma:{type:G,range:[0,1],step:.01,default:.1,desc:`Residual chroma subcarrier pattern visible in luminance`},channelNoise:{type:G,range:[0,1],step:.01,default:.03,desc:`Composite channel noise before color decoding`},interlace:{type:I,default:!0,desc:`Render the alternating 50-field 625-line scan structure`},randomSeed:{type:G,range:[0,9999],step:1,default:625,desc:`Deterministic channel noise seed`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:25,desc:`Preview field rate`},animate:{type:re,label:`Animate`,toggle:!0,desc:`Advance field phase and channel noise`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,er(r.animSpeed,25))}},palette:{type:J,default:s,desc:`Optional output palette quantization`}},_e={system:fn.system.default,chromaBandwidth:fn.chromaBandwidth.default,lumaBandwidth:fn.lumaBandwidth.default,phaseError:fn.phaseError.default,tuningError:fn.tuningError.default,delayLine:fn.delayLine.default,crossColor:fn.crossColor.default,crossLuma:fn.crossLuma.default,channelNoise:fn.channelNoise.default,interlace:fn.interlace.default,randomSeed:fn.randomSeed.default,animSpeed:fn.animSpeed.default,palette:{...fn.palette.default,options:{levels:256}}},Se=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))};var ir=V({name:`PAL / SECAM`,func:(e,t=_e)=>{let n=e.width,r=e.height;if(n<1||r<1)return e;let i=+(String(t.system)===En.SECAM),a=Se(t.chromaBandwidth,_e.chromaBandwidth,.1,1.3),o=Se(t.lumaBandwidth,_e.lumaBandwidth,2,6),s=Math.max(.35,1.3/a),c=Math.max(.35,3.8/o),l=Se(t.phaseError,_e.phaseError,-45,45),u=Se(t.tuningError,_e.tuningError,-1,1),d=Se(t.crossColor,_e.crossColor,0,1),p=Se(t.crossLuma,_e.crossLuma,0,1),m=Se(t.channelNoise,_e.channelNoise,0,1),g=Se(t.randomSeed,_e.randomSeed,0,9999),_=Math.max(0,Math.floor(Se(t._frameIndex,0,0,2**53-1))),y=t.palette??_e.palette,b=h({source:e,width:n,height:r,key:`pal-secam-bt1700`,fragmentShader:`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform int u_system;
uniform float u_chromaRadius;
uniform float u_lumaRadius;
uniform float u_phaseError;
uniform float u_tuningError;
uniform float u_delayLine;
uniform float u_crossColor;
uniform float u_crossLuma;
uniform float u_noise;
uniform float u_seed;
uniform float u_frame;
uniform float u_interlace;

const float PI = 3.14159265358979323846;

vec3 sampleRgb(vec2 pixel) {
  vec2 p = clamp(pixel, vec2(0.0), u_res - vec2(1.0));
  return texture(u_source, vec2((p.x + 0.5) / u_res.x, 1.0 - (p.y + 0.5) / u_res.y)).rgb;
}
vec3 toYuv(vec3 c) {
  return vec3(dot(c, vec3(0.299, 0.587, 0.114)),
    dot(c, vec3(-0.14713, -0.28886, 0.436)),
    dot(c, vec3(0.615, -0.51499, -0.10001)));
}
vec3 toRgb(vec3 yuv) {
  return vec3(yuv.x + 1.13983 * yuv.z,
    yuv.x - 0.39465 * yuv.y - 0.58060 * yuv.z,
    yuv.x + 2.03211 * yuv.y);
}
float hash(vec2 p) {
  return fract(sin(dot(p + u_seed, vec2(12.9898, 78.233))) * 43758.5453);
}
vec3 filteredYuv(float x, float y) {
  float lum = 0.0, lw = 0.0;
  vec2 chr = vec2(0.0); float cw = 0.0;
  for (int k = -8; k <= 8; k++) {
    float fk = float(k);
    vec3 s = toYuv(sampleRgb(vec2(x + fk, y)));
    float wl = exp(-abs(fk) / max(0.35, u_lumaRadius));
    float wc = exp(-abs(fk) / max(0.35, u_chromaRadius));
    lum += s.x * wl; lw += wl; chr += s.yz * wc; cw += wc;
  }
  return vec3(lum / lw, chr / cw);
}
vec2 rotateChroma(vec2 c, float angle) {
  float cs = cos(angle), sn = sin(angle);
  return mat2(cs, -sn, sn, cs) * c;
}
vec2 palDecoded(vec3 yuv, float signV) {
  vec2 encoded = vec2(yuv.y, yuv.z * signV);
  // The channel/burst phase error has the same sign on adjacent lines. PAL's
  // alternating transmitted V sign makes its decoded crosstalk alternate;
  // averaging those decoded lines is what cancels the error.
  encoded = rotateChroma(encoded, u_phaseError + u_tuningError * 0.22);
  encoded.y *= signV;
  return encoded;
}

void main() {
  vec2 p = vec2(floor(v_uv.x * u_res.x), floor((1.0 - v_uv.y) * u_res.y));
  float line = floor(p.y);
  float parity = mod(line + (u_interlace > 0.5 ? floor(u_frame) : 0.0), 2.0);
  vec3 current = filteredYuv(p.x, p.y);
  vec3 previous = filteredYuv(p.x, max(0.0, p.y - 1.0));
  vec2 chroma;

  if (u_system == 0) {
    // PAL alternates V by 180 degrees. A one-line delay averages opposite
    // phase errors, turning uncancelled error into Hanover bars.
    float signV = parity < 0.5 ? 1.0 : -1.0;
    vec2 decoded = palDecoded(current, signV);
    vec2 delayed = palDecoded(previous, -signV);
    chroma = mix(decoded, (decoded + delayed) * 0.5, u_delayLine);
  } else {
    // SECAM sends Dr and Db on alternate lines with FM. The missing component
    // is recovered from a one-line delay; discriminator mistuning changes the
    // recovered component's gain instead of hue phase.
    bool sendsU = parity < 0.5;
    vec2 delayed = previous.yz;
    float uGain = 1.0 + u_tuningError * 0.22;
    float vGain = 1.0 - u_tuningError * 0.18;
    vec2 transmitted = sendsU
      ? vec2(current.y * uGain, 0.0)
      : vec2(0.0, current.z * vGain);
    vec2 recovered = sendsU
      ? vec2(current.y * uGain, delayed.y * vGain)
      : vec2(delayed.x * uGain, current.z * vGain);
    chroma = mix(transmitted, recovered, u_delayLine);
  }

  float carrier = sin(p.x * PI * 0.5 + line * PI * 0.5);
  float edge = toYuv(sampleRgb(p + vec2(1.0, 0.0))).x - toYuv(sampleRgb(p - vec2(1.0, 0.0))).x;
  chroma += vec2(edge * carrier, edge * cos(p.x * PI * 0.5)) * u_crossColor * 0.28;
  float luma = current.x + carrier * length(chroma) * u_crossLuma * 0.10;
  float n = (hash(p + vec2(u_frame * 17.0, line)) - 0.5) * u_noise * 0.16;
  vec3 rgb = toRgb(vec3(luma + n, chroma + n * vec2(0.35, -0.25)));
  if (u_interlace > 0.5 && parity > 0.5) rgb *= 0.985;
  fragColor = vec4(clamp(rgb, 0.0, 1.0), 1.0);
}
`,uniformNames:[`u_system`,`u_chromaRadius`,`u_lumaRadius`,`u_phaseError`,`u_tuningError`,`u_delayLine`,`u_crossColor`,`u_crossLuma`,`u_noise`,`u_seed`,`u_frame`,`u_interlace`],setUniforms:(e,n)=>{e.uniform1i(n.u_system,i),e.uniform1f(n.u_chromaRadius,s),e.uniform1f(n.u_lumaRadius,c),e.uniform1f(n.u_phaseError,l*Math.PI/180),e.uniform1f(n.u_tuningError,u),e.uniform1f(n.u_delayLine,t.delayLine===!1?0:1),e.uniform1f(n.u_crossColor,d),e.uniform1f(n.u_crossLuma,p),e.uniform1f(n.u_noise,m),e.uniform1f(n.u_seed,g),e.uniform1f(n.u_frame,_%256),e.uniform1f(n.u_interlace,t.interlace===!1?0:1)}});if(!b)return e;let x=Z(y),S=x?b:f(b,n,r,y);return v(`PAL / SECAM`,`WebGL2`,`${i===1?En.SECAM:En.PAL} 625/50${x?``:`+palettePass`}`),S??e},optionTypes:fn,options:_e,defaults:_e,description:`BT.1700 PAL/SECAM composite modulation, delay-line decoding, bandwidth and channel faults`,temporal:!0,requiresGL:!0});const ar={autoIris:{type:I,default:!0,desc:`Meter the center 40% of the frame, matching the camera's automatic iris region`},exposure:{type:G,range:[-2,2],step:.05,default:0,desc:`Manual exposure compensation in stops, applied around the automatic iris`},contrast:{type:G,range:[.5,2.5],step:.05,default:1.25,desc:`Monochrome video contrast after CCD exposure and AGC`},signalBandwidth:{type:G,range:[.25,1],step:.05,default:.5,desc:`Luma bandwidth relative to the 180 kHz pixel stream; 0.5 matches the documented 90 kHz low-pass filter`},cassetteNoise:{type:G,range:[0,.3],step:.01,default:.055,desc:`Deterministic FM cassette grain added at the recorded signal stage`},dropout:{type:G,range:[0,.15],step:.005,default:.012,desc:`Probability of short horizontal tape signal losses per CCD capture`},tracking:{type:G,range:[0,6],step:.1,default:.7,desc:`Horizontal line displacement from cassette transport instability, in sensor pixels`},animSpeed:{type:G,rate:!0,range:[15,60],step:1,default:30,desc:`Preview rate; the 15 Hz CCD cadence is retained exactly at any selected rate`},animate:{type:re,label:`Animate`,toggle:!0,desc:`Run the 15 Hz CCD and cassette transport`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,Number(r.animSpeed)||30)}}},or={autoIris:ar.autoIris.default,exposure:ar.exposure.default,contrast:ar.contrast.default,signalBandwidth:ar.signalBandwidth.default,cassetteNoise:ar.cassetteNoise.default,dropout:ar.dropout.default,tracking:ar.tracking.default,animSpeed:ar.animSpeed.default};let sr=null;const Tt=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))};var Ce=V({history:{prevOutput:!0},name:`PXL-2000`,func:(e,t=or)=>{let n=Y();if(!n||e.width<1||e.height<1)return e;let{gl:r,canvas:i}=n;sr??=H(r,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_history;
uniform vec2 u_res;
uniform int u_haveHistory;
uniform int u_newCapture;
uniform int u_autoIris;
uniform float u_exposure;
uniform float u_contrast;
uniform float u_bandwidth;
uniform float u_noise;
uniform float u_dropout;
uniform float u_tracking;
uniform float u_capture;

float hash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33 + u_capture * 0.019);
  return fract((p.x + p.y) * p.x);
}

float lumaAt(float x, float y) {
  vec3 rgb = texture(u_source, vec2((clamp(x, 0.0, 119.0) + 0.5) / 120.0, 1.0 - (clamp(y, 0.0, 89.0) + 0.5) / 90.0)).rgb;
  return dot(rgb, vec3(0.299, 0.587, 0.114));
}

float centerMeter() {
  float total = 0.0;
  for (int y = 0; y < 5; y++) {
    for (int x = 0; x < 5; x++) {
      total += lumaAt(42.0 + float(x) * 9.0, 31.0 + float(y) * 7.0);
    }
  }
  return total / 25.0;
}

void main() {
  if (u_haveHistory == 1 && u_newCapture == 0) {
    fragColor = texture(u_history, v_uv);
    return;
  }
  float jsX = floor(v_uv.x * u_res.x);
  float jsY = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  float sx = floor(jsX * 120.0 / u_res.x);
  float sy = floor(jsY * 90.0 / u_res.y);
  float lineShift = (hash(vec2(sy, floor(u_capture * 0.5))) - 0.5) * 2.0 * u_tracking;
  sx += lineShift;

  float radius = mix(4.0, 1.0, u_bandwidth);
  float signal = 0.0;
  float weight = 0.0;
  for (int tap = -4; tap <= 4; tap++) {
    float useTap = abs(float(tap)) <= radius ? 1.0 : 0.0;
    float tapWeight = useTap * (radius + 1.0 - abs(float(tap)));
    signal += lumaAt(sx + float(tap), sy) * tapWeight;
    weight += tapWeight;
  }
  signal /= max(weight, 1.0);
  float iris = u_autoIris == 1 ? clamp(0.46 / max(centerMeter(), 0.03), 0.25, 4.0) : 1.0;
  signal = clamp(signal * iris * exp2(u_exposure), 0.0, 1.0);
  signal = clamp(0.5 + (signal - 0.5) * u_contrast, 0.0, 1.0);

  float grain = (hash(vec2(sx * 1.7 + sy * 0.11, sy + u_capture * 13.0)) - 0.5) * 2.0 * u_noise;
  float dropoutRoll = hash(vec2(floor(sy * 0.5), u_capture * 7.0 + 83.0));
  if (dropoutRoll < u_dropout) {
    float start = hash(vec2(sy, u_capture + 19.0)) * 90.0;
    float length = 8.0 + hash(vec2(sy, u_capture + 37.0)) * 42.0;
    if (sx >= start && sx <= start + length) signal = mix(signal, 0.92, 0.72);
  }
  signal = clamp(signal + grain, 0.0, 1.0);
  fragColor = vec4(vec3(signal), 1.0);
}
`,[`u_source`,`u_history`,`u_res`,`u_haveHistory`,`u_newCapture`,`u_autoIris`,`u_exposure`,`u_contrast`,`u_bandwidth`,`u_noise`,`u_dropout`,`u_tracking`,`u_capture`]);let a=L(r,`pxl-2000:source`,e.width,e.height),o=L(r,`pxl-2000:history`,e.width,e.height);A(r,a,e);let s=t._prevOutput??null,c=t._isAnimating!==!1&&s?.length===e.width*e.height*4;c&&(r.bindTexture(r.TEXTURE_2D,o.tex),r.texSubImage2D(r.TEXTURE_2D,0,0,0,e.width,e.height,r.RGBA,r.UNSIGNED_BYTE,s));let l=Math.max(0,Math.floor(Number(t._frameIndex)||0)),u=Tt(t.animSpeed,or.animSpeed,15,60),d=Ct(l,u);X(i,e.width,e.height);let f=z(r);K(r,null,e.width,e.height,sr,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,a.tex),r.uniform1i(sr?.uniforms.u_source??null,0),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,c?o.tex:a.tex),r.uniform1i(sr?.uniforms.u_history??null,1),r.uniform2f(sr?.uniforms.u_res??null,e.width,e.height),r.uniform1i(sr?.uniforms.u_haveHistory??null,+!!c),r.uniform1i(sr?.uniforms.u_newCapture??null,+!!d.newCapture),r.uniform1i(sr?.uniforms.u_autoIris??null,t.autoIris===!1?0:1),r.uniform1f(sr?.uniforms.u_exposure??null,Tt(t.exposure,or.exposure,-2,2)),r.uniform1f(sr?.uniforms.u_contrast??null,Tt(t.contrast,or.contrast,.5,2.5)),r.uniform1f(sr?.uniforms.u_bandwidth??null,Tt(t.signalBandwidth,or.signalBandwidth,.25,1)),r.uniform1f(sr?.uniforms.u_noise??null,Tt(t.cassetteNoise,or.cassetteNoise,0,.3)),r.uniform1f(sr?.uniforms.u_dropout??null,Tt(t.dropout,or.dropout,0,.15)),r.uniform1f(sr?.uniforms.u_tracking??null,Tt(t.tracking,or.tracking,0,6)),r.uniform1f(sr?.uniforms.u_capture??null,d.captureIndex%256)},f);let p=B(i,e.width,e.height);return p?(v(`PXL-2000`,`WebGL2`,`120x90 CCD capture ${d.captureIndex} at 15 Hz + FM cassette`),p):e},optionTypes:ar,defaults:or,options:or,description:`Fisher-Price PXL-2000: 120×90 monochrome CCD, 15 Hz ping-pong capture, 90 kHz luma, and FM cassette defects`,requiresGL:!0,temporal:!0,autoAnimate:!0,autoAnimateFps:30});const pn={threshold:{type:G,range:[0,1],step:.01,default:.46,desc:`Luminance needed to address a gas-discharge cell`},dither:{type:G,range:[0,1],step:.01,default:.38,desc:`Ordered 4×4 threshold modulation used to translate continuous tones into bistable cells`},dotBloom:{type:G,range:[0,2],step:.05,default:.85,desc:`Orange-neon halo surrounding each addressed electrode intersection`},electrodeGrid:{type:G,range:[0,1],step:.05,default:.28,desc:`Visibility of the fine 512×512 horizontal and vertical electrode structure`},glassTint:{type:G,range:[0,1],step:.05,default:.42,desc:`Warm reflected light in the translucent glass panel`},microficheUnderlay:{type:G,range:[0,.8],step:.05,default:0,desc:`Optional color-image underlay, recalling PLATO's rear-projected microfiche overlay`},invert:{type:I,default:!1,desc:`Address dark source regions instead of bright regions`}},Et={threshold:pn.threshold.default,dither:pn.dither.default,dotBloom:pn.dotBloom.default,electrodeGrid:pn.electrodeGrid.default,glassTint:pn.glassTint.default,microficheUnderlay:pn.microficheUnderlay.default,invert:pn.invert.default},dn=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))};var pr=V({name:`PLATO Plasma`,func:(e,t=Et)=>{let n=h({source:e,width:e.width,height:e.height,key:`plato-plasma:v1`,fragmentShader:`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_threshold;
uniform float u_dither;
uniform float u_bloom;
uniform float u_grid;
uniform float u_glass;
uniform float u_underlay;
uniform int u_invert;

const float BAYER[16] = float[16](
  0.0, 8.0, 2.0, 10.0,
  12.0, 4.0, 14.0, 6.0,
  3.0, 11.0, 1.0, 9.0,
  15.0, 7.0, 13.0, 5.0
);

vec3 sourceAt(vec2 logical) {
  vec2 uv = (clamp(logical, vec2(0.0), vec2(511.0)) + 0.5) / 512.0;
  return texture(u_source, vec2(uv.x, 1.0 - uv.y)).rgb;
}

float cellAt(vec2 logical) {
  vec2 cell = floor(logical);
  vec3 rgb = sourceAt(cell);
  float luma = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
  if (u_invert == 1) luma = 1.0 - luma;
  int bx = int(mod(cell.x, 4.0));
  int by = int(mod(cell.y, 4.0));
  float threshold = u_threshold + (BAYER[by * 4 + bx] / 16.0 - 0.5) * u_dither;
  return luma >= threshold ? 1.0 : 0.0;
}

void main() {
  vec2 js = vec2(v_uv.x * u_res.x, (1.0 - v_uv.y) * u_res.y);
  float panelSize = min(u_res.x, u_res.y);
  vec2 origin = (u_res - vec2(panelSize)) * 0.5;
  vec2 panel = (js - origin) / panelSize;
  if (panel.x < 0.0 || panel.y < 0.0 || panel.x >= 1.0 || panel.y >= 1.0) {
    fragColor = vec4(vec3(0.012, 0.009, 0.006), 1.0);
    return;
  }
  vec2 logical = panel * 512.0;
  vec2 cell = floor(logical);
  vec2 within = fract(logical) - 0.5;
  float lit = cellAt(cell);
  float halo = lit * exp(-dot(within, within) * 8.0);
  halo += (cellAt(cell + vec2(1.0, 0.0)) + cellAt(cell - vec2(1.0, 0.0))
    + cellAt(cell + vec2(0.0, 1.0)) + cellAt(cell - vec2(0.0, 1.0))) * 0.055 * u_bloom;
  float electrode = smoothstep(0.42, 0.49, max(abs(within.x), abs(within.y)));
  vec3 underlay = sourceAt(cell) * vec3(0.56, 0.48, 0.36) * u_underlay;
  vec3 glass = vec3(0.035, 0.018, 0.006) * (0.35 + u_glass);
  vec3 neon = vec3(1.0, 0.285, 0.035) * (lit * 0.52 + halo * (0.72 + u_bloom * 0.48));
  vec3 color = glass + underlay + neon;
  color *= 1.0 - electrode * u_grid * 0.62;
  float edge = 1.0 - smoothstep(0.42, 0.71, length(panel - 0.5));
  color *= 0.72 + edge * 0.28;
  fragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`,uniformNames:[`u_threshold`,`u_dither`,`u_bloom`,`u_grid`,`u_glass`,`u_underlay`,`u_invert`],setUniforms:(e,n)=>{e.uniform1f(n.u_threshold,dn(t.threshold,Et.threshold,0,1)),e.uniform1f(n.u_dither,dn(t.dither,Et.dither,0,1)),e.uniform1f(n.u_bloom,dn(t.dotBloom,Et.dotBloom,0,2)),e.uniform1f(n.u_grid,dn(t.electrodeGrid,Et.electrodeGrid,0,1)),e.uniform1f(n.u_glass,dn(t.glassTint,Et.glassTint,0,1)),e.uniform1f(n.u_underlay,dn(t.microficheUnderlay,Et.microficheUnderlay,0,.8)),e.uniform1i(n.u_invert,+(t.invert===!0))}});return n?(v(`PLATO Plasma`,`WebGL2`,`512x512 bistable neon-gas electrode grid`),n):e},optionTypes:pn,defaults:Et,options:Et,description:`Control Data PLATO CC546: a square 512×512 bistable orange-neon plasma panel with optional microfiche underlay`,requiresGL:!0}),cn=vt({name:`Strobe`,description:`Flash a color on the show clock. Can trigger photosensitive reactions.`,animated:!0,clock:!0,optionTypes:{period:{type:G,range:[.5,16],step:.5,default:2,desc:`Beats per pulse. Fast pulses skip cycles to fit the flash limit.`},width:{type:G,range:[.05,.9],step:.01,default:.15,desc:`Part of a cycle lit`},amount:{type:G,range:[0,1],step:.01,default:.45,desc:`Flash strength. Avoid flashing for sensitive audiences.`},light:{type:E,default:[255,255,255,255],desc:`Flash color`}},shader:`vec3 shade(vec2 p){
   float phase=fract(u_beats/max(0.5,u_period));
   return mix(src(p),u_light,phase<u_width?u_amount:0.0);
 }`});const rn={program:{type:pe,desc:`Custom JavaScript code run per pixel`,default:`// Eval'd JS
// Errors in console
// Variables:
// r, g, b, a
// w, h, x, y
// const p ([r, g, b, a]),
// const i (index),
// buf (pixel array)
// palette

r = buf[i + 17];
g = b;
b = i % 255;
a = 255;`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},ln={program:rn.program.default,palette:rn.palette.default};w({kind:`Program`,text:ln.program});var at=V({name:`Program`,func:(e,t=ln)=>{let{program:n,palette:r}=t;if(!me({kind:`Program`,text:n}))return e;let i=l(e,!1),o=e.getContext(`2d`),s=i.getContext(`2d`);if(!o||!s)return e;let c=o.getImageData(0,0,e.width,e.height).data,u=e.width,d=e.height,f;try{f=Function(`r`,`g`,`b`,`a`,`i`,`p`,`w`,`h`,`x`,`y`,`buf`,`palette`,`${n}
return [r, g, b, a];`)}catch(t){return console.error(t),e}e:for(let e=0;e<u;e+=1)for(let t=0;t<d;t+=1){let n=W(e,t,u),i=[c[n],c[n+1],c[n+2],c[n+3]],o=i[0],s=i[1],l=i[2],p=i[3];try{[o,s,l,p]=f(o,s,l,p,n,i,u,d,e,t,c,r)}catch(e){console.error(e);break e}let m=ae(r,[o,s,l,p],r.options);a(c,n,m[0],m[1],m[2],m[3])}return s.putImageData(new ImageData(c,i.width,i.height),0,0),i},optionTypes:rn,options:ln,defaults:ln,noGL:`Runs arbitrary user-typed JavaScript per pixel via eval — can't lower to GLSL.`,noWASM:`Arbitrary user-typed JavaScript per pixel — stays on the JS engine.`});let mn=null;const gn=(e,t,n,r,i,a=!1)=>{let o=Y();if(!o)return null;let{gl:s,canvas:c}=o,l=(e=>mn||={prog:H(e,`#version 300 es
precision highp float;
precision highp int;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform vec2  u_downRes;

uniform bool u_linearize;
vec3 toLight(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}
vec3 toScreen(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  // A rounded reciprocal can shift the first column of a block to the
  // preceding block. Divide the integer pixel coordinates exactly.
  ivec2 cellIndex = ivec2(jsX, jsY) * ivec2(u_downRes) / ivec2(u_res);

  // The mean of the whole cell: one pixel of it would be noise. Transparent pixels have no color.
  vec2 cell = u_res / u_downRes;
  vec4 total = vec4(0.0);
  for (int j = 0; j < 8; j++) {
    for (int i = 0; i < 8; i++) {
      vec2 at = floor((vec2(cellIndex) + (vec2(float(i), float(j)) + 0.5) / 8.0) * cell);
      at = min(at, u_res - 1.0);
      vec4 taken = texelFetch(u_source, ivec2(at.x, u_res.y - 1.0 - at.y), 0);
      total += vec4((u_linearize ? toLight(taken.rgb) : taken.rgb) * taken.a, taken.a);
    }
  }
  vec3 color = total.a > 0.0 ? total.rgb / total.a : vec3(0.0);
  fragColor = vec4(u_linearize ? toScreen(color) : color, total.a / 64.0);
}
`,[`u_source`,`u_res`,`u_downRes`,`u_linearize`])})(s),u=z(s);X(c,t,n);let d=L(s,`pixelate:source`,t,n);return A(s,d,e),K(s,null,t,n,l.prog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,d.tex),s.uniform1i(l.prog.uniforms.u_source,0),s.uniform2f(l.prog.uniforms.u_res,t,n),s.uniform2f(l.prog.uniforms.u_downRes,Math.max(1,r),Math.max(1,i)),s.uniform1i(l.prog.uniforms.u_linearize,+!!a)},u),B(c,t,n)},br={scale:{type:G,range:[.01,1],step:.01,default:.25,desc:`Downscale factor for both axes (smaller = bigger pixels)`},scaleXOverride:{type:G,range:[0,1],step:.01,default:0,desc:`Override horizontal scale (0 = use main scale)`},scaleYOverride:{type:G,range:[0,1],step:.01,default:0,desc:`Override vertical scale (0 = use main scale)`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},hn={scale:br.scale.default,scaleXOverride:br.scaleXOverride.default,scaleYOverride:br.scaleYOverride.default,palette:{...br.palette.default,options:{levels:256}}};var Sr=V({name:`Pixelate`,func:(e,t=hn)=>{let{scale:n,scaleXOverride:r,scaleYOverride:i,palette:a}=t,o=e.width,s=e.height,c=r||n,l=i||n,u=Math.max(1,Math.floor(o*c)),d=Math.max(1,Math.floor(s*l)),p=gn(e,o,s,u,d,t._linearize);if(!p)return e;let m=Z(a),h=p;return m||(h=f(p,o,s,a)),v(`Pixelate`,`WebGL2`,`scale=${c}x${l}${m?``:`+palette`}`),h??e},options:hn,optionTypes:br,defaults:hn,requiresGL:!0});const Cr={COLUMN:`COLUMN`,ROW:`ROW`,CIRCULAR:`CIRCULAR`,SPIRAL:`SPIRAL`,SPIRAL_CUT:`SPIRAL_CUT`,DIAGONAL_TOP_RIGHT:`DIAGONAL_TOP_RIGHT`},it={ASCENDING:`ASCENDING`,DESCENDING:`DESCENDING`},Tr={LUMINANCE:`LUMINANCE`,RGBA:`RGBA`,GBRA:`GBRA`,BGRA:`BGRA`,HSVA:`HSVA`,VSHA:`VSHA`,SVHA:`SVHA`,LABA:`LABA`,ABLA:`ABLA`,BALA:`BALA`},Er={[Tr.RGBA]:[0,1,2],[Tr.GBRA]:[1,2,0],[Tr.BGRA]:[2,1,0],[Tr.HSVA]:[0,1,2],[Tr.SVHA]:[1,2,0],[Tr.VSHA]:[2,1,0],[Tr.LABA]:[0,1,2],[Tr.ABLA]:[1,2,0],[Tr.BALA]:[2,1,0]},ei=(e,t,n,r,i)=>{let a=Er[r];if(!a){let e=new Float64Array(n);for(let r=0;r<n;r+=1)e[r]=t[r]*i;return[e]}let o=r===Tr.HSVA||r===Tr.SVHA||r===Tr.VSHA?b:r===Tr.LABA||r===Tr.ABLA||r===Tr.BALA?be:null;if(!o){let[t,r,o]=a,s=new Float64Array(n);for(let a=0,c=0;a<n;a+=1,c+=4)s[a]=(e[c+t]*16777216+e[c+r]*65536+e[c+o]*256+e[c+3])*i;return[s]}let s=(/* @__PURE__ */ new Int32Array(65536)).fill(-1),c=new Float64Array(3<<16),l=[0,1,2,3].map(()=>new Float64Array(n)),[u,d,f,p]=l;for(let t=0,r=0;t<n;t+=1,r+=4){let n=e[r]<<16|e[r+1]<<8|e[r+2],l=Math.imul(n,0x9e3779b1)>>>16;if(s[l]!==n){s[l]=n;let t=o([e[r],e[r+1],e[r+2],255]);for(let e=0;e<3;e+=1)c[l*3+e]=t[a[e]]*i}u[t]=c[l*3],d[t]=c[l*3+1],f[t]=c[l*3+2],p[t]=e[r+3]*i}return l},ti=e=>t=>{let{w:n,h:r}=t,i=n*r,a=t.x+Math.floor(n/2),o=t.y+Math.floor(r/2),s=0,c=0,l=0,u=-1,d=0,f=0,p=2*Math.max(n,r)+2,m=p*p;return()=>{for(;d<i&&f<m;){let t=a+s,i=o+c,p=t>=0&&i>=0&&t<n&&i<r,m=s===c||s<0&&s===-c||s>0&&s===1-c;if(m){let e=l;l=-u,u=e}if(s+=l,c+=u,f+=1,p)return d+=1,{x:t,y:i,i:W(t,i,n),w:n,h:r,wrapX:!1,wrapY:!1,endInterval:e&&m}}return null}},ni=e=>{let{w:t,h:n}=e,r=t/2,i=n/2,a=Math.ceil(Math.sqrt(r*r+i*i)),o=[];for(let e=0;e<n;e++)for(let n=0;n<t;n++){let t=n-r,a=e-i,s=Math.sqrt(t*t+a*a);o.push({x:n,y:e,r:s})}o.sort((e,t)=>{let n=e.r-t.r;return Math.abs(n)>.5?n:Math.atan2(e.y-i,e.x-r)-Math.atan2(t.y-i,t.x-r)});let s=0,c=Math.max(1,a/Math.min(t,n)*3);return()=>{if(s>=o.length)return null;let e=o[s],r=W(e.x,e.y,t),i=s+1<o.length?o[s+1]:null,a=!i||Math.floor(i.r/c)!==Math.floor(e.r/c);return s++,{x:e.x,y:e.y,i:r,w:t,h:n,wrapX:!1,wrapY:!1,endInterval:a}}},ri={[Cr.ROW]:e=>{let{x:t,y:n}=e,{w:r,h:i}=e,a=!1;return()=>{if(a)return null;let e=t===r-1,o={x:t,y:n,i:W(t,n,r),w:r,h:i,wrapX:e,wrapY:!1,endInterval:e};return(t+=1)>=r&&(t=0,n+=1),a=n>=i,o}},[Cr.COLUMN]:e=>{let{x:t,y:n}=e,{w:r,h:i}=e,a=!1;return()=>{if(a)return null;let e=n===i-1,o={x:t,y:n,i:W(t,n,r),w:r,h:i,wrapX:!1,wrapY:e,endInterval:e};return(n+=1)>=i&&(n=0,t+=1),a=t>=r,o}},[Cr.CIRCULAR]:ni,[Cr.SPIRAL_CUT]:ti(!0),[Cr.SPIRAL]:ti(!1),[Cr.DIAGONAL_TOP_RIGHT]:e=>{let{x:t,y:n,i:r}=e,{w:i,h:a}=e,o=!1,s=t,c=n;return()=>{if(o)return null;let e=n===0,l=t===i-1,u={x:t,y:n,i:r,w:i,h:a,wrapX:l,wrapY:e,endInterval:e||l};return t===i-1||n===0?c>=a-1?(t=s+=1,n=a-1):(n=c+=1,t=0):(t+=1,--n),r=W(t,n,i),o=t===i-1&&n===a-1||t>=i,u}}},ii={direction:{type:R,options:[{name:`Row`,value:Cr.ROW},{name:`Column`,value:Cr.COLUMN},{name:`Circular`,value:Cr.CIRCULAR},{name:`Spiral`,value:Cr.SPIRAL},{name:`Spiral (non-continuous)`,value:Cr.SPIRAL_CUT},{name:`Diagonal (top-right)`,value:Cr.DIAGONAL_TOP_RIGHT}],default:Cr.COLUMN,desc:`Pixel traversal direction for sorting`},sortDirection:{type:R,options:[{name:`Ascending`,value:it.ASCENDING},{name:`Descending`,value:it.DESCENDING}],default:it.ASCENDING,desc:`Sort order — light-to-dark or dark-to-light`},comparator:{type:R,options:[{name:`RGBA`,value:Tr.RGBA},{name:`GBRA`,value:Tr.GBRA},{name:`BGRA`,value:Tr.BGRA},{name:`HSVA`,value:Tr.HSVA},{name:`SVHA`,value:Tr.SVHA},{name:`VSHA`,value:Tr.VSHA},{name:`LABA`,value:Tr.LABA},{name:`ABLA`,value:Tr.ABLA},{name:`BALA`,value:Tr.BALA},{name:`Luminance`,value:Tr.LUMINANCE}],default:Tr.LUMINANCE,desc:`Color space / channel priority for sorting`},sortPixelLuminanceAbove:{type:G,range:[0,255],step:.5,default:50,desc:`Only sort pixels brighter than this`},sortPixelLuminanceBelow:{type:G,range:[0,255],step:.5,default:200,desc:`Only sort pixels darker than this`},sortPixelLuminanceChangeAbove:{type:G,range:[-255,255],step:1,default:-255,desc:`Min luminance delta to start a sort interval`},sortPixelLuminanceChangeBelow:{type:G,range:[-255,255],step:1,default:255,desc:`Max luminance delta to start a sort interval`},extraIntervalStartChance:{type:G,range:[0,1],step:.01,default:0,desc:`Chance for pixels outside the luminance gates to join or start sortable spans`},seed:{type:G,range:[0,9999],step:1,default:3141,desc:`Deterministic seed for additional span starts`},maxIntervalSize:{type:G,range:[0,5e3],step:1,default:0,desc:`Max sorted run length — 0 = unlimited`},palette:{type:J,default:s,desc:`Optional output palette and quantization`},linearLuminance:{type:I,default:!1,desc:`Use linear-light luminance instead of sRGB`}},ai={direction:ii.direction.default,sortDirection:ii.sortDirection.default,comparator:ii.comparator.default,palette:{...ii.palette.default,options:{levels:256}},linearLuminance:ii.linearLuminance.default,sortPixelLuminanceAbove:ii.sortPixelLuminanceAbove.default,sortPixelLuminanceBelow:ii.sortPixelLuminanceBelow.default,sortPixelLuminanceChangeAbove:ii.sortPixelLuminanceChangeAbove.default,sortPixelLuminanceChangeBelow:ii.sortPixelLuminanceChangeBelow.default,extraIntervalStartChance:ii.extraIntervalStartChance.default,seed:ii.seed.default,maxIntervalSize:ii.maxIntervalSize.default},oi=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}};let si=null;const ci=(e,t,n)=>{let r=[e,t,n].join();if(si?.key===r)return si.path;let i=new Int32Array(t*n),a=0,o=ri[e]({i:0,x:0,y:0,w:t,h:n});for(let e=o();e;e=o())i[a++]=e.endInterval?~(e.i/4):e.i/4;return si={key:r,path:i.subarray(0,a)},si.path};var li=V({name:`Pixelsort`,func:(e,t=ai)=>{let{direction:n=ai.direction,sortDirection:r=ai.sortDirection,comparator:i=ai.comparator,sortPixelLuminanceAbove:a=ai.sortPixelLuminanceAbove,sortPixelLuminanceBelow:o=ai.sortPixelLuminanceBelow,sortPixelLuminanceChangeAbove:s=ai.sortPixelLuminanceChangeAbove,sortPixelLuminanceChangeBelow:c=ai.sortPixelLuminanceChangeBelow,extraIntervalStartChance:u=ai.extraIntervalStartChance,seed:d=ai.seed,maxIntervalSize:f=ai.maxIntervalSize,palette:p=ai.palette,linearLuminance:h=ai.linearLuminance}=t,g=oi(Number.isFinite(d)?Math.round(d):ai.seed),_=Number.isFinite(u)?Math.max(0,Math.min(1,u)):ai.extraIntervalStartChance,v=Number.isFinite(f)?Math.max(0,Math.floor(f)):ai.maxIntervalSize,y=l(e,!1),b=e.getContext(`2d`),x=y.getContext(`2d`);if(!b||!x)return e;let S=b.getImageData(0,0,e.width,e.height).data,C=new Uint32Array(S.buffer,S.byteOffset,S.length/4),w=n===Cr.COLUMN,[E,D]=w?[e.height,e.width]:[e.width,e.height],O=w?ie(C,new Uint32Array(C.length),D,E):C,[k,A,j]=[0,1,2].map(e=>Float64Array.from({length:256},(t,n)=>{let r=m(0,0,0,1);return r[e]=n,lt(r,h)})),M=ci(w?Cr.ROW:n,E,D),te=new Uint32Array(M.length),ne=new Uint32Array(M.length),N=new Float64Array(M.length),P=new Uint32Array(M.length),F=0,re=0,ae=0,I=0;for(let e=0;e<M.length;e+=1){let t=M[e]<0,n=t?~M[e]:M[e],r=O[n],i=(k[r&255]+A[r>>>8&255]+j[r>>>16&255])*(r>>>24),l=e>0?I-i:0;I=i;let u=i>=a&&i<=o&&l>=s&&l<=c||_>0&&g()<_;u&&(ne[F]=n,te[F]=r,N[F]=i,F+=1);let d=t||v>0&&F-ae>=v;F>ae&&(!u||d)&&(P[re++]=F,ae=F)}F>ae&&(P[re++]=F);let oe=new Uint8ClampedArray(te.buffer,0,F*4),se=ei(oe,N,F,i,r===it.ASCENDING?1:-1),ce=new Uint32Array(F);for(let e=0;e<F;e+=1)ce[e]=e;for(let e=0,t=0;e<re;e+=1)T(ce,t,P[e],se),t=P[e];let le=ee(e,S,p,t);if(le!==S){let e=new Uint32Array(le.buffer,le.byteOffset,C.length),t=w?ie(e,new Uint32Array(C.length),D,E):e;for(let e=0;e<F;e+=1)te[e]=t[ne[e]]}for(let e=0;e<F;e+=1)O[ne[e]]=te[ce[e]];return w&&ie(O,C,E,D),x.putImageData(new ImageData(S,y.width,y.height),0,0),y},optionTypes:ii,options:ai,defaults:ai,description:`Deterministically sort gated pixel spans by luminance or color-space channel order`,noWASM:`The spans are found and sorted by counting in typed arrays, which takes little longer than reading the picture back, so native code has not much left to save.`,noGL:`Where a pixel lands depends on its whole span, and WebGL2 has no compute shaders to sort one. Counting sort on the CPU is fast enough for video.`});const ui=e=>!!e.second,di=(e,t)=>({type:G,range:[-.3,1.3],step:.01,default:t,desc:`Where the light is ${e}. Outside 0 to 1 it is beside the picture`}),fi=vt({name:`Relight`,description:`Lights the picture anew with lamps you can move, with shadows and shine`,shape:!0,optionTypes:{lightX:{...di(`across`,.25),label:`Light across`},lightY:{...di(`down`,.2),label:`Light down`},lightHeight:{type:G,range:[.02,1.5],step:.01,default:.35,label:`Light distance`,desc:`How far the light is in front of the picture. Close by it grazes the shapes`},lightColor:{type:E,default:[255,214,160],desc:`Color of the light`},brightness:{type:G,range:[0,4],step:.05,default:1.7,desc:`How strong it is`},reach:{type:G,range:[.1,3],step:.05,default:.9,desc:`How far the light carries before it fades`},second:{type:I,default:!0,label:`Second light`,desc:`Another lamp, such as a colored one from behind`},secondX:{...di(`across`,1.05),label:`Second across`,visibleWhen:ui},secondY:{...di(`down`,.55),label:`Second down`,visibleWhen:ui},secondColor:{type:E,default:[70,120,255],desc:`Color of the second light`,visibleWhen:ui},secondBrightness:{type:G,range:[0,4],step:.05,default:1,desc:`How strong the second light is`,visibleWhen:ui},ambient:{type:G,range:[0,1],step:.05,default:.3,label:`Room light`,desc:`How much of the picture shows without the lamps`},depth:{type:G,range:[0,3],step:.05,default:1,desc:`How far the shapes stand out`},detail:{type:G,range:[0,1],step:.05,default:.35,desc:`How much the light catches on fine texture`},shadows:{type:G,range:[0,1],step:.05,default:.6,desc:`How dark shadows are`},material:{type:R,options:[{name:`Matte`,value:`MATTE`,desc:`Like paper or plaster.`},{name:`Satin`,value:`SATIN`,desc:`A soft, wide shine.`},{name:`Wet`,value:`WET`,desc:`Small, bright highlights.`},{name:`Metal`,value:`METAL`,desc:`Shines in its own color.`}],default:`SATIN`,desc:`What everything seems to be made of`},surface:{...y,default:xe.SHAPE}},shader:`
vec3 light(vec2 p, vec3 n, float here, vec3 base, vec2 at, vec3 color, float power) {
  float unit = min(u_res.x, u_res.y);
  vec3 to = vec3(at * u_res - p, 0.0) / unit;
  to.z = u_lightHeight + 0.35 * u_depth * (0.5 - here);
  float far = length(to);
  vec3 l = to / far;
  float lit = max(dot(n, l), 0.0);
  // Walks toward the light. What stands higher than the ray is in its way, and soft at its edge.
  float shade_ = 1.0;
  if (u_shadows > 0.0 && lit > 0.0) {
    float reachPx = min(length(to.xy) * unit, unit * 0.45);
    vec2 dir = normalize(to.xy + 1e-5);
    float rise = to.z / max(length(to.xy), 0.02);
    float jitter = hash(p);
    for (int i = 0; i < 24; i++) {
      float t = (float(i) + jitter) / 24.0;
      float walked = reachPx * t * t + 1.5;
      float over = (nearAt(p + dir * walked) - here) * 0.35 * u_depth - rise * walked / unit;
      shade_ = min(shade_, 1.0 - smoothstep(0.004, 0.035, over));
    }
  }
  float fade = 1.0 / (1.0 + pow(far / u_reach, 2.0) * 1.6);
  vec3 h = normalize(l + vec3(0.0, 0.0, 1.0));
  float shine = max(dot(n, h), 0.0), gloss = 0.0;
  if (u_material > 2.5) gloss = pow(shine, 26.0) * 1.7;
  else if (u_material > 1.5) gloss = pow(shine, 110.0) * 1.5;
  else if (u_material > 0.5) gloss = pow(shine, 18.0) * 0.28;
  vec3 tint = u_material > 2.5 ? base * 1.6 : vec3(1.0);
  float body = u_material > 2.5 ? 0.6 : 1.0;
  vec3 got = base * lit * body + tint * gloss * step(0.0001, lit);
  return color * color * power * fade * got * mix(1.0, shade_, u_shadows);
}
vec3 shade(vec2 p) {
  vec3 c = src(p);
  // Light adds up as energy, not as screen values.
  vec3 base = c * c;
  float here = nearAt(p), unit = min(u_res.x, u_res.y);
  // Wide for the roundness of whole shapes, and narrow for their edges.
  vec3 wide = normalAt(p, max(4.0, unit / 22.0), 0.75 * u_depth);
  vec3 narrow = normalAt(p, max(2.0, unit / 90.0), 0.3 * u_depth);
  vec3 n = normalize(vec3(wide.xy / wide.z * 0.75 + narrow.xy / narrow.z * 0.4, 1.0));
  vec2 fine = vec2(lum(src(p + vec2(1.0, 0.0))) - lum(src(p - vec2(1.0, 0.0))),
                   lum(src(p + vec2(0.0, 1.0))) - lum(src(p - vec2(0.0, 1.0))));
  n = normalize(n + vec3(-fine * u_detail * 1.6, 0.0));
  vec3 sum = base * u_ambient * (0.75 + 0.25 * n.z);
  sum += light(p, n, here, base, vec2(u_lightX, u_lightY), u_lightColor, u_brightness * 1.5);
  if (u_second > 0.5) sum += light(p, n, here, base, vec2(u_secondX, u_secondY), u_secondColor, u_secondBrightness * 1.5);
  // Very bright places keep their color a little longer.
  sum = mix(sum, 1.0 - exp(-sum), smoothstep(0.5, 1.2, max(sum.r, max(sum.g, sum.b))));
  return sqrt(max(sum, 0.0));
}`});var pi=V(fi);const mi=vt({name:`Normal Map`,description:`Shows which way each place faces as colors, for games and 3D programs`,shape:!0,optionTypes:{surface:{...y,default:xe.SHAPE},strength:{type:G,range:[.1,4],step:.1,default:1,desc:`How steep the slopes are`},smoothness:{type:G,range:[1,24],step:1,default:4,desc:`Evens out the surface over this many pixels`},detail:{type:G,range:[0,1],step:.05,default:.25,desc:`How much of the fine texture is felt as well`},flipGreen:{type:I,default:!1,label:`DirectX style`,desc:`Turns green around. Unity, Blender and OpenGL want it off, Unreal and DirectX on`}},shader:`
vec3 shade(vec2 p) {
  vec3 n = normalAt(p, u_smoothness, u_strength * 0.5);
  vec2 fine = vec2(lum(src(p + vec2(1.0, 0.0))) - lum(src(p - vec2(1.0, 0.0))),
                   lum(src(p + vec2(0.0, 1.0))) - lum(src(p - vec2(0.0, 1.0))));
  n = normalize(n + vec3(-fine * u_detail * u_strength * 2.0, 0.0));
  // Green is up, but rows count down.
  if (u_flipGreen < 0.5) n.y = -n.y;
  return n * 0.5 + 0.5;
}`});var hi=V(mi);const gi=[vr,_r,gr,yr],_i={pattern:{type:R,options:[{name:`Blue noise`,value:vr,desc:`Even grain with no visible grid.`},{name:`Bayer 8×8`,value:_r,desc:`The classic crosshatch, in fine steps.`},{name:`Bayer 4×4`,value:gr,desc:`A coarser crosshatch.`},{name:`Hatch 4×4`,value:yr,desc:`Diagonal lines.`}],default:vr,desc:`The pattern that shades between two colors`},temporalNoise:{type:G,range:[0,1],step:.05,default:0,desc:`Cycle the blue-noise threshold through a low-discrepancy sequence. Higher values trade stillness for smoother tones over time.`,visibleWhen:e=>e.pattern===vr},opticalFlow:{type:I,default:!1,desc:`Refine block motion with subpixel optical flow on textured surfaces.`},scale:{type:G,range:[1,6],step:1,default:1,desc:`Size of the dots in pixels`},stick:{type:G,range:[0,1],step:.05,default:1,desc:`How closely the pattern moves along with what is in the picture. At 0 it stays fixed to the screen. Very fast motion is not followed`},hold:{type:G,range:[0,1],step:.05,default:.35,desc:`How much a color has to change before its dots do. More is calmer, and shows faint changes later`},palette:{type:J,default:s,desc:`The colors to dither with`}},vi={pattern:_i.pattern.default,temporalNoise:0,opticalFlow:!1,scale:_i.scale.default,stick:_i.stick.default,hold:_i.hold.default,palette:{..._i.palette.default,options:{levels:2}}},yi=`-9999.0`,bi=`#version 300 es
precision highp float;
uniform sampler2D u_carried;
uniform sampler2D u_settled;
uniform float u_stick;
out vec4 fragColor;
uniform float u_wrap;
vec2 wrapped(vec2 offset) { return mod(offset + u_wrap * 0.5, u_wrap) - u_wrap * 0.5; }
void main() {
  ivec2 block = ivec2(gl_FragCoord.xy), last = textureSize(u_settled, 0) - 1;
  vec4 found = texelFetch(u_settled, block, 0);
  // A block without a match is something new, which gets the pattern of the screen and no dots
  // from before.
  if (found.z > 24.0) { fragColor = vec4(0.0, 0.0, ${yi}, ${yi}); return; }
  vec2 from = found.xy;
  if (from == vec2(0.0)) { fragColor = vec4(texelFetch(u_carried, block, 0).rg, from); return; }
  // Looks a little beyond the block, so that neighbors that move alike agree.
  const float WIDE = 8.0;
  vec2 low = vec2(block * 16) + from - WIDE, high = low + 16.0 + 2.0 * WIDE;
  ivec2 first = ivec2(floor(low / 16.0));
  vec2 offsets[9];
  float areas[9];
  for (int i = 0; i < 9; i++) {
    ivec2 at = first + ivec2(i % 3, i / 3);
    vec2 corner = vec2(at * 16);
    vec2 shared = max(min(high, corner + 16.0) - max(low, corner), 0.0);
    bool inside = all(greaterThanEqual(at, ivec2(0))) && all(lessThanEqual(at, last));
    offsets[i] = texelFetch(u_carried, clamp(at, ivec2(0), last), 0).rg;
    areas[i] = inside ? shared.x * shared.y : 0.0;
  }
  vec2 offset = vec2(0.0);
  float most = -1.0;
  for (int i = 0; i < 9; i++) {
    float area = 0.0;
    for (int k = 0; k < 9; k++) if (distance(offsets[i], offsets[k]) < 0.01) area += areas[k];
    if (area > most) { most = area; offset = offsets[i]; }
  }
  fragColor = vec4(wrapped(offset + from * u_stick), from);
}`,xi=`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D u_source;
uniform sampler2D u_threshold;
uniform sampler2D u_carried;
uniform sampler2D u_calm;
uniform vec2 u_res;
uniform float u_scale;
uniform vec2 u_phase;
uniform int u_levels;
uniform int u_byColor;
uniform int u_linearize;
out vec4 fragColor;
${e}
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
    float cost = dot(miss, miss) + size * 0.02 * t * (1.0 - t);
    if (cost < least) { least = cost; second = i; share = t; }
  }
  if (second == first) return u_colors[first];
  vec3 luma = vec3(0.2126, 0.7152, 0.0722);
  bool rises = dot(u_colors[second], luma) >= dot(u_colors[first], luma);
  vec3 low = u_colors[rises ? first : second], high = u_colors[rises ? second : first];
  float light = rises ? share : 1.0 - share;
  return light > mix(0.999, 0.001, threshold) ? high : low;
}

vec3 byLevel(vec3 color, float threshold) {
  float count = float(max(u_levels - 1, 1));
  vec3 at = (u_linearize == 1 ? toLight(color) : color) * count;
  vec3 low = floor(min(at, count - 1e-4)), light = at - low;
  vec3 result = low + vec3(greaterThan(light, vec3(mix(0.999, 0.001, threshold))));
  result /= count;
  if (u_linearize == 0) return result;
  return clamp(mix(result * 12.92, 1.055 * pow(max(result, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, result)), 0.0, 1.0);
}

void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec4 source = texelFetch(u_source, at, 0);
  vec2 p = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
  vec2 offset = texelFetch(u_carried, min(ivec2(p) / 16, textureSize(u_carried, 0) - 1), 0).rg;
  vec3 color = texelFetch(u_calm, at, 0).rgb;
  vec2 cells = vec2(textureSize(u_threshold, 0));
  vec2 cell = mod(floor((p + offset) / u_scale), cells);
  float threshold = texelFetch(u_threshold, ivec2(cell), 0).r;
  if(u_phase.y>0.0) threshold=fract(threshold + (u_phase.x-0.5)*u_phase.y);
  vec3 c = u_byColor == 1 ? byColor(color, threshold) : byLevel(color, threshold);
  fragColor = vec4(c, source.a);
}`;let Si=null;const Ci=wt(()=>({turn:0,size:``,frame:-1}),(e,t)=>void vn(`stableDither:${t}:`)),wi=(e,t)=>{let{thresholdMap:n}=xr(t),r=n.length,i=n[0]?.length??0,a=sn(e,`stableDither:pattern:${t}`,i,r);if(!a)return null;let o=new Float32Array(i*r*4);return n.flat().forEach((e,t)=>o.fill(e,t*4,t*4+4)),e.bindTexture(e.TEXTURE_2D,a.tex),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.texSubImage2D(e.TEXTURE_2D,0,0,0,i,r,e.RGBA,e.FLOAT,o),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),a},Ti=(e,t,n,r)=>typeof e==`number`&&Number.isFinite(e)?Math.min(r,Math.max(n,e)):t;var Ei=V({name:`Stable Dither`,func:(e,t=vi)=>{let n=Y();if(!n)return e;let{gl:r,canvas:i}=n,{width:a,height:o}=e,s=Ci(t),c=d(t),{settle:l,carry:u,calm:f,dither:m}=(e=>Si??={settle:H(e,`#version 300 es
precision highp float;
precision highp int;
precision highp isampler2D;
uniform isampler2D u_field;
uniform int u_refine;
uniform sampler2D u_source;
uniform sampler2D u_previous;
uniform vec2 u_res;
out vec4 fragColor;
float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)) * 255.0; }
float miss(ivec2 corner, ivec2 by) {
  ivec2 size = ivec2(u_res);
  float sum = 0.0, count = 0.0;
  for (int y = 1; y < 16; y += 2) for (int x = 1; x < 16; x += 2) {
    ivec2 p = corner + ivec2(x, y);
    if (p.x >= size.x || p.y >= size.y) continue;
    ivec2 q = clamp(p + by, ivec2(0), size - 1);
    sum += abs(lum(texelFetch(u_source, ivec2(p.x, size.y - 1 - p.y), 0).rgb) - lum(texelFetch(u_previous, q, 0).rgb));
    count += 1.0;
  }
  return sum / max(count, 1.0);
}
void main() {
  ivec2 block = ivec2(gl_FragCoord.xy), last = textureSize(u_field, 0) - 1;
  ivec2 around[9];
  for (int i = 0; i < 9; i++)
    around[i] = texelFetch(u_field, clamp(block + ivec2(i % 3, i / 3) - 1, ivec2(0), last), 0).rg;
  ivec2 best = ivec2(0);
  float least = 1e9, error = 0.0;
  for (int i = -1; i < 9; i++) {
    ivec2 by = i < 0 ? ivec2(0) : around[i];
    if (i >= 0 && by == ivec2(0)) continue;
    float apart = 0.0;
    for (int k = 0; k < 9; k++) apart += min(length(vec2(by - around[k])), 2.0) / 18.0;
    float found = miss(block * 16, by);
    // Among many places one fits by chance, the more so the more noise there is.
    float cost = (i < 0 ? found : found * 1.35 + 1.0) + 2.0 * apart;
    if (cost < least) { least = cost; best = by; error = found; }
  }
  vec2 refined=vec2(best);
  if(u_refine==1 && error>0.01 && error<=24.0) {
    // Lucas–Kanade correction about the matched block. Reject flat patches
    // and single edges where motion cannot be recovered in both axes.
    mat2 a=mat2(0.0);
    vec2 b=vec2(0.0);
    ivec2 size=ivec2(u_res);
    for(int y=1;y<16;y+=2)for(int x=1;x<16;x+=2){
      ivec2 p=block*16+ivec2(x,y),q=p+best;
      if(any(greaterThanEqual(p,size))||any(lessThan(q,ivec2(1)))||any(greaterThanEqual(q,size-1))) continue;
      vec2 g=0.5*vec2(lum(texelFetch(u_previous,q+ivec2(1,0),0).rgb)-lum(texelFetch(u_previous,q-ivec2(1,0),0).rgb),
                        lum(texelFetch(u_previous,q+ivec2(0,1),0).rgb)-lum(texelFetch(u_previous,q-ivec2(0,1),0).rgb));
      a+=outerProduct(g,g);
      b+=g*(lum(texelFetch(u_source,ivec2(p.x,size.y-1-p.y),0).rgb)-lum(texelFetch(u_previous,q,0).rgb));
    }
    float tr=a[0][0]+a[1][1];
    if(tr>100.0 && determinant(a)>0.02*tr*tr) refined+=clamp(inverse(a)*b,-0.75,0.75);
  }
  fragColor = vec4(refined, error, 1.0);
}`,[`u_refine`,`u_field`,`u_source`,`u_previous`,`u_res`]),carry:H(e,bi,[`u_carried`,`u_settled`,`u_stick`,`u_wrap`]),calm:H(e,`#version 300 es
precision highp float;
uniform sampler2D u_source;
uniform sampler2D u_carried;
uniform sampler2D u_calmBefore;
uniform vec2 u_res;
uniform float u_hold;
out vec4 fragColor;
void main() {
  vec4 now = texelFetch(u_source, ivec2(gl_FragCoord.xy), 0);
  vec2 p = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
  vec2 q = p + texelFetch(u_carried, min(ivec2(p) / 16, textureSize(u_carried, 0) - 1), 0).ba;
  bool inside = all(greaterThanEqual(q, vec2(0.0))) && all(lessThan(q, u_res));
  vec4 was = inside ? texelFetch(u_calmBefore, ivec2(q.x, u_res.y - q.y), 0) : vec4(0.0);
  vec3 off = abs(now.rgb - was.rgb);
  bool isSame = was.a > 0.5 && max(off.r, max(off.g, off.b)) < u_hold * 0.15;
  fragColor = vec4(isSame ? mix(was.rgb, now.rgb, 0.1) : now.rgb, 1.0);
}`,[`u_source`,`u_carried`,`u_calmBefore`,`u_res`,`u_hold`]),dither:H(e,xi,[`u_source`,`u_threshold`,`u_carried`,`u_calm`,`u_res`,`u_phase`,`u_scale`,`u_levels`,`u_byColor`,`u_linearize`,...N])})(r),h=z(r),y=Ti(t.stick,vi.stick,0,1),b=Ti(t.hold,vi.hold,0,1),x=Math.round(Ti(t.scale,1,1,6)),S=64*x,C=gi.includes(t.pattern??``)?t.pattern:vi.pattern,w=t.palette??vi.palette,{levels:T=2,colors:E}=w.options??{},D=P(w),O=E?.length?ne(E,256):null,ee=!!O&&!!D&&_(O,D),k=t._frameIndex??0,j=`${a}x${o}`,M=t._prevInput,te=t._isAnimating!==!1,re=te&&s.size===j&&k>s.frame&&k-s.frame<=2&&M?.length===a*o*4,ie=s.size===j&&k===s.frame&&te;s.size=j,s.frame=k;let ae=e=>`stableDither:${c}:${e}`,I=Math.ceil(a/16),oe=Math.ceil(o/16),se=e=>sn(r,ae(`carried${e}`),I,oe),le=e=>sn(r,ae(`calm${e}`),a,o),ue=ie?s.turn:1-s.turn,[R,de]=[se(1-ue),se(ue)],[fe,V]=[le(1-ue),le(ue)],U=wi(r,C);if(!R||!de||!fe||!V||!U)return e;s.turn=ue;let pe=(e,[t,n,i,a])=>{r.bindFramebuffer(r.FRAMEBUFFER,e.fbo),r.clearColor(t,n,i,a),r.clear(r.COLOR_BUFFER_BIT),r.clearColor(0,0,0,0),r.bindFramebuffer(r.FRAMEBUFFER,null)},W=(e,t,n)=>{r.activeTexture(r.TEXTURE0+e),r.bindTexture(r.TEXTURE_2D,t.tex),r.uniform1i(n,e)};X(i,a,o);let me=L(r,`stableDither:source`,a,o);A(r,me,e);let he=re?g({current:e.getContext(`2d`).getImageData(0,0,a,o).data,previous:M,width:a,height:o,cellSize:16,searchRadius:12,mode:ce.LUMA}):null,ge=he&&sn(r,`stableDither:settled`,he.w,he.h);if(he&&ge){let e=p(r,`stableDither:previous`,M,a,o);K(r,ge,he.w,he.h,l,()=>{W(0,he,l.uniforms.u_field??null),W(1,me,l.uniforms.u_source??null),W(2,e,l.uniforms.u_previous??null),r.uniform1i(l.uniforms.u_refine??null,+!!t.opticalFlow),r.uniform2f(l.uniforms.u_res??null,a,o)},h)}return ge?K(r,de,I,oe,u,()=>{W(0,R,u.uniforms.u_carried??null),W(1,ge,u.uniforms.u_settled??null),r.uniform1f(u.uniforms.u_stick??null,y),r.uniform1f(u.uniforms.u_wrap??null,S)},h):ie||(pe(de,[0,0,0,0]),pe(R,[0,0,0,0]),pe(fe,[0,0,0,0])),K(r,V,a,o,f,()=>{W(0,me,f.uniforms.u_source??null),W(1,de,f.uniforms.u_carried??null),W(2,fe,f.uniforms.u_calmBefore??null),r.uniform2f(f.uniforms.u_res??null,a,o),r.uniform1f(f.uniforms.u_hold??null,b)},h),K(r,null,a,o,m,()=>{let e=m.uniforms;W(0,me,e.u_source??null),W(1,U,e.u_threshold??null),W(2,de,e.u_carried??null),W(3,V,e.u_calm??null),r.uniform2f(e.u_res??null,a,o);let n=te&&C===`BLUE_NOISE_64X64`?Ti(t.temporalNoise,0,0,1):0;r.uniform2f(e.u_phase??null,k*.61803398875%1,n),r.uniform1f(e.u_scale??null,x),r.uniform1i(e.u_levels??null,Math.round(Ti(T,2,2,256))),r.uniform1i(e.u_linearize??null,+!!t._linearize),r.uniform1i(e.u_byColor??null,+!!ee),ee&&D&&F(r,e,O,D)},h),v(`Stable Dither`,`WebGL2`,`${C} ${he?`following`:`still`}`),B(i,a,o)??e},options:vi,optionTypes:_i,defaults:vi,description:`Dithering for video: the dots move along with the picture and change only when it does`,requiresGL:!0,temporal:!0,history:{prevInput:!0}});let ea=null;const ta=e=>{let t=e/255;return t<=.04045?t/12.92:((t+.055)/1.055)**2.4},na={palette:{type:J,default:s,desc:`The colors to reduce the picture to`}},ra={palette:{...na.palette.default,options:{levels:7}}};var ia=V({name:`Quantize`,func:(e,t=ra)=>{let{palette:n}=t,r=e.width,i=e.height,a=P(n),o=n.options?.colors;if(Array.isArray(o)&&o.length>0&&o.length<=64&&(a===`RGB`||a===`RGB_APPROX`)&&o){let n=Y();if(!n)return e;let{gl:s,canvas:c}=n,l=(e=>ea||={q:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform int   u_algo;          // 0 RGB_NEAREST, 1 RGB_APPROX
uniform int   u_linearize;
uniform int   u_count;
uniform vec3  u_palette[64];    // sRGB 0..1
uniform vec3  u_paletteLin[64]; // linearised 0..1

vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}

void main() {
  vec4 src = texture(u_source, v_uv);
  vec3 query = u_linearize == 1 ? srgbToLinear(src.rgb) : src.rgb;

  int best = 0;
  float bestD = 1e20;
  for (int i = 0; i < 64; i++) {
    if (i >= u_count) break;
    vec3 p = u_linearize == 1 ? u_paletteLin[i] : u_palette[i];
    vec3 d = query - p;
    float dist;
    if (u_algo == 1) {
      vec3 q255 = query * 255.0;
      vec3 p255 = (u_linearize == 1 ? u_paletteLin[i] : u_palette[i]) * 255.0;
      float rm = (q255.r + p255.r) * 0.5;
      vec3 d255 = q255 - p255;
      dist = (2.0 + rm / 256.0) * d255.r * d255.r
           + 4.0 * d255.g * d255.g
           + (2.0 + (255.0 - rm) / 256.0) * d255.b * d255.b;
    } else {
      dist = dot(d, d);
    }
    if (dist < bestD) { bestD = dist; best = i; }
  }

  vec3 picked = u_palette[0];
  for (int i = 0; i < 64; i++) {
    if (i == best) picked = u_palette[i];
  }
  fragColor = vec4(picked, src.a);
}
`,[`u_source`,`u_algo`,`u_linearize`,`u_count`,`u_palette`,`u_paletteLin`])})(s),u=z(s);X(c,r,i);let d=L(s,`quantize:source`,r,i);A(s,d,e);let f=/* @__PURE__ */ new Float32Array(192),p=/* @__PURE__ */ new Float32Array(192);for(let e=0;e<o.length;e++){let t=o[e];f[e*3]=(t[0]??0)/255,f[e*3+1]=(t[1]??0)/255,f[e*3+2]=(t[2]??0)/255,p[e*3]=ta(t[0]??0),p[e*3+1]=ta(t[1]??0),p[e*3+2]=ta(t[2]??0)}K(s,null,r,i,l.q,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,d.tex),s.uniform1i(l.q.uniforms.u_source,0),s.uniform1i(l.q.uniforms.u_algo,+(a===`RGB_APPROX`)),s.uniform1i(l.q.uniforms.u_linearize,+!!t._linearize),s.uniform1i(l.q.uniforms.u_count,o.length),s.uniform3fv(l.q.uniforms.u_palette,f),s.uniform3fv(l.q.uniforms.u_paletteLin,p)},u);let m=B(c,r,i);return m?(v(`Quantize`,`WebGL2`,`algo=${a} colors=${o.length}${t._linearize?` linearized`:``}`),m):e}if(Z(n))return v(`Quantize`,`WebGL2`,`identity palette`),e;let s=f(l(e,!0),r,i,n);return v(`Quantize`,`WebGL2`,`palettePass${a?` algo=${a}`:``}`),s??e},options:ra,optionTypes:na,defaults:ra,requiresGL:!0});const aa={grayscale:{type:I,default:!1,desc:`Apply same random value to all channels`},palette:{type:J,default:s,desc:`The colors to dither with`}},oa={grayscale:aa.grayscale.default,palette:{...aa.palette.default,options:{levels:2}}},sa=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform float u_levels;
uniform int   u_grayscale;
uniform bool  u_linear;
uniform uint  u_seed;
${cr}
${ht}
${yt}

float hash01(uvec2 p, uint channel) {
  uint h = u_seed + p.x * 374761393u + p.y * 668265263u + channel * 2246822519u;
  h = (h ^ (h >> 15u)) * 2246822519u;
  h = (h ^ (h >> 13u)) * 3266489917u;
  h ^= h >> 16u;
  return float(h >> 8u) / 16777216.0;
}

void main() {
  ivec2 size = textureSize(u_source, 0);
  ivec2 texel = ivec2(gl_FragCoord.xy);
  vec4 c = texelFetch(u_source, texel, 0);
  uvec2 p = uvec2(texel.x, size.y - 1 - texel.y);

  vec3 src = c.rgb;
  vec3 noise = vec3(hash01(p, 0u), hash01(p, 1u), hash01(p, 2u));
  if (u_grayscale == 1) {
    vec3 light = u_linear ? oc_srgbToLinear(src) : src;
    vec3 gray = vec3((light.r + light.g + light.b) / 3.0);
    src = u_linear ? oc_linearToSrgb(gray) : gray;
    noise = noise.rrr;
  }
  vec3 rgb = u_ditherCount > 0
    ? dl_pickColor(src, noise.r, u_linear)
    : dl_pickLevel(src, noise + 1e-6, vec3(max(u_levels, 2.0)), u_linear);
  fragColor = vec4(rgb, c.a);
}
`;let ca=null;const la=e=>{let t=e>>>0;return t=Math.imul(t^t>>>16,0x7feb352d),((t=Math.imul(t^t>>>15,0x846ca68b))^t>>>16)>>>0};var ua=V({name:`Random`,func:(e,t=oa)=>{let n=t._linearize===!0,r=t.palette??oa.palette,i=r.options?.levels??2,o=gt(r),s=la((t._frameIndex??0)+1),c=e.width,u=e.height;if(q()&&t._webglAcceleration!==!1){let r=Y();if(r){let{gl:a,canvas:l}=r,d=(e=>ca||={rand:H(e,sa,[`u_source`,`u_levels`,`u_grayscale`,`u_linear`,`u_seed`,...mt])})(a),f=z(a);X(l,c,u);let p=L(a,`random:source`,c,u);A(a,p,e),K(a,null,c,u,d.rand,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,p.tex),a.uniform1i(d.rand.uniforms.u_source,0),a.uniform1f(d.rand.uniforms.u_levels,i),bn(a,d.rand.uniforms,o),a.uniform1i(d.rand.uniforms.u_grayscale,+!!t.grayscale),a.uniform1i(d.rand.uniforms.u_linear,+!!n),a.uniform1ui(d.rand.uniforms.u_seed,s)},f);let m=B(l,c,u);if(m)return v(`Random`,`WebGL2`,`${o?`colors=${o.length}`:`levels=${i}`}${n?` linearized`:``}`),m}}O(`Random`,!1,`fallback JS`);let d=l(e,!1),f=e.getContext(`2d`),p=d.getContext(`2d`);if(!f||!p)return e;let m=f.getImageData(0,0,e.width,e.height).data;for(let e=0;e<m.length;e+=4){let r=[0,1,2].map(n=>la(s+(e+(t.grayscale?0:n)))/2**32),c=[m[e]/255,m[e+1]/255,m[e+2]/255];if(t.grayscale){let e=n?c.map(fr):c,t=(e[0]+e[1]+e[2])/3,r=n?ur(t):t;c=[r,r,r]}let l=o?bt(c,r[0],o,n):c.map((e,t)=>_n(e,r[t]+1e-6,i,n)*255);a(m,e,l[0],l[1],l[2],m[e+3])}return p.putImageData(new ImageData(m,d.width,d.height),0,0),d},options:oa,optionTypes:aa,defaults:oa});const da={memoryLength:{type:G,range:[4,96],step:1,default:32,desc:`Number of recent quantization errors carried along the Hilbert curve`},falloffRatio:{type:G,range:[.01,.5],step:.01,default:.125,desc:`Oldest error weight relative to the newest error`},errorStrength:{type:G,range:[0,2],step:.05,default:1,desc:`How strongly recent errors influence the next pixel`},palette:{type:J,default:s,desc:`The colors to dither with`}},fa={memoryLength:da.memoryLength.default,falloffRatio:da.falloffRatio.default,errorStrength:da.errorStrength.default,palette:{...da.palette.default,options:{levels:2}}};var pa=V({name:`Riemersma`,func:(e,t=fa)=>{let n=t.palette??fa.palette,r=n.options,i=r?.colors,a=P(n)??void 0,o=i?C(a):wn.LEVELS;if(t._wasmAcceleration!==!1&&nr()&&o!==null){let n=l(e,!1),a=e.getContext(`2d`),s=n.getContext(`2d`);if(!a||!s)return e;let c=e.width,u=e.height,d=a.getImageData(0,0,c,u).data,f=new Uint8ClampedArray(d.length),p=Math.max(1,Math.round(t.memoryLength??fa.memoryLength)),m=t.errorStrength??fa.errorStrength,h=t.falloffRatio??fa.falloffRatio,g=t._linearize===!0;return rr(d,f,c,u,p,h,m,g,o,r?.levels??2,i??null),s.putImageData(new ImageData(f,c,u),0,0),v(`Riemersma`,`WASM`,`hilbert memory=${p} falloff=${h}${g?` linear`:``}`),n}return O(`Riemersma`,!1,t._wasmAcceleration===!1?`_wasmAcceleration off`:o===null?`unsupported palette algorithm`:`WASM not loaded`),e},optionTypes:da,options:fa,defaults:fa,description:`Hilbert-curve error diffusion with rolling exponential error memory`,noGL:`Riemersma diffusion depends on prior pixels along a Hilbert traversal; fragment shaders cannot express that serial state.`});let ma=null;const ha={BEAM_PROFILE:0,DARKEN:1,RGB_SUBLINES:2},ga=(e,t,n,r,i,a,o,s,c,l,u,d,f,p)=>{let m=ha[r];if(m===void 0)return null;let h=Y();if(!h)return null;let{gl:g,canvas:_}=h,v=(e=>ma||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_mode;         // 0 Gaussian beam, 1 legacy darken, 2 RGB rows
uniform float u_visibleScanlines;
uniform float u_beamMinWidth;
uniform float u_beamMaxWidth;
uniform float u_beamStrength;
uniform float u_intensity;
uniform float u_gap;
uniform float u_height;
uniform float u_lineHeight;
uniform float u_brightness;
uniform float u_levels;

float rasterBeam(float position, float sigma) {
  float distanceToLine = abs(fract(position) - 0.5);
  return exp(-0.5 * pow(distanceToLine / max(0.01, sigma), 2.0));
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  // JS-y space so DARKEN's y % gap matches the CPU reference.
  float y = u_res.y - 1.0 - floor(px.y);

  vec4 src = texture(u_source, vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y));
  vec3 c255 = src.rgb * 255.0;

  vec3 rgb;
  if (u_mode == 0) {
    vec3 linear = pow(clamp(src.rgb, 0.0, 1.0), vec3(2.4));
    float luminance = dot(linear, vec3(0.2126, 0.7152, 0.0722));
    float sigma = mix(u_beamMinWidth, max(u_beamMinWidth, u_beamMaxWidth), sqrt(clamp(luminance, 0.0, 1.0)));
    float linesPerPixel = min(u_visibleScanlines, u_res.y) / u_res.y;
    float rasterPosition = (y + 0.5) * linesPerPixel;
    float integrated = (rasterBeam(rasterPosition - linesPerPixel / 3.0, sigma)
      + rasterBeam(rasterPosition, sigma)
      + rasterBeam(rasterPosition + linesPerPixel / 3.0, sigma)) / 3.0;
    float beam = mix(1.0, integrated, u_beamStrength);
    rgb = pow(clamp(linear * beam, 0.0, 1.0), vec3(1.0 / 2.4)) * 255.0;
  } else if (u_mode == 1) {
    float scale = mod(y, u_gap) < u_height ? u_intensity : 1.0;
    rgb = c255 * scale;
  } else {
    float grp = mod(floor(y / max(1.0, u_lineHeight)), 3.0);
    if (grp < 0.5)      rgb = vec3(min(255.0, floor(c255.r * u_brightness + 0.5)), 0.0, 0.0);
    else if (grp < 1.5) rgb = vec3(0.0, min(255.0, floor(c255.g * u_brightness + 0.5)), 0.0);
    else                rgb = vec3(0.0, 0.0, min(255.0, floor(c255.b * u_brightness + 0.5)));
  }

  rgb = clamp(rgb, 0.0, 255.0) / 255.0;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, src.a);
}
`,[`u_source`,`u_res`,`u_mode`,`u_intensity`,`u_gap`,`u_height`,`u_visibleScanlines`,`u_beamMinWidth`,`u_beamMaxWidth`,`u_beamStrength`,`u_lineHeight`,`u_brightness`,`u_levels`])})(g),y=z(g);X(_,t,n);let b=L(g,`scanline:source`,t,n);return A(g,b,e),K(g,null,t,n,v.prog,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,b.tex),g.uniform1i(v.prog.uniforms.u_source,0),g.uniform2f(v.prog.uniforms.u_res,t,n),g.uniform1i(v.prog.uniforms.u_mode,m),g.uniform1f(v.prog.uniforms.u_visibleScanlines,i),g.uniform1f(v.prog.uniforms.u_beamMinWidth,a),g.uniform1f(v.prog.uniforms.u_beamMaxWidth,o),g.uniform1f(v.prog.uniforms.u_beamStrength,s),g.uniform1f(v.prog.uniforms.u_intensity,c),g.uniform1f(v.prog.uniforms.u_gap,l),g.uniform1f(v.prog.uniforms.u_height,u),g.uniform1f(v.prog.uniforms.u_lineHeight,d),g.uniform1f(v.prog.uniforms.u_brightness,f),g.uniform1f(v.prog.uniforms.u_levels,p)},y),B(_,t,n)},_a={BEAM_PROFILE:`BEAM_PROFILE`,DARKEN:`DARKEN`,RGB_SUBLINES:`RGB_SUBLINES`},va={mode:{type:R,options:[{name:`Gaussian raster beam`,value:_a.BEAM_PROFILE},{name:`Darken rows (legacy)`,value:_a.DARKEN},{name:`RGB row separation (artistic)`,value:_a.RGB_SUBLINES}],default:_a.BEAM_PROFILE,desc:`Physical Gaussian raster profile or retained legacy row effects`},visibleScanlines:{type:G,range:[120,1200],step:1,default:240,desc:`Active raster lines, independent of output resolution`,visibleWhen:e=>e.mode===_a.BEAM_PROFILE},beamMinWidth:{type:G,range:[.08,.7],step:.01,default:.18,desc:`Raster spot width for dark content, in line-pitch units`,visibleWhen:e=>e.mode===_a.BEAM_PROFILE},beamMaxWidth:{type:G,range:[.12,.9],step:.01,default:.42,desc:`Wider raster spot for bright content from beam-current blooming`,visibleWhen:e=>e.mode===_a.BEAM_PROFILE},beamStrength:{type:G,range:[0,1],step:.05,default:.68,desc:`Blend between the source and the integrated raster beam profile`,visibleWhen:e=>e.mode===_a.BEAM_PROFILE},intensity:{type:G,range:[0,4],step:.01,default:.33,desc:`How dark each scanline becomes in darken-lines mode`,visibleWhen:e=>e.mode===_a.DARKEN},gap:{type:G,range:[1,255],step:1,default:3,desc:`Spacing between scanlines in darken-lines mode`,visibleWhen:e=>e.mode===_a.DARKEN},height:{type:G,range:[1,255],step:1,default:1,desc:`Thickness of each darkened line in darken-lines mode`,visibleWhen:e=>e.mode===_a.DARKEN},lineHeight:{type:G,range:[1,6],step:1,default:2,desc:`Height of each RGB sub-line in phosphor mode`,visibleWhen:e=>e.mode===_a.RGB_SUBLINES},brightness:{type:G,range:[.5,2],step:.1,default:1.5,desc:`Brightness boost to compensate for RGB sub-line filtering`,visibleWhen:e=>e.mode===_a.RGB_SUBLINES},palette:{type:J,default:s,desc:`Optional output palette quantization`}},ya={mode:va.mode.default,visibleScanlines:va.visibleScanlines.default,beamMinWidth:va.beamMinWidth.default,beamMaxWidth:va.beamMaxWidth.default,beamStrength:va.beamStrength.default,intensity:va.intensity.default,gap:va.gap.default,height:va.height.default,lineHeight:va.lineHeight.default,brightness:va.brightness.default,palette:va.palette.default};var ba=V({name:`Scanline`,func:(e,t=ya)=>{let{mode:n,visibleScanlines:r,beamMinWidth:i,beamMaxWidth:o,beamStrength:s,intensity:c,gap:d,height:p,lineHeight:h,brightness:g,palette:_}={...ya,...t},y=e.width,b=e.height;if(q()&&t._webglAcceleration!==!1){let t=_.name===`nearest`,a=t?_.options?.levels??256:256,l=ga(e,y,b,n,r,i,o,s,c,d,p,h,g,a);if(l){let e=t?l:f(l,y,b,_);if(e)return v(`Scanline`,`WebGL2`,`${n}${t?` levels=${a}`:`+palettePass`}`),e}}let x=l(e,!1),S=e.getContext(`2d`),C=x.getContext(`2d`);if(!S||!C)return e;let w=S.getImageData(0,0,y,b).data,T=new Uint8ClampedArray(w.length);for(let e=0;e<b;e+=1){let t=Math.floor(e/h)%3;for(let l=0;l<y;l+=1){let f=W(l,e,y),h=w[f],v=w[f+1],x=w[f+2];if(n===_a.BEAM_PROFILE){let t=(h/255)**2.4,n=(v/255)**2.4,a=(x/255)**2.4,c=t*.2126+n*.7152+a*.0722,l=i+(Math.max(i,o)-i)*Math.sqrt(c),u=Math.min(b,Math.max(1,r))/b,d=(e+.5)*u,f=e=>{let t=Math.abs(e-Math.floor(e)-.5);return Math.exp(-.5*(t/Math.max(.01,l))**2)},p=1+((f(d-u/3)+f(d)+f(d+u/3))/3-1)*s;h=Math.round(255*(t*p)**(1/2.4)),v=Math.round(255*(n*p)**(1/2.4)),x=Math.round(255*(a*p)**(1/2.4))}else if(n===_a.DARKEN){let t=e%d<p?c:1;h*=t,v*=t,x*=t}else h=t===0?Math.min(255,Math.round(h*g)):0,v=t===1?Math.min(255,Math.round(v*g)):0,x=t===2?Math.min(255,Math.round(x*g)):0;let S=u(_,m(h,v,x,w[f+3]),_.options,!1);a(T,f,S[0],S[1],S[2],w[f+3])}}return C.putImageData(new ImageData(T,x.width,x.height),0,0),x},optionTypes:va,options:ya,defaults:ya,description:`Resolution-independent CRT raster lines with a luminance-dependent Gaussian beam profile and legacy row modes`});let xa=null,Sa=null,Ca=!1,wa=!1;const Ta=(e=1,t=1)=>{if(typeof document<`u`){let n=document.createElement(`canvas`);return n.width=e,n.height=t,n}return typeof OffscreenCanvas<`u`?new OffscreenCanvas(e,t):null},Ea=()=>{if(xa)return wr(xa)?null:xa;if(Ca&&!wa)return null;Ca=!0;let e=Ta();if(!e)return null;let t=e.getContext(`webgl2`,{premultipliedAlpha:!1,preserveDrawingBuffer:!0,antialias:!1,depth:!1,stencil:!1});return t?(wa=!0,xa=t,Sa=e,j(e,t,()=>{no=null;for(let e in io)delete io[e]},!1),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!0),t):null},eo=(e,t,n)=>{let r=e.createShader(t);if(!r)throw Error(`createShader failed`);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)){let t=e.getShaderInfoLog(r)||`(no log)`;throw e.deleteShader(r),Error(`shader compile failed: ${t}
--- src ---
${n}`)}return r},to=(e,t,n)=>{let r=eo(e,e.VERTEX_SHADER,`#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`),i=eo(e,e.FRAGMENT_SHADER,t),a=e.createProgram();if(!a)throw Error(`createProgram failed`);if(e.attachShader(a,r),e.attachShader(a,i),e.bindAttribLocation(a,0,`a_pos`),e.linkProgram(a),!e.getProgramParameter(a,e.LINK_STATUS)){let t=e.getProgramInfoLog(a)||`(no log)`;throw Error(`program link failed: ${t}`)}let o={};for(let t of n)o[t]=e.getUniformLocation(a,t);return{prog:a,uniforms:o}};let no=null;const ro=e=>{if(no)return no;let t=to(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform sampler2D u_mask;
uniform vec2 u_res;
uniform vec2 u_maskSize;     // (maskW, maskH)
uniform vec3 u_maskCompensation;

uniform float u_brightness;  // 0-255 add
uniform float u_contrast;
uniform float u_exposure;
uniform float u_gamma;       // tube voltage-to-light exponent

uniform float u_phosphorScale;
uniform float u_visibleScanlines;
uniform float u_scanlineStrength;
uniform int   u_includeScanline;
uniform float u_beamMinWidth;
uniform float u_beamMaxWidth;
uniform float u_cornerFocus;

uniform float u_misconvergence;
uniform float u_curvature;
uniform float u_overscan;
uniform float u_vignette;
uniform int   u_damperWires;
uniform float u_damperWireStrength;

uniform float u_flicker;
uniform float u_flickerAmount;

uniform int   u_isDegaussing;
uniform float u_degaussAge;
uniform float u_degaussT;
uniform float u_degaussWobbleX;
uniform float u_degaussWobbleY;
uniform float u_degaussMiscBoost;  // misconvergence + degauss extra

float invertRadius(float rDst, float k) {
  if (rDst == 0.0) return 0.0;
  float r = rDst;
  for (int i = 0; i < 8; i++) {
    float r2 = r * r;
    float f = r * (1.0 + k * r2) - rDst;
    float fp = 1.0 + 3.0 * k * r2;
    if (fp != 0.0) r -= f / fp;
  }
  return r;
}

// Takes a JS-oriented pixel position (y=0 at top). UNPACK_FLIP_Y_WEBGL=true
// stores the texture upside-down relative to the source (row 0 = source
// bottom), so we flip y when sampling.
vec4 readClamped(sampler2D s, vec2 px) {
  vec2 cp = clamp(px, vec2(0.0), u_res - vec2(1.0));
  return texture(s, vec2(cp.x + 0.5, u_res.y - 0.5 - cp.y) / u_res);
}

float rasterBeam(float position, float sigma) {
  float distanceToLine = abs(fract(position) - 0.5);
  return exp(-0.5 * pow(distanceToLine / max(0.01, sigma), 2.0));
}

void main() {
  // Framebuffer-space pixel coord (y=0 at bottom).
  vec2 px_fb = floor(v_uv * u_res);
  float x = px_fb.x;
  // JS-space y (0 at top) — matches the reference loop's y. drawImage flips
  // the framebuffer on copy to the 2D canvas so fb-bottom ends up at
  // 2D-canvas bottom; rewriting y here makes the shader's per-pixel math
  // identical to the JS path without rewiring sampling helpers.
  float y = u_res.y - 1.0 - px_fb.y;

  // Curvature.
  float srcX = x;
  float srcY = y;
  float cx = u_res.x * 0.5;
  float cy = u_res.y * 0.5;
  float rNorm = sqrt(cx * cx + cy * cy);
  if (u_curvature > 0.0) {
    float nx = (x - cx) / rNorm;
    float ny = (y - cy) / rNorm;
    float rDst = sqrt(nx * nx + ny * ny);
    float k = u_curvature * 2.0;
    float rSrc = invertRadius(rDst, k);
    float s = rDst > 0.0 ? rSrc / rDst : 1.0;
    srcX = floor(cx + nx * s * rNorm + 0.5);
    srcY = floor(cy + ny * s * rNorm + 0.5);
  }
  if (u_overscan > 0.0) {
    float zoom = 1.0 / max(0.5, 1.0 - u_overscan);
    srcX = cx + (srcX - cx) * zoom;
    srcY = cy + (srcY - cy) * zoom;
  }

  // Degauss raster warp.
  if (u_isDegaussing == 1) {
    float warpFreqX = 3.5 + u_degaussAge * 0.15;
    float warpFreqY = 2.8 + u_degaussAge * 0.12;
    float warpAmp = u_degaussT * u_degaussT * 40.0;
    srcX += floor(sin(y / u_res.y * 3.1415926535 * warpFreqY + u_degaussAge * 1.9) * warpAmp + 0.5);
    srcY += floor(sin(x / u_res.x * 3.1415926535 * warpFreqX + u_degaussAge * 2.7) * warpAmp * 0.5 + 0.5);
  }

  // Out of bounds → black.
  if (srcX < 0.0 || srcX >= u_res.x || srcY < 0.0 || srcY >= u_res.y) {
    fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  // Misconvergence + degauss wobble: 3 channel taps with per-channel offsets.
  float effMisc = u_misconvergence + u_degaussMiscBoost;
  vec3 src;
  float srcA;
  if (effMisc > 0.0) {
    float halfW = u_res.x * 0.5;
    float halfH = u_res.y * 0.5;
    float ddx = (x - halfW) / halfW;
    float ddy = (y - halfH) / halfH;
    float dist = sqrt(ddx * ddx + ddy * ddy);
    float offset = floor(effMisc * dist + 0.5);
    float rOffX = floor(ddx * offset + u_degaussWobbleX + 0.5);
    float rOffY = floor(ddy * offset * 0.3 + u_degaussWobbleY + 0.5);
    float bOffX = floor(-ddx * offset - u_degaussWobbleX * 0.7 + 0.5);
    float bOffY = floor(-ddy * offset * 0.3 - u_degaussWobbleY * 0.7 + 0.5);
    float gOffX = floor(u_degaussWobbleX * 0.3 + 0.5);
    float gOffY = floor(u_degaussWobbleY * 0.5 + 0.5);
    vec4 r = readClamped(u_input, vec2(srcX + rOffX, srcY + rOffY));
    vec4 g = readClamped(u_input, vec2(srcX + gOffX, srcY + gOffY));
    vec4 b = readClamped(u_input, vec2(srcX + bOffX, srcY + bOffY));
    src = vec3(r.r, g.g, b.b);
    srcA = readClamped(u_input, vec2(srcX, srcY)).a;
  } else {
    vec4 sample0 = readClamped(u_input, vec2(srcX, srcY));
    src = sample0.rgb;
    srcA = sample0.a;
  }

  // Degauss hue rotation.
  if (u_isDegaussing == 1) {
    float ddx = (x - cx) / cx;
    float ddy = (y - cy) / cy;
    float hueAngle = u_degaussT * u_degaussT * 3.1415926535 * 1.5
      * sin(ddx * 2.5 + u_degaussAge * 1.3)
      * cos(ddy * 2.0 + u_degaussAge * 0.9);
    float c = cos(hueAngle);
    float sn = sin(hueAngle);
    float r1 = src.r * (0.213 + 0.787 * c - 0.213 * sn)
             + src.g * (0.715 - 0.715 * c - 0.715 * sn)
             + src.b * (0.072 - 0.072 * c + 0.928 * sn);
    float g1 = src.r * (0.213 - 0.213 * c + 0.143 * sn)
             + src.g * (0.715 + 0.285 * c + 0.140 * sn)
             + src.b * (0.072 - 0.072 * c - 0.283 * sn);
    float b1 = src.r * (0.213 - 0.213 * c - 0.787 * sn)
             + src.g * (0.715 - 0.715 * c + 0.715 * sn)
             + src.b * (0.072 + 0.928 * c + 0.072 * sn);
    src = clamp(vec3(r1, g1, b1), 0.0, 1.0);
  }

  // Convert drive voltage to emitted light before physical screen effects.
  float contrastGain = exp2(u_contrast / 20.0);
  vec3 voltage = clamp((src - vec3(0.5)) * contrastGain + vec3(0.5 + u_brightness / 255.0), 0.0, 1.0);
  vec3 v = pow(voltage, vec3(max(0.01, u_gamma))) * max(0.0, u_exposure);

  // Mask multiply (mask cell selected by floor(px / phosphorScale) mod size),
  // compensated by per-channel mean transmission so neutral fields stay neutral.
  vec2 maskCoord = mod(floor(vec2(x, y) / u_phosphorScale), u_maskSize);
  vec3 m = texture(u_mask, (maskCoord + 0.5) / u_maskSize).rgb;
  v *= m * u_maskCompensation;

  // A raster line is a Gaussian electron spot, not a binary dark row. Higher
  // beam current and off-axis focus widen the spot and fill more of the gap.
  float emittedLuma = dot(v, vec3(0.2126, 0.7152, 0.0722));
  float radial = clamp(length(vec2((x - cx) / max(cx, 1.0), (y - cy) / max(cy, 1.0))), 0.0, 1.5);
  float beamSigma = mix(u_beamMinWidth, max(u_beamMinWidth, u_beamMaxWidth), sqrt(clamp(emittedLuma, 0.0, 1.0)))
    + u_cornerFocus * radial * radial;
  float linesPerPixel = u_visibleScanlines / u_res.y;
  float rasterPosition = (y + 0.5) * linesPerPixel;
  float beamProfile = (rasterBeam(rasterPosition - linesPerPixel / 3.0, beamSigma)
    + rasterBeam(rasterPosition, beamSigma)
    + rasterBeam(rasterPosition + linesPerPixel / 3.0, beamSigma)) / 3.0;
  if (u_includeScanline == 1) v *= mix(1.0, beamProfile, clamp(u_scanlineStrength, 0.0, 1.0));

  // Trinitron-style aperture grilles require one or two horizontal tungsten
  // stabilizing wires, depending on tube size.
  if (u_damperWires > 0 && u_damperWireStrength > 0.0) {
    float normalizedY = (y + 0.5) / u_res.y;
    float wireDistance = abs(normalizedY - 0.5);
    if (u_damperWires >= 2) wireDistance = min(abs(normalizedY - 1.0 / 3.0), abs(normalizedY - 2.0 / 3.0));
    float wire = 1.0 - smoothstep(0.35 / u_res.y, 1.35 / u_res.y, wireDistance);
    v *= 1.0 - wire * u_damperWireStrength;
  }

  // Degauss flash.
  if (u_isDegaussing == 1) {
    float flash = 1.0 + u_degaussT * 1.2 * abs(sin(u_degaussAge * 0.8));
    v *= flash;
  }

  // Flicker.
  if (u_flicker > 0.0) v *= u_flickerAmount;

  // Vignette.
  if (u_vignette > 0.0) {
    float ddx = x - cx;
    float ddy = y - cy;
    float dist = sqrt(ddx * ddx + ddy * ddy) / rNorm;
    float vFactor = max(0.0, 1.0 - u_vignette * dist * dist);
    v *= vFactor;
  }

  fragColor = vec4(max(v, vec3(0.0)), srcA);
}
`,/* @__PURE__ */ `u_input.u_mask.u_res.u_maskSize.u_maskCompensation.u_brightness.u_contrast.u_exposure.u_gamma.u_phosphorScale.u_visibleScanlines.u_scanlineStrength.u_includeScanline.u_beamMinWidth.u_beamMaxWidth.u_cornerFocus.u_misconvergence.u_curvature.u_overscan.u_vignette.u_damperWires.u_damperWireStrength.u_flicker.u_flickerAmount.u_isDegaussing.u_degaussAge.u_degaussT.u_degaussWobbleX.u_degaussWobbleY.u_degaussMiscBoost`.split(`.`)),n=to(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2 u_res;
uniform int u_radius;

void main() {
  vec3 acc = vec3(0.0);
  float wsum = 0.0;
  float invStep = 1.0 / u_res.x;
  float r = float(u_radius);
  float rPlus1 = r + 1.0;
  for (int kx = -16; kx <= 16; kx++) {
    if (kx < -u_radius || kx > u_radius) continue;
    float fkx = float(kx);
    float w = 1.0 - abs(fkx) / rPlus1;
    vec2 uv = clamp(v_uv + vec2(fkx * invStep, 0.0),
                    vec2(0.5 / u_res.x, 0.5 / u_res.y),
                    vec2(1.0 - 0.5 / u_res.x, 1.0 - 0.5 / u_res.y));
    acc += texture(u_input, uv).rgb * w;
    wsum += w;
  }
  vec4 center = texture(u_input, v_uv);
  fragColor = vec4(acc / wsum, center.a);
}
`,[`u_input`,`u_res`,`u_radius`]),r=to(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform float u_threshold;

void main() {
  vec4 c = texture(u_input, v_uv);
  vec3 bright = max(c.rgb * 255.0 - vec3(u_threshold), vec3(0.0));
  fragColor = vec4(bright / 255.0, c.a);
}
`,[`u_input`,`u_threshold`]),i=to(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2 u_res;
uniform vec2 u_dir;     // (1/W, 0) for H, (0, 1/H) for V
uniform int u_radius;

void main() {
  vec3 acc = vec3(0.0);
  float n = 0.0;
  for (int k = -32; k <= 32; k++) {
    if (k < -u_radius || k > u_radius) continue;
    vec2 uv = clamp(v_uv + u_dir * float(k),
                    vec2(0.5 / u_res.x, 0.5 / u_res.y),
                    vec2(1.0 - 0.5 / u_res.x, 1.0 - 0.5 / u_res.y));
    acc += texture(u_input, uv).rgb;
    n += 1.0;
  }
  fragColor = vec4(acc / n, 1.0);
}
`,[`u_input`,`u_res`,`u_dir`,`u_radius`]),a=to(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_main;
uniform sampler2D u_bloom;
uniform float u_strength;

void main() {
  vec4 m = texture(u_main, v_uv);
  vec3 b = texture(u_bloom, v_uv).rgb;
  fragColor = vec4(min(vec3(1.0), m.rgb + b * u_strength), m.a);
}
`,[`u_main`,`u_bloom`,`u_strength`]),o=to(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_current;
uniform sampler2D u_prev;
uniform vec2 u_res;
uniform float u_visibleScanlines;
uniform int u_field;

vec3 srgbToLinear(vec3 encoded) {
  vec3 low = encoded / 12.92;
  vec3 high = pow((encoded + 0.055) / 1.055, vec3(2.4));
  return mix(low, high, step(vec3(0.04045), encoded));
}

void main() {
  float y = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  float rasterLine = floor((y + 0.5) * u_visibleScanlines / u_res.y);
  vec4 current = texture(u_current, v_uv);
  if (int(mod(rasterLine, 2.0)) == u_field) {
    fragColor = current;
  } else {
    vec4 previous = texture(u_prev, v_uv);
    fragColor = vec4(srgbToLinear(previous.rgb), previous.a);
  }
}
`,[`u_current`,`u_prev`,`u_res`,`u_visibleScanlines`,`u_field`]),s=to(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_main;
uniform sampler2D u_prev;
uniform float u_keep;

vec3 srgbToLinear(vec3 encoded) {
  vec3 low = encoded / 12.92;
  vec3 high = pow((encoded + 0.055) / 1.055, vec3(2.4));
  return mix(low, high, step(vec3(0.04045), encoded));
}

void main() {
  vec4 m = texture(u_main, v_uv);
  vec4 p = texture(u_prev, v_uv);
  fragColor = vec4(max(m.rgb, srgbToLinear(p.rgb) * u_keep), m.a);
}
`,[`u_main`,`u_prev`,`u_keep`]),c=to(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform int u_paletteLevels;

vec3 linearToSrgb(vec3 linear) {
  vec3 low = linear * 12.92;
  vec3 high = 1.055 * pow(max(linear, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
  return mix(low, high, step(vec3(0.0031308), linear));
}

void main() {
  vec4 source = texture(u_input, v_uv);
  vec3 encoded = clamp(linearToSrgb(source.rgb), 0.0, 1.0);
  if (u_paletteLevels >= 2 && u_paletteLevels < 256) {
    float levels = float(u_paletteLevels - 1);
    encoded = floor(encoded * levels + 0.5) / levels;
  }
  fragColor = vec4(encoded, source.a);
}
`,[`u_input`,`u_paletteLevels`]),l=e.createVertexArray();if(!l)throw Error(`createVertexArray failed`);e.bindVertexArray(l);let u=e.createBuffer();return e.bindBuffer(e.ARRAY_BUFFER,u),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindVertexArray(null),no={main:t,beam:n,bright:r,blur:i,bloomComp:a,interlace:o,persist:s,output:c,vao:l}},io={},ao=(e,t,n,r,i=!1)=>{let a=io[t];if(a&&a.w===n&&a.h===r)return a;a&&(e.deleteTexture(a.tex),e.deleteFramebuffer(a.fbo));let o=e.createTexture(),s=e.createFramebuffer();if(!o||!s)throw Error(`createTexture/Framebuffer failed`);return e.bindTexture(e.TEXTURE_2D,o),i&&e.getExtension(`EXT_color_buffer_float`)?e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,n,r,0,e.RGBA,e.HALF_FLOAT,null):e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,n,r,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,s),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,o,0),a={tex:o,fbo:s,w:n,h:r},io[t]=a,a},oo=(e,t,n,r,i,a,o)=>{e.bindFramebuffer(e.FRAMEBUFFER,t?t.fbo:null),e.viewport(0,0,n,r),e.useProgram(i.prog),a(),e.bindVertexArray(o),e.drawArrays(e.TRIANGLE_STRIP,0,4),e.bindVertexArray(null)},so=(e,t)=>{let n=Ea();if(!n||!Sa)return null;let r=ro(n),i=t.width,a=t.height;Sa.width!==i&&(Sa.width=i),Sa.height!==a&&(Sa.height=a);let o=ao(n,`input`,i,a);n.bindTexture(n.TEXTURE_2D,o.tex),n.texImage2D(n.TEXTURE_2D,0,n.RGBA8,n.RGBA,n.UNSIGNED_BYTE,e);let s=ao(n,`mask`,t.maskW,t.maskH);n.bindTexture(n.TEXTURE_2D,s.tex);let c=new Uint8Array(t.maskW*t.maskH*4);for(let e=0;e<t.maskW*t.maskH;e++)c[e*4]=Math.round(t.mask[e*3]*255),c[e*4+1]=Math.round(t.mask[e*3+1]*255),c[e*4+2]=Math.round(t.mask[e*3+2]*255),c[e*4+3]=255;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.texImage2D(n.TEXTURE_2D,0,n.RGBA8,t.maskW,t.maskH,0,n.RGBA,n.UNSIGNED_BYTE,c),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!0);let l=!!(t.prevOutput&&t.prevOutput.length===i*a*4),u=ao(n,`prev`,i,a);l&&(n.bindTexture(n.TEXTURE_2D,u.tex),n.texImage2D(n.TEXTURE_2D,0,n.RGBA8,i,a,0,n.RGBA,n.UNSIGNED_BYTE,t.prevOutput));let d=ao(n,`A`,i,a,!0);oo(n,d,i,a,r.main,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,o.tex),n.uniform1i(r.main.uniforms.u_input,0),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,s.tex),n.uniform1i(r.main.uniforms.u_mask,1),n.uniform2f(r.main.uniforms.u_res,i,a),n.uniform2f(r.main.uniforms.u_maskSize,t.maskW,t.maskH),n.uniform3f(r.main.uniforms.u_maskCompensation,...t.maskCompensation),n.uniform1f(r.main.uniforms.u_brightness,t.brightness),n.uniform1f(r.main.uniforms.u_contrast,t.contrast),n.uniform1f(r.main.uniforms.u_exposure,t.exposure),n.uniform1f(r.main.uniforms.u_gamma,t.gamma),n.uniform1f(r.main.uniforms.u_phosphorScale,t.phosphorScale),n.uniform1f(r.main.uniforms.u_visibleScanlines,t.visibleScanlines),n.uniform1f(r.main.uniforms.u_scanlineStrength,t.scanlineStrength),n.uniform1i(r.main.uniforms.u_includeScanline,+!!t.includeScanline),n.uniform1f(r.main.uniforms.u_beamMinWidth,t.beamMinWidth),n.uniform1f(r.main.uniforms.u_beamMaxWidth,t.beamMaxWidth),n.uniform1f(r.main.uniforms.u_cornerFocus,t.cornerFocus),n.uniform1f(r.main.uniforms.u_misconvergence,t.misconvergence),n.uniform1f(r.main.uniforms.u_curvature,t.curvature),n.uniform1f(r.main.uniforms.u_overscan,t.overscan),n.uniform1f(r.main.uniforms.u_vignette,t.vignette),n.uniform1i(r.main.uniforms.u_damperWires,t.damperWires),n.uniform1f(r.main.uniforms.u_damperWireStrength,t.damperWireStrength),n.uniform1f(r.main.uniforms.u_flicker,t.flicker),n.uniform1f(r.main.uniforms.u_flickerAmount,co(t)),n.uniform1i(r.main.uniforms.u_isDegaussing,+!!t.isDegaussing),n.uniform1f(r.main.uniforms.u_degaussAge,t.degaussAge),n.uniform1f(r.main.uniforms.u_degaussT,t.degaussT),n.uniform1f(r.main.uniforms.u_degaussWobbleX,t.degaussWobbleX),n.uniform1f(r.main.uniforms.u_degaussWobbleY,t.degaussWobbleY);let e=t.isDegaussing?t.degaussT*t.degaussT*50:0;n.uniform1f(r.main.uniforms.u_degaussMiscBoost,e)},r.vao);let f=d;if(t.beamSpread>0){let e=ao(n,`B`,i,a,!0);oo(n,e,i,a,r.beam,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,f.tex),n.uniform1i(r.beam.uniforms.u_input,0),n.uniform2f(r.beam.uniforms.u_res,i,a),n.uniform1i(r.beam.uniforms.u_radius,Math.min(16,Math.round(t.beamSpread)))},r.vao),f=e}if(t.bloom){let e=ao(n,`bright`,i,a,!0);oo(n,e,i,a,r.bright,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,f.tex),n.uniform1i(r.bright.uniforms.u_input,0),n.uniform1f(r.bright.uniforms.u_threshold,t.bloomThreshold)},r.vao);let o=ao(n,`blurH`,i,a,!0);oo(n,o,i,a,r.blur,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,e.tex),n.uniform1i(r.blur.uniforms.u_input,0),n.uniform2f(r.blur.uniforms.u_res,i,a),n.uniform2f(r.blur.uniforms.u_dir,1/i,0),n.uniform1i(r.blur.uniforms.u_radius,Math.min(32,t.bloomRadius))},r.vao);let s=ao(n,`blurV`,i,a,!0);oo(n,s,i,a,r.blur,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,o.tex),n.uniform1i(r.blur.uniforms.u_input,0),n.uniform2f(r.blur.uniforms.u_res,i,a),n.uniform2f(r.blur.uniforms.u_dir,0,1/a),n.uniform1i(r.blur.uniforms.u_radius,Math.min(32,t.bloomRadius))},r.vao);let c=ao(n,`bloomed`,i,a,!0);oo(n,c,i,a,r.bloomComp,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,f.tex),n.uniform1i(r.bloomComp.uniforms.u_main,0),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,s.tex),n.uniform1i(r.bloomComp.uniforms.u_bloom,1),n.uniform1f(r.bloomComp.uniforms.u_strength,t.bloomStrength)},r.vao),f=c}if(t.interlace&&l){let e=ao(n,`interlaced`,i,a,!0);oo(n,e,i,a,r.interlace,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,f.tex),n.uniform1i(r.interlace.uniforms.u_current,0),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,u.tex),n.uniform1i(r.interlace.uniforms.u_prev,1),n.uniform2f(r.interlace.uniforms.u_res,i,a),n.uniform1f(r.interlace.uniforms.u_visibleScanlines,t.visibleScanlines),n.uniform1i(r.interlace.uniforms.u_field,t.interlaceField)},r.vao),f=e}if(t.persistence>0&&l){let e=ao(n,`persisted`,i,a,!0);oo(n,e,i,a,r.persist,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,f.tex),n.uniform1i(r.persist.uniforms.u_main,0),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,u.tex),n.uniform1i(r.persist.uniforms.u_prev,1),n.uniform1f(r.persist.uniforms.u_keep,t.persistence)},r.vao),f=e}oo(n,null,i,a,r.output,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,f.tex),n.uniform1i(r.output.uniforms.u_input,0),n.uniform1i(r.output.uniforms.u_paletteLevels,t.paletteLevels)},r.vao);let p=Ta(i,a);if(!p)return null;let m=p.getContext(`2d`);return m?(m.drawImage(Sa,0,0),p):null},co=e=>{if(e.flicker<=0)return 1;let t=e.frameIndex;return 1-e.flicker+e.flicker*(Math.sin(t*7.3+Math.cos(t*3.1))*.5+.5)},lo=e=>{if(!e)return 256;if(e.name!==s.name||e.options?.colors)return null;let t=e.options?.levels??256;return t<1||t>256?null:t},uo=`VERTICAL`,fo=`STAGGERED`,po=`LADDER`,mo=`TILED`,ho=`HEX_GAP`,go={[uo]:e=>[[[1,e,e,1],[e,1,e,1],[e,e,1,1]]],[fo]:e=>{let t=[1,e,e,1],n=[e,1,e,1],r=[e,e,1,1],i=[e,e,e,1];return[[t,i,n,i,r,i],[i,r,i,t,i,n]]},[po]:e=>{let t=[1,e,e,1],n=[e,1,e,1],r=[e,e,1,1];return[[t,n,r],[n,r,t],[r,t,n]]},[mo]:e=>{let t=[1,e,e,1],n=[e,1,e,1],r=[e,e,1,1],i=[e,e,e,1];return[[t,n,r,t,n,r],[t,n,r,i,i,i],[t,n,r,t,n,r],[i,i,i,t,n,r]]},[ho]:e=>{let t=[1,e,e,1],n=[e,1,e,1],r=[e,e,1,1],i=[e,e,e,1];return[[t,n,r,i],[r,i,t,n]]}},Q={tubeProfile:{type:R,options:[{name:`240p arcade / console`,value:on.ARCADE_240P},{name:`525/60 consumer TV`,value:on.CONSUMER_525},{name:`625/50 consumer TV`,value:on.CONSUMER_625},{name:`Aperture-grille monitor`,value:on.APERTURE_GRILLE},{name:`Broadcast monitor`,value:on.BROADCAST},{name:`Custom raster`,value:on.CUSTOM}],default:on.ARCADE_240P,desc:`Physical raster and phosphor-mask family used as the simulation baseline`},contrast:{type:G,range:[-40,40],step:.1,default:0,desc:`Video-drive gain around reference mid-gray; 20 units doubles the gain`},strength:{type:G,range:[0,1],step:.05,default:.45,desc:`Visibility of the phosphor mask after mean-light compensation`},brightness:{type:G,range:[-64,64],step:1,default:0,desc:`Black-level offset applied to tube drive voltage`},exposure:{type:G,range:[0,4],step:.05,default:1,desc:`Electron-beam current multiplier in linear light`},gamma:{type:G,range:[1.6,3],step:.05,default:2.4,desc:`CRT electro-optical power exponent; 2.4 matches the reference-display model`},phosphorScale:{type:G,range:[1,6],step:1,default:2,desc:`Phosphor triad cell size`},includeScanline:{type:I,default:!0,desc:`Enable horizontal scan lines`},visibleScanlines:{type:G,range:[120,1200],step:1,default:240,desc:`Active raster lines in Custom mode, independent of output resolution`,visibleWhen:e=>e.tubeProfile===on.CUSTOM},scanlineGap:{type:G,range:[1,12],step:1,default:3,desc:`Legacy pixel-row spacing retained for saved-chain compatibility`,visibleWhen:()=>!1},scanlineStrength:{type:G,range:[0,1],step:.05,default:.72,desc:`Depth of the dark gap between Gaussian raster beam centers`},beamMinWidth:{type:G,range:[.08,.7],step:.01,default:.18,desc:`Gaussian raster spot width at low beam current, in line-pitch units`},beamMaxWidth:{type:G,range:[.12,.9],step:.01,default:.42,desc:`Wider raster spot at high beam current from electron-beam blooming`},cornerFocus:{type:G,range:[0,.4],step:.01,default:.1,desc:`Additional beam widening toward the deflection extremes`},shadowMask:{type:R,options:[{name:`Aperture grille`,value:uo},{name:`Delta shadow mask`,value:fo},{name:`Inline dot mask`,value:po},{name:`Slot mask`,value:mo},{name:`Staggered slot mask`,value:ho}],default:ho,desc:`RGB phosphor arrangement pattern`,visibleWhen:e=>e.tubeProfile===on.CUSTOM},misconvergence:{type:G,range:[0,6],step:.25,default:.25,desc:`Residual RGB convergence error that grows toward screen edges`},beamSpread:{type:G,range:[0,8],step:1,default:0,desc:`Horizontal video-bandwidth softness after raster formation`},bloom:{type:I,default:!0,desc:`Enable bright-area glow`},bloomThreshold:{type:G,range:[0,255],step:1,default:190,desc:`Linear-light beam level where faceplate halo begins`},bloomRadius:{type:G,range:[1,20],step:1,default:4,desc:`Bloom glow radius`},bloomStrength:{type:G,range:[0,3],step:.05,default:.22,desc:`Faceplate halo intensity above the bloom threshold`},curvature:{type:G,range:[0,1],step:.01,default:.08,desc:`Glass and deflection barrel curvature`},overscan:{type:G,range:[0,.12],step:.005,default:.025,desc:`Picture cropped beyond the visible raster; broadcast reference maximum is 7%`},vignette:{type:G,range:[0,1],step:.01,default:.12,desc:`Edge light loss through curved faceplate glass`},damperWireStrength:{type:G,range:[0,1],step:.05,default:.2,desc:`Horizontal grille-stabilizing wires on aperture-grille profiles`,visibleWhen:e=>e.tubeProfile===on.APERTURE_GRILLE},interlace:{type:I,default:!1,desc:`Simulate interlaced scanning in Custom mode`,visibleWhen:e=>e.tubeProfile===on.CUSTOM},persistence:{type:G,label:`Phosphor Persistence Afterglow`,range:[0,1],step:.01,default:0,desc:`Phosphor afterglow persistence`},flicker:{type:G,range:[0,.15],step:.005,default:0,desc:`Frame-to-frame brightness flicker`},degauss:{type:re,label:`Degauss`,desc:`Trigger the tube's decaying magnetic degauss pulse`,action:(e,t)=>{e.triggerDegauss(t)}},animSpeed:{type:G,rate:!0,range:[1,60],step:1,default:30,desc:`Frame rate of the flicker on a still image`,visibleWhen:e=>e.flicker>0},animate:{type:re,label:`Animate`,toggle:!0,desc:`Keeps the flicker moving on a still image`,visibleWhen:e=>e.flicker>0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)}},blur:{type:I,default:!1,desc:`Apply a legacy final Gaussian blur after the physical display model`},palette:{type:J,default:s,desc:`Optional output palette quantization after display encoding`}},$={tubeProfile:Q.tubeProfile.default,strength:Q.strength.default,contrast:Q.contrast.default,brightness:Q.brightness.default,exposure:Q.exposure.default,gamma:Q.gamma.default,phosphorScale:Q.phosphorScale.default,includeScanline:Q.includeScanline.default,visibleScanlines:Q.visibleScanlines.default,scanlineGap:Q.scanlineGap.default,scanlineStrength:Q.scanlineStrength.default,beamMinWidth:Q.beamMinWidth.default,beamMaxWidth:Q.beamMaxWidth.default,cornerFocus:Q.cornerFocus.default,shadowMask:Q.shadowMask.default,misconvergence:Q.misconvergence.default,beamSpread:Q.beamSpread.default,bloom:Q.bloom.default,bloomThreshold:Q.bloomThreshold.default,bloomRadius:Q.bloomRadius.default,bloomStrength:Q.bloomStrength.default,curvature:Q.curvature.default,overscan:Q.overscan.default,vignette:Q.vignette.default,damperWireStrength:Q.damperWireStrength.default,interlace:Q.interlace.default,persistence:Q.persistence.default,flicker:Q.flicker.default,animSpeed:Q.animSpeed.default,blur:Q.blur.default,palette:Q.palette.default};var _o=V({history:{prevOutput:!0},name:`rgbStripe`,func:(e,t=$)=>{let{tubeProfile:n=$.tubeProfile,includeScanline:r=$.includeScanline,visibleScanlines:i=$.visibleScanlines,scanlineGap:a=$.scanlineGap,scanlineStrength:o=$.scanlineStrength,beamMinWidth:s=$.beamMinWidth,beamMaxWidth:c=$.beamMaxWidth,cornerFocus:l=$.cornerFocus,shadowMask:u=$.shadowMask,brightness:d=$.brightness,contrast:p=$.contrast,exposure:m=$.exposure,gamma:h=$.gamma,strength:g=$.strength,phosphorScale:_=$.phosphorScale,misconvergence:y=$.misconvergence,beamSpread:b=$.beamSpread,bloom:x=$.bloom,bloomThreshold:S=$.bloomThreshold,bloomRadius:C=$.bloomRadius,bloomStrength:w=$.bloomStrength,curvature:T=$.curvature,overscan:E=$.overscan,vignette:D=$.vignette,damperWireStrength:O=$.damperWireStrength,interlace:ee=$.interlace,persistence:k=$.persistence,flicker:A=$.flicker,blur:j=$.blur,palette:M=$.palette}=t,te=t._prevOutput??null,ne=Number(t._frameIndex??0),N=ne-Number(t._degaussFrame??-1/0),P=N>=0&&N<45,F=P?1-N/45:0,re=e.width,ie=e.height,ae=lo(M),I=ae!==null,oe=ae??256,se=dt(n),ce=n===on.CUSTOM?u:se.mask,le=(n===on.CUSTOM?ee:se.interlaced)&&t._isAnimating===!0,L=_t(s,$.beamMinWidth,se.beamMinSigma),ue=_t(c,$.beamMaxWidth,se.beamMaxSigma),R=_t(l,$.cornerFocus,se.cornerFocus),z=_t(T,$.curvature,se.curvature),de=_t(E,$.overscan,se.overscan),B=1-g,fe=go[ce](B),V=fe.length,H=fe[0].length,U=new Float32Array(V*H*3);for(let e=0;e<V;e+=1)for(let t=0;t<H;t+=1){let n=fe[e][t];U[(e*H+t)*3]=n[0],U[(e*H+t)*3+1]=n[1],U[(e*H+t)*3+2]=n[2]}let pe=[0,1,2].map(e=>{let t=0;for(let n=e;n<U.length;n+=3)t+=U[n];let n=t/(V*H);return Math.min(2.25,1/Math.max(.01,n))}),W=P?Math.sin(N*1.7)*F*30+Math.sin(N*4.1)*F*F*15:0,me=P?Math.cos(N*2.3)*F*20+Math.cos(N*5.7)*F*F*10:0,he=so(e,{width:re,height:ie,mask:U,maskW:H,maskH:V,maskCompensation:pe,brightness:d,contrast:p,exposure:m,gamma:h,phosphorScale:Math.max(1,Math.round(_)),visibleScanlines:we(n,i,ie),scanlineGap:Math.max(1,Math.round(a)),scanlineStrength:o,beamMinWidth:L,beamMaxWidth:ue,cornerFocus:R,includeScanline:r,misconvergence:y,curvature:z,overscan:de,vignette:D,damperWires:se.damperWires,damperWireStrength:O,interlace:le,interlaceField:le?ne%2:-1,flicker:A,frameIndex:ne,isDegaussing:P,degaussAge:N,degaussT:F,degaussWobbleX:W,degaussWobbleY:me,beamSpread:Math.round(b),bloom:x,bloomThreshold:S,bloomRadius:C,bloomStrength:w,persistence:k,paletteLevels:oe,prevOutput:te});if(!he)return e;let ge=he;if(!I){let e=f(ge,re,ie,M);e&&(ge=e)}if(j){let e=tr.func(ge,{...un,kernel:Te});e&&typeof e.getContext==`function`&&(ge=e)}return v(`rgbStripe`,`WebGL2`,`${n} mask=${ce}${I?``:`+palettePass`}${j?`+blur`:``}`),ge},optionTypes:Q,options:$,defaults:$,description:`Profiled CRT display model with voltage-to-light transfer, beam-current scanlines, phosphor masks, overscan, convergence, and faceplate bloom`,requiresGL:!0,temporal:!0});let vo=null;const yo=(e,t,n,r,i)=>{let a=Y();if(!a)return null;let{gl:o,canvas:s}=a,c=(e=>vo||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform float u_reversal;   // 0..1 tone at which the curve turns over
uniform float u_strength;   // 0..1 blend from identity to full reversal

float tt_solarizeCurve(float t, float rev, float strength) {
  float tc = clamp(t, 0.0, 1.0);
  float r = clamp(rev, 0.01, 0.99);
  float reflected = max(0.0, r - (tc - r) * (r / (1.0 - r)));
  float band = 0.5 * min(r, 1.0 - r);
  float w = smoothstep(r - band, r + band, tc);
  float folded = mix(tc, reflected, w);
  return clamp(tc + (folded - tc) * clamp(strength, 0.0, 1.0), 0.0, 1.0);
}

void main() {
  vec4 c = texture(u_source, v_uv);
  fragColor = vec4(
    tt_solarizeCurve(c.r, u_reversal, u_strength),
    tt_solarizeCurve(c.g, u_reversal, u_strength),
    tt_solarizeCurve(c.b, u_reversal, u_strength),
    c.a
  );
}
`,[`u_source`,`u_reversal`,`u_strength`])})(o),l=z(o);X(s,t,n);let u=L(o,`solarize:source`,t,n);return A(o,u,e),K(o,null,t,n,c.prog,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,u.tex),o.uniform1i(c.prog.uniforms.u_source,0),o.uniform1f(c.prog.uniforms.u_reversal,r),o.uniform1f(c.prog.uniforms.u_strength,i)},l),B(s,t,n)},bo={threshold:{type:G,range:[0,255],step:1,default:128,desc:`Reversal point — the tone at which the Sabattier curve turns over`},strength:{type:G,range:[0,1],step:.05,default:1,desc:`Reversal strength (0 = no change, 1 = full tone reversal)`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},xo={threshold:bo.threshold.default,strength:bo.strength.default,palette:{...bo.palette.default,options:{levels:256}}};var So=V({name:`Solarize`,func:(e,t=xo)=>{let n=U(t.threshold,xo.threshold,0,255,!0),r=U(t.strength,xo.strength,0,1),i=t.palette??xo.palette,a=e.width,o=e.height,s=yo(e,a,o,n/255,r);if(!s)return e;let c=Z(i),l=c?s:f(s,a,o,i);return v(`Solarize`,`WebGL2`,`reversal=${n} strength=${r}${c?``:`+palettePass`}`),l??e},options:xo,optionTypes:bo,defaults:xo,requiresGL:!0});let Co=null;const wo=(e,t,n,r)=>{let i=Y();if(!i)return null;let{gl:a,canvas:o}=i,s=(e=>Co||={prog:H(e,`#version 300 es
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
`,[`u_source`,`u_step`])})(a),c=z(a);X(o,t,n);let l=L(a,`posterize:source`,t,n);return A(a,l,e),K(a,null,t,n,s.prog,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.tex),a.uniform1i(s.prog.uniforms.u_source,0),a.uniform1f(s.prog.uniforms.u_step,255/(r-1))},c),B(o,t,n)},To={levels:{type:G,range:[2,32],step:1,default:4,desc:`Number of distinct color levels per channel`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},Eo={levels:To.levels.default,palette:{...To.palette.default,options:{levels:256}}};var es=V({name:`Posterize`,func:(e,t=Eo)=>{let{levels:n,palette:r}=t,i=e.width,a=e.height,o=wo(e,i,a,n);if(!o)return e;let s=Z(r),c=s?o:f(o,i,a,r);return v(`Posterize`,`WebGL2`,`levels=${n}${s?``:`+palettePass`}`),c??e},options:Eo,optionTypes:To,defaults:Eo,requiresGL:!0,colorOperation:e=>Z(e.palette)?{kind:`posterize`,levels:Number(e.levels??Eo.levels)}:void 0});const ts=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
${cr}
void main() {
  vec4 c = texture(u_source, v_uv);
  fragColor = vec4(oc_srgbToLinear(c.rgb), c.a);
}
`,ns=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_blurred;
uniform float u_strength;     // 0..1 opacity of the screen blend
uniform float u_contrast;     // 0..1 post-contrast lift
uniform float u_saturation;   // 0..2 saturation multiplier
${cr}
void main() {
  vec4 s = texture(u_source, v_uv);
  vec3 sLin = oc_srgbToLinear(s.rgb);
  vec3 bLin = texture(u_blurred, v_uv).rgb;
  vec3 screenLin = vec3(1.0) - (vec3(1.0) - sLin) * (vec3(1.0) - bLin);
  vec3 mixedLin = mix(sLin, screenLin, u_strength);
  vec3 mixed = oc_linearToSrgb(mixedLin);
  // Contrast around 0.5 mid (u_contrast ∈ [0,1] scales a soft S curve).
  mixed = mix(mixed, (mixed - vec3(0.5)) * (1.0 + u_contrast) + vec3(0.5), 1.0);
  // Saturation around luma.
  float lum = 0.2126 * mixed.r + 0.7152 * mixed.g + 0.0722 * mixed.b;
  mixed = mix(vec3(lum), mixed, u_saturation);
  fragColor = vec4(clamp(mixed, 0.0, 1.0), s.a);
}
`;let rs=null;const is=(e,t,n,r,i,a,s)=>{let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>rs||={linearize:H(e,ts,[`u_source`]),composite:H(e,ns,[`u_source`,`u_blurred`,`u_strength`,`u_contrast`,`u_saturation`])})(l),f=z(l);X(u,t,n);let p=L(l,`orton:source`,t,n);A(l,p,e);let m=e=>sn(l,e,t,n)??L(l,e,t,n),h=m(`orton:linSource`);K(l,h,t,n,d.linearize,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.linearize.uniforms.u_source,0)},f);let g=m(`orton:blur`);return o(l,f,h,m(`orton:tempH`),g,t,n,r),K(l,null,t,n,d.composite,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.composite.uniforms.u_source,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,g.tex),l.uniform1i(d.composite.uniforms.u_blurred,1),l.uniform1f(d.composite.uniforms.u_strength,i),l.uniform1f(d.composite.uniforms.u_contrast,a),l.uniform1f(d.composite.uniforms.u_saturation,s)},f),B(u,t,n)},as={radius:{type:G,range:[1,40],step:1,default:12,desc:`Gaussian blur sigma for the glow copy`},strength:{type:G,range:[0,1],step:.05,default:.7,desc:`Opacity of the dreamy screen-blended glow`},contrast:{type:G,range:[0,1],step:.05,default:.2,desc:`Midtone contrast lift after the screen blend washes things out`},saturation:{type:G,range:[0,2],step:.05,default:1.2,desc:`Saturation multiplier — Orton looks lean a little warmer/richer`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},os={radius:as.radius.default,strength:as.strength.default,contrast:as.contrast.default,saturation:as.saturation.default,palette:{...as.palette.default,options:{levels:256}}};var ss=V({name:`Orton`,func:(e,t=os)=>{let{radius:n,strength:r,contrast:i,saturation:a,palette:o}=t,s=e.width,c=e.height,l=is(e,s,c,n,r,i,a);if(!l)return e;let u=Z(o),d=u?l:f(l,s,c,o);return v(`Orton`,`WebGL2`,`radius=${n} strength=${r}${u?``:`+palettePass`}`),d??e},optionTypes:as,options:os,defaults:os,description:`Dreamy diffusion glow — screen-blends a gaussian-blurred copy over the source for a soft, painterly photo look`,requiresGL:!0});let cs=null;const ls={WAVEFORM:0,TRACE:1,PARADE:2},us=(e,t,n,r)=>{let i=Y();if(!i)return null;let{gl:a,canvas:o}=i,s=(e=>cs||={density:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform int u_display;
uniform float u_beamWidth;
uniform float u_intensity;
uniform float u_noiseFloor;
uniform float u_frameSeed;

float hash(vec2 p, float seed) {
  return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453);
}

vec3 sourcePixel(float x, float yJs) {
  vec2 uv = vec2((x + 0.5) / u_res.x, 1.0 - (yJs + 0.5) / u_res.y);
  return texture(u_source, clamp(uv, vec2(0.0), vec2(1.0))).rgb;
}

float signalLevel(vec3 colour, int channel) {
  if (channel == 0) return colour.r;
  if (channel == 1) return colour.g;
  if (channel == 2) return colour.b;
  return dot(colour, vec3(0.2126, 0.7152, 0.0722));
}

float beam(float distancePx) {
  float sigma = max(0.25, u_beamWidth * 0.5);
  float normalized = distancePx / sigma;
  return exp(-0.5 * normalized * normalized);
}

void main() {
  float x = floor(v_uv.x * u_res.x);
  float yJs = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  int sampleCount = min(512, max(1, int(u_res.y)));
  float density = 0.0;

  if (u_display == 1) {
    float mean = 0.0;
    for (int sampleIndex = 0; sampleIndex < 512; sampleIndex++) {
      if (sampleIndex >= sampleCount) break;
      float sourceY = (float(sampleIndex) + 0.5) * u_res.y / float(sampleCount) - 0.5;
      mean += signalLevel(sourcePixel(x, sourceY), -1);
    }
    mean /= float(sampleCount);
    float target = (1.0 - mean) * (u_res.y - 1.0);
    density = beam(yJs - target) * 4.0;
  } else {
    float sourceX = x;
    int channel = -1;
    if (u_display == 2) {
      float segmentPosition = x * 3.0 / max(1.0, u_res.x);
      channel = min(2, int(floor(segmentPosition)));
      sourceX = fract(segmentPosition) * u_res.x;
    }
    float sampleWeight = 96.0 / float(sampleCount);
    for (int sampleIndex = 0; sampleIndex < 512; sampleIndex++) {
      if (sampleIndex >= sampleCount) break;
      float sourceY = (float(sampleIndex) + 0.5) * u_res.y / float(sampleCount) - 0.5;
      float level = signalLevel(sourcePixel(sourceX, sourceY), channel);
      float target = (1.0 - level) * (u_res.y - 1.0);
      density += beam(yJs - target) * sampleWeight;
    }
  }

  float exposure = 1.0 - exp(-density * max(0.0, u_intensity));
  exposure += hash(vec2(x, yJs), u_frameSeed) * max(0.0, u_noiseFloor);
  fragColor = vec4(clamp(exposure, 0.0, 1.0), 0.0, 0.0, 1.0);
}
`,[`u_source`,`u_res`,`u_display`,`u_beamWidth`,`u_intensity`,`u_noiseFloor`,`u_frameSeed`]),blurH:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_density;
uniform vec2 u_res;
uniform int u_radius;

void main() {
  float x = floor(v_uv.x * u_res.x);
  float yJs = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  float sum = 0.0;
  float count = 0.0;
  for (int offset = -10; offset <= 10; offset++) {
    if (offset < -u_radius || offset > u_radius) continue;
    float sx = clamp(x + float(offset), 0.0, u_res.x - 1.0);
    vec2 uv = vec2((sx + 0.5) / u_res.x, 1.0 - (yJs + 0.5) / u_res.y);
    sum += texture(u_density, uv).r;
    count += 1.0;
  }
  fragColor = vec4(sum / max(1.0, count), 0.0, 0.0, 1.0);
}
`,[`u_density`,`u_res`,`u_radius`]),final:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_density;
uniform sampler2D u_blurH;
uniform sampler2D u_prevOutput;
uniform int u_hasPrev;
uniform vec2 u_res;
uniform int u_radius;
uniform float u_bloomStrength;
uniform vec3 u_phosphor;
uniform int u_graticule;
uniform int u_graticuleDivs;
uniform float u_persistence;

vec2 jsUV(float x, float yJs) {
  return vec2((x + 0.5) / u_res.x, 1.0 - (yJs + 0.5) / u_res.y);
}

void main() {
  float x = floor(v_uv.x * u_res.x);
  float yJs = u_res.y - 1.0 - floor(v_uv.y * u_res.y);
  vec2 uv = jsUV(x, yJs);
  float raw = texture(u_density, uv).r;
  float sum = 0.0;
  float count = 0.0;
  for (int offset = -10; offset <= 10; offset++) {
    if (offset < -u_radius || offset > u_radius) continue;
    float sy = clamp(yJs + float(offset), 0.0, u_res.y - 1.0);
    sum += texture(u_blurH, jsUV(x, sy)).r;
    count += 1.0;
  }
  float halo = sum / max(1.0, count);
  float value = clamp(raw + (u_radius > 0 ? halo * u_bloomStrength : 0.0), 0.0, 1.0);
  vec3 background = vec3(2.0, 3.0, 2.0) / 255.0;
  vec3 rgb = mix(background, u_phosphor / 255.0, value);

  if (u_graticule == 1) {
    float cellW = u_res.x / float(u_graticuleDivs);
    float cellH = u_res.y / float(u_graticuleDivs);
    bool major = mod(x, cellW) < 1.0 || mod(yJs, cellH) < 1.0
      || x >= u_res.x - 1.0 || yJs >= u_res.y - 1.0;
    bool centre = abs(x - u_res.x * 0.5) < 1.0 || abs(yJs - u_res.y * 0.5) < 1.0;
    if (major || centre) rgb = min(vec3(1.0), rgb + u_phosphor / 255.0 * (centre ? 0.10 : 0.065));
  }

  if (u_hasPrev == 1 && u_persistence > 0.0) {
    vec3 last = texture(u_prevOutput, uv).rgb;
    // The history is 8-bit: without the loss of a level, rounding stops the fade part way.
    vec3 decayed = u_persistence < 1.0 ? min(last * u_persistence, last - 1.0 / 255.0) : last;
    rgb = max(rgb, decayed);
  }
  fragColor = vec4(rgb, 1.0);
}
`,[`u_density`,`u_blurH`,`u_prevOutput`,`u_hasPrev`,`u_res`,`u_radius`,`u_bloomStrength`,`u_phosphor`,`u_graticule`,`u_graticuleDivs`,`u_persistence`])})(a),c=z(a),l=Math.min(10,Math.max(0,Math.round(r.bloom)));X(o,t,n);let u=L(a,`oscilloscope:source`,t,n),d=L(a,`oscilloscope:density`,t,n),f=L(a,`oscilloscope:hblur`,t,n);A(a,u,e),K(a,d,t,n,s.density,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,u.tex),a.uniform1i(s.density.uniforms.u_source,0),a.uniform2f(s.density.uniforms.u_res,t,n),a.uniform1i(s.density.uniforms.u_display,ls[r.display]??0),a.uniform1f(s.density.uniforms.u_beamWidth,Math.max(.5,r.beamWidth)),a.uniform1f(s.density.uniforms.u_intensity,Math.max(0,r.intensity)),a.uniform1f(s.density.uniforms.u_noiseFloor,Math.max(0,r.noiseFloor)),a.uniform1f(s.density.uniforms.u_frameSeed,r.frameIndex%256*3571+41)},c),K(a,f,t,n,s.blurH,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,d.tex),a.uniform1i(s.blurH.uniforms.u_density,0),a.uniform2f(s.blurH.uniforms.u_res,t,n),a.uniform1i(s.blurH.uniforms.u_radius,l)},c);let p=null;return r.prevOutput&&r.persistence>0&&r.prevOutput.length===t*n*4&&(p=L(a,`oscilloscope:prev`,t,n).tex,a.bindTexture(a.TEXTURE_2D,p),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!0),a.texSubImage2D(a.TEXTURE_2D,0,0,0,t,n,a.RGBA,a.UNSIGNED_BYTE,r.prevOutput)),K(a,null,t,n,s.final,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,d.tex),a.uniform1i(s.final.uniforms.u_density,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,f.tex),a.uniform1i(s.final.uniforms.u_blurH,1),p?(a.activeTexture(a.TEXTURE2),a.bindTexture(a.TEXTURE_2D,p),a.uniform1i(s.final.uniforms.u_prevOutput,2),a.uniform1i(s.final.uniforms.u_hasPrev,1)):a.uniform1i(s.final.uniforms.u_hasPrev,0),a.uniform2f(s.final.uniforms.u_res,t,n),a.uniform1i(s.final.uniforms.u_radius,l),a.uniform1f(s.final.uniforms.u_bloomStrength,Math.max(0,r.bloomStrength)),a.uniform3f(s.final.uniforms.u_phosphor,...r.phosphorColor),a.uniform1i(s.final.uniforms.u_graticule,+!!r.graticule),a.uniform1i(s.final.uniforms.u_graticuleDivs,Math.max(2,Math.round(r.graticuleDivs))),a.uniform1f(s.final.uniforms.u_persistence,Math.max(0,Math.min(1,r.persistence)))},c),B(o,t,n)},ds={WAVEFORM:`WAVEFORM`,TRACE:`TRACE`,PARADE:`PARADE`},fs=`GREEN`,ps=`BLUE`,ms=`AMBER`,hs=`WHITE`,gs={[fs]:[32,255,32],[ps]:[64,128,255],[ms]:[255,176,32],[hs]:[210,225,255]},_s={display:{type:R,options:[{name:`Luma waveform`,value:ds.WAVEFORM},{name:`Column trace`,value:ds.TRACE},{name:`RGB parade`,value:ds.PARADE}],default:ds.WAVEFORM,desc:`Signal representation: per-pixel luma density, one mean-luma trace, or separated RGB component levels`},phosphor:{type:R,options:[{name:`P1/P31 Green`,value:fs},{name:`P11 Blue`,value:ps},{name:`P12 Amber`,value:ms},{name:`P4 White`,value:hs}],default:fs,desc:`CRT phosphor emission colour used for the waveform trace`},beamWidth:{type:G,range:[.5,6],step:.1,default:1.5,desc:`Gaussian electron-beam width in display pixels`},intensity:{type:G,range:[.25,4],step:.05,default:1.35,desc:`Trace exposure gain before phosphor saturation`},bloom:{type:G,range:[0,10],step:1,default:3,desc:`Radius of the optical phosphor halo in pixels`},bloomStrength:{type:G,range:[0,3],step:.05,default:.65,desc:`Brightness of the defocused phosphor halo`},persistence:{type:G,range:[0,1],step:.01,default:.5,desc:`Fraction of the preceding phosphor image retained as afterglow`},graticule:{type:I,default:!0,desc:`Overlay an amplitude/time measurement graticule`},graticuleDivs:{type:G,range:[4,16],step:1,default:10,desc:`Number of major horizontal and vertical graticule divisions`},noiseFloor:{type:G,range:[0,.1],step:.005,default:.008,desc:`Low-level display-electronics noise added behind the trace`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:15,desc:`Refresh rate used by the play control`},animate:{type:re,label:`Animate`,toggle:!0,desc:`Start or stop temporal phosphor persistence`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)}},palette:{type:J,default:s,desc:`Optional output palette applied after the instrument display is rendered`}},vs={display:_s.display.default,phosphor:_s.phosphor.default,beamWidth:_s.beamWidth.default,intensity:_s.intensity.default,bloom:_s.bloom.default,bloomStrength:_s.bloomStrength.default,persistence:_s.persistence.default,graticule:_s.graticule.default,graticuleDivs:_s.graticuleDivs.default,noiseFloor:_s.noiseFloor.default,animSpeed:_s.animSpeed.default,palette:{..._s.palette.default,options:{levels:256}}},ys=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},bs=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},xs=(e,t,n)=>n>=0?e[t+n]/255:(e[t]*.2126+e[t+1]*.7152+e[t+2]*.0722)/255,Ss=(e,t,n,r,i,a,o)=>{let s=xn(i,n),c=Math.max(1,Math.ceil(a*2)),l=Math.max(0,Math.floor(s)-c),u=Math.min(n-1,Math.ceil(s)+c);for(let n=l;n<=u;n+=1)e[n*t+r]+=ft(n-s,a)*o},Cs=(e,t,n,r,i)=>{let a=new Float32Array(t*n),o=Math.min(512,Math.max(1,n));if(r===ds.TRACE){for(let r=0;r<t;r+=1){let s=0;for(let i=0;i<o;i+=1){let a=Math.min(n-1,Math.max(0,Math.floor((i+.5)*n/o)));s+=xs(e,(a*t+r)*4,-1)}Ss(a,t,n,r,s/o,i,4)}return a}let s=r===ds.PARADE;for(let r=0;r<t;r+=1){let c=r,l=-1;if(s){let e=Math.min(2,Math.floor(r*3/Math.max(1,t))),n=r*3/Math.max(1,t)-e;c=Math.min(t-1,Math.max(0,Math.floor(n*t))),l=e}let u=96/o;for(let s=0;s<o;s+=1){let d=Math.min(n-1,Math.max(0,Math.floor((s+.5)*n/o)));Ss(a,t,n,r,xs(e,(d*t+c)*4,l),i,u)}}return a},ws=(e,t,n,r)=>{if(r<=0)return e;let i=new Float32Array(e.length),a=new Float32Array(e.length);for(let a=0;a<n;a+=1)for(let n=0;n<t;n+=1){let o=0,s=0;for(let i=-r;i<=r;i+=1)o+=e[a*t+Math.max(0,Math.min(t-1,n+i))],s+=1;i[a*t+n]=o/s}for(let e=0;e<n;e+=1)for(let o=0;o<t;o+=1){let s=0,c=0;for(let a=-r;a<=r;a+=1)s+=i[Math.max(0,Math.min(n-1,e+a))*t+o],c+=1;a[e*t+o]=s/c}return a};var Ts=V({history:{prevOutput:!0},name:`Oscilloscope`,func:(e,t=vs)=>{let n=String(t.display??vs.display),r=n===ds.TRACE||n===ds.PARADE?n:ds.WAVEFORM,i=String(t.phosphor??vs.phosphor),o=i in gs?i:vs.phosphor,s=bs(t.beamWidth,vs.beamWidth,.5,6),c=bs(t.intensity,vs.intensity,.25,4),u=bs(t.bloom,vs.bloom,0,10),d=bs(t.bloomStrength,vs.bloomStrength,0,3),p=bs(t.persistence,vs.persistence,0,1),m=!!(t.graticule??vs.graticule),h=bs(t.graticuleDivs,vs.graticuleDivs,4,16),g=bs(t.noiseFloor,vs.noiseFloor,0,.1),_=t.palette??vs.palette,y=t._prevOutput??null,b=bs(t._frameIndex,0,0,2**53-1),x=e.width,S=e.height,C=gs[o]??gs[fs],w=_.name,T=Number(_.options?.levels??256),E=w===`nearest`&&Number.isFinite(T)&&T>=256;if(q()&&t._webglAcceleration!==!1){let t=us(e,x,S,{display:r,phosphorColor:[...C],beamWidth:s,intensity:c,bloom:u,bloomStrength:d,persistence:p,graticule:m,graticuleDivs:h,noiseFloor:g,frameIndex:b,prevOutput:y});if(t){let e=E?t:f(t,x,S,_);if(e)return v(`Oscilloscope`,`WebGL2`,`${r} ${o} persistence=${p}${E?``:`+palettePass`}`),e}}let D=l(e,!1),O=e.getContext(`2d`),ee=D.getContext(`2d`);if(!O||!ee)return e;let k=O.getImageData(0,0,x,S).data,A=Cs(k,x,S,r,Math.max(.5,s)),j=new Float32Array(A.length),M=ys(b*3571+41);for(let e=0;e<A.length;e+=1)j[e]=Math.min(1,1-Math.exp(-A[e]*Math.max(0,c))+M()*Math.max(0,g));let te=Math.min(10,Math.max(0,Math.round(u))),ne=ws(j,x,S,te),N=new Uint8ClampedArray(k.length),P=[2,3,2];for(let e=0;e<S;e+=1)for(let t=0;t<x;t+=1){let n=e*x+t,r=n*4,i=Math.min(1,j[n]+(te>0?ne[n]*d:0));a(N,r,P[0]+i*(C[0]-P[0]),P[1]+i*(C[1]-P[1]),P[2]+i*(C[2]-P[2]),255)}if(m){let e=Math.max(2,Math.round(h)),t=x/e,n=S/e;for(let e=0;e<S;e+=1)for(let r=0;r<x;r+=1){let i=r%t<1||e%n<1||r===x-1||e===S-1,a=Math.abs(r-x/2)<1||Math.abs(e-S/2)<1;if(!i&&!a)continue;let o=(e*x+r)*4,s=a?.1:.065;N[o]=Math.min(255,N[o]+C[0]*s),N[o+1]=Math.min(255,N[o+1]+C[1]*s),N[o+2]=Math.min(255,N[o+2]+C[2]*s)}}if(p>0&&y?.length===N.length){let e=Math.max(0,Math.min(1,p));for(let t=0;t<N.length;t+=4)N[t]=Math.max(N[t],y[t]*e),N[t+1]=Math.max(N[t+1],y[t+1]*e),N[t+2]=Math.max(N[t+2],y[t+2]*e)}return ee.putImageData(new ImageData(N,x,S),0,0),E?D:f(D,x,S,_)??D},options:vs,optionTypes:_s,defaults:vs,description:`Image-derived luma waveform, column trace, or RGB parade rendered as a persistent phosphor instrument display`,temporal:!0});const Es={gain:{type:G,range:[1,8],step:.1,default:4,desc:`Visible-luminance exposure multiplier before phosphor display`},grain:{type:G,range:[0,1],step:.01,default:.3,desc:`Equivalent-background and signal-dependent shot noise`},bloomRadius:{type:G,range:[0,8],step:1,default:3,desc:`Phosphor glow radius around bright areas`},bloomStrength:{type:G,range:[0,2],step:.05,default:.6,desc:`Phosphor bloom intensity`},vignette:{type:G,range:[0,1],step:.01,default:.7,desc:`Circular optical edge darkening`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:15,desc:`Noise refresh rate in frames per second`},animate:{type:re,label:`Animate`,toggle:!0,desc:`Start or stop the changing intensifier noise pattern`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)}},palette:{type:J,default:s,desc:`Optional final palette mapping after the green phosphor response`}},ec={gain:Es.gain.default,grain:Es.grain.default,bloomRadius:Es.bloomRadius.default,bloomStrength:Es.bloomStrength.default,vignette:Es.vignette.default,animSpeed:Es.animSpeed.default,palette:{...Es.palette.default,options:{levels:256}}};let tc=null;const nc=(e,t,n,r)=>{if(t.w===n&&t.h===r&&t.fboA)return;let i=(t,n)=>{t&&e.deleteTexture(t),n&&e.deleteFramebuffer(n)};i(t.texA,t.fboA),i(t.texB,t.fboB),i(t.texC,t.fboC);let a=()=>{let t=e.createTexture(),i=e.createFramebuffer();return!t||!i?null:(e.bindTexture(e.TEXTURE_2D,t),e.texImage2D(e.TEXTURE_2D,0,e.RG8,n,r,0,e.RG,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,i),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0),[t,i])},o=a(),s=a(),c=a();t.texA=o?.[0]??null,t.fboA=o?.[1]??null,t.texB=s?.[0]??null,t.fboB=s?.[1]??null,t.texC=c?.[0]??null,t.fboC=c?.[1]??null,t.w=n,t.h=r},rc=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},ic=(e,t,n,r,i,a,o)=>{e.bindFramebuffer(e.FRAMEBUFFER,t),e.viewport(0,0,n,r),e.useProgram(i.prog),a(),e.bindVertexArray(o),e.drawArrays(e.TRIANGLE_STRIP,0,4)};var ac=V({name:`Night vision`,func:(e,t=ec)=>{let n={...ec,...t},r={...n,gain:U(n.gain,ec.gain,1,8),grain:U(n.grain,ec.grain,0,1),bloomRadius:U(n.bloomRadius,ec.bloomRadius,0,8,!0),bloomStrength:U(n.bloomStrength,ec.bloomStrength,0,2),vignette:U(n.vignette,ec.vignette,0,1),animSpeed:U(n.animSpeed,ec.animSpeed,1,30,!0),palette:ge(n.palette,ec.palette)},{gain:i,grain:o,bloomRadius:s,bloomStrength:c,vignette:d,palette:p}=r,h=r._frameIndex||0,g=e.width,_=e.height;if(q()&&r._webglAcceleration!==!1){let t=Y();if(t){let{gl:n,canvas:r}=t,a=(e=>tc||={amp:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform float u_gain;

void main() {
  vec4 c = texture(u_source, v_uv);
  float lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  float amplified = c.a > 0.0 ? clamp(1.0 - exp(-lum * u_gain), 0.0, 1.0) : 0.0;
  // R remains straight intensity for the source pixel; G carries coverage so
  // only the energy scattered into neighbouring pixels is alpha weighted.
  fragColor = vec4(amplified, c.a, 0.0, 1.0);
}
`,[`u_source`,`u_gain`]),blur:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;   // previous pass (amplified or horizontally blurred)
uniform vec2  u_res;
uniform int   u_radius;
uniform vec2  u_axis;        // (1,0) horizontal, (0,1) vertical
uniform float u_threshold;   // bloom threshold (0 = pass through, else subtract)

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float sum = 0.0;
  float count = 0.0;
  for (int k = -8; k <= 8; k++) {
    if (k < -u_radius || k > u_radius) continue;
    float nx = clamp(x + float(k) * u_axis.x, 0.0, u_res.x - 1.0);
    float ny = clamp(y + float(k) * u_axis.y, 0.0, u_res.y - 1.0);
    vec2 uv = vec2((nx + 0.5) / u_res.x, 1.0 - (ny + 0.5) / u_res.y);
    vec2 inputValue = texture(u_input, uv).rg;
    float v = inputValue.r;
    if (u_threshold > 0.0) v = max(0.0, v - u_threshold) * inputValue.g;
    sum += v;
    count += 1.0;
  }
  fragColor = vec4(sum / count, 1.0, 0.0, 1.0);
}
`,[`u_input`,`u_res`,`u_radius`,`u_axis`,`u_threshold`]),comp:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_lum;      // amplified luminance
uniform sampler2D u_bloom;    // separable-blurred bright regions
uniform sampler2D u_source;   // original alpha
uniform vec2  u_res;
uniform float u_bloomStrength;
uniform float u_grain;
uniform float u_vignette;
uniform float u_seed;

float hash(vec2 p, float s) {
  p = fract(p * vec2(443.897, 441.423) + s);
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 uv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  float L = texture(u_lum, uv).r;
  float B = texture(u_bloom, uv).r;
  float intensity = clamp(L + B * u_bloomStrength, 0.0, 1.0);

  if (u_grain > 0.0) {
    float noiseAmplitude = u_grain * (0.018 + 0.19 * sqrt(max(intensity, 0.0)));
    float zeroMeanNoise = hash(vec2(x, y), u_seed) +
      hash(vec2(x + 37.0, y + 71.0), u_seed + 19.0) - 1.0;
    intensity += zeroMeanNoise * noiseAmplitude;
  }

  if (u_vignette > 0.0) {
    float cx = u_res.x * 0.5;
    float cy = u_res.y * 0.5;
    float maxR = min(cx, cy);
    float dx = (x - cx) / maxR;
    float dy = (y - cy) / maxR;
    float dist = sqrt(dx * dx + dy * dy);
    float edge = 1.0 - u_vignette * 0.3;
    if (dist > edge) {
      float fade = 1.0 - clamp((dist - edge) / (1.0 - edge + 0.001), 0.0, 1.0);
      intensity *= fade * fade;
    }
    if (dist > 1.0) intensity = 0.0;
  }

  intensity = clamp(intensity, 0.0, 1.0);
  vec3 rgb = vec3(20.0, 255.0, 20.0) * intensity / 255.0;
  fragColor = vec4(rgb, texture(u_source, uv).a);
}
`,[`u_lum`,`u_bloom`,`u_source`,`u_res`,`u_bloomStrength`,`u_grain`,`u_vignette`,`u_seed`]),fboA:null,texA:null,fboB:null,texB:null,fboC:null,texC:null,w:0,h:0})(n),l=z(n);if(X(r,g,_),nc(n,a,g,_),a.fboA&&a.fboB&&a.fboC&&a.texA&&a.texB&&a.texC){let t=L(n,`nightVision:source`,g,_);A(n,t,e),ic(n,a.fboA,g,_,a.amp,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,t.tex),n.uniform1i(a.amp.uniforms.u_source,0),n.uniform1f(a.amp.uniforms.u_gain,i)},l);let u=Math.max(0,Math.min(8,Math.round(s)));u>0&&c>0?(ic(n,a.fboB,g,_,a.blur,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,a.texA),n.uniform1i(a.blur.uniforms.u_input,0),n.uniform2f(a.blur.uniforms.u_res,g,_),n.uniform1i(a.blur.uniforms.u_radius,u),n.uniform2f(a.blur.uniforms.u_axis,1,0),n.uniform1f(a.blur.uniforms.u_threshold,.6)},l),ic(n,a.fboC,g,_,a.blur,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,a.texB),n.uniform1i(a.blur.uniforms.u_input,0),n.uniform2f(a.blur.uniforms.u_res,g,_),n.uniform1i(a.blur.uniforms.u_radius,u),n.uniform2f(a.blur.uniforms.u_axis,0,1),n.uniform1f(a.blur.uniforms.u_threshold,0)},l)):(n.bindFramebuffer(n.FRAMEBUFFER,a.fboC),n.viewport(0,0,g,_),n.clearColor(0,0,0,1),n.clear(n.COLOR_BUFFER_BIT)),ic(n,null,g,_,a.comp,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,a.texA),n.uniform1i(a.comp.uniforms.u_lum,0),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,a.texC),n.uniform1i(a.comp.uniforms.u_bloom,1),n.activeTexture(n.TEXTURE2),n.bindTexture(n.TEXTURE_2D,t.tex),n.uniform1i(a.comp.uniforms.u_source,2),n.uniform2f(a.comp.uniforms.u_res,g,_),n.uniform1f(a.comp.uniforms.u_bloomStrength,c),n.uniform1f(a.comp.uniforms.u_grain,o),n.uniform1f(a.comp.uniforms.u_vignette,d),n.uniform1f(a.comp.uniforms.u_seed,(h*7919+31337)%1e6*.001)},l);let m=B(r,g,_);if(m){let e=Z(p),t=e?m:f(m,g,_,p);if(t)return v(`Night vision`,`WebGL2`,`gain=${i} bloom=${s}${e?``:`+palettePass`}`),t}}}}O(`Night vision`,!1,`fallback JS`);let y=l(e,!1),b=e.getContext(`2d`),x=y.getContext(`2d`);if(!b||!x)return e;let S=b.getImageData(0,0,g,_).data,C=S.length,w=rc(h*7919+31337),T=new Float32Array(g*_);for(let e=0;e<_;e++)for(let t=0;t<g;t++){let n=W(t,e,g),r=(S[n+3]/255>0?S[n]*.2126+S[n+1]*.7152+S[n+2]*.0722:0)/255,a=st(r,i);T[e*g+t]=a}let E=s,D=T;if(E>0&&c>0){let e=new Float32Array(g*_);for(let t=0;t<g*_;t++)e[t]=Math.max(0,T[t]-.6)*(S[t*4+3]/255);let t=new Float32Array(g*_);for(let n=0;n<_;n++)for(let r=0;r<g;r++){let i=0,a=0;for(let t=-E;t<=E;t++){let o=Math.max(0,Math.min(g-1,r+t));i+=e[n*g+o],a++}t[n*g+r]=i/a}let n=new Float32Array(g*_);for(let e=0;e<g;e++)for(let r=0;r<_;r++){let i=0,a=0;for(let n=-E;n<=E;n++){let o=Math.max(0,Math.min(_-1,r+n));i+=t[o*g+e],a++}n[r*g+e]=i/a}D=new Float32Array(g*_);for(let e=0;e<g*_;e++)D[e]=Math.min(1,T[e]+n[e]*c)}let ee=g/2,k=_/2,j=Math.min(ee,k),M=new Uint8ClampedArray(C);for(let e=0;e<_;e++)for(let t=0;t<g;t++){let n=W(t,e,g),r=e*g+t,i=D[r];if(o>0){let e=ct(i,o);i+=(w()+w()-1)*e}if(d>0){let n=(t-ee)/j,r=(e-k)/j,a=Math.sqrt(n*n+r*r),o=1-d*.3;if(a>o){let e=1-Math.min(1,(a-o)/(1-o+.001));i*=e*e}a>1&&(i=0)}i=Math.max(0,Math.min(1,i));let s=Math.round(20*i),c=Math.round(255*i),l=Math.round(20*i),f=u(p,m(s,c,l,S[n+3]),p.options,!1);a(M,n,f[0],f[1],f[2],S[n+3])}return x.putImageData(new ImageData(M,g,_),0,0),y},options:ec,optionTypes:Es,defaults:ec,description:`Visible-luminance image-intensifier proxy with MCP-like gain, signal-dependent noise, green phosphor bloom, and tube vignette`,temporal:!0});n(()=>{tc=null});let oc=null;const sc=[`u_source`,`u_res`,`u_weaveX`,`u_weaveY`,`u_warmth`,`u_flickerMul`,`u_grain`,`u_grainSeed`,`u_vignette`,`u_dustCount`,`u_dust[0]`,`u_dustOpacity[0]`,`u_scratchCount`,`u_scratchA[0]`,`u_scratchB[0]`,`u_levels`],cc=(e,t,n,r)=>{let i=Y();if(!i)return null;let{gl:a,canvas:o}=i,s=(e=>oc||={composite:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_weaveX;
uniform int   u_weaveY;
uniform float u_warmth;
uniform float u_flickerMul;
uniform float u_grain;
uniform float u_grainSeed;
uniform float u_vignette;
uniform int   u_dustCount;
uniform vec3  u_dust[64];        // (x_js, y_js, radius) ; opacity below
uniform float u_dustOpacity[64];
uniform int   u_scratchCount;
uniform vec4  u_scratchA[16]; // (x, opacity, polarity, width)
uniform vec4  u_scratchB[16]; // (yStart, yEnd, wobble, phase)
uniform float u_levels;

float hash(vec2 p, float seed) {
  return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453);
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
  float y_js = u_res.y - 1.0 - floor(px.y);

  // Gate weave — integer source offset.
  float sx = clamp(x + float(u_weaveX), 0.0, u_res.x - 1.0);
  float sy = clamp(y_js + float(u_weaveY), 0.0, u_res.y - 1.0);
  vec2 sUV = vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y);
  vec4 source = texture(u_source, sUV);
  vec3 c = source.rgb * 255.0;

  // Warm color cast.
  if (u_warmth > 0.0) {
    c.r = c.r + (255.0 - c.r) * u_warmth * 0.12;
    c.g = c.g + (255.0 - c.g) * u_warmth * 0.04;
    c.b = c.b * (1.0 - u_warmth * 0.08);
  }

  c *= u_flickerMul;

  if (u_grain > 0.0) {
    float luma = dot(c / 255.0, vec3(0.2126, 0.7152, 0.0722));
    float envelope = 0.2 + 0.8 * sqrt(max(0.0, 4.0 * luma * (1.0 - luma)));
    float n = densityNoise(vec2(x, y_js), u_grainSeed) * u_grain * 0.25 * envelope * 255.0;
    c += vec3(n);
  }

  if (u_vignette > 0.0) {
    float cx = u_res.x * 0.5;
    float cy = u_res.y * 0.5;
    float maxDist = sqrt(cx * cx + cy * cy);
    float dxv = x - cx;
    float dyv = y_js - cy;
    float dist = sqrt(dxv * dxv + dyv * dyv) / maxDist;
    float vigFactor = 1.0 - dist * dist * u_vignette;
    c *= vigFactor;
  }

  c = clamp(c, 0.0, 255.0);

  // Gate dust blocks projected light where this pixel is inside a disc.
  for (int i = 0; i < 64; i++) {
    if (i >= u_dustCount) break;
    vec3 d = u_dust[i];
    float dx = x - d.x;
    float dy = y_js - d.y;
    if (dx * dx + dy * dy <= d.z * d.z) {
      float op = u_dustOpacity[i];
      c *= 1.0 - op;
    }
  }

  // Scratches vary by damaged layer: negative polarity is a dark base
  // scratch; positive polarity is neutral-to-warm emulsion loss.
  for (int i = 0; i < 16; i++) {
    if (i >= u_scratchCount) break;
    vec4 a = u_scratchA[i];
    vec4 b = u_scratchB[i];
    if (y_js < b.x || y_js > b.y) continue;
    float scratchX = a.x + sin(y_js * 0.055 + b.w) * b.z;
    float coverage = clamp(a.w + 1.0 - abs(x - scratchX), 0.0, 1.0);
    if (coverage <= 0.0) continue;
    float blend = a.y * coverage;
    if (a.z < 0.0) {
      c *= 1.0 - blend * abs(a.z);
    } else {
      vec3 target = mix(vec3(190.0, 175.0, 155.0), vec3(255.0), a.z);
      c = mix(c, target, blend);
    }
  }

  vec3 rgb = clamp(c, 0.0, 255.0) / 255.0;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, source.a);
}
`,sc),bloomH:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_res;
uniform int   u_radius;

void main() {
  vec2 px = v_uv * u_res;
  float y = floor(px.y);
  vec3 acc = vec3(0.0);
  float cnt = 0.0;
  for (int k = -15; k <= 15; k++) {
    if (k < -u_radius || k > u_radius) continue;
    float nx = clamp(floor(px.x) + float(k), 0.0, u_res.x - 1.0);
    vec3 c = texture(u_input, (vec2(nx, y) + 0.5) / u_res).rgb * 255.0;
    acc += max(vec3(0.0), c - 160.0);
    cnt += 1.0;
  }
  fragColor = vec4(acc / cnt / 255.0, 1.0);
}
`,[`u_input`,`u_res`,`u_radius`]),bloomV:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_composite;
uniform sampler2D u_brightH;
uniform vec2  u_res;
uniform int   u_radius;
uniform float u_bloom;

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  vec3 acc = vec3(0.0);
  float cnt = 0.0;
  for (int k = -15; k <= 15; k++) {
    if (k < -u_radius || k > u_radius) continue;
    float ny = clamp(floor(px.y) + float(k), 0.0, u_res.y - 1.0);
    acc += texture(u_brightH, (vec2(x, ny) + 0.5) / u_res).rgb * 255.0;
    cnt += 1.0;
  }
  vec3 bloom = acc / cnt;

  vec4 composite = texture(u_composite, v_uv);
  vec3 c255 = composite.rgb * 255.0;
  c255 = min(vec3(255.0), c255 + bloom * u_bloom);
  fragColor = vec4(c255 / 255.0, composite.a);
}
`,[`u_composite`,`u_brightH`,`u_res`,`u_radius`,`u_bloom`])})(a),c=z(a),l=Math.min(64,r.dust.length),u=/* @__PURE__ */ new Float32Array(192),d=/* @__PURE__ */ new Float32Array(64);for(let e=0;e<l;e++)u[e*3]=r.dust[e].x,u[e*3+1]=r.dust[e].y,u[e*3+2]=r.dust[e].radius,d[e]=r.dust[e].opacity;let f=Math.min(16,r.scratches.length),p=/* @__PURE__ */ new Float32Array(64),m=/* @__PURE__ */ new Float32Array(64);for(let e=0;e<f;e++){let t=r.scratches[e];p[e*4]=t.x,p[e*4+1]=t.opacity,p[e*4+2]=t.polarity,p[e*4+3]=t.width,m[e*4]=t.yStart,m[e*4+1]=t.yEnd,m[e*4+2]=t.wobble,m[e*4+3]=t.phase}let h=Math.max(1,Math.min(15,Math.round(r.bloomRadius)));X(o,t,n);let g=L(a,`projection:source`,t,n);A(a,g,e);let _=L(a,`projection:composite`,t,n),v=L(a,`projection:brightH`,t,n);return K(a,_,t,n,s.composite,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,g.tex),a.uniform1i(s.composite.uniforms.u_source,0),a.uniform2f(s.composite.uniforms.u_res,t,n),a.uniform1i(s.composite.uniforms.u_weaveX,r.weaveX),a.uniform1i(s.composite.uniforms.u_weaveY,r.weaveY),a.uniform1f(s.composite.uniforms.u_warmth,r.warmth),a.uniform1f(s.composite.uniforms.u_flickerMul,r.flickerMul),a.uniform1f(s.composite.uniforms.u_grain,r.grain),a.uniform1f(s.composite.uniforms.u_grainSeed,r.grainSeed),a.uniform1f(s.composite.uniforms.u_vignette,r.vignette),a.uniform1i(s.composite.uniforms.u_dustCount,l);let e=s.composite.uniforms[`u_dust[0]`];e&&a.uniform3fv(e,u);let i=s.composite.uniforms[`u_dustOpacity[0]`];i&&a.uniform1fv(i,d),a.uniform1i(s.composite.uniforms.u_scratchCount,f);let o=s.composite.uniforms[`u_scratchA[0]`];o&&a.uniform4fv(o,p);let c=s.composite.uniforms[`u_scratchB[0]`];c&&a.uniform4fv(c,m),a.uniform1f(s.composite.uniforms.u_levels,r.levels)},c),r.bloom>0?(K(a,v,t,n,s.bloomH,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,_.tex),a.uniform1i(s.bloomH.uniforms.u_input,0),a.uniform2f(s.bloomH.uniforms.u_res,t,n),a.uniform1i(s.bloomH.uniforms.u_radius,h)},c),K(a,null,t,n,s.bloomV,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,_.tex),a.uniform1i(s.bloomV.uniforms.u_composite,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,v.tex),a.uniform1i(s.bloomV.uniforms.u_brightH,1),a.uniform2f(s.bloomV.uniforms.u_res,t,n),a.uniform1i(s.bloomV.uniforms.u_radius,h),a.uniform1f(s.bloomV.uniforms.u_bloom,r.bloom)},c)):K(a,null,t,n,s.bloomV,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,_.tex),a.uniform1i(s.bloomV.uniforms.u_composite,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,_.tex),a.uniform1i(s.bloomV.uniforms.u_brightH,1),a.uniform2f(s.bloomV.uniforms.u_res,t,n),a.uniform1i(s.bloomV.uniforms.u_radius,0),a.uniform1f(s.bloomV.uniforms.u_bloom,0)},c),B(o,t,n)},lc={gateWeave:{type:G,range:[0,10],step:.5,default:2,desc:`Projector gate weave jitter in pixels`},grain:{type:G,range:[0,1],step:.01,default:.15,desc:`Film grain noise intensity`},dustAmount:{type:G,range:[0,1],step:.01,default:.2,desc:`Area-scaled dark dust and gate-debris density`},scratchAmount:{type:G,range:[0,1],step:.01,default:.15,desc:`Vertical emulsion-scratch density — nonzero settings retain at least one line`},flicker:{type:G,range:[0,.2],step:.005,default:.05,desc:`Frame-to-frame brightness flicker`},vignette:{type:G,range:[0,1],step:.01,default:.3,desc:`Edge darkening intensity`},warmth:{type:G,range:[0,1],step:.01,default:.3,desc:`Warm color cast`},bloom:{type:G,range:[0,2],step:.05,default:.4,desc:`Highlight bloom strength`},bloomRadius:{type:G,range:[1,15],step:1,default:6,desc:`Bloom glow radius`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:18,desc:`Projection frame rate for weave, grain, dust, scratches, and flicker`},animate:{type:re,label:`Animate`,toggle:!0,desc:`Animate the mechanical projector and frame-specific film artifacts`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||18)}},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},uc={gateWeave:lc.gateWeave.default,grain:lc.grain.default,dustAmount:lc.dustAmount.default,scratchAmount:lc.scratchAmount.default,flicker:lc.flicker.default,vignette:lc.vignette.default,warmth:lc.warmth.default,bloom:lc.bloom.default,bloomRadius:lc.bloomRadius.default,animSpeed:lc.animSpeed.default,palette:{...lc.palette.default,options:{levels:256}}},dc=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}};var fc=V({name:`Projection film`,func:(e,t=uc)=>{let{gateWeave:n=uc.gateWeave,grain:r=uc.grain,dustAmount:i=uc.dustAmount,scratchAmount:o=uc.scratchAmount,flicker:s=uc.flicker,vignette:c=uc.vignette,warmth:d=uc.warmth,bloom:p=uc.bloom,bloomRadius:h=uc.bloomRadius,palette:g=uc.palette}=t,_=t._frameIndex??0,y=e.width,b=e.height,x=dc(_*7919+31337),S=n>0?Math.round((x()-.5)*n*2):0,C=n>0?Math.round((x()-.5)*n*2):0,w=1+(x()-.5)*s*2,T=dc(_*4391+17),E=dc(_*1013+7),D=nn(y,b,i,o,E(),T()),O=[];if(D.scratches>0){let e=Math.min(1,Math.max(0,Number.isFinite(o)?o:uc.scratchAmount)),t=.45+.55*Math.sqrt(e);for(let n=0;n<D.scratches;n++){let n=T()<.55,r=n?0:Math.floor(T()*b*.25),i=n?b-1:Math.min(b-1,Math.floor(r+b*(.55+T()*.35))),a=T()<.45;O.push({x:Math.floor(T()*y),opacity:(.28+T()*.45)*t,polarity:a?-(.45+T()*.55):.2+T()*.8,width:(.45+T()*.9)*(.55+.45*Math.sqrt(e)),yStart:r,yEnd:i,wobble:T()*1.4*t,phase:T()*Math.PI*2})}}let ee=[];if(D.dust>0){let e=Math.max(.75,Math.sqrt(y*b/307200));for(let t=0;t<D.dust;t++)ee.push({x:Math.floor(E()*y),y:Math.floor(E()*b),radius:Math.min(6,1+Math.floor(E()*2*e)),opacity:.3+E()*.7})}let k=y/2,A=b/2,j=Math.sqrt(k*k+A*A),M=_%256*2731+5381;if(q()&&t._webglAcceleration!==!1){let t=ee.map(e=>({x:e.x,y:e.y,radius:e.radius,opacity:e.opacity})),i=g.name===`nearest`,a=i?g.options?.levels??256:256,o=cc(e,y,b,{weaveX:S,weaveY:C,warmth:d,flickerMul:w,grain:r,grainSeed:M,vignette:c,dust:t,scratches:O,bloom:p,bloomRadius:h,levels:a});if(o){let e=i?o:f(o,y,b,g);if(e)return v(`Projection film`,`WebGL2`,`weave=${n} dust=${t.length} scratches=${O.length} bloom=${p}${i?``:`+palettePass`}`),e}}let te=l(e,!1),ne=e.getContext(`2d`),N=te.getContext(`2d`);if(!ne||!N)return e;let P=ne.getImageData(0,0,y,b).data,F=new Uint8ClampedArray(P.length);for(let e=0;e<b;e++)for(let t=0;t<y;t++){let n=W(t,e,y),i=Math.max(0,Math.min(y-1,t+S)),o=Math.max(0,Math.min(b-1,e+C)),s=W(i,o,y),l=P[s],f=P[s+1],p=P[s+2];if(d>0&&(l+=(255-l)*d*.12,f+=(255-f)*d*.04,p*=1-d*.08),l*=w,f*=w,p*=w,r>0){let n=(.2126*l+.7152*f+.0722*p)/255,i=en(t,e,M)*tn(n,r)*255;l+=i,f+=i,p+=i}if(c>0){let n=t-k,r=e-A,i=Math.sqrt(n*n+r*r)/j,a=1-i*i*c;l*=a,f*=a,p*=a}l=Math.max(0,Math.min(255,l)),f=Math.max(0,Math.min(255,f)),p=Math.max(0,Math.min(255,p));let h=P[s+3],_=u(g,m(l,f,p,h),g.options,!1);a(F,n,_[0],_[1],_[2],h)}for(let e of ee)for(let t=-e.radius;t<=e.radius;t++)for(let n=-e.radius;n<=e.radius;n++){if(n*n+t*t>e.radius*e.radius)continue;let r=e.x+n,i=e.y+t;if(r<0||r>=y||i<0||i>=b)continue;let a=W(r,i,y),o=e.opacity;F[a]=Math.max(0,Math.round(F[a]*(1-o))),F[a+1]=Math.max(0,Math.round(F[a+1]*(1-o))),F[a+2]=Math.max(0,Math.round(F[a+2]*(1-o)))}for(let e of O)for(let t=e.yStart;t<=e.yEnd;t++){let n=e.x+Math.sin(t*.055+e.phase)*e.wobble,r=Math.max(0,Math.floor(n-e.width-1)),i=Math.min(y-1,Math.ceil(n+e.width+1));for(let a=r;a<=i;a++){let r=Math.abs(a-n),i=Math.max(0,Math.min(1,e.width+1-r));if(i<=0)continue;let o=W(a,t,y),s=e.opacity*i;if(e.polarity<0){let t=s*Math.abs(e.polarity);F[o]=Math.round(F[o]*(1-t)),F[o+1]=Math.round(F[o+1]*(1-t)),F[o+2]=Math.round(F[o+2]*(1-t))}else{let t=[190+65*e.polarity,175+80*e.polarity,155+100*e.polarity];F[o]=Math.min(255,Math.round(F[o]+(t[0]-F[o])*s)),F[o+1]=Math.min(255,Math.round(F[o+1]+(t[1]-F[o+1])*s)),F[o+2]=Math.min(255,Math.round(F[o+2]+(t[2]-F[o+2])*s))}}}if(p>0){let e=Math.round(h),t=new Float32Array(F.length);for(let e=0;e<F.length;e+=4)t[e]=Math.max(0,F[e]-160),t[e+1]=Math.max(0,F[e+1]-160),t[e+2]=Math.max(0,F[e+2]-160);let n=new Float32Array(F.length);for(let r=0;r<b;r++)for(let i=0;i<y;i++){let a=0,o=0,s=0,c=0;for(let n=-e;n<=e;n++){let e=Math.max(0,Math.min(y-1,i+n)),l=W(e,r,y);a+=t[l],o+=t[l+1],s+=t[l+2],c++}let l=W(i,r,y);n[l]=a/c,n[l+1]=o/c,n[l+2]=s/c}let r=new Float32Array(F.length);for(let t=0;t<y;t++)for(let i=0;i<b;i++){let a=0,o=0,s=0,c=0;for(let r=-e;r<=e;r++){let e=Math.max(0,Math.min(b-1,i+r)),l=W(t,e,y);a+=n[l],o+=n[l+1],s+=n[l+2],c++}let l=W(t,i,y);r[l]=a/c,r[l+1]=o/c,r[l+2]=s/c}for(let e=0;e<F.length;e+=4)F[e]=Math.min(255,F[e]+r[e]*p),F[e+1]=Math.min(255,F[e+1]+r[e+1]*p),F[e+2]=Math.min(255,F[e+2]+r[e+2]*p)}return N.putImageData(new ImageData(F,y,b),0,0),te},options:uc,optionTypes:lc,defaults:uc,description:`Mechanical 16/35 mm projection with gate weave, density grain, area-scaled dark debris, emulsion scratches, lamp flicker, and lens bloom`,temporal:!0});let pc=null;const mc=(e,t,n,r,i,a,o,s)=>{let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>pc||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_warmth;
uniform float u_fadedBlacks;
uniform float u_saturation;
uniform float u_grain;
uniform float u_vignette;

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

  // Film chemistry does not impose an output-pixel-sized blur. Camera focus
  // and motion blur belong in optical effects, so retain source definition.
  vec3 rgb = texture(u_source, v_uv).rgb * 255.0;

  // Desaturate toward luma.
  float luma = rgb.r * 0.2126 + rgb.g * 0.7152 + rgb.b * 0.0722;
  rgb = vec3(luma) + (rgb - vec3(luma)) * u_saturation;

  // Lift shadows while keeping white fixed.
  rgb = rgb / 255.0;
  rgb += (u_fadedBlacks / 255.0) * (1.0 - rgb);

  // Warm dye balance with luminance compensation. Multiplicative balance
  // preserves black; compensation avoids an accidental exposure change.
  float beforeWarmth = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
  rgb *= vec3(1.0 + u_warmth * 0.12,
              1.0 + u_warmth * 0.035,
              1.0 - u_warmth * 0.12);
  float afterWarmth = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
  if (afterWarmth > 1e-6) rgb *= beforeWarmth / afterWarmth;
  rgb *= 255.0;

  // Grain (per-pixel deterministic noise).
  if (u_grain > 0.0) {
    int seed = int(jsX) * 31 + int(jsY) * 997 + 42;
    float noise = (mulberryFirst(seed) - 0.5) * u_grain * 255.0;
    rgb += vec3(noise);
  }

  // Vignette.
  if (u_vignette > 0.0) {
    float cx = u_res.x * 0.5;
    float cy = u_res.y * 0.5;
    float dx = (jsX - cx) / cx;
    float dy = (jsY - cy) / cy;
    float dist = sqrt(dx * dx + dy * dy);
    float vig = 1.0 - u_vignette * dist * dist * 0.5;
    rgb *= vig;
  }

  rgb = clamp(floor(rgb + 0.5), 0.0, 255.0);
  fragColor = vec4(rgb / 255.0, texture(u_source, v_uv).a);
}
`,[`u_source`,`u_res`,`u_warmth`,`u_fadedBlacks`,`u_saturation`,`u_grain`,`u_vignette`])})(l),f=z(l);X(u,t,n);let p=L(l,`polaroid:source`,t,n);return A(l,p,e),K(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform2f(d.prog.uniforms.u_res,t,n),l.uniform1f(d.prog.uniforms.u_warmth,r),l.uniform1f(d.prog.uniforms.u_fadedBlacks,i),l.uniform1f(d.prog.uniforms.u_saturation,a),l.uniform1f(d.prog.uniforms.u_grain,o),l.uniform1f(d.prog.uniforms.u_vignette,s)},f),B(u,t,n)},hc={warmth:{type:G,range:[0,1],step:.01,default:.4,desc:`Warm color cast intensity`},fadedBlacks:{type:G,range:[0,50],step:1,default:20,desc:`Lift shadows for faded film look`},saturation:{type:G,range:[0,2],step:.05,default:.8,desc:`Color saturation level`},grain:{type:G,range:[0,.5],step:.01,default:.08,desc:`Fixed developed-film grain amount`},vignette:{type:G,range:[0,1],step:.01,default:.35,desc:`Edge darkening intensity`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},gc={warmth:hc.warmth.default,fadedBlacks:hc.fadedBlacks.default,saturation:hc.saturation.default,grain:hc.grain.default,vignette:hc.vignette.default,palette:{...hc.palette.default,options:{levels:256}}};var _c=V({name:`Polaroid`,func:(e,t=gc)=>{let{warmth:n=gc.warmth,fadedBlacks:r=gc.fadedBlacks,saturation:i=gc.saturation,grain:a=gc.grain,vignette:o=gc.vignette,palette:s=gc.palette}=t,c=e.width,l=e.height,u=mc(e,c,l,n,r,i,a,o);if(!u)return e;let d=Z(s),p=d?u:f(u,c,l,s);return v(`Polaroid`,`WebGL2`,`warmth=${n} grain=${a}${d?``:`+palettePass`}`),p??e},options:gc,optionTypes:hc,defaults:gc,description:`Developed instant-film grade with warm dye balance, lifted shadows, restrained saturation, fixed grain, and optical vignetting`,requiresGL:!0});let vc=null;const yc=(e,t,n,r,i,a,o,s,c)=>{let l=Y();if(!l)return null;let{gl:u,canvas:d}=l,f=(e=>vc||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;       // original (output) resolution
uniform vec2  u_downRes;   // LCD columns × rows
uniform float u_threshold;
uniform float u_contrast;
uniform float u_ditherStrength;
uniform int   u_pixelGrid;

const vec3 PIXEL_ON  = vec3(67.0,  82.0,  61.0);
const vec3 PIXEL_OFF = vec3(199.0, 207.0, 161.0);

vec4 sampleJs(vec2 position) {
  vec2 p = clamp(position, vec2(0.0), u_res - vec2(1.0));
  return texture(u_source, vec2((p.x + 0.5) / u_res.x, 1.0 - (p.y + 0.5) / u_res.y));
}

int bayer4(int x, int y) {
  const int matrix[16] = int[16](
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  );
  return matrix[(y & 3) * 4 + (x & 3)];
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  float dx = floor(min(u_downRes.x - 1.0, jsX * u_downRes.x / u_res.x));
  float dy = floor(min(u_downRes.y - 1.0, jsY * u_downRes.y / u_res.y));

  vec2 cellSize = u_res / u_downRes;
  vec2 sourceCenter = (vec2(dx, dy) + 0.5) * cellSize - 0.5;
  vec2 sampleOffset = cellSize * 0.24;
  vec4 center = sampleJs(sourceCenter);
  vec3 src = center.rgb * 0.4;
  src += sampleJs(sourceCenter + vec2(sampleOffset.x, 0.0)).rgb * 0.15;
  src += sampleJs(sourceCenter - vec2(sampleOffset.x, 0.0)).rgb * 0.15;
  src += sampleJs(sourceCenter + vec2(0.0, sampleOffset.y)).rgb * 0.15;
  src += sampleJs(sourceCenter - vec2(0.0, sampleOffset.y)).rgb * 0.15;
  src *= 255.0;

  float luma = src.r * 0.2126 + src.g * 0.7152 + src.b * 0.0722;
  float adjusted = clamp(128.0 + (luma - 128.0) * u_contrast, 0.0, 255.0);
  float matrixOffset = ((float(bayer4(int(dx), int(dy))) + 0.5) / 16.0 - 0.5)
    * clamp(u_ditherStrength, 0.0, 1.0);
  bool pixelActive = adjusted / 255.0 < u_threshold / 255.0 + matrixOffset;
  vec3 base = pixelActive ? PIXEL_ON : PIXEL_OFF;

  // Inter-pixel gaps reveal the unenergized LCD background; they do not
  // invent darker third/fourth optical states. Suppress a grid axis until a
  // one-output-pixel gap is narrow enough not to dominate the active cell.
  if (u_pixelGrid == 1) {
    float cellW = u_res.x / u_downRes.x;
    float cellH = u_res.y / u_downRes.y;
    float previousDx = floor(min(u_downRes.x - 1.0, max(0.0, jsX - 1.0) * u_downRes.x / u_res.x));
    float previousDy = floor(min(u_downRes.y - 1.0, max(0.0, jsY - 1.0) * u_downRes.y / u_res.y));
    bool atV = cellW >= 6.0 && jsX > 0.0 && dx != previousDx;
    bool atH = cellH >= 6.0 && jsY > 0.0 && dy != previousDy;
    if (atV || atH) base = PIXEL_OFF;
  }

  fragColor = vec4(base / 255.0, texture(u_source, v_uv).a);
}
`,[`u_source`,`u_res`,`u_downRes`,`u_threshold`,`u_contrast`,`u_ditherStrength`,`u_pixelGrid`])})(u),p=z(u);X(d,t,n);let m=L(u,`nokiaLcd:source`,t,n);return A(u,m,e),K(u,null,t,n,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.prog.uniforms.u_source,0),u.uniform2f(f.prog.uniforms.u_res,t,n),u.uniform2f(f.prog.uniforms.u_downRes,r,i),u.uniform1f(f.prog.uniforms.u_threshold,a),u.uniform1f(f.prog.uniforms.u_contrast,o),u.uniform1f(f.prog.uniforms.u_ditherStrength,s),u.uniform1i(f.prog.uniforms.u_pixelGrid,+!!c)},p),B(d,t,n)},bc={columns:{type:G,range:[42,168],step:1,default:84,desc:`LCD horizontal pixel resolution`},rows:{type:G,range:[24,96],step:1,default:48,desc:`LCD vertical pixel resolution`},threshold:{type:G,range:[0,255],step:1,default:128,desc:`Black/white threshold for 1-bit display`},contrast:{type:G,range:[.5,3],step:.05,default:1.25,desc:`Contrast boost before thresholding`},ditherStrength:{type:G,range:[0,1],step:.05,default:.65,desc:`Display-native 4×4 ordered decisions that preserve tone using only the two physical LCD states`},pixelGrid:{type:I,default:!0,desc:`Show off-state inter-pixel gaps when the output scale can resolve them without obscuring active cells`},palette:{type:J,default:s,desc:`Optional palette remapping after the two-state LCD rendering`}},xc={columns:bc.columns.default,rows:bc.rows.default,threshold:bc.threshold.default,contrast:bc.contrast.default,ditherStrength:bc.ditherStrength.default,pixelGrid:bc.pixelGrid.default,palette:{...bc.palette.default,options:{levels:256}}};var Sc=V({name:`Nokia LCD`,func:(e,t=xc)=>{let{columns:n,rows:r,threshold:i,contrast:a,ditherStrength:o,pixelGrid:s,palette:c}={...xc,...t},l=e.width,u=e.height,d=yc(e,l,u,n,r,i,a,o,s);if(!d)return e;let p=Z(c),m=p?d:f(d,l,u,c);return v(`Nokia LCD`,`WebGL2`,`${n}x${r}${p?``:`+palettePass`}`),m??e},optionTypes:bc,options:xc,defaults:xc,description:`PCD8544-style 84×48 two-state LCD with display-grid ordered dithering and preserved green optical states`,requiresGL:!0});let Cc=null;const wc=(e,t,n,r,i)=>{let a=Y();if(!a)return null;let{gl:o,canvas:s}=a,c=(e=>Cc||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform float u_step;
uniform float u_transitionWidth;
uniform float u_halfStep;

float smoothBand(float v) {
  float bandCenter = floor(v / u_step + 0.5) * u_step;
  if (u_transitionWidth < 1.0) return bandCenter;
  float distToEdge = abs(v - bandCenter);
  if (distToEdge > u_halfStep - u_transitionWidth) {
    float nextBand = v > bandCenter
      ? min(255.0, bandCenter + u_step)
      : max(0.0, bandCenter - u_step);
    float t = (distToEdge - (u_halfStep - u_transitionWidth)) / (u_transitionWidth * 2.0);
    float sT = t * t * (3.0 - 2.0 * t);
    return bandCenter + (nextBand - bandCenter) * sT;
  }
  return bandCenter;
}

void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 rgb = c.rgb * 255.0;
  rgb = vec3(smoothBand(rgb.r), smoothBand(rgb.g), smoothBand(rgb.b));
  rgb = clamp(floor(rgb + 0.5), 0.0, 255.0);
  fragColor = vec4(rgb / 255.0, c.a);
}
`,[`u_source`,`u_step`,`u_transitionWidth`,`u_halfStep`])})(o),l=z(o);X(s,t,n);let u=L(o,`smoothPosterize:source`,t,n);A(o,u,e);let d=255/(r-1),f=d*i*.5,p=d/2;return K(o,null,t,n,c.prog,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,u.tex),o.uniform1i(c.prog.uniforms.u_source,0),o.uniform1f(c.prog.uniforms.u_step,d),o.uniform1f(c.prog.uniforms.u_transitionWidth,f),o.uniform1f(c.prog.uniforms.u_halfStep,p)},l),B(s,t,n)},Tc={levels:{type:G,range:[2,16],step:1,default:5,desc:`Number of color levels`},smoothness:{type:G,range:[0,1],step:.05,default:.5,desc:`Transition smoothness between levels`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},Ec={levels:Tc.levels.default,smoothness:Tc.smoothness.default,palette:{...Tc.palette.default,options:{levels:256}}};var el=V({name:`Smooth Posterize`,func:(e,t=Ec)=>{let{levels:n,smoothness:r,palette:i}=t,a=e.width,o=e.height,s=wc(e,a,o,n,r);if(!s)return e;let c=Z(i),l=c?s:f(s,a,o,i);return v(`Smooth Posterize`,`WebGL2`,`levels=${n} smooth=${r}${c?``:`+palettePass`}`),l??e},optionTypes:Tc,options:Ec,defaults:Ec,requiresGL:!0});let tl=null;const nl=(e,t,n,r,i)=>{let a=Y();if(!a)return null;let{gl:o,canvas:s}=a,c=(e=>tl||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_dx;
uniform float u_dy;
uniform int   u_strength;

vec3 fetch(float jsX, float jsY) {
  float sx = clamp(jsX, 0.0, u_res.x - 1.0);
  float sy = clamp(jsY, 0.0, u_res.y - 1.0);
  return texture(u_source, vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y)).rgb * 255.0;
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  vec3 here = fetch(jsX, jsY);

  vec3 trail = vec3(0.0);
  float w = 0.0;
  bool stopped = false;
  for (int t = 1; t <= 30; t++) {
    if (t > u_strength || stopped) continue;
    float bx = floor(jsX - u_dx * float(t) + 0.5);
    float by = floor(jsY - u_dy * float(t) + 0.5);
    if (bx < 0.0 || bx >= u_res.x || by < 0.0 || by >= u_res.y) { stopped = true; continue; }
    float weight = 1.0 / float(t);
    trail += fetch(bx, by) * weight;
    w += weight;
  }

  vec3 outRgb;
  if (w > 0.0) {
    vec3 avg = trail / w;
    outRgb = floor(here * 0.5 + avg * 0.5 + 0.5);
  } else {
    outRgb = here;
  }

  fragColor = vec4(clamp(outRgb, 0.0, 255.0) / 255.0, texture(u_source, v_uv).a);
}
`,[`u_source`,`u_res`,`u_dx`,`u_dy`,`u_strength`])})(o),l=z(o);X(s,t,n);let u=L(o,`smudge:source`,t,n);return A(o,u,e),K(o,null,t,n,c.prog,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,u.tex),o.uniform1i(c.prog.uniforms.u_source,0),o.uniform2f(c.prog.uniforms.u_res,t,n),o.uniform1f(c.prog.uniforms.u_dx,Math.cos(i)),o.uniform1f(c.prog.uniforms.u_dy,Math.sin(i)),o.uniform1i(c.prog.uniforms.u_strength,Math.max(1,Math.min(30,Math.round(r))))},l),B(s,t,n)},rl={strength:{type:G,range:[1,30],step:1,default:10,desc:`Smudge distance in pixels`},direction:{type:G,range:[0,360],step:5,default:90,desc:`Smudge direction in degrees`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},il={strength:rl.strength.default,direction:rl.direction.default,palette:{...rl.palette.default,options:{levels:256}}};var al=V({name:`Smudge`,func:(e,t=il)=>{let{strength:n,direction:r,palette:i}=t,a=e.width,o=e.height,s=r*Math.PI/180,c=nl(e,a,o,n,s);if(!c)return e;let l=Z(i),u=l?c:f(c,a,o,i);return v(`Smudge`,`WebGL2`,`strength=${n} dir=${r}${l?``:`+palettePass`}`),u??e},optionTypes:rl,options:il,defaults:il,requiresGL:!0});const ol={angle:{type:G,range:[-180,180],step:1,default:15,desc:`Rotation angle in degrees`},spinPerFrame:{type:G,rate:!0,range:[-45,45],step:.5,default:2,desc:`Additional degrees of rotation applied every animation frame`},bgColor:{type:E,default:[0,0,0],desc:`Fill color for exposed corners`},palette:{type:J,default:s,desc:`Optional output palette and quantization`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:15,desc:`Playback speed when using the built-in animation toggle`},animate:{type:re,label:`Animate`,toggle:!0,desc:`Start or stop rotation by the configured degrees per frame`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)}}},sl={angle:ol.angle.default,spinPerFrame:ol.spinPerFrame.default,bgColor:ol.bgColor.default,palette:{...ol.palette.default,options:{levels:256}},animSpeed:ol.animSpeed.default};let cl=null;var ll=V({name:`Rotate`,func:(e,t=sl)=>{let n=Number(t.angle??sl.angle),r=Number(t.spinPerFrame??sl.spinPerFrame),i=Array.isArray(t.bgColor)?t.bgColor:sl.bgColor,o=t.palette??sl.palette,s=Number(t._frameIndex??0),c=e.width,d=e.height,p=n+r*s,h=-p*Math.PI/180,g=Math.cos(h),_=Math.sin(h);if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:n,canvas:r}=t,a=(e=>cl||={rot:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_cos;
uniform float u_sin;
uniform vec3  u_bg;
uniform float u_levels;

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  float cx = (u_res.x - 1.0) * 0.5;
  float cy = (u_res.y - 1.0) * 0.5;
  float dx = x - cx;
  float dy = y - cy;
  float sx = cx + dx * u_cos - dy * u_sin;
  float sy = cy + dx * u_sin + dy * u_cos;

  // How much of the pixel lies on the picture, for a smooth edge.
  float inside = clamp(min(min(sx, u_res.x - 1.0 - sx), min(sy, u_res.y - 1.0 - sy)) + 1.0, 0.0, 1.0);
  // Bilinear via GL_LINEAR (set on the source texture before the draw).
  vec2 uv = vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y);
  vec4 c = mix(vec4(u_bg, 1.0), texture(u_source, uv), inside);
  vec3 rgb = c.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), c.a);
}
`,[`u_source`,`u_res`,`u_cos`,`u_sin`,`u_bg`,`u_levels`])})(n),s=z(n);X(r,c,d);let l=L(n,`rotate:source`,c,d);A(n,l,e),n.bindTexture(n.TEXTURE_2D,l.tex),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.LINEAR),K(n,null,c,d,a.rot,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,l.tex),n.uniform1i(a.rot.uniforms.u_source,0),n.uniform2f(a.rot.uniforms.u_res,c,d),n.uniform1f(a.rot.uniforms.u_cos,g),n.uniform1f(a.rot.uniforms.u_sin,_),n.uniform3f(a.rot.uniforms.u_bg,i[0]/255,i[1]/255,i[2]/255);let e=Z(o),t=o.options;n.uniform1f(a.rot.uniforms.u_levels,e?t?.levels??256:256)},s);let u=B(r,c,d);if(n.bindTexture(n.TEXTURE_2D,l.tex),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.NEAREST),u){let e=Z(o),t=e?u:f(u,c,d,o);if(t)return v(`Rotate`,`WebGL2`,`angle=${p.toFixed(1)}${e?``:`+palettePass`}`),t}}}O(`Rotate`,!1,`fallback JS`);let y=l(e,!1),b=e.getContext(`2d`),x=y.getContext(`2d`);if(!b||!x)return e;let S=b.getImageData(0,0,c,d).data,C=new Uint8ClampedArray(S.length),w=(c-1)/2,T=(d-1)/2,E=[0,0,0,0];for(let e=0;e<d;e++)for(let t=0;t<c;t++){let n=t-w,r=e-T,s=w+n*g-r*_,l=T+n*_+r*g,f=W(t,e,c),p=Math.max(0,Math.min(1,Math.min(s,c-1-s,l,d-1-l)+1));fe(S,c,d,s,l,E);let h=e=>Math.round((i[e]??255)*(1-p)+E[e]*p),v=Math.round(255*(1-p)+E[3]*p),y=u(o,m(h(0),h(1),h(2),v),o.options,!1);a(C,f,y[0],y[1],y[2],v)}return x.putImageData(new ImageData(C,c,d),0,0),y},optionTypes:ol,options:sl,defaults:sl,temporal:!0});const ul={SCALE2X:`SCALE2X`,EAGLE:`EAGLE`,NEAREST:`NEAREST`},dl={SCALE2X:0,EAGLE:1,NEAREST:2},fl={algorithm:{type:R,options:[{name:`Scale2x`,value:ul.SCALE2X},{name:`Eagle`,value:ul.EAGLE},{name:`Nearest`,value:ul.NEAREST}],default:ul.SCALE2X,desc:`Pixel-art upscaling algorithm`},pixelSize:{type:G,range:[1,32],step:1,default:4,desc:`Size of the picture's pixels. Anything above 1 makes pixel art of a photo first; leave 1 for real pixel art`},tolerance:{type:G,range:[0,.5],step:.01,default:.08,desc:`How different two colors can be and still count as the same line`,visibleWhen:e=>e.algorithm!==ul.NEAREST},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},pl={algorithm:fl.algorithm.default,pixelSize:fl.pixelSize.default,tolerance:fl.tolerance.default,palette:{...fl.palette.default,options:{levels:256}}},ml=(e,t,n,r)=>{let i=Math.ceil(t/r),a=Math.ceil(n/r);if(r===1)return{buf:e,width:i,height:a};let o=new Uint8ClampedArray(i*a*4);for(let s=0;s<a;s++)for(let a=0;a<i;a++){let c=0,l=0,u=0,d=0,f=0;for(let i=s*r;i<Math.min(n,(s+1)*r);i++)for(let n=a*r;n<Math.min(t,(a+1)*r);n++){let r=W(n,i,t);c+=e[r]*e[r+3],l+=e[r+1]*e[r+3],u+=e[r+2]*e[r+3],d+=e[r+3],f++}let p=(s*i+a)*4;d>0&&(o[p]=c/d,o[p+1]=l/d,o[p+2]=u/d),o[p+3]=d/f}return{buf:o,width:i,height:a}},hl=(e,t,n,r)=>{e[t]=n[r],e[t+1]=n[r+1],e[t+2]=n[r+2],e[t+3]=n[r+3]};let gl=null;var _l=V({name:`Pixel Art Upscale`,func:(e,t=pl)=>{let{algorithm:n,palette:r}=t,i=Math.max(1,Math.min(32,Math.round(t.pixelSize??1))),a=Math.max(0,t.tolerance??0),o=e.width,s=e.height,c=o*2,d=s*2;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:l,canvas:u}=t,p=(e=>gl||={reduce:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform vec2  u_grid;
uniform int   u_size;

void main() {
  vec2 cell = floor(v_uv * u_grid);
  cell.y = u_grid.y - 1.0 - cell.y;
  vec4 sum = vec4(0.0);
  float count = 0.0;
  for (int y = 0; y < 32; y++) {
    if (y >= u_size) break;
    for (int x = 0; x < 32; x++) {
      if (x >= u_size) break;
      vec2 at = cell * float(u_size) + vec2(x, y);
      if (at.x >= u_res.x || at.y >= u_res.y) break;
      vec4 c = texture(u_source, vec2((at.x + 0.5) / u_res.x, 1.0 - (at.y + 0.5) / u_res.y));
      sum += vec4(c.rgb * c.a, c.a);
      count += 1.0;
    }
  }
  fragColor = vec4(sum.a > 0.0 ? sum.rgb / sum.a : vec3(0.0), sum.a / count);
}
`,[`u_source`,`u_res`,`u_grid`,`u_size`]),up:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_inRes;     // pixel art dims
uniform float u_size;      // size of its pixels in the source
uniform float u_tolerance;
uniform vec2  u_outRes;    // 2× source
uniform int   u_algo;      // 0 SCALE2X, 1 EAGLE, 2 NEAREST

vec4 samplePx(float x, float y) {
  float cx = clamp(floor(x), 0.0, u_inRes.x - 1.0);
  float cy = clamp(floor(y), 0.0, u_inRes.y - 1.0);
  vec2 uv = vec2((cx + 0.5) / u_inRes.x, 1.0 - (cy + 0.5) / u_inRes.y);
  return texture(u_source, uv);
}

bool eq(vec4 a, vec4 b) {
  vec3 d = abs(a.rgb - b.rgb);
  // Half a byte more, as stored colors are rounded.
  return max(d.r, max(d.g, d.b)) <= u_tolerance + 0.5 / 255.0;
}

void main() {
  vec2 px = v_uv * u_outRes;
  // Quarters of the art's pixels.
  float ox = floor(floor(px.x) / u_size);
  float oy = floor((u_outRes.y - 1.0 - floor(px.y)) / u_size);

  float ix = floor(ox * 0.5);
  float iy = floor(oy * 0.5);
  int qx = int(mod(ox, 2.0));  // 0 = left, 1 = right
  int qy = int(mod(oy, 2.0));  // 0 = top, 1 = bottom

  vec4 P = samplePx(ix, iy);

  if (u_algo == 2) {
    fragColor = P;
    return;
  }

  if (u_algo == 0) {
    vec4 A = samplePx(ix, iy - 1.0);
    vec4 B = samplePx(ix - 1.0, iy);
    vec4 C = samplePx(ix + 1.0, iy);
    vec4 D = samplePx(ix, iy + 1.0);
    vec4 pick = P;
    if (qx == 0 && qy == 0) {
      if (eq(A, B) && !eq(A, C) && !eq(B, D)) pick = A;
    } else if (qx == 1 && qy == 0) {
      if (eq(A, C) && !eq(A, B) && !eq(C, D)) pick = A;
    } else if (qx == 0 && qy == 1) {
      if (eq(B, D) && !eq(A, B) && !eq(C, D)) pick = B;
    } else {
      if (eq(C, D) && !eq(A, C) && !eq(B, D)) pick = C;
    }
    fragColor = pick;
    return;
  }

  // EAGLE
  vec4 TL = samplePx(ix - 1.0, iy - 1.0);
  vec4 T  = samplePx(ix,       iy - 1.0);
  vec4 TR = samplePx(ix + 1.0, iy - 1.0);
  vec4 L  = samplePx(ix - 1.0, iy      );
  vec4 R  = samplePx(ix + 1.0, iy      );
  vec4 BL = samplePx(ix - 1.0, iy + 1.0);
  vec4 Bo = samplePx(ix,       iy + 1.0);
  vec4 BR = samplePx(ix + 1.0, iy + 1.0);
  vec4 pick = P;
  if (qx == 0 && qy == 0) { if (eq(T, L) && eq(T, TL)) pick = T; }
  else if (qx == 1 && qy == 0) { if (eq(T, R) && eq(T, TR)) pick = T; }
  else if (qx == 0 && qy == 1) { if (eq(Bo, L) && eq(Bo, BL)) pick = Bo; }
  else { if (eq(Bo, R) && eq(Bo, BR)) pick = Bo; }
  fragColor = pick;
}
`,[`u_source`,`u_inRes`,`u_outRes`,`u_size`,`u_tolerance`,`u_algo`])})(l),m=z(l);X(u,c,d);let h=L(l,`scale2x:source`,o,s);A(l,h,e);let g=Math.ceil(o/i),_=Math.ceil(s/i),y=h;i>1&&(y=L(l,`scale2x:art`,g,_),K(l,y,g,_,p.reduce,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,h.tex),l.uniform1i(p.reduce.uniforms.u_source,0),l.uniform2f(p.reduce.uniforms.u_res,o,s),l.uniform2f(p.reduce.uniforms.u_grid,g,_),l.uniform1i(p.reduce.uniforms.u_size,i)},m)),K(l,null,c,d,p.up,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,y.tex),l.uniform1i(p.up.uniforms.u_source,0),l.uniform2f(p.up.uniforms.u_inRes,g,_),l.uniform1f(p.up.uniforms.u_size,i),l.uniform1f(p.up.uniforms.u_tolerance,a),l.uniform2f(p.up.uniforms.u_outRes,c,d),l.uniform1i(p.up.uniforms.u_algo,dl[n]??0)},m);let b=B(u,c,d);if(b){let e=Z(r),t=e?b:f(b,c,d,r);if(t)return v(`Pixel Art Upscale`,`WebGL2`,`${n}${e?``:`+palettePass`}`),t}}}O(`Pixel Art Upscale`,!1,`fallback JS`);let p=e.getContext(`2d`);if(!p)return e;let{buf:h,width:g,height:_}=ml(p.getImageData(0,0,o,s).data,o,s,i),y=(e,t)=>Math.max(Math.abs(h[e]-h[t]),Math.abs(h[e+1]-h[t+1]),Math.abs(h[e+2]-h[t+2]))<=a*255+.5,b=l(e,!1);b.width=c,b.height=d;let x=b.getContext(`2d`);if(!x)return e;let S=g*2,C=_*2,w=new Uint8ClampedArray(S*C*4),T=(e,t)=>W(Math.max(0,Math.min(g-1,e)),Math.max(0,Math.min(_-1,t)),g);for(let e=0;e<_;e++)for(let t=0;t<g;t++){let r=T(t,e),i=t*2,a=e*2,o=(a*S+i)*4,s=(a*S+i+1)*4,c=((a+1)*S+i)*4,l=((a+1)*S+i+1)*4;if(n===ul.NEAREST)hl(w,o,h,r),hl(w,s,h,r),hl(w,c,h,r),hl(w,l,h,r);else if(n===ul.SCALE2X){let n=T(t,e-1),i=T(t-1,e),a=T(t+1,e),u=T(t,e+1);hl(w,o,h,y(n,i)&&!y(n,a)&&!y(i,u)?n:r),hl(w,s,h,y(n,a)&&!y(n,i)&&!y(a,u)?n:r),hl(w,c,h,y(i,u)&&!y(n,i)&&!y(a,u)?i:r),hl(w,l,h,y(a,u)&&!y(n,a)&&!y(i,u)?a:r)}else{let n=T(t-1,e-1),i=T(t,e-1),a=T(t+1,e-1),u=T(t-1,e),d=T(t+1,e),f=T(t-1,e+1),p=T(t,e+1),m=T(t+1,e+1);hl(w,o,h,y(i,u)&&y(i,n)?i:r),hl(w,s,h,y(i,d)&&y(i,a)?i:r),hl(w,c,h,y(p,u)&&y(p,f)?p:r),hl(w,l,h,y(p,d)&&y(p,m)?p:r)}}for(let e=0;e<w.length;e+=4){let t=u(r,m(w[e],w[e+1],w[e+2],w[e+3]),r.options,!1);w[e]=t[0],w[e+1]=t[1],w[e+2]=t[2]}let E=new Uint8ClampedArray(c*d*4);for(let e=0;e<d;e++)for(let t=0;t<c;t++){let n=(Math.floor(e/i)*S+Math.floor(t/i))*4;hl(E,(e*c+t)*4,w,n)}return x.putImageData(new ImageData(E,c,d),0,0),b},optionTypes:fl,options:pl,defaults:pl});let vl=null;const yl=(e,t,n,r,i,a,o,s)=>{if(n>4096)return null;let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>vl||={mag:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform int  u_W;
uniform int  u_H;
uniform int  u_numBins;
uniform float u_dynamicRange;

const float PI = 3.14159265;

void main() {
  int x = int(floor(v_uv.x * float(u_W)));
  int k = int(floor(v_uv.y * float(u_numBins)));
  float re = 0.0;
  float im = 0.0;
  float windowSum = 0.0;
  // Loop over all source rows. GLSL ES 300 supports dynamic loop bounds;
  // 2048 covers any realistic canvas height.
  for (int n = 0; n < 4096; n++) {
    if (n >= u_H) break;
    // Source uploaded with UNPACK_FLIP_Y, so uv.y = 1 - (n + 0.5)/H maps to
    // JS-row n — matching the CPU reference's column scan.
    vec4 c = texture(u_source, vec2((float(x) + 0.5) / float(u_W), 1.0 - (float(n) + 0.5) / float(u_H)));
    float lum = (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) * c.a;
    float window = u_H <= 2
      ? 1.0
      : 0.5 - 0.5 * cos(2.0 * PI * float(n) / float(u_H - 1));
    // Whole turns are taken out while exact: a float has no digits left for them.
    float angle = 2.0 * PI * float((k * n) % u_H) / float(u_H);
    re += lum * window * cos(angle);
    im -= lum * window * sin(angle);
    windowSum += window;
  }
  bool evenNyquist = (u_H % 2 == 0) && k == u_H / 2;
  float oneSidedScale = k == 0 || evenNyquist ? 1.0 : 2.0;
  float magnitude = sqrt(re * re + im * im) / max(windowSum, 1e-6) * oneSidedScale;
  float floorMagnitude = pow(10.0, -u_dynamicRange / 20.0);
  float db = 20.0 * log(max(floorMagnitude, magnitude)) / log(10.0);
  float level = clamp((db + u_dynamicRange) / u_dynamicRange, 0.0, 1.0);
  fragColor = vec4(level, 0.0, 0.0, 1.0);
}
`,[`u_source`,`u_W`,`u_H`,`u_numBins`,`u_dynamicRange`]),render:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_mags;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_numBins;
uniform int   u_logFrequency;
uniform int   u_stopCount;
uniform vec3  u_stops[8];
uniform float u_levels;

vec3 sampleColormap(float t) {
  float tc = clamp(t, 0.0, 1.0);
  float pos = tc * float(u_stopCount - 1);
  int idx = int(floor(pos));
  float frac = pos - float(idx);
  if (idx >= u_stopCount - 1) return u_stops[u_stopCount - 1];
  vec3 a = u_stops[idx];
  vec3 b = u_stops[idx + 1];
  return a + (b - a) * frac;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y_js = u_res.y - 1.0 - floor(px.y);
  float axis = 1.0 - y_js / max(u_res.y - 1.0, 1.0);
  float mapped = u_logFrequency == 1
    ? exp(log(float(u_numBins)) * axis) - 1.0
    : axis * float(u_numBins - 1);
  int bin = int(floor(mapped + 0.5));
  bin = clamp(bin, 0, u_numBins - 1);

  float mag = texture(u_mags, vec2((x + 0.5) / u_res.x, (float(bin) + 0.5) / float(u_numBins))).r;
  vec3 rgb = sampleColormap(mag);
  rgb = clamp(rgb, 0.0, 255.0) / 255.0;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  float alpha = texture(u_source, vec2((x + 0.5) / u_res.x, 1.0 - (y_js + 0.5) / u_res.y)).a;
  fragColor = vec4(rgb, alpha);
}
`,[`u_mags`,`u_source`,`u_res`,`u_numBins`,`u_logFrequency`,`u_stopCount`,`u_stops[0]`,`u_levels`])})(l),f=z(l);X(u,t,n);let p=L(l,`spectrogram:source`,t,n);A(l,p,e);let m=L(l,`spectrogram:mags`,t,r);K(l,m,t,r,d.mag,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.mag.uniforms.u_source,0),l.uniform1i(d.mag.uniforms.u_W,t),l.uniform1i(d.mag.uniforms.u_H,n),l.uniform1i(d.mag.uniforms.u_numBins,r),l.uniform1f(d.mag.uniforms.u_dynamicRange,Math.max(20,Math.min(100,a)))},f);let h=Math.min(8,o.length),g=/* @__PURE__ */ new Float32Array(24);for(let e=0;e<h;e++)g[e*3]=o[e][0],g[e*3+1]=o[e][1],g[e*3+2]=o[e][2];return K(l,null,t,n,d.render,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,m.tex),l.uniform1i(d.render.uniforms.u_mags,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.render.uniforms.u_source,1),l.uniform2f(d.render.uniforms.u_res,t,n),l.uniform1i(d.render.uniforms.u_numBins,r),l.uniform1i(d.render.uniforms.u_logFrequency,+!!i),l.uniform1i(d.render.uniforms.u_stopCount,h);let e=d.render.uniforms[`u_stops[0]`];e&&l.uniform3fv(e,g),l.uniform1f(d.render.uniforms.u_levels,s)},f),B(u,t,n)},bl={VIRIDIS:`VIRIDIS`,MAGMA:`MAGMA`,INFERNO:`INFERNO`,GRAYSCALE:`GRAYSCALE`},xl={[bl.VIRIDIS]:[[68,1,84],[59,82,139],[33,145,140],[94,201,98],[253,231,37]],[bl.MAGMA]:[[0,0,4],[81,18,124],[183,55,121],[252,137,97],[252,253,191]],[bl.INFERNO]:[[0,0,4],[87,16,110],[188,55,84],[249,142,9],[252,255,164]],[bl.GRAYSCALE]:[[0,0,0],[128,128,128],[255,255,255]]},Sl=(e,t)=>{let n=Math.max(0,Math.min(1,t))*(e.length-1),r=Math.floor(n),i=n-r;if(r>=e.length-1)return[e[e.length-1][0],e[e.length-1][1],e[e.length-1][2]];let a=e[r],o=e[r+1];return[Math.round(a[0]+(o[0]-a[0])*i),Math.round(a[1]+(o[1]-a[1])*i),Math.round(a[2]+(o[2]-a[2])*i)]},Cl={colormap:{type:R,options:[{name:`Viridis`,value:bl.VIRIDIS},{name:`Magma`,value:bl.MAGMA},{name:`Inferno`,value:bl.INFERNO},{name:`Grayscale`,value:bl.GRAYSCALE}],default:bl.VIRIDIS,desc:`Color mapping for frequency intensity`},logScale:{type:I,default:!0,desc:`Space the displayed frequency axis logarithmically`},freqBins:{type:G,range:[16,128],step:8,default:64,desc:`Requested one-sided frequency bins, capped at Nyquist`},dynamicRange:{type:G,range:[20,100],step:1,default:60,desc:`Shared decibel range from the strongest representable magnitude`},palette:{type:J,default:s,desc:`Optional final palette mapping after the scientific colormap`}},wl={colormap:Cl.colormap.default,logScale:Cl.logScale.default,freqBins:Cl.freqBins.default,dynamicRange:Cl.dynamicRange.default,palette:{...Cl.palette.default,options:{levels:256}}};var Tl=V({name:`Spectrogram`,func:(e,t=wl)=>{let n={...wl,...t},r={...n,colormap:pt(n.colormap,[bl.VIRIDIS,bl.MAGMA,bl.INFERNO,bl.GRAYSCALE],wl.colormap),logScale:ue(n.logScale,wl.logScale),freqBins:U(n.freqBins,wl.freqBins,16,128,!0),dynamicRange:U(n.dynamicRange,wl.dynamicRange,20,100),palette:ge(n.palette,wl.palette)},{colormap:i,logScale:o,freqBins:s,dynamicRange:c,palette:d}=r,p=e.width,h=e.height,g=xl[i]||xl[bl.VIRIDIS],_=St(h,s);if(q()&&h<=4096&&r._webglAcceleration!==!1){let t=d.name===`nearest`,n=t?d.options?.levels??256:256,r=yl(e,p,h,_,o,c,g,n);if(r){let e=t?r:f(r,p,h,d);if(e)return v(`Spectrogram`,`WebGL2`,`${i} bins=${_} log=${o}${t?``:`+palettePass`}`),e}}let y=l(e,!1),b=e.getContext(`2d`),x=y.getContext(`2d`);if(!b||!x)return e;let S=b.getImageData(0,0,p,h).data,C=new Uint8ClampedArray(S.length),w=new Float32Array(h),T=0;for(let e=0;e<h;e+=1)w[e]=Sn(e,h),T+=w[e];for(let e=0;e<p;e++){let t=new Float32Array(h);for(let n=0;n<h;n++){let r=W(e,n,p);t[n]=(.2126*S[r]+.7152*S[r+1]+.0722*S[r+2])/255*(S[r+3]/255)}let n=new Float32Array(_);for(let e=0;e<_;e++){let r=0,i=0;for(let n=0;n<h;n++){let a=2*Math.PI*e*n/h,o=t[n]*w[n];r+=o*Math.cos(a),i-=o*Math.sin(a)}n[e]=ye(r,i,T,e,h,c)}for(let t=0;t<h;t++){let r=n[et(t,h,_,o)],[i,s,c]=Sl(g,r),l=W(e,t,p),f=u(d,m(i,s,c,S[l+3]),d.options,!1);a(C,l,f[0],f[1],f[2],S[l+3])}}return x.putImageData(new ImageData(C,p,h),0,0),y},optionTypes:Cl,options:wl,defaults:wl,description:`Spatial-frequency spectrogram treating each image column as a Hann-windowed signal with fixed-reference dB magnitude and linear or log frequency spacing`});let El=null;const eu=(e,t,n,r,i,a,o,s)=>{let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>El||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_strength;
uniform float u_centerX;
uniform float u_centerY;
uniform float u_radius;
uniform float u_levels;

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  // JS-y for identical math to the CPU reference.
  float y = u_res.y - 1.0 - floor(px.y);

  float cx = u_res.x * u_centerX;
  float cy = u_res.y * u_centerY;
  float effectR = u_radius * max(u_res.x, u_res.y) * 0.5;

  float dx = x - cx;
  float dy = y - cy;
  float dist = sqrt(dx * dx + dy * dy);

  vec2 samplePx;
  if (dist >= effectR || effectR < 1.0) {
    samplePx = vec2(x, y);
  } else {
    float normDist = dist / effectR;
    float pinched = pow(normDist, 1.0 - u_strength);
    float newDist = pinched * effectR;
    float scale = dist > 0.0 ? newDist / dist : 1.0;
    float sx = clamp(cx + dx * scale, 0.0, u_res.x - 1.0);
    float sy = clamp(cy + dy * scale, 0.0, u_res.y - 1.0);
    samplePx = vec2(sx, sy);
  }

  vec2 sampleUV = vec2((samplePx.x + 0.5) / u_res.x, 1.0 - (samplePx.y + 0.5) / u_res.y);
  vec4 sampled = texture(u_source, sampleUV);
  vec3 rgb = sampled.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, sampled.a);
}
`,[`u_source`,`u_res`,`u_strength`,`u_centerX`,`u_centerY`,`u_radius`,`u_levels`])})(l),f=z(l);X(u,t,n);let p=L(l,`pinch:source`,t,n);return A(l,p,e),l.bindTexture(l.TEXTURE_2D,p.tex),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MAG_FILTER,l.LINEAR),K(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform2f(d.prog.uniforms.u_res,t,n),l.uniform1f(d.prog.uniforms.u_strength,r),l.uniform1f(d.prog.uniforms.u_centerX,i),l.uniform1f(d.prog.uniforms.u_centerY,a),l.uniform1f(d.prog.uniforms.u_radius,o),l.uniform1f(d.prog.uniforms.u_levels,s)},f),B(u,t,n)},tu={strength:{type:G,range:[-1,1],step:.05,default:.5,desc:`Pinch (+) or bulge (-) intensity`},radius:{type:G,range:[.1,1.5],step:.05,default:.8,desc:`Affected area radius as fraction of image`},centerX:{type:G,range:[0,1],step:.01,default:.5,desc:`Horizontal center of distortion`},centerY:{type:G,range:[0,1],step:.01,default:.5,desc:`Vertical center of distortion`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},nu={strength:tu.strength.default,radius:tu.radius.default,centerX:tu.centerX.default,centerY:tu.centerY.default,palette:{...tu.palette.default,options:{levels:256}}};var ru=V({name:`Pinch`,func:(e,t=nu)=>{let{strength:n,radius:r,centerX:i,centerY:o,palette:s}=t,c=e.width,d=e.height;if(q()&&t._webglAcceleration!==!1){let t=s.name===`nearest`,a=t?s.options?.levels??256:256,l=eu(e,c,d,n,i,o,r,a);if(l){let e=t?l:f(l,c,d,s);if(e)return v(`Pinch`,`WebGL2`,`strength=${n} radius=${r}${t?``:`+palettePass`}`),e}}let p=l(e,!1),h=e.getContext(`2d`),g=p.getContext(`2d`);if(!h||!g)return e;let _=h.getImageData(0,0,c,d).data,y=new Uint8ClampedArray(_.length),b=c*i,x=d*o,S=r*Math.max(c,d)/2;for(let e=0;e<d;e++)for(let t=0;t<c;t++){let r=t-b,i=e-x,o=Math.sqrt(r*r+i*i),l=W(t,e,c);if(o>=S||S<1){a(y,l,_[l],_[l+1],_[l+2],_[l+3]);continue}let f=(o/S)**(1-n)*S,p=o>0?f/o:1,h=b+r*p,g=x+i*p,v=Math.floor(h),C=Math.floor(g),w=h-v,T=g-C,E=e=>{let t=(t,n)=>_[W(Math.max(0,Math.min(c-1,t)),Math.max(0,Math.min(d-1,n)),c)+e];return t(v,C)*(1-w)*(1-T)+t(v+1,C)*w*(1-T)+t(v,C+1)*(1-w)*T+t(v+1,C+1)*w*T},D=u(s,m(Math.round(E(0)),Math.round(E(1)),Math.round(E(2)),Math.round(E(3))),s.options,!1);a(y,l,D[0],D[1],D[2],Math.round(E(3)))}return g.putImageData(new ImageData(y,c,d),0,0),p},optionTypes:tu,options:nu,defaults:nu});const iu=(e,t=0)=>Number.isFinite(e)?e:t,au=e=>Math.min(1,Math.max(0,iu(e))),ou=e=>Math.min(8,Math.max(0,Math.round(au(e)*3))),su=(e,t,n)=>{let r=Math.max(1,Math.round(iu(t,1))),i=Math.max(0,Math.round(iu(e))),a=Math.max(0,iu(n))*(.5+.5*i/Math.max(1,r-1)),o=i*2.399963229728653+.41;return[Math.round(Math.cos(o)*a),Math.round(Math.sin(o)*a)]},cu=(e,t,n)=>{let r=Math.imul(Math.floor(e),521288629)^Math.imul(Math.floor(t),0x5f356495)^Math.imul(n|0,0x6c8e9cf5);return(((r=Math.imul(r^r>>>16,73244475))^r>>>16)>>>0)/4294967296},lu=e=>e*e*(3-2*e),uu=(e,t,n)=>{let r=Math.floor(e),i=Math.floor(t),a=lu(e-r),o=lu(t-i),s=cu(r,i,n)*(1-a)+cu(r+1,i,n)*a,c=cu(r,i+1,n)*(1-a)+cu(r+1,i+1,n)*a;return s*(1-o)+c*o},du=(e,t,n)=>{let r=iu(e),i=iu(t),a=Math.round(iu(n));return Math.min(.5,Math.max(-.5,(uu(r/3.5,i/3.5,a)-.5)*.65+(uu(r/13+17,i/11+29,a+11)-.5)*.35))},fu=(e,t,n,r,i,a)=>{let o=au(e+iu(a));if(o<=0)return!1;if(o>=1)return!0;let s=Math.max(1,iu(r,1)),c=iu(i)*Math.PI/180,l=(iu(t)*Math.cos(c)+iu(n)*Math.sin(c))/s,u=(-iu(t)*Math.sin(c)+iu(n)*Math.cos(c))/s,d=l-Math.floor(l)-.5,f=u-Math.floor(u)-.5;return Math.min(1,4*(d*d+f*f))<o},pu={color1:{type:E,default:xt.RISOGRAPH[1].slice(0,3),desc:`First ink color`},color2:{type:E,default:xt.RISOGRAPH[2].slice(0,3),desc:`Second ink color`},color3:{type:E,default:xt.RISOGRAPH[4].slice(0,3),desc:`Third ink color`},color4:{type:E,default:xt.RISOGRAPH[3].slice(0,3),desc:`Fourth ink color`},layers:{type:G,range:[2,4],step:1,default:3,desc:`Number of ink layers to print`},misregistration:{type:G,range:[0,20],step:1,default:5,desc:`Print alignment error in pixels`},grain:{type:G,range:[0,1],step:.01,default:.25,desc:`Paper texture grain amount`},palette:{type:J,default:s,desc:`Optional palette applied after the fixed spot-ink layers`}},mu={color1:pu.color1.default,color2:pu.color2.default,color3:pu.color3.default,color4:pu.color4.default,layers:pu.layers.default,misregistration:pu.misregistration.default,grain:pu.grain.default,palette:{...pu.palette.default,options:{levels:256}}};let hu=null;var gu=V({name:`Risograph (multi-layer)`,func:(e,t=mu)=>{let{color1:n,color2:r,color3:i,color4:o,layers:s,misregistration:c,grain:d,palette:p}={...mu,...t},h=e.width,g=e.height,_=[n,r,i,o],y=[];for(let e=0;e<s;e++)y.push(su(e,s,c));for(;y.length<4;)y.push([0,0]);if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:n,canvas:r}=t,i=(e=>hu||={riso:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_layers;
uniform float u_grain;
uniform vec3  u_inkColor[4];
uniform vec2  u_inkOffset[4];

float hash(vec2 p, float s) {
  p = fract(p * vec2(443.897, 441.423) + s);
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

float vnoise(vec2 p, float layer) {
  vec2 i = floor(p), f = fract(p);
  float a = hash(i, layer);
  float b = hash(i + vec2(1.0, 0.0), layer);
  float c = hash(i + vec2(0.0, 1.0), layer);
  float d = hash(i + vec2(1.0, 1.0), layer);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float stencilVariation(vec2 p, float layer) {
  return clamp((vnoise(p / 3.5, layer) - 0.5) * 0.65
    + (vnoise(p / vec2(13.0, 11.0) + vec2(17.0, 29.0), layer + 11.0) - 0.5) * 0.35,
    -0.5, 0.5);
}

float lum(vec3 c) { return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; }

vec3 samplePx(float sx, float sy) {
  float cx = clamp(floor(sx + 0.5), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy + 0.5), 0.0, u_res.y - 1.0);
  vec2 uv = vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y);
  return texture(u_source, uv).rgb;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  vec3 rgb = vec3(245.0, 240.0, 235.0) / 255.0;

  for (int li = 0; li < 4; li++) {
    if (li >= u_layers) break;
    float thresh = (float(li) + 1.0) / (float(u_layers) + 1.0);
    vec2 off = u_inkOffset[li];
    float sx = x - off.x;
    float sy = y - off.y;
    if (sx < 0.0 || sx >= u_res.x || sy < 0.0 || sy >= u_res.y) continue;
    float l = lum(samplePx(sx, sy));
    float bandDist = abs(l - thresh);
    if (bandDist > 0.3) continue;

    float intensity = max(0.0, (0.3 - bandDist) / 0.3) * 0.7;
    float n = u_grain > 0.0 ? stencilVariation(vec2(x, y), float(li)) * u_grain * 0.3 : 0.0;
    float ink = clamp(intensity + n, 0.0, 1.0);

    rgb = rgb * (1.0 - ink) + u_inkColor[li] * ink;
  }
  vec2 sourceUv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  fragColor = vec4(clamp(rgb, 0.0, 1.0), texture(u_source, sourceUv).a);
}
`,[`u_source`,`u_res`,`u_layers`,`u_grain`,`u_inkColor`,`u_inkOffset`])})(n),a=z(n);X(r,h,g);let o=L(n,`risographMulti:source`,h,g);A(n,o,e);let c=/* @__PURE__ */ new Float32Array(12),l=/* @__PURE__ */ new Float32Array(8);for(let e=0;e<4;e++){let t=_[e]??[0,0,0];c[e*3]=t[0]/255,c[e*3+1]=t[1]/255,c[e*3+2]=t[2]/255,l[e*2]=y[e][0],l[e*2+1]=y[e][1]}K(n,null,h,g,i.riso,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,o.tex),n.uniform1i(i.riso.uniforms.u_source,0),n.uniform2f(i.riso.uniforms.u_res,h,g),n.uniform1i(i.riso.uniforms.u_layers,s),n.uniform1f(i.riso.uniforms.u_grain,d),n.uniform3fv(i.riso.uniforms.u_inkColor,c),n.uniform2fv(i.riso.uniforms.u_inkOffset,l)},a);let u=B(r,h,g);if(u){let e=Z(p),t=e?u:f(u,h,g,p);if(t)return v(`Risograph (multi-layer)`,`WebGL2`,`layers=${s}${e?``:`+palettePass`}`),t}}}O(`Risograph (multi-layer)`,!1,`fallback JS`);let b=l(e,!1),x=e.getContext(`2d`),S=b.getContext(`2d`);if(!x||!S)return e;let C=x.getImageData(0,0,h,g).data,w=new Uint8ClampedArray(C.length),T=new Float32Array(h*g);for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=W(t,e,h);T[e*h+t]=(.2126*C[n]+.7152*C[n+1]+.0722*C[n+2])/255}for(let e=0;e<w.length;e+=4)w[e]=245,w[e+1]=240,w[e+2]=235,w[e+3]=C[e+3];let E=_.slice(0,s),D=E.map((e,t)=>(t+1)/(E.length+1));for(let e=0;e<E.length;e++){let t=E[e],n=D[e],[r,i]=y[e];for(let a=0;a<g;a++)for(let o=0;o<h;o++){let s=o-r,c=a-i;if(s<0||s>=h||c<0||c>=g)continue;let l=T[c*h+s],u=Math.abs(l-n);if(u>.3)continue;let f=Math.max(0,(.3-u)/.3)*.7,p=d>0?du(o,a,e)*d*.3:0,m=Math.max(0,Math.min(1,f+p)),_=W(o,a,h);w[_]=Math.round(w[_]*(1-m)+t[0]*m),w[_+1]=Math.round(w[_+1]*(1-m)+t[1]*m),w[_+2]=Math.round(w[_+2]*(1-m)+t[2]*m)}}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=W(t,e,h),r=u(p,m(w[n],w[n+1],w[n+2],C[n+3]),p.options,!1);a(w,n,r[0],r[1],r[2],C[n+3])}return S.putImageData(new ImageData(w,h,g),0,0),b},optionTypes:pu,options:mu,defaults:mu,description:`Fixed multi-master stencil print with balanced registration offsets and correlated emulsion-ink variation`});let _u=null;const vu=(e,t,n,r,i,a,o,s)=>{let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>_u||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_dotSize;
uniform float u_screenAngle;
uniform float u_yellowing;
uniform float u_foldCrease;
uniform float u_inkSmear;

float mulberryFirst(int seed) {
  uint s = uint(seed) + 0x6D2B79F5u;
  uint t = (s ^ (s >> 15u)) * (1u | s);
  t = ((t ^ (t >> 7u)) * (61u | t)) ^ t;
  t = t ^ (t >> 14u);
  return float(t) / 4294967296.0;
}

float sampleLuma(float sx, float sy) {
  float x = clamp(sx, 0.0, u_res.x - 1.0);
  float y = clamp(sy, 0.0, u_res.y - 1.0);
  vec3 c = texture(u_source, vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y)).rgb;
  return c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722;
}

vec2 rotatePoint(vec2 point, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return mat2(c, -s, s, c) * point;
}

float sampleCellLuma(vec2 gridCentre, float angle) {
  float total = 0.0;
  for (int sy = -1; sy <= 1; sy++) {
    for (int sx = -1; sx <= 1; sx++) {
      vec2 gridSample = gridCentre + vec2(float(sx), float(sy)) * u_dotSize / 3.0;
      vec2 sourceSample = rotatePoint(gridSample, -angle) + u_res * 0.5;
      total += sampleLuma(sourceSample.x, sourceSample.y);
    }
  }
  return total / 9.0;
}

void main() {
  vec2 ppx = v_uv * u_res;
  float jsX = floor(ppx.x);
  float jsY = u_res.y - 1.0 - floor(ppx.y);
  float angle = radians(u_screenAngle);
  vec2 gridPoint = rotatePoint(vec2(jsX, jsY) - u_res * 0.5, angle);

  vec3 paper = vec3(
    floor(240.0 - u_yellowing * 20.0 + 0.5),
    floor(235.0 - u_yellowing * 30.0 + 0.5),
    floor(220.0 - u_yellowing * 60.0 + 0.5)
  );
  vec3 outRgb = paper;

  // Check 9 candidate cells: the containing cell and its 8 neighbours.
  float own_cx = floor(gridPoint.x / u_dotSize) * u_dotSize;
  float own_cy = floor(gridPoint.y / u_dotSize) * u_dotSize;
  for (int iy = -1; iy <= 1; iy++) {
    for (int ix = -1; ix <= 1; ix++) {
      float cx = own_cx + float(ix) * u_dotSize;
      float cy = own_cy + float(iy) * u_dotSize;
      vec2 gridCentre = vec2(cx, cy) + u_dotSize * 0.5;
      float lum = sampleCellLuma(gridCentre, angle);
      float darkness = 1.0 - lum;
      float dotR = (u_dotSize * 0.5) * sqrt(max(0.0, darkness));
      if (dotR < 0.3) continue;

      int seed1 = int(cx) * 31 + int(cy) * 997 + 42;
      int seed2 = int(cx) * 101 + int(cy) * 211 + 1337;
      float r1 = mulberryFirst(seed1);
      float r2 = mulberryFirst(seed2);
      float smearX = u_inkSmear > 0.0 ? (r1 - 0.5) * u_inkSmear * 3.0 : 0.0;
      float smearY = u_inkSmear > 0.0 ? (r2 - 0.5) * u_inkSmear * 3.0 : 0.0;
      float centreX = gridCentre.x + smearX;
      float centreY = gridCentre.y + smearY;

      float dx = gridPoint.x - centreX;
      float dy = gridPoint.y - centreY;
      float dist = sqrt(dx * dx + dy * dy);
      if (dist > dotR) continue;

      float ink = min(1.0, (dotR - dist) / 1.5 + 0.3);
      outRgb = outRgb * (1.0 - ink) + vec3(20.0) * ink;
    }
  }

  // Fold creases at the centre cross.
  if (u_foldCrease > 0.0) {
    float creaseDarken = u_foldCrease * 40.0;
    float distH = abs(jsY - u_res.y * 0.5);
    float distV = abs(jsX - u_res.x * 0.5);
    float crease = max(0.0, 1.0 - min(distH, distV) / 8.0) * creaseDarken;
    outRgb = max(vec3(0.0), outRgb - floor(crease + 0.5));
  }

  outRgb = clamp(floor(outRgb + 0.5), 0.0, 255.0);
  fragColor = vec4(outRgb / 255.0, texture(u_source, v_uv).a);
}
`,[`u_source`,`u_res`,`u_dotSize`,`u_screenAngle`,`u_yellowing`,`u_foldCrease`,`u_inkSmear`])})(l),f=z(l);X(u,t,n);let p=L(l,`newspaper:source`,t,n);return A(l,p,e),K(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform2f(d.prog.uniforms.u_res,t,n),l.uniform1f(d.prog.uniforms.u_dotSize,r),l.uniform1f(d.prog.uniforms.u_screenAngle,i),l.uniform1f(d.prog.uniforms.u_yellowing,a),l.uniform1f(d.prog.uniforms.u_foldCrease,o),l.uniform1f(d.prog.uniforms.u_inkSmear,s)},f),B(u,t,n)},yu={dotSize:{type:G,range:[3,16],step:1,default:6,label:`Screen pitch`,desc:`Spacing of the newspaper halftone screen in pixels`},screenAngle:{type:G,range:[-90,90],step:1,default:45,desc:`Halftone screen angle in degrees — 45° is traditional for monochrome photographs`},yellowing:{type:G,range:[0,1],step:.05,default:.4,desc:`Aged newsprint yellowing`},foldCrease:{type:G,range:[0,1],step:.05,default:.3,desc:`Visible fold crease intensity`},inkSmear:{type:G,range:[0,1],step:.05,default:.2,desc:`Fixed per-dot displacement from ink spread and paper roughness`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},bu={dotSize:yu.dotSize.default,screenAngle:yu.screenAngle.default,yellowing:yu.yellowing.default,foldCrease:yu.foldCrease.default,inkSmear:yu.inkSmear.default,palette:{...yu.palette.default,options:{levels:256}}};var xu=V({name:`Newspaper`,func:(e,t=bu)=>{let{dotSize:n=bu.dotSize,screenAngle:r=bu.screenAngle,yellowing:i=bu.yellowing,foldCrease:a=bu.foldCrease,inkSmear:o=bu.inkSmear,palette:s=bu.palette}=t,c=e.width,l=e.height,u=vu(e,c,l,n,r,i,a,o);if(!u)return e;let d=Z(s),p=d?u:f(u,c,l,s);return v(`Newspaper`,`WebGL2`,`dotSize=${n}${d?``:`+palettePass`}`),p??e},optionTypes:yu,options:bu,defaults:bu,description:`Static monochrome newsprint screening with a 45° dot lattice, local tone sampling, paper yellowing, and fixed ink displacement`,requiresGL:!0});const Su=(e,t=0)=>Number.isFinite(e)?e:t,Cu=e=>Math.min(1,Math.max(0,Su(e))),wu=(e,t,n,r)=>{let i=Cu(r),a=Cu(e),o=Cu(t),s=a*(1-i*.72)+o*i*.72,c=Cu(s+(s-.5)*i*.18),l=1/Math.max(.25,Su(n,1)),u=Math.min(1,Math.abs(c*2-1));return Cu(.5+Math.sign(c-.5)*.5*u**l)},Tu=(e,t,n)=>{let r=Math.max(0,Su(e))*Math.max(0,Su(n)),i=Math.max(1,Su(t,1))*.45;return Math.min(r,i)},Eu={contrast:{type:G,range:[.75,3],step:.05,default:1.55,desc:`Xerographic density contrast without discrete posterization`},edgeDarken:{type:G,range:[0,1],step:.05,default:.3,desc:`Toner buildup along high-contrast detail edges`},speckle:{type:G,range:[0,1],step:.01,default:.08,desc:`Fixed toner deposits in light areas and transfer voids in dense areas`},generationLoss:{type:G,range:[0,1],step:.05,default:.25,desc:`Copy-of-a-copy detail loss and progressive density buildup`},palette:{type:J,default:s,desc:`Output toner and paper palette`}},ed={contrast:Eu.contrast.default,edgeDarken:Eu.edgeDarken.default,speckle:Eu.speckle.default,generationLoss:Eu.generationLoss.default,palette:{...Eu.palette.default,options:{levels:256}}};let td=null;const nd=(e,t,n=0)=>{let r=Math.imul(e+n,521288629)^Math.imul(t-n,0x5f356495);return(((r=Math.imul(r^r>>>16,73244475))^r>>>16)>>>0)/4294967296};var rd=V({name:`Photocopier`,func:(e,t=ed)=>{let{contrast:n,edgeDarken:r,speckle:i,generationLoss:o,palette:s}={...ed,...t},c=e.width,d=e.height;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:a,canvas:l}=t,u=(e=>td||={pc:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_contrast;
uniform float u_edgeDarken;
uniform float u_speckle;
uniform float u_generationLoss;
uniform float u_levels;

float hash(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

float lum(vec3 c) { return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; }

vec3 samplePx(float sx, float sy) {
  float cx = clamp(floor(sx), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy), 0.0, u_res.y - 1.0);
  vec2 uv = vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y);
  return texture(u_source, uv).rgb;
}

float generationTone(float source, float localMean) {
  float softened = mix(source, localMean, u_generationLoss * 0.72);
  float denser = clamp(softened + (softened - 0.5) * u_generationLoss * 0.18, 0.0, 1.0);
  float distance = min(1.0, abs(denser * 2.0 - 1.0));
  return clamp(0.5 + sign(denser - 0.5) * 0.5 * pow(distance, 1.0 / max(0.25, u_contrast)), 0.0, 1.0);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 self = texture(u_source, suv);

  float sourceLuma = lum(self.rgb);
  float radius = 1.0 + floor(u_generationLoss * 2.0 + 0.5);
  float localMean = (sourceLuma
    + lum(samplePx(x - radius, y))
    + lum(samplePx(x + radius, y))
    + lum(samplePx(x, y - radius))
    + lum(samplePx(x, y + radius))) * 0.2;
  float l = generationTone(sourceLuma, localMean);

  if (u_edgeDarken > 0.0 && x > 0.0 && x < u_res.x - 1.0 && y > 0.0 && y < u_res.y - 1.0) {
    float a = lum(samplePx(x - 1.0, y - 1.0));
    float b = lum(samplePx(x,       y - 1.0));
    float c = lum(samplePx(x + 1.0, y - 1.0));
    float d = lum(samplePx(x - 1.0, y      ));
    float f = lum(samplePx(x + 1.0, y      ));
    float g = lum(samplePx(x - 1.0, y + 1.0));
    float h = lum(samplePx(x,       y + 1.0));
    float iv = lum(samplePx(x + 1.0, y + 1.0));
    float gx = -a - 2.0 * d - g + c + 2.0 * f + iv;
    float gy = -a - 2.0 * b - c + g + 2.0 * h + iv;
    float edge = sqrt(gx * gx + gy * gy) / 5.66;
    l = max(0.0, l - edge * u_edgeDarken);
  }

  float artifact = clamp(u_speckle, 0.0, 1.0);
  float depositGate = hash(vec2(x + 17.0, y + 31.0));
  float voidGate = hash(vec2(x + 73.0, y + 11.0));
  float density = 1.0 - l;
  if (depositGate < artifact * 0.16 * (0.25 + 0.75 * l)) {
    l -= artifact * (0.08 + 0.34 * hash(vec2(x + 5.0, y + 97.0)));
  }
  if (voidGate < artifact * 0.12 * (0.2 + 0.8 * density)) {
    l += artifact * (0.06 + 0.3 * hash(vec2(x + 109.0, y + 43.0)));
  }
  l = clamp(l, 0.0, 1.0);

  vec3 rgb = vec3(l);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), self.a);
}
`,[`u_source`,`u_res`,`u_contrast`,`u_edgeDarken`,`u_speckle`,`u_generationLoss`,`u_levels`])})(a),p=z(a);X(l,c,d);let m=L(a,`photocopier:source`,c,d);A(a,m,e),K(a,null,c,d,u.pc,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,m.tex),a.uniform1i(u.pc.uniforms.u_source,0),a.uniform2f(u.pc.uniforms.u_res,c,d),a.uniform1f(u.pc.uniforms.u_contrast,n),a.uniform1f(u.pc.uniforms.u_edgeDarken,r),a.uniform1f(u.pc.uniforms.u_speckle,i),a.uniform1f(u.pc.uniforms.u_generationLoss,o);let e=Z(s),t=s.options;a.uniform1f(u.pc.uniforms.u_levels,e?t?.levels??256:256)},p);let h=B(l,c,d);if(h){let e=Z(s),t=e?h:f(h,c,d,s);if(t)return v(`Photocopier`,`WebGL2`,`contrast=${n}${e?``:`+palettePass`}`),t}}}O(`Photocopier`,!1,`fallback JS`);let p=l(e,!1),h=e.getContext(`2d`),g=p.getContext(`2d`);if(!h||!g)return e;let _=h.getImageData(0,0,c,d).data,y=new Uint8ClampedArray(_.length),b=new Float32Array(c*d);for(let e=0;e<d;e++)for(let t=0;t<c;t++){let n=W(t,e,c);b[e*c+t]=.2126*_[n]+.7152*_[n+1]+.0722*_[n+2]}for(let e=0;e<d;e++)for(let t=0;t<c;t++){let l=W(t,e,c),f=b[e*c+t]/255,p=1+Math.round(o*2),h=b[e*c+Math.max(0,t-p)]/255,g=b[e*c+Math.min(c-1,t+p)]/255,v=b[Math.max(0,e-p)*c+t]/255,x=b[Math.min(d-1,e+p)*c+t]/255,S=wu(f,(f+h+g+v+x)/5,n,o);if(r>0&&t>0&&t<c-1&&e>0&&e<d-1){let n=-b[(e-1)*c+(t-1)]-2*b[e*c+(t-1)]-b[(e+1)*c+(t-1)]+b[(e-1)*c+(t+1)]+2*b[e*c+(t+1)]+b[(e+1)*c+(t+1)],i=-b[(e-1)*c+(t-1)]-2*b[(e-1)*c+t]-b[(e-1)*c+(t+1)]+b[(e+1)*c+(t-1)]+2*b[(e+1)*c+t]+b[(e+1)*c+(t+1)],a=Math.sqrt(n*n+i*i)/1440;S-=a*r,S=Math.max(0,S)}let C=Math.min(1,i),w=1-S;nd(t,e,17)<C*.16*(.25+.75*S)&&(S-=C*(.08+.34*nd(t,e,5))),nd(t,e,73)<C*.12*(.2+.8*w)&&(S+=C*(.06+.3*nd(t,e,109))),S=Math.max(0,Math.min(1,S));let T=Math.round(S*255),E=u(s,m(T,T,T,_[l+3]),s.options,!1);a(y,l,E[0],E[1],E[2],_[l+3])}return g.putImageData(new ImageData(y,c,d),0,0),p},optionTypes:Eu,options:ed,defaults:ed,description:`Fixed-sheet xerographic copy with continuous density transfer, edge toner, background scatter, and transfer voids`});const id={spread:{type:G,range:[0,50],step:1,default:15,desc:`Max random scatter distance in pixels`},threshold:{type:G,range:[0,200],step:1,default:50,desc:`Edge strength required to trigger scatter`},density:{type:G,range:[0,1],step:.05,default:.7,desc:`Fraction of edge pixels that scatter`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:10,desc:`Preview animation frame rate`},animate:{type:re,label:`Animate`,toggle:!0,desc:`Start or stop frame-varying edge-pixel scattering`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||10)}},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},ad={spread:id.spread.default,threshold:id.threshold.default,density:id.density.default,animSpeed:id.animSpeed.default,palette:{...id.palette.default,options:{levels:256}}},od=e=>{let t=Int32Array.of(e);return()=>{let e=t[0]+=0x6d2b79f5,n=Math.imul(e^e>>>15,1|e);return(((n=n+Math.imul(n^n>>>7,61|n)^n)^n>>>14)>>>0)/4294967296}};var sd=V({name:`Pixel Scatter`,func:(e,t=ad)=>{let{spread:n,threshold:r,density:i,palette:a}=t,o=t._frameIndex||0,s=l(e,!1),c=e.getContext(`2d`),u=s.getContext(`2d`);if(!c||!u)return e;let d=e.width,f=e.height,p=c.getImageData(0,0,d,f),m=p.data,h=new Uint32Array(m.buffer,m.byteOffset,d*f),g=od(o*7919+31337),_=D(m,d,f),v=ee(e,m,a,t),y=new Uint32Array(v.slice().buffer),b=r*r;for(let e=1;e<f-1;e++)for(let t=1;t<d-1;t++){let r=e*d+t,a=_[r-d-1],o=_[r-d+1],s=_[r+d-1],c=_[r+d+1],l=o-a+2*(_[r+1]-_[r-1])+c-s,u=s-a+2*(_[r+d]-_[r-d])+c-o,p=l*l+u*u;if(p<b)continue;let m=Math.sqrt(p);if(g()>i)continue;let v=m/255*n*(.5+g()*.5);if(m===0){h[r]=y[r];continue}let x=Math.round(l/m*v),S=Math.round(u/m*v),C=Math.max(0,Math.min(d-1,t+x)),w=Math.max(0,Math.min(f-1,e+S));h[w*d+C]=y[r]}return u.putImageData(p,0,0),s},optionTypes:id,options:ad,defaults:ad,temporal:!0,noGL:`Pixels land on others in turn, and the last one stays. A shader would have to look for the last of all the pixels around that could land on each one.`});const cd=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_cell;         // placement grid cell size in pixels
uniform float u_dotRadius;    // constant dot radius in pixels
uniform vec3  u_inkColor;
uniform vec3  u_paperColor;

${mr}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 srcRGBA = texture(u_source, suv);

  float myCellX = floor(x / u_cell);
  float myCellY = floor(y / u_cell);
  int reach = int(ceil(max(u_dotRadius / u_cell, 0.8))) + 1;

  float ink = 0.0;
  for (int dy = -6; dy <= 6; dy++) {
    if (dy < -reach || dy > reach) continue;
    for (int dx = -6; dx <= 6; dx++) {
      if (dx < -reach || dx > reach) continue;
      vec2 cell = vec2(myCellX + float(dx), myCellY + float(dy));

      // Local darkness sampled at the cell centre.
      float sampleX = clamp(cell.x * u_cell + u_cell * 0.5, 0.0, u_res.x - 1.0);
      float sampleY = clamp(cell.y * u_cell + u_cell * 0.5, 0.0, u_res.y - 1.0);
      vec2 csuv = vec2((sampleX + 0.5) / u_res.x, 1.0 - (sampleY + 0.5) / u_res.y);
      float darkness = 1.0 - pm_luma(texture(u_source, csuv).rgb);

      // Density modulation: the cell inks iff darkness beats its threshold,
      // so P(inked) = darkness. Constant radius throughout.
      float threshold = mix(fract(52.9829189 * fract(dot(cell + 400.0, vec2(0.06711056, 0.00583715)))), hash(cell), 0.12);
      if (darkness <= threshold) continue;

      float jx = 0.5 + (hash(cell + vec2(19.3, 7.1)) - 0.5) * 0.8;
      float jy = 0.5 + (hash(cell + vec2(3.7, 41.9)) - 0.5) * 0.8;
      vec2 dotPos = vec2(cell.x * u_cell + jx * u_cell, cell.y * u_cell + jy * u_cell);
      float dist = length(vec2(x, y) - dotPos);
      ink = max(ink, pm_lineCoverage(dist, mix(u_dotRadius, max(u_dotRadius, u_cell * 0.8), smoothstep(0.55, 1.0, darkness)), 0.75));
    }
  }

  vec3 rgb = mix(u_paperColor, u_inkColor, ink);
  fragColor = vec4(rgb, srcRGBA.a);
}
`;let ld=null;const ud=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>ld||={prog:H(e,cd,[`u_source`,`u_res`,`u_cell`,`u_dotRadius`,`u_inkColor`,`u_paperColor`])})(c),d=z(c);X(l,t,n);let f=L(c,`stipple:source`,t,n);A(c,f,e);let p=Math.max(1,r),m=hr(i);return K(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.prog.uniforms.u_source,0),c.uniform2f(u.prog.uniforms.u_res,t,n),c.uniform1f(u.prog.uniforms.u_cell,p),c.uniform1f(u.prog.uniforms.u_dotRadius,m),c.uniform3f(u.prog.uniforms.u_inkColor,a[0]/255,a[1]/255,a[2]/255),c.uniform3f(u.prog.uniforms.u_paperColor,o[0]/255,o[1]/255,o[2]/255)},d),B(l,t,n)},dd={density:{type:G,range:[1,20],step:1,default:3,desc:`Dot spacing — lower = denser stippling`},maxDotSize:{type:G,range:[1,8],step:.5,default:2,desc:`Size of a dot. In deep shade they grow until they meet`},inkColor:{type:E,default:[0,0,0],desc:`Stipple dot color`},paperColor:{type:E,default:[255,250,240],desc:`Background paper color`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},fd={density:dd.density.default,maxDotSize:dd.maxDotSize.default,inkColor:dd.inkColor.default,paperColor:dd.paperColor.default,palette:{...dd.palette.default,options:{levels:256}}};var pd=V({name:`Stipple`,func:(e,t=fd)=>{let{density:n,maxDotSize:r,inkColor:i,paperColor:a,palette:o}=t,s=e.width,c=e.height,l=ud(e,s,c,n,r,i,a);if(!l)return e;let u=Z(o),d=u?l:f(l,s,c,o);return v(`Stipple`,`WebGL2`,`density=${n} max=${r}${u?``:`+palettePass`}`),d??e},optionTypes:dd,options:fd,defaults:fd,requiresGL:!0});const md=vt({name:`Pencil Sketch`,description:`A drawing in pencil: loose outlines, and lines that cross where it is dark`,shader:`
/** How dark the drawing should be here, from 0 for bare paper to 1. */
float shadeAt(vec2 p, float r) {
  float l = lum(src(p)) * 2.0;
  for (int i = 0; i < 6; i++) l += lum(src(p + vec2(cos(float(i) * 1.0472), sin(float(i) * 1.0472)) * r));
  float d = clamp(1.0 - l / 8.0, 0.0, 1.0);
  return clamp(0.4 + (d - 0.48) * (0.45 + 0.5 * u_contrast), 0.0, 1.0);
}
/**
 * Shading as a hand does it: patches of quick lines, each patch from one position of the wrist.
 * Lines sway, end where they like, and are pressed harder where it is dark.
 */
float hatch(vec2 p, float gap, float size, float seed, float lean, float from, float to, float dark) {
  float press = smoothstep(from, to, dark);
  if (press <= 0.0) return 0.0;
  vec2 base = floor(p / size);
  float bare = 1.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 id = base + vec2(x, y), j = hash2(id + seed);
    vec2 middle = (id + 0.2 + 0.6 * j) * size;
    float own = hash(id + seed + 5.0), angle = -0.85 + lean + (own - 0.5) * 0.55;
    // Lines lean towards the shape, as far as it is clear there.
    vec4 shape = flowAt(middle);
    vec2 along = (shape.rg * 2.0 - 1.0) * shape.b * 2.2 * u_follow, usual = vec2(cos(2.0 * angle), sin(2.0 * angle));
    float way = heading(middle);
    vec2 both = usual + vec2(cos(2.0 * way), sin(2.0 * way)) * length(along);
    angle = 0.5 * atan(both.y, both.x);
    vec2 q = turn(-angle) * (p - middle);
    q.y += q.x * q.x / size * (j.y - 0.5) * 0.5 + (noise(vec2(q.x / (gap * 11.0) + own * 50.0, q.y / (gap * 6.0))) - 0.5) * gap * 1.5;
    float row = floor(q.y / gap), r1 = hash(vec2(row, own * 91.0)), r2 = hash(vec2(row + 40.0, own * 57.0));
    float reach = size * (0.55 + 0.35 * r1), at = q.x - (r2 - 0.5) * size * 0.3;
    float ends = smoothstep(reach, reach * 0.55, abs(at)) * smoothstep(size * 0.75, size * 0.55, abs(q.y));
    if (ends <= 0.0) continue;
    float off = abs(fract(q.y / gap) - 0.5 + (r2 - 0.5) * 0.4) * gap;
    float width = mix(0.35, gap * 0.36, press) * (0.75 + 0.5 * r1);
    float weight = (0.35 + 0.65 * press) * (0.65 + 0.35 * r2) * (0.8 + 0.4 * noise(vec2(at / 9.0, row)));
    bare *= 1.0 - clamp(width - off + 0.5, 0.0, 1.0) * ends * weight;
  }
  return 1.0 - bare;
}
/** A contour drawn with a loose hand. */
float contour(vec2 p, float seed, float loose) {
  p += (vec2(fbm(p / 38.0 + seed), fbm(p / 38.0 + seed + 31.0)) - 0.5) * loose;
  float near = 0.0, wide = 0.0;
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 0.5236;
    vec2 d = vec2(cos(a), sin(a));
    wide += lum(src(p + d * ((i & 1) == 0 ? 5.0 : 3.0)));
    if ((i & 1) == 0) near += lum(src(p + d));
  }
  float edge = wide / 12.0 - near / 6.0;
  float pressure = 0.45 + 0.9 * noise(p / 27.0 + seed);
  return smoothstep(0.012, 0.085, edge) * clamp(pressure, 0.0, 1.0);
}
vec3 shade(vec2 p) {
  float gap = 2.0 + 10.0 / (u_strokeDensity + 1.0), size = gap * 11.0;
  float dark = shadeAt(p, gap);
  // Graphite rubbed into the paper, then three goes of lines, each across the last.
  float bare = 1.0 - 0.3 * smoothstep(0.2, 1.0, dark);
  bare *= 1.0 - 0.5 * hatch(p, gap, size, 1.0, 0.0, 0.12, 0.8, dark);
  bare *= 1.0 - 0.55 * hatch(p, gap * 0.9, size * 0.85, 20.0, 0.45, 0.42, 0.95, dark);
  bare *= 1.0 - 0.62 * hatch(p, gap * 0.8, size * 0.7, 45.0, -0.6, 0.66, 1.05, dark);
  bare *= 1.0 - u_outline * 0.85 * contour(p, 3.0, 3.0);
  bare *= 1.0 - u_outline * 0.45 * contour(p, 60.0, 9.0);
  float ink = 1.0 - bare;
  // It catches on the raised parts of the paper, and fills the hollows only where pressed.
  float tooth = noise(p * 0.8) * 0.55 + noise(p * 1.9 + 9.0) * 0.45;
  ink = clamp(ink * (1.0 + 0.45 * u_grain) - u_grain * 0.9 * tooth * (1.0 - 0.75 * ink * ink) * smoothstep(0.0, 0.25, ink), 0.0, 1.0);
  vec3 paper = u_paperColor * (1.0 - 0.05 * u_grain * (fbm(p / 3.0) - 0.3));
  return mix(paper, u_pencilColor, ink * 0.94);
}`,flow:!0,optionTypes:{strokeDensity:{type:G,range:[1,10],step:1,default:4,label:`Line density`,desc:`How close together the lines are`},contrast:{type:G,range:[.5,3],step:.1,default:1.5,desc:`How much darker the shade gets than the light`},outline:{type:G,range:[0,1],step:.05,default:.8,label:`Outlines`,desc:`How strongly the shapes are drawn around`},follow:{type:G,range:[0,1],step:.05,default:.5,label:`Follow shapes`,desc:`How much the lines run along the shapes instead of all one way`},grain:{type:G,range:[0,1],step:.05,default:.6,label:`Paper grain`,desc:`How rough the paper is`},pencilColor:{type:E,default:[58,57,62],desc:`Color of the pencil`},paperColor:{type:E,default:[250,248,242],desc:`Color of the paper`}}});var hd=V(md);let gd=null;const _d=(e,t,n,r,i,a,o,s)=>{let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>gd||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_dotSize;
uniform float u_levels;
uniform float u_satBoost;
uniform float u_screenAngle;
uniform vec3  u_paperColor;

void main() {
  vec4 source = texture(u_source, v_uv);
  vec3 src = source.rgb * 255.0;

  // Saturation boost around luma.
  float gray = 0.2126 * src.r + 0.7152 * src.g + 0.0722 * src.b;
  vec3 sat = clamp(gray + (src - gray) * u_satBoost, 0.0, 255.0);
  sat = floor(sat + 0.5);

  // Posterise.
  float step = 255.0 / (u_levels - 1.0);
  vec3 post = floor(floor(sat / step + 0.5) * step + 0.5);

  // Ben-Day dots. Tone controls printed area, not radius: circular dots
  // grow until theoretical contact at pi/4 coverage, then switch to
  // complementary circular paper holes so solid black is reachable.
  float lum = (0.2126 * post.r + 0.7152 * post.g + 0.0722 * post.b) / 255.0;
  float darkness = clamp(1.0 - lum, 0.0, 1.0);
  float pitch = max(1.0, u_dotSize);
  float radians = u_screenAngle * 0.017453292519943295;
  float cs = cos(radians);
  float sn = sin(radians);
  vec2 pixel = vec2(gl_FragCoord.x - 0.5, u_res.y - gl_FragCoord.y);
  vec2 centered = pixel - u_res * 0.5;
  vec2 screened = mat2(cs, -sn, sn, cs) * centered;
  vec2 local = mod(screened + pitch * 0.5, pitch);

  float inkCoverage;
  if (darkness <= 0.7853981633974483) {
    float radius = pitch * sqrt(darkness / 3.141592653589793);
    float distanceToDot = length(local - vec2(pitch * 0.5));
    float aa = max(fwidth(distanceToDot), 0.5);
    inkCoverage = radius <= 0.0
      ? 0.0
      : 1.0 - smoothstep(radius - aa, radius + aa, distanceToDot);
  } else {
    float radius = pitch * sqrt((1.0 - darkness) / 3.141592653589793);
    vec2 cornerDelta = min(local, vec2(pitch) - local);
    float distanceToHole = length(cornerDelta);
    float aa = max(fwidth(distanceToHole), 0.5);
    inkCoverage = radius <= 0.0
      ? 1.0
      : smoothstep(radius - aa, radius + aa, distanceToHole);
  }

  vec3 paper = clamp(u_paperColor / 255.0, 0.0, 1.0);
  vec3 outCol = mix(paper, post / 255.0, clamp(inkCoverage, 0.0, 1.0));
  fragColor = vec4(outCol, source.a);
}
`,[`u_source`,`u_res`,`u_dotSize`,`u_levels`,`u_satBoost`,`u_screenAngle`,`u_paperColor`])})(l),f=z(l);X(u,t,n);let p=L(l,`popArt:source`,t,n);return A(l,p,e),K(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform2f(d.prog.uniforms.u_res,t,n),l.uniform1f(d.prog.uniforms.u_dotSize,r),l.uniform1f(d.prog.uniforms.u_levels,i),l.uniform1f(d.prog.uniforms.u_satBoost,a),l.uniform1f(d.prog.uniforms.u_screenAngle,o),l.uniform3f(d.prog.uniforms.u_paperColor,s[0],s[1],s[2])},f),B(u,t,n)},vd={dotSize:{type:G,range:[3,16],step:1,default:6,label:`Screen pitch`,desc:`Spacing of the Ben-Day dot screen in pixels`},levels:{type:G,range:[2,8],step:1,default:4,desc:`Color posterization levels`},saturationBoost:{type:G,range:[1,3],step:.1,default:2,desc:`Vivid color saturation multiplier`},screenAngle:{type:G,range:[0,90],step:1,default:15,desc:`Rotation angle of the Ben-Day dot screen`},paperColor:{type:E,default:[255,248,235],desc:`Paper color visible between printed dots`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},yd={dotSize:vd.dotSize.default,levels:vd.levels.default,saturationBoost:vd.saturationBoost.default,screenAngle:vd.screenAngle.default,paperColor:vd.paperColor.default,palette:{...vd.palette.default,options:{levels:256}}};var bd=V({name:`Pop Art`,func:(e,t=yd)=>{let n=t.dotSize??yd.dotSize,r=t.levels??yd.levels,i=t.saturationBoost??yd.saturationBoost,a=t.screenAngle??yd.screenAngle,o=t.paperColor??yd.paperColor,s=t.palette??yd.palette,c=e.width,l=e.height,u=_d(e,c,l,n,r,i,a,[o[0],o[1],o[2]]);if(!u)return e;let d=Z(s),p=d?u:f(u,c,l,s);return v(`Pop Art`,`WebGL2`,`dotSize=${n} levels=${r}${d?``:`+palettePass`}`),p??e},optionTypes:vd,options:yd,defaults:yd,description:`Posterize color into an area-correct, rotatable Ben-Day screen on configurable paper`,requiresGL:!0});const xd={amplitude:{type:G,range:[1,50],step:1,default:10,desc:`Wave height in pixels`},wavelength:{type:G,range:[5,100],step:1,default:30,desc:`Distance between wave peaks`},centerX:{type:G,range:[0,1],step:.01,default:.5,desc:`Horizontal center of ripple origin`},centerY:{type:G,range:[0,1],step:.01,default:.5,desc:`Vertical center of ripple origin`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},Sd={amplitude:xd.amplitude.default,wavelength:xd.wavelength.default,centerX:xd.centerX.default,centerY:xd.centerY.default,palette:{...xd.palette.default,options:{levels:256}}};let Cd=null;var wd=V({name:`Ripple`,func:(e,t=Sd)=>{let{amplitude:n,wavelength:r,centerX:i,centerY:o,palette:s}=t,c=e.width,d=e.height,p=c*i,h=d*o;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:i,canvas:a}=t,o=(e=>Cd||={ripple:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_amplitude;
uniform float u_wavelength;
uniform vec2  u_center;
uniform float u_levels;

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  vec2 d = vec2(x, y) - u_center;
  float dist = length(d);
  vec2 src;
  if (dist < 1.0) {
    src = vec2(x, y);
  } else {
    float disp = sin(dist * 6.28318530718 / u_wavelength) * u_amplitude;
    src = vec2(x, y) + d / dist * disp;
  }
  src = clamp(src, vec2(0.0), u_res - vec2(1.0));
  vec2 suv = vec2((src.x + 0.5) / u_res.x, 1.0 - (src.y + 0.5) / u_res.y);
  vec4 c = texture(u_source, suv);
  vec3 rgb = c.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, c.a);
}
`,[`u_source`,`u_res`,`u_amplitude`,`u_wavelength`,`u_center`,`u_levels`])})(i),l=z(i);X(a,c,d);let u=L(i,`ripple:source`,c,d);A(i,u,e),K(i,null,c,d,o.ripple,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,u.tex),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.uniform1i(o.ripple.uniforms.u_source,0),i.uniform2f(o.ripple.uniforms.u_res,c,d),i.uniform1f(o.ripple.uniforms.u_amplitude,n),i.uniform1f(o.ripple.uniforms.u_wavelength,r),i.uniform2f(o.ripple.uniforms.u_center,p,h);let e=Z(s),t=s.options;i.uniform1f(o.ripple.uniforms.u_levels,e?t?.levels??256:256)},l);let m=B(a,c,d);if(m){let e=Z(s),t=e?m:f(m,c,d,s);if(t)return v(`Ripple`,`WebGL2`,`amp=${n} wl=${r}${e?``:`+palettePass`}`),t}}}O(`Ripple`,!1,`fallback JS`);let g=l(e,!1),_=e.getContext(`2d`),y=g.getContext(`2d`);if(!_||!y)return e;let b=_.getImageData(0,0,c,d).data,x=new Uint8ClampedArray(b.length);for(let e=0;e<d;e++)for(let t=0;t<c;t++){let i=t-p,o=e-h,l=Math.sqrt(i*i+o*o);if(l<1){let n=W(t,e,c);a(x,n,b[n],b[n+1],b[n+2],b[n+3]);continue}let f=Math.sin(l*2*Math.PI/r)*n,g=t+i/l*f,_=e+o/l*f,v=Math.floor(g),y=Math.floor(_),S=g-v,C=_-y,w=e=>{let t=(t,n)=>b[W(Math.max(0,Math.min(c-1,t)),Math.max(0,Math.min(d-1,n)),c)+e];return t(v,y)*(1-S)*(1-C)+t(v+1,y)*S*(1-C)+t(v,y+1)*(1-S)*C+t(v+1,y+1)*S*C},T=W(t,e,c),E=u(s,m(Math.round(w(0)),Math.round(w(1)),Math.round(w(2)),Math.round(w(3))),s.options,!1);a(x,T,E[0],E[1],E[2],Math.round(w(3)))}return y.putImageData(new ImageData(x,c,d),0,0),g},optionTypes:xd,options:Sd,defaults:Sd});let Td=null;const Ed=(e,t,n,r,i,a,o,s)=>{let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>Td||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_strength;
uniform float u_centerX;
uniform float u_centerY;
uniform float u_radius;
uniform float u_levels;  // >1 = nearest-palette quantise

void main() {
  float W = u_res.x;
  float H = u_res.y;
  float x = floor(v_uv.x * W);
  // UNPACK_FLIP_Y=true; compute JS-y for identical mapping to the CPU path.
  float y = H - 1.0 - floor(v_uv.y * H);

  float cx = W * u_centerX;
  float cy = H * u_centerY;
  float maxDim = max(W, H);
  float effectR = u_radius * maxDim * 0.5;

  float dx = x - cx;
  float dy = y - cy;
  float dist = sqrt(dx * dx + dy * dy);

  vec2 samplePx;
  if (dist >= effectR || effectR < 1.0) {
    samplePx = vec2(x, y);
  } else {
    float normDist = dist / effectR;
    float newDist = u_strength > 0.0
      ? pow(normDist, 1.0 + u_strength) * effectR
      : pow(normDist, 1.0 / (1.0 - u_strength)) * effectR;
    float scale = dist > 0.0 ? newDist / dist : 1.0;
    float sx = cx + dx * scale;
    float sy = cy + dy * scale;
    sx = clamp(sx, 0.0, W - 1.0);
    sy = clamp(sy, 0.0, H - 1.0);
    samplePx = vec2(sx, sy);
  }

  // UNPACK_FLIP_Y=true: JS row N → texture uv.y = 1 - (N + 0.5)/H.
  vec2 sampleUV = vec2((samplePx.x + 0.5) / W, 1.0 - (samplePx.y + 0.5) / H);
  vec4 sampled = texture(u_source, sampleUV);

  vec3 rgb = sampled.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, sampled.a);
}
`,[`u_source`,`u_res`,`u_strength`,`u_centerX`,`u_centerY`,`u_radius`,`u_levels`])})(l),f=z(l);X(u,t,n);let p=L(l,`spherize:source`,t,n);return A(l,p,e),l.bindTexture(l.TEXTURE_2D,p.tex),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MAG_FILTER,l.LINEAR),K(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform2f(d.prog.uniforms.u_res,t,n),l.uniform1f(d.prog.uniforms.u_strength,r),l.uniform1f(d.prog.uniforms.u_centerX,i),l.uniform1f(d.prog.uniforms.u_centerY,a),l.uniform1f(d.prog.uniforms.u_radius,o),l.uniform1f(d.prog.uniforms.u_levels,s)},f),B(u,t,n)},ef={strength:{type:G,range:[-1,1],step:.05,default:.5,desc:`Spherize (+) or flatten (-) intensity`},centerX:{type:G,range:[0,1],step:.01,default:.5,desc:`Horizontal center of distortion`},centerY:{type:G,range:[0,1],step:.01,default:.5,desc:`Vertical center of distortion`},radius:{type:G,range:[.1,1.5],step:.05,default:.8,desc:`Affected area radius as fraction of image`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},tf={strength:ef.strength.default,centerX:ef.centerX.default,centerY:ef.centerY.default,radius:ef.radius.default,palette:{...ef.palette.default,options:{levels:256}}};var nf=V({name:`Spherize`,func:(e,t=tf)=>{let{strength:n,centerX:r,centerY:i,radius:o,palette:s}=t,c=e.width,d=e.height;if(q()&&t._webglAcceleration!==!1){let t=s.name===`nearest`,a=t?s.options?.levels??256:256,l=Ed(e,c,d,n,r,i,o,a);if(l){let e=t?l:f(l,c,d,s);if(e)return v(`Spherize`,`WebGL2`,`strength=${n}${t?` levels=${a}`:`+palettePass`}`),e}}let p=l(e,!1),h=e.getContext(`2d`),g=p.getContext(`2d`);if(!h||!g)return e;let _=h.getImageData(0,0,c,d).data,y=new Uint8ClampedArray(_.length),b=c*r,x=d*i,S=o*Math.max(c,d)/2;for(let e=0;e<d;e++)for(let t=0;t<c;t++){let r=t-b,i=e-x,o=Math.sqrt(r*r+i*i),l=W(t,e,c);if(o>=S||S<1){a(y,l,_[l],_[l+1],_[l+2],_[l+3]);continue}let f=o/S,p=n>0?f**+(1+n)*S:f**(1/(1-n))*S,h=o>0?p/o:1,g=b+r*h,v=x+i*h,C=Math.floor(g),w=Math.floor(v),T=g-C,E=v-w,D=e=>{let t=(t,n)=>_[W(Math.max(0,Math.min(c-1,t)),Math.max(0,Math.min(d-1,n)),c)+e];return t(C,w)*(1-T)*(1-E)+t(C+1,w)*T*(1-E)+t(C,w+1)*(1-T)*E+t(C+1,w+1)*T*E},O=u(s,m(Math.round(D(0)),Math.round(D(1)),Math.round(D(2)),Math.round(D(3))),s.options,!1);a(y,l,O[0],O[1],O[2],Math.round(D(3)))}return g.putImageData(new ImageData(y,c,d),0,0),p},optionTypes:ef,options:tf,defaults:tf});const rf={scaleX:{type:G,range:[.1,4],step:.05,default:1.5,desc:`Horizontal scale factor`},scaleY:{type:G,range:[.1,4],step:.05,default:1,desc:`Vertical scale factor`},centerX:{type:G,range:[0,1],step:.01,default:.5,desc:`Horizontal center of scaling`},centerY:{type:G,range:[0,1],step:.01,default:.5,desc:`Vertical center of scaling`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},af={scaleX:rf.scaleX.default,scaleY:rf.scaleY.default,centerX:rf.centerX.default,centerY:rf.centerY.default,palette:{...rf.palette.default,options:{levels:256}}};let of=null;var sf=V({name:`Stretch`,func:(e,t=af)=>{let{scaleX:n,scaleY:r,centerX:i,centerY:o,palette:s}=t,c=e.width,d=e.height,p=c*i,h=d*o;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:i,canvas:a}=t,o=(e=>of||={stretch:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform vec2  u_center;
uniform vec2  u_invScale;   // (1/scaleX, 1/scaleY)
uniform float u_levels;

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  vec2 src = u_center + (vec2(x, y) - u_center) * u_invScale;
  if (src.x < 0.0 || src.x >= u_res.x || src.y < 0.0 || src.y >= u_res.y) {
    fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }
  // texture() uses the sampler's filter setting; the shared pool is
  // NEAREST by default, so matching the JS bilinear sample requires
  // linear filtering set before the draw.
  vec2 uv = vec2((src.x + 0.5) / u_res.x, 1.0 - (src.y + 0.5) / u_res.y);
  vec4 c = texture(u_source, uv);
  vec3 rgb = c.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), c.a);
}
`,[`u_source`,`u_res`,`u_center`,`u_invScale`,`u_levels`])})(i),l=z(i);X(a,c,d);let u=L(i,`stretch:source`,c,d);A(i,u,e),i.bindTexture(i.TEXTURE_2D,u.tex),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),K(i,null,c,d,o.stretch,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,u.tex),i.uniform1i(o.stretch.uniforms.u_source,0),i.uniform2f(o.stretch.uniforms.u_res,c,d),i.uniform2f(o.stretch.uniforms.u_center,p,h),i.uniform2f(o.stretch.uniforms.u_invScale,1/n,1/r);let e=Z(s),t=s.options;i.uniform1f(o.stretch.uniforms.u_levels,e?t?.levels??256:256)},l);let m=B(a,c,d);if(i.bindTexture(i.TEXTURE_2D,u.tex),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.NEAREST),m){let e=Z(s),t=e?m:f(m,c,d,s);if(t)return v(`Stretch`,`WebGL2`,`sx=${n} sy=${r}${e?``:`+palettePass`}`),t}}}O(`Stretch`,!1,`fallback JS`);let g=l(e,!1),_=e.getContext(`2d`),y=g.getContext(`2d`);if(!_||!y)return e;let b=_.getImageData(0,0,c,d).data,x=new Uint8ClampedArray(b.length);for(let e=0;e<d;e++)for(let t=0;t<c;t++){let i=p+(t-p)/n,o=h+(e-h)/r,l=W(t,e,c);if(i<0||i>=c||o<0||o>=d){a(x,l,0,0,0,255);continue}let f=Math.floor(i),g=Math.floor(o),_=i-f,v=o-g,y=e=>{let t=(t,n)=>b[W(Math.max(0,Math.min(c-1,t)),Math.max(0,Math.min(d-1,n)),c)+e];return t(f,g)*(1-_)*(1-v)+t(f+1,g)*_*(1-v)+t(f,g+1)*(1-_)*v+t(f+1,g+1)*_*v},S=u(s,m(Math.round(y(0)),Math.round(y(1)),Math.round(y(2)),Math.round(y(3))),s.options,!1);a(x,l,S[0],S[1],S[2],Math.round(y(3)))}return y.putImageData(new ImageData(x,c,d),0,0),g},optionTypes:rf,options:af,defaults:af});let cf=null;const lf=(e,t,n,r)=>{let i=Y();if(!i)return null;let{gl:a,canvas:o}=i,s=(e=>cf||={blurH:H(e,`#version 300 es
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
  for (int k = -8; k <= 8; k++) {
    if (k < -u_radius || k > u_radius) continue;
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
  for (int k = -8; k <= 8; k++) {
    if (k < -u_radius || k > u_radius) continue;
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

uniform sampler2D u_blurred;  // R = blurred luminance 0..255 divided-ish; actually 0..255 here
uniform sampler2D u_source;
uniform vec2  u_res;
uniform vec3  u_color1;       // 0..255
uniform vec3  u_color2;       // 0..255
uniform int   u_misregX;
uniform int   u_misregY;
uniform float u_grain;
uniform float u_threshold;
uniform float u_levels;

vec2 bUV(float x, float y_js) {
  return vec2((x + 0.5) / u_res.x, 1.0 - (y_js + 0.5) / u_res.y);
}

float hash(vec2 p, float layer) {
  return fract(sin(dot(p, vec2(12.9898, 78.233)) + layer * 37.719) * 43758.5453);
}

float vnoise(vec2 p, float layer) {
  vec2 i = floor(p), f = fract(p);
  float a = hash(i, layer);
  float b = hash(i + vec2(1.0, 0.0), layer);
  float c = hash(i + vec2(0.0, 1.0), layer);
  float d = hash(i + vec2(1.0, 1.0), layer);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float stencilVariation(vec2 p, float layer) {
  return clamp((vnoise(p / 3.5, layer) - 0.5) * 0.65
    + (vnoise(p / vec2(13.0, 11.0) + vec2(17.0, 29.0), layer + 11.0) - 0.5) * 0.35,
    -0.5, 0.5);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  // Paper-white base.
  vec3 rgb = vec3(245.0, 240.0, 235.0);

  // Layer 1 (color1): intensity = 1 - L/255 where L is blurred luminance at (x,y).
  float l1 = texture(u_blurred, bUV(x, y)).r * 255.0;
  if (l1 < u_threshold) {
    float darkness = 1.0 - l1 / 255.0;
    float n = u_grain > 0.0 ? stencilVariation(vec2(x, y), 0.0) * u_grain * 100.0 : 0.0;
    float intensity = clamp(darkness + n / 255.0, 0.0, 1.0);
    rgb = rgb * (1.0 - intensity) + u_color1 * intensity;
  }

  // Layer 2 (color2) at the misregistration-offset source position.
  float sx = clamp(x - float(u_misregX), 0.0, u_res.x - 1.0);
  float sy = clamp(y - float(u_misregY), 0.0, u_res.y - 1.0);
  float l2 = texture(u_blurred, bUV(sx, sy)).r * 255.0;
  if (l2 >= u_threshold) {
    float brightness = l2 / 255.0;
    // A second noise sample at the offset position to avoid correlating the
    // two layers' grain; seed-shifted so the hash distribution diverges.
    float n = u_grain > 0.0 ? stencilVariation(vec2(x, y), 1.0) * u_grain * 100.0 : 0.0;
    float intensity = clamp(brightness + n / 255.0, 0.0, 1.0);
    rgb = rgb * (1.0 - intensity * 0.7) + u_color2 * intensity * 0.7;
  }

  vec3 out01 = clamp(rgb, 0.0, 255.0) / 255.0;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    out01 = floor(out01 * q + 0.5) / q;
  }
  fragColor = vec4(out01, texture(u_source, bUV(x, y)).a);
}
`,[`u_blurred`,`u_source`,`u_res`,`u_color1`,`u_color2`,`u_misregX`,`u_misregY`,`u_grain`,`u_threshold`,`u_levels`])})(a),c=z(a),l=ou(r.inkBleed);X(o,t,n);let u=L(a,`risograph:source`,t,n);A(a,u,e);let d=L(a,`risograph:lumH`,t,n),f=L(a,`risograph:lumHV`,t,n);return K(a,d,t,n,s.blurH,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,u.tex),a.uniform1i(s.blurH.uniforms.u_source,0),a.uniform2f(s.blurH.uniforms.u_res,t,n),a.uniform1i(s.blurH.uniforms.u_radius,l)},c),K(a,f,t,n,s.blurV,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,d.tex),a.uniform1i(s.blurV.uniforms.u_input,0),a.uniform2f(s.blurV.uniforms.u_res,t,n),a.uniform1i(s.blurV.uniforms.u_radius,l)},c),K(a,null,t,n,s.final,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,f.tex),a.uniform1i(s.final.uniforms.u_blurred,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,u.tex),a.uniform1i(s.final.uniforms.u_source,1),a.uniform2f(s.final.uniforms.u_res,t,n),a.uniform3f(s.final.uniforms.u_color1,r.color1[0],r.color1[1],r.color1[2]),a.uniform3f(s.final.uniforms.u_color2,r.color2[0],r.color2[1],r.color2[2]),a.uniform1i(s.final.uniforms.u_misregX,r.misregX),a.uniform1i(s.final.uniforms.u_misregY,r.misregY),a.uniform1f(s.final.uniforms.u_grain,r.grain),a.uniform1f(s.final.uniforms.u_threshold,r.threshold),a.uniform1f(s.final.uniforms.u_levels,r.levels)},c),B(o,t,n)},uf={color1:{type:E,default:xt.RISOGRAPH[1].slice(0,3),desc:`First ink color`},color2:{type:E,default:xt.RISOGRAPH[2].slice(0,3),desc:`Second ink color`},misregX:{type:G,range:[0,20],step:1,default:4,desc:`Horizontal misregistration offset`},misregY:{type:G,range:[0,20],step:1,default:2,desc:`Vertical misregistration offset`},grain:{type:G,range:[0,1],step:.01,default:.3,desc:`Paper texture grain amount`},inkBleed:{type:G,range:[0,1],step:.05,default:.2,desc:`Ink spreading/bleeding amount`},threshold:{type:G,range:[0,255],step:1,default:128,desc:`Luminance split for two-color separation`},palette:{type:J,default:s,desc:`Optional palette applied after the two fixed ink layers`}},df={color1:uf.color1.default,color2:uf.color2.default,misregX:uf.misregX.default,misregY:uf.misregY.default,grain:uf.grain.default,inkBleed:uf.inkBleed.default,threshold:uf.threshold.default,palette:{...uf.palette.default,options:{levels:256}}};var ff=V({name:`Risograph`,func:(e,t=df)=>{let{color1:n=df.color1,color2:r=df.color2,misregX:i=df.misregX,misregY:o=df.misregY,grain:s=df.grain,inkBleed:c=df.inkBleed,threshold:d=df.threshold,palette:p=df.palette}=t,h=e.width,g=e.height;if(q()&&t._webglAcceleration!==!1){let t=p.name===`nearest`,a=t?p.options?.levels??256:256,l=lf(e,h,g,{color1:[n[0],n[1],n[2]],color2:[r[0],r[1],r[2]],misregX:i,misregY:o,grain:s,inkBleed:c,threshold:d,levels:a});if(l){let e=t?l:f(l,h,g,p);if(e)return v(`Risograph`,`WebGL2`,`inkBleed=${c} misreg=(${i},${o})${t?``:`+palettePass`}`),e}}let _=l(e,!1),y=e.getContext(`2d`),b=_.getContext(`2d`);if(!y||!b)return e;let x=y.getImageData(0,0,h,g).data,S=new Uint8ClampedArray(x.length),C=new Float32Array(h*g);for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=W(t,e,h);C[e*h+t]=.2126*x[n]+.7152*x[n+1]+.0722*x[n+2]}let w=new Float32Array(h*g),T=ou(c);if(T===0)w.set(C);else for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=0,r=0;for(let i=-T;i<=T;i++){let a=Math.max(0,Math.min(g-1,e+i));for(let e=-T;e<=T;e++){let i=Math.max(0,Math.min(h-1,t+e));n+=C[a*h+i],r++}}w[e*h+t]=n/r}for(let e=0;e<S.length;e+=4)S[e]=245,S[e+1]=240,S[e+2]=235,S[e+3]=x[e+3];for(let e=0;e<g;e++)for(let t=0;t<h;t++){let r=w[e*h+t];if(r>=d)continue;let i=1-r/255,a=s>0?du(t,e,0)*s*100:0,o=Math.max(0,Math.min(1,i+a/255)),c=W(t,e,h);S[c]=Math.round(S[c]*(1-o)+n[0]*o),S[c+1]=Math.round(S[c+1]*(1-o)+n[1]*o),S[c+2]=Math.round(S[c+2]*(1-o)+n[2]*o)}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=Math.max(0,Math.min(h-1,t-i)),a=w[Math.max(0,Math.min(g-1,e-o))*h+n];if(a<d)continue;let c=a/255,l=s>0?du(t,e,1)*s*100:0,u=Math.max(0,Math.min(1,c+l/255)),f=W(t,e,h);S[f]=Math.round(S[f]*(1-u*.7)+r[0]*u*.7),S[f+1]=Math.round(S[f+1]*(1-u*.7)+r[1]*u*.7),S[f+2]=Math.round(S[f+2]*(1-u*.7)+r[2]*u*.7)}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=W(t,e,h),r=u(p,m(S[n],S[n+1],S[n+2],x[n+3]),p.options,!1);a(S,n,r[0],r[1],r[2],x[n+3])}return b.putImageData(new ImageData(S,h,g),0,0),_},optionTypes:uf,options:df,defaults:df,description:`Fixed two-master stencil print with spot inks, registration offset, correlated ink variation, and controllable bleed`});const pf={DOWN:`DOWN`,UP:`UP`,LEFT:`LEFT`,RIGHT:`RIGHT`},mf={strength:{type:G,range:[0,50],step:1,default:15,desc:`How much drift each dark pixel adds, in pixels. It builds up along a dark run.`},direction:{type:R,options:[{name:`Down (gravity)`,value:pf.DOWN},{name:`Up (rise)`,value:pf.UP},{name:`Left`,value:pf.LEFT},{name:`Right`,value:pf.RIGHT}],default:pf.DOWN,desc:`Direction pixels drift toward`},threshold:{type:G,range:[0,255],step:1,default:128,desc:`Pixels darker than this build up drift. Brighter ones slow it down.`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:10,desc:`Preview animation frame rate`},animate:{type:re,label:`Animate`,toggle:!0,desc:`Start or stop frame-varying pixel drift`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||10)}},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},hf={strength:mf.strength.default,direction:mf.direction.default,threshold:mf.threshold.default,animSpeed:mf.animSpeed.default,palette:{...mf.palette.default,options:{levels:256}}},gf=e=>{let t=Int32Array.of(e);return()=>{let e=t[0]+=0x6d2b79f5,n=Math.imul(e^e>>>15,1|e);return(((n=n+Math.imul(n^n>>>7,61|n)^n)^n>>>14)>>>0)/4294967296}};var _f=V({name:`Pixel Drift`,func:(e,t=hf)=>{let{strength:n,direction:r,threshold:i,palette:a}=t,o=t._frameIndex||0,s=l(e,!1),c=e.getContext(`2d`),u=s.getContext(`2d`);if(!c||!u)return e;let{width:d,height:f}=e,p=c.getImageData(0,0,d,f),m=p.data,h=new Uint32Array(m.buffer,m.byteOffset,d*f),g=gf(o*7919+31337),_=r===pf.DOWN||r===pf.UP,v=r===pf.DOWN||r===pf.RIGHT,y=ee(e,m,a,t),b=y===m?h:new Uint32Array(y.buffer,y.byteOffset,h.length),x=_?f:d,S=_?d:f,C=e=>_?ie(e,new Uint32Array(e.length),d,f):e,w=C(h),T=b===h?w:C(b),E=w.slice(),[D,O,k]=[.2126,.7152,.0722].map(e=>Float64Array.from({length:256},(t,n)=>e*n)),A=v?x-1:0,j=v?-1:x,M=v?-1:1;for(let e=0;e<S;e+=1){let t=e*x,r=0;for(let e=A;e!==j;e+=M){let a=w[t+e],o=D[a&255]+O[a>>>8&255]+k[a>>>16&255];o<i?r+=(1-o/255)*n*(.5+g()*.5):r*=.9;let s=Math.round(r);if(s===0)continue;let c=v?Math.min(x-1,e+s):Math.max(0,e-s);E[t+c]=T[t+e]}}return _?ie(E,h,f,d):h.set(E),u.putImageData(p,0,0),s},optionTypes:mf,options:hf,defaults:hf,temporal:!0,noGL:`How far a pixel drifts builds up from the ones before it, with chances drawn one after another, and later pixels cover earlier ones.`});let vf=null;const yf=(e,t,n,r,i,a,o,s,c,l)=>{let u=Y();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>vf||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_type;       // 0 gradient/perlin, 1 simplex, 2 worley
uniform float u_scale;
uniform int   u_octaves;
uniform int   u_seed;
uniform float u_turn;       // how far the field has evolved, in radians
uniform int   u_colorize;
uniform float u_mix;

uint hashU(int x, int y, int seed) {
  uint h = uint(seed) + uint(x) * 374761393u + uint(y) * 668265263u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  return h ^ (h >> 16u);
}

float hashF(int x, int y, int seed) {
  return float(hashU(x, y, seed)) / 4294967296.0;
}

// A diagonal, which turns one way or the other while the field evolves.
vec2 gradientAt(int x, int y, int seed) {
  uint h = hashU(x, y, seed);
  vec2 g = vec2((h & 1u) == 0u ? 1.0 : -1.0, (h & 2u) == 0u ? 1.0 : -1.0);
  if (u_turn == 0.0) return g;
  float a = (h & 4u) == 0u ? u_turn : -u_turn;
  return vec2(g.x * cos(a) - g.y * sin(a), g.x * sin(a) + g.y * cos(a));
}

float gradientNoise(float px, float py, int seed) {
  int x0 = int(floor(px));
  int y0 = int(floor(py));
  float fx = px - float(x0);
  float fy = py - float(y0);
  float u = fx * fx * (3.0 - 2.0 * fx);
  float v = fy * fy * (3.0 - 2.0 * fy);

  vec2 g00 = gradientAt(x0,     y0,     seed);
  vec2 g10 = gradientAt(x0 + 1, y0,     seed);
  vec2 g01 = gradientAt(x0,     y0 + 1, seed);
  vec2 g11 = gradientAt(x0 + 1, y0 + 1, seed);
  float n00 = g00.x * (px - float(x0))     + g00.y * (py - float(y0));
  float n10 = g10.x * (px - float(x0 + 1)) + g10.y * (py - float(y0));
  float n01 = g01.x * (px - float(x0))     + g01.y * (py - float(y0 + 1));
  float n11 = g11.x * (px - float(x0 + 1)) + g11.y * (py - float(y0 + 1));
  float nx0 = n00 + u * (n10 - n00);
  float nx1 = n01 + u * (n11 - n01);
  return nx0 + v * (nx1 - nx0);
}

float simplexNoise(float px, float py, int seed) {
  float F2 = 0.5 * (sqrt(3.0) - 1.0);
  float G2 = (3.0 - sqrt(3.0)) / 6.0;
  float s = (px + py) * F2;
  int i = int(floor(px + s));
  int j = int(floor(py + s));
  float t = float(i + j) * G2;
  float x0 = px - (float(i) - t);
  float y0 = py - (float(j) - t);
  int i1 = x0 > y0 ? 1 : 0;
  int j1 = x0 > y0 ? 0 : 1;
  float x1 = x0 - float(i1) + G2;
  float y1 = y0 - float(j1) + G2;
  float x2 = x0 - 1.0 + 2.0 * G2;
  float y2 = y0 - 1.0 + 2.0 * G2;

  float result = 0.0;
  int ii[3]; int jj[3]; float xx[3]; float yy[3];
  ii[0] = i;       jj[0] = j;       xx[0] = x0; yy[0] = y0;
  ii[1] = i + i1;  jj[1] = j + j1;  xx[1] = x1; yy[1] = y1;
  ii[2] = i + 1;   jj[2] = j + 1;   xx[2] = x2; yy[2] = y2;
  for (int k = 0; k < 3; k++) {
    float tval = 0.5 - xx[k] * xx[k] - yy[k] * yy[k];
    if (tval < 0.0) continue;
    vec2 g = gradientAt(ii[k], jj[k], seed);
    result += tval * tval * tval * tval * (g.x * xx[k] + g.y * yy[k]);
  }
  return 70.0 * result;
}

float worleyNoise(float px, float py, int seed) {
  int ix = int(floor(px));
  int iy = int(floor(py));
  float minDist = 1e9;
  for (int dy = -1; dy <= 1; dy++) {
    for (int dx = -1; dx <= 1; dx++) {
      int cx = ix + dx;
      int cy = iy + dy;
      uint h = hashU(cx, cy, seed);
      float fpx = float(cx) + float(h & 0xffffu) / 65536.0;
      float fpy = float(cy) + float((h >> 16) & 0xffffu) / 65536.0;
      if (u_turn != 0.0) {
        float phase = float(h & 255u) * 0.0245437;
        fpx += 0.25 * (sin(phase + u_turn) - sin(phase));
        fpy += 0.25 * (cos(phase + u_turn) - cos(phase));
      }
      float ddx = px - fpx;
      float ddy = py - fpy;
      float d2 = ddx * ddx + ddy * ddy;
      if (d2 < minDist) minDist = d2;
    }
  }
  return sqrt(minDist);
}

float sampleNoise(float px, float py, int seed) {
  if (u_type == 0) return gradientNoise(px, py, seed);
  if (u_type == 1) return simplexNoise(px, py, seed);
  return worleyNoise(px, py, seed);
}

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

  float value = 0.0;
  float amplitude = 1.0;
  float frequency = 1.0;
  float maxAmp = 0.0;
  for (int o = 0; o < 8; o++) {
    if (o >= u_octaves) break;
    float nx = (jsX / u_scale) * frequency;
    float ny = (jsY / u_scale) * frequency;
    value += sampleNoise(nx, ny, u_seed + o * 1000) * amplitude;
    maxAmp += amplitude;
    amplitude *= 0.5;
    frequency *= 2.0;
  }

  // Worley noise is a distance, from 0 up; the others lie around 0.
  value /= max(1e-6, maxAmp);
  float n = clamp(u_type == 2 ? value : (value + 1.0) * 0.5, 0.0, 1.0);

  vec3 noiseRgb;
  if (u_colorize == 1) {
    noiseRgb = hslToRgb(n * 360.0, 0.8, 0.5);
  } else {
    float v = floor(n * 255.0 + 0.5);
    noiseRgb = vec3(v);
  }

  vec4 src = texture(u_source, vec2((jsX + 0.5) / u_res.x, 1.0 - (jsY + 0.5) / u_res.y));
  vec3 srcRgb = src.rgb * 255.0;
  vec3 outRgb = floor(srcRgb * (1.0 - u_mix) + noiseRgb * u_mix + 0.5);
  fragColor = vec4(clamp(outRgb, 0.0, 255.0) / 255.0, src.a);
}
`,[`u_source`,`u_res`,`u_type`,`u_scale`,`u_octaves`,`u_seed`,`u_turn`,`u_colorize`,`u_mix`])})(d),m=z(d);X(f,t,n);let h=L(d,`noiseGenerator:source`,t,n);return A(d,h,e),K(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.prog.uniforms.u_source,0),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform1i(p.prog.uniforms.u_type,r),d.uniform1f(p.prog.uniforms.u_scale,i),d.uniform1i(p.prog.uniforms.u_octaves,Math.max(1,Math.min(8,Math.round(a)))),d.uniform1i(p.prog.uniforms.u_seed,o|0),d.uniform1f(p.prog.uniforms.u_turn,s*.1%(Math.PI*2)),d.uniform1i(p.prog.uniforms.u_colorize,+!!c),d.uniform1f(p.prog.uniforms.u_mix,l)},m),B(f,t,n)},bf={PERLIN:`PERLIN`,SIMPLEX:`SIMPLEX`,WORLEY:`WORLEY`},xf={type:{type:R,options:[{name:`Perlin`,value:bf.PERLIN},{name:`Simplex`,value:bf.SIMPLEX},{name:`Worley`,value:bf.WORLEY}],default:bf.PERLIN,desc:`Noise algorithm type`},scale:{type:G,range:[1,200],step:1,default:50,desc:`Noise feature size in pixels`},octaves:{type:G,range:[1,8],step:1,default:4,desc:`Fractal octave layers — more = finer detail`},seed:{type:G,range:[0,999],step:1,default:42,desc:`Random seed for noise pattern`},colorize:{type:I,default:!1,desc:`Generate colored noise instead of grayscale`},mix:{type:G,range:[0,1],step:.05,default:.5,desc:`Blend amount with source image`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:10,desc:`Preview animation frame rate`},animate:{type:re,label:`Animate`,toggle:!0,desc:`Start or stop evolution of the generated noise field`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||10)}},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},Sf={type:xf.type.default,scale:xf.scale.default,octaves:xf.octaves.default,seed:xf.seed.default,colorize:xf.colorize.default,mix:xf.mix.default,animSpeed:xf.animSpeed.default,palette:{...xf.palette.default,options:{levels:256}}};var Cf=V({name:`Noise Generator`,func:(e,t=Sf)=>{let{type:n,scale:r,octaves:i,seed:a,colorize:o,mix:s,palette:c}=t,l=t._frameIndex||0,u=e.width,d=e.height,p=n===bf.SIMPLEX?1:n===bf.WORLEY?2:0,m=yf(e,u,d,p,r,i,a,l,o,s);if(!m)return e;let h=Z(c),g=h?m:f(m,u,d,c);return v(`Noise Generator`,`WebGL2`,`type=${n} octaves=${i}${h?``:`+palettePass`}`),g??e},optionTypes:xf,options:Sf,defaults:Sf,temporal:!0,requiresGL:!0});const wf={strength:{type:G,range:[1,50],step:1,default:10,desc:`Blur intensity — increases with distance from center`},centerX:{type:G,range:[0,1],step:.01,default:.5,desc:`Horizontal position of the blur center (0=left, 1=right)`},centerY:{type:G,range:[0,1],step:.01,default:.5,desc:`Vertical position of the blur center (0=top, 1=bottom)`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},Tf={strength:wf.strength.default,centerX:wf.centerX.default,centerY:wf.centerY.default,palette:{...wf.palette.default,options:{levels:256}}},Ef=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform vec2  u_center;
uniform float u_strength;
uniform float u_maxDist;
uniform int   u_samples;
uniform float u_levels;
${cr}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 d = vec2(x, y) - u_center;
  float dist = length(d);
  float blurDist = (dist / u_maxDist) * u_strength;

  vec2 centerUV = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  float srcA = texture(u_source, centerUV).a;

  vec3 rgb;
  if (blurDist < 0.5) {
    rgb = texture(u_source, centerUV).rgb;
  } else {
    // Zoom/spin blur integrates light along the sampled trajectory — average
    // the radiance in linear light, not the gamma-encoded sRGB values.
    vec3 accum = vec3(0.0);
    int n = u_samples;
    for (int t = 0; t < 64; t++) {
      if (t >= n) break;
      float frac = (float(t) / float(n - 1) - 0.5) * 2.0;
      float scale = 1.0 + frac * (blurDist / u_maxDist);
      vec2 s = u_center + d * scale;
      s = clamp(floor(s + 0.5), vec2(0.0), u_res - vec2(1.0));
      vec2 suv = vec2((s.x + 0.5) / u_res.x, 1.0 - (s.y + 0.5) / u_res.y);
      accum += oc_srgbToLinear(texture(u_source, suv).rgb);
    }
    vec3 outLin = accum / float(n);
    rgb = oc_linearToSrgb(outLin);
  }
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), srcA);
}
`;let ep=null;var tp=V({name:`Radial Blur`,func:(e,t=Tf)=>{let{strength:n,centerX:r,centerY:i,palette:o}=t,s=e.width,c=e.height,d=s*r,p=c*i,h=Math.sqrt(s*s+c*c)/2,g=Math.max(3,Math.min(64,Math.round(n)));if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:r,canvas:i}=t,a=(e=>ep||={blur:H(e,Ef,[`u_source`,`u_res`,`u_center`,`u_strength`,`u_maxDist`,`u_samples`,`u_levels`])})(r),l=z(r);X(i,s,c);let u=L(r,`radialBlur:source`,s,c);A(r,u,e),K(r,null,s,c,a.blur,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,u.tex),r.uniform1i(a.blur.uniforms.u_source,0),r.uniform2f(a.blur.uniforms.u_res,s,c),r.uniform2f(a.blur.uniforms.u_center,d,p),r.uniform1f(a.blur.uniforms.u_strength,n),r.uniform1f(a.blur.uniforms.u_maxDist,h),r.uniform1i(a.blur.uniforms.u_samples,g);let e=Z(o),t=o.options;r.uniform1f(a.blur.uniforms.u_levels,e?t?.levels??256:256)},l);let m=B(i,s,c);if(m){let e=Z(o),t=e?m:f(m,s,c,o);if(t)return v(`Radial Blur`,`WebGL2`,`strength=${n}${e?``:`+palettePass`}`),t}}}O(`Radial Blur`,!1,`fallback JS`);let _=l(e,!1),y=e.getContext(`2d`),b=_.getContext(`2d`);if(!y||!b)return e;let x=y.getImageData(0,0,s,c).data,S=new Uint8ClampedArray(x.length);for(let e=0;e<c;e++)for(let t=0;t<s;t++){let r=t-d,i=e-p,l=Math.sqrt(r*r+i*i)/h*n,f=W(t,e,s),_=x[f+3];if(l<.5){let e=u(o,m(x[f],x[f+1],x[f+2],_),o.options,!1);a(S,f,e[0],e[1],e[2],_);continue}let v=0,y=0,b=0,C=0;for(let e=0;e<g;e++){let t=1+(e/(g-1)-.5)*2*(l/h),n=Math.round(d+r*t),a=Math.round(p+i*t),o=Math.max(0,Math.min(s-1,n)),u=Math.max(0,Math.min(c-1,a)),f=W(o,u,s);v+=fr(x[f]/255),y+=fr(x[f+1]/255),b+=fr(x[f+2]/255),C++}let w=Math.round(ur(v/C)*255),T=Math.round(ur(y/C)*255),E=Math.round(ur(b/C)*255),D=u(o,m(w,T,E,_),o.options,!1);a(S,f,D[0],D[1],D[2],_)}return b.putImageData(new ImageData(S,s,c),0,0),_},optionTypes:wf,options:Tf,defaults:Tf});let np=null;const rp=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>np||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_levels;
uniform float u_edgeThreshold;
uniform int   u_dilationRadius;
uniform vec3  u_edgeColor;

float lumaAt(float jsX, float jsY) {
  float sx = clamp(jsX, 0.0, u_res.x - 1.0);
  float sy = clamp(jsY, 0.0, u_res.y - 1.0);
  vec3 c = texture(u_source, vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y)).rgb;
  return c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722;
}

float sobelMagAt(float jsX, float jsY) {
  float l00 = lumaAt(jsX - 1.0, jsY - 1.0);
  float l10 = lumaAt(jsX,       jsY - 1.0);
  float l20 = lumaAt(jsX + 1.0, jsY - 1.0);
  float l01 = lumaAt(jsX - 1.0, jsY);
  float l21 = lumaAt(jsX + 1.0, jsY);
  float l02 = lumaAt(jsX - 1.0, jsY + 1.0);
  float l12 = lumaAt(jsX,       jsY + 1.0);
  float l22 = lumaAt(jsX + 1.0, jsY + 1.0);
  float gx = (l20 + 2.0 * l21 + l22) - (l00 + 2.0 * l01 + l02);
  float gy = (l02 + 2.0 * l12 + l22) - (l00 + 2.0 * l10 + l20);
  return sqrt(gx * gx + gy * gy) * 255.0;
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  float maxMag = sobelMagAt(jsX, jsY);
  // Dilate over a (2r+1)² box. Max supported r is 3 (edgeWidth max = 4 → r = 3).
  for (int ky = -3; ky <= 3; ky++) {
    if (ky < -u_dilationRadius || ky > u_dilationRadius) continue;
    for (int kx = -3; kx <= 3; kx++) {
      if (kx < -u_dilationRadius || kx > u_dilationRadius) continue;
      if (kx == 0 && ky == 0) continue;
      maxMag = max(maxMag, sobelMagAt(jsX + float(kx), jsY + float(ky)));
    }
  }

  vec4 srcC = texture(u_source, vec2((jsX + 0.5) / u_res.x, 1.0 - (jsY + 0.5) / u_res.y));
  vec3 src = srcC.rgb * 255.0;

  vec3 outRgb;
  if (maxMag > u_edgeThreshold) {
    outRgb = u_edgeColor;
  } else {
    float step = 255.0 / (u_levels - 1.0);
    outRgb = floor(floor(src / step + 0.5) * step + 0.5);
  }
  fragColor = vec4(clamp(outRgb, 0.0, 255.0) / 255.0, srcC.a);
}
`,[`u_source`,`u_res`,`u_levels`,`u_edgeThreshold`,`u_dilationRadius`,`u_edgeColor`])})(c),d=z(c);X(l,t,n);let f=L(c,`posterizeEdges:source`,t,n);A(c,f,e);let p=Math.max(0,Math.min(3,Math.floor(a)-1));return K(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.prog.uniforms.u_source,0),c.uniform2f(u.prog.uniforms.u_res,t,n),c.uniform1f(u.prog.uniforms.u_levels,r),c.uniform1f(u.prog.uniforms.u_edgeThreshold,i),c.uniform1i(u.prog.uniforms.u_dilationRadius,p),c.uniform3f(u.prog.uniforms.u_edgeColor,o[0],o[1],o[2])},d),B(l,t,n)},ip={levels:{type:G,range:[2,16],step:1,default:5,desc:`Color posterization levels`},edgeThreshold:{type:G,range:[0,100],step:1,default:25,desc:`Edge detection sensitivity`},edgeWidth:{type:G,range:[1,4],step:1,default:1,desc:`Edge outline thickness`},edgeColor:{type:E,default:[0,0,0],desc:`Edge outline color`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},ap={levels:ip.levels.default,edgeThreshold:ip.edgeThreshold.default,edgeWidth:ip.edgeWidth.default,edgeColor:ip.edgeColor.default,palette:{...ip.palette.default,options:{levels:256}}};var op=V({name:`Posterize Edges`,func:(e,t=ap)=>{let{levels:n,edgeThreshold:r,edgeWidth:i,edgeColor:a,palette:o}=t,s=e.width,c=e.height,l=rp(e,s,c,n,r,i,[a[0],a[1],a[2]]);if(!l)return e;let u=Z(o),d=u?l:f(l,s,c,o);return v(`Posterize Edges`,`WebGL2`,`levels=${n} edge>${r}${u?``:`+palettePass`}`),d??e},optionTypes:ip,options:ap,defaults:ap,requiresGL:!0});let sp=null;const cp=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>sp||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform vec2  u_centre;      // JS-y
uniform float u_radius;
uniform float u_angle;       // radians

vec4 sampleBilinear(vec2 p) {
  // p is in JS (x, y) where (0,0) is top-left.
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

  vec2 d = vec2(jsX - u_centre.x, jsY - u_centre.y);
  float dist = length(d);

  vec2 src;
  if (u_radius > 0.0 && dist < u_radius) {
    float t = 1.0 - dist / u_radius;
    float theta = u_angle * t * t;
    float c = cos(theta);
    float s = sin(theta);
    src = u_centre + vec2(d.x * c - d.y * s, d.x * s + d.y * c);
  } else {
    src = vec2(jsX, jsY);
  }

  fragColor = sampleBilinear(src);
}
`,[`u_source`,`u_res`,`u_centre`,`u_radius`,`u_angle`])})(c),d=z(c);X(l,t,n);let f=L(c,`swirl:source`,t,n);return A(c,f,e),K(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.prog.uniforms.u_source,0),c.uniform2f(u.prog.uniforms.u_res,t,n),c.uniform2f(u.prog.uniforms.u_centre,r,i),c.uniform1f(u.prog.uniforms.u_radius,a),c.uniform1f(u.prog.uniforms.u_angle,o)},d),B(l,t,n)},lp={angle:{type:G,range:[-720,720],step:5,default:180,desc:`Maximum rotation in degrees at the center of the swirl`},radius:{type:G,range:[0,1],step:.01,default:.8,desc:`Swirl area size as fraction of the longer side`},centerX:{type:G,range:[0,1],step:.01,default:.5,desc:`Horizontal center of the swirl (0=left, 1=right)`},centerY:{type:G,range:[0,1],step:.01,default:.5,desc:`Vertical center of the swirl (0=top, 1=bottom)`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},up={angle:lp.angle.default,radius:lp.radius.default,centerX:lp.centerX.default,centerY:lp.centerY.default,palette:{...lp.palette.default,options:{levels:256}}};var dp=V({name:`Swirl`,func:(e,t=up)=>{let{angle:n,radius:r,centerX:i,centerY:a,palette:o}=t,s=e.width,c=e.height,l=s*i,u=c*a,d=r*Math.max(s,c),p=n*Math.PI/180,m=cp(e,s,c,l,u,d,p);if(!m)return e;let h=Z(o),g=h?m:f(m,s,c,o);return v(`Swirl`,`WebGL2`,`angle=${n} r=${r}${h?``:`+palettePass`}`),g??e},optionTypes:lp,options:up,defaults:up,requiresGL:!0});let fp=null;const pp=(e,t,n,r,i,a,o,s,c,l)=>{let u=Y();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>fp||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_blockHeight;
uniform int   u_maxShift;
uniform float u_chance;
uniform int   u_colorShift;
uniform int   u_wrap;
uniform float u_frameSeed;
uniform float u_levels;

float hash1(float key, float seed) {
  return fract(sin(key * 12.9898 + seed * 78.233) * 43758.5453);
}

void main() {
  vec2 px = v_uv * u_res;
  int xo = int(floor(px.x));
  // JS-y so the block-index math matches the CPU reference.
  int yo = int(u_res.y) - 1 - int(floor(px.y));

  int blockY = (yo / u_blockHeight) * u_blockHeight;
  float bk = float(blockY);

  // Per-block random: first draw decides whether to shift, second draws are
  // the main shift + optional R-channel shift (same order as the CPU path).
  bool shouldShift = hash1(bk, u_frameSeed) < u_chance;
  int shift = 0;
  int rShift = 0;
  if (shouldShift) {
    float s = hash1(bk + 1.0, u_frameSeed) * 2.0 - 1.0;
    shift = int(floor(s * float(u_maxShift) + 0.5));
    if (u_colorShift == 1) {
      float rsMax = min(float(u_maxShift), 10.0);
      float rs = hash1(bk + 2.0, u_frameSeed) * 2.0 - 1.0;
      rShift = int(floor(rs * rsMax + 0.5));
    }
  }

  int srcX  = xo - shift;
  int srcXR = xo - shift - rShift;
  int W = int(u_res.x);

  bool outOfBounds = false;
  if (u_wrap == 1) {
    srcX  = ((srcX % W) + W) % W;
    srcXR = ((srcXR % W) + W) % W;
  } else if (srcX < 0 || srcX >= W) {
    outOfBounds = true;
  }

  if (outOfBounds) {
    vec3 rgb = vec3(0.0);
    if (u_levels > 1.5) {
      float q = u_levels - 1.0;
      rgb = floor(rgb * q + 0.5) / q;
    }
    fragColor = vec4(rgb, 1.0);
    return;
  }

  // Build sample UVs in JS-y coords, then convert via UNPACK_FLIP_Y.
  vec2 mainUV = vec2((float(srcX)  + 0.5) / u_res.x, 1.0 - (float(yo) + 0.5) / u_res.y);
  vec2 rUV    = vec2((float(srcXR) + 0.5) / u_res.x, 1.0 - (float(yo) + 0.5) / u_res.y);
  vec4 main = texture(u_source, mainUV);
  float r = main.r;
  if (u_colorShift == 1 && rShift != 0 && srcXR >= 0 && srcXR < W) {
    r = texture(u_source, rUV).r;
  }

  vec3 rgb = vec3(r, main.g, main.b);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, main.a);
}
`,[`u_source`,`u_res`,`u_blockHeight`,`u_maxShift`,`u_chance`,`u_colorShift`,`u_wrap`,`u_frameSeed`,`u_levels`])})(d),m=z(d);X(f,t,n);let h=L(d,`scanLineShift:source`,t,n);return A(d,h,e),K(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.prog.uniforms.u_source,0),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform1i(p.prog.uniforms.u_blockHeight,Math.max(1,Math.round(i))),d.uniform1i(p.prog.uniforms.u_maxShift,Math.max(0,Math.round(r))),d.uniform1f(p.prog.uniforms.u_chance,a),d.uniform1i(p.prog.uniforms.u_colorShift,+!!o),d.uniform1i(p.prog.uniforms.u_wrap,+!!s),d.uniform1f(p.prog.uniforms.u_frameSeed,(c+1)*.618034%1),d.uniform1f(p.prog.uniforms.u_levels,l)},m),B(f,t,n)},mp={maxShift:{type:G,range:[0,200],step:1,default:30,desc:`Maximum horizontal shift in pixels`},blockHeight:{type:G,range:[1,50],step:1,default:4,desc:`Height of each shifted block`},chance:{type:G,range:[0,1],step:.01,default:.3,desc:`Probability of shifting each block`},colorShift:{type:I,default:!0,desc:`Shift the red channel by its own amount`},wrap:{type:I,default:!0,desc:`Wrap shifted pixels around edges`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:8,desc:`Preview animation frame rate`},animate:{type:re,label:`Animate`,toggle:!0,desc:`Shift other blocks on every frame`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||8)}},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},hp={maxShift:mp.maxShift.default,blockHeight:mp.blockHeight.default,chance:mp.chance.default,colorShift:mp.colorShift.default,wrap:mp.wrap.default,animSpeed:mp.animSpeed.default,palette:{...mp.palette.default,options:{levels:256}}},gp=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}};var _p=V({name:`Scan Line Shift`,func:(e,t=hp)=>{let{maxShift:n,blockHeight:r,chance:i,colorShift:o,wrap:s,palette:c}=t,d=t._frameIndex||0,p=e.width,h=e.height;if(q()&&t._webglAcceleration!==!1){let t=c.name===`nearest`,a=t?c.options?.levels??256:256,l=pp(e,p,h,n,r,i,o,s,d,a);if(l){let e=t?l:f(l,p,h,c);if(e)return v(`Scan Line Shift`,`WebGL2`,`block=${r} max=${n} chance=${i}${t?``:`+palettePass`}`),e}}let g=l(e,!1),_=e.getContext(`2d`),y=g.getContext(`2d`);if(!_||!y)return e;let b=_.getImageData(0,0,p,h).data,x=new Uint8ClampedArray(b.length),S=gp(d*7919+31337);for(let e=0;e<h;e+=r){let t=S()<i,l=t?Math.round((S()*2-1)*n):0,d=o&&t?Math.round((S()*2-1)*Math.min(n,10)):0;for(let t=0;t<r&&e+t<h;t++){let n=e+t;for(let e=0;e<p;e++){let t=W(e,n,p),r=e-l,i=e-l-d;if(s)r=(r%p+p)%p,i=(i%p+p)%p;else if(r<0||r>=p){a(x,t,0,0,0,255);continue}let f=W(r,n,p),h=b[f];o&&d!==0&&i>=0&&i<p&&(h=b[W(i,n,p)]);let g=b[f+1],_=b[f+2],v=b[f+3],y=u(c,m(h,g,_,v),c.options,!1);a(x,t,y[0],y[1],y[2],v)}}}return y.putImageData(new ImageData(x,p,h),0,0),g},optionTypes:mp,options:hp,defaults:hp,temporal:!0});let vp=null;const yp=(e,t,n,r,i,a,s)=>{let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>vp||={final:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_blurred;
uniform float u_strength;
uniform float u_threshold;
uniform float u_levels;

void main() {
  vec4 blurred = texture(u_blurred, v_uv);
  vec4 src = texture(u_source, v_uv);
  vec3 s255 = src.rgb * 255.0;
  vec3 b255 = blurred.rgb * 255.0;
  vec3 d = s255 - b255;
  float diff = abs(d.r) + abs(d.g) + abs(d.b);

  vec3 outRgb;
  if (diff < u_threshold * 3.0) {
    outRgb = s255;
  } else {
    outRgb = clamp(s255 + d * u_strength, 0.0, 255.0);
  }
  vec3 rgb = floor(outRgb + 0.5) / 255.0;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, src.a);
}
`,[`u_source`,`u_blurred`,`u_strength`,`u_threshold`,`u_levels`])})(l),f=z(l),p=Math.max(1,Math.min(20,Math.round(i))),m=dr(p);X(u,t,n);let h=L(l,`sharpen:source`,t,n);A(l,h,e);let g=e=>sn(l,e,t,n)??L(l,e,t,n),_=g(`sharpen:blurred`),v=g(`sharpen:scratch`);return o(l,f,h,v,_,t,n,m,p),K(l,null,t,n,d.final,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,h.tex),l.uniform1i(d.final.uniforms.u_source,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,_.tex),l.uniform1i(d.final.uniforms.u_blurred,1),l.uniform1f(d.final.uniforms.u_strength,r),l.uniform1f(d.final.uniforms.u_threshold,a),l.uniform1f(d.final.uniforms.u_levels,s)},f),B(u,t,n)},bp={strength:{type:G,range:[0,5],step:.1,default:1.5,desc:`Sharpening intensity applied via unsharp mask`},radius:{type:G,range:[1,20],step:1,default:3,desc:`Blur radius for the unsharp mask kernel`},threshold:{type:G,range:[0,50],step:1,default:0,desc:`Minimum difference required to sharpen a pixel`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},xp={strength:bp.strength.default,radius:bp.radius.default,threshold:bp.threshold.default,palette:{...bp.palette.default,options:{levels:256}}};var Sp=V({name:`Sharpen`,func:(e,t=xp)=>{let n=U(t.strength,xp.strength,0,5),r=U(t.radius,xp.radius,1,20,!0),i=U(t.threshold,xp.threshold,0,50),o=t.palette??xp.palette,s=e.width,c=e.height;if(q()&&t._webglAcceleration!==!1){let t=o.name===`nearest`,a=t?o.options?.levels??256:256,l=yp(e,s,c,n,r,i,a);if(l){let e=t?l:f(l,s,c,o);if(e)return v(`Sharpen`,`WebGL2`,`strength=${n} radius=${r}${t?``:`+palettePass`}`),e}}let u=l(e,!1),d=e.getContext(`2d`),p=u.getContext(`2d`);if(!d||!p)return e;let m=d.getImageData(0,0,s,c).data,h=new Uint8ClampedArray(m.length),g=lr(r),_=new Float32Array(s*c*3);for(let e=0;e<c;e++)for(let t=0;t<s;t++){let n=0,i=0,a=0;for(let o=-r;o<=r;o++){let c=g[o+r],l=Math.max(0,Math.min(s-1,t+o)),u=W(l,e,s);n+=m[u]*c,i+=m[u+1]*c,a+=m[u+2]*c}let o=(e*s+t)*3;_[o]=n,_[o+1]=i,_[o+2]=a}let y=new Float32Array(s*c*3);for(let e=0;e<s;e++)for(let t=0;t<c;t++){let n=0,i=0,a=0;for(let o=-r;o<=r;o++){let l=g[o+r],u=(Math.max(0,Math.min(c-1,t+o))*s+e)*3;n+=_[u]*l,i+=_[u+1]*l,a+=_[u+2]*l}let o=(t*s+e)*3;y[o]=n,y[o+1]=i,y[o+2]=a}for(let e=0;e<c;e++)for(let t=0;t<s;t++){let r=W(t,e,s),o=(e*s+t)*3,c=m[r]-y[o],l=m[r+1]-y[o+1],u=m[r+2]-y[o+2];if(Math.abs(c)+Math.abs(l)+Math.abs(u)<i*3){a(h,r,m[r],m[r+1],m[r+2],m[r+3]);continue}let d=Math.max(0,Math.min(255,Math.round(m[r]+c*n))),f=Math.max(0,Math.min(255,Math.round(m[r+1]+l*n))),p=Math.max(0,Math.min(255,Math.round(m[r+2]+u*n)));a(h,r,d,f,p,m[r+3])}return p.putImageData(new ImageData(h,s,c),0,0),Z(o)?u:f(u,s,c,o)??u},optionTypes:bp,options:xp,defaults:xp});let Cp=null;const wp=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>Cp||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform vec2  u_offset;
uniform float u_cosA;
uniform float u_sinA;
uniform float u_zoom;

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  float cx = (u_res.x - 1.0) * 0.5;
  float cy = (u_res.y - 1.0) * 0.5;
  float dx = (jsX - cx) / u_zoom;
  float dy = (jsY - cy) / u_zoom;

  float srcX = clamp(cx + dx * u_cosA - dy * u_sinA + u_offset.x, 0.0, u_res.x - 1.0);
  float srcY = clamp(cy + dx * u_sinA + dy * u_cosA + u_offset.y, 0.0, u_res.y - 1.0);

  fragColor = texture(u_source, vec2((srcX + 0.5) / u_res.x, 1.0 - (srcY + 0.5) / u_res.y));
}
`,[`u_source`,`u_res`,`u_offset`,`u_cosA`,`u_sinA`,`u_zoom`])})(c),d=z(c);X(l,t,n);let f=L(c,`rhythmicWobble:source`,t,n);return A(c,f,e),K(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MIN_FILTER,c.LINEAR),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MAG_FILTER,c.LINEAR),c.uniform1i(u.prog.uniforms.u_source,0),c.uniform2f(u.prog.uniforms.u_res,t,n),c.uniform2f(u.prog.uniforms.u_offset,r,i),c.uniform1f(u.prog.uniforms.u_cosA,Math.cos(a)),c.uniform1f(u.prog.uniforms.u_sinA,Math.sin(a)),c.uniform1f(u.prog.uniforms.u_zoom,o)},d),B(l,t,n)},Tp={amountX:{type:G,range:[0,40],step:1,default:6,desc:`Maximum horizontal wobble in pixels`},amountY:{type:G,range:[0,40],step:1,default:4,desc:`Maximum vertical wobble in pixels`},rotation:{type:G,range:[0,12],step:.1,default:1.2,desc:`Maximum rotational wobble in degrees`},zoomJitter:{type:G,range:[0,.25],step:.01,default:.04,desc:`Subtle zoom breathing mixed into the wobble`},frequency:{type:G,rate:!0,range:[.1,4],step:.1,default:1.2,desc:`How quickly the periodic wobble evolves over time`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:12,desc:`Preview animation frame rate`},animate:{type:re,label:`Animate`,toggle:!0,desc:`Start or stop the periodic position, rotation, and zoom wobble`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)}},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},Ep={amountX:Tp.amountX.default,amountY:Tp.amountY.default,rotation:Tp.rotation.default,zoomJitter:Tp.zoomJitter.default,frequency:Tp.frequency.default,animSpeed:Tp.animSpeed.default,palette:{...Tp.palette.default,options:{levels:256}}},em=(e,t,n)=>e*t*.14+n;var tm=V({name:`Rhythmic Wobble`,func:(e,t=Ep)=>{let{amountX:n,amountY:r,rotation:i,zoomJitter:a,frequency:o,palette:s}=t,c=t._frameIndex||0,l=e.width,u=e.height,d=em(c,o,.37),p=em(c,o,1.91),m=em(c,o,2.73),h=Math.sin(d)*n+Math.sin(d*2.31)*n*.35,g=Math.cos(p)*r+Math.sin(p*1.73)*r*.35,_=(Math.sin(m)*i+Math.cos(m*1.87)*i*.45)*(Math.PI/180),y=1+Math.sin(em(c,o,4.12))*a,b=wp(e,l,u,h,g,_,y);if(!b)return e;let x=Z(s),S=x?b:f(b,l,u,s);return v(`Rhythmic Wobble`,`WebGL2`,`offsetX=${h.toFixed(2)} offsetY=${g.toFixed(2)}${x?``:`+palettePass`}`),S??e},optionTypes:Tp,options:Ep,defaults:Ep,description:`Periodic whole-frame wobble with sinusoidal drift and gentle zoom breathing`,temporal:!0,requiresGL:!0});let nm=null;const rm=(e,t,n,r)=>{let i=Y();if(!i)return null;let{gl:a,canvas:o}=i,s=(e=>nm||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform float u_intensity;
void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 src = c.rgb * 255.0;
  vec3 sep = vec3(
    min(255.0, 0.393 * src.r + 0.769 * src.g + 0.189 * src.b),
    min(255.0, 0.349 * src.r + 0.686 * src.g + 0.168 * src.b),
    min(255.0, 0.272 * src.r + 0.534 * src.g + 0.131 * src.b)
  );
  vec3 mixed = src + (sep - src) * u_intensity;
  fragColor = vec4(floor(mixed + 0.5) / 255.0, c.a);
}
`,[`u_source`,`u_intensity`])})(a),c=z(a);X(o,t,n);let l=L(a,`sepia:source`,t,n);return A(a,l,e),K(a,null,t,n,s.prog,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.tex),a.uniform1i(s.prog.uniforms.u_source,0),a.uniform1f(s.prog.uniforms.u_intensity,r)},c),B(o,t,n)},im={intensity:{type:G,range:[0,1],step:.05,default:.8,desc:`Sepia tone intensity`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},am={intensity:im.intensity.default,palette:{...im.palette.default,options:{levels:256}}};var om=V({name:`Sepia`,func:(e,t=am)=>{let{intensity:n,palette:r}=t,i=e.width,a=e.height,o=rm(e,i,a,n);if(!o)return e;let s=Z(r),c=s?o:f(o,i,a,r);return v(`Sepia`,`WebGL2`,`intensity=${n}${s?``:`+palettePass`}`),c??e},optionTypes:im,options:am,defaults:am,requiresGL:!0,colorOperation:e=>Z(e.palette)?{kind:`sepia`,intensity:Number(e.intensity??am.intensity)}:void 0});const sm={radius:{type:G,range:[1,12],step:1,default:4,desc:`Circular brush-neighborhood radius`},levels:{type:G,range:[4,30],step:1,default:20,desc:`Luminance histogram bins used to select the local paint color`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},cm={radius:sm.radius.default,levels:sm.levels.default,palette:{...sm.palette.default,options:{levels:256}}};let lm=null;const um=(e,t,n,r)=>{let i=typeof e==`number`?e:NaN;return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))};var dm=V({name:`Oil Painting`,func:(e,t=cm)=>{let n=Math.round(um(t.radius,cm.radius,1,12)),r=Math.round(um(t.levels,cm.levels,4,30)),i=t.palette??cm.palette,a=e.width,o=e.height,s=Y();if(!s)return e;let{gl:c,canvas:l}=s,u=(e=>lm||={oil:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_radius;
uniform int   u_levels;

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  vec2 sourceUv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 source = texture(u_source, sourceUv);
  float centerLum = source.a > (0.5 / 255.0)
    ? dot(source.rgb, vec3(0.2126, 0.7152, 0.0722))
    : 0.5;
  int centerBin = int(clamp(floor(centerLum * float(u_levels)), 0.0, float(u_levels - 1)));

  // (alpha-weighted R, G, B, alpha weight) per luminance bin.
  vec4 bins[30];
  for (int i = 0; i < 30; i++) bins[i] = vec4(0.0);

  for (int ky = -u_radius; ky <= 12; ky++) {
    if (ky > u_radius) break;
    for (int kx = -u_radius; kx <= 12; kx++) {
      if (kx > u_radius) break;
      if (kx * kx + ky * ky > u_radius * u_radius) continue;
      float nx = x + float(kx);
      float ny = y + float(ky);
      if (nx < 0.0 || nx >= u_res.x || ny < 0.0 || ny >= u_res.y) continue;
      vec2 uv = vec2((nx + 0.5) / u_res.x, 1.0 - (ny + 0.5) / u_res.y);
      vec4 sampleValue = texture(u_source, uv);
      if (sampleValue.a <= 0.0) continue;
      float lum = dot(sampleValue.rgb, vec3(0.2126, 0.7152, 0.0722));
      int bin = int(clamp(floor(lum * float(u_levels)), 0.0, float(u_levels - 1)));
      bins[bin] += vec4(sampleValue.rgb * sampleValue.a, sampleValue.a);
    }
  }

  int maxBin = 0;
  float maxCount = bins[0].w;
  for (int b = 1; b < 30; b++) {
    if (b >= u_levels) break;
    float count = bins[b].w;
    int candidateDistance = abs(b - centerBin);
    int selectedDistance = abs(maxBin - centerBin);
    const float tieTolerance = 1.0 / 510.0;
    if (count > maxCount + tieTolerance
      || (abs(count - maxCount) <= tieTolerance && candidateDistance < selectedDistance)) {
      maxCount = bins[b].w;
      maxBin = b;
    }
  }

  vec4 pick = bins[0];
  for (int b = 0; b < 30; b++) {
    if (b == maxBin) pick = bins[b];
  }

  vec3 rgb;
  if (pick.w <= 1e-6) {
    rgb = source.a > 0.0 ? source.rgb : vec3(0.0);
  } else {
    rgb = pick.rgb / pick.w;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), source.a);
}
`,[`u_source`,`u_res`,`u_radius`,`u_levels`])})(c),d=z(c);X(l,a,o);let p=L(c,`oilPainting:source`,a,o);A(c,p,e),K(c,null,a,o,u.oil,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(u.oil.uniforms.u_source,0),c.uniform2f(u.oil.uniforms.u_res,a,o),c.uniform1i(u.oil.uniforms.u_radius,n),c.uniform1i(u.oil.uniforms.u_levels,r)},d);let m=B(l,a,o);if(!m)return e;let h=Z(i),g=h?m:f(m,a,o,i);return v(`Oil Painting`,`WebGL2`,`r=${n} lvl=${r}${h?``:`+palettePass`}`),g??e},optionTypes:sm,options:cm,defaults:cm,requiresGL:!0});const fm={cellSize:{type:G,range:[12,120],step:1,default:42,label:`Pane size`,desc:`About how wide a pane is. Larger shapes are cut into several`},follow:{type:G,range:[0,1],step:.05,default:.7,label:`Follow shapes`,desc:`How closely the glass is cut along the shapes`},irregularity:{type:G,range:[0,1],step:.05,default:.7,desc:`How different the panes are from each other`},paint:{type:G,range:[0,1],step:.05,default:.5,label:`Painted details`,desc:`How strongly lines and shade are painted onto the glass`},shine:{type:G,range:[0,1],step:.05,default:.6,label:`Light`,desc:`How strongly the light shines through the glass`},leadingWidth:{type:G,range:[1,6],step:.5,default:2.5,label:`Lead width`,desc:`Width of the lead between the panes`},leadingColor:{type:E,default:[22,22,24],label:`Lead`,desc:`Color of the lead`},seed:{type:G,range:[0,999],step:1,default:42,desc:`Another set of panes`}},pm={video:426,still:800},mm={share:.004,frames:30},hm=wt(()=>({key:``,plan:null,seen:/* @__PURE__ */ new Uint8ClampedArray,age:0})),gm=(e,t)=>{let n=0,r=0;for(let i=0;i<t.length;i+=28)Math.abs(e[i]-t[i])+Math.abs(e[i+1]-t[i+1])+Math.abs(e[i+2]-t[i+2])+Math.abs(e[i+3]-t[i+3])>60&&n++,r++;return n/r},_m=vt({name:`Stained Glass`,description:`A window of colored glass, cut along the shapes and held together by lead`,shader:`
/** The color of the pane at a place, and in \`high\` a number to tell it from others. */
vec3 shade(vec2 p) {
  ivec2 all_ = textureSize(u_flow, 0);
  vec2 rows = floor(texelFetch(u_flow, ivec2(0, all_.y - 1), 0).rg * 255.0 + 0.5);
  ivec2 size = ivec2(all_.x, int(rows.x + rows.y * 256.0));
  vec2 q = p / u_res * vec2(size) - 0.5, base = floor(q + 0.5);
  // The outlines come from a small picture. Taking the pane that weighs most makes them smooth.
  int names[8];
  float weights[8];
  int known = 0, best = 0;
  float most = 0.0;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 at = base + vec2(x, y), d = at - q;
    vec2 pane = floor(texelFetch(u_flow, clamp(ivec2(at), ivec2(0), size - 1), 0).rg * 255.0 + 0.5);
    int id = int(pane.x + pane.y * 256.0), k = 0;
    for (; k < known; k++) if (names[k] == id) break;
    if (k == 8) continue;
    if (k == known) { names[k] = id; weights[k] = 0.0; known++; }
    weights[k] += exp(-dot(d, d) * 0.55);
    if (weights[k] > most) { most = weights[k]; best = id; }
  }
  vec4 pane = texelFetch(u_flow, ivec2(best % size.x, size.y + best / size.x), 0);
  high = pane.a;
  return pane.rgb;
}`,table:(e,t)=>{let n=e=>{let{range:n,default:r}=fm[e];return Math.min(n[1],Math.max(n[0],se(t[e],r)))},r=n(`cellSize`),a=!!t._hasVideoInput,o=Math.max(e.width,e.height),s=pm[a?`video`:`still`],l=Math.min(1,9/r,Math.max(320/o,Math.min(4/r,s/o))),u=Math.max(1,Math.round(e.width*l)),d=Math.max(1,Math.round(e.height*l)),f=i(u,d),p=f.getContext(`2d`,{willReadFrequently:!0});p.imageSmoothingQuality=`medium`,p.clearRect(0,0,u,d),p.drawImage(e,0,0,u,d);let m=p.getImageData(0,0,u,d).data;M(f);let h={size:Math.max(3,r*l),follow:n(`follow`),irregularity:n(`irregularity`),seed:n(`seed`)},g=[u,d,...Object.values(h)].join(),_=hm(t);_.age+=1;let v=_.key===g&&a&&t._frameIndex!==0,y=_.plan&&v?gm(_.seen,m):1,b=y>.4||y>.04&&_.age>=12||y>mm.share&&!t._isAnimating||y>mm.share&&_.age>=mm.frames;(!_.plan||b)&&(_.age=0,_.key=g,_.plan=S(m,u,d,h),_.seen=m);let{panes:x,count:C}=_.plan,w=Math.ceil(C/u),T=new Uint8Array(u*(d+w+1)*4);for(let e=0;e<x.length;e++)T[e*4]=x[e]&255,T[e*4+1]=x[e]>>8;return T.set(c(_.plan,m),u*d*4),T.set([d&255,d>>8],u*(d+w)*4),{width:u,height:d+w+1,data:T}},finish:`
vec3 finish(vec2 p) {
  vec4 pane = painted(p);
  float s = u_cellSize, own = pane.a;
  // Lead is wider in some places than in others, and swells where strips are soldered together.
  float w = u_leadingWidth * (0.42 + 0.3 * noise(p / (s * 1.3) + 12.0));
  float others = 0.0, all_ = 0.0;
  vec2 away = vec2(0.0);
  vec3 lit = vec3(0.0);
  vec4 second = pane;
  float joint = 0.0;
  for (int i = 0; i < 40; i++) {
    float r = sqrt((float(i) + 0.5) / 40.0), a = float(i) * 2.39996;
    vec2 d = vec2(cos(a), sin(a)) * r;
    vec4 c = painted(p + d * (w * 2.0 + 1.0));
    float weight = 1.0 - 0.6 * r;
    if (distance(c, pane) > 0.006) {
      others += weight; away += d * weight;
      if (distance(second, pane) < 0.006) second = c;
      else if (distance(c, second) > 0.006) joint += 0.2;
    }
    all_ += weight;
    lit += src(p + d * s * 0.9) * (1.0 / 40.0);
  }
  float line = others / all_;
  // Half of what is around belongs to others right on the seam, and less further out.
  float lead = smoothstep(0.17, 0.27, line + 0.05 * min(joint, 1.0));
  // The glass: stronger colors than on paper, streaks, waves and bubbles from the making.
  vec3 c = pane.rgb;
  float g = lum(c);
  c = max(mix(vec3(g), c, 1.0 + 0.75 * u_shine), 0.0);
  c = pow(c, vec3(1.0 - 0.18 * u_shine));
  vec2 q = turn(own * 6.283) * p / s;
  float streak = fbm(vec2(q.x * 0.35, q.y * 2.6) + own * 70.0), wave = noise(q * 1.7 + own * 30.0);
  c *= 1.0 + u_shine * (0.75 * (streak - 0.5) + 0.3 * (wave - 0.5) + 0.35 * (own - 0.5));
  c *= 1.0 + u_shine * vec3(0.1, 0.0, -0.1) * (noise(q * 0.9 + 8.0) - 0.5) * 2.0;
  float bubble = hash(floor(p / 5.0) + 61.0);
  c += u_shine * 0.16 * step(0.985, bubble) * inside(length(fract(p / 5.0) - 0.5) * 5.0 - 1.1);
  // Details are painted onto the glass in dark brown and fired.
  float here = lum(src(p)), near = 0.0;
  for (int i = 0; i < 8; i++) near += lum(src(p + vec2(cos(float(i) * 0.7854), sin(float(i) * 0.7854)) * max(2.0, s * 0.16)));
  float trace = smoothstep(0.03, 0.16, near / 8.0 - here) * 0.9 + smoothstep(0.06, 0.5, lum(pane.rgb) - here) * 0.55;
  c = mix(c, c * vec3(0.16, 0.1, 0.07), clamp(trace, 0.0, 1.0) * u_paint);
  // Light spreads past the seams from bright glass.
  c += lit * lit * 0.16 * u_shine;
  // Lead is round, so its side to the light shines a little.
  vec2 slope = away / max(others, 0.001);
  float sheen = clamp(0.5 + dot(slope, vec2(0.7, 0.7)) * 0.8, 0.0, 1.0);
  vec3 metal = u_leadingColor * (0.7 + 0.7 * sheen) + vec3(0.05, 0.055, 0.06) * sheen * (0.6 + 0.8 * noise(p * 0.6)) + lit * lit * 0.07 * u_shine;
  // Next to it lies a thin shadow.
  c *= 1.0 - 0.35 * smoothstep(0.02, 0.2, line);
  return mix(c, metal, lead);
}`,optionTypes:fm});var vm=V(_m);let ym=null;const bm=(e,t,n,r,i,a)=>{let o=Y();if(!o)return null;let{gl:s,canvas:c}=o,l=(e=>ym||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_amplitude;
uniform float u_frequency;
uniform float u_phase;

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  float shift = u_amplitude * sin(jsY * u_frequency * 6.28318530718 / u_res.y + u_phase);
  float srcX = jsX + shift;
  float x0 = floor(srcX);
  float x1 = x0 + 1.0;
  float fx = srcX - x0;
  float sx0 = clamp(x0, 0.0, u_res.x - 1.0);
  float sx1 = clamp(x1, 0.0, u_res.x - 1.0);

  vec4 c0 = texture(u_source, vec2((sx0 + 0.5) / u_res.x, 1.0 - (jsY + 0.5) / u_res.y));
  vec4 c1 = texture(u_source, vec2((sx1 + 0.5) / u_res.x, 1.0 - (jsY + 0.5) / u_res.y));
  vec4 c = clamp(c0 * (1.0 - fx) + c1 * fx, 0.0, 1.0);
  fragColor = vec4(c.rgb, c.a);
}
`,[`u_source`,`u_res`,`u_amplitude`,`u_frequency`,`u_phase`])})(s),u=z(s);X(c,t,n);let d=L(s,`scanlineWarp:source`,t,n);return A(s,d,e),K(s,null,t,n,l.prog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,d.tex),s.uniform1i(l.prog.uniforms.u_source,0),s.uniform2f(l.prog.uniforms.u_res,t,n),s.uniform1f(l.prog.uniforms.u_amplitude,r),s.uniform1f(l.prog.uniforms.u_frequency,i),s.uniform1f(l.prog.uniforms.u_phase,a)},u),B(c,t,n)},xm={amplitude:{type:G,range:[0,50],step:1,default:10,desc:`Horizontal wave displacement`},frequency:{type:G,range:[.1,10],step:.1,default:2,desc:`Wave oscillation frequency`},phase:{type:G,range:[0,360],step:1,default:0,desc:`Wave phase offset in degrees`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:12,desc:`Preview animation frame rate`},animate:{type:re,label:`Animate`,toggle:!0,desc:`Start or stop movement of the scanline-warp phase`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)}},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},Sm={amplitude:xm.amplitude.default,frequency:xm.frequency.default,phase:xm.phase.default,animSpeed:xm.animSpeed.default,palette:{...xm.palette.default,options:{levels:256}}};var Cm=V({name:`Scanline Warp`,func:(e,t=Sm)=>{let{amplitude:n,frequency:r,phase:i,palette:a}=t,o=t._frameIndex||0,s=e.width,c=e.height,l=i*Math.PI/180,u=bm(e,s,c,n,r,l+o*.2);if(!u)return e;let d=Z(a),p=d?u:f(u,s,c,a);return v(`Scanline Warp`,`WebGL2`,`amp=${n} freq=${r}${d?``:`+palettePass`}`),p??e},options:Sm,optionTypes:xm,defaults:Sm,temporal:!0,requiresGL:!0});const wm=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_bayer[64];   // normalised 0..1
uniform int   u_matrixN;     // 2, 4, or 8
uniform float u_levelsR;
uniform float u_levelsG;
uniform float u_levelsB;
uniform bool  u_linear;
${cr}
${ht}

float bayerAt(int bx, int by) {
  // Matrix is stored row-major in 8×8 space; for smaller N we only
  // fill the top-left NxN block of that 8×8 array on the JS side.
  return u_bayer[by * 8 + bx];
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  vec4 c = texture(u_source, vec2((jsX + 0.5) / u_res.x, 1.0 - (jsY + 0.5) / u_res.y));
  int bx = int(mod(jsX, float(u_matrixN)));
  int by = int(mod(jsY, float(u_matrixN)));
  float threshold = bayerAt(bx, by);

  vec3 levels = vec3(u_levelsR, u_levelsG, u_levelsB);
  vec3 quantized = dl_pickLevel(c.rgb, vec3(threshold), levels, u_linear);
  float r = quantized.r;
  float g = quantized.g;
  float b = quantized.b;
  // Match JS's final *255 round-trip (integer RGB bytes).
  r = floor(r * 255.0 + 0.5) / 255.0;
  g = floor(g * 255.0 + 0.5) / 255.0;
  b = floor(b * 255.0 + 0.5) / 255.0;
  fragColor = vec4(r, g, b, c.a);
}
`;let Tm=null;const Em=(e,t,n,r,i,a,o,s,c)=>{let l=Y();if(!l)return null;let{gl:u,canvas:d}=l,f=(e=>Tm||={prog:H(e,wm,[`u_source`,`u_res`,`u_bayer[0]`,`u_matrixN`,`u_levelsR`,`u_levelsG`,`u_levelsB`,`u_linear`])})(u),p=z(u);X(d,t,n);let m=i*i,h=/* @__PURE__ */ new Float32Array(64);for(let e=0;e<i;e++)for(let t=0;t<i;t++)h[e*8+t]=(r[e][t]+.5)/m;let g=L(u,`posterizeDither:source`,t,n);return A(u,g,e),K(u,null,t,n,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,g.tex),u.uniform1i(f.prog.uniforms.u_source,0),u.uniform2f(f.prog.uniforms.u_res,t,n),u.uniform1fv(f.prog.uniforms[`u_bayer[0]`],h),u.uniform1i(f.prog.uniforms.u_matrixN,i),u.uniform1f(f.prog.uniforms.u_levelsR,a),u.uniform1f(f.prog.uniforms.u_levelsG,o),u.uniform1f(f.prog.uniforms.u_levelsB,s),u.uniform1i(f.prog.uniforms.u_linear,+!!c)},p),B(d,t,n)},eh={"2x2":`2x2`,"4x4":`4x4`,"8x8":`8x8`},th=e=>{if(e===1)return[[0,2],[3,1]];let t=th(e-1),n=t.length,r=n*2,i=[];for(let e=0;e<r;e++){i[e]=[];for(let a=0;a<r;a++){let r=e%n,o=a%n,s=[0,2,3,1][(e<n?0:2)+(a<n?0:1)];i[e][a]=4*t[r][o]+s}}return i},nh=e=>{let t;t=e===`2x2`?1:e===`4x4`?2:3;let n=th(t);return{matrix:n,n:n.length}},rh={levelsR:{type:G,range:[2,16],step:1,default:4,desc:`Quantization levels for red`},levelsG:{type:G,range:[2,16],step:1,default:4,desc:`Quantization levels for green`},levelsB:{type:G,range:[2,16],step:1,default:4,desc:`Quantization levels for blue`},matrixSize:{type:R,options:[{name:`2x2`,value:eh[`2x2`]},{name:`4x4`,value:eh[`4x4`]},{name:`8x8`,value:eh[`8x8`]}],default:eh[`4x4`],desc:`Bayer dither matrix size`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},ih={levelsR:rh.levelsR.default,levelsG:rh.levelsG.default,levelsB:rh.levelsB.default,matrixSize:rh.matrixSize.default,palette:{...rh.palette.default,options:{levels:256}}};var ah=V({name:`Posterize Dither`,func:(e,t=ih)=>{let n=(e,t)=>{let n=typeof e==`number`?e:NaN;return Math.round(Math.max(2,Math.min(16,Number.isFinite(n)?n:t)))},r=n(t.levelsR,ih.levelsR),i=n(t.levelsG,ih.levelsG),a=n(t.levelsB,ih.levelsB),o=Object.values(eh).includes(t.matrixSize)?t.matrixSize:ih.matrixSize,s=t.palette??ih.palette,c=e.width,l=e.height,{matrix:u,n:d}=nh(o),p=Em(e,c,l,u,d,r,i,a,t._linearize===!0);if(!p)return e;let m=Z(s),h=m?p:f(p,c,l,s);return v(`Posterize Dither`,`WebGL2`,`matrix=${o}${m?``:`+palettePass`}`),h??e},options:ih,optionTypes:rh,defaults:ih,requiresGL:!0});const oh={x:{type:G,range:[0,1],step:.01,default:.76,label:`Place across`,desc:`Where its middle is across`},y:{type:G,range:[0,1],step:.01,default:.74,label:`Place down`,desc:`Where its middle is down`},size:{type:G,range:[.05,1.5],step:.01,default:.4,desc:`How large it is, as a part of the picture`},angle:{type:G,range:[-180,180],step:1,default:0,desc:`How far it is turned`},corners:{type:G,range:[0,1],step:.05,default:.1,desc:`How round its corners are. At 1 its short sides are half circles`},border:{type:G,range:[0,.1],step:.005,default:.01,desc:`How wide its border is`},color:{type:E,default:[255,255,255],label:`Border color`,desc:`Its border`},behind:{type:I,default:!0,label:`Picture behind`,desc:`Keeps the picture behind it. Turn it off on a branch, to see the chain there`}},sh={x:oh.x.default,y:oh.y.default,size:oh.size.default,angle:oh.angle.default,corners:oh.corners.default,border:oh.border.default,color:oh.color.default,behind:oh.behind.default};var ch=V({name:`Picture in Picture`,func:(e,t=sh)=>{let{width:n,height:r}=e,{behind:i,color:a}={...sh,...t},o=e=>{let n=Number(t[e]??sh[e]);return Number.isFinite(n)?n:sh[e]},s=l(e,i),c=s.getContext(`2d`);if(!c)return e;let[u,d]=[n*o(`size`),r*o(`size`)],f=Math.min(u,d);c.save(),c.translate(n*o(`x`),r*o(`y`)),c.rotate(o(`angle`)*Math.PI/180),c.beginPath(),c.roundRect(-u/2,-d/2,u,d,f/2*o(`corners`)),c.save(),c.clip(),c.imageSmoothingQuality=`high`,c.drawImage(e,-u/2,-d/2,u,d),c.restore();let p=Math.min(n,r)*o(`border`);return p>0&&(c.lineWidth=p,c.strokeStyle=`rgb(${a.map(Number).join()})`,c.stroke()),c.restore(),s},options:sh,optionTypes:oh,defaults:sh,description:`Lays a small copy over the picture. On a branch it is a window onto other filters`,noGL:`it is one drawing of the picture, which the canvas already does on the GPU`,noWASM:`it is one drawing of the picture, which the canvas already does on the GPU`});const lh={P22_COLOR:`P22_COLOR`,LONG_PERSISTENCE:`LONG_PERSISTENCE`,CUSTOM_T10:`CUSTOM_T10`,LEGACY_FRAME:`LEGACY_FRAME`},uh={profile:{type:R,options:[{name:`P22 color TV (measured)`,value:lh.P22_COLOR},{name:`Long-persistence display`,value:lh.LONG_PERSISTENCE},{name:`Custom decay-to-10%`,value:lh.CUSTOM_T10},{name:`Legacy per-frame`,value:lh.LEGACY_FRAME}],default:lh.P22_COLOR,desc:`Phosphor timing model; standard P22 is fast while long persistence is explicit`},refreshRate:{type:G,range:[24,240],step:1,default:60,desc:`Display refresh used to convert measured milliseconds into per-frame retention`},redT10Ms:{type:G,range:[.01,1e3],step:.01,default:1,desc:`Custom red decay time to 10% of initial luminance, in milliseconds`,visibleWhen:e=>e.profile===lh.CUSTOM_T10},greenT10Ms:{type:G,range:[.01,1e3],step:.01,default:.06,desc:`Custom green decay time to 10% of initial luminance, in milliseconds`,visibleWhen:e=>e.profile===lh.CUSTOM_T10},blueT10Ms:{type:G,range:[.01,1e3],step:.01,default:.022,desc:`Custom blue decay time to 10% of initial luminance, in milliseconds`,visibleWhen:e=>e.profile===lh.CUSTOM_T10},redDecay:{type:G,range:[.01,.3],step:.01,default:.15,desc:`Legacy red loss per rendered frame`,visibleWhen:e=>e.profile===lh.LEGACY_FRAME},greenDecay:{type:G,range:[.01,.3],step:.01,default:.05,desc:`Legacy green loss per rendered frame`,visibleWhen:e=>e.profile===lh.LEGACY_FRAME},blueDecay:{type:G,range:[.01,.3],step:.01,default:.2,desc:`Legacy blue loss per rendered frame`,visibleWhen:e=>e.profile===lh.LEGACY_FRAME}},dh={profile:uh.profile.default,refreshRate:uh.refreshRate.default,redT10Ms:uh.redT10Ms.default,greenT10Ms:uh.greenT10Ms.default,blueT10Ms:uh.blueT10Ms.default,redDecay:uh.redDecay.default,greenDecay:uh.greenDecay.default,blueDecay:uh.blueDecay.default};let fh=null;var ph=V({history:{prevOutput:!0},name:`Phosphor Decay`,func:(e,t=dh)=>{let n=String(t.profile??dh.profile),r=Number(t.refreshRate??dh.refreshRate),i;i=n===lh.P22_COLOR?[an(1,r),an(.06,r),an(.022,r)]:n===lh.LONG_PERSISTENCE?[an(90,r),an(180,r),an(70,r)]:n===lh.CUSTOM_T10?[an(Number(t.redT10Ms??dh.redT10Ms),r),an(Number(t.greenT10Ms??dh.greenT10Ms),r),an(Number(t.blueT10Ms??dh.blueT10Ms),r)]:[1-Number(t.redDecay??dh.redDecay),1-Number(t.greenDecay??dh.greenDecay),1-Number(t.blueDecay??dh.blueDecay)];let a=t._prevOutput??null,o=e.width,s=e.height,c=Y();if(!c)return he(o,s);let{gl:l,canvas:u}=c,d=(e=>fh||=H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_history;
uniform vec3  u_retain;
uniform float u_haveHist;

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

void main() {
  vec4 source = texture(u_source, v_uv);
  vec3 glow = source.rgb;
  if (u_haveHist > 0.5) {
    vec3 last = texture(u_history, v_uv).rgb;
    vec3 decayed = linearToSrgb(srgbToLinear(last) * u_retain);
    // History is 8-bit: a slow decay must lose at least one level, or rounding holds it still.
    vec3 fading = step(u_retain, vec3(0.99999));
    glow = max(glow, mix(decayed, min(decayed, last - 1.0 / 255.0), fading));
  }
  fragColor = vec4(clamp(glow, 0.0, 1.0), source.a);
}
`,[`u_source`,`u_history`,`u_retain`,`u_haveHist`]))(l),f=z(l);X(u,o,s);let p=L(l,`phosphorDecay:source`,o,s);A(l,p,e);let m=L(l,`phosphorDecay:history`,o,s),h=!!a&&a.length===o*s*4;h&&(l.bindTexture(l.TEXTURE_2D,m.tex),l.pixelStorei(l.UNPACK_FLIP_Y_WEBGL,!0),l.texSubImage2D(l.TEXTURE_2D,0,0,0,o,s,l.RGBA,l.UNSIGNED_BYTE,a)),K(l,null,o,s,d,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.uniforms.u_source,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,h?m.tex:p.tex),l.uniform1i(d.uniforms.u_history,1),l.uniform3f(d.uniforms.u_retain,i[0],i[1],i[2]),l.uniform1f(d.uniforms.u_haveHist,+!!h)},f);let g=B(u,o,s);return g?(v(`Phosphor Decay`,`WebGL2`,`${n} retain=${i.map(e=>e.toFixed(3)).join(`/`)}`),g):he(o,s)},optionTypes:uh,options:dh,defaults:dh,description:`Refresh-aware CRT phosphor persistence with measured P22 timing, custom decay-to-10% values, and explicit long-afterglow profiles`,temporal:!0,requiresGL:!0});const mh={HORIZONTAL:`HORIZONTAL`,VERTICAL:`VERTICAL`},hh={CENTER:`CENTER`,LEFT:`LEFT`,RIGHT:`RIGHT`},gh={direction:{type:R,options:[{name:`Horizontal (columns = time)`,value:mh.HORIZONTAL},{name:`Vertical (rows = time)`,value:mh.VERTICAL}],default:mh.HORIZONTAL,desc:`Whether columns or rows represent time slices`},depth:{type:G,range:[2,60],step:1,default:30,desc:`Frames of history to scan across`},reverse:{type:I,default:!1,desc:`Flip the time direction`},scanLine:{type:R,options:[{name:`Center`,value:hh.CENTER},{name:`Left / Top`,value:hh.LEFT},{name:`Right / Bottom`,value:hh.RIGHT}],default:hh.CENTER,desc:`Where the present is. Time runs back from there.`}},_h={direction:gh.direction.default,depth:gh.depth.default,reverse:gh.reverse.default,scanLine:gh.scanLine.default};let vh=null;const yh=/* @__PURE__ */ new Map,bh=(e,t,n,r,i,a)=>{for(let[r,{tex:i,lastFrame:a}]of yh)r!==t&&Math.abs(n-a)>1&&(e.deleteTexture(i),yh.delete(r));let o=`${r}x${i}x${a}`,s=yh.get(t);if(s&&s.size===o)return n===0&&(s.head=s.filled=0),s.lastFrame=n,s;s&&e.deleteTexture(s.tex),yh.delete(t);let c=e.createTexture();if(!c)return null;e.bindTexture(e.TEXTURE_2D_ARRAY,c),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage3D(e.TEXTURE_2D_ARRAY,0,e.RGBA8,r,i,a,0,e.RGBA,e.UNSIGNED_BYTE,null);let l={tex:c,size:o,head:0,filled:0,lastFrame:n};return yh.set(t,l),l};var xh=V({name:`Slit Scan`,func:(e,t=_h)=>{let n=String(t.direction??_h.direction),r=!!(t.reverse??_h.reverse),i=String(t.scanLine??_h.scanLine),a=Number(t.depth??_h.depth),o=Number(t._frameIndex??0),s=e.width,c=e.height,l=s*c*4,u=Math.max(2,Math.floor(0x8000000/l));a=Math.min(Math.max(2,Math.round(a)),u);let d=Y();if(!d)return he(s,c);let{gl:f,canvas:p}=d,m=(e=>vh||=H(e,`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2DArray u_frames;
uniform int u_filled;
uniform int u_capacity;
uniform int u_head;       // next-write index modulo capacity
uniform int u_horizontal; // 1 horizontal, 0 vertical
uniform int u_reverse;
uniform int u_live;       // where the newest slice is: 0 start, 1 centre, 2 end
uniform vec2 u_resolution;

void main() {
  if (u_filled <= 0) { fragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
  float slicePos = u_horizontal == 1 ? floor(v_uv.x * u_resolution.x) : floor(v_uv.y * u_resolution.y);
  float slices   = u_horizontal == 1 ? u_resolution.x : u_resolution.y;
  float along = slicePos / max(1.0, slices - 1.0);
  if (u_horizontal == 0) along = 1.0 - along;
  float age = u_live == 0 ? along : u_live == 2 ? 1.0 - along : abs(along * 2.0 - 1.0);
  if (u_reverse == 1) age = 1.0 - age;
  int idx = int(floor(age * float(u_filled - 1) + 0.5));
  // Newest layer = (head - 1) mod capacity. Reading idx frames back:
  int newest = (u_head - 1 + u_capacity) - (((u_head - 1 + u_capacity) / u_capacity) * u_capacity);
  int layerSigned = newest - idx;
  int layer = (layerSigned + u_capacity * 64) - (((layerSigned + u_capacity * 64) / u_capacity) * u_capacity);
  fragColor = texture(u_frames, vec3(v_uv, float(layer)));
}
`,[`u_frames`,`u_filled`,`u_capacity`,`u_head`,`u_horizontal`,`u_reverse`,`u_live`,`u_resolution`]))(f),h=z(f);X(p,s,c);let g=bh(f,t._chainIndex??0,o,s,c,a);if(!g)return he(s,c);let _=g.head%a;f.bindTexture(f.TEXTURE_2D_ARRAY,g.tex),f.pixelStorei(f.UNPACK_FLIP_Y_WEBGL,!0),f.texSubImage3D(f.TEXTURE_2D_ARRAY,0,0,0,_,s,c,1,f.RGBA,f.UNSIGNED_BYTE,e),g.head++,g.filled=Math.min(g.filled+1,a),K(f,null,s,c,m,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D_ARRAY,g.tex),f.uniform1i(m.uniforms.u_frames,0),f.uniform1i(m.uniforms.u_filled,g.filled),f.uniform1i(m.uniforms.u_capacity,a),f.uniform1i(m.uniforms.u_head,g.head),f.uniform1i(m.uniforms.u_horizontal,+(n===mh.HORIZONTAL)),f.uniform1i(m.uniforms.u_reverse,+!!r),f.uniform1i(m.uniforms.u_live,i===hh.LEFT?0:i===hh.RIGHT?2:1),f.uniform2f(m.uniforms.u_resolution,s,c)},h);let y=B(p,s,c);return y?(v(`Slit Scan`,`WebGL2`,`dir=${n} depth=${a}`),y):he(s,c)},optionTypes:gh,options:_h,defaults:_h,description:`Each column/row shows a different point in time — surreal temporal stretching`,temporal:!0,requiresGL:!0});n(()=>{yh.clear()});const Sh={RECT_TO_POLAR:`RECT_TO_POLAR`,POLAR_TO_RECT:`POLAR_TO_RECT`},Ch={NEAREST:`NEAREST`,BILINEAR:`BILINEAR`},wh={mode:{type:R,options:[{name:`Rect -> Polar`,value:Sh.RECT_TO_POLAR},{name:`Polar -> Rect`,value:Sh.POLAR_TO_RECT}],default:Sh.RECT_TO_POLAR,desc:`Wrap the image around a circle or unwrap a circular image into a strip`},centerX:{type:G,range:[0,1],step:.01,default:.5,desc:`Horizontal center of the transform`},centerY:{type:G,range:[0,1],step:.01,default:.5,desc:`Vertical center of the transform`},angle:{type:G,range:[-180,180],step:1,default:0,desc:`Rotation offset in degrees`},interpolation:{type:R,options:[{name:`Nearest`,value:Ch.NEAREST},{name:`Bilinear`,value:Ch.BILINEAR}],default:Ch.BILINEAR,desc:`Sampling method for remapped pixels`}},Th={mode:wh.mode.default,centerX:wh.centerX.default,centerY:wh.centerY.default,angle:wh.angle.default,interpolation:wh.interpolation.default};let Eh=null;var eg=V({name:`Polar Transform`,func:(e,t=Th)=>{let{mode:n,centerX:r,centerY:i,angle:a,interpolation:o}=t,s=e.width,c=e.height,u=s*r,d=c*i,f=Math.max(1,Math.min(s,c)*.5),p=a*Math.PI/180;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:r,canvas:i}=t,a=(e=>Eh||={polar:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_mode;         // 0 RECT_TO_POLAR, 1 POLAR_TO_RECT
uniform vec2  u_center;       // centre pixel coords
uniform float u_angleOffset;  // radians
uniform float u_maxRadius;
uniform int   u_nearest;

// Nearest sampler mirroring JS sampleNearest: round-half-to-even truncation,
// clamped.
vec4 samplePx(float sx, float sy) {
  if (u_nearest == 1) {
    float cx = clamp(floor(sx + 0.5), 0.0, u_res.x - 1.0);
    float cy = clamp(floor(sy + 0.5), 0.0, u_res.y - 1.0);
    return texelFetch(u_source, ivec2(int(cx), int(u_res.y - 1.0 - cy)), 0);
  }
  // Bilinear via texture() with GL_LINEAR — matches utils.sampleBilinear
  // semantics to within sub-pixel rounding.
  vec2 uv = vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y);
  return texture(u_source, clamp(uv, vec2(0.0), vec2(1.0)));
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float sx = 0.0, sy = 0.0;
  bool visible = true;

  if (u_mode == 0) {
    float dx = x - u_center.x;
    float dy = y - u_center.y;
    float radius = sqrt(dx * dx + dy * dy);
    if (radius > u_maxRadius) {
      visible = false;
    } else if (radius > 0.0) {
      // The pole samples (0, 0) for every rotation. atan(0, 0) is undefined.
      float theta = atan(dy, dx) - u_angleOffset;
      if (theta < 0.0) theta += 6.28318530718;
      sx = theta / 6.28318530718 * (u_res.x - 1.0);
      sy = radius / u_maxRadius * (u_res.y - 1.0);
    }
  } else {
    float theta = (x / max(1.0, u_res.x - 1.0)) * 6.28318530718 + u_angleOffset;
    float radius = y / max(1.0, u_res.y - 1.0) * u_maxRadius;
    sx = u_center.x + cos(theta) * radius;
    sy = u_center.y + sin(theta) * radius;
  }

  if (!visible) {
    fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }
  fragColor = samplePx(sx, sy);
}
`,[`u_source`,`u_res`,`u_mode`,`u_center`,`u_angleOffset`,`u_maxRadius`,`u_nearest`])})(r),l=z(r);X(i,s,c);let m=L(r,`polarTransform:source`,s,c);A(r,m,e);let h=o===Ch.BILINEAR;r.bindTexture(r.TEXTURE_2D,m.tex),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,h?r.LINEAR:r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,h?r.LINEAR:r.NEAREST),K(r,null,s,c,a.polar,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,m.tex),r.uniform1i(a.polar.uniforms.u_source,0),r.uniform2f(a.polar.uniforms.u_res,s,c),r.uniform1i(a.polar.uniforms.u_mode,+(n===Sh.POLAR_TO_RECT)),r.uniform2f(a.polar.uniforms.u_center,u,d),r.uniform1f(a.polar.uniforms.u_angleOffset,p),r.uniform1f(a.polar.uniforms.u_maxRadius,f),r.uniform1i(a.polar.uniforms.u_nearest,+(o===Ch.NEAREST))},l);let g=B(i,s,c);if(r.bindTexture(r.TEXTURE_2D,m.tex),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.NEAREST),g)return v(`Polar Transform`,`WebGL2`,`${n} ${o}`),g}}O(`Polar Transform`,!1,`fallback JS`);let m=l(e,!1),h=e.getContext(`2d`),g=m.getContext(`2d`);if(!h||!g)return e;let _=h.getImageData(0,0,s,c).data,y=new Uint8ClampedArray(_.length),b=o===Ch.NEAREST?oe:fe,x=[0,0,0,255];for(let e=0;e<c;e++)for(let t=0;t<s;t++){let r=0,i=0,a=!0;if(n===Sh.RECT_TO_POLAR){let n=t-u,o=e-d,l=Math.sqrt(n*n+o*o);if(l>f)a=!1;else{let e=Math.atan2(o,n)-p;e<0&&(e+=Math.PI*2),r=e/(Math.PI*2)*(s-1),i=l/f*(c-1)}}else{let n=t/Math.max(1,s-1)*Math.PI*2+p,a=e/Math.max(1,c-1)*f;r=u+Math.cos(n)*a,i=d+Math.sin(n)*a}let o=(e*s+t)*4;a?(b(_,s,c,r,i,x),y[o]=x[0],y[o+1]=x[1],y[o+2]=x[2],y[o+3]=x[3]):(y[o]=0,y[o+1]=0,y[o+2]=0,y[o+3]=255)}return g.putImageData(new ImageData(y,s,c),0,0),m},optionTypes:wh,options:Th,defaults:Th});const tg={outlineColor:{type:E,default:[0,0,0],desc:`Border color painted around sharp color changes`},outlineWidth:{type:G,range:[.1,4],step:.1,default:1,desc:`Thickness of the sprite-like outline`},mergeThreshold:{type:G,range:[0,128],step:1,default:24,desc:`Neighbor color difference required before drawing an outline`}},ng={outlineColor:tg.outlineColor.default,outlineWidth:tg.outlineWidth.default,mergeThreshold:tg.mergeThreshold.default},rg=(e,t,n)=>{let r=e[t+3]/255,i=e[n+3]/255,a=(Math.abs(e[t]*r-e[n]*i)+Math.abs(e[t+1]*r-e[n+1]*i)+Math.abs(e[t+2]*r-e[n+2]*i))/3;return Math.max(a,Math.abs(e[t+3]-e[n+3]))};let ig=null;const ag=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))};var og=V({name:`Pixel Outline`,func:(e,t=ng)=>{let n=((e,t)=>Array.isArray(e)&&e.length>=3&&e.slice(0,3).every(e=>Number.isFinite(Number(e)))?e.slice(0,3).map(e=>Math.max(0,Math.min(255,Number(e)))):t)(t.outlineColor,ng.outlineColor),r=ag(t.outlineWidth,ng.outlineWidth,.1,4),i=ag(t.mergeThreshold,ng.mergeThreshold,0,128),a=e.width,o=e.height;if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:s,canvas:c}=t,l=(e=>ig||={po:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_threshold;    // 0..128 (operates in 0..255 space)
uniform float u_width;
uniform vec3  u_outlineColor;

vec4 samplePx(float sx, float sy) {
  float cx = clamp(floor(sx + 0.5), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy + 0.5), 0.0, u_res.y - 1.0);
  vec2 uv = vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y);
  return texture(u_source, uv);
}

float rgbaDelta(vec4 a, vec4 b) {
  vec3 d = abs(a.rgb * a.a - b.rgb * b.a) * 255.0;
  return max((d.r + d.g + d.b) / 3.0, abs(a.a - b.a) * 255.0);
}

// Is pixel (x, y) a 4-neighbour edge? (Matches the CPU edge detector.)
bool isEdge(float x, float y) {
  vec4 c = samplePx(x, y);
  return rgbaDelta(c, samplePx(x - 1.0, y)) > u_threshold
      || rgbaDelta(c, samplePx(x + 1.0, y)) > u_threshold
      || rgbaDelta(c, samplePx(x, y - 1.0)) > u_threshold
      || rgbaDelta(c, samplePx(x, y + 1.0)) > u_threshold;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 self = texture(u_source, suv);

  float nearest = 1e6;
  for (int ky = -4; ky <= 4; ky++) {
    for (int kx = -4; kx <= 4; kx++) {
        float distance = length(vec2(float(kx), float(ky)));
        if (distance >= u_width) continue;
        float nx = x + float(kx);
        float ny = y + float(ky);
        if (nx < 0.0 || nx >= u_res.x || ny < 0.0 || ny >= u_res.y) continue;
        if (isEdge(nx, ny)) nearest = min(nearest, distance);
    }
  }
  float coverage = clamp(u_width - nearest, 0.0, 1.0);
  vec3 rgb = mix(self.rgb, u_outlineColor, coverage);
  fragColor = vec4(clamp(rgb, 0.0, 1.0), self.a);
}
`,[`u_source`,`u_res`,`u_threshold`,`u_width`,`u_outlineColor`])})(s),u=z(s);X(c,a,o);let d=L(s,`pixelOutline:source`,a,o);A(s,d,e),K(s,null,a,o,l.po,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,d.tex),s.uniform1i(l.po.uniforms.u_source,0),s.uniform2f(l.po.uniforms.u_res,a,o),s.uniform1f(l.po.uniforms.u_threshold,i),s.uniform1f(l.po.uniforms.u_width,r),s.uniform3f(l.po.uniforms.u_outlineColor,n[0]/255,n[1]/255,n[2]/255)},u);let f=B(c,a,o);if(f)return v(`Pixel Outline`,`WebGL2`,`w=${r} thresh=${i}`),f}}O(`Pixel Outline`,!1,`fallback JS`);let s=l(e,!1),c=e.getContext(`2d`),u=s.getContext(`2d`);if(!c||!u)return e;let d=c.getImageData(0,0,a,o).data,f=new Uint8Array(a*o);for(let e=0;e<o;e++)for(let t=0;t<a;t++){let n=W(t,e,a),r=!1;t>0&&rg(d,n,W(t-1,e,a))>i&&(r=!0),!r&&t<a-1&&rg(d,n,W(t+1,e,a))>i&&(r=!0),!r&&e>0&&rg(d,n,W(t,e-1,a))>i&&(r=!0),!r&&e<o-1&&rg(d,n,W(t,e+1,a))>i&&(r=!0),f[e*a+t]=+!!r}let p=new Uint8ClampedArray(d);for(let e=0;e<o;e++)for(let t=0;t<a;t++){let i=1/0;for(let n=-4;n<=4;n++)for(let s=-4;s<=4;s++){let c=Math.hypot(s,n);if(c>=r)continue;let l=t+s,u=e+n;l<0||l>=a||u<0||u>=o||f[u*a+l]&&(i=Math.min(i,c))}let s=Math.max(0,Math.min(1,r-i));if(s<=0)continue;let c=W(t,e,a);p[c]=Math.round(d[c]+(n[0]-d[c])*s),p[c+1]=Math.round(d[c+1]+(n[1]-d[c+1])*s),p[c+2]=Math.round(d[c+2]+(n[2]-d[c+2])*s)}return u.putImageData(new ImageData(p,a,o),0,0),s},optionTypes:tg,options:ng,defaults:ng});let sg=null;const cg=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>sg||={die:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_threshold;   // 0..255 luma cutoff: inked where luma < threshold

const int MORPH_R = 2;        // opening/closing radius (speckle cleanup)

float lumaAt(vec2 ij) {
  vec2 c = clamp(ij, vec2(0.0), u_res - 1.0);
  vec2 uv = vec2((c.x + 0.5) / u_res.x, (c.y + 0.5) / u_res.y);
  vec3 rgb = texture(u_source, uv).rgb * 255.0;
  return rgb.r * 0.2126 + rgb.g * 0.7152 + rgb.b * 0.0722;
}

// Raw binary die: 1 = inked (dark), 0 = paper.
float inkedAt(vec2 ij) {
  return lumaAt(ij) < u_threshold ? 1.0 : 0.0;
}

// Opened membership over a 5-tap plus, so an isolated interior pinhole (a lone
// bright/specular pixel inside a solid mass) does NOT register as a paper edge
// and cannot spawn break-up halos in the interior; connected thin features still do.
float coverageAt(vec2 ij) {
  return (inkedAt(ij)
        + inkedAt(ij + vec2(1.0, 0.0)) + inkedAt(ij + vec2(-1.0, 0.0))
        + inkedAt(ij + vec2(0.0, 1.0)) + inkedAt(ij + vec2(0.0, -1.0))) / 5.0;
}

void main() {
  vec2 ij = floor(v_uv * u_res);

  // Binary die + morphological opening/closing. The fraction of inked
  // pixels over a small neighbourhood removes isolated speckle and fills
  // pinholes; binarising that coverage at 0.5 is a median-style open+close.
  float cov = 0.0;
  for (int dy = -MORPH_R; dy <= MORPH_R; dy++) {
    for (int dx = -MORPH_R; dx <= MORPH_R; dx++) {
      cov += inkedAt(ij + vec2(float(dx), float(dy)));
    }
  }
  fragColor = vec4(cov / 25.0, coverageAt(ij) < 0.5 ? 1.0 : 0.0, 0.0, 1.0);
}
`,[`u_source`,`u_res`,`u_threshold`]),prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_die;
uniform vec2  u_res;
uniform float u_roughness;   // 0..1 edge break-up / uneven-inking amount
uniform vec3  u_inkColor;    // 0..255
uniform vec3  u_paperColor;  // 0..255

const int EDGE_R  = 5;        // edge-distance scan radius (px)

// Deterministic value noise, seeded from pixel coords only.
float hash21(vec2 p) {
  p = floor(p);
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);
  vec2 ij = vec2(jsX, jsY);
  vec2 suv = vec2((jsX + 0.5) / u_res.x, 1.0 - (jsY + 0.5) / u_res.y);
  float srcA = texture(u_source, suv).a;

  // (1)+(2) The cleaned die.
  float cov = texture(u_die, suv).r;
  // Anti-aliased solid mask around the 0.5 iso-level of the cleaned die.
  float solid = smoothstep(0.5 - 0.12, 0.5 + 0.12, cov);

  // (3) Distance to the nearest NON-inked (paper) pixel within a bounded
  // radius, measured on the OPENED field so pinholes are not false edges.
  // Interior pixels find no paper and saturate at EDGE_R.
  float best = float(EDGE_R);
  for (int dy = -EDGE_R; dy <= EDGE_R; dy++) {
    for (int dx = -EDGE_R; dx <= EDGE_R; dx++) {
      float r = length(vec2(float(dx), float(dy)));
      if (r > float(EDGE_R)) continue;                 // circular window
      ivec2 at = clamp(ivec2(floor(px)) + ivec2(dx, dy), ivec2(0), ivec2(u_res) - 1);
      if (texelFetch(u_die, at, 0).g > 0.5) {
        best = min(best, r);
      }
    }
  }
  // edgeProx = 1 at the boundary, 0 deep in the interior.
  float edgeProx = 1.0 - clamp(best / float(EDGE_R), 0.0, 1.0);

  // (4) Uneven ink pressure from LOW-FREQUENCY noise (coarse cells, two
  // octaves) — not per-pixel white noise — so the print reads as organic
  // blotches of pressure rather than dither.
  float blotch =
      valueNoise(ij / 6.0)  * 0.65 +
      valueNoise(ij / 13.0) * 0.35;

  // Break-up concentrates where edgeProx is high; its strength is roughness.
  // A coarse blotch below the local demand flakes the ink away to paper, so
  // chunks break off at the boundary while the interior stays solid.
  float breakDemand = edgeProx * u_roughness;
  // roughness 0 => a perfectly clean die (no flaking from noise minima).
  float keep = u_roughness <= 0.0 ? 1.0 : smoothstep(breakDemand - 0.06, breakDemand + 0.06, blotch);
  float ink = solid * keep;

  // (5) Blotchy ink density from the same low-frequency field: uneven inking
  // in the interior, output ink where the die is inked and not broken away,
  // paper elsewhere. Source alpha is preserved exactly.
  float density = mix(1.0 - 0.28 * u_roughness, 1.0, blotch);
  vec3 inkShade = mix(u_paperColor, u_inkColor, density);
  vec3 rgb = mix(u_paperColor, inkShade, ink) / 255.0;
  fragColor = vec4(clamp(rgb, 0.0, 1.0), srcA);
}
`,[`u_source`,`u_die`,`u_res`,`u_roughness`,`u_inkColor`,`u_paperColor`])})(c),d=z(c);X(l,t,n);let f=L(c,`stamp:source`,t,n);A(c,f,e);let p=L(c,`stamp:die`,t,n);return K(c,p,t,n,u.die,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.die.uniforms.u_source,0),c.uniform2f(u.die.uniforms.u_res,t,n),c.uniform1f(u.die.uniforms.u_threshold,r)},d),K(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.prog.uniforms.u_source,0),c.activeTexture(c.TEXTURE1),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(u.prog.uniforms.u_die,1),c.uniform2f(u.prog.uniforms.u_res,t,n),c.uniform1f(u.prog.uniforms.u_roughness,i),c.uniform3f(u.prog.uniforms.u_inkColor,a[0],a[1],a[2]),c.uniform3f(u.prog.uniforms.u_paperColor,o[0],o[1],o[2])},d),B(l,t,n)},lg={threshold:{type:G,range:[0,255],step:1,default:136,desc:`Brightness cutoff between paper and ink`},roughness:{type:G,range:[0,1],step:.05,default:.25,desc:`Ink break-up at shape edges and uneven inking amount`},inkColor:{type:E,default:[24,16,16],desc:`Color of the stamped ink`},paperColor:{type:E,default:[244,233,210],desc:`Paper color behind the stamp`},palette:{type:J,default:s,desc:`Optional palette applied after the stamp`}},ug={threshold:lg.threshold.default,roughness:lg.roughness.default,inkColor:lg.inkColor.default,paperColor:lg.paperColor.default,palette:{...lg.palette.default,options:{levels:256}}};var dg=V({name:`Stamp`,func:(e,t=ug)=>{let n=U(t?.threshold,ug.threshold,0,255,!0),r=U(t?.roughness,ug.roughness,0,1),i=de(t?.inkColor,ug.inkColor),a=de(t?.paperColor,ug.paperColor),o=ge(t?.palette,ug.palette),s=e.width,c=e.height,l=cg(e,s,c,n,r,[i[0],i[1],i[2]],[a[0],a[1],a[2]]);if(!l)return e;let u=Z(o),d=u?l:f(l,s,c,o);return v(`Stamp`,`WebGL2`,`threshold=${n} roughness=${r}${u?``:`+palettePass`}`),d??e},optionTypes:lg,options:ug,defaults:ug,requiresGL:!0});const fg=()=>({heldFrame:null,heldW:0,heldH:0,lastHoldFrames:0,holdCounter:0}),pg=wt(fg);let mg=fg();const hg={holdFrames:{type:G,range:[2,30],step:1,default:6,desc:`How many frames to hold before capturing a new pose`}},gg={holdFrames:hg.holdFrames.default};var _g=V({name:`Stop Motion`,func:(e,t=gg)=>{mg=pg(t);let{holdFrames:n}=t,r=Number(t._frameIndex??0),i=l(e,!1),a=e.getContext(`2d`),o=i.getContext(`2d`);if(!a||!o)return e;let s=e.width,c=e.height,u=()=>new Uint8ClampedArray(a.getImageData(0,0,s,c).data);return!mg.heldFrame||r===0||mg.heldW!==s||mg.heldH!==c||mg.lastHoldFrames!==n?(mg.heldFrame=u(),mg.heldW=s,mg.heldH=c,mg.lastHoldFrames=n,mg.holdCounter=0):mg.holdCounter>=n-1?(mg.heldFrame=u(),mg.holdCounter=0):mg.holdCounter++,o.putImageData(new ImageData(new Uint8ClampedArray(mg.heldFrame),s,c),0,0),i},optionTypes:hg,options:gg,defaults:gg,description:`Hold each captured frame for several beats to create a choppy stop-motion feel`,temporal:!0,noGL:`frame-hold has no per-pixel math; a GL roundtrip would only add upload+readback latency`,noWASM:`no per-pixel math; one-time canvas copy only`});const vg=`${ot}${k}
/** Ink on the wet sheet. What \`shade\` returns is not a color yet: wash, line, and how dry it is. */
vec3 shade(vec2 p) {
  float s = u_brushSoftness * 3.0;
  // The brush is wide and leaves out what is small.
  vec2 shake = (vec2(fbm(p / (s * 4.0)), fbm(p / (s * 4.0) + 31.0)) - 0.5) * s * 1.6;
  vec3 seen_ = calm(p + shake, s);
  float d = 1.0 - lum(seen_);
  // Mist: whole parts are left out, more so towards the bottom of each form.
  float mist = fbm(p / (min(u_res.x, u_res.y) * 0.3) + 5.0);
  float bare = u_emptiness * (0.62 + 0.7 * mist);
  float t = clamp((d - bare) / max(0.97 - bare, 0.05), 0.0, 1.0);
  // Ink is ground to a few strengths, each laid down in one go and melting into the next.
  float at = t * u_washLevels, f = fract(at), soft = max(u_washSoftness, 0.02);
  float wash = (floor(at) + smoothstep(0.5 - 0.5 * soft, 0.5 + 0.5 * soft, f)) / u_washLevels;
  // It is loaded on one side of the brush, so it fades across a stroke.
  float a = heading(p + shake);
  vec2 q = turn(-a) * p;
  float load = noise(vec2(q.x / (s * 14.0), q.y / (s * 1.6)) + 11.0);
  wash *= 0.35 + 0.85 * load;
  // It fades out where the brush is lifted.
  wash *= 0.55 + 0.75 * fbm(p / (s * 9.0) + 60.0);
  float hairs = noise(vec2(q.x / (s * 7.0) + 3.0, q.y * 0.55)) * 0.6 + noise(vec2(q.x / (s * 3.0), q.y * 1.1) + 40.0) * 0.4;
  float dry = smoothstep(0.42, 0.62, hairs) * smoothstep(0.35, 0.75, fbm(p / (s * 6.0) + 77.0) + 0.12);
  // Lines swell and thin with the pressure of the hand.
  float press = noise(p / 60.0 + 21.0);
  float w = mix(0.7, 2.6, press) * (0.6 + u_brushSoftness * 0.13);
  vec2 loose = (vec2(noise(p / 24.0), noise(p / 24.0 + 9.0)) - 0.5) * 5.0;
  float edge = inkLine(p + loose, w, 3.5);
  float cut = 0.02 + u_edgeThreshold * 0.3;
  float line = smoothstep(cut, cut + 0.07, edge) * (0.3 + 0.75 * fbm(p / 70.0 + 50.0) + 0.35 * t);
  high = clamp(line * u_edgeStrength * (1.0 - u_dryness * 0.8 * dry), 0.0, 1.0);
  return vec3(clamp(wash * (1.0 - 0.75 * u_dryness * dry * smoothstep(0.45, 0.8, t)), 0.0, 1.0), t, 0.0);
}`,yg=vt({name:`Sumi-e`,description:`Japanese ink painting: a few sure lines, wet washes, and paper left empty`,shader:vg,flow:!0,finish:`
vec3 finish(vec2 p) {
  float s = u_brushSoftness * 3.0;
  // Long fibers lie in the paper, and ink creeps along them.
  float cloud = fbm(p / 26.0), fiber = 0.0;
  for (int i = 0; i < 3; i++) {
    vec2 q = turn(0.5 + float(i) * 1.15) * p + (vec2(noise(p / 40.0 + float(i) * 9.0), 0.0) - 0.5) * 24.0;
    float n = noise(vec2(q.x / 46.0 + float(i) * 13.0, q.y / 3.6));
    fiber = max(fiber, smoothstep(0.8, 1.0, n) * 0.4);
  }
  vec4 own = painted(p);
  float around = 0.0, wet = 0.0;
  for (int i = 0; i < 16; i++) {
    float r = sqrt((float(i) + 0.5) / 16.0), a = float(i) * 2.39996;
    vec4 c = painted(p + vec2(cos(a), sin(a)) * r * (2.0 + s * 0.55) * (0.5 + 1.1 * cloud));
    around += c.r; wet += c.a;
  }
  around /= 16.0; wet /= 16.0;
  float wash = mix(own.r, around, 0.65);
  // A drying wash leaves a faint rim.
  wash += 0.28 * clamp(own.r - around, 0.0, 0.3);
  float ink = wash * u_washStrength;
  ink = 1.0 - (1.0 - ink) * (1.0 - own.a * 0.96) * (1.0 - 0.3 * wet * u_washStrength);
  ink *= 1.0 - u_grain * (0.9 * fiber + 0.7 * (cloud - 0.3)) * (1.0 - 0.6 * ink);
  vec3 paper = u_paperColor * (1.0 + u_grain * (0.34 * (cloud - 0.47) + 0.16 * fiber));
  // Thin ink is cooler than thick ink.
  vec3 thin = mix(vec3(0.42, 0.45, 0.48), u_inkColor, smoothstep(0.1, 0.75, ink));
  return mix(paper, mix(paper * thin, thin, ink), smoothstep(0.0, 0.95, ink * 1.05));
}`,optionTypes:{brushSoftness:{type:G,range:[.5,12],step:.5,default:3,label:`Brush size`,desc:`How wide the brush is. A wide one leaves out what is small`},washLevels:{type:G,range:[2,6],step:1,default:4,label:`Strengths of ink`,desc:`How many strengths the ink is thinned to`},washStrength:{type:G,range:[0,1],step:.05,default:.9,label:`Wash`,desc:`How dark the washes get`},washSoftness:{type:G,range:[0,1],step:.05,default:.6,label:`Wetness`,desc:`How far one strength of ink melts into the next`},edgeStrength:{type:G,range:[0,1.5],step:.05,default:1,label:`Lines`,desc:`How dark the lines are`},edgeThreshold:{type:G,range:[0,.8],step:.02,default:.2,label:`Fewer lines`,desc:`Leaves out the weaker lines`},dryness:{type:G,range:[0,1],step:.05,default:.6,label:`Dry brush`,desc:`How much the brush runs dry and shows its hairs`},emptiness:{type:G,range:[0,.8],step:.05,default:.35,label:`Empty paper`,desc:`How much is left out`},grain:{type:G,range:[0,.6],step:.02,default:.2,label:`Paper fibers`,desc:`How much the fibers of the paper show`},inkColor:{type:E,default:[20,19,22],label:`Ink`,desc:`Color of the ink`},paperColor:{type:E,default:[243,237,222],label:`Paper`,desc:`Color of the paper`}}});var bg=V(yg);const xg={PAPER:0,CANVAS:1,LINEN:2,CARDBOARD:3,PARCHMENT:4},Sg={MULTIPLY:0,OVERLAY:1,SOFT_LIGHT:2};let Cg=null;const wg=(e,t,n,r,i,a,o,s)=>{let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>Cg||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_type;       // texture variant
uniform int   u_blendMode;  // 0 multiply, 1 overlay, 2 soft-light
uniform float u_scale;      // tiles across the frame
uniform float u_strength;   // 0 = no effect, 1 = full texture
uniform float u_contrast;   // 0.5..3 amplifies tex variance

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * vnoise(p); p *= 2.0; a *= 0.5; }
  return v;
}

float threadProfile(float coordinate, float halfWidth) {
  float distanceToCenter = abs(fract(coordinate) - 0.5);
  float footprint = max(fwidth(coordinate) * 0.65, 0.002);
  return 1.0 - smoothstep(halfWidth - footprint, halfWidth + footprint, distanceToCenter);
}

// Each variant returns a 0..1 tex value; 0.5 is the neutral point.
float paperTex(vec2 p) {
  float formation = fbm(p * 1.7) - 0.5;
  float longFiber = vnoise(vec2((p.x + p.y * 0.28) * 9.0, (p.y - p.x * 0.12) * 1.5)) - 0.5;
  float crossingFiber = vnoise(vec2((p.x - p.y * 0.22) * 2.1 + 17.0, (p.y + p.x * 0.18) * 8.0)) - 0.5;
  float fine = vnoise(p * 12.0 + vec2(31.0, 7.0)) - 0.5;
  return 0.5 + formation * 0.1 + longFiber * 0.075 + crossingFiber * 0.05 + fine * 0.035;
}

float canvasTex(vec2 p) {
  // Alternating 1/1 plain weave: adjacent crossings swap which yarn is on
  // top. Low-frequency wobble and slub keep the textile from becoming a
  // perfectly ruled screen; derivative coverage suppresses moire.
  vec2 q = p * 4.0;
  float warpWobble = (vnoise(vec2(q.y * 0.18, 5.0)) - 0.5) * 0.22;
  float weftWobble = (vnoise(vec2(9.0, q.x * 0.16)) - 0.5) * 0.22;
  float warp = threadProfile(q.x + warpWobble, 0.32);
  float weft = threadProfile(q.y + weftWobble, 0.32);
  float crossing = mod(floor(q.x + warpWobble) + floor(q.y + weftWobble), 2.0);
  float relief = mix(warp * 0.12 + weft * 0.045, warp * 0.045 + weft * 0.12, crossing) - 0.075;
  float slub = (vnoise(vec2(q.x * 0.08, q.y * 0.7)) - 0.5) * 0.055;
  return 0.5 + relief + slub;
}

float linenTex(vec2 p) {
  vec2 q = p * vec2(3.5, 3.0);
  float warpSlub = (vnoise(vec2(q.y * 0.11, 13.0)) - 0.5) * 0.38;
  float weftSlub = (vnoise(vec2(29.0, q.x * 0.09)) - 0.5) * 0.3;
  float warp = threadProfile(q.x + warpSlub, 0.24 + 0.06 * vnoise(vec2(q.y * 0.13, 3.0)));
  float weft = threadProfile(q.y + weftSlub, 0.29 + 0.05 * vnoise(vec2(q.x * 0.12, 7.0)));
  float crossing = mod(floor(q.x + warpSlub) + floor(q.y + weftSlub), 2.0);
  float relief = mix(warp * 0.11 + weft * 0.035, warp * 0.035 + weft * 0.1, crossing) - 0.065;
  float fibre = (vnoise(vec2(q.x * 1.8, q.y * 0.24)) - 0.5) * 0.07;
  return 0.5 + relief + fibre;
}

float cardboardTex(vec2 p) {
  // Surface-facing kraft liner: machine-direction fibres and broad formation
  // variation, not the hidden corrugated flute rendered as perfect stripes.
  float formation = fbm(vec2(p.x * 0.85, p.y * 1.7)) - 0.5;
  float machineFiber = vnoise(vec2(p.x * 1.15, p.y * 10.0)) - 0.5;
  float clumps = vnoise(vec2(p.x * 2.0 + 19.0, p.y * 4.5)) - 0.5;
  return 0.5 + formation * 0.16 + machineFiber * 0.1 + clumps * 0.07;
}

float parchmentTex(vec2 p) {
  // Cloudy low-frequency variation with age blotches.
  float clouds = (fbm(p * 1.35) - 0.5) * 0.24;
  float blotch = smoothstep(0.68, 0.9, fbm(p * 0.75)) * -0.13;
  float fibre = (vnoise(vec2((p.x + p.y * 0.24) * 8.0, (p.y - p.x * 0.18) * 1.8)) - 0.5) * 0.055;
  return 0.5 + clouds + blotch + fibre;
}

float softLight(float base, float blend) {
  // Pegtop soft-light — cheap, matches CSS blend spec closely enough.
  return (1.0 - 2.0 * blend) * base * base + 2.0 * blend * base;
}

void main() {
  // World-space coord so the texture doesn't stretch with resolution —
  // u_scale is roughly "how many tiles fit across the longer side".
  float aspect = u_res.x / u_res.y;
  vec2 p = v_uv * u_scale * vec2(aspect, 1.0);

  float tex = 0.5;
  if      (u_type == 0) tex = paperTex(p);
  else if (u_type == 1) tex = canvasTex(p);
  else if (u_type == 2) tex = linenTex(p);
  else if (u_type == 3) tex = cardboardTex(p);
  else                  tex = parchmentTex(p);

  // Contrast around the neutral mid-point.
  tex = (tex - 0.5) * u_contrast + 0.5;
  // Strength pulls the texture toward neutral (=no effect).
  tex = mix(0.5, tex, u_strength);
  tex = clamp(tex, 0.0, 1.0);

  vec4 s = texture(u_source, v_uv);
  vec3 outRgb;
  if (u_blendMode == 0) {
    // Multiply around a neutral value of 0.5 → double so output isn't
    // halved by default. This matches "paper overlay" as darkening /
    // lightening centred on the source.
    outRgb = s.rgb * (2.0 * tex);
  } else if (u_blendMode == 1) {
    // Overlay — classic Photoshop formula.
    outRgb = vec3(
      tex < 0.5 ? 2.0 * s.r * tex : 1.0 - 2.0 * (1.0 - s.r) * (1.0 - tex),
      tex < 0.5 ? 2.0 * s.g * tex : 1.0 - 2.0 * (1.0 - s.g) * (1.0 - tex),
      tex < 0.5 ? 2.0 * s.b * tex : 1.0 - 2.0 * (1.0 - s.b) * (1.0 - tex)
    );
  } else {
    outRgb = vec3(softLight(s.r, tex), softLight(s.g, tex), softLight(s.b, tex));
  }

  fragColor = vec4(clamp(outRgb, 0.0, 1.0), s.a);
}
`,[`u_source`,`u_res`,`u_type`,`u_blendMode`,`u_scale`,`u_strength`,`u_contrast`])})(l),f=z(l);X(u,t,n);let p=L(l,`paperTexture:source`,t,n);return A(l,p,e),K(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform2f(d.prog.uniforms.u_res,t,n),l.uniform1i(d.prog.uniforms.u_type,r),l.uniform1i(d.prog.uniforms.u_blendMode,i),l.uniform1f(d.prog.uniforms.u_scale,a),l.uniform1f(d.prog.uniforms.u_strength,o),l.uniform1f(d.prog.uniforms.u_contrast,s)},f),B(u,t,n)},Tg=[`PAPER`,`CANVAS`,`LINEN`,`CARDBOARD`,`PARCHMENT`],Eg={PAPER:`Paper`,CANVAS:`Canvas`,LINEN:`Linen`,CARDBOARD:`Cardboard`,PARCHMENT:`Parchment`},e_=[`MULTIPLY`,`OVERLAY`,`SOFT_LIGHT`],t_={MULTIPLY:`Multiply`,OVERLAY:`Overlay`,SOFT_LIGHT:`Soft Light`},n_={type:{type:R,options:Tg.map(e=>({name:Eg[e],value:e})),default:`PAPER`,desc:`Texture style — paper fibres, woven canvas or linen, kraft cardboard liner, or aged parchment`},blendMode:{type:R,options:e_.map(e=>({name:t_[e],value:e})),default:`OVERLAY`,desc:`How the texture composites over the image`},scale:{type:G,range:[1,40],step:.5,default:12,desc:`Texture density — higher is finer, capped per resolution to prevent moiré`},strength:{type:G,range:[0,1],step:.05,default:.6,desc:`Texture opacity — 0 = invisible, 1 = fully applied`},contrast:{type:G,range:[.5,3],step:.1,default:1.2,desc:`Amplify texture variance — makes fibres/grain more pronounced`},palette:{type:J,default:s,desc:`Optional palette applied after the material texture`}},r_={type:n_.type.default,blendMode:n_.blendMode.default,scale:n_.scale.default,strength:n_.strength.default,contrast:n_.contrast.default,palette:{...n_.palette.default,options:{levels:256}}};var i_=V({name:`Paper Texture`,func:(e,t=r_)=>{let{type:n,blendMode:r,scale:i,strength:a,contrast:o,palette:s}={...r_,...t},c=e.width,l=e.height,u=xg[n]??0,d=Sg[r]??1,p=[12,4,3.5,10,12][u]??12,m=Tu(i,Math.min(c,l),p)/p,h=wg(e,c,l,u,d,m,a,o);if(!h)return e;let g=Z(s),_=g?h:f(h,c,l,s);return v(`Paper Texture`,`WebGL2`,`${n}/${r} scale=${m.toFixed(2)}${g?``:`+palettePass`}`),_??e},optionTypes:n_,options:r_,defaults:r_,description:`Procedural paper, canvas, linen, cardboard, or parchment texture overlay — gives digital images material substrate`,requiresGL:!0});const a_={bands:{type:G,range:[2,20],step:1,default:8,desc:`Number of horizontal bands shown with different time offsets`},framesPerBand:{type:G,range:[1,10],step:1,default:3,desc:`How many frames older each band becomes than the one above it`}},o_={bands:a_.bands.default,framesPerBand:a_.framesPerBand.default};let s_=null;const c_=()=>({arrTex:null,arrSize:``,ringW:0,ringH:0,ringDepth:0,ringHead:0,ringFilled:0}),l_=wt(c_,({arrTex:e})=>{e&&Y()?.gl.deleteTexture(e)});let u_=c_();const d_=(e,t,n,r)=>{let i=`${t}x${n}x${r}`;if(u_.arrTex&&u_.arrSize===i)return u_.arrTex;u_.arrTex&&e.deleteTexture(u_.arrTex);let a=e.createTexture();return a?(e.bindTexture(e.TEXTURE_2D_ARRAY,a),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage3D(e.TEXTURE_2D_ARRAY,0,e.RGBA8,t,n,r,0,e.RGBA,e.UNSIGNED_BYTE,null),u_.arrTex=a,u_.arrSize=i,a):null};var f_=V({name:`POV Bands`,func:(e,t=o_)=>{u_=l_(t);let n=Math.max(2,Math.round(Number(t.bands??o_.bands))),r=Math.max(1,Math.round(Number(t.framesPerBand??o_.framesPerBand))),i=Number(t._frameIndex??0),a=e.width,o=e.height,s=Math.max(2,n*r),c=a*o*4,l=Math.max(2,Math.floor(41943040/c)),u=Math.min(s,l),d=Y();if(!d)return he(a,o);let{gl:f,canvas:p}=d,m=(e=>s_||=H(e,`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2DArray u_frames;
uniform int   u_filled;
uniform int   u_capacity;
uniform int   u_head;
uniform int   u_bands;
uniform int   u_framesPerBand;
uniform vec2  u_resolution;

void main() {
  if (u_filled <= 0) { fragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
  float bandHeight = ceil(u_resolution.y / float(u_bands));
  float py = u_resolution.y - 1.0 - floor(v_uv.y * u_resolution.y);
  int band = int(min(float(u_bands - 1), floor(py / bandHeight)));
  int frameOffset = min(u_filled - 1, band * u_framesPerBand);
  int newest = (u_head - 1 + u_capacity) - (((u_head - 1 + u_capacity) / u_capacity) * u_capacity);
  int layerSigned = newest - frameOffset;
  int layer = (layerSigned + u_capacity * 64) - (((layerSigned + u_capacity * 64) / u_capacity) * u_capacity);
  fragColor = texture(u_frames, vec3(v_uv, float(layer)));
}
`,[`u_frames`,`u_filled`,`u_capacity`,`u_head`,`u_bands`,`u_framesPerBand`,`u_resolution`]))(f),h=z(f);X(p,a,o),(u_.ringW!==a||u_.ringH!==o||u_.ringDepth!==u||i===0)&&(u_.ringW=a,u_.ringH=o,u_.ringDepth=u,u_.ringHead=0,u_.ringFilled=0);let g=d_(f,a,o,u);if(!g)return he(a,o);let _=u_.ringHead%u;f.bindTexture(f.TEXTURE_2D_ARRAY,g),f.pixelStorei(f.UNPACK_FLIP_Y_WEBGL,!0),f.texSubImage3D(f.TEXTURE_2D_ARRAY,0,0,0,_,a,o,1,f.RGBA,f.UNSIGNED_BYTE,e),u_.ringHead++,u_.ringFilled=Math.min(u_.ringFilled+1,u),K(f,null,a,o,m,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D_ARRAY,g),f.uniform1i(m.uniforms.u_frames,0),f.uniform1i(m.uniforms.u_filled,u_.ringFilled),f.uniform1i(m.uniforms.u_capacity,u),f.uniform1i(m.uniforms.u_head,u_.ringHead),f.uniform1i(m.uniforms.u_bands,n),f.uniform1i(m.uniforms.u_framesPerBand,r),f.uniform2f(m.uniforms.u_resolution,a,o)},h);let y=B(p,a,o);return y?(v(`POV Bands`,`WebGL2`,`bands=${n} fpb=${r}`),y):he(a,o)},optionTypes:a_,options:o_,defaults:o_,description:`Split the frame into horizontal bands that each show a different recent moment in time`,temporal:!0,requiresGL:!0});const p_={plates:{type:G,range:[2,4],step:1,default:3,desc:`Number of spot-color plates to layer`},offset:{type:G,range:[0,24],step:1,default:6,desc:`Maximum misregistration offset between plates in pixels`},angleJitter:{type:G,range:[0,45],step:1,default:12,label:`Offset angle spread`,desc:`Deterministically fan adjacent plate-offset directions by this angle`},paperColor:{type:E,default:[244,237,224],desc:`Base paper stock color under the inks`},inkStrength:{type:G,range:[.1,1],step:.05,default:.75,desc:`Opacity of each spot-color layer`},screenFrequency:{type:G,range:[8,120],step:1,default:32,desc:`Halftone cells across the shorter image axis`},dotGain:{type:G,range:[-.2,.4],step:.01,default:.05,desc:`Pressure-driven expansion or contraction of printed halftone dots`},palette:{type:J,default:s,desc:`Optional palette applied after the spot-color print`}},m_={plates:p_.plates.default,offset:p_.offset.default,angleJitter:p_.angleJitter.default,paperColor:p_.paperColor.default,inkStrength:p_.inkStrength.default,screenFrequency:p_.screenFrequency.default,dotGain:p_.dotGain.default,palette:{...p_.palette.default,options:{levels:256}}},h_=[xt.RISOGRAPH[1].slice(0,3),xt.RISOGRAPH[2].slice(0,3),xt.RISOGRAPH[4].slice(0,3),xt.RISOGRAPH[3].slice(0,3)];let g_=null;const __=e=>Math.max(0,Math.min(255,Math.round(e))),v_=(e,t,n,r,i,a)=>{let o=Math.max(0,Math.min(t-1,Math.round(r))),s=Math.max(0,Math.min(n-1,Math.round(i)));return e[W(o,s,t)+a]};var y_=V({name:`Screen Print`,func:(e,t=m_)=>{let{plates:n,offset:r,angleJitter:i,paperColor:o,inkStrength:s,screenFrequency:c,dotGain:d,palette:p}={...m_,...t},h=e.width,g=e.height,_=h_.slice(0,n),y=_.map((e,t)=>{let n=Math.PI*2*t/_.length,a=i*Math.PI/180,o=n+(t%2==0?1:-1)*a;return[Math.cos(o)*r*(.5+t*.25),Math.sin(o)*r*(.5+t*.25)]}),b=_.map((e,t)=>22.5+t*60+(t%2==0?i:-i)),x=Math.max(2,Math.min(h,g)/c);if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:r,canvas:i}=t,a=(e=>g_||={sp:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_plates;
uniform vec3  u_paper;         // paper colour 0..1
uniform float u_inkStrength;
uniform vec3  u_plateColor[4]; // 0..1
uniform vec2  u_plateOffset[4];
uniform float u_screenAngle[4];
uniform float u_cellSize;
uniform float u_dotGain;

vec3 samplePx(float sx, float sy) {
  float cx = clamp(floor(sx + 0.5), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy + 0.5), 0.0, u_res.y - 1.0);
  vec2 uv = vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y);
  return texture(u_source, uv).rgb;
}

float halftone(float coverage, vec2 position, float angleDegrees) {
  float ink = clamp(coverage + u_dotGain, 0.0, 1.0);
  if (ink <= 0.0) return 0.0;
  if (ink >= 1.0) return 1.0;
  float angle = radians(angleDegrees);
  mat2 rotation = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
  vec2 q = rotation * position / max(1.0, u_cellSize);
  vec2 d = fract(q) - 0.5;
  float rank = min(1.0, 4.0 * dot(d, d));
  float footprint = max(fwidth(rank) * 0.65, 0.01);
  return 1.0 - smoothstep(ink - footprint, ink + footprint, rank);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  vec3 rgb = u_paper;
  for (int p = 0; p < 4; p++) {
    if (p >= u_plates) break;
    vec2 off = u_plateOffset[p];
    vec3 src = samplePx(x - off.x, y - off.y);
    float plateLuma;
    if (p == 0)      plateLuma = 1.0 - src.r;
    else if (p == 1) plateLuma = 1.0 - src.g;
    else if (p == 2) plateLuma = 1.0 - src.b;
    else             plateLuma = 1.0 - (0.2126 * src.r + 0.7152 * src.g + 0.0722 * src.b);

    float ink = halftone(clamp(plateLuma * u_inkStrength, 0.0, 1.0), vec2(x, y), u_screenAngle[p]);
    if (ink > 0.01) {
      rgb *= mix(vec3(1.0), u_plateColor[p], ink);
    }
  }
  vec2 sourceUv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  fragColor = vec4(clamp(rgb, 0.0, 1.0), texture(u_source, sourceUv).a);
}
`,[`u_source`,`u_res`,`u_plates`,`u_paper`,`u_inkStrength`,`u_plateColor`,`u_plateOffset`,`u_screenAngle`,`u_cellSize`,`u_dotGain`])})(r),c=z(r);X(i,h,g);let l=L(r,`screenPrint:source`,h,g);A(r,l,e);let u=/* @__PURE__ */ new Float32Array(12),m=/* @__PURE__ */ new Float32Array(8),S=/* @__PURE__ */ new Float32Array(4);for(let e=0;e<_.length;e++)u[e*3]=_[e][0]/255,u[e*3+1]=_[e][1]/255,u[e*3+2]=_[e][2]/255,m[e*2]=y[e][0],m[e*2+1]=y[e][1],S[e]=b[e];K(r,null,h,g,a.sp,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,l.tex),r.uniform1i(a.sp.uniforms.u_source,0),r.uniform2f(a.sp.uniforms.u_res,h,g),r.uniform1i(a.sp.uniforms.u_plates,_.length),r.uniform3f(a.sp.uniforms.u_paper,o[0]/255,o[1]/255,o[2]/255),r.uniform1f(a.sp.uniforms.u_inkStrength,s),r.uniform3fv(a.sp.uniforms.u_plateColor,u),r.uniform2fv(a.sp.uniforms.u_plateOffset,m),r.uniform1fv(a.sp.uniforms.u_screenAngle,S),r.uniform1f(a.sp.uniforms.u_cellSize,x),r.uniform1f(a.sp.uniforms.u_dotGain,d)},c);let C=B(i,h,g);if(C){let e=Z(p),t=e?C:f(C,h,g,p);if(t)return v(`Screen Print`,`WebGL2`,`plates=${n}${e?``:`+palettePass`}`),t}}}O(`Screen Print`,!1,`fallback JS`);let S=l(e,!1),C=e.getContext(`2d`),w=S.getContext(`2d`);if(!C||!w)return e;let T=C.getImageData(0,0,h,g).data,E=new Uint8ClampedArray(T.length);for(let e=0;e<E.length;e+=4)E[e]=o[0],E[e+1]=o[1],E[e+2]=o[2],E[e+3]=T[e+3];for(let e=0;e<_.length;e+=1){let t=_[e],[n,r]=y[e];for(let i=0;i<g;i+=1)for(let a=0;a<h;a+=1){let o=v_(T,h,g,a-n,i-r,0),c=v_(T,h,g,a-n,i-r,1),l=v_(T,h,g,a-n,i-r,2),u=e===0?1-o/255:e===1?1-c/255:e===2?1-l/255:1-(o*.2126+c*.7152+l*.0722)/255,f=Math.max(0,Math.min(1,u*s));if(+!!fu(f,a,i,x,b[e],d)<=.01)continue;let p=W(a,i,h);E[p]=__(E[p]*(t[0]/255)),E[p+1]=__(E[p+1]*(t[1]/255)),E[p+2]=__(E[p+2]*(t[2]/255))}}for(let e=0;e<g;e+=1)for(let t=0;t<h;t+=1){let n=W(t,e,h),r=u(p,m(E[n],E[n+1],E[n+2],T[n+3]),p.options,!1);a(E,n,r[0],r[1],r[2],T[n+3])}return w.putImageData(new ImageData(E,h,g),0,0),S},options:m_,optionTypes:p_,defaults:m_,description:`Rotated clustered-dot spot-color screens with subtractive overprint, dot gain, and deterministic plate misregistration`});let b_=null;const x_={ORIGINAL:0,GRAYSCALE:1,TINT:2},S_=(e,t,n,r,i,a,o,s,c)=>{let l=x_[o];if(l===void 0)return null;let u=Y();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>b_||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_lightX;
uniform float u_lightY;
uniform float u_height;
uniform float u_specular;
uniform int   u_baseMode;    // 0 ORIGINAL, 1 GRAYSCALE, 2 TINT
uniform vec3  u_tint;        // 0..255
uniform float u_levels;

vec2 jsUV(float x, float y_js) {
  return vec2((x + 0.5) / u_res.x, 1.0 - (y_js + 0.5) / u_res.y);
}
float lumAt(float x, float y_js) {
  vec3 c = texture(u_source, jsUV(x, y_js)).rgb;
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float xm = max(0.0, x - 1.0);
  float xp = min(u_res.x - 1.0, x + 1.0);
  float ym = max(0.0, y - 1.0);
  float yp = min(u_res.y - 1.0, y + 1.0);

  float dx = (lumAt(xp, y) - lumAt(xm, y)) * u_height;
  float dy = (lumAt(x, yp) - lumAt(x, ym)) * u_height;
  vec3 n = vec3(-dx, -dy, 1.0);
  n = normalize(n);

  float diffuse = max(0.0, n.x * u_lightX + n.y * u_lightY + n.z * 0.85);
  float spec = u_specular > 0.0 ? pow(diffuse, 18.0) * u_specular : 0.0;

  vec4 src = texture(u_source, jsUV(x, y));
  float l = lumAt(x, y);
  vec3 base = src.rgb * 255.0;
  if (u_baseMode == 1) {
    base = vec3(clamp(l * 255.0, 0.0, 255.0));
  } else if (u_baseMode == 2) {
    base = clamp(u_tint * (0.45 + l * 0.8), 0.0, 255.0);
  }

  float shading = 0.35 + diffuse * 0.9;
  vec3 rgb = clamp(base * shading + spec * 255.0, 0.0, 255.0) / 255.0;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, src.a);
}
`,[`u_source`,`u_res`,`u_lightX`,`u_lightY`,`u_height`,`u_specular`,`u_baseMode`,`u_tint`,`u_levels`])})(d),m=z(d),h=r*Math.PI/180,g=Math.cos(h),_=-Math.sin(h);X(f,t,n);let v=L(d,`reliefMap:source`,t,n);return A(d,v,e),K(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,v.tex),d.uniform1i(p.prog.uniforms.u_source,0),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform1f(p.prog.uniforms.u_lightX,g),d.uniform1f(p.prog.uniforms.u_lightY,_),d.uniform1f(p.prog.uniforms.u_height,i),d.uniform1f(p.prog.uniforms.u_specular,a),d.uniform1i(p.prog.uniforms.u_baseMode,l),d.uniform3f(p.prog.uniforms.u_tint,s[0],s[1],s[2]),d.uniform1f(p.prog.uniforms.u_levels,c)},m),B(f,t,n)},C_={ORIGINAL:`ORIGINAL`,GRAYSCALE:`GRAYSCALE`,TINT:`TINT`},w_={lightAngle:{type:G,range:[0,360],step:1,default:135,desc:`Direction of the fake surface light`},height:{type:G,range:[.1,8],step:.1,default:2,desc:`How strongly luminance differences act like surface height`},specular:{type:G,range:[0,1],step:.05,default:.25,desc:`Add a glossy highlight on bright-facing slopes`},baseColorMode:{type:R,options:[{name:`Original color`,value:C_.ORIGINAL},{name:`Grayscale relief`,value:C_.GRAYSCALE},{name:`Tinted stone`,value:C_.TINT}],default:C_.ORIGINAL,desc:`How the relit surface color is derived`},tintColor:{type:E,default:[196,186,170],desc:`Stone-like tint used in tinted mode`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},T_={lightAngle:w_.lightAngle.default,height:w_.height.default,specular:w_.specular.default,baseColorMode:w_.baseColorMode.default,tintColor:w_.tintColor.default,palette:{...w_.palette.default,options:{levels:256}}},E_=e=>Math.max(0,Math.min(255,Math.round(e)));var e1=V({name:`Relief Map`,func:(e,t=T_)=>{let{lightAngle:n,height:r,specular:i,baseColorMode:o,tintColor:s,palette:c}=t,d=e.width,p=e.height;if(q()&&t._webglAcceleration!==!1){let t=c.name===`nearest`,a=t?c.options?.levels??256:256,l=S_(e,d,p,n,r,i,o,s,a);if(l){let e=t?l:f(l,d,p,c);if(e)return v(`Relief Map`,`WebGL2`,`${o} height=${r} spec=${i}${t?``:`+palettePass`}`),e}}let h=l(e,!1),g=e.getContext(`2d`),_=h.getContext(`2d`);if(!g||!_)return e;let y=g.getImageData(0,0,d,p).data,b=new Uint8ClampedArray(y.length),x=n*Math.PI/180,S=Math.cos(x),C=-Math.sin(x),w=new Float32Array(d*p);for(let e=0;e<p;e+=1)for(let t=0;t<d;t+=1){let n=W(t,e,d);w[e*d+t]=(y[n]*.2126+y[n+1]*.7152+y[n+2]*.0722)/255}for(let e=0;e<p;e+=1)for(let t=0;t<d;t+=1){let n=Math.max(0,t-1),l=Math.min(d-1,t+1),f=Math.max(0,e-1),h=Math.min(p-1,e+1),g=(w[e*d+l]-w[e*d+n])*r,_=(w[h*d+t]-w[f*d+t])*r,v=-g,x=-_,T=Math.sqrt(v*v+x*x+1)||1,E=v/T,D=x/T,O=1/T,ee=Math.max(0,E*S+D*C+O*.85),k=i>0?ee**18*i:0,A=W(t,e,d),j=w[e*d+t],M=y[A],te=y[A+1],ne=y[A+2];if(o===C_.GRAYSCALE){let e=E_(j*255);M=e,te=e,ne=e}else o===C_.TINT&&(M=E_(s[0]*(.45+j*.8)),te=E_(s[1]*(.45+j*.8)),ne=E_(s[2]*(.45+j*.8)));let N=.35+ee*.9,P=E_(M*N+k*255),F=E_(te*N+k*255),re=E_(ne*N+k*255),ie=u(c,m(P,F,re,y[A+3]),c.options,!1);a(b,A,ie[0],ie[1],ie[2],y[A+3])}return _.putImageData(new ImageData(b,d,p),0,0),h},options:T_,optionTypes:w_,defaults:T_,description:`Treat luminance like a height field and relight it as a faux 3D surface`});const t1={bandCount:{type:G,range:[3,16],step:1,default:6,desc:`Number of hue families to divide the image into`},hueOffset:{type:G,range:[0,360],step:1,default:0,desc:`Rotate the hue-band mapping around the color wheel`},preserveLuma:{type:I,default:!0,desc:`Keep the original luminance while remapping only the hue family`},saturationBoost:{type:G,range:[0,2],step:.05,default:1,desc:`Boost or reduce the remapped palette color saturation`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},n1={bandCount:t1.bandCount.default,hueOffset:t1.hueOffset.default,preserveLuma:t1.preserveLuma.default,saturationBoost:t1.saturationBoost.default,palette:{...t1.palette.default,options:{levels:16}}},r1=e=>Math.max(0,Math.min(255,Math.round(e))),i1=(e,t,n)=>e+(t-e)*n,a1=(e,t,n)=>{let r=[];for(let i=0;i<e;i+=1){let a=((i/e*360+t)%360+360)%360,o=u(n,m(r1((Math.sin(a/180*Math.PI)*.5+.5)*255),r1((Math.sin((a+120)/180*Math.PI)*.5+.5)*255),r1((Math.sin((a+240)/180*Math.PI)*.5+.5)*255),255),n.options,!1);r.push([o[0],o[1],o[2]])}return r};let o1=null;var s1=V({name:`Palette Mapper`,func:(e,t=n1)=>{let{bandCount:n,hueOffset:r,preserveLuma:i,saturationBoost:o,palette:s}=t,c=e.width,d=e.height,p=a1(n,r,s);if(q()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:a,canvas:l}=t,u=(e=>o1||={mapper:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_bandCount;
uniform float u_hueOffset;
uniform int   u_preserveLuma;
uniform float u_saturationBoost;
uniform vec3  u_bands[16];

// RGB → HSV (hue in degrees, sat/val in [0,1]).
vec3 rgb2hsv(vec3 c) {
  float mx = max(max(c.r, c.g), c.b);
  float mn = min(min(c.r, c.g), c.b);
  float d = mx - mn;
  float h = 0.0;
  if (d > 1e-5) {
    if (mx == c.r)      h = mod((c.g - c.b) / d, 6.0);
    else if (mx == c.g) h = ((c.b - c.r) / d) + 2.0;
    else                h = ((c.r - c.g) / d) + 4.0;
    h *= 60.0;
    if (h < 0.0) h += 360.0;
  }
  float s = mx > 1e-5 ? d / mx : 0.0;
  return vec3(h, s, mx);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 srcA = texture(u_source, suv);
  vec3 src = srcA.rgb;

  vec3 hsv = rgb2hsv(src);
  float shifted = mod(hsv.x - u_hueOffset, 360.0);
  if (shifted < 0.0) shifted += 360.0;
  int bandIndex = int(min(float(u_bandCount) - 1.0, floor(shifted / 360.0 * float(u_bandCount))));

  vec3 target = u_bands[0];
  for (int i = 0; i < 16; i++) {
    if (i == bandIndex) target = u_bands[i];
  }

  float lum = 0.2126 * src.r + 0.7152 * src.g + 0.0722 * src.b;
  vec3 out3 = target;
  if (u_preserveLuma == 1) {
    float gray = max(0.2126 * target.r + 0.7152 * target.g + 0.0722 * target.b, 1.0 / 255.0);
    out3 = target * (lum / gray);
  }
  float satMix = hsv.y * u_saturationBoost;
  float center = (out3.r + out3.g + out3.b) / 3.0;
  out3 = mix(vec3(center), out3, satMix);

  fragColor = vec4(clamp(out3, 0.0, 1.0), srcA.a);
}
`,[`u_source`,`u_res`,`u_bandCount`,`u_hueOffset`,`u_preserveLuma`,`u_saturationBoost`,`u_bands`])})(a),m=z(a);X(l,c,d);let h=L(a,`paletteMapper:source`,c,d);A(a,h,e);let g=/* @__PURE__ */ new Float32Array(48);for(let e=0;e<16;e++){let t=p[Math.min(e,p.length-1)];g[e*3]=t[0]/255,g[e*3+1]=t[1]/255,g[e*3+2]=t[2]/255}K(a,null,c,d,u.mapper,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,h.tex),a.uniform1i(u.mapper.uniforms.u_source,0),a.uniform2f(u.mapper.uniforms.u_res,c,d),a.uniform1i(u.mapper.uniforms.u_bandCount,n),a.uniform1f(u.mapper.uniforms.u_hueOffset,r),a.uniform1i(u.mapper.uniforms.u_preserveLuma,+!!i),a.uniform1f(u.mapper.uniforms.u_saturationBoost,o),a.uniform3fv(u.mapper.uniforms.u_bands,g)},m);let _=B(l,c,d);if(_){let e=Z(s),t=e?_:f(_,c,d,s);if(t)return v(`Palette Mapper`,`WebGL2`,`bands=${n}${e?``:`+palettePass`}`),t}}}O(`Palette Mapper`,!1,`fallback JS`);let h=l(e,!1),g=e.getContext(`2d`),_=h.getContext(`2d`);if(!g||!_)return e;let y=g.getImageData(0,0,c,d).data,x=new Uint8ClampedArray(y.length);for(let e=0;e<d;e+=1)for(let t=0;t<c;t+=1){let l=W(t,e,c),d=y[l],f=y[l+1],h=y[l+2],g=y[l+3],_=b([d,f,h,g]),v=Number.isFinite(_[0])?_[0]:0,S=_[1],C=(.2126*d+.7152*f+.0722*h)/255,w=((v-r)%360+360)%360,T=p[Math.min(n-1,Math.floor(w/360*n))],E=T[0]*.2126+T[1]*.7152+T[2]*.0722||1,D=T[0],O=T[1],ee=T[2];if(i){let e=C*255/E;D*=e,O*=e,ee*=e}let k=S*o,A=(D+O+ee)/3;D=i1(A,D,k),O=i1(A,O,k),ee=i1(A,ee,k);let j=u(s,m(r1(D),r1(O),r1(ee),g),s.options,!1);a(x,l,j[0],j[1],j[2],g)}return _.putImageData(new ImageData(x,c,d),0,0),h},options:n1,optionTypes:t1,defaults:n1,description:`Remap hue families into fixed palette slots while optionally preserving the original lightness`});let c1=null;const l1=(e,t,n,r,i,a,o,s)=>{if(r.length===0||r.length>96)return null;let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>c1||={prog:H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_paletteCount;
uniform vec3  u_palette[96];      // 0..255
uniform int   u_driftMap[96];     // driftMap[idx] = drifted index
uniform int   u_lockLuma;                     // 0 or 1
uniform int   u_dither;                       // 0 or 1 — pre-index jitter
uniform float u_ditherSeed;                   // per-frame seed for the hash

float hash(vec2 p, float seed) {
  return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453);
}

float luma(vec3 c255) {
  return 0.2126 * c255.r + 0.7152 * c255.g + 0.0722 * c255.b;
}

void main() {
  vec2 px = v_uv * u_res;
  vec4 src = texture(u_source, v_uv);
  vec3 s255 = src.rgb * 255.0;

  vec3 q = s255;
  if (u_dither == 1) {
    // Same ±7 range as the JS reference (14 * (rng()-0.5)).
    float n = (hash(floor(px), u_ditherSeed) - 0.5) * 14.0;
    q = clamp(q + vec3(n), 0.0, 255.0);
  }

  // Nearest palette index by squared Euclidean RGB distance.
  int bestIdx = 0;
  float bestD = 1e30;
  for (int i = 0; i < 96; i++) {
    if (i >= u_paletteCount) break;
    vec3 dv = q - u_palette[i];
    float d = dot(dv, dv);
    if (d < bestD) { bestD = d; bestIdx = i; }
  }

  int drifted = u_driftMap[bestIdx];
  vec3 outRgb = u_palette[drifted];

  if (u_lockLuma == 1) {
    float srcLum = luma(s255);
    float dstLum = max(1.0, luma(outRgb));
    float s = srcLum / dstLum;
    outRgb = clamp(outRgb * s, 0.0, 255.0);
  }

  fragColor = vec4(outRgb / 255.0, src.a);
}
`,[`u_source`,`u_res`,`u_paletteCount`,`u_palette[0]`,`u_driftMap[0]`,`u_lockLuma`,`u_dither`,`u_ditherSeed`])})(l),f=z(l),p=/* @__PURE__ */ new Float32Array(288);for(let e=0;e<r.length;e++)p[e*3]=r[e][0],p[e*3+1]=r[e][1],p[e*3+2]=r[e][2];let m=/* @__PURE__ */ new Int32Array(96);for(let e=0;e<i.length;e++)m[e]=i[e]??e;X(u,t,n);let h=L(l,`paletteIndexDrift:source`,t,n);return A(l,h,e),K(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,h.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform2f(d.prog.uniforms.u_res,t,n),l.uniform1i(d.prog.uniforms.u_paletteCount,r.length);let e=d.prog.uniforms[`u_palette[0]`];e&&l.uniform3fv(e,p);let i=d.prog.uniforms[`u_driftMap[0]`];i&&l.uniform1iv(i,m),l.uniform1i(d.prog.uniforms.u_lockLuma,+!!a),l.uniform1i(d.prog.uniforms.u_dither,+!!o),l.uniform1f(d.prog.uniforms.u_ditherSeed,s)},f),B(u,t,n)},u1={ROTATE:`ROTATE`,SWAP:`SWAP`,BANK_SHIFT:`BANK_SHIFT`},d1=/* @__PURE__ */ new Map,f1=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},p1=(e,t,n)=>.2126*e+.7152*t+.0722*n,m1=(e,t,n)=>{let r=/* @__PURE__ */ new Map,i=Math.max(1,Math.floor(e.length/4/4e4))*4;for(let t=0;t<e.length;t+=i){let n=e[t],i=e[t+1],a=e[t+2],o=n>>4<<8|i>>4<<4|a>>4,s=r.get(o);s?(s.count+=1,s.r+=n,s.g+=i,s.b+=a):r.set(o,{count:1,r:n,g:i,b:a})}let a=/* @__PURE__ */ new Map;for(let{count:e,r:t,g:i,b:o}of r.values()){let r=[Math.round(t/e),Math.round(i/e),Math.round(o/e)];if(n&&typeof n.getColor==`function`){let[e,t,i]=r;r=u(n,m(e,t,i,255),n.options,!1).slice(0,3)}let s=r[0]<<16|r[1]<<8|r[2],c=a.get(s);c?c.weight+=e:a.set(s,{color:r,weight:e})}let o=[...a.values()],s=[];for(;s.length<t&&o.length>0;){let e=0;for(let t=1;t<o.length;t++)o[t].weight>o[e].weight&&(e=t);let[{color:t}]=o.splice(e,1);s.push(t);for(let e of o){let n=e.color[0]-t[0],r=e.color[1]-t[1],i=e.color[2]-t[2];e.weight*=1-Math.exp(-(n*n+r*r+i*i)/2304)}}return s.sort((e,t)=>p1(e[0],e[1],e[2])-p1(t[0],t[1],t[2]))},h1=(e,t,n,r)=>{let i=0,a=1/0;for(let o=0;o<r.length;o++){let s=r[o],c=e-s[0],l=t-s[1],u=n-s[2],d=c*c+l*l+u*u;d<a&&(a=d,i=o)}return i},g1=(e,t,n,r,i)=>{if(e.length<2||r()>=n&&!i)return;if(t===u1.ROTATE){(r()<.5?-1:1)>0?e.unshift(e.pop()):e.push(e.shift());return}if(t===u1.SWAP){let t=Math.max(1,Math.round(n*e.length*.35));for(let n=0;n<t;n++){let t=Math.floor(r()*e.length),n=Math.floor(r()*e.length),i=e[t];e[t]=e[n],e[n]=i}return}let a=Math.max(1,Math.floor(e.length/4));if(a<=1)return;let o=Array.from({length:a},(e,t)=>t);o.unshift(o.pop());let s=[...e];for(let t=0;t<a;t++){let n=o[t];for(let r=0;r<4;r++){let i=t*4+r,a=n*4+r;i<e.length&&a<s.length&&(e[i]=s[a])}}},_1={paletteSize:{type:G,range:[2,96],step:1,default:24,desc:`Number of indexed colors used before drift remapping`},driftMode:{type:R,default:u1.ROTATE,options:[{name:`Rotate indices`,value:u1.ROTATE,desc:`Shifts every color along by one.`},{name:`Swap indices`,value:u1.SWAP,desc:`Trades random pairs of colors.`},{name:`Bank shift`,value:u1.BANK_SHIFT,desc:`Moves colors in groups of four.`}],desc:`How index table corruption evolves over time`},driftRate:{type:G,range:[0,1],step:.01,default:.2,desc:`Probability/intensity of index table drift per frame`},lockLuma:{type:I,default:!0,desc:`Preserve source luminance while palette indices drift`},ditherBeforeIndex:{type:I,default:!0,desc:`Inject subtle noise before index lookup to mimic unstable quantizers`},palette:{type:J,default:s,desc:`Optional output palette and quantization`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:12,desc:`How often to redraw an animated still`},animate:{type:re,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`}},v1={paletteSize:_1.paletteSize.default,driftMode:_1.driftMode.default,driftRate:_1.driftRate.default,lockLuma:_1.lockLuma.default,ditherBeforeIndex:_1.ditherBeforeIndex.default,palette:{..._1.palette.default,options:{levels:256}},animSpeed:_1.animSpeed.default};var y1=V({name:`Palette Index Drift`,func:(e,t=v1)=>{let n=Number(t.paletteSize??v1.paletteSize),r=String(t.driftMode??v1.driftMode),i=Number(t.driftRate??v1.driftRate),o=!!(t.lockLuma??v1.lockLuma),s=!!(t.ditherBeforeIndex??v1.ditherBeforeIndex),c=t.palette??v1.palette,u=Number(t._frameIndex??0),d=e.getContext(`2d`);if(!d)return e;let f=e.width,p=e.height,m=d.getImageData(0,0,f,p).data,h=m1(m,Math.max(2,Math.round(n)),c),g=t._chainIndex??0,_=d1.get(g);_&&_.length===h.length&&u!==0||(_=h.map((e,t)=>t),d1.set(g,_));let y=!t._isAnimating,b=f1(u*4591+71);if(g1(_,r,i,b,y&&i>0),q()&&t._webglAcceleration!==!1&&h.length<=96){let t=(u*.61803398875+.13)%(2*Math.PI),n=l1(e,f,p,h,_,o,s,t);if(n)return v(`Palette Index Drift`,`WebGL2`,`mode=${r} N=${h.length}`),n}let x=l(e,!1),S=x.getContext(`2d`);if(!S)return e;let C=new Uint8ClampedArray(m.length);for(let e=0;e<p;e++)for(let t=0;t<f;t++){let n=W(t,e,f),r=m[n],i=m[n+1],c=m[n+2];if(s){let e=(b()-.5)*14;r=Math.max(0,Math.min(255,r+e)),i=Math.max(0,Math.min(255,i+e)),c=Math.max(0,Math.min(255,c+e))}let l=p1(m[n],m[n+1],m[n+2]),u=h1(r,i,c,h),d=h[_[u]??u],p=d[0],g=d[1],v=d[2];if(o){let e=l/Math.max(1,p1(p,g,v));p=Math.max(0,Math.min(255,p*e)),g=Math.max(0,Math.min(255,g*e)),v=Math.max(0,Math.min(255,v*e))}a(C,n,p,g,v,m[n+3])}return S.putImageData(new ImageData(C,f,p),0,0),x},optionTypes:_1,options:v1,defaults:v1,description:`Map into an indexed palette, then drift the lookup table over time so colors break while geometry stays stable`,temporal:!0});const b1={POPULARITY:`POPULARITY`,MERGE:`MERGE`},x1=Uint32Array.from({length:256},(e,t)=>{let n=0;for(let e=0;e<8;e+=1)n|=(t>>e&1)<<e*3;return n}),S1=e=>({length:0,keys:new Uint32Array(e),childCounts:new Uint8Array(e),counts:new Uint32Array(e),sums:new Float64Array(e*3)}),C1=(e,t)=>{let n=S1(e.length),r=new Uint32Array(8**t);for(let t=0;t<e.length;t+=1){let i=e.keys[t]>>>3;r[i]===0&&(n.keys[n.length]=i,r[i]=++n.length);let a=r[i]-1;n.childCounts[a]+=1,n.counts[a]+=e.counts[t];for(let r=0;r<3;r+=1)n.sums[a*3+r]+=e.sums[t*3+r]}return n},w1=(e,t)=>{let n=7,r=C1(e,n),i=r.length,a=[],o=(e,t,n)=>{let r=e.counts[t],i=e.sums.subarray(t*3,t*3+3);a.push({key:n,pixelCount:r,color:Array.from(i,e=>Math.round(e/r))})};for(;i>t&&n>1;){--n;let e=C1(r,n),{length:s}=e,c=new Float64Array(s);for(let t=0;t<s;t+=1)c[t]=e.counts[t]*s+t;c.sort();let l=/* @__PURE__ */ new Set;for(let n of c){if(i<=t)break;let r=n%s;i-=e.childCounts[r]-1,l.add(e.keys[r])}if(l.size<s){for(let t=0;t<s;t+=1){let n=e.keys[t];l.has(n)&&o(e,t,n<<3)}for(let e=0;e<r.length;e+=1){let t=r.keys[e];l.has(t>>>3)||o(r,e,t)}return a.sort((e,t)=>e.key-t.key)}r=e}for(let e=0;e<r.length;e+=1)o(r,e,r.keys[e]);return a.sort((e,t)=>e.key-t.key)},T1=(e,t)=>{let n=t[0],r=1/0;for(let i=0;i<t.length;i+=1){let a=t[i],o=(e[0]-a[0])**2+(e[1]-a[1])**2+(e[2]-a[2])**2;o<r&&(r=o,n=a)}return n},E1={levels:{type:G,range:[2,64],step:1,default:12,desc:`Maximum number of colors kept after octree reduction`},sampleRate:{type:G,range:[1,16],step:1,default:2,desc:`Use every Nth source pixel while building the octree`},reduceMode:{type:R,options:[{name:`Merge sparse leaves`,value:b1.MERGE,desc:`Blends rare colors together, so the palette covers the whole image.`},{name:`Favor popular leaves`,value:b1.POPULARITY,desc:`Keeps the most common colors and drops rare ones.`}],default:b1.MERGE,desc:`How the octree chooses which branches to collapse when shrinking the palette`}},e0={levels:E1.levels.default,sampleRate:E1.sampleRate.default,reduceMode:E1.reduceMode.default};var t0=V({name:`Octree Quantize`,func:(e,t=e0)=>{let{levels:n,sampleRate:r,reduceMode:i}=t,o=l(e,!1),s=e.getContext(`2d`),c=o.getContext(`2d`);if(!s||!c)return e;let u=e.width,d=e.height,f=s.getImageData(0,0,u,d).data,p=Math.max(2,Math.round(n)),{colors:m,samples:h}=x(f,u,d,Math.max(1,Math.round(r))),g=S1(m.length);g.length=m.length;for(let e=0;e<h.length;e+=1)g.counts[h[e]]+=1;for(let e=0;e<m.length;e+=1){let[t,n,r]=[m[e]>>>16,m[e]>>>8&255,m[e]&255];g.keys[e]=x1[t]<<2|x1[n]<<1|x1[r],g.sums[e*3]=t*g.counts[e],g.sums[e*3+1]=n*g.counts[e],g.sums[e*3+2]=r*g.counts[e]}let _=i===b1.POPULARITY,y=w1(g,_?p*4:p);_&&(y.sort((e,t)=>t.pixelCount-e.pixelCount),y.length=Math.min(y.length,p));let b=y.map(e=>e.color),S=b.length>p?ne(b.map(e=>[e[0],e[1],e[2],255]),p):b,C=S.length>0?S:[[0,0,0]],w=t._webglAcceleration===!1?null:te(e,u,d,C,`RGB`);if(w)return v(`Octree Quantize`,`WebGL2`,`levels=${C.length}`),w;let T=new Uint8ClampedArray(f.length);for(let e=0;e<d;e+=1)for(let t=0;t<u;t+=1){let n=W(t,e,u),r=T1([f[n],f[n+1],f[n+2]],C);a(T,n,r[0],r[1],r[2],f[n+3])}return c.putImageData(new ImageData(T,u,d),0,0),o},optionTypes:E1,options:e0,defaults:e0,description:`Adaptive palette reduction using octree subdivision, with a different bias than median-cut`,noWASM:`Each color goes into the tree only once, and the GPU matches the pixels, so native code has little left to save.`});const n0={symmetry:{type:R,options:[{name:`Five-fold`,value:5},{name:`Seven-fold`,value:7},{name:`Eight-fold`,value:8},{name:`Ten-fold`,value:10}],default:8,desc:`Forbidden rotational order of the aperiodic interference field`},scale:{type:G,range:[5,100],step:1,default:29,desc:`Wavelength of the interfering plane waves in pixels`},rotation:{type:G,range:[-180,180],step:1,default:0,desc:`Rotation of the wave-vector constellation`},sourceInfluence:{type:G,range:[0,3],step:.02,default:.7,desc:`Source-luminance phase modulation of the aperiodic field`},facets:{type:G,range:[2,12],step:1,default:6,desc:`Number of terraced material levels`},bevel:{type:G,range:[0,5],step:.05,default:1.8,desc:`Directional relief shading across interference facets`},sourceMix:{type:G,range:[0,1],step:.01,default:.34,desc:`Amount of source color embedded in the mosaic material`},low:{type:E,default:[13,19,38],desc:`Color of low interference-energy facets`},mid:{type:E,default:[23,158,158],desc:`Color of middle interference-energy facets`},high:{type:E,default:[244,190,72],desc:`Color of high interference-energy facets and ridges`}},r0={symmetry:n0.symmetry.default,scale:n0.scale.default,rotation:n0.rotation.default,sourceInfluence:n0.sourceInfluence.default,facets:n0.facets.default,bevel:n0.bevel.default,sourceMix:n0.sourceMix.default,low:n0.low.default,mid:n0.mid.default,high:n0.high.default};var i0=V({name:`Quasicrystal Mosaic`,func:(e,t=r0)=>{let n=e.width,r=e.height,i=h({source:e,width:n,height:r,key:`quasicrystalMosaic`,fragmentShader:`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform int u_order;
uniform float u_scale;
uniform float u_rotation;
uniform float u_sourceInfluence;
uniform float u_facets;
uniform float u_bevel;
uniform float u_sourceMix;
uniform vec3 u_low;
uniform vec3 u_mid;
uniform vec3 u_high;

float waveField(vec2 pixel, float sourceLuma) {
  float sum = 0.0;
  float frequency = 6.2831853 / max(u_scale, 1.0);
  for (int i = 0; i < 10; i++) {
    if (i >= u_order) break;
    float angle = u_rotation + float(i) * 6.2831853 / float(u_order);
    vec2 direction = vec2(cos(angle), sin(angle));
    float phase = dot(pixel, direction) * frequency
      + sourceLuma * u_sourceInfluence * 6.2831853
      + sin(float(i) * 2.17) * 0.35;
    sum += cos(phase);
  }
  return sum / float(max(u_order, 1));
}

void main() {
  vec2 pixel = vec2(v_uv.x * u_res.x, (1.0 - v_uv.y) * u_res.y) - u_res * 0.5;
  vec3 source = texture(u_source, v_uv).rgb;
  float luma = dot(source, vec3(0.2126, 0.7152, 0.0722));
  float field = waveField(pixel, luma);
  float energy = clamp(abs(field) * 1.85, 0.0, 1.0);
  float levels = max(u_facets - 1.0, 1.0);
  float terraced = floor(energy * levels + 0.5) / levels;

  float dx = waveField(pixel + vec2(1.5, 0.0), luma) - waveField(pixel - vec2(1.5, 0.0), luma);
  float dy = waveField(pixel + vec2(0.0, 1.5), luma) - waveField(pixel - vec2(0.0, 1.5), luma);
  vec3 normal = normalize(vec3(-dx * u_bevel, -dy * u_bevel, 0.55));
  vec3 light = normalize(vec3(-0.45, 0.65, 0.8));
  float shade = 0.7 + max(dot(normal, light), 0.0) * 0.5;
  float terracePhase = fract(energy * levels + 0.5);
  float boundaryDistance = min(terracePhase, 1.0 - terracePhase);
  float boundary = 1.0 - smoothstep(0.0, 0.035, boundaryDistance);

  vec3 mosaic = terraced < 0.5
    ? mix(u_low / 255.0, u_mid / 255.0, terraced * 2.0)
    : mix(u_mid / 255.0, u_high / 255.0, (terraced - 0.5) * 2.0);
  mosaic *= shade;
  mosaic = mix(mosaic, u_high / 255.0, boundary * 0.16 * u_bevel);
  mosaic = mix(mosaic, mosaic * (0.55 + source * 0.75), u_sourceMix);
  fragColor = vec4(clamp(mosaic, 0.0, 1.0), texture(u_source, v_uv).a);
}`,uniformNames:[`u_order`,`u_scale`,`u_rotation`,`u_sourceInfluence`,`u_facets`,`u_bevel`,`u_sourceMix`,`u_low`,`u_mid`,`u_high`],setUniforms:(e,n)=>{e.uniform1i(n.u_order,Number(t.symmetry)),e.uniform1f(n.u_scale,Number(t.scale)),e.uniform1f(n.u_rotation,Number(t.rotation)*Math.PI/180),e.uniform1f(n.u_sourceInfluence,Number(t.sourceInfluence)),e.uniform1f(n.u_facets,Number(t.facets)),e.uniform1f(n.u_bevel,Number(t.bevel)),e.uniform1f(n.u_sourceMix,Number(t.sourceMix)),e.uniform3f(n.u_low,t.low[0],t.low[1],t.low[2]),e.uniform3f(n.u_mid,t.mid[0],t.mid[1],t.mid[2]),e.uniform3f(n.u_high,t.high[0],t.high[1],t.high[2])}});return i?(v(`Quasicrystal Mosaic`,`WebGL2`,`${t.symmetry}-fold scale=${t.scale}`),i):e},optionTypes:n0,options:r0,defaults:r0,description:`Aperiodic interference facets with forbidden rotational symmetry, source-modulated phase, and relief shading`,requiresGL:!0});const a0={ringSpacing:{type:G,range:[3,48],step:1,default:18,desc:`Spacing between successive floating-ink rings`},drops:{type:G,range:[1,5],step:1,default:3,desc:`Number of overlapping ink-drop centers`},flowStrength:{type:G,range:[0,80],step:1,default:22,desc:`Advection along the source-luminance contour flow`},combScale:{type:G,range:[8,120],step:1,default:46,desc:`Spacing of the combed wave deformation`},combStrength:{type:G,range:[0,40],step:1,default:10,desc:`Distance the comb pulls the floating ink`},inkDensity:{type:G,range:[0,2],step:.02,default:1.02,desc:`Opacity and overlap of deposited ink rings`},sourceMix:{type:G,range:[0,1],step:.01,default:.27,desc:`Amount of source color glazed through the marbling`},paperGrain:{type:G,range:[0,1],step:.01,default:.38,desc:`Cross-grain variation in the absorbent paper`},motion:{type:G,rate:!0,range:[0,2],step:.02,default:.18,desc:`Slow drift of floating rings before transfer`},inkA:{type:E,default:[16,30,52],desc:`Primary floating ink color`},inkB:{type:E,default:[166,42,54],desc:`Secondary floating ink color`},paper:{type:E,default:[238,226,198],desc:`Absorbent paper color`}},o0={ringSpacing:a0.ringSpacing.default,drops:a0.drops.default,flowStrength:a0.flowStrength.default,combScale:a0.combScale.default,combStrength:a0.combStrength.default,inkDensity:a0.inkDensity.default,sourceMix:a0.sourceMix.default,paperGrain:a0.paperGrain.default,motion:a0.motion.default,inkA:a0.inkA.default,inkB:a0.inkB.default,paper:a0.paper.default};var s0=V({name:`Suminagashi Marbling`,func:(e,t=o0)=>{let n=t,r=e.width,i=e.height,a=h({source:e,width:r,height:i,key:`suminagashiMarbling`,fragmentShader:`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_ringSpacing;
uniform float u_drops;
uniform float u_flowStrength;
uniform float u_combScale;
uniform float u_combStrength;
uniform float u_inkDensity;
uniform float u_sourceMix;
uniform float u_paperGrain;
uniform float u_time;
uniform vec3 u_inkA;
uniform vec3 u_inkB;
uniform vec3 u_paper;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y);
}
float lum(vec2 uv) {
  return dot(texture(u_source, clamp(uv, 0.0, 1.0)).rgb, vec3(0.2126, 0.7152, 0.0722));
}

void main() {
  vec2 texel = 1.0 / max(u_res, vec2(1.0));
  float gx = lum(v_uv + vec2(texel.x * 2.0, 0.0)) - lum(v_uv - vec2(texel.x * 2.0, 0.0));
  float gy = lum(v_uv + vec2(0.0, texel.y * 2.0)) - lum(v_uv - vec2(0.0, texel.y * 2.0));
  vec2 tangent = vec2(-gy, gx);
  vec2 pixel = vec2(v_uv.x * u_res.x, (1.0 - v_uv.y) * u_res.y);
  vec2 advected = pixel + tangent * u_flowStrength;
  advected.x += sin(advected.y / max(u_combScale, 1.0) * 6.2831853 + u_time) * u_combStrength;
  advected.y += sin(advected.x / max(u_combScale * 1.7, 1.0) * 6.2831853 - u_time * 0.6) * u_combStrength * 0.28;

  float field = 0.0;
  float weight = 0.0;
  for (int i = 0; i < 5; i++) {
    if (float(i) >= u_drops) break;
    float fi = float(i);
    vec2 center = u_res * vec2(
      0.18 + 0.64 * hash(vec2(fi + 2.7, 5.1)),
      0.16 + 0.68 * hash(vec2(fi + 8.4, 1.9))
    );
    vec2 delta = advected - center;
    float radius = length(delta);
    float angle = atan(delta.y, delta.x);
    float wobble = sin(angle * (3.0 + fi) + u_time * (0.4 + fi * 0.08)) * u_ringSpacing * 0.22;
    float phase = (radius + wobble) / max(u_ringSpacing, 1.0) * 6.2831853 + fi * 1.73;
    float ring = 1.0 - smoothstep(0.06, 0.52, abs(sin(phase)));
    float fade = 1.0 - smoothstep(0.0, max(u_res.x, u_res.y) * 1.05, radius);
    field += ring * fade;
    weight += (0.5 + 0.5 * sin(phase * 0.5 + fi * 2.1)) * ring * fade;
  }

  float ink = clamp(field * u_inkDensity, 0.0, 1.0);
  float split = clamp(weight / max(field, 0.0001), 0.0, 1.0);
  float fiber = noise(pixel * vec2(0.11, 0.55)) * 0.65 + noise(pixel * vec2(0.7, 0.08)) * 0.35;
  vec3 paper = u_paper / 255.0 * mix(1.0 - u_paperGrain * 0.18, 1.0 + u_paperGrain * 0.09, fiber);
  vec3 inkColor = mix(u_inkA / 255.0, u_inkB / 255.0, split);
  vec3 marbled = mix(paper, inkColor, ink);
  vec3 source = texture(u_source, v_uv).rgb;
  vec3 sourceGlaze = marbled * mix(vec3(0.55), source * 1.15 + 0.2, 0.7);
  fragColor = vec4(clamp(mix(marbled, sourceGlaze, u_sourceMix), 0.0, 1.0), texture(u_source, v_uv).a);
}`,uniformNames:[`u_ringSpacing`,`u_drops`,`u_flowStrength`,`u_combScale`,`u_combStrength`,`u_inkDensity`,`u_sourceMix`,`u_paperGrain`,`u_time`,`u_inkA`,`u_inkB`,`u_paper`],setUniforms:(e,r)=>{e.uniform1f(r.u_ringSpacing,Number(t.ringSpacing)),e.uniform1f(r.u_drops,Number(t.drops)),e.uniform1f(r.u_flowStrength,Number(t.flowStrength)),e.uniform1f(r.u_combScale,Number(t.combScale)),e.uniform1f(r.u_combStrength,Number(t.combStrength)),e.uniform1f(r.u_inkDensity,Number(t.inkDensity)),e.uniform1f(r.u_sourceMix,Number(t.sourceMix)),e.uniform1f(r.u_paperGrain,Number(t.paperGrain)),e.uniform1f(r.u_time,Number(n._frameIndex??0)*Number(t.motion)*.025),e.uniform3f(r.u_inkA,t.inkA[0],t.inkA[1],t.inkA[2]),e.uniform3f(r.u_inkB,t.inkB[0],t.inkB[1],t.inkB[2]),e.uniform3f(r.u_paper,t.paper[0],t.paper[1],t.paper[2])}});return a?(v(`Suminagashi Marbling`,`WebGL2`,`${t.drops} drops spacing=${t.ringSpacing}`),a):e},optionTypes:a0,options:o0,defaults:o0,description:`Floating ink rings combed through a source-derived contour flow and transferred onto fibrous paper`,temporal:!0,autoAnimate:!0,autoAnimateFps:24,requiresGL:!0});const c0=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_sdf;
uniform vec2 u_res;
uniform int u_mode;
uniform float u_spacing;
uniform float u_thickness;
uniform vec3 u_lineColor;
uniform vec3 u_fillColor;
uniform float u_levels;

${Ee}

void main() {
  ivec2 p = ivec2(floor(v_uv * u_res));
  float sd = signedDistanceAt(u_sdf, p, u_res);
  vec3 rgb;
  if (u_mode == 0) {
    float loop = mod(abs(sd), u_spacing);
    float lineDistance = min(loop, u_spacing - loop);
    float line = 1.0 - smoothstep(
      max(0.0, u_thickness * 0.5 - 0.75),
      u_thickness * 0.5 + 0.75,
      lineDistance
    );
    rgb = mix(u_fillColor, u_lineColor, line);
  } else if (u_mode == 1) {
    float band = floor(sd / u_spacing);
    float tone = clamp(band / 8.0 + 0.5, 0.0, 1.0);
    rgb = mix(u_fillColor, u_lineColor, tone);
  } else {
    float shade = clamp(-sd / u_spacing * 0.5 + 0.5, 0.0, 1.0);
    rgb = mix(u_lineColor, u_fillColor, shade);
  }

  rgb = clamp(rgb, 0.0, 255.0) / 255.0;
  if (u_levels > 1.5) {
    float quantizer = u_levels - 1.0;
    rgb = floor(rgb * quantizer + 0.5) / quantizer;
  }
  fragColor = vec4(rgb, texelFetch(u_source, p, 0).a);
}
`;let l0=null;const u0={mode:{type:R,options:[{name:`Isolines`,value:`ISOLINES`,desc:`Draws lines at even distances from the shape's edge.`},{name:`Offset bands`,value:`OFFSET`,desc:`Fills stepped tones by distance from the edge.`},{name:`Bevel`,value:`BEVEL`,desc:`Fades smoothly across the edge.`}],default:`ISOLINES`,desc:`SDF rendering style`},threshold:{type:G,range:[0,1],step:.01,default:.5,desc:`Luminance threshold for the binary mask`},spacing:{type:G,range:[2,80],step:1,default:16,desc:`Isoline or band spacing in pixels`},thickness:{type:G,range:[.5,10],step:.5,default:1.5,desc:`Isoline thickness in pixels`},lineColor:{type:E,default:[20,20,20],desc:`Line or shadow color`},fillColor:{type:E,default:[240,235,220],desc:`Fill or highlight color`},palette:{type:J,default:s,desc:`Optional output palette quantization`}},d0={mode:u0.mode.default,threshold:u0.threshold.default,spacing:u0.spacing.default,thickness:u0.thickness.default,lineColor:u0.lineColor.default,fillColor:u0.fillColor.default,palette:{...u0.palette.default,options:{levels:256}}},f0={ISOLINES:0,OFFSET:1,BEVEL:2};var p0=V({name:`SDF Stylize`,func:(e,t=d0)=>{let n=e.width,r=e.height;if(q()&&t._webglAcceleration!==!1){let i=Y();if(i){let{gl:a,canvas:o}=i;X(o,n,r);let s=L(a,`sdfStylize:source`,n,r);A(a,s,e);let c=yn({gl:a,sourceTexture:s,width:n,height:r,threshold:t.threshold,key:`sdfStylize`});if(c){let e=(e=>l0||=H(e,c0,[`u_source`,`u_sdf`,`u_res`,`u_mode`,`u_spacing`,`u_thickness`,`u_lineColor`,`u_fillColor`,`u_levels`]))(a),i=z(a);K(a,null,n,r,e,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,s.tex),a.uniform1i(e.uniforms.u_source,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,c.tex),a.uniform1i(e.uniforms.u_sdf,1),a.uniform2f(e.uniforms.u_res,n,r),a.uniform1i(e.uniforms.u_mode,f0[t.mode]??0),a.uniform1f(e.uniforms.u_spacing,t.spacing),a.uniform1f(e.uniforms.u_thickness,t.thickness),a.uniform3f(e.uniforms.u_lineColor,t.lineColor[0],t.lineColor[1],t.lineColor[2]),a.uniform3f(e.uniforms.u_fillColor,t.fillColor[0],t.fillColor[1],t.fillColor[2]);let i=t.palette;a.uniform1f(e.uniforms.u_levels,Z(t.palette)?i.options?.levels??256:256)},i);let l=B(o,n,r);if(l){let e=Z(t.palette),i=e?l:f(l,n,r,t.palette);if(i)return v(`SDF Stylize`,`WebGL2`,`${t.mode} spacing=${t.spacing}${e?``:`+palettePass`}`),i}}}}return O(`SDF Stylize`,!1,`needs WebGL2 with float render targets`),l(e,!0)},optionTypes:u0,options:d0,defaults:d0,description:`True signed-distance styling via boundary jump-flood: isolines, offset bands, or bevelled fills`,noWASM:`Jump-flood distance fields use parallel GPU propagation.`});const m0=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_sdf;
uniform vec2 u_res;
uniform int u_operation;
uniform int u_shape;
uniform vec2 u_center;
uniform float u_size;
uniform float u_aspect;
uniform float u_angle;
uniform float u_rounding;
uniform float u_smoothness;
uniform float u_edgeWidth;
uniform float u_sourceMix;
uniform vec3 u_insideColor;
uniform vec3 u_edgeColor;
uniform vec3 u_outsideColor;

${Ee}

float roundedBox(vec2 p, vec2 halfSize, float radius) {
  vec2 q = abs(p) - max(vec2(0.5), halfSize - radius);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
}

float capsule(vec2 p, float halfLength, float radius) {
  p.y -= clamp(p.y, -halfLength, halfLength);
  return length(p) - radius;
}

float primitiveDistance(vec2 pixel) {
  float scale = min(u_res.x, u_res.y);
  vec2 p = pixel - u_center * u_res;
  float c = cos(u_angle), s = sin(u_angle);
  p = mat2(c, -s, s, c) * p;
  float sizePx = max(1.0, u_size * scale);
  float aspect = max(0.2, u_aspect);
  if (u_shape == 0) return length(p / vec2(aspect, 1.0)) - sizePx;
  if (u_shape == 1) {
    vec2 halfSize = vec2(sizePx * aspect, sizePx);
    return roundedBox(p, halfSize, min(halfSize.x, halfSize.y) * u_rounding);
  }
  if (u_shape == 2) return (abs(p.x) / aspect + abs(p.y)) * 0.70710678 - sizePx;
  return capsule(p, sizePx * aspect, max(1.0, sizePx * (0.18 + 0.32 * u_rounding)));
}

float smoothMinimum(float a, float b, float radius) {
  if (radius <= 0.001) return min(a, b);
  float h = clamp(0.5 + 0.5 * (b - a) / radius, 0.0, 1.0);
  return mix(b, a, h) - radius * h * (1.0 - h);
}

void main() {
  ivec2 p = ivec2(floor(v_uv * u_res));
  float sourceDistance = signedDistanceAt(u_sdf, p, u_res);
  float primitive = primitiveDistance(vec2(p) + 0.5);
  float field;
  if (u_operation == 0) field = min(sourceDistance, primitive);
  else if (u_operation == 1) field = max(sourceDistance, primitive);
  else if (u_operation == 2) field = max(sourceDistance, -primitive);
  else if (u_operation == 3) field = max(primitive, -sourceDistance);
  else field = smoothMinimum(sourceDistance, primitive, u_smoothness);

  vec3 sourceColor = texelFetch(u_source, p, 0).rgb;
  vec3 interior = mix(u_insideColor / 255.0, sourceColor, u_sourceMix);
  float coverage = 1.0 - smoothstep(-0.75, 0.75, field);
  float edge = 1.0 - smoothstep(max(0.0, u_edgeWidth - 0.75), u_edgeWidth + 0.75, abs(field));
  vec3 color = mix(u_outsideColor / 255.0, interior, coverage);
  color = mix(color, u_edgeColor / 255.0, edge);
  fragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`,h0={operation:{type:R,options:[{name:`Union`,value:`UNION`},{name:`Intersection`,value:`INTERSECTION`},{name:`Cut primitive from source`,value:`SUBTRACT_PRIMITIVE`},{name:`Cut source from primitive`,value:`SUBTRACT_SOURCE`},{name:`Smooth union`,value:`SMOOTH_UNION`}],default:`SMOOTH_UNION`,desc:`Constructive field operation between the source silhouette and primitive`},shape:{type:R,options:[{name:`Circle`,value:`CIRCLE`},{name:`Rounded box`,value:`BOX`},{name:`Diamond`,value:`DIAMOND`},{name:`Capsule`,value:`CAPSULE`}],default:`CIRCLE`,desc:`Analytic signed-distance primitive to combine with the source`},threshold:{type:G,range:[0,1],step:.01,default:.5,desc:`Luminance threshold defining the source silhouette`},centerX:{type:G,range:[0,1],step:.01,default:.58,desc:`Primitive horizontal center`},centerY:{type:G,range:[0,1],step:.01,default:.5,desc:`Primitive vertical center`},size:{type:G,range:[.02,.75],step:.01,default:.28,desc:`Primitive radius relative to the shorter image side`},aspect:{type:G,range:[.2,3],step:.05,default:1,desc:`Primitive horizontal stretch or capsule length`},angle:{type:G,range:[-180,180],step:1,default:0,desc:`Primitive rotation in degrees`},rounding:{type:G,range:[0,1],step:.05,default:.35,desc:`Corner radius or capsule thickness`},smoothness:{type:G,range:[0,96],step:1,default:24,desc:`Blend radius for smooth union`},edgeWidth:{type:G,range:[0,24],step:.5,default:2,desc:`Outline width around the composed zero contour`},sourceMix:{type:G,range:[0,1],step:.05,default:.75,desc:`Amount of original image color inside the result`},insideColor:{type:E,default:[224,92,118],desc:`Solid color mixed into the composed interior`},edgeColor:{type:E,default:[255,236,190],desc:`Color of the composed zero contour`},outsideColor:{type:E,default:[12,14,24],desc:`Color outside the composed field`}},g0=Object.fromEntries(Object.entries(h0).map(([e,t])=>[e,t.default])),_0={UNION:0,INTERSECTION:1,SUBTRACT_PRIMITIVE:2,SUBTRACT_SOURCE:3,SMOOTH_UNION:4},v0={CIRCLE:0,BOX:1,DIAMOND:2,CAPSULE:3};var y0=V({name:`SDF Boolean Sculpt`,func:(e,t=g0)=>{let n=le({source:e,width:e.width,height:e.height,key:`sdfBooleanSculpt`,threshold:t.threshold,fragmentShader:m0,uniformNames:[`u_operation`,`u_shape`,`u_center`,`u_size`,`u_aspect`,`u_angle`,`u_rounding`,`u_smoothness`,`u_edgeWidth`,`u_sourceMix`,`u_insideColor`,`u_edgeColor`,`u_outsideColor`],setUniforms:(e,n)=>{e.uniform1i(n.u_operation,_0[t.operation]??0),e.uniform1i(n.u_shape,v0[t.shape]??0),e.uniform2f(n.u_center,t.centerX,1-t.centerY),e.uniform1f(n.u_size,t.size),e.uniform1f(n.u_aspect,t.aspect),e.uniform1f(n.u_angle,t.angle*Math.PI/180),e.uniform1f(n.u_rounding,t.rounding),e.uniform1f(n.u_smoothness,t.smoothness),e.uniform1f(n.u_edgeWidth,t.edgeWidth),e.uniform1f(n.u_sourceMix,t.sourceMix),e.uniform3f(n.u_insideColor,t.insideColor[0],t.insideColor[1],t.insideColor[2]),e.uniform3f(n.u_edgeColor,t.edgeColor[0],t.edgeColor[1],t.edgeColor[2]),e.uniform3f(n.u_outsideColor,t.outsideColor[0],t.outsideColor[1],t.outsideColor[2])}});return n?(v(`SDF Boolean Sculpt`,`WebGL2`,`${t.operation}/${t.shape}`),n):e},optionTypes:h0,options:g0,defaults:g0,description:`Sculpt a source silhouette with analytic SDF union, intersection, subtraction, and smooth blending`,requiresGL:!0});const b0=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_sdf;
uniform vec2 u_res;
uniform float u_minRadius;
uniform float u_probeRadius;
uniform float u_sensitivity;
uniform float u_glow;
uniform float u_sourceMix;
uniform vec3 u_axisColor;
uniform vec3 u_backgroundColor;

${Ee}

void main() {
  ivec2 p = ivec2(floor(v_uv * u_res));
  float distanceHere = signedDistanceAt(u_sdf, p, u_res);
  float radius = max(0.0, -distanceHere);
  vec4 centerFeature = texelFetch(u_sdf, p, 0);
  float separation = 0.0;
  int probe = int(max(1.0, floor(u_probeRadius + 0.5)));
  const ivec2 directions[8] = ivec2[8](
    ivec2(-1, 0), ivec2(1, 0), ivec2(0, -1), ivec2(0, 1),
    ivec2(-1, -1), ivec2(1, -1), ivec2(-1, 1), ivec2(1, 1)
  );
  for (int i = 0; i < 8; i++) {
    ivec2 q = clamp(p + directions[i] * probe, ivec2(0), ivec2(u_res) - 1);
    vec4 feature = texelFetch(u_sdf, q, 0);
    if (centerFeature.a > 0.5 && feature.a > 0.5) {
      separation = max(separation, length(feature.rg + vec2(q - p) - centerFeature.rg));
    }
  }

  float competition = separation / max(2.0 * radius, 1.0);
  float axis = smoothstep(u_sensitivity - 0.12, u_sensitivity + 0.12, competition);
  axis *= smoothstep(u_minRadius - 1.0, u_minRadius + 1.0, radius);
  axis *= distanceHere < 0.0 ? 1.0 : 0.0;
  float halo = smoothstep(u_sensitivity * 0.35, u_sensitivity, competition)
    * smoothstep(u_minRadius - 2.0, u_minRadius + 1.0, radius)
    * (distanceHere < 0.0 ? 1.0 : 0.0);

  vec4 source = texelFetch(u_source, p, 0);
  vec3 sourceColor = source.rgb;
  vec3 background = mix(u_backgroundColor / 255.0, sourceColor, u_sourceMix);
  float radiusTone = 0.55 + 0.45 * (1.0 - exp(-radius / 28.0));
  vec3 filament = u_axisColor / 255.0 * radiusTone;
  vec3 color = background + filament * halo * u_glow * 0.45;
  color = mix(color, filament, axis);
  fragColor = vec4(clamp(color, 0.0, 1.0), source.a);
}
`,x0={threshold:{type:G,range:[0,1],step:.01,default:.5,desc:`Luminance threshold defining the silhouette`},minRadius:{type:G,range:[0,80],step:1,default:5,desc:`Prune skeleton branches thinner than this local radius`},probeRadius:{type:G,range:[1,8],step:1,default:2,desc:`Neighborhood radius used to find competing boundary sites`},sensitivity:{type:G,range:[.2,1.4],step:.05,default:.68,desc:`Required divergence between nearest-boundary sites`},glow:{type:G,range:[0,4],step:.1,default:1.4,desc:`Light emitted around medial-axis filaments`},sourceMix:{type:G,range:[0,1],step:.05,default:.18,desc:`Amount of original image retained behind the skeleton`},axisColor:{type:E,default:[100,232,255],desc:`Medial-axis filament color`},backgroundColor:{type:E,default:[8,12,22],desc:`Background color behind the field skeleton`}},S0=Object.fromEntries(Object.entries(x0).map(([e,t])=>[e,t.default]));var C0=V({name:`SDF Medial Axis`,func:(e,t=S0)=>{let n=le({source:e,width:e.width,height:e.height,key:`sdfMedialAxis`,threshold:t.threshold,fragmentShader:b0,uniformNames:[`u_minRadius`,`u_probeRadius`,`u_sensitivity`,`u_glow`,`u_sourceMix`,`u_axisColor`,`u_backgroundColor`],setUniforms:(e,n)=>{e.uniform1f(n.u_minRadius,t.minRadius),e.uniform1f(n.u_probeRadius,t.probeRadius),e.uniform1f(n.u_sensitivity,t.sensitivity),e.uniform1f(n.u_glow,t.glow),e.uniform1f(n.u_sourceMix,t.sourceMix),e.uniform3f(n.u_axisColor,t.axisColor[0],t.axisColor[1],t.axisColor[2]),e.uniform3f(n.u_backgroundColor,t.backgroundColor[0],t.backgroundColor[1],t.backgroundColor[2])}});return n?(v(`SDF Medial Axis`,`WebGL2`,`radius>=${t.minRadius}`),n):e},optionTypes:x0,options:S0,defaults:S0,description:`Reveal a silhouette's topological skeleton where nearest-boundary regions meet`,requiresGL:!0});const w0=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_sdf;
uniform vec2 u_res;
uniform int u_mode;
uniform float u_strength;
uniform float u_frequency;
uniform float u_edgeRange;
uniform float u_twist;
uniform float u_phase;

${Ee}

void main() {
  ivec2 p = ivec2(floor(v_uv * u_res));
  float center = signedDistanceAt(u_sdf, p, u_res);
  float left = signedDistanceAt(u_sdf, p + ivec2(-1, 0), u_res);
  float right = signedDistanceAt(u_sdf, p + ivec2(1, 0), u_res);
  float down = signedDistanceAt(u_sdf, p + ivec2(0, -1), u_res);
  float up = signedDistanceAt(u_sdf, p + ivec2(0, 1), u_res);
  vec2 normal = normalize(vec2(right - left, up - down) + vec2(1e-5, 0.0));
  vec2 tangent = vec2(-normal.y, normal.x);

  float phase = center / max(1.0, u_frequency) * 6.2831853 + u_phase;
  float wave = sin(phase);
  vec2 direction;
  if (u_mode == 0) direction = normal * wave;
  else if (u_mode == 1) direction = tangent * wave;
  else direction = normalize(tangent + normal * sin(phase * u_twist));
  float envelope = exp(-abs(center) / max(1.0, u_edgeRange));
  vec2 samplePixel = vec2(p) + 0.5 + direction * u_strength * envelope;
  vec2 sampleUv = clamp(samplePixel / u_res, vec2(0.0), vec2(1.0));
  fragColor = texture(u_source, sampleUv);
}
`,T0={mode:{type:R,options:[{name:`Normal ripples`,value:`NORMAL`},{name:`Contour flow`,value:`TANGENT`},{name:`Vortex weave`,value:`VORTEX`}],default:`TANGENT`,desc:`Vector direction derived from the signed-distance gradient`},threshold:{type:G,range:[0,1],step:.01,default:.5,desc:`Luminance threshold defining the guiding silhouette`},strength:{type:G,range:[-120,120],step:1,default:20,desc:`Signed displacement distance in pixels`},frequency:{type:G,range:[2,120],step:1,default:24,desc:`Spacing of waves across signed-distance levels`},edgeRange:{type:G,range:[2,400],step:2,default:120,desc:`Distance over which the boundary vector field remains influential`},twist:{type:G,range:[.25,6],step:.25,default:2,desc:`Normal-to-tangent weaving frequency in vortex mode`},animateSpeed:{type:G,rate:!0,range:[0,4],step:.05,default:.6,desc:`Speed at which field waves travel`}},E0=Object.fromEntries(Object.entries(T0).map(([e,t])=>[e,t.default])),ev={NORMAL:0,TANGENT:1,VORTEX:2};var tv=V({name:`SDF Flow Warp`,func:(e,t=E0)=>{let n=t,r=le({source:e,width:e.width,height:e.height,key:`sdfFlowWarp`,threshold:t.threshold,fragmentShader:w0,uniformNames:[`u_mode`,`u_strength`,`u_frequency`,`u_edgeRange`,`u_twist`,`u_phase`],setUniforms:(e,r)=>{e.activeTexture(e.TEXTURE0),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.uniform1i(r.u_mode,ev[t.mode]??0),e.uniform1f(r.u_strength,t.strength),e.uniform1f(r.u_frequency,t.frequency),e.uniform1f(r.u_edgeRange,t.edgeRange),e.uniform1f(r.u_twist,t.twist),e.uniform1f(r.u_phase,(n._frameIndex??0)*t.animateSpeed*.055)}});return r?(v(`SDF Flow Warp`,`WebGL2`,`${t.mode} strength=${t.strength}`),r):e},optionTypes:T0,options:E0,defaults:E0,description:`Warp the source along normals and tangents of its signed-distance silhouette`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0});const nv={SPOTS:[.035,.065],STRIPES:[.022,.051],CORAL:[.055,.062],MITOSIS:[.028,.062],LABYRINTH:[.039,.058]},rv={B:0,OVERLAY:1,DIVERGE:2},iv={preset:{type:R,options:[{name:`Spots`,value:`SPOTS`},{name:`Stripes`,value:`STRIPES`},{name:`Coral`,value:`CORAL`},{name:`Mitosis`,value:`MITOSIS`},{name:`Labyrinth`,value:`LABYRINTH`}],default:`CORAL`,desc:`F/k parameter preset — each produces a classic Gray-Scott regime`},steps:{type:G,range:[1,40],step:1,default:10,desc:`Reaction-diffusion steps per frame`},mode:{type:R,options:[{name:`B concentration`,value:`B`},{name:`Overlay on source`,value:`OVERLAY`},{name:`A − B diverging`,value:`DIVERGE`}],default:`OVERLAY`,desc:`How to colour the final state`},reseed:{type:G,range:[0,240],step:1,default:0,desc:`Reseed B from source every N frames (0 = never)`},lo:{type:E,default:[10,18,40],desc:`Low-value colour`},hi:{type:E,default:[240,220,120],desc:`High-value colour`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:12,desc:`How often to redraw an animated still`},animate:{type:re,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},av={preset:iv.preset.default,steps:iv.steps.default,mode:iv.mode.default,reseed:iv.reseed.default,lo:iv.lo.default,hi:iv.hi.default,animSpeed:iv.animSpeed.default,palette:{...iv.palette.default,options:{levels:256}}};let ov=null;const sv=r(),cv=wt(()=>({now:null,in:null}),(e,t)=>{ut(`reactionDiffusion:A:${t}`),ut(`reactionDiffusion:B:${t}`)});var lv=V({name:`Reaction-Diffusion`,func:(e,t=av)=>{let{preset:n,steps:r,mode:i,reseed:a,lo:o,hi:s,palette:c}=t,u=e.width,p=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let m=Y();if(m){let{gl:h,canvas:g}=m,_=(e=>ov||={seed:H(e,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec3 c = texture(u_source, vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y)).rgb;
  float lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  // Canonical Gray-Scott seed: A ≈ 1 with seeded pockets where B is active.
  // Bright parts of the source map to B=0.25 (the typical active amplitude),
  // dark parts stay near B=0 so patterns emerge out of the lit regions.
  float b = smoothstep(0.35, 0.85, lum) * 0.25;
  float a = 1.0 - b * 2.0;
  fragColor = vec4(a, b, 0.0, 1.0);
}
`,[`u_source`,`u_res`]),step:H(e,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_state;
uniform vec2  u_res;
uniform float u_Da;
uniform float u_Db;
uniform float u_F;
uniform float u_k;

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = floor(px.y);
  ivec2 P = ivec2(x, y);
  vec2 c = texelFetch(u_state, P, 0).rg;
  vec2 l = texelFetch(u_state, ivec2(max(int(x) - 1, 0), int(y)), 0).rg;
  vec2 r = texelFetch(u_state, ivec2(min(int(x) + 1, int(u_res.x) - 1), int(y)), 0).rg;
  vec2 d = texelFetch(u_state, ivec2(int(x), max(int(y) - 1, 0)), 0).rg;
  vec2 t = texelFetch(u_state, ivec2(int(x), min(int(y) + 1, int(u_res.y) - 1)), 0).rg;
  // 5-point Laplacian.
  vec2 lap = (l + r + d + t) - 4.0 * c;
  float A = c.r, B = c.g;
  float reaction = A * B * B;
  float dA = u_Da * lap.r - reaction + u_F * (1.0 - A);
  float dB = u_Db * lap.g + reaction - (u_F + u_k) * B;
  fragColor = vec4(A + dA, B + dB, 0.0, 1.0);
}
`,[`u_state`,`u_res`,`u_Da`,`u_Db`,`u_F`,`u_k`]),render:H(e,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_state;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_mode;     // 0 B-field, 1 AxB overlay on source, 2 A−B diverging
uniform vec3  u_lo;
uniform vec3  u_hi;
uniform float u_levels;

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  vec2 ab = texelFetch(u_state, ivec2(x, floor(px.y)), 0).rg;
  vec4 source = texelFetch(u_source, ivec2(px), 0);
  vec3 src = source.rgb;
  vec3 lo = u_lo / 255.0;
  vec3 hi = u_hi / 255.0;

  vec3 rgb;
  if (u_mode == 0) {
    float t = clamp(ab.g * 2.0, 0.0, 1.0);
    rgb = mix(lo, hi, t);
  } else if (u_mode == 1) {
    float t = clamp(ab.g * 3.0, 0.0, 1.0);
    rgb = mix(src, hi, t);
  } else {
    float t = clamp(ab.r - ab.g, 0.0, 1.0);
    rgb = mix(lo, hi, t);
  }
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, source.a);
}
`,[`u_state`,`u_source`,`u_res`,`u_mode`,`u_lo`,`u_hi`,`u_levels`])})(h),y=z(h);X(g,u,p);let b=L(h,`reactionDiffusion:source`,u,p);A(h,b,e);let x=d(t),S=tt(h,`reactionDiffusion:A:${x}`,u,p,`rg32f`),C=tt(h,`reactionDiffusion:B:${x}`,u,p,`rg32f`);if(!S||!C)return O(`Reaction-Diffusion`,!1,`needs WebGL2 + EXT_color_buffer_float`),l(e,!0);let w=()=>e.getContext(`2d`)?.getImageData(0,0,u,p).data??null,T=cv(t),E=T.in===S?T.now:null;T.in=S,sv(t,u,p,w)||!E||a>0&&E.framesSinceSeed>=a?(K(h,S,u,p,_.seed,()=>{h.activeTexture(h.TEXTURE0),h.bindTexture(h.TEXTURE_2D,b.tex),h.uniform1i(_.seed.uniforms.u_source,0),h.uniform2f(_.seed.uniforms.u_res,u,p)},y),E={framesSinceSeed:0,newest:`A`},T.now=E):E.framesSinceSeed++;let[D,ee]=nv[n]||nv.CORAL,k=E.newest===`A`?S:C,j=E.newest===`A`?C:S,M=Math.max(1,Math.min(40,Math.round(r)));for(let e=0;e<M;e++)K(h,j,u,p,_.step,()=>{h.activeTexture(h.TEXTURE0),h.bindTexture(h.TEXTURE_2D,k.tex),h.uniform1i(_.step.uniforms.u_state,0),h.uniform2f(_.step.uniforms.u_res,u,p),h.uniform1f(_.step.uniforms.u_Da,.2),h.uniform1f(_.step.uniforms.u_Db,.1),h.uniform1f(_.step.uniforms.u_F,D),h.uniform1f(_.step.uniforms.u_k,ee)},y),[k,j]=[j,k];E.newest=k===S?`A`:`B`,K(h,null,u,p,_.render,()=>{h.activeTexture(h.TEXTURE0),h.bindTexture(h.TEXTURE_2D,k.tex),h.uniform1i(_.render.uniforms.u_state,0),h.activeTexture(h.TEXTURE1),h.bindTexture(h.TEXTURE_2D,b.tex),h.uniform1i(_.render.uniforms.u_source,1),h.uniform2f(_.render.uniforms.u_res,u,p),h.uniform1i(_.render.uniforms.u_mode,rv[i]??0),h.uniform3f(_.render.uniforms.u_lo,o[0],o[1],o[2]),h.uniform3f(_.render.uniforms.u_hi,s[0],s[1],s[2]);let e=Z(c),t=c.options;h.uniform1f(_.render.uniforms.u_levels,e?t?.levels??256:256)},y);let te=B(g,u,p);if(te){let e=Z(c),t=e?te:f(te,u,p,c);if(t)return v(`Reaction-Diffusion`,`WebGL2`,`${n} steps=${M}${e?``:`+palettePass`}`),t}}}return O(`Reaction-Diffusion`,!1,`needs WebGL2 + EXT_color_buffer_float`),l(e,!0)},optionTypes:iv,options:av,defaults:av,description:`Gray-Scott reaction-diffusion seeded from image luminance — spots, stripes, coral, mitosis, labyrinth Turing patterns grow out of the picture over time`,noWASM:`Iterative on GPU only — CPU would be seconds per frame at 1280×720.`,temporal:!0});const uv={OVERLAY:`OVERLAY`,FIELD:`FIELD`,SMOKE:`SMOKE`},dv={OVERLAY:0,FIELD:1,SMOKE:2},fv={mode:{type:R,options:[{name:`Smoke over source`,value:uv.OVERLAY},{name:`Velocity field`,value:uv.FIELD},{name:`Smoke only`,value:uv.SMOKE}],default:uv.OVERLAY,desc:`What to render`},steps:{type:G,range:[1,20],step:1,default:3,desc:`Advection steps per frame — more = faster flow`},dt:{type:G,range:[.1,8],step:.1,default:2,desc:`Time step — larger = more violent motion`},viscosity:{type:G,range:[0,.2],step:.005,default:.02,desc:`Damping applied to velocity per step`},forcing:{type:G,range:[0,40],step:.5,default:8,desc:`How strongly the image gradient re-injects flow each step`},pressureIterations:{type:G,range:[0,40],step:1,default:20,desc:`Pressure-solve iterations — more enforces incompressibility (rolling vortices); 0 disables projection`},amount:{type:G,range:[0,1],step:.01,default:.7,desc:`Blend smoke over source (overlay mode)`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:15,desc:`How often to redraw an animated still`},animate:{type:re,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:J,default:s,desc:`Optional output palette and quantization`}},pv={mode:fv.mode.default,steps:fv.steps.default,dt:fv.dt.default,viscosity:fv.viscosity.default,forcing:fv.forcing.default,pressureIterations:fv.pressureIterations.default,amount:fv.amount.default,animSpeed:fv.animSpeed.default,palette:{...fv.palette.default,options:{levels:256}}};let mv=null;const hv=r(),gv=wt(()=>({now:null,in:null}),(e,t)=>{for(let e of[`densA`,`densB`,`velA`,`velB`])ut(`stableFluids:${e}:${t}`)});var _v=V({name:`Stable Fluids`,func:(e,t=pv)=>{let n=pt(t.mode,[uv.OVERLAY,uv.FIELD,uv.SMOKE],pv.mode),r=U(t.steps,pv.steps,1,20,!0),i=U(t.dt,pv.dt,.1,8),a=U(t.viscosity,pv.viscosity,0,.2),o=U(t.forcing,pv.forcing,0,40),s=U(t.pressureIterations,pv.pressureIterations,0,40,!0),c=U(t.amount,pv.amount,0,1),u=ge(t.palette,pv.palette),p=e.width,m=e.height;if(q()&&nt()&&t._webglAcceleration!==!1){let h=Y();if(h){let{gl:g,canvas:_}=h,y=(e=>mv||={seed:H(e,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_target;   // 0 = density, 1 = velocity

float lum(vec3 c) { return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; }

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  if (u_target == 0) {
    vec3 c = texture(u_source, suv).rgb;
    fragColor = vec4(lum(c), 0.0, 0.0, 1.0);
  } else {
    vec2 onePx = 1.0 / u_res;
    float l = lum(texture(u_source, suv - vec2(onePx.x, 0.0)).rgb);
    float r = lum(texture(u_source, suv + vec2(onePx.x, 0.0)).rgb);
    float d = lum(texture(u_source, suv - vec2(0.0, onePx.y)).rgb);
    float t = lum(texture(u_source, suv + vec2(0.0, onePx.y)).rgb);
    // Rotate gradient 90° to get flow tangent to edges (curl-like).
    fragColor = vec4(-(t - d), r - l, 0.0, 1.0);
  }
}
`,[`u_source`,`u_res`,`u_target`]),step:H(e,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_field;   // field being advected (density or velocity)
uniform sampler2D u_vel;     // velocity field
uniform sampler2D u_source;  // original image
uniform vec2  u_res;
uniform float u_dt;
uniform float u_viscosity;
uniform float u_forcing;     // how strongly each step re-injects image gradient into velocity
uniform int   u_target;      // 0 density, 1 velocity

float lum(vec3 c) { return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; }

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = floor(px.y);
  vec2 uv = (vec2(x, y) + 0.5) / u_res;

  // Semi-Lagrangian advection: sample velocity here, trace back by -v·dt.
  vec2 v = texelFetch(u_vel, ivec2(x, y), 0).rg;
  vec2 backUV = uv - v * u_dt / u_res;
  backUV = clamp(backUV, vec2(0.0), vec2(1.0));
  vec4 advected = texture(u_field, backUV);

  vec4 result;
  if (u_target == 0) {
    // Density: small dissipation + a touch of the source to keep the
    // "smoke trails" from vanishing.
    float src = lum(texture(u_source, uv).rgb);
    result = vec4(mix(advected.r, src, 0.02) * 0.997, 0.0, 0.0, 1.0);
  } else {
    // Velocity: advect + viscous damping + forcing from the image gradient.
    vec2 onePx = 1.0 / u_res;
    float l = lum(texture(u_source, uv - vec2(onePx.x, 0.0)).rgb);
    float r = lum(texture(u_source, uv + vec2(onePx.x, 0.0)).rgb);
    float d = lum(texture(u_source, uv - vec2(0.0, onePx.y)).rgb);
    float t = lum(texture(u_source, uv + vec2(0.0, onePx.y)).rgb);
    vec2 force = vec2(-(t - d), r - l) * u_forcing;
    vec2 vel = advected.rg * (1.0 - u_viscosity) + force * u_dt;
    // Clamp velocity to keep the CFL-ish condition reasonable.
    vel = clamp(vel, vec2(-40.0), vec2(40.0));
    result = vec4(vel, 0.0, 1.0);
  }
  fragColor = result;
}
`,[`u_field`,`u_vel`,`u_source`,`u_res`,`u_dt`,`u_viscosity`,`u_forcing`,`u_target`]),render:H(e,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_density;
uniform sampler2D u_vel;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_mode;     // 0 density over source, 1 velocity field, 2 smoke only
uniform float u_amount;
uniform float u_levels;

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  ivec2 P = ivec2(x, floor(px.y));
  float dens = texelFetch(u_density, P, 0).r;
  vec2 vel = texelFetch(u_vel, P, 0).rg;
  vec4 source = texelFetch(u_source, P, 0);
  vec3 src = source.rgb;

  vec3 rgb;
  if (u_mode == 0) {
    rgb = mix(src, vec3(dens), u_amount);
  } else if (u_mode == 1) {
    float a = atan(vel.y, vel.x);
    float m = clamp(length(vel) * 0.1, 0.0, 1.0);
    vec3 hue = 0.5 + 0.5 * cos(a + vec3(0.0, 2.094, 4.188));
    rgb = mix(vec3(0.08), hue, m);
  } else {
    rgb = vec3(clamp(dens, 0.0, 1.0));
  }
  rgb = clamp(rgb, 0.0, 1.0);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, source.a);
}
`,[`u_density`,`u_vel`,`u_source`,`u_res`,`u_mode`,`u_amount`,`u_levels`]),div:H(e,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_vel;
uniform vec2 u_res;
void main() {
  vec2 px = v_uv * u_res;
  int x = int(floor(px.x)), y = int(floor(px.y));
  int mx = int(u_res.x) - 1, my = int(u_res.y) - 1;
  int xl = max(x - 1, 0), xr = min(x + 1, mx);
  int yd = max(y - 1, 0), yt = min(y + 1, my);
  float vl = texelFetch(u_vel, ivec2(xl, y), 0).x;
  float vr = texelFetch(u_vel, ivec2(xr, y), 0).x;
  float vb = texelFetch(u_vel, ivec2(x, yd), 0).y;
  float vt = texelFetch(u_vel, ivec2(x, yt), 0).y;
  fragColor = vec4(0.5 * ((vr - vl) + (vt - vb)), 0.0, 0.0, 1.0);
}
`,[`u_vel`,`u_res`]),jacobi:H(e,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_pressure;
uniform sampler2D u_div;
uniform vec2 u_res;
void main() {
  vec2 px = v_uv * u_res;
  int x = int(floor(px.x)), y = int(floor(px.y));
  int mx = int(u_res.x) - 1, my = int(u_res.y) - 1;
  int xl = max(x - 1, 0), xr = min(x + 1, mx);
  int yd = max(y - 1, 0), yt = min(y + 1, my);
  float pl = texelFetch(u_pressure, ivec2(xl, y), 0).x;
  float pr = texelFetch(u_pressure, ivec2(xr, y), 0).x;
  float pb = texelFetch(u_pressure, ivec2(x, yd), 0).x;
  float pt = texelFetch(u_pressure, ivec2(x, yt), 0).x;
  float b = texelFetch(u_div, ivec2(x, y), 0).x;
  fragColor = vec4((pl + pr + pb + pt - b) * 0.25, 0.0, 0.0, 1.0);
}
`,[`u_pressure`,`u_div`,`u_res`]),grad:H(e,`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_vel;
uniform sampler2D u_pressure;
uniform vec2 u_res;
void main() {
  vec2 px = v_uv * u_res;
  int x = int(floor(px.x)), y = int(floor(px.y));
  int mx = int(u_res.x) - 1, my = int(u_res.y) - 1;
  int xl = max(x - 1, 0), xr = min(x + 1, mx);
  int yd = max(y - 1, 0), yt = min(y + 1, my);
  float pl = texelFetch(u_pressure, ivec2(xl, y), 0).x;
  float pr = texelFetch(u_pressure, ivec2(xr, y), 0).x;
  float pb = texelFetch(u_pressure, ivec2(x, yd), 0).x;
  float pt = texelFetch(u_pressure, ivec2(x, yt), 0).x;
  vec2 v = texelFetch(u_vel, ivec2(x, y), 0).rg;
  v -= 0.5 * vec2(pr - pl, pt - pb);
  // GL-only CFL stability clamp (the JS reference is unclamped; the tests stay
  // within this range so parity holds where it matters).
  v = clamp(v, vec2(-40.0), vec2(40.0));
  fragColor = vec4(v, 0.0, 1.0);
}
`,[`u_vel`,`u_pressure`,`u_res`])})(g),b=z(g);X(_,p,m);let x=L(g,`stableFluids:source`,p,m);A(g,x,e);let S=d(t),C=tt(g,`stableFluids:densA:${S}`,p,m,`rgba16f`),w=tt(g,`stableFluids:densB:${S}`,p,m,`rgba16f`),T=tt(g,`stableFluids:velA:${S}`,p,m,`rgba16f`),E=tt(g,`stableFluids:velB:${S}`,p,m,`rgba16f`),D=tt(g,`stableFluids:div`,p,m,`rg32f`),ee=tt(g,`stableFluids:pressA`,p,m,`rg32f`),k=tt(g,`stableFluids:pressB`,p,m,`rg32f`);if(!C||!w||!T||!E||!D||!ee||!k)return O(`Stable Fluids`,!1,`needs WebGL2 + EXT_color_buffer_float`),l(e,!0);let j=gv(t),M=j.in===C?j.now:null;j.in=C,(hv(t,p,m,()=>e.getContext(`2d`)?.getImageData(0,0,p,m).data??null)||!M)&&(M={dens:`A`,vel:`A`},K(g,C,p,m,y.seed,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,x.tex),g.uniform1i(y.seed.uniforms.u_source,0),g.uniform2f(y.seed.uniforms.u_res,p,m),g.uniform1i(y.seed.uniforms.u_target,0)},b),K(g,T,p,m,y.seed,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,x.tex),g.uniform1i(y.seed.uniforms.u_source,0),g.uniform2f(y.seed.uniforms.u_res,p,m),g.uniform1i(y.seed.uniforms.u_target,1)},b));let te=Math.max(1,Math.min(20,Math.round(r))),ne=M.dens===`A`?C:w,N=M.dens===`A`?w:C,P=M.vel===`A`?T:E,F=M.vel===`A`?E:T;for(let e=0;e<te;e++){if(K(g,F,p,m,y.step,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,P.tex),g.uniform1i(y.step.uniforms.u_field,0),g.activeTexture(g.TEXTURE1),g.bindTexture(g.TEXTURE_2D,P.tex),g.uniform1i(y.step.uniforms.u_vel,1),g.activeTexture(g.TEXTURE2),g.bindTexture(g.TEXTURE_2D,x.tex),g.uniform1i(y.step.uniforms.u_source,2),g.uniform2f(y.step.uniforms.u_res,p,m),g.uniform1f(y.step.uniforms.u_dt,i),g.uniform1f(y.step.uniforms.u_viscosity,a),g.uniform1f(y.step.uniforms.u_forcing,o),g.uniform1i(y.step.uniforms.u_target,1)},b),[P,F]=[F,P],s>0){K(g,D,p,m,y.div,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,P.tex),g.uniform1i(y.div.uniforms.u_vel,0),g.uniform2f(y.div.uniforms.u_res,p,m)},b),g.bindFramebuffer(g.FRAMEBUFFER,ee.fbo),g.viewport(0,0,p,m),g.clearColor(0,0,0,0),g.clear(g.COLOR_BUFFER_BIT);let e=ee,t=k;for(let n=0;n<s;n++){let n=e;K(g,t,p,m,y.jacobi,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,n.tex),g.uniform1i(y.jacobi.uniforms.u_pressure,0),g.activeTexture(g.TEXTURE1),g.bindTexture(g.TEXTURE_2D,D.tex),g.uniform1i(y.jacobi.uniforms.u_div,1),g.uniform2f(y.jacobi.uniforms.u_res,p,m)},b),[e,t]=[t,e]}let n=e;K(g,F,p,m,y.grad,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,P.tex),g.uniform1i(y.grad.uniforms.u_vel,0),g.activeTexture(g.TEXTURE1),g.bindTexture(g.TEXTURE_2D,n.tex),g.uniform1i(y.grad.uniforms.u_pressure,1),g.uniform2f(y.grad.uniforms.u_res,p,m)},b),[P,F]=[F,P]}K(g,N,p,m,y.step,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,ne.tex),g.uniform1i(y.step.uniforms.u_field,0),g.activeTexture(g.TEXTURE1),g.bindTexture(g.TEXTURE_2D,P.tex),g.uniform1i(y.step.uniforms.u_vel,1),g.activeTexture(g.TEXTURE2),g.bindTexture(g.TEXTURE_2D,x.tex),g.uniform1i(y.step.uniforms.u_source,2),g.uniform2f(y.step.uniforms.u_res,p,m),g.uniform1f(y.step.uniforms.u_dt,i),g.uniform1f(y.step.uniforms.u_viscosity,a),g.uniform1f(y.step.uniforms.u_forcing,o),g.uniform1i(y.step.uniforms.u_target,0)},b),[ne,N]=[N,ne]}j.now={dens:ne===C?`A`:`B`,vel:P===T?`A`:`B`},K(g,null,p,m,y.render,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,ne.tex),g.uniform1i(y.render.uniforms.u_density,0),g.activeTexture(g.TEXTURE1),g.bindTexture(g.TEXTURE_2D,P.tex),g.uniform1i(y.render.uniforms.u_vel,1),g.activeTexture(g.TEXTURE2),g.bindTexture(g.TEXTURE_2D,x.tex),g.uniform1i(y.render.uniforms.u_source,2),g.uniform2f(y.render.uniforms.u_res,p,m),g.uniform1i(y.render.uniforms.u_mode,dv[n]??0),g.uniform1f(y.render.uniforms.u_amount,c);let e=Z(u),t=u.options;g.uniform1f(y.render.uniforms.u_levels,e?t?.levels??256:256)},b);let re=B(_,p,m);if(re){let e=Z(u),t=e?re:f(re,p,m,u);if(t)return v(`Stable Fluids`,`WebGL2`,`${n} steps=${te} dt=${i}${e?``:`+palettePass`}`),t}}}return O(`Stable Fluids`,!1,`needs WebGL2 + EXT_color_buffer_float`),l(e,!0)},optionTypes:fv,options:pv,defaults:pv,description:`Stam-style semi-Lagrangian fluid advection — smoke flows along the image's edges, picking up gradients as forcing terms each frame`,noWASM:`Semi-Lagrangian advection is textures all the way down.`,temporal:!0});const vv={ROWS:`ROWS`,COLUMNS:`COLUMNS`},yv={FORWARD:`FORWARD`,REVERSE:`REVERSE`},bv={axis:{type:R,options:[{name:`Row readout`,value:vv.ROWS},{name:`Column readout`,value:vv.COLUMNS}],default:vv.ROWS,desc:`Sensor scan axis — rows produce classic CMOS bending; columns create a sideways scan`},direction:{type:R,options:[{name:`Forward`,value:yv.FORWARD},{name:`Reverse`,value:yv.REVERSE}],default:yv.FORWARD,desc:`Which edge of the sensor is captured first`},readout:{type:G,range:[0,1],step:.01,default:.85,desc:`Fraction of a frame spanned by the sensor readout`},skew:{type:G,range:[-64,64],step:1,default:18,desc:`Position shear accumulated across the readout, in pixels`},wobble:{type:G,range:[0,24],step:.5,default:3,desc:`Sinusoidal readout-clock instability in pixels`},exposureBlend:{type:G,range:[0,1],step:.01,default:.2,desc:`Blend neighboring capture times for a softer electronic shutter`},animSpeed:{type:G,rate:!0,range:[1,30],step:1,default:15,desc:`Preview frame rate`},animate:{type:re,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},desc:`Keeps running the filter, so that it moves on a still image too`}},xv={axis:bv.axis.default,direction:bv.direction.default,readout:bv.readout.default,skew:bv.skew.default,wobble:bv.wobble.default,exposureBlend:bv.exposureBlend.default,animSpeed:bv.animSpeed.default};let Sv=null;var Cv=V({history:{prevInput:!0},name:`Rolling Shutter`,func:(e,t=xv)=>{let n=e.width,r=e.height,i=t._prevInput??null,a=Y();if(!a)return he(n,r);let{gl:o,canvas:s}=a,c=(e=>Sv||=H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_previous;
uniform vec2 u_res;
uniform float u_havePrevious;
uniform float u_readout;
uniform float u_skew;
uniform float u_wobble;
uniform float u_exposureBlend;
uniform float u_frame;
uniform int u_axis;
uniform int u_reverse;

vec2 clampUv(vec2 uv) {
  return clamp(uv, vec2(0.5) / u_res, vec2(1.0) - vec2(0.5) / u_res);
}

void main() {
  float scan = u_axis == 0 ? v_uv.y : v_uv.x;
  if (u_reverse == 1) scan = 1.0 - scan;
  float history = u_havePrevious * clamp((1.0 - scan) * u_readout, 0.0, 1.0);
  float wave = sin(scan * 31.4159265 + u_frame * 0.37) * u_wobble;
  float displacement = (scan - 0.5) * u_skew + wave;
  vec2 offset = u_axis == 0
    ? vec2(displacement / u_res.x, 0.0)
    : vec2(0.0, displacement / u_res.y);
  vec2 uv = clampUv(v_uv + offset);
  vec4 current = texture(u_source, uv);
  vec4 previous = texture(u_previous, uv);
  vec4 captured = mix(current, previous, history);
  float softness = u_exposureBlend * history * (1.0 - history) * 4.0;
  vec2 softStep = u_axis == 0 ? vec2(1.0 / u_res.x, 0.0) : vec2(0.0, 1.0 / u_res.y);
  vec4 softened = (texture(u_source, clampUv(uv - softStep)) + current + texture(u_source, clampUv(uv + softStep))) / 3.0;
  fragColor = mix(captured, softened, softness);
}
`,[`u_source`,`u_previous`,`u_res`,`u_havePrevious`,`u_readout`,`u_skew`,`u_wobble`,`u_exposureBlend`,`u_frame`,`u_axis`,`u_reverse`]))(o),l=z(o);X(s,n,r);let u=L(o,`rollingShutter:source`,n,r);A(o,u,e);let d=L(o,`rollingShutter:previous`,n,r),f=!!i&&i.length===n*r*4;f&&(o.bindTexture(o.TEXTURE_2D,d.tex),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!0),o.texSubImage2D(o.TEXTURE_2D,0,0,0,n,r,o.RGBA,o.UNSIGNED_BYTE,i)),K(o,null,n,r,c,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,u.tex),o.uniform1i(c.uniforms.u_source,0),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,f?d.tex:u.tex),o.uniform1i(c.uniforms.u_previous,1),o.uniform2f(c.uniforms.u_res,n,r),o.uniform1f(c.uniforms.u_havePrevious,+!!f),o.uniform1f(c.uniforms.u_readout,Number(t.readout??xv.readout)),o.uniform1f(c.uniforms.u_skew,Number(t.skew??xv.skew)),o.uniform1f(c.uniforms.u_wobble,Number(t.wobble??xv.wobble)),o.uniform1f(c.uniforms.u_exposureBlend,Number(t.exposureBlend??xv.exposureBlend)),o.uniform1f(c.uniforms.u_frame,Number(t._frameIndex??0)),o.uniform1i(c.uniforms.u_axis,+(t.axis===vv.COLUMNS)),o.uniform1i(c.uniforms.u_reverse,+(t.direction===yv.REVERSE))},l);let p=B(s,n,r);return p?(v(`Rolling Shutter`,`WebGL2`,`${t.axis??xv.axis} skew=${t.skew??xv.skew}`),p):he(n,r)},optionTypes:bv,options:xv,defaults:xv,description:`CMOS rolling-shutter readout that bends motion progressively across sensor rows or columns`,temporal:!0,autoAnimate:!0,autoAnimateFps:15,requiresGL:!0});const wv={mode:{type:R,options:[{name:`Knife edge`,value:`KNIFE`},{name:`Color schlieren`,value:`COLOR`},{name:`Shadowgraph`,value:`SHADOWGRAPH`}],default:`KNIFE`,desc:`Optical readout used to convert refractive deflection into visible contrast`},knifeAngle:{type:G,range:[-180,180],step:1,default:0,desc:`Direction normal to the knife edge, in degrees`},radius:{type:G,range:[1,12],step:1,default:3,desc:`Separation used to measure the source-luminance gradient`},sensitivity:{type:G,range:[0,24],step:.25,default:7.5,desc:`Brightness response to refractive deflection`},cutoff:{type:G,range:[0,1],step:.01,default:.42,desc:`Fraction of the focused source intercepted by the knife edge`},sourceMix:{type:G,range:[0,1],step:.01,default:.12,desc:`Amount of original image retained beneath the optical readout`},positive:{type:E,default:[255,104,36],desc:`Color assigned to positive ray deflection`},negative:{type:E,default:[34,156,255],desc:`Color assigned to negative ray deflection`},background:{type:E,default:[18,20,24],desc:`Un-deflected field color`}},Tv=Object.fromEntries(Object.entries(wv).map(([e,t])=>[e,t.default])),Ev={KNIFE:0,COLOR:1,SHADOWGRAPH:2};var ey=V({name:`Schlieren Optics`,func:(e,t=Tv)=>{let n=e.width,r=e.height,i=h({source:e,width:n,height:r,key:`schlierenOptics`,fragmentShader:`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform int u_mode;
uniform float u_angle;
uniform float u_radius;
uniform float u_sensitivity;
uniform float u_cutoff;
uniform float u_sourceMix;
uniform vec3 u_positive;
uniform vec3 u_negative;
uniform vec3 u_background;

float luminanceAt(vec2 uv) {
  return dot(texture(u_source, clamp(uv, 0.0, 1.0)).rgb, vec3(0.2126, 0.7152, 0.0722));
}

void main() {
  vec2 texel = 1.0 / max(u_res, vec2(1.0));
  vec2 axis = vec2(cos(u_angle), sin(u_angle));
  vec2 stepUv = axis * texel * u_radius;
  vec2 slitUv = vec2(-axis.y, axis.x) * texel * u_radius * 0.7;
  float center = luminanceAt(v_uv);
  float positive = (luminanceAt(v_uv + stepUv)
    + luminanceAt(v_uv + stepUv + slitUv)
    + luminanceAt(v_uv + stepUv - slitUv)) / 3.0;
  float negative = (luminanceAt(v_uv - stepUv)
    + luminanceAt(v_uv - stepUv + slitUv)
    + luminanceAt(v_uv - stepUv - slitUv)) / 3.0;
  float response = (positive - negative) * 0.5 * u_sensitivity;
  vec3 source = texture(u_source, v_uv).rgb;
  vec3 result;

  if (u_mode == 0) {
    float light = clamp(u_cutoff + response, 0.0, 1.0);
    result = mix(u_background / 255.0, vec3(1.0), light);
  } else if (u_mode == 1) {
    float magnitude = clamp(abs(response), 0.0, 1.0);
    vec3 deflection = response >= 0.0 ? u_positive / 255.0 : u_negative / 255.0;
    result = mix(u_background / 255.0, deflection, magnitude);
    result += vec3(clamp(1.0 - magnitude * 2.2, 0.0, 0.22));
  } else {
    vec2 sx = vec2(texel.x * u_radius, 0.0);
    vec2 sy = vec2(0.0, texel.y * u_radius);
    float laplacian = luminanceAt(v_uv + sx) + luminanceAt(v_uv - sx)
      + luminanceAt(v_uv + sy) + luminanceAt(v_uv - sy) - 4.0 * center;
    float light = clamp(u_cutoff - laplacian * u_sensitivity, 0.0, 1.0);
    result = mix(u_background / 255.0, vec3(1.0), light);
  }

  fragColor = vec4(clamp(mix(result, source, u_sourceMix), 0.0, 1.0), 1.0);
}`,uniformNames:[`u_mode`,`u_angle`,`u_radius`,`u_sensitivity`,`u_cutoff`,`u_sourceMix`,`u_positive`,`u_negative`,`u_background`],setUniforms:(e,n)=>{e.uniform1i(n.u_mode,Ev[String(t.mode)]??0),e.uniform1f(n.u_angle,Number(t.knifeAngle)*Math.PI/180),e.uniform1f(n.u_radius,Number(t.radius)),e.uniform1f(n.u_sensitivity,Number(t.sensitivity)),e.uniform1f(n.u_cutoff,Number(t.cutoff)),e.uniform1f(n.u_sourceMix,Number(t.sourceMix)),e.uniform3f(n.u_positive,t.positive[0],t.positive[1],t.positive[2]),e.uniform3f(n.u_negative,t.negative[0],t.negative[1],t.negative[2]),e.uniform3f(n.u_background,t.background[0],t.background[1],t.background[2])}});return i?(v(`Schlieren Optics`,`WebGL2`,`${t.mode} angle=${t.knifeAngle}`),i):e},optionTypes:wv,options:Tv,defaults:Tv,description:`Directional knife-edge and color schlieren views of source-derived refractive gradients`,requiresGL:!0});const ty={relief:{type:G,range:[1,80],step:.5,default:24,desc:`How strongly source luminance is read as surface height`},baseYield:{type:G,range:[.1,3],step:.05,default:1,desc:`Secondary-electron yield at normal incidence (δ₀)`},yieldCeiling:{type:G,range:[1,16],step:.5,default:4,desc:`Where the detector saturates, limiting the sec θ edge bloom`},detectorAzimuth:{type:G,range:[0,360],step:1,default:135,desc:`Where the Everhart-Thornley detector sits around the stage`},detectorElevation:{type:G,range:[5,85],step:1,default:30,desc:`Height of the detector above the specimen plane`},detectorMix:{type:G,range:[0,1],step:.01,default:.45,desc:`Directional detector shading versus pure yield contrast`},gain:{type:G,range:[0,3],step:.05,default:1,desc:`Video amplifier gain, applied last to everything the detector collected`},scanJitter:{type:G,range:[0,1],step:.01,default:.25,desc:`Line-to-line gain drift across the raster`},shotNoise:{type:G,range:[0,1],step:.01,default:.15,desc:`Shot noise from a finite count of collected electrons`},charging:{type:G,range:[0,1],step:.01,default:.3,desc:`Charge build-up streaking off the steepest slopes`},tint:{type:E,default:[255,255,255],desc:`Display stain on the monochrome electron signal; hue only, exposure stays with gain`}},ny={relief:ty.relief.default,baseYield:ty.baseYield.default,yieldCeiling:ty.yieldCeiling.default,detectorAzimuth:ty.detectorAzimuth.default,detectorElevation:ty.detectorElevation.default,detectorMix:ty.detectorMix.default,gain:ty.gain.default,scanJitter:ty.scanJitter.default,shotNoise:ty.shotNoise.default,charging:ty.charging.default,tint:ty.tint.default},ry=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_relief;
uniform float u_delta0;
uniform float u_ceiling;
uniform float u_detAz;
uniform float u_detEl;
uniform float u_detMix;
uniform float u_gain;
uniform float u_jitter;
uniform float u_shot;
uniform float u_charging;
uniform vec3  u_tint;
uniform float u_seed;

const float SEM_COS_EPSILON = ${.02.toFixed(4)};
const float SEM_MATERIAL_FLOOR = ${.06.toFixed(4)};

${cr}

float sem_hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float sem_hash11(float x) { return sem_hash12(vec2(x, x * 0.7331 + 11.7)); }

// Linear-light luminance of the source, used as the invented heightfield.
float sem_height(vec2 uv) {
  vec3 lin = oc_srgbToLinear(clamp(texture(u_source, clamp(uv, 0.0, 1.0)).rgb, 0.0, 1.0));
  return dot(lin, vec3(0.2126, 0.7152, 0.0722));
}

// N = normalize(-dh/dx, -dh/dy, 1/heightScale) from central differences.
//
// Axis convention: this filter's textures are uploaded with
// UNPACK_FLIP_Y_WEBGL=true and read back through the drawImage flip, so v_uv.y
// runs UPWARD in the displayed image (gl/index.ts's readClamped maps JS row 0 to
// v = 1). hU/hD below really are the pixels above/below, and detector azimuth
// therefore matches its nominal compass direction — verified in-browser: with a
// ramp whose normal faces the top of the frame, azimuth 90 renders brighter
// (185.8 mean luma) than azimuth 270 (165.7).
vec3 sem_normal(vec2 uv, vec2 texel) {
  float hL = sem_height(uv - vec2(texel.x, 0.0));
  float hR = sem_height(uv + vec2(texel.x, 0.0));
  float hD = sem_height(uv - vec2(0.0, texel.y));
  float hU = sem_height(uv + vec2(0.0, texel.y));
  float dhdx = (hR - hL) * 0.5;
  float dhdy = (hU - hD) * 0.5;
  return normalize(vec3(-dhdx, -dhdy, 1.0 / max(1e-3, u_relief)));
}

// Secant law: delta(theta) = delta0 / cos(theta), floored so a rim is finite.
float sem_yield(float cosTheta, float delta0) {
  return max(0.0, delta0) / max(clamp(cosTheta, 0.0, 1.0), SEM_COS_EPSILON);
}

// Soft-knee detector/amplifier saturation: ceiling*y/(ceiling+y).
float sem_saturate(float y, float ceiling) {
  float c = max(1e-3, ceiling);
  return (c * max(0.0, y)) / (c + max(0.0, y));
}

void main() {
  vec2 texel = 1.0 / max(u_res, vec2(1.0));
  vec4 src = texture(u_source, v_uv);

  vec3 n = sem_normal(v_uv, texel);
  float cosTheta = n.z;             // beam along +Z, so cos(theta) = dot(N, beam)
  float height = sem_height(v_uv);

  // delta0 is material dependent; source luminance stands in for composition.
  float delta0 = u_delta0 * (SEM_MATERIAL_FLOOR + (1.0 - SEM_MATERIAL_FLOOR) * height);
  float delta = sem_yield(cosTheta, delta0);
  // No 1/delta0 normalisation here: dividing by delta0 would make the "yield at
  // normal incidence" control DARKEN the image, since sat(k*x,C)/k falls with k.
  float signal = sem_saturate(delta, u_ceiling);

  // Everhart-Thornley directionality, normalised against a flat face so the
  // mix control changes look and not overall exposure.
  vec3 detDir = vec3(cos(u_detAz) * cos(u_detEl), sin(u_detAz) * cos(u_detEl), sin(u_detEl));
  float det = 0.25 + 0.75 * clamp(dot(n, detDir), 0.0, 1.0);
  float detFlat = 0.25 + 0.75 * clamp(sin(u_detEl), 0.0, 1.0);
  signal *= mix(1.0, det / max(1e-3, detFlat), u_detMix);

  vec2 px = floor(v_uv * u_res);

  // Localised charging: steep insulating slopes accumulate charge that bleeds
  // off along the scan direction, leaving a bright streak trailing the slope.
  if (u_charging > 0.0) {
    float streak = 0.0;
    for (int k = 1; k <= 6; k++) {
      float fk = float(k);
      float cz = sem_normal(v_uv - vec2(fk * texel.x, 0.0), texel).z;
      float steep = max(0.0, 1.0 - cz);
      streak += steep * steep * exp(-fk * 0.4);
    }
    signal += streak * u_charging * 0.9 * (0.6 + 0.8 * sem_hash11(px.y + u_seed));
  }

  // Raster line-to-line gain drift: the whole scan line rides up to +/-50%*
  // jitter high or low (+/-12.5% at the default), so it reads as horizontal
  // banding rather than per-pixel grain.
  signal *= 1.0 + (sem_hash11(px.y * 1.37 + u_seed * 3.1) - 0.5) * u_jitter;

  // Shot noise: relative noise falls as 1/sqrt(collected electrons).
  if (u_shot > 0.0) {
    float g = (sem_hash12(px + u_seed)
      + sem_hash12(px.yx * 1.31 + u_seed * 1.7)
      + sem_hash12(px * 0.77 + u_seed * 2.3) - 1.5) * 1.15;
    signal += g * u_shot * 0.35 * sqrt(max(signal, 0.0));
  }

  // Video amplifier is LAST in the chain: it amplifies everything the detector
  // collected, artifacts included, so gain 0 really is a black frame.
  signal *= u_gain;

  // Monochrome: an SEM counts electrons, not photons. Tint only stains the
  // display, so it is normalised by its BRIGHTEST channel, not by its
  // luminance. Luminance normalisation blew the image out at saturated hues —
  // pure blue has luma 0.0722, so dividing by it scales 13.85x and every pixel
  // above signal 0.072 clipped to a flat 0/0/255 silhouette. Peak-normalised,
  // the dominant channel carries the untouched tonal range and no channel can
  // ever exceed the signal, so a saturated stain is still a full micrograph.
  // Exposure stays with the gain control: white is an exact no-op, as is grey.
  vec3 tintLin = oc_srgbToLinear(clamp(u_tint, 0.0, 1.0));
  tintLin /= max(1e-4, max(tintLin.r, max(tintLin.g, tintLin.b)));
  vec3 lin = clamp(vec3(max(signal, 0.0)) * tintLin, 0.0, 1.0);
  fragColor = vec4(oc_linearToSrgb(lin), src.a);
}
`,iy=[`u_source`,`u_res`,`u_relief`,`u_delta0`,`u_ceiling`,`u_detAz`,`u_detEl`,`u_detMix`,`u_gain`,`u_jitter`,`u_shot`,`u_charging`,`u_tint`,`u_seed`];let ay=null;var oy=V({name:`Scanning Electron Micrograph`,func:(e,t=ny)=>{let n={...ny,...t},r=U(n.relief,ny.relief,1,80),i=U(n.baseYield,ny.baseYield,.1,3),a=U(n.yieldCeiling,ny.yieldCeiling,1,16),o=U(n.detectorAzimuth,ny.detectorAzimuth,0,360),s=U(n.detectorElevation,ny.detectorElevation,5,85),c=U(n.detectorMix,ny.detectorMix,0,1),l=U(n.gain,ny.gain,0,3),u=U(n.scanJitter,ny.scanJitter,0,1),d=U(n.shotNoise,ny.shotNoise,0,1),f=U(n.charging,ny.charging,0,1),p=de(n.tint,ny.tint),m=U(n._frameIndex,0,0,1e9,!0),h=e.width,g=e.height;if(!q())return he(h,g);let _=Y();if(!_)return he(h,g);let{gl:y,canvas:b}=_,x=(e=>ay||=H(e,ry,iy))(y),S=z(y);X(b,h,g);let C=L(y,`scanningElectronMicrograph:source`,h,g);A(y,C,e),K(y,null,h,g,x,()=>{y.activeTexture(y.TEXTURE0),y.bindTexture(y.TEXTURE_2D,C.tex),y.uniform1i(x.uniforms.u_source,0),y.uniform2f(x.uniforms.u_res,h,g),y.uniform1f(x.uniforms.u_relief,r),y.uniform1f(x.uniforms.u_delta0,i),y.uniform1f(x.uniforms.u_ceiling,a),y.uniform1f(x.uniforms.u_detAz,o*Math.PI/180),y.uniform1f(x.uniforms.u_detEl,s*Math.PI/180),y.uniform1f(x.uniforms.u_detMix,c),y.uniform1f(x.uniforms.u_gain,l),y.uniform1f(x.uniforms.u_jitter,u),y.uniform1f(x.uniforms.u_shot,d),y.uniform1f(x.uniforms.u_charging,f),y.uniform3f(x.uniforms.u_tint,p[0]/255,p[1]/255,p[2]/255),y.uniform1f(x.uniforms.u_seed,(m*7919+104729)%1e6*.001)},S);let w=B(b,h,g);return w?(v(`Scanning Electron Micrograph`,`WebGL2`,`relief=${r} delta0=${i} detector=${o}deg`),w):he(h,g)},optionTypes:ty,options:ny,defaults:ny,description:`Reads image luminance as invented topography — there is no real specimen — then runs SEM contrast over it: secant-law secondary-electron yield (δ₀ sec θ) for bright rims, off-axis Everhart-Thornley shading, scan-line drift, shot noise, and charging streaks, in monochrome`,requiresGL:!0});const sy=Math.PI*2,cy=Math.PI/180,ly=(e,t=0)=>Number.isFinite(e)?e:t,uy=e=>{let t=ly(e,0),n=t-sy*Math.floor(t/sy);return n>=sy&&(n-=sy),n<0?0:n},dy=[`NONE`,`SEA`,`RAIN`,`BOTH`],fy={NONE:0,SEA:1,RAIN:2,BOTH:3},py=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_sweep;
uniform float u_tau;
uniform float u_beam;
uniform float u_gain;
uniform float u_stc;
uniform float u_clutter;
uniform float u_clutterRange;
uniform int u_clutterMode;
uniform float u_clutterSeed;
uniform float u_rings;
uniform float u_spokes;
uniform float u_graticule;
uniform float u_scope;
uniform vec3 u_phosphor;
uniform vec3 u_background;

${cr}

const float RP_TWO_PI = 6.28318530717958648;
float rp_rangeAttenuation(float r, float minRange) {
  float rr = max(max(r, 0.0), max(minRange, 1e-6));
  float r2 = rr * rr;
  return 1.0 / max(r2 * r2, 1e-30);
}
float rp_stcGain(float r, float stc, float minRange) {
  float rr = max(max(r, 0.0), max(minRange, 1e-6));
  return pow(rr, 4.0 * clamp(stc, 0.0, 1.0));
}
float rp_persistence(float dPhi, float tau) {
  return exp(-max(dPhi, 0.0) / max(tau, 1e-4));
}
float rp_meanPersistence(float tau) {
  float t = max(tau, 1e-4);
  return t * (1.0 - exp(-RP_TWO_PI / t)) / RP_TWO_PI;
}
float rp_elapsed(float bearing, float sweep) {
  float d = sweep - bearing;
  float w = d - RP_TWO_PI * floor(d / RP_TWO_PI);
  // Keep the result strictly in [0, 2pi): for a tiny negative d the subtraction
  // rounds up to exactly 2pi.
  if (w >= RP_TWO_PI) w -= RP_TWO_PI;
  return max(w, 0.0);
}


const float RP_MIN_RANGE = ${.04.toFixed(6)};
const float RP_REF_RANGE = ${.25.toFixed(6)};
const float RP_PI = 3.14159265358979324;
// Radius, in pixels, over which angular resolution collapses onto the origin.
const float RP_ORIGIN_PX = 1.5;
// Inner/outer edges of the constant-width graticule line smoothstep, in pixels.
const float RP_LINE_INNER = 0.4;
const float RP_LINE_OUTER = 1.6;

// Deterministic value hash. No Math.random anywhere in the shader; the frame
// index only enters through u_clutterSeed, so the speckle boils reproducibly.
float rp_hash(vec3 p) {
  vec3 q = fract(p * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

void main() {
  // JS-y pixel coordinates (textures are uploaded with UNPACK_FLIP_Y=true).
  vec2 px = vec2(v_uv.x * u_res.x, (1.0 - v_uv.y) * u_res.y);
  vec2 centre = u_res * 0.5;
  float scopeR = max(min(u_res.x, u_res.y) * 0.5 * u_scope, 1.0);
  vec2 d = px - centre;
  float rPix = length(d);
  float r = rPix / scopeR;

  vec4 src = texture(u_source, v_uv);
  vec3 bg = oc_srgbToLinear(clamp(u_background / 255.0, 0.0, 1.0));
  vec3 phosphor = oc_srgbToLinear(clamp(u_phosphor / 255.0, 0.0, 1.0));

  // Circular scope: nothing exists outside the display radius.
  if (r > 1.0) {
    fragColor = vec4(oc_linearToSrgb(bg), src.a);
    return;
  }

  // Bearing: 0 = up (north), increasing clockwise, as on a real PPI.
  //
  // atan(y, x) is undefined at exactly vec2(0.0), and one fragment lands there
  // whenever both dimensions are odd — so the origin cell would take a
  // driver-dependent bearing (or NaN, giving a stuck black dot). Physically the
  // beam's angular resolution collapses at the origin: that cell subtends every
  // bearing at once. Fade the bearing-dependent terms into their all-bearing
  // mean across the innermost pixel or so, which is both well defined and
  // continuous with the neighbours.
  float bearing = rPix < 1e-6 ? 0.0 : atan(d.x, -d.y);
  if (bearing < 0.0) bearing += RP_TWO_PI;
  float dPhi = rp_elapsed(bearing, u_sweep);
  float originFade = smoothstep(0.0, RP_ORIGIN_PX, rPix);

  // Target reflectivity stand-in: LINEAR luminance of the source. Real radar
  // cross-section is not luminance; this is the honest substitution.
  float sigma = dot(oc_srgbToLinear(clamp(src.rgb, 0.0, 1.0)), vec3(0.2126, 0.7152, 0.0722));

  // Radar equation 1/R^4, relative to the calibration range, with STC ramping
  // the receiver gain back up as R^(4*stc).
  float atten = rp_rangeAttenuation(r, RP_MIN_RANGE) / rp_rangeAttenuation(RP_REF_RANGE, RP_MIN_RANGE);
  float stcRamp = rp_stcGain(r, u_stc, RP_MIN_RANGE) / rp_stcGain(RP_REF_RANGE, u_stc, RP_MIN_RANGE);
  float echo = sigma * u_gain * atten * stcRamp;

  // Clutter: surface (sea) backscatter is spiky and dies away fast with range;
  // volume (rain) backscatter is diffuse and spread over a greater depth.
  float clutter = 0.0;
  if (u_clutterMode > 0) {
    vec3 cell = vec3(floor(px / 1.0), u_clutterSeed);
    float n = rp_hash(cell);
    float sea = pow(n, 5.0) * exp(-r / max(u_clutterRange, 0.01));
    float rain = (0.35 + 0.65 * rp_hash(cell.yxz)) * exp(-r / max(u_clutterRange * 2.4, 0.01));
    if (u_clutterMode == 1) clutter = sea;
    else if (u_clutterMode == 2) clutter = rain * 0.5;
    else clutter = sea + rain * 0.4;
    clutter *= u_clutter;
  }

  // Logarithmic receiver: the radar equation spans far more dynamic range than
  // a phosphor, so real PPIs drive the CRT from a LOG amplifier.
  float video = log(1.0 + max(echo + clutter, 0.0) * 64.0) / log(65.0);

  // Phosphor persistence: B = B0 * exp(-dPhi / tau), plus the illuminated trace
  // itself (the beam is a finite-width pencil and shows receiver noise even
  // with no target under it).
  float painted = video * mix(rp_meanPersistence(u_tau), rp_persistence(dPhi, u_tau), originFade);
  float beam = mix(rp_meanPersistence(u_beam), rp_persistence(dPhi, u_beam), originFade);
  float trace = beam * (0.28 + 0.72 * video);
  float brightness = clamp(painted + trace, 0.0, 4.0);

  // Range rings and bearing spokes, drawn at constant pixel width.
  float graticule = 0.0;
  if (u_rings >= 1.0) {
    // N rings sit at r = k/(N+1) for k = 1..N, so all N are genuinely visible
    // INSIDE the scope: none degenerates onto the origin (k = 0) and none is
    // drawn coincident with the rim (k = N+1), which would be half-clipped by
    // the r > 1.0 early-out and double-drawn over the rim circle below.
    float spacing = u_rings + 1.0;
    float k = floor(r * spacing + 0.5);
    if (k >= 1.0 && k <= u_rings) {
      float dr = abs(r - k / spacing);
      graticule = max(graticule, 1.0 - smoothstep(RP_LINE_INNER, RP_LINE_OUTER, dr * scopeR));
    }
  }
  if (u_spokes >= 1.0) {
    float spokePhase = bearing * u_spokes / RP_TWO_PI;
    float da = abs(fract(spokePhase + 0.5) - 0.5) / u_spokes * RP_TWO_PI;
    // Spokes are width-tested by arc length (da * rPix) so they stay one pixel
    // wide at every range. That test degenerates as rPix -> 0: every bearing
    // passes it once rPix < RP_LINE_OUTER / (pi / spokes), filling a fixed
    // blob at the origin. Blank that convergence zone. Its size depends on the
    // line width and the spoke count, not on the image size, so this does not
    // scale into a visible speck at high resolution.
    float hubPx = RP_LINE_OUTER * u_spokes / RP_PI;
    float lit = 1.0 - smoothstep(RP_LINE_INNER, RP_LINE_OUTER, da * rPix);
    graticule = max(graticule, lit * smoothstep(hubPx * 1.15, hubPx * 1.7, rPix));
  }
  graticule = max(graticule, 1.0 - smoothstep(RP_LINE_INNER, 1.8, abs(1.0 - r) * scopeR));
  graticule *= u_graticule;

  vec3 lin = bg + phosphor * (brightness + graticule);
  fragColor = vec4(oc_linearToSrgb(lin), src.a);
}
`,my={gain:{type:G,range:[0,6],step:.05,default:1.6,desc:`Receiver gain applied to the range-corrected echo`},stc:{type:G,range:[0,1],step:.01,default:.55,desc:`Sensitivity time control: fraction of the 1/r⁴ range falloff ramped back out`},sweepSpeed:{type:G,rate:!0,range:[0,45],step:.5,default:6,desc:`Antenna rotation rate, in degrees of bearing per frame`},persistence:{type:G,range:[2,360],step:1,default:130,desc:`Phosphor persistence τ: sweep angle over which a painted echo falls to 1/e`},beamWidth:{type:G,range:[.2,30],step:.1,default:2.5,desc:`Angular width of the illuminated sweep trace`},clutterMode:{type:R,options:[{name:`None`,value:`NONE`},{name:`Sea (surface, spiky)`,value:`SEA`},{name:`Rain (volume, diffuse)`,value:`RAIN`},{name:`Sea and rain`,value:`BOTH`}],default:`SEA`,desc:`Kind of unwanted backscatter filling the short-range cells`},clutter:{type:G,range:[0,2],step:.01,default:.35,desc:`Amplitude of the clutter returns near the scope centre`},clutterRange:{type:G,range:[.02,1],step:.01,default:.26,desc:`Range over which clutter decays away from the centre`},clutterBoil:{type:I,default:!0,desc:`Reseed the clutter speckle each frame so it boils between sweeps`},rings:{type:G,range:[0,12],step:1,default:5,desc:`Number of range rings drawn on the scope face`},spokes:{type:G,range:[0,36],step:1,default:12,desc:`Number of radial bearing-graticule spokes`},graticule:{type:G,range:[0,1],step:.01,default:.22,desc:`Brightness of the range rings and bearing graticule`},scopeScale:{type:G,range:[.2,1.4],step:.01,default:.98,desc:`Display radius as a fraction of the shorter image side`},phosphor:{type:E,default:[86,255,138],desc:`Phosphor emission colour of the scope`},background:{type:E,default:[4,14,8],desc:`Unlit scope face colour, inside and outside the display circle`}},hy={gain:my.gain.default,stc:my.stc.default,sweepSpeed:my.sweepSpeed.default,persistence:my.persistence.default,beamWidth:my.beamWidth.default,clutterMode:my.clutterMode.default,clutter:my.clutter.default,clutterRange:my.clutterRange.default,clutterBoil:my.clutterBoil.default,rings:my.rings.default,spokes:my.spokes.default,graticule:my.graticule.default,scopeScale:my.scopeScale.default,phosphor:my.phosphor.default,background:my.background.default};let gy=null;var _y=V({name:`Radar PPI`,func:(e,t=hy)=>{let n=e.width,r=e.height;if(!q())return he(n,r);let i=U(t.gain,hy.gain,0,6),a=U(t.stc,hy.stc,0,1),o=U(t.sweepSpeed,hy.sweepSpeed,0,45),s=U(t.persistence,hy.persistence,2,360),c=U(t.beamWidth,hy.beamWidth,.2,30),l=pt(t.clutterMode,dy,hy.clutterMode),u=U(t.clutter,hy.clutter,0,2),d=U(t.clutterRange,hy.clutterRange,.02,1),f=ue(t.clutterBoil,hy.clutterBoil),p=U(t.rings,hy.rings,0,12,!0),m=U(t.spokes,hy.spokes,0,36,!0),h=U(t.graticule,hy.graticule,0,1),g=U(t.scopeScale,hy.scopeScale,.2,1.4),_=de(t.phosphor,hy.phosphor),y=de(t.background,hy.background),b=U(t._frameIndex,0,0,2**53-1,!0),x=((e,t)=>uy(ly(e,0)*ly(t,0)*cy))(b,o),S=Y();if(!S)return he(n,r);let{gl:C,canvas:w}=S,T=(e=>gy||=H(e,py,[`u_source`,`u_res`,`u_sweep`,`u_tau`,`u_beam`,`u_gain`,`u_stc`,`u_clutter`,`u_clutterRange`,`u_clutterMode`,`u_clutterSeed`,`u_rings`,`u_spokes`,`u_graticule`,`u_scope`,`u_phosphor`,`u_background`]))(C),E=z(C);X(w,n,r);let D=L(C,`radarPpi:source`,n,r);A(C,D,e),K(C,null,n,r,T,()=>{C.activeTexture(C.TEXTURE0),C.bindTexture(C.TEXTURE_2D,D.tex),C.uniform1i(T.uniforms.u_source,0),C.uniform2f(T.uniforms.u_res,n,r),C.uniform1f(T.uniforms.u_sweep,x),C.uniform1f(T.uniforms.u_tau,s*cy),C.uniform1f(T.uniforms.u_beam,c*cy),C.uniform1f(T.uniforms.u_gain,i),C.uniform1f(T.uniforms.u_stc,a),C.uniform1f(T.uniforms.u_clutter,u),C.uniform1f(T.uniforms.u_clutterRange,d),C.uniform1i(T.uniforms.u_clutterMode,fy[l]??1),C.uniform1f(T.uniforms.u_clutterSeed,f?b%512:0),C.uniform1f(T.uniforms.u_rings,p),C.uniform1f(T.uniforms.u_spokes,m),C.uniform1f(T.uniforms.u_graticule,h),C.uniform1f(T.uniforms.u_scope,g),C.uniform3f(T.uniforms.u_phosphor,_[0],_[1],_[2]),C.uniform3f(T.uniforms.u_background,y[0],y[1],y[2])},E);let O=B(w,n,r);return O?(v(`Radar PPI`,`WebGL2`,`bearing=${(x/cy).toFixed(1)}° tau=${s}°`),O):he(n,r)},optionTypes:my,options:hy,defaults:hy,description:`Rotating plan-position-indicator scope — 1/r⁴ radar-equation falloff with STC, exponential phosphor persistence behind the sweep, short-range sea and rain clutter, range rings and bearing graticule. There is no radar data: image luminance stands in for target reflectivity`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0});const vy={surface:{type:R,options:[{name:`Luminance relief`,value:`LUMINANCE`},{name:`Edge-cut glass`,value:`EDGES`},{name:`Frosted noise`,value:`FROSTED`}],default:`LUMINANCE`,desc:`Source used to derive the refracting surface normal`},refraction:{type:G,range:[0,48],step:.5,default:12,desc:`Pixel displacement caused by the glass surface`},relief:{type:G,range:[.1,8],step:.1,default:2.5,desc:`Strength of image-derived surface slopes`},roughness:{type:G,range:[0,1],step:.01,default:.18,desc:`Fine irregularity in the glass`},dispersion:{type:G,range:[0,1],step:.01,default:.28,desc:`Prismatic separation between red and blue rays`},highlight:{type:G,range:[0,1],step:.01,default:.22,desc:`Specular highlight on steep glass facets`}},yy={surface:vy.surface.default,refraction:vy.refraction.default,relief:vy.relief.default,roughness:vy.roughness.default,dispersion:vy.dispersion.default,highlight:vy.highlight.default};let by=null;const xy={LUMINANCE:0,EDGES:1,FROSTED:2};var Sy=V({name:`Refractive Glass`,func:(e,t=yy)=>{let n=e.width,r=e.height,i=Y();if(!i)return he(n,r);let{gl:a,canvas:o}=i,s=(e=>by||=H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_refraction;
uniform float u_relief;
uniform float u_roughness;
uniform float u_dispersion;
uniform float u_highlight;
uniform int u_surface;

float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float heightAt(vec2 uv) { return luma(texture(u_source, clamp(uv, vec2(0.0), vec2(1.0))).rgb); }
float hash12(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  vec2 texel = 1.0 / u_res;
  float left = heightAt(v_uv - vec2(texel.x, 0.0));
  float right = heightAt(v_uv + vec2(texel.x, 0.0));
  float down = heightAt(v_uv - vec2(0.0, texel.y));
  float up = heightAt(v_uv + vec2(0.0, texel.y));
  vec2 gradient = vec2(right - left, up - down);
  if (u_surface == 1) {
    float edge = length(gradient);
    gradient *= 1.0 + edge * 8.0;
  }
  vec2 pixel = floor(v_uv * u_res);
  vec2 noise = vec2(hash12(pixel * 0.73), hash12(pixel.yx * 1.17 + 9.2)) - 0.5;
  if (u_surface == 2) gradient = noise * 0.35 + gradient * 0.2;
  else gradient += noise * u_roughness * 0.12;

  vec2 normal = gradient * u_relief + noise * u_roughness * 0.2;
  vec2 offset = normal * u_refraction / u_res;
  vec2 uvR = clamp(v_uv + offset * (1.0 + u_dispersion), vec2(0.0), vec2(1.0));
  vec2 uvG = clamp(v_uv + offset, vec2(0.0), vec2(1.0));
  vec2 uvB = clamp(v_uv + offset * (1.0 - u_dispersion), vec2(0.0), vec2(1.0));
  vec3 refracted = vec3(texture(u_source, uvR).r, texture(u_source, uvG).g, texture(u_source, uvB).b);
  vec3 n = normalize(vec3(-normal * 3.0, 1.0));
  float specular = pow(max(0.0, dot(n, normalize(vec3(-0.35, 0.45, 1.0)))), 24.0) * u_highlight;
  fragColor = vec4(clamp(refracted + specular, 0.0, 1.0), texture(u_source, v_uv).a);
}
`,[`u_source`,`u_res`,`u_refraction`,`u_relief`,`u_roughness`,`u_dispersion`,`u_highlight`,`u_surface`]))(a),c=z(a);X(o,n,r);let l=L(a,`refractiveGlass:source`,n,r);A(a,l,e),K(a,null,n,r,s,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.tex),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR),a.uniform1i(s.uniforms.u_source,0),a.uniform2f(s.uniforms.u_res,n,r),a.uniform1f(s.uniforms.u_refraction,t.refraction),a.uniform1f(s.uniforms.u_relief,t.relief),a.uniform1f(s.uniforms.u_roughness,t.roughness),a.uniform1f(s.uniforms.u_dispersion,t.dispersion),a.uniform1f(s.uniforms.u_highlight,t.highlight),a.uniform1i(s.uniforms.u_surface,xy[t.surface]??0)},c);let u=B(o,n,r);return u?(v(`Refractive Glass`,`WebGL2`,`${t.surface} offset=${t.refraction}`),u):he(n,r)},optionTypes:vy,options:yy,defaults:yy,description:`Turn image luminance, edges, or procedural frost into a prismatic refracting glass surface`,requiresGL:!0});const Cy={threshold:{type:G,range:[0,1],step:.01,default:.45,desc:`Luminance cutoff defining the extruded silhouette; transparent parts are never solid`},depth:{type:G,range:[1,64],step:1,default:24,desc:`Extrusion depth in pixels`},angle:{type:G,range:[0,360],step:1,default:135,desc:`Direction of the traced side wall`},bevel:{type:G,range:[0,2],step:.05,default:.8,desc:`Rounded lighting around silhouette edges`},metallic:{type:G,range:[0,1],step:.05,default:.35,desc:`Sharpness and strength of metallic highlights`},sideColor:{type:E,default:[54,42,78],desc:`Extrusion side-wall material color`},background:{type:E,default:[10,11,18],desc:`Background behind the traced slab`},palette:{type:J,default:s,desc:`Optional output palette quantization`}},wy={threshold:Cy.threshold.default,depth:Cy.depth.default,angle:Cy.angle.default,bevel:Cy.bevel.default,metallic:Cy.metallic.default,sideColor:Cy.sideColor.default,background:Cy.background.default,palette:{...Cy.palette.default,options:{levels:256}}};var Ty=V({name:`Silhouette Extrusion`,func:(e,t=wy)=>{let n=e.width,r=e.height,i=h({source:e,width:n,height:r,key:`silhouetteExtrusion`,fragmentShader:`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_threshold;
uniform float u_depth;
uniform float u_angle;
uniform float u_bevel;
uniform float u_metallic;
uniform vec3 u_sideColor;
uniform vec3 u_background;

float maskAt(vec2 uv) {
  vec4 c = texture(u_source, clamp(uv, 0.0, 1.0));
  float lum = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
  return step(u_threshold, lum) * step(0.5, c.a);
}

void main() {
  float a = radians(u_angle);
  vec2 dir = vec2(cos(a), sin(a));
  vec2 px = 1.0 / max(u_res, vec2(1.0));
  float hit = -1.0;
  vec2 hitUv = v_uv;
  for (int i = 0; i < 64; i++) {
    if (float(i) > u_depth) break;
    vec2 uv = v_uv - dir * px * float(i);
    if (maskAt(uv) > 0.5) { hit = float(i) / u_depth; hitUv = uv; break; }
  }
  if (hit < 0.0) {
    fragColor = vec4(u_background / 255.0, 1.0);
    return;
  }

  float center = maskAt(hitUv);
  vec2 grad = vec2(
    maskAt(hitUv + vec2(px.x, 0.0)) - maskAt(hitUv - vec2(px.x, 0.0)),
    maskAt(hitUv + vec2(0.0, px.y)) - maskAt(hitUv - vec2(0.0, px.y))
  );
  vec3 normal = normalize(vec3(-grad * u_bevel, 1.0));
  vec3 light = normalize(vec3(-0.45, 0.55, 0.8));
  float diffuse = 0.3 + 0.8 * max(dot(normal, light), 0.0);
  float spec = pow(max(dot(reflect(-light, normal), vec3(0.0, 0.0, 1.0)), 0.0), mix(8.0, 64.0, u_metallic));
  vec4 source = texture(u_source, hitUv);
  vec3 face = source.rgb * diffuse + spec * u_metallic;
  vec3 side = (u_sideColor / 255.0) * mix(0.35, 0.95, 1.0 - hit);
  float front = step(hit, 0.001) * center;
  vec3 rgb = mix(side, face, front);
  fragColor = vec4(clamp(rgb, 0.0, 1.0), 1.0);
}`,uniformNames:[`u_threshold`,`u_depth`,`u_angle`,`u_bevel`,`u_metallic`,`u_sideColor`,`u_background`],setUniforms:(e,n)=>{e.uniform1f(n.u_threshold,t.threshold),e.uniform1f(n.u_depth,t.depth),e.uniform1f(n.u_angle,t.angle),e.uniform1f(n.u_bevel,t.bevel),e.uniform1f(n.u_metallic,t.metallic),e.uniform3f(n.u_sideColor,t.sideColor[0],t.sideColor[1],t.sideColor[2]),e.uniform3f(n.u_background,t.background[0],t.background[1],t.background[2])}});if(!i)return e;let a=Z(t.palette);return v(`Silhouette Extrusion`,`WebGL2`,`depth=${t.depth}${a?``:`+palettePass`}`),a?i:f(i,n,r,t.palette)??i},optionTypes:Cy,options:wy,defaults:wy,description:`Ray-trace a luminance or alpha silhouette into a bevelled 3D slab`,requiresGL:!0});const Ey={surface:y,depth:{type:G,range:[1,80],step:1,default:26,desc:`Height scale used to derive the reflecting normal`},reflectivity:{type:G,range:[0,1],step:.05,default:.65,desc:`Strength of traced reflections`},roughness:{type:G,range:[0,1],step:.05,default:.2,desc:`Desaturate and soften reflected detail`},distance:{type:G,range:[4,180],step:2,default:72,desc:`Maximum screen-space reflection ray distance`},steps:{type:G,range:[8,64],step:4,default:48,desc:`Heightfield intersection samples`},skyTop:{type:E,default:[82,134,210],desc:`Environment color for upward reflection misses`},skyBottom:{type:E,default:[238,184,132],desc:`Environment color for horizon reflection misses`},palette:{type:J,default:s,desc:`Optional output palette quantization`}},e2={surface:y.default,depth:Ey.depth.default,reflectivity:Ey.reflectivity.default,roughness:Ey.roughness.default,distance:Ey.distance.default,steps:Ey.steps.default,skyTop:Ey.skyTop.default,skyBottom:Ey.skyBottom.default,palette:{...Ey.palette.default,options:{levels:256}}};var t2=V({name:`Relief Reflections`,func:(e,t=e2)=>{let n=e.width,r=e.height,i=h({source:e,width:n,height:r,key:`reliefReflections`,fragmentShader:`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform sampler2D u_shape;
uniform float u_hasShape;
uniform float u_depth;
uniform float u_reflectivity;
uniform float u_roughness;
uniform float u_distance;
uniform float u_steps;
uniform vec3 u_skyTop;
uniform vec3 u_skyBottom;

float h(vec2 uv) { if (u_hasShape > 0.5) return texture(u_shape, clamp(uv, 0.0, 1.0)).r; return dot(texture(u_source, clamp(uv, 0.0, 1.0)).rgb, vec3(0.2126, 0.7152, 0.0722)); }

void main() {
  vec2 px = 1.0 / max(u_res, vec2(1.0));
  float hL = h(v_uv - vec2(px.x, 0.0));
  float hR = h(v_uv + vec2(px.x, 0.0));
  float hD = h(v_uv - vec2(0.0, px.y));
  float hU = h(v_uv + vec2(0.0, px.y));
  vec3 n = normalize(vec3((hL - hR) * u_depth, (hD - hU) * u_depth, 1.0));
  vec3 view = normalize(vec3((v_uv - 0.5) * 0.35, 1.0));
  vec3 reflected = reflect(-view, n);
  vec2 rayUv = v_uv;
  float rayHeight = h(v_uv) + 0.015;
  float layers = clamp(u_steps, 8.0, 64.0);
  vec2 delta = reflected.xy * u_distance / max(u_res, vec2(1.0)) / layers;
  float dz = reflected.z * u_distance / max(u_res.x, u_res.y) / layers;
  vec2 hitUv = vec2(-1.0);
  for (int i = 0; i < 64; i++) {
    if (float(i) >= layers) break;
    rayUv += delta;
    rayHeight += dz;
    if (rayUv.x < 0.0 || rayUv.x > 1.0 || rayUv.y < 0.0 || rayUv.y > 1.0) break;
    if (h(rayUv) > rayHeight) { hitUv = rayUv; break; }
  }

  vec4 source = texture(u_source, v_uv);
  vec3 sky = mix(u_skyBottom, u_skyTop, clamp(reflected.y * 0.5 + 0.5, 0.0, 1.0)) / 255.0;
  vec3 reflectedColor = hitUv.x >= 0.0 ? texture(u_source, hitUv).rgb : sky;
  reflectedColor = mix(reflectedColor, vec3(dot(reflectedColor, vec3(0.333))), u_roughness * 0.35);
  float fresnel = mix(0.4, 1.0, pow(1.0 - max(dot(n, view), 0.0), 3.0));
  vec3 rgb = mix(source.rgb, reflectedColor, u_reflectivity * fresnel);
  fragColor = vec4(clamp(rgb, 0.0, 1.0), source.a);
}`,shape:t.surface===xe.SHAPE,smooth:!0,uniformNames:[`u_depth`,`u_reflectivity`,`u_roughness`,`u_distance`,`u_steps`,`u_skyTop`,`u_skyBottom`],setUniforms:(e,n)=>{e.uniform1f(n.u_depth,t.depth),e.uniform1f(n.u_reflectivity,t.reflectivity),e.uniform1f(n.u_roughness,t.roughness),e.uniform1f(n.u_distance,t.distance),e.uniform1f(n.u_steps,t.steps),e.uniform3f(n.u_skyTop,t.skyTop[0],t.skyTop[1],t.skyTop[2]),e.uniform3f(n.u_skyBottom,t.skyBottom[0],t.skyBottom[1],t.skyBottom[2])}});if(!i)return e;let a=Z(t.palette);return v(`Relief Reflections`,`WebGL2`,`${t.steps} steps${a?``:`+palettePass`}`),a?i:f(i,n,r,t.palette)??i},optionTypes:Ey,options:e2,defaults:e2,description:`Trace screen-space reflections across a luminance-derived relief surface`,requiresGL:!0});const n2=`
uniform float u_melt;
uniform float u_time;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
`,r2=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform float u_threshold;
uniform float u_noiseScale;
${n2}
void main() {
  vec3 c = texture(u_source, v_uv).rgb;
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float wobble = (noise(v_uv * u_noiseScale + vec2(0.0, u_time)) - 0.5) * 0.22;
  float drip = sin((v_uv.x * u_noiseScale + noise(vec2(v_uv.x * 8.0, u_time))) * 3.14159) * u_melt * 0.08;
  float field = lum - u_threshold + wobble * u_melt + drip - v_uv.y * u_melt * 0.08;
  fragColor = vec4(vec3(step(0.0, field)), 1.0);
}`,i2=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_sdf;
uniform vec2 u_res;
uniform float u_inflate;
uniform float u_bevel;
uniform float u_metallic;
uniform vec3 u_background;
${n2}
${Ee}
// Pixels inside the silhouette, negative outside.
float depthAt(ivec2 p) { return u_inflate - signedDistanceAt(u_sdf, p, u_res); }

void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  float depth = depthAt(p);
  float inside = smoothstep(-0.75, 0.75, depth);
  vec3 background = u_background / 255.0;
  if (inside <= 0.001) { fragColor = vec4(background, 1.0); return; }

  // A quarter circle from the edge up to the flat top.
  vec2 slope = vec2(depthAt(p + ivec2(2, 0)) - depthAt(p - ivec2(2, 0)), depthAt(p + ivec2(0, 2)) - depthAt(p - ivec2(0, 2)));
  float tilt = 1.0 - clamp(depth / max(1.0, u_bevel * 12.0), 0.0, 1.0);
  vec3 normal = vec3(-slope / max(length(slope), 0.001) * tilt, sqrt(max(0.02, 1.0 - tilt * tilt)));
  normal = normalize(normal);
  vec3 light = normalize(vec3(-0.45, 0.65, 0.8));
  float diffuse = 0.28 + 0.85 * max(dot(normal, light), 0.0);
  float spec = pow(max(dot(reflect(-light, normal), vec3(0,0,1)), 0.0), mix(10.0, 72.0, u_metallic)) * u_metallic;
  vec2 above = v_uv + vec2(0.0, u_melt * noise(vec2(v_uv.x * 9.0, u_time)) * 0.04);
  vec3 material = texture(u_source, above).rgb;
  fragColor = vec4(mix(background, clamp(material * diffuse + spec, 0.0, 1.0), inside), 1.0);
}`;let a2=null;const o2={threshold:{type:G,range:[0,1],step:.01,default:.48,desc:`Luminance isosurface used as the melt boundary`},inflate:{type:G,range:[-24,24],step:1,default:5,desc:`Expand or erode the signed-distance silhouette`},melt:{type:G,range:[0,2],step:.05,default:.85,desc:`Downward distortion and boundary wobble`},noiseScale:{type:G,range:[1,40],step:1,default:12,desc:`Scale of the animated melt field`},bevel:{type:G,range:[.1,4],step:.1,default:1.4,desc:`Inflated edge curvature`},metallic:{type:G,range:[0,1],step:.05,default:.5,desc:`Liquid-chrome highlight response`},animateSpeed:{type:G,rate:!0,range:[0,3],step:.05,default:.55,desc:`Melt-field animation speed`},background:{type:E,default:[15,12,22],desc:`Color outside the melted silhouette`},palette:{type:J,default:s,desc:`Optional output palette quantization`}},s2={threshold:o2.threshold.default,inflate:o2.inflate.default,melt:o2.melt.default,noiseScale:o2.noiseScale.default,bevel:o2.bevel.default,metallic:o2.metallic.default,animateSpeed:o2.animateSpeed.default,background:o2.background.default,palette:{...o2.palette.default,options:{levels:256}}};var c2=V({name:`SDF Melt`,func:(e,t=s2)=>{let n=e.width,r=e.height,i=Y();if(!i)return e;let{gl:a,canvas:o}=i,{shape:s,render:c}=(e=>a2??={shape:H(e,r2,[`u_source`,`u_threshold`,`u_noiseScale`,`u_melt`,`u_time`]),render:H(e,i2,[`u_source`,`u_sdf`,`u_res`,`u_inflate`,`u_bevel`,`u_metallic`,`u_background`,`u_melt`,`u_time`])})(a),l=z(a),u=(t._frameIndex??0)*t.animateSpeed*.035;X(o,n,r);let d=L(a,`sdfMelt:source`,n,r);A(a,d,e),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR);let p=L(a,`sdfMelt:silhouette`,n,r);K(a,p,n,r,s,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,d.tex),a.uniform1i(s.uniforms.u_source,0),a.uniform1f(s.uniforms.u_threshold,t.threshold),a.uniform1f(s.uniforms.u_noiseScale,t.noiseScale),a.uniform1f(s.uniforms.u_melt,t.melt),a.uniform1f(s.uniforms.u_time,u)},l);let m=yn({gl:a,sourceTexture:p,width:n,height:r,threshold:.5,key:`sdfMelt`});if(!m)return e;K(a,null,n,r,c,()=>{let e=c.uniforms;a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,d.tex),a.uniform1i(e.u_source,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,m.tex),a.uniform1i(e.u_sdf,1),a.uniform2f(e.u_res,n,r),a.uniform1f(e.u_inflate,t.inflate),a.uniform1f(e.u_melt,t.melt),a.uniform1f(e.u_bevel,t.bevel),a.uniform1f(e.u_metallic,t.metallic),a.uniform1f(e.u_time,u),a.uniform3f(e.u_background,t.background[0],t.background[1],t.background[2])},l);let h=B(o,n,r);if(!h)return e;let g=Z(t.palette);return v(`SDF Melt`,`WebGL2`,`inflate=${t.inflate}${g?``:`+palettePass`}`),g?h:f(h,n,r,t.palette)??h},optionTypes:o2,options:s2,defaults:s2,description:`Inflate, erode, and melt a source-derived signed-distance silhouette`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0});const l2={aperture:{type:G,range:[0,.12],step:.005,default:.018,desc:`Lens aperture for stochastic depth of field`},focus:{type:G,range:[1.2,3],step:.05,default:2.15,desc:`Focus distance from the camera`},lightSize:{type:G,range:[0,1],step:.05,default:.45,desc:`Area-light size controlling soft-shadow spread`},bounces:{type:G,range:[1,2],step:1,default:2,desc:`Path depth: direct light only or one reflected bounce`},roughness:{type:G,range:[0,1],step:.05,default:.28,desc:`Spread of reflected secondary rays`},exposure:{type:G,range:[.25,3],step:.05,default:1.35,desc:`Tone-mapped scene exposure`},maxFrames:{type:G,range:[4,256],step:4,default:96,desc:`Progressive samples accumulated before switching to a rolling average`},roomColor:{type:E,default:[126,111,105],desc:`Material color of the diorama walls and floor`},palette:{type:J,default:s,desc:`Optional output palette quantization`}},u2={aperture:l2.aperture.default,focus:l2.focus.default,lightSize:l2.lightSize.default,bounces:l2.bounces.default,roughness:l2.roughness.default,exposure:l2.exposure.default,maxFrames:l2.maxFrames.default,roomColor:l2.roomColor.default,palette:{...l2.palette.default,options:{levels:256}}},d2=/* @__PURE__ */ new Map;let f2=null;var p2=V({history:{prevOutput:!0},name:`Path-Traced Diorama`,func:(e,t=u2)=>{let n=e.width,r=e.height,i=Y();if(!i)return e;let{gl:a,canvas:o}=i,s=(e=>f2||=H(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_history;
uniform vec2 u_res;
uniform float u_seed;
uniform float u_count;      // samples in the history, with this one
uniform int u_hasHistory;
uniform float u_aperture;
uniform float u_focus;
uniform float u_lightSize;
uniform float u_bounces;
uniform float u_roughness;
uniform float u_exposure;
uniform vec3 u_roomColor;

struct Hit { float t; vec3 p; vec3 n; vec2 uv; int material; };

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
vec2 rand2(vec2 seed) { return vec2(hash(seed), hash(seed + 37.19)); }

Hit noHit() { return Hit(1e9, vec3(0.0), vec3(0.0), vec2(0.0), -1); }

Hit traceScene(vec3 ro, vec3 rd) {
  Hit best = noHit();
  float t;
  vec3 p;

  if (abs(rd.z) > 0.0001) {
    t = -ro.z / rd.z;
    p = ro + rd * t;
    if (t > 0.001 && abs(p.x) < 0.92 && p.y > -0.58 && p.y < 0.58 && t < best.t) {
      best = Hit(t, p, vec3(0,0,1), vec2(p.x / 1.84 + 0.5, p.y / 1.16 + 0.5), 1);
    }
    t = (-0.18 - ro.z) / rd.z;
    p = ro + rd * t;
    if (t > 0.001 && abs(p.x) < 1.35 && p.y > -0.75 && p.y < 1.05 && t < best.t) {
      best = Hit(t, p, vec3(0,0,1), p.xy, 0);
    }
  }
  if (abs(rd.y) > 0.0001) {
    t = (-0.75 - ro.y) / rd.y;
    p = ro + rd * t;
    if (t > 0.001 && abs(p.x) < 1.35 && p.z > -0.2 && p.z < 2.2 && t < best.t) {
      best = Hit(t, p, vec3(0,1,0), p.xz, 0);
    }
    t = (1.05 - ro.y) / rd.y;
    p = ro + rd * t;
    if (t > 0.001 && abs(p.x) < 1.35 && p.z > -0.2 && p.z < 2.2 && t < best.t) {
      best = Hit(t, p, vec3(0,-1,0), p.xz, 0);
    }
  }
  if (abs(rd.x) > 0.0001) {
    t = (-1.35 - ro.x) / rd.x;
    p = ro + rd * t;
    if (t > 0.001 && p.y > -0.75 && p.y < 1.05 && p.z > -0.2 && p.z < 2.2 && t < best.t) {
      best = Hit(t, p, vec3(1,0,0), p.yz, 0);
    }
    t = (1.35 - ro.x) / rd.x;
    p = ro + rd * t;
    if (t > 0.001 && p.y > -0.75 && p.y < 1.05 && p.z > -0.2 && p.z < 2.2 && t < best.t) {
      best = Hit(t, p, vec3(-1,0,0), p.yz, 0);
    }
  }
  return best;
}

vec3 materialAt(Hit hit) {
  if (hit.material == 1) return texture(u_source, hit.uv).rgb;
  float checker = mod(floor(hit.p.x * 4.0) + floor(hit.p.z * 4.0), 2.0);
  return (u_roomColor / 255.0) * mix(0.78, 1.05, checker * step(abs(hit.n.y), 0.9));
}

void main() {
  vec2 seed = floor(v_uv * u_res) + vec2(u_seed * 17.0, u_seed * 43.0);
  vec2 jitter = rand2(seed) - 0.5;
  vec2 screen = ((v_uv * u_res + jitter) / u_res) * 2.0 - 1.0;
  screen.x *= u_res.x / max(u_res.y, 1.0);

  vec3 camera = vec3(0.0, 0.02, 2.15);
  vec3 target = vec3(0.0, 0.0, 0.0);
  vec3 forward = normalize(target - camera);
  vec3 right = normalize(cross(forward, vec3(0,1,0)));
  vec3 up = cross(right, forward);
  vec3 pinholeRay = normalize(forward + right * screen.x * 0.64 + up * screen.y * 0.64);
  float focusT = u_focus / max(0.01, dot(pinholeRay, forward));
  vec3 focusPoint = camera + pinholeRay * focusT;
  vec2 lens = (rand2(seed + 91.7) - 0.5) * u_aperture;
  vec3 ro = camera + right * lens.x + up * lens.y;
  vec3 rd = normalize(focusPoint - ro);

  Hit hit = traceScene(ro, rd);
  vec3 sampleColor = vec3(0.015, 0.02, 0.035);
  if (hit.material >= 0) {
    vec3 base = materialAt(hit);
    vec2 lightJitter = (rand2(seed + 203.1) - 0.5) * u_lightSize;
    vec3 lightPos = vec3(lightJitter.x, 0.92, 0.55 + lightJitter.y);
    vec3 toLight = lightPos - hit.p;
    float lightDistance = length(toLight);
    vec3 lightDir = toLight / max(lightDistance, 0.001);
    Hit blocker = traceScene(hit.p + hit.n * 0.003, lightDir);
    float visible = blocker.t < lightDistance ? 0.08 : 1.0;
    float direct = max(dot(hit.n, lightDir), 0.0) * visible;
    sampleColor = base * (0.12 + direct * 1.45);

    if (u_bounces > 1.5) {
      vec2 bounceJitter = rand2(seed + 401.3) - 0.5;
      vec3 reflected = normalize(reflect(rd, hit.n) + vec3(bounceJitter * u_roughness, 0.0));
      Hit bounce = traceScene(hit.p + hit.n * 0.004, reflected);
      if (bounce.material >= 0) sampleColor += materialAt(bounce) * max(dot(bounce.n, -reflected), 0.0) * 0.32;
    }
  }
  sampleColor = vec3(1.0) - exp(-sampleColor * u_exposure);

  vec3 history = texture(u_history, v_uv).rgb;
  float weight = u_hasHistory == 1 ? 1.0 / u_count : 1.0;
  // The history has 8 bits, so a small step would be rounded away and the average
  // would stop short of the true color. Rounding by chance keeps it right.
  float rounding = (hash(seed + 577.3) - 0.5) / 255.0;
  fragColor = vec4(mix(history, sampleColor, weight) + rounding, 1.0);
}`,[`u_source`,`u_history`,`u_res`,`u_seed`,`u_count`,`u_hasHistory`,`u_aperture`,`u_focus`,`u_lightSize`,`u_bounces`,`u_roughness`,`u_exposure`,`u_roomColor`]))(a),c=L(a,`pathTracedDiorama:source`,n,r),l=L(a,`pathTracedDiorama:history`,n,r);A(a,c,e),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR);let u=!!t._prevOutput&&t._prevOutput.length===n*r*4&&(t._frameIndex??0)>0,p=d(t),{aperture:m,focus:h,lightSize:g,bounces:_,roughness:y,exposure:b,roomColor:x}=t,S=[m,h,g,_,y,b,...x].join(),C=d2.get(p),w=u&&C?.scene===S?C.samples+1:1;d2.set(p,{scene:S,samples:w});let T=Math.min(w,t._hasVideoInput?6:t.maxFrames);u&&(a.bindTexture(a.TEXTURE_2D,l.tex),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!0),a.texSubImage2D(a.TEXTURE_2D,0,0,0,n,r,a.RGBA,a.UNSIGNED_BYTE,t._prevOutput)),X(o,n,r),K(a,null,n,r,s,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,c.tex),a.uniform1i(s.uniforms.u_source,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,u?l.tex:c.tex),a.uniform1i(s.uniforms.u_history,1),a.uniform2f(s.uniforms.u_res,n,r),a.uniform1f(s.uniforms.u_seed,(t._frameIndex??0)%509),a.uniform1f(s.uniforms.u_count,T),a.uniform1i(s.uniforms.u_hasHistory,+!!u),a.uniform1f(s.uniforms.u_aperture,t.aperture),a.uniform1f(s.uniforms.u_focus,t.focus),a.uniform1f(s.uniforms.u_lightSize,t.lightSize),a.uniform1f(s.uniforms.u_bounces,t.bounces),a.uniform1f(s.uniforms.u_roughness,t.roughness),a.uniform1f(s.uniforms.u_exposure,t.exposure),a.uniform3f(s.uniforms.u_roomColor,t.roomColor[0],t.roomColor[1],t.roomColor[2])},z(a));let E=B(o,n,r);if(!E)return e;let D=Z(t.palette);return v(`Path-Traced Diorama`,`WebGL2`,`sample=${T}${D?``:`+palettePass`}`),D?E:f(E,n,r,t.palette)??E},optionTypes:l2,options:u2,defaults:u2,description:`Progressively path-trace the source as a framed image inside a softly lit miniature room`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0});const m2={surface:y,thickness:{type:G,range:[.1,4],step:.1,default:1.5,desc:`Optical thickness inferred from dark source regions`},radius:{type:G,range:[1,80],step:1,default:24,desc:`Subsurface scattering distance in pixels`},translucency:{type:G,range:[0,1],step:.05,default:.72,desc:`Blend between source color and transmitted wax light`},lightAngle:{type:G,range:[0,360],step:1,default:35,desc:`Direction from which light enters the material`},backlight:{type:G,range:[0,3],step:.05,default:1.1,desc:`Warm transmitted glow through thin edges`},waxColor:{type:E,default:[255,176,142],desc:`Scattering tint for wax, skin, jade, or resin`},palette:{type:J,default:s,desc:`Optional output palette quantization`}},h2={surface:y.default,thickness:m2.thickness.default,radius:m2.radius.default,translucency:m2.translucency.default,lightAngle:m2.lightAngle.default,backlight:m2.backlight.default,waxColor:m2.waxColor.default,palette:{...m2.palette.default,options:{levels:256}}};var g2=V({name:`Subsurface Wax`,func:(e,t=h2)=>{let n=e.width,r=e.height,i=h({source:e,width:n,height:r,key:`subsurfaceWax`,fragmentShader:`#version 300 es
precision highp float;
in vec2 v_uv; out vec4 fragColor;
uniform sampler2D u_source; uniform vec2 u_res;
uniform sampler2D u_shape;
uniform float u_hasShape; uniform float u_thickness;
uniform float u_radius; uniform float u_translucency; uniform float u_lightAngle;
uniform float u_backlight; uniform vec3 u_waxColor;
float lum(vec3 c){return dot(c,vec3(0.2126,0.7152,0.0722));}
void main(){
  vec2 px=1.0/max(u_res,vec2(1.0));float a=radians(u_lightAngle);vec2 dir=vec2(cos(a),sin(a));
  vec4 src=texture(u_source,v_uv);float localThickness=(u_hasShape>0.5?texture(u_shape,v_uv).r:1.0-lum(src.rgb))*u_thickness+0.15;
  vec3 transmitted=vec3(0.0);float weight=0.0;
  for(int i=1;i<=32;i++){float t=float(i)/32.0;float w=exp(-t*t*4.0/localThickness);
    vec2 offset=dir*px*u_radius*t+vec2(-dir.y,dir.x)*px*sin(float(i)*2.399)*u_radius*t*0.22;
    transmitted+=texture(u_source,clamp(v_uv+offset,0.0,1.0)).rgb*w;weight+=w;}
  transmitted/=max(weight,0.001);
  float edge=length(vec2(lum(texture(u_source,v_uv+vec2(px.x,0)).rgb)-lum(texture(u_source,v_uv-vec2(px.x,0)).rgb),
                         lum(texture(u_source,v_uv+vec2(0,px.y)).rgb)-lum(texture(u_source,v_uv-vec2(0,px.y)).rgb)));
  float glow=(1.0-localThickness/(u_thickness+0.15))*u_backlight+edge*u_backlight*2.0;
  vec3 scatter=transmitted*(u_waxColor/255.0)*(0.8+glow);
  vec3 rgb=mix(src.rgb,scatter,u_translucency)+vec3(1.0,0.38,0.18)*glow*0.18;
  fragColor=vec4(clamp(rgb,0.0,1.0),src.a);
}`,shape:t.surface===xe.SHAPE,uniformNames:[`u_thickness`,`u_radius`,`u_translucency`,`u_lightAngle`,`u_backlight`,`u_waxColor`],setUniforms:(e,n)=>{e.uniform1f(n.u_thickness,t.thickness),e.uniform1f(n.u_radius,t.radius),e.uniform1f(n.u_translucency,t.translucency),e.uniform1f(n.u_lightAngle,t.lightAngle),e.uniform1f(n.u_backlight,t.backlight),e.uniform3f(n.u_waxColor,t.waxColor[0],t.waxColor[1],t.waxColor[2])}});if(!i)return e;let a=Z(t.palette);return v(`Subsurface Wax`,`WebGL2`,`radius=${t.radius}${a?``:`+palettePass`}`),a?i:f(i,n,r,t.palette)??i},optionTypes:m2,options:h2,defaults:h2,description:`Diffuse light beneath the source surface like wax, skin, jade, or stained resin`,requiresGL:!0});const _2={recursion:{type:G,range:[1,8],step:1,default:4,desc:`Number of repeating portal-scale states`},twist:{type:G,range:[-2,2],step:.05,default:.35,desc:`Rotation applied each time the hall repeats`},scale:{type:G,range:[.75,1.25],step:.01,default:.94,desc:`Non-Euclidean scale change between portal cells`},glow:{type:G,range:[0,4],step:.1,default:1.6,desc:`Portal-frame emission strength`},steps:{type:G,range:[24,96],step:8,default:72,desc:`Maximum corridor ray-march steps`},speed:{type:G,rate:!0,range:[0,3],step:.05,default:.55,desc:`Forward travel speed through the hall`},portalColor:{type:E,default:[112,82,255],desc:`Portal frame and recursive fog color`},palette:{type:J,default:s,desc:`Optional output palette quantization`}},v2={recursion:_2.recursion.default,twist:_2.twist.default,scale:_2.scale.default,glow:_2.glow.default,steps:_2.steps.default,speed:_2.speed.default,portalColor:_2.portalColor.default,palette:{..._2.palette.default,options:{levels:256}}};var y2=V({name:`Portal Hall`,func:(e,t=v2)=>{let n=t,r=e.width,i=e.height,a=h({source:e,width:r,height:i,key:`portalHall`,fragmentShader:`#version 300 es
precision highp float;
in vec2 v_uv;out vec4 fragColor;uniform sampler2D u_source;uniform vec2 u_res;
uniform float u_recursion;uniform float u_twist;uniform float u_scale;uniform float u_glow;uniform float u_steps;uniform float u_time;uniform vec3 u_portalColor;
float cellOf(float z){return floor((z+2.0)/4.0);}
float cellScale(float cell){return pow(u_scale,mod(abs(cell),max(1.0,u_recursion)));}
vec3 foldHall(vec3 p){float cell=cellOf(p.z);float a=cell*u_twist;float c=cos(a),s=sin(a);p.xy=mat2(c,-s,s,c)*p.xy*cellScale(cell);p.z=mod(p.z+2.0,4.0)-2.0;return p;}
float scene(vec3 p,out float portal){vec3 q=foldHall(p);float wall=min(1.25-abs(q.x),0.78-abs(q.y));
  float ring=abs(length(q.xy)-0.55);float plane=abs(q.z-1.82);float frame=max(ring-0.075,plane-0.045);portal=exp(-ring*22.0)*exp(-plane*35.0);
  return min(wall,frame)/max(1.0,cellScale(cellOf(p.z)));}
// The picture hangs upright on the side walls and lies on the floor and ceiling.
vec2 materialUv(vec3 p){vec3 q=foldHall(p);float along=p.z*0.64*u_res.y/u_res.x;
  vec2 uv=1.25-abs(q.x)<0.78-abs(q.y)?vec2(-sign(q.x)*along,q.y/1.56+0.5):vec2(q.x/2.5+0.5,p.z*0.3);return abs(mod(uv+1.0,2.0)-1.0);}
void main(){vec2 screen=v_uv*2.0-1.0;screen.x*=u_res.x/max(u_res.y,1.0);vec3 ro=vec3(0.0,0.0,u_time);
  vec3 rd=normalize(vec3(screen*0.72,1.0));float travel=0.0;float portal=0.0;float portalAccum=0.0;vec3 p=ro;bool hit=false;bool offset=false;float count=clamp(u_steps,24.0,96.0);
  for(int i=0;i<96;i++){if(float(i)>=count)break;p=ro+rd*travel;float marker;float d=scene(p,marker);portalAccum+=marker*0.025;if(d<0.002){portal=marker;offset=d<-0.02;hit=true;break;}
    // The next cell is turned and scaled, so its walls only count from its start on.
    float border=(cellOf(p.z)*4.0+2.0-p.z)/rd.z+0.001;travel+=min(max(0.004,d*0.8),border);if(travel>18.0)break;}
  if(!hit){fragColor=vec4((u_portalColor/255.0)*portalAccum,1.0);return;}vec3 material=texture(u_source,materialUv(p)).rgb;
  float e=0.003,m;vec3 n=vec3(0.0,0.0,-1.0);if(!offset)n=normalize(vec3(scene(p+vec3(e,0,0),m)-scene(p-vec3(e,0,0),m),scene(p+vec3(0,e,0),m)-scene(p-vec3(0,e,0),m),scene(p+vec3(0,0,e),m)-scene(p-vec3(0,0,e),m))+1e-6);
  vec3 light=normalize(vec3(-0.4,0.6,-0.8));float diffuse=0.3+0.75*max(dot(n,light),0.0);float fog=exp(-travel*0.055);
  vec3 rgb=material*diffuse*fog+(u_portalColor/255.0)*(portal*u_glow+portalAccum);fragColor=vec4(clamp(rgb,0.0,1.0),1.0);}`,smooth:!0,uniformNames:[`u_recursion`,`u_twist`,`u_scale`,`u_glow`,`u_steps`,`u_time`,`u_portalColor`],setUniforms:(e,r)=>{e.uniform1f(r.u_recursion,t.recursion),e.uniform1f(r.u_twist,t.twist),e.uniform1f(r.u_scale,t.scale),e.uniform1f(r.u_glow,t.glow),e.uniform1f(r.u_steps,t.steps),e.uniform1f(r.u_time,(n._frameIndex??0)*t.speed*.035),e.uniform3f(r.u_portalColor,t.portalColor[0],t.portalColor[1],t.portalColor[2])}});if(!a)return e;let o=Z(t.palette);return v(`Portal Hall`,`WebGL2`,`recursion=${t.recursion}${o?``:`+palettePass`}`),o?a:f(a,r,i,t.palette)??a},optionTypes:_2,options:v2,defaults:v2,description:`Travel through a source-textured corridor of twisting, scale-changing portals`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0});const b2={grid:{type:G,range:[6,24],step:1,default:12,desc:`Maze width and height in cells`},seed:{type:G,range:[0,999],step:1,default:37,desc:`Deterministic binary-tree maze layout seed`},journey:{type:G,range:[0,1],step:.005,default:0,desc:`Manual position along the guaranteed route to the exit`},speed:{type:G,rate:!0,range:[0,3],step:.05,default:.45,desc:`Automatic movement along the solution route`},wallHeight:{type:G,range:[.5,2],step:.05,default:1.05,desc:`Height of the source-textured maze walls`},fog:{type:G,range:[0,.4],step:.01,default:.08,desc:`Distance fog inside the maze`},steps:{type:G,range:[24,96],step:8,default:72,desc:`How many cells a ray may cross before it is lost in the dark`},torchColor:{type:E,default:[255,178,96],desc:`Explorer torch and exit-beacon color`},palette:{type:J,default:s,desc:`Optional output palette quantization`}},x2={grid:b2.grid.default,seed:b2.seed.default,journey:b2.journey.default,speed:b2.speed.default,wallHeight:b2.wallHeight.default,fog:b2.fog.default,steps:b2.steps.default,torchColor:b2.torchColor.default,palette:{...b2.palette.default,options:{levels:256}}};var S2=V({name:`Raymarched Maze`,func:(e,t=x2)=>{let n=t,r=e.width,i=e.height,a=h({source:e,width:r,height:i,key:`raymarchedMaze`,fragmentShader:`#version 300 es
precision highp float;
in vec2 v_uv;out vec4 fragColor;uniform sampler2D u_source;uniform vec2 u_res;uniform float u_grid;uniform float u_seed;uniform float u_journey;
uniform float u_speed;uniform float u_wallHeight;uniform float u_fog;uniform float u_steps;uniform float u_time;uniform vec3 u_torchColor;
float hash(vec2 p){return fract(sin(dot(p+u_seed,vec2(127.1,311.7)))*43758.5453);}bool openEast(vec2 c){if(c.y>=u_grid-1.0)return true;if(c.x>=u_grid-1.0)return false;return hash(c)<0.5;}
bool openNorth(vec2 c){return !openEast(c);}// The position on the route. The heading turns over the last and first part of a
// step between two cells instead of at once.
vec2 routePosition(float progress,out vec2 heading){vec2 c=vec2(0.0);float total=max(1.0,2.0*u_grid-2.0);float target=clamp(progress,0.0,0.9999)*total;heading=vec2(1,0);vec2 before=vec2(0.0);
  for(int i=0;i<48;i++){if(float(i)>=total)break;vec2 next=openEast(c)?vec2(1,0):vec2(0,1);if(float(i)<=target&&target<float(i)+1.0){float f=fract(target);vec2 cell=c+next;vec2 after=openEast(cell)?vec2(1,0):vec2(0,1);if(float(i)+1.0>=total)after=next;if(i==0)before=next;
    heading=normalize(next+(before-next)*0.5*(1.0-smoothstep(0.0,0.35,f))+(after-next)*0.5*smoothstep(0.65,1.0,f));return c+vec2(0.5)+next*f;}before=next;c+=next;}return c+vec2(0.5);}
void main(){float travelProgress=fract(u_journey+u_time*u_speed*0.003);vec2 heading;vec2 pos=routePosition(travelProgress,heading);vec3 ro=vec3(pos.x,0.42,pos.y);
  vec2 screen=v_uv*2.0-1.0;screen.x*=u_res.x/max(u_res.y,1.0);vec3 forward=vec3(heading.x,0,heading.y);vec3 right=vec3(-heading.y,0,heading.x);vec3 rd=normalize(forward+right*screen.x*0.72+vec3(0,screen.y*0.62,0));
  rd+=vec3(lessThan(abs(rd),vec3(1e-5)))*1e-5;
  // From cell to cell, so that the walls are met exactly.
  float slab=(rd.y>0.0?u_wallHeight-ro.y:-ro.y)/rd.y;float travel=slab;vec3 n=vec3(0,-sign(rd.y),0);vec2 c=floor(ro.xz);vec2 ahead=step(0.0,rd.xz);float count=clamp(u_steps,24.0,96.0);
  for(int i=0;i<96;i++){if(float(i)>=count)break;vec2 border=(c+ahead-ro.xz)/rd.xz;float t=min(border.x,border.y);if(t>=slab)break;bool open;
    if(border.x<border.y){open=ahead.x>0.5?c.x<u_grid-1.0&&openEast(c):c.x>0.0&&openEast(c-vec2(1,0));if(!open){travel=t;n=vec3(-sign(rd.x),0,0);break;}c.x+=sign(rd.x);}
    else{open=ahead.y>0.5?c.y<u_grid-1.0&&openNorth(c):c.y>0.0&&openNorth(c-vec2(0,1));if(!open){travel=t;n=vec3(0,0,-sign(rd.z));break;}c.y+=sign(rd.z);}}
  vec3 p=ro+rd*travel;vec3 exitPos=vec3(u_grid-0.35,0.5,u_grid-0.35);float beacon=0.025/max(0.015,length(cross(exitPos-ro,rd))/max(length(exitPos-ro),0.01));
  // The picture upright on each wall, as high as the wall; mirrored where it repeats.
  float wide=u_wallHeight*u_res.x/u_res.y;vec2 wallUv=n.y!=0.0?p.xz*0.5:vec2((n.x!=0.0?-n.x*p.z:n.z*p.x)/wide,p.y/u_wallHeight);vec3 material=texture(u_source,abs(mod(wallUv+1.0,2.0)-1.0)).rgb;
  vec3 lightDir=normalize(ro-p);float diffuse=0.16+0.9*max(dot(n,lightDir),0.0);float attenuation=1.0/(1.0+travel*travel*0.12);float fogMix=1.0-exp(-travel*u_fog);
  vec3 rgb=material*diffuse*attenuation+(u_torchColor/255.0)*(0.08+beacon);rgb=mix(rgb,vec3(0.015,0.02,0.035),fogMix);fragColor=vec4(clamp(rgb,0.0,1.0),1.0);}`,smooth:!0,uniformNames:[`u_grid`,`u_seed`,`u_journey`,`u_speed`,`u_wallHeight`,`u_fog`,`u_steps`,`u_time`,`u_torchColor`],setUniforms:(e,r)=>{e.uniform1f(r.u_grid,t.grid),e.uniform1f(r.u_seed,t.seed),e.uniform1f(r.u_journey,t.journey),e.uniform1f(r.u_speed,t.speed),e.uniform1f(r.u_wallHeight,t.wallHeight),e.uniform1f(r.u_fog,t.fog),e.uniform1f(r.u_steps,t.steps),e.uniform1f(r.u_time,n._frameIndex??0),e.uniform3f(r.u_torchColor,t.torchColor[0],t.torchColor[1],t.torchColor[2])}});if(!a)return e;let o=Z(t.palette);return v(`Raymarched Maze`,`WebGL2`,`${t.grid}x${t.grid}${o?``:`+palettePass`}`),o?a:f(a,r,i,t.palette)??a},optionTypes:b2,options:x2,defaults:x2,description:`Navigate a connected procedural maze with source-textured walls and an exit beacon`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0});const C2=vt({name:`Sequins`,description:`Cover the picture in overlapping sequins that catch the light`,shader:`
vec3 shade(vec2 p) {
  float h = u_size * 0.5;
  float top = floor(p.y / h) + 2.0;
  vec2 center = vec2(0.0), id = vec2(0.0);
  // The rows above lie over the rows below.
  for (int k = 0; k < 4; k++) {
    float row = top - 3.0 + float(k);
    float shift = mod(row, 2.0) * 0.5;
    float column = floor(p.x / u_size - shift);
    center = vec2(column + 0.5 + shift, row) * vec2(u_size, h);
    id = vec2(column, row);
    if (length(p - center) < u_size * 0.56) break;
  }
  vec2 q = (p - center) / (u_size * 0.56);
  vec3 c = area(center, u_size * 0.8);
  if (u_twoSided > 0.5) c = (lum(c) > 0.45 ? u_front : u_back) * (0.55 + 0.6 * lum(c));
  float r = length(q);
  float lean = hash(id) * 6.283 + u_time;
  float glint = pow(max(0.0, cos(dot(q, vec2(cos(lean), sin(lean))) * 2.2 + sin(lean) * 1.6)), 10.0);
  c *= 0.62 + 0.3 * hash(id + 4.0) - 0.35 * smoothstep(0.75, 1.0, r) + 0.2 * -q.y;
  c = mix(c, c * 1.5 + 0.35, glint * u_shine);
  float hole = length(q + vec2(0.0, 0.62)) - 0.11;
  return c * mix(0.25, 1.0, smoothstep(0.0, 0.06, hole));
}`,animated:!0,optionTypes:{size:{type:G,range:[8,48],step:1,default:18,desc:`Width of a sequin in pixels`},twoSided:{type:I,default:!1,label:`Two-sided`,desc:`Flip the sequins to a second color where the picture is dark`},front:{type:E,default:[235,60,120],desc:`Color where the picture is light`},back:{type:E,default:[40,190,200],desc:`Color where the picture is dark`},shine:{type:G,range:[0,1.5],step:.05,default:.8,desc:`Strength of the reflections`},speed:{type:G,rate:!0,range:[0,3],step:.1,default:.6,desc:`How fast the light moves`}}}),{optionTypes:w2,defaults:T2}=C2;var E2=V(C2);const e4=vt({name:`Pin Art`,description:`Press the picture into a toy of metal pins`,shader:`
vec3 shade(vec2 p) {
  vec2 grid = vec2(u_size, u_size * 0.866);
  vec2 base = floor(p / grid);
  vec2 lift = vec2(-0.5, -0.8) * u_depth * u_size;
  float best = -1.0, shadow = 0.0;
  vec3 c = vec3(0.05, 0.055, 0.065);
  vec3 found = c;
  for (int y = -2; y <= 5; y++) for (int x = -2; x <= 4; x++) {
    vec2 cell = base + vec2(x, y);
    vec2 foot = (cell + vec2(0.5 + mod(cell.y, 2.0) * 0.5, 0.5)) * grid;
    // Neither the head nor the shaft can reach this far, whatever the height.
    vec2 along = p - foot;
    float near = clamp(dot(along, lift) / max(dot(lift, lift), 0.001), 0.0, 1.0);
    if (length(along - lift * near) > u_size * 0.48) continue;
    vec3 seen = area(foot, u_size);
    float height = smoothstep(0.08, 0.8, lum(seen));
    if (u_invert > 0.5) height = 1.0 - height;
    vec2 q = (p - foot - lift * height) / (u_size * 0.47);
    float r = length(q);
    if (r < 1.0 && height >= best) {
      best = height;
      vec3 n = normalize(vec3(q, 1.1 * sqrt(max(1.0 - r * r, 0.0)) + 0.15));
      float light = max(dot(n, normalize(vec3(-0.5, -0.7, 0.7))), 0.0);
      found = mix(u_metal, seen, u_tint) * (0.1 + 0.9 * height * height) * (0.35 + 0.8 * light) + pow(light, 24.0) * 0.6 * height;
    }
    // The shaft below the head.
    float t = clamp(dot(along, lift) / max(dot(lift, lift), 0.001), 0.0, height);
    if (length(along - lift * t) < u_size * 0.12 && best < 0.0) c = u_metal * 0.35 * (0.4 + t);
  }
  return best < 0.0 ? c : found;
}`,optionTypes:{size:{type:G,range:[5,32],step:1,default:10,desc:`Space between pins in pixels`},depth:{type:G,range:[0,3],step:.05,default:.9,desc:`How far light parts push the pins out`},invert:{type:I,default:!1,desc:`Push out the dark parts instead`},metal:{type:E,default:[205,212,222],desc:`Color of the pins`},tint:{type:G,range:[0,1],step:.05,default:0,desc:`How much of the picture's color the pins take`}}}),{optionTypes:t4,defaults:n4}=e4;var r4=V(e4);const i4=vt({name:`Perforated Metal`,description:`Show the picture as light through holes in a metal sheet`,shader:`
vec3 shade(vec2 p) {
  vec2 grid = vec2(u_size, u_size * 0.866);
  float best = 1e5;
  vec3 seen = vec3(0.0);
  vec2 away = vec2(0.0);
  vec2 base = floor(p / grid);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 cell = base + vec2(x, y);
    vec2 center = (cell + vec2(0.5 + mod(cell.y, 2.0) * 0.5, 0.5)) * grid;
    vec3 c = area(center, u_size);
    float radius = u_size * 0.47 * sqrt(lum(c));
    vec2 q = p - center;
    float d = length(q);
    if (u_shape > 1.5) d = length(vec2(q.x * 1.7, max(abs(q.y) - radius * 0.35, 0.0)));
    else if (u_shape > 0.5) { vec2 a = abs(q); d = max(a.x, a.x * 0.5 + a.y * 0.866); }
    d -= radius;
    if (d < best) { best = d; seen = c; away = q; }
  }
  float hole = inside(best);
  vec3 lamp = u_useColor > 0.5 ? seen / max(max(seen.r, max(seen.g, seen.b)), 0.15) : u_light;
  float brushed = 0.85 + 0.3 * noise(vec2(p.x * 0.05, p.y * 1.7));
  vec3 sheet = u_metal * brushed * (1.1 - 0.4 * p.y / u_res.y);
  float rim = 1.0 - smoothstep(0.0, 2.0, abs(best - 1.0));
  sheet *= 1.0 + rim * 0.7 * dot(normalize(away + 0.001), vec2(0.6, 0.8));
  sheet += lamp * u_glow * exp(-max(best, 0.0) / (u_size * 0.14)) * lum(seen);
  return mix(sheet, lamp * (0.55 + 0.55 * lum(seen)), hole);
}`,optionTypes:{size:{type:G,range:[5,40],step:1,default:12,desc:`Space between holes in pixels`},shape:{type:R,default:`ROUND`,desc:`Shape of the holes`,options:[{name:`Round`,value:`ROUND`},{name:`Hexagon`,value:`HEXAGON`},{name:`Slot`,value:`SLOT`,desc:`Tall rounded slots`}]},metal:{type:E,default:[92,96,104],desc:`Color of the sheet`},useColor:{type:I,default:!0,label:`Picture colors`,desc:`Light the holes with the colors of the picture`},light:{type:E,default:[255,226,170],desc:`Color of the light when it does not take the picture's`},glow:{type:G,range:[0,1],step:.05,default:.45,desc:`Light spilling onto the metal`}}}),{optionTypes:a4,defaults:o4}=i4;var s4=V(i4);const c4=vt({name:`Spiral Line`,description:`Draw the picture as one spiral line that swells in the dark`,shader:`
vec3 shade(vec2 p) {
  vec2 q = p - vec2(u_centerX, u_centerY) * u_res;
  float r = length(q), a = atan(q.y, q.x) / (2.0 * PI);
  float dark = 1.0 - lum(area(p, u_spacing * 0.8));
  float shake = sin(a * PI * 2.0 * floor(r / u_spacing + 1.0) * 5.0) * u_wobble * dark * u_spacing * 0.35;
  float d = abs(fract((r + shake) / u_spacing - a) - 0.5) * u_spacing;
  float width = 0.25 + dark * dark * u_spacing * 0.48 * u_weight * (1.0 - 0.6 * u_wobble);
  return mix(u_paper, u_ink, inside(d - width));
}`,optionTypes:{spacing:{type:G,range:[3,24],step:.5,default:7,desc:`Space between turns in pixels`},weight:{type:G,range:[.2,1.5],step:.05,default:1,desc:`Thickness in the dark parts`},wobble:{type:G,range:[0,1],step:.05,default:0,desc:`Shake the line by hand instead of thickening it evenly`},centerX:{type:G,range:[0,1],step:.01,default:.5,label:`Center X`,desc:`Center of the spiral, from left to right`},centerY:{type:G,range:[0,1],step:.01,default:.5,label:`Center Y`,desc:`Center of the spiral, from top to bottom`},ink:{type:E,default:[20,20,24],desc:`Color of the line`},paper:{type:E,default:[248,246,240],desc:`Color of the paper`}}}),{optionTypes:l4,defaults:u4}=c4;var d4=V(c4);const f4=vt({name:`Seven-Segment`,description:`Show the picture on rows of seven-segment number displays`,shader:`
float bar(vec2 q, vec2 a, vec2 b) {
  vec2 pa = q - a, ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0));
}
vec3 shade(vec2 p) {
  vec2 box = vec2(u_size, u_size * 1.65);
  float row = floor(p.y / box.y);
  float x = p.x + (p.y - (row + 0.5) * box.y) * u_slant;
  vec2 cell = vec2(floor(x / box.x), row);
  vec2 q = (vec2(x, p.y) / box - cell - 0.5) * vec2(1.0, 1.65);
  vec3 c = area((cell + 0.5) * box, box.y);
  // Segments a to g, in digits from few to many: none, 1, 7, 4, 2, 5, 0, 6, 8.
  int digits[9] = int[9](0, 6, 7, 102, 91, 109, 63, 125, 127);
  float light = smoothstep(0.03, 0.8, lum(c));
  int on = digits[int(clamp(sqrt(light) * 9.0, 0.0, 8.0))];
  float w = 0.28, h = 0.58, lit = 0.0, off = 0.0, glow = 0.0;
  vec2 k[6] = vec2[6](vec2(-w, -h), vec2(w, -h), vec2(w, 0.0), vec2(w, h), vec2(-w, h), vec2(-w, 0.0));
  for (int i = 0; i < 7; i++) {
    vec2 a = i == 6 ? k[5] : k[i], b = i == 6 ? k[2] : k[(i + 1) % 6];
    vec2 inset = normalize(b - a) * 0.085;
    float d = bar(q, a + inset, b - inset) - 0.062;
    float body = inside(d * u_size);
    if (((on >> i) & 1) == 1) { lit = max(lit, body); glow += exp(-max(d, 0.0) * 13.0); }
    else off = max(off, body);
  }
  vec3 lamp = u_useColor > 0.5 ? c / max(max(c.r, max(c.g, c.b)), 0.1) : u_lit;
  lamp *= 0.3 + 0.8 * light;
  vec3 back = vec3(0.028, 0.026, 0.03) + lamp * off * u_unlit;
  return mix(back + lamp * glow * 0.22 * u_glow, lamp * 1.05 + 0.08, lit);
}`,optionTypes:{size:{type:G,range:[5,40],step:1,default:9,desc:`Width of a digit in pixels`},useColor:{type:I,default:!1,label:`Picture colors`,desc:`Light the digits with the colors of the picture`},lit:{type:E,default:[255,56,36],desc:`Color of a lit segment`},unlit:{type:G,range:[0,.4],step:.01,default:.08,desc:`How visible the unlit segments are`},glow:{type:G,range:[0,1],step:.05,default:.4,desc:`Glow around lit segments`},slant:{type:G,range:[0,.4],step:.01,default:.12,desc:`Lean of the digits`}}}),{optionTypes:p4,defaults:m4}=f4;var h4=V(f4);const g4=vt({name:`Raked Sand`,description:`Rake the picture into the sand of a zen garden`,shader:`
float shape(vec2 p) {
  float sum = 0.0;
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 2.399963, r = sqrt((float(i) + 0.5) / 12.0) * u_smooth * 1.6;
    sum += lum(area(p + vec2(cos(a), sin(a)) * r, u_smooth));
  }
  return sum / 12.0;
}
float ground(vec2 p) {
  vec2 across = vec2(-sin(radians(u_angle)), cos(radians(u_angle)));
  float at = dot(p, across) / u_spacing + shape(p) * u_bend;
  return pow(abs(sin(at * PI)), 0.7);
}
vec3 shade(vec2 p) {
  float h = ground(p);
  vec2 slope = vec2(ground(p + vec2(1, 0)) - h, ground(p + vec2(0, 1)) - h) * u_depth * u_spacing * 0.35;
  vec3 n = normalize(vec3(-slope, 1.0));
  float light = dot(n, normalize(vec3(-0.55, -0.65, 0.75)));
  float grain = (hash(floor(p)) - 0.5) * 0.12 + (noise(p * 0.5) - 0.5) * 0.06;
  vec3 c = u_sand * (0.32 + 0.9 * light + grain);
  return c * mix(1.0, 0.45 + 0.8 * shape(p), u_tone);
}`,optionTypes:{spacing:{type:G,range:[4,30],step:1,default:10,desc:`Space between grooves in pixels`},bend:{type:G,range:[0,12],step:.1,default:4,desc:`How far shapes push the grooves aside`},depth:{type:G,range:[0,2],step:.05,default:1,desc:`Depth of the grooves`},smooth:{type:G,range:[1,30],step:1,default:10,label:`Smoothness`,desc:`How simple the shapes are`},angle:{type:G,range:[0,180],step:1,default:0,desc:`Direction of the rake`},tone:{type:G,range:[0,1],step:.05,default:.35,desc:`How much of the light and dark of the picture stays`},sand:{type:E,default:[222,208,180],desc:`Color of the sand`}}}),{optionTypes:_4,defaults:v4}=g4;var y4=V(g4);const b4=vt({name:`Rain on Glass`,description:`Look at the picture through a wet window with drops running down`,shader:`
/** The slope of a drop at a place in it (xy), and how much it covers (z). */
vec3 drop(vec2 q, float r) {
  float d = length(q) / max(r, 0.001);
  return vec3(q / max(r, 0.001), 1.0) * (1.0 - smoothstep(0.85, 1.0, d));
}
vec3 resting(vec2 p, float size, float seed) {
  vec2 cell = floor(p / size), q = fract(p / size) - 0.5;
  vec2 at = (hash2(cell + seed) - 0.5) * 0.55;
  float life = fract(hash(cell + seed + 3.0) + u_time * 0.05);
  float r = 0.08 + 0.17 * hash(cell + seed + 8.0);
  r *= step(hash(cell + seed + 1.0), u_amount) * smoothstep(0.0, 0.08, life) * (1.0 - smoothstep(0.8, 1.0, life));
  return drop((q - at) * vec2(1.0, 0.9), r);
}
vec3 running(vec2 p, float size) {
  vec2 box = vec2(size, size * 4.0);
  float column = floor(p.x / box.x);
  float y = p.y / box.y - u_time * (0.12 + 0.15 * hash(vec2(column, 2.0))) + hash(vec2(column, 5.0));
  float row = floor(y);
  if (hash(vec2(column, row)) > u_amount * 0.8) return vec3(0.0);
  float f = fract(y);
  float path = (hash(vec2(column, 7.0)) - 0.5) * 0.4 + 0.06 * sin(p.y / size * 2.3) + 0.03 * sin(p.y / size * 5.1);
  float x = fract(p.x / box.x) - 0.5 - path;
  vec3 head = drop(vec2(x, (f - 0.82) * 4.0 * 0.8), 0.17);
  // Small drops stay behind on the way.
  float bead = fract(p.y / size * 2.5) - 0.5;
  float trail = smoothstep(0.1, 0.78, f) * step(f, 0.8);
  vec3 left = drop(vec2(x, bead * 0.4), 0.075 * trail);
  return head.z > left.z ? head : left;
}
vec3 fog(vec2 p) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < 16; i++) {
    float a = float(i) * 2.399963, r = sqrt((float(i) + 0.5) / 16.0) * u_blur * 1.5;
    sum += area(p + vec2(cos(a), sin(a)) * r, u_blur * 0.7);
  }
  return sum / 16.0;
}
vec3 shade(vec2 p) {
  vec3 d = running(p, u_size);
  vec3 b = resting(p, u_size * 0.9, 11.0), c = resting(p + 31.0, u_size * 0.42, 23.0);
  if (b.z > d.z) d = b;
  if (c.z > d.z) d = c;
  // A drop shows a small, upside-down picture of what is behind it.
  vec3 through = area(p - d.xy * u_size * u_refraction, 3.0);
  float edge = smoothstep(0.55, 1.0, length(d.xy));
  float shine = 1.0 - smoothstep(0.1, 0.3, length(d.xy - vec2(-0.4, -0.45)));
  through = through * (1.08 - 0.55 * edge * (0.5 - 0.5 * d.y)) + shine * 0.5;
  return mix(fog(p) * 0.94 + 0.03, through, d.z);
}`,animated:!0,optionTypes:{amount:{type:G,range:[0,1],step:.05,default:.6,desc:`How many drops there are`},size:{type:G,range:[15,120],step:1,default:46,desc:`Size of the largest drops in pixels`},blur:{type:G,range:[0,30],step:1,default:9,desc:`How foggy the glass is`},refraction:{type:G,range:[0,3],step:.05,default:1.2,desc:`How strongly drops bend the picture`},speed:{type:G,rate:!0,range:[0,3],step:.1,default:.8,desc:`How fast the drops run`}}}),{optionTypes:x4,defaults:S4}=b4;var C4=V(b4);const w4=vt({name:`Plasma Display`,description:`A plasma TV: light in pulses, with false contours on motion and noise in the dark`,shader:`
/** The light of one subfield. A cell is only on or off, so a level is a sum of eight pulses. */
vec3 pulse(vec3 level, float weight) { return step(vec3(weight), mod(level, weight * 2.0)); }
vec3 shade(vec2 p) {
  vec2 cell = floor(p / u_cell);
  vec2 at = (cell + 0.5) * u_cell;
  float frame = floor(u_time * 25.0);
  // The eye follows what moves, so each pulse lands on another place of the retina.
  vec2 follow = vec2(1.0, 0.25) * u_motion;
  vec3 sum = vec3(0.0);
  float weight = 128.0, passed = 0.0;
  for (int i = 0; i < 8; i++) {
    vec2 q = at + follow * (passed / 255.0 - 0.5);
    vec3 light = pow(src(q), vec3(2.2)) * 255.0;
    // What is between two levels is dithered, which is seen in the dark parts.
    float grain = hash(floor(q / u_cell) + mod(frame, 64.0) * 7.3);
    sum += pulse(min(floor(light + mix(0.5, grain, u_noise)), vec3(255.0)), weight) * weight;
    passed += weight;
    weight *= 0.5;
  }
  vec3 c = sum / 255.0;
  // The cells must be primed before each frame, so black glows a little.
  c = c * (1.0 - u_glow * 0.02) + u_glow * vec3(0.010, 0.008, 0.012);
  if (u_cell >= 3.0) {
    vec2 f = fract(p / u_cell);
    float third = f.x * 3.0;
    vec3 stripe = vec3(inside((abs(third - 0.5) - 0.42) * u_cell / 3.0),
                       inside((abs(third - 1.5) - 0.42) * u_cell / 3.0),
                       inside((abs(third - 2.5) - 0.42) * u_cell / 3.0));
    float rib = 1.0 - 0.5 * smoothstep(0.36, 0.5, abs(f.y - 0.5));
    c *= mix(vec3(1.0), stripe * 2.6 * rib, 0.75);
  }
  return pow(c, vec3(1.0 / 2.2));
}`,animated:!0,optionTypes:{motion:{type:G,range:[0,40],step:1,default:4,desc:`How far the eye moves during a frame, which breaks smooth skin into contours`},noise:{type:G,range:[0,1],step:.05,default:.8,desc:`Dithering between levels, seen as noise in dark parts`},glow:{type:G,range:[0,3],step:.1,default:1,desc:`How much black glows`},cell:{type:G,range:[1,12],step:1,default:3,desc:`Size of a cell in pixels`},speed:{type:G,range:[0,3],step:.1,default:1,desc:`Speed of the noise`,rate:!0}}}),{optionTypes:T4,defaults:E4}=w4;var e3=V(w4);const t3=[`00000 00000 00000 00000 00000 00000 00000`,`00000 00000 00000 00000 00000 00000 00100`,`00000 00000 00000 01110 00000 00000 00000`,`00001 00010 00010 00100 01000 01000 10000`,`10000 10000 10000 10000 10000 10000 11111`,`11111 00100 00100 00100 00100 00100 00100`,`01111 10000 10000 10000 10000 10000 01111`,`11111 00001 00010 00100 01000 10000 11111`,`01110 10001 10000 01110 00001 10001 01110`,`01110 10001 10001 11111 10001 10001 10001`,`11111 10000 10000 11110 10000 10000 11111`,`01110 10001 10011 10101 11001 10001 01110`,`11110 10001 10001 11110 10001 10001 11110`,`10001 10001 10001 10101 10101 11011 10001`,`01110 10001 10111 10101 10111 10000 01110`,`11111 11111 11111 11111 11111 11111 11111`].flatMap(e=>e.split(` `).map(e=>parseInt(e,2))),n3=`
const int ROWS[${t3.length}] = int[](${t3.join(`,`)});
float glyph(int letter, vec2 f) {
  // Letters stand in the middle, with a margin.
  vec2 g = (f - vec2(0.16, 0.13)) / vec2(0.68, 0.74);
  if (g.x < 0.0 || g.y < 0.0 || g.x >= 1.0 || g.y >= 1.0) return 0.0;
  int x = int(g.x * 5.0), y = int(g.y * 7.0);
  return float((ROWS[letter * 7 + y] >> (4 - x)) & 1);
}
vec3 face(vec2 cell, vec2 f, float turned, vec2 size) {
  vec3 c = area((cell + 0.5) * size, size.x);
  float l = clamp((lum(c) - 0.5) * 1.15 + 0.5, 0.0, 1.0);
  int letter = int(l * 15.99);
  if (turned > 0.0) letter = int(hash(cell + turned) * 15.0);
  vec3 card = vec3(0.075, 0.075, 0.08);
  if (u_flaps > 1.5) return turned > 0.0 ? mix(c, vec3(hash(cell + turned)), 0.6) : c;
  vec3 paint = u_flaps < 0.5 ? vec3(0.95, 0.93, 0.86)
             : clamp(c / max(max(c.r, max(c.g, c.b)), 0.08), 0.0, 1.0);
  return mix(card, paint, glyph(letter, f));
}
vec3 shade(vec2 p) {
  vec2 size = vec2(u_size, u_size * 1.5);
  vec2 cell = floor(p / size), f = fract(p / size);
  // Now and then a card turns through a few others before it comes to rest.
  float clock = u_time * 1.6 + hash(cell + 1.0) * 40.0;
  float turning = step(1.0 - u_flips, hash(cell + floor(clock / 4.0) * 3.7));
  float at = mod(clock, 4.0) * 2.5;
  float n = floor(at), swing = fract(at);
  float last = 4.0;
  bool isTurning = turning > 0.5 && n < last;
  float now = isTurning && n > 0.0 ? n + floor(clock / 4.0) * 7.0 + 0.5 : 0.0;
  float next = isTurning && n + 1.0 < last ? n + 1.0 + floor(clock / 4.0) * 7.0 + 0.5 : 0.0;
  bool isTop = f.y < 0.5;
  vec3 c = face(cell, f, isTurning && isTop ? next : now, size);
  float light = isTop ? 1.0 : 0.88;
  if (isTurning) {
    // The flap falls from the top half over the bottom half.
    float open = cos(swing * PI), reach = abs(open) * 0.5;
    if (open > 0.0 && isTop && f.y > 0.5 - reach) {
      c = face(cell, vec2(f.x, 0.5 - (0.5 - f.y) / max(open, 0.02)), now, size);
      light = 0.55 + 0.45 * open;
    } else if (open <= 0.0 && !isTop && f.y < 0.5 + reach) {
      c = face(cell, vec2(f.x, 0.5 + (f.y - 0.5) / max(-open, 0.02)), next, size);
      light = 0.5 - 0.42 * open;
    } else if (!isTop) light *= 0.75;
  }
  light *= 0.94 + 0.12 * hash(cell + 31.0);
  vec2 d = (abs(f - 0.5) - 0.5) * size + max(1.0, u_size * 0.05);
  float card = inside(max(d.x, d.y));
  float split = smoothstep(0.0, 1.0, abs(f.y - 0.5) * size.y - max(0.4, u_size * 0.02));
  return mix(vec3(0.02), c * light, card * mix(0.25, 1.0, split));
}`,r3=vt({name:`Split-Flap Board`,description:`A departures board of falling cards that show the picture in letters or colors`,shader:n3,animated:!0,optionTypes:{flaps:{type:R,default:`TINTED`,options:[{name:`White letters`,value:`LETTERS`},{name:`Colored letters`,value:`TINTED`},{name:`Plain colors`,value:`COLORS`,desc:`Each card is painted in one color`}],desc:`What is on the cards`},size:{type:G,range:[6,60],step:1,default:12,desc:`Width of a card in pixels`},flips:{type:G,range:[0,1],step:.05,default:.25,desc:`How many cards are turning`},speed:{type:G,range:[0,3],step:.1,default:1,desc:`How fast they turn`,rate:!0}}}),{optionTypes:i3,defaults:a3}=r3;var o3=V(r3);const s3=vt({name:`Slide Projector`,description:`A color slide thrown on the wall, with a hot lamp, soft edges and dust`,shader:`
vec3 film(vec3 c) {
  c = pow(c, vec3(2.2));
  float l = lum(c);
  if (u_film < 0.5) { // Kodachrome: deep, warm reds and dark blues
    c = mix(vec3(l), c, 1.35) * vec3(1.08, 0.97, 0.9);
    c.r += 0.05 * smoothstep(0.1, 0.6, c.r - c.b);
    c.b *= 0.92;
  } else if (u_film < 1.5) { // Ektachrome: clean and blue
    c = mix(vec3(l), c, 1.18) * vec3(0.93, 1.0, 1.12);
  } else { // Faded: the cyan dye went first
    c = mix(vec3(l), c, 0.62) * vec3(1.22, 0.9, 0.84) + vec3(0.05, 0.018, 0.02);
  }
  c = max(c, 0.0);
  c = c * c * (3.0 - 2.0 * min(c, 1.0)) * 0.45 + c * 0.62;
  return c;
}
vec3 shade(vec2 p) {
  vec2 n = (p - u_res * 0.5) / min(u_res.x, u_res.y);
  float far = dot(n, n);
  // A slide bows in the heat, so the middle and the edges are not sharp together.
  float blur = u_focus * (0.6 + 9.0 * abs(far - 0.12));
  vec3 c = vec3(0.0), wide = vec3(0.0);
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 2.39996, r = sqrt((float(i) + 0.5) / 12.0);
    c += film(src(p + r * blur * vec2(cos(a), sin(a))));
    wide += film(src(p + r * 26.0 * vec2(cos(a), sin(a))));
  }
  c /= 12.0;
  c += wide / 12.0 * wide / 12.0 * 0.12;
  // Dust and hairs lie on the slide.
  float dirt = 0.0;
  for (int i = 0; i < 2; i++) {
    vec2 q = p / (70.0 + 60.0 * float(i)) + float(i) * 17.0;
    vec2 cell = floor(q), at = 0.2 + 0.6 * hash2(cell), f = fract(q) - at;
    if (hash(cell + 9.0) < u_dust * 0.45) {
      f = turn(hash(cell) * 6.28) * f;
      f.y += (noise(f * 14.0 + cell) - 0.5) * 0.1;
      float isHair = step(0.7, hash(cell + 4.0));
      float d = mix(length(f) - 0.012 - 0.02 * hash(cell + 2.0),
                    max(abs(f.y) - 0.006, abs(f.x) - 0.17), isHair);
      dirt = max(dirt, smoothstep(0.012, 0.0, d));
    }
  }
  c *= 1.0 - 0.75 * dirt;
  c *= mix(1.0, 1.25 * exp(-far * 2.1), u_lamp);
  c *= mix(vec3(1.0), vec3(1.05, 0.98, 0.86), u_lamp);
  c *= 1.0 + 0.03 * u_lamp * (noise(vec2(u_time * 9.0, 3.0)) - 0.5);
  // The mount has rounded corners.
  float small = min(u_res.x, u_res.y), round_ = min(18.0, small * 0.1);
  vec2 q = abs(p - u_res * 0.5) - u_res * 0.5 + min(u_mount, small * 0.15) + round_;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - round_;
  if (u_mount > 0.0) c *= smoothstep(2.0, -2.0, d);
  return pow(c, vec3(1.0 / 2.2));
}`,animated:!0,optionTypes:{film:{type:R,default:`KODACHROME`,options:[{name:`Kodachrome`,value:`KODACHROME`,desc:`Deep, warm reds`},{name:`Ektachrome`,value:`EKTACHROME`,desc:`Clean and a little blue`},{name:`Faded`,value:`FADED`,desc:`Decades in the attic, turned red`}],desc:`Film of the slide`},lamp:{type:G,range:[0,1],step:.05,default:.6,desc:`Bright middle and dark edges`},focus:{type:G,range:[0,6],step:.1,default:1.2,label:`Out of focus`,desc:`Blur`},dust:{type:G,range:[0,1],step:.05,default:.3,desc:`Dust and hairs`},mount:{type:G,range:[0,60],step:1,default:12,desc:`Width of the dark frame in pixels`},speed:{type:G,range:[0,3],step:.1,default:1,desc:`Flicker of the lamp`,rate:!0}}}),{optionTypes:c3,defaults:l3}=s3;var u3=V(s3);const d3=vt({name:`Speed Lines`,description:`Rush lines around a point as in manga and anime, with impact frames`,shader:`
vec3 shade(vec2 p) {
  // Drawn animation has a new drawing twelve times a second, not a smooth one.
  float drawing = floor(u_time * 12.0);
  float size = length(u_res) * 0.5;
  vec2 mid = u_res * vec2(u_x, u_y);
  vec2 d = p - mid;
  float along, far;
  if (u_shape < 0.5) {
    along = atan(d.y, d.x) / (2.0 * PI) * u_count;
    far = length(d * vec2(1.0, u_res.x / u_res.y * 0.75)) / size;
  } else {
    vec2 q = u_shape < 1.5 ? p : p.yx;
    along = q.y / (u_shape < 1.5 ? u_res.y : u_res.x) * u_count * 0.6;
    float side = (q.x - (u_shape < 1.5 ? mid.x : mid.y)) / size;
    far = abs(side) * 1.1;
  }
  vec3 c = src(p);
  if (u_impact > 0.5) {
    // An impact frame is one drawing in two tones, now and then turned inside out.
    vec3 near = area(p, 5.0);
    float edge = length(area(p + vec2(3.0, 0.0), 3.0) - area(p - vec2(3.0, 0.0), 3.0))
               + length(area(p + vec2(0.0, 3.0), 3.0) - area(p - vec2(0.0, 3.0), 3.0));
    float tone = smoothstep(0.42, 0.46, lum(near)) * (1.0 - smoothstep(0.25, 0.4, edge));
    if (u_impact > 1.5 && mod(drawing, 4.0) < 2.0) tone = 1.0 - tone;
    c = mix(vec3(0.02), vec3(0.98), tone);
  }
  float ink = 0.0;
  for (int layer = 0; layer < 2; layer++) {
    float a = along * (1.0 + float(layer) * 0.73) + float(layer) * 11.0;
    float ray = floor(a);
    if (u_shape < 0.5) ray = mod(ray, floor(u_count * (1.0 + float(layer) * 0.73)));
    vec2 chance = hash2(vec2(ray + 3.0, drawing * 1.7 + float(layer) * 29.0));
    if (chance.x > 0.75) continue;
    float start = u_clear * (0.75 + 0.9 * chance.y);
    // A pen line begins as a point and grows thicker towards the edge.
    float thick = clamp((far - start) / 0.55, 0.0, 1.0) * (0.25 + 0.75 * chance.x) * u_thick;
    float across = abs(fract(a) - 0.5);
    float px = u_shape < 0.5 ? length(d) * 2.0 * PI / u_count : u_res.y / (u_count * 0.6);
    ink = max(ink, clamp((thick * 0.5 - across) * px + 0.5, 0.0, 1.0) * step(start, far));
  }
  return mix(c, u_ink, ink);
}`,animated:!0,optionTypes:{shape:{type:R,default:`FOCUS`,options:[{name:`Towards a point`,value:`FOCUS`},{name:`Sideways`,value:`SIDE`},{name:`Up and down`,value:`DOWN`}],desc:`Where the lines run`},x:{type:G,range:[0,1],step:.01,default:.5,label:`Middle across`,desc:`Clear spot`},y:{type:G,range:[0,1],step:.01,default:.5,label:`Middle down`,desc:`Clear spot`},clear:{type:G,range:[0,1],step:.01,default:.42,label:`Clear middle`,desc:`How much is free of lines`},count:{type:G,range:[20,300],step:5,default:130,desc:`How many lines`},thick:{type:G,range:[.1,1],step:.05,default:.65,label:`Thickness`,desc:`Width of the lines`},impact:{type:R,default:`OFF`,options:[{name:`Off`,value:`OFF`},{name:`Black and white`,value:`ON`},{name:`Flashing`,value:`FLASH`,desc:`Black and white change places three times a second`}],label:`Impact frame`,desc:`Turn the picture into two tones, as at the moment of a hit`},ink:{type:E,default:[255,255,255],label:`Lines`,desc:`Color of the lines`},speed:{type:G,range:[0,3],step:.1,default:1,desc:`How often they are drawn anew`,rate:!0}}}),{optionTypes:f3,defaults:p3}=d3;var m3=V(d3);const h3=vt({name:`Ocean`,description:`A sea that rolls in front of the picture and mirrors it`,shader:`
/** Slope of the sea in xy and its height in z. Waves finer than a pixel are left out. */
vec3 seaAt(vec2 w, float pixel) {
  float angle = 0.0, rate = 1.0, push = 1.2, weight = 1.0, all_ = 0.0, height = 0.0;
  vec2 slope = vec2(0.0);
  for (int i = 0; i < 16; i++) {
    vec2 d = vec2(sin(angle), cos(angle));
    float x = dot(d, w) * rate + u_time * push;
    // Narrow crests between wide troughs. Each wave pushes the next ones along.
    float wave = exp(sin(x) - 1.0), rise = wave * cos(x);
    float kept = weight * (1.0 - smoothstep(0.6, 2.4, pixel * rate));
    slope += d * rise * rate * kept;
    height += wave * kept;
    all_ += weight;
    w -= d * rise * weight * 0.3;
    weight *= 0.81; rate *= 1.2; push *= 1.07; angle += 2.4;
  }
  return vec3(slope, height) / all_;
}
vec3 shade(vec2 p) {
  float line = u_horizon * u_res.y;
  if (p.y < line) return src(p);
  float down = (p.y - line) / u_res.y;
  float far = 0.55 / (down + 0.012);
  vec2 w = vec2((p.x / u_res.x - 0.5) * u_res.x / u_res.y * far, far) * 5.0 / u_size;
  float pixel = far * far * 9.0 / u_res.y / u_size;
  vec3 sea = seaAt(w + 40.0, pixel);
  vec2 slope = sea.xy * u_height;
  // What stands over the water is mirrored in it, stretched where the waves tilt.
  float tilt = clamp(slope.y, -1.0, 1.0);
  vec2 q = vec2(p.x + slope.x * u_res.x * 0.16, line - down * u_res.y * (1.0 + tilt * 0.9) - abs(tilt) * u_res.y * 0.07);
  q.y = abs(q.y);
  vec3 sky = area(q, 2.0 + pixel * 3.0);
  // Flat water mirrors far away, and lets one look into it close by.
  float look = clamp(down * 1.1 + 0.05 + slope.y * 0.35, 0.02, 1.0);
  float mirrors = 0.03 + 0.97 * pow(1.0 - look, 5.0);
  vec3 below = src(p + slope * u_res.y * 0.05);
  vec3 body = mix(u_water * (0.35 + 1.1 * sea.z), below * (0.35 + u_water), u_clear);
  // Thin crests let light through.
  body += u_water * smoothstep(0.38, 0.75, sea.z) * 0.8 * u_height;
  vec3 c = mix(body, sky, clamp(mirrors * 0.9 + 0.1, 0.0, 1.0));
  float glint = pow(max(0.0, 1.0 - length(slope - vec2(0.12, 0.3))), 14.0);
  c += sky * glint * 0.9;
  float crest = smoothstep(0.5, 0.78, sea.z * (0.75 + 0.35 * u_height));
  float lace = fbm(w * 5.0 + sea.xy * 3.0) * 0.6 + noise(w * 19.0) * 0.4;
  c = mix(c, vec3(0.93, 0.97, 1.0) * (0.55 + 0.6 * lum(sky)), u_foam * crest * smoothstep(0.35, 0.6, lace));
  return mix(src(p), c, clamp((p.y - line) * 0.7, 0.0, 1.0));
}`,animated:!0,optionTypes:{horizon:{type:G,range:[0,1],step:.01,default:.55,desc:`Where the sea ends, from the top to the bottom`},height:{type:G,range:[0,2],step:.05,default:.8,label:`Wave height`,desc:`How high the waves are`},size:{type:G,range:[.3,4],step:.05,default:1,label:`Wave size`,desc:`How long the waves are`},foam:{type:G,range:[0,1],step:.05,default:.5,desc:`White water on the crests`},clear:{type:G,range:[0,1],step:.05,default:.35,label:`Clearness`,desc:`How well one sees the picture through the water`},water:{type:E,default:[14,62,82],desc:`Color of the deep water`},speed:{type:G,range:[0,3],step:.1,default:1,desc:`How fast the waves run`,rate:!0}}}),{optionTypes:g3,defaults:_3}=h3;var v3=V(h3);const y3=vt({name:`Rolling Fog`,description:`Fog that drifts through the picture and hides what is far away`,shader:`
vec3 shade(vec2 p) {
  float far = 1.0 - nearAt(p), down = p.y / u_res.y;
  // Fog lies on the ground: more of it lower down.
  float low = mix(1.0, smoothstep(u_top - 0.25, u_top + 0.35, down), u_ground);
  float size = u_size * u_res.y, t = u_time * 0.35;
  float thick = 0.0;
  // Sheets at three distances. Each lies behind what is nearer than it.
  for (int i = 0; i < 3; i++) {
    float k = float(i), at = 0.2 + 0.3 * k;
    vec2 q = p / size * vec2(1.0, 2.1) * (0.8 + 0.5 * k) + vec2(-t * (1.3 - 0.35 * k), k * 11.0);
    vec2 roll = vec2(fbm(q * 0.8 + vec2(0.0, t * 0.5)), fbm(q * 0.8 + vec2(7.0, -t * 0.4))) - 0.5;
    float bank = smoothstep(0.3, 0.75, fbm(q + roll * 1.6));
    thick += mix(1.0, bank * 1.9, u_patches) * smoothstep(at - 0.2, at + 0.25, far + 0.12);
  }
  float fog = 1.0 - exp(-thick * low * u_density * 1.1);
  vec3 c = src(p);
  // Light spreads in the fog around what is bright.
  vec3 spread = vec3(0.0);
  float r = u_res.y * 0.05;
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 2.39996;
    vec3 one = src(p + vec2(cos(a), sin(a)) * r * sqrt((float(i) + 0.5) / 3.0));
    spread += one * smoothstep(0.45, 1.0, lum(one));
  }
  vec3 mist = u_color * (0.9 + 0.1 * (1.0 - down)) + spread / 12.0 * u_glow;
  return mix(c, mist, fog);
}`,animated:!0,shape:!0,optionTypes:{density:{type:G,range:[0,3],step:.05,default:.6,desc:`How thick the fog is`},ground:{type:G,range:[0,1],step:.05,default:.6,desc:`How much the fog keeps to the ground`},top:{type:G,range:[0,1],step:.01,default:.45,label:`Top of the fog`,desc:`How high the fog on the ground reaches, from the top`},patches:{type:G,range:[0,1],step:.05,default:.8,desc:`Even haze, or banks with gaps between them`},size:{type:G,range:[.1,2],step:.05,default:.5,desc:`Size of the banks`},color:{type:E,default:[196,206,216],desc:`Color of the fog`},glow:{type:G,range:[0,2],step:.05,default:.7,desc:`How far bright things light the fog`},speed:{type:G,range:[0,3],step:.1,default:1,desc:`How fast the fog drifts`,rate:!0},surface:{...y,default:xe.SHAPE}}}),{optionTypes:b3,defaults:x3}=y3;var S3=V(y3);const C3=vt({name:`Snowfall`,description:`Snow that falls in front of the picture and settles on what faces up`,shader:`
vec3 shade(vec2 p) {
  vec3 c = src(p);
  float cold = 0.5 * u_cold;
  c = mix(c, mix(vec3(lum(c)), c, 0.6) * vec3(0.9, 0.98, 1.1) + 0.04, cold);
  if (u_settle > 0.0) {
    vec3 n = normalAt(p, u_res.y * 0.012, 1.6);
    float bumps = fbm(p / u_res.y * 26.0) * 0.6 + noise(p / u_res.y * 160.0) * 0.25;
    float up = -n.y + (1.0 - n.z) * 0.15;
    float lies = smoothstep(0.62 - 0.55 * u_settle, 0.80 - 0.5 * u_settle, up + (bumps - 0.42) * 0.5) * smoothstep(0.22, 0.45, nearAt(p));
    vec3 snow = mix(vec3(0.66, 0.74, 0.88), vec3(0.98, 0.99, 1.0), clamp(0.55 + up * 0.5 + (bumps - 0.4) * 0.6, 0.0, 1.0));
    c = mix(c, snow * (0.55 + 0.45 * smoothstep(0.0, 0.6, lum(area(p, 24.0)) + 0.25)), lies * 0.94);
  }
  vec2 q = p / u_res.y;
  // From far and small to near, large and out of focus.
  for (int i = 0; i < 7; i++) {
    float k = float(i), cell = 0.022 * pow(1.42, k) * (0.6 + 0.4 * min(u_size, 1.0)) * max(u_size, 1.0);
    float pace = 0.35 + 0.17 * k;
    vec2 w = q + vec2(-u_wind * u_time * pace * 0.22, -u_time * pace * 0.16);
    w.x += sin(q.y * (7.0 - 0.6 * k) + u_time * 0.8 + k * 2.0) * 0.012 * (1.0 + k * 0.3);
    vec2 g = w / cell + k * 13.7, id = floor(g);
    vec2 own = hash2(id + k * 7.0);
    float r = (0.07 + 0.09 * hash(id + 3.0)) * min(u_size, 1.0);
    vec2 at = fract(g) - 0.25 - 0.5 * own;
    at += 0.07 * vec2(sin(u_time * 1.7 + own.x * 30.0), cos(u_time * 1.3 + own.y * 30.0));
    float soft = mix(0.35, 0.95, smoothstep(3.0, 6.0, k)), px = 0.7 / (cell * u_res.y);
    float flake = 1.0 - smoothstep(r * (1.0 - soft), r + px, length(at));
    flake *= step(hash(id + 11.0), u_amount * 0.75) * mix(0.9, 0.42, smoothstep(3.0, 6.0, k));
    c = mix(c, vec3(0.96, 0.98, 1.0), flake * min(1.0, r / px * 1.2));
  }
  return c;
}`,animated:!0,shape:!0,optionTypes:{amount:{type:G,range:[0,1],step:.05,default:.6,desc:`How much snow falls`},size:{type:G,range:[.4,3],step:.05,default:1,desc:`Size of the flakes`},wind:{type:G,range:[-3,3],step:.05,default:.5,desc:`How far the wind blows the snow to the side`},settle:{type:G,range:[0,1],step:.05,default:.25,label:`Lying snow`,desc:`How much snow lies on what faces up`},cold:{type:G,range:[0,1],step:.05,default:.5,desc:`Colder and paler colors`},speed:{type:G,range:[0,3],step:.1,default:1,desc:`How fast it falls`,rate:!0},surface:{...y,default:xe.SHAPE}}}),{optionTypes:w3,defaults:T3}=C3;var E3=V(C3);const e6=vt({name:`Print Gallery`,description:`The picture within itself without end, turned so that one round leads into the next copy`,shader:`
vec2 cmul(vec2 a, vec2 b) { return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x); }
vec3 shade(vec2 p) {
  vec2 mid = u_res * vec2(u_x, u_y), half_ = u_res * 0.5;
  vec2 z = (p - mid) / half_;
  z.x *= u_res.x / u_res.y;
  float period = log(u_shrink);
  // In the logarithm of the plane the copies are rows. Tilted, a turn leads into the next copy.
  vec2 w = vec2(log(max(length(z), 1e-5)), atan(z.y, z.x));
  float twist = u_twist * period / (2.0 * PI);
  w = cmul(w, vec2(1.0, -twist));
  // One period further the picture is the same again.
  w.x -= fract(u_time * 0.25) * period;
  vec2 q = exp(w.x) * vec2(cos(w.y), sin(w.y));
  q.x /= u_res.x / u_res.y;
  // The copies are frames of the picture, so the step is decided by its border, not by a circle.
  for (int i = 0; i < 24; i++) {
    vec2 at = mid + q * half_;
    vec2 most = max(-at, at - u_res);
    if (max(most.x, most.y) <= 0.0) break;
    q /= u_shrink;
  }
  for (int i = 0; i < 24; i++) {
    vec2 at = mid + q * u_shrink * half_;
    vec2 most = max(-at, at - u_res);
    if (max(most.x, most.y) > 0.0) break;
    q *= u_shrink;
  }
  vec2 at = mid + q * half_;
  vec2 rim = min(at, u_res - at);
  float edge = min(rim.x, rim.y);
  vec3 c = src(at);
  seen = raw(at).a;
  return c * mix(1.0, smoothstep(u_frame * 0.5 - 1.0, u_frame * 0.5 + 1.0, edge), step(0.5, u_frame));
}`,animated:!0,optionTypes:{shrink:{type:G,range:[1.5,20],step:.1,default:4,label:`Size of the copy`,desc:`How many times smaller each copy is`},twist:{type:G,range:[-2,2],step:1,default:1,desc:`How many copies further one round leads. At 0 they sit straight in each other`},x:{type:G,range:[.1,.9],step:.01,default:.5,label:`Middle across`,desc:`Vanishing point`},y:{type:G,range:[.1,.9],step:.01,default:.5,label:`Middle down`,desc:`Vanishing point`},frame:{type:G,range:[0,40],step:1,default:8,desc:`Dark frame around each copy`},speed:{type:G,range:[-3,3],step:.1,default:.5,desc:`How fast it zooms in`,rate:!0}}}),{optionTypes:t6,defaults:n6}=e6;var r6=V(e6);const i6=vt({name:`Page Curl`,description:`Peel the picture off from a corner like the page of a book`,shader:`
bool onPage(vec2 p) { return p.x >= 0.0 && p.y >= 0.0 && p.x <= u_res.x && p.y <= u_res.y; }
vec3 below(vec2 p, float shadow) {
  seen = 1.0;
  vec3 c = u_under * (0.94 + 0.08 * noise(p * 0.4));
  return c * (1.0 - 0.6 * shadow);
}
vec3 shade(vec2 p) {
  // The page rolls over a cylinder, along a line that comes in from the corner.
  vec2 corner = vec2(u_corner < 1.5 ? 1.0 : 0.0, mod(u_corner, 2.0) < 0.5 ? 1.0 : 0.0);
  vec2 out_ = normalize(mix(vec2(1.0, 0.0), vec2(0.0, 1.0), 0.22 + 0.4 * u_tilt) * (corner * 2.0 - 1.0));
  vec2 from = corner * u_res;
  float reach = abs(dot(u_res, abs(out_)));
  float breathe = 0.02 * sin(u_time * 1.7);
  float line = -reach * clamp(u_amount + breathe * step(0.001, u_time), 0.0, 1.0);
  float r = clamp(u_radius, 1.0, max(1.0, 0.3 * min(u_res.x, u_res.y)));
  float d = dot(p - from, out_) - line; // beyond zero the page has left the ground
  if (d > r) return below(p, exp(-(d - r) / (r * 0.8)) * 0.9);
  vec3 c;
  if (d > 0.0) {
    float a = asin(clamp(d / r, 0.0, 1.0));
    // First the far side of the roll, which is on top, then the near one.
    vec2 back = p + out_ * ((PI - a) * r - d);
    if (onPage(back)) {
      seen = raw(back).a;
      vec3 paper = mix(vec3(0.93, 0.92, 0.89), src(back), u_through);
      return paper * (0.62 + 0.42 * cos(a - 0.5)) ;
    }
    vec2 front = p + out_ * (a * r - d);
    seen = onPage(front) ? raw(front).a : 1.0;
    if (onPage(front)) return src(front) * (0.5 + 0.5 * cos(a)) ;
    return below(p, 0.8 * exp(-d / r));
  }
  vec2 over = p + out_ * (PI * r - d * 2.0);
  if (onPage(over)) {
    seen = raw(over).a;
    vec3 paper = mix(vec3(0.93, 0.92, 0.89), src(over), u_through);
    return paper * (0.9 + 0.1 * smoothstep(-r, 0.0, d));
  }
  c = src(p);
  // The flap throws a shadow on the page next to it.
  vec2 most = max(-over, over - u_res);
  float gap = length(max(most, 0.0));
  float shade_ = exp(-gap / (r * 0.45));
  return c * (1.0 - 0.45 * shade_);
}`,animated:!0,optionTypes:{amount:{type:G,range:[0,1],step:.01,default:.32,desc:`How far it is peeled off`},corner:{type:R,default:`BR`,options:[{name:`Bottom right`,value:`BR`},{name:`Top right`,value:`TR`},{name:`Bottom left`,value:`BL`},{name:`Top left`,value:`TL`}],desc:`Where it starts`},radius:{type:G,range:[5,200],step:1,default:46,desc:`Radius of the roll in pixels`},tilt:{type:G,range:[0,1],step:.05,default:.5,desc:`Direction of the fold`},through:{type:G,range:[0,1],step:.05,default:.15,label:`Show-through`,desc:`How thin the paper is`},under:{type:E,default:[58,52,48],label:`Beneath`,desc:`Color of what is under the page`},speed:{type:G,range:[0,3],step:.1,default:0,desc:`Let the page breathe`,rate:!0}}}),{optionTypes:a6,defaults:o6}=i6;var s6=V(i6);const c6=vt({name:`Stencil Spray`,description:`Spray the picture on a wall through cut stencils, with mist and drips`,shader:`
float tone(vec2 p, float r) {
  float sum = lum(src(p));
  for (int i = 0; i < 8; i++) {
    float a = float(i) * PI / 4.0;
    sum += lum(src(p + r * vec2(cos(a), sin(a)))) + lum(src(p + r * 0.5 * vec2(cos(a + 0.4), sin(a + 0.4))));
  }
  return sum / 17.0;
}
vec3 wall(vec2 p) {
  float grain = fbm(p * 0.35) * 0.5 + fbm(p * 0.03 + 9.0) * 0.5;
  vec3 c = vec3(0.74, 0.72, 0.69) * (0.8 + 0.35 * grain);
  if (u_wall > 0.5) {
    float row = floor(p.y / 26.0);
    vec2 f = vec2(fract(p.x / 62.0 + 0.5 * mod(row, 2.0)) * 62.0, fract(p.y / 26.0) * 26.0);
    vec2 cell = vec2(floor(p.x / 62.0 + 0.5 * mod(row, 2.0)), row);
    float joint = smoothstep(1.0, 3.0, min(min(f.x, 62.0 - f.x), min(f.y, 26.0 - f.y)) + noise(p * 0.3) * 1.5);
    vec3 brick = mix(vec3(0.6, 0.33, 0.25), vec3(0.72, 0.42, 0.31), hash(cell)) * (0.75 + 0.45 * grain);
    c = mix(vec3(0.68, 0.65, 0.6) * (0.8 + 0.3 * grain), brick, joint);
  }
  return c;
}
vec3 shade(vec2 p) {
  vec3 c = wall(p);
  float rough = (fbm(p * 0.25) - 0.5) * 0.03;
  for (int k = 0; k < 3; k++) {
    // Light paint first, the darkest stencil last.
    float at = k == 0 ? 1.1 : k == 1 ? 0.47 : 0.27;
    at = k == 0 ? u_light * 1.02 : at * (0.6 + 0.8 * u_dark);
    vec3 paint = k == 0 ? u_first : k == 1 ? u_second : u_third;
    vec2 q = p + (hash2(vec2(float(k), 4.0)) - 0.5) * u_shift * 2.0;
    float l = tone(q, u_cut) + rough;
    float soft = tone(q, 20.0);
    float cover = k == 0 ? smoothstep(at - 0.015, at + 0.015, l) : 1.0 - smoothstep(at - 0.015, at + 0.015, l);
    float mist = k == 0 ? smoothstep(at - 0.12, at + 0.06, soft) : 1.0 - smoothstep(at - 0.06, at + 0.12, soft);
    cover = max(cover * (0.9 + 0.1 * fbm(p * 0.5)), mist * u_mist * step(hash(floor(p) + float(k) * 71.0), mist * mist * 0.3));
    if (k > 0 && u_drips > 0.0) {
      // Where the paint is thick it runs down the wall.
      float lane = floor(p.x / 9.0);
      vec2 chance = hash2(vec2(lane, float(k) + 3.0));
      if (chance.x < u_drips * 0.3) {
        float x = abs(fract(p.x / 9.0) - 0.5) * 9.0, reach = 20.0 + 80.0 * chance.y;
        for (int i = 1; i <= 24; i++) {
          float up = reach * float(i) / 24.0;
          float over = 1.0 - smoothstep(at - 0.06, at - 0.03, lum(area(vec2((lane + 0.5) * 9.0, p.y - up), u_cut * 2.0)));
          cover = max(cover, over * inside(x - 1.7 + 0.7 * float(i) / 24.0));
        }
      }
    }
    c = mix(c, paint * (0.93 + 0.1 * noise(p * 0.7)), clamp(cover, 0.0, 1.0));
  }
  return c;
}`,optionTypes:{first:{type:E,default:[244,238,224],label:`Light paint`,desc:`Paint of the lightest stencil`},second:{type:E,default:[214,54,44],label:`Middle paint`,desc:`Paint of the middle stencil`},third:{type:E,default:[24,24,28],label:`Dark paint`,desc:`Paint of the darkest stencil`},wall:{type:R,default:`CONCRETE`,options:[{name:`Concrete`,value:`CONCRETE`},{name:`Bricks`,value:`BRICK`}],desc:`What it is sprayed on`},light:{type:G,range:[.3,1],step:.01,default:.6,label:`Light from`,desc:`How bright a place must be to get light paint`},dark:{type:G,range:[0,1],step:.01,default:.5,label:`Dark parts`,desc:`How much gets middle and dark paint`},cut:{type:G,range:[1,12],step:.5,default:4,desc:`How simply the stencils are cut`},mist:{type:G,range:[0,1],step:.05,default:.5,desc:`Fine paint that gets under the stencil`},drips:{type:G,range:[0,1],step:.05,default:.35,desc:`How many runs of paint`},shift:{type:G,range:[0,12],step:.5,default:2,label:`Misregistration`,desc:`How far the stencils are apart, in pixels`}}}),{optionTypes:l6,defaults:u6}=c6;var d6=V(c6);const f6=vt({name:`Pinhole Camera`,description:`A photo from a box with a hole: evenly soft, dark at the edges, with leaked light`,shader:`
vec3 shade(vec2 p) {
  vec2 n = (p - u_res * 0.5) / (min(u_res.x, u_res.y) * 0.5);
  // The paper is bent in the box, which stretches the sides.
  vec2 q = u_res * 0.5 + n * (1.0 - u_bend * 0.16 * (min(dot(n, n), 1.7 / max(u_bend, 0.01)) - 0.4)) * min(u_res.x, u_res.y) * 0.5;
  vec3 c = vec3(0.0);
  for (int i = 0; i < 20; i++) {
    float a = float(i) * 2.39996, r = sqrt((float(i) + 0.5) / 20.0) * u_hole;
    // The far ends of the spectrum are spread a little wider.
    vec2 d = vec2(cos(a), sin(a)) * r;
    c += pow(vec3(src(q + d * 1.15).r, src(q + d).g, src(q + d * 0.9).b), vec3(2.2));
  }
  c /= 20.0;
  float far = dot(n, n) * 0.55 * u_edge;
  float fall = 1.0 / pow(1.0 + far, 2.0);
  c *= mix(1.0, fall, step(0.001, u_edge)) * 1.25;
  float side = p.x / u_res.x, streak = fbm(vec2(p.y / u_res.y * 3.0 + u_seed * 7.0, side * 1.3 + u_seed));
  float leak = exp(-abs(side - (hash(vec2(u_seed, 1.0)) > 0.5 ? 1.0 : 0.0)) * 5.0) * smoothstep(0.35, 0.75, streak);
  leak += 0.7 * exp(-length((p / u_res - hash2(vec2(u_seed, 3.0)) * vec2(1.0, 0.25)) * vec2(2.0, 5.0)) * 3.0);
  c += u_leak * leak * vec3(1.3, 0.42, 0.1);
  c += (hash(p + 0.5) - 0.5) * 0.05 * u_grain * sqrt(max(c, 0.0));
  c = pow(max(c, 0.0), vec3(1.0 / 2.2));
  float l = lum(c);
  if (u_paper > 0.5 && u_paper < 1.5) c = mix(vec3(0.1, 0.075, 0.06), vec3(0.96, 0.92, 0.83), smoothstep(0.04, 0.9, l));
  if (u_paper > 1.5) c = mix(vec3(0.93, 0.93, 0.9), vec3(0.09, 0.09, 0.1), smoothstep(0.02, 0.88, l * 0.8 + 0.2 * c.b));
  return c;
}`,optionTypes:{hole:{type:G,range:[.5,14],step:.5,default:3.5,desc:`Size of the hole: larger is softer`},edge:{type:G,range:[0,3],step:.05,default:1,label:`Dark edges`,desc:`How dark the edges get`},bend:{type:G,range:[0,2],step:.05,default:.7,desc:`How much the paper is bent`},paper:{type:R,default:`COLOR`,options:[{name:`Color film`,value:`COLOR`},{name:`Warm paper`,value:`WARM`},{name:`Paper negative`,value:`NEGATIVE`,desc:`As it comes out of the box, before it is printed`}],desc:`What is in the box`},leak:{type:G,range:[0,1],step:.05,default:.35,label:`Light leak`,desc:`Light through a gap in the box`},grain:{type:G,range:[0,2],step:.05,default:.6,desc:`Grain of the film`},seed:{type:G,range:[0,50],step:1,default:3,desc:`Another place for the leak`}}}),{optionTypes:p6,defaults:m6}=f6;var h6=V(f6);const g6=`${ve}
vec3 shade(vec2 p) {
  float s = u_size;
  float tooth = 0.3 * noise(p * 0.6) + 0.4 * noise(p * 1.1 + 9.0) + 0.3 * noise(vec2(p.x * 0.25, p.y * 1.1));
  vec3 paper = u_paper * (0.92 + 0.14 * tooth);
  // First rubbed in with a finger, then drawn over.
  vec3 rubbed = dab(p, s * 1.2);
  vec3 c = mix(paper, rubbed, (0.2 + 0.5 * u_cover) * smoothstep(0.25, 0.6, tooth + u_cover * 0.15));
  vec4 broad = strokesOver(p, vec4(c, 0.0), Brush(s * 1.4, 3.2, 6.0, 3.0, 0.25, 0.8, 0.22, 0.0));
  float dust = smoothstep(0.76 - u_cover * 0.5, 0.94 - u_cover * 0.42, tooth + 0.35 * broad.a);
  vec3 chalk = mix(vec3(lum(broad.rgb)), broad.rgb, 1.2);
  c = mix(c, chalk * 0.96 + 0.035, dust * 0.9 * step(0.001, broad.a));
  vec4 fine = strokesOver(p, vec4(c, 0.0), Brush(max(s * 0.5, 1.5), 3.5, 7.0, 3.0, 0.3, 0.5, 0.25, 0.09));
  float grain = smoothstep(0.6 - u_cover * 0.45, 0.76 - u_cover * 0.4, tooth + 0.3 * fine.a);
  c = mix(c, mix(vec3(lum(fine.rgb)), fine.rgb, 1.3) * 1.02, grain * step(0.001, fine.a));
  return c;
}`,_6=vt({name:`Soft Pastel`,description:`Broad dusty strokes of chalk pastel on tinted paper that shows between them`,shader:g6,flow:!0,optionTypes:{size:{type:G,range:[3,40],step:1,default:11,label:`Stroke width`,desc:`Width of a broad stroke in pixels`},cover:{type:G,range:[0,1],step:.05,default:.5,label:`Coverage`,desc:`How much of the paper is covered`},paper:{type:E,default:[116,104,98],desc:`Color of the paper`}}}),{optionTypes:v6,defaults:y6}=_6;var b6=V(_6);const x6=vt({name:`Pointillism`,description:`Separate dots of pure color that mix in the eye, as Seurat painted`,shader:`
/** Seurat's palette: colors of the rainbow, each also thinned with white, and no black or gray. */
const vec3 PAINTS[20] = vec3[20](
  vec3(0.1, 0.12, 0.36), vec3(0.16, 0.28, 0.68), vec3(0.3, 0.55, 0.85), vec3(0.72, 0.84, 0.95),
  vec3(0.25, 0.12, 0.35), vec3(0.5, 0.3, 0.66), vec3(0.83, 0.74, 0.92), vec3(0.45, 0.06, 0.12),
  vec3(0.83, 0.15, 0.16), vec3(0.95, 0.42, 0.36), vec3(0.98, 0.78, 0.74), vec3(0.94, 0.46, 0.1),
  vec3(0.98, 0.72, 0.4), vec3(0.98, 0.84, 0.2), vec3(1.0, 0.94, 0.66), vec3(0.06, 0.27, 0.18),
  vec3(0.12, 0.52, 0.3), vec3(0.48, 0.72, 0.24), vec3(0.76, 0.88, 0.5), vec3(0.99, 0.98, 0.94));
/** One dab of pure paint. Those next to it differ, and from afar they give the color asked for. */
vec3 paintFor(vec3 c, vec3 chance) {
  vec3 want = mix(vec3(lum(c)), c, 1.15) + (chance - 0.5) * vec3(0.5, 0.36, 0.56) * u_divide;
  vec3 best = PAINTS[0];
  float least = 1e9;
  for (int i = 0; i < 20; i++) {
    vec3 d = (want - PAINTS[i]) * vec3(0.9, 1.2, 0.8);
    float far = dot(d, d);
    if (far < least) { least = far; best = PAINTS[i]; }
  }
  return mix(c, best, min(1.0, 0.25 + u_divide));
}
vec4 dots(vec2 p, vec4 under, float s, float seed, float need) {
  vec2 base = floor(p / s);
  float top = -1.0;
  vec4 c = under;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 id = base + vec2(x, y), j = hash2(id + seed * 13.0);
    vec2 at = (id + 0.5 + (j - 0.5) * 0.7) * s, d = p - at;
    float r = s * (0.36 + 0.13 * hash(id + seed + 4.0));
    if (dot(d, d) > r * r * 1.7) continue;
    float order = hash(id + seed * 3.0 + 40.0);
    if (order < top) continue;
    // A touch of the brush is round, but never quite.
    float wobble = (noise(d / s * 3.0 + j * 50.0) - 0.5) * s * 0.16, cover = inside(length(d) + wobble - r);
    if (cover <= 0.0) continue;
    vec3 there = area(at, s * 0.8);
    if (need > 0.0 && distance(there, area(at, s * 3.5)) < need * (0.5 + j.x)) continue;
    vec3 tone = paintFor(there, vec3(hash(id + seed * 5.0), hash(id + seed * 7.0 + 21.0), hash(id + seed * 11.0 + 71.0)));
    // Paint is a little thicker at the rim, where the brush was lifted.
    tone *= 0.97 + 0.07 * smoothstep(r * 0.4, r, length(d - r * 0.15));
    top = order;
    c = mix(c, vec4(tone, 1.0), cover);
  }
  return c;
}
vec3 shade(vec2 p) {
  float s = u_size;
  // Thin paint in the same color on a warm canvas shows between the dots.
  vec3 ground = mix(vec3(0.94, 0.9, 0.8), area(p, s * 3.0), 0.45);
  float weave = 0.5 + 0.25 * sin(p.x * 2.1) + 0.25 * sin(p.y * 2.1);
  vec4 c = vec4(ground * (0.95 + 0.05 * weave), 0.0);
  c = dots(p, c, s * 1.35, 1.0, 0.0);
  c = dots(p + 0.4 * s, c, s, 2.0, 0.0);
  c = dots(p + 0.7 * s, c, s * 0.95, 4.0, 0.0);
  // Outlines are gone over with finer dots.
  c = dots(p + 0.2 * s, c, max(s * 0.6, 2.0), 3.0, 0.1);
  return c.rgb;
}`,optionTypes:{size:{type:G,range:[2,24],step:.5,default:7,label:`Dot size`,desc:`Distance between dots in pixels`},divide:{type:G,range:[0,1],step:.05,default:.6,label:`Color division`,desc:`How far the colors of neighboring dots are apart`}}}),{optionTypes:S6,defaults:C6}=x6;var w6=V(x6);const T6=`${ve}
/** The direction of whirls that do not depend on the picture. */
vec2 whirl(vec2 p) {
  vec2 q = p / (u_size * 14.0), id = floor(q), d = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 i = id + vec2(x, y), r = q - i - hash2(i + 5.0);
    if (dot(r, r) > 2.2) continue;
    float side = hash(i + 9.0) < 0.5 ? -1.0 : 1.0;
    d += vec2(-r.y, r.x) * side * exp(-dot(r, r) * 2.2);
  }
  return d + vec2(0.12, 0.03);
}
vec4 layer(vec2 p, vec4 under, float w, float seed) {
  float cell = w * 1.15, reach = w * 2.1;
  vec2 base = floor(p / cell);
  vec4 sum = vec4(0.0);
  float total = 0.0, cover = 0.0;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 id = base + vec2(x, y), j = hash2(id + seed * 17.0);
    vec2 at = (id + 0.1 + 0.8 * j) * cell;
    if (dot(p - at, p - at) > (reach + w) * (reach + w)) continue;
    float own = hash(id + seed * 5.3 + 11.0), life = fract(u_time * 0.35 + own);
    vec4 f = flowAt(at);
    vec2 w2 = whirl(at), twice = f.rg * 2.0 - 1.0;
    float a = atan(w2.y, w2.x);
    vec2 t = normalize(mix(vec2(cos(2.0 * a), sin(2.0 * a)), twice, clamp(f.b * 2.2 - u_swirl * 0.8, 0.0, 1.0)) + 1e-4);
    vec2 dir = vec2(cos(0.5 * atan(t.y, t.x)), sin(0.5 * atan(t.y, t.x)));
    if (dot(dir, w2) < 0.0) dir = -dir;
    float moving = step(0.0001, abs(u_speed));
    vec2 d = p - at - dir * (life - 0.5) * w * 0.9 * moving;
    vec2 q = vec2(dot(d, dir), dot(d, vec2(-dir.y, dir.x)));
    if (length(vec2(q.x / reach, q.y / (w * 0.4))) > 1.3) continue;
    float hair = noise(vec2(q.x / w * 0.6 + own * 40.0, q.y / w * 5.0 + own * 9.0));
    float c = clamp((1.0 - length(vec2(q.x / reach, q.y / (w * 0.4))) - 0.2 * hair) * w * 0.5 + 0.5, 0.0, 1.0);
    c *= mix(1.0, smoothstep(0.0, 0.2, life) * smoothstep(1.0, 0.8, life), moving);
    if (c <= 0.004) continue;
    vec3 tone = dab(at, w * 0.5);
    float l = lum(tone);
    tone = max(mix(vec3(l), tone, 1.0 + 0.7 * u_color), 0.0);
    // Dark strokes lean to blue and light ones to yellow, side by side.
    float turn_ = hash(id + 3.1) - 0.5;
    tone += u_color * (vec3(0.16, 0.12, -0.12) * smoothstep(0.35, 0.9, l) + vec3(-0.06, -0.01, 0.13) * smoothstep(0.55, 0.1, l));
    tone *= 1.0 + turn_ * 0.5;
    float z = c * exp(10.0 * hash(id + seed * 3.7 + 29.0));
    sum += vec4(tone, 0.3 + 0.5 * hair + 0.2 * smoothstep(0.5, 0.0, abs(q.y / w))) * z;
    total += z;
    cover = max(cover, c);
  }
  return total > 0.0 ? mix(under, sum / total, cover) : under;
}
vec3 shade(vec2 p) {
  vec4 c = vec4(dab(p, u_size) * vec3(0.3, 0.38, 0.52) + vec3(0.0, 0.01, 0.05), 0.1);
  c = layer(p, c, u_size * 1.3, 1.0);
  c = layer(p, c, u_size * 0.85, 2.0);
  high = c.a;
  return c.rgb;
}`,E6=`${t}
vec3 finish(vec2 p) { return litPaint(p, u_relief, u_relief * 0.6); }`,eb=vt({name:`Starry Swirls`,description:`Short curling strokes that stream round the shapes and through the sky like Van Gogh's`,shader:T6,finish:E6,flow:!0,animated:!0,optionTypes:{size:{type:G,range:[3,24],step:.5,default:7,label:`Stroke width`,desc:`Width of a stroke in pixels`},swirl:{type:G,range:[0,1],step:.05,default:.5,label:`Whirls`,desc:`How far the whirls take over from the shapes`},color:{type:G,range:[0,1],step:.05,default:.6,desc:`How strong the blues and yellows are`},relief:{type:G,range:[0,1],step:.05,default:.2,desc:`How much the light picks out the paint`},speed:{type:G,range:[0,3],step:.1,default:.5,rate:!0,desc:`How fast the strokes stream along`}}}),{optionTypes:tb,defaults:nb}=eb;var rb=V(eb);export{ug as $,li as $t,_y as A,gu as At,s0 as B,ac as Bt,y2 as C,bd as Ct,t2 as D,rd as Dt,c2 as E,sd as Et,lv as F,al as Ft,e1 as G,_o as Gt,t0 as H,ss as Ht,tv as I,el as It,i_ as J,ua as Jt,y_ as K,ba as Kt,C0 as L,Sc as Lt,ey as M,Tl as Mt,Cv as N,_l as Nt,Ty as O,Tu as Ot,_v as P,ll as Pt,_g as Q,pi as Qt,y0 as R,_c as Rt,S2 as S,wd as St,p2 as T,pd as Tt,y1 as U,es as Ut,i0 as V,Ts as Vt,s1 as W,So as Wt,xg as X,Ei as Xt,Sg as Y,ia as Yt,bg as Z,hi as Zt,h4 as _,Cf as _t,d6 as a,ir as an,ch as at,r4 as b,sf as bt,E3 as c,vm as ct,m3 as d,tm as dt,Sr as en,dg as et,u3 as f,Sp as ft,y4 as g,tp as gt,C4 as h,op as ht,h6 as i,Ce as in,ph as it,oy as j,ru as jt,Sy as k,xu as kt,S3 as l,dm as lt,e3 as m,dp as mt,w6 as n,cn as nn,eg as nt,s6 as o,Tn as on,ah as ot,o3 as p,_p as pt,f_ as q,pa as qt,b6 as r,pr as rn,xh as rt,r6 as s,Cm as st,rb as t,at as tn,og as tt,v3 as u,om as ut,d4 as v,_f as vt,g2 as w,hd as wt,E2 as x,nf as xt,s4 as y,ff as yt,p0 as z,fc as zt};