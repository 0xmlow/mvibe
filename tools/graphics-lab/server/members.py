"""Sign-ups, invite codes and bonuses for the command line tool in cli/. Off unless LAB_JOIN is set.

LAB_JOIN      invite (a friend's code is needed) or open (anyone; a code still counts). Anything else is closed.
LAB_GITHUB    client id of a GitHub OAuth app with device flow on. It is not a secret. Without it GitHub sign-up is not offered.
LAB_MAIL_KEY  a Resend key, with LAB_MAIL_FROM. Without both, email sign-up is not offered.
LAB_MEMBER_DAY  most dollars a day that members' AI pictures may cost, all together. The lab's own daily limit still holds too.

How the bonus works: a friend joins with your code, and when that friend makes a first design you both earn. One level only: nobody earns from friends of friends.
MLow's own side, run in server/:  python members.py code LAUNCH 50   |   python members.py owed   |   python members.py count
"""
import asyncio, base64, hashlib, io, json, os, random, re, secrets, sys, threading, time
from pathlib import Path

import httpx
from PIL import Image
from starlette.responses import HTMLResponse, JSONResponse, PlainTextResponse, Response
from starlette.routing import Route

import agent, find, gate
from find import Bad

MODE = os.environ.get("LAB_JOIN", "") if os.environ.get("LAB_JOIN", "") in ("invite", "open") else ""
GITHUB, MAIL, FROM = (os.environ.get(k, "") for k in ("LAB_GITHUB", "LAB_MAIL_KEY", "LAB_MAIL_FROM"))
POT = float(os.environ.get("LAB_MEMBER_DAY", "1"))
GIFTS = int(os.environ.get("LAB_ART_GIFTS", "25"))
START, BONUS = 3, 10                 # AI pictures: on joining, and for each side when a friend makes a first design
PAID_DAY, PAID_ALL = 10, 50          # friends who earn you pictures: in a day, and ever
PLACES, JOBS = 100, 40               # people one code can bring in; designs a person can make in a day
YOUNG = 30 * 86400                   # a GitHub account newer than this may join, but earns nobody a bonus
LETTERS, PRINT, ART = 3, 5, 10       # friends needed for each extra
ALPHA = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"
CODE = re.compile(r"[A-Z0-9]{3,20}")
THROWAWAY = {"mailinator.com", "guerrillamail.com", "10minutemail.com", "tempmail.com", "temp-mail.org", "yopmail.com", "trashmail.com", "sharklasers.com", "getnada.com", "dispostable.com", "maildrop.cc", "throwawaymail.com", "mintemail.com", "moakt.com", "mohmal.com", "emailondeck.com"}
OPEN = re.compile(r"/(door|api/m/web/(start|finish)|join(/[A-Za-z0-9]{3,20})?|i(/[A-Za-z0-9]{3,20})?|graphicslab\.py|api/m/(ways|start|finish|me|list|guide|make|picture|buy|top|show|claim|logout|leave))")
now = time.time
today = lambda: time.strftime("%Y-%m-%d", time.gmtime())


# ---- storage: small JSON records. Every change is all or nothing, on this Mac and with two copies running in the cloud.
_lock = threading.Lock()


def _file(name):
    return find.STORE / "members" / (name + ".json")


def read(name):
    if find.BUCKET:
        b = find.bucket().get_blob(f"members/{name}.json")
        return json.loads(b.download_as_bytes()) if b else None
    return json.loads(_file(name).read_text()) if _file(name).exists() else None


def change(name, fn):
    """fn gets the record or None and returns the new one, or None to leave it. It may run more than once, so it must not do anything else."""
    if not find.BUCKET:
        with _lock:
            new = fn(read(name))
            if new is not None:
                p = _file(name)
                p.parent.mkdir(parents=True, exist_ok=True)
                t = p.with_suffix(".new")
                t.write_text(json.dumps(new))
                t.replace(p)
            return new
    from google.api_core.exceptions import NotFound, PreconditionFailed
    k = find.bucket()
    for n in range(12):
        b = k.get_blob(f"members/{name}.json")
        g = b.generation if b else 0
        try:
            new = fn(json.loads(b.download_as_bytes(if_generation_match=g)) if b else None)
            if new is not None:
                k.blob(f"members/{name}.json").upload_from_string(json.dumps(new), "application/json", if_generation_match=g)
            return new
        except (PreconditionFailed, NotFound):   # somebody else changed it first: look again
            time.sleep(random.random() * .1 * (n + 1))
    raise Bad("The lab is busy. Try that again in a moment.")


def drop(name):
    if find.BUCKET:
        b = find.bucket().get_blob(f"members/{name}.json")
        b and b.delete()
    else:
        _file(name).unlink(missing_ok=True)


def names(folder):
    if find.BUCKET:
        return [b.name[8:-5] for b in find.bucket().list_blobs(prefix=f"members/{folder}/")]
    return [f"{folder}/{p.stem}" for p in (find.STORE / "members" / folder).glob("*.json")]


off = asyncio.to_thread
sha = lambda s: hashlib.sha256(s.encode()).hexdigest()


def person_id(kind, who):
    """Emails and account numbers are kept as a salted fingerprint, never as themselves."""
    salt = change("salt", lambda d: d or {"salt": secrets.token_hex(32)})["salt"]
    return sha(f"{salt}:{kind}:{who}")[:40]


# ---- limits that only need to hold for a while, counted on each running copy
seen = {}


def slow(what, who, most, seconds):
    t = now()
    for k in [k for k, (until, _) in seen.items() if until <= t]:
        del seen[k]
    until, n = seen.get((what, who), (t + seconds, 0))
    if n >= most:
        raise Bad(f"That is a lot of tries. Wait {int((until - t) // 60) + 1} minutes.")
    seen[(what, who)] = (until, n + 1)


def daily(name, most, why):
    def up(d):
        d = d if d and d["day"] == today() else {"day": today(), "n": 0}
        if d["n"] >= most:
            raise Bad(why)
        return {**d, "n": d["n"] + 1}
    change("daily/" + name, up)


# ---- invites
def clean_code(c):
    c = re.sub(r"[\s-]", "", str(c or "")).upper()
    if c and not CODE.fullmatch(c):
        raise Bad("That does not look like an invite code")
    return c


def check_code(c):
    d = read("c/" + c) if c else None
    if c and not d:
        raise Bad("No such invite code. Check it with the friend who sent it.")
    if d and d["left"] < 1:
        raise Bad("That invite code is used up. Ask for another one.")
    if not d and MODE == "invite":
        raise Bad("You need a friend's invite code to join. Run: graphicslab join THEIR-CODE")
    return d


def take_place(c):
    def one(d):
        if not d or d["left"] < 1:
            raise Bad("That invite code is used up. Ask for another one.")
        return {**d, "left": d["left"] - 1}
    return change("c/" + c, one)


def new_code(i):
    while True:
        c = "".join(secrets.choice(ALPHA) for _ in range(6))
        mine = []
        change("c/" + c, lambda d: None if d else (mine.append(1) or {"id": i, "left": PLACES}))
        if mine:
            return c


def reward(i):
    """Called after a finished design. Pays each side once, however often it runs and wherever it stops."""
    me = read("p/" + i)
    if me and not me["made"]:
        me = change("p/" + i, lambda d: d and {**d, "made": today()})
    if not me or not me["by"] or me["paid"]:
        return None
    friend = read("p/" + me["by"])
    counts = me["real"] and friend

    def add(d):
        if not d or i in d["friends"]:
            return None
        paid = sum(v["pics"] > 0 for v in d["friends"].values())
        same_day = sum(v["pics"] > 0 and v["day"] == today() for v in d["friends"].values())
        n = BONUS if paid < PAID_ALL and same_day < PAID_DAY else 0
        return {**d, "friends": {**d["friends"], i: {"day": today(), "pics": n}}, "pics": d["pics"] + n}
    if counts:
        friend = change("p/" + me["by"], add) or friend
    change("p/" + i, lambda d: d and not d["paid"] and {**d, "paid": True, "pics": d["pics"] + (BONUS if counts else 0)} or None)
    if not counts:
        return None
    rank(friend)
    return {"friend": friend["name"], "pics": BONUS}


def rank(p):
    def put(d):
        d = {k: v for k, v in (d or {}).items() if k != p["id"]}
        if p["show"] and p["friends"]:
            d[p["id"]] = {"name": p["name"], "n": len(p["friends"])}
        return dict(sorted(d.items(), key=lambda kv: -kv[1]["n"])[:100])
    change("top", put)


def extras(p):
    n = len(p["friends"])
    star = (p.get("shelf") or {}).get("uses", 0) >= community.REGULAR   # makers whose designs people use open these too
    return {"letters": n >= LETTERS or star, "print": n >= PRINT or star, "art": n >= ART}


def card(p):
    n = len(p["friends"])
    ahead = [(LETTERS, "letters made of real things"), (PRINT, "print, PDF and video files"), (ART, "a free artwork from MLow")]
    step = next(({"at": k, "what": w} for k, w in ahead if n < k), None)
    code = read("c/" + p["code"]) or {"left": 0}
    return {"name": p["name"], "code": p["code"], "link": f"{SITE}/join/{p['code']}", "pictures": p["pics"] + p.get("own", 0), "bought": p.get("own", 0), "bonus": BONUS, "friends": n, "waiting": max(0, PLACES - code["left"] - n), "places": code["left"], "extras": extras(p), "next": step, "shown": p["show"],
            "art": "asked" if p["claim"] else "ready" if n >= ART else None}


SITE = os.environ.get("LAB_SITE", "https://graphicslab.net").rstrip("/")


# ---- who is asking
def who(request, app=False):
    t = request.headers.get("authorization", "")
    t = t[7:] if t.lower().startswith("bearer ") else ""
    p = person(t, app)
    if not p:
        raise Out("Sign in first: graphicslab login")
    return p


class Out(Exception):
    pass


CANVA = re.compile(r"https://app-[a-z0-9-]{4,40}\.canva-apps\.com")


def door(fn):
    async def wrap(request):
        head = {"cache-control": "no-store"}
        if not MODE:
            return JSONResponse({"error": "Sign-ups are closed"}, 404, head)
        o = request.headers.get("origin")
        if o and CANVA.fullmatch(o):   # the Canva app sends a key by hand. Cookies are never read here.
            head |= {"access-control-allow-origin": o, "vary": "Origin", "access-control-allow-headers": "authorization, content-type", "access-control-allow-methods": "GET, POST"}
        elif o:   # a web page never gets to use somebody's sign-in
            return JSONResponse({"error": "Not allowed"}, 403, head)
        if request.method == "OPTIONS":
            return Response(status_code=204, headers=head)
        try:
            return JSONResponse(await fn(request), headers=head)
        except Out as e:
            return JSONResponse({"error": str(e)}, 401, head)
        except (Bad, ValueError, TypeError) as e:
            return JSONResponse({"error": str(e) if not isinstance(e, json.JSONDecodeError) else "That could not be read"}, 400, head)
        except (httpx.HTTPError, KeyError) as e:
            print("members failed:", type(e).__name__, str(e)[:200], file=sys.stderr)
            return JSONResponse({"error": "That service did not answer. Try again in a moment."}, 502, head)
        except RuntimeError as e:
            return JSONResponse({"error": str(e)}, 503, head)
    return wrap


async def body(request, most=30 * 1024 * 1024):
    b = b""
    async for part in request.stream():
        b += part
        if len(b) > most:
            raise Bad("That is too large to send in one go")
    d = json.loads(b or b"{}")
    if not isinstance(d, dict):
        raise Bad("That could not be read")
    return d


# ---- signing up and in
@door
async def ways(request):
    return {"mode": MODE, "github": bool(GITHUB), "email": bool(MAIL and FROM), "start": START, "bonus": BONUS, "extras": [[LETTERS, "Letters made of real things"], [PRINT, "Print, PDF and video files"], [ART, f"A free artwork from MLow, for the first {GIFTS} people"]]}


async def start_(request):
    d, at = await body(request, 4096), gate.address(request)
    slow("start", at, 12, 3600)
    code = clean_code(d.get("code"))
    if code:   # somebody signing in again has none, so a missing code is only refused at the end
        await off(check_code, code)
    i, flow = secrets.token_hex(16), {"until": now() + 900, "tries": 0, "code": code}
    if d.get("way") == "github" and GITHUB:
        r = await find.http.post("https://github.com/login/device/code", data={"client_id": GITHUB}, headers={"Accept": "application/json"})
        r.raise_for_status()
        g = r.json()
        if "device_code" not in g:
            raise Bad("GitHub did not start the sign-in. Try again in a moment.")
        flow |= {"way": "github", "device": g["device_code"]}
        say = {"show": g["user_code"], "url": "https://github.com/login/device", "wait": max(5, int(g.get("interval", 5)))}
    elif d.get("way") == "email" and MAIL and FROM:
        to = str(d.get("email", "")).strip().lower()
        if not re.fullmatch(r"[^\s@<>\"',;:]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}", to):
            raise Bad("That does not look like an email address")
        if to.split("@")[1] in THROWAWAY:
            raise Bad("Please use an address you will keep")
        slow("mail", to, 3, 3600)
        await off(daily, "mail", 300, "The lab has sent all its sign-up emails for today. Try GitHub, or come back tomorrow.")
        digits = f"{secrets.randbelow(10**6):06d}"
        r = await find.http.post("https://api.resend.com/emails", headers={"Authorization": "Bearer " + MAIL}, json={"from": FROM, "to": [to], "subject": f"{digits} is your Graphics Lab code",
            "text": f"Your code is {digits}. It works for 15 minutes.\n\nIf you did not ask for this, ignore it and nothing happens.\n\nMLow Graphics Lab"})
        if r.status_code >= 300:
            print("mail failed:", r.status_code, r.text[:200], file=sys.stderr)
            raise Bad("That email could not be sent. Check the address, or use GitHub.")
        flow |= {"way": "email", "to": to, "digits": sha(i + digits)}
        say = {"sent": True}
    else:
        raise Bad("That way in is not available here")
    await off(sweep)
    await off(change, "f/" + i, lambda _: flow)
    return {"id": i, **say}


start = door(start_)


def sweep():
    for n in names("f")[:200]:
        f = read(n)
        if f and f["until"] < now():
            drop(n)


def mailbox(a):
    """One Gmail inbox has endless spellings, so they all count as one person. So does anything after a plus."""
    name, _, site = a.partition("@")
    name = name.split("+")[0]
    return (name.replace(".", "") + "@gmail.com") if site in ("gmail.com", "googlemail.com") else f"{name}@{site}"


async def finish_(request):
    d, at = await body(request, 4096), gate.address(request)
    i = str(d.get("id", ""))
    f = await off(read, "f/" + i) if re.fullmatch(r"[0-9a-f]{32}", i) else None
    if not f or f["until"] < now():
        raise Bad("That sign-in ran out. Start again.")
    real = True
    if f["way"] == "github":
        r = (await find.http.post("https://github.com/login/oauth/access_token", data={"client_id": GITHUB, "device_code": f["device"], "grant_type": "urn:ietf:params:oauth:grant-type:device_code"}, headers={"Accept": "application/json"})).json()
        if r.get("error") in ("authorization_pending", "slow_down"):
            return {"wait": int(r.get("interval", 5))}
        if "access_token" not in r:
            await off(drop, "f/" + i)
            raise Bad("GitHub said no, or the code ran out. Start again.")
        g = await find.http.get("https://api.github.com/user", headers={"Authorization": "Bearer " + r["access_token"], "Accept": "application/vnd.github+json"})   # used once, never kept
        g.raise_for_status()
        g = g.json()
        kind, key, name = "github", str(int(g["id"])), g["login"]
        real = now() - time.mktime(time.strptime(g["created_at"], "%Y-%m-%dT%H:%M:%SZ")) > YOUNG
    else:
        def tried(x):
            if not x or x["tries"] >= 5:
                raise Bad("Too many wrong codes. Start again.")
            return {**x, "tries": x["tries"] + 1}
        await off(change, "f/" + i, tried)
        if not secrets.compare_digest(sha(i + re.sub(r"\D", "", str(d.get("digits", "")))), f["digits"]):
            raise Bad("That is not the code in the email")
        kind, key, name = "email", mailbox(f["to"]), "Friend"
    p, new = await off(enter, kind, key, name, d, f, at, real)
    t = await off(new_key, p["id"], None, 365)
    await off(drop, "f/" + i)
    friend = await off(read, "p/" + p["by"]) if new and p["by"] and p["real"] else None
    return {"token": t, "new": new, "friend": friend and friend["name"], "me": await off(card, p)}


finish = door(finish_)


def tidy(name):
    return re.sub(r"[^\w .'-]", "", str(name or "")).strip()[:30]


def enter(kind, key, name, d, f, at, real):
    i = person_id(kind, key)
    if p := read("p/" + i):
        return p, False
    slow("join", at, 5, 86400)
    code, where = f["code"], sha(person_id("place", at))[:16]
    check_code(code)
    by = (take_place(code) if code else {}).get("id")
    friend = read("p/" + by) if by else None
    been = read("gone/" + i)               # left and came back: welcome, but the welcome bonus is only once
    if friend and friend["where"] == where:   # same connection as the person who invited them: may join, earns nobody a bonus
        real = False
    p = {"id": i, "name": tidy(d.get("name")) or tidy(name) or "Friend", "code": new_code(i), "by": by if friend else None, "joined": today(), "pics": 0 if been else START, "real": real and not been, "made": None, "paid": False,
         "friends": {}, "show": False, "claim": None, "where": where, "mail": f.get("to") if d.get("news") is True else None, "jobs": {}}
    first = []
    p = change("p/" + i, lambda old: None if old else (first.append(1) or p)) or read("p/" + i)
    return p, bool(first)


# ---- what members can do
@door
async def me(request):
    return await off(card, await off(who, request, True))


@door
async def top(request):
    await off(who, request)
    return {"top": [{"name": v["name"], "friends": v["n"]} for v in (await off(read, "top") or {}).values()][:20]}


@door
async def show(request):
    p, d = await off(who, request), await body(request, 4096)
    p = await off(change, "p/" + p["id"], lambda x: x and {**x, "show": d.get("on") is True, "name": tidy(d.get("name")) or x["name"]})
    await off(rank, p)
    return await off(card, p)


@door
async def claim(request):
    p, d = await off(who, request), await body(request, 4096)
    if len(p["friends"]) < ART:
        raise Bad(f"The artwork opens at {ART} friends. You have {len(p['friends'])}.")
    to = str(d.get("to", "")).strip()[:300]
    if not to:
        raise Bad("Say how MLow can reach you: an email, or a handle")
    if not p["claim"]:
        await off(daily_free, p["id"])
    return await off(card, await off(change, "p/" + p["id"], lambda x: x and {**x, "claim": {"to": to, "day": today()}}))


def daily_free(i):
    def one(d):
        d = d or {"ids": []}
        if i in d["ids"]:
            return None
        if len(d["ids"]) >= GIFTS:
            raise Bad("All the artworks have gone. Thank you for bringing so many people.")
        return {"ids": [*d["ids"], i]}
    change("gifts", one)


@door
async def logout(request):
    await off(who, request)
    await off(drop, "t/" + sha(request.headers["authorization"][7:]))
    return {"ok": True}


forget = lambda i: None                    # set by app.py: clears their boards and pictures


@door
async def leave(request):
    """Deletes everything kept about someone, except a fingerprint that stops the welcome bonus being taken twice."""
    p = await off(who, request)

    def go():
        change("gone/" + p["id"], lambda _: {"day": today()})
        rank({**p, "show": False})
        drop("c/" + p["code"])
        drop("p/" + p["id"])
        for n in [*names("t"), *names("o"), *names("s")]:
            if (read(n) or {}).get("id") == p["id"]:
                drop(n)
        known.clear()
        market.forget(p["id"])
        community.forget(p["id"])
        forget(p["id"])
    await off(go)
    return {"ok": True}


@door
async def listing(request):
    p, d = await off(who, request, True), await body(request, 4096)
    slow("list", p["id"], 300, 3600)
    if d.get("kind") == "community":
        return await off(community.find_, str(d.get("q", ""))[:200], d.get("limit") or 60)
    return await agent.browser.job({"do": "list", "member": True, "kind": str(d.get("kind", "designs")), "q": str(d.get("q", ""))[:200], "limit": max(1, min(400, int(d.get("limit") or 200)))})


@door
async def guide(request):
    await off(who, request)
    return await agent.browser.job({"do": "guide"})


MAY = {"design", "words", "layers", "quote", "meme", "collage", "treatment", "tune", "memory", "settings", "pictures", "cutouts", "look", "mockup", "social", "mode", "size", "ground", "format", "scale", "name", "workflow", "big"}
working = set()


def job_of(d, p):
    """Only the plain making options, and only the extras this person has opened."""
    s, x = {k: v for k, v in d.items() if k in MAY}, extras(p)
    base = guide_.BY.get(str(s.get("workflow")), {}).get("make", {})
    s |= {"do": "make", "member": True, "format": str(s.get("format") or "png")}
    if any(isinstance(a, dict) and a.get("t") == "o" for a in s.get("layers") or []) and not x["letters"]:
        raise Bad(f"Letters made of real things open at {LETTERS} friends. You have {len(p['friends'])}. Run: graphicslab invite")
    if (str(s["format"]) not in ("png", "jpg", "webp") or float(s.get("scale") or 1) > 1) and not x["print"]:
        raise Bad(f"Print, PDF and video files open at {PRINT} friends. You have {len(p['friends'])}. Run: graphicslab invite")
    v = {**base, **s}                      # a workflow can bring its own sizes, so the limits look at both
    if v.get("social") in ("all", True) or isinstance(v.get("social"), list) and len(v["social"]) > 6:
        raise Bad("Pick up to six places at a time")
    if isinstance(v.get("mockup"), list) and len(v["mockup"]) > 4:
        raise Bad("Pick up to four mock-ups at a time")
    return s


def count_job(p):
    def up(d):
        if not d:
            raise Out("Sign in first: graphicslab login")
        n = d["jobs"].get(today(), 0)
        if n >= JOBS:
            raise Bad(f"That is {JOBS} designs today. Come back tomorrow.")
        return {**d, "jobs": {today(): n + 1}}
    change("p/" + p["id"], up)


@door
async def make(request):
    return await one_design(await off(who, request, True), await body(request))


async def one_design(p, d):
    d, shared = await off(community.expand, dict(d))
    s = job_of(d, p) | ({"board": d["board"]} if shared else {})
    if p["id"] in working:
        raise Bad("Your last design is still being made. One at a time.")
    working.add(p["id"])
    try:
        await off(count_job, p)
        r = await agent.browser.job(s)
        if sum(len(f["data"]) for f in r.get("files", [])) > 28_000_000:
            raise Bad("Those files are too large to send. Ask for fewer places, or jpg.")
        won = await off(reward, p["id"]) if r.get("files") else None
        if shared and r.get("files"):
            await off(community.used, shared, p["id"])
        return {**r, "won": won, "me": await off(card, await off(read, "p/" + p["id"]))}
    finally:
        working.discard(p["id"])


def hold(name, usd, most=None):
    """The members' own daily pot of money, held before anything is spent."""
    def up(d):
        d = d if d and d["day"] == today() else {"day": today(), "usd": 0}
        if usd > 0 and d["usd"] + usd > (POT if most is None else most):
            raise Bad("Members have used today's AI pictures. Yours are saved for tomorrow.")
        return {**d, "usd": round(max(0, d["usd"] + usd), 4)}
    change(name, up)


UNITS = {"1K": 1, "2K": 2, "4K": 4}        # how many of someone's pictures each size uses
BOUGHT = float(os.environ.get("LAB_BOUGHT_DAY", "25"))


async def charge(p, job):
    """Takes the pictures first, makes them, then gives back any that did not come. Free ones go before bought ones."""
    _, usd = find.request_for(job)
    n = 1 if job.get("task") in ("change", "layers", "star") else max(1, min(4, int(job.get("count") or 1)))
    each, took = 7 if job.get("task") == "layers" else UNITS.get(job.get("size"), 1), []   # taking a picture apart comes back as up to seven

    def take(x):
        own = x.get("own", 0) if x else 0
        if not x or x["pics"] + own < each * n:
            raise Bad(f"You need {each * n} AI picture{'s' * (each * n > 1)} for this and have {x['pics'] + own if x else 0} left. " + (f"Bring a friend and you both get {BONUS}, or top up." if pay.ways()["packs"] else f"Bring a friend and you both get {BONUS}. Run: graphicslab invite"))
        free = min(x["pics"], each * n)
        took[:] = [free, each * n - free]
        return {**x, "pics": x["pics"] - free, "own": own - took[1]}

    def give(x, k):
        own = min(took[1], k)
        return x and {**x, "own": x.get("own", 0) + own, "pics": x["pics"] + k - own}
    await off(change, "p/" + p["id"], take)
    bought = took[1] > 0
    pot, most = ("boughtpot", BOUGHT) if bought else ("pot", POT)
    held, real, good = 0, 0, 0
    try:
        await off(hold, pot, usd * n, most)
        held = usd * n
        got, real = await find.generate(job, bought)
        good = n - job.get("missed", 0)
    finally:
        if good < n:
            await off(change, "p/" + p["id"], lambda x: give(x, each * (n - good)))
        if held:
            await off(hold, pot, real - held, most)
    return got, real


async def one_picture(p, d):
    if not find.PROJECT:
        raise Bad("AI pictures are off right now")
    job = {"task": "make", "prompt": d.get("prompt"), "size": "1K", "shape": d.get("shape"), "clear": d.get("clear") is True}
    if d.get("style"):
        job = {**job, "task": "style", **{k: d.get(k) for k in ("style", "blanks", "ground", "made", "colours")}}
    got, _ = await charge(p, job)
    data, w, h = got[0]
    if d.get("as") == "png":               # Photoshop and Canva are happiest with PNG
        def png():
            b = io.BytesIO()
            Image.open(io.BytesIO(data)).save(b, "PNG")
            return b.getvalue()
        data = await off(png)
    return {"type": "image/png" if d.get("as") == "png" else "image/webp", "w": w, "h": h, "data": base64.b64encode(data).decode(), "me": await off(card, await off(read, "p/" + p["id"]))}


@door
async def picture(request):
    return await one_picture(await off(who, request, True), await body(request, 8192))


@door
async def buy(request):
    p, d = await off(who, request), await body(request, 4096)
    return await pay.buy(p, d) if d.get("way") else pay.ways()


# ---- members on the website: the same account, kept in a cookie that page scripts cannot read
COOKIE = "gl_me"
known = {}                                 # sign-ins looked up in the last minute, so a page of pictures is one look


def person(t, app=False):
    d = read("t/" + sha(t)) if re.fullmatch(r"gl_[\w-]{40,60}", t or "") else None
    if not d or d["until"] <= now() or d.get("app") and not app:
        return None
    return read("p/" + d["id"])


def new_key(i, app, days):
    t = "gl_" + secrets.token_urlsafe(32)
    change("t/" + sha(t), lambda _: {"id": i, "until": now() + days * 86400, **({"app": app} if app else {})})
    return t


async def web_person(request):
    return await off(person, request.cookies.get(COOKIE, "")) if MODE else None


async def visitor(request):
    """The member behind this request, for the password gate."""
    t = request.cookies.get(COOKIE, "")
    if not MODE or not t:
        return None
    at, i = known.get(sha(t), (0, None))
    if at < now() - 60:
        p = await off(person, t)
        i = p and p["id"]
        if len(known) > 5000:
            known.clear()
        known[sha(t)] = (now(), i)
    return i


def near(fn, signed=True):
    """For the lab's own pages: same site only, and signed in by cookie."""
    async def wrap(request):
        head = {"cache-control": "no-store"}
        if not MODE:
            return JSONResponse({"error": "Sign-ups are closed"}, 404, head)
        if request.headers.get("sec-fetch-site") != "same-origin":
            return JSONResponse({"error": "Not allowed"}, 403, head)
        try:
            p = await web_person(request) if signed else None
            if signed and not p:
                raise Out("Please sign in")
            r = await (fn(request, p) if signed else fn(request))
            return r if isinstance(r, Response) else JSONResponse(r, headers=head)
        except Out as e:
            return JSONResponse({"error": str(e)}, 401, head)
        except (Bad, ValueError, TypeError) as e:
            return JSONResponse({"error": str(e) if isinstance(e, Bad) else "That could not be read"}, 400, head)
        except (httpx.HTTPError, KeyError) as e:
            print("members failed:", type(e).__name__, str(e)[:200], file=sys.stderr)
            return JSONResponse({"error": "That service did not answer. Try again in a moment."}, 502, head)
    return wrap


async def web_finish(request):
    r = await finish_(request)
    if "token" not in r:
        return r
    out = JSONResponse({"ok": True, "new": r["new"], "friend": r["friend"]}, headers={"cache-control": "no-store"})
    out.set_cookie(COOKIE, r["token"], max_age=365 * 86400, path="/", secure=True, httponly=True, samesite="lax")
    return out


async def web_me(request, p):
    return {**await off(card, p), **pay.ways(), "units": UNITS, "connect": SITE + "/connect", "plus": market.plus(p), "market": market.on()}


async def web_buy(request, p):
    return await pay.buy(p, await body(request, 4096))


async def web_key(request, p):
    slow("key", p["id"], 10, 86400)
    return {"key": await off(new_key, p["id"], "Photoshop or Canva", 365)}


async def web_out(request, p):
    await off(drop, "t/" + sha(request.cookies[COOKIE]))
    known.pop(sha(request.cookies[COOKIE]), None)
    r = JSONResponse({"ok": True})
    r.delete_cookie(COOKIE, path="/", secure=True, httponly=True, samesite="lax")
    return r


# ---- the invite page and the installer
CLI = Path(__file__).resolve().parent.parent / "cli" / "graphicslab.py"
PAGE = """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Join the MLow Graphics Lab</title><link rel="icon" href="ICON"><style>
@font-face{font-family:Redacted;src:url(FONT)}
*{box-sizing:border-box}body{margin:0;min-height:100dvh;padding:32px 24px 72px;background:#e7eaed;color:#0d0d0d;font:17px/1.5 system-ui,sans-serif}
main{width:min(100%,680px);margin:auto}img{display:block;height:28px;width:auto;margin-bottom:64px}
h1{font:400 clamp(52px,13vw,104px)/.95 Redacted,sans-serif;margin:0 0 28px;text-transform:uppercase}h2{font-size:20px;margin:48px 0 12px}
p{max-width:58ch;margin:0 0 16px}pre{margin:0;padding:18px 20px;border-radius:12px;background:#0d0d0d;color:#fff;font:15px/1.6 ui-monospace,Menlo,monospace;white-space:pre-wrap;overflow-wrap:anywhere;user-select:all}
ol{list-style:none;margin:0;padding:0}li{display:grid;grid-template-columns:104px 1fr;gap:16px;padding:14px 0;border-top:1px solid #aab3bb}li b{color:#2962ff}.go{display:inline-block;background:#0d0d0d;color:#fff;text-decoration:none;border-radius:12px;padding:14px 24px;font-weight:600}small{font-size:15px;color:#3b4650}
</style></head><body><main><img src="LOGO" alt="MLow Graphics Lab"><h1>HEAD</h1>
<p>Make posters, memes and social posts with MLow's art, fonts and designs.</p>WEB
<h2>Or use it from your terminal</h2><pre>curl -fsSL SITE/iPATH | sh</pre>
<h2>Bring friends, open more</h2><ol>ROWS</ol>
<h2>The rules</h2><small>A friend counts once they have signed up and made a first design. New GitHub accounts and people on your own connection can join, but they do not count. You earn from friends you bring, not from friends of friends. The lab keeps your name, your invites and scrambled fingerprints of your sign-in and connection. Run <b>graphicslab leave</b> and your account is deleted. One fingerprint stays, so a welcome bonus is only given once.</small>
</main></body></html>"""
PAGE = PAGE.replace("ICON", gate._uri("image/png", "favicon.png")).replace("FONT", gate._uri("font/otf", "fonts/n3w-redacted.otf")).replace("LOGO", gate._uri("image/png", "logo.png"))
SCRIPT = """#!/bin/sh
# Puts one small Python file in ~/.local/bin. Read it first at SITE/graphicslab.py
main() {
  set -e
  command -v python3 >/dev/null || { echo "Python 3 is needed. Get it from python.org, then run this again."; exit 1; }
  D="$HOME/.local/bin"; mkdir -p "$D"
  curl -fsSL "SITE/graphicslab.py" -o "$D/graphicslab.new"
  python3 -c 'import ast,sys; ast.parse(open(sys.argv[1]).read())' "$D/graphicslab.new"
  chmod 755 "$D/graphicslab.new"; mv "$D/graphicslab.new" "$D/graphicslab"
  echo "Installed. Now run:"
  case ":$PATH:" in *":$D:"*) echo "  graphicslab joinCODE" ;; *) echo "  $D/graphicslab joinCODE" ;; esac
}
main
"""


def code_in(request):
    c = request.path_params.get("code", "").upper()
    return c if CODE.fullmatch(c) else ""


async def page(request):
    if not MODE:
        return PlainTextResponse("Sign-ups are closed", 404)
    c = code_in(request)
    d = await off(read, "c/" + c) if c else None
    good = d and d["left"] > 0
    rows = "".join(f"<li><b>{k}</b><span>{w}</span></li>" for k, w in [("You join", f"{START} AI pictures"), ("Each friend", f"{BONUS} AI pictures for you, and {BONUS} for them"), (f"{LETTERS} friends", "Letters made of real things, such as ketchup and chains"), (f"{PRINT} friends", "Print, PDF and video files"), (f"{ART} friends", f"A free artwork from MLow, for the first {GIFTS} people")])
    head = "You are invited" if good else "That code is used up" if c else "Bring your friends"
    return HTMLResponse(PAGE.replace("HEAD", head).replace("WEB", f'<p><a class="go" href="/door?code={c}">Join on the website</a></p>' if good else "").replace("ROWS", rows).replace("SITE", SITE).replace("PATH", "/" + c if good else ""), headers=gate.HEAD)


async def install(request):
    if not MODE:
        return PlainTextResponse("echo 'Sign-ups are closed'\n", 404)
    c = code_in(request)
    return PlainTextResponse(SCRIPT.replace("SITE", SITE).replace("CODE", " " + c if c else ""), headers={"cache-control": "no-store"})


async def tool(request):
    return PlainTextResponse(CLI.read_text() if MODE else "Sign-ups are closed", 200 if MODE else 404, headers={"cache-control": "no-store"})


def lets_in(path):
    """Paths the password gate leaves alone. Exact shapes only, so no ../ can ride along."""
    return bool(guide_.OPEN.fullmatch(path) or community.OPEN.fullmatch(path) or MODE and (OPEN.fullmatch(path) or connect.OPEN.fullmatch(path)) or path == "/api/pay/shop" and (pay.shop_on() or market.on()) or market.on() and market.OPEN.fullmatch(path) or path == "/api/pay/moon" and pay.moon_on())


async def front(request):
    if not MODE:
        return PlainTextResponse("Sign-ups are closed", 404)
    ways_ = "".join([f'<button data-way="github">Continue with GitHub</button>' if GITHUB else "", '<form id="mail"><label for="e">Email</label><input id="e" type="email" autocomplete="email" maxlength="120" required><button>Email me a code</button></form>' if MAIL and FROM else ""]) or "<p>Sign-ups open soon.</p>"
    need = '<label for="c">Invite code</label><input id="c" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="20"><p class="small">Been here before? Leave it empty.</p>' if GITHUB or MAIL and FROM else ""
    c = clean_code(request.query_params.get("code")) if re.fullmatch(r"[A-Za-z0-9]{0,20}", request.query_params.get("code") or "") else ""
    d = await off(read, "c/" + c) if c else None
    asked = f'<p class="note">Your invite is in. You start with {START} AI pictures, and you and your friend each get {BONUS} more when you make a first design.</p>' if d and d["left"] > 0 else '<p class="note">That invite code is used up. Ask your friend for another one.</p>' if c else ""
    show_ = "".join(f'<img src="/workflows/{w}.webp" alt="{guide_.BY[w]["name"]}">' for w in SAMPLES if w in guide_.BY)
    inside = f"""<h1>Come on in</h1><div class="cols"><div><p>Pick a job, type your words, and it is made. It is free to start.</p>{asked}<div id="first">{need}{ways_}</div><div id="then" hidden></div><p id="say" role="status"></p><p class="small"><a href="/sign-in">I have the password</a></p></div>
<div><div class="samples">{show_}</div><ol><li><b>Make something.</b> There are {len(guide_.FLOWS)} finished jobs to start from.</li><li><b>Share it.</b> If your design goes on the shelf you get {community.PASSED} AI pictures, and {community.USE} more for each new person who uses it.</li><li><b>Bring a friend.</b> You both get {BONUS} AI pictures when they make a first design.</li></ol><p class="small"><a href="/guide">See how it works first</a></p></div></div><script>{DOOR}</script>"""
    style = "body{display:block;padding:32px 24px 72px}main{width:min(100%,980px);margin:auto}main>img{margin-bottom:48px}.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:32px 64px;align-items:start}.samples{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:0 0 20px}.samples img{width:100%;height:auto;aspect-ratio:1;object-fit:contain;background:#d9dee3;border-radius:12px;margin:0}ol{margin:0;padding-left:22px}li{margin:0 0 10px}</style>"
    policy = gate.HEAD["content-security-policy"].replace("img-src data:", "img-src 'self' data:") + f"; connect-src 'self'; script-src 'sha256-{base64.b64encode(hashlib.sha256(DOOR.encode()).digest()).decode()}'"
    return HTMLResponse(sheet("Come on in", inside).replace("</style>", style), headers={**gate.HEAD, "content-security-policy": policy})


SAMPLES = ["roof-party", "price-list", "animal-parade", "sea-collage", "film-night", "coming-soon"]


DOOR = """
const $=q=>document.querySelector(q),post=async(p,d)=>{const r=await fetch('/api/m/web/'+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)}),q=await r.json().catch(()=>({}));if(!r.ok)throw Error(q.error||'That did not work. Try again.');return q};
const q=new URLSearchParams(location.search),then=q.get('then')||'/',go=n=>{location.href=/^\\/oauth\\/authorize\\?/.test(then)||/^\\/\\?(shared|workflow)=[a-z0-9-]{2,60}$/.test(then)?then:n?'/?hello':'/'},say=t=>$('#say').textContent=t,wait=s=>new Promise(r=>setTimeout(r,s*1000));
if($('#c'))$('#c').value=(q.get('code')||'').replace(/[^A-Za-z0-9]/g,'').slice(0,20);
const code=()=>$('#c')?.value||'';
$('[data-way=github]')?.addEventListener('click',async e=>{e.target.disabled=true;say('');try{const r=await post('start',{way:'github',code:code()});$('#first').hidden=true;const t=$('#then');t.hidden=false;const a=document.createElement('a'),b=document.createElement('b'),p=document.createElement('p');a.href=r.url;a.target='_blank';a.rel='noopener';a.textContent='Open GitHub';a.className='go';b.className='code';b.textContent=r.show;p.textContent='Type this code on GitHub. This page moves on by itself.';t.replaceChildren(p,b,a);let s=r.wait;for(;;){await wait(s);const f=await post('finish',{id:r.id});if(f.ok)return go(f.new);s=Math.max(5,f.wait||5)}}catch(x){say(x.message);$('#first').hidden=false;$('#then').hidden=true;e.target.disabled=false}});
$('#mail')?.addEventListener('submit',async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;say('');try{const r=await post('start',{way:'email',email:$('#e').value,code:code()});$('#first').hidden=true;const t=$('#then');t.hidden=false;const f=document.createElement('form'),l=document.createElement('label'),i=document.createElement('input'),k=document.createElement('button');l.textContent='The six numbers we emailed you';l.htmlFor=i.id='d';i.inputMode='numeric';i.autocomplete='one-time-code';i.maxLength=8;k.textContent='Sign in';f.append(l,i,k);t.replaceChildren(f);i.focus();f.onsubmit=async v=>{v.preventDefault();try{const f=await post('finish',{id:r.id,digits:i.value});if(f.ok)go(f.new)}catch(x){say(x.message)}}}catch(x){say(x.message)}b.disabled=false});
"""


def sheet(title, inside):
    """A plain page in the lab's own look."""
    return gate.SHELL.replace("TITLE", title).replace("INSIDE", inside)


find.charge = lambda p, job: charge(p, job)
import market, pay, connect, community   # down here because they use this file
import guide as guide_

P = ["POST"]
routes = [Route("/join", page), Route("/join/{code}", page), Route("/i", install), Route("/i/{code}", install), Route("/graphicslab.py", tool), Route("/api/m/ways", ways), Route("/api/m/me", me), Route("/api/m/top", top), *pay.routes, *connect.routes, *market.routes, *community.routes, *guide_.routes,
          Route("/door", front), Route("/api/m/web/start", near(start_, False), methods=P), Route("/api/m/web/finish", near(web_finish, False), methods=P), Route("/api/m/web/me", near(web_me)), Route("/api/m/web/buy", near(web_buy), methods=P), Route("/api/m/web/key", near(web_key), methods=P), Route("/api/m/web/out", near(web_out), methods=P),
          *[Route("/api/m/" + n, f, methods=[*P, "OPTIONS"]) for n, f in dict(start=start, finish=finish, list=listing, guide=guide, make=make, picture=picture, buy=buy, show=show, claim=claim, logout=logout, leave=leave).items()]]


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["code"] and len(a) == 3:
        c = clean_code(a[1])
        print(c, change("c/" + c, lambda d: {**(d or {"id": None}), "left": int(a[2])})["left"], "places")
    elif a == ["owed"]:
        for p in filter(None, map(read, names("p"))):
            if p["claim"]:
                print(p["claim"]["day"], p["name"], len(p["friends"]), "friends", p["claim"]["to"])
    elif a == ["count"]:
        L = [p for p in map(read, names("p")) if p]
        print(len(L), "members,", sum(bool(p["by"]) for p in L), "invited by a friend,", sum(bool(p["made"]) for p in L), "have made something,", sum(len(p["friends"]) for p in L), "counted invites,", sum(bool(p["mail"]) for p in L), "said yes to email")
    else:
        print(__doc__)
