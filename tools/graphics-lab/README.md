# MLow Graphics Lab

One studio for making art: drop in a photo, a RAW file, a PDF, a video or a GIF, give it a look, add type, export it as anything.

**What is inside**
- 107 one-click looks and 105 effects: dithers, print inks, glitches, paint, mosaics, printed surfaces
- The full MOSH LAB, Clearframe, Art Sheets, M.Texture and SVG Forge 3D
- A converter for HEIC, RAW, JPG, PNG, PDF, SVG, TIFF, WebP, AVIF, MP4, MOV, GIF, MP3 and more
- Ten drawing generators, a logo maker, lettering, vector tracing, background removal, city maps, QR codes
- Boards with layers, blends and crops. Loops export as GIF or MP4

**Run it**

    docker build -t graphics-lab .
    docker run -p 8080:8080 graphics-lab

Then open http://localhost:8080. The build runs `server/smoke.py` and `server/converttest.py`, so it stops if a tool or a file type breaks.

**Not in this public copy**: the Memories designs (`web/memories/`), the N3W Redacted and N3W Skyline font files, photographs by other people, and saved boards. The lab leaves those parts out when the files are missing.

**License**: the code is MIT. Bundled tools and fonts keep their own licenses, all in `web/licenses/`. MLow's art and marks are all rights reserved, see `ART-LICENSE.md` at the top of this repository.
