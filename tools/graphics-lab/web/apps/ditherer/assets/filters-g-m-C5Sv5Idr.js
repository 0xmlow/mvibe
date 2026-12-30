import{$n as i,An as a,B as o,Bn as _,C as e,Cr as t,Ct as n,Dn as s,En as c,Et as l,Fn as u,Ft as d,Gn as f,Gt as p,In as m,It as h,J as g,Jt as r,K as v,L as y,Nn as b,Pn as x,Qt as S,R as C,Rn as w,Sn as T,Un as E,Ut as D,V as O,X as k,Xn as A,Xt as j,Y as M,Zn as N,Zt as P,_n as F,ar as I,cn as L,cr as ee,dr as R,dt as z,en as B,fn as V,fr as te,gn as H,gr as ne,gt as U,hn as W,hr as re,ht as ie,in as ae,ir as oe,jn as G,kn as se,ln,lr,mn,mr,mt,nn as K,on as q,or,pn,pr,pt,q as _e,qn as et,qt as tt,rn,sn,sr,tn as J,un as Y,ur,vt as ot,w as st,wt as ct,x as lt,yn as X,zt as Z}from"./filter-core-DVer08dc.js";import{bn as ut,cr,fr,sr as ge,ur as fe,xn as ht,yn as gt}from"./filters-a-f-CSyoKLyg.js";const _t={jitterX:{type:K,range:[0,100],default:4,desc:`Maximum horizontal pixel displacement per row`},jitterXSpread:{type:K,range:[0,5],default:.5,step:.1,desc:`How much horizontal jitter carries over to the next row`},jitterY:{type:K,range:[0,100],default:0,desc:`Maximum vertical pixel displacement per column`},jitterYSpread:{type:K,range:[0,5],default:.5,step:.1,desc:`How much vertical jitter carries over to the next column`},animSpeed:{type:K,rate:!0,range:[1,30],step:1,default:12,desc:`Preview animation frame rate`},animate:{type:j,label:`Animate`,toggle:!0,desc:`Start or stop frame-varying row and column jitter`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)}},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},en={jitterX:_t.jitterX.default,jitterXSpread:_t.jitterXSpread.default,jitterY:_t.jitterY.default,jitterYSpread:_t.jitterYSpread.default,animSpeed:_t.animSpeed.default,palette:{..._t.palette.default,options:{levels:256}}},tn=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}};let nn=null;const nt=(e,t,n)=>{if(t.mapTex&&t.mapLen===n)return t.mapTex;t.mapTex&&e.deleteTexture(t.mapTex);let r=e.createTexture();return r?(e.bindTexture(e.TEXTURE_2D,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RG32F,n,1,0,e.RG,e.FLOAT,null),t.mapTex=r,t.mapLen=n,r):null};var an=U({name:`Jitter`,func:(e,t=en)=>{let{jitterX:n,jitterXSpread:r,jitterY:i,jitterYSpread:o,palette:c}=t,l=t._frameIndex||0,u=e.width,p=e.height,h=tn(l*7919+31337),g=new Int32Array(u),v=new Int32Array(p),y=0;for(let e=0;e<u;e++)y+=h()*i,g[e]=Math.round(y),y*=o;y=0;for(let e=0;e<p;e++)y+=h()*n,v[e]=Math.round(y),y*=r;if(pn()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:r,canvas:a}=t,o=(e=>nn||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_maps;
uniform vec2  u_res;

void main() {
  ivec2 size = ivec2(u_res);
  ivec2 p = ivec2(v_uv * u_res);
  p.y = size.y - 1 - p.y;
  int dy = int(texelFetch(u_maps, ivec2(p.x, 0), 0).r);
  int dx = int(texelFetch(u_maps, ivec2(p.y, 0), 0).g);
  ivec2 from = (p + ivec2(dx, dy)) % size;
  fragColor = texelFetch(u_source, ivec2(from.x, size.y - 1 - from.y), 0);
}
`,[`u_source`,`u_maps`,`u_res`]),mapTex:null,mapLen:0})(r),s=V(r);X(a,u,p);let l=L(r,`jitter:source`,u,p);T(r,l,e);let f=Math.max(u,p),h=nt(r,o,f);if(h){let e=new Float32Array(f*2);for(let t=0;t<u;t++)e[t*2]=g[t];for(let t=0;t<p;t++)e[t*2+1]=v[t];r.bindTexture(r.TEXTURE_2D,h),r.texSubImage2D(r.TEXTURE_2D,0,0,0,f,1,r.RG,r.FLOAT,e),q(r,null,u,p,o.prog,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,l.tex),r.uniform1i(o.prog.uniforms.u_source,0),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,h),r.uniform1i(o.prog.uniforms.u_maps,1),r.uniform2f(o.prog.uniforms.u_res,u,p)},s);let t=H(a,u,p);if(t){let e=Z(c),r=e?t:d(t,u,p,c);if(r)return m(`Jitter`,`WebGL2`,`x=${n} y=${i}${e?``:`+palettePass`}`),r}}}}w(`Jitter`,!1,`fallback JS`);let b=s(e,!1),x=e.getContext(`2d`),S=b.getContext(`2d`);if(!x||!S)return e;let C=x.getImageData(0,0,u,p).data,E=new Uint8ClampedArray(C.length);for(let e=0;e<u;e+=1)for(let t=0;t<p;t+=1){let n=G(e,t,u),r=G((e+v[t])%u,(t+g[e])%p,u),i=f(C[r],C[r+1],C[r+2],C[r+3]),o=_(c,i,c.options,!1);a(E,n,o[0],o[1],o[2],o[3])}return S.putImageData(new ImageData(E,b.width,b.height),0,0),b},options:en,optionTypes:_t,defaults:en,temporal:!0});t(()=>{nn=null});const on={},rt={};let cn=null;var ce=U({name:`Grayscale`,func:(e,t={})=>{let n=t._linearize===!0,r=e.width,i=e.height;if(pn()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:a,canvas:o}=t,s=(e=>cn||={gray:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform int u_linearize;

vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}
vec3 linearToSrgb(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

void main() {
  vec4 c = texture(u_source, v_uv);
  float g;
  if (u_linearize == 1) {
    vec3 lin = srgbToLinear(c.rgb);
    float y = 0.2126 * lin.r + 0.7152 * lin.g + 0.0722 * lin.b;
    vec3 back = linearToSrgb(vec3(y));
    fragColor = vec4(back, c.a);
  } else {
    g = (c.r + c.g + c.b) / 3.0;
    fragColor = vec4(g, g, g, c.a);
  }
}
`,[`u_source`,`u_linearize`])})(a),c=V(a);X(o,r,i);let l=L(a,`grayscale:source`,r,i);T(a,l,e),q(a,null,r,i,s.gray,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.tex),a.uniform1i(s.gray.uniforms.u_source,0),a.uniform1i(s.gray.uniforms.u_linearize,+!!n)},c);let u=H(o,r,i);if(u)return m(`Grayscale`,`WebGL2`,n?`linearized`:`direct`),u}}w(`Grayscale`,!1,`fallback JS`);let o=s(e,!1),c=e.getContext(`2d`),l=o.getContext(`2d`);if(!c||!l)return e;let u=c.getImageData(0,0,e.width,e.height).data;if(n){let t=A(u);for(let n=0;n<e.width;n+=1)for(let r=0;r<e.height;r+=1){let i=G(n,r,e.width),o=.2126*t[i]+.7152*t[i+1]+.0722*t[i+2];a(t,i,o,o,o,t[i+3])}x(t,u)}else for(let t=0;t<e.width;t+=1)for(let n=0;n<e.height;n+=1){let r=G(t,n,e.width),i=Math.round((u[r]+u[r+1]+u[r+2])/3);a(u,r,i,i,i,u[r+3])}return l.putImageData(new ImageData(u,o.width,o.height),0,0),o},colorOperation:()=>({kind:`gray`}),options:rt,optionTypes:on,defaults:rt}),un=Uint8Array,dn=Uint16Array,fn=Int32Array,me=new un([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),ue=new un([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),hn=new un([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),gn=function(e,t){for(var n=new dn(31),r=0;r<31;++r)n[r]=t+=1<<e[r-1];for(var i=new fn(n[30]),r=1;r<30;++r)for(var a=n[r];a<n[r+1];++a)i[a]=a-n[r]<<5|r;return{b:n,r:i}},_n=gn(me,2),er=_n.b,tr=_n.r;er[28]=258,tr[258]=28;for(var nr=gn(ue,0),rr=nr.b,ir=nr.r,ar=new dn(32768),pe=0;pe<32768;++pe){var it=(pe&43690)>>1|(pe&21845)<<1;it=(it&52428)>>2|(it&13107)<<2,it=(it&61680)>>4|(it&3855)<<4,ar[pe]=((it&65280)>>8|(it&255)<<8)>>1}for(var dt=(function(e,t,n){for(var r=e.length,i=0,a=new dn(t);i<r;++i)e[i]&&++a[e[i]-1];var o=new dn(t);for(i=1;i<t;++i)o[i]=o[i-1]+a[i-1]<<1;var s;if(n){s=new dn(1<<t);var c=15-t;for(i=0;i<r;++i)if(e[i])for(var l=i<<4|e[i],u=t-e[i],d=o[e[i]-1]++<<u,f=d|(1<<u)-1;d<=f;++d)s[ar[d]>>c]=l}else for(s=new dn(r),i=0;i<r;++i)e[i]&&(s[i]=ar[o[e[i]-1]++]>>15-e[i]);return s}),le=new un(288),pe=0;pe<144;++pe)le[pe]=8;for(var pe=144;pe<256;++pe)le[pe]=9;for(var pe=256;pe<280;++pe)le[pe]=7;for(var pe=280;pe<288;++pe)le[pe]=8;for(var at=new un(32),pe=0;pe<32;++pe)at[pe]=5;var dr=/*#__PURE__*/ dt(le,9,0),ft=/*#__PURE__*/ dt(le,9,1),he=/*#__PURE__*/ dt(at,5,0),de=/*#__PURE__*/ dt(at,5,1),hr=function(e){for(var t=e[0],n=1;n<e.length;++n)e[n]>t&&(t=e[n]);return t},gr=function(e,t,n){var r=t/8|0;return(e[r]|e[r+1]<<8)>>(t&7)&n},_r=function(e,t){var n=t/8|0;return(e[n]|e[n+1]<<8|e[n+2]<<16)>>(t&7)},ei=function(e){return(e+7)/8|0},ti=function(e,t,n){return(t==null||t<0)&&(t=0),(n==null||n>e.length)&&(n=e.length),new un(e.subarray(t,n))},ni=[`unexpected EOF`,`invalid block type`,`invalid length/literal`,`invalid distance`,`stream finished`,`no stream handler`,,`no callback`,`invalid UTF-8 data`,`invalid extra field`,`date not in range 1980-2099`,`filename too long`,`stream finishing`,`invalid zip data`,`comment too long`],ri=function(e,t,n){var r=Error(t||ni[e]);if(r.code=e,Error.captureStackTrace&&Error.captureStackTrace(r,ri),!n)throw r;return r},ii=function(e,t,n,r){var i=e.length,a=r?r.length:0,o=i*8,s=!n,c=t.i,l=s||c!=2,u=t.f||0,d=t.p||0,f=t.b||0,p=t.l,m=t.d,h=t.m,g=t.n;if(!i||u&&!p)return s?new un(0):n.subarray(0,t.b||0);s&&(n=new un(i*3));var _=function(e){var t=n.length;if(e>t){var r=new un(Math.max(t*2,e));r.set(n),n=r}};do{if(!p){u=gr(e,d,1);var v=gr(e,d+1,3);if(d+=3,!v){var y=ei(d)+4,b=e[y-4]|e[y-3]<<8,x=y+b;if(x>i){c&&ri(0);break}l&&_(f+b),n.set(e.subarray(y,Math.min(x,y+n.length-f)),f),t.b=f+=b,t.p=d=x*8,t.f=u;continue}if(v==1)p=ft,m=de,h=9,g=5;else if(v==2){var S=gr(e,d,31)+257,C=gr(e,d+10,15)+4,w=S+gr(e,d+5,31)+1;d+=14;for(var T=new un(w),E=new un(19),D=0;D<C;++D)E[hn[D]]=gr(e,d+D*3,7);d+=C*3;for(var O=hr(E),k=(1<<O)-1,A=dt(E,O,1),D=0;D<w;){var j=A[gr(e,d,k)];d+=j&15;var y=j>>4;if(y<16)T[D++]=y;else{var M=0,N=0;for(y==16?(N=3+gr(e,d,3),d+=2,M=T[D-1]):y==17?(N=3+gr(e,d,7),d+=3):y==18&&(N=11+gr(e,d,127),d+=7);N--;)T[D++]=M}}var P=T.subarray(0,S),F=T.subarray(S);h=hr(P),g=hr(F),p=dt(P,h,1),m=dt(F,g,1)}else ri(1);if(d>o){c&&ri(0);break}}l&&_(f+131072);for(var I=(1<<h)-1,L=(1<<g)-1,ee=d;;ee=d){var M=p[_r(e,d)&I],R=M>>4;if((d+=M&15)>o){c&&ri(0);break}if(M||ri(2),R<256)n[f++]=R;else if(R==256){ee=d,p=null;break}else{var z=R-254;if(R>264){var D=R-257,B=me[D];z=gr(e,d,(1<<B)-1)+er[D],d+=B}var V=m[_r(e,d)&L],te=V>>4;V||ri(3),d+=V&15;var F=rr[te];if(te>3){var B=ue[te];F+=_r(e,d)&(1<<B)-1,d+=B}if(d>o){c&&ri(0);break}l&&_(f+131072);var H=f+z;if(f<F){var ne=a-F,U=Math.min(F,H);for(ne+f<0&&ri(3);f<U;++f)n[f]=r[ne+f]}for(;f<H;++f)n[f]=n[f-F]}}t.l=p,t.p=ee,t.b=f,t.f=u,p&&(u=1,t.m=h,t.d=m,t.n=g)}while(!u&&(l||f<n.length));return f!=n.length&&s?ti(n,0,f):n.subarray(0,f)},ai=function(e,t,n){n<<=t&7;var r=t/8|0;e[r]|=n,e[r+1]|=n>>8},oi=function(e,t,n){n<<=t&7;var r=t/8|0;e[r]|=n,e[r+1]|=n>>8,e[r+2]|=n>>16},si=function(e,t){for(var n=[],r=0;r<e.length;++r)e[r]&&n.push({s:r,f:e[r]});var i=n.length,a=n.slice();if(i<=1){var o=i&&n[0].s,s=new un(o+1);return s[o]=1,{t:s,l:1}}n.sort(function(e,t){return e.f-t.f}),n.push({s:-1,f:25001});var c=n[0],l=n[1],u=0,d=1,f=2;for(n[0]={s:-1,f:c.f+l.f,l:c,r:l};d!=i-1;)c=n[n[u].f<n[f].f?u++:f++],l=n[u!=d&&n[u].f<n[f].f?u++:f++],n[d++]={s:-1,f:c.f+l.f,l:c,r:l};for(var p=a[0].s,r=1;r<i;++r)a[r].s>p&&(p=a[r].s);var m=new dn(p+1),h=ci(n[d-1],m,0);if(h>t){var r=0,g=0,_=h-t,v=1<<_;for(a.sort(function(e,t){return m[t.s]-m[e.s]||e.f-t.f});r<i;++r){var y=a[r].s;if(m[y]>t)g+=v-(1<<h-m[y]),m[y]=t;else break}for(g>>=_;g>0;){var b=a[r].s;m[b]<t?g-=1<<t-m[b]++-1:++r}for(;r>=0&&g;--r){var x=a[r].s;m[x]==t&&(--m[x],++g)}h=t}return{t:new un(m),l:h}},ci=function(e,t,n){return e.s==-1?Math.max(ci(e.l,t,n+1),ci(e.r,t,n+1)):t[e.s]=n},li=function(e){for(var t=e.length;t&&!e[--t];);for(var n=new dn(++t),r=0,i=e[0],a=1,o=function(e){n[r++]=e},s=1;s<=t;++s)if(e[s]==i&&s!=t)++a;else{if(!i&&a>2){for(;a>138;a-=138)o(32754);a>2&&(o(a>10?a-11<<5|28690:a-3<<5|12305),a=0)}else if(a>3){for(o(i),--a;a>6;a-=6)o(8304);a>2&&(o(a-3<<5|8208),a=0)}for(;a--;)o(i);a=1,i=e[s]}return{c:n.subarray(0,r),n:t}},ui=function(e,t){for(var n=0,r=0;r<t.length;++r)n+=e[r]*t[r];return n},di=function(e,t,n){var r=n.length,i=ei(t+2);e[i]=r,e[i+1]=r>>8,e[i+2]=e[i]^255,e[i+3]=e[i+1]^255;for(var a=0;a<r;++a)e[i+a+4]=n[a];return(i+4+r)*8},fi=function(e,t,n,r,i,a,o,s,c,l,u){ai(t,u++,n),++i[256];for(var d=si(i,15),f=d.t,p=d.l,m=si(a,15),h=m.t,g=m.l,_=li(f),v=_.c,y=_.n,b=li(h),x=b.c,S=b.n,C=new dn(19),w=0;w<v.length;++w)++C[v[w]&31];for(var w=0;w<x.length;++w)++C[x[w]&31];for(var T=si(C,7),E=T.t,D=T.l,O=19;O>4&&!E[hn[O-1]];--O);var k=l+5<<3,A=ui(i,le)+ui(a,at)+o,j=ui(i,f)+ui(a,h)+o+14+3*O+ui(C,E)+2*C[16]+3*C[17]+7*C[18];if(c>=0&&k<=A&&k<=j)return di(t,u,e.subarray(c,c+l));var M,N,P,F;if(ai(t,u,1+(j<A)),u+=2,j<A){M=dt(f,p,0),N=f,P=dt(h,g,0),F=h;var I=dt(E,D,0);ai(t,u,y-257),ai(t,u+5,S-1),ai(t,u+10,O-4),u+=14;for(var w=0;w<O;++w)ai(t,u+3*w,E[hn[w]]);u+=3*O;for(var L=[v,x],ee=0;ee<2;++ee)for(var R=L[ee],w=0;w<R.length;++w){var z=R[w]&31;ai(t,u,I[z]),u+=E[z],z>15&&(ai(t,u,R[w]>>5&127),u+=R[w]>>12)}}else M=dr,N=le,P=he,F=at;for(var w=0;w<s;++w){var B=r[w];if(B>255){var z=B>>18&31;oi(t,u,M[z+257]),u+=N[z+257],z>7&&(ai(t,u,B>>23&31),u+=me[z]);var V=B&31;oi(t,u,P[V]),u+=F[V],V>3&&(oi(t,u,B>>5&8191),u+=ue[V])}else oi(t,u,M[B]),u+=N[B]}return oi(t,u,M[256]),u+N[256]},pi=/*#__PURE__*/ new fn([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),mi=/*#__PURE__*/ new un(0),hi=function(e,t,n,r,i,a){var o=a.z==null?e.length:a.z,s=new un(r+o+5*(1+Math.ceil(o/7e3))+i),c=s.subarray(r,s.length-i),l=a.l,u=(a.r||0)&7,d=a.w||0;if(t){u&&(c[0]=a.r>>3);for(var f=pi[t-1],p=f>>13,m=f&8191,h=(1<<n)-1,g=a.p||new dn(32768),_=a.h||new dn(h+1),v=Math.ceil(n/3),y=2*v,b=function(t){return(e[t]^e[t+1]<<v^e[t+2]<<y)&h},x=new fn(25e3),S=new dn(288),C=new dn(32),w=0,T=0,E=a.i||0,D=0,O=d;E+2<o;++E){var k=b(E),A=E&32767,j=_[k];if(g[A]=j,_[k]=A,d<=E){var M=o-E;if((w>7e3||D>24576)&&(M>423||!l)){u=fi(e,c,0,x,S,C,T,D,O,E-O,u),D=w=T=0,O=E;for(var N=0;N<286;++N)S[N]=0;for(var N=0;N<30;++N)C[N]=0}var P=2,F=0,I=m,L=A-j&32767;if(M>2&&k==b(E-L))for(var ee=Math.min(p,M)-1,R=Math.min(32767,E),z=Math.min(258,M);L<=R&&--I&&A!=j;){if(e[E+P]==e[E+P-L]){for(var B=0;B<z&&e[E+B]==e[E+B-L];++B);if(B>P){if(P=B,F=L,B>ee)break;for(var V=Math.min(L,B-2),te=0,N=0;N<V;++N){var H=E-L+N&32767,ne=H-g[H]&32767;ne>te&&(te=ne,j=H)}}}A=j,j=g[A],L+=A-j&32767}if(F){x[D++]=268435456|tr[P]<<18|ir[F];var U=tr[P]&31,W=ir[F]&31;T+=me[U]+ue[W],++S[257+U],++C[W],d=E+P,++w}else x[D++]=e[E],++S[e[E]]}}for(E=Math.max(E,d);E<o;++E)x[D++]=e[E],++S[e[E]];u=fi(e,c,l,x,S,C,T,D,O,E-O,u),l||(a.r=u&7|c[u/8|0]<<3,u-=7,a.h=_,a.p=g,a.i=E)}else{for(var re=Math.max(o,d+l),E=d;E<re;E+=65535){var ie=E+65535;ie>=o&&(c[u/8|0]=l,ie=o),u=di(c,u+1,e.subarray(E,ie))}a.i=o}return ti(s,0,r+ei(u)+i)},gi=function(){var e=1,t=0;return{p:function(n){for(var r=e,i=t,a=n.length|0,o=0;o!=a;){for(var s=Math.min(o+2655,a);o<s;++o)i+=r+=n[o];r=(r&65535)+15*(r>>16),i=(i&65535)+15*(i>>16)}e=r,t=i},d:function(){return e%=65521,t%=65521,(e&255)<<24|(e&65280)<<8|(t&255)<<8|t>>8}}},_i=function(e,t,n,r,i){if(!i&&(i={l:1},t.dictionary)){var a=t.dictionary.subarray(-32768),o=new un(a.length+e.length);o.set(a),o.set(e,a.length),e=o,i.w=a.length}return hi(e,t.level==null?6:t.level,t.mem==null?i.l?Math.ceil(Math.max(8,Math.min(13,Math.log(e.length)))*1.5):20:12+t.mem,n,r,i)},ea=function(e,t,n){for(;n;++t)e[t]=n,n>>>=8},ta=function(e,t){var n=t.level,r=n==0?0:n<6?1:n==9?3:2;if(e[0]=120,e[1]=r<<6|(t.dictionary&&32),e[1]|=31-(e[0]<<8|e[1])%31,t.dictionary){var i=gi();i.p(t.dictionary),ea(e,2,i.d())}},na=typeof TextDecoder<`u`&&/*#__PURE__*/ new TextDecoder;try{na.decode(mi,{stream:!0})}catch{}const ra=`IMAGE_JPEG`,ia=`IMAGE_PNG`,aa=`IMAGE_WEBP`,oa=`IMAGE_BMP`,sa={ANYWHERE:`ANYWHERE`,TOP:`TOP`,MIDDLE:`MIDDLE`,BOTTOM:`BOTTOM`,BURST:`BURST`},ca=e=>e.format===`IMAGE_BMP`||!(String(e.format)in la),la={[ra]:`image/jpeg`,[ia]:`image/png`,[aa]:`image/webp`,[oa]:`image/bmp`},ua={format:{type:B,options:[{name:`JPEG`,value:ra,desc:`Blocks smear, shift and change color.`},{name:`PNG`,value:ia,desc:`Colors run down and across from each hit.`},{name:`WebP`,value:aa,desc:`One hit can scramble everything below it.`},{name:`BMP`,value:oa,desc:`Clean horizontal slices. The rest stays intact.`}],default:ra,desc:`Image format to corrupt`},errors:{type:K,range:[0,300],step:1,default:30,desc:`How many times the file is hit`},area:{type:B,label:`Where`,options:[{name:`Anywhere`,value:sa.ANYWHERE},{name:`Top`,value:sa.TOP},{name:`Middle`,value:sa.MIDDLE},{name:`Bottom`,value:sa.BOTTOM},{name:`Burst`,value:sa.BURST,desc:`All hits land close together, somewhere random.`}],default:sa.ANYWHERE,desc:`Where the hits land. In compressed formats the damage also spreads down from there.`},hitSize:{type:K,label:`Hit size`,range:[1,100],step:1,default:20,desc:`How much of the file one hit can damage`,visibleWhen:e=>ca(e)||!!e.errDrop},errTranspose:{type:P,label:`Move data`,default:!0,desc:`Puts data in the wrong place`},errSubstitute:{type:P,label:`Scramble data`,default:!0,desc:`Overwrites data with wrong values`},errRepeat:{type:P,label:`Repeat data`,default:!1,desc:`Gets stuck and writes the same data again`},errDrop:{type:P,label:`Drop chunks`,default:!1,desc:`Loses pieces of the file. BMP shows black gaps, and other formats slip sideways.`},errShift:{type:P,label:`Shift rows`,default:!1,desc:`Slides strips of the picture sideways`,visibleWhen:ca},errSwap:{type:P,label:`Swap channels`,default:!1,desc:`Trades red, green and blue in strips of the picture`,visibleWhen:ca},hold:{type:P,label:`Hold still`,default:!1,desc:`Keeps the same damage on every frame, instead of new damage each time`},..._e,seed:{type:K,range:[0,9999],step:1,default:1,desc:`Picks which damage is held`,visibleWhen:e=>!!e.hold},jpegQuality:{type:K,label:`Quality`,range:[0,1],step:.01,default:.92,desc:`Quality before corruption. Lower gives larger, blockier damage.`,visibleWhen:e=>e.format===`IMAGE_JPEG`||e.format===`IMAGE_WEBP`}},da={area:ua.area.default,hitSize:ua.hitSize.default,errDrop:ua.errDrop.default,errShift:ua.errShift.default,errSwap:ua.errSwap.default,hold:ua.hold.default,...v,seed:ua.seed.default,errRepeat:ua.errRepeat.default,errTranspose:ua.errTranspose.default,errSubstitute:ua.errSubstitute.default,errors:ua.errors.default,format:ua.format.default,jpegQuality:ua.jpegQuality.default};var fa=class e extends Error{constructor(...t){super(...t),Error.captureStackTrace?.(this,e)}};const pa=(e,t,n)=>{let r=Math.ceil(t*3/4)*4,i=new Uint8Array(54+r*n),a=new DataView(i.buffer);i.set([66,77]),a.setUint32(2,i.length,!0),a.setUint32(10,54,!0),a.setUint32(14,40,!0),a.setInt32(18,t,!0),a.setInt32(22,n,!0),a.setUint16(26,1,!0),a.setUint16(28,24,!0),a.setUint32(34,r*n,!0);for(let a=0;a<n;a+=1){let o=54+(n-1-a)*r;for(let n=a*t*4;n<(a+1)*t*4;n+=4)i[o++]=e[n+2],i[o++]=e[n+1],i[o++]=e[n]}return i},ma=(e,t,n)=>{let r=la[t];if(t===`IMAGE_BMP`){let t=e.getContext(`2d`);if(!t)return Promise.reject(/* @__PURE__ */ Error(`Canvas export failed`));let{data:n}=t.getImageData(0,0,e.width,e.height);return Promise.resolve(new Blob([pa(n,e.width,e.height)],{type:r}))}return typeof e.convertToBlob==`function`?e.convertToBlob({type:r,quality:n}):new Promise((t,i)=>{e.toBlob(e=>{e?t(e):i(/* @__PURE__ */ Error(`Canvas export failed`))},r,n)})},ha=e=>createImageBitmap(e),ga=e=>{if(!(e instanceof Error))return!1;let t=e.message.toLowerCase();return t.includes(`invalid length/literal`)||t.includes(`invalid distance`)||t.includes(`unexpected eof`)||t.includes(`crc`)||t.includes(`image`)||t.includes(`decode`)||t.includes(`usable`)},_a=async e=>new Uint8Array(await e.arrayBuffer()),eo=(e,t,n=Math.random)=>{let r=e+Math.floor(n()*(t.length-e-1)),i=t[r];return t[r]=t[r+1],t[r+1]=i,t},to=(e,t,n=Math.random)=>{let r=Math.floor(n()*256),i=e+Math.floor(n()*(t.length-e));return t[i]=r,t},no=(e,t,n=Math.random)=>{let r=e+Math.floor(n()*(t.length-e)),i=t[r],a=new Uint8Array(Math.floor(n()*10));for(let e=0;e<a.length;e+=1)a[e]=i;let o=new Uint8Array(t.length+a.length-1);o.set(t.subarray(0,r),0);let s=r;return o.set(a,s),s+=a.length,o.set(t.subarray(r+1),s),o},ro=(e,t,n,r)=>e+Math.floor(r()*Math.max(0,t.length-e-n)),io=(e,t,n,r)=>{let i=Math.max(0,t.length-e-1),a=Math.min(i,1+Math.floor(n()*r)),o=ro(e,t,a,n),s=new Uint8Array(t.length-a);return s.set(t.subarray(0,o)),s.set(t.subarray(o+a),o),s},ao=(e,t,n,r,i)=>{let a=Math.min(t.length-e,3+Math.floor(r()**2*i)),o=ro(e,t,a,r),s=t.subarray(o,o+a);if(n===`move`){let n=ro(e,t,a,r);t.copyWithin(o,n,n+a)}else if(n===`mask`){let e=1+Math.floor(r()*255);for(let t=0;t<a;t+=1)s[t]^=e}else if(n===`stick`)for(let e=3;e<a;e+=1)s[e]=s[e-3];else if(n===`drop`)s.fill(0);else if(n===`shift`){let e=Math.floor(r()*a),t=s.slice(0,e);s.copyWithin(0,e),s.set(t,a-e)}else for(let e=0;e+2<a;e+=3){let t=s[e];s[e]=s[e+1],s[e+1]=s[e+2],s[e+2]=t}return t},oo=(e,t)=>{if(e===sa.TOP)return[0,1/3];if(e===sa.MIDDLE)return[1/3,2/3];if(e===sa.BOTTOM)return[2/3,1];if(e===sa.BURST){let e=t()*.85;return[e,e+.15]}return[0,1]},so=(e,t)=>{let n=/* @__PURE__ */ new ArrayBuffer(4);new DataView(n).setUint32(0,t),e[0]=new Uint8Array(n)[0],e[1]=new Uint8Array(n)[1],e[2]=new Uint8Array(n)[2],e[3]=new Uint8Array(n)[3]},co=e=>{let t=/* @__PURE__ */ new ArrayBuffer(4);return new Uint8Array(t)[0]=e[0],new Uint8Array(t)[1]=e[1],new Uint8Array(t)[2]=e[2],new Uint8Array(t)[3]=e[3],new DataView(t).getUint32(0)},lo=Uint32Array.from({length:256},(e,t)=>{let n=t;for(let e=0;e<8;e+=1)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0}),uo=(e,t)=>{let n=0xffffffff;for(let t=0;t<e.length;t+=1)n=n>>>8^lo[(n^e[t])&255];n^=0xffffffff,so(t,n)},fo=(e,t)=>{let n=co(t.subarray(8,12)),r=t[16],i={0:1,2:3,3:1,4:2,6:4}[t[17]]??4,a=1+Math.ceil(n*i*r/8);for(let t=0;t<e.length;t+=a)e[t]%=5},po=e=>{let t=8192,n=new Uint8Array([137,80,78,71,13,10,26,10]),r=n.length,i=function(e,t){t||={};var n=gi();n.p(e);var r=_i(e,t,t.dictionary?6:2,4);return ta(r,t),ea(r,r.length-4,n.d()),r}(e.filter,{level:1});for(let t=0;t<e.skippedBeforeIdat.length;t+=1)r+=e.skippedBeforeIdat[t].length;for(let e=0;e<i.length;e+=t)r+=i.subarray(e,e+t).length+12;for(let t=0;t<e.skippedAfterIdat.length;t+=1)r+=e.skippedAfterIdat[t].length;let a=new Uint8Array(r),o=0;a.set(n,o),o+=n.length;for(let t=0;t<e.skippedBeforeIdat.length;t+=1)a.set(e.skippedBeforeIdat[t],o),o+=e.skippedBeforeIdat[t].length;for(let e=0;e<i.length;e+=t){let n=i.subarray(e,e+t),r=new Uint8Array(n.length+12);so(r.subarray(0,4),n.length),r[4]=73,r[5]=68,r[6]=65,r[7]=84;let s=8;r.set(n,s),s+=n.length,uo(r.subarray(4,s),r.subarray(s,s+4)),s+=4,a.set(r.subarray(0,s),o),o+=s}for(let t=0;t<e.skippedAfterIdat.length;t+=1)a.set(e.skippedAfterIdat[t],o),o+=e.skippedAfterIdat[t].length;return a},mo=e=>{let t=0,n=[],r=[],i=new Uint8Array([137,80,78,71,13,10,26,10]);for(;t<i.length;t+=1)if(e[t]!==i[t])throw new fa(`invalid magic`);let a=0;for(;;){if(e.length<t+4)throw new fa(`truncated`);let n=co(e.subarray(t,t+4));if(n<0)throw Error(`Unreachable?`);if(t+=4,e.length<t+n+4)throw new fa(`truncated`);let r=String.fromCharCode.apply(null,Array.from(e.subarray(t,t+4)));if(t+=4,a+=n,t+=n,t+=4,r===`IEND`)break}t=0;let o=new Uint8Array(a),s=0,c=!0;for(;t<i.length;t+=1)if(e[t]!==i[t])throw new fa(`invalid magic`);for(;;){if(e.length<t+4)throw new fa(`truncated`);let i=t,a=co(e.subarray(t,t+4));if(t+=4,a<0)throw Error(`Unreachable?`);if(e.length<t+a+4)throw new fa(`truncated`);let l=String.fromCharCode.apply(null,Array.from(e.subarray(t,t+4)));if(t+=4,l===`IDAT`){for(let n=0;n<a;n+=1)o[s]=e[t+n],s+=1;c=!1}if(t+=a,t+=4,l!==`IDAT`){let a=e.subarray(i,t);c?n.push(a):r.push(a)}if(l===`IEND`)break}return{filter:function(e,t){return ii(e.subarray((((e[0]&15)!=8||e[0]>>4>7||(e[0]<<8|e[1])%31)&&ri(6,`invalid zlib data`),(e[1]>>5&1)==1&&ri(6,`invalid zlib data: `+(e[1]&32?`need`:`unexpected`)+` dictionary`),(e[1]>>3&4)+2),-4),{i:2},t,t)}(o),skippedBeforeIdat:n,skippedAfterIdat:r}},ho=e=>{for(let t=2;t+4<=e.length&&e[t]===255;){let n=t+2+(e[t+2]<<8|e[t+3]);if(e[t+1]===218)return n<e.length?n:null;t=n}return null},go=e=>{let t=new DataView(e.buffer,e.byteOffset,e.byteLength);for(let n=12;n+8<=e.length;){let r=String.fromCharCode(...e.subarray(n,n+4));if(r===`VP8 `||r===`VP8L`)return n+8;let i=t.getUint32(n+4,!0);n+=8+i+i%2}return null},_o=(e,t,n)=>{let r=Math.max(e.length,n)-t,i=r+Math.max(1e3,r>>2),a=new Uint8Array(t+i+i%2);a.set(e);let o=new DataView(a.buffer);return o.setUint32(4,a.length-8,!0),o.setUint32(t-4,i,!0),a};var es=U({name:`Glitch`,func:async(e,t=da)=>{let{errRepeat:n,errSubstitute:r,errTranspose:i,errDrop:a,errShift:o,errSwap:c,errors:l}=t,u=t.area??da.area,d=t.hitSize??da.hitSize,f=t.hold?k(t.seed??da.seed):g(t),p=t.format in la?t.format:oa,m=t.jpegQuality??da.jpegQuality,h=s(e,!1),_=h.getContext(`2d`);if(!_)return h;let v=(e,t)=>{let s=e,p,m=t===`IMAGE_WEBP`?go(s):null,h=(m?m+10:null)??(t===`IMAGE_JPEG`?ho(s):null)??Math.round(Math.min(100,.9*s.length));t===`IMAGE_PNG`&&(p=mo(s),s=p.filter,h=0);let g=[];if(t===`IMAGE_BMP`){h=54;let e=(s.length-h)*.002*d,t=[[i,`move`],[r,`mask`],[n,`stick`],[a,`drop`],[o,`shift`],[c,`swap`]];for(let[n,r]of t)n&&g.push((t,n)=>ao(t,n,r,f,e))}else i&&g.push((e,t)=>eo(e,t,f)),r&&g.push((e,t)=>to(e,t,f)),n&&g.push((e,t)=>no(e,t,f)),a&&g.push((e,t)=>io(e,t,f,d));let[_,v]=oo(u,f),[y,b]=t===`IMAGE_BMP`?[1-v,1-_]:[_,v];for(let e=0;g.length>0&&e<l;e+=1){let e=s.length-h,t=h+Math.floor(e*y),n=h+Math.ceil(e*b);if(n-t<2)break;let r=g[Math.floor(f()*g.length)],i=s.subarray(0,n),a=r(t,i);if(a===i)continue;let o=new Uint8Array(a.length+s.length-n);o.set(a),o.set(s.subarray(n),a.length),s=o}if(m&&(s=_o(s,m,e.length)),t===`IMAGE_PNG`&&p!=null){let e=new Uint8Array(p.filter.length);e.set(s.subarray(0,e.length)),fo(e,p.skippedBeforeIdat[0]),p.filter=e,s=po(p)}return s};for(let t=0;t<=10;t+=1)try{let t=await ma(e,p,m),n=v(await _a(t),p),r=await ha(new Blob([Uint8Array.from(n)],{type:la[p]}));return _.drawImage(r,0,0),h}catch(n){if(t===10)return ga(n)||console.warn(`[glitchblob] async corruption failed`,n),_.drawImage(e,0,0),h}return h},options:da,optionTypes:ua,defaults:da,temporal:!0,cacheTick:M,noGL:`JPEG bitstream corruption; needs Blob encode/decode roundtrip, not pixel math`,noWASM:`Hot path is Canvas2D + Blob encode/decode, no shared kernel for WASM to accelerate`});const ts=`#version 300 es
precision highp float;
precision highp int;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_size;
uniform float u_levels;    // 1 = no quantisation, >1 = nearest-palette levels
uniform float u_linearize; // 0 = gamma space, 1 = average cell tone in linear light

${cr}

void main() {
    vec2 cellOrigin = floor(gl_FragCoord.xy) * u_size;

    // Average the whole IN-BOUNDS cell so the dot tone matches the CPU block
    // mean. For cells <= MAX_CELL px every pixel centre is sampled (exact CPU
    // match); for larger cells the samples stratify uniformly across the cell.
    // The extent is clamped to the region actually inside the image, so edge
    // cells average exactly what the CPU does.
    const int MAX_CELL = 32;
    vec2 extent = min(vec2(u_size), u_res - cellOrigin);
    int nx = int(min(extent.x, float(MAX_CELL)));
    int ny = int(min(extent.y, float(MAX_CELL)));
    vec2 stride = extent / vec2(max(nx, 1), max(ny, 1));
    vec3 src = vec3(0.0);
    float alpha = 0.0;
    for (int j = 0; j < MAX_CELL; j++) {
        if (j >= ny) break;
        for (int i = 0; i < MAX_CELL; i++) {
            if (i >= nx) break;
            // A sample exactly between two rows selects the upper row.
            // Avoid a normalized-coordinate round trip at this boundary.
            vec2 at = cellOrigin + (vec2(i, j) + 0.5) * stride;
            vec4 texel = texelFetch(u_source, ivec2(at.x, u_res.y - ceil(at.y)), 0);
            // Colour is averaged in linear light when u_linearize is on (matches
            // the CPU srgbBufToLinearFloat path). Alpha is not gamma-encoded.
            src   += (u_linearize > 0.5) ? oc_srgbToLinear(texel.rgb) : floor(texel.rgb * 255.0 + 0.5);
            alpha += texel.a;
        }
    }
    int count = max(nx * ny, 1);
    alpha /= float(count);
    float q = u_levels - 1.0;
    if (u_linearize > 0.5) {
        src = oc_linearToSrgb(src / float(count));
        if (q > 0.5) src = floor(src * q + 0.5) / q;
    } else if (q > 0.5 && q <= 255.0) {
        // Quantize byte sums once so a half level always rounds upward.
        int divisor = 255 * count;
        src = vec3((ivec3(src) * int(q) + divisor / 2) / divisor) / q;
    } else {
        src /= float(255 * count);
        if (q > 0.5) src = floor(src * q + 0.5) / q;
    }
    fragColor = vec4(src, alpha);
}
`;let ns=null;const rs=e=>{let t=e.trim().toLowerCase();if(t===`black`||t===`transparent`)return[0,0,0];if(t===`white`)return[1,1,1];let n=t.match(/^#([0-9a-f]{6})$/);if(n){let e=n[1];return[parseInt(e.slice(0,2),16)/255,parseInt(e.slice(2,4),16)/255,parseInt(e.slice(4,6),16)/255]}let r=t.match(/^#([0-9a-f]{3})$/);return r?r[1].split(``).map(e=>parseInt(e+e,16)/255):null},is=(e,t,n,r,i,a,o,s,c,l)=>{let u=Y();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>ns||={cells:W(e,ts,[`u_source`,`u_res`,`u_size`,`u_levels`,`u_linearize`]),dots:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_cells;
uniform vec2  u_res;
uniform float u_size;
uniform float u_sizeMultiplier;
uniform float u_offset;
uniform float u_squareDots; // 0 = circles, 1 = squares
uniform int   u_reach;      // cells to look at on each side
uniform vec3  u_background;

const float PI = 3.14159265;

/** What is left of the background under the dots of one channel. */
float uncovered(vec2 p, float angle, int channel) {
    p -= u_size * u_offset * vec2(cos(angle), sin(angle));
    ivec2 cell = ivec2(floor(p / u_size));
    ivec2 count = textureSize(u_cells, 0);
    float left = 1.0;
    for (int j = -4; j <= 4; j++) {
        if (j < -u_reach) continue;
        if (j > u_reach) break;
        for (int i = -4; i <= 4; i++) {
            if (i < -u_reach) continue;
            if (i > u_reach) break;
            ivec2 at = cell + ivec2(i, j);
            if (any(lessThan(at, ivec2(0))) || any(greaterThanEqual(at, count))) continue;
            vec4 tone = texelFetch(u_cells, at, 0);
            float radius = tone[channel] * u_size * 0.5 * u_sizeMultiplier;
            vec2 d = abs(p - (vec2(at) + 0.5) * u_size);
            // Sub-pixel smooth edge. A dot without size leaves no mark.
            float dot_ = u_squareDots > 0.5
                ? clamp(radius - max(d.x, d.y) + 0.5, 0.0, 1.0)
                : 1.0 - smoothstep(radius - 0.7, radius + 0.7, length(d));
            dot_ *= min(1.0, radius * 2.0);
            // Fade each dot by the cell's mean source alpha, as on the CPU.
            left *= 1.0 - dot_ * tone.a;
        }
    }
    return left;
}

void main() {
    vec2 p = vec2(v_uv.x, 1.0 - v_uv.y) * u_res;
    // Angles match JS: 2π/3, 4π/3, 2π.
    vec3 left = vec3(
        uncovered(p, 2.0 * PI / 3.0, 0),
        uncovered(p, 4.0 * PI / 3.0, 1),
        uncovered(p, 2.0 * PI, 2)
    );
    // screen(dst, src) = 1 - (1-dst)*(1-src), applied per channel independently.
    fragColor = vec4(1.0 - (1.0 - u_background) * left, 1.0);
}
`,[`u_cells`,`u_res`,`u_size`,`u_sizeMultiplier`,`u_offset`,`u_squareDots`,`u_reach`,`u_background`])})(d),m=V(d);X(f,t,n);let h=L(d,`halftone:source`,t,n);T(d,h,e);let g=L(d,`halftone:cells`,Math.max(1,Math.ceil(t/r)),Math.max(1,Math.ceil(n/r))),{cells:_,dots:v}=p;return q(d,g,g.w,g.h,_,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(_.uniforms.u_source,0),d.uniform2f(_.uniforms.u_res,t,n),d.uniform1f(_.uniforms.u_size,r),d.uniform1f(_.uniforms.u_levels,o),d.uniform1f(_.uniforms.u_linearize,+!!l)},m),q(d,null,t,n,v,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,g.tex),d.uniform1i(v.uniforms.u_cells,0),d.uniform2f(v.uniforms.u_res,t,n),d.uniform1f(v.uniforms.u_size,r),d.uniform1f(v.uniforms.u_sizeMultiplier,i),d.uniform1f(v.uniforms.u_offset,a),d.uniform1f(v.uniforms.u_squareDots,+!!s),d.uniform1i(v.uniforms.u_reach,Math.min(4,Math.max(0,Math.ceil(i*.5+.7/r-.5)))),d.uniform3f(v.uniforms.u_background,...c)},m),H(f,t,n)},as={size:{type:K,range:[1,512],step:1,default:6,desc:`Sampling grid cell size in pixels`},sizeMultiplier:{type:K,range:[0,5],step:.1,default:1,desc:`Multiplier for rendered dot size relative to grid cell`},offset:{type:K,range:[0,3],step:.1,default:.3,desc:`RGB channel separation distance as fraction of cell size`},levels:{type:K,range:[0,255],default:32,desc:`Number of distinct dot sizes for quantization`},palette:{type:J,default:n,desc:`Optional output palette and quantization`},squareDots:{type:P,default:!1,desc:`Use square dots instead of circles`},background:{type:rn,default:`black`,desc:`Background fill color behind the halftone dots`}},os={size:as.size.default,sizeMultiplier:as.sizeMultiplier.default,offset:as.offset.default,levels:as.levels.default,palette:{...as.palette.default,options:{levels:8}},squareDots:as.squareDots.default,background:as.background.default};var ss=U({name:`Halftone`,func:(e,t=os)=>{let n=(e,t,n,r)=>[n+t*Math.cos(e),r+t*Math.sin(e)],{background:r,palette:i}=t,a=parseInt(String(t.size),10),o=i.name===`nearest`,c=Math.max(1,Number(t.levels)|0),l=o&&c>1?c:256;if(pn()&&t._webglAcceleration!==!1){let n=rs(typeof r==`string`?r:`black`);if(n){let r=e.width,s=e.height,c=is(e,r,s,a,t.sizeMultiplier,t.offset,l,t.squareDots,n,t._linearize===!0);if(c){let e=o?c:d(c,r,s,i);if(e)return m(`Halftone`,`WebGL2`,`size=${a} levels=${l}${o?``:`+palettePass`}`),e}}}let p=s(e,!1),h=e.getContext(`2d`),g=p.getContext(`2d`);if(!h||!g)return e;g.globalCompositeOperation=`screen`,typeof r==`string`&&(g.fillStyle=r,g.fillRect(0,0,p.width,p.height));let _=h.getImageData(0,0,e.width,e.height).data;if(t._linearize){let r=A(_);for(let o=0;o<e.width;o+=a)for(let s=0;s<e.height;s+=a){let c=[0,0,0,0],d=Math.min(a,e.width-o),f=Math.min(a,e.height-s),m=d*f;for(let e=0;e<d;e+=1)for(let t=0;t<f;t+=1){let n=G(o+e,s+t,p.width);for(let e=0;e<4;e+=1)c[e]+=r[n+e]/m}let h=u(i,c,{...i.options,levels:l}),_=se(h),v=_.map(e=>e*(a/2/255)*t.sizeMultiplier),y=_[3]/255,b=[`rgba(255, 0, 0, ${y}`,`rgba(0, 255, 0, ${y}`,`rgba(0, 0, 255, ${y}`],x=o+a/2,S=s+a/2,C=a*t.offset,w=[n(2*Math.PI/3,C,x,S),n(4*Math.PI/3,C,x,S),n(2*Math.PI,C,x,S)];for(let e=0;e<3;e+=1)t.squareDots?(g.fillStyle=b[e],g.fillRect(w[e][0]-v[e],w[e][1]-v[e],v[e]*2,v[e]*2)):(g.beginPath(),g.arc(w[e][0],w[e][1],v[e],0,Math.PI*2),g.fillStyle=b[e],g.fill())}}else for(let r=0;r<e.width;r+=a)for(let o=0;o<e.height;o+=a){let s=f(0,0,0,0),c=Math.min(a,e.width-r),u=Math.min(a,e.height-o),d=c*u;for(let e=0;e<c;e+=1)for(let t=0;t<u;t+=1){let n=G(r+e,o+t,p.width);for(let e=0;e<4;e+=1)s[e]+=_[n+e]/d}let m=N(i,s,{...i.options,levels:l}).map(e=>e*(a/2/255)*t.sizeMultiplier),h=[`rgba(255, 0, 0, ${s[3]/255}`,`rgba(0, 255, 0, ${s[3]/255}`,`rgba(0, 0, 255, ${s[3]/255}`],v=r+a/2,y=o+a/2,b=a*t.offset,x=[n(2*Math.PI/3,b,v,y),n(4*Math.PI/3,b,v,y),n(2*Math.PI,b,v,y)];for(let e=0;e<3;e+=1)t.squareDots?(g.fillStyle=h[e],g.fillRect(x[e][0]-m[e],x[e][1]-m[e],m[e]*2,m[e]*2)):(g.beginPath(),g.arc(x[e][0],x[e][1],m[e],0,Math.PI*2),g.fillStyle=h[e],g.fill())}return g.globalCompositeOperation=`source-over`,p},options:os,optionTypes:as,defaults:os});let cs=null;const ls=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>cs||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform bvec4 u_invert;

void main() {
  vec4 c = texture(u_source, v_uv);
  vec4 inv = vec4(1.0) - c;
  fragColor = vec4(
    u_invert.r ? inv.r : c.r,
    u_invert.g ? inv.g : c.g,
    u_invert.b ? inv.b : c.b,
    u_invert.a ? inv.a : c.a
  );
}
`,[`u_source`,`u_invert`])})(c),d=V(c);X(l,t,n);let f=L(c,`invert:source`,t,n);return T(c,f,e),q(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.prog.uniforms.u_source,0),c.uniform4i(u.prog.uniforms.u_invert,+!!r,+!!i,+!!a,+!!o)},d),H(l,t,n)},us={invertR:{type:P,default:!0,desc:`Invert red channel`},invertG:{type:P,default:!0,desc:`Invert green channel`},invertB:{type:P,default:!0,desc:`Invert blue channel`},invertA:{type:P,default:!1,desc:`Invert alpha channel`}},ds={invertR:us.invertR.default,invertG:us.invertG.default,invertB:us.invertB.default,invertA:us.invertA.default};var fs=U({name:`Invert`,func:(e,t=ds)=>{let n=e.width,r=e.height,i=ls(e,n,r,t.invertR,t.invertG,t.invertB,t.invertA);return i?(m(`Invert`,`WebGL2`,`r=${+!!t.invertR} g=${+!!t.invertG} b=${+!!t.invertB} a=${+!!t.invertA}`),i):e},options:ds,optionTypes:us,defaults:ds,requiresGL:!0,colorOperation:e=>e.invertA?void 0:{kind:`invert`,red:!!e.invertR,green:!!e.invertG,blue:!!e.invertB}});const ps=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform float u_threshold;   // sRGB 0..1
uniform vec3  u_tint;        // sRGB 0..1
${cr}
void main() {
  vec3 lin = oc_srgbToLinear(texture(u_source, v_uv).rgb);
  float l = 0.2126 * lin.r + 0.7152 * lin.g + 0.0722 * lin.b;
  float tLin = oc_srgbToLinear(vec3(u_threshold)).r;
  float excess = max(0.0, l - tLin);
  // Tint the extracted light so halation appears coloured rather than
  // white. Retains a bit of the source colour for naturalness. Both are
  // linear so the mix combines actual radiant energy.
  vec3 extracted = mix(oc_srgbToLinear(u_tint), lin, 0.3) * excess;
  fragColor = vec4(extracted, 1.0);
}
`,ms=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_halation;
uniform float u_strength;
${cr}
void main() {
  vec4 s = texture(u_source, v_uv);
  vec3 sLin = oc_srgbToLinear(s.rgb);
  vec3 h = texture(u_halation, v_uv).rgb * u_strength;
  vec3 screen = vec3(1.0) - (vec3(1.0) - sLin) * (vec3(1.0) - h);
  fragColor = vec4(oc_linearToSrgb(clamp(screen, 0.0, 1.0)), s.a);
}
`;let hs=null;const gs=(e,t,n,r,i,a,s)=>{let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>hs||={extract:W(e,ps,[`u_source`,`u_threshold`,`u_tint`]),composite:W(e,ms,[`u_source`,`u_halation`,`u_strength`])})(l),f=V(l),p=Math.max(1,r);X(u,t,n);let m=L(l,`halation:source`,t,n);T(l,m,e);let h=e=>sn(l,e,t,n)??L(l,e,t,n),g=h(`halation:extract`);q(l,g,t,n,d.extract,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,m.tex),l.uniform1i(d.extract.uniforms.u_source,0),l.uniform1f(d.extract.uniforms.u_threshold,i/255),l.uniform3f(d.extract.uniforms.u_tint,s[0]/255,s[1]/255,s[2]/255)},f);let _=h(`halation:blurV`);return o(l,f,g,h(`halation:blurH`),_,t,n,p),q(l,null,t,n,d.composite,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,m.tex),l.uniform1i(d.composite.uniforms.u_source,0),l.activeTexture(l.TEXTURE1),l.bindTexture(l.TEXTURE_2D,_.tex),l.uniform1i(d.composite.uniforms.u_halation,1),l.uniform1f(d.composite.uniforms.u_strength,a)},f),H(u,t,n)},_s={radius:{type:K,range:[1,60],step:1,default:18,desc:`Glow spread — how far the halation bleed reaches around bright areas`},threshold:{type:K,range:[0,255],step:1,default:100,desc:`Brightness cutoff for what contributes to the halation glow`},strength:{type:K,range:[0,2],step:.05,default:.9,desc:`Intensity of the screen-blended glow`},tint:{type:S,default:[255,60,40],desc:`Halation colour — CineStill 800T's pink-red default emulates the missing anti-halation layer`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},ec={radius:_s.radius.default,threshold:_s.threshold.default,strength:_s.strength.default,tint:_s.tint.default,palette:{..._s.palette.default,options:{levels:256}}};var tc=U({name:`Halation`,func:(e,t=ec)=>{let{radius:n,threshold:r,strength:i,tint:a,palette:o}=t,s=e.width,c=e.height,l=gs(e,s,c,n,r,i,a);if(!l)return e;let u=Z(o),f=u?l:d(l,s,c,o);return m(`Halation`,`WebGL2`,`r=${n} thr=${r}${u?``:`+palettePass`}`),f??e},optionTypes:_s,options:ec,defaults:ec,description:`Pink-red glow around highlights — mimics CineStill 800T and other films where light bleeds through a missing anti-halation layer`,requiresGL:!0});let nc=null;const rc=(e,t,n,r)=>{let i=Y();if(!i)return null;let{gl:a,canvas:o}=i,s=(e=>nc||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_radius;

vec3 fetch(float jsX, float jsY) {
  float sx = clamp(jsX, 0.0, u_res.x - 1.0);
  float sy = clamp(jsY, 0.0, u_res.y - 1.0);
  return texture(u_source, vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y)).rgb * 255.0;
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  float bestVar = 1e30;
  vec3 bestMean = vec3(0.0);

  int r = u_radius;

  for (int q = 0; q < 4; q++) {
    int qx0 = (q == 0 || q == 2) ? -r : 0;
    int qy0 = (q == 0 || q == 1) ? -r : 0;

    vec3 sum = vec3(0.0);
    vec3 sum2 = vec3(0.0);
    float n = 0.0;
    for (int dy = 0; dy <= 16; dy++) {
      if (dy > r) break;
      for (int dx = 0; dx <= 16; dx++) {
        if (dx > r) break;
        float sx = jsX + float(qx0 + dx);
        float sy = jsY + float(qy0 + dy);
        if (sx < 0.0 || sx >= u_res.x || sy < 0.0 || sy >= u_res.y) continue;
        vec3 c = fetch(sx, sy);
        sum += c;
        sum2 += c * c;
        n += 1.0;
      }
    }

    if (n == 0.0) continue;
    vec3 mean = sum / n;
    vec3 varPerCh = sum2 / n - mean * mean;
    float variance = varPerCh.r + varPerCh.g + varPerCh.b;
    if (variance < bestVar) {
      bestVar = variance;
      bestMean = mean;
    }
  }

  vec3 outRgb = clamp(floor(bestMean + 0.5), 0.0, 255.0);
  fragColor = vec4(outRgb / 255.0, texture(u_source, v_uv).a);
}
`,[`u_source`,`u_res`,`u_radius`])})(a),c=V(a);X(o,t,n);let l=L(a,`kuwahara:source`,t,n);return T(a,l,e),q(a,null,t,n,s.prog,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.tex),a.uniform1i(s.prog.uniforms.u_source,0),a.uniform2f(s.prog.uniforms.u_res,t,n),a.uniform1i(s.prog.uniforms.u_radius,Math.max(1,Math.min(16,Math.round(r))))},c),H(o,t,n)},ic={radius:{type:K,range:[1,16],step:1,default:3,desc:`Filter kernel radius — larger = more painterly`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},ac={radius:ic.radius.default,palette:{...ic.palette.default,options:{levels:256}}};var oc=U({name:`Kuwahara`,func:(e,t=ac)=>{let{radius:n,palette:r}=t,i=e.width,a=e.height,o=rc(e,i,a,n);if(!o)return e;let s=Z(r),c=s?o:d(o,i,a,r);return m(`Kuwahara`,`WebGL2`,`radius=${n}${s?``:`+palettePass`}`),c??e},options:ac,optionTypes:ic,defaults:ac,requiresGL:!0});const sc={perChannel:{type:P,default:!1,desc:`Equalize each RGB channel independently`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},cc={perChannel:sc.perChannel.default,palette:{...sc.palette.default,options:{levels:256}}},lc=e=>{let t=/* @__PURE__ */ new Uint8Array(256),n=0,r=-1,i=/* @__PURE__ */ new Uint32Array(256);for(let t=0;t<256;t+=1)n+=e[t],i[t]=n,r<0&&n>0&&(r=n);let a=n-r;for(let e=0;e<256;e+=1)t[e]=a>0?Math.round((i[e]-r)/a*255):e;return t};let uc=null;const dc=(e,t)=>{if(t.lutTex)return t.lutTex;let n=e.createTexture();return n?(e.bindTexture(e.TEXTURE_2D,n),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),t.lutTex=n,n):null};var fc=U({name:`Histogram equalization`,func:(e,t=cc)=>{let{perChannel:n,palette:r}=t,i=e.width,a=e.height,o=e.getContext(`2d`);if(!o)return e;let s=o.getImageData(0,0,i,a).data,c,l,u;if(n){let e=/* @__PURE__ */ new Uint32Array(256),t=/* @__PURE__ */ new Uint32Array(256),n=/* @__PURE__ */ new Uint32Array(256);for(let r=0;r<s.length;r+=4)s[r+3]!==0&&(e[s[r]]+=1,t[s[r+1]]+=1,n[s[r+2]]+=1);c=lc(e),l=lc(t),u=lc(n)}else{let e=/* @__PURE__ */ new Uint32Array(256);for(let t=0;t<s.length;t+=4){if(s[t+3]===0)continue;let n=Math.round(s[t]*.2126+s[t+1]*.7152+s[t+2]*.0722);e[n]+=1}c=l=u=lc(e)}let f=/* @__PURE__ */ new Uint8Array(1024);for(let e=0;e<256;e+=1)f[e*4]=c[e],f[e*4+1]=l[e],f[e*4+2]=u[e],f[e*4+3]=255;let p=Y();if(!p)return e;let{gl:h,canvas:g}=p,_=(e=>uc||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_lut;      // 256×1 RGBA8 CDF (R,G,B channels filled)
uniform int u_perChannel;
uniform float u_levels;

vec3 lutLookup(vec3 v) {
  int ir = int(clamp(floor(v.r * 255.0 + 0.5), 0.0, 255.0));
  int ig = int(clamp(floor(v.g * 255.0 + 0.5), 0.0, 255.0));
  int ib = int(clamp(floor(v.b * 255.0 + 0.5), 0.0, 255.0));
  return vec3(
    texelFetch(u_lut, ivec2(ir, 0), 0).r,
    texelFetch(u_lut, ivec2(ig, 0), 0).g,
    texelFetch(u_lut, ivec2(ib, 0), 0).b
  );
}

float lumaLut(float v) {
  int idx = int(clamp(floor(v * 255.0 + 0.5), 0.0, 255.0));
  return texelFetch(u_lut, ivec2(idx, 0), 0).r;
}

void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 rgb;
  if (u_perChannel == 1) {
    rgb = lutLookup(c.rgb);
  } else {
    float lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    float mapped = lumaLut(lum);
    vec3 scaled = clamp(c.rgb * (mapped / max(lum, 1e-6)), 0.0, 1.0);
    // Black has no color to scale, so near it the lifted value is a gray.
    rgb = mix(vec3(mapped), scaled, clamp(lum * 50.0, 0.0, 1.0));
  }
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, c.a);
}
`,[`u_source`,`u_lut`,`u_perChannel`,`u_levels`]),lutTex:null})(h),v=V(h),y=dc(h,_);if(!y)return e;X(g,i,a);let b=L(h,`histEq:source`,i,a);T(h,b,e),h.bindTexture(h.TEXTURE_2D,y),h.pixelStorei(h.UNPACK_FLIP_Y_WEBGL,!1),h.pixelStorei(h.UNPACK_ALIGNMENT,1),h.texImage2D(h.TEXTURE_2D,0,h.RGBA8,256,1,0,h.RGBA,h.UNSIGNED_BYTE,f),h.pixelStorei(h.UNPACK_ALIGNMENT,4),h.pixelStorei(h.UNPACK_FLIP_Y_WEBGL,!0);let x=Z(r);q(h,null,i,a,_.prog,()=>{h.activeTexture(h.TEXTURE0),h.bindTexture(h.TEXTURE_2D,b.tex),h.uniform1i(_.prog.uniforms.u_source,0),h.activeTexture(h.TEXTURE1),h.bindTexture(h.TEXTURE_2D,y),h.uniform1i(_.prog.uniforms.u_lut,1),h.uniform1i(_.prog.uniforms.u_perChannel,+!!n);let e=r.options;h.uniform1f(_.prog.uniforms.u_levels,x?e?.levels??256:256)},v);let S=H(g,i,a);if(!S)return e;let C=x?S:d(S,i,a,r);return m(`Histogram equalization`,`WebGL2`,`${n?`perChannel`:`luma`}${x?``:`+palettePass`}`),C??e},options:cc,optionTypes:sc,defaults:cc,requiresGL:!0});t(()=>{uc=null});let pc=null;const mc=(e,t)=>{let n=5*t,r=3*e,i=r*r-4*n;if(i<0)return 1e3;let a=2/(-r+Math.sqrt(i));return a>0&&Number.isFinite(a)?Math.min(1e3,Math.sqrt(a)):1e3},hc=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>pc||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_k1;
uniform float u_k2;
uniform float u_zoom;
uniform float u_levels;
uniform float u_rFold;   // where the lens folds the picture back on itself

// Newton steps, with a bracket for when one would leave the part before the fold.
float invertRadius(float rDst) {
  float lo = 0.0;
  float hi = u_rFold;
  float r = min(rDst, 0.5 * u_rFold);
  for (int n = 0; n < 12; n++) {
    float r2 = r * r;
    float r4 = r2 * r2;
    float f = r * (1.0 + u_k1 * r2 + u_k2 * r4) - rDst;
    if (abs(f) < 1e-6) break;
    if (f > 0.0) hi = r;
    else lo = r;
    float next = r - f / (1.0 + 3.0 * u_k1 * r2 + 5.0 * u_k2 * r4);
    r = next > lo && next < hi ? next : 0.5 * (lo + hi);
  }
  return r;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float cx = (u_res.x - 1.0) * 0.5;
  float cy = (u_res.y - 1.0) * 0.5;
  float norm = 2.0 / max(u_res.x, u_res.y);

  float dx = (x - cx) * norm / u_zoom;
  float dy = (y - cy) * norm / u_zoom;
  float rDst = sqrt(dx * dx + dy * dy);
  float rSrc = invertRadius(rDst);
  float scale = rDst > 0.0 ? rSrc / rDst : 1.0;
  float sx = cx + dx * scale / norm;
  float sy = cy + dy * scale / norm;

  // Black outside the picture and past the fold, with a smooth edge.
  float inside = clamp(min(min(sx, u_res.x - 1.0 - sx), min(sy, u_res.y - 1.0 - sy)) + 1.0, 0.0, 1.0);
  float f2 = u_rFold * u_rFold;
  float rEnd = u_rFold * (1.0 + u_k1 * f2 + u_k2 * f2 * f2);
  inside *= clamp((rEnd - rDst) / norm * u_zoom + 0.5, 0.0, 1.0);

  vec2 uv = vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y);
  vec4 sampled = mix(vec4(0.0, 0.0, 0.0, 1.0), texture(u_source, uv), inside);
  vec3 rgb = sampled.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, sampled.a);
}
`,[`u_source`,`u_res`,`u_k1`,`u_k2`,`u_zoom`,`u_levels`,`u_rFold`])})(c),d=V(c);X(l,t,n);let f=L(c,`lensDistortion:source`,t,n);return T(c,f,e),q(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MIN_FILTER,c.LINEAR),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MAG_FILTER,c.LINEAR),c.uniform1i(u.prog.uniforms.u_source,0),c.uniform2f(u.prog.uniforms.u_res,t,n),c.uniform1f(u.prog.uniforms.u_k1,r),c.uniform1f(u.prog.uniforms.u_k2,i),c.uniform1f(u.prog.uniforms.u_zoom,a),c.uniform1f(u.prog.uniforms.u_levels,o),c.uniform1f(u.prog.uniforms.u_rFold,mc(r,i))},d),H(l,t,n)},gc={k1:{type:K,range:[-2,2],step:.01,default:.3,desc:`Primary distortion (+pincushion, -barrel)`},k2:{type:K,range:[-1,1],step:.01,default:0,desc:`Secondary radial distortion for fine-tuning edges`},zoom:{type:K,range:[.1,3],step:.01,default:1,desc:`Zoom factor to compensate for distortion cropping`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},_c={k1:gc.k1.default,k2:gc.k2.default,zoom:gc.zoom.default,palette:{...gc.palette.default,options:{levels:256}}};var el=U({name:`Lens distortion`,func:(e,t=_c)=>{let{k1:n,k2:r,zoom:i,palette:a}=t,o=e.width,s=e.height,c=a?.options,l=a?.name===`nearest`,u=l?c?.levels??256:256,f=hc(e,o,s,n,r,i,u);if(!f)return e;let p=l?f:d(f,o,s,a);return m(`Lens distortion`,`WebGL2`,`k1=${n} k2=${r} zoom=${i}${l?``:`+palettePass`}`),p??e},options:_c,optionTypes:gc,defaults:_c,requiresGL:!0});const tl={LAB:`LAB`,RGB:`RGB`},nl={k:{type:K,range:[2,32],step:1,default:8,desc:`Number of color clusters`},iterations:{type:K,range:[1,30],step:1,default:10,desc:`Clustering iterations for convergence`},sampleRate:{type:K,range:[1,20],step:1,default:4,desc:`Sample every Nth pixel for speed`},colorSpace:{type:B,options:[{name:`Perceptual CIE Lab`,value:tl.LAB,desc:`Groups colors as people see them.`},{name:`Legacy RGB`,value:tl.RGB,desc:`Groups by RGB values, as older versions did.`}],default:tl.LAB,desc:`Space used for centroid averaging and nearest-cluster distance`},seed:{type:K,range:[0,9999],step:1,default:2718,desc:`Deterministic k-means++ initialization seed`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},rl={k:nl.k.default,iterations:nl.iterations.default,sampleRate:nl.sampleRate.default,colorSpace:nl.colorSpace.default,seed:nl.seed.default,palette:{...nl.palette.default,options:{levels:256}}},il=(e,t)=>(e[0]-t[0])**2+(e[1]-t[1])**2+(e[2]-t[2])**2,al=(e,t)=>{let n=0,r=1/0;for(let i=0;i<t.length;i+=1){let a=il(e,t[i]);a<r&&(r=a,n=i)}return n},ol=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},sl=(e,t,n,r)=>{if(r===tl.RGB)return[e,t,n];let i=et([e,t,n,255]);return[i[0],i[1],i[2]]},cl=(e,t)=>{if(t===tl.RGB)return[Math.round(e[0]),Math.round(e[1]),Math.round(e[2])];let n=b([e[0],e[1],e[2],255]);return[n[0],n[1],n[2]]};var ll=U({name:`K-means`,func:(e,t=rl)=>{let n=Number.isFinite(t.k)?Math.round(Number(t.k)):rl.k,r=Number.isFinite(t.iterations)?Math.max(1,Math.min(30,Math.round(Number(t.iterations)))):rl.iterations,i=Number.isFinite(t.sampleRate)?Math.max(1,Math.min(20,Math.round(Number(t.sampleRate)))):rl.sampleRate,o=String(t.colorSpace)===tl.RGB?tl.RGB:tl.LAB,c=Number.isFinite(t.seed)?Math.round(Number(t.seed)):rl.seed,l=t.palette??rl.palette,u=s(e,!1),d=e.getContext(`2d`),f=u.getContext(`2d`);if(!d||!f)return e;let p=e.width,h=e.height;if(p<1||h<1)return u;let g=d.getImageData(0,0,p,h).data,_=y(g,p,h,i);_.samples.length===0&&(_=y(g,p,h,1));let{colors:v,weights:b,samples:x,sampleAlphas:S}=_;if(x.length===0)return f.putImageData(new ImageData(new Uint8ClampedArray(g),p,h),0,0),u;let C=new Float64Array(v.length*3);for(let e=0;e<v.length;e+=1){let t=v[e];C.set(sl(t>>>16,t>>>8&255,t&255,o),e*3)}let w=e=>[C[e*3],C[e*3+1],C[e*3+2]],T=ol(c),E=new Float64Array(v.length).fill(1),O=()=>{let e=0;for(let t=0;t<x.length;t+=1)e+=E[x[t]]*(S[t]/255);if(!(e>2**-52))return-1;let t=T()*e,n=-1;for(let e=0;e<x.length;e+=1){let r=E[x[e]]*(S[e]/255);if(!(r<=0)&&(n=x[e],(t-=r)<=0))return n}return n},k=[],A=Math.max(1,Math.min(32,n,x.length));for(;k.length<A;){let e=O();if(e<0)break;let t=w(e),n=k.length===0;k.push(t);for(let e=0;e<v.length;e+=1){let r=(C[e*3]-t[0])**2+(C[e*3+1]-t[1])**2+(C[e*3+2]-t[2])**2;(n||r<E[e])&&(E[e]=r)}}let j=k.length,M=Float64Array.from(k.flat()),P=new Float64Array(j*4);for(let e=0;e<r;e+=1){P.fill(0);for(let e=0;e<v.length;e+=1){let t=C[e*3],n=C[e*3+1],r=C[e*3+2],i=0,a=1/0;for(let e=0;e<j;e+=1){let o=t-M[e*3],s=n-M[e*3+1],c=r-M[e*3+2],l=o*o+s*s+c*c;l<a&&(a=l,i=e)}let o=b[e];P[i*4]+=t*o,P[i*4+1]+=n*o,P[i*4+2]+=r*o,P[i*4+3]+=o}let e=!1;for(let t=0;t<j;t+=1){let n=P[t*4+3];if(n<=0)continue;let r=[P[t*4]/n,P[t*4+1]/n,P[t*4+2]/n];il(r,k[t])>1e-12&&(e=!0),k[t]=r,M.set(r,t*3)}if(!e)break}let F=k.map(e=>{let[t,n,r]=cl(e,o);return[...N(l,[t,n,r,255],l.options)]}),I=t._webglAcceleration===!1?null:D(e,p,h,F,o===tl.RGB?`RGB`:`LAB`,k);if(I)return m(`K-means`,`WebGL2`,`k=${j}`),I;let L=(/* @__PURE__ */ new Int32Array(65536)).fill(-1),ee=/* @__PURE__ */ new Uint8Array(65536),R=(e,t,n)=>{let r=e<<16|t<<8|n,i=Math.imul(r,0x9e3779b1)>>>16;return L[i]!==r&&(L[i]=r,ee[i]=al(sl(e,t,n,o),k)),ee[i]},z=new Uint8ClampedArray(g.length);for(let e=0;e<h;e+=1)for(let t=0;t<p;t+=1){let n=G(t,e,p);if(g[n+3]===0){a(z,n,g[n],g[n+1],g[n+2],0);continue}let r=F[R(g[n],g[n+1],g[n+2])];a(z,n,r[0],r[1],r[2],g[n+3])}return f.putImageData(new ImageData(z,p,h),0,0),u},options:rl,optionTypes:nl,defaults:rl,description:`Seeded alpha-aware k-means color clustering in perceptual Lab or legacy RGB space`});const ul=`
float inv_sqrt2 = 0.7071067811865475;
float dctBasis(int u, int x) {
  // 0.5 * au * cos((2x+1)*u*PI/16), au = 1/sqrt(2) when u=0, else 1.
  float au = u == 0 ? inv_sqrt2 : 1.0;
  return 0.5 * au * cos((float(2 * x + 1) * float(u) * 3.14159265) / 16.0);
}
`,dl=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
${ul}

void main() {
  vec2 px = v_uv * u_res;
  int xo = int(floor(px.x));
  int yo = int(floor(px.y));
  int bx = xo / 8;
  int u  = xo - bx * 8;
  vec3 sum = vec3(0.0);
  for (int x = 0; x < 8; x++) {
    int sx = bx * 8 + x;
    if (sx >= int(u_res.x)) break;
    vec4 s = texelFetch(u_input, ivec2(sx, yo), 0);
    // The DCT convention subtracts 128 before transform.
    sum += (s.rgb - vec3(128.0)) * dctBasis(u, x);
  }
  fragColor = vec4(sum, 1.0);
}
`,fl=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
${ul}

void main() {
  vec2 px = v_uv * u_res;
  int xo = int(floor(px.x));
  int yo = int(floor(px.y));
  int by = yo / 8;
  int v  = yo - by * 8;
  vec3 sum = vec3(0.0);
  for (int y = 0; y < 8; y++) {
    int sy = by * 8 + y;
    if (sy >= int(u_res.y)) break;
    sum += texelFetch(u_input, ivec2(xo, sy), 0).rgb * dctBasis(v, y);
  }
  fragColor = vec4(sum, 1.0);
}
`,pl=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
${ul}

void main() {
  vec2 px = v_uv * u_res;
  int xo = int(floor(px.x));
  int yo = int(floor(px.y));
  int by = yo / 8;
  int y  = yo - by * 8;
  vec3 sum = vec3(0.0);
  for (int v = 0; v < 8; v++) {
    int sy = by * 8 + v;
    if (sy >= int(u_res.y)) break;
    sum += dctBasis(v, y) * texelFetch(u_input, ivec2(xo, sy), 0).rgb;
  }
  fragColor = vec4(sum, 1.0);
}
`,ml=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
${ul}

void main() {
  vec2 px = v_uv * u_res;
  int xo = int(floor(px.x));
  int yo = int(floor(px.y));
  int bx = xo / 8;
  int x  = xo - bx * 8;
  vec3 sum = vec3(0.0);
  for (int u = 0; u < 8; u++) {
    int sx = bx * 8 + u;
    if (sx >= int(u_res.x)) break;
    sum += texelFetch(u_input, ivec2(sx, yo), 0).rgb * dctBasis(u, x);
  }
  // Undo the 128-offset we applied at DCT time; clamp to valid YCbCr range.
  fragColor = vec4(clamp(sum + vec3(128.0), 0.0, 255.0), 1.0);
}
`;let hl=null,gl=null;const _l=`__jpegFloat:`,eu=(e,t,n,r)=>{let i=`${_l}${t}`,a=e[i];if(a&&a.w===n&&a.h===r)return a;a&&(delete e[i],e.deleteTexture(a.tex),e.deleteFramebuffer(a.fbo));let o=e.createTexture(),s=e.createFramebuffer(),c=()=>{o&&e.deleteTexture(o),s&&e.deleteFramebuffer(s)};if(!o||!s)return c(),null;try{if(e.bindTexture(e.TEXTURE_2D,o),e.texImage2D(e.TEXTURE_2D,0,e.RGBA32F,n,r,0,e.RGBA,e.FLOAT,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,s),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,o,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)return c(),null;let t={tex:o,fbo:s,w:n,h:r};return e[i]=t,t}catch{return c(),null}},tu=(e,t,n,r,i,a,o,s,c,l,u,d,f)=>{let p=Y();if(!p)return null;let{gl:m,canvas:h}=p;if(!(e=>gl===null?gl=!!e.getExtension(`EXT_color_buffer_float`):gl)(m))return null;let g=(e=>hl||={toYcbcr:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2 u_sourceRes;
uniform int u_subsampling;

// The plane has its first row at the top, so that the blocks begin there and any
// cut ones are at the bottom, as in a JPEG.
vec4 sourceAt(ivec2 p) {
  p = clamp(p, ivec2(0), ivec2(u_sourceRes) - ivec2(1));
  return texelFetch(u_source, ivec2(p.x, int(u_sourceRes.y) - 1 - p.y), 0);
}

vec3 ycbcr(vec3 rgb01) {
  vec3 rgb = rgb01 * 255.0;
  float Y  = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
  float Cb = 128.0 - 0.168736 * rgb.r - 0.331264 * rgb.g + 0.5 * rgb.b;
  float Cr = 128.0 + 0.5 * rgb.r - 0.418688 * rgb.g - 0.081312 * rgb.b;
  return vec3(Y, Cb, Cr);
}

void main() {
  ivec2 p = ivec2(floor(gl_FragCoord.xy));
  vec4 s = sourceAt(p);
  vec3 current = ycbcr(s.a > 0.0 ? s.rgb : vec3(0.0));
  if (u_subsampling == 0) { fragColor = vec4(current, s.a); return; }
  ivec2 origin = ivec2((p.x / 2) * 2, u_subsampling == 2 ? (p.y / 2) * 2 : p.y);
  vec2 chroma = vec2(0.0);
  int count = u_subsampling == 2 ? 4 : 2;
  for (int dy = 0; dy < 2; dy++) {
    if (u_subsampling == 1 && dy == 1) break;
    for (int dx = 0; dx < 2; dx++) {
      vec4 sampleValue = sourceAt(origin + ivec2(dx, dy));
      chroma += ycbcr(sampleValue.a > 0.0 ? sampleValue.rgb : vec3(0.0)).gb;
    }
  }
  fragColor = vec4(current.r, chroma / float(count), s.a);
}
`,[`u_source`,`u_sourceRes`,`u_subsampling`]),dctRow:W(e,dl,[`u_input`,`u_res`]),dctCol:W(e,fl,[`u_input`,`u_res`]),quant:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
uniform float u_qLumaScale;
uniform float u_qChromaScale;
uniform float u_gridJitter;
uniform float u_corruptBurstChance;
uniform float u_frameSeed;

float lumaQ(int u, int v) {
  // Hard-coded 8×8 standard luma table, indexed by (v, u).
  if (v == 0) { return u == 0 ? 16.0 : u == 1 ? 11.0 : u == 2 ? 10.0 : u == 3 ? 16.0 : u == 4 ? 24.0 : u == 5 ? 40.0 : u == 6 ? 51.0 : 61.0; }
  if (v == 1) { return u == 0 ? 12.0 : u == 1 ? 12.0 : u == 2 ? 14.0 : u == 3 ? 19.0 : u == 4 ? 26.0 : u == 5 ? 58.0 : u == 6 ? 60.0 : 55.0; }
  if (v == 2) { return u == 0 ? 14.0 : u == 1 ? 13.0 : u == 2 ? 16.0 : u == 3 ? 24.0 : u == 4 ? 40.0 : u == 5 ? 57.0 : u == 6 ? 69.0 : 56.0; }
  if (v == 3) { return u == 0 ? 14.0 : u == 1 ? 17.0 : u == 2 ? 22.0 : u == 3 ? 29.0 : u == 4 ? 51.0 : u == 5 ? 87.0 : u == 6 ? 80.0 : 62.0; }
  if (v == 4) { return u == 0 ? 18.0 : u == 1 ? 22.0 : u == 2 ? 37.0 : u == 3 ? 56.0 : u == 4 ? 68.0 : u == 5 ? 109.0: u == 6 ? 103.0: 77.0; }
  if (v == 5) { return u == 0 ? 24.0 : u == 1 ? 35.0 : u == 2 ? 55.0 : u == 3 ? 64.0 : u == 4 ? 81.0 : u == 5 ? 104.0: u == 6 ? 113.0: 92.0; }
  if (v == 6) { return u == 0 ? 49.0 : u == 1 ? 64.0 : u == 2 ? 78.0 : u == 3 ? 87.0 : u == 4 ? 103.0: u == 5 ? 121.0: u == 6 ? 120.0: 101.0; }
               return u == 0 ? 72.0 : u == 1 ? 92.0 : u == 2 ? 95.0 : u == 3 ? 98.0 : u == 4 ? 112.0: u == 5 ? 100.0: u == 6 ? 103.0: 99.0;
}
float chromaQ(int u, int v) {
  if (v == 0) { return u == 0 ? 17.0 : u == 1 ? 18.0 : u == 2 ? 24.0 : u == 3 ? 47.0 : 99.0; }
  if (v == 1) { return u == 0 ? 18.0 : u == 1 ? 21.0 : u == 2 ? 26.0 : u == 3 ? 66.0 : 99.0; }
  if (v == 2) { return u == 0 ? 24.0 : u == 1 ? 26.0 : u == 2 ? 56.0 : 99.0; }
  if (v == 3) { return u == 0 ? 47.0 : u == 1 ? 66.0 : 99.0; }
  return 99.0;
}


float hash1(vec2 p, float seed) {
  return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453);
}

void main() {
  vec2 px = v_uv * u_res;
  int xo = int(floor(px.x));
  int yo = int(floor(px.y));
  int bx = xo / 8;
  int by = yo / 8;
  int u  = xo - bx * 8;
  int v  = yo - by * 8;
  int i  = v * 8 + u;

  // Per-block pseudo-random burst/jitter. Matches the JS behaviour
  // qualitatively; doesn't share the mulberry32 sequence.
  vec2 blockId = vec2(bx, by);
  float r1 = hash1(blockId, u_frameSeed);
  float burst = r1 < u_corruptBurstChance
    ? 1.8 + hash1(blockId + vec2(13.0, 7.0), u_frameSeed) * 4.5
    : 1.0;
  float r2 = hash1(blockId + vec2(31.0, 17.0), u_frameSeed);
  float jitter = clamp(1.0 + (r2 - 0.5) * 2.0 * u_gridJitter, 0.25, 3.0);

  float highFreqPenalty = (i > 10 && burst > 1.0) ? 1.0 + (burst - 1.0) * 0.3 : 1.0;
  float ql = lumaQ(u, v)   * u_qLumaScale   * burst * jitter * highFreqPenalty;
  float qc = chromaQ(u, v) * u_qChromaScale * burst * jitter * highFreqPenalty;
  ql = max(1.0, ql);
  qc = max(1.0, qc);

  vec3 coef = texelFetch(u_input, ivec2(xo, yo), 0).rgb;
  vec3 q = vec3(ql, qc, qc);
  coef = floor(coef / q + 0.5) * q;

  // High-frequency dropout: probabilistic zero-out for burst > 3.
  if (i > 14 && burst > 3.0) {
    float drop = hash1(vec2(xo, yo), u_frameSeed + 97.0);
    if (drop < 0.15) coef = vec3(0.0);
  }

  fragColor = vec4(coef, 1.0);
}
`,[`u_input`,`u_res`,`u_qLumaScale`,`u_qChromaScale`,`u_gridJitter`,`u_corruptBurstChance`,`u_frameSeed`]),idctCol:W(e,pl,[`u_input`,`u_res`]),idctRow:W(e,ml,[`u_input`,`u_res`]),composite:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_plane;   // reconstructed YCbCr in RGB channels
uniform sampler2D u_source;  // original source (for alpha passthrough)
uniform vec2  u_res;
uniform float u_deblock;
uniform float u_ringing;
uniform float u_mosquito;
uniform float u_mosquitoSeed;
uniform int   u_preserveAlpha;

float hash1(vec2 p, float seed) {
  return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453);
}

vec3 sampleP(int x, int y) {
  x = clamp(x, 0, int(u_res.x) - 1);
  y = clamp(y, 0, int(u_res.y) - 1);
  return texelFetch(u_plane, ivec2(x, y), 0).rgb;
}

void main() {
  vec2 px = v_uv * u_res;
  int xo = int(floor(px.x));
  int yo = int(u_res.y) - 1 - int(floor(px.y));

  vec3 c = sampleP(xo, yo);

  // Deblock — soften seams at 8-pixel boundaries when |a-b| < 48.
  // Y uses full deblock strength, Cb/Cr use 0.8×.
  if (u_deblock > 0.0) {
    vec3 blend = vec3(u_deblock, u_deblock * 0.8, u_deblock * 0.8) * 0.5;
    // Horizontal seam — pixel is either just-after (xo%8==0) or just-before.
    int mod8x = xo - (xo / 8) * 8;
    if (mod8x == 0 && xo > 0) {
      vec3 other = sampleP(xo - 1, yo);
      vec3 diff = abs(c - other);
      vec3 mask = step(diff, vec3(48.0));
      vec3 mid = (c + other) * 0.5;
      c = mix(c, c + (mid - c) * blend, mask);
    } else if (mod8x == 7 && xo < int(u_res.x) - 1) {
      vec3 other = sampleP(xo + 1, yo);
      vec3 diff = abs(c - other);
      vec3 mask = step(diff, vec3(48.0));
      vec3 mid = (c + other) * 0.5;
      c = mix(c, c + (mid - c) * blend, mask);
    }
    int mod8y = yo - (yo / 8) * 8;
    if (mod8y == 0 && yo > 0) {
      vec3 other = sampleP(xo, yo - 1);
      vec3 diff = abs(c - other);
      vec3 mask = step(diff, vec3(48.0));
      vec3 mid = (c + other) * 0.5;
      c = mix(c, c + (mid - c) * blend, mask);
    } else if (mod8y == 7 && yo < int(u_res.y) - 1) {
      vec3 other = sampleP(xo, yo + 1);
      vec3 diff = abs(c - other);
      vec3 mask = step(diff, vec3(48.0));
      vec3 mid = (c + other) * 0.5;
      c = mix(c, c + (mid - c) * blend, mask);
    }
  }

  // Ringing — Y-channel Laplacian sharpen.
  if (u_ringing > 0.0 && xo > 0 && yo > 0 && xo < int(u_res.x) - 1 && yo < int(u_res.y) - 1) {
    float yy = c.r;
    float lap = sampleP(xo - 1, yo).r + sampleP(xo + 1, yo).r
              + sampleP(xo, yo - 1).r + sampleP(xo, yo + 1).r - 4.0 * yy;
    c.r = clamp(yy - lap * u_ringing * 0.35, 0.0, 255.0);
  }

  // Mosquito — edge-gated luma/chroma noise.
  if (u_mosquito > 0.0 && xo > 0 && yo > 0 && xo < int(u_res.x) - 1 && yo < int(u_res.y) - 1) {
    float yy = c.r;
    float g = abs(yy - sampleP(xo + 1, yo).r) + abs(yy - sampleP(xo, yo + 1).r);
    if (g > 30.0) {
      float n = (hash1(vec2(xo, yo), u_mosquitoSeed) - 0.5) * u_mosquito * 20.0;
      c.r = clamp(c.r + n, 0.0, 255.0);
      c.g = clamp(c.g + n * 0.8, 0.0, 255.0);
      c.b = clamp(c.b - n * 0.6, 0.0, 255.0);
    }
  }

  // YCbCr → RGB.
  float yv = c.r;
  float cb = c.g - 128.0;
  float cr = c.b - 128.0;
  float r = clamp(yv + 1.402 * cr, 0.0, 255.0);
  float gCh = clamp(yv - 0.344136 * cb - 0.714136 * cr, 0.0, 255.0);
  float b = clamp(yv + 1.772 * cb, 0.0, 255.0);

  float a = u_preserveAlpha == 1 ? texture(u_source, v_uv).a : 1.0;
  fragColor = vec4(r / 255.0, gCh / 255.0, b / 255.0, a);
}
`,[`u_plane`,`u_source`,`u_res`,`u_deblock`,`u_ringing`,`u_mosquito`,`u_mosquitoSeed`,`u_preserveAlpha`])})(m),_=V(m);X(h,t,n);let v=L(m,`jpegArtifact:source`,t,n);T(m,v,e);let y=Math.ceil(t/8)*8,b=Math.ceil(n/8)*8,x=eu(m,`ping`,y,b),S=eu(m,`pong`,y,b);if(!x||!S)return null;let C=e=>({tex:e.tex,fbo:e.fbo,w:y,h:b});return q(m,C(x),y,b,g.toYcbcr,()=>{m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,v.tex),m.uniform1i(g.toYcbcr.uniforms.u_source,0),m.uniform2f(g.toYcbcr.uniforms.u_sourceRes,t,n),m.uniform1i(g.toYcbcr.uniforms.u_subsampling,a===`444`?0:a===`422`?1:2)},_),q(m,C(S),y,b,g.dctRow,()=>{m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,x.tex),m.uniform1i(g.dctRow.uniforms.u_input,0),m.uniform2f(g.dctRow.uniforms.u_res,y,b)},_),q(m,C(x),y,b,g.dctCol,()=>{m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,S.tex),m.uniform1i(g.dctCol.uniforms.u_input,0),m.uniform2f(g.dctCol.uniforms.u_res,y,b)},_),q(m,C(S),y,b,g.quant,()=>{m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,x.tex),m.uniform1i(g.quant.uniforms.u_input,0),m.uniform2f(g.quant.uniforms.u_res,y,b),m.uniform1f(g.quant.uniforms.u_qLumaScale,r),m.uniform1f(g.quant.uniforms.u_qChromaScale,i),m.uniform1f(g.quant.uniforms.u_gridJitter,o),m.uniform1f(g.quant.uniforms.u_corruptBurstChance,s),m.uniform1f(g.quant.uniforms.u_frameSeed,d)},_),q(m,C(x),y,b,g.idctCol,()=>{m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,S.tex),m.uniform1i(g.idctCol.uniforms.u_input,0),m.uniform2f(g.idctCol.uniforms.u_res,y,b)},_),q(m,C(S),y,b,g.idctRow,()=>{m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,x.tex),m.uniform1i(g.idctRow.uniforms.u_input,0),m.uniform2f(g.idctRow.uniforms.u_res,y,b)},_),q(m,null,t,n,g.composite,()=>{m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,S.tex),m.uniform1i(g.composite.uniforms.u_plane,0),m.activeTexture(m.TEXTURE1),m.bindTexture(m.TEXTURE_2D,v.tex),m.uniform1i(g.composite.uniforms.u_source,1),m.uniform2f(g.composite.uniforms.u_res,t,n),m.uniform1f(g.composite.uniforms.u_deblock,c),m.uniform1f(g.composite.uniforms.u_ringing,l),m.uniform1f(g.composite.uniforms.u_mosquito,u),m.uniform1f(g.composite.uniforms.u_mosquitoSeed,d+1),m.uniform1i(g.composite.uniforms.u_preserveAlpha,+!!f)},_),H(h,t,n)};t(()=>{gl=null;let e=ln()?.gl;if(e)for(let t of Object.keys(e))t.startsWith(_l)&&delete e[t]});const nu=e=>{let t=Math.max(1,Math.min(100,Math.round(e))),n=t<50?5e3/t:200-t*2;return Math.max(.01,n/100)},ru=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},iu=e=>typeof e==`object`&&!!e,au={qualityLuma:{type:K,range:[1,100],step:1,default:28,desc:`Luma quantization quality — lower values produce harsher block loss`},qualityChroma:{type:K,range:[1,100],step:1,default:16,desc:`Chroma quantization quality — lower values cause color bleed and smearing`},subsampling:{type:B,default:`420`,options:[{name:`4:4:4 (none)`,value:`444`,desc:`Full color detail.`},{name:`4:2:2`,value:`422`,desc:`Half the color detail across.`},{name:`4:2:0`,value:`420`,desc:`Half the color detail both ways. The most common.`}],desc:`Chroma resolution: full, half-horizontal, or half-horizontal-and-vertical`},blockSize:{type:K,range:[8,64],step:8,default:16,desc:`Macroblock size controlling burst grouping and temporal hold regions`},ringing:{type:K,range:[0,1],step:.01,default:.25,desc:`Sharpened edge overshoot around blocks (ringing)`},mosquito:{type:K,range:[0,1],step:.01,default:.2,desc:`Edge-adjacent chroma/luma noise similar to mosquito artifacts`},gridJitter:{type:K,range:[0,1],step:.01,default:.15,desc:`Per-macroblock quantization jitter for unstable decode grid`},corruptBurstChance:{type:K,range:[0,1],step:.01,default:.12,desc:`Probability that a macroblock enters severe corruption`},deblock:{type:K,range:[0,1],step:.01,default:.08,desc:`Post-pass seam softening across 8x8 boundaries`},temporalHold:{type:K,range:[0,1],step:.01,default:.1,desc:`Hold previous corrupted macroblocks between keyframes (P-frame smear)`},keyframeInterval:{type:K,range:[1,60],step:1,default:12,desc:`Every Nth frame refreshes all macroblocks from current input`},preserveAlpha:{type:P,default:!0,desc:`Preserve source alpha channel`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},Q={qualityLuma:au.qualityLuma.default,qualityChroma:au.qualityChroma.default,subsampling:au.subsampling.default,blockSize:au.blockSize.default,ringing:au.ringing.default,mosquito:au.mosquito.default,gridJitter:au.gridJitter.default,corruptBurstChance:au.corruptBurstChance.default,deblock:au.deblock.default,temporalHold:au.temporalHold.default,keyframeInterval:au.keyframeInterval.default,preserveAlpha:au.preserveAlpha.default,palette:{...au.palette.default,options:{levels:256}}},ou=(e,t=Q)=>{let n=iu(t.palette)?t.palette:Q.palette,r=iu(n.options)?n.options:Q.palette.options,i={...Q,...t,palette:n},a={...Q.palette,...n,options:{...Q.palette?.options||{},...r}},o=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},s=t.quality===void 0?null:o(t.quality,Q.qualityLuma,1,100),c=o(t.qualityLuma??s,Q.qualityLuma,1,100),l=o(t.qualityChroma??s,Q.qualityChroma,1,100),u=i.subsampling===`444`||i.subsampling===`422`?i.subsampling:`420`,d=Math.max(8,Math.round(o(i.blockSize,Q.blockSize,8,64)/8)*8),f=o(i.ringing,Q.ringing,0,1),p=o(i.mosquito,Q.mosquito,0,1),g=o(i.gridJitter,Q.gridJitter,0,1),_=o(i.corruptBurstChance,Q.corruptBurstChance,0,1),v=o(i.deblock,Q.deblock,0,1),y=o(i.temporalHold,Q.temporalHold,0,1),b=Math.max(1,Math.round(o(i.keyframeInterval,Q.keyframeInterval,1,60))),x=i.preserveAlpha!==!1,S=t._prevOutput instanceof Uint8ClampedArray?t._prevOutput:null,C=Number.isFinite(t._frameIndex)?Number(t._frameIndex):0,w=e.width,T=e.height,D=(y??0)>0,O=tu(e,w,T,nu(c),nu(l),u,g,_,v,f,p,C,x);if(!O)return null;let k=!1;try{let e=O.getContext(`2d`,{willReadFrequently:!0}),t=!1,n=!1;if(e){let r=!Z(a),i=D&&S&&S.length===w*T*4;if(r||i){let o=e.getImageData(0,0,w,T).data;if(r&&(h(o,o,w,T,a,!0),t=!0),i&&C%b!==0){let e=ru(C*10007+17);for(let t=0;t<T;t+=d){let n=Math.min(T,t+d);for(let r=0;r<w;r+=d){if(e()>=(y??0))continue;let i=Math.min(w,r+d);for(let e=t;e<n;e++){let t=(e*w+r)*4;for(let e=r;e<i;e++,t+=4)o[t]=S[t]??0,o[t+1]=S[t+1]??0,o[t+2]=S[t+2]??0}}}n=!0}e.putImageData(new ImageData(o,w,T),0,0)}}let r=` sub=${u}`;return m(`JPEG Artifact`,`WebGL2`,`qL=${c} qC=${l} block=${d}${r}${t?`+palettePass`:``}${n?`+hold`:``}`),k=!0,O}finally{k||E(O)}},su=(e,t=Q)=>ou(e,t)??mn(e.width,e.height);var cu=U({history:{prevOutput:!0},name:`JPEG Artifact`,func:(e,t=Q)=>su(e,t),optionTypes:au,options:Q,defaults:Q,requiresGL:!0,description:`Codec-style JPEG degradation with DCT quantization, chroma subsampling, and optional temporal hold corruption`,temporal:!0});const lu=(e,t)=>e[t]??0,uu=Symbol(`mavica-jpeg-codec-unavailable`),du=`FINE`,fu=`STANDARD`,pu=`FIELD`,mu=`FRAME`,hu=`AUTO`,gu=`SOFT_PORTRAIT`,_u=`SPORTS`,ed=`BEACH_SKI`,td=`SUNSET_MOON`,nd=`LANDSCAPE`,rd=`NONE`,id=`PASTEL`,ad=`NEG_ART`,od=`SEPIA`,sd=`AUTO`,cd=`DAYLIGHT`,ld=`TUNGSTEN`,ud=`FLUORESCENT`,dd={captureMode:{type:B,options:[{name:`Field (single interlaced field)`,value:pu},{name:`Frame (combine two fields)`,value:mu}],default:pu,desc:`Field uses one interlaced field resampled to full height; Frame combines two fields and can show combing`},quality:{type:B,options:[{name:`Fine (~72–96 KB/frame)`,value:du},{name:`Standard (~36–48 KB/frame)`,value:fu}],default:fu,desc:`JPEG compression quality preset with floppy-era file-size bias`},sceneMode:{type:B,options:[{name:`Auto`,value:hu},{name:`Soft Portrait`,value:gu},{name:`Sports Lesson`,value:_u},{name:`Beach & Ski`,value:ed},{name:`Sunset & Moon`,value:td},{name:`Landscape`,value:nd}],default:hu,desc:`FD7 Program AE presets affecting tone, color, and clarity bias`},pictureEffect:{type:B,options:[{name:`Off`,value:rd},{name:`Pastel`,value:id},{name:`Neg.Art`,value:ad},{name:`Sepia`,value:od},{name:`B&W`,value:`BW`}],default:rd,desc:`FD7 Picture Effect processing in DSP`},lighting:{type:B,options:[{name:`Auto WB (default)`,value:sd},{name:`Daylight (warm bias)`,value:cd},{name:`Tungsten (strong warm cast)`,value:ld},{name:`Fluorescent (green cast)`,value:ud}],default:sd,desc:`Auto white balance (default) or period-accurate lighting overrides`},flash:{type:P,default:!1,desc:`Simulate built-in flash; frame mode falls back to field capture when flash fires`},flashPower:{type:K,range:[0,2],step:.05,default:1,desc:`Built-in flash output strength`},flashFalloff:{type:K,range:[.8,3],step:.05,default:1.55,desc:`How quickly flash illumination falls off with distance`},flashOffsetX:{type:K,range:[-1,1],step:.01,default:0,desc:`Horizontal flash aim offset (for off-center framing)`},flashOffsetY:{type:K,range:[-1,1],step:.01,default:-.08,desc:`Vertical flash aim offset (slightly above center feels more camera-like)`},smear:{type:P,default:!1,desc:`CCD smear artifact on bright highlights`},nativeVgaOutput:{type:P,label:`Native resolution ceiling`,default:!1,desc:`Limit output to the sensor working size, up to 640×480, instead of rescaling it to a larger input canvas`},frameJitter:{type:B,options:[{name:`Off`,value:`0`},{name:`Low`,value:`1`},{name:`Medium`,value:`2`},{name:`High`,value:`3`}],default:`2`,desc:`In frame mode, odd-field offset strength (camera/subject motion between fields)`}},fd={captureMode:dd.captureMode.default,quality:dd.quality.default,sceneMode:dd.sceneMode.default,pictureEffect:dd.pictureEffect.default,lighting:dd.lighting.default,flash:dd.flash.default,flashPower:dd.flashPower.default,flashFalloff:dd.flashFalloff.default,flashOffsetX:dd.flashOffsetX.default,flashOffsetY:dd.flashOffsetY.default,smear:dd.smear.default,nativeVgaOutput:dd.nativeVgaOutput.default,frameJitter:dd.frameJitter.default},pd={[sd]:[1,1,1],[cd]:[1.03,1,.9],[ld]:[1.1,.97,.72],[ud]:[.96,1.06,.92]},md={[du]:{qualityLuma:52,qualityChroma:44,subsampling:`422`,blockSize:16,ringing:.1,mosquito:.04,gridJitter:.03,corruptBurstChance:.01,deblock:.22,temporalHold:0,keyframeInterval:1,preserveAlpha:!0},[fu]:{qualityLuma:38,qualityChroma:26,subsampling:`420`,blockSize:16,ringing:.18,mosquito:.1,gridJitter:.08,corruptBurstChance:.05,deblock:.15,temporalHold:0,keyframeInterval:1,preserveAlpha:!0}},hd={[du]:{rb:8,g:6},[fu]:{rb:11,g:8}},gd=e=>{let t=0,n=0,r=0,i=0;for(let a=0;a<e.length;a+=4){let o=lu(e,a+3)/255;t+=lu(e,a)*o,n+=lu(e,a+1)*o,r+=lu(e,a+2)*o,i+=o}if(i<=1e-6)return pd[sd];let a=t/i,o=n/i,s=r/i,l=(a+o+s)/3;return[c(.88,1.16,l/Math.max(1,a))*1.015,c(.88,1.16,l/Math.max(1,o))*1.005,c(.88,1.16,l/Math.max(1,s))*.975]},_d=(e,t,n)=>{let r=Math.max(1,Math.floor(Math.min(t,n)/120)),i=0,a=0,o=0,s=0;for(let a=0;a<n-r;a+=r)for(let n=0;n<t-r;n+=r){let c=G(n,a,t),l=G(n+r,a,t),u=G(n,a+r,t),d=.299*lu(e,c)+.587*lu(e,c+1)+.114*lu(e,c+2),f=.299*lu(e,l)+.587*lu(e,l+1)+.114*lu(e,l+2),p=.299*lu(e,u)+.587*lu(e,u+1)+.114*lu(e,u+2);s+=d,i+=Math.abs(d-f)+Math.abs(d-p),o+=1}let l=s/Math.max(1,o);for(let i=0;i<n;i+=r)for(let n=0;n<t;n+=r){let r=G(n,i,t),o=.299*lu(e,r)+.587*lu(e,r+1)+.114*lu(e,r+2)-l;a+=o*o}let u=c(0,1,i/Math.max(1,o)/80),d=c(0,1,Math.sqrt(a/Math.max(1,o))/70);return c(0,1,u*.65+d*.35)},ef=(e,t,n)=>{let r=md[e]||md[du],i=c(0,1,t),a=e===fu?10:7,o=e===fu?14:9,s={...Q,...r,qualityLuma:c(8,95,r.qualityLuma-a*i),qualityChroma:c(6,95,r.qualityChroma-o*i),mosquito:c(0,1,r.mosquito+.08*i),ringing:c(0,1,r.ringing+.06*i)};return n&&(s.qualityLuma=c(8,95,s.qualityLuma+2),s.qualityChroma=c(6,95,s.qualityChroma+1),s.mosquito=c(0,1,s.mosquito-.03)),s};let tf=null;const nf={[hu]:0,[gu]:1,[_u]:2,[ed]:3,[td]:4,[nd]:5},rf={[rd]:0,[id]:1,[ad]:2,[od]:3,BW:4},af=(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g)=>{let _=Y();if(!_)return null;let{gl:v,canvas:y}=_,b=(e=>tf||={pre:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform vec3  u_awb;          // (rMul, gMul, bMul)
uniform int   u_fluorescent;  // 1 = add green flutter noise
uniform float u_seed;

uniform int   u_flash;
uniform float u_flashPower;
uniform float u_flashFalloff;
uniform vec2  u_flashCenter;  // pixel coords
uniform float u_flashMaxR;

uniform int   u_sceneMode;    // 0 AUTO, 1 SOFT_PORTRAIT, 2 SPORTS, 3 BEACH_SKI, 4 SUNSET_MOON, 5 LANDSCAPE
uniform int   u_fx;           // 0 NONE, 1 PASTEL, 2 NEG_ART, 3 SEPIA, 4 BW

float hash2(vec2 p, float s) {
  p = fract(p * vec2(443.897, 441.423) + s);
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

vec4 samplePx(float sx, float sy) {
  float cx = clamp(floor(sx), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy), 0.0, u_res.y - 1.0);
  vec2 uv = vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y);
  vec4 sampleValue = texture(u_source, uv);
  return vec4(sampleValue.rgb * 255.0, sampleValue.a);
}

vec3 processCameraColor(vec3 c, float x, float y) {
  // AWB
  c *= u_awb;
  if (u_fluorescent == 1) {
    c.g += (hash2(vec2(x, y), u_seed + 7.0) - 0.5) * 8.0;
  }

  // Mild saturation (×1.06 around channel mean)
  float grey = (c.r + c.g + c.b) / 3.0;
  c = grey + (c - vec3(grey)) * 1.06;

  // Flash illumination
  if (u_flash == 1) {
    float dx = x - u_flashCenter.x;
    float dy = y - u_flashCenter.y;
    float dist = sqrt(dx * dx + dy * dy) / u_flashMaxR;
    float radial = clamp(1.0 - dist, 0.0, 1.0);
    float illum = u_flashPower * pow(radial, u_flashFalloff);
    float baseGain = 0.74 + illum * 1.35;
    c.r = c.r * baseGain * 1.02;
    c.g = c.g * baseGain;
    c.b = c.b * baseGain * 0.98;
    float lum = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
    float spec = pow(clamp((lum - 120.0) / 135.0, 0.0, 1.0), 2.0) * illum * 125.0;
    c.r += spec;
    c.g += spec;
    c.b += spec * 0.95;
  }

  // Scene mode
  if (u_sceneMode != 0) {
    float lum = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
    if (u_sceneMode == 1) {              // SOFT_PORTRAIT
      c.r = c.r * 1.04 + 6.0;
      c.g = c.g * 1.01 + 3.0;
      c.b = c.b * 0.98 + 1.0;
      float t = lum / 255.0;
      float lift = (0.18 - abs(t - 0.5)) * 24.0;
      c += vec3(lift);
    } else if (u_sceneMode == 2) {       // SPORTS
      c = (c - vec3(128.0)) * 1.08 + vec3(128.0);
    } else if (u_sceneMode == 3) {       // BEACH_SKI
      float hp = lum > 210.0 ? 0.86 : 1.04;
      c.r = c.r * hp * 0.98;
      c.g = c.g * hp * 1.01;
      c.b = c.b * hp * 1.08;
    } else if (u_sceneMode == 4) {       // SUNSET_MOON
      c.r = c.r * 1.12 + 6.0;
      c.g = c.g * 0.98;
      c.b = c.b * 0.86;
      if (lum < 70.0) { c.r += 4.0; c.g += 2.0; }
    } else if (u_sceneMode == 5) {       // LANDSCAPE
      c = (c - vec3(128.0)) * 1.12 + vec3(128.0);
      c.g *= 1.06;
    }
  }

  // Picture effect
  if (u_fx == 1) {                       // PASTEL
    float lum = (c.r + c.g + c.b) / 3.0;
    vec3 boosted = vec3(lum) + (c - vec3(lum)) * 1.18;
    c = floor(boosted / 18.0 + 0.5) * 18.0;
  } else if (u_fx == 2) {                // NEG_ART
    c = vec3(255.0) - c;
  } else if (u_fx == 3) {                // SEPIA
    c = mat3(
      0.393, 0.349, 0.272,
      0.769, 0.686, 0.534,
      0.189, 0.168, 0.131
    ) * c;
  } else if (u_fx == 4) {                // BW
    float y2 = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
    c = vec3(y2);
  }

  // Soul tone: toe/shoulder
  for (int k = 0; k < 3; k++) {
    float v = c[k] / 255.0;
    float toe = v < 0.08 ? v * 0.65 + 0.02 : v;
    float shoulder = toe > 0.78 ? 0.78 + (toe - 0.78) * 0.58 : toe;
    c[k] = clamp(shoulder * 255.0, 0.0, 255.0);
  }

  return c;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec4 self = samplePx(x, y);
  vec4 shifted = samplePx(x - 1.0, y);

  // Finish the per-pixel camera pipeline before the first neighbourhood
  // operation. Chroma delay then converts the signal to coverage-weighted
  // RGB, preventing nearly transparent colour from entering later field and
  // JPEG samples at full strength.
  vec3 selfColor = processCameraColor(self.rgb, x, y);
  vec3 shiftedColor = processCameraColor(shifted.rgb, x - 1.0, y);
  float chromaCoverage = min(shifted.a, self.a);
  vec3 c = vec3(
    shiftedColor.r * chromaCoverage,
    selfColor.g * self.a,
    shiftedColor.b * chromaCoverage
  );
  fragColor = vec4(c / 255.0, self.a);
}
`,[`u_source`,`u_res`,`u_awb`,`u_fluorescent`,`u_seed`,`u_flash`,`u_flashPower`,`u_flashFalloff`,`u_flashCenter`,`u_flashMaxR`,`u_sceneMode`,`u_fx`]),interlace:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_res;
uniform int   u_captureField;   // 1 = FIELD mode, 0 = FRAME mode
uniform float u_jitter;         // frame-mode jitter strength (0..3)
uniform float u_seed;

float hash2(vec2 p, float s) {
  p = fract(p * vec2(443.897, 441.423) + s);
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

vec4 samplePx(float sx, float sy) {
  float cx = clamp(floor(sx), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy), 0.0, u_res.y - 1.0);
  vec2 uv = vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y);
  return texture(u_input, uv);
}

vec3 sampleForCoverage(float sx, float sy, float destinationCoverage) {
  vec4 sampleValue = samplePx(sx, sy);
  float scale = sampleValue.a > 0.0
    ? min(1.0, destinationCoverage / sampleValue.a)
    : 0.0;
  return sampleValue.rgb * scale;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  bool isOdd = mod(y, 2.0) > 0.5;

  if (u_captureField == 1) {
    // FIELD: odd rows become average of their even neighbours.
    if (isOdd) {
      float destinationCoverage = samplePx(x, y).a;
      vec3 a = sampleForCoverage(x, y - 1.0, destinationCoverage);
      vec3 b = sampleForCoverage(x, min(u_res.y - 1.0, y + 1.0), destinationCoverage);
      fragColor = vec4((a + b) * 0.5, destinationCoverage);
    } else {
      fragColor = samplePx(x, y);
    }
  } else {
    // FRAME: odd rows shifted by jitter (simulates second-field motion).
    if (isOdd && u_jitter > 0.0) {
      // floor(value + 0.5) matches JS Math.round, including negative values,
      // and avoids floor's one-sided jitter bias.
      float sx = floor((hash2(vec2(y, 0.0), u_seed + 211.0) - 0.5) * 2.0 * u_jitter + 0.5);
      float sy = floor((hash2(vec2(y, 0.0), u_seed + 223.0) - 0.5) * u_jitter + 0.5);
      float destinationCoverage = samplePx(x, y).a;
      fragColor = vec4(
        sampleForCoverage(x + sx, y + sy, destinationCoverage),
        destinationCoverage
      );
    } else {
      fragColor = samplePx(x, y);
    }
  }
}
`,[`u_input`,`u_res`,`u_captureField`,`u_jitter`,`u_seed`]),soften:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_res;
uniform float u_amount;

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 uv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 mid = texture(u_input, uv);
  if (y < 1.0 || y >= u_res.y - 1.0) {
    fragColor = mid;
    return;
  }
  vec2 uvUp = vec2((x + 0.5) / u_res.x, 1.0 - (y - 1.0 + 0.5) / u_res.y);
  vec2 uvDn = vec2((x + 0.5) / u_res.x, 1.0 - (y + 1.0 + 0.5) / u_res.y);
  vec4 upper = texture(u_input, uvUp);
  vec4 lower = texture(u_input, uvDn);
  float upperScale = upper.a > 0.0 ? min(1.0, mid.a / upper.a) : 0.0;
  float lowerScale = lower.a > 0.0 ? min(1.0, mid.a / lower.a) : 0.0;
  vec3 avg = (upper.rgb * upperScale + lower.rgb * lowerScale) * 0.5;
  fragColor = vec4(mid.rgb * (1.0 - u_amount) + avg * u_amount, mid.a);
}
`,[`u_input`,`u_res`,`u_amount`]),post:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform sampler2D u_alphaSource;
uniform vec2  u_res;
uniform int   u_smear;
uniform float u_smearThreshold;
uniform int   u_flash;
uniform float u_noiseRB;
uniform float u_noiseG;
uniform float u_shadowCut;
uniform float u_clipPoint;
uniform float u_seed;

float hash2(vec2 p, float s) {
  p = fract(p * vec2(443.897, 441.423) + s);
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

vec4 samplePx(float sx, float sy) {
  float cx = clamp(floor(sx), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy), 0.0, u_res.y - 1.0);
  vec2 uv = vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y);
  return vec4(
    texture(u_input, uv).rgb * 255.0,
    texture(u_alphaSource, uv).a
  );
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  vec4 center = samplePx(x, y);
  float outputAlpha = center.a;
  vec3 c = clamp(center.rgb, vec3(0.0), vec3(255.0 * outputAlpha));

  // Smear: for each vertical offset d in ±25, look at the pixel at (x, y+d).
  // If that pixel is above threshold, it projects a smear onto us whose
  // strength is decay^1.5 times 0.85; blend toward white.
  if (u_smear == 1) {
    for (int d = 1; d <= 25; d++) {
      for (int side = 0; side < 2; side++) {
        float yy = side == 0 ? y - float(d) : y + float(d);
        if (yy < 0.0 || yy >= u_res.y) continue;
        vec4 brightSample = samplePx(x, yy);
        vec3 boundedBright = clamp(
          brightSample.rgb,
          vec3(0.0),
          vec3(255.0 * brightSample.a)
        );
        vec3 bright = brightSample.a > 0.0
          ? boundedBright / brightSample.a
          : vec3(0.0);
        float lum = 0.299 * bright.r + 0.587 * bright.g + 0.114 * bright.b;
        if (lum <= u_smearThreshold) continue;
        float decay = 1.0 - pow(float(d) / 25.0, 1.5);
        float blend = decay * 0.85;
        float smearCoverage = min(brightSample.a, outputAlpha);
        vec3 smearedStraight = bright + (vec3(255.0) - bright) * blend;
        vec3 smeared = smearedStraight * smearCoverage;
        c = max(c, smeared);
      }
    }
  }

  // Shadow noise
  vec3 straightForNoise = outputAlpha > 0.0 ? c / outputAlpha : vec3(0.0);
  float lum = 0.299 * straightForNoise.r + 0.587 * straightForNoise.g + 0.114 * straightForNoise.b;
  if (lum < u_shadowCut) {
    float t = (u_shadowCut - lum) / u_shadowCut;
    c.r += (hash2(vec2(x, y), u_seed + 73.0) - 0.5) * 2.0 * u_noiseRB * t * outputAlpha;
    c.g += (hash2(vec2(x, y), u_seed + 89.0) - 0.5) * 2.0 * u_noiseG  * t * outputAlpha;
    c.b += (hash2(vec2(x, y), u_seed + 97.0) - 0.5) * 2.0 * u_noiseRB * t * outputAlpha;
  }

  // Hard highlight clip + shadow crush
  vec3 straight = outputAlpha > 0.0 ? c / outputAlpha : vec3(0.0);
  c = vec3(
    straight.r > u_clipPoint ? 255.0 * outputAlpha : c.r,
    straight.g > u_clipPoint ? 255.0 * outputAlpha : c.g,
    straight.b > u_clipPoint ? 255.0 * outputAlpha : c.b
  );
  float lum2 = 0.299 * straight.r + 0.587 * straight.g + 0.114 * straight.b;
  if (lum2 < 8.0) c = vec3(0.0);

  vec3 bounded = clamp(c, vec3(0.0), vec3(255.0 * outputAlpha));
  vec3 straightOutput = outputAlpha > 0.0
    ? bounded / (255.0 * outputAlpha)
    : vec3(0.0);
  fragColor = vec4(straightOutput, outputAlpha);
}
`,[`u_input`,`u_alphaSource`,`u_res`,`u_smear`,`u_smearThreshold`,`u_flash`,`u_noiseRB`,`u_noiseG`,`u_shadowCut`,`u_clipPoint`,`u_seed`])})(v),x=V(v);X(y,t,n);let S=L(v,`mavicaFd7:source`,t,n);T(v,S,e);let C=L(v,`mavicaFd7:pre`,t,n),w=L(v,`mavicaFd7:interlace`,t,n),E=(g*7919+31337)%1e6*.001,D=t*(.5+Math.max(-1,Math.min(1,c))*.2),O=n*(.45+Math.max(-1,Math.min(1,l))*.2),k=Math.max(t,n)*.9;q(v,C,t,n,b.pre,()=>{v.activeTexture(v.TEXTURE0),v.bindTexture(v.TEXTURE_2D,S.tex),v.uniform1i(b.pre.uniforms.u_source,0),v.uniform2f(b.pre.uniforms.u_res,t,n),v.uniform3f(b.pre.uniforms.u_awb,r[0],r[1],r[2]),v.uniform1i(b.pre.uniforms.u_fluorescent,+!!i),v.uniform1f(b.pre.uniforms.u_seed,E),v.uniform1i(b.pre.uniforms.u_flash,+!!a),v.uniform1f(b.pre.uniforms.u_flashPower,o),v.uniform1f(b.pre.uniforms.u_flashFalloff,s),v.uniform2f(b.pre.uniforms.u_flashCenter,D,O),v.uniform1f(b.pre.uniforms.u_flashMaxR,k),v.uniform1i(b.pre.uniforms.u_sceneMode,nf[u]??0),v.uniform1i(b.pre.uniforms.u_fx,rf[d]??0)},x);let A=(a&&f===mu?pu:f)===pu;q(v,A?w:null,t,n,b.interlace,()=>{v.activeTexture(v.TEXTURE0),v.bindTexture(v.TEXTURE_2D,C.tex),v.uniform1i(b.interlace.uniforms.u_input,0),v.uniform2f(b.interlace.uniforms.u_res,t,n),v.uniform1i(b.interlace.uniforms.u_captureField,+!!A),v.uniform1f(b.interlace.uniforms.u_jitter,Math.max(0,Math.min(3,p))),v.uniform1f(b.interlace.uniforms.u_seed,E)},x),A&&q(v,null,t,n,b.soften,()=>{v.activeTexture(v.TEXTURE0),v.bindTexture(v.TEXTURE_2D,w.tex),v.uniform1i(b.soften.uniforms.u_input,0),v.uniform2f(b.soften.uniforms.u_res,t,n),v.uniform1f(b.soften.uniforms.u_amount,.22)},x);let j=H(y,t,n);return j?oe([j],()=>{let e=j.getContext(`2d`)?.getImageData(0,0,t,n).data,r=e?_d(e,t,n):.5,i=ef(h,r,a),o=ou(j,i);return o?oe(o===j?[]:[o],()=>{X(y,t,n);let e=L(v,`mavicaFd7:postSrc`,t,n);T(v,e,o);let{rb:r,g:i}=hd[h]??hd[du];return q(v,null,t,n,b.post,()=>{v.activeTexture(v.TEXTURE0),v.bindTexture(v.TEXTURE_2D,e.tex),v.uniform1i(b.post.uniforms.u_input,0),v.activeTexture(v.TEXTURE1),v.bindTexture(v.TEXTURE_2D,S.tex),v.uniform1i(b.post.uniforms.u_alphaSource,1),v.uniform2f(b.post.uniforms.u_res,t,n),v.uniform1i(b.post.uniforms.u_smear,+!!m),v.uniform1f(b.post.uniforms.u_smearThreshold,a?245:235),v.uniform1i(b.post.uniforms.u_flash,+!!a),v.uniform1f(b.post.uniforms.u_noiseRB,r),v.uniform1f(b.post.uniforms.u_noiseG,i),v.uniform1f(b.post.uniforms.u_shadowCut,a?42:50),v.uniform1f(b.post.uniforms.u_clipPoint,a?244:248),v.uniform1f(b.post.uniforms.u_seed,E)},x),H(y,t,n)}):uu}):null};var of=U({history:{},name:`Mavica FD7`,func:(e,t=fd)=>{if(!pn())return e;let n={...fd,...t},r={...n,captureMode:pt(n.captureMode,[pu,mu],fd.captureMode),quality:pt(n.quality,[du,fu],fd.quality),sceneMode:pt(n.sceneMode,[hu,gu,_u,ed,td,nd],fd.sceneMode),pictureEffect:pt(n.pictureEffect,[rd,id,ad,od,`BW`],fd.pictureEffect),lighting:pt(n.lighting,[sd,cd,ld,ud],fd.lighting),flash:z(n.flash,fd.flash),flashPower:ie(n.flashPower,fd.flashPower,0,2),flashFalloff:ie(n.flashFalloff,fd.flashFalloff,.8,3),flashOffsetX:ie(n.flashOffsetX,fd.flashOffsetX,-1,1),flashOffsetY:ie(n.flashOffsetY,fd.flashOffsetY,-1,1),smear:z(n.smear,fd.smear),nativeVgaOutput:z(n.nativeVgaOutput,fd.nativeVgaOutput),frameJitter:pt(n.frameJitter,[`0`,`1`,`2`,`3`],fd.frameJitter)},{captureMode:a,quality:o,sceneMode:c,pictureEffect:l,lighting:u,flash:d,flashPower:f,flashFalloff:p,flashOffsetX:h,flashOffsetY:g,smear:_,nativeVgaOutput:v,frameJitter:y}=r;if(!e.getContext(`2d`))return e;let b=e.width,x=e.height,S=b>640||x>480,C=S?640:b,w=S?480:x,T=i(C,w),D=T.getContext(`2d`,{willReadFrequently:!0});return D?oe([T],()=>{D.clearRect(0,0,C,w),S?(D.imageSmoothingEnabled=!0,D.drawImage(e,0,0,C,w)):D.drawImage(e,0,0);let t=D.getImageData(0,0,C,w).data,[n,i,O]=u===sd?gd(t):pd[u]||pd[sd],k=af(T,C,w,[n,i,O],u===ud,!!d,Number(f??1),Number(p??1.55),Number(h??0),Number(g??-.08),c,l,a,Number(y||0),_,o,Number(r._frameIndex||0));return k===uu?mn(v?C:b,v?w:x):k?oe([k],()=>{let t=s(e,!1),n=!1;try{v&&(t.width=C,t.height=w);let r=t.getContext(`2d`);return r?(v?r.drawImage(k,0,0):S?(r.imageSmoothingEnabled=!1,r.drawImage(k,0,0,b,x)):r.drawImage(k,0,0),m(`Mavica FD7`,`WebGL2`,`${o} ${c} ${a}${d?` flash`:``}`),n=!0,t):e}finally{n||E(t)}}):e}):(E(T),e)},options:fd,optionTypes:dd,defaults:fd,description:`Sony MVC-FD7 still-camera proxy with VGA CCD sampling, interlaced field capture, period JPEG budgets, scene modes, and optional flash artifacts`,temporal:!0,requiresGL:!0});let sf=null;const cf=(e,t,n,r,i,a)=>{let o=Y();if(!o)return null;let{gl:s,canvas:c}=o,l=(e=>sf||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;       // original (output) resolution
uniform vec2  u_downRes;   // downscaled resolution
uniform float u_contrast;
uniform float u_exposure;
uniform float u_gain;
uniform float u_bias;
uniform int u_invert;
uniform int u_edgeMode;
uniform float u_edgeEnhance;
uniform vec3 u_kernel;
uniform float u_sensorNoise;
uniform float u_seed;
uniform float u_frame;
uniform float u_ditherStrength;

const vec3 GB_0 = vec3(15.0,  56.0,  15.0);
const vec3 GB_1 = vec3(48.0,  98.0,  48.0);
const vec3 GB_2 = vec3(139.0, 172.0, 15.0);
const vec3 GB_3 = vec3(155.0, 188.0, 15.0);

// The cartridge controller stores three programmable thresholds for every
// position in a 4x4 tile. This ordered default supplies those 16 positions;
// u_ditherStrength blends it toward spatially uniform three-level thresholds.
const float ORDERED_4X4[16] = float[16](
   0.0/16.0,  8.0/16.0,  2.0/16.0, 10.0/16.0,
  12.0/16.0,  4.0/16.0, 14.0/16.0,  6.0/16.0,
   3.0/16.0, 11.0/16.0,  1.0/16.0,  9.0/16.0,
  15.0/16.0,  7.0/16.0, 13.0/16.0,  5.0/16.0
);

float lumaAtDown(float dx, float dy) {
  float cx = clamp(dx, 0.0, u_downRes.x - 1.0);
  float cy = clamp(dy, 0.0, u_downRes.y - 1.0);
  // The source pixel in the middle of the cell.
  float sx = min(u_res.x - 1.0, floor((cx + 0.5) * u_res.x / u_downRes.x));
  float sy = min(u_res.y - 1.0, floor((cy + 0.5) * u_res.y / u_downRes.y));
  vec3 rgb = texture(u_source, vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y)).rgb * 255.0;
  return rgb.r * 0.2126 + rgb.g * 0.7152 + rgb.b * 0.0722;
}

float hash(vec2 p) {
  return fract(sin(dot(p + vec2(u_seed, u_frame * 17.0), vec2(12.9898, 78.233))) * 43758.5453);
}

float sensorAtDown(float dx, float dy) {
  float noise = (hash(vec2(dx, dy)) - 0.5) * u_sensorNoise * 48.0;
  float signal = clamp(lumaAtDown(dx, dy) * u_exposure + noise, 0.0, 255.0);
  return u_invert == 1 ? 255.0 - signal : signal;
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  float dx = floor(min(u_downRes.x - 1.0, jsX * u_downRes.x / u_res.x));
  float dy = floor(min(u_downRes.y - 1.0, jsY * u_downRes.y / u_res.y));

  // Sensor integration/inversion feeds the edge stage. The controller's
  // documented order then applies gain and level before threshold conversion.
  float gray = sensorAtDown(dx, dy);

  if (u_edgeMode > 0 && u_edgeEnhance > 0.0) {
    float horizontal = u_kernel.x * sensorAtDown(dx - 1.0, dy)
      + u_kernel.y * gray + u_kernel.z * sensorAtDown(dx + 1.0, dy);
    float vertical = u_kernel.x * sensorAtDown(dx, dy - 1.0)
      + u_kernel.y * gray + u_kernel.z * sensorAtDown(dx, dy + 1.0);
    float filtered = u_edgeMode == 1 ? horizontal
      : (u_edgeMode == 2 ? vertical : (horizontal + vertical) * 0.5);
    gray = mix(gray, filtered, u_edgeEnhance);
  }

  gray = clamp(128.0 + (gray - 128.0) * u_gain + u_bias * 128.0, 0.0, 255.0);
  gray = clamp(128.0 + (gray - 128.0) * u_contrast, 0.0, 255.0);

  int bx = int(mod(dx, 4.0));
  int by = int(mod(dy, 4.0));
  float ordered = ORDERED_4X4[by * 4 + bx];
  float offset = (ordered - 0.5) * u_ditherStrength * 96.0;
  float threshold0 = 64.0 + offset;
  float threshold1 = 128.0 + offset;
  float threshold2 = 192.0 + offset;

  vec3 palCol;
  if (gray < threshold0)       palCol = GB_0;
  else if (gray < threshold1) palCol = GB_1;
  else if (gray < threshold2) palCol = GB_2;
  else                       palCol = GB_3;

  fragColor = vec4(palCol / 255.0, 1.0);
}
`,[`u_source`,`u_res`,`u_downRes`,`u_contrast`,`u_edgeEnhance`,`u_ditherStrength`,`u_exposure`,`u_gain`,`u_bias`,`u_invert`,`u_edgeMode`,`u_kernel`,`u_sensorNoise`,`u_seed`,`u_frame`])})(s),u=V(s);X(c,t,n);let d=L(s,`gameboyCamera:source`,t,n);return T(s,d,e),q(s,null,t,n,l.prog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,d.tex),s.uniform1i(l.prog.uniforms.u_source,0),s.uniform2f(l.prog.uniforms.u_res,t,n),s.uniform2f(l.prog.uniforms.u_downRes,r,i),s.uniform1f(l.prog.uniforms.u_contrast,a.contrast),s.uniform1f(l.prog.uniforms.u_exposure,a.exposure),s.uniform1f(l.prog.uniforms.u_gain,a.gain),s.uniform1f(l.prog.uniforms.u_bias,a.bias),s.uniform1i(l.prog.uniforms.u_invert,a.invert),s.uniform1i(l.prog.uniforms.u_edgeMode,a.edgeMode),s.uniform1f(l.prog.uniforms.u_edgeEnhance,a.edgeEnhance),s.uniform3f(l.prog.uniforms.u_kernel,a.kernelP,a.kernelM,a.kernelX),s.uniform1f(l.prog.uniforms.u_sensorNoise,a.sensorNoise),s.uniform1f(l.prog.uniforms.u_seed,a.randomSeed),s.uniform1f(l.prog.uniforms.u_frame,a.frame%256),s.uniform1f(l.prog.uniforms.u_ditherStrength,a.ditherStrength)},u),H(c,t,n)},lf=(e,t)=>{let n=Number(e);return Math.max(1,Math.min(30,Number.isFinite(n)?n:t))},uf={resolution:{type:K,range:[64,256],step:1,default:128,desc:`Horizontal sensor sample count; 128 is the M64282FP nominal width`},contrast:{type:K,range:[.5,3],step:.05,default:1.8,desc:`Contrast boost before quantization`},exposure:{type:K,range:[.1,4],step:.05,default:1,desc:`M64282FP C0/C1 electronic exposure time relative to nominal`},gain:{type:K,range:[.25,4],step:.05,default:1,desc:`M64282FP G gain, applied after the edge-processing stage`},bias:{type:K,range:[-1,1],step:.01,default:0,desc:`M64282FP V/O output-level offset, applied after edge processing`},invertSensor:{type:P,default:!1,desc:`M64282FP I register signal inversion`},edgeMode:{type:B,options:[{name:`Horizontal + vertical`,value:`HV`},{name:`Horizontal`,value:`H`},{name:`Vertical`,value:`V`},{name:`Disabled`,value:`OFF`}],default:`HV`,desc:`M64282FP N/VH edge-extraction direction`},edgeEnhance:{type:K,range:[0,2],step:.05,default:.8,desc:`M64282FP E edge-output ratio`},kernelP:{type:K,range:[-2,2],step:.05,default:-.25,desc:`M64282FP P coefficient of the programmable 1-D filter`},kernelM:{type:K,range:[-2,2],step:.05,default:1.5,desc:`M64282FP M center coefficient of the programmable 1-D filter`},kernelX:{type:K,range:[-2,2],step:.05,default:-.25,desc:`M64282FP X coefficient of the programmable 1-D filter`},sensorNoise:{type:K,range:[0,1],step:.01,default:.06,desc:`Frame-varying M64282FP analogue read noise`},randomSeed:{type:K,range:[0,9999],step:1,default:6428,desc:`Deterministic sensor-noise seed`},ditherStrength:{type:K,range:[0,1],step:.01,default:.7,desc:`Strength of the cartridge controller's 4x4, three-threshold matrix`},animSpeed:{type:K,rate:!0,range:[1,30],step:1,default:10,desc:`Preview sensor frame rate`},animate:{type:j,label:`Animate`,toggle:!0,desc:`Advance preview frames`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,lf(r.animSpeed,10))}},palette:{type:J,default:n,desc:`Optional output palette quantization`}},df={resolution:uf.resolution.default,contrast:uf.contrast.default,exposure:uf.exposure.default,gain:uf.gain.default,bias:uf.bias.default,invertSensor:uf.invertSensor.default,edgeMode:uf.edgeMode.default,edgeEnhance:uf.edgeEnhance.default,kernelP:uf.kernelP.default,kernelM:uf.kernelM.default,kernelX:uf.kernelX.default,sensorNoise:uf.sensorNoise.default,randomSeed:uf.randomSeed.default,ditherStrength:uf.ditherStrength.default,animSpeed:uf.animSpeed.default,palette:{...uf.palette.default,options:{levels:256}}},ff=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},pf=e=>{let t=Math.round(ff(e,df.resolution,64,256));return{width:t,height:Math.max(1,Math.round(t*112/128))}};var mf=U({name:`Gameboy Camera`,func:(e,t=df)=>{let n=e.width,r=e.height;if(n<1||r<1)return e;let i=Math.round(ff(t.resolution,df.resolution,64,256)),a=ff(t.contrast,df.contrast,.5,3),o=ff(t.edgeEnhance,df.edgeEnhance,0,2),s=ff(t.ditherStrength,df.ditherStrength,0,1),c=t.palette??df.palette,{width:l,height:u}=pf(i),f=String(t.edgeMode),p=[`OFF`,`H`,`V`,`HV`].includes(f)?f:df.edgeMode,h={OFF:0,H:1,V:2,HV:3}[p]??3,g=cf(e,n,r,l,u,{contrast:a,exposure:ff(t.exposure,df.exposure,.1,4),gain:ff(t.gain,df.gain,.25,4),bias:ff(t.bias,df.bias,-1,1),invert:+(t.invertSensor===!0),edgeMode:h,edgeEnhance:o,kernelP:ff(t.kernelP,df.kernelP,-2,2),kernelM:ff(t.kernelM,df.kernelM,-2,2),kernelX:ff(t.kernelX,df.kernelX,-2,2),sensorNoise:ff(t.sensorNoise,df.sensorNoise,0,1),randomSeed:ff(t.randomSeed,df.randomSeed,0,9999),frame:Math.floor(ff(t._frameIndex,0,0,2**53-1)),ditherStrength:s});if(!g)return e;let _=Z(c),v=_?g:d(g,n,r,c);return m(`Gameboy Camera`,`WebGL2`,`M64282FP ${l}x${u} edge=${p}${_?``:`+palettePass`}`),v??e},options:df,optionTypes:uf,defaults:df,requiresGL:!0,temporal:!0,description:`Mitsubishi M64282FP sensor register model with cartridge four-tone dithering`});const hf=(e,t=0)=>Number.isFinite(e)?e:t,gf=(e,t)=>{let n=Math.max(1,Math.round(hf(t,1)));return(1-(e=>Math.max(0,Math.min(1,hf(e))))(e))*(n-1)},_f=(e,t)=>{let n=hf(e),r=Math.max(.25,Math.abs(hf(t,1))*.5);return Math.exp(-.5*(n/r)**2)},ep=(e,t=0)=>Number.isFinite(e)?e:t,tp=e=>Math.max(0,Math.min(1,ep(e))),np=(e,t)=>{let n=tp(e),r=Math.max(1,Math.min(8,ep(t,1)));return tp(1-Math.exp(-n*r))},rp=(e,t)=>{let n=tp(t),r=tp(e);return Math.min(.25,n*(.018+.19*Math.sqrt(r)))},ip=(e,t,n,r,i)=>{let a=tp(e),o=Math.abs(tp(n)-tp(t)),s=Math.abs(tp(i)-tp(r)),c=Math.abs(a-(tp(t)+tp(n)+tp(r)+tp(i))*.25);return tp(.025+o*.72+s*.18+c*.2)},ap=e=>Math.exp(-1.15*tp(e)),op=(e,t=1)=>{let n=Math.max(1e-6,Math.min(1-1e-6,ep(e,.5))),r=Math.min(3,Math.sqrt(-2*Math.log(1-n))/Math.sqrt(Math.PI/2));return Math.max(0,Math.min(3,1+(r-1)*tp(t)))};let sp=null;const cp=(e,t,n,r,i,a,o,s)=>{let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>sp||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform vec2  u_corner;     // pixel coords of leak source (JS-y)
uniform vec3  u_color;      // 0..255
uniform float u_intensity;
uniform float u_maxDist;

vec3 srgbToLinear(vec3 c) {
  bvec3 cutoff = lessThanEqual(c, vec3(0.04045));
  vec3 low = c / 12.92;
  vec3 high = pow((c + 0.055) / 1.055, vec3(2.4));
  return mix(high, low, cutoff);
}

vec3 linearToSrgb(vec3 c) {
  c = max(c, vec3(0.0));
  bvec3 cutoff = lessThanEqual(c, vec3(0.0031308));
  vec3 low = c * 12.92;
  vec3 high = 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055;
  return mix(high, low, cutoff);
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  vec4 c = texture(u_source, v_uv);
  vec3 srcLinear = srgbToLinear(c.rgb);

  vec2 d = vec2(jsX - u_corner.x, jsY - u_corner.y);
  float dist = length(d);
  float t = max(0.0, 1.0 - dist / u_maxDist);
  float leak = t * t * u_intensity;

  vec3 leakLinear = srgbToLinear(u_color / 255.0);
  vec3 exposed = linearToSrgb(srcLinear + leakLinear * leak);
  fragColor = vec4(floor(clamp(exposed, 0.0, 1.0) * 255.0 + 0.5) / 255.0, c.a);
}
`,[`u_source`,`u_res`,`u_corner`,`u_color`,`u_intensity`,`u_maxDist`])})(l),f=V(l);X(u,t,n);let p=L(l,`lightLeak:source`,t,n);return T(l,p,e),q(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform2f(d.prog.uniforms.u_res,t,n),l.uniform2f(d.prog.uniforms.u_corner,r,i),l.uniform3f(d.prog.uniforms.u_color,a[0],a[1],a[2]),l.uniform1f(d.prog.uniforms.u_intensity,o),l.uniform1f(d.prog.uniforms.u_maxDist,s)},f),H(u,t,n)},lp={TL:`TL`,TR:`TR`,BL:`BL`,BR:`BR`},up={intensity:{type:K,range:[0,1],step:.05,default:.5,desc:`Additional edge exposure applied in linear light`},position:{type:B,options:[{name:`Top-Left`,value:lp.TL},{name:`Top-Right`,value:lp.TR},{name:`Bottom-Left`,value:lp.BL},{name:`Bottom-Right`,value:lp.BR}],default:lp.TR,desc:`Corner where the light leak originates`},color:{type:S,default:[255,120,50],desc:`Spectral color of the leaking light without hidden channel bias`},spread:{type:K,range:[.1,1],step:.05,default:.4,desc:`How far the leak extends into the image`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},dp={intensity:up.intensity.default,position:up.position.default,color:up.color.default,spread:up.spread.default,palette:{...up.palette.default,options:{levels:256}}};var fp=U({name:`Light Leak`,func:(e,t=dp)=>{let{intensity:n=dp.intensity,position:r=dp.position,color:i=dp.color,spread:a=dp.spread,palette:o=dp.palette}=t,s=e.width,c=e.height,l=r===lp.TR||r===lp.BR?Math.max(0,s-1):0,u=r===lp.BL||r===lp.BR?Math.max(0,c-1):0,f=Math.sqrt(s*s+c*c)*a,p=cp(e,s,c,l,u,[i[0],i[1],i[2]],n,f);if(!p)return e;let h=Z(o),g=h?p:d(p,s,c,o);return m(`Light Leak`,`WebGL2`,h?`pos=${r}`:`pos=${r}+palettePass`),g??e},optionTypes:up,options:dp,defaults:dp,description:`Edge-entering film fog modeled as spectrally faithful additional exposure in linear light`,requiresGL:!0});let pp=null;const mp=(e,t,n,r,i,a,o,s,c,l)=>{let u=Y();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>pp||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_density;
uniform float u_dotSize;
uniform float u_burnish;
uniform float u_burrStrength;
uniform float u_plateWear;
uniform vec3 u_inkColor;
uniform vec3 u_paperColor;

vec3 srgbToLinear(vec3 encoded) {
  vec3 low = encoded / 12.92;
  vec3 high = pow((encoded + 0.055) / 1.055, vec3(2.4));
  return mix(low, high, step(vec3(0.04045), encoded));
}

vec3 linearToSrgb(vec3 linear) {
  vec3 low = linear * 12.92;
  vec3 high = 1.055 * pow(max(linear, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
  return mix(low, high, step(vec3(0.0031308), linear));
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float rockerLayer(vec2 pixel, vec2 direction, float scale, float offset) {
  float along = dot(pixel, direction) / scale;
  float tooth = 0.5 + 0.5 * sin(6.2831853 * along + offset
    + 0.35 * sin(along * 1.73 + offset * 2.0));
  return smoothstep(0.18, 0.82, tooth);
}

void main() {
  vec2 texel = 1.0 / u_res;
  vec4 center = texture(u_source, v_uv);
  vec3 structure = srgbToLinear(center.rgb) * 0.4;
  structure += srgbToLinear(texture(u_source, clamp(v_uv + vec2(texel.x, 0.0), texel * 0.5, 1.0 - texel * 0.5)).rgb) * 0.15;
  structure += srgbToLinear(texture(u_source, clamp(v_uv - vec2(texel.x, 0.0), texel * 0.5, 1.0 - texel * 0.5)).rgb) * 0.15;
  structure += srgbToLinear(texture(u_source, clamp(v_uv + vec2(0.0, texel.y), texel * 0.5, 1.0 - texel * 0.5)).rgb) * 0.15;
  structure += srgbToLinear(texture(u_source, clamp(v_uv - vec2(0.0, texel.y), texel * 0.5, 1.0 - texel * 0.5)).rgb) * 0.15;
  // The plate prints a full black, and fully burnished places leave bare paper.
  float luminance = clamp((dot(structure, vec3(0.2126, 0.7152, 0.0722)) - 0.004) / 0.72, 0.0, 1.0);

  float wear = clamp(u_plateWear, 0.0, 1.0);
  float inkCoverage = (1.0 - pow(clamp(luminance, 0.0, 1.0), max(0.05, u_burnish)))
    * clamp(u_density, 0.0, 1.0) * (1.0 - wear * 0.55);

  vec2 pixel = floor(v_uv * u_res);
  float scale = max(1.0, u_dotSize);
  vec2 phaseCell = floor(pixel / (scale * 11.0));
  float phaseA = (hash12(phaseCell + vec2(3.0, 7.0)) - 0.5) * 1.7;
  float phaseB = (hash12(phaseCell + vec2(17.0, 5.0)) - 0.5) * 1.7;
  float rocker = 0.0;
  rocker += rockerLayer(pixel, vec2(1.0, 0.0), scale, 0.31 + phaseA);
  rocker += rockerLayer(pixel, vec2(0.0, 1.0), scale, 1.17 + phaseB);
  rocker += rockerLayer(pixel, vec2(0.7071068, 0.7071068), scale, 2.03 - phaseA);
  rocker += rockerLayer(pixel, vec2(-0.7071068, 0.7071068), scale, 2.89 - phaseB);
  rocker *= 0.25;
  float burrAmplitude = u_burrStrength * (1.0 - wear * 0.75)
    * inkCoverage * (1.0 - inkCoverage * 0.45);
  inkCoverage = clamp(inkCoverage + (rocker - 0.5) * 2.0 * burrAmplitude, 0.0, 1.0);

  vec3 ink = srgbToLinear(clamp(u_inkColor / 255.0, 0.0, 1.0));
  vec3 paper = srgbToLinear(clamp(u_paperColor / 255.0, 0.0, 1.0));
  float paperGrain = (hash12(pixel * 0.37) - 0.5) * 0.025 * (1.0 - inkCoverage);
  vec3 printed = mix(clamp(paper + vec3(paperGrain), 0.0, 1.0), ink, inkCoverage);
  fragColor = vec4(clamp(linearToSrgb(printed), 0.0, 1.0), center.a);
}
`,[`u_source`,`u_res`,`u_density`,`u_dotSize`,`u_burnish`,`u_burrStrength`,`u_plateWear`,`u_inkColor`,`u_paperColor`])})(d),m=V(d);X(f,t,n);let h=L(d,`mezzotint:source`,t,n);return T(d,h,e),q(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.prog.uniforms.u_source,0),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform1f(p.prog.uniforms.u_density,r),d.uniform1f(p.prog.uniforms.u_dotSize,i),d.uniform1f(p.prog.uniforms.u_burnish,a),d.uniform1f(p.prog.uniforms.u_burrStrength,o),d.uniform1f(p.prog.uniforms.u_plateWear,s),d.uniform3f(p.prog.uniforms.u_inkColor,c[0],c[1],c[2]),d.uniform3f(p.prog.uniforms.u_paperColor,l[0],l[1],l[2])},m),H(f,t,n)},hp={density:{type:K,range:[.2,1],step:.01,default:1,desc:`Ink-holding density of the fully rocked plate ground`},dotSize:{type:K,range:[1,8],step:1,default:2,desc:`Scale of the rocker-tooth grain in output pixels`},burnish:{type:K,range:[.4,2],step:.05,default:1.8,desc:`Tonal curve created by scraping and burnishing the dark ground toward paper`},burrStrength:{type:K,range:[0,.5],step:.01,default:.13,desc:`Visibility of the crossed ink-holding rocker burr`},plateWear:{type:K,range:[0,1],step:.05,default:.03,desc:`Flatten the fragile burr as though later impressions were pulled from a worn plate`},inkColor:{type:S,default:[18,16,20],desc:`Intaglio ink color`},paperColor:{type:S,default:[239,232,216],desc:`Damp printmaking paper color`},palette:{type:J,default:n,desc:`Optional output palette quantization`}},gp={density:hp.density.default,dotSize:hp.dotSize.default,burnish:hp.burnish.default,burrStrength:hp.burrStrength.default,plateWear:hp.plateWear.default,inkColor:hp.inkColor.default,paperColor:hp.paperColor.default,palette:{...hp.palette.default,options:{levels:256}}};var _p=U({name:`Mezzotint`,func:(e,t=gp)=>{let{density:n,dotSize:r,burnish:i,burrStrength:a,plateWear:o,inkColor:s,paperColor:c,palette:l}={...gp,...t},u=e.width,f=e.height,p=mp(e,u,f,n,r,i,a,o,s,c);if(!p)return e;let h=Z(l),g=h?p:d(p,u,f,l);return m(`Mezzotint`,`WebGL2`,`density=${n} dotSize=${r}${h?``:`+palettePass`}`),g??e},optionTypes:hp,options:gp,defaults:gp,description:`Dark-ground tonal mezzotint with crossed rocker burr, scraped and burnished light, plate wear, ink, and paper`,requiresGL:!0});const em={blockCount:{type:K,range:[1,50],step:1,default:10,desc:`Number of glitch blocks per frame`},maxBlockSize:{type:K,range:[10,200],step:5,default:60,desc:`Maximum block dimension in pixels`},corruption:{type:K,range:[0,1],step:.05,default:.5,desc:`Intensity of color/offset corruption`},..._e,animSpeed:{type:K,rate:!0,range:[1,30],step:1,default:8,desc:`How often to redraw an animated still`},animate:{type:j,label:`Animate`,toggle:!0,desc:`Start or stop frame-varying block corruption`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||8)}},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},tm={blockCount:em.blockCount.default,maxBlockSize:em.maxBlockSize.default,corruption:em.corruption.default,...v,animSpeed:em.animSpeed.default,palette:{...em.palette.default,options:{levels:256}}};let nm=null;var rm=U({name:`Glitch Blocks`,func:(e,t=tm)=>{let{blockCount:n,maxBlockSize:r,corruption:i,palette:o}=t,c=e.width,l=e.height,u=g(t),p=Math.max(0,Math.min(50,Math.round(n))),h=/* @__PURE__ */ new Float32Array(200),v=/* @__PURE__ */ new Float32Array(200),y=[];for(let e=0;e<p;e++){let t=Math.round(10+u()*(r-10)),n=Math.round(10+u()*(r-10)),a=Math.floor(u()*Math.max(1,c-t)),o=Math.floor(u()*Math.max(1,l-n)),s=Math.floor(u()*Math.max(1,c-t)),d=Math.floor(u()*Math.max(1,l-n)),f=i>0?Math.round((u()-.5)*i*20):0;y.push({srcX:a,srcY:o,dstX:s,dstY:d,bw:t,bh:n,chOff:f}),h[e*4]=s,h[e*4+1]=d,h[e*4+2]=t,h[e*4+3]=n,v[e*4]=a,v[e*4+1]=o,v[e*4+2]=f}if(pn()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:n,canvas:r}=t,i=(e=>nm||={glitch:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_blockCount;
// Pack block data into two vec4 arrays to keep uniform count manageable.
// A: (dstX, dstY, bw, bh);  B: (srcDX, srcDY, chOffX, _)
uniform vec4  u_blockA[50];
uniform vec4  u_blockB[50];
uniform float u_levels;

vec4 samplePx(float sx, float sy) {
  float cx = clamp(floor(sx), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy), 0.0, u_res.y - 1.0);
  return texture(u_source, vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y));
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  vec4 base = samplePx(x, y);
  vec3 rgb = base.rgb;
  float a = base.a;

  int lastHit = -1;
  for (int b = 0; b < 50; b++) {
    if (b >= u_blockCount) break;
    vec4 A = u_blockA[b];
    float dxB = A.x, dyB = A.y, bw = A.z, bh = A.w;
    if (x >= dxB && x < dxB + bw && y >= dyB && y < dyB + bh) {
      lastHit = b;
    }
  }
  if (lastHit >= 0) {
    // GLSL ES 3.00 disallows non-const indexing into uniform arrays in some
    // drivers — walk again to the matching index to read its values.
    vec4 A = vec4(0.0);
    vec4 B = vec4(0.0);
    for (int b = 0; b < 50; b++) {
      if (b == lastHit) { A = u_blockA[b]; B = u_blockB[b]; }
    }
    float dxB = A.x, dyB = A.y;
    float srcDX = B.x, srcDY = B.y, chOff = B.z;
    float lx = x - dxB;
    float ly = y - dyB;
    float sx = srcDX + lx;
    float sy = srcDY + ly;
    vec4 src = samplePx(sx, sy);
    vec4 srcR = samplePx(sx + chOff, sy);
    rgb = vec3(srcR.r, src.g, src.b);
    a = src.a;
  }
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), a);
}
`,[`u_source`,`u_res`,`u_blockCount`,`u_blockA`,`u_blockB`,`u_levels`])})(n),a=V(n);X(r,c,l);let s=L(n,`glitchBlocks:source`,c,l);T(n,s,e),q(n,null,c,l,i.glitch,()=>{n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,s.tex),n.uniform1i(i.glitch.uniforms.u_source,0),n.uniform2f(i.glitch.uniforms.u_res,c,l),n.uniform1i(i.glitch.uniforms.u_blockCount,p),n.uniform4fv(i.glitch.uniforms.u_blockA,h),n.uniform4fv(i.glitch.uniforms.u_blockB,v);let e=Z(o),t=o.options;n.uniform1f(i.glitch.uniforms.u_levels,e?t?.levels??256:256)},a);let u=H(r,c,l);if(u){let e=Z(o),t=e?u:d(u,c,l,o);if(t)return m(`Glitch Blocks`,`WebGL2`,`n=${p}${e?``:`+palettePass`}`),t}}}w(`Glitch Blocks`,!1,`fallback JS`);let b=s(e,!1),x=e.getContext(`2d`),S=b.getContext(`2d`);if(!x||!S)return e;let C=x.getImageData(0,0,c,l).data,E=new Uint8ClampedArray(C.length);E.set(C);for(let e of y){let{srcX:t,srcY:n,dstX:r,dstY:i,bw:a,bh:o,chOff:s}=e;for(let e=0;e<o;e++)for(let o=0;o<a;o++){let a=t+o,u=n+e,d=r+o,f=i+e;if(d<0||d>=c||f<0||f>=l)continue;let p=G(a,u,c),m=G(d,f,c),h=Math.max(0,Math.min(c-1,a+s));E[m]=C[G(h,u,c)],E[m+1]=C[p+1],E[m+2]=C[p+2],E[m+3]=C[p+3]}}for(let e=0;e<l;e++)for(let t=0;t<c;t++){let n=G(t,e,c),r=_(o,f(E[n],E[n+1],E[n+2],E[n+3]),o.options,!1);a(E,n,r[0],r[1],r[2],E[n+3])}return S.putImageData(new ImageData(E,c,l),0,0),b},optionTypes:em,options:tm,defaults:tm,temporal:!0,cacheTick:M});let im=null;const am=(e,t,n,r,i)=>{if(r>10)return null;let a=Y();if(!a)return null;let{gl:o,canvas:s}=a,c=(e=>im||={blur:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
uniform vec2  u_dir;     // (1/W, 0) or (0, 1/H)
uniform int   u_radius;

void main() {
  vec4 acc = vec4(0.0);
  float cnt = 0.0;
  for (int k = -10; k <= 10; k++) {
    if (k < -u_radius || k > u_radius) continue;
    vec2 uv = clamp(v_uv + u_dir * float(k),
                    vec2(0.5) / u_res, vec2(1.0) - vec2(0.5) / u_res);
    acc += texture(u_input, uv);
    cnt += 1.0;
  }
  fragColor = acc / max(1.0, cnt);
}
`,[`u_input`,`u_res`,`u_dir`,`u_radius`]),merge:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_blurred;
uniform float u_strength;

void main() {
  vec4 src = texture(u_source,  v_uv);
  vec4 blr = texture(u_blurred, v_uv);
  vec3 hp = src.rgb - blr.rgb;
  vec3 merged = clamp(src.rgb + hp * u_strength, 0.0, 1.0);
  fragColor = vec4(merged, src.a);
}
`,[`u_source`,`u_blurred`,`u_strength`])})(o),l=V(o);X(s,t,n);let u=L(o,`grainMerge:src`,t,n);T(o,u,e);let d=L(o,`grainMerge:tempH`,t,n),f=L(o,`grainMerge:tempV`,t,n);return q(o,d,t,n,c.blur,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,u.tex),o.uniform1i(c.blur.uniforms.u_input,0),o.uniform2f(c.blur.uniforms.u_res,t,n),o.uniform2f(c.blur.uniforms.u_dir,1/t,0),o.uniform1i(c.blur.uniforms.u_radius,r)},l),q(o,f,t,n,c.blur,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,d.tex),o.uniform1i(c.blur.uniforms.u_input,0),o.uniform2f(c.blur.uniforms.u_res,t,n),o.uniform2f(c.blur.uniforms.u_dir,0,1/n),o.uniform1i(c.blur.uniforms.u_radius,r)},l),q(o,null,t,n,c.merge,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,u.tex),o.uniform1i(c.merge.uniforms.u_source,0),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,f.tex),o.uniform1i(c.merge.uniforms.u_blurred,1),o.uniform1f(c.merge.uniforms.u_strength,i)},l),H(s,t,n)},om={strength:{type:K,range:[0,2],step:.1,default:.5,desc:`Grain merge intensity`},radius:{type:K,range:[1,10],step:1,default:3,desc:`Blur radius for grain extraction`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},sm={strength:om.strength.default,radius:om.radius.default,palette:{...om.palette.default,options:{levels:256}}};var cm=U({name:`Grain Merge`,func:(e,t=sm)=>{let{strength:n,radius:r,palette:i}=t,a=e.width,o=e.height,s=am(e,a,o,r,n);if(!s)return e;let c=Z(i),l=c?s:d(s,a,o,i);return m(`Grain Merge`,`WebGL2`,`r=${r} strength=${n}${c?``:`+palettePass`}`),l??e},optionTypes:om,options:sm,defaults:sm,requiresGL:!0});let lm=null;const um=(e,t,n,r,i,a,o,s,c,l,u,d)=>{let f=Y();if(!f)return null;let{gl:p,canvas:m}=f,h=(e=>lm||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform vec2  u_centre;     // JS-y
uniform vec2  u_imageCentre;
uniform vec3  u_flareColor; // 0..255
uniform float u_intensity;
uniform int   u_ghosts;
uniform float u_bloomRadius;
uniform float u_ghostSpread;
uniform float u_streakStrength;
uniform float u_chromaticSpread;

vec3 srgbToLinear(vec3 encoded) {
  bvec3 cutoff = lessThanEqual(encoded, vec3(0.04045));
  vec3 low = encoded / 12.92;
  vec3 high = pow((encoded + 0.055) / 1.055, vec3(2.4));
  return mix(high, low, cutoff);
}

vec3 linearToSrgb(vec3 linear) {
  linear = max(linear, vec3(0.0));
  bvec3 cutoff = lessThanEqual(linear, vec3(0.0031308));
  vec3 low = linear * 12.92;
  vec3 high = 1.055 * pow(linear, vec3(1.0 / 2.4)) - 0.055;
  return mix(high, low, cutoff);
}

float softRing(float distanceToCenter, float radius, float width) {
  float signedDistance = abs(distanceToCenter - radius) - width;
  float aa = max(fwidth(signedDistance), 0.75);
  return 1.0 - smoothstep(-aa, aa, signedDistance);
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  vec4 source = texture(u_source, v_uv);
  if (u_intensity <= 0.0) {
    fragColor = source;
    return;
  }

  float shortSide = max(1.0, min(u_res.x, u_res.y));
  vec3 flareLinear = srgbToLinear(clamp(u_flareColor / 255.0, 0.0, 1.0));
  vec3 total = srgbToLinear(source.rgb);

  // Soft source bloom, scaled by the short image dimension.
  float bloomR = max(1.0, shortSide * u_bloomRadius);
  vec2 dBloom = vec2(jsX - u_centre.x, jsY - u_centre.y);
  float distBloom = length(dBloom);
  float bloom = exp(-3.2 * pow(distBloom / bloomR, 2.0));
  float core = exp(-18.0 * pow(distBloom / bloomR, 2.0));
  total += flareLinear * (bloom * 0.32 + core * 0.28) * u_intensity;

  // Interreflection ghosts span both sides of the optical centre. Subtly
  // different RGB ring radii imitate lateral chromatic aberration.
  for (int g = 0; g < 6; g++) {
    if (g >= u_ghosts) break;
    float axisPosition = u_ghosts <= 1
      ? 0.0
      : (float(g) + 1.0) / (float(u_ghosts) + 1.0) * 2.0 - 1.0;
    vec2 ghostC = u_imageCentre
      + (u_imageCentre - u_centre) * axisPosition * u_ghostSpread;
    float sequence = float(g) / max(1.0, float(u_ghosts));
    float ghostR = shortSide * (0.035 + sequence * 0.055);
    float ringWidth = max(1.0, ghostR * (0.15 + sequence * 0.05));
    float ghostI = u_intensity * (0.18 / (1.0 + float(g) * 0.42));
    vec2 dG = vec2(jsX - ghostC.x, jsY - ghostC.y);
    float distG = length(dG);
    float shift = ghostR * 0.07 * u_chromaticSpread;
    vec3 rings = vec3(
      softRing(distG, ghostR + shift, ringWidth),
      softRing(distG, ghostR, ringWidth),
      softRing(distG, max(0.0, ghostR - shift), ringWidth)
    );
    float veil = exp(-2.4 * pow(distG / max(1.0, ghostR), 2.0)) * 0.18;
    total += flareLinear * (rings + vec3(veil)) * ghostI;
  }

  // Horizontal anamorphic streak with smooth Gaussian cross-section.
  float streakLength = max(1.0, u_res.x * 0.42);
  float streakHeight = max(1.0, shortSide * 0.008);
  float dyStreak = abs(jsY - u_centre.y);
  float dxStreak = abs(jsX - u_centre.x);
  float streak = exp(-0.5 * pow(dyStreak / streakHeight, 2.0))
    * exp(-4.0 * pow(dxStreak / streakLength, 2.0));
  total += flareLinear * streak * u_intensity * u_streakStrength * 0.42;

  vec3 outRgb = clamp(linearToSrgb(total), 0.0, 1.0);
  fragColor = vec4(floor(outRgb * 255.0 + 0.5) / 255.0, source.a);
}
`,[`u_source`,`u_res`,`u_centre`,`u_imageCentre`,`u_flareColor`,`u_intensity`,`u_ghosts`,`u_bloomRadius`,`u_ghostSpread`,`u_streakStrength`,`u_chromaticSpread`])})(p),g=V(p);X(m,t,n);let _=L(p,`lensFlare:source`,t,n);return T(p,_,e),q(p,null,t,n,h.prog,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,_.tex),p.uniform1i(h.prog.uniforms.u_source,0),p.uniform2f(h.prog.uniforms.u_res,t,n),p.uniform2f(h.prog.uniforms.u_centre,r,i),p.uniform2f(h.prog.uniforms.u_imageCentre,t/2,n/2),p.uniform3f(h.prog.uniforms.u_flareColor,o[0],o[1],o[2]),p.uniform1f(h.prog.uniforms.u_intensity,a),p.uniform1i(h.prog.uniforms.u_ghosts,s|0),p.uniform1f(h.prog.uniforms.u_bloomRadius,c),p.uniform1f(h.prog.uniforms.u_ghostSpread,l),p.uniform1f(h.prog.uniforms.u_streakStrength,u),p.uniform1f(h.prog.uniforms.u_chromaticSpread,d)},g),H(m,t,n)},dm={positionX:{type:K,range:[0,1],step:.01,default:.3,desc:`Horizontal light source position`},positionY:{type:K,range:[0,1],step:.01,default:.3,desc:`Vertical light source position`},intensity:{type:K,range:[0,2],step:.1,default:1,desc:`Overall flare brightness`},bloomRadius:{type:K,range:[.03,.35],step:.01,default:.14,desc:`Bloom radius as a fraction of the image's short side`},flareColor:{type:S,default:[255,200,100],desc:`Tint color of the flare`},ghosts:{type:K,range:[0,6],step:1,default:3,desc:`Number of lens ghost reflections`},ghostSpread:{type:K,range:[0,1.5],step:.05,default:1,desc:`How far ghost reflections span along the optical axis`},streakStrength:{type:K,range:[0,1],step:.05,default:.35,desc:`Brightness of the horizontal anamorphic streak`},chromaticSpread:{type:K,range:[0,1],step:.05,default:.25,desc:`Color separation around ghost reflection edges`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},fm={positionX:dm.positionX.default,positionY:dm.positionY.default,intensity:dm.intensity.default,bloomRadius:dm.bloomRadius.default,flareColor:dm.flareColor.default,ghosts:dm.ghosts.default,ghostSpread:dm.ghostSpread.default,streakStrength:dm.streakStrength.default,chromaticSpread:dm.chromaticSpread.default,palette:{...dm.palette.default,options:{levels:256}}};var pm=U({name:`Lens Flare`,func:(e,t=fm)=>{let n=t.positionX??fm.positionX,r=t.positionY??fm.positionY,i=t.intensity??fm.intensity,a=t.bloomRadius??fm.bloomRadius,o=t.flareColor??fm.flareColor,s=t.ghosts??fm.ghosts,c=t.ghostSpread??fm.ghostSpread,l=t.streakStrength??fm.streakStrength,u=t.chromaticSpread??fm.chromaticSpread,f=t.palette??fm.palette,p=e.width,h=e.height,g=p*n,_=h*r,v=um(e,p,h,g,_,i,[o[0],o[1],o[2]],s,a,c,l,u);if(!v)return e;let y=Z(f),b=y?v:d(v,p,h,f);return m(`Lens Flare`,`WebGL2`,`intensity=${i} ghosts=${s}${y?``:`+palettePass`}`),b??e},optionTypes:dm,options:fm,defaults:fm,description:`Add linear-light bloom, anamorphic streaking, and chromatic optical-axis ghosts`,requiresGL:!0});const mm={radius:{type:K,range:[1,8],step:1,default:2,desc:`Neighborhood radius for median calculation`},threshold:{type:K,range:[0,50],step:1,default:0,desc:`Only replace pixels that differ from the median by more than this, which removes specks and keeps detail. 0 replaces every pixel`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},hm={radius:mm.radius.default,threshold:mm.threshold.default,palette:{...mm.palette.default,options:{levels:256}}};let gm=null;const _m=(e,t,n)=>{let r=Y();if(!r)return t;let{gl:i,canvas:a}=r,{width:o,height:s}=e,{gate:c}=(e=>gm||={gate:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_median;
uniform vec2  u_res;
uniform float u_threshold;   // 0..255

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 src = texture(u_source, suv);
  vec3 s = src.rgb * 255.0;
  vec3 m = texture(u_median, suv).rgb * 255.0;
  vec3 d = abs(s - m);
  // Per channel: outlier (|s-m| > threshold) takes the median, else keeps s.
  vec3 pick = mix(s, m, step(u_threshold + 0.5, d));
  vec3 rgb = clamp(pick / 255.0, 0.0, 1.0);
  fragColor = vec4(rgb, src.a);
}
`,[`u_source`,`u_median`,`u_res`,`u_threshold`])})(i);X(a,o,s);let l=L(i,`medianFilter:gateSource`,o,s),u=L(i,`medianFilter:gateMedian`,o,s);return T(i,l,e),T(i,u,t),E(t),q(i,null,o,s,c,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,l.tex),i.uniform1i(c.uniforms.u_source,0),i.activeTexture(i.TEXTURE1),i.bindTexture(i.TEXTURE_2D,u.tex),i.uniform1i(c.uniforms.u_median,1),i.uniform2f(c.uniforms.u_res,o,s),i.uniform1f(c.uniforms.u_threshold,n)},V(i)),H(a,o,s)};var eh=U({name:`Median Filter`,func:(e,t=hm)=>{let n=ie(t.radius,hm.radius,1,8,!0),r=ie(t.threshold,hm.threshold,0,50),i=t.palette??hm.palette,a=e.width,o=e.height,s=ge(e,a,o,n);if(!s)return e;let c=r>0?_m(e,s,r):s;if(!c)return e;let l=Z(i),u=l?c:d(c,a,o,i);return m(`Median Filter`,`WebGL2`,`r=${n}${l?``:`+palettePass`}`),u??e},optionTypes:mm,options:hm,defaults:hm,requiresGL:!0});let th=null;const nh=(e,t,n,r,i)=>{let a=Y();if(!a)return null;let{gl:o,canvas:s}=a,c=(e=>th||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
uniform int   u_radius;
uniform int   u_isDilate;   // 1 = dilate (max lum), 0 = erode (min lum)

void main() {
  vec4 best = texture(u_input, v_uv);
  float bestLum = u_isDilate == 1 ? -1.0 : 1e9;
  int r = u_radius;
  for (int ky = -10; ky <= 10; ky++) {
    if (ky < -r || ky > r) continue;
    for (int kx = -10; kx <= 10; kx++) {
      if (kx < -r || kx > r) continue;
      if (kx * kx + ky * ky > r * r) continue;
      vec2 off = vec2(float(kx), float(ky)) / u_res;
      vec2 uv = clamp(v_uv + off, vec2(0.5) / u_res, vec2(1.0) - vec2(0.5) / u_res);
      vec4 c = texture(u_input, uv);
      float lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
      if ((u_isDilate == 1 && lum > bestLum) || (u_isDilate == 0 && lum < bestLum)) {
        bestLum = lum;
        best = c;
      }
    }
  }
  fragColor = best;
}
`,[`u_input`,`u_res`,`u_radius`,`u_isDilate`])})(o),l=V(o);X(s,t,n);let u=L(o,`morph:input`,t,n);T(o,u,e);let d=(e,r,a)=>{q(o,r,t,n,c.prog,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,e),o.uniform1i(c.prog.uniforms.u_input,0),o.uniform2f(c.prog.uniforms.u_res,t,n),o.uniform1i(c.prog.uniforms.u_radius,i),o.uniform1i(c.prog.uniforms.u_isDilate,+!!a)},l)};if(r===`DILATE`||r===`ERODE`)d(u.tex,null,r===`DILATE`);else{let e=L(o,`morph:temp`,t,n),i=r===`CLOSE`;d(u.tex,e,i),d(e.tex,null,!i)}return H(s,t,n)},rh={mode:{type:B,options:[{name:`Dilate`,value:`DILATE`,desc:`Grows bright areas.`},{name:`Erode`,value:`ERODE`,desc:`Shrinks bright areas.`},{name:`Open (erode then dilate)`,value:`OPEN`,desc:`Removes small bright specks.`},{name:`Close (dilate then erode)`,value:`CLOSE`,desc:`Fills small dark gaps.`}],default:`DILATE`,desc:`Morphological operation type`},radius:{type:K,range:[1,10],step:1,default:2,desc:`Structuring element radius`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},ih={mode:rh.mode.default,radius:rh.radius.default,palette:{...rh.palette.default,options:{levels:256}}};var ah=U({name:`Dilate / Erode`,func:(e,t=ih)=>{let{mode:n,radius:r,palette:i}=t,a=e.width,o=e.height,s=nh(e,a,o,n,r);if(!s)return e;let c=Z(i),l=c?s:d(s,a,o,i);return m(`Dilate / Erode`,`WebGL2`,`mode=${n} r=${r}${c?``:`+palettePass`}`),l??e},optionTypes:rh,options:ih,defaults:ih,requiresGL:!0});const oh={SOBEL:`SOBEL`,XDOG:`XDOG`,FDOG:`FDOG`},sh={mode:{type:B,options:[{name:`XDoG (default)`,value:oh.XDOG,desc:`Clean manga-style lines.`},{name:`FDoG (flow-aligned)`,value:oh.FDOG,desc:`Smooth strokes that follow the shapes.`},{name:`Sobel (classic)`,value:oh.SOBEL,desc:`Simple edge outlines.`}],default:oh.XDOG,desc:`Edge detection algorithm — XDoG for clean manga lines, FDoG for contour-following strokes, Sobel for the classic look`},sigma:{type:K,range:[.3,5],step:.1,default:.3,desc:`Fine-scale Gaussian sigma — controls line sensitivity (XDoG/FDoG)`},k:{type:K,range:[1.2,6],step:.1,default:4.5,desc:`Ratio between the two Gaussian scales (XDoG/FDoG)`},sharpness:{type:K,range:[1,200],step:1,default:65,desc:`Soft-threshold steepness — higher = crisper binary lines (XDoG/FDoG)`},threshold:{type:K,range:[0,1],step:.01,default:0,desc:`Edge threshold — XDoG/FDoG: ε for tanh gate; Sobel: scaled to 0-100 sensitivity`},flowSamples:{type:K,range:[5,30],step:1,default:15,desc:`How far each stroke is followed, in pixels. Higher joins gaps and drops short marks.`,visibleWhen:e=>e.mode===oh.FDOG},lineWidth:{type:K,range:[.1,5],step:.1,default:1.2,desc:`Dilate lines for thicker strokes`},cleanupRadius:{type:K,range:[0,3],step:1,default:1,desc:`Remove isolated noise pixels`},lineColor:{type:S,default:[0,0,0],desc:`Ink/line color`},bgColor:{type:S,default:[255,255,255],desc:`Background paper color`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},ch={mode:sh.mode.default,sigma:sh.sigma.default,k:sh.k.default,sharpness:sh.sharpness.default,threshold:sh.threshold.default,flowSamples:sh.flowSamples.default,lineWidth:sh.lineWidth.default,cleanupRadius:sh.cleanupRadius.default,lineColor:sh.lineColor.default,bgColor:sh.bgColor.default,palette:{...sh.palette.default,options:{levels:2}}};let lh=null;const uh=e=>{let t=Math.min(30,Math.max(1,Math.ceil(e*3))),n=/* @__PURE__ */ new Float32Array(61),r=0;for(let i=-t;i<=t;i++){let t=Math.exp(-(i*i)/(2*e*e));n[i+30]=t,r+=t}for(let e=-t;e<=t;e++)n[e+30]/=r;return{radius:t,weights:n}},dh=(e,t,n,r,i,a,o,s,c)=>{let{radius:l,weights:u}=uh(c);q(e,i,o,s,n.blur,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,r.tex),e.uniform1i(n.blur.uniforms.u_input,0),e.uniform2f(n.blur.uniforms.u_res,o,s),e.uniform2f(n.blur.uniforms.u_axis,1,0),e.uniform1i(n.blur.uniforms.u_radius,l),e.uniform1fv(n.blur.uniforms.u_weights,u)},t),q(e,a,o,s,n.blur,()=>{e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,i.tex),e.uniform1i(n.blur.uniforms.u_input,0),e.uniform2f(n.blur.uniforms.u_res,o,s),e.uniform2f(n.blur.uniforms.u_axis,0,1),e.uniform1i(n.blur.uniforms.u_radius,l),e.uniform1fv(n.blur.uniforms.u_weights,u)},t)};var fh=U({name:`Line Art`,func:(e,t=ch)=>{let{mode:n,sigma:r,k:i,sharpness:o,threshold:c,flowSamples:l,lineWidth:u,cleanupRadius:p,lineColor:h,bgColor:g,palette:v}=t,y=e.width,b=e.height,x=Math.max(0,u-1),S=Math.ceil(x),E=x+.35;if(pn()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:a,canvas:s}=t,f=(e=>lh||={luma:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
void main() {
  vec4 c = texture(u_source, v_uv);
  fragColor = vec4(0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b, 0.0, 0.0, 1.0);
}
`,[`u_source`]),blur:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
uniform vec2  u_axis;
uniform int   u_radius;
uniform float u_weights[61];
void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x), y = floor(px.y);
  float acc = 0.0;
  for (int k = -u_radius; k <= 30; k++) {
    if (k > u_radius) break;
    float nx = clamp(x + float(k) * u_axis.x, 0.0, u_res.x - 1.0);
    float ny = clamp(y + float(k) * u_axis.y, 0.0, u_res.y - 1.0);
    acc += texture(u_input, vec2((nx + 0.5) / u_res.x, (ny + 0.5) / u_res.y)).r * u_weights[k + 30];
  }
  fragColor = vec4(acc, 0.0, 0.0, 1.0);
}
`,[`u_input`,`u_res`,`u_axis`,`u_radius`,`u_weights`]),xdog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_blurA;
uniform sampler2D u_blurB;
uniform float u_sharpness;
uniform float u_threshold;
void main() {
  float a = texture(u_blurA, v_uv).r;
  float b = texture(u_blurB, v_uv).r;
  float d = a - b;
  float edge = d >= 0.0 ? 1.0 : 1.0 + tanh(u_sharpness * (d + u_threshold));
  fragColor = vec4(clamp(edge, 0.0, 1.0), 0.0, 0.0, 1.0);
}
`,[`u_blurA`,`u_blurB`,`u_sharpness`,`u_threshold`]),sobel:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
uniform float u_threshold;
float lumAt(float x, float y) {
  float cx = clamp(x, 0.0, u_res.x - 1.0);
  float cy = clamp(y, 0.0, u_res.y - 1.0);
  return texture(u_input, vec2((cx+0.5)/u_res.x, (cy+0.5)/u_res.y)).r;
}
void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x), y = floor(px.y);
  float a=lumAt(x-1.0,y-1.0), b=lumAt(x,y-1.0), c=lumAt(x+1.0,y-1.0);
  float d=lumAt(x-1.0,y),                        f=lumAt(x+1.0,y);
  float g=lumAt(x-1.0,y+1.0), h=lumAt(x,y+1.0), iv=lumAt(x+1.0,y+1.0);
  float gx = (c+2.0*f+iv)-(a+2.0*d+g);
  float gy = (g+2.0*h+iv)-(a+2.0*b+c);
  float mag = sqrt(gx*gx+gy*gy) * 255.0;
  fragColor = vec4(mag > u_threshold ? 0.0 : 1.0, 0.0, 0.0, 1.0);
}
`,[`u_input`,`u_res`,`u_threshold`]),tangent:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
float lumAt(float x, float y) {
  return texture(u_input, vec2((clamp(x,0.0,u_res.x-1.0)+0.5)/u_res.x, (clamp(y,0.0,u_res.y-1.0)+0.5)/u_res.y)).r;
}
void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x), y = floor(px.y);
  float a=lumAt(x-1.0,y-1.0), b=lumAt(x,y-1.0), c=lumAt(x+1.0,y-1.0);
  float d=lumAt(x-1.0,y),                        f=lumAt(x+1.0,y);
  float g=lumAt(x-1.0,y+1.0), h=lumAt(x,y+1.0), iv=lumAt(x+1.0,y+1.0);
  float gx = (c+2.0*f+iv)-(a+2.0*d+g);
  float gy = (g+2.0*h+iv)-(a+2.0*b+c);
  float mag = sqrt(gx*gx+gy*gy);
  // Tangent = 90° rotated gradient (perpendicular to edge normal).
  vec2 t = mag > 1e-5 ? vec2(-gy, gx) / mag : vec2(1.0, 0.0);
  // Store tangent (RG) + magnitude (B) for ETF weighting.
  fragColor = vec4(t * 0.5 + 0.5, mag / 4.0, 1.0);
}
`,[`u_input`,`u_res`]),etf:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_tangent;
uniform vec2  u_res;
void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x), y = floor(px.y);
  vec4 self = texture(u_tangent, v_uv);
  vec2 tSelf = self.rg * 2.0 - 1.0;
  float mSelf = self.b;
  vec2 acc = vec2(0.0);
  float wSum = 0.0;
  for (int ky = -2; ky <= 2; ky++) {
    for (int kx = -2; kx <= 2; kx++) {
      float nx = clamp(x + float(kx), 0.0, u_res.x - 1.0);
      float ny = clamp(y + float(ky), 0.0, u_res.y - 1.0);
      vec4 n = texture(u_tangent, vec2((nx+0.5)/u_res.x, (ny+0.5)/u_res.y));
      vec2 tN = n.rg * 2.0 - 1.0;
      float mN = n.b;
      float wd = abs(dot(tSelf, tN));          // direction agreement
      float wm = (0.5 + mN) * (0.5 + mSelf);  // magnitude weighting
      float ws = exp(-float(kx*kx + ky*ky) / 4.0); // spatial falloff
      float w = wd * wm * ws;
      // Flip neighbour tangent if it points opposite to ours so the
      // averaging stays coherent.
      float sign = dot(tSelf, tN) >= 0.0 ? 1.0 : -1.0;
      acc += tN * sign * w;
      wSum += w;
    }
  }
  vec2 tNew = wSum > 1e-6 ? normalize(acc / wSum) : tSelf;
  fragColor = vec4(tNew * 0.5 + 0.5, mSelf, 1.0);
}
`,[`u_tangent`,`u_res`]),normalDog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;    // luminance
uniform sampler2D u_tangent;  // ETF field
uniform vec2  u_res;
uniform float u_sigma;
uniform float u_k;
void main() {
  vec2 px = floor(v_uv * u_res);
  vec2 t = texture(u_tangent, v_uv).rg * 2.0 - 1.0;
  vec2 n = normalize(vec2(-t.y, t.x));
  float wide = u_sigma * u_k;
  int radius = int(min(30.0, ceil(wide * 3.0)));
  float narrowSum = 0.0, narrowW = 0.0, wideSum = 0.0, wideW = 0.0;
  for (int i = -radius; i <= 30; i++) {
    if (i > radius) break;
    float d = float(i);
    vec2 pos = clamp(px + n * d, vec2(0.0), u_res - vec2(1.0));
    float l = texture(u_input, (pos + 0.5) / u_res).r;
    float wn = exp(-(d * d) / (2.0 * u_sigma * u_sigma));
    float ww = exp(-(d * d) / (2.0 * wide * wide));
    narrowSum += l * wn; narrowW += wn;
    wideSum += l * ww; wideW += ww;
  }
  fragColor = vec4(0.5 + 0.5 * (narrowSum / narrowW - wideSum / wideW), 0.0, 0.0, 1.0);
}
`,[`u_input`,`u_tangent`,`u_res`,`u_sigma`,`u_k`]),flowLine:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;    // difference from the pass above
uniform sampler2D u_tangent;  // ETF field
uniform vec2  u_res;
uniform int   u_samples;
uniform float u_sharpness;
uniform float u_threshold;
vec2 tangentAt(vec2 pos) {
  return normalize(texture(u_tangent, (pos + 0.5) / u_res).rg * 2.0 - 1.0);
}
void main() {
  vec2 start = floor(v_uv * u_res);
  float sigma = float(u_samples) / 3.0;
  float acc = texture(u_input, v_uv).r, wSum = 1.0;
  for (int side = -1; side <= 1; side += 2) {
    vec2 pos = start;
    vec2 heading = tangentAt(start) * float(side);
    for (int i = 1; i <= 30; i++) {
      if (i > u_samples) break;
      pos += heading;
      if (any(lessThan(pos, vec2(0.0))) || any(greaterThan(pos, u_res - vec2(1.0)))) break;
      float w = exp(-float(i * i) / (2.0 * sigma * sigma));
      acc += texture(u_input, (pos + 0.5) / u_res).r * w;
      wSum += w;
      vec2 next = tangentAt(pos);
      heading = dot(next, heading) < 0.0 ? -next : next;
    }
  }
  float d = (acc / wSum - 0.5) * 2.0;
  // Half a byte of slack: flat areas are stored as 127 or 128, never 0.5.
  float edge = d >= -1.0 / 255.0 ? 1.0 : 1.0 + tanh(u_sharpness * (d + u_threshold));
  fragColor = vec4(clamp(edge, 0.0, 1.0), 0.0, 0.0, 1.0);
}
`,[`u_input`,`u_tangent`,`u_res`,`u_samples`,`u_sharpness`,`u_threshold`]),dilate:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform vec2  u_res;
uniform int   u_ceilR;
uniform float u_reach;
void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x), y = floor(px.y);
  float minVal = 1.0;
  for (int ky = -4; ky <= 4; ky++) {
    if (ky < -u_ceilR || ky > u_ceilR) continue;
    for (int kx = -4; kx <= 4; kx++) {
      if (kx < -u_ceilR || kx > u_ceilR) continue;
      if (sqrt(float(kx*kx+ky*ky)) > u_reach) continue;
      float nx = clamp(x+float(kx), 0.0, u_res.x-1.0);
      float ny = clamp(y+float(ky), 0.0, u_res.y-1.0);
      minVal = min(minVal, texture(u_input, vec2((nx+0.5)/u_res.x,(ny+0.5)/u_res.y)).r);
    }
  }
  fragColor = vec4(minVal, 0.0, 0.0, 1.0);
}
`,[`u_input`,`u_res`,`u_ceilR`,`u_reach`]),render:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_edges;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_cleanupR;
uniform vec3  u_lineColor;
uniform vec3  u_bgColor;
float edgeAt(float x, float y) {
  return texture(u_edges, vec2((clamp(x,0.0,u_res.x-1.0)+0.5)/u_res.x, (clamp(y,0.0,u_res.y-1.0)+0.5)/u_res.y)).r;
}
void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x), y = floor(px.y);
  float self = edgeAt(x, y);
  bool isLine;
  if (self > 0.5) { isLine = false; }
  else if (u_cleanupR <= 0) { isLine = true; }
  else {
    int nb = 0;
    for (int ky = -3; ky <= 3; ky++) {
      if (ky < -u_cleanupR || ky > u_cleanupR) continue;
      for (int kx = -3; kx <= 3; kx++) {
        if (kx < -u_cleanupR || kx > u_cleanupR) continue;
        if (kx == 0 && ky == 0) continue;
        if (edgeAt(x+float(kx), y+float(ky)) < 0.5) nb++;
      }
    }
    isLine = nb >= 2;
  }
  fragColor = vec4(isLine ? u_lineColor : u_bgColor, texture(u_source, v_uv).a);
}
`,[`u_edges`,`u_source`,`u_res`,`u_cleanupR`,`u_lineColor`,`u_bgColor`])})(a),_=V(a);X(s,y,b);let x=L(a,`lineArt:source`,y,b);T(a,x,e);let C=L(a,`lineArt:luma`,y,b),w=L(a,`lineArt:blurTemp`,y,b),D=L(a,`lineArt:blurA`,y,b),O=L(a,`lineArt:blurB`,y,b),k=L(a,`lineArt:edge`,y,b),A=L(a,`lineArt:dilate`,y,b);if(q(a,C,y,b,f.luma,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,x.tex),a.uniform1i(f.luma.uniforms.u_source,0)},_),n===oh.SOBEL)q(a,k,y,b,f.sobel,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,C.tex),a.uniform1i(f.sobel.uniforms.u_input,0),a.uniform2f(f.sobel.uniforms.u_res,y,b),a.uniform1f(f.sobel.uniforms.u_threshold,c*100)},_);else if(n===oh.FDOG){let e=L(a,`lineArt:tangentA`,y,b),t=L(a,`lineArt:tangentB`,y,b),n=L(a,`lineArt:normalDog`,y,b);q(a,e,y,b,f.tangent,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,C.tex),a.uniform1i(f.tangent.uniforms.u_input,0),a.uniform2f(f.tangent.uniforms.u_res,y,b)},_);let s=e,u=t;for(let e=0;e<3;e++)q(a,u,y,b,f.etf,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,s.tex),a.uniform1i(f.etf.uniforms.u_tangent,0),a.uniform2f(f.etf.uniforms.u_res,y,b)},_),[s,u]=[u,s];let d=s;q(a,n,y,b,f.normalDog,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,C.tex),a.uniform1i(f.normalDog.uniforms.u_input,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,d.tex),a.uniform1i(f.normalDog.uniforms.u_tangent,1),a.uniform2f(f.normalDog.uniforms.u_res,y,b),a.uniform1f(f.normalDog.uniforms.u_sigma,r),a.uniform1f(f.normalDog.uniforms.u_k,i)},_),q(a,k,y,b,f.flowLine,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,n.tex),a.uniform1i(f.flowLine.uniforms.u_input,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,d.tex),a.uniform1i(f.flowLine.uniforms.u_tangent,1),a.uniform2f(f.flowLine.uniforms.u_res,y,b),a.uniform1i(f.flowLine.uniforms.u_samples,Math.max(3,Math.min(30,Math.round(l)))),a.uniform1f(f.flowLine.uniforms.u_sharpness,o),a.uniform1f(f.flowLine.uniforms.u_threshold,c)},_)}else dh(a,_,f,C,w,D,y,b,r),dh(a,_,f,C,w,O,y,b,r*i),q(a,k,y,b,f.xdog,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,D.tex),a.uniform1i(f.xdog.uniforms.u_blurA,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,O.tex),a.uniform1i(f.xdog.uniforms.u_blurB,1),a.uniform1f(f.xdog.uniforms.u_sharpness,o),a.uniform1f(f.xdog.uniforms.u_threshold,c)},_);let j=k;u>1&&(q(a,A,y,b,f.dilate,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,k.tex),a.uniform1i(f.dilate.uniforms.u_input,0),a.uniform2f(f.dilate.uniforms.u_res,y,b),a.uniform1i(f.dilate.uniforms.u_ceilR,Math.min(4,S)),a.uniform1f(f.dilate.uniforms.u_reach,E)},_),j=A),q(a,null,y,b,f.render,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,j.tex),a.uniform1i(f.render.uniforms.u_edges,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,x.tex),a.uniform1i(f.render.uniforms.u_source,1),a.uniform2f(f.render.uniforms.u_res,y,b),a.uniform1i(f.render.uniforms.u_cleanupR,Math.min(3,Math.max(0,Math.round(p)))),a.uniform3f(f.render.uniforms.u_lineColor,h[0]/255,h[1]/255,h[2]/255),a.uniform3f(f.render.uniforms.u_bgColor,g[0]/255,g[1]/255,g[2]/255)},_);let M=H(s,y,b);if(M){let e=Z(v),t=e?M:d(M,y,b,v);if(t)return m(`Line Art`,`WebGL2`,`${n} σ=${r}${n===oh.FDOG?` flow`:``}${e?``:`+palettePass`}`),t}}}w(`Line Art`,!1,`fallback JS`);let D=s(e,!1),O=e.getContext(`2d`),k=D.getContext(`2d`);if(!O||!k)return e;let A=O.getImageData(0,0,y,b).data,j=C(A,y,b),M=new Float32Array(y*b);for(let e=0;e<j.length;e++)M[e]=j[e]/255;let N=(e,t)=>{let n=Math.min(30,Math.max(1,Math.ceil(t*3))),r=new Float32Array(n*2+1),i=0;for(let e=-n;e<=n;e++)r[e+n]=Math.exp(-(e*e)/(2*t*t)),i+=r[e+n];for(let e=0;e<r.length;e++)r[e]/=i;let a=new Float32Array(y*b);for(let t=0;t<b;t++)for(let i=0;i<y;i++){let o=0;for(let a=-n;a<=n;a++)o+=e[t*y+Math.max(0,Math.min(y-1,i+a))]*r[a+n];a[t*y+i]=o}let o=new Float32Array(y*b);for(let e=0;e<b;e++)for(let t=0;t<y;t++){let i=0;for(let o=-n;o<=n;o++)i+=a[Math.max(0,Math.min(b-1,e+o))*y+t]*r[o+n];o[e*y+t]=i}return o},P;if(n===oh.SOBEL){let e=c*100;P=new Float32Array(y*b);for(let t=0;t<b;t++)for(let n=0;n<y;n++){let r=(e,r)=>M[Math.max(0,Math.min(b-1,t+r))*y+Math.max(0,Math.min(y-1,n+e))],i=r(1,-1)+2*r(1,0)+r(1,1)-r(-1,-1)-2*r(-1,0)-r(-1,1),a=r(-1,1)+2*r(0,1)+r(1,1)-r(-1,-1)-2*r(0,-1)-r(1,-1),o=Math.sqrt(i*i+a*a)*255;P[t*y+n]=o>e?0:1}}else{let e=N(M,r),t=N(M,r*i);P=new Float32Array(y*b);for(let n=0;n<y*b;n++){let r=e[n]-t[n];P[n]=r>=0?1:Math.max(0,Math.min(1,1+Math.tanh(o*(r+c))))}}let F=P;if(u>1){F=new Float32Array(y*b);for(let e=0;e<b;e++)for(let t=0;t<y;t++){let n=1;for(let r=-S;r<=S;r++)for(let i=-S;i<=S;i++)Math.hypot(i,r)>E||(n=Math.min(n,P[Math.max(0,Math.min(b-1,e+r))*y+Math.max(0,Math.min(y-1,t+i))]));F[e*y+t]=n}}if(p>0){let e=new Float32Array(y*b);for(let t=0;t<b;t++)for(let n=0;n<y;n++){if(F[t*y+n]>.5){e[t*y+n]=1;continue}let r=0;for(let e=-p;e<=p;e++)for(let i=-p;i<=p;i++)(i!==0||e!==0)&&F[Math.max(0,Math.min(b-1,t+e))*y+Math.max(0,Math.min(y-1,n+i))]<.5&&r++;e[t*y+n]=r>=2?0:1}F=e}let I=new Uint8ClampedArray(A.length);for(let e=0;e<b;e++)for(let t=0;t<y;t++){let n=G(t,e,y),r=F[e*y+t]<.5?h:g,i=_(v,f(r[0],r[1],r[2],255),v.options,!1);a(I,n,i[0],i[1],i[2],A[n+3])}return k.putImageData(new ImageData(I,y,b),0,0),D},optionTypes:sh,options:ch,defaults:ch});let ph=null;const mh=(e,t,n,r,i,a,o,s,c)=>{let l=Y();if(!l)return null;let{gl:u,canvas:d}=l,f=(e=>ph||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_intensity;
uniform float u_falseColor;
uniform float u_foliageResponse;
uniform float u_skySuppression;
uniform float u_contrast;
uniform float u_grain;

vec3 srgbToLinear(vec3 encoded) {
  vec3 low = encoded / 12.92;
  vec3 high = pow((encoded + 0.055) / 1.055, vec3(2.4));
  return mix(low, high, step(vec3(0.04045), encoded));
}

vec3 linearToSrgb(vec3 linear) {
  vec3 low = linear * 12.92;
  vec3 high = 1.055 * pow(max(linear, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
  return mix(low, high, step(vec3(0.0031308), linear));
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 src = srgbToLinear(c.rgb);
  float luma = dot(src, vec3(0.2126, 0.7152, 0.0722));
  float greenExcess = max(0.0, src.g - (src.r + src.b) * 0.5);
  float skyLikelihood = smoothstep(0.02, 0.3, src.b - max(src.r, src.g));
  float estimatedNir = clamp(
    luma * 0.6 + src.r * 0.25 + src.g * 0.15
      + greenExcess * 1.4 * max(0.0, u_foliageResponse),
    0.0, 1.0
  );
  estimatedNir *= 1.0 - skyLikelihood * clamp(u_skySuppression, 0.0, 1.0);

  vec3 monochrome = vec3(estimatedNir);
  vec3 colorInfrared = vec3(estimatedNir, src.r, src.g);
  vec3 film = mix(monochrome, colorInfrared, clamp(u_falseColor, 0.0, 1.0));
  // Contrast and grain act on density, near enough the encoded value. In linear
  // light the pivot of a half is a bright tone, and all shadows would go black.
  film = linearToSrgb(film);
  film = clamp((film - vec3(0.5)) * u_contrast + vec3(0.5), 0.0, 1.0);

  vec2 pixel = floor(v_uv * u_res);
  float densityGrain = (hash12(pixel) + hash12(pixel * 1.731 + 19.17) - 1.0) * u_grain;
  film = srgbToLinear(clamp(film + vec3(densityGrain), 0.0, 1.0));
  vec3 blended = mix(src, film, clamp(u_intensity, 0.0, 1.0));
  fragColor = vec4(clamp(linearToSrgb(blended), 0.0, 1.0), c.a);
}
`,[`u_source`,`u_res`,`u_intensity`,`u_falseColor`,`u_foliageResponse`,`u_skySuppression`,`u_contrast`,`u_grain`])})(u),p=V(u);X(d,t,n);let m=L(u,`infrared:source`,t,n);return T(u,m,e),q(u,null,t,n,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.prog.uniforms.u_source,0),u.uniform2f(f.prog.uniforms.u_res,t,n),u.uniform1f(f.prog.uniforms.u_intensity,r),u.uniform1f(f.prog.uniforms.u_falseColor,i),u.uniform1f(f.prog.uniforms.u_foliageResponse,a),u.uniform1f(f.prog.uniforms.u_skySuppression,o),u.uniform1f(f.prog.uniforms.u_contrast,s),u.uniform1f(f.prog.uniforms.u_grain,c)},p),H(d,t,n)},hh={intensity:{type:K,range:[0,1],step:.05,default:.9,desc:`Blend from the visible source into the estimated infrared rendering`},falseColor:{type:K,range:[0,1],step:.05,default:.85,desc:`Blend from monochrome Wood effect into Aerochrome-style NIR/red/green channel mapping`},foliageResponse:{type:K,range:[0,2],step:.05,default:1,desc:`How strongly visible green-excess materials contribute to the estimated near-infrared band`},skySuppression:{type:K,range:[0,1],step:.05,default:.65,desc:`Darken blue-dominant sky proxies in the estimated near-infrared band`},contrast:{type:K,range:[.5,2],step:.05,default:1.15,desc:`Film-density contrast applied after infrared channel mapping`},grain:{type:K,range:[0,.12],step:.005,default:.015,desc:`Fine deterministic film-density grain`},palette:{type:J,default:n,desc:`Optional output palette quantization`}},gh={intensity:hh.intensity.default,falseColor:hh.falseColor.default,foliageResponse:hh.foliageResponse.default,skySuppression:hh.skySuppression.default,contrast:hh.contrast.default,grain:hh.grain.default,palette:{...hh.palette.default,options:{levels:256}}};var _h=U({name:`Infrared`,func:(e,t=gh)=>{let{intensity:n,falseColor:r,foliageResponse:i,skySuppression:a,contrast:o,grain:s,palette:c}={...gh,...t},l=e.width,u=e.height,f=mh(e,l,u,n,r,i,a,o,s);if(!f)return e;let p=Z(c),h=p?f:d(f,l,u,c);return m(`Infrared`,`WebGL2`,`intensity=${n}${p?``:`+palettePass`}`),h??e},optionTypes:hh,options:gh,defaults:gh,description:`Estimated visible-RGB infrared film response with monochrome Wood effect and Aerochrome-style channel mapping`,requiresGL:!0});let eg=null;const tg={STRIPE:0,PENTILE:1,DIAMOND:2},ng=(e,t,n,r,i,a,o,s)=>{let c=tg[i];if(c===void 0)return null;let l=Y();if(!l)return null;let{gl:u,canvas:d}=l,f=(e=>eg||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_pixelSize;
uniform int   u_layout;       // 0 STRIPE, 1 PENTILE, 2 DIAMOND
uniform float u_brightness;
uniform float u_gapDarkness;
uniform float u_levels;

float diamondDistance(vec2 p, vec2 center) {
  return abs(p.x - center.x) + abs(p.y - center.y);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  // JS-y space to match the CPU reference.
  float y = u_res.y - 1.0 - floor(px.y);

  float halfP = floor(u_pixelSize / 2.0);

  // Sample the cell-centre source pixel.
  float gx = floor(x / u_pixelSize) * u_pixelSize + halfP;
  float gy = floor(y / u_pixelSize) * u_pixelSize + halfP;
  gx = min(u_res.x - 1.0, gx);
  gy = min(u_res.y - 1.0, gy);
  vec4 cellSample = texture(u_source, vec2((gx + 0.5) / u_res.x, 1.0 - (gy + 0.5) / u_res.y));
  vec3 src = cellSample.rgb * cellSample.a * 255.0;

  vec2 local = vec2(mod(x, u_pixelSize), mod(y, u_pixelSize)) / u_pixelSize;
  float cellX = floor(x / u_pixelSize);
  float cellY = floor(y / u_pixelSize);
  float matrix = 0.12 * (1.0 - u_gapDarkness);
  float alpha = texture(u_source, vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y)).a;

  vec3 rgb = vec3(0.0);
  if (u_layout == 0) {
    float stripe = local.x * 3.0;
    float withinStripe = fract(stripe);
    bool matrixGap = local.y < 0.06 || local.y > 0.94 || withinStripe < 0.06 || withinStripe > 0.94;
    if (matrixGap) rgb = vec3(matrix * 255.0);
    else if (stripe < 1.0) rgb.r = src.r * u_brightness;
    else if (stripe < 2.0) rgb.g = src.g * u_brightness;
    else rgb.b = src.b * u_brightness;
  } else if (u_layout == 1) {
    bool matrixGap = local.x < 0.06 || local.x > 0.94 || local.y < 0.06 || local.y > 0.94
      || abs(local.x - 0.5) < 0.05;
    if (matrixGap) rgb = vec3(matrix * 255.0);
    else if (local.x >= 0.5) rgb.g = src.g * u_brightness;
    else if (mod(cellX + cellY, 2.0) < 0.5) rgb.r = src.r * u_brightness;
    else rgb.b = src.b * u_brightness;
  } else {
    if (diamondDistance(local, vec2(0.5, 0.25)) <= 0.18
        || diamondDistance(local, vec2(0.5, 0.75)) <= 0.18) {
      rgb.g = src.g * u_brightness;
    } else if (diamondDistance(local, vec2(0.25, 0.5)) <= 0.22) {
      rgb.r = src.r * u_brightness;
    } else if (diamondDistance(local, vec2(0.75, 0.5)) <= 0.22) {
      rgb.b = src.b * u_brightness;
    } else {
      rgb = vec3(matrix * 255.0);
    }
  }

  rgb = clamp(rgb, 0.0, 255.0) / 255.0;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, alpha);
}
`,[`u_source`,`u_res`,`u_pixelSize`,`u_layout`,`u_brightness`,`u_gapDarkness`,`u_levels`])})(u),p=V(u);X(d,t,n);let m=L(u,`lcdDisplay:source`,t,n);return T(u,m,e),q(u,null,t,n,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.prog.uniforms.u_source,0),u.uniform2f(f.prog.uniforms.u_res,t,n),u.uniform1f(f.prog.uniforms.u_pixelSize,r),u.uniform1i(f.prog.uniforms.u_layout,c),u.uniform1f(f.prog.uniforms.u_brightness,a),u.uniform1f(f.prog.uniforms.u_gapDarkness,o),u.uniform1f(f.prog.uniforms.u_levels,s)},p),H(d,t,n)},rg={STRIPE:`STRIPE`,PENTILE:`PENTILE`,DIAMOND:`DIAMOND`},ig={pixelSize:{type:K,range:[4,24],step:1,default:9,desc:`Logical pixel-cell size in output pixels`},subpixelLayout:{type:B,options:[{name:`RGB Stripe`,value:rg.STRIPE},{name:`PenTile`,value:rg.PENTILE},{name:`Diamond`,value:rg.DIAMOND}],default:rg.STRIPE,desc:`Emitter topology: equal RGB stripes, shared-chroma RGBG, or diamond-shaped RGBG`},brightness:{type:K,range:[.5,2],step:.05,default:1.6,desc:`Emitting-subpixel brightness multiplier`},gapDarkness:{type:K,range:[0,1],step:.05,default:.65,desc:`Black-matrix darkness between emitting subpixels`},palette:{type:J,default:n,desc:`Optional final palette mapping after subpixel rendering`}},ag={pixelSize:ig.pixelSize.default,subpixelLayout:ig.subpixelLayout.default,brightness:ig.brightness.default,gapDarkness:ig.gapDarkness.default,palette:{...ig.palette.default,options:{levels:256}}};var og=U({name:`LCD Display`,func:(e,t=ag)=>{let n={...ag,...t},{pixelSize:r,subpixelLayout:i,brightness:a,gapDarkness:o,palette:s}={...n,pixelSize:ie(n.pixelSize,ag.pixelSize,4,24,!0),subpixelLayout:pt(n.subpixelLayout,[rg.STRIPE,rg.PENTILE,rg.DIAMOND],ag.subpixelLayout),brightness:ie(n.brightness,ag.brightness,.5,2),gapDarkness:ie(n.gapDarkness,ag.gapDarkness,0,1),palette:mt(n.palette,ag.palette)},c=e.width,l=e.height,u=s?.options,f=s?.name===`nearest`,p=f?u?.levels??256:256,h=ng(e,c,l,r,i,a,o,p);if(!h)return e;let g=f?h:d(h,c,l,s);return m(`LCD Display`,`WebGL2`,`layout=${i}${f?` levels=${p}`:`+palettePass`}`),g??e},optionTypes:ig,options:ag,defaults:ag,description:`Magnified display-emitter proxy with equal RGB stripe, shared-chroma PenTile RGBG, and diamond-shaped RGBG layouts`,requiresGL:!0});let sg=null;const cg=(e,t,n,r,i,a,o,s,c,l)=>{let u=Y();if(!u)return null;let{gl:d,canvas:f}=u,p=(e=>sg||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_stripWidth;
uniform float u_cosA;
uniform float u_sinA;
uniform float u_viewAngle;
uniform int   u_viewCount;
uniform float u_parallax;
uniform float u_crosstalk;
uniform float u_lensStrength;

vec4 samplePx(vec2 sourcePx) {
  vec2 p = clamp(sourcePx, vec2(0.0), u_res - vec2(1.0));
  // Keep the normalized coordinate and Y flip before selecting a texel.
  // Hardware nearest sampling can otherwise round across a view boundary.
  vec2 uv = vec2((p.x + 0.5) / u_res.x, 1.0 - (p.y + 0.5) / u_res.y);
  ivec2 at = ivec2(clamp(uv, 0.0, 1.0) * u_res);
  return texelFetch(u_source, clamp(at, ivec2(0), ivec2(u_res) - 1), 0);
}

float viewPosition(float slot) {
  return slot / max(float(u_viewCount - 1), 1.0) * 2.0 - 1.0;
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  vec2 sourcePx = vec2(jsX, jsY);
  vec2 lensNormal = vec2(u_cosA, u_sinA);
  float projection = dot(sourcePx, lensNormal);
  float lensPhase = fract(projection / max(u_stripWidth, 1.0));
  float viewPhase = fract(lensPhase + u_viewAngle * 0.5);
  float slot = min(float(u_viewCount - 1), floor(viewPhase * float(u_viewCount)));

  vec4 center = samplePx(sourcePx);
  float depth = 0.2126 * center.r + 0.7152 * center.g + 0.0722 * center.b;
  float depthScale = 0.25 + depth * 0.75;
  float offset = viewPosition(slot) * u_parallax * depthScale;
  vec3 selected = samplePx(sourcePx + lensNormal * offset).rgb;

  float previousSlot = max(0.0, slot - 1.0);
  float nextSlot = min(float(u_viewCount - 1), slot + 1.0);
  vec3 neighbours = 0.5 * (
    samplePx(sourcePx + lensNormal * viewPosition(previousSlot) * u_parallax * depthScale).rgb +
    samplePx(sourcePx + lensNormal * viewPosition(nextSlot) * u_parallax * depthScale).rgb
  );
  vec3 interlaced = mix(selected, neighbours, u_crosstalk);

  float lensX = lensPhase * 2.0 - 1.0;
  float centerHighlight = pow(max(0.0, 1.0 - lensX * lensX), 12.0);
  float transmission = 1.0 - u_lensStrength * 0.16 * lensX * lensX
    + u_lensStrength * 0.05 * centerHighlight;
  fragColor = vec4(clamp(interlaced * transmission, 0.0, 1.0), center.a);
}
`,[`u_source`,`u_res`,`u_stripWidth`,`u_cosA`,`u_sinA`,`u_viewAngle`,`u_viewCount`,`u_parallax`,`u_crosstalk`,`u_lensStrength`])})(d),m=V(d);X(f,t,n);let h=L(d,`lenticular:source`,t,n);return T(d,h,e),q(d,null,t,n,p.prog,()=>{d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,h.tex),d.uniform1i(p.prog.uniforms.u_source,0),d.uniform2f(p.prog.uniforms.u_res,t,n),d.uniform1f(p.prog.uniforms.u_stripWidth,r),d.uniform1f(p.prog.uniforms.u_cosA,Math.cos(i)),d.uniform1f(p.prog.uniforms.u_sinA,Math.sin(i)),d.uniform1f(p.prog.uniforms.u_viewAngle,Math.max(-1,Math.min(1,a))),d.uniform1i(p.prog.uniforms.u_viewCount,Math.max(2,Math.min(12,Math.round(o)))),d.uniform1f(p.prog.uniforms.u_parallax,Math.max(0,Math.min(24,s))),d.uniform1f(p.prog.uniforms.u_crosstalk,Math.max(0,Math.min(.5,c))),d.uniform1f(p.prog.uniforms.u_lensStrength,Math.max(0,Math.min(1,l)))},m),H(f,t,n)},lg={stripWidth:{type:K,range:[6,48],step:1,default:18,desc:`Lenticule pitch in output pixels`},angle:{type:K,range:[0,180],step:1,default:0,desc:`Orientation of the parallel cylindrical lenses`},viewAngle:{type:K,range:[-1,1],step:.01,default:0,desc:`Normalized viewing angle through the lens sheet`},viewCount:{type:K,range:[2,12],step:1,default:6,desc:`Synthetic source views interlaced beneath each lenticule`},parallax:{type:K,range:[0,24],step:.5,default:6,desc:`Maximum source displacement between synthetic views`},crosstalk:{type:K,range:[0,.5],step:.01,default:.12,desc:`Leakage from the neighboring interlaced views`},lensStrength:{type:K,range:[0,1],step:.01,default:.3,desc:`Cylindrical lens transmission and highlight strength`},palette:{type:J,default:n,desc:`Optional final palette mapping after the lens-sheet simulation`}},ug={stripWidth:lg.stripWidth.default,angle:lg.angle.default,viewAngle:lg.viewAngle.default,viewCount:lg.viewCount.default,parallax:lg.parallax.default,crosstalk:lg.crosstalk.default,lensStrength:lg.lensStrength.default,palette:{...lg.palette.default,options:{levels:256}}};var dg=U({name:`Lenticular`,func:(e,t=ug)=>{let{stripWidth:n,angle:r,viewAngle:i,viewCount:a,parallax:o,crosstalk:s,lensStrength:c,palette:l}={...ug,...t},u=e.width,f=e.height,p=r*Math.PI/180,h=cg(e,u,f,n,p,i,a,o,s,c);if(!h)return e;let g=Z(l),_=g?h:d(h,u,f,l);return m(`Lenticular`,`WebGL2`,`pitch=${n} views=${a} angle=${i}${g?``:`+palettePass`}`),_??e},optionTypes:lg,options:ug,defaults:ug,description:`Single-image lenticular-sheet proxy with synthetic interlaced views, viewing-angle selection, cylindrical transmission, and crosstalk`,requiresGL:!0});const fg={tearOffset:{type:K,range:[0,100],step:1,default:20,desc:`Horizontal shift of torn scan lines`},tearPosition:{type:K,range:[0,1],step:.01,default:.5,desc:`Vertical position of the tear`},fieldShift:{type:K,range:[0,20],step:1,default:3,desc:`Interlace field displacement`},animSpeed:{type:K,rate:!0,range:[1,30],step:1,default:12,desc:`Preview animation frame rate`},animate:{type:j,label:`Animate`,toggle:!0,desc:`Start or stop frame-varying interlace tearing`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)}},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},pg={tearOffset:fg.tearOffset.default,tearPosition:fg.tearPosition.default,fieldShift:fg.fieldShift.default,animSpeed:fg.animSpeed.default,palette:{...fg.palette.default,options:{levels:256}}};let mg=null;const hg=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}};var gg=U({name:`Interlace Tear`,func:(e,t=pg)=>{let{tearOffset:n,tearPosition:r,fieldShift:i,palette:o}=t,c=t._frameIndex||0,l=e.width,u=e.height,p=Math.round(u*r);if(pn()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:r,canvas:a}=t,s=(e=>mg||={tear:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_tearOffset;
uniform float u_tearY;
uniform float u_fieldShift;
uniform float u_seed;
uniform float u_levels;

float hash1(float n) {
  return fract(sin(n * 12.9898 + u_seed) * 43758.5453);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float isOdd = mod(y, 2.0);
  float baseShift = isOdd == 1.0 ? u_fieldShift : 0.0;

  float tearShift = 0.0;
  if (y > u_tearY) {
    tearShift = u_tearOffset + floor(hash1(y) * u_tearOffset * 0.3);
  } else if (abs(y - u_tearY) < 5.0) {
    float fade = 1.0 - abs(y - u_tearY) / 5.0;
    tearShift = floor(u_tearOffset * fade + hash1(y + 7.0) * 10.0);
  }

  float totalShift = baseShift + tearShift;
  float srcX = mod(x - totalShift, u_res.x);
  if (srcX < 0.0) srcX += u_res.x;

  vec2 suv = vec2((floor(srcX) + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 c = texture(u_source, suv);
  vec3 rgb = c.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), c.a);
}
`,[`u_source`,`u_res`,`u_tearOffset`,`u_tearY`,`u_fieldShift`,`u_seed`,`u_levels`])})(r),f=V(r);X(a,l,u);let h=L(r,`interlaceTear:source`,l,u);T(r,h,e),q(r,null,l,u,s.tear,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,h.tex),r.uniform1i(s.tear.uniforms.u_source,0),r.uniform2f(s.tear.uniforms.u_res,l,u),r.uniform1f(s.tear.uniforms.u_tearOffset,n),r.uniform1f(s.tear.uniforms.u_tearY,p),r.uniform1f(s.tear.uniforms.u_fieldShift,i),r.uniform1f(s.tear.uniforms.u_seed,(c*7919+31337)%1e6*.001);let e=Z(o),t=o.options;r.uniform1f(s.tear.uniforms.u_levels,e?t?.levels??256:256)},f);let g=H(a,l,u);if(g){let e=Z(o),t=e?g:d(g,l,u,o);if(t)return m(`Interlace Tear`,`WebGL2`,`tearOff=${n}${e?``:`+palettePass`}`),t}}}w(`Interlace Tear`,!1,`fallback JS`);let h=s(e,!1),g=e.getContext(`2d`),v=h.getContext(`2d`);if(!g||!v)return e;let y=g.getImageData(0,0,l,u).data,b=new Uint8ClampedArray(y.length),x=hg(c*7919+31337);for(let e=0;e<u;e++){let t=e%2==1?i:0,r=0;e>p?r=n+Math.round(x()*n*.3):Math.abs(e-p)<5&&(r=Math.round(n*(1-Math.abs(e-p)/5)+x()*10));let s=t+r;for(let t=0;t<l;t++){let n=((t-s)%l+l)%l,r=G(n,e,l),i=G(t,e,l),c=_(o,f(y[r],y[r+1],y[r+2],y[r+3]),o.options,!1);a(b,i,c[0],c[1],c[2],y[r+3])}}return v.putImageData(new ImageData(b,l,u),0,0),h},optionTypes:fg,options:pg,defaults:pg,temporal:!0});const _g={tileSize:{type:K,range:[4,40],step:1,default:12,desc:`Tile size in pixels`},groutWidth:{type:K,range:[1,6],step:1,default:2,desc:`Gap between tiles`},groutColor:{type:S,default:[60,55,50],desc:`Grout/mortar color`},jitter:{type:K,range:[0,1],step:.05,default:.2,label:`Brightness variation`,desc:`Per-tile brightness variation`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},e_={tileSize:_g.tileSize.default,groutWidth:_g.groutWidth.default,groutColor:_g.groutColor.default,jitter:_g.jitter.default,palette:{..._g.palette.default,options:{levels:256}}};let t_=null;const n_=(e,t,n,r)=>{let i=typeof e==`number`?e:NaN;return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))},r_=(e,t)=>{let n=Math.imul(e,1664525)+Math.imul(t,0x3c6ef35f)+42>>>0;return n=(n^n>>>16)>>>0,n=Math.imul(n,0x85ebca77)>>>0,((n=(n^n>>>13)>>>0)&0xffffff)/16777216};var i_=U({name:`Mosaic Tile`,func:(e,t=e_)=>{let n=Math.round(n_(t.tileSize,e_.tileSize,4,40)),r=Math.round(n_(t.groutWidth,e_.groutWidth,1,6)),i=((e,t)=>Array.isArray(e)&&e.length>=3&&e.slice(0,3).every(e=>typeof e==`number`&&Number.isFinite(e))?e.slice(0,3).map(e=>Math.max(0,Math.min(255,e))):t)(t.groutColor,e_.groutColor),a=n_(t.jitter,e_.jitter,0,1),o=t.palette??e_.palette,c=e.width,l=e.height,u=n+r,f=e.getContext(`2d`,{willReadFrequently:!0});if(!f)return e;let p=f.getImageData(0,0,c,l).data,h=Math.ceil(c/u),g=Math.ceil(l/u),_=s(e,!1);_.width=h,_.height=g;let v=_.getContext(`2d`);if(!v)return e;let y=v.createImageData(h,g);for(let e=0;e<g;e++)for(let t=0;t<h;t++){let r=t*u,i=e*u,o=Math.min(c,r+n),s=Math.min(l,i+n),d=0,f=0,m=0,g=0;for(let e=i;e<s;e++)for(let t=r;t<o;t++){let n=G(t,e,c),r=p[n+3]/255;d+=p[n]/255*r,f+=p[n+1]/255*r,m+=p[n+2]/255*r,g+=r}if(g>1e-5?(d/=g,f/=g,m/=g):(d=0,f=0,m=0),a>0){let n=(r_(t,e)-.5)*a*(40/255);d=Math.max(0,Math.min(1,d+n)),f=Math.max(0,Math.min(1,f+n)),m=Math.max(0,Math.min(1,m+n))}let _=(e*h+t)*4;y.data[_]=Math.round(d*255),y.data[_+1]=Math.round(f*255),y.data[_+2]=Math.round(m*255),y.data[_+3]=255}if(v.putImageData(y,0,0),pn()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:r,canvas:a}=t,s=(e=>t_||={mt:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_tiles;
uniform vec2  u_res;
uniform vec2  u_tileGridRes;
uniform float u_tileSize;
uniform float u_cellSize;
uniform vec3  u_groutColor;

vec4 samplePx(float sx, float sy) {
  float cx = clamp(floor(sx), 0.0, u_res.x - 1.0);
  float cy = clamp(floor(sy), 0.0, u_res.y - 1.0);
  return texture(u_source, vec2((cx + 0.5) / u_res.x, 1.0 - (cy + 0.5) / u_res.y));
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float cellX = floor(x / u_cellSize);
  float cellY = floor(y / u_cellSize);
  float localX = x - cellX * u_cellSize;
  float localY = y - cellY * u_cellSize;
  vec4 source = samplePx(x, y);

  // Grout zone: pixels past tileSize within the cell.
  if (localX >= u_tileSize || localY >= u_tileSize) {
    fragColor = vec4(u_groutColor, source.a);
    return;
  }

  vec2 tileUv = vec2((cellX + 0.5) / u_tileGridRes.x, 1.0 - (cellY + 0.5) / u_tileGridRes.y);
  vec3 rgb = texture(u_tiles, tileUv).rgb;
  fragColor = vec4(rgb, source.a);
}
`,[`u_source`,`u_tiles`,`u_res`,`u_tileGridRes`,`u_tileSize`,`u_cellSize`,`u_groutColor`])})(r),f=V(r);X(a,c,l);let p=L(r,`mosaicTile:source`,c,l),v=L(r,`mosaicTile:tiles`,h,g);T(r,p,e),T(r,v,_),q(r,null,c,l,s.mt,()=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,p.tex),r.uniform1i(s.mt.uniforms.u_source,0),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,v.tex),r.uniform1i(s.mt.uniforms.u_tiles,1),r.uniform2f(s.mt.uniforms.u_res,c,l),r.uniform2f(s.mt.uniforms.u_tileGridRes,h,g),r.uniform1f(s.mt.uniforms.u_tileSize,n),r.uniform1f(s.mt.uniforms.u_cellSize,u),r.uniform3f(s.mt.uniforms.u_groutColor,i[0]/255,i[1]/255,i[2]/255)},f);let y=H(a,c,l);if(y){let e=Z(o),t=e?y:d(y,c,l,o);if(t)return m(`Mosaic Tile`,`WebGL2`,`size=${n}${e?``:`+palettePass`}`),t}}}w(`Mosaic Tile`,!1,`fallback JS`);let b=s(e,!1),x=b.getContext(`2d`);if(!x)return e;let S=new Uint8ClampedArray(p.length);for(let e=0;e<l;e+=u)for(let t=0;t<c;t+=u){let r=(Math.floor(e/u)*h+Math.floor(t/u))*4,a=y.data[r],o=y.data[r+1],s=y.data[r+2];for(let r=0;r<u&&e+r<l;r++)for(let l=0;l<u&&t+l<c;l++){let u=G(t+l,e+r,c);l>=n||r>=n?(S[u]=i[0],S[u+1]=i[1],S[u+2]=i[2]):(S[u]=a,S[u+1]=o,S[u+2]=s),S[u+3]=p[u+3]}}return x.putImageData(new ImageData(S,c,l),0,0),Z(o)?b:d(b,c,l,o)??b},optionTypes:_g,options:e_,defaults:e_});let a_=null;const o_=(e,t,n)=>{let r=t.length,i=r*n,a=new Uint8Array(i*n);for(let e=0;e<r;e++){let r=t[e];for(let t=0;t<n;t++)for(let o=0;o<n;o++)a[t*i+(e*n+o)]=r[t*n+o]}let o=e.createTexture();e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,o);let s=e.getParameter(e.UNPACK_FLIP_Y_WEBGL);return e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,e.R8,i,n,0,e.RED,e.UNSIGNED_BYTE,a),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,s),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),o},s_=(e,t,n,r,i)=>{let a=e.createTexture();e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,a);let o=e.getParameter(e.UNPACK_FLIP_Y_WEBGL);return e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.texImage2D(e.TEXTURE_2D,0,e.RGBA32F,r,i,0,e.RGBA,e.FLOAT,n),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),a},c_=(e,t,n,r)=>{let i=Y();if(!i)return null;let{gl:a,canvas:o}=i,s=(e=>a_||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_atlas;     // charCount glyphs side by side, R channel alpha
uniform sampler2D u_laneInfo;  // laneCount × 1: (centerPx, widthPx, _, _)
uniform sampler2D u_cellData;  // laneCount × rows: (charIdx, transformMode, illum, glyphScale)
uniform vec2  u_res;
uniform float u_laneCount;
uniform float u_laneOrigin;  // where lane 0 would be without jitter, px
uniform float u_laneSpacing; // px
uniform float u_laneReach;   // farthest a glyph gets from there, px
uniform int   u_rowReach;    // 1 if glyphs are taller than their row
uniform float u_rows;
uniform float u_charH;
uniform float u_charCount;
uniform float u_bitmapCellSize;
uniform float u_sourceInfluence;
uniform int   u_classicGreen;

// Match the CPU code's flip-mode table, which is a 6-way pick of
// identity, mirror-x, mirror-y, rotate-180, rotate-90-cw, rotate-90-ccw.
vec2 applyTransform(vec2 src, float last, int mode) {
  vec2 t = src;
  if (mode == 1) t.x = last - src.x;
  else if (mode == 2) t.y = last - src.y;
  else if (mode == 3) { t.x = last - src.x; t.y = last - src.y; }
  else if (mode == 4) { t.x = src.y; t.y = last - src.x; }
  else if (mode == 5) { t.x = last - src.y; t.y = src.x; }
  return t;
}

float sampleAtlas(float charIdx, vec2 src) {
  float atlasW = u_charCount * u_bitmapCellSize;
  float atlasH = u_bitmapCellSize;
  float ax = charIdx * u_bitmapCellSize + src.x;
  float ay = src.y;
  // Atlas isn't flipped on upload (we build it with plain texImage2D),
  // so sample directly.
  vec2 uv = vec2((ax + 0.5) / atlasW, (ay + 0.5) / atlasH);
  return texture(u_atlas, uv).r;
}

vec4 laneAt(float lane) {
  return texture(u_laneInfo, vec2((lane + 0.5) / u_laneCount, 0.5));
}

vec4 cellAt(float lane, float row) {
  return texture(u_cellData, vec2((lane + 0.5) / u_laneCount, (row + 0.5) / u_rows));
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float ownRow = floor(y / u_charH);

  vec3 bgColor = vec3(0.0, 2.0 / 255.0, 0.0);
  vec3 bestColor = bgColor;
  float bestLumSum = bgColor.r * 255.0 + bgColor.g * 255.0 + bgColor.b * 255.0;

  vec3 srcRGB = texture(u_source, vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y)).rgb;
  float srcLum = 0.2126 * srcRGB.r + 0.7152 * srcRGB.g + 0.0722 * srcRGB.b;
  float effectiveLum = srcLum * u_sourceInfluence + (1.0 - u_sourceInfluence);

  // Only the lanes whose glyphs can reach this pixel.
  float firstLane = max(0.0, ceil((x - u_laneReach - u_laneOrigin) / u_laneSpacing));
  float lastLane = min(u_laneCount - 1.0, floor((x + u_laneReach - u_laneOrigin) / u_laneSpacing));
  for (int i = 0; i < 128; i++) {
    float lane = firstLane + float(i);
    if (lane > lastLane) break;
    vec4 li = laneAt(lane);
    float centerPx = li.r;
    float baseWidth = li.g;

    for (int below = -u_rowReach; below <= u_rowReach; below++) {
    float row = ownRow + float(below);
    if (row < 0.0 || row >= u_rows) continue;
    vec4 cd = cellAt(lane, row);
    float charIdx = cd.r;
    float transformMode = cd.g;
    float illum = cd.b;
    float glyphScale = cd.a;
    if (illum < 0.01) continue;

    float glyphW = max(2.0, floor(baseWidth * glyphScale + 0.5));
    float glyphH = max(2.0, floor(u_charH * glyphScale + 0.5));
    float cellX = floor(centerPx - glyphW * 0.5 + 0.5);
    float glyphY = floor(row * u_charH + (u_charH - glyphH) * 0.5 + 0.5);

    if (x < cellX || x >= cellX + glyphW) continue;
    if (y < glyphY || y >= glyphY + glyphH) continue;

    float dx = x - cellX;
    float dy = y - glyphY;
    float srcX = min(u_bitmapCellSize - 1.0, floor(dx / glyphW * u_bitmapCellSize));
    float srcY = min(u_bitmapCellSize - 1.0, floor(dy / glyphH * u_bitmapCellSize));
    vec2 tsrc = applyTransform(vec2(srcX, srcY), u_bitmapCellSize - 1.0, int(transformMode));
    float alpha = sampleAtlas(charIdx, tsrc);
    if (alpha < 0.05) continue;

    float brightness = min(1.0, effectiveLum * min(illum, 1.0) * alpha);
    if (brightness < 0.01) continue;

    bool isHead = illum > 1.2;
    bool isNearHead = illum > 0.9 && !isHead;

    vec3 c;
    if (u_classicGreen == 1) {
      if (isHead) {
        float v = floor(brightness * 255.0 + 0.5);
        c = vec3(floor(v * 0.70 + 0.5), v, floor(v * 0.46 + 0.5));
      } else if (isNearHead) {
        float v = floor(brightness * 230.0 + 0.5);
        c = vec3(floor(v * 0.05 + 0.5), v, floor(v * 0.05 + 0.5));
      } else {
        float v = floor(brightness * 180.0 + 0.5);
        c = vec3(floor(v * 0.05 + 0.5), v, floor(v * 0.05 + 0.5));
      }
    } else {
      float srcR = srcRGB.r * 255.0;
      float srcG = srcRGB.g * 255.0;
      float srcB = srcRGB.b * 255.0;
      float mx = max(max(srcR, srcG), srcB);
      float scale = brightness * 230.0 / max(1.0, mx);
      c = vec3(floor(srcR * scale + 0.5), floor(srcG * scale + 0.5), floor(srcB * scale + 0.5));
      if (isHead) {
        float headLum = floor(brightness * 230.0 + 0.5);
        c = floor(c * 0.3 + vec3(headLum) * 0.7 + 0.5);
      }
    }

    c = clamp(c, vec3(0.0), vec3(255.0));
    if (c.r < 3.0 && c.g < 3.0 && c.b < 3.0) continue;
    float newLum = c.r + c.g + c.b;
    if (newLum > bestLumSum) {
      bestLumSum = newLum;
      bestColor = c / 255.0;
    }
    }
  }

  fragColor = vec4(bestColor, 1.0);
}
`,[`u_source`,`u_atlas`,`u_laneInfo`,`u_cellData`,`u_res`,`u_laneCount`,`u_laneOrigin`,`u_laneSpacing`,`u_laneReach`,`u_rowReach`,`u_rows`,`u_charH`,`u_charCount`,`u_bitmapCellSize`,`u_sourceInfluence`,`u_classicGreen`])})(a),c=V(a);X(o,t,n);let l=L(a,`matrixRain:source`,t,n);T(a,l,e);let u=o_(a,r.charBitmaps,r.bitmapCellSize),d=s_(a,2,r.laneInfo,r.laneCount,1),f=s_(a,3,r.cellData,r.laneCount,r.rows),p=r.laneSpacing||1,m=0;for(let e=0;e<r.laneCount;e++){let t=r.laneInfo[e*4],n=r.laneInfo[e*4+1]*r.largestGlyph/2,i=Math.abs(t-(r.laneOrigin+e*p));m=Math.max(m,i+n+2)}q(a,null,t,n,s.prog,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.tex),a.uniform1i(s.prog.uniforms.u_source,0),a.activeTexture(a.TEXTURE1),a.bindTexture(a.TEXTURE_2D,u),a.uniform1i(s.prog.uniforms.u_atlas,1),a.activeTexture(a.TEXTURE2),a.bindTexture(a.TEXTURE_2D,d),a.uniform1i(s.prog.uniforms.u_laneInfo,2),a.activeTexture(a.TEXTURE3),a.bindTexture(a.TEXTURE_2D,f),a.uniform1i(s.prog.uniforms.u_cellData,3),a.uniform2f(s.prog.uniforms.u_res,t,n),a.uniform1f(s.prog.uniforms.u_laneCount,r.laneCount),a.uniform1f(s.prog.uniforms.u_laneOrigin,r.laneOrigin),a.uniform1f(s.prog.uniforms.u_laneSpacing,p),a.uniform1f(s.prog.uniforms.u_laneReach,m),a.uniform1i(s.prog.uniforms.u_rowReach,+(r.largestGlyph>1)),a.uniform1f(s.prog.uniforms.u_rows,r.rows),a.uniform1f(s.prog.uniforms.u_charH,r.charH),a.uniform1f(s.prog.uniforms.u_charCount,r.charBitmaps.length),a.uniform1f(s.prog.uniforms.u_bitmapCellSize,r.bitmapCellSize),a.uniform1f(s.prog.uniforms.u_sourceInfluence,r.sourceInfluence),a.uniform1i(s.prog.uniforms.u_classicGreen,+!!r.classicGreen)},c);let h=H(o,t,n);return a.deleteTexture(u),a.deleteTexture(d),a.deleteTexture(f),h};t(()=>{a_=null});const l_={GATE:`GATE`,TRIGGER_DROPS:`TRIGGER_DROPS`},u_=`CUSTOM`,d_={columnWidth:{type:K,range:[4,20],step:1,default:10,desc:`Width of each character cell in pixels`},columnSizeVariation:{type:K,range:[0,.75],step:.05,default:0,desc:`How much neighboring rain lanes vary in apparent column width`},characterSizeVariation:{type:K,range:[0,.75],step:.05,default:0,desc:`How much glyph size varies from cell to cell within the rain`},characterFlip:{type:K,range:[0,1],step:.05,default:0,desc:`How often glyphs get mirrored or rotated for a scrambled rain feel; 0 keeps characters upright`},speed:{type:K,rate:!0,range:[1,20],step:1,default:2,desc:`How fast rain streams fall`},trailLength:{type:K,rate:!0,range:[3,40],step:1,default:16,desc:`Number of lit characters behind each rain head`},density:{type:K,range:[.05,3],step:.05,default:1,desc:`How much rain to generate overall`},columnOverlap:{type:K,range:[0,1.5],step:.05,default:.1,desc:`How much adjacent columns blend together; raise this to visibly overlap neighboring character lanes`},charset:{type:B,options:[...ut,{label:`Custom`,options:[{name:`Custom set`,value:u_}]}],default:gt.MATRIX_FILM,desc:`Choose the visual vocabulary of the falling glyphs`},editSelectedCharset:{type:j,label:`Edit Selected Charset`,visibleWhen:e=>(e.charset||gt.MATRIX_FILM)!==u_,action:(e,t,n,r)=>{let i=r.charset||gt.MATRIX_FILM,a=ht(i);e.setFilterOption(`customCharset`,a),e.setFilterOption(`charset`,u_)},desc:`Opens a copy of these characters to change`},customCharset:{type:ae,default:ht(gt.MATRIX_FILM),visibleWhen:e=>(e.charset||gt.MATRIX_FILM)===u_,desc:`Editable glyph set used when Charset is set to Custom`},sourceInfluence:{type:K,range:[0,1],step:.05,default:.7,desc:`How much the source image brightness drives glyph intensity`},classicGreen:{type:P,default:!0,desc:`Use authentic Matrix green palette instead of source colors`},motionMode:{type:B,options:[{name:`Gate rain`,value:l_.GATE},{name:`Trigger drops`,value:l_.TRIGGER_DROPS}],default:l_.TRIGGER_DROPS,desc:`Either gate existing rain by motion or let movement spawn local character drops`},motionSensitivity:{type:K,range:[0,3],step:.1,default:.3,desc:`Rain reacts to motion — high values show rain only where movement is detected`},motionDropStrength:{type:K,range:[.25,2],step:.05,default:1,desc:`How bursty and persistent movement-triggered drops feel in Trigger drops mode`},animSpeed:{type:K,rate:!0,range:[1,30],step:1,default:12,desc:`Animation frames per second`},animate:{type:j,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)},desc:`Keeps running the filter, so that it moves on a still image too`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},f_={columnWidth:d_.columnWidth.default,columnSizeVariation:d_.columnSizeVariation.default,characterSizeVariation:d_.characterSizeVariation.default,characterFlip:d_.characterFlip.default,speed:d_.speed.default,trailLength:d_.trailLength.default,density:d_.density.default,columnOverlap:d_.columnOverlap.default,charset:d_.charset.default,customCharset:d_.customCharset.default,sourceInfluence:d_.sourceInfluence.default,classicGreen:d_.classicGreen.default,motionMode:d_.motionMode.default,motionSensitivity:d_.motionSensitivity.default,motionDropStrength:d_.motionDropStrength.default,animSpeed:d_.animSpeed.default,palette:{...d_.palette.default,options:{levels:256}}},p_=e=>{let t=e|0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}},m_=/* @__PURE__ */ new Map,h_=(e,t)=>{let n=`${e}:${t}`,r=m_.get(n);if(r)return r;let i=[],a=Array.from(t),o=typeof document<`u`?document.createElement(`canvas`):new OffscreenCanvas(e,e);o.width=e,o.height=e;let s=o.getContext(`2d`,{willReadFrequently:!0});if(!s)return i;s.font=`bold ${Math.max(6,e-1)}px monospace`,s.textAlign=`center`,s.textBaseline=`middle`;for(let t=0;t<a.length;t++){s.clearRect(0,0,e,e),s.fillStyle=`white`,s.fillText(a[t],e/2,e/2+1);let n=s.getImageData(0,0,e,e).data,r=new Uint8Array(e*e);for(let e=0;e<r.length;e++)r[e]=n[e*4+3];i.push(r)}return m_.set(n,i),i},g_=(e,t,n)=>{let r=new Uint8Array(e*t),i=new Uint8Array(e*t),a=p_(51966);for(let e=0;e<r.length;e++)r[e]=Math.floor(a()*n),i[e]=a()<.3?2+Math.floor(a()*6):0;return{grid:r,cyclePeriod:i}};let __=null;const e1=(e,t,n,r,i)=>{let a=n,o=r,s=t-1;switch(i){case 1:a=s-n;break;case 2:o=s-r;break;case 3:a=s-n,o=s-r;break;case 4:a=r,o=s-n;break;case 5:a=s-r,o=n}return e[o*t+a]/255};var t1=U({history:{ema:!0},name:`Matrix Rain`,func:(e,t=f_)=>{let n=Number(t.columnWidth??f_.columnWidth),r=Number(t.columnSizeVariation??f_.columnSizeVariation),i=Number(t.characterSizeVariation??f_.characterSizeVariation),o=Number(t.characterFlip??f_.characterFlip),c=Number(t.speed??f_.speed),l=Number(t.trailLength??f_.trailLength),u=Number(t.density??f_.density),f=Number(t.columnOverlap??f_.columnOverlap),p=t.charset??f_.charset,h=t.customCharset??f_.customCharset,g=Number(t.sourceInfluence??f_.sourceInfluence),_=!!(t.classicGreen??f_.classicGreen),v=t.motionMode??f_.motionMode,y=Number(t.motionSensitivity??f_.motionSensitivity),b=Number(t.motionDropStrength??f_.motionDropStrength),x=t.palette??f_.palette,S=Number(t._frameIndex??0),C=t._ema??null,w=s(e,!1),T=e.getContext(`2d`),E=w.getContext(`2d`);if(!T||!E)return e;let D=e.width,O=e.height,k=()=>T.getImageData(0,0,D,O).data,A=p===u_?String(h||``).trim()||ht(gt.MATRIX_FILM):ht(p),j=Math.ceil(D/n),M=Math.ceil(O/n),P=Math.max(4,Math.round(n*(1+r+i))),F=h_(P,A);if(F.length===0)return e;let I=Math.max(1,Math.round(j*u*(1+f))),L=Math.min(.45,.18+f*.22),ee=Math.max(.1,j-1-L*2),R=I>1?ee/(I-1):0;if(!__||__.laneCount!==I||__.rows!==M||__.charCount!==F.length){let e=g_(I,M,F.length);__={laneCount:I,rows:M,charCount:F.length,...e}}let{grid:z,cyclePeriod:B}=__,V=[],te=M+l,H=f*.6;for(let e=0;e<I;e++){let t=p_(e*997+42),n=I>1?L+e*R:(j-1)*.5,i=Math.max(0,Math.min(j-1,n+(t()-.5)*H)),a=[],o=1+ +(u>1.5&&t()<Math.min(1,u-1));for(let e=0;e<o;e++)a.push(Math.round(t()*te));let s=1+(t()-.5)*2*r;V.push({center:i,speed:Math.max(1,Math.round(c*(.5+t()*1))),phases:a,widthScale:s})}let ne=null;if(C&&y>0){let e=k();ne=new Float32Array(I*M);for(let t=0;t<I;t++){let r=V[t]?.center??(t+.5)*R-.5;for(let i=0;i<M;i++){let a=Math.max(3,Math.round(n*(V[t]?.widthScale??1))),o=(Math.min(D-1,Math.max(0,Math.round(r*n+a*.5)))+D*Math.min(O-1,i*n+(n>>1)))*4,s=Math.abs(e[o]-C[o]),c=Math.abs(e[o+1]-C[o+1]),l=Math.abs(e[o+2]-C[o+2]);ne[t+I*i]=Math.min(1,(s+c+l)/114)}}}let U=new Float32Array(I*M);for(let e=0;e<V.length;e++){let{speed:t,phases:n}=V[e];for(let r=0;r<n.length;r++){let i=(Math.floor(S*t/2)+n[r])%te;for(let t=0;t<M;t++){let n=i-t,r;if(n<0||n>l)continue;if(r=n===0?1.5:n===1?1:(1-n/l)**1.8,v===l_.GATE&&ne&&y>0){let n=ne[e+I*t],i=1-y+n*y*4;r*=Math.min(i,2)}let a=e+I*t;U[a]=Math.max(U[a],r)}}}if(v===l_.TRIGGER_DROPS&&ne&&y>0){let e=Math.max(.04,.42-y*(.07+b*.02)),t=Math.round(f*1.5+Math.max(0,b-1));for(let n=0;n<I;n++)for(let r=0;r<M;r++){let i=ne[n+I*r];if(i<=e)continue;let a=Math.min(1.8,(i-e)/Math.max(.05,1-e)*(.9+b*.9)),o=Math.max(2,Math.round(l*(.12+a*(.22+b*.14)))),s=b>1.3?1:2,c=(S+n*3+r*5)%s;for(let e=r;e<M&&e<=r+o;e++){let i=e-r,l;if(i>0&&(i+c)%s!==0)continue;l=i===0?1.05*a:i===1?.72*a:(1-i/(o+1))**2.4*a*.45;let u=n+I*e;if(U[u]=Math.max(U[u],l),t>0){let r=n-t,i=n+t;if(r>=0){let t=r+I*e;U[t]=Math.max(U[t],l*.55)}if(i<I){let t=i+I*e;U[t]=Math.max(U[t],l*.55)}}}}}if(t._webglAcceleration!==!1&&pn()){let t=new Float32Array(I*4),r=new Float32Array(I*M*4);for(let e=0;e<I;e++){let{center:r,widthScale:i}=V[e]??{center:0,widthScale:1},a=Math.max(3,Math.round(n*i)),o=r*n+a*.5;t[e*4]=o,t[e*4+1]=a}for(let e=0;e<I;e++)for(let t=0;t<M;t++){let n=e+I*t,a=U[n],s=z[n],c=B[n];c>0&&(s=(s+Math.floor(S/c))%F.length);let l=p_((e+1)*13007+(t+1)*17011),u=1+(l()-.5)*2*i,d=l()<o?1+Math.floor(l()*5):0,f=(t*I+e)*4;r[f]=s,r[f+1]=d,r[f+2]=a,r[f+3]=u}let a=c_(e,D,O,{charBitmaps:F,bitmapCellSize:P,laneCount:I,rows:M,charH:n,laneInfo:t,laneOrigin:L*n,laneSpacing:R*n,largestGlyph:1+i,cellData:r,sourceInfluence:g,classicGreen:_});if(a){let e=Z(x),t=e?a:d(a,D,O,x);if(t)return m(`Matrix Rain`,`WebGL2`,`lanes=${I} rows=${M}${e?``:`+palettePass`}`),t}}let W=k(),re=new Uint8ClampedArray(W.length);for(let e=0;e<re.length;e+=4)re[e]=0,re[e+1]=2,re[e+2]=0,re[e+3]=255;for(let e=0;e<I;e++){let t=V[e]?.center??(e+.5)*R-.5,r=Math.max(3,Math.round(n*(V[e]?.widthScale??1))),s=t*n+r*.5;for(let t=0;t<M;t++){let c=e+I*t,l=U[c];if(l<.01)continue;let u=t*n;if(u>=O)continue;let d=z[c],f=B[c];f>0&&(d=(d+Math.floor(S/f))%F.length);let p=F[d],m=p_((e+1)*13007+(t+1)*17011),h=1+(m()-.5)*2*i,v=m()<o?1+Math.floor(m()*5):0,y=Math.max(2,Math.round(r*h)),b=Math.max(2,Math.round(n*h)),C=Math.round(s-y*.5);if(C<=-y||C>=D)continue;let w=Math.round(u+(n-b)*.5),T=l>1.2,E=l>.9&&!T;for(let e=0;e<b&&w+e<O;e++){if(w+e<0)continue;let t=Math.min(P-1,Math.floor(e/b*P));for(let n=0;n<y&&C+n<D;n++){if(C+n<0)continue;let r=Math.min(P-1,Math.floor(n/y*P)),i=e1(p,P,r,t,v);if(i<.05)continue;let o=C+n,s=w+e,c=G(o,s,D),u=W[c],d=W[c+1],f=W[c+2],m=(.2126*u+.7152*d+.0722*f)/255*g+(1-g),h=Math.min(1,m*Math.min(l,1)*i),b,S,O;if(h<.01)continue;if(_){if(T){let e=Math.round(h*255);b=Math.round(e*.7),S=e,O=Math.round(e*.46)}else if(E){let e=Math.round(h*230);b=Math.round(e*.05),S=e,O=Math.round(e*.05)}else{let e=Math.round(h*180);b=Math.round(e*.05),S=e,O=Math.round(e*.05)}}else{let e=h*230/Math.max(1,Math.max(u,d,f));if(b=Math.round(u*e),S=Math.round(d*e),O=Math.round(f*e),T){let e=Math.round(h*230);b=Math.round(b*.3+e*.7),S=Math.round(S*.3+e*.7),O=Math.round(O*.3+e*.7)}}if(b=Math.max(0,Math.min(255,b)),S=Math.max(0,Math.min(255,S)),O=Math.max(0,Math.min(255,O)),b<3&&S<3&&O<3)continue;let k=G(o,s,D),A=re[k]+re[k+1]+re[k+2];if(b+S+O>A){let e=N(x,[b,S,O,255],x.options);a(re,k,e[0],e[1],e[2],255)}}}}}return E.putImageData(new ImageData(re,D,O),0,0),w},optionTypes:d_,options:f_,defaults:f_,description:`Digital rain — static character grid with illumination sweep, source overlay, motion gating, and movement-triggered drops`,temporal:!0});let n1=null;const r1=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>n1||={blurH:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_radius;

void main() {
  float sum = 0.0;
  float cnt = 0.0;
  vec2 px = v_uv * u_res;
  float y = floor(px.y);
  for (int i = 0; i <= 40; i++) {
    int k = i - u_radius;
    if (k > u_radius) break;
    float nx = clamp(floor(px.x) + float(k), 0.0, u_res.x - 1.0);
    vec3 c = texture(u_source, (vec2(nx, y) + 0.5) / u_res).rgb;
    sum += 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    cnt += 1.0;
  }
  fragColor = vec4(sum / cnt, 0.0, 0.0, 1.0);
}
`,[`u_source`,`u_res`,`u_radius`]),blurV:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_input;
uniform vec2  u_res;
uniform int   u_radius;

void main() {
  float sum = 0.0;
  float cnt = 0.0;
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  for (int i = 0; i <= 40; i++) {
    int k = i - u_radius;
    if (k > u_radius) break;
    float ny = clamp(floor(px.y) + float(k), 0.0, u_res.y - 1.0);
    sum += texture(u_input, (vec2(x, ny) + 0.5) / u_res).r;
    cnt += 1.0;
  }
  fragColor = vec4(sum / cnt, 0.0, 0.0, 1.0);
}
`,[`u_input`,`u_res`,`u_radius`]),finalProg:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_blurred;
uniform vec2  u_res;
uniform float u_strength;
uniform float u_cosD;
uniform float u_sinD;
uniform float u_levels;

vec2 jsUV(vec2 p) {
  return vec2((p.x + 0.5) / u_res.x, 1.0 - (p.y + 0.5) / u_res.y);
}
float readB(float x, float y) {
  return texture(u_blurred, vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y)).r;
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  float lL = readB(max(0.0, x - 1.0), y);
  float lR = readB(min(u_res.x - 1.0, x + 1.0), y);
  float lT = readB(x, max(0.0, y - 1.0));
  float lB = readB(x, min(u_res.y - 1.0, y + 1.0));
  float gx = (lR - lL) * 0.5;
  float gy = (lB - lT) * 0.5;

  float proj = gx * u_cosD + gy * u_sinD;
  float dispX = proj * u_strength * u_cosD;
  float dispY = proj * u_strength * u_sinD;

  float sx = clamp(x - dispX, 0.0, u_res.x - 1.0);
  float sy = clamp(y - dispY, 0.0, u_res.y - 1.0);

  vec4 sampled = texture(u_source, jsUV(vec2(sx, sy)));
  vec3 rgb = sampled.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, sampled.a);
}
`,[`u_source`,`u_blurred`,`u_res`,`u_strength`,`u_cosD`,`u_sinD`,`u_levels`])})(c),d=V(c),f=Math.max(1,Math.min(20,Math.round(i))),p=a*Math.PI/180,m=Math.cos(p),h=Math.sin(p);X(l,t,n);let g=L(c,`liquify:source`,t,n);T(c,g,e),c.bindTexture(c.TEXTURE_2D,g.tex),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MIN_FILTER,c.LINEAR),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MAG_FILTER,c.LINEAR);let _=e=>sn(c,e,t,n)??L(c,`${e}8`,t,n),v=_(`liquify:temp1`),y=_(`liquify:temp2`);return q(c,v,t,n,u.blurH,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,g.tex),c.uniform1i(u.blurH.uniforms.u_source,0),c.uniform2f(u.blurH.uniforms.u_res,t,n),c.uniform1i(u.blurH.uniforms.u_radius,f)},d),q(c,y,t,n,u.blurV,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,v.tex),c.uniform1i(u.blurV.uniforms.u_input,0),c.uniform2f(u.blurV.uniforms.u_res,t,n),c.uniform1i(u.blurV.uniforms.u_radius,f)},d),q(c,null,t,n,u.finalProg,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,g.tex),c.uniform1i(u.finalProg.uniforms.u_source,0),c.activeTexture(c.TEXTURE1),c.bindTexture(c.TEXTURE_2D,y.tex),c.uniform1i(u.finalProg.uniforms.u_blurred,1),c.uniform2f(u.finalProg.uniforms.u_res,t,n),c.uniform1f(u.finalProg.uniforms.u_strength,r),c.uniform1f(u.finalProg.uniforms.u_cosD,m),c.uniform1f(u.finalProg.uniforms.u_sinD,h),c.uniform1f(u.finalProg.uniforms.u_levels,o)},d),H(l,t,n)},i1={strength:{type:K,range:[0,100],step:1,default:60,desc:`Warp strength. Hard edges move the most.`},smoothness:{type:K,range:[1,20],step:1,default:5,desc:`Blur radius controlling warp smoothness`},direction:{type:K,range:[0,360],step:5,default:90,desc:`Push direction in degrees`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},a1={strength:i1.strength.default,smoothness:i1.smoothness.default,direction:i1.direction.default,palette:{...i1.palette.default,options:{levels:256}}};var o1=U({name:`Liquify`,func:(e,t=a1)=>{let{strength:n,smoothness:r,direction:i,palette:o}=t,c=e.width,l=e.height;if(pn()&&t._webglAcceleration!==!1){let t=o.name===`nearest`,a=t?o.options?.levels??256:256,s=r1(e,c,l,n,r,i,a);if(s){let e=t?s:d(s,c,l,o);if(e)return m(`Liquify`,`WebGL2`,`strength=${n} smoothness=${r}${t?``:`+palettePass`}`),e}}let u=s(e,!1),p=e.getContext(`2d`),h=u.getContext(`2d`);if(!p||!h)return e;let g=p.getImageData(0,0,c,l).data,v=new Uint8ClampedArray(g.length),y=new Float32Array(c*l);for(let e=0;e<l;e++)for(let t=0;t<c;t++){let n=G(t,e,c);y[e*c+t]=(.2126*g[n]+.7152*g[n+1]+.0722*g[n+2])/255}let b=r,x=new Float32Array(c*l),S=new Float32Array(c*l);for(let e=0;e<l;e++)for(let t=0;t<c;t++){let n=0,r=0;for(let i=-b;i<=b;i++){let a=Math.max(0,Math.min(c-1,t+i));n+=y[e*c+a],r++}S[e*c+t]=n/r}for(let e=0;e<l;e++)for(let t=0;t<c;t++){let n=0,r=0;for(let i=-b;i<=b;i++){let a=Math.max(0,Math.min(l-1,e+i));n+=S[a*c+t],r++}x[e*c+t]=n/r}let C=i*Math.PI/180,w=Math.cos(C),T=Math.sin(C);for(let e=0;e<l;e++)for(let t=0;t<c;t++){let r=x[e*c+Math.max(0,t-1)],i=x[e*c+Math.min(c-1,t+1)],s=x[Math.max(0,e-1)*c+t],u=x[Math.min(l-1,e+1)*c+t],d=(i-r)*.5,p=(u-s)*.5,m=d*w+p*T,h=m*n*w,y=m*n*T,b=t-h,S=e-y,C=Math.floor(b),E=Math.floor(S),D=b-C,O=S-E,k=e=>{let t=(t,n)=>{let r=Math.max(0,Math.min(c-1,t)),i=Math.max(0,Math.min(l-1,n));return g[G(r,i,c)+e]};return t(C,E)*(1-D)*(1-O)+t(C+1,E)*D*(1-O)+t(C,E+1)*(1-D)*O+t(C+1,E+1)*D*O},A=G(t,e,c),j=Math.round(k(0)),M=Math.round(k(1)),N=Math.round(k(2)),P=Math.round(k(3)),F=_(o,f(j,M,N,P),o.options,!1);a(v,A,F[0],F[1],F[2],P)}return h.putImageData(new ImageData(v,c,l),0,0),u},optionTypes:i1,options:a1,defaults:a1});const s1={blackPoint:{type:K,range:[0,255],step:1,default:0,desc:`Input shadow clipping point`},whitePoint:{type:K,range:[0,255],step:1,default:255,desc:`Input highlight clipping point`},gamma:{type:K,range:[.1,3],step:.05,default:1,desc:`Midtone gamma curve (>1 brightens, <1 darkens)`},outputBlack:{type:K,range:[0,255],step:1,default:0,desc:`Minimum output value (lifts shadows)`},outputWhite:{type:K,range:[0,255],step:1,default:255,desc:`Maximum output value (clamps highlights)`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},c1={blackPoint:s1.blackPoint.default,whitePoint:s1.whitePoint.default,gamma:s1.gamma.default,outputBlack:s1.outputBlack.default,outputWhite:s1.outputWhite.default,palette:{...s1.palette.default,options:{levels:256}}};let l1=null;var u1=U({name:`Levels`,func:(e,t=c1)=>{let{blackPoint:n,whitePoint:r,gamma:i,outputBlack:a,outputWhite:o,palette:s}=t,c=t._linearize===!0,l=e.width,u=e.height,f=Y();if(!f)return e;let{gl:p,canvas:h}=f,g=(e=>l1||={levels:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_inBlack;   // normalised [0,1]
uniform float u_inWhite;
uniform float u_outBlack;
uniform float u_outWhite;
uniform float u_invGamma;
uniform int   u_linearize; // 1 = apply sRGB→linear→remap→linear→sRGB
uniform float u_levels;

vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}
vec3 linearToSrgb(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec3 applyLevels(vec3 c) {
  vec3 t = clamp((c - u_inBlack) / max(1e-6, u_inWhite - u_inBlack), 0.0, 1.0);
  t = pow(t, vec3(u_invGamma));
  return clamp(u_outBlack + t * (u_outWhite - u_outBlack), 0.0, 1.0);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec4 src = texture(u_source, suv);
  vec3 c = src.rgb;

  vec3 rgb;
  if (u_linearize == 1) {
    vec3 lin = srgbToLinear(c);
    vec3 remapped = applyLevels(lin);
    rgb = linearToSrgb(remapped);
  } else {
    rgb = applyLevels(c);
  }
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(clamp(rgb, 0.0, 1.0), src.a);
}
`,[`u_source`,`u_res`,`u_inBlack`,`u_inWhite`,`u_outBlack`,`u_outWhite`,`u_invGamma`,`u_linearize`,`u_levels`])})(p),_=V(p);X(h,l,u);let v=L(p,`levels:source`,l,u);T(p,v,e);let y=Z(s);q(p,null,l,u,g.levels,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,v.tex),p.uniform1i(g.levels.uniforms.u_source,0),p.uniform2f(g.levels.uniforms.u_res,l,u),p.uniform1f(g.levels.uniforms.u_inBlack,n/255),p.uniform1f(g.levels.uniforms.u_inWhite,r/255),p.uniform1f(g.levels.uniforms.u_outBlack,a/255),p.uniform1f(g.levels.uniforms.u_outWhite,o/255),p.uniform1f(g.levels.uniforms.u_invGamma,1/Math.max(1e-4,i)),p.uniform1i(g.levels.uniforms.u_linearize,+!!c);let e=s.options;p.uniform1f(g.levels.uniforms.u_levels,y?e?.levels??256:256)},_);let b=H(h,l,u);if(!b)return e;let x=y?b:d(b,l,u,s);return m(`Levels`,`WebGL2`,`${c?`linearized`:`direct`}${y?``:`+palettePass`}`),x??e},optionTypes:s1,options:c1,defaults:c1,requiresGL:!0,colorOperation:e=>Z(e.palette)?{kind:`levels`,black:Number(e.blackPoint??0),white:Number(e.whitePoint??255),gamma:Number(e.gamma??1),low:Number(e.outputBlack??0),high:Number(e.outputWhite??255)}:void 0});let d1=null;const f1=(e,t,n,r)=>{let i=Y();if(!i)return null;let{gl:a,canvas:s}=i,{prog:c}=(e=>d1||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_input;
uniform bool u_weigh;     // true: rgb * a, false: back again
void main() {
  vec4 c = texture(u_input, v_uv);
  vec3 rgb = u_weigh ? c.rgb * c.a : c.a > 0.0 ? c.rgb / c.a : vec3(0.0);
  fragColor = vec4(rgb, c.a);
}
`,[`u_input`,`u_weigh`])})(a),l=V(a);X(s,t,n);let u=L(a,`gauss:input`,t,n);T(a,u,e);let d=e=>sn(a,e,t,n)??L(a,e,t,n),f=d(`gauss:weighed`),p=d(`gauss:blurred`),m=(e,r,i)=>q(a,r,t,n,c,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,e.tex),a.uniform1i(c.uniforms.u_input,0),a.uniform1i(c.uniforms.u_weigh,+!!i)},l);return m(u,f,!0),o(a,l,f,d(`gauss:scratch`),p,t,n,r),m(p,null,!1),H(s,t,n)},p1={sigma:{type:K,range:[.5,20],step:.5,default:3,desc:`Blur radius — higher values produce a softer image`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},m1={sigma:p1.sigma.default,palette:{...p1.palette.default,options:{levels:256}}};var h1=U({name:`Gaussian Blur`,func:(e,t=m1)=>{let{sigma:n,palette:r}=t,i=e.width,a=e.height,o=f1(e,i,a,n);if(!o)return e;let s=Z(r),c=s?o:d(o,i,a,r);return m(`Gaussian Blur`,`WebGL2`,`sigma=${n}${s?``:`+palettePass`}`),c??e},optionTypes:p1,options:m1,defaults:m1,requiresGL:!0});const g1=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_dx;
uniform float u_dy;
uniform int   u_halfLen;  // length / 2, integer floor; kernel is 2*halfLen+1
uniform float u_levels;
${cr}

void main() {
  // Work in JS-y pixel space throughout so dy = sin(angle) has the same sign
  // convention as the CPU reference (angle=90 → blur downward in display).
  vec2 px = v_uv * u_res;
  float baseX = floor(px.x) + 0.5;
  float baseY = u_res.y - 0.5 - floor(px.y);

  vec3 accLin = vec3(0.0);
  float count = 0.0;
  float centerAlpha = 0.0;
  for (int t = -50; t <= 50; t++) {
    if (t < -u_halfLen || t > u_halfLen) continue;
    float sx = baseX + float(t) * u_dx;
    float sy = baseY + float(t) * u_dy;
    vec2 uv = vec2(sx / u_res.x, 1.0 - sy / u_res.y);
    vec4 c = texture(u_source, clamp(uv, vec2(0.0), vec2(1.0)));
    accLin += oc_srgbToLinear(c.rgb);
    if (t == 0) centerAlpha = c.a;
    count += 1.0;
  }

  vec3 outLin = accLin / count;
  vec3 rgb = oc_linearToSrgb(outLin);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, centerAlpha);
}
`;let _1=null;const e0=(e,t,n,r,i,a)=>{let o=Y();if(!o)return null;let{gl:s,canvas:c}=o,l=(e=>_1||={prog:W(e,g1,[`u_source`,`u_res`,`u_dx`,`u_dy`,`u_halfLen`,`u_levels`])})(s),u=V(s),d=r*Math.PI/180,f=Math.cos(d),p=Math.sin(d),m=Math.floor(i/2);X(c,t,n);let h=L(s,`motionBlur:source`,t,n);return T(s,h,e),s.bindTexture(s.TEXTURE_2D,h.tex),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.LINEAR),q(s,null,t,n,l.prog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,h.tex),s.uniform1i(l.prog.uniforms.u_source,0),s.uniform2f(l.prog.uniforms.u_res,t,n),s.uniform1f(l.prog.uniforms.u_dx,f),s.uniform1f(l.prog.uniforms.u_dy,p),s.uniform1i(l.prog.uniforms.u_halfLen,m),s.uniform1f(l.prog.uniforms.u_levels,a)},u),H(c,t,n)},t0={angle:{type:K,range:[0,360],step:5,default:0,desc:`Direction of the blur in degrees`},length:{type:K,range:[1,50],step:1,default:10,desc:`Number of pixels sampled along the blur direction`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},n0={angle:t0.angle.default,length:t0.length.default,palette:{...t0.palette.default,options:{levels:256}}};var r0=U({name:`Motion Blur`,func:(e,t=n0)=>{let{angle:n,length:r,palette:i}=t,o=e.width,c=e.height;if(pn()&&t._webglAcceleration!==!1){let t=i.name===`nearest`,a=t?i.options?.levels??256:256,s=e0(e,o,c,n,r,a);if(s){let e=t?s:d(s,o,c,i);if(e)return m(`Motion Blur`,`WebGL2`,`angle=${n} length=${r}${t?``:`+palettePass`}`),e}}let l=s(e,!1),u=e.getContext(`2d`),p=l.getContext(`2d`);if(!u||!p)return e;let h=u.getImageData(0,0,o,c).data,g=new Uint8ClampedArray(h.length),v=n*Math.PI/180,y=Math.cos(v),b=Math.sin(v),x=r/2;for(let e=0;e<c;e++)for(let t=0;t<o;t++){let n=0,r=0,s=0,l=0;for(let i=-x;i<=x;i++){let a=t+i*y,u=e+i*b,d,f,p,m=Math.floor(a),g=Math.floor(u);if(m<0||m>=o-1||g<0||g>=c-1){let e=Math.max(0,Math.min(o-1,Math.round(a))),t=Math.max(0,Math.min(c-1,Math.round(u))),n=G(e,t,o);d=h[n],f=h[n+1],p=h[n+2]}else{let e=a-m,t=u-g,n=G(m,g,o),r=G(m+1,g,o),i=G(m,g+1,o),s=G(m+1,g+1,o),c=[0,0,0];for(let a=0;a<3;a++)c[a]=h[n+a]*(1-e)*(1-t)+h[r+a]*e*(1-t)+h[i+a]*(1-e)*t+h[s+a]*e*t;d=c[0],f=c[1],p=c[2]}n+=fr(d/255),r+=fr(f/255),s+=fr(p/255),l++}let u=G(t,e,o),d=Math.round(fe(n/l)*255),p=Math.round(fe(r/l)*255),m=Math.round(fe(s/l)*255),v=h[u+3],S=_(i,f(d,p,m,v),i.options,!1);a(g,u,S[0],S[1],S[2],v)}return p.putImageData(new ImageData(g,o,c),0,0),l},optionTypes:t0,options:n0,defaults:n0});let i0=null;const a0=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>i0||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec3 u_color1;
uniform vec3 u_color2;
uniform vec3 u_color3;
uniform float u_mix;
void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 src = c.rgb * 255.0;
  float lum = (0.2126 * src.r + 0.7152 * src.g + 0.0722 * src.b) / 255.0;
  vec3 mapped;
  if (lum < 0.5) {
    mapped = mix(u_color1, u_color2, lum * 2.0);
  } else {
    mapped = mix(u_color2, u_color3, (lum - 0.5) * 2.0);
  }
  vec3 fin = floor(mix(src, mapped, u_mix) + 0.5);
  fragColor = vec4(fin / 255.0, c.a);
}
`,[`u_source`,`u_color1`,`u_color2`,`u_color3`,`u_mix`])})(c),d=V(c);X(l,t,n);let f=L(c,`gradientMap:source`,t,n);return T(c,f,e),q(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.prog.uniforms.u_source,0),c.uniform3f(u.prog.uniforms.u_color1,r[0],r[1],r[2]),c.uniform3f(u.prog.uniforms.u_color2,i[0],i[1],i[2]),c.uniform3f(u.prog.uniforms.u_color3,a[0],a[1],a[2]),c.uniform1f(u.prog.uniforms.u_mix,o)},d),H(l,t,n)},o0={color1:{type:S,default:[0,0,40],desc:`Shadow color (darkest tones)`},color2:{type:S,default:[200,50,50],desc:`Midtone color`},color3:{type:S,default:[255,220,100],desc:`Highlight color (brightest tones)`},mix:{type:K,range:[0,1],step:.05,default:1,desc:`Blend with original image`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},s0={color1:o0.color1.default,color2:o0.color2.default,color3:o0.color3.default,mix:o0.mix.default,palette:{...o0.palette.default,options:{levels:256}}};var c0=U({name:`Gradient Map`,func:(e,t=s0)=>{let{color1:n,color2:r,color3:i,mix:a,palette:o}=t,s=e.width,c=e.height,l=a0(e,s,c,[n[0],n[1],n[2]],[r[0],r[1],r[2]],[i[0],i[1],i[2]],a);if(!l)return e;let u=Z(o),f=u?l:d(l,s,c,o);return m(`Gradient Map`,`WebGL2`,u?`direct`:`direct+palettePass`),f??e},optionTypes:o0,options:s0,defaults:s0,requiresGL:!0});let l0=null;const u0={HORIZONTAL:0,VERTICAL:1,BOTH:2,KALEIDOSCOPE:3},d0=(e,t,n,r,i,a,o,s)=>{let c=u0[r];if(c===void 0)return null;let l=Y();if(!l)return null;let{gl:u,canvas:d}=l,f=(e=>l0||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_mode;        // 0 H, 1 V, 2 Both, 3 Kaleidoscope
uniform int   u_segments;
uniform float u_cx;
uniform float u_cy;
uniform float u_levels;

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  // JS-y pixel space so the flip math matches the CPU reference.
  float y = u_res.y - 1.0 - floor(px.y);

  float sx = x;
  float sy = y;

  if (u_mode == 3) {
    float dx = x - u_cx;
    float dy = y - u_cy;
    float angle = atan(dy, dx);
    float dist = sqrt(dx * dx + dy * dy);
    float sliceAngle = 6.28318530718 / float(u_segments);
    // Fold into first slice, then reflect upper half.
    angle = mod(mod(angle, sliceAngle) + sliceAngle, sliceAngle);
    if (angle > sliceAngle * 0.5) angle = sliceAngle - angle;
    sx = u_cx + cos(angle) * dist;
    sy = u_cy + sin(angle) * dist;
  } else {
    if ((u_mode == 0 || u_mode == 2) && x > u_cx) sx = floor(2.0 * u_cx - x + 0.5);
    if ((u_mode == 1 || u_mode == 2) && y > u_cy) sy = floor(2.0 * u_cy - y + 0.5);
  }

  sx = clamp(sx, 0.0, u_res.x - 1.0);
  sy = clamp(sy, 0.0, u_res.y - 1.0);

  // UNPACK_FLIP_Y: JS-row N → uv.y = 1 - (N+0.5)/H.
  vec2 sampleUV = vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y);
  vec4 sampled = texture(u_source, sampleUV);
  vec3 rgb = sampled.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, sampled.a);
}
`,[`u_source`,`u_res`,`u_mode`,`u_segments`,`u_cx`,`u_cy`,`u_levels`])})(u),p=V(u),m=t*(.5+a*.5)-.5,h=n*(.5+o*.5)-.5;X(d,t,n);let g=L(u,`mirror:source`,t,n);return T(u,g,e),q(u,null,t,n,f.prog,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,g.tex),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MIN_FILTER,u.LINEAR),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MAG_FILTER,u.LINEAR),u.uniform1i(f.prog.uniforms.u_source,0),u.uniform2f(f.prog.uniforms.u_res,t,n),u.uniform1i(f.prog.uniforms.u_mode,c),u.uniform1i(f.prog.uniforms.u_segments,i),u.uniform1f(f.prog.uniforms.u_cx,m),u.uniform1f(f.prog.uniforms.u_cy,h),u.uniform1f(f.prog.uniforms.u_levels,s)},p),H(d,t,n)},f0={HORIZONTAL:`HORIZONTAL`,VERTICAL:`VERTICAL`,BOTH:`BOTH`,KALEIDOSCOPE:`KALEIDOSCOPE`},p0={mode:{type:B,options:[{name:`Horizontal`,value:f0.HORIZONTAL},{name:`Vertical`,value:f0.VERTICAL},{name:`Both`,value:f0.BOTH},{name:`Kaleidoscope`,value:f0.KALEIDOSCOPE}],default:f0.KALEIDOSCOPE,desc:`Mirror mode — simple flip or kaleidoscope`},segments:{type:K,range:[2,16],step:1,default:6,desc:`Number of kaleidoscope wedge segments`},offsetX:{type:K,range:[-1,1],step:.01,default:0,desc:`Horizontal center offset`},offsetY:{type:K,range:[-1,1],step:.01,default:0,desc:`Vertical center offset`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},m0={mode:p0.mode.default,segments:p0.segments.default,offsetX:p0.offsetX.default,offsetY:p0.offsetY.default,palette:{...p0.palette.default,options:{levels:256}}};var h0=U({name:`Mirror`,func:(e,t=m0)=>{let{mode:n,segments:r,offsetX:i,offsetY:o,palette:c}=t,l=e.width,u=e.height;if(pn()&&t._webglAcceleration!==!1){let t=c.name===`nearest`,a=t?c.options?.levels??256:256,s=d0(e,l,u,n,r,i,o,a);if(s){let e=t?s:d(s,l,u,c);if(e)return m(`Mirror`,`WebGL2`,`${n}${n===`KALEIDOSCOPE`?` segments=${r}`:``}${t?``:`+palettePass`}`),e}}let p=s(e,!1),h=e.getContext(`2d`),g=p.getContext(`2d`);if(!h||!g)return e;let v=h.getImageData(0,0,l,u).data,y=new Uint8ClampedArray(v.length),b=l*(.5+i*.5)-.5,x=u*(.5+o*.5)-.5,S=[0,0,0,0];for(let e=0;e<u;e++)for(let t=0;t<l;t++){let i=t,o=e;if(n===f0.KALEIDOSCOPE){let n=t-b,a=e-x,s=Math.atan2(a,n),c=Math.sqrt(n*n+a*a),l=2*Math.PI/r;(s=(s%l+l)%l)>l/2&&(s=l-s),i=b+Math.cos(s)*c,o=x+Math.sin(s)*c}else(n===f0.HORIZONTAL||n===f0.BOTH)&&t>b&&(i=Math.round(2*b-t)),(n===f0.VERTICAL||n===f0.BOTH)&&e>x&&(o=Math.round(2*x-e));let s=G(t,e,l),[d,p,m,h]=ne(v,l,u,i,o,S),g=_(c,f(d,p,m,h),c.options,!1);a(y,s,g[0],g[1],g[2],h)}return g.putImageData(new ImageData(y,l,u),0,0),p},optionTypes:p0,options:m0,defaults:m0});const g0={EMA:`EMA`,PREVIOUS_FRAME:`PREVIOUS_FRAME`},_0={MASK:`MASK`,HEATMAP:`HEATMAP`,SOURCE:`SOURCE`,DIFFERENCE:`DIFFERENCE`,ACCUMULATED_HEAT:`ACCUMULATED_HEAT`},ev={INFERNO:`INFERNO`,VIRIDIS:`VIRIDIS`,HOT:`HOT`},tv={source:{type:B,options:[{name:`EMA background`,value:g0.EMA,desc:`Compares with a slowly updated background, so stopped things fade out.`},{name:`Previous frame`,value:g0.PREVIOUS_FRAME,desc:`Shows only what changed since the last frame.`}],default:g0.EMA,desc:`Compare against the running background model or just the immediately previous frame`},renderMode:{type:B,options:[{name:`Mask`,value:_0.MASK},{name:`Heatmap`,value:_0.HEATMAP},{name:`Source color`,value:_0.SOURCE},{name:`Difference highlight`,value:_0.DIFFERENCE},{name:`Accumulated heat`,value:_0.ACCUMULATED_HEAT}],default:_0.MASK,desc:`How to visualize detected motion`},threshold:{type:K,range:[0,50],step:1,default:10,desc:`Minimum pixel change to register as motion`},sensitivity:{type:K,range:[1,10],step:.5,default:3,desc:`Amplify detected motion intensity`,visibleWhen:e=>e.renderMode!==_0.ACCUMULATED_HEAT},backgroundColor:{type:S,default:[0,0,0],desc:`Background color where no motion is detected`,visibleWhen:e=>e.renderMode!==_0.ACCUMULATED_HEAT},colorMap:{type:B,options:[{name:`Inferno`,value:ev.INFERNO},{name:`Viridis`,value:ev.VIRIDIS},{name:`Hot`,value:ev.HOT}],default:ev.INFERNO,desc:`Color palette for heat visualization`,visibleWhen:e=>e.renderMode===_0.HEATMAP||e.renderMode===_0.ACCUMULATED_HEAT},accumRate:{type:K,range:[.01,.2],step:.01,default:.05,desc:`How quickly motion builds heat over time`,visibleWhen:e=>e.renderMode===_0.ACCUMULATED_HEAT},coolRate:{type:K,range:[.001,.05],step:.001,default:.01,desc:`How quickly idle areas cool in accumulated heat mode`,visibleWhen:e=>e.renderMode===_0.ACCUMULATED_HEAT}},nv={source:tv.source.default,renderMode:tv.renderMode.default,threshold:tv.threshold.default,sensitivity:tv.sensitivity.default,backgroundColor:tv.backgroundColor.default,colorMap:tv.colorMap.default,accumRate:tv.accumRate.default,coolRate:tv.coolRate.default};let rv=null,iv=null;var av=U({history:{prevInput:!0,prevOutput:!0,ema:!0},name:`Motion Analysis`,func:(e,t=nv)=>{let n=String(t.source??nv.source),r=String(t.renderMode??nv.renderMode),i=Number(t.threshold??nv.threshold),a=Number(t.sensitivity??nv.sensitivity),o=Array.isArray(t.backgroundColor)?t.backgroundColor:nv.backgroundColor,s=String(t.colorMap??nv.colorMap),c=Number(t.accumRate??nv.accumRate),l=Number(t.coolRate??nv.coolRate),u=t._ema??null,d=t._prevInput??null,f=t._prevOutput??null,p=e.width,h=e.height,g=Y();if(!g)return mn(p,h);let{gl:_,canvas:v}=g,y=(e=>rv||=W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_reference;
uniform sampler2D u_prevOutput;
uniform vec3  u_bg;
uniform float u_threshold;     // 0..1
uniform float u_sensitivity;
uniform float u_accumRate;
uniform float u_coolRate;
uniform float u_haveRef;
uniform float u_havePrev;
uniform float u_seed;
uniform int   u_renderMode;    // 0 MASK, 1 HEATMAP, 2 SOURCE, 3 DIFFERENCE, 4 ACCUM_HEAT
uniform int   u_colorMap;      // 0 INFERNO, 1 VIRIDIS, 2 HOT

vec3 inferno(float t) {
  if (t < 0.25) { float s = t * 4.0; return vec3(s * 100.0, 0.0, s * 150.0) / 255.0; }
  if (t < 0.5)  { float s = (t - 0.25) * 4.0; return vec3(100.0 + s * 155.0, s * 50.0, 150.0 - s * 100.0) / 255.0; }
  if (t < 0.75) { float s = (t - 0.5) * 4.0; return vec3(255.0, 50.0 + s * 150.0, 50.0 - s * 50.0) / 255.0; }
  float s = (t - 0.75) * 4.0;
  return vec3(255.0, 200.0 + s * 55.0, s * 200.0) / 255.0;
}
vec3 viridis(float t) {
  if (t < 0.33) { float s = t * 3.0; return vec3(68.0 - s * 40.0, 1.0 + s * 120.0, 84.0 + s * 80.0) / 255.0; }
  if (t < 0.66) { float s = (t - 0.33) * 3.0; return vec3(28.0 + s * 60.0, 121.0 + s * 70.0, 164.0 - s * 80.0) / 255.0; }
  float s = (t - 0.66) * 3.0;
  return vec3(88.0 + s * 165.0, 191.0 + s * 40.0, 84.0 - s * 40.0) / 255.0;
}
vec3 hot(float t) {
  if (t < 0.33) { float s = t * 3.0; return vec3(s * 255.0, 0.0, 0.0) / 255.0; }
  if (t < 0.66) { float s = (t - 0.33) * 3.0; return vec3(255.0, s * 255.0, 0.0) / 255.0; }
  float s = (t - 0.66) * 3.0;
  return vec3(255.0, 255.0, s * 255.0) / 255.0;
}
vec3 mapHeat(float t, int mode) {
  t = clamp(t, 0.0, 1.0);
  if (mode == 1) return viridis(t);
  if (mode == 2) return hot(t);
  return inferno(t);
}

// The last picture holds the heat as a color, so take it back out of the map.
float heatOf(vec3 color, int mode) {
  vec3 c = color * 255.0;
  float t;
  if (mode == 1) {
    t = c.g < 121.0 ? (c.g - 1.0) / 360.0
      : c.g < 191.0 ? 0.33 + (c.g - 121.0) / 210.0
      : 0.66 + (c.g - 191.0) / 120.0;
  } else if (mode == 2) {
    t = c.b > 0.0 ? 0.66 + c.b / 765.0 : c.g > 0.0 ? 0.33 + c.g / 765.0 : c.r / 765.0;
  } else {
    t = c.b > 0.0 && c.g >= 200.0 ? 0.75 + c.b / 800.0
      : c.g >= 50.0 ? 0.5 + (c.g - 50.0) / 600.0
      : c.r > 100.0 ? 0.25 + (c.r - 100.0) / 620.0
      : c.r / 400.0;
  }
  return clamp(t, 0.0, 1.0);
}

void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 cur = c.rgb;
  if (u_haveRef < 0.5) {
    if (u_renderMode == 4) fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    else fragColor = vec4(cur * 0.3, 1.0);
    return;
  }
  vec3 ref = texture(u_reference, v_uv).rgb;
  float diff = (abs(cur.r - ref.r) + abs(cur.g - ref.g) + abs(cur.b - ref.b)) / 3.0;
  float motion = clamp(((diff - u_threshold) / (80.0/255.0)) * u_sensitivity, 0.0, 1.0);

  if (u_renderMode == 4) {
    float prevHeat = u_havePrev > 0.5 ? heatOf(texture(u_prevOutput, v_uv).rgb, u_colorMap) : 0.0;
    float gained = diff < u_threshold ? 0.0 : diff * u_accumRate;
    float heat = clamp(prevHeat * (1.0 - u_coolRate) + gained, 0.0, 1.0);
    // Changes are often smaller than one of 255 steps: round up or down by chance to keep them.
    float chance = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + u_seed) * 43758.5453) - 0.5;
    fragColor = vec4(mapHeat(heat, u_colorMap) + chance * 0.98 / 255.0, 1.0);
    return;
  }

  if (diff < u_threshold) {
    fragColor = vec4(u_bg, 1.0);
    return;
  }

  if (u_renderMode == 0) {
    fragColor = vec4(vec3(motion), 1.0);
  } else if (u_renderMode == 1) {
    fragColor = vec4(mapHeat(motion, u_colorMap), 1.0);
  } else if (u_renderMode == 2) {
    fragColor = vec4(cur, 1.0);
  } else {
    float v = clamp(64.0/255.0 + diff * 3.0, 0.0, 1.0);
    fragColor = vec4(vec3(v), 1.0);
  }
}
`,[`u_source`,`u_reference`,`u_prevOutput`,`u_bg`,`u_threshold`,`u_sensitivity`,`u_accumRate`,`u_coolRate`,`u_haveRef`,`u_havePrev`,`u_seed`,`u_renderMode`,`u_colorMap`]))(_),b=V(_);X(v,p,h);let x=L(_,`motionDetect:source`,p,h);T(_,x,e);let S=L(_,`motionDetect:reference`,p,h),C=!1;n===g0.PREVIOUS_FRAME&&d&&d.length===p*h*4?(_.bindTexture(_.TEXTURE_2D,S.tex),_.pixelStorei(_.UNPACK_FLIP_Y_WEBGL,!0),_.texSubImage2D(_.TEXTURE_2D,0,0,0,p,h,_.RGBA,_.UNSIGNED_BYTE,d),C=!0):n===g0.EMA&&u&&u.length===p*h*4&&(iv&&iv.length===u.length||(iv=new Uint8ClampedArray(u.length)),iv.set(u),_.bindTexture(_.TEXTURE_2D,S.tex),_.pixelStorei(_.UNPACK_FLIP_Y_WEBGL,!0),_.texSubImage2D(_.TEXTURE_2D,0,0,0,p,h,_.RGBA,_.UNSIGNED_BYTE,iv),C=!0);let w=L(_,`motionDetect:prevOutput`,p,h),E=r===_0.ACCUMULATED_HEAT&&!!f&&f.length===p*h*4;E&&(_.bindTexture(_.TEXTURE_2D,w.tex),_.pixelStorei(_.UNPACK_FLIP_Y_WEBGL,!0),_.texSubImage2D(_.TEXTURE_2D,0,0,0,p,h,_.RGBA,_.UNSIGNED_BYTE,f)),q(_,null,p,h,y,()=>{_.activeTexture(_.TEXTURE0),_.bindTexture(_.TEXTURE_2D,x.tex),_.uniform1i(y.uniforms.u_source,0),_.activeTexture(_.TEXTURE1),_.bindTexture(_.TEXTURE_2D,S.tex),_.uniform1i(y.uniforms.u_reference,1),_.activeTexture(_.TEXTURE2),_.bindTexture(_.TEXTURE_2D,w.tex),_.uniform1i(y.uniforms.u_prevOutput,2),_.uniform3f(y.uniforms.u_bg,o[0]/255,o[1]/255,o[2]/255),_.uniform1f(y.uniforms.u_threshold,i/255),_.uniform1f(y.uniforms.u_sensitivity,a),_.uniform1f(y.uniforms.u_accumRate,c),_.uniform1f(y.uniforms.u_coolRate,l),_.uniform1f(y.uniforms.u_haveRef,+!!C),_.uniform1f(y.uniforms.u_havePrev,+!!E),_.uniform1f(y.uniforms.u_seed,Number(t._frameIndex??0)%256*7.31),_.uniform1i(y.uniforms.u_renderMode,(e=>e===_0.HEATMAP?1:e===_0.SOURCE?2:e===_0.DIFFERENCE?3:e===_0.ACCUMULATED_HEAT?4:0)(r)),_.uniform1i(y.uniforms.u_colorMap,(e=>e===ev.VIRIDIS?1:e===ev.HOT?2:0)(s))},b);let D=H(v,p,h);return D?(m(`Motion Analysis`,`WebGL2`,`mode=${r} thr=${i}`),D):mn(p,h)},optionTypes:tv,options:nv,defaults:nv,description:`Analyze motion against the background model or previous frame and render it as a mask, highlight, or persistent heatmap`,temporal:!0,requiresGL:!0});const ov={BLEND:`BLEND`,SHUTTER:`SHUTTER`,MAX:`MAX`,ADDITIVE:`ADDITIVE`,RUNNING_AVERAGE:`RUNNING_AVERAGE`},sv={mode:{type:B,options:[{name:`Blend`,value:ov.BLEND,desc:`Soft trails that fade behind movement.`},{name:`Shutter average`,value:ov.SHUTTER,desc:`Averages the last few frames, like a slow shutter.`},{name:`Long exposure max`,value:ov.MAX,desc:`Bright things leave trails that slowly fade.`},{name:`Long exposure additive`,value:ov.ADDITIVE,desc:`Light builds up, so trails get brighter.`},{name:`Running average`,value:ov.RUNNING_AVERAGE,desc:`Moving things blur away and still ones stay.`}],default:ov.BLEND,desc:`Choose between soft ghosting, slow-shutter averaging, or brighter long-exposure accumulation`},blendFactor:{type:K,range:[.1,.95],step:.05,default:.7,desc:`Weight of the previous frame in blend mode`,visibleWhen:e=>e.mode===ov.BLEND},windowSize:{type:K,range:[2,30],step:1,default:8,desc:`How many recent frames get averaged in shutter mode`,visibleWhen:e=>e.mode===ov.SHUTTER},decay:{type:K,range:[.01,.3],step:.01,default:.05,desc:`How fast old light fades in accumulation modes`,visibleWhen:e=>e.mode!==ov.SHUTTER},brightnessThreshold:{type:K,range:[0,255],step:5,default:30,desc:`Only accumulate pixels brighter than this in long-exposure modes`,visibleWhen:e=>e.mode===ov.MAX||e.mode===ov.ADDITIVE},animSpeed:{type:K,rate:!0,range:[1,30],step:1,default:15,desc:`Playback speed when using the built-in animation toggle`,visibleWhen:e=>e.mode===ov.MAX||e.mode===ov.ADDITIVE},animate:{type:j,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},visibleWhen:e=>e.mode===ov.MAX||e.mode===ov.ADDITIVE,desc:`Keeps running the filter, so that it moves on a still image too`}},cv={mode:sv.mode.default,blendFactor:sv.blendFactor.default,windowSize:sv.windowSize.default,decay:sv.decay.default,brightnessThreshold:sv.brightnessThreshold.default,animSpeed:sv.animSpeed.default},lv=`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2DArray u_frames;
uniform int u_filled;
${cr}
// Slow-shutter accumulation integrates photon flux over time, so the frames
// must be summed in linear light (each layer is stored sRGB-encoded); average
// there and re-encode once at output. Gamma-space averaging crushes midtones.
void main() {
  vec3 acc = vec3(0.0);
  float aAcc = 0.0;
  for (int i = 0; i < 30; i++) {
    if (i >= u_filled) break;
    vec4 s = texture(u_frames, vec3(v_uv, float(i)));
    acc += oc_srgbToLinear(s.rgb);
    aAcc += s.a;
  }
  float inv = 1.0 / float(u_filled);
  fragColor = vec4(oc_linearToSrgb(acc * inv), aAcc * inv);
}
`,uv=`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform sampler2D u_prev;
uniform float u_havePrev;
uniform int   u_mode;          // 0 BLEND, 1 MAX, 2 ADDITIVE, 3 RUNNING_AVERAGE
uniform float u_blendFactor;
uniform float u_decay;
uniform float u_brightThresh;  // sRGB 0..1
${cr}
// Every accumulation mode integrates light over frames, so blend / max / add /
// running-average all combine in linear light (source and history are stored
// sRGB-encoded) and re-encode once at output. The brightness gate stays in
// sRGB so its 0-255 UI value keeps its perceptual meaning.
// History is 8-bit: rounding would hold a slow fade still for ever, so what is
// not yet at its goal moves by at least one level.
vec3 settle(vec3 next, vec3 prev, vec3 goal) {
  vec3 stuck = step(abs(next - prev), vec3(0.5 / 255.0)) * step(0.75 / 255.0, abs(goal - prev));
  return mix(next, prev + sign(goal - prev) / 255.0, stuck);
}

void main() {
  vec4 curTex = texture(u_source, v_uv);
  vec3 curS = curTex.rgb;              // sRGB
  float a = curTex.a;
  if (u_havePrev < 0.5) {
    fragColor = vec4(curS, a);         // first frame: pass through unchanged
    return;
  }
  vec3 cur = oc_srgbToLinear(curS);
  vec3 prevS = texture(u_prev, v_uv).rgb;
  vec3 prev = oc_srgbToLinear(prevS);
  float retain = 1.0 - u_decay;

  if (u_mode == 0) {
    vec3 o = prev * u_blendFactor + cur * (1.0 - u_blendFactor);
    fragColor = vec4(settle(oc_linearToSrgb(o), prevS, curS), a);
    return;
  }
  if (u_mode == 1 || u_mode == 2) {
    float lum = (curS.r + curS.g + curS.b) / 3.0;
    bool above = lum >= u_brightThresh;
    if (u_mode == 1) {
      vec3 dec = oc_linearToSrgb(prev * retain);
      if (u_decay > 0.0) dec = settle(dec, prevS, vec3(0.0));
      fragColor = vec4(above ? max(curS, dec) : dec, a);
    } else {
      float add = above ? 0.3 : 0.0;
      vec3 sum = oc_linearToSrgb(clamp(prev * retain + cur * add, 0.0, 1.0));
      vec3 goal = oc_linearToSrgb(clamp(cur * add / max(u_decay, 1e-4), 0.0, 1.0));
      fragColor = vec4(u_decay > 0.0 ? settle(sum, prevS, goal) : sum, a);
    }
    return;
  }
  // RUNNING_AVERAGE
  vec3 average = oc_linearToSrgb(prev * retain + cur * u_decay);
  fragColor = vec4(u_decay > 0.0 ? settle(average, prevS, curS) : average, a);
}
`;let dv=null,fv=null,pv=0,mv=0,hv=0,gv=0,_v=0,ey=null;const ty=(e,t,n)=>{if(ey&&hv===t&&gv===n)return ey;ey&&e.deleteTexture(ey);let r=e.createTexture();return r?(e.bindTexture(e.TEXTURE_2D_ARRAY,r),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage3D(e.TEXTURE_2D_ARRAY,0,e.RGBA8,t,n,30,0,e.RGBA,e.UNSIGNED_BYTE,null),ey=r,r):null};var ny=U({history:{prevOutput:!0},name:`Long Exposure`,func:(e,t=cv)=>{let n=String(t.mode??cv.mode),r=Number(t.blendFactor??cv.blendFactor),i=Math.max(2,Math.min(30,Math.round(Number(t.windowSize??cv.windowSize)))),a=Number(t.decay??cv.decay),o=Number(t.brightnessThreshold??cv.brightnessThreshold),s=t._prevOutput??null,c=Number(t._frameIndex??0),l=e.width,u=e.height,d=Y();if(!d)return mn(l,u);let{gl:f,canvas:p}=d,h=V(f);X(p,l,u);let g=L(f,`longExposure:source`,l,u);if(T(f,g,e),n===ov.SHUTTER){let t=(e=>dv||=W(e,lv,[`u_frames`,`u_filled`]))(f),n=ty(f,l,u);if(!n)return mn(l,u);(hv!==l||gv!==u||_v!==i||c===0)&&(hv=l,gv=u,_v=i,pv=0,mv=0);let r=pv%i;f.bindTexture(f.TEXTURE_2D_ARRAY,n),f.pixelStorei(f.UNPACK_FLIP_Y_WEBGL,!0),f.texSubImage3D(f.TEXTURE_2D_ARRAY,0,0,0,r,l,u,1,f.RGBA,f.UNSIGNED_BYTE,e),pv++,mv=Math.min(mv+1,i),q(f,null,l,u,t,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D_ARRAY,n),f.uniform1i(t.uniforms.u_frames,0),f.uniform1i(t.uniforms.u_filled,mv)},h)}else{let e=(e=>fv||=W(e,uv,[`u_source`,`u_prev`,`u_havePrev`,`u_mode`,`u_blendFactor`,`u_decay`,`u_brightThresh`]))(f),t=L(f,`longExposure:prev`,l,u),i=!!s&&s.length===l*u*4;i&&(f.bindTexture(f.TEXTURE_2D,t.tex),f.pixelStorei(f.UNPACK_FLIP_Y_WEBGL,!0),f.texSubImage2D(f.TEXTURE_2D,0,0,0,l,u,f.RGBA,f.UNSIGNED_BYTE,s)),q(f,null,l,u,e,()=>{f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,g.tex),f.uniform1i(e.uniforms.u_source,0),f.activeTexture(f.TEXTURE1),f.bindTexture(f.TEXTURE_2D,t.tex),f.uniform1i(e.uniforms.u_prev,1),f.uniform1f(e.uniforms.u_havePrev,+!!i),f.uniform1i(e.uniforms.u_mode,(e=>e===ov.MAX?1:e===ov.ADDITIVE?2:e===ov.RUNNING_AVERAGE?3:0)(n)),f.uniform1f(e.uniforms.u_blendFactor,r),f.uniform1f(e.uniforms.u_decay,a),f.uniform1f(e.uniforms.u_brightThresh,o/255)},h)}let _=H(p,l,u);return _?(m(`Long Exposure`,`WebGL2`,`mode=${n}`),_):mn(l,u)},optionTypes:sv,options:cv,defaults:cv,description:`Blend, average, or accumulate recent frames for ghost trails, slow-shutter smear, and long-exposure light painting`,temporal:!0,requiresGL:!0});t(()=>{ey=null,mv=pv=hv=gv=_v=0});const ry={CENTER_STACK:`CENTER_STACK`,GRID_2X2:`GRID_2X2`,GRID_3X3:`GRID_3X3`,PIP:`PIP`},iy=e=>Math.max(0,Math.min(255,Math.round(e))),ay=e=>Math.max(0,Math.min(1,e)),oy=(e,t,n)=>{let r=(e%360+360)%360,i=ay(t),a=ay(n),o=(1-Math.abs(2*a-1))*i,s=r/60,c=o*(1-Math.abs(s%2-1)),l=0,u=0,d=0;s>=0&&s<1?(l=o,u=c):s>=1&&s<2?(l=c,u=o):s>=2&&s<3?(u=o,d=c):s>=3&&s<4?(u=c,d=o):s>=4&&s<5?(l=c,d=o):(l=o,d=c);let f=a-o/2;return[iy((l+f)*255),iy((u+f)*255),iy((d+f)*255)]},sy=(e,t,n,r=0,i=0)=>{let a=Math.max(8,Math.round(e*n)),o=Math.max(8,Math.round(t*n));return{x:Math.round((e-a)/2+r),y:Math.round((t-o)/2+i),w:a,h:o}},cy=(e,t,n)=>{let{x:r,y:i,w:a,h:o}=e;return a<8||o<8||r>=t||i>=n||r+a<=0||i+o<=0||(r<0&&(a+=r,r=0),i<0&&(o+=i,i=0),r+a>t&&(a=t-r),i+o>n&&(o=n-i),a<8||o<8)?null:{x:r,y:i,w:a,h:o}},ly=(e,t,n,r,i,a,o)=>{let s=a**+(t+1),c=o*Math.min(r,i)*(t+1),l=n*.05+t*.8,u=Math.cos(l)*c,d=Math.sin(l*1.19)*c;if(e===ry.CENTER_STACK)return cy(sy(r,i,s,u,d),r,i);if(e===ry.PIP){let e=Math.max(.14,.42*s),n=Math.max(8,Math.round(r*e)),a=Math.max(8,Math.round(i*e)),o=Math.round(12+4*t),c=Math.round(r-n-o+u*.45),l=Math.round(o+d*.45);return cy({x:c,y:l,w:n,h:a},r,i)}let f=e===ry.GRID_3X3?3:2,p=r/f,m=i/f,h=((n+t)%(f*f)+f*f)%(f*f),g=h%f,_=Math.floor(h/f),v=Math.max(.35,.95*s+.15),y=Math.max(8,Math.round(p*v)),b=Math.max(8,Math.round(m*v)),x=Math.round(g*p+(p-y)/2+u*.4),S=Math.round(_*m+(m-b)/2+d*.4);return cy({x,y:S,w:y,h:b},r,i)},uy=(e,t,n,r)=>{let{x:i,y:a,w:o,h:s}=t,[c,l,u]=n,d=Math.max(4,Math.round(Math.min(20,s*.12))),f=Math.max(1,Math.round(Math.min(3,d*.18)));e.save(),e.globalAlpha=Math.max(.15,Math.min(.9,r)),e.fillStyle=`rgba(${Math.round(c*.25)}, ${Math.round(l*.28)}, ${Math.round(u*.35)}, 0.8)`,e.fillRect(i,a,o,d),e.strokeStyle=`rgba(${Math.round(c*.7)}, ${Math.round(l*.75)}, ${Math.round(u*.9)}, 0.95)`,e.lineWidth=1,e.strokeRect(i+.5,a+.5,Math.max(1,o-1),Math.max(1,s-1));let p=a+Math.round(d*.5),m=i+Math.round(d*.7);e.fillStyle=`rgba(245, 245, 245, 0.85)`,e.beginPath(),e.arc(m,p,f,0,Math.PI*2),e.fill(),e.fillStyle=`rgba(${Math.round(c*.95)}, ${Math.round(l*.95)}, ${Math.round(u*.95)}, 0.9)`,e.beginPath(),e.arc(m+f*3,p,f,0,Math.PI*2),e.fill(),e.restore()},dy=e=>{let t=ay(e);return{s:t,blockSize:3+Math.round(t*11),quantStep:8+Math.round(t*34),blockBlend:.2+t*.5,lineDim:1-t*.18,shift:Math.round(t*2),chromaMix:t*.45}},fy=(e,t,n,r,i)=>{let{s:a,blockSize:o,quantStep:s,blockBlend:c,lineDim:l,shift:u,chromaMix:d}=dy(r);if(a<=.001)return;for(let r=0;r<n;r+=o){let l=Math.min(n,r+o);for(let n=0;n<t;n+=o){let u=Math.min(t,n+o),d=0,f=0,p=0,m=0;for(let i=r;i<l;i+=1){let r=i*t*4;for(let t=n;t<u;t+=1){let n=r+t*4;e[n+3]!==0&&(d+=e[n],f+=e[n+1],p+=e[n+2],m+=1)}}if(!m)continue;let h=((n*29+r*17+i*11&31)-15.5)*a,g=d/m,_=f/m,v=p/m,y=iy(Math.round(g/s)*s+h),b=iy(Math.round(_/s)*s+h*.75),x=iy(Math.round(v/s)*s+h*1.1);for(let i=r;i<l;i+=1){let r=i*t*4;for(let t=n;t<u;t+=1){let n=r+t*4;e[n+3]!==0&&(e[n]=iy(e[n]*(1-c)+y*c),e[n+1]=iy(e[n+1]*(1-c)+b*c),e[n+2]=iy(e[n+2]*(1-c)+x*c))}}}}for(let r=0;r<n;r+=1){if((r+i)%3!=0)continue;let n=r*t*4;for(let r=0;r<t;r+=1){let t=n+r*4;e[t+3]!==0&&(e[t]=iy(e[t]*l),e[t+1]=iy(e[t+1]*l),e[t+2]=iy(e[t+2]*l))}}if(u<1)return;let f=new Uint8ClampedArray(e);for(let r=0;r<n;r+=1){let n=r*t*4;for(let r=0;r<t;r+=1){let i=n+r*4;if(f[i+3]===0)continue;let a=Math.max(0,r-u),o=Math.min(t-1,r+u),s=n+a*4,c=f[n+o*4],l=f[s+2];e[i]=iy(f[i]*(1-d)+c*d),e[i+2]=iy(f[i+2]*(1-d)+l*d)}}};let py=null;const my=(e,t,n,r,i)=>{let a=Y();if(!a)return null;let{gl:o,canvas:s}=a,{width:c,height:l}=e;py??={blocks:W(o,`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D u_overlay;
uniform ivec2 u_size;
uniform int u_block;
uniform int u_quant;
uniform int u_frame;
uniform float u_strength;
out vec4 fragColor;

void main() {
  ivec2 from = ivec2(gl_FragCoord.xy) * u_block;
  ivec2 to = min(from + u_block, u_size);
  ivec3 sum = ivec3(0);
  int count = 0;
  for (int yy = 0; yy < 14; yy++) {
    if (from.y + yy >= to.y) break;
    for (int xx = 0; xx < 14; xx++) {
      if (from.x + xx >= to.x) break;
      vec4 c = texelFetch(u_overlay, ivec2(from.x + xx, u_size.y - 1 - from.y - yy), 0);
      if (c.a == 0.0) continue;
      sum += ivec3(c.rgb * 255.0 + 0.5);
      count++;
    }
  }
  if (count == 0) {
    fragColor = vec4(0.0);
    return;
  }
  float noise = (float((from.x * 29 + from.y * 17 + u_frame) & 31) - 15.5) * u_strength;
  ivec3 steps = (2 * sum + u_quant * count) / (2 * u_quant * count);
  vec3 level = vec3(steps * u_quant) + noise * vec3(1.0, 0.75, 1.1);
  fragColor = vec4(clamp(floor(level + 0.5), 0.0, 255.0) / 255.0, 1.0);
}
`,[`u_overlay`,`u_size`,`u_block`,`u_quant`,`u_frame`,`u_strength`]),panes:W(o,`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D u_source;
uniform sampler2D u_overlay;
uniform sampler2D u_blocks;
uniform ivec2 u_size;
uniform int u_block;
uniform int u_line;
uniform int u_shift;
uniform float u_worn;
uniform float u_blend;
uniform float u_dim;
uniform float u_chroma;
uniform float u_mix;
out vec4 fragColor;

vec3 toByte(vec3 c) { return clamp(floor(c + 0.5), 0.0, 255.0); }

vec4 pane(ivec2 p) {
  vec4 c = floor(texelFetch(u_overlay, ivec2(p.x, u_size.y - 1 - p.y), 0) * 255.0 + 0.5);
  if (u_worn < 0.5 || c.a == 0.0) return c;
  vec3 block = floor(texelFetch(u_blocks, p / u_block, 0).rgb * 255.0 + 0.5);
  c.rgb = toByte(c.rgb * (1.0 - u_blend) + block * u_blend);
  if ((p.y + u_line) % 3 == 0) c.rgb = toByte(c.rgb * u_dim);
  return c;
}

void main() {
  ivec2 p = ivec2(int(gl_FragCoord.x), u_size.y - 1 - int(gl_FragCoord.y));
  vec4 c = pane(p);
  if (u_shift > 0 && c.a > 0.0) {
    float red = pane(ivec2(min(p.x + u_shift, u_size.x - 1), p.y)).r;
    float blue = pane(ivec2(max(p.x - u_shift, 0), p.y)).b;
    c.rgb = toByte(vec3(
      c.r * (1.0 - u_chroma) + red * u_chroma,
      c.g,
      c.b * (1.0 - u_chroma) + blue * u_chroma
    ));
  }
  float opacity = c.a / 255.0 * u_mix;
  vec3 under = floor(texelFetch(u_source, ivec2(gl_FragCoord.xy), 0).rgb * 255.0 + 0.5);
  fragColor = vec4(toByte(under * (1.0 - opacity) + c.rgb * opacity) / 255.0, 1.0);
}
`,[`u_source`,`u_overlay`,`u_blocks`,`u_size`,`u_block`,`u_line`,`u_shift`,`u_worn`,`u_blend`,`u_dim`,`u_chroma`,`u_mix`])};let{blocks:u,panes:d}=py,{s:f,blockSize:p,quantStep:m,blockBlend:h,lineDim:g,shift:_,chromaMix:v}=dy(n),y=f>.001,b=(e,t,n)=>{o.activeTexture(o.TEXTURE0+e),o.bindTexture(o.TEXTURE_2D,t),o.uniform1i(n,e)},x=L(o,`infiniteCallWindows:source`,c,l);T(o,x,e);let S=L(o,`infiniteCallWindows:overlay`,c,l);T(o,S,t);let C=Math.ceil(c/p),w=Math.ceil(l/p),E=L(o,`infiniteCallWindows:blocks`,C,w),D=V(o);return y&&q(o,E,C,w,u,()=>{let{uniforms:e}=u;b(0,S.tex,e.u_overlay),o.uniform2i(e.u_size,c,l),o.uniform1i(e.u_block,p),o.uniform1i(e.u_quant,m),o.uniform1i(e.u_frame,i*11&31),o.uniform1f(e.u_strength,f)},D),X(s,c,l),q(o,null,c,l,d,()=>{let{uniforms:e}=d;b(0,x.tex,e.u_source),b(1,S.tex,e.u_overlay),b(2,E.tex,e.u_blocks),o.uniform2i(e.u_size,c,l),o.uniform1i(e.u_block,p),o.uniform1i(e.u_line,i%3),o.uniform1i(e.u_shift,y?_:0),o.uniform1f(e.u_worn,+!!y),o.uniform1f(e.u_blend,h),o.uniform1f(e.u_dim,g),o.uniform1f(e.u_chroma,v),o.uniform1f(e.u_mix,r)},D),o.isContextLost()?null:H(s,c,l)},hy={layout:{type:B,label:`Layout`,options:[{name:`Center stack`,value:ry.CENTER_STACK},{name:`2x2 grid`,value:ry.GRID_2X2},{name:`3x3 grid`,value:ry.GRID_3X3},{name:`Picture-in-picture`,value:ry.PIP}],default:ry.CENTER_STACK,desc:`Choose how recursive windows are arranged across the frame`},depth:{type:K,label:`Depth`,range:[1,12],step:1,default:5,desc:`How many recursive generations of call windows to draw`},scalePerDepth:{type:K,label:`Scale per depth`,range:[.6,.98],step:.01,default:.84,desc:`How aggressively each deeper pane shrinks`},drift:{type:K,label:`UI drift`,range:[0,.08],step:.002,default:.018,desc:`Subtle per-depth motion offset that feels like digital window drift`},mix:{type:K,label:`Mix`,range:[.1,.95],step:.05,default:.72,desc:`Blend amount of recursive panes over the live source`},uiChrome:{type:P,label:`UI chrome`,default:!0,desc:`Draw subtle pane headers, borders, and status dots`},digitalDegrade:{type:K,label:`Digital degrade`,range:[0,1],step:.05,default:.35,desc:`Add block quantization, chroma offset, and scanline cadence to recursive panes`},accentHue:{type:K,label:`Accent hue`,range:[0,360],step:1,default:205,desc:`Hue used for pane chrome and UI highlights`},animSpeed:{type:K,rate:!0,range:[1,30],step:1,default:15,desc:`How often to redraw an animated still`},animate:{type:j,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},desc:`Keeps running the filter, so that it moves on a still image too`}},gy={layout:hy.layout.default,depth:hy.depth.default,scalePerDepth:hy.scalePerDepth.default,drift:hy.drift.default,mix:hy.mix.default,uiChrome:hy.uiChrome.default,digitalDegrade:hy.digitalDegrade.default,accentHue:hy.accentHue.default,animSpeed:hy.animSpeed.default};var _y=U({history:{prevOutput:!0},name:`Infinite Call Windows`,func:(e,t=gy)=>{let{layout:n,depth:r,scalePerDepth:i,drift:a,mix:o,uiChrome:c,digitalDegrade:l,accentHue:u}=t,d=t._prevOutput??null,f=Number(t._frameIndex??0),p=s(e,!1),h=e.getContext(`2d`),g=p.getContext(`2d`);if(!h||!g)return e;let _=e.width,v=e.height,y=h.getImageData(0,0,_,v).data,b=new Uint8ClampedArray(y.length);if(!d||d.length!==y.length)return b.set(y),g.putImageData(new ImageData(b,_,v),0,0),p;let x=s(e,!1),S=x.getContext(`2d`),C=s(e,!1),w=C.getContext(`2d`),T=()=>{E(x),E(C)};if(!S||!w)return b.set(y),g.putImageData(new ImageData(b,_,v),0,0),p;S.putImageData(new ImageData(new Uint8ClampedArray(d),_,v),0,0);let D=oy(u||0,.72,.58),O=Math.max(1,Math.round(r||1));for(let e=0;e<O;e+=1){let t=ly(n||ry.CENTER_STACK,e,f,_,v,Math.max(.6,Math.min(.98,i||.84)),Math.max(0,Math.min(.08,a||0)));if(!t)continue;let r=Math.max(.08,.84**e);w.save(),w.globalAlpha=r,w.drawImage(x,t.x,t.y,t.w,t.h),w.restore(),c&&uy(w,t,D,Math.max(.15,r*.95))}let k=Math.max(.1,Math.min(.95,o||.72)),A=t._webglAcceleration===!1?null:my(e,C,l||0,k,f);if(A)return m(`Infinite Call Windows`,`WebGL2`,`depth=${O}`),T(),E(p),A;let j=w.getImageData(0,0,_,v).data;fy(j,_,v,l||0,f);for(let e=0;e<y.length;e+=4){let t=j[e+3]/255*k,n=1-t;b[e]=iy(y[e]*n+j[e]*t),b[e+1]=iy(y[e+1]*n+j[e+1]*t),b[e+2]=iy(y[e+2]*n+j[e+2]*t),b[e+3]=255}return m(`Infinite Call Windows`,`JS`,`depth=${O}`),T(),g.putImageData(new ImageData(b,_,v),0,0),p},optionTypes:hy,options:gy,defaults:gy,description:`Recursive meeting panes with digital UI chrome, blocky compression wear, and endless self-view nesting`,temporal:!0,noWASM:`Canvas2D primitives (fillRect/strokeRect/fillText/drawImage) dominate; WASM can't replace those without re-implementing Canvas2D`});const e2={keyframeInterval:{type:K,range:[2,30],step:1,default:8,desc:`How many frames pass before a new keyframe is captured`},smear:{type:K,range:[0,1],step:.05,default:.65,desc:`How strongly the held keyframe drags into the in-between frames`}},t2={keyframeInterval:e2.keyframeInterval.default,smear:e2.smear.default};let n2=null;const r2=()=>({intervalCache:0,framesSinceCapture:0,lastKey:null}),i2=ct(r2,(e,t)=>{F(`keyframeSmear:keyframe:${t}`)});let a2=r2();var o2=U({name:`Keyframe Smear`,func:(e,t=t2)=>{a2=i2(t);let n=Math.max(2,Math.round(Number(t.keyframeInterval??t2.keyframeInterval))),r=Math.max(0,Math.min(1,Number(t.smear??t2.smear))),i=Number(t._frameIndex??0),a=e.width,o=e.height,s=Y();if(!s)return mn(a,o);let{gl:c,canvas:u}=s,d=(e=>n2||=W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_keyframe;
uniform float u_smearMix;

void main() {
  fragColor = mix(texture(u_source, v_uv), texture(u_keyframe, v_uv), u_smearMix);
}
`,[`u_source`,`u_keyframe`,`u_smearMix`]))(c),f=V(c);X(u,a,o);let p=L(c,`keyframeSmear:source`,a,o);T(c,p,e);let h=L(c,`keyframeSmear:keyframe:${l(t)}`,a,o);(a2.intervalCache!==n||a2.lastKey!==h||i===0)&&(a2.intervalCache=n,a2.lastKey=h,a2.framesSinceCapture=n),a2.framesSinceCapture>=n&&(c.bindTexture(c.TEXTURE_2D,h.tex),c.pixelStorei(c.UNPACK_FLIP_Y_WEBGL,!0),c.texImage2D(c.TEXTURE_2D,0,c.RGBA8,c.RGBA,c.UNSIGNED_BYTE,e),a2.framesSinceCapture=0);let g=r*(1-Math.min(1,a2.framesSinceCapture/Math.max(1,n))*.45);q(c,null,a,o,d,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,p.tex),c.uniform1i(d.uniforms.u_source,0),c.activeTexture(c.TEXTURE1),c.bindTexture(c.TEXTURE_2D,h.tex),c.uniform1i(d.uniforms.u_keyframe,1),c.uniform1f(d.uniforms.u_smearMix,g)},f),a2.framesSinceCapture++;let _=H(u,a,o);return _?(m(`Keyframe Smear`,`WebGL2`,`interval=${n} smear=${r}`),_):mn(a,o)},optionTypes:e2,options:t2,defaults:t2,description:`Capture sparse keyframes and drag them through the in-between frames for compressed, smeared temporal interpolation`,temporal:!0,requiresGL:!0});const s2={blockSize:{type:K,range:[4,32],step:2,default:12,desc:`Pixelation block size for affected areas`},invert:{type:P,default:!1,desc:`Pixelate static areas instead of moving`},threshold:{type:K,range:[1,50],step:1,default:5,desc:`Motion sensitivity — lower = more reactive`}},c2={blockSize:s2.blockSize.default,invert:s2.invert.default,threshold:s2.threshold.default};var l2=U({history:{ema:!0},name:`Motion Pixelate`,func:(e,t=c2)=>{let n=Number(t.blockSize??c2.blockSize),r=!!(t.invert??c2.invert),i=Number(t.threshold??c2.threshold),a=t._ema??null,{width:o,height:c}=e,l=s(e,!1),u=e.getContext(`2d`),d=l.getContext(`2d`);if(!u||!d)return e;let f=u.getImageData(0,0,o,c).data;for(let e=0;a&&e<c;e+=n){let t=Math.min(e+n,c);for(let s=0;s<o;s+=n){let c=Math.min(s+n,o),l=(c-s)*(t-e),u=0;for(let n=e;n<t;n++){let e=(n*o+c)*4;for(let t=(n*o+s)*4;t<e;t+=4)u+=(Math.abs(f[t]-a[t])+Math.abs(f[t+1]-a[t+1])+Math.abs(f[t+2]-a[t+2]))/3}let d=u/l;if(!(r?d<i:d>i))continue;let p=0,m=0,h=0,g=0;for(let n=e;n<t;n++){let e=(n*o+c)*4;for(let t=(n*o+s)*4;t<e;t+=4)p+=f[t],m+=f[t+1],h+=f[t+2],g+=f[t+3]}p=Math.round(p/l),m=Math.round(m/l),h=Math.round(h/l),g=Math.round(g/l);for(let n=e;n<t;n++){let e=(n*o+c)*4;for(let t=(n*o+s)*4;t<e;t+=4)f[t]=p,f[t+1]=m,f[t+2]=h,f[t+3]=g}}}return d.putImageData(new ImageData(f,o,c),0,0),l},optionTypes:s2,options:c2,defaults:c2,description:`Moving areas become pixelated — privacy/censorship or artistic motion effect`,temporal:!0});const u2=Math.sqrt(3),d2=(e,t)=>{let n=-e-t,r=Math.round(e),i=Math.round(n),a=Math.round(t),o=Math.abs(r-e),s=Math.abs(i-n),c=Math.abs(a-t);return o>s&&o>c?r=-i-a:c>=s&&(a=-r-i),[r,a]},f2=(e,t,n)=>{let r=e-n,i=t-n,a=(u2/3*r-i/3)/n,o=2/3*i/n;return d2(a,o)},p2=(e,t,n)=>[n*u2*(e+t/2)+n,n*1.5*t+n],m2=(e,t)=>e[0]===t[0]&&e[1]===t[1],h2={cellSize:{type:K,range:[4,64],step:1,default:16,desc:`Hex cell diameter in pixels`},outline:{type:P,default:!1,desc:`Draw 1px seams between neighboring hex cells`},outlineColor:{type:S,default:[0,0,0],desc:`Outline color when seam drawing is enabled`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},g2={cellSize:h2.cellSize.default,outline:h2.outline.default,outlineColor:h2.outlineColor.default,palette:{...h2.palette.default,options:{levels:256}}};let _2=null;var e4=U({name:`Hex Pixelate`,func:(e,t=g2)=>{let{cellSize:n,outline:r,outlineColor:i,palette:a}=t,o=e.width,l=e.height,u=Math.max(2,n*.5);if(pn()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:s,canvas:c}=t,f=(e=>_2||={hex:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_size;
uniform int   u_outline;
uniform vec3  u_outlineColor;

const float SQRT3 = 1.7320508;

vec2 roundHex(float qf, float rf) {
  float x = qf;
  float z = rf;
  float y = -x - z;
  float rx = floor(x + 0.5);
  float ry = floor(y + 0.5);
  float rz = floor(z + 0.5);
  float xDiff = abs(rx - x);
  float yDiff = abs(ry - y);
  float zDiff = abs(rz - z);
  if (xDiff > yDiff && xDiff > zDiff) rx = -ry - rz;
  else if (zDiff >= yDiff) rz = -rx - ry;
  return vec2(rx, rz);
}

vec2 pxToHex(float x, float y) {
  float px = x - u_size;
  float py = y - u_size;
  float q = (SQRT3 / 3.0 * px - py / 3.0) / u_size;
  float r = (2.0 / 3.0 * py) / u_size;
  return roundHex(q, r);
}

vec2 hexToCenter(vec2 qr) {
  return vec2(
    u_size * SQRT3 * (qr.x + qr.y * 0.5) + u_size,
    u_size * 1.5 * qr.y + u_size
  );
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  vec2 cell = pxToHex(x, y);

  if (u_outline == 1) {
    vec2 right = pxToHex(min(u_res.x - 1.0, x + 1.0), y);
    vec2 down = pxToHex(x, min(u_res.y - 1.0, y + 1.0));
    if (right != cell || down != cell) {
      fragColor = vec4(u_outlineColor, 1.0);
      return;
    }
  }

  vec2 c = hexToCenter(cell);
  float sx = clamp(floor(c.x + 0.5), 0.0, u_res.x - 1.0);
  float sy = clamp(floor(c.y + 0.5), 0.0, u_res.y - 1.0);
  vec2 uv = vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y);
  fragColor = texture(u_source, uv);
}
`,[`u_source`,`u_res`,`u_size`,`u_outline`,`u_outlineColor`])})(s),p=V(s);X(c,o,l);let h=L(s,`hexPixelate:source`,o,l);T(s,h,e),q(s,null,o,l,f.hex,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,h.tex),s.uniform1i(f.hex.uniforms.u_source,0),s.uniform2f(f.hex.uniforms.u_res,o,l),s.uniform1f(f.hex.uniforms.u_size,u),s.uniform1i(f.hex.uniforms.u_outline,+!!r),s.uniform3f(f.hex.uniforms.u_outlineColor,i[0]/255,i[1]/255,i[2]/255)},p);let g=H(c,o,l);if(g){let e=Z(a),t=e?g:d(g,o,l,a);if(t)return m(`Hex Pixelate`,`WebGL2`,`size=${n}${e?``:`+palettePass`}`),t}}}w(`Hex Pixelate`,!1,`fallback JS`);let p=s(e,!1),h=e.getContext(`2d`),g=p.getContext(`2d`);if(!h||!g)return e;let _=h.getImageData(0,0,o,l).data,v=new Uint8ClampedArray(_.length);for(let e=0;e<l;e++)for(let t=0;t<o;t++){let n=f2(t,e,u),s=G(t,e,o);if(r){let r=f2(Math.min(o-1,t+1),e,u),a=f2(t,Math.min(l-1,e+1),u);if(!m2(n,r)||!m2(n,a)){v[s]=i[0],v[s+1]=i[1],v[s+2]=i[2],v[s+3]=255;continue}}let[d,p]=p2(n[0],n[1],u),m=c(0,o-1,Math.round(d)),h=c(0,l-1,Math.round(p)),g=G(m,h,o),y=N(a,f(_[g],_[g+1],_[g+2],_[g+3]),a.options);v[s]=y[0],v[s+1]=y[1],v[s+2]=y[2],v[s+3]=_[g+3]}return g.putImageData(new ImageData(v,o,l),0,0),p},optionTypes:h2,options:g2,defaults:g2});let t4=null;const n4=(e,t,n,r,i,a,o)=>{let s=Y();if(!s)return null;let{gl:c,canvas:l}=s,u=(e=>t4||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform float u_low;       // 0..255
uniform float u_high;      // 0..255
uniform int   u_invert;    // 1 = invert
uniform int   u_bgMode;    // 0 = transparent, 1 = black, 2 = white

void main() {
  vec4 c = texture(u_source, v_uv);
  vec3 src = c.rgb * 255.0;
  float lum = 0.2126 * src.r + 0.7152 * src.g + 0.0722 * src.b;
  float mask;
  if (u_low == u_high) {
    mask = lum < u_low ? 0.0 : 1.0;
  } else {
    float t = clamp((lum - u_low) / (u_high - u_low), 0.0, 1.0);
    mask = t * t * (3.0 - 2.0 * t);
  }
  if (u_invert == 1) mask = 1.0 - mask;

  if (u_bgMode == 0) {
    float a = floor(mask * c.a * 255.0 + 0.5) / 255.0;
    fragColor = vec4(c.rgb, a);
  } else {
    float bg = u_bgMode == 2 ? 1.0 : 0.0;
    vec3 out3 = floor(src * mask + bg * 255.0 * (1.0 - mask) + 0.5) / 255.0;
    fragColor = vec4(out3, c.a);
  }
}
`,[`u_source`,`u_low`,`u_high`,`u_invert`,`u_bgMode`])})(c),d=V(c);X(l,t,n);let f=L(c,`lumaMatte:source`,t,n);return T(c,f,e),q(c,null,t,n,u.prog,()=>{c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,f.tex),c.uniform1i(u.prog.uniforms.u_source,0),c.uniform1f(u.prog.uniforms.u_low,r),c.uniform1f(u.prog.uniforms.u_high,i),c.uniform1i(u.prog.uniforms.u_invert,+!!a),c.uniform1i(u.prog.uniforms.u_bgMode,o)},d),H(l,t,n)},r4={TRANSPARENT:`TRANSPARENT`,BLACK:`BLACK`,WHITE:`WHITE`},i4={threshold:{type:K,range:[0,255],step:1,default:128,desc:`Luminance threshold used to build the matte`},feather:{type:K,range:[0,80],step:1,default:16,desc:`Soft transition width around the threshold`},invert:{type:P,default:!1,desc:`Flip which side of the threshold is kept`},backgroundMode:{type:B,options:[{name:`Transparent`,value:r4.TRANSPARENT},{name:`Black`,value:r4.BLACK},{name:`White`,value:r4.WHITE}],default:r4.BLACK,desc:`What to show behind pixels rejected by the matte`}},a4={threshold:i4.threshold.default,feather:i4.feather.default,invert:i4.invert.default,backgroundMode:i4.backgroundMode.default};var o4=U({name:`Luma Matte`,func:(e,t=a4)=>{let{threshold:n,feather:r,invert:i,backgroundMode:a}=t,o=e.width,s=e.height,c=Math.max(0,n-r),l=Math.min(255,n+r),u=a===r4.TRANSPARENT?0:a===r4.BLACK?1:2,d=n4(e,o,s,c,l,i,u);return d?(m(`Luma Matte`,`WebGL2`,`t=${n} feather=${r} bg=${a}`),d):e},optionTypes:i4,options:a4,defaults:a4,requiresGL:!0});const s4={spread:{type:K,range:[0,12],step:1,default:4,desc:`Maximum capillary reach of dark ink along the paper fibers`},absorbency:{type:K,range:[0,1],step:.05,default:.55,desc:`How strongly neighboring ink transfers through the porous sheet`},paperTint:{type:S,default:[242,235,217],desc:`Base color of the unprinted paper`},inkColor:{type:S,default:[24,18,14],desc:`Color of the deposited ink after liquid absorption`},grain:{type:K,range:[0,1],step:.05,default:.22,desc:`Fine and broad paper-fiber texture in the unprinted substrate`},fiberAngle:{type:K,range:[0,180],step:1,default:8,desc:`Dominant in-plane paper-fiber direction in degrees`},anisotropy:{type:K,range:[0,1],step:.05,default:.65,desc:`Difference between capillary reach along and across the fibers`},feather:{type:K,range:[0,1],step:.05,default:.35,desc:`Softness and partial saturation at the outer wet-ink boundary`}},c4={spread:s4.spread.default,absorbency:s4.absorbency.default,paperTint:s4.paperTint.default,inkColor:s4.inkColor.default,grain:s4.grain.default,fiberAngle:s4.fiberAngle.default,anisotropy:s4.anisotropy.default,feather:s4.feather.default};let l4=null;var u4=U({name:`Ink Bleed`,func:(e,t=c4)=>{let{spread:n,absorbency:r,paperTint:i,inkColor:a,grain:o,fiberAngle:s,anisotropy:c,feather:l}={...c4,...t},u=e.width,d=e.height,f=Y();if(!f)return e;let{gl:p,canvas:h}=f,g=(e=>(l4||={ink:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2 u_res;
uniform int u_spread;
uniform float u_absorbency;
uniform vec3 u_paperTint;
uniform vec3 u_inkColor;
uniform float u_grain;
uniform float u_fiberAngle;
uniform float u_anisotropy;
uniform float u_feather;

float hash21(vec2 point) {
  vec3 p = fract(vec3(point.xyx) * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float valueNoise(vec2 point) {
  vec2 cell = floor(point);
  vec2 local = fract(point);
  local = local * local * (3.0 - 2.0 * local);
  float a = hash21(cell);
  float b = hash21(cell + vec2(1.0, 0.0));
  float c = hash21(cell + vec2(0.0, 1.0));
  float d = hash21(cell + vec2(1.0));
  return mix(mix(a, b, local.x), mix(c, d, local.x), local.y);
}

float inkAt(vec2 pixel) {
  vec3 color = texture(u_source, clamp((pixel + 0.5) / u_res, vec2(0.0), vec2(1.0))).rgb;
  return 1.0 - dot(color, vec3(0.2126, 0.7152, 0.0722));
}

void main() {
  vec2 pixel = floor(v_uv * u_res);
  vec4 source = texture(u_source, (pixel + 0.5) / u_res);
  float coverage = 1.0 - dot(source.rgb, vec3(0.2126, 0.7152, 0.0722));

  float sheetVariation = valueNoise(pixel / 22.0);
  float angle = radians(u_fiberAngle) + (sheetVariation - 0.5) * 1.15 * u_anisotropy;
  vec2 along = vec2(cos(angle), sin(angle));
  vec2 across = vec2(-along.y, along.x);
  float alongReach = mix(0.8, 1.35, u_anisotropy);
  float acrossReach = mix(0.8, 0.42, u_anisotropy);
  float spreadScale = max(1.0, float(u_spread) + 1.0);

  for (int stepIndex = 1; stepIndex <= 12; stepIndex++) {
    if (stepIndex > u_spread) break;
    float stepDistance = float(stepIndex);
    float falloff = max(0.0, 1.0 - stepDistance / spreadScale);
    float poreReach = mix(0.62, 1.18, valueNoise(pixel * 0.11 + float(stepIndex) * 5.7));
    float transfer = u_absorbency * falloff * poreReach;

    vec2 alongOffset = along * stepDistance * alongReach;
    vec2 acrossOffset = across * stepDistance * acrossReach;
    coverage = max(coverage, inkAt(pixel + alongOffset) * transfer);
    coverage = max(coverage, inkAt(pixel - alongOffset) * transfer);
    coverage = max(coverage, inkAt(pixel + acrossOffset) * transfer * 0.82);
    coverage = max(coverage, inkAt(pixel - acrossOffset) * transfer * 0.82);

    vec2 branch = normalize(along + across * (valueNoise(pixel / 9.0 + stepDistance) - 0.5));
    coverage = max(coverage, inkAt(pixel + branch * stepDistance) * transfer * 0.72);
    coverage = max(coverage, inkAt(pixel - branch * stepDistance) * transfer * 0.72);
  }

  coverage = clamp(mix(smoothstep(0.03, 0.94, coverage), coverage, u_feather), 0.0, 1.0);
  // Fiber orientation is axial: 0° and 180° describe the same sheet. Anchor
  // the texture at the image centre and discard coordinate sign so reversing
  // the axis does not select a different paper realization.
  vec2 centredPixel = pixel - u_res * 0.5;
  float longFiber = sin(abs(dot(centredPixel, across)) * 0.19 + valueNoise(pixel / 31.0) * 6.28318);
  float fiberTexture = longFiber * 0.5 + 0.5;
  float fineTexture = hash21(pixel);
  float paperVariation = ((fiberTexture - 0.5) * 0.045 + (fineTexture - 0.5) * 0.035) * u_grain;
  vec3 paper = clamp(u_paperTint * (1.0 + paperVariation), 0.0, 1.0);

  float inkGranulation = mix(0.88, 1.08, valueNoise(pixel * 0.23 + 19.0));
  vec3 depositedInk = clamp(u_inkColor * inkGranulation, 0.0, 1.0);
  vec3 result = mix(paper, depositedInk, coverage);
  fragColor = vec4(result, source.a);
}
`,[`u_source`,`u_res`,`u_spread`,`u_absorbency`,`u_paperTint`,`u_inkColor`,`u_grain`,`u_fiberAngle`,`u_anisotropy`,`u_feather`])}).ink)(p),_=V(p);X(h,u,d);let v=L(p,`inkBleed:source`,u,d);T(p,v,e),q(p,null,u,d,g,()=>{p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,v.tex),p.uniform1i(g.uniforms.u_source,0),p.uniform2f(g.uniforms.u_res,u,d),p.uniform1i(g.uniforms.u_spread,Math.max(0,Math.min(12,Math.round(n)))),p.uniform1f(g.uniforms.u_absorbency,r),p.uniform3f(g.uniforms.u_paperTint,i[0]/255,i[1]/255,i[2]/255),p.uniform3f(g.uniforms.u_inkColor,a[0]/255,a[1]/255,a[2]/255),p.uniform1f(g.uniforms.u_grain,o),p.uniform1f(g.uniforms.u_fiberAngle,s),p.uniform1f(g.uniforms.u_anisotropy,c),p.uniform1f(g.uniforms.u_feather,l)},_);let y=H(h,u,d);return m(`Ink Bleed`,`WebGL2`,`spread=${n} absorbency=${r}`),y??e},optionTypes:s4,options:c4,defaults:c4,description:`Dark ink wicks through an anisotropic paper-fiber field with heterogeneous capillary edges`,requiresGL:!0});const d4={ACES:0,REINHARD:1,UNCHARTED2:2,TEAL_ORANGE:3,BLEACH_BYPASS:4,CROSS_PROCESS:5,KODACHROME:6,FADED_FILM:7,TECHNICOLOR:8,MATRIX_GREEN:9,AMBER_NOIR:10,COLD_WINTER:11,LOMO:12,VELVIA:13,PORTRA:14,TRIX_BW:15,DUNE:16,MOONRISE:17,CLARENDON:18,NASHVILLE:19,MAGIC_HOUR:20,JOHN_WICK:21,WES_ANDERSON:22,FURY_ROAD:23,NEGATIVE:24,KODAK_GOLD:25,FUJI_PRO_400H:26,CINESTILL_800T:27,ILFORD_HP5:28,EKTACHROME:29,AGFA_VISTA:30,DEAKINS:31,AMELIE:32,SAVING_RYAN:33,THREE_HUNDRED:34,BLADE_RUNNER:35,SIN_CITY:36,BREAKING_BAD:37,MR_ROBOT:38,REVENANT:39,INCEPTION:40,DRIVE:41,STRANGER_THINGS:42,JOKER_2019:43};let f4=null;const p4=(e,t,n,r,i,a)=>{let o=Y();if(!o)return null;let{gl:s,canvas:c}=o,l=(e=>f4||={lut:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform int   u_preset;
uniform float u_strength;
uniform float u_exposure;   // stops

float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

// ACES filmic, Narkowicz 2015 approximation — widely used real-time tonemap.
vec3 aces(vec3 x) {
  const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

// Simple Reinhard — cheap dynamic-range compression.
vec3 reinhard(vec3 x) { return x / (1.0 + x); }

// Uncharted 2 / Hable — a classic game-engine filmic curve.
vec3 _hable(vec3 x) {
  const float A = 0.15, B = 0.50, C = 0.10, D = 0.20, E = 0.02, F = 0.30;
  return ((x * (A * x + C * B) + D * E) / (x * (A * x + B) + D * F)) - E / F;
}
vec3 uncharted2(vec3 x) {
  const float W = 11.2;
  return _hable(x * 2.0) / _hable(vec3(W));
}

// Teal & Orange — pushes shadows cool, highlights warm, with sat boost.
vec3 tealOrange(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r += (l - 0.4) * 0.22;
  y.g += (l - 0.5) * 0.05;
  y.b -= (l - 0.5) * 0.28;
  y.b = max(y.b, x.b * 0.7);       // don't crush shadows' blue entirely
  vec3 gray = vec3(luma(y));
  return mix(gray, y, 1.25);
}

// Bleach Bypass — film chem skip: washed, contrasty, low-sat.
vec3 bleachBypass(vec3 x) {
  float l = luma(x);
  vec3 desat = mix(vec3(l), x, 0.4);
  return (desat - 0.5) * 1.35 + 0.5;
}

// Cross Process — per-channel S-curves, different offsets.
vec3 crossProcess(vec3 x) {
  vec3 y;
  y.r = pow(clamp(x.r, 0.0, 1.0), 0.85) * 1.05;
  y.g = smoothstep(0.05, 0.95, x.g);
  y.b = mix(0.05, 0.95, pow(clamp(x.b, 0.0, 1.0), 1.25));
  return y;
}

// Kodachrome — warm saturated vintage.
vec3 kodachrome(vec3 x) {
  vec3 y = pow(x, vec3(0.92));
  y.r *= 1.08; y.g *= 1.02; y.b *= 0.92;
  float l = luma(y);
  return mix(vec3(l), y, 1.3);
}

// Faded Film — lifted blacks, reduced contrast, slight warm shadows.
vec3 fadedFilm(vec3 x) {
  vec3 y = x * 0.82 + 0.12;
  y.r += max(0.0, 0.12 - x.r) * 0.6;
  y.b -= max(0.0, 0.12 - x.b) * 0.3;
  return y;
}

// Technicolor — 3-strip saturation pump with slight warm tint.
vec3 technicolor(vec3 x) {
  float l = luma(x);
  vec3 sat = mix(vec3(l), x, 1.5);
  sat.r *= 1.05; sat.g *= 0.98; sat.b *= 1.02;
  return sat;
}

// Matrix — heavy green cast and crushed shadows.
vec3 matrixGreen(vec3 x) {
  float l = luma(x);
  vec3 y = vec3(l * 0.35, l * 1.15, l * 0.4);
  y = (y - 0.5) * 1.2 + 0.5;
  return y;
}

// Amber Noir — Blade Runner 2049 style amber/orange neutral.
vec3 amberNoir(vec3 x) {
  float l = luma(x);
  vec3 amber = vec3(1.0, 0.75, 0.35);
  vec3 shadow = vec3(0.1, 0.08, 0.05);
  vec3 y = mix(shadow, amber, smoothstep(0.0, 1.0, l));
  return mix(vec3(l), y, 0.85);
}

// Cold Winter — desaturated, blue-shifted, lifted blacks.
vec3 coldWinter(vec3 x) {
  float l = luma(x);
  vec3 cool = vec3(0.75, 0.9, 1.05);
  vec3 y = x * cool;
  y = mix(vec3(l), y, 0.55);
  y = y * 0.88 + 0.08;
  return y;
}

// Lomo — punchy saturation + lifted warm shadows. No vignette (that's a
// separate filter); this is pure colour.
vec3 lomo(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 1.45);
  y.r = pow(clamp(y.r, 0.0, 1.0), 0.9);
  y.b = pow(clamp(y.b, 0.0, 1.0), 1.15);
  y += vec3(0.04, 0.02, -0.02);     // warm cast
  y = (y - 0.5) * 1.15 + 0.5;        // contrast
  return y;
}

// Velvia (Fuji) — ultra-saturated, slight blue-green shift. Landscapes.
vec3 velvia(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 1.7);
  y.g *= 1.05;
  y.b *= 1.08;
  return pow(clamp(y, 0.0, 1.0), vec3(0.95));
}

// Portra (Kodak) — soft skin tones, muted saturation, warm lift.
vec3 portra(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 0.82);
  y = y * 0.92 + 0.06;
  y.r *= 1.06;
  y.g *= 1.02;
  y.b *= 0.95;
  return y;
}

// Tri-X B&W — punchy classic film monochrome.
vec3 trixBW(vec3 x) {
  float l = luma(x);
  l = (l - 0.5) * 1.25 + 0.5;
  // Slight mid-tone lift (a mild S-curve).
  l = l + sin(l * 3.14159) * 0.04;
  return vec3(l);
}

// Dune — deep orange desert with crushed shadows.
vec3 dune(vec3 x) {
  float l = luma(x);
  vec3 orange = vec3(1.05, 0.55, 0.15);
  vec3 shadow = vec3(0.12, 0.05, 0.0);
  float t = smoothstep(0.0, 1.0, l);
  vec3 y = mix(shadow, orange, t);
  return mix(vec3(l), y, 0.9);
}

// Moonrise — cool desaturated with slight teal cast.
vec3 moonrise(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 0.55);
  y.r *= 0.92;
  y.g *= 0.98;
  y.b *= 1.08;
  y = y * 0.9 + 0.08;
  return y;
}

// Clarendon — bright punch: cyan shadows, cool highlights, high sat.
vec3 clarendon(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 1.3);
  // Lift shadows toward cyan.
  y += vec3(-0.05, 0.05, 0.08) * (1.0 - l);
  // Brighten highlights slightly.
  y += vec3(0.04, 0.04, 0.06) * l;
  return y;
}

// Nashville — warm pink cast with faded contrast.
vec3 nashville(vec3 x) {
  vec3 y = x * 0.9 + vec3(0.08, 0.02, 0.0);
  y.r = pow(clamp(y.r, 0.0, 1.0), 0.9);
  y.b = pow(clamp(y.b, 0.0, 1.0), 1.1);
  return y;
}

// Magic Hour — golden/magenta sunset wash.
vec3 magicHour(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r += (1.0 - l) * 0.05 + l * 0.1;
  y.g += l * 0.03;
  y.b -= l * 0.08;
  y += vec3(0.03, -0.01, 0.02);      // slight magenta lift in shadows
  return mix(vec3(l), y, 1.1);
}

// John Wick — cool dark teal, heavy contrast, desaturated reds.
vec3 johnWick(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 0.7);
  y.r *= 0.85;
  y.b *= 1.1;
  y.g *= 1.02;
  y = (y - 0.5) * 1.25 + 0.5;
  return y * 0.88;
}

// Wes Anderson — symmetric pastel palette with warm mids.
vec3 wesAnderson(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 0.75);    // desaturate
  y = y * 0.85 + 0.15;                // lift blacks, compress whites
  y.r += 0.03;
  y.b -= 0.02;
  return pow(clamp(y, 0.0, 1.0), vec3(0.92));
}

// Fury Road — extreme teal/orange crunch with crushed blacks.
vec3 furyRoad(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r += (l - 0.4) * 0.35;
  y.b -= (l - 0.5) * 0.4;
  y.b = max(y.b, x.b * 0.5);
  vec3 gray = vec3(luma(y));
  y = mix(gray, y, 1.55);
  y = (y - 0.5) * 1.3 + 0.5;
  return y;
}

// Negative — colour inversion, clipped.
vec3 negativ(vec3 x) {
  return 1.0 - clamp(x, 0.0, 1.0);
}

// Kodak Gold 200 — warm amateur colour negative, amber shadows.
vec3 kodakGold(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r *= 1.08; y.g *= 1.02; y.b *= 0.88;
  y += vec3(0.03, 0.01, -0.02) * (1.0 - l);
  return mix(vec3(luma(y)), y, 1.1);
}

// Fuji Pro 400H — pastel wedding film, lifted blacks, gentle cyan cast.
vec3 fujiPro400H(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 0.7);
  y = y * 0.85 + 0.14;
  y.r *= 0.98; y.g *= 1.01; y.b *= 1.04;
  return y;
}

// CineStill 800T — tungsten-balanced, pink halation in highlights,
// cool shadows. Real halation is spatial; this fakes just the colour shift.
vec3 cinestill800T(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.b += (1.0 - l) * 0.08;
  y.r -= (1.0 - l) * 0.02;
  y.r += l * l * 0.12;
  y.b += l * l * 0.05;
  return mix(vec3(luma(y)), y, 1.15);
}

// Ilford HP5+ — grainy classic B&W, contrastier than Tri-X.
vec3 ilfordHP5(vec3 x) {
  float l = luma(x);
  l = pow(clamp(l, 0.0, 1.0), 0.9);
  l = (l - 0.5) * 1.18 + 0.5;
  return vec3(l);
}

// Ektachrome — cool saturated slide film, cyan shadows.
vec3 ektachrome(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 1.3);
  y.r *= 0.98; y.b *= 1.07;
  return (y - 0.5) * 1.05 + 0.5;
}

// Agfa Vista — red-shifted warm consumer film.
vec3 agfaVista(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r *= 1.12; y.g *= 1.02; y.b *= 0.92;
  y = mix(vec3(l), y, 1.15);
  return y * 0.92 + 0.06;
}

// Deakins — Roger-Deakins-style moody cool desaturation.
vec3 deakins(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 0.5);
  y.r *= 0.96; y.b *= 1.05;
  return (y - 0.5) * 1.1 + 0.5 - 0.03;
}

// Amelie — warm storybook green-red, muted blues.
vec3 amelie(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r *= 1.15; y.g *= 1.1; y.b *= 0.82;
  y += vec3(0.02, 0.03, -0.02);
  return mix(vec3(luma(y)), y, 1.2);
}

// Saving Private Ryan — heavy bleach-bypass war grade: desaturated with
// punched mid contrast, slight warm yellow cast.
vec3 savingRyan(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 0.22);
  y = (y - 0.5) * 1.45 + 0.5;
  y.r *= 1.05; y.g *= 1.02; y.b *= 0.88;
  return y;
}

// 300 — gritty orange-brown with crushed teal-shadow, saturated mids.
vec3 threeHundred(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r += (l - 0.3) * 0.25;
  y.g *= 0.85;
  y.b -= l * 0.25;
  y.b = max(y.b, 0.02);
  y = mix(vec3(luma(y)), y, 1.4);
  return (y - 0.5) * 1.15 + 0.5;
}

// Blade Runner (1982) — smoky blue shadows with neon amber highlights.
vec3 bladeRunner(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.b += (1.0 - l) * 0.18;
  y.r += l * l * 0.2;
  y.g += (1.0 - l) * 0.05;
  y = mix(vec3(luma(y)), y, 0.9);
  return y * 0.92 + 0.04;
}

// Sin City — brutal high-contrast B&W with crushed blacks.
vec3 sinCity(vec3 x) {
  float l = luma(x);
  l = (l - 0.5) * 1.8 + 0.5;
  l = smoothstep(0.05, 0.95, l);
  return vec3(l);
}

// Breaking Bad — Albuquerque desert yellow tint, low cyan.
vec3 breakingBad(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r *= 1.08;
  y.g *= 1.06;
  y.b *= 0.78;
  y += vec3(0.03, 0.02, -0.02);
  return mix(vec3(luma(y)), y, 1.15);
}

// Mr. Robot — desaturated warm-green hacker grade, crushed cyan.
vec3 mrRobot(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 0.55);
  y.r *= 0.95;
  y.g *= 1.08;
  y.b *= 0.88;
  return (y - 0.5) * 1.08 + 0.5;
}

// The Revenant — cold muted blue-gray, lifted blacks, natural-light feel.
vec3 revenant(vec3 x) {
  float l = luma(x);
  vec3 y = mix(vec3(l), x, 0.55);
  y.r *= 0.92;
  y.g *= 0.96;
  y.b *= 1.08;
  return y * 0.92 + 0.08;
}

// Inception — steel-blue shadows, vivid orange highlights.
vec3 inception(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r += (l - 0.4) * 0.25;
  y.b += (0.5 - l) * 0.25;
  y.b = max(y.b, x.b * 0.6);
  y.g *= 0.98;
  y = mix(vec3(luma(y)), y, 1.3);
  return y;
}

// Drive — neon magenta-pink over teal, low mid-sat.
vec3 drive(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r += l * 0.1;
  y.b += l * 0.08 + (1.0 - l) * 0.1;
  y.g *= 0.88;
  y += vec3(0.03, -0.02, 0.03);
  return mix(vec3(luma(y)), y, 1.15);
}

// Stranger Things — 80s teal shadows with red highlights.
vec3 strangerThings(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.b += (1.0 - l) * 0.12;
  y.g += (1.0 - l) * 0.04;
  y.r += l * l * 0.18;
  y.r = max(y.r, x.r);
  return mix(vec3(luma(y)), y, 1.2);
}

// Joker (2019) — sickly green-yellow cast, crushed shadows.
vec3 joker2019(vec3 x) {
  float l = luma(x);
  vec3 y = x;
  y.r *= 1.05;
  y.g *= 1.1;
  y.b *= 0.75;
  y += vec3(-0.02, 0.04, -0.03);
  y = mix(vec3(luma(y)), y, 1.25);
  return (y - 0.5) * 1.1 + 0.5;
}

void main() {
  vec4 s = texture(u_source, v_uv);
  vec3 rgb = s.rgb * exp2(u_exposure);
  vec3 g;
  if      (u_preset == 0)  g = aces(rgb);
  else if (u_preset == 1)  g = reinhard(rgb);
  else if (u_preset == 2)  g = uncharted2(rgb);
  else if (u_preset == 3)  g = tealOrange(rgb);
  else if (u_preset == 4)  g = bleachBypass(rgb);
  else if (u_preset == 5)  g = crossProcess(rgb);
  else if (u_preset == 6)  g = kodachrome(rgb);
  else if (u_preset == 7)  g = fadedFilm(rgb);
  else if (u_preset == 8)  g = technicolor(rgb);
  else if (u_preset == 9)  g = matrixGreen(rgb);
  else if (u_preset == 10) g = amberNoir(rgb);
  else if (u_preset == 11) g = coldWinter(rgb);
  else if (u_preset == 12) g = lomo(rgb);
  else if (u_preset == 13) g = velvia(rgb);
  else if (u_preset == 14) g = portra(rgb);
  else if (u_preset == 15) g = trixBW(rgb);
  else if (u_preset == 16) g = dune(rgb);
  else if (u_preset == 17) g = moonrise(rgb);
  else if (u_preset == 18) g = clarendon(rgb);
  else if (u_preset == 19) g = nashville(rgb);
  else if (u_preset == 20) g = magicHour(rgb);
  else if (u_preset == 21) g = johnWick(rgb);
  else if (u_preset == 22) g = wesAnderson(rgb);
  else if (u_preset == 23) g = furyRoad(rgb);
  else if (u_preset == 24) g = negativ(rgb);
  else if (u_preset == 25) g = kodakGold(rgb);
  else if (u_preset == 26) g = fujiPro400H(rgb);
  else if (u_preset == 27) g = cinestill800T(rgb);
  else if (u_preset == 28) g = ilfordHP5(rgb);
  else if (u_preset == 29) g = ektachrome(rgb);
  else if (u_preset == 30) g = agfaVista(rgb);
  else if (u_preset == 31) g = deakins(rgb);
  else if (u_preset == 32) g = amelie(rgb);
  else if (u_preset == 33) g = savingRyan(rgb);
  else if (u_preset == 34) g = threeHundred(rgb);
  else if (u_preset == 35) g = bladeRunner(rgb);
  else if (u_preset == 36) g = sinCity(rgb);
  else if (u_preset == 37) g = breakingBad(rgb);
  else if (u_preset == 38) g = mrRobot(rgb);
  else if (u_preset == 39) g = revenant(rgb);
  else if (u_preset == 40) g = inception(rgb);
  else if (u_preset == 41) g = drive(rgb);
  else if (u_preset == 42) g = strangerThings(rgb);
  else                     g = joker2019(rgb);

  vec3 o = mix(s.rgb, g, u_strength);
  fragColor = vec4(clamp(o, 0.0, 1.0), s.a);
}
`,[`u_source`,`u_preset`,`u_strength`,`u_exposure`])})(s),u=V(s);X(c,t,n);let d=L(s,`lut:source`,t,n);return T(s,d,e),q(s,null,t,n,l.lut,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,d.tex),s.uniform1i(l.lut.uniforms.u_source,0),s.uniform1i(l.lut.uniforms.u_preset,r),s.uniform1f(l.lut.uniforms.u_strength,i),s.uniform1f(l.lut.uniforms.u_exposure,a)},u),H(c,t,n)},m4={ACES:`ACES Filmic`,REINHARD:`Reinhard`,UNCHARTED2:`Uncharted 2 (Hable)`,TEAL_ORANGE:`Teal & Orange`,BLEACH_BYPASS:`Bleach Bypass`,CROSS_PROCESS:`Cross Process`,KODACHROME:`Kodachrome`,FADED_FILM:`Faded Film`,TECHNICOLOR:`Technicolor`,MATRIX_GREEN:`Matrix Green`,AMBER_NOIR:`Amber Noir`,COLD_WINTER:`Cold Winter`,LOMO:`Lomo`,VELVIA:`Velvia (Fuji)`,PORTRA:`Portra (Kodak)`,TRIX_BW:`Tri-X B&W`,DUNE:`Dune`,MOONRISE:`Moonrise`,CLARENDON:`Clarendon`,NASHVILLE:`Nashville`,MAGIC_HOUR:`Magic Hour`,JOHN_WICK:`John Wick`,WES_ANDERSON:`Wes Anderson`,FURY_ROAD:`Fury Road`,NEGATIVE:`Negative`,KODAK_GOLD:`Kodak Gold 200`,FUJI_PRO_400H:`Fuji Pro 400H`,CINESTILL_800T:`CineStill 800T`,ILFORD_HP5:`Ilford HP5+`,EKTACHROME:`Kodak Ektachrome`,AGFA_VISTA:`Agfa Vista`,DEAKINS:`Deakins (cool moody)`,AMELIE:`Amélie (storybook)`,SAVING_RYAN:`Saving Private Ryan`,THREE_HUNDRED:`300`,BLADE_RUNNER:`Blade Runner (1982)`,SIN_CITY:`Sin City`,BREAKING_BAD:`Breaking Bad`,MR_ROBOT:`Mr. Robot`,REVENANT:`The Revenant`,INCEPTION:`Inception`,DRIVE:`Drive`,STRANGER_THINGS:`Stranger Things`,JOKER_2019:`Joker (2019)`},h4={preset:{type:B,options:(/* @__PURE__ */ `ACES.REINHARD.UNCHARTED2.TEAL_ORANGE.BLEACH_BYPASS.CROSS_PROCESS.KODACHROME.FADED_FILM.TECHNICOLOR.MATRIX_GREEN.AMBER_NOIR.COLD_WINTER.LOMO.VELVIA.PORTRA.TRIX_BW.DUNE.MOONRISE.CLARENDON.NASHVILLE.MAGIC_HOUR.JOHN_WICK.WES_ANDERSON.FURY_ROAD.NEGATIVE.KODAK_GOLD.FUJI_PRO_400H.CINESTILL_800T.ILFORD_HP5.EKTACHROME.AGFA_VISTA.DEAKINS.AMELIE.SAVING_RYAN.THREE_HUNDRED.BLADE_RUNNER.SIN_CITY.BREAKING_BAD.MR_ROBOT.REVENANT.INCEPTION.DRIVE.STRANGER_THINGS.JOKER_2019`.split(`.`)).map(e=>({name:m4[e],value:e})),default:`ACES`,desc:`Colour-grade lookup — iconic tonemap and film-style looks`},strength:{type:K,range:[0,1.5],step:.05,default:1,desc:`Blend/overshoot toward graded image (0 = source, 1 = fully graded, >1 = push past grade for extreme looks)`},exposure:{type:K,range:[-5,5],step:.1,default:0,desc:`Pre-grade exposure in stops (2^exposure multiplier)`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},g4={preset:h4.preset.default,strength:h4.strength.default,exposure:h4.exposure.default,palette:{...h4.palette.default,options:{levels:256}}};var _4=U({name:`LUT`,func:(e,t=g4)=>{let{preset:n,strength:r,exposure:i,palette:a}=t,o=e.width,s=e.height,c=d4[n]??0,l=p4(e,o,s,c,r,i);if(!l)return e;let u=Z(a),f=u?l:d(l,o,s,a);return m(`LUT`,`WebGL2`,`${n} str=${r}${u?``:`+palettePass`}`),f??e},optionTypes:h4,options:g4,defaults:g4,description:`Colour grading lookup with iconic tonemaps (ACES, Reinhard, Hable) and film styles (Teal & Orange, Bleach Bypass, Kodachrome, Technicolor, Cross Process, Matrix Green, Amber Noir, Faded Film, Cold Winter)`,requiresGL:!0});let e3=null;const t3={sunsetCircuit:0,muteCity:1,stormRun:2},n3=(e,t,n,r)=>{let i=Y();if(!i)return null;let{gl:a,canvas:o}=i,s=(e=>e3||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_horizon;
uniform float u_fov;          // degrees
uniform float u_yaw;          // radians
uniform float u_pitch;        // radians
uniform float u_roll;         // radians
uniform float u_cameraX;
uniform float u_cameraY;
uniform float u_cameraZ;
uniform float u_tile;         // 0 or 1
uniform float u_fly;          // 0 or 1 — toggles sy wrap when tile is off
uniform float u_sky;          // 0 or 1
uniform int   u_skyStyle;     // 0 sunsetCircuit, 1 muteCity, 2 stormRun
uniform float u_skyGlow;
uniform float u_skyBands;
uniform float u_skyTwist;
uniform float u_levels;       // >1 = nearest-palette quantise, else pass-through
uniform float u_yawDeg;       // for sky (same as u_yaw * 180/PI but kept separate to avoid accumulated error)
uniform float u_rollDeg;

const float PI = 3.14159265;

vec3 rotateX(vec3 v, float a) {
  float c = cos(a), s = sin(a);
  return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c);
}
vec3 rotateY(vec3 v, float a) {
  float c = cos(a), s = sin(a);
  return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c);
}
vec3 rotateZ(vec3 v, float a) {
  float c = cos(a), s = sin(a);
  return vec3(v.x * c - v.y * s, v.x * s + v.y * c, v.z);
}
vec3 rotateVector(vec3 v, float yaw, float pitch, float roll) {
  return rotateY(rotateX(rotateZ(v, roll), pitch), yaw);
}

float skyNoise(float x, float y) {
  return fract(sin(x * 12.9898 + y * 78.233) * 43758.5453);
}

float clamp01(float v) { return clamp(v, 0.0, 1.0); }

float quantizeColor(float value, float levels) {
  return floor(clamp01(value / 255.0) * (levels - 1.0) + 0.5) / (levels - 1.0) * 255.0;
}

vec3 getSkyColor(float xPx, float yPx) {
  float nx = u_res.x > 1.0 ? xPx / (u_res.x - 1.0) : 0.5;
  float ny = u_res.y > 1.0 ? yPx / (u_res.y - 1.0) : 0.0;
  float skyHeight = max(0.001, u_horizon);
  float altitude = clamp01((skyHeight - ny) / skyHeight);
  float twistedX = nx + u_yawDeg / 180.0 * u_skyTwist + (0.5 - altitude) * u_rollDeg / 120.0;
  float coarseY = floor(altitude * 8.0) / 8.0;
  float bandWave = sin((twistedX * 4.0 + coarseY * 6.0) * PI);
  float bandMix = (bandWave * 0.5 + 0.5) * u_skyBands;
  float haze = clamp01(1.0 - altitude * 1.2);
  float sunX = 0.5 + u_yawDeg / 180.0 * 0.35;
  float sunY = max(0.08, u_horizon * 0.42);
  float dxs = nx - sunX;
  float dys = ny - sunY;
  float sun = exp(-(dxs * dxs * 52.0 + dys * dys * 240.0)) * u_skyGlow;
  float sunStripe = abs(dys) < 0.008 + sun * 0.02 ? 1.0 : 0.0;
  float farMount = 0.18 + skyNoise(floor(twistedX * 18.0) * 0.37, 3.1) * 0.12;
  float nearMount = 0.1 + skyNoise(floor(twistedX * 11.0) * 0.53, 8.4) * 0.18;
  float horizonLine = 1.0 - altitude;
  float mountainMaskFar = horizonLine > 0.72 - farMount && horizonLine < 0.9 ? 1.0 : 0.0;
  float mountainMaskNear = horizonLine > 0.8 - nearMount && horizonLine < 0.98 ? 1.0 : 0.0;
  float cityCell = floor((twistedX + 2.0) * 24.0);
  float cityHeight = 0.08 + skyNoise(cityCell * 0.41, 5.7) * 0.22;
  float cityMask = horizonLine > 0.84 - cityHeight && horizonLine < 0.98 ? 1.0 : 0.0;
  float cityWindowCond = (cityMask > 0.5 && mod(floor(ny * u_res.y * 4.0), 3.0) == 0.0
                         && skyNoise(cityCell * 0.77, floor(ny * u_res.y * 3.0)) > 0.58) ? 1.0 : 0.0;
  float stormWave = sin((twistedX * 2.8 + coarseY * 9.0) * PI);
  float lightning = max(0.0, 1.0 - abs(twistedX - 0.62 - u_yawDeg / 180.0 * 0.15) * 18.0 - abs(altitude - 0.45) * 7.0);

  if (u_skyStyle == 1) { // muteCity
    float baseR = mix(12.0, 180.0, pow(haze, 0.82));
    float baseG = mix(18.0, 122.0, pow(haze, 0.9));
    float baseB = mix(56.0, 255.0, pow(coarseY, 0.68));
    float bandedR = mix(baseR, 120.0, bandMix * 0.3);
    float bandedG = mix(baseG, 220.0, bandMix * 0.35);
    float bandedB = mix(baseB, 255.0, bandMix * 0.4);
    float cityR = cityMask * 24.0;
    float cityG = cityMask * 20.0;
    float cityB = cityMask * 65.0;
    float windowR = cityWindowCond * 255.0;
    float windowG = cityWindowCond * 210.0;
    float windowB = cityWindowCond * 96.0;
    return vec3(
      quantizeColor(bandedR + sun * 90.0 + cityR + windowR, 7.0),
      quantizeColor(bandedG + sun * 110.0 + cityG + windowG, 7.0),
      quantizeColor(bandedB + sun * 45.0 + cityB + windowB, 7.0)
    );
  }
  if (u_skyStyle == 2) { // stormRun
    float baseR = mix(10.0, 100.0, pow(haze, 1.1));
    float baseG = mix(12.0, 126.0, pow(haze, 1.05));
    float baseB = mix(30.0, 170.0, pow(coarseY, 0.72));
    float cloudBand = clamp01((stormWave * 0.5 + 0.5) * u_skyBands * 1.2);
    float bandedR = mix(baseR, 170.0, cloudBand * 0.18);
    float bandedG = mix(baseG, 192.0, cloudBand * 0.22);
    float bandedB = mix(baseB, 210.0, cloudBand * 0.28);
    float flash = lightning * u_skyGlow * 220.0;
    float mountainR = mountainMaskNear > 0.5 ? 18.0 : (mountainMaskFar > 0.5 ? 36.0 : 0.0);
    float mountainG = mountainMaskNear > 0.5 ? 20.0 : (mountainMaskFar > 0.5 ? 40.0 : 0.0);
    float mountainB = mountainMaskNear > 0.5 ? 32.0 : (mountainMaskFar > 0.5 ? 54.0 : 0.0);
    return vec3(
      quantizeColor(bandedR + flash + mountainR, 6.0),
      quantizeColor(bandedG + flash * 0.95 + mountainG, 6.0),
      quantizeColor(bandedB + flash * 1.05 + mountainB, 6.0)
    );
  }
  // sunsetCircuit (default)
  float baseR = mix(20.0, 248.0, pow(haze, 0.7));
  float baseG = mix(26.0, 120.0, pow(haze, 0.88));
  float baseB = mix(66.0, 214.0, pow(coarseY, 0.72));
  float bandedR = mix(baseR, 255.0, bandMix * 0.5);
  float bandedG = mix(baseG, 70.0, bandMix * 0.55);
  float bandedB = mix(baseB, 190.0, bandMix * 0.25);
  float mountainR = mountainMaskNear > 0.5 ? 32.0 : (mountainMaskFar > 0.5 ? 70.0 : 0.0);
  float mountainG = mountainMaskNear > 0.5 ? 18.0 : (mountainMaskFar > 0.5 ? 34.0 : 0.0);
  float mountainB = mountainMaskNear > 0.5 ? 60.0 : (mountainMaskFar > 0.5 ? 92.0 : 0.0);
  return vec3(
    quantizeColor(bandedR + sun * 150.0 + sunStripe * 45.0 + mountainR, 8.0),
    quantizeColor(bandedG + sun * 80.0 + mountainG, 8.0),
    quantizeColor(bandedB + sun * 30.0 + mountainB, 8.0)
  );
}

void main() {
  float W = u_res.x;
  float H = u_res.y;
  // Output pixel in GL-y-up → JS-y-down conversion. drawImage() in readoutToCanvas
  // flips the rendered framebuffer, so we emit in GL-native orientation here but
  // compute screen coords using JS-y pixel position.
  float xPx = floor(v_uv.x * W);
  float yPx_js = H - 1.0 - floor(v_uv.y * H);

  float screenX = (((xPx + 0.5) / max(1.0, W)) - 0.5) * 2.0;
  float horizonShift = (0.5 - u_horizon) * 2.0;
  float screenY = (0.5 - ((yPx_js + 0.5) / max(1.0, H))) * 2.0 + horizonShift;

  float tanHalfFov = tan(u_fov * PI / 360.0);
  float aspect = H / max(1.0, W);

  vec3 ray = rotateVector(
    vec3(screenX * tanHalfFov, screenY * tanHalfFov * aspect, 1.0),
    u_yaw, u_pitch, u_roll
  );
  float rayY = ray.y;

  vec3 outColor;
  if (rayY >= -0.0001) {
    if (u_sky > 0.5) {
      outColor = getSkyColor(xPx, yPx_js) / 255.0;
    } else {
      outColor = vec3(0.0);
    }
    fragColor = vec4(outColor, 1.0);
    return;
  }

  float distance = -u_cameraY / rayY;
  if (distance <= 0.0) {
    fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  float textureScale = 0.35;
  float worldX = u_cameraX + ray.x * distance;
  float worldZ = u_cameraZ + ray.z * distance;
  float sx = (worldX * textureScale + 0.5) * (W - 1.0);
  float sy = (H - 1.0) - worldZ * textureScale * (H - 1.0);

  float maxX = max(1.0, W - 1.0);
  float maxY = max(1.0, H - 1.0);
  if (u_tile > 0.5) {
    sx = mod(sx, maxX);
    sy = mod(sy, maxY);
  } else {
    sx = clamp(sx, 0.0, W - 1.0);
    // JS wraps sy when (tile || fly); clamp otherwise. Mirror both cases here.
    sy = u_fly > 0.5 ? mod(sy, maxY) : clamp(sy, 0.0, H - 1.0);
  }

  // UNPACK_FLIP_Y=true means uv.y=1 samples JS row 0, uv.y=0 samples JS row H-1.
  vec2 sampleUV = vec2((sx + 0.5) / W, 1.0 - (sy + 0.5) / H);
  vec3 sampled = texture(u_source, sampleUV).rgb;

  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    sampled = floor(sampled * q + 0.5) / q;
  }
  fragColor = vec4(sampled, 1.0);
}
`,[`u_source`,`u_res`,`u_horizon`,`u_fov`,`u_yaw`,`u_pitch`,`u_roll`,`u_cameraX`,`u_cameraY`,`u_cameraZ`,`u_tile`,`u_fly`,`u_sky`,`u_skyStyle`,`u_skyGlow`,`u_skyBands`,`u_skyTwist`,`u_levels`,`u_yawDeg`,`u_rollDeg`])})(a),c=V(a);X(o,t,n);let l=L(a,`mode7:source`,t,n);return T(a,l,e),q(a,null,t,n,s.prog,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.tex),a.uniform1i(s.prog.uniforms.u_source,0),a.uniform2f(s.prog.uniforms.u_res,t,n),a.uniform1f(s.prog.uniforms.u_horizon,r.horizon),a.uniform1f(s.prog.uniforms.u_fov,r.fov),a.uniform1f(s.prog.uniforms.u_yaw,r.yawDeg*Math.PI/180),a.uniform1f(s.prog.uniforms.u_pitch,r.pitchDeg*Math.PI/180),a.uniform1f(s.prog.uniforms.u_roll,r.rollDeg*Math.PI/180),a.uniform1f(s.prog.uniforms.u_cameraX,r.cameraX),a.uniform1f(s.prog.uniforms.u_cameraY,r.cameraY),a.uniform1f(s.prog.uniforms.u_cameraZ,r.cameraZ),a.uniform1f(s.prog.uniforms.u_tile,+!!r.tile),a.uniform1f(s.prog.uniforms.u_fly,+!!r.fly),a.uniform1f(s.prog.uniforms.u_sky,+!!r.sky),a.uniform1i(s.prog.uniforms.u_skyStyle,t3[r.skyStyle]??0),a.uniform1f(s.prog.uniforms.u_skyGlow,r.skyGlow),a.uniform1f(s.prog.uniforms.u_skyBands,r.skyBands),a.uniform1f(s.prog.uniforms.u_skyTwist,r.skyTwist),a.uniform1f(s.prog.uniforms.u_levels,r.levels),a.uniform1f(s.prog.uniforms.u_yawDeg,r.yawDeg),a.uniform1f(s.prog.uniforms.u_rollDeg,r.rollDeg)},c),H(o,t,n)},r3={fly:{type:P,label:`Auto Flight`,default:!0,desc:`Continuously move forward across the track plane`},forwardSpeed:{type:K,rate:!0,label:`Cruise Speed`,range:[-4,4],step:.1,default:.4,desc:`Forward or reverse travel speed while the animation loop is playing`,visibleWhen:e=>e.fly},strafeSpeed:{type:K,rate:!0,label:`Strafe Speed`,range:[-2,2],step:.05,default:0,desc:`Slide sideways while flying`,visibleWhen:e=>e.fly},liftSpeed:{type:K,rate:!0,label:`Lift Speed`,range:[-1,1],step:.05,default:0,desc:`Rise or descend while flying`,visibleWhen:e=>e.fly},animSpeed:{type:K,rate:!0,label:`Playback FPS`,range:[1,30],step:1,default:15,desc:`Playback speed for the optional flying preview`},animate:{type:j,label:`Animate`,toggle:!0,desc:`Start or stop automatic flight across the projected floor`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)}},horizon:{type:K,label:`Horizon`,range:[0,1],step:.01,default:.58,desc:`Vertical position of the horizon line`},fov:{type:K,label:`Field of View`,range:[30,120],step:1,default:70,desc:`Field of view across the floor plane`},pitch:{type:K,label:`Pitch`,range:[-10,89],step:1,default:22,desc:`Pitch the camera down toward or up away from the floor`},yaw:{type:K,label:`Yaw`,range:[-45,45],step:1,default:0,desc:`Rotate the camera left or right across the floor plane`},roll:{type:K,label:`Roll`,range:[-45,45],step:1,default:0,desc:`Bank the camera clockwise or counterclockwise`},cameraX:{type:K,label:`Camera X`,range:[-3,3],step:.05,default:0,desc:`Move the camera left or right across the floor plane`},cameraY:{type:K,label:`Camera Height`,range:[.05,3],step:.05,default:1.15,desc:`Camera height above the floor plane`},cameraZ:{type:K,label:`Camera Z`,range:[-3,3],step:.05,default:0,desc:`Move the camera forward or backward through the scene`},tile:{type:P,label:`Tile Floor`,default:!0,desc:`Repeat the source texture instead of clamping it`},sky:{type:P,label:`Procedural Sky`,default:!0,desc:`Generate a stylized procedural sky above the horizon`},skyStyle:{type:B,label:`Sky Style`,default:`sunsetCircuit`,options:[{name:`Sunset Circuit`,value:`sunsetCircuit`},{name:`Mute City`,value:`muteCity`},{name:`Storm Run`,value:`stormRun`}],desc:`Choose a period-style backdrop motif inspired by SNES racing skies`,visibleWhen:e=>e.sky},skyGlow:{type:K,label:`Sky Glow`,range:[0,1],step:.01,default:.75,desc:`Strength of the horizon glow and sun bloom`,visibleWhen:e=>e.sky},skyBands:{type:K,label:`Sky Bands`,range:[0,1],step:.01,default:.6,desc:`Amount of chunky horizon banding in the retro sky`,visibleWhen:e=>e.sky},skyTwist:{type:K,label:`Sky Twist`,range:[-2,2],step:.01,default:.5,desc:`How much the sky shears with yaw like a sweeping arcade backdrop`,visibleWhen:e=>e.sky},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},i3={horizon:r3.horizon.default,fov:r3.fov.default,cameraX:r3.cameraX.default,cameraY:r3.cameraY.default,cameraZ:r3.cameraZ.default,pitch:r3.pitch.default,tile:r3.tile.default,fly:r3.fly.default,forwardSpeed:r3.forwardSpeed.default,strafeSpeed:r3.strafeSpeed.default,liftSpeed:r3.liftSpeed.default,yaw:r3.yaw.default,roll:r3.roll.default,sky:r3.sky.default,skyStyle:r3.skyStyle.default,skyGlow:r3.skyGlow.default,skyBands:r3.skyBands.default,skyTwist:r3.skyTwist.default,animSpeed:r3.animSpeed.default,palette:{...r3.palette.default,options:{levels:256}}},a3=(e,t)=>{let n=e%t;return n<0?n+t:n},o3=(e,t,n,r)=>{let i=Math.cos(r),a=Math.sin(r);return[e,t*i-n*a,t*a+n*i]},s3=(e,t,n,r)=>{let i=Math.cos(r),a=Math.sin(r);return[e*i+n*a,t,-e*a+n*i]},c3=(e,t,n,r)=>{let i=Math.cos(r),a=Math.sin(r);return[e*i-t*a,e*a+t*i,n]},l3=(e,t,n,r,i,a)=>{let o=c3(e,t,n,a),s=o3(o[0],o[1],o[2],i);return s3(s[0],s[1],s[2],r)},u3=e=>Math.max(0,Math.min(1,e)),d3=(e,t,n)=>e+(t-e)*n,f3=(e,t)=>{let n=e*12.9898+t*78.233;return Math.sin(n)*43758.5453%1},p3=(e,t=8)=>Math.round(Math.round(u3(e/255)*(t-1))/(t-1)*255),m3=(e,t,n,r,i,a,o,s,c,l,u)=>{let d=n>1?e/(n-1):.5,f=r>1?t/(r-1):0,p=Math.max(.001,i),m=u3((p-f)/p),h=d+a/180*u+(.5-m)*o/120,g=Math.floor(m*8)/8,_=(Math.sin((h*4+g*6)*Math.PI)*.5+.5)*l,v=u3(1-m*1.2),y=.5+a/180*.35,b=Math.max(.08,i*.42),x=d-y,S=f-b,C=Math.exp(-(x*x*52+S*S*240))*c,w=+(Math.abs(S)<.008+C*.02),T=.18+f3(Math.floor(h*18)*.37,3.1)*.12,E=.1+f3(Math.floor(h*11)*.53,8.4)*.18,D=1-m,O=+(D>.72-T&&D<.9),k=+(D>.8-E&&D<.98),A=Math.floor((h+2)*24),j=+(D>.84-(.08+f3(A*.41,5.7)*.22)&&D<.98),M=j&&Math.floor(f*r*4)%3==0&&f3(A*.77,Math.floor(f*r*3))>.58?1:0,N=Math.sin((h*2.8+g*9)*Math.PI),P=Math.max(0,1-Math.abs(h-.62-a/180*.15)*18-Math.abs(m-.45)*7);if(s===`muteCity`){let e=d3(12,180,v**.82),t=d3(18,122,v**.9),n=d3(56,255,g**.68),r=d3(e,120,_*.3),i=d3(t,220,_*.35),a=d3(n,255,_*.4),o=j?24:0,s=j?20:0,c=j?65:0,l=M?255:0,u=M?210:0,d=M?96:0;return[p3(r+C*90+o+l,7),p3(i+C*110+s+u,7),p3(a+C*45+c+d,7),255]}if(s===`stormRun`){let e=d3(10,100,v**1.1),t=d3(12,126,v**1.05),n=d3(30,170,g**.72),r=u3((N*.5+.5)*l*1.2),i=d3(e,170,r*.18),a=d3(t,192,r*.22),o=d3(n,210,r*.28),s=P*c*220,u=k?18:O?36:0,d=k?20:O?40:0,f=k?32:O?54:0;return[p3(i+s+u,6),p3(a+s*.95+d,6),p3(o+s*1.05+f,6),255]}let F=d3(20,248,v**.7),I=d3(26,120,v**.88),L=d3(66,214,g**.72),ee=d3(F,255,_*.5),R=d3(I,70,_*.55),z=d3(L,190,_*.25),B=k?32:O?70:0,V=k?18:O?34:0,te=k?60:O?92:0;return[p3(ee+C*150+w*45+B,8),p3(R+C*80+V,8),p3(z+C*30+te,8),255]};var h3=U({name:`Mode 7`,func:(e,t=i3)=>{let{horizon:n,fov:r,cameraX:i,cameraY:o,cameraZ:c,pitch:l,tile:u,fly:d,forwardSpeed:p,strafeSpeed:g,liftSpeed:_,yaw:v,roll:y,sky:b,skyStyle:x,skyGlow:S,skyBands:C,skyTwist:w,palette:T}=t,E=e.width,D=e.height,O=t._frameIndex||0,k=d?O*p*.05:0,A=d?O*g*.05:0,j=d?O*_*.02:0,M=v*Math.PI/180,P=l*Math.PI/180,F=y*Math.PI/180,I=l3(0,0,1,M,0,0),L=l3(1,0,0,M,P,F),ee=l3(0,1,0,M,P,F),R=i+I[0]*k+L[0]*A+ee[0]*j,z=Math.max(.05,o+ee[1]*j),B=c+I[2]*k+L[2]*A+ee[2]*j;if(pn()&&t._webglAcceleration!==!1){let t=Z(T),i=T.name===`nearest`,a=i?T.options?.levels??256:256,o=n3(e,E,D,{horizon:n,fov:r,yawDeg:v,pitchDeg:l,rollDeg:y,cameraX:R,cameraY:z,cameraZ:B,tile:u,fly:d,sky:b,skyStyle:x,skyGlow:S,skyBands:C,skyTwist:w,levels:a});if(o&&typeof o.getContext==`function`){if(t||i)return m(`Mode 7`,`WebGL2`,`levels=${a} tile=${u} fly=${d} sky=${b}`),o;let e=o.getContext(`2d`,{willReadFrequently:!0});if(e){let t=e.getImageData(0,0,E,D).data;return h(t,t,E,D,T,!0),e.putImageData(new ImageData(t,E,D),0,0),m(`Mode 7`,`WebGL2`,`tile=${u} fly=${d} sky=${b}+palettePass`),o}}}let V=s(e,!1),te=e.getContext(`2d`),H=V.getContext(`2d`);if(!te||!H)return e;let U=te.getImageData(0,0,E,D).data,W=new Uint8ClampedArray(U.length),re=Math.tan(r*Math.PI/360),ie=(.5-n)*2,ae=D/Math.max(1,E),oe=[0,0,0,255];for(let e=0;e<D;e++)for(let t=0;t<E;t++){let r=G(t,e,E),i=((t+.5)/Math.max(1,E)-.5)*2,o=(.5-(e+.5)/Math.max(1,D))*2+ie,s=l3(i*re,o*re*ae,1,M,P,F),c=s[1];if(c>=-1e-4){if(b){let i=m3(t,e,E,D,n,v,y,x,S,C,w);a(W,r,i[0],i[1],i[2],255)}else a(W,r,0,0,0,255);continue}let l=-z/c;if(l<=0){a(W,r,0,0,0,255);continue}let p=R+s[0]*l,m=B+s[2]*l,h=(p*.35+.5)*(E-1),g=D-1-m*.35*(D-1);h=u?a3(h,E-1||1):Math.max(0,Math.min(E-1,h)),g=u||d?a3(g,D-1||1):Math.max(0,Math.min(D-1,g)),ne(U,E,D,h,g,oe);let _=N(T,f(oe[0],oe[1],oe[2],oe[3]),T.options);a(W,r,_[0],_[1],_[2],255)}return H.putImageData(new ImageData(W,E,D),0,0),V},optionTypes:r3,options:i3,defaults:i3,temporal:!0});let g3=null;const _3=(e,t,n,r,i,a,o,s)=>{let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>g3||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_cellSize;
uniform int   u_angleMode;   // 0 = constant, 1 = luminance, 2 = gradient
uniform float u_baseAngle;   // radians
uniform vec3  u_inkColor;    // 0..255
uniform vec3  u_paperColor;  // 0..255

float lumaAt(float jsX, float jsY) {
  float sx = clamp(jsX, 0.0, u_res.x - 1.0);
  float sy = clamp(jsY, 0.0, u_res.y - 1.0);
  vec3 c = texture(u_source, vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y)).rgb;
  return (c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722) * 255.0;
}

// Taken between neighboring cells, as a cell has only one direction.
vec2 sobelAt(float jsX, float jsY) {
  float d = max(1.0, u_cellSize * 0.25);
  float l00 = lumaAt(jsX - d, jsY - d) / 255.0;
  float l10 = lumaAt(jsX,       jsY - d) / 255.0;
  float l20 = lumaAt(jsX + d, jsY - d) / 255.0;
  float l01 = lumaAt(jsX - d, jsY) / 255.0;
  float l21 = lumaAt(jsX + d, jsY) / 255.0;
  float l02 = lumaAt(jsX - d, jsY + d) / 255.0;
  float l12 = lumaAt(jsX,       jsY + d) / 255.0;
  float l22 = lumaAt(jsX + d, jsY + d) / 255.0;
  float gx = (l20 + 2.0 * l21 + l22) - (l00 + 2.0 * l01 + l02);
  float gy = (l02 + 2.0 * l12 + l22) - (l00 + 2.0 * l10 + l20);
  return vec2(atan(gy, gx), length(vec2(gx, gy)));
}

float cellMeanLuma(float cellX, float cellY) {
  float weighted = 0.0;
  float weight = 0.0;
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) {
    float sx = min(u_res.x - 1.0, cellX + (float(x) + 0.5) * u_cellSize / 4.0);
    float sy = min(u_res.y - 1.0, cellY + (float(y) + 0.5) * u_cellSize / 4.0);
    vec4 sampleValue = texture(u_source, vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y));
    float alpha = sampleValue.a;
    weighted += dot(sampleValue.rgb, vec3(0.2126, 0.7152, 0.0722)) * 255.0 * alpha;
    weight += alpha;
  }
  return weight > 0.0 ? weighted / weight : 255.0;
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  float cellX = floor(jsX / u_cellSize) * u_cellSize;
  float cellY = floor(jsY / u_cellSize) * u_cellSize;
  float centreX = min(u_res.x - 1.0, cellX + u_cellSize * 0.5);
  float centreY = min(u_res.y - 1.0, cellY + u_cellSize * 0.5);

  float avgLum = cellMeanLuma(cellX, cellY);

  float angle = u_baseAngle;
  if (u_angleMode == 1) {
    angle += (avgLum / 255.0) * 1.57079632679;
  } else if (u_angleMode == 2) {
    vec2 gradient = sobelAt(centreX, centreY);
    if (gradient.y > 0.01) angle += gradient.x + 1.57079632679;
  }

  float darkness = clamp(1.0 - avgLum / 255.0, 0.0, 1.0);
  vec2 normal = vec2(-sin(angle), cos(angle));
  // Lines with one angle run through the picture. Others go through the middle
  // of their cell, or the corner of the picture would shift them at random.
  vec2 from = u_angleMode == 0 ? vec2(0.0) : vec2(cellX, cellY) + (u_cellSize - 1.0) * 0.5;
  float phase = abs(fract(dot(vec2(jsX, jsY) - from, normal) / u_cellSize + 0.5) - 0.5) * 2.0;
  // The phase rises by this much per pixel; fwidth would jump between cells.
  float aa = 2.0 / u_cellSize * 0.75;
  float coverage = darkness <= 0.0 ? 0.0 : darkness >= 1.0 ? 1.0
    : 1.0 - smoothstep(darkness - aa, darkness + aa, phase);
  vec3 rgb = mix(u_paperColor, u_inkColor, coverage) / 255.0;
  fragColor = vec4(rgb, texture(u_source, v_uv).a);
}
`,[`u_source`,`u_res`,`u_cellSize`,`u_angleMode`,`u_baseAngle`,`u_inkColor`,`u_paperColor`])})(l),f=V(l);X(u,t,n);let p=L(l,`halftoneLine:source`,t,n);return T(l,p,e),q(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform2f(d.prog.uniforms.u_res,t,n),l.uniform1f(d.prog.uniforms.u_cellSize,r),l.uniform1i(d.prog.uniforms.u_angleMode,i),l.uniform1f(d.prog.uniforms.u_baseAngle,a),l.uniform3f(d.prog.uniforms.u_inkColor,o[0],o[1],o[2]),l.uniform3f(d.prog.uniforms.u_paperColor,s[0],s[1],s[2])},f),H(u,t,n)},e6={CONSTANT:`CONSTANT`,LUMINANCE:`LUMINANCE`,GRADIENT:`GRADIENT`},t6={cellSize:{type:K,range:[8,48],step:1,default:8,desc:`Grid cell size in pixels`},angleMode:{type:B,options:[{name:`Constant`,value:e6.CONSTANT},{name:`Vary by luminance`,value:e6.LUMINANCE},{name:`Vary by gradient`,value:e6.GRADIENT}],default:e6.CONSTANT,desc:`How line angle is chosen per cell`},baseAngle:{type:K,range:[0,180],step:1,default:45,desc:`Base line angle in degrees`},inkColor:{type:S,default:[20,18,15],desc:`Ink color of the rendered line marks`},paperColor:{type:S,default:[245,240,226],desc:`Paper color behind the halftone lines`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},n6={cellSize:t6.cellSize.default,angleMode:t6.angleMode.default,baseAngle:t6.baseAngle.default,inkColor:t6.inkColor.default,paperColor:t6.paperColor.default,palette:{...t6.palette.default,options:{levels:256}}};var r6=U({name:`Halftone Line`,func:(e,t=n6)=>{let n={...n6,...t},r=Math.max(8,Math.min(48,Number(n.cellSize)||n6.cellSize)),i=n.angleMode===e6.LUMINANCE||n.angleMode===e6.GRADIENT?n.angleMode:e6.CONSTANT,a=Number.isFinite(Number(n.baseAngle))?Number(n.baseAngle):n6.baseAngle,o=Array.isArray(n.inkColor)?n.inkColor:n6.inkColor,s=Array.isArray(n.paperColor)?n.paperColor:n6.paperColor,c=n.palette??n6.palette,l=e.width,u=e.height,d=N(c,f(o[0],o[1],o[2],255),c.options),p=N(c,f(s[0],s[1],s[2],255),c.options),h=i===e6.CONSTANT?0:i===e6.LUMINANCE?1:2,g=_3(e,l,u,r,h,a*Math.PI/180,[d[0],d[1],d[2]],[p[0],p[1],p[2]]);return g?(m(`Halftone Line`,`WebGL2`,`cell=${r} mode=${i}`),g):e},optionTypes:t6,options:n6,defaults:n6,requiresGL:!0});let i6=null;const a6=(e,t,n,r)=>{if(r.length===0||r.length>32)return null;let i=Y();if(!i)return null;let{gl:a,canvas:o}=i,s=(e=>i6||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_count;                // number of valid palette entries
uniform vec3  u_palette[32]; // 0..255 range (matches JS palette values)

void main() {
  // Sample the exact centre of the JS-pixel; alpha is preserved from source.
  vec2 px = v_uv * u_res;
  vec4 src = texture(u_source, (floor(px) + 0.5) / u_res);
  // Whole bytes, so that ties break the same way as in the CPU path.
  vec3 c255 = floor(src.rgb * 255.0 + 0.5);

  int bestIdx = 0;
  float bestDist = 1e20;
  for (int i = 0; i < 32; i++) {
    if (i >= u_count) break;
    vec3 d = c255 - u_palette[i];
    float dist = dot(d, d);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  vec3 best = u_palette[0];
  for (int i = 0; i < 32; i++) {
    if (i == bestIdx) { best = u_palette[i]; }
  }
  fragColor = vec4(best / 255.0, src.a);
}
`,[`u_source`,`u_res`,`u_count`,`u_palette[0]`])})(a),c=V(a);X(o,t,n);let l=L(a,`medianCut:source`,t,n);T(a,l,e);let u=/* @__PURE__ */ new Float32Array(96);for(let e=0;e<r.length;e++)u[e*3]=r[e][0],u[e*3+1]=r[e][1],u[e*3+2]=r[e][2];return q(a,null,t,n,s.prog,()=>{a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,l.tex),a.uniform1i(s.prog.uniforms.u_source,0),a.uniform2f(s.prog.uniforms.u_res,t,n),a.uniform1i(s.prog.uniforms.u_count,r.length);let e=s.prog.uniforms[`u_palette[0]`];e&&a.uniform3fv(e,u)},c),H(o,t,n)},o6=(e,t)=>(e[0]-t[0])**2+(e[1]-t[1])**2+(e[2]-t[2])**2,s6=(e,t)=>{let n=t[0],r=1/0;for(let i=0;i<t.length;i++){let a=t[i],o=o6(e,a);o<r&&(r=o,n=a)}return n},c6=(e,t,n,r)=>{let i={items:e,first:t,axis:n[0],least:0,range:-1,weight:0};for(let t of n){let n=1/0,r=-1/0;for(let i=0;i<e.length;i+=1){let a=t[e[i]];a<n&&(n=a),a>r&&(r=a)}r-n>i.range&&(i.axis=t,i.least=n,i.range=r-n)}for(let t=0;t<e.length;t+=1)i.weight+=r[e[t]];return i},l6=/* @__PURE__ */ new Float64Array(256),u6=({items:e,axis:t,least:n,range:r,weight:i},a)=>{let o=r>0?Math.min(1,255/r):0;l6.fill(0);for(let r=0;r<e.length;r+=1)l6[(t[e[r]]-n)*o|0]+=a[e[r]];let s=0,c=0;for(;s<255&&c+l6[s]<i*.5;)c+=l6[s],s+=1;let l=[];for(let r=0;r<e.length;r+=1)((t[e[r]]-n)*o|0)===s&&l.push(e[r]);l.sort((e,n)=>t[e]-t[n]||e-n);for(let e of l)if((c+=a[e])>=i*.5)return e;return l[l.length-1]??e[e.length-1]},d6=(e,t,n)=>{let{items:r,axis:i}=e,a=u6(e,n),o=new Uint32Array(r.length),s=new Uint32Array(r.length),c=0,l=0;for(let e=0;e<r.length;e+=1){let t=r[e],n=i[t];n<i[a]||n===i[a]&&t<=a?o[c++]=t:s[l++]=t}if(l===0){c=0;for(let e of r)e!==a&&(o[c++]=e);s[l++]=a}let u=e=>{let r=e[0];for(let t=1;t<e.length;t+=1)i[e[t]]<i[r]&&(r=e[t]);return c6(e,r,t,n)};return[u(o.subarray(0,c)),u(s.subarray(0,l))]},f6=(e,{colors:t,weights:n},r,i,a)=>{if(i!==`AVERAGE`){let r=t[i===`FIRST`?e.first:u6(e,n)];return[r>>>16,r>>>8&255,r&255,255]}let o=r.map(t=>{let r=0;for(let i of e.items)r+=t[i]*n[i];return r/e.weight}),s=a===`LAB`?b([...o,255]):o;return[Math.round(s[0]),Math.round(s[1]),Math.round(s[2]),255]},p6=(e,t,n,r=`RGB`)=>{let i=Math.max(1,Math.floor(Number.isFinite(t)?t:h6.levels)),a=n===`MID`||n===`FIRST`||n===`AVERAGE`?n:h6.adaptMode,o=r===`LAB`?`LAB`:`RGB`,s=y(e,Math.floor(e.length/4),1),{colors:c,weights:l}=s;if(c.length===0)return[];let u=[0,1,2].map(()=>new Float64Array(c.length));for(let e=0;e<c.length;e+=1){let t=[c[e]>>>16,c[e]>>>8&255,c[e]&255,255],n=o===`LAB`?et(t):t;for(let t=0;t<3;t+=1)u[t][e]=n[t]}let d=new Uint32Array(c.length);for(let e=0;e<c.length;e+=1)d[e]=e;let f=[c6(d,0,u,l)];for(;f.length<i;){let e=-1,t=-1;for(let n=0;n<f.length;n++){let{items:r,range:i,weight:a}=f[n];r.length>1&&i*a>t&&(e=n,t=i*a)}if(e<0)break;f.splice(e,1,...d6(f[e],u,l))}return f.map(e=>f6(e,s,u,a,o))},m6={levels:{type:K,range:[2,32],step:1,default:8,desc:`Maximum number of colors retained after median-cut palette generation`},sampleRate:{type:K,range:[1,16],step:1,default:2,desc:`Use every Nth source pixel when building the adaptive palette`},adaptMode:{type:B,options:[{name:`Mid`,value:`MID`,desc:`Uses the middle color of each group.`},{name:`Average`,value:`AVERAGE`,desc:`Blends each group into one color.`},{name:`First`,value:`FIRST`,desc:`Uses the color at the low end of each group.`}],default:`MID`,desc:`How each median-cut bucket is represented in the final palette`},colorMode:{type:B,options:[{name:`RGB`,value:`RGB`},{name:`Lab`,value:`LAB`}],default:`RGB`,desc:`Color space used when splitting buckets during palette generation`}},h6={levels:m6.levels.default,sampleRate:m6.sampleRate.default,adaptMode:m6.adaptMode.default,colorMode:m6.colorMode.default};var g6=U({name:`Median Cut`,func:(e,t=h6)=>{let n={...h6,...t},r=Math.max(2,Math.min(32,Math.round(Number(n.levels)||h6.levels))),i=Math.max(1,Math.min(16,Math.round(Number(n.sampleRate)||h6.sampleRate))),o=n.adaptMode,c=n.colorMode,l=s(e,!1),u=e.getContext(`2d`),d=l.getContext(`2d`);if(!u||!d)return e;let f=e.width,p=e.height,h=u.getImageData(0,0,f,p).data,g=Math.max(1,Math.round(i)),_=new Uint8ClampedArray(Math.ceil(f/g)*Math.ceil(p/g)*4),v=0,y=!1;for(let e=0;e<p;e+=g)for(let t=0;t<f;t+=g){let n=G(t,e,f);_[v++]=h[n],_[v++]=h[n+1],_[v++]=h[n+2],_[v++]=h[n+3],h[n+3]>0&&(y=!0)}let b=p6(y?_:h,r,o,c);if(b.length===0)return d.putImageData(new ImageData(new Uint8ClampedArray(h),f,p),0,0),l;if(pn()&&t._webglAcceleration!==!1&&b.length>0&&b.length<=32){let t=a6(e,f,p,b);if(t)return m(`Median Cut`,`WebGL2`,`levels=${b.length}`),t}let x=new Uint8ClampedArray(h.length);for(let e=0;e<p;e++)for(let t=0;t<f;t++){let n=G(t,e,f),r=s6([h[n],h[n+1],h[n+2]],b);a(x,n,r[0],r[1],r[2],h[n+3])}return d.putImageData(new ImageData(x,f,p),0,0),l},optionTypes:m6,options:h6,defaults:h6});const $={ARROWS:`ARROWS`,OVERLAY:`OVERLAY`,HEAT:`HEAT`,HEAT_ARROWS:`HEAT_ARROWS`,TRAILS:`TRAILS`,RGB_SPLIT_ARROWS:`RGB_SPLIT_ARROWS`,RGB_SPLIT_OVERLAY:`RGB_SPLIT_OVERLAY`,RGB_SPLIT_TRAILS:`RGB_SPLIT_TRAILS`,HSV_SPLIT_ARROWS:`HSV_SPLIT_ARROWS`,HSV_SPLIT_OVERLAY:`HSV_SPLIT_OVERLAY`,HSL_SPLIT_ARROWS:`HSL_SPLIT_ARROWS`,HSL_SPLIT_OVERLAY:`HSL_SPLIT_OVERLAY`},_6={DIRECTION:`DIRECTION`,MAGNITUDE:`MAGNITUDE`,SOURCE:`SOURCE`,CHANNEL:`CHANNEL`,CONFIDENCE:`CONFIDENCE`,WHITE:`WHITE`},eb=/* @__PURE__ */ new Map,tb=[255,255,255],nb=[I.RED,I.GREEN,I.BLUE],rb=[[255,90,90],[90,255,120],[100,170,255]],ib=[I.HUE,I.HSV_SATURATION,I.VALUE],ab=[[255,180,60],[80,255,200],[255,255,255]],ob=[I.HUE,I.HSL_SATURATION,I.LIGHTNESS],sb=[[255,180,60],[255,120,220],[245,245,245]],cb=[[-.18,-.12],[0,0],[.18,.12]],lb=(e,t)=>{if(eb.has(e)&&eb.delete(e),eb.set(e,t),eb.size>24){let e=eb.keys().next().value;e&&eb.delete(e)}},ub=e=>{let t=Math.max(0,Math.min(1,e));if(t<.33){let e=t/.33;return[Math.round(20+e*60),Math.round(20+e*80),Math.round(40+e*180)]}if(t<.66){let e=(t-.33)/.33;return[Math.round(80+e*175),Math.round(100+e*120),Math.round(220-e*200)]}let n=(t-.66)/.34;return[255,Math.round(220+n*35),Math.round(20+n*120)]},db=e=>e===$.RGB_SPLIT_ARROWS||e===$.RGB_SPLIT_OVERLAY||e===$.RGB_SPLIT_TRAILS||e===$.HSV_SPLIT_ARROWS||e===$.HSV_SPLIT_OVERLAY||e===$.HSL_SPLIT_ARROWS||e===$.HSL_SPLIT_OVERLAY,fb=e=>e===$.HEAT||e===$.HEAT_ARROWS,pb=e=>e===$.TRAILS||e===$.RGB_SPLIT_TRAILS,mb=e=>{let t=Math.max(0,Math.min(1,e));return[Math.round(40+t*215),Math.round(40+t*215),Math.round(50+t*80)]},hb=(e,t,n,r,i,a)=>{let o=0,s=0,c=0,l=0;for(let u=0;u<a;u+=1){let d=i+u;if(d>=n)break;for(let n=0;n<a;n+=1){let i=r+n;if(i>=t)break;let a=G(i,d,t);o+=e[a],s+=e[a+1],c+=e[a+2],l+=1}}return l>0?[Math.round(o/l),Math.round(s/l),Math.round(c/l)]:[255,255,255]},gb=(e,t,n,r)=>n===_6.WHITE?[245,245,245]:n===_6.SOURCE?r:n===_6.CHANNEL?t===I.RED?[255,90,90]:t===I.GREEN?[90,255,120]:t===I.BLUE?[100,170,255]:t===I.LUMA?[255,245,180]:[255,255,255]:n===_6.CONFIDENCE?mb(e.confidence):n===_6.MAGNITUDE?ub(e.motionStrength):ur(e.dx,e.dy,e.motionStrength,e.confidence,!0),_b={display:{type:B,label:`Render Mode`,options:[{name:`Arrows`,value:$.ARROWS},{name:`Arrows on source`,value:$.OVERLAY},{name:`Magnitude heat`,value:$.HEAT},{name:`Heat + arrows`,value:$.HEAT_ARROWS},{name:`Trails`,value:$.TRAILS},{name:`RGB split arrows`,value:$.RGB_SPLIT_ARROWS},{name:`RGB split overlay`,value:$.RGB_SPLIT_OVERLAY},{name:`RGB split trails`,value:$.RGB_SPLIT_TRAILS},{name:`HSV split arrows`,value:$.HSV_SPLIT_ARROWS},{name:`HSV split overlay`,value:$.HSV_SPLIT_OVERLAY},{name:`HSL split arrows`,value:$.HSL_SPLIT_ARROWS},{name:`HSL split overlay`,value:$.HSL_SPLIT_OVERLAY}],default:$.OVERLAY,desc:`Choose whether motion reads as a clean vector overlay, a heatmap, or persistent trails`},sourceMode:{type:B,label:`Track From`,options:[{name:`RGB`,value:I.RGB},{name:`Red`,value:I.RED},{name:`Green`,value:I.GREEN},{name:`Blue`,value:I.BLUE},{name:`Luma`,value:I.LUMA}],default:I.LUMA,desc:`Pick which signal drives block matching. Luma is usually the most stable starting point`,visibleWhen:e=>!db(e.display)},cellSize:{type:K,label:`Grid Size`,range:[4,32],step:1,default:12,desc:`Smaller cells capture finer motion; larger cells give a cleaner, more graphic field`},searchRadius:{type:K,label:`Search Radius`,range:[1,20],step:1,default:6,desc:`How far each cell searches into the previous frame for its best match`},threshold:{type:K,label:`Match Threshold`,range:[0,100],step:1,default:14,desc:`Higher values admit weaker matches; lower values keep only cleaner motion estimates`},minMagnitude:{type:K,label:`Minimum Motion`,range:[0,4],step:.1,default:.35,desc:`Hide tiny vectors that mostly read as shimmer or sensor noise`,visibleWhen:e=>!fb(e.display)},confidenceCutoff:{type:K,label:`Confidence Cutoff`,range:[0,1],step:.01,default:.08,desc:`Suppress vectors whose block match is ambiguous`},gain:{type:K,label:`Vector Length`,range:[.5,10],step:.1,default:2.4,desc:`Boost how far vectors extend from each cell center`,visibleWhen:e=>!fb(e.display)},colorMode:{type:B,label:`Color Story`,options:[{name:`Direction wheel`,value:_6.DIRECTION},{name:`Magnitude heat`,value:_6.MAGNITUDE},{name:`Source color`,value:_6.SOURCE},{name:`Channel tint`,value:_6.CHANNEL},{name:`Confidence`,value:_6.CONFIDENCE},{name:`White`,value:_6.WHITE}],default:_6.DIRECTION,desc:`Choose whether color encodes direction, strength, source color, or confidence`,visibleWhen:e=>!fb(e.display)&&!db(e.display)},glyphMode:{type:B,label:`Glyph Style`,options:[{name:`Arrow`,value:`ARROW`},{name:`Needle`,value:`NEEDLE`},{name:`Line`,value:`LINE`},{name:`Triangle`,value:`TRIANGLE`},{name:`Dot + tail`,value:`DOT`}],default:`NEEDLE`,desc:`Swap classic arrows for cleaner needles, lines, triangles, or comet-like tails`,visibleWhen:e=>!fb(e.display)},temporalSmoothing:{type:K,label:`Temporal Smoothing`,range:[0,.95],step:.05,default:.4,desc:`Blend with the previous vector field to reduce flicker and jitter`},spatialSmoothing:{type:K,label:`Spatial Smoothing`,range:[0,1],step:.05,default:.25,desc:`Average neighboring cells so the field feels more coherent`},showMagnitude:{type:P,label:`Fade By Speed`,default:!0,desc:`Dim short vectors and emphasize stronger motion`,visibleWhen:e=>!fb(e.display)&&!db(e.display)},backgroundDim:{type:K,label:`Background Amount`,range:[0,1],step:.05,default:.55,desc:`How much of the source image stays visible behind overlays`,visibleWhen:e=>e.display!==$.ARROWS&&e.display!==$.RGB_SPLIT_ARROWS},trailDecay:{type:K,label:`Trail Decay`,range:[.5,.99],step:.01,default:.88,desc:`How slowly older vectors fade when using trail mode`,visibleWhen:e=>pb(e.display)},animSpeed:{type:K,rate:!0,label:`Playback FPS`,range:[1,30],step:1,default:15,desc:`Playback speed when using the built-in animation toggle`,visibleWhen:e=>pb(e.display)},animate:{type:j,label:`Animate`,toggle:!0,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||15)},visibleWhen:e=>pb(e.display),desc:`Keeps running the filter, so that it moves on a still image too`}},e8={cellSize:_b.cellSize.default,searchRadius:_b.searchRadius.default,threshold:_b.threshold.default,gain:_b.gain.default,display:_b.display.default,sourceMode:_b.sourceMode.default,colorMode:_b.colorMode.default,glyphMode:_b.glyphMode.default,minMagnitude:_b.minMagnitude.default,confidenceCutoff:_b.confidenceCutoff.default,temporalSmoothing:_b.temporalSmoothing.default,spatialSmoothing:_b.spatialSmoothing.default,showMagnitude:_b.showMagnitude.default,backgroundDim:_b.backgroundDim.default,trailDecay:_b.trailDecay.default,animSpeed:_b.animSpeed.default};var t8=U({history:{prevInput:!0,prevOutput:!0},name:`Motion Vectors`,func:(e,t=e8)=>{let n=t._prevInput??null,r=t._prevOutput??null,{cellSize:i=e8.cellSize,searchRadius:a=e8.searchRadius,threshold:o=e8.threshold,gain:c=e8.gain,display:u=e8.display,sourceMode:d=e8.sourceMode,colorMode:f=e8.colorMode,glyphMode:p=e8.glyphMode,minMagnitude:h=e8.minMagnitude,confidenceCutoff:g=e8.confidenceCutoff,temporalSmoothing:_=e8.temporalSmoothing,spatialSmoothing:v=e8.spatialSmoothing,showMagnitude:y=e8.showMagnitude,backgroundDim:b=e8.backgroundDim,trailDecay:x=e8.trailDecay}=t,S=db(u),C=fb(u),w=(e=>e===$.OVERLAY||e===$.RGB_SPLIT_OVERLAY||e===$.HSV_SPLIT_OVERLAY||e===$.HSL_SPLIT_OVERLAY)(u),T=pb(u),E=s(e,!1),D=e.getContext(`2d`),k=E.getContext(`2d`);if(!D||!k)return e;let A=e.width,j=e.height,M=D.getImageData(0,0,A,j).data,N=new Uint8ClampedArray(M.length);if(w?N.set(M):T&&r&&r.length===M.length?(N.set(r),mr(N,x),b>0&&or(N,M,b*.18)):(re(N),C&&b>0&&or(N,M,b*.15)),!n||n.length!==M.length){for(let e of eb.keys())e.startsWith(`${l(t)}:`)&&eb.delete(e);return T||(w?N.set(M):(re(N),b>0&&or(N,M,b*.35))),k.putImageData(new ImageData(N,A,j),0,0),E}let P=Math.ceil(A/i),F=Math.ceil(j/i),I=P*F,L=u===$.HSV_SPLIT_ARROWS||u===$.HSV_SPLIT_OVERLAY?ib:u===$.HSL_SPLIT_ARROWS||u===$.HSL_SPLIT_OVERLAY?ob:nb,z=u===$.HSV_SPLIT_ARROWS||u===$.HSV_SPLIT_OVERLAY?ab:u===$.HSL_SPLIT_ARROWS||u===$.HSL_SPLIT_OVERLAY?sb:rb,B=S?u:d,V=`${l(t)}:${A}x${j}:${i}:${a}:${B}`,H=f===_6.SOURCE&&!S,ne=`JS`,U=e=>{let{vectors:r,onGPU:s}=O({current:M,previous:n,width:A,height:j,cellSize:i,searchRadius:a,mode:e},o,t._webglAcceleration!==!1);return s&&(ne=`WebGL2`),r},W;if(S){let e=lr(eb.get(V)||null,I*L.length),t=e?L.map((t,n)=>e.slice(n*I,(n+1)*I)):[];W=L.map((e,n)=>{let r=U(e),i=ee(r,P,F,v,a);return i=sr(i,t[n],_)}),lb(V,pr(W))}else{let e=U(d),t=lr(eb.get(V)||null,e.length),n=ee(e,P,F,v,a);n=sr(n,t,_),lb(V,te(n)),W=[n]}let ie=0;for(let e=0;e<j;e+=i)for(let t=0;t<A;t+=i){let n=W[0][ie],r=H?hb(M,A,j,t,e,i):tb;if(C){let r=ub(n.motionStrength),a=Math.max(0,n.motionStrength-g*.5);if(a>0)for(let n=0;n<i;n+=1){let o=e+n;if(o>=j)break;for(let e=0;e<i;e+=1){let n=t+e;if(n>=A)break;let i=G(n,o,A);N[i]=Math.round(N[i]*(1-a)+r[0]*a),N[i+1]=Math.round(N[i+1]*(1-a)+r[1]*a),N[i+2]=Math.round(N[i+2]*(1-a)+r[2]*a),N[i+3]=255}}}if(!S&&(n.error>o||n.magnitude<h||n.confidence<g)){ie+=1;continue}let s=t+Math.min(i,A-t)/2,l=e+Math.min(i,j-e)/2,m=i/Math.max(4,a)*c;if(S)for(let e=0;e<L.length;e+=1){let t=W[e][ie];if(t.error>o||t.magnitude<h||t.confidence<g)continue;let n=s+i*cb[e][0],r=l+i*cb[e][1],a=n+t.dx*m,c=r+t.dy*m,u=Math.round(115+t.motionStrength*120);R(N,A,j,n,r,a,c,z[e],p,u)}else{let e=s+n.dx*m,t=l+n.dy*m,i=gb(n,d,f,r),a=y?Math.round(120+n.motionStrength*135):235;u!==$.HEAT&&R(N,A,j,s,l,e,t,i,p,a)}ie+=1}return m(`Motion Vectors`,ne,`cell=${i} radius=${a}`),k.putImageData(new ImageData(N,A,j),0,0),E},optionTypes:_b,options:e8,defaults:e8,description:`Estimate local motion between frames and render stable arrows, trails, or heat overlays for debugging and stylized analysis`,temporal:!0});let n8=null;const r8=(e,t,n,r,i,a,o,s,c)=>{let l=Y();if(!l)return null;let{gl:u,canvas:d}=l,f=(e=>n8||={ie:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_depth;
uniform vec2  u_step;          // (stepX, stepY) in JS-y: stepY>0 is down
uniform float u_threshold;     // 0..255
uniform vec3  u_shadowColor;   // 0..1
uniform float u_shadeFalloff;

const int MAX_DEPTH = 24;

vec4 sampleJS(float jx, float jy) {
  if (jx < 0.0 || jx >= u_res.x || jy < 0.0 || jy >= u_res.y) return vec4(0.0);
  return texture(u_source, vec2((jx + 0.5) / u_res.x, 1.0 - (jy + 0.5) / u_res.y));
}

void main() {
  vec2 px = v_uv * u_res;
  float ox = floor(px.x);
  float oy = u_res.y - 1.0 - floor(px.y);

  vec4 outCol = sampleJS(ox, oy);
  float depthF = float(u_depth);

  for (int d = 0; d <= MAX_DEPTH; d++) {
    if (d > u_depth) break;
    float fd = float(d);
    float sx = ox - u_step.x * fd;
    float sy = oy - u_step.y * fd;
    vec4 srcCol = sampleJS(sx, sy);
    if (srcCol.a == 0.0) continue;
    float lum = (0.2126 * srcCol.r + 0.7152 * srcCol.g + 0.0722 * srcCol.b) * 255.0;
    if (lum < u_threshold) continue;

    if (d == 0) {
      outCol = srcCol;
    } else {
      float shade = pow(1.0 - fd / (depthF + 1.0), 1.0 - u_shadeFalloff);
      vec3 wall = u_shadowColor * (0.4 + shade * 0.6);
      outCol = vec4(wall, srcCol.a);
    }
    break;
  }

  fragColor = outCol;
}
`,[`u_source`,`u_res`,`u_depth`,`u_step`,`u_threshold`,`u_shadowColor`,`u_shadeFalloff`])})(u),p=V(u);X(d,t,n);let m=L(u,`isoExtrude:source`,t,n);return T(u,m,e),q(u,null,t,n,f.ie,()=>{u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,m.tex),u.uniform1i(f.ie.uniforms.u_source,0),u.uniform2f(f.ie.uniforms.u_res,t,n),u.uniform1i(f.ie.uniforms.u_depth,Math.min(24,Math.max(0,r))),u.uniform2f(f.ie.uniforms.u_step,i,a),u.uniform1f(f.ie.uniforms.u_threshold,o),u.uniform3f(f.ie.uniforms.u_shadowColor,s[0]/255,s[1]/255,s[2]/255),u.uniform1f(f.ie.uniforms.u_shadeFalloff,c)},p),H(d,t,n)},i8={NE:`NE`,NW:`NW`,SE:`SE`,SW:`SW`},a8={depth:{type:K,range:[1,24],step:1,default:8,desc:`How far the pixel slabs extrude in isometric space`},direction:{type:B,options:[{name:`North-East`,value:i8.NE},{name:`North-West`,value:i8.NW},{name:`South-East`,value:i8.SE},{name:`South-West`,value:i8.SW}],default:i8.NE,desc:`Direction the slabs extrude toward`},threshold:{type:K,range:[0,255],step:1,default:110,desc:`Only pixels at least this bright are raised. The rest stay flat behind them.`},shadowColor:{type:S,default:[32,24,20],desc:`Color of the extrusion side wall / shadow`},shadeFalloff:{type:K,range:[0,1],step:.05,default:.65,desc:`How far the side wall keeps its color. Lower values darken it sooner.`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},o8={depth:a8.depth.default,direction:a8.direction.default,threshold:a8.threshold.default,shadowColor:a8.shadowColor.default,shadeFalloff:a8.shadeFalloff.default,palette:{...a8.palette.default,options:{levels:256}}},s8=e=>{switch(e){case i8.NW:return[-1,-1];case i8.SE:return[1,1];case i8.SW:return[-1,1];default:return[1,-1]}};var c8=U({name:`Isometric Extrude`,func:(e,t=o8)=>{let{depth:n,direction:r,threshold:i,shadowColor:a,shadeFalloff:o,palette:s}=t,c=e.width,l=e.height,[u,f]=s8(r),p=r8(e,c,l,n,u,f,i,a,o);if(!p)return e;let h=Z(s),g=h?p:d(p,c,l,s);return m(`Isometric Extrude`,`WebGL2`,`depth=${n} dir=${r}${h?``:`+palettePass`}`),g??e},optionTypes:a8,options:o8,defaults:o8,requiresGL:!0});let l8=null;const u8=(e,t,n,r,i,a,o,s)=>{let c=Y();if(!c)return null;let{gl:l,canvas:u}=c,d=(e=>l8||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2  u_res;
uniform int   u_matrix;      // 0 REC601, 1 REC709, 2 REC2020
uniform int   u_range;       // 0 FULL, 1 LIMITED
uniform int   u_chroma;      // 0 CENTER, 1 LEFT
uniform float u_gamma;
uniform float u_recoveryMix;

vec3 ycbcrAt(float jsX, float jsY) {
  float sx = clamp(jsX, 0.0, u_res.x - 1.0);
  float sy = clamp(jsY, 0.0, u_res.y - 1.0);
  vec3 rgb = texture(u_source, vec2((sx + 0.5) / u_res.x, 1.0 - (sy + 0.5) / u_res.y)).rgb * 255.0;
  float yy = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
  float cb = 128.0 - 0.168736 * rgb.r - 0.331264 * rgb.g + 0.5 * rgb.b;
  float cr = 128.0 + 0.5 * rgb.r - 0.418688 * rgb.g - 0.081312 * rgb.b;
  return vec3(yy, cb, cr);
}

vec3 decodeYcbcr(float yy, float cb, float cr) {
  float ccb = cb - 128.0;
  float ccr = cr - 128.0;
  if (u_matrix == 1) {  // REC709
    return vec3(
      yy + 1.5748 * ccr,
      yy - 0.187324 * ccb - 0.468124 * ccr,
      yy + 1.8556 * ccb
    );
  }
  if (u_matrix == 2) {  // REC2020
    return vec3(
      yy + 1.4746 * ccr,
      yy - 0.164553 * ccb - 0.571353 * ccr,
      yy + 1.8814 * ccb
    );
  }
  return vec3(  // REC601
    yy + 1.402 * ccr,
    yy - 0.344136 * ccb - 0.714136 * ccr,
    yy + 1.772 * ccb
  );
}

void main() {
  vec2 px = v_uv * u_res;
  float jsX = floor(px.x);
  float jsY = u_res.y - 1.0 - floor(px.y);

  vec3 ycc = ycbcrAt(jsX, jsY);
  float yy = ycc.r;
  float cb = ycc.g;
  float cr = ycc.b;

  if (u_chroma == 1 && jsX > 0.0) {
    vec3 leftYcc = ycbcrAt(jsX - 1.0, jsY);
    cb = leftYcc.g;
    cr = leftYcc.b;
  }

  if (u_range == 1) {  // LIMITED
    yy = (yy - 16.0) * (255.0 / 219.0);
    cb = 128.0 + (cb - 128.0) * (255.0 / 224.0);
    cr = 128.0 + (cr - 128.0) * (255.0 / 224.0);
  }

  vec3 rgb = clamp(decodeYcbcr(yy, cb, cr), 0.0, 255.0);

  float gamma = max(0.05, u_gamma);
  rgb = pow(rgb / 255.0, vec3(1.0 / gamma)) * 255.0;

  vec4 srcC = texture(u_source, vec2((jsX + 0.5) / u_res.x, 1.0 - (jsY + 0.5) / u_res.y));
  vec3 src255 = srcC.rgb * 255.0;
  rgb = mix(rgb, src255, u_recoveryMix);
  rgb = clamp(floor(rgb + 0.5), 0.0, 255.0);

  fragColor = vec4(rgb / 255.0, srcC.a);
}
`,[`u_source`,`u_res`,`u_matrix`,`u_range`,`u_chroma`,`u_gamma`,`u_recoveryMix`])})(l),f=V(l);X(u,t,n);let p=L(l,`metadataMismatchDecode:source`,t,n);return T(l,p,e),q(l,null,t,n,d.prog,()=>{l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,p.tex),l.uniform1i(d.prog.uniforms.u_source,0),l.uniform2f(d.prog.uniforms.u_res,t,n),l.uniform1i(d.prog.uniforms.u_matrix,r),l.uniform1i(d.prog.uniforms.u_range,i),l.uniform1i(d.prog.uniforms.u_chroma,a),l.uniform1f(d.prog.uniforms.u_gamma,o),l.uniform1f(d.prog.uniforms.u_recoveryMix,s)},f),H(u,t,n)},d8={REC601:`REC601`,REC709:`REC709`,REC2020:`REC2020`},f8={FULL:`FULL`,LIMITED:`LIMITED`},p8={CENTER:`CENTER`,LEFT:`LEFT`},m8={gammaAssumption:{type:K,range:[.8,2.6],step:.01,default:1.35,desc:`Assumed transfer curve gamma during decode`},matrixAssumption:{type:B,default:d8.REC709,options:[{name:`Rec.601`,value:d8.REC601},{name:`Rec.709`,value:d8.REC709},{name:`Rec.2020`,value:d8.REC2020}],desc:`Color matrix assumed by the decoder`},rangeAssumption:{type:B,default:f8.LIMITED,options:[{name:`Full range`,value:f8.FULL},{name:`Limited range`,value:f8.LIMITED}],desc:`Range interpretation used before RGB reconstruction`},chromaPlacement:{type:B,default:p8.LEFT,options:[{name:`Centered`,value:p8.CENTER},{name:`Left-shifted`,value:p8.LEFT}],desc:`Assumed chroma sample location`},recoveryMix:{type:K,range:[0,1],step:.01,default:.25,desc:`Blend back toward original RGB after mismatch decode`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},h8={gammaAssumption:m8.gammaAssumption.default,matrixAssumption:m8.matrixAssumption.default,rangeAssumption:m8.rangeAssumption.default,chromaPlacement:m8.chromaPlacement.default,recoveryMix:m8.recoveryMix.default,palette:{...m8.palette.default,options:{levels:256}}};var g8=U({name:`Metadata Mismatch Decode`,func:(e,t=h8)=>{let{gammaAssumption:n,matrixAssumption:r,rangeAssumption:i,chromaPlacement:a,recoveryMix:o,palette:s}=t,c=e.width,l=e.height,u=r===d8.REC709?1:r===d8.REC2020?2:0,f=+(i===f8.LIMITED),p=+(a===p8.LEFT),h=u8(e,c,l,u,f,p,n,o);if(!h)return e;let g=Z(s),_=g?h:d(h,c,l,s);return m(`Metadata Mismatch Decode`,`WebGL2`,`matrix=${r} range=${i}${g?``:`+palettePass`}`),_??e},optionTypes:m8,options:h8,defaults:h8,description:`Apply wrong gamma, matrix, range, and chroma assumptions to mimic authentic decode metadata failures`,requiresGL:!0});const _8={aRe:{type:K,range:[-2,2],step:.01,default:1,desc:`Parameter a (real part)`},aIm:{type:K,range:[-2,2],step:.01,default:0,desc:`Parameter a (imaginary part)`},bRe:{type:K,range:[-2,2],step:.01,default:.3,desc:`Parameter b (real part)`},bIm:{type:K,range:[-2,2],step:.01,default:0,desc:`Parameter b (imaginary part)`},cRe:{type:K,range:[-2,2],step:.01,default:.3,desc:`Parameter c (real part)`},cIm:{type:K,range:[-2,2],step:.01,default:0,desc:`Parameter c (imaginary part)`},dRe:{type:K,range:[-2,2],step:.01,default:1,desc:`Parameter d (real part)`},dIm:{type:K,range:[-2,2],step:.01,default:0,desc:`Parameter d (imaginary part)`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},ex={aRe:_8.aRe.default,aIm:_8.aIm.default,bRe:_8.bRe.default,bIm:_8.bIm.default,cRe:_8.cRe.default,cIm:_8.cIm.default,dRe:_8.dRe.default,dIm:_8.dIm.default,palette:{..._8.palette.default,options:{levels:256}}};let tx=null;var nx=U({name:`Möbius`,func:(e,t=ex)=>{let{aRe:n,aIm:r,bRe:i,bIm:a,cRe:o,cIm:c,dRe:l,dIm:u,palette:f}=t,p=e.width,h=e.height;if(pn()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:s,canvas:g}=t,_=(e=>tx||={prog:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform vec2  u_a, u_b, u_c, u_d;
uniform float u_levels;

vec2 cmul(vec2 a, vec2 b) { return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x); }
vec2 cdiv(vec2 a, vec2 b) {
  float dn = dot(b, b);
  return vec2(a.x * b.x + a.y * b.y, a.y * b.x - a.x * b.y) / max(dn, 1e-8);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);

  // Map to complex z ∈ [-1, 1] on shortest axis.
  float scale = min(u_res.x, u_res.y) * 0.5;
  float cx = u_res.x * 0.5;
  float cy = u_res.y * 0.5;
  vec2 z = vec2((x - cx) / scale, (y - cy) / scale);

  vec2 num = cmul(u_a, z) + u_b;
  vec2 den = cmul(u_c, z) + u_d;
  vec2 w = cdiv(num, den);

  // Map back to image pixels.
  vec2 sp = vec2(w.x * scale + cx, w.y * scale + cy);
  sp = clamp(sp, vec2(0.0), u_res - vec2(1.0));

  vec4 c = texture(u_source, vec2((sp.x + 0.5) / u_res.x, 1.0 - (sp.y + 0.5) / u_res.y));
  vec3 rgb = c.rgb;
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, c.a);
}
`,[`u_source`,`u_res`,`u_a`,`u_b`,`u_c`,`u_d`,`u_levels`])})(s),v=V(s);X(g,p,h);let y=L(s,`mobius:source`,p,h);T(s,y,e),s.bindTexture(s.TEXTURE_2D,y.tex),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.LINEAR),q(s,null,p,h,_.prog,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,y.tex),s.uniform1i(_.prog.uniforms.u_source,0),s.uniform2f(_.prog.uniforms.u_res,p,h),s.uniform2f(_.prog.uniforms.u_a,n,r),s.uniform2f(_.prog.uniforms.u_b,i,a),s.uniform2f(_.prog.uniforms.u_c,o,c),s.uniform2f(_.prog.uniforms.u_d,l,u);let e=Z(f),t=f.options;s.uniform1f(_.prog.uniforms.u_levels,e?t?.levels??256:256)},v);let b=H(g,p,h);if(b){let e=Z(f),t=e?b:d(b,p,h,f);if(t)return m(`Möbius`,`WebGL2`,`a=(${n},${r}) b=(${i},${a}) c=(${o},${c}) d=(${l},${u})${e?``:`+palettePass`}`),t}}}return w(`Möbius`,!1,`needs WebGL2`),s(e,!0)},optionTypes:_8,options:ex,defaults:ex,description:`Möbius transformation z → (az+b)/(cz+d) on the unit disc — conformal swirls and loops`,noWASM:`Pure per-pixel coordinate transform; GL is the natural fit.`});const rx={length:{type:K,range:[2,60],step:1,default:16,desc:`Streamline length in pixels`},steps:{type:K,range:[4,64],step:1,default:24,desc:`Integration samples per direction`},contrast:{type:K,range:[.5,4],step:.1,default:2,desc:`LIC output contrast`},colorFromSource:{type:P,default:!0,desc:`Modulate the source image by LIC — off = pure monochrome silk`},palette:{type:J,default:n,desc:`Optional output palette and quantization`}},ix={length:rx.length.default,steps:rx.steps.default,contrast:rx.contrast.default,colorFromSource:rx.colorFromSource.default,palette:{...rx.palette.default,options:{levels:256}}};let ax=null;var ox=U({name:`Line Integral Convolution`,func:(e,t=ix)=>{let{length:n,steps:r,contrast:i,colorFromSource:a,palette:o}=t,c=e.width,l=e.height;if(pn()&&t._webglAcceleration!==!1){let t=Y();if(t){let{gl:s,canvas:u}=t,f=(e=>ax||={lic:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_source;
uniform vec2  u_res;
uniform float u_length;     // half-length of the streamline (px)
uniform int   u_steps;      // number of integration samples per direction
uniform float u_contrast;
uniform int   u_colorFromSource;
uniform float u_levels;
uniform float u_seed;

float lum(vec3 c) { return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; }

vec2 tangent(vec2 uv, vec2 px) {
  float l = lum(texture(u_source, uv - vec2(px.x, 0.0)).rgb);
  float r = lum(texture(u_source, uv + vec2(px.x, 0.0)).rgb);
  float d = lum(texture(u_source, uv - vec2(0.0, px.y)).rgb);
  float t = lum(texture(u_source, uv + vec2(0.0, px.y)).rgb);
  vec2 g = vec2(r - l, t - d);
  // Tangent perpendicular to gradient — direction of constant brightness.
  vec2 v = vec2(-g.y, g.x);
  float m = length(v);
  return m > 1e-5 ? v / m : vec2(1.0, 0.0);
}

float hash(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

void main() {
  vec2 px = v_uv * u_res;
  float x = floor(px.x);
  float y = u_res.y - 1.0 - floor(px.y);
  vec2 suv = vec2((x + 0.5) / u_res.x, 1.0 - (y + 0.5) / u_res.y);
  vec2 onePx = 1.0 / u_res;

  // Follow the tangent both ways. Its sign turns around on the other side of a
  // ridge, where the walk must not turn back.
  vec2 start = tangent(suv, onePx);
  vec2 before = start;
  vec2 pos = suv;
  float sum = 0.0;
  float w = 0.0;
  float dtStep = u_length / float(u_steps);
  for (int i = 0; i < 64; i++) {
    if (i >= u_steps) break;
    vec2 tg = tangent(pos, onePx);
    if (dot(tg, before) < 0.0) tg = -tg;
    before = tg;
    pos += tg * dtStep * onePx;
    pos = clamp(pos, vec2(0.0), vec2(1.0));
    float n = hash(floor(pos * u_res) + vec2(u_seed));
    float k = 1.0 - float(i) / float(u_steps);
    sum += n * k; w += k;
  }
  pos = suv;
  before = -start;
  for (int i = 0; i < 64; i++) {
    if (i >= u_steps) break;
    vec2 tg = tangent(pos, onePx);
    if (dot(tg, before) < 0.0) tg = -tg;
    before = tg;
    pos += tg * dtStep * onePx;
    pos = clamp(pos, vec2(0.0), vec2(1.0));
    float n = hash(floor(pos * u_res) + vec2(u_seed));
    float k = 1.0 - float(i) / float(u_steps);
    sum += n * k; w += k;
  }

  float licVal = sum / max(w, 1e-5);
  licVal = clamp((licVal - 0.5) * u_contrast + 0.5, 0.0, 1.0);

  vec3 rgb;
  if (u_colorFromSource == 1) {
    vec3 src = texture(u_source, suv).rgb;
    rgb = src * (0.6 + 0.8 * licVal);
  } else {
    rgb = vec3(licVal);
  }
  rgb = clamp(rgb, 0.0, 1.0);
  if (u_levels > 1.5) {
    float q = u_levels - 1.0;
    rgb = floor(rgb * q + 0.5) / q;
  }
  fragColor = vec4(rgb, texture(u_source, v_uv).a);
}
`,[`u_source`,`u_res`,`u_length`,`u_steps`,`u_contrast`,`u_colorFromSource`,`u_levels`,`u_seed`])})(s),p=V(s);X(u,c,l);let h=L(s,`lic:source`,c,l);T(s,h,e),q(s,null,c,l,f.lic,()=>{s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,h.tex),s.uniform1i(f.lic.uniforms.u_source,0),s.uniform2f(f.lic.uniforms.u_res,c,l),s.uniform1f(f.lic.uniforms.u_length,n),s.uniform1i(f.lic.uniforms.u_steps,Math.max(4,Math.min(64,Math.round(r)))),s.uniform1f(f.lic.uniforms.u_contrast,i),s.uniform1i(f.lic.uniforms.u_colorFromSource,+!!a),s.uniform1f(f.lic.uniforms.u_seed,7);let e=Z(o),t=o.options;s.uniform1f(f.lic.uniforms.u_levels,e?t?.levels??256:256)},p);let g=H(u,c,l);if(g){let e=Z(o),t=e?g:d(g,c,l,o);if(t)return m(`Line Integral Convolution`,`WebGL2`,`len=${n} steps=${r}${e?``:`+palettePass`}`),t}}}return w(`Line Integral Convolution`,!1,`needs WebGL2`),s(e,!0)},optionTypes:rx,options:ix,defaults:ix,description:`Line Integral Convolution — convolve noise along the gradient-tangent flow field, revealing the image's edge flow as silky directional streaks`,noWASM:`Per-pixel streamline integration needs the GPU to stay interactive.`});const sx={pattern:{type:B,options:[{name:`Sensor grid`,value:`SENSOR`},{name:`Screen capture`,value:`SCREEN`},{name:`Print rosette`,value:`PRINT`}],default:`SENSOR`,desc:`Interference geometry used to resample the image`},cellSize:{type:K,range:[1.5,16],step:.25,default:4,desc:`Camera or scanner sampling-lattice pitch in pixels`},sourcePitch:{type:K,range:[1,16],step:.25,default:3.5,desc:`Underlying display-emitter or print-screen pitch in pixels`},angle:{type:K,range:[-90,90],step:.25,default:7,desc:`Rotation of the sampling lattice relative to the source lattice`},strength:{type:K,range:[0,1],step:.01,default:.7,desc:`Blend between the original and physically resampled capture`},chroma:{type:K,range:[0,1],step:.01,default:.65,desc:`Visibility of RGB emitter or CMYK screen separation`},opticalBlur:{type:K,range:[0,1],step:.01,default:.2,desc:`Capture-aperture averaging before lattice sampling`},drift:{type:K,rate:!0,range:[0,4],step:.05,default:.25,desc:`Animated subpixel motion of the sampling lattice`},animSpeed:{type:K,rate:!0,range:[1,30],step:1,default:12,desc:`Preview frame rate`},animate:{type:j,label:`Animate`,toggle:!0,desc:`Preview sampling-lattice motion at the selected frame rate`,action:(e,t,n,r)=>{e.isAnimating()?e.stopAnimLoop():e.startAnimLoop(t,r.animSpeed||12)}}},cx={pattern:sx.pattern.default,cellSize:sx.cellSize.default,sourcePitch:sx.sourcePitch.default,angle:sx.angle.default,strength:sx.strength.default,chroma:sx.chroma.default,opticalBlur:sx.opticalBlur.default,drift:sx.drift.default,animSpeed:sx.animSpeed.default};let lx=null;const ux={SENSOR:0,SCREEN:1,PRINT:2};var dx=U({name:`Moiré / Aliasing`,func:(e,t=cx)=>{let n={...cx,...t},r=e.width,i=e.height,a=Y();if(!a)return mn(r,i);let{gl:o,canvas:s}=a,c=(e=>lx||=W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_cellSize;
uniform float u_sourcePitch;
uniform float u_angle;
uniform float u_strength;
uniform float u_chroma;
uniform float u_opticalBlur;
uniform float u_phase;
uniform int u_pattern;

vec2 rotate2(vec2 p, float angle) {
  float c = cos(angle), s = sin(angle);
  return mat2(c, -s, s, c) * p;
}

vec2 uvAt(vec2 p) {
  vec2 q = clamp(p, vec2(0.5), u_res - vec2(0.5));
  return vec2(q.x / u_res.x, 1.0 - q.y / u_res.y);
}

vec4 sampleBilinear(vec2 p) {
  vec2 q = clamp(p - vec2(0.5), vec2(0.0), u_res - vec2(1.0));
  vec2 p0 = floor(q);
  vec2 f = q - p0;
  vec4 a = texture(u_source, uvAt(p0 + vec2(0.5)));
  vec4 b = texture(u_source, uvAt(p0 + vec2(1.5, 0.5)));
  vec4 c = texture(u_source, uvAt(p0 + vec2(0.5, 1.5)));
  vec4 d = texture(u_source, uvAt(p0 + vec2(1.5)));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float halftoneDot(vec2 p, float angle, float coverage) {
  if (coverage <= 0.0) return 0.0;
  vec2 local = fract(rotate2(p, angle) / max(u_sourcePitch, 1.0)) - 0.5;
  float radius = sqrt(clamp(coverage, 0.0, 1.0) * 0.5);
  float antialias = max(fwidth(length(local)), 0.015);
  return 1.0 - smoothstep(radius - antialias, radius + antialias, length(local));
}

vec3 displayEmitter(vec2 p, vec3 source) {
  vec2 local = fract(p / max(u_sourcePitch, 1.0));
  float stripe = floor(local.x * 3.0);
  float aperture = step(0.06, local.y) * step(local.y, 0.94)
    * step(0.08, fract(local.x * 3.0)) * step(fract(local.x * 3.0), 0.92);
  vec3 mask = stripe < 1.0 ? vec3(3.0, 0.0, 0.0)
    : stripe < 2.0 ? vec3(0.0, 3.0, 0.0)
    : vec3(0.0, 0.0, 3.0);
  vec3 emitted = source * mask * aperture;
  return mix(source, emitted, u_chroma);
}

vec3 processPrint(vec2 p, vec3 source) {
  float k = min(min(1.0 - source.r, 1.0 - source.g), 1.0 - source.b) * 0.7;
  float denom = max(1.0 - k, 1e-4);
  float c = clamp((1.0 - source.r - k) / denom, 0.0, 1.0);
  float m = clamp((1.0 - source.g - k) / denom, 0.0, 1.0);
  float y = clamp((1.0 - source.b - k) / denom, 0.0, 1.0);
  float dc = halftoneDot(p, radians(15.0), c);
  float dm = halftoneDot(p, radians(75.0), m);
  float dy = halftoneDot(p, radians(0.0), y);
  float dk = halftoneDot(p, radians(45.0), k);
  vec3 paper = vec3(0.96, 0.94, 0.88);
  vec3 colored = paper;
  colored *= mix(vec3(1.0), vec3(0.06, 0.62, 0.72), dc);
  colored *= mix(vec3(1.0), vec3(0.76, 0.10, 0.48), dm);
  colored *= mix(vec3(1.0), vec3(0.94, 0.80, 0.08), dy);
  colored *= mix(vec3(1.0), vec3(0.04), dk);
  float grayCoverage = dot(vec4(dc, dm, dy, dk), vec4(0.22, 0.28, 0.12, 0.38));
  vec3 neutral = mix(paper, vec3(0.04), clamp(grayCoverage, 0.0, 1.0));
  return mix(neutral, colored, u_chroma);
}

vec3 latticeSignal(vec2 p) {
  vec3 source = sampleBilinear(p).rgb;
  if (u_pattern == 1) return displayEmitter(p, source);
  if (u_pattern == 2) return processPrint(p, source);
  return source;
}

vec3 capturedSignal(vec2 p) {
  float radius = u_opticalBlur * u_cellSize * 0.35;
  vec3 center = latticeSignal(p);
  vec3 cross = latticeSignal(p + vec2(radius, 0.0))
    + latticeSignal(p - vec2(radius, 0.0))
    + latticeSignal(p + vec2(0.0, radius))
    + latticeSignal(p - vec2(0.0, radius));
  return mix(center, cross * 0.25, u_opticalBlur);
}

void main() {
  vec2 pixel = vec2(v_uv.x * u_res.x, (1.0 - v_uv.y) * u_res.y);
  vec2 center = u_res * 0.5;
  vec2 phase = vec2(u_phase, u_phase * 0.6180339);
  vec2 grid = rotate2(pixel - center, u_angle) + phase;
  vec2 snappedGrid = (floor(grid / u_cellSize) + 0.5) * u_cellSize - phase;
  vec2 snapped = rotate2(snappedGrid, -u_angle) + center;
  vec4 original = sampleBilinear(pixel);
  vec3 sampled = capturedSignal(snapped);
  fragColor = vec4(clamp(mix(original.rgb, sampled, u_strength), 0.0, 1.0), original.a);
}
`,[`u_source`,`u_res`,`u_cellSize`,`u_sourcePitch`,`u_angle`,`u_strength`,`u_chroma`,`u_opticalBlur`,`u_phase`,`u_pattern`]))(o),l=V(o);X(s,r,i);let u=L(o,`moireAliasing:source`,r,i);T(o,u,e),q(o,null,r,i,c,()=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,u.tex),o.uniform1i(c.uniforms.u_source,0),o.uniform2f(c.uniforms.u_res,r,i),o.uniform1f(c.uniforms.u_cellSize,Number(n.cellSize)),o.uniform1f(c.uniforms.u_sourcePitch,Number(n.sourcePitch)),o.uniform1f(c.uniforms.u_angle,Number(n.angle)*Math.PI/180),o.uniform1f(c.uniforms.u_strength,Number(n.strength)),o.uniform1f(c.uniforms.u_chroma,Number(n.chroma)),o.uniform1f(c.uniforms.u_opticalBlur,Number(n.opticalBlur)),o.uniform1f(c.uniforms.u_phase,Number(n._frameIndex??0)*Number(n.drift)),o.uniform1i(c.uniforms.u_pattern,ux[String(n.pattern)]??0)},l);let d=H(s,r,i);return d?(m(`Moiré / Aliasing`,`WebGL2`,`${n.pattern} cell=${n.cellSize}`),d):mn(r,i)},optionTypes:sx,options:cx,defaults:cx,description:`Lattice-derived capture aliasing from rotated scene sampling, RGB display emitters, or conventional CMYK print screens`,temporal:!0,requiresGL:!0});const fx={laser:{type:B,options:[{name:`RGB laser`,value:`RGB`},{name:`638 nm red`,value:`RED`},{name:`520 nm green`,value:`GREEN`},{name:`450 nm blue`,value:`BLUE`}],default:`RGB`,desc:`Laser-primary configuration used to project the source`},grain:{type:K,range:[.5,16],step:.5,default:4.5,desc:`Apparent coherent speckle grain diameter in pixels`},coherence:{type:K,range:[0,1],step:.01,default:.46,desc:`Single-pattern speckle contrast mixed into the projected irradiance`},diversity:{type:K,range:[1,8],step:1,default:4,desc:`Independent equal-power patterns averaged so contrast falls approximately as 1/√M`},scanPitch:{type:K,range:[1,24],step:1,default:7,desc:`Spacing of the projector scan and pulse-width modulation structure`},scanStrength:{type:K,range:[0,1],step:.01,default:.18,desc:`Visibility of scan and pulse-width modulation bands`},bloom:{type:K,range:[0,1],step:.01,default:.28,desc:`Optical flare around bright projected detail`},motion:{type:K,rate:!0,range:[0,2],step:.02,default:.32,desc:`Rate at which changing diffuser phases animate the speckle`}},px={laser:fx.laser.default,grain:fx.grain.default,coherence:fx.coherence.default,diversity:fx.diversity.default,scanPitch:fx.scanPitch.default,scanStrength:fx.scanStrength.default,bloom:fx.bloom.default,motion:fx.motion.default},mx={RGB:0,RED:1,GREEN:2,BLUE:3},hx=(e,t,n,r)=>{let i=Number(e);return Math.max(n,Math.min(r,Number.isFinite(i)?i:t))};var gx=U({name:`Laser Speckle Projector`,func:(e,t=px)=>{let n=e.width,r=e.height,i=hx(t.grain,px.grain,.5,16),a=hx(t.coherence,px.coherence,0,1),o=Math.round(hx(t.diversity,px.diversity,1,8)),s=hx(t.scanPitch,px.scanPitch,1,24),c=hx(t.scanStrength,px.scanStrength,0,1),l=hx(t.bloom,px.bloom,0,1),u=hx(t.motion,px.motion,0,2),d=hx(t._frameIndex,0,0,2**53-1),f=p({source:e,width:n,height:r,key:`laserSpeckleProjector`,fragmentShader:`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform int u_laser;
uniform float u_grain;
uniform float u_coherence;
uniform int u_diversity;
uniform float u_scanPitch;
uniform float u_scanStrength;
uniform float u_bloom;
uniform float u_time;

float hash(float n) { return fract(sin(n) * 43758.5453123); }

vec3 srgbToLinear(vec3 c) {
  bvec3 cutoff = lessThanEqual(c, vec3(0.04045));
  vec3 low = c / 12.92;
  vec3 high = pow((c + 0.055) / 1.055, vec3(2.4));
  return mix(high, low, cutoff);
}

vec3 linearToSrgb(vec3 c) {
  c = max(c, vec3(0.0));
  bvec3 cutoff = lessThanEqual(c, vec3(0.0031308));
  vec3 low = c * 12.92;
  vec3 high = 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055;
  return mix(high, low, cutoff);
}

float coherentIntensity(vec2 p, float seed) {
  vec2 amplitude = vec2(0.0);
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float angle = 6.2831853 * hash(seed * 17.13 + fi * 9.71);
    vec2 direction = vec2(cos(angle), sin(angle));
    float frequency = mix(0.45, 1.45, hash(seed * 5.91 + fi * 3.17));
    float phase = dot(p, direction) * frequency
      + hash(seed * 31.7 + fi * 11.9) * 6.2831853
      + u_time * (hash(seed * 7.3 + fi * 5.3) - 0.5) * 40.0;
    amplitude += vec2(cos(phase), sin(phase));
  }
  return dot(amplitude, amplitude) / 6.0;
}

float averagedSpeckle(vec2 p, float channelSeed) {
  float intensity = 0.0;
  for (int mode = 0; mode < 8; mode++) {
    if (mode >= u_diversity) break;
    // Only the phases move: a seed that changes would draw another pattern in each frame.
    float seed = channelSeed + float(mode) * 19.37;
    intensity += coherentIntensity(p + vec2(hash(seed), hash(seed + 2.0)) * 8.0, seed);
  }
  return intensity / float(max(u_diversity, 1));
}

void main() {
  vec2 texel = 1.0 / max(u_res, vec2(1.0));
  vec4 sourceSample = texture(u_source, v_uv);
  vec3 source = srgbToLinear(sourceSample.rgb);
  vec3 soft = source * 0.42;
  soft += srgbToLinear(texture(u_source, v_uv + vec2(texel.x * 2.0, 0.0)).rgb) * 0.145;
  soft += srgbToLinear(texture(u_source, v_uv - vec2(texel.x * 2.0, 0.0)).rgb) * 0.145;
  soft += srgbToLinear(texture(u_source, v_uv + vec2(0.0, texel.y * 2.0)).rgb) * 0.145;
  soft += srgbToLinear(texture(u_source, v_uv - vec2(0.0, texel.y * 2.0)).rgb) * 0.145;
  vec3 projected = mix(source, max(source, soft), u_bloom);

  float luma = dot(projected, vec3(0.2126, 0.7152, 0.0722));
  if (u_laser == 1) projected = vec3(luma, luma * 0.055, luma * 0.018);
  else if (u_laser == 2) projected = vec3(luma * 0.035, luma, luma * 0.09);
  else if (u_laser == 3) projected = vec3(luma * 0.025, luma * 0.11, luma);

  vec2 pixel = vec2(v_uv.x * u_res.x, (1.0 - v_uv.y) * u_res.y);
  vec2 speckleCoord = pixel / max(u_grain, 0.5);
  vec3 intensity = vec3(
    averagedSpeckle(speckleCoord, 3.1),
    averagedSpeckle(speckleCoord * 1.013, 11.7),
    averagedSpeckle(speckleCoord * 1.027, 23.9)
  );
  intensity = clamp(intensity, vec3(0.0), vec3(4.0));
  vec3 granular = projected * mix(vec3(1.0), intensity, u_coherence);
  float scan = sin(pixel.y / max(u_scanPitch, 1.0) * 6.2831853 + u_time * 2.0);
  granular *= 1.0 + scan * clamp(u_scanStrength, 0.0, 1.0) * 0.18;
  fragColor = vec4(clamp(linearToSrgb(granular), 0.0, 1.0), sourceSample.a);
}`,uniformNames:[`u_laser`,`u_grain`,`u_coherence`,`u_diversity`,`u_scanPitch`,`u_scanStrength`,`u_bloom`,`u_time`],setUniforms:(e,n)=>{e.uniform1i(n.u_laser,mx[String(t.laser)]??0),e.uniform1f(n.u_grain,i),e.uniform1f(n.u_coherence,a),e.uniform1i(n.u_diversity,o),e.uniform1f(n.u_scanPitch,s),e.uniform1f(n.u_scanStrength,c),e.uniform1f(n.u_bloom,l),e.uniform1f(n.u_time,d*u*.04)}});return f?(m(`Laser Speckle Projector`,`WebGL2`,`${t.laser} M=${o}`),f):e},optionTypes:fx,options:px,defaults:px,description:`Linear-light laser-projector irradiance with coherent speckle, independent-pattern diversity, scan structure, and optical bloom`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0});const _x={surface:r,depth:{type:K,range:[1,80],step:1,default:28,desc:`Luminance height and parallax depth in pixels`},viewAngle:{type:K,range:[0,360],step:1,default:225,desc:`Direction from which the height field is viewed`},viewTilt:{type:K,range:[0,1],step:.05,default:.65,desc:`Grazing angle of the virtual camera`},lightAngle:{type:K,range:[0,360],step:1,default:135,desc:`Direction of the surface light`},specular:{type:K,range:[0,2],step:.05,default:.4,desc:`Glossy highlight strength`},shadow:{type:K,range:[0,1],step:.05,default:.65,desc:`Self-shadow strength`},steps:{type:K,range:[8,64],step:4,default:40,desc:`Ray-march steps; more resolves finer relief`},palette:{type:J,default:n,desc:`Optional output palette quantization`}},e5={surface:r.default,depth:_x.depth.default,viewAngle:_x.viewAngle.default,viewTilt:_x.viewTilt.default,lightAngle:_x.lightAngle.default,specular:_x.specular.default,shadow:_x.shadow.default,steps:_x.steps.default,palette:{..._x.palette.default,options:{levels:256}}};var t5=U({name:`Heightfield Raymarch`,func:(e,t=e5)=>{let n=e.width,r=e.height,i=p({source:e,width:n,height:r,key:`heightfieldRaymarch`,fragmentShader:`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform sampler2D u_shape;
uniform float u_hasShape;
uniform float u_depth;
uniform float u_viewAngle;
uniform float u_viewTilt;
uniform float u_lightAngle;
uniform float u_specular;
uniform float u_shadow;
uniform float u_steps;

float heightAt(vec2 uv) {
  if (u_hasShape > 0.5) return texture(u_shape, clamp(uv, 0.0, 1.0)).r;
  vec3 c = texture(u_source, clamp(uv, 0.0, 1.0)).rgb;
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}

void main() {
  float a = radians(u_viewAngle);
  vec2 viewDir = vec2(cos(a), sin(a));
  float layers = clamp(u_steps, 8.0, 64.0);
  vec2 shift = viewDir * u_depth * (0.15 + u_viewTilt * 0.35) / max(u_res, vec2(1.0));
  vec2 uv = v_uv + shift * 0.5;
  vec2 delta = shift / layers;
  float layer = 1.0;
  float layerStep = 1.0 / layers;
  vec2 hitUv = uv;
  for (int i = 0; i < 64; i++) {
    if (float(i) >= layers) break;
    float h = heightAt(uv);
    hitUv = uv;
    if (layer <= h) break;
    uv -= delta;
    layer -= layerStep;
  }

  vec2 px = 1.0 / max(u_res, vec2(1.0));
  float hL = heightAt(hitUv - vec2(px.x, 0.0));
  float hR = heightAt(hitUv + vec2(px.x, 0.0));
  float hD = heightAt(hitUv - vec2(0.0, px.y));
  float hU = heightAt(hitUv + vec2(0.0, px.y));
  vec3 n = normalize(vec3((hL - hR) * u_depth, (hD - hU) * u_depth, 1.0));
  float la = radians(u_lightAngle);
  vec3 light = normalize(vec3(cos(la), sin(la), 0.75));
  float diffuse = max(dot(n, light), 0.0);
  float spec = pow(max(dot(reflect(-light, n), vec3(0.0, 0.0, 1.0)), 0.0), 24.0) * u_specular;

  float occlusion = 0.0;
  vec2 lightStep = light.xy * px * max(1.0, u_depth * 0.35);
  float rayHeight = heightAt(hitUv);
  vec2 shadowUv = hitUv;
  for (int i = 1; i <= 16; i++) {
    shadowUv += lightStep;
    rayHeight += light.z * 0.025;
    if (heightAt(shadowUv) > rayHeight) { occlusion = 1.0; break; }
  }

  vec4 src = texture(u_source, clamp(hitUv, 0.0, 1.0));
  float shade = (0.28 + diffuse * 0.92) * mix(1.0, 0.45, occlusion * u_shadow);
  vec3 rgb = clamp(src.rgb * shade + spec, 0.0, 1.0);
  fragColor = vec4(rgb, src.a);
}`,shape:t.surface===tt.SHAPE,smooth:!0,uniformNames:[`u_depth`,`u_viewAngle`,`u_viewTilt`,`u_lightAngle`,`u_specular`,`u_shadow`,`u_steps`],setUniforms:(e,n)=>{e.uniform1f(n.u_depth,t.depth),e.uniform1f(n.u_viewAngle,t.viewAngle),e.uniform1f(n.u_viewTilt,t.viewTilt),e.uniform1f(n.u_lightAngle,t.lightAngle),e.uniform1f(n.u_specular,t.specular),e.uniform1f(n.u_shadow,t.shadow),e.uniform1f(n.u_steps,t.steps)}});if(!i)return e;let a=Z(t.palette);return m(`Heightfield Raymarch`,`WebGL2`,`${t.steps} steps${a?``:`+palettePass`}`),a?i:d(i,n,r,t.palette)??i},optionTypes:_x,options:e5,defaults:e5,description:`Ray-march image luminance as a deep, self-shadowing 2.5D relief`,requiresGL:!0});const n5={DOCK:`DOCK`,LENS:`LENS`,TILES:`TILES`,IMAGE:`IMAGE`},r5={[n5.DOCK]:0,[n5.LENS]:1,[n5.TILES]:2,[n5.IMAGE]:3},i5={shape:{type:B,options:[{name:`Dock`,value:n5.DOCK,desc:`A pill and a drop that flow into each other.`},{name:`Lens`,value:n5.LENS,desc:`One rounded square.`},{name:`Tiles`,value:n5.TILES,desc:`Rounded squares across the whole image.`},{name:`From image`,value:n5.IMAGE,desc:`Bright areas swell into drops of glass.`}],default:n5.DOCK,desc:`The outline of the glass`},size:{type:K,range:[.1,1.5],step:.05,default:.75,desc:`Size of the glass`,visibleWhen:e=>e.shape!==n5.IMAGE},x:{type:K,range:[0,1],step:.01,default:.5,desc:`Position from left to right`,visibleWhen:e=>e.shape!==n5.IMAGE},y:{type:K,range:[0,1],step:.01,default:.5,desc:`Position from top to bottom`,visibleWhen:e=>e.shape!==n5.IMAGE},level:{type:K,range:[.05,.95],step:.01,default:.5,desc:`How bright an area must be to turn into glass`,visibleWhen:e=>e.shape===n5.IMAGE},smoothness:{type:K,range:[.1,1],step:.05,default:.4,desc:`Higher rounds the image into fewer, larger drops`,visibleWhen:e=>e.shape===n5.IMAGE},bezel:{type:K,range:[.1,2],step:.05,default:.7,desc:`Width of the curved rim, where the image bends most`},refraction:{type:K,range:[0,3],step:.05,default:1.2,desc:`How far the glass bends what is behind it`},frost:{type:K,range:[0,1],step:.05,default:.1,desc:`Blurs what is seen through the glass`},fringe:{type:K,range:[0,1],step:.05,default:.35,desc:`Rainbow edges where red and blue bend apart`},shine:{type:K,range:[0,2],step:.05,default:1,desc:`Strength of the bright rim and the shadow`},tint:{type:K,range:[0,1],step:.05,default:.3,desc:`Lightens the glass and enriches the colors in it`}},a5={shape:i5.shape.default,size:i5.size.default,x:i5.x.default,y:i5.y.default,level:i5.level.default,smoothness:i5.smoothness.default,bezel:i5.bezel.default,refraction:i5.refraction.default,frost:i5.frost.default,fringe:i5.fringe.default,shine:i5.shine.default,tint:i5.tint.default};let o5=null;var s5=U({name:`Liquid Glass`,func:(e,t=a5)=>{let n={...a5,...t},r=Y();if(!r)return e;let{gl:i,canvas:a}=r,{width:o,height:s}=e,c=(e=>o5??={field:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_sourceRes;
void main() {
  float sum = 0.0;
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) {
    vec2 offset = (vec2(float(x), float(y)) - 1.5) / u_sourceRes;
    vec4 c = texture(u_source, clamp(v_uv + offset, 0.0, 1.0));
    sum += dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)) * c.a;
  }
  fragColor = vec4(sum / 16.0, 0.0, 0.0, 1.0);
}`,[`u_source`,`u_sourceRes`]),blur:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_field;
uniform vec2 u_step;
uniform float u_sigma;
void main() {
  float sum = 0.0, weights = 0.0;
  for (int i = -24; i <= 24; i++) {
    float w = exp(-float(i * i) / (2.0 * u_sigma * u_sigma));
    sum += texture(u_field, clamp(v_uv + u_step * float(i), 0.0, 1.0)).r * w;
    weights += w;
  }
  fragColor = vec4(sum / weights, 0.0, 0.0, 1.0);
}`,[`u_field`,`u_step`,`u_sigma`]),glass:W(e,`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform sampler2D u_field;
uniform vec2 u_res;
uniform int u_shape;
uniform float u_size;
uniform vec2 u_center;
uniform float u_level;
uniform float u_bezel;
uniform float u_refraction;
uniform float u_frost;
uniform float u_fringe;
uniform float u_shine;
uniform float u_tint;

float roundedBox(vec2 p, vec2 halfSize, float r) {
  vec2 q = abs(p) - halfSize + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
// Joins two shapes with a neck, as drops do when they touch.
float merge(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

// Signed distance to the glass edge in pixels, negative inside.
float glass(vec2 px) {
  float unit = min(u_res.x, u_res.y);
  vec2 p = px - u_center * u_res;
  if (u_shape == 0) {
    float r = unit * u_size * 0.2;
    float bar = roundedBox(p + vec2(r * 1.25, 0.0), vec2(r * 2.9, r), r);
    float drop = length(p - vec2(r * 3.1, 0.0)) - r;
    return merge(bar, drop, r * 1.7);
  }
  if (u_shape == 1) {
    float r = unit * u_size * 0.5;
    return roundedBox(p, vec2(r), r * 0.62);
  }
  if (u_shape == 2) {
    float cell = max(12.0, unit * u_size * 0.5);
    vec2 q = mod(p + cell * 0.5, cell) - cell * 0.5;
    return roundedBox(q, vec2(cell * 0.46), cell * 0.17);
  }
  // Brightness rises across the edge, so dividing by its slope gives pixels.
  vec2 uv = px / u_res;
  float value = texture(u_field, uv).r;
  vec2 e = 4.0 / u_res;
  vec2 slope = vec2(
    texture(u_field, uv + vec2(e.x, 0.0)).r - texture(u_field, uv - vec2(e.x, 0.0)).r,
    texture(u_field, uv + vec2(0.0, e.y)).r - texture(u_field, uv - vec2(0.0, e.y)).r
  ) / 8.0;
  // The floor keeps gentle peaks from creasing.
  float floorSlope = 1.6 / unit;
  return (u_level - value) / sqrt(dot(slope, slope) + floorSlope * floorSlope);
}

// Height of the glass, 0 at the edge and 1 once past the bezel. The curve is a
// squircle: steep at the rim and flat across the middle.
float height(vec2 px, float bezel) {
  float t = 1.0 - clamp(-glass(px) / bezel, 0.0, 1.0);
  return pow(max(1.0 - t * t * t * t, 0.0), 0.25);
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

vec4 behind(vec2 px) {
  vec2 mirrored = u_res - abs(mod(px, 2.0 * u_res) - u_res);
  vec4 color = texture(u_source, clamp(mirrored / u_res, 0.0, 1.0));
  // Weighted by alpha, so see-through pixels do not add their black.
  return vec4(color.rgb * color.a, color.a);
}
// The colour of a weighted sample, or the pixel's own where there is nothing.
vec3 colorOf(vec4 weighted, vec4 own) {
  // How much is there, next to what this pixel has: an even haze is still a picture.
  float there = weighted.a / max(own.a, 0.01);
  return mix(own.rgb, weighted.rgb / max(weighted.a, 0.01), smoothstep(0.05, 0.6, there));
}
vec4 frosted(vec2 px, float radius) {
  if (radius < 0.5) return behind(px);
  vec4 sum = vec4(0.0);
  float turn = hash(px) * 6.2832;
  for (int i = 0; i < 16; i++) {
    float a = float(i) * 2.39996 + turn;
    sum += behind(px + vec2(cos(a), sin(a)) * radius * sqrt((float(i) + 0.5) / 16.0));
  }
  return sum / 16.0;
}

void main() {
  vec2 px = v_uv * u_res;
  vec4 plain = texture(u_source, v_uv);
  float unit = min(u_res.x, u_res.y);
  float bezel = max(2.0, u_bezel * unit * 0.1);
  float d = glass(px);
  float inside = clamp(0.5 - d, 0.0, 1.0);

  // A soft shadow lifts the glass off the image.
  float shadowDistance = glass(px + vec2(0.0, unit * 0.012));
  float shadow = 0.28 * exp(-max(shadowDistance, 0.0) / (unit * 0.02));
  vec3 outside = plain.rgb * (1.0 - shadow * u_shine);

  vec3 rgb = outside;
  if (inside > 0.0) {
    vec2 e = vec2(max(1.0, bezel * 0.04), 0.0);
    vec2 slope = vec2(
      height(px + e.xy, bezel) - height(px - e.xy, bezel),
      height(px + e.yx, bezel) - height(px - e.yx, bezel)
    ) / (2.0 * e.x) * bezel;
    vec3 normal = normalize(vec3(-slope, 1.0));
    vec3 ray = refract(vec3(0.0, 0.0, -1.0), normal, 1.0 / 1.5);
    float depth = height(px, bezel);
    // Travel through the glass to the image, which sits one bezel behind it.
    vec2 bend = ray.xy / max(0.2, -ray.z) * (depth + 0.6) * bezel * u_refraction;
    float blur = u_frost * unit * 0.03;
    vec3 seen;
    if (u_fringe > 0.0) {
      float spread = u_fringe * 0.16;
      seen = vec3(
        colorOf(frosted(px + bend * (1.0 - spread), blur), plain).r,
        colorOf(frosted(px + bend, blur), plain).g,
        colorOf(frosted(px + bend * (1.0 + spread), blur), plain).b
      );
    } else {
      seen = colorOf(frosted(px + bend, blur), plain);
    }

    // Vibrancy: livelier colour, then a tint that keeps the glass readable.
    float light = dot(seen, vec3(0.2126, 0.7152, 0.0722));
    seen = mix(vec3(light), seen, 1.0 + 0.25 * u_tint);
    seen = mix(seen, vec3(1.0), u_tint * 0.22);

    // The rim catches light on the side facing it and, more faintly, opposite.
    float rim = exp(-max(-d, 0.0) / max(1.0, bezel * 0.1));
    vec2 facing = length(slope) > 1e-4 ? -slope / length(slope) : vec2(0.0);
    float lit = dot(facing, normalize(vec2(-0.55, 0.84)));
    float edge = rim * (0.18 + 0.9 * pow(max(lit, 0.0), 2.0) + 0.5 * pow(max(-lit, 0.0), 2.0));
    vec3 glow = mix(vec3(1.0), colorOf(frosted(px + facing * bezel * 2.0, bezel), plain), 0.35);
    seen += glow * edge * u_shine;
    seen += u_shine * 0.07 * smoothstep(-0.4, 1.0, lit) * (1.0 - depth);
    rgb = mix(outside, clamp(seen, 0.0, 1.0), inside);
  }
  fragColor = vec4(rgb, plain.a);
}`,[`u_source`,`u_field`,`u_res`,`u_shape`,`u_size`,`u_center`,`u_level`,`u_bezel`,`u_refraction`,`u_frost`,`u_fringe`,`u_shine`,`u_tint`])})(i),l=V(i);X(a,o,s);let u=L(i,`liquidGlass:source`,o,s);T(i,u,e);let d=e=>{i.bindTexture(i.TEXTURE_2D,e),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR)};d(u.tex);let f=u;if(n.shape===n5.IMAGE){let e=Math.max(1,Math.ceil(o/4)),t=Math.max(1,Math.ceil(s/4)),r=n=>sn(i,`liquidGlass:${n}`,e,t)??L(i,`liquidGlass:${n}8`,e,t),[a,p]=[r(`fieldA`),r(`fieldB`)];d(a.tex),d(p.tex),i.activeTexture(i.TEXTURE0),q(i,a,e,t,c.field,()=>{i.bindTexture(i.TEXTURE_2D,u.tex),i.uniform1i(c.field.uniforms.u_source,0),i.uniform2f(c.field.uniforms.u_sourceRes,o,s)},l);let m=Math.max(.6,n.smoothness*Math.min(e,t)*.07),h=Math.max(1,m/8);for(let[n,r,o,s]of[[a,p,1,0],[p,a,0,1]])q(i,r,e,t,c.blur,()=>{i.bindTexture(i.TEXTURE_2D,n.tex),i.uniform1i(c.blur.uniforms.u_field,0),i.uniform2f(c.blur.uniforms.u_step,o*h/e,s*h/t),i.uniform1f(c.blur.uniforms.u_sigma,m/h)},l);f=a}q(i,null,o,s,c.glass,()=>{let e=c.glass.uniforms;i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,u.tex),i.uniform1i(e.u_source,0),i.activeTexture(i.TEXTURE1),i.bindTexture(i.TEXTURE_2D,f.tex),i.uniform1i(e.u_field,1),i.uniform2f(e.u_res,o,s),i.uniform1i(e.u_shape,r5[n.shape]??0),i.uniform1f(e.u_size,n.size),i.uniform2f(e.u_center,n.x,1-n.y),i.uniform1f(e.u_level,n.level),i.uniform1f(e.u_bezel,n.bezel),i.uniform1f(e.u_refraction,n.refraction),i.uniform1f(e.u_frost,n.frost),i.uniform1f(e.u_fringe,n.fringe),i.uniform1f(e.u_shine,n.shine),i.uniform1f(e.u_tint,n.tint)},l);let p=H(a,o,s);return p?(m(`Liquid Glass`,`WebGL2`,n.shape),p):e},optionTypes:i5,options:a5,defaults:a5,description:`Clear glass that bends, magnifies and tints the image behind it`,requiresGL:!0});const c5={thickness:{type:K,range:[1,80],step:1,default:28,desc:`Glass thickness and refraction travel distance`},ior:{type:K,range:[1.01,2.5],step:.01,default:1.45,desc:`Index of refraction`},roughness:{type:K,range:[0,1],step:.05,default:.12,desc:`Micro-surface blur and highlight breakup`},dispersion:{type:K,range:[0,3],step:.05,default:.55,desc:`Prismatic separation of red, green, and blue rays`},dropletScale:{type:K,range:[2,40],step:1,default:12,desc:`Scale of the procedural droplet surface`},sourceInfluence:{type:K,range:[0,1],step:.05,default:.35,desc:`How much source luminance shapes the glass`},animateSpeed:{type:K,rate:!0,range:[0,3],step:.05,default:.35,desc:`Droplet motion speed`},palette:{type:J,default:n,desc:`Optional output palette quantization`}},l5={thickness:c5.thickness.default,ior:c5.ior.default,roughness:c5.roughness.default,dispersion:c5.dispersion.default,dropletScale:c5.dropletScale.default,sourceInfluence:c5.sourceInfluence.default,animateSpeed:c5.animateSpeed.default,palette:{...c5.palette.default,options:{levels:256}}};var u5=U({name:`Glass Surface`,func:(e,t=l5)=>{let n=t,r=e.width,i=e.height,a=p({source:e,width:r,height:i,key:`glassSurface`,fragmentShader:`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_thickness;
uniform float u_ior;
uniform float u_roughness;
uniform float u_dispersion;
uniform float u_dropletScale;
uniform float u_sourceInfluence;
uniform float u_time;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float dropletField(vec2 uv) {
  vec2 grid = uv * u_dropletScale;
  vec2 id = floor(grid);
  vec2 f = fract(grid) - 0.5;
  vec2 center = vec2(hash(id), hash(id + 17.3)) * 0.55 - 0.275;
  center.y += sin(u_time * 0.7 + hash(id) * 6.283) * 0.08;
  float radius = mix(0.13, 0.38, hash(id + 9.1));
  float d = length(f - center) / radius;
  return max(0.0, 1.0 - d * d);
}
float surface(vec2 uv) {
  vec3 c = texture(u_source, clamp(uv, 0.0, 1.0)).rgb;
  float imageHeight = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return mix(dropletField(uv), imageHeight, u_sourceInfluence);
}

void main() {
  vec2 px = 1.0 / max(u_res, vec2(1.0));
  float l = surface(v_uv - vec2(px.x, 0.0));
  float r = surface(v_uv + vec2(px.x, 0.0));
  float d = surface(v_uv - vec2(0.0, px.y));
  float u = surface(v_uv + vec2(0.0, px.y));
  vec3 normal = normalize(vec3((l - r) * u_thickness, (d - u) * u_thickness, 1.0));
  vec3 eye = vec3(0.0, 0.0, 1.0);
  vec3 ray = refract(-eye, normal, 1.0 / max(1.001, u_ior));

  vec2 marchUv = v_uv;
  float remaining = u_thickness / max(u_res.x, u_res.y);
  for (int i = 0; i < 32; i++) {
    float stepSize = remaining / 32.0;
    marchUv += ray.xy * stepSize;
    remaining -= stepSize;
    if (remaining <= 0.0001) break;
  }
  float jitter = (hash(floor(v_uv * u_res) + floor(u_time * 13.0)) - 0.5) * u_roughness;
  vec2 rough = vec2(jitter, -jitter) * px * 3.0;
  vec2 chroma = normal.xy * u_dispersion * px * u_thickness;
  float cr = texture(u_source, clamp(marchUv + rough + chroma, 0.0, 1.0)).r;
  float cg = texture(u_source, clamp(marchUv + rough, 0.0, 1.0)).g;
  float cb = texture(u_source, clamp(marchUv + rough - chroma, 0.0, 1.0)).b;
  float fresnel = pow(1.0 - max(dot(normal, eye), 0.0), 3.0);
  float highlight = pow(max(dot(reflect(normalize(vec3(-0.4, 0.5, -1.0)), normal), eye), 0.0), 32.0);
  vec3 rgb = vec3(cr, cg, cb) + fresnel * vec3(0.18, 0.24, 0.32) + highlight * (1.0 - u_roughness);
  fragColor = vec4(clamp(rgb, 0.0, 1.0), texture(u_source, v_uv).a);
}`,smooth:!0,uniformNames:[`u_thickness`,`u_ior`,`u_roughness`,`u_dispersion`,`u_dropletScale`,`u_sourceInfluence`,`u_time`],setUniforms:(e,r)=>{e.uniform1f(r.u_thickness,t.thickness),e.uniform1f(r.u_ior,t.ior),e.uniform1f(r.u_roughness,t.roughness),e.uniform1f(r.u_dispersion,t.dispersion),e.uniform1f(r.u_dropletScale,t.dropletScale),e.uniform1f(r.u_sourceInfluence,t.sourceInfluence),e.uniform1f(r.u_time,(n._frameIndex??0)*t.animateSpeed*.05)}});if(!a)return e;let o=Z(t.palette);return m(`Glass Surface`,`WebGL2`,`ior=${t.ior}${o?``:`+palettePass`}`),o?a:d(a,r,i,t.palette)??a},optionTypes:c5,options:l5,defaults:l5,description:`Trace refracted rays through image-shaped animated glass and droplets`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0});const d5={radius:{type:K,range:[.35,1.4],step:.05,default:.78,desc:`Base radius of the fly-through tunnel`},relief:{type:K,range:[0,1],step:.05,default:.42,desc:`How strongly source luminance carves the cavern wall`},twist:{type:K,range:[-4,4],step:.1,default:.8,desc:`Spiral twist applied along the tunnel`},glow:{type:K,range:[0,4],step:.1,default:1.3,desc:`Emission from bright mineral regions`},steps:{type:K,range:[24,96],step:8,default:72,desc:`Maximum wall-intersection steps`},speed:{type:K,rate:!0,range:[0,3],step:.05,default:.65,desc:`Forward flight speed`},lightColor:{type:S,default:[120,196,255],desc:`Explorer lamp and mineral glow color`},palette:{type:J,default:n,desc:`Optional output palette quantization`}},f5={radius:d5.radius.default,relief:d5.relief.default,twist:d5.twist.default,glow:d5.glow.default,steps:d5.steps.default,speed:d5.speed.default,lightColor:d5.lightColor.default,palette:{...d5.palette.default,options:{levels:256}}};var p5=U({name:`Luminance Caverns`,func:(e,t=f5)=>{let n=t,r=e.width,i=e.height,a=p({source:e,width:r,height:i,key:`luminanceCaverns`,fragmentShader:`#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
uniform float u_radius;
uniform float u_relief;
uniform float u_twist;
uniform float u_glow;
uniform float u_steps;
uniform float u_time;
uniform vec3 u_lightColor;

float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec2 wallUv(vec3 p) {
  float angle = atan(p.y, p.x) / 6.283185 + 0.5 + p.z * u_twist * 0.03;
  // Mirrored, so that the picture meets itself without a seam.
  return abs(fract(vec2(angle, p.z * 0.04 + u_time * 0.015)) * 2.0 - 1.0);
}
float tunnelRadius(vec3 p) {
  float imageHeight = lum(texture(u_source, wallUv(p)).rgb);
  float strata = sin(p.z * 2.7 + atan(p.y, p.x) * 3.0) * 0.04;
  return u_radius + (imageHeight - 0.5) * u_relief + strata;
}

void main() {
  vec2 screen = v_uv * 2.0 - 1.0;
  screen.x *= u_res.x / max(u_res.y, 1.0);
  vec3 ro = vec3(sin(u_time * 0.17) * 0.08, cos(u_time * 0.13) * 0.08, u_time);
  vec3 rd = normalize(vec3(screen * 0.72, 1.0));
  float travel = 0.0;
  vec3 p = ro;
  bool hit = false;
  float before = 0.0;
  float maxSteps = clamp(u_steps, 24.0, 96.0);
  for (int i = 0; i < 96; i++) {
    if (float(i) >= maxSteps) break;
    p = ro + rd * travel;
    float d = tunnelRadius(p) - length(p.xy);
    if (d < 0.002) { hit = true; break; }
    before = travel;
    travel += max(0.008, d * 0.55);
    if (travel > 14.0) break;
  }
  if (!hit) {
    fragColor = vec4(vec3(0.005, 0.008, 0.015), 1.0);
    return;
  }
  // The last step may have gone through the rock; close in on its surface.
  float inside = travel;
  for (int i = 0; i < 5; i++) {
    travel = 0.5 * (before + inside);
    p = ro + rd * travel;
    if (tunnelRadius(p) - length(p.xy) < 0.0) inside = travel; else before = travel;
  }
  float e = 0.006;
  vec3 n = normalize(vec3(
    (tunnelRadius(p + vec3(e,0,0)) - length((p + vec3(e,0,0)).xy)) - (tunnelRadius(p - vec3(e,0,0)) - length((p - vec3(e,0,0)).xy)),
    (tunnelRadius(p + vec3(0,e,0)) - length((p + vec3(0,e,0)).xy)) - (tunnelRadius(p - vec3(0,e,0)) - length((p - vec3(0,e,0)).xy)),
    (tunnelRadius(p + vec3(0,0,e)) - length((p + vec3(0,0,e)).xy)) - (tunnelRadius(p - vec3(0,0,e)) - length((p - vec3(0,0,e)).xy))
  ));
  vec3 material = texture(u_source, wallUv(p)).rgb;
  vec3 lamp = ro + vec3(0.0, 0.0, 0.35);
  vec3 lightDir = normalize(lamp - p);
  float diffuse = 0.12 + 0.95 * max(dot(n, lightDir), 0.0);
  float mineral = pow(max(lum(material) - 0.55, 0.0) * 2.2, 2.0) * u_glow;
  float fog = exp(-travel * 0.08);
  vec3 rgb = material * diffuse * fog + (u_lightColor / 255.0) * (mineral + 0.08 / (0.2 + travel));
  fragColor = vec4(clamp(rgb, 0.0, 1.0), 1.0);
}`,smooth:!0,uniformNames:[`u_radius`,`u_relief`,`u_twist`,`u_glow`,`u_steps`,`u_time`,`u_lightColor`],setUniforms:(e,r)=>{e.uniform1f(r.u_radius,t.radius),e.uniform1f(r.u_relief,t.relief),e.uniform1f(r.u_twist,t.twist),e.uniform1f(r.u_glow,t.glow),e.uniform1f(r.u_steps,t.steps),e.uniform1f(r.u_time,(n._frameIndex??0)*t.speed*.035),e.uniform3f(r.u_lightColor,t.lightColor[0],t.lightColor[1],t.lightColor[2])}});if(!a)return e;let o=Z(t.palette);return m(`Luminance Caverns`,`WebGL2`,`${t.steps} steps${o?``:`+palettePass`}`),o?a:d(a,r,i,t.palette)??a},optionTypes:d5,options:f5,defaults:f5,description:`Fly through glowing cavern walls carved and colored by the source image`,temporal:!0,autoAnimate:!0,autoAnimateFps:30,requiresGL:!0});const m5={depth:{type:K,range:[.1,12],step:.1,default:4.5,desc:`Depth of the embedded luminance relief`},strata:{type:K,range:[2,40],step:1,default:14,desc:`Number and tightness of sediment layers`},cracks:{type:K,range:[.1,3],step:.1,default:1.2,desc:`Density of cellular stone fractures`},mineral:{type:K,range:[0,3],step:.05,default:.55,desc:`Blue mineral emission inside cracks`},lightAngle:{type:K,range:[0,360],step:1,default:135,desc:`Directional light across the fossil relief`},stoneColor:{type:S,default:[172,151,117],desc:`Sedimentary stone color`},fossilColor:{type:S,default:[92,70,48],desc:`Color of the embedded source impression`},palette:{type:J,default:n,desc:`Optional output palette quantization`}},h5={depth:m5.depth.default,strata:m5.strata.default,cracks:m5.cracks.default,mineral:m5.mineral.default,lightAngle:m5.lightAngle.default,stoneColor:m5.stoneColor.default,fossilColor:m5.fossilColor.default,palette:{...m5.palette.default,options:{levels:256}}};var g5=U({name:`Image Fossil`,func:(e,t=h5)=>{let n=e.width,r=e.height,i=p({source:e,width:n,height:r,key:`imageFossil`,fragmentShader:`#version 300 es
precision highp float;
in vec2 v_uv;out vec4 fragColor;uniform sampler2D u_source;uniform vec2 u_res;uniform float u_depth;uniform float u_strata;
uniform float u_cracks;uniform float u_mineral;uniform float u_lightAngle;uniform vec3 u_stoneColor;uniform vec3 u_fossilColor;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float h(vec2 uv){vec3 c=texture(u_source,clamp(uv,0.0,1.0)).rgb;return dot(c,vec3(0.2126,0.7152,0.0722));}
void main(){vec2 px=1.0/max(u_res,vec2(1.0));float center=h(v_uv);vec2 grad=vec2(h(v_uv+vec2(px.x,0))-h(v_uv-vec2(px.x,0)),h(v_uv+vec2(0,px.y))-h(v_uv-vec2(0,px.y)));
  vec3 n=normalize(vec3(-grad*u_depth,1.0));float a=radians(u_lightAngle);vec3 light=normalize(vec3(cos(a),sin(a),0.75));float diffuse=0.3+0.85*max(dot(n,light),0.0);
  float bands=0.5+0.5*sin((v_uv.y+center*0.09+noise(v_uv*7.0)*0.025)*u_strata*6.28318);bands=smoothstep(0.2,0.8,bands);
  vec2 rock=v_uv*vec2(u_res.x/u_res.y,1.0)*u_cracks*6.0;rock+=(vec2(noise(rock*2.0),noise(rock*2.0+31.7))-0.5)*0.5;vec2 cell=floor(rock);vec2 f=fract(rock);float first=9.0,second=9.0;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y);vec2 point=o+vec2(hash(cell+o),hash(cell+o+19.7));float d=length(f-point);if(d<first){second=first;first=d;}else second=min(second,d);}
  float crack=1.0-smoothstep(0.015,0.06,second-first);float fossilEdge=1.0-smoothstep(0.0,0.02,length(grad));float imprint=smoothstep(0.18,0.78,center)*(0.55+fossilEdge*0.45);
  vec3 stone=(u_stoneColor/255.0)*mix(0.72,1.1,bands);vec3 fossil=(u_fossilColor/255.0)*(0.45+center*0.85);vec3 rgb=mix(stone,fossil,imprint);
  rgb*=diffuse;rgb=mix(rgb,vec3(0.05,0.035,0.025),crack);rgb+=vec3(0.18,0.42,0.52)*crack*u_mineral;fragColor=vec4(clamp(rgb,0.0,1.0),1.0);}`,smooth:!0,uniformNames:[`u_depth`,`u_strata`,`u_cracks`,`u_mineral`,`u_lightAngle`,`u_stoneColor`,`u_fossilColor`],setUniforms:(e,n)=>{e.uniform1f(n.u_depth,t.depth),e.uniform1f(n.u_strata,t.strata),e.uniform1f(n.u_cracks,t.cracks),e.uniform1f(n.u_mineral,t.mineral),e.uniform1f(n.u_lightAngle,t.lightAngle),e.uniform3f(n.u_stoneColor,t.stoneColor[0],t.stoneColor[1],t.stoneColor[2]),e.uniform3f(n.u_fossilColor,t.fossilColor[0],t.fossilColor[1],t.fossilColor[2])}});if(!i)return e;let a=Z(t.palette);return m(`Image Fossil`,`WebGL2`,`strata=${t.strata}${a?``:`+palettePass`}`),a?i:d(i,n,r,t.palette)??i},optionTypes:m5,options:h5,defaults:h5,description:`Compress source structure into cracked sediment, mineral veins, and fossil relief`,requiresGL:!0});const _5=ot({name:`Knitted`,description:`Knit the picture from rows of yarn stitches`,shader:`
vec3 shade(vec2 p) {
  vec2 stitch = vec2(u_size, u_size * 0.8);
  vec2 g = p / stitch;
  float column = floor(g.x), x = g.x - column - 0.5;
  float v = g.y + abs(x) * 1.1;
  float row = floor(v), y = v - row;
  vec3 c = area(vec2(column + 0.5, row + 0.2) * stitch, u_size);
  float across = 1.0 - pow(abs(abs(x) - 0.25) * 4.0, 2.0);
  float along = sin(PI * y);
  float round_ = sqrt(max(across, 0.0)) * (0.55 + 0.45 * along);
  float fiber = sin((y * 3.0 + abs(x) * 9.0) * PI * 2.0) * 0.5 + noise(p * 0.9) - 0.5;
  return c * mix(1.0, 0.3 + 0.95 * round_, u_depth) * (1.0 + fiber * 0.25 * u_fuzz);
}`,optionTypes:{size:{type:K,range:[5,40],step:1,default:12,desc:`Width of a stitch in pixels`},depth:{type:K,range:[0,1],step:.05,default:.7,desc:`How round the yarn looks`},fuzz:{type:K,range:[0,1],step:.05,default:.4,desc:`Loose fibers in the yarn`}}}),{optionTypes:e7,defaults:t7}=_5;var n7=U(_5);const r7=`#version 300 es
precision highp float;
in vec2 v_uv; out vec4 fragColor;
uniform sampler2D u_source;
uniform vec2 u_res;
float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
`,i7=`${r7}
uniform vec2 u_axis;
uniform float u_sigma;
uniform float u_first;
float at(vec2 p) {
  vec4 c = texture(u_source, (clamp(p, vec2(0.0), u_res - 1.0) + 0.5) / u_res);
  return u_first > 0.5 ? lum(c.rgb) : (c.r * 255.0 * 256.0 + c.g * 255.0) / 65535.0;
}
void main() {
  vec2 p = floor(v_uv * u_res);
  float sum = at(p), weight = 1.0;
  float reach = ceil(u_sigma * 2.5);
  for (int i = 1; i <= 64; i++) {
    float d = float(i);
    if (d > reach) break;
    float w = exp(-0.5 * d * d / (u_sigma * u_sigma));
    sum += (at(p + u_axis * d) + at(p - u_axis * d)) * w;
    weight += 2.0 * w;
  }
  float v = floor(clamp(sum / weight, 0.0, 1.0) * 65535.0 + 0.5);
  float high = floor(v / 256.0);
  fragColor = vec4(high / 255.0, (v - high * 256.0) / 255.0, 0.0, 1.0);
}
`,a7=`${r7}
uniform sampler2D u_blurred;
uniform float u_layers, u_smooth, u_shadow, u_useColor;
uniform vec3 u_low, u_high;
vec4 raw(vec2 p) { vec2 uv = clamp(p / u_res, 0.0, 1.0); return texture(u_source, vec2(uv.x, 1.0 - uv.y)); }
vec3 area(vec2 p, float size) {
  vec3 sum = vec3(0.0);
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++)
    sum += raw(p + (vec2(x, y) - 1.5) * size * 0.25).rgb;
  return sum / 16.0;
}
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float level(vec2 p) {
  vec2 uv = clamp(p / u_res, 0.0, 1.0);
  vec2 c = texture(u_blurred, vec2(uv.x, 1.0 - uv.y)).rg * 255.0;
  return min(floor((c.r * 256.0 + c.g) / 65535.0 * u_layers), u_layers - 1.0);
}
vec3 shade(vec2 p) {
  float here = level(p), dark = 0.0;
  for (int i = 1; i <= 5; i++) {
    float far = float(i) / 5.0;
    float over = level(p - vec2(0.6, 0.8) * u_shadow * far) - here;
    dark = max(dark, step(0.5, over) * (1.0 - 0.75 * far / max(over, 1.0)));
  }
  float edge = step(0.5, here - level(p + vec2(1.0, 1.3)));
  float t = here / max(u_layers - 1.0, 1.0);
  vec3 c = mix(u_low, u_high, t);
  if (u_useColor > 0.5) { c = area(p, u_smooth * 6.0); c *= (0.25 + 0.75 * t) / max(lum(c), 0.12); }
  float grain = (noise(p * 0.8 + here * 31.0) - 0.5) * 0.07 + (noise(p * vec2(0.09, 0.4) + here * 7.0) - 0.5) * 0.05;
  return (c + grain) * (1.0 - 0.6 * dark) + edge * 0.12;
}
void main() {
  vec2 p = vec2(v_uv.x, 1.0 - v_uv.y) * u_res;
  fragColor = vec4(clamp(shade(p), 0.0, 1.0), raw(p).a);
}
`,o7={layers:{type:K,range:[2,12],step:1,default:6,desc:`Number of sheets`},smooth:{type:K,range:[1,30],step:1,default:8,label:`Smoothness`,desc:`How simple the cut shapes are`},shadow:{type:K,range:[0,20],step:1,default:8,desc:`How far apart the sheets are`},useColor:{type:P,default:!1,label:`Picture colors`,desc:`Color each sheet from the picture`},low:{type:S,default:[24,44,84],label:`Bottom`,desc:`Color of the lowest sheet`},high:{type:S,default:[250,226,190],label:`Top`,desc:`Color of the highest sheet`},palette:{type:J,default:n,desc:`Optional output palette`}},s7={layers:o7.layers.default,smooth:o7.smooth.default,shadow:o7.shadow.default,useColor:o7.useColor.default,low:o7.low.default,high:o7.high.default,palette:{...o7.palette.default,options:{levels:256}}};let c7=null;var l7=U({name:`Layered Paper`,func:(e,t=s7)=>{let n={...s7,...t},r=Y();if(!r)return e;let{gl:i,canvas:a}=r,{width:o,height:s}=e,{blur:c,paper:l}=(e=>c7??={blur:W(e,i7,[`u_source`,`u_res`,`u_axis`,`u_sigma`,`u_first`]),paper:W(e,a7,[`u_source`,`u_blurred`,`u_res`,`u_layers`,`u_smooth`,`u_shadow`,`u_useColor`,`u_low`,`u_high`])})(i),u=V(i);X(a,o,s);let f=L(i,`layeredPaper:source`,o,s);T(i,f,e);let p=L(i,`layeredPaper:across`,o,s),h=L(i,`layeredPaper:blurred`,o,s),g=(e,t,r,a)=>q(i,e,o,s,c,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,t.tex),i.uniform1i(c.uniforms.u_source,0),i.uniform2f(c.uniforms.u_res,o,s),i.uniform2f(c.uniforms.u_axis,r,a),i.uniform1f(c.uniforms.u_sigma,Math.max(.5,n.smooth*.8)),i.uniform1f(c.uniforms.u_first,+(t===f))},u);g(p,f,1,0),g(h,p,0,1),q(i,null,o,s,l,()=>{i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,f.tex),i.uniform1i(l.uniforms.u_source,0),i.activeTexture(i.TEXTURE1),i.bindTexture(i.TEXTURE_2D,h.tex),i.uniform1i(l.uniforms.u_blurred,1),i.uniform2f(l.uniforms.u_res,o,s),i.uniform1f(l.uniforms.u_layers,n.layers),i.uniform1f(l.uniforms.u_smooth,n.smooth),i.uniform1f(l.uniforms.u_shadow,n.shadow),i.uniform1f(l.uniforms.u_useColor,+!!n.useColor);let[e,t,r]=n.low,[a,c,u]=n.high;i.uniform3f(l.uniforms.u_low,e/255,t/255,r/255),i.uniform3f(l.uniforms.u_high,a/255,c/255,u/255)},u);let _=H(a,o,s);if(!_)return e;let v=Z(n.palette);return m(`Layered Paper`,`WebGL2`,v?``:`palettePass`),v?_:d(_,o,s,n.palette)??_},optionTypes:o7,options:s7,defaults:s7,description:`Cut the picture from stacked sheets of paper that cast shadows`,requiresGL:!0});const u7=ot({name:`Guilloché`,description:`Engrave the picture with the woven curves of a banknote`,shader:`
float line(float at, float dark) {
  float d = abs(fract(at / u_spacing) - 0.5) * u_spacing;
  return inside(d - 0.15 - dark * u_spacing * 0.42);
}
vec3 shade(vec2 p) {
  float dark = 1.0 - lum(area(p, u_spacing));
  vec2 q = p - u_res * 0.5;
  float a = atan(q.y, q.x), r = length(q);
  float swing = u_amplitude * smoothstep(0.0, u_amplitude * 4.0 + 1.0, r);
  float rosette = line(r + swing * sin(a * u_waves), dark * dark);
  float other = line(r + swing * sin(a * u_waves + PI) + u_spacing * 0.5, dark * dark * 0.7);
  float wave = line(p.y + u_amplitude * sin(p.x / u_res.x * u_waves * PI), max(dark - 0.45, 0.0));
  vec3 c = u_paper * (0.97 + 0.05 * noise(p * 0.7));
  c = mix(c, c * u_second, other * 0.75);
  c = mix(c, u_ink, rosette * 0.9);
  return mix(c, u_ink, wave);
}`,optionTypes:{spacing:{type:K,range:[3,16],step:.5,default:5,desc:`Space between lines in pixels`},waves:{type:K,range:[2,40],step:1,default:14,desc:`Number of petals in the rosettes`},amplitude:{type:K,range:[0,40],step:1,default:14,desc:`How far the lines swing`},ink:{type:S,default:[28,74,62],desc:`Color of the lines`},second:{type:S,default:[150,60,50],label:`Second ink`,desc:`Color of the crossing lines`},paper:{type:S,default:[240,236,218],desc:`Color of the paper`}}}),{optionTypes:d7,defaults:f7}=u7;var p7=U(u7);const m7=ot({name:`Iron Filings`,description:`Draw with iron filings that line up around the shapes like a magnetic field`,shader:`
vec3 shade(vec2 p) {
  vec2 base = floor(p / u_size);
  float cover = 0.0, shadow = 0.0;
  // The farthest a filing or its shadow reaches from its middle.
  float reach = u_size * (u_length * 0.55 + 0.21) + 3.0;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 cell = base + vec2(x, y);
    vec2 m = (cell + 0.15 + 0.7 * hash2(cell)) * u_size;
    if (length(p - m) > reach) continue;
    float s = u_smooth;
    vec2 slope = vec2(lum(area(m + vec2(s, 0), s * 2.0)) - lum(area(m - vec2(s, 0), s * 2.0)),
                      lum(area(m + vec2(0, s), s * 2.0)) - lum(area(m - vec2(0, s), s * 2.0)));
    float calm = smoothstep(0.004, 0.05, length(slope));
    float angle = atan(slope.y, slope.x) + (u_across > 0.5 ? 0.0 : PI * 0.5);
    angle = mix(hash(cell + 5.0) * PI, angle, calm) + (hash(cell + 9.0) - 0.5) * 0.5;
    float dark = 1.0 - lum(area(m, u_size));
    vec2 along = vec2(cos(angle), sin(angle)) * u_size * u_length * 0.5 * (0.35 + 0.75 * dark);
    float thick = u_size * (0.02 + 0.17 * dark * dark);
    vec2 q = p - m;
    float t = clamp(dot(q, along) / max(dot(along, along), 0.001), -1.0, 1.0);
    cover = max(cover, inside(length(q - along * t) - thick * (1.1 - 0.7 * abs(t))) * smoothstep(0.02, 0.2, dark));
    vec2 below = q - vec2(1.0, 1.4);
    float u = clamp(dot(below, along) / max(dot(along, along), 0.001), -1.0, 1.0);
    shadow = max(shadow, inside(length(below - along * u) - thick) * dark);
  }
  vec3 c = u_paper * (0.97 + 0.04 * noise(p * 0.9)) * (1.0 - 0.3 * shadow);
  return mix(c, u_ink * (0.8 + 0.5 * noise(p * 1.3)), cover);
}`,optionTypes:{size:{type:K,range:[4,24],step:1,default:7,desc:`Space between filings in pixels`},length:{type:K,range:[.5,3],step:.1,default:1.6,label:`Length`,desc:`Length of a filing`},smooth:{type:K,range:[1,20],step:1,default:6,label:`Smoothness`,desc:`How calm the field is`},across:{type:P,default:!1,desc:`Point the filings across the edges instead of along them`},ink:{type:S,default:[34,34,38],label:`Iron`,desc:`Color of the filings`},paper:{type:S,default:[238,236,230],desc:`Color of the paper`}}}),{optionTypes:h7,defaults:g7}=m7;var _7=U(m7);const e9=ot({name:`Kintsugi`,description:`Break the picture like pottery and mend it with gold`,shader:`
vec3 shade(vec2 p) {
  vec2 rough = vec2(fbm(p / u_size * 4.0 + u_seed), fbm(p / u_size * 4.0 + 40.0 + u_seed)) - 0.5;
  rough += (vec2(noise(p * 0.09), noise(p * 0.09 + 20.0)) - 0.5) * 0.35;
  vec2 q = p / u_size + rough * u_jag * 0.55;
  vec2 base = floor(q), near = vec2(0.0), piece = vec2(0.0);
  float best = 1e5;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 cell = base + vec2(x, y);
    vec2 to = cell + 0.1 + 0.8 * hash2(cell + u_seed * 3.1) - q;
    float d = dot(to, to);
    if (d < best) { best = d; near = to; piece = cell; }
  }
  float seam = 1e5;
  vec2 side = vec2(1.0, 0.0);
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 cell = piece + vec2(x, y);
    vec2 to = cell + 0.1 + 0.8 * hash2(cell + u_seed * 3.1) - q;
    vec2 between = to - near;
    if (dot(between, between) < 0.0001) continue;
    float d = dot(0.5 * (to + near), normalize(between));
    if (d < seam) { seam = d; side = normalize(between); }
  }
  seam *= u_size;
  vec2 move = (hash2(piece + 70.0) - 0.5) * 2.0 * u_shift;
  vec3 c = src(p + turn((hash(piece + 80.0) - 0.5) * u_shift * 0.006) * move);
  float glaze = dot(side, vec2(-0.6, -0.8));
  c *= 1.0 - 0.25 * (1.0 - smoothstep(u_width, u_width * 3.0 + 3.0, seam)) * (0.6 + 0.4 * glaze);
  float width = u_width * (0.7 + 0.7 * noise(p * 0.06 + 11.0));
  float bead = clamp(seam / max(width, 0.01), 0.0, 1.0);
  // The seam is raised, so its two sides catch the light differently.
  float light = 0.55 + 0.45 * sqrt(1.0 - bead * bead) + 0.35 * bead * -glaze;
  light *= 0.85 + 0.3 * noise(p * 0.35);
  vec3 gold = u_gold * light + pow(max(light - 0.55, 0.0), 2.0) * vec3(0.9, 0.8, 0.5);
  return mix(c, gold, inside(seam - width));
}`,optionTypes:{size:{type:K,range:[30,400],step:5,default:130,desc:`Size of the pieces in pixels`},width:{type:K,range:[.5,12],step:.5,default:3.5,desc:`Width of the gold seams in pixels`},jag:{type:K,range:[0,1],step:.05,default:.5,label:`Jaggedness`,desc:`How jagged the breaks are`},shift:{type:K,range:[0,20],step:.5,default:3,desc:`How badly the pieces fit`},seed:{type:K,range:[0,99],step:1,default:4,desc:`Another way to break`},gold:{type:S,default:[226,176,72],desc:`Color of the seams`}}}),{optionTypes:t9,defaults:n9}=e9;var r9=U(e9);const i9=ot({name:`LED Wall`,description:`A video wall filmed by a camera, with moiré, dark rolling bands and uneven panels`,shader:`
/** The light of the wall at a point, seen by one color of the sensor. */
float wall(vec2 p, vec3 pick) {
  vec2 mid = u_res * 0.5;
  vec2 q = turn(radians(u_angle)) * (p - mid) + mid;
  vec2 cell = floor(q / u_pitch), f = fract(q / u_pitch) - 0.5;
  vec3 c = pow(src(turn(-radians(u_angle)) * ((cell + 0.5) * u_pitch - mid) + mid), vec3(2.2));
  vec2 lamp = pick.r > 0.5 ? vec2(-0.2, 0.12) : pick.g > 0.5 ? vec2(0.2, 0.12) : vec2(0.0, -0.2);
  float d = length(f - lamp);
  float light = exp(-d * d * 26.0) * 3.2 + 0.12;
  // Modules are never quite equal, and join with a dark seam.
  vec2 module = floor(cell / 32.0), edge = abs(mod(cell, 32.0) - 15.5);
  light *= 1.0 + (hash(module + 5.0) - 0.5) * 0.28 * u_panels;
  light *= 1.0 - 0.5 * u_panels * step(15.0, max(edge.x, edge.y));
  return dot(c, pick) * light;
}
vec3 shade(vec2 p) {
  vec2 mid = u_res * 0.5, q = turn(radians(u_angle)) * (p - mid) + mid;
  seen = raw(turn(-radians(u_angle)) * ((floor(q / u_pitch) + 0.5) * u_pitch - mid) + mid).a;
  vec3 fine = vec3(0.0), soft = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    vec3 pick = vec3(i == 0, i == 1, i == 2);
    // The sensor has each color at another place, so the lamps beat with it.
    vec2 site = (vec2(i == 2, i == 0) - 0.5);
    float sharp = wall(p + site, pick), sum = 0.0;
    for (int k = 0; k < 5; k++)
      sum += wall(p + site + turn(float(k) * 1.2566) * vec2(u_pitch * 0.45, 0.0), pick);
    fine[i] = sharp;
    soft[i] = (sharp + sum) / 6.0;
  }
  vec3 c = mix(soft, fine, u_moire);
  // The lamps are refreshed line by line, faster than the shutter but not by much.
  float roll = fract(p.y / u_res.y * 2.3 - u_time * 0.35);
  c *= 1.0 - u_scan * 0.6 * smoothstep(0.0, 0.05, roll) * (1.0 - smoothstep(0.32, 0.37, roll));
  c = c / (1.0 + c * 0.35) * 1.75;
  return pow(max(c, 0.0), vec3(1.0 / 2.2));
}`,animated:!0,optionTypes:{pitch:{type:K,range:[2,24],step:.1,default:4.3,desc:`Distance between lamps in pixels. Small ones give more moiré`},angle:{type:K,range:[-20,20],step:.5,default:3,desc:`Tilt of the camera`},moire:{type:K,range:[0,1],step:.05,default:.6,desc:`How sharp the camera sees it`},scan:{type:K,range:[0,1],step:.05,default:.4,desc:`Dark bands of the refresh`},panels:{type:K,range:[0,1],step:.05,default:.5,desc:`How uneven the panels are`},speed:{type:K,range:[0,3],step:.1,default:1,desc:`Speed of the bands`,rate:!0}}}),{optionTypes:a9,defaults:o9}=i9;var s9=U(i9);const c9=ot({name:`Manga Page`,description:`Ink lines, solid blacks and sheets of screentone, cut into the panels of a page`,shader:`
float smooth_(vec2 p, float r) {
  float sum = lum(src(p)) * 2.0;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * PI / 4.0;
    sum += lum(src(p + r * vec2(cos(a), sin(a))));
  }
  return sum / 10.0;
}
/** A sheet of printed dots that covers this share of the paper. */
float tone(vec2 p, float cover) {
  if (cover <= 0.0) return 0.0;
  vec2 g = fract(turn(PI / 4.0) * p / u_dots) - 0.5;
  float r = cover < 0.5 ? sqrt(cover / PI) : sqrt((1.0 - cover) / PI);
  if (cover < 0.5) return clamp((r - length(g)) * u_dots + 0.5, 0.0, 1.0);
  vec2 h = fract(g + 1.0) - 0.5;
  return clamp((length(h) - r) * u_dots + 0.5, 0.0, 1.0);
}
/** Distance to the nearest gutter between panels, below zero in it. */
float panel(vec2 p) {
  float d = min(min(p.x, u_res.x - p.x), min(p.y, u_res.y - p.y)) - u_gutter;
  if (u_layout < 0.5) return 1e4;
  if (u_layout < 1.5) return d;
  vec2 n = p / u_res;
  float slope = 0.06, h = u_res.y, w = u_res.x, half_ = u_gutter * 0.5;
  float first = (n.y - (0.42 + slope * (n.x - 0.5))) * h;
  d = min(d, abs(first) - half_);
  if (u_layout < 2.5) {
    if (first > 0.0) d = min(d, abs((n.x - (0.56 - slope * 1.4 * (n.y - 0.7))) * w) - half_);
    return d;
  }
  if (first < 0.0) return min(d, abs((n.x - (0.38 + slope * 1.6 * (n.y - 0.2))) * w) - half_);
  float second = (n.y - (0.72 - slope * (n.x - 0.5))) * h;
  d = min(d, abs(second) - half_);
  if (second > 0.0) d = min(d, abs((n.x - (0.6 - slope * 1.6 * (n.y - 0.85))) * w) - half_);
  return d;
}
vec3 shade(vec2 p) {
  const vec3 PAPER = vec3(0.97, 0.965, 0.95), INK = vec3(0.05, 0.05, 0.06);
  float fine = smooth_(p, 0.8 * u_line), wide = smooth_(p, 2.6 * u_line);
  float ink = smoothstep(0.018, 0.05, (wide - fine) * (0.4 + u_detail * 1.6));
  float l = clamp((smooth_(p, 3.0) - 0.5) * 1.2 + 0.54, 0.0, 1.0);
  // Tone comes in sheets, so there are only a few kinds of gray.
  float dark = 1.0 - l;
  float cover = dark < 0.26 ? 0.0 : dark > u_black ? 1.0
              : (floor((dark - 0.26) / (u_black - 0.26) * u_sheets) + 0.6) / u_sheets * 0.52 + 0.05;
  ink = max(ink, cover >= 1.0 ? 1.0 : tone(p, cover));
  float d = panel(p);
  ink *= inside(-d);
  ink = max(ink, inside(abs(d - 1.2) - 1.3));
  return mix(PAPER, INK, ink);
}`,optionTypes:{layout:{type:B,default:`NONE`,options:[{name:`Whole picture`,value:`NONE`},{name:`One panel`,value:`ONE`},{name:`Three panels`,value:`THREE`},{name:`Five panels`,value:`FIVE`}],desc:`How the page is divided`},dots:{type:K,range:[2.5,16],step:.5,default:5,label:`Dot spacing`,desc:`Size of the tone`},sheets:{type:K,range:[1,6],step:1,default:3,label:`Tones`,desc:`Kinds of gray`},black:{type:K,range:[.4,1],step:.01,default:.76,desc:`What is this dark is solid ink`},line:{type:K,range:[.5,4],step:.1,default:1.3,label:`Pen`,desc:`Width of the lines`},detail:{type:K,range:[0,1],step:.05,default:.5,desc:`How many lines are drawn`},gutter:{type:K,range:[2,60],step:1,default:14,desc:`White between the panels in pixels`,visibleWhen:e=>e.layout!==`NONE`}}}),{optionTypes:l9,defaults:u9}=c9;var d9=U(c9);const f9=ot({name:`Heat Haze`,description:`Air that shimmers over hot ground, or over whatever glows in the picture`,shader:`
float heatAt(vec2 p) {
  float down = p.y / u_res.y;
  if (u_where < 0.5) {
    // Hot air rises, so it is also over what glows.
    float most = 0.0;
    for (int i = 0; i < 6; i++)
      most = max(most, lum(area(p + vec2(0.0, float(i) * u_res.y * 0.045), 14.0)) - float(i) * 0.07);
    return smoothstep(0.45, 0.85, most);
  }
  return u_where < 1.5 ? smoothstep(0.25, 0.95, down) : 1.0;
}
vec3 shade(vec2 p) {
  float heat = heatAt(p) * u_strength;
  vec2 q = p / u_size;
  float t = u_time * 1.4;
  vec2 rise = vec2(q.x, q.y * 0.55 + t);
  vec2 wobble = vec2(fbm(rise * 2.0 + vec2(0.0, t * 0.4)), fbm(rise * 2.0 + vec2(31.0, t * 0.7))) - 0.5;
  wobble += 0.5 * (vec2(noise(rise * 7.0), noise(rise * 7.0 + 50.0)) - 0.5);
  vec2 move = wobble * vec2(1.0, 0.6) * heat;
  vec3 c = vec3(0.0);
  float all_ = 0.0;
  for (int i = 0; i < 6; i++) {
    float a = float(i) * 2.4;
    vec4 one = raw(p + move + vec2(cos(a), sin(a)) * heat * 0.09 * sqrt(float(i) / 6.0));
    c += one.rgb * one.a;
    all_ += one.a;
  }
  c /= max(all_, 0.001);
  seen = all_ / 6.0;
  return c * (1.0 + 0.012 * heat * wobble.y);
}`,animated:!0,optionTypes:{where:{type:B,default:`GROUND`,options:[{name:`Bright things`,value:`BRIGHT`,desc:`Over lamps, fire and sunlit places`},{name:`The ground`,value:`GROUND`,desc:`Stronger towards the bottom`},{name:`Everywhere`,value:`ALL`}],desc:`What is hot`},strength:{type:K,range:[0,60],step:1,default:16,desc:`How far it bends, in pixels`},size:{type:K,range:[10,200],step:5,default:60,desc:`Size of the waves in pixels`},speed:{type:K,range:[0,3],step:.1,default:1,desc:`How fast the air rises`,rate:!0}}}),{optionTypes:p9,defaults:m9}=f9;var h9=U(f9);const g9=ot({name:`Macroblock Smear`,description:`A damaged video stream: blocks slide along old motion and drag the picture with them`,shader:`
/** Where the motion of a block says that its pixels came from, since the last whole picture. */
vec2 motion(vec2 block, float age, float gop) {
  vec2 flow = vec2(noise(block * 0.13 + gop * 5.0), noise(block * 0.13 + 40.0 + gop * 5.0)) - 0.5;
  vec2 own = hash2(block + gop * 3.0) - 0.5;
  // Codecs store whole quarters of a pixel, and most blocks move with their neighbors.
  return floor((flow * 7.0 + own * 0.8) * age * u_drag * 4.0 + 0.5) / 4.0;
}
vec3 yuv(vec3 c) {
  return vec3(dot(c, vec3(0.299, 0.587, 0.114)), dot(c, vec3(-0.169, -0.331, 0.5)), dot(c, vec3(0.5, -0.419, -0.081)));
}
vec3 rgb(vec3 y) { return vec3(y.x + 1.402 * y.z, y.x - 0.344 * y.y - 0.714 * y.z, y.x + 1.772 * y.y); }
vec3 shade(vec2 p) {
  float clock = floor(u_time * 25.0) + 14.0;
  float gop = floor(clock / 48.0), age = mod(clock, 48.0) / 14.0;
  vec2 block = floor(p / u_block);
  // Losses come in slices: runs of blocks along a row.
  vec2 slice = vec2(floor((block.x + floor(hash(vec2(block.y, gop)) * 9.0)) / 9.0), block.y);
  float lost = step(1.13 * (1.0 - u_damage), 0.55 * hash(slice + gop * 11.0) + 0.45 * noise(block * vec2(0.09, 0.2) + gop * 9.0) + 0.12);
  if (lost < 0.5) return src(p);
  vec2 q = p;
  // Each step carries on from where the last one left off, so shapes smear out.
  for (int i = 0; i < 4; i++) q += motion(floor(q / u_block), age * 0.5, gop) * u_block * 0.5;
  seen = raw(q).a;
  vec3 c = yuv(src(q));
  // The color is kept at half the size, and its last blocks are often gone.
  float half_ = u_block * 0.5;
  vec3 coarse = yuv(area((floor(q / half_) + 0.5) * half_, half_));
  c.yz = mix(c.yz, coarse.yz, 0.85) * (1.0 + 0.7 * u_color * hash(slice + 21.0));
  float off = hash(slice + 31.0 + gop);
  if (off > 0.86) c.yz = mix(c.yz, vec2(off - 0.93, hash(slice) - 0.5) * 0.8, u_color);
  // What is left of the detail is a few coarse waves in each block.
  vec2 f = (fract(p / u_block) - 0.5) * PI * 2.0;
  float kind = hash(block + gop);
  c.x += u_ringing * 0.09 * (kind > 0.6 ? cos(f.x * 2.0) : kind > 0.35 ? cos(f.y * 1.5) : 0.0) * step(0.5, hash(block + 3.0));
  if (u_blend > 0.5) c.x = mix(c.x, yuv(src(p)).x, 0.25);
  return rgb(c);
}`,animated:!0,optionTypes:{damage:{type:K,range:[0,1],step:.01,default:.5,desc:`How much of the stream is lost`},drag:{type:K,range:[0,3],step:.05,default:1,desc:`How far blocks slide`},block:{type:K,range:[4,64],step:4,default:16,desc:`Size of a block in pixels`},color:{type:K,range:[0,1],step:.05,default:.5,label:`Wrong colors`,desc:`Lost color`},ringing:{type:K,range:[0,1],step:.05,default:.5,desc:`Coarse waves in the blocks`},blend:{type:P,default:!1,label:`New picture bleeds in`,desc:`Mix with the right picture`},speed:{type:K,range:[0,3],step:.1,default:1,desc:`How fast the damage grows`,rate:!0}}}),{optionTypes:_9,defaults:eS}=g9;var tS=U(g9);const nS=ot({name:`Handheld LCD`,description:`A pocket game of the eighties: printed shapes of liquid crystal that are only on or off`,shader:`
/** Which printed shape a point belongs to, and how far it is from its border. */
vec3 shape(vec2 p) {
  vec2 q = p / u_size, base = floor(q), near = vec2(0.0), piece = vec2(0.0);
  float best = 1e5;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 cell = base + vec2(x, y), to = cell + 0.15 + 0.7 * hash2(cell) - q;
    if (dot(to, to) < best) { best = dot(to, to); near = to; piece = cell; }
  }
  float edge = 1e5;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 cell = piece + vec2(x, y), to = cell + 0.15 + 0.7 * hash2(cell) - q, between = to - near;
    if (dot(between, between) > 0.0001) edge = min(edge, dot(0.5 * (to + near), normalize(between)));
  }
  return vec3(piece, edge * u_size);
}
/** Dark where a shape is on. The picture is cut out of the shapes, so its outline stays sharp. */
float crystal(vec2 p, float ghost) {
  vec3 s = shape(p);
  float gap = inside(u_gap * 0.5 - s.z);
  float l = lum(area(p, 5.0));
  float on = 1.0 - smoothstep(u_threshold - 0.02, u_threshold + 0.02, l);
  float whole = lum(area((s.xy + 0.5) * u_size, u_size));
  on *= 1.0 - smoothstep(u_threshold + 0.1, u_threshold + 0.14, whole);
  return gap * max(on, ghost);
}
vec3 shade(vec2 p) {
  vec3 back = vec3(0.72, 0.755, 0.665) * (0.97 + 0.05 * noise(p * 0.8));
  back *= 1.0 - 0.12 * p.y / u_res.y;
  if (u_overlay > 0.0) {
    // Color comes from a printed sheet under the glass, in a few broad areas.
    vec3 c = area(p, u_size * 3.0);
    c = c / max(max(c.r, max(c.g, c.b)), 0.1);
    back *= mix(vec3(1.0), mix(vec3(lum(c)), c, 1.3), u_overlay * 0.75);
  }
  // The crystal floats above its background and throws a shadow on it.
  float shadow = crystal(p - vec2(1.0, 1.5) * u_depth, 0.0);
  back *= 1.0 - 0.28 * shadow * step(0.01, u_depth);
  return mix(back, vec3(0.1, 0.11, 0.13), crystal(p, u_ghost * 0.16));
}`,optionTypes:{size:{type:K,range:[8,80],step:1,default:30,desc:`Size of the printed shapes in pixels`},gap:{type:K,range:[0,6],step:.5,default:2,desc:`Space between them`},threshold:{type:K,range:[0,1],step:.01,default:.45,desc:`Darker places are on`},ghost:{type:K,range:[0,1],step:.05,default:.4,desc:`How well the shapes that are off can be seen`},depth:{type:K,range:[0,6],step:.5,default:2,desc:`Distance of the shadow`},overlay:{type:K,range:[0,1],step:.05,default:.5,desc:`Printed color behind the crystal`}}}),{optionTypes:rS,defaults:iS}=nS;var aS=U(nS);const oS=ot({name:`Linocut`,description:`Print the picture from carved lino blocks, one for each ink`,shader:`
float tone(vec2 p, float r) {
  float sum = lum(src(p)) * 2.0;
  for (int i = 0; i < 8; i++) { float a = float(i) * PI / 4.0; sum += lum(src(p + r * vec2(cos(a), sin(a)))); }
  return sum / 10.0;
}
vec3 shade(vec2 p) {
  vec3 paper = vec3(0.95, 0.925, 0.87) * (0.96 + 0.06 * fbm(p * 0.6));
  vec3 c = paper;
  // The gouge follows the form, and leaves marks that begin wide and end in a point.
  float e = 6.0;
  vec2 g = vec2(tone(p + vec2(e, 0.0), 4.0) - tone(p - vec2(e, 0.0), 4.0), tone(p + vec2(0.0, e), 4.0) - tone(p - vec2(0.0, e), 4.0));
  float flat_ = smoothstep(0.08, 0.01, length(g));
  vec2 along = normalize(mix(vec2(-g.y, g.x) / max(length(g), 1e-4), vec2(0.8, 0.6), flat_));
  float bend = atan(along.y, along.x);
  bend = floor(bend / (PI / 8.0) + 0.5) * PI / 8.0;
  vec2 q = turn(bend) * p / u_gouge;
  float lane = floor(q.y), run = q.x * 0.16 + hash(vec2(lane, 3.0)) * 9.0;
  float mark = (1.0 - abs(fract(q.y) - 0.5) * 2.0) * (0.35 + 0.65 * fract(run)) * step(0.12, hash(vec2(lane, floor(run))));
  for (int k = 0; k < 3; k++) {
    float at = k == 0 ? 0.74 : k == 1 ? 0.5 : 0.27;
    at += (u_dark - 0.5) * 0.4;
    vec3 ink = k == 0 ? u_first : k == 1 ? u_second : u_third;
    vec2 off = (hash2(vec2(float(k) + 2.0, 5.0)) - 0.5) * 2.0 * u_shift;
    float l = tone(p + off, 1.6) + (mark - 0.42) * u_carve * 0.24;
    float print = 1.0 - smoothstep(at - 0.012, at + 0.012, l);
    // Ridges the gouge left standing also catch ink.
    float ridge = step(0.965, noise(turn(bend) * p * vec2(0.05, 0.42) + float(k) * 40.0)) * smoothstep(0.3, 0.05, l - at) * step(at, l);
    print = max(print, ridge * u_carve);
    float dry = smoothstep(0.2, 0.42, fbm(p * 0.8 + float(k) * 13.0) + (1.0 - u_dry) * 0.4);
    c = mix(c, ink * mix(vec3(1.0), c, 0.16), print * mix(1.0, dry, 0.85));
  }
  return c;
}`,optionTypes:{first:{type:S,default:[232,186,92],label:`Light ink`,desc:`Ink of the first block`},second:{type:S,default:[196,78,52],label:`Middle ink`,desc:`Ink of the second block`},third:{type:S,default:[34,38,58],label:`Dark ink`,desc:`Ink of the last block`},dark:{type:K,range:[0,1],step:.01,default:.5,label:`Ink`,desc:`How much of the picture is inked`},gouge:{type:K,range:[2,16],step:.5,default:5,desc:`Width of the gouge in pixels`},carve:{type:K,range:[0,1],step:.05,default:.6,label:`Carving`,desc:`How much the carving shows`},dry:{type:K,range:[0,1],step:.05,default:.45,label:`Dry ink`,desc:`How thin the ink is rolled`},shift:{type:K,range:[0,8],step:.25,default:1,label:`Misregistration`,desc:`How far the blocks are apart, in pixels`}}}),{optionTypes:sS,defaults:cS}=oS;var lS=U(oS);const uS=ot({name:`Hologram`,description:`A flickering blue projection of light, with scan lines and dropouts`,shader:`
float edge(vec2 p) {
  float e = 1.5;
  float x = lum(src(p + vec2(e, 0.0))) - lum(src(p - vec2(e, 0.0)));
  float y = lum(src(p + vec2(0.0, e))) - lum(src(p - vec2(0.0, e)));
  return length(vec2(x, y));
}
vec3 shade(vec2 p) {
  float beat = floor(u_time * 14.0);
  // Now and then a band of rows slips sideways.
  float band = floor(p.y / (6.0 + 22.0 * hash(vec2(beat, 1.0))));
  float slip = step(1.0 - 0.16 * u_glitch, hash(vec2(band, beat))) * (hash(vec2(band, beat + 5.0)) - 0.5) * 60.0;
  slip *= step(hash(vec2(floor(beat / 5.0), 8.0)), 0.25 + 0.5 * u_glitch);
  vec2 q = p + vec2(slip + sin(p.y * 0.03 + u_time * 2.0) * 1.2 * u_glitch, 0.0);
  float split = 1.5 + abs(slip) * 0.1;
  float l = lum(src(q)), left = lum(src(q - vec2(split, 0.0))), right = lum(src(q + vec2(split, 0.0)));
  float rim = smoothstep(0.03, 0.3, edge(q));
  vec3 c = u_tint * (0.12 + 0.95 * pow(l, 1.2)) + vec3(right, 0.0, left) * 0.12;
  c += rim * mix(u_tint, vec3(1.0), 0.55) * 0.8 * u_glow;
  vec3 soft = area(q, 26.0);
  c += u_tint * lum(soft) * 0.25 * u_glow;
  float line = 0.5 + 0.5 * sin((p.y + u_time * 14.0) / u_lines * 2.0 * PI);
  c *= 0.62 + 0.5 * line;
  // A brighter bar travels up through the light.
  float bar = fract(p.y / u_res.y + u_time * 0.22);
  c *= 1.0 + 0.5 * exp(-121.0 * (bar - 0.5) * (bar - 0.5));
  c *= 1.0 - 0.18 * u_glitch * hash(vec2(beat, 3.0)) - 0.35 * u_glitch * step(0.94, hash(vec2(beat, 4.0)));
  c *= 0.9 + 0.2 * hash(floor(p / 2.0) + beat);
  return mix(c, c + src(p) * 0.5, u_solid);
}`,animated:!0,optionTypes:{tint:{type:S,default:[70,190,255],desc:`Color of the light`},lines:{type:K,range:[2,16],step:.5,default:4,label:`Scan lines`,desc:`Distance of the scan lines in pixels`},glow:{type:K,range:[0,2],step:.05,default:1,desc:`Light around edges`},glitch:{type:K,range:[0,1],step:.05,default:.4,desc:`Slips, flicker and dropouts`},solid:{type:K,range:[0,1],step:.05,default:0,label:`Real picture`,desc:`Show the picture behind the light`},speed:{type:K,range:[0,3],step:.1,default:1,desc:`Speed of the flicker`,rate:!0}}}),{optionTypes:dS,defaults:fS}=uS;var pS=U(uS);const mS=ot({name:`Mirror Ball`,description:`A ball of little mirrors that shows the picture in pieces and throws spots of light`,shader:`
vec3 shade(vec2 p) {
  float r = u_size * min(u_res.x, u_res.y) * 0.5;
  vec2 mid = u_res * vec2(u_x, u_y), d = (p - mid) / r;
  float far = length(d);
  float spin = u_time * 0.35;
  if (far < 1.0) {
    vec3 n = vec3(d, sqrt(1.0 - far * far));
    float row = asin(clamp(n.y, -1.0, 1.0)) / PI * u_tiles;
    float lat = (floor(row) + 0.5) / u_tiles * PI;
    float around = max(3.0, floor(2.0 * u_tiles * cos(lat)));
    float col = (atan(n.x, n.z) + spin) / (2.0 * PI) * around;
    float lon = (floor(col) + 0.5) / around * 2.0 * PI - spin;
    vec2 cell = vec2(mod(floor(col), around), floor(row));
    // A mirror is flat, so all of it looks nearly the same way. None sits quite straight.
    vec2 crooked = (hash2(cell + 3.0) - 0.5) * 0.14;
    vec3 flat_ = vec3(cos(lat) * sin(lon + crooked.x), sin(lat + crooked.y), cos(lat) * cos(lon + crooked.x));
    vec3 look = reflect(vec3(d * 0.12, -1.0), normalize(mix(flat_, n, 0.12)));
    vec2 at = u_res * (0.5 + 0.5 * look.xy * vec2(0.98, 0.98));
    if (look.z < 0.0) at = u_res * (0.5 + 0.5 * normalize(look.xy + 1e-4) * (2.0 - length(look.xy)) * 0.7);
    seen = 1.0;
    vec3 c = src(at) * (0.35 + 0.75 * max(flat_.z, 0.0));
    vec3 lamp = normalize(vec3(-0.45, -0.65, 0.62));
    float hit = max(dot(flat_, lamp), 0.0);
    c += pow(hit, 26.0) * 1.1 + pow(hit, 5.0) * 0.12;
    c += step(0.975, hash(cell + floor(u_time * 5.0))) * 0.5 * max(flat_.z, 0.0);
    vec2 f = vec2(fract(col), fract(row)), size = vec2(2.0 * PI * r * cos(lat) / around * max(cos(lon), 0.1), PI * r / u_tiles * max(cos(lat), 0.1));
    vec2 gap = min(f, 1.0 - f) * size;
    c *= mix(0.2, 1.0, smoothstep(0.2, 1.2, min(gap.x, gap.y)));
    return mix(c, vec3(0.02), smoothstep(1.0 - 1.5 / r, 1.0, far));
  }
  vec3 c = src(p) * (1.0 - u_dim * 0.75);
  // Each mirror throws its own spot on the wall, and they all wander together.
  float light = 0.0;
  vec3 tint = vec3(0.0);
  vec2 w = d * 1.7;
  float a = atan(w.y, w.x) + spin * 0.7, ring = length(w) * 2.1;
  for (int k = -1; k <= 1; k++) {
    float line = floor(ring) + float(k), many = floor(6.0 + line * 6.0);
    float step_ = (a / (2.0 * PI)) * many + hash(vec2(line, 4.0));
    vec2 cell = vec2(mod(floor(step_), many), line);
    vec2 off = vec2((fract(step_) - 0.5) / many * 2.0 * PI * ring, ring - line - 0.5) - (hash2(cell) - 0.5) * 0.4;
    float s = smoothstep(0.24, 0.12, max(abs(off.x) * 0.9, abs(off.y))) * step(hash(cell + 8.0), 0.75);
    light += s;
    tint += s * (0.5 + 0.5 * cos(hash(cell + 2.0) * 6.28 + vec3(0.0, 2.1, 4.2)));
  }
  return c + u_spots * mix(vec3(light), tint, 0.55) * (0.15 + 0.85 * src(p)) * 1.1;
}`,animated:!0,optionTypes:{size:{type:K,range:[.1,1.6],step:.05,default:.8,desc:`Size of the ball`},tiles:{type:K,range:[6,60],step:1,default:22,label:`Mirrors`,desc:`Rows of mirrors`},x:{type:K,range:[0,1],step:.01,default:.5,label:`Across`,desc:`Place of the ball`},y:{type:K,range:[0,1],step:.01,default:.5,label:`Down`,desc:`Place of the ball`},spots:{type:K,range:[0,1],step:.05,default:.6,label:`Light spots`,desc:`Light on the wall`},dim:{type:K,range:[0,1],step:.05,default:.6,label:`Dark room`,desc:`How dark the room is`},speed:{type:K,range:[0,3],step:.1,default:1,desc:`How fast it turns`,rate:!0}}}),{optionTypes:hS,defaults:gS}=mS;var _S=U(mS);const eC=`${lt}
float lit(vec2 p) {
  float l = lum(calm(p, 7.0));
  return u_where < 0.5 ? l - (1.0 - u_amount) : u_amount - l;
}
/** The ornament on the gold. Alpha tells where it covers it. */
vec4 ornament(vec2 p, float l) {
  float s = u_size;
  vec4 c = vec4(0.0);
  float field = fbm(p / (230.0 * s) + 11.0) + (0.5 - l) * 0.35;
  if (field > 0.5) {
    // Upright blocks of black, white and silver in uneven rows.
    float column = floor(p.x / (17.0 * s)), up = hash(vec2(column, 2.0)) * 40.0 * s;
    float tall = (20.0 + 26.0 * hash(vec2(column, 5.0))) * s;
    vec2 id = vec2(column, floor((p.y + up) / tall));
    vec2 q = vec2(fract(p.x / (17.0 * s)) * 17.0 * s, fract((p.y + up) / tall) * tall);
    float pick = hash(id + 7.0);
    vec2 low = vec2(1.5 + 3.0 * hash(id + 1.0), 1.5 + 5.0 * hash(id + 2.0)) * s, top = vec2(17.0 * s, tall) - low.yx * vec2(0.5, 1.0);
    vec2 off = max(low - q, q - top);
    vec3 tint = pick < 0.24 ? vec3(0.09, 0.08, 0.08) : pick < 0.34 ? vec3(0.9, 0.88, 0.8) : vec3(0.6, 0.59, 0.55);
    c = vec4(tint, step(pick, 0.42) * inside(max(off.x, off.y)));
    // Some are only an outline.
    if (hash(id + 9.0) < 0.3) c.a *= inside(-max(off.x, off.y) - 2.2 * s);
  } else {
    float w = 44.0 * s;
    vec2 id = floor(p / w), q = p - (id + 0.5 + (hash2(id + 4.0) - 0.5) * 0.3) * w;
    float r = length(q), big = w * (0.24 + 0.16 * hash(id + 6.0)), pick = hash(id + 8.0);
    float a = atan(q.y, q.x) / (2.0 * PI);
    if (pick < 0.6) {
      float wind = abs(fract(r / (5.2 * s) + a * (pick < 0.3 ? 1.0 : -1.0)) - 0.5) * 5.2 * s;
      c = vec4(0.45, 0.27, 0.06, inside(wind - 0.75 * s) * inside(r - big * 1.25) * 0.75);
    } else {
      vec3 heart = pick < 0.7 ? vec3(0.78, 0.2, 0.12) : pick < 0.8 ? vec3(0.17, 0.25, 0.62) : pick < 0.9 ? vec3(0.5, 0.33, 0.6) : vec3(0.93, 0.9, 0.82);
      float small = big * 0.62;
      c = vec4(0.4, 0.24, 0.06, inside(abs(r - small * 1.35) - 0.7 * s) * 0.8);
      c = mix(c, vec4(heart, 1.0), inside(r - small));
      c = mix(c, vec4(0.95, 0.86, 0.55, 1.0), inside(r - small * 0.45));
      c = mix(c, vec4(heart * 0.5, 1.0), inside(r - small * 0.2));
    }
  }
  return c;
}
vec3 shade(vec2 p) {
  vec2 torn = (vec2(fbm(p * 0.05), fbm(p * 0.05 + 40.0)) - 0.5) * 8.0;
  float at = lit(p + torn), gilt = smoothstep(-0.012, 0.012, at) * step(0.001, u_amount);
  vec3 c = calm(p, 6.0);
  float l = lum(c);
  // The rest is painted thinly, in soft colors.
  c = clamp(mix(vec3(l), c, 1.05), 0.0, 1.0) * (0.92 + 0.14 * noise(p * vec2(0.3, 0.12)));
  float leaf = 74.0 * u_size;
  vec2 cell = p / leaf; cell.x += 0.5 * mod(floor(cell.y), 2.0);
  vec2 id = floor(cell), f = fract(cell);
  float seam = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)) * leaf;
  float cloudy = fbm(p * 0.02 + 3.0) * 0.6 + fbm(p * 0.09 + id * 7.0) * 0.4;
  float shine = 0.3 + 0.5 * (cloudy - 0.35) + 0.1 * (hash(id + 2.0) - 0.5) + 0.34 * l;
  vec3 gold = mix(vec3(0.31, 0.21, 0.07), vec3(0.83, 0.64, 0.22), smoothstep(0.1, 0.6, shine));
  gold = mix(gold, vec3(0.98, 0.88, 0.5), smoothstep(0.55, 0.95, shine));
  gold *= 1.0 - 0.13 * smoothstep(1.4, 0.2, seam);
  // Gold dust.
  vec2 grit = floor(p / 2.5);
  gold += (step(0.985, hash(grit)) * 0.28 - step(hash(grit + 5.0), 0.02) * 0.12) * vec3(1.0, 0.9, 0.55);
  vec4 set_ = ornament(p, l);
  gold = mix(gold, set_.rgb * (0.85 + 0.3 * cloudy) , set_.a * u_pattern * smoothstep(0.012, 0.03, at));
  float crack = abs(fbm(p * 0.045 + 21.0) - 0.5) * 60.0 + noise(p * 0.3) * 1.5;
  float worn = max(smoothstep(1.2, 0.4, crack) * 0.7, smoothstep(0.68, 0.75, fbm(p * 0.09 + 60.0) + 0.1 * noise(p * 0.7)));
  gold = mix(gold, vec3(0.42, 0.15, 0.09) * (0.8 + 0.4 * noise(p * 0.5)), worn * u_wear);
  float rim = smoothstep(0.03, 0.0, abs(at));
  return mix(c, gold, gilt) * (1.0 - 0.3 * rim * step(0.001, u_amount));
}`,tC=ot({name:`Gold Leaf`,description:`Gild the light or the dark parts and set them with spirals, blocks and colored rings, as Klimt did`,shader:eC,optionTypes:{where:{type:B,options:[{name:`Light parts`,value:`LIGHT`,desc:`Gild what is bright`},{name:`Dark parts`,value:`DARK`,desc:`Gild what is dark`}],default:`LIGHT`,label:`Gild`,desc:`What is covered with gold`},amount:{type:K,range:[0,1],step:.05,default:.5,desc:`How much of the picture is gilded`},pattern:{type:K,range:[0,1],step:.05,default:.85,label:`Ornament`,desc:`How strongly spirals, blocks and rings are set into the gold`},size:{type:K,range:[.4,3],step:.1,default:1,desc:`Size of the leaves and the ornament`},wear:{type:K,range:[0,1],step:.05,default:.25,desc:`How much red clay shows where the gold cracked`}}}),{optionTypes:nC,defaults:rC}=tC;var iC=U(tC);const aC=`${st}
vec3 shade(vec2 p) {
  float s = u_size, knife = u_tool;
  float hairs = mix(6.0, 1.6, knife), ragged = mix(0.35, 0.22, knife), swing = mix(0.7, 1.5, knife);
  vec4 c = vec4(dab(p, s), 0.2);
  c = strokesOver(p, c, Brush(s * mix(1.3, 1.7, knife), mix(2.8, 1.7, knife), 4.0, hairs, ragged, swing, 0.2, 0.0));
  c = strokesOver(p, c, Brush(s * mix(0.7, 0.95, knife), mix(3.0, 2.0, knife), 5.0, hairs, ragged, swing * 0.6, 0.16, 0.06));
  c = strokesOver(p, c, Brush(s * mix(0.4, 0.5, knife), mix(3.2, 2.2, knife), 8.0, hairs * 0.7, ragged, swing * 0.4, 0.12, 0.13));
  // Paint is thickest where it is light, as the old masters did it.
  high = c.a * (0.65 + 0.45 * lum(c.rgb));
  float g = lum(c.rgb);
  return mix(vec3(g), c.rgb, 1.12);
}`,oC=`${e}
vec3 finish(vec2 p) { return litPaint(p, u_depth * 1.6, u_shine); }`,sC=ot({name:`Impasto`,description:`Thick paint laid on with a brush or a knife, whose ridges catch the light`,shader:aC,finish:oC,flow:!0,optionTypes:{tool:{type:B,options:[{name:`Brush`,value:`BRUSH`,desc:`Grooves of the bristles`},{name:`Palette knife`,value:`KNIFE`,desc:`Short, smooth slabs with sharp edges`}],default:`BRUSH`,desc:`What the paint is laid on with`},size:{type:K,range:[6,60],step:1,default:16,label:`Stroke width`,desc:`Width of a stroke in pixels`},depth:{type:K,range:[0,1],step:.05,default:.45,label:`Thickness`,desc:`How thick the paint is`},shine:{type:K,range:[0,1],step:.05,default:.4,label:`Gloss`,desc:`How wet the paint looks`}}}),{optionTypes:cC,defaults:lC}=sC;var uC=U(sC);export{fh as $,h3 as A,av as B,ox as C,ss as Ct,t8 as D,an as Dt,c8 as E,ce as Et,e4 as F,u1 as G,c0 as H,l2 as I,i_ as J,o1 as K,o2 as L,d4 as M,u4 as N,g6 as O,o4 as P,_h as Q,_y as R,dx as S,fs as St,g8 as T,es as Tt,r0 as U,h0 as V,h1 as W,dg as X,gg as Y,og as Z,p5 as _,ll as _t,lS as a,_p as at,t5 as b,oc as bt,h9 as c,rp as ct,r9 as d,op as dt,ah as et,_7 as f,_f as ft,g5 as g,cu as gt,n7 as h,of as ht,pS as i,rm as it,_4 as j,r6 as k,d9 as l,ip as lt,l7 as m,mf as mt,iC as n,pm as nt,aS as o,fp as ot,p7 as p,gf as pt,t1 as q,_S as r,cm as rt,tS as s,np as st,uC as t,eh as tt,s9 as u,ap as ut,u5 as v,el as vt,nx as w,rs as wt,gx as x,tc as xt,s5 as y,fc as yt,ny as z};