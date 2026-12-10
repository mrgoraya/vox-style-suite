/**
 * VoxKit — reusable Remotion pieces for the "Vox explainer" look.
 * Paper collage, engraved maps, FIG cards, ransom-note numbers, typewriter tape tags,
 * marker scribbles, pen arrows, hand-drawn circles, dashed routes, highlighter boxes,
 * window-light shadows, caption pills, photo cards, iris + paper-peel transitions, grain.
 *
 * Every timing is in SECONDS of the composition (t = frame / fps). Pass `at` = the
 * narration word time you want the element to land on.
 *
 * Needs: remotion, @remotion/google-fonts. Assets in public/vox/: paper.png, grain.png
 * (make them with scripts/make_paper.py).
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, Img, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadCaslon } from "@remotion/google-fonts/LibreCaslonText";
import { loadFont as loadCourier } from "@remotion/google-fonts/CourierPrime";
import { loadFont as loadMarker } from "@remotion/google-fonts/PermanentMarker";
import { loadFont as loadArchivo } from "@remotion/google-fonts/ArchivoBlack";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadAbril } from "@remotion/google-fonts/AbrilFatface";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadBodoni } from "@remotion/google-fonts/BodoniModa";

const latin = { subsets: ["latin"] as ("latin")[] };
export const FONT = {
  serif: loadCaslon("normal", { ...latin, weights: ["400", "700"] }).fontFamily,
  serifItalic: loadCaslon("italic", { ...latin, weights: ["400"] }).fontFamily,
  mono: loadCourier("normal", { ...latin, weights: ["700"] }).fontFamily,
  hand: loadMarker("normal", latin).fontFamily,
  didone: loadBodoni("normal", { ...latin, weights: ["500", "800"] }).fontFamily,
  ransom: [
    { f: loadArchivo("normal", latin).fontFamily, w: 400 },
    { f: loadOswald("normal", { ...latin, weights: ["700"] }).fontFamily, w: 700 },
    { f: loadCourier("normal", { ...latin, weights: ["700"] }).fontFamily, w: 700 },
    { f: loadAbril("normal", latin).fontFamily, w: 400 },
    { f: loadAnton("normal", latin).fontFamily, w: 400 },
  ],
};

/** Colour themes. "classic" is measured from the atlas reference. Call applyTheme() once at module load. */
export type Theme = {
  base: string; ink: string; hatch: string; mustard: string; mustardInk: string; tape: string; red: string;
  cardPaper: string; black: string; highlighter: string; wall: [string, string]; desk: [string, string]; dark: string;
};
export const THEMES: Record<string, Theme> = {
  // mustard + black on archival off-white (atlas reference)
  classic: { base: "#FDFCF9", ink: "#161616", hatch: "#262626", mustard: "#D9A62A", mustardInk: "#5E4508", tape: "#E8B730", red: "#C21F2A", cardPaper: "#F6F4EE", black: "#141414", highlighter: "#E6D200", wall: ["#9EA3A8", "#E7E8E6"], desk: ["#B98153", "#E6BC8A"], dark: "#1E1C1A" },
  // brighter "Vox yellow"
  voxYellow: { base: "#FFFEFB", ink: "#111111", hatch: "#222222", mustard: "#F2C230", mustardInk: "#6B5200", tape: "#FFD21F", red: "#E0322B", cardPaper: "#FAF8F2", black: "#101010", highlighter: "#FFE11A", wall: ["#A4A7AA", "#EDEDEA"], desk: ["#C08A55", "#EDC896"], dark: "#1A1A1A" },
  // red ink: everything accented in print red
  redInk: { base: "#FDFBF8", ink: "#1A1414", hatch: "#2A2222", mustard: "#C8423A", mustardInk: "#4E0F0C", tape: "#E86A55", red: "#A3121C", cardPaper: "#F7F2EC", black: "#1A1212", highlighter: "#F2B8A8", wall: ["#A49C9A", "#ECE6E3"], desk: ["#A86848", "#DDA77E"], dark: "#1F1515" },
  // navy + teal, cool and modern
  navyTeal: { base: "#FBFCFC", ink: "#18233A", hatch: "#22304A", mustard: "#3E9A9F", mustardInk: "#0F3B3E", tape: "#8FD0C9", red: "#D9553B", cardPaper: "#F2F5F5", black: "#18233A", highlighter: "#9FE3DA", wall: ["#8E9AA6", "#E3E8EC"], desk: ["#8F7A64", "#D6C2A6"], dark: "#121A28" },
  // cold grey + lemon highlighter (paper-wall reference)
  coldGrey: { base: "#FAFAFA", ink: "#1C1D20", hatch: "#2A2B2E", mustard: "#B9C2C9", mustardInk: "#3A434A", tape: "#E6D200", red: "#B8262E", cardPaper: "#F1F2F2", black: "#1C1D20", highlighter: "#E6D200", wall: ["#8F959B", "#E4E6E6"], desk: ["#9C8C7C", "#D9CCBC"], dark: "#16181B" },
  // sepia / old book
  sepia: { base: "#FBF4E6", ink: "#2B1E12", hatch: "#3A2A1A", mustard: "#B5652E", mustardInk: "#4A2408", tape: "#E3B35E", red: "#9E2A1E", cardPaper: "#F6ECD8", black: "#24190F", highlighter: "#EDC75A", wall: ["#A38E74", "#E8DCC6"], desk: ["#A9713F", "#DDB27A"], dark: "#1F160E" },
};
/** Live palette — components read from this object. */
export const VOX: Theme = { ...THEMES.classic };
export const applyTheme = (name: keyof typeof THEMES | string) => Object.assign(VOX, THEMES[name] ?? THEMES.classic);

// ---------- time helpers ----------
export const useTime = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const prog = (t: number, at: number, dur: number, ease: (x: number) => number = Easing.out(Easing.cubic)) =>
  ease(clamp01((t - at) / Math.max(1e-3, dur)));
/** 12 fps "on twos" stepping for hand-made boil/jitter. */
export const onTwos = (t: number) => Math.floor(t * 12);

// ---------- camera ----------
/** A camera move: at `t` start easing (over `dur`) to centre (cx,cy) at zoom z; then drift to z2 until the next key. */
export type CamKey = { t: number; dur: number; cx: number; cy: number; z: number; z2?: number };
export type Cam = { cx: number; cy: number; z: number };
export const camAt = (t: number, keys: CamKey[]): Cam => {
  let cur: Cam = { cx: keys[0].cx, cy: keys[0].cy, z: keys[0].z };
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (t < k.t) break;
    const p = Easing.inOut(Easing.cubic)(clamp01((t - k.t) / Math.max(1e-3, k.dur)));
    cur = { cx: lerp(cur.cx, k.cx, p), cy: lerp(cur.cy, k.cy, p), z: lerp(cur.z, k.z, p) };
    if (p >= 1 && k.z2 !== undefined) {
      const hold0 = k.t + k.dur;
      const hold1 = keys[i + 1] ? keys[i + 1].t : hold0 + 8;
      cur.z = lerp(k.z, k.z2, Easing.inOut(Easing.sin)(clamp01((t - hold0) / (hold1 - hold0))));
    }
  }
  return cur;
};
export const toScreen = (p: number[], cam: Cam, W = 1920, H = 1080): [number, number] => [
  (p[0] - cam.cx) * cam.z + W / 2,
  (p[1] - cam.cy) * cam.z + H / 2,
];

// ---------- jagged / torn edges ----------
/** clip-path polygon with torn edges. rough = px of tear on each side [top,right,bottom,left]. */
export const tornPolygon = (seed: string, w: number, h: number, rough: [number, number, number, number] = [1.5, 2, 5, 2], step = 9) => {
  const pts: string[] = [];
  const r = (i: number, s: string) => (random(`${seed}-${s}-${i}`) - 0.5) * 2;
  for (let x = 0, i = 0; x <= w; x += step, i++) pts.push(`${x}px ${Math.max(0, rough[0] + r(i, "t") * rough[0])}px`);
  for (let y = 0, i = 0; y <= h; y += step, i++) pts.push(`${w - Math.max(0, rough[1] + r(i, "r") * rough[1])}px ${y}px`);
  for (let x = w, i = 0; x >= 0; x -= step, i++) pts.push(`${x}px ${h - Math.max(0, rough[2] + r(i, "b") * rough[2])}px`);
  for (let y = h, i = 0; y >= 0; y -= step, i++) pts.push(`${Math.max(0, rough[3] + r(i, "l") * rough[3])}px ${y}px`);
  return `polygon(${pts.join(",")})`;
};

// ---------- backgrounds & finishing ----------
export const PaperBase: React.FC<{ color?: string }> = ({ color = VOX.base }) => <AbsoluteFill style={{ background: color }} />;

/** Multiply the paper texture over EVERYTHING below it — this is what makes it look printed. Put it near the top of the stack. */
export const PaperTexture: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <AbsoluteFill style={{ mixBlendMode: "multiply", opacity, pointerEvents: "none" }}>
    <Img src={staticFile("vox/paper.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </AbsoluteFill>
);

/** Film grain that "boils" at 12 fps. */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.07 }) => {
  const t = useTime();
  const k = onTwos(t);
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile("vox/grain.png")})`,
        backgroundPosition: `${Math.floor(random(`gx${k}`) * 512)}px ${Math.floor(random(`gy${k}`) * 512)}px`,
        opacity,
        mixBlendMode: "overlay",
        pointerEvents: "none",
      }}
    />
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.22 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(20,16,10,${strength}) 100%)`,
      pointerEvents: "none",
    }}
  />
);

/** Window-blind shadow bands drifting slowly across the paper (Fathalla / warm-desk look). */
export const WindowLight: React.FC<{ opacity?: number; angle?: number; drift?: number; band?: number }> = ({
  opacity = 0.16,
  angle = 118,
  drift = 14,
  band = 150,
}) => {
  const t = useTime();
  return (
    <AbsoluteFill style={{ mixBlendMode: "multiply", opacity, pointerEvents: "none", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: -300,
          transform: `translateX(${t * drift}px)`,
          background: `repeating-linear-gradient(${angle}deg, rgba(40,32,20,1) 0px, rgba(40,32,20,1) ${band * 0.55}px, rgba(0,0,0,0) ${band * 0.55}px, rgba(0,0,0,0) ${band}px)`,
          filter: "blur(26px)",
        }}
      />
    </AbsoluteFill>
  );
};

/** One soft diagonal light shaft (moonlight / spotlight beam) — screen blend. */
export const LightShaft: React.FC<{ x?: number; width?: number; angle?: number; opacity?: number }> = ({
  x = 1200,
  width = 520,
  angle = 32,
  opacity = 0.55,
}) => (
  <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none", overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        left: x - width / 2,
        top: -400,
        width,
        height: 2200,
        transform: `rotate(${angle}deg)`,
        transformOrigin: "50% 0%",
        background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,1) 30%, rgba(255,255,255,1) 70%, rgba(255,255,255,0))",
        filter: "blur(30px)",
        opacity,
      }}
    />
  </AbsoluteFill>
);

// ---------- engraved map ----------
export type MapData = {
  width: number;
  height: number;
  land: string;
  countries: Record<string, string>;
  routes: Record<string, number[][]>;
  points: Record<string, number[]>;
  graticule: { lon: number[]; lat: number[] };
};

const bboxOfPath = (d: string) => {
  const nums = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i + 1 < nums.length; i += 2) {
    x0 = Math.min(x0, nums[i]); x1 = Math.max(x1, nums[i]);
    y0 = Math.min(y0, nums[i + 1]); y1 = Math.max(y1, nums[i + 1]);
  }
  return { x0, y0, x1, y1 };
};

export type MapLabel = { text: string; at: number[]; kind?: "caps" | "sea"; size?: number; appear?: number; hide?: number };
export type MapFill = { name: string; at: number; dur?: number; color?: string };

/**
 * Old-atlas engraving: sea = fine horizontal lines, coast = 3 ripple contour rings,
 * land = light diagonal hatch, focus country = mustard + cross-hatch (wipes in L→R),
 * dashed graticule, spaced serif caps / italic sea names.
 */
export const EngravedMap: React.FC<{ data: MapData; cam: Cam; fills?: MapFill[]; labels?: MapLabel[] }> = ({
  data,
  cam,
  fills = [],
  labels = [],
}) => {
  const t = useTime();
  const { width: W, height: H } = useVideoConfig();
  const s = 1 / cam.z;
  const g = `translate(${W / 2} ${H / 2}) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`;
  const boxes = useMemo(() => Object.fromEntries(Object.entries(data.countries).map(([k, d]) => [k, bboxOfPath(d)])), [data]);
  const ns = { vectorEffect: "non-scaling-stroke" as const };
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <pattern id="vx-sea" width={40} height={8.5} patternUnits="userSpaceOnUse" patternTransform={`scale(${s})`}>
            <line x1={0} y1={4} x2={40} y2={4} stroke={VOX.hatch} strokeWidth={0.75} opacity={0.55} />
          </pattern>
          <pattern id="vx-land" width={7} height={7} patternUnits="userSpaceOnUse" patternTransform={`scale(${s}) rotate(62)`}>
            <line x1={0} y1={0} x2={0} y2={7} stroke={VOX.hatch} strokeWidth={0.7} opacity={0.42} />
          </pattern>
          <pattern id="vx-cross" width={5} height={5} patternUnits="userSpaceOnUse" patternTransform={`scale(${s}) rotate(45)`}>
            <line x1={0} y1={0} x2={0} y2={5} stroke={VOX.mustardInk} strokeWidth={0.8} opacity={0.45} />
            <line x1={0} y1={0} x2={5} y2={0} stroke={VOX.mustardInk} strokeWidth={0.8} opacity={0.45} />
          </pattern>
          <path id="vx-landpath" d={data.land} />
          {fills.map((f) => {
            const b = boxes[f.name];
            if (!b) return null;
            const p = prog(t, f.at, f.dur ?? 0.7, Easing.inOut(Easing.cubic));
            return (
              <clipPath id={`vx-clip-${f.name}`} key={f.name}>
                <rect x={b.x0 - 2} y={b.y0 - 2} width={(b.x1 - b.x0 + 4) * p} height={b.y1 - b.y0 + 4} />
              </clipPath>
            );
          })}
        </defs>
        <g transform={g}>
          <rect x={-6000} y={-6000} width={14000} height={14000} fill="url(#vx-sea)" />
          {[30, 21, 12].map((w) => (
            <g key={w}>
              <use href="#vx-landpath" fill="none" stroke={VOX.hatch} strokeWidth={w + 1.6} strokeLinejoin="round" opacity={0.75} style={ns} />
              <use href="#vx-landpath" fill="none" stroke={VOX.base} strokeWidth={w} strokeLinejoin="round" style={ns} />
            </g>
          ))}
          <use href="#vx-landpath" fill={VOX.base} />
          <use href="#vx-landpath" fill="url(#vx-land)" />
          {fills.map((f) =>
            data.countries[f.name] ? (
              <g key={f.name} clipPath={`url(#vx-clip-${f.name})`}>
                <path d={data.countries[f.name]} fill={f.color ?? VOX.mustard} />
                <path d={data.countries[f.name]} fill="url(#vx-cross)" />
                <path d={data.countries[f.name]} fill="none" stroke={VOX.ink} strokeWidth={1.1} style={ns} />
              </g>
            ) : null,
          )}
          <use href="#vx-landpath" fill="none" stroke={VOX.ink} strokeWidth={2.2} strokeLinejoin="round" style={ns} />
        </g>
        {/* graticule in screen space so dashes stay constant */}
        {data.graticule.lon.map((x, i) => {
          const sx = (x - cam.cx) * cam.z + W / 2;
          return sx > -5 && sx < W + 5 ? <line key={`lo${i}`} x1={sx} y1={0} x2={sx} y2={H} stroke={VOX.ink} strokeWidth={1.4} strokeDasharray="9 7" opacity={0.6} /> : null;
        })}
        {data.graticule.lat.map((y, i) => {
          const sy = (y - cam.cy) * cam.z + H / 2;
          return sy > -5 && sy < H + 5 ? <line key={`la${i}`} x1={0} y1={sy} x2={W} y2={sy} stroke={VOX.ink} strokeWidth={1.4} strokeDasharray="9 7" opacity={0.6} /> : null;
        })}
      </svg>
      {labels.map((l, i) => {
        const [x, y] = toScreen(l.at, cam, W, H);
        const size = (l.size ?? 30) * Math.pow(cam.z, 0.55);
        const o = (l.appear === undefined ? 1 : prog(t, l.appear, 0.5)) * (l.hide === undefined ? 1 : 1 - prog(t, l.hide, 0.3));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              transform: "translate(-50%,-50%)",
              fontFamily: l.kind === "sea" ? FONT.serifItalic : FONT.serif,
              fontStyle: l.kind === "sea" ? "italic" : "normal",
              fontSize: size,
              letterSpacing: l.kind === "sea" ? "0.18em" : "0.32em",
              color: "#2A2A2A",
              whiteSpace: "nowrap",
              opacity: o,
            }}
          >
            {l.text}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** City dot: black dot in a white ring, pops in. */
export const CityDot: React.FC<{ x: number; y: number; at: number; r?: number }> = ({ x, y, at, r = 7 }) => {
  const t = useTime();
  const p = prog(t, at, 0.25, Easing.out(Easing.back(2)));
  if (t < at) return null;
  return (
    <div style={{ position: "absolute", left: x - r * 1.8, top: y - r * 1.8, width: r * 3.6, height: r * 3.6, borderRadius: "50%", background: VOX.base, border: `2px solid ${VOX.ink}`, transform: `scale(${p})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: r * 1.6, height: r * 1.6, borderRadius: "50%", background: VOX.ink }} />
    </div>
  );
};

// ---------- FIG card (top-left note) ----------
export type FigBeat = { fig: number; at: number; lines: { text: string; at: number }[] };
/** Torn paper note, "FIG. 0N" on yellow tape, serif text typed on. Text re-types when the FIG changes. */
export const FigCard: React.FC<{ beats: FigBeat[]; x?: number; y?: number; w?: number; h?: number; size?: number; cps?: number; out?: number }> = ({
  beats,
  x = 48,
  y = 46,
  w = 564,
  h = 246,
  size = 62,
  cps = 30,
  out,
}) => {
  const t = useTime();
  const first = beats[0].at;
  if (t < first - 0.05) return null;
  const beat = [...beats].reverse().find((b) => t >= b.at) ?? beats[0];
  const enter = prog(t, first - 0.05, 0.35);
  const bump = 1 - 0.015 * (1 - prog(t, beat.at, 0.25));
  const leave = out === undefined ? 0 : prog(t, out, 0.35, Easing.in(Easing.cubic));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `translateY(${(1 - enter) * -24 - leave * 40}px) scale(${bump})`,
        transformOrigin: "0 0",
        opacity: enter * (1 - leave),
        filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.20)) drop-shadow(0 1px 1px rgba(0,0,0,0.25))",
      }}
    >
      <div style={{ position: "absolute", inset: 0, background: VOX.cardPaper, clipPath: tornPolygon("fig", w, h, [1, 1.5, 4, 1.5]) }} />
      <div
        style={{
          position: "absolute",
          left: -2,
          top: 8,
          background: VOX.tape,
          padding: "2px 14px 1px 8px",
          fontFamily: FONT.mono,
          fontWeight: 700,
          fontSize: 21,
          letterSpacing: "0.12em",
          color: "#1d1a12",
          clipPath: tornPolygon("figtape", 128, 30, [1, 2, 1, 2], 6),
          width: 128,
          height: 30,
          boxSizing: "border-box",
        }}
      >
        {`FIG. ${String(beat.fig).padStart(2, "0")}`}
      </div>
      <div style={{ position: "absolute", left: 32, top: 58, right: 24, fontFamily: FONT.serif, fontSize: size, lineHeight: 1.12, color: VOX.ink }}>
        {beat.lines.map((l, i) => {
          const n = Math.max(0, Math.floor((t - l.at) * cps));
          return (
            <div key={i} style={{ minHeight: size * 1.12 }}>
              {l.text.slice(0, n)}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- ransom-note letters ----------
const ransomStyles = () => [
  { bg: VOX.black, fg: "#F4F1EA" },
  { bg: "#EFECE4", fg: VOX.black },
  { bg: "#FBFAF6", fg: VOX.black },
  { bg: VOX.black, fg: VOX.tape },
  { bg: VOX.tape, fg: VOX.black },
];
/** Cut-out magazine letters that pop in one by one. Centre x, baseline-ish y (screen px). */
export const Ransom: React.FC<{ text: string; at: number; x: number; y: number; size?: number; stagger?: number; seed?: string; out?: number; styles?: number[] }> = ({
  text,
  at,
  x,
  y,
  size = 150,
  stagger = 0.09,
  seed = "r",
  out,
  styles,
}) => {
  const t = useTime();
  if (t < at) return null;
  const chars = text.split("");
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", display: "flex", alignItems: "center", gap: size * 0.06 }}>
      {chars.map((c, i) => {
        if (c === " ") return <div key={i} style={{ width: size * 0.28 }} />;
        const local = t - (at + i * stagger);
        if (local < 0) return <div key={i} style={{ width: size * 0.62, opacity: 0 }} />;
        const p = clamp01(local / 0.16);
        const pop = 1 + 0.35 * (1 - Easing.out(Easing.back(2.2))(p));
        const RS = ransomStyles();
        const st = RS[styles ? styles[i % styles.length] : Math.floor(random(`${seed}s${i}`) * RS.length)];
        const fnt = FONT.ransom[Math.floor(random(`${seed}f${i}`) * FONT.ransom.length)];
        const rot = (random(`${seed}r${i}`) - 0.5) * 9;
        const dy = (random(`${seed}y${i}`) - 0.5) * size * 0.12;
        const sz = size * (0.86 + random(`${seed}z${i}`) * 0.22);
        const leave = out === undefined ? 0 : prog(t, out + i * 0.03, 0.3, Easing.in(Easing.cubic));
        const isPunct = /[.,!?:]/.test(c);
        const w = isPunct ? sz * 0.42 : sz * 0.66;
        const h = sz * 1.08;
        return (
          <div
            key={i}
            style={{
              transform: `translateY(${dy + leave * 260}px) rotate(${rot + (1 - p) * 10 + leave * 25}deg) scale(${pop})`,
              opacity: (p > 0 ? 1 : 0) * (1 - leave),
              filter: "drop-shadow(0 4px 5px rgba(0,0,0,0.35))",
            }}
          >
            <div
              style={{
                width: w,
                height: h,
                background: st.bg,
                color: st.fg,
                clipPath: tornPolygon(`${seed}t${i}`, w, h, [3, 3, 3, 3], 7),
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: fnt.f,
                fontWeight: fnt.w,
                fontSize: sz * 0.82,
                lineHeight: 1,
              }}
            >
              {c}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- typewriter tape tag ----------
/** Yellow tape strip wiping in, typewriter caps on it. x,y = left-centre (or right-centre if anchor="right"). */
export const TapeTag: React.FC<{ text: string; at: number; x: number; y: number; size?: number; anchor?: "left" | "right" | "center"; color?: string; out?: number }> = ({
  text,
  at,
  x,
  y,
  size = 22,
  anchor = "left",
  color = VOX.tape,
  out,
}) => {
  const t = useTime();
  if (t < at) return null;
  const p = prog(t, at, 0.28);
  const n = Math.floor(clamp01((t - at - 0.08) / 0.35) * text.length);
  const leave = out === undefined ? 0 : prog(t, out, 0.25);
  const w = text.length * size * 0.66 + size * 1.1;
  const h = size * 1.45;
  const left = anchor === "left" ? x : anchor === "right" ? x - w : x - w / 2;
  return (
    <div style={{ position: "absolute", left, top: y - h / 2, width: w, height: h, opacity: 1 - leave, filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.18))" }}>
      <div style={{ position: "absolute", inset: 0, background: color, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }} />
      <div style={{ position: "absolute", left: size * 0.55, top: 0, height: h, display: "flex", alignItems: "center", fontFamily: FONT.mono, fontWeight: 700, fontSize: size, letterSpacing: "0.08em", color: "#1b170e", whiteSpace: "nowrap" }}>
        {text.slice(0, n)}
      </div>
    </div>
  );
};

// ---------- hand-made marks ----------
/** Marker handwriting, letter by letter (e.g. "SOLD!", "DIBS?"). */
export const Scribble: React.FC<{ text: string; at: number; x: number; y: number; size?: number; rot?: number; color?: string; cps?: number; out?: number }> = ({
  text,
  at,
  x,
  y,
  size = 44,
  rot = -5,
  color = VOX.ink,
  cps = 18,
  out,
}) => {
  const t = useTime();
  if (t < at) return null;
  const n = Math.floor((t - at) * cps) + 1;
  const leave = out === undefined ? 0 : prog(t, out, 0.25);
  const k = onTwos(t);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot + (random(`sb${k}`) - 0.5) * 0.6}deg)`, fontFamily: FONT.hand, fontSize: size, color, whiteSpace: "nowrap", opacity: 1 - leave, letterSpacing: "0.02em" }}>
      {text.split("").map((c, i) => (
        <span key={i} style={{ opacity: i < n ? 1 : 0 }}>
          {c}
        </span>
      ))}
    </div>
  );
};

/** Polyline length helpers for draw-on strokes. */
const partial = (pts: number[][], p: number) => {
  if (pts.length < 2) return pts;
  const seg: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    seg.push(d);
    total += d;
  }
  let want = total * clamp01(p);
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (want >= seg[i - 1]) {
      out.push(pts[i]);
      want -= seg[i - 1];
    } else {
      const q = want / seg[i - 1];
      out.push([lerp(pts[i - 1][0], pts[i][0], q), lerp(pts[i - 1][1], pts[i][1], q)]);
      break;
    }
  }
  return out;
};
const toD = (pts: number[][]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");

/** Catmull-Rom smoothing of waypoints (world coords) into a dense polyline. */
export const smooth = (pts: number[][], steps = 14) => {
  const out: number[][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const u = s / steps, u2 = u * u, u3 = u2 * u;
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};

/** Route that draws on (dashed = old/planned, solid = actual), optional cut-out ship riding the tip. */
export const Route: React.FC<{ pts: number[][]; cam: Cam; at: number; dur: number; dashed?: boolean; color?: string; width?: number; opacity?: number; ship?: boolean }> = ({
  pts,
  cam,
  at,
  dur,
  dashed = true,
  color = VOX.ink,
  width = 3,
  opacity = 1,
  ship = false,
}) => {
  const t = useTime();
  const { width: W, height: H } = useVideoConfig();
  const dense = useMemo(() => smooth(pts), [pts]);
  if (t < at) return null;
  const p = prog(t, at, dur, Easing.inOut(Easing.sin));
  const part = partial(dense, p).map((q) => toScreen(q, cam, W, H));
  const tip = part[part.length - 1];
  const prev = part[Math.max(0, part.length - 3)];
  const dir = tip[0] - prev[0] >= 0 ? 1 : -1;
  return (
    <AbsoluteFill style={{ opacity }}>
      <svg width={W} height={H} style={{ position: "absolute", overflow: "visible" }}>
        <path d={toD(part)} fill="none" stroke={VOX.base} strokeWidth={width + 5} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
        <path d={toD(part)} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dashed ? `${width * 3.4} ${width * 2.6}` : undefined} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {ship && p < 1 && <ShipSticker x={tip[0]} y={tip[1]} flip={dir < 0} />}
    </AbsoluteFill>
  );
};

/** Little engraved steamship as a white-bordered cut-out sticker. */
export const ShipSticker: React.FC<{ x: number; y: number; flip?: boolean; size?: number }> = ({ x, y, flip, size = 74 }) => {
  const t = useTime();
  const bob = Math.sin(t * 6) * 1.5;
  return (
    <svg width={size} height={size * 0.62} viewBox="0 0 120 74" style={{ position: "absolute", left: x - size / 2, top: y - size * 0.62 + bob + 6, transform: `scaleX(${flip ? -1 : 1})`, filter: "drop-shadow(0 3px 3px rgba(0,0,0,0.35))", overflow: "visible" }}>
      <g stroke="#fff" strokeWidth={7} strokeLinejoin="round" fill="#fff">
        <path d="M6 46 L114 46 L102 66 L18 66 Z" />
        <rect x={30} y={30} width={60} height={16} />
        <rect x={42} y={10} width={11} height={22} />
        <rect x={64} y={10} width={11} height={22} />
      </g>
      <path d="M6 46 L114 46 L102 66 L18 66 Z" fill={VOX.ink} />
      <rect x={30} y={30} width={60} height={16} fill="#EDEAE2" stroke={VOX.ink} strokeWidth={2} />
      {[36, 46, 56, 66, 76].map((cx) => (
        <circle key={cx} cx={cx + 3} cy={38} r={2.2} fill={VOX.ink} />
      ))}
      <rect x={42} y={10} width={11} height={22} fill={VOX.tape} stroke={VOX.ink} strokeWidth={2} />
      <rect x={64} y={10} width={11} height={22} fill={VOX.tape} stroke={VOX.ink} strokeWidth={2} />
      <rect x={42} y={10} width={11} height={5} fill={VOX.ink} />
      <rect x={64} y={10} width={11} height={5} fill={VOX.ink} />
      <line x1={10} y1={52} x2={110} y2={52} stroke="#fff" strokeWidth={1.5} opacity={0.5} />
    </svg>
  );
};

/** Hand-drawn loop around something (red marker by default). Slight overshoot like a real pen. */
export const CircleMark: React.FC<{ x: number; y: number; rx: number; ry: number; at: number; dur?: number; color?: string; width?: number; rot?: number; seed?: string }> = ({
  x,
  y,
  rx,
  ry,
  at,
  dur = 0.5,
  color = VOX.red,
  width = 6,
  rot = -12,
  seed = "c",
}) => {
  const t = useTime();
  const pts = useMemo(() => {
    const a: number[][] = [];
    const turns = 1.18;
    const N = 90;
    for (let i = 0; i <= N; i++) {
      const th = -Math.PI * 0.6 + (i / N) * Math.PI * 2 * turns;
      const wob = 1 + 0.05 * Math.sin(th * 3 + random(seed) * 6) + (i / N) * 0.07;
      a.push([Math.cos(th) * rx * wob, Math.sin(th) * ry * wob]);
    }
    return a;
  }, [rx, ry, seed]);
  if (t < at) return null;
  const p = prog(t, at, dur, Easing.inOut(Easing.quad));
  return (
    <svg width="100%" height="100%" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <g transform={`translate(${x} ${y}) rotate(${rot})`}>
        <path d={toD(partial(pts, p))} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={0.92} />
      </g>
    </svg>
  );
};

/** Thin pen arrow (curved), draws on then pops the head. */
export const PenArrow: React.FC<{ from: number[]; to: number[]; bend?: number; at: number; dur?: number; color?: string; width?: number }> = ({
  from,
  to,
  bend = 0.25,
  at,
  dur = 0.5,
  color = VOX.ink,
  width = 2.6,
}) => {
  const t = useTime();
  if (t < at) return null;
  const mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2;
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const c = [mx - dy * bend, my + dx * bend];
  const pts: number[][] = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    pts.push([0, 1].map((k) => (1 - u) * (1 - u) * from[k] + 2 * (1 - u) * u * c[k] + u * u * to[k]));
  }
  const p = prog(t, at, dur, Easing.inOut(Easing.quad));
  const part = partial(pts, p);
  const tip = part[part.length - 1], pre = part[Math.max(0, part.length - 4)];
  const ang = Math.atan2(tip[1] - pre[1], tip[0] - pre[0]);
  const hl = 16;
  return (
    <svg width="100%" height="100%" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <path d={toD(part)} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
      {p > 0.92 && (
        <path d={`M${tip[0] - hl * Math.cos(ang - 0.45)} ${tip[1] - hl * Math.sin(ang - 0.45)} L${tip[0]} ${tip[1]} L${tip[0] - hl * Math.cos(ang + 0.45)} ${tip[1] - hl * Math.sin(ang + 0.45)}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
};

// ---------- type treatments from the other two references ----------
/** Yellow highlighter box wiping in behind a word (Fathalla "April 15th"). */
export const Highlight: React.FC<{ children: React.ReactNode; at: number; color?: string; dur?: number }> = ({ children, at, color, dur = 0.3 }) => {
  const t = useTime();
  const p = prog(t, at, dur);
  return (
    <span style={{ position: "relative", display: "inline-block", padding: "0 0.12em" }}>
      <span style={{ position: "absolute", left: 0, top: "8%", bottom: "2%", width: `${p * 100}%`, background: color ?? VOX.highlighter, zIndex: 0 }} />
      <span style={{ position: "relative" }}>{children}</span>
    </span>
  );
};

/** Red marker bar swiping over a line of text (redaction / emphasis on documents). */
export const RedBar: React.FC<{ x: number; y: number; w: number; h?: number; at: number; dur?: number; color?: string }> = ({ x, y, w, h = 22, at, dur = 0.35, color = VOX.red }) => {
  const t = useTime();
  const p = prog(t, at, dur);
  return <div style={{ position: "absolute", left: x, top: y, width: w * p, height: h, background: color, opacity: 0.88, mixBlendMode: "multiply", borderRadius: 3 }} />;
};

/** Dark word-by-word caption pill (Vox Style Editing). words: [{w, s}] in seconds. */
export const CaptionPill: React.FC<{ words: { w: string; s: number }[]; y?: number; size?: number }> = ({ words, y = 880, size = 30 }) => {
  const t = useTime();
  const cur = [...words].reverse().find((w) => t >= w.s);
  if (!cur) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(28,24,20,0.86)", color: "#fff", fontFamily: "Inter, Helvetica, Arial, sans-serif", fontWeight: 700, fontSize: size, padding: "6px 14px", borderRadius: 8 }}>{cur.w}</div>
    </div>
  );
};

/** Big serif year/date block (Fathalla): Didone numerals, highlighter on the small line. */
export const DateStamp: React.FC<{ small: string; big: string; at: number; bigAt?: number; x: number; y: number; size?: number; color?: string; italic?: boolean; out?: number }> = ({ small, big, at, bigAt, x, y, size = 190, color, italic, out }) => {
  const t = useTime();
  if (t < at) return null;
  const b0 = bigAt ?? at + 0.35;
  const nBig = Math.floor((t - b0) * 10) + 1;
  const leave = out === undefined ? 0 : prog(t, out, 0.3);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,0)", textAlign: "center", fontFamily: FONT.didone, color: color ?? VOX.ink, opacity: 1 - leave, whiteSpace: "nowrap" }}>
      <div style={{ fontSize: size * 0.34, fontWeight: 800 }}>
        <Highlight at={at}>{small}</Highlight>
      </div>
      <div style={{ fontSize: size, fontWeight: 500, lineHeight: 0.95, fontStyle: italic ? "italic" : "normal" }}>
        {big.split("").map((c, i) => {
          const p = prog(t, b0 + i * 0.1, 0.25);
          return <span key={i} style={{ opacity: i < nBig ? p : 0, display: "inline-block", transform: `translateY(${(1 - p) * 14}px)` }}>{c}</span>;
        })}
      </div>
    </div>
  );
};

/** Photo/engraving on a white-bordered card, drops in with a tilt (pinned-evidence look). */
export const PhotoCard: React.FC<{ src: string; at: number; x: number; y: number; w: number; h: number; rot?: number; caption?: string; gray?: boolean }> = ({ src, at, x, y, w, h, rot = -3, caption, gray = true }) => {
  const t = useTime();
  if (t < at) return null;
  const p = prog(t, at, 0.45, Easing.out(Easing.back(1.4)));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `translate(-50%,-50%) rotate(${rot + (1 - p) * 8}deg) scale(${0.85 + 0.15 * p})`, opacity: clamp01(p * 2), background: "#FAF9F5", padding: 14, paddingBottom: caption ? 46 : 14, boxShadow: "0 10px 24px rgba(0,0,0,0.28), 0 2px 3px rgba(0,0,0,0.2)" }}>
      <Img src={src} style={{ width: "100%", height: h, objectFit: "cover", filter: gray ? "grayscale(1) contrast(1.08)" : undefined }} />
      {caption && <div style={{ position: "absolute", bottom: 10, left: 0, right: 0, textAlign: "center", fontFamily: FONT.mono, fontWeight: 700, fontSize: 20, letterSpacing: "0.1em" }}>{caption}</div>}
    </div>
  );
};

// ---------- transitions ----------
/** Iris: black circle grows from (x,y) to cover the frame, then the next scene opens from it. Use p 0→1. */
export const IrisWipe: React.FC<{ at: number; dur?: number; x?: number; y?: number; color?: string }> = ({ at, dur = 0.5, x: x0, y: y0, color = "#0d0b09" }) => {
  const t = useTime();
  const { width, height } = useVideoConfig();
  const x = x0 ?? width / 2, y = y0 ?? height / 2;
  const pIn = prog(t, at, dur / 2, Easing.in(Easing.cubic));
  const pOut = prog(t, at + dur / 2, dur / 2, Easing.out(Easing.cubic));
  if (t < at || t > at + dur) return null;
  const R = Math.hypot(width, height);
  if (pOut > 0) {
    const hole = R * pOut; // next scene opens from the centre
    const mask = `radial-gradient(circle at ${x}px ${y}px, transparent ${hole}px, black ${hole + 1}px)`;
    return <AbsoluteFill style={{ background: color, maskImage: mask, WebkitMaskImage: mask }} />;
  }
  return <AbsoluteFill style={{ background: color, clipPath: `circle(${R * pIn}px at ${x}px ${y}px)` }} />;
};

/** Paper sheet slides over the frame (Fathalla page turn). Renders a paper rectangle travelling right→left with a shadow. */
export const PaperSweep: React.FC<{ at: number; dur?: number; angle?: number }> = ({ at, dur = 0.7, angle = -8 }) => {
  const t = useTime();
  if (t < at || t > at + dur) return null;
  const p = prog(t, at, dur, Easing.inOut(Easing.cubic));
  const x = lerp(2100, -2600, p);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: x, top: -300, width: 2400, height: 1700, background: "#E9E7E1", transform: `rotate(${angle}deg)`, boxShadow: "-30px 0 60px rgba(0,0,0,0.35)" }} />
    </AbsoluteFill>
  );
};
