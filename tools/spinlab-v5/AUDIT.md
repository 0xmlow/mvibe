# Audit log

Spinlab 6.1 was audited in-house, then by GPT-6.3 Astra and Gemini 4 Carbon in four rounds.
Every finding was checked against the code before anything changed.

## Phase 0: in-house audit
Fixed: see `CHANGELOG.md`, 6.1.

Evidence: `npm test` 6 of 6. Smoke batch 11 of 11 (`runs/v6-smoke.json`). Edge batch: a broken GLB and an unknown
world fail alone, exit code 1, and the three jobs after them render. MP4 checked with ffprobe: 90
frames, 30 fps, 3.000 s, bt709. GPU textures level at 31 after ten world changes (they used to climb).
