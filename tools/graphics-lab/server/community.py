"""Designs shared by the people who use the lab. MLow looks at each one before it goes up.

Why anybody would: a maker earns AI pictures when a design goes up and again each time a new person makes something with it,
and people who join from the design's own page count as friends the maker brought. All of it is counted once per person.
Finished ones can go into the project itself:
  python community.py review | approve ID | stop ID "why" | export ../community
"""
import asyncio, base64, html, json, re, secrets, sys, time
from pathlib import Path

from starlette.responses import HTMLResponse, JSONResponse, Response
from starlette.routing import Route

import agent, gate, market, members as M, shelf_check
from find import Bad

PASSED, USE, DAY, ALL = 5, 1, 10, 200      # AI pictures: when one goes up, for each new person who uses it, most in a day, most ever
PAID, WAIT, REGULAR = 10, 3, 25            # designs that earn PASSED; designs one person may have waiting; people that open every extra
ID = r"[0-9a-f]{16}"
OPEN = re.compile(rf"/p/{ID}(\.webp)?")
FOLDER = Path(__file__).resolve().parent.parent / "community"
MLOW = "MLow"
off = M.off


def _files():
    out = {}
    for p in sorted(FOLDER.glob("*.json")):
        try:
            d = shelf_check.file(p.read_text())
            out[d["id"]] = d
        except (ValueError, KeyError) as e:
            print("shared design left out:", p.name, e, file=sys.stderr)
    return out


REPO = _files()                            # designs that came with the project


def get(i):
    r = M.read("cs/" + i) if re.fullmatch(ID, str(i or "")) else None
    if not r and i in REPO:
        d = REPO[i]
        o = (M.read("c/" + d["code"]) or {}).get("id") if d["code"] else None
        r = {**d, "owner": o, "state": "live", "at": 0, "users": [], "repo": True}
    return r


def brief(r):
    return {"id": r["id"], "name": r["name"], "about": r["about"], "by": r["by"], "uses": len(r["users"]), "state": r["state"], "at": r["at"], **({"why": r["why"]} if r.get("why") else {})}


def keep(r):
    """Keeps the public list and the waiting list in step."""
    def one(name, there):
        def up(d):
            d = {k: v for k, v in (d or {}).items() if k != r["id"]}
            return {**d, r["id"]: brief(r)} if there else d
        M.change(name, up)
    one("shelf", r["state"] == "live")
    one("shelfwait", r["state"] == "waiting")


def live():
    d = {**{i: brief(get(i)) for i in REPO}, **(M.read("shelf") or {})}
    return sorted((v for v in d.values() if v["state"] == "live"), key=lambda v: (-v["uses"], -v["at"]))


def mine(i):
    return [r for r in (M.read("cs/" + n) for n in (M.read("cm/" + i) or {"ids": []})["ids"]) if r and r["state"] != "gone"]


def pay(owner, n, why):
    """Pays a maker, inside the daily and lifetime limits."""
    def up(p):
        if not p:
            return None
        s = p.get("shelf") or {"day": "", "today": 0, "all": 0, "passed": 0, "uses": 0}
        s = s if s["day"] == M.today() else {**s, "day": M.today(), "today": 0}
        s = {**s, why: s[why] + 1}
        if why == "passed":
            got = n if s["passed"] <= PAID else 0
        else:
            got = max(0, min(n, DAY - s["today"], ALL - s["all"]))
            s |= {"today": s["today"] + got, "all": s["all"] + got}
        return {**p, "shelf": s, "pics": p["pics"] + got}
    return M.change("p/" + owner, up)


def used(i, me):
    """Somebody finished something that began as this design. Each person counts once, and nobody counts for themselves."""
    r, p, new = get(i), M.read("p/" + me), []
    if not r or r["state"] != "live" or r["owner"] == me or not p or not p["real"]:
        return False

    def up(x):
        new.clear()
        x = x or r
        if me in x["users"]:
            return None
        new.append(1)
        return {**x, "users": [*x["users"], me]}
    r = M.change("cs/" + i, up)
    if not new:
        return False
    keep(r)
    if r["owner"]:
        pay(r["owner"], USE, "uses")
    return True


def move(i, state, why=""):
    first = []

    def up(x):
        first.clear()
        if not x or x["state"] == "gone":
            raise Bad("No such design")
        if state == "live" and not x.get("passed"):
            first.append(1)
        return {**x, "state": state, "why": why[:200], "passed": x.get("passed") or state == "live"}
    r = M.change("cs/" + i, up)
    keep(r)
    if first and r["owner"]:
        pay(r["owner"], PASSED, "passed")
    return r


def expand(s, pick="community"):
    """make {"community": ID} becomes the design itself, with any new words on top."""
    i = s.pop(pick, None)
    if i is None:
        return s, None
    r = get(i) or next((get(v["id"]) for v in live() if v["name"].lower() == str(i).lower()), None)
    if not r or r["state"] != "live":
        raise Bad(f'No shared design called "{str(i)[:60]}". Try list with kind "community".')
    return {**s, "board": r["board"], "name": s.get("name") or r["name"]}, r["id"]


def find_(q="", limit=60):
    w = str(q).lower().split()
    L = [v for v in live() if all(x in (v["name"] + " " + v["about"] + " " + v["by"]).lower() for x in w)]
    return {"kind": "community", "found": len(L), "items": [{"id": v["id"], "name": v["name"], "for": v["about"], "by": v["by"], "used_by": v["uses"]} for v in L[:max(1, min(200, int(limit or 60)))]]}


async def picture(board):
    """Drawn here, not taken on trust, so a design that will not open never gets up."""
    r = await agent.browser.job({"do": "make", "member": True, "board": board, "format": "webp", "scale": max(.25, min(1, 700 / max(board["w"], board["h"])))})
    b, _, _ = await off(market.picture, r["files"][0]["data"], 6_000_000, "WEBP", 700)
    return b


def near(fn):
    """The lab's own pages, already past the gate. A member is a member; whoever holds the password is MLow."""
    async def wrap(request):
        try:
            me = request.scope.get("member") or ""
            r = await fn(request, me)
            return r if isinstance(r, Response) else JSONResponse(r, headers={"cache-control": "no-store"})
        except (Bad, ValueError, TypeError, KeyError) as e:
            return JSONResponse({"error": str(e) if isinstance(e, (Bad, ValueError)) and not isinstance(e, json.JSONDecodeError) else "That could not be read"}, 400)
        except RuntimeError as e:
            return JSONResponse({"error": str(e)}, 503)
    return wrap


@near
async def shelf(request, me):
    if request.method == "GET":
        p = await off(M.read, "p/" + me) if me else None
        own = await off(mine, me or MLOW)
        s = (p or {}).get("shelf") or {}
        return {"live": await off(live), "mine": [{**brief(r), "link": f"{M.SITE}/p/{r['id']}"} for r in own], "desk": not me, "wait": list((await off(M.read, "shelfwait") or {}).values()) if not me else [],
                "rules": {"passed": PASSED, "use": USE, "day": DAY, "regular": REGULAR, "friend": M.BONUS}, "uses": s.get("uses", 0),
                "done": {"made": bool(p and p["made"]), "shared": bool(own), "brought": bool(p and p["friends"])}, "pays": {"made": f"Whoever invited you gets {M.BONUS} pictures, and so do you" if p and p["by"] else "Free, as many as you like", "shared": f"{PASSED} AI pictures when it goes up", "brought": f"{M.BONUS} AI pictures each"}}
    d = await M.body(request, 1024 * 1024)
    if d.get("yes") is not True:
        raise Bad("Tick the box to say you made this")
    c = await off(shelf_check.fit, d)
    if me:
        M.slow("shelf", me, 10, 86400)
        if sum(r["state"] == "waiting" for r in await off(mine, me)) >= WAIT:
            raise Bad(f"You have {WAIT} waiting already. Give MLow a moment.")
    pic, i = await picture(c["board"]), secrets.token_hex(8)
    p = await off(M.read, "p/" + me) if me else None
    r = {**c, "id": i, "owner": me or None, "by": p["name"] if p else MLOW, "state": "waiting" if me else "live", "at": int(time.time()), "users": [], "passed": not me}
    await off(market.put, f"shelf-{i}.webp", pic, "image/webp")
    await off(M.change, "cs/" + i, lambda _: r)
    await off(M.change, "cm/" + (me or MLOW), lambda x: {"ids": [*(x or {"ids": []})["ids"], i]})
    await off(keep, r)
    return brief(r)


@near
async def one(request, me):
    r = await off(get, request.path_params["id"])
    if not r or r["state"] == "gone" or r["state"] != "live" and me and r["owner"] != me:
        raise Bad("No such design")
    if request.method == "GET":
        return {**brief(r), "board": r["board"]}
    d = await M.body(request, 4096)
    if d.get("what") == "drop" and (r["owner"] or "") == me:
        return brief(await off(move, r["id"], "gone"))
    if me or d.get("what") not in ("pass", "stop"):
        raise Bad("That could not be changed")
    return brief(await off(move, r["id"], "live" if d["what"] == "pass" else "stopped", shelf_check.words(d.get("why"), 0, 200, "Why")))


async def image(i):
    b = await off(market.get, f"shelf-{i}.webp")
    if not b and i in REPO:
        b = await picture(REPO[i]["board"])
        await off(market.put, f"shelf-{i}.webp", b, "image/webp")
    return b


@near
async def pic(request, me):
    r = await off(get, request.path_params["id"])
    b = r and (r["state"] == "live" or not me or r["owner"] == me) and await image(r["id"])
    return Response(b, media_type="image/webp", headers={"cache-control": "private, max-age=3600"}) if b else JSONResponse({"error": "Not here"}, 404)


async def page(request):
    """A design's own page. Anybody can open it, and a new person who joins from here counts as the maker's friend."""
    i, wants = request.path_params["id"].removesuffix(".webp"), request.path_params["id"].endswith(".webp")
    r = await off(get, i) if re.fullmatch(ID, i) else None
    if not r or r["state"] != "live":
        return HTMLResponse(M.sheet("Not here", "<h1>Not here</h1><p>That design is not on the shelf now.</p>"), 404, gate.HEAD)
    if wants:
        b = await image(i)
        return Response(b, media_type="image/webp", headers={"cache-control": "public, max-age=3600"}) if b else Response(status_code=404)
    p = await off(M.read, "p/" + r["owner"]) if r["owner"] else None
    n, e = len(r["users"]), html.escape
    go = f'<p><a class="go" href="/door?code={p["code"] if p else ""}&amp;then=/%3Fshared%3D{i}">Make it yours, free</a></p>' if M.MODE else f'<p><a class="go" href="/?shared={i}">Open it in the lab</a></p>'
    used = f", and used by {n} {'person' if n == 1 else 'people'}" if n else ""
    body = f'<h1>{e(r["name"])}</h1><p>{e(r["about"])}</p><img class="strip" src="/p/{i}.webp" alt="{e(r["name"], True)}"><p>Made by <b>{e(r["by"])}</b>{used}. Change the words, the colours and the pictures, then keep what you make.</p>{go}'
    return HTMLResponse(M.sheet(e(r["name"]), body).replace("</head>", f'<meta property="og:title" content="{e(r["name"], True)}, by {e(r["by"], True)}"><meta property="og:image" content="{M.SITE}/p/{i}.webp"><meta name="twitter:card" content="summary_large_image"></head>'), headers={**gate.HEAD, "content-security-policy": gate.HEAD["content-security-policy"].replace("img-src data:", "img-src 'self' data:")})


def forget(i):
    """A member left: their designs come down with them."""
    for r in mine(i):
        keep({**r, "state": "gone"})
        M.drop("cs/" + r["id"])
    M.drop("cm/" + i)


routes = [Route("/api/shelf", shelf, methods=["GET", "POST"]), Route("/api/shelf/{id}", one, methods=["GET", "POST"]), Route("/api/shelf/{id}/pic", pic), Route("/p/{id}", page)]

if __name__ == "__main__":
    a = sys.argv[1:]
    if a == ["review"]:
        for v in (M.read("shelfwait") or {}).values():
            print(v["id"], v["name"], "by", v["by"], "|", v["about"])
    elif a[:1] == ["approve"] and len(a) == 2:
        print(brief(move(a[1], "live")))
    elif a[:1] == ["stop"] and len(a) == 3:
        print(brief(move(a[1], "stopped", a[2])))
    elif a[:1] == ["export"] and len(a) == 2:
        to = Path(a[1])
        to.mkdir(parents=True, exist_ok=True)
        for v in live():
            r = get(v["id"])
            code = ((M.read("p/" + r["owner"]) or {}).get("code") or "") if r["owner"] else r.get("code", "")
            (to / f"{r['id']}.json").write_text(json.dumps({"id": r["id"], "name": r["name"], "about": r["about"], "by": r["by"], "code": code, "license": "CC BY 4.0", "board": r["board"]}, ensure_ascii=False, indent=1) + "\n")
            print(r["id"], r["name"])
    else:
        print(__doc__)
