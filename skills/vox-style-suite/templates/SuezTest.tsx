/**
 * 15 s Vox-style test: "In 1869, a ditch in the desert changed the world..."
 * Engraved map + FIG card + ransom numbers + tape tags + marker marks + routes with a ship.
 * Every beat is keyed to narration word times (words.json from Whisper).
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import {
  CamKey,
  applyTheme,
  CircleMark,
  CityDot,
  EngravedMap,
  FigCard,
  Grain,
  MapData,
  PaperBase,
  PaperTexture,
  Ransom,
  Route,
  Scribble,
  TapeTag,
  Vignette,
  WindowLight,
  camAt,
  prog,
  toScreen,
  useTime,
} from "./VoxKit";
import mapJson from "./suez.map.json";

const MAP = mapJson as unknown as MapData;
export const FPS = 30;
export const DURATION = 15 * FPS;

// lon/lat -> map pixels (same mercator as build_map.mjs: center [35,10], scale 560)
const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const ll = (lon: number, lat: number) => [960 + 560 * ((lon - 35) * Math.PI) / 180, 540 - 560 * (merc(lat) - merc(10))];

const P = MAP.points;
const CANAL = [(P.suez[0] + P.portsaid[0]) / 2, (P.suez[1] + P.portsaid[1]) / 2];

const CAM: CamKey[] = [
  { t: 0, dur: 0, cx: 905, cy: 360, z: 3.0, z2: 3.35 },
  { t: 4.45, dur: 1.0, cx: 900, cy: 520, z: 0.98, z2: 1.04 },
  { t: 9.45, dur: 1.0, cx: 800, cy: 300, z: 1.5, z2: 1.6 },
];

const SFX: { at: number; src: string; vol: number }[] = [
  ...[0.62, 0.71, 0.8, 0.89].map((at) => ({ at, src: "pop", vol: 0.28 })),
  ...[13.74, 13.82, 13.9, 13.98, 14.06, 14.14, 14.22, 14.3].map((at) => ({ at, src: "pop", vol: 0.2 })),
  { at: 4.45, src: "whoosh", vol: 0.22 },
  { at: 9.45, src: "whoosh", vol: 0.22 },
  ...[0.1, 1.9, 4.8, 8.14, 9.84, 10.52].map((at) => ({ at, src: "type", vol: 0.16 })),
  ...[2.5, 6.1, 6.6, 8.4, 10.9].map((at) => ({ at, src: "tick", vol: 0.18 })),
];

const Fade: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const t = useTime();
  const a = from === undefined ? 1 : prog(t, from, 0.3);
  const b = to === undefined ? 0 : prog(t, to, 0.3);
  return <AbsoluteFill style={{ opacity: a * (1 - b) }}>{children}</AbsoluteFill>;
};

export const SuezTest: React.FC = () => {
  applyTheme("classic");
  const t = useTime();
  const cam = camAt(t, CAM);
  const S = (p: number[]) => toScreen(p, cam);
  const canal = S(CANAL);
  const london = S(P.london);
  const bombay = S(P.bombay);
  const cape = S(P.cape);
  const suez = S(CANAL);
  const longWay = S(ll(-15, -13));
  const saved = S(ll(53, 4));

  return (
    <AbsoluteFill>
      <PaperBase />
      <EngravedMap
        data={MAP}
        cam={cam}
        fills={[{ name: "egypt", at: 1.9, dur: 0.8 }]}
        labels={[
          { text: "EGYPT", at: ll(29, 25.6), size: 17 },
          { text: "MEDITERRANEAN SEA", at: ll(18.5, 34.6), kind: "sea", size: 17, appear: 4.7, hide: 10.9 },
          { text: "AFRICA", at: ll(21, 4), size: 30, hide: 13.5 },
          { text: "EUROPE", at: ll(25, 47.5), size: 26 },
          { text: "ARABIA", at: ll(46.5, 22), size: 20 },
          { text: "ATLANTIC OCEAN", at: ll(-24, 2), kind: "sea", size: 20, hide: 13.5 },
          { text: "INDIAN OCEAN", at: ll(72, -14), kind: "sea", size: 20 },
        ]}
      />

      {/* ---- beat 1: 1869, the ditch ---- */}
      <Fade to={4.35}>
        <CircleMark x={canal[0]} y={canal[1]} rx={58} ry={74} at={2.88} rot={-8} seed="c1" />
        <TapeTag text="SUEZ CANAL" at={2.5} x={canal[0] + 86} y={canal[1] + 8} />
        <Scribble text="GAME CHANGER." at={3.05} x={canal[0] - 620} y={canal[1] + 170} size={46} rot={-7} />
      </Fade>
      <Ransom text="1869" at={0.62} x={960} y={840} size={170} seed="y1869" styles={[0, 1, 2, 3]} out={4.3} />

      {/* ---- beat 2: the long way round ---- */}
      <Route pts={MAP.routes.cape} cam={cam} at={6.96} dur={2.4} dashed ship opacity={1 - 0.7 * prog(t, 9.5, 0.6)} />
      <Fade from={6.1}>
        <CityDot x={london[0]} y={london[1]} at={6.1} />
        <TapeTag text="LONDON" at={6.1} x={london[0] + 24} y={london[1]} />
      </Fade>
      <Fade from={6.6}>
        <CityDot x={bombay[0]} y={bombay[1]} at={6.6} />
        <TapeTag text="BOMBAY" at={6.6} x={bombay[0]} y={bombay[1] + 38} anchor="center" />
      </Fade>
      <Fade from={8.4} to={9.4}>
        <TapeTag text="CAPE OF GOOD HOPE" at={8.4} x={cape[0] - 26} y={cape[1]} anchor="right" />
        <Scribble text="THE LONG WAY." at={8.5} x={longWay[0]} y={longWay[1]} size={42} rot={-6} />
      </Fade>

      {/* ---- beat 3: the shortcut ---- */}
      <Route pts={MAP.routes.suez} cam={cam} at={11.1} dur={1.9} dashed={false} width={3.6} ship />
      <Fade from={10.8}>
        <CircleMark x={suez[0]} y={suez[1]} rx={40} ry={54} at={10.86} rot={-10} seed="c2" width={5} />
        <TapeTag text="SUEZ CANAL" at={10.9} x={suez[0] + 60} y={suez[1] - 4} />
      </Fade>
      <Scribble text="THOUSANDS OF KM SAVED!" at={12.36} x={saved[0]} y={saved[1]} size={38} rot={-5} cps={22} />
      <Ransom text="SHORTER." at={13.74} x={700} y={930} size={118} stagger={0.08} seed="short" />

      <FigCard
        beats={[
          { fig: 1, at: 0.05, lines: [{ text: "1869:", at: 0.1 }, { text: "a desert ditch.", at: 1.9 }] },
          { fig: 2, at: 4.8, lines: [{ text: "Before:", at: 4.8 }, { text: "around Africa.", at: 8.14 }] },
          { fig: 3, at: 9.84, lines: [{ text: "Then:", at: 9.84 }, { text: "the Suez Canal.", at: 10.52 }] },
        ]}
        size={60}
      />

      <WindowLight opacity={0.06} />
      <PaperTexture />
      <Vignette strength={0.2} />
      <Grain opacity={0.06} />

      <Audio src={staticFile("vox/narr.wav")} />
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.round(s.at * FPS)} durationInFrames={45}>
          <Audio src={staticFile(`vox/${s.src}.wav`)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
