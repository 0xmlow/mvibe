"""Draw the artist fonts from web/artists.js with web/painters.js. python tools/artistfonts.py [names or part/parts] ; needs the lab running on port 8950."""
import sys,os,json,base64,asyncio
from playwright.async_api import async_playwright
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','web')
JS=r'''async A=>{const{paint}=await import('/painters.js'),{ARTISTS}=await import('/artists.js'),a=ARTISTS.find(x=>x.id===A.id),fonts=await(await fetch('/fonts.json')).json(),f=fonts.find(x=>x.name===a.face);
if(!f)throw Error('no face '+a.face);const F='lf'+f.name.replace(/\W/g,'');if(![...document.fonts].some(x=>x.family===F)){const t=new FontFace(F,`url("/fonts/${f.file}")`);await t.load();document.fonts.add(t)}
const CAP=200,m=document.createElement('canvas').getContext('2d',{willReadFrequently:true});m.font=`400px ${F}`;const size=400*CAP/m.measureText('H').actualBoundingBoxAscent,G={},P=[];let X=0,H=0,n=0;
for(const c of A.chars){m.font=`${size}px ${F}`;const q=m.measureText(c),l=q.actualBoundingBoxLeft,w=Math.ceil(l+q.actualBoundingBoxRight),up=Math.ceil(q.actualBoundingBoxAscent),h=Math.ceil(up+q.actualBoundingBoxDescent);if(w<3||h<3)continue;
const s=document.createElement('canvas');s.width=w+2;s.height=h+2;const x=s.getContext('2d',{willReadFrequently:true});x.font=m.font;x.fillStyle='#000';x.fillText(c,l+1,up+1);const{pic,pad}=await paint(s,a.ops,++n+a.name.length*50),d=pic.getContext('2d').getImageData(0,0,pic.width,pic.height).data;let x0=1e9,y0=1e9,x1=0,y1=0;for(let i=3,j=0;i<d.length;i+=4,j++)if(d[i]>24){const p=j%pic.width,r=j/pic.width|0;if(p<x0)x0=p;if(p>x1)x1=p;if(r<y0)y0=r;if(r>y1)y1=r}
if(x1<x0)continue;const W=x1-x0+1,K=y1-y0+1;G[c]=[X,W,K,y1+1-pad-1-up];P.push([pic,x0,y0,W,K,X]);X+=W+4;H=Math.max(H,K)}
const o=document.createElement('canvas');o.width=X;o.height=H;const z=o.getContext('2d');for(const[p,a,b,w,h,x]of P)z.drawImage(p,a,b,w,h,x,0,w,h);return{meta:{name:(a.set==='weird'?'':'After ')+a.name,cap:CAP,g:G},pic:o.toDataURL('image/webp',.8)}}'''
CH='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?&.$#'
async def main(args):
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome');pg=await b.new_page();await pg.goto('http://localhost:8950/style.css')
        ids=await pg.evaluate("async()=>(await import('/artists.js')).ARTISTS.map(a=>a.id)")
        if args and '/' in args[0]: i,n=map(int,args[0].split('/'));ids=ids[i::n]
        elif args: ids=[i for i in ids if any(a in i for a in args)]
        for i in ids:
            if not args or '/' in args[0]:
                if os.path.exists(f'{W}/glyphs/{i}.json') and '--again' not in args: continue
            try: r=await pg.evaluate(JS,{'id':i,'chars':CH})
            except Exception as e: print('FAILED',i,str(e)[:200]);continue
            open(f'{W}/glyphs/{i}.webp','wb').write(base64.b64decode(r['pic'].split(',')[1]));json.dump(r['meta'],open(f'{W}/glyphs/{i}.json','w'),separators=(',',':'))
        await b.close()
asyncio.run(main(sys.argv[1:]))
