import { Composition } from "remotion";
import { Video } from "./Video";
import { FPS, H, TOTAL, W } from "./kit/tiempo";

export const RemotionRoot: React.FC = () => (
  <Composition id="Episodio" component={Video} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
