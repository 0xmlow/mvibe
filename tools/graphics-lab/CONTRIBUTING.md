# Add your work to the Graphics Lab

Two ways in. MLow looks at everything before it goes up.

## The easy way, in the lab
1. Make something on your board.
2. Open Designs, then Shared designs, then Share what is on your board.
3. Give it a name, say what it is for, tick the box and press Share it.

## By pull request
1. Save your design as a file in `community/`. The format is in `community/README.md`.
2. Check it: `python server/shelf_check.py community/*.json`
3. Open a pull request against the `graphics-lab` branch with a picture of the design.

Put your invite code in `"code"` and you earn the same as people who share in the lab.

## What you get
- 5 AI pictures when your design goes on the shelf, up to ten designs.
- 1 more for each new person who makes something with it, up to 10 a day.
- Every shared design has its own page with your name and your invite. A friend who joins there and makes a first design brings you both 10 AI pictures.
- Your name stays on your design.

Using your own design does not count, and neither does a brand new account.

## What fits
- Use pictures, cutouts, fonts and patterns from the lab. No photos of your own, links or logos of other companies.
- Say one thing clearly. Keep the words short, so the next person can swap in theirs.
- You share your design under CC BY 4.0: anyone may use and change it, with credit. MLow's art inside it stays MLow's, on the terms in `ART-LICENSE.md`.

## Who owns what
- Your design stays yours. You give everyone permission to use it, and MLow permission to show it in the lab.
- MLow's art stays MLow's. Sending a design or code here does not give you, or anyone who copies it, rights to that art.
- Only send what you made yourself, or what you are free to share.

## Code and workflows
Fixes are welcome. The built in workflows are in `tools/workflows.py`; run it to write `web/workflows.json`. Run the tests named in the `Dockerfile` before you send code. Code is MIT.
