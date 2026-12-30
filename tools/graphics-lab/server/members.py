"""Sign-ups, invite codes and bonuses for the command line tool in cli/. Off unless LAB_JOIN is set.

LAB_JOIN      invite (a friend's code is needed) or open (anyone; a code still counts). Anything else is closed.
LAB_GITHUB    client id of a GitHub OAuth app with device flow on. It is not a secret. Without it GitHub sign-up is not offered.
LAB_MAIL_KEY  a Resend key, with LAB_MAIL_FROM. Without both, email sign-up is not offered.
LAB_MEMBER_DAY  most dollars a day that members' AI pictures may cost, all together. The lab's own daily limit still holds too.

How the bonus works: a friend joins with your code, and when that friend makes a first design you both earn. One level only: nobody earns from friends of friends.
MLow's own side, run in server/:  python members.py code LAUNCH 50   |   python members.py owed   |   python members.py count
"""
import asyncio, base64, hashlib, json, os, random, re, secrets, sys, threading, time
from pathlib import Path

import httpx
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
OPEN = re.compile(r"/(join(/[A-Za-z0-9]{3,20})?|i(/[A-Za-z0-9]{3,20})?|graphicslab\.py|api/m/(ways|start|finish|me|list|guide|make|picture|top|show|claim|logout|leave))")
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
    return {"letters": n >= LETTERS, "print": n >= PRINT, "art": n >= ART}


def card(p):
    n = len(p["friends"])
    ahead = [(LETTERS, "letters made of real things"), (PRINT, "print, PDF and video files"), (ART, "a free artwork from MLow")]
    step = next(({"at": k, "what": w} for k, w in ahead if n < k), None)
    code = read("c/" + p["code"]) or {"left": 0}
    return {"name": p["name"], "code": p["code"], "link": f"{SITE}/join/{p['code']}", "pictures": p["pics"], "bonus": BONUS, "friends": n, "waiting": max(0, PLACES - code["left"] - n), "places": code["left"], "extras": extras(p), "next": step, "shown": p["show"],
            "art": "asked" if p["claim"] else "ready" if n >= ART else None}


SITE = os.environ.get("LAB_SITE", "https://graphicslab.net").rstrip("/")


# ---- who is asking
def who(request):
    t = request.headers.get("authorization", "")
    t = t[7:] if t.lower().startswith("bearer ") else ""
    d = read("t/" + sha(t)) if re.fullmatch(r"gl_[\w-]{40,60}", t) else None
    p = read("p/" + d["id"]) if d and d["until"] > now() else None
    if not p:
        raise Out("Sign in first: graphicslab login")
    return p


class Out(Exception):
    pass


def door(fn):
    async def wrap(request):
        head = {"cache-control": "no-store"}
        if not MODE:
            return JSONResponse({"error": "Sign-ups are closed"}, 404, head)
        if request.headers.get("origin"):   # for the command line only: a web page never gets to use somebody's sign-in
            return JSONResponse({"error": "Not allowed"}, 403, head)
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


@door
async def start(request):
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


@door
async def finish(request):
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
    t = "gl_" + secrets.token_urlsafe(32)
    await off(change, "t/" + sha(t), lambda _: {"id": p["id"], "until": now() + 365 * 86400})
    await off(drop, "f/" + i)
    friend = await off(read, "p/" + p["by"]) if new and p["by"] and p["real"] else None
    return {"token": t, "new": new, "friend": friend and friend["name"], "me": await off(card, p)}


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
    return await off(card, await off(who, request))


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


@door
async def leave(request):
    """Deletes everything kept about someone, except a fingerprint that stops the welcome bonus being taken twice."""
    p = await off(who, request)

    def go():
        change("gone/" + p["id"], lambda _: {"day": today()})
        rank({**p, "show": False})
        drop("c/" + p["code"])
        drop("p/" + p["id"])
        for n in names("t"):
            if (read(n) or {}).get("id") == p["id"]:
                drop(n)
    await off(go)
    return {"ok": True}


@door
async def listing(request):
    p, d = await off(who, request), await body(request, 4096)
    slow("list", p["id"], 300, 3600)
    return await agent.browser.job({"do": "list", "member": True, "kind": str(d.get("kind", "designs")), "q": str(d.get("q", ""))[:200], "limit": 200})


@door
async def guide(request):
    await off(who, request)
    return await agent.browser.job({"do": "guide"})


MAY = {"design", "words", "layers", "quote", "meme", "collage", "treatment", "tune", "memory", "settings", "pictures", "cutouts", "look", "mockup", "social", "mode", "size", "ground", "format", "scale", "name"}
working = set()


def job_of(d, p):
    """Only the plain making options, and only the extras this person has opened."""
    s, x = {k: v for k, v in d.items() if k in MAY}, extras(p)
    s |= {"do": "make", "member": True, "format": str(s.get("format") or "png")}
    if any(isinstance(a, dict) and a.get("t") == "o" for a in s.get("layers") or []) and not x["letters"]:
        raise Bad(f"Letters made of real things open at {LETTERS} friends. You have {len(p['friends'])}. Run: graphicslab invite")
    if (s["format"] not in ("png", "jpg", "webp") or float(s.get("scale") or 1) > 1) and not x["print"]:
        raise Bad(f"Print, PDF and video files open at {PRINT} friends. You have {len(p['friends'])}. Run: graphicslab invite")
    if s.get("social") in ("all", True) or isinstance(s.get("social"), list) and len(s["social"]) > 6:
        raise Bad("Pick up to six places at a time")
    if isinstance(s.get("mockup"), list) and len(s["mockup"]) > 4:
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
    p = await off(who, request)
    s = job_of(await body(request), p)
    if p["id"] in working:
        raise Bad("Your last design is still being made. One at a time.")
    working.add(p["id"])
    try:
        await off(count_job, p)
        r = await agent.browser.job(s)
        if sum(len(f["data"]) for f in r.get("files", [])) > 28_000_000:
            raise Bad("Those files are too large to send. Ask for fewer places, or jpg.")
        won = await off(reward, p["id"]) if r.get("files") else None
        return {**r, "won": won, "me": await off(card, await off(read, "p/" + p["id"]))}
    finally:
        working.discard(p["id"])


def hold(name, usd):
    """The members' own daily pot of money, held before anything is spent."""
    def up(d):
        d = d if d and d["day"] == today() else {"day": today(), "usd": 0}
        if usd > 0 and d["usd"] + usd > POT:
            raise Bad("Members have used today's AI pictures. Yours are saved for tomorrow.")
        return {**d, "usd": round(max(0, d["usd"] + usd), 4)}
    change(name, up)


@door
async def picture(request):
    p, d = await off(who, request), await body(request, 8192)
    if not find.PROJECT:
        raise Bad("AI pictures are off right now")
    job = {"task": "make", "prompt": d.get("prompt"), "size": "1K", "shape": d.get("shape"), "clear": d.get("clear") is True}
    _, usd = find.request_for(job)

    def take(x):
        if not x or x["pics"] < 1:
            raise Bad(f"You have no AI pictures left. Bring a friend and you both get {BONUS}. Run: graphicslab invite")
        return {**x, "pics": x["pics"] - 1}
    await off(change, "p/" + p["id"], take)
    held, real, ok = 0, 0, False
    try:
        await off(hold, "pot", usd)
        held = usd
        got, real = await find.generate(job)
        ok = True
    finally:
        if not ok:   # nothing came back, so the picture is not used up
            await off(change, "p/" + p["id"], lambda x: x and {**x, "pics": x["pics"] + 1})
        if held:
            await off(hold, "pot", real - held)
    data, w, h = got[0]
    return {"type": "image/webp", "w": w, "h": h, "data": base64.b64encode(data).decode(), "me": await off(card, await off(read, "p/" + p["id"]))}


# ---- the invite page and the installer
CLI = Path(__file__).resolve().parent.parent / "cli" / "graphicslab.py"
PAGE = """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Join the MLow Graphics Lab</title><link rel="icon" href="ICON"><style>
@font-face{font-family:Redacted;src:url(FONT)}
*{box-sizing:border-box}body{margin:0;min-height:100dvh;padding:32px 24px 72px;background:#e7eaed;color:#0d0d0d;font:17px/1.5 system-ui,sans-serif}
main{width:min(100%,680px);margin:auto}img{display:block;height:28px;width:auto;margin-bottom:64px}
h1{font:400 clamp(52px,13vw,104px)/.95 Redacted,sans-serif;margin:0 0 28px;text-transform:uppercase}h2{font-size:20px;margin:48px 0 12px}
p{max-width:58ch;margin:0 0 16px}pre{margin:0;padding:18px 20px;border-radius:12px;background:#0d0d0d;color:#fff;font:15px/1.6 ui-monospace,Menlo,monospace;white-space:pre-wrap;overflow-wrap:anywhere;user-select:all}
ol{list-style:none;margin:0;padding:0}li{display:grid;grid-template-columns:104px 1fr;gap:16px;padding:14px 0;border-top:1px solid #aab3bb}li b{color:#2962ff}small{font-size:15px;color:#3b4650}
</style></head><body><main><img src="LOGO" alt="MLow Graphics Lab"><h1>HEAD</h1>
<p>Make posters, memes and social posts from your terminal, with MLow's art, fonts and designs.</p>
<h2>Paste this into your terminal</h2><pre>curl -fsSL SITE/iPATH | sh</pre>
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
    return HTMLResponse(PAGE.replace("HEAD", head).replace("ROWS", rows).replace("SITE", SITE).replace("PATH", "/" + c if good else ""), headers=gate.HEAD)


async def install(request):
    if not MODE:
        return PlainTextResponse("echo 'Sign-ups are closed'\n", 404)
    c = code_in(request)
    return PlainTextResponse(SCRIPT.replace("SITE", SITE).replace("CODE", " " + c if c else ""), headers={"cache-control": "no-store"})


async def tool(request):
    return PlainTextResponse(CLI.read_text() if MODE else "Sign-ups are closed", 200 if MODE else 404, headers={"cache-control": "no-store"})


def lets_in(path):
    """Paths the password gate leaves alone. Exact shapes only, so no ../ can ride along."""
    return bool(MODE and OPEN.fullmatch(path))


P = ["POST"]
routes = [Route("/join", page), Route("/join/{code}", page), Route("/i", install), Route("/i/{code}", install), Route("/graphicslab.py", tool), Route("/api/m/ways", ways), Route("/api/m/me", me), Route("/api/m/top", top),
          *[Route("/api/m/" + n, f, methods=P) for n, f in dict(start=start, finish=finish, list=listing, guide=guide, make=make, picture=picture, show=show, claim=claim, logout=logout, leave=leave).items()]]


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
