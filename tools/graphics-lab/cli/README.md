# graphicslab, the command line tool

One Python file, nothing else to install. People sign up, get their own invite code, and make memes, designs and AI pictures from a terminal.

```
curl -fsSL https://graphicslab.net/i/THEIR-CODE | sh
graphicslab join THEIR-CODE
graphicslab meme "Drake Hotline Bling" "Doing it later" "Doing it now"
graphicslab invite
```

`graphicslab help` lists everything. These addresses only work when the lab it talks to has sign-ups switched on.

## How the invites go round

1. You join and get 3 AI pictures and your own code.
2. A friend joins with it and makes a first design. You both get 10 more pictures.
3. The tool tells your friend their own code right then, and it starts again.

| Friends | What opens |
|---|---|
| 3 | Letters made of real things |
| 5 | Print, PDF and video files |
| 10 | A free artwork from MLow, for the first 25 people |

## Keeping it fair

- A friend counts only after making something. Each friend counts once.
- GitHub accounts under 30 days old, and people on the same connection as the person who invited them, may join but earn nobody a bonus.
- All the spellings of one Gmail address are one person. Throwaway email addresses are refused.
- Ten paid friends a day, fifty in all. One level only: nobody earns from friends of friends.
- AI pictures also share one daily money limit, so the bill cannot run away.
- Leaving deletes the account. One fingerprint stays, so the welcome bonus cannot be taken twice.

## Switching it on for your own lab

| Setting | What it does |
|---|---|
| `LAB_JOIN` | `invite` (a code is needed) or `open` (anyone). Leave it out and sign-ups are closed |
| `LAB_GITHUB` | Client id of a GitHub OAuth app with device flow turned on. No secret is needed |
| `LAB_MAIL_KEY`, `LAB_MAIL_FROM` | A Resend key and sending address, for email codes |
| `LAB_MEMBER_DAY` | Most dollars a day all members' AI pictures may cost. 1 if you do not say |
| `LAB_ART_GIFTS` | How many free artworks there are. 25 if you do not say |
| `LAB_SITE` | The lab's public address, used in links |

Run in `server/`: `python members.py code LAUNCH 50` makes a first code for 50 people, `python members.py owed` lists who is waiting for an artwork, and `python members.py count` shows how it is going.
