import{$t as i,An as o,Bt as e,Cr as t,Ct as n,Dn as a,Dt as r,En as s,F as c,Gt as l,H as u,Hn as d,Ht as f,It as p,J as m,Jn as h,Kt as g,L as _,Mn as v,Mr as y,Nn as b,On as x,Or as S,P as C,Pn as w,Pr as T,Pt as E,Qt as D,Rn as O,Rt as ee,St as k,T as A,Tr as j,Un as M,Ut as N,Vt as P,Wt as te,Xt as F,Y as ne,Yt as I,Zt as L,_ as re,_n as R,_r as ie,b as ae,br as z,cn as oe,cr as se,dr as ce,dt as le,en as B,et as ue,fn as V,ft as de,g as fe,gn as H,gr as pe,gt as U,h as me,hr as he,ht as W,jn as ge,kn as _e,lt,mt,nn,on as G,or,pn,pt,qt as K,rn as q,sr,tt,ur,v as et,vr,vt,w as rt,wn as J,wr as Y,x as it,xt,y as ot,yr as X,yt,z as yn,zn as ve,zt as Z}from"./filter-core-Bzknmn-i.js";import{$n as ut,$t as dt,An as bn,Dn as Ce,En,Fn as ht,In as gt,It as _t,Lt as nt,Mn as Sn,Nn as bt,On as at,Pn as St,Qt as Ct,Rt as wt,Tn,Yn as Et,_r,cr,dr,en,gr,hr,jn as sn,kn as cn,lr,mr,nr,pr,sr as Se,tr,ur as hn,vr as gn,yr,zt as vn}from"./filters-a-f-Dz6Q3u3M.js";import{ct,ft,pt as xn,st}from"./filters-g-m-BHhlwkJQ.js";var Cn={},wn={},Tt=U({name:`None`,func:e=>V(e,!0),options:wn,optionTypes:Cn,defaults:wn,noGL:`Passthrough — no pixel work to accelerate.`,noWASM:`Passthrough — no pixel work to accelerate.`}),ye={PAL:`PAL`,SECAM:`SECAM`},er=(e,t)=>{let n=Number(e);return Math.max(1,Math.min(30,Number.isFinite(n)?n:t))},mn={system:{type:t,options:[{name:`PAL B/G — 625/50`,value:ye.PAL},{name:`SECAM L — 625/50`,value:ye.SECAM}],default:ye.PAL,desc:`BT.1700 composite color system`},chromaBandwidth:{type:j,range:[.1,1.3],step:.05,default:.65,desc:`Decoded chroma bandwidth in MHz`},lumaBandwidth:{type:j,range:[2,6],step:.1,default:5,desc:`Decoded luminance bandwidth in MHz`},phaseError:{type:j,range:[-45,45],step:.5,default:8,desc:`PAL subcarrier phase error in degrees; alternating phase exposes delay-line cancellation`},tuningError:{type:j,range:[-1,1],step:.01,default:.08,desc:`SECAM FM discriminator mistuning or PAL burst-reference error`},delayLine:{type:X,default:!0,desc:`Use the one-line chroma delay required by PAL/SECAM decoders`},crossColor:{type:j,range:[0,1],step:.01,default:.16,desc:`Luma energy misidentified as chroma near the color subcarrier`},crossLuma:{type:j,range:[0,1],step:.01,default:.1,desc:`Residual chroma subcarrier pattern visible in luminance`},channelNoise:{type:j,range:[0,1],step:.01,default:.03,desc:`Composite channel noise before color decoding`},interlace:{type:X,default:!0,desc:`Render the alternating 50-field 625-line scan structure`},randomSeed:{type:j,range:[0,9999],step:1,default:625,desc:`Deterministic channel noise seed`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:25,desc:`Preview field rate`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Advance field phase and channel noise`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,er(r.animSpeed,25))}},palette:{type:Y,default:E,desc:`Optional output palette quantization`}},dn={system:mn.system.default,chromaBandwidth:mn.chromaBandwidth.default,lumaBandwidth:mn.lumaBandwidth.default,phaseError:mn.phaseError.default,tuningError:mn.tuningError.default,delayLine:mn.delayLine.default,crossColor:mn.crossColor.default,crossLuma:mn.crossLuma.default,channelNoise:mn.channelNoise.default,interlace:mn.interlace.default,randomSeed:mn.randomSeed.default,animSpeed:mn.animSpeed.default,palette:{...mn.palette.default,options:{levels:256}}},rr=`#version 300 es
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
`,ir=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},ar=U({name:`PAL / SECAM`,func:(e,t=dn)=>{let n=e.width,r=e.height;if(n<1||r<1)return e;let i=+(String(t.system)===ye.SECAM),a=ir(t.chromaBandwidth,dn.chromaBandwidth,.1,1.3),o=ir(t.lumaBandwidth,dn.lumaBandwidth,2,6),s=Math.max(.35,1.3/a),c=Math.max(.35,3.8/o),l=ir(t.phaseError,dn.phaseError,-45,45),u=ir(t.tuningError,dn.tuningError,-1,1),d=ir(t.crossColor,dn.crossColor,0,1),f=ir(t.crossLuma,dn.crossLuma,0,1),m=ir(t.channelNoise,dn.channelNoise,0,1),h=ir(t.randomSeed,dn.randomSeed,0,9999),g=Math.max(0,Math.floor(ir(t._frameIndex,0,0,2**53-1))),_=t.palette??dn.palette,v=xt({source:e,width:n,height:r,key:`pal-secam-bt1700`,fragmentShader:rr,uniformNames:[`u_system`,`u_chromaRadius`,`u_lumaRadius`,`u_phaseError`,`u_tuningError`,`u_delayLine`,`u_crossColor`,`u_crossLuma`,`u_noise`,`u_seed`,`u_frame`,`u_interlace`],setUniforms:(e,n)=>{e.uniform1i(n.u_system,i),e.uniform1f(n.u_chromaRadius,s),e.uniform1f(n.u_lumaRadius,c),e.uniform1f(n.u_phaseError,l*Math.PI/180),e.uniform1f(n.u_tuningError,u),e.uniform1f(n.u_delayLine,t.delayLine===!1?0:1),e.uniform1f(n.u_crossColor,d),e.uniform1f(n.u_crossLuma,f),e.uniform1f(n.u_noise,m),e.uniform1f(n.u_seed,h),e.uniform1f(n.u_frame,g%256),e.uniform1f(n.u_interlace,t.interlace===!1?0:1)}});if(!v)return e;let y=Z(_),b=y?v:p(v,n,r,_);return J(`PAL / SECAM`,`WebGL2`,`${i===1?ye.SECAM:ye.PAL} 625/50${y?``:`+palettePass`}`),b??e},optionTypes:mn,options:dn,defaults:dn,description:`BT.1700 PAL/SECAM composite modulation, delay-line decoding, bandwidth and channel faults`,temporal:!0,requiresGL:!0}),xe={autoIris:{type:X,default:!0,desc:`Meter the center 40% of the frame, matching the camera's automatic iris region`},exposure:{type:j,range:[-2,2],step:.05,default:0,desc:`Manual exposure compensation in stops, applied around the automatic iris`},contrast:{type:j,range:[.5,2.5],step:.05,default:1.25,desc:`Monochrome video contrast after CCD exposure and AGC`},signalBandwidth:{type:j,range:[.25,1],step:.05,default:.5,desc:`Luma bandwidth relative to the 180 kHz pixel stream; 0.5 matches the documented 90 kHz low-pass filter`},cassetteNoise:{type:j,range:[0,.3],step:.01,default:.055,desc:`Deterministic FM cassette grain added at the recorded signal stage`},dropout:{type:j,range:[0,.15],step:.005,default:.012,desc:`Probability of short horizontal tape signal losses per CCD capture`},tracking:{type:j,range:[0,6],step:.1,default:.7,desc:`Horizontal line displacement from cassette transport instability, in sensor pixels`},animSpeed:{type:j,rate:!0,range:[15,60],step:1,default:30,desc:`Preview rate; the 15 Hz CCD cadence is retained exactly at any selected rate`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Run the 15 Hz CCD and cassette transport`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,Number(r.animSpeed)||30)}}},we={autoIris:xe.autoIris.default,exposure:xe.exposure.default,contrast:xe.contrast.default,signalBandwidth:xe.signalBandwidth.default,cassetteNoise:xe.cassetteNoise.default,dropout:xe.dropout.default,tracking:xe.tracking.default,animSpeed:xe.animSpeed.default},tn=`#version 300 es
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
`,ln=null,Ee=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},be=U({history:{prevOutput:!0},name:`PXL-2000`,func:(e,t=we)=>{let n=I();if(!n||e.width<1||e.height<1)return e;let{gl:r,canvas:a}=n;ln??=i(r,tn,[`u_source`,`u_history`,`u_res`,`u_haveHistory`,`u_newCapture`,`u_autoIris`,`u_exposure`,`u_contrast`,`u_bandwidth`,`u_noise`,`u_dropout`,`u_tracking`,`u_capture`]);let o=K(r,`pxl-2000:source`,e.width,e.height),s=K(r,`pxl-2000:history`,e.width,e.height);G(r,o,e);let c=t._prevOutput??null,u=t._isAnimating!==!1&&c?.length===e.width*e.height*4;u&&(r.bindTexture(r.TEXTURE_2D,s.tex),r.texSubImage2D(r.TEXTURE_2D,0,0,0,e.width,e.height,r.RGBA,r.UNSIGNED_BYTE,c));let d=Math.max(0,Math.floor(Number(t._frameIndex)||0)),f=Ee(t.animSpeed,we.animSpeed,15,60),p=Et(d,f);q(a,e.width,e.height);let m=F(r);l(r,null,e.width,e.height,ln,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,o.tex),r.uniform1i(ln?.uniforms.u_source??null,0),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,u?s.tex:o.tex),r.uniform1i(ln?.uniforms.u_history??null,1),r.uniform2f(ln?.uniforms.u_res??null,e.width,e.height),r.uniform1i(ln?.uniforms.u_haveHistory??null,+!!u),r.uniform1i(ln?.uniforms.u_newCapture??null,+!!p.newCapture),r.uniform1i(ln?.uniforms.u_autoIris??null,t.autoIris===!1?0:1),r.uniform1f(ln?.uniforms.u_exposure??null,Ee(t.exposure,we.exposure,-2,2)),r.uniform1f(ln?.uniforms.u_contrast??null,Ee(t.contrast,we.contrast,.5,2.5)),r.uniform1f(ln?.uniforms.u_bandwidth??null,Ee(t.signalBandwidth,we.signalBandwidth,.25,1)),r.uniform1f(ln?.uniforms.u_noise??null,Ee(t.cassetteNoise,we.cassetteNoise,0,.3)),r.uniform1f(ln?.uniforms.u_dropout??null,Ee(t.dropout,we.dropout,0,.15)),r.uniform1f(ln?.uniforms.u_tracking??null,Ee(t.tracking,we.tracking,0,6)),r.uniform1f(ln?.uniforms.u_capture??null,p.captureIndex%256)},m);let h=B(a,e.width,e.height);return h?(J(`PXL-2000`,`WebGL2`,`120x90 CCD capture ${p.captureIndex} at 15 Hz + FM cassette`),h):e},optionTypes:xe,defaults:we,options:we,description:`Fisher-Price PXL-2000: 120×90 monochrome CCD, 15 Hz ping-pong capture, 90 kHz luma, and FM cassette defects`,requiresGL:!0,temporal:!0,autoAnimate:!0,autoAnimateFps:30}),fr={threshold:{type:j,range:[0,1],step:.01,default:.46,desc:`Luminance needed to address a gas-discharge cell`},dither:{type:j,range:[0,1],step:.01,default:.38,desc:`Ordered 4×4 threshold modulation used to translate continuous tones into bistable cells`},dotBloom:{type:j,range:[0,2],step:.05,default:.85,desc:`Orange-neon halo surrounding each addressed electrode intersection`},electrodeGrid:{type:j,range:[0,1],step:.05,default:.28,desc:`Visibility of the fine 512×512 horizontal and vertical electrode structure`},glassTint:{type:j,range:[0,1],step:.05,default:.42,desc:`Warm reflected light in the translucent glass panel`},microficheUnderlay:{type:j,range:[0,.8],step:.05,default:0,desc:`Optional color-image underlay, recalling PLATO's rear-projected microfiche overlay`},invert:{type:X,default:!1,desc:`Address dark source regions instead of bright regions`}},fn={threshold:fr.threshold.default,dither:fr.dither.default,dotBloom:fr.dotBloom.default,electrodeGrid:fr.electrodeGrid.default,glassTint:fr.glassTint.default,microficheUnderlay:fr.microficheUnderlay.default,invert:fr.invert.default},un=`#version 300 es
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
`,on=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},an=U({name:`PLATO Plasma`,func:(e,t=fn)=>{let n=xt({source:e,width:e.width,height:e.height,key:`plato-plasma:v1`,fragmentShader:un,uniformNames:[`u_threshold`,`u_dither`,`u_bloom`,`u_grid`,`u_glass`,`u_underlay`,`u_invert`],setUniforms:(e,n)=>{e.uniform1f(n.u_threshold,on(t.threshold,fn.threshold,0,1)),e.uniform1f(n.u_dither,on(t.dither,fn.dither,0,1)),e.uniform1f(n.u_bloom,on(t.dotBloom,fn.dotBloom,0,2)),e.uniform1f(n.u_grid,on(t.electrodeGrid,fn.electrodeGrid,0,1)),e.uniform1f(n.u_glass,on(t.glassTint,fn.glassTint,0,1)),e.uniform1f(n.u_underlay,on(t.microficheUnderlay,fn.microficheUnderlay,0,.8)),e.uniform1i(n.u_invert,+(t.invert===!0))}});return n?(J(`PLATO Plasma`,`WebGL2`,`512x512 bistable neon-gas electrode grid`),n):e},optionTypes:fr,defaults:fn,options:fn,description:`Control Data PLATO CC546: a square 512×512 bistable orange-neon plasma panel with optional microfiche underlay`,requiresGL:!0}),rn=yt({name:`Strobe`,description:`Flash a color on the show clock. Can trigger photosensitive reactions.`,animated:!0,clock:!0,optionTypes:{period:{type:j,range:[.5,16],step:.5,default:2,desc:`Beats per pulse. Fast pulses skip cycles to fit the flash limit.`},width:{type:j,range:[.05,.9],step:.01,default:.15,desc:`Part of a cycle lit`},amount:{type:j,range:[0,1],step:.01,default:.45,desc:`Flash strength. Avoid flashing for sensitive audiences.`},light:{type:z,default:[255,255,255,255],desc:`Flash color`}},shader:`vec3 shade(vec2 p){
   float phase=fract(u_beats/max(0.5,u_period));
   return mix(src(p),u_light,phase<u_width?u_amount:0.0);
 }`}),Te={program:{type:S,desc:`Custom JavaScript code run per pixel`,default:`// Eval'd JS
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
a = 255;`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},_n={program:Te.program.default,palette:Te.palette.default};y({kind:`Program`,text:_n.program});var br=U({name:`Program`,func:(e,t=_n)=>{let{program:n,palette:r}=t;if(!T({kind:`Program`,text:n}))return e;let i=V(e,!1),a=e.getContext(`2d`),o=i.getContext(`2d`);if(!a||!o)return e;let s=a.getImageData(0,0,e.width,e.height).data,c=e.width,l=e.height,u;try{u=Function(`r`,`g`,`b`,`a`,`i`,`p`,`w`,`h`,`x`,`y`,`buf`,`palette`,`${n}
return [r, g, b, a];`)}catch(t){return console.error(t),e}e:for(let e=0;e<c;e+=1)for(let t=0;t<l;t+=1){let n=R(e,t,c),i=[s[n],s[n+1],s[n+2],s[n+3]],a=i[0],o=i[1],d=i[2],f=i[3];try{[a,o,d,f]=u(a,o,d,f,n,i,c,l,e,t,s,r)}catch(e){console.error(e);break e}let p=O(r,[a,o,d,f],r.options);H(s,n,p[0],p[1],p[2],p[3])}return o.putImageData(new ImageData(s,i.width,i.height),0,0),i},optionTypes:Te,options:_n,defaults:_n,noGL:`Runs arbitrary user-typed JavaScript per pixel via eval — can't lower to GLSL.`,noWASM:`Arbitrary user-typed JavaScript per pixel — stays on the JS engine.`}),xr=`#version 300 es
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
`,Sr=null,Cr=(e,t,n,r,a,o=!1)=>{let s=I();if(!s)return null;let{gl:c,canvas:u}=s,d=(e=>Sr||={prog:i(e,xr,[`u_source`,`u_res`,`u_downRes`,`u_linearize`])})(c),f=F(c);q(u,t,n);let p=K(c,`pixelate:source`,t,n);return G(c,p,e),l(c,null,t,n,d.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(d.prog.uniforms.u_source,0),c.uniform2f(d.prog.uniforms.u_res,t,n),c.uniform2f(d.prog.uniforms.u_downRes,Math.max(1,r),Math.max(1,a)),c.uniform1i(d.prog.uniforms.u_linearize,+!!o)},f),B(u,t,n)},wr={scale:{type:j,range:[.01,1],step:.01,default:.25,desc:`Downscale factor for both axes (smaller = bigger pixels)`},scaleXOverride:{type:j,range:[0,1],step:.01,default:0,desc:`Override horizontal scale (0 = use main scale)`},scaleYOverride:{type:j,range:[0,1],step:.01,default:0,desc:`Override vertical scale (0 = use main scale)`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},Tr={scale:wr.scale.default,scaleXOverride:wr.scaleXOverride.default,scaleYOverride:wr.scaleYOverride.default,palette:{...wr.palette.default,options:{levels:256}}},Er=U({name:`Pixelate`,func:(e,t=Tr)=>{let{scale:n,scaleXOverride:r,scaleYOverride:i,palette:a}=t,o=e.width,s=e.height,c=r||n,l=i||n,u=Cr(e,o,s,Math.max(1,Math.floor(o*c)),Math.max(1,Math.floor(s*l)),t._linearize);if(!u)return e;let d=Z(a),f=u;return d||(f=p(u,o,s,a)),J(`Pixelate`,`WebGL2`,`scale=${c}x${l}${d?``:`+palette`}`),f??e},options:Tr,optionTypes:wr,defaults:Tr,requiresGL:!0}),ei={COLUMN:`COLUMN`,ROW:`ROW`,CIRCULAR:`CIRCULAR`,SPIRAL:`SPIRAL`,SPIRAL_CUT:`SPIRAL_CUT`,DIAGONAL_TOP_RIGHT:`DIAGONAL_TOP_RIGHT`},ti={ASCENDING:`ASCENDING`,DESCENDING:`DESCENDING`},ni={LUMINANCE:`LUMINANCE`,RGBA:`RGBA`,GBRA:`GBRA`,BGRA:`BGRA`,HSVA:`HSVA`,VSHA:`VSHA`,SVHA:`SVHA`,LABA:`LABA`,ABLA:`ABLA`,BALA:`BALA`},ri={[ni.RGBA]:[0,1,2],[ni.GBRA]:[1,2,0],[ni.BGRA]:[2,1,0],[ni.HSVA]:[0,1,2],[ni.SVHA]:[1,2,0],[ni.VSHA]:[2,1,0],[ni.LABA]:[0,1,2],[ni.ABLA]:[1,2,0],[ni.BALA]:[2,1,0]},ii=(e,t,n,r,i)=>{let a=ri[r];if(!a){let e=new Float64Array(n);for(let r=0;r<n;r+=1)e[r]=t[r]*i;return[e]}let o=r===ni.HSVA||r===ni.SVHA||r===ni.VSHA?b:r===ni.LABA||r===ni.ABLA||r===ni.BALA?w:null;if(!o){let[t,r,o]=a,s=new Float64Array(n);for(let a=0,c=0;a<n;a+=1,c+=4)s[a]=(e[c+t]*16777216+e[c+r]*65536+e[c+o]*256+e[c+3])*i;return[s]}let s=new Int32Array(65536).fill(-1),c=new Float64Array(3<<16),l=[0,1,2,3].map(()=>new Float64Array(n)),[u,d,f,p]=l;for(let t=0,r=0;t<n;t+=1,r+=4){let n=e[r]<<16|e[r+1]<<8|e[r+2],l=Math.imul(n,0x9e3779b1)>>>16;if(s[l]!==n){s[l]=n;let t=o([e[r],e[r+1],e[r+2],255]);for(let e=0;e<3;e+=1)c[l*3+e]=t[a[e]]*i}u[t]=c[l*3],d[t]=c[l*3+1],f[t]=c[l*3+2],p[t]=e[r+3]*i}return l},ai=e=>t=>{let{w:n,h:r}=t,i=n*r,a=t.x+Math.floor(n/2),o=t.y+Math.floor(r/2),s=0,c=0,l=0,u=-1,d=0,f=0,p=2*Math.max(n,r)+2,m=p*p;return()=>{for(;d<i&&f<m;){let t=a+s,i=o+c,p=t>=0&&i>=0&&t<n&&i<r,m=s===c||s<0&&s===-c||s>0&&s===1-c;if(m){let e=l;l=-u,u=e}if(s+=l,c+=u,f+=1,p)return d+=1,{x:t,y:i,i:R(t,i,n),w:n,h:r,wrapX:!1,wrapY:!1,endInterval:e&&m}}return null}},oi=e=>{let{w:t,h:n}=e,r=t/2,i=n/2,a=Math.ceil(Math.sqrt(r*r+i*i)),o=[];for(let e=0;e<n;e++)for(let n=0;n<t;n++){let t=n-r,a=e-i,s=Math.sqrt(t*t+a*a);o.push({x:n,y:e,r:s})}o.sort((e,t)=>{let n=e.r-t.r;return Math.abs(n)>.5?n:Math.atan2(e.y-i,e.x-r)-Math.atan2(t.y-i,t.x-r)});let s=0,c=Math.max(1,a/Math.min(t,n)*3);return()=>{if(s>=o.length)return null;let e=o[s],r=R(e.x,e.y,t),i=s+1<o.length?o[s+1]:null,a=!i||Math.floor(i.r/c)!==Math.floor(e.r/c);return s++,{x:e.x,y:e.y,i:r,w:t,h:n,wrapX:!1,wrapY:!1,endInterval:a}}},si={[ei.ROW]:e=>{let{x:t,y:n}=e,{w:r,h:i}=e,a=!1;return()=>{if(a)return null;let e=t===r-1,o={x:t,y:n,i:R(t,n,r),w:r,h:i,wrapX:e,wrapY:!1,endInterval:e};return(t+=1)>=r&&(t=0,n+=1),a=n>=i,o}},[ei.COLUMN]:e=>{let{x:t,y:n}=e,{w:r,h:i}=e,a=!1;return()=>{if(a)return null;let e=n===i-1,o={x:t,y:n,i:R(t,n,r),w:r,h:i,wrapX:!1,wrapY:e,endInterval:e};return(n+=1)>=i&&(n=0,t+=1),a=t>=r,o}},[ei.CIRCULAR]:oi,[ei.SPIRAL_CUT]:ai(!0),[ei.SPIRAL]:ai(!1),[ei.DIAGONAL_TOP_RIGHT]:e=>{let{x:t,y:n,i:r}=e,{w:i,h:a}=e,o=!1,s=t,c=n;return()=>{if(o)return null;let e=n===0,l=t===i-1,u={x:t,y:n,i:r,w:i,h:a,wrapX:l,wrapY:e,endInterval:e||l};return t===i-1||n===0?c>=a-1?(t=s+=1,n=a-1):(n=c+=1,t=0):(t+=1,--n),r=R(t,n,i),o=t===i-1&&n===a-1||t>=i,u}}},ci={direction:{type:t,options:[{name:`Row`,value:ei.ROW},{name:`Column`,value:ei.COLUMN},{name:`Circular`,value:ei.CIRCULAR},{name:`Spiral`,value:ei.SPIRAL},{name:`Spiral (non-continuous)`,value:ei.SPIRAL_CUT},{name:`Diagonal (top-right)`,value:ei.DIAGONAL_TOP_RIGHT}],default:ei.COLUMN,desc:`Pixel traversal direction for sorting`},sortDirection:{type:t,options:[{name:`Ascending`,value:ti.ASCENDING},{name:`Descending`,value:ti.DESCENDING}],default:ti.ASCENDING,desc:`Sort order — light-to-dark or dark-to-light`},comparator:{type:t,options:[{name:`RGBA`,value:ni.RGBA},{name:`GBRA`,value:ni.GBRA},{name:`BGRA`,value:ni.BGRA},{name:`HSVA`,value:ni.HSVA},{name:`SVHA`,value:ni.SVHA},{name:`VSHA`,value:ni.VSHA},{name:`LABA`,value:ni.LABA},{name:`ABLA`,value:ni.ABLA},{name:`BALA`,value:ni.BALA},{name:`Luminance`,value:ni.LUMINANCE}],default:ni.LUMINANCE,desc:`Color space / channel priority for sorting`},sortPixelLuminanceAbove:{type:j,range:[0,255],step:.5,default:50,desc:`Only sort pixels brighter than this`},sortPixelLuminanceBelow:{type:j,range:[0,255],step:.5,default:200,desc:`Only sort pixels darker than this`},sortPixelLuminanceChangeAbove:{type:j,range:[-255,255],step:1,default:-255,desc:`Min luminance delta to start a sort interval`},sortPixelLuminanceChangeBelow:{type:j,range:[-255,255],step:1,default:255,desc:`Max luminance delta to start a sort interval`},extraIntervalStartChance:{type:j,range:[0,1],step:.01,default:0,desc:`Chance for pixels outside the luminance gates to join or start sortable spans`},seed:{type:j,range:[0,9999],step:1,default:3141,desc:`Deterministic seed for additional span starts`},maxIntervalSize:{type:j,range:[0,5e3],step:1,default:0,desc:`Max sorted run length — 0 = unlimited`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`},linearLuminance:{type:X,default:!1,desc:`Use linear-light luminance instead of sRGB`}},li={direction:ci.direction.default,sortDirection:ci.sortDirection.default,comparator:ci.comparator.default,palette:{...ci.palette.default,options:{levels:256}},linearLuminance:ci.linearLuminance.default,sortPixelLuminanceAbove:ci.sortPixelLuminanceAbove.default,sortPixelLuminanceBelow:ci.sortPixelLuminanceBelow.default,sortPixelLuminanceChangeAbove:ci.sortPixelLuminanceChangeAbove.default,sortPixelLuminanceChangeBelow:ci.sortPixelLuminanceChangeBelow.default,extraIntervalStartChance:ci.extraIntervalStartChance.default,seed:ci.seed.default,maxIntervalSize:ci.maxIntervalSize.default},ui=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},di=null,fi=(e,t,n)=>{let r=[e,t,n].join();if(di?.key===r)return di.path;let i=new Int32Array(t*n),a=0,o=si[e]({i:0,x:0,y:0,w:t,h:n});for(let e=o();e;e=o())i[a++]=e.endInterval?~(e.i/4):e.i/4;return(di={key:r,path:i.subarray(0,a)}).path},pi=U({name:`Pixelsort`,func:(e,t=li)=>{let{direction:n=li.direction,sortDirection:r=li.sortDirection,comparator:i=li.comparator,sortPixelLuminanceAbove:o=li.sortPixelLuminanceAbove,sortPixelLuminanceBelow:s=li.sortPixelLuminanceBelow,sortPixelLuminanceChangeAbove:c=li.sortPixelLuminanceChangeAbove,sortPixelLuminanceChangeBelow:l=li.sortPixelLuminanceChangeBelow,extraIntervalStartChance:u=li.extraIntervalStartChance,seed:d=li.seed,maxIntervalSize:f=li.maxIntervalSize,palette:p=li.palette,linearLuminance:h=li.linearLuminance}=t,g=ui(Number.isFinite(d)?Math.round(d):li.seed),_=Number.isFinite(u)?Math.max(0,Math.min(1,u)):li.extraIntervalStartChance,y=Number.isFinite(f)?Math.max(0,Math.floor(f)):li.maxIntervalSize,b=V(e,!1),x=e.getContext(`2d`),S=b.getContext(`2d`);if(!x||!S)return e;let C=x.getImageData(0,0,e.width,e.height).data,w=new Uint32Array(C.buffer,C.byteOffset,C.length/4),T=n===ei.COLUMN,[E,D]=T?[e.height,e.width]:[e.width,e.height],O=T?m(w,new Uint32Array(w.length),D,E):w,[k,A,j]=[0,1,2].map(e=>Float64Array.from({length:256},(t,n)=>{let r=v(0,0,0,1);return r[e]=n,a(r,h)})),M=fi(T?ei.ROW:n,E,D),N=new Uint32Array(M.length),P=new Uint32Array(M.length),te=new Float64Array(M.length),F=new Uint32Array(M.length),I=0,L=0,re=0,R=0;for(let e=0;e<M.length;e+=1){let t=M[e]<0,n=t?~M[e]:M[e],r=O[n],i=(k[r&255]+A[r>>>8&255]+j[r>>>16&255])*(r>>>24),a=e>0?R-i:0;R=i;let u=i>=o&&i<=s&&a>=c&&a<=l||_>0&&g()<_;u&&(P[I]=n,N[I]=r,te[I]=i,I+=1);let d=t||y>0&&I-re>=y;I>re&&(!u||d)&&(F[L++]=I,re=I)}I>re&&(F[L++]=I);let ie=ii(new Uint8ClampedArray(N.buffer,0,I*4),te,I,i,r===ti.ASCENDING?1:-1),ae=new Uint32Array(I);for(let e=0;e<I;e+=1)ae[e]=e;for(let e=0,t=0;e<L;e+=1)ne(ae,t,F[e],ie),t=F[e];let z=ee(e,C,p,t);if(z!==C){let e=new Uint32Array(z.buffer,z.byteOffset,w.length),t=T?m(e,new Uint32Array(w.length),D,E):e;for(let e=0;e<I;e+=1)N[e]=t[P[e]]}for(let e=0;e<I;e+=1)O[P[e]]=N[ae[e]];return T&&m(O,w,E,D),S.putImageData(new ImageData(C,b.width,b.height),0,0),b},optionTypes:ci,options:li,defaults:li,description:`Deterministically sort gated pixel spans by luminance or color-space channel order`,noWASM:`The spans are found and sorted by counting in typed arrays, which takes little longer than reading the picture back, so native code has not much left to save.`,noGL:`Where a pixel lands depends on its whole span, and WebGL2 has no compute shaders to sort one. Counting sort on the CPU is fast enough for video.`}),mi=e=>!!e.second,hi=(e,t)=>({type:j,range:[-.3,1.3],step:.01,default:t,desc:`Where the light is ${e}. Outside 0 to 1 it is beside the picture`}),gi=yt({name:`Relight`,description:`Lights the picture anew with lamps you can move, with shadows and shine`,shape:!0,optionTypes:{lightX:{...hi(`across`,.25),label:`Light across`},lightY:{...hi(`down`,.2),label:`Light down`},lightHeight:{type:j,range:[.02,1.5],step:.01,default:.35,label:`Light distance`,desc:`How far the light is in front of the picture. Close by it grazes the shapes`},lightColor:{type:z,default:[255,214,160],desc:`Color of the light`},brightness:{type:j,range:[0,4],step:.05,default:1.7,desc:`How strong it is`},reach:{type:j,range:[.1,3],step:.05,default:.9,desc:`How far the light carries before it fades`},second:{type:X,default:!0,label:`Second light`,desc:`Another lamp, such as a colored one from behind`},secondX:{...hi(`across`,1.05),label:`Second across`,visibleWhen:mi},secondY:{...hi(`down`,.55),label:`Second down`,visibleWhen:mi},secondColor:{type:z,default:[70,120,255],desc:`Color of the second light`,visibleWhen:mi},secondBrightness:{type:j,range:[0,4],step:.05,default:1,desc:`How strong the second light is`,visibleWhen:mi},ambient:{type:j,range:[0,1],step:.05,default:.3,label:`Room light`,desc:`How much of the picture shows without the lamps`},depth:{type:j,range:[0,3],step:.05,default:1,desc:`How far the shapes stand out`},detail:{type:j,range:[0,1],step:.05,default:.35,desc:`How much the light catches on fine texture`},shadows:{type:j,range:[0,1],step:.05,default:.6,desc:`How dark shadows are`},material:{type:t,options:[{name:`Matte`,value:`MATTE`,desc:`Like paper or plaster.`},{name:`Satin`,value:`SATIN`,desc:`A soft, wide shine.`},{name:`Wet`,value:`WET`,desc:`Small, bright highlights.`},{name:`Metal`,value:`METAL`,desc:`Shines in its own color.`}],default:`SATIN`,desc:`What everything seems to be made of`},surface:{...n,default:k.SHAPE}},shader:`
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
}`}),_i=U(gi),vi=yt({name:`Normal Map`,description:`Shows which way each place faces as colors, for games and 3D programs`,shape:!0,optionTypes:{surface:{...n,default:k.SHAPE},strength:{type:j,range:[.1,4],step:.1,default:1,desc:`How steep the slopes are`},smoothness:{type:j,range:[1,24],step:1,default:4,desc:`Evens out the surface over this many pixels`},detail:{type:j,range:[0,1],step:.05,default:.25,desc:`How much of the fine texture is felt as well`},flipGreen:{type:X,default:!1,label:`DirectX style`,desc:`Turns green around. Unity, Blender and OpenGL want it off, Unreal and DirectX on`}},shader:`
vec3 shade(vec2 p) {
  vec3 n = normalAt(p, u_smoothness, u_strength * 0.5);
  vec2 fine = vec2(lum(src(p + vec2(1.0, 0.0))) - lum(src(p - vec2(1.0, 0.0))),
                   lum(src(p + vec2(0.0, 1.0))) - lum(src(p - vec2(0.0, 1.0))));
  n = normalize(n + vec3(-fine * u_detail * u_strength * 2.0, 0.0));
  // Green is up, but rows count down.
  if (u_flipGreen < 0.5) n.y = -n.y;
  return n * 0.5 + 0.5;
}`}),yi=U(vi),bi=[_r,gr,hr,gn],xi={pattern:{type:t,options:[{name:`Blue noise`,value:_r,desc:`Even grain with no visible grid.`},{name:`Bayer 8×8`,value:gr,desc:`The classic crosshatch, in fine steps.`},{name:`Bayer 4×4`,value:hr,desc:`A coarser crosshatch.`},{name:`Hatch 4×4`,value:gn,desc:`Diagonal lines.`}],default:_r,desc:`The pattern that shades between two colors`},temporalNoise:{type:j,range:[0,1],step:.05,default:0,desc:`Cycle the blue-noise threshold through a low-discrepancy sequence. Higher values trade stillness for smoother tones over time.`,visibleWhen:e=>e.pattern===_r},opticalFlow:{type:X,default:!1,desc:`Refine block motion with subpixel optical flow on textured surfaces.`},scale:{type:j,range:[1,6],step:1,default:1,desc:`Size of the dots in pixels`},stick:{type:j,range:[0,1],step:.05,default:1,desc:`How closely the pattern moves along with what is in the picture. At 0 it stays fixed to the screen. Very fast motion is not followed`},hold:{type:j,range:[0,1],step:.05,default:.35,desc:`How much a color has to change before its dots do. More is calmer, and shows faint changes later`},palette:{type:Y,default:E,desc:`The colors to dither with`}},Si={pattern:xi.pattern.default,temporalNoise:0,opticalFlow:!1,scale:xi.scale.default,stick:xi.stick.default,hold:xi.hold.default,palette:{...xi.palette.default,options:{levels:2}}},Ci=16,wi=12,Ti=`-9999.0`,Ei=`#version 300 es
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
  for (int y = 1; y < ${Ci}; y += 2) for (int x = 1; x < ${Ci}; x += 2) {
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
    float found = miss(block * ${Ci}, by);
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
    for(int y=1;y<${Ci};y+=2)for(int x=1;x<${Ci};x+=2){
      ivec2 p=block*${Ci}+ivec2(x,y),q=p+best;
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
}`,ea=`#version 300 es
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
  if (found.z > 24.0) { fragColor = vec4(0.0, 0.0, ${Ti}, ${Ti}); return; }
  vec2 from = found.xy;
  if (from == vec2(0.0)) { fragColor = vec4(texelFetch(u_carried, block, 0).rg, from); return; }
  // Looks a little beyond the block, so that neighbors that move alike agree.
  const float WIDE = ${Ci/2}.0;
  vec2 low = vec2(block * ${Ci}) + from - WIDE, high = low + ${Ci}.0 + 2.0 * WIDE;
  ivec2 first = ivec2(floor(low / ${Ci}.0));
  vec2 offsets[9];
  float areas[9];
  for (int i = 0; i < 9; i++) {
    ivec2 at = first + ivec2(i % 3, i / 3);
    vec2 corner = vec2(at * ${Ci});
    vec2 shared = max(min(high, corner + ${Ci}.0) - max(low, corner), 0.0);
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
}`,ta=`#version 300 es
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
  vec2 q = p + texelFetch(u_carried, min(ivec2(p) / ${Ci}, textureSize(u_carried, 0) - 1), 0).ba;
  bool inside = all(greaterThanEqual(q, vec2(0.0))) && all(lessThan(q, u_res));
  vec4 was = inside ? texelFetch(u_calmBefore, ivec2(q.x, u_res.y - q.y), 0) : vec4(0.0);
  vec3 off = abs(now.rgb - was.rgb);
  bool isSame = was.a > 0.5 && max(off.r, max(off.g, off.b)) < u_hold * 0.15;
  fragColor = vec4(isSame ? mix(was.rgb, now.rgb, 0.1) : now.rgb, 1.0);
}`,na=`#version 300 es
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
  vec2 offset = texelFetch(u_carried, min(ivec2(p) / ${Ci}, textureSize(u_carried, 0) - 1), 0).rg;
  vec3 color = texelFetch(u_calm, at, 0).rgb;
  vec2 cells = vec2(textureSize(u_threshold, 0));
  vec2 cell = mod(floor((p + offset) / u_scale), cells);
  float threshold = texelFetch(u_threshold, ivec2(cell), 0).r;
  if(u_phase.y>0.0) threshold=fract(threshold + (u_phase.x-0.5)*u_phase.y);
  vec3 c = u_byColor == 1 ? byColor(color, threshold) : byLevel(color, threshold);
  fragColor = vec4(c, source.a);
}`,ra=null,ia=se(()=>({turn:0,size:``,frame:-1}),(e,t)=>void nn(`stableDither:${t}:`)),aa=(e,t)=>{let{thresholdMap:n}=yr(t),r=n.length,i=n[0]?.length??0,a=g(e,`stableDither:pattern:${t}`,i,r);if(!a)return null;let o=new Float32Array(i*r*4);return n.flat().forEach((e,t)=>o.fill(e,t*4,t*4+4)),e.bindTexture(e.TEXTURE_2D,a.tex),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.texSubImage2D(e.TEXTURE_2D,0,0,0,i,r,e.RGBA,e.FLOAT,o),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),a},oa=(e,t,n,r)=>typeof e==`number`&&Number.isFinite(e)?Math.min(r,Math.max(n,e)):t,sa=U({name:`Stable Dither`,func:(e,t=Si)=>{let n=I();if(!n)return e;let{gl:r,canvas:a}=n,{width:o,height:s}=e,c=ia(t),d=ur(t),{settle:p,carry:m,calm:_,dither:v}=(e=>ra??={settle:i(e,Ei,[`u_refine`,`u_field`,`u_source`,`u_previous`,`u_res`]),carry:i(e,ea,[`u_carried`,`u_settled`,`u_stick`,`u_wrap`]),calm:i(e,ta,[`u_source`,`u_carried`,`u_calmBefore`,`u_res`,`u_hold`]),dither:i(e,na,[`u_source`,`u_threshold`,`u_carried`,`u_calm`,`u_res`,`u_phase`,`u_scale`,`u_levels`,`u_byColor`,`u_linearize`,...P])})(r),y=F(r),b=oa(t.stick,Si.stick,0,1),x=oa(t.hold,Si.hold,0,1),S=Math.round(oa(t.scale,1,1,6)),C=64*S,w=bi.includes(t.pattern??``)?t.pattern:Si.pattern,T=t.palette??Si.palette,{levels:E=2,colors:D}=T.options??{},O=ge(T),ee=D?.length?_e(D,256):null,k=!!ee&&!!O&&f(ee,O),A=t._frameIndex??0,j=`${o}x${s}`,M=t._prevInput,N=t._isAnimating!==!1,ne=N&&c.size===j&&A>c.frame&&A-c.frame<=2&&M?.length===o*s*4,L=c.size===j&&A===c.frame&&N;c.size=j,c.frame=A;let re=e=>`stableDither:${d}:${e}`,R=Math.ceil(o/Ci),ie=Math.ceil(s/Ci),ae=e=>g(r,re(`carried${e}`),R,ie),z=e=>g(r,re(`calm${e}`),o,s),oe=L?c.turn:1-c.turn,[se,ce]=[ae(1-oe),ae(oe)],[le,ue]=[z(1-oe),z(oe)],V=aa(r,w);if(!se||!ce||!le||!ue||!V)return e;c.turn=oe;let de=(e,[t,n,i,a])=>{r.bindFramebuffer(r.FRAMEBUFFER,e.fbo),r.clearColor(t,n,i,a),r.clear(r.COLOR_BUFFER_BIT),r.clearColor(0,0,0,0),r.bindFramebuffer(r.FRAMEBUFFER,null)},fe=(e,t,n)=>{r.activeTexture(r.TEXTURE0+e),r.bindTexture(r.TEXTURE_2D,t.tex),r.uniform1i(n,e)};q(a,o,s);let H=K(r,`stableDither:source`,o,s);G(r,H,e);let pe=ne?yn({current:e.getContext(`2d`).getImageData(0,0,o,s).data,previous:M,width:o,height:s,cellSize:Ci,searchRadius:wi,mode:h.LUMA}):null,U=pe&&g(r,`stableDither:settled`,pe.w,pe.h);if(pe&&U){let e=u(r,`stableDither:previous`,M,o,s);l(r,U,pe.w,pe.h,p,()=>{fe(0,pe,p.uniforms.u_field??null),fe(1,H,p.uniforms.u_source??null),fe(2,e,p.uniforms.u_previous??null),r.uniform1i(p.uniforms.u_refine??null,+!!t.opticalFlow),r.uniform2f(p.uniforms.u_res??null,o,s)},y)}return U?l(r,ce,R,ie,m,()=>{fe(0,se,m.uniforms.u_carried??null),fe(1,U,m.uniforms.u_settled??null),r.uniform1f(m.uniforms.u_stick??null,b),r.uniform1f(m.uniforms.u_wrap??null,C)},y):L||(de(ce,[0,0,0,0]),de(se,[0,0,0,0]),de(le,[0,0,0,0])),l(r,ue,o,s,_,()=>{fe(0,H,_.uniforms.u_source??null),fe(1,ce,_.uniforms.u_carried??null),fe(2,le,_.uniforms.u_calmBefore??null),r.uniform2f(_.uniforms.u_res??null,o,s),r.uniform1f(_.uniforms.u_hold??null,x)},y),l(r,null,o,s,v,()=>{let e=v.uniforms;fe(0,H,e.u_source??null),fe(1,V,e.u_threshold??null),fe(2,ce,e.u_carried??null),fe(3,ue,e.u_calm??null),r.uniform2f(e.u_res??null,o,s);let n=N&&w===`BLUE_NOISE_64X64`?oa(t.temporalNoise,0,0,1):0;r.uniform2f(e.u_phase??null,A*.61803398875%1,n),r.uniform1f(e.u_scale??null,S),r.uniform1i(e.u_levels??null,Math.round(oa(E,2,2,256))),r.uniform1i(e.u_linearize??null,+!!t._linearize),r.uniform1i(e.u_byColor??null,+!!k),k&&O&&te(r,e,ee,O)},y),J(`Stable Dither`,`WebGL2`,`${w} ${pe?`following`:`still`}`),B(a,o,s)??e},options:Si,optionTypes:xi,defaults:Si,description:`Dithering for video: the dots move along with the picture and change only when it does`,requiresGL:!0,temporal:!0,history:{prevInput:!0}}),ca=64,la=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform int   u_algo;          // 0 RGB_NEAREST, 1 RGB_APPROX
uniform int   u_linearize;
uniform int   u_count;
uniform vec3  u_palette[${ca}];    // sRGB 0..1
uniform vec3  u_paletteLin[${ca}]; // linearised 0..1

vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}

void main() {
  vec4 src = texture(u_source, v_uv);
  vec3 query = u_linearize == 1 ? srgbToLinear(src.rgb) : src.rgb;

  int best = 0;
  float bestD = 1e20;
  for (int i = 0; i < ${ca}; i++) {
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
  for (int i = 0; i < ${ca}; i++) {
    if (i == best) picked = u_palette[i];
  }
  fragColor = vec4(picked, src.a);
}
`,ua=null,da=e=>{let t=e/255;return t<=.04045?t/12.92:((t+.055)/1.055)**2.4},fa={palette:{type:Y,default:E,desc:`The colors to reduce the picture to`}},pa={palette:{...fa.palette.default,options:{levels:7}}},ma=U({name:`Quantize`,func:(e,t=pa)=>{let{palette:n}=t,r=e.width,a=e.height,o=ge(n),s=n.options?.colors;if(Array.isArray(s)&&s.length>0&&s.length<=ca&&(o===`RGB`||o===`RGB_APPROX`)&&s){let n=I();if(!n)return e;let{gl:c,canvas:u}=n,d=(e=>ua||={q:i(e,la,[`u_source`,`u_algo`,`u_linearize`,`u_count`,`u_palette`,`u_paletteLin`])})(c),f=F(c);q(u,r,a);let p=K(c,`quantize:source`,r,a);G(c,p,e);let m=new Float32Array(192),h=new Float32Array(192);for(let e=0;e<s.length;e++){let t=s[e];m[e*3]=(t[0]??0)/255,m[e*3+1]=(t[1]??0)/255,m[e*3+2]=(t[2]??0)/255,h[e*3]=da(t[0]??0),h[e*3+1]=da(t[1]??0),h[e*3+2]=da(t[2]??0)}l(c,null,r,a,d.q,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(d.q.uniforms.u_source,0),c.uniform1i(d.q.uniforms.u_algo,+(o===`RGB_APPROX`)),c.uniform1i(d.q.uniforms.u_linearize,+!!t._linearize),c.uniform1i(d.q.uniforms.u_count,s.length),c.uniform3fv(d.q.uniforms.u_palette,m),c.uniform3fv(d.q.uniforms.u_paletteLin,h)},f);let g=B(u,r,a);return g?(J(`Quantize`,`WebGL2`,`algo=${o} colors=${s.length}${t._linearize?` linearized`:``}`),g):e}if(Z(n))return J(`Quantize`,`WebGL2`,`identity palette`),e;let c=p(V(e,!0),r,a,n);return J(`Quantize`,`WebGL2`,`palettePass${o?` algo=${o}`:``}`),c??e},options:pa,optionTypes:fa,defaults:pa,requiresGL:!0}),ha={grayscale:{type:X,default:!1,desc:`Apply same random value to all channels`},palette:{type:Y,default:E,desc:`The colors to dither with`}},ga={grayscale:ha.grayscale.default,palette:{...ha.palette.default,options:{levels:2}}},_a=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform float u_levels;
uniform int   u_grayscale;
uniform bool  u_linear;
uniform uint  u_seed;
${Se}
${Sn}
${bn}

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
`,va=null,ya=e=>{let t=e>>>0;return t=Math.imul(t^t>>>16,0x7feb352d),((t=Math.imul(t^t>>>15,0x846ca68b))^t>>>16)>>>0},ba=U({name:`Random`,func:(e,t=ga)=>{let n=t._linearize===!0,r=t.palette??ga.palette,a=r.options?.levels??2,o=bt(r),c=ya((t._frameIndex??0)+1),u=e.width,d=e.height;if(L()&&t._webglAcceleration!==!1){let r=I();if(r){let{gl:s,canvas:f}=r,p=(e=>va||={rand:i(e,_a,[`u_source`,`u_levels`,`u_grayscale`,`u_linear`,`u_seed`,...sn])})(s),m=F(s);q(f,u,d);let h=K(s,`random:source`,u,d);G(s,h,e),l(s,null,u,d,p.rand,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,h.tex),s.uniform1i(p.rand.uniforms.u_source,0),s.uniform1f(p.rand.uniforms.u_levels,a),gt(s,p.rand.uniforms,o),s.uniform1i(p.rand.uniforms.u_grayscale,+!!t.grayscale),s.uniform1i(p.rand.uniforms.u_linear,+!!n),s.uniform1ui(p.rand.uniforms.u_seed,c)},m);let g=B(f,u,d);if(g)return J(`Random`,`WebGL2`,`${o?`colors=${o.length}`:`levels=${a}`}${n?` linearized`:``}`),g}}s(`Random`,!1,`fallback JS`);let f=V(e,!1),p=e.getContext(`2d`),m=f.getContext(`2d`);if(!p||!m)return e;let h=p.getImageData(0,0,e.width,e.height).data;for(let e=0;e<h.length;e+=4){let r=[0,1,2].map(n=>ya(c+(e+(t.grayscale?0:n)))/2**32),i=[h[e]/255,h[e+1]/255,h[e+2]/255];if(t.grayscale){let e=n?i.map(dr):i,t=(e[0]+e[1]+e[2])/3,r=n?lr(t):t;i=[r,r,r]}let s=o?St(i,r[0],o,n):i.map((e,t)=>ht(e,r[t]+1e-6,a,n)*255);H(h,e,s[0],s[1],s[2],h[e+3])}return m.putImageData(new ImageData(h,f.width,f.height),0,0),f},options:ga,optionTypes:ha,defaults:ga}),xa={memoryLength:{type:j,range:[4,96],step:1,default:32,desc:`Number of recent quantization errors carried along the Hilbert curve`},falloffRatio:{type:j,range:[.01,.5],step:.01,default:.125,desc:`Oldest error weight relative to the newest error`},errorStrength:{type:j,range:[0,2],step:.05,default:1,desc:`How strongly recent errors influence the next pixel`},palette:{type:Y,default:E,desc:`The colors to dither with`}},Sa={memoryLength:xa.memoryLength.default,falloffRatio:xa.falloffRatio.default,errorStrength:xa.errorStrength.default,palette:{...xa.palette.default,options:{levels:2}}},Ca=U({name:`Riemersma`,func:(e,t=Sa)=>{let n=t.palette??Sa.palette,r=n.options,i=r?.colors,a=ge(n)??void 0,o=i?pn(a):oe.LEVELS;if(t._wasmAcceleration!==!1&&d()&&o!==null){let n=V(e,!1),a=e.getContext(`2d`),s=n.getContext(`2d`);if(!a||!s)return e;let c=e.width,l=e.height,u=a.getImageData(0,0,c,l).data,d=new Uint8ClampedArray(u.length),f=Math.max(1,Math.round(t.memoryLength??Sa.memoryLength)),p=t.errorStrength??Sa.errorStrength,m=t.falloffRatio??Sa.falloffRatio,h=t._linearize===!0;return M(u,d,c,l,f,m,p,h,o,r?.levels??2,i??null),s.putImageData(new ImageData(d,c,l),0,0),J(`Riemersma`,`WASM`,`hilbert memory=${f} falloff=${m}${h?` linear`:``}`),n}return s(`Riemersma`,!1,t._wasmAcceleration===!1?`_wasmAcceleration off`:o===null?`unsupported palette algorithm`:`WASM not loaded`),e},optionTypes:xa,options:Sa,defaults:Sa,description:`Hilbert-curve error diffusion with rolling exponential error memory`,noGL:`Riemersma diffusion depends on prior pixels along a Hilbert traversal; fragment shaders cannot express that serial state.`}),wa=`#version 300 es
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
`,Ta=null,Ea={BEAM_PROFILE:0,DARKEN:1,RGB_SUBLINES:2},eo=(e,t,n,r,a,o,s,c,u,d,f,p,m,h)=>{let g=Ea[r];if(g===void 0)return null;let _=I();if(!_)return null;let{gl:v,canvas:y}=_,b=(e=>Ta||={prog:i(e,wa,[`u_source`,`u_res`,`u_mode`,`u_intensity`,`u_gap`,`u_height`,`u_visibleScanlines`,`u_beamMinWidth`,`u_beamMaxWidth`,`u_beamStrength`,`u_lineHeight`,`u_brightness`,`u_levels`])})(v),x=F(v);q(y,t,n);let S=K(v,`scanline:source`,t,n);return G(v,S,e),l(v,null,t,n,b.prog,()=>{v.activeTexture(v.TEXTURE0),v.bindTexture(v.TEXTURE_2D,S.tex),v.uniform1i(b.prog.uniforms.u_source,0),v.uniform2f(b.prog.uniforms.u_res,t,n),v.uniform1i(b.prog.uniforms.u_mode,g),v.uniform1f(b.prog.uniforms.u_visibleScanlines,a),v.uniform1f(b.prog.uniforms.u_beamMinWidth,o),v.uniform1f(b.prog.uniforms.u_beamMaxWidth,s),v.uniform1f(b.prog.uniforms.u_beamStrength,c),v.uniform1f(b.prog.uniforms.u_intensity,u),v.uniform1f(b.prog.uniforms.u_gap,d),v.uniform1f(b.prog.uniforms.u_height,f),v.uniform1f(b.prog.uniforms.u_lineHeight,p),v.uniform1f(b.prog.uniforms.u_brightness,m),v.uniform1f(b.prog.uniforms.u_levels,h)},x),B(y,t,n)},to={BEAM_PROFILE:`BEAM_PROFILE`,DARKEN:`DARKEN`,RGB_SUBLINES:`RGB_SUBLINES`},no={mode:{type:t,options:[{name:`Gaussian raster beam`,value:to.BEAM_PROFILE},{name:`Darken rows (legacy)`,value:to.DARKEN},{name:`RGB row separation (artistic)`,value:to.RGB_SUBLINES}],default:to.BEAM_PROFILE,desc:`Physical Gaussian raster profile or retained legacy row effects`},visibleScanlines:{type:j,range:[120,1200],step:1,default:240,desc:`Active raster lines, independent of output resolution`,visibleWhen:e=>e.mode===to.BEAM_PROFILE},beamMinWidth:{type:j,range:[.08,.7],step:.01,default:.18,desc:`Raster spot width for dark content, in line-pitch units`,visibleWhen:e=>e.mode===to.BEAM_PROFILE},beamMaxWidth:{type:j,range:[.12,.9],step:.01,default:.42,desc:`Wider raster spot for bright content from beam-current blooming`,visibleWhen:e=>e.mode===to.BEAM_PROFILE},beamStrength:{type:j,range:[0,1],step:.05,default:.68,desc:`Blend between the source and the integrated raster beam profile`,visibleWhen:e=>e.mode===to.BEAM_PROFILE},intensity:{type:j,range:[0,4],step:.01,default:.33,desc:`How dark each scanline becomes in darken-lines mode`,visibleWhen:e=>e.mode===to.DARKEN},gap:{type:j,range:[1,255],step:1,default:3,desc:`Spacing between scanlines in darken-lines mode`,visibleWhen:e=>e.mode===to.DARKEN},height:{type:j,range:[1,255],step:1,default:1,desc:`Thickness of each darkened line in darken-lines mode`,visibleWhen:e=>e.mode===to.DARKEN},lineHeight:{type:j,range:[1,6],step:1,default:2,desc:`Height of each RGB sub-line in phosphor mode`,visibleWhen:e=>e.mode===to.RGB_SUBLINES},brightness:{type:j,range:[.5,2],step:.1,default:1.5,desc:`Brightness boost to compensate for RGB sub-line filtering`,visibleWhen:e=>e.mode===to.RGB_SUBLINES},palette:{type:Y,default:E,desc:`Optional output palette quantization`}},ro={mode:no.mode.default,visibleScanlines:no.visibleScanlines.default,beamMinWidth:no.beamMinWidth.default,beamMaxWidth:no.beamMaxWidth.default,beamStrength:no.beamStrength.default,intensity:no.intensity.default,gap:no.gap.default,height:no.height.default,lineHeight:no.lineHeight.default,brightness:no.brightness.default,palette:no.palette.default},io=U({name:`Scanline`,func:(e,t=ro)=>{let{mode:n,visibleScanlines:r,beamMinWidth:i,beamMaxWidth:a,beamStrength:o,intensity:s,gap:c,height:l,lineHeight:u,brightness:d,palette:f}={...ro,...t},m=e.width,h=e.height;if(L()&&t._webglAcceleration!==!1){let t=f.name===`nearest`,g=t?f.options?.levels??256:256,_=eo(e,m,h,n,r,i,a,o,s,c,l,u,d,g);if(_){let e=t?_:p(_,m,h,f);if(e)return J(`Scanline`,`WebGL2`,`${n}${t?` levels=${g}`:`+palettePass`}`),e}}let g=V(e,!1),_=e.getContext(`2d`),y=g.getContext(`2d`);if(!_||!y)return e;let b=_.getImageData(0,0,m,h).data,S=new Uint8ClampedArray(b.length);for(let e=0;e<h;e+=1){let t=Math.floor(e/u)%3;for(let u=0;u<m;u+=1){let p=R(u,e,m),g=b[p],_=b[p+1],y=b[p+2];if(n===to.BEAM_PROFILE){let t=(g/255)**2.4,n=(_/255)**2.4,s=(y/255)**2.4,c=t*.2126+n*.7152+s*.0722,l=i+(Math.max(i,a)-i)*Math.sqrt(c),u=Math.min(h,Math.max(1,r))/h,d=(e+.5)*u,f=e=>{let t=Math.abs(e-Math.floor(e)-.5);return Math.exp(-.5*(t/Math.max(.01,l))**2)},p=1+((f(d-u/3)+f(d)+f(d+u/3))/3-1)*o;g=Math.round(255*(t*p)**(1/2.4)),_=Math.round(255*(n*p)**(1/2.4)),y=Math.round(255*(s*p)**(1/2.4))}else if(n===to.DARKEN){let t=e%c<l?s:1;g*=t,_*=t,y*=t}else g=t===0?Math.min(255,Math.round(g*d)):0,_=t===1?Math.min(255,Math.round(_*d)):0,y=t===2?Math.min(255,Math.round(y*d)):0;let C=x(f,v(g,_,y,b[p+3]),f.options,!1);H(S,p,C[0],C[1],C[2],b[p+3])}}return y.putImageData(new ImageData(S,g.width,g.height),0,0),g},optionTypes:no,options:ro,defaults:ro,description:`Resolution-independent CRT raster lines with a luminance-dependent Gaussian beam profile and legacy row modes`}),ao=null,oo=null,so=!1,co=!1,lo=(e=1,t=1)=>{if(typeof document<`u`){let n=document.createElement(`canvas`);return n.width=e,n.height=t,n}return typeof OffscreenCanvas<`u`?new OffscreenCanvas(e,t):null},uo=()=>{if(ao)return pe(ao)?null:ao;if(so&&!co)return null;so=!0;let e=lo();if(!e)return null;let t=e.getContext(`webgl2`,{premultipliedAlpha:!1,preserveDrawingBuffer:!0,antialias:!1,depth:!1,stencil:!1});return t?(co=!0,ao=t,oo=e,ie(e,t,()=>{Co=null;for(let e in To)delete To[e]},!1),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!0),t):null},fo=`#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`,po=`#version 300 es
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
`,mo=`#version 300 es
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
`,ho=`#version 300 es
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
`,go=`#version 300 es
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
`,_o=`#version 300 es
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
`,vo=`#version 300 es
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
`,yo=`#version 300 es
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
`,bo=`#version 300 es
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
`,xo=(e,t,n)=>{let r=e.createShader(t);if(!r)throw Error(`createShader failed`);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)){let t=e.getShaderInfoLog(r)||`(no log)`;throw e.deleteShader(r),Error(`shader compile failed: ${t}
--- src ---
${n}`)}return r},So=(e,t,n)=>{let r=xo(e,e.VERTEX_SHADER,fo),i=xo(e,e.FRAGMENT_SHADER,t),a=e.createProgram();if(!a)throw Error(`createProgram failed`);if(e.attachShader(a,r),e.attachShader(a,i),e.bindAttribLocation(a,0,`a_pos`),e.linkProgram(a),!e.getProgramParameter(a,e.LINK_STATUS)){let t=e.getProgramInfoLog(a)||`(no log)`;throw Error(`program link failed: ${t}`)}let o={};for(let t of n)o[t]=e.getUniformLocation(a,t);return{prog:a,uniforms:o}},Co=null,wo=e=>{if(Co)return Co;let t=So(e,po,`u_input.u_mask.u_res.u_maskSize.u_maskCompensation.u_brightness.u_contrast.u_exposure.u_gamma.u_phosphorScale.u_visibleScanlines.u_scanlineStrength.u_includeScanline.u_beamMinWidth.u_beamMaxWidth.u_cornerFocus.u_misconvergence.u_curvature.u_overscan.u_vignette.u_damperWires.u_damperWireStrength.u_flicker.u_flickerAmount.u_isDegaussing.u_degaussAge.u_degaussT.u_degaussWobbleX.u_degaussWobbleY.u_degaussMiscBoost`.split(`.`)),n=So(e,mo,[`u_input`,`u_res`,`u_radius`]),r=So(e,ho,[`u_input`,`u_threshold`]),i=So(e,go,[`u_input`,`u_res`,`u_dir`,`u_radius`]),a=So(e,_o,[`u_main`,`u_bloom`,`u_strength`]),o=So(e,vo,[`u_current`,`u_prev`,`u_res`,`u_visibleScanlines`,`u_field`]),s=So(e,yo,[`u_main`,`u_prev`,`u_keep`]),c=So(e,bo,[`u_input`,`u_paletteLevels`]),l=e.createVertexArray();if(!l)throw Error(`createVertexArray failed`);e.bindVertexArray(l);let u=e.createBuffer();return e.bindBuffer(e.ARRAY_BUFFER,u),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindVertexArray(null),Co={main:t,beam:n,bright:r,blur:i,bloomComp:a,interlace:o,persist:s,output:c,vao:l}},To={},Eo=(e,t,n,r,i=!1)=>{let a=To[t];if(a&&a.w===n&&a.h===r)return a;a&&(e.deleteTexture(a.tex),e.deleteFramebuffer(a.fbo));let o=e.createTexture(),s=e.createFramebuffer();if(!o||!s)throw Error(`createTexture/Framebuffer failed`);return e.bindTexture(e.TEXTURE_2D,o),i&&e.getExtension(`EXT_color_buffer_float`)?e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,n,r,0,e.RGBA,e.HALF_FLOAT,null):e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,n,r,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,s),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,o,0),a={tex:o,fbo:s,w:n,h:r},To[t]=a,a},es=(e,t,n,r,i,a,o)=>{e.bindFramebuffer(e.FRAMEBUFFER,t?t.fbo:null),e.viewport(0,0,n,r),e.useProgram(i.prog),a(),e.bindVertexArray(o),e.drawArrays(e.TRIANGLE_STRIP,0,4),e.bindVertexArray(null)},ts=(e,t)=>{let n=uo();if(!n||!oo)return null;let r=wo(n),i=t.width,a=t.height;oo.width!==i&&(oo.width=i),oo.height!==a&&(oo.height=a);let o=Eo(n,`input`,i,a);n.bindTexture(n.TEXTURE_2D,o.tex),n.texImage2D(n.TEXTURE_2D,0,n.RGBA8,n.RGBA,n.UNSIGNED_BYTE,e);let s=Eo(n,`mask`,t.maskW,t.maskH);n.bindTexture(n.TEXTURE_2D,s.tex);let c=new Uint8Array(t.maskW*t.maskH*4);for(let e=0;e<t.maskW*t.maskH;e++)c[e*4]=Math.round(t.mask[e*3]*255),c[e*4+1]=Math.round(t.mask[e*3+1]*255),c[e*4+2]=Math.round(t.mask[e*3+2]*255),c[e*4+3]=255;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.texImage2D(n.TEXTURE_2D,0,n.RGBA8,t.maskW,t.maskH,0,n.RGBA,n.UNSIGNED_BYTE,c),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!0);let l=!!(t.prevOutput&&t.prevOutput.length===i*a*4),u=Eo(n,`prev`,i,a);l&&(n.bindTexture(n.TEXTURE_2D,u.tex),n.texImage2D(n.TEXTURE_2D,0,n.RGBA8,i,a,0,n.RGBA,n.UNSIGNED_BYTE,t.prevOutput));let d=Eo(n,`A`,i,a,!0);es(n,d,i,a,r.main,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,o.tex),n.uniform1i(r.main.uniforms.u_input,0),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,s.tex),n.uniform1i(r.main.uniforms.u_mask,1),n.uniform2f(r.main.uniforms.u_res,i,a),n.uniform2f(r.main.uniforms.u_maskSize,t.maskW,t.maskH),n.uniform3f(r.main.uniforms.u_maskCompensation,...t.maskCompensation),n.uniform1f(r.main.uniforms.u_brightness,t.brightness),n.uniform1f(r.main.uniforms.u_contrast,t.contrast),n.uniform1f(r.main.uniforms.u_exposure,t.exposure),n.uniform1f(r.main.uniforms.u_gamma,t.gamma),n.uniform1f(r.main.uniforms.u_phosphorScale,t.phosphorScale),n.uniform1f(r.main.uniforms.u_visibleScanlines,t.visibleScanlines),n.uniform1f(r.main.uniforms.u_scanlineStrength,t.scanlineStrength),n.uniform1i(r.main.uniforms.u_includeScanline,+!!t.includeScanline),n.uniform1f(r.main.uniforms.u_beamMinWidth,t.beamMinWidth),n.uniform1f(r.main.uniforms.u_beamMaxWidth,t.beamMaxWidth),n.uniform1f(r.main.uniforms.u_cornerFocus,t.cornerFocus),n.uniform1f(r.main.uniforms.u_misconvergence,t.misconvergence),n.uniform1f(r.main.uniforms.u_curvature,t.curvature),n.uniform1f(r.main.uniforms.u_overscan,t.overscan),n.uniform1f(r.main.uniforms.u_vignette,t.vignette),n.uniform1i(r.main.uniforms.u_damperWires,t.damperWires),n.uniform1f(r.main.uniforms.u_damperWireStrength,t.damperWireStrength),n.uniform1f(r.main.uniforms.u_flicker,t.flicker),n.uniform1f(r.main.uniforms.u_flickerAmount,ns(t)),n.uniform1i(r.main.uniforms.u_isDegaussing,+!!t.isDegaussing),n.uniform1f(r.main.uniforms.u_degaussAge,t.degaussAge),n.uniform1f(r.main.uniforms.u_degaussT,t.degaussT),n.uniform1f(r.main.uniforms.u_degaussWobbleX,t.degaussWobbleX),n.uniform1f(r.main.uniforms.u_degaussWobbleY,t.degaussWobbleY);let e=t.isDegaussing?t.degaussT*t.degaussT*50:0;n.uniform1f(r.main.uniforms.u_degaussMiscBoost,e)},r.vao);let f=d;if(t.beamSpread>0){let e=Eo(n,`B`,i,a,!0);es(n,e,i,a,r.beam,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,f.tex),n.uniform1i(r.beam.uniforms.u_input,0),n.uniform2f(r.beam.uniforms.u_res,i,a),n.uniform1i(r.beam.uniforms.u_radius,Math.min(16,Math.round(t.beamSpread)))},r.vao),f=e}if(t.bloom){let e=Eo(n,`bright`,i,a,!0);es(n,e,i,a,r.bright,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,f.tex),n.uniform1i(r.bright.uniforms.u_input,0),n.uniform1f(r.bright.uniforms.u_threshold,t.bloomThreshold)},r.vao);let o=Eo(n,`blurH`,i,a,!0);es(n,o,i,a,r.blur,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,e.tex),n.uniform1i(r.blur.uniforms.u_input,0),n.uniform2f(r.blur.uniforms.u_res,i,a),n.uniform2f(r.blur.uniforms.u_dir,1/i,0),n.uniform1i(r.blur.uniforms.u_radius,Math.min(32,t.bloomRadius))},r.vao);let s=Eo(n,`blurV`,i,a,!0);es(n,s,i,a,r.blur,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,o.tex),n.uniform1i(r.blur.uniforms.u_input,0),n.uniform2f(r.blur.uniforms.u_res,i,a),n.uniform2f(r.blur.uniforms.u_dir,0,1/a),n.uniform1i(r.blur.uniforms.u_radius,Math.min(32,t.bloomRadius))},r.vao);let c=Eo(n,`bloomed`,i,a,!0);es(n,c,i,a,r.bloomComp,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,f.tex),n.uniform1i(r.bloomComp.uniforms.u_main,0),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,s.tex),n.uniform1i(r.bloomComp.uniforms.u_bloom,1),n.uniform1f(r.bloomComp.uniforms.u_strength,t.bloomStrength)},r.vao),f=c}if(t.interlace&&l){let e=Eo(n,`interlaced`,i,a,!0);es(n,e,i,a,r.interlace,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,f.tex),n.uniform1i(r.interlace.uniforms.u_current,0),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,u.tex),n.uniform1i(r.interlace.uniforms.u_prev,1),n.uniform2f(r.interlace.uniforms.u_res,i,a),n.uniform1f(r.interlace.uniforms.u_visibleScanlines,t.visibleScanlines),n.uniform1i(r.interlace.uniforms.u_field,t.interlaceField)},r.vao),f=e}if(t.persistence>0&&l){let e=Eo(n,`persisted`,i,a,!0);es(n,e,i,a,r.persist,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,f.tex),n.uniform1i(r.persist.uniforms.u_main,0),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,u.tex),n.uniform1i(r.persist.uniforms.u_prev,1),n.uniform1f(r.persist.uniforms.u_keep,t.persistence)},r.vao),f=e}es(n,null,i,a,r.output,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,f.tex),n.uniform1i(r.output.uniforms.u_input,0),n.uniform1i(r.output.uniforms.u_paletteLevels,t.paletteLevels)},r.vao);let p=lo(i,a);if(!p)return null;let m=p.getContext(`2d`);return m?(m.drawImage(oo,0,0),p):null},ns=e=>{if(e.flicker<=0)return 1;let t=e.frameIndex;return 1-e.flicker+e.flicker*(Math.sin(t*7.3+Math.cos(t*3.1))*.5+.5)},rs=e=>{if(!e)return 256;if(e.name!==E.name||e.options?.colors)return null;let t=e.options?.levels??256;return t<1||t>256?null:t},is=`VERTICAL`,as=`STAGGERED`,os=`LADDER`,ss=`TILED`,cs=`HEX_GAP`,ls={[is]:e=>[[[1,e,e,1],[e,1,e,1],[e,e,1,1]]],[as]:e=>{let t=[1,e,e,1],n=[e,1,e,1],r=[e,e,1,1],i=[e,e,e,1];return[[t,i,n,i,r,i],[i,r,i,t,i,n]]},[os]:e=>{let t=[1,e,e,1],n=[e,1,e,1],r=[e,e,1,1];return[[t,n,r],[n,r,t],[r,t,n]]},[ss]:e=>{let t=[1,e,e,1],n=[e,1,e,1],r=[e,e,1,1],i=[e,e,e,1];return[[t,n,r,t,n,r],[t,n,r,i,i,i],[t,n,r,t,n,r],[i,i,i,t,n,r]]},[cs]:e=>{let t=[1,e,e,1],n=[e,1,e,1],r=[e,e,1,1],i=[e,e,e,1];return[[t,n,r,i],[r,i,t,n]]}},Q={tubeProfile:{type:t,options:[{name:`240p arcade / console`,value:Tn.ARCADE_240P},{name:`525/60 consumer TV`,value:Tn.CONSUMER_525},{name:`625/50 consumer TV`,value:Tn.CONSUMER_625},{name:`Aperture-grille monitor`,value:Tn.APERTURE_GRILLE},{name:`Broadcast monitor`,value:Tn.BROADCAST},{name:`Custom raster`,value:Tn.CUSTOM}],default:Tn.ARCADE_240P,desc:`Physical raster and phosphor-mask family used as the simulation baseline`},contrast:{type:j,range:[-40,40],step:.1,default:0,desc:`Video-drive gain around reference mid-gray; 20 units doubles the gain`},strength:{type:j,range:[0,1],step:.05,default:.45,desc:`Visibility of the phosphor mask after mean-light compensation`},brightness:{type:j,range:[-64,64],step:1,default:0,desc:`Black-level offset applied to tube drive voltage`},exposure:{type:j,range:[0,4],step:.05,default:1,desc:`Electron-beam current multiplier in linear light`},gamma:{type:j,range:[1.6,3],step:.05,default:2.4,desc:`CRT electro-optical power exponent; 2.4 matches the reference-display model`},phosphorScale:{type:j,range:[1,6],step:1,default:2,desc:`Phosphor triad cell size`},includeScanline:{type:X,default:!0,desc:`Enable horizontal scan lines`},visibleScanlines:{type:j,range:[120,1200],step:1,default:240,desc:`Active raster lines in Custom mode, independent of output resolution`,visibleWhen:e=>e.tubeProfile===Tn.CUSTOM},scanlineGap:{type:j,range:[1,12],step:1,default:3,desc:`Legacy pixel-row spacing retained for saved-chain compatibility`,visibleWhen:()=>!1},scanlineStrength:{type:j,range:[0,1],step:.05,default:.72,desc:`Depth of the dark gap between Gaussian raster beam centers`},beamMinWidth:{type:j,range:[.08,.7],step:.01,default:.18,desc:`Gaussian raster spot width at low beam current, in line-pitch units`},beamMaxWidth:{type:j,range:[.12,.9],step:.01,default:.42,desc:`Wider raster spot at high beam current from electron-beam blooming`},cornerFocus:{type:j,range:[0,.4],step:.01,default:.1,desc:`Additional beam widening toward the deflection extremes`},shadowMask:{type:t,options:[{name:`Aperture grille`,value:is},{name:`Delta shadow mask`,value:as},{name:`Inline dot mask`,value:os},{name:`Slot mask`,value:ss},{name:`Staggered slot mask`,value:cs}],default:cs,desc:`RGB phosphor arrangement pattern`,visibleWhen:e=>e.tubeProfile===Tn.CUSTOM},misconvergence:{type:j,range:[0,6],step:.25,default:.25,desc:`Residual RGB convergence error that grows toward screen edges`},beamSpread:{type:j,range:[0,8],step:1,default:0,desc:`Horizontal video-bandwidth softness after raster formation`},bloom:{type:X,default:!0,desc:`Enable bright-area glow`},bloomThreshold:{type:j,range:[0,255],step:1,default:190,desc:`Linear-light beam level where faceplate halo begins`},bloomRadius:{type:j,range:[1,20],step:1,default:4,desc:`Bloom glow radius`},bloomStrength:{type:j,range:[0,3],step:.05,default:.22,desc:`Faceplate halo intensity above the bloom threshold`},curvature:{type:j,range:[0,1],step:.01,default:.08,desc:`Glass and deflection barrel curvature`},overscan:{type:j,range:[0,.12],step:.005,default:.025,desc:`Picture cropped beyond the visible raster; broadcast reference maximum is 7%`},vignette:{type:j,range:[0,1],step:.01,default:.12,desc:`Edge light loss through curved faceplate glass`},damperWireStrength:{type:j,range:[0,1],step:.05,default:.2,desc:`Horizontal grille-stabilizing wires on aperture-grille profiles`,visibleWhen:e=>e.tubeProfile===Tn.APERTURE_GRILLE},interlace:{type:X,default:!1,desc:`Simulate interlaced scanning in Custom mode`,visibleWhen:e=>e.tubeProfile===Tn.CUSTOM},persistence:{type:j,label:`Phosphor Persistence Afterglow`,range:[0,1],step:.01,default:0,desc:`Phosphor afterglow persistence`},flicker:{type:j,range:[0,.15],step:.005,default:0,desc:`Frame-to-frame brightness flicker`},degauss:{type:vr,label:`Degauss`,desc:`Trigger the tube's decaying magnetic degauss pulse`,action:(e,t)=>{e.triggerDegauss(t)}},animSpeed:{type:j,rate:!0,range:[1,60],step:1,default:30,desc:`Frame rate of the flicker on a still image`,visibleWhen:e=>e.flicker>0},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Keeps the flicker moving on a still image`,visibleWhen:e=>e.flicker>0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)}},blur:{type:X,default:!1,desc:`Apply a legacy final Gaussian blur after the physical display model`},palette:{type:Y,default:E,desc:`Optional output palette quantization after display encoding`}},$={tubeProfile:Q.tubeProfile.default,strength:Q.strength.default,contrast:Q.contrast.default,brightness:Q.brightness.default,exposure:Q.exposure.default,gamma:Q.gamma.default,phosphorScale:Q.phosphorScale.default,includeScanline:Q.includeScanline.default,visibleScanlines:Q.visibleScanlines.default,scanlineGap:Q.scanlineGap.default,scanlineStrength:Q.scanlineStrength.default,beamMinWidth:Q.beamMinWidth.default,beamMaxWidth:Q.beamMaxWidth.default,cornerFocus:Q.cornerFocus.default,shadowMask:Q.shadowMask.default,misconvergence:Q.misconvergence.default,beamSpread:Q.beamSpread.default,bloom:Q.bloom.default,bloomThreshold:Q.bloomThreshold.default,bloomRadius:Q.bloomRadius.default,bloomStrength:Q.bloomStrength.default,curvature:Q.curvature.default,overscan:Q.overscan.default,vignette:Q.vignette.default,damperWireStrength:Q.damperWireStrength.default,interlace:Q.interlace.default,persistence:Q.persistence.default,flicker:Q.flicker.default,animSpeed:Q.animSpeed.default,blur:Q.blur.default,palette:Q.palette.default},us=U({history:{prevOutput:!0},name:`rgbStripe`,func:(e,t=$)=>{let{tubeProfile:n=$.tubeProfile,includeScanline:r=$.includeScanline,visibleScanlines:i=$.visibleScanlines,scanlineGap:a=$.scanlineGap,scanlineStrength:o=$.scanlineStrength,beamMinWidth:s=$.beamMinWidth,beamMaxWidth:c=$.beamMaxWidth,cornerFocus:l=$.cornerFocus,shadowMask:u=$.shadowMask,brightness:d=$.brightness,contrast:f=$.contrast,exposure:m=$.exposure,gamma:h=$.gamma,strength:g=$.strength,phosphorScale:_=$.phosphorScale,misconvergence:v=$.misconvergence,beamSpread:y=$.beamSpread,bloom:b=$.bloom,bloomThreshold:x=$.bloomThreshold,bloomRadius:S=$.bloomRadius,bloomStrength:C=$.bloomStrength,curvature:w=$.curvature,overscan:T=$.overscan,vignette:E=$.vignette,damperWireStrength:D=$.damperWireStrength,interlace:O=$.interlace,persistence:ee=$.persistence,flicker:k=$.flicker,blur:A=$.blur,palette:j=$.palette}=t,M=t._prevOutput??null,N=Number(t._frameIndex??0),P=N-Number(t._degaussFrame??-1/0),te=P>=0&&P<45,F=te?1-P/45:0,ne=e.width,I=e.height,L=rs(j),re=L!==null,R=L??256,ie=En(n),ae=n===Tn.CUSTOM?u:ie.mask,z=(n===Tn.CUSTOM?O:ie.interlaced)&&t._isAnimating===!0,oe=at(s,$.beamMinWidth,ie.beamMinSigma),se=at(c,$.beamMaxWidth,ie.beamMaxSigma),ce=at(l,$.cornerFocus,ie.cornerFocus),le=at(w,$.curvature,ie.curvature),B=at(T,$.overscan,ie.overscan),ue=1-g,V=ls[ae](ue),de=V.length,fe=V[0].length,H=new Float32Array(de*fe*3);for(let e=0;e<de;e+=1)for(let t=0;t<fe;t+=1){let n=V[e][t];H[(e*fe+t)*3]=n[0],H[(e*fe+t)*3+1]=n[1],H[(e*fe+t)*3+2]=n[2]}let pe=[0,1,2].map(e=>{let t=0;for(let n=e;n<H.length;n+=3)t+=H[n];let n=t/(de*fe);return Math.min(2.25,1/Math.max(.01,n))}),U=te?Math.sin(P*1.7)*F*30+Math.sin(P*4.1)*F*F*15:0,me=te?Math.cos(P*2.3)*F*20+Math.cos(P*5.7)*F*F*10:0,he=ts(e,{width:ne,height:I,mask:H,maskW:fe,maskH:de,maskCompensation:pe,brightness:d,contrast:f,exposure:m,gamma:h,phosphorScale:Math.max(1,Math.round(_)),visibleScanlines:cn(n,i,I),scanlineGap:Math.max(1,Math.round(a)),scanlineStrength:o,beamMinWidth:oe,beamMaxWidth:se,cornerFocus:ce,includeScanline:r,misconvergence:v,curvature:le,overscan:B,vignette:E,damperWires:ie.damperWires,damperWireStrength:D,interlace:z,interlaceField:z?N%2:-1,flicker:k,frameIndex:N,isDegaussing:te,degaussAge:P,degaussT:F,degaussWobbleX:U,degaussWobbleY:me,beamSpread:Math.round(y),bloom:b,bloomThreshold:x,bloomRadius:S,bloomStrength:C,persistence:ee,paletteLevels:R,prevOutput:M});if(!he)return e;let W=he;if(!re){let e=p(W,ne,I,j);e&&(W=e)}if(A){let e=tr.func(W,{...nr,kernel:ut});e&&typeof e.getContext==`function`&&(W=e)}return J(`rgbStripe`,`WebGL2`,`${n} mask=${ae}${re?``:`+palettePass`}${A?`+blur`:``}`),W},optionTypes:Q,options:$,defaults:$,description:`Profiled CRT display model with voltage-to-light transfer, beam-current scanlines, phosphor masks, overscan, convergence, and faceplate bloom`,requiresGL:!0,temporal:!0}),ds=`#version 300 es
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
`,fs=null,ps=(e,t,n,r,a)=>{let o=I();if(!o)return null;let{gl:s,canvas:c}=o,u=(e=>fs||={prog:i(e,ds,[`u_source`,`u_reversal`,`u_strength`])})(s),d=F(s);q(c,t,n);let f=K(s,`solarize:source`,t,n);return G(s,f,e),l(s,null,t,n,u.prog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,f.tex),s.uniform1i(u.prog.uniforms.u_source,0),s.uniform1f(u.prog.uniforms.u_reversal,r),s.uniform1f(u.prog.uniforms.u_strength,a)},d),B(c,t,n)},ms={threshold:{type:j,range:[0,255],step:1,default:128,desc:`Reversal point — the tone at which the Sabattier curve turns over`},strength:{type:j,range:[0,1],step:.05,default:1,desc:`Reversal strength (0 = no change, 1 = full tone reversal)`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},hs={threshold:ms.threshold.default,strength:ms.strength.default,palette:{...ms.palette.default,options:{levels:256}}},gs=U({name:`Solarize`,func:(e,t=hs)=>{let n=W(t.threshold,hs.threshold,0,255,!0),r=W(t.strength,hs.strength,0,1),i=t.palette??hs.palette,a=e.width,o=e.height,s=ps(e,a,o,n/255,r);if(!s)return e;let c=Z(i),l=c?s:p(s,a,o,i);return J(`Solarize`,`WebGL2`,`reversal=${n} strength=${r}${c?``:`+palettePass`}`),l??e},options:hs,optionTypes:ms,defaults:hs,requiresGL:!0}),_s=`#version 300 es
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
`,vs=null,ys=(e,t,n,r)=>{let a=I();if(!a)return null;let{gl:o,canvas:s}=a,c=(e=>vs||={prog:i(e,_s,[`u_source`,`u_step`])})(o),u=F(o);q(s,t,n);let d=K(o,`posterize:source`,t,n);return G(o,d,e),l(o,null,t,n,c.prog,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(c.prog.uniforms.u_source,0),o.uniform1f(c.prog.uniforms.u_step,255/(r-1))},u),B(s,t,n)},bs={levels:{type:j,range:[2,32],step:1,default:4,desc:`Number of distinct color levels per channel`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},xs={levels:bs.levels.default,palette:{...bs.palette.default,options:{levels:256}}},Ss=U({name:`Posterize`,func:(e,t=xs)=>{let{levels:n,palette:r}=t,i=e.width,a=e.height,o=ys(e,i,a,n);if(!o)return e;let s=Z(r),c=s?o:p(o,i,a,r);return J(`Posterize`,`WebGL2`,`levels=${n}${s?``:`+palettePass`}`),c??e},options:xs,optionTypes:bs,defaults:xs,requiresGL:!0,colorOperation:e=>Z(e.palette)?{kind:`posterize`,levels:Number(e.levels??xs.levels)}:void 0}),Cs=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
${Se}
void main() {
  vec4 c = texture(u_source, v_uv);
  fragColor = vec4(oc_srgbToLinear(c.rgb), c.a);
}
`,ws=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_blurred;
uniform float u_strength;     // 0..1 opacity of the screen blend
uniform float u_contrast;     // 0..1 post-contrast lift
uniform float u_saturation;   // 0..2 saturation multiplier
${Se}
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
`,Ts=null,Es=(e,t,n,r,a,o,s)=>{let c=I();if(!c)return null;let{gl:u,canvas:d}=c,f=(e=>Ts||={linearize:i(e,Cs,[`u_source`]),composite:i(e,ws,[`u_source`,`u_blurred`,`u_strength`,`u_contrast`,`u_saturation`])})(u),p=F(u);q(d,t,n);let m=K(u,`orton:source`,t,n);G(u,m,e);let h=e=>g(u,e,t,n)??K(u,e,t,n),v=h(`orton:linSource`);l(u,v,t,n,f.linearize,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.linearize.uniforms.u_source,0)},p);let y=h(`orton:blur`);return _(u,p,v,h(`orton:tempH`),y,t,n,r),l(u,null,t,n,f.composite,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.composite.uniforms.u_source,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,y.tex),u.uniform1i(f.composite.uniforms.u_blurred,1),u.uniform1f(f.composite.uniforms.u_strength,a),u.uniform1f(f.composite.uniforms.u_contrast,o),u.uniform1f(f.composite.uniforms.u_saturation,s)},p),B(d,t,n)},ec={radius:{type:j,range:[1,40],step:1,default:12,desc:`Gaussian blur sigma for the glow copy`},strength:{type:j,range:[0,1],step:.05,default:.7,desc:`Opacity of the dreamy screen-blended glow`},contrast:{type:j,range:[0,1],step:.05,default:.2,desc:`Midtone contrast lift after the screen blend washes things out`},saturation:{type:j,range:[0,2],step:.05,default:1.2,desc:`Saturation multiplier — Orton looks lean a little warmer/richer`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},tc={radius:ec.radius.default,strength:ec.strength.default,contrast:ec.contrast.default,saturation:ec.saturation.default,palette:{...ec.palette.default,options:{levels:256}}},nc=U({name:`Orton`,func:(e,t=tc)=>{let{radius:n,strength:r,contrast:i,saturation:a,palette:o}=t,s=e.width,c=e.height,l=Es(e,s,c,n,r,i,a);if(!l)return e;let u=Z(o),d=u?l:p(l,s,c,o);return J(`Orton`,`WebGL2`,`radius=${n} strength=${r}${u?``:`+palettePass`}`),d??e},optionTypes:ec,options:tc,defaults:tc,description:`Dreamy diffusion glow — screen-blends a gaussian-blurred copy over the source for a soft, painterly photo look`,requiresGL:!0}),rc=`#version 300 es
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
`,ic=`#version 300 es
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
`,ac=`#version 300 es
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
`,oc=null,sc={WAVEFORM:0,TRACE:1,PARADE:2},cc=(e,t,n,r)=>{let a=I();if(!a)return null;let{gl:o,canvas:s}=a,c=(e=>oc||={density:i(e,rc,[`u_source`,`u_res`,`u_display`,`u_beamWidth`,`u_intensity`,`u_noiseFloor`,`u_frameSeed`]),blurH:i(e,ic,[`u_density`,`u_res`,`u_radius`]),final:i(e,ac,[`u_density`,`u_blurH`,`u_prevOutput`,`u_hasPrev`,`u_res`,`u_radius`,`u_bloomStrength`,`u_phosphor`,`u_graticule`,`u_graticuleDivs`,`u_persistence`])})(o),u=F(o),d=Math.min(10,Math.max(0,Math.round(r.bloom)));q(s,t,n);let f=K(o,`oscilloscope:source`,t,n),p=K(o,`oscilloscope:density`,t,n),m=K(o,`oscilloscope:hblur`,t,n);G(o,f,e),l(o,p,t,n,c.density,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,f.tex),o.uniform1i(c.density.uniforms.u_source,0),o.uniform2f(c.density.uniforms.u_res,t,n),o.uniform1i(c.density.uniforms.u_display,sc[r.display]??0),o.uniform1f(c.density.uniforms.u_beamWidth,Math.max(.5,r.beamWidth)),o.uniform1f(c.density.uniforms.u_intensity,Math.max(0,r.intensity)),o.uniform1f(c.density.uniforms.u_noiseFloor,Math.max(0,r.noiseFloor)),o.uniform1f(c.density.uniforms.u_frameSeed,r.frameIndex%256*3571+41)},u),l(o,m,t,n,c.blurH,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,p.tex),o.uniform1i(c.blurH.uniforms.u_density,0),o.uniform2f(c.blurH.uniforms.u_res,t,n),o.uniform1i(c.blurH.uniforms.u_radius,d)},u);let h=null;return r.prevOutput&&r.persistence>0&&r.prevOutput.length===t*n*4&&(h=K(o,`oscilloscope:prev`,t,n).tex,o.bindTexture(o.TEXTURE_2D,h),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!0),o.texSubImage2D(o.TEXTURE_2D,0,0,0,t,n,o.RGBA,o.UNSIGNED_BYTE,r.prevOutput)),l(o,null,t,n,c.final,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,p.tex),o.uniform1i(c.final.uniforms.u_density,0),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,m.tex),o.uniform1i(c.final.uniforms.u_blurH,1),h?(o.activeTexture(o.TEXTURE2),o.bindTexture(o.TEXTURE_2D,h),o.uniform1i(c.final.uniforms.u_prevOutput,2),o.uniform1i(c.final.uniforms.u_hasPrev,1)):o.uniform1i(c.final.uniforms.u_hasPrev,0),o.uniform2f(c.final.uniforms.u_res,t,n),o.uniform1i(c.final.uniforms.u_radius,d),o.uniform1f(c.final.uniforms.u_bloomStrength,Math.max(0,r.bloomStrength)),o.uniform3f(c.final.uniforms.u_phosphor,...r.phosphorColor),o.uniform1i(c.final.uniforms.u_graticule,+!!r.graticule),o.uniform1i(c.final.uniforms.u_graticuleDivs,Math.max(2,Math.round(r.graticuleDivs))),o.uniform1f(c.final.uniforms.u_persistence,Math.max(0,Math.min(1,r.persistence)))},u),B(s,t,n)},lc={WAVEFORM:`WAVEFORM`,TRACE:`TRACE`,PARADE:`PARADE`},uc=`GREEN`,dc=`BLUE`,fc=`AMBER`,pc=`WHITE`,mc={[uc]:[32,255,32],[dc]:[64,128,255],[fc]:[255,176,32],[pc]:[210,225,255]},hc={display:{type:t,options:[{name:`Luma waveform`,value:lc.WAVEFORM},{name:`Column trace`,value:lc.TRACE},{name:`RGB parade`,value:lc.PARADE}],default:lc.WAVEFORM,desc:`Signal representation: per-pixel luma density, one mean-luma trace, or separated RGB component levels`},phosphor:{type:t,options:[{name:`P1/P31 Green`,value:uc},{name:`P11 Blue`,value:dc},{name:`P12 Amber`,value:fc},{name:`P4 White`,value:pc}],default:uc,desc:`CRT phosphor emission colour used for the waveform trace`},beamWidth:{type:j,range:[.5,6],step:.1,default:1.5,desc:`Gaussian electron-beam width in display pixels`},intensity:{type:j,range:[.25,4],step:.05,default:1.35,desc:`Trace exposure gain before phosphor saturation`},bloom:{type:j,range:[0,10],step:1,default:3,desc:`Radius of the optical phosphor halo in pixels`},bloomStrength:{type:j,range:[0,3],step:.05,default:.65,desc:`Brightness of the defocused phosphor halo`},persistence:{type:j,range:[0,1],step:.01,default:.5,desc:`Fraction of the preceding phosphor image retained as afterglow`},graticule:{type:X,default:!0,desc:`Overlay an amplitude/time measurement graticule`},graticuleDivs:{type:j,range:[4,16],step:1,default:10,desc:`Number of major horizontal and vertical graticule divisions`},noiseFloor:{type:j,range:[0,.1],step:.005,default:.008,desc:`Low-level display-electronics noise added behind the trace`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:15,desc:`Refresh rate used by the play control`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Start or stop temporal phosphor persistence`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)}},palette:{type:Y,default:E,desc:`Optional output palette applied after the instrument display is rendered`}},gc={display:hc.display.default,phosphor:hc.phosphor.default,beamWidth:hc.beamWidth.default,intensity:hc.intensity.default,bloom:hc.bloom.default,bloomStrength:hc.bloomStrength.default,persistence:hc.persistence.default,graticule:hc.graticule.default,graticuleDivs:hc.graticuleDivs.default,noiseFloor:hc.noiseFloor.default,animSpeed:hc.animSpeed.default,palette:{...hc.palette.default,options:{levels:256}}},_c=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},vc=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},yc=(e,t,n)=>n>=0?e[t+n]/255:(e[t]*.2126+e[t+1]*.7152+e[t+2]*.0722)/255,bc=(e,t,n,r,i,a,o)=>{let s=xn(i,n),c=Math.max(1,Math.ceil(a*2)),l=Math.max(0,Math.floor(s)-c),u=Math.min(n-1,Math.ceil(s)+c);for(let n=l;n<=u;n+=1)e[n*t+r]+=ft(n-s,a)*o},xc=(e,t,n,r,i)=>{let a=new Float32Array(t*n),o=Math.min(512,Math.max(1,n));if(r===lc.TRACE){for(let r=0;r<t;r+=1){let s=0;for(let i=0;i<o;i+=1){let a=Math.min(n-1,Math.max(0,Math.floor((i+.5)*n/o)));s+=yc(e,(a*t+r)*4,-1)}bc(a,t,n,r,s/o,i,4)}return a}let s=r===lc.PARADE;for(let r=0;r<t;r+=1){let c=r,l=-1;if(s){let e=Math.min(2,Math.floor(r*3/Math.max(1,t))),n=r*3/Math.max(1,t)-e;c=Math.min(t-1,Math.max(0,Math.floor(n*t))),l=e}let u=96/o;for(let s=0;s<o;s+=1){let d=Math.min(n-1,Math.max(0,Math.floor((s+.5)*n/o)));bc(a,t,n,r,yc(e,(d*t+c)*4,l),i,u)}}return a},Sc=(e,t,n,r)=>{if(r<=0)return e;let i=new Float32Array(e.length),a=new Float32Array(e.length);for(let a=0;a<n;a+=1)for(let n=0;n<t;n+=1){let o=0,s=0;for(let i=-r;i<=r;i+=1)o+=e[a*t+Math.max(0,Math.min(t-1,n+i))],s+=1;i[a*t+n]=o/s}for(let e=0;e<n;e+=1)for(let o=0;o<t;o+=1){let s=0,c=0;for(let a=-r;a<=r;a+=1)s+=i[Math.max(0,Math.min(n-1,e+a))*t+o],c+=1;a[e*t+o]=s/c}return a},Cc=U({history:{prevOutput:!0},name:`Oscilloscope`,func:(e,t=gc)=>{let n=String(t.display??gc.display),r=n===lc.TRACE||n===lc.PARADE?n:lc.WAVEFORM,i=String(t.phosphor??gc.phosphor),a=i in mc?i:gc.phosphor,o=vc(t.beamWidth,gc.beamWidth,.5,6),s=vc(t.intensity,gc.intensity,.25,4),c=vc(t.bloom,gc.bloom,0,10),l=vc(t.bloomStrength,gc.bloomStrength,0,3),u=vc(t.persistence,gc.persistence,0,1),d=!!(t.graticule??gc.graticule),f=vc(t.graticuleDivs,gc.graticuleDivs,4,16),m=vc(t.noiseFloor,gc.noiseFloor,0,.1),h=t.palette??gc.palette,g=t._prevOutput??null,_=vc(t._frameIndex,0,0,2**53-1),v=e.width,y=e.height,b=mc[a]??mc[uc],x=h.name,S=Number(h.options?.levels??256),C=x===`nearest`&&Number.isFinite(S)&&S>=256;if(L()&&t._webglAcceleration!==!1){let t=cc(e,v,y,{display:r,phosphorColor:[...b],beamWidth:o,intensity:s,bloom:c,bloomStrength:l,persistence:u,graticule:d,graticuleDivs:f,noiseFloor:m,frameIndex:_,prevOutput:g});if(t){let e=C?t:p(t,v,y,h);if(e)return J(`Oscilloscope`,`WebGL2`,`${r} ${a} persistence=${u}${C?``:`+palettePass`}`),e}}let w=V(e,!1),T=e.getContext(`2d`),E=w.getContext(`2d`);if(!T||!E)return e;let D=T.getImageData(0,0,v,y).data,O=xc(D,v,y,r,Math.max(.5,o)),ee=new Float32Array(O.length),k=_c(_*3571+41);for(let e=0;e<O.length;e+=1)ee[e]=Math.min(1,1-Math.exp(-O[e]*Math.max(0,s))+k()*Math.max(0,m));let A=Math.min(10,Math.max(0,Math.round(c))),j=Sc(ee,v,y,A),M=new Uint8ClampedArray(D.length),N=[2,3,2];for(let e=0;e<y;e+=1)for(let t=0;t<v;t+=1){let n=e*v+t,r=n*4,i=Math.min(1,ee[n]+(A>0?j[n]*l:0));H(M,r,N[0]+i*(b[0]-N[0]),N[1]+i*(b[1]-N[1]),N[2]+i*(b[2]-N[2]),255)}if(d){let e=Math.max(2,Math.round(f)),t=v/e,n=y/e;for(let e=0;e<y;e+=1)for(let r=0;r<v;r+=1){let i=r%t<1||e%n<1||r===v-1||e===y-1,a=Math.abs(r-v/2)<1||Math.abs(e-y/2)<1;if(!i&&!a)continue;let o=(e*v+r)*4,s=a?.1:.065;M[o]=Math.min(255,M[o]+b[0]*s),M[o+1]=Math.min(255,M[o+1]+b[1]*s),M[o+2]=Math.min(255,M[o+2]+b[2]*s)}}if(u>0&&g?.length===M.length){let e=Math.max(0,Math.min(1,u));for(let t=0;t<M.length;t+=4)M[t]=Math.max(M[t],g[t]*e),M[t+1]=Math.max(M[t+1],g[t+1]*e),M[t+2]=Math.max(M[t+2],g[t+2]*e)}return E.putImageData(new ImageData(M,v,y),0,0),C?w:p(w,v,y,h)??w},options:gc,optionTypes:hc,defaults:gc,description:`Image-derived luma waveform, column trace, or RGB parade rendered as a persistent phosphor instrument display`,temporal:!0}),wc={gain:{type:j,range:[1,8],step:.1,default:4,desc:`Visible-luminance exposure multiplier before phosphor display`},grain:{type:j,range:[0,1],step:.01,default:.3,desc:`Equivalent-background and signal-dependent shot noise`},bloomRadius:{type:j,range:[0,8],step:1,default:3,desc:`Phosphor glow radius around bright areas`},bloomStrength:{type:j,range:[0,2],step:.05,default:.6,desc:`Phosphor bloom intensity`},vignette:{type:j,range:[0,1],step:.01,default:.7,desc:`Circular optical edge darkening`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:15,desc:`Noise refresh rate in frames per second`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Start or stop the changing intensifier noise pattern`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)}},palette:{type:Y,default:E,desc:`Optional final palette mapping after the green phosphor response`}},Tc={gain:wc.gain.default,grain:wc.grain.default,bloomRadius:wc.bloomRadius.default,bloomStrength:wc.bloomStrength.default,vignette:wc.vignette.default,animSpeed:wc.animSpeed.default,palette:{...wc.palette.default,options:{levels:256}}},Ec=`#version 300 es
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
`,el=`#version 300 es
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
`,tl=`#version 300 es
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
`,nl=null,rl=(e,t,n,r)=>{if(t.w===n&&t.h===r&&t.fboA)return;let i=(t,n)=>{t&&e.deleteTexture(t),n&&e.deleteFramebuffer(n)};i(t.texA,t.fboA),i(t.texB,t.fboB),i(t.texC,t.fboC);let a=()=>{let t=e.createTexture(),i=e.createFramebuffer();return!t||!i?null:(e.bindTexture(e.TEXTURE_2D,t),e.texImage2D(e.TEXTURE_2D,0,e.RG8,n,r,0,e.RG,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,i),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0),[t,i])},o=a(),s=a(),c=a();t.texA=o?.[0]??null,t.fboA=o?.[1]??null,t.texB=s?.[0]??null,t.fboB=s?.[1]??null,t.texC=c?.[0]??null,t.fboC=c?.[1]??null,t.w=n,t.h=r},il=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},al=(e,t,n,r,i,a,o)=>{e.bindFramebuffer(e.FRAMEBUFFER,t),e.viewport(0,0,n,r),e.useProgram(i.prog),a(),e.bindVertexArray(o),e.drawArrays(e.TRIANGLE_STRIP,0,4)},ol=U({name:`Night vision`,func:(e,t=Tc)=>{let n={...Tc,...t},r={...n,gain:W(n.gain,Tc.gain,1,8),grain:W(n.grain,Tc.grain,0,1),bloomRadius:W(n.bloomRadius,Tc.bloomRadius,0,8,!0),bloomStrength:W(n.bloomStrength,Tc.bloomStrength,0,2),vignette:W(n.vignette,Tc.vignette,0,1),animSpeed:W(n.animSpeed,Tc.animSpeed,1,30,!0),palette:mt(n.palette,Tc.palette)},{gain:a,grain:o,bloomRadius:c,bloomStrength:l,vignette:u,palette:d}=r,f=r._frameIndex||0,m=e.width,h=e.height;if(L()&&r._webglAcceleration!==!1){let t=I();if(t){let{gl:n,canvas:r}=t,s=(e=>nl||={amp:i(e,Ec,[`u_source`,`u_gain`]),blur:i(e,el,[`u_input`,`u_res`,`u_radius`,`u_axis`,`u_threshold`]),comp:i(e,tl,[`u_lum`,`u_bloom`,`u_source`,`u_res`,`u_bloomStrength`,`u_grain`,`u_vignette`,`u_seed`]),fboA:null,texA:null,fboB:null,texB:null,fboC:null,texC:null,w:0,h:0})(n),g=F(n);if(q(r,m,h),rl(n,s,m,h),s.fboA&&s.fboB&&s.fboC&&s.texA&&s.texB&&s.texC){let t=K(n,`nightVision:source`,m,h);G(n,t,e),al(n,s.fboA,m,h,s.amp,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,t.tex),n.uniform1i(s.amp.uniforms.u_source,0),n.uniform1f(s.amp.uniforms.u_gain,a)},g);let i=Math.max(0,Math.min(8,Math.round(c)));i>0&&l>0?(al(n,s.fboB,m,h,s.blur,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,s.texA),n.uniform1i(s.blur.uniforms.u_input,0),n.uniform2f(s.blur.uniforms.u_res,m,h),n.uniform1i(s.blur.uniforms.u_radius,i),n.uniform2f(s.blur.uniforms.u_axis,1,0),n.uniform1f(s.blur.uniforms.u_threshold,.6)},g),al(n,s.fboC,m,h,s.blur,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,s.texB),n.uniform1i(s.blur.uniforms.u_input,0),n.uniform2f(s.blur.uniforms.u_res,m,h),n.uniform1i(s.blur.uniforms.u_radius,i),n.uniform2f(s.blur.uniforms.u_axis,0,1),n.uniform1f(s.blur.uniforms.u_threshold,0)},g)):(n.bindFramebuffer(n.FRAMEBUFFER,s.fboC),n.viewport(0,0,m,h),n.clearColor(0,0,0,1),n.clear(n.COLOR_BUFFER_BIT)),al(n,null,m,h,s.comp,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,s.texA),n.uniform1i(s.comp.uniforms.u_lum,0),n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,s.texC),n.uniform1i(s.comp.uniforms.u_bloom,1),n.activeTexture(n.TEXTURE2),n.bindTexture(n.TEXTURE_2D,t.tex),n.uniform1i(s.comp.uniforms.u_source,2),n.uniform2f(s.comp.uniforms.u_res,m,h),n.uniform1f(s.comp.uniforms.u_bloomStrength,l),n.uniform1f(s.comp.uniforms.u_grain,o),n.uniform1f(s.comp.uniforms.u_vignette,u),n.uniform1f(s.comp.uniforms.u_seed,(f*7919+31337)%1e6*.001)},g);let _=B(r,m,h);if(_){let e=Z(d),t=e?_:p(_,m,h,d);if(t)return J(`Night vision`,`WebGL2`,`gain=${a} bloom=${c}${e?``:`+palettePass`}`),t}}}}s(`Night vision`,!1,`fallback JS`);let g=V(e,!1),_=e.getContext(`2d`),y=g.getContext(`2d`);if(!_||!y)return e;let b=_.getImageData(0,0,m,h).data,S=b.length,C=il(f*7919+31337),w=new Float32Array(m*h);for(let e=0;e<h;e++)for(let t=0;t<m;t++){let n=R(t,e,m),r=(b[n+3]/255>0?b[n]*.2126+b[n+1]*.7152+b[n+2]*.0722:0)/255,i=st(r,a);w[e*m+t]=i}let T=c,E=w;if(T>0&&l>0){let e=new Float32Array(m*h);for(let t=0;t<m*h;t++)e[t]=Math.max(0,w[t]-.6)*(b[t*4+3]/255);let t=new Float32Array(m*h);for(let n=0;n<h;n++)for(let r=0;r<m;r++){let i=0,a=0;for(let t=-T;t<=T;t++){let o=Math.max(0,Math.min(m-1,r+t));i+=e[n*m+o],a++}t[n*m+r]=i/a}let n=new Float32Array(m*h);for(let e=0;e<m;e++)for(let r=0;r<h;r++){let i=0,a=0;for(let n=-T;n<=T;n++){let o=Math.max(0,Math.min(h-1,r+n));i+=t[o*m+e],a++}n[r*m+e]=i/a}E=new Float32Array(m*h);for(let e=0;e<m*h;e++)E[e]=Math.min(1,w[e]+n[e]*l)}let D=m/2,O=h/2,ee=Math.min(D,O),k=new Uint8ClampedArray(S);for(let e=0;e<h;e++)for(let t=0;t<m;t++){let n=R(t,e,m),r=e*m+t,i=E[r];if(o>0){let e=ct(i,o);i+=(C()+C()-1)*e}if(u>0){let n=(t-D)/ee,r=(e-O)/ee,a=Math.sqrt(n*n+r*r),o=1-u*.3;if(a>o){let e=1-Math.min(1,(a-o)/(1-o+.001));i*=e*e}a>1&&(i=0)}i=Math.max(0,Math.min(1,i));let a=Math.round(20*i),s=Math.round(255*i),c=Math.round(20*i),l=x(d,v(a,s,c,b[n+3]),d.options,!1);H(k,n,l[0],l[1],l[2],b[n+3])}return y.putImageData(new ImageData(k,m,h),0,0),g},options:Tc,optionTypes:wc,defaults:Tc,description:`Visible-luminance image-intensifier proxy with MCP-like gain, signal-dependent noise, green phosphor bloom, and tube vignette`,temporal:!0});he(()=>{nl=null});var sl=`#version 300 es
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
`,cl=`#version 300 es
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
`,ll=`#version 300 es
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
`,ul=null,dl=[`u_source`,`u_res`,`u_weaveX`,`u_weaveY`,`u_warmth`,`u_flickerMul`,`u_grain`,`u_grainSeed`,`u_vignette`,`u_dustCount`,`u_dust[0]`,`u_dustOpacity[0]`,`u_scratchCount`,`u_scratchA[0]`,`u_scratchB[0]`,`u_levels`],fl=(e,t,n,r)=>{let a=I();if(!a)return null;let{gl:o,canvas:s}=a,c=(e=>ul||={composite:i(e,sl,dl),bloomH:i(e,cl,[`u_input`,`u_res`,`u_radius`]),bloomV:i(e,ll,[`u_composite`,`u_brightH`,`u_res`,`u_radius`,`u_bloom`])})(o),u=F(o),d=Math.min(64,r.dust.length),f=new Float32Array(192),p=new Float32Array(64);for(let e=0;e<d;e++)f[e*3]=r.dust[e].x,f[e*3+1]=r.dust[e].y,f[e*3+2]=r.dust[e].radius,p[e]=r.dust[e].opacity;let m=Math.min(16,r.scratches.length),h=new Float32Array(64),g=new Float32Array(64);for(let e=0;e<m;e++){let t=r.scratches[e];h[e*4]=t.x,h[e*4+1]=t.opacity,h[e*4+2]=t.polarity,h[e*4+3]=t.width,g[e*4]=t.yStart,g[e*4+1]=t.yEnd,g[e*4+2]=t.wobble,g[e*4+3]=t.phase}let _=Math.max(1,Math.min(15,Math.round(r.bloomRadius)));q(s,t,n);let v=K(o,`projection:source`,t,n);G(o,v,e);let y=K(o,`projection:composite`,t,n),b=K(o,`projection:brightH`,t,n);return l(o,y,t,n,c.composite,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,v.tex),o.uniform1i(c.composite.uniforms.u_source,0),o.uniform2f(c.composite.uniforms.u_res,t,n),o.uniform1i(c.composite.uniforms.u_weaveX,r.weaveX),o.uniform1i(c.composite.uniforms.u_weaveY,r.weaveY),o.uniform1f(c.composite.uniforms.u_warmth,r.warmth),o.uniform1f(c.composite.uniforms.u_flickerMul,r.flickerMul),o.uniform1f(c.composite.uniforms.u_grain,r.grain),o.uniform1f(c.composite.uniforms.u_grainSeed,r.grainSeed),o.uniform1f(c.composite.uniforms.u_vignette,r.vignette),o.uniform1i(c.composite.uniforms.u_dustCount,d);let e=c.composite.uniforms[`u_dust[0]`];e&&o.uniform3fv(e,f);let i=c.composite.uniforms[`u_dustOpacity[0]`];i&&o.uniform1fv(i,p),o.uniform1i(c.composite.uniforms.u_scratchCount,m);let a=c.composite.uniforms[`u_scratchA[0]`];a&&o.uniform4fv(a,h);let s=c.composite.uniforms[`u_scratchB[0]`];s&&o.uniform4fv(s,g),o.uniform1f(c.composite.uniforms.u_levels,r.levels)},u),r.bloom>0?(l(o,b,t,n,c.bloomH,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,y.tex),o.uniform1i(c.bloomH.uniforms.u_input,0),o.uniform2f(c.bloomH.uniforms.u_res,t,n),o.uniform1i(c.bloomH.uniforms.u_radius,_)},u),l(o,null,t,n,c.bloomV,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,y.tex),o.uniform1i(c.bloomV.uniforms.u_composite,0),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,b.tex),o.uniform1i(c.bloomV.uniforms.u_brightH,1),o.uniform2f(c.bloomV.uniforms.u_res,t,n),o.uniform1i(c.bloomV.uniforms.u_radius,_),o.uniform1f(c.bloomV.uniforms.u_bloom,r.bloom)},u)):l(o,null,t,n,c.bloomV,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,y.tex),o.uniform1i(c.bloomV.uniforms.u_composite,0),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,y.tex),o.uniform1i(c.bloomV.uniforms.u_brightH,1),o.uniform2f(c.bloomV.uniforms.u_res,t,n),o.uniform1i(c.bloomV.uniforms.u_radius,0),o.uniform1f(c.bloomV.uniforms.u_bloom,0)},u),B(s,t,n)},pl={gateWeave:{type:j,range:[0,10],step:.5,default:2,desc:`Projector gate weave jitter in pixels`},grain:{type:j,range:[0,1],step:.01,default:.15,desc:`Film grain noise intensity`},dustAmount:{type:j,range:[0,1],step:.01,default:.2,desc:`Area-scaled dark dust and gate-debris density`},scratchAmount:{type:j,range:[0,1],step:.01,default:.15,desc:`Vertical emulsion-scratch density — nonzero settings retain at least one line`},flicker:{type:j,range:[0,.2],step:.005,default:.05,desc:`Frame-to-frame brightness flicker`},vignette:{type:j,range:[0,1],step:.01,default:.3,desc:`Edge darkening intensity`},warmth:{type:j,range:[0,1],step:.01,default:.3,desc:`Warm color cast`},bloom:{type:j,range:[0,2],step:.05,default:.4,desc:`Highlight bloom strength`},bloomRadius:{type:j,range:[1,15],step:1,default:6,desc:`Bloom glow radius`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:18,desc:`Projection frame rate for weave, grain, dust, scratches, and flicker`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Animate the mechanical projector and frame-specific film artifacts`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||18)}},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},ml={gateWeave:pl.gateWeave.default,grain:pl.grain.default,dustAmount:pl.dustAmount.default,scratchAmount:pl.scratchAmount.default,flicker:pl.flicker.default,vignette:pl.vignette.default,warmth:pl.warmth.default,bloom:pl.bloom.default,bloomRadius:pl.bloomRadius.default,animSpeed:pl.animSpeed.default,palette:{...pl.palette.default,options:{levels:256}}},hl=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},gl=U({name:`Projection film`,func:(e,t=ml)=>{let{gateWeave:n=ml.gateWeave,grain:r=ml.grain,dustAmount:i=ml.dustAmount,scratchAmount:a=ml.scratchAmount,flicker:o=ml.flicker,vignette:s=ml.vignette,warmth:c=ml.warmth,bloom:l=ml.bloom,bloomRadius:u=ml.bloomRadius,palette:d=ml.palette}=t,f=t._frameIndex??0,m=e.width,h=e.height,g=hl(f*7919+31337),_=n>0?Math.round((g()-.5)*n*2):0,y=n>0?Math.round((g()-.5)*n*2):0,b=1+(g()-.5)*o*2,S=hl(f*4391+17),C=hl(f*1013+7),w=en(m,h,i,a,C(),S()),T=[];if(w.scratches>0){let e=Math.min(1,Math.max(0,Number.isFinite(a)?a:ml.scratchAmount)),t=.45+.55*Math.sqrt(e);for(let n=0;n<w.scratches;n++){let n=S()<.55,r=n?0:Math.floor(S()*h*.25),i=n?h-1:Math.min(h-1,Math.floor(r+h*(.55+S()*.35))),a=S()<.45;T.push({x:Math.floor(S()*m),opacity:(.28+S()*.45)*t,polarity:a?-(.45+S()*.55):.2+S()*.8,width:(.45+S()*.9)*(.55+.45*Math.sqrt(e)),yStart:r,yEnd:i,wobble:S()*1.4*t,phase:S()*Math.PI*2})}}let E=[];if(w.dust>0){let e=Math.max(.75,Math.sqrt(m*h/307200));for(let t=0;t<w.dust;t++)E.push({x:Math.floor(C()*m),y:Math.floor(C()*h),radius:Math.min(6,1+Math.floor(C()*2*e)),opacity:.3+C()*.7})}let D=m/2,O=h/2,ee=Math.sqrt(D*D+O*O),k=f%256*2731+5381;if(L()&&t._webglAcceleration!==!1){let t=E.map(e=>({x:e.x,y:e.y,radius:e.radius,opacity:e.opacity})),i=d.name===`nearest`,a=fl(e,m,h,{weaveX:_,weaveY:y,warmth:c,flickerMul:b,grain:r,grainSeed:k,vignette:s,dust:t,scratches:T,bloom:l,bloomRadius:u,levels:i?d.options?.levels??256:256});if(a){let e=i?a:p(a,m,h,d);if(e)return J(`Projection film`,`WebGL2`,`weave=${n} dust=${t.length} scratches=${T.length} bloom=${l}${i?``:`+palettePass`}`),e}}let A=V(e,!1),j=e.getContext(`2d`),M=A.getContext(`2d`);if(!j||!M)return e;let N=j.getImageData(0,0,m,h).data,P=new Uint8ClampedArray(N.length);for(let e=0;e<h;e++)for(let t=0;t<m;t++){let n=R(t,e,m),i=Math.max(0,Math.min(m-1,t+_)),a=Math.max(0,Math.min(h-1,e+y)),o=R(i,a,m),l=N[o],u=N[o+1],f=N[o+2];if(c>0&&(l+=(255-l)*c*.12,u+=(255-u)*c*.04,f*=1-c*.08),l*=b,u*=b,f*=b,r>0){let n=(.2126*l+.7152*u+.0722*f)/255,i=Ct(t,e,k)*dt(n,r)*255;l+=i,u+=i,f+=i}if(s>0){let n=t-D,r=e-O,i=Math.sqrt(n*n+r*r)/ee,a=1-i*i*s;l*=a,u*=a,f*=a}l=Math.max(0,Math.min(255,l)),u=Math.max(0,Math.min(255,u)),f=Math.max(0,Math.min(255,f));let p=N[o+3],g=x(d,v(l,u,f,p),d.options,!1);H(P,n,g[0],g[1],g[2],p)}for(let e of E)for(let t=-e.radius;t<=e.radius;t++)for(let n=-e.radius;n<=e.radius;n++){if(n*n+t*t>e.radius*e.radius)continue;let r=e.x+n,i=e.y+t;if(r<0||r>=m||i<0||i>=h)continue;let a=R(r,i,m),o=e.opacity;P[a]=Math.max(0,Math.round(P[a]*(1-o))),P[a+1]=Math.max(0,Math.round(P[a+1]*(1-o))),P[a+2]=Math.max(0,Math.round(P[a+2]*(1-o)))}for(let e of T)for(let t=e.yStart;t<=e.yEnd;t++){let n=e.x+Math.sin(t*.055+e.phase)*e.wobble,r=Math.max(0,Math.floor(n-e.width-1)),i=Math.min(m-1,Math.ceil(n+e.width+1));for(let a=r;a<=i;a++){let r=Math.abs(a-n),i=Math.max(0,Math.min(1,e.width+1-r));if(i<=0)continue;let o=R(a,t,m),s=e.opacity*i;if(e.polarity<0){let t=s*Math.abs(e.polarity);P[o]=Math.round(P[o]*(1-t)),P[o+1]=Math.round(P[o+1]*(1-t)),P[o+2]=Math.round(P[o+2]*(1-t))}else{let t=[190+65*e.polarity,175+80*e.polarity,155+100*e.polarity];P[o]=Math.min(255,Math.round(P[o]+(t[0]-P[o])*s)),P[o+1]=Math.min(255,Math.round(P[o+1]+(t[1]-P[o+1])*s)),P[o+2]=Math.min(255,Math.round(P[o+2]+(t[2]-P[o+2])*s))}}}if(l>0){let e=Math.round(u),t=new Float32Array(P.length);for(let e=0;e<P.length;e+=4)t[e]=Math.max(0,P[e]-160),t[e+1]=Math.max(0,P[e+1]-160),t[e+2]=Math.max(0,P[e+2]-160);let n=new Float32Array(P.length);for(let r=0;r<h;r++)for(let i=0;i<m;i++){let a=0,o=0,s=0,c=0;for(let n=-e;n<=e;n++){let e=Math.max(0,Math.min(m-1,i+n)),l=R(e,r,m);a+=t[l],o+=t[l+1],s+=t[l+2],c++}let l=R(i,r,m);n[l]=a/c,n[l+1]=o/c,n[l+2]=s/c}let r=new Float32Array(P.length);for(let t=0;t<m;t++)for(let i=0;i<h;i++){let a=0,o=0,s=0,c=0;for(let r=-e;r<=e;r++){let e=Math.max(0,Math.min(h-1,i+r)),l=R(t,e,m);a+=n[l],o+=n[l+1],s+=n[l+2],c++}let l=R(t,i,m);r[l]=a/c,r[l+1]=o/c,r[l+2]=s/c}for(let e=0;e<P.length;e+=4)P[e]=Math.min(255,P[e]+r[e]*l),P[e+1]=Math.min(255,P[e+1]+r[e+1]*l),P[e+2]=Math.min(255,P[e+2]+r[e+2]*l)}return M.putImageData(new ImageData(P,m,h),0,0),A},options:ml,optionTypes:pl,defaults:ml,description:`Mechanical 16/35 mm projection with gate weave, density grain, area-scaled dark debris, emulsion scratches, lamp flicker, and lens bloom`,temporal:!0}),_l=`#version 300 es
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
`,vl=null,yl=(e,t,n,r,a,o,s,c)=>{let u=I();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>vl||={prog:i(e,_l,[`u_source`,`u_res`,`u_warmth`,`u_fadedBlacks`,`u_saturation`,`u_grain`,`u_vignette`])})(d),m=F(d);q(f,t,n);let h=K(d,`polaroid:source`,t,n);return G(d,h,e),l(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.prog.uniforms.u_source,0),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform1f(p.prog.uniforms.u_warmth,r),d.uniform1f(p.prog.uniforms.u_fadedBlacks,a),d.uniform1f(p.prog.uniforms.u_saturation,o),d.uniform1f(p.prog.uniforms.u_grain,s),d.uniform1f(p.prog.uniforms.u_vignette,c)},m),B(f,t,n)},bl={warmth:{type:j,range:[0,1],step:.01,default:.4,desc:`Warm color cast intensity`},fadedBlacks:{type:j,range:[0,50],step:1,default:20,desc:`Lift shadows for faded film look`},saturation:{type:j,range:[0,2],step:.05,default:.8,desc:`Color saturation level`},grain:{type:j,range:[0,.5],step:.01,default:.08,desc:`Fixed developed-film grain amount`},vignette:{type:j,range:[0,1],step:.01,default:.35,desc:`Edge darkening intensity`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},xl={warmth:bl.warmth.default,fadedBlacks:bl.fadedBlacks.default,saturation:bl.saturation.default,grain:bl.grain.default,vignette:bl.vignette.default,palette:{...bl.palette.default,options:{levels:256}}},Sl=U({name:`Polaroid`,func:(e,t=xl)=>{let{warmth:n=xl.warmth,fadedBlacks:r=xl.fadedBlacks,saturation:i=xl.saturation,grain:a=xl.grain,vignette:o=xl.vignette,palette:s=xl.palette}=t,c=e.width,l=e.height,u=yl(e,c,l,n,r,i,a,o);if(!u)return e;let d=Z(s),f=d?u:p(u,c,l,s);return J(`Polaroid`,`WebGL2`,`warmth=${n} grain=${a}${d?``:`+palettePass`}`),f??e},options:xl,optionTypes:bl,defaults:xl,description:`Developed instant-film grade with warm dye balance, lifted shadows, restrained saturation, fixed grain, and optical vignetting`,requiresGL:!0}),Cl=`#version 300 es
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
`,wl=null,Tl=(e,t,n,r,a,o,s,c,u)=>{let d=I();if(!d)return null;let{gl:f,canvas:p}=d,m=(e=>wl||={prog:i(e,Cl,[`u_source`,`u_res`,`u_downRes`,`u_threshold`,`u_contrast`,`u_ditherStrength`,`u_pixelGrid`])})(f),h=F(f);q(p,t,n);let g=K(f,`nokiaLcd:source`,t,n);return G(f,g,e),l(f,null,t,n,m.prog,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,g.tex),f.uniform1i(m.prog.uniforms.u_source,0),f.uniform2f(m.prog.uniforms.u_res,t,n),f.uniform2f(m.prog.uniforms.u_downRes,r,a),f.uniform1f(m.prog.uniforms.u_threshold,o),f.uniform1f(m.prog.uniforms.u_contrast,s),f.uniform1f(m.prog.uniforms.u_ditherStrength,c),f.uniform1i(m.prog.uniforms.u_pixelGrid,+!!u)},h),B(p,t,n)},El={columns:{type:j,range:[42,168],step:1,default:84,desc:`LCD horizontal pixel resolution`},rows:{type:j,range:[24,96],step:1,default:48,desc:`LCD vertical pixel resolution`},threshold:{type:j,range:[0,255],step:1,default:128,desc:`Black/white threshold for 1-bit display`},contrast:{type:j,range:[.5,3],step:.05,default:1.25,desc:`Contrast boost before thresholding`},ditherStrength:{type:j,range:[0,1],step:.05,default:.65,desc:`Display-native 4×4 ordered decisions that preserve tone using only the two physical LCD states`},pixelGrid:{type:X,default:!0,desc:`Show off-state inter-pixel gaps when the output scale can resolve them without obscuring active cells`},palette:{type:Y,default:E,desc:`Optional palette remapping after the two-state LCD rendering`}},eu={columns:El.columns.default,rows:El.rows.default,threshold:El.threshold.default,contrast:El.contrast.default,ditherStrength:El.ditherStrength.default,pixelGrid:El.pixelGrid.default,palette:{...El.palette.default,options:{levels:256}}},tu=U({name:`Nokia LCD`,func:(e,t=eu)=>{let{columns:n,rows:r,threshold:i,contrast:a,ditherStrength:o,pixelGrid:s,palette:c}={...eu,...t},l=e.width,u=e.height,d=Tl(e,l,u,n,r,i,a,o,s);if(!d)return e;let f=Z(c),m=f?d:p(d,l,u,c);return J(`Nokia LCD`,`WebGL2`,`${n}x${r}${f?``:`+palettePass`}`),m??e},optionTypes:El,options:eu,defaults:eu,description:`PCD8544-style 84×48 two-state LCD with display-grid ordered dithering and preserved green optical states`,requiresGL:!0}),nu=`#version 300 es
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
`,ru=null,iu=(e,t,n,r,a)=>{let o=I();if(!o)return null;let{gl:s,canvas:c}=o,u=(e=>ru||={prog:i(e,nu,[`u_source`,`u_step`,`u_transitionWidth`,`u_halfStep`])})(s),d=F(s);q(c,t,n);let f=K(s,`smoothPosterize:source`,t,n);G(s,f,e);let p=255/(r-1),m=p*a*.5,h=p/2;return l(s,null,t,n,u.prog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,f.tex),s.uniform1i(u.prog.uniforms.u_source,0),s.uniform1f(u.prog.uniforms.u_step,p),s.uniform1f(u.prog.uniforms.u_transitionWidth,m),s.uniform1f(u.prog.uniforms.u_halfStep,h)},d),B(c,t,n)},au={levels:{type:j,range:[2,16],step:1,default:5,desc:`Number of color levels`},smoothness:{type:j,range:[0,1],step:.05,default:.5,desc:`Transition smoothness between levels`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},ou={levels:au.levels.default,smoothness:au.smoothness.default,palette:{...au.palette.default,options:{levels:256}}},su=U({name:`Smooth Posterize`,func:(e,t=ou)=>{let{levels:n,smoothness:r,palette:i}=t,a=e.width,o=e.height,s=iu(e,a,o,n,r);if(!s)return e;let c=Z(i),l=c?s:p(s,a,o,i);return J(`Smooth Posterize`,`WebGL2`,`levels=${n} smooth=${r}${c?``:`+palettePass`}`),l??e},optionTypes:au,options:ou,defaults:ou,requiresGL:!0}),cu=`#version 300 es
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
`,lu=null,uu=(e,t,n,r,a)=>{let o=I();if(!o)return null;let{gl:s,canvas:c}=o,u=(e=>lu||={prog:i(e,cu,[`u_source`,`u_res`,`u_dx`,`u_dy`,`u_strength`])})(s),d=F(s);q(c,t,n);let f=K(s,`smudge:source`,t,n);return G(s,f,e),l(s,null,t,n,u.prog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,f.tex),s.uniform1i(u.prog.uniforms.u_source,0),s.uniform2f(u.prog.uniforms.u_res,t,n),s.uniform1f(u.prog.uniforms.u_dx,Math.cos(a)),s.uniform1f(u.prog.uniforms.u_dy,Math.sin(a)),s.uniform1i(u.prog.uniforms.u_strength,Math.max(1,Math.min(30,Math.round(r))))},d),B(c,t,n)},du={strength:{type:j,range:[1,30],step:1,default:10,desc:`Smudge distance in pixels`},direction:{type:j,range:[0,360],step:5,default:90,desc:`Smudge direction in degrees`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},fu={strength:du.strength.default,direction:du.direction.default,palette:{...du.palette.default,options:{levels:256}}},pu=U({name:`Smudge`,func:(e,t=fu)=>{let{strength:n,direction:r,palette:i}=t,a=e.width,o=e.height,s=uu(e,a,o,n,r*Math.PI/180);if(!s)return e;let c=Z(i),l=c?s:p(s,a,o,i);return J(`Smudge`,`WebGL2`,`strength=${n} dir=${r}${c?``:`+palettePass`}`),l??e},optionTypes:du,options:fu,defaults:fu,requiresGL:!0}),mu={angle:{type:j,range:[-180,180],step:1,default:15,desc:`Rotation angle in degrees`},spinPerFrame:{type:j,rate:!0,range:[-45,45],step:.5,default:2,desc:`Additional degrees of rotation applied every animation frame`},bgColor:{type:z,default:[0,0,0],desc:`Fill color for exposed corners`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:15,desc:`Playback speed when using the built-in animation toggle`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Start or stop rotation by the configured degrees per frame`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)}}},hu={angle:mu.angle.default,spinPerFrame:mu.spinPerFrame.default,bgColor:mu.bgColor.default,palette:{...mu.palette.default,options:{levels:256}},animSpeed:mu.animSpeed.default},gu=`#version 300 es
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
`,_u=null,vu=U({name:`Rotate`,func:(e,t=hu)=>{let n=Number(t.angle??hu.angle),r=Number(t.spinPerFrame??hu.spinPerFrame),a=Array.isArray(t.bgColor)?t.bgColor:hu.bgColor,o=t.palette??hu.palette,c=Number(t._frameIndex??0),u=e.width,d=e.height,f=n+r*c,m=-f*Math.PI/180,h=Math.cos(m),g=Math.sin(m);if(L()&&t._webglAcceleration!==!1){let t=I();if(t){let{gl:n,canvas:r}=t,s=(e=>_u||={rot:i(e,gu,[`u_source`,`u_res`,`u_cos`,`u_sin`,`u_bg`,`u_levels`])})(n),c=F(n);q(r,u,d);let m=K(n,`rotate:source`,u,d);G(n,m,e),n.bindTexture(n.TEXTURE_2D,m.tex),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.LINEAR),l(n,null,u,d,s.rot,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,m.tex),n.uniform1i(s.rot.uniforms.u_source,0),n.uniform2f(s.rot.uniforms.u_res,u,d),n.uniform1f(s.rot.uniforms.u_cos,h),n.uniform1f(s.rot.uniforms.u_sin,g),n.uniform3f(s.rot.uniforms.u_bg,a[0]/255,a[1]/255,a[2]/255);let e=Z(o),t=o.options;n.uniform1f(s.rot.uniforms.u_levels,e?t?.levels??256:256)},c);let _=B(r,u,d);if(n.bindTexture(n.TEXTURE_2D,m.tex),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.NEAREST),_){let e=Z(o),t=e?_:p(_,u,d,o);if(t)return J(`Rotate`,`WebGL2`,`angle=${f.toFixed(1)}${e?``:`+palettePass`}`),t}}}s(`Rotate`,!1,`fallback JS`);let _=V(e,!1),y=e.getContext(`2d`),b=_.getContext(`2d`);if(!y||!b)return e;let S=y.getImageData(0,0,u,d).data,C=new Uint8ClampedArray(S.length),w=(u-1)/2,T=(d-1)/2,E=[0,0,0,0];for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=t-w,r=e-T,i=w+n*h-r*g,s=T+n*g+r*h,c=R(t,e,u),l=Math.max(0,Math.min(1,Math.min(i,u-1-i,s,d-1-s)+1));or(S,u,d,i,s,E);let f=e=>Math.round((a[e]??255)*(1-l)+E[e]*l),p=Math.round(255*(1-l)+E[3]*l),m=x(o,v(f(0),f(1),f(2),p),o.options,!1);H(C,c,m[0],m[1],m[2],p)}return b.putImageData(new ImageData(C,u,d),0,0),_},optionTypes:mu,options:hu,defaults:hu,temporal:!0}),yu={SCALE2X:`SCALE2X`,EAGLE:`EAGLE`,NEAREST:`NEAREST`},bu={SCALE2X:0,EAGLE:1,NEAREST:2},xu={algorithm:{type:t,options:[{name:`Scale2x`,value:yu.SCALE2X},{name:`Eagle`,value:yu.EAGLE},{name:`Nearest`,value:yu.NEAREST}],default:yu.SCALE2X,desc:`Pixel-art upscaling algorithm`},pixelSize:{type:j,range:[1,32],step:1,default:4,desc:`Size of the picture's pixels. Anything above 1 makes pixel art of a photo first; leave 1 for real pixel art`},tolerance:{type:j,range:[0,.5],step:.01,default:.08,desc:`How different two colors can be and still count as the same line`,visibleWhen:e=>e.algorithm!==yu.NEAREST},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},Su={algorithm:xu.algorithm.default,pixelSize:xu.pixelSize.default,tolerance:xu.tolerance.default,palette:{...xu.palette.default,options:{levels:256}}},Cu=(e,t,n,r)=>{let i=Math.ceil(t/r),a=Math.ceil(n/r);if(r===1)return{buf:e,width:i,height:a};let o=new Uint8ClampedArray(i*a*4);for(let s=0;s<a;s++)for(let a=0;a<i;a++){let c=0,l=0,u=0,d=0,f=0;for(let i=s*r;i<Math.min(n,(s+1)*r);i++)for(let n=a*r;n<Math.min(t,(a+1)*r);n++){let r=R(n,i,t);c+=e[r]*e[r+3],l+=e[r+1]*e[r+3],u+=e[r+2]*e[r+3],d+=e[r+3],f++}let p=(s*i+a)*4;d>0&&(o[p]=c/d,o[p+1]=l/d,o[p+2]=u/d),o[p+3]=d/f}return{buf:o,width:i,height:a}},wu=(e,t,n,r)=>{e[t]=n[r],e[t+1]=n[r+1],e[t+2]=n[r+2],e[t+3]=n[r+3]},Tu=`#version 300 es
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
`,Eu=`#version 300 es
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
`,ed=null,td=U({name:`Pixel Art Upscale`,func:(e,t=Su)=>{let{algorithm:n,palette:r}=t,a=Math.max(1,Math.min(32,Math.round(t.pixelSize??1))),o=Math.max(0,t.tolerance??0),c=e.width,u=e.height,d=c*2,f=u*2;if(L()&&t._webglAcceleration!==!1){let t=I();if(t){let{gl:s,canvas:m}=t,h=(e=>ed||={reduce:i(e,Tu,[`u_source`,`u_res`,`u_grid`,`u_size`]),up:i(e,Eu,[`u_source`,`u_inRes`,`u_outRes`,`u_size`,`u_tolerance`,`u_algo`])})(s),g=F(s);q(m,d,f);let _=K(s,`scale2x:source`,c,u);G(s,_,e);let v=Math.ceil(c/a),y=Math.ceil(u/a),b=_;a>1&&(b=K(s,`scale2x:art`,v,y),l(s,b,v,y,h.reduce,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,_.tex),s.uniform1i(h.reduce.uniforms.u_source,0),s.uniform2f(h.reduce.uniforms.u_res,c,u),s.uniform2f(h.reduce.uniforms.u_grid,v,y),s.uniform1i(h.reduce.uniforms.u_size,a)},g)),l(s,null,d,f,h.up,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,b.tex),s.uniform1i(h.up.uniforms.u_source,0),s.uniform2f(h.up.uniforms.u_inRes,v,y),s.uniform1f(h.up.uniforms.u_size,a),s.uniform1f(h.up.uniforms.u_tolerance,o),s.uniform2f(h.up.uniforms.u_outRes,d,f),s.uniform1i(h.up.uniforms.u_algo,bu[n]??0)},g);let x=B(m,d,f);if(x){let e=Z(r),t=e?x:p(x,d,f,r);if(t)return J(`Pixel Art Upscale`,`WebGL2`,`${n}${e?``:`+palettePass`}`),t}}}s(`Pixel Art Upscale`,!1,`fallback JS`);let m=e.getContext(`2d`);if(!m)return e;let{buf:h,width:g,height:_}=Cu(m.getImageData(0,0,c,u).data,c,u,a),y=(e,t)=>Math.max(Math.abs(h[e]-h[t]),Math.abs(h[e+1]-h[t+1]),Math.abs(h[e+2]-h[t+2]))<=o*255+.5,b=V(e,!1);b.width=d,b.height=f;let S=b.getContext(`2d`);if(!S)return e;let C=g*2,w=_*2,T=new Uint8ClampedArray(C*w*4),E=(e,t)=>R(Math.max(0,Math.min(g-1,e)),Math.max(0,Math.min(_-1,t)),g);for(let e=0;e<_;e++)for(let t=0;t<g;t++){let r=E(t,e),i=t*2,a=e*2,o=(a*C+i)*4,s=(a*C+i+1)*4,c=((a+1)*C+i)*4,l=((a+1)*C+i+1)*4;if(n===yu.NEAREST)wu(T,o,h,r),wu(T,s,h,r),wu(T,c,h,r),wu(T,l,h,r);else if(n===yu.SCALE2X){let n=E(t,e-1),i=E(t-1,e),a=E(t+1,e),u=E(t,e+1);wu(T,o,h,y(n,i)&&!y(n,a)&&!y(i,u)?n:r),wu(T,s,h,y(n,a)&&!y(n,i)&&!y(a,u)?n:r),wu(T,c,h,y(i,u)&&!y(n,i)&&!y(a,u)?i:r),wu(T,l,h,y(a,u)&&!y(n,a)&&!y(i,u)?a:r)}else{let n=E(t-1,e-1),i=E(t,e-1),a=E(t+1,e-1),u=E(t-1,e),d=E(t+1,e),f=E(t-1,e+1),p=E(t,e+1),m=E(t+1,e+1);wu(T,o,h,y(i,u)&&y(i,n)?i:r),wu(T,s,h,y(i,d)&&y(i,a)?i:r),wu(T,c,h,y(p,u)&&y(p,f)?p:r),wu(T,l,h,y(p,d)&&y(p,m)?p:r)}}for(let e=0;e<T.length;e+=4){let t=x(r,v(T[e],T[e+1],T[e+2],T[e+3]),r.options,!1);T[e]=t[0],T[e+1]=t[1],T[e+2]=t[2]}let D=new Uint8ClampedArray(d*f*4);for(let e=0;e<f;e++)for(let t=0;t<d;t++){let n=(Math.floor(e/a)*C+Math.floor(t/a))*4;wu(D,(e*d+t)*4,T,n)}return S.putImageData(new ImageData(D,d,f),0,0),b},optionTypes:xu,options:Su,defaults:Su}),nd=`#version 300 es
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
`,rd=`#version 300 es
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
`,id=null,ad=(e,t,n,r,a,o,s,c)=>{if(n>4096)return null;let u=I();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>id||={mag:i(e,nd,[`u_source`,`u_W`,`u_H`,`u_numBins`,`u_dynamicRange`]),render:i(e,rd,[`u_mags`,`u_source`,`u_res`,`u_numBins`,`u_logFrequency`,`u_stopCount`,`u_stops[0]`,`u_levels`])})(d),m=F(d);q(f,t,n);let h=K(d,`spectrogram:source`,t,n);G(d,h,e);let g=K(d,`spectrogram:mags`,t,r);l(d,g,t,r,p.mag,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.mag.uniforms.u_source,0),d.uniform1i(p.mag.uniforms.u_W,t),d.uniform1i(p.mag.uniforms.u_H,n),d.uniform1i(p.mag.uniforms.u_numBins,r),d.uniform1f(p.mag.uniforms.u_dynamicRange,Math.max(20,Math.min(100,o)))},m);let _=Math.min(8,s.length),v=new Float32Array(24);for(let e=0;e<_;e++)v[e*3]=s[e][0],v[e*3+1]=s[e][1],v[e*3+2]=s[e][2];return l(d,null,t,n,p.render,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,g.tex),d.uniform1i(p.render.uniforms.u_mags,0),d.activeTexture(d.TEXTURE1),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.render.uniforms.u_source,1),d.uniform2f(p.render.uniforms.u_res,t,n),d.uniform1i(p.render.uniforms.u_numBins,r),d.uniform1i(p.render.uniforms.u_logFrequency,+!!a),d.uniform1i(p.render.uniforms.u_stopCount,_);let e=p.render.uniforms[`u_stops[0]`];e&&d.uniform3fv(e,v),d.uniform1f(p.render.uniforms.u_levels,c)},m),B(f,t,n)},od={VIRIDIS:`VIRIDIS`,MAGMA:`MAGMA`,INFERNO:`INFERNO`,GRAYSCALE:`GRAYSCALE`},sd={[od.VIRIDIS]:[[68,1,84],[59,82,139],[33,145,140],[94,201,98],[253,231,37]],[od.MAGMA]:[[0,0,4],[81,18,124],[183,55,121],[252,137,97],[252,253,191]],[od.INFERNO]:[[0,0,4],[87,16,110],[188,55,84],[249,142,9],[252,255,164]],[od.GRAYSCALE]:[[0,0,0],[128,128,128],[255,255,255]]},cd=(e,t)=>{let n=Math.max(0,Math.min(1,t))*(e.length-1),r=Math.floor(n),i=n-r;if(r>=e.length-1)return[e[e.length-1][0],e[e.length-1][1],e[e.length-1][2]];let a=e[r],o=e[r+1];return[Math.round(a[0]+(o[0]-a[0])*i),Math.round(a[1]+(o[1]-a[1])*i),Math.round(a[2]+(o[2]-a[2])*i)]},ld={colormap:{type:t,options:[{name:`Viridis`,value:od.VIRIDIS},{name:`Magma`,value:od.MAGMA},{name:`Inferno`,value:od.INFERNO},{name:`Grayscale`,value:od.GRAYSCALE}],default:od.VIRIDIS,desc:`Color mapping for frequency intensity`},logScale:{type:X,default:!0,desc:`Space the displayed frequency axis logarithmically`},freqBins:{type:j,range:[16,128],step:8,default:64,desc:`Requested one-sided frequency bins, capped at Nyquist`},dynamicRange:{type:j,range:[20,100],step:1,default:60,desc:`Shared decibel range from the strongest representable magnitude`},palette:{type:Y,default:E,desc:`Optional final palette mapping after the scientific colormap`}},ud={colormap:ld.colormap.default,logScale:ld.logScale.default,freqBins:ld.freqBins.default,dynamicRange:ld.dynamicRange.default,palette:{...ld.palette.default,options:{levels:256}}},dd=U({name:`Spectrogram`,func:(e,t=ud)=>{let n={...ud,...t},r={...n,colormap:pt(n.colormap,[od.VIRIDIS,od.MAGMA,od.INFERNO,od.GRAYSCALE],ud.colormap),logScale:le(n.logScale,ud.logScale),freqBins:W(n.freqBins,ud.freqBins,16,128,!0),dynamicRange:W(n.dynamicRange,ud.dynamicRange,20,100),palette:mt(n.palette,ud.palette)},{colormap:i,logScale:a,freqBins:o,dynamicRange:s,palette:c}=r,l=e.width,u=e.height,d=sd[i]||sd[od.VIRIDIS],f=vn(u,o);if(L()&&u<=4096&&r._webglAcceleration!==!1){let t=c.name===`nearest`,n=ad(e,l,u,f,a,s,d,t?c.options?.levels??256:256);if(n){let e=t?n:p(n,l,u,c);if(e)return J(`Spectrogram`,`WebGL2`,`${i} bins=${f} log=${a}${t?``:`+palettePass`}`),e}}let m=V(e,!1),h=e.getContext(`2d`),g=m.getContext(`2d`);if(!h||!g)return e;let _=h.getImageData(0,0,l,u).data,y=new Uint8ClampedArray(_.length),b=new Float32Array(u),S=0;for(let e=0;e<u;e+=1)b[e]=_t(e,u),S+=b[e];for(let e=0;e<l;e++){let t=new Float32Array(u);for(let n=0;n<u;n++){let r=R(e,n,l);t[n]=(.2126*_[r]+.7152*_[r+1]+.0722*_[r+2])/255*(_[r+3]/255)}let n=new Float32Array(f);for(let e=0;e<f;e++){let r=0,i=0;for(let n=0;n<u;n++){let a=2*Math.PI*e*n/u,o=t[n]*b[n];r+=o*Math.cos(a),i-=o*Math.sin(a)}n[e]=wt(r,i,S,e,u,s)}for(let t=0;t<u;t++){let[r,i,o]=cd(d,n[nt(t,u,f,a)]),s=R(e,t,l),p=x(c,v(r,i,o,_[s+3]),c.options,!1);H(y,s,p[0],p[1],p[2],_[s+3])}}return g.putImageData(new ImageData(y,l,u),0,0),m},optionTypes:ld,options:ud,defaults:ud,description:`Spatial-frequency spectrogram treating each image column as a Hann-windowed signal with fixed-reference dB magnitude and linear or log frequency spacing`}),fd=`#version 300 es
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
`,pd=null,md=(e,t,n,r,a,o,s,c)=>{let u=I();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>pd||={prog:i(e,fd,[`u_source`,`u_res`,`u_strength`,`u_centerX`,`u_centerY`,`u_radius`,`u_levels`])})(d),m=F(d);q(f,t,n);let h=K(d,`pinch:source`,t,n);return G(d,h,e),d.bindTexture(d.TEXTURE_2D,h.tex),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_MIN_FILTER,d.LINEAR),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_MAG_FILTER,d.LINEAR),l(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.prog.uniforms.u_source,0),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform1f(p.prog.uniforms.u_strength,r),d.uniform1f(p.prog.uniforms.u_centerX,a),d.uniform1f(p.prog.uniforms.u_centerY,o),d.uniform1f(p.prog.uniforms.u_radius,s),d.uniform1f(p.prog.uniforms.u_levels,c)},m),B(f,t,n)},hd={strength:{type:j,range:[-1,1],step:.05,default:.5,desc:`Pinch (+) or bulge (-) intensity`},radius:{type:j,range:[.1,1.5],step:.05,default:.8,desc:`Affected area radius as fraction of image`},centerX:{type:j,range:[0,1],step:.01,default:.5,desc:`Horizontal center of distortion`},centerY:{type:j,range:[0,1],step:.01,default:.5,desc:`Vertical center of distortion`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},gd={strength:hd.strength.default,radius:hd.radius.default,centerX:hd.centerX.default,centerY:hd.centerY.default,palette:{...hd.palette.default,options:{levels:256}}},_d=U({name:`Pinch`,func:(e,t=gd)=>{let{strength:n,radius:r,centerX:i,centerY:a,palette:o}=t,s=e.width,c=e.height;if(L()&&t._webglAcceleration!==!1){let t=o.name===`nearest`,l=md(e,s,c,n,i,a,r,t?o.options?.levels??256:256);if(l){let e=t?l:p(l,s,c,o);if(e)return J(`Pinch`,`WebGL2`,`strength=${n} radius=${r}${t?``:`+palettePass`}`),e}}let l=V(e,!1),u=e.getContext(`2d`),d=l.getContext(`2d`);if(!u||!d)return e;let f=u.getImageData(0,0,s,c).data,m=new Uint8ClampedArray(f.length),h=s*i,g=c*a,_=r*Math.max(s,c)/2;for(let e=0;e<c;e++)for(let t=0;t<s;t++){let r=t-h,i=e-g,a=Math.sqrt(r*r+i*i),l=R(t,e,s);if(a>=_||_<1){H(m,l,f[l],f[l+1],f[l+2],f[l+3]);continue}let u=(a/_)**(1-n)*_,d=a>0?u/a:1,p=h+r*d,y=g+i*d,b=Math.floor(p),S=Math.floor(y),C=p-b,w=y-S,T=e=>{let t=(t,n)=>f[R(Math.max(0,Math.min(s-1,t)),Math.max(0,Math.min(c-1,n)),s)+e];return t(b,S)*(1-C)*(1-w)+t(b+1,S)*C*(1-w)+t(b,S+1)*(1-C)*w+t(b+1,S+1)*C*w},E=x(o,v(Math.round(T(0)),Math.round(T(1)),Math.round(T(2)),Math.round(T(3))),o.options,!1);H(m,l,E[0],E[1],E[2],Math.round(T(3)))}return d.putImageData(new ImageData(m,s,c),0,0),l},optionTypes:hd,options:gd,defaults:gd}),vd=(e,t=0)=>Number.isFinite(e)?e:t,yd=e=>Math.min(1,Math.max(0,vd(e))),bd=e=>Math.min(8,Math.max(0,Math.round(yd(e)*3))),xd=(e,t,n)=>{let r=Math.max(1,Math.round(vd(t,1))),i=Math.max(0,Math.round(vd(e))),a=Math.max(0,vd(n))*(.5+.5*i/Math.max(1,r-1)),o=i*2.399963229728653+.41;return[Math.round(Math.cos(o)*a),Math.round(Math.sin(o)*a)]},Sd=(e,t,n)=>{let r=Math.imul(Math.floor(e),521288629)^Math.imul(Math.floor(t),0x5f356495)^Math.imul(n|0,0x6c8e9cf5);return(((r=Math.imul(r^r>>>16,73244475))^r>>>16)>>>0)/4294967296},Cd=e=>e*e*(3-2*e),wd=(e,t,n)=>{let r=Math.floor(e),i=Math.floor(t),a=Cd(e-r),o=Cd(t-i),s=Sd(r,i,n)*(1-a)+Sd(r+1,i,n)*a,c=Sd(r,i+1,n)*(1-a)+Sd(r+1,i+1,n)*a;return s*(1-o)+c*o},Td=(e,t,n)=>{let r=vd(e),i=vd(t),a=Math.round(vd(n));return Math.min(.5,Math.max(-.5,(wd(r/3.5,i/3.5,a)-.5)*.65+(wd(r/13+17,i/11+29,a+11)-.5)*.35))},Ed=(e,t,n,r,i,a)=>{let o=yd(e+vd(a));if(o<=0)return!1;if(o>=1)return!0;let s=Math.max(1,vd(r,1)),c=vd(i)*Math.PI/180,l=(vd(t)*Math.cos(c)+vd(n)*Math.sin(c))/s,u=(-vd(t)*Math.sin(c)+vd(n)*Math.cos(c))/s,d=l-Math.floor(l)-.5,f=u-Math.floor(u)-.5;return Math.min(1,4*(d*d+f*f))<o},ef={color1:{type:z,default:r.RISOGRAPH[1].slice(0,3),desc:`First ink color`},color2:{type:z,default:r.RISOGRAPH[2].slice(0,3),desc:`Second ink color`},color3:{type:z,default:r.RISOGRAPH[4].slice(0,3),desc:`Third ink color`},color4:{type:z,default:r.RISOGRAPH[3].slice(0,3),desc:`Fourth ink color`},layers:{type:j,range:[2,4],step:1,default:3,desc:`Number of ink layers to print`},misregistration:{type:j,range:[0,20],step:1,default:5,desc:`Print alignment error in pixels`},grain:{type:j,range:[0,1],step:.01,default:.25,desc:`Paper texture grain amount`},palette:{type:Y,default:E,desc:`Optional palette applied after the fixed spot-ink layers`}},tf={color1:ef.color1.default,color2:ef.color2.default,color3:ef.color3.default,color4:ef.color4.default,layers:ef.layers.default,misregistration:ef.misregistration.default,grain:ef.grain.default,palette:{...ef.palette.default,options:{levels:256}}},nf=`#version 300 es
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
`,rf=null,af=U({name:`Risograph (multi-layer)`,func:(e,t=tf)=>{let{color1:n,color2:r,color3:a,color4:o,layers:c,misregistration:u,grain:d,palette:f}={...tf,...t},m=e.width,h=e.height,g=[n,r,a,o],_=[];for(let e=0;e<c;e++)_.push(xd(e,c,u));for(;_.length<4;)_.push([0,0]);if(L()&&t._webglAcceleration!==!1){let t=I();if(t){let{gl:n,canvas:r}=t,a=(e=>rf||={riso:i(e,nf,[`u_source`,`u_res`,`u_layers`,`u_grain`,`u_inkColor`,`u_inkOffset`])})(n),o=F(n);q(r,m,h);let s=K(n,`risographMulti:source`,m,h);G(n,s,e);let u=new Float32Array(12),v=new Float32Array(8);for(let e=0;e<4;e++){let t=g[e]??[0,0,0];u[e*3]=t[0]/255,u[e*3+1]=t[1]/255,u[e*3+2]=t[2]/255,v[e*2]=_[e][0],v[e*2+1]=_[e][1]}l(n,null,m,h,a.riso,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,s.tex),n.uniform1i(a.riso.uniforms.u_source,0),n.uniform2f(a.riso.uniforms.u_res,m,h),n.uniform1i(a.riso.uniforms.u_layers,c),n.uniform1f(a.riso.uniforms.u_grain,d),n.uniform3fv(a.riso.uniforms.u_inkColor,u),n.uniform2fv(a.riso.uniforms.u_inkOffset,v)},o);let y=B(r,m,h);if(y){let e=Z(f),t=e?y:p(y,m,h,f);if(t)return J(`Risograph (multi-layer)`,`WebGL2`,`layers=${c}${e?``:`+palettePass`}`),t}}}s(`Risograph (multi-layer)`,!1,`fallback JS`);let y=V(e,!1),b=e.getContext(`2d`),S=y.getContext(`2d`);if(!b||!S)return e;let C=b.getImageData(0,0,m,h).data,w=new Uint8ClampedArray(C.length),T=new Float32Array(m*h);for(let e=0;e<h;e++)for(let t=0;t<m;t++){let n=R(t,e,m);T[e*m+t]=(.2126*C[n]+.7152*C[n+1]+.0722*C[n+2])/255}for(let e=0;e<w.length;e+=4)w[e]=245,w[e+1]=240,w[e+2]=235,w[e+3]=C[e+3];let E=g.slice(0,c),D=E.map((e,t)=>(t+1)/(E.length+1));for(let e=0;e<E.length;e++){let t=E[e],n=D[e],[r,i]=_[e];for(let a=0;a<h;a++)for(let o=0;o<m;o++){let s=o-r,c=a-i;if(s<0||s>=m||c<0||c>=h)continue;let l=T[c*m+s],u=Math.abs(l-n);if(u>.3)continue;let f=Math.max(0,(.3-u)/.3)*.7,p=d>0?Td(o,a,e)*d*.3:0,g=Math.max(0,Math.min(1,f+p)),_=R(o,a,m);w[_]=Math.round(w[_]*(1-g)+t[0]*g),w[_+1]=Math.round(w[_+1]*(1-g)+t[1]*g),w[_+2]=Math.round(w[_+2]*(1-g)+t[2]*g)}}for(let e=0;e<h;e++)for(let t=0;t<m;t++){let n=R(t,e,m),r=x(f,v(w[n],w[n+1],w[n+2],C[n+3]),f.options,!1);H(w,n,r[0],r[1],r[2],C[n+3])}return S.putImageData(new ImageData(w,m,h),0,0),y},optionTypes:ef,options:tf,defaults:tf,description:`Fixed multi-master stencil print with balanced registration offsets and correlated emulsion-ink variation`}),of=`#version 300 es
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
`,sf=null,cf=(e,t,n,r,a,o,s,c)=>{let u=I();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>sf||={prog:i(e,of,[`u_source`,`u_res`,`u_dotSize`,`u_screenAngle`,`u_yellowing`,`u_foldCrease`,`u_inkSmear`])})(d),m=F(d);q(f,t,n);let h=K(d,`newspaper:source`,t,n);return G(d,h,e),l(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.prog.uniforms.u_source,0),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform1f(p.prog.uniforms.u_dotSize,r),d.uniform1f(p.prog.uniforms.u_screenAngle,a),d.uniform1f(p.prog.uniforms.u_yellowing,o),d.uniform1f(p.prog.uniforms.u_foldCrease,s),d.uniform1f(p.prog.uniforms.u_inkSmear,c)},m),B(f,t,n)},lf={dotSize:{type:j,range:[3,16],step:1,default:6,label:`Screen pitch`,desc:`Spacing of the newspaper halftone screen in pixels`},screenAngle:{type:j,range:[-90,90],step:1,default:45,desc:`Halftone screen angle in degrees — 45° is traditional for monochrome photographs`},yellowing:{type:j,range:[0,1],step:.05,default:.4,desc:`Aged newsprint yellowing`},foldCrease:{type:j,range:[0,1],step:.05,default:.3,desc:`Visible fold crease intensity`},inkSmear:{type:j,range:[0,1],step:.05,default:.2,desc:`Fixed per-dot displacement from ink spread and paper roughness`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},uf={dotSize:lf.dotSize.default,screenAngle:lf.screenAngle.default,yellowing:lf.yellowing.default,foldCrease:lf.foldCrease.default,inkSmear:lf.inkSmear.default,palette:{...lf.palette.default,options:{levels:256}}},df=U({name:`Newspaper`,func:(e,t=uf)=>{let{dotSize:n=uf.dotSize,screenAngle:r=uf.screenAngle,yellowing:i=uf.yellowing,foldCrease:a=uf.foldCrease,inkSmear:o=uf.inkSmear,palette:s=uf.palette}=t,c=e.width,l=e.height,u=cf(e,c,l,n,r,i,a,o);if(!u)return e;let d=Z(s),f=d?u:p(u,c,l,s);return J(`Newspaper`,`WebGL2`,`dotSize=${n}${d?``:`+palettePass`}`),f??e},optionTypes:lf,options:uf,defaults:uf,description:`Static monochrome newsprint screening with a 45° dot lattice, local tone sampling, paper yellowing, and fixed ink displacement`,requiresGL:!0}),ff=(e,t=0)=>Number.isFinite(e)?e:t,pf=e=>Math.min(1,Math.max(0,ff(e))),mf=(e,t,n,r)=>{let i=pf(r),a=pf(e),o=pf(t),s=a*(1-i*.72)+o*i*.72,c=pf(s+(s-.5)*i*.18),l=1/Math.max(.25,ff(n,1)),u=Math.min(1,Math.abs(c*2-1));return pf(.5+Math.sign(c-.5)*.5*u**l)},hf=(e,t,n)=>{let r=Math.max(0,ff(e))*Math.max(0,ff(n)),i=Math.max(1,ff(t,1))*.45;return Math.min(r,i)},gf={contrast:{type:j,range:[.75,3],step:.05,default:1.55,desc:`Xerographic density contrast without discrete posterization`},edgeDarken:{type:j,range:[0,1],step:.05,default:.3,desc:`Toner buildup along high-contrast detail edges`},speckle:{type:j,range:[0,1],step:.01,default:.08,desc:`Fixed toner deposits in light areas and transfer voids in dense areas`},generationLoss:{type:j,range:[0,1],step:.05,default:.25,desc:`Copy-of-a-copy detail loss and progressive density buildup`},palette:{type:Y,default:E,desc:`Output toner and paper palette`}},_f={contrast:gf.contrast.default,edgeDarken:gf.edgeDarken.default,speckle:gf.speckle.default,generationLoss:gf.generationLoss.default,palette:{...gf.palette.default,options:{levels:256}}},vf=`#version 300 es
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
`,yf=null,bf=(e,t,n=0)=>{let r=Math.imul(e+n,521288629)^Math.imul(t-n,0x5f356495);return(((r=Math.imul(r^r>>>16,73244475))^r>>>16)>>>0)/4294967296},xf=U({name:`Photocopier`,func:(e,t=_f)=>{let{contrast:n,edgeDarken:r,speckle:a,generationLoss:o,palette:c}={..._f,...t},u=e.width,d=e.height;if(L()&&t._webglAcceleration!==!1){let t=I();if(t){let{gl:s,canvas:f}=t,m=(e=>yf||={pc:i(e,vf,[`u_source`,`u_res`,`u_contrast`,`u_edgeDarken`,`u_speckle`,`u_generationLoss`,`u_levels`])})(s),h=F(s);q(f,u,d);let g=K(s,`photocopier:source`,u,d);G(s,g,e),l(s,null,u,d,m.pc,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,g.tex),s.uniform1i(m.pc.uniforms.u_source,0),s.uniform2f(m.pc.uniforms.u_res,u,d),s.uniform1f(m.pc.uniforms.u_contrast,n),s.uniform1f(m.pc.uniforms.u_edgeDarken,r),s.uniform1f(m.pc.uniforms.u_speckle,a),s.uniform1f(m.pc.uniforms.u_generationLoss,o);let e=Z(c),t=c.options;s.uniform1f(m.pc.uniforms.u_levels,e?t?.levels??256:256)},h);let _=B(f,u,d);if(_){let e=Z(c),t=e?_:p(_,u,d,c);if(t)return J(`Photocopier`,`WebGL2`,`contrast=${n}${e?``:`+palettePass`}`),t}}}s(`Photocopier`,!1,`fallback JS`);let f=V(e,!1),m=e.getContext(`2d`),h=f.getContext(`2d`);if(!m||!h)return e;let g=m.getImageData(0,0,u,d).data,_=new Uint8ClampedArray(g.length),y=new Float32Array(u*d);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=R(t,e,u);y[e*u+t]=.2126*g[n]+.7152*g[n+1]+.0722*g[n+2]}for(let e=0;e<d;e++)for(let t=0;t<u;t++){let i=R(t,e,u),s=y[e*u+t]/255,l=1+Math.round(o*2),f=y[e*u+Math.max(0,t-l)]/255,p=y[e*u+Math.min(u-1,t+l)]/255,m=y[Math.max(0,e-l)*u+t]/255,h=y[Math.min(d-1,e+l)*u+t]/255,b=mf(s,(s+f+p+m+h)/5,n,o);if(r>0&&t>0&&t<u-1&&e>0&&e<d-1){let n=-y[(e-1)*u+(t-1)]-2*y[e*u+(t-1)]-y[(e+1)*u+(t-1)]+y[(e-1)*u+(t+1)]+2*y[e*u+(t+1)]+y[(e+1)*u+(t+1)],i=-y[(e-1)*u+(t-1)]-2*y[(e-1)*u+t]-y[(e-1)*u+(t+1)]+y[(e+1)*u+(t-1)]+2*y[(e+1)*u+t]+y[(e+1)*u+(t+1)],a=Math.sqrt(n*n+i*i)/1440;b-=a*r,b=Math.max(0,b)}let S=Math.min(1,a),C=1-b;bf(t,e,17)<S*.16*(.25+.75*b)&&(b-=S*(.08+.34*bf(t,e,5))),bf(t,e,73)<S*.12*(.2+.8*C)&&(b+=S*(.06+.3*bf(t,e,109))),b=Math.max(0,Math.min(1,b));let w=Math.round(b*255),T=x(c,v(w,w,w,g[i+3]),c.options,!1);H(_,i,T[0],T[1],T[2],g[i+3])}return h.putImageData(new ImageData(_,u,d),0,0),f},optionTypes:gf,options:_f,defaults:_f,description:`Fixed-sheet xerographic copy with continuous density transfer, edge toner, background scatter, and transfer voids`}),Sf={spread:{type:j,range:[0,50],step:1,default:15,desc:`Max random scatter distance in pixels`},threshold:{type:j,range:[0,200],step:1,default:50,desc:`Edge strength required to trigger scatter`},density:{type:j,range:[0,1],step:.05,default:.7,desc:`Fraction of edge pixels that scatter`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:10,desc:`Preview animation frame rate`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Start or stop frame-varying edge-pixel scattering`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||10)}},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},Cf={spread:Sf.spread.default,threshold:Sf.threshold.default,density:Sf.density.default,animSpeed:Sf.animSpeed.default,palette:{...Sf.palette.default,options:{levels:256}}},wf=e=>{let t=Int32Array.of(e);return()=>{let e=t[0]+=0x6d2b79f5,n=Math.imul(e^e>>>15,1|e);return(((n=n+Math.imul(n^n>>>7,61|n)^n)^n>>>14)>>>0)/4294967296}},Tf=U({name:`Pixel Scatter`,func:(e,t=Cf)=>{let{spread:n,threshold:r,density:i,palette:a}=t,o=t._frameIndex||0,s=V(e,!1),l=e.getContext(`2d`),u=s.getContext(`2d`);if(!l||!u)return e;let d=e.width,f=e.height,p=l.getImageData(0,0,d,f),m=p.data,h=new Uint32Array(m.buffer,m.byteOffset,d*f),g=wf(o*7919+31337),_=c(m,d,f),v=ee(e,m,a,t),y=new Uint32Array(v.slice().buffer),b=r*r;for(let e=1;e<f-1;e++)for(let t=1;t<d-1;t++){let r=e*d+t,a=_[r-d-1],o=_[r-d+1],s=_[r+d-1],c=_[r+d+1],l=o-a+2*(_[r+1]-_[r-1])+c-s,u=s-a+2*(_[r+d]-_[r-d])+c-o,p=l*l+u*u;if(p<b)continue;let m=Math.sqrt(p);if(g()>i)continue;let v=m/255*n*(.5+g()*.5);if(m===0){h[r]=y[r];continue}let x=Math.round(l/m*v),S=Math.round(u/m*v),C=Math.max(0,Math.min(d-1,t+x)),w=Math.max(0,Math.min(f-1,e+S));h[w*d+C]=y[r]}return u.putImageData(p,0,0),s},optionTypes:Sf,options:Cf,defaults:Cf,temporal:!0,noGL:`Pixels land on others in turn, and the last one stays. A shader would have to look for the last of all the pixels around that could land on each one.`}),Ef=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_cell;         // placement grid cell size in pixels
uniform float u_dotRadius;    // constant dot radius in pixels
uniform vec3  u_inkColor;
uniform vec3  u_paperColor;

${pr}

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
`,ep=null,tp=(e,t,n,r,a,o,s)=>{let c=I();if(!c)return null;let{gl:u,canvas:d}=c,f=(e=>ep||={prog:i(e,Ef,[`u_source`,`u_res`,`u_cell`,`u_dotRadius`,`u_inkColor`,`u_paperColor`])})(u),p=F(u);q(d,t,n);let m=K(u,`stipple:source`,t,n);G(u,m,e);let h=Math.max(1,r),g=mr(a);return l(u,null,t,n,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.prog.uniforms.u_source,0),u.uniform2f(f.prog.uniforms.u_res,t,n),u.uniform1f(f.prog.uniforms.u_cell,h),u.uniform1f(f.prog.uniforms.u_dotRadius,g),u.uniform3f(f.prog.uniforms.u_inkColor,o[0]/255,o[1]/255,o[2]/255),u.uniform3f(f.prog.uniforms.u_paperColor,s[0]/255,s[1]/255,s[2]/255)},p),B(d,t,n)},np={density:{type:j,range:[1,20],step:1,default:3,desc:`Dot spacing — lower = denser stippling`},maxDotSize:{type:j,range:[1,8],step:.5,default:2,desc:`Size of a dot. In deep shade they grow until they meet`},inkColor:{type:z,default:[0,0,0],desc:`Stipple dot color`},paperColor:{type:z,default:[255,250,240],desc:`Background paper color`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},rp={density:np.density.default,maxDotSize:np.maxDotSize.default,inkColor:np.inkColor.default,paperColor:np.paperColor.default,palette:{...np.palette.default,options:{levels:256}}},ip=U({name:`Stipple`,func:(e,t=rp)=>{let{density:n,maxDotSize:r,inkColor:i,paperColor:a,palette:o}=t,s=e.width,c=e.height,l=tp(e,s,c,n,r,i,a);if(!l)return e;let u=Z(o),d=u?l:p(l,s,c,o);return J(`Stipple`,`WebGL2`,`density=${n} max=${r}${u?``:`+palettePass`}`),d??e},optionTypes:np,options:rp,defaults:rp,requiresGL:!0}),ap=yt({name:`Pencil Sketch`,description:`A drawing in pencil: loose outlines, and lines that cross where it is dark`,shader:`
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
}`,flow:!0,optionTypes:{strokeDensity:{type:j,range:[1,10],step:1,default:4,label:`Line density`,desc:`How close together the lines are`},contrast:{type:j,range:[.5,3],step:.1,default:1.5,desc:`How much darker the shade gets than the light`},outline:{type:j,range:[0,1],step:.05,default:.8,label:`Outlines`,desc:`How strongly the shapes are drawn around`},follow:{type:j,range:[0,1],step:.05,default:.5,label:`Follow shapes`,desc:`How much the lines run along the shapes instead of all one way`},grain:{type:j,range:[0,1],step:.05,default:.6,label:`Paper grain`,desc:`How rough the paper is`},pencilColor:{type:z,default:[58,57,62],desc:`Color of the pencil`},paperColor:{type:z,default:[250,248,242],desc:`Color of the paper`}}}),op=U(ap),sp=`#version 300 es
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
`,cp=null,lp=(e,t,n,r,a,o,s,c)=>{let u=I();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>cp||={prog:i(e,sp,[`u_source`,`u_res`,`u_dotSize`,`u_levels`,`u_satBoost`,`u_screenAngle`,`u_paperColor`])})(d),m=F(d);q(f,t,n);let h=K(d,`popArt:source`,t,n);return G(d,h,e),l(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.prog.uniforms.u_source,0),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform1f(p.prog.uniforms.u_dotSize,r),d.uniform1f(p.prog.uniforms.u_levels,a),d.uniform1f(p.prog.uniforms.u_satBoost,o),d.uniform1f(p.prog.uniforms.u_screenAngle,s),d.uniform3f(p.prog.uniforms.u_paperColor,c[0],c[1],c[2])},m),B(f,t,n)},up={dotSize:{type:j,range:[3,16],step:1,default:6,label:`Screen pitch`,desc:`Spacing of the Ben-Day dot screen in pixels`},levels:{type:j,range:[2,8],step:1,default:4,desc:`Color posterization levels`},saturationBoost:{type:j,range:[1,3],step:.1,default:2,desc:`Vivid color saturation multiplier`},screenAngle:{type:j,range:[0,90],step:1,default:15,desc:`Rotation angle of the Ben-Day dot screen`},paperColor:{type:z,default:[255,248,235],desc:`Paper color visible between printed dots`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},dp={dotSize:up.dotSize.default,levels:up.levels.default,saturationBoost:up.saturationBoost.default,screenAngle:up.screenAngle.default,paperColor:up.paperColor.default,palette:{...up.palette.default,options:{levels:256}}},fp=U({name:`Pop Art`,func:(e,t=dp)=>{let n=t.dotSize??dp.dotSize,r=t.levels??dp.levels,i=t.saturationBoost??dp.saturationBoost,a=t.screenAngle??dp.screenAngle,o=t.paperColor??dp.paperColor,s=t.palette??dp.palette,c=e.width,l=e.height,u=lp(e,c,l,n,r,i,a,[o[0],o[1],o[2]]);if(!u)return e;let d=Z(s),f=d?u:p(u,c,l,s);return J(`Pop Art`,`WebGL2`,`dotSize=${n} levels=${r}${d?``:`+palettePass`}`),f??e},optionTypes:up,options:dp,defaults:dp,description:`Posterize color into an area-correct, rotatable Ben-Day screen on configurable paper`,requiresGL:!0}),pp={amplitude:{type:j,range:[1,50],step:1,default:10,desc:`Wave height in pixels`},wavelength:{type:j,range:[5,100],step:1,default:30,desc:`Distance between wave peaks`},centerX:{type:j,range:[0,1],step:.01,default:.5,desc:`Horizontal center of ripple origin`},centerY:{type:j,range:[0,1],step:.01,default:.5,desc:`Vertical center of ripple origin`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},mp={amplitude:pp.amplitude.default,wavelength:pp.wavelength.default,centerX:pp.centerX.default,centerY:pp.centerY.default,palette:{...pp.palette.default,options:{levels:256}}},hp=`#version 300 es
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
`,gp=null,_p=U({name:`Ripple`,func:(e,t=mp)=>{let{amplitude:n,wavelength:r,centerX:a,centerY:o,palette:c}=t,u=e.width,d=e.height,f=u*a,m=d*o;if(L()&&t._webglAcceleration!==!1){let t=I();if(t){let{gl:a,canvas:o}=t,s=(e=>gp||={ripple:i(e,hp,[`u_source`,`u_res`,`u_amplitude`,`u_wavelength`,`u_center`,`u_levels`])})(a),h=F(a);q(o,u,d);let g=K(a,`ripple:source`,u,d);G(a,g,e),l(a,null,u,d,s.ripple,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,g.tex),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR),a.uniform1i(s.ripple.uniforms.u_source,0),a.uniform2f(s.ripple.uniforms.u_res,u,d),a.uniform1f(s.ripple.uniforms.u_amplitude,n),a.uniform1f(s.ripple.uniforms.u_wavelength,r),a.uniform2f(s.ripple.uniforms.u_center,f,m);let e=Z(c),t=c.options;a.uniform1f(s.ripple.uniforms.u_levels,e?t?.levels??256:256)},h);let _=B(o,u,d);if(_){let e=Z(c),t=e?_:p(_,u,d,c);if(t)return J(`Ripple`,`WebGL2`,`amp=${n} wl=${r}${e?``:`+palettePass`}`),t}}}s(`Ripple`,!1,`fallback JS`);let h=V(e,!1),g=e.getContext(`2d`),_=h.getContext(`2d`);if(!g||!_)return e;let y=g.getImageData(0,0,u,d).data,b=new Uint8ClampedArray(y.length);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let i=t-f,a=e-m,o=Math.sqrt(i*i+a*a);if(o<1){let n=R(t,e,u);H(b,n,y[n],y[n+1],y[n+2],y[n+3]);continue}let s=Math.sin(o*2*Math.PI/r)*n,l=t+i/o*s,p=e+a/o*s,h=Math.floor(l),g=Math.floor(p),_=l-h,S=p-g,C=e=>{let t=(t,n)=>y[R(Math.max(0,Math.min(u-1,t)),Math.max(0,Math.min(d-1,n)),u)+e];return t(h,g)*(1-_)*(1-S)+t(h+1,g)*_*(1-S)+t(h,g+1)*(1-_)*S+t(h+1,g+1)*_*S},w=R(t,e,u),T=x(c,v(Math.round(C(0)),Math.round(C(1)),Math.round(C(2)),Math.round(C(3))),c.options,!1);H(b,w,T[0],T[1],T[2],Math.round(C(3)))}return _.putImageData(new ImageData(b,u,d),0,0),h},optionTypes:pp,options:mp,defaults:mp}),vp=`#version 300 es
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
`,yp=null,bp=(e,t,n,r,a,o,s,c)=>{let u=I();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>yp||={prog:i(e,vp,[`u_source`,`u_res`,`u_strength`,`u_centerX`,`u_centerY`,`u_radius`,`u_levels`])})(d),m=F(d);q(f,t,n);let h=K(d,`spherize:source`,t,n);return G(d,h,e),d.bindTexture(d.TEXTURE_2D,h.tex),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_MIN_FILTER,d.LINEAR),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_MAG_FILTER,d.LINEAR),l(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.prog.uniforms.u_source,0),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform1f(p.prog.uniforms.u_strength,r),d.uniform1f(p.prog.uniforms.u_centerX,a),d.uniform1f(p.prog.uniforms.u_centerY,o),d.uniform1f(p.prog.uniforms.u_radius,s),d.uniform1f(p.prog.uniforms.u_levels,c)},m),B(f,t,n)},xp={strength:{type:j,range:[-1,1],step:.05,default:.5,desc:`Spherize (+) or flatten (-) intensity`},centerX:{type:j,range:[0,1],step:.01,default:.5,desc:`Horizontal center of distortion`},centerY:{type:j,range:[0,1],step:.01,default:.5,desc:`Vertical center of distortion`},radius:{type:j,range:[.1,1.5],step:.05,default:.8,desc:`Affected area radius as fraction of image`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},Sp={strength:xp.strength.default,centerX:xp.centerX.default,centerY:xp.centerY.default,radius:xp.radius.default,palette:{...xp.palette.default,options:{levels:256}}},Cp=U({name:`Spherize`,func:(e,t=Sp)=>{let{strength:n,centerX:r,centerY:i,radius:a,palette:o}=t,s=e.width,c=e.height;if(L()&&t._webglAcceleration!==!1){let t=o.name===`nearest`,l=t?o.options?.levels??256:256,u=bp(e,s,c,n,r,i,a,l);if(u){let e=t?u:p(u,s,c,o);if(e)return J(`Spherize`,`WebGL2`,`strength=${n}${t?` levels=${l}`:`+palettePass`}`),e}}let l=V(e,!1),u=e.getContext(`2d`),d=l.getContext(`2d`);if(!u||!d)return e;let f=u.getImageData(0,0,s,c).data,m=new Uint8ClampedArray(f.length),h=s*r,g=c*i,_=a*Math.max(s,c)/2;for(let e=0;e<c;e++)for(let t=0;t<s;t++){let r=t-h,i=e-g,a=Math.sqrt(r*r+i*i),l=R(t,e,s);if(a>=_||_<1){H(m,l,f[l],f[l+1],f[l+2],f[l+3]);continue}let u=a/_,d=n>0?u**+(1+n)*_:u**(1/(1-n))*_,p=a>0?d/a:1,y=h+r*p,b=g+i*p,S=Math.floor(y),C=Math.floor(b),w=y-S,T=b-C,E=e=>{let t=(t,n)=>f[R(Math.max(0,Math.min(s-1,t)),Math.max(0,Math.min(c-1,n)),s)+e];return t(S,C)*(1-w)*(1-T)+t(S+1,C)*w*(1-T)+t(S,C+1)*(1-w)*T+t(S+1,C+1)*w*T},D=x(o,v(Math.round(E(0)),Math.round(E(1)),Math.round(E(2)),Math.round(E(3))),o.options,!1);H(m,l,D[0],D[1],D[2],Math.round(E(3)))}return d.putImageData(new ImageData(m,s,c),0,0),l},optionTypes:xp,options:Sp,defaults:Sp}),wp={scaleX:{type:j,range:[.1,4],step:.05,default:1.5,desc:`Horizontal scale factor`},scaleY:{type:j,range:[.1,4],step:.05,default:1,desc:`Vertical scale factor`},centerX:{type:j,range:[0,1],step:.01,default:.5,desc:`Horizontal center of scaling`},centerY:{type:j,range:[0,1],step:.01,default:.5,desc:`Vertical center of scaling`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},Tp={scaleX:wp.scaleX.default,scaleY:wp.scaleY.default,centerX:wp.centerX.default,centerY:wp.centerY.default,palette:{...wp.palette.default,options:{levels:256}}},Ep=`#version 300 es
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
`,em=null,tm=U({name:`Stretch`,func:(e,t=Tp)=>{let{scaleX:n,scaleY:r,centerX:a,centerY:o,palette:c}=t,u=e.width,d=e.height,f=u*a,m=d*o;if(L()&&t._webglAcceleration!==!1){let t=I();if(t){let{gl:a,canvas:o}=t,s=(e=>em||={stretch:i(e,Ep,[`u_source`,`u_res`,`u_center`,`u_invScale`,`u_levels`])})(a),h=F(a);q(o,u,d);let g=K(a,`stretch:source`,u,d);G(a,g,e),a.bindTexture(a.TEXTURE_2D,g.tex),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR),l(a,null,u,d,s.stretch,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,g.tex),a.uniform1i(s.stretch.uniforms.u_source,0),a.uniform2f(s.stretch.uniforms.u_res,u,d),a.uniform2f(s.stretch.uniforms.u_center,f,m),a.uniform2f(s.stretch.uniforms.u_invScale,1/n,1/r);let e=Z(c),t=c.options;a.uniform1f(s.stretch.uniforms.u_levels,e?t?.levels??256:256)},h);let _=B(o,u,d);if(a.bindTexture(a.TEXTURE_2D,g.tex),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.NEAREST),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.NEAREST),_){let e=Z(c),t=e?_:p(_,u,d,c);if(t)return J(`Stretch`,`WebGL2`,`sx=${n} sy=${r}${e?``:`+palettePass`}`),t}}}s(`Stretch`,!1,`fallback JS`);let h=V(e,!1),g=e.getContext(`2d`),_=h.getContext(`2d`);if(!g||!_)return e;let y=g.getImageData(0,0,u,d).data,b=new Uint8ClampedArray(y.length);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let i=f+(t-f)/n,a=m+(e-m)/r,o=R(t,e,u);if(i<0||i>=u||a<0||a>=d){H(b,o,0,0,0,255);continue}let s=Math.floor(i),l=Math.floor(a),p=i-s,h=a-l,g=e=>{let t=(t,n)=>y[R(Math.max(0,Math.min(u-1,t)),Math.max(0,Math.min(d-1,n)),u)+e];return t(s,l)*(1-p)*(1-h)+t(s+1,l)*p*(1-h)+t(s,l+1)*(1-p)*h+t(s+1,l+1)*p*h},_=x(c,v(Math.round(g(0)),Math.round(g(1)),Math.round(g(2)),Math.round(g(3))),c.options,!1);H(b,o,_[0],_[1],_[2],Math.round(g(3)))}return _.putImageData(new ImageData(b,u,d),0,0),h},optionTypes:wp,options:Tp,defaults:Tp}),nm=`#version 300 es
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
`,rm=`#version 300 es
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
`,im=`#version 300 es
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
`,am=null,om=(e,t,n,r)=>{let a=I();if(!a)return null;let{gl:o,canvas:s}=a,c=(e=>am||={blurH:i(e,nm,[`u_source`,`u_res`,`u_radius`]),blurV:i(e,rm,[`u_input`,`u_res`,`u_radius`]),final:i(e,im,[`u_blurred`,`u_source`,`u_res`,`u_color1`,`u_color2`,`u_misregX`,`u_misregY`,`u_grain`,`u_threshold`,`u_levels`])})(o),u=F(o),d=bd(r.inkBleed);q(s,t,n);let f=K(o,`risograph:source`,t,n);G(o,f,e);let p=K(o,`risograph:lumH`,t,n),m=K(o,`risograph:lumHV`,t,n);return l(o,p,t,n,c.blurH,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,f.tex),o.uniform1i(c.blurH.uniforms.u_source,0),o.uniform2f(c.blurH.uniforms.u_res,t,n),o.uniform1i(c.blurH.uniforms.u_radius,d)},u),l(o,m,t,n,c.blurV,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,p.tex),o.uniform1i(c.blurV.uniforms.u_input,0),o.uniform2f(c.blurV.uniforms.u_res,t,n),o.uniform1i(c.blurV.uniforms.u_radius,d)},u),l(o,null,t,n,c.final,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,m.tex),o.uniform1i(c.final.uniforms.u_blurred,0),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,f.tex),o.uniform1i(c.final.uniforms.u_source,1),o.uniform2f(c.final.uniforms.u_res,t,n),o.uniform3f(c.final.uniforms.u_color1,r.color1[0],r.color1[1],r.color1[2]),o.uniform3f(c.final.uniforms.u_color2,r.color2[0],r.color2[1],r.color2[2]),o.uniform1i(c.final.uniforms.u_misregX,r.misregX),o.uniform1i(c.final.uniforms.u_misregY,r.misregY),o.uniform1f(c.final.uniforms.u_grain,r.grain),o.uniform1f(c.final.uniforms.u_threshold,r.threshold),o.uniform1f(c.final.uniforms.u_levels,r.levels)},u),B(s,t,n)},sm={color1:{type:z,default:r.RISOGRAPH[1].slice(0,3),desc:`First ink color`},color2:{type:z,default:r.RISOGRAPH[2].slice(0,3),desc:`Second ink color`},misregX:{type:j,range:[0,20],step:1,default:4,desc:`Horizontal misregistration offset`},misregY:{type:j,range:[0,20],step:1,default:2,desc:`Vertical misregistration offset`},grain:{type:j,range:[0,1],step:.01,default:.3,desc:`Paper texture grain amount`},inkBleed:{type:j,range:[0,1],step:.05,default:.2,desc:`Ink spreading/bleeding amount`},threshold:{type:j,range:[0,255],step:1,default:128,desc:`Luminance split for two-color separation`},palette:{type:Y,default:E,desc:`Optional palette applied after the two fixed ink layers`}},cm={color1:sm.color1.default,color2:sm.color2.default,misregX:sm.misregX.default,misregY:sm.misregY.default,grain:sm.grain.default,inkBleed:sm.inkBleed.default,threshold:sm.threshold.default,palette:{...sm.palette.default,options:{levels:256}}},lm=U({name:`Risograph`,func:(e,t=cm)=>{let{color1:n=cm.color1,color2:r=cm.color2,misregX:i=cm.misregX,misregY:a=cm.misregY,grain:o=cm.grain,inkBleed:s=cm.inkBleed,threshold:c=cm.threshold,palette:l=cm.palette}=t,u=e.width,d=e.height;if(L()&&t._webglAcceleration!==!1){let t=l.name===`nearest`,f=t?l.options?.levels??256:256,m=om(e,u,d,{color1:[n[0],n[1],n[2]],color2:[r[0],r[1],r[2]],misregX:i,misregY:a,grain:o,inkBleed:s,threshold:c,levels:f});if(m){let e=t?m:p(m,u,d,l);if(e)return J(`Risograph`,`WebGL2`,`inkBleed=${s} misreg=(${i},${a})${t?``:`+palettePass`}`),e}}let f=V(e,!1),m=e.getContext(`2d`),h=f.getContext(`2d`);if(!m||!h)return e;let g=m.getImageData(0,0,u,d).data,_=new Uint8ClampedArray(g.length),y=new Float32Array(u*d);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=R(t,e,u);y[e*u+t]=.2126*g[n]+.7152*g[n+1]+.0722*g[n+2]}let b=new Float32Array(u*d),S=bd(s);if(S===0)b.set(y);else for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=0,r=0;for(let i=-S;i<=S;i++){let a=Math.max(0,Math.min(d-1,e+i));for(let e=-S;e<=S;e++){let i=Math.max(0,Math.min(u-1,t+e));n+=y[a*u+i],r++}}b[e*u+t]=n/r}for(let e=0;e<_.length;e+=4)_[e]=245,_[e+1]=240,_[e+2]=235,_[e+3]=g[e+3];for(let e=0;e<d;e++)for(let t=0;t<u;t++){let r=b[e*u+t];if(r>=c)continue;let i=1-r/255,a=o>0?Td(t,e,0)*o*100:0,s=Math.max(0,Math.min(1,i+a/255)),l=R(t,e,u);_[l]=Math.round(_[l]*(1-s)+n[0]*s),_[l+1]=Math.round(_[l+1]*(1-s)+n[1]*s),_[l+2]=Math.round(_[l+2]*(1-s)+n[2]*s)}for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=Math.max(0,Math.min(u-1,t-i)),s=b[Math.max(0,Math.min(d-1,e-a))*u+n];if(s<c)continue;let l=s/255,f=o>0?Td(t,e,1)*o*100:0,p=Math.max(0,Math.min(1,l+f/255)),m=R(t,e,u);_[m]=Math.round(_[m]*(1-p*.7)+r[0]*p*.7),_[m+1]=Math.round(_[m+1]*(1-p*.7)+r[1]*p*.7),_[m+2]=Math.round(_[m+2]*(1-p*.7)+r[2]*p*.7)}for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=R(t,e,u),r=x(l,v(_[n],_[n+1],_[n+2],g[n+3]),l.options,!1);H(_,n,r[0],r[1],r[2],g[n+3])}return h.putImageData(new ImageData(_,u,d),0,0),f},optionTypes:sm,options:cm,defaults:cm,description:`Fixed two-master stencil print with spot inks, registration offset, correlated ink variation, and controllable bleed`}),um={DOWN:`DOWN`,UP:`UP`,LEFT:`LEFT`,RIGHT:`RIGHT`},dm={strength:{type:j,range:[0,50],step:1,default:15,desc:`How much drift each dark pixel adds, in pixels. It builds up along a dark run.`},direction:{type:t,options:[{name:`Down (gravity)`,value:um.DOWN},{name:`Up (rise)`,value:um.UP},{name:`Left`,value:um.LEFT},{name:`Right`,value:um.RIGHT}],default:um.DOWN,desc:`Direction pixels drift toward`},threshold:{type:j,range:[0,255],step:1,default:128,desc:`Pixels darker than this build up drift. Brighter ones slow it down.`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:10,desc:`Preview animation frame rate`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Start or stop frame-varying pixel drift`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||10)}},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},fm={strength:dm.strength.default,direction:dm.direction.default,threshold:dm.threshold.default,animSpeed:dm.animSpeed.default,palette:{...dm.palette.default,options:{levels:256}}},pm=e=>{let t=Int32Array.of(e);return()=>{let e=t[0]+=0x6d2b79f5,n=Math.imul(e^e>>>15,1|e);return(((n=n+Math.imul(n^n>>>7,61|n)^n)^n>>>14)>>>0)/4294967296}},mm=U({name:`Pixel Drift`,func:(e,t=fm)=>{let{strength:n,direction:r,threshold:i,palette:a}=t,o=t._frameIndex||0,s=V(e,!1),c=e.getContext(`2d`),l=s.getContext(`2d`);if(!c||!l)return e;let{width:u,height:d}=e,f=c.getImageData(0,0,u,d),p=f.data,h=new Uint32Array(p.buffer,p.byteOffset,u*d),g=pm(o*7919+31337),_=r===um.DOWN||r===um.UP,v=r===um.DOWN||r===um.RIGHT,y=ee(e,p,a,t),b=y===p?h:new Uint32Array(y.buffer,y.byteOffset,h.length),x=_?d:u,S=_?u:d,C=e=>_?m(e,new Uint32Array(e.length),u,d):e,w=C(h),T=b===h?w:C(b),E=w.slice(),[D,O,k]=[.2126,.7152,.0722].map(e=>Float64Array.from({length:256},(t,n)=>e*n)),A=v?x-1:0,j=v?-1:x,M=v?-1:1;for(let e=0;e<S;e+=1){let t=e*x,r=0;for(let e=A;e!==j;e+=M){let a=w[t+e],o=D[a&255]+O[a>>>8&255]+k[a>>>16&255];o<i?r+=(1-o/255)*n*(.5+g()*.5):r*=.9;let s=Math.round(r);if(s===0)continue;let c=v?Math.min(x-1,e+s):Math.max(0,e-s);E[t+c]=T[t+e]}}return _?m(E,h,d,u):h.set(E),l.putImageData(f,0,0),s},optionTypes:dm,options:fm,defaults:fm,temporal:!0,noGL:`How far a pixel drifts builds up from the ones before it, with chances drawn one after another, and later pixels cover earlier ones.`}),hm=`#version 300 es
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
`,gm=null,_m=(e,t,n,r,a,o,s,c,u,d)=>{let f=I();if(!f)return null;let{gl:p,canvas:m}=f,h=(e=>gm||={prog:i(e,hm,[`u_source`,`u_res`,`u_type`,`u_scale`,`u_octaves`,`u_seed`,`u_turn`,`u_colorize`,`u_mix`])})(p),g=F(p);q(m,t,n);let _=K(p,`noiseGenerator:source`,t,n);return G(p,_,e),l(p,null,t,n,h.prog,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,_.tex),p.uniform1i(h.prog.uniforms.u_source,0),p.uniform2f(h.prog.uniforms.u_res,t,n),p.uniform1i(h.prog.uniforms.u_type,r),p.uniform1f(h.prog.uniforms.u_scale,a),p.uniform1i(h.prog.uniforms.u_octaves,Math.max(1,Math.min(8,Math.round(o)))),p.uniform1i(h.prog.uniforms.u_seed,s|0),p.uniform1f(h.prog.uniforms.u_turn,c*.1%(Math.PI*2)),p.uniform1i(h.prog.uniforms.u_colorize,+!!u),p.uniform1f(h.prog.uniforms.u_mix,d)},g),B(m,t,n)},vm={PERLIN:`PERLIN`,SIMPLEX:`SIMPLEX`,WORLEY:`WORLEY`},ym={type:{type:t,options:[{name:`Perlin`,value:vm.PERLIN},{name:`Simplex`,value:vm.SIMPLEX},{name:`Worley`,value:vm.WORLEY}],default:vm.PERLIN,desc:`Noise algorithm type`},scale:{type:j,range:[1,200],step:1,default:50,desc:`Noise feature size in pixels`},octaves:{type:j,range:[1,8],step:1,default:4,desc:`Fractal octave layers — more = finer detail`},seed:{type:j,range:[0,999],step:1,default:42,desc:`Random seed for noise pattern`},colorize:{type:X,default:!1,desc:`Generate colored noise instead of grayscale`},mix:{type:j,range:[0,1],step:.05,default:.5,desc:`Blend amount with source image`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:10,desc:`Preview animation frame rate`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Start or stop evolution of the generated noise field`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||10)}},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},bm={type:ym.type.default,scale:ym.scale.default,octaves:ym.octaves.default,seed:ym.seed.default,colorize:ym.colorize.default,mix:ym.mix.default,animSpeed:ym.animSpeed.default,palette:{...ym.palette.default,options:{levels:256}}},xm=U({name:`Noise Generator`,func:(e,t=bm)=>{let{type:n,scale:r,octaves:i,seed:a,colorize:o,mix:s,palette:c}=t,l=t._frameIndex||0,u=e.width,d=e.height,f=_m(e,u,d,n===vm.SIMPLEX?1:n===vm.WORLEY?2:0,r,i,a,l,o,s);if(!f)return e;let m=Z(c),h=m?f:p(f,u,d,c);return J(`Noise Generator`,`WebGL2`,`type=${n} octaves=${i}${m?``:`+palettePass`}`),h??e},optionTypes:ym,options:bm,defaults:bm,temporal:!0,requiresGL:!0}),Sm={strength:{type:j,range:[1,50],step:1,default:10,desc:`Blur intensity — increases with distance from center`},centerX:{type:j,range:[0,1],step:.01,default:.5,desc:`Horizontal position of the blur center (0=left, 1=right)`},centerY:{type:j,range:[0,1],step:.01,default:.5,desc:`Vertical position of the blur center (0=top, 1=bottom)`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},Cm={strength:Sm.strength.default,centerX:Sm.centerX.default,centerY:Sm.centerY.default,palette:{...Sm.palette.default,options:{levels:256}}},wm=`#version 300 es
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
${Se}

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
`,Tm=null,Em=U({name:`Radial Blur`,func:(e,t=Cm)=>{let{strength:n,centerX:r,centerY:a,palette:o}=t,c=e.width,u=e.height,d=c*r,f=u*a,m=Math.sqrt(c*c+u*u)/2,h=Math.max(3,Math.min(64,Math.round(n)));if(L()&&t._webglAcceleration!==!1){let t=I();if(t){let{gl:r,canvas:a}=t,s=(e=>Tm||={blur:i(e,wm,[`u_source`,`u_res`,`u_center`,`u_strength`,`u_maxDist`,`u_samples`,`u_levels`])})(r),g=F(r);q(a,c,u);let _=K(r,`radialBlur:source`,c,u);G(r,_,e),l(r,null,c,u,s.blur,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,_.tex),r.uniform1i(s.blur.uniforms.u_source,0),r.uniform2f(s.blur.uniforms.u_res,c,u),r.uniform2f(s.blur.uniforms.u_center,d,f),r.uniform1f(s.blur.uniforms.u_strength,n),r.uniform1f(s.blur.uniforms.u_maxDist,m),r.uniform1i(s.blur.uniforms.u_samples,h);let e=Z(o),t=o.options;r.uniform1f(s.blur.uniforms.u_levels,e?t?.levels??256:256)},g);let v=B(a,c,u);if(v){let e=Z(o),t=e?v:p(v,c,u,o);if(t)return J(`Radial Blur`,`WebGL2`,`strength=${n}${e?``:`+palettePass`}`),t}}}s(`Radial Blur`,!1,`fallback JS`);let g=V(e,!1),_=e.getContext(`2d`),y=g.getContext(`2d`);if(!_||!y)return e;let b=_.getImageData(0,0,c,u).data,S=new Uint8ClampedArray(b.length);for(let e=0;e<u;e++)for(let t=0;t<c;t++){let r=t-d,i=e-f,a=Math.sqrt(r*r+i*i)/m*n,s=R(t,e,c),l=b[s+3];if(a<.5){let e=x(o,v(b[s],b[s+1],b[s+2],l),o.options,!1);H(S,s,e[0],e[1],e[2],l);continue}let p=0,g=0,_=0,y=0;for(let e=0;e<h;e++){let t=1+(e/(h-1)-.5)*2*(a/m),n=Math.round(d+r*t),o=Math.round(f+i*t),s=Math.max(0,Math.min(c-1,n)),l=Math.max(0,Math.min(u-1,o)),v=R(s,l,c);p+=dr(b[v]/255),g+=dr(b[v+1]/255),_+=dr(b[v+2]/255),y++}let C=Math.round(lr(p/y)*255),w=Math.round(lr(g/y)*255),T=Math.round(lr(_/y)*255),E=x(o,v(C,w,T,l),o.options,!1);H(S,s,E[0],E[1],E[2],l)}return y.putImageData(new ImageData(S,c,u),0,0),g},optionTypes:Sm,options:Cm,defaults:Cm}),eh=`#version 300 es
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
`,th=null,nh=(e,t,n,r,a,o,s)=>{let c=I();if(!c)return null;let{gl:u,canvas:d}=c,f=(e=>th||={prog:i(e,eh,[`u_source`,`u_res`,`u_levels`,`u_edgeThreshold`,`u_dilationRadius`,`u_edgeColor`])})(u),p=F(u);q(d,t,n);let m=K(u,`posterizeEdges:source`,t,n);G(u,m,e);let h=Math.max(0,Math.min(3,Math.floor(o)-1));return l(u,null,t,n,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.prog.uniforms.u_source,0),u.uniform2f(f.prog.uniforms.u_res,t,n),u.uniform1f(f.prog.uniforms.u_levels,r),u.uniform1f(f.prog.uniforms.u_edgeThreshold,a),u.uniform1i(f.prog.uniforms.u_dilationRadius,h),u.uniform3f(f.prog.uniforms.u_edgeColor,s[0],s[1],s[2])},p),B(d,t,n)},rh={levels:{type:j,range:[2,16],step:1,default:5,desc:`Color posterization levels`},edgeThreshold:{type:j,range:[0,100],step:1,default:25,desc:`Edge detection sensitivity`},edgeWidth:{type:j,range:[1,4],step:1,default:1,desc:`Edge outline thickness`},edgeColor:{type:z,default:[0,0,0],desc:`Edge outline color`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},ih={levels:rh.levels.default,edgeThreshold:rh.edgeThreshold.default,edgeWidth:rh.edgeWidth.default,edgeColor:rh.edgeColor.default,palette:{...rh.palette.default,options:{levels:256}}},ah=U({name:`Posterize Edges`,func:(e,t=ih)=>{let{levels:n,edgeThreshold:r,edgeWidth:i,edgeColor:a,palette:o}=t,s=e.width,c=e.height,l=nh(e,s,c,n,r,i,[a[0],a[1],a[2]]);if(!l)return e;let u=Z(o),d=u?l:p(l,s,c,o);return J(`Posterize Edges`,`WebGL2`,`levels=${n} edge>${r}${u?``:`+palettePass`}`),d??e},optionTypes:rh,options:ih,defaults:ih,requiresGL:!0}),oh=`#version 300 es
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
`,sh=null,ch=(e,t,n,r,a,o,s)=>{let c=I();if(!c)return null;let{gl:u,canvas:d}=c,f=(e=>sh||={prog:i(e,oh,[`u_source`,`u_res`,`u_centre`,`u_radius`,`u_angle`])})(u),p=F(u);q(d,t,n);let m=K(u,`swirl:source`,t,n);return G(u,m,e),l(u,null,t,n,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.prog.uniforms.u_source,0),u.uniform2f(f.prog.uniforms.u_res,t,n),u.uniform2f(f.prog.uniforms.u_centre,r,a),u.uniform1f(f.prog.uniforms.u_radius,o),u.uniform1f(f.prog.uniforms.u_angle,s)},p),B(d,t,n)},lh={angle:{type:j,range:[-720,720],step:5,default:180,desc:`Maximum rotation in degrees at the center of the swirl`},radius:{type:j,range:[0,1],step:.01,default:.8,desc:`Swirl area size as fraction of the longer side`},centerX:{type:j,range:[0,1],step:.01,default:.5,desc:`Horizontal center of the swirl (0=left, 1=right)`},centerY:{type:j,range:[0,1],step:.01,default:.5,desc:`Vertical center of the swirl (0=top, 1=bottom)`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},uh={angle:lh.angle.default,radius:lh.radius.default,centerX:lh.centerX.default,centerY:lh.centerY.default,palette:{...lh.palette.default,options:{levels:256}}},dh=U({name:`Swirl`,func:(e,t=uh)=>{let{angle:n,radius:r,centerX:i,centerY:a,palette:o}=t,s=e.width,c=e.height,l=ch(e,s,c,s*i,c*a,r*Math.max(s,c),n*Math.PI/180);if(!l)return e;let u=Z(o),d=u?l:p(l,s,c,o);return J(`Swirl`,`WebGL2`,`angle=${n} r=${r}${u?``:`+palettePass`}`),d??e},optionTypes:lh,options:uh,defaults:uh,requiresGL:!0}),fh=`#version 300 es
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
`,ph=null,mh=(e,t,n,r,a,o,s,c,u,d)=>{let f=I();if(!f)return null;let{gl:p,canvas:m}=f,h=(e=>ph||={prog:i(e,fh,[`u_source`,`u_res`,`u_blockHeight`,`u_maxShift`,`u_chance`,`u_colorShift`,`u_wrap`,`u_frameSeed`,`u_levels`])})(p),g=F(p);q(m,t,n);let _=K(p,`scanLineShift:source`,t,n);return G(p,_,e),l(p,null,t,n,h.prog,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,_.tex),p.uniform1i(h.prog.uniforms.u_source,0),p.uniform2f(h.prog.uniforms.u_res,t,n),p.uniform1i(h.prog.uniforms.u_blockHeight,Math.max(1,Math.round(a))),p.uniform1i(h.prog.uniforms.u_maxShift,Math.max(0,Math.round(r))),p.uniform1f(h.prog.uniforms.u_chance,o),p.uniform1i(h.prog.uniforms.u_colorShift,+!!s),p.uniform1i(h.prog.uniforms.u_wrap,+!!c),p.uniform1f(h.prog.uniforms.u_frameSeed,(u+1)*.618034%1),p.uniform1f(h.prog.uniforms.u_levels,d)},g),B(m,t,n)},hh={maxShift:{type:j,range:[0,200],step:1,default:30,desc:`Maximum horizontal shift in pixels`},blockHeight:{type:j,range:[1,50],step:1,default:4,desc:`Height of each shifted block`},chance:{type:j,range:[0,1],step:.01,default:.3,desc:`Probability of shifting each block`},colorShift:{type:X,default:!0,desc:`Shift the red channel by its own amount`},wrap:{type:X,default:!0,desc:`Wrap shifted pixels around edges`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:8,desc:`Preview animation frame rate`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Shift other blocks on every frame`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||8)}},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},gh={maxShift:hh.maxShift.default,blockHeight:hh.blockHeight.default,chance:hh.chance.default,colorShift:hh.colorShift.default,wrap:hh.wrap.default,animSpeed:hh.animSpeed.default,palette:{...hh.palette.default,options:{levels:256}}},_h=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},vh=U({name:`Scan Line Shift`,func:(e,t=gh)=>{let{maxShift:n,blockHeight:r,chance:i,colorShift:a,wrap:o,palette:s}=t,c=t._frameIndex||0,l=e.width,u=e.height;if(L()&&t._webglAcceleration!==!1){let t=s.name===`nearest`,d=mh(e,l,u,n,r,i,a,o,c,t?s.options?.levels??256:256);if(d){let e=t?d:p(d,l,u,s);if(e)return J(`Scan Line Shift`,`WebGL2`,`block=${r} max=${n} chance=${i}${t?``:`+palettePass`}`),e}}let d=V(e,!1),f=e.getContext(`2d`),m=d.getContext(`2d`);if(!f||!m)return e;let h=f.getImageData(0,0,l,u).data,g=new Uint8ClampedArray(h.length),_=_h(c*7919+31337);for(let e=0;e<u;e+=r){let t=_()<i,c=t?Math.round((_()*2-1)*n):0,d=a&&t?Math.round((_()*2-1)*Math.min(n,10)):0;for(let t=0;t<r&&e+t<u;t++){let n=e+t;for(let e=0;e<l;e++){let t=R(e,n,l),r=e-c,i=e-c-d;if(o)r=(r%l+l)%l,i=(i%l+l)%l;else if(r<0||r>=l){H(g,t,0,0,0,255);continue}let u=R(r,n,l),f=h[u];a&&d!==0&&i>=0&&i<l&&(f=h[R(i,n,l)]);let p=h[u+1],m=h[u+2],_=h[u+3],y=x(s,v(f,p,m,_),s.options,!1);H(g,t,y[0],y[1],y[2],_)}}}return m.putImageData(new ImageData(g,l,u),0,0),d},optionTypes:hh,options:gh,defaults:gh,temporal:!0}),yh=`#version 300 es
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
`,bh=null,xh=(e,t,n,r,a,o,s)=>{let c=I();if(!c)return null;let{gl:u,canvas:d}=c,f=(e=>bh||={final:i(e,yh,[`u_source`,`u_blurred`,`u_strength`,`u_threshold`,`u_levels`])})(u),p=F(u),m=Math.max(1,Math.min(20,Math.round(a))),h=hn(m);q(d,t,n);let v=K(u,`sharpen:source`,t,n);G(u,v,e);let y=e=>g(u,e,t,n)??K(u,e,t,n),b=y(`sharpen:blurred`),x=y(`sharpen:scratch`);return _(u,p,v,x,b,t,n,h,m),l(u,null,t,n,f.final,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,v.tex),u.uniform1i(f.final.uniforms.u_source,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,b.tex),u.uniform1i(f.final.uniforms.u_blurred,1),u.uniform1f(f.final.uniforms.u_strength,r),u.uniform1f(f.final.uniforms.u_threshold,o),u.uniform1f(f.final.uniforms.u_levels,s)},p),B(d,t,n)},Sh={strength:{type:j,range:[0,5],step:.1,default:1.5,desc:`Sharpening intensity applied via unsharp mask`},radius:{type:j,range:[1,20],step:1,default:3,desc:`Blur radius for the unsharp mask kernel`},threshold:{type:j,range:[0,50],step:1,default:0,desc:`Minimum difference required to sharpen a pixel`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},Ch={strength:Sh.strength.default,radius:Sh.radius.default,threshold:Sh.threshold.default,palette:{...Sh.palette.default,options:{levels:256}}},wh=U({name:`Sharpen`,func:(e,t=Ch)=>{let n=W(t.strength,Ch.strength,0,5),r=W(t.radius,Ch.radius,1,20,!0),i=W(t.threshold,Ch.threshold,0,50),a=t.palette??Ch.palette,o=e.width,s=e.height;if(L()&&t._webglAcceleration!==!1){let t=a.name===`nearest`,c=xh(e,o,s,n,r,i,t?a.options?.levels??256:256);if(c){let e=t?c:p(c,o,s,a);if(e)return J(`Sharpen`,`WebGL2`,`strength=${n} radius=${r}${t?``:`+palettePass`}`),e}}let c=V(e,!1),l=e.getContext(`2d`),u=c.getContext(`2d`);if(!l||!u)return e;let d=l.getImageData(0,0,o,s).data,f=new Uint8ClampedArray(d.length),m=cr(r),h=new Float32Array(o*s*3);for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=0,i=0,a=0;for(let s=-r;s<=r;s++){let c=m[s+r],l=Math.max(0,Math.min(o-1,t+s)),u=R(l,e,o);n+=d[u]*c,i+=d[u+1]*c,a+=d[u+2]*c}let s=(e*o+t)*3;h[s]=n,h[s+1]=i,h[s+2]=a}let g=new Float32Array(o*s*3);for(let e=0;e<o;e++)for(let t=0;t<s;t++){let n=0,i=0,a=0;for(let c=-r;c<=r;c++){let l=m[c+r],u=(Math.max(0,Math.min(s-1,t+c))*o+e)*3;n+=h[u]*l,i+=h[u+1]*l,a+=h[u+2]*l}let c=(t*o+e)*3;g[c]=n,g[c+1]=i,g[c+2]=a}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let r=R(t,e,o),a=(e*o+t)*3,s=d[r]-g[a],c=d[r+1]-g[a+1],l=d[r+2]-g[a+2];if(Math.abs(s)+Math.abs(c)+Math.abs(l)<i*3){H(f,r,d[r],d[r+1],d[r+2],d[r+3]);continue}let u=Math.max(0,Math.min(255,Math.round(d[r]+s*n))),p=Math.max(0,Math.min(255,Math.round(d[r+1]+c*n))),m=Math.max(0,Math.min(255,Math.round(d[r+2]+l*n)));H(f,r,u,p,m,d[r+3])}return u.putImageData(new ImageData(f,o,s),0,0),Z(a)?c:p(c,o,s,a)??c},optionTypes:Sh,options:Ch,defaults:Ch}),Th=`#version 300 es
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
`,Eh=null,eg=(e,t,n,r,a,o,s)=>{let c=I();if(!c)return null;let{gl:u,canvas:d}=c,f=(e=>Eh||={prog:i(e,Th,[`u_source`,`u_res`,`u_offset`,`u_cosA`,`u_sinA`,`u_zoom`])})(u),p=F(u);q(d,t,n);let m=K(u,`rhythmicWobble:source`,t,n);return G(u,m,e),l(u,null,t,n,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MIN_FILTER,u.LINEAR),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MAG_FILTER,u.LINEAR),u.uniform1i(f.prog.uniforms.u_source,0),u.uniform2f(f.prog.uniforms.u_res,t,n),u.uniform2f(f.prog.uniforms.u_offset,r,a),u.uniform1f(f.prog.uniforms.u_cosA,Math.cos(o)),u.uniform1f(f.prog.uniforms.u_sinA,Math.sin(o)),u.uniform1f(f.prog.uniforms.u_zoom,s)},p),B(d,t,n)},tg={amountX:{type:j,range:[0,40],step:1,default:6,desc:`Maximum horizontal wobble in pixels`},amountY:{type:j,range:[0,40],step:1,default:4,desc:`Maximum vertical wobble in pixels`},rotation:{type:j,range:[0,12],step:.1,default:1.2,desc:`Maximum rotational wobble in degrees`},zoomJitter:{type:j,range:[0,.25],step:.01,default:.04,desc:`Subtle zoom breathing mixed into the wobble`},frequency:{type:j,rate:!0,range:[.1,4],step:.1,default:1.2,desc:`How quickly the periodic wobble evolves over time`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:12,desc:`Preview animation frame rate`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Start or stop the periodic position, rotation, and zoom wobble`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)}},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},ng={amountX:tg.amountX.default,amountY:tg.amountY.default,rotation:tg.rotation.default,zoomJitter:tg.zoomJitter.default,frequency:tg.frequency.default,animSpeed:tg.animSpeed.default,palette:{...tg.palette.default,options:{levels:256}}},rg=(e,t,n)=>e*t*.14+n,ig=U({name:`Rhythmic Wobble`,func:(e,t=ng)=>{let{amountX:n,amountY:r,rotation:i,zoomJitter:a,frequency:o,palette:s}=t,c=t._frameIndex||0,l=e.width,u=e.height,d=rg(c,o,.37),f=rg(c,o,1.91),m=rg(c,o,2.73),h=Math.sin(d)*n+Math.sin(d*2.31)*n*.35,g=Math.cos(f)*r+Math.sin(f*1.73)*r*.35,_=eg(e,l,u,h,g,(Math.sin(m)*i+Math.cos(m*1.87)*i*.45)*(Math.PI/180),1+Math.sin(rg(c,o,4.12))*a);if(!_)return e;let v=Z(s),y=v?_:p(_,l,u,s);return J(`Rhythmic Wobble`,`WebGL2`,`offsetX=${h.toFixed(2)} offsetY=${g.toFixed(2)}${v?``:`+palettePass`}`),y??e},optionTypes:tg,options:ng,defaults:ng,description:`Periodic whole-frame wobble with sinusoidal drift and gentle zoom breathing`,temporal:!0,requiresGL:!0}),ag=`#version 300 es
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
`,og=null,sg=(e,t,n,r)=>{let a=I();if(!a)return null;let{gl:o,canvas:s}=a,c=(e=>og||={prog:i(e,ag,[`u_source`,`u_intensity`])})(o),u=F(o);q(s,t,n);let d=K(o,`sepia:source`,t,n);return G(o,d,e),l(o,null,t,n,c.prog,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(c.prog.uniforms.u_source,0),o.uniform1f(c.prog.uniforms.u_intensity,r)},u),B(s,t,n)},cg={intensity:{type:j,range:[0,1],step:.05,default:.8,desc:`Sepia tone intensity`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},lg={intensity:cg.intensity.default,palette:{...cg.palette.default,options:{levels:256}}},ug=U({name:`Sepia`,func:(e,t=lg)=>{let{intensity:n,palette:r}=t,i=e.width,a=e.height,o=sg(e,i,a,n);if(!o)return e;let s=Z(r),c=s?o:p(o,i,a,r);return J(`Sepia`,`WebGL2`,`intensity=${n}${s?``:`+palettePass`}`),c??e},optionTypes:cg,options:lg,defaults:lg,requiresGL:!0,colorOperation:e=>Z(e.palette)?{kind:`sepia`,intensity:Number(e.intensity??lg.intensity)}:void 0}),dg={radius:{type:j,range:[1,12],step:1,default:4,desc:`Circular brush-neighborhood radius`},levels:{type:j,range:[4,30],step:1,default:20,desc:`Luminance histogram bins used to select the local paint color`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},fg={radius:dg.radius.default,levels:dg.levels.default,palette:{...dg.palette.default,options:{levels:256}}},pg=`#version 300 es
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
`,mg=null,hg=(e,t,n,r)=>{let i=typeof e==`number`?e:NaN;return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},gg=U({name:`Oil Painting`,func:(e,t=fg)=>{let n=Math.round(hg(t.radius,fg.radius,1,12)),r=Math.round(hg(t.levels,fg.levels,4,30)),a=t.palette??fg.palette,o=e.width,s=e.height,c=I();if(!c)return e;let{gl:u,canvas:d}=c,f=(e=>mg||={oil:i(e,pg,[`u_source`,`u_res`,`u_radius`,`u_levels`])})(u),m=F(u);q(d,o,s);let h=K(u,`oilPainting:source`,o,s);G(u,h,e),l(u,null,o,s,f.oil,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,h.tex),u.uniform1i(f.oil.uniforms.u_source,0),u.uniform2f(f.oil.uniforms.u_res,o,s),u.uniform1i(f.oil.uniforms.u_radius,n),u.uniform1i(f.oil.uniforms.u_levels,r)},m);let g=B(d,o,s);if(!g)return e;let _=Z(a),v=_?g:p(g,o,s,a);return J(`Oil Painting`,`WebGL2`,`r=${n} lvl=${r}${_?``:`+palettePass`}`),v??e},optionTypes:dg,options:fg,defaults:fg,requiresGL:!0}),_g={cellSize:{type:j,range:[12,120],step:1,default:42,label:`Pane size`,desc:`About how wide a pane is. Larger shapes are cut into several`},follow:{type:j,range:[0,1],step:.05,default:.7,label:`Follow shapes`,desc:`How closely the glass is cut along the shapes`},irregularity:{type:j,range:[0,1],step:.05,default:.7,desc:`How different the panes are from each other`},paint:{type:j,range:[0,1],step:.05,default:.5,label:`Painted details`,desc:`How strongly lines and shade are painted onto the glass`},shine:{type:j,range:[0,1],step:.05,default:.6,label:`Light`,desc:`How strongly the light shines through the glass`},leadingWidth:{type:j,range:[1,6],step:.5,default:2.5,label:`Lead width`,desc:`Width of the lead between the panes`},leadingColor:{type:z,default:[22,22,24],label:`Lead`,desc:`Color of the lead`},seed:{type:j,range:[0,999],step:1,default:42,desc:`Another set of panes`}},vg=9,yg=320,bg=4,xg={video:426,still:800},Sg=12,Cg={share:.004,frames:30},wg=se(()=>({key:``,plan:null,seen:new Uint8ClampedArray,age:0})),Tg=(e,t)=>{let n=0,r=0;for(let i=0;i<t.length;i+=28)Math.abs(e[i]-t[i])+Math.abs(e[i+1]-t[i+1])+Math.abs(e[i+2]-t[i+2])+Math.abs(e[i+3]-t[i+3])>60&&n++,r++;return n/r},Eg=yt({name:`Stained Glass`,description:`A window of colored glass, cut along the shapes and held together by lead`,shader:`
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
}`,table:(e,t)=>{let n=e=>{let{range:n,default:r}=_g[e];return Math.min(n[1],Math.max(n[0],vt(t[e],r)))},r=n(`cellSize`),i=!!t._hasVideoInput,a=Math.max(e.width,e.height),s=xg[i?`video`:`still`],c=Math.min(1,vg/r,Math.max(yg/a,Math.min(bg/r,s/a))),l=Math.max(1,Math.round(e.width*c)),u=Math.max(1,Math.round(e.height*c)),d=ve(l,u),f=d.getContext(`2d`,{willReadFrequently:!0});f.imageSmoothingQuality=`medium`,f.clearRect(0,0,l,u),f.drawImage(e,0,0,l,u);let p=f.getImageData(0,0,l,u).data;o(d);let m={size:Math.max(3,r*c),follow:n(`follow`),irregularity:n(`irregularity`),seed:n(`seed`)},h=[l,u,...Object.values(m)].join(),g=wg(t);g.age+=1;let _=g.key===h&&i&&t._frameIndex!==0,v=g.plan&&_?Tg(g.seen,p):1,y=v>.4||v>.04&&g.age>=Sg||v>Cg.share&&!t._isAnimating||v>Cg.share&&g.age>=Cg.frames;(!g.plan||y)&&(g.age=0,g.key=h,g.plan=A(p,l,u,m),g.seen=p);let{panes:b,count:x}=g.plan,S=Math.ceil(x/l),C=new Uint8Array(l*(u+S+1)*4);for(let e=0;e<b.length;e++)C[e*4]=b[e]&255,C[e*4+1]=b[e]>>8;return C.set(rt(g.plan,p),l*u*4),C.set([u&255,u>>8],l*(u+S)*4),{width:l,height:u+S+1,data:C}},finish:`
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
}`,optionTypes:_g}),e_=U(Eg),t_=`#version 300 es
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
`,n_=null,r_=(e,t,n,r,a,o)=>{let s=I();if(!s)return null;let{gl:c,canvas:u}=s,d=(e=>n_||={prog:i(e,t_,[`u_source`,`u_res`,`u_amplitude`,`u_frequency`,`u_phase`])})(c),f=F(c);q(u,t,n);let p=K(c,`scanlineWarp:source`,t,n);return G(c,p,e),l(c,null,t,n,d.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(d.prog.uniforms.u_source,0),c.uniform2f(d.prog.uniforms.u_res,t,n),c.uniform1f(d.prog.uniforms.u_amplitude,r),c.uniform1f(d.prog.uniforms.u_frequency,a),c.uniform1f(d.prog.uniforms.u_phase,o)},f),B(u,t,n)},i_={amplitude:{type:j,range:[0,50],step:1,default:10,desc:`Horizontal wave displacement`},frequency:{type:j,range:[.1,10],step:.1,default:2,desc:`Wave oscillation frequency`},phase:{type:j,range:[0,360],step:1,default:0,desc:`Wave phase offset in degrees`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:12,desc:`Preview animation frame rate`},animate:{type:vr,label:`Animate`,toggle:!0,desc:`Start or stop movement of the scanline-warp phase`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)}},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},a_={amplitude:i_.amplitude.default,frequency:i_.frequency.default,phase:i_.phase.default,animSpeed:i_.animSpeed.default,palette:{...i_.palette.default,options:{levels:256}}},o_=U({name:`Scanline Warp`,func:(e,t=a_)=>{let{amplitude:n,frequency:r,phase:i,palette:a}=t,o=t._frameIndex||0,s=e.width,c=e.height,l=r_(e,s,c,n,r,i*Math.PI/180+o*.2);if(!l)return e;let u=Z(a),d=u?l:p(l,s,c,a);return J(`Scanline Warp`,`WebGL2`,`amp=${n} freq=${r}${u?``:`+palettePass`}`),d??e},options:a_,optionTypes:i_,defaults:a_,temporal:!0,requiresGL:!0}),s_=`#version 300 es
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
${Se}
${Sn}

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
`,c_=null,l_=(e,t,n,r,a,o,s,c,u)=>{let d=I();if(!d)return null;let{gl:f,canvas:p}=d,m=(e=>c_||={prog:i(e,s_,[`u_source`,`u_res`,`u_bayer[0]`,`u_matrixN`,`u_levelsR`,`u_levelsG`,`u_levelsB`,`u_linear`])})(f),h=F(f);q(p,t,n);let g=a*a,_=new Float32Array(64);for(let e=0;e<a;e++)for(let t=0;t<a;t++)_[e*8+t]=(r[e][t]+.5)/g;let v=K(f,`posterizeDither:source`,t,n);return G(f,v,e),l(f,null,t,n,m.prog,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,v.tex),f.uniform1i(m.prog.uniforms.u_source,0),f.uniform2f(m.prog.uniforms.u_res,t,n),f.uniform1fv(m.prog.uniforms[`u_bayer[0]`],_),f.uniform1i(m.prog.uniforms.u_matrixN,a),f.uniform1f(m.prog.uniforms.u_levelsR,o),f.uniform1f(m.prog.uniforms.u_levelsG,s),f.uniform1f(m.prog.uniforms.u_levelsB,c),f.uniform1i(m.prog.uniforms.u_linear,+!!u)},h),B(p,t,n)},u_={"2x2":`2x2`,"4x4":`4x4`,"8x8":`8x8`},d_=e=>{if(e===1)return[[0,2],[3,1]];let t=d_(e-1),n=t.length,r=n*2,i=[];for(let e=0;e<r;e++){i[e]=[];for(let a=0;a<r;a++){let r=e%n,o=a%n,s=[0,2,3,1][(e<n?0:2)+(a<n?0:1)];i[e][a]=4*t[r][o]+s}}return i},f_=e=>{let t;t=e===`2x2`?1:e===`4x4`?2:3;let n=d_(t);return{matrix:n,n:n.length}},p_={levelsR:{type:j,range:[2,16],step:1,default:4,desc:`Quantization levels for red`},levelsG:{type:j,range:[2,16],step:1,default:4,desc:`Quantization levels for green`},levelsB:{type:j,range:[2,16],step:1,default:4,desc:`Quantization levels for blue`},matrixSize:{type:t,options:[{name:`2x2`,value:u_[`2x2`]},{name:`4x4`,value:u_[`4x4`]},{name:`8x8`,value:u_[`8x8`]}],default:u_[`4x4`],desc:`Bayer dither matrix size`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},m_={levelsR:p_.levelsR.default,levelsG:p_.levelsG.default,levelsB:p_.levelsB.default,matrixSize:p_.matrixSize.default,palette:{...p_.palette.default,options:{levels:256}}},h_=U({name:`Posterize Dither`,func:(e,t=m_)=>{let n=(e,t)=>{let n=typeof e==`number`?e:NaN;return Math.round(Math.max(2,Math.min(16,Number.isFinite(n)?n:t)))},r=n(t.levelsR,m_.levelsR),i=n(t.levelsG,m_.levelsG),a=n(t.levelsB,m_.levelsB),o=Object.values(u_).includes(t.matrixSize)?t.matrixSize:m_.matrixSize,s=t.palette??m_.palette,c=e.width,l=e.height,{matrix:u,n:d}=f_(o),f=l_(e,c,l,u,d,r,i,a,t._linearize===!0);if(!f)return e;let m=Z(s),h=m?f:p(f,c,l,s);return J(`Posterize Dither`,`WebGL2`,`matrix=${o}${m?``:`+palettePass`}`),h??e},options:m_,optionTypes:p_,defaults:m_,requiresGL:!0}),g_={x:{type:j,range:[0,1],step:.01,default:.76,label:`Place across`,desc:`Where its middle is across`},y:{type:j,range:[0,1],step:.01,default:.74,label:`Place down`,desc:`Where its middle is down`},size:{type:j,range:[.05,1.5],step:.01,default:.4,desc:`How large it is, as a part of the picture`},angle:{type:j,range:[-180,180],step:1,default:0,desc:`How far it is turned`},corners:{type:j,range:[0,1],step:.05,default:.1,desc:`How round its corners are. At 1 its short sides are half circles`},border:{type:j,range:[0,.1],step:.005,default:.01,desc:`How wide its border is`},color:{type:z,default:[255,255,255],label:`Border color`,desc:`Its border`},behind:{type:X,default:!0,label:`Picture behind`,desc:`Keeps the picture behind it. Turn it off on a branch, to see the chain there`}},__={x:g_.x.default,y:g_.y.default,size:g_.size.default,angle:g_.angle.default,corners:g_.corners.default,border:g_.border.default,color:g_.color.default,behind:g_.behind.default},v_=U({name:`Picture in Picture`,func:(e,t=__)=>{let{width:n,height:r}=e,{behind:i,color:a}={...__,...t},o=e=>{let n=Number(t[e]??__[e]);return Number.isFinite(n)?n:__[e]},s=V(e,i),c=s.getContext(`2d`);if(!c)return e;let[l,u]=[n*o(`size`),r*o(`size`)],d=Math.min(l,u);c.save(),c.translate(n*o(`x`),r*o(`y`)),c.rotate(o(`angle`)*Math.PI/180),c.beginPath(),c.roundRect(-l/2,-u/2,l,u,d/2*o(`corners`)),c.save(),c.clip(),c.imageSmoothingQuality=`high`,c.drawImage(e,-l/2,-u/2,l,u),c.restore();let f=Math.min(n,r)*o(`border`);return f>0&&(c.lineWidth=f,c.strokeStyle=`rgb(${a.map(Number).join()})`,c.stroke()),c.restore(),s},options:__,optionTypes:g_,defaults:__,description:`Lays a small copy over the picture. On a branch it is a window onto other filters`,noGL:`it is one drawing of the picture, which the canvas already does on the GPU`,noWASM:`it is one drawing of the picture, which the canvas already does on the GPU`}),y_={P22_COLOR:`P22_COLOR`,LONG_PERSISTENCE:`LONG_PERSISTENCE`,CUSTOM_T10:`CUSTOM_T10`,LEGACY_FRAME:`LEGACY_FRAME`},b_={profile:{type:t,options:[{name:`P22 color TV (measured)`,value:y_.P22_COLOR},{name:`Long-persistence display`,value:y_.LONG_PERSISTENCE},{name:`Custom decay-to-10%`,value:y_.CUSTOM_T10},{name:`Legacy per-frame`,value:y_.LEGACY_FRAME}],default:y_.P22_COLOR,desc:`Phosphor timing model; standard P22 is fast while long persistence is explicit`},refreshRate:{type:j,range:[24,240],step:1,default:60,desc:`Display refresh used to convert measured milliseconds into per-frame retention`},redT10Ms:{type:j,range:[.01,1e3],step:.01,default:1,desc:`Custom red decay time to 10% of initial luminance, in milliseconds`,visibleWhen:e=>e.profile===y_.CUSTOM_T10},greenT10Ms:{type:j,range:[.01,1e3],step:.01,default:.06,desc:`Custom green decay time to 10% of initial luminance, in milliseconds`,visibleWhen:e=>e.profile===y_.CUSTOM_T10},blueT10Ms:{type:j,range:[.01,1e3],step:.01,default:.022,desc:`Custom blue decay time to 10% of initial luminance, in milliseconds`,visibleWhen:e=>e.profile===y_.CUSTOM_T10},redDecay:{type:j,range:[.01,.3],step:.01,default:.15,desc:`Legacy red loss per rendered frame`,visibleWhen:e=>e.profile===y_.LEGACY_FRAME},greenDecay:{type:j,range:[.01,.3],step:.01,default:.05,desc:`Legacy green loss per rendered frame`,visibleWhen:e=>e.profile===y_.LEGACY_FRAME},blueDecay:{type:j,range:[.01,.3],step:.01,default:.2,desc:`Legacy blue loss per rendered frame`,visibleWhen:e=>e.profile===y_.LEGACY_FRAME}},x_={profile:b_.profile.default,refreshRate:b_.refreshRate.default,redT10Ms:b_.redT10Ms.default,greenT10Ms:b_.greenT10Ms.default,blueT10Ms:b_.blueT10Ms.default,redDecay:b_.redDecay.default,greenDecay:b_.greenDecay.default,blueDecay:b_.blueDecay.default},S_=`#version 300 es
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
`,C_=null,w_=U({history:{prevOutput:!0},name:`Phosphor Decay`,func:(e,t=x_)=>{let n=String(t.profile??x_.profile),r=Number(t.refreshRate??x_.refreshRate),a;a=n===y_.P22_COLOR?[Ce(1,r),Ce(.06,r),Ce(.022,r)]:n===y_.LONG_PERSISTENCE?[Ce(90,r),Ce(180,r),Ce(70,r)]:n===y_.CUSTOM_T10?[Ce(Number(t.redT10Ms??x_.redT10Ms),r),Ce(Number(t.greenT10Ms??x_.greenT10Ms),r),Ce(Number(t.blueT10Ms??x_.blueT10Ms),r)]:[1-Number(t.redDecay??x_.redDecay),1-Number(t.greenDecay??x_.greenDecay),1-Number(t.blueDecay??x_.blueDecay)];let o=t._prevOutput??null,s=e.width,c=e.height,u=I();if(!u)return D(s,c);let{gl:d,canvas:f}=u,p=(e=>C_||=i(e,S_,[`u_source`,`u_history`,`u_retain`,`u_haveHist`]))(d),m=F(d);q(f,s,c);let h=K(d,`phosphorDecay:source`,s,c);G(d,h,e);let g=K(d,`phosphorDecay:history`,s,c),_=!!o&&o.length===s*c*4;_&&(d.bindTexture(d.TEXTURE_2D,g.tex),d.pixelStorei(d.UNPACK_FLIP_Y_WEBGL,!0),d.texSubImage2D(d.TEXTURE_2D,0,0,0,s,c,d.RGBA,d.UNSIGNED_BYTE,o)),l(d,null,s,c,p,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.uniforms.u_source,0),d.activeTexture(d.TEXTURE1),d.bindTexture(d.TEXTURE_2D,_?g.tex:h.tex),d.uniform1i(p.uniforms.u_history,1),d.uniform3f(p.uniforms.u_retain,a[0],a[1],a[2]),d.uniform1f(p.uniforms.u_haveHist,+!!_)},m);let v=B(f,s,c);return v?(J(`Phosphor Decay`,`WebGL2`,`${n} retain=${a.map(e=>e.toFixed(3)).join(`/`)}`),v):D(s,c)},optionTypes:b_,options:x_,defaults:x_,description:`Refresh-aware CRT phosphor persistence with measured P22 timing, custom decay-to-10% values, and explicit long-afterglow profiles`,temporal:!0,requiresGL:!0}),T_={HORIZONTAL:`HORIZONTAL`,VERTICAL:`VERTICAL`},E_={CENTER:`CENTER`,LEFT:`LEFT`,RIGHT:`RIGHT`},e1=0x8000000,t1={direction:{type:t,options:[{name:`Horizontal (columns = time)`,value:T_.HORIZONTAL},{name:`Vertical (rows = time)`,value:T_.VERTICAL}],default:T_.HORIZONTAL,desc:`Whether columns or rows represent time slices`},depth:{type:j,range:[2,60],step:1,default:30,desc:`Frames of history to scan across`},reverse:{type:X,default:!1,desc:`Flip the time direction`},scanLine:{type:t,options:[{name:`Center`,value:E_.CENTER},{name:`Left / Top`,value:E_.LEFT},{name:`Right / Bottom`,value:E_.RIGHT}],default:E_.CENTER,desc:`Where the present is. Time runs back from there.`}},n1={direction:t1.direction.default,depth:t1.depth.default,reverse:t1.reverse.default,scanLine:t1.scanLine.default},r1=`#version 300 es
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
`,i1=null,a1=new Map,o1=(e,t,n,r,i,a)=>{for(let[r,{tex:i,lastFrame:a}]of a1)r!==t&&Math.abs(n-a)>1&&(e.deleteTexture(i),a1.delete(r));let o=`${r}x${i}x${a}`,s=a1.get(t);if(s&&s.size===o)return n===0&&(s.head=s.filled=0),s.lastFrame=n,s;s&&e.deleteTexture(s.tex),a1.delete(t);let c=e.createTexture();if(!c)return null;e.bindTexture(e.TEXTURE_2D_ARRAY,c),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage3D(e.TEXTURE_2D_ARRAY,0,e.RGBA8,r,i,a,0,e.RGBA,e.UNSIGNED_BYTE,null);let l={tex:c,size:o,head:0,filled:0,lastFrame:n};return a1.set(t,l),l},s1=U({name:`Slit Scan`,func:(e,t=n1)=>{let n=String(t.direction??n1.direction),r=!!(t.reverse??n1.reverse),a=String(t.scanLine??n1.scanLine),o=Number(t.depth??n1.depth),s=Number(t._frameIndex??0),c=e.width,u=e.height,d=c*u*4,f=Math.max(2,Math.floor(e1/d));o=Math.min(Math.max(2,Math.round(o)),f);let p=I();if(!p)return D(c,u);let{gl:m,canvas:h}=p,g=(e=>i1||=i(e,r1,[`u_frames`,`u_filled`,`u_capacity`,`u_head`,`u_horizontal`,`u_reverse`,`u_live`,`u_resolution`]))(m),_=F(m);q(h,c,u);let v=o1(m,t._chainIndex??0,s,c,u,o);if(!v)return D(c,u);let y=v.head%o;m.bindTexture(m.TEXTURE_2D_ARRAY,v.tex),m.pixelStorei(m.UNPACK_FLIP_Y_WEBGL,!0),m.texSubImage3D(m.TEXTURE_2D_ARRAY,0,0,0,y,c,u,1,m.RGBA,m.UNSIGNED_BYTE,e),v.head++,v.filled=Math.min(v.filled+1,o),l(m,null,c,u,g,()=>{m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D_ARRAY,v.tex),m.uniform1i(g.uniforms.u_frames,0),m.uniform1i(g.uniforms.u_filled,v.filled),m.uniform1i(g.uniforms.u_capacity,o),m.uniform1i(g.uniforms.u_head,v.head),m.uniform1i(g.uniforms.u_horizontal,+(n===T_.HORIZONTAL)),m.uniform1i(g.uniforms.u_reverse,+!!r),m.uniform1i(g.uniforms.u_live,a===E_.LEFT?0:a===E_.RIGHT?2:1),m.uniform2f(g.uniforms.u_resolution,c,u)},_);let b=B(h,c,u);return b?(J(`Slit Scan`,`WebGL2`,`dir=${n} depth=${o}`),b):D(c,u)},optionTypes:t1,options:n1,defaults:n1,description:`Each column/row shows a different point in time — surreal temporal stretching`,temporal:!0,requiresGL:!0});he(()=>{a1.clear()});var c1={RECT_TO_POLAR:`RECT_TO_POLAR`,POLAR_TO_RECT:`POLAR_TO_RECT`},l1={NEAREST:`NEAREST`,BILINEAR:`BILINEAR`},u1={mode:{type:t,options:[{name:`Rect -> Polar`,value:c1.RECT_TO_POLAR},{name:`Polar -> Rect`,value:c1.POLAR_TO_RECT}],default:c1.RECT_TO_POLAR,desc:`Wrap the image around a circle or unwrap a circular image into a strip`},centerX:{type:j,range:[0,1],step:.01,default:.5,desc:`Horizontal center of the transform`},centerY:{type:j,range:[0,1],step:.01,default:.5,desc:`Vertical center of the transform`},angle:{type:j,range:[-180,180],step:1,default:0,desc:`Rotation offset in degrees`},interpolation:{type:t,options:[{name:`Nearest`,value:l1.NEAREST},{name:`Bilinear`,value:l1.BILINEAR}],default:l1.BILINEAR,desc:`Sampling method for remapped pixels`}},d1={mode:u1.mode.default,centerX:u1.centerX.default,centerY:u1.centerY.default,angle:u1.angle.default,interpolation:u1.interpolation.default},f1=`#version 300 es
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
`,p1=null,m1=U({name:`Polar Transform`,func:(e,t=d1)=>{let{mode:n,centerX:r,centerY:a,angle:o,interpolation:c}=t,u=e.width,d=e.height,f=u*r,p=d*a,m=Math.max(1,Math.min(u,d)*.5),h=o*Math.PI/180;if(L()&&t._webglAcceleration!==!1){let t=I();if(t){let{gl:r,canvas:a}=t,o=(e=>p1||={polar:i(e,f1,[`u_source`,`u_res`,`u_mode`,`u_center`,`u_angleOffset`,`u_maxRadius`,`u_nearest`])})(r),s=F(r);q(a,u,d);let g=K(r,`polarTransform:source`,u,d);G(r,g,e);let _=c===l1.BILINEAR;r.bindTexture(r.TEXTURE_2D,g.tex),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,_?r.LINEAR:r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,_?r.LINEAR:r.NEAREST),l(r,null,u,d,o.polar,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,g.tex),r.uniform1i(o.polar.uniforms.u_source,0),r.uniform2f(o.polar.uniforms.u_res,u,d),r.uniform1i(o.polar.uniforms.u_mode,+(n===c1.POLAR_TO_RECT)),r.uniform2f(o.polar.uniforms.u_center,f,p),r.uniform1f(o.polar.uniforms.u_angleOffset,h),r.uniform1f(o.polar.uniforms.u_maxRadius,m),r.uniform1i(o.polar.uniforms.u_nearest,+(c===l1.NEAREST))},s);let v=B(a,u,d);if(r.bindTexture(r.TEXTURE_2D,g.tex),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.NEAREST),v)return J(`Polar Transform`,`WebGL2`,`${n} ${c}`),v}}s(`Polar Transform`,!1,`fallback JS`);let g=V(e,!1),_=e.getContext(`2d`),v=g.getContext(`2d`);if(!_||!v)return e;let y=_.getImageData(0,0,u,d).data,b=new Uint8ClampedArray(y.length),x=c===l1.NEAREST?sr:or,S=[0,0,0,255];for(let e=0;e<d;e++)for(let t=0;t<u;t++){let r=0,i=0,a=!0;if(n===c1.RECT_TO_POLAR){let n=t-f,o=e-p,s=Math.sqrt(n*n+o*o);if(s>m)a=!1;else{let e=Math.atan2(o,n)-h;e<0&&(e+=Math.PI*2),r=e/(Math.PI*2)*(u-1),i=s/m*(d-1)}}else{let n=t/Math.max(1,u-1)*Math.PI*2+h,a=e/Math.max(1,d-1)*m;r=f+Math.cos(n)*a,i=p+Math.sin(n)*a}let o=(e*u+t)*4;a?(x(y,u,d,r,i,S),b[o]=S[0],b[o+1]=S[1],b[o+2]=S[2],b[o+3]=S[3]):(b[o]=0,b[o+1]=0,b[o+2]=0,b[o+3]=255)}return v.putImageData(new ImageData(b,u,d),0,0),g},optionTypes:u1,options:d1,defaults:d1}),h1={outlineColor:{type:z,default:[0,0,0],desc:`Border color painted around sharp color changes`},outlineWidth:{type:j,range:[.1,4],step:.1,default:1,desc:`Thickness of the sprite-like outline`},mergeThreshold:{type:j,range:[0,128],step:1,default:24,desc:`Neighbor color difference required before drawing an outline`}},g1={outlineColor:h1.outlineColor.default,outlineWidth:h1.outlineWidth.default,mergeThreshold:h1.mergeThreshold.default},_1=(e,t,n)=>{let r=e[t+3]/255,i=e[n+3]/255,a=(Math.abs(e[t]*r-e[n]*i)+Math.abs(e[t+1]*r-e[n+1]*i)+Math.abs(e[t+2]*r-e[n+2]*i))/3;return Math.max(a,Math.abs(e[t+3]-e[n+3]))},v1=`#version 300 es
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
`,y1=null,b1=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},x1=U({name:`Pixel Outline`,func:(e,t=g1)=>{let n=((e,t)=>Array.isArray(e)&&e.length>=3&&e.slice(0,3).every(e=>Number.isFinite(Number(e)))?e.slice(0,3).map(e=>Math.max(0,Math.min(255,Number(e)))):t)(t.outlineColor,g1.outlineColor),r=b1(t.outlineWidth,g1.outlineWidth,.1,4),a=b1(t.mergeThreshold,g1.mergeThreshold,0,128),o=e.width,c=e.height;if(L()&&t._webglAcceleration!==!1){let t=I();if(t){let{gl:s,canvas:u}=t,d=(e=>y1||={po:i(e,v1,[`u_source`,`u_res`,`u_threshold`,`u_width`,`u_outlineColor`])})(s),f=F(s);q(u,o,c);let p=K(s,`pixelOutline:source`,o,c);G(s,p,e),l(s,null,o,c,d.po,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,p.tex),s.uniform1i(d.po.uniforms.u_source,0),s.uniform2f(d.po.uniforms.u_res,o,c),s.uniform1f(d.po.uniforms.u_threshold,a),s.uniform1f(d.po.uniforms.u_width,r),s.uniform3f(d.po.uniforms.u_outlineColor,n[0]/255,n[1]/255,n[2]/255)},f);let m=B(u,o,c);if(m)return J(`Pixel Outline`,`WebGL2`,`w=${r} thresh=${a}`),m}}s(`Pixel Outline`,!1,`fallback JS`);let u=V(e,!1),d=e.getContext(`2d`),f=u.getContext(`2d`);if(!d||!f)return e;let p=d.getImageData(0,0,o,c).data,m=new Uint8Array(o*c);for(let e=0;e<c;e++)for(let t=0;t<o;t++){let n=R(t,e,o),r=!1;t>0&&_1(p,n,R(t-1,e,o))>a&&(r=!0),!r&&t<o-1&&_1(p,n,R(t+1,e,o))>a&&(r=!0),!r&&e>0&&_1(p,n,R(t,e-1,o))>a&&(r=!0),!r&&e<c-1&&_1(p,n,R(t,e+1,o))>a&&(r=!0),m[e*o+t]=+!!r}let h=new Uint8ClampedArray(p);for(let e=0;e<c;e++)for(let t=0;t<o;t++){let i=1/0;for(let n=-4;n<=4;n++)for(let a=-4;a<=4;a++){let s=Math.hypot(a,n);if(s>=r)continue;let l=t+a,u=e+n;l<0||l>=o||u<0||u>=c||m[u*o+l]&&(i=Math.min(i,s))}let a=Math.max(0,Math.min(1,r-i));if(a<=0)continue;let s=R(t,e,o);h[s]=Math.round(p[s]+(n[0]-p[s])*a),h[s+1]=Math.round(p[s+1]+(n[1]-p[s+1])*a),h[s+2]=Math.round(p[s+2]+(n[2]-p[s+2])*a)}return f.putImageData(new ImageData(h,o,c),0,0),u},optionTypes:h1,options:g1,defaults:g1}),S1=`#version 300 es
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
`,C1=`#version 300 es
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
`,w1=null,T1=(e,t,n,r,a,o,s)=>{let c=I();if(!c)return null;let{gl:u,canvas:d}=c,f=(e=>w1||={die:i(e,S1,[`u_source`,`u_res`,`u_threshold`]),prog:i(e,C1,[`u_source`,`u_die`,`u_res`,`u_roughness`,`u_inkColor`,`u_paperColor`])})(u),p=F(u);q(d,t,n);let m=K(u,`stamp:source`,t,n);G(u,m,e);let h=K(u,`stamp:die`,t,n);return l(u,h,t,n,f.die,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.die.uniforms.u_source,0),u.uniform2f(f.die.uniforms.u_res,t,n),u.uniform1f(f.die.uniforms.u_threshold,r)},p),l(u,null,t,n,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.prog.uniforms.u_source,0),u.activeTexture(u.TEXTURE1),u.bindTexture(u.TEXTURE_2D,h.tex),u.uniform1i(f.prog.uniforms.u_die,1),u.uniform2f(f.prog.uniforms.u_res,t,n),u.uniform1f(f.prog.uniforms.u_roughness,a),u.uniform3f(f.prog.uniforms.u_inkColor,o[0],o[1],o[2]),u.uniform3f(f.prog.uniforms.u_paperColor,s[0],s[1],s[2])},p),B(d,t,n)},E1={threshold:{type:j,range:[0,255],step:1,default:136,desc:`Brightness cutoff between paper and ink`},roughness:{type:j,range:[0,1],step:.05,default:.25,desc:`Ink break-up at shape edges and uneven inking amount`},inkColor:{type:z,default:[24,16,16],desc:`Color of the stamped ink`},paperColor:{type:z,default:[244,233,210],desc:`Paper color behind the stamp`},palette:{type:Y,default:E,desc:`Optional palette applied after the stamp`}},e0={threshold:E1.threshold.default,roughness:E1.roughness.default,inkColor:E1.inkColor.default,paperColor:E1.paperColor.default,palette:{...E1.palette.default,options:{levels:256}}},t0=U({name:`Stamp`,func:(e,t=e0)=>{let n=W(t?.threshold,e0.threshold,0,255,!0),r=W(t?.roughness,e0.roughness,0,1),i=de(t?.inkColor,e0.inkColor),a=de(t?.paperColor,e0.paperColor),o=mt(t?.palette,e0.palette),s=e.width,c=e.height,l=T1(e,s,c,n,r,[i[0],i[1],i[2]],[a[0],a[1],a[2]]);if(!l)return e;let u=Z(o),d=u?l:p(l,s,c,o);return J(`Stamp`,`WebGL2`,`threshold=${n} roughness=${r}${u?``:`+palettePass`}`),d??e},optionTypes:E1,options:e0,defaults:e0,requiresGL:!0}),n0=()=>({heldFrame:null,heldW:0,heldH:0,lastHoldFrames:0,holdCounter:0}),r0=se(n0),i0=n0(),a0={holdFrames:{type:j,range:[2,30],step:1,default:6,desc:`How many frames to hold before capturing a new pose`}},o0={holdFrames:a0.holdFrames.default},s0=U({name:`Stop Motion`,func:(e,t=o0)=>{i0=r0(t);let{holdFrames:n}=t,r=Number(t._frameIndex??0),i=V(e,!1),a=e.getContext(`2d`),o=i.getContext(`2d`);if(!a||!o)return e;let s=e.width,c=e.height,l=()=>new Uint8ClampedArray(a.getImageData(0,0,s,c).data);return!i0.heldFrame||r===0||i0.heldW!==s||i0.heldH!==c||i0.lastHoldFrames!==n?(i0.heldFrame=l(),i0.heldW=s,i0.heldH=c,i0.lastHoldFrames=n,i0.holdCounter=0):i0.holdCounter>=n-1?(i0.heldFrame=l(),i0.holdCounter=0):i0.holdCounter++,o.putImageData(new ImageData(new Uint8ClampedArray(i0.heldFrame),s,c),0,0),i},optionTypes:a0,options:o0,defaults:o0,description:`Hold each captured frame for several beats to create a choppy stop-motion feel`,temporal:!0,noGL:`frame-hold has no per-pixel math; a GL roundtrip would only add upload+readback latency`,noWASM:`no per-pixel math; one-time canvas copy only`}),c0=`${et}${ot}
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
}`,l0=yt({name:`Sumi-e`,description:`Japanese ink painting: a few sure lines, wet washes, and paper left empty`,shader:c0,flow:!0,finish:`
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
}`,optionTypes:{brushSoftness:{type:j,range:[.5,12],step:.5,default:3,label:`Brush size`,desc:`How wide the brush is. A wide one leaves out what is small`},washLevels:{type:j,range:[2,6],step:1,default:4,label:`Strengths of ink`,desc:`How many strengths the ink is thinned to`},washStrength:{type:j,range:[0,1],step:.05,default:.9,label:`Wash`,desc:`How dark the washes get`},washSoftness:{type:j,range:[0,1],step:.05,default:.6,label:`Wetness`,desc:`How far one strength of ink melts into the next`},edgeStrength:{type:j,range:[0,1.5],step:.05,default:1,label:`Lines`,desc:`How dark the lines are`},edgeThreshold:{type:j,range:[0,.8],step:.02,default:.2,label:`Fewer lines`,desc:`Leaves out the weaker lines`},dryness:{type:j,range:[0,1],step:.05,default:.6,label:`Dry brush`,desc:`How much the brush runs dry and shows its hairs`},emptiness:{type:j,range:[0,.8],step:.05,default:.35,label:`Empty paper`,desc:`How much is left out`},grain:{type:j,range:[0,.6],step:.02,default:.2,label:`Paper fibers`,desc:`How much the fibers of the paper show`},inkColor:{type:z,default:[20,19,22],label:`Ink`,desc:`Color of the ink`},paperColor:{type:z,default:[243,237,222],label:`Paper`,desc:`Color of the paper`}}}),u0=U(l0),d0={PAPER:0,CANVAS:1,LINEN:2,CARDBOARD:3,PARCHMENT:4},f0={MULTIPLY:0,OVERLAY:1,SOFT_LIGHT:2},p0=`#version 300 es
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
`,m0=null,h0=(e,t,n,r,a,o,s,c)=>{let u=I();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>m0||={prog:i(e,p0,[`u_source`,`u_res`,`u_type`,`u_blendMode`,`u_scale`,`u_strength`,`u_contrast`])})(d),m=F(d);q(f,t,n);let h=K(d,`paperTexture:source`,t,n);return G(d,h,e),l(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.prog.uniforms.u_source,0),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform1i(p.prog.uniforms.u_type,r),d.uniform1i(p.prog.uniforms.u_blendMode,a),d.uniform1f(p.prog.uniforms.u_scale,o),d.uniform1f(p.prog.uniforms.u_strength,s),d.uniform1f(p.prog.uniforms.u_contrast,c)},m),B(f,t,n)},g0=[`PAPER`,`CANVAS`,`LINEN`,`CARDBOARD`,`PARCHMENT`],_0={PAPER:`Paper`,CANVAS:`Canvas`,LINEN:`Linen`,CARDBOARD:`Cardboard`,PARCHMENT:`Parchment`},v0=[`MULTIPLY`,`OVERLAY`,`SOFT_LIGHT`],y0={MULTIPLY:`Multiply`,OVERLAY:`Overlay`,SOFT_LIGHT:`Soft Light`},b0={type:{type:t,options:g0.map(e=>({name:_0[e],value:e})),default:`PAPER`,desc:`Texture style — paper fibres, woven canvas or linen, kraft cardboard liner, or aged parchment`},blendMode:{type:t,options:v0.map(e=>({name:y0[e],value:e})),default:`OVERLAY`,desc:`How the texture composites over the image`},scale:{type:j,range:[1,40],step:.5,default:12,desc:`Texture density — higher is finer, capped per resolution to prevent moiré`},strength:{type:j,range:[0,1],step:.05,default:.6,desc:`Texture opacity — 0 = invisible, 1 = fully applied`},contrast:{type:j,range:[.5,3],step:.1,default:1.2,desc:`Amplify texture variance — makes fibres/grain more pronounced`},palette:{type:Y,default:E,desc:`Optional palette applied after the material texture`}},x0={type:b0.type.default,blendMode:b0.blendMode.default,scale:b0.scale.default,strength:b0.strength.default,contrast:b0.contrast.default,palette:{...b0.palette.default,options:{levels:256}}},S0=U({name:`Paper Texture`,func:(e,t=x0)=>{let{type:n,blendMode:r,scale:i,strength:a,contrast:o,palette:s}={...x0,...t},c=e.width,l=e.height,u=d0[n]??0,d=f0[r]??1,f=[12,4,3.5,10,12][u]??12,m=hf(i,Math.min(c,l),f)/f,h=h0(e,c,l,u,d,m,a,o);if(!h)return e;let g=Z(s),_=g?h:p(h,c,l,s);return J(`Paper Texture`,`WebGL2`,`${n}/${r} scale=${m.toFixed(2)}${g?``:`+palettePass`}`),_??e},optionTypes:b0,options:x0,defaults:x0,description:`Procedural paper, canvas, linen, cardboard, or parchment texture overlay — gives digital images material substrate`,requiresGL:!0}),C0=41943040,w0={bands:{type:j,range:[2,20],step:1,default:8,desc:`Number of horizontal bands shown with different time offsets`},framesPerBand:{type:j,range:[1,10],step:1,default:3,desc:`How many frames older each band becomes than the one above it`}},T0={bands:w0.bands.default,framesPerBand:w0.framesPerBand.default},E0=`#version 300 es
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
`,ev=null,tv=()=>({arrTex:null,arrSize:``,ringW:0,ringH:0,ringDepth:0,ringHead:0,ringFilled:0}),nv=se(tv,({arrTex:e})=>{e&&I()?.gl.deleteTexture(e)}),rv=tv(),iv=(e,t,n,r)=>{let i=`${t}x${n}x${r}`;if(rv.arrTex&&rv.arrSize===i)return rv.arrTex;rv.arrTex&&e.deleteTexture(rv.arrTex);let a=e.createTexture();return a?(e.bindTexture(e.TEXTURE_2D_ARRAY,a),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage3D(e.TEXTURE_2D_ARRAY,0,e.RGBA8,t,n,r,0,e.RGBA,e.UNSIGNED_BYTE,null),rv.arrTex=a,rv.arrSize=i,a):null},av=U({name:`POV Bands`,func:(e,t=T0)=>{rv=nv(t);let n=Math.max(2,Math.round(Number(t.bands??T0.bands))),r=Math.max(1,Math.round(Number(t.framesPerBand??T0.framesPerBand))),a=Number(t._frameIndex??0),o=e.width,s=e.height,c=Math.max(2,n*r),u=o*s*4,d=Math.max(2,Math.floor(C0/u)),f=Math.min(c,d),p=I();if(!p)return D(o,s);let{gl:m,canvas:h}=p,g=(e=>ev||=i(e,E0,[`u_frames`,`u_filled`,`u_capacity`,`u_head`,`u_bands`,`u_framesPerBand`,`u_resolution`]))(m),_=F(m);q(h,o,s),(rv.ringW!==o||rv.ringH!==s||rv.ringDepth!==f||a===0)&&(rv.ringW=o,rv.ringH=s,rv.ringDepth=f,rv.ringHead=0,rv.ringFilled=0);let v=iv(m,o,s,f);if(!v)return D(o,s);let y=rv.ringHead%f;m.bindTexture(m.TEXTURE_2D_ARRAY,v),m.pixelStorei(m.UNPACK_FLIP_Y_WEBGL,!0),m.texSubImage3D(m.TEXTURE_2D_ARRAY,0,0,0,y,o,s,1,m.RGBA,m.UNSIGNED_BYTE,e),rv.ringHead++,rv.ringFilled=Math.min(rv.ringFilled+1,f),l(m,null,o,s,g,()=>{m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D_ARRAY,v),m.uniform1i(g.uniforms.u_frames,0),m.uniform1i(g.uniforms.u_filled,rv.ringFilled),m.uniform1i(g.uniforms.u_capacity,f),m.uniform1i(g.uniforms.u_head,rv.ringHead),m.uniform1i(g.uniforms.u_bands,n),m.uniform1i(g.uniforms.u_framesPerBand,r),m.uniform2f(g.uniforms.u_resolution,o,s)},_);let b=B(h,o,s);return b?(J(`POV Bands`,`WebGL2`,`bands=${n} fpb=${r}`),b):D(o,s)},optionTypes:w0,options:T0,defaults:T0,description:`Split the frame into horizontal bands that each show a different recent moment in time`,temporal:!0,requiresGL:!0}),ov={plates:{type:j,range:[2,4],step:1,default:3,desc:`Number of spot-color plates to layer`},offset:{type:j,range:[0,24],step:1,default:6,desc:`Maximum misregistration offset between plates in pixels`},angleJitter:{type:j,range:[0,45],step:1,default:12,label:`Offset angle spread`,desc:`Deterministically fan adjacent plate-offset directions by this angle`},paperColor:{type:z,default:[244,237,224],desc:`Base paper stock color under the inks`},inkStrength:{type:j,range:[.1,1],step:.05,default:.75,desc:`Opacity of each spot-color layer`},screenFrequency:{type:j,range:[8,120],step:1,default:32,desc:`Halftone cells across the shorter image axis`},dotGain:{type:j,range:[-.2,.4],step:.01,default:.05,desc:`Pressure-driven expansion or contraction of printed halftone dots`},palette:{type:Y,default:E,desc:`Optional palette applied after the spot-color print`}},sv={plates:ov.plates.default,offset:ov.offset.default,angleJitter:ov.angleJitter.default,paperColor:ov.paperColor.default,inkStrength:ov.inkStrength.default,screenFrequency:ov.screenFrequency.default,dotGain:ov.dotGain.default,palette:{...ov.palette.default,options:{levels:256}}},cv=[r.RISOGRAPH[1].slice(0,3),r.RISOGRAPH[2].slice(0,3),r.RISOGRAPH[4].slice(0,3),r.RISOGRAPH[3].slice(0,3)],lv=`#version 300 es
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
`,uv=null,dv=e=>Math.max(0,Math.min(255,Math.round(e))),fv=(e,t,n,r,i,a)=>{let o=Math.max(0,Math.min(t-1,Math.round(r))),s=Math.max(0,Math.min(n-1,Math.round(i)));return e[R(o,s,t)+a]},pv=U({name:`Screen Print`,func:(e,t=sv)=>{let{plates:n,offset:r,angleJitter:a,paperColor:o,inkStrength:c,screenFrequency:u,dotGain:d,palette:f}={...sv,...t},m=e.width,h=e.height,g=cv.slice(0,n),_=g.map((e,t)=>{let n=Math.PI*2*t/g.length,i=a*Math.PI/180,o=n+(t%2==0?1:-1)*i;return[Math.cos(o)*r*(.5+t*.25),Math.sin(o)*r*(.5+t*.25)]}),y=g.map((e,t)=>22.5+t*60+(t%2==0?a:-a)),b=Math.max(2,Math.min(m,h)/u);if(L()&&t._webglAcceleration!==!1){let t=I();if(t){let{gl:r,canvas:a}=t,s=(e=>uv||={sp:i(e,lv,[`u_source`,`u_res`,`u_plates`,`u_paper`,`u_inkStrength`,`u_plateColor`,`u_plateOffset`,`u_screenAngle`,`u_cellSize`,`u_dotGain`])})(r),u=F(r);q(a,m,h);let v=K(r,`screenPrint:source`,m,h);G(r,v,e);let x=new Float32Array(12),S=new Float32Array(8),C=new Float32Array(4);for(let e=0;e<g.length;e++)x[e*3]=g[e][0]/255,x[e*3+1]=g[e][1]/255,x[e*3+2]=g[e][2]/255,S[e*2]=_[e][0],S[e*2+1]=_[e][1],C[e]=y[e];l(r,null,m,h,s.sp,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,v.tex),r.uniform1i(s.sp.uniforms.u_source,0),r.uniform2f(s.sp.uniforms.u_res,m,h),r.uniform1i(s.sp.uniforms.u_plates,g.length),r.uniform3f(s.sp.uniforms.u_paper,o[0]/255,o[1]/255,o[2]/255),r.uniform1f(s.sp.uniforms.u_inkStrength,c),r.uniform3fv(s.sp.uniforms.u_plateColor,x),r.uniform2fv(s.sp.uniforms.u_plateOffset,S),r.uniform1fv(s.sp.uniforms.u_screenAngle,C),r.uniform1f(s.sp.uniforms.u_cellSize,b),r.uniform1f(s.sp.uniforms.u_dotGain,d)},u);let w=B(a,m,h);if(w){let e=Z(f),t=e?w:p(w,m,h,f);if(t)return J(`Screen Print`,`WebGL2`,`plates=${n}${e?``:`+palettePass`}`),t}}}s(`Screen Print`,!1,`fallback JS`);let S=V(e,!1),C=e.getContext(`2d`),w=S.getContext(`2d`);if(!C||!w)return e;let T=C.getImageData(0,0,m,h).data,E=new Uint8ClampedArray(T.length);for(let e=0;e<E.length;e+=4)E[e]=o[0],E[e+1]=o[1],E[e+2]=o[2],E[e+3]=T[e+3];for(let e=0;e<g.length;e+=1){let t=g[e],[n,r]=_[e];for(let i=0;i<h;i+=1)for(let a=0;a<m;a+=1){let o=fv(T,m,h,a-n,i-r,0),s=fv(T,m,h,a-n,i-r,1),l=fv(T,m,h,a-n,i-r,2),u=e===0?1-o/255:e===1?1-s/255:e===2?1-l/255:1-(o*.2126+s*.7152+l*.0722)/255;if(+!!Ed(Math.max(0,Math.min(1,u*c)),a,i,b,y[e],d)<=.01)continue;let f=R(a,i,m);E[f]=dv(E[f]*(t[0]/255)),E[f+1]=dv(E[f+1]*(t[1]/255)),E[f+2]=dv(E[f+2]*(t[2]/255))}}for(let e=0;e<h;e+=1)for(let t=0;t<m;t+=1){let n=R(t,e,m),r=x(f,v(E[n],E[n+1],E[n+2],T[n+3]),f.options,!1);H(E,n,r[0],r[1],r[2],T[n+3])}return w.putImageData(new ImageData(E,m,h),0,0),S},options:sv,optionTypes:ov,defaults:sv,description:`Rotated clustered-dot spot-color screens with subtractive overprint, dot gain, and deterministic plate misregistration`}),mv=`#version 300 es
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
`,hv=null,gv={ORIGINAL:0,GRAYSCALE:1,TINT:2},_v=(e,t,n,r,a,o,s,c,u)=>{let d=gv[s];if(d===void 0)return null;let f=I();if(!f)return null;let{gl:p,canvas:m}=f,h=(e=>hv||={prog:i(e,mv,[`u_source`,`u_res`,`u_lightX`,`u_lightY`,`u_height`,`u_specular`,`u_baseMode`,`u_tint`,`u_levels`])})(p),g=F(p),_=r*Math.PI/180,v=Math.cos(_),y=-Math.sin(_);q(m,t,n);let b=K(p,`reliefMap:source`,t,n);return G(p,b,e),l(p,null,t,n,h.prog,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,b.tex),p.uniform1i(h.prog.uniforms.u_source,0),p.uniform2f(h.prog.uniforms.u_res,t,n),p.uniform1f(h.prog.uniforms.u_lightX,v),p.uniform1f(h.prog.uniforms.u_lightY,y),p.uniform1f(h.prog.uniforms.u_height,a),p.uniform1f(h.prog.uniforms.u_specular,o),p.uniform1i(h.prog.uniforms.u_baseMode,d),p.uniform3f(h.prog.uniforms.u_tint,c[0],c[1],c[2]),p.uniform1f(h.prog.uniforms.u_levels,u)},g),B(m,t,n)},vv={ORIGINAL:`ORIGINAL`,GRAYSCALE:`GRAYSCALE`,TINT:`TINT`},yv={lightAngle:{type:j,range:[0,360],step:1,default:135,desc:`Direction of the fake surface light`},height:{type:j,range:[.1,8],step:.1,default:2,desc:`How strongly luminance differences act like surface height`},specular:{type:j,range:[0,1],step:.05,default:.25,desc:`Add a glossy highlight on bright-facing slopes`},baseColorMode:{type:t,options:[{name:`Original color`,value:vv.ORIGINAL},{name:`Grayscale relief`,value:vv.GRAYSCALE},{name:`Tinted stone`,value:vv.TINT}],default:vv.ORIGINAL,desc:`How the relit surface color is derived`},tintColor:{type:z,default:[196,186,170],desc:`Stone-like tint used in tinted mode`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},bv={lightAngle:yv.lightAngle.default,height:yv.height.default,specular:yv.specular.default,baseColorMode:yv.baseColorMode.default,tintColor:yv.tintColor.default,palette:{...yv.palette.default,options:{levels:256}}},xv=e=>Math.max(0,Math.min(255,Math.round(e))),Sv=U({name:`Relief Map`,func:(e,t=bv)=>{let{lightAngle:n,height:r,specular:i,baseColorMode:a,tintColor:o,palette:s}=t,c=e.width,l=e.height;if(L()&&t._webglAcceleration!==!1){let t=s.name===`nearest`,u=_v(e,c,l,n,r,i,a,o,t?s.options?.levels??256:256);if(u){let e=t?u:p(u,c,l,s);if(e)return J(`Relief Map`,`WebGL2`,`${a} height=${r} spec=${i}${t?``:`+palettePass`}`),e}}let u=V(e,!1),d=e.getContext(`2d`),f=u.getContext(`2d`);if(!d||!f)return e;let m=d.getImageData(0,0,c,l).data,h=new Uint8ClampedArray(m.length),g=n*Math.PI/180,_=Math.cos(g),y=-Math.sin(g),b=new Float32Array(c*l);for(let e=0;e<l;e+=1)for(let t=0;t<c;t+=1){let n=R(t,e,c);b[e*c+t]=(m[n]*.2126+m[n+1]*.7152+m[n+2]*.0722)/255}for(let e=0;e<l;e+=1)for(let t=0;t<c;t+=1){let n=Math.max(0,t-1),u=Math.min(c-1,t+1),d=Math.max(0,e-1),f=Math.min(l-1,e+1),p=(b[e*c+u]-b[e*c+n])*r,g=(b[f*c+t]-b[d*c+t])*r,S=-p,C=-g,w=Math.sqrt(S*S+C*C+1)||1,T=S/w,E=C/w,D=1/w,O=Math.max(0,T*_+E*y+D*.85),ee=i>0?O**18*i:0,k=R(t,e,c),A=b[e*c+t],j=m[k],M=m[k+1],N=m[k+2];if(a===vv.GRAYSCALE){let e=xv(A*255);j=e,M=e,N=e}else a===vv.TINT&&(j=xv(o[0]*(.45+A*.8)),M=xv(o[1]*(.45+A*.8)),N=xv(o[2]*(.45+A*.8)));let P=.35+O*.9,te=xv(j*P+ee*255),F=xv(M*P+ee*255),ne=xv(N*P+ee*255),I=x(s,v(te,F,ne,m[k+3]),s.options,!1);H(h,k,I[0],I[1],I[2],m[k+3])}return f.putImageData(new ImageData(h,c,l),0,0),u},options:bv,optionTypes:yv,defaults:bv,description:`Treat luminance like a height field and relight it as a faux 3D surface`}),Cv={bandCount:{type:j,range:[3,16],step:1,default:6,desc:`Number of hue families to divide the image into`},hueOffset:{type:j,range:[0,360],step:1,default:0,desc:`Rotate the hue-band mapping around the color wheel`},preserveLuma:{type:X,default:!0,desc:`Keep the original luminance while remapping only the hue family`},saturationBoost:{type:j,range:[0,2],step:.05,default:1,desc:`Boost or reduce the remapped palette color saturation`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},wv={bandCount:Cv.bandCount.default,hueOffset:Cv.hueOffset.default,preserveLuma:Cv.preserveLuma.default,saturationBoost:Cv.saturationBoost.default,palette:{...Cv.palette.default,options:{levels:16}}},Tv=e=>Math.max(0,Math.min(255,Math.round(e))),Ev=(e,t,n)=>e+(t-e)*n,ey=(e,t,n)=>{let r=[];for(let i=0;i<e;i+=1){let a=((i/e*360+t)%360+360)%360,o=x(n,v(Tv((Math.sin(a/180*Math.PI)*.5+.5)*255),Tv((Math.sin((a+120)/180*Math.PI)*.5+.5)*255),Tv((Math.sin((a+240)/180*Math.PI)*.5+.5)*255),255),n.options,!1);r.push([o[0],o[1],o[2]])}return r},ty=`#version 300 es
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
`,ny=null,ry=U({name:`Palette Mapper`,func:(e,t=wv)=>{let{bandCount:n,hueOffset:r,preserveLuma:a,saturationBoost:o,palette:c}=t,u=e.width,d=e.height,f=ey(n,r,c);if(L()&&t._webglAcceleration!==!1){let t=I();if(t){let{gl:s,canvas:m}=t,h=(e=>ny||={mapper:i(e,ty,[`u_source`,`u_res`,`u_bandCount`,`u_hueOffset`,`u_preserveLuma`,`u_saturationBoost`,`u_bands`])})(s),g=F(s);q(m,u,d);let _=K(s,`paletteMapper:source`,u,d);G(s,_,e);let v=new Float32Array(48);for(let e=0;e<16;e++){let t=f[Math.min(e,f.length-1)];v[e*3]=t[0]/255,v[e*3+1]=t[1]/255,v[e*3+2]=t[2]/255}l(s,null,u,d,h.mapper,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,_.tex),s.uniform1i(h.mapper.uniforms.u_source,0),s.uniform2f(h.mapper.uniforms.u_res,u,d),s.uniform1i(h.mapper.uniforms.u_bandCount,n),s.uniform1f(h.mapper.uniforms.u_hueOffset,r),s.uniform1i(h.mapper.uniforms.u_preserveLuma,+!!a),s.uniform1f(h.mapper.uniforms.u_saturationBoost,o),s.uniform3fv(h.mapper.uniforms.u_bands,v)},g);let y=B(m,u,d);if(y){let e=Z(c),t=e?y:p(y,u,d,c);if(t)return J(`Palette Mapper`,`WebGL2`,`bands=${n}${e?``:`+palettePass`}`),t}}}s(`Palette Mapper`,!1,`fallback JS`);let m=V(e,!1),h=e.getContext(`2d`),g=m.getContext(`2d`);if(!h||!g)return e;let _=h.getImageData(0,0,u,d).data,y=new Uint8ClampedArray(_.length);for(let e=0;e<d;e+=1)for(let t=0;t<u;t+=1){let i=R(t,e,u),s=_[i],l=_[i+1],d=_[i+2],p=_[i+3],m=b([s,l,d,p]),h=Number.isFinite(m[0])?m[0]:0,g=m[1],S=(.2126*s+.7152*l+.0722*d)/255,C=((h-r)%360+360)%360,w=f[Math.min(n-1,Math.floor(C/360*n))],T=w[0]*.2126+w[1]*.7152+w[2]*.0722||1,E=w[0],D=w[1],O=w[2];if(a){let e=S*255/T;E*=e,D*=e,O*=e}let ee=g*o,k=(E+D+O)/3;E=Ev(k,E,ee),D=Ev(k,D,ee),O=Ev(k,O,ee);let A=x(c,v(Tv(E),Tv(D),Tv(O),p),c.options,!1);H(y,i,A[0],A[1],A[2],p)}return g.putImageData(new ImageData(y,u,d),0,0),m},options:wv,optionTypes:Cv,defaults:wv,description:`Remap hue families into fixed palette slots while optionally preserving the original lightness`}),iy=`#version 300 es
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
`,ay=null,oy=(e,t,n,r,a,o,s,c)=>{if(r.length===0||r.length>96)return null;let u=I();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>ay||={prog:i(e,iy,[`u_source`,`u_res`,`u_paletteCount`,`u_palette[0]`,`u_driftMap[0]`,`u_lockLuma`,`u_dither`,`u_ditherSeed`])})(d),m=F(d),h=new Float32Array(288);for(let e=0;e<r.length;e++)h[e*3]=r[e][0],h[e*3+1]=r[e][1],h[e*3+2]=r[e][2];let g=new Int32Array(96);for(let e=0;e<a.length;e++)g[e]=a[e]??e;q(f,t,n);let _=K(d,`paletteIndexDrift:source`,t,n);return G(d,_,e),l(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,_.tex),d.uniform1i(p.prog.uniforms.u_source,0),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform1i(p.prog.uniforms.u_paletteCount,r.length);let e=p.prog.uniforms[`u_palette[0]`];e&&d.uniform3fv(e,h);let i=p.prog.uniforms[`u_driftMap[0]`];i&&d.uniform1iv(i,g),d.uniform1i(p.prog.uniforms.u_lockLuma,+!!o),d.uniform1i(p.prog.uniforms.u_dither,+!!s),d.uniform1f(p.prog.uniforms.u_ditherSeed,c)},m),B(f,t,n)},sy={ROTATE:`ROTATE`,SWAP:`SWAP`,BANK_SHIFT:`BANK_SHIFT`},cy=new Map,ly=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},uy=(e,t,n)=>.2126*e+.7152*t+.0722*n,dy=4e4,fy=(e,t,n)=>{let r=new Map,i=Math.max(1,Math.floor(e.length/4/dy))*4;for(let t=0;t<e.length;t+=i){let n=e[t],i=e[t+1],a=e[t+2],o=n>>4<<8|i>>4<<4|a>>4,s=r.get(o);s?(s.count+=1,s.r+=n,s.g+=i,s.b+=a):r.set(o,{count:1,r:n,g:i,b:a})}let a=new Map;for(let{count:e,r:t,g:i,b:o}of r.values()){let r=[Math.round(t/e),Math.round(i/e),Math.round(o/e)];if(n&&typeof n.getColor==`function`){let[e,t,i]=r;r=x(n,v(e,t,i,255),n.options,!1).slice(0,3)}let s=r[0]<<16|r[1]<<8|r[2],c=a.get(s);c?c.weight+=e:a.set(s,{color:r,weight:e})}let o=[...a.values()],s=[];for(;s.length<t&&o.length>0;){let e=0;for(let t=1;t<o.length;t++)o[t].weight>o[e].weight&&(e=t);let[{color:t}]=o.splice(e,1);s.push(t);for(let e of o){let n=e.color[0]-t[0],r=e.color[1]-t[1],i=e.color[2]-t[2];e.weight*=1-Math.exp(-(n*n+r*r+i*i)/2304)}}return s.sort((e,t)=>uy(e[0],e[1],e[2])-uy(t[0],t[1],t[2]))},py=(e,t,n,r)=>{let i=0,a=1/0;for(let o=0;o<r.length;o++){let s=r[o],c=e-s[0],l=t-s[1],u=n-s[2],d=c*c+l*l+u*u;d<a&&(a=d,i=o)}return i},my=(e,t,n,r,i)=>{if(e.length<2||r()>=n&&!i)return;if(t===sy.ROTATE){(r()<.5?-1:1)>0?e.unshift(e.pop()):e.push(e.shift());return}if(t===sy.SWAP){let t=Math.max(1,Math.round(n*e.length*.35));for(let n=0;n<t;n++){let t=Math.floor(r()*e.length),n=Math.floor(r()*e.length),i=e[t];e[t]=e[n],e[n]=i}return}let a=Math.max(1,Math.floor(e.length/4));if(a<=1)return;let o=Array.from({length:a},(e,t)=>t);o.unshift(o.pop());let s=[...e];for(let t=0;t<a;t++){let n=o[t];for(let r=0;r<4;r++){let i=t*4+r,a=n*4+r;i<e.length&&a<s.length&&(e[i]=s[a])}}},hy={paletteSize:{type:j,range:[2,96],step:1,default:24,desc:`Number of indexed colors used before drift remapping`},driftMode:{type:t,default:sy.ROTATE,options:[{name:`Rotate indices`,value:sy.ROTATE,desc:`Shifts every color along by one.`},{name:`Swap indices`,value:sy.SWAP,desc:`Trades random pairs of colors.`},{name:`Bank shift`,value:sy.BANK_SHIFT,desc:`Moves colors in groups of four.`}],desc:`How index table corruption evolves over time`},driftRate:{type:j,range:[0,1],step:.01,default:.2,desc:`Probability/intensity of index table drift per frame`},lockLuma:{type:X,default:!0,desc:`Preserve source luminance while palette indices drift`},ditherBeforeIndex:{type:X,default:!0,desc:`Inject subtle noise before index lookup to mimic unstable quantizers`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:12,desc:`How often to redraw an animated still`},animate:{type:vr,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`}},gy={paletteSize:hy.paletteSize.default,driftMode:hy.driftMode.default,driftRate:hy.driftRate.default,lockLuma:hy.lockLuma.default,ditherBeforeIndex:hy.ditherBeforeIndex.default,palette:{...hy.palette.default,options:{levels:256}},animSpeed:hy.animSpeed.default},_y=U({name:`Palette Index Drift`,func:(e,t=gy)=>{let n=Number(t.paletteSize??gy.paletteSize),r=String(t.driftMode??gy.driftMode),i=Number(t.driftRate??gy.driftRate),a=!!(t.lockLuma??gy.lockLuma),o=!!(t.ditherBeforeIndex??gy.ditherBeforeIndex),s=t.palette??gy.palette,c=Number(t._frameIndex??0),l=e.getContext(`2d`);if(!l)return e;let u=e.width,d=e.height,f=l.getImageData(0,0,u,d).data,p=fy(f,Math.max(2,Math.round(n)),s),m=t._chainIndex??0,h=cy.get(m);h&&h.length===p.length&&c!==0||(h=p.map((e,t)=>t),cy.set(m,h));let g=!t._isAnimating,_=ly(c*4591+71);if(my(h,r,i,_,g&&i>0),L()&&t._webglAcceleration!==!1&&p.length<=96){let t=(c*.61803398875+.13)%(2*Math.PI),n=oy(e,u,d,p,h,a,o,t);if(n)return J(`Palette Index Drift`,`WebGL2`,`mode=${r} N=${p.length}`),n}let v=V(e,!1),y=v.getContext(`2d`);if(!y)return e;let b=new Uint8ClampedArray(f.length);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=R(t,e,u),r=f[n],i=f[n+1],s=f[n+2];if(o){let e=(_()-.5)*14;r=Math.max(0,Math.min(255,r+e)),i=Math.max(0,Math.min(255,i+e)),s=Math.max(0,Math.min(255,s+e))}let c=uy(f[n],f[n+1],f[n+2]),l=py(r,i,s,p),d=p[h[l]??l],m=d[0],g=d[1],v=d[2];if(a){let e=c/Math.max(1,uy(m,g,v));m=Math.max(0,Math.min(255,m*e)),g=Math.max(0,Math.min(255,g*e)),v=Math.max(0,Math.min(255,v*e))}H(b,n,m,g,v,f[n+3])}return y.putImageData(new ImageData(b,u,d),0,0),v},optionTypes:hy,options:gy,defaults:gy,description:`Map into an indexed palette, then drift the lookup table over time so colors break while geometry stays stable`,temporal:!0}),vy={POPULARITY:`POPULARITY`,MERGE:`MERGE`},yy=4,by=Uint32Array.from({length:256},(e,t)=>{let n=0;for(let e=0;e<8;e+=1)n|=(t>>e&1)<<e*3;return n}),xy=e=>({length:0,keys:new Uint32Array(e),childCounts:new Uint8Array(e),counts:new Uint32Array(e),sums:new Float64Array(e*3)}),Sy=(e,t)=>{let n=xy(e.length),r=new Uint32Array(8**t);for(let t=0;t<e.length;t+=1){let i=e.keys[t]>>>3;r[i]===0&&(n.keys[n.length]=i,r[i]=++n.length);let a=r[i]-1;n.childCounts[a]+=1,n.counts[a]+=e.counts[t];for(let r=0;r<3;r+=1)n.sums[a*3+r]+=e.sums[t*3+r]}return n},Cy=(e,t)=>{let n=7,r=Sy(e,n),i=r.length,a=[],o=(e,t,n)=>{let r=e.counts[t],i=e.sums.subarray(t*3,t*3+3);a.push({key:n,pixelCount:r,color:Array.from(i,e=>Math.round(e/r))})};for(;i>t&&n>1;){--n;let e=Sy(r,n),{length:s}=e,c=new Float64Array(s);for(let t=0;t<s;t+=1)c[t]=e.counts[t]*s+t;c.sort();let l=new Set;for(let n of c){if(i<=t)break;let r=n%s;i-=e.childCounts[r]-1,l.add(e.keys[r])}if(l.size<s){for(let t=0;t<s;t+=1){let n=e.keys[t];l.has(n)&&o(e,t,n<<3)}for(let e=0;e<r.length;e+=1){let t=r.keys[e];l.has(t>>>3)||o(r,e,t)}return a.sort((e,t)=>e.key-t.key)}r=e}for(let e=0;e<r.length;e+=1)o(r,e,r.keys[e]);return a.sort((e,t)=>e.key-t.key)},wy=(e,t)=>{let n=t[0],r=1/0;for(let i=0;i<t.length;i+=1){let a=t[i],o=(e[0]-a[0])**2+(e[1]-a[1])**2+(e[2]-a[2])**2;o<r&&(r=o,n=a)}return n},Ty={levels:{type:j,range:[2,64],step:1,default:12,desc:`Maximum number of colors kept after octree reduction`},sampleRate:{type:j,range:[1,16],step:1,default:2,desc:`Use every Nth source pixel while building the octree`},reduceMode:{type:t,options:[{name:`Merge sparse leaves`,value:vy.MERGE,desc:`Blends rare colors together, so the palette covers the whole image.`},{name:`Favor popular leaves`,value:vy.POPULARITY,desc:`Keeps the most common colors and drops rare ones.`}],default:vy.MERGE,desc:`How the octree chooses which branches to collapse when shrinking the palette`}},Ey={levels:Ty.levels.default,sampleRate:Ty.sampleRate.default,reduceMode:Ty.reduceMode.default},e2=U({name:`Octree Quantize`,func:(e,t=Ey)=>{let{levels:n,sampleRate:r,reduceMode:i}=t,a=V(e,!1),o=e.getContext(`2d`),s=a.getContext(`2d`);if(!o||!s)return e;let c=e.width,l=e.height,u=o.getImageData(0,0,c,l).data,d=Math.max(2,Math.round(n)),{colors:f,samples:p}=C(u,c,l,Math.max(1,Math.round(r))),m=xy(f.length);m.length=f.length;for(let e=0;e<p.length;e+=1)m.counts[p[e]]+=1;for(let e=0;e<f.length;e+=1){let[t,n,r]=[f[e]>>>16,f[e]>>>8&255,f[e]&255];m.keys[e]=by[t]<<2|by[n]<<1|by[r],m.sums[e*3]=t*m.counts[e],m.sums[e*3+1]=n*m.counts[e],m.sums[e*3+2]=r*m.counts[e]}let h=i===vy.POPULARITY,g=Cy(m,h?d*yy:d);h&&(g.sort((e,t)=>t.pixelCount-e.pixelCount),g.length=Math.min(g.length,d));let _=g.map(e=>e.color),v=_.length>d?_e(_.map(e=>[e[0],e[1],e[2],255]),d):_,y=v.length>0?v:[[0,0,0]],b=t._webglAcceleration===!1?null:N(e,c,l,y,`RGB`);if(b)return J(`Octree Quantize`,`WebGL2`,`levels=${y.length}`),b;let x=new Uint8ClampedArray(u.length);for(let e=0;e<l;e+=1)for(let t=0;t<c;t+=1){let n=R(t,e,c),r=wy([u[n],u[n+1],u[n+2]],y);H(x,n,r[0],r[1],r[2],u[n+3])}return s.putImageData(new ImageData(x,c,l),0,0),a},optionTypes:Ty,options:Ey,defaults:Ey,description:`Adaptive palette reduction using octree subdivision, with a different bias than median-cut`,noWASM:`Each color goes into the tree only once, and the GPU matches the pixels, so native code has little left to save.`}),t2=`#version 300 es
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
}`,n2={symmetry:{type:t,options:[{name:`Five-fold`,value:5},{name:`Seven-fold`,value:7},{name:`Eight-fold`,value:8},{name:`Ten-fold`,value:10}],default:8,desc:`Forbidden rotational order of the aperiodic interference field`},scale:{type:j,range:[5,100],step:1,default:29,desc:`Wavelength of the interfering plane waves in pixels`},rotation:{type:j,range:[-180,180],step:1,default:0,desc:`Rotation of the wave-vector constellation`},sourceInfluence:{type:j,range:[0,3],step:.02,default:.7,desc:`Source-luminance phase modulation of the aperiodic field`},facets:{type:j,range:[2,12],step:1,default:6,desc:`Number of terraced material levels`},bevel:{type:j,range:[0,5],step:.05,default:1.8,desc:`Directional relief shading across interference facets`},sourceMix:{type:j,range:[0,1],step:.01,default:.34,desc:`Amount of source color embedded in the mosaic material`},low:{type:z,default:[13,19,38],desc:`Color of low interference-energy facets`},mid:{type:z,default:[23,158,158],desc:`Color of middle interference-energy facets`},high:{type:z,default:[244,190,72],desc:`Color of high interference-energy facets and ridges`}},r2={symmetry:n2.symmetry.default,scale:n2.scale.default,rotation:n2.rotation.default,sourceInfluence:n2.sourceInfluence.default,facets:n2.facets.default,bevel:n2.bevel.default,sourceMix:n2.sourceMix.default,low:n2.low.default,mid:n2.mid.default,high:n2.high.default},i2=U({name:`Quasicrystal Mosaic`,func:(e,t=r2)=>{let n=e.width,r=e.height,i=xt({source:e,width:n,height:r,key:`quasicrystalMosaic`,fragmentShader:t2,uniformNames:[`u_order`,`u_scale`,`u_rotation`,`u_sourceInfluence`,`u_facets`,`u_bevel`,`u_sourceMix`,`u_low`,`u_mid`,`u_high`],setUniforms:(e,n)=>{e.uniform1i(n.u_order,Number(t.symmetry)),e.uniform1f(n.u_scale,Number(t.scale)),e.uniform1f(n.u_rotation,Number(t.rotation)*Math.PI/180),e.uniform1f(n.u_sourceInfluence,Number(t.sourceInfluence)),e.uniform1f(n.u_facets,Number(t.facets)),e.uniform1f(n.u_bevel,Number(t.bevel)),e.uniform1f(n.u_sourceMix,Number(t.sourceMix)),e.uniform3f(n.u_low,t.low[0],t.low[1],t.low[2]),e.uniform3f(n.u_mid,t.mid[0],t.mid[1],t.mid[2]),e.uniform3f(n.u_high,t.high[0],t.high[1],t.high[2])}});return i?(J(`Quasicrystal Mosaic`,`WebGL2`,`${t.symmetry}-fold scale=${t.scale}`),i):e},optionTypes:n2,options:r2,defaults:r2,description:`Aperiodic interference facets with forbidden rotational symmetry, source-modulated phase, and relief shading`,requiresGL:!0}),a2=`#version 300 es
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
}`,o2={ringSpacing:{type:j,range:[3,48],step:1,default:18,desc:`Spacing between successive floating-ink rings`},drops:{type:j,range:[1,5],step:1,default:3,desc:`Number of overlapping ink-drop centers`},flowStrength:{type:j,range:[0,80],step:1,default:22,desc:`Advection along the source-luminance contour flow`},combScale:{type:j,range:[8,120],step:1,default:46,desc:`Spacing of the combed wave deformation`},combStrength:{type:j,range:[0,40],step:1,default:10,desc:`Distance the comb pulls the floating ink`},inkDensity:{type:j,range:[0,2],step:.02,default:1.02,desc:`Opacity and overlap of deposited ink rings`},sourceMix:{type:j,range:[0,1],step:.01,default:.27,desc:`Amount of source color glazed through the marbling`},paperGrain:{type:j,range:[0,1],step:.01,default:.38,desc:`Cross-grain variation in the absorbent paper`},motion:{type:j,rate:!0,range:[0,2],step:.02,default:.18,desc:`Slow drift of floating rings before transfer`},inkA:{type:z,default:[16,30,52],desc:`Primary floating ink color`},inkB:{type:z,default:[166,42,54],desc:`Secondary floating ink color`},paper:{type:z,default:[238,226,198],desc:`Absorbent paper color`}},s2={ringSpacing:o2.ringSpacing.default,drops:o2.drops.default,flowStrength:o2.flowStrength.default,combScale:o2.combScale.default,combStrength:o2.combStrength.default,inkDensity:o2.inkDensity.default,sourceMix:o2.sourceMix.default,paperGrain:o2.paperGrain.default,motion:o2.motion.default,inkA:o2.inkA.default,inkB:o2.inkB.default,paper:o2.paper.default},c2=U({name:`Suminagashi Marbling`,func:(e,t=s2)=>{let n=t,r=e.width,i=e.height,a=xt({source:e,width:r,height:i,key:`suminagashiMarbling`,fragmentShader:a2,uniformNames:[`u_ringSpacing`,`u_drops`,`u_flowStrength`,`u_combScale`,`u_combStrength`,`u_inkDensity`,`u_sourceMix`,`u_paperGrain`,`u_time`,`u_inkA`,`u_inkB`,`u_paper`],setUniforms:(e,r)=>{e.uniform1f(r.u_ringSpacing,Number(t.ringSpacing)),e.uniform1f(r.u_drops,Number(t.drops)),e.uniform1f(r.u_flowStrength,Number(t.flowStrength)),e.uniform1f(r.u_combScale,Number(t.combScale)),e.uniform1f(r.u_combStrength,Number(t.combStrength)),e.uniform1f(r.u_inkDensity,Number(t.inkDensity)),e.uniform1f(r.u_sourceMix,Number(t.sourceMix)),e.uniform1f(r.u_paperGrain,Number(t.paperGrain)),e.uniform1f(r.u_time,Number(n._frameIndex??0)*Number(t.motion)*.025),e.uniform3f(r.u_inkA,t.inkA[0],t.inkA[1],t.inkA[2]),e.uniform3f(r.u_inkB,t.inkB[0],t.inkB[1],t.inkB[2]),e.uniform3f(r.u_paper,t.paper[0],t.paper[1],t.paper[2])}});return a?(J(`Suminagashi Marbling`,`WebGL2`,`${t.drops} drops spacing=${t.ringSpacing}`),a):e},optionTypes:o2,options:s2,defaults:s2,description:`Floating ink rings combed through a source-derived contour flow and transferred onto fibrous paper`,temporal:!0,autoAnimate:!0,autoAnimateFps:24,requiresGL:!0}),l2=`#version 300 es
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

${me}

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
`,u2=null,d2={mode:{type:t,options:[{name:`Isolines`,value:`ISOLINES`,desc:`Draws lines at even distances from the shape's edge.`},{name:`Offset bands`,value:`OFFSET`,desc:`Fills stepped tones by distance from the edge.`},{name:`Bevel`,value:`BEVEL`,desc:`Fades smoothly across the edge.`}],default:`ISOLINES`,desc:`SDF rendering style`},threshold:{type:j,range:[0,1],step:.01,default:.5,desc:`Luminance threshold for the binary mask`},spacing:{type:j,range:[2,80],step:1,default:16,desc:`Isoline or band spacing in pixels`},thickness:{type:j,range:[.5,10],step:.5,default:1.5,desc:`Isoline thickness in pixels`},lineColor:{type:z,default:[20,20,20],desc:`Line or shadow color`},fillColor:{type:z,default:[240,235,220],desc:`Fill or highlight color`},palette:{type:Y,default:E,desc:`Optional output palette quantization`}},f2={mode:d2.mode.default,threshold:d2.threshold.default,spacing:d2.spacing.default,thickness:d2.thickness.default,lineColor:d2.lineColor.default,fillColor:d2.fillColor.default,palette:{...d2.palette.default,options:{levels:256}}},p2={ISOLINES:0,OFFSET:1,BEVEL:2},m2=U({name:`SDF Stylize`,func:(e,t=f2)=>{let n=e.width,r=e.height;if(L()&&t._webglAcceleration!==!1){let a=I();if(a){let{gl:o,canvas:s}=a;q(s,n,r);let c=K(o,`sdfStylize:source`,n,r);G(o,c,e);let u=fe({gl:o,sourceTexture:c,width:n,height:r,threshold:t.threshold,key:`sdfStylize`});if(u){let e=(e=>u2||=i(e,l2,[`u_source`,`u_sdf`,`u_res`,`u_mode`,`u_spacing`,`u_thickness`,`u_lineColor`,`u_fillColor`,`u_levels`]))(o),a=F(o);l(o,null,n,r,e,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,c.tex),o.uniform1i(e.uniforms.u_source,0),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,u.tex),o.uniform1i(e.uniforms.u_sdf,1),o.uniform2f(e.uniforms.u_res,n,r),o.uniform1i(e.uniforms.u_mode,p2[t.mode]??0),o.uniform1f(e.uniforms.u_spacing,t.spacing),o.uniform1f(e.uniforms.u_thickness,t.thickness),o.uniform3f(e.uniforms.u_lineColor,t.lineColor[0],t.lineColor[1],t.lineColor[2]),o.uniform3f(e.uniforms.u_fillColor,t.fillColor[0],t.fillColor[1],t.fillColor[2]);let i=t.palette;o.uniform1f(e.uniforms.u_levels,Z(t.palette)?i.options?.levels??256:256)},a);let d=B(s,n,r);if(d){let e=Z(t.palette),i=e?d:p(d,n,r,t.palette);if(i)return J(`SDF Stylize`,`WebGL2`,`${t.mode} spacing=${t.spacing}${e?``:`+palettePass`}`),i}}}}return s(`SDF Stylize`,!1,`needs WebGL2 with float render targets`),V(e,!0)},optionTypes:d2,options:f2,defaults:f2,description:`True signed-distance styling via boundary jump-flood: isolines, offset bands, or bevelled fills`,noWASM:`Jump-flood distance fields use parallel GPU propagation.`}),h2=`#version 300 es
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

${me}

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
`,g2={operation:{type:t,options:[{name:`Union`,value:`UNION`},{name:`Intersection`,value:`INTERSECTION`},{name:`Cut primitive from source`,value:`SUBTRACT_PRIMITIVE`},{name:`Cut source from primitive`,value:`SUBTRACT_SOURCE`},{name:`Smooth union`,value:`SMOOTH_UNION`}],default:`SMOOTH_UNION`,desc:`Constructive field operation between the source silhouette and primitive`},shape:{type:t,options:[{name:`Circle`,value:`CIRCLE`},{name:`Rounded box`,value:`BOX`},{name:`Diamond`,value:`DIAMOND`},{name:`Capsule`,value:`CAPSULE`}],default:`CIRCLE`,desc:`Analytic signed-distance primitive to combine with the source`},threshold:{type:j,range:[0,1],step:.01,default:.5,desc:`Luminance threshold defining the source silhouette`},centerX:{type:j,range:[0,1],step:.01,default:.58,desc:`Primitive horizontal center`},centerY:{type:j,range:[0,1],step:.01,default:.5,desc:`Primitive vertical center`},size:{type:j,range:[.02,.75],step:.01,default:.28,desc:`Primitive radius relative to the shorter image side`},aspect:{type:j,range:[.2,3],step:.05,default:1,desc:`Primitive horizontal stretch or capsule length`},angle:{type:j,range:[-180,180],step:1,default:0,desc:`Primitive rotation in degrees`},rounding:{type:j,range:[0,1],step:.05,default:.35,desc:`Corner radius or capsule thickness`},smoothness:{type:j,range:[0,96],step:1,default:24,desc:`Blend radius for smooth union`},edgeWidth:{type:j,range:[0,24],step:.5,default:2,desc:`Outline width around the composed zero contour`},sourceMix:{type:j,range:[0,1],step:.05,default:.75,desc:`Amount of original image color inside the result`},insideColor:{type:z,default:[224,92,118],desc:`Solid color mixed into the composed interior`},edgeColor:{type:z,default:[255,236,190],desc:`Color of the composed zero contour`},outsideColor:{type:z,default:[12,14,24],desc:`Color outside the composed field`}},_2=Object.fromEntries(Object.entries(g2).map(([e,t])=>[e,t.default])),v2={UNION:0,INTERSECTION:1,SUBTRACT_PRIMITIVE:2,SUBTRACT_SOURCE:3,SMOOTH_UNION:4},y2={CIRCLE:0,BOX:1,DIAMOND:2,CAPSULE:3},b2=U({name:`SDF Boolean Sculpt`,func:(e,t=_2)=>{let n=re({source:e,width:e.width,height:e.height,key:`sdfBooleanSculpt`,threshold:t.threshold,fragmentShader:h2,uniformNames:[`u_operation`,`u_shape`,`u_center`,`u_size`,`u_aspect`,`u_angle`,`u_rounding`,`u_smoothness`,`u_edgeWidth`,`u_sourceMix`,`u_insideColor`,`u_edgeColor`,`u_outsideColor`],setUniforms:(e,n)=>{e.uniform1i(n.u_operation,v2[t.operation]??0),e.uniform1i(n.u_shape,y2[t.shape]??0),e.uniform2f(n.u_center,t.centerX,1-t.centerY),e.uniform1f(n.u_size,t.size),e.uniform1f(n.u_aspect,t.aspect),e.uniform1f(n.u_angle,t.angle*Math.PI/180),e.uniform1f(n.u_rounding,t.rounding),e.uniform1f(n.u_smoothness,t.smoothness),e.uniform1f(n.u_edgeWidth,t.edgeWidth),e.uniform1f(n.u_sourceMix,t.sourceMix),e.uniform3f(n.u_insideColor,t.insideColor[0],t.insideColor[1],t.insideColor[2]),e.uniform3f(n.u_edgeColor,t.edgeColor[0],t.edgeColor[1],t.edgeColor[2]),e.uniform3f(n.u_outsideColor,t.outsideColor[0],t.outsideColor[1],t.outsideColor[2])}});return n?(J(`SDF Boolean Sculpt`,`WebGL2`,`${t.operation}/${t.shape}`),n):e},optionTypes:g2,options:_2,defaults:_2,description:`Sculpt a source silhouette with analytic SDF union, intersection, subtraction, and smooth blending`,requiresGL:!0}),x2=`#version 300 es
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

${me}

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
`,S2={threshold:{type:j,range:[0,1],step:.01,default:.5,desc:`Luminance threshold defining the silhouette`},minRadius:{type:j,range:[0,80],step:1,default:5,desc:`Prune skeleton branches thinner than this local radius`},probeRadius:{type:j,range:[1,8],step:1,default:2,desc:`Neighborhood radius used to find competing boundary sites`},sensitivity:{type:j,range:[.2,1.4],step:.05,default:.68,desc:`Required divergence between nearest-boundary sites`},glow:{type:j,range:[0,4],step:.1,default:1.4,desc:`Light emitted around medial-axis filaments`},sourceMix:{type:j,range:[0,1],step:.05,default:.18,desc:`Amount of original image retained behind the skeleton`},axisColor:{type:z,default:[100,232,255],desc:`Medial-axis filament color`},backgroundColor:{type:z,default:[8,12,22],desc:`Background color behind the field skeleton`}},C2=Object.fromEntries(Object.entries(S2).map(([e,t])=>[e,t.default])),w2=U({name:`SDF Medial Axis`,func:(e,t=C2)=>{let n=re({source:e,width:e.width,height:e.height,key:`sdfMedialAxis`,threshold:t.threshold,fragmentShader:x2,uniformNames:[`u_minRadius`,`u_probeRadius`,`u_sensitivity`,`u_glow`,`u_sourceMix`,`u_axisColor`,`u_backgroundColor`],setUniforms:(e,n)=>{e.uniform1f(n.u_minRadius,t.minRadius),e.uniform1f(n.u_probeRadius,t.probeRadius),e.uniform1f(n.u_sensitivity,t.sensitivity),e.uniform1f(n.u_glow,t.glow),e.uniform1f(n.u_sourceMix,t.sourceMix),e.uniform3f(n.u_axisColor,t.axisColor[0],t.axisColor[1],t.axisColor[2]),e.uniform3f(n.u_backgroundColor,t.backgroundColor[0],t.backgroundColor[1],t.backgroundColor[2])}});return n?(J(`SDF Medial Axis`,`WebGL2`,`radius>=${t.minRadius}`),n):e},optionTypes:S2,options:C2,defaults:C2,description:`Reveal a silhouette's topological skeleton where nearest-boundary regions meet`,requiresGL:!0}),T2=`#version 300 es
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

${me}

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
`,E2={mode:{type:t,options:[{name:`Normal ripples`,value:`NORMAL`},{name:`Contour flow`,value:`TANGENT`},{name:`Vortex weave`,value:`VORTEX`}],default:`TANGENT`,desc:`Vector direction derived from the signed-distance gradient`},threshold:{type:j,range:[0,1],step:.01,default:.5,desc:`Luminance threshold defining the guiding silhouette`},strength:{type:j,range:[-120,120],step:1,default:20,desc:`Signed displacement distance in pixels`},frequency:{type:j,range:[2,120],step:1,default:24,desc:`Spacing of waves across signed-distance levels`},edgeRange:{type:j,range:[2,400],step:2,default:120,desc:`Distance over which the boundary vector field remains influential`},twist:{type:j,range:[.25,6],step:.25,default:2,desc:`Normal-to-tangent weaving frequency in vortex mode`},animateSpeed:{type:j,rate:!0,range:[0,4],step:.05,default:.6,desc:`Speed at which field waves travel`}},e4=Object.fromEntries(Object.entries(E2).map(([e,t])=>[e,t.default])),t4={NORMAL:0,TANGENT:1,VORTEX:2},n4=U({name:`SDF Flow Warp`,func:(e,t=e4)=>{let n=t,r=re({source:e,width:e.width,height:e.height,key:`sdfFlowWarp`,threshold:t.threshold,fragmentShader:T2,uniformNames:[`u_mode`,`u_strength`,`u_frequency`,`u_edgeRange`,`u_twist`,`u_phase`],setUniforms:(e,r)=>{e.activeTexture(e.TEXTURE0),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.uniform1i(r.u_mode,t4[t.mode]??0),e.uniform1f(r.u_strength,t.strength),e.uniform1f(r.u_frequency,t.frequency),e.uniform1f(r.u_edgeRange,t.edgeRange),e.uniform1f(r.u_twist,t.twist),e.uniform1f(r.u_phase,(n._frameIndex??0)*t.animateSpeed*.055)}});return r?(J(`SDF Flow Warp`,`WebGL2`,`${t.mode} strength=${t.strength}`),r):e},optionTypes:E2,options:e4,defaults:e4,description:`Warp the source along normals and tangents of its signed-distance silhouette`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0}),r4=`#version 300 es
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
`,i4=`#version 300 es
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
`,a4=`#version 300 es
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
`,o4={SPOTS:[.035,.065],STRIPES:[.022,.051],CORAL:[.055,.062],MITOSIS:[.028,.062],LABYRINTH:[.039,.058]},s4={B:0,OVERLAY:1,DIVERGE:2},c4={preset:{type:t,options:[{name:`Spots`,value:`SPOTS`},{name:`Stripes`,value:`STRIPES`},{name:`Coral`,value:`CORAL`},{name:`Mitosis`,value:`MITOSIS`},{name:`Labyrinth`,value:`LABYRINTH`}],default:`CORAL`,desc:`F/k parameter preset — each produces a classic Gray-Scott regime`},steps:{type:j,range:[1,40],step:1,default:10,desc:`Reaction-diffusion steps per frame`},mode:{type:t,options:[{name:`B concentration`,value:`B`},{name:`Overlay on source`,value:`OVERLAY`},{name:`A − B diverging`,value:`DIVERGE`}],default:`OVERLAY`,desc:`How to colour the final state`},reseed:{type:j,range:[0,240],step:1,default:0,desc:`Reseed B from source every N frames (0 = never)`},lo:{type:z,default:[10,18,40],desc:`Low-value colour`},hi:{type:z,default:[240,220,120],desc:`High-value colour`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:12,desc:`How often to redraw an animated still`},animate:{type:vr,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},l4={preset:c4.preset.default,steps:c4.steps.default,mode:c4.mode.default,reseed:c4.reseed.default,lo:c4.lo.default,hi:c4.hi.default,animSpeed:c4.animSpeed.default,palette:{...c4.palette.default,options:{levels:256}}},u4=null,d4=ce(),f4=se(()=>({now:null,in:null}),(e,t)=>{lt(`reactionDiffusion:A:${t}`),lt(`reactionDiffusion:B:${t}`)}),p4=U({name:`Reaction-Diffusion`,func:(e,t=l4)=>{let{preset:n,steps:r,mode:a,reseed:o,lo:c,hi:u,palette:d}=t,f=e.width,m=e.height;if(L()&&tt()&&t._webglAcceleration!==!1){let h=I();if(h){let{gl:g,canvas:_}=h,v=(e=>u4||={seed:i(e,r4,[`u_source`,`u_res`]),step:i(e,i4,[`u_state`,`u_res`,`u_Da`,`u_Db`,`u_F`,`u_k`]),render:i(e,a4,[`u_state`,`u_source`,`u_res`,`u_mode`,`u_lo`,`u_hi`,`u_levels`])})(g),y=F(g);q(_,f,m);let b=K(g,`reactionDiffusion:source`,f,m);G(g,b,e);let x=ur(t),S=ue(g,`reactionDiffusion:A:${x}`,f,m,`rg32f`),C=ue(g,`reactionDiffusion:B:${x}`,f,m,`rg32f`);if(!S||!C)return s(`Reaction-Diffusion`,!1,`needs WebGL2 + EXT_color_buffer_float`),V(e,!0);let w=()=>e.getContext(`2d`)?.getImageData(0,0,f,m).data??null,T=f4(t),E=T.in===S?T.now:null;T.in=S,d4(t,f,m,w)||!E||o>0&&E.framesSinceSeed>=o?(l(g,S,f,m,v.seed,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,b.tex),g.uniform1i(v.seed.uniforms.u_source,0),g.uniform2f(v.seed.uniforms.u_res,f,m)},y),E={framesSinceSeed:0,newest:`A`},T.now=E):E.framesSinceSeed++;let[D,O]=o4[n]||o4.CORAL,ee=E.newest===`A`?S:C,k=E.newest===`A`?C:S,A=Math.max(1,Math.min(40,Math.round(r)));for(let e=0;e<A;e++)l(g,k,f,m,v.step,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,ee.tex),g.uniform1i(v.step.uniforms.u_state,0),g.uniform2f(v.step.uniforms.u_res,f,m),g.uniform1f(v.step.uniforms.u_Da,.2),g.uniform1f(v.step.uniforms.u_Db,.1),g.uniform1f(v.step.uniforms.u_F,D),g.uniform1f(v.step.uniforms.u_k,O)},y),[ee,k]=[k,ee];E.newest=ee===S?`A`:`B`,l(g,null,f,m,v.render,()=>{g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,ee.tex),g.uniform1i(v.render.uniforms.u_state,0),g.activeTexture(g.TEXTURE1),g.bindTexture(g.TEXTURE_2D,b.tex),g.uniform1i(v.render.uniforms.u_source,1),g.uniform2f(v.render.uniforms.u_res,f,m),g.uniform1i(v.render.uniforms.u_mode,s4[a]??0),g.uniform3f(v.render.uniforms.u_lo,c[0],c[1],c[2]),g.uniform3f(v.render.uniforms.u_hi,u[0],u[1],u[2]);let e=Z(d),t=d.options;g.uniform1f(v.render.uniforms.u_levels,e?t?.levels??256:256)},y);let j=B(_,f,m);if(j){let e=Z(d),t=e?j:p(j,f,m,d);if(t)return J(`Reaction-Diffusion`,`WebGL2`,`${n} steps=${A}${e?``:`+palettePass`}`),t}}}return s(`Reaction-Diffusion`,!1,`needs WebGL2 + EXT_color_buffer_float`),V(e,!0)},optionTypes:c4,options:l4,defaults:l4,description:`Gray-Scott reaction-diffusion seeded from image luminance — spots, stripes, coral, mitosis, labyrinth Turing patterns grow out of the picture over time`,noWASM:`Iterative on GPU only — CPU would be seconds per frame at 1280×720.`,temporal:!0}),m4=`#version 300 es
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
`,h4=`#version 300 es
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
`,g4=`#version 300 es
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
`,_4=`#version 300 es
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
`,v4=`#version 300 es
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
`,y4=`#version 300 es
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
`,b4={OVERLAY:`OVERLAY`,FIELD:`FIELD`,SMOKE:`SMOKE`},x4={OVERLAY:0,FIELD:1,SMOKE:2},S4={mode:{type:t,options:[{name:`Smoke over source`,value:b4.OVERLAY},{name:`Velocity field`,value:b4.FIELD},{name:`Smoke only`,value:b4.SMOKE}],default:b4.OVERLAY,desc:`What to render`},steps:{type:j,range:[1,20],step:1,default:3,desc:`Advection steps per frame — more = faster flow`},dt:{type:j,range:[.1,8],step:.1,default:2,desc:`Time step — larger = more violent motion`},viscosity:{type:j,range:[0,.2],step:.005,default:.02,desc:`Damping applied to velocity per step`},forcing:{type:j,range:[0,40],step:.5,default:8,desc:`How strongly the image gradient re-injects flow each step`},pressureIterations:{type:j,range:[0,40],step:1,default:20,desc:`Pressure-solve iterations — more enforces incompressibility (rolling vortices); 0 disables projection`},amount:{type:j,range:[0,1],step:.01,default:.7,desc:`Blend smoke over source (overlay mode)`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:15,desc:`How often to redraw an animated still`},animate:{type:vr,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:Y,default:E,desc:`Optional output palette and quantization`}},C4={mode:S4.mode.default,steps:S4.steps.default,dt:S4.dt.default,viscosity:S4.viscosity.default,forcing:S4.forcing.default,pressureIterations:S4.pressureIterations.default,amount:S4.amount.default,animSpeed:S4.animSpeed.default,palette:{...S4.palette.default,options:{levels:256}}},w4=null,T4=ce(),E4=se(()=>({now:null,in:null}),(e,t)=>{for(let e of[`densA`,`densB`,`velA`,`velB`])lt(`stableFluids:${e}:${t}`)}),e3=U({name:`Stable Fluids`,func:(e,t=C4)=>{let n=pt(t.mode,[b4.OVERLAY,b4.FIELD,b4.SMOKE],C4.mode),r=W(t.steps,C4.steps,1,20,!0),a=W(t.dt,C4.dt,.1,8),o=W(t.viscosity,C4.viscosity,0,.2),c=W(t.forcing,C4.forcing,0,40),u=W(t.pressureIterations,C4.pressureIterations,0,40,!0),d=W(t.amount,C4.amount,0,1),f=mt(t.palette,C4.palette),m=e.width,h=e.height;if(L()&&tt()&&t._webglAcceleration!==!1){let g=I();if(g){let{gl:_,canvas:v}=g,y=(e=>w4||={seed:i(e,m4,[`u_source`,`u_res`,`u_target`]),step:i(e,h4,[`u_field`,`u_vel`,`u_source`,`u_res`,`u_dt`,`u_viscosity`,`u_forcing`,`u_target`]),render:i(e,y4,[`u_density`,`u_vel`,`u_source`,`u_res`,`u_mode`,`u_amount`,`u_levels`]),div:i(e,g4,[`u_vel`,`u_res`]),jacobi:i(e,_4,[`u_pressure`,`u_div`,`u_res`]),grad:i(e,v4,[`u_vel`,`u_pressure`,`u_res`])})(_),b=F(_);q(v,m,h);let x=K(_,`stableFluids:source`,m,h);G(_,x,e);let S=ur(t),C=ue(_,`stableFluids:densA:${S}`,m,h,`rgba16f`),w=ue(_,`stableFluids:densB:${S}`,m,h,`rgba16f`),T=ue(_,`stableFluids:velA:${S}`,m,h,`rgba16f`),E=ue(_,`stableFluids:velB:${S}`,m,h,`rgba16f`),D=ue(_,`stableFluids:div`,m,h,`rg32f`),O=ue(_,`stableFluids:pressA`,m,h,`rg32f`),ee=ue(_,`stableFluids:pressB`,m,h,`rg32f`);if(!C||!w||!T||!E||!D||!O||!ee)return s(`Stable Fluids`,!1,`needs WebGL2 + EXT_color_buffer_float`),V(e,!0);let k=E4(t),A=k.in===C?k.now:null;k.in=C,(T4(t,m,h,()=>e.getContext(`2d`)?.getImageData(0,0,m,h).data??null)||!A)&&(A={dens:`A`,vel:`A`},l(_,C,m,h,y.seed,()=>{_.activeTexture(_.TEXTURE0),_.bindTexture(_.TEXTURE_2D,x.tex),_.uniform1i(y.seed.uniforms.u_source,0),_.uniform2f(y.seed.uniforms.u_res,m,h),_.uniform1i(y.seed.uniforms.u_target,0)},b),l(_,T,m,h,y.seed,()=>{_.activeTexture(_.TEXTURE0),_.bindTexture(_.TEXTURE_2D,x.tex),_.uniform1i(y.seed.uniforms.u_source,0),_.uniform2f(y.seed.uniforms.u_res,m,h),_.uniform1i(y.seed.uniforms.u_target,1)},b));let j=Math.max(1,Math.min(20,Math.round(r))),M=A.dens===`A`?C:w,N=A.dens===`A`?w:C,P=A.vel===`A`?T:E,te=A.vel===`A`?E:T;for(let e=0;e<j;e++){if(l(_,te,m,h,y.step,()=>{_.activeTexture(_.TEXTURE0),_.bindTexture(_.TEXTURE_2D,P.tex),_.uniform1i(y.step.uniforms.u_field,0),_.activeTexture(_.TEXTURE1),_.bindTexture(_.TEXTURE_2D,P.tex),_.uniform1i(y.step.uniforms.u_vel,1),_.activeTexture(_.TEXTURE2),_.bindTexture(_.TEXTURE_2D,x.tex),_.uniform1i(y.step.uniforms.u_source,2),_.uniform2f(y.step.uniforms.u_res,m,h),_.uniform1f(y.step.uniforms.u_dt,a),_.uniform1f(y.step.uniforms.u_viscosity,o),_.uniform1f(y.step.uniforms.u_forcing,c),_.uniform1i(y.step.uniforms.u_target,1)},b),[P,te]=[te,P],u>0){l(_,D,m,h,y.div,()=>{_.activeTexture(_.TEXTURE0),_.bindTexture(_.TEXTURE_2D,P.tex),_.uniform1i(y.div.uniforms.u_vel,0),_.uniform2f(y.div.uniforms.u_res,m,h)},b),_.bindFramebuffer(_.FRAMEBUFFER,O.fbo),_.viewport(0,0,m,h),_.clearColor(0,0,0,0),_.clear(_.COLOR_BUFFER_BIT);let e=O,t=ee;for(let n=0;n<u;n++){let n=e;l(_,t,m,h,y.jacobi,()=>{_.activeTexture(_.TEXTURE0),_.bindTexture(_.TEXTURE_2D,n.tex),_.uniform1i(y.jacobi.uniforms.u_pressure,0),_.activeTexture(_.TEXTURE1),_.bindTexture(_.TEXTURE_2D,D.tex),_.uniform1i(y.jacobi.uniforms.u_div,1),_.uniform2f(y.jacobi.uniforms.u_res,m,h)},b),[e,t]=[t,e]}let n=e;l(_,te,m,h,y.grad,()=>{_.activeTexture(_.TEXTURE0),_.bindTexture(_.TEXTURE_2D,P.tex),_.uniform1i(y.grad.uniforms.u_vel,0),_.activeTexture(_.TEXTURE1),_.bindTexture(_.TEXTURE_2D,n.tex),_.uniform1i(y.grad.uniforms.u_pressure,1),_.uniform2f(y.grad.uniforms.u_res,m,h)},b),[P,te]=[te,P]}l(_,N,m,h,y.step,()=>{_.activeTexture(_.TEXTURE0),_.bindTexture(_.TEXTURE_2D,M.tex),_.uniform1i(y.step.uniforms.u_field,0),_.activeTexture(_.TEXTURE1),_.bindTexture(_.TEXTURE_2D,P.tex),_.uniform1i(y.step.uniforms.u_vel,1),_.activeTexture(_.TEXTURE2),_.bindTexture(_.TEXTURE_2D,x.tex),_.uniform1i(y.step.uniforms.u_source,2),_.uniform2f(y.step.uniforms.u_res,m,h),_.uniform1f(y.step.uniforms.u_dt,a),_.uniform1f(y.step.uniforms.u_viscosity,o),_.uniform1f(y.step.uniforms.u_forcing,c),_.uniform1i(y.step.uniforms.u_target,0)},b),[M,N]=[N,M]}k.now={dens:M===C?`A`:`B`,vel:P===T?`A`:`B`},l(_,null,m,h,y.render,()=>{_.activeTexture(_.TEXTURE0),_.bindTexture(_.TEXTURE_2D,M.tex),_.uniform1i(y.render.uniforms.u_density,0),_.activeTexture(_.TEXTURE1),_.bindTexture(_.TEXTURE_2D,P.tex),_.uniform1i(y.render.uniforms.u_vel,1),_.activeTexture(_.TEXTURE2),_.bindTexture(_.TEXTURE_2D,x.tex),_.uniform1i(y.render.uniforms.u_source,2),_.uniform2f(y.render.uniforms.u_res,m,h),_.uniform1i(y.render.uniforms.u_mode,x4[n]??0),_.uniform1f(y.render.uniforms.u_amount,d);let e=Z(f),t=f.options;_.uniform1f(y.render.uniforms.u_levels,e?t?.levels??256:256)},b);let ne=B(v,m,h);if(ne){let e=Z(f),t=e?ne:p(ne,m,h,f);if(t)return J(`Stable Fluids`,`WebGL2`,`${n} steps=${j} dt=${a}${e?``:`+palettePass`}`),t}}}return s(`Stable Fluids`,!1,`needs WebGL2 + EXT_color_buffer_float`),V(e,!0)},optionTypes:S4,options:C4,defaults:C4,description:`Stam-style semi-Lagrangian fluid advection — smoke flows along the image's edges, picking up gradients as forcing terms each frame`,noWASM:`Semi-Lagrangian advection is textures all the way down.`,temporal:!0}),t3={ROWS:`ROWS`,COLUMNS:`COLUMNS`},n3={FORWARD:`FORWARD`,REVERSE:`REVERSE`},r3={axis:{type:t,options:[{name:`Row readout`,value:t3.ROWS},{name:`Column readout`,value:t3.COLUMNS}],default:t3.ROWS,desc:`Sensor scan axis — rows produce classic CMOS bending; columns create a sideways scan`},direction:{type:t,options:[{name:`Forward`,value:n3.FORWARD},{name:`Reverse`,value:n3.REVERSE}],default:n3.FORWARD,desc:`Which edge of the sensor is captured first`},readout:{type:j,range:[0,1],step:.01,default:.85,desc:`Fraction of a frame spanned by the sensor readout`},skew:{type:j,range:[-64,64],step:1,default:18,desc:`Position shear accumulated across the readout, in pixels`},wobble:{type:j,range:[0,24],step:.5,default:3,desc:`Sinusoidal readout-clock instability in pixels`},exposureBlend:{type:j,range:[0,1],step:.01,default:.2,desc:`Blend neighboring capture times for a softer electronic shutter`},animSpeed:{type:j,rate:!0,range:[1,30],step:1,default:15,desc:`Preview frame rate`},animate:{type:vr,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},desc:`Keeps running the filter, so that it moves on a still image too`}},i3={axis:r3.axis.default,direction:r3.direction.default,readout:r3.readout.default,skew:r3.skew.default,wobble:r3.wobble.default,exposureBlend:r3.exposureBlend.default,animSpeed:r3.animSpeed.default},a3=`#version 300 es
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
`,o3=null,s3=U({history:{prevInput:!0},name:`Rolling Shutter`,func:(e,t=i3)=>{let n=e.width,r=e.height,a=t._prevInput??null,o=I();if(!o)return D(n,r);let{gl:s,canvas:c}=o,u=(e=>o3||=i(e,a3,[`u_source`,`u_previous`,`u_res`,`u_havePrevious`,`u_readout`,`u_skew`,`u_wobble`,`u_exposureBlend`,`u_frame`,`u_axis`,`u_reverse`]))(s),d=F(s);q(c,n,r);let f=K(s,`rollingShutter:source`,n,r);G(s,f,e);let p=K(s,`rollingShutter:previous`,n,r),m=!!a&&a.length===n*r*4;m&&(s.bindTexture(s.TEXTURE_2D,p.tex),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!0),s.texSubImage2D(s.TEXTURE_2D,0,0,0,n,r,s.RGBA,s.UNSIGNED_BYTE,a)),l(s,null,n,r,u,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,f.tex),s.uniform1i(u.uniforms.u_source,0),s.activeTexture(s.TEXTURE1),s.bindTexture(s.TEXTURE_2D,m?p.tex:f.tex),s.uniform1i(u.uniforms.u_previous,1),s.uniform2f(u.uniforms.u_res,n,r),s.uniform1f(u.uniforms.u_havePrevious,+!!m),s.uniform1f(u.uniforms.u_readout,Number(t.readout??i3.readout)),s.uniform1f(u.uniforms.u_skew,Number(t.skew??i3.skew)),s.uniform1f(u.uniforms.u_wobble,Number(t.wobble??i3.wobble)),s.uniform1f(u.uniforms.u_exposureBlend,Number(t.exposureBlend??i3.exposureBlend)),s.uniform1f(u.uniforms.u_frame,Number(t._frameIndex??0)),s.uniform1i(u.uniforms.u_axis,+(t.axis===t3.COLUMNS)),s.uniform1i(u.uniforms.u_reverse,+(t.direction===n3.REVERSE))},d);let h=B(c,n,r);return h?(J(`Rolling Shutter`,`WebGL2`,`${t.axis??i3.axis} skew=${t.skew??i3.skew}`),h):D(n,r)},optionTypes:r3,options:i3,defaults:i3,description:`CMOS rolling-shutter readout that bends motion progressively across sensor rows or columns`,temporal:!0,autoAnimate:!0,autoAnimateFps:15,requiresGL:!0}),c3=`#version 300 es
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
}`,l3={mode:{type:t,options:[{name:`Knife edge`,value:`KNIFE`},{name:`Color schlieren`,value:`COLOR`},{name:`Shadowgraph`,value:`SHADOWGRAPH`}],default:`KNIFE`,desc:`Optical readout used to convert refractive deflection into visible contrast`},knifeAngle:{type:j,range:[-180,180],step:1,default:0,desc:`Direction normal to the knife edge, in degrees`},radius:{type:j,range:[1,12],step:1,default:3,desc:`Separation used to measure the source-luminance gradient`},sensitivity:{type:j,range:[0,24],step:.25,default:7.5,desc:`Brightness response to refractive deflection`},cutoff:{type:j,range:[0,1],step:.01,default:.42,desc:`Fraction of the focused source intercepted by the knife edge`},sourceMix:{type:j,range:[0,1],step:.01,default:.12,desc:`Amount of original image retained beneath the optical readout`},positive:{type:z,default:[255,104,36],desc:`Color assigned to positive ray deflection`},negative:{type:z,default:[34,156,255],desc:`Color assigned to negative ray deflection`},background:{type:z,default:[18,20,24],desc:`Un-deflected field color`}},u3=Object.fromEntries(Object.entries(l3).map(([e,t])=>[e,t.default])),d3={KNIFE:0,COLOR:1,SHADOWGRAPH:2},f3=U({name:`Schlieren Optics`,func:(e,t=u3)=>{let n=e.width,r=e.height,i=xt({source:e,width:n,height:r,key:`schlierenOptics`,fragmentShader:c3,uniformNames:[`u_mode`,`u_angle`,`u_radius`,`u_sensitivity`,`u_cutoff`,`u_sourceMix`,`u_positive`,`u_negative`,`u_background`],setUniforms:(e,n)=>{e.uniform1i(n.u_mode,d3[String(t.mode)]??0),e.uniform1f(n.u_angle,Number(t.knifeAngle)*Math.PI/180),e.uniform1f(n.u_radius,Number(t.radius)),e.uniform1f(n.u_sensitivity,Number(t.sensitivity)),e.uniform1f(n.u_cutoff,Number(t.cutoff)),e.uniform1f(n.u_sourceMix,Number(t.sourceMix)),e.uniform3f(n.u_positive,t.positive[0],t.positive[1],t.positive[2]),e.uniform3f(n.u_negative,t.negative[0],t.negative[1],t.negative[2]),e.uniform3f(n.u_background,t.background[0],t.background[1],t.background[2])}});return i?(J(`Schlieren Optics`,`WebGL2`,`${t.mode} angle=${t.knifeAngle}`),i):e},optionTypes:l3,options:u3,defaults:u3,description:`Directional knife-edge and color schlieren views of source-derived refractive gradients`,requiresGL:!0}),p3={relief:{type:j,range:[1,80],step:.5,default:24,desc:`How strongly source luminance is read as surface height`},baseYield:{type:j,range:[.1,3],step:.05,default:1,desc:`Secondary-electron yield at normal incidence (δ₀)`},yieldCeiling:{type:j,range:[1,16],step:.5,default:4,desc:`Where the detector saturates, limiting the sec θ edge bloom`},detectorAzimuth:{type:j,range:[0,360],step:1,default:135,desc:`Where the Everhart-Thornley detector sits around the stage`},detectorElevation:{type:j,range:[5,85],step:1,default:30,desc:`Height of the detector above the specimen plane`},detectorMix:{type:j,range:[0,1],step:.01,default:.45,desc:`Directional detector shading versus pure yield contrast`},gain:{type:j,range:[0,3],step:.05,default:1,desc:`Video amplifier gain, applied last to everything the detector collected`},scanJitter:{type:j,range:[0,1],step:.01,default:.25,desc:`Line-to-line gain drift across the raster`},shotNoise:{type:j,range:[0,1],step:.01,default:.15,desc:`Shot noise from a finite count of collected electrons`},charging:{type:j,range:[0,1],step:.01,default:.3,desc:`Charge build-up streaking off the steepest slopes`},tint:{type:z,default:[255,255,255],desc:`Display stain on the monochrome electron signal; hue only, exposure stays with gain`}},m3={relief:p3.relief.default,baseYield:p3.baseYield.default,yieldCeiling:p3.yieldCeiling.default,detectorAzimuth:p3.detectorAzimuth.default,detectorElevation:p3.detectorElevation.default,detectorMix:p3.detectorMix.default,gain:p3.gain.default,scanJitter:p3.scanJitter.default,shotNoise:p3.shotNoise.default,charging:p3.charging.default,tint:p3.tint.default},h3=`#version 300 es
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

${Se}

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
`,g3=[`u_source`,`u_res`,`u_relief`,`u_delta0`,`u_ceiling`,`u_detAz`,`u_detEl`,`u_detMix`,`u_gain`,`u_jitter`,`u_shot`,`u_charging`,`u_tint`,`u_seed`],_3=null,v3=U({name:`Scanning Electron Micrograph`,func:(e,t=m3)=>{let n={...m3,...t},r=W(n.relief,m3.relief,1,80),a=W(n.baseYield,m3.baseYield,.1,3),o=W(n.yieldCeiling,m3.yieldCeiling,1,16),s=W(n.detectorAzimuth,m3.detectorAzimuth,0,360),c=W(n.detectorElevation,m3.detectorElevation,5,85),u=W(n.detectorMix,m3.detectorMix,0,1),d=W(n.gain,m3.gain,0,3),f=W(n.scanJitter,m3.scanJitter,0,1),p=W(n.shotNoise,m3.shotNoise,0,1),m=W(n.charging,m3.charging,0,1),h=de(n.tint,m3.tint),g=W(n._frameIndex,0,0,1e9,!0),_=e.width,v=e.height;if(!L())return D(_,v);let y=I();if(!y)return D(_,v);let{gl:b,canvas:x}=y,S=(e=>_3||=i(e,h3,g3))(b),C=F(b);q(x,_,v);let w=K(b,`scanningElectronMicrograph:source`,_,v);G(b,w,e),l(b,null,_,v,S,()=>{b.activeTexture(b.TEXTURE0),b.bindTexture(b.TEXTURE_2D,w.tex),b.uniform1i(S.uniforms.u_source,0),b.uniform2f(S.uniforms.u_res,_,v),b.uniform1f(S.uniforms.u_relief,r),b.uniform1f(S.uniforms.u_delta0,a),b.uniform1f(S.uniforms.u_ceiling,o),b.uniform1f(S.uniforms.u_detAz,s*Math.PI/180),b.uniform1f(S.uniforms.u_detEl,c*Math.PI/180),b.uniform1f(S.uniforms.u_detMix,u),b.uniform1f(S.uniforms.u_gain,d),b.uniform1f(S.uniforms.u_jitter,f),b.uniform1f(S.uniforms.u_shot,p),b.uniform1f(S.uniforms.u_charging,m),b.uniform3f(S.uniforms.u_tint,h[0]/255,h[1]/255,h[2]/255),b.uniform1f(S.uniforms.u_seed,(g*7919+104729)%1e6*.001)},C);let T=B(x,_,v);return T?(J(`Scanning Electron Micrograph`,`WebGL2`,`relief=${r} delta0=${a} detector=${s}deg`),T):D(_,v)},optionTypes:p3,options:m3,defaults:m3,description:`Reads image luminance as invented topography — there is no real specimen — then runs SEM contrast over it: secant-law secondary-electron yield (δ₀ sec θ) for bright rims, off-axis Everhart-Thornley shading, scan-line drift, shot noise, and charging streaks, in monochrome`,requiresGL:!0}),y3=Math.PI*2,b3=Math.PI/180,x3=(e,t=0)=>Number.isFinite(e)?e:t,S3=e=>{let t=x3(e,0),n=t-y3*Math.floor(t/y3);return n>=y3&&(n-=y3),n<0?0:n},C3=[`NONE`,`SEA`,`RAIN`,`BOTH`],w3={NONE:0,SEA:1,RAIN:2,BOTH:3},T3=`#version 300 es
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

${Se}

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
`,E3={gain:{type:j,range:[0,6],step:.05,default:1.6,desc:`Receiver gain applied to the range-corrected echo`},stc:{type:j,range:[0,1],step:.01,default:.55,desc:`Sensitivity time control: fraction of the 1/r⁴ range falloff ramped back out`},sweepSpeed:{type:j,rate:!0,range:[0,45],step:.5,default:6,desc:`Antenna rotation rate, in degrees of bearing per frame`},persistence:{type:j,range:[2,360],step:1,default:130,desc:`Phosphor persistence τ: sweep angle over which a painted echo falls to 1/e`},beamWidth:{type:j,range:[.2,30],step:.1,default:2.5,desc:`Angular width of the illuminated sweep trace`},clutterMode:{type:t,options:[{name:`None`,value:`NONE`},{name:`Sea (surface, spiky)`,value:`SEA`},{name:`Rain (volume, diffuse)`,value:`RAIN`},{name:`Sea and rain`,value:`BOTH`}],default:`SEA`,desc:`Kind of unwanted backscatter filling the short-range cells`},clutter:{type:j,range:[0,2],step:.01,default:.35,desc:`Amplitude of the clutter returns near the scope centre`},clutterRange:{type:j,range:[.02,1],step:.01,default:.26,desc:`Range over which clutter decays away from the centre`},clutterBoil:{type:X,default:!0,desc:`Reseed the clutter speckle each frame so it boils between sweeps`},rings:{type:j,range:[0,12],step:1,default:5,desc:`Number of range rings drawn on the scope face`},spokes:{type:j,range:[0,36],step:1,default:12,desc:`Number of radial bearing-graticule spokes`},graticule:{type:j,range:[0,1],step:.01,default:.22,desc:`Brightness of the range rings and bearing graticule`},scopeScale:{type:j,range:[.2,1.4],step:.01,default:.98,desc:`Display radius as a fraction of the shorter image side`},phosphor:{type:z,default:[86,255,138],desc:`Phosphor emission colour of the scope`},background:{type:z,default:[4,14,8],desc:`Unlit scope face colour, inside and outside the display circle`}},e6={gain:E3.gain.default,stc:E3.stc.default,sweepSpeed:E3.sweepSpeed.default,persistence:E3.persistence.default,beamWidth:E3.beamWidth.default,clutterMode:E3.clutterMode.default,clutter:E3.clutter.default,clutterRange:E3.clutterRange.default,clutterBoil:E3.clutterBoil.default,rings:E3.rings.default,spokes:E3.spokes.default,graticule:E3.graticule.default,scopeScale:E3.scopeScale.default,phosphor:E3.phosphor.default,background:E3.background.default},t6=null,n6=U({name:`Radar PPI`,func:(e,t=e6)=>{let n=e.width,r=e.height;if(!L())return D(n,r);let a=W(t.gain,e6.gain,0,6),o=W(t.stc,e6.stc,0,1),s=W(t.sweepSpeed,e6.sweepSpeed,0,45),c=W(t.persistence,e6.persistence,2,360),u=W(t.beamWidth,e6.beamWidth,.2,30),d=pt(t.clutterMode,C3,e6.clutterMode),f=W(t.clutter,e6.clutter,0,2),p=W(t.clutterRange,e6.clutterRange,.02,1),m=le(t.clutterBoil,e6.clutterBoil),h=W(t.rings,e6.rings,0,12,!0),g=W(t.spokes,e6.spokes,0,36,!0),_=W(t.graticule,e6.graticule,0,1),v=W(t.scopeScale,e6.scopeScale,.2,1.4),y=de(t.phosphor,e6.phosphor),b=de(t.background,e6.background),x=W(t._frameIndex,0,0,2**53-1,!0),S=((e,t)=>S3(x3(e,0)*x3(t,0)*b3))(x,s),C=I();if(!C)return D(n,r);let{gl:w,canvas:T}=C,E=(e=>t6||=i(e,T3,[`u_source`,`u_res`,`u_sweep`,`u_tau`,`u_beam`,`u_gain`,`u_stc`,`u_clutter`,`u_clutterRange`,`u_clutterMode`,`u_clutterSeed`,`u_rings`,`u_spokes`,`u_graticule`,`u_scope`,`u_phosphor`,`u_background`]))(w),O=F(w);q(T,n,r);let ee=K(w,`radarPpi:source`,n,r);G(w,ee,e),l(w,null,n,r,E,()=>{w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,ee.tex),w.uniform1i(E.uniforms.u_source,0),w.uniform2f(E.uniforms.u_res,n,r),w.uniform1f(E.uniforms.u_sweep,S),w.uniform1f(E.uniforms.u_tau,c*b3),w.uniform1f(E.uniforms.u_beam,u*b3),w.uniform1f(E.uniforms.u_gain,a),w.uniform1f(E.uniforms.u_stc,o),w.uniform1f(E.uniforms.u_clutter,f),w.uniform1f(E.uniforms.u_clutterRange,p),w.uniform1i(E.uniforms.u_clutterMode,w3[d]??1),w.uniform1f(E.uniforms.u_clutterSeed,m?x%512:0),w.uniform1f(E.uniforms.u_rings,h),w.uniform1f(E.uniforms.u_spokes,g),w.uniform1f(E.uniforms.u_graticule,_),w.uniform1f(E.uniforms.u_scope,v),w.uniform3f(E.uniforms.u_phosphor,y[0],y[1],y[2]),w.uniform3f(E.uniforms.u_background,b[0],b[1],b[2])},O);let k=B(T,n,r);return k?(J(`Radar PPI`,`WebGL2`,`bearing=${(S/b3).toFixed(1)}° tau=${c}°`),k):D(n,r)},optionTypes:E3,options:e6,defaults:e6,description:`Rotating plan-position-indicator scope — 1/r⁴ radar-equation falloff with STC, exponential phosphor persistence behind the sweep, short-range sea and rain clutter, range rings and bearing graticule. There is no radar data: image luminance stands in for target reflectivity`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0}),r6={surface:{type:t,options:[{name:`Luminance relief`,value:`LUMINANCE`},{name:`Edge-cut glass`,value:`EDGES`},{name:`Frosted noise`,value:`FROSTED`}],default:`LUMINANCE`,desc:`Source used to derive the refracting surface normal`},refraction:{type:j,range:[0,48],step:.5,default:12,desc:`Pixel displacement caused by the glass surface`},relief:{type:j,range:[.1,8],step:.1,default:2.5,desc:`Strength of image-derived surface slopes`},roughness:{type:j,range:[0,1],step:.01,default:.18,desc:`Fine irregularity in the glass`},dispersion:{type:j,range:[0,1],step:.01,default:.28,desc:`Prismatic separation between red and blue rays`},highlight:{type:j,range:[0,1],step:.01,default:.22,desc:`Specular highlight on steep glass facets`}},i6={surface:r6.surface.default,refraction:r6.refraction.default,relief:r6.relief.default,roughness:r6.roughness.default,dispersion:r6.dispersion.default,highlight:r6.highlight.default},a6=`#version 300 es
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
`,o6=null,s6={LUMINANCE:0,EDGES:1,FROSTED:2},c6=U({name:`Refractive Glass`,func:(e,t=i6)=>{let n=e.width,r=e.height,a=I();if(!a)return D(n,r);let{gl:o,canvas:s}=a,c=(e=>o6||=i(e,a6,[`u_source`,`u_res`,`u_refraction`,`u_relief`,`u_roughness`,`u_dispersion`,`u_highlight`,`u_surface`]))(o),u=F(o);q(s,n,r);let d=K(o,`refractiveGlass:source`,n,r);G(o,d,e),l(o,null,n,r,c,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.uniform1i(c.uniforms.u_source,0),o.uniform2f(c.uniforms.u_res,n,r),o.uniform1f(c.uniforms.u_refraction,t.refraction),o.uniform1f(c.uniforms.u_relief,t.relief),o.uniform1f(c.uniforms.u_roughness,t.roughness),o.uniform1f(c.uniforms.u_dispersion,t.dispersion),o.uniform1f(c.uniforms.u_highlight,t.highlight),o.uniform1i(c.uniforms.u_surface,s6[t.surface]??0)},u);let f=B(s,n,r);return f?(J(`Refractive Glass`,`WebGL2`,`${t.surface} offset=${t.refraction}`),f):D(n,r)},optionTypes:r6,options:i6,defaults:i6,description:`Turn image luminance, edges, or procedural frost into a prismatic refracting glass surface`,requiresGL:!0}),l6=`#version 300 es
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
}`,u6={threshold:{type:j,range:[0,1],step:.01,default:.45,desc:`Luminance cutoff defining the extruded silhouette; transparent parts are never solid`},depth:{type:j,range:[1,64],step:1,default:24,desc:`Extrusion depth in pixels`},angle:{type:j,range:[0,360],step:1,default:135,desc:`Direction of the traced side wall`},bevel:{type:j,range:[0,2],step:.05,default:.8,desc:`Rounded lighting around silhouette edges`},metallic:{type:j,range:[0,1],step:.05,default:.35,desc:`Sharpness and strength of metallic highlights`},sideColor:{type:z,default:[54,42,78],desc:`Extrusion side-wall material color`},background:{type:z,default:[10,11,18],desc:`Background behind the traced slab`},palette:{type:Y,default:E,desc:`Optional output palette quantization`}},d6={threshold:u6.threshold.default,depth:u6.depth.default,angle:u6.angle.default,bevel:u6.bevel.default,metallic:u6.metallic.default,sideColor:u6.sideColor.default,background:u6.background.default,palette:{...u6.palette.default,options:{levels:256}}},f6=U({name:`Silhouette Extrusion`,func:(e,t=d6)=>{let n=e.width,r=e.height,i=xt({source:e,width:n,height:r,key:`silhouetteExtrusion`,fragmentShader:l6,uniformNames:[`u_threshold`,`u_depth`,`u_angle`,`u_bevel`,`u_metallic`,`u_sideColor`,`u_background`],setUniforms:(e,n)=>{e.uniform1f(n.u_threshold,t.threshold),e.uniform1f(n.u_depth,t.depth),e.uniform1f(n.u_angle,t.angle),e.uniform1f(n.u_bevel,t.bevel),e.uniform1f(n.u_metallic,t.metallic),e.uniform3f(n.u_sideColor,t.sideColor[0],t.sideColor[1],t.sideColor[2]),e.uniform3f(n.u_background,t.background[0],t.background[1],t.background[2])}});if(!i)return e;let a=Z(t.palette);return J(`Silhouette Extrusion`,`WebGL2`,`depth=${t.depth}${a?``:`+palettePass`}`),a?i:p(i,n,r,t.palette)??i},optionTypes:u6,options:d6,defaults:d6,description:`Ray-trace a luminance or alpha silhouette into a bevelled 3D slab`,requiresGL:!0}),p6=`#version 300 es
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
}`,m6={surface:n,depth:{type:j,range:[1,80],step:1,default:26,desc:`Height scale used to derive the reflecting normal`},reflectivity:{type:j,range:[0,1],step:.05,default:.65,desc:`Strength of traced reflections`},roughness:{type:j,range:[0,1],step:.05,default:.2,desc:`Desaturate and soften reflected detail`},distance:{type:j,range:[4,180],step:2,default:72,desc:`Maximum screen-space reflection ray distance`},steps:{type:j,range:[8,64],step:4,default:48,desc:`Heightfield intersection samples`},skyTop:{type:z,default:[82,134,210],desc:`Environment color for upward reflection misses`},skyBottom:{type:z,default:[238,184,132],desc:`Environment color for horizon reflection misses`},palette:{type:Y,default:E,desc:`Optional output palette quantization`}},h6={surface:n.default,depth:m6.depth.default,reflectivity:m6.reflectivity.default,roughness:m6.roughness.default,distance:m6.distance.default,steps:m6.steps.default,skyTop:m6.skyTop.default,skyBottom:m6.skyBottom.default,palette:{...m6.palette.default,options:{levels:256}}},g6=U({name:`Relief Reflections`,func:(e,t=h6)=>{let n=e.width,r=e.height,i=xt({source:e,width:n,height:r,key:`reliefReflections`,fragmentShader:p6,shape:t.surface===k.SHAPE,smooth:!0,uniformNames:[`u_depth`,`u_reflectivity`,`u_roughness`,`u_distance`,`u_steps`,`u_skyTop`,`u_skyBottom`],setUniforms:(e,n)=>{e.uniform1f(n.u_depth,t.depth),e.uniform1f(n.u_reflectivity,t.reflectivity),e.uniform1f(n.u_roughness,t.roughness),e.uniform1f(n.u_distance,t.distance),e.uniform1f(n.u_steps,t.steps),e.uniform3f(n.u_skyTop,t.skyTop[0],t.skyTop[1],t.skyTop[2]),e.uniform3f(n.u_skyBottom,t.skyBottom[0],t.skyBottom[1],t.skyBottom[2])}});if(!i)return e;let a=Z(t.palette);return J(`Relief Reflections`,`WebGL2`,`${t.steps} steps${a?``:`+palettePass`}`),a?i:p(i,n,r,t.palette)??i},optionTypes:m6,options:h6,defaults:h6,description:`Trace screen-space reflections across a luminance-derived relief surface`,requiresGL:!0}),_6=`
uniform float u_melt;
uniform float u_time;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
`,v6=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform float u_threshold;
uniform float u_noiseScale;
${_6}
void main() {
  vec3 c = texture(u_source, v_uv).rgb;
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float wobble = (noise(v_uv * u_noiseScale + vec2(0.0, u_time)) - 0.5) * 0.22;
  float drip = sin((v_uv.x * u_noiseScale + noise(vec2(v_uv.x * 8.0, u_time))) * 3.14159) * u_melt * 0.08;
  float field = lum - u_threshold + wobble * u_melt + drip - v_uv.y * u_melt * 0.08;
  fragColor = vec4(vec3(step(0.0, field)), 1.0);
}`,y6=`#version 300 es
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
${_6}
${me}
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
}`,b6=null,x6={threshold:{type:j,range:[0,1],step:.01,default:.48,desc:`Luminance isosurface used as the melt boundary`},inflate:{type:j,range:[-24,24],step:1,default:5,desc:`Expand or erode the signed-distance silhouette`},melt:{type:j,range:[0,2],step:.05,default:.85,desc:`Downward distortion and boundary wobble`},noiseScale:{type:j,range:[1,40],step:1,default:12,desc:`Scale of the animated melt field`},bevel:{type:j,range:[.1,4],step:.1,default:1.4,desc:`Inflated edge curvature`},metallic:{type:j,range:[0,1],step:.05,default:.5,desc:`Liquid-chrome highlight response`},animateSpeed:{type:j,rate:!0,range:[0,3],step:.05,default:.55,desc:`Melt-field animation speed`},background:{type:z,default:[15,12,22],desc:`Color outside the melted silhouette`},palette:{type:Y,default:E,desc:`Optional output palette quantization`}},S6={threshold:x6.threshold.default,inflate:x6.inflate.default,melt:x6.melt.default,noiseScale:x6.noiseScale.default,bevel:x6.bevel.default,metallic:x6.metallic.default,animateSpeed:x6.animateSpeed.default,background:x6.background.default,palette:{...x6.palette.default,options:{levels:256}}},C6=U({name:`SDF Melt`,func:(e,t=S6)=>{let n=e.width,r=e.height,a=I();if(!a)return e;let{gl:o,canvas:s}=a,{shape:c,render:u}=(e=>b6??={shape:i(e,v6,[`u_source`,`u_threshold`,`u_noiseScale`,`u_melt`,`u_time`]),render:i(e,y6,[`u_source`,`u_sdf`,`u_res`,`u_inflate`,`u_bevel`,`u_metallic`,`u_background`,`u_melt`,`u_time`])})(o),d=F(o),f=(t._frameIndex??0)*t.animateSpeed*.035;q(s,n,r);let m=K(o,`sdfMelt:source`,n,r);G(o,m,e),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR);let h=K(o,`sdfMelt:silhouette`,n,r);l(o,h,n,r,c,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,m.tex),o.uniform1i(c.uniforms.u_source,0),o.uniform1f(c.uniforms.u_threshold,t.threshold),o.uniform1f(c.uniforms.u_noiseScale,t.noiseScale),o.uniform1f(c.uniforms.u_melt,t.melt),o.uniform1f(c.uniforms.u_time,f)},d);let g=fe({gl:o,sourceTexture:h,width:n,height:r,threshold:.5,key:`sdfMelt`});if(!g)return e;l(o,null,n,r,u,()=>{let e=u.uniforms;o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,m.tex),o.uniform1i(e.u_source,0),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,g.tex),o.uniform1i(e.u_sdf,1),o.uniform2f(e.u_res,n,r),o.uniform1f(e.u_inflate,t.inflate),o.uniform1f(e.u_melt,t.melt),o.uniform1f(e.u_bevel,t.bevel),o.uniform1f(e.u_metallic,t.metallic),o.uniform1f(e.u_time,f),o.uniform3f(e.u_background,t.background[0],t.background[1],t.background[2])},d);let _=B(s,n,r);if(!_)return e;let v=Z(t.palette);return J(`SDF Melt`,`WebGL2`,`inflate=${t.inflate}${v?``:`+palettePass`}`),v?_:p(_,n,r,t.palette)??_},optionTypes:x6,options:S6,defaults:S6,description:`Inflate, erode, and melt a source-derived signed-distance silhouette`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0}),w6=`#version 300 es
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
}`,T6={aperture:{type:j,range:[0,.12],step:.005,default:.018,desc:`Lens aperture for stochastic depth of field`},focus:{type:j,range:[1.2,3],step:.05,default:2.15,desc:`Focus distance from the camera`},lightSize:{type:j,range:[0,1],step:.05,default:.45,desc:`Area-light size controlling soft-shadow spread`},bounces:{type:j,range:[1,2],step:1,default:2,desc:`Path depth: direct light only or one reflected bounce`},roughness:{type:j,range:[0,1],step:.05,default:.28,desc:`Spread of reflected secondary rays`},exposure:{type:j,range:[.25,3],step:.05,default:1.35,desc:`Tone-mapped scene exposure`},maxFrames:{type:j,range:[4,256],step:4,default:96,desc:`Progressive samples accumulated before switching to a rolling average`},roomColor:{type:z,default:[126,111,105],desc:`Material color of the diorama walls and floor`},palette:{type:Y,default:E,desc:`Optional output palette quantization`}},E6={aperture:T6.aperture.default,focus:T6.focus.default,lightSize:T6.lightSize.default,bounces:T6.bounces.default,roughness:T6.roughness.default,exposure:T6.exposure.default,maxFrames:T6.maxFrames.default,roomColor:T6.roomColor.default,palette:{...T6.palette.default,options:{levels:256}}},eb=new Map,tb=6,nb=null,rb=U({history:{prevOutput:!0},name:`Path-Traced Diorama`,func:(e,t=E6)=>{let n=e.width,r=e.height,a=I();if(!a)return e;let{gl:o,canvas:s}=a,c=(e=>nb||=i(e,w6,[`u_source`,`u_history`,`u_res`,`u_seed`,`u_count`,`u_hasHistory`,`u_aperture`,`u_focus`,`u_lightSize`,`u_bounces`,`u_roughness`,`u_exposure`,`u_roomColor`]))(o),u=K(o,`pathTracedDiorama:source`,n,r),d=K(o,`pathTracedDiorama:history`,n,r);G(o,u,e),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR);let f=!!t._prevOutput&&t._prevOutput.length===n*r*4&&(t._frameIndex??0)>0,m=ur(t),{aperture:h,focus:g,lightSize:_,bounces:v,roughness:y,exposure:b,roomColor:x}=t,S=[h,g,_,v,y,b,...x].join(),C=eb.get(m),w=f&&C?.scene===S?C.samples+1:1;eb.set(m,{scene:S,samples:w});let T=Math.min(w,t._hasVideoInput?tb:t.maxFrames);f&&(o.bindTexture(o.TEXTURE_2D,d.tex),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!0),o.texSubImage2D(o.TEXTURE_2D,0,0,0,n,r,o.RGBA,o.UNSIGNED_BYTE,t._prevOutput)),q(s,n,r),l(o,null,n,r,c,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,u.tex),o.uniform1i(c.uniforms.u_source,0),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,f?d.tex:u.tex),o.uniform1i(c.uniforms.u_history,1),o.uniform2f(c.uniforms.u_res,n,r),o.uniform1f(c.uniforms.u_seed,(t._frameIndex??0)%509),o.uniform1f(c.uniforms.u_count,T),o.uniform1i(c.uniforms.u_hasHistory,+!!f),o.uniform1f(c.uniforms.u_aperture,t.aperture),o.uniform1f(c.uniforms.u_focus,t.focus),o.uniform1f(c.uniforms.u_lightSize,t.lightSize),o.uniform1f(c.uniforms.u_bounces,t.bounces),o.uniform1f(c.uniforms.u_roughness,t.roughness),o.uniform1f(c.uniforms.u_exposure,t.exposure),o.uniform3f(c.uniforms.u_roomColor,t.roomColor[0],t.roomColor[1],t.roomColor[2])},F(o));let E=B(s,n,r);if(!E)return e;let D=Z(t.palette);return J(`Path-Traced Diorama`,`WebGL2`,`sample=${T}${D?``:`+palettePass`}`),D?E:p(E,n,r,t.palette)??E},optionTypes:T6,options:E6,defaults:E6,description:`Progressively path-trace the source as a framed image inside a softly lit miniature room`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0}),ib=`#version 300 es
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
}`,ab={surface:n,thickness:{type:j,range:[.1,4],step:.1,default:1.5,desc:`Optical thickness inferred from dark source regions`},radius:{type:j,range:[1,80],step:1,default:24,desc:`Subsurface scattering distance in pixels`},translucency:{type:j,range:[0,1],step:.05,default:.72,desc:`Blend between source color and transmitted wax light`},lightAngle:{type:j,range:[0,360],step:1,default:35,desc:`Direction from which light enters the material`},backlight:{type:j,range:[0,3],step:.05,default:1.1,desc:`Warm transmitted glow through thin edges`},waxColor:{type:z,default:[255,176,142],desc:`Scattering tint for wax, skin, jade, or resin`},palette:{type:Y,default:E,desc:`Optional output palette quantization`}},ob={surface:n.default,thickness:ab.thickness.default,radius:ab.radius.default,translucency:ab.translucency.default,lightAngle:ab.lightAngle.default,backlight:ab.backlight.default,waxColor:ab.waxColor.default,palette:{...ab.palette.default,options:{levels:256}}},sb=U({name:`Subsurface Wax`,func:(e,t=ob)=>{let n=e.width,r=e.height,i=xt({source:e,width:n,height:r,key:`subsurfaceWax`,fragmentShader:ib,shape:t.surface===k.SHAPE,uniformNames:[`u_thickness`,`u_radius`,`u_translucency`,`u_lightAngle`,`u_backlight`,`u_waxColor`],setUniforms:(e,n)=>{e.uniform1f(n.u_thickness,t.thickness),e.uniform1f(n.u_radius,t.radius),e.uniform1f(n.u_translucency,t.translucency),e.uniform1f(n.u_lightAngle,t.lightAngle),e.uniform1f(n.u_backlight,t.backlight),e.uniform3f(n.u_waxColor,t.waxColor[0],t.waxColor[1],t.waxColor[2])}});if(!i)return e;let a=Z(t.palette);return J(`Subsurface Wax`,`WebGL2`,`radius=${t.radius}${a?``:`+palettePass`}`),a?i:p(i,n,r,t.palette)??i},optionTypes:ab,options:ob,defaults:ob,description:`Diffuse light beneath the source surface like wax, skin, jade, or stained resin`,requiresGL:!0}),cb=`#version 300 es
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
  vec3 rgb=material*diffuse*fog+(u_portalColor/255.0)*(portal*u_glow+portalAccum);fragColor=vec4(clamp(rgb,0.0,1.0),1.0);}`,lb={recursion:{type:j,range:[1,8],step:1,default:4,desc:`Number of repeating portal-scale states`},twist:{type:j,range:[-2,2],step:.05,default:.35,desc:`Rotation applied each time the hall repeats`},scale:{type:j,range:[.75,1.25],step:.01,default:.94,desc:`Non-Euclidean scale change between portal cells`},glow:{type:j,range:[0,4],step:.1,default:1.6,desc:`Portal-frame emission strength`},steps:{type:j,range:[24,96],step:8,default:72,desc:`Maximum corridor ray-march steps`},speed:{type:j,rate:!0,range:[0,3],step:.05,default:.55,desc:`Forward travel speed through the hall`},portalColor:{type:z,default:[112,82,255],desc:`Portal frame and recursive fog color`},palette:{type:Y,default:E,desc:`Optional output palette quantization`}},ub={recursion:lb.recursion.default,twist:lb.twist.default,scale:lb.scale.default,glow:lb.glow.default,steps:lb.steps.default,speed:lb.speed.default,portalColor:lb.portalColor.default,palette:{...lb.palette.default,options:{levels:256}}},db=U({name:`Portal Hall`,func:(e,t=ub)=>{let n=t,r=e.width,i=e.height,a=xt({source:e,width:r,height:i,key:`portalHall`,fragmentShader:cb,smooth:!0,uniformNames:[`u_recursion`,`u_twist`,`u_scale`,`u_glow`,`u_steps`,`u_time`,`u_portalColor`],setUniforms:(e,r)=>{e.uniform1f(r.u_recursion,t.recursion),e.uniform1f(r.u_twist,t.twist),e.uniform1f(r.u_scale,t.scale),e.uniform1f(r.u_glow,t.glow),e.uniform1f(r.u_steps,t.steps),e.uniform1f(r.u_time,(n._frameIndex??0)*t.speed*.035),e.uniform3f(r.u_portalColor,t.portalColor[0],t.portalColor[1],t.portalColor[2])}});if(!a)return e;let o=Z(t.palette);return J(`Portal Hall`,`WebGL2`,`recursion=${t.recursion}${o?``:`+palettePass`}`),o?a:p(a,r,i,t.palette)??a},optionTypes:lb,options:ub,defaults:ub,description:`Travel through a source-textured corridor of twisting, scale-changing portals`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0}),fb=`#version 300 es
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
  vec3 rgb=material*diffuse*attenuation+(u_torchColor/255.0)*(0.08+beacon);rgb=mix(rgb,vec3(0.015,0.02,0.035),fogMix);fragColor=vec4(clamp(rgb,0.0,1.0),1.0);}`,pb={grid:{type:j,range:[6,24],step:1,default:12,desc:`Maze width and height in cells`},seed:{type:j,range:[0,999],step:1,default:37,desc:`Deterministic binary-tree maze layout seed`},journey:{type:j,range:[0,1],step:.005,default:0,desc:`Manual position along the guaranteed route to the exit`},speed:{type:j,rate:!0,range:[0,3],step:.05,default:.45,desc:`Automatic movement along the solution route`},wallHeight:{type:j,range:[.5,2],step:.05,default:1.05,desc:`Height of the source-textured maze walls`},fog:{type:j,range:[0,.4],step:.01,default:.08,desc:`Distance fog inside the maze`},steps:{type:j,range:[24,96],step:8,default:72,desc:`How many cells a ray may cross before it is lost in the dark`},torchColor:{type:z,default:[255,178,96],desc:`Explorer torch and exit-beacon color`},palette:{type:Y,default:E,desc:`Optional output palette quantization`}},mb={grid:pb.grid.default,seed:pb.seed.default,journey:pb.journey.default,speed:pb.speed.default,wallHeight:pb.wallHeight.default,fog:pb.fog.default,steps:pb.steps.default,torchColor:pb.torchColor.default,palette:{...pb.palette.default,options:{levels:256}}},hb=U({name:`Raymarched Maze`,func:(e,t=mb)=>{let n=t,r=e.width,i=e.height,a=xt({source:e,width:r,height:i,key:`raymarchedMaze`,fragmentShader:fb,smooth:!0,uniformNames:[`u_grid`,`u_seed`,`u_journey`,`u_speed`,`u_wallHeight`,`u_fog`,`u_steps`,`u_time`,`u_torchColor`],setUniforms:(e,r)=>{e.uniform1f(r.u_grid,t.grid),e.uniform1f(r.u_seed,t.seed),e.uniform1f(r.u_journey,t.journey),e.uniform1f(r.u_speed,t.speed),e.uniform1f(r.u_wallHeight,t.wallHeight),e.uniform1f(r.u_fog,t.fog),e.uniform1f(r.u_steps,t.steps),e.uniform1f(r.u_time,n._frameIndex??0),e.uniform3f(r.u_torchColor,t.torchColor[0],t.torchColor[1],t.torchColor[2])}});if(!a)return e;let o=Z(t.palette);return J(`Raymarched Maze`,`WebGL2`,`${t.grid}x${t.grid}${o?``:`+palettePass`}`),o?a:p(a,r,i,t.palette)??a},optionTypes:pb,options:mb,defaults:mb,description:`Navigate a connected procedural maze with source-textured walls and an exit beacon`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0}),gb=yt({name:`Sequins`,description:`Cover the picture in overlapping sequins that catch the light`,shader:`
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
}`,animated:!0,optionTypes:{size:{type:j,range:[8,48],step:1,default:18,desc:`Width of a sequin in pixels`},twoSided:{type:X,default:!1,label:`Two-sided`,desc:`Flip the sequins to a second color where the picture is dark`},front:{type:z,default:[235,60,120],desc:`Color where the picture is light`},back:{type:z,default:[40,190,200],desc:`Color where the picture is dark`},shine:{type:j,range:[0,1.5],step:.05,default:.8,desc:`Strength of the reflections`},speed:{type:j,rate:!0,range:[0,3],step:.1,default:.6,desc:`How fast the light moves`}}}),{optionTypes:_b,defaults:vb}=gb,yb=U(gb),bb=yt({name:`Pin Art`,description:`Press the picture into a toy of metal pins`,shader:`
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
}`,optionTypes:{size:{type:j,range:[5,32],step:1,default:10,desc:`Space between pins in pixels`},depth:{type:j,range:[0,3],step:.05,default:.9,desc:`How far light parts push the pins out`},invert:{type:X,default:!1,desc:`Push out the dark parts instead`},metal:{type:z,default:[205,212,222],desc:`Color of the pins`},tint:{type:j,range:[0,1],step:.05,default:0,desc:`How much of the picture's color the pins take`}}}),{optionTypes:xb,defaults:Sb}=bb,Cb=U(bb),wb=yt({name:`Perforated Metal`,description:`Show the picture as light through holes in a metal sheet`,shader:`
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
}`,optionTypes:{size:{type:j,range:[5,40],step:1,default:12,desc:`Space between holes in pixels`},shape:{type:t,default:`ROUND`,desc:`Shape of the holes`,options:[{name:`Round`,value:`ROUND`},{name:`Hexagon`,value:`HEXAGON`},{name:`Slot`,value:`SLOT`,desc:`Tall rounded slots`}]},metal:{type:z,default:[92,96,104],desc:`Color of the sheet`},useColor:{type:X,default:!0,label:`Picture colors`,desc:`Light the holes with the colors of the picture`},light:{type:z,default:[255,226,170],desc:`Color of the light when it does not take the picture's`},glow:{type:j,range:[0,1],step:.05,default:.45,desc:`Light spilling onto the metal`}}}),{optionTypes:Tb,defaults:Eb}=wb,e8=U(wb),t8=yt({name:`Spiral Line`,description:`Draw the picture as one spiral line that swells in the dark`,shader:`
vec3 shade(vec2 p) {
  vec2 q = p - vec2(u_centerX, u_centerY) * u_res;
  float r = length(q), a = atan(q.y, q.x) / (2.0 * PI);
  float dark = 1.0 - lum(area(p, u_spacing * 0.8));
  float shake = sin(a * PI * 2.0 * floor(r / u_spacing + 1.0) * 5.0) * u_wobble * dark * u_spacing * 0.35;
  float d = abs(fract((r + shake) / u_spacing - a) - 0.5) * u_spacing;
  float width = 0.25 + dark * dark * u_spacing * 0.48 * u_weight * (1.0 - 0.6 * u_wobble);
  return mix(u_paper, u_ink, inside(d - width));
}`,optionTypes:{spacing:{type:j,range:[3,24],step:.5,default:7,desc:`Space between turns in pixels`},weight:{type:j,range:[.2,1.5],step:.05,default:1,desc:`Thickness in the dark parts`},wobble:{type:j,range:[0,1],step:.05,default:0,desc:`Shake the line by hand instead of thickening it evenly`},centerX:{type:j,range:[0,1],step:.01,default:.5,label:`Center X`,desc:`Center of the spiral, from left to right`},centerY:{type:j,range:[0,1],step:.01,default:.5,label:`Center Y`,desc:`Center of the spiral, from top to bottom`},ink:{type:z,default:[20,20,24],desc:`Color of the line`},paper:{type:z,default:[248,246,240],desc:`Color of the paper`}}}),{optionTypes:n8,defaults:r8}=t8,i8=U(t8),a8=yt({name:`Seven-Segment`,description:`Show the picture on rows of seven-segment number displays`,shader:`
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
}`,optionTypes:{size:{type:j,range:[5,40],step:1,default:9,desc:`Width of a digit in pixels`},useColor:{type:X,default:!1,label:`Picture colors`,desc:`Light the digits with the colors of the picture`},lit:{type:z,default:[255,56,36],desc:`Color of a lit segment`},unlit:{type:j,range:[0,.4],step:.01,default:.08,desc:`How visible the unlit segments are`},glow:{type:j,range:[0,1],step:.05,default:.4,desc:`Glow around lit segments`},slant:{type:j,range:[0,.4],step:.01,default:.12,desc:`Lean of the digits`}}}),{optionTypes:o8,defaults:s8}=a8,c8=U(a8),l8=yt({name:`Raked Sand`,description:`Rake the picture into the sand of a zen garden`,shader:`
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
}`,optionTypes:{spacing:{type:j,range:[4,30],step:1,default:10,desc:`Space between grooves in pixels`},bend:{type:j,range:[0,12],step:.1,default:4,desc:`How far shapes push the grooves aside`},depth:{type:j,range:[0,2],step:.05,default:1,desc:`Depth of the grooves`},smooth:{type:j,range:[1,30],step:1,default:10,label:`Smoothness`,desc:`How simple the shapes are`},angle:{type:j,range:[0,180],step:1,default:0,desc:`Direction of the rake`},tone:{type:j,range:[0,1],step:.05,default:.35,desc:`How much of the light and dark of the picture stays`},sand:{type:z,default:[222,208,180],desc:`Color of the sand`}}}),{optionTypes:u8,defaults:d8}=l8,f8=U(l8),p8=yt({name:`Rain on Glass`,description:`Look at the picture through a wet window with drops running down`,shader:`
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
}`,animated:!0,optionTypes:{amount:{type:j,range:[0,1],step:.05,default:.6,desc:`How many drops there are`},size:{type:j,range:[15,120],step:1,default:46,desc:`Size of the largest drops in pixels`},blur:{type:j,range:[0,30],step:1,default:9,desc:`How foggy the glass is`},refraction:{type:j,range:[0,3],step:.05,default:1.2,desc:`How strongly drops bend the picture`},speed:{type:j,rate:!0,range:[0,3],step:.1,default:.8,desc:`How fast the drops run`}}}),{optionTypes:m8,defaults:h8}=p8,g8=U(p8),_8=yt({name:`Plasma Display`,description:`A plasma TV: light in pulses, with false contours on motion and noise in the dark`,shader:`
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
}`,animated:!0,optionTypes:{motion:{type:j,range:[0,40],step:1,default:4,desc:`How far the eye moves during a frame, which breaks smooth skin into contours`},noise:{type:j,range:[0,1],step:.05,default:.8,desc:`Dithering between levels, seen as noise in dark parts`},glow:{type:j,range:[0,3],step:.1,default:1,desc:`How much black glows`},cell:{type:j,range:[1,12],step:1,default:3,desc:`Size of a cell in pixels`},speed:{type:j,range:[0,3],step:.1,default:1,desc:`Speed of the noise`,rate:!0}}}),{optionTypes:v8,defaults:y8}=_8,b8=U(_8),x8=[`00000 00000 00000 00000 00000 00000 00000`,`00000 00000 00000 00000 00000 00000 00100`,`00000 00000 00000 01110 00000 00000 00000`,`00001 00010 00010 00100 01000 01000 10000`,`10000 10000 10000 10000 10000 10000 11111`,`11111 00100 00100 00100 00100 00100 00100`,`01111 10000 10000 10000 10000 10000 01111`,`11111 00001 00010 00100 01000 10000 11111`,`01110 10001 10000 01110 00001 10001 01110`,`01110 10001 10001 11111 10001 10001 10001`,`11111 10000 10000 11110 10000 10000 11111`,`01110 10001 10011 10101 11001 10001 01110`,`11110 10001 10001 11110 10001 10001 11110`,`10001 10001 10001 10101 10101 11011 10001`,`01110 10001 10111 10101 10111 10000 01110`,`11111 11111 11111 11111 11111 11111 11111`].flatMap(e=>e.split(` `).map(e=>parseInt(e,2))),S8=`
const int ROWS[${x8.length}] = int[](${x8.join(`,`)});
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
}`,C8=yt({name:`Split-Flap Board`,description:`A departures board of falling cards that show the picture in letters or colors`,shader:S8,animated:!0,optionTypes:{flaps:{type:t,default:`TINTED`,options:[{name:`White letters`,value:`LETTERS`},{name:`Colored letters`,value:`TINTED`},{name:`Plain colors`,value:`COLORS`,desc:`Each card is painted in one color`}],desc:`What is on the cards`},size:{type:j,range:[6,60],step:1,default:12,desc:`Width of a card in pixels`},flips:{type:j,range:[0,1],step:.05,default:.25,desc:`How many cards are turning`},speed:{type:j,range:[0,3],step:.1,default:1,desc:`How fast they turn`,rate:!0}}}),{optionTypes:w8,defaults:T8}=C8,E8=U(C8),ex=yt({name:`Slide Projector`,description:`A color slide thrown on the wall, with a hot lamp, soft edges and dust`,shader:`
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
}`,animated:!0,optionTypes:{film:{type:t,default:`KODACHROME`,options:[{name:`Kodachrome`,value:`KODACHROME`,desc:`Deep, warm reds`},{name:`Ektachrome`,value:`EKTACHROME`,desc:`Clean and a little blue`},{name:`Faded`,value:`FADED`,desc:`Decades in the attic, turned red`}],desc:`Film of the slide`},lamp:{type:j,range:[0,1],step:.05,default:.6,desc:`Bright middle and dark edges`},focus:{type:j,range:[0,6],step:.1,default:1.2,label:`Out of focus`,desc:`Blur`},dust:{type:j,range:[0,1],step:.05,default:.3,desc:`Dust and hairs`},mount:{type:j,range:[0,60],step:1,default:12,desc:`Width of the dark frame in pixels`},speed:{type:j,range:[0,3],step:.1,default:1,desc:`Flicker of the lamp`,rate:!0}}}),{optionTypes:tx,defaults:nx}=ex,rx=U(ex),ix=yt({name:`Speed Lines`,description:`Rush lines around a point as in manga and anime, with impact frames`,shader:`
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
}`,animated:!0,optionTypes:{shape:{type:t,default:`FOCUS`,options:[{name:`Towards a point`,value:`FOCUS`},{name:`Sideways`,value:`SIDE`},{name:`Up and down`,value:`DOWN`}],desc:`Where the lines run`},x:{type:j,range:[0,1],step:.01,default:.5,label:`Middle across`,desc:`Clear spot`},y:{type:j,range:[0,1],step:.01,default:.5,label:`Middle down`,desc:`Clear spot`},clear:{type:j,range:[0,1],step:.01,default:.42,label:`Clear middle`,desc:`How much is free of lines`},count:{type:j,range:[20,300],step:5,default:130,desc:`How many lines`},thick:{type:j,range:[.1,1],step:.05,default:.65,label:`Thickness`,desc:`Width of the lines`},impact:{type:t,default:`OFF`,options:[{name:`Off`,value:`OFF`},{name:`Black and white`,value:`ON`},{name:`Flashing`,value:`FLASH`,desc:`Black and white change places three times a second`}],label:`Impact frame`,desc:`Turn the picture into two tones, as at the moment of a hit`},ink:{type:z,default:[255,255,255],label:`Lines`,desc:`Color of the lines`},speed:{type:j,range:[0,3],step:.1,default:1,desc:`How often they are drawn anew`,rate:!0}}}),{optionTypes:ax,defaults:ox}=ix,sx=U(ix),cx=yt({name:`Ocean`,description:`A sea that rolls in front of the picture and mirrors it`,shader:`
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
}`,animated:!0,optionTypes:{horizon:{type:j,range:[0,1],step:.01,default:.55,desc:`Where the sea ends, from the top to the bottom`},height:{type:j,range:[0,2],step:.05,default:.8,label:`Wave height`,desc:`How high the waves are`},size:{type:j,range:[.3,4],step:.05,default:1,label:`Wave size`,desc:`How long the waves are`},foam:{type:j,range:[0,1],step:.05,default:.5,desc:`White water on the crests`},clear:{type:j,range:[0,1],step:.05,default:.35,label:`Clearness`,desc:`How well one sees the picture through the water`},water:{type:z,default:[14,62,82],desc:`Color of the deep water`},speed:{type:j,range:[0,3],step:.1,default:1,desc:`How fast the waves run`,rate:!0}}}),{optionTypes:lx,defaults:ux}=cx,dx=U(cx),fx=yt({name:`Rolling Fog`,description:`Fog that drifts through the picture and hides what is far away`,shader:`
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
}`,animated:!0,shape:!0,optionTypes:{density:{type:j,range:[0,3],step:.05,default:.6,desc:`How thick the fog is`},ground:{type:j,range:[0,1],step:.05,default:.6,desc:`How much the fog keeps to the ground`},top:{type:j,range:[0,1],step:.01,default:.45,label:`Top of the fog`,desc:`How high the fog on the ground reaches, from the top`},patches:{type:j,range:[0,1],step:.05,default:.8,desc:`Even haze, or banks with gaps between them`},size:{type:j,range:[.1,2],step:.05,default:.5,desc:`Size of the banks`},color:{type:z,default:[196,206,216],desc:`Color of the fog`},glow:{type:j,range:[0,2],step:.05,default:.7,desc:`How far bright things light the fog`},speed:{type:j,range:[0,3],step:.1,default:1,desc:`How fast the fog drifts`,rate:!0},surface:{...n,default:k.SHAPE}}}),{optionTypes:px,defaults:mx}=fx,hx=U(fx),gx=yt({name:`Snowfall`,description:`Snow that falls in front of the picture and settles on what faces up`,shader:`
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
}`,animated:!0,shape:!0,optionTypes:{amount:{type:j,range:[0,1],step:.05,default:.6,desc:`How much snow falls`},size:{type:j,range:[.4,3],step:.05,default:1,desc:`Size of the flakes`},wind:{type:j,range:[-3,3],step:.05,default:.5,desc:`How far the wind blows the snow to the side`},settle:{type:j,range:[0,1],step:.05,default:.25,label:`Lying snow`,desc:`How much snow lies on what faces up`},cold:{type:j,range:[0,1],step:.05,default:.5,desc:`Colder and paler colors`},speed:{type:j,range:[0,3],step:.1,default:1,desc:`How fast it falls`,rate:!0},surface:{...n,default:k.SHAPE}}}),{optionTypes:_x,defaults:vx}=gx,yx=U(gx),bx=yt({name:`Print Gallery`,description:`The picture within itself without end, turned so that one round leads into the next copy`,shader:`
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
}`,animated:!0,optionTypes:{shrink:{type:j,range:[1.5,20],step:.1,default:4,label:`Size of the copy`,desc:`How many times smaller each copy is`},twist:{type:j,range:[-2,2],step:1,default:1,desc:`How many copies further one round leads. At 0 they sit straight in each other`},x:{type:j,range:[.1,.9],step:.01,default:.5,label:`Middle across`,desc:`Vanishing point`},y:{type:j,range:[.1,.9],step:.01,default:.5,label:`Middle down`,desc:`Vanishing point`},frame:{type:j,range:[0,40],step:1,default:8,desc:`Dark frame around each copy`},speed:{type:j,range:[-3,3],step:.1,default:.5,desc:`How fast it zooms in`,rate:!0}}}),{optionTypes:xx,defaults:Sx}=bx,Cx=U(bx),wx=yt({name:`Page Curl`,description:`Peel the picture off from a corner like the page of a book`,shader:`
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
}`,animated:!0,optionTypes:{amount:{type:j,range:[0,1],step:.01,default:.32,desc:`How far it is peeled off`},corner:{type:t,default:`BR`,options:[{name:`Bottom right`,value:`BR`},{name:`Top right`,value:`TR`},{name:`Bottom left`,value:`BL`},{name:`Top left`,value:`TL`}],desc:`Where it starts`},radius:{type:j,range:[5,200],step:1,default:46,desc:`Radius of the roll in pixels`},tilt:{type:j,range:[0,1],step:.05,default:.5,desc:`Direction of the fold`},through:{type:j,range:[0,1],step:.05,default:.15,label:`Show-through`,desc:`How thin the paper is`},under:{type:z,default:[58,52,48],label:`Beneath`,desc:`Color of what is under the page`},speed:{type:j,range:[0,3],step:.1,default:0,desc:`Let the page breathe`,rate:!0}}}),{optionTypes:Tx,defaults:Ex}=wx,e5=U(wx),t5=yt({name:`Stencil Spray`,description:`Spray the picture on a wall through cut stencils, with mist and drips`,shader:`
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
}`,optionTypes:{first:{type:z,default:[244,238,224],label:`Light paint`,desc:`Paint of the lightest stencil`},second:{type:z,default:[214,54,44],label:`Middle paint`,desc:`Paint of the middle stencil`},third:{type:z,default:[24,24,28],label:`Dark paint`,desc:`Paint of the darkest stencil`},wall:{type:t,default:`CONCRETE`,options:[{name:`Concrete`,value:`CONCRETE`},{name:`Bricks`,value:`BRICK`}],desc:`What it is sprayed on`},light:{type:j,range:[.3,1],step:.01,default:.6,label:`Light from`,desc:`How bright a place must be to get light paint`},dark:{type:j,range:[0,1],step:.01,default:.5,label:`Dark parts`,desc:`How much gets middle and dark paint`},cut:{type:j,range:[1,12],step:.5,default:4,desc:`How simply the stencils are cut`},mist:{type:j,range:[0,1],step:.05,default:.5,desc:`Fine paint that gets under the stencil`},drips:{type:j,range:[0,1],step:.05,default:.35,desc:`How many runs of paint`},shift:{type:j,range:[0,12],step:.5,default:2,label:`Misregistration`,desc:`How far the stencils are apart, in pixels`}}}),{optionTypes:n5,defaults:r5}=t5,i5=U(t5),a5=yt({name:`Pinhole Camera`,description:`A photo from a box with a hole: evenly soft, dark at the edges, with leaked light`,shader:`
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
}`,optionTypes:{hole:{type:j,range:[.5,14],step:.5,default:3.5,desc:`Size of the hole: larger is softer`},edge:{type:j,range:[0,3],step:.05,default:1,label:`Dark edges`,desc:`How dark the edges get`},bend:{type:j,range:[0,2],step:.05,default:.7,desc:`How much the paper is bent`},paper:{type:t,default:`COLOR`,options:[{name:`Color film`,value:`COLOR`},{name:`Warm paper`,value:`WARM`},{name:`Paper negative`,value:`NEGATIVE`,desc:`As it comes out of the box, before it is printed`}],desc:`What is in the box`},leak:{type:j,range:[0,1],step:.05,default:.35,label:`Light leak`,desc:`Light through a gap in the box`},grain:{type:j,range:[0,2],step:.05,default:.6,desc:`Grain of the film`},seed:{type:j,range:[0,50],step:1,default:3,desc:`Another place for the leak`}}}),{optionTypes:o5,defaults:s5}=a5,c5=U(a5),l5=`${it}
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
}`,u5=yt({name:`Soft Pastel`,description:`Broad dusty strokes of chalk pastel on tinted paper that shows between them`,shader:l5,flow:!0,optionTypes:{size:{type:j,range:[3,40],step:1,default:11,label:`Stroke width`,desc:`Width of a broad stroke in pixels`},cover:{type:j,range:[0,1],step:.05,default:.5,label:`Coverage`,desc:`How much of the paper is covered`},paper:{type:z,default:[116,104,98],desc:`Color of the paper`}}}),{optionTypes:d5,defaults:f5}=u5,p5=U(u5),m5=yt({name:`Pointillism`,description:`Separate dots of pure color that mix in the eye, as Seurat painted`,shader:`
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
}`,optionTypes:{size:{type:j,range:[2,24],step:.5,default:7,label:`Dot size`,desc:`Distance between dots in pixels`},divide:{type:j,range:[0,1],step:.05,default:.6,label:`Color division`,desc:`How far the colors of neighboring dots are apart`}}}),{optionTypes:h5,defaults:g5}=m5,_5=U(m5),v5=`${it}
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
}`,y5=`${ae}
vec3 finish(vec2 p) { return litPaint(p, u_relief, u_relief * 0.6); }`,b5=yt({name:`Starry Swirls`,description:`Short curling strokes that stream round the shapes and through the sky like Van Gogh's`,shader:v5,finish:y5,flow:!0,animated:!0,optionTypes:{size:{type:j,range:[3,24],step:.5,default:7,label:`Stroke width`,desc:`Width of a stroke in pixels`},swirl:{type:j,range:[0,1],step:.05,default:.5,label:`Whirls`,desc:`How far the whirls take over from the shapes`},color:{type:j,range:[0,1],step:.05,default:.6,desc:`How strong the blues and yellows are`},relief:{type:j,range:[0,1],step:.05,default:.2,desc:`How much the light picks out the paint`},speed:{type:j,range:[0,3],step:.1,default:.5,rate:!0,desc:`How fast the strokes stream along`}}}),{optionTypes:x5,defaults:S5}=b5,C5=U(b5);export{m1 as $,an as $t,n6 as A,vu as At,c2 as B,gs as Bt,db as C,Tf as Ct,g6 as D,_d as Dt,C6 as E,af as Et,p4 as F,gl as Ft,Sv as G,ma as Gt,e2 as H,io as Ht,n4 as I,ol as It,S0 as J,_i as Jt,pv as K,sa as Kt,w2 as L,Cc as Lt,f3 as M,su as Mt,s3 as N,tu as Nt,f6 as O,dd as Ot,e3 as P,Sl as Pt,x1 as Q,rn as Qt,b2 as R,nc as Rt,hb as S,ip as St,rb as T,df as Tt,_y as U,Ca as Ut,i2 as V,us as Vt,ry as W,ba as Wt,s0 as X,Er as Xt,u0 as Y,pi as Yt,t0 as Z,br as Zt,c8 as _,tm as _t,i5 as a,e_ as at,Cb as b,fp as bt,yx as c,ig as ct,sx as d,dh as dt,be as en,s1 as et,rx as f,ah as ft,f8 as g,lm as gt,g8 as h,mm as ht,c5 as i,o_ as it,v3 as j,pu as jt,c6 as k,td as kt,hx as l,wh as lt,b8 as m,xm as mt,_5 as n,Tt as nn,v_ as nt,e5 as o,gg as ot,E8 as p,Em as pt,av as q,yi as qt,p5 as r,h_ as rt,Cx as s,ug as st,C5 as t,ar as tn,w_ as tt,dx as u,vh as ut,i8 as v,Cp as vt,sb as w,xf as wt,yb as x,op as xt,e8 as y,_p as yt,m2 as z,Ss as zt};