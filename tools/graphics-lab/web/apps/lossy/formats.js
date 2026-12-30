'use strict';

// The artwork uses one ink. The opaque GIF palette is every possible blend
// with the paper. Transparent GIFs have one clear index and one solid ink.
function gifWriter(width,height,ink,transparent,paper=[255,255,255]) {
  const parts=[];
  let bytes=[];
  const byte=v=>bytes.push(v&255);
  const word=v=>{byte(v);byte(v>>8)};
  const text=s=>{for(const c of s) byte(c.charCodeAt(0))};
  const flush=()=>{parts.push(Uint8Array.from(bytes));bytes=[]};
  text('GIF89a');word(width);word(height);
  byte(0xf7);byte(0);byte(0);
  for(let i=0;i<256;i++) for(let channel=0;channel<3;channel++) {
    const base=paper[channel];
    byte(Math.round(base+(ink[channel]-base)*i/255));
  }
  byte(0x21);byte(0xff);byte(11);text('NETSCAPE2.0');
  byte(3);byte(1);word(0);byte(0);
  flush();

  // GIF LZW codes are packed least-significant bit first into 255-byte blocks.
  const table=new Int16Array(4096*256);
  function frame(rgba,delay) {
    byte(0x21);byte(0xf9);byte(4);byte(transparent?9:4);word(delay);byte(0);byte(0);
    byte(0x2c);word(0);word(0);word(width);word(height);byte(0);byte(8);
    let next=258, bits=9, buffer=0, used=0, count=0;
    function put(value) {
      if(!count) byte(0);
      byte(value);
      if(++count===255) {bytes[bytes.length-count-1]=count;count=0}
    }
    function code(value) {
      buffer|=value<<used;
      used+=bits;
      while(used>=8) {put(buffer);buffer>>>=8;used-=8}
      if(next===(1<<bits)&&bits<12) bits++;
    }
    // Clear just the dictionary entries used since the previous clear code.
    const keys=new Uint32Array(4096);
    function reset(){
      code(256);
      for(let j=258;j<next;j++) table[keys[j]]=0;
      next=258;bits=9;
    }
    const index=a=>transparent?(a>=128?255:0):a;
    reset();
    let prefix=index(rgba[3]);
    for(let i=7;i<rgba.length;i+=4) {
      const c=index(rgba[i]), key=(prefix<<8)|c;
      if(table[key]) {prefix=table[key];continue}
      code(prefix);
      if(next<4096) {keys[next]=key;table[key]=next++}
      else reset();
      prefix=c;
    }
    code(prefix);code(257);
    if(used) put(buffer);
    if(count) bytes[bytes.length-count-1]=count;
    byte(0);flush();
    table.fill(0);
  }
  return {frame,blob:()=>new Blob([...parts,Uint8Array.of(0x3b)],{type:'image/gif'})};
}

const svgNumber = n => +n.toFixed(4);

// Horizontal runs give the pixel and grain textures real, editable outlines.
function inkRuns(tile) {
  const {width:w,height:h}=tile;
  const pixels=tile.getContext('2d').getImageData(0,0,w,h).data;
  let path='';
  for(let y=0;y<h;y++) {
    let x=0;
    while(x<w) {
      if(!pixels[(y*w+x)*4+3]) {x++;continue}
      const start=x;
      while(x<w && pixels[(y*w+x)*4+3]) x++;
      const length=x-start;
      path+='M'+start+' '+y+'h'+length+'v1h-'+length+'Z';
    }
  }
  return path;
}

// Keep each dot inside its halftone cell, including the flat edges where
// a large circle reaches a neighboring cell.
function halftonePath(sample,w,h) {
  const pitch=.88, half=pitch/2;
  let path='';
  for(let j=0;j*pitch<h;j++) for(let i=0;i*pitch<w;i++) {
    const x=i*pitch+.5, y=j*pitch+.5;
    const r=svgNumber(.56*Math.sqrt(Math.min(1,Math.max(0,(sample(x,y)+.24)*1.45))));
    if(!r) continue;
    const arc='A'+r+' '+r+' 0 0 1 ';
    const point=(u,v)=>svgNumber(x+u)+' '+svgNumber(y+v);
    if(r<=half) {
      path+='M'+point(0,-r)+arc+point(0,r)+arc+point(0,-r)+'Z';
    } else {
      const q=Math.sqrt(r*r-half*half);
      path+='M'+point(-q,-half)+'L'+point(q,-half)+arc+point(half,-q)+
        'L'+point(half,q)+arc+point(q,half)+'L'+point(-q,half)+arc+point(-half,q)+
        'L'+point(-half,-q)+arc+point(-q,-half)+'Z';
    }
  }
  return path;
}

// Trace the zero level of the solid ink field. Shared edge IDs join neighboring
// cells into closed contours. Even-odd fill preserves holes in counters.
function solidPath(sample,w,h) {
  const n=6, cols=w*n+3, rows=h*n+3;
  const values=new Float32Array(cols*rows).fill(-1);
  for(let y=1;y<rows-1;y++) for(let x=1;x<cols-1;x++)
    values[y*cols+x]=sample((x-1)/n,(y-1)/n);
  const links=new Map();
  function link(a,b) {
    for(const [u,v] of [[a,b],[b,a]]) {
      if(links.has(u)) links.get(u).push(v);
      else links.set(u,[v]);
    }
  }
  for(let y=0;y<rows-1;y++) for(let x=0;x<cols-1;x++) {
    const k=y*cols+x, a=values[k],b=values[k+1],c=values[k+cols+1],d=values[k+cols];
    const edges=[];
    if((a>0)!==(b>0)) edges.push(2*k);
    if((b>0)!==(c>0)) edges.push(2*(k+1)+1);
    if((c>0)!==(d>0)) edges.push(2*(k+cols));
    if((d>0)!==(a>0)) edges.push(2*k+1);
    if(edges.length===4) {
      if((a+b+c+d>0)!==(a>0)) edges.push(edges.shift());
      link(edges[2],edges[3]);
    }
    if(edges.length) link(edges[0],edges[1]);
  }
  let path='';
  for(const start of links.keys()) {
    let prev=-1, id=start;
    do {
      const k=id>>1, vertical=id&1, next=k+(vertical?cols:1);
      const f=values[k]/(values[k]-values[next]);
      const x=(k%cols-1+(vertical?0:f))/n;
      const y=(Math.floor(k/cols)-1+(vertical?f:0))/n;
      path+=(prev<0?'M':'L')+svgNumber(x)+' '+svgNumber(y);
      const [a,b]=links.get(id);
      links.delete(id);
      prev=id;
      id=links.has(a)?a:b;
    } while(links.has(id));
    path+='Z';
  }
  return path;
}
