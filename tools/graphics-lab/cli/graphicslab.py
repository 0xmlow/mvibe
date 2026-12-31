#!/usr/bin/env python3
"""graphicslab: make posters, memes and social posts from your terminal with the MLow Graphics Lab.

  graphicslab join [CODE]              sign up, with a friend's invite code if you have one
  graphicslab login                    sign in on another computer
  graphicslab me                       your pictures left, friends and what opens next
  graphicslab invite                   your invite link, copied and ready to paste
  graphicslab top                      who has brought the most friends
  graphicslab show on [name] | off     be on that list, or not (you start off it)

  graphicslab list designs party       find designs, memes, cutouts, fonts, looks and more
  graphicslab workflow roof-party "ROOF PARTY" "SATURDAY"   a finished job with your words. list workflows shows all
  graphicslab design "NAME" "words"    a finished design with your words, in order
  graphicslab meme "NAME" "words"      a meme with your words, in order
  graphicslab picture "a red bicycle"  an AI picture. Uses one of yours
  graphicslab preset matchbox --word "PETAL POWER"  a fill in preset. Uses one of yours
  graphicslab make job.json            anything the lab can do. graphicslab guide explains it
     --for ig-story,yt-thumb           also lay it out for these places
     --to FOLDER                       where files go (Downloads/graphics-lab if you do not say)

  graphicslab claim "how to reach you" ask for the free artwork at ten friends
  graphicslab logout                   sign out on this computer
  graphicslab leave                    delete your account and what the lab keeps about you
"""
import base64, json, os, shutil, subprocess, sys, time, urllib.error, urllib.request, webbrowser
from pathlib import Path

URL = os.environ.get("GRAPHICSLAB_URL", "https://graphicslab.net").rstrip("/")
HOME = Path(os.environ.get("GRAPHICSLAB_HOME") or Path(os.environ.get("XDG_CONFIG_HOME") or Path.home() / ".config") / "graphicslab")
KEY = HOME / "me.json"
TTY = sys.stdout.isatty() and not os.environ.get("NO_COLOR")
bold = lambda s: f"\033[1m{s}\033[0m" if TTY else str(s)
blue = lambda s: f"\033[1;38;2;41;98;255m{s}\033[0m" if TTY else str(s)
many = lambda n, one, more=None: f"{n} {one if n == 1 else more or one + 's'}"

opens = lambda n: f"{n} more friend opens" if n == 1 else f"{n} more friends open"


class Stop(Exception):
    pass


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a):   # your sign-in is only ever sent to the lab itself
        return None


opener = urllib.request.build_opener(NoRedirect)


def saved():
    try:
        d = json.loads(KEY.read_text())
        return d["token"] if d.get("url") == URL else None
    except (OSError, ValueError, KeyError):
        return None


def ask(path, body=None, signed=True):
    head = {"Content-Type": "application/json", "User-Agent": "graphicslab-cli/1.0"}
    if signed:
        t = saved()
        if not t:
            raise Stop("You are not signed in yet. Run: graphicslab join")
        head["Authorization"] = "Bearer " + t
    if not URL.startswith(("https://", "http://localhost:", "http://127.0.0.1:")):
        raise Stop("GRAPHICSLAB_URL must start with https://")
    try:
        with opener.open(urllib.request.Request(f"{URL}/api/m/{path}", None if body is None else json.dumps(body).encode(), head), timeout=300) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        try:
            why = json.loads(e.read()).get("error")
        except ValueError:
            why = None
        raise Stop(why or f"The lab answered {e.code}. Try again in a moment.")
    except (urllib.error.URLError, OSError):
        raise Stop(f"Could not reach {URL}. Check your connection.")


def say(q, default=""):
    if not sys.stdin.isatty():
        try:
            return input().strip() or default
        except EOFError:
            return default
    try:
        return input(q).strip() or default
    except EOFError:
        return default


def keep(token):
    HOME.mkdir(parents=True, exist_ok=True)
    KEY.unlink(missing_ok=True)
    with os.fdopen(os.open(KEY, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w") as f:
        json.dump({"url": URL, "token": token}, f)


def join(a, new=True):
    code = "".join(a[:1])
    if saved():
        try:
            m = ask("me")
            print(f"You are already signed in as {bold(m['name'])}.")
            return status(m)
        except Stop:
            pass
    w = ask("ways", signed=False)
    ways = [k for k in ("github", "email") if w[k]]
    if not ways:
        raise Stop("Sign-ups are not ready yet. Try again soon.")
    if new and not code and w["mode"] == "invite":
        code = say("Your friend's invite code: ")
    way = ways[0]
    if len(ways) == 2:
        way = "email" if say("Sign in with GitHub or email? [GitHub] ").lower().startswith("e") else "github"
    s = {"way": way, "code": code}
    if way == "email":
        s["email"] = say("Your email: ")
    f = ask("start", s, False)
    done = {"id": f["id"]}
    if way == "github":
        print(f"\nGo to {bold(f['url'])}\nand type this code: {blue(f['show'])}\n\nWaiting for you there...")
        try:
            if sys.stdin.isatty():
                webbrowser.open(f["url"])
        except webbrowser.Error:
            pass
        gap = f["wait"]
        while True:
            time.sleep(gap)
            r = ask("finish", done, False)
            if "token" in r:
                break
            gap = max(gap, r["wait"])
    else:
        print("A six digit code is in your inbox. It works for 15 minutes.")
        done["news"] = say("May MLow email you about new art and tools? [y/N] ").lower().startswith("y")
        done["name"] = say("The name to show friends: ")
        for n in range(5):
            try:
                r = ask("finish", {**done, "digits": say("The code: ")}, False)
                break
            except Stop as e:
                if n == 4 or "not the code" not in str(e):
                    raise
                print(e)
    keep(r["token"])
    m = r["me"]
    if not r["new"]:
        print(f"\nWelcome back, {bold(m['name'])}.")
        return status(m)
    print(f"\n{bold('You are in, ' + m['name'] + '.')} You have {many(m['pictures'], 'AI picture')} to start.")
    print("\nMake your first design:\n  graphicslab workflow roof-party \"ROOF PARTY\" \"SATURDAY\" \"COME EARLY\"")
    if r["friend"]:
        print(f"\nWhen it is done, you and {r['friend']} each get {w['bonus']} more pictures.")


def status(m):
    print(f"\n{many(m['pictures'], 'AI picture')} left.  {many(m['friends'], 'friend')} brought in" + (f", {m['waiting']} signed up but yet to make something." if m["waiting"] else "."))
    n = m["next"]
    if n:
        filled = m["friends"]
        print(f"{blue('#' * filled)}{'.' * (n['at'] - filled)}  {opens(n['at'] - filled)} {n['what']}.")
    if m["art"] == "ready":
        print(f"{bold('Your free artwork is ready.')} Run: graphicslab claim \"your email or handle\"")
    elif m["art"] == "asked":
        print("Your free artwork is on MLow's list.")
    print(f"Your code: {blue(m['code'])}   {m['link']}")


def invite(_=None):
    m = ask("me")
    text = f"I make posters and memes in my terminal with the MLow Graphics Lab. Join with my code {m['code']} and we both get {m['bonus']} AI pictures: {m['link']}"
    print("\n" + text + "\n")
    tool = next((t for t in (["pbcopy"], ["wl-copy"], ["xclip", "-selection", "clipboard"], ["clip"]) if shutil.which(t[0])), None)
    if tool and sys.stdout.isatty():
        subprocess.run(tool, input=text.encode(), check=False)
        print("Copied. Paste it to a friend.")
    if m["next"]:
        print(f"{opens(m['next']['at'] - m['friends'])} {m['next']['what']}.")


def put(files, to):
    to = Path(to).expanduser() if to else Path.home() / "Downloads" / "graphics-lab"
    to.mkdir(parents=True, exist_ok=True)
    for f in files:
        name = Path(f["name"]).name
        stem, dot, end = name.rpartition(".")
        p, n = to / name, 2
        while p.exists():
            p, n = to / f"{stem} {n}{dot}{end}", n + 1
        p.write_bytes(base64.b64decode(f["data"]))
        print(p)


def pictures(v):
    """A picture on this computer is read here and sent, because the lab never opens a path or an address."""
    if isinstance(v, dict):
        return {k: pictures(x) for k, x in v.items()}
    if isinstance(v, list):
        return [pictures(x) for x in v]
    if isinstance(v, str) and v.startswith(("~", "/", "./")) and Path(v).suffix.lower() in (".png", ".jpg", ".jpeg", ".webp", ".gif") and Path(v).expanduser().is_file():
        p = Path(v).expanduser()
        kind = p.suffix[1:].lower().replace("jpg", "jpeg")
        return f"data:image/{kind};base64," + base64.b64encode(p.read_bytes()).decode()
    return v


def make(job, o):
    if o.get("for"):
        job["social"] = [x.strip() for x in o["for"].split(",") if x.strip()]
    r = ask("make", pictures(job))
    put(r.get("files", []), o.get("to"))
    m = r["me"]
    if r.get("won"):
        print(f"\n{bold('First one done.')} You and {r['won']['friend']} each got {r['won']['pics']} AI pictures.")
    if m["friends"] == 0 or r.get("won"):
        print(f"Pass it on: your code is {blue(m['code'])}. Run graphicslab invite for a link to send.")


def options(a):
    o, rest = {}, []
    a = list(a)
    while a:
        x = a.pop(0)
        if x in ("--to", "--for", "--word", "--line", "--thing", "--number", "--month", "--colour"):
            if not a:
                raise Stop(f"{x} needs something after it")
            o[x[2:]] = a.pop(0)
        elif x == "--clear":
            o["clear"] = True
        elif x.startswith("--"):
            raise Stop(f"{x} is not something this knows. Run: graphicslab help")
        else:
            rest.append(x)
    return o, rest


def main(argv):
    do, a = (argv[0], argv[1:]) if argv else ("help", [])
    if do in ("help", "-h", "--help"):
        return print(__doc__.strip())
    o, a = options(a)
    if do == "join":
        return join(a)
    if do == "login":
        return join([], False)
    if do == "me":
        return status(ask("me"))
    if do == "invite":
        return invite()
    if do == "top":
        t = ask("top")["top"]
        for n, x in enumerate(t, 1):
            print(f"{n:>2}  {x['name']}  {many(x['friends'], 'friend')}")
        return print("Nobody is on the list yet. Run: graphicslab show on") if not t else None
    if do == "show" and a[:1] in (["on"], ["off"]):
        m = ask("show", {"on": a[0] == "on", "name": " ".join(a[1:])})
        return print(f"You are {'on the list as ' + m['name'] if m['shown'] else 'off the list'}.")
    if do == "list" and a:
        kind, q = (" ".join(a[:2]), a[2:]) if " ".join(a[:2]) in ("blank memes", "free art") else (a[0], a[1:])
        r = ask("list", {"kind": kind, "q": " ".join(q)})
        for x in r["items"]:
            words = " | ".join(w.replace("\n", " ") for w in x.get("words") or [])
            print("  ".join(str(v) for v in (bold(x.get("name") or x.get("title") or x.get("id")), x.get("kind"), words) if v))
        n = r.get("found", len(r["items"]))
        return print(f"\n{n} found" + (f", showing {len(r['items'])}. Add a word to narrow it down." if n > len(r["items"]) else ""))
    if do == "guide":
        return print(ask("guide", {})["guide"])
    if do == "design" and a:
        return make({"design": a[0], "words": a[1:] or None}, o)
    if do == "workflow" and a:
        return make({"workflow": a[0], **({"words": a[1:]} if a[1:] else {})}, o)
    if do == "meme" and a:
        return make({"meme": {"name": a[0], "words": a[1:]}}, o)
    if do == "make" and a:
        t = a[0] if a[0].lstrip().startswith("{") else sys.stdin.read() if a[0] == "-" else Path(a[0]).expanduser().read_text()
        d = json.loads(t)
        if not isinstance(d, dict):
            raise Stop("Send one job, as { ... }")
        return make(d, o)
    if do == "picture" and a:
        r = ask("picture", {"prompt": " ".join(a), "clear": o.get("clear", False)})
        name = "".join(c for c in " ".join(a)[:40] if c.isalnum() or c in " -").strip() or "picture"
        put([{"name": name + ".webp", "data": r["data"]}], o.get("to"))
        n = r["me"]["pictures"]
        return print(f"{many(n, 'AI picture')} left." + (f" Bring a friend and you both get {r['me']['bonus']}: graphicslab invite" if n < 3 else ""))
    if do == "preset" and a:
        blanks = {k: o[k] for k in ("word", "line", "thing", "number", "month") if o.get(k)}
        r = ask("picture", {"style": "-".join(a).lower(), "blanks": {**blanks, **({"colour": o["colour"]} if o.get("colour") else {})}, "clear": o.get("clear", False)})
        put([{"name": "-".join(a).lower() + ".webp", "data": r["data"]}], o.get("to"))
        return print(f"{many(r['me']['pictures'], 'AI picture')} left.")
    if do == "claim" and a:
        ask("claim", {"to": " ".join(a)})
        return print("You are on MLow's list. The artwork comes from MLow in person, so give it a little time.")
    if do == "logout":
        try:
            ask("logout", {})
        finally:
            KEY.unlink(missing_ok=True)
        return print("Signed out.")
    if do == "leave":
        if say("This deletes your account, your code and your pictures. It cannot be undone. Type LEAVE to go ahead: ") != "LEAVE":
            return print("Nothing was deleted.")
        ask("leave", {})
        KEY.unlink(missing_ok=True)
        return print("Your account is deleted. Thank you for making things here.")
    raise Stop(f"That needs a little more. Run: graphicslab help" if do in ("list", "workflow", "design", "meme", "make", "picture", "claim", "show") else f"There is no {do}. Run: graphicslab help")


if __name__ == "__main__":
    try:
        main(sys.argv[1:])
    except (Stop, ValueError) as e:
        sys.exit(str(e))
    except OSError as e:
        sys.exit(f"{e.strerror or e}: {e.filename or ''}".rstrip(": "))
    except KeyboardInterrupt:
        sys.exit("\nStopped.")
