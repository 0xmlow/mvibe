// Finishes a Memories design: your fonts, small print sized to the room it has, formats, words on or off, clear ground.
const FILE={'N3W Redacted':'n3w-redacted.otf','N3W Skyline':'n3w-skyline.otf','Anton':'anton-regular.ttf','Permanent Marker':'permanentmarker.ttf','Departure Mono':'departure-mono.otf','Archivo':'archivo-label.woff2','Bluu Next Bold':'bluu-next-bold.otf','Sporting Grotesque Bold':'sporting-grotesque-bold.otf','Sprat Condensed Black':'sprat-condensed-black.otf','Messapia Bold':'messapia-bold.otf','Mazius Extra Italic':'mazius-extra-italic.otf'};
// title: replaces serif. sign: replaces the plain sans. label: replaces the typewriter face, at the given width.
export const TYPES={
  'N3W Redacted':{title:'N3W Redacted',sign:'Anton',label:'Archivo',st:75,caps:1},
  'N3W Skyline':{title:'N3W Skyline',sign:'Anton',label:'Archivo',st:75,caps:1},
  'Poster':{title:'Anton',sign:'Anton',label:'Archivo',st:75},
  'Wide':{title:'Sporting Grotesque Bold',sign:'Sporting Grotesque Bold',label:'Archivo',st:80},
  'Book':{title:'Bluu Next Bold',sign:'Messapia Bold',label:'Archivo',st:80},
  'Tall serif':{title:'Sprat Condensed Black',sign:'Sprat Condensed Black',label:'Archivo',st:75},
  'Italic':{title:'Mazius Extra Italic',sign:'Messapia Bold',label:'Archivo',st:80},
  'Marker':{title:'Permanent Marker',sign:'Permanent Marker',label:'Archivo',st:75},
  'Pixel':{title:'Departure Mono',sign:'Departure Mono',label:'Departure Mono',st:100},
  'Original':null};
export const FORMATS={'Square':[512,512],'Portrait 4:5':[512,640],'Poster 2:3':[512,768],'Story 9:16':[512,910],'Wide 16:9':[910,512]};
export const WORDS=['All','Big words only','No words'];
// Shelves that make sense when browsing, in place of the 66 original families.
const SHELF={'Tickets and paper':'TICKETING,CORRESPONDENCE,SCRAPBOOK,PAPER,CAPSULE','Games and cards':'TCG + GAMES,EMOJI,GLYPH + CODE,INTERACTIVE','Objects':'OBJECTS,OBJECT,KEEPSAKE,DIORAMA,EXTRUSION,MATERIAL','Pictures':'PHOTOGRAPHIC,PAINTERLY,ANIMATED','Type and numbers':'TYPE AND DATA,DATA,SYSTEMS,SYSTEMIC,PEOPLE','Sky and time':'TIME,SKY,SEASON,LIGHT,CLOCKWORK,GLOBE','Maps and transit':'CARTOGRAPHY,TERRAIN,TRANSIT,NAVIGATION,COAST,PLACE','City and 3D':'ISOMETRIC,ARCHITECTURE,SCULPTURE,DEPTH,DIMENSIONAL','Motion and nature':'FLOW,EMERGENT,PHYSICS,KINETIC,TRACE,SHRINE','Music and crowds':'SOUND,NOTATION,CROWD,BROADCAST,RESONANCE,RECORDING,VOICE','Craft':'WEAVE,STITCH,KNOT,CERAMIC,GLASS,METAL','Science':'SPECIMEN,MICROSCOPY,SPECTRUM,CIRCUIT,APPARATUS,RECORD,ANATOMY'};
const SH=Object.fromEntries(Object.entries(SHELF).flatMap(([k,v])=>v.split(',').map(f=>[f,k])));
export const shelf=d=>d.shelf||SH[d.fam]||'Type and numbers';
// Picked by eye from the whole set: these read first and hold up big.
export const BEST=new Set('ticket_stub boarding_pass credential board_letters pressed identicon_dir neon_sign glitch_blink iso_room extrude_type stage_riser voxel_stack rarity_frame booster_pack holo_sticker arcade_cart pixel_sprite dice_roll barcode_wall crossword eye_chart cassette vinyl matchbook polaroid_stack postage banknote newsprint pennant flow_field ten_print weave skyline albers_grid hourglass_run prism_split lighthouse_sweep one_tree harvest_grid split_flap_hour movement_plate transit_diagram platform_sign compass_rose skyline_profile block_iso terminator_globe shoreline_drift iso_plinth_field iso_terrain_tiles facade_lit_windows tower_core corridor_vanish parallax_layers tunnel_frames boxed_memento book_open medal_in_case dome_on_plinth night_window model_sprue extrude_initial extrude_data_bars identicon_blocks reaction_bloom chladni_sand packing_relaxed river_delta rule_generation lsystem_branch voronoi_territory hover_cell_lift crd_shoulders crd_sea_of_hands bcs_signal_bars bcs_call_sign rec_needle_drop rec_runout_etch voc_chant weave_twill weave_tartan weave_selvedge stitch_sampler stitch_applique knot_celtic ceramic_throwing_rings ceramic_slipware ceramic_shard glass_leaded_light glass_blown glass_prism_cut glass_bottle_wall metal_planish paper_marbled paper_signature paper_pressed_flower spec_mineral_card keep_worn_coin keep_pressed_flower trace_handprint caps_seed_packet caps_sealed_jar'.split(' '));

// Quiet by nature: these come last, and start with your title set large under them so they never look empty.
export const QUIET=new Set('duotone frame_seq minimal constellation moire name_rain misreg_map watershed ridge_field dead_reckoning city_at_night iso_stair_of_claims iso_pipeworks pressure_relaxed wind_rose_grid dia_growth orbit_bodies wallet_spectrum census_dots snd_reverb_tail snd_room_modes not_tablature crd_capacity_meter spec_egg_set spct_emission_bands trace_scuff ppl_thread_between ppl_group_portrait'.split(' '));
export const HEADS=['None','Below','Above'];

const b64={},loaded={};
async function data(n){return b64[n]??=(async()=>{const u=new Uint8Array(await(await fetch('fonts/'+FILE[n])).arrayBuffer());let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)})()}
async function ready(n){return loaded[n]??=(async()=>{const f=new FontFace('D '+n,`url(fonts/${FILE[n]})`,n==='Archivo'?{weight:'100 900',stretch:'62% 125%'}:{});await f.load();document.fonts.add(f)})()}
let bench;const NS='http://www.w3.org/2000/svg';
const kindOf=f=>/Georgia|serif/i.test(f)&&!/sans/i.test(f)?'title':/Arial|sans/i.test(f)?'sign':/mono/i.test(f)?'label':null;

// Takes the raw SVG text of a design and returns a finished, self-contained SVG text.
export async function finish(svg,{type='N3W Redacted',format='Square',words='All',clear=false,size=1024,bg,head='None',title='',line='',ink='#0d0d0d'}={}){
  const T=TYPES[type];if(head!=='None'&&title)svg=headline(svg,format,head,title,line,ink);const plain=!T&&words==='All'&&!clear&&!/data-w=|data-f=/.test(svg);
  const [w,h]=FORMATS[format]||FORMATS.Square,box=s=>s.replace(/viewBox="0 0 512 512"/,`width="${Math.round(size*w/512)}" height="${Math.round(size*h/512)}" viewBox="${(512-w)/2} ${(512-h)/2} ${w} ${h}"`);
  if(plain)return grow(box(svg),w,h,bg);
  const role=o=>o==='title'||o==='sign'?(T||TYPES['N3W Redacted'])[o]:o;
  const used=new Set(),N=[...new Set(['title','sign','label'].map(k=>T?.[k]).filter(Boolean)),...[...svg.matchAll(/data-f="([^"]+)"/g)].map(m=>role(m[1]))];await Promise.all([...new Set(N)].map(ready));
  const D=new DOMParser().parseFromString(svg,'image/svg+xml'),S=D.documentElement;if(S.querySelector('parsererror'))return grow(box(svg),w,h,bg);
  if(clear){const r=[...S.children].find(e=>e.tagName==='rect');if(r&&+r.getAttribute('width')>=512&&+r.getAttribute('height')>=512)r.remove()}
  if(!bench){bench=document.createElement('div');bench.style.cssText='position:fixed;left:-3000px;top:0;width:512px;height:512px;visibility:hidden';document.body.append(bench)}
  const L=document.importNode(S,true);L.setAttribute('width',512);L.setAttribute('height',512);bench.append(L);
  try{for(const t of L.querySelectorAll('text')){
    const st=getComputedStyle(t),fs=parseFloat(st.fontSize),str=t.textContent,own=role(t.getAttribute('data-f'));
    if(words==='No words'||(words==='Big words only'&&fs<14)){t.remove();continue}
    const max=+t.getAttribute('data-w'),k=own?null:kindOf(st.fontFamily),path=t.querySelector('textPath'),name=own||(k&&T?.[k]);if(!name)continue;
    const before=t.getComputedTextLength();used.add(name);t.setAttribute('font-family',`'D ${name}'`);
    const lab=name==='Archivo';if(lab){t.setAttribute('font-stretch',(own?+t.getAttribute('data-st')||75:T.st)+'%');if(!own&&+st.fontWeight<600)t.setAttribute('font-weight',600)}else t.setAttribute('font-weight',400);
    if(T?.caps&&k==='title'&&/[a-z]/.test(str)&&!t.children.length)t.textContent=str.toUpperCase();
    if(max){const n=t.getComputedTextLength(),z=Math.min(+t.getAttribute('data-h')||999,fs*max/Math.max(1,n));t.setAttribute('font-size',z.toFixed(2));const ls=parseFloat(t.getAttribute('letter-spacing'))||0;if(ls)t.setAttribute('letter-spacing',(ls*z/fs).toFixed(2));continue}
    if(own)continue;
    const ls=parseFloat(st.letterSpacing)||0;if(ls&&k==='label')t.setAttribute('letter-spacing',(ls*.45).toFixed(2));
    // Never wider than the original line, never more than a set amount taller. Small print gets the most help.
    const now=t.getComputedTextLength(),room=before/Math.max(1,now),cap=k==='label'?(fs<9?1.55:fs<12?1.42:1.25):1.22,z=fs*Math.min(room,cap);if(now>0&&before>0)t.setAttribute('font-size',z.toFixed(2));
    if(path)continue}
    // Small print that would run off the card is brought back inside it.
    for(const t of L.querySelectorAll('text')){const z=parseFloat(getComputedStyle(t).fontSize);if(t.getAttribute('data-f')||t.querySelector('textPath')||z>16)continue;const b=t.getBoundingClientRect(),o=L.getBoundingClientRect(),out=Math.max(o.left-b.left,b.right-o.right,0);if(out>2&&b.width>out&&h<=640)t.setAttribute('font-size',(z*Math.max(.45,1-out*(/middle/.test(t.getAttribute('text-anchor'))?2:1)/b.width)).toFixed(2))}
    const faces=[];for(const n of used){const f=FILE[n];faces.push(`@font-face{font-family:'D ${n}';src:url(data:font/${f.split('.').pop()};base64,${await data(n)})${n==='Archivo'?';font-weight:100 900;font-stretch:62% 125%':''}}`)}
    if(faces.length){const s=document.createElementNS(NS,'style');s.textContent=faces.join('');L.prepend(s)}
    L.removeAttribute('width');L.removeAttribute('height');return grow(box(new XMLSerializer().serializeToString(L)),w,h,clear?null:bg)}
  finally{L.remove()}}
const grow=(s,w,h,bg)=>w===512&&h===512||!bg?s:s.replace(/(<svg[^>]*>)/,`$1<rect x="${(512-w)/2}" y="${(512-h)/2}" width="${w}" height="${h}" fill="${bg}"/>`);

// Sets your title large above or below the design. The design is scaled to leave it room.
let hn=0;function headline(svg,format,where,title,line,ink){const[w,h]=FORMATS[format]||FORMATS.Square,x0=(512-w)/2,y0=(512-h)/2,m=/^(<svg[^>]*>)([\s\S]*)<\/svg>\s*$/.exec(svg);if(!m)return svg;
  const e=t=>String(t).toWellFormed().replace(/&/g,'&amp;').replace(/</g,'&lt;'),id='hd'+hn++,T=(x,y,s,str,f,room,a)=>`<text x="${x}" y="${y}" font-size="${s}" fill="${ink}" data-f="${f}" data-w="${room}" data-h="${s}" text-anchor="${a}" font-weight="700" font-family="Arial,sans-serif">${e(str)}</text>`;
  const art=(x,y,s)=>`${m[1]}<clipPath id="${id}"><rect width="512" height="512"/></clipPath><g transform="translate(${x} ${y}) scale(${s})"><g clip-path="url(#${id})">${m[2]}</g></g>`;
  if(w>h){const s=h/512,W=title.split(/\s+/),k=Math.ceil(W.length/2),L=[W.slice(0,k).join(' '),W.slice(k).join(' ')].filter(Boolean),X=x0+(where==='Above'?24:h+24),room=w-h-48;return`${art(where==='Above'?x0+w-h:x0,y0,s)}${L.map((t,i)=>T(X,y0+h*(L.length>1?.42:.55)+i*104,120,t,'title',room,'start')).join('')}${line?T(X,y0+h-30,20,line,'Archivo',room,'start'):''}</svg>`}
  const need=line?132:104,s=Math.min(1,(h-need)/512),free=h-512*s,top=where==='Below'?y0:y0+free,ty=where==='Below'?y0+512*s:y0,big=Math.min(free-(line?46:22),150),mid=(free-big-(line?30:0))/2;
  return`${art(256-256*s,top,s)}${T(256,ty+mid+big*.86,big,title,'title',472,'middle')}${line?T(256,ty+mid+big+22,20,line,'Archivo',440,'middle'):''}</svg>`}
