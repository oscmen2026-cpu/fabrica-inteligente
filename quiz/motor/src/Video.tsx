// MOTOR DEL QUIZ (no lo edita Claude): escena según el tiempo (con el rebobinado del bucle), capas automáticas y mezcla.
// La voz manda: música ≈ −22 dB y efectos ≥ 12 dB por debajo. El volumen final (−14 LUFS) lo ajusta el servidor.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { T } from "./ep";
import { BUCLE, ESC, FPS, LINEAS, TOTAL, TRAMOS, habla, tau } from "./kit/tiempo";
import { Apertura, Destellos, Marcador, Quiz, Rebobina, Subtitulos } from "./capas";
import * as EP from "./actual";

export type Sfx =
  | "pop" | "whoosh" | "golpe" | "ding" | "dings" | "logro" | "wah" | "alarma" | "pasos" | "avion" | "sello" | "rebobinar"
  | "boing" | "error" | "campana" | "click" | "chirp" | "teclas" | "puerta" | "claxon" | "risa" | "tic";

const NIVEL = { musica: 0.075, sfx: 0.2 };
const ep = EP as unknown as { ESCENAS: Record<string, React.FC<{ t: number }>>; SONIDOS?: { s: Sfx; t: number; v?: number }[] };
const fr = (s: number) => Math.max(0, Math.round(s * FPS));

const AUTO: { s: Sfx; t: number; v?: number }[] = [];
for (const l of LINEAS) {
  if (l.tipo === "giro") AUTO.push({ s: "whoosh", t: l.s - 0.04, v: 0.9 }, { s: "pop", t: l.s, v: 1.3 });
  if (l.tipo === "acierta") AUTO.push({ s: "puerta", t: l.s, v: 1.1 }, { s: "logro", t: l.s + 0.05, v: 1 }, { s: "sello", t: l.s + 0.1, v: 0.8 });
  if (l.tipo === "falla") AUTO.push({ s: "wah", t: l.s, v: 1 }, { s: "golpe", t: l.s + 0.05, v: 0.8 });
}
// cada pregunta: entra la tarjeta, salen las 3 respuestas, tic de la cuenta atrás, el personaje elige y se revela
for (const tr of TRAMOS) {
  if (tr.s > 1e8) continue;
  AUTO.push({ s: "whoosh", t: tr.s - 0.04, v: 1 }, { s: "pop", t: tr.s + 0.05, v: 1.1 });
  const op = tr.opciones ?? { s: tr.s + 0.6, e: tr.s + 2.2 };
  for (let i = 0; i < 3; i++) AUTO.push({ s: "pop", t: op.s + ((op.e - op.s) * i) / 3, v: 0.9 });
  if (tr.cuenta) for (let i = 0; i < 5; i++) AUTO.push({ s: "tic", t: tr.cuenta.s + ((tr.cuenta.e - tr.cuenta.s) * i) / 5, v: 1.1 });
  if (tr.elige) AUTO.push({ s: "click", t: tr.elige.s + (tr.elige.e - tr.elige.s) * 0.55, v: 1 });
  const rev = tr.revela ? tr.revela.s + (tr.revela.e - tr.revela.s) * 0.7 : undefined;
  if (rev !== undefined) AUTO.push(tr.resultado?.ok === false ? { s: "error", t: rev, v: 1 } : { s: "dings", t: rev, v: 1 });
}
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
      <Quiz t={ta} />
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
