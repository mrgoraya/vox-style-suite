/**
 * 15 s demo — style DESK (warm desk, vertical 9:16 Shorts), theme sepia.
 * "July, 1518. In Strasbourg, a woman stepped into the street and started to dance.
 *  She could not stop. Within weeks, hundreds had joined her. To this day, nobody knows for sure why."
 * Images (Nano Banana): img/desk_woodcut.png, img/desk_street.png, img/desk_crowd.png
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { CaptionPill, DateStamp, Grain, IrisWipe, PaperTexture, PhotoCard, Scribble, TapeTag, Vignette, applyTheme, lerp, prog, useTime } from "./VoxKit";
import { DarkPaper, DeskBackdrop, Flash, GlitchText, KenBurns, PunchCaps, ScatterWords } from "./VoxStyles";
import words from "./desk.words.json";

export const FPS = 30;
export const DESK_DURATION = 15 * FPS;
const img = (n: string) => staticFile(`vox/img/${n}.png`);

const Show: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to = 1e9, children }) => {
  const t = useTime();
  return t >= from && t < to ? <>{children}</> : null;
};

const SFX = [
  { at: 0.8, src: "type", vol: 0.15 },
  { at: 2.08, src: "whoosh", vol: 0.2 },
  { at: 2.48, src: "tick", vol: 0.18 },
  { at: 6.45, src: "shutter", vol: 0.25 },
  { at: 8.6, src: "shutter", vol: 0.25 },
  { at: 10.45, src: "whoosh", vol: 0.22 },
  { at: 13.02, src: "pop", vol: 0.3 },
];

export const DeskDemo: React.FC = () => {
  applyTheme("sepia");
  const t = useTime();
  return (
    <AbsoluteFill>
      {/* 1 + 2 — warm desk: the date, then the woodcut card */}
      <Show from={0} to={6.45}>
        <DeskBackdrop />
        <DateStamp small="July" big="1518" at={0.0} bigAt={0.8} x={540} y={lerp(640, 230, prog(t, 1.75, 0.5))} size={260} italic />
        <PhotoCard src={img("desk_woodcut")} at={2.08} x={540} y={1000} w={600} h={760} rot={-4} gray={false} caption="STRASBOURG" />
        <Scribble text="SHE DANCED." at={5.3} x={760} y={1450} size={62} rot={-7} color="#2B1E12" />
      </Show>

      {/* 3 — photoreal scenes, flash cuts */}
      <Show from={6.45} to={8.6}>
        <KenBurns src={img("desk_street")} from={6.45} to={8.6} z0={1.05} z1={1.16} y0={0} y1={-2} />
        <PunchCaps small="SHE COULD" big="NOT STOP." at={7.08} x={540} y={360} size={170} />
      </Show>
      <Show from={8.6} to={10.75}>
        <KenBurns src={img("desk_crowd")} from={8.6} to={10.75} z0={1.12} z1={1.02} gray={0} tint="#7A1010" tintAt={9.6} />
        <PunchCaps small="WITHIN WEEKS" big="HUNDREDS." at={8.92} x={540} y={360} size={170} />
        <TapeTag text="JOINED HER" at={9.48} x={540} y={520} size={30} anchor="center" />
      </Show>
      <Flash at={6.45} />
      <Flash at={8.6} />

      {/* 4 — nobody knows */}
      <Show from={10.75}>
        <DarkPaper />
        <ScatterWords
          words={[
            { w: "To this day,", at: 10.82 },
            { w: "nobody", at: 12.0 },
            { w: "knows", at: 12.26 },
            { w: "for sure", at: 12.6 },
          ]}
          size={74}
          box={[140, 380, 800, 620]}
        />
        <GlitchText text="WHY?" at={13.02} x={540} y={1260} size={230} color="#D8322A" />
      </Show>
      <IrisWipe at={10.45} dur={0.6} x={540} y={900} />

      <Show from={0} to={10.6}>
        <CaptionPill words={words as { w: string; s: number }[]} y={1560} size={40} />
      </Show>

      <PaperTexture opacity={0.8} />
      <Vignette strength={0.32} />
      <Grain opacity={0.08} />

      <Audio src={staticFile("vox/desk.wav")} />
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.round(s.at * FPS)} durationInFrames={45}>
          <Audio src={staticFile(`vox/${s.src}.wav`)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
