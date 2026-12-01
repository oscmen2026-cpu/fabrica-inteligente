// MOTOR (no lo edita Claude): escena según el tiempo, rótulos automáticos (palabra, chapa, nombre amarillo, iconos, confeti)
// y mezcla: voz (manda), música alegre muy por debajo, ambiente por escena y efectos automáticos + los de la escena.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { loadFont as cargaLilita } from "@remotion/google-fonts/LilitaOne";
import { loadFont as cargaNunito } from "@remotion/google-fonts/Nunito";
import { ESC, FPS, H, TOTAL, W, habla } from "./kit/tiempo";
import { CHAPAS, ICONOS, LOGROS, ROTULOS, Rotulos } from "./kit/rotulos";
import * as EP from "./actual";

cargaLilita("normal", { weights: ["400"], subsets: ["latin", "latin-ext"] });
cargaNunito("normal", { weights: ["700", "800", "900"], subsets: ["latin", "latin-ext"] });

export type Ambiente = "granja" | "ciudad" | "fabrica" | "agua" | "interior" | "silencio";
export type Sfx =
  | "pop" | "whoosh" | "error" | "ding" | "logro" | "burbujas" | "chispa" | "click" | "golpe" | "motor" | "agua" | "tractor"
  | "gota" | "zumbido" | "salpica" | "boing" | "campana" | "fuego";

// voz a 0,89 de pico; música ≈ −22 dB y efectos ≈ −13 dB por debajo (la voz manda)
const NIVEL = { amb: 0.12, musica: 0.075, sfx: 0.2 };
const ep = EP as unknown as {
  ESCENAS: Record<string, React.FC<{ t: number }>>;
  AMBIENTE?: Record<string, Ambiente>;
  SONIDOS?: { s: Sfx; t: number; v?: number }[];
};
const fr = (s: number) => Math.max(0, Math.round(s * FPS));
const AUTO: { s: Sfx; t: number; v?: number }[] = [
  ...ROTULOS.map((x) => ({ s: "pop" as Sfx, t: x.s, v: 1.2 })),
  ...CHAPAS.map((x) => ({ s: "pop" as Sfx, t: x.s, v: 0.6 })),
  ...ICONOS.map((x) => ({ s: (x.tipo === "rebobinar" ? "whoosh" : x.tipo === "x" ? "error" : "boing") as Sfx, t: x.s, v: x.tipo === "x" ? 0.7 : 1 })),
  ...LOGROS.map((t) => ({ s: "logro" as Sfx, t, v: 1.2 })),
];

export const Video: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const e = ESC.find((x) => t >= x.s && t < x.e) ?? ESC[ESC.length - 1];
  const Escena = ep.ESCENAS[e.id];
  const sonidos = [...AUTO, ...(ep.SONIDOS ?? [])];
  return (
    <AbsoluteFill style={{ background: "#3d9bff" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        {Escena ? <Escena t={t} /> : <text x={460} y={960} fill="#fff" fontSize={40} textAnchor="middle">Falta la escena {e.id}</text>}
        <Rotulos t={t} />
      </svg>
      {ESC.map((x) => x.audio ? (
        <Sequence key={`v${x.id}`} from={fr((x as { a?: number }).a ?? x.s)} layout="none">
          <Audio src={staticFile(x.audio)} />
        </Sequence>
      ) : null)}
      {ESC.map((x) => {
        const a = ep.AMBIENTE?.[x.id] ?? "granja";
        if (a === "silencio") return null;
        return (
          <Sequence key={`a${x.id}`} from={fr(x.s)} durationInFrames={Math.max(1, fr(x.e) - fr(x.s))} layout="none">
            <Audio src={staticFile(`sfx/amb_${a}.wav`)} loop volume={(k) => NIVEL.amb * (habla(x.s + k / FPS) ? 0.7 : 1)} />
          </Sequence>
        );
      })}
      <Audio src={staticFile("sfx/musica_alegre.wav")} loop volume={(k) => NIVEL.musica * Math.min(1, k / 15, (TOTAL - k) / 20) * (habla(k / FPS) ? 0.85 : 1.25)} />
      {sonidos.map((s, i) => (
        <Sequence key={`s${i}`} from={fr(s.t)} layout="none">
          <Audio src={staticFile(`sfx/${s.s}.wav`)} volume={NIVEL.sfx * (s.v ?? 1)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
