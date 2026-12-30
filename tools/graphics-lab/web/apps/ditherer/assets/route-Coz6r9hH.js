import{Er as v,Hn as e,Jn as ae,Kn as en,Lt as i,Qn as a,Wn as o,a as s,d as c,ft as l,ht as u,i as d,jt as f,l as h,n as m,o as ee,p,qn as g,r as _,s as te,t as ne,u as re,vr as t,xr as ie,yr as n,zt as oe}from"./filter-core-DVer08dc.js";import{n as y,r as se,t as b}from"./filterWorker-Djy2ArVk.js";import{$,Ot as ce,X,Y as le}from"./filters-n-s-BtBi6cDY.js";import{A as ue,Sr as de,br as et,bt as tt,dr,hn as rt,mn as it,rr,xr as ot}from"./filters-a-f-CSyoKLyg.js";import{M,wt as st}from"./filters-g-m-C5Sv5Idr.js";import{R as ct}from"./filters-t-z-yewjRA7p.js";function w(e,t,n,r=!1){return{args:[e],scratch:t,prepare:!0,extra:`
 fn readCell(q:vec2i)->vec4f {
   return ${r?`sampleAt(q)`:n?`unpack4x8unorm(tmp[indexAt(q)])`:`unpack4x8unorm(tmp[indexAt(q)+u32(params[3])])`};
 }`,body:`
 let center=readCell(p);
 var total=center;
 var mass=1.0;
 let radius=i32(arg(0));
 for(var k=-radius;k<=radius;k++){
   if(k==0){continue;}
   let d=f32(k)/arg(0);
   let v=readCell(p+${n?`vec2i(k,0)`:`vec2i(0,-k)`});
   let delta=v.rgb-center.rgb;
   let weight=exp(-d*d*1.6-dot(delta,delta)*55.0);
   total+=v*weight;
   mass+=weight;
 }
 tmp[${n?`i+u32(params[3])`:`i`}]=pack4x8unorm(total/mass);`}}const T=[[.86,.98,1.1,1,1,1,1.08,1.035,.92],[.78,1.03,1.18,.98,1.02,1.06,1.11,1.055,.92],[.83,.91,1.13,1.06,1,.91,1.18,1.075,.78],[.68,.83,1.2,.87,.94,1.08,1.08,.96,1.08],[.64,.78,1.22,1.01,.84,1.12,1.18,.9,1.08],[.98,.84,1.16,1.08,.95,1.02,1.14,.98,1.02],[.92,.98,.94,1.07,1.01,.88,1.1,1.05,.84],[.76,.99,1.16,.88,1.01,1.06,.95,1.03,1.05]],lt=`const profiles = array<mat3x3f, ${T.length}>(
  ${T.map(e=>`mat3x3f(${e.join(`,`)})`).join(`,
  `)}
);`,ut=`
 fn hash21(point:vec2f)->f32{
   var v=fract(point.xyx*0.1031);
   v+=dot(v,v.yzx+33.33);
   return fract((v.x+v.y)*v.z);
 }`,dt=`
 let x=c*exp2(arg(1));
 let l=lum(x);
 let gray=vec3f(l);
 let shadows=1.0-l;
 var y=x;
 switch u32(arg(0)){
  case ${M.ACES}u:{
    y=clip(x*(2.51*x+0.03)/(x*(2.43*x+0.59)+0.14));
  }
  case ${M.REINHARD}u:{y=x/(1.0+x);}
  case ${M.UNCHARTED2}u:{y=hable(x*2.0)/hable(vec3f(11.2));}
  case ${M.TEAL_ORANGE}u:{
    y+=vec3f((l-0.4)*0.22,(l-0.5)*0.05,-(l-0.5)*0.28);
    y.b=max(y.b,x.b*0.7);
    y=chroma(y,1.25);
  }
  case ${M.BLEACH_BYPASS}u:{y=(mix(gray,x,0.4)-0.5)*1.35+0.5;}
  case ${M.CROSS_PROCESS}u:{
    y=vec3f(pow(clamp(x.r,0.0,1.0),0.85)*1.05,
      smoothstep(0.05,0.95,x.g),mix(0.05,0.95,pow(clamp(x.b,0.0,1.0),1.25)));
  }
  case ${M.KODACHROME}u:{y=chroma(pow(x,vec3f(0.92))*vec3f(1.08,1.02,0.92),1.3);}
  case ${M.FADED_FILM}u:{
    y=x*0.82+0.12+max(vec3f(0),0.12-x)*vec3f(0.6,0,-0.3);
  }
  case ${M.TECHNICOLOR}u:{y=mix(gray,x,1.5)*vec3f(1.05,0.98,1.02);}
  case ${M.MATRIX_GREEN}u:{y=(l*vec3f(0.35,1.15,0.4)-0.5)*1.2+0.5;}
  case ${M.AMBER_NOIR}u:{
    y=mix(gray,mix(vec3f(0.1,0.08,0.05),vec3f(1,0.75,0.35),smoothstep(0.0,1.0,l)),0.85);
  }
  case ${M.COLD_WINTER}u:{y=mix(gray,x*vec3f(0.75,0.9,1.05),0.55)*0.88+0.08;}
  case ${M.LOMO}u:{
    y=mix(gray,x,1.45);
    y.r=pow(clamp(y.r,0.0,1.0),0.9);
    y.b=pow(clamp(y.b,0.0,1.0),1.15);
    y=(y+vec3f(0.04,0.02,-0.02)-0.5)*1.15+0.5;
  }
  case ${M.VELVIA}u:{y=pow(clip(mix(gray,x,1.7)*vec3f(1,1.05,1.08)),vec3f(0.95));}
  case ${M.PORTRA}u:{y=(mix(gray,x,0.82)*0.92+0.06)*vec3f(1.06,1.02,0.95);}
  case ${M.TRIX_BW}u:{
    let tone=(l-0.5)*1.25+0.5;
    y=vec3f(tone+sin(tone*3.14159)*0.04);
  }
  case ${M.DUNE}u:{
    y=mix(gray,mix(vec3f(0.12,0.05,0),vec3f(1.05,0.55,0.15),smoothstep(0.0,1.0,l)),0.9);
  }
  case ${M.MOONRISE}u:{y=mix(gray,x,0.55)*vec3f(0.92,0.98,1.08)*0.9+0.08;}
  case ${M.CLARENDON}u:{
    y=mix(gray,x,1.3)+vec3f(-0.05,0.05,0.08)*shadows+vec3f(0.04,0.04,0.06)*l;
  }
  case ${M.NASHVILLE}u:{
    y=x*0.9+vec3f(0.08,0.02,0);
    y.r=pow(clamp(y.r,0.0,1.0),0.9);
    y.b=pow(clamp(y.b,0.0,1.0),1.1);
  }
  case ${M.MAGIC_HOUR}u:{
    y+=vec3f(shadows*0.05+l*0.1,l*0.03,-l*0.08)+vec3f(0.03,-0.01,0.02);
    y=mix(gray,y,1.1);
  }
  case ${M.JOHN_WICK}u:{
    y=((mix(gray,x,0.7)*vec3f(0.85,1.02,1.1)-0.5)*1.25+0.5)*0.88;
  }
  case ${M.WES_ANDERSON}u:{
    y=pow(clip(mix(gray,x,0.75)*0.85+0.15+vec3f(0.03,0,-0.02)),vec3f(0.92));
  }
  case ${M.FURY_ROAD}u:{
    y.r+=(l-0.4)*0.35;
    y.b=max(y.b-(l-0.5)*0.4,x.b*0.5);
    y=(chroma(y,1.55)-0.5)*1.3+0.5;
  }
  case ${M.NEGATIVE}u:{y=1.0-clip(x);}
  case ${M.KODAK_GOLD}u:{
    y=chroma(x*vec3f(1.08,1.02,0.88)+vec3f(0.03,0.01,-0.02)*shadows,1.1);
  }
  case ${M.FUJI_PRO_400H}u:{
    y=(mix(gray,x,0.7)*0.85+0.14)*vec3f(0.98,1.01,1.04);
  }
  case ${M.CINESTILL_800T}u:{
    y=chroma(x+vec3f(-0.02,0,0.08)*shadows+vec3f(0.12,0,0.05)*(l*l),1.15);
  }
  case ${M.ILFORD_HP5}u:{y=vec3f((pow(clamp(l,0.0,1.0),0.9)-0.5)*1.18+0.5);}
  case ${M.EKTACHROME}u:{y=(mix(gray,x,1.3)*vec3f(0.98,1,1.07)-0.5)*1.05+0.5;}
  case ${M.AGFA_VISTA}u:{y=mix(gray,x*vec3f(1.12,1.02,0.92),1.15)*0.92+0.06;}
  case ${M.DEAKINS}u:{y=(mix(gray,x,0.5)*vec3f(0.96,1,1.05)-0.5)*1.1+0.47;}
  case ${M.AMELIE}u:{y=chroma(x*vec3f(1.15,1.1,0.82)+vec3f(0.02,0.03,-0.02),1.2);}
  case ${M.SAVING_RYAN}u:{y=((mix(gray,x,0.22)-0.5)*1.45+0.5)*vec3f(1.05,1.02,0.88);}
  case ${M.THREE_HUNDRED}u:{
    y=vec3f(x.r+(l-0.3)*0.25,x.g*0.85,max(x.b-l*0.25,0.02));
    y=(chroma(y,1.4)-0.5)*1.15+0.5;
  }
  case ${M.BLADE_RUNNER}u:{
    y=chroma(x+vec3f(l*l*0.2,shadows*0.05,shadows*0.18),0.9)*0.92+0.04;
  }
  case ${M.SIN_CITY}u:{y=vec3f(smoothstep(0.05,0.95,(l-0.5)*1.8+0.5));}
  case ${M.BREAKING_BAD}u:{y=chroma(x*vec3f(1.08,1.06,0.78)+vec3f(0.03,0.02,-0.02),1.15);}
  case ${M.MR_ROBOT}u:{y=(mix(gray,x,0.55)*vec3f(0.95,1.08,0.88)-0.5)*1.08+0.5;}
  case ${M.REVENANT}u:{y=mix(gray,x,0.55)*vec3f(0.92,0.96,1.08)*0.92+0.08;}
  case ${M.INCEPTION}u:{
    y=chroma(vec3f(x.r+(l-0.4)*0.25,x.g*0.98,max(x.b+(0.5-l)*0.25,x.b*0.6)),1.3);
  }
  case ${M.DRIVE}u:{
    y=vec3f(x.r+l*0.1,x.g*0.88,x.b+l*0.08+shadows*0.1)+vec3f(0.03,-0.02,0.03);
    y=chroma(y,1.15);
  }
  case ${M.STRANGER_THINGS}u:{y=chroma(x+vec3f(l*l*0.18,shadows*0.04,shadows*0.12),1.2);}
  case ${M.JOKER_2019}u:{
    y=chroma(x*vec3f(1.05,1.1,0.75)+vec3f(-0.02,0.04,-0.03),1.25);
    y=(y-0.5)*1.1+0.5;
  }
  default:{}
 }
 c=mix(c,y,arg(2));`;function E(e,...t){return[{body:e,args:t}]}const D=`
 let hi=max(c.r,max(c.g,c.b));
 let lo=min(c.r,min(c.g,c.b));
 let d=hi-lo;
 var sector=0.0;
 if(d>0.0){
   if(hi==c.r){sector=(c.g-c.b)/d+select(0.0,6.0,c.g<c.b);}
   else if(hi==c.g){sector=(c.b-c.r)/d+2.0;}
   else{sector=(c.r-c.g)/d+4.0;}
 }`,O=D+`
 let diff=abs((sector/6.0)*360.0-arg(0));
 let distance=min(diff,360.0-diff);`;function k(e,t,n){return E(`
 let band=triple(0);
 c=floor(floor(c*255.0/band+0.5)*band+0.5)/255.0;`,255/(e-1),255/(t-1),255/(n-1))}const r={"Anime Tone Bands":function(e,t,n){let r=e.shadowTint,i=e.highlightTint;if(!Array.isArray(r)||!Array.isArray(i)||r.length<3||i.length<3||!(Number(e.edgeSoftness)>0))return null;let a=Math.max(1,Math.min(12,Math.round(Number(e.structureScale)))),o=t*n*8,s=w(a,o,!0),c=w(a,o,!1);return[w(a,o,!0,!0),c,s,c,{args:[Number(e.shadowThreshold),Number(e.highlightThreshold),Number(e.shadowSteps),Number(e.highlightSteps),Number(e.edgeSoftness),Number(e.bandBias),Number(e.colorSeparation),+!!e.preserveSkin,Number(e.mix),...r.slice(0,3).map(e=>e/255),...i.slice(0,3).map(e=>e/255)],scratch:o,native:!0,extra:`
 // Match the GLSL cubic's multiplication order. A differently grouped
 // smoothstep can flip a half-byte tie and move the next rim highlight.
 fn smoothBand(lo:f32,hi:f32,x:f32)->f32{
   let u=clamp((x-lo)/(hi-lo),0.0,1.0);
   return u*u*(3.0-2.0*u);
 }
 fn quantizeRange(v:f32,lo:f32,hi:f32,steps:f32,border:f32)->f32{
   let count=max(2.0,floor(steps+0.5))-1.0;
   let span=max(hi-lo,0.0001);
   let place=clamp((v-lo)/span,0.0,1.0)*count;
   let width=clamp(border*count/span,0.001,0.5);
   let stepped=floor(place)+smoothBand(0.5-width,0.5+width,fract(place));
   return mix(lo,hi,stepped/count);
 }
 fn biased(y:f32)->f32{
   return clamp(y+arg(5)*(0.5-y),0.0,1.0);
 }
 fn toneAt(q:vec2i)->f32{
   return biased(lum(unpack4x8unorm(tmp[indexAt(q)]).rgb));
 }`,body:`
 let flatColor=unpack4x8unorm(tmp[i]).rgb;
 let y=lum(flatColor);
 let v=biased(y);
 let low=min(arg(0),arg(1)-0.01);
 let high=max(arg(1),low+0.01);
 // Recreate the GL fragment quad for fwidth. Texture Y runs bottom-up.
 let dx=abs(toneAt(vec2i(p.x^1,p.y))-v);
 let dy=abs(toneAt(vec2i(p.x,size.y-1-((size.y-1-p.y)^1)))-v);
 let border=max((dx+dy)*0.75,arg(4)*0.25);
 var t=0.0;
 if(v<low){t=quantizeRange(v,min(0.055,low*0.3),low,arg(2),border);}
 else if(v<high){t=quantizeRange(v,low,high,max(arg(2),arg(3)),border);}
 else{t=quantizeRange(v,high,0.97,arg(3),border);}
 let paint=mix(vec3f(t),flatColor*(t/max(y,0.02)),smoothBand(0.01,0.06,y));
 let shadow=1.0-smoothBand(low-border,low+border,v);
 let glow=smoothBand(high-border,high+border,v);
 let dark=paint*triple(9)/max(lum(triple(9)),0.05);
 let bright=paint*triple(12)/max(lum(triple(12)),0.05);
 var grade=mix(mix(paint,dark,shadow*arg(6)),bright,glow*arg(6));
 grade=mix(vec3f(lum(grade)),grade,1.22);
 if(arg(7)>0.0){
   let cr=flatColor.r-y;
   let cb=flatColor.b-y;
   let skin=smoothBand(0.025,0.09,cr)*(1.0-smoothBand(0.3,0.42,cr))
     *smoothBand(-0.3,-0.035,cb)*(1.0-smoothBand(-0.035,0.025,cb));
   grade=mix(grade,mix(flatColor,paint,0.6),skin*0.7);
 }
 c=mix(c,grade,arg(8));`}]},"Color Halftone Separate":function(e,t,n){let r=Number(e.dotSize);if(!Number.isInteger(r)||r<3||r>16||r%2)return null;let i=[e.offsetR,e.offsetG,e.offsetB].map(Number);if(!i.every(e=>e>=0&&e<=10))return null;let a=Math.ceil(Math.max(i[0],i[1])/r),o=Math.ceil(i[2]/r),s=Math.ceil(t/r)+a,c=s*(Math.ceil(n/r)+o),l=c*12,u=[r,s,a,o];return[{args:[...u,Math.round(r/3)],scratch:l,count:c,prepare:!0,body:`
    let columns=u32(arg(1));
    let cell=vec2i(vec2u(i%columns,i/columns))-vec2i(i32(arg(2)),i32(arg(3)));
    let center=cell*i32(arg(0))+i32(arg(0)*0.5);
    var sum=vec3f(0);
    for(var y=-1;y<=1;y++){for(var x=-1;x<=1;x++){
      sum+=sampleAt(center+vec2i(x,y)*i32(arg(4))).rgb;
    }}
    let values=bitcast<vec3u>(sum/9.0);
    tmp[3u*i]=values.x;
    tmp[3u*i+1u]=values.y;
    tmp[3u*i+2u]=values.z;`},{args:[...u,...i],scratch:l,native:!0,extra:`
fn plate(point:vec2f, channel:u32)->f32{
  let pitch=arg(0);
  let cell=floor(point/pitch);
  let slot=vec2u(cell+vec2f(arg(2),arg(3)));
  let value=bitcast<f32>(tmp[3u*(slot.y*u32(arg(1))+slot.x)+channel]);
  if(value<=0.0||value>=1.0){return clamp(value,0.0,1.0);}
  let local=point-cell*pitch;
  let hole=value>0.78539816339;
  let radius=pitch*sqrt(select(value,1.0-value,hole)/3.14159265359);
  let delta=select(abs(local-pitch*0.5),min(local,pitch-local),hole);
  let distance=length(delta);
  var slope=1.0;
  if(distance>0.0){slope=(delta.x+delta.y)/distance;}
  let edge=smoothstep(radius-slope,radius+slope,distance);
  return select(1.0-edge,edge,hole);
}`,body:`
    let q=vec2f(p);
    c=vec3f(plate(q-vec2f(arg(4),0),0u),
            plate(q-vec2f(arg(5),0),1u),
            plate(q-vec2f(0,arg(6)),2u));`}]},"Paper Texture":function(e,t,n){let r=X[e.type],i=le[e.blendMode];if(typeof r!=`number`||typeof i!=`number`||r===X.CANVAS||r===X.LINEN)return null;let a=r===X.CARDBOARD?10:12;return[{args:[r,i,ce(Number(e.scale),Math.min(t,n),a)/a,Number(e.contrast),Number(e.strength)],extra:`
 fn hash21(q:vec2f)->f32{
   return fract(sin(dot(q,vec2f(12.9898,78.233)))*43758.5453);
 }
 fn valueNoise(point:vec2f)->f32{
   let q=floor(point);
   let f=fract(point);
   let v=f*f*(3.0-2.0*f);
   let a=mix(hash21(q),hash21(q+vec2f(1,0)),v.x);
   let b=mix(hash21(q+vec2f(0,1)),hash21(q+1.0),v.x);
   return mix(a,b,v.y);
 }
 fn fbm(at:vec2f)->f32{
   var q=at;
   var weight=0.5;
   var v=0.0;
   for(var j=0;j<5;j++){
     v+=weight*valueNoise(q);
     weight*=0.5;
     q*=2.0;
   }
   return v;
 }
`,body:`
 let pixel=vec2f(pos.x,res.y-pos.y);
 let scale=arg(2);
 let aspect=vec2f(res.x/res.y,1);
 let q=(pixel/res)*scale*aspect;
 var tex=0.5;
 switch i32(arg(0)){
   case 0:{
     let formation=fbm(q*1.7)-0.5;
     let along=valueNoise(vec2f((q.x+q.y*0.28)*9.0,(q.y-q.x*0.12)*1.5))-0.5;
     let across=valueNoise(vec2f((q.x-q.y*0.22)*2.1+17.0,(q.y+q.x*0.18)*8.0))-0.5;
     let fine=valueNoise(q*12.0+vec2f(31,7))-0.5;
     tex=0.5+formation*0.1+along*0.075+across*0.05+fine*0.035;
   }
   case 3:{
     let formation=fbm(q*vec2f(0.85,1.7))-0.5;
     let fiber=valueNoise(q*vec2f(1.15,10))-0.5;
     let clumps=valueNoise(vec2f(q.x*2.0+19.0,q.y*4.5))-0.5;
     tex=0.5+formation*0.16+fiber*0.1+clumps*0.07;
   }
   default:{
     let clouds=(fbm(q*1.35)-0.5)*0.24;
     let blotch=smoothstep(0.68,0.9,fbm(q*0.75))*(-0.13);
     let fiber=(valueNoise(vec2f((q.x+q.y*0.24)*8.0,(q.y-q.x*0.18)*1.8))-0.5)*0.055;
     tex=0.5+clouds+blotch+fiber;
   }
 }
 tex=clamp(mix(0.5,(tex-0.5)*arg(3)+0.5,arg(4)),0.0,1.0);
 if(arg(1)==2.0){c=(1.0-2.0*tex)*c*c+2.0*tex*c;}
 else if(arg(1)==1.0&&tex>=0.5){c=1.0-2.0*(1.0-c)*(1.0-tex);}
 else{c*=2.0*tex;}`}]},"Film Grain":function(e,t,n,r){return[{args:[Number(e.amount),Math.max(1,Number(e.size)),+!!e.monochrome,r*7919%1e6*.001],extra:`
 fn grainAt(point:vec2f,seed:f32)->f32{
   var q=fract(point*vec2f(443.897,441.423)+seed);
   q+=dot(q,q.yx+19.19);
   return fract((q.x+q.y)*q.x);
 }
 fn valueNoise(point:vec2f,seed:f32)->f32{
   let q=floor(point);
   let f=fract(point);
   let v=f*f*(3.0-2.0*f);
   let a=mix(grainAt(q,seed),grainAt(q+vec2f(1,0),seed),v.x);
   let b=mix(grainAt(q+vec2f(0,1),seed),grainAt(q+1.0,seed),v.x);
   return mix(a,b,v.y);
 }
 fn densityNoise(q:vec2f,s:f32)->f32{
   let sum=valueNoise(q,s)+valueNoise(q+vec2f(19.1,7.3),s+11.0)
     +valueNoise(q+vec2f(3.7,29.9),s+29.0)+valueNoise(q+vec2f(41.3,17.7),s+47.0);
   return (sum-2.0)*0.5;
 }`,body:`
 let q=vec2f(p)/arg(1);
 let l=lum(c);
 let amplitude=arg(0)*0.25*(0.2+0.8*sqrt(max(0.0,4.0*l*(1.0-l))));
 let seed=arg(3);
 var noise=vec3f(densityNoise(q,seed));
 if(arg(2)==0.0){
   let dye=vec3f(densityNoise(q,seed+101.0),densityNoise(q,seed+211.0),densityNoise(q,seed+307.0));
   noise=mix(noise,dye,0.35);
 }
 c+=noise*amplitude;`}]},Scanline:function(e){let t=e.palette;if(t?.name!==`nearest`||t.options?.colors?.length)return null;let n=t.options?.levels??256;return!Number.isInteger(n)||n<1||n>256?null:[{args:[e.mode===`DARKEN`?1:e.mode===`RGB_SUBLINES`?2:0,Number(e.visibleScanlines),Number(e.beamMinWidth),Number(e.beamMaxWidth),Number(e.beamStrength),Number(e.gap),Number(e.height),Number(e.intensity),Number(e.lineHeight),Number(e.brightness),n-1],extra:`
 fn rasterBeam(at:f32,sigma:f32)->f32{
   let d=abs(fract(at)-0.5);
   return exp(-0.5*pow(d/max(0.01,sigma),2.0));
 }`,body:`
 let y=f32(p.y);
 if(arg(0)==0.0){
   let linear=pow(c,vec3f(2.4));
   let sigma=mix(arg(2),max(arg(2),arg(3)),sqrt(clamp(lum(linear),0.0,1.0)));
   let pitch=min(arg(1),res.y)/res.y;
   let center=(y+0.5)*pitch;
   let beam=(rasterBeam(center-pitch/3.0,sigma)+rasterBeam(center,sigma)+rasterBeam(center+pitch/3.0,sigma))/3.0;
   c=pow(clamp(linear*mix(1.0,beam,arg(4)),vec3f(0),vec3f(1)),vec3f(1.0/2.4));
 }else if(arg(0)==1.0){
   if(y%arg(5)<arg(6)){c*=arg(7);}
 }else{
   let channel=i32(floor(y/max(1.0,arg(8))))%3;
   let v=floor(c[channel]*255.0*arg(9)+0.5)/255.0;
   c=vec3f(0);
   c[channel]=v;
 }
 if(arg(10)>0.0){c=floor(clamp(c,vec3f(0),vec3f(1))*arg(10)+0.5)/arg(10);}`}]},Polaroid:function(e){return[{args:[Number(e.saturation),Number(e.fadedBlacks),Number(e.warmth),Number(e.grain),Number(e.vignette)],body:`
 let base=c*255.0;
 let y=lum(base);
 c=(y+(base-y)*arg(0))/255.0;
 c+=(arg(1)/255.0)*(1.0-c);
 let before=lum(c);
 c*=1.0+arg(2)*vec3f(0.12,0.035,-0.12);
 let after=lum(c);
 if(after>0.000001){c*=before/after;}
 if(arg(3)>0.0){
   let seed=u32(p.x*31+p.y*997+42)+0x6D2B79F5u;
   var t=(seed^(seed>>15u))*(1u|seed);
   t=((t^(t>>7u))*(61u|t))^t;
   let v=f32(t^(t>>14u))/4294967296.0;
   c+=(v-0.5)*arg(3);
 }
 if(arg(4)>0.0){
   let center=res*0.5;
   let d=length((vec2f(p)-center)/center);
   c*=1.0-arg(4)*d*d*0.5;
 }`}]},"Anime Color Grade":function(e){let t=it(e.look);if(!T[t])return null;let n=t===3?1.35:t===4?1.7:t===7?1.12:1;return[{native:!0,args:[Number(e.blackPoint),Number(e.whitePoint),Number(e.contrast),Number(e.midtoneLift),Number(e.highlightRollOff),n,Number(e.vibrance),Number(e.chromaDensity),t===7?.72:1,Number(e.shadowCool),Number(e.highlightWarm),Number(e.skinProtect),Number(e.mix),t],extra:lt,body:`
 let tint=profiles[u32(arg(13))];
 let y=lum(c);
 let black=arg(0)/255.0;
 let white=max(black+1.0/255.0,arg(1)/255.0);
 var t=clamp((y-black)/(white-black),0.0,1.0);
 t=pow(clamp(0.5+(t-0.5)*(1.0+arg(2)),0.0,1.0),exp(-arg(3)*1.8));
 let shoulder=1.0-pow(max(0.0,1.0-t),1.0/(1.0+arg(4)*0.75));
 t=pow(mix(t,shoulder,arg(4)*0.7),arg(5));
 var base=vec3f(t);
 if(y>0.0001){base=clamp(c*(t/y),vec3f(0),vec3f(1));}
 let shadow=1.0-smoothstep(0.16,0.58,t);
 let high=smoothstep(0.54,0.91,t);
 let mid=max(0.0,1.0-shadow-high);
 let s=max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b));
 let gain=(1.0+arg(6)*(1.0-s)*0.72+arg(7)*s*(1.0-t)*0.38)*arg(8);
 var grade=max(vec3f(0),t+(base-t)*gain);
 grade*=mix(vec3f(1),tint[0],shadow*arg(9));
 grade*=mix(vec3f(1),tint[1],mid*0.7);
 grade*=mix(vec3f(1),tint[2],high*arg(10));
 grade=mix(grade,grade*(t/max(lum(grade),0.0001)),0.68);
 let cr=c.r-y;
 let cb=c.b-y;
 let warm=smoothstep(0.025,0.09,cr)*(1.0-smoothstep(0.3,0.42,cr));
 let blue=smoothstep(-0.3,-0.035,cb)*(1.0-smoothstep(-0.035,0.025,cb));
 let order=smoothstep(0.0,0.055,c.r-c.g)*smoothstep(-0.035,0.05,c.g-c.b);
 grade=mix(grade,base,warm*blue*order*arg(11)*0.78);
 c=mix(c,clamp(grade,vec3f(0),vec3f(1)),arg(12));`}]},Cyanotype:function(e){let t=e.highlightColor,n=e.shadowColor;return!Array.isArray(t)||!Array.isArray(n)||t.length<3||n.length<3?null:[{args:[Number(e.exposure),Number(e.contrast),+!!e.invert,Number(e.blueDensity),Number(e.wash),ue(Number(e.grain)),Number(e.fiberTexture),Number(e.paperTint),...t.slice(0,3).map(e=>e/255),...n.slice(0,3).map(e=>e/255)],extra:ut+`
 fn valueNoise(point:vec2f)->f32{
   let q=floor(point);
   let f=fract(point);
   let v=f*f*(3.0-2.0*f);
   let a=mix(hash21(q),hash21(q+vec2f(1,0)),v.x);
   let b=mix(hash21(q+vec2f(0,1)),hash21(q+1.0),v.x);
   return mix(a,b,v.y);
 }`,body:`
 let pixel=vec2f(f32(p.x),f32(size.y-1-p.y));
 let shifted=clamp(lum(light(c))+arg(0)*0.35,0.0,1.0);
 let signal=clamp((shifted-0.5)*arg(1)+0.5,0.0,1.0);
 var density=select(1.0-signal,signal,arg(2)>0.0)*arg(3);
 density=mix(density,smoothstep(0.07,0.78,density),arg(4)*0.72);
 let mask=4.0*density*(1.0-density);
 density=clamp(density+(hash21(pixel+19.0)-0.5)*arg(5)*mask,0.0,1.0);
 let along=sin(pixel.x*0.12+valueNoise(pixel/29.0)*5.5)*0.5+0.5;
 let across=sin(pixel.y*0.21+valueNoise(pixel.yx/17.0)*4.2)*0.5+0.5;
 let fiber=along*0.65+across*0.35-0.5;
 density=clamp(density+fiber*arg(6)*0.075*mask,0.0,1.0);
 var paper=mix(triple(8),vec3f(0.973,0.953,0.902),arg(7));
 paper*=1.0+fiber*arg(6)*0.04;
 let blue=triple(11)*mix(0.88,1.08,valueNoise(pixel*0.18+7.0));
 c=mix(paper,blue,density);`}]},Infrared:function(e){return[{args:[Number(e.foliageResponse),Number(e.skySuppression),Number(e.falseColor),Number(e.contrast),Number(e.grain),Number(e.intensity)],extra:ut,body:`
 let pixel=vec2f(f32(p.x),f32(size.y-1-p.y));
 let source=light(c);
 let green=max(0.0,source.g-(source.r+source.b)*0.5);
 let sky=smoothstep(0.02,0.3,source.b-max(source.r,source.g));
 var nir=clamp(lum(source)*0.6+source.r*0.25+source.g*0.15+green*1.4*max(0.0,arg(0)),0.0,1.0);
 nir*=1.0-sky*clamp(arg(1),0.0,1.0);
 var film=screen(mix(vec3f(nir),vec3f(nir,source.r,source.g),clamp(arg(2),0.0,1.0)));
 film=clamp((film-0.5)*arg(3)+0.5,vec3f(0),vec3f(1));
 let noise=(hash21(pixel)+hash21(pixel*1.731+19.17)-1.0)*arg(4);
 film=light(clamp(film+noise,vec3f(0),vec3f(1)));
 c=screen(mix(source,film,clamp(arg(5),0.0,1.0)));`}]},LUT:function(e){let t=M[e.preset];return typeof t==`number`?[{body:dt,extra:`
fn hable(x:vec3f)->vec3f {
  return (x*(0.15*x+0.05)+0.004)/(x*(0.15*x+0.5)+0.06)-0.02/0.30;
}
fn chroma(x:vec3f, scale:f32)->vec3f {
  return mix(vec3f(lum(x)),x,scale);
}
fn clip(x:vec3f)->vec3f {
  return clamp(x,vec3f(0),vec3f(1));
}
`,args:[t,Number(e.exposure),Number(e.strength)]}]:null},Binarize(e){let t=e.palette;return t?.name!==`nearest`||!(Number(t.options?.levels)>=2)||t.options?.colors?.length||!(Number(e.thresholdA)<255)?null:E(`c=select(vec3f(0),vec3f(1),working(c)>triple(0));`,Number(e.thresholdR)/255,Number(e.thresholdG)/255,Number(e.thresholdB)/255)},"Bit crush"(e){let t=2**Number(e.bits);return k(t,t,t)},"Chromatic Posterize":e=>k(Number(e.levelsR),Number(e.levelsG),Number(e.levelsB)),"Smooth Posterize"(e){let t=255/(Number(e.levels)-1);return E(`
 let v=c*255.0;
 let center=floor(v/arg(0)+0.5)*arg(0);
 var rgb=center;
 if(arg(1)>=1.0){
   let edge=arg(0)*0.5-arg(1);
   let t=max(vec3f(0),(abs(v-center)-edge)/(2.0*arg(1)));
   let next=clamp(center+sign(v-center)*arg(0),vec3f(0),vec3f(255));
   rgb=center+(next-center)*(t*t*(3.0-2.0*t));
 }
 c=floor(rgb+0.5)/255.0;`,t,t*Number(e.smoothness)*.5)},"Posterize Dither"(e){let t=[e.levelsR,e.levelsG,e.levelsB].map(e=>typeof e==`number`&&Number.isFinite(e)?Math.min(16,Math.max(2,Math.round(e)))-1:3),n=e.matrixSize===`2x2`?2:e.matrixSize===`8x8`?8:4;return E(`
 // The lowest two coordinate bits select a quadrant in the Bayer matrix.
 let side=i32(arg(3));
 var order=0;
 for(var bit=1;bit<side;bit*=2){
   let x=(p.x/bit)%2;
   let y=(p.y/bit)%2;
   order=4*order+2*(x^y)+y;
 }
 let threshold=(f32(order)+0.5)/f32(side*side);
 let steps=triple(0);
 let lower=min(floor(c*steps+0.0001),steps-1.0);
 let a=lower/steps;
 let b=(lower+1.0)/steps;
 var share=c*steps-lower;
 if(params[2]>0.0){
   let l=light(a);
   share=(light(c)-l)/(light(b)-l);
 }
 c=select(a,b,share>=vec3f(threshold));`,...t,n)},"Light Leak"(e,t,n){let r=e.color;return!Array.isArray(r)||r.length<3||!(Number(e.spread)>0)?null:E(`
 let corner=vec2f(arg(3),arg(4));
 let gain=max(0.0,1.0-length(vec2f(p)-corner)/arg(5));
 c=screen(light(c)+light(triple(0)/255.0)*(gain*gain*arg(6)));`,r[0],r[1],r[2],e.position===`TR`||e.position===`BR`?t-1:0,e.position===`BL`||e.position===`BR`?n-1:0,Math.sqrt(t*t+n*n)*Number(e.spread),Number(e.intensity))},"Color balance":e=>E(`
 let l=lum(c)*4.0;
 let low=max(0.0,1.0-l);
 let high=max(0.0,l-3.0);
 c+=(triple(0)*low+triple(3)*(1.0-low-high)+triple(6)*high)*0.01;`,Number(e.shadowR),Number(e.shadowG),Number(e.shadowB),Number(e.midtoneR),Number(e.midtoneG),Number(e.midtoneB),Number(e.highlightR),Number(e.highlightG),Number(e.highlightB)),"Color Pop"(e){if(!(Number(e.softness)>0))return null;let t=Number(e.hueWidth);return E(O+`
 let fade=smoothstep(arg(1),arg(2),distance);
 let gray=floor(lum(c)*255.0+0.5)/255.0;
 c=mix(c,vec3f(gray),arg(3)*fade);`,Number(e.targetHue),t,t+Number(e.softness)*90,Number(e.desaturateOthers))},"Color Threshold":e=>E(O+`
 var sat=0.0;
 if(d>0.0){sat=d/select(hi+lo,2.0-hi-lo,hi+lo>1.0);}
 let outside=max(distance-arg(1),0.0)/max(arg(3)*90.0,0.001);
 let pale=max(arg(2)-sat,0.0)/max(arg(3)*0.3,0.001);
 let keep=(1.0-smoothstep(0.0,1.0,outside))*(1.0-smoothstep(0.0,1.0,pale));
 c=mix(c,vec3f(lum(c)),(1.0-keep)*arg(4));`,Number(e.hueCenter),Number(e.hueRange),Number(e.saturationMin),Number(e.softness),Number(e.mute)),"Color shift":e=>E(D+`
 let h=fract((sector*60.0+arg(0))/360.0);
 let old=d/max(hi,0.00001);
 let boost=select(1.0,smoothstep(0.0,0.15,old),arg(1)>0.0);
 let sat=clamp(old+arg(1)*boost,0.0,1.0);
 let v=clamp(hi+arg(2),0.0,1.0);
 let phases=abs(fract(h+vec3f(0.0,2.0/3.0,1.0/3.0))*6.0-3.0);
 c=v*mix(vec3f(1),clamp(phases-1.0,vec3f(0),vec3f(1)),sat);`,Number(e.hue),Number(e.saturation),Number(e.value)),"Dodge / Burn"(e){let t=Number(e.range),n=Number(e.strength);return t<0||t>255||n<0||n>1?null:E(`
 let l=lum(c);
 let threshold=arg(0);
 var scale=1.0;
 if(l<threshold){scale+=arg(1)*(1.0-l/threshold);}
 if(l>threshold){scale-=arg(2)*(l-threshold)/(1.0-threshold);}
 c=screen(clamp(light(c)*scale,vec3f(0),vec3f(1)));`,t/255,e.mode===`BURN`?0:n,e.mode===`DODGE`?0:n)},"Luma Matte"(e){if(e.backgroundMode===`TRANSPARENT`||!(Number(e.feather)>0))return null;let t=Number(e.threshold),n=Number(e.feather);return E(`
 let l=lum(c*255.0);
 var mask=smoothstep(arg(0),arg(1),l);
 if(arg(2)>0.0){mask=1.0-mask;}
 c=mix(vec3f(arg(3)),c,mask);`,Math.max(0,t-n),Math.min(255,t+n),+!!e.invert,+(e.backgroundMode===`WHITE`))}},A=e=>Array.isArray(e)&&e.length>=3?e.slice(0,3).map(e=>Number(e)/255):[NaN,NaN,NaN],j=e=>t=>{let n=Number(t.cellSize);return!Number.isInteger(n)||n<4||n>64?null:[{args:[n,+!!t.outline,...A(t.outlineColor)],extra:e,body:`
    let cell=cellAt(p);
    var seam=false;
    if(arg(1)>0.0){
      let right=cellAt(min(p+vec2i(1,0),size-1));
      let down=cellAt(min(p+vec2i(0,1),size-1));
      seam=any(right!=cell)||any(down!=cell);
    }
    c=select(sampleAt(centerOf(cell)).rgb,triple(2),seam);`}]},tn=j(`
fn cellAt(pixel:vec2i)->vec2f{
  let pitch=0.5*arg(0);
  let q=vec2f(pixel)-pitch;
  let x=(1.7320508f/3.0*q.x-q.y*(1.0/3.0))/pitch;
  let z=(2.0/3.0*q.y)/pitch;
  let cube=vec3f(x,-x-z,z);
  var cell=floor(cube+0.5);
  let d=abs(cell-cube);
  if(d.x>d.y && d.x>d.z){cell.x=-cell.y-cell.z;}
  else if(d.z>=d.y){cell.z=-cell.x-cell.y;}
  return cell.xz;
}
fn centerOf(cell:vec2f)->vec2i{
  let pitch=0.5*arg(0);
  let center=pitch+vec2f(pitch*1.7320508*(cell.x+cell.y*0.5),pitch*1.5*cell.y);
  return vec2i(floor(center+0.5));
}`),nn=(e,t,n,r)=>{let i=Number(e.cellSize);return i%2==0&&i&i-1?null:tn(e,t,n,r)},rn=j(`
fn cellAt(pixel:vec2i)->vec3i{
  let pitch=i32(arg(0));
  let cell=vec2i(floor(vec2f(pixel)/arg(0)));
  let q=pixel-cell*pitch;
  return vec3i(cell,select(1,2,q.x+q.y>=pitch));
}
fn centerOf(cell:vec3i)->vec2i{
  let pitch=i32(arg(0));
  return cell.xy*pitch+(pitch*cell.z+1)/3;
}`);function C(e,t,n,r,i,a,o,s=``){let c=Math.ceil(e/n),l=c*Math.ceil(t/n),u=l*r*4,d=[n,c,...i];return[{args:d,scratch:u,count:l,prepare:!0,extra:s,body:`
    let cell=vec2i(i32(i)%i32(arg(1)),i32(i)/i32(arg(1)));
    let origin=cell*i32(arg(0));
    `+a},{args:d,scratch:u,native:!0,body:`
    let cell=vec2i(floor(vec2f(p)/arg(0)));
    let slot=u32(cell.y*i32(arg(1))+cell.x);
    let local=p-cell*i32(arg(0));
    `+o}]}const an=(e,t,n)=>{let r=Math.round(Number(e.tileSize)),i=Math.round(Number(e.groutWidth)),a=Number(e.jitter);return!Number.isFinite(r+i)||r<4||r>40||i<1||i>6||a<0||a>1?null:C(t,n,r+i,1,[r,a,...A(e.groutColor)],`
    let extent=min(size-origin,vec2i(i32(arg(2))));
    var sum=vec3u(0);
    for(var y=0;y<extent.y;y++){for(var x=0;x<extent.x;x++){
      let color=src[indexAt(origin+vec2i(x,y))];
      sum+=vec3u(color,color>>8u,color>>16u)&vec3u(255u);
    }}
    var hash=u32(cell.x)*1664525u+u32(cell.y)*1013904223u+42u;
    hash=(hash^(hash>>16u))*2246822519u;
    hash^=hash>>13u;
    let jitter=(f32(hash&0xffffffu)/16777216.0-0.5)*arg(3)*40.0;
    let tone=floor(vec3f(sum)/f32(extent.x*extent.y)+jitter+0.5);
    tmp[i]=pack4x8unorm(vec4f(tone/255.0,1));`,`
    c=select(unpack4x8unorm(tmp[slot]).rgb,triple(4),any(local>=vec2i(i32(arg(2)))));`)},on=(e,t,n)=>{let r=Number(e.stitchSize);return!Number.isInteger(r)||r<4||r>32?null:C(t,n,r,3,[Number(e.gapBetween),...A(e.fabricColor)],`
    var sum=vec3f(0);
    for(var j=0;j<4;j++){for(var k=0;k<4;k++){
      let offset=vec2i((vec2f(f32(k),f32(j))+0.5)*arg(0)*0.25);
      sum+=sampleAt(origin+offset).rgb;
    }}
    tmp[3u*i]=bitcast<u32>(sum.x);
    tmp[3u*i+1u]=bitcast<u32>(sum.y);
    tmp[3u*i+2u]=bitcast<u32>(sum.z);`,`
    let q=vec2f(local);
    c=triple(3);
    if(all(q>=vec2f(arg(2)))&&all(q<vec2f(arg(0)-arg(2)))){
      let d=abs(vec2f(q.x-q.y,q.x+q.y-(arg(0)-1.0)))*0.70710678;
      let r=max(0.6,arg(0)*0.15);
      let coverage=clamp(r-d+0.5,vec2f(0),vec2f(1));
      var shade=vec2f(0.9,1)-0.25*(d/r)*(d/r);
      shade.x*=1.0-0.3*clamp(r+1.5-d.y,0.0,1.0);
      let thread=bitcast<vec3f>(vec3u(tmp[3u*slot],tmp[3u*slot+1u],tmp[3u*slot+2u]))/16.0;
      c=mix(c,thread*max(shade.x,0.0),coverage.x);
      c=mix(c,thread*max(shade.y,0.0),coverage.y);
    }`)},sn=(e,t,n)=>{let r=Number(e.cellSize),i=[`CONSTANT`,`LUMINANCE`,`GRADIENT`].indexOf(String(e.angleMode));return!Number.isInteger(r)||r<8||r>48||i<0||r%8==4||i===2&&r%8!=0?null:C(t,n,r,2,[i,Number(e.baseAngle)*Math.PI/180,...A(e.inkColor),...A(e.paperColor)],`
    var sum=0.0;
    for(var j=0;j<4;j++){for(var k=0;k<4;k++){
      let point=vec2f(origin)+(vec2f(f32(k),f32(j))+0.5)*arg(0)*0.25;
      sum+=luma(point);
    }}
    let lightness=sum/16.0;
    var angle=arg(3);
    if(arg(2)==1.0){angle+=lightness/255.0*1.57079632679;}
    if(arg(2)==2.0){
      let mid=min(res-1.0,vec2f(origin)+arg(0)*0.5);
      let x=vec2f(arg(0)*0.25,0);let y=x.yx;
      let gx=line(mid+x,y)-line(mid-x,y);
      let gy=line(mid+y,x)-line(mid-y,x);
      if(length(vec2f(gx,gy))>0.01){angle+=atan2(gy,gx)+1.57079632679;}
    }
    tmp[i*2u]=bitcast<u32>(lightness/255.0);
    tmp[i*2u+1u]=bitcast<u32>(angle);`,`
    let pair=bitcast<vec2f>(vec2u(tmp[2u*slot],tmp[2u*slot+1u]));
    let d=clamp(1.0-pair.x,0.0,1.0);
    let q=select(vec2f(local)-(arg(0)-1.0)*0.5,vec2f(p),arg(2)==0.0);
    let a=pair.y;
    let normal=vec2f(-sin(a),cos(a));
    let phase=abs(fract(dot(q,normal)/arg(0)+0.5)-0.5)*2.0;
    let aa=1.5/arg(0);
    let coverage=select(1.0-smoothstep(d-aa,d+aa,phase),d,d==0.0||d==1.0);
    c=mix(triple(7),triple(4),coverage);`,`
fn luma(point:vec2f)->f32{
  return lum(sampleAt(vec2i(floor(point+0.5))).rgb)*255.0;
}
fn line(p:vec2f,x:vec2f)->f32{
  return luma(p-x)/255.0+2.0*(luma(p)/255.0)+luma(p+x)/255.0;
}`)},cn=(e,t)=>{let n=Number(e.resolution),r=Number(e.fadeGradient),i=Number(e.dotDensity);if(!Number.isFinite(n)||n<50||n>400||r<0||r>1||i<0||i>1)return null;let a=Math.max(1,Math.round(t/n)),o=e.palette,s=o?.options?.levels;return o?.name!==`nearest`||o.options?.colors?.length||s!==2&&s!==256?null:[{args:[a,r,i,+(s===2)],body:`
    let cell=vec2i(floor(vec2f(p)/arg(0)));
    let q=min(size-1,cell*i32(arg(0))+i32(arg(0))/2);
    let edge=f32(min(q.y,size.y-1-q.y))/max(1.0,res.y-1.0);
    let curl=select(1.0,min(1.0,edge/(arg(1)*0.1+0.05)),arg(1)>0.0);
    let v=sampleAt(q).rgb;
    let l=0.2126*v.r+0.7152*v.g+0.0722*v.b;
    let darkness=(1.0-l)*arg(2)*curl;
    let s=u32(cell.x*31+cell.y*997+42)+0x6D2B79F5u;
    var t=(s^(s>>15u))*(1u|s);
    t=((t^(t>>7u))*(61u|t))^t;
    let random=f32(t^(t>>14u))/4294967296.0;
    var rank=0;
    for(var bit=0u;bit<3u;bit++){
      let x=(cell.x>>bit)&1;
      let y=(cell.y>>bit)&1;
      rank+=((x^y)*2+y)<<(2u*(2u-bit));
    }
    let roll=mix((f32(rank)+0.5)/64.0,random,0.2);
    let fade=1.0-arg(1)*(1.0-curl);
    let ink=vec3f(30,25,35)+(1.0-fade)*vec3f(40,30,20);
    let printed=darkness>roll*0.8;
    c=select(vec3f(248,245,240),ink,printed)/255.0;
    if(arg(3)>0.0){c=select(vec3f(1),vec3f(0),printed);}`}]},ln=e=>[{args:[Number(e.contrast),Number(e.edgeDarken),Number(e.speckle),Number(e.generationLoss)],extra:`
fn tonerNoise(point:vec2i)->f32{
  var v=fract(vec2f(point)*vec2f(443.897,441.423));
  v+=dot(v,v.yx+19.19);
  return fract((v.x+v.y)*v.x);
}
fn luma(q:vec2i)->f32{
  let v=sampleAt(q).rgb;
  return 0.2126*v.r+0.7152*v.g+0.0722*v.b;
}`,body:`
    let x=vec2i(1,0);let y=x.yx;
    let r=i32(1.0+floor(arg(3)*2.0+0.5));
    let v=luma(p);
    let mean=(v+luma(p-r*x)+luma(p+r*x)+luma(p-r*y)+luma(p+r*y))*0.2;
    let softened=mix(v,mean,arg(3)*0.72);
    let dense=clamp(softened+(softened-0.5)*arg(3)*0.18,0.0,1.0);
    let dist=min(1.0,abs(dense*2.0-1.0));
    var tone=clamp(0.5+sign(dense-0.5)*0.5*pow(dist,1.0/max(0.25,arg(0))),0.0,1.0);
    if(arg(1)>0.0&&all(p>vec2i(0))&&all(p<size-1)){
      let a=luma(p-x-y);let b=luma(p+y-x);
      let d=luma(p+x-y);let e=luma(p+x+y);
      let gx=-a-2.0*luma(p-x)-b+d+2.0*luma(p+x)+e;
      let gy=-a-2.0*luma(p-y)-d+b+2.0*luma(p+y)+e;
      tone=max(0.0,tone-length(vec2f(gx,gy))/5.66*arg(1));
    }
    let amt=clamp(arg(2),0.0,1.0);
    let density=1.0-tone;
    if(tonerNoise(p+vec2i(17,31))<amt*0.16*(0.25+0.75*tone)){
      tone-=amt*(0.08+0.34*tonerNoise(p+vec2i(5,97)));
    }
    if(tonerNoise(p+vec2i(73,11))<amt*0.12*(0.2+0.8*density)){
      tone+=amt*(0.06+0.3*tonerNoise(p+vec2i(109,43)));
    }
    c=vec3f(tone);`}],un=e=>[{args:[Number(e.dotSize),Number(e.density),Number(e.burnish),Number(e.burrStrength),Number(e.plateWear),...A(e.inkColor),...A(e.paperColor)],native:!0,extra:`
fn grain(pixel:vec2f)->f32{
  var q=fract(pixel.xyx*0.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
fn rocker(pixel:vec2f,axis:vec2f,offset:f32)->f32{
  let along=dot(pixel,axis)/max(1.0,arg(0));
  let tooth=0.5+0.5*sin(6.2831853*along+offset+0.35*sin(along*1.73+offset*2.0));
  return smoothstep(0.18,0.82,tooth);
}`,body:`
    let x=vec2i(1,0);
    var mean=light(c)*0.4;
    mean+=light(sampleAt(p+x).rgb)*0.15;
    mean+=light(sampleAt(p-x).rgb)*0.15;
    mean+=light(sampleAt(p-x.yx).rgb)*0.15;
    mean+=light(sampleAt(p+x.yx).rgb)*0.15;
    let l=clamp((lum(mean)-0.004)/0.72,0.0,1.0);
    let wear=clamp(arg(4),0.0,1.0);
    var ink=(1.0-pow(l,max(0.05,arg(2))))*clamp(arg(1),0.0,1.0)*(1.0-wear*0.55);
    let pixel=vec2f(f32(p.x),f32(size.y-1-p.y));
    let cell=floor(pixel/(max(1.0,arg(0))*11.0));
    let a=(grain(cell+vec2f(3,7))-0.5)*1.7;
    let b=(grain(cell+vec2f(17,5))-0.5)*1.7;
    var shape=rocker(pixel,vec2f(1,0),0.31+a)+rocker(pixel,vec2f(0,1),1.17+b);
    shape+=rocker(pixel,vec2f(0.7071068),2.03-a);
    shape+=rocker(pixel,vec2f(-0.7071068,0.7071068),2.89-b);
    let burr=arg(3)*(1.0-wear*0.75)*ink*(1.0-ink*0.45);
    ink=clamp(ink+(shape*0.25-0.5)*2.0*burr,0.0,1.0);
    let texture=(grain(pixel*0.37)-0.5)*0.025*(1.0-ink);
    let paper=clamp(light(triple(8))+texture,vec3f(0),vec3f(1));
    c=screen(mix(paper,light(triple(5)),ink));`}],N=`
fn lineCoverage(d:f32,width:f32)->f32{
  if(width<=0.0){return 0.0;}
  return clamp((width-abs(d))/0.75+0.5,0.0,1.0);
}
fn ruled(point:f32,spacing:f32,fill:f32)->f32{
  let m=point-spacing*floor(point/spacing);
  return lineCoverage(min(m,spacing-m),0.25*fill*spacing);
}
fn printLuma(v:vec3f)->f32{
  return clamp(0.2126*v.r+0.7152*v.g+0.0722*v.b,0.0,1.0);
}
fn darkness(v:vec3f)->f32{return 1.0-printLuma(v);}
fn formLuma(p:vec2i,step:f32)->f32{
  let taps=array<f32,3>(6.0,4.0,1.0);
  var sum=0.0;
  for(var y=-2;y<=2;y++){for(var x=-2;x<=2;x++){
    let q=p+vec2i(floor(vec2f(f32(x),f32(y))*step*0.75+0.5));
    sum+=printLuma(sampleAt(q).rgb)*(taps[abs(x)]*taps[abs(y)]);
  }}
  return sum/256.0;
}`,dn={Engraving:e=>{let t=Number(e.lineSpacing),n=Number(e.angle);return t<2||t>12||n<0||n>180?null:[{args:[t,n*Math.PI/180,...A(e.inkColor),...A(e.paperColor)],extra:N,body:`
    let step=arg(0);
    let bend=formLuma(p,step)*step*2.0;
    let axis=vec2f(cos(arg(1)),sin(arg(1)));
    let q=vec2f(dot(vec2f(p),vec2f(-axis.y,axis.x)),dot(vec2f(p),axis))+bend;
    let tone=darkness(c);
    let a=ruled(q.x,step,clamp(tone/0.55,0.0,1.0));
    let b=ruled(q.y,step,clamp((tone-0.4)/0.4,0.0,1.0));
    let d=q-step*floor(q/step)-step*0.5;
    let radius=clamp((tone-0.72)/0.28,0.0,1.0)*step*0.32;
    let spot=lineCoverage(length(d),radius);
    c=mix(triple(5),triple(2),1.0-(1.0-a)*(1.0-b)*(1.0-spot));`}]},Woodcut:e=>[{args:[Math.max(2,Number(e.lineWeight)+2),Number(e.threshold),Number(e.edgeStrength),...A(e.inkColor),...A(e.paperColor)],native:!0,extra:N,body:`
    var magnitude=0.0;
    let dx=vec2i(1,0);
    let dy=dx.yx;
    if(arg(2)>0.0){
      for(var y=-1;y<=1;y++){for(var x=-1;x<=1;x++){
        let q=p+vec2i(x,y);
        let gx=printLuma(sampleAt(q+dx).rgb)-printLuma(sampleAt(q-dx).rgb);
        let gy=printLuma(sampleAt(q+dy).rgb)-printLuma(sampleAt(q-dy).rgb);
        magnitude+=length(vec2f(gx,gy));
      }}
    }
    let edge=clamp((magnitude/9.0*255.0*arg(2)-18.0)/40.0,0.0,1.0);
    var ink=1.0;
    if(edge<1.0){
      let step=arg(0);
      let proj=dot(vec2f(p),vec2f(-0.2588,0.9659))+formLuma(p,step)*step*3.0;
      let tone=clamp(printLuma(c)/(2.0*clamp(arg(1)/255.0,0.02,0.98)),0.0,1.0);
      ink=max(1.0-ruled(proj,step,2.0*tone),edge);
    }
    c=mix(triple(6),triple(3),ink);`}],Crosshatch:e=>{let t=Number(e.density),n=Number(e.angle1)*Math.PI/180,r=Number(e.angle2)*Math.PI/180;if(t<2||t>20||n<0||r<0||n>Math.PI||r>Math.PI)return null;let i=(n+r)/2,a=[n,r,i,i+Math.PI/2].flatMap(e=>[-Math.sin(e),Math.cos(e)]);return[{args:[t,...A(e.inkColor),...A(e.paperColor),...a],extra:N,body:`
    let d=darkness(c)*4.0;
    var ink=0.0;
    for(var k=0u;k<4u;k++){
      let fill=clamp(d-f32(k),0.0,1.0);
      if(fill>0.0){
        let direction=vec2f(arg(7u+2u*k),arg(8u+2u*k));
        let amount=ruled(dot(vec2f(p),direction),arg(0),fill);
        ink=1.0-(1.0-ink)*(1.0-amount);
      }
    }
    c=mix(triple(4),triple(1),ink);`}]},"Thermal Printer":cn,Photocopier:ln,Mezzotint:un,"Hex Pixelate":nn,"Triangle Pixelate":rn,"Mosaic Tile":an,"Cross Stitch":on,"Halftone Line":sn},er=e=>{let t=[`RED_CYAN`,`RED_GREEN`,`MAGENTA_GREEN`,`YELLOW_BLUE`].indexOf(String(e.mode)),n=[`LUMINANCE`,`EDGE`,`CONSTANT`].indexOf(String(e.depthSource));return t<0||n<0?null:[{native:!0,args:[t,n,Number(e.strength),Number(e.convergence)],extra:`
fn lumaAt(p:vec2i)->f32{
  let v=sampleAt(p).rgb;
  return v.r*0.2126+v.g*0.7152+v.b*0.0722;
}
fn line(p:vec2i,axis:vec2i)->f32{
  return lumaAt(p-axis)+2.0*lumaAt(p)+lumaAt(p+axis);
}`,body:`
    var depth=lumaAt(p);
    if(arg(1)==1.0){
      let x=vec2i(1,0);let y=vec2i(0,1);
      let gradient=vec2f(line(p+x,y)-line(p-x,y),line(p+y,x)-line(p-y,x));
      depth=length(gradient);
    }else if(arg(1)==2.0){depth=1.0;}
    let disparity=vec2f((clamp(depth,0.0,1.0)-arg(3))*arg(2)*0.5,0.0);
    let left=light(interpolateAt(vec2f(p)-disparity).rgb);
    let right=light(interpolateAt(vec2f(p)+disparity).rgb);
    if(arg(0)==0.0){
      c=vec3f(
        dot(vec3f(0.4561,0.500484,0.176381),left)+dot(vec3f(-0.0434706,-0.0879388,-0.00155529),right),
        dot(vec3f(-0.0400822,-0.0378246,-0.0157589),left)+dot(vec3f(0.378476,0.73364,-0.0184503),right),
        dot(vec3f(-0.0152161,-0.0205971,-0.00546856),left)+dot(vec3f(-0.0721527,-0.112961,1.2264),right));
    }else{
      let a=lum(left);let b=lum(right);
      c=vec3f(a,b,0.0);
      if(arg(0)==2.0){c.b=a;}
      if(arg(0)==3.0){c=vec3f(a,a,b);}
    }
    c=screen(clamp(c,vec3f(0),vec3f(1)));`}]},tr=e=>{let t=[`STRIPE`,`PENTILE`,`DIAMOND`].indexOf(String(e.subpixelLayout)),n=Math.round(Number(e.pixelSize));return t<0||n<4||n>24?null:[{args:[t,n,Number(e.brightness),Number(e.gapDarkness)],body:`
    let pitch=i32(arg(1));let cell=p/pitch;
    let source=sampleAt(cell*pitch+pitch/2).rgb*arg(2);
    let f=vec2f(p%pitch)/arg(1);
    var channel=-1;
    if(arg(0)==0.0){
      let x=f.x*3.0;
      if(f.y>=0.06&&f.y<=0.94&&fract(x)>=0.06&&fract(x)<=0.94){channel=i32(x);}
    }else if(arg(0)==1.0){
      if(all(f>=vec2f(0.06))&&all(f<=vec2f(0.94))&&abs(f.x-0.5)>=0.05){
         channel=select((cell.x+cell.y)%2*2,1,f.x>=0.5);
      }
    }else{
      let q=abs(f-0.5);
      if(q.x+abs(q.y-0.25)<=0.18){channel=1;}
      else if(q.y+abs(q.x-0.25)<=0.22){channel=select(0,2,f.x>0.5);}
    }
    c=vec3f(0.12*(1.0-arg(3)));
    if(channel>=0){c=vec3f(0);c[channel]=source[channel];}`}]},nr=e=>{let t=Math.round(Number(e.dotSize)),n=Math.round(Number(e.spacing));return t<2||t>12||n<1||n>8?null:[{args:[t+n,t*.5,Number(e.inkDensity),...A(e.inkColor),...A(e.paperColor)],extra:`
fn bayer4(cell:vec2i)->f32{
  let ranks=array<i32,16>(0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
  return (f32(ranks[(cell.y&3)*4+(cell.x&3)])+0.5)/16.0;
}`,body:`
    let cell=p/i32(arg(0));let origin=vec2f(cell)*arg(0);
    var sum=0.0;
    for(var y=0;y<4;y++){for(var x=0;x<4;x++){
      let point=origin+(vec2f(f32(x),f32(y))+0.5)*arg(0)*0.25;
      let v=sampleAt(vec2i(point)).rgb;
      sum+=v.r*0.2126+v.g*0.7152+v.b*0.0722;
    }}
    let density=(1.0-sum/16.0)*arg(2);
    let d=length(pos-origin-arg(0)*0.5);
    let coverage=select(0.0,1.0-smoothstep(arg(1)-0.5,arg(1)+0.5,d),density>=bayer4(cell));
    c=mix(triple(6),triple(3),coverage);`}]},at=(e,t,n,r)=>{let i=Number(e.bloomRadius);if(!Number.isInteger(i)||i<0||i>8)return null;let a=[Number(e.gain),i,Number(e.bloomStrength),Number(e.grain),Number(e.vignette),(r*7919+31337)%1e6*.001],o=t*n*4;return[{args:a,scratch:o,prepare:!0,body:`
     var sum=0.0;
     let r=i32(arg(1));
     for(var j=-r;j<=r;j++){
       let v=sampleAt(p+vec2i(j,0)).rgb;
       let l=v.r*0.2126+v.g*0.7152+v.b*0.0722;
       let k=floor((1.0-exp(-l*arg(0)))*255.0+0.5)/255.0;
       sum+=max(0.0,k-0.6);
     }
     let value=floor((1.0-exp(-lum(c)*arg(0)))*255.0+0.5);
     let glow=select(0.0,floor(sum/f32(2*r+1)*255.0+0.5),r>0);
     tmp[i]=u32(value)+256u*u32(glow);`},{args:a,scratch:o,extra:`
fn noise(point:vec2f,seed:f32)->f32{
  var t=fract(point*vec2f(443.897,441.423)+seed);
  t+=dot(t,t.yx+19.19);
  return fract((t.x+t.y)*t.x);
}`,body:`
     var sum=0.0;
     let r=i32(arg(1));
     for(var j=-r;j<=r;j++){
       sum+=unpack4x8unorm(tmp[indexAt(p+vec2i(0,j))]).g;
     }
     let glow=floor(sum/f32(2*r+1)*255.0+0.5)/255.0;
     var v=clamp(unpack4x8unorm(tmp[i]).r+glow*arg(2),0.0,1.0);
     if(arg(3)>0.0){
       let amplitude=arg(3)*(0.018+0.19*sqrt(v));
       let delta=noise(vec2f(p),arg(5))+noise(vec2f(p+vec2i(37,71)),arg(5)+19.0)-1.0;
       v+=delta*amplitude;
     }
     if(arg(4)>0.0){
       let d=length((vec2f(p)-res*0.5)/(min(res.x,res.y)*0.5));
       let edge=1.0-arg(4)*0.3;
       let fade=1.0-clamp((d-edge)/(1.0-edge+0.001),0.0,1.0);
       v=select(v*fade*fade,0.0,d>1.0);
     }
     c=vec3f(20.0/255.0,1.0,20.0/255.0)*clamp(v,0.0,1.0);`}]},ir=(e,t,n,r)=>{let i=ct[String(e.colormap)];return Array.isArray(i)?[{args:[Number(e.level),Number(e.span),Number(e.contrast),Number(e.sensorWidth),Number(e.noiseAmount),Number(e.fixedPatternNoise),r%256*7919+31337,+!!e.crosshair,i.length-1,...i.flat().map(e=>e/255)],extra:`
fn temperature(point:vec2f,seed:f32)->f32{
  return fract(sin(dot(point,vec2f(12.9898,78.233))+seed)*43758.5453);
}
fn visibleLuma(pixel:vec2f)->f32{
  let q=vec2i(floor(pixel));
  return lum(sampleAt(vec2i(q.x,dims().y-1-q.y)).rgb);
}
fn gradient(t:f32)->vec3f{
  let f=clamp(t,0.0,1.0)*arg(8);
  let j=u32(f);
  if(f>=arg(8)){return triple(9u+3u*j);}
  return mix(triple(9u+3u*j),triple(12u+3u*j),fract(f));
}`,body:`
    let xy=vec2f(f32(p.x),f32(size.y-1-p.y));
    let pitch=max(1.0,res.x/max(1.0,arg(3)));
    let cell=floor(xy/pitch);
    let center=(cell+0.5)*pitch;
    let offset=vec2f(pitch*0.27);
    let skew=offset*vec2f(-1,1);
    var l=visibleLuma(center)*0.4;
    l+=visibleLuma(center+offset)*0.15;
    l+=visibleLuma(center+skew)*0.15;
    l+=visibleLuma(center-skew)*0.15;
    l+=visibleLuma(center-offset)*0.15;
    let span=max(0.01,arg(1));
    let temp=((l-(arg(0)-span*0.5))/span-0.5)*arg(2)+0.5;
    let noise=(temperature(cell,9.17)-0.5)*arg(5)+(temperature(cell,arg(6))-0.5)*arg(4);
    c=gradient(temp+noise);
    if(arg(7)>0.0){
      let d=abs(xy-floor(res*0.5));let length=floor(min(res.x,res.y)*0.04);
      let gap=max(2.0,floor(length*0.4));
      let dist=max(d.x,d.y);
      if(min(d.x,d.y)<0.5&&dist>=gap&&dist<=gap+length){c=gradient(0.85);}
    }`}]:null},ar={...dn,"Thermal camera":ir,"Night vision":at,Anaglyph:er,"LCD Display":tr,"Dot Matrix":nr},P=e=>Number(e)*Math.PI/180,F=(e,...t)=>[{body:e,args:t,native:!0}],I=`
fn warpAt(point:vec2f, singleAxis:bool)->vec4f{
  let scaled=fract(point)*256.0;
  let nearest=round(scaled);
  let tied=abs(scaled-nearest)>vec2f(0.45);
  var weights=nearest;
  if(singleAxis||all(tied)){weights=select(nearest,scaled,tied);}
  return filtered(interpolate(vec2i(floor(point)),weights/256.0));
}`,L=(e,...t)=>[{body:e,args:t,native:!0,extra:I}],R=(e,t,n)=>[t*Number(e.centerX),n*Number(e.centerY)],or=(e,t)=>L(`
    let origin=res*vec2f(arg(0),arg(1));
    let r=arg(2)*max(res.x,res.y)*0.5;
    let d=vec2f(p)-origin;
    let dist=length(d);
    if(r>=1.0 && dist>0.0 && dist<r){
      let scale=pow(dist/r,arg(3))*r/dist;
      c=warpAt(origin+d*scale,false).rgb;
    }`,Number(e.centerX),Number(e.centerY),Number(e.radius),t),sr={Caustics:(e,t,n,r)=>!Array.isArray(e.tint)||e.tint.length<3?null:[{args:[Number(e.scale),Number(e.ior),Number(e.intensity),Number(e.shadow),...e.tint.slice(0,3).map(e=>Number(e)/255),r*.05%(Math.PI*2)],extra:I+`
fn lumaAt(p:vec2i)->f32{
  let v=sampleAt(p).rgb;
  return v.r*0.2126+v.g*0.7152+v.b*0.0722;
}
fn gradient(p:vec2i,n:i32)->vec2f{
  let x=vec2i(n,0);let y=x.yx;
  return vec2f(lumaAt(p+x)-lumaAt(p-x),lumaAt(p+y)-lumaAt(p-y));
}`,body:`
    let warp=-(gradient(p,1)+gradient(p,4)*0.6)*arg(1)*arg(0);
    let base=warpAt(vec2f(p)+warp,false).rgb;
    let center=lumaAt(p);
    let x=vec2i(6,0);
    let div=(lumaAt(p+x)-center)-(center-lumaAt(p-x))
           +(lumaAt(p+x.yx)-center)-(center-lumaAt(p-x.yx));
    let rawFocus=-div*arg(1)*5.0;
    let focus=rawFocus/(1.0+abs(rawFocus));
    let uv=pos/res;
    let shimmer=0.5+0.5*sin(arg(7)+(uv.x+1.0-uv.y)*20.0);
    let shine=mix(triple(4),vec3f(1),0.4+shimmer*0.2);
    c=select(base*(1.0+focus*arg(3)*0.75),base+shine*focus*arg(2),focus>0.0);`}],Droste:e=>{let t=Number(e.rInner),n=Number(e.rOuter),r=Math.max(1,Math.min(t,n));return[{args:[r,Math.max(r*1.1,t,n),Number(e.twist),P(e.angle)],extra:I,body:`
    let origin=res*0.5;
    let d=vec2f(p)-origin;
    // Preserve the center sample, where atan2(0,0) is undefined.
    if(any(d!=vec2f(0))){
      let r=log(sqrt(d.x*d.x+d.y*d.y));
      let angle=atan2(d.y,d.x)+arg(2)*r+arg(3);
      let base=log(arg(0));
      let span=log(arg(1))-base;
      let step=r-base;
      let wrapped=exp(base+(step-span*floor(step/span)));
      let q=clamp(origin+wrapped*vec2f(cos(angle),sin(angle)),vec2f(0),res-1.0);
      c=warpAt(q,false).rgb;
    }`}]},Facet:function(e,t,n){let r=Math.round(Number(e.facetSize)),i=Math.round(Number(e.seed)),a=Number(e.jitter),o=Math.round(Number(e.seamWidth));if(!Number.isFinite(r)||r<6||r>64||i<0||i>9999||a<0||a>1||!Array.isArray(e.lineColor)||e.lineColor.length<3||![`AVERAGE`,`CENTER`].includes(String(e.fillMode)))return null;let s=e.fillMode===`CENTER`?0:Math.round(r/2),c=Math.floor(t/r)+3,l=c*(Math.floor(n/r)+4),u=l*12;if(l>t*n)return null;let d=[r,i||1,a,s,c,o,...e.lineColor.slice(0,3).map(e=>Number(e)/255)];return[{args:d,scratch:u,count:l,prepare:!0,extra:`
fn variation(cell:vec2i,axis:u32)->f32{
  let q=vec2u(cell+1024);
  var hash=u32(arg(1))+q.x*374761393u+q.y*668265263u+axis*0xC2B2AE35u;
  hash=(hash^(hash>>13u))*1274126177u;
  return f32(hash^(hash>>16u))/4294967296.0;
}`,body:`
    let cols=i32(arg(4));
    let cell=vec2i(i32(i)%cols,i32(i)/cols)-vec2i(1,2);
    let shift=(vec2f(variation(cell,0u),variation(cell,1u))-0.5)*arg(0)*arg(2);
    let point=(vec2f(cell)+0.5)*arg(0)+shift;
    let uv=(clamp(point,vec2f(0),res-1.0)+0.5)/res;
    let sample=vec2i(vec2f(uv.x,1.0-uv.y)*res);
    let center=vec2i(sample.x,size.y-1-sample.y);
    let radius=i32(arg(3));
    var color=src[indexAt(center)];
    if(radius>0){
      var sum=vec3u(0);
      let width=u32(2*radius+1);
      for(var y=-radius;y<=radius;y++){
        var row=vec3u(0);
        for(var x=-radius;x<=radius;x++){
          let pixel=src[indexAt(center+vec2i(x,y))];
          row+=vec3u(pixel,pixel>>8u,pixel>>16u)&vec3u(255u);
        }
        sum+=(row+u32(radius))/width;
      }
      let mean=(sum+u32(radius))/width;
      color=mean.x|(mean.y<<8u)|(mean.z<<16u)|0xff000000u;
    }
    tmp[3u*i]=bitcast<u32>(point.x);
    tmp[3u*i+1u]=bitcast<u32>(point.y);
    tmp[3u*i+2u]=color;`},{args:d,scratch:u,native:!0,extra:`
fn tile(q:vec2i)->vec2u{
  let here=vec2i(floor(vec2f(q)/arg(0)))+vec2i(0,1);
  var first=1e30;var second=1e30;var slot=0u;
  for(var y=0;y<3;y++){for(var x=0;x<3;x++){
    let n=u32((here.y+y)*i32(arg(4))+here.x+x)*3u;
    let point=bitcast<vec2f>(vec2u(tmp[n],tmp[n+1u]));
    let d=vec2f(q)-point;
    let dist=d.x*d.x+d.y*d.y;
    if(dist<first){second=first;first=dist;slot=n;}
    else if(dist<second){second=dist;}
  }}
  return vec2u(slot,bitcast<u32>((sqrt(second)-sqrt(first))*0.5));
}`,body:`
    let best=tile(p);
    c=unpack4x8unorm(tmp[best.x+2u]).rgb;
    let d=bitcast<f32>(best.y);
    if(arg(5)>0.0){
      // fwidth pairs rows from the bottom of the GL framebuffer.
      let dx=bitcast<f32>(tile(p^vec2i(1,0)).y);
      let dy=bitcast<f32>(tile(vec2i(p.x,size.y-1-((size.y-1-p.y)^1))).y);
      let aa=max(abs(dx-d)+abs(dy-d),0.5);
      c=mix(c,triple(6),1.0-smoothstep(arg(5)-aa,arg(5)+aa,d));
    }`}]},Lenticular:e=>{let t=P(e.angle);return[{args:[Math.max(1,Number(e.stripWidth)),Math.cos(t),Math.sin(t),Math.max(-1,Math.min(1,Number(e.viewAngle))),Math.max(2,Math.min(12,Math.round(Number(e.viewCount)))),Math.max(0,Math.min(24,Number(e.parallax))),Math.max(0,Math.min(.5,Number(e.crosstalk))),Math.max(0,Math.min(1,Number(e.lensStrength)))],native:!0,extra:`
fn viewPosition(slot:f32)->f32{return slot/(arg(4)-1.0)*2.0-1.0;}
fn view(q:vec2f)->vec3f{
  // Keep the UV clamp after the Y flip to preserve nearest-sample ties.
  let r=vec2f(dims());
  let uv=(clamp(q,vec2f(0),r-1.0)+0.5)/r;
  let at=vec2i(clamp(vec2f(uv.x,1.0-uv.y),vec2f(0),vec2f(1))*r);
  return sampleAt(vec2i(at.x,dims().y-1-at.y)).rgb;
}`,body:`
    let point=vec2f(p);
    let dir=vec2f(arg(1),arg(2));
    let phase=fract(dot(point,dir)/arg(0));
    let views=arg(4);
    let slot=min(views-1.0,floor(fract(phase+arg(3)*0.5)*views));
    let depth=0.2126*c.r+0.7152*c.g+0.0722*c.b;
    let scale=0.25+depth*0.75;
    let selected=view(point+dir*(viewPosition(slot)*arg(5)*scale));
    let prev=view(point+dir*viewPosition(max(0.0,slot-1.0))*arg(5)*scale);
    let next=view(point+dir*viewPosition(min(views-1.0,slot+1.0))*arg(5)*scale);
    let lens=phase*2.0-1.0;
    let shine=pow(max(0.0,1.0-lens*lens),12.0);
    c=mix(selected,0.5*(prev+next),arg(6))*(1.0-arg(7)*0.16*lens*lens+arg(7)*0.05*shine);`}]},Pinch:(e,t,n)=>{let[r,i]=R(e,t,n),a=Math.hypot(Math.round(r)-r,Math.round(i)-i);return Number(e.strength)>.75&&a>0&&a<.5?null:or(e,1-Number(e.strength))},Spherize:e=>{let t=Number(e.strength);return or(e,t>0?1+t:1/(1-t))},Swirl:(e,t,n)=>F(`
    let origin=vec2f(arg(0),arg(1));
    let d=vec2f(p)-origin;
    let dist=length(d);
    if(dist<arg(2)){
      let t=1.0-dist/arg(2);
      let a=arg(3)*t*t;
      let q=d*cos(a)+vec2f(-d.y,d.x)*sin(a);
      c=interpolateAt(origin+q).rgb;
    }`,...R(e,t,n),Math.max(t,n)*Number(e.radius),P(e.angle)),Wave:e=>F(`
    let drive=select(vec2f(p.yx),vec2f(f32(p.x+p.y)),arg(6)>0.0);
    let phase=drive*vec2f(arg(0),arg(1))+vec2f(arg(2),arg(3));
    let offset=sin(phase)*vec2f(arg(4),arg(5));
    c=bilinear(vec2f(p)+offset).rgb;`,Number(e.frequencyX),Number(e.frequencyY),Number(e.phaseX),Number(e.phaseY),Number(e.amplitudeX),Number(e.amplitudeY),+!!e.diagonal),"Lens distortion":e=>{let t=Number(e.k1),n=Number(e.k2);return n<0||t<0&&n<t*t?null:L(`
      let k1=arg(0);let k2=arg(1);let zoom=arg(2);
      let origin=(res-1.0)*0.5;
      let norm=2.0/max(res.x,res.y);
      let d=(vec2f(p)-origin)*norm/zoom;
      let dist=length(d);
      var lo=0.0;var hi=1000.0;var r=dist;
      for(var n=0;n<12;n++){
        let r2=r*r; let r4=r2*r2;
        let f=r*(1.0+k1*r2+k2*r4)-dist;
        if(abs(f)<1e-6){break;}
        if(f>0.0){hi=r;}else{lo=r;}
        let next=r-f/(1.0+3.0*k1*r2+5.0*k2*r4);
        r=select((lo+hi)*0.5,next,next>lo && next<hi);
      }
      let q=origin+d*(r/max(dist,1e-12))/norm;
      let edge=min(q,res-1.0-q);
      let visible=clamp(min(edge.x,edge.y)+1.0,0.0,1.0);
      c=warpAt(q,true).rgb*visible;`,t,n,Number(e.zoom))},Stretch:(e,t,n)=>F(`
    let origin=vec2f(arg(0),arg(1));
    let q=origin+(vec2f(p)-origin)*vec2f(arg(2),arg(3));
    c=select(bilinear(q).rgb,vec3f(0),any(q<vec2f(0))||any(q>=res));`,...R(e,t,n),1/Number(e.scaleX),1/Number(e.scaleY)),Ripple:(e,t,n)=>{let[r,i]=R(e,t,n).map(Math.fround),a=Math.hypot(Math.max(r,t-r),Math.max(i,n-i));if(2*Math.PI*a*Number(e.amplitude)/Number(e.wavelength)>16384)return null;for(let e of[Math.floor(r),Math.ceil(r)])for(let t of[Math.floor(i),Math.ceil(i)]){let n=Math.hypot(e-r,t-i);if(n!==1&&Math.abs(n-1)<1e-4)return null}return L(`
    let d=vec2f(p)-vec2f(arg(0),arg(1));
    let dist=length(d);
    if(dist>=1.0){
      let offset=sin(dist*6.28318530718/arg(2))*arg(3);
      c=warpAt(vec2f(p)+d/dist*offset,false).rgb;
    }`,r,i,Number(e.wavelength),Number(e.amplitude))},"Scanline Warp":(e,t,n,r)=>{let i=P(e.phase)+r*.2;return(Math.abs(i)+2*Math.PI*Number(e.frequency))*Number(e.amplitude)>16384?null:F(`
    let offset=arg(0)*sin(f32(p.y)*arg(1)*6.28318530718/res.y+arg(2));
    let x=f32(p.x)+offset;
    let q=vec2i(i32(floor(x)),p.y);
    c=mix(sampleAt(q).rgb,sampleAt(q+vec2i(1,0)).rgb,fract(x));`,Number(e.amplitude),Number(e.frequency),i)},"Rhythmic Wobble":(e,t,n,r)=>{let i=r*Number(e.frequency)*.14,a=i+.37,o=i+1.91,s=i+2.73,c=(Math.sin(s)+Math.cos(s*1.87)*.45)*P(e.rotation);return L(`
      let origin=(res-1.0)*0.5;
      let d=(vec2f(p)-origin)/arg(0);
      let q=vec2f(origin.x+d.x*arg(1)-d.y*arg(2)+arg(3),origin.y+d.x*arg(2)+d.y*arg(1)+arg(4));
      c=warpAt(q,true).rgb;`,1+Math.sin(i+4.12)*Number(e.zoomJitter),Math.cos(c),Math.sin(c),(Math.sin(a)+Math.sin(a*2.31)*.35)*Number(e.amountX),(Math.cos(o)+Math.sin(o*1.73)*.35)*Number(e.amountY))},Möbius:(e,t,n)=>{let r=Math.hypot(Number(e.cRe),Number(e.cIm));return Math.hypot(Number(e.dRe),Number(e.dIm))-r*Math.hypot(t,n)/Math.min(t,n)<.1?null:L(`
    let scale=min(res.x,res.y)*0.5;
    let origin=res*0.5;
    let z=(vec2f(p)-origin)/scale;
    let iz=vec2f(-z.y,z.x);
    let num=z*arg(0)+iz*arg(1)+vec2f(arg(2),arg(3));
    let den=z*arg(4)+iz*arg(5)+vec2f(arg(6),arg(7));
    let point=vec2f(dot(num,den),dot(num,vec2f(-den.y,den.x)))/max(dot(den,den),1e-8);
    c=warpAt(clamp(point*scale+origin,vec2f(0),res-1.0),false).rgb;`,...[e.aRe,e.aIm,e.bRe,e.bIm,e.cRe,e.cIm,e.dRe,e.dIm].map(Number))},Transform:e=>{let t=[`Mirror`,`Repeat`,`Stretch`].indexOf(String(e.edges));return t<0?null:F(`
      let angle=-radians(arg(0));
      let d=pos-res*(0.5+vec2f(arg(1),arg(2)));
      let q=d*cos(angle)+vec2f(-d.y,d.x)*sin(angle);
      var uv=q/(res*max(vec2f(0.001),arg(3)*vec2f(arg(4),arg(5))))+0.5;
      if(arg(6)==0.0){uv=1.0-abs(fract(uv*0.5)*2.0-1.0);}
      if(arg(6)==1.0){uv=fract(uv);}
      c=bilinear(uv*res-0.5).rgb;`,Number(e.angle),Number(e.panX),Number(e.panY),Number(e.zoom),Number(e.scaleX),Number(e.scaleY),t)},"Polar Transform":(e,t,n)=>e.interpolation===`BILINEAR`?L(`
      let origin=vec2f(arg(0),arg(1));
      let tau=6.28318530718;let angle=arg(2);let radius=arg(3);
      if(arg(4)>0.0){
        let uv=vec2f(p)/max(vec2f(1),res-1.0);
        let theta=uv.x*tau+angle;
        c=warpAt(origin+vec2f(cos(theta),sin(theta))*uv.y*radius,true).rgb;
      }else{
        let d=vec2f(p)-origin;
        let r=length(d);
        var theta=0.0;
        if(r>0.0){
          theta=atan2(d.y,d.x)-angle;
          if(theta<0.0){theta+=tau;}
        }
        c=select(warpAt(vec2f(theta/tau,r/radius)*(res-1.0),true).rgb,vec3f(0),r>radius);
      }`,...R(e,t,n),P(e.angle),Math.max(1,Math.min(t,n)*.5),+(e.mode===`POLAR_TO_RECT`)):null,Displace:e=>e.warpSource!==`RAW`||![`X`,`Y`,`BOTH`].includes(String(e.direction))?null:L(`
      let offset=(0.2126*c.r+0.7152*c.g+0.0722*c.b-0.5)*arg(0);
      c=warpAt(vec2f(p)+offset*vec2f(arg(1),arg(2)),false).rgb;`,Number(e.strength),+(e.direction!==`Y`),+(e.direction!==`X`)),"Displacement Map XY":(e,t,n)=>{let r=Number(e.blurRadius);if(!Number.isInteger(r)||r<0||r>20)return null;let i=[Number(e.channelX),Number(e.channelY)];if(i.some(e=>!Number.isInteger(e)||e<0||e>2))return null;let a=[Number(e.strength),...i,r],o=`
      let offset=(vec2f(map[u32(arg(1))],map[u32(arg(2))])-0.5)*arg(0)*2.0;
      c=interpolateAt(vec2f(p)+offset).rgb;`;if(!r)return[{body:`let map=c;`+o,args:a}];let s=t*n*4;return[{args:a,scratch:s,prepare:!0,body:`
        let r=i32(arg(3));var sum=vec3f(0);
        for(var j=-r;j<=r;j++){sum+=sampleAt(p+vec2i(j,0)).rgb;}
        tmp[i]=pack4x8unorm(vec4f(sum/f32(2*r+1),1));`},{args:a,scratch:s,body:`
        let r=i32(arg(3));var sum=vec3f(0);
        for(var j=-r;j<=r;j++){
          sum+=unpack4x8unorm(tmp[indexAt(vec2i(p.x,size.y-1-p.y+j))]).rgb;
        }
        let map=rounded(sum/f32(2*r+1));`+o}]},"Wallpaper Tiling":(e,t,n)=>{let r=[`P1`,`P2`,`PMM`,`P4M`].indexOf(String(e.group));return r<0?null:F(`
      let d=vec2f(p)-vec2f(arg(0),arg(1));
      let q=d*cos(arg(2))+vec2f(-d.y,d.x)*sin(arg(2));
      let s=arg(3);
      var tile=fract(q/(2.0*s))*2.0*s;
      if(arg(4)==0.0){tile=fract(q/s)*s;}
      else if(arg(4)==1.0){
        tile.y=fract(q.y/s)*s;
        if(tile.x>=s){tile=vec2f(2.0*s,s)-tile;}
      }else{
        tile=s-abs(tile-s);
        if(arg(4)==3.0 && tile.y>tile.x){tile=tile.yx;}
      }
      c=bilinear(tile*(res/s)).rgb;`,...R(e,t,n),P(e.angle),Math.max(4,Number(e.cellSize)),r)},Zigzag:e=>{let t=P(e.angle);return F(`
      let d=vec2f(p);
      let normal=d.x*arg(1)-d.y*arg(0);
      let along=d.x*arg(0)+d.y*arg(1);
      let spacing=arg(2);let amplitude=arg(3);let period=2.0*spacing;
      let saw=1.0-abs(fract(along/period)*2.0-1.0);
      let offset=normal-floor(normal/spacing+0.5)*spacing;
      let dist=abs(offset+saw*amplitude-amplitude*0.5);
      let thickness=(1.0-lum(c))*spacing*0.8;
      let slope=amplitude/spacing;
      let ink=clamp((thickness*0.5-dist)/sqrt(1.0+slope*slope)+0.5,0.0,1.0)*min(1.0,thickness);
      c=vec3f(1.0-ink);`,Math.cos(t),Math.sin(t),Number(e.lineSpacing),Number(e.amplitude))}};function z(e,t,n,r){let i=Number(e===`Tilt Shift`?t.blurAmount:t.radius);if(!Number.isFinite(i)||i<.5||i>60)return null;let a,o,s=`storeFloat(i,asHalf(vec4f(light(c),alpha)));`;switch(e){case`Orton`:a=[Number(t.strength),Number(t.contrast),Number(t.saturation)],o=`
  let lin = light(c);
  let glow = 1.0 - (1.0-lin)*(1.0-getFloat(i).rgb);
  let graded = (screen(mix(lin,glow,arg(0)))-0.5)*(1.0+arg(1))+0.5;
  c = mix(vec3f(lum(graded)),graded,arg(2));`;break;case`Tilt Shift`:a=[r*Number(t.focusPosition),r*Number(t.focusWidth)/2,r*.3,Number(t.saturationBoost)],o=`
  let distanceFromFocus = abs(f32(p.y)-arg(0))-arg(1);
  let blend = smoothstep(0.0,1.0,distanceFromFocus/arg(2));
  let mixed = screen(mix(light(c),getFloat(i).rgb,blend));
  c = mix(vec3f(lum(mixed)),mixed,1.0+arg(3));`;break;case`Halation`:if(!Array.isArray(t.tint)||t.tint.length<3)return null;a=[Number(t.strength),Number(t.threshold)/255,...t.tint.slice(0,3).map(e=>e/255)],s=`
  let lin = light(c);
  let excess = max(0.0,lum(lin)-light(vec3f(arg(1))).r);
  let highlight = mix(light(triple(2)),lin,0.3)*excess;
  storeFloat(i,asHalf(vec4f(highlight,alpha)));`,o=`
  let glow = getFloat(i).rgb*arg(0);
  c = screen(1.0-(1.0-light(c))*(1.0-glow));`}return[{args:a,half:!0,prepare:!0,scratch:n*r*8,body:s},...te(n*r,i,Math.ceil(3*i),`scratch`),{args:a,body:o}]}function B(e){return Array.isArray(e)&&e.length>=3?e.slice(0,3).map(e=>Number(e)/255):[NaN]}const cr=(e=!1)=>`
fn signal(q:vec2i) -> f32 {
  let tap = sampleAt(q);
  return ${e?`lum(tap.rgb*tap.a) + 0.5*tap.a`:`tap.r*0.2126 + tap.g*0.7152 + tap.b*0.0722`};
}
fn gradient(q:vec2i) -> vec2f {
  let tl=signal(q+vec2i(-1,-1)); let tc=signal(q+vec2i(0,-1)); let tr=signal(q+vec2i(1,-1));
  let ml=signal(q+vec2i(-1, 0));                             let mr=signal(q+vec2i(1, 0));
  let bl=signal(q+vec2i(-1, 1)); let bc=signal(q+vec2i(0, 1)); let br=signal(q+vec2i(1, 1));
  return vec2f((tr+2.0*mr+br)-(tl+2.0*ml+bl), (bl+2.0*bc+br)-(tl+2.0*tc+tr));
}
`,lr=cr(!0)+`
fn isEdge(q:vec2i) -> bool {
  if (any(q < vec2i(1)) || any(q >= dims()-1)) { return false; }
  let g = gradient(q);
  let mag = length(g)*255.0;
  let tolerance = 0.0005;
  if (abs(mag-arg(0)) < tolerance) { uncertain(); }
  if (mag < arg(0)) { return false; }
  var angle = atan2(g.y,g.x);
  if (angle < 0.0) { angle += 3.14159265; }
  let degrees = angle*57.2957795;
  var axis = vec2i(1,0);
  if (degrees >= 22.5 && degrees < 157.5) {
    axis = select(vec2i(1,1),vec2i(0,1),degrees >= 67.5);
    if (degrees >= 112.5) { axis = vec2i(-1,1); }
  }
  let before = length(gradient(q-axis))*255.0;
  let after = length(gradient(q+axis))*255.0;
  // GL breaks ties in one direction. Rounding a nearly equal pair the
  // other way can shift a whole line. Only a possible maximum matters.
  if (abs(mag-max(before,after)) < tolerance) { uncertain(); }
  return mag >= before && mag > after;
}
`;function ur(e,t,n,r){let i=Number(r?e.lineWidth:e.outlineWidth);if(i<.1||i>(r?3:4))return null;let a=!r||e.renderMode===`OVERLAY`,o=Number(r?e.threshold:e.mergeThreshold);if(o<(r?10:0)||o>(r?100:128))return null;let s=[o,i,+a,r&&a?Number(e.overlayMix):1,...B(r?e.lineColor:e.outlineColor),...a?[0,0,0]:B(e.bgColor)],c=r?lr:`
fn exceeds(tap:vec3f, q:vec2i) -> bool {
  let d = abs(tap-sampleAt(q).rgb)*255.0;
  return (d.r+d.g+d.b)/3.0 > arg(0);
}
fn isEdge(q:vec2i) -> bool {
  let tap = sampleAt(q).rgb;
  return exceeds(tap,q+vec2i(-1,0)) || exceeds(tap,q+vec2i(1,0)) ||
         exceeds(tap,q+vec2i(0,-1)) || exceeds(tap,q+vec2i(0,1));
}
`,l=`
  let base = select(triple(7), c, arg(2)>0.0);
  c = base + (triple(4)-base)*(coverage*arg(3));`;if(i<=1)return[{args:s,extra:c,guard:r,body:`let coverage = select(0.0,arg(1),isEdge(p));${l}`}];let u=t*n*4;return[{args:s,scratch:u,extra:c,guard:r,prepare:!0,body:`tmp[i] = u32(isEdge(p));`},{args:s,scratch:u,body:`
  let r = i32(ceil(arg(1)))-1;
  var nearest = 99;
  for (var y=-r; y<=r; y++) {
    for (var x=-r; x<=r; x++) {
      let q = p + vec2i(x,y);
      if (any(q<vec2i(0)) || any(q>=size)) { continue; }
      if (tmp[indexAt(q)] != 0u) { nearest = min(nearest,x*x+y*y); }
    }
  }
  let coverage = clamp(arg(1)-sqrt(f32(nearest)),0.0,1.0);${l}`}]}function nt(e,t,n,r){let i=Number(r?e.lineWidth:e.edgeWidth),a=Number(e.levels);if(i<.1||i>4||a<2||a>16)return null;let o=Math.max(0,(r?Math.ceil(i):Math.floor(i))-1),s=[Number(e.edgeThreshold),a,o,r?i-1+.35:5,r?Math.min(i,1):1,...B(r?e.lineColor:e.edgeColor)],c=cr()+`
fn isEdge(q:vec2i) -> bool {
  let mag = length(gradient(q))*255.0;
  // A single GL versus WGSL rounding bit could switch ink on or off.
  if (abs(mag-arg(0)) < 0.0005) { uncertain(); }
  return mag > arg(0);
}
`,l=(r?`
  let step = 1.0/(arg(1)-1.0);
  c = floor(c/step+0.5)*step;`:`
  let step = 255.0/(arg(1)-1.0);
  c = floor(floor(c*255.0/step+0.5)*step+0.5)/255.0;`)+`
  if (mark) { c = mix(c,triple(5),arg(4)); }`;if(!o)return[{args:s,extra:c,guard:!0,body:`let mark = isEdge(p);${l}`}];let u=t*n*4;return[{args:s,scratch:u,extra:c,guard:!0,prepare:!0,body:`tmp[i] = u32(isEdge(p));`},{args:s,scratch:u,extra:c,guard:!0,body:`
  let r = i32(arg(2));
  var mark = false;
  for (var y=-r; y<=r && !mark; y++) {
    for (var x=-r; x<=r && !mark; x++) {
      if (f32(x*x+y*y) > arg(3)*arg(3)) { continue; }
      let q = p + vec2i(x,y);
      if (any(q<vec2i(0)) || any(q>=size)) { mark = isEdge(q); }
      else { mark = tmp[indexAt(q)] != 0u; }
    }
  }${l}`}]}const ei={"Edge Trace":(e,t,n)=>ur(e,t,n,!0),"Pixel Outline":(e,t,n)=>ur(e,t,n,!1),"Posterize Edges":(e,t,n)=>nt(e,t,n,!1),Toon:(e,t,n)=>nt(e,t,n,!0),"Edge Glow":function(e,t,n){let r=Number(e.glowRadius);if(r<0||r>8)return null;let i=Math.ceil(r*2),a=[Number(e.threshold),i,...B(e.backgroundColor),...B(e.edgeColor),...Array.from({length:i+1},(e,t)=>r?Math.exp(-t*t/(2*r*r)):1)],o=8*t*n,s=`
fn signal(q:vec2i) -> f32 {
  let tap = sampleAt(q).rgb*255.0;
  return 0.2126*tap.r + 0.7152*tap.g + 0.0722*tap.b;
}
fn edgeAt(q:vec2i) -> f32 {
  if (any(q < vec2i(1)) || any(q >= dims()-1)) { return 0.0; }
  let tl=signal(q+vec2i(-1, 1)); let tc=signal(q+vec2i(0, 1)); let tr=signal(q+vec2i(1, 1));
  let ml=signal(q+vec2i(-1, 0));                             let mr=signal(q+vec2i(1, 0));
  let bl=signal(q+vec2i(-1,-1)); let bc=signal(q+vec2i(0,-1)); let br=signal(q+vec2i(1,-1));
  let gx = -tl - 2.0*ml - bl + tr + 2.0*mr + br;
  let gy = -tl - 2.0*tc - tr + bl + 2.0*bc + br;
  let mag = length(vec2f(gx,gy));
  return select(0.0,min(1.0,mag/255.0),mag>arg(0));
}
`,c=`c = triple(2) + (triple(5)-triple(2))*t;`;if(i===0)return[{args:a,extra:s,body:`let t = round(edgeAt(p)*255.0)/255.0; ${c}`}];let l=[{args:a,scratch:o,extra:s,prepare:!0,body:`tmp[i] = u32(round(edgeAt(p)*255.0));`}];for(let e of[!0,!1])l.push({args:a,scratch:o,prepare:e,body:`
  let n = u32(size.x*size.y);
  let r = i32(arg(1));
  var sum = 0.0;
  var weight = 0.0;
  for (var j=-r; j<=r; j++) {
    let k = arg(8u+u32(abs(j)));
    let q = p + vec2i(${e?`j,0`:`0,-j`});
    sum += f32(tmp[${e?``:`n+`}indexAt(q)])*k;
    weight += k;
  }
  ${e?`tmp[n+i] = u32(round(sum/weight));`:`let t = max(f32(tmp[i]),sum/weight)/255.0; ${c}`}`});return l},"Contour Lines":function(e){let t=[`LINES`,`FILLED`,`BOTH`].indexOf(String(e.fillMode)),n=Math.round(Number(e.levels)),r=Number(e.lineWidth);return t<0||n<3||n>30||r<.1||r>4?null:[{args:[n-1,t,r/2,...B(e.lineColor)],body:`
  let sourceLuma = lum(c);
  let scaled = clamp(sourceLuma,0.0,1.0)*arg(0);
  let band = floor(floor(scaled+0.5)*255.0/arg(0)+0.5)/255.0;
  let chroma = c - sourceLuma;
  var scale = 1.0;
  for (var j=0; j<3; j++) {
    if (chroma[j]>0.0) { scale = min(scale,(1.0-band)/chroma[j]); }
    if (chroma[j]<0.0) { scale = min(scale,band/(-chroma[j])); }
  }
  c = select(vec3f(1),vec3f(band)+chroma*scale,arg(1)>0.0);
  if (arg(1)!=1.0) {
    // Rebuild fwidth in GL quad order. The first row is at the bottom,
    // so an odd-height image has an unpaired top row.
    let sx = lum(sampleAt(vec2i(p.x^1,p.y)).rgb)*arg(0);
    let bottomY = size.y - 1 - p.y;
    let sy = lum(sampleAt(vec2i(p.x, size.y - 1 - (bottomY^1))).rgb)*arg(0);
    let gradientWidth = abs(sx-scaled) + abs(sy-scaled);
    if (gradientWidth>=1e-4) {
      let d = abs(fract(scaled)-0.5)/gradientWidth;
      c = mix(triple(3),c,smoothstep(max(0.0,arg(2)-0.5),arg(2)+0.5,d));
    }
  }`}]}},V=`
fn value(j:u32) -> f32 { return bitcast<f32>(tmp[j]); }
`;function ti(e){let t=Math.max(1,Math.min(16,Math.ceil(e*3))),n=Array.from({length:2*t+1},(n,r)=>Math.exp(-((r-t)*(r-t))/(2*e*e))),r=n.reduce((e,t)=>e+t,0);return[t,...n.map(e=>Math.fround(e)/r)]}const ni={"Anime Sky":function(e,t,n){if(!Array.isArray(e.gradientTop)||e.gradientTop.length<3||!Array.isArray(e.gradientBottom)||e.gradientBottom.length<3)return null;let r=[];for(let e=0;e<16;e++){let i=e*2.39996323,a=Math.sqrt((e+.5)/16)*n*.035;for(let e of[Math.cos(i)*a,-Math.sin(i)*a]){if(.5-Math.abs(e-Math.round(e))<Math.max(t,n)*4e-7)return null;r.push(Math.round(e))}}return[{args:[...e.gradientTop.slice(0,3).map(e=>e/255),...e.gradientBottom.slice(0,3).map(e=>e/255),e.mode===`CLOUDS`?Number(e.cloudAmount):0,Number(e.cloudSoftness),Number(e.cloudScale),Number(e.horizonGlow),Number(e.skyStart),Number(e.maskTolerance),Number(e.blend),...r],native:!0,extra:`
fn skyHash(at:vec2f)->f32{
  let q=vec2u(vec2i(at)+32768)*vec2u(1597334673u,3812015801u);
  return f32(((q.x ^ q.y)*1597334673u)>>8u)/16777215.0;
}
fn noise(at:vec2f)->f32{
  let cell=floor(at);
  let f=fract(at);
  let v=f*f*(3.0-2.0*f);
  let a=mix(skyHash(cell),skyHash(cell+vec2f(1,0)),v.x);
  let b=mix(skyHash(cell+vec2f(0,1)),skyHash(cell+1.0),v.x);
  return mix(a,b,v.y);
}
fn cloud(at:vec2f)->f32{
  var p=at*vec2f(0.55,0.9)+vec2f(3.1,8.7);
  var q=at*2.1;
  var mass=0.0;
  var heads=0.0;
  var weight=0.5;
  for(var k=0;k<4;k++){
    mass+=noise(p)*weight;
    heads+=(1.0-abs(noise(q)*2.0-1.0))*weight;
    p=mat2x2f(1.58,1.17,-1.17,1.58)*p+vec2f(7.3,3.9);
    q=q*2.05+vec2f(1.7,9.2);
    weight*=0.5;
  }
  return mass*0.72+heads*0.3;
}
fn skyColor(c:vec3f)->f32{
  let high=max(c.r,max(c.g,c.b));
  let low=min(c.r,min(c.g,c.b));
  let sat=select(0.0,(high-low)/high,high>0.001);
  let blue=smoothstep(0.0,0.12,c.b-max(c.r*1.02,c.g*0.9))*smoothstep(0.28,0.6,high);
  let pale=smoothstep(0.38,0.66,high)*(1.0-smoothstep(0.12,0.4,sat));
  return max(blue,pale*mix(0.2,1.0,arg(11)));
}
`,body:`
  let y=pos.y/res.y;
  let region=1.0-smoothstep(max(0.02,arg(10)-0.1),arg(10)+0.035,y);
  let own=smoothstep(0.2,0.55,skyColor(c));
  if(region*own>0.0){
    var evidence=0.0;
    var mean=vec3f(0);
    for(var j=13u;j<45u;j+=2u){
      let tap=sampleAt(p+vec2i(i32(arg(j)),i32(arg(j+1u)))).rgb;
      evidence+=skyColor(tap)/16.0;
      mean+=tap/16.0;
    }
    let around=smoothstep(0.3,0.7,evidence);
    let uniformity=1.0-smoothstep(0.16,0.42,length(c-mean));
    let mask=region*own*around*uniformity*arg(12);
    let sky=clamp(y/max(arg(10),0.001),0.0,1.0);
    let near=(sky-0.95)/0.22;
    let horizon=exp(-near*near)*arg(9);
    var color=mix(triple(0),triple(3),pow(sky,0.82));
    color=mix(color,vec3f(1.0,0.82,0.66),horizon*0.4);
    if(arg(6)>0.0 && mask>0.0){
      let at=vec2f(pos.x/res.y,y)*arg(8)*(1.0+sky*vec2f(0.35,0.9));
      let body=cloud(at);
      let cover=mix(0.74,0.4,arg(6));
      let feather=mix(0.012,0.13,arg(7));
      let above=cloud(at-vec2f(0.12,0.34));
      let shade=smoothstep(-0.02,0.16,above-cover+0.02)*smoothstep(0.0,0.2,body-cover+0.04);
      let shadow=mix(triple(0),vec3f(0.86,0.88,0.97),0.72);
      let lit=mix(vec3f(1.0,0.995,0.98),vec3f(1.0,0.93,0.85),horizon);
      let clouds=mix(lit,shadow,smoothstep(0.3,0.42+feather*2.0,shade)*0.85);
      color=mix(color,clouds,smoothstep(cover-feather,cover+feather,body));
    }
    c=mix(c,color,mask);
  }`}]},"Anime Rim Light":function(e,t,n){let r=Number(e.width),i=[`DARK`,`LIGHT`,`BOTH`].indexOf(String(e.side));if(!Number.isFinite(r)||r<1||r>24||i<0||!Array.isArray(e.color)||e.color.length<3||typeof e.angle!=`number`)return null;let a=rt(e.angle),o=Math.max(1,r*.4),s=Number(e.halo),c=[Number(e.threshold),Number(e.intensity),s,i,+!!e.protectHighlights,...e.color.slice(0,3).map(e=>e/255)];function l(e){let r=a.x*e,i=a.y*e;for(let e of[r,i,r+o,i-o,r-o,i+o]){if(.5-Math.abs(e-Math.round(e))<Math.max(t,n)*4e-7)return!1;c.push(Math.round(e))}return!0}if(!l(0))return null;for(let e=1;e<=8;e++)if(!l(r*e/8)||e<8&&!l(s>0?r*(1+e/2):0))return null;return[{args:c,native:!0,extra:`
fn shape(q:vec2i,start:u32) -> vec3f {
  let center=q+vec2i(i32(arg(start)),i32(arg(start+1u)));
  let a=q+vec2i(i32(arg(start+2u)),i32(arg(start+3u)));
  let b=q+vec2i(i32(arg(start+4u)),i32(arg(start+5u)));
  return (sampleAt(center).rgb*2.0+sampleAt(a).rgb+sampleAt(vec2i(b.x,a.y)).rgb
    +sampleAt(vec2i(a.x,b.y)).rgb+sampleAt(b).rgb)/6.0;
}
fn border(here:vec3f,there:vec3f)->f32{
  let delta=there-here;
  var contrast=sqrt(dot(delta,delta)/3.0);
  let brighter=lum(there)-lum(here);
  if(arg(3)==0.0){contrast*=smoothstep(0.0,0.06,brighter);}
  if(arg(3)==1.0){contrast*=smoothstep(0.0,0.06,-brighter);}
  return smoothstep(arg(0),arg(0)+0.14,contrast);
}
`,body:`
  let here=shape(p,8u);
  var rim=0.0;
  var glow=0.0;
  for(var k=0u;k<8u;k++){
    let part=f32(k+1u)/8.0;
    let start=14u+12u*k;
    rim=max(rim,border(here,shape(p,start))*(1.0-part*part*0.75));
    if(arg(2)>0.0 && k<7u){glow+=border(here,shape(p,start+6u))*(1.0-part);}
  }
  let protect=select(1.0,1.0-smoothstep(0.76,1.0,lum(c))*0.75,arg(4)>0.0);
  let strength=(rim+glow/8.0*1.6*arg(2))*arg(1)*protect;
  let tint=clamp(triple(5)*strength,vec3f(0),vec3f(1));
  let highlight=mix(tint,vec3f(1),clamp(strength-1.0,0.0,1.0)*rim*0.7);
  c=1.0-(1.0-c)*(1.0-highlight);`}]},"Oil Painting":function(e){if(typeof e.radius!=`number`||typeof e.levels!=`number`)return null;let t=Math.round(e.radius),n=Math.round(e.levels);return t<1||t>12||n<4||n>30?null:[{args:[t,n],native:!0,body:`
  let r=i32(arg(0));
  let last=i32(arg(1))-1;
  let center=min(last,i32(lum(c)*arg(1)));
  var bins:array<vec4f,30>;
  for(var y=max(-r,-p.y);y<=min(r,size.y-p.y-1);y++){
    for(var x=max(-r,-p.x);x<=min(r,size.x-p.x-1);x++){
      if(x*x+y*y>r*r){continue;}
      let tap=sampleAt(p+vec2i(x,y));
      let bin=min(last,i32(lum(tap.rgb)*arg(1)));
      bins[bin]+=tap;
    }
  }
  // The opaque path has integral counts. Prefer the closest bin to the
  // original pixel and then the lower bin when both distances tie.
  var best=0;
  for(var b=1;b<=last;b++){
    if(bins[b].a>bins[best].a || (bins[b].a==bins[best].a && abs(b-center)<abs(best-center))){best=b;}
  }
  c=bins[best].rgb/bins[best].a;`}]},Stamp:function(e,t,n){let r=u(e.threshold,$.threshold,0,255,!0),i=u(e.roughness,$.roughness,0,1),a=t*n*4;return[{args:[r],scratch:a,prepare:!0,body:`
  var coverage=0u;
  var center=0u;
  for(var y=-2;y<=2;y++){
    for(var x=-2;x<=2;x++){
      let tap=sampleAt(p+vec2i(x,y)).rgb*255.0;
      let dark=u32(tap.r*0.2126+tap.g*0.7152+tap.b*0.0722<arg(0));
      coverage+=dark;
      if(abs(x)+abs(y)<=1){center+=dark;}
    }
  }
  tmp[i]=u32(round(f32(coverage)*255.0/25.0)) | (u32(center<3u)<<8u);`},{args:[i,...l(e.inkColor,$.inkColor),...l(e.paperColor,$.paperColor)],scratch:a,native:!0,extra:`
fn stampHash(at:vec2f)->f32 {
  return fract(sin(dot(at,vec2f(127.1,311.7)))*43758.5453123);
}
fn pressure(at:vec2f)->f32 {
  let q=floor(at);
  let f=fract(at);
  let u=f*f*(3.0-2.0*f);
  let a=mix(stampHash(q),stampHash(q+vec2f(1,0)),u.x);
  let b=mix(stampHash(q+vec2f(0,1)),stampHash(q+1.0),u.x);
  return mix(a,b,u.y);
}
`,body:`
  // Preserve the GL normalized byte read. A plain divide can differ by
  // one bit, which the next sharpening pass would amplify.
  let ink=smoothstep(0.38,0.62,unpack4x8unorm(tmp[i]).r);
  var kept=1.0;
  var density=1.0;
  if(ink>0.0 && arg(0)>0.0){
    // Distances of five pixels and above have zero edge pressure.
    var best=25;
    for(var y=-4;y<=4 && best>0;y++){
      for(var x=-4;x<=4;x++){
        let d=x*x+y*y;
        if(d<best && tmp[indexAt(p+vec2i(x,y))]>=256u){best=d;}
      }
    }
    let demand=(1.0-clamp(sqrt(f32(best))/5.0,0.0,1.0))*arg(0);
    let blotch=pressure(vec2f(p)/6.0)*0.65+pressure(vec2f(p)/13.0)*0.35;
    kept=smoothstep(demand-0.06,demand+0.06,blotch);
    density=mix(1.0-0.28*arg(0),1.0,blotch);
  }
  let shade=mix(triple(4),triple(1),density);
  c=mix(triple(4),shade,ink*kept)/255.0;`}]}},ri={...ei,...ni,"Anime Ink Lines":function(e,t,n){let r=[`XDOG`,`SOBEL`,`LAPLACIAN`].indexOf(String(e.source)),i=Number(e.sigma),a=Number(e.scaleRatio),o=Number(e.lineWidth);if(Number(e.textureSuppression)!==0||r<0||i<.5||i>4||a<1.2||a>4||o<.1||o>4||!Array.isArray(e.lineColor)||e.lineColor.length<3||!Array.isArray(e.bgColor)||e.bgColor.length<3)return null;let s=t*n,c=s*(r===0?12:4),l=[];if(r===0){l.push({args:[],scratch:c,prepare:!0,half:!0,body:`tmp[i] = bitcast<u32>(asHalf(vec4f(lum(c))).x);`});for(let[e,t]of[i,i*a].entries()){let n=ti(t);for(let t of[!0,!1])l.push({args:[t?0:s,t?s:e===0?2*s:0,+t,...n],scratch:c,prepare:!0,half:!0,extra:V,body:`
  let axis = select(vec2i(0,-1),vec2i(1,0),arg(2)>0.0);
  let r = i32(arg(3));
  var sum = 0.0;
  for (var j=-r; j<=r; j++) {
    sum += value(u32(arg(0))+indexAt(p+j*axis))*arg(4u+u32(j+r));
  }
  tmp[u32(arg(1))+i] = bitcast<u32>(asHalf(vec4f(sum)).x);`})}l.push({args:[(70-Number(e.threshold))/1024,Number(e.lineSoftness)],scratch:c,prepare:!0,extra:V,body:`
  let n = u32(params[3]);
  let diff = value(2u*n+i)-value(i);
  let ink = clamp(-tanh(arg(1)*(diff-arg(0))),0.0,1.0);
  tmp[i] = bitcast<u32>(round(ink*255.0)/255.0);`})}else l.push({args:[r,Number(e.threshold)],scratch:c,prepare:!0,extra:`
fn brightness(q:vec2i)->f32 { return lum(sampleAt(q).rgb)*255.0; }
fn legacyInk(q:vec2i)->f32 {
  let tc=brightness(q+vec2i(0,1));
  let bc=brightness(q-vec2i(0,1));
  let ml=brightness(q-vec2i(1,0));
  let mr=brightness(q+vec2i(1,0));
  if (arg(0)==2.0) {
    return smoothstep(arg(1),arg(1)+8.0,abs(ml+mr+tc+bc-4.0*brightness(q)));
  }
  let tl=brightness(q+vec2i(-1, 1)); let tr=brightness(q+vec2i(1, 1));
  let bl=brightness(q+vec2i(-1,-1)); let br=brightness(q+vec2i(1,-1));
  let gx=(tr+2.0*mr+br)-(tl+2.0*ml+bl);
  let gy=(bl+2.0*bc+br)-(tl+2.0*tc+tr);
  return smoothstep(arg(1),arg(1)+12.0,length(vec2f(gx,gy)));
}
`,body:`tmp[i] = bitcast<u32>(round(legacyInk(p)*255.0)/255.0);`});return l.push({args:[Math.ceil(o-1),Math.max(.35,o-.65),...e.lineColor.slice(0,3).map(e=>e/255),...e.bgColor.slice(0,3).map(e=>e/255),Number(e.colorTrace),+(e.renderMode===`OVERLAY`),Number(e.overlayMix)],scratch:c,extra:V,body:`
  let r = i32(arg(0));
  var ink = 0.0;
  for (var y=-r; y<=r; y++) {
    for (var x=-r; x<=r; x++) {
      let offset = vec2i(x,y);
      if (length(vec2f(offset)) <= arg(1)) {
        ink = max(ink,value(indexAt(p+offset)));
      }
    }
  }
  let traced = clamp(mix(vec3f(lum(c)),c,1.6),vec3f(0),vec3f(1))*0.34;
  let line = mix(triple(2),traced,arg(8));
  let overlay = arg(9)>0.0;
  c = mix(select(triple(5),c,overlay),line,ink*select(1.0,arg(10),overlay));`}),l},"Anisotropic diffusion":function(e,t,n){let r=Math.round(Number(e.iterations)),i=Number(e.kappa),a=Number(e.lambda);if(!Number.isInteger(r)||r<1||r>50||i<1||i>200||a<.05||a>.25)return null;let o=t*n*16,s=[];for(let c=0;c<r;c++){let l=c===r-1,u=`
fn value(q:vec2i) -> vec3f {
  return ${c===0?`sampleAt(q).rgb`:`getFloat(u32(arg(3))+indexAt(q)).rgb`};
}
fn flux(delta:vec3f) -> vec3f {
  let g = length(delta)*(255.0/sqrt(3.0));
  let t = g/arg(0);
  let weight = select(exp(-t*t),1.0/(1.0+t*t),arg(2)>0.0);
  return weight*delta;
}
`;s.push({args:[i,a,+(e.conductance===`QUADRATIC`),(1-c%2)*t*n,c%2*t*n],scratch:o,extra:u,half:!0,prepare:!l,body:`
  let center = value(p);
  let north = flux(value(p-vec2i(0,1))-center);
  let south = flux(value(p+vec2i(0,1))-center);
  let west = flux(value(p-vec2i(1,0))-center);
  let east = flux(value(p+vec2i(1,0))-center);
  let next = clamp(center + arg(1)*(north+south+west+east),vec3f(0),vec3f(1));
  ${l?`c = asHalf(vec4f(next,1.0)).rgb;`:`storeFloat(u32(arg(4))+i,asHalf(vec4f(next,1.0)));`}`})}return s},"Bilateral Blur":function(e,t,n){if(`useDownsample`in e||`downsampleFactor`in e)return null;let r=e.workingResolution===`FULL`?1:e.workingResolution===`HALF`?2:e.workingResolution===`QUARTER`?4:0;if(!r)return null;let i=tt(t,n,r);if(!i)return null;let a=Math.ceil(t/i),o=Math.ceil(n/i),s=a*o,c=s*24,l=Number(e.sigmaSpatial),u=Number(e.sigmaRange);if(l<1||l>12||u<1||u>100)return null;let d=l/i,f=[a,o,i,s,Math.max(1,Math.ceil(2*d)),d,u],h=`
fn workIndex(q:vec2i) -> u32 {
  let extent = vec2i(i32(arg(0)),i32(arg(1)));
  let at = clamp(q,vec2i(0),extent-1);
  return u32(at.y*extent.x+at.x);
}
fn rangeWeight(diff:vec3f) -> f32 {
  let d = diff*255.0;
  return exp(-dot(d,d)/(2.0*arg(6)*arg(6)));
}
`,m=[{args:f,scratch:c,count:s,half:!0,prepare:!0,body:`
  let at = vec2i(i32(i)%i32(arg(0)), i32(i)/i32(arg(0)));
  let factor = i32(arg(2));
  let n = u32(arg(3));
  let origin = at*factor;
  let extent = min(size-origin,vec2i(factor));
  var sum = vec3f(0);
  for (var y=0; y<extent.y; y++) {
    for (var x=0; x<extent.x; x++) {
      sum += working(sampleAt(origin+vec2i(x,y)).rgb);
    }
  }
  storeFloat(i,asHalf(vec4f(sum/f32(extent.x*extent.y),1.0)));`}];for(let e of[!0,!1])m.push({args:f,scratch:c,count:s,extra:h,half:!0,prepare:!0,body:`
  let at = vec2i(i32(i)%i32(arg(0)), i32(i)/i32(arg(0)));
  let factor = i32(arg(2));
  let n = u32(arg(3));
  let center = getFloat(i).rgb;
  let r = i32(arg(4));
  let spatial = 2.0*arg(5)*arg(5);
  var sum = vec3f(0);
  var weight = 0.0;
  for (var j=-r; j<=r; j++) {
    let index = workIndex(at+vec2i(${e?`j,0`:`0,j`}));
    let guide = getFloat(index).rgb;
    let signal = ${e?`guide`:`getFloat(n+index).rgb`};
    let k = exp(-f32(j*j)/spatial)*rangeWeight(center-guide);
    sum += signal*k;
    weight += k;
  }
  storeFloat(${e?`n`:`2u*n`}+i,asHalf(vec4f(sum/weight,1.0)));`});return m.push({args:f,scratch:c,extra:h,body:`
  let offset = 2u*u32(arg(3));
  if (arg(2)==1.0) {
    c = shown(getFloat(offset+i).rgb);
  } else {
    let center = working(c);
    let at = pos/arg(2)-0.5;
    let base = vec2i(floor(at));
    var sum = vec3f(0);
    var weight = 0.0;
    for (var y=-1; y<=1; y++) {
      for (var x=-1; x<=1; x++) {
        let q = base+vec2i(x,y);
        let index = workIndex(q);
        let delta = vec2f(q)-at;
        let k = exp(-dot(delta,delta)/2.0)*rangeWeight(center-getFloat(index).rgb);
        sum += getFloat(offset+index).rgb*k;
        weight += k;
      }
    }
    if (weight>1e-6) { c = shown(sum/weight); }
  }`}),m},"Dilate / Erode":function(e,t,n){let r=Number(e.radius);if(!Number.isInteger(r)||r<1||r>10)return null;let i=e.mode===`DILATE`||e.mode===`CLOSE`,a=e.mode===`OPEN`||e.mode===`CLOSE`;if(!a&&!i&&e.mode!==`ERODE`)return null;let o=[];for(let e=0;e<(a?2:1);e++){let s=a&&e===0;o.push({args:[r,i===(e===0)?1:-1],...a?{scratch:t*n*4}:{},prepare:s,body:`
  let r = i32(arg(0));
  var best = -2.0;
  for (var y = -r; y <= r; y++) {
    for (var x = -r; x <= r; x++) {
      if (x*x + y*y > r*r) { continue; }
      let q = p + vec2i(x,-y);
      let tap = ${e===0?`sampleAt(q)`:`unpack4x8unorm(tmp[indexAt(q)])`}.rgb;
      let score = (0.2126*tap.r + 0.7152*tap.g + 0.0722*tap.b) * arg(1);
      if (score > best) { best = score; c = tap; }
    }
  }
  ${s?`tmp[i] = pack4x8unorm(vec4f(c,alpha));`:``}`})}return o},Kuwahara:function(e){let t=Math.round(Number(e.radius));return t<1||t>16?null:[{args:[t],body:`
  let r = i32(arg(0));
  var best = 1e30;
  for (var j = 0; j < 4; j++) {
    let offset = vec2i(select(-r,0,j % 2 == 1), select(-r,0,j >= 2));
    let start = max(p+offset,vec2i(0));
    let end = min(p+offset+r,size-1);
    var sum = vec3f(0);
    var squares = vec3f(0);
    for (var y = start.y; y <= end.y; y++) {
      for (var x = start.x; x <= end.x; x++) {
        let tap = sampleAt(vec2i(x,y)).rgb*255.0;
        sum += tap; squares += tap*tap;
      }
    }
    let count = f32((1+end.x-start.x)*(1+end.y-start.y));
    let mean = sum/count;
    let v = squares/count - mean*mean;
    let variance = v.x + v.y + v.z;
    if (variance < best) { best = variance; c = floor(mean+0.5)/255.0; }
  }`}]},"Relief Map":function(e){let t=Number(e.lightAngle)*Math.PI/180,n=[`ORIGINAL`,`GRAYSCALE`,`TINT`].indexOf(String(e.baseColorMode));return n===-1||!Array.isArray(e.tintColor)||e.tintColor.length<3?null:[{args:[Math.cos(t),-Math.sin(t),.85,Number(e.height),Number(e.specular),n,...e.tintColor.slice(0,3).map(e=>e/255)],body:`
  let dx = lum(sampleAt(p+vec2i(1,0)).rgb) - lum(sampleAt(p-vec2i(1,0)).rgb);
  let dy = lum(sampleAt(p+vec2i(0,1)).rgb) - lum(sampleAt(p-vec2i(0,1)).rgb);
  let n = normalize(vec3f(-vec2f(dx,dy)*arg(3),1.0));
  let diffuse = max(0.0,dot(n,triple(0)));
  let specular = pow(diffuse,18.0)*arg(4);
  if (arg(5) == 1.0) { c = vec3f(lum(c)); }
  if (arg(5) == 2.0) { c = min(vec3f(1),triple(6)*(0.45+lum(c)*0.8)); }
  c = c*(0.35+diffuse*0.9) + specular;`}]},"Motion Blur":function(e){let t=Number(e.angle)*Math.PI/180,n=Math.floor(Number(e.length)/2);return n<0||n>50?null:[{args:[Math.cos(t),Math.sin(t),n],body:`
  let direction = vec2f(arg(0),arg(1));
  let r = i32(arg(2));
  var sum = vec3f(0);
  for (var j = -r; j <= r; j++) {
    let offset = f32(j)*direction;
    sum += light(bilinear(vec2f(p)+offset).rgb);
  }
  c = screen(sum/f32(2*r+1));`}]},Orton:(e,t,n)=>z(`Orton`,e,t,n),"Tilt Shift":(e,t,n)=>z(`Tilt Shift`,e,t,n),Halation:(e,t,n)=>z(`Halation`,e,t,n)},H=new Map(Object.entries({...r,...ar,...sr,...ri})),ii=/* @__PURE__ */ new Set([...Object.keys(sr),`Mirror`,`Rotate`,`Chromatic aberration`,`Channel separation`]),ai=/* @__PURE__ */ new Set([`Binarize`,`CLAHE`,`Chromatic Posterize`,`Color Halftone Separate`,`Color Threshold`,`Contour Lines`,`Edge Glow`,`Edge Trace`,`Halftone`,`Halftone Line`,`Kuwahara`,`Oil Painting`,`Ordered`,`Posterize`,`Posterize Dither`,`Posterize Edges`,`Quantize`,`Solarize`,`Stamp`,`Toon`]),oi=/* @__PURE__ */ new Set([`Ordered`,`Quantize`,`Halftone`,`Pixelate`,`Vignette`,`Gaussian Blur`,`Sharpen`,`Bloom`,`CLAHE`,`Flip`,`Mirror`,`Channel Mixer`,`Duotone`,`Solarize`,`Gradient Map`,`Convolve`,`Emboss`,`Median Filter`,`Chromatic aberration`,`Channel separation`,`Rotate`]),U=e=>e===`Long Exposure`||e===`Temporal Edge`||e===`Temporal AA`,si=/* @__PURE__ */ new Set([...Object.keys(y).filter(e=>y[e].colorOperation||U(e)),...oi,...H.keys()]),ci={multiply:1,screen:2,darken:3,lighten:4,difference:5,overlay:6,"color-dodge":7,"color-burn":8,luminosity:9,color:10};function li(e,t,n){let r=t?.mask,i=t?.strength??1;return{over:e,native:!0,args:[n?ci[n]:0,i,+(t?.linearLight??!1),r?c.indexOf(r.by):-1,r?.at??1,r?.soft??0,+(r?.invert??!1),...(r?.color??[0,0,0]).map(e=>e/255),Math.round((1-i)*255)+1,Math.round(i*255)],extra:`
    fn setLum(rgb:vec3f,reference:vec3f)->vec3f{
      let k=vec3f(0.30,0.59,0.11);
      let l=dot(reference,k);
      var v=rgb+(l-dot(rgb,k));
      let lo=min(v.r,min(v.g,v.b));
      let hi=max(v.r,max(v.g,v.b));
      if(lo<0.0){v=l+(v-l)*l/(l-lo);}
      if(hi>1.0){v=l+(v-l)*(1.0-l)/(hi-l);}
      return v;
    }`,body:`
    let base=unpack4x8unorm(tmp[i]).rgb;
    switch i32(arg(0)){
      case 1:{ c=base*c; }
      case 2:{ c=base+c-base*c; }
      case 3:{ c=min(base,c); }
      case 4:{ c=max(base,c); }
      case 5:{ c=abs(base-c); }
      case 6:{ c=select(2.0*base*c,1.0-2.0*(1.0-base)*(1.0-c),base>vec3f(0.5)); }
      case 7:{ c=select(min(vec3f(1),base/max(vec3f(0.00001),1.0-c)),vec3f(0),base==vec3f(0)); }
      case 8:{ c=select(max(vec3f(0),1.0-(1.0-base)/max(vec3f(0.00001),c)),vec3f(1),base==vec3f(1)); }
      case 9:{ c=setLum(base,c); }
      case 10:{ c=setLum(c,base); }
      default:{}
    }
    c=rounded(c);
    var amount=arg(1);
    if(arg(3)>=0.0){
      var excess=lum(base)-arg(4);
      if(arg(3)==1.0){excess=-excess;}
      if(arg(3)==2.0){excess=distance(base,triple(7))/sqrt(3.0)-arg(4);}
      let inside=1.0-clamp(excess/max(arg(5),0.001),0.0,1.0);
      amount*=select(inside,1.0-inside,arg(6)>0.0);
    }
    if(arg(2)>0.0){
      c=screen(mix(light(base),light(c),amount));
    } else if(arg(3)>=0.0) {
      c=mix(base,c,amount);
    } else {
      // Canvas2D paints the first share over blank pixels, then adds
      // the second with "lighter". Each draw quantizes independently.
      let first=floor(round(base*255.0)*arg(10)/256.0);
      c=(first+round(c*arg(11)))/255.0;
    }`}}function ui(e,t){for(let n of t){let r=n.index,i=e[r],a=p(i.mix);a&&n.passes.push(li(`input`,a));let o=i.branch;if(o){if(r===0||!re(i,e[r-1])){let i=o.from===`source`?0:h(e,r);if(!Number.isInteger(i)||i>r||i<0)return!1;n.from=i,i!==r&&(t[i].save=!0)}if(!re(i,e[r+1])){if(o.blend&&!Object.prototype.hasOwnProperty.call(ci,o.blend))return!1;n.passes.push(li(`branch`,p(o.mix),o.blend))}}}return!0}const W=e.CIE_1931.D65,di=[`RGB`,n,`HSV`,`LAB`,t],ea=`
fn paletteOklab(rgb:vec3f)->vec3f{
  let c=light(rgb);
  let lms=pow(vec3f(dot(c,vec3f(0.4122214708,0.5363325363,0.0514459929)),
    dot(c,vec3f(0.2119034982,0.6806995451,0.1073969566)),
    dot(c,vec3f(0.0883024619,0.2817188376,0.6299787005))),vec3f(1.0/3.0));
  return vec3f(dot(lms,vec3f(0.2104542553,0.793617785,-0.0040720468)),
    dot(lms,vec3f(1.9779984951,-2.428592205,0.4505937099)),
    dot(lms,vec3f(0.0259040371,0.7827717662,-0.808675766)));
}
fn paletteLab(rgb:vec3f)->vec3f{
  let c=light(rgb)*100.0;
  var xyz=vec3f(dot(c,vec3f(0.4124,0.3576,0.1805)),
    dot(c,vec3f(0.2126,0.7152,0.0722)),
    dot(c,vec3f(0.0193,0.1192,0.9505)))/vec3f(${W.x.toFixed(6)},${W.y.toFixed(6)},${W.z.toFixed(6)});
  xyz=select(xyz*7.787+16.0/116.0,pow(xyz,vec3f(1.0/3.0)),xyz>vec3f(0.008856));
  return vec3f(116.0*xyz.y-16.0,500.0*(xyz.x-xyz.y),200.0*(xyz.y-xyz.z));
}
fn paletteHsv(c:vec3f)->vec3f{
  let high=max(c.r,max(c.g,c.b));
  let span=high-min(c.r,min(c.g,c.b));
  if(span<=0.0){return vec3f(0,0,high);}
  var h=select(4.0+(c.r-c.g)/span,2.0+(c.b-c.r)/span,c.g==high);
  h=select(h,(c.g-c.b)/span,c.r==high)*60.0;
  return vec3f(select(h,h+360.0,h<0.0),span/high,high);
}
fn paletteApprox(a:vec3f,b:vec3f)->f32{
  let red=(a.r+b.r)*0.5;
  let d=a-b;
  return (2.0+red/256.0)*d.r*d.r+4.0*d.g*d.g+(2.0+(255.0-red)/256.0)*d.b*d.b;
}
fn nearestColor(rgb:vec3f,base:u32)->vec3f{
  let count=u32(arg(base));let space=u32(arg(base+1u));let small=arg(base+2u)>0.0;
  var query=rgb*255.0;
  if(small){
    query=working(rgb);
  }else if(space==3u){query=paletteHsv(rgb);}
  else if(space==4u){query=paletteLab(rgb);}
  else if(space==5u){query=paletteOklab(rgb);}
  var least=1e20;var best=0u;
  for(var j=0u;j<count;j++){
    var v=triple(base+6u+6u*j);
    if(small && params[2]==0.0){v=triple(base+3u+6u*j);}
    var score:f32;
    if(space==2u){
      // Match Quantize's GLSL expression. Scaling the difference instead
      // of each color changes which swatch wins a near tie on some GPUs.
      if(small){score=paletteApprox(query*255.0,v*255.0);}
      else{score=paletteApprox(query,v);}
    }else{
      var d=query-v;
      if(space==3u){d.x=min(abs(d.x),360.0-abs(d.x))/180.0;}
      score=dot(d,d);
    }
    if(score<least){least=score;best=j;}
  }
  return triple(base+3u+6u*best);
}`;function ta(e,t=!1){let n=e?.options?.colors,r=o(e),i=di.indexOf(r??``)+1;if(!i||!Array.isArray(n)||!n.length||n.length>256)return null;let s=t&&n.length<=64&&(r===`RGB`||r===`RGB_APPROX`),c=[n.length,i,+s];for(let e of n){if(!Array.isArray(e)||e.length<3||e.length>4||e.some(e=>!Number.isInteger(e)||e<0||e>255))return null;let t=e.slice(0,3),n=t;s?n=t.map(a):r===`HSV`?n=en(e).slice(0,3):r===`LAB`?n=g(e).slice(0,3):r===`OKLAB`&&(n=ae(e).slice(0,3)),c.push(...t.map(e=>e/255),...n)}return{args:c,extra:ea,body:`c=nearestColor(c,0u);`}}function na(e,t){if(e?.name===`nearest`&&!e.options?.colors?.length){let n=e.options?.levels??256;return!Number.isInteger(n)||n<1||n>256?null:n===256?{args:[],extra:``,body:``}:{args:Array.from(i(n)),extra:``,body:`
 let packed=pack4x8unorm(vec4f(c,1));
 for(var j=0u;j<3u;j++){c[j]=arg(${t}u+((packed>>(8u*j))&255u))/255.0;}`}}let n=ta(e);return n?(n.body=`c=nearestColor(unpack4x8unorm(pack4x8unorm(vec4f(c,1))).rgb,${t}u);`,n):null}function ra(e,t,n){let r=e===`Bloom`,i=e===`Sharpen`;if(r&&t.thresholdMode!==`ABSOLUTE`)return null;let a=Math.round(Number(t.radius)),o=r?dr(a*2):i?dr(a):Number(t.sigma);if((r||i)&&(!Number.isFinite(a)||a<1||a>(r?30:20))||!Number.isFinite(o)||o<.5||o>20)return null;let s=Number(t.threshold??0),c=Number(t.strength??0);if(i&&s!==0)return null;let l=[];return i||l.push({prepare:!0,scratch:n*8,args:[s/255],half:!0,body:r?`storeFloat(i,asHalf(vec4f(max(light(c)-light(vec3f(arg(0))),vec3f(0)),alpha)));`:`storeFloat(i,asHalf(input));`}),l.push(...te(n,o,i?a:Math.ceil(3*o),i?`source`:`scratch`,r?c:void 0)),r||l.push({args:[c],native:!i,body:i?`
  let src255 = c*255.0;
  let delta = src255-getFloat(i).rgb*255.0;
  c = floor(src255+delta*arg(0)+0.5)/255.0;`:`let blurred = getFloat(i); c = blurred.rgb/blurred.a;`}),l}function ia(e,t,n){let r=Number(e.size),i=Number(e.sizeMultiplier),a=st(String(e.background));if(!a||!Number.isInteger(r)||r<1||r>512)return null;let o=Math.ceil(t/r),s=Math.ceil(n/r),c=e.palette?.name===`nearest`,l=c?Math.max(1,Number(e.levels)|0):256;if(l>256)return null;let u=[r,i,Number(e.offset),+!!e.squareDots,l>1?l-1:255,o,s,Math.min(4,Math.max(0,Math.ceil(i*.5+.7/r-.5))),...a],d=c?null:na(e.palette,u.length);if(!c&&!d)return null;let f=o*s*4;return[{args:u,scratch:f,count:o*s,prepare:!0,body:`
 let cell=vec2i(i32(i)%i32(arg(5)),i32(i)/i32(arg(5)))*i32(arg(0));
 let extent=min(size-cell,vec2i(i32(arg(0))));
 let steps=min(extent,vec2i(32));
 var avg=vec3f(0);
 for(var y=0;y<steps.y;y++){for(var x=0;x<steps.x;x++){
 // The GL texture counts from the bottom. At an integer texel boundary
 // (e.g. every 64-pixel cell) its nearest row is the one just above it.
 let at=vec2f(cell)+(vec2f(f32(x),f32(y))+0.5)*(vec2f(extent)/vec2f(steps));
 let q=vec2i(i32(at.x),i32(ceil(at.y))-1);
 let tap=sampleAt(q).rgb;
 if(params[2]>0.0){avg+=light(tap);}else{avg+=round(tap*255.0);}
 }}
 let count=steps.x*steps.y;
 if(params[2]>0.0){
  avg=floor(screen(avg/f32(count))*arg(4)+0.5)/arg(4);
 }else{
  let divisor=255*count;
  avg=vec3f((vec3i(avg)*i32(arg(4))+divisor/2)/divisor)/arg(4);
 }
 tmp[i]=pack4x8unorm(vec4f(avg,1));`},{args:d?[...u,...d.args]:u,extra:d?.extra??``,scratch:f,native:!0,body:`
 let s=arg(0);let reach=i32(arg(7));
 for(var ch=0;ch<3;ch++){
 let theta=f32(ch+1)*2.09439510239;
 let center=pos-s*arg(2)*vec2f(cos(theta),sin(theta));
 let block=vec2i(floor(center/s));
 var left=1.0;
 for(var y=-reach;y<=reach;y++){for(var x=-reach;x<=reach;x++){
 let at=block+vec2i(x,y);
 if(any(at<vec2i(0))||any(at>=vec2i(i32(arg(5)),i32(arg(6))))){continue;}
 let radius=unpack4x8unorm(tmp[u32(at.y*i32(arg(5))+at.x)])[ch]*s*0.5*arg(1);
 let d=abs(center-(vec2f(at)+0.5)*s);
 let mark=select(1.0-smoothstep(radius-0.7,radius+0.7,length(d)),clamp(radius-max(d.x,d.y)+0.5,0.0,1.0),arg(3)>0.0);
 left*=1.0-mark*min(1.0,radius*2.0);
 }}
 c[ch]=1.0-(1.0-arg(8u+u32(ch)))*left;
 }`+(d?.body??``)}]}function aa(e,t,n,r,i){let a=(e,...t)=>[{body:e,args:t}],o=(...e)=>e.map(e=>Number(t[e])),s=e=>t[e].slice(0,3).map(e=>e/255),c=Number(t.angle)*Math.PI/180;switch(e){case`Gaussian Blur`:case`Bloom`:case`Sharpen`:return ra(e,t,n*r);case`Halftone`:return ia(t,n,r);case`Flip`:return a(`c=sampleAt(select(p,size-1-p,vec2<bool>(arg(0)>0.0,arg(1)>0.0))).rgb;`,+(t.mode!==`VERTICAL`),+(t.mode!==`HORIZONTAL`));case`Mirror`:return a(`
 let center=vec2f(arg(0),arg(1));var q=vec2f(p);
 if(arg(2)>0.0){
 let d=q-center;let a=atan2(d.y,d.x);let slice=6.28318530718/arg(2);
 let b=fract(a/slice)*slice;let t=min(b,slice-b);
 q=center+length(d)*vec2f(cos(t),sin(t));
 }else{
 if(arg(3)>0.0&&q.x>center.x){q.x=floor(2.0*center.x-q.x+0.5);}
 if(arg(4)>0.0&&q.y>center.y){q.y=floor(2.0*center.y-q.y+0.5);}
 }
 c=bilinear(q).rgb;`,n*(.5+Number(t.offsetX)*.5)-.5,r*(.5+Number(t.offsetY)*.5)-.5,t.mode===`KALEIDOSCOPE`?Number(t.segments):0,+(t.mode!==`VERTICAL`),+(t.mode!==`HORIZONTAL`));case`Vignette`:return a(`
 let q=pos-res*0.5;
 let dist=select(length(q)/length(res)*2.8284271,length(q/res)*2.0,arg(3)>0.0);
 c*=1.0-smoothstep(arg(1)-arg(2),arg(1)+arg(2),dist)*arg(0);`,...o(`strength`,`radius`,`softness`),+(t.shape===`ELLIPSE`));case`Pixelate`:{let e=Math.max(1,Math.floor(n*Number(t.scaleXOverride||t.scale))),i=Math.max(1,Math.floor(r*Number(t.scaleYOverride||t.scale)));if(e>n||i>r)return null;let a=[e,i],o=na(t.palette,a.length);if(!o)return null;let s=e*i,c=s*2<=n*r,l=`p*vec2i(i32(arg(0)),i32(arg(1)))/size`,u=c?`vec2i(i32(i)%down.x,i32(i)/down.x)`:l,d={args:[...a,...o.args],extra:o.extra,body:`
 let down=vec2i(i32(arg(0)),i32(arg(1)));
 let cell=vec2f(${u});
 var total=vec3f(0);
 for(var y=0;y<8;y++){for(var x=0;x<8;x++){
 let q=vec2i((cell+(vec2f(f32(x),f32(y))+0.5)/8.0)*(res/vec2f(down)));
 total+=working(sampleAt(q).rgb);
 }}
 c=shown(total/64.0);
 ${o.body}`};if(!c)return[{...d,native:!0}];let f=s*4;return[{...d,prepare:!0,scratch:f,count:s,body:d.body+`tmp[i]=pack4x8unorm(vec4f(c,1));`},{args:a,prepare:!0,scratch:f,body:`
 let cell=${l};
 dst[i]=tmp[u32(cell.y*i32(arg(0))+cell.x)];`}]}case`Channel Mixer`:return a(`c=vec3f(dot(c,triple(0)),dot(c,triple(3)),dot(c,triple(6)));`,...o(`rr`,`rg`,`rb`,`gr`,`gg`,`gb`,`br`,`bg`,`bb`));case`Duotone`:return a(`
 let l=lum(c);let shadow=pow(max(0.0,1.0-l),max(0.25,arg(9)));
 let glow=0.72*pow(max(0.0,4.0*l*(1.0-l)),max(0.25,arg(10)));
 c=mix(mix(triple(6),triple(3),glow),triple(0),shadow);`,...s(`shadowColor`),...s(`highlightColor`),...s(`paperColor`),...o(`shadowCurve`,`highlightCurve`));case`Gradient Map`:return a(`
 let l=lum(c)*2.0;
 c=mix(c,select(mix(triple(0),triple(3),l),mix(triple(3),triple(6),l-1.0),l>=1.0),arg(9));`,...s(`color1`),...s(`color2`),...s(`color3`),Number(t.mix));case`Solarize`:return a(`
 let t=clamp(arg(0),0.01,0.99);let band=0.5*min(t,1.0-t);
 let reflected=max(vec3f(0),t-(c-t)*(t/(1.0-t)));
 c=mix(c,reflected,arg(1)*smoothstep(vec3f(t-band),vec3f(t+band),c));`,Number(t.threshold)/255,Number(t.strength));case`Convolve`:case`Emboss`:{let n=e===`Emboss`,r=rr[t.kernel];if(!n&&!r?.matrix)return null;let i=n?Array.from({length:9},(e,t)=>(t%3-1)*Math.cos(c)-(Math.floor(t/3)-1)*Math.sin(c)):r.matrix.flat();return a(`
 let side=i32(arg(0));var v=vec3f(0);
 for(var j=0;j<side*side;j++){
 let q=vec2i(j%side,j/side)-side/2;
 let s=sampleAt(p+select(q*vec2i(1,-1),q,arg(1)>0.0)).rgb;
 v+=select(working(s),s,arg(1)>0.0)*arg(u32(j)+3u);
 }
 c=select(shown(clamp(v,vec3f(0),vec3f(1))),mix(v+128.0/255.0,c,arg(2)),arg(1)>0.0);`,n?3:r.width,+n,Number(t.blend??0),...i.map(e=>(e??0)*Number(t.strength)))}case`Median Filter`:{let e=Number(t.radius);if(!Number.isInteger(e)||e<1||e>8)return null;let n=[];for(let t=-e;t<=e;t++)for(let r=-e;r<=e;r++)r*r+t*t<=e*e&&n.push(r,t);return a(`
 var m=vec3f(0);
 for(var bit=128;bit>0;bit=bit/2){
 let next=m+f32(bit);var below=vec3i(0);
 for(var j=0u;j<u32(arg(0));j++){
 let q=vec2i(i32(arg(2u+2u*j)),i32(arg(3u+2u*j)));
 below+=select(vec3i(0),vec3i(1),round(sampleAt(p+q).rgb*255.0)<next);
 }
 m=select(m,next,below<=vec3i(i32(arg(0))/2));
 }
 c=select(c,m/255.0,abs(c*255.0-m)>=vec3f(arg(1)+0.5));`,n.length/2,Number(t.threshold),...n)}case`Rotate`:{let e=-c-Number(t.spinPerFrame)*i*Math.PI/180;return a(`
 let d=pos-res*0.5;
 let q=(res-1.0)*0.5+vec2f(d.x*arg(0)-d.y*arg(1),d.x*arg(1)+d.y*arg(0));
 let edge=min(q,res-1.0-q);
 c=mix(triple(2),bilinear(q).rgb,clamp(min(edge.x,edge.y)+1.0,0.0,1.0));`,Math.cos(e),Math.sin(e),...s(`bgColor`))}case`Chromatic aberration`:case`Channel separation`:{let n=e===`Channel separation`;return n&&(t.aOpacity!==1||t.aOffsetX||t.aOffsetY)?null:a(`
 let scale=select(1.0,length(vec2f(p)-res*0.5)/length(res*0.5),arg(0)>0.0);
 for(var ch=0u;ch<3u;ch++){
 let v=triple(2u+ch*3u);let q=vec2f(p)+v.xy*scale;
 c[ch]=bilinear(q)[ch]*v.z;
 if(arg(1)>0.0&&any(q>=res)){c[ch]=0.0;}
 }`,+(!n&&t.mode===`AXIAL`&&!!t.radial),+n,...[`r`,`g`,`b`].flatMap((e,r)=>!n&&t.mode===`AXIAL`?[(r-1)*Math.cos(c)*Number(t.strength),(r-1)*Math.sin(c)*Number(t.strength),1]:[...o(e+`OffsetX`,e+`OffsetY`),Number(t[e+`Opacity`]??1)]))}default:return null}}const oa=`
fn thresholdAt(pixel:vec2i,base:u32)->f32{
 let shape=vec2i(i32(arg(base)),i32(arg(base+1u)));
 let scale=vec2i(i32(arg(base+2u)),i32(arg(base+3u)));
 let shift=vec2i(i32(arg(base+4u)),i32(arg(base+5u)));
 let cell=((pixel+shift)/scale)%shape;
 return arg(base+6u+u32(cell.y*shape.x+cell.x));
}`;function sa(e,t,n){let r=t.palette,a=r?.options;if(!a)return null;if(a.colors?.length){let i=ta(r,e===`Quantize`);if(!i||e===`Quantize`)return i;let a=la(t,n);return a?(i.args.push(...a),i.extra+=oa,i.body=`
 let count=u32(arg(0));let first=nearestColor(c,0u);
 let threshold=thresholdAt(p,3u+count*6u);
 let a=working(first);let diff=working(c)-a;
 var second=first;var share=0.0;var least=dot(diff,diff);
 for(var j=0u;j<count;j++){
   let ink=triple(3u+6u*j);let line=working(ink)-a;
   let length2=dot(line,line);if(length2<1e-6){continue;}
   let t=clamp(dot(diff,line)/length2,0.0,1.0);let miss=diff-line*t;
   let cost=dot(miss,miss)+length2*0.02*t*(1.0-t);
   if(cost<least){least=cost;second=ink;share=t;}
 }
 let rises=lum(second)>=lum(first);
 let lighter=select(1.0-share,share,rises)>mix(0.999,0.001,threshold);
 c=select(first,second,lighter==rises);`,i):null}if(r.name!==`nearest`)return null;let o=a.levels??256;if(!Number.isInteger(o)||o<1||o>256)return null;if(o===1)return{args:[],body:`c=vec3f(0);`};if(e===`Quantize`)return{args:Array.from(i(o)),body:`
 for(var j=0;j<3;j++){c[j]=arg(u32(round(c[j]*255.0)))/255.0;}`};let s=la(t,n);return s?{args:[o-1,...s],extra:oa,body:`
 let q=arg(0);let bias=(thresholdAt(p,1u)-0.5)/q;
 var tone=floor((working(c)+bias)*q+0.5)/q;
 if(params[2]>0.0){
  tone=shown(clamp(floor(tone*1e6+0.5)/1e6,vec3f(0),vec3f(1)));
  if(q<255.0){tone=floor(tone*q+0.5)/q;}
 }
 c=tone;`}:null}const G=`
fn bin(rgb:vec3f)->u32{
 let v=vec3u(round(rgb*255.0));
 return (2126u*v.r+7152u*v.g+722u*v.b+5000u)/10000u;
}`;function ca(e,t,n){let r=Math.round(Number(e.tileSize)/4)*4,i=Number(e.clipLimit);if(!Number.isInteger(r)||r<8||r>64||i<1||i>10)return null;let a=Math.ceil(t/r),o=Math.ceil(n/r),s=a*o,c=[r,a,o,Math.max(1,Math.round(i*r*r/256))],l=s*256*4;return[{args:c,extra:G,scratch:l,count:s,prepare:!0,body:`
 let side=i32(arg(0));let n=u32(arg(1));
 let origin=vec2i(i32(i%n),i32(i/n))*side;
 var hist:array<u32,256>;
 let period=max(vec2i(1),2*(size-1));
 for(var j=0;j<side*side;j++){
  let q=(origin+vec2i(j%side,j/side))%period;
  let y=bin(sampleAt(min(q,period-q)).rgb);
  hist[y]++;
 }
 let limit=u32(arg(3));var excess=0u;
 for(var j=0u;j<256u;j++){excess+=hist[j]-min(hist[j],limit);hist[j]=min(hist[j],limit);}
 var rest=excess%256u;let stride=256u/max(1u,rest);
 var sum=0u;
 for(var j=0u;j<256u;j++){
  sum+=hist[j]+excess/256u;
  if(rest>0u&&j%stride==0u){sum++;rest--;}
  tmp[256u*i+j]=(sum*255u+u32(side*side)/2u)/u32(side*side);
 }`},{args:c,extra:G,scratch:l,body:`
 let y=i32(bin(c));
 let side=i32(arg(0));let span=side*2;
 let delta=max(vec2i(0),p*2+1-side);
 let a=delta/span;
 let b=min(vec2i(i32(arg(1)),i32(arg(2)))-1,a+1);
 let f=delta-a*span;
 let scale=i32(arg(1));
 let off=vec4u((vec4i(a.y,a.y,b.y,b.y)*scale+vec4i(a.x,b.x,a.x,b.x))*256+y);
 let top=i32(tmp[off.x])*(span-f.x)+i32(tmp[off.y])*f.x;
 let bottom=i32(tmp[off.z])*(span-f.x)+i32(tmp[off.w])*f.x;
 let mapped=top*(span-f.y)+bottom*f.y;
 let divisor=max(y,1)*span*span;
 let base=select(vec3i(1),vec3i(round(c*255.0)),y>0);
 c=vec3f((base*mapped+divisor/2)/divisor)/255.0;`}]}function la(e,t){let n=e.thresholdMapScaleX,r=e.thresholdMapScaleY,i=e.temporalPhases;if(typeof n!=`number`||typeof r!=`number`||typeof i!=`number`||!de.thresholdMap.options.some(({value:t})=>t===e.thresholdMap)||![n,r].every(e=>Number.isInteger(e)&&e>=1&&e<=5)||!Number.isInteger(i)||i<1||i>8)return null;let{thresholdMap:a,width:o,height:s}=ot(String(e.thresholdMap)),c=t%i,l=a.flat();return[o,s,n,r,Math.floor(c*o*n/i),Math.floor(c*s*r/i),...e.thresholdPolarity===et.CLASSIC?l.map(e=>1-Math.fround(e)):l]}function ua(e,t){let n=e.length===1&&e[0].kind===`gray`,r=[e.length,+(t||n)],i=[];for(let t of e)if(f(t,r),t.kind===`curve`){r[r.length-7]=2+e.length*8+i.length;for(let e of t.lut)i.push(e/255)}return{native:n,args:r.concat(i),body:`
 for(var k=0u;k<u32(arg(0));k++){
  let j=2u+8u*k;let t=u32(arg(j+7u));let a=triple(j);let b=arg(j+3u);let f=triple(j+4u);
  switch t{
    case 0u:{
      var n=working(c)*a.z+a.x/255.0-0.5;
      n=n+a.y*(n-1.0)*n*(n-0.5)+0.5;
      c=shown(pow(max(n,vec3f(0)),vec3f(1.0/max(abs(b),0.0001))));
    }
    case 1u:{c=mix(c,1.0-c,f);}
    case 2u:{
      if(params[2]>0.0){
        let l=light(c);
        let gray=fma(l.b,0.0722,fma(l.r,0.2126,l.g*0.7152));
        c=screen(vec3f(gray));
      }else{c=vec3f((c.x+c.y+c.z)/3.0);}
    }
    case 3u:{
      let v=c*255.0;
      let sep=min(vec3f(255),vec3f(
        0.393*v.r+0.769*v.g+0.189*v.b,
        0.349*v.r+0.686*v.g+0.168*v.b,
        0.272*v.r+0.534*v.g+0.131*v.b));
      let mixed=v+(sep-v)*a.x;
      c=select(floor(mixed+0.5),mixed,arg(1)>0.0)/255.0;
    }
    case 4u:{c=floor(floor(c*255.0/a.x+0.5)*a.x+0.5)/255.0;}
    case 5u:{
      let v=clamp((working(c)-a.x)/max(0.000001,a.y-a.x),vec3f(0),vec3f(1));
      c=shown(clamp(a.z+pow(v,vec3f(f.x))*(b-a.z),vec3f(0),vec3f(1)));
    }
    default:{
      let offset=u32(a.y);
      if(a.x==4.0){
        let l=lum(c);let m=arg(offset+4u*u32(floor(l*255.0+0.5)));
        c=mix(vec3f(m),clamp(c*(m/max(l,0.000001)),vec3f(0),vec3f(1)),clamp(l*50.0,0.0,1.0));
      }else{
        for(var channel=0u;channel<3u;channel++){
          if(a.x==0.0||a.x>4.0||u32(a.x)==channel+1u){
            c[channel]=arg(offset+4u*u32(floor(c[channel]*255.0+0.5))+select(0u,channel,a.x>4.0));
          }
        }
      }
    }
  }
  c=clamp(c,vec3f(0),vec3f(1));
  if(arg(1)==0.0){c=rounded(c);}
 }`}}async function K(e){let t=performance.now(),{imageData:n,width:r,height:i,linearize:a,stepOutputs:o=!0,chain:s}=e;if(!e.inputBitmap&&n.byteLength!==r*i*4||!e.inputBitmap&&!v(n))return null;let c=function(e){let{chain:t,width:n,height:r,frameIndex:i,stepOutputs:a=!0}=e,o=n*r;if(!o||o*4*(a?t.length:1)>67108864||!t.length||t.length>16||e.displayP3||e.convertGrayscale)return null;let s=t.some(e=>e.branch),c=s||t.some(e=>e.mix);if(s&&e.sourceData||c&&t.some(e=>U(e.filterName)))return null;let l=[],u=[],d=!1,f=e=>{let n=e-u.length+1,r=l.length;for(let i=n;i<=e;i++)(i===e||a||t[i].previewSize)&&l.push({index:i,prefix:l.length>r,passes:[ua(u.slice(0,i-n+1),d)]});u=[],d=!1};for(let[a,o]of t.entries()){if(o.area||(o.resolution??1)!==1)return null;let t=o.filterName,c=y[t];if(!c)return null;let h=b(o.options),p=c.colorOperation?.(h);if(p){if(p.kind===`posterize`&&!m(p.levels)||Object.values(p).some(e=>typeof e==`number`&&!Number.isFinite(Math.fround(e))))return null;(s||o.mix)&&f(a-1),p.kind===`adjust`&&p.highPrecision&&!d&&(f(a-1),d=!0),u.push(p),(s||o.mix)&&f(a);continue}f(a-1);let g={...c.defaults,...h},_=null;if(t===`Quantize`||t===`Ordered`){let e=sa(t,g,i);e&&(_=[e])}else if(t!==`Halftone`&&t!==`Pixelate`&&t!==`Binarize`&&t!==`Scanline`&&t!==`Thermal Printer`&&!oe(g.palette))return null;else if(H.has(t))_=H.get(t)(g,n,r,i);else if(t===`CLAHE`)_=ca(g,n,r);else if(U(t)){let t=ee(e,a,g);if(!t||t.passes.some(e=>!e.args.every(Number.isFinite)))return null;l.push(t);continue}else _=aa(t,g,n,r,i);if(!_||_.some(e=>!e.args.every(Number.isFinite)))return null;l.push({index:a,passes:_})}if(f(t.length-1),c&&!ui(t,l))return null;if(!a)for(let e of l){let i=se(n,r,t[e.index].previewSize);i&&(e.preview=i)}return{stages:l}}(e);if(!c)return null;let{stages:l}=c,u=await d(l,n,r,i,a,o,e.inputBitmap);if(!u)return null;let f=u.frames,h=f[f.length-1]??/* @__PURE__ */ new ArrayBuffer(0),p={...u.output?{bitmap:u.output}:{},imageData:h,width:r,height:i,prevInputs:{},prevOutputs:{},emaMaps:{},stepTimes:s.map((e,n)=>({id:e.id,name:e.displayName,filterName:e.filterName,ms:n?0:performance.now()-t,backend:n?`Fused`:`WebGPU`}))};for(let{index:t,history:a}of l){let c=s[t];a?.needsInput&&(p.prevInputs[c.id]=t===0?n.slice(0):f[t-1].slice(0)),(o||a)&&(p.prevOutputs[c.id]={width:r,height:i,imageData:!e.shareFinalOutput&&t===s.length-1?h.slice(0):f[t]})}for(let{index:e,preview:t}of l)t&&((p.previews??=Object.create(null))[s[e].id]={...t,imageData:u.previews.get(e)});return p}const q=e=>!e.area&&(e.resolution??1)===1&&si.has(e.filterName),J=/* @__PURE__ */ new Map,Y=e=>e.slice().sort((e,t)=>e-t)[Math.floor(e.length/2)];function S(e,t,n){if(e.byteLength!==t.byteLength||e.byteLength%4!=0)return!1;let r=new Uint32Array(e),i=new Uint32Array(t);for(let e=0;e<r.length;e++){let t=r[e],a=i[e];if(t!==a){if(!n)return!1;for(let e=0;e<32;e+=8)if(Math.abs((t>>>e&255)-(a>>>e&255))>n)return!1}}return!0}function Z(e,t){try{let n=JSON.stringify([_,ie(),e.width,e.height,e.stepOutputs!==!1,!!e.shareFinalOutput,e.linearize,e.wasmAcceleration,e.webglAcceleration,e.autoFuse!==!1,t,e.chain.map(e=>[e.filterName,e.previewSize,e.options,e.mix,e.branch])]);return n.length<=65536?n:``}catch{return``}}function da(e,t){return e.filterName===`Flip`&&!e.mix&&!e.branch||x(e,t)}async function eo(e,t,n){let r=e.chain.length-1;for(;r>0&&!ai.has(e.chain[r].filterName);)r--;if(s&&!e.chain.slice(0,r).every(t=>da(t,e.linearize)))return!1;if(e.chain.some(e=>U(e.filterName)))return!0;let i=Math.min(e.width,256),a=Math.min(e.height,192),o=new Uint8Array(i*a*4),c=42719;for(let e=0;e<o.length;e++)e%4==3?o[e]=255:e<o.length/3?o[e]=e>>2&255:e<2*o.length/3?o[e]=Math.imul(e+3,0x9e3779b1)>>>12&255:(c=Math.imul(c,1664525)+0x3c6ef35f>>>0,o[e]=c>>>24);e.linearize&&r>0&&o.set([47,220,2,255,174,246,3,255,84,58,162,255,237,212,224,255]);let l={...e,width:i,height:a,imageData:o.buffer,stepOutputs:r>0,chain:e.chain.map(({previewSize:e,...t})=>t),prevOutputs:{},prevInputs:{},emaMaps:{}},u=await K(l);if(!u)return!1;let d=await t(l,0,!0);for(let t=0;t<r;t++){let{id:n}=e.chain[t],r=u.prevOutputs[n],i=d.prevOutputs[n];if(!r||!i||!S(r.imageData,i.imageData,0))return!1}let f=e.chain.filter(e=>ii.has(e.filterName)).length>1;return S(u.imageData,d.imageData,f?0:n)}function Q(e,t){return e.hasVideoInput&&e.isAnimating&&e.stepOutputs===!1&&!s&&!e.chain.some(e=>U(e.filterName))&&(t.bitmapEligible=!0),t}async function to(e,t,n,r,i){let a=Z(e,r);if(!a)return n(e,t);let o=J.get(a);if(o||(J.size>=128&&J.delete(J.keys().next().value),o={reference:[],trial:[],drawing:0},J.set(a,o)),o.use===!1)return n(e,t);if(o.use===!0||o.confirm){let r=performance.now(),i=await K(e).catch(()=>null);if(!i)return n(e,t);if(!o.confirm)return Q(e,i);let a=performance.now()-r,s=Y(o.reference.slice(1));return o.confirm.push(a),(a>2*s||o.confirm.length>=3)&&(o.use=o.confirm.length>=3&&Y(o.confirm)<.95*s,delete o.confirm),i}if(e.chain.length>1&&!function(e){let t=new Uint32Array(e),n=Math.ceil(t.length/256)|1;for(let e=n;e<t.length;e+=n)if(t[e]!==t[0])return!0;return!1}(e.imageData)||!v(e.imageData))return n(e,t);let c=performance.now(),l=await n(e,t),u=performance.now()-c;if(o.drawing+=u,o.reference.length<6&&o.reference.push(u),o.reference.length<3)return l;let d=async()=>{let t=o.drawing,i=performance.now(),a=await K(e).catch(()=>null),c=performance.now()-i,u=s&&e.chain.length>1?0:r;if(!a||a.width!==l.width||a.height!==l.height||!S(a.imageData,l.imageData,u)||Object.entries(l.prevInputs).some(([e,t])=>!a.prevInputs[e]||!S(t,a.prevInputs[e],u))||!function(e,t){if(!e.previews&&!t.previews)return!0;let n=Object.entries(e.previews??{});if(n.length!==Object.keys(t.previews??{}).length)return!1;for(let[e,r]of n){let n=t.previews?.[e];if(!n||r.width!==n.width||r.height!==n.height||n.imageData.byteLength!==r.imageData.byteLength)return!1;let i=new Uint8Array(r.imageData),a=new Uint8Array(n.imageData),o=0;for(let e=0;e<i.length;e++){let t=Math.abs(i[e]-a[e]);if(t>32)return!1;o+=t}if(o>i.length)return!1}return!0}(l,a)||Object.entries(l.prevOutputs).some(([e,t])=>!a.prevOutputs[e]||a.prevOutputs[e].width!==t.width||a.prevOutputs[e].height!==t.height||!S(t.imageData,a.prevOutputs[e].imageData,u))){o.use=!1;return}if(o.trial.push({elapsed:c,overlap:o.drawing-t}),o.trial.length<4)return;let d=o.trial.slice(1),f=Y(o.reference.slice(1)),h=.95*f;Y(d.map(({elapsed:e,overlap:t})=>e-Math.min(t,f)))>=h||!await eo(e,n,u).catch(()=>!1)?o.use=!1:Y(d.map(e=>e.elapsed))<h?o.use=!0:o.confirm=[]};return i?i(d):await d(),l}async function no(e){let t=await K(e);return t&&Q(e,t)}function ro(e){return e.stepOutputs===!1&&e.hasVideoInput&&e.isAnimating&&e.chain.length>0&&e.chain.every(e=>q(e)&&!U(e.filterName))&&(e.chain.every(t=>x(t,e.linearize))||e.webglAcceleration&&J.get(Z(e,1))?.use===!0)}function x(e,t){if(e.branch||e.mix)return!1;if(e.filterName===`Invert`)return!e.options?.invertA;if(e.filterName===`Grayscale`)return!t;if(e.filterName!==`Posterize`)return!1;let n=y.Posterize.colorOperation?.(b(e.options));return n?.kind===`posterize`&&m(n.levels)}function io(e,t){if(e.some((e,t)=>e.area||e.branch||e.mix||t>0&&U(e.filterName)))return[];let n=[];for(let r=0;r<e.length;){if(!q(e[r])){r++;continue}let i=r++;for(;r<e.length&&q(e[r]);)r++;let a=e.slice(i,r).every(e=>da(e,t));(r===e.length||a)&&r-i>=2&&!e.slice(i,r).some(e=>U(e.filterName))&&n.push({from:i,end:r})}return n}async function ao(e,t,n,r){let{chain:i,width:a,height:o,stepOutputs:s=!0,imageData:c}=e;if(!i.length||!i.some(q)||a*o*4!==c.byteLength)return t(e,0);if(i.every(t=>q(t)&&x(t,e.linearize))&&c.byteLength*(s?i.length:1)<=67108864){if(!v(c))return t(e,0);if(!s&&i.some(e=>e.previewSize)){let n=await K(e).catch(()=>null);return n?Q(e,n):t(e,0)}let n=performance.now(),r=i.map(e=>y[e.filterName]?.colorOperation?.(b(e.options))),l=await ne(c,r,s).catch(()=>null);return l?Q(e,{width:a,height:o,imageData:l[l.length-1],prevInputs:{},emaMaps:{},prevOutputs:s?Object.fromEntries(i.map((t,n)=>[t.id,{width:a,height:o,imageData:!e.shareFinalOutput&&n===i.length-1?l[n].slice(0):l[n]}])):{},stepTimes:i.map((e,t)=>({id:e.id,name:e.displayName,filterName:e.filterName,ms:t?0:performance.now()-n,backend:t?`Fused`:`WebGPU`}))}):t(e,0)}if(a*o<16384||!e.webglAcceleration)return t(e,0);if(i.every(q))return n?.(0),to(e,0,t,1,r);let l=io(i,e.linearize).filter(({from:t,end:n})=>{let r=Z({...e,chain:i.slice(t,n)},+(n===i.length));return!!r&&J.get(r)?.use!==!1});if(!l.length||!v(c))return t(e,0);let u=0,d={width:a,height:o,imageData:c,stepTimes:[],prevOutputs:{},prevInputs:{},emaMaps:{}};async function f(n,a){if(n===u)return;let o={...e,width:d.width,height:d.height,imageData:d.imageData,chain:i.slice(u,n).map((e,t)=>({...e,place:e.place??u+t}))},s=a?await to(o,u,t,+(n===i.length),r):await t(o,u);d.width=s.width,d.height=s.height,d.imageData=s.imageData,d.stepTimes.push(...s.stepTimes),Object.assign(d.prevInputs,s.prevInputs),Object.assign(d.prevOutputs,s.prevOutputs),Object.assign(d.emaMaps,s.emaMaps),s.previews&&Object.assign(d.previews??=Object.create(null),s.previews),u=n}for(let e of l)await f(e.from,!1),await f(e.end,!0);return await f(i.length,!1),d}export{ro as canPresent,io as mixedSpans,no as present,ao as render};