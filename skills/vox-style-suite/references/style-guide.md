# Vox style — frame-by-frame style guide

Taken from three reference edits, studied at 2 fps (contact sheets) and 10 fps (motion strips):

- **A. Atlas collage** (1920×1080, 30 fps, 44 s, history of a land purchase): engraved old map, FIG card, ransom numbers. This is the cleanest look and the default.
- **B. Paper wall + light** (1280×720, 30 fps, 30 s, shipwreck story): grey paper wall, moonlight beam, big Didone date, torn-paper ocean, evidence board.
- **C. Warm desk / dramatic** (540×960, 30 fps, 39 s, vertical): warm paper with window-blind shadows, tilted engraving cards with a red marker bar, photoreal AI scenes, word-by-word caption pill, iris wipe.

What all three share is the core of the style. Copy it every time:

1. **Everything sits on paper.** Each element looks printed, cut out or drawn on a physical surface: texture, grain, soft shadows, torn edges. Nothing is a flat digital rectangle.
2. **One idea per beat, synced to the word.** Each new element lands on the exact word the narrator says (±2 frames). Nothing sits on screen unused.
3. **Short text.** On-screen words are 1–4 word fragments: "The seller: Russia." "Then: gold." "SOLD!" Never full sentences.
4. **The camera never stops.** A slow push (2–8 % zoom over a beat), then an eased move (0.8–1.1 s, ease in-out cubic) to the next framing. No hard cuts inside a scene.
5. **Restrained palette.** Off-white, ink black, plus ONE accent (mustard/yellow), and red only for emphasis marks.

---

## 1. Palette (measured)

| Role | Hex | Where |
|---|---|---|
| Paper (final, after texture) | `#ECE9E2` | backgrounds, A |
| Flat base under texture | `#FDFCF9` | render base, the texture is multiplied on top |
| Ink | `#161616` | coastlines, text, tiles |
| Hatch lines | `#262626` at 40–55 % | sea lines, land hatch |
| Mustard (map fill) | `#D9A62A` | highlighted country, A |
| Mustard ink (cross-hatch over fill) | `#5E4508` at 45 % | A |
| Tape yellow | `#E8B730` | FIG tag, label tags, ransom accent |
| Highlighter yellow | `#E6D200` | date highlight box, B |
| Marker red | `#C21F2A` | circles, redaction bars, B/C |
| Card paper | `#F6F4EE` | FIG card, photo borders |
| Warm desk paper | `#C8925E → #E3B583` gradient | C |
| Cold wall paper | `#9EA3A8 → #E7E8E6` | B |

### Colour themes (VoxKit `THEMES`, switch with `applyTheme(name)`)

| Theme | Accent / fill | Tape | Marks | Best with |
|---|---|---|---|---|
| `classic` | mustard `#D9A62A` | `#E8B730` | red `#C21F2A` | atlas (reference look) |
| `voxYellow` | bright yellow `#F2C230` | `#FFD21F` | `#E0322B` | atlas, explainers with a modern feel |
| `redInk` | print red `#C8423A` | `#E86A55` | `#A3121C` | crime, war, politics |
| `navyTeal` | teal `#3E9A9F` on navy ink | `#8FD0C9` | `#D9553B` | science, tech, business |
| `coldGrey` | grey + lemon highlighter `#E6D200` | `#E6D200` | `#B8262E` | wall (disasters, mysteries) |
| `sepia` | warm brown `#B5652E` | `#E3B35E` | `#9E2A1E` | desk (medieval, old history) |

Each theme also sets the wall gradient, the desk gradient and the dark-paper colour. Use one theme per video, even when you mix looks.

## 2. Type

| Use | Font (free, Google) | Size @1080p | Detail |
|---|---|---|---|
| FIG card text | Libre Caslon Text 400 | 60–64 px | line-height 1.12, ink, typed on at ~30 chars/s, no cursor |
| FIG number | Courier Prime 700 | 21 px | `FIG. 01`, letter-spacing .12em, on yellow tape |
| Map region caps | Libre Caslon Text 400 | 22–34 px | ALL CAPS, letter-spacing .32em, `#2A2A2A` |
| Seas / oceans | Libre Caslon Text Italic | 17–22 px | caps, letter-spacing .18em |
| Label tags | Courier Prime 700 | 20–24 px | caps, letter-spacing .08em, on yellow tape strip |
| Handwriting | Permanent Marker | 38–50 px | caps, rotated −4…−8°, written letter by letter (18 cps) |
| Ransom tiles | mix: Archivo Black, Oswald 700, Courier Prime 700, Abril Fatface, Anton | 110–180 px tiles | see §5 |
| Big date (B) | Bodoni Moda 500 | 180–220 px | Didone, the small line above in 800 weight on a highlighter box |
| Title (B) | Bodoni/Didone in blue `#4A6FD8` | 90 px | letters fade in L→R |
| Scattered words (C) | Libre Caslon Italic, white | 40–70 px | words float in at random positions and angles on dark paper |
| Caption pill (C) | Inter/Helvetica 700, white | 28–32 px | one word at a time on a dark rounded pill `rgba(28,24,20,.86)`, radius 8 |

## 3. Backgrounds

- **Paper texture**: low-frequency mottling (±3 % luminance), faint fibres, rare specks, a very soft edge falloff. Multiply it over the whole frame as the top-most layer under grain/vignette. That one step is what makes vector art look printed. (`scripts/make_paper.py`)
- **Grain**: monochrome noise at 6–8 %, overlay blend, re-randomised at 12 fps (on twos), never at 30 fps.
- **Vignette**: radial, 0 % at 55 % radius → 18–22 % warm black at the corners.
- **Window-blind shadows (B, C)**: wide diagonal bands (~150 px period, ~118°), blurred ~26 px, multiply at 10–18 %, drifting slowly sideways (~14 px/s).
- **Light shaft (B)**: one soft diagonal beam of light from a moon/lamp (screen blend, blur 30 px). Objects in it are lit, everything else sits in grey shadow.

## 4. The engraved map (A) — layer order, bottom to top

1. Sea: fine horizontal lines, ~8.5 px apart, 0.75 px, 55 % ink.
2. Coast ripples: 3 contour rings that follow every coastline, ~6, 10, 15 px out from the shore. Draw the land outline with a wide paper-coloured stroke over a slightly wider ink stroke, three times (30/21/12 px). The rings break the sea lines into clean bands. This is the signature of the look.
3. Land: paper fill + light diagonal hatch (~62°, 7 px, 40 %).
4. Focus country: mustard fill + fine 45° cross-hatch in dark mustard. It **wipes in left to right** over 0.7–0.8 s on the key word.
5. Coastline: 2.2 px ink, round joins.
6. Graticule: dashed lines (9 on, 7 off), 1.4 px, 60 %, every 10°. They stay the same on screen when the camera zooms.
7. Labels: region caps and italic seas, sized with the map (∝ zoom^0.55).

Camera: Mercator. Open close on the subject (zoom ×3), pull out to the overview (×1) when the story widens, then push to a mid view (×1.5). Every hold slowly drifts in by 5–10 %.

## 5. Ransom-note numbers / words (A)

- One tile per character, gap ≈ 6 % of the size, spaces ≈ 28 %.
- Tile styles mixed: black tile with white glyph, off-white tile with black glyph, white tile with black glyph, black tile with yellow glyph, yellow tile with black glyph. In "1867" the last digit is yellow on black. Repeat that accent.
- A different font per tile. Each tile is rotated ±4.5° and shifted ±6 % vertically.
- Torn edges: a jagged clip-path, ~3 px tear.
- Shadow: `drop-shadow(0 4px 5px rgba(0,0,0,.35))`.
- **Timing**: tiles pop in one at a time, 0.08–0.10 s apart. Each one scales 1.35→1 with a back-ease over 0.16 s and its tilt settles. A soft pop sound plays per tile.
- Exit: tiles drop and spin away 0.03 s apart, or the camera simply leaves them.

## 6. The FIG card (A)

- A torn-paper note in the top-left, 564×246 at (48,46). The bottom edge is torn about 4 px, with a soft shadow `0 6px 10px rgba(0,0,0,.2)`.
- A yellow tape tab says `FIG. 01` at its top-left corner.
- Two short lines in serif. Line 1 types on the beat ("The seller:"). Line 2 types on the payoff word ("Russia.").
- **On every new beat the number goes up** (FIG. 02, 03…), the old text clears and the new text types in, with a tiny 1.5 % bump. The card itself never leaves.
- Structure of the text: `<setup>:` / `<payoff>.` → "Next door: / Britain.", "The price:", "Then: / gold.", "The papers: / NOT IMPRESSED." (the second line can be handwriting).

## 7. Marks & annotations

- **Tape tag**: a yellow strip that wipes in L→R over 0.28 s, then typewriter caps type onto it ("BRITISH COLUMBIA", "ST. PETERSBURG"). It sits right next to a city dot or region.
- **City dot**: ink dot in a white ring, pops in with a back-ease.
- **Handwriting**: a marker word drawn letter by letter with a −5° tilt and a tiny boil at 12 fps. Use it for the narrator's subtext: "SOLD!", "DIBS?", "FAR, FAR AWAY.", "LOST.", "BYE!", "JACKPOT.", "OOPS.".
- **Pen arrow**: thin 2.6 px curved line that draws on over 0.5 s. The arrowhead appears at the end. It goes from the "actor" to the "target" (Britain → Alaska).
- **Dashed route**: a dashed line (dash 3.4×w, gap 2.6×w) that draws on, with a paper-coloured underlay so it reads over hatching. Use dashed for the old/long/planned route and solid for the new/actual one. A small cut-out ship or icon rides the tip.
- **Red marker circle (B)**: a loose hand-drawn ellipse with ~1.18 turns, so the stroke overshoots, plus slight wobble, 6 px, drawn over 0.5 s.
- **Red marker bar (C)**: swipes across a caption line on a document or engraving (multiply, 88 %).
- **Highlighter box (B)**: a yellow box wipes in behind the small date line, then the big numerals appear digit by digit.

## 8. Cut-out objects

- Icons (crown, Russian eagle, pan of gold, oil derrick, clock, coins, newspaper clippings) are engraving or halftone images with a **white sticker border** (~4–7 px) and a drop shadow. They pop in with an overshoot and slightly boil.
- Photos and engravings (B, C) sit on white-bordered cards: greyscale, a ±3–8° tilt, a soft large shadow. They drop in and settle. An evidence board uses red string between pinned photos and masking-tape corners.
- Newspaper clippings: a torn rectangle, serif headline ("SEWARD'S FOLLY"), body lorem in tiny serif, slightly rotated, stacked.

## 9. Transitions

| Transition | From | How |
|---|---|---|
| Camera move | A (default) | ease in-out cubic 0.8–1.1 s between framings of ONE big canvas |
| Paper sweep / page peel | B | a paper sheet slides across with a strong edge shadow, revealing the next scene |
| Torn-paper reveal | B | the new image sits in a torn-edged window that grows |
| Iris | C | a black circle closes on the subject, then the next scene opens from the centre |
| Light flash | C | a quick white bloom (3–4 frames) on hard cuts between photoreal shots |
| Whip / slide | C | sideways motion blur between cards |

## 10. Sound

- Narration on top. Short UI-like paper sounds: a soft pop per ransom tile, a typewriter tick on the FIG text and tags, a whoosh on camera moves (vol 0.15–0.3).
- Optional low drone/music bed. (The plugin author's own channel uses SFX and no music.)

## 11. Do / don't

- DO land every element on its word. DO keep one accent colour. DO leave negative space.
- DON'T put full sentences on screen. DON'T use flat UI shapes without texture. DON'T cut away while the camera is idle. Something always moves a little.
- DON'T overlap: tags, scribbles and ransom tiles must never cover each other, the FIG card, or a label they relate to. Check stills every 0.5 s.
