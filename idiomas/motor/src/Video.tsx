// MOTOR (no lo edita Claude): escena según el tiempo (con el rebobinado del bucle), capas automáticas y mezcla.
// La voz manda: música ≈ −22 dB y efectos ≥ 12 dB por debajo. El volumen final (−14 LUFS) lo ajusta el servidor.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { T } from "./ep";
import { BUCLE, ESC, FPS, LINEAS, TOTAL, habla, tau } from "./kit/tiempo";
import { Apertura, Destellos, H_IN, H_OUT, H_SELLO, Marcador, Rebobina, Repaso, Subtitulos, V_IN, Votacion } from "./capas";
import * as EP from "./actual";

export type Sfx =
  | "pop" | "whoosh" | "golpe" | "ding" | "dings" | "logro" | "wah" | "alarma" | "pasos" | "avion" | "sello" | "rebobinar"
  | "boing" | "error" | "campana" | "click" | "chirp" | "teclas" | "puerta" | "claxon" | "risa" | "tic";

const NIVEL = { musica: 0.075, sfx: 0.2 };
const ep = EP as unknown as { ESCENAS: Record<string, React.FC<{ t: number }>>; SONIDOS?: { s: Sfx; t: number; v?: number }[] };
const fr = (s: number) => Math.max(0, Math.round(s * FPS));

const AUTO: { s: Sfx; t: number; v?: number }[] = [];
if (H_OUT > H_IN) AUTO.push({ s: "whoosh", t: H_IN - 0.04, v: 1.2 }, { s: "sello", t: H_SELLO }, { s: "dings", t: H_SELLO + 0.05 }, { s: "whoosh", t: H_OUT - 0.04, v: 0.8 });
let previo: number | undefined;
for (const l of LINEAS) {
  if (typeof l.nivel === "number") { AUTO.push({ s: l.nivel >= (previo ?? -1) ? "dings" : "wah", t: l.s, v: 1 }); previo = l.nivel; }
  if (l.tipo === "giro") AUTO.push({ s: "whoosh", t: l.s - 0.04, v: 0.9 }, { s: "pop", t: l.s, v: 1.3 });
  if (l.tipo === "repaso") for (let i = 0; i < 4; i++) AUTO.push({ s: "ding", t: l.s + 0.15 + i * 0.45, v: 0.8 });
  if (l.tipo === "cta") AUTO.push({ s: "pop", t: l.s, v: 1.2 });
}
if (V_IN) AUTO.push({ s: "whoosh", t: V_IN, v: 0.9 }, { s: "pop", t: V_IN + 0.3, v: 1.2 });
const v2 = LINEAS.filter((l) => l.tipo === "votacion")[1];
if (V_IN) AUTO.push({ s: "pop", t: v2 ? v2.s + 0.1 : V_IN + 1.4, v: 1.2 }, { s: "golpe", t: (v2 ? v2.s + 0.1 : V_IN + 1.4) + 0.3, v: 0.7 });
AUTO.push({ s: "rebobinar", t: BUCLE, v: 1.1 }, { s: "whoosh", t: BUCLE - 0.04, v: 0.9 });

const useFuentes = () => {
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    const fs = [new FontFace("TnAnton", `url(${staticFile("fuentes/Anton-Regular.ttf")})`), new FontFace("TnInter", `url(${staticFile("fuentes/Inter.ttf")})`, { weight: "100 900" })];
    Promise.all(fs.map((x) => x.load())).then((l) => { l.forEach((x) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

export const Video: React.FC = () => {
  useFuentes();
  const f = useCurrentFrame();
  const t = f / FPS;
  const ta = tau(t); // durante el bucle la escena va hacia atrás hasta el fotograma 0
  const e = ESC.find((x) => ta >= x.s && ta < x.e) ?? (ta < ESC[0].s ? ESC[0] : ESC[ESC.length - 1]);
  const Escena = ep.ESCENAS[e.id];
  const sonidos = [...AUTO, ...(ep.SONIDOS ?? [])].filter((s) => s.t >= 0 && s.t < TOTAL / FPS);
  const completo = (T as { completo?: string }).completo;
  return (
    <AbsoluteFill style={{ background: "#E6EAF0", overflow: "hidden" }}>
      {Escena ? <Escena t={ta} /> : <div style={{ position: "absolute", top: 900, width: "100%", textAlign: "center", fontSize: 50 }}>Falta la escena {e.id}</div>}
      <Apertura t={ta} />
      <Repaso t={ta} />
      <Votacion t={ta} />
      <Marcador t={ta} />
      <Subtitulos t={t} />
      <Destellos t={t} />
      <Rebobina t={t} />
      {completo ? <Audio src={staticFile(completo)} /> : ESC.map((x) => x.audio ? (
        <Sequence key={`v${x.id}`} from={fr(x.a ?? x.s)} layout="none"><Audio src={staticFile(x.audio)} /></Sequence>
      ) : null)}
      {/* sin fundido: es un bucle */}
      <Audio src={staticFile("sfx/musica.wav")} loop volume={(q) => NIVEL.musica * (habla(q / FPS) ? 0.85 : 1.25)} />
      {sonidos.map((s, i) => (
        <Sequence key={`s${i}`} from={fr(s.t)} layout="none">
          <Audio src={staticFile(`sfx/${s.s}.wav`)} volume={NIVEL.sfx * (s.v ?? 1)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
