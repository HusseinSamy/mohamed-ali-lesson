import { Composition } from "remotion";
import { DURATION, FPS, London } from "./London";

export const RemotionRoot: React.FC = () => (
  <Composition id="London1840" component={London} durationInFrames={DURATION} fps={FPS} width={1080} height={1080} />
);
