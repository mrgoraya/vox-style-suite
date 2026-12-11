/**
 * Long-form skeleton (3 min and up, no upper limit). One narration track, split into CHAPTERS of ~1–2 min.
 * Each chapter is its own <Composition id="ch01"> so it can be previewed, approved and
 * rendered alone (scripts/render_long.sh), plus a "Full" composition for studio scrubbing.
 *
 * Rules:
 *  - chapters.json (project folder) = the single source of chapter start/end seconds.
 *  - Inside a chapter, time is LOCAL (0 = chapter start). Use at(word) to get local times.
 *  - cues.json (global seconds) holds every SFX; the Full comp plays them, chapter renders
 *    are muted and scripts/mix_audio.py mixes the final track.
 *  - Vary the look between chapters (atlas → wall → desk → atlas…) but keep ONE theme.
 */
import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile } from "remotion";
import { Grain, PaperTexture, Vignette, applyTheme } from "./VoxKit";
import chapters from "./chapters.json";
import words from "./words.json";
import cues from "./cues.json";

applyTheme("classic"); // ← from vox.config.json

export const FPS = 30;
type Chapter = { id: string; start: number; end: number; style?: "atlas" | "wall" | "desk"; title?: string };
const CH = chapters as Chapter[];
const W = words as { w: string; s: number; e: number }[];

/** Local time (s) of the nth occurrence of `word` at/after global time `after`, relative to `ch.start`. */
export const atIn = (ch: Chapter) => (word: string, after = ch.start, nth = 0) => {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  let n = 0;
  for (const x of W) if (x.s >= after - 0.05 && norm(x.w) === norm(word) && n++ === nth) return x.s - ch.start;
  throw new Error(`word "${word}" not found after ${after}s in ${ch.id}`);
};

// ---- chapter scenes: one file per chapter in real projects (Ch01.tsx …) ----
const Placeholder: React.FC<{ ch: Chapter }> = ({ ch }) => (
  <AbsoluteFill style={{ background: "#ECE9E2", alignItems: "center", justifyContent: "center", fontSize: 60, fontFamily: "serif" }}>{ch.title ?? ch.id}</AbsoluteFill>
);
const SCENES: Record<string, React.FC<{ ch: Chapter }>> = {
  // ch01: Ch01, ch02: Ch02, ...
};

/** Shared finish on every chapter so the whole film looks printed. */
const Finish: React.FC = () => (
  <>
    <PaperTexture />
    <Vignette strength={0.2} />
    <Grain opacity={0.06} />
  </>
);

const ChapterComp: React.FC<{ ch: Chapter }> = ({ ch }) => {
  const Scene = SCENES[ch.id] ?? Placeholder;
  return (
    <AbsoluteFill>
      <Scene ch={ch} />
      <Finish />
    </AbsoluteFill>
  );
};

const f = (s: number) => Math.round(s * FPS);

const Full: React.FC = () => (
  <AbsoluteFill>
    {CH.map((ch) => (
      <Sequence key={ch.id} from={f(ch.start)} durationInFrames={f(ch.end) - f(ch.start)}>
        <ChapterComp ch={ch} />
      </Sequence>
    ))}
    <Audio src={staticFile("vox/narration.wav")} />
    {(cues as { at: number; src: string; vol?: number }[]).map((c, i) => (
      <Sequence key={i} from={f(c.at)} durationInFrames={f(3)}>
        <Audio src={staticFile(`vox/${c.src}.wav`)} volume={c.vol ?? 0.25} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const RootLong: React.FC<{ width?: number; height?: number }> = ({ width = 1920, height = 1080 }) => (
  <>
    <Composition id="Full" component={Full} durationInFrames={f(CH[CH.length - 1].end)} fps={FPS} width={width} height={height} />
    {CH.map((ch) => (
      <Composition key={ch.id} id={ch.id} component={() => <ChapterComp ch={ch} />} durationInFrames={f(ch.end) - f(ch.start)} fps={FPS} width={width} height={height} />
    ))}
  </>
);
