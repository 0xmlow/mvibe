"""Draw the lab's own material clip art. python tools/clipart.py out_folder [part parts]; needs the lab running on port 8950."""
import sys,os,json,base64,asyncio
from playwright.async_api import async_playwright
async def main(o,i=0,n=1):
    os.makedirs(o,exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome');pg=await b.new_page();await pg.goto('http://localhost:8950/style.css');N=await pg.evaluate("async()=>(await import('/clipmake.js')).JOBS.length");L=[]
        for j in range(int(i),N,int(n)):
            try: r=await pg.evaluate("async j=>(await import('/clipmake.js')).clip(j)",j)
            except Exception as e: print(j,str(e)[:150]);continue
            open(f"{o}/{r['file']}",'wb').write(base64.b64decode(r.pop('pic').split(',')[1]));L.append(r)
        json.dump(L,open(f'{o}/part{i}.json','w'));print(N,len(L));await b.close()
asyncio.run(main(*sys.argv[1:]))
