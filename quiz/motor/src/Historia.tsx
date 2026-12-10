// Video «Historia» (Quiz Historias): el personaje recorre SU mundo real y su enemigo lo persigue.
// Cada peligro se pasa contestando una pregunta (del tema que escogió Oscar o, sin tema, del personaje):
// cuenta de 5 s, el enemigo se acerca, sale la respuesta y el personaje se salva (salta, se esconde, trepa o se hunde).
// Todo sale de los datos: la historia la escribe Gemini y los tiempos salen de lo que dura cada voz.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Tono, TonoProps } from "./kit/tono";
import { Criatura, Bicho } from "./kit/criatura";
import { Aspecto, aspectoPara } from "./kit/aspecto";
import { Tiburon, Orca, Cocodrilo, Serpiente } from "./Escape";
import { Piranha } from "./Muestra";
import { C, FONT_BIG, FONT_TEXT, k, io, outC, lerp, pop, rnd } from "./kit/util";

const INK = C.ink;
export const FPS_HISTORIA = 30;
export const PORTADA_H = 0.7;
const SUELO = 1330;          // dónde pisan
const HX = 340;              // dónde queda el personaje en la pantalla
const SH = 0.36, SE = 0.42;  // tamaño del personaje y del enemigo

export type Mundo = {
  nombre?: string; lugarReal?: string;
  acuatico?: boolean;                  // bajo el agua (nada en vez de caminar)
  cielo: [string, string, string];     // arriba → abajo (o el agua)
  suelo: [string, string];
  lejos?: string;                      // cerros del fondo
  adornos?: string[];                  // arbol, pino, palmera, cactus, roca, casa, alga, coral, flor, hongo, edificio, carrizo
  colorAdorno?: string;
};
// forma: animales con su cuerpo de verdad (un pez nada, un ave vuela). Si no hay forma, se dibuja con patas (Criatura) o como persona (Tono).
export type Forma = "tiburon" | "orca" | "cocodrilo" | "serpiente" | "piranha" | "pez" | "ave";
export type Quien = { nombre: string; look?: Partial<Aspecto>; bicho?: Bicho; forma?: Forma; color?: string };
export type Peligro = {
  pregunta: string; opciones: string[]; correcta: number;
  piensa: string; accion: "saltar" | "esconderse" | "trepar" | "bucear";
  datoCorto: string; casi?: boolean;
  escena?: Parada;                 // cada peligro pasa en otro rincón del lugar
};
// un rincón del camino: cambia lo de alrededor, la hora y el clima
export type Parada = { lugar?: string; adornos?: string[]; colorAdorno?: string; hora?: "dia" | "tarde" | "noche"; clima?: "nada" | "lluvia" | "niebla" | "viento" | "hojas" | "luciernagas" };
export type HistoriaProps = {
  _comp?: string;
  carpeta: string;
  heroe: Quien; enemigo: Quien;
  mundo: Mundo;
  capitulo: number; total: number; ultimo: boolean;
  tituloCap: string;               // «La carpa gigante»
  quiz?: string;                   // «DE MATEMÁTICAS»
  portada: string[];               // 2 renglones
  gancho: string[];                // 2 renglones grandes al empezar
  grito: string;
  peligros: Peligro[];
  finalTexto: string[];
  textos: Record<string, [string, string]>; // id de voz → [quién, lo que dice] (subtítulos)
  durs: Record<string, number>;
};

// ---------------- tiempos ----------------
type Tramo = { t0: number; llega: number; entra: number; cuenta: number; elige: number; revela: number; accion: number; listo: number; fin: number; x0: number; x1: number; xf: number };
export const tiemposH = (p: HistoriaProps) => {
  const V: Record<string, { s: number; e: number }> = {};
  const d = (id: string) => p.durs[id] ?? 0;
  const pon = (id: string, s: number) => { V[id] = { s, e: s + d(id) }; return V[id].e; };
  let c = pon("G2", PORTADA_H + 0.05);
  c = pon("G1", c + 0.05);
  const abre = c + 0.1;
  c = pon("I0", abre + 0.4) + 0.3;
  const T: Tramo[] = [];
  let x = 0;
  p.peligros.forEach((pe, j) => {
    const t0 = c;
    let y = pon(`N${j}`, t0 + 0.1);
    const llega = Math.max(t0 + 2.2, y);
    const entra = t0 + Math.max(0.6, (y - t0) * 0.45);
    if (d(`E${j}`) > 0) y = pon(`E${j}`, y + 0.15);
    y = pon(`P${j}`, Math.max(y, llega) + 0.2);
    y = pon(`O${j}`, y + 0.1);
    const cuenta = y + 0.3;
    pon(`K${j}`, cuenta + 0.9);
    const elige = cuenta + 5;
    y = pon(`R${j}`, elige);
    const revela = elige + 0.35;
    const accion = y + 0.1;
    y = pon(`S${j}`, accion + 0.5);
    const listo = Math.max(accion + 3.2, y);
    y = pon(`D${j}`, y + 0.2);
    if (d(`X${j}`) > 0) y = pon(`X${j}`, Math.max(listo, y) + 0.3); // giro de la historia
    const fin = Math.max(listo, y) + 0.5;
    const x0 = x, x1 = x + 460, xf = pe.accion === "saltar" ? x1 + 620 : x1 + 80;
    T.push({ t0, llega, entra, cuenta, elige, revela, accion, listo, fin, x0, x1, xf });
    x = xf;
    c = fin;
  });
  const final = c;
  const fin = pon("F1", final + 0.1) + 2.2;
  return { V, T, abre, final, fin };
};
export const duracionHistoria = (p: HistoriaProps) => Math.ceil(tiemposH(p).fin * FPS_HISTORIA);

// ---------------- utilidades ----------------
const txt = (size: number, color = "#FFFFFF", trazo = 8): React.CSSProperties => ({
  fontFamily: FONT_BIG, fontSize: size, color, WebkitTextStroke: `${trazo}px ${INK}`, paintOrder: "stroke fill", lineHeight: 1.04, textAlign: "center",
});
const oscuro = (h: string, f = 0.85) => "#" + [1, 3, 5].map((i) => Math.round(parseInt((h || "#888888").slice(i, i + 2), 16) * f).toString(16).padStart(2, "0")).join("");
const useFuentes = () => {
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    const fs = [new FontFace("TnAnton", `url(${staticFile("fuentes/Anton-Regular.ttf")})`), new FontFace("TnInter", `url(${staticFile("fuentes/Inter.ttf")})`, { weight: "100 900" })];
    Promise.all(fs.map((x) => x.load())).then((l) => { l.forEach((x) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

type Sil = React.FC<{ x: number; y: number; s?: number; rot?: number; color?: string; t?: number }>;
const Pez: Sil = ({ x, y, s = 1, rot = 0, color = "#E0A030", t = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d={`M 70 0 L 150 ${-50 + Math.sin(t * 8) * 10} L 130 0 L 150 ${50 + Math.sin(t * 8) * 10} Z`} fill={oscuro(color, 0.85)} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <ellipse cx={0} cy={0} rx={110} ry={62} fill={color} stroke={INK} strokeWidth={8} />
    <path d="M -100 14 Q -20 60 80 22 Q 0 70 -90 30 Z" fill="#FFFFFF" opacity={0.45} />
    <path d="M -10 -58 Q 30 -110 60 -50 Z" fill={oscuro(color, 0.85)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {[-20, 20, 55].map((q) => <path key={q} d={`M ${q} -30 q 16 30 0 60`} stroke={oscuro(color, 0.7)} strokeWidth={6} fill="none" />)}
    <path d="M -110 4 Q -96 22 -80 10" stroke={INK} strokeWidth={7} fill="#5A1E22" />
    <circle cx={-62} cy={-18} r={16} fill="#FFFFFF" stroke={INK} strokeWidth={5} /><circle cx={-66} cy={-18} r={8} fill={INK} />
    <path d="M -84 -40 L -44 -30" stroke={INK} strokeWidth={7} strokeLinecap="round" />
  </g>
);
const Ave: Sil = ({ x, y, s = 1, rot = 0, color = "#E8EEF4", t = 0 }) => {
  const ala = Math.sin(t * 9) * 40;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d={`M 10 -10 Q 80 ${-90 - ala} 170 ${-60 - ala * 1.4} Q 110 -10 30 10 Z`} fill={oscuro(color, 0.9)} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M 40 10 L 140 -10 L 120 30 Z" fill={oscuro(color, 0.8)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <ellipse cx={0} cy={0} rx={90} ry={46} fill={color} stroke={INK} strokeWidth={8} />
      <path d="M -60 -20 Q -90 -60 -110 -90" stroke={INK} strokeWidth={46} fill="none" strokeLinecap="round" />
      <path d="M -60 -20 Q -90 -60 -110 -90" stroke={color} strokeWidth={32} fill="none" strokeLinecap="round" />
      <circle cx={-118} cy={-100} r={34} fill={color} stroke={INK} strokeWidth={7} />
      <path d="M -146 -106 L -230 -92 L -146 -88 Z" fill="#F2B21B" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={-124} cy={-108} r={10} fill="#FFFFFF" stroke={INK} strokeWidth={4} /><circle cx={-127} cy={-108} r={5} fill={INK} />
      <path d="M -140 -124 L -108 -116" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <path d={`M -20 40 L -30 ${110} M 20 40 L 26 110`} stroke="#F2B21B" strokeWidth={9} strokeLinecap="round" />
    </g>
  );
};
const SILUETAS: Record<string, Sil> = { tiburon: Tiburon, orca: Orca, cocodrilo: Cocodrilo, serpiente: Serpiente, piranha: Piranha, pez: Pez, ave: Ave };
const VUELA: Record<string, number> = { tiburon: 230, orca: 240, piranha: 220, pez: 220, ave: 420, cocodrilo: 40, serpiente: 30 };

/** dibuja a cualquiera: animal con su forma real, persona (Tono) o animal con patas (Criatura) */
const Personaje: React.FC<{ q: Quien; t: number; x: number; y: number; s: number; pose: Partial<TonoProps>; walk?: number; rot?: number; sx?: number; sy?: number }> = ({ q, t, x, y, s, pose, walk = 0, rot = 0, sx = 1, sy = 1 }) => {
  const A = { ...aspectoPara(q.nombre, "historia"), ...(q.look ?? {}) } as Aspecto;
  const Sl = q.forma ? SILUETAS[q.forma] : undefined;
  if (Sl) {
    const tam = s / 0.42 * 2.1, alto = (VUELA[q.forma!] ?? 100) * s / 0.42;
    return <g transform={`translate(${x} ${y - alto}) scale(${sx} 1) translate(${-x} ${-(y - alto)})`}><Sl x={x} y={y - alto + Math.sin(t * 2) * 10} s={tam} rot={rot} color={q.color} t={t} /></g>;
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sx} ${sy}) translate(${-x} ${-y})`}>
      {q.bicho ? <Criatura t={t} x={x} y={y} s={s} bicho={q.bicho} walk={walk} {...pose} /> : <Tono t={t} x={x} y={y} s={s} aspecto={A} walk={walk} {...pose} />}
    </g>
  );
};

// ---------------- adornos del mundo ----------------
const Adorno: React.FC<{ tipo: string; x: number; y: number; s: number; c: string; t: number; i: number }> = ({ tipo, x, y, s, c, t, i }) => {
  const g = (el: React.ReactNode) => <g transform={`translate(${x} ${y}) scale(${s})`}>{el}</g>;
  const sw = Math.sin(t * 1.2 + i) * 4;
  switch (tipo) {
    case "pino": return g(<><rect x={-16} y={-90} width={32} height={90} fill="#6E4422" stroke={INK} strokeWidth={7} />{[0, 1, 2].map((q) => <path key={q} d={`M ${-110 + q * 20} ${-80 - q * 90} L 0 ${-230 - q * 90} L ${110 - q * 20} ${-80 - q * 90} Z`} fill={oscuro(c || "#2E7D4A", 1 - q * 0.06)} stroke={INK} strokeWidth={8} strokeLinejoin="round" />)}</>);
    case "palmera": return g(<><path d={`M 0 0 Q 20 -150 ${10 + sw} -300`} stroke="#9A6234" strokeWidth={30} fill="none" strokeLinecap="round" /><path d={`M 0 0 Q 20 -150 ${10 + sw} -300`} stroke={INK} strokeWidth={6} fill="none" strokeDasharray="4 26" />{[-150, -100, -40, 20, 80, 140].map((a) => <path key={a} d={`M ${10 + sw} -300 q ${Math.cos((a * Math.PI) / 180) * 90} ${Math.sin((a * Math.PI) / 180) * 60 - 40} ${Math.cos((a * Math.PI) / 180) * 170} ${Math.sin((a * Math.PI) / 180) * 120 + 20}`} stroke={c || "#3FAF4A"} strokeWidth={30} fill="none" strokeLinecap="round" />)}</>);
    case "cactus": return g(<><path d="M -30 0 L -30 -240 Q 0 -280 30 -240 L 30 0 Z" fill={c || "#4E9A3A"} stroke={INK} strokeWidth={8} /><path d="M -30 -120 L -80 -120 L -80 -180" stroke={INK} strokeWidth={40} fill="none" strokeLinecap="round" /><path d="M -30 -120 L -80 -120 L -80 -180" stroke={c || "#4E9A3A"} strokeWidth={26} fill="none" strokeLinecap="round" /><path d="M 30 -90 L 80 -90 L 80 -160" stroke={INK} strokeWidth={40} fill="none" strokeLinecap="round" /><path d="M 30 -90 L 80 -90 L 80 -160" stroke={c || "#4E9A3A"} strokeWidth={26} fill="none" strokeLinecap="round" /><circle cx={0} cy={-268} r={14} fill="#FF6FA8" stroke={INK} strokeWidth={5} /></>);
    case "roca": return g(<path d="M -120 0 Q -130 -80 -60 -110 Q 0 -150 70 -100 Q 130 -60 110 0 Z" fill={c || "#8A8A96"} stroke={INK} strokeWidth={8} />);
    case "casa": return g(<><rect x={-110} y={-170} width={220} height={170} fill={c || "#F2B266"} stroke={INK} strokeWidth={8} /><path d="M -140 -160 L 0 -270 L 140 -160 Z" fill="#C0512E" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><rect x={-30} y={-90} width={60} height={90} fill={C.woodDark} stroke={INK} strokeWidth={6} /><rect x={50} y={-130} width={44} height={40} fill="#9ED8FF" stroke={INK} strokeWidth={5} /></>);
    case "edificio": return g(<><rect x={-90} y={-420} width={180} height={420} fill={c || "#8AA0B8"} stroke={INK} strokeWidth={8} />{Array.from({ length: 10 }, (_, q) => <rect key={q} x={-60 + (q % 2) * 70} y={-390 + Math.floor(q / 2) * 76} width={50} height={46} fill={(q + i) % 3 ? "#FFE9A0" : "#3A4A5A"} stroke={INK} strokeWidth={4} />)}</>);
    case "alga": return g(<>{[-30, 0, 30].map((dx, q) => <path key={q} d={`M ${dx} 0 q ${20 + sw * 3} -80 ${-10 + dx * 0.2} -160 q ${-20 - sw * 3} -70 ${10} -150`} stroke={oscuro(c || "#3FAF6A", 1 - q * 0.1)} strokeWidth={22} fill="none" strokeLinecap="round" />)}</>);
    case "coral": return g(<>{[[-40, -120], [0, -170], [40, -110]].map(([dx, h], q) => <path key={q} d={`M ${dx} 0 L ${dx} ${h} M ${dx} ${h * 0.6} l ${q % 2 ? 30 : -30} -40`} stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" />)}{[[-40, -120], [0, -170], [40, -110]].map(([dx, h], q) => <path key={`c${q}`} d={`M ${dx} 0 L ${dx} ${h} M ${dx} ${h * 0.6} l ${q % 2 ? 30 : -30} -40`} stroke={c || "#FF7A8A"} strokeWidth={18} fill="none" strokeLinecap="round" />)}</>);
    case "flor": return g(<><path d={`M 0 0 Q ${sw} -60 0 -130`} stroke="#3E8A3A" strokeWidth={12} fill="none" />{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 30} cy={-130 + Math.sin((a * Math.PI) / 180) * 30} r={24} fill={c || "#FF6FA8"} stroke={INK} strokeWidth={5} />)}<circle cx={0} cy={-130} r={18} fill={C.yellow} stroke={INK} strokeWidth={5} /></>);
    case "hongo": return g(<><rect x={-22} y={-90} width={44} height={90} fill="#F5E6C8" stroke={INK} strokeWidth={7} /><path d="M -90 -80 Q 0 -200 90 -80 Z" fill={c || "#E0405A"} stroke={INK} strokeWidth={8} />{[-40, 10, 45].map((dx, q) => <circle key={q} cx={dx} cy={-115 + (q % 2) * 15} r={12} fill="#FFFFFF" />)}</>);
    case "carrizo": return g(<>{[-24, 0, 24].map((dx, q) => <g key={q}><path d={`M ${dx} 0 L ${dx + sw} -${200 + q * 30}`} stroke="#6E8A3A" strokeWidth={10} /><ellipse cx={dx + sw} cy={-(220 + q * 30)} rx={12} ry={34} fill="#8A5A32" stroke={INK} strokeWidth={5} /></g>)}</>);
    case "tronco": return g(<><rect x={-170} y={-70} width={340} height={70} rx={34} fill="#8A5A32" stroke={INK} strokeWidth={8} /><ellipse cx={170} cy={-35} rx={22} ry={35} fill="#C89A62" stroke={INK} strokeWidth={6} /><path d="M -120 -70 q 10 -40 40 -50" stroke="#5E9A3A" strokeWidth={12} fill="none" strokeLinecap="round" /></>);
    case "barco": return g(<><path d="M -200 -120 L 200 -120 L 150 0 L -170 0 Z" fill={c || "#9A5A2E"} stroke={INK} strokeWidth={9} strokeLinejoin="round" transform="rotate(-8)" />{[-110, -30, 50].map((dx) => <circle key={dx} cx={dx} cy={-70} r={16} fill="#2A3A4A" stroke={INK} strokeWidth={5} transform="rotate(-8)" />)}<path d="M 0 -120 L 10 -330" stroke="#6E4422" strokeWidth={18} transform="rotate(-8)" /><path d="M 14 -320 L 120 -250 L 14 -200 Z" fill="#E8E0C8" stroke={INK} strokeWidth={6} opacity={0.9} transform="rotate(-8)" /></>);
    case "red": return g(<><path d="M -150 0 Q -160 -220 -60 -260 Q 60 -280 140 -200 Q 170 -100 150 0" fill="none" stroke={INK} strokeWidth={9} />{[-110, -60, -10, 40, 90].map((dx) => <path key={dx} d={`M ${dx} 0 Q ${dx + 15 + sw} -130 ${dx + 30} -250`} stroke="#D8D0B0" strokeWidth={5} fill="none" />)}{[-200, -150, -100, -50].map((dy) => <path key={dy} d={`M -150 ${dy} Q 0 ${dy - 20 + sw} 150 ${dy}`} stroke="#D8D0B0" strokeWidth={5} fill="none" />)}{[-60, 60].map((dx) => <circle key={dx} cx={dx} cy={-255} r={16} fill="#FF7A2A" stroke={INK} strokeWidth={5} />)}</>);
    case "puente": return g(<><rect x={-240} y={-160} width={480} height={34} fill="#9A6234" stroke={INK} strokeWidth={7} />{[-200, 0, 200].map((dx) => <rect key={dx} x={dx - 14} y={-160} width={28} height={160} fill="#7A4A24" stroke={INK} strokeWidth={6} />)}{[-160, -80, 0, 80, 160].map((dx, q) => <rect key={dx} x={dx - 30} y={-200} width={60} height={40} fill={q === 2 ? "none" : "#B07A44"} stroke={q === 2 ? "none" : INK} strokeWidth={5} />)}</>);
    case "basura": return g(<><path d="M -50 0 L -40 -110 L 40 -110 L 50 0 Z" fill="#9ED8C8" stroke={INK} strokeWidth={6} opacity={0.85} transform="rotate(-70)" /><path d="M 30 -10 q 40 -90 90 -40 q 30 40 -20 50 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} opacity={0.8} /><rect x={-120} y={-36} width={50} height={36} rx={8} fill="#E0403A" stroke={INK} strokeWidth={5} /></>);
    default: // arbol
      return g(<><rect x={-24} y={-170} width={48} height={170} fill="#8A5A32" stroke={INK} strokeWidth={8} /><circle cx={0} cy={-240} r={120} fill={c || "#3E9A4A"} stroke={INK} strokeWidth={8} /><circle cx={-60} cy={-200} r={70} fill={oscuro(c || "#3E9A4A", 0.9)} stroke={INK} strokeWidth={8} /><circle cx={60} cy={-190} r={66} fill={oscuro(c || "#3E9A4A", 0.94)} stroke={INK} strokeWidth={8} /></>);
  }
};

/** el mundo que se desliza (cielo/agua, cerros, adornos, suelo) */
// la hora cambia los colores del cielo: tarde naranja, noche azul oscuro
const mezcla = (a: string, b: string, f: number) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - f) + parseInt(b.slice(i, i + 2), 16) * f).toString(16).padStart(2, "0")).join("");
const conHora = (m: Mundo, hora?: string): Mundo => {
  if (!hora || hora === "dia" || m.acuatico && hora === "tarde") return m;
  const [tono, f] = hora === "noche" ? ["#141A3A", 0.68] : ["#FF8A3A", 0.42];
  return { ...m, cielo: m.cielo.map((c, i) => mezcla(c, i === 2 && hora === "tarde" ? "#FFC060" : tono, f)) as Mundo["cielo"], lejos: mezcla(m.lejos || oscuro(m.cielo[2], 0.8), tono, f * 0.7), suelo: m.suelo.map((c) => mezcla(c, tono, f * 0.5)) as Mundo["suelo"], colorAdorno: m.colorAdorno ? mezcla(m.colorAdorno, tono, f * 0.4) : m.colorAdorno };
};
/** lluvia, niebla, hojas o luciérnagas encima del escenario */
const Clima: React.FC<{ clima?: string; t: number }> = ({ clima, t }) => {
  if (!clima || clima === "nada") return null;
  if (clima === "lluvia") return <g opacity={0.55}>{Array.from({ length: 70 }, (_, i) => { const u = (t * 2.2 + i * 0.137) % 1, x = (i * 157) % 1180 - 50; return <line key={i} x1={x - u * 120} y1={u * 1980 - 60} x2={x - u * 120 - 22} y2={u * 1980} stroke="#DDEEFF" strokeWidth={5} strokeLinecap="round" />; })}</g>;
  if (clima === "corriente") return <g opacity={0.5}>{Array.from({ length: 16 }, (_, i) => { const u = (t * 0.7 + i * 0.211) % 1, x = 1200 - u * 1500, y = 300 + ((i * 271) % 1050); return <path key={i} d={`M ${x} ${y} q 60 -18 120 0 t 120 0`} stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" />; })}</g>;
  if (clima === "niebla") return <g>{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={((t * 40 * (i % 2 ? 1 : -0.7) + i * 400) % 1700 + 1700) % 1700 - 300} cy={SUELO - 160 + i * 60} rx={520} ry={90} fill="#FFFFFF" opacity={0.28} />)}</g>;
  if (clima === "luciernagas") return <g>{Array.from({ length: 22 }, (_, i) => { const x = (i * 263) % 1080 + Math.sin(t * 0.9 + i) * 40, y = 500 + ((i * 377) % 800) + Math.cos(t * 1.1 + i) * 30; return <circle key={i} cx={x} cy={y} r={9} fill="#FFF27A" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))} />; })}</g>;
  // viento u hojas: hojitas que vuelan
  return <g>{Array.from({ length: clima === "hojas" ? 20 : 12 }, (_, i) => { const u = (t * (clima === "viento" ? 0.5 : 0.22) + i * 0.173) % 1; const x = 1150 - u * 1300, y = 300 + ((i * 211) % 1100) + Math.sin(u * 12 + i) * 60; return <ellipse key={i} cx={x} cy={y} rx={18} ry={9} transform={`rotate(${u * 720 + i * 40} ${x} ${y})`} fill={i % 3 ? "#E0902A" : "#C8D040"} stroke={INK} strokeWidth={3} />; })}</g>;
};

const Escena: React.FC<{ m: Mundo; cam: number; t: number; seed: number; enfrente?: boolean; id?: string; hora?: string }> = ({ m: m0, cam, t, seed, enfrente, id = "cieloH", hora }) => {
  const m = conHora(m0, hora);
  const adornos = m.adornos?.length ? m.adornos : ["arbol"];
  if (enfrente) {
    // adornos de adelante (pasan rápido, tapan un poco el piso)
    const items = [];
    const P = 1.3, paso = 700, a = Math.floor((cam * P) / paso) - 1;
    for (let n = a; n < a + 4; n++) {
      const R = rnd(seed * 31 + n * 7 + 3);
      if (R() < 0.35) continue;
      items.push(<Adorno key={n} tipo={adornos[Math.floor(R() * adornos.length)]} x={n * paso + R() * 300 - cam * P} y={SUELO + 300} s={1.05} c={m.colorAdorno || ""} t={t} i={n} />);
    }
    return <g>{items}</g>;
  }
  const lejos = mezcla(m.lejos || oscuro(m.cielo[2], 0.8), ["#000000", "#3A6A9A", "#7A4A8A", "#2A7A5A"][seed % 4], seed % 4 ? 0.22 : 0);
  const capa = (P: number, paso: number, yy: number, s: number, prob: number, sem: number) => {
    const out = [];
    const a = Math.floor((cam * P) / paso) - 1;
    for (let n = a; n < a + Math.ceil(1400 / paso) + 2; n++) {
      const R = rnd(seed * 97 + n * 13 + sem);
      if (R() > prob) continue;
      out.push(<Adorno key={`${sem}-${n}`} tipo={adornos[Math.floor(R() * adornos.length)]} x={n * paso + R() * paso * 0.5 - cam * P} y={yy} s={s * (0.85 + R() * 0.3)} c={m.colorAdorno || ""} t={t} i={n} />);
    }
    return out;
  };
  return (
    <g>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={m.cielo[0]} /><stop offset="0.5" stopColor={m.cielo[1]} /><stop offset="1" stopColor={m.cielo[2]} /></linearGradient></defs>
      <rect width={1080} height={1920} fill={`url(#${id})`} />
      {m.acuatico ? (
        <g>
          {/* superficie y rayos de luz */}
          <path d={`M 0 230 ${Array.from({ length: 10 }, (_, i) => `Q ${i * 120 + 60} ${218 + Math.sin(t * 2 + i) * 10} ${(i + 1) * 120} 230`).join(" ")} L 1080 0 L 0 0 Z`} fill="#FFFFFF" opacity={0.25} />
          {[120, 400, 700, 960].map((x, i) => <path key={i} d={`M ${x - 40} 230 L ${x + 40} 230 L ${x + 160} ${SUELO} L ${x + 20} ${SUELO} Z`} fill="#FFFFFF" opacity={0.07 + Math.sin(t + i) * 0.03} />)}
        </g>
      ) : (
        <g>
          {hora === "noche" ? <>
            {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 197) % 1080} cy={120 + ((i * 331) % 700)} r={3 + (i % 3) * 2} fill="#FFFFFF" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))} />)}
            <circle cx={820} cy={330} r={95} fill="#F4F0D0" /><circle cx={860} cy={300} r={85} fill={m.cielo[0]} />
          </> : <circle cx={860} cy={hora === "tarde" ? 700 : 360} r={hora === "tarde" ? 130 : 90} fill={hora === "tarde" ? "#FFB040" : "#FFF3B0"} opacity={0.85} />}
          {hora !== "noche" && [0, 1, 2].map((i) => { const x = ((i * 470 - cam * 0.08 - t * 12) % 1500 + 1500) % 1500 - 200; return <g key={i} opacity={0.9}><ellipse cx={x} cy={300 + i * 80} rx={110} ry={40} fill="#FFFFFF" /><ellipse cx={x + 60} cy={280 + i * 80} rx={70} ry={40} fill="#FFFFFF" /></g>; })}
        </g>
      )}
      {/* cerros del fondo */}
      {Array.from({ length: 6 }, (_, n) => { const a = Math.floor((cam * 0.25) / 420); const q = a + n - 1; const R = rnd(seed + q * 5); return <ellipse key={n} cx={q * 420 - cam * 0.25 + 200} cy={SUELO - 40} rx={260 + R() * 120} ry={220 + R() * 160} fill={lejos} stroke={INK} strokeWidth={8} opacity={0.9} />; })}
      {capa(0.4, 300, SUELO - 90, 0.5, 0.8, 4)}
      {capa(0.55, 330, SUELO - 40, 0.8, 0.85, 1)}
      {/* el suelo */}
      <rect x={0} y={SUELO - 10} width={1080} height={1920 - SUELO + 10} fill={m.suelo[0]} stroke={INK} strokeWidth={8} />
      <rect x={0} y={SUELO + 40} width={1080} height={1920} fill={m.suelo[1]} opacity={0.5} />
      {Array.from({ length: 14 }, (_, n) => { const a = Math.floor(cam / 160); const q = a + n - 1; const R = rnd(seed * 3 + q); return <ellipse key={n} cx={q * 160 - cam + R() * 60} cy={SUELO + 30 + R() * 120} rx={14 + R() * 20} ry={7 + R() * 8} fill={oscuro(m.suelo[0], 0.82)} />; })}
      {capa(1.0, 420, SUELO + 6, 0.75, 0.7, 2)}
      {m.acuatico && Array.from({ length: 14 }, (_, i) => { const u = (t * 0.18 + i * 0.131) % 1; return <circle key={i} cx={(i * 211) % 1080 + Math.sin(t * 2 + i) * 14} cy={SUELO - u * 1100} r={6 + (i % 4) * 4} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.7 * (1 - u)} />; })}
    </g>
  );
};

const Globo: React.FC<{ t: number; x: number; y: number; texto: string; a: number; b: number; enojo?: boolean }> = ({ t, x, y, texto, a, b, enojo }) => {
  if (!texto || t < a || t > b) return null;
  const w = Math.min(640, texto.length * 25 + 60);
  const xx = Math.min(1080 - w / 2 - 20, Math.max(w / 2 + 20, x));
  return (
    <g transform={`translate(${xx} ${y}) scale(${pop(t, a, 0.25) * (1 - k(t, b - 0.15, b))})`}>
      <rect x={-w / 2} y={-58} width={w} height={78} rx={26} fill={enojo ? "#FFE1E1" : "#FFFFFF"} stroke={INK} strokeWidth={7} />
      <path d={`M ${x - xx - 16} 18 L ${x - xx - 2} 50 L ${x - xx + 20} 18 Z`} fill={enojo ? "#FFE1E1" : "#FFFFFF"} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <rect x={x - xx - 20} y={10} width={44} height={12} fill={enojo ? "#FFE1E1" : "#FFFFFF"} />
      <text x={0} y={2} textAnchor="middle" fontFamily={FONT_BIG} fontSize={44} fill={INK}>{texto}</text>
    </g>
  );
};

const COLORES = ["#F2A71B", C.blue, C.pink];

// ---------------- portada ----------------
const PortadaH: React.FC<{ p: HistoriaProps; t: number }> = ({ p, t }) => {
  const [a, b] = p.portada?.length ? p.portada : p.gancho;
  const tam = (s: string) => Math.min(165, Math.round(1480 / Math.max(6, (s || "").length)));
  const lado = p.capitulo % 2 ? 1 : -1;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <Escena m={p.mundo} cam={p.capitulo * 1300} t={t} seed={p.capitulo * 7 + 3} />
        <rect width={1080} height={1920} fill="#000000" opacity={0.18} />
        {Array.from({ length: 16 }, (_, i) => { const g = (i / 16) * Math.PI * 2; return <path key={i} d={`M 540 1000 L ${540 + Math.cos(g) * 1500} ${1000 + Math.sin(g) * 1500} L ${540 + Math.cos(g + 0.13) * 1500} ${1000 + Math.sin(g + 0.13) * 1500} Z`} fill="#FFFFFF" opacity={0.08} />; })}
        <g transform={lado < 0 ? "translate(1080 0) scale(-1 1)" : undefined}>
          {/* el enemigo enorme, atrás, a punto de atraparlo */}
          <Personaje q={p.enemigo} t={t + 4} x={p.enemigo.forma ? 800 : 800} y={p.enemigo.forma === "ave" ? 1640 : p.enemigo.forma ? 1330 : 1560} s={p.enemigo.forma === "ave" ? 0.5 : p.enemigo.forma ? 0.62 : 0.78} rot={p.enemigo.forma ? 14 : -8} pose={{ eyes: "open", mouth: "grin", brow: 24, handL: [-360, -900], handR: [380, -1000], look: [-0.8, 0.2] }} />
        </g>
        {/* el personaje, grande y en pánico, mirando al enemigo */}
        <Personaje q={p.heroe} t={t + 2} x={lado > 0 ? 330 : 750} y={1500} s={0.56} rot={lado * -10}
          pose={{ eyes: "wide", mouth: "O", brow: -28, sweat: true, shiver: 1, handL: [-330, -1100], handR: [330, -1060], look: [lado * 0.9, 0] }} />
        {[[200, 760], [880, 700], [150, 900]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} q 18 30 0 44 q -18 -14 0 -44 z`} fill="#9EE6FF" stroke={INK} strokeWidth={5} />)}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 46, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "6px 30px 10px", background: C.yellow, border: `8px solid ${INK}`, borderRadius: 22, boxShadow: `0 9px 0 ${INK}`, transform: "rotate(-2deg)", ...txt(p.quiz && p.quiz.length > 16 ? 50 : 60, INK, 0) }}>🧠 QUIZ {p.quiz || "DE CULTURA GENERAL"}</div>
      </div>
      <div style={{ position: "absolute", left: 24, right: 24, top: 190, transform: "rotate(-4deg)", ...txt(tam(a), "#FFFFFF", 18) }}>{a}</div>
      <div style={{ position: "absolute", left: 24, right: 24, top: 190 + tam(a) * 1.05, transform: "rotate(-4deg)", ...txt(tam(b), C.yellow, 18) }}>{b}</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 90, display: "flex", justifyContent: "center", gap: 18, alignItems: "center" }}>
        <div style={{ padding: "8px 40px 14px", background: C.red, border: `9px solid ${INK}`, borderRadius: 30, boxShadow: `0 12px 0 ${INK}`, transform: "rotate(3deg)", ...txt(86, "#FFFFFF", 12) }}>CAPÍTULO {p.capitulo}</div>
      </div>
      {p.mundo.lugarReal && <div style={{ position: "absolute", left: 0, right: 0, bottom: 250, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "6px 24px", background: "#FFFDF7", border: `6px solid ${INK}`, borderRadius: 18, ...txt(40, INK, 0) }}>📍 {p.mundo.lugarReal.toUpperCase()}</div>
      </div>}
    </AbsoluteFill>
  );
};

// ---------------- el video ----------------
export const Historia: React.FC<HistoriaProps> = (p) => {
  useFuentes();
  const f = useCurrentFrame();
  const t = f / FPS_HISTORIA;
  const { V, T, abre, final, fin } = tiemposH(p);
  const at = (id: string) => V[id] ?? { s: -99, e: -99 };
  const n = p.peligros.length;
  let j = 0;
  for (let i = 0; i < n; i++) if (t >= T[i].t0) j = i;
  const Tj = T[j], pj = p.peligros[j];
  // el rincón del camino que se ve: cambia al empezar cada peligro, con un cruce suave
  const jAntes = t >= (T[0]?.t0 ?? 0) ? j : 0;
  const cruce = jAntes > 0 ? k(t, T[jAntes].t0, T[jAntes].t0 + 1.2) : 1;
  const mundoDe = (i: number): Mundo => { const e = p.peligros[i]?.escena; return e?.adornos?.length ? { ...p.mundo, adornos: e.adornos, colorAdorno: e.colorAdorno || p.mundo.colorAdorno } : p.mundo; };
  const antes = t < (T[0]?.t0 ?? 0);

  // ---- el personaje ----
  let hx = 0, dy = 0, walk = 0, sx = 1, sy = 1, rot = 0;
  let pose: Partial<TonoProps> = { eyes: "open", mouth: "smile", brow: 0, handL: [-250, -420], handR: [250, -420] };
  if (t < abre) pose = { eyes: "wide", mouth: "O", brow: -22, sweat: true, shiver: 0.6, handL: [-200, -880], handR: [200, -880] };
  else if (antes) { hx = lerp(-200, 0, k(t, abre, T[0]?.t0 ?? abre + 1)); walk = t * 2.2; pose = { eyes: "open", mouth: "smile", brow: 2, handL: [-240, -420], handR: [240, -420] }; }
  else {
    // camina hasta su lugar
    hx = lerp(Tj.x0, Tj.x1, io(k(t, Tj.t0, Tj.llega)));
    if (t < Tj.llega) walk = (t - Tj.t0) * 2.2;
    if (t >= Tj.entra) pose = { eyes: "wide", mouth: "O", brow: -18, sweat: true, handL: [-220, -700], handR: [220, -700], look: [0.9, 0] };
    if (t >= Tj.cuenta) pose = { eyes: "wide", mouth: "chatter", brow: -20, sweat: true, shiver: 0.5, handL: [-200, -800], handR: [200, -800], look: [0.9, -0.2] };
    if (t >= Tj.elige - 0.2) pose = { eyes: "open", mouth: "O", brow: -6, handL: [-250, -420], handR: [330, -1060], look: [0.6, -0.4] };
    // se salva
    const u = k(t, Tj.accion, Tj.accion + 1.1);
    if (t >= Tj.accion) {
      if (pj.accion === "saltar") { hx = lerp(Tj.x1, Tj.xf, io(u)); dy = -Math.sin(u * Math.PI) * 430; rot = u < 1 ? Math.sin(u * Math.PI) * 18 : 0; pose = { eyes: "squint", mouth: "O", brow: -10, handL: [-300, -1000], handR: [300, -1000] }; }
      else if (pj.accion === "trepar") { const v = k(t, Tj.accion, Tj.accion + 0.8), w = k(t, Tj.listo - 0.8, Tj.listo); dy = -lerp(0, 380, outC(v)) * (1 - io(w)); hx = Tj.x1 + 80 * io(w); pose = { eyes: "wide", mouth: "O", brow: -14, handL: [-120, -1000], handR: [120, -1040], look: [0.6, 0.8] }; }
      else if (pj.accion === "bucear") { const v = k(t, Tj.accion, Tj.accion + 0.6), w = k(t, Tj.listo - 0.7, Tj.listo); dy = 300 * outC(v) * (1 - io(w)); hx = Tj.x1 + 80 * io(w); pose = { eyes: "closed", mouth: "flat", brow: -8, handL: [-200, -900], handR: [200, -900] }; }
      else { const v = k(t, Tj.accion, Tj.accion + 0.35), w = k(t, Tj.listo - 0.6, Tj.listo); sy = 1 - 0.45 * outC(v) * (1 - w); sx = 1 + 0.12 * outC(v) * (1 - w); hx = Tj.x1 + 80 * io(w); pose = { eyes: "closed", mouth: "flat", brow: -10, handL: [-200, -500], handR: [200, -500] }; }
      if (t >= Tj.listo) { pose = { eyes: "sparkle", mouth: "smile", brow: 6, handL: [-250, -1000], handR: [250, -1000] }; dy = 0; sx = sy = 1; rot = 0; }
      if (t >= Tj.listo + 1.2) pose = { eyes: "open", mouth: "smile", brow: 2, handL: [-240, -420], handR: [240, -420] };
    }
  }
  if (t >= final) { const ult = T[n - 1]; hx = ult ? ult.xf : 0; pose = p.ultimo ? { eyes: "sparkle", mouth: "O", brow: 6, handL: [-260, -1000], handR: [260, -1000] } : { eyes: "wide", mouth: "O", brow: -22, sweat: true, shiver: 0.6, handL: [-200, -880], handR: [200, -880], look: [0.9, 0] }; dy = 0; sx = sy = 1; rot = 0; }
  const habla = (quien: string) => Object.keys(V).some((id) => p.textos[id]?.[0] === quien && t >= V[id].s && t <= V[id].e);
  if (habla("heroe")) pose = { ...pose, mouth: Math.sin(t * 28) > 0 ? "O" : "o" };
  const nada = !!p.mundo.acuatico;
  if (nada && dy === 0) dy = -60 + Math.sin(t * 2.4) * 16;

  // ---- el enemigo ----
  let ex = 99999, edy = 0, erot = 0, mareo = false, eFlip = false;
  let epose: Partial<TonoProps> = { eyes: "open", mouth: "grin", brow: 24, handL: [-330, -800], handR: [330, -800], look: [-0.9, 0] };
  if (!antes && t < final) {
    const lejos = Tj.x1 + 900, cerca = Tj.x1 + 340, pegado = Tj.x1 + 250;
    ex = lerp(lejos, cerca, io(k(t, Tj.entra, Tj.llega + 0.6)));
    if (t >= Tj.cuenta) ex = lerp(cerca, pegado, k(t, Tj.cuenta, Tj.elige));
    if (t >= Tj.accion) {
      const u = k(t, Tj.accion, Tj.accion + 0.7);
      if (pj.casi) ex = pegado - Math.sin(u * Math.PI) * 170; // se lanza y casi lo agarra
      if (pj.accion === "saltar") { mareo = t > Tj.accion + 0.9; erot = mareo ? Math.sin(t * 9) * 6 : 0; }
      else { mareo = t > Tj.accion + 1.0 && t < Tj.listo - 0.6; }
      if (pj.accion !== "saltar" && t > Tj.listo - 0.9) { ex = lerp(pegado, pegado + 1100, io(k(t, Tj.listo - 0.9, Tj.listo + 0.6))); eFlip = true; }
      epose = mareo ? { eyes: "x" as TonoProps["eyes"], mouth: "O", brow: 0, handL: [-260, -600], handR: [260, -600] } : { eyes: "wide", mouth: "O", brow: 10, handL: [-330, -900], handR: [330, -900], look: [-0.9, 0] };
    }
    if (habla("enemigo")) epose = { ...epose, mouth: Math.sin(t * 26) > 0 ? "O" : "grin" };
    if (nada) edy = -70 + Math.sin(t * 2.1 + 1) * 18;
  } else if (t >= final && !p.ultimo) { const ult = T[n - 1]; ex = (ult ? ult.xf : 0) + lerp(900, 420, io(k(t, final, final + 1.2))); edy = nada ? -70 : 0; }

  // ---- cámara ----
  const cam = hx - HX;
  const z = t < abre ? lerp(1.9, 1, io(k(t, PORTADA_H + 0.2, abre))) : 1;
  const sac = (a: number, fz = 16) => (t > a && t < a + 0.45 ? Math.sin(t * 90) * fz * (1 - k(t, a, a + 0.45)) : 0);
  const sx2 = T.reduce((s2, Ti, i) => s2 + (p.peligros[i].casi ? sac(Ti.accion + 0.3, 22) : 0), 0) + sac(PORTADA_H + 0.1, 12);
  const vista = `translate(${540 + sx2} ${SUELO - 300}) scale(${z}) translate(${-(HX + 200)} ${-(SUELO - 300)})`;

  const cuenta = !antes && t >= Tj.cuenta && t < Tj.elige ? 5 - Math.floor(t - Tj.cuenta) : 0;
  const preguntaVisible = !antes && t >= at(`P${j}`).s - 0.2 && t < Tj.accion + 0.8;
  const opcionesVisibles = !antes && t >= at(`O${j}`).s && t < Tj.accion + 1.2;

  // subtítulo: lo que se está diciendo (si no están las opciones)
  const ahora = Object.keys(V).find((id) => t >= V[id].s && t <= V[id].e + 0.15 && p.textos[id]);
  const sub = ahora ? p.textos[ahora] : null;
  const NOMBRE = { heroe: p.heroe.nombre, enemigo: p.enemigo.nombre, narrador: "" } as Record<string, string>;
  const COLOR = { heroe: C.yellow, enemigo: "#FF8A8A", narrador: "#FFFFFF" } as Record<string, string>;

  // sonidos
  const SFX: { s: string; t: number; v?: number }[] = [{ s: "golpe", t: PORTADA_H + 0.1, v: 0.9 }, { s: "whoosh", t: abre, v: 0.8 }];
  T.forEach((Ti, i) => {
    SFX.push({ s: "alarma", t: Ti.entra, v: 0.35 }, { s: "pop", t: at(`O${i}`).s + 0.05 }, ...[0, 1, 2, 3, 4].map((q) => ({ s: "tic", t: Ti.cuenta + q, v: 1.1 })),
      { s: "click", t: Ti.elige }, { s: "dings", t: Ti.revela }, { s: p.peligros[i].accion === "saltar" ? "boing" : "whoosh", t: Ti.accion, v: 0.9 }, { s: "logro", t: Ti.listo });
    if (p.peligros[i].casi) SFX.push({ s: "golpe", t: Ti.accion + 0.3, v: 1 }, { s: "error", t: Ti.accion + 0.35, v: 0.6 });
    if (p.peligros[i].accion === "saltar") SFX.push({ s: "golpe", t: Ti.accion + 0.9, v: 0.8 });
  });
  SFX.push({ s: p.ultimo ? "logro" : "alarma", t: final, v: p.ultimo ? 1 : 0.45 });

  return (
    <AbsoluteFill style={{ background: p.mundo.cielo[1], overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <g transform={vista}>
          <Escena m={mundoDe(jAntes)} hora={p.peligros[jAntes]?.escena?.hora} id="cieloA" cam={cam} t={t} seed={p.capitulo * 7 + 3 + jAntes * 11} />
          {cruce < 1 && <g opacity={1 - cruce}><Escena m={mundoDe(jAntes - 1)} hora={p.peligros[jAntes - 1]?.escena?.hora} id="cieloB" cam={cam} t={t} seed={p.capitulo * 7 + 3 + (jAntes - 1) * 11} /></g>}
          {/* lo que lo salva */}
          {!antes && t >= Tj.accion - 0.1 && t < Tj.listo + 0.3 && pj.accion === "esconderse" && (
            <g transform={`translate(${HX + (Tj.x1 - hx)} ${SUELO + 10}) scale(${pop(t, Tj.accion, 0.3) * (1 - k(t, Tj.listo - 0.4, Tj.listo))})`}>
              <Adorno tipo={nada ? "alga" : "roca"} x={0} y={0} s={nada ? 1.5 : 1.7} c={nada ? "#3FAF6A" : "#8A8A96"} t={t} i={0} />
            </g>
          )}
          {!antes && t >= Tj.accion - 0.1 && t < Tj.listo && pj.accion === "trepar" && (
            <g><path d={`M ${HX + (Tj.x1 - hx) - 140} ${SUELO - 480} L ${HX + (Tj.x1 - hx) + 160} ${SUELO - 500}`} stroke="#6E4422" strokeWidth={34} strokeLinecap="round" /><path d={`M ${HX + (Tj.x1 - hx) - 140} ${SUELO - 480} L ${HX + (Tj.x1 - hx) + 160} ${SUELO - 500}`} stroke={INK} strokeWidth={6} fill="none" strokeDasharray="30 40" /></g>
          )}
          {!antes && t >= Tj.accion && t < Tj.listo && pj.accion === "bucear" && (
            <ellipse cx={HX + (Tj.x1 - hx)} cy={SUELO + 20} rx={200 * pop(t, Tj.accion, 0.3)} ry={44} fill={oscuro(p.mundo.suelo[0], 0.6)} stroke={INK} strokeWidth={7} />
          )}
          {/* enemigo */}
          {ex - cam < 1500 && <Personaje q={p.enemigo} t={t + 4} x={ex - cam} y={SUELO + 14 + edy} s={SE} rot={erot} sx={eFlip ? -1 : 1} pose={epose} />}
          {mareo && [0, 1, 2].map((q) => <text key={q} x={ex - cam + Math.cos(t * 5 + q * 2.1) * 90} y={SUELO - 470 + Math.sin(t * 5 + q * 2.1) * 26} textAnchor="middle" fontSize={50}>⭐</text>)}
          {/* personaje */}
          <Personaje q={p.heroe} t={t + 2} x={HX} y={SUELO + 14 + dy} s={SH} walk={walk} rot={rot} sx={sx} sy={sy} pose={pose} />
          {/* tapadera del escondite (enfrente del personaje) */}
          {!antes && t >= Tj.accion + 0.15 && t < Tj.listo - 0.4 && pj.accion === "esconderse" && (
            <g transform={`translate(${HX + 10} ${SUELO + 30})`}><Adorno tipo={nada ? "alga" : "roca"} x={0} y={0} s={nada ? 1.2 : 1.15} c={nada ? "#4FBF7A" : "#9A9AA6"} t={t} i={1} /></g>
          )}
          {!antes && t >= Tj.accion && t < Tj.listo - 0.3 && pj.accion === "bucear" && (
            <ellipse cx={HX} cy={SUELO + 30} rx={170} ry={36} fill={oscuro(p.mundo.suelo[0], 0.7)} />
          )}
          {/* globos */}
          <Globo t={t} x={HX} y={SUELO - 470 + dy} texto={p.grito} a={at("G2").s} b={at("G2").e + 0.3} />
          {p.peligros.map((pe, i) => (
            <React.Fragment key={i}>
              <Globo t={t} x={HX} y={SUELO - 470 + dy} texto={pe.piensa} a={at(`K${i}`).s} b={at(`K${i}`).e + 0.3} />
              <Globo t={t} x={HX} y={SUELO - 470 + dy} texto={`¡LA ${"ABC"[pe.correcta]}!`} a={at(`R${i}`).s} b={at(`R${i}`).e + 0.3} />
              <Globo t={t} x={ex - cam} y={SUELO - 540 + edy} texto={(p.textos[`E${i}`]?.[1] || "").toUpperCase()} a={at(`E${i}`).s} b={at(`E${i}`).e + 0.3} enojo />
            </React.Fragment>
          ))}
          <Escena m={mundoDe(jAntes)} cam={cam} t={t} seed={p.capitulo * 7 + 3 + jAntes * 11} enfrente />
        </g>
        <Clima clima={p.mundo.acuatico && ["viento", "hojas", "lluvia"].includes(p.peligros[jAntes]?.escena?.clima || "") ? "corriente" : p.peligros[jAntes]?.escena?.clima} t={t} />
      </svg>
      {/* noche: un poco más oscuro alrededor */}
      {p.peligros[jAntes]?.escena?.hora === "noche" && <AbsoluteFill style={{ background: "radial-gradient(circle at 35% 62%, transparent 30%, rgba(10,12,40,0.45) 85%)" }} />}

      {/* el rincón nuevo del camino */}
      {!antes && pj.escena?.lugar && t < Math.min(Tj.t0 + 2.6, at(`P${j}`).s) && <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", transform: `scale(${pop(t, Tj.t0 + 0.2, 0.3)})`, opacity: 1 - k(t, Math.min(Tj.t0 + 2.3, at(`P${j}`).s - 0.3), Math.min(Tj.t0 + 2.6, at(`P${j}`).s)) }}>
        <div style={{ padding: "6px 26px", background: "#FFFDF7", border: `7px solid ${INK}`, borderRadius: 18, boxShadow: `0 8px 0 ${INK}`, ...txt(50, INK, 0) }}>📍 {pj.escena.lugar.toUpperCase()}</div>
      </div>}

      {/* alerta roja cuando se acerca */}
      <AbsoluteFill style={{ background: C.red, opacity: cuenta ? Math.abs(Math.sin(t * 6)) * 0.12 : 0 }} />

      {/* gancho */}
      {t >= PORTADA_H && t < abre + 0.3 && <>
        <div style={{ position: "absolute", left: 30, right: 30, top: 230, transform: `scale(${pop(t, PORTADA_H, 0.3)}) rotate(-3deg)`, opacity: 1 - k(t, abre, abre + 0.3), ...txt(118, "#FFFFFF", 14) }}>{p.gancho[0]}<br /><span style={{ color: C.yellow }}>{p.gancho[1]}</span></div>
      </>}
      {/* capítulo y lugar al empezar */}
      {t >= abre && antes && <div style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, transform: `scale(${pop(t, abre, 0.3)})` }}>
        <div style={{ padding: "6px 30px 12px", background: C.red, border: `8px solid ${INK}`, borderRadius: 24, boxShadow: `0 9px 0 ${INK}`, ...txt(64, "#FFFFFF", 10) }}>CAPÍTULO {p.capitulo}</div>
        <div style={{ ...txt(70, "#FFFFFF", 11) }}>{p.tituloCap.toUpperCase()}</div>
        {p.mundo.lugarReal && <div style={{ padding: "4px 20px", background: "#FFFDF7", border: `6px solid ${INK}`, borderRadius: 16, ...txt(38, INK, 0) }}>📍 {p.mundo.lugarReal.toUpperCase()}</div>}
      </div>}

      {/* la pregunta arriba */}
      {preguntaVisible && (
        <div style={{ position: "absolute", left: 36, right: 36, top: 70, transform: `translateY(${(1 - outC(k(t, at(`P${j}`).s - 0.2, at(`P${j}`).s + 0.2))) * -300}px)`, padding: "18px 26px 22px", background: "#FFFDF7", border: `8px solid ${INK}`, borderRadius: 28, boxShadow: `0 10px 0 ${INK}` }}>
          <div style={{ ...txt(pj.pregunta.length > 60 ? 44 : 52, INK, 0) }}>{pj.pregunta.toUpperCase()}</div>
        </div>
      )}
      {/* cuenta atrás */}
      {cuenta > 0 && <div style={{ position: "absolute", right: 50, top: preguntaVisible ? 330 : 120, width: 150, height: 150, borderRadius: 80, background: "#1C2030", border: `8px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + (1 - k(t - Tj.cuenta - (5 - cuenta), 0, 0.25)) * 0.25})`, ...txt(96, cuenta <= 2 ? "#FF6A6A" : "#FFFFFF", 0) }}>{cuenta}</div>}
      {/* las opciones abajo, grandes */}
      {opcionesVisibles && <div style={{ position: "absolute", left: 50, right: 50, top: 1470, display: "flex", flexDirection: "column", gap: 22 }}>
        {pj.opciones.slice(0, 3).map((o, q) => {
          const bien = q === pj.correcta, rev = t >= Tj.revela;
          const s = pop(t, at(`O${j}`).s + q * 0.25, 0.3) * (1 - k(t, Tj.accion + 0.9, Tj.accion + 1.2));
          return (
            <div key={q} style={{ display: "flex", alignItems: "center", gap: 18, padding: "10px 22px", borderRadius: 26, border: `7px solid ${INK}`, boxShadow: `0 8px 0 ${INK}`,
              background: rev ? (bien ? "#7BE39A" : "#C9C9D1") : "#FFFDF7", opacity: rev && !bien ? 0.7 : 1, transform: `scale(${s * (rev && bien ? 1 + Math.sin((t - Tj.revela) * 10) * 0.04 * (1 - k(t, Tj.revela, Tj.revela + 1.4)) : 1)})` }}>
              <div style={{ width: 74, height: 74, borderRadius: 40, background: rev && bien ? C.green : COLORES[q], border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...txt(52, "#FFFFFF", 7) }}>{rev && bien ? "✓" : rev ? "✗" : "ABC"[q]}</div>
              <div style={{ ...txt(o.length > 22 ? 44 : 54, INK, 0), textAlign: "left" }}>{o.toUpperCase()}</div>
            </div>
          );
        })}
      </div>}
      {/* dato curioso */}
      {!antes && t >= at(`D${j}`).s && t < Tj.fin && pj.datoCorto && (
        <div style={{ position: "absolute", left: 50, right: 50, top: 80, transform: `translateY(${(1 - outC(k(t, at(`D${j}`).s, at(`D${j}`).s + 0.35))) * -300}px)`, padding: "16px 24px 20px", background: "#FFF6C8", border: `7px solid ${INK}`, borderRadius: 26, boxShadow: `0 9px 0 ${INK}` }}>
          <div style={{ ...txt(46, INK, 0) }}>💡 {pj.datoCorto.toUpperCase()}</div>
        </div>
      )}
      {/* ¡CASI! */}
      {T.map((Ti, i) => p.peligros[i].casi && t > Ti.accion + 0.3 && t < Ti.accion + 1.5 && (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 560, transform: `scale(${pop(t, Ti.accion + 0.3, 0.25) * (1 - k(t, Ti.accion + 1.2, Ti.accion + 1.5))}) rotate(-8deg)`, ...txt(170, "#FF5A5A", 18) }}>¡CASI!</div>
      ))}
      {/* ¡A SALVO! */}
      {T.map((Ti, i) => t >= Ti.listo && t < Ti.listo + 1.3 && (
        <div key={`s${i}`} style={{ position: "absolute", left: 0, right: 0, top: 560, transform: `scale(${pop(t, Ti.listo, 0.3) * (1 - k(t, Ti.listo + 1.0, Ti.listo + 1.3))}) rotate(-5deg)`, ...txt(120, C.green, 14) }}>¡A SALVO!</div>
      ))}
      {/* marcador */}
      {!antes && t < final && <div style={{ position: "absolute", right: 40, top: 14, padding: "2px 16px", background: C.yellow, border: `5px solid ${INK}`, borderRadius: 16, zIndex: 3, ...txt(30, INK, 0) }}>{Math.min(n, j + (t >= Tj.listo ? 1 : 0))}/{n}</div>}
      {/* subtítulos (cuando no están las opciones) */}
      {sub && !opcionesVisibles && t >= PORTADA_H && (
        <div style={{ position: "absolute", left: 50, right: 50, top: 1520, textAlign: "center" }}>
          {NOMBRE[sub[0]] && <div style={{ display: "inline-block", marginBottom: 8, padding: "2px 16px", background: COLOR[sub[0]], border: `5px solid ${INK}`, borderRadius: 14, ...txt(32, INK, 0) }}>{NOMBRE[sub[0]].toUpperCase()}</div>}
          <div style={{ fontFamily: FONT_TEXT, fontWeight: 900, fontSize: sub[1].length > 90 ? 44 : 52, lineHeight: 1.15, color: "#FFFFFF", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill" }}>{sub[1]}</div>
        </div>
      )}
      {/* final */}
      {t >= final && (p.ultimo
        ? <div style={{ position: "absolute", left: 0, right: 0, top: 380, transform: `scale(${pop(t, final, 0.35)}) rotate(-5deg)`, ...txt(140, C.green, 16) }}>¡LO LOGRÓ!<br /><span style={{ color: C.yellow, fontSize: 90 }}>FIN</span></div>
        : <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 330, transform: `scale(${pop(t, final, 0.3)})`, ...txt(84, "#FFFFFF", 12) }}>{p.finalTexto[0]}<br /><span style={{ color: C.yellow }}>{p.finalTexto[1]}</span></div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 640, transform: `scale(${pop(t, fin - 2, 0.3) * (1 + Math.sin(t * 8) * 0.04)}) rotate(-4deg)`, ...txt(100, C.yellow, 14) }}>CAPÍTULO {p.capitulo + 1} ➜</div>
        </>)}

      {t < PORTADA_H && <PortadaH p={p} t={t} />}

      {/* sonidos */}
      <Audio src={staticFile("sfx/musica.wav")} loop volume={0.07} />
      {Object.keys(V).filter((id) => (p.durs[id] ?? 0) > 0).map((id) => (
        <Sequence key={id} from={Math.round(V[id].s * FPS_HISTORIA)} layout="none"><Audio src={staticFile(`${p.carpeta}/${id}.wav`)} volume={1} /></Sequence>
      ))}
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.t * FPS_HISTORIA))} layout="none"><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={0.8 * (s.v ?? 1)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
