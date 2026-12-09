// Capas de pantalla del estilo Toño (no se mueven con la cámara): HUD, tarjetas, bocadillos, sellos, confeti.
import React from "react";
import { C, FONT_BIG, k, pop, rnd } from "./util";

const O = C.ink;
const Calendar: React.FC = () => (
  <svg width={78} height={74} viewBox="0 0 78 74">
    <rect x={4} y={10} width={70} height={60} rx={8} fill="#FFFFFF" stroke={O} strokeWidth={4} />
    <rect x={4} y={10} width={70} height={18} rx={6} fill={C.red} />
    {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={r + "" + c} x={12 + c * 15} y={34 + r * 11} width={10} height={7} fill="#B9BCC8" />))}
    <rect x={18} y={2} width={8} height={16} rx={3} fill={O} /><rect x={52} y={2} width={8} height={16} rx={3} fill={O} />
  </svg>
);

export const HUD: React.FC<{ t: number; days: number; dayFlip: number; glow: number; glowFlash: number; glowDelta?: string; deltaT?: number; idioma?: string }> = ({ t, days, dayFlip, glow, glowFlash, glowDelta, deltaT = 0, idioma = "INGLÉS" }) => {
  const panel: React.CSSProperties = { position: "absolute", top: 90, height: 150, background: "#1C2030", border: "5px solid #FFFFFF", borderRadius: 22, boxShadow: `0 8px 0 ${O}` };
  const pct = Math.round(glow);
  const pctCol = glowFlash > 0 ? C.red : pct > 0 ? C.green : C.red;
  return (
    <>
      <div style={{ ...panel, left: 70, width: 420, display: "flex", alignItems: "center", gap: 18, paddingLeft: 26 }}>
        <Calendar />
        <div style={{ fontFamily: FONT_BIG, fontSize: 52, color: "#FFFFFF" }}>DÍAS</div>
        <div style={{ fontFamily: FONT_BIG, fontSize: 112, color: C.yellow, marginLeft: "auto", marginRight: 30, transform: `scale(${1 + 0.25 * Math.sin(Math.PI * dayFlip)}) rotateX(${(1 - dayFlip) * 0}deg)`, WebkitTextStroke: `8px ${O}`, paintOrder: "stroke fill" }}>{days}</div>
      </div>
      <div style={{ ...panel, left: 590, width: 420, padding: "18px 28px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: FONT_BIG, fontSize: 50, color: C.blue }}>{idioma}</div>
          <div style={{ fontFamily: FONT_BIG, fontSize: 70, color: pctCol, transform: `scale(${1 + 0.3 * glowFlash})`, WebkitTextStroke: `6px ${O}`, paintOrder: "stroke fill" }}>{pct}%</div>
        </div>
        <div style={{ marginTop: 8, height: 30, border: "4px solid #FFFFFF", borderRadius: 16, background: "#0E1018", overflow: "hidden" }}>
          <div style={{ width: `${glow}%`, height: "100%", background: glowFlash > 0 ? C.red : C.green, borderRadius: 12 }} />
        </div>
        {glowDelta && deltaT > 0 && deltaT < 1 && (
          <div style={{ position: "absolute", right: 24, top: 150 + deltaT * 40, fontFamily: FONT_BIG, fontSize: 64, color: glowDelta.startsWith("-") ? C.red : C.green,
            opacity: 1 - Math.max(0, deltaT - 0.6) / 0.4, WebkitTextStroke: `10px ${O}`, paintOrder: "stroke fill" }}>{glowDelta}</div>
        )}
      </div>
    </>
  );
};

// iconos de tarjeta
const IconFood: React.FC<{ t: number }> = ({ t }) => (
  <svg width={130} height={100} viewBox="0 0 130 100">
    <path d="M 30 40 L 92 40 L 84 92 L 38 92 Z" fill="#FFFFFF" stroke={O} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 34 58 L 88 58" stroke="#8B5A2B" strokeWidth={10} />
    <rect x={24} y={30} width={74} height={14} rx={5} fill="#3A2A22" stroke={O} strokeWidth={4} />
    {[0, 1].map((i) => { const o = (t * 0.8 + i * 0.5) % 1; return <path key={i} d={`M ${52 + i * 18} ${26 - o * 22} q 6 -6 0 -12 q -6 -6 0 -12`} stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={1 - o} />; })}
  </svg>
);
const IconHello: React.FC<{ t: number }> = ({ t }) => (
  <svg width={130} height={100} viewBox="0 0 130 100">
    <rect x={14} y={14} width={102} height={56} rx={18} fill="#FFFFFF" stroke={O} strokeWidth={5} />
    <path d="M 40 68 L 34 88 L 58 70" fill="#FFFFFF" stroke={O} strokeWidth={5} strokeLinejoin="round" />
    <text x={65} y={52} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={30} fill={O} transform={`rotate(${Math.sin(t * 5) * 4} 65 42)`}>HELLO!</text>
  </svg>
);
const IconPlane: React.FC<{ t: number }> = ({ t }) => (
  <svg width={130} height={100} viewBox="0 0 130 100">
    <g transform={`translate(0 ${Math.sin(t * 3) * 4}) rotate(-18 65 50)`}>
      <path d="M 14 52 L 112 46 Q 124 50 112 56 L 14 58 Z" fill="#FFFFFF" stroke={O} strokeWidth={5} strokeLinejoin="round" />
      <path d="M 62 50 L 40 16 L 54 16 L 86 50 Z M 62 56 L 44 86 L 58 86 L 86 56 Z M 18 52 L 10 34 L 22 34 L 32 52 Z" fill="#FFFFFF" stroke={O} strokeWidth={5} strokeLinejoin="round" />
    </g>
  </svg>
);
const IconTie: React.FC<{ t: number }> = ({ t }) => (
  <svg width={130} height={100} viewBox="0 0 130 100">
    <path d="M 44 10 L 86 10 L 74 26 L 56 26 Z" fill={C.red} stroke={O} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 56 26 L 74 26 L 84 76 L 65 96 L 46 76 Z" fill={C.red} stroke={O} strokeWidth={5} strokeLinejoin="round" transform={`rotate(${Math.sin(t * 4) * 5} 65 26)`} />
  </svg>
);

const IconTaxi: React.FC<{ t: number }> = ({ t }) => (
  <svg width={130} height={100} viewBox="0 0 130 100">
    <g transform={`translate(${Math.sin(t * 4) * 3} 0)`}>
      <path d="M 12 60 L 22 40 L 40 26 L 92 26 L 108 40 L 120 60 L 120 78 L 12 78 Z" fill="#FFE32E" stroke={O} strokeWidth={5} strokeLinejoin="round" />
      <path d="M 44 32 L 64 32 L 64 44 L 34 44 Z M 70 32 L 88 32 L 100 44 L 70 44 Z" fill="#BFE6FF" stroke={O} strokeWidth={4} />
      <rect x={50} y={12} width={32} height={14} rx={4} fill="#FFFFFF" stroke={O} strokeWidth={4} />
      <circle cx={36} cy={80} r={12} fill="#26262C" stroke={O} strokeWidth={4} /><circle cx={96} cy={80} r={12} fill="#26262C" stroke={O} strokeWidth={4} />
    </g>
  </svg>
);

const box = (children: React.ReactNode) => <svg width={130} height={100} viewBox="0 0 130 100">{children}</svg>;
const IconHotel: React.FC<{ t: number }> = () => box(<g stroke={O} strokeWidth={5} strokeLinejoin="round">
  <rect x={14} y={52} width={102} height={26} rx={6} fill="#FFFFFF" /><rect x={14} y={30} width={14} height={60} rx={4} fill={C.wood} /><rect x={102} y={44} width={14} height={46} rx={4} fill={C.wood} />
  <rect x={32} y={38} width={30} height={18} rx={8} fill="#FFFFFF" /><text x={86} y={34} fontFamily="TnAnton, Impact" fontSize={22} fill={O} strokeWidth={0}>Zzz</text></g>);
const IconBag: React.FC<{ t: number }> = ({ t }) => box(<g stroke={O} strokeWidth={5} strokeLinejoin="round" transform={`rotate(${Math.sin(t * 4) * 4} 65 60)`}>
  <path d="M 44 34 Q 44 12 65 12 Q 86 12 86 34" fill="none" /><path d="M 28 34 L 102 34 L 110 92 L 20 92 Z" fill="#FFFFFF" /><text x={65} y={76} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={28} fill={C.pink} strokeWidth={0}>SALE</text></g>);
const IconDoctor: React.FC<{ t: number }> = ({ t }) => box(<g stroke={O} strokeWidth={5} strokeLinejoin="round" transform={`translate(65 55) scale(${1 + 0.06 * Math.abs(Math.sin(t * 6))}) translate(-65 -55)`}>
  <path d="M 50 14 L 80 14 L 80 40 L 106 40 L 106 70 L 80 70 L 80 96 L 50 96 L 50 70 L 24 70 L 24 40 L 50 40 Z" fill={C.red} /></g>);
const IconPhone: React.FC<{ t: number }> = ({ t }) => box(<g stroke={O} strokeWidth={5} strokeLinejoin="round" transform={`rotate(${Math.sin(t * 20) * 6} 65 50)`}>
  <rect x={44} y={8} width={42} height={84} rx={10} fill="#2B2B33" /><rect x={50} y={18} width={30} height={56} rx={4} fill="#BFE6FF" /><circle cx={65} cy={82} r={4} fill="#FFFFFF" strokeWidth={0} /></g>);
const IconHeart: React.FC<{ t: number }> = ({ t }) => box(<g stroke={O} strokeWidth={5} strokeLinejoin="round" transform={`translate(65 52) scale(${1 + 0.08 * Math.abs(Math.sin(t * 5))}) translate(-65 -52)`}>
  <path d="M 65 90 Q 18 60 18 36 Q 18 14 40 14 Q 56 14 65 30 Q 74 14 90 14 Q 112 14 112 36 Q 112 60 65 90 Z" fill={C.pink} /></g>);
const IconMoney: React.FC<{ t: number }> = ({ t }) => box(<g stroke={O} strokeWidth={5} strokeLinejoin="round">
  <rect x={14} y={24} width={102} height={56} rx={8} fill={C.green} transform={`rotate(${Math.sin(t * 3) * 4} 65 52)`} /><circle cx={65} cy={52} r={18} fill="#FFFFFF" /><text x={65} y={62} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={30} fill={C.green} strokeWidth={0}>$</text></g>);
const IconParty: React.FC<{ t: number }> = ({ t }) => box(<g stroke={O} strokeWidth={5} strokeLinejoin="round">
  <path d="M 30 92 L 56 20 L 96 70 Z" fill={C.yellow} />{[0, 1, 2, 3].map((i) => <rect key={i} x={70 + i * 12} y={14 + ((t * 40 + i * 17) % 40)} width={8} height={12} fill={[C.red, C.blue, C.green, C.pink][i]} strokeWidth={2} />)}</g>);
const IconBurger: React.FC<{ t: number }> = () => box(<g stroke={O} strokeWidth={5} strokeLinejoin="round">
  <path d="M 18 54 Q 18 20 65 20 Q 112 20 112 54 Z" fill="#E8A54B" /><rect x={14} y={54} width={102} height={12} rx={5} fill={C.green} /><rect x={16} y={64} width={98} height={12} rx={5} fill="#7A3B1E" /><path d="M 18 76 L 112 76 Q 112 92 65 92 Q 18 92 18 76 Z" fill="#E8A54B" /></g>);
const IconTrain: React.FC<{ t: number }> = ({ t }) => box(<g stroke={O} strokeWidth={5} strokeLinejoin="round" transform={`translate(${Math.sin(t * 4) * 3} 0)`}>
  <rect x={26} y={10} width={78} height={72} rx={16} fill={C.blue} /><rect x={36} y={22} width={58} height={26} rx={6} fill="#BFE6FF" /><circle cx={44} cy={64} r={6} fill={C.yellow} /><circle cx={86} cy={64} r={6} fill={C.yellow} /><path d="M 36 82 L 26 96 M 94 82 L 104 96" /></g>);
const IconPolice: React.FC<{ t: number }> = ({ t }) => box(<g stroke={O} strokeWidth={5} strokeLinejoin="round">
  <path d="M 65 8 L 104 22 Q 104 70 65 94 Q 26 70 26 22 Z" fill={C.blue} /><path d="M 65 30 L 71 46 L 88 46 L 74 56 L 79 72 L 65 62 L 51 72 L 56 56 L 42 46 L 59 46 Z" fill={Math.sin(t * 8) > 0 ? C.yellow : "#FFFFFF"} strokeWidth={3} /></g>);
const IconQuestion: React.FC<{ t: number }> = ({ t }) => box(<text x={65} y={86} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={88} fill="#FFFFFF" stroke={O} strokeWidth={6} style={{ paintOrder: "stroke" }} transform={`rotate(${Math.sin(t * 4) * 6} 65 55)`}>?</text>);

/** iconos disponibles para las tarjetas de votación (si el que pidas no existe sale un «?») */
export const ICONOS: Record<string, React.FC<{ t: number }>> = {
  comida: IconFood, cafe: IconFood, saludar: IconHello, aeropuerto: IconPlane, avion: IconPlane, entrevista: IconTie, trabajo: IconTie,
  taxi: IconTaxi, hotel: IconHotel, compras: IconBag, tienda: IconBag, medico: IconDoctor, hospital: IconDoctor, telefono: IconPhone, llamada: IconPhone,
  cita: IconHeart, amor: IconHeart, banco: IconMoney, dinero: IconMoney, fiesta: IconParty, restaurante: IconBurger, hamburguesa: IconBurger,
  metro: IconTrain, tren: IconTrain, policia: IconPolice, otro: IconQuestion,
};
/** colores con nombre para tarjetas y rótulos */
export const COLORES: Record<string, string> = { amarillo: C.yellow, azul: C.blue, verde: C.green, rojo: C.red, morado: C.purple, rosa: C.pink, naranja: C.shirt };
export const colorDe = (c?: string) => (c && (COLORES[c] ?? (c.startsWith("#") ? c : undefined))) || C.yellow;

export type Opcion = { label: string; icono?: string; color?: string };

/** tarjeta de votación (como «AEROPUERTO / ¿MAÑANA?») */
export const ChoiceCard: React.FC<{ op: Opcion; x: number; y: number; rot: number; s: number; t: number; sub?: string; dim?: number }> = ({ op, x, y, rot, s, t, sub = "¿MAÑANA?", dim = 0 }) => {
  const col = colorDe(op.color), Icon = ICONOS[op.icono ?? ""] ?? IconQuestion, label = op.label.toUpperCase();
  return (
    <div style={{ position: "absolute", left: x - 170, top: y - 135, width: 340, height: 270, transform: `rotate(${rot}deg) scale(${s})`, filter: dim ? `grayscale(${dim}) brightness(${1 - dim * 0.3})` : undefined }}>
      <div style={{ width: "100%", height: "100%", background: "#FFFFFF", borderRadius: 28, border: `5px solid ${O}`, boxShadow: `0 10px 0 ${O}`, overflow: "hidden", boxSizing: "border-box" }}>
        <div style={{ margin: 14, height: 120, background: col, borderRadius: 18, border: `4px solid ${O}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon t={t} />
        </div>
        <div style={{ textAlign: "center", fontFamily: FONT_BIG, fontSize: label.length > 13 ? 38 : label.length > 10 ? 46 : 58, color: O, lineHeight: 1 }}>{label}</div>
        <div style={{ textAlign: "center", fontFamily: FONT_BIG, fontSize: 32, color: col === C.yellow ? "#C9A400" : col, marginTop: 4 }}>{sub}</div>
      </div>
    </div>
  );
};

/** bocadillo de diálogo en pantalla (coordenadas de PANTALLA 1080×1920; la punta de la cola queda cerca de x,y). cola: hacia dónde apunta */
export const Bubble: React.FC<{ t: number; at: number; until?: number; x: number; y: number; text: string; bg?: string; ink?: string; cola?: "izq" | "der"; mark?: "x" | "ok"; markAt?: number; size?: number }> = ({
  t, at, until = 1e9, x, y, text, bg = "#FFFFFF", ink = O, cola = "izq", mark, markAt = 0, size = 64,
}) => {
  if (t < at || t >= until) return null;
  const p = pop(t, at, 0.25) * Math.min(1, (until - t) / 0.12);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) scale(${p})`, transformOrigin: cola === "izq" ? "20% 100%" : "80% 100%" }}>
      <div style={{ position: "relative", background: bg, border: `7px solid ${O}`, borderRadius: 40, padding: "18px 36px", boxShadow: `0 9px 0 ${O}`, fontFamily: FONT_BIG, fontSize: size, color: ink, whiteSpace: "nowrap", lineHeight: 1.05 }}>
        {text}
        <svg width={70} height={60} style={{ position: "absolute", bottom: -52, left: cola === "izq" ? 50 : undefined, right: cola === "der" ? 50 : undefined }} viewBox="0 0 70 60">
          <path d={cola === "izq" ? "M 6 0 L 10 54 L 52 0 Z" : "M 64 0 L 60 54 L 18 0 Z"} fill={bg} stroke={O} strokeWidth={7} strokeLinejoin="round" />
          <rect x={4} y={-6} width={62} height={10} fill={bg} />
        </svg>
        {mark && t >= markAt && (
          <div style={{ position: "absolute", right: -46, top: -46, width: 96, height: 96, borderRadius: 48, background: mark === "x" ? C.red : C.green, border: `7px solid ${O}`,
            display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(t, markAt, 0.25)})`, fontFamily: FONT_BIG, fontSize: 64, color: "#FFFFFF" }}>{mark === "x" ? "✕" : "✓"}</div>
        )}
      </div>
    </div>
  );
};

/** sello que cae de golpe (¡GANÓ!, APPROVED, HIRED…) */
export const Stamp: React.FC<{ t: number; at: number; until?: number; x: number; y: number; text?: string; col?: string; rot?: number }> = ({ t, at, until = 1e9, x, y, text = "¡GANÓ!", col = C.red, rot = -12 }) => {
  if (t < at || t >= until) return null;
  const p = k(t, at, at + 0.16);
  const sc = 2.4 - 1.4 * p;
  const fs = text.length > 8 ? 84 : 110;
  return (
    <div style={{ position: "absolute", left: x - 230, top: y - 75, width: 460, height: 150, transform: `rotate(${rot}deg) scale(${sc})`, opacity: Math.min(1, p * 2) * Math.min(1, (until - t) / 0.15),
      border: `12px solid ${col}`, borderRadius: 24, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,253,247,0.92)", boxShadow: `0 8px 0 ${O}` }}>
      <div style={{ fontFamily: FONT_BIG, fontSize: fs, color: col, letterSpacing: 5, lineHeight: 1 }}>{text}</div>
    </div>
  );
};

export const Confetti: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const d = t - at;
  if (d < 0 || d > 1.8) return null;
  const R = rnd(99);
  const cols = [C.yellow, C.pink, C.blue, C.green, C.red];
  return (
    <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
      {Array.from({ length: 34 }, (_, i) => {
        const a = R() * Math.PI * 2, v = 500 + R() * 700;
        const px = x + Math.cos(a) * v * d, py = y + Math.sin(a) * v * d * 0.8 + 900 * d * d;
        return <rect key={i} x={px} y={py} width={18} height={28} fill={cols[i % 5]} stroke={O} strokeWidth={3} transform={`rotate(${d * 600 * (R() - 0.5)} ${px} ${py})`} opacity={1 - Math.max(0, d - 1.2) / 0.6} />;
      })}
    </svg>
  );
};

export const VS: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const p = pop(t, at, 0.3);
  if (p <= 0) return null;
  return <div style={{ position: "absolute", left: x - 80, top: y - 70, width: 160, textAlign: "center", fontFamily: FONT_BIG, fontSize: 120, color: C.yellow, transform: `scale(${p})`, WebkitTextStroke: `16px ${O}`, paintOrder: "stroke fill", textShadow: `0 8px 0 ${O}` }}>VS</div>;
};

/** cartel inclinado centrado en la pantalla */
export const Banner: React.FC<{ t: number; at: number; until?: number; text: string; y: number; col?: string; ink?: string; size?: number }> = ({ t, at, until = 1e9, text, y, col = C.yellow, ink = O, size = 58 }) => {
  if (t >= until) return null;
  const p = pop(t, at, 0.3) * Math.min(1, (until - t) / 0.15);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `scale(${p}) rotate(-2deg)`, background: col, border: `6px solid ${O}`, borderRadius: 20, boxShadow: `0 8px 0 ${O}`, padding: "6px 30px",
        fontFamily: FONT_BIG, fontSize: size, color: ink, letterSpacing: 1 }}>{text}</div>
    </div>
  );
};

/** tarjeta de pantalla: palabra en el idioma grande + traducción; icono opcional (SVG de 170×130) */
export const Traduce: React.FC<{ t: number; at: number; until: number; x: number; y?: number; en: string; es: string; col?: string; rot?: number; icono?: React.ReactNode }> = ({ t, at, until, x, y = 560, en, es, col = C.yellow, rot = -3, icono }) => {
  if (t < at || t >= until) return null;
  const p = pop(t, at, 0.28) * Math.min(1, (until - t) / 0.15);
  return (
    <div style={{ position: "absolute", left: x - 200, top: y, width: 400, transform: `scale(${p}) rotate(${rot}deg)`, background: "#FFFFFF", border: `6px solid ${O}`, borderRadius: 28, boxShadow: `0 10px 0 ${O}`, overflow: "hidden" }}>
      <div style={{ background: col, margin: 14, height: icono ? 150 : 24, borderRadius: 18, border: `5px solid ${O}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {icono ? <svg width={170} height={130} viewBox="0 0 170 130">{icono}</svg> : null}
      </div>
      <div style={{ textAlign: "center", fontFamily: FONT_BIG, fontSize: en.length > 12 ? 50 : 64, color: O, lineHeight: 1, padding: "0 12px" }}>{en}</div>
      <div style={{ textAlign: "center", fontFamily: FONT_BIG, fontSize: 40, color: "#6A6A6A", margin: "6px 0 16px" }}>{es}</div>
    </div>
  );
};

/** palabra gigante para explicar la pronunciación; tacha = índices de letras que no suenan (raya roja): AI[S]LE */
export const Pronuncia: React.FC<{ t: number; at: number; until: number; palabra: string; tacha?: number[]; tachaAt?: number; dice: string; y?: number }> = ({ t, at, until, palabra, tacha = [], tachaAt = 0, dice, y = 560 }) => {
  if (t < at || t >= until) return null;
  const p = pop(t, at, 0.28) * Math.min(1, (until - t) / 0.15);
  const u = k(t, tachaAt, tachaAt + 0.3);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `scale(${p}) rotate(-2deg)`, background: "#FFFFFF", border: `7px solid ${O}`, borderRadius: 30, boxShadow: `0 12px 0 ${O}`, padding: "10px 50px", textAlign: "center" }}>
        <div style={{ fontFamily: FONT_BIG, fontSize: palabra.length > 8 ? 110 : 150, color: O, letterSpacing: 8, lineHeight: 1.05 }}>
          {palabra.split("").map((ch, i) => tacha.includes(i)
            ? <span key={i} style={{ position: "relative", color: C.red }}>{ch}<span style={{ position: "absolute", left: -12, right: -12, top: "52%", height: 16, background: C.red, transform: `scaleX(${u}) rotate(-12deg)`, borderRadius: 8 }} /></span>
            : <span key={i}>{ch}</span>)}
        </div>
        <div style={{ fontFamily: FONT_BIG, fontSize: 60, color: C.blue }}>{dice}</div>
      </div>
    </div>
  );
};

/** destellos alrededor de un punto (va DENTRO del <svg> del mundo) */
export const Brillos: React.FC<{ t: number; cx: number; cy: number; a?: number; r?: number }> = ({ t, cx, cy, a = 1, r = 330 }) => {
  if (a <= 0) return null;
  const R = rnd(5);
  return (
    <g opacity={a}>
      {Array.from({ length: 9 }, (_, i) => {
        const ang = R() * Math.PI * 2, rr = r * (0.7 + R() * 0.5), ph = R() * 6;
        const s = 0.4 + 0.6 * Math.abs(Math.sin(t * 4 + ph));
        return <path key={i} transform={`translate(${cx + Math.cos(ang) * rr} ${cy + Math.sin(ang) * rr * 1.2}) scale(${s * 1.6})`} d="M 0 -22 L 6 -6 L 22 0 L 6 6 L 0 22 L -6 6 L -22 0 L -6 -6 Z" fill={i % 3 ? "#FFFFFF" : C.yellow} stroke={O} strokeWidth={3} />;
      })}
    </g>
  );
};

/** estrellitas girando sobre la cabeza tras un golpe (va DENTRO del <svg> del mundo) */
export const Estrellitas: React.FC<{ t: number; at: number; x: number; y: number; dur?: number }> = ({ t, at, x, y, dur = 1.2 }) => {
  if (t < at || t >= at + dur) return null;
  return <g>{[0, 1, 2].map((i) => {
    const a = (t - at) * 5 + (i * Math.PI * 2) / 3;
    return <path key={i} transform={`translate(${x + Math.cos(a) * 160} ${y + Math.sin(a) * 40})`} d="M 0 -26 L 7 -7 L 26 0 L 7 7 L 0 26 L -7 7 L -26 0 L -7 -7 Z" fill={C.yellow} stroke={O} strokeWidth={4} />;
  })}</g>;
};

const outCurve = (t: number) => 1 - Math.pow(1 - t, 3);
/** nube blanca que tapa un cambio de lugar (va DENTRO del <svg> del mundo, centrada en x,y) */
export const Nube: React.FC<{ t: number; at: number; x?: number; y?: number }> = ({ t, at, x = 540, y = 1100 }) => {
  const d = (t - at) / 0.55;
  if (d < 0 || d > 1) return null;
  const R = rnd(21);
  return (
    <g opacity={1 - Math.max(0, d - 0.55) / 0.45}>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + R(), rr = 120 + 260 * outCurve(d);
        return <circle key={i} cx={x + Math.cos(a) * rr} cy={y + Math.sin(a) * rr * 1.3} r={120 * (1 - d * 0.5)} fill="#FFFFFF" stroke={O} strokeWidth={10} />;
      })}
      <circle cx={x} cy={y} r={260 * (1 - d * 0.6)} fill="#FFFFFF" />
    </g>
  );
};
