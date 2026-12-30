'use strict';
const models = {original:handwriting,...sansModels,...datasetModels};
const modelLabels = {
  original:['Original','Drawn strokes'],
  isgl:['ISGL','Tablet writing'],
  az:['A–Z','Handwritten caps'],
  uci:['UCI Fonts','Scans & type'],
  mixed:['Mixed Sans','12 families'],
  inter:['Inter','Neutral'],
  oswald:['Oswald','Condensed'],
  nunito:['Nunito','Rounded']
};
const coverage = {
  isgl:'Letters and digits from ISGL. Symbols use Original.',
  az:'All letters render as capitals. Digits and symbols use Original.'
};
const descriptions = {
  isgl:'All 7,985 labeled tablet images of letters and digits were used, with 122–135 examples per class.',
  az:'The trainer drew 1,024 random samples of each capital from 372,451 labeled images.',
  uci:'This model combines scanned and rendered glyphs. Each font file contributes up to four examples of each kind per character.'
};
function trainingInfo(c) {
  const fallback=!Object.hasOwn(model.classes,c);
  const source=fallback?handwriting:model;
  return {name:fallback?'Original':modelLabels[modelId][0], fallback,
    count:source.counts?.[c] ?? source.samplesPerClass, preview:source.previews[c]};
}
const engines = new Map();
let compression=0;
function engineFor(id) {
  if(engines.get(id)?.compression!==compression) {
    const source=models[id];
    const classes={...handwriting.classes,...source.classes};
    if(id==='az') for(const c of Object.keys(classes)) if(/[a-z]/.test(c)) delete classes[c];
    engines.set(id,createEngine({...source,classes},compression));
  }
  return engines.get(id);
}
let modelId='original', model=models[modelId], engine=engineFor(modelId);
const {W,H,steps} = engine;
const $ = id => document.getElementById(id);
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const clamp = x => Math.min(1,Math.max(0,x));
const carbon='#121212', accent='#c73421';
let ink, background, style='Grain', mode='text', timer, shuffleTimer, pending, lastSeed;
let glyphs = new Map(), visible=[], selected=0;
const alphabet = 'ABCDEFGHIJKLM\nNOPQRSTUVWXYZ\nabcdefghijklm\nnopqrstuvwxyz\n0123456789';
const sample = $('copy').defaultValue;
const params = ['compression','early','variation','weight','spacing','step'];
const seed = () => Number($('seed').value);
const rgb = hex => [1,3,5].map(k=>parseInt(hex.slice(k,k+2),16));

function timing(c,index,frameSeed=seed()) {
  const end=engine.stopStep(c,index,frameSeed,+$('early').value);
  return {end,step:Math.min(end,+$('step').value)};
}

function getGlyph(c,index) {
  const id=index+'|'+c;
  if(!glyphs.has(id)) glyphs.set(id,{frames:engine.generate(c,index,seed()),index});
  return glyphs.get(id);
}

function coefficients(g,step,variation) {
  const x = g.frames[step], t=step/steps;
  // Interpolate about the learned class mean. Cache the full trajectory once per seed.
  if(variation===1) return x;
  const mean = g.frames.mean;
  return Float32Array.from(x,(v,i)=>v+(v-t*mean[i])*(variation-1)*t);
}

function inkField(field,weight) {
  const at=(x,y)=>x<0||x>=W||y<0||y>=H?0:field[y*W+x];
  function density(x,y) {
    const i=Math.floor(x), j=Math.floor(y), u=x-i,v=y-j;
    return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v;
  }
  const threshold=.39-(weight-50)*.0053;
  return (x,y)=>density(x-.5,y-.5)-threshold;
}

// Texture is applied to the generated density, never to a typeset font.
function stamp(field, kind, color, weight, salt, detail) {
  const tile=document.createElement('canvas');
  const units=kind==='Pixel'?1:detail;
  const w=tile.width=W*units, h=tile.height=H*units;
  const ctx=tile.getContext('2d'), [r,g,b]=rgb(color);
  const image=ctx.createImageData(w,h), data=image.data;
  const random=engine.random(salt);
  const sample=inkField(field,weight);
  for(let y=0,p=0;y<h;y++) for(let x=0;x<w;x++,p+=4) {
    const u=(x+.5)/units-.5,v=(y+.5)/units-.5;
    let a;
    if(kind==='Dots') {
      const pitch=.88, cx=Math.round(u/pitch)*pitch,cy=Math.round(v/pitch)*pitch;
      const radius=.56*Math.sqrt(clamp((sample(cx+.5,cy+.5)+.24)*1.45));
      a=radius===0?0:clamp((radius-Math.hypot(u-cx,v-cy))*units+.5);
    } else {
      const value=sample(u+.5,v+.5);
      if(kind==='Grain') {
        const d=clamp((value+.28)*1.6);
        const chance=d*d*(3-2*d);
        const point=random(), opacity=.81+.19*random();
        a=chance>point?opacity:0;
      } else if(kind==='Pixel') a=value>0?1:0;
      else a=clamp(value*units*3+.5);
    }
    data[p]=r;data[p+1]=g;data[p+2]=b;data[p+3]=255*a;
  }
  ctx.putImageData(image,0,0);
  return tile;
}

const normalize = s => s.replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/\t/g,' ');
function typedText() {
  const text=normalize($('copy').value);
  return modelId==='az'?text.replace(/[a-z]/g,c=>c.toUpperCase()):text;
}
function layout(width,height) {
  const set=modelId==='az'?alphabet.split('\n').filter(line=>!/[a-z]/.test(line)).join('\n'):alphabet;
  const text=mode==='set'?set:typedText();
  const space=Number($('spacing').value)*.22;
  const advance = c => (mode==='set'?23:c===' '?12:"il.,:;!'".includes(c)?11:'ftjr()'.includes(c)?16:'MWw@m'.includes(c)?24:21.7)+space;
  let index=0;
  const lines=text.split('\n').map(line=>Array.from(line,c=>{
    const item={c,advance:advance(c),index:index++};
    return item;
  }));
  function wrap(limit) {
    const keepWords=$('keepWords').checked;
    const rows=[];
    for(const line of lines) {
      let row=[], length=0, gap=-1;
      for(const item of line) {
        if(item.c===' ') gap=row.length;
        // Let an oversized word widen the row. The shared scale below fits it to the canvas.
        if(length+item.advance>limit && row.length && (gap>0 || !keepWords)) {
          if(gap>0) {
            rows.push(row.slice(0,gap));
            row=row.slice(gap+1);
          } else {rows.push(row);row=[]}
          length=row.reduce((n,a)=>n+a.advance,0);
          gap=-1;
          if(item.c===' ') continue;
        }
        row.push(item);
        length+=item.advance;
      }
      rows.push(row);
    }
    return rows;
  }
  const rowHeight=mode==='set'?31:29;
  const measure=row=>row.reduce((n,a)=>n+a.advance,0);
  const total=lines.reduce((n,row)=>n+measure(row),0);
  const limit=mode==='set'?Infinity:Math.max(170,Math.sqrt(total*rowHeight*width/height)*1.21);
  const rows=wrap(limit);
  const scale=Math.min(width*.91/(Math.max(...rows.map(measure))+4), height*.90/(rows.length*rowHeight));
  const result=[];
  rows.forEach((row,j)=>{
    let x=(width-measure(row)*scale)/2;
    const desc=row.some(a=>'gjpqy'.includes(a.c));
    const y=height/2+(j-(rows.length-1)/2)*rowHeight*scale-(desc?15.6:13.6)*scale;
    for(const {c,index,advance} of row) {
      if(engine.has(c)) result.push({c,index,x:x+(advance-W)*scale/2,y,w:W*scale,h:H*scale});
      x+=advance*scale;
    }
  });
  return result;
}

function render(canvas, width, height, paper=false, frameSeed=seed()) {
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d');
  ctx.imageSmoothingEnabled=style!=='Pixel';
  ctx.imageSmoothingQuality='high';
  if(paper) {ctx.fillStyle=background;ctx.fillRect(0,0,width,height)}
  if(lastSeed!==seed()||glyphs.size>340) {glyphs.clear();lastSeed=seed()}
  const items=layout(width,height);
  if(canvas===$('art')) visible=items;
  const variation=Number($('variation').value)/50;
  for (const {c,index,x,y,w,h} of items) {
    const g=frameSeed===seed()?getGlyph(c,index):{frames:engine.generate(c,index,frameSeed)};
    const {step}=timing(c,index,frameSeed);
    const detail=style==='Grain'?13:Math.max(5,Math.min(36,Math.ceil(w/W)));
    const key=[step,variation,ink,style,$('weight').value,detail].join(':');
    if(key!==g.key) {
      const field=engine.raster(coefficients(g,step,variation));
      g.tile=stamp(field,style,ink,+$('weight').value,frameSeed^Math.imul(index+1,81239),detail);
      g.key=key;
    }
    ctx.drawImage(g.tile,x,y,w,h);
  }
  return items.length;
}
function draw() {
  pending=null;
  const art=$('art'), ratio=Math.max(2,window.devicePixelRatio||1);
  $('blank').hidden=!!render(art,Math.round(art.clientWidth*ratio),Math.round(art.clientHeight*ratio));
  $('autoShuffle').disabled=$('inspect').disabled=$('run').disabled=$('export').disabled=!$('blank').hidden;
  if(hoverPoint) updatePeek();
  art.setAttribute('aria-label',mode==='set'?'Generated alphabet and digits':$('copy').value);
}
function redraw() { if(!pending) pending=requestAnimationFrame(draw) }

function updateRanges() {
  for(const name of params) {
    const el=$(name);
    el.style.setProperty('--value',100*(el.value-el.min)/(el.max-el.min)+'%');
    const out=document.querySelector('output[for="'+name+'"]');
    if(name==='step') out.querySelector('b').textContent=el.value.padStart(2,'0');
    else if(name==='compression') {
      const {bytesPerCharacter,frequencies,rank}=engine;
      out.textContent=bytesPerCharacter.toLocaleString('en-US')+' bytes/char';
      el.setAttribute('aria-valuetext',bytesPerCharacter+' bytes per character');
      $('compressionHint').textContent=frequencies+' frequencies · '+
        (rank===0?'mean shape only':rank+' component'+(rank===1?'':'s'));
    }
    else if(name==='early') {
      out.textContent=+el.value?'0–'+el.value+(+el.value===1?' step':' steps'):'Off';
      el.setAttribute('aria-valuetext',out.textContent);
    }
    else out.textContent=(name==='spacing'&&+el.value>0?'+':'')+el.value+'%';
  }
}
function stop() {
  if(shuffleTimer) {
    clearInterval(shuffleTimer);
    shuffleTimer=null;
    showShuffleState(false);
  }
  clearTimeout(timer);
  timer=null;
  $('run').innerHTML=icon('play')+'<span>'+(+$('step').value===steps?'Replay':'Play')+'</span>';
}
function finish() {
  $('step').value=steps;
  stop();updateRanges();redraw();
}
function play() {
  if(timer) return stop();
  if(shuffleTimer) stop();
  if(+$('step').value===steps) $('step').value=0;
  $('run').innerHTML=icon('pause')+'<span>Pause</span>';
  function tick() {
    updateRanges();redraw();
    if(+$('step').value>=steps) return stop();
    timer=setTimeout(()=>{$('step').stepUp();tick()},85);
  }
  tick();
}
function setMode(value) {
  mode=value;
  $('setMode').setAttribute('aria-pressed',mode==='set');
  $('textMode').setAttribute('aria-pressed',mode==='text');
  finish();
}
function changed() {
  const str=$('copy').value;
  $('count').textContent=str.length+' / 160';
  const bad=[...new Set(Array.from(typedText()).filter(c=>!/\s/.test(c)&&!engine.has(c)))];
  $('warn').hidden=!bad.length;
  $('warn').textContent='Skipped unsupported characters · '+bad.join(' ');
  setMode('text');
}

function markStyles() {
  for(const button of $('styles').children) {
    const active=button.textContent===style;
    button.setAttribute('aria-pressed',active);
    const canvas=button.firstChild;
    const f=engine.raster(getGlyph('A',1).frames[steps]);
    const src=stamp(f,button.textContent,active?'#ffffff':carbon,48,13,7);
    const ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.imageSmoothingEnabled=button.textContent!=='Pixel';
    ctx.drawImage(src,0,2,src.width,src.width*1.1,0,0,canvas.width,canvas.height);
  }
  redraw();
}
const colorFields = ['font','background'].map(name=>({
  swatch: $(name+'Color'), hex: $(name+'Hex')
}));

function applyColors(editing) {
  [ink,background]=colorFields.map(({swatch,hex})=>{
    if(hex!==editing) hex.value=swatch.value.toUpperCase();
    return swatch.value;
  });
  document.documentElement.style.setProperty('--background',background);
  redraw();
}
for(const {swatch,hex} of colorFields) {
  swatch.oninput=()=>applyColors();
  hex.oninput=()=>{
    if(/^#?[0-9a-f]{6}$/i.test(hex.value)) {
      swatch.value='#'+hex.value.slice(-6);
      applyColors(hex);
    }
  };
  hex.onfocus=()=>hex.select();
  hex.onblur=()=>{
    if(/^#?[0-9a-f]{3}$/i.test(hex.value)) {
      swatch.value='#'+hex.value.slice(-3).replace(/./g,'$&$&');
    }
    applyColors();
  };
  hex.onkeydown=e=>{if(e.key==='Enter') hex.blur()};
}
$('swapColors').onclick=()=>{
  $('fontColor').value=background;
  $('backgroundColor').value=ink;
  applyColors();
};
for (const name of ['Grain','Dots','Pixel','Solid']) {
  const b=document.createElement('button'), a=document.createElement('canvas');
  a.width=102;a.height=111;
  b.append(a,name);
  b.onclick=()=>{style=name;markStyles()};
  $('styles').append(b);
}
function useModel(id) {
  modelId=id;
  model=models[id];
  engine=engineFor(id);
  glyphs.clear();
  hidePeek();
  $('activeModel').textContent=modelLabels[id][0];
  $('coverage').hidden=!coverage[id];
  $('coverage').textContent=coverage[id]||'';
  markStyles();
}
// A common specimen reveals differences in proportions at the same seed.
function specimen(id) {
  const renderer=engineFor(id), canvas=document.createElement('canvas');
  const letters=id==='az'?'AAGGRZ':'AaGgR8', units=5;
  canvas.width=letters.length*22*units;
  canvas.height=H*units;
  const ctx=canvas.getContext('2d');
  ctx.imageSmoothingEnabled=style!=='Pixel';
  [...letters].forEach((c,i)=>{
    const g={frames:renderer.generate(c,i,seed())};
    const field=renderer.raster(coefficients(g,steps,+$('variation').value/50));
    const tile=stamp(field,style,carbon,+$('weight').value,seed()^Math.imul(i+1,81239),style==='Grain'?13:units);
    ctx.drawImage(tile,(i*22-1)*units,0,W*units,H*units);
  });
  return canvas;
}
$('modelPicker').onclick=()=>{
  stop();
  $('compareHint').textContent='Same seed ('+seed()+'), texture and variation. All previews show step 24.';
  $('options').replaceChildren();
  for(const [id,[name,description]] of Object.entries(modelLabels)) {
    const b=document.createElement('button');
    b.dataset.model=id;
    b.setAttribute('aria-pressed',id===modelId);
    b.innerHTML='<strong>'+name+'<small>'+description+'</small></strong>';
    b.append(specimen(id));
    if(id===modelId) b.insertAdjacentHTML('beforeend',icon('check'));
    b.onclick=()=>{useModel(id);$('models').close()};
    $('options').append(b);
  }
  $('models').showModal();
};

function reset(){
  $('copy').value=sample;$('seed').value=1842;
  for(const name of params) $(name).value=$(name).defaultValue;
  compression=+$('compression').value;
  style='Grain';
  for(const {swatch} of colorFields) swatch.value=swatch.defaultValue;
  $('clearPaper').checked=false;
  $('keepWords').checked=$('keepWords').defaultChecked;
  applyColors();
  useModel('original');
  changed();
}
$('resetAll').onclick=reset;
$('textMode').onclick=()=>setMode('text');
$('setMode').onclick=()=>setMode('set');
$('copy').oninput=changed;
$('keepWords').onchange=redraw;
$('seed').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'');finish()};
$('seed').onblur=()=>{$('seed').value=seed()};
function shuffleSeed(){
  const prev=seed();
  do { $('seed').value=Math.floor(Math.random()*90000)+10000 } while(seed()===prev);
  redraw();
}
function showShuffleState(playing){
  const button=$('autoShuffle');
  button.classList.toggle('playing',playing);
  button.querySelector('use').setAttribute('href',playing?'#pause':'#play');
  button.setAttribute('aria-label',playing?'Pause shuffle':'Play shuffle');
  button.title=playing?'Pause shuffle':'Play shuffle every 0.2 seconds';
}
$('shuffleSeed').onclick=()=>{shuffleSeed();finish()};
$('autoShuffle').onclick=()=>{
  if(shuffleTimer) return stop();
  finish();
  shuffleSeed();
  shuffleTimer=setInterval(shuffleSeed,200);
  showShuffleState(true);
};
$('seed').onfocus=()=>{if(shuffleTimer) stop()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&shuffleTimer) stop()});
$('run').onclick=play;
for(const name of params) $(name).oninput=()=>{
  if(name==='step') stop();
  if(name==='compression') {
    compression=+$('compression').value;
    engine=engineFor(modelId);
    glyphs.clear();
    hidePeek();
  }
  updateRanges();redraw();
};
$('compression').onchange=markStyles;
$('zoom').onclick=()=>{
  const big=document.body.classList.toggle('big');
  $('zoom').innerHTML=icon(big?'collapse':'expand');
  $('zoom').title=big?'Exit expanded preview':'Expand preview';
  $('zoom').setAttribute('aria-label',$('zoom').title);
  $('zoom').setAttribute('aria-pressed',big);
  document.querySelector('aside').inert=big;
  document.querySelector('header').inert=big;
};
document.addEventListener('keydown',e=>{
  if($('lens').open) return;
  if(e.key==='Escape') hidePeek();
  if(e.key==='Escape'&&document.body.classList.contains('big')) $('zoom').click();
});
$('showLicense').onclick=()=>{
  stop();
  $('license').showModal();
};
$('about').onclick=()=>{
  stop();
  const {frequencies,rank,bytesPerCharacter}=engine;
  $('compressionMath').textContent='The current setting uses '+(frequencies*(rank+1))+
    ' bytes for coefficients and '+(4*(2*rank+1))+' bytes for scales and variances, totaling '+
    bytesPerCharacter+' bytes per character. This excludes shared code, training previews and working memory.';
  const frames=getGlyph('A',0).frames;
  $('example').replaceChildren(...[0,6,12,16,20,24].map(i=>stamp(engine.raster(frames[i]),'Grain',accent,50,37,8)));
  $('trainingTitle').textContent=modelLabels[modelId][0]+' training data';
  const total=model.counts?Object.values(model.counts).reduce((a,b)=>a+b,0):31872;
  const base='Training used '+total.toLocaleString('en-US')+' images at 24 × 32 pixels. ';
  $('method').textContent=base+(descriptions[modelId] || (modelId==='original'?
    'Each of 83 original stroke patterns was bent, tilted and scaled to make 384 variations.':
    modelId==='mixed'?'Each character has 32 examples from each of 12 families, shuffled together with varied weights, widths and slants.':
    'Each character has 384 examples from '+model.families[0]+' with varied weights, widths and slants.'));
  $('familyNames').textContent=model.families?'SIL Open Font License 1.1 · '+model.families.join(', '):(coverage[modelId]||'');
  $('aboutTraining').src='data:image/png;base64,'+model.previews.A;
  $('explain').showModal();
};
document.querySelectorAll('.dismiss').forEach(button=>button.onclick=()=>button.closest('dialog').close());
function showGuess(){
  const {c,index}=visible[selected];
  const step=Number($('phase').value);
  const x=coefficients(getGlyph(c,index),step,+$('variation').value/50);
  const src=stamp(engine.raster(x),style,ink,+$('weight').value,seed()^Math.imul(index+1,81239),style==='Grain'?13:15);
  const ctx=$('isolated').getContext('2d');
  ctx.clearRect(0,0,360,480);
  ctx.imageSmoothingEnabled=style!=='Pixel';
  ctx.drawImage(src,0,0,360,480);
  $('target').textContent='Target “'+c+'”';
  const now=timing(c,index);
  $('stopInfo').textContent='Artwork at '+now.step+' · Stops at '+now.end;
  $('toCurrent').disabled=step===now.step;
  $('phaseCount').textContent='Step '+step+' / '+steps;
  $('phase').style.setProperty('--value',100*step/steps+'%');
  $('guesses').replaceChildren();
  if(step===0) {
    $('guesses').textContent='All characters are equally likely.';
    return;
  }
  for(const {key,p} of engine.guesses(x,step)){
    const row=document.createElement('div');
    const bar=document.createElement('div'), label=document.createElement('span');
    bar.style.setProperty('--prob',p*100+'%');
    label.textContent=percent(p);
    row.append(key,bar,label);
    $('guesses').append(row);
  }
}
function percent(p) {
  return p<.0005?'<0.1%':(p*100).toFixed(1)+'%';
}
function selectGlyph(which){
  selected=which;
  const {c,index}=visible[which];
  $('phase').value=timing(c,index).step;
  const info=trainingInfo(c);
  $('training').src='data:image/png;base64,'+info.preview;
  $('training').alt='Six training examples for '+c;
  $('trainingCount').textContent=info.name+' · 6 of '+info.count;
  const labels=model.previewFonts?.[c];
  $('sampleSources').textContent=info.fallback?'This character uses Original because the dataset lacks it.':
    labels&&['mixed','uci'].includes(modelId)?'Left to right · '+labels.join(', '):'';
  showGuess();
}
function inspect(which){
  if(!visible.length) return;
  stop();
  hidePeek();
  selectGlyph(which);
  $('prevGlyph').disabled=$('nextGlyph').disabled=visible.length===1;
  $('lens').showModal();
}
$('inspect').onclick=()=>inspect(0);
$('phase').oninput=showGuess;
$('prevGlyph').onclick=()=>selectGlyph((selected+visible.length-1)%visible.length);
$('nextGlyph').onclick=()=>selectGlyph((selected+1)%visible.length);
$('toCurrent').onclick=()=>selectGlyph(selected);

function hitTest({clientX,clientY}) {
  const rect=$('art').getBoundingClientRect();
  const x=(clientX-rect.left)*$('art').width/rect.width;
  const y=(clientY-rect.top)*$('art').height/rect.height;
  let choice=-1, d=Infinity;
  visible.forEach((g,i)=>{
    const dx=Math.abs((x-g.x)/g.w-.5),dy=Math.abs((y-g.y)/g.h-.43);
    if(dx<.49&&dy<.45&&dx*dx+dy*dy<d) {choice=i;d=dx*dx+dy*dy}
  });
  return choice;
}
$('art').onclick=e=>{
  const choice=hitTest(e);
  if(choice>=0) inspect(choice);
};

let hoverPoint=null, peekKey='';
function hidePeek(){
  hoverPoint=null;
  $('peek').hidden=true;
  $('art').style.cursor='default';
  peekKey='';
}
function updatePeek(){
  const choice=hitTest(hoverPoint);
  if(choice<0) return hidePeek();
  const {c,index,x,y,w,h}=visible[choice];
  const {step}=timing(c,index);
  const g=getGlyph(c,index), key=[index,c,seed(),g.key].join('|');
  if(key===peekKey) return;
  peekKey=key;
  const tip=$('peek'), variation=+$('variation').value/50;
  $('art').style.cursor='zoom-in';
  $('peekTarget').textContent='Target “'+c+'”';
  $('peekStep').textContent='Step '+step+' / '+steps;
  const info=trainingInfo(c);
  $('peekTraining').textContent=info.name+' · '+info.count+' samples';
  const best=engine.guesses(coefficients(g,step,variation),step)[0];
  $('peekGuess').textContent=step?'“'+best.key+'”  '+percent(best.p):'All classes tied';

  // Always include the displayed step, with later frames faded for comparison.
  const phases=[0,6,12,18,24];
  if(!phases.includes(step)) phases.splice(Math.ceil(step/6),0,step);
  $('history').replaceChildren(...phases.map(i=>{
    const col=document.createElement('div');
    const field=engine.raster(coefficients(g,i,variation));
    const thumbnail=stamp(field,style,ink,+$('weight').value,seed()^Math.imul(index+1,81239),style==='Grain'?13:5);
    col.className=i===step?'shown':i>step?'future':'';
    col.append(thumbnail,String(i));
    return col;
  }));
  tip.hidden=false;
  const rect=$('art').getBoundingClientRect();
  const scale=rect.width/$('art').width, top=rect.top+(y+.43*h)*scale;
  const right=rect.left+(x+w)*scale+8, left=rect.left+x*scale-tip.offsetWidth-8;
  const maxX=innerWidth-tip.offsetWidth-10, maxY=innerHeight-tip.offsetHeight-10;
  let tx=right<=maxX?right:left;
  if(tx<10) tx=hoverPoint.clientX+18<=maxX?hoverPoint.clientX+18:hoverPoint.clientX-tip.offsetWidth-18;
  tip.style.left=Math.max(10,Math.min(maxX,tx))+'px';
  tip.style.top=Math.max(10,Math.min(maxY,top-tip.offsetHeight/2))+'px';
}
$('art').onpointermove=e=>{
  if(e.pointerType==='touch'||e.buttons) return;
  hoverPoint={clientX:e.clientX,clientY:e.clientY};
  updatePeek();
};
$('art').onpointerleave=hidePeek;
window.addEventListener('blur',hidePeek);
window.addEventListener('scroll',hidePeek);
window.addEventListener('resize',hidePeek);
document.addEventListener('focusin',hidePeek);

function dims(longSide) {
  const w=$('art').width, h=$('art').height;
  const k=longSide/Math.max(w,h);
  return [Math.round(w*k),Math.round(h*k)];
}
const frameCount=20, frameDelay=200;
let format='png', job=0, gifURL=null;
const fileLabel=$('downloadFile').querySelector('span');

function svgArtwork(transparent) {
  const [width,height]=dims(4096);
  const parts=['<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+
    '" viewBox="0 0 '+width+' '+height+'" fill="'+ink+'">',
    '<defs><clipPath id="tile"><rect width="'+W+'" height="'+H+'"/></clipPath></defs>'];
  if(!transparent) parts.push('<rect width="100%" height="100%" fill="'+background+'"/>');
  for(const {c,index,x,y,w} of layout(width,height)) {
    const {step}=timing(c,index);
    const field=engine.raster(coefficients(getGlyph(c,index),step,+$('variation').value/50));
    const weight=+$('weight').value, sample=inkField(field,weight);
    const detail=style==='Grain'?13:1;
    let path;
    if(style==='Solid') path=solidPath(sample,W,H);
    else if(style==='Dots') path=halftonePath(sample,W,H);
    else path=inkRuns(stamp(field,style,ink,weight,seed()^Math.imul(index+1,81239),detail));
    const transform='translate('+svgNumber(x)+' '+svgNumber(y)+') scale('+svgNumber(w/W)+')';
    const opacity=style==='Grain'?' fill-opacity=".905"':'';
    const id='glyph-'+index+'-u'+c.charCodeAt(0).toString(16);
    parts.push('<g id="'+id+'" transform="'+transform+'" clip-path="url(#tile)">'+
      '<path transform="scale('+(1/detail)+')" fill-rule="evenodd"'+opacity+' d="'+path+'"/></g>');
  }
  parts.push('</svg>');
  return new Blob(parts,{type:'image/svg+xml;charset=utf-8'});
}

function cancelProof(){
  job++;
  $('loopPreview').hidden=true;
  $('loopPreview').removeAttribute('src');
  if(gifURL) URL.revokeObjectURL(gifURL);
  gifURL=null;
  $('preview').hidden=false;
}
function downloadLabel(){
  return 'Download '+format.toUpperCase();
}
async function prepareGIF(id,transparent) {
  const [width,height]=dims(1200);
  const writer=gifWriter(width,height,rgb(ink),transparent,rgb(background));
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const first=seed(), random=engine.random(first^0x428abc77), used=new Set();
  let current=first;
  // Render offline at the selected generation step, leaving the editor untouched.
  for(let i=0;i<frameCount;i++){
    await new Promise(resolve=>requestAnimationFrame(resolve));
    if(id!==job) return;
    while(used.has(current)) current=10000+Math.floor(random()*90000);
    used.add(current);
    render(canvas,width,height,false,current);
    writer.frame(ctx.getImageData(0,0,width,height).data,frameDelay/10);
    fileLabel.textContent='Preparing frame '+(i+1)+' / '+frameCount;
    const preview=$('preview'), p=preview.getContext('2d');
    p.clearRect(0,0,preview.width,preview.height);
    if(!transparent){p.fillStyle=background;p.fillRect(0,0,preview.width,preview.height)}
    p.drawImage(canvas,0,0,preview.width,preview.height);
  }
  gifURL=URL.createObjectURL(writer.blob());
  $('loopPreview').src=gifURL;
  await $('loopPreview').decode();
  if(id!==job) return;
  $('loopPreview').hidden=false;
  $('preview').hidden=true;
  $('downloadFile').disabled=false;
  fileLabel.textContent=downloadLabel();
}
function proof(){
  cancelProof();
  const id=job;
  const transparent=$('clearPaper').checked;
  for(const button of $('formats').children)
    button.setAttribute('aria-pressed',button.dataset.format===format);
  render($('preview'),...dims(840),!transparent);
  $('downloadFile').disabled=format==='gif';
  fileLabel.textContent=downloadLabel();
  if(format==='gif') {
    $('details').textContent='20 shuffle frames · 5 fps · 4 s loop · '+dims(1200).join(' × ')+' px'+
      (transparent?' · GIF transparency has hard edges.':'');
    fileLabel.textContent='Preparing animation…';
    prepareGIF(id,transparent).catch(error=>{
      if(id!==job) return;
      console.error(error);
      fileLabel.textContent='Couldn’t prepare GIF';
      $('details').textContent='Switch formats and try again.';
    });
  } else {
    $('details').textContent=format==='png'?'Still image · '+dims(4096).join(' × ')+' px':
      'Still image · Editable vector paths grouped by character.'+
      (style==='Grain'?' Grain produces larger files.':'');
  }
}
$('export').onclick=()=>{
  format=shuffleTimer?'gif':'png';
  stop();proof();$('save').showModal();
};
$('save').onclose=cancelProof;
for(const button of $('formats').children) button.onclick=()=>{
  if(button.dataset.format===format) return;
  format=button.dataset.format;proof();
};
$('clearPaper').onchange=proof;
$('downloadFile').onclick=async()=>{
  const id=job, transparent=$('clearPaper').checked;
  const link=document.createElement('a');
  link.download='lossy-memory-'+modelId+'-'+seed()+'-step'+$('step').value+'-early'+$('early').value+
    (compression?'-'+engine.bytesPerCharacter+'B':'')+'.'+format;
  if(format==='gif') {
    link.href=gifURL;
    gifURL=null;
  } else {
    $('downloadFile').disabled=true;
    let blob;
    if(format==='svg') blob=svgArtwork(transparent);
    else {
      const out=document.createElement('canvas');
      render(out,...dims(4096),!transparent);
      blob=await new Promise(resolve=>out.toBlob(resolve));
    }
    if(id!==job) return;
    link.href=URL.createObjectURL(blob);
  }
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  $('save').close();
};
// The introduction wraps on smaller screens. Keep the stage within the viewport.
new ResizeObserver(([entry])=>{
  document.documentElement.style.setProperty('--header-height',entry.target.offsetHeight+'px');
}).observe(document.querySelector('header'));
new ResizeObserver(redraw).observe($('art'));
reset();
