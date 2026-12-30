// Ready-made layouts. Each one returns layers for a board of any shape; every word and picture stays editable.
// Units are fractions of the board. t: words, i: picture, b: block, m: a mark.
const T=(text,x,y,w,h,o={})=>({t:'t',text,x,y,w,h,...o}),I=(x,y,w,h,o={})=>({t:'i',x,y,w,h,...o}),B=(x,y,w,h,fill,o={})=>({t:'b',x,y,w,h,fill,...o});
const INK='#0d0d0d',PAPER='#f8f6f0',BLUE='#2962ff',CLOUD='#f0f4f8',PINK='#ff2e63',NIGHT='#080d16',PEARL='#f0ece4';
const R='N3W Redacted',A='Anton',S='Messapia Bold';
const D=(name,kind,size,ground,layers)=>({name,kind,size,ground,layers});
export const TEMPLATES=[
D('Exhibition poster','Posters','Print 24 x 36',PAPER,[I(.06,.04,.88,.6),T('FLOWERS FOR N3W YORK',.06,.67,.88,.13,{f:R}),T('MLOW\nNEW WORK',.06,.86,.4,.08,{f:A,al:'l'}),T('OPENS FRIDAY\n6 TO 9 PM',.54,.86,.4,.08,{f:A,al:'r'})]),
D('Full picture poster','Posters','Print 24 x 36',INK,[I(0,0,1,1),B(0,.8,1,.2,INK),T('N3W YORKERS',.06,.825,.88,.1,{f:R,ink:PEARL}),T('PORTRAITS OF A CITY THAT NEVER SAT STILL',.06,.945,.88,.02,{f:S,ink:PEARL})]),
D('Grid poster','Posters','Print 18 x 24',CLOUD,[T('LOOK',.05,.03,.9,.24,{f:A}),I(.05,.3,.6,.45),B(.67,.3,.28,.215,BLUE),B(.67,.535,.28,.215,PINK),T('NO. 29',.69,.33,.24,.06,{f:A,ink:'#ffffff'}),T('UP',.05,.78,.42,.18,{f:A,al:'l'}),T('MLOW\nNEW YORK CITY\nMLOW.XYZ',.66,.8,.29,.12,{f:S,al:'r'})]),
D('Gig poster','Posters','Print 18 x 24',BLUE,[T('ONE NIGHT\nIN THE\nGARDEN',.05,.04,.9,.52,{f:R,ink:'#ffffff'}),I(.05,.6,.9,.24),T('SATURDAY',.05,.88,.42,.07,{f:A,ink:'#ffffff',al:'l'}),T('DOORS 8 PM',.53,.88,.42,.07,{f:A,ink:'#ffffff',al:'r'})]),
D('Magazine cover','Covers','Instagram 4:5',INK,[I(0,0,1,1),T('BLOOM',.04,.03,.92,.2,{f:A,ink:'#ffffff'}),B(0,.76,1,.24,INK),T('THE CITY ISSUE',.05,.79,.62,.07,{f:R,ink:'#ffffff',al:'l'}),T('29 WAYS TO WALK HOME',.05,.885,.5,.035,{f:S,ink:'#ffffff',al:'l'}),T('NO. 29',.77,.89,.18,.035,{f:S,ink:'#ffffff',al:'r'})]),
D('Album cover','Covers','Square',NIGHT,[I(.18,.18,.64,.64),T('MLOW',.05,.05,.9,.1,{f:R,ink:PEARL}),T('SONGS FOR A SLEEPING CITY',.05,.87,.9,.06,{f:A,ink:PEARL})]),
D('Book cover','Covers','Print 24 x 36',PAPER,[I(0,.36,1,.64),T('THE EYE\nIN THE FLOWER',.08,.06,.84,.2,{f:'Bluu Next Bold'}),T('MLOW',.35,.29,.3,.035,{f:S})]),
D('Work for sale','Social','Instagram 4:5',PAPER,[I(.07,.055,.86,.66),T('EYE FLOWER',.07,.75,.86,.09,{f:R,al:'l'}),T('24 X 36 IN, EDITION OF 10',.07,.865,.6,.028,{f:S,al:'l'}),T('MLOW.NYC',.07,.915,.4,.028,{f:S,ink:BLUE,al:'l'})]),
D('Quote card','Social','Instagram 4:5',BLUE,[T('THE CITY\nIS A GARDEN\nTHAT FORGOT\nTO SLEEP',.07,.1,.86,.6,{f:A,ink:'#ffffff',al:'l'}),T('MLOW',.07,.86,.4,.055,{f:R,ink:'#ffffff',al:'l'})]),
D('Before and after','Social','Square',INK,[I(0,0,.5,1),I(.5,0,.5,1,{look:'Liquid chrome'}),B(.04,.88,.2,.075,INK),B(.76,.88,.2,.075,INK),T('BEFORE',.055,.895,.17,.045,{f:A,ink:'#ffffff'}),T('AFTER',.775,.895,.17,.045,{f:A,ink:'#ffffff'})]),
D('Three up','Social','Instagram 4:5',PAPER,[I(.05,.04,.9,.27),I(.05,.325,.9,.27,{look:'Heat camera'}),I(.05,.61,.9,.27,{look:'Photocopy zine'}),T('SAME FLOWER, THREE NIGHTS',.05,.905,.9,.05,{f:A})]),
D('Story announcement','Social','Story 9:16',NIGHT,[I(0,.17,1,.5),T('OUT NOW',.06,.7,.88,.1,{f:R,ink:PEARL}),T('LINK IN BIO',.25,.83,.5,.035,{f:A,ink:PEARL})]),
D('Video thumbnail','Social','X post 16:9',INK,[I(.4,0,.6,1),B(0,0,.46,1,INK),T('I DREW\nTHE SAME\nFLOWER\n1,000 TIMES',.04,.09,.5,.82,{f:A,ink:'#ffffff',al:'l'})]),
D('Wide banner','Social','Banner 3:1',CLOUD,[I(.62,0,.38,1),T('N3W YORKERS',.04,.22,.54,.36,{f:R,al:'l'}),T('N3WYORKERS.COM',.04,.68,.3,.1,{f:S,ink:BLUE,al:'l'})]),
D('Museum label','Prints','Print 18 x 24',CLOUD,[I(.1,.08,.8,.66),B(.62,.79,.28,.14,'#ffffff'),T('MLOW',.64,.803,.2,.03,{f:R,al:'l'}),T('EYE FLOWER, 2026\nINK ON COTTON PAPER\nNEW YORK CITY',.64,.85,.24,.062,{f:S,al:'l'})]),
D('Contact sheet','Prints','Print 24 x 36',INK,[...[0,1,2,3,4,5].map(i=>I(.05+(i%2)*.455,.05+(i/2|0)*.27,.445,.255,{look:[null,'Silver print','Heat camera','X-ray','Sunset map','Night vision'][i]})),T('N3W YORK, ROLL 29',.05,.885,.9,.065,{f:A,ink:'#ffffff'})]),
];
export const KINDS=[...new Set(TEMPLATES.map(t=>t.kind))];
