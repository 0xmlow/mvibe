"""Rebuild web/glyphs.json and the small previews after adding an object font. python tools/glyphindex.py"""
import re
import json,os,glob,sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','web','glyphs')
import unicodedata
def slug(n): return n.lower().replace(' ','-').replace("'",'')
T=open(G+'/../artists.js').read();RAW=T[T.index('const RAW=`'):];M,N=[re.findall(r'^([^|#\n]+)\|',RAW.split('#masters')[1].split('#weird')[0].split('#moderns')[i],re.M) for i in(0,1)]
A={('after-'+slug(n)):('100 masters' if n in M else '100 moderns') for n in M+N}
FOOD='ketchup mustard spaghetti pretzel donut pizza bagel gummy bubble-gum bacon fried-egg sushi swiss-cheese melting-cheese burger watermelon banana broccoli avocado popcorn waffle jelly whipped-cream ice-cream lollipop liquorice cereal gingerbread sprinkles chocolate tacos noodle-box oysters lobster hot-dog-stand'.split()
ALIVE='moss flowers cactus venus-trap bonsai thorns autumn-leaves beetles butterflies ants bees-and-honey spider-web feathers pigeons cats dachshunds flamingos goldfish-bags dinosaurs dragon-scales octopus-arms worms snakes fur-monster coral-reef barnacles mushrooms topiary-animals zebra leopard pigeon-riot'.split()
BODY='bones teeth eyeballs hair skeleton-hands hands tattooed-arms lips zombie-flesh mummy ghosts haunted-wood pumpkins gargoyle medieval-monsters clowns puppets kisses x-ray porcelain-dolls plush-toys robots'.split()
CITY='subway-tile bricks water-towers subway-cars taxi-cabs fire-hydrants manhole road-signs asphalt scaffolding skyscrapers fire-escape graffiti-wildstyle spray-paint marquee neon caution-tape trash-bags pipes tyres barbed-wire'.split()
FORCE='ice lava lightning smoke fire fireworks galaxy water-splash bubbles snowman icicles sand-castle slime lava-lamp oil-slick liquid-gold mercury magnet-dust crystals meteorite hologram broken-signal eroded-stone mercury liquid-gold oil-slick'.split()
def kind(i): return A.get(i) or next((k for k,l in (('Food',FOOD),('Alive',ALIVE),('Bodies and monsters',BODY),('City',CITY),('Forces of nature',FORCE)) if i in l),'Things')
def one(f):
    i=os.path.basename(f)[:-5];m=json.load(open(f));P=Image.open(f[:-5]+'.webp').convert('RGBA');g=m['g'];x=0;H=m['cap']*1.35;S=Image.new('RGBA',(int(m['cap']*7),int(H*1.12)))
    for c in 'ART':
        if c not in g: continue
        a,w,h,d=g[c];p=P.crop((a,0,a+w,h));y=int(m['cap']*1.12+d-h);S.alpha_composite(p,(min(x,S.width-1),max(0,y))) if x+w<=S.width else S.paste(p,(x,max(0,y)),p);x+=w+int(m['cap']*.05)
    S=S.crop(S.getbbox());S.thumbnail((240,96),Image.LANCZOS);S.save(f'{G}/t/{i}.webp',quality=80);return {'id':i,'name':m['name'],'set':kind(i),**({'missing':[c for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?&.$#' if c not in g]} if len(g)<42 else {})}
if __name__=='__main__':
    os.makedirs(G+'/t',exist_ok=True);F=sorted(f for f in glob.glob(G+'/*.json') if os.path.exists(f[:-5]+'.webp'))
    with ProcessPoolExecutor(5) as e: R=list(e.map(one,F))
    O=['Food','Things','Alive','Bodies and monsters','City','Forces of nature','100 masters','100 moderns'];R.sort(key=lambda r:(O.index(r['set']),r['name']));json.dump(R,open(G+'/../glyphs.json','w'),separators=(',',':'),ensure_ascii=False)
    import collections;print(len(R),collections.Counter(r['set'] for r in R),[ (r['id'],r['missing']) for r in R if r.get('missing')])
