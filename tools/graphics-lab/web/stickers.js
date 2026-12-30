// Stickers drawn from words and colours. A sticker stays editable: change its words, shape, letters and colours any time.
const P=(n,f)=>Array.from({length:n},(_,i)=>f(i/n*Math.PI*2,i)).map(p=>p.map(v=>v.toFixed(1)).join(' ')).join(' L');
const burst=(n,a,b)=>'M'+P(n*2,(t,i)=>[500+Math.sin(t)*(i%2?b:a),500-Math.cos(t)*(i%2?b:a)])+'Z',wavy=(n,r,d)=>'M'+P(180,t=>[500+Math.sin(t)*(r+Math.cos(t*n)*d),500-Math.cos(t)*(r+Math.cos(t*n)*d)])+'Z';
const rect=(x,y,w,h,r)=>`M${x+r} ${y}H${x+w-r}A${r} ${r} 0 0 1 ${x+w} ${y+r}V${y+h-r}A${r} ${r} 0 0 1 ${x+w-r} ${y+h}H${x+r}A${r} ${r} 0 0 1 ${x} ${y+h-r}V${y+r}A${r} ${r} 0 0 1 ${x+r} ${y}Z`,circ=(x,y,r)=>`M${x-r} ${y}A${r} ${r} 0 1 1 ${x+r} ${y}A${r} ${r} 0 1 1 ${x-r} ${y}Z`;
// Each shape: its outline, where the big words go, where the small words go, and anything drawn on top. c = ground, ink, second colour.
const p=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`,ln=(d,s,w,x='')=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
export const SHAPES={
  Starburst:{d:burst(18,440,360),t:[230,370,540,260],s:[330,640,340,70]},
  'Sharp burst':{d:burst(12,450,300),t:[270,390,460,220],s:[350,620,300,62]},
  Circle:{d:circ(500,500,420),t:[190,350,620,280],s:[290,650,420,74],on:c=>ln(circ(500,500,372),c[2],12)},
  Pill:{d:rect(60,350,880,300,150),t:[160,400,680,150],s:[290,560,420,52],h:[330,340]},
  Square:{d:rect(110,110,780,780,90),t:[180,260,640,360],s:[230,690,540,80]},
  'Wavy round':{d:wavy(14,405,26),t:[200,360,600,270],s:[300,650,400,70]},
  Flower:{d:wavy(7,370,72),t:[230,370,540,250],s:[330,640,340,66]},
  Heart:{d:'M500 900C140 640 60 440 90 300C120 150 330 90 500 270C670 90 880 150 910 300C940 440 860 640 500 900Z',t:[190,320,620,220],s:[310,560,380,70]},
  Cloud:{d:'M250 740A150 150 0 0 1 200 450A170 170 0 0 1 400 300A210 210 0 0 1 760 370A190 190 0 0 1 790 740Z',t:[230,430,560,190],s:[300,640,420,58],h:[240,540]},
  'Speech bubble':{d:'M190 170H810A110 110 0 0 1 920 280V600A110 110 0 0 1 810 710H470L300 880L320 710H190A110 110 0 0 1 80 600V280A110 110 0 0 1 190 170Z',t:[150,240,700,270],s:[250,545,500,84]},
  Shout:{d:'M500 90L590 210L740 130L750 270L930 270L840 400L960 500L830 580L890 730L720 720L680 880L540 770L400 910L350 760L170 800L230 640L50 560L190 460L80 320L250 310L250 150L400 220Z',t:[230,340,540,250],s:[330,610,340,66]},
  Tag:{d:'M300 170H870A60 60 0 0 1 930 230V770A60 60 0 0 1 870 830H300L70 500Z M260 500A44 44 0 1 0 172 500A44 44 0 1 0 260 500Z',t:[330,320,540,250],s:[380,640,440,80],rule:1},
  Ticket:{d:'M90 270H910V420A80 80 0 0 0 910 580V730H90V580A80 80 0 0 0 90 420Z',t:[230,350,540,210],s:[290,610,420,66],h:[260,480],on:c=>ln('M200 310V690M800 310V690',c[1],8,'stroke-dasharray="4 26"')},
  Shield:{d:'M500 70L870 170V480C870 700 720 850 500 940C280 850 130 700 130 480V170Z',t:[210,300,580,250],s:[290,600,420,74],on:c=>ln('M500 124L818 208V480C818 670 692 800 500 884C308 800 182 670 182 480V208Z',c[2],14)},
  Hexagon:{d:'M500 60L890 280V720L500 940L110 720V280Z',t:[190,370,620,240],s:[300,640,400,70],on:c=>ln('M500 124L834 312V688L500 876L166 688V312Z',c[2],12)},
  Diamond:{d:'M500 50L950 500L500 950L50 500Z',t:[215,365,570,270],s:[340,655,320,64]},
  Ribbon:{d:'M150 330H850V640H150Z M150 400H40L100 540L40 680H230V640H150Z M850 400H960L900 540L960 680H770V640H850Z',t:[190,370,620,165],s:[310,550,380,56],h:[300,410]},
  'Name tag':{d:rect(70,190,860,620,60),t:[130,430,740,270],s:[160,250,680,110],on:c=>p(`M130 190H870A60 60 0 0 1 930 250V390H70V250A60 60 0 0 1 130 190Z`,c[2])+p(rect(110,410,780,310,20),'#ffffff'),ink2:1,h:[170,660],top:'#ffffff'},
  'Fruit label':{d:'M500 210C820 210 930 370 930 500S820 790 500 790S70 630 70 500S180 210 500 210Z',t:[190,380,620,190],s:[300,610,400,68],h:[190,620],on:c=>ln('M500 250C780 250 886 390 886 500S780 750 500 750S114 610 114 500S220 250 500 250Z',c[2],12)},
  'Paper tape':{d:'M50 380L70 360L50 340L70 320H930L950 340L930 360L950 380L930 400V600L950 620L930 640L950 660L930 680H70L50 660L70 640L50 620L70 600V400Z',t:[130,385,740,160],s:[270,575,460,56],h:[300,400]},
  Flame:{d:'M500 60C560 220 760 330 800 560C840 780 690 940 500 940C310 940 170 790 200 590C215 490 280 430 320 340C370 420 380 460 420 480C440 330 420 200 500 60Z',t:[270,540,460,200],s:[350,770,300,66]},
  'Pizza slice':{d:'M120 230Q500 60 880 230L520 930Q500 960 480 930Z',t:[270,300,460,190],s:[370,520,260,60],on:c=>ln('M150 262Q500 110 850 262',c[2],56)+[[390,590],[590,560],[500,740]].map(([x,y])=>p(circ(x,y,38),c[2])).join('')},
  Eye:{d:'M40 500Q500 60 960 500Q500 940 40 500Z',t:[300,410,400,180],s:[380,610,240,50],h:[260,480],on:c=>p(circ(500,500,238),c[2])},
  Arrow:{d:'M60 380H620V210L950 500L620 790V620H60Z',t:[90,400,650,200],s:[0,0,0,0],h:[200,600]},
  Smiley:{d:circ(500,500,430),t:[260,130,480,150],s:[330,840,340,50],on:c=>p('M360 330A42 70 0 1 1 360 470A42 70 0 1 1 360 330ZM640 330A42 70 0 1 1 640 470A42 70 0 1 1 640 330Z',c[1])+ln('M270 580Q500 850 730 580',c[1],44)},
  Pennant:{d:'M60 200L960 500L60 800Z',t:[150,400,560,200],s:[0,0,0,0],h:[190,620],team:1,on:c=>p('M60 200L150 230V770L60 800Z',c[2])},
  Jersey:{d:'M330 110Q500 210 670 110L900 210L960 430L800 480V910H200V480L40 430L100 210Z',t:[250,400,500,360],s:[270,280,460,84],team:1,num:1,on:c=>ln('M330 110Q500 210 670 110',c[2],26)+ln('M52 400L200 446M948 400L800 446M200 870H800',c[2],24)},
  Cap:{d:'M150 610C140 330 300 190 500 190S860 330 850 610L960 690Q980 740 900 740Q500 640 100 740Q20 740 40 690Z',t:[310,330,380,200],s:[0,0,0,0],h:[170,590],team:1,one:1,on:c=>ln('M150 610Q500 520 850 610',c[2],14)+p(circ(500,190,26),c[2])+ln('M500 200Q300 330 290 570M500 200Q700 330 710 570',c[2],7,'opacity=".6"')},
  'Foam finger':{d:'M430 480V130A70 70 0 0 1 570 130V430L760 470A70 70 0 0 1 810 540V720A90 90 0 0 1 720 810H690V950H330V810C250 780 220 720 210 640L180 520A56 56 0 0 1 280 480L330 560V520Z',t:[330,500,450,270],s:[350,850,320,64],team:1},
  Scoreboard:{d:rect(60,230,880,540,40),t:[110,290,780,180],s:[0,0,0,0],h:[220,560],team:1,on:c=>p(rect(110,500,360,220,18),'#0b0d12')+p(rect(530,500,360,220,18),'#0b0d12'),score:1},
  'Team badge':{d:circ(500,500,430),t:[180,390,640,220],s:[300,250,400,80],team:1,on:c=>ln(circ(500,500,384),c[2],22)+p('M500 650L526 716L596 720L541 764L560 832L500 793L440 832L459 764L404 720L474 716Z',c[2])},
  Ball:{d:circ(500,500,430),t:[210,410,580,180],s:[330,640,340,60],on:c=>ln('M205 185Q430 500 205 815M795 185Q570 500 795 815M500 70V390M500 610V930',c[1],12,'opacity=".55"')}};
export const SKIN=[['Cobalt','#2962ff','#ffffff','#0d0d0d'],['Red and cream','#c8372d','#fff6ee','#151c33'],['Pink','#ff2e63','#ffffff','#4a0f24'],['Forest','#0b3d2e','#f1ebdc','#8fd8b3'],['Black','#0d0d0d','#ffffff','#ff2e63'],['Paper','#ffffff','#0d0d0d','#2962ff'],['Lilac','#c9b3f5','#24123f','#ffffff'],['Lagoon','#00c2d6','#04222b','#ffffff'],['Navy','#151c33','#f1ebdc','#c8372d'],['Mint','#8fd8b3','#0b3d2e','#ffffff'],['Orange','#ff6a2b','#1b0f08','#fff6ee'],['Blush','#ffd3df','#d81e5b','#ffffff']];
export const PHRASES={
'Popular':'WOW|OMG|LOL|NOPE|YES|OK COOL|NEW|HOT|100%|NO WAY|SAME|MOOD|BIG IF TRUE|LETS GO|WE ARE SO BACK|ITS OVER|VIBES|ICONIC|LEGEND|BOOM|BRB|IYKYK|ON REPEAT|MAIN CHARACTER|PLOT TWIST|NO NOTES|SLAY|GOAT|LFG|GM|GN|WAGMI',
'Love':'LOVE|XOXO|BE MINE|HUG ME|MY PERSON|KISS|FOREVER|I LIKE YOU|SOFT HEART|CUTIE|CALL ME|YES YOU|HOME IS YOU|HEART EYES',
'Shop':'SALE|SOLD|SOLD OUT|LIMITED|LAST ONE|FREE SHIPPING|HANDMADE|FRESH|BEST SELLER|50% OFF|PRE ORDER|OPEN|CLOSED|THANK YOU|SMALL SHOP|SIGNED|NUMBERED|ONE OF ONE|BUY ART|TAKE ME HOME',
'Party':'HAPPY BIRTHDAY|CHEERS|PARTY|DANCE|AFTER HOURS|DOORS 8 PM|ONE NIGHT ONLY|VIP|ALL ACCESS|CONGRATS|YOU DID IT|SURPRISE|BRING A FRIEND|LAST CALL|ENCORE',
'Food':'PIZZA|EXTRA CHEESE|FRESH HOT|BAGEL|COFFEE FIRST|HOT SAUCE|SPICY|YUM|SNACK TIME|ORGANIC|LOCAL|NO CRUMBS|DELI|ICE COLD|TACOS|RAMEN',
'New York':'N3W YORK|BROOKLYN|QUEENS|THE BRONX|HARLEM|UPTOWN|DOWNTOWN|WALK FAST|STAND CLEAR|TAXI|NEXT STOP|EXPRESS|LOCAL TRAIN|WALK UP|NO PARKING|SLICE CITY',
'Art':'MAKE ART|ART IS WORK|HELLO MY NAME IS|DO NOT TOUCH|PLEASE TOUCH|WET PAINT|STUDIO|WORK IN PROGRESS|ORIGINAL|SKETCH|ON VIEW|OPENING NIGHT|SUPPORT ARTISTS|FLOWERS FOR YOU|LOOK UP',
'Warning':'FRAGILE|HANDLE WITH CARE|THIS WAY UP|CAUTION|WARNING|KEEP OUT|HIGH VOLTAGE|DO NOT BEND|EXPLICIT ART|BEWARE OF DOG|SLOW DOWN|NO SIGNAL|LOADING|ERROR 404|OUT OF ORDER',
'Kind words':'YOU GOT THIS|KEEP GOING|BREATHE|REST IS WORK|BE KIND|GOOD JOB|PROUD OF YOU|ONE DAY AT A TIME|STILL HERE|BLOOM|STAY SOFT|SMALL STEPS|THANK YOU NURSES|SURVIVOR|NOT TODAY',
'Seasons':'HAPPY HANUKKAH|MERRY CHRISTMAS|HAPPY NEW YEAR|2027|SHANA TOVA|EID MUBARAK|HAPPY DIWALI|BOO|TRICK OR TREAT|HAPPY EASTER|CHAG SAMEACH|SPRING|SUMMER|SNOW DAY|FALL|RAMADAN KAREEM',
'Sport':'GAME DAY|MVP|CHAMPIONS|DEFENSE|OVERTIME|LETS GO TEAM|NUMBER ONE|FINALS|ROOKIE|HOME TEAM|AWAY DAY|GOAL|HOME RUN|SLAM DUNK|TOUCHDOWN|HAT TRICK'};
const USE=['Starburst','Circle','Pill','Square','Wavy round','Flower','Heart','Cloud','Speech bubble','Shout','Tag','Ticket','Shield','Hexagon','Ribbon','Name tag','Fruit label','Paper tape','Flame','Eye','Sharp burst','Smiley','Pizza slice','Diamond'],FACE=['Anton','N3W Redacted','Bluu Next Bold','Mattone Black','Sprat Condensed Black','Ribes Black','Permanent Marker','Halibut Condensed','Rubik Bubbles'];
const shapeFor=(w,g,n)=>{const long=w.length>11,A=long?['Pill','Paper tape','Ribbon','Ticket','Speech bubble','Fruit label','Circle','Wavy round']:USE;if(g==='Love'&&n%2===0)return'Heart';if(/HELLO MY NAME/.test(w))return'Name tag';if(/SALE|OFF|SOLD|LIMITED/.test(w)&&n%2===0)return['Starburst','Tag','Sharp burst'][n%3];return A[n%A.length]};
let N=0;export const WORDS=Object.entries(PHRASES).flatMap(([g,s])=>s.split('|').flatMap(w=>[0,1].map(k=>{const n=N++*7+k*5,shape=shapeFor(w,g,n),name=/HELLO MY NAME/.test(w),c=SKIN[(n*5+k*3)%SKIN.length];return{name:w[0]+w.slice(1).toLowerCase(),group:g,p:{shape,text:name?'MLOW':w,small:name?w:'',font:w.length>16?'Anton':FACE[(n+k*4)%FACE.length],c:c.slice(1),edge:16}}})));
export const TEAM_KINDS=['Pennant','Jersey','Team badge','Cap','Foam finger','Scoreboard','Shield','Starburst','Pill','Ticket','Ball'];
const lum=h=>{const n=parseInt(h.slice(1),16),f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255)},con=(a,b)=>{a=lum(a);b=lum(b);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
export const teamSticker=(t,shape)=>{const g=t.c[0],ink=[...t.c.slice(1),'#ffffff','#0d0d0d'].find(c=>con(c,g)>3.2)||'#ffffff',two=t.c.slice(1).find(c=>c!==ink&&con(c,g)>1.4)||ink,own=t.city===t.name,S=SHAPES[shape];return{shape,text:(S.num?'29':S.one?t.name[0]:t.name).toUpperCase(),small:S.num?t.name.toUpperCase():own?'':t.city.toUpperCase(),font:S.num||S.one?'Anton':'Anton',c:[g,ink,two],edge:16}};
const wrap=(s,q)=>{const W=s.trim().split(/\s+/);let top=null;for(let n=1;n<=Math.min(4,W.length);n++){const L=[],goal=s.length/n;let r='';for(const w of W){if(r&&L.length<n-1&&(r+' '+w).length>goal*1.15){L.push(r);r=w}else r=r?r+' '+w:w}L.push(r);const z=Math.min(1/L.length,q/(Math.max(...L.map(l=>l.length))*.46));if(!top||z>top.z*1.05)top={z,L}}return top.L};
// word(text, font) gives {w, h, s(colour)} centred on nought, h is 100.
export async function sticker(o,word){const S=SHAPES[o.shape]||SHAPES.Circle,[a,b,c]=o.c,e=+o.edge||0,[top,high]=S.h||[0,1000],m=44,out=[];
  const put=async(text,box,ink,font)=>{const[x,y,w,h]=box;if(!text?.trim()||!w)return;const L=wrap(text,w/h),B=await Promise.all(L.map(l=>word(l,font))),gap=92,k=Math.min(w/Math.max(...B.map(q=>q.w)),h/(gap*(L.length-1)+100));L.forEach((l,i)=>out.push(`<g transform="translate(${(x+w/2).toFixed(1)} ${(y+h/2+(i-(L.length-1)/2)*gap*k).toFixed(1)}) scale(${k.toFixed(4)})">${B[i].s(ink)}</g>`))};
  const hasSmall=o.small?.trim()&&S.s[2],t=[...S.t];if(!hasSmall&&S.s[2]&&!S.num&&!S.top&&!/Flame|Smiley|Foam|Pizza/i.test(o.shape))t[3]+=Math.min(70,S.s[3]);
  await put(o.text,t,S.top?a:b,o.font||'Anton');if(hasSmall)await put(o.small,S.s,S.top||b,'Anton');if(S.score){await put(o.home||'29',[130,520,320,180],'#ff5a3c','Dot Matrix');await put(o.away||'12',[550,520,320,180],'#ff5a3c','Dot Matrix')}
  const line=e?`<path d="${S.d}" fill="#fff" stroke="#fff" stroke-width="${e*2+18}" stroke-linejoin="round" filter="url(#sh)"/>`:'';
  const v=`${-m} ${top-m} ${1000+2*m} ${high+2*m}`;
  return`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${1000+2*m}" height="${high+2*m}" viewBox="${v}"><defs><filter id="sh" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="7" stdDeviation="8" flood-opacity=".28"/></filter></defs>${line}${p(S.d,a,'fill-rule="evenodd"')}${S.on?S.on(o.c):''}${out.join('')}</svg>`}
