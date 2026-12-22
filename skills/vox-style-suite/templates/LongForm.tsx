/**
 * The film: one narration track split into CHAPTERS of ~1-2 min (a Short is a single chapter).
 * Each chapter is its own <Composition id="ch01"> so it can be previewed, approved and rendered
 * alone (scripts/render_long.sh), plus a "Full" composition for scrubbing in the studio.
 *
 * Rules:
 *  - chapters.json + words.json come from the voice (scripts/sync_voice.mjs). Don't edit them by hand.
 *  - Inside a chapter, time is LOCAL (0 = chapter start). Use atIn(ch)("word") to get local times.
 *  - A chapter runs until the NEXT one starts, so the pause between chapters stays in the picture.
 *  - cues.json (GLOBAL seconds) holds every SFX: [{ "at": 12.3, "src": "pop", "vol": 0.25 }].
 *    Chapter renders are muted; scripts/mix_audio.py mixes the final track.
 *  - Theme and format come from vox.config.json. Vary the look between chapters, keep ONE theme.
 */
import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile } from "remotion";
import { Grain, PaperTexture, Vignette, applyTheme } from "../vox/VoxKit";
import config from "../../vox.config.json";
import chapters from "./chapters.json";
import cues from "./cues.json";
import words from "./words.json";
import { Ch01 } from "./ch01";

export const FPS = 30;
export type Chapter = { id: string; start: number; end: number };
export type ChapterProps = { ch: Chapter };
const CH = chapters as Chapter[];
const W = words as { w: string; s: number; e: number }[];

/** Local time (s) of the nth `word` spoken at/after LOCAL time `after` in this chapter. */
export const atIn = (ch: Chapter) => (word: string, after = 0, nth = 0) => {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  let n = 0;
  for (const x of W) if (x.s >= ch.start + after - 0.05 && x.s < ch.end && norm(x.w) === norm(word) && n++ === nth) return x.s - ch.start;
  throw new Error(`"${word}" is not spoken after ${after}s in ${ch.id}: check src/film/words.json`);
};

// ---- one file per chapter: import it above and add it here ----
const SCENES: Record<string, React.FC<ChapterProps>> = {
  ch01: Ch01,
};
const Missing: React.FC<ChapterProps> = ({ ch }) => (
  <AbsoluteFill style={{ background: "#ECE9E2", alignItems: "center", justifyContent: "center", fontSize: 60, fontFamily: "serif" }}>{ch.id}: no scene yet</AbsoluteFill>
);

/** Shared finish on every chapter so the whole film looks printed. */
const ChapterComp: React.FC<ChapterProps> = ({ ch }) => {
  applyTheme(config.theme);
  const Scene = SCENES[ch.id] ?? Missing;
  return (
    <AbsoluteFill>
      <Scene ch={ch} />
      <PaperTexture />
      <Vignette strength={0.2} />
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};

const f = (s: number) => Math.round(s * FPS);
const frames = (i: number) => f(i + 1 < CH.length ? CH[i + 1].start : CH[i].end) - f(CH[i].start);

const Full: React.FC = () => (
  <AbsoluteFill>
    {CH.map((ch, i) => (
      <Sequence key={ch.id} from={f(ch.start)} durationInFrames={frames(i)}>
        <ChapterComp ch={ch} />
      </Sequence>
    ))}
    {W.length > 0 && <Audio src={staticFile("vox/narration.wav")} />}
    {(cues as { at: number; src: string; vol?: number }[]).map((c, i) => (
      <Sequence key={i} from={f(c.at)} durationInFrames={f(3)}>
        <Audio src={staticFile(`vox/${c.src}.wav`)} volume={c.vol ?? 0.25} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

const [width, height] = config.format === "9:16" ? [1080, 1920] : [1920, 1080];

export const RootLong: React.FC = () => (
  <>
    <Composition id="Full" component={Full} durationInFrames={f(CH[CH.length - 1].end)} fps={FPS} width={width} height={height} />
    {CH.map((ch, i) => (
      <Composition key={ch.id} id={ch.id} component={ChapterComp} defaultProps={{ ch }} durationInFrames={frames(i)} fps={FPS} width={width} height={height} />
    ))}
  </>
);
