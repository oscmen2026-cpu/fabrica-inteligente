import { Composition } from "remotion";
import { Video } from "./Video";
import { Sticker } from "./Sticker";
import { Personajes } from "./Personajes";
import { Muestra } from "./Muestra";
import { MuestraVideo, DURACION_MUESTRA } from "./MuestraVideo";
import { FPS, H, TOTAL, W } from "./kit/tiempo";
import { Escape, EscapeProps, duracionEscape } from "./Escape";
import EJEMPLO from "./escape-ejemplo.json";
import { Historia, HistoriaProps, duracionHistoria } from "./Historia";
import EJEMPLO_H from "./historia-ejemplo.json";
import { Curioso, CuriosoProps, duracionCurioso } from "./curioso/Curioso";
import EJEMPLO_C from "./curioso/ejemplo.json";

export const RemotionRoot: React.FC = () => (
  <>
    {/* Quiz Mundo Curioso: 8 preguntas (node motor/curioso.mjs) */}
    <Composition id="Curioso" component={Curioso as unknown as React.FC<Record<string, unknown>>} durationInFrames={300} fps={30} width={1080} height={1920}
      defaultProps={EJEMPLO_C as unknown as Record<string, unknown>}
      calculateMetadata={({ props }) => ({ durationInFrames: duracionCurioso(props as unknown as CuriosoProps) })} />
    <Composition id="Episodio" component={Video} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    {/* pegatinas PNG transparentes para el panel (node motor/stickers.mjs) */}
    <Composition id="Sticker" component={Sticker} durationInFrames={1} fps={FPS} width={900} height={1100} defaultProps={{ cual: "saluda" }} />
    {/* hoja de prueba con varios personajes (node motor/personajes.mjs) */}
    <Composition id="MuestraVideo" component={MuestraVideo} durationInFrames={DURACION_MUESTRA * FPS} fps={FPS} width={1080} height={1920} />
    {/* el video de verdad: la historia llega por inputProps (node motor/escape.mjs) */}
    <Composition id="Escape" component={Escape as unknown as React.FC<Record<string, unknown>>} durationInFrames={300} fps={FPS} width={1080} height={1920}
      defaultProps={EJEMPLO as unknown as Record<string, unknown>}
      calculateMetadata={({ props }) => ({ durationInFrames: duracionEscape(props as unknown as EscapeProps) })} />
    {/* Quiz Historias: el personaje en su mundo real (node motor/historia.mjs) */}
    <Composition id="Historia" component={Historia as unknown as React.FC<Record<string, unknown>>} durationInFrames={300} fps={FPS} width={1080} height={1920}
      defaultProps={EJEMPLO_H as unknown as Record<string, unknown>}
      calculateMetadata={({ props }) => ({ durationInFrames: duracionHistoria(props as unknown as HistoriaProps) })} />
    <Composition id="Muestra" component={Muestra} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Personajes" component={Personajes} durationInFrames={1} fps={FPS} width={1080} height={1920} defaultProps={{ nombres: ["Don Chuy", "Panchito", "Doña Lupe", "Rober", "Ximena", "Beto"] }} />
  </>
);
