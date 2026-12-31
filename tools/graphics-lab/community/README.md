# Shared designs

One JSON file for each design. These load when the lab starts.

    {
      "name": "Late show",
      "about": "A poster for a late show",
      "by": "Your name",
      "code": "YOUR INVITE CODE, or leave it out",
      "license": "CC BY 4.0",
      "board": { "w": 1080, "h": 1350, "ground": "#ffffff", "layers": [ ... ] }
    }

`board` is what the lab saves: press Save on a board to get the file, then copy its `w`, `h`, `ground` and `layers`.

Check your file with `python server/shelf_check.py community/*.json`. It needs nothing installed.
