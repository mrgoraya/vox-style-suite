import React from "react";
import { Composition } from "remotion";
import { RootLong } from "./film/LongForm";
import { Thumbnail } from "./Thumbnail";

export const Root: React.FC = () => (
  <>
    <RootLong />
    {/* a composition, not a Still: the pop-ins need time to finish, so render frame 150 */}
    <Composition id="Thumbnail" component={Thumbnail} durationInFrames={180} fps={30} width={1280} height={720} />
  </>
);
