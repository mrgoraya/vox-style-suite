/**
 * 15 s demo — style WALL (paper wall + light shaft), theme coldGrey, 16:9.
 * "January 15th, 1919. In Boston, a giant steel tank burst open. Out came a wave of molasses,
 *  as tall as a house. It swept through the streets. Twenty-one people died."
 * Images (Nano Banana): img/wall_tank_cut.png, img/wall_house_cut.png, img/wall_street.png
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { CircleMark, DateStamp, Grain, PaperSweep, PaperTexture, Ransom, Scribble, TapeTag, Vignette, applyTheme, useTime } from "./VoxKit";
import { BigTitle, Newspaper, Pin, RisingFill, Sticker, StringLine, TornWindow, WallBackdrop } from "./VoxStyles";

export const FPS = 30;
export const WALL_DURATION = 15 * FPS;
const img = (n: string) => staticFile(`vox/img/${n}.png`);

/** Show children only in [from, to) — hard switch, hidden behind a PaperSweep. */
const Show: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to = 1e9, children }) => {
  const t = useTime();
  return t >= from && t < to ? <>{children}</> : null;
};

const SFX = [
  { at: 1.56, src: "type", vol: 0.15 },
  { at: 3.3, src: "whoosh", vol: 0.22 },
  { at: 4.0, src: "tick", vol: 0.18 },
  { at: 5.34, src: "pop", vol: 0.3 },
  { at: 6.4, src: "whoosh", vol: 0.22 },
  { at: 7.0, src: "pop", vol: 0.3 },
  { at: 10.3, src: "whoosh", vol: 0.22 },
  { at: 12.34, src: "pop", vol: 0.28 },
  { at: 12.43, src: "pop", vol: 0.28 },
  { at: 12.9, src: "tick", vol: 0.18 },
];

export const WallDemo: React.FC = () => {
  applyTheme("coldGrey");
  return (
    <AbsoluteFill>
      <WallBackdrop shaftX={1180} shaftOpacity={0.65} />

      {/* 1 — title + date in the light */}
      <Show from={0} to={3.65}>
        <BigTitle text="The Molasses Flood" at={0.05} x={960} y={190} size={92} />
        <DateStamp small="January 15th" big="1919" at={0.1} bigAt={1.56} x={960} y={300} size={230} />
      </Show>

      {/* 2 — Boston, the tank */}
      <Show from={3.65} to={6.75}>
        <TornWindow src={img("wall_street")} at={3.7} x={720} y={560} w={1040} h={600} />
        <TapeTag text="BOSTON, NORTH END" at={4.0} x={230} y={905} size={24} />
        <Sticker src={img("wall_tank_cut")} at={5.34} x={1560} y={600} w={470} rot={2} />
        <CircleMark x={1560} y={600} rx={290} ry={300} at={5.7} dur={0.45} rot={-6} seed="tank" width={7} />
        <Scribble text="BURST!" at={5.75} x={1610} y={230} size={64} rot={-8} />
      </Show>

      {/* 3 — the wave, as tall as a house */}
      <Show from={6.75} to={10.65}>
        <Sticker src={img("wall_house_cut")} at={7.0} x={960} y={650} w={520} />
        <RisingFill at={7.56} dur={1.8} level={0.58} color="#3A2112" opacity={0.9} />
        <Scribble text="AS TALL AS A HOUSE." at={8.82} x={960} y={190} size={60} rot={-4} />
      </Show>

      {/* 4 — the aftermath */}
      <Show from={10.65}>
        <Newspaper headline="Molasses tank bursts" sub="Wave sweeps through North End streets" photo={img("wall_street")} at={10.76} x={640} y={560} w={600} rot={-3} />
        <Pin x={905} y={868} at={11.0} />
        <Pin x={1285} y={742} at={11.6} />
        <StringLine from={[905, 868]} to={[1285, 742]} at={11.7} />
        <Ransom text="21" at={12.34} x={1450} y={560} size={230} stagger={0.09} seed="w21" styles={[0, 3]} />
        <TapeTag text="PEOPLE KILLED" at={12.9} x={1450} y={740} size={26} anchor="center" />
      </Show>

      <PaperSweep at={3.3} />
      <PaperSweep at={6.4} angle={6} />
      <PaperSweep at={10.3} />

      <PaperTexture />
      <Vignette strength={0.3} />
      <Grain opacity={0.07} />

      <Audio src={staticFile("vox/wall.wav")} />
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.round(s.at * FPS)} durationInFrames={45}>
          <Audio src={staticFile(`vox/${s.src}.wav`)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
