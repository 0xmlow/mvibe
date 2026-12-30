# Graphics Lab in other apps

Everyone needs a lab account. The account page is in Tools, then Account.

| App | How | State |
|---|---|---|
| Claude | Settings, Connectors, Add custom connector, paste `https://graphicslab.net/connect` | Tested with stand-ins, not yet with Claude itself |
| Claude Code | `claude mcp add --transport http graphics-lab https://graphicslab.net/connect` | Same |
| ChatGPT | Settings, Apps, make a new one with the same address (needs developer mode) | Same |
| Photoshop 25 or newer | The `photoshop` folder. Open it in Adobe's UXP Developer Tool and press Load. Package makes a `.ccx` file to share | Not yet run inside Photoshop |
| Canva | The `canva` folder. Make a project with `npx @canva/cli@latest apps create`, replace its `src/app.tsx` with ours, allow the origin the Canva page shows, then `npm start` | Not yet run inside Canva. Needs a Canva developer account and Canva's review |
| Muse | Takes the same address through its connector platform, after Meta checks the business | Not applied for |

A connected app can find designs, make designs and use that person's AI pictures. It cannot buy anything, sign them out, close the account or open saved boards.
