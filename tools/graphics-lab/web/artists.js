// Two hundred letter recipes, each made after an artist's materials and way of working. Tributes, not copies: no pictures,
// characters or signatures are used, and none of the artists or their estates are connected with this. The choice of names is Claude's.
export const FACE={A:'Anton',M:'Mattone Black',R:'Ribes Black',S:'Sprat Condensed Black',B:'Bluu Next Bold',E:'Messapia Bold',H:'Halibut Condensed',G:'Sporting Grotesque Bold',K:'Anton',P:'Permanent Marker',O:'Boeticher',T:'Sinistre Bold'};
// What happens to the letter shape before the paint goes on.
const SHAPE=`Michelangelo|warp k=twist a=16|Raphael|fat by=4|Rembrandt|edge amt=4 size=22|Caravaggio|warp k=lean a=9|Johannes Vermeer|fat by=5|Diego Velazquez|fat by=5 / warp k=foot a=16|Francisco Goya|fat by=3 / warp k=flame a=14|El Greco|fat by=5 / warp k=flame a=34|Titian|fat by=5 / warp k=sway a=5|Sandro Botticelli|fat by=5 / warp k=sway a=7|Pieter Bruegel|warp k=tilt a=22|Matthias Grunewald|fat by=3 / warp k=flame a=30|Masaccio|warp k=foot a=16|Piero della Francesca|fat by=4|Andrea Mantegna|fat by=6 / warp k=foot a=24|Paolo Uccello|warp k=lean a=14|Artemisia Gentileschi|fat by=4|Gian Lorenzo Bernini|fat by=4 / warp k=twist a=26|Peter Paul Rubens|fat by=3 / warp k=ripple a=9|Anthony van Dyck|fat by=5|Frans Hals|fat by=5|Judith Leyster|warp k=tilt a=20|Nicolas Poussin|fat by=5 / warp k=sway a=8|Claude Lorrain|fat by=4|Antoine Watteau|fat by=5 / warp k=sway a=6|Jean-Honore Fragonard|fat by=6 / warp k=fan a=22|Jacques-Louis David|fat by=5|Jean-Auguste-Dominique Ingres|fat by=7 / warp k=sway a=9 len=44|Eugene Delacroix|fat by=5 / warp k=flame a=22|Theodore Gericault|warp k=tilt a=30|Joseph Mallord William Turner|fat by=6 / warp k=ripple a=10|John Constable|edge amt=6 size=24|William Blake|fat by=5 / warp k=flame a=34|Caspar David Friedrich|fat by=5 / warp k=tear a=7 len=22|Katsushika Hokusai|warp k=ripple a=13|Utagawa Hiroshige|fat by=3|Kitagawa Utamaro|fat by=7 / warp k=sway a=8|Toshusai Sharaku|warp k=top a=24|Ogata Korin|fat by=2 / warp k=sway a=7|Tawaraya Sotatsu|warp k=ripple a=9|Fan Kuan|warp k=foot a=40 / edge amt=6 size=12|Bada Shanren|fat by=5|Shen Zhou|warp k=foot a=30 / edge amt=4 size=16|Kamal ud-Din Behzad|fat by=6|Reza Abbasi|fat by=7 / warp k=sway a=11 len=40|Raja Ravi Varma|fat by=6|Edouard Manet|fat by=5|Claude Monet|warp k=ripple a=6|Pierre-Auguste Renoir|edge amt=4 size=22|Edgar Degas|fat by=8 / warp k=lean a=10|Berthe Morisot|fat by=5|Mary Cassatt|fat by=5|Alfred Sisley|warp k=ripple a=5|Gustave Caillebotte|warp k=foot a=20|Paul Cezanne|warp k=tilt a=26|Vincent van Gogh|warp k=flame a=22 / warp k=sway a=7|Paul Gauguin|fat by=6 / warp k=sway a=9|Henri de Toulouse-Lautrec|warp k=lean a=20 / warp k=top a=18|Henri Rousseau|warp k=top a=18|Odilon Redon|fat by=5 / warp k=ripple a=8|Gustav Klimt|fat by=8|Egon Schiele|fat by=2 / warp k=twist a=30|Edvard Munch|warp k=sway a=17 len=26|Auguste Rodin|warp k=twist a=26|Camille Claudel|fat by=7 / warp k=twist a=44|Antoni Gaudi|warp k=ripple a=15|Alphonse Mucha|fat by=6 / warp k=sway a=6 len=46|Aubrey Beardsley|fat by=5 / warp k=foot a=26|Dante Gabriel Rossetti|fat by=6 / warp k=sway a=10|James McNeill Whistler|fat by=6|John Singer Sargent|fat by=5 / warp k=lean a=14|Winslow Homer|warp k=ripple a=13|Ilya Repin|warp k=lean a=14|Gustave Courbet|fat by=2 / edge amt=7 size=18|Jean-Francois Millet|warp k=top a=34|Hilma af Klint|warp k=fan a=18|Wassily Kandinsky|fat by=3 / warp k=tilt a=22|Pablo Picasso|warp k=tear a=15 len=54|Henri Matisse|fat by=8|Georges Braque|warp k=tear a=11 len=40|Juan Gris|fat by=3 / warp k=tear a=11 len=62|Kazimir Malevich|fat by=3 / warp k=tilt a=34|El Lissitzky|warp k=lean a=20|Lyubov Popova|warp k=tilt a=20|Sonia Delaunay|fat by=8|Man Ray|fat by=5|Paul Klee|warp k=tilt a=22|Joan Miro|fat by=7 / warp k=twist a=26|Salvador Dali|warp k=melt a=46|Rene Magritte|fat by=6|Max Ernst|warp k=foot a=24|Meret Oppenheim|warp k=sway a=5|Remedios Varo|fat by=5 / warp k=foot a=20|Leonora Carrington|fat by=5 / warp k=top a=18|Diego Rivera|fat by=4 / warp k=foot a=14|Tarsila do Amaral|fat by=4 / warp k=foot a=30|Wifredo Lam|fat by=6 / warp k=flame a=24|Constantin Brancusi|warp k=pinch a=26|Alberto Giacometti|warp k=pinch a=10|Henry Moore|warp k=ripple a=14|Barbara Hepworth|warp k=sway a=10 len=44|Isamu Noguchi|fat by=8|Georgia O'Keeffe|fat by=9 / warp k=ripple a=11|Tamara de Lempicka|fat by=6 / warp k=lean a=14|Rufino Tamayo|warp k=top a=16|Jacob Lawrence|fat by=3 / warp k=tilt a=20|Romare Bearden|warp k=tear a=10 len=46|Jackson Pollock|fat by=2|Willem de Kooning|fat by=4 / warp k=twist a=20|Franz Kline|warp k=lean a=8|Clyfford Still|fat by=6 / warp k=flame a=34|Helen Frankenthaler|fat by=8|Joan Mitchell|fat by=6|Lee Krasner|fat by=7 / warp k=sway a=9|Louise Bourgeois|fat by=7 / warp k=pinch a=22|Ad Reinhardt|warp k=block a=14|Josef Albers|warp k=block a=20|Alberto Burri|warp k=melt a=30|Pierre Soulages|warp k=tear a=5 len=12|Jean Dubuffet|fat by=9 / warp k=ripple a=9|Francis Bacon|warp k=twist a=52|Lucian Freud|fat by=3 / warp k=foot a=22|David Hockney|warp k=ripple a=8|Bridget Riley|warp k=sway a=12|Victor Vasarely|warp k=pinch a=30|Robert Rauschenberg|warp k=tear a=12 len=38|Jasper Johns|warp k=tear a=3 len=30|Andy Warhol|fat by=6|Claes Oldenburg|warp k=melt a=34|James Rosenquist|fat by=2 / warp k=lean a=12|Marisol|warp k=block a=16|Niki de Saint Phalle|fat by=5 / warp k=sway a=10|Yayoi Kusama|warp k=ripple a=14|Eva Hesse|fat by=7|Donald Judd|warp k=block a=17|Sol LeWitt|fat by=5|Frank Stella|fat by=6|Lygia Clark|fat by=3 / warp k=tilt a=26|Helio Oiticica|warp k=tilt a=26|Alma Thomas|fat by=2|Sam Gilliam|warp k=melt a=32|Nam June Paik|warp k=block a=22|Jean-Michel Basquiat|fat by=4|Keith Haring|fat by=11 / warp k=twist a=16|Oskar Schlemmer|fat by=4 / warp k=pinch a=36|Zaha Hadid|fat by=5 / warp k=lean a=34|Anish Kapoor|warp k=pinch a=22|Olafur Eliasson|fat by=6|Yoshitomo Nara|warp k=tilt a=26|Jeff Koons|warp k=sway a=8|Kara Walker|fat by=3 / warp k=sway a=9|Julie Mehretu|fat by=5 / warp k=lean a=20`.split('|');
const BEND={};for(let i=0;i<SHAPE.length;i+=2)BEND[SHAPE[i]]=SHAPE[i+1];

const RAW=`
#masters
Leonardo da Vinci|B|fill c=e9d9b4 / clouds c=e9d9b4,d8c08c,f0e4c6 / hatch c=#6b3a1e angle=-45 gap=3.6 dark=.7 / hatch c=#a8482c angle=-50 gap=6 dark=.4 / outline c=#5a2e16 w=2.4 wob=1 / curls c=6b3a1e n=5 size=13 w=1.2
Michelangelo|B|marble c=f3efe6,c9c2b4 / relief depth=26 bump=2 size=26 fold=2.4 fw=13 gloss=.25 / grain amt=.05
Raphael|B|clouds c=6f9bd1,a9c7ea,e8b7ae,f3d9cc size=60 / relief depth=18 fold=3 fw=15 / things of=leafy,rose c=4f7a4a,e8b7ae,f3d9cc n=6 size=34
Rembrandt|S|fade c=1a100a,6b3d12,d99a3a,f6d48a,5a3210 angle=60 wob=.5 / strokes c=c98a30,8a5418,f0c872,3a200c n=1.4 dir=swirl w=6 / impasto amt=.7 / relief depth=20
Caravaggio|S|fade c=f4d9a8,b3231d,5a0d10,120606,080404 angle=40 / relief depth=26 fold=4 fw=16 amt=1.2 gloss=.2
Johannes Vermeer|H|fade c=f2dc7a,f2dc7a,2a4fa0,1c3a86 angle=90 step=1 / relief depth=18 fold=2.4 fw=12 / dots c=fbf7ea r=4 gap=30 n=.8 / grain amt=.04
Diego Velazquez|B|fill c=2a2326 / strokes c=c9c4c0,8f8a90,d98a94,1a1416,efeae4 dir=70 len=30 w=5 n=1.6 / impasto amt=.6 / relief depth=14
Francisco Goya|T|clouds c=3a3835,1a1816,6f6a62 size=30 / hatch c=#0d0b0a angle=20 gap=4 dark=.6 / things of=moth,bird,moth c=0d0b0a,3a3835,d8d0c0 n=6 size=40 out=1 / grain amt=.3
El Greco|H|edge amt=7 size=40 / fade c=c9d24a,7a1f3a,3a5f8f,c9d24a angle=80 wob=1.4 / relief depth=18 fold=5 fw=18 amt=1.2 / strokes c=e8ecc0,2a3f5f dir=80 n=.4 w=3 len=40
Titian|B|clouds c=8f1a1a,c4342a,5a0f12 size=50 / relief depth=22 fold=4 fw=14 gloss=.35 / outline c=#c99a4a w=4 / strokes c=e0a070,c4342a dir=60 n=.4 w=3
Sandro Botticelli|B|fill c=e9c67a / strokes c=d9a540,f3dc9a,b8802a dir=swirl scale=70 len=60 w=3 n=2.4 / things of=rose,shell c=f0b8b4,f7e6da,6a8f5a n=6 size=30 / outline c=#7a5220 w=1.6
Hieronymus Bosch|M|made of=fish,strawberry,mushroom,bird,drop,pear,eyeform c=d8483a,f3e3b0,2f4f5f,e88a7a,6f8f5a gap=21 size=52
Pieter Bruegel|K|blocks c=a8713a,c99a5a,7a4a24,d9c9a0,8f3a24 nx=4 ny=6 line=2 lc=#3a2412 / wood c=8f6a3a,c99a5a w=4 al=.4 / things of=building,bird,building c=8f3a24,e9dcc0,3a2412 n=6 size=26 / relief depth=10
Jan van Eyck|T|fade c=1f5a34,2f7a44,174a2a angle=30 / relief depth=16 fold=4 fw=10 gloss=.3 / dots c=d83a3a,e9c85a,f7f0dc,3a5fc0 r=3.4 gap=22 / outline c=#c9982f w=6 / outline c=#6b4a12 w=1.4
Albrecht Durer|T|fill c=efe6d0 / hatch c=#14110d angle=35 gap=3.4 dark=.8 w=1.4 / hatch c=#14110d angle=-50 gap=4 dark=.5 / outline c=#14110d w=4
Hans Holbein|T|fill c=17151a / relief depth=14 bump=2 size=5 / dots c=e4b84a r=4.4 gap=15 grid=1 / ring c=#f4efe2 w=7 / fur c=f4efe2,17151a len=9 n=.3
Lucas Cranach|M|made of=apple,leaf,apple,leafy c=c8281f,3f7a34,7a4a24,2f5a2a,e0482a gap=20 size=46
Matthias Grunewald|T|fade c=ffd65a,f07a1f,b8281a,2a0d18 angle=90 wob=.9 / strokes c=ffe89a,f07a1f,3a1020 dir=along n=.8 w=3 / glow b=12
Giotto|M|fade c=d9927f,d9927f,3f6fb5,3f6fb5 step=1 angle=60 / shapes c=e4b23a kind=disc n=5 size=30 / relief depth=12 amt=.6 / clouds c=ffffff,d9927f al=.18 size=14 / grain amt=.12
Fra Angelico|B|fill c=e9bf4a / bars c=f7dd8a,d09a2a n=16 angle=90 w=2 jit=3 / things of=petal4,wave c=e58fa0,6fa8d8,f7f0dc n=8 size=30 / relief depth=8 gloss=.5 / outline c=#c04a5a w=3
Masaccio|M|fade c=e0782a,e0782a,2f5a9a,2f5a9a step=1 angle=0 wob=.3 / relief depth=26 fold=5 fw=13 amt=1.2 / grain amt=.14
Piero della Francesca|G|blocks c=f1ebe0,9fc0dc,e0a8a0,6f92b8,d9d0c0 nx=2 ny=4 jit=.3 / relief depth=22 amt=.7 / grain amt=.05
Andrea Mantegna|B|clouds c=b8b0a4,8f877c,d6cfc2 size=18 / relief depth=16 bump=5 size=8 / crack c=#4a443c size=34 w=1 / things of=lemon,apple,leaf c=c9a83a,8f3a24,4f6a34 n=5 size=26
Paolo Uccello|M|bands c=c8281f,f3e8d2 angle=35 w=11 / relief depth=18 amt=.9 / outline c=#3a1410 w=2
Giuseppe Arcimboldo|M|made of=lemon,cherry,pear,apple,strawberry,mushroom,leaf,acorn c=e0a82f,c8341f,4f7a2a,d8702a,8f2f5a,a8b83a gap=18 size=49
Artemisia Gentileschi|B|fade c=e8bf5a,c98f2a,8f1420,5a0a14 angle=30 step=1 / relief depth=22 fold=4 fw=12 gloss=.3 / curls c=f4d98a n=7 size=11 w=1.4
Gian Lorenzo Bernini|B|marble c=faf7f0,ddd6ca / relief depth=20 fold=6 fw=16 gloss=.35 amt=1.1 / things of=leafy c=e6e0d4,cfc8bb,f7f4ec n=5 size=36 out=1
Peter Paul Rubens|S|strokes c=e89a8a,f4d0b0,c4342a,e0a83a,f7e6d0 dir=swirl scale=60 w=8 n=2.4 len=36 / impasto amt=.6 / relief depth=18
Anthony van Dyck|H|fade c=d8dade,9aa0a8,eceef0,7a808a angle=20 wob=1 / relief depth=16 fold=4 fw=11 gloss=.5 / outline c=#141418 w=4
Frans Hals|P|fill c=f0ebe0 / strokes c=0f0d0c,2a2624,f7f3ea,c9c2b4 dir=-50 loose=1.2 len=24 w=6 n=1.6 / impasto amt=.6
Judith Leyster|S|strokes c=c98f3a,3a5f9a,8f5a24,ecd9a8 dir=40 loose=.9 w=6 n=2 / things of=lips,ring c=c4342a,f4ead0,3a2412 n=4 size=24 / impasto amt=.6 / outline c=#2a1a0e w=2
Rachel Ruysch|M|made of=tulip,rose,poppy,daisy,leaf,leafy,butterfly c=e0584a,f4dcc8,4f7a3a,8f2f4a,f0b04a,3a5a7a gap=18 size=52
Clara Peeters|M|made of=pretzel,cup,slice,fish,acorn,cherry c=d9a04a,e9dcc0,8f5a24,b8482a,6f7a4a gap=23 size=52
Nicolas Poussin|B|bands c=2f5fae,c4382a,e0b03a,f0e6d2 angle=0 w=24 wob=14 / relief depth=20 fold=4 fw=12 / outline c=#3a2414 w=1.6
Claude Lorrain|B|fade c=5f86a8,e9c88a,f9e6a8,e0a85a,6f5a34 wob=.4 / clouds c=f9e6a8,e0a85a al=.35 size=30 / things of=sprig,boat,sprig c=3f4a2a,5a4a2a,8f7a4a n=5 size=40 / soften b=.8 keep=1
Antoine Watteau|B|strokes c=f0c0c8,d8d4dc,e8a0b0,f4ece8,b8c4c8 dir=60 w=5 len=34 n=2 / relief depth=16 fold=3 fw=10 gloss=.4 / things of=bow,rose c=d8788f,f7e6e0,7a9a7a n=4 size=30
Francois Boucher|M|made of=bow,shell,rose,cloud,bird c=ee8fa6,fdf2ee,8fb8d0,f8c8d0,d86a88 gap=21 size=52
Jean-Honore Fragonard|P|strokes c=f49ab0,fbd4d4,e8708f,8fae5a,5f8a4a dir=swirl scale=30 w=7 len=22 n=2.6 / impasto amt=.7 / flecks c=fbd4d4,f49ab0 n=40
Jacques-Louis David|B|bands c=e6dcc8,d2c6ae angle=0 w=9 / relief depth=24 amt=.9 / cut across=1 w=0 at=0.5 / shapes c=b3201c kind=bar n=3 size=60 / outline c=#8f6a2a w=4
Jean-Auguste-Dominique Ingres|H|fade c=f7dcc4,eec4a4,f9e8d8 angle=30 / relief depth=26 amt=.7 gloss=.35 tight=22 / outline c=#2f5a7a w=3 / dots c=2f7a8a,e0b03a r=2.4 gap=26
Eugene Delacroix|P|strokes c=c4281f,2a4a8f,f0e6d0,7a4a24,e0a83a dir=-40 loose=1.6 w=8 len=34 n=2.4 / impasto amt=.7 / flecks c=c4281f,2a4a8f n=30
Theodore Gericault|K|wood c=4a3420,8f6a42 w=7 / relief depth=12 / ropes n=5 c=#c9a86a tilt=.4 / strokes c=2a1c10,d9c9a0 n=.3 dir=20
Joseph Mallord William Turner|B|edge amt=9 size=20 / clouds c=f7c23a,fdeea8,f0962a,d8d4c0,8fa0a8 size=40 / strokes c=fff6cc,f7c23a,e8702a dir=swirl scale=70 w=9 n=1 al=.7 / soften b=2.4 / glow b=16
John Constable|S|clouds c=dfe4e6,a8b4b8,6f8a5a,3f5a30 size=36 / strokes c=f4f6f2,5a7a3a,8fa870,3a4a2a dir=any w=4 len=10 n=1.4 / impasto amt=.8
William Blake|T|fade c=1a2a5a,e0702a,f7d06a,f4e8c8 angle=-90 wob=.8 / strokes c=f9e09a,e0702a dir=-90 len=50 w=3 n=.6 / things of=star5,sun c=fdf0b8,f0a83a,1a2a5a n=5 size=26 / outline c=#1a1a2a w=2 / glow b=9
Caspar David Friedrich|H|planes c=7a9fc0,c0d6e4,4a6a90,e6eef2 n=24 shade=.9 / fade c=e6eef200,e6eef2 al=.0 / crack c=#2a3a4a size=40 w=1.2 / relief depth=8 gloss=.3
Katsushika Hokusai|M|fade c=f0ead8,8fb4cc,2f5f96,17366a wob=.5 / rings c=17366a,2f5f96,f0ead8,8fb4cc w=6 wob=22 al=.75 / things of=wave c=17366a,f7f3e6,5f92ba n=9 size=44 out=1 turn=.8 / outline c=#12284a w=2.4 / flecks c=f7f3e6 n=40 far=22
Utagawa Hiroshige|G|fade c=1f4f8a,8fb8d4,ece2c8,d98a6a / bars c=1a2a3a n=26 angle=75 w=1.1 jit=.05 / things of=bridge,ginkgo c=3a2a20,e08a8a,8f5a34 n=4 size=40 / outline c=#1a2a3a w=2
Kitagawa Utamaro|H|fill c=f0e4cc / bands c=b8685a,f0e4cc,5a6a8a w=8 wave=6 len=16 angle=30 / things of=daisy,ginkgo c=f7efe0,c04a3a,2a2a34 n=6 size=26 / outline c=#141014 w=3.4
Toshusai Sharaku|M|bands c=c8502f,e9d6b0,3a3a3a w=14 angle=90 / outline c=#141210 w=4.4 wob=1.2 / curls c=141210 n=4 size=14 w=3 turns=1
Sesshu Toyo|P|edge amt=6 size=9 / clouds c=1a1816,5a564e,0d0c0a size=26 / strokes c=0d0c0a,8a857a dir=-60 loose=1 w=9 len=30 n=.7 / flecks c=1a1816 n=26 far=24 / grain amt=.3
Hakuin Ekaku|P|fat by=5 / edge amt=5 size=16 / fill c=121010 / clouds c=121010,3a3634 size=14 al=.6 / flecks c=121010 n=18 far=26 r=3 / drips c=121010 n=3 len=16
Ogata Korin|G|fill c=dcae44 / blocks c=dcae44,d2a23a,e4ba56 nx=3 ny=6 jit=.1 line=.5 lc=#b8882a / bands c=3a3a3a,8f8f88 w=9 wave=9 len=20 al=.35 gap=.5 / things of=tulip,leaf c=2a4fa8,1f7a4a,3f6fd0 n=10 size=38 turn=.7
Ito Jakuchu|M|made of=leafy,ginkgo,bird,leaf c=f9f4e6,c8281f,1a1a1a,e8c04a gap=18 size=52
Tawaraya Sotatsu|M|clouds c=dcb050,cfcabb,dcb050,f0e8d2 size=34 hard=1 / relief depth=12 amt=.5 / curls c=f7f2e4,3f7a5a n=9 size=15 w=3 / grain amt=.12
Fan Kuan|K|clouds c=5a5348,8f8674,2f2a24 size=22 / strokes c=1f1b17,4a443a dir=85 loose=.4 len=18 w=3 n=1.4 / things of=sprig c=1f1b17,2f2a24,4a443a n=9 size=18 / bars c=e9e0c8 n=1 angle=90 w=3
Bada Shanren|P|fill c=ece6d6 / strokes c=1a1816 dir=swirl scale=80 len=50 w=5 n=.35 / outline c=#1a1816 w=3 wob=1.8 / things of=fish c=1a1816,ece6d6,1a1816 n=3 size=34
Shen Zhou|K|fade c=b8c4b4,8fa69a,cdb898,6f8f8a wob=.8 / strokes c=2f3a34,5a6a5a dir=70 w=2 n=.6 / things of=sprig,building c=2f4a3a,8f6a4a,3a3a34 n=6 size=22 / outline c=#2f2a24 w=1.6 wob=1.6
Zhao Mengfu|B|edge amt=2 size=10 / fill c=1a1714 / strokes c=2f2a26,0d0b0a dir=60 len=46 w=3 n=1 / things of=fern c=1a1714,2f2a26,1a1714 n=4 size=44 out=1 turn=.8
Kamal ud-Din Behzad|T|cells c=1f3f9a,2f6fc0,d9a83a,1f8a8a,c8402f size=16 line=1.4 lc=#e9c86a / dots c=f4e6b8 r=1.8 gap=13 grid=1 / outline c=#d9a83a w=5 / outline c=#1a1a3a w=1.4
Reza Abbasi|H|fill c=efe3cc / fade c=c8b0dc,efe3cc,e0b8a8 angle=40 / strokes c=5a3a4a dir=swirl scale=90 len=70 w=1.6 n=.4 / outline c=#3a2030 w=2.6 wob=1.4
Mimar Sinan|M|fill c=e8e2d4 / dots c=1f6f9a,c8402f,2f8a7a r=4 gap=15 grid=1 hex=1 / rings c=1f6f9a,e8e2d4 w=5 al=.4 / relief depth=18 / outline c=#a89c84 w=3
Raja Ravi Varma|B|fade c=b81f3a,d8364a,8f1428 angle=20 / relief depth=20 fold=4 fw=10 gloss=.4 / dots c=f0c85a r=2 gap=17 grid=1 hex=1 / outline c=#e8b83a w=7 / outline c=#8f5a14 w=1.4
Edouard Manet|B|fill c=121012 / strokes c=121012,f0ebe4,e8a0a8,2a262a dir=30 loose=.8 w=10 len=36 n=.9 / impasto amt=.5
Claude Monet|S|clouds c=6fa8b8,8f8fd0,7ab88a size=40 / strokes c=b8a8e0,7ac0b0,e8b0d0,4f7fb8,a8d49a,f4e0b8 dir=0 loose=.3 w=6 len=16 n=3 / impasto amt=.6
Pierre-Auguste Renoir|S|strokes c=f4a8a0,f7c88a,8fb0dc,e8788a,f9e4d0,6f8fc0 dir=60 loose=1 w=5 len=20 n=3.4 / soften b=1.2 over=.5 keep=1
Edgar Degas|H|fade c=f4b8c4,cfe0e4,f7dccc,8fc0b8 angle=50 / hatch c=#e8788a angle=60 gap=4 w=2 dark=.8 / hatch c=#fdf6f0 angle=75 gap=4.4 w=2 dark=.8 / hatch c=#2a4a5a angle=50 gap=9 dark=.5 / grain amt=.3
Berthe Morisot|P|edge amt=5 size=14 / strokes c=fbfaf4,dfe8d4,b8d0b0,e4ecf0,f0d8d4 dir=any w=7 len=22 n=2 / strokes c=8fae88,a8b8c8 dir=any w=2 len=26 n=.4 / impasto amt=.5
Mary Cassatt|R|bands c=f4c4b8,f9e8dc,a8c4e0,f9e8dc w=9 angle=70 wob=8 / hatch c=#e08a7a angle=30 gap=7 w=1.6 / outline c=#5a4a5a w=2.6 wob=1.2 / grain amt=.2
Camille Pissarro|S|strokes c=b8c47a,f0dcc4,8fa8b8,c98a5a,f7eee0,6f8a4a dir=any w=5 len=8 n=4 / impasto amt=.8
Alfred Sisley|S|fade c=c0d4e8,eef4f8,a8b8d0 / strokes c=f9fbfb,b0c4dc,d8c8c0,8fa4c0 dir=5 w=5 len=20 n=2 / impasto amt=.6
Gustave Caillebotte|K|cells c=8f8f92,a8a6a4,6f7278,b8b4ae size=15 line=1.6 lc=#4a4a50 / relief depth=10 gloss=.5 tight=8 / fade c=a8b4c0,4a5058 al=.0 / outline c=#2f3238 w=3
Paul Cezanne|M|strokes c=d8783a,7a9a4a,5f86b0,e4b45a,c4502f,a8b890 dir=55 loose=.15 flat=1 w=12 len=24 n=2.6 / outline c=#2a3f5f w=2.4 wob=1.6 / impasto amt=.5
Vincent van Gogh|S|fade c=1f3f8f,2f6fb0,e8b82a angle=80 / strokes c=2a4fb0,5fa8d0,f4c62a,1a2f7a,f9e48a,3a8a9a dir=swirl scale=58 w=6 len=26 n=3 / impasto amt=1 / relief depth=14
Paul Gauguin|R|clouds c=f0701f,d82f6a,1f5a3a,f0b02a size=48 hard=1 / outline c=#1f1a3a w=4 wob=1.2 / things of=leaf,sun c=1f5a3a,f0b02a,d82f6a n=4 size=34 / canvas amt=.14
Georges Seurat|M|fill c=f4ecd8 / dots c=e87a1f,2a5fc0,3f9a4a,8f4fb0,f0c02a,e0483a r=2 gap=3.8 n=1.6
Paul Signac|M|fill c=f7eee0 / bands c=f09ab0,5fc0c4,a88fd8,f4d07a w=8 angle=0 gap=.12 g=#f7eee0 al=.6 / strokes c=f09ab0,3fb0b8,a07fd0,f4c84a,ee7a5a,4f86d0 dir=0 loose=.08 flat=1 w=7 len=9 n=2.4
Henri de Toulouse-Lautrec|K|fill c=e8c45a / clouds c=e8c45a,d8382a,1f1c1a size=60 hard=1 / flecks c=1f1c1a,d8382a n=60 r=1.4 / outline c=#1f1c1a w=4 wob=1.4 / grain amt=.24
Henri Rousseau|M|fill c=0f2f1c / things of=leaf,fern,sprig,hexa,leaf c=2f7a3a,5fa84a,164a26 n=40 size=48 / things of=moon,daisy c=f0a02a,f7e4b0,c8402f n=3 size=26 / outline c=#0a1f12 w=2
Odilon Redon|B|clouds c=6f5fc0,e87aa0,f4b45a,5fb8c0 size=36 / soften b=2 keep=1 / things of=poppy,daisy,eyeform c=f07a4a,fbe4b0,3a2f6a n=9 size=36 out=1 / glow b=12 / grain amt=.2
Gustav Klimt|H|fill c=d8a62f / blocks c=d8a62f,c8921f,e8c05a,1a1712,f0e8d0,8f5a1f nx=5 ny=12 jit=.7 al=.75 / curls c=1a1712,8f5a1f n=9 size=16 w=2.6 / things of=eyeform,tri c=c8402f,f4ead0,2f7a6a n=6 size=22 / relief depth=8 gloss=.5 / outline c=#a87414 w=3
Egon Schiele|P|edge amt=4 size=12 / fill c=ece0c8 / strokes c=c4622f,8fa87a,b88a5a dir=any w=8 len=18 n=.7 al=.8 / outline c=#1a1412 w=3 wob=2 / scrawl c=1a1412 n=5 w=1.4
Edvard Munch|S|edge amt=5 size=44 / bands c=d83a1f,f08a2a,1f3a6a,f4b84a,7a1f2a w=11 wob=60 / strokes c=f4c86a,1f3a6a,d83a1f dir=0 loose=.5 len=40 w=3 n=.6 / impasto amt=.5
James Ensor|M|made of=lips,eyeform,crown,lips c=d8382a,fbf4e4,2f5fa0,f4b8b0,7ab8a0 gap=23 size=55
Auguste Rodin|S|clouds c=4a5a48,2f3a30,7a8a68 size=20 / relief depth=26 bump=9 size=16 gloss=.4 tight=10 amt=1.2
Camille Claudel|H|edge amt=6 size=34 / clouds c=2f7a5a,1f4a3a,6fb08a size=30 / relief depth=24 fold=8 fw=16 gloss=.5 amt=1.1
Antoni Gaudi|M|cells c=2f7ac8,f0c02a,e8582f,3fa86a,f7f3e8,8f4fa0 size=15 line=2.2 lc=#efe6d2 / relief depth=16 gloss=.4 / outline c=#d8cdb4 w=4
Alphonse Mucha|H|fade c=e8d4a0,c8cfa0,e8c0a0 / curls c=8f5a2a,b8803a n=14 size=20 w=2.6 / things of=star5,tulip c=f7eccc,c8785a,6f8a5a n=5 size=26 / outline c=#5a3a1a w=4 / ring c=#e8c878 w=4 / ring c=#5a3a1a w=1.4 gap=4
Aubrey Beardsley|B|fill c=0c0b0b / curls c=f7f3ea n=12 size=18 w=1.6 / dots c=f7f3ea r=1.2 gap=6 n=.3 / drips c=0c0b0b n=6 len=40 w=2 / ring c=#f7f3ea w=2.4 gap=0 / ring c=#0c0b0b w=1.4 gap=2.4
William Morris|M|warp k=sway a=4 / made of=leaf,leafy,fern,tulip,bird c=5f8a6a,b8483a,e8d8b0,1f3a5a,8fae8a gap=18 size=55
Dante Gabriel Rossetti|T|strokes c=b8441f,8f2f14,d8702f,6a1f0c dir=swirl scale=60 len=60 w=4 n=2.6 / relief depth=16 / things of=apple,hexa c=a81f24,f0d8b0,2f5a3a n=4 size=28
John Everett Millais|M|made of=poppy,daisy,leaf,sprig,tulip,hexa c=d8483a,f7f3ea,6f8fd0,4f7a4a,2f4a34 gap=18 size=46
James McNeill Whistler|H|fade c=3a4f64,5f7a8a,2a3a4a wob=.3 / strokes c=6f8a98,3a4f64 dir=0 loose=.05 len=60 w=5 n=.8 al=.5 / soften b=1.6 keep=1 / flecks c=f4c45a,e89a3a n=34 far=16 r=1.8 / glow b=8
John Singer Sargent|B|fill c=151214 / strokes c=f9f5ee,d8d4d0,151214,b8b0b0,f0d8cc dir=65 loose=.5 w=8 len=44 n=1 / impasto amt=.7 / flecks c=fdfaf4 n=10 far=8
Winslow Homer|S|fade c=dfe8e4,5f9a90,1f4a4a,2a3a40 wob=1 / strokes c=f7f9f4,8fc0b4,1f4a4a dir=-15 loose=.5 w=5 len=30 n=1.3 / impasto amt=.8 / flecks c=f7f9f4 n=30
Ilya Repin|S|clouds c=8f6a42,5a4028,b89a6a size=24 / cells c=8f6a42,6f5034,a8845a,5a4a3a size=26 line=1.4 lc=#2a1c10 / ropes n=3 c=#d8c090 / strokes c=c8a878,3a2818 n=.5 w=4 / impasto amt=.5
Gustave Courbet|M|strokes c=5a5a44,8f8a70,2f3a2a,b8b094,3f3428 dir=any flat=1 w=13 len=18 n=2 / impasto amt=1 / relief depth=16 bump=4
Jean-Francois Millet|K|strokes c=e0b04a,c8902f,f4d07a,8f6424 dir=88 loose=.25 len=50 w=3 n=3 / relief depth=12 / ropes n=2 c=#8f6424 w=1.4
Hilma af Klint|M|fill c=f4b8a8 / arcs c=f4b8a8,f7d06a,8fb8e4,f4934a,f7efe0 w=12 n=2 / curls c=f7efe0,2a3a6a n=4 size=26 w=2 / outline c=#f7efe0 w=2
Wassily Kandinsky|G|fill c=f7f2e6 / clouds c=f7f2e6,f7e08a,a8d0e8 size=40 / shapes c=e0342a,1f4fb0,f4c02a,141414,3f9a6a,8f4fa8 n=16 size=22 kind=disc,tri,bar,arc,ring,check / outline c=#141414 w=2
#moderns
Pablo Picasso|S|planes c=c9a86a,8f8a80,3f6f9a,e8dcc0,b86a3a,2a2a2e n=14 shade=.7 line=2.4 lc=#141210 / things of=eyeform,eyeform,lips c=141210,f7f2e6,3f6f9a n=3 size=34 turn=.8 / outline c=#141210 w=3
Henri Matisse|R|edge amt=4 size=36 / clouds c=1f4fc8,f0603a,2f9a5a,f4b82a size=60 hard=1 / things of=seaweed,leafy c=f9f4e8,1f4fc8,f0603a n=5 size=44 turn=3
Georges Braque|S|planes c=8f7a56,b8a684,5a4c38,d6c8a8,6f6a5a n=20 shade=1 line=1.4 lc=#2a2218 / bands c=2a2218 w=3 angle=60 gap=.75 al=.35 / wood c=8f6a3a,c9a86a w=3 al=.3 / canvas amt=.12
Juan Gris|G|planes c=2f4a5a,8fa8a8,c9b088,1a1c20,e8e0cc,6a4a34 n=9 shade=.5 line=2 lc=#141414 / shapes c=f4efe0,1a1c20 kind=check n=2 size=40 / outline c=#141414 w=2.4
Piet Mondrian|M|fill c=f7f4ea / blocks c=f7f4ea,f7f4ea,d8261c,1f4fae,f4c81f,f7f4ea nx=3 ny=5 line=6 / outline c=#111111 w=6
Kazimir Malevich|G|fill c=f4f0e6 / bars c=111111,d8261c,1f3f8f,f0b81f n=6 w=17 angle=25 jit=.6 / shapes c=111111,d8261c kind=box n=3 size=30 / outline c=#111111 w=1.6
El Lissitzky|A|fill c=ece4d0 / shapes c=d8261c,111111,ece4d0 kind=wedge,disc n=6 size=40 / bars c=111111 n=4 w=2.4 angle=35 jit=1 / outline c=#111111 w=3
Lyubov Popova|S|planes c=c8281f,1a1a1c,2f5fa0,e8b84a,e8e2d4 n=9 shade=1.6 / relief depth=8 gloss=.4 / outline c=#1a1a1c w=1.6
Sonia Delaunay|G|arcs c=e0342a,f4b82a,1f4fae,3fa86a,f7f2e6,ee7ab0 w=13 n=3 half=1
Fernand Leger|M|bands c=d8261c,f7f4ea,1f4fae,f4c02a w=22 angle=20 / relief depth=24 gloss=.5 amt=1.2 / outline c=#111111 w=6
Marcel Duchamp|M|made of=ring,key,spade,cup,chess,ring c=1f1a14,c98f3a,8fa09a,5a4a34,e8dcc0 gap=23 size=55
Man Ray|B|fade c=1a1a1c,8f9094,e8e8ea,3a3a3e angle=50 wob=1 / things of=key,scissors,match,glasses c=f4f4f6,2a2a2e,b8b8bc n=8 size=36 al=.8 / relief depth=14 gloss=.6 / outline c=#ffffff w=3 / glow b=8 / grain amt=.12
Hannah Hoch|M|made of=eyeform,lips,camera,scissors,glasses,record c=2f2418,f4ead4,a8482c,c9b48a,8f7452 gap=24 size=60 turn=1.6 / grain amt=.12
Kurt Schwitters|M|made of=ticket,square,ticket c=b8584a,f0e6cc,3a3a34,c9b48a,5f7a8a,d8a03a gap=23 size=60 turn=1.4 / canvas amt=.2
Paul Klee|M|edge amt=3 size=24 / blocks c=e8a08a,f4d08a,8fb8b0,c88fb0,e07a4a,f0e4cc,7a90b8 nx=4 ny=7 jit=.35 / shapes c=f4d08a,3a2f3a kind=disc,arc,tri n=6 size=16 / scrawl c=3a2f3a n=4 w=1 / canvas amt=.2
Joan Miro|R|edge amt=5 size=40 / fill c=111111 / things of=star4,star4 c=f7f4ea,d8261c,f4c02a n=3 size=24 / shapes c=d8261c,1f4fae,f4c02a,f7f4ea kind=disc,half n=6 size=22 / flecks c=111111,d8261c n=9 far=28 r=3 / curls c=f7f4ea n=2 size=14 w=2 turns=1
Salvador Dali|S|edge amt=9 size=60 / fade c=f0d49a,d8a85a,8fb8d8,c88a3a wob=.7 / relief depth=28 gloss=.5 amt=1.1 / drips c=d8a85a,c88a3a n=5 len=46 w=7 / things of=ring c=3a2414,f7ecd0,c8902f n=2 size=36 / flecks c=1a120c n=26 far=6 r=1.2
Rene Magritte|G|fade c=5fa8e0,a8d4f4,dff0fa / clouds c=5fa8e000,ffffff al=.0 / things of=cloud,cloud c=ffffff,eef6fc,ffffff n=9 size=54 turn=.2 / things of=apple c=5fa83a,8fc85a,5a3a1c n=2 size=30 turn=.3 / outline c=#2a4a6a w=2
Max Ernst|K|wood c=3a4a34,8f8a5a w=6 up=1 / crack c=#1a2418 size=16 w=1.2 / clouds c=8f4a2f,3a6a5a,c9b46a size=14 al=.4 / things of=bird,moon c=1a2418,e8d8a0,8f4a2f n=3 size=36 / grain amt=.2
Meret Oppenheim|M|fill c=8f6a42 / fur c=a87a4a,6f4e2c,c89a64,4a3018 len=15 n=3
Remedios Varo|T|fade c=2a3a4a,c88a3a,8f5a2f,2a2430 wob=.9 / bars c=f0cc7a n=22 angle=90 w=1 jit=.06 al=.8 / shapes c=f0cc7a kind=ring n=5 size=30 / relief depth=12 / outline c=#e8b85a w=2 / glow b=6
Leonora Carrington|T|fade c=e8e0cc,b8c4b0,6f7a8a wob=.8 / things of=bird,moon,fern c=f7f2e0,8f3a34,3a4a4a n=9 size=36 out=1 / outline c=#3a3a34 w=2.4 wob=1.4 / canvas amt=.12
Frida Kahlo|M|made of=leaf,leafy,rose,poppy,butterfly,hexa c=3f8a3a,e0382a,f4b82a,1f5a3a,ee6a9a,2f6a8a gap=18 size=55 / ropes n=2 c=#e0382a w=1.4
Diego Rivera|M|fade c=c8784a,e0b07a,8f5a3a,5f7a5a wob=.6 / relief depth=30 amt=1.1 / things of=tulip,tulip c=f7f0dc,f0c84a,4f7a4a n=5 size=44 turn=.6 / outline c=#4a2a1a w=2 / grain amt=.12
Tarsila do Amaral|R|fat by=6 / edge amt=4 size=60 / fade c=3f9a4a,5fb85a,f0902a,f4b83a angle=90 / relief depth=34 amt=1 gloss=.15 / things of=sun c=f4c02a,f0702a,f4c02a n=1 size=40
Wifredo Lam|T|clouds c=2f7a7a,1f4a5a,c9b87a size=34 / strokes c=8fc0b0,1a2f3a,e8dcb0 dir=85 loose=.3 w=5 len=44 n=1 / things of=moon,eyeform,leaf c=1a2f3a,e8dcb0,c8582f n=6 size=30 / outline c=#141c20 w=3 wob=1.6
Joaquin Torres-Garcia|M|warp k=block a=18 / blocks c=c9b48a,b86a4a,e8dcc0,8f8a6a,5a6a70,d8a84a nx=4 ny=5 line=4 lc=#2a2018 / things of=fish,anchor,sun,key,building,star5 c=2a2018,e8dcc0,2a2018 n=14 size=26 turn=.2 / outline c=#2a2018 w=4 / canvas amt=.14
Constantin Brancusi|M|mirror c=5a3a10,f7d88a,c8902f,fff6d8,8f5a1a,e8b84a depth=30 wob=.3 / relief depth=34 gloss=.8 tight=20
Alberto Giacometti|H|thin by=4 / edge amt=5 size=8 / clouds c=4a4034,2a241e,7a6c56 size=10 / relief depth=8 bump=9 size=6 amt=1.3 gloss=.2
Henry Moore|M|fat by=5 / edge amt=3 size=60 / clouds c=5a6a50,7a8460,3f4a3a size=40 / relief depth=40 gloss=.5 tight=9 amt=1.1 / shapes c=1a1f18 kind=disc n=2 size=22
Barbara Hepworth|M|wood c=d8b88a,b8905a w=8 / relief depth=36 gloss=.2 / shapes c=f4f2ea kind=disc n=2 size=30 / bars c=b83a2a n=9 angle=70 w=1.1 jit=.5
Alexander Calder|G|wire c=#111111 w=2 / shapes c=d8261c,f4c02a,111111,1f4fae kind=leaf,disc,half n=9 size=26
Isamu Noguchi|R|edge amt=4 size=50 / fade c=f9f2dc,fbe8b8,f9f2dc / bands c=c9b88a w=9 gap=.88 g=#f9f2dc wob=8 al=.6 / relief depth=26 amt=.7 / outline c=#4a4c50 w=5 / glow b=8 al=.5
Georgia O'Keeffe|B|edge amt=5 size=50 / rings c=fbf6f0,f4c4c8,d87a90,8f2a4a,2a1424 w=9 wob=16 / soften b=2.4 keep=1 / relief depth=30 amt=.7
Edward Hopper|A|fade c=f4d88a,f4d88a,1f4a44,1f4a44 angle=25 step=1 / bands c=000000 w=8 gap=.88 g=#e8c878 al=.12 / blocks c=f7e6a8,1f3f3a,c8482f nx=2 ny=5 al=.35 / shadow c=#16302c d=9 solid=1
Tamara de Lempicka|H|planes c=1f7a5a,4fb08a,0f3a2c,c8ccd0,8f949a n=12 shade=2 / relief depth=18 fold=3 fw=14 gloss=.8 amt=1.2
Rufino Tamayo|M|clouds c=d8402f,b82f3a,e8784a size=30 / dots c=1a1210 r=2.4 gap=22 n=.7 / outline c=#3f8a4a w=7 / outline c=#f0e0b8 w=2 / grain amt=.4
Jacob Lawrence|G|planes c=c8342a,1f6a6a,5a3420,e8b03a,14181c,e8dcc4 n=10 shade=0 / bars c=5a3420 n=5 angle=90 w=5 even=1 al=.7 / outline c=#14181c w=1.6
Romare Bearden|K|cut across=1 w=3 at=.4,.72 tilt=-.05 / blocks c=2f5fa0,d8a03a,8f3a2a,e8dcc0,3a6a4a,1a1a1c nx=4 ny=5 jit=1.3 / dots c=f0e6d0 r=1.8 gap=9 grid=1 al=.7 / things of=moon,lips,record c=1a1a1c,e8b04a,b8382a n=6 size=38 / shadow d=3 al=.4
Jackson Pollock|A|fill c=d8c8a8 / fling c=111111,f7f4ec,8f9498 n=26 w=2.6 / fling c=111111,f7f4ec,c8902f n=7 w=2 out=1 / flecks c=111111,f7f4ec n=60 far=26 r=2.4
Willem de Kooning|P|fat by=3 / strokes c=f49a9a,f7d84a,f9f2e4,e0483a,8fb8c8,1a1a1a dir=any w=14 len=40 n=1.8 / impasto amt=.9 / smear d=14
Mark Rothko|A|fade c=6a1428,6a1428,e8602a,e8602a,3a1024,3a1024 wob=.1 / soften b=5 / clouds c=e8602a,6a1428 al=.25 size=20 / glow b=8 al=.5
Franz Kline|P|fat by=9 / edge amt=6 size=7 / fill c=0f0e0e / strokes c=2a2826,0f0e0e,3f3c38 dir=20 loose=.1 len=80 w=4 n=1.4 / flecks c=0f0e0e n=20 far=22 r=2
Barnett Newman|M|fill c=c8201a / bars c=f7efe4,1f3f8f n=2 angle=90 w=4 even=1 / canvas amt=.05
Clyfford Still|R|edge amt=9 size=12 / clouds c=141210,b83a1f,e8dcc4,141210,e0a02a size=44 hard=1 / impasto amt=1 / strokes c=141210,b83a1f flat=1 dir=85 w=9 len=24 n=.8
Helen Frankenthaler|R|edge amt=8 size=30 / clouds c=f0785a,5fa8d0,f7c0a8,4fae94,f4d88a size=54 / soften b=3 / canvas amt=.12
Joan Mitchell|P|edge amt=6 size=12 / fill c=f4f0ea / strokes c=1f4fc0,f0782a,b89ae0,2f7a4a,f4f0ea dir=any w=8 len=30 n=2 / impasto amt=.8 / drips c=1f4fc0,f0782a,b89ae0 n=6 len=34 w=1.6
Lee Krasner|R|fill c=f0e6d4 / things of=leafy,leaf c=5a3420,c82f7a,f0e6d4 n=16 size=52 / strokes c=5a3420,c82f7a dir=swirl scale=30 w=7 len=30 n=.7 / impasto amt=.6
Louise Nevelson|M|made of=square,ring,half,chess,square,key c=1c1b1d,2c2a2f,121113,3a383e gap=21 size=52 turn=.3 lc=rgba(120,120,130,.5) / impasto amt=1.4
Louise Bourgeois|B|fill c=e8b0a8 / canvas amt=.2 / relief depth=26 bump=3 size=20 / bars c=8f2a34 n=8 angle=35 w=1.6 jit=.4 / outline c=#8f2a34 w=2 wob=2 / scrawl c=2a1a1c n=6 w=2.4
Agnes Martin|G|bands c=f4dcd4,f7f2ea,d4e2ec,f7f2ea w=12 angle=0 / bands c=8f8a84 w=6 gap=.86 g=#f7f2ea al=.35 / outline c=#a8a29a w=1 wob=1 / grain amt=.06
Ad Reinhardt|A|blocks c=16161c,1c1414,141a16,121218 nx=3 ny=3 jit=0 / grain amt=.03
Josef Albers|M|fill c=c8301a / rings c=c8301a,e0541f,f07f2a,f7ab3a,fbd05a w=9
Anni Albers|G|blocks c=1a1816,c8a04a,e8dcc0,1a1816,8f3a2a nx=5 ny=10 jit=0 / canvas amt=.4 size=2 / hatch c=#e8dcc0 angle=0 gap=5 w=1 dark=.9 al=.6 / outline c=#1a1816 w=2
Yves Klein|M|edge amt=4 size=6 / fill c=0f2fc4 / clouds c=0f2fc4,0a1f94,2a4ae0 size=6 / relief depth=18 bump=12 size=6 amt=1.1 / flecks c=0f2fc4 n=50 far=12 r=1.2
Lucio Fontana|M|fill c=c81f1f / relief depth=16 amt=.4 / slash n=4 len=60 w=5 angle=82 / canvas amt=.05
Alberto Burri|K|clouds c=b8201a,e0402a,6a0f0c size=22 / crack c=#120808 size=30 w=4 / relief depth=12 bump=9 size=12 gloss=.8 tight=8 amt=1.2 / shapes c=120808 kind=disc n=3 size=26
Pierre Soulages|M|fill c=17171a / strokes c=1f1f23,0e0e10,3a3a40 dir=0 loose=.02 flat=1 len=90 w=4 n=3 / impasto amt=2 / relief depth=8 gloss=.4
Jean Dubuffet|R|edge amt=6 size=26 / cells c=f7f4ee,f7f4ee,d8261c,1f3fae size=24 line=3.4 lc=#101014 hatch=#1f3fae / outline c=#101014 w=4 wob=1.2
Francis Bacon|S|strokes c=e8a8a0,c86a6a,f4dcd4,6a5a68,b8404a dir=swirl scale=24 w=9 len=26 n=2 / smear d=30 / relief depth=18 / ring c=#e8762a w=1.6 gap=5
Lucian Freud|S|strokes c=e0b498,c88f70,f0d4bc,8f6450,a87c78,d8c4b0 dir=along flat=1 w=9 len=14 n=3 / impasto amt=1.2 / relief depth=24 bump=4
David Hockney|A|fade c=2fb8d8,4fd0e8,1f98c8 / curls c=f7fbfc n=12 size=16 w=2 turns=.7 / bands c=f7fbfc w=14 wave=7 len=14 gap=.86 g=#2fb8d8 al=.45 / shadow c=#f49ab0 d=7 solid=1
Bridget Riley|M|bands c=0c0c0c,f9f9f7 w=7 wave=13 len=18 angle=90
Victor Vasarely|M|dots c=f0802a,f7b83a r=6 gap=13 grid=1 grow=26 / flats c=1f3fae d=0 mode=destination-over / relief depth=34 amt=.9
Robert Rauschenberg|K|blocks c=c8bca8,8f3a34,5f7a94,e8dcc4,3a3a3a,c99a3a nx=3 ny=5 jit=1.2 / dots c=1a1a1a r=1 gap=3.6 grid=1 al=.4 / strokes c=f4f0e6,8f3a34,1a1a1a dir=any w=10 len=30 n=.5 / drips c=f4f0e6,8f3a34 n=5 len=34 / grain amt=.2
Jasper Johns|K|strokes c=d8382a,f0c02a,1f4fae dir=45 loose=.05 flat=1 w=6 len=34 n=1 / hatch c=#f0c02a angle=45 gap=9 w=4 dark=.9 / hatch c=#d8382a angle=-45 gap=11 w=4 dark=.9 / impasto amt=.8 / relief depth=10 bump=3 gloss=.3
Roy Lichtenstein|A|fill c=f9f6ec / dots c=e02a24 r=2.6 gap=8 grid=1 hex=1 / shapes c=f8d21f kind=bar n=2 size=50 / outline c=#0c0c0c w=5 / shadow c=#1f4fc0 d=7 solid=1
Andy Warhol|B|flats c=ff4fa0,b8e02a,ff8a1f d=9 / things of=poppy,daisy c=ffd81f,ff4fa0,111111 n=6 size=44 / hatch c=#111111 angle=80 gap=5 w=2.4 dark=.3 / outline c=#111111 w=3 wob=2.4 / grain amt=.1
Claes Oldenburg|M|fat by=8 / edge amt=4 size=50 / bands c=e8402a,f7ecd0,f4c02a,5f9a3a w=26 angle=0 wob=20 / relief depth=40 gloss=.8 tight=10 amt=1.2
James Rosenquist|S|bands c=f4702a,f7c8b8,c8ccd4,e0284a,3f8fd0 w=30 angle=65 / mirror c=3f8fd0,f7f7f4,e0284a,f4c8a8,8f949c depth=16 wob=1.4 / soften b=1 keep=1
Marisol|K|wood c=c9a878,9a7444 w=6 up=1 / shapes c=e87a90,4f8fae,f0c84a kind=box,half n=4 size=36 / things of=lips,eyeform c=c8302a,f7f0e0,2a1c10 n=3 size=30 turn=.3 / outline c=#4a3018 w=2.4 / relief depth=10
Niki de Saint Phalle|R|fat by=6 / cells c=f04a90,f8d02a,2f8fd8,3fb86a,f7f4ec,f0702a size=24 line=2.4 lc=#101010 / dots c=f7f4ec,f04a90 r=3 gap=20 / things of=heart c=e0282a,f7f4ec,e0282a n=3 size=26 / relief depth=26 gloss=.6 / outline c=#101010 w=3
Yayoi Kusama|M|fat by=5 / fill c=f4c41f / dots c=101010 r=6.4 gap=14 grid=1 hex=1 grow=22 / relief depth=34 gloss=.4 amt=.8
Eva Hesse|R|edge amt=5 size=16 / clouds c=e0c894,c8a464,f0e2bc size=20 / relief depth=26 bump=5 size=12 gloss=.7 tight=6 / drips c=b89454,d8bc80 n=9 len=48 w=1.4
Donald Judd|M|bands c=d8301f,d8301f,c8ccd0 w=16 angle=0 gap=.24 g=#1a1c1f / relief depth=8 gloss=.6
Dan Flavin|A|neon c=ff5fae,4fb8ff,7fff9a w=6 gap=14
Sol LeWitt|G|bands c=e02a2a,f4c81f,1f5fd0,2f9a4a,f07a1f,7a3fb0 w=9 wob=46 / outline c=#f9f9f7 w=3 / ring c=#141414 w=1.6
Frank Stella|G|arcs c=ff4f7a,ffb01f,2fd0a0,2f6fff,ff7a2a,f7f07a w=15 n=1 gap=.1 g=#f4ead4
Carmen Herrera|M|fade c=0f8a4a,0f8a4a,f9f9f6,f9f9f6 angle=38 step=1 / outline c=#0f8a4a w=2.4
Lygia Clark|G|planes c=c4c8cc,9aa0a6,dfe2e4,7a8086 n=8 shade=1.4 line=1.4 lc=#3a3e42 / relief depth=6 gloss=.4
Helio Oiticica|M|planes c=f07a1f,f7a82a,f9cc3a,e85a1a n=7 shade=.5 / shadow c=#a83a10 d=8 solid=1 / canvas amt=.08
Alma Thomas|M|fill c=f7f2e6 / dots c=e0302a,f07a2a,f4c02a,3f9a4a,2f6fc0,7a4fb0 r=4.6 gap=9 grid=1 vary=.4 / edge amt=1 size=6 / impasto amt=.4
Sam Gilliam|S|edge amt=5 size=26 / clouds c=e0407a,f4a02a,3f8fd0,5fb86a,8f4fc0,f7e06a size=26 / relief depth=20 fold=9 fw=13 amt=1.2 / canvas amt=.1
Faith Ringgold|K|blocks c=c8342a,2f5fa0,f0c04a,3f8a5a,f4e8d0,8f4f8a nx=4 ny=6 jit=.1 / dots c=f4e8d0 r=2 gap=11 grid=1 al=.8 / outline c=#f4e8d0 w=6 / outline c=#2a1c2a w=2 / relief depth=8 bump=2 size=18 / canvas amt=.14
Nam June Paik|M|blocks c=f4f4f4,f0e02a,2fd0e0,3fc84a,e040c0,e8302a,2f3fd0 nx=5 ny=5 jit=.1 line=3 lc=#141418 / bands c=000000 w=4 gap=.5 g=#ffffff al=.12 / relief depth=8 gloss=.6 / outline c=#2a2a30 w=5 / glow b=7
Jean-Michel Basquiat|P|fat by=2 / blocks c=1a1a1a,e8b82a,3f7fb8,d8402a,efe6d0 nx=3 ny=4 jit=1.4 / scrawl c=efe6d0,111111,d8402a n=14 w=2.4 size=18 / things of=crown c=e8b82a,111111,e8b82a n=0 size=30 / outline c=#111111 w=3.4 wob=2.4 / drips c=1a1a1a,d8402a n=3 len=20
Keith Haring|R|fill c=f0382a / outline c=#0c0c0c w=7 / ticks c=#0c0c0c n=14 w=4 / scrawl c=0c0c0c n=0
Oskar Schlemmer|G|bands c=d8302a,f0ece0,1f4f9a,f0c02a w=13 angle=0 / relief depth=26 gloss=.3 amt=1.1 / shapes c=c8ccd0,f0c02a kind=disc,ring n=4 size=28 / outline c=#141414 w=1.6
Zaha Hadid|G|edge amt=3 size=70 / fill c=f4f5f6 / rings c=f4f5f6,f4f5f6,17181a w=8 wob=20 / relief depth=26 gloss=.7 tight=18
Wayne Thiebaud|M|bands c=f9ecd8,f4a8b8,f9ecd8,c8783a w=22 angle=0 / relief depth=18 bump=4 size=16 gloss=.4 / impasto amt=.6 / outline c=#f07a3a w=1.6 / shadow c=#5f7fc8 d=8 solid=1
El Anatsui|M|warp k=melt a=18 / made of=square,dot,tri c=d8a02a,c8301f,1a1614,e8c45a,b88420,8f1f16 gap=11 size=19 turn=.5 in=1 / relief depth=14 fold=6 fw=16 gloss=.5
Anish Kapoor|M|mirror c=2a0206,8f0a14,f04a4a,5a0408,c81420 depth=34 wob=.3 / relief depth=38 gloss=.9 tight=24
Olafur Eliasson|G|bands c=ff4f4f,ffb03a,f7f05a,5fe08a,4fb8ff,8f6fff w=16 angle=50 / soften b=5 keep=1 / relief depth=16 gloss=.8 / glow b=16
Yoshitomo Nara|K|wood c=d8bc90,b8945f w=7 / shapes c=f4b8c4,a8d4c8,f7eebc,b8c8e8 kind=box n=8 size=36 al=.8 / bars c=8f6a3a n=3 angle=88 w=1.6 even=1 / outline c=#5a4028 w=2 wob=1.6 / relief depth=6
Takashi Murakami|M|made of=mushroom,cloud,eyeform,mushroom c=ff5fa0,fffdf4,2f2f4a,6fd0f4,ffe04a,8fe08a gap=23 size=58 turn=.8
Damien Hirst|M|made of=butterfly,butterfly,moth c=1f7fd0,f0902a,101010,e0409a,f7d02a,2fae7a gap=23 size=55 turn=6
Jeff Koons|M|fat by=5 / mirror c=5a0838,ff4fae,ffd4ec,c81f80,fff4fa,8f0f58 depth=26 wob=.7 / relief depth=32 gloss=1 tight=18
Kara Walker|M|fill c=0c0b0b / things of=leafy,bird,sprig,fern c=0c0b0b,0c0b0b,0c0b0b n=16 size=54 out=1
Julie Mehretu|G|fill c=f2efe8 / bars c=8f8f94 n=24 angle=30 w=1 jit=2 / strokes c=141416 dir=swirl scale=60 w=3 len=46 n=.22 / shapes c=f0502a,2f7fd0,f4c02a,141416 kind=wedge,arc,tri n=14 size=26 / outline c=#141416 w=1.6 / flecks c=141416 n=40 far=22 r=1.4
Ai Weiwei|K|wood c=3a2014,7a4a2c w=6 / blocks c=3a2014,5a3420,7a4a2c nx=2 ny=6 jit=.8 line=1.6 lc=#160b06 al=.5 / relief depth=10 gloss=.4 / dots c=d8d4c8 r=2 gap=16 n=.7 / outline c=#1f1009 w=2
#weird
Oil slick|M|warp k=ripple a=10 / mirror c=1a1030,3f2f9a,1fb0a8,f4d03a,e0409a,2a1a5a,3fd0c0 depth=30 wob=1.1 / relief depth=26 gloss=.7 tight=16
Liquid gold|M|warp k=melt a=40 / mirror c=5a3206,f7d060,b8741a,fff4c4,8f5210,f0b83a depth=26 wob=.6 / relief depth=28 gloss=.9 tight=18
Mercury|R|fat by=8 / warp k=ripple a=15 / mirror c=2a2e34,e8ecf0,7a828c,ffffff,3a4048,b8c0c8 depth=24 wob=.7 / relief depth=26 gloss=1 tight=20
Stained glass|M|cells c=c8202f,1f5fc0,f4b82a,2f9a5a,7f3fb0,f07a2a,8fd0f0 size=32 line=4.4 lc=#15151a / relief depth=8 gloss=.5 / outline c=#15151a w=5 / glow b=6 al=.4
Broken signal|A|warp k=tear a=20 len=13 / bands c=ff2f6a,2fe0ff,f7f7f7,1a1a24 w=6 angle=0 wob=5 / shapes c=ff2f6a,2fe0ff,f7f7f7 kind=box n=14 size=16 / shadow c=#2fe0ff d=5 y=0 / shadow c=#ff2f6a d=5 x=-1 y=0
Melting crayons|M|warp k=melt a=50 / bands c=e8302a,f7a020,f7e02a,3fae4a,2f6fd0,8f3fb0 w=17 angle=90 wob=8 / relief depth=18 gloss=.6 / drips c=e8302a,f7a020,3fae4a,2f6fd0,8f3fb0 n=8 len=50 w=5
Disco ball|M|warp k=pinch a=20 / blocks c=e8eef4,8f9cac,ffffff,5a6878,c0ccd8,ffc0e8,a0f0ff nx=14 ny=16 jit=0 line=1.2 lc=#3a4450 / relief depth=36 gloss=.9 tight=10
Zebra|M|bands c=101010,f7f5ef w=10 angle=20 wob=60 / fur c=101010,f7f5ef len=8 n=.7 / relief depth=26 amt=.8
Leopard|M|fill c=e0a050 / cells c=e0a050,d8944a,c07a34 size=19 line=4 lc=#2a1a10 / fur c=e0a050,b8783a len=8 n=.8 / relief depth=26 amt=.8
Kisses|M|made of=lips c=d8203a,e84a6a,b81428,f07a9a gap=22 size=46 turn=2
Loose keys|M|made of=key c=c8a04a,b8bcc4,8f6a2a,e0c070,7a7e86 gap=17 size=48 turn=6
Sneaker pile|M|made of=sneaker c=e8402a,f7f5ef,2f6fd0,1a1a1e,f4c02a,3fae6a gap=21 size=52 turn=2.4
Record crate|M|made of=record,cassette c=15151a,e8402a,f4c02a,2f6fd0,f7f0e0 gap=21 size=48 turn=3
Casino|M|made of=spade,heart,club,diamond,dice c=15151a,d8202f,f9f7f0 gap=20 size=44 turn=1.4
Pill bottle|M|made of=pill c=f07a9a,f7f7f7,5fb8e0,f4d04a,8fd08a gap=16 size=42 turn=6
Hot dog stand|M|made of=hotdog,pretzel,cup,ticket c=e0a050,c8402a,f4c84a,f7efe0 gap=21 size=50 turn=1.6
Pigeon riot|M|made of=pigeon c=7a828c,b8c0c8,4a5058,8f7ab0,e8ecf0 gap=20 size=52 turn=.8
Umbrella crowd|M|made of=umbrella c=e8402a,2f6fd0,f4c02a,15151a,f7f0e0,3fae8a gap=20 size=50 turn=.8 stack=1
`;
const val=v=>/^-?[\d.]+$/.test(v)?+v:v.includes(',')&&/^[\d.,]+$/.test(v)&&!/^[\da-f]{6},/.test(v)?v.split(',').map(Number):v;
export const OPS=s=>s.split(' / ').map(p=>{const[k,...r]=p.trim().split(/\s+/);return[k,Object.fromEntries(r.map(x=>{const i=x.indexOf('='),n=x.slice(0,i);let v=x.slice(i+1);if(['c','lc','g','hatch'].includes(n)){v=v.split(',').map(c=>'#'+c.replace('#','').slice(0,6));return[n,v.length>1||['fade','clouds','bands','rings','arcs','blocks','planes','cells','dots','strokes','flats','mirror','wood','marble','drips','fling','flecks','fur','neon','bars','shapes','curls','scrawl','things','made'].includes(k)&&n==='c'?v:v[0]]}if(n==='of'||n==='kind')return[n,v.split(',')];if(n==='at')return[n,v.split(',').map(Number)];return[n,val(v)]}))]});
let set='';export const ARTISTS=RAW.trim().split('\n').flatMap(l=>{if(l[0]==='#'){set=l.slice(1);return[]}const[name,face,ops]=l.split('|');return[{name,id:(set==='weird'?'':'after-')+name.toLowerCase().replace(/ /g,'-').replace(/'/g,''),face:FACE[face],set,ops:[...(BEND[name]?OPS(BEND[name]):[]),...OPS(ops)].filter(([k,o])=>o.al!==0&&o.n!==0&&!(k==='cut'&&!o.w))}]});
