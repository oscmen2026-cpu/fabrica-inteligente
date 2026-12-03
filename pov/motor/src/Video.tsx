// MOTOR (no lo edita Claude): dibuja el plano que toca (kit/plano.tsx), pone textura de papel y viñeta,
// y mezcla voz (manda) + ambiente por escena + música por tramos de ánimo + efectos + un whoosh suave en cada corte.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ESC, FPS, H, TOTAL, TOTAL_S, W, habla } from "./kit/tiempo";
import { Cuadro, Plano, ordenar } from "./kit/plano";
import { rr } from "./kit/cabezon";
import * as EP from "./actual";

export type Ambiente = "interior" | "exterior" | "lluvia" | "carretera" | "bosque" | "silencio";
export type Sfx =
  | "golpe_puerta" | "puerta_abre" | "pasos" | "latido" | "notificacion" | "vibracion" | "bocina" | "frenazo" | "trueno" | "servir" | "clink"
  | "cajon" | "llave" | "bip" | "impacto" | "whoosh" | "pop" | "ding" | "campana" | "golpe" | "motor" | "agua" | "click" | "boing" | "logro";
/** ánimo de la música por tramos: alegre (guitarrita) o tension (nota grave) */
export type Musica = { desde: number; hasta: number; animo: "alegre" | "tension" };

const NIVEL = { amb: 0.22, musica: 0.11, sfx: 0.4 };
const ep = EP as unknown as {
  PLANOS: Plano[];
  AMBIENTE?: Record<string, Ambiente>;
  SONIDOS?: { s: Sfx; t: number; v?: number }[];
  MUSICA?: Musica[];
};
const PL = ordenar(ep.PLANOS ?? []);
const fr = (s: number) => Math.max(0, Math.round(s * FPS));

export const Video: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const musica = ep.MUSICA ?? [{ desde: 0, hasta: TOTAL_S, animo: "alegre" as const }];
  // sin fundido de entrada: el primer cuadro ya es el gancho (y la miniatura automática)
  const negro = rr(t, TOTAL_S - 1.4, TOTAL_S - 0.2);
  return (
    <AbsoluteFill style={{ background: "#16203A" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ filter: "saturate(1.45) brightness(1.08) contrast(1.06)" }}>
        <Cuadro planos={PL} t={t} />
      </svg>
      <Img src={staticFile("papel.jpg")} style={{ position: "absolute", left: 0, top: -420, width: 1920, height: 1920, mixBlendMode: "multiply", opacity: 0.09 }} />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 160px rgba(20,20,30,0.14)" }} />
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
      {/* voz: un archivo por escena */}
      {ESC.map((x) => x.audio ? (
        <Sequence key={`v${x.id}`} from={fr((x as { a?: number }).a ?? x.s)} layout="none">
          <Audio src={staticFile(x.audio)} />
        </Sequence>
      ) : null)}
      {/* ambiente por escena */}
      {ESC.map((x) => {
        const a = ep.AMBIENTE?.[x.id] ?? "interior";
        if (a === "silencio") return null;
        return (
          <Sequence key={`a${x.id}`} from={fr(x.s)} durationInFrames={Math.max(1, fr(x.e) - fr(x.s))} layout="none">
            <Audio src={staticFile(`sfx/amb_${a}.wav`)} loop volume={(k) => NIVEL.amb * (habla(x.s + k / FPS) ? 0.6 : 1)} />
          </Sequence>
        );
      })}
      {/* música por tramos */}
      {musica.map((m, i) => (
        <Sequence key={`m${i}`} from={fr(m.desde)} durationInFrames={Math.max(1, fr(m.hasta) - fr(m.desde))} layout="none">
          <Audio src={staticFile(m.animo === "tension" ? "sfx/musica_tension.wav" : "sfx/musica_alegre.wav")} loop
            volume={(k) => NIVEL.musica * Math.min(1, k / 20, (fr(m.hasta) - fr(m.desde) - k) / 15) * (habla(m.desde + k / FPS) ? 0.75 : 1.2)} />
        </Sequence>
      ))}
      {/* whoosh muy suave en cada cambio de plano */}
      {PL.slice(1).map((p, i) => (
        <Sequence key={`w${i}`} from={fr(p.ini)} layout="none">
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.05} />
        </Sequence>
      ))}
      {(ep.SONIDOS ?? []).map((s, i) => (
        <Sequence key={`s${i}`} from={fr(s.t)} layout="none">
          <Audio src={staticFile(`sfx/${s.s}.wav`)} volume={NIVEL.sfx * (s.v ?? 1)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const DURACION = TOTAL;
