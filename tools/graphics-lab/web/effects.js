// Picture effects. Each one takes a canvas and returns a canvas.
import * as SH from './vendor/shaders.mjs';
import Delaunator from './vendor/delaunator.mjs';
export const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const copy=c=>{const o=mk(c.width,c.height);o.getContext('2d').drawImage(c,0,0);return o};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lum=(d,i)=>(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2])/255;
function rnd(seed){let a=seed*7919+13;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const S=(k,label,min,max,def,step=1)=>({k,label,min,max,def,step}),O=(k,label,opts,def)=>({k,label,opts,def:def??opts[0]}),C=(k,label,def)=>({k,label,color:1,def});
const pixels=(c,fn)=>{const o=copy(c),x=o.getContext('2d'),im=x.getImageData(0,0,o.width,o.height);fn(im.data,o.width,o.height);x.putImageData(im,0,0);return o};
function keep(out,src){const o=copy(out),x=o.getContext('2d');x.globalCompositeOperation='destination-in';x.drawImage(src,0,0,o.width,o.height);return o}

export async function shader(name,uniforms,w,h,frame=0){
  const box=document.createElement('div');box.style.cssText=`position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:-5;opacity:0;pointer-events:none`;document.body.append(box);
  const u={u_fit:2,u_scale:1,u_rotation:0,u_offsetX:0,u_offsetY:0,u_originX:.5,u_originY:.5,u_worldWidth:0,u_worldHeight:0};
  const full={...u,...uniforms};
  if(/u_noiseTexture/.test(SH[name+'FragmentShader'])){const n=SH.getShaderNoiseTexture();if(!n.complete)await n.decode();full.u_noiseTexture=n}
  const m=new SH.ShaderMount(box,SH[name+'FragmentShader'],full,{preserveDrawingBuffer:true},0,frame,1,w*h*1.05);
  const cv=box.querySelector('canvas');
  try{for(let i=0;i<60&&Math.abs(cv.width-w)>2;i++)await wait(20);
    if(Math.abs(cv.width-w)>2){cv.width=w;cv.height=h;m.gl.viewport(0,0,w,h);m.resolutionChanged=true}
    m.render?.(performance.now());await wait(30);m.render?.(performance.now());
    const o=mk(w,h);o.getContext('2d').drawImage(cv,0,0,w,h);return o}
  finally{m.dispose();cv.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();box.remove()}
}
export const col=h=>SH.getShaderColorFromString(h);
async function shot(c,name,u){const im=new Image();im.src=c.toDataURL('image/png');await im.decode();return keep(await shader(name,{u_image:im,...u},c.width,c.height),c)}

let gl;
function glfx(c,fn){gl??=window.fx.canvas();const t=gl.texture(c);gl.draw(t);fn(gl);gl.update();const o=mk(c.width,c.height);o.getContext('2d').drawImage(gl,0,0);t.destroy();return keep(o,c)}

const riso=await fetch('riso.json').then(r=>r.json());
export const INKS=riso.map(r=>r.name);
const ink=n=>riso.find(r=>r.name===n).hex;
function screen(c,inks,cell,grain,paper){
  const w=c.width,h=c.height,x=c.getContext('2d'),d=x.getImageData(0,0,w,h).data,out=mk(w,h),o=out.getContext('2d'),R=rnd(4);
  if(paper){o.fillStyle=paper;o.fillRect(0,0,w,h)}o.globalCompositeOperation='multiply';
  inks.forEach(({hex,angle,tone,dx=0,dy=0})=>{const a=angle*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),D=Math.hypot(w,h);o.fillStyle=hex;o.beginPath();
    for(let v=-D/2;v<D/2;v+=cell)for(let u=-D/2;u<D/2;u+=cell){const px=w/2+u*ca-v*sa,py=h/2+u*sa+v*ca;if(px<0||py<0||px>=w||py>=h)continue;
      const i=((py|0)*w+(px|0))*4;if(d[i+3]<90)continue;const r=Math.sqrt(Math.max(0,tone(d,i)))*cell*.72*(1-grain*.5*R());if(r<.4)continue;o.moveTo(px+dx+r,py+dy);o.arc(px+dx,py+dy,r,0,7)}o.fill()});
  return keep(out,c)}

const palIds=()=>window.ImageToPixel.PALETTES.map(p=>p.id);
let px8;
export const FX={
  riso:{label:'Risograph',by:'riso-colors',params:[O('a','Ink 1',INKS,'Blue'),O('b','Ink 2',INKS,'Bright Red'),S('cell','Dot size',3,24,7),S('shift','Misprint',0,20,4),S('grain','Grain',0,1,.35,.05),C('paper','Paper','#f8f6f0')],
    run:(c,p)=>screen(c,[{hex:ink(p.a),angle:15,tone:(d,i)=>1-lum(d,i)},{hex:ink(p.b),angle:75,tone:(d,i)=>Math.max(0,(d[i]-Math.min(d[i+1],d[i+2]))/255)*.9+.18*(1-d[i+1]/255),dx:p.shift,dy:-p.shift/2}],p.cell,p.grain,p.paper)},
  cmyk:{label:'CMYK print',by:'Paper Shaders',params:[S('size','Dot size',.02,.8,.2,.01),S('contrast','Contrast',0,2,1,.05),S('grain','Grain',0,1,.2,.05),O('type','Dots',['ink','dots','sharp']),C('paper','Paper','#fbfaf5')],
    run:(c,p)=>shot(c,'halftoneCmyk',{u_colorBack:col(p.paper),u_colorC:col('#00b4ff'),u_colorM:col('#fc519f'),u_colorY:col('#ffd800'),u_colorK:col('#231f20'),u_size:p.size,u_contrast:p.contrast,u_softness:1,u_grainSize:.5,u_grainMixer:0,u_grainOverlay:p.grain,u_gridNoise:.2,u_floodC:.15,u_floodM:0,u_floodY:0,u_floodK:0,u_gainC:.3,u_gainM:0,u_gainY:.2,u_gainK:0,u_type:{dots:0,ink:1,sharp:2}[p.type]})},
  glass:{label:'Fluted glass',by:'Paper Shaders',params:[S('size','Rib width',.05,1,.5,.01),S('distortion','Bend',0,1,.6,.01),S('angle','Angle',0,180,0),O('shape','Pattern',['lines','linesIrregular','wave','zigzag','pattern']),O('lens','Glass',['prism','lens','contour','cascade','flat']),S('blur','Blur',0,1,0,.01)],
    run:(c,p)=>shot(c,'flutedGlass',{u_colorBack:[0,0,0,0],u_colorShadow:col('#000000'),u_colorHighlight:col('#ffffff'),u_size:p.size,u_shadows:.25,u_angle:p.angle,u_stretch:0,u_shape:SH.GlassGridShapes[p.shape],u_distortion:p.distortion,u_highlights:.1,u_distortionShape:SH.GlassDistortionShapes[p.lens],u_shift:0,u_blur:p.blur,u_edges:.25,u_marginLeft:0,u_marginRight:0,u_marginTop:0,u_marginBottom:0,u_grainMixer:0,u_grainOverlay:0})},
  water:{label:'Water',by:'Paper Shaders',params:[S('waves','Waves',0,1,.4,.01),S('caustic','Light',0,1,.3,.01),S('layering','Layers',0,1,.5,.01),S('size','Size',.1,3,1,.05)],
    run:(c,p)=>shot(c,'water',{u_colorBack:col('#909090'),u_colorHighlight:col('#ffffff'),u_highlights:.1,u_layering:p.layering,u_edges:.6,u_waves:p.waves,u_caustic:p.caustic,u_size:p.size,u_scale:1.05}).then(o=>{const z=mk(c.width,c.height),k=1+.1*p.waves;z.getContext('2d').drawImage(o,-c.width*(k-1)/2,-c.height*(k-1)/2,c.width*k,c.height*k);return keep(z,c)})},
  pixel:{label:'Pixel art',by:'Image-to-Pixel',params:[S('width','Pixels wide',24,320,110),O('palette','Palette',palIds(),'endesga-32'),O('dither','Dither',window.ImageToPixel.DITHER_METHODS.map(d=>d.id),'bayer4'),S('strength','Dither mix',0,1,.6,.05)],
    run:async(c,p)=>{px8??=await window.ImageToPixel.createPixelator();const r=await px8.process(c,{size:{mode:'width',width:p.width},palette:{source:'builtin',id:p.palette},dither:{method:p.dither,strength:p.strength}});const s=r.toCanvas(1),o=mk(c.width,c.height),x=o.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(s,0,0,o.width,o.height);return o}},
  ascii:{label:'Letters',by:'Graphics Lab',params:[S('cell','Letter size',6,48,14),{k:'set',label:'Letters',text:1,def:' .:MLOW'},C('ink','Ink','#0d0d0d'),C('paper','Paper','#f8f6f0'),O('colour','Colour',['one ink','from picture'])],
    run:(c,p)=>{const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,o=mk(w,h),x=o.getContext('2d'),cw=p.cell*.62;x.fillStyle=p.paper;x.fillRect(0,0,w,h);x.font=`800 ${p.cell}px Archivo`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=p.ink;const s=[...(p.set||' .')];
      const dark=lum(rgb(p.paper),0)<.4;for(let v=p.cell/2;v<h;v+=p.cell)for(let u=cw/2;u<w;u+=cw){const i=((v|0)*w+(u|0))*4;let t=lum(d,i);if(!dark)t=1-t;const ch=s[Math.min(s.length-1,Math.floor(t*s.length))];if(ch===' ')continue;if(p.colour!=='one ink')x.fillStyle=`rgb(${d[i]},${d[i+1]},${d[i+2]})`;x.fillText(ch,u,v)}return keep(o,c)}},
  poly:{label:'Low poly',by:'Delaunator',params:[S('n','Points',100,6000,1800,50),S('edge','Follow edges',0,1,.8,.05),S('seed','Seed',1,99,7)],
    run:(c,p)=>{const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,R=rnd(p.seed),P=[[0,0],[w,0],[0,h],[w,h]];for(let i=0;i<24;i++)P.push([R()*w,0],[R()*w,h],[0,R()*h],[w,R()*h]);
      let tries=0;while(P.length<p.n&&tries++<p.n*60){const x=1+R()*(w-3)|0,y=1+R()*(h-3)|0,i=(y*w+x)*4,g=Math.abs(lum(d,i)-lum(d,i+8))+Math.abs(lum(d,i)-lum(d,i+w*8));if(R()<(1-p.edge)*.3+g*3*p.edge)P.push([x,y])}
      const t=Delaunator.from(P).triangles,o=mk(w,h),x=o.getContext('2d');for(let i=0;i<t.length;i+=3){const[a,b,e]=[P[t[i]],P[t[i+1]],P[t[i+2]]],m=((Math.min(h-1,(a[1]+b[1]+e[1])/3)|0)*w+(Math.min(w-1,(a[0]+b[0]+e[0])/3)|0))*4;x.fillStyle=x.strokeStyle=`rgb(${d[m]},${d[m+1]},${d[m+2]})`;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.lineTo(...e);x.closePath();x.fill();x.stroke()}return keep(o,c)}},
  sort:{label:'Pixel sort',by:'Graphics Lab',params:[S('lo','From',0,1,.35,.01),S('hi','To',0,1,.9,.01),O('dir','Direction',['down','across'])],
    run:(c,p)=>pixels(c,(d,w,h)=>{const u=new Uint32Array(d.buffer),down=p.dir==='down',A=down?w:h,B=down?h:w,at=down?(a,b)=>b*w+a:(a,b)=>a*w+b;for(let a=0;a<A;a++){let s=-1;for(let b=0;b<=B;b++){const l=b<B?lum(d,at(a,b)*4):-1,on=l>=p.lo&&l<=p.hi;if(on&&s<0)s=b;if(!on&&s>=0){const r=[];for(let q=s;q<b;q++)r.push(u[at(a,q)]);const L=v=>(v&255)*.21+(v>>8&255)*.72+(v>>16&255)*.07;r.sort((m,n)=>L(n)-L(m));for(let q=s;q<b;q++)u[at(a,q)]=r[q-s];s=-1}}}})},
  slip:{label:'Slip glitch',by:'Graphics Lab',params:[S('n','Cuts',1,80,22),S('amt','Slide',0,1,.18,.01),S('rgb','Colour split',0,60,14),S('seed','Seed',1,99,3)],
    run:(c,p)=>{const w=c.width,h=c.height,R=rnd(p.seed),o=copy(c),x=o.getContext('2d');for(let i=0;i<p.n;i++){const y=R()*h,k=4+R()*h*.07,s=(R()-.5)*2*w*p.amt;x.clearRect(0,y,w,k);x.drawImage(c,0,y,w,k,s,y,w,k);x.drawImage(c,0,y,w,k,s-Math.sign(s)*w,y,w,k)}
      if(!p.rgb)return o;const a=o.getContext('2d').getImageData(0,0,w,h),s=new Uint8ClampedArray(a.data);for(let y=0;y<h;y++)for(let q=0;q<w;q++){const i=(y*w+q)*4;a.data[i]=s[(y*w+Math.max(0,q-p.rgb))*4];a.data[i+2]=s[(y*w+Math.min(w-1,q+p.rgb))*4+2]}x.putImageData(a,0,0);return o}},
  duo:{label:'Two colours',by:'Graphics Lab',params:[C('dark','Dark','#0d0d0d'),C('light','Light','#f0ece4'),S('mid','Balance',.2,3,1,.05)],
    run:(c,p)=>{const a=rgb(p.dark),b=rgb(p.light);return pixels(c,d=>{for(let i=0;i<d.length;i+=4){const t=lum(d,i)**p.mid;for(let k=0;k<3;k++)d[i+k]=a[k]+(b[k]-a[k])*t}})}},
  stamp:{label:'Stamp',by:'Graphics Lab',params:[S('cut','Cut',.02,.98,.5,.01),C('ink','Ink','#0d0d0d'),O('side','Print',['darks','lights'])],
    run:(c,p)=>{const k=rgb(p.ink);return pixels(c,d=>{for(let i=0;i<d.length;i+=4){let t=(lum(d,i)-p.cut)*14;if(p.side==='darks')t=-t;d[i+3]*=Math.max(0,Math.min(1,t+.5));d[i]=k[0];d[i+1]=k[1];d[i+2]=k[2]}})}},
  ink:{label:'Ink edges',by:'glfx.js',params:[S('strength','Strength',0,1,.35,.01)],run:(c,p)=>glfx(c,g=>g.ink(p.strength))},
  hex:{label:'Hex tiles',by:'glfx.js',params:[S('scale','Tile size',4,100,24)],run:(c,p)=>glfx(c,g=>g.hexagonalPixelate(c.width/2,c.height/2,p.scale))},
  swirl:{label:'Swirl',by:'glfx.js',params:[S('angle','Turn',-12,12,3,.1),S('r','Reach',.1,1,.6,.01)],run:(c,p)=>glfx(c,g=>g.swirl(c.width/2,c.height/2,Math.min(c.width,c.height)*p.r,p.angle))},
  zoom:{label:'Zoom blur',by:'glfx.js',params:[S('strength','Strength',0,1,.3,.01)],run:(c,p)=>glfx(c,g=>g.zoomBlur(c.width/2,c.height/2,p.strength))},
  warp:{label:'Bend',by:'Graphics Lab',params:[O('type','Shape',['arc','wave','bulge','flag','pinch']),S('amt','Amount',-1,1,.35,.01),S('freq','Waves',.5,6,1.5,.1)],
    run:(c,p)=>{const w=c.width,h=c.height,o=mk(w,h*(1+Math.abs(p.amt)*.9)),x=o.getContext('2d'),H=o.height;for(let u=0;u<w;u++){const t=u/w,k=t*2-1;let y=0,s=1;if(p.type==='arc')y=(p.amt>0?k*k:1-k*k)*Math.abs(p.amt)*h*.85;if(p.type==='wave'||p.type==='flag')y=(Math.sin(t*p.freq*6.283)*.5+.5)*Math.abs(p.amt)*h*.8*(p.type==='flag'?t:1);if(p.type==='bulge')s=1+p.amt*.85*(1-k*k);if(p.type==='pinch')s=1+p.amt*.85*k*k;if(s!==1)y=(H-h*s)/2;x.drawImage(c,u,0,1,h,u,y,1.4,h*s)}return o}},
};
export const defaults=id=>Object.fromEntries(FX[id].params.map(p=>[p.k,p.def]));
