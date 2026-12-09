// Pegatinas para el panel: Toño en varias poses y objetos de la serie, sobre fondo transparente (900×1100).
import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { C } from "./kit/util";
import { Tono, TonoProps } from "./kit/tono";
import { TONO } from "./kit/aspecto";
import { Avion, Maleta } from "./kit/lugares-aeropuerto";
import { Bubble, ChoiceCard, ICONOS, Stamp } from "./kit/ui";

const BASE: TonoProps = { t: 1.5, x: 450, y: 1085, s: 0.86, hold: null, eyes: "open", mouth: "smile", handL: [-250, -420], handR: [250, -420], aspecto: TONO };
const POSES: Record<string, Partial<TonoProps>> = {
  saluda: { eyes: "sparkle", mouth: "grin", handR: [300, -1060], look: [0.2, -0.2] },
  celebra: { eyes: "sparkle", mouth: "grin", handL: [-300, -1050], handR: [300, -1050] },
  confundido: { eyes: "wide", mouth: "O", brow: -12, sweat: true, handL: [-200, -760], handR: [200, -760], look: [0.8, -0.3] },
  piensa: { eyes: "up", look: [0.4, -0.9], mouth: "o", handR: [150, -1060] },
  corre: { eyes: "wide", mouth: "scream", brow: -14, sweat: true, walk: 0.22, handL: [-320, -470], handR: [180, -470] },
  vaso: { hold: "cup", cupName: "TONIO", handR: [230, -690], eyes: "squint", mouth: "disgust", brow: -10, look: [0.7, -0.3] },
  gafas: { gafas: 1, mouth: "grin", handR: [300, -760], handL: [-250, -420] },
  mareado: { eyes: "x", mouth: "O", rot: -4 },
  grita: { eyes: "wide", mouth: "scream", brow: -14, sweat: true, handL: [-250, -420], handR: [250, -420] },
};

const useFuentes = () => {
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    const fs = [new FontFace("TnAnton", `url(${staticFile("fuentes/Anton-Regular.ttf")})`)];
    Promise.all(fs.map((x) => x.load())).then((l) => { l.forEach((x) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

const enSvg = (n: React.ReactNode) => <svg width={900} height={1100} viewBox="0 0 900 1100" style={{ position: "absolute", inset: 0 }}>{n}</svg>;

export const Sticker: React.FC<{ cual: string }> = ({ cual }) => {
  useFuentes();
  if (POSES[cual]) return enSvg(<Tono {...BASE} {...POSES[cual]} />);
  if (cual.startsWith("icono-") && ICONOS[cual.slice(6)]) { const I = ICONOS[cual.slice(6)]; return <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ transform: "scale(5.5)" }}><I t={0.7} /></div></div>; }
  if (cual === "avion") return enSvg(<Avion x={450} y={550} s={1.55} r={-12} />);
  if (cual === "maleta") return enSvg(<Maleta x={450} y={1000} s={2.1} />);
  if (cual.startsWith("tarjeta-")) {
    const [label, icono, color] = { "tarjeta-aeropuerto": ["AEROPUERTO", "aeropuerto", "azul"], "tarjeta-taxi": ["TAXI", "taxi", "amarillo"], "tarjeta-entrevista": ["ENTREVISTA", "entrevista", "morado"], "tarjeta-comida": ["PEDIR COMIDA", "comida", "amarillo"], "tarjeta-hotel": ["HOTEL", "hotel", "verde"] }[cual] ?? ["?", "otro", "rojo"];
    return <div style={{ position: "absolute", inset: 0 }}><ChoiceCard op={{ label, icono, color }} t={1} x={450} y={550} rot={0} s={2.3} sub="¿MAÑANA?" /></div>;
  }
  if (cual === "sello") return <div style={{ position: "absolute", inset: 0 }}><Stamp t={5} at={0} x={450} y={550} rot={-10} /></div>;
  if (cual === "sello-ok") return <div style={{ position: "absolute", inset: 0 }}><Stamp t={5} at={0} x={450} y={550} text="APPROVED" col={C.green} rot={-10} /></div>;
  const bocas: Record<string, [string, string, string]> = {
    "dice-hello": ["HELLO!", "#FFFFFF", C.ink], "dice-excuse": ["EXCUSE ME…", "#E2FFE9", "#1E7A43"], "dice-window": ["WINDOW OR AISLE?", "#FFFFFF", C.ink],
    "dice-business": ["BUSINESS!", "#E2FFE9", "#1E7A43"], "dice-que": ["???", "#FFF6C9", C.ink],
  };
  if (bocas[cual]) { const [txt, bg, ink] = bocas[cual]; return <div style={{ position: "absolute", inset: 0, transform: "scale(1.5)", transformOrigin: "50% 60%" }}><Bubble t={5} at={0} x={450} y={640} text={txt} bg={bg} ink={ink} size={70} /></div>; }
  return null;
};
