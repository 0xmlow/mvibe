// MLow's MOSH LAB inside the layer stack: the same GLSL passes and presets, read from the MOSH LAB source files so the two never drift.
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const get=f=>fetch('apps/moshlab/'+f).then(r=>r.text());
const [fxSrc,ovSrc,noiseSrc]=await Promise.all([get('effects.js'),get('overlays.js'),get('noise.js')]);
const {EFFECTS,PRELUDE}=new Function(fxSrc+';return{EFFECTS,PRELUDE}')();
const grab=n=>{const a=ovSrc.indexOf(`const ${n} =`),b=ovSrc.indexOf('\n];',a);return new Function(`return ${ovSrc.slice(ovSrc.indexOf('[',a),b+2)}`)()};
const NOISE=new Function('window',noiseSrc+';return window.NOISE')({});
export const PLATES=NOISE.plates;
const clean=s=>s.replace(/[^\x20-\x7e]/g,'').replace(/\s+/g,' ').trim().toLowerCase().replace(/^./,c=>c.toUpperCase()).replace(/\b(vhs|crt|led|rgb|tv|n3w|jpeg|rpm)\b/gi,m=>m.toUpperCase());

let gl,quad,progs={},tex={},size='';
function boot(){if(gl)return;const c=mk(4,4);gl=c.getContext('webgl',{preserveDrawingBuffer:true,premultipliedAlpha:false});if(!gl)throw Error('This browser cannot run the glitch effects');quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);c.addEventListener('webglcontextlost',()=>{gl=null;progs={};tex={};size=''})}
function prog(frag,id){if(progs[id])return progs[id];const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(id+': '+gl.getShaderInfoLog(o));return o};const p=gl.createProgram();
  gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a_pos;varying vec2 v_uv;void main(){v_uv=a_pos*.5+.5;gl_Position=vec4(a_pos,0.,1.);}'));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,PRELUDE+frag));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(id+' did not link');return progs[id]=p}
function texture(k,src){const t=tex[k]??=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const plates={};
async function plate(id,t){const p=NOISE.plates.find(x=>x.id===id)||NOISE.plates[0];if(!plates[p.id]){const i=new Image();i.src=`apps/moshlab/noise/${p.id}.jpg`;await i.decode();plates[p.id]=i}const k=Math.floor(t*p.n)%p.n,c=mk(NOISE.px,NOISE.px);c.getContext('2d').drawImage(plates[p.id],k%p.cols*NOISE.px,Math.floor(k/p.cols)*NOISE.px,NOISE.px,NOISE.px,0,0,NOISE.px,NOISE.px);return c}

async function run(c,def,p,t){
  boot();const w=c.width,h=c.height;gl.canvas.width=w;gl.canvas.height=h;
  // Pictures with see-through areas keep their shape: the glitch runs on the picture, then the outline is put back.
  const pl=def.id==='plate'?await plate(p.plate,t):null;boot();
  const P=prog(def.frag,def.id),feed=/u_prev/.test(def.frag),out=mk(w,h),x=out.getContext('2d');
  const src=texture('src',c);let prev=texture('prev',c);if(pl)texture('plate',pl);
  const U=n=>gl.getUniformLocation(P,n),steps=feed?10:1;
  for(let s=0;s<steps;s++){
    if(s)prev=texture('prev',gl.canvas);
    gl.viewport(0,0,w,h);gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,quad);const a=gl.getAttribLocation(P,'a_pos');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    [[src,'u_tex'],[prev,'u_prev'],[tex.plate||src,'u_plate']].forEach(([q,n],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,q);gl.uniform1i(U(n),i)});gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(U('u_res'),w,h);gl.uniform1f(U('u_t'),((t-(steps-1-s)/60)%1+1)%1);gl.uniform1f(U('u_seed'),(p.seed*37.17)%100);
    for(const q of def.params){const v=p[q.k];if(q.type==='text')continue;if(q.type==='color')gl.uniform3f(U('p_'+q.k),...hex(v));else gl.uniform1f(U('p_'+q.k),q.type==='select'?Math.max(0,q.options.indexOf(v)):+v)}
    gl.drawArrays(gl.TRIANGLES,0,3)}
  x.drawImage(gl.canvas,0,0);x.globalCompositeOperation='destination-in';x.drawImage(c,0,0);return out}

// Effects drawn by MOSH LAB's own overlay artist (type, emoji, petals) stay in the full MOSH LAB.
const own=EFFECTS.filter(e=>!e.ovDraw);
const spec=q=>q.type==='select'?{k:q.k,label:q.label,opts:q.options,def:q.options[q.def]}:q.type==='color'?{k:q.k,label:q.label,color:1,def:q.def}:{k:q.k,label:q.label,min:q.min,max:q.max,step:q.step,def:q.def};
export const MOSH=Object.fromEntries(own.map(e=>['m_'+e.id,{label:clean(e.name),by:'MOSH LAB',group:e.id==='dither'?'Dither':'Glitch',moves:/u_t/.test(e.frag),
  params:[...(e.id==='plate'?[{k:'plate',label:'Noise plate',opts:NOISE.plates.map(p=>p.id),def:'shatter'}]:[]),...e.params.map(spec),{k:'seed',label:'Seed',min:1,max:99,step:1,def:7},{k:'t',label:'Moment',min:0,max:1,step:.01,def:.3}],
  run:(c,p,t)=>run(c,e,p,t??p.t)}]));
const params=(id,o)=>{const d=own.find(e=>e.id===id),r={};for(const[k,v]of Object.entries(o||{})){const q=d.params.find(x=>x.k===k);if(q)r[k]=q.type==='select'?q.options[v]:v}return r};
export const MOSH_LOOKS=[...grab('LOOPLAB_PRESETS'),...grab('BUILTIN_PRESETS')].map(p=>({name:clean(p.name),group:'MOSH LAB',loop:p.loop,fx:p.chain.filter(([id])=>own.some(e=>e.id===id)).map(([id,o])=>({id:'m_'+id,p:params(id,o)}))})).filter(p=>p.fx.length);
