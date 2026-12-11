---
name: vox-style-suite
description: Make clean, professional Vox-style explainer videos in Remotion, from a 15-second Short to a 15-minute documentary. One kit, three looks that can be mixed: ATLAS (engraved old map, FIG note card, ransom-note numbers, yellow tape tags, marker scribbles, dashed routes), WALL (grey paper wall with a light shaft, Didone dates with highlighter, torn-paper photo windows, newspaper clippings, red string evidence board) and DESK (warm desk with blind shadows, vertical Shorts, engraving cards, photoreal scenes with flash cuts, punchy caps, word-by-word caption pill, iris wipe). Six colour themes. Writes Google Nano Banana (Gemini) prompts for every realistic image. Everything is synced to the narration word by word. Use when the user says "Vox style", "Vox-style video/explainer/animation/short", "paper collage explainer", "map explainer", "history explainer like Vox", or asks for any of these looks.
---

# Vox-style editing

You build every frame in Remotion code. Read `references/style-guide.md` before you design anything: it holds the measured palette, fonts, timings and layer order of all three looks.

## Step 0: Intake (ALWAYS ask first)

Before you write anything, ask with the AskUserQuestion tool. Skip only the questions the user has already answered.

**Call 1**
1. **Length**: 15 s · 30 s · 60 s (Short) · 3–5 min · 10–15 min · custom.
2. **Style**:
   - **Atlas map**: history and geography, clean, mostly code-drawn, few images.
   - **Paper wall**: dramatic true stories, archival photos, documents.
   - **Warm desk**: vertical Shorts, cinematic photos, fast and punchy.
   - **Mix** (recommended for 3 min and longer): the look changes per chapter.
3. **Colour theme** (`THEMES` in VoxKit):
   - `classic`: mustard + black on off-white
   - `voxYellow`: bright yellow
   - `redInk`: print red
   - `navyTeal`: cool and modern
   - `coldGrey`: grey + lemon highlighter
   - `sepia`: old book browns
4. **Format**: 16:9 YouTube · 9:16 Shorts/Reels. The warm desk style defaults to 9:16.

**Call 2**
5. **Voice**: the user's own recording · their voice clone · free stock narrator (Kokoro) · no voice (music only).
6. **Images**: first ask "Do you have a Gemini Pro plan or a paid Gemini API key (billing turned on in Google AI Studio)?"
   - **Yes (Pro plan or paid)** → `api`: ask them to add their Gemini API key themselves as `GEMINI_API_KEY` (see Step 3), then make ONE test image first. If it works, the rest are made unattended. If the script says **NO QUOTA**, the key can't make images: switch to `chrome`.
   - **No** (free plan, or no key) → `chrome`: Claude makes the images in the Gemini app in the user's Chrome and downloads them. A free-tier API key gets 0 image generations, so don't try the API.
   - Other options if they ask: `user` (they paste the prompts into Gemini themselves) or `none` (code-drawn only, no realistic images).

Ask for the **topic** in plain text if the user hasn't given one. Ask also for an angle or key facts if they have them.

Save the answers to `<project>/vox.config.json`:

```json
{ "topic": "...", "lengthSec": 600, "style": "mix", "theme": "classic", "format": "16:9", "voice": "kokoro:am_michael", "images": "chrome" }
```

Reuse that file for later videos in the same project and only ask about what changes.

## Step 1: Research and script

- **Fact-check.** Read at least two reliable sources. Every number, date and name on screen must be verifiable. Prefer "thousands" over a precise number you can't source.
- **Word budget.** ~150 words per minute: 15 s ≈ 35 words · 60 s ≈ 150 · 5 min ≈ 750 · 10 min ≈ 1,500 · 15 min ≈ 2,200.
- **Sentences.** Short, concrete, one idea each. Hook in the first sentence (a date, a number, a strange fact). End on a payoff or an open question.
- **Long videos** (≥ 3 min). Split the script into chapters of 60–120 s, each with its own mini-hook. With style "mix", alternate looks: atlas for "where", wall for "what happened", desk for "people / drama".
- Show the script, plus the chapter list for long videos, to the user. Wait for approval.

## Step 2: Beat sheet

A beat lasts 2–4 s: one visual idea that lands on one spoken word. That gives 15 s ≈ 5 beats, 60 s ≈ 20 and 10 min ≈ 180. For each beat write:

`time-word | look | main visual | marks (tag / scribble / circle / arrow / route / ransom) | card text | image file (if any)`

Short videos: show the beat sheet. Long videos: show it chapter by chapter.

## Step 3: Images via Nano Banana

Follow `references/nano-banana-prompts.md`.

1. Write `<project>/prompts.md` with one block per image: filename, type (CUTOUT / PLATE / FULL / ENGRAVING), aspect, and the full prompt with the fixed style block for this look and theme.
2. Make the images the way the user chose:
   - **api**: if `GEMINI_API_KEY` is not set, ask the user to add it (get one at aistudio.google.com/apikey, with billing on; save it as `export GEMINI_API_KEY="..."` in `~/.zshrc`, or in the project's `.claude/settings.local.json` under `env`). Then run `python3 scripts/gen_images.py <project>/prompts.md public/vox/img`. It reads the key from `GEMINI_API_KEY` (shell or a `.env` file next to prompts.md) and skips files that already exist; `--only name.png --force` redoes one image, and `--dry-run` lists the jobs without calling the API. Never ask them to paste the key into chat. If the script says **NO QUOTA**, the key is on the free tier: tell the user, then switch to `chrome` for this video. If the model name is refused, run `--list-models` and pass `--model <name>` (or set `VOX_IMAGE_MODEL`). Before a batch of more than ~20 images, remind them that API images usually cost money.
   - **user**: hand prompts.md to the user.
   - **chrome**: drive gemini.google.com yourself in the user's Chrome (Claude in Chrome), following `references/nano-banana-prompts.md`: one prompt at a time, wait for the image, download it with Gemini's own "Download full-sized image" button, then rename it to its filename in `public/vox/img/`. The first time, the user must allow gemini.google.com to download multiple files (Chrome's blocked-download icon in the address bar).
3. When the files are in `public/vox/img/`, run `python3 scripts/check_images.py <project>/prompts.md public/vox/img`. It reports missing files and aspect problems, and makes the `_cut.png` stickers.
4. Long videos: do the images chapter by chapter. Build chapter N while the user makes chapter N+1's images.

Maps, cards, numbers and labels are never images. Those are always code.

## Step 4: Voice and word times

- Use the user's narration, or generate a voice (Kokoro: `kokoro_narrate.py script.txt out.wav am_michael 1.1`).
- Get word times with Whisper (`word_timestamps=True`) → `words.json [{w,s,e}]`.
- Every `at=` in the code comes from this file. Never guess times.
- Check the transcript against the script; a misheard word means a wrong cue.

## Step 5: Build

Copy into `src/<project>/`:

- **Always:** `templates/VoxKit.tsx` and `templates/VoxStyles.tsx`.
- **Short (≤ 60 s):** one composition, modelled on the demo for its look:

  | Look | Template |
  |---|---|
  | atlas | `SuezTest.tsx` |
  | wall | `WallDemo.tsx` |
  | desk | `DeskDemo.tsx` |

- **Long:** `LongForm.tsx`, with one `chNN.tsx` per chapter, `chapters.json`, a global `cues.json` (SFX) and a composition per chapter plus `Full`.

**Theme.** Call `applyTheme(config.theme)` at the top of the root component.

**Map scenes.** Build the data with `scripts/build_map.mjs` (see `scripts/example.map.config.json`):
- open close (×3),
- pull out to the overview (×1),
- push to a mid view (×1.5),
- drift 5–10 % per hold.

Anchor marks with `toScreen(point, cam, W, H)`.

**Layer stack.** From the back:
1. backdrop (map / wall / desk / dark paper),
2. images,
3. marks and text,
4. FIG card,
5. light,
6. `PaperTexture`,
7. `Vignette`,
8. `Grain`.

**Changing scenes.** Use a camera move (atlas), a `PaperSweep` (wall) or a `Flash` / `IrisWipe` (desk). Swap the content while the sweep covers the frame.

**SFX.** pop = ransom tiles / stickers, type = card text, tick = tags, whoosh = moves and sweeps, shutter = photo cuts. Volume 0.15–0.3. No music unless asked.

## Step 6: Check, then render

1. **Contact sheet.** Render stills every 0.5 s at `--scale=0.5` and tile them into one sheet (per chapter for long videos). Look at every frame:
   - no overlaps (text on text, tags on the FIG card, marks on map labels; hide labels with `hide:`),
   - nothing cut by the frame edge,
   - each element lands on its word,
   - the 9:16 caption pill sits above the bottom 300 px (platform UI).
2. Fix the problems and check again.
3. Show the user a still or a 540p draft. Render the final only after they approve.
4. **Short videos:** `npx remotion render <entry> <Comp> out.mp4 --codec=h264 --crf=16` (1080p). Then bring it to YouTube loudness in a new file: `ffmpeg -i out.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 256k out_-14lufs.mp4`.
5. **Long videos:** `scripts/render_long.sh <remotion_dir> <entry.ts> <project_dir>`. It renders muted chapters, joins them, then `mix_audio.py` mixes the narration with `cues.json` at −14 LUFS. Re-render one chapter with `--only chNN`.

Render 4K only on request (`--scale=2`). Never overwrite a previous render: give each version a new name.

## Quality rules

- One idea per beat. On-screen text is a fragment ("The seller: / Russia."), never a sentence.
- One accent colour per video, from the theme. Red only for marks.
- Something always moves: camera drift, grain at 12 fps, a slight boil on stickers and handwriting. Ease with cubic curves; use overshoot only on pop-ins.
- The texture goes on top of everything. That is what makes it look printed rather than flat.
- Zero overlaps. Measure positions; never eyeball them.

## Files

| File | What |
|---|---|
| `references/style-guide.md` | the full spec of all three looks, measured frame by frame |
| `references/nano-banana-prompts.md` | prompt anatomy, style blocks per look/theme, the hand-off, image counts |
| `templates/VoxKit.tsx` | themes, time and camera helpers, engraved map, FIG card, ransom, tape tag, scribble, circle, pen arrow, route, ship, city dot, highlighter, red bar, date stamp, photo card, caption pill, window light, light shaft, paper texture, grain, vignette, iris, paper sweep |
| `templates/VoxStyles.tsx` | wall/desk backdrops, dark paper, Ken Burns, sticker, torn window, rising fill, big title, punch caps, scatter words, glitch text, flash, newspaper, pin, string |
| `templates/SuezTest.tsx` · `WallDemo.tsx` · `DeskDemo.tsx` · `RootVox.tsx` | the three worked 15 s demos |
| `templates/LongForm.tsx` | the chapter skeleton for 3–15 min videos |
| `templates/demo-assets/` | the demo images (Gemini), narrations and word files, so the demos run as-is: copy `img/` and the wavs to `public/vox/` |
| `scripts/build_map.mjs` | engraved-map data (land, countries, routes, points, graticule) |
| `scripts/make_paper.py` | paper texture + grain |
| `scripts/gen_images.py` | generates every image in prompts.md with a Gemini API key |
| `scripts/check_images.py` | image checklist + white-background cut-outs |
| `scripts/render_long.sh` · `scripts/mix_audio.py` | chunked long render + audio mix |
