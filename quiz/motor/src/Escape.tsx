// Video «Escape»: el personaje sube una torre de cuartos con el peligro (agua o lava) subiendo detrás.
// Cada piso = una pregunta con 3 caminos (A/B/C): toma el correcto (la escalera) y los otros 2 muestran el desastre.
// Todo sale de los datos (props): la historia la inventa Gemini y los tiempos salen de lo que dura cada voz.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Tono, TonoProps } from "./kit/tono";
import { Criatura, Bicho } from "./kit/criatura";
import { Aspecto, aspectoPara } from "./kit/aspecto";
import { C, FONT_BIG, k, io, outC, lerp, pop } from "./kit/util";
import { X0, X1, W, Antorcha, Cristal, Piranha, ola } from "./Muestra";

const INK = C.ink;
export const FPS_ESCAPE = 30;
/** segundos que dura la portada fija al empezar (TikTok y Facebook la toman como portada) */
export const PORTADA = 0.7;

export type Piso = {
  pregunta: string; opciones: string[]; correcta: number;
  datoCorto: string; // lo que sale escrito (el dato hablado es la voz D)
  piensa: string; // lo que grita el personaje mientras piensa (globo)
  alivio?: string; // lo que dice después del desastre (globo; opcional)
};
export type EscapeProps = {
  carpeta: string; // dentro de public/: escape/<id>/p1
  nombre: string; look?: Partial<Aspecto>; bicho?: Bicho; // animal o insecto: se dibuja con <Criatura>
  lugar: Lugar; escenario?: Escenario;
  titulo: string[]; // 2 renglones del gancho
  quiz?: string; // tema del quiz para la portada, ej. «MATEMÁTICAS» o «CULTURA GENERAL»
  portada?: string[]; // 2 renglones del título de la portada (primer cuadro del video)
  grito: string; // globo del grito inicial
  inicio: number; total: number; parte: number; ultima: boolean;
  pisos: Piso[];
  finalTexto: string[]; // 2 renglones del final
  arriba: "arana" | "murcielagos" | "monstruo"; // lo que espera en el piso de arriba (si no es el último video)
  durs: Record<string, number>;
};

export type Lugar = "cueva" | "volcan" | "barco" | "pantano" | "piramide" | "hielo";
/** el lugar lo inventa Gemini según la historia: colores, paredes, el peligro que sube y quién vive en él */
export type Escenario = {
  nombre?: string;
  paredes: string[];            // 4 colores de los cuartos
  roca: [string, string];       // lo de afuera de la torre
  textura?: "roca" | "tablas" | "ladrillos" | "tronco" | "hielo" | "metal";
  adorno?: "cristal" | "ojo_de_buey" | "liana" | "jeroglifico" | "carambano" | "telarana" | "ventana" | "tuberia" | "cadena" | "hongo";
  colorAdorno?: string;
  luz?: "antorcha" | "lampara" | "nada";
  peligro: { lava?: boolean; color: [string, string]; espuma?: string };
  bicho?: Bicho;                // lo que vive en el peligro y salta
  cielo?: [string, string, string];
  portada?: { forma?: string; color?: string };
  subida?: "escalera" | "cuerda" | "liana" | "escalones" | "tubo" | "elevador"; // cómo sube al piso de arriba
};

// ---------------- tiempos ----------------
type Tiempos = {
  V: Record<string, { s: number; e: number }>;
  F: { t0: number; opA: number; opB: number; opC: number; cuenta: number; elige: number; revela: number; desastre: number; camina: number; sube: number; arriba: number; logro: number }[];
  abre: number; final: number; fin: number; habla: string[];
};
export const tiempos = (p: EscapeProps): Tiempos => {
  const V: Tiempos["V"] = {};
  const d = (id: string) => p.durs[id] ?? 0;
  const hay = (id: string) => d(id) > 0;
  const pon = (id: string, s: number) => { V[id] = { s, e: s + d(id) }; return V[id].e; };
  const habla = ["G2"];
  // gancho de 3 segundos: grito del personaje y una frase corta del narrador
  let c = pon("G2", PORTADA + 0.05);
  c = pon("G1", c + 0.05);
  const abre = c - 0.4;
  let t0 = c + 0.05;
  const F: Tiempos["F"] = [];
  p.pisos.forEach((_, j) => {
    let x = pon(`P${j}`, t0 + 0.15);
    x = pon(`O${j}`, x + 0.1);
    const o = V[`O${j}`];
    const cuenta = x + 0.3;
    pon(`K${j}`, cuenta + 1.0);
    const elige = cuenta + 5;
    x = pon(`R${j}`, elige);
    const revela = elige + 0.4;
    x = pon(`C${j}`, x + 0.05);
    const desastre = x + 0.1;
    let camina = desastre + 1.0;
    if (hay(`X${j}`)) { camina = pon(`X${j}`, desastre + 0.9) + 0.05; habla.push(`X${j}`); }
    pon(`D${j}`, camina + 0.2);
    const sube = camina + 1.0, arriba = sube + 2.4;
    const logro = Math.max(arriba + 0.4, V[`D${j}`].e + 0.15);
    habla.push(`K${j}`, `R${j}`);
    F.push({ t0, opA: o.s + 0.05, opB: o.s + (o.e - o.s) * 0.36, opC: o.s + (o.e - o.s) * 0.72, cuenta, elige, revela, desastre, camina, sube, arriba, logro });
    t0 = logro + 1.2;
  });
  const final = t0 - 0.6;
  const fin = pon("F1", final) + 1.6;
  return { V, F, abre, final, fin, habla };
};
export const duracionEscape = (p: EscapeProps) => Math.ceil(tiempos(p).fin * FPS_ESCAPE);

// ---------------- geometría ----------------
const STEP = 440, HC = 380;
const cuartoY = (j: number) => 1200 - j * STEP;
const sueloY = (j: number) => cuartoY(j) + HC - 28;
const SLOTS = [270, 540, 810];
const TRAMPAS = ["puerta", "cuerda", "tunel", "rocas"] as const;

const TEMAS = {
  cueva: { fondos: ["#E39A5A", "#9C7EC4", "#C48AE6", "#F2B266"], roca: ["#3A2466", "#5E3D96"], mancha: "#4E3180", liq: ["#4FE0FF", "#1F78E8"], liq2: "#2A8CF0", espuma: "#FFFFFF", cristal: ["#6FFFF2", "#F09CFF"] },
  volcan: { fondos: ["#F2B266", "#E3836A", "#D98AB0", "#F5C26B"], roca: ["#3A1A1A", "#6B2A22"], mancha: "#4E2218", liq: ["#FFD23F", "#FF4A12"], liq2: "#E0300E", espuma: "#FFF1A8", cristal: ["#FF9A3C", "#FFD23F"] },
  // barco que se hunde: camarotes de madera, agua de mar con tiburones
  barco: { fondos: ["#D9A066", "#C98E5A", "#E0B07A", "#B8804E"], roca: ["#3A2414", "#5E3A1E"], mancha: "#4A2E18", liq: ["#3FC4E8", "#0E4FA0"], liq2: "#1668C0", espuma: "#FFFFFF", cristal: ["#9EE6FF", "#FFE32E"] },
  // árbol hueco del pantano: agua verde con cocodrilos
  pantano: { fondos: ["#A7C96A", "#8DB85A", "#C2D67A", "#7FA850"], roca: ["#2E3A16", "#4E5E22"], mancha: "#3A4A1A", liq: ["#8FD14F", "#2E6B1E"], liq2: "#3E8A26", espuma: "#D8F5A0", cristal: ["#FF7AC8", "#FFE32E"] },
  // pirámide que se llena de arena con serpientes
  piramide: { fondos: ["#F2D08A", "#E8BE6E", "#F5DC9E", "#DDB062"], roca: ["#6E4E22", "#A0783A"], mancha: "#7E5A28", liq: ["#F7D77A", "#C9902E"], liq2: "#D9A040", espuma: "#FFF1C0", cristal: ["#3FD6C8", "#FFD23F"] },
  // cueva de hielo: agua helada con orcas
  hielo: { fondos: ["#BFE8F7", "#A8DCF2", "#D4F0FA", "#9ED2EC"], roca: ["#2E5A86", "#5A8CC0"], mancha: "#3E6E9E", liq: ["#9EE9FF", "#2A7FD0"], liq2: "#3A96E0", espuma: "#FFFFFF", cristal: ["#E8FBFF", "#9EE9FF"] },
};
/** lo que está en el peligro y salta: cada lugar tiene el suyo */
const HUECO: Record<string, [string, string]> = { cueva: ["#2A1A40", "#150B24"], volcan: ["#2A1414", "#140808"], barco: ["#2A1A10", "#140A04"], pantano: ["#1E2A0E", "#0E1606"], piramide: ["#3A2A12", "#1E1408"], hielo: ["#1E3A5A", "#0E1E30"] };
const oscuro = (h: string, f = 0.88) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * f).toString(16).padStart(2, "0")).join("");

const txt = (size: number, color = "#FFFFFF", trazo = 8): React.CSSProperties => ({
  fontFamily: FONT_BIG, fontSize: size, color, WebkitTextStroke: `${trazo}px ${INK}`, paintOrder: "stroke fill", lineHeight: 1.02, textAlign: "center",
});

const useFuentes = () => {
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    const fs = [new FontFace("TnAnton", `url(${staticFile("fuentes/Anton-Regular.ttf")})`), new FontFace("TnInter", `url(${staticFile("fuentes/Inter.ttf")})`, { weight: "100 900" })];
    Promise.all(fs.map((x) => x.load())).then((l) => { l.forEach((x) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

// ---------------- piezas ----------------
const CuartoE: React.FC<{ y: number; fondo: string; lugar?: string }> = ({ y, fondo, lugar = "cueva" }) => {
  const piso = lugar === "hielo" ? ["#E8FBFF", "#A8D8F0"] : lugar === "piramide" ? ["#C9A05A", "#9A7838"] : lugar === "pantano" ? ["#7A5A2E", "#5A4020"] : ["#9A6234", "#6E4422"];
  return (
    <g>
      <rect x={X0} y={y} width={W} height={HC} rx={34} fill={fondo} stroke={INK} strokeWidth={10} />
      {lugar === "barco" ? Array.from({ length: 6 }, (_, i) => <line key={i} x1={X0 + 10} y1={y + 55 + i * 58} x2={X1 - 10} y2={y + 55 + i * 58} stroke={oscuro(fondo, 0.8)} strokeWidth={6} />)
        : lugar === "piramide" ? Array.from({ length: 5 }, (_, r) => <g key={r}><line x1={X0 + 10} y1={y + 70 + r * 64} x2={X1 - 10} y2={y + 70 + r * 64} stroke={oscuro(fondo, 0.8)} strokeWidth={6} />
            {Array.from({ length: 5 }, (_, c) => <line key={c} x1={X0 + 80 + c * 160 + (r % 2) * 80} y1={y + 6 + r * 64} x2={X0 + 80 + c * 160 + (r % 2) * 80} y2={y + 70 + r * 64} stroke={oscuro(fondo, 0.8)} strokeWidth={6} />)}</g>)
        : lugar === "pantano" ? [[0.2, 0.35], [0.62, 0.55], [0.85, 0.3]].map(([fx, fy], i) => <g key={i} fill="none" stroke={oscuro(fondo, 0.78)} strokeWidth={6}><ellipse cx={X0 + W * fx} cy={y + HC * fy} rx={60} ry={34} /><ellipse cx={X0 + W * fx} cy={y + HC * fy} rx={30} ry={16} /></g>)
        : [[0.12, 0.3, 50], [0.4, 0.62, 40], [0.68, 0.3, 46], [0.88, 0.66, 36], [0.25, 0.78, 30]].map(([fx, fy, r], i) => (
          <ellipse key={i} cx={X0 + W * fx} cy={y + HC * fy} rx={r} ry={r * 0.66} fill={oscuro(fondo)} />
        ))}
      <rect x={X0} y={y + HC - 30} width={W} height={30} fill={piso[0]} stroke={INK} strokeWidth={8} />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={X0 + 40 + i * 88} y1={y + HC - 30} x2={X0 + 60 + i * 88} y2={y + HC} stroke={piso[1]} strokeWidth={5} />)}
    </g>
  );
};

const Fuego: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M 0 -110 Q 50 -60 60 0 Q 60 60 0 64 Q -60 60 -60 0 Q -50 -50 -20 -70 Q -16 -40 0 -36 Q 10 -70 0 -110 Z" fill="#FF7A1A" stroke={INK} strokeWidth={8} />
    <path d="M 0 -50 Q 30 -20 32 10 Q 30 40 0 42 Q -30 40 -32 10 Q -26 -20 0 -50 Z" fill="#FFE32E" />
    <circle cx={-18} cy={4} r={11} fill="#FFFFFF" stroke={INK} strokeWidth={4} /><circle cx={18} cy={4} r={11} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
    <circle cx={-16} cy={6} r={5} fill={INK} /><circle cx={20} cy={6} r={5} fill={INK} />
    <path d="M -34 -14 L -6 -4 M 34 -14 L 6 -4" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <path d="M -16 26 L -8 20 L 0 28 L 8 20 L 16 26" stroke={INK} strokeWidth={5} fill="none" />
  </g>
);

const Tiburon: React.FC<{ x: number; y: number; s?: number; rot?: number; orca?: boolean }> = ({ x, y, s = 1, rot = 0, orca }) => {
  const c1 = orca ? "#26262E" : "#7C93AC", c2 = orca ? "#FFFFFF" : "#DDE8F2";
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M 80 0 L 140 -50 L 126 0 L 140 50 Z" fill={c1} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -110 0 Q -80 -66 20 -56 Q 100 -40 90 0 Q 100 40 20 56 Q -80 66 -110 0 Z" fill={c1} stroke={INK} strokeWidth={8} />
      <path d="M -100 8 Q -40 50 60 30 Q 0 54 -90 20 Z" fill={c2} />
      <path d="M -10 -54 L 20 -118 L 44 -50 Z" fill={c1} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {orca && <ellipse cx={-50} cy={-26} rx={20} ry={11} fill="#FFFFFF" />}
      <path d="M -106 6 L -60 -4 L -60 24 Z" fill="#5A1E22" stroke={INK} strokeWidth={6} />
      <path d="M -102 4 L -94 14 L -86 2 L -78 14 L -70 2 L -62 12" stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinejoin="round" />
      <circle cx={-56} cy={-22} r={12} fill="#FFFFFF" stroke={INK} strokeWidth={5} /><circle cx={-59} cy={-22} r={6} fill={INK} />
      <path d="M -74 -40 L -40 -32" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};
const Orca: React.FC<{ x: number; y: number; s?: number; rot?: number }> = (p) => <Tiburon {...p} orca />;
const Cocodrilo: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M 60 -10 Q 150 -20 170 10 Q 140 20 60 30 Z" fill="#4E8A3A" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -150 -6 L -40 -30 Q 70 -46 80 0 Q 70 46 -40 34 L -150 14 Z" fill="#5FA046" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -150 14 L -40 34 Q 30 40 60 24 Q 0 30 -40 22 Z" fill="#C9E08A" />
    <path d="M -146 4 L -134 -6 L -122 6 L -110 -8 L -98 6 L -86 -8 L -74 4" stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinejoin="round" />
    {[-20, 10, 40].map((xx) => <path key={xx} d={`M ${xx} -36 l 10 -16 l 10 16`} fill="#4E8A3A" stroke={INK} strokeWidth={5} />)}
    <circle cx={-50} cy={-40} r={16} fill="#FFE32E" stroke={INK} strokeWidth={5} /><rect x={-53} y={-50} width={6} height={20} rx={3} fill={INK} />
    <path d="M -72 -56 L -34 -48" stroke={INK} strokeWidth={7} strokeLinecap="round" />
  </g>
);
const Serpiente: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M 120 60 Q 60 100 20 50 Q -10 10 30 -20" fill="none" stroke={INK} strokeWidth={50} strokeLinecap="round" />
    <path d="M 120 60 Q 60 100 20 50 Q -10 10 30 -20" fill="none" stroke="#C0512E" strokeWidth={36} strokeLinecap="round" />
    <path d="M 120 60 Q 60 100 20 50 Q -10 10 30 -20" fill="none" stroke="#F2C14E" strokeWidth={12} strokeDasharray="14 22" />
    <path d="M -10 -60 Q 30 -110 76 -60 Q 90 -20 50 -10 Q 10 -6 -10 -30 Z" fill="#D9653A" stroke={INK} strokeWidth={7} />
    <path d="M -10 -30 L -50 -20 L -30 -10 Z" fill="#E0304A" stroke={INK} strokeWidth={4} />
    <circle cx={22} cy={-62} r={12} fill="#FFE32E" stroke={INK} strokeWidth={5} /><rect x={19} y={-70} width={6} height={16} rx={3} fill={INK} />
    <path d="M 4 -80 L 40 -74" stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </g>
);
type BichoPeligro = React.FC<{ x: number; y: number; s?: number; rot?: number }>;
const BICHOS: Record<string, BichoPeligro> = { cueva: Piranha, barco: Tiburon, pantano: Cocodrilo, piramide: Serpiente, hielo: Orca };

/** adornos de las paredes según el lugar */
const Adorno: React.FC<{ lugar: string; x: number; y: number; i: number; t: number; color: string }> = ({ lugar, x, y, i, t, color }) => {
  if (lugar === "barco") return (
    <g>
      <circle cx={x} cy={y} r={58} fill="#B0B8C4" stroke={INK} strokeWidth={9} />
      <circle cx={x} cy={y} r={40} fill="#5AC8F0" stroke={INK} strokeWidth={6} />
      <path d={`M ${x - 40} ${y + 6 + Math.sin(t * 3 + i) * 8} Q ${x} ${y - 10} ${x + 40} ${y + 6}`} stroke="#FFFFFF" strokeWidth={6} fill="none" />
      {[0, 90, 180, 270].map((a) => <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 49} cy={y + Math.sin((a * Math.PI) / 180) * 49} r={5} fill={INK} />)}
    </g>
  );
  if (lugar === "pantano") return (
    <g>
      <path d={`M ${x} ${y - 160} q ${20 + Math.sin(t + i) * 10} 80 0 170 q -20 60 6 120`} stroke="#4E8A3A" strokeWidth={14} fill="none" strokeLinecap="round" />
      {[0, 1, 2].map((q) => <ellipse key={q} cx={x + (q % 2 ? 18 : -18)} cy={y - 110 + q * 70} rx={22} ry={12} fill="#6FBF4A" stroke={INK} strokeWidth={4} transform={`rotate(${q % 2 ? 30 : -30} ${x} ${y - 110 + q * 70})`} />)}
      <path d={`M ${x - 26} ${y + 170} q 26 -50 52 0 z`} fill={color} stroke={INK} strokeWidth={5} />
      <rect x={x - 8} y={y + 168} width={16} height={26} fill="#F5E6C8" stroke={INK} strokeWidth={4} />
    </g>
  );
  if (lugar === "piramide") return (
    <g stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round">
      <rect x={x - 46} y={y - 70} width={92} height={150} rx={8} fill="#E8C47A" />
      <circle cx={x} cy={y - 34} r={14} fill="#3FD6C8" />
      <path d={`M ${x - 22} ${y + 4} q 22 -18 44 0 M ${x} ${y + 4} v 40 M ${x - 20} ${y + 56} h 40`} />
    </g>
  );
  if (lugar === "telarana") return <g stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.85}>{[0, 30, 60, 90].map((a) => <line key={a} x1={x} y1={y - 120} x2={x + Math.cos((a * Math.PI) / 180) * 120 * (i % 2 ? -1 : 1)} y2={y - 120 + Math.sin((a * Math.PI) / 180) * 120} />)}{[40, 80].map((r) => <path key={r} d={`M ${x} ${y - 120 + r} Q ${x + (i % 2 ? -1 : 1) * r * 0.6} ${y - 120 + r * 0.6} ${x + (i % 2 ? -1 : 1) * r} ${y - 120}`} />)}</g>;
  if (lugar === "ventana") return <g><rect x={x - 56} y={y - 70} width={112} height={130} rx={10} fill="#9ED8FF" stroke={INK} strokeWidth={9} /><line x1={x} y1={y - 70} x2={x} y2={y + 60} stroke={INK} strokeWidth={7} /><line x1={x - 56} y1={y - 5} x2={x + 56} y2={y - 5} stroke={INK} strokeWidth={7} /><path d={`M ${x - 46} ${y - 30} l 26 -30`} stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" /></g>;
  if (lugar === "tuberia") return <g><rect x={x - 22} y={y - 200} width={44} height={330} fill={color || "#8A9AA8"} stroke={INK} strokeWidth={8} /><rect x={x - 32} y={y - 40} width={64} height={30} rx={6} fill={oscuro(color || "#8A9AA8", 0.8)} stroke={INK} strokeWidth={7} /><path d={`M ${x + 22} ${y - 25} q 20 0 22 ${20 + ((t * 120) % 60)}`} stroke="#9EE6FF" strokeWidth={8} fill="none" /></g>;
  if (lugar === "cadena") return <g fill="none" stroke="#8A8A92" strokeWidth={9}>{[0, 1, 2, 3, 4].map((q) => <ellipse key={q} cx={x + Math.sin(t * 1.5 + i) * q * 3} cy={y - 150 + q * 46} rx={q % 2 ? 9 : 16} ry={26} />)}</g>;
  if (lugar === "hongo") return <g>{[[-20, 1], [24, 0.7]].map(([dx, k2], q) => <g key={q}><rect x={x + dx - 10 * k2} y={y + 100 - 60 * k2} width={20 * k2} height={60 * k2} fill="#F5E6C8" stroke={INK} strokeWidth={5} /><path d={`M ${x + dx - 44 * k2} ${y + 104 - 60 * k2} q ${44 * k2} ${-70 * k2} ${88 * k2} 0 z`} fill={color || "#E0405A"} stroke={INK} strokeWidth={6} /><circle cx={x + dx - 10 * k2} cy={y + 80 - 60 * k2} r={7 * k2} fill="#FFFFFF" /></g>)}</g>;
  if (lugar === "ojo_de_buey") return <Adorno lugar="barco" x={x} y={y} i={i} t={t} color={color} />;
  if (lugar === "liana") return <Adorno lugar="pantano" x={x} y={y} i={i} t={t} color={color} />;
  if (lugar === "jeroglifico") return <Adorno lugar="piramide" x={x} y={y} i={i} t={t} color={color} />;
  if (lugar === "carambano") return <Adorno lugar="hielo" x={x} y={y} i={i} t={t} color={color || "#E8FBFF"} />;
  if (lugar === "hielo") return (
    <g>
      <Cristal x={x} y={y} s={0.8} color={color} rot={i % 2 ? 16 : -16} />
      {[-30, 0, 30].map((dx, q) => <path key={dx} d={`M ${x + dx - 12} ${y - 150} L ${x + dx} ${y - 100 + q * 12} L ${x + dx + 12} ${y - 150} Z`} fill="#E8FBFF" stroke={INK} strokeWidth={4} />)}
    </g>
  );
  return <Cristal x={x} y={y} s={0.8} color={color} rot={i % 2 ? 16 : -16} />;
};

/** lo que lleva al piso de arriba: escalera, cuerda, lianas, escalones, tubo o elevador */
const Subida: React.FC<{ tipo: string; x: number; i: number; t: number; Fi: { sube: number; arriba: number }; color: string }> = ({ tipo, x, i, t, Fi, color }) => {
  const top = sueloY(i + 1) - 60, bot = sueloY(i) + 30, hueco = <rect x={x - 70} y={cuartoY(i + 1) + HC - 32} width={140} height={STEP - HC + 46} fill="#2A1A40" />;
  if (tipo === "cuerda" || tipo === "liana") {
    const verde = tipo === "liana", sw = Math.sin(t * 1.4 + i) * 6;
    return (
      <g>
        {hueco}
        <path d={`M ${x} ${top - 20} Q ${x + sw} ${(top + bot) / 2} ${x - sw * 0.5} ${bot}`} stroke={INK} strokeWidth={28} fill="none" strokeLinecap="round" />
        <path d={`M ${x} ${top - 20} Q ${x + sw} ${(top + bot) / 2} ${x - sw * 0.5} ${bot}`} stroke={verde ? "#4E9A3A" : "#D9B26A"} strokeWidth={18} fill="none" strokeLinecap="round" />
        {verde ? Array.from({ length: 6 }, (_, q) => <ellipse key={q} cx={x + (q % 2 ? 22 : -22)} cy={top + 20 + q * 70} rx={24} ry={12} fill="#6FBF4A" stroke={INK} strokeWidth={4} transform={`rotate(${q % 2 ? 30 : -30} ${x} ${top + 20 + q * 70})`} />)
          : Array.from({ length: 7 }, (_, q) => <circle key={q} cx={x} cy={top + 20 + q * 64} r={13} fill="#B8904A" stroke={INK} strokeWidth={4} />)}
      </g>
    );
  }
  if (tipo === "escalones") {
    return (
      <g>
        {hueco}
        {Array.from({ length: 8 }, (_, q) => {
          const yy = bot - 20 - q * 56, xx = x + (q % 2 ? 26 : -26);
          return <rect key={q} x={xx - 50} y={yy} width={100} height={30} rx={8} fill={oscuro(color, 0.8)} stroke={INK} strokeWidth={6} />;
        })}
      </g>
    );
  }
  if (tipo === "tubo") {
    return (
      <g>
        {hueco}
        <rect x={x - 46} y={top - 20} width={92} height={bot - top + 20} rx={20} fill="#8A9AA8" stroke={INK} strokeWidth={9} />
        <rect x={x - 30} y={top - 20} width={18} height={bot - top + 20} fill="#C8D4DE" />
        {Array.from({ length: 5 }, (_, q) => <rect key={q} x={x - 56} y={top + 20 + q * 90} width={112} height={20} rx={6} fill="#6A7A88" stroke={INK} strokeWidth={6} />)}
      </g>
    );
  }
  if (tipo === "elevador") {
    const u = k(t, Fi.sube, Fi.arriba), py = lerp(sueloY(i), sueloY(i + 1), u);
    return (
      <g>
        {hueco}
        <line x1={x - 60} y1={top - 30} x2={x - 60} y2={bot} stroke="#6A7A88" strokeWidth={10} />
        <line x1={x + 60} y1={top - 30} x2={x + 60} y2={bot} stroke="#6A7A88" strokeWidth={10} />
        <line x1={x} y1={top - 40} x2={x} y2={py - 10} stroke={INK} strokeWidth={6} />
        <rect x={x - 80} y={py + 6} width={160} height={26} rx={8} fill={C.yellow} stroke={INK} strokeWidth={7} />
      </g>
    );
  }
  return (
    <g>
      {hueco}
      <line x1={x - 50} y1={top} x2={x - 42} y2={bot} stroke={C.woodDark} strokeWidth={20} />
      <line x1={x + 50} y1={top} x2={x + 42} y2={bot} stroke={C.woodDark} strokeWidth={20} />
      {Array.from({ length: 9 }, (_, q) => <line key={q} x1={x - 48} y1={top + 20 + q * 56} x2={x + 48} y2={top + 20 + q * 56} stroke={C.wood} strokeWidth={14} />)}
    </g>
  );
};

const Lampara: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const g = Math.sin(t * 1.6) * 8;
  return (
    <g transform={`rotate(${g} ${x} ${y})`}>
      <circle cx={x} cy={y + 110} r={170} fill="url(#luzNaranja)" opacity={0.7} />
      <line x1={x} y1={y} x2={x} y2={y + 70} stroke={INK} strokeWidth={6} />
      <path d={`M ${x - 34} ${y + 70} L ${x + 34} ${y + 70} L ${x + 26} ${y + 140} L ${x - 26} ${y + 140} Z`} fill="#FFE9A0" stroke={INK} strokeWidth={7} />
      <rect x={x - 38} y={y + 62} width={76} height={14} rx={5} fill="#5E3A1E" stroke={INK} strokeWidth={5} />
    </g>
  );
};

const Globo: React.FC<{ t: number; x: number; y: number; texto: string; a: number; b: number }> = ({ t, x, y, texto, a, b }) => {
  if (!texto || t < a || t > b) return null;
  const w = texto.length * 24 + 50;
  const xx = Math.min(X1 + 60 - w / 2, Math.max(X0 - 60 + w / 2, x));
  return (
    <g transform={`translate(${xx} ${y}) scale(${pop(t, a, 0.25) * (1 - k(t, b - 0.15, b))})`}>
      <rect x={-w / 2} y={-56} width={w} height={74} rx={24} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
      <path d={`M ${x - xx - 16} 16 L ${x - xx - 4} 46 L ${x - xx + 18} 16 Z`} fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={x - xx - 20} y={8} width={42} height={12} fill="#FFFFFF" />
      <text x={0} y={0} textAnchor="middle" fontFamily={FONT_BIG} fontSize={42} fill={INK}>{texto}</text>
    </g>
  );
};

const COLORES_OP = ["#F2A71B", C.blue, C.pink];
const Opcion: React.FC<{ t: number; x: number; y: number; i: number; texto: string; at: number; bien: boolean; revela: number; desastre: number; fuera: number }> = ({ t, x, y, i, texto, at, bien, revela, desastre, fuera }) => {
  const s = pop(t, at, 0.35) * (1 - k(t, fuera, fuera + 0.3));
  if (s <= 0) return null;
  const rev = t >= revela, mal = !bien && t >= desastre;
  const late = bien && rev ? 1 + Math.sin((t - revela) * 10) * 0.08 * (1 - k(t, revela, revela + 1.5)) : 1;
  const fill = bien && rev ? C.green : mal ? "#8A8A92" : COLORES_OP[i];
  const w = Math.max(156, texto.length * 19 + 34);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * late})`} opacity={mal ? 0.85 : 1}>
      <circle r={52} fill={bien && rev ? C.green : "#FFFFFF"} opacity={0.3} />
      <circle r={40} fill={fill} stroke={INK} strokeWidth={7} />
      <text y={17} textAnchor="middle" fontFamily={FONT_BIG} fontSize={50} fill="#FFFFFF" stroke={INK} strokeWidth={6} paintOrder="stroke">{bien && rev ? "✓" : "ABC"[i]}</text>
      <rect x={-w / 2} y={48} width={w} height={44} rx={22} fill={bien && rev ? "#D9F7E1" : "#FFFDF7"} stroke={INK} strokeWidth={6} />
      <text y={80} textAnchor="middle" fontFamily={FONT_BIG} fontSize={30} fill={INK}>{texto}</text>
      {mal && <g stroke={C.red} strokeWidth={14} strokeLinecap="round" transform={`scale(${pop(t, desastre, 0.3)})`}><line x1={-34} y1={-34} x2={34} y2={34} /><line x1={34} y1={-34} x2={-34} y2={34} /></g>}
    </g>
  );
};

/** un camino equivocado y su desastre */
const Trampa: React.FC<{ tipo: typeof TRAMPAS[number]; x: number; j: number; t: number; at: number; liq: string; lava: boolean; lugar: string; hueco?: [string, string]; Bicho: BichoPeligro }> = ({ tipo, x, j, t, at, liq, lava, lugar, hueco: hq, Bicho }) => {
  const y = cuartoY(j), piso = sueloY(j);
  const [hueco, hondo] = hq ?? HUECO[lugar] ?? HUECO.cueva;
  if (tipo === "puerta") {
    const abre = outC(k(t, at, at + 0.25)), chorro = k(t, at + 0.05, at + 0.5);
    const arco = `M ${x - 70} ${piso} L ${x - 70} ${y + 250} Q ${x - 70} ${y + 190} ${x} ${y + 190} Q ${x + 70} ${y + 190} ${x + 70} ${y + 250} L ${x + 70} ${piso} Z`;
    return (
      <g>
        <path d={arco} fill={lava ? "#1E1212" : hueco} stroke={INK} strokeWidth={9} />
        <g transform={`translate(${x - 70} 0) scale(${1 - abre * 0.8} 1) translate(${-(x - 70)} 0)`}>
          <path d={arco} fill={lava ? "#4A3A3E" : C.wood} stroke={INK} strokeWidth={9} />
          {lava
            ? <g fill="none" strokeLinecap="round">
                <path d={`M ${x - 40} ${y + 230} L ${x - 10} ${y + 280} L ${x - 30} ${y + 330} L ${x + 10} ${piso - 10}`} stroke="#FF8A2A" strokeWidth={7} />
                <path d={`M ${x + 30} ${y + 220} L ${x + 15} ${y + 270} L ${x + 40} ${y + 310}`} stroke="#FFC34A" strokeWidth={5} />
                <line x1={x - 66} y1={y + 300} x2={x + 66} y2={y + 300} stroke="#2E2226" strokeWidth={6} />
              </g>
            : <>{[-35, 0, 35].map((dx) => <line key={dx} x1={x + dx} y1={y + 205} x2={x + dx} y2={piso - 4} stroke={C.woodDark} strokeWidth={6} />)}
                <circle cx={x + 52} cy={y + 290} r={11} fill={C.yellow} stroke={INK} strokeWidth={5} /></>}
        </g>
        {chorro > 0 && <g opacity={1 - k(t, at + 2.5, at + 3.2)}>
          <path d={`M ${x - 60} ${y + 220} Q ${x + chorro * 200} ${y + 210} ${x + chorro * 280} ${piso + 30} L ${x - 60} ${piso + 30} Z`} fill={liq} stroke={INK} strokeWidth={6} />
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={x - 40 + chorro * (100 + i * 50)} cy={y + 230 + i * 30 + Math.sin(t * 20 + i) * 8} r={14} fill={lava ? "#FFF1A8" : "#FFFFFF"} />)}
        </g>}
      </g>
    );
  }
  if (tipo === "cuerda") {
    const cae = k(t, at + 0.2, at + 0.95);
    return (
      <g>
        <ellipse cx={x} cy={y + 6} rx={60} ry={20} fill={hueco} stroke={INK} strokeWidth={6} />
        <path d={`M ${x} ${y + 6} Q ${x + 6} ${y + 60} ${x + 4} ${y + 180}`} stroke="#D9B26A" strokeWidth={16} fill="none" />
        <g transform={`translate(${cae * 30} ${cae * cae * 420}) rotate(${cae * 40} ${x + 4} ${y + 180})`} opacity={1 - k(cae, 0.8, 1)}>
          <path d={`M ${x + 4} ${y + 180} Q ${x + 12} ${y + 250} ${x - 4} ${y + 300}`} stroke="#D9B26A" strokeWidth={16} fill="none" />
          <circle cx={x - 4} cy={y + 312} r={16} fill="#D9B26A" stroke={INK} strokeWidth={5} />
        </g>
        {t > at + 0.2 && t < at + 0.65 && <g stroke={C.yellow} strokeWidth={6} strokeLinecap="round">{[0, 60, 120, 180, 240, 300].map((a) => <line key={a} x1={x + 4} y1={y + 180} x2={x + 4 + Math.cos((a * Math.PI) / 180) * 40} y2={y + 180 + Math.sin((a * Math.PI) / 180) * 40} />)}</g>}
      </g>
    );
  }
  if (tipo === "tunel") {
    const u = k(t, at, at + 1.2), sale = u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0;
    return (
      <g>
        <ellipse cx={x} cy={piso - 80} rx={74} ry={84} fill={hueco} stroke={INK} strokeWidth={9} />
        <ellipse cx={x} cy={piso - 70} rx={50} ry={60} fill={lava ? "#5A1E0E" : hondo} />
        {sale > 0 && <Bicho x={x} y={piso - 90 - sale * 50} s={0.4 + sale * 0.5} rot={-10} />}
      </g>
    );
  }
  // rocas: pasadizo con piedras que se vienen abajo
  const cae = k(t, at + 0.1, at + 0.7);
  return (
    <g>
      <path d={`M ${x - 64} ${piso} L ${x - 64} ${y + 230} Q ${x} ${y + 180} ${x + 64} ${y + 230} L ${x + 64} ${piso} Z`} fill={hueco} stroke={INK} strokeWidth={9} />
      {[[-40, 0], [0, 10], [40, 0], [-20, 40], [20, 40]].map(([dx, dy], i) => {
        const yy = lerp(y + 150 + dy * 0.3 - (i % 2) * 20, piso - 34 - dy, outC(k(cae, i * 0.08, 0.6 + i * 0.08)));
        return <circle key={i} cx={x + dx} cy={yy} r={30} fill={lava ? "#4A3A3E" : "#8A7A90"} stroke={INK} strokeWidth={6} />;
      })}
      {cae > 0 && cae < 1 && <circle cx={x} cy={piso - 40} r={60 + cae * 60} fill="#D9CBB8" opacity={0.5 * (1 - cae)} />}
    </g>
  );
};

const Arana: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g>
    <line x1={x} y1={y - 110} x2={x} y2={y + Math.sin(t * 2) * 20} stroke="#FFFFFF" strokeWidth={4} />
    <g transform={`translate(${x} ${y + 20 + Math.sin(t * 2) * 20})`}>
      {[-1, 1].map((d) => [0, 1, 2].map((i) => <path key={`${d}${i}`} d={`M 0 0 Q ${d * 40} ${-20 + i * 18} ${d * 60} ${10 + i * 18}`} stroke={INK} strokeWidth={7} fill="none" />))}
      <circle r={34} fill="#3A2A48" stroke={INK} strokeWidth={6} />
      <circle cx={-12} cy={-6} r={8} fill="#FF3B3B" /><circle cx={12} cy={-6} r={8} fill="#FF3B3B" />
    </g>
  </g>
);
const Murcielago: React.FC<{ t: number; x: number; y: number; f: number }> = ({ t, x, y, f }) => {
  const a = 0.6 + Math.abs(Math.sin(t * 9 + f)) * 0.5;
  return (
    <g transform={`translate(${x + Math.sin(t * 1.3 + f) * 14} ${y + Math.sin(t * 2.1 + f) * 8}) scale(1 ${a})`}>
      <path d="M 0 0 q -40 -30 -76 8 q 30 -6 40 16 q 16 -18 36 -18 q 20 0 36 18 q 10 -22 40 -16 q -36 -38 -76 -8 z" fill="#3A2A48" stroke={INK} strokeWidth={5} />
      <circle cx={-10} cy={2} r={5} fill="#FF3B3B" /><circle cx={10} cy={2} r={5} fill="#FF3B3B" />
    </g>
  );
};
const Monstruo: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 1.6) * 8})`}>
    <ellipse cx={0} cy={40} rx={150} ry={110} fill="#5A2A7A" stroke={INK} strokeWidth={9} />
    <circle cx={-50} cy={10} r={30} fill="#FFE32E" stroke={INK} strokeWidth={6} /><circle cx={50} cy={10} r={30} fill="#FFE32E" stroke={INK} strokeWidth={6} />
    <circle cx={-46 + Math.sin(t) * 6} cy={14} r={12} fill={INK} /><circle cx={54 + Math.sin(t) * 6} cy={14} r={12} fill={INK} />
    <path d="M -70 70 Q 0 110 70 70 L 60 62 L 44 84 L 28 66 L 12 88 L -4 68 L -20 88 L -36 66 L -52 84 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
);

// ---------------- el volcán: cono con cielo atrás, roca negra con grietas de lava y humo ----------------
const conoX = (y: number, top: number) => 450 + Math.max(0, y - (cuartoY(top) - 160)) * 0.42; // medio ancho del cono a esa altura
const FondoVolcan: React.FC<{ t: number; top: number; cuartos: number[]; inicio: number; ultima: boolean }> = ({ t, top, cuartos, inicio, ultima }) => {
  const yC = cuartoY(top) - 160, yB = 2400;
  const ia = 540 - conoX(yC, top), da = 540 + conoX(yC, top);
  const cono = `M ${ia - 40} ${yC} Q ${ia - 10} ${yC - 30} ${ia + 30} ${yC - 10} L ${da - 30} ${yC - 10} Q ${da + 10} ${yC - 30} ${da + 40} ${yC} L ${540 + conoX(yB, top)} ${yB} L ${540 - conoX(yB, top)} ${yB} Z`;
  return (
    <g>
      {/* cielo al atardecer con humo */}
      <rect x={-400} y={yC - 1800} width={1880} height={4600 + top * STEP} fill="url(#cielo)" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const u = ((t * 0.06 + i / 6) % 1);
        return <circle key={i} cx={540 + Math.sin(i * 2.1) * 120 + u * 160} cy={yC - 60 - u * 900} r={90 + u * 220} fill="#5A4A5A" opacity={0.55 * (1 - u)} stroke={INK} strokeWidth={6} strokeOpacity={0.4 * (1 - u)} />;
      })}
      {/* el cono del volcán */}
      <path d={cono} fill="url(#basalto)" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      {Array.from({ length: 10 + top * 4 }, (_, i) => {
        const y = yC + 120 + ((i * 331) % (yB - yC - 200)), lado = i % 2 ? 1 : -1;
        const x = 540 + lado * (conoX(y, top) - 70 - ((i * 53) % 60));
        return <path key={i} d={`M ${x} ${y} l ${lado * -30} 50 l ${lado * 20} 40 l ${lado * -24} 60`} stroke="#FF8A1E" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.75 + Math.sin(t * 3 + i) * 0.25} />;
      })}
      {/* chispas que suben */}
      {Array.from({ length: 22 }, (_, i) => {
        const u = (t * 0.25 + i * 0.137) % 1;
        return <circle key={`s${i}`} cx={X0 + ((i * 197) % W) + Math.sin(t * 2 + i) * 20} cy={sueloY(0) + 200 - u * (STEP * (top + 1) + 400)} r={5 + (i % 3) * 2} fill="#FFD23F" opacity={0.9 * (1 - u)} />;
      })}
      {/* cámaras de roca */}
      {cuartos.map((i) => {
        const y = cuartoY(i), top_ = i === top && ultima;
        const f = ["#8A5048", "#7A4A52", "#93604A", "#7E4E44"][(i + inicio) % 4];
        return (
          <g key={`v${i}`}>
            <rect x={X0} y={y} width={W} height={HC} rx={60} fill={top_ ? "#E8A070" : f} stroke={INK} strokeWidth={10} />
            <rect x={X0 + 8} y={y + HC * 0.45} width={W - 16} height={HC * 0.5} rx={40} fill="#FF7A1A" opacity={0.18} />
            {[[0.15, 0.35, 46], [0.45, 0.25, 36], [0.72, 0.4, 50], [0.3, 0.7, 30]].map(([fx, fy, r], q) => (
              <path key={q} d={`M ${X0 + W * fx - r} ${y + HC * fy} l ${r * 0.6} ${-r * 0.7} l ${r * 0.9} ${r * 0.2} l ${r * 0.5} ${r * 0.6} l ${-r * 0.8} ${r * 0.5} Z`} fill={oscuro(f, 0.82)} />
            ))}
            {/* grietas brillantes en la pared */}
            <path d={`M ${X0 + 30} ${y + 120} l 40 30 l -10 40 l 36 30`} stroke="#FFB020" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.6 + Math.sin(t * 4 + i) * 0.3} />
            <path d={`M ${X1 - 30} ${y + 90} l -36 24 l 14 40 l -30 36`} stroke="#FFB020" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.6 + Math.cos(t * 4 + i) * 0.3} />
            {/* piso de piedra con grietas de lava */}
            <path d={`M ${X0} ${y + HC - 32} Q ${X0 + W * 0.25} ${y + HC - 40} ${X0 + W * 0.5} ${y + HC - 32} T ${X1} ${y + HC - 32} L ${X1} ${y + HC} L ${X0} ${y + HC} Z`} fill="#3A2622" stroke={INK} strokeWidth={8} />
            {[0.12, 0.38, 0.62, 0.86].map((fx, q) => <path key={q} d={`M ${X0 + W * fx} ${y + HC - 30} l 10 14 l -8 14`} stroke="#FF8A1E" strokeWidth={5} fill="none" />)}
            {/* estalactitas negras */}
            {[300, 470, 620, 780].map((x, q) => <path key={x} d={`M ${x - 18} ${y + 4} L ${x} ${y + 44 + (q % 2) * 22} L ${x + 18} ${y + 4} Z`} fill="#2A1A18" stroke={INK} strokeWidth={5} />)}
            {/* chorrito de lava que cae de la pared */}
            {i < top && <g>
              <circle cx={i % 2 ? 900 : 180} cy={y + 60} r={70} fill="url(#luzNaranja)" />
              <path d={`M ${i % 2 ? 900 : 180} ${y + 30} q 6 40 0 ${HC - 70}`} stroke="#FF8A1E" strokeWidth={16} fill="none" strokeLinecap="round" />
              <path d={`M ${i % 2 ? 900 : 180} ${y + 30} q 6 40 0 ${HC - 70}`} stroke="#FFE35A" strokeWidth={6} fill="none" strokeDasharray="10 22" strokeDashoffset={-t * 160} />
            </g>}
          </g>
        );
      })}
    </g>
  );
};

// ---------------- la portada ----------------
// Como un cartel: el lugar se reconoce de un vistazo, el personaje ENORME cayendo al peligro con cara de pánico,
// el bicho saltando por él y un título de 2 renglones cortos. Nada más (que se entienda en medio segundo).
const CIELO: Record<string, [string, string, string]> = {
  volcan: ["#2A0E2E", "#B8303A", "#FF9A3C"], cueva: ["#0E1A3A", "#2A4A8A", "#4FB0E8"], barco: ["#0E1E4A", "#3A6AB8", "#F2A05A"],
  pantano: ["#0E2A1A", "#2E6A3A", "#B8D86A"], piramide: ["#3A1A4A", "#E0604A", "#FFC86A"], hielo: ["#0E1E4A", "#4A8AD0", "#CFF2FF"],
};
const Lugarcito: React.FC<{ lugar: string; t: number; color?: string }> = ({ lugar, t, color }) => {
  if (lugar === "volcan") return (
    <g>
      {/* humo y cenizas */}
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={540 + (i - 2) * 120} cy={760 - i * 40 - (i % 2) * 60} r={120 + i * 20} fill="#3A2A34" opacity={0.75} stroke={INK} strokeWidth={8} />)}
      {/* el cono */}
      <path d="M -80 1920 L 330 1180 Q 360 1130 420 1140 L 660 1140 Q 720 1130 750 1180 L 1160 1920 Z" fill="url(#basaltoP)" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
      {/* cráter que brilla */}
      <ellipse cx={540} cy={1150} rx={210} ry={52} fill="#FF4A12" stroke={INK} strokeWidth={12} />
      <ellipse cx={540} cy={1146} rx={170} ry={34} fill="#FFD23F" />
      <circle cx={540} cy={1140} r={420} fill="url(#luzLava)" />
      {/* ríos de lava por las faldas */}
      {[[-1, 0], [1, 30], [-1, 80], [1, 120]].map(([l, d], i) => <path key={i} d={`M ${540 + l * (140 + d * 0.4)} 1180 q ${l * 40} 120 ${l * 10} 240 q ${l * -30} 140 ${l * 40} 320`} stroke="#FF7A1A" strokeWidth={30 - i * 4} fill="none" strokeLinecap="round" />)}
      {[[-1, 0], [1, 30]].map(([l, d], i) => <path key={i} d={`M ${540 + l * (140 + d * 0.4)} 1180 q ${l * 40} 120 ${l * 10} 240 q ${l * -30} 140 ${l * 40} 320`} stroke="#FFE35A" strokeWidth={9} fill="none" strokeLinecap="round" />)}
      {/* chorros que salen disparados */}
      {[-1, 1].map((l) => <path key={l} d={`M ${540 + l * 60} 1140 Q ${540 + l * 160} 900 ${540 + l * 330} 1010`} stroke="#FF8A1E" strokeWidth={26} fill="none" strokeLinecap="round" />)}
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={540 + Math.sin(i * 2.3) * 380} cy={700 + ((i * 137) % 520)} r={8 + (i % 4) * 5} fill={i % 2 ? "#FFD23F" : "#FF7A1A"} stroke={INK} strokeWidth={3} />)}
    </g>
  );
  if (lugar === "barco") return (
    <g>
      <g transform="rotate(-14 540 1300)">
        <path d="M 160 1150 L 920 1150 L 840 1360 L 240 1360 Z" fill="#B8603A" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
        <rect x={480} y={880} width={24} height={270} fill={C.woodDark} stroke={INK} strokeWidth={8} />
        <path d="M 504 900 L 700 1100 L 504 1100 Z" fill="#FFFDF7" stroke={INK} strokeWidth={9} />
        {[300, 420, 660, 780].map((x) => <circle key={x} cx={x} cy={1230} r={22} fill="#9EE6FF" stroke={INK} strokeWidth={7} />)}
      </g>
    </g>
  );
  if (lugar === "piramide") return <path d="M 60 1500 L 540 820 L 1020 1500 Z" fill="#E8BE6E" stroke={INK} strokeWidth={14} strokeLinejoin="round" />;
  if (lugar === "hielo") return <g>{[[180, 900], [540, 760], [900, 940]].map(([x, y], i) => <path key={i} d={`M ${x - 220} 1500 L ${x - 60} ${y} L ${x + 40} ${y + 80} L ${x + 220} 1500 Z`} fill={i === 1 ? "#E8FBFF" : "#BFE8F7"} stroke={INK} strokeWidth={12} strokeLinejoin="round" />)}</g>;
  if (lugar === "pantano") return <g>{[120, 960].map((x) => <g key={x}><rect x={x - 50} y={700} width={100} height={800} fill="#5A4020" stroke={INK} strokeWidth={10} /><circle cx={x} cy={700} r={190} fill="#3E7A2E" stroke={INK} strokeWidth={10} /></g>)}</g>;
  if (lugar === "castillo") return <g fill={color || "#9A8AA8"} stroke={INK} strokeWidth={12} strokeLinejoin="round">
    <rect x={160} y={1000} width={760} height={600} /><rect x={100} y={820} width={200} height={780} /><rect x={780} y={820} width={200} height={780} />
    {[100, 150, 200, 250, 780, 830, 880, 930].map((x) => <rect key={x} x={x} y={780} width={30} height={44} />)}
    <path d="M 440 1600 L 440 1260 Q 540 1160 640 1260 L 640 1600 Z" fill="#2A1A2A" /></g>;
  if (lugar === "edificio") return <g stroke={INK} strokeWidth={12}>
    <rect x={260} y={700} width={560} height={1000} fill={color || "#8AA0B8"} />
    {Array.from({ length: 18 }, (_, i) => <rect key={i} x={310 + (i % 3) * 170} y={760 + Math.floor(i / 3) * 140} width={110} height={80} fill={i % 4 ? "#FFE9A0" : "#3A4A5A"} strokeWidth={6} />)}</g>;
  if (lugar === "mina") return <g stroke={INK} strokeWidth={12} strokeLinejoin="round">
    <path d="M -40 1500 L 200 880 L 540 760 L 880 880 L 1120 1500 Z" fill={color || "#8A6A4A"} />
    <path d="M 320 1500 L 320 1150 Q 540 980 760 1150 L 760 1500 Z" fill="#1A1210" />
    <path d="M 300 1500 L 300 1140 Q 540 950 780 1140 L 780 1500" fill="none" stroke={C.woodDark} strokeWidth={34} /></g>;
  if (lugar === "casa") return <g stroke={INK} strokeWidth={12} strokeLinejoin="round">
    <rect x={220} y={1000} width={640} height={600} fill={color || "#E0A070"} /><path d="M 160 1020 L 540 720 L 920 1020 Z" fill="#B8503A" />
    <rect x={470} y={1260} width={140} height={340} fill={C.woodDark} /><rect x={290} y={1120} width={120} height={110} fill="#9ED8FF" /><rect x={670} y={1120} width={120} height={110} fill="#9ED8FF" /></g>;
  if (lugar === "arbol") return <Lugarcito lugar="pantano" t={t} />;
  if (lugar === "iceberg") return <Lugarcito lugar="hielo" t={t} />;
  // cueva: boca de la cueva con estalactitas
  return <g><path d="M -40 1500 L -40 700 Q 540 380 1120 700 L 1120 1500 Z" fill="#2A1A40" stroke={INK} strokeWidth={14} />
    {[200, 360, 540, 720, 880].map((x, i) => <path key={x} d={`M ${x - 40} ${560 + (i % 2) * 30} L ${x} ${700 + (i % 2) * 60} L ${x + 40} ${560 + (i % 2) * 30} Z`} fill="#5E3D96" stroke={INK} strokeWidth={8} />)}</g>;
};
const Portada: React.FC<{ p: EscapeProps; lava: boolean; t: number; Bicho: BichoPeligro; tema: typeof TEMAS.cueva; A: Aspecto }> = ({ p, lava, t, Bicho, tema, A }) => {
  const [a, b] = p.portada?.length ? p.portada : p.titulo;
  const tam = (s: string) => Math.min(170, Math.round(1500 / Math.max(6, (s || "").length)));
  const forma = p.escenario?.portada?.forma || p.lugar;
  const cielo = p.escenario?.cielo ?? CIELO[forma] ?? CIELO[p.lugar] ?? CIELO.cueva;
  // pánico: ojos enormes mirando abajo al peligro, boca abierta, cejas de miedo, temblando
  const lado = p.parte === 2 ? -1 : 1;
  const pose: Partial<TonoProps> = p.parte === 3
    ? { eyes: "wide", mouth: "O", brow: -28, sweat: true, shiver: 1, handL: [-260, -1250], handR: [260, -1250], look: [0, -1] } // estira los brazos hacia la salida
    : { eyes: "wide", mouth: "O", brow: -28, sweat: true, shiver: 1, handL: [-340, -1180], handR: [340, -1120], look: [lado * 0.2, 1] };
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="cieloP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={cielo[0]} /><stop offset="0.55" stopColor={cielo[1]} /><stop offset="1" stopColor={cielo[2]} /></linearGradient>
          <linearGradient id="basaltoP" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1A1012" /><stop offset="0.5" stopColor="#4A2A26" /><stop offset="1" stopColor="#1A1012" /></linearGradient>
          <radialGradient id="luzLava"><stop offset="0" stopColor="#FFB020" stopOpacity={0.55} /><stop offset="1" stopColor="#FF4A12" stopOpacity={0} /></radialGradient>
          <radialGradient id="rayos"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.35} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0} /></radialGradient>
          <linearGradient id="liqP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={tema.liq[0]} /><stop offset="1" stopColor={tema.liq[1]} /></linearGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#cieloP)" />
        {/* rayos detrás del personaje: dirigen la mirada al centro */}
        {Array.from({ length: 18 }, (_, i) => { const g = (i / 18) * Math.PI * 2; return <path key={i} d={`M 540 860 L ${540 + Math.cos(g) * 1400} ${860 + Math.sin(g) * 1400} L ${540 + Math.cos(g + 0.12) * 1400} ${860 + Math.sin(g + 0.12) * 1400} Z`} fill="#FFFFFF" opacity={0.07} />; })}
        <Lugarcito lugar={forma} t={t} color={p.escenario?.portada?.color} />
        {/* el peligro abajo (en el volcán ya está en el cráter) */}
        {!(lava && forma === "volcan") && <>
          <path d={ola(1480, 46, 0)} fill="url(#liqP)" stroke={INK} strokeWidth={12} />
          {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={i * 98} cy={1466 + (i % 3) * 8} r={18 + (i % 4) * 6} fill={tema.espuma} />)}
        </>}
        {/* el bicho que salta por él */}
        {/* cada parte con otra pose: 1 cae, 2 del otro lado y el bicho más cerca, 3 colgado de la orilla con el bicho abajo */}
        <g transform={lado < 0 ? "translate(1080 0) scale(-1 1)" : undefined}>
          <Bicho x={lava && forma === "volcan" ? 860 : 830} y={(lava && forma === "volcan" ? 1130 : 1380) - (p.parte === 2 ? 120 : 0)} s={p.parte === 2 ? 1.6 : 1.35} rot={-35} />
        </g>
        {p.parte === 3 && <Bicho x={300} y={lava && forma === "volcan" ? 1180 : 1420} s={1.1} rot={30} />}
        {/* líneas de caída */}
        {[-150, -60, 60, 150].map((dx, i) => <line key={i} x1={540 + dx} y1={330 + (i % 2) * 40} x2={540 + dx} y2={520 + (i % 2) * 40} stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" opacity={0.8} />)}
        {/* el personaje enorme, de cabeza hacia el peligro */}
        <g transform={p.parte === 3 ? "translate(0 -80)" : `rotate(${lado * -18} 540 900)`}>
          {p.bicho ? <Criatura t={t + 2} x={540} y={1070} s={0.5} bicho={p.bicho} {...pose} /> : <Tono t={t + 2} x={540} y={1070} s={0.5} aspecto={A} {...pose} />}
        </g>
        {/* en la parte 3, la salida arriba: luz del día */}
        {p.parte === 3 && <g><circle cx={540} cy={560} r={260} fill="url(#rayos)" /><rect x={420} y={500} width={240} height={110} rx={20} fill="#9ED8FF" stroke={INK} strokeWidth={9} /><path d={`M 420 580 Q 540 550 660 580 L 660 610 L 420 610 Z`} fill="#6CC35A" /></g>}
        {/* gotas de sudor que salen volando */}
        {[[300, 560], [790, 600], [250, 720]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} q 18 30 0 44 q -18 -14 0 -44 z`} fill="#9EE6FF" stroke={INK} strokeWidth={5} />)}
      </svg>
      {/* qué quiz es */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 46, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "6px 30px 10px", background: C.yellow, border: `8px solid ${INK}`, borderRadius: 22, boxShadow: `0 9px 0 ${INK}`, transform: "rotate(-2deg)", ...txt(p.quiz && p.quiz.length > 16 ? 50 : 60, INK, 0) }}>🧠 QUIZ {p.quiz || "DE CULTURA GENERAL"}</div>
      </div>
      {/* título: 2 renglones, letras enormes */}
      <div style={{ position: "absolute", left: 24, right: 24, top: 190, transform: "rotate(-4deg)", ...txt(tam(a), "#FFFFFF", 18) }}>{a}</div>
      <div style={{ position: "absolute", left: 24, right: 24, top: 190 + tam(a) * 1.05, transform: "rotate(-4deg)", ...txt(tam(b), lava ? "#FFC21A" : C.yellow, 18) }}>{b}</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 90, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "8px 46px 14px", background: C.red, border: `9px solid ${INK}`, borderRadius: 30, boxShadow: `0 12px 0 ${INK}`, transform: "rotate(3deg)", ...txt(100, "#FFFFFF", 12) }}>PARTE {p.parte}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- el video ----------------
export const Escape: React.FC<EscapeProps> = (p) => {
  useFuentes();
  const f = useCurrentFrame();
  const t = f / FPS_ESCAPE;
  const T = tiempos(p);
  const { V, F } = T;
  const E = p.escenario;
  const tema = E ? {
    fondos: E.paredes?.length ? E.paredes : TEMAS.cueva.fondos, roca: E.roca ?? TEMAS.cueva.roca, mancha: oscuro((E.roca ?? TEMAS.cueva.roca)[0], 0.8),
    liq: E.peligro.color, liq2: oscuro(E.peligro.color[1], 0.85), espuma: E.peligro.espuma || "#FFFFFF", cristal: [E.colorAdorno || "#9EE6FF", E.colorAdorno || "#FFE32E"],
  } : TEMAS[p.lugar] ?? TEMAS.cueva;
  const lava = E ? !!E.peligro.lava : p.lugar === "volcan";
  const conoVolcan = E ? E.portada?.forma === "volcan" && lava : lava;
  const textura = E ? ({ tablas: "barco", ladrillos: "piramide", tronco: "pantano", hielo: "hielo", metal: "barco" } as Record<string, string>)[E.textura || ""] ?? "cueva" : p.lugar;
  const adorno = E ? E.adorno || "cristal" : p.lugar;
  const subida = E?.subida || (["escalera", "cuerda", "escalones"] as const)[(p.parte - 1) % 3];
  const luz = E ? E.luz || "antorcha" : p.lugar === "barco" ? "lampara" : p.lugar === "hielo" ? "nada" : "antorcha";
  const A = { ...aspectoPara(p.nombre, p.lugar), ...(p.look ?? {}) };
  const n = p.pisos.length;
  const BichoE: BichoPeligro | null = E?.bicho ? ({ x, y, s = 1, rot = 0 }) => <g transform={`rotate(${rot} ${x} ${y})`}><Criatura t={t + 5} x={x} y={y + 90 * s} s={0.24 * s} bicho={E.bicho as Bicho} eyes="open" mouth="grin" brow={22} look={[-0.6, -0.5]} handL={[-250, -600]} handR={[250, -600]} /></g> : null;
  const Bicho: BichoPeligro = BichoE ?? (lava ? Fuego : BICHOS[p.lugar] ?? Piranha);
  const at = (id: string) => V[id] ?? { s: -99, e: -99 };

  // en qué piso va
  let j = 0;
  for (let i = 0; i < n; i++) if (t >= F[i].t0) j = i;
  const fj = F[j], pj = p.pisos[j];
  const slotX = (i: number) => SLOTS[p.pisos[i].correcta] ?? SLOTS[1];
  const bajaDe = (i: number) => (i === 0 ? 420 : slotX(i - 1) + (slotX(i - 1) > 540 ? -130 : 130)); // dónde queda parado al llegar

  // el peligro: sube despacio en cada pregunta y rápido cuando él escapa
  let liq = sueloY(0) + 20;
  for (let i = 0; i < n; i++) {
    const Fi = F[i];
    if (t < Fi.t0) break;
    const hasta = i + 1 < n ? F[i + 1].t0 + 0.3 : Fi.logro + 3;
    liq = t < Fi.camina ? lerp(sueloY(i) + 20, sueloY(i) - 17, k(t, Fi.t0, Fi.camina)) : lerp(sueloY(i) - 17, sueloY(i + 1) + 20, io(k(t, Fi.camina, hasta)));
  }
  if (t > T.final) liq -= 40 * k(t, T.final, T.fin);

  // cámara: acercada al principio, luego sube piso por piso
  const z0 = lerp(2.1, 1, io(k(t, T.abre, T.abre + 1.0)));
  let cy = lerp(sueloY(0) - 150, 1000, io(k(t, T.abre, T.abre + 1.0)));
  let cx = lerp(420, 540, io(k(t, T.abre, T.abre + 1.0)));
  for (let i = 0; i < n; i++) cy -= STEP * io(k(t, F[i].arriba, F[i].arriba + 1.4));
  const z = z0 + (t > T.final ? 0.06 * k(t, T.final, T.fin) : 0);
  const sacude = (a: number, fuerza = 16) => (t > a && t < a + 0.5 ? Math.sin(t * 90) * fuerza * (1 - k(t, a, a + 0.5)) : 0);
  const sx = sacude(PORTADA + 0.15, 12) + F.reduce((s, Fi) => s + sacude(Fi.desastre, 18), 0);
  const mundo = `translate(${540 + sx} 960) scale(${z}) translate(${-cx} ${-cy})`;

  // personaje
  const antes = t < F[0]?.t0;
  let px = bajaDe(j), py = sueloY(j), walk = 0;
  let pose: Partial<TonoProps> = { eyes: "wide", mouth: "O", brow: -16, sweat: true, shiver: 0.5, handL: [-200, -880], handR: [200, -880], look: [0.3, -0.3] };
  if (!antes) {
    pose = { eyes: "up", mouth: "o", brow: -10, sweat: true, handL: [-250, -420], handR: [170, -1030], look: [0.4, -0.9] };
    if (t >= fj.cuenta) pose = { eyes: "wide", mouth: "chatter", brow: -16, sweat: true, shiver: 0.4, handL: [-200, -780], handR: [200, -780], look: [0.7, -0.4] };
    if (t >= fj.elige - 0.2) pose = { eyes: "open", mouth: "O", brow: -6, handL: [-250, -420], handR: [330, -1060], look: [0.9, -0.3] };
    if (t >= fj.desastre) pose = { eyes: "wide", mouth: "O", brow: -18, sweat: true, shiver: 0.3, handL: [-260, -900], handR: [260, -900], look: [-0.8, 0] };
    if (t >= fj.desastre + 0.6) pose = { ...pose, look: [0.8, 0.2] };
    if (t >= fj.camina) {
      px = lerp(bajaDe(j), slotX(j), io(k(t, fj.camina, fj.sube))); walk = t < fj.sube ? (t - fj.camina) * 2.2 : 0;
      pose = { eyes: "wide", mouth: "O", brow: -14, sweat: true, handL: [-150, -500], handR: [150, -500], look: [slotX(j) > bajaDe(j) ? 0.8 : -0.8, -0.4] };
    }
    if (t >= fj.sube) {
      px = slotX(j);
      const u = k(t, fj.sube, fj.arriba), paso = Math.sin(u * Math.PI * 8);
      py = lerp(sueloY(j), sueloY(j + 1), u);
      pose = { eyes: "squint", mouth: "chatter", brow: -12, sweat: true, handL: [-130, -900 - paso * 120], handR: [130, -900 + paso * 120], look: [0, -1] };
    }
    if (t >= fj.arriba) {
      const dest = slotX(j) + (slotX(j) > 540 ? -130 : 130);
      px = lerp(slotX(j), dest, io(k(t, fj.arriba, fj.arriba + 0.6))); py = sueloY(j + 1);
      pose = { eyes: "closed", mouth: "flat", brow: 2, handL: [-250, -420], handR: [250, -420] };
      if (t >= fj.logro && p.ultima && j === n - 1) pose = { eyes: "happy" as TonoProps["eyes"], mouth: "O", brow: 6, handL: [-260, -1000], handR: [260, -1000] };
    }
    if (t >= T.final && !p.ultima) pose = { eyes: "wide", mouth: "O", brow: -18, sweat: true, shiver: 0.6, handL: [-200, -880], handR: [200, -880], look: [0, -1] };
  }
  // resbalón en la escalera (en pisos alternos)
  const resb = fj.sube + (fj.arriba - fj.sube) * 0.5;
  const caida = j % 2 === 0 && t > resb && t < resb + 0.8 ? Math.sin(k(t, resb, resb + 0.8) * Math.PI) * 80 : 0;
  if (caida > 0) { py += caida; pose = { ...pose, eyes: "wide", mouth: "O", brow: -20, handL: [-150, -1000], handR: [150, -1000] }; }
  if (T.habla.some((id) => t >= at(id).s && t <= at(id).e)) pose = { ...pose, mouth: Math.sin(t * 28) > 0 ? "O" : "o" };

  // bichos que saltan
  const salto = (a: number) => { const u = k(t, a, a + 1.1); return u > 0 && u < 1 ? u : -1; };
  const saltos = F.flatMap((Fi) => [Fi.cuenta + 1.5, Fi.desastre + 0.6]).concat([T.final + 1]);
  let sj = -1;
  for (const a of saltos) { const u = salto(a); if (u >= 0) { sj = u; break; } }
  const sm = k(t, resb - 0.1, resb + 0.9), muerde = j % 2 === 0 && sm > 0 && sm < 1;
  const fase = (t * 90) % 135;
  const cuenta = !antes && t >= fj.cuenta && t < fj.elige ? 5 - Math.floor(t - fj.cuenta) : 0;

  // sonidos
  const SFX: { s: string; t: number; v?: number }[] = [{ s: "alarma", t: PORTADA + 0.05, v: 0.5 }, { s: "golpe", t: PORTADA + 0.15, v: 0.9 }, { s: "whoosh", t: T.abre, v: 0.9 }];
  F.forEach((Fi, i) => {
    SFX.push({ s: "whoosh", t: Fi.t0, v: 0.8 }, { s: "pop", t: Fi.opA }, { s: "pop", t: Fi.opB }, { s: "pop", t: Fi.opC },
      ...[0, 1, 2, 3, 4].map((q) => ({ s: "tic", t: Fi.cuenta + q, v: 1.1 })),
      { s: "click", t: Fi.elige }, { s: "dings", t: Fi.revela }, { s: "puerta", t: Fi.desastre, v: 1 }, { s: "error", t: Fi.desastre + 0.1, v: 0.8 },
      { s: "boing", t: Fi.desastre + 0.4, v: 0.9 }, { s: "pasos", t: Fi.camina, v: 0.8 }, { s: "whoosh", t: Fi.arriba, v: 0.8 },
      { s: "logro", t: Fi.logro }, { s: "sello", t: Fi.logro + 0.05 });
    if (i % 2 === 0) { const r = Fi.sube + (Fi.arriba - Fi.sube) * 0.5; SFX.push({ s: "boing", t: r, v: 0.9 }, { s: "golpe", t: r + 0.15, v: 0.7 }); }
  });
  SFX.push({ s: p.ultima ? "logro" : "alarma", t: T.final, v: p.ultima ? 1 : 0.45 });

  const cuartos = Array.from({ length: n + 1 }, (_, i) => i);
  const top = n; // el cuarto de arriba: la salida o lo que viene en la siguiente parte

  return (
    <AbsoluteFill style={{ background: conoVolcan ? "#2A1A1C" : tema.roca[0], overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="luzNaranja"><stop offset="0" stopColor="#FFC24A" stopOpacity={0.9} /><stop offset="1" stopColor="#FFB347" stopOpacity={0} /></radialGradient>
          <radialGradient id="luzDia"><stop offset="0" stopColor="#FFF3B0" stopOpacity={0.75} /><stop offset="1" stopColor="#FFF3B0" stopOpacity={0} /></radialGradient>
          <linearGradient id="liq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={tema.liq[0]} /><stop offset="1" stopColor={tema.liq[1]} /></linearGradient>
          <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5B3A8A" /><stop offset="0.5" stopColor="#E0604A" /><stop offset="1" stopColor="#FFB45A" /></linearGradient>
          <linearGradient id="basalto" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1E1416" /><stop offset="0.5" stopColor="#3E2624" /><stop offset="1" stopColor="#1E1416" /></linearGradient>
          <linearGradient id="roca" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={tema.roca[0]} /><stop offset="0.5" stopColor={tema.roca[1]} /><stop offset="1" stopColor={tema.roca[0]} /></linearGradient>
        </defs>
        <g transform={mundo}>
          {conoVolcan ? <FondoVolcan t={t} top={top} cuartos={cuartos} inicio={p.inicio} ultima={p.ultima} /> : <>
          <rect x={-400} y={cuartoY(top) - 1400} width={1880} height={3400 + top * STEP} fill="url(#roca)" />
          {Array.from({ length: 40 + top * 8 }, (_, i) => {
            const x = (i * 263) % 1080, y = cuartoY(top) - 600 + ((i * 397) % (2400 + top * STEP)), r = 24 + ((i * 17) % 40);
            return <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.6} fill={tema.mancha} />;
          })}
          {cuartos.map((i) => <Adorno key={`c${i}`} lugar={adorno} x={i % 2 ? 1010 : 70} y={cuartoY(i) + 150} i={i} t={t} color={tema.cristal[i % 2]} />)}
          {cuartos.map((i) => {
            const y = cuartoY(i);
            return (
              <g key={`r${i}`}>
                <CuartoE y={y} fondo={i === top && p.ultima ? "#F2B266" : tema.fondos[(i + p.inicio) % tema.fondos.length]} lugar={textura} />
                {[405, 675].map((x, q) => <path key={x} d={`M ${x - 22} ${y + 4} L ${x} ${y + 60 + q * 20} L ${x + 22} ${y + 4} Z`} fill={oscuro(tema.fondos[(i + p.inicio) % 4], 0.75)} stroke={INK} strokeWidth={6} />)}
                {i < top && (luz === "lampara" ? <Lampara x={i % 2 ? 860 : 220} y={y + 40} t={t} /> : luz === "nada" ? null : <Antorcha x={i % 2 ? 895 : 185} y={y + 110} />)}
              </g>
            );
          })}
          </>}
          {/* lo de arriba */}
          {p.ultima ? (
            <g>
              <rect x={640} y={cuartoY(top) + 20} width={220} height={180} rx={20} fill="#9ED8FF" stroke={INK} strokeWidth={9} />
              <path d={`M 640 ${cuartoY(top) + 140} Q 750 ${cuartoY(top) + 110} 860 ${cuartoY(top) + 140} L 860 ${cuartoY(top) + 200} L 640 ${cuartoY(top) + 200} Z`} fill="#6CC35A" />
              <circle cx={810} cy={cuartoY(top) + 64} r={26} fill={C.yellow} />
              <circle cx={750} cy={cuartoY(top) + 120} r={280} fill="url(#luzDia)" />
              <text x={750} y={cuartoY(top) + 250} textAnchor="middle" fontFamily={FONT_BIG} fontSize={44} fill={C.yellow} stroke={INK} strokeWidth={7} paintOrder="stroke">SALIDA</text>
            </g>
          ) : p.arriba === "murcielagos" ? (
            <g><Murcielago t={t} x={330} y={cuartoY(top) + 140} f={0} /><Murcielago t={t} x={560} y={cuartoY(top) + 100} f={1.4} /><Murcielago t={t} x={790} y={cuartoY(top) + 150} f={2.6} /></g>
          ) : p.arriba === "monstruo" ? (
            <Monstruo x={720} y={cuartoY(top) + 180} t={t} />
          ) : (
            <Arana x={720} y={cuartoY(top) + 130} t={t} />
          )}

          {/* caminos de cada piso */}
          {p.pisos.map((pi, i) => {
            const Fi = F[i];
            const malos = [0, 1, 2].filter((q) => q !== pi.correcta);
            return (
              <g key={`p${i}`}>
                {/* cómo sube al piso de arriba (cambia en cada video) */}
                <Subida tipo={subida} x={slotX(i)} i={i} t={t} Fi={Fi} color={tema.cristal[0]} />
                {malos.map((q, w) => <Trampa key={q} tipo={TRAMPAS[(i * 2 + w + p.inicio) % TRAMPAS.length]} x={SLOTS[q]} j={i} t={t} at={Fi.desastre + w * 0.3} liq={tema.liq[0]} lava={lava} lugar={E ? "" : p.lugar} hueco={E ? [oscuro(tema.roca[0], 0.7), oscuro(tema.roca[0], 0.45)] : undefined} Bicho={Bicho} />)}
                {pi.opciones.slice(0, 3).map((o, q) => (
                  <Opcion key={q} t={t} x={SLOTS[q]} y={cuartoY(i) + 66} i={q} texto={o.toUpperCase()} at={[Fi.opA, Fi.opB, Fi.opC][q]} bien={q === pi.correcta} revela={Fi.revela} desastre={Fi.desastre} fuera={Fi.arriba} />
                ))}
              </g>
            );
          })}

          {/* cuenta atrás */}
          {cuenta > 0 && <g transform={`translate(540 ${cuartoY(j + 1) + HC / 2}) scale(${1 + (1 - k(t - fj.cuenta - (5 - cuenta), 0, 0.25)) * 0.25})`}>
            <circle r={70} fill="#1C2030" stroke={INK} strokeWidth={8} />
            <circle r={55} fill="none" stroke="#3B4052" strokeWidth={14} />
            <circle r={55} fill="none" stroke={cuenta <= 2 ? C.red : C.yellow} strokeWidth={14} strokeDasharray={`${2 * Math.PI * 55 * (1 - k(t, fj.cuenta, fj.elige))} 999`} transform="rotate(-90)" strokeLinecap="round" />
            <text y={30} textAnchor="middle" fontFamily={FONT_BIG} fontSize={84} fill="#FFFFFF">{cuenta}</text>
          </g>}

          {/* gotas y piedritas */}
          {[j, j + 1].map((ri) => [0.22, 0.71].map((fx, q) => {
            const y = cuartoY(ri) + 14 + ((t * 420 + ri * 97 + q * 211) % (HC - 50));
            return <path key={`${ri}${q}`} d={`M ${X0 + W * fx} ${y} q 8 14 0 20 q -8 -6 0 -20 z`} fill={lava ? "#FFB347" : tema.liq[0]} stroke={INK} strokeWidth={3} />;
          }))}
          {[PORTADA + 0.15, ...F.map((Fi) => Fi.desastre)].map((a0, m) => [0, 1, 2, 3, 4].map((q) => {
            const u = k(t, a0 + q * 0.06, a0 + q * 0.06 + 0.9);
            if (u <= 0 || u >= 1) return null;
            const ii = Math.max(0, m - 1);
            return <circle key={`${m}${q}`} cx={X0 + 120 + q * 150 + m * 40} cy={cuartoY(ii) + 10 + u * u * 420} r={8 + (q % 3) * 3} fill="#6B5A7A" stroke={INK} strokeWidth={3} />;
          }))}

          {/* personaje y sus globos */}
          {p.bicho ? <Criatura t={t + 2} x={px} y={py + 14} s={0.22} bicho={p.bicho} walk={walk} {...pose} /> : <Tono t={t + 2} x={px} y={py + 14} s={0.22} aspecto={A} walk={walk} {...pose} />}
          <Globo t={t} x={px} y={py - 330} texto={p.grito} a={at("G2").s} b={at("G2").e + 0.3} />
          {p.pisos.map((pi, i) => (
            <React.Fragment key={`g${i}`}>
              <Globo t={t} x={px} y={py - 330} texto={pi.piensa} a={at(`K${i}`).s} b={at(`K${i}`).e + 0.3} />
              <Globo t={t} x={px} y={py - 330} texto={`¡LA ${"ABC"[pi.correcta]}!`} a={at(`R${i}`).s} b={at(`R${i}`).e + 0.4} />
              {pi.alivio && <Globo t={t} x={px} y={py - 330} texto={pi.alivio} a={at(`X${i}`).s} b={at(`X${i}`).e + 0.3} />}
            </React.Fragment>
          ))}

          {/* el peligro */}
          <path d={ola(liq, 40, -fase)} fill="url(#liq)" opacity={0.94} stroke={INK} strokeWidth={8} />
          <path d={ola(liq + 70, 26, fase - 135)} fill={tema.liq2} opacity={0.45} />
          {Array.from({ length: 17 }, (_, i) => <circle key={i} cx={((i * 70 + t * 60) % 1190) - 50} cy={liq - 16 + Math.sin(t * 5 + i) * 8} r={14 + (i % 4) * 5} fill={tema.espuma} opacity={0.9} />)}
          {sj >= 0 && <Bicho x={lerp(720, 500, sj)} y={liq + 40 - Math.sin(sj * Math.PI) * 230} s={0.75} rot={lerp(-40, 40, sj)} />}
          {muerde && <Bicho x={slotX(j) + 60 - sm * 80} y={liq + 40 - Math.sin(sm * Math.PI) * Math.max(120, liq - py + 10)} s={0.8} rot={lerp(-60, 50, sm)} />}
          <Bicho x={300 + Math.sin(t * 0.8) * 200} y={liq + 200} s={0.6} rot={8} />
          {[[160, 100], [470, 170], [720, 90], [930, 200], [380, 290]].map(([x, d], i) => <circle key={i} cx={x} cy={liq + d - ((t * 60 + i * 30) % 80)} r={8 + (i % 3) * 6} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.7} />)}
          <rect x={-400} y={liq + 60} width={1880} height={3000} fill={tema.liq[1]} opacity={0.35} />
        </g>
      </svg>

      {/* alarma roja */}
      <AbsoluteFill style={{ background: C.red, opacity: t < PORTADA ? 0 : antes ? 0.18 + Math.abs(Math.sin(t * 6)) * 0.18 : t > T.final && !p.ultima ? Math.abs(Math.sin(t * 6)) * 0.14 : 0 }} />

      {/* textos grandes */}
      {antes && t >= PORTADA && <div style={{ position: "absolute", left: 0, right: 0, top: 1330, transform: `scale(${pop(t, PORTADA, 0.3)})`, opacity: 1 - k(t, T.abre, T.abre + 0.3), ...txt(120, "#FFFFFF", 14) }}>{p.titulo[0]}<br /><span style={{ color: C.yellow }}>{p.titulo[1]}</span></div>}
      {antes && t >= at("G1").s && <div style={{ position: "absolute", left: 0, right: 0, top: 1640, transform: `scale(${pop(t, at("G1").s, 0.3)})`, ...txt(70, "#FFFFFF", 11) }}>{p.parte === 1 ? <>¡{p.total} PREGUNTAS<br />PARA <span style={{ color: C.yellow }}>ESCAPAR!</span></> : <>PARTE <span style={{ color: C.yellow }}>{p.parte}</span></>}</div>}
      {F.map((Fi, i) => t >= Fi.logro && t < Fi.logro + 1.4 && !(p.ultima && i === n - 1) && (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 820, transform: `scale(${pop(t, Fi.logro, 0.3) * (1 - k(t, Fi.logro + 1.1, Fi.logro + 1.4))}) rotate(-6deg)`, ...txt(100, C.green, 13) }}>¡PISO {p.inicio + i + 1}<br />SUPERADO!</div>
      ))}
      {t >= T.final && (p.ultima
        ? <div style={{ position: "absolute", left: 0, right: 0, top: 700, transform: `scale(${pop(t, T.final, 0.35)}) rotate(-5deg)`, ...txt(150, C.green, 16) }}>¡ESCAPÓ!</div>
        : <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1600, transform: `scale(${pop(t, T.final, 0.3)})`, ...txt(78, "#FFFFFF", 12) }}>{p.finalTexto[0]}<br /><span style={{ color: C.yellow }}>{p.finalTexto[1]}</span></div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 760, transform: `scale(${pop(t, T.fin - 1.6, 0.3) * (1 + Math.sin(t * 8) * 0.04)}) rotate(-4deg)`, ...txt(110, C.yellow, 14) }}>PARTE {p.parte + 1} ➜</div>
        </>)}

      {/* pregunta arriba y dato curioso */}
      {!antes && t < fj.camina + 0.6 && (
        <div style={{ position: "absolute", left: 40, right: 40, top: 84, transform: `translateY(${(1 - outC(k(t, fj.t0, fj.t0 + 0.4))) * -280 + k(t, fj.camina, fj.camina + 0.5) * -320}px)`, padding: "16px 24px 20px", background: "#FFFDF7", border: `7px solid ${INK}`, borderRadius: 26, boxShadow: `0 9px 0 ${INK}` }}>
          <div style={{ ...txt(pj.pregunta.length > 60 ? 40 : 46, INK, 0) }}>{pj.pregunta.toUpperCase()}</div>
        </div>
      )}
      {!antes && t >= at(`D${j}`).s && t < fj.logro + 0.2 && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 84, transform: `translateY(${(1 - outC(k(t, at(`D${j}`).s, at(`D${j}`).s + 0.4))) * -300 + k(t, fj.logro, fj.logro + 0.2) * -320}px)`, padding: "16px 24px 20px", background: "#FFF6C8", border: `7px solid ${INK}`, borderRadius: 26, boxShadow: `0 9px 0 ${INK}` }}>
          <div style={{ ...txt(44, INK, 0) }}>💡 {pj.datoCorto.toUpperCase()}</div>
        </div>
      )}
      {!antes && <div style={{ position: "absolute", right: 60, top: 14, zIndex: 2, padding: "4px 18px", background: C.yellow, border: `5px solid ${INK}`, borderRadius: 16, transform: `scale(${t >= fj.logro ? 1 + (1 - k(t, fj.logro, fj.logro + 0.4)) * 0.5 : 1})`, ...txt(30, INK, 0) }}>{Math.min(p.total, p.inicio + j + 1 + (t >= fj.logro ? 1 : 0))}/{p.total}</div>}

      {/* portada: el primer cuadro, con el título grande */}
      {t < PORTADA && <Portada p={p} lava={lava} t={t} Bicho={Bicho} tema={tema} A={A} />}

      {/* sonidos */}
      <Audio src={staticFile("sfx/musica.wav")} loop volume={0.07} />
      {Object.keys(V).filter((id) => (p.durs[id] ?? 0) > 0).map((id) => (
        <Sequence key={id} from={Math.round(V[id].s * FPS_ESCAPE)} layout="none"><Audio src={staticFile(`${p.carpeta}/${id}.wav`)} volume={1} /></Sequence>
      ))}
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.t * FPS_ESCAPE))} layout="none"><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={0.8 * (s.v ?? 1)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
