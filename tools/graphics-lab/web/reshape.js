// Every place a picture gets posted, and a way to move a design from one shape to another without cropping it.
// n: name, w, h: pixels, safe: the part left clear by buttons and rounded corners, as [top, bottom, sides].
const F=(id,n,where,w,h,safe=[.045,.045,.045])=>({id,n,where,w,h,safe});
export const FORMATS=[
F('ig-square','Instagram square','Instagram',1080,1080),F('ig-portrait','Instagram portrait','Instagram',1080,1350),F('ig-grid','Instagram tall grid','Instagram',1080,1440),F('ig-story','Instagram story','Instagram',1080,1920,[.135,.17,.06]),F('ig-reel','Reel cover','Instagram',1080,1920,[.14,.2,.06]),
F('tiktok','TikTok cover','TikTok',1080,1920,[.1,.22,.09]),F('yt-thumb','YouTube thumbnail','YouTube',1280,720,[.05,.09,.04]),F('yt-short','YouTube Short cover','YouTube',1080,1920,[.1,.2,.08]),F('yt-banner','YouTube banner','YouTube',2560,1440,[.36,.36,.21]),
F('x-post','X post','X',1600,900),F('x-tall','X tall post','X',1080,1350),F('x-header','X header','X',1500,500,[.08,.12,.05]),F('threads','Threads post','Threads',1080,1350),
F('fb-post','Facebook post','Facebook',1080,1350),F('fb-cover','Facebook cover','Facebook',1640,624,[.09,.09,.12]),F('li-post','LinkedIn post','LinkedIn',1200,627),F('li-banner','LinkedIn banner','LinkedIn',1584,396,[.1,.1,.05]),
F('pinterest','Pinterest pin','Pinterest',1000,1500),F('link','Link preview','Web',1200,630),F('email','Email header','Web',1200,400,[.08,.08,.05]),F('substack','Substack cover','Web',1456,1048),F('event','Event page square','Web',1080,1080),
F('podcast','Podcast cover','Sound',3000,3000),F('spotify','Playlist cover','Sound',1000,1000),F('opensea','OpenSea banner','Collectors',2800,800,[.1,.1,.16]),F('avatar','Avatar','Collectors',1000,1000,[.16,.16,.16]),
F('phone','Phone wallpaper','Screens',1206,2622,[.22,.12,.07]),F('desktop','Desktop wallpaper','Screens',2560,1440,[.06,.08,.05])];
const clone=o=>JSON.parse(JSON.stringify(o)),box=L=>{const a=Math.min(...L.map(l=>l.x)),b=Math.min(...L.map(l=>l.y));return{x:a,y:b,w:Math.max(...L.map(l=>l.x+l.w))-a,h:Math.max(...L.map(l=>l.y+l.h))-b}};
// A turned layer takes up its turned box.
const real=l=>{const a=(l.rot||0)*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),w=l.w*c+l.h*s,h=l.w*s+l.h*c;return{x:l.x+(l.w-w)/2,y:l.y+(l.h-h)/2,w,h}};
const drawn=l=>['block','gen','shader','pattern'].includes(l.kind);
function sized(l){if(drawn(l)){const k=Math.min(1,2400/Math.max(l.w,l.h));l.p={...l.p,w:l.w*k,h:l.h*k};if(l.kind!=='block'||!l.p.round)delete l.src;else delete l.src;delete l.ratio}else if(l.kind==='image'&&l.crop){l.crop='Frame';l.frame=l.w/l.h;delete l.ratio}return l}
export function rearrange(D,f){const W=f.w,H=f.h,[st,sb,ss]=f.safe,q=2000/Math.max(W,H),w=q<1?W*q:W,h=q<1?H*q:H,out=clone({...D,w,h,layers:[]});delete out.id;delete out.tok;
  const L=D.layers.filter(l=>!l.hide).map(clone),B=[],rest=[];
  for(const l of L){const r=real(l),X=r.w/D.w,Y=r.h/D.h;if(X>.93&&Y>.93&&!l.rot)B.push(l);else rest.push(l)}
  const cover=l=>{if(drawn(l)||l.kind==='image'&&l.crop){Object.assign(l,{x:0,y:0,w,h});return sized(l)}const k=Math.max(w/l.w,h/l.h);l.w*=k;l.h*=k;l.x=(w-l.w)/2;l.y=(h-l.h)/2;return l};
  const change=(w/h)/(D.w/D.h),area={x:w*ss,y:h*st,w:w*(1-2*ss),h:h*(1-st-sb)};let done=[];
  const group=(G,a,al=.5,lift=1)=>{if(!G.length)return;const b=box(G.map(real)),k=Math.min(a.w/b.w,a.h/b.h)*lift,ox=a.x+(a.w-b.w*k)*al,oy=a.y+(a.h-b.h*k)/2;for(const l of G){l.x=ox+(l.x-b.x)*k;l.y=oy+(l.y-b.y)*k;l.w*=k;l.h*=k}};
  if(change>.62&&change<1.62){ // close in shape: every piece keeps its place, and grows or shrinks to suit
    const tight=f.safe[0]>.06||f.safe[1]>.1,m=.03,Y=v=>tight?h*st+(v-m)/(1-2*m)*area.h:v*h,X=v=>v*w;
    for(const l of rest){const r=real(l),fx=r.x/D.w,fy=r.y/D.h,fw=r.w/D.w,fh=r.h/D.h,wide=fw>.97,free=drawn(l)&&!l.rot&&!(l.kind==='block'&&l.p.round>=100&&Math.abs(l.w/l.h-1)<.05);
      if(free||l.kind==='image'&&l.crop&&!l.rot){let x=X(fx),y=Y(fy),X2=X(fx+fw),Y2=Y(fy+fh);if(fy<.012)y=0;if(fy+fh>.988)Y2=h;if(wide){x=0;X2=w}Object.assign(l,{x,y,w:X2-x,h:Math.max(2,Y2-y)});sized(l);continue}
      const bw=X(fw),bh=Y(fy+fh)-Y(fy),k=l.kind==='text'?Math.min(bw/r.w,Math.max(bh/r.h,tight?0:bw/r.w*.86)):l.kind==='block'?Math.max(Math.min(bw/r.w,bh/r.h),(bw/r.w+bh/r.h)/2*.92):Math.min(Math.max(bw/r.w,bh/r.h),Math.min(bw/r.w,bh/r.h)*1.18),
        cx=fx+fw/2,left=Math.abs(cx-.5)>.03&&fx<1-fx-fw,mid=Math.abs(cx-.5)<=.03,nw=r.w*k,nx=mid?w/2-nw/2:left?X(fx):X(fx+fw)-nw,cy=Y(fy)+(bh)/2;l.w*=k;l.h*=k;l.x=nx+nw/2-l.w/2;l.y=cy-l.h/2}
    done=rest}
  else{ // very different: pictures and words become two groups, side by side or one above the other
    const area2=l=>{const r=real(l);return r.w*r.h/D.w/D.h},over=(a,b)=>{a=real(a);b=real(b);const x=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),y=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);return x>0&&y>0?x*y/Math.min(a.w*a.h,b.w*b.h):0};
    const words=rest.filter(l=>l.kind==='text'||l.kind==='qr'),pics=rest.filter(l=>!words.includes(l)&&l.kind!=='block'&&area2(l)>.015),blocks=rest.filter(l=>l.kind==='block'),mixed=words.filter(t=>pics.some(p=>over(t,p)>.35)).length>words.length*.45;
    const top=words.filter(t=>!t.rot).sort((a,b)=>area2(b)-area2(a))[0],head=top?rest.filter(l=>l===top||l.kind==='block'&&over(top,l)>.6&&real(l).h/D.h<.6):[],tail=rest.filter(l=>!head.includes(l));
    if(!pics.length&&w/h>1.4&&head.length&&tail.length>3&&!tail.some(l=>head.some(x=>over(l,x)>.3))){ // words only, on a wide board: the headline on the left, the rest beside it
      group(head,{x:area.x,y:area.y,w:area.w*.46,h:area.h},0);group(tail,{x:area.x+area.w*.52,y:area.y,w:area.w*.48,h:area.h},0);done=rest}
    else if(!pics.length||!words.length||mixed||!words.some(t=>area2(t)>.02)){group(rest,area);done=rest}
    else{const P=[...pics],T=[...words];for(const b of blocks){const n=words.filter(t=>over(t,b)>.6).length,p=pics.some(x=>over(x,b)>.5);if(p&&!n)P.push(b);else if(n&&!p||!p&&area2(b)<.03)T.push(b);else if(p&&n&&real(b).h/D.h<.9)P.push(b)}
      const order=l=>rest.indexOf(l);P.sort((a,b)=>order(a)-order(b));T.sort((a,b)=>order(a)-order(b));const wide=w/h>1,gap=wide?area.w*.045:area.h*.035;
      if(wide){const pw=Math.min(area.w*.5,area.h*1.35);const one=P.length===1&&P[0].kind==='image'&&P[0].crop&&!P[0].rot;if(one){Object.assign(P[0],{x:w-pw-w*ss,y:0,w:pw+w*ss,h});sized(P[0])}else group(P,{x:area.x+area.w-pw,y:area.y,w:pw,h:area.h});group(T,{x:area.x,y:area.y,w:area.w-pw-gap,h:area.h},0)}
      else{const ph=area.h*.56;const one=P.length===1&&P[0].kind==='image'&&P[0].crop&&!P[0].rot;if(one){Object.assign(P[0],{x:0,y:0,w,h:area.y+ph});sized(P[0])}else group(P,{x:area.x,y:area.y,w:area.w,h:ph});group(T,{x:area.x,y:area.y+ph+gap,w:area.w,h:area.h-ph-gap})}
      done=rest.filter(l=>P.includes(l)||T.includes(l))}}
  out.layers=[...B.map(cover),...done];out.name=`${D.name}, ${f.n}`;return out}
