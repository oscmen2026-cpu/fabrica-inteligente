// Portada de YouTube (Oscar, 31/12/2026: «ve cómo pone sus portadas FarwellInvestor»). Visto en sus 13 más vistas:
// UNA sola idea: la cara del protagonista grande a la izquierda, el objeto GIGANTE a la derecha, fondo oscuro, una flecha y 1 a 4 palabras enormes.
import React, { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { ANTON } from "./anton";
import { Cabezon, TINTA, type Emo, type Look } from "./cabezon";

export type PortadaPOV = {
  /** 1 a 4 palabras, máximo 16 letras; que se entienda sin leer el título */
  texto: string;
  look: Look; emo?: Emo;
  /** el objeto del que trata el video, dibujado con centro en (0, 0) dentro de una caja de 1200 x 950 */
  cosa: React.ReactNode;
  /** color del fondo: el contrario al del objeto */
  fondo?: "azul" | "rojo" | "verde" | "morado" | "gris";
  flecha?: boolean;
};
const FONDOS = { azul: ["#3F7FB0", "#16395C", "#050C16"], rojo: ["#D32A2A", "#7D0F18", "#1C0408"], verde: ["#2F9A72", "#0F4A3A", "#04140F"], morado: ["#7A4FC0", "#35206A", "#0C0618"], gris: ["#7C8798", "#323A48", "#0B0E13"] };

export const LienzoPortada: React.FC<{ p: PortadaPOV }> = ({ p }) => {
  const [espera] = useState(() => delayRender("letra de la portada"));
  useEffect(() => { new FontFace("PortadaPOV", `url(${ANTON})`).load().then((l) => { (document.fonts as unknown as { add: (f: FontFace) => void }).add(l); }).catch(() => {}).finally(() => continueRender(espera)); }, [espera]);
  const c = FONDOS[p.fondo || "azul"], t = p.texto.toLocaleUpperCase("es").trim(), ancho = Math.min(1340, Math.max(620, t.length * 104)), tam = t.length > 13 ? 215 : 235;
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ background: c[2] }}>
      <defs>
        <radialGradient id="pf" cx="0.62" cy="0.42" r="0.85"><stop offset="0" stopColor={c[0]} /><stop offset="0.55" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></radialGradient>
        <filter id="ps" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="14" stdDeviation="22" floodColor="#000" floodOpacity="0.75" /></filter>
        <filter id="pl" x="-30%" y="-30%" width="160%" height="160%"><feMorphology in="SourceAlpha" operator="dilate" radius="9" result="g" /><feFlood floodColor="#FFF" /><feComposite in2="g" operator="in" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <rect width={1920} height={1080} fill="url(#pf)" />
      {Array.from({ length: 18 }, (_, i) => <path key={i} d="M 1230 470 L 3200 360 L 3200 580 Z" transform={`rotate(${i * 20} 1230 470)`} fill="#FFF" opacity={0.06} />)}
      <g filter="url(#ps)"><g transform="translate(1270 425)">{p.cosa}</g></g>
      <g filter="url(#pl)"><Cabezon x={395} y={1680} s={2.55} t={0.3} look={p.look} emo={p.emo || "sorpresa"} mira={[0.9, 0]} sombra={false} bI={{ h: 12, c: 10 }} bD={{ h: 20, c: 12 }} /></g>
      {p.flecha !== false && <g filter="url(#ps)"><path d="M 560 130 Q 690 20 820 96 L 846 44 L 930 196 L 762 226 L 788 170 Q 700 112 622 186 Z" fill="#FFD21F" stroke={TINTA} strokeWidth={14} strokeLinejoin="round" /></g>}
      <g transform={`translate(${1860 - ancho / 2 - 10} 1010) rotate(-3)`}>
        <path d={`M ${-ancho / 2} ${tam * 0.17} Q 0 ${tam * 0.06} ${ancho / 2 + 20} ${tam * 0.09} L ${ancho / 2 - 10} ${tam * 0.2} Q 0 ${tam * 0.19} ${-ancho / 2 + 40} ${tam * 0.27} Z`} fill="#E8202A" stroke={TINTA} strokeWidth={10} strokeLinejoin="round" />
        <text textAnchor="middle" fontFamily="PortadaPOV, Impact, 'Arial Black'" fontSize={tam} transform="skewX(-9)" fill="#FFF" stroke="#000" strokeWidth={tam * 0.17} strokeLinejoin="round" paintOrder="stroke" textLength={ancho} lengthAdjust="spacingAndGlyphs">{t}</text>
      </g>
    </svg>
  );
};
