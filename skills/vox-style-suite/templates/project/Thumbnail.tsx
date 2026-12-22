/**
 * Thumbnail, 1280x720. Render it full size and at phone size, and look at both:
 *   npx remotion still src/index.ts Thumbnail out/thumbnail_v01.png --frame=150
 *   npx remotion still src/index.ts Thumbnail out/thumbnail_v01_phone.png --frame=150 --scale=0.25
 * 3-5 big words, one picture, one accent. Keep the bottom right corner free (YouTube's time stamp).
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Grain, PaperBase, PaperTexture, Ransom, TapeTag, Vignette, applyTheme } from "./vox/VoxKit";
import config from "../vox.config.json";
// Picture: import { PhotoCard } from "./vox/VoxKit"; <PhotoCard src={staticFile("vox/img/hero.png")} at={0} x={930} y={360} w={560} h={560} gray={false} />

export const Thumbnail: React.FC = () => {
  applyTheme(config.theme);
  return (
    <AbsoluteFill>
      <PaperBase />
      <Ransom text="THREE BIG" at={0} x={640} y={205} size={150} seed="th1" />
      <Ransom text="WORDS" at={0} x={640} y={440} size={180} seed="th2" />
      <TapeTag text="ONE SHORT TAG" at={0} x={640} y={600} size={44} anchor="center" />
      <PaperTexture />
      <Vignette strength={0.25} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
