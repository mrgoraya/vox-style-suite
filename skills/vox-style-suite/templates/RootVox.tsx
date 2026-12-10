import React from "react";
import { Composition } from "remotion";
import { DURATION, FPS, SuezTest } from "./SuezTest";
import { WALL_DURATION, WallDemo } from "./WallDemo";
import { DESK_DURATION, DeskDemo } from "./DeskDemo";

/** One composition per style demo. Each sets its own theme with applyTheme() at the top of its component. */
export const RootVox: React.FC = () => (
  <>
    <Composition id="VoxTest" component={SuezTest} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />
    <Composition id="WallDemo" component={WallDemo} durationInFrames={WALL_DURATION} fps={FPS} width={1920} height={1080} />
    <Composition id="DeskDemo" component={DeskDemo} durationInFrames={DESK_DURATION} fps={FPS} width={1080} height={1920} />
  </>
);
