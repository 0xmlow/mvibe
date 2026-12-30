"""Little pictures for the preset menu, nine to one Gemini picture (about 5 cents a sheet). Needs a Google sign in.
LAB_GEMINI=project LAB_GCP_TOKEN=$(gcloud auth print-access-token) python tools/stylepics.py [how many sheets]"""
import asyncio, io, os, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "server"))
import find
from PIL import Image
OUT = ROOT / "web" / "styles"


async def sheet(ps, gate):
    async with gate:
        rows = []
        for i, p in enumerate(ps):
            t = p["say"]
            for k, v in p["start"].items():
                t = t.replace("{" + k + "}", f'"{v}"' if k in find.QUOTED else v)
            rows.append(f"{i + 1}. (row {i // 3 + 1}, column {i % 3 + 1}) On {find.STYLES['grounds'][p['ground']].split(',')[0]}: {t}.")
        prompt = ("A contact sheet of nine separate square streetwear graphics in an exact grid of 3 columns and 3 rows. All nine cells are the same size and touch each other with no gaps, no lines and no numbers. "
                  "Each cell has its own flat background and one design, centred, filling about three quarters of its cell, never touching the cell edges. Crisp flat screen print style unless the material says otherwise. Spell every quoted word exactly. No shirts, no brand names.\n" + "\n".join(rows))
        body, _ = find.request_for({"task": "make", "prompt": prompt[:4000], "size": "2K", "shape": "1:1"})
        body["contents"][0]["parts"][-1]["text"] = prompt
        try:
            for go in range(4):
                try:
                    pics, usd = await find.ask(body)
                    break
                except find.Bad as e:
                    if go == 3 or "busy" not in str(e):
                        raise
                    await asyncio.sleep(20 * (go + 1))
            im = Image.open(io.BytesIO(pics[0])).convert("RGB")
        except Exception as e:
            print("missed", ps[0]["id"], e, flush=True)
            return 0
        w, h = im.width / 3, im.height / 3
        for i, p in enumerate(ps):
            x, y = i % 3 * w, i // 3 * h
            im.crop((round(x + 5), round(y + 5), round(x + w - 5), round(y + h - 5))).resize((420, 420), Image.LANCZOS).save(OUT / f"{p['id']}.webp", "WEBP", quality=82)
        return usd


async def main():
    OUT.mkdir(exist_ok=True)
    todo = [p for p in find.STYLES["presets"] if not (OUT / f"{p['id']}.webp").exists()]
    groups = [todo[i:i + 9] for i in range(0, len(todo), 9)]
    if len(sys.argv) > 1:
        groups = groups[:int(sys.argv[1])]
    gate = asyncio.Semaphore(2)
    paid = sum(await asyncio.gather(*[sheet(g, gate) for g in groups]))
    print(len(list(OUT.glob("*.webp"))), f"pictures, ${paid:.2f}", flush=True)

asyncio.run(main())
