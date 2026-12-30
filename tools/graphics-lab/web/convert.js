// The converter window: drop anything, pick what you want, get it back.
import {ZipWriter} from './zip.js';
const $=s=>document.querySelector(s);
const RAW='nef nrw cr2 cr3 crw arw sr2 srf raf rw2 orf dng pef srw raw 3fr dcr erf mrw x3f rwl iiq'.split(' '),VID='mp4 mov m4v webm mkv avi mpg mpeg mts m2ts 3gp wmv flv gif'.split(' '),AUD='mp3 wav m4a aac flac ogg opus aif aiff caf wma'.split(' ');
export const ext=f=>(f.name.split('.').pop()||'').toLowerCase();
export const kind=f=>{const e=ext(f);return AUD.includes(e)||f.type.startsWith('audio/')?'sound':VID.includes(e)||f.type.startsWith('video/')?'moving':'picture'};
const TO={picture:[['jpg','JPG'],['png','PNG'],['pdf','PDF'],['webp','WebP'],['heic','HEIC'],['avif','AVIF'],['tiff','TIFF'],['svg','SVG'],['ico','Icon'],['bmp','BMP']],
  moving:[['gifx','GIF for X'],['gif','GIF'],['gif50','GIF under 50 MB'],['mp4','MP4'],['webm','WebM'],['mov','MOV'],['frames','All frames'],['still','One still']],sound:[['mp3','MP3'],['wav','WAV'],['m4a','M4A'],['flac','FLAC']]};
const ABOUT={jpg:'Opens anywhere. Best for photos.',png:'Full quality, keeps see-through areas.',pdf:'For printing and sending. Several files can become one PDF.',webp:'Small files for websites.',heic:'The iPhone format.',avif:'The smallest files for websites.',tiff:'For print shops. No quality lost.',svg:'Redraws the picture as shapes that scale to any size.',ico:'A website or app icon, six sizes in one file.',bmp:'An old format some machines still ask for.',
  gifx:'Fits what X accepts: under 5 MB and 350 frames.',gif:'Best quality. Can be a large file.',gif50:'High quality, kept under 50 MB.',mp4:'Plays everywhere, with sound.',webm:'Small video for websites.',mov:'For editing on a Mac.',frames:'Every moment as its own picture, in a zip.',still:'One picture from the clip.',mp3:'Plays anywhere.',wav:'No quality lost.',m4a:'Good quality in a small file.',flac:'No quality lost, smaller than WAV.'};
const mb=n=>n<1e6?Math.max(1,Math.round(n/1e3))+' KB':(n/1e6).toFixed(1)+' MB',PART=14*1024*1024;

export async function convert(fs,o,tell=()=>{}){
  const d=new FormData();for(const[k,v]of Object.entries(o))d.append(k,v);
  const big=fs.reduce((a,f)=>a+f.size,0)>20*1024*1024;
  for(const f of fs){if(f.size>400*1024*1024)throw Error(`${f.name} is over 400 MB`);
    if(!big){d.append('file',f,f.name||'picture.png');continue}
    const id=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join(''),n=Math.ceil(f.size/PART);
    for(let i=0;i<n;i++){tell(`Sending ${Math.round(i/n*100)}%`);const r=await fetch(`api/part/${id}/${i}`,{method:'POST',body:f.slice(i*PART,(i+1)*PART)});if(!r.ok)throw Error((await r.json().catch(()=>({}))).error||'The upload stopped. Please try again.')}
    d.append('job',`${id}:${f.name}`)}
  tell('Converting');const r=await fetch('api/convert',{method:'POST',body:d});
  if(!r.ok)throw Error((await r.json().catch(()=>({}))).error||'The converter did not answer. Try a shorter or smaller file.');
  // Read into memory: a browser on a nearly full disk drops big replies when it is asked for a blob.
  const b=new Blob([await r.arrayBuffer()],{type:r.headers.get('Content-Type')||''}),want=+r.headers.get('X-Size');if(want&&b.size!==want)throw Error('The download was cut short. Please try again.');
  return{blob:b,name:decodeURIComponent(r.headers.get('X-Name')||'file'),note:decodeURIComponent(r.headers.get('X-Note')||'')}}

export function setup({el,btn,field,say,addFiles,down}){
  const D=$('#conv');let F=[],to=null,made=[],busy=false;const o={side:'Original',quality:92,start:0,length:0,fps:20,each:.6,page:'Same as picture',join:true,keep:false};
  const save=(b,n)=>{const u=URL.createObjectURL(b);down(u,n);setTimeout(()=>URL.revokeObjectURL(u),30000)};
  const pick=el('input',{type:'file',multiple:true,hidden:true});pick.onchange=()=>{add([...pick.files]);pick.value=''};
  function add(fs){if(busy)return say('Wait for this batch to finish');made=[];F.push(...fs);const k=new Set(F.map(kind));if(!to||!opts().some(x=>x[0]===to)){const e=ext(F[0]);to=k.has('moving')?(e==='gif'?'mp4':'gifx'):k.has('sound')?'mp3':['jpg','jpeg','pdf','svg','webp','avif'].includes(e)?'png':'jpg'}draw()}
  const opts=()=>{const k=new Set(F.map(kind));if(k.size===1){const t=TO[[...k][0]];return k.has('moving')?[...t,...TO.sound]:k.has('picture')&&F.length>1?[...t,['gifx','GIF for X'],['gif','GIF'],['mp4','MP4']]:t}return k.has('sound')?TO.sound:[...TO.picture,...TO.moving]};
  const joins=()=>F.length>1&&(to==='pdf'||(['gif','gifx','gif50','mp4','webm','mov'].includes(to)&&F.every(f=>kind(f)==='picture')));
  async function go(){if(!F.length||busy)return;busy=true;made=[];const side={'Original':0,'4096 px':4096,'2048 px':2048,'1080 px':1080,'600 px':600}[o.side],data={to,side,quality:o.quality,keep:o.keep,start:o.start||0,length:o.length||0,fps:o.fps,each:o.each,page:{'Same as picture':'picture','US Letter':'letter','A4':'a4'}[o.page],join:joins()&&(o.join||to!=='pdf')};
    const jobs=data.join?[F]:F.map(f=>[f]);const mine=made=jobs.map(j=>({from:j.length>1?`${j.length} files`:j[0].name,size:j.reduce((a,f)=>a+f.size,0),state:'Waiting'}));draw();let i=0;
    const one=async()=>{while(i<jobs.length){const n=i++,m=mine[n];try{Object.assign(m,await convert(jobs[n],data,t=>{m.state=t;rows()}));m.state='Done'}catch(e){m.state=e.message;m.bad=true}rows()}};
    await Promise.all([one(),one()]);busy=false;draw();const ok=mine.filter(m=>m.blob).length;say(ok===mine.length?'All done':`${ok} of ${mine.length} converted`)}
  const list=el('div',{id:'convlist'});
  function rows(){const R=made.length?made:F.map(f=>({from:f.name,size:f.size,f}));list.replaceChildren(...R.map(m=>el('div',{className:'crow'+(m.bad?' bad':'')},el('div',{},el('b',{textContent:m.blob?m.name:m.from}),el('small',{textContent:m.blob?`${mb(m.size)} to ${mb(m.blob.size)}. ${m.note||''}`:m.f?mb(m.size):m.state})),
      m.f?btn('Remove',()=>{F=F.filter(x=>x!==m.f);draw()}):null,m.blob?btn('Download',()=>save(m.blob,m.name),{className:'main'}):null,m.blob&&/^(image|video)\//.test(m.blob.type)?btn('Put on board',async()=>{D.close();await addFiles([new File([m.blob],m.name,{type:m.blob.type})])}):null)))}
  function draw(){const O=opts(),V=F.some(f=>kind(f)!=='picture')&&!TO.picture.some(x=>x[0]===to&&to!=='pdf'),box=$('#convbody');
    const drop=el('button',{type:'button',id:'convdrop',onclick:()=>pick.click()},el('b',{textContent:F.length?'Add more files':'Drop files here, or tap to choose'}),el('span',{textContent:'iPhone HEIC, camera RAW, JPG, PNG, PDF, SVG, TIFF, MP4, MOV, GIF, MP3 and more. Up to 400 MB each.'}));
    if(!F.length){box.replaceChildren(pick,drop);return}
    const chips=el('div',{className:'chips'},...O.map(([k,n])=>{const b=btn(n,()=>{if(busy)return say('Wait for this batch to finish');to=k;made=[];draw()});b.ariaPressed=k===to;return b}));
    const set=k=>v=>{o[k]=v;if(busy)return;made=[];if(k==='join')draw()},num=(k,l)=>{const i=el('input',{type:'number',min:0,step:.5,value:o[k],ariaLabel:l});i.onchange=()=>set(k)(+i.value);return el('label',{className:'mini'},l,i)},ops=[];
    if(!TO.sound.some(x=>x[0]===to)&&to!=='gifx'&&to!=='ico')ops.push(field({label:'Longest side',opts:['Original','4096 px','2048 px','1080 px','600 px']},o.side,set('side')));
    if(['jpg','webp','avif','heic','pdf','mp4','mov','webm'].includes(to))ops.push(field({label:'Quality',min:40,max:100,step:1},o.quality,set('quality')));
    if(to==='pdf')ops.push(field({label:'Page',opts:['Same as picture','US Letter','A4']},o.page,set('page')));
    if(joins()&&to==='pdf')ops.push(field({label:'Join into one',bool:1},o.join,set('join')));
    if(joins()&&to!=='pdf')ops.push(num('each','Seconds each picture shows'));
    if(V)ops.push(num('start','Start at second'),num('length','Length in seconds, 0 for all'));
    if(V&&/^gif|frames/.test(to))ops.push(field({label:'Frames a second',min:1,max:30,step:1},o.fps,set('fps')));
    if(!['svg','ico','bmp','pdf'].includes(to)&&!/^gif/.test(to))ops.push(field({label:'Keep place and camera info',bool:1},o.keep,set('keep')));
    const ok=made.filter(m=>m.blob),start=btn(busy?'Working':made.length?'Convert again':`Convert to ${O.find(x=>x[0]===to)?.[1]||to}`,go,{className:'main',disabled:busy});
    box.replaceChildren(pick,drop,el('h2',{textContent:'Turn into'}),chips,el('p',{className:'note',textContent:ABOUT[to]}),ops.length?el('details',{open:V},el('summary',{textContent:'Options'}),...ops):null,
      el('div',{className:'row'},start,ok.length>1?btn('Download all',()=>work(ok)):null,btn('Clear',()=>{if(busy)return;F=[];made=[];to=null;draw()})),list);rows()}
  async function work(ok){const z=new ZipWriter(),seen=new Set();for(const m of ok){let n=m.name;for(let i=2;seen.has(n);i++)n=m.name.replace(/(\.\w+)?$/,` ${i}$1`);seen.add(n);z.add(n,new Uint8Array(await m.blob.arrayBuffer()))}save(z.finish(),'converted.zip')}
  D.ondragover=e=>{e.preventDefault();D.classList.add('over')};D.ondragleave=()=>D.classList.remove('over');D.ondrop=e=>{e.preventDefault();e.stopPropagation();D.classList.remove('over');add([...e.dataTransfer.files])};
  $('#closeconv').onclick=()=>D.close();draw();
  return{open:()=>D.showModal(),add,get made(){return made},get busy(){return busy},set:k=>{to=k;draw()},go}}
