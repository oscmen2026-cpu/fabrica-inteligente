import { Composition } from "remotion";
import { Video } from "./Video";
import * as Actual from "./actual";
import { LienzoPortada, type PortadaPOV } from "./kit/portada";
import { FPS, H, TOTAL, W } from "./kit/tiempo";

const P = (Actual as unknown as { PORTADA?: PortadaPOV }).PORTADA;
const Portada: React.FC = () => (P ? <LienzoPortada p={P} /> : null);
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Episodio" component={Video} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    {P ? <Composition id="Portada" component={Portada} durationInFrames={1} fps={FPS} width={1920} height={1080} /> : null}
  </>
);
