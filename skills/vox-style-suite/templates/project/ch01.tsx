/** Starter chapter: replace it with real scenes, and copy it for ch02, ch03 ... (register each one in LongForm.tsx). */
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { PaperBase, Ransom, TapeTag } from "../vox/VoxKit";
import type { ChapterProps } from "./LongForm";

export const Ch01: React.FC<ChapterProps> = () => {
  const { width, height } = useVideoConfig();
  // Real beats land on spoken words: const at = atIn(ch); <Ransom at={at("million")} ... />
  return (
    <AbsoluteFill>
      <PaperBase />
      <Ransom text="YOUR FILM" at={0.4} x={width / 2} y={height / 2 - 40} size={Math.round(width / 13)} seed="start" />
      <TapeTag text="REPLACE SRC/FILM/CH01.TSX" at={1.2} x={width / 2} y={height / 2 + 120} size={26} anchor="center" />
    </AbsoluteFill>
  );
};
