"""Draws each object font's own name in that font, for the font menu. Run with the lab open on port 8950: python tools/fontnames.py"""
import asyncio, base64, json, os, sys
from pathlib import Path
from playwright.async_api import async_playwright
W = Path(__file__).resolve().parent.parent / "web"
OUT = W / "glyphs" / "n"


async def main():
    OUT.mkdir(exist_ok=True)
    todo = [f for f in json.loads((W / "glyphs.json").read_text()) if "--all" in sys.argv or not (OUT / f"{f['id']}.webp").exists()]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome")

        async def worker():
            g = await b.new_page()
            await g.goto("http://localhost:8950/logo.png")
            while todo:
                f = todo.pop()
                d = await g.evaluate("""async f=>{const{words}=await import('/objects.js');const c=await words({font:f.id,text:f.name.replace(/^After /,''),spacing:0,seed:1},1400);
                  const h=84,k=Math.min(h/c.height,620/c.width),o=document.createElement('canvas');o.width=c.width*k;o.height=c.height*k;const x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,o.width,o.height);return o.toDataURL('image/webp',.8)}""", f)
                (OUT / f"{f['id']}.webp").write_bytes(base64.b64decode(d.split(",")[1]))
        await asyncio.gather(*[worker() for _ in range(5)])
    print(len(list(OUT.glob("*.webp"))), "names", flush=True)
    os._exit(0)

asyncio.run(main())
