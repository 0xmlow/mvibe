# MLow Graphics Lab

<img src="logo/graphics-lab-logo.png" alt="Graphics Lab" width="520">

One studio for making art: drop in a photo, a RAW file, a PDF, a video or a GIF, give it a look, add type, export it as anything.

**What is inside**
- 139 one-click looks and 131 effects: dithers, print inks, glitches, paint, mosaics, printed surfaces, and a Viral shelf (pocket camera, movie still, liquid chrome, torn poster, scanner drag, photocopy zine)
- The full MOSH LAB, Spinlab, SVG Forge 3D, M.Texture, GLSL Studio, Clearframe and Art Sheets. Send a layer in, bring the picture back
- A converter for HEIC, RAW, JPG, PNG, PDF, SVG, TIFF, WebP, AVIF, MP4, MOV, GIF, MP3 and more
- 538 Memories designs (tickets, maps, clocks, cards, transit signs, jerseys) to fill in with your own words, in five shapes, with letter styles, colours and twelve variations at a tap
- 316 designs for posters, covers, posts, menus, tickets and signs, made of layers you can edit
- 2,625 cutouts by MLow with clear backgrounds, sorted and searchable, to use in your own art (see the terms in `ART-LICENSE.md`)
- Quote cards for guests, speakers and customers, in eight styles
- Every size: one design laid out again for 28 places, from an Instagram story to a YouTube thumbnail, with nothing cut off
- 14 mock-up scenes: gallery wall, subway, billboard, taxi, shirts, screens
- Works with AI: Claude, ChatGPT, Grok, Muse or a script can find designs, make pieces and get the files back with no window open. See `agent/README.md`
- Onchain: packs a finished piece into a folder ready for ABX. It never sends or mints
- Publish: carousels, profile grids, print sheets with bleed and crop marks, icons, screen print plates, seamless repeats, colour cards
- N3W Redacted and N3W Skyline, MLow's own typefaces, and 47 open fonts
- Ten drawing generators, a logo maker, lettering, vector tracing, background removal, city maps, QR codes
- Boards with layers, blends, crops, guides, undo and redo. Work is kept in the browser as you go. Loops export as GIF or MP4
- Press Cmd K to find any tool, look, effect or design

The logo was drawn with the lab: Anton lettering, with one effect per patterned letter (rings, lines, waves, dots). Source: `logo/make-logo.js`.

**Run it**

    docker build -t graphics-lab .
    docker run -p 8080:8080 graphics-lab

Then open http://localhost:8080. The build runs `server/smoke.py`, `server/converttest.py` and `server/agenttest.py`, so it stops if a tool or a file type breaks.

The mock-up scenes and paper textures were generated with Dreamina for this lab.

**Not in this public copy**: photographs by other people, saved boards, and The MLow Show Card Studio, which holds guests' pictures. The quote cards here are the general version.

**License**: the code is MIT. Bundled tools and fonts keep their own licenses, all in `web/licenses/`. MLow's art, marks and the two N3W fonts are all rights reserved, see `ART-LICENSE.md` at the top of this repository.
