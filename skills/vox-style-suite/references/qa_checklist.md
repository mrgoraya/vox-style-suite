# QA checklist (every chapter, before showing the user)

Run `node scripts/stills.mjs src/index.ts ch01 --step 2` and look at **every** tile of every sheet, then open full-size stills of anything doubtful (`--at 12.5 --scale 1`). For a Short use `--step 0.5`.

## Overlaps (the most common fault)
- [ ] No text on text: tags, scribbles, ransom tiles, map labels, FIG card, captions.
- [ ] Map labels hidden (`hide:`) while a sticker, tag or number covers their spot.
- [ ] The FIG card doesn't cover the place the narration is talking about.
- [ ] Circles go around the thing, arrows end at the thing, and neither crosses words.
- [ ] Two stickers never touch; tiles and tags clear the edges of photos.

## In frame and readable
- [ ] Nothing cut off by the frame edge, also at the end of a camera drift.
- [ ] Text readable at phone size (look at the sheet from arm's length).
- [ ] 9:16: nothing important in the bottom 300 px or the right 120 px (app buttons).
- [ ] No empty frame for more than about 1 s, unless it's meant.

## Truth
- [ ] Every number, date, name and label matches `research/brief.md`, spelled the same everywhere.
- [ ] Every item in the fact-check log is fixed in the voice **and** on screen.
- [ ] Recreated documents and newspapers don't pass as real scans; AI images aren't presented as archive photos.
- [ ] Pins sit on the right coordinates; borders match the year, or the screen says "today".

## Timing and sound
- [ ] Each element lands on its word (within about 0.1 s), never early on a reveal.
- [ ] Picture and voice still match at the end of the last chapter.
- [ ] Something always moves; no frozen or black frames; sweeps cover the content swap.
- [ ] Loudness about -14 LUFS, SFX under the voice, no music unless asked.

## Finish
- [ ] New version number; no older render overwritten or deleted.
- [ ] Thumbnail readable at 320x180.
