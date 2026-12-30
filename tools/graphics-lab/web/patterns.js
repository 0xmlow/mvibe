// Seamless patterns, drawn as vectors. Every one repeats without a seam, takes any colours, and can be redrawn from a new seed.
// A maker returns {w,h,s}: the size of one repeat and the SVG inside it. c[0] is always the ground colour.
const T=Math.PI*2,f=n=>+(+n).toFixed(2);
export const rng=s=>{let a=(s*2654435761)>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const R=(x,y,w,h,c,e='')=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c}" ${e}/>`,
  C=(x,y,r,c,e='')=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}" ${e}/>`,
  P=(d,c,e='')=>`<path d="${d}" fill="${c}" ${e}/>`,
  L=(d,c,w=2,e='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" ${e}/>`,
  G=(t,s)=>`<g transform="${t}">${s}</g>`,at=(x,y,a,k,s)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${f(k)})">${s}</g>`,
  poly=(n,r,a=0,x=0,y=0)=>[...Array(n)].map((_,i)=>`${i?'L':'M'}${f(x+r*Math.sin(a+i*T/n))} ${f(y-r*Math.cos(a+i*T/n))}`).join('')+'Z',
  star=(n,r,q,a=0,x=0,y=0)=>[...Array(n*2)].map((_,i)=>{const z=i%2?q:r;return`${i?'L':'M'}${f(x+z*Math.sin(a+i*T/n/2))} ${f(y-z*Math.cos(a+i*T/n/2))}`}).join('')+'Z',
  RND='stroke-linecap="round" stroke-linejoin="round"',mod=(a,n)=>((a%n)+n)%n,range=n=>[...Array(n).keys()],
  // Anything near an edge is drawn again on the far side, which is what makes the repeat seamless.
  wrap=(w,h,x,y,r,s)=>{let o='';for(const i of[-1,0,1])for(const j of[-1,0,1]){const X=x+i*w,Y=y+j*h;if(X+r>0&&X-r<w&&Y+r>0&&Y-r<h)o+=`<g transform="translate(${f(X)} ${f(Y)})">${s}</g>`}return o};
// Points spread evenly with room round each, across the edges too.
function scatter(w,h,n,r,k=24){const p=[];for(let i=0;i<n;i++){let b=null,B=-1;for(let j=0;j<k;j++){const x=r()*w,y=r()*h;let d=1e9;for(const q of p){const dx=Math.min(Math.abs(q[0]-x),w-Math.abs(q[0]-x)),dy=Math.min(Math.abs(q[1]-y),h-Math.abs(q[1]-y));d=Math.min(d,dx*dx+dy*dy)}if(d>B){B=d;b=[x,y]}}b.push(Math.sqrt(Math.min(B,w*h)));p.push(b)}return p}

// ---------- small drawings, each about 100 across, centred on 0 0. a, b, d are colours and k the ground.
const petals=(n,l,w,c,a=0)=>range(n).map(i=>`<path transform="rotate(${f(a+i*360/n)})" d="M0 0C${-w} ${-l*.4} ${-w*.9} ${-l} 0 ${-l}C${w*.9} ${-l} ${w} ${-l*.4} 0 0Z" fill="${c}"/>`).join('');
export const MOTIFS={
  daisy:(a,b)=>petals(12,46,11,a)+C(0,0,14,b),poppy:(a,b,d)=>petals(4,48,40,a)+C(0,0,13,d)+range(12).map(i=>C(20*Math.sin(i*T/12),20*Math.cos(i*T/12),2.2,d)).join(''),
  bud:(a,b)=>L('M0 48C-4 20 4 10 0 -4',b,4)+P('M0 30C-26 30 -30 12 -32 4C-14 4 -4 14 0 30Z',b)+P('M-20 -8C-24 -34 -10 -46 0 -50C10 -46 24 -34 20 -8C12 4 -12 4 -20 -8Z',a)+P('M0 0C-10 -10 -10 -30 0 -46C10 -30 10 -10 0 0Z',b,'opacity=".25"'),
  tulip:(a,b)=>L('M0 50V-2',b,4)+P('M0 46C-30 34 -30 10 -28 -2C-10 10 -2 26 0 46ZM0 46C30 34 30 10 28 -2C10 10 2 26 0 46Z',b)+P('M-20 -46L-8 -32L0 -50L8 -32L20 -46C26 -14 14 2 0 2C-14 2 -26 -14 -20 -46Z',a),
  rose:(a,b,d)=>C(0,0,40,a)+L('M0 -6A8 8 0 1 1 -8 4M-16 -6A17 17 0 1 0 6 -17M-27 6A27 27 0 0 0 26 8A27 27 0 0 0 10 -28',d,4,RND)+P('M34 24C52 24 54 40 50 48C36 48 32 38 34 24ZM-34 24C-52 24 -54 40 -50 48C-36 48 -32 38 -34 24Z',b),
  leaf:(a,b)=>P('M0 50C-34 22 -32 -20 0 -50C32 -20 34 22 0 50Z',a)+L('M0 50V-34M0 22L-15 6M0 22L15 6M0 2L-14 -14M0 2L14 -14',b,3,RND),
  fern:(a)=>L('M0 50C-2 10 6 -20 0 -50',a,3,RND)+range(9).map(i=>{const y=38-i*9.5,l=27-i*2.4;return P(`M0 ${y}C${-l*.4} ${y-10} ${-l} ${y-9} ${-l} ${y-14}C${-l*.6} ${y-2} ${-l*.3} ${y+2} 0 ${y}ZM0 ${y}C${l*.4} ${y-10} ${l} ${y-9} ${l} ${y-14}C${l*.6} ${y-2} ${l*.3} ${y+2} 0 ${y}Z`,a)}).join(''),
  ginkgo:(a,b)=>L('M0 6C2 24 -2 36 6 50',a,4,RND)+P('M0 8C-20 4 -44 -4 -48 -20C-46 -40 -26 -48 -6 -40L0 -26L6 -40C26 -48 46 -40 48 -20C44 -4 20 4 0 8Z',a)+range(9).map(i=>L(`M0 4L${f(40*Math.sin((i-4)*.33))} ${f(-34*Math.cos((i-4)*.33))}`,b,1.6)).join(''),
  sprig:(a,b)=>L('M0 50C4 20 -4 -10 0 -44',a,3,RND)+range(5).map(i=>`<path transform="translate(0 ${34-i*16}) rotate(${i%2?52:-52})" d="M0 0C-9 -8 -9 -20 0 -28C9 -20 9 -8 0 0Z" fill="${i>3?b:a}"/>`).join('')+C(0,-46,6,b),
  sun:(a,b)=>range(16).map(i=>`<path transform="rotate(${i*22.5})" d="M-5 -28L0 ${i%2?-40:-50}L5 -28Z" fill="${a}"/>`).join('')+C(0,0,24,b),
  sunflower:(a,b,d)=>petals(16,48,9,a)+petals(16,40,8,a,11)+C(0,0,20,d)+range(14).map(i=>C(13*Math.sin(i*2.4),13*Math.cos(i*2.4)*Math.sqrt((i+1)/14),1.8,b)).join(''),
  paisley:(a,b,d)=>P('M6 -50C38 -34 44 14 22 36C0 56 -34 44 -34 14C-34 -10 -8 -14 -2 -28C2 -38 0 -46 6 -50Z',a)+L('M8 -34C28 -18 32 14 16 28C0 40 -22 32 -22 14C-22 0 -4 -6 4 -18',b,3.4,RND)+petals(7,17,5,d).replace(/<path/g,'<path')+C(0,0,4,b)+range(7).map(i=>C(30*Math.cos(i*.42-.5)+4,30*Math.sin(i*.42-.5)+6,2.2,d)).join(''),
  bird:(a,b)=>P('M-48 -4C-30 -26 -6 -30 14 -24C20 -34 36 -34 40 -20L52 -14L40 -10C38 12 18 26 -6 24L-22 40L-20 20C-32 16 -44 8 -48 -4Z',a)+C(31,-20,3,b)+L('M-26 -4C-12 8 4 8 14 -4',b,3,RND),
  pigeon:(a,b,d)=>P('M-50 14C-34 -14 -10 -22 4 -26C6 -44 30 -48 36 -32L46 -28L36 -24C38 4 22 26 -6 26C-22 26 -36 22 -50 14Z',a)+P('M-36 12C-20 -8 0 -12 14 -4C6 14 -14 20 -36 12Z',b)+L('M-4 26V42M10 24V42M-10 42H2M4 42H16',d,3.4,RND)+C(27,-34,3,d),
  fish:(a,b)=>P('M-50 -18L-30 0L-50 18C-34 16 -24 10 -18 6C0 24 32 20 48 0C32 -20 0 -24 -18 -6C-24 -10 -34 -16 -50 -18Z',a)+C(30,-4,3.4,b)+L('M14 -13C8 -4 8 4 14 13M2 -13C-4 -4 -4 4 2 13',b,2.6,RND),
  butterfly:(a,b,d)=>P('M0 -8C-14 -46 -50 -42 -46 -14C-44 2 -20 8 0 4C20 8 44 2 46 -14C50 -42 14 -46 0 -8Z',a)+P('M0 4C-24 8 -36 22 -26 36C-14 46 -2 28 0 10C2 28 14 46 26 36C36 22 24 8 0 4Z',b)+L('M0 -14V30M0 -14L-9 -32M0 -14L9 -32',d,3.4,RND)+C(-28,-20,5,d)+C(28,-20,5,d),
  bee:(a,b,d)=>`<ellipse cx="-10" cy="-20" rx="13" ry="22" transform="rotate(-24)" fill="${b}"/><ellipse cx="10" cy="-20" rx="13" ry="22" transform="rotate(24)" fill="${b}"/>`+P('M0 -18C22 -18 22 16 0 40C-22 16 -22 -18 0 -18Z',a)+L('M-15 -4H15M-15 8H15M-9 20H9',d,5)+C(0,-22,9,d),
  moth:(a,b)=>P('M0 -16C-20 -40 -52 -30 -48 -8C-40 14 -16 14 -4 8C-14 22 -10 38 0 44C10 38 14 22 4 8C16 14 40 14 48 -8C52 -30 20 -40 0 -16Z',a)+C(-26,-12,6,b)+C(26,-12,6,b)+L('M0 -14V36',b,4,RND),
  shell:(a,b)=>P('M0 44C-10 44 -14 36 -14 32C-44 14 -52 -20 -30 -38C-12 -50 12 -50 30 -38C52 -20 44 14 14 32C14 36 10 44 0 44Z',a)+range(5).map(i=>L(`M0 34L${(i-2)*17} ${-36+Math.abs(i-2)*7}`,b,2.6,RND)).join(''),
  anchor:(a)=>L('M0 -28V40M-16 -16H16M-36 12C-34 34 -14 42 0 42C14 42 34 34 36 12M-44 22L-36 10L-26 20M44 22L36 10L26 20',a,6,RND)+`<circle cx="0" cy="-37" r="8" fill="none" stroke="${a}" stroke-width="6"/>`,
  boat:(a,b,d)=>P('M-46 22H46C40 40 28 44 -4 44C-30 44 -42 36 -46 22Z',a)+P('M-4 -48V14H-40C-30 -6 -16 -30 -4 -48Z',b)+P('M4 -34C20 -18 30 0 34 14H4Z',d),
  lighthouse:(a,b,d)=>P('M-16 46L-9 -22H9L16 46Z',a)+P('M-14.4 30H14.4L12.6 12H-12.6ZM-10.6 -6H10.6L9.6 -16H-9.6Z',b)+R(-9,-36,18,14,d)+P('M-12 -36L0 -50L12 -36Z',a),
  tower:(a,b)=>P('M-24 -14H24V16H-24ZM-28 -14L0 -44L28 -14Z',a)+L('M-20 16L-24 48M20 16L24 48M-7 16V48M7 16V48M-22 32H22',a,4)+L('M-24 -4H24M-24 6H24',b,2),
  taxi:(a,b,d)=>P('M-50 18V2C-50 -4 -44 -6 -38 -6L-26 -24C-24 -28 -20 -28 -16 -28H14C18 -28 22 -26 26 -22L36 -8C46 -6 50 -2 50 6V18Z',a)+P('M-30 -7L-20 -22H-4V-7ZM2 -7V-22H14C18 -20 24 -14 28 -7Z',b)+C(-28,18,10,d)+C(28,18,10,d)+C(-28,18,4,b)+C(28,18,4,b)+R(-9,-37,18,8,d),
  hydrant:(a,b)=>P('M-18 44H18V38H14V-14H-14V38H-18ZM-18 -14H18V-20C14 -36 6 -38 4 -38V-44H-4V-38C-6 -38 -14 -36 -18 -20Z',a)+R(-26,-4,52,14,a)+C(0,3,8,b)+C(0,3,3.4,a),
  cup:(a,b,d)=>P('M-24 -30H24L17 46H-17Z',a)+P('M-22 -10H22L20 14H-20Z',b)+P('M-28 -40H28V-30H-28Z',d)+L('M-18 2L-12 -4L-6 2L0 -4L6 2L12 -4L18 2',a,3),
  bagel:(a,b)=>`<path fill-rule="evenodd" d="M0 -42A42 42 0 1 1 0 42A42 42 0 1 1 0 -42M0 -13A13 13 0 1 0 0 13A13 13 0 1 0 0 -13" fill="${a}"/>`+range(17).map(i=>`<ellipse transform="rotate(${i*49}) translate(0 ${-20-(i*7)%17}) rotate(${i*70})" rx="3.4" ry="1.6" fill="${b}"/>`).join(''),
  slice:(a,b,d)=>P('M0 48L-36 -26C-14 -38 14 -38 36 -26Z',a)+P('M-40 -28C-14 -44 14 -44 40 -28L36 -20C14 -33 -14 -33 -36 -20Z',d)+C(-8,-12,7.5,b)+C(12,-8,7.5,b)+C(0,14,6.5,b),
  pretzel:(a)=>L('M-22 34C10 10 34 -4 34 -20C34 -40 6 -40 0 -14C-6 -40 -34 -40 -34 -20C-34 -4 -10 10 22 34',a,11,RND),
  lemon:(a,b)=>P('M-44 4C-38 -26 -12 -34 8 -30C20 -34 30 -30 36 -22L46 -20L42 -10C46 14 24 32 0 32C-18 32 -30 24 -34 14Z',a)+P('M30 -26C28 -44 44 -50 54 -46C54 -32 44 -24 30 -26Z',b),
  cherry:(a,b)=>L('M-18 14C-12 -14 4 -32 18 -44C20 -22 20 -4 20 14',b,3.6,RND)+C(-20,26,17,a)+C(20,26,17,a)+P('M18 -44C32 -52 46 -42 48 -32C34 -28 24 -34 18 -44Z',b)+C(-26,20,4,'#fff','opacity=".55"')+C(14,20,4,'#fff','opacity=".55"'),
  strawberry:(a,b,d)=>P('M0 48C-34 28 -44 -4 -32 -20C-16 -30 16 -30 32 -20C44 -4 34 28 0 48Z',a)+P('M-30 -22L-14 -28L-12 -42L0 -30L12 -42L14 -28L30 -22L10 -16L0 -8L-10 -16Z',b)+[[-18,0],[0,4],[18,0],[-9,17],[9,17],[0,31]].map(p=>`<ellipse cx="${p[0]}" cy="${p[1]}" rx="2" ry="3.2" fill="${d}"/>`).join(''),
  pear:(a,b)=>P('M0 -30C10 -30 12 -14 18 -2C34 14 28 46 0 46C-28 46 -34 14 -18 -2C-12 -14 -10 -30 0 -30Z',a)+L('M0 -30C0 -40 4 -44 8 -48',b,4,RND)+P('M4 -36C16 -48 30 -42 34 -34C22 -28 10 -28 4 -36Z',b),
  mushroom:(a,b,d)=>P('M-13 4C-10 20 -16 36 -18 46H18C16 36 10 20 13 4Z',b)+P('M-46 6C-46 -26 -22 -44 0 -44C22 -44 46 -26 46 6C24 14 -24 14 -46 6Z',a)+C(-20,-14,7,d)+C(6,-26,8,d)+C(26,-6,6,d),
  key:(a)=>`<path fill-rule="evenodd" d="M0 -50A19 19 0 1 1 0 -12A19 19 0 1 1 0 -50M0 -40A9 9 0 1 0 0 -22A9 9 0 1 0 0 -40M-5 -14H5V48H-5ZM5 22H18V32H5ZM5 38H14V47H5Z" fill="${a}"/>`,
  match:(a,b)=>R(-4,-20,8,66,b,'rx="1"')+P('M0 -46C11 -36 11 -18 0 -16C-11 -18 -11 -36 0 -46Z',a),
  bolt:(a)=>P('M10 -50L-26 8H-4L-12 50L28 -12H4Z',a),umbrella:(a,b)=>P('M-46 0C-44 -30 -20 -44 0 -44C20 -44 44 -30 46 0C38 -8 24 -8 15 0C8 -8 -8 -8 -15 0C-24 -8 -38 -8 -46 0Z',a)+L('M0 -50V34C0 50 20 50 20 34',b,4,RND),
  cloud:(a)=>P('M-34 26C-54 26 -54 -2 -34 -4C-34 -26 -4 -32 4 -14C22 -24 38 -8 34 4C52 4 52 26 34 26Z',a),
  moon:(a)=>P('M14 -44C-30 -38 -46 6 -22 32C-2 52 34 44 42 20C14 30 -10 8 14 -44Z',a),star4:(a)=>P('M0 -50C4 -12 12 -4 50 0C12 4 4 12 0 50C-4 12 -12 4 -50 0C-12 -4 -4 -12 0 -50Z',a),star5:(a)=>P(star(5,48,20),a),
  heart:(a)=>P('M0 42C-60 2 -46 -42 -20 -40C-8 -40 -2 -32 0 -24C2 -32 8 -40 20 -40C46 -42 60 2 0 42Z',a),flake:(a)=>range(6).map(i=>`<g transform="rotate(${i*60})">${L('M0 0V-46M0 -18L-10 -28M0 -18L10 -28M0 -32L-8 -41M0 -32L8 -41',a,4,RND)}</g>`).join(''),
  leafy:(a,b)=>range(5).map(i=>`<path transform="rotate(${(i-2)*34} 0 30)" d="M0 30C-13 6 -13 -26 0 -46C13 -26 13 6 0 30Z" fill="${i%2?b:a}"/>`).join('')+L('M0 28V50',a,4,RND),
  coral:(a)=>L('M0 48V8M0 24L-22 4V-20M0 24L22 6V-14M-22 -4L-38 -18V-32M0 8L-8 -12V-42M0 8L12 -14V-40M22 -2L38 -14V-30',a,8,RND),
  seaweed:(a)=>range(4).map(i=>`<path transform="translate(0 ${30-i*22})" d="M0 14C-18 16 -38 4 -36 -10C-26 -12 -12 -6 0 4C12 -6 26 -12 36 -10C38 4 18 16 0 14Z" fill="${a}"/>`).join('')+P('M0 -36C-9 -40 -8 -52 0 -56C8 -52 9 -40 0 -36Z',a),
  dice:(a,b)=>R(-34,-34,68,68,a,'rx="13"')+[[-17,-17],[17,17],[17,-17],[-17,17],[0,0]].map(p=>C(p[0],p[1],7,b)).join(''),record:(a,b,d)=>C(0,0,46,a)+[38,31,24].map(r=>`<circle r="${r}" fill="none" stroke="${d}" stroke-width="1.6"/>`).join('')+C(0,0,15,b)+C(0,0,3.4,a),
  cassette:(a,b,d)=>R(-48,-31,96,62,a,'rx="7"')+R(-38,-23,76,34,b,'rx="3"')+C(-17,-6,8.5,a)+C(17,-6,8.5,a)+C(-17,-6,3.4,b)+C(17,-6,3.4,b)+P('M-27 31L-21 17H21L27 31Z',d),
  camera:(a,b,d)=>R(-46,-24,92,58,a,'rx="8"')+P('M-18 -24L-12 -36H12L18 -24Z',a)+C(0,5,20,b)+C(0,5,12,d)+R(26,-17,12,7,b),chess:(a)=>P('M-24 46H24V36H18C22 10 26 -4 16 -20C10 -32 -2 -38 -6 -46L-12 -34C-24 -26 -34 -10 -34 -2L-24 6L-10 -2C-6 12 -20 20 -20 36H-24Z',a),
  spade:(a)=>P('M0 -46C10 -20 42 -8 40 14C36 32 12 30 5 18C6 32 12 40 18 44H-18C-12 40 -6 32 -5 18C-12 30 -36 32 -40 14C-42 -8 -10 -20 0 -46Z',a),club:(a)=>C(0,-22,18,a)+C(-20,6,18,a)+C(20,6,18,a)+P('M-6 -6H6C5 24 12 38 18 44H-18C-12 38 -5 24 -6 -6Z',a),diamond:(a)=>P('M0 -46L32 0L0 46L-32 0Z',a),
  sneaker:(a,b,d)=>P('M-48 26V-14C-40 -10 -28 -12 -24 -24L-2 -6C10 4 30 2 44 12C50 16 50 22 48 26Z',a)+R(-50,24,100,10,b,'rx="5"')+L('M-16 -12L-8 -20M-6 -5L2 -13M4 2L12 -6',d,3.4,RND),
  crown:(a,b)=>P('M-42 30L-46 -20L-22 2L0 -36L22 2L46 -20L42 30Z',a)+C(0,18,5,b)+C(-22,19,4,b)+C(22,19,4,b),lips:(a,b)=>P('M-48 0C-34 -14 -20 -26 -9 -24L0 -18L9 -24C20 -26 34 -14 48 0C34 20 16 28 0 28C-16 28 -34 20 -48 0Z',a)+P('M-38 0C-18 -6 18 -6 38 0C18 5 -18 5 -38 0Z',b),
  ball:(a,b)=>C(0,0,42,a)+L('M0 -42V42M-42 0H42M-30 -30C-12 -14 -12 14 -30 30M30 -30C12 -14 12 14 30 30',b,3.4),baseball:(a,b)=>C(0,0,42,a)+L('M-27 -32C-8 -14 -8 14 -27 32M27 -32C8 -14 8 14 27 32',b,3)+range(5).map(i=>L(`M${-20+Math.abs(i-2)*-3} ${(i-2)*12}h9M${11+Math.abs(i-2)*3} ${(i-2)*12}h9`,b,2.4)).join(''),
  pill:(a,b)=>G('rotate(38)',R(-18,-42,36,84,a,'rx="18"')+P('M-18 0H18V24A18 18 0 0 1 -18 24Z',b)),scissors:(a,b)=>L('M-20 -46L14 22M20 -46L-14 22',a,8,RND)+`<circle cx="-20" cy="34" r="12" fill="none" stroke="${b}" stroke-width="7"/><circle cx="20" cy="34" r="12" fill="none" stroke="${b}" stroke-width="7"/>`,
  pencil:(a,b,d)=>G('rotate(40)',R(-9,-30,18,58,a)+P('M-9 28H9L0 48Z',b)+P('M-3.4 40.6H3.4L0 48Z',d)+R(-9,-44,18,14,d)),glasses:(a)=>`<circle cx="-24" r="19" fill="none" stroke="${a}" stroke-width="7"/><circle cx="24" r="19" fill="none" stroke="${a}" stroke-width="7"/>`+L('M-6 -3C-3 -8 3 -8 6 -3',a,6),
  hotdog:(a,b,d)=>G('rotate(-24)',R(-42,-20,84,40,a,'rx="20"')+R(-49,-9,98,18,b,'rx="9"')+L('M-36 0C-30 -8 -24 8 -18 0C-12 -8 -6 8 0 0C6 -8 12 8 18 0C24 -8 30 8 36 0',d,4,RND)),
  building:(a,b)=>P('M-22 50V-20H-14V-32H-7V-42H-1.5V-56H1.5V-42H7V-32H14V-20H22V50Z',a)+range(18).map(i=>R(-15+i%3*12,-12+(i/3|0)*10,6,5,b)).join(''),bridge:(a)=>L('M-50 20H50M-26 34V-34M26 34V-34M-26 -34C-14 14 14 14 26 -34M-50 14C-40 4 -30 -14 -26 -34M50 14C40 4 30 -14 26 -34M-10 1V20M0 3V20M10 1V20',a,4.4,RND),
  eyeform:(a,b,d)=>P('M-50 0C-28 -32 28 -32 50 0C28 32 -28 32 -50 0Z',a)+C(0,0,21,b)+C(0,0,10,d)+C(6,-6,4,a),drop:(a)=>P('M0 -46C10 -22 30 -4 30 16C30 34 16 44 0 44C-16 44 -30 34 -30 16C-30 -4 -10 -22 0 -46Z',a),
  wave:(a)=>L('M-50 14C-30 14 -28 -26 0 -26C24 -26 24 6 6 6C-4 6 -6 -8 4 -10M-50 28C-14 34 20 34 50 14',a,6,RND),crystal:(a,b,d)=>P('M0 -48L18 -20V30L0 46L-18 30V-20Z',a)+P('M0 -48L18 -20L4 -12Z',b)+P('M4 -12L18 -20V30L0 46Z',d)+P('M-22 0L-34 14V34L-22 44L-18 30V10Z',b)+P('M22 6L34 20V36L24 44L18 30V14Z',a),
  bow:(a,b)=>P('M0 -4C-22 -34 -50 -30 -46 -4C-48 20 -22 22 0 4C22 22 48 20 46 -4C50 -30 22 -34 0 -4Z',a)+P('M-6 6L-24 46L-8 38L0 12L8 38L24 46L6 6Z',a)+R(-9,-10,18,20,b,'rx="6"'),ticket:(a,b)=>`<path fill-rule="evenodd" d="M-46 -26H46V-8A8 8 0 0 0 46 8V26H-46V8A8 8 0 0 0 -46 -8Z" fill="${a}"/>`+L('M20 -20V20',b,3,'stroke-dasharray="4 5"')+R(-34,-12,40,5,b)+R(-34,-2,28,5,b)+R(-34,8,34,5,b),
  apple:(a,b)=>P('M0 -18C-20 -32 -42 -18 -38 10C-34 36 -14 50 0 40C14 50 34 36 38 10C42 -18 20 -32 0 -18Z',a)+L('M0 -18C0 -32 4 -40 10 -46',b,4,RND)+P('M4 -30C10 -44 26 -46 34 -40C28 -28 16 -24 4 -30Z',b),
  acorn:(a,b)=>P('M-24 -6C-24 26 -8 40 0 48C8 40 24 26 24 -6Z',a)+P('M-32 -4C-34 -28 -14 -34 0 -34C14 -34 34 -28 32 -4C12 2 -12 2 -32 -4Z',b)+L('M0 -34C0 -42 4 -46 8 -48',b,5,RND),
  squiggle:(a)=>L('M-44 0C-34 -26 -22 -26 -14 0C-6 26 6 26 14 0C22 -26 34 -26 44 0',a,9,RND),ring:(a)=>`<circle r="34" fill="none" stroke="${a}" stroke-width="15"/>`,cross:(a)=>P('M-15 -45H15V-15H45V15H15V45H-15V15H-45V-15H-15Z',a),dot:(a)=>C(0,0,42,a),tri:(a)=>P(poly(3,48),a),square:(a)=>R(-36,-36,72,72,a),half:(a)=>P('M-44 20A44 44 0 0 1 44 20Z',a),asterisk:(a)=>L('M0 -44V44M-38 -22L38 22M-38 22L38 -22',a,12,RND),hexa:(a)=>P(poly(6,46),a),petal4:(a,b)=>petals(4,48,26,a,45)+C(0,0,9,b)};
const mo=(n,c,i=0)=>{const q=c.length-1,g=j=>c[1+mod(i+j,q)];return MOTIFS[n]?MOTIFS[n](g(0),g(1),g(2),c[0]):n};

// ---------- ways to lay a drawing out
const toss=o=>{const n=o.n,W=600,H=600,p=scatter(W,H,n,o.r),k=o.k*Math.sqrt(W*H/n)/104;return{w:W,h:H,s:p.map((q,i)=>{const m=o.m[i%o.m.length],a=o.up?(o.r()-.5)*24:o.r()*360;return wrap(W,H,q[0],q[1],66*k,at(0,0,a,k*(1-(o.vary??.18)*o.r()),mo(m,o.c,o.mix?i:0)))}).join('')+(o.fill?scatter(W,H,n*3,o.r).filter(q=>p.every(z=>{const dx=Math.min(Math.abs(q[0]-z[0]),W-Math.abs(q[0]-z[0])),dy=Math.min(Math.abs(q[1]-z[1]),H-Math.abs(q[1]-z[1]));return Math.hypot(dx,dy)>56*k})).map(q=>wrap(W,H,q[0],q[1],12*k,at(0,0,0,k*.13,mo(o.fill,o.c,1)))).join(''):'')}};
const rows=o=>{const a=o.a||120,b=o.b||a,W=a*2,H=b*2,k=o.k*Math.min(a,b)/106;return{w:W,h:H,s:[[.5,.5],[1.5,.5],[.5,1.5],[1.5,1.5]].map(([x,y],i)=>{const half=o.lay==='drop'&&x>1?b/2:0,br=o.lay==='brick'&&y>1?a/2:0,m=o.m[(i+(o.alt&&y>1?1:0))%o.m.length];return wrap(W,H,x*a+br,y*b+half,66*k,at(0,0,o.turn?i*90:0,k,(o.flip&&i%3?'<g transform="scale(-1 1)">':'<g>')+mo(m,o.c,o.mix?i:0)+'</g>'))}).join('')}};
const lattice=o=>{const W=o.a||150,H=o.b||190,q=o.c.at(-1),k=o.k*W/150;const cv=o.ogee?`M0 ${H/2}C${W*.02} ${H*.28} ${W*.44} ${H*.24} ${W/2} 0C${W*.56} ${H*.24} ${W*.98} ${H*.28} ${W} ${H/2}C${W*.98} ${H*.72} ${W*.56} ${H*.76} ${W/2} ${H}C${W*.44} ${H*.76} ${W*.02} ${H*.72} 0 ${H/2}Z`:`M0 ${H/2}L${W/2} 0L${W} ${H/2}L${W/2} ${H}Z`;const bead=o.bead?[[0,H/2],[W,H/2],[W/2,0],[W/2,H]].map(p=>C(p[0],p[1],7*k,q)).join(''):'';
  return{w:W,h:H,s:(o.two?P(cv,o.c[2]):'')+L(cv,q,(o.line||3)*k)+(o.dbl?L(cv,o.c[0],1.4*k):'')+bead+at(W/2,H/2,0,k*.78,mo(o.m[0],o.c))+[[0,0],[W,0],[0,H],[W,H]].map(p=>at(p[0],p[1],0,k*.78,mo(o.m[1]||o.m[0],o.c,o.two?1:0))).join('')}};
// Letters: o.word is an outline from the server, about 100 tall, centred on 0 0.
const wordOf=o=>o.word||{w:150,h:100,s:c=>L('M-70 50V-50L-20 50V-50M0 -50H40L20 -8C50 -8 50 50 0 46',c,14)+R(56,-50,14,100,c)};

// ---------- cloth, worked out thread by thread
const threads=s=>[...s.matchAll(/(\d)x(\d+)/g)].flatMap(m=>Array(+m[2]).fill(+m[1]));
const TIE={twill:(x,y)=>mod(x+y,4)<2,plain:(x,y)=>(x+y)%2===0,basket:(x,y)=>((x>>1)+(y>>1))%2===0,herring:(x,y,q)=>mod((x/q|0)%2?x+y:-x-1+y,4)<2,satin:(x,y)=>mod(x*2+y,5)>0,bird:(x,y)=>(x%4===0&&y%4===0)||((x+2)%4===0&&(y+2)%4===0)?false:true};
const weave=o=>{const a=threads(o.warp),b=threads(o.weft||o.warp),q=o.q||8,lcm=(x,y)=>{let g=x,z=y;while(z)[g,z]=[z,g%z];return x*y/g},t=o.tie==='herring'?q*2:o.tie==='satin'?5:4,W=lcm(a.length,t),H=lcm(b.length,o.tie==='satin'?5:4),u=o.u||4,D={};
  for(let y=0;y<H;y++){let x0=0,p=-1;for(let x=0;x<=W;x++){const v=x<W?(TIE[o.tie||'twill'](x,y,q)?a[x%a.length]:b[y%b.length]):-2;if(v!==p){if(p>0)(D[p]??=[]).push(`M${x0*u} ${y*u}H${x*u}V${(y+1)*u}H${x0*u}Z`);x0=x;p=v}}}
  return{w:W*u,h:H*u,s:Object.entries(D).map(([i,d])=>`<path d="${d.join('')}" fill="${o.c[i]||o.c[1]}" shape-rendering="crispEdges"/>`).join('')}};
// Stripes: '2x20 0x8' is twenty of colour 2, then eight of the ground.
const stripes=o=>{const b=[...o.warp.matchAll(/(\d)x([\d.]+)/g)].map(m=>[+m[1],+m[2]]),W=b.reduce((a,x)=>a+x[1],0);let x=0,s='';for(const[i,w]of b){if(i){if(o.edge==='stitch')s+=L(`M${x+w/2} 0V24`,o.c[i],w,'stroke-dasharray="8 4"');else if(o.edge==='dot')s+=C(x+w/2,6,w/2,o.c[i])+C(x+w/2,18,w/2,o.c[i]);else s+=R(x,0,w,24,o.c[i])}x+=w}return{w:W,h:24,s,turn:o.dir||0}};
// Knits, beads and cross stitch from a little picture: each character is a colour, dot is ground.
const pixel=o=>{const m=o.map.split('/'),W=m[0].length,H=m.length,u=20;let s='';m.forEach((r,y)=>[...r].forEach((q,x)=>{const c=q==='.'?(o.bare?null:o.c[0]):o.c[+q];if(!c)return;const X=x*u,Y=y*u;s+=o.form==='knit'?P(`M${X} ${Y-6}L${X+10} ${Y+6}V${Y+20}L${X} ${Y+8}ZM${X+20} ${Y-6}L${X+10} ${Y+6}V${Y+20}L${X+20} ${Y+8}Z`,c,`stroke="${o.c[0]}" stroke-width=".8"`):o.form==='cross'?(q==='.'?'':L(`M${X+3} ${Y+3}L${X+17} ${Y+17}M${X+17} ${Y+3}L${X+3} ${Y+17}`,c,4.4,'stroke-linecap="round"')):o.form==='bead'?C(X+10,Y+10,8.8,c)+C(X+7.5,Y+7,2,'#fff','opacity=".4"'):o.form==='diamond'?P(`M${X+10} ${Y}L${X+20} ${Y+10}L${X+10} ${Y+20}L${X} ${Y+10}Z`,c):R(X,Y,u+.4,u+.4,c)}));return{w:W*u,h:H*u,s}};

// ---------- fields: smooth noise that meets itself at the edges, then drawn as contour lines or bands
function noise(r,n){const g=range(n*n).map(()=>r()*2-1);return(x,y)=>{x=mod(x,1)*n;y=mod(y,1)*n;const i=x|0,j=y|0,s=t=>t*t*(3-2*t),u=s(x-i),v=s(y-j),q=(a,b)=>g[mod(b,n)*n+mod(a,n)];return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v}}
function contour(fn,lev,N,W,H){const m=3,S=N+m*2+1,v=new Float32Array(S*S);for(let j=0;j<S;j++)for(let i=0;i<S;i++)v[j*S+i]=(i===0||j===0||i===S-1||j===S-1)?-1e3:fn((i-m)/N,(j-m)/N)-lev;
  const next=new Map(),id=(a,b)=>a*2+b,pt=e=>{const a=e>>1,b=a+(e&1?S:1),z=v[a]/(v[a]-v[b]),t=z<.02?.02:z>.98?.98:z,x=a%S+(e&1?0:t),y=(a/S|0)+(e&1?t:0);return[(x-m)/N*W,(y-m)/N*H]};
  for(let j=0;j<S-1;j++)for(let i=0;i<S-1;i++){const a=j*S+i,k=(v[a]>0)|(v[a+1]>0)<<1|(v[a+S+1]>0)<<2|(v[a+S]>0)<<3,t=id(a,0),r=id(a+1,1),b=id(a+S,0),l=id(a,1),add=(p,q)=>next.set(p,q);
    // Always keep the high side on the same hand, so each edge leads to exactly one other.
    ({1:[[t,l]],2:[[r,t]],3:[[r,l]],4:[[b,r]],5:[[t,r],[b,l]],6:[[b,t]],7:[[b,l]],8:[[l,b]],9:[[t,b]],10:[[r,b],[l,t]],11:[[r,b]],12:[[l,r]],13:[[t,r]],14:[[l,t]]}[k]||[]).forEach(p=>add(...p))}
  let d='';while(next.size){const s=next.keys().next().value;let e=s;const q=[];while(next.has(e)){q.push(pt(e));const z=next.get(e);next.delete(e);e=z}if(q.length<4)continue;const o=q.filter((_,i)=>i%2===0||q.length<12);d+=`M${o.map((p,i)=>{const z=o[(i+1)%o.length];return(i?'':f((p[0]+z[0])/2)+' '+f((p[1]+z[1])/2))+(i?`Q${f(p[0])} ${f(p[1])} ${f((p[0]+z[0])/2)} ${f((p[1]+z[1])/2)}`:'')}).join('')}Q${f(o[0][0])} ${f(o[0][1])} ${f((o[0][0]+o[1][0])/2)} ${f((o[0][1]+o[1][1])/2)}Z`}return d}
const FIELD={topo:(n,m)=>(x,y)=>n(x,y)+.35*m(x,y),wood:(n,m,q)=>(x,y)=>Math.sin((x*q.f+n(x,y)*1.6+.2*m(x,y))*T),marble:(n,m,q)=>(x,y)=>1-2.4*Math.abs(Math.sin((x+y)*q.f*Math.PI+n(x,y)*4+m(x,y)*1.6)),zebra:(n,m,q)=>(x,y)=>Math.sin((y*q.f+n(x,y)*1.1)*T)+.4*m(x,y),spot:(n,m)=>(x,y)=>n(x,y)+.5*m(x,y),ridge:(n,m)=>(x,y)=>.55-Math.abs(n(x,y))*2.4-.3*Math.abs(m(x,y)),ripple:(n,m,q)=>(x,y)=>Math.sin((y*q.f+.35*Math.sin(x*T)+.5*n(x,y))*T)};
const field=o=>{const W=600,N=o.N||110,n=noise(o.r,o.g||4),m=noise(o.r,o.g2||11),F=FIELD[o.field](n,m,{f:o.f||6}),lv=o.levels;return{w:W,h:W,s:lv.map((l,i)=>{const d=contour(F,l,N,W,W);return o.line?L(d,o.c[1+i%(o.c.length-1)],o.line*o.k):P(d,o.c[1+i%(o.c.length-1)],'fill-rule="evenodd"')}).join('')}};
// ---------- cells: each point owns the ground nearest to it
function cells(p,W,H,near=28){const A=[];for(const i of[-1,0,1])for(const j of[-1,0,1])p.forEach((q,k)=>A.push([q[0]+i*W,q[1]+j*H,k]));return p.map(q=>{let g=[[q[0]-W/2,q[1]-H/2],[q[0]+W/2,q[1]-H/2],[q[0]+W/2,q[1]+H/2],[q[0]-W/2,q[1]+H/2]];const N=A.filter(a=>a[0]!==q[0]||a[1]!==q[1]).sort((a,b)=>Math.hypot(a[0]-q[0],a[1]-q[1])-Math.hypot(b[0]-q[0],b[1]-q[1])).slice(0,near);
  for(const a of N){const nx=a[0]-q[0],ny=a[1]-q[1],k=(a[0]**2+a[1]**2-q[0]**2-q[1]**2)/2,s=z=>z[0]*nx+z[1]*ny-k,o=[];g.forEach((z,i)=>{const y=g[(i+1)%g.length],a1=s(z),b1=s(y);if(a1<=0)o.push(z);if(a1<0!==b1<0&&a1!==b1){const t=a1/(a1-b1);o.push([z[0]+(y[0]-z[0])*t,z[1]+(y[1]-z[1])*t])}});g=o}return g})}
const mean=g=>[g.reduce((a,p)=>a+p[0],0)/g.length,g.reduce((a,p)=>a+p[1],0)/g.length],tint=(c,k)=>{const n=parseInt(c.slice(1),16),m=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return'#'+[n>>16,n>>8&255,n&255].map(v=>m(v).toString(16).padStart(2,'0')).join('')};
const cell=o=>{const W=600,p=scatter(W,W,o.n,o.r,o.even||10),gs=cells(p,W,W),pick=()=>o.c[1+(o.r()*(o.c.length-1)|0)];return{w:W,h:W,s:gs.map((g,i)=>{const[cx,cy]=mean(g),in_=(k)=>g.map(q=>[cx+(q[0]-cx)*k-cx,cy+(q[1]-cy)*k-cy]),path=(q,rd)=>rd?`M${q.map((a,j)=>{const b=q[(j+1)%q.length];return(j?`Q${f(a[0])} ${f(a[1])} `:'')+f((a[0]+b[0])/2)+' '+f((a[1]+b[1])/2)}).join('')}Q${f(q[0][0])} ${f(q[0][1])} ${f((q[0][0]+q[1][0])/2)} ${f((q[0][1]+q[1][1])/2)}Z`:'M'+q.map(a=>f(a[0])+' '+f(a[1])).join('L')+'Z';let s='';const c=pick(),k=o.gap*(o.jit?1-o.jit*o.r():1);
  if(o.kind==='facet'){const a=in_(1.012),z=[(o.r()-.5)*30,(o.r()-.5)*30];s=a.map((q,j)=>{const b=a[(j+1)%a.length],ang=Math.atan2((q[1]+b[1])/2,(q[0]+b[0])/2);return P(`M${f(z[0])} ${f(z[1])}L${f(q[0])} ${f(q[1])}L${f(b[0])} ${f(b[1])}Z`,tint(c,Math.cos(ang+2.2)*.42*o.k),`stroke="${tint(c,Math.cos(ang+2.2)*.42*o.k)}" stroke-width=".6"`)}).join('')}
  else if(o.kind==='rosette'){const q=in_(k),b=in_(k*.52);s=P(path(q,1),o.c[1])+P(path(b,1),o.c[2]||o.c[0])+(o.c[3]?P(path(in_(k*.2),1),o.c[3]):'');const e=o.r()*360;s+=G(`rotate(${f(e)})`,R(0,-4*o.k,90,8*o.k,o.c[0]))}
  else if(o.kind==='rings')s=[1,.78,.56,.34,.14].map((z,j)=>P(path(in_(k*z),1),o.c[j%2?0:1+(i+j)%(o.c.length-1)])).join('');
  else s=P(path(in_(k),o.round),c)+(o.vein?L(path(in_(k*.72),o.round),o.c[0],1.6*o.k):'');return wrap(W,W,cx,cy,Math.max(...g.map(q=>Math.hypot(q[0]-cx,q[1]-cy))),s)}).join('')}};
// ---------- quilts: a block written as rows. A digit is a plain square, a letter a corner triangle over colour 1.
const TRI={a:'M0 0H1L0 1Z',b:'M0 0H1V1Z',c:'M1 0V1H0Z',d:'M0 0V1H1Z',u:'M0 0H1L.5 .5Z',n:'M0 1H1L.5 .5Z',l:'M0 0V1L.5 .5Z',r:'M1 0V1L.5 .5Z'};
const quilt=o=>{const m=o.map.split('/'),u=60,H=m.length*u;let W=0,s='';m.forEach((r,y)=>{const t=[...r.matchAll(/([a-d])(\d)(\d)|([hv])(\d)(\d)|(\d)/g)];W=t.length*u;t.forEach((q,x)=>{const X=x*u,Y=y*u;if(q[1])s+=R(X,Y,u+.4,u+.4,o.c[q[2]])+G(`translate(${X} ${Y}) scale(${u})`,P(TRI[q[1]],o.c[q[3]]));else if(q[4])s+=R(X,Y,u+.4,u+.4,o.c[q[5]])+G(`translate(${X} ${Y}) scale(${u})`,P(q[4]==='h'?TRI.l+TRI.r:TRI.u+TRI.n,o.c[q[6]]));else s+=R(X,Y,u+.4,u+.4,o.c[q[7]])})});const st=o.stitch?range(Math.ceil((W+H)/30)).map(i=>L(`M${i*30-H} 0L${i*30} ${H}`,'#fff',1,'opacity=".35" stroke-dasharray="4 4"')).join(''):'';return{w:W,h:H,s:s+st}};

// ---------- everything with its own geometry
const D={
  brick({c,k,r,v}){const u=v?60:90,h=v?60:30,g=3*k,n=v==='stack',col=range(16).map(()=>c[1+((r()*(c.length-1))|0)]);let s='';for(let y=0;y<4;y++)for(let x=-1;x<5;x++)s+=R(x*u+(n?0:(y%2)*u/2)+g/2,y*h+g/2,u-g,h-g,col[y*4+mod(x,4)],'rx="1.5"');return{w:u*4,h:h*4,s}},
  flemish({c,k}){const g=3*k,s=[];for(const y of[0,1]){const o=y*45;for(const i of[-1,0,1]){s.push(R(i*90+o-(y?0:0)+g/2,y*30+g/2,60-g,30-g,c[1]),R(i*90+60+o+g/2,y*30+g/2,30-g,30-g,c[2]||c[1]))}}return{w:90,h:60,s:s.join('')}},
  parquet({c,k}){let s='';const g=1.5*k;for(let i=-3;i<6;i++)for(let j=-3;j<6;j++){const x=i*20+j*20,y=i*-20+j*20;s+=G(`translate(${x+j*20} ${y+j*0})`,'')}const u=24,W=u*4;s='';for(let y=-4;y<8;y++)for(let q=-2;q<4;q++){const x=q*4*u+y*u;s+=R(x+g/2,y*u+g/2,3*u-g,u-g,c[1+mod(y,c.length-1)])+R(x+3*u+g/2,(y-2)*u+g/2,u-g,3*u-g,c[1+mod(y+1,c.length-1)])}return{w:W,h:W,s,turn:45}},
  basket({c,k}){const g=2*k,u=60;let s='';for(const[x,y]of[[0,0],[1,0],[0,1],[1,1]])for(let i=0;i<3;i++)s+=(x+y)%2?R(x*u+i*20+g/2,y*u+g/2,20-g,u-g,c[2]||c[1]):R(x*u+g/2,y*u+i*20+g/2,u-g,20-g,c[1]);return{w:120,h:120,s}},
  hex({c,k,r,v}){const a=30,w=a*Math.sqrt(3),W=w*4,H=a*6,z=a-1.6*k;let s='';for(let j=-1;j<5;j++)for(let i=-1;i<5;i++){const q=mod(i,4),t=mod(j,4),col=v==='flower'?((q+(t>>1))%2===0&&t%2===0?c[2]:c[1]):v==='mix'?c[1+(q*3+t*5+(q*t))%(c.length-1)]:c[1];s+=P(poly(6,z,0,i*w+(mod(j,2)?w/2:0),j*a*1.5),col)}return{w:W,h:H,s}},
  hexflower({c,k}){const a=17,w=a*Math.sqrt(3),W=w*6,H=a*9;let s='';for(let j=-1;j<8;j++)for(let i=-1;i<8;i++){const x=i*w+(mod(j,2)?w/2:0),y=j*a*1.5;const d=(u,v)=>Math.min(...[-1,0,1].flatMap(p=>[-1,0,1].map(q=>Math.hypot(x-u-p*W,y-v-q*H))));const near=Math.min(d(w,a*1.5*2),d(w*4+w/2*0,a*1.5*5+0));s+=P(poly(6,a-1.2*k,0,x,y),near<4?c[3]||c[1]:near<w*1.12?c[2]:c[1])}return{w:W,h:H,s}},
  penny({c,k,r}){const u=30,h=u*Math.sqrt(3)/2;let s='';for(let j=0;j<=8;j++)for(let i=-1;i<9;i++){const x=i*u+(j%2?u/2:0);s+=C(x,j*h,u/2-1.4*k,(mod(i,4)===0&&mod(j,4)===0)?c[2]||c[1]:c[1])}return{w:u*8,h:h*8,s}},
  octo({c,k}){const u=80,a=u*.29;return{w:u,h:u,s:P(`M${a} 1H${u-a}L${u-1} ${a}V${u-a}L${u-a} ${u-1}H${a}L1 ${u-a}V${a}Z`,c[1])+[[0,0],[u,0],[0,u],[u,u]].map(p=>P(`M${p[0]-a+2*k} ${p[1]}L${p[0]} ${p[1]-a+2*k}L${p[0]+a-2*k} ${p[1]}L${p[0]} ${p[1]+a-2*k}Z`,c[2])).join('')}},
  cubes({c}){const a=36,h=a*Math.sqrt(3)/2,q=(x,y)=>P(`M${x} ${y-a}l${h} ${a/2}l${-h} ${a/2}l${-h} ${-a/2}Z`,c[1])+P(`M${x-h} ${y-a/2}l${h} ${a/2}v${a}l${-h} ${-a/2}Z`,c[2])+P(`M${x+h} ${y-a/2}l${-h} ${a/2}v${a}l${h} ${-a/2}Z`,c[3]||c[1]);return{w:2*h,h:3*a,s:q(0,0)+q(2*h,0)+q(h,1.5*a)+q(0,3*a)+q(2*h,3*a)}},
  scales({c,k,v}){const r=40,n=c.length-1,s=[];for(let y=n*2+1;y>=-3;y--)for(let x=-1;x<=n;x++){const X=x*r*2+(mod(y,2)?r:0),Y=y*r/2,q=c[1+mod(x+Math.floor(y/2),n)];s.push(C(X,Y,r,c[0])+C(X,Y-2*k,r-2.4*k,q));if(v==='rings')s.push([.72,.5,.28].map((z,i)=>C(X,Y-2,r*z,i%2?q:c[0])).join(''));if(v==='fan')s.push(L(range(7).map(i=>`M${X} ${Y-6}L${f(X+(r-7)*Math.cos((i+1)*Math.PI/8))} ${f(Y+(r-7)*Math.sin((i+1)*Math.PI/8))}`).join(''),c[0],2.2*k,RND));else if(!v)s.push(L(`M${X-r*.66} ${Y+r*.2}A${r*.7} ${r*.7} 0 0 0 ${X+r*.66} ${Y+r*.2}`,c[0],2*k,'opacity=".5"'))}return{w:r*2*n,h:r*n,s:s.join('')}},
  waves({c,k}){const r=50,s=[];for(let y=-2;y<6;y++)for(let x=-1;x<3;x++){const X=x*r*2+(mod(y,2)?r:0),Y=y*r/2+r;for(const[i,z]of[1,.8,.6,.4,.2].entries())s.push(C(X,Y,r*z,c[i%c.length]))}return{w:r*2,h:r,s:s.join('')}},
  seigaiha({c,k}){const r=50,s=[];for(let y=-2;y<6;y++)for(let x=-1;x<3;x++){const X=x*r*2+(mod(y,2)?r:0),Y=y*r/2+r;s.push(C(X,Y,r,c[0])+[.94,.72,.5,.28].map((z,i)=>`<circle cx="${X}" cy="${Y}" r="${r*z}" fill="none" stroke="${c[1+i%(c.length-1)]}" stroke-width="${4*k}"/>`).join(''))}return{w:r*2,h:r,s:s.join('')}},
  checker({c,v}){const u=60;return{w:u*2,h:u*2,s:v==='dots'?C(30,30,30,c[1])+C(90,90,30,c[1]):v==='diamond'?P('M60 0L120 60L60 120L0 60Z',c[1]):R(0,0,u,u,c[1])+R(u,u,u,u,c[1])}},
  warped({c}){const n=12,W=600,e=t=>t+.055*Math.sin(t*T)*1.6;let s='';for(let j=0;j<n;j++)for(let i=0;i<n;i++)if((i+j)%2){const p=(a,b)=>{const x=a/n,y=b/n;return`${f(W*(x+.045*Math.sin(y*T)*1+.05*Math.sin(x*T)))} ${f(W*(y+.045*Math.sin(x*T)+.05*Math.sin(y*T)))}`};const q=[];for(let t=0;t<=4;t++)q.push(p(i+t/4,j));for(let t=1;t<=4;t++)q.push(p(i+1,j+t/4));for(let t=1;t<=4;t++)q.push(p(i+1-t/4,j+1));for(let t=1;t<4;t++)q.push(p(i,j+1-t/4));const d='M'+q.join('L')+'Z';s+=[-1,0,1].map(a=>[-1,0,1].map(b=>(a||b)&&i>0&&i<n-1&&j>0&&j<n-1?'':G(`translate(${a*W} ${b*W})`,P(d,c[1]))).join('')).join('')}return{w:W,h:W,s}},
  truchet({c,r,k,n,v}){const m=Math.max(4,Math.round(Math.sqrt(n))),u=60,W=m*u;let s='';for(let y=0;y<m;y++)for(let x=0;x<m;x++){const q=r()<.5;const z=v==='tri'?P(TRI['abcd'[r()*4|0]],c[1+(r()*(c.length-1)|0)]):null;if(v==='tri')s+=G(`translate(${x*u} ${y*u}) scale(${u})`,z);else if(v==='line')s+=L(q?`M${x*u} ${y*u}L${(x+1)*u} ${(y+1)*u}`:`M${(x+1)*u} ${y*u}L${x*u} ${(y+1)*u}`,c[1],10*k,'stroke-linecap="square"');else{const d=q?`M${x*u+30} ${y*u}A30 30 0 0 1 ${x*u} ${y*u+30}M${x*u+60} ${y*u+30}A30 30 0 0 0 ${x*u+30} ${y*u+60}`:`M${x*u+30} ${y*u}A30 30 0 0 0 ${x*u+60} ${y*u+30}M${x*u} ${y*u+30}A30 30 0 0 1 ${x*u+30} ${y*u+60}`;s+=v==='track'?L(d,c[1],22*k)+L(d,c[2]||c[0],10*k)+L(d,c[0],2,'stroke-dasharray="6 5"'):L(d,c[1],(v==='fat'?20:7)*k)}}return{w:W,h:W,s}},
  blocks({c,r,n,v}){const m=Math.max(3,Math.round(Math.sqrt(n))),u=80,W=m*u,S={q:(a,b)=>P('M0 0H80A80 80 0 0 1 0 80Z',a),h:(a)=>P('M0 0H80A40 40 0 0 1 0 0Z',a)+P('M0 40H80A40 40 0 0 1 0 40Z',a),o:(a,b)=>C(40,40,40,a)+C(40,40,18,b),l:(a)=>P('M0 0A80 80 0 0 1 80 80A80 80 0 0 1 0 0Z',a),t:a=>P('M0 0H80L0 80Z',a),s:(a,b)=>range(4).map(i=>R(0,i*20,80,10,a)).join(''),g:(a,b)=>P('M0 0H80V80A80 80 0 0 0 0 0Z',a)+P('M0 40A40 40 0 0 1 40 80H0Z',b),d:(a)=>[[20,20],[60,20],[20,60],[60,60]].map(p=>C(p[0],p[1],11,a)).join(''),e:(a,b)=>P('M0 40A40 40 0 0 1 80 40A40 40 0 0 1 0 40Z',a)+P('M0 40A40 40 0 0 1 80 40Z',b),x:(a,b)=>R(0,0,40,40,a)+R(40,40,40,40,b),f:(a,b)=>range(4).map(i=>`<path transform="rotate(${i*90} 40 40)" d="M40 40A20 20 0 0 1 40 0A20 20 0 0 1 40 40Z" fill="${a}"/>`).join('')+C(40,40,7,b)};let s='';for(let y=0;y<m;y++)for(let x=0;x<m;x++){const g=()=>c[r()*c.length|0];let b=g(),a=g(),e=g();while(a===b)a=g();while(e===a||e===b&&c.length>2)e=g();const q=v[r()*v.length|0];s+=R(x*u,y*u,u+.4,u+.4,b)+G(`translate(${x*u} ${y*u}) rotate(${(r()*4|0)*90} 40 40)`,S[q](a,e))}return{w:W,h:W,s}},
  zig({c,k,v}){const b=c.length-1,h=26,W=v==='sharp'?40:80,A=v==='sharp'?34:26;return{w:W,h:h*(b+1),s:range(b).map(i=>[-1,0,1].map(j=>{const y=(i+.5)*h+j*h*(b+1);return L(`M${-W/2} ${y+A/2}L0 ${y-A/2}L${W/2} ${y+A/2}L${W} ${y-A/2}L${W*1.5} ${y+A/2}`,c[i+1],h*(v==='sharp'?.72:.86)*k*.9,'stroke-linejoin="miter" stroke-miterlimit="9"')}).join('')).join('')}},
  bargello({c}){const n=24,u=12,st=36,H=st*c.length,off=range(n).map(i=>Math.round(9*Math.pow(Math.abs(Math.sin(i/n*Math.PI)),1.6)+(i%12<6?0:0))*8);let s='';for(let i=0;i<n;i++)for(let j=-3;j<c.length+1;j++)s+=R(i*u,j*st+off[i],u-.8,st+.4,c[mod(j,c.length)]);return{w:n*u,h:H,s}},
  argyle({c,k}){const w=100,h=150;return{w:w*2,h,s:P(`M50 0L100 75L50 150L0 75Z`,c[1])+P(`M150 0L200 75L150 150L100 75Z`,c[2]||c[1])+L('M0 0L100 150M100 0L0 150M100 0L200 150M200 0L100 150',c[3]||c[0],2.4*k,'stroke-dasharray="7 5"')}},
  harlequin({c}){return{w:80,h:140,s:P('M40 0L80 70L40 140L0 70Z',c[1])+[[0,0],[80,0],[0,140],[80,140]].map(p=>C(p[0],p[1],7,c[2]||c[0])).join('')+C(40,70,0,c[0])}},
  greek({c,k}){const w=10*k;return{w:80,h:104,s:L('M-10 78H70V14H18V52H46V34',c[1],w,'stroke-linejoin="miter"')+L('M70 78H90',c[1],w)+R(0,92,80,5*k,c[2]||c[1])+R(0,-1,80,5*k,c[2]||c[1])}},
  islamic({c,k}){const u=140,m=70,a=star(8,46,34.5,0,m,m);const o=[[0,0],[u,0],[0,u],[u,u]].map(p=>star(8,46,34.5,0,...p)).join('');return{w:u,h:u,s:P(a+o,c[1])+P(star(8,24,17,.39,m,m)+[[0,0],[u,0],[0,u],[u,u]].map(p=>star(8,24,17,.39,...p)).join(''),c[2]||c[0])+L(`M${m} 0V24M${m} ${u}V116M0 ${m}H24M${u} ${m}H116M0 0L${m} ${m}M${u} 0L${m} ${m}M0 ${u}L${m} ${m}M${u} ${u}L${m} ${m}`,c[3]||c[2]||c[1],0)+[[m,0],[m,u],[0,m],[u,m]].map(p=>P(poly(4,20,0,...p),c[3]||c[2]||c[1])).join('')}},
  hexstar({c,k}){const a=50,w=a*Math.sqrt(3);const g=(x,y)=>P(star(6,a*.98,a*.565,0,x,y),c[1])+P(poly(6,a*.4,Math.PI/6,x,y),c[2]||c[0]);return{w,h:a*3,s:g(0,0)+g(w,0)+g(w/2,a*1.5)+g(0,a*3)+g(w,a*3)}},
  circles({c,k,v}){const u=80,r=v==='over'?u*.707:v==='rings'?u*.62:u/2,p=[[0,0],[u,0],[0,u],[u,u],[u/2,u/2]].concat(v==='rings'?[[-u/2,u/2],[u*1.5,u/2],[u/2,-u/2],[u/2,u*1.5]]:[]);if(v==='over')return{w:u,h:u,s:[[0,0],[u,0],[0,u],[u,u]].map(q=>'').join('')+P(`M0 0Q${u/2} ${u*.28} ${u} 0Q${u*.72} ${u/2} ${u} ${u}Q${u/2} ${u*.72} 0 ${u}Q${u*.28} ${u/2} 0 0Z`,c[1])+C(u/2,u/2,7*k,c[2]||c[0])};return{w:u,h:u,s:p.map(q=>v==='target'?[1,.72,.44,.18].map((z,i)=>C(q[0],q[1],r*.72*z,c[i%2?0:1+(i>>1)%(c.length-1)])).join(''):`<circle cx="${q[0]}" cy="${q[1]}" r="${r}" fill="none" stroke="${c[1]}" stroke-width="${5*k}"/>`).join('')}},
  dots({c,k,r,v,n}){const u=60;if(v==='spots'){const m=6;let s='';for(let y=0;y<m;y++)for(let x=0;x<m;x++)s+=C((x+.5)*u,(y+.5)*u,15*k,c[1+(r()*(c.length-1)|0)]);return{w:u*m,h:u*m,s}}if(v==='pin')return{w:24,h:24,s:C(6,6,2.4*k,c[1])+C(18,18,2.4*k,c[1])};if(v==='tone'){const m=16,q=300/m;let s='';for(let y=0;y<m;y++)for(let x=0;x<m;x++)s+=C((x+.5)*q,(y+.5)*q,q*.72*(.5-.5*Math.cos((x+.5)/m*T))*(.4+.6*(.5-.5*Math.cos((y+.5)/m*T)))*k,c[1]);return{w:300,h:300,s}}if(v==='coin')return{w:120,h:120,s:C(30,30,24*k,c[1])+C(90,90,24*k,c[2]||c[1])};return{w:u*2,h:u*2,s:C(30,30,18*k,c[1])+C(90,90,18*k,c[2]||c[1])+C(90,30,5*k,c[3]||c[1])+C(30,90,5*k,c[3]||c[1])}},
  grid({c,k,v}){const u=100;if(v==='graph')return{w:u,h:u,s:L(range(4).map(i=>`M${(i+1)*20} 0V100M0 ${(i+1)*20}H100`).join(''),c[1],.8*k)+L('M0 0V100M0 0H100',c[2]||c[1],2.2*k)};if(v==='dash')return{w:u,h:u,s:L('M0 50H100M50 0V100',c[1],2.4*k,'stroke-dasharray="10 10"')+C(50,50,5*k,c[2]||c[1])};if(v==='mat')return{w:200,h:200,s:L(range(20).map(i=>`M${i*10} 0V200M0 ${i*10}H200`).join(''),c[1],.5*k)+L('M0 0V200M50 0V200M100 0V200M150 0V200M0 0H200M0 50H200M0 100H200M0 150H200',c[1],1.4*k)+L('M0 0L200 200M200 0L0 200',c[2]||c[1],1*k)+L('M0 0H200M0 0V200',c[2]||c[1],3*k)};if(v==='iso')return{w:60*Math.sqrt(3),h:60,s:L('M0 0V60M51.96 0V60M0 0L103.92 60M0 60L103.92 0',c[1],1.4*k)};return{w:u,h:u,s:L('M50 0V100M0 50H100',c[1],3*k)}},
  chainlink({c,k}){return{w:60,h:60,s:L('M-4 -4L27 27C31 31 29 35 33 35M30 30L64 64',c[1],5*k)+L('M64 -4L30 30L-4 64',c[1],5*k)+L('M22 34C26 30 24 26 30 26C36 26 34 30 38 34',c[2]||c[1],5*k,RND)}},
  plate({c,k}){const e=(x,y,a)=>`<ellipse cx="${x}" cy="${y}" rx="${17*k}" ry="${5*k}" transform="rotate(${a} ${x} ${y})" fill="${c[1]}"/><ellipse cx="${x-1}" cy="${y-1.6}" rx="${13*k}" ry="${2*k}" transform="rotate(${a} ${x} ${y})" fill="${c[2]||c[1]}"/>`;return{w:80,h:80,s:e(20,20,45)+e(60,20,-45)+e(20,60,-45)+e(60,60,45)}},
  vault({c,k,r}){let s='';const u=40;for(let y=0;y<6;y++)for(let x=0;x<6;x++){const q=r(),a=c[1+(q*q*(c.length-1)|0)];s+=C((x+.5)*u,(y+.5)*u,15*k,c[c.length-1],'opacity=".35"')+C((x+.5)*u,(y+.5)*u,12.4*k,a)+C((x+.5)*u-4,(y+.5)*u-4,3,'#ffffff','opacity=".6"')}return{w:240,h:240,s}},
  windows({c,k,r,n}){let s='';const w=30,h=44;for(let y=0;y<8;y++)for(let x=0;x<10;x++){const lit=r(),a=lit<.42?c[1+(r()*(c.length-2)|0)]:c.at(-1);s+=R(x*w+6,y*h+8,w-12,h-16,a)+(lit<.42&&r()<.4?R(x*w+6,y*h+8,w-12,9,c[0],'opacity=".5"'):'')+L(`M${x*w+15} ${y*h+8}V${y*h+h-8}M${x*w+6} ${y*h+h/2}H${x*w+w-6}`,c[0],1.6*k)}return{w:w*10,h:h*8,s}},
  skyline({c,r,k}){const W=600,H=200;let s='';for(const[l,y0]of[[0,30],[1,110]]){let x=0;const col=c[1+l%(c.length-1)];while(x<W){const w=Math.min(W-x,22+r()*34),h=30+r()*78,X=x,Y=y0+80-h;s+=R(X,Y,w+.5,h+(l?0:90)+40,col);if(r()<.25&&w>26)s+=P(`M${X+w/2-9} ${Y}V${Y-12}L${X+w/2} ${Y-21}L${X+w/2+9} ${Y-12}V${Y}Z`,col);else if(r()<.2)s+=L(`M${X+w/2} ${Y}V${Y-24}`,col,2.4);for(let q=Y+8;q<y0+72;q+=10)for(let z=X+5;z<X+w-5;z+=8)if(r()<.36)s+=R(z,q,3.6,5,c[3]||c[0]);x+=w}}return{w:W,h:H,s:s+R(0,0,0,0,c[0])}},
  mta({c,r,k}){const u=40,m=14,W=u*m;let s='';for(let i=0;i<8;i++){const x=((i*5+(r()*3|0))%m)*u,b=1+(r()*3|0),d=range(m).map(j=>j<b?1:j<b*2?-1:0).sort(()=>r()-.5),col=c[1+i%(c.length-1)];let X=x,y=0,p=`M${X} 0`;const st=[];for(const q of d){X+=q*u;y+=u;p+=`L${X} ${y}`;if(!q&&r()<.5)st.push([X,y-u/2])}const g=L(p,col,11*k,'stroke-linejoin="round"')+st.map(z=>`<circle cx="${z[0]}" cy="${z[1]}" r="${7*k}" fill="${c[0]}" stroke="${tint(col,-.5)}" stroke-width="${3*k}"/>`).join('');s+=[-1,0,1].map(a=>G(`translate(${a*W} 0)`,g)).join('')}return{w:W,h:W,s}},
  streets({c,k,r}){const W=360;let s='';for(let y=0;y<6;y++)for(let x=0;x<3;x++){s+=R(x*120+5*k,y*60+4*k,120-10*k,60-8*k,r()<.14?c[2]||c[1]:c[1],'rx="2"')}return{w:W,h:W,s:s,turn:29}},
  hazard({c,k,v}){return v==='cross'?{w:80,h:80,s:L('M0 0L80 80M80 0L0 80',c[1],10*k)}:{w:60,h:60,s:P('M0 0H30L0 30ZM60 0V30L30 60H0Z',c[1])}},
  barcode({c,r}){let x=0,s='';const W=360;while(x<W-6){const w=2+(r()*4|0)*2.4;s+=R(x,8,w,104,c[1]);x+=w+2+(r()*4|0)*2.4}return{w:W,h:132,s}},
  tapeRule({c,k}){return{w:120,h:70,s:R(0,8,120,54,c[1])+L(range(16).map(i=>`M${i*7.5} 8v${i%16===0?34:i%8===0?26:i%4===0?20:i%2===0?14:9}`).join(''),c[0],1.8*k)+P('M-7 62L0 48L7 62ZM113 62L120 48L127 62Z',c[2]||c[0])}},
  crops({c,k}){return{w:120,h:120,s:L('M20 34V8M34 20H8M86 20H112M100 34V8M20 86V112M34 100H8M86 100H112M100 86V112',c[1],2*k)+`<circle cx="60" cy="60" r="9" fill="none" stroke="${c[2]||c[1]}" stroke-width="${2*k}"/>`+L('M60 44V76M44 60H76',c[2]||c[1],2*k)}},
  stitchX({c,k,v}){return{w:60,h:60,s:v==='sash'?L('M0 14H60M0 26H60',c[1],2.4*k,'stroke-dasharray="7 5"')+L('M14 38L22 50M22 38L14 50M38 38L46 50M46 38L38 50',c[2]||c[1],2.6*k,RND):v==='plus'?L('M15 8V22M8 15H22M45 38V52M38 45H52',c[1],4*k,RND):L('M8 8L22 22M22 8L8 22M38 38L52 52M52 38L38 52',c[1],4*k,RND)}},
  dashes({c,r,k,n,v}){const W=400,p=scatter(W,W,n,r,14);return{w:W,h:W,s:p.map((q,i)=>{const a=v==='rain'?18+(r()-.5)*5:v==='wind'?84+(r()-.5)*24:r()*180,l=(v==='rain'?16+r()*30:v==='sprinkle'?18:26+r()*20),w=(v==='sprinkle'?8:v==='rain'?3:v==='brush'?15:5)*k;return wrap(W,W,q[0],q[1],l,G(`rotate(${f(a)})`,v==='brush'?P(`M${-w/2} ${-l}C${-w*.2} ${-l-7} ${w*.6} ${-l-3} ${w/2} ${-l+4}L${w*.42} ${l}C${w*.1} ${l+5} ${-w*.4} ${l+2} ${-w*.55} ${l-5}Z`,c[1+i%(c.length-1)]):L(`M0 ${-l/2}V${l/2}`,c[1+i%(c.length-1)],w,'stroke-linecap="round"')))}).join('')}},
  arches({c,k,v}){const r=50,b=c.length-1;if(v==='bow')return{w:100,h:100,s:[[0,100],[100,100],[50,50],[0,0],[100,0],[50,150]].sort((a,z)=>a[1]-z[1]).map(p=>range(Math.min(5,b)).map(i=>C(p[0],p[1],r*(1-i*.2),c[1+i])).join('')+C(p[0],p[1],r*Math.max(.1,1-Math.min(5,b)*.2),c[0])).join('')+''};return{w:80,h:110,s:P('M6 110V40A34 34 0 0 1 74 40V110Z',c[1])+P('M20 110V42A20 20 0 0 1 60 42V110Z',c[2]||c[0])+(b>2?C(40,46,9,c[3]):'')}},
  rays({c,k}){const W=160,q=(x,y)=>range(16).map(i=>P(`M${x} ${y}L${f(x+115*Math.sin(i*T/16-.1))} ${f(y+115*Math.cos(i*T/16-.1))}L${f(x+115*Math.sin(i*T/16+.1))} ${f(y+115*Math.cos(i*T/16+.1))}Z`,c[1+i%(c.length-1)])).join('');return{w:W,h:W,s:`<svg width="${W}" height="${W}" overflow="hidden">${q(80,80)}</svg>`+C(80,80,22,c[0])+C(80,80,14,c[2]||c[1])}},
  log({c,r}){const u=12,n=5,S=u*(n*2+1),b=(X,Y,t)=>{let s=R(X+n*u,Y+n*u,u,u,c[1]);for(let i=0;i<n;i++){const o=(n-1-i)*u,l=(2*i+1)*u,A=c[2+i%2],B=c[4+i%2]||c[2];s+=R(X+o,Y+o,l+u,u-.7,A)+R(X+o,Y+o+u,u-.7,l+u*1,A)+R(X+o+l+u,Y+o,u-.7,l+u,B)+R(X+o+u,Y+o+l+u,l+u,u-.7,B)}return G(`rotate(${t} ${X+S/2} ${Y+S/2})`,s)};return{w:S*2,h:S*2,s:b(0,0,0)+b(S,0,90)+b(0,S,270)+b(S,S,180)}},
  maze({c,r,k}){const m=12,u=30,W=m*u;const seen=new Set([0]),st=[0],o=new Set();while(st.length){const a=st.at(-1),x=a%m,y=a/m|0,n=[[1,0],[-1,0],[0,1],[0,-1]].map(d=>[mod(x+d[0],m)+mod(y+d[1],m)*m,d]).filter(z=>!seen.has(z[0]));if(!n.length){st.pop();continue}const[b,d]=n[r()*n.length|0];seen.add(b);o.add(a+','+d);o.add(b+','+[-d[0],-d[1]]);st.push(b)}let s='';for(let a=0;a<m*m;a++){const x=a%m*u,y=(a/m|0)*u;if(!o.has(a+',1,0'))s+=`M${x+u} ${y}v${u}`;if(!o.has(a+',0,1'))s+=`M${x} ${y+u}h${u}`}return{w:W,h:W,s:L(s,c[1],8*k,'stroke-linecap="square"')+(o?L(s.replace(/M(\d+)/g,(z,q)=>'M'+(+q-W)),c[1],8*k,'stroke-linecap="square"')+G(`translate(0 ${-W})`,L(s,c[1],8*k,'stroke-linecap="square"')):'')}},
  corrugate({c,k}){return{w:40,h:40,s:`<linearGradient id="cg"><stop offset="0" stop-color="${c[1]}"/><stop offset=".5" stop-color="${c[2]||c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`+R(0,0,40,40,'url(#cg)')}},
  scaf({c,k}){return{w:160,h:140,s:L('M0 20H160M0 90H160M20 0V140M140 0V140',c[1],7*k)+L('M20 90L140 20M20 20L140 90',c[2]||c[1],4*k)+[[20,20],[140,20],[20,90],[140,90]].map(p=>R(p[0]-7,p[1]-7,14,14,c[3]||c[1])).join('')}},
  escape({c,k}){return{w:180,h:150,s:L('M10 30H170M10 30V-4M170 30V-4M10 6H170',c[1],5*k)+L(range(15).map(i=>`M${20+i*10} 6V30`).join(''),c[1],2*k)+L('M40 30L130 150M54 30L144 150',c[1],4*k)+L(range(9).map(i=>`M${47+i*9.6} ${40+i*12.8}h14`).join(''),c[1],3*k)+L('M10 150V146M170 150V146',c[1],5*k)}},
  manhole({c,k}){const g=(x,y)=>C(x,y,56,c[1])+`<circle cx="${x}" cy="${y}" r="49" fill="none" stroke="${c[0]}" stroke-width="${3*k}"/>`+range(6).map(i=>range(6).map(j=>{const a=x-35+i*14,b=y-35+j*14;return Math.hypot(a-x,b-y)<44?R(a-4,b-4,8,8,c[2]||c[0],'rx="1"'):''}).join('')).join('');return{w:130,h:130,s:g(65,65)}},
  steps({c,k}){const s=[];for(let i=-3;i<5;i++)s.push(L(`M${i*40-40} 0h20v20h20v20h20v20h20v20h20v20h20v20h20`,c[1+mod(i,c.length-1)],9*k));return{w:40*Math.max(1,c.length-1)*(1),h:40,s:s.join('')}},
  moire({c,k}){const W=240;return{w:W,h:W,s:range(12).map(i=>`<circle cx="0" cy="0" r="${i*20+10}" fill="none" stroke="${c[1]}" stroke-width="${6*k}"/><circle cx="${W}" cy="${W}" r="${i*20+10}" fill="none" stroke="${c[2]||c[1]}" stroke-width="${6*k}"/>`).join('')+''}},
  plus({c,k}){const u=30,p=(x,y,q)=>P(`M${x} ${y}h${u}v${u}h${u}v${u}h${-u}v${u}h${-u}v${-u}h${-u}v${-u}h${u}Z`,q);let s='';for(let i=-3;i<7;i++)for(let j=-3;j<7;j++)s+=p((i*2+j)*u,(-i+j*2)*u,c[1+mod(i*1+j*3,Math.min(5,c.length-1))]);return{w:u*5,h:u*5,s}},
  leaves({c,k,v}){const u=60;return{w:u*2,h:u*2,s:range(4).map(i=>{const x=i%2*u,y=(i>>1)*u,a=(i%2+(i>>1))%2;return P(a?`M${x+u} ${y}A${u} ${u} 0 0 1 ${x} ${y+u}A${u} ${u} 0 0 1 ${x+u} ${y}Z`:`M${x} ${y}A${u} ${u} 0 0 1 ${x+u} ${y+u}A${u} ${u} 0 0 1 ${x} ${y}Z`,c[1+(v?i%(c.length-1):0)])+(k>1.2||c[3]?L(a?`M${x+u} ${y}L${x} ${y+u}`:`M${x} ${y}L${x+u} ${y+u}`,c[0],1.6*k):'')}).join('')}},
  snake({c,k}){const w=30,h=34;const g=(x,y,a)=>P(`M${x} ${y-h/2}L${x+w/2} ${y}L${x} ${y+h/2}L${x-w/2} ${y}Z`,a,`stroke="${c[0]}" stroke-width="${2.4*k}"`);let s='';for(let j=-1;j<=12;j++)for(let i=-1;i<=8;i++){const x=i*w+(mod(j,2)?w/2:0),y=j*h/2,q=Math.abs(mod(i*2+mod(j,2),8)-4)+Math.abs(mod(j,12)-6);s+=g(x,y,q>5&&q<8?c[3]||c[2]:q>=8?c[2]:c[1])}return{w:w*4,h:h*6,s}},
  knots({c,k}){const u=90;return{w:u,h:u,s:L('M0 22H90M0 68H90',c[1],17*k)+L('M22 0V90M68 0V90',c[2]||c[1],17*k)+R(-1,22-8.5*k,32,17*k,c[1])+R(59,68-8.5*k,32,17*k,c[1])+L(`M0 ${22-10.5*k}H33M0 ${22+10.5*k}H33M57 ${68-10.5*k}H90M57 ${68+10.5*k}H90M0 ${22}h0`,c[0],3)+L(`M${68-10.5*k} 0V57M${68+10.5*k} 0V57M${22-10.5*k} 33V90M${22+10.5*k} 33V90`,c[0],3)}},
  notes({c,r,k}){const W=480,H=130;let s=L(range(5).map(i=>`M0 ${35+i*15}H${W}`).join(''),c[1],1.6*k);for(let x=24;x<W-20;x+=34+(r()*3|0)*10){const y=35+(r()*9|0)*7.5,up=y>60;s+=`<ellipse cx="${x}" cy="${y}" rx="9" ry="6.4" transform="rotate(-20 ${x} ${y})" fill="${r()<.2?c[2]||c[1]:c[1]}"/>`+L(`M${x+(up?8:-8)} ${y}v${up?-38:38}`,c[1],2.4)}return{w:W,h:H,s}},
  bands({c,k}){return{w:120,h:270,s:R(0,10,120,34,c[1])+range(5).map(i=>P(`M${i*24+12} 14l10 13l-10 13l-10 -13Z`,c[0])).join('')+L('M0 58l15 14l15 -14l15 14l15 -14l15 14l15 -14l15 14l15 -14',c[2]||c[1],7*k)+R(0,86,120,8,c[3]||c[1])+range(3).map(i=>P(star(4,19,9,0,20+i*40,120),c[2]||c[1])).join('')+R(0,146,120,8,c[3]||c[1])+range(6).map(i=>P(`M${i*20} 200V170h10v15h10v15Z`,c[1])).join('')+R(0,212,120,6,c[2]||c[1])+range(6).map(i=>C(i*20+10,238,6,c[3]||c[1])).join('')+R(0,256,120,6,c[2]||c[1])}},
  kilim({c}){const u=10,m=['4444444444444444','1111111111111111','1111111221111111','1111112222111111','1111122332211111','1111223333221111','1112233003322111','1122330000332211','1122330000332211','1112233003322111','1111223333221111','1111122332211111','1111112222111111','1111111221111111','1111111111111111','4444444444444444','0033003300330033','0033003300330033','3300330033003300','3300330033003300'];let s='';m.forEach((r,y)=>[...r].forEach((q,x)=>{if(q!=='0')s+=R(x*u,y*u,u+.3,u+.3,c[q]||c[1])}));return{w:160,h:200,s}},
  ikat({c,r}){let s='';const W=240,H=260;for(let i=0;i<48;i++){const x=i*5,t=Math.abs(((i%24)-12)/12),j=(r()-.5)*14;for(const[q,a]of[[1,104],[.72,76],[.46,48],[.2,20]].entries()){const h=a[1]*(1-t)+0;if(h>4)for(const cy of(i<24?[65,195]:[0,130,260]))s+=R(x,cy-h/2+j+(r()-.5)*4,4.6,h,c[1+q%(c.length-1)])}}return{w:W,h:H,s}},
  damask({c,k}){const g=(x,y)=>G(`translate(${x} ${y})`,P('M0 -92C-10 -70 -34 -66 -30 -44C-28 -30 -10 -32 -8 -44C-14 -10 -56 -30 -58 4C-58 30 -26 34 -18 12C-20 40 -34 44 -22 66C-14 60 -4 66 0 84C4 66 14 60 22 66C34 44 20 40 18 12C26 34 58 30 58 4C56 -30 14 -10 8 -44C10 -32 28 -30 30 -44C34 -66 10 -70 0 -92Z',c[1])+petals(8,24,8,c[2]||c[0])+C(0,0,7,c[1])+P('M0 -78C-6 -68 -6 -60 0 -52C6 -60 6 -68 0 -78ZM0 74C-6 62 -6 52 0 42C6 52 6 62 0 74Z',c[2]||c[0]));return{w:150,h:220,s:g(75,110)+[[0,0],[150,0],[0,220],[150,220]].map(p=>g(...p)).join('')}},
  bandana({c,k}){const W=300,q=(x,y)=>petals(8,44,17,c[1]).replace(/<path/g,`<path`);let s=G('translate(150 150)',C(0,0,70,c[1])+C(0,0,64,c[0])+petals(12,58,11,c[1])+C(0,0,20,c[0])+petals(6,18,7,c[1])+range(24).map(i=>C(78*Math.sin(i*T/24),78*Math.cos(i*T/24),3,c[1])).join(''));for(const[x,y,a]of[[60,60,-45],[240,60,45],[240,240,135],[60,240,225]])s+=at(x,y,a,.82,MOTIFS.paisley(c[1],c[0],c[0]));for(const[x,y]of[[150,20],[150,280],[20,150],[280,150]])s+=at(x,y,0,.34,petals(4,48,24,c[1],45)+C(0,0,10,c[0]));for(const[x,y]of[[0,0],[W,0],[0,W],[W,W]])s+=at(x,y,0,.5,petals(8,48,15,c[1])+C(0,0,13,c[0]));return{w:W,h:W,s:s+range(12).flatMap(i=>[C(i*25+12,104*0+118,0,c[1])]).join('')}},
  delft({c,k,r,m}){const u=140,W=u*2;let s='';for(const[i,p]of[[0,0],[1,0],[0,1],[1,1]].entries()){const X=p[0]*u,Y=p[1]*u,cr=`M8 8h22c-4 8 -14 8 -14 18c-6 2 -8 -8 -8 -18Z`;s+=G(`translate(${X} ${Y})`,L(`M1 1H${u-1}V${u-1}H1Z`,c[2]||c[1],1.2)+[0,90,180,270].map(a=>`<g transform="rotate(${a} 70 70)">${P(cr,c[1])}${L('M34 12C40 20 46 12 52 12',c[1],2)}</g>`).join('')+at(70,70,0,.72,mo(m[i%m.length],[c[0],c[1],c[2]||c[1],c[1]])))}return{w:W,h:W,s}},
  encaustic({c,v}){const u=120,q=(a)=>`<g transform="rotate(${a} 60 60)">`+({a:P('M0 0H60A60 60 0 0 1 0 60Z',c[1])+P('M0 0H36A36 36 0 0 1 0 36Z',c[2]||c[0])+P('M60 60L60 22L72 48Z',c[3]||c[1]),b:P('M0 0H44L0 44Z',c[1])+P('M60 60C40 52 34 34 36 20C52 24 62 40 60 60Z',c[2]||c[1])+C(30,30,5,c[3]||c[0]),c:P('M60 0L78 42L60 60L42 42Z',c[1])+P('M0 0H30A30 30 0 0 1 0 30Z',c[2]||c[1])+L('M0 46A46 46 0 0 0 46 0',c[3]||c[1],4),d:P('M60 60V8C74 20 78 40 60 60Z',c[1])+P('M60 60V8C46 20 42 40 60 60Z',c[2]||c[1])+P('M0 0L26 8L8 26Z',c[3]||c[1])}[v])+'</g>';return{w:u,h:u,s:[0,90,180,270].map(q).join('')+(v==='a'?'':C(60,60,8,c[3]||c[0]))}},
  crystals({c,k,r,n}){const W=600,p=scatter(W,W,n,r,14);return{w:W,h:W,s:p.map((q,i)=>{const a=r()*360;return wrap(W,W,q[0],q[1],80*k,G(`rotate(${f(a)})`,range(3).map(j=>{const w=(9+r()*9)*k,h=(30+r()*34)*k,e=(j-1)*34+(r()-.5)*16,t=c[1+(r()*(c.length-1)|0)];return G(`rotate(${f(e)})`,P(`M${-w/2} 0V${-h}L0 ${-h-w}L0 0Z`,tint(t,.28))+P(`M0 0V${-h-w}L${w/2} ${-h}V0Z`,tint(t,-.2)))}).join('')))}).join('')}},
  raked({c,k}){const W=400,p=[[130,130,1],[300,290,.7]];let s='';for(let y=0;y<W;y+=12)s+=L(`M0 ${y+6}H${W}`,c[1],3.4*k);for(const[x,y,z]of p){s+=range(6).map(i=>`<circle cx="${x}" cy="${y}" r="${(92-i*12)*z}" fill="${i?'none':c[0]}" stroke="${c[1]}" stroke-width="${3.4*k}"/>`).join('')+C(x,y,20*z,c[2]||c[1])}return{w:W,h:W,s}},
  scribble({c,r,k,n}){const W=400,p=scatter(W,W,n,r,12);return{w:W,h:W,s:p.map((q,i)=>{let d='M-34 0';for(let j=0;j<9;j++)d+=`Q${f(-34+j*8+(r()-.5)*8)} ${j%2?26:-26} ${f(-28+j*7.4)} ${f((r()-.5)*10)}`;return wrap(W,W,q[0],q[1],46,G(`rotate(${f(r()*180)})`,L(d,c[1+i%(c.length-1)],3.2*k,RND)))}).join('')}},
  hatch({c,k,r}){const u=60;let s='';for(let y=0;y<6;y++)for(let x=0;x<6;x++){const a=(r()*4|0)*45;s+=G(`translate(${x*u} ${y*u}) rotate(${a} 30 30)`,L(range(5).map(i=>`M${10+i*10} 9V51`).join(''),c[1+(r()*(c.length-1)|0)],2.6*k,RND))}return{w:u*6,h:u*6,s}},
  awning({c,k}){const b=c.length-1;return{w:80,h:150,s:R(0,0,40,112,c[1])+P('M0 112H40A20 20 0 0 1 0 112Z',c[1])+P('M40 112H80A20 20 0 0 1 40 112Z',c[2]||c[0])+R(40,0,40,112,c[2]||c[0])+R(0,100,80,3,c[0],'opacity=".5"')}},
  crate({c,k}){return{w:80,h:80,s:`<path fill-rule="evenodd" d="M0 0H80V80H0ZM12 12V68H68V12Z" fill="${c[1]}"/>`+L('M12 12L68 68M68 12L12 68',c[1],8*k)+R(30,30,20,20,c[1])+C(40,40,5,c[0])}},
  sprocket({c,k}){return{w:200,h:120,s:R(0,10,200,100,c[1])+range(10).map(i=>R(i*20+5,16,10,9,c[0],'rx="2"')+R(i*20+5,95,10,9,c[0],'rx="2"')).join('')+R(10,33,80,54,c[2]||c[0],'rx="3"')+R(110,33,80,54,c[3]||c[2]||c[0],'rx="3"')}},
  pages({c,k}){return{w:200,h:140,s:L(range(6).map(i=>`M0 ${i*20+30}H200`).join(''),c[1],1.6*k)+L('M34 0V140',c[2]||c[1],2*k)+R(0,0,0,0,c[0])}},
  feathers({c,k}){const g=(x,y)=>G(`translate(${x} ${y})`,P('M0 -44C-28 -20 -26 30 0 50C26 30 28 -20 0 -44Z',c[1],`stroke="${c[0]}" stroke-width="3"`)+P('M0 -8C-15 2 -15 28 0 40C15 28 15 2 0 -8Z',c[2]||c[0])+C(0,20,8.4,c[3]||c[1])+C(0,20,3.6,c[0]));let s='';for(let j=-2;j<4;j++)for(let i=-1;i<3;i++)s+=g(i*52+(mod(j,2)?26:0),j*40);return{w:52,h:80,s}},
  hearts8({c,k}){return{w:120,h:120,s:P(TRI.a.replace(/1/g,'1'),'none')+range(4).map(i=>at(60,60,i*90,.5,`<g transform="translate(0 -52)">${MOTIFS.heart(c[1+i%(c.length-1)])}</g>`)).join('')+[[0,0],[120,0],[0,120],[120,120]].map(p=>at(p[0],p[1],0,.26,MOTIFS.star4(c.at(-1)))).join('')}},
  wordrows(o){const w=wordOf(o),k=.5*o.k,W=(w.w*k+34)*2,H=w.h*k+26,s=(x,y,c)=>at(x,y,0,k,w.s(c));return{w:W,h:H*2,s:[[.25,.5,1],[.75,.5,2],[0,1.5,2],[.5,1.5,1],[1,1.5,2]].map(p=>s(p[0]*W,p[1]*H,o.c[p[2]]||o.c[1])).join('')}},
  wordbig(o){const w=wordOf(o),k=1.4*o.k,W=w.w*k+30,H=w.h*k+20;return{w:W,h:H*2,s:at(W/2,H/2,0,k,w.s(o.c[1]))+[0,W].map(x=>at(x,H*1.5,0,k,w.s(o.c[2]||o.c[1]))).join('')}},
  wordtape(o){const w=wordOf(o),k=.42*o.k,W=w.w*k+60,H=86;return{w:W,h:H,s:R(0,14,W,58,o.c[1])+at(W/2,43,0,k,w.s(o.c[2]||o.c[0]))+P(`M0 43l10 -10l10 10l-10 10ZM${W} 43l-10 -10l-10 10l10 10Z`,o.c[3]||o.c[2]||o.c[0]),turn:o.dir||0}},
  wordseal(o){const w=wordOf(o),k=Math.min(.62,74/w.w)*o.k,g=(x,y)=>G(`translate(${x} ${y})`,`<circle r="58" fill="none" stroke="${o.c[1]}" stroke-width="3.4"/><circle r="50" fill="none" stroke="${o.c[1]}" stroke-width="1.4"/>`+range(28).map(i=>C(54*Math.sin(i*T/28),54*Math.cos(i*T/28),1.4,o.c[1])).join('')+at(0,0,0,k,w.s(o.c[2]||o.c[1])));return{w:150,h:260,s:g(75,65)+g(0,195)+g(150,195)}},
  wordmono(o){const w=wordOf(o),k=Math.min(.52,70/w.w)*o.k,W=130,q=(x,y)=>at(x,y,0,k,w.s(o.c[1])),z=(x,y,m)=>at(x,y,0,.24,mo(m,[o.c[0],o.c[2]||o.c[1],o.c[1]]));return{w:W,h:W,s:q(65,65)+[[0,0],[W,0],[0,W],[W,W]].map(p=>q(...p)).join('')+[[65,0],[65,W]].map(p=>z(p[0],p[1],o.m[0])).join('')+[[0,65],[W,65]].map(p=>z(p[0],p[1],o.m[1]||o.m[0])).join('')}},
  wordcheck(o){const w=wordOf(o),u=130,k=Math.min(.86,96/w.w)*o.k,q=(x,y,b,a)=>R(x,y,u,u,b)+at(x+u/2,y+u/2,0,k,w.s(a));return{w:u*2,h:u*2,s:q(0,0,o.c[1],o.c[0])+q(u,u,o.c[1],o.c[0])+at(u*1.5,u/2,0,k,w.s(o.c[2]||o.c[1]))+at(u/2,u*1.5,0,k,w.s(o.c[2]||o.c[1]))}},
  wordlattice(o){const w=wordOf(o),W=170,H=210,k=Math.min(.7,92/w.w)*o.k,cv=`M0 ${H/2}L${W/2} 0L${W} ${H/2}L${W/2} ${H}Z`;return{w:W,h:H,s:L(cv,o.c[2]||o.c[1],3)+L(cv,o.c[2]||o.c[1],1,'stroke-dasharray="1 7"')+at(W/2,H/2,0,k,w.s(o.c[1]))+[[0,0],[W,0],[0,H],[W,H]].map(p=>at(p[0],p[1],0,k,w.s(o.c[1]))).join('')+[[0,H/2],[W,H/2],[W/2,0],[W/2,H]].map(p=>at(p[0],p[1],0,.2,petals(4,48,24,o.c[2]||o.c[1]))).join('')}},
  wordscatter(o){const w=wordOf(o),W=520,p=scatter(W,W,o.n,o.r,24),k=o.k*Math.sqrt(W*W/o.n)/Math.max(110,w.w)*.92;return{w:W,h:W,s:p.map((q,i)=>wrap(W,W,q[0],q[1],w.w*k*.7,at(0,0,(o.r()-.5)*90,k,w.s(o.c[1+i%(o.c.length-1)])))).join('')}},
  wordstripe(o){const w=wordOf(o),k=.34*o.k,W=w.w*k+24,h=w.h*k+14;return{w:W,h:h*2,s:R(0,0,W,h,o.c[1])+at(W/2,h/2,0,k,w.s(o.c[0]))+[0,W].map(x=>at(x,h*1.5,0,k,w.s(o.c[2]||o.c[1]))).join('')}},
  wordquote(o){const w=wordOf(o),k=.8*o.k,W=w.w*k+130,H=w.h*k+70,q=(x,y,a)=>at(x,y,a,1,P('M-15 -14H-3V-2L-10 14H-15ZM5 -14H17V-2L10 14H5Z',o.c[2]||o.c[1]));return{w:W,h:H*2,s:[[W/2,H/2],[0,H*1.5],[W,H*1.5]].map(p=>at(p[0],p[1],0,k,w.s(o.c[1]))+q(p[0]-w.w*k/2-26,p[1]-w.h*k/2+8,180)+q(p[0]+w.w*k/2+26,p[1]-w.h*k/2+8,0)).join('')}}};
const MAKE={toss,rows,lattice,weave,stripes,pixel,field,cell,quilt,...D};

// ---------- colours. Kept tight on purpose: a ground, one or two inks, one accent.
export const INKS={cream:'#f1ebdc',paper:'#f8f6f0',navy:'#151c33',ink:'#0d0d0d',red:'#c8372d',forest:'#1f4b36',brass:'#b8974f',blue:'#2962ff',sky:'#a9cdf2',pink:'#ff8fb1',hot:'#ff2e63',cyan:'#00c2e0',stone:'#d9d4c8',slate:'#6d7a86',ash:'#a7a39a',clay:'#c1633c',plum:'#5b2a4e',lilac:'#b9a6e8',mint:'#a8dcc2',moss:'#6d8f4e',orange:'#f0742b',white:'#ffffff',brown:'#6b4226',tan:'#cfa87a',butter:'#f6e3a1',delft:'#2a4d9b',ice:'#dfeaf3',teal:'#0f6b6b',wine:'#7a1f2e',coal:'#23262b'};
const Z=s=>s.split(' ').map(n=>INKS[n]||n);
export const PALS=[['Cream and navy','cream navy red brass forest'],['Night','navy cream red brass sky'],['Forest','forest cream brass red butter'],['Paper and blue','paper blue ink hot sky'],['Tile','white delft sky navy ice'],['Bodega','cream red forest navy butter'],['Black and white','paper ink ash slate stone'],['After dark','ink paper blue hot cyan'],['Garden','ice hot moss navy pink'],['Plaster','stone ash slate paper coal'],['Clay','tan brown cream clay wine'],['Candy','pink hot cream blue mint'],['Lilac','lilac plum cream hot navy'],['Harbor','teal cream orange navy sky'],['Rust','wine cream tan orange navy'],['Mint','mint forest paper red navy']].map(([n,p])=>[n,Z(p)]);

// ---------- the list. name | maker | colours | settings
const LIST={
'Cloth and shirting':`
Navy gingham|weave|paper navy|warp=0x8 1x8,tie=plain
Red gingham, large|weave|cream red|warp=0x16 1x16,tie=plain,u=3
Buffalo check|weave|red ink|warp=0x24 1x24,tie=twill,u=3
Houndstooth|weave|cream ink|warp=1x4 0x4,tie=twill,u=8
Giant houndstooth|weave|paper blue|warp=1x4 0x4,tie=twill,u=22
Red houndstooth|weave|navy red|warp=1x4 0x4,tie=twill,u=10
Glen plaid|weave|stone coal red|warp=1x4 0x4 1x4 0x4 1x4 0x4 1x2 0x2 1x2 0x2 1x2 0x2 1x2 0x2 1x2 0x2 1x2 0x2 2x2 0x2,u=4
Shepherd check|weave|cream forest|warp=1x6 0x6,u=5
Blackwatch|weave|navy forest ink|warp=2x4 0x8 2x4 0x8 2x20 1x20 2x4 1x20 2x20,u=3
Red tartan|weave|red forest navy cream|warp=0x28 1x10 0x3 1x4 0x3 1x10 2x12 3x2 2x12,u=3
Cream tartan|weave|cream red navy forest|warp=0x26 1x6 0x4 1x6 0x26 2x10 3x4 2x10,u=3
Pink madras|weave|pink orange butter blue hot|warp=0x14 1x10 2x6 3x4 2x8 4x12 0x10 3x6 1x4,tie=plain,u=4
Sea madras|weave|sky teal cream navy mint|warp=0x16 1x8 2x4 3x6 2x10 4x12 0x6 1x4,tie=plain,u=4
Windowpane|weave|navy cream|warp=0x38 1x2,tie=twill,u=4
Tattersall|weave|paper red forest|warp=0x14 1x2 0x14 2x2,tie=plain,u=4
Herringbone|weave|stone coal|warp=1x16,weft=0x16,tie=herring,q=8,u=6
Wide herringbone|weave|tan brown|warp=1x32,weft=0x32,tie=herring,q=16,u=6
Bird's eye|weave|navy sky|warp=0x4,weft=1x4,tie=bird,u=9
Basket cloth|weave|cream navy|warp=1x4,weft=0x4,tie=basket,u=11
Oxford|weave|white blue|warp=1x2,weft=0x2,tie=plain,u=6
Pinstripe|stripes|navy cream|warp=0x34 1x1.6
Chalk stripe|stripes|coal stone|warp=0x44 1x3,edge=stitch
Banker stripe|stripes|paper blue|warp=0x12 1x4
Bengal stripe|stripes|white navy|warp=0x14 1x14
Rugby stripe|stripes|navy cream red|warp=0x70 1x16 2x54 1x16,dir=90
Club stripe|stripes|forest brass navy|warp=0x44 1x5 0x8 2x24 0x8 1x5,dir=45
Regimental|stripes|wine cream navy|warp=0x40 1x6 2x20 1x6,dir=-45
Deck chair|stripes|cream blue red|warp=0x18 1x30 0x18 2x6
Seersucker|stripes|white sky|warp=0x7 1x7
Breton|stripes|paper navy|warp=0x26 1x13,dir=90
Ticking|stripes|cream navy|warp=0x26 1x3 0x4 1x3 0x4 1x8 0x4 1x3 0x4 1x3
Sixties stripe|stripes|orange cream brown pink|warp=0x24 1x12 2x24 1x12 3x24 1x12
Beaded stripe|stripes|ink paper hot|warp=0x26 1x7 0x26 2x7,edge=dot
Candy stripe|stripes|white hot|warp=0x20 1x20,dir=45
Argyle|argyle|forest cream red brass|
Pink argyle|argyle|pink cream plum paper|
Harlequin|harlequin|cream navy red|
Diamond quilt|lattice|navy navy brass|m=none,line=2,a=70,b=100,bead=1`,
'Tiles and floors':`
Subway tile|brick|slate white paper ice|
Cobalt subway tile|brick|paper blue delft #3d72ff|
Stacked tile|brick|cream forest moss|v=stack
Red brick|brick|stone red #b52f26 #d2473c|k=1.4
Flemish bond|flemish|cream clay wine|
Herringbone floor|parquet|brown tan #c39a69 #dbb88c|
Basketweave floor|basket|coal white stone|
Hexagon floor|hex|ash white|
Hex floor, black flowers|hexflower|ash white ink ink|
Hex floor, blue flowers|hexflower|slate paper blue red|
Mixed hexagons|hex|cream navy red forest brass|v=mix
Penny tile|penny|slate white ink|
Pink penny tile|penny|cream pink hot|
Octagon and dot|octo|ash white ink|
Green octagon|octo|cream forest brass|
Tumbling blocks|cubes|cream paper navy sky|
Marble blocks|cubes|ink stone coal ash|
Fish scale tile|scales|cream teal mint sky|
Ringed scales|scales|cream navy red|v=rings
Fan tile|scales|cream brass forest|v=fan
Delft garden|delft|white delft sky|m=tulip+rose+bird+boat
Delft city|delft|white delft sky|m=building+bridge+tower+taxi
Delft kitchen|delft|white delft sky|m=cup+fish+pear+pretzel
Red kitchen tile|delft|cream red red|m=cherry+lemon+strawberry+apple
Cement tile, petals|encaustic|cream navy red brass|v=a
Cement tile, compass|encaustic|stone ink slate red|v=b
Cement tile, star|encaustic|paper teal orange navy|v=c
Cement tile, flower|encaustic|ice blue navy hot|v=d
Eight point star|islamic|cream teal brass navy|
Six point star|hexstar|navy cream brass|
Checkerboard floor|checker|paper ink|
Diamond floor|checker|cream forest|v=diamond
Broken marble|cell|coal white paper stone ice|n=46,gap=.94
Terrazzo|cell|paper red navy forest brass pink|n=80,gap=.62,jit=.6
Dark terrazzo|cell|ink cream hot blue cyan orange|n=80,gap=.6,jit=.6
River stones|cell|slate stone ash cream ice|n=60,gap=.92,round=1
Leaded glass|cell|ink blue hot butter mint orange sky|n=44,gap=.95`,
'Quilts':`
Ohio star|quilt|cream navy red|map=0h01 0/v01 2 v01/0h01 0,stitch=1
Pinwheel|quilt|cream red navy|map=a01 b01/d01 c01,stitch=1
Two colour pinwheel|quilt|paper blue hot|map=a01 b02/d02 c01
Broken dishes|quilt|cream forest red|map=a01 b02 a01 b02/d02 c01 d02 c01/b02 a01 b02 a01/c01 d02 c01 d02,stitch=1
Flying geese|quilt|navy cream red|map=b01 a01/b02 a02
Friendship star|quilt|butter navy red|map=0 a01 0/b01 1 d01/0 c01 0,stitch=1
Churn dash|quilt|cream plum lilac|map=c01 2 d01/2 0 2/b01 2 a01,stitch=1
Sawtooth star|quilt|navy cream brass red|map=0 c01 d01 0/c01 2 2 d01/b01 2 2 a01/0 b01 a01 0,stitch=1
Shoo fly|quilt|mint forest paper|map=c01 0 d01/0 1 0/b01 0 a01/2 2 2
Jacob's ladder|quilt|cream navy red|map=0 1 a02 0 1 a02/1 0 a02 1 0 a02/a02 a02 0 1 0 1/a02 a02 1 0 1 0
Bow tie|quilt|sky cream red|map=1 a02 1 a02/c02 1 c02 1
Hourglass|quilt|paper ink red|map=h01 v01/v02 h02
Log cabin|log|cream red cream stone navy delft|
Rust log cabin|log|cream orange butter cream wine brown|
Sampler|blocks|cream navy red forest brass|v=tqx,n=36
Bargello flame|bargello|navy red orange butter cream sky|
Blue bargello|bargello|paper sky blue delft navy|
Sunrise quilt|rays|navy butter orange red|`,
'Woven and stitched':`
Kilim|kilim|cream red navy butter brass|
Night kilim|kilim|navy cream red sky blue|
Ikat|ikat|cream navy red butter|
Pink ikat|ikat|ice hot plum paper|
Border rug|bands|cream red navy brass|
Forest rug|bands|forest cream brass red|
Snow knit|pixel|navy cream red|map=.....1...../..1..1..1../...1.1.1.../.1..111..1./..1.111.1../11111.11111/..1.111.1../.1..111..1./...1.1.1.../..1..1..1../.....1...../...........,form=knit
Heart knit|pixel|cream red|map=.11.11../1111111./1111111./.11111../..111.../...1..../......../........,form=knit
Fair isle|pixel|cream navy red forest|map=1...1.../.1.1.1.1/..1...1./......../22222222/2.2.2.2./22222222/......../..3...3./.333.333/..3...3./........,form=knit
Reindeer check|pixel|red cream|map=1.1...../.1....1./111..111/.1111.1./.1111..../.1..1..../.1..1..../........,form=knit
Cross stitch rose|pixel|paper hot moss|map=...11..../..1111.../.111111../.111111../..1111.2./...11.22./.22.2.2../..222..../...2...../.........,form=cross
Cross stitch border|pixel|cream navy red|map=1..11..1/.1.22.1./..2222../1.2..2.1/1.2..2.1/..2222../.1.22.1./1..11..1,form=cross
Bead diamonds|pixel|ink blue hot paper|map=...33.../..3223../.321123./32111123/.321123./..3223../...33.../1..00..1,form=bead
Pixel city|pixel|sky navy delft butter|map=......2...../..1...2...../..1..222.1../.111.232.1../.131.222.111./11111232.1312/13111222.1111/11131232113112/,form=square
Sashiko crosses|stitchX|navy cream|
Sashiko plus|stitchX|delft paper|v=plus
Running stitch|stitchX|cream red navy|v=sash
Trellis weave|knots|cream navy red|
Cane|knots|forest tan brass|k=.6`,
'House monograms':`
Monogram, blossom|wordmono|cream navy brass|m=petal4+star4
Monogram, night|wordmono|navy brass cream|m=star4+petal4
Monogram, tonal|wordmono|forest #2f6549 #2f6549|m=diamond+petal4
Monogram, crown|wordmono|wine tan cream|m=crown+star4
Monogram, blue|wordmono|blue paper sky|m=daisy+star4
Diamond monogram|wordlattice|cream red navy|
Black diamond monogram|wordlattice|ink stone brass|
Seal monogram|wordseal|paper forest red|
Club seal|wordseal|navy cream brass|
Checker monogram|wordcheck|cream navy red|
Hot checker monogram|wordcheck|paper hot ink|
Word rows|wordrows|cream navy red|
Word rows, dark|wordrows|ink paper blue|
Big word|wordbig|cream red red|
Big word, two colour|wordbig|blue paper ink|
Word tape|wordtape|cream ink paper red|
Diagonal word tape|wordtape|paper red cream navy|dir=-20
Word stripe|wordstripe|cream navy red|
Word confetti|wordscatter|paper blue hot ink|n=16
In quotes|wordquote|white ink|
In quotes, orange|wordquote|orange ink paper|`,
'Studio and workshop':`
Hazard|hazard|paper ink|
Red hazard|hazard|cream red|
Crossed bars|hazard|ink paper|v=cross
Barcode|barcode|paper ink|
Tape measure|tapeRule|ink butter red|
Crop marks|crops|paper ink blue|
Cutting mat|grid|forest mint cream|v=mat
Blueprint|grid|delft sky white|v=graph
Graph paper|grid|paper sky blue|v=graph
Isometric paper|grid|paper hot|v=iso
Dashed plan|grid|cream navy red|v=dash
Ledger|pages|paper sky red|
Sheet music|notes|cream ink red|
Film strip|sprocket|paper ink stone ash|
Halftone|dots|paper blue|v=tone
Pink halftone|dots|cream hot|v=tone
Punch card|pixel|tan coal|map=1.1..1.1/..1.1.../1...1.1./.1.1...1/1.1.1..1/...1.11.,form=square
Corrugated|corrugate|tan #c49a6c #e0bf94|
Scissors and pencils|toss|paper ink red butter|m=scissors+pencil,n=18
Tickets|toss|cream red navy|m=ticket,n=16,mix=1
Tangled line|truchet|paper ink|v=thin,n=100
Hatch marks|hatch|cream navy red|`,
'New York':`
Chain link|chainlink|sky slate ash|
Night chain link|chainlink|ink ash stone|
Diamond plate|plate|slate ash stone|
Vault lights|vault|coal ice lilac mint plum|
Lit windows|windows|navy butter orange sky #232c4a|
Pink windows|windows|plum pink butter cream #6d3a5e|
Skyline rows|skyline|sky delft navy butter|
Night skyline|skyline|ink #2a3352 navy butter|
Water towers|rows|cream brown red|m=tower,lay=drop
Taxi rows|rows|paper ink red coal|m=taxi,lay=brick,b=84
Hydrants|rows|sky red cream|m=hydrant,lay=drop,a=90,b=130
Coffee cups|toss|cream blue paper navy|m=cup,n=20,up=1
Pigeons|toss|stone slate lilac hot|m=pigeon,n=18,up=1
Bagels|toss|sky tan brown|m=bagel,n=20
Slices|toss|red butter red tan|m=slice,n=18
Pretzels|toss|forest tan|m=pretzel,n=18
Hot dogs|toss|paper tan red butter|m=hotdog,n=18
Deli counter|toss|cream red tan forest|m=bagel+pretzel+cup+hotdog,n=22,mix=1
Bridges|rows|paper navy|m=bridge,lay=brick,b=90
Towers|rows|cream navy butter|m=building,lay=drop,a=70,b=140
Fire escape|escape|red ink|
Scaffolding|scaf|sky slate tan coal|
Manhole covers|manhole|slate coal ash|
Subway lines|mta|paper red blue forest orange plum|
City blocks|streets|stone paper mint|
Awning|awning|sky forest cream|
Red awning|awning|cream red paper|
Milk crates|crate|paper red|
Greek key cup|greek|white blue brown|
Roll of tickets|rows|red cream red|m=ticket,b=70
Keys|toss|navy brass|m=key,n=20
Lost umbrellas|toss|slate ink red navy|m=umbrella,n=16,mix=1`,
'Relics and stone':`
Crystal field|crystals|stone slate ice ash|n=26,k=1.7
Blue crystal|crystals|paper blue sky delft|n=26,k=1.7
Rose quartz|crystals|cream pink hot lilac|n=24,k=1.7
Faceted stone|cell|slate stone ash ice|n=50,kind=facet,gap=1
Faceted amethyst|cell|plum lilac plum #8d6cc9|n=60,kind=facet,gap=1
Faceted emerald|cell|forest teal moss #1f8a70|n=60,kind=facet,gap=1
Geode slices|cell|cream slate ice stone|n=22,kind=rings,gap=.94
Agate|cell|paper clay butter wine|n=16,kind=rings,gap=.94
Cracked plaster|cell|coal stone cream|n=36,gap=.975
Dry riverbed|cell|brown tan #c49a6c|n=60,gap=.95
Worn plaster|field|stone ash slate|field=spot,g=6,g2=17,levels=.34+.52
Pitted stone|field|ash slate coal|field=spot,g=14,g2=23,levels=.42+.66
White marble|field|paper stone ash slate|field=marble,f=2,levels=.45+.72+.9
Black marble|field|ink coal slate stone|field=marble,f=2,levels=.45+.74+.92
Green marble|field|forest teal moss cream|field=marble,f=2,levels=.4+.7+.93
Strata|field|cream stone tan clay brown|field=ripple,f=3,g=3,levels=-.6+-.1+.4+.8
Raked sand|raked|cream ash slate|
Contour map|field|cream slate|field=topo,g=4,levels=-.7+-.55+-.4+-.25+-.1+.05+.2+.35+.5+.65+.8,line=2
Night contour map|field|navy sky|field=topo,g=4,levels=-.7+-.55+-.4+-.25+-.1+.05+.2+.35+.5+.65+.8,line=2
Fossils|toss|stone ash slate|m=shell+fern+fish,n=20
Dug up cameras|toss|stone ash slate paper|m=camera+cassette+record+dice,n=20`,
'Garden and weather':`
Ginkgo|rows|cream brass cream|m=ginkgo,lay=drop
Night ginkgo|toss|navy brass navy|m=ginkgo,n=20
Fern|rows|cream forest|m=fern,lay=drop,a=90
Fern shade|toss|forest moss mint|m=fern,n=26,mix=1
Tulips|rows|paper red forest|m=tulip,lay=drop,a=90,b=130
Tulip field|toss|sky hot forest butter|m=tulip,n=24,up=1,mix=0
Daisies|toss|moss white butter|m=daisy,n=22
Blue daisies|rows|blue white butter|m=daisy,lay=brick
Poppies|toss|cream red forest ink|m=poppy,n=16,fill=dot
Roses|toss|pink wine forest pink|m=rose,n=18,fill=leaf
Sunflowers|rows|sky butter brown brown|m=sunflower,lay=brick,a=130
Rosebuds|rows|paper hot forest|m=bud,lay=drop,a=80,b=110
Sprigs|rows|ice navy red|m=sprig,lay=drop,a=80,b=120
Ditsy floral|toss|navy pink cream butter|m=daisy+petal4+leaf,n=70,mix=1
Leaf fall|toss|butter clay wine brown|m=leaf+acorn,n=24,mix=1
Laurel lattice|lattice|cream forest red|m=leafy+rose,ogee=1
Damask|damask|cream brass cream|
Night damask|damask|navy #26315a navy|
Pink damask|damask|pink hot pink|
Paisley|toss|cream red navy brass|m=paisley,n=16,fill=petal4
Navy paisley|toss|navy cream navy sky|m=paisley,n=16,fill=dot
Paisley lattice|lattice|forest cream forest brass|m=paisley,ogee=1
Red bandana|bandana|red cream|
Navy bandana|bandana|navy paper|
Pink bandana|bandana|hot paper|
Rain|dashes|paper blue|v=rain,n=70
Night rain|dashes|navy sky slate|v=rain,n=80
Wind|dashes|ice slate red|v=wind,n=50
Snow|toss|sky white|m=flake,n=24
Clouds|rows|sky white|m=cloud,lay=brick,b=96
Storm|toss|slate white butter|m=cloud+bolt,n=20,up=1,mix=1
Moons|toss|navy butter|m=moon+star4,n=24
Stars|toss|ink paper butter|m=star4,n=40,vary=.7
Suns|rows|orange butter red|m=sun,lay=brick
Waves|seigaiha|paper navy|
Coral waves|seigaiha|cream red orange|
Big waves|waves|ice blue delft navy|
Rainbows|arches|sky red orange butter forest blue|v=bow
Monarchs|toss|paper orange butter ink|m=butterfly,n=18
Moths|toss|coal tan brown|m=moth,n=18
Bees|toss|butter ink white brown|m=bee,n=24
Birds|toss|mint navy red|m=bird,n=18,up=1,mix=1
Goldfish|toss|teal orange cream|m=fish,n=20,mix=1
Shells|rows|pink cream hot|m=shell,lay=brick
Mushrooms|toss|forest red cream cream|m=mushroom,n=20,up=1`,
'Kitchen and pantry':`
Lemons|toss|sky butter forest|m=lemon,n=20
Cherries|toss|paper red forest|m=cherry,n=22,up=1
Strawberries|toss|pink red forest butter|m=strawberry,n=22,up=1
Pears|rows|cream moss brown|m=pear,lay=drop,a=90,b=110
Apples|rows|mint red forest|m=apple,lay=brick,a=100
Market day|toss|cream red forest butter|m=apple+lemon+pear+cherry,n=26
Fish market|rows|paper navy sky|m=fish,lay=brick,b=70,flip=1
Acorns|toss|tan brown wine|m=acorn,n=26`,
'Animal':`
Leopard|cell|tan ink brown|n=70,kind=rosette,gap=.74,jit=.3
Snow leopard|cell|ice coal ash|n=60,kind=rosette,gap=.74,jit=.3
Pink leopard|cell|pink ink hot|n=70,kind=rosette,gap=.74,jit=.3
Cheetah|cell|tan ink|n=130,gap=.52,round=1,jit=.5
Zebra|field|paper ink|field=zebra,f=9,g=4,levels=.1
Red zebra|field|red ink|field=zebra,f=9,g=4,levels=.1
Tiger|field|orange ink|field=zebra,f=8,g=5,levels=.62
Cow|field|paper ink|field=spot,g=4,g2=7,levels=.22
Giraffe|cell|cream clay brown|n=46,gap=.9
Snakeskin|snake|stone tan brown cream|
Crocodile|cell|forest moss #58783f|n=90,gap=.93,vein=1,even=26
Dalmatian|cell|white ink|n=60,gap=.42,round=1,jit=.6
Tortoiseshell|field|orange clay brown ink|field=spot,g=6,g2=13,levels=-.1+.2+.44
Peacock|feathers|navy teal blue brass|
Koi|field|white red ink|field=spot,g=4,g2=9,levels=.3+.68`,
'Shape and rhythm':`
Bauhaus blocks|blocks|cream navy red butter blue|v=qhotleg,n=25
Quarter circles|blocks|paper ink hot|v=q,n=36
Mid century|blocks|cream teal orange butter brown|v=lfqe,n=25
Block print|blocks|stone ink red|v=sdxtq,n=25
Soft shapes|blocks|pink cream lilac mint butter|v=qeofl,n=25
Corner triangles|truchet|cream navy red butter|v=tri,n=64
Maze|maze|paper ink|
Pink maze|maze|pink hot|
Ten print|truchet|navy sky|v=line,n=144
Racetrack|truchet|moss coal ash|v=track,n=64
Fat loops|truchet|hot butter|v=fat,n=64
Zigzag|zig|paper navy red|
Sharp zigzag|zig|ink orange pink butter|v=sharp
Desert zigzag|zig|cream clay brown teal|
Overlapping circles|circles|cream forest red|v=over
Linked rings|circles|navy cream|v=rings
Targets|circles|paper red navy|v=target
Petal grid|leaves|cream forest|
Colour petals|leaves|navy hot orange butter sky|v=all
Warped checks|warped|paper ink|
Warped pink checks|warped|pink wine|
Greek key|greek|cream navy brass|
Stair stripe|steps|cream navy|
Interlocking crosses|plus|cream navy red butter forest sky|
Arches|arches|cream clay butter red|
Night arches|arches|navy sky cream butter|
Sun rays|rays|cream red orange|
Ripples|moire|paper blue red|
Even spots|dots|white red blue forest butter plum orange pink|v=spots
Pin dot|dots|navy cream|v=pin
Coin dot|dots|pink red red|v=coin
Two dot|dots|cream navy red brass|`,
'Loose and hand made':`
Confetti|dashes|paper hot blue butter forest|v=sprinkle,n=60
Night sprinkles|dashes|navy pink butter sky mint|v=sprinkle,n=70
Brush marks|dashes|cream navy red|v=brush,n=34
Cobalt brush|dashes|paper blue|v=brush,n=40
Pick up sticks|dashes|ink paper hot cyan|v=stick,n=60
Scribbles|scribble|butter ink hot blue|n=18
Squiggles|toss|mint ink hot butter|m=squiggle,n=26,mix=1
Memphis|toss|paper hot blue ink butter|m=squiggle+tri+ring+cross+half,n=30,mix=1
Paper cuts|toss|cream blue red forest orange|m=seaweed+coral+leaf,n=18,mix=1
Night paper cuts|toss|ink pink orange mint|m=seaweed+coral+star4,n=20,mix=1
Wood grain|field|tan brown|field=wood,f=9,g=5,levels=.5,N=130
Blue grain|field|ice delft|field=wood,f=9,g=5,levels=.5,N=130
Camouflage|field|moss forest tan brown|field=topo,g=5,g2=9,levels=.05+.3+.55
Pink camouflage|field|pink hot cream plum|field=topo,g=5,g2=9,levels=.05+.3+.55
Blue camouflage|field|sky blue navy ice|field=topo,g=5,g2=9,levels=.05+.3+.55
Lava|field|ink red orange butter|field=ridge,g=6,levels=.05+.3+.46
Pool light|field|cyan ice white|field=ridge,g=7,levels=.12+.36
Melt|field|hot pink cream orange|field=ripple,f=4,g=4,levels=-.4+.2+.75`,
'Pocket things':`
Records|toss|orange ink cream coal|m=record,n=18
Cassettes|toss|lilac ink cream hot|m=cassette,n=18
Dice|toss|forest paper ink|m=dice,n=22
Card suits|rows|paper ink red|m=heart+spade+diamond+club,a=90,mix=1
Knights|rows|cream ink|m=chess,lay=drop,a=90
Crowns|rows|wine brass wine|m=crown,lay=brick,a=100
Lips|toss|pink red wine|m=lips,n=22
Hearts|toss|paper red pink|m=heart,n=34,mix=1
Four hearts|hearts8|cream red pink navy|
Basketballs|toss|navy orange ink|m=ball,n=20
Baseballs|toss|forest white red|m=baseball,n=22
Sneakers|toss|sky white navy red|m=sneaker,n=18,up=1
Glasses|toss|butter ink|m=glasses,n=22
Matches|toss|navy red tan|m=match,n=36
Bows|rows|ice red wine|m=bow,lay=drop
Pills|toss|white red sky|m=pill,n=26,mix=1
Anchors|rows|navy cream|m=anchor,lay=drop
Harbor|toss|paper navy red sky|m=boat+anchor+lighthouse+fish,n=22,up=1
Lighthouses|rows|sky red white butter|m=lighthouse,lay=drop,a=80,b=130
Watching|rows|sky white blue ink|m=eyeform,lay=brick,a=110,b=84,k=1.3
Lightning|rows|ink butter|m=bolt,lay=drop,a=80
Cherry rows|rows|butter red forest|m=cherry,lay=brick`};
const val=v=>/^-?[\d.]+$/.test(v)?+v:v,slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const PATTERNS=Object.entries(LIST).flatMap(([group,t])=>t.trim().split('\n').map(l=>{const[name,make,pal,set='']=l.split('|'),o={};for(const p of set.split(/,(?=[a-z0-9]+=)/i)){if(!p)continue;const i=p.indexOf('='),k=p.slice(0,i),v=p.slice(i+1);o[k]=k==='m'?v.split('+').filter(x=>MOTIFS[x]||x==='none'):k==='levels'?v.split('+').map(Number):['map','warp','weft','v'].includes(k)?v:val(v)}return{id:slug(name),name,group,make,c:Z(pal),o}}));
MOTIFS.none=()=>'';
export const PGROUPS=Object.keys(LIST),byPattern=Object.fromEntries(PATTERNS.map(p=>[p.id,p])),usesWord=p=>p.make.startsWith('word'),usesArt=p=>!!p.o.m&&p.make!=='delft'&&p.make!=='wordmono';
export const REPEATS=['Straight','Half drop','Brick','Mirror'];

// One finished sheet. p: {id,c,zoom,turn,n,k,seed,repeat,rough,word,art}
export function sheet(p,w,h){const q=byPattern[p.id]||PATTERNS[0],c=[...(p.c?.length?p.c:q.c)];while(c.length<2)c.push('#0d0d0d');
  const o={k:1,n:24,...q.o,c,r:rng((p.seed||1)*7+3)};o.k=(q.o.k||1)*(p.k||1);o.n=Math.max(3,Math.round((q.o.n||24)*(p.n||1)));if(q.o.m)o.m=[...q.o.m];if(p.word)o.word=p.word;if(p.art&&usesArt(q))o.m=[p.art];
  const t=MAKE[q.make](o);let{w:W,h:H,s}=t;const box=x=>`<svg x="0" y="0" width="${f(W)}" height="${f(H)}" viewBox="0 0 ${f(W)} ${f(H)}" overflow="hidden">${x}</svg>`,rp=p.repeat||'Straight';
  if(rp!=='Straight'){const b=box(s);if(rp==='Mirror'){s=b+G(`translate(${2*W} 0) scale(-1 1)`,b)+G(`translate(0 ${2*H}) scale(1 -1)`,b)+G(`translate(${2*W} ${2*H}) scale(-1 -1)`,b);W*=2;H*=2}else if(rp==='Half drop'){s=b+G(`translate(${W} ${H/2})`,b)+G(`translate(${W} ${-H/2})`,b);W*=2}else{s=b+G(`translate(${W/2} ${H})`,b)+G(`translate(${-W/2} ${H})`,b);H*=2}}
  // Big enough at one times that a poster shows about five repeats across.
  const z=(p.zoom||1)*Math.max(w,h)/1500*(W<130?1.6:W<220?1.35:1),a=(t.turn||0)+(p.turn||0),rough=p.rough?`<filter id="rough" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="${p.seed||1}"/><feDisplacementMap in="SourceGraphic" scale="${f(p.rough*14)}" xChannelSelector="R" yChannelSelector="G"/></filter>`:'';
  return`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${Math.round(w)}" height="${Math.round(h)}" viewBox="0 0 ${Math.round(w)} ${Math.round(h)}"><defs><pattern id="t" width="${f(W)}" height="${f(H)}" patternUnits="userSpaceOnUse" patternTransform="rotate(${a}) scale(${f(z)})">${s}</pattern>${rough}</defs><g${p.rough?' filter="url(#rough)"':''}>${p.clear?'':R(-40,-40,w+80,h+80,c[0])}<rect x="-40" y="-40" width="${w+80}" height="${h+80}" fill="url(#t)"/></g></svg>`}
