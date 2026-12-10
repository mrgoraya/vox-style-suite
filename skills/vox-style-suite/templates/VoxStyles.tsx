/**
 * VoxStyles — the pieces for the two photo-driven looks:
 *   WALL  (paper wall + light shaft): WallBackdrop, BigTitle, TornWindow, Sticker, RisingFill, Newspaper, Pin, StringLine
 *   DESK  (warm desk / vertical):      DeskBackdrop, DarkPaper, KenBurns, PunchCaps, ScatterWords, GlitchText, Flash
 * Shared primitives (time, theme, fonts, marks) come from VoxKit.
 */
import React from "react";
import { AbsoluteFill, Easing, Img, random, useVideoConfig } from "remotion";
import { FONT, LightShaft, VOX, WindowLight, clamp01, lerp, onTwos, prog, tornPolygon, useTime } from "./VoxKit";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";

const ANTON = loadAnton("normal", { subsets: ["latin"] }).fontFamily;

// ---------- backdrops ----------
/** Cold paper wall, darker at the edges, one diagonal light shaft (moon / lamp). */
export const WallBackdrop: React.FC<{ shaftX?: number; shaftAngle?: number; shaftOpacity?: number }> = ({ shaftX, shaftAngle = 30, shaftOpacity = 0.5 }) => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 90% at 55% 40%, ${VOX.wall[1]} 0%, ${VOX.wall[0]} 100%)` }}>
      <LightShaft x={shaftX ?? width * 0.62} angle={shaftAngle} opacity={shaftOpacity} width={width * 0.3} />
    </AbsoluteFill>
  );
};

/** Warm desk paper with blind shadows drifting across (vertical Shorts look). */
export const DeskBackdrop: React.FC<{ shadows?: number }> = ({ shadows = 0.22 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 70% at 50% 35%, ${VOX.desk[1]} 0%, ${VOX.desk[0]} 100%)` }}>
    <WindowLight opacity={shadows} angle={125} band={210} drift={10} />
  </AbsoluteFill>
);

/** Near-black paper with dust specks (hooks, endings, "nobody knows" moments). */
export const DarkPaper: React.FC = () => {
  const t = useTime();
  const k = onTwos(t);
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 70% at 50% 45%, #34302B 0%, ${VOX.dark} 100%)` }}>
      {Array.from({ length: 26 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: random(`dx${i}`) * width,
            top: (random(`dy${i}`) * height + t * (6 + random(`dv${i}`) * 10)) % height,
            width: 2 + random(`ds${i}`) * 3,
            height: 2 + random(`ds${i}`) * 3,
            borderRadius: "50%",
            background: "#fff",
            opacity: 0.12 + 0.2 * random(`do${i}-${k}`),
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// ---------- images ----------
/** Full-frame photo with a slow push (Ken Burns). gray = desaturate, tint = colour wash (e.g. red for "guilty"). */
export const KenBurns: React.FC<{ src: string; from: number; to: number; z0?: number; z1?: number; x0?: number; x1?: number; y0?: number; y1?: number; gray?: number; tint?: string; tintAt?: number }> = ({
  src, from, to, z0 = 1.04, z1 = 1.14, x0 = 0, x1 = 0, y0 = 0, y1 = 0, gray = 0, tint, tintAt,
}) => {
  const t = useTime();
  const p = Easing.inOut(Easing.sin)(clamp01((t - from) / Math.max(0.01, to - from)));
  const tp = tint && tintAt !== undefined ? prog(t, tintAt, 0.35) : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${lerp(z0, z1, p)}) translate(${lerp(x0, x1, p)}%, ${lerp(y0, y1, p)}%)`, filter: `grayscale(${gray + tp * 0.8}) contrast(${1 + tp * 0.15})` }} />
      {tint && <AbsoluteFill style={{ background: tint, mixBlendMode: "multiply", opacity: tp * 0.85 }} />}
    </AbsoluteFill>
  );
};

/** Cut-out object (transparent PNG) with a white sticker outline + shadow, pops in, boils slightly. */
export const Sticker: React.FC<{ src: string; at: number; x: number; y: number; w: number; rot?: number; out?: number; outline?: number }> = ({ src, at, x, y, w, rot = 0, out, outline = 5 }) => {
  const t = useTime();
  if (t < at) return null;
  const p = prog(t, at, 0.35, Easing.out(Easing.back(1.8)));
  const leave = out === undefined ? 0 : prog(t, out, 0.3, Easing.in(Easing.cubic));
  const k = onTwos(t);
  const o = outline;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `translate(-50%,-50%) rotate(${rot + (1 - p) * -10 + (random(`st${k}`) - 0.5) * 0.5}deg) scale(${(0.6 + 0.4 * p) * (1 - leave * 0.3)})`, opacity: clamp01(p * 3) * (1 - leave) }}>
      <Img src={src} style={{ width: "100%", filter: `drop-shadow(${o}px 0 0 #fff) drop-shadow(-${o}px 0 0 #fff) drop-shadow(0 ${o}px 0 #fff) drop-shadow(0 -${o}px 0 #fff) drop-shadow(0 10px 12px rgba(0,0,0,0.35))` }} />
    </div>
  );
};

/** Photo inside a torn-paper window that tears open from the centre line (Fathalla ocean reveal). */
export const TornWindow: React.FC<{ src: string; at: number; x: number; y: number; w: number; h: number; rot?: number; gray?: boolean; dur?: number; out?: number }> = ({ src, at, x, y, w, h, rot = -1.5, gray = true, dur = 0.6, out }) => {
  const t = useTime();
  if (t < at) return null;
  const p = prog(t, at, dur, Easing.out(Easing.cubic));
  const leave = out === undefined ? 0 : prog(t, out, 0.3);
  const zoom = 1.08 + (t - at) * 0.012;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg)`, filter: "drop-shadow(0 12px 18px rgba(0,0,0,0.35))", opacity: 1 - leave }}>
      <div style={{ position: "absolute", inset: 0, clipPath: tornPolygon(`tw${src}`, w, h, [6, 6, 6, 6], 10), overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - p) * 50}% 0 ${(1 - p) * 50}%)` }}>
          <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})`, filter: gray ? "grayscale(1) contrast(1.1) sepia(0.15)" : undefined }} />
        </div>
      </div>
    </div>
  );
};

/** A liquid/paper layer with a torn wavy top that rises to `level` (0–1 of height) — floods, water lines, growth. */
export const RisingFill: React.FC<{ at: number; dur?: number; level: number; color: string; x?: number; w?: number; opacity?: number }> = ({ at, dur = 1.4, level, color, x = 0, w, opacity = 0.95 }) => {
  const t = useTime();
  const { width, height } = useVideoConfig();
  if (t < at) return null;
  const p = prog(t, at, dur, Easing.out(Easing.cubic));
  const W = w ?? width;
  const top = height * (1 - level * p); // y of the surface
  const N = 36;
  const edge = Array.from({ length: N + 1 }).map((_, i) => `${(i / N) * W}px ${20 + Math.sin(i * 0.8 + t * 3) * 9 + (random(`rf${i}`) - 0.5) * 8}px`);
  return (
    <div style={{ position: "absolute", left: x, top: top - 20, width: W, height: height - top + 20, filter: "drop-shadow(0 -6px 10px rgba(0,0,0,0.3))", opacity }}>
      <div style={{ position: "absolute", inset: 0, background: color, clipPath: `polygon(${edge.join(",")}, ${W}px 100%, 0px 100%)` }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.22), rgba(0,0,0,0.25) 40%)" }} />
      </div>
    </div>
  );
};

// ---------- type ----------
/** Didone title, letters fade in left→right (Fathalla "The Sinking"). */
export const BigTitle: React.FC<{ text: string; at: number; x: number; y: number; size?: number; color?: string; out?: number; italic?: boolean }> = ({ text, at, x, y, size = 110, color = "#3E63CF", out, italic }) => {
  const t = useTime();
  if (t < at) return null;
  const leave = out === undefined ? 0 : prog(t, out, 0.3);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", fontFamily: FONT.didone, fontWeight: 500, fontStyle: italic ? "italic" : "normal", fontSize: size, color, whiteSpace: "nowrap", opacity: 1 - leave }}>
      {text.split("").map((c, i) => {
        const p = prog(t, at + i * 0.045, 0.35);
        return (
          <span key={i} style={{ opacity: p, filter: `blur(${(1 - p) * 6}px)`, display: "inline-block", transform: `translateY(${(1 - p) * 8}px)`, whiteSpace: "pre" }}>
            {c}
          </span>
        );
      })}
    </div>
  );
};

/** Heavy condensed caps (Anton) — small line + big line, each word punches up ("PUT ON / TRIAL."). */
export const PunchCaps: React.FC<{ small?: string; big: string; at: number; x: number; y: number; size?: number; color?: string; smallColor?: string; out?: number }> = ({ small, big, at, x, y, size = 150, color, smallColor = "#F5F1E8", out }) => {
  const t = useTime();
  if (t < at) return null;
  const leave = out === undefined ? 0 : prog(t, out, 0.25);
  const pS = prog(t, at, 0.22, Easing.out(Easing.back(2)));
  const pB = prog(t, at + (small ? 0.18 : 0), 0.26, Easing.out(Easing.back(2)));
  const sh = "0 6px 0 rgba(0,0,0,0.35), 0 10px 24px rgba(0,0,0,0.45)";
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", textAlign: "center", fontFamily: ANTON, lineHeight: 0.92, opacity: 1 - leave }}>
      {small && <div style={{ fontSize: size * 0.42, color: smallColor, textShadow: sh, transform: `translateY(${(1 - pS) * 30}px) scale(${0.8 + 0.2 * pS})`, opacity: clamp01(pS * 2) }}>{small}</div>}
      <div style={{ fontSize: size, color: color ?? VOX.highlighter, textShadow: sh, transform: `translateY(${(1 - pB) * 40}px) scale(${0.8 + 0.2 * pB})`, opacity: clamp01(pB * 2) }}>{big}</div>
    </div>
  );
};

/** Words drifting in at scattered positions and angles, italic serif (vertical hook look). */
export const ScatterWords: React.FC<{ words: { w: string; at: number }[]; seed?: string; size?: number; color?: string; out?: number; box?: [number, number, number, number] }> = ({ words, seed = "sw", size = 64, color = "#EDE8DF", out, box }) => {
  const t = useTime();
  const { width, height } = useVideoConfig();
  const [bx, by, bw, bh] = box ?? [width * 0.12, height * 0.25, width * 0.76, height * 0.5];
  const leave = out === undefined ? 0 : prog(t, out, 0.4);
  return (
    <AbsoluteFill style={{ opacity: 1 - leave }}>
      {words.map((w, i) => {
        if (t < w.at) return null;
        const p = prog(t, w.at, 0.5);
        const x = bx + (i % 2 ? 0.55 + random(`${seed}x${i}`) * 0.4 : random(`${seed}x${i}`) * 0.4) * bw;
        const y = by + (i / Math.max(1, words.length - 1)) * bh * 0.9 + (random(`${seed}y${i}`) - 0.5) * 40;
        const rot = (random(`${seed}r${i}`) - 0.5) * 30;
        const drift = (t - w.at) * 6;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y + drift, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1.25 - 0.25 * p})`, opacity: p, filter: `blur(${(1 - p) * 8}px)`, fontFamily: FONT.serifItalic, fontStyle: "italic", fontSize: size * (0.8 + random(`${seed}z${i}`) * 0.45), color, whiteSpace: "nowrap" }}>
            {w.w}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Red glitch caps: RGB split + jitter on twos. */
export const GlitchText: React.FC<{ text: string; at: number; x: number; y: number; size?: number; color?: string; out?: number }> = ({ text, at, x, y, size = 140, color, out }) => {
  const t = useTime();
  if (t < at) return null;
  const k = onTwos(t);
  const leave = out === undefined ? 0 : prog(t, out, 0.2);
  const settle = 1 - prog(t, at, 0.6);
  const j = (s: string) => (random(`${s}${k}`) - 0.5) * (4 + 26 * settle);
  const base: React.CSSProperties = { position: "absolute", left: 0, top: 0, fontFamily: ANTON, fontSize: size, whiteSpace: "nowrap", letterSpacing: "0.02em" };
  const c = color ?? VOX.red;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", opacity: 1 - leave }}>
      <div style={{ ...base, position: "relative", color: c, transform: `translateX(${j("g0") * 0.3}px)` }}>{text}</div>
      <div style={{ ...base, color: "#00E5FF", mixBlendMode: "screen", opacity: 0.55, transform: `translate(${j("g1")}px, ${j("g2") * 0.3}px)` }}>{text}</div>
      <div style={{ ...base, color: "#FF2A2A", mixBlendMode: "screen", opacity: 0.6, transform: `translate(${j("g3")}px, ${j("g4") * 0.3}px)`, clipPath: `inset(${random(`g5${k}`) * 60}% 0 ${random(`g6${k}`) * 30}% 0)` }}>{text}</div>
    </div>
  );
};

/** White bloom flash for hard cuts between photos (3–5 frames). */
export const Flash: React.FC<{ at: number; dur?: number; strength?: number }> = ({ at, dur = 0.16, strength = 0.85 }) => {
  const t = useTime();
  if (t < at || t > at + dur) return null;
  const p = (t - at) / dur;
  return <AbsoluteFill style={{ background: "radial-gradient(circle, #fff 0%, #FFF3DC 60%, rgba(255,240,210,0.6) 100%)", opacity: strength * (1 - p), mixBlendMode: "screen" }} />;
};

// ---------- documents & evidence ----------
/** Code-made newspaper clipping: masthead, headline, optional photo, grey text lines. No real paper's name. */
export const Newspaper: React.FC<{ masthead?: string; headline: string; sub?: string; photo?: string; at: number; x: number; y: number; w?: number; rot?: number; out?: number }> = ({ masthead = "THE DAILY RECORD", headline, sub, photo, at, x, y, w = 620, rot = -3, out }) => {
  const t = useTime();
  if (t < at) return null;
  const p = prog(t, at, 0.5, Easing.out(Easing.back(1.3)));
  const leave = out === undefined ? 0 : prog(t, out, 0.3);
  const h = w * 1.18;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `translate(-50%,-50%) rotate(${rot + (1 - p) * 12}deg) scale(${0.85 + 0.15 * p})`, opacity: clamp01(p * 2) * (1 - leave), filter: "drop-shadow(0 14px 22px rgba(0,0,0,0.35))" }}>
      <div style={{ position: "absolute", inset: 0, background: "#EDE7DA", clipPath: tornPolygon(`np${headline}`, w, h, [3, 4, 5, 4], 9), padding: w * 0.05, boxSizing: "border-box", color: "#1A1712" }}>
        <div style={{ fontFamily: FONT.didone, fontWeight: 800, fontSize: w * 0.075, textAlign: "center", borderBottom: "3px double #1A1712", paddingBottom: 6 }}>{masthead}</div>
        <div style={{ fontFamily: FONT.didone, fontWeight: 800, fontSize: w * 0.085, lineHeight: 1.02, textAlign: "center", marginTop: w * 0.03, textTransform: "uppercase" }}>{headline}</div>
        {sub && <div style={{ fontFamily: FONT.serifItalic, fontStyle: "italic", fontSize: w * 0.035, textAlign: "center", marginTop: 6 }}>{sub}</div>}
        {photo && <Img src={photo} style={{ width: "100%", height: w * 0.42, objectFit: "cover", marginTop: w * 0.03, filter: "grayscale(1) contrast(1.15)" }} />}
        <div style={{ display: "flex", gap: w * 0.03, marginTop: w * 0.03 }}>
          {[0, 1, 2].map((c) => (
            <div key={c} style={{ flex: 1 }}>
              {Array.from({ length: photo ? 6 : 14 }).map((_, i) => (
                <div key={i} style={{ height: w * 0.012, background: "#3A352C", opacity: 0.45, marginBottom: w * 0.012, width: `${80 + random(`nl${c}${i}`) * 20}%` }} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/** Red push-pin. */
export const Pin: React.FC<{ x: number; y: number; at: number; color?: string }> = ({ x, y, at, color }) => {
  const t = useTime();
  if (t < at) return null;
  const p = prog(t, at, 0.2, Easing.out(Easing.back(3)));
  return <div style={{ position: "absolute", left: x - 11, top: y - 11, width: 22, height: 22, borderRadius: "50%", background: `radial-gradient(circle at 35% 35%, #ff8a80, ${color ?? VOX.red} 60%, #5a0d10)`, boxShadow: "2px 5px 5px rgba(0,0,0,0.4)", transform: `scale(${p})` }} />;
};

/** Red string between two pins, drawn on with a little sag. */
export const StringLine: React.FC<{ from: number[]; to: number[]; at: number; dur?: number; color?: string }> = ({ from, to, at, dur = 0.4, color }) => {
  const t = useTime();
  if (t < at) return null;
  const p = prog(t, at, dur);
  const mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2 + Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.04;
  const ex = lerp(from[0], to[0], p), ey = lerp(from[1], to[1], p);
  const cx = lerp(from[0], mx, p), cy = lerp(from[1], my, p);
  return (
    <svg width="100%" height="100%" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <path d={`M${from[0]} ${from[1]} Q${cx} ${cy} ${ex} ${ey}`} fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth={4} transform="translate(2 4)" />
      <path d={`M${from[0]} ${from[1]} Q${cx} ${cy} ${ex} ${ey}`} fill="none" stroke={color ?? VOX.red} strokeWidth={3.2} strokeLinecap="round" />
    </svg>
  );
};
