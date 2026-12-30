# Use the lab from any AI

The lab works with no window open. Claude, ChatGPT, Grok, Muse, Codex or a script can search its designs and cutouts, make finished pieces, lay them out for every social size and get the files back.

There are four ways in. They all do the same three jobs: `guide`, `list` and `make`.

| Way in | Good for |
|---|---|
| `python3 agent/lab.py mcp` | Claude Code, Claude desktop, Codex and any app that runs MCP tools on this computer |
| `POST /mcp` | Apps that connect to an MCP address |
| `/openapi.json` | ChatGPT actions, and automation tools that read OpenAPI |
| `python3 agent/lab.py make '...'` or `POST /api/agent` | Scripts, or an AI that can only run commands |

## Claude Code

```
claude mcp add graphics-lab -- python3 /path/to/graphics-lab/agent/lab.py mcp
```

## Any app with an MCP settings file

```json
{"mcpServers": {"graphics-lab": {"command": "python3", "args": ["/path/to/graphics-lab/agent/lab.py", "mcp"]}}}
```

Install the server parts once with `pip install -r server/requirements.txt`. Google Chrome or Chromium must be on the computer. The first job starts both.

## A first job

```
python3 agent/lab.py list designs party
python3 agent/lab.py make '{"design":"Party, big object","words":["ROOF PARTY"],"social":["ig-story","yt-thumb"]}'
```

`list` with kind `free art` searches open museum collections for CC0 pictures. Use an id it gives you, such as `met-436524`, as a picture in `make`. Making pictures with Gemini costs money, so it is only in the studio, on a person's own click.

`python3 agent/lab.py guide` prints everything `make` can take: words, pictures, cutouts, looks, mock-ups, quote cards, your own layers, video and PDF.

## Letting an online assistant in

ChatGPT, Grok and Muse on the web can only reach a public address. A lab on your own computer, or one behind a Google sign-in, is not public. If you decide to open one, set `LAB_AGENT_KEY` on the server first. Every request then has to send that key, as `X-Lab-Key` or as a bearer token.

## What it will not do

It does not open web addresses it is given, post anything, send money or mint. Pictures must come from the lab, or be sent with the job. Links to finished files last an hour.

## Memes, stickers and emojis

`list` with kind `memes`, `blank memes`, `emojis`, `stickers` or `teams`, then:

```json
{"meme": {"name": "Two Buttons", "words": ["Finish the poster", "Add one more flower", "Me at 3 am"], "style": "Classic"}}
```

In your own layers, `t: "s"` is a sticker (`shape`, `text`, `fill`, `ink`, `trim`) and `t: "e"` is an emoji (`name`). Popular meme pictures belong to their owners. The `blank memes` are ours and safe for anything.
