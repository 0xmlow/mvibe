"""How to use the lab: one page for people, one plain page for bots. Both are open to anybody, and hold nothing private."""
import html, json, math, mimetypes, re

mimetypes.add_type("image/webp", ".webp")   # the server's own list leaves it out

from starlette.responses import HTMLResponse, JSONResponse, PlainTextResponse
from starlette.routing import Route

import gate, members as M

FLOWS = json.loads((gate.WEB / "workflows.json").read_text())
BY = {w["id"]: w for w in FLOWS}
OPEN = re.compile(r"/(guide(/bots)?|llms\.txt|robots\.txt|workflows\.json|workflows/[a-z0-9-]{2,60}\.webp|api/agent/file/[\w-]{20,60}|\.well-known/oauth-(protected-resource|authorization-server)(/connect)?)")
LIB = M.SITE + "/library/mcp"
LAB = M.SITE + "/connect"


def find_flows(q="", group="", limit=12):
    """Every word counts, the name counts most, and one missing word does not empty the list."""
    w = [x for x in re.findall(r"[a-z0-9]+", str(q).lower()) if x not in ("a", "an", "the", "for", "my", "me", "make", "of", "to", "some", "something", "please", "create", "design", "about", "and", "with", "i", "want", "need")]
    stem = lambda x: x[:-1] if len(x) > 3 and x.endswith("s") else x
    title = lambda f: (f["name"] + " " + f["id"]).lower()
    rest = lambda f: (f["group"] + " " + f["about"] + " " + " ".join(map(str, f["words"]))).lower()
    rare = {x: math.log(1 + len(FLOWS) / (1 + sum(stem(x) in title(f) + rest(f) for f in FLOWS))) for x in w}   # birthday says more than party

    def score(f):
        return sum(rare[x] * (3 if stem(x) in title(f) else 1 if stem(x) in rest(f) else 0) for x in w)
    L = [(score(f), -n, f) for n, f in enumerate(FLOWS) if not group or str(group).lower() in f["group"].lower()]
    L = sorted((x for x in L if x[0] or not w), key=lambda x: x[:2], reverse=True)
    return {"found": len(L), "workflows": [{"id": f["id"], "name": f["name"], "group": f["group"], "for": f["about"], "example_words": f["words"], "example_picture": f"{M.SITE}/workflows/{f['id']}.webp" if not f["make"].get("library") else None, **({"uses": "3D library"} if f["make"].get("library") else {})} for _, _, f in L[:max(1, min(200, int(limit or 12)))]], "groups": list(dict.fromkeys(f["group"] for f in FLOWS))}


BOTS = f"""# MLow Graphics Lab and 3D library: instructions for bots

Read this if you are Claude, ChatGPT, Grok, Grok Bot, Muse or any other assistant. People have their own page: {M.SITE}/guide

## First, connect
The website is behind a sign in. Opening {M.SITE} in a browser shows only a door. Do not try to work through the web page. Use the tools.

There are two connectors. Both are MCP over HTTP (Streamable HTTP), with OAuth sign in.
- {LIB}  MLow's own connector: designs, workflows and the 3D library. The person signs in with the library password.
- {LAB}  For members: designs and workflows, on their own account. {"Open now." if M.MODE else "Not open yet."}

If you do not have these tools: say so plainly, give the person the address above, and tell them where to add it.
- Claude: claude.ai/customize/connectors, the plus button, Add custom connector.
- Grok app: grok.com/connectors, New Connector, Custom.
- Grok Bot: the person asks you to add the MCP server at that address, then signs in on the card you show.
- ChatGPT: Settings, Apps, make a new one.
Never ask the person to paste a password into the chat. They type it on the sign in page only.

## The short way: three calls
1. find_workflow {{"words":"birthday party"}}
2. run_workflow {{"id":"roof-party","words":["ROOF PARTY","SATURDAY","COME EARLY"]}}
3. Show the person the picture and its link. Ask what to change. Run it again with the change.

On the members' connector the same two calls are: list {{"kind":"workflows","q":"birthday party"}} then make {{"workflow":"roof-party","words":["ROOF PARTY","SATURDAY","COME EARLY"]}}.

## Rules that keep the result good
- Start from a workflow. There are {len(FLOWS)}. Build from nothing only when no workflow fits.
- Words go in the order the example shows. Send null to keep an example word. Send an empty string to leave a line out.
- Keep the headline short. One to four words look best. Put dates and places in the smaller lines.
- Never leave the example words in by accident. If you do not know the date or place, ask.
- Use the person's facts exactly. Do not make up quotes, prices, dates or numbers.
- Do not guess ids or names. Copy them from a search result. If a call fails, its message says what to do next.
- Look at the picture before you describe it. Never say something was made unless a file came back.
- Links to files work for one hour. Links to 3D models work for one day. Neither should be posted in public.
- If a result has credits, show them.
- Ask before using AI pictures on somebody's account. Workflows and designs are free.

## What a person says, and what to call
- "Make a flyer for my roof party on Saturday": find_workflow {{"words":"party flyer"}}, then run_workflow with their words.
- "Same thing for Instagram stories": run it again with "size":"ig-story".
- "Every size": run it again with "social":["ig-portrait","ig-story","x-post","yt-thumb"]. Use find_graphics {{"kind":"formats"}} for the exact ids.
- "Put it on a billboard": run it again with "mockup":"<id from find_graphics kind mockups>".
- "A meme about Mondays": find_workflow {{"words":"meme"}}, pick one that fits the joke, send the words.
- "Write my name in ketchup": find_workflow {{"words":"ketchup"}}, or make_design with an object letters layer.
- "I need a pigeon": find_graphics {{"kind":"cutouts","q":"pigeon"}}.
- "Find me a 3D hydrant": search_models {{"words":"hydrant"}}, then look_at_models, then get_models.

## The 3D library, on {LIB}
1. search_models with one or two plain words. "hydrant" works. "a cinematic red New York hydrant" does not.
2. look_at_models with the ids. Pick by eye, not by name.
3. get_models with "copy":"web" for a website, "game" for a game, "full" for film. It gives links and credit lines.
4. library_builds and library_kits have whole scenes, skies, surfaces, fonts and logos.
Models are GLB, in metres, Y up. Show every credit line where the model is used.

## Building your own design
Call how_to (or guide on the members' connector) for the layer format. Then make_design (or make).

## If it goes wrong
- 401: the person is not signed in to the connector. Ask them to connect it again.
- "No workflow called": search again with a plainer word.
- "Nothing matches": use one word, not a sentence.
- The words look cramped: shorten them, or break the headline with \\n.
- A link says the file has gone: run the same call again.

## The full list
{M.SITE}/workflows.json has every workflow with its example words. Each example picture is at {M.SITE}/workflows/ID.webp
"""

STYLE = """body{display:block;padding:32px 24px 96px}main{width:min(100%,1040px);margin:auto}img{height:28px}h1{font-size:clamp(48px,10vw,112px);margin:0 0 20px}h2{font-size:clamp(24px,3.4vw,34px);line-height:1.15;letter-spacing:-.02em;margin:64px 0 12px}h3{font-size:18px;margin:26px 0 6px}main p,main li{max-width:62ch}ol,ul{padding-left:22px;margin:0 0 16px}li{margin:6px 0}main>img{margin-bottom:48px}
.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 40px}pre,.say{margin:0;padding:12px 14px;border-radius:12px;background:#fff;border:1px solid #c5ccd2;font:15px/1.45 system-ui,sans-serif;white-space:pre-wrap;overflow-wrap:anywhere;user-select:all;-webkit-user-select:all}pre{background:#0d0d0d;color:#fff;border:0;font-family:ui-monospace,Menlo,monospace;margin:0 0 16px}
nav{display:flex;flex-wrap:wrap;gap:8px 20px;margin:0 0 8px}.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:28px 18px;margin:16px 0 0}.cards figure{margin:0;min-width:0}.cards img{display:block;width:100%;height:auto;aspect-ratio:1;object-fit:contain;background:#d9dee3;border-radius:14px;margin:0 0 8px}.cards b{display:block;line-height:1.25}.cards span{display:block;font-size:15px;color:#3b4650}
details{margin-top:6px}summary{cursor:pointer;color:#1b4fe0;font-size:15px;min-height:32px}table{border-collapse:collapse;width:100%}td{vertical-align:top;padding:12px 16px 12px 0;border-top:1px solid #aab3bb}td:first-child{font-weight:600;width:36%}"""


def people():
    e, groups = html.escape, list(dict.fromkeys(f["group"] for f in FLOWS))
    slug = lambda g: re.sub(r"[^a-z0-9]+", "-", g.lower())
    card = lambda f: f'<figure>{"" if f["make"].get("library") else f"""<img loading="lazy" src="/workflows/{f["id"]}.webp" alt="{e(f["name"], True)}">"""}<b>{e(f["name"])}</b><span>{e(f["about"])}</span><details><summary>What to say</summary><div class="say">{e(f["say"])}</div></details></figure>'
    lists = "".join(f'<h2 id="{slug(g)}">{e(g)}</h2><div class="cards">{"".join(card(f) for f in FLOWS if f["group"] == g)}</div>' for g in groups)
    rows = [("The AI says it cannot open the site", "It went to the web page, which is locked. It needs the connector. Add the address above, sign in, and start a new chat."),
            ("It talks about a design but shows nothing", "Say: use the Graphics Lab tool, and show me the picture. If it still shows nothing, the connector is not switched on in that chat."),
            ("It picked something odd", "Name the workflow. For example: use the workflow roof-party."),
            ("The example words are still there", "Give it the exact words, one for each line."),
            ("The link stopped working", "Links to pictures last one hour. Ask for it again."),
            ("It asks for your password in the chat", "Do not type it there. The password only goes on the sign in page at graphicslab.net.")]
    join = f"""<p>Bring your own account. <a href="/door">Sign up here</a>, then give your AI this address:</p><pre>{LAB}</pre><p>MLow uses this one, with the library password. It has the 3D models too:</p>""" if M.MODE else f"""<p>Accounts for everybody are not open yet. This address is for MLow and needs the library password:</p>"""
    body = f"""<h1>How to use the lab</h1><p>Pick a job, type your words, and it is made. You can do it on the site, or ask Claude, ChatGPT or Grok to do it for you.</p>
<nav><a href="#site">On the site</a><a href="#ai">With your AI</a><a href="#say">What to say</a><a href="#wrong">If it goes wrong</a>{"".join(f'<a href="#{slug(g)}">{e(g)}</a>' for g in groups)}</nav>
<h2 id="site">On the site</h2><ol><li>Open <a href="/">the lab</a>, then Designs, then Workflows.</li><li>Tap a picture you like and type your own words.</li><li>Tap Use this. The design opens on your board.</li><li>Double click any words to change them. Drag anything to move it.</li><li>Press Export for one picture. Open Sizes, then Every size, to get it for each place you post.</li></ol>
<h2 id="ai">With your AI</h2><p>Your AI needs to be connected one time. After that you only talk to it.</p>{join}<pre>{LIB}</pre>
<div class="two"><div><h3>Claude</h3><ol><li>Open <a href="https://claude.ai/customize/connectors">claude.ai/customize/connectors</a>.</li><li>Press the plus button, then Add custom connector.</li><li>Paste the address and sign in on the page that opens.</li></ol></div>
<div><h3>Grok, the app or website</h3><ol><li>Open <a href="https://grok.com/connectors">grok.com/connectors</a>.</li><li>Press New Connector, then Custom.</li><li>Paste the address and sign in on the page that opens.</li><li>Start a new chat.</li></ol></div>
<div><h3>Grok Bot</h3><ol><li>Say: add the MCP server at the address above.</li><li>Sign in on the card it shows you.</li><li>In your next message type @ and pick it, then say what you want.</li></ol></div>
<div><h3>ChatGPT</h3><ol><li>Open Settings, then Apps.</li><li>Make a new one and paste the address.</li><li>Sign in, then start a new chat.</li></ol></div></div>
<p>Apps move their buttons around. If yours looks different, search its settings for the word connector.</p>
<h2 id="say">What to say</h2><p>Say what it is for, then the exact words. Tap a line to select all of it.</p>
<div class="two">{"".join(f'<p class="say">{e(t)}</p>' for t in ["Use the Graphics Lab. Find a workflow for a birthday party. Show me three to pick from.", "Use the workflow roof-party. Words: ROOF PARTY, SATURDAY, COME EARLY. Show me the picture.", "Now make the same one for an Instagram story.", "Make the headline shorter and the background pale blue.", "Use the Graphics Lab. Find me a cutout of a pigeon and put it on a poster that says GOOD MORNING.", "Use the 3D library. Find a fire hydrant. Show me pictures first, then give me the web copy and its credit."])}</div>
<h2 id="wrong">If it goes wrong</h2><table>{"".join(f"<tr><td>{e(a)}</td><td>{e(b)}</td></tr>" for a, b in rows)}</table>
<p style="margin-top:16px">Your AI has its own instructions. If it is struggling, send it this: <b>{M.SITE}/guide/bots</b></p>
<h2>All {len(FLOWS)} workflows</h2><p>Each one has the sentence to give your AI. Change the words to yours.</p>{lists}"""
    return M.sheet("How to use it", body).replace("</style>", STYLE + "</style>")


HEAD = {**gate.HEAD, "cache-control": "public, max-age=300", "content-security-policy": gate.HEAD["content-security-policy"].replace("img-src data:", "img-src 'self' data:")}
made = []


async def page(request):
    if not made:
        made.append(people())
    return HTMLResponse(made[0], headers=HEAD)


async def bots(request):
    return PlainTextResponse(BOTS, headers={"cache-control": "public, max-age=300", "x-robots-tag": "noindex", "access-control-allow-origin": "*"})


async def robots(request):
    return PlainTextResponse(f"User-agent: *\nAllow: /guide\nAllow: /llms.txt\nDisallow: /\n# Assistants: read {M.SITE}/guide/bots\n")


routes = [Route("/guide", page), Route("/guide/bots", bots), Route("/llms.txt", bots), Route("/robots.txt", robots)]
