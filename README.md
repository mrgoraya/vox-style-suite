# Vox Style Suite: Vox-style animation plugin for Claude Code

**Make Vox-style animation and documentary explainer videos with Claude Code and [Remotion](https://remotion.dev): free and open source.** A Claude Code skill (plugin) that turns a topic into a finished Vox-style explainer, from a 15-second YouTube Short to a long documentary (30 minutes and more: there is no length limit). Every map, card, label and mark is drawn in code and timed to the narrator's words, and realistic pictures come from Google Nano Banana (Gemini) prompts the plugin writes for you.

![Vox style animation made with Claude Code: engraved atlas map, paper wall and warm desk looks](assets/demo.gif)

```
/plugin marketplace add mrgoraya/vox-style-suite
/plugin install vox-style-suite@think-with-mr-vox
```

## Three looks in one kit (mix them per chapter)

| Look | Feels like | Example |
|---|---|---|
| **Atlas map** | engraved old map on paper, torn "FIG. 01" card, ransom-note numbers, yellow tape tags, marker scribbles, dashed routes with a little ship | [watch](examples/vox-test-15s-1080p-v2.mp4) |
| **Paper wall** | grey paper wall with a light shaft, Didone dates with highlighter, torn-paper photo windows, stickers, newspaper clipping, red string | [watch](examples/vox-wall-demo-15s-1080p.mp4) |
| **Warm desk** (vertical) | warm desk with blind shadows, engraving card, cinematic photos with flash cuts, punchy caps, word-by-word captions, iris wipe | [watch](examples/vox-desk-demo-15s-1080x1920.mp4) |

**Six colour themes:** `classic` · `voxYellow` · `redInk` · `navyTeal` · `coldGrey` · `sepia`

## How it works

When you start, Claude asks:
- your **topic**,
- the **length** (15 s Shorts to 30+ min documentaries; there is no upper limit),
- the **style** (atlas / wall / desk / mix),
- the **colour theme**,
- the **format** (16:9 or 9:16),
- the **voice** (8 free AI narrator voices you can preview, your own recording, or your voice clone),
- how you want to make the **images**.

Then it:
1. researches and writes the script, then shows it to you,
2. plans every beat (and the chapters for long videos),
3. writes ready-to-paste **Google Nano Banana (Gemini)** prompts with exact filenames for the realistic pictures. If you have a Gemini Pro plan or a paid Gemini API key (billing on in AI Studio), add your key and the plugin generates them all for you; otherwise Claude makes them for free in the Gemini app in your Chrome and downloads them,
4. builds the scenes, checks still frames for overlaps, and renders at 1080p. Long videos render chapter by chapter and get a loudness-matched audio mix.

## Install

```
/plugin marketplace add mrgoraya/vox-style-suite
/plugin install vox-style-suite@think-with-mr-vox
```

Then ask: *"Make a 10-minute Vox-style video about the Panama Canal."*

## What you need

- Node 20+ and a Remotion project (`npx create-video@latest`) with `@remotion/google-fonts`
- Python 3 with `numpy` + `Pillow`, and ffmpeg
- For maps: `npm i d3-geo topojson-client world-atlas` (in a temp folder)
- A voice: the plugin installs the free Kokoro narrator and Whisper (for word timings) with `scripts/setup_voice.sh` on first use, or bring your own recording / voice clone
- For images, either a **paid** Gemini API key from [AI Studio](https://aistudio.google.com/apikey) with billing turned on (free-tier keys get 0 images; set `GEMINI_API_KEY` in your shell, never commit it), or a Google account for the free Gemini app plus the Claude in Chrome extension

## Inside

| Path | What |
|---|---|
| `skills/vox-style-suite/SKILL.md` | The workflow: intake, script, beats, images, voice, build, check, render |
| `…/references/style-guide.md` | Palette, fonts, sizes, timings and layer order of all three looks, measured frame by frame |
| `…/references/nano-banana-prompts.md` | Prompt anatomy, style blocks per look and theme, the hand-off |
| `…/templates/VoxKit.tsx`, `VoxStyles.tsx` | ~40 components + 6 themes |
| `…/templates/SuezTest.tsx`, `WallDemo.tsx`, `DeskDemo.tsx` | The three demos |
| `…/templates/LongForm.tsx` | The chapter skeleton for long videos (no upper limit) |
| `…/scripts/` | voice setup + narration + word timings, map builder, paper texture, Gemini API image generator, image checker + cut-outs, long render, audio mix |

Made by [Think with MR](https://www.youtube.com/@ThinkwithMRG). MIT licence. Demo images were generated with Google Gemini.
