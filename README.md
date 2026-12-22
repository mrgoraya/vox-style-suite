# Vox Style Suite: Vox-style animation plugin for Claude Code

**Make Vox-style animation and documentary explainer videos with Claude Code and [Remotion](https://remotion.dev): free and open source.** A Claude Code skill (plugin) that turns a topic into a finished Vox-style explainer, from a 15-second YouTube Short to a long documentary (30 minutes and more: there is no length limit). Every map, card, label and mark is drawn in code and timed to the narrator's words, and realistic pictures come from Google Nano Banana (Gemini) prompts the plugin writes for you.

![Vox-style documentary made with Claude Code: engraved Alaska map, paper wall with the 1868 check, cinematic scenes](assets/demo.gif)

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

Then it works through these steps, and you approve the ones in bold:

| Step | What happens |
|---|---|
| **1. Script** | researches the topic into a cited brief (two sources per fact), writes the script, and has a **separate fact-check agent** check every number, date, name and on-screen label against real sources before you see it |
| **2. Beat sheet** | plans one visual idea every 2–4 seconds |
| 3. Images | writes **Google Nano Banana (Gemini)** prompts and makes the pictures, through your paid Gemini API key or for free in the Gemini app in your Chrome |
| 4. Voice | the free Kokoro narrator (or your recording), with every word timed by Whisper and checked against the script |
| 5. Build | codes each chapter, every element landing on its spoken word |
| **6. Draft, then final** | checks a contact sheet for overlaps, shows you a 540p draft, then renders 1080p at YouTube loudness |
| **7. Upload pack** | thumbnail (checked at phone size), title, description with chapters and sources, tags |

Nothing is uploaded or posted unless you say so, and no version is ever overwritten.

## Install

```
/plugin marketplace add mrgoraya/vox-style-suite
/plugin install vox-style-suite@think-with-mr-vox
```

Then ask: *"Make a 10-minute Vox-style video about the Panama Canal."*

On first use Claude installs the voice tools for you (about 2 GB, 5–15 minutes, once).

## What you need

- [Claude Code](https://claude.com/claude-code)
- Node 20.19 or newer
- ffmpeg (`brew install ffmpeg` · `winget install ffmpeg` · `sudo apt install ffmpeg`)
- For realistic images: a Google account for the free Gemini app plus the Claude in Chrome extension, or a **paid** Gemini API key from [AI Studio](https://aistudio.google.com/apikey) (free-tier keys get 0 images; set `GEMINI_API_KEY` in your shell, never commit it). You can also make videos without any.

Tested on macOS. Linux should work; on Windows use WSL.

## Try the demos yourself

```bash
git clone https://github.com/mrgoraya/vox-style-suite && cd vox-style-suite
bash skills/vox-style-suite/scripts/new_project.sh ~/vox-demo --demo
cd ~/vox-demo
npx remotion studio src/demo.ts                          # preview all three looks
npx remotion render src/demo.ts VoxTest out/atlas.mp4    # or WallDemo, DeskDemo
```

## The honesty rules built in

- Two independent sources per fact, or the narration says who claims it
- An independent agent re-checks the script and every on-screen label
- AI images are illustrations, never passed off as archive photos, and never of real, named people
- The upload pack lists the sources and discloses the AI voice and images

## Inside

| Path | What |
|---|---|
| `skills/vox-style-suite/SKILL.md` | The workflow: intake, research + fact-check, script, beats, images, voice, build, check, render |
| `…/references/style-guide.md` | Palette, fonts, sizes, timings and layer order of all three looks, measured frame by frame |
| `…/references/research_and_factcheck.md` | Sources, the two-source rule, the research brief and the independent fact-check agent |
| `…/references/qa_checklist.md` | What gets checked on every contact sheet |
| `…/references/nano-banana-prompts.md` | Prompt anatomy, style blocks per look and theme, the hand-off |
| `…/templates/VoxKit.tsx`, `VoxStyles.tsx` | ~40 components + 6 themes |
| `…/templates/SuezTest.tsx`, `WallDemo.tsx`, `DeskDemo.tsx` | The three demos |
| `…/templates/LongForm.tsx` | The film skeleton: one composition per chapter, any length |
| `…/templates/project/`, `assets/` | The starter project, paper textures and sound effects |
| `…/scripts/` | project setup, voice setup + narration + word timings, map builder, paper texture, Gemini API image generator, image checker + cut-outs, contact sheets, chapter render, audio mix |

## Credits and licence

MIT, made by [Think with MR](https://www.youtube.com/@ThinkwithMRG). Map data: Natural Earth. Voice: Kokoro-82M. Word timing: faster-whisper. Fonts: Google Fonts. Remotion has [its own licence](https://www.remotion.dev/docs/license): free for individuals and small teams, paid for larger companies. "Vox-style" describes the look only: this project is not affiliated with or endorsed by Vox Media.

Demo images were generated with Google Gemini.
