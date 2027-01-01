# MLow Graphics Lab

<img src="logo/graphics-lab-logo.png" alt="Graphics Lab" width="520">

One studio for making art: drop in a photo, a RAW file, a PDF, a video or a GIF, give it a look, add type, export it as anything.

**The quick way in**
- Start with an idea: type your words, pick a shape and a picture, and choose from twelve finished designs
- Make it better: checks a board for words that are hard to read, too small, too near the edge or running into each other, and fixes them. Then it shows the same board in new layouts, colours, letters and looks
- Tap anything on the board and a small bar of the useful changes follows it. New pieces find a clear place by themselves

**What is inside**
- Find free art: one search over The Met, Cleveland Museum of Art, Wikimedia Commons, Wellcome Collection and Openverse. Only pictures whose own record says CC0 (or public domain, if you ask) are shown, the record is checked again when you add one, and the credit stays with the board
- Fill in presets: 234 graphic styles, such as a matchbox, a club crest or a word made of tiles. Change the words in the blanks and Gemini draws it, on its own board or with a clear background.
- Put someone in a meme: pick a character or add a photo, say who they replace, and the whole meme is redrawn as a comic, clay, toys and more. It never makes a realistic photo of a person.
- Merch Market: 27 things to put a board on, from Champion hoodies and Adidas hats to canvases, journals, mugs and acrylic trays. Print the front and the back, embroider the chest, add your own label. The print is laid on the cloth to the inch and bends with the folds. Order it or sell it, with real shipping prices to 240 countries, and add it to any website. Makers get a share.
- Send to: pass a board to any other tool and bring it back, still or moving. Take it apart again to edit the words.
- Make with Gemini: describe the missing piece and get it with a clear background, change a layer in words, or split a picture into layers. The price is on the button, there is a daily limit, and everything made is kept. Off until you turn it on
- Meme maker: 2,039 popular memes and GIFs to search, each with its own places for the words, six styles, caption ideas, and 44 blank formats of our own. The pictures are loaded when you pick one and belong to their owners, so keep those to jokes
- A command line tool with sign-ups, invite codes and bonuses for bringing friends: see `cli/README.md`. Off until you turn it on
- 1,841 emojis in 3D, flat, one colour and moving, GIF search over the old web and Wikimedia Commons
- 380 word stickers in 32 shapes, plus 240 teams in their colours (drawn here, no official badges). Save a sticker pack for WhatsApp and Telegram, or a sheet to print and cut
- 287 one-click looks and 186 effects: long shadows, 3D blocks, neon edges, dithers, print inks, glitches, paint, mosaics, printed surfaces, and a Viral shelf (pocket camera, movie still, liquid chrome, torn poster, scanner drag, photocopy zine)
- The full MOSH LAB, Spinlab, SVG Forge 3D, M.Texture, GLSL Studio, Clearframe and Art Sheets. Send a layer in, bring the picture back
- A converter for HEIC, RAW, JPG, PNG, PDF, SVG, TIFF, WebP, AVIF, MP4, MOV, GIF, MP3 and more
- 538 Memories designs (tickets, maps, clocks, cards, transit signs, jerseys) to fill in with your own words, with 16 treatments (kaleidoscope, echo, melt, outlines and more), locks, a second design to mix in, and Surprise me
- 400 object fonts, full A to Z with numbers: ketchup, chains, alphabet blocks, bacon, worms, neon, and 200 after great artists from Leonardo to Kara Walker. Type a word, then bend it, bounce it, or mix two fonts
- Painted by hand: put any picture or lettering into one of those 200 manners, or into gold, stained glass, zebra or oil slick
- 348 repeat patterns you can recolour, turn, scatter or fill with your own art
- Smart collages: 13 arrangements that measure the real outline of every piece, keep clear of your words and leave room to breathe
- 426 designs for posters, covers, posts, menus, tickets and signs, made of layers you can edit
- Poster Studio: 24 ways to build a poster in flat inks, 12 ink sets, print screens (dots, lines, waves, grain), printer's marks and a column grid. Every word, shape and ink stays its own layer. Split any picture into 1 to 4 inks. Save a Photoshop file with layers, a layered SVG, a black film for each ink, or every layer as PNG
- 240 workflows: pick a job, type your words, and it is made. `/guide` explains them to people and `/guide/bots` to AI assistants
- Shared designs: members put their own up, MLow looks at each one, and makers earn AI pictures when people use them. See `CONTRIBUTING.md`
- 6,522 cutouts, prints, backgrounds and flat shapes with clear backgrounds, sorted and searchable. Most are by MLow (see the terms in `ART-LICENSE.md`); the rest are free to use, with a credit on each
- Quote cards for guests, speakers and customers, in eight styles
- Every size: one design laid out again for 28 places, from an Instagram story to a YouTube thumbnail, with nothing cut off
- 14 mock-up scenes: gallery wall, subway, billboard, taxi, shirts, screens
- Works with AI: Claude, ChatGPT, Grok, Muse or a script can find designs, make pieces and get the files back with no window open. See `agent/README.md`
- Onchain: packs a finished piece into a folder ready for ABX. It never sends or mints
- Publish: carousels, profile grids, print sheets with bleed and crop marks, icons, screen print plates, seamless repeats, colour cards
- N3W Redacted and N3W Skyline, MLow's own typefaces, and 47 open fonts
- Ten drawing generators, a logo maker, lettering, vector tracing, background removal, city maps, QR codes
- Boards with layers, pick several at once to line up and space, blends, crops, guides, undo and redo. Work is kept in the browser as you go. Loops export as GIF or MP4
- Press Cmd K to find any tool, look, effect or design

The logo was drawn with the lab: Anton lettering, with one effect per patterned letter (rings, lines, waves, dots). Source: `logo/make-logo.js`.

**Who owns what**

The code is MIT. The art is © 2026 MLow, all rights reserved: the pictures, characters, cutouts, logos, pictures of posters, and the N3W Redacted and N3W Skyline typefaces. It is here so the lab can run. Read `ART-LICENSE.md` before you use any of it.

**Run it**

    docker build -t graphics-lab .
    docker run -p 8080:8080 graphics-lab

**Share it with a password**

    docker run -p 8080:8080 -e LAB_PASSWORD="a long phrase" graphics-lab

Set `LAB_PASSWORD` and nothing loads until it is typed: not the pages, the pictures, the saved boards or the AI connection. Put it behind HTTPS, since the sign-in cookie needs it. Everyone with the password shares the same saved boards. Wrong guesses are limited, and changing the password signs everyone out. `LAB_HIDE=apps/pixel,art/alice.jpg` leaves parts out. The code is `server/gate.py`, and `server/gatetest.py` tries to get past it.

Then open http://localhost:8080.

To turn on Gemini, set `LAB_GEMINI` to your own Google Cloud project, with the Vertex AI API on and an account that may use it. `LAB_GEMINI_DAY` is the most it may spend in a day, in dollars (10 if you leave it out). Prices shown are Google's list prices from December 2026, in `server/find.py`. Do not turn it on in a copy that strangers can open: they would be spending your money.

The build runs `server/smoke.py`, `server/findtest.py`, `server/converttest.py` and `server/agenttest.py`, so it stops if a tool or a file type breaks.

The mock-up scenes and paper textures were generated with Dreamina for this lab.

The artist fonts are tributes to a way of handling paint, ink or stone, drawn by code in `web/painters.js` from the recipes in `web/artists.js`. They copy no artwork, and no artist or estate is connected with them. The hundred masters and hundred moderns are one selection, not a ranking.

**Not in this public copy**: photographs by other people, saved boards, and The MLow Show Card Studio, which holds guests' pictures. The quote cards here are the general version.

**License**: the code is MIT. Bundled tools and fonts keep their own licenses, all in `web/licenses/`. MLow's art, marks and the two N3W fonts are all rights reserved, see `ART-LICENSE.md` at the top of this repository.

## Accounts, top-ups and other apps
Off until `LAB_JOIN` is set. `server/members.py` has the invites, `server/pay.py` the Shop Pay and USDC top-ups, and `server/connect.py` the sign-in that lets Claude and ChatGPT use a member's account. The settings are listed at the top of each file. The Photoshop and Canva panels are in `plugins/`.

## Merch Market
Off until `LAB_MERCH=on`. `server/market.py` lists the settings. `server/merchmake.py` holds every price and all the postage, reads the printer's current costs, refuses anything that would lose money, and writes `web/merch.json`. `server/markettest.py` runs it all with a stand-in shop and printers.

The blank garments in `web/blanks` are measured, so an inch on screen is an inch on the garment (`views.json`). When an order is placed, the printer's own print area is read and used. Orders are paid through Shopify, then go to Printful as drafts, to Printify for trays, or wait on an order desk to be placed by hand. Trays, pencil sets and silk screen are priced by hand for each order.
