// One way in for people, scripts and any AI. Give it a plain description of a job, get finished files back.
import {FORMATS,rearrange} from './reshape.js';
import {quoteCard,wrap,STYLES,INKS} from './quotes.js';
import {pack} from './onchain.js';
const SAFE=/^(data:(image\/(png|jpeg|webp|gif|svg\+xml|avif))[;,]|(art|cutouts|designs)\/[\w .()-]+\.\w+$)/i,b64=async b=>{const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const near=(list,q,name=x=>x.name)=>{const s=String(q).toLowerCase().trim();return list.find(x=>(x.id&&String(x.id).toLowerCase()===s)||name(x).toLowerCase()===s)||list.find(x=>name(x).toLowerCase().includes(s))||list.find(x=>s.split(/[\s,]+/).every(w=>name(x).toLowerCase().includes(w)))};
const must=(x,what,q,list)=>{if(!x)throw Error(`No ${what} called "${q}". Try list with kind "${list}".`);return x};
// Pictures may only be sent in the request itself or picked from the lab. The lab never fetches an address it is given.
function check(v,key){if(Array.isArray(v))v.forEach(x=>check(x));else if(v&&typeof v==='object')for(const[k,x]of Object.entries(v)){if(['src','fill','photo','portrait','fillPic'].includes(k)&&typeof x==='string'&&x&&!/^#[\da-f]{3,8}$/i.test(x)&&!SAFE.test(x))throw Error('Pictures must be sent as data, or picked from the lab. Web addresses are not opened.');check(x,k)}}
export function agent(lab){const Q=lab.lists;
  const pic=v=>{if(!v)return null;if(/^data:|^art\/|^cutouts\//.test(v)){if(!SAFE.test(v))throw Error('That picture cannot be used');return v}const c=near(Q.cutouts,v);if(c)return'cutouts/'+c.file;const a=near(Q.art,v);if(a)return'art/'+a.file;throw Error(`No picture called "${v}". Try list with kind "cutouts" or "art".`)};
  const size=v=>{if(!v)return null;if(Array.isArray(v))return v.map(n=>Math.max(50,Math.min(4000,Math.round(+n)||1000)));const m=/^(\d+)\s*x\s*(\d+)$/i.exec(v);if(m)return size([m[1],m[2]]);const s=near(Object.entries(Q.sizes).map(([name,s])=>({name,s})),v);if(s)return s.s;const f=near(FORMATS,v,x=>x.n);if(f){const k=Math.min(1,2000/Math.max(f.w,f.h));return[f.w*k,f.h*k].map(Math.round)}throw Error(`No size called "${v}"`)};
  const list=({kind='designs',q='',limit=60})=>{const K={designs:()=>[...Q.templates,...Q.evergreen].map(t=>({id:t.id||t.name,name:t.name,kind:t.kind,size:t.size,words:t.layers.filter(a=>a.t==='t').map(a=>a.text)})),looks:()=>Q.looks.map(l=>({name:l.name,kind:l.group})),effects:()=>Object.entries(Q.fx).map(([id,f])=>({id,name:f.label,kind:f.group,settings:f.params.map(p=>p.k)})),mockups:()=>Q.scenes.map(s=>({id:s.id,name:s.name,kind:s.kind})),memories:()=>Q.memories,cutouts:()=>Q.cutouts.map(c=>({name:c.name,kind:c.group})),art:()=>Q.art.map(a=>({name:a.name,kind:a.kind,credit:a.credit})),fonts:()=>Q.fonts.map(f=>({name:f.name,kind:f.kind,license:f.license})),formats:()=>FORMATS.map(f=>({id:f.id,name:f.n,kind:f.where,size:`${f.w} x ${f.h}`})),drawings:()=>Q.drawings.map(name=>({name})),quotes:()=>[...Object.keys(STYLES).map(name=>({name,kind:'style'})),...INKS.map(k=>({name:k[0],kind:'colour'}))]};
    if(!K[kind])throw Error('kind must be one of '+Object.keys(K).join(', '));const w=String(q).toLowerCase().split(/\s+/).filter(Boolean),all=K[kind]().filter(x=>w.every(s=>JSON.stringify([x.name,x.kind,x.id]).toLowerCase().includes(s)));return{kind,found:all.length,items:all.slice(0,Math.min(400,+limit||60))}};
  const file=async(blob,name)=>({name:name.replace(/[^\w. -]/g,'').trim(),type:blob.type,bytes:blob.size,data:await b64(blob)});
  async function build(s){let t;
    if(s.board){const b=JSON.parse(JSON.stringify(s.board));if(!Array.isArray(b.layers)||!(b.w>0&&b.h>0))throw Error('That board has no size or layers');b.w=Math.min(4000,b.w);b.h=Math.min(4000,b.h);await lab.load(b)}
    else if(s.quote){const[w,h]=size(s.size)||[1080,1350],c=quoteCard({...s.quote,portrait:pic(s.quote.portrait)||'art/eye-flower.jpg'},w,h);t=c;await lab.build(t,w,h,[])}
    else if(s.memory){const m=must(near(Q.memories,s.memory),'Memories design',s.memory,'memories'),[w,h]=size(s.size)||[1600,1600];await lab.fresh(s.name||m.name,w,h);await lab.place({kind:'memory',name:m.name,p:{...lab.memBy(m.id),...(s.settings||{})}},1)}
    else{let[w,h]=size(s.size)||[0,0];if(s.design){const d=must(near([...Q.templates,...Q.evergreen],s.design),'design',s.design,'designs');t={...d,layers:d.layers.map(a=>({...a}))};if(!w)[w,h]=Q.sizes[d.size]}else t={name:s.name||'Untitled',ground:s.ground||'#f8f6f0',layers:(s.layers||[]).map(a=>({...a}))};w||=1080;h||=1350;
      if(!s.design&&!t.layers.length&&!s.pictures?.length)throw Error('Say what to make: design, layers, quote, memory, board or pictures');
      if(!s.design&&!t.layers.length)t.layers=[{t:'i',x:0,y:0,w:1,h:1}];
      const W=t.layers.filter(a=>a.t==='t'),lines=(a,v)=>{const n=a.text.split('\n').length;return v.includes('\n')||a.turn?v:n>1||v.length>a.text.length*1.5?wrap(v,a.w*w,a.h*h):v};
      if(Array.isArray(s.words))s.words.forEach((v,i)=>{if(v!=null&&W[i])W[i].text=lines(W[i],String(v))});else for(const[k,v]of Object.entries(s.words||{})){const a=W.find(a=>a.text.replace(/\n/g,' ').toLowerCase()===k.replace(/\n/g,' ').toLowerCase());if(!a)throw Error(`This design has no words "${k}". It has: ${W.map(a=>a.text.replace(/\n/g,' ')).join(' | ')}`);a.text=lines(a,String(v))}
      t.layers=t.layers.filter(a=>a.t!=='t'||String(a.text??'').trim());(s.cutouts||[]).forEach((v,i)=>{const a=t.layers.filter(a=>a.t==='c');for(const c of a.filter((_,k)=>k%s.cutouts.length===i))c.src=pic(v)});
      for(const a of t.layers){if(a.t==='c'&&!a.src&&s.layers)a.src=pic(a.name);if(a.t==='i'&&a.src)a.src=pic(a.src);if(!'tibcg'.includes(a.t)||![a.x,a.y,a.w,a.h].every(Number.isFinite))throw Error('Every layer needs t (t words, i picture, b block, c cutout, g drawing) and x, y, w, h as parts of the board, 0 to 1')}
      await lab.build(t,w,h,(s.pictures||[]).map(pic))}
    if(s.name)lab.B.name=s.name;if(s.ground)lab.B.ground=s.ground;
    if(s.look){const L=lab.B.layers.filter(l=>l.kind==='image'),l=L.sort((a,b)=>b.w*b.h-a.w*a.h)[0];if(!l)throw Error('A look needs a picture on the board');l.fx=lab.look(must(near(Q.looks,s.look),'look',s.look,'looks'))}
    await lab.refresh();check(lab.B)}
  return async s=>{check(s);if(s.do==='list')return list(s);if(s.do==='guide')return{guide:GUIDE};
    lab.quiet=true;await build(s);const out={files:[]},fmt=s.format||'png',scale=Math.max(.25,Math.min(3,+s.scale||1)),B=lab.B;
    const names=s.social===true||s.social==='all'?FORMATS:(s.social||[]).map(q=>must(near(FORMATS,q,x=>x.n),'format',q,'formats'));
    if(!names.length&&!s.mockup&&!s.onchain||s.main){const r=await lab.output(fmt,scale);out.files.push(await file(r.blob,r.name))}
    for(const f of names)out.files.push(await file(await lab.PUB.jpg(await lab.shape(f,s.mode||'Re-arrange')),`${B.name} ${f.n} ${f.w}x${f.h}.jpg`));
    for(const m of[].concat(s.mockup||[])){const k=must(near(Q.scenes,m),'mock-up',m,'mockups');out.files.push(await file(await lab.PUB.jpg(await lab.mockup(k.id,await lab.render(1),{fit:'Best fit',ground:B.ground})),`${B.name} ${k.name}.jpg`))}
    if(s.onchain){const b=await lab.PUB.png(await lab.render(Math.min(2,scale||1)));out.files.push(await file(await lab.PUB.zip(pack('abx',[[B.name,b]],{name:B.name,...s.onchain,recipe:lab.recipe()}).map(([n,x])=>[n,x instanceof Blob?x:new Blob([x])])),B.name+' onchain folder.zip'))}
    if(s.board_back)out.board=lab.recipe();out.size=[B.w,B.h];out.layers=B.layers.map(l=>({kind:l.kind,name:l.name,words:l.p?.text}));return out}}
export const GUIDE=`MLow Graphics Lab makes finished designs. The quickest way to a good result:
1. list {"kind":"designs","q":"party"} to find a design. Each one comes back with its words in order.
2. make {"design":"<id or name>","words":["New headline", null, "Next line"]}. null keeps the words that are there.
3. Add "social":["ig-story","yt-thumb"] to get the same design laid out again for each place, not cropped.
Kinds to list: designs, looks, effects, cutouts, art, mockups, memories, fonts, formats, drawings, quotes.
make also takes: pictures (data URIs or names from the lab), cutouts (names), look (name), mockup (name), size ("Story 9:16", "ig-story" or "1080 x 1350"), ground (#rrggbb), format (png, jpg, webp, pdf, tiff, gif, mp4), scale (1 to 3), name.
To draw from nothing send layers. Every layer has t, x, y, w, h, where x, y, w, h are parts of the board from 0 to 1:
{"t":"t","text":"HELLO","f":"Anton","ink":"#0d0d0d","al":"l"} words, {"t":"i","src":"Eye Flower"} picture, {"t":"b","fill":"#2962ff","round":0} block, {"t":"c","name":"Pigeon"} cutout, {"t":"g","type":"Sunflower","colors":["#2962ff","#ffffff"]} drawing.
Quote cards: {"quote":{"words":"...","name":"...","role":"...","show":"...","style":"Half portrait","colour":"Blue"}}.
Add "board_back":true to get the editable board, change it, and send it back as "board".
Good taste here: one big idea, one image, few words, plenty of empty ground. Short headlines. No made-up quotes, prices or dates.`;
