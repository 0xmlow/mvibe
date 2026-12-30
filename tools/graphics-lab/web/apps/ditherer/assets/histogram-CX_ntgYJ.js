import{$t as e,Gt as t,Jt as n,Kt as r,Xt as i,hr as a}from"./filter-core-Bzknmn-i.js";var o=`
fn asHalf(v:vec4f) -> vec4f {
  return vec4f(unpack2x16float(pack2x16float(v.xy)),unpack2x16float(pack2x16float(v.zw)));
}
`,s;a(()=>{s=void 0});var c=33554432;function l(e,t){if(!t||!e||e.byteLength!==t.byteLength)return!1;let n=new Uint32Array(t);for(let t=0;t<n.length;t++)if(n[t]!==e[t])return!1;return!0}var u=class{constructor(){this.slots=new Map,this.bytes=0}remove(e){let t=this.slots.get(e);return t&&(this.slots.delete(e),this.bytes-=t.buffer.size),t}borrow(e,t){let n=this.slots.get(e.id);if(n&&n.buffer.size===t&&l(n.output,e.output)&&(!e.needsInput||l(n.input,e.input)))return this.remove(e.id)?.buffer}save(e,t,n,r){if(t.size>c)return!1;for(this.remove(e)?.buffer.destroy();this.bytes+t.size>c||this.slots.size>=16;)this.remove(this.slots.keys().next().value)?.buffer.destroy();return this.slots.set(e,{buffer:t,output:new Uint32Array(n.slice(0)),...r?{input:new Uint32Array(r.slice(0))}:{}}),this.bytes+=t.size,!0}},d=class{constructor(e){this.device=e,this.free=[],this.history=new u,this.retained=0,this.pipelines=new Map}pipeline(e){let t=this.pipelines.get(e);return t||(this.pipelines.size>=64&&this.pipelines.delete(this.pipelines.keys().next().value),t=this.device.createComputePipelineAsync({layout:`auto`,compute:{module:this.device.createShaderModule({code:e}),entryPoint:`process`}}),this.pipelines.set(e,t)),t}take(e,t){let n=this.free.findIndex(n=>n.size===e&&n.usage===t);return n<0?this.device.createBuffer({size:e,usage:t}):(this.retained-=e,this.free.splice(n,1)[0])}release(e){if(e.mapState!==`unmapped`&&e.unmap(),e.size>67108864)e.destroy();else for(this.free.push(e),this.retained+=e.size;this.retained>0x6000000||this.free.length>48;){let e=this.free.shift();this.retained-=e.size,e.destroy()}}},f=0,p;{let a={args:[],prepare:!0,body:`
  let extent=vec2i(i32(arg(0)),i32(arg(1)));
  let point=vec2i(i32(i)%extent.x,i32(i)/extent.x);
  // Match canvas four-bit weights. It steps across a scanline at high
  // precision but maps each row center through the float inverse scale.
  let x=((point.x*2+1)*size.x*8-i32(arg(2)))/extent.x;
  let y=i32((f32(point.y)+0.5)*16.0*arg(3));
  let q=vec2i(x,y)-8;
  let v=interpolate(q/16,vec2f(q%vec2i(16))/16.0);
  dst[i]=pack4x8unorm(v);`};(a.guard?`@group(0) @binding(4) var<storage, read_write> rejected: atomic<u32>;
fn uncertain() { atomicOr(&rejected, 1u); }
`:``)+(a.half?function(){if(s)return s;let a=n()?.gl;if(!a||a.isContextLost())return o;let c=r(a,`gpu:half`,1,1);if(!c)return s=o;let l=e(a,`#version 300 es
precision highp float;
uniform float value;
out vec4 pixel;
void main(){pixel=vec4(value);}`,[`value`]);try{let e=new Float32Array(4);return t(a,c,1,1,l,()=>a.uniform1f(l.uniforms.value??null,.3),i(a)),a.readPixels(0,0,1,1,a.RGBA,a.FLOAT,e),s=e[0]>0&&e[0]<.3?`
fn asHalf(value:vec4f) -> vec4f {
  let normal = bitcast<vec4f>(bitcast<vec4u>(value) & vec4u(0xffffe000u));
  let subnormal = trunc(value*16777216.0)/16777216.0;
  return select(subnormal,normal,abs(value) >= vec4f(0.00006103515625));
}
`:o}finally{a.bindFramebuffer(a.FRAMEBUFFER,null),a.useProgram(null),a.deleteProgram(l.prog)}}():``)+(a.extra??``)+`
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
  ${a.body}
  ${a.prepare?``:a.native?`dst[i]=pack4x8unorm(vec4f(c,alpha));`:`dst[i]=pack4x8unorm(vec4f(rounded(c),alpha));`}
 }`}var m=65536,h=`
@group(0) @binding(0) var<storage,read> pixels:array<u32>;
@group(0) @binding(1) var<storage,read_write> bins:array<atomic<u32>>;
@compute @workgroup_size(256)
fn process(@builtin(global_invocation_id) id:vec3u){
 if(id.x>=arrayLength(&pixels)){return;}
 let rgba=pixels[id.x];
 if(rgba>>24u==0u){return;}
 let color=(rgba<<24u)|((rgba&65280u)<<8u)|((rgba>>8u)&65280u)|(rgba>>24u);
 let hash=(color*2654435761u)>>16u;
 for(var probe=0u;probe<64u;probe++){
  let key=2u*((hash+probe)&65535u);
  let found=atomicCompareExchangeWeak(&bins[key],0u,color);
  if(found.exchanged||found.old_value==color){atomicAdd(&bins[key+1u],1u);return;}
  if(found.old_value==0u){break;}
 }
 atomicStore(&bins[131072u],1u);
}`;async function g(e){if(!e.length||e.byteLength%4||e.byteLength>67108864)return null;let t=await(p??=(async()=>{let e=await navigator.gpu?.requestAdapter();if(!e)return null;let t=await e.requestDevice();return e.info?.isFallbackAdapter,t.lost.then(()=>{f++,p=void 0}),new d(t)})().catch(()=>null));if(!t)return null;let{device:n}=t,r=Math.ceil(e.byteLength/1024);if(r>n.limits.maxComputeWorkgroupsPerDimension)return null;let i=await t.pipeline(h),a=524292,o=[];function s(e,n){let r=t.take(e,n);return o.push(r),r}let c=!1,l=!0;n.pushErrorScope(`validation`),n.pushErrorScope(`out-of-memory`);try{let t=s(e.byteLength,GPUBufferUsage.COPY_DST|GPUBufferUsage.STORAGE),o=s(a,GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC),u=s(a,GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST);n.queue.writeBuffer(t,0,e.buffer,e.byteOffset,e.byteLength);let d=n.createCommandEncoder();d.clearBuffer(o);let f=d.beginComputePass();f.setPipeline(i),f.setBindGroup(0,n.createBindGroup({layout:i.getBindGroupLayout(0),entries:[t,o].map((e,t)=>({binding:t,resource:{buffer:e}}))})),f.dispatchWorkgroups(r),f.end(),d.copyBufferToBuffer(o,0,u,0,a),n.queue.submit([d.finish()]);let p=n.popErrorScope(),h=n.popErrorScope();l=!1;let[g,_]=await Promise.all([p,h,u.mapAsync(GPUMapMode.READ)]);if(g||_)return null;let v=new Uint32Array(u.getMappedRange());if(c=!0,v[m*2])return null;let y=[];for(let e=0;e<m*2;e+=2)v[e+1]&&y.push([v[e],v[e+1]]);return y.sort(([e,t],[n,r])=>r-t||e-n)}finally{l&&(n.popErrorScope(),n.popErrorScope());for(let e of o)c?t.release(e):e.destroy()}}export{g as histogram};