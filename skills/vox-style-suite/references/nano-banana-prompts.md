# Image prompts for Google Nano Banana (Gemini)

The plugin never needs paid image tools. Everything that is a map, card, number, label or mark is drawn in code. Only **realistic pictures** (people, places, objects, archival photos, engravings) come from Nano Banana in Gemini (gemini.google.com, free or Pro).

## How the hand-off works

1. After the beat sheet / chapter plan is approved, write `prompts.md` in the project folder. Write one block per image, grouped by chapter:

   ```
   ### ch02_tank.png   (chapter 2 · beat 3 · "a giant steel tank burst open")
   Type: CUTOUT · Aspect: 1:1
   Prompt:
   Generate an image: <subject sentence>. <STYLE BLOCK>. <BACKGROUND/ASPECT LINE>
   ```

2. Tell the user:
   - open gemini.google.com,
   - paste the prompts ONE AT A TIME (Gemini drops a prompt sent while it is still drawing),
   - download each with "Download full-sized image",
   - rename it to the filename shown and drop it in `public/vox/img/`.
3. Run `python3 scripts/check_images.py <project>/prompts.md <remotion>/public/vox/img`. It lists missing files and checks each image's aspect ratio. It also makes the transparent `*_cut.png` for every CUTOUT image (it removes the flat white background).
4. Only build the scenes that need images after every file is present. Scenes without images (maps, cards, ransom numbers) can be built straight away.

**With a Gemini API key** (from aistudio.google.com/apikey), skip the manual steps: `python3 scripts/gen_images.py <project>/prompts.md <remotion>/public/vox/img`, then run check_images.py as in step 3. The key is read from `GEMINI_API_KEY` (or a `.env` file); never put it in chat or in git. It sends each block's aspect as the API's aspect ratio, skips images that already exist, and retries rate limits. The key needs billing turned on in AI Studio: on the free tier Google allows 0 image generations, and the script stops with **NO QUOTA**. Always make one test image first; on NO QUOTA, use the Chrome route below (free).

**Without a paid key** (the default), Claude runs the free Gemini app itself through Claude in Chrome. Send one prompt, wait for the image, then send the next. Download with the image's own "Download full-sized image" button (a scripted download is blocked after the first file). The first time, Chrome must be set to "Always allow gemini.google.com to download multiple files".

## Prompt anatomy

`Generate an image: ` + **subject** (who/what, doing what, where, when, 1–2 sentences, concrete nouns) + **style block** (fixed for the whole video) + **output line** (background + aspect).

- Start with "Generate an image:", otherwise Gemini may answer in text.
- Always end with: `No text, no letters, no watermark.` Nano Banana likes to add fake captions.
- One subject per image. Composites are built in Remotion, not in the prompt.
- Keep the style block identical across the video so all the pictures match.
- Give the period, materials and light explicitly ("1919", "riveted steel", "overcast winter light").
- Real people: describe them generically (role, clothing, era). Don't ask for a real person's likeness. Use public-domain portraits/engravings for real historical figures, or a silhouette.

## Image types

| Type | Use it for | Output line |
|---|---|---|
| CUTOUT | objects/people that pop on paper as stickers | `isolated on a plain flat pure white background, soft even light, no ground, no shadow on the background. 1:1 image.` |
| PLATE | photo inside a torn window / on a card / newspaper | `16:9 image.` (or 4:3) |
| FULL | full-frame background, KenBurns | `Wide 16:9 image.` or `Vertical 9:16 image.` (match the video format) |
| ENGRAVING | portrait / document cards, warm-desk style | `Portrait 3:4 image.` |

## Style blocks (pick by video style; colour words follow the theme)

**ATLAS (map collage)**. Use few photos; cut-out icons only:
> Engraved 19th-century book illustration, fine black ink line hatching and cross-hatching, halftone dot texture, printed on cream paper, monochrome with a single {ACCENT} accent

**WALL (paper wall + light)**. Archival photos and real objects:
> Black-and-white archival photograph, {ERA}, real film grain, slightly faded and scratched, documentary style, natural light

and for objects:
> realistic photograph of the real object, muted {ACCENT}-tinted grey tones, soft even studio light

**DESK (warm desk / vertical)**. Cinematic photoreal stills plus old engravings:
> Cinematic photoreal film still, {ERA}, warm golden {or cold blue / candle-lit} light, shallow depth of field, dust in the air, film grain, dark moody colours

and for document cards:
> An old black ink woodcut print from a {CENTURY} book (not a photo), pure black ink lines and cross-hatching on aged cream paper, flat, no colour, like a page from an antique chronicle

**{ACCENT} by theme**: classic → mustard yellow · voxYellow → bright yellow · redInk → deep red · navyTeal → teal · coldGrey → no colour, cold grey · sepia → warm brown.

## Worked examples (the plugin's demos)

```
### wall_tank.png  (CUTOUT 1:1)
Generate an image: A huge cylindrical riveted steel storage tank from 1919, about 15 metres tall and very wide, dark grey painted steel with visible rivet seams and an iron ladder up the side, realistic photograph, isolated on a plain flat pure white background, soft even studio light, no ground, no text, no watermark. 1:1 image.

### wall_street.png  (PLATE 16:9)
Generate an image: Black-and-white archival photograph of a harbour-side street in Boston in January 1919: brick warehouses, an elevated railway on riveted steel girders overhead, horse-drawn carts and a few early trucks, people in long wool coats and hats, overcast winter light, real film grain, slightly faded and scratched, documentary style. No text, no watermark. Wide 16:9 image.

### desk_street.png  (FULL 9:16)
Generate an image: Cinematic photoreal film still, Strasbourg in summer 1518: a medieval cobbled street with half-timbered houses, a woman in a plain brown dress and white headscarf dancing wildly alone in the middle of the street, eyes closed, townspeople in medieval clothes watching from doorways in fear, warm golden afternoon light, dust in the air, shallow depth of field, film grain. No text, no watermark. Vertical 9:16 image.

### desk_woodcut.png  (ENGRAVING 3:4)
Generate an image: an old black ink woodcut print from a 1500s book (not a photo): a woman in a long dress and headscarf dancing alone in a town street, arms raised, simple half-timbered houses behind her. Pure black ink lines and cross-hatching on aged cream paper, flat, no colour, no shading gradients, like a page from an antique chronicle. No text, no letters. Portrait 3:4.
```

## How many images

- Shorts / 15–60 s: 2–6 images.
- 3–5 min: 15–30 images.
- 10–15 min: 40–80 images. 20 min and longer: about 5 images per minute. Batch them per chapter, so the user generates chapter 1's images while Claude builds chapter 1.
- Map-heavy chapters need almost none. Mix map chapters with photo chapters to keep the image count down.
