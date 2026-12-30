// One-click looks: MLow's MOSH LAB presets, his dither recipes, printing, painting and paper. Each is a short stack of effects.
import {FX,defaults} from './effects.js';
import {MOSH,MOSH_LOOKS} from './mosh.js';
import {ALGOS,LAB_RECIPES,SURFACES} from './algos.js';
import {VIRAL,VIRAL_LOOKS} from './viral.js';
import {GRAPHIC,GRAPHIC_LOOKS} from './graphic.js';
import {EXTRA,EXTRA_LOOKS} from './extra.js';
import {byHand} from './painters.js';
import {ARTISTS} from './artists.js';
for(const[k,v]of Object.entries(FX))v.group??=({pixel:'Dither',ascii:'Dither',riso:'Print',cmyk:'Print',stamp:'Print',ink:'Print',poly:'Mosaic',hex:'Mosaic'})[k]||'Classic';
// The two hundred artist hands and the material recipes, on any picture. Ways of handling paint only; no artist is connected with this.
const HANDS=[...ARTISTS].sort((a,b)=>a.name<b.name?-1:1).map(a=>a.name);
FX.byhand={label:'Painted by hand',group:'By hand',by:'Graphics Lab',params:[{k:'hand',label:'In the manner of',opts:HANDS,def:'Vincent van Gogh'},{k:'keep',label:'Keep the picture',min:0,max:1,def:.55,step:.05},{k:'size',label:'Mark size',min:.4,max:2.5,def:1,step:.1},{k:'shape',label:'Bend the shape',opts:['No','Yes'],def:'No'},{k:'seed',label:'Redraw',min:1,max:99,def:1,step:1}],run:(c,p)=>byHand(c,p.hand,{keep:p.keep,size:p.size,seed:p.seed,shape:p.shape==='Yes'})};
Object.assign(FX,VIRAL,GRAPHIC,ALGOS,MOSH,EXTRA);
const L=(name,group,...fx)=>({name,group,fx:fx.map(([id,p])=>({id,p:p||{}}))});
export const LOOKS=[
  ...VIRAL_LOOKS,
  ...GRAPHIC_LOOKS,
  ...EXTRA_LOOKS,
  ...'Vincent van Gogh|Gustav Klimt|Katsushika Hokusai|Georges Seurat|Albrecht Durer|Henri Matisse|Piet Mondrian|Sonia Delaunay|Pablo Picasso|Bridget Riley|Roy Lichtenstein|Yves Klein|Antoni Gaudi|Meret Oppenheim|Constantin Brancusi|Anish Kapoor|Jeff Koons|Claude Monet|Paul Cezanne|Edvard Munch|Jean Dubuffet|Niki de Saint Phalle|Yayoi Kusama|Frank Stella|Alma Thomas|Jackson Pollock|Wassily Kandinsky|Barbara Hepworth|Stained glass|Liquid gold|Mercury|Oil slick|Zebra|Leopard|Disco ball|Broken signal'.split('|').map(n=>L(HANDS.length&&ARTISTS.find(a=>a.name===n).set==='weird'?n:'After '+n,'By hand',['byhand',{hand:n}])),
  ...Object.keys(LAB_RECIPES).map(r=>L(r,'Dither',['lab',{recipe:r}])),
  L('Classic Macintosh','Dither',['clear',{algo:'Atkinson',pal:'Ink / paper',size:2}]),
  L('Cobalt print','Dither',['clear',{algo:'Stucki',pal:'MLow · Cobalt',size:2}]),
  L('Newsprint dots','Dither',['clear',{algo:'Halftone 8×8',pal:'Ink / paper',size:2}]),
  L('Retro colour','Dither',['clear',{algo:'Bayer 4×4',pal:'RGB · 27',size:3}]),
  L('Handheld','Dither',['clear',{algo:'Bayer 4×4',pal:'Game Boy · 4',size:4}]),
  L('Four inks','Dither',['inks']),
  L('Night inks','Dither',['inks',{a:'#080d16',b:'#6f23a8',c:'#00e5ff',d:'#f0ece4',grid:'noise',size:2}]),
  L('Oil sketch','Paint',['flow',{n:18000,width:9}]),L('Fine brush','Paint',['flow',{n:32000,width:4,length:12}]),L('Gouache','Paint',['kuwa',{r:7}],['surf',{kind:'Paper',amt:.7}]),L('Canvas','Paint',['kuwa',{r:5}],['surf',{kind:'Linen',amt:.9}]),L('Coral growth','Paint',['react']),
  L('Stipple','Print',['stip']),L('Colour stipple','Print',['stip',{colour:'from picture',dot:2.6,n:30000}]),L('Banknote','Print',['engr',{kind:'waves',gap:6,ink:'#0b3a2a',paper:'#f4f1ea'}]),L('One line spiral','Print',['engr',{kind:'spiral',gap:9}]),L('Steel engraving','Print',['engr',{kind:'straight',gap:5,angle:45}]),L('Radio waves','Print',['ridge']),L('Contour map','Print',['cont']),L('String art','Print',['thread']),
  L('Stained glass','Mosaic',['glassc']),L('Quadtree','Mosaic',['quadt']),L('Dot tree','Mosaic',['quadt',{shape:'circles',split:.1}]),L('Packed circles','Mosaic',['packc']),L('Cross stitch','Mosaic',['stitch',{kind:'cross stitch',n:110}]),L('Toy bricks','Mosaic',['stitch',{kind:'bricks',n:64}]),L('Beadwork','Mosaic',['stitch',{kind:'beads',n:90,cloth:'#0d0d0d'}]),L('Knitted','Mosaic',['stitch',{kind:'knit',n:84}]),L('Truchet','Mosaic',['truch',{colour:'from picture',paper:'#0d0d0d',n:70}]),
  ...Object.keys(SURFACES).map(k=>L(k==='Phosphor'?'Picture tube':k,'Printed on',['surf',{kind:k,amt:.9}])),
  ...MOSH_LOOKS];
export const LOOK_GROUPS=['Viral','Memes','Moving','Film colours','Stickers','Graphic','Light','Frames','Paper and pen','By hand','MOSH LAB','Dither','Print','Paint','Mosaic','Printed on'];
export const look=l=>structuredClone(l.fx);
export const surprise=()=>{const p=a=>a[Math.random()*a.length|0],ids=Object.keys(FX).filter(k=>!['cut','m_invert','m_strobe','dewhite','drop','round','adjust','stampdate','arch','tilt','stripes','fade3','ticket','longsh'].includes(k)),n=1+(Math.random()*2|0),out=[];
  while(out.length<n){const id=p(ids),d=defaults(id);for(const q of FX[id].params){if(q.color||q.text||Math.random()<.45)continue;d[q.k]=q.opts?p(q.opts):+(q.min+(q.max-q.min)*(.2+Math.random()*.6)).toFixed(2);if(q.step>=1)d[q.k]=Math.round(d[q.k])}out.push({id,p:d})}return out};
export {FX,defaults};
