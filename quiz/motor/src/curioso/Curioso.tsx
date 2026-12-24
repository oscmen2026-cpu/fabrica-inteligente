// Video del quiz: 8 preguntas, fondo de rayos de color, mini video arriba, pregunta y opciones en medio
// y el personaje de medio cuerpo abajo. Los datos llegan por inputProps (motor/curioso.mjs); las tomas, de ./actual.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { INK, P, k, pop, osc, clamp, outC, io, azar, tono, RayosToma, Signos, Brillos, Confeti, Letrero } from "./kit";
import { Personaje, Ficha, FICHA_EJEMPLO } from "./Personaje";
import * as ACTUAL from "./actual";

export const FPS_C = 30;
// sin marca ni logo del canal en el video (Oscar, 22/12/2026: «quítale KUK ART»)
let ES: NonNullable<CuriosoProps["estilo"]> = {};
type Tramo = { s: number; e: number };
export type PreguntaC = { p: string; clave?: string; opciones: string[]; ok: number; explica: string; ver?: { txt: string; cifra?: string; bandera?: string; svg?: string } };
export type TiemposC = { total: number; gancho: Tramo; cierre: Tramo; preguntas: { s: number; e: number; voz: Tramo; cuenta: Tramo; revela: Tramo }[] };
export type CuriosoProps = {
  tema: string;
  gancho: { txt: string; clave?: string };
  cierre: { txt: string; clave?: string };
  preguntas: PreguntaC[];
  personaje: Ficha;
  tiempos: TiemposC;
  audios: { src: string; s: number; env: number[] }[];
  logo?: string;
  /** frase viral de la portada (primer cuadro del video) */
  portada?: { txt: string; clave?: string };
  /** composición propia de cada video (la elige la biblioteca): lado del personaje, pose, patrón del fondo y tamaño */
  estilo?: { lado?: "izq" | "der"; pose?: string; fondo?: string; escala?: number;
    /** lo demás que cambia de un video a otro: colores, marco, botones, acomodo, cinta de la portada, entrada y cierre */
    paleta?: number; marco?: number; boton?: number; arriba?: boolean; cinta?: number; intro?: number; sello?: number; frase?: number };
  /** música de este video; si falta, la de siempre */
  musica?: string;
};
export const duracionCurioso = (p: CuriosoProps) => Math.max(30, Math.ceil((p.tiempos?.total || 10) * FPS_C));

type Toma = React.FC<{ t: number; d: number }>;
const TOMAS: Toma[][] = ((ACTUAL as unknown as { TOMAS?: Toma[][] }).TOMAS) || [];
const SFX_TOMAS: { s: string; q: number; toma: number; t: number; v?: number }[] = ((ACTUAL as unknown as { SFX?: { s: string; q: number; toma: number; t: number; v?: number }[] }).SFX) || [];

// fondos: cada video lleva su propia paleta y la baraja distinto (ver ordenFondos), para que no salgan todos iguales
const PALETAS: string[][] = [
  ["#6A2FD6", "#E02E3E", "#0FAE9F", "#F2A900", "#2563DB", "#2E9E44", "#EE6A12", "#D9367F"], // clásica
  ["#4A1D96", "#0B4FA8", "#8C1C6B", "#006D77", "#B42318", "#1B6B4A", "#B45309", "#312E81"], // noche
  ["#00A0A0", "#F2612D", "#E63E66", "#0A9A74", "#E89200", "#1583AB", "#CF2338", "#7B2CBF"], // tropical
  ["#F0609A", "#8E5CE0", "#2FA9D3", "#F27B57", "#36B07A", "#DB58B2", "#5B7CF0", "#E89A1C"], // dulce
  ["#C8553D", "#28666E", "#A85B17", "#557A46", "#8D3B72", "#C98524", "#3B5B8C", "#9A3636"], // retro
  ["#E4007C", "#00843D", "#F15A24", "#6A1B9A", "#0099BD", "#CC0A20", "#E5A100", "#1B5FAA"], // fiesta
  ["#2D6A4F", "#BC6C25", "#4F8A3C", "#9C4A1A", "#1F5F78", "#A4403F", "#D08F2E", "#5B4B8A"], // selva
  ["#3A0CA3", "#8A16B5", "#D61F7A", "#3F5BE8", "#0077B6", "#C9184A", "#5A189A", "#0E8F8F"], // galaxia
  ["#CC1414", "#EE7300", "#3F8F29", "#8429D6", "#F04E82", "#1A92A0", "#C2410C", "#5C8A00"], // frutas
  ["#E8357F", "#00A3B5", "#6D28D9", "#F27200", "#0C93D1", "#0FA573", "#DB1A43", "#7C3AED"], // ochentera
  ["#0A6E8A", "#E4572E", "#17A398", "#B8336A", "#33658A", "#D98E04", "#6A4C93", "#2F9C4F"], // playa
  ["#7A1FA2", "#00897B", "#D84315", "#283593", "#AD1457", "#558B2F", "#0277BD", "#C77700"], // feria
  ["#1D3557", "#E63946", "#2A8C82", "#E76F51", "#5E3BA8", "#C98A12", "#0F7FA8", "#A3265A"], // marinera
  ["#9D174D", "#065F8B", "#C2570C", "#4D7C0F", "#6B21A8", "#0E8A72", "#B91C1C", "#3148C8"], // piñata
  ["#FF5D73", "#4C6FFF", "#00A884", "#A24BDB", "#F47C20", "#0091B3", "#E0438C", "#5D9C1F"], // chicle
  ["#533A7B", "#B0413E", "#2B7A78", "#C06014", "#3D5A98", "#8A5A9E", "#6A8D2F", "#A63D6B"], // otoño
];
const AMARILLOS = new Set(["#F2A900", "#E89200", "#E5A100", "#E89A1C"]);
let FONDOS: [string, string][] = PALETAS[0].map((c) => [c, tono(c, 1.16)]);
const ponPaleta = (semilla: string, fija?: number) => { if (fija !== undefined) { FONDOS = PALETAS[fija % PALETAS.length].map((c) => [c, tono(c, 1.16)]); return; } let h = 7; for (const ch of semilla) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; FONDOS = PALETAS[(h >>> 8) % PALETAS.length].map((c) => [c, tono(c, 1.16)]); };
/** orden de colores propio de cada video (semilla: tema + personaje + 1.ª pregunta). La portada y el cierre usan uno que no sea amarillo. */
const ordenFondos = (semilla: string) => {
  let h = 2166136261;
  for (const ch of semilla) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const sig = () => { h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9) >>> 0; return h / 4294967296; };
  const orden = FONDOS.map((_, i) => i);
  for (let i = orden.length - 1; i > 0; i--) { const j = Math.floor(sig() * (i + 1)); [orden[i], orden[j]] = [orden[j], orden[i]]; }
  const portada = [...orden].reverse().find((i) => !AMARILLOS.has(FONDOS[i][0]))!;
  return { preguntas: orden, portada };
};
const BIG = "TnAnton, Impact, sans-serif", TXT = "TnInter, Arial, sans-serif";

const useFuentes = () => {
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    const fs = [new FontFace("TnAnton", `url(${staticFile("fuentes/Anton-Regular.ttf")})`), new FontFace("TnInter", `url(${staticFile("fuentes/Inter.ttf")})`, { weight: "100 900" })];
    Promise.all(fs.map((x) => x.load())).then((l) => { l.forEach((x) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

const trazo = (px: number, color = "#FFFFFF"): React.CSSProperties => ({ fontFamily: BIG, color, WebkitTextStroke: `${px}px ${INK}`, paintOrder: "stroke fill" });

/** pinta en amarillo la palabra clave dentro del texto */
const ConClave: React.FC<{ txt: string; clave?: string }> = ({ txt, clave }) => {
  if (!clave) return <>{txt}</>;
  const i = txt.toLowerCase().indexOf(clave.toLowerCase());
  if (i < 0) return <>{txt}</>;
  return <>{txt.slice(0, i)}<span style={{ color: P.amarillo }}>{txt.slice(i, i + clave.length)}</span>{txt.slice(i + clave.length)}</>;
};

/** fondo animado; patron: rayos (el clásico), lunares, franjas, cuadros u ondas */
const FondoRayos: React.FC<{ t: number; c: [string, string]; patron?: string }> = ({ t, c, patron = "rayos" }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <rect width={1080} height={1920} fill={c[0]} />
    {patron === "lunares" ? (
      <g transform={`translate(${(t * 18) % 160} ${(t * 30) % 160})`}>
        {Array.from({ length: 9 * 14 }, (_, i) => { const cx = (i % 9) * 160 - 160 + (Math.floor(i / 9) % 2) * 80, cy = Math.floor(i / 9) * 160 - 160; return <circle key={i} cx={cx} cy={cy} r={48 + osc(t, 0.5, i * 0.07) * 6} fill={c[1]} />; })}
      </g>
    ) : patron === "franjas" ? (
      <g transform={`translate(${(t * 40) % 220} 0) rotate(-30 540 960)`}>
        {Array.from({ length: 22 }, (_, i) => <rect key={i} x={-1400 + i * 220} y={-1200} width={110} height={4400} fill={c[1]} />)}
      </g>
    ) : patron === "cuadros" ? (
      <g transform={`translate(${(t * 20) % 360} ${(t * 20) % 360})`}>
        {Array.from({ length: 6 * 8 }, (_, i) => { const cx = (i % 6) * 360 - 360, cy = Math.floor(i / 6) * 360 - 360; return <g key={i}><rect x={cx} y={cy} width={180} height={180} fill={c[1]} /><rect x={cx + 180} y={cy + 180} width={180} height={180} fill={c[1]} /></g>; })}
      </g>
    ) : patron === "ondas" ? (
      <g>
        {Array.from({ length: 12 }, (_, i) => { const y0 = i * 190 - 100; let d = `M -20 ${y0}`; for (let x = 0; x <= 1100; x += 60) d += ` L ${x} ${y0 + Math.sin(x / 120 + t * 1.6 + i) * 34}`; d += ` L 1100 ${y0 + 95} L -20 ${y0 + 95} Z`; return <path key={i} d={d} fill={c[1]} />; })}
      </g>
    ) : patron === "estrellas" ? (
      <g transform={`translate(${(t * 14) % 240} ${(t * 26) % 240})`}>
        {Array.from({ length: 7 * 10 }, (_, i) => <path key={i} transform={`translate(${(i % 7) * 240 - 240 + (Math.floor(i / 7) % 2) * 120} ${Math.floor(i / 7) * 240 - 240}) rotate(${t * 20 + i * 30}) scale(${i % 2 ? 1.5 : 2.1})`} d="M 0 -40 L 11 -12 L 40 -12 L 17 6 L 25 34 L 0 17 L -25 34 L -17 6 L -40 -12 L -11 -12 Z" fill={c[1]} />)}
      </g>
    ) : patron === "zigzag" ? (
      <g transform={`translate(0 ${(t * 34) % 260})`}>
        {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M -60 ${i * 260 - 300} ${Array.from({ length: 11 }, (_, j) => `L ${j * 120} ${i * 260 - 300 + (j % 2 ? 0 : 110)}`).join(" ")}`} fill="none" stroke={c[1]} strokeWidth={84} strokeLinejoin="miter" />)}
      </g>
    ) : patron === "rombos" ? (
      <g transform={`translate(${(t * 22) % 270} 0)`}>
        {Array.from({ length: 6 * 7 }, (_, i) => { const x = (i % 6) * 270 - 270 + (Math.floor(i / 6) % 2) * 135, y = Math.floor(i / 6) * 330; return <path key={i} d={`M ${x} ${y - 150} L ${x + 120} ${y} L ${x} ${y + 150} L ${x - 120} ${y} Z`} fill={c[1]} />; })}
      </g>
    ) : patron === "burbujas" ? (
      <g>{Array.from({ length: 26 }, (_, i) => { const r = 40 + azar(i + 50) * 120, y = 2100 - ((azar(i + 80) * 2300 + t * (40 + azar(i) * 60)) % 2300); return <circle key={i} cx={azar(i + 11) * 1080 + osc(t, 0.2, azar(i)) * 24} cy={y} r={r} fill={i % 3 ? c[1] : "none"} stroke={c[1]} strokeWidth={16} />; })}</g>
    ) : (
      <g transform={`rotate(${t * 6} 540 760)`}>
        {Array.from({ length: 20 }, (_, i) => { const a0 = (i / 20) * Math.PI * 2, a1 = a0 + Math.PI / 20; return <path key={i} d={`M 540 760 L ${540 + Math.cos(a0) * 2400} ${760 + Math.sin(a0) * 2400} L ${540 + Math.cos(a1) * 2400} ${760 + Math.sin(a1) * 2400} Z`} fill={c[1]} />; })}
      </g>
    )}
    {Array.from({ length: 14 }, (_, i) => { const x = azar(i) * 1080, y = azar(i + 30) * 1920, s = 6 + azar(i + 7) * 8, b = 0.5 + 0.5 * osc(t, 0.6 + azar(i), azar(i + 2)); return <path key={i} d={`M ${x} ${y - s} L ${x + s * 0.3} ${y - s * 0.3} L ${x + s} ${y} L ${x + s * 0.3} ${y + s * 0.3} L ${x} ${y + s} L ${x - s * 0.3} ${y + s * 0.3} L ${x - s} ${y} L ${x - s * 0.3} ${y - s * 0.3} Z`} fill="#FFFFFF" opacity={0.25 + 0.35 * b} />; })}
  </svg>
);

/** toma genérica (si falta una toma): signos de pregunta, brillo y el tema */
const TomaGenerica: React.FC<{ t: number; d: number; tema: string; i: number }> = ({ t, tema, i }) => (
  <g>
    <RayosToma t={t} c1={FONDOS[i % FONDOS.length][0]} c2={FONDOS[i % FONDOS.length][1]} />
    <circle cx={480} cy={300} r={150 + osc(t, 0.8) * 8} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
    <Letrero x={480} y={370} texto="?" size={220} color={P.amarillo} rot={osc(t, 0.6) * 8} />
    <Signos t={t} x={480} y={280} n={4} r={230} />
    <Brillos t={t} x={480} y={300} r={190} />
    <Letrero x={480} y={560} texto={tema.toUpperCase()} size={54} />
  </g>
);

/** el mini video de arriba: 4 tomas que cambian como cortes de cámara */
const MARCOS: [string, number, number][] = [[INK, 36, 0], ["#FFFFFF", 28, 0], ["#FFD23F", 60, 0], [INK, 6, -0.8], ["#2BE0C8", 20, 0], ["#FFFFFF", 80, 0.8]]; // color, esquinas, giro
const marcoDe = () => MARCOS[(ES.marco || 0) % MARCOS.length];
/** botones de respuesta: [fondo, texto, esquinas, esquinas de la letra, colores de A B C] */
const BOTONES: { bg: string[]; tx: string; r: number; rl: number; c: string[] }[] = [
  { bg: ["#FFFFFF"], tx: INK, r: 24, rl: 37, c: [P.rojo, P.azul, P.naranja] },
  { bg: ["#FFFFFF"], tx: INK, r: 48, rl: 37, c: [P.morado, P.rosa, P.turquesa] },
  { bg: ["#FFF3CF"], tx: INK, r: 8, rl: 8, c: ["#1F9E8F", "#E8622C", "#7A3FC4"] },
  { bg: ["#1B1436"], tx: "#FFFFFF", r: 24, rl: 18, c: ["#FF4D6D", "#23B5D3", "#F2A900"] },
  { bg: ["#FFE0E4", "#DDEBFF", "#FFEBCF"], tx: INK, r: 34, rl: 37, c: [P.rojo, P.azul, P.naranja] },
  { bg: ["#E3FFF4"], tx: INK, r: 48, rl: 18, c: ["#E0447C", "#6D28D9", "#0E8A72"] },
  { bg: ["#1D3557"], tx: "#FFFFFF", r: 48, rl: 37, c: ["#E63946", "#2A9D8F", "#E76F51"] },
];
const botonDe = () => BOTONES[(ES.boton || 0) % BOTONES.length];
/** los que celebran a los lados de la respuesta: gente y animales distintos en cada pregunta */
const invitado = (n: number, i: number): Ficha => {
  const z = (k: number) => azar(n * 7.3 + i * 31 + k), de = <X,>(l: X[], k: number): X => l[Math.floor(z(k) * l.length) % l.length], bicho = z(1) > 0.6;
  const [especie, piel, piel2] = de([["gato", "#F2A25C", "#FFF4E3"], ["perro", "#D9A35F", "#FFF0D9"], ["zorro", "#F0782C", "#FFF4E3"], ["oso", "#A9713F", "#E8C79B"], ["panda", "#FFFFFF", "#FFFFFF"], ["conejo", "#F7F2F4", "#FFFFFF"], ["leon", "#F2B84B", "#FFF0D0"], ["tigre", "#F58F2A", "#FFFFFF"], ["mono", "#96603A", "#F0C9A0"], ["rana", "#5FBF4A", "#D8F2A0"], ["ajolote", "#FFB7CB", "#F0568A"], ["pinguino", "#27324F", "#FFFFFF"], ["vaca", "#FFFFFF", "#F7B8C2"], ["robot", "#A9B8C9", "#22304A"], ["alien", "#7ED957", "#FFE14D"]], 2);
  const c = ["#E63946", "#2A9D8F", "#F4A261", "#457B9D", "#8E44AD", "#27AE60", "#F1C40F", "#2C6BED", "#FF6F91"];
  return { nombre: "x".repeat(60 + i), piel: bicho ? piel : de(["#F9D5B5", "#F2C29B", "#D9A070", "#C68653", "#8A5530", "#6B3F22"], 3), ...(bicho ? { especie, piel2 } : { cabeza: de([[1, 1], [0.92, 1.06], [1.08, 0.96]] as [number, number][], 4) }), cuerpo: 0.88 + z(5) * 0.25,
    cabello: { estilo: bicho ? "calvo" : de(["corto", "largo", "rizado", "copete", "coletas", "chongo", "afro", "trenzas", "hongo", "puntas", "ondulado", "cola", "melena"], 6), color: de(["#2B1B12", "#5A3A22", "#B5371F", "#E5B850", "#1C1C1C", "#D0D0D8"], 7) },
    cara: { lentes: z(8) > 0.75 ? de(["redondos", "cuadrados", "sol"], 9) : "no", pecas: !bicho && z(10) > 0.7, chapetes: z(11) > 0.6 }, ropa: { tipo: de(["playera", "sudadera", "camisa", "overol", "saco"], 12), color: de(c, 13), color2: de([...c, "#FFFFFF"], 14), patron: de(["", "", "rayas", "cuadros", "lunares"], 15), mangas: de(["cortas", "largas"], 16) } };
};
/** LA RESPUESTA EN GRANDE: su dibujo, su bandera o su número, con el nombre abajo */
const Respuesta: React.FC<{ t: number; ver: NonNullable<PreguntaC["ver"]>; n: number }> = ({ t, ver, n }) => {
  const [c1, c2] = FONDOS[(n + 3) % 8], e = pop(t, 0.05, 0.45), modo = (n + (ES.paleta || 0)) % 4, solo = !ver.svg && !ver.bandera && !ver.cifra;
  const W = 760, may = ver.txt.toUpperCase(), pal = may.split(" "), corte = solo || may.length > 20 ? (() => { if (pal.length < 2 || may.length <= (solo ? 11 : 20)) return [may]; let m = 1, mejor = 1e9; for (let i = 1; i < pal.length; i++) { const x = Math.max(pal.slice(0, i).join(" ").length, pal.slice(i).join(" ").length); if (x < mejor) { mejor = x; m = i; } } return [pal.slice(0, m).join(" "), pal.slice(m).join(" ")]; })() : [may];
  const largo = Math.max(...corte.map((x) => x.length)), z = Math.min(solo ? 170 : may.length <= 8 ? 108 : 78, (solo ? 700 : W - 90) / (largo * 0.52)), lh = z * 1.12, alto = corte.length * lh + z * 0.35, ancho = largo * z * 0.5 + 76, cy = solo ? 270 : 590 - alto / 2 - 14;
  const fondo = modo === 0 ? <RayosToma t={t} c1={c1} c2={c2} /> : modo === 1 ? <g><rect width={960} height={600} fill={c1} />{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={480} cy={260} r={Math.max(0, 640 - i * 72 + ((t * 50) % 72))} fill={i % 2 ? c1 : c2} />)}</g>
    : modo === 2 ? <g><rect width={960} height={600} fill={tono(c1, 0.55)} /><path d="M 480 -80 L 130 600 H 830 Z" fill="#FFFFFF" opacity={0.2} /><ellipse cx={480} cy={560} rx={420} ry={70} fill={tono(c1, 0.8)} />{[-1, 1].map((q) => <g key={q} transform={`translate(480 0) scale(${q} 1)`}>{[0, 1, 2].map((i) => <path key={i} d={`M ${500 - i * 52} -10 Q ${440 - i * 52 + osc(t, 0.4, i * 0.2) * 5} 300 ${500 - i * 52} 610 H 560 V -10 Z`} fill={i % 2 ? c2 : c1} stroke={INK} strokeWidth={5} />)}</g>)}</g>
    : <g><rect width={960} height={600} fill={c1} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${i * 130 - 300 + ((t * 40) % 130)} 600 L ${i * 130 - 60 + ((t * 40) % 130)} 0 h 62 l -240 600 Z`} fill={c2} />)}{Array.from({ length: 11 }, (_, i) => <path key={`b${i}`} d={`M ${i * 96 - 20} ${8 + Math.sin(i) * 4} h 74 l -37 62 Z`} fill={FONDOS[(n + i) % 8][0]} stroke={INK} strokeWidth={5} strokeLinejoin="round" />)}</g>;
  const M = 330, my = 218;
  return <g>{fondo}
    {[[128, 1], [832, -1]].map(([x, q], i) => <g key={x} transform={`translate(${x} ${418 - Math.abs(osc(t, 1.3, i * 0.25)) * 30}) scale(${q * 0.42} 0.42)`}><Personaje f={invitado(n + (ES.paleta || 0) * 9 + (ES.frase || 0), i)} x={0} y={0} t={t + i} habla={0.7} feliz={1} apunta={[330, -420]} pose="arriba" /></g>)}
    {!solo && <g transform={`translate(480 ${my}) scale(${Math.max(0.01, e) * (1 + osc(t, 0.9) * 0.025)}) rotate(${osc(t, 0.6) * 3})`}>
      {ver.bandera ? <g><rect x={-238} y={-180} width={476} height={360} rx={10} fill={INK} /><svg x={-230} y={-172} width={460} height={344} viewBox="0 0 640 480" preserveAspectRatio="none" dangerouslySetInnerHTML={{ __html: ver.bandera }} /></g>
        : ver.cifra ? <text y={ver.cifra.length > 5 ? 50 : 92} textAnchor="middle" fontFamily={BIG} fontSize={Math.min(300, 600 / (ver.cifra.length * 0.52))} fill={P.amarillo} stroke={INK} strokeWidth={22} style={{ paintOrder: "stroke" }}>{ver.cifra}</text>
          : <g><circle r={M / 2 + 22} fill="#FFFFFF" stroke={INK} strokeWidth={9} /><svg x={-M / 2 + 14} y={-M / 2 + 14} width={M - 28} height={M - 28} viewBox="0 0 32 32" dangerouslySetInnerHTML={{ __html: ver.svg || "" }} /></g>}
    </g>}
    {!(ver.cifra && ver.cifra.toUpperCase() === may) && <g transform={`translate(480 ${cy}) scale(${Math.max(0.01, pop(t, solo ? 0.05 : 0.28, 0.35))}) rotate(-2)`}><rect x={-ancho / 2} y={-alto / 2} width={ancho} height={alto} rx={18} fill={solo ? "#FFFFFF" : P.rojo} stroke={INK} strokeWidth={9} />{corte.map((x, i) => <text key={i} y={-alto / 2 + z * 0.17 + lh * (i + 0.84)} textAnchor="middle" fontFamily={BIG} fontSize={z} fill={solo ? c1 : "#FFFFFF"} stroke={INK} strokeWidth={Math.max(8, z * 0.09)} style={{ paintOrder: "stroke" }}>{x}</text>)}</g>}
    <Confeti t={t} n={50} /><Brillos t={t} x={480} y={230} r={250} n={9} /></g>;
};
/** cuándo empieza y cuánto dura cada toma. Si la pregunta trae su respuesta para enseñar, la 4.ª toma empieza justo al revelarla */
const tramoToma = (p: { s: number; e: number; revela: Tramo }, i: number, hayVer: boolean) => { if (!hayVer) { const d = (p.e - p.s) / 4; return { s: p.s + i * d, d }; } const d = (p.revela.s - p.s) / 3; return i < 3 ? { s: p.s + i * d, d } : { s: p.revela.s, d: p.e - p.revela.s }; };
const MiniVideo: React.FC<{ ver?: PreguntaC["ver"]; r?: number; t: number; tema: string; q: number; s: number; e: number; modo: "pregunta" | "gancho" | "cierre" }> = ({ ver, r, t, tema, q, s, e, modo }) => {
  const V = modo === "pregunta" && r ? ver : undefined, tr = (j: number) => tramoToma({ s, e, revela: { s: r || e, e } }, j, !!V);
  const i = [3, 2, 1].find((j) => t >= tr(j).s) || 0, d = tr(i).d;
  const tt = t - tr(i).s;
  const corte = k(tt, 0, 0.12);
  const Tm = modo === "pregunta" ? TOMAS[q]?.[i] : undefined;
  return (
    <div style={{ position: "absolute", left: 60, top: ES.arriba && modo === "pregunta" ? 402 : 205, width: 960, height: 600, borderRadius: marcoDe()[1], overflow: "hidden", border: `10px solid ${marcoDe()[0]}`, transform: `rotate(${marcoDe()[2]}deg)`, boxShadow: `0 ${marcoDe()[0] === INK ? 14 : 12}px 0 ${INK}${marcoDe()[0] === INK ? "" : `, 0 0 0 6px ${INK}`}`, boxSizing: "content-box", background: "#000" }}>
      <svg width={960} height={600} viewBox="0 0 960 600" style={{ display: "block", transform: `scale(${1 + (1 - outC(corte)) * 0.06})` }}>
        {modo === "gancho" ? <Intro t={t - s} tema={tema} /> : modo === "cierre" ? <Final t={t - s} /> : V && i === 3 ? <Respuesta t={tt} ver={V} n={q} /> : Tm ? <Tm t={tt} d={d} /> : <TomaGenerica t={tt} d={d} tema={tema} i={q + i} />}
      </svg>
      {/* destello del corte */}
      <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: modo === "pregunta" ? (1 - corte) * 0.55 : 0 }} />
      {/* marco de «grabando» */}
      <div style={{ position: "absolute", left: 22, top: 18, display: "flex", alignItems: "center", gap: 10, fontFamily: BIG, fontSize: 30, color: "#FFFFFF", WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill" }}>
        <div style={{ width: 22, height: 22, borderRadius: 11, background: P.rojo, border: `4px solid ${INK}`, opacity: osc(t, 1) > -0.3 ? 1 : 0.2 }} />
        {V && i === 3 ? "RESPUESTA" : modo === "pregunta" ? `TOMA ${i + 1}` : "EN VIVO"}
      </div>
    </div>
  );
};

const Intro0: React.FC<{ t: number; tema: string }> = ({ t, tema }) => (
  <g>
    <RayosToma t={t} c1={tono(FONDOS[1][0], 0.7)} c2={tono(FONDOS[1][0], 0.86)} />
    {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + t * 0.5, s = pop(t, 0.1 + i * 0.08); return <g key={i} transform={`translate(${480 + Math.cos(a) * 330} ${300 + Math.sin(a) * 210}) scale(${s}) rotate(${osc(t, 0.7, i * 0.1) * 15})`}><circle r={44} fill={[P.rojo, P.amarillo, P.turquesa, P.rosa][i % 4]} stroke={INK} strokeWidth={6} /><text y={24} textAnchor="middle" fontFamily={BIG} fontSize={64} fill="#FFFFFF" stroke={INK} strokeWidth={6} style={{ paintOrder: "stroke" }}>?</text></g>; })}
    <g transform={`translate(480 270) scale(${pop(t, 0, 0.45) * (1 + osc(t, 1.2) * 0.03)})`}>
      <circle r={150} fill={P.amarillo} stroke={INK} strokeWidth={10} />
      <text y={90} textAnchor="middle" fontFamily={BIG} fontSize={250} fill="#FFFFFF" stroke={INK} strokeWidth={16} style={{ paintOrder: "stroke" }}>8</text>
    </g>
    <Letrero x={480} y={545} texto={tema.toUpperCase()} size={62} s={pop(t, 0.4)} />
    <Brillos t={t} x={480} y={270} r={190} n={8} />
  </g>
);

const Final0: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <RayosToma t={t} c1={FONDOS[5][0]} c2={FONDOS[5][1]} />
    <Confeti t={t} n={60} />
    <g transform={`translate(480 300) scale(${pop(t, 0.1, 0.45)}) rotate(${osc(t, 0.7) * 6})`}>
      <circle r={170} fill="#FFFFFF" stroke={INK} strokeWidth={10} />
      <text y={100} textAnchor="middle" fontFamily={BIG} fontSize={280} fill={P.rojo} stroke={INK} strokeWidth={14} style={{ paintOrder: "stroke" }}>?</text>
    </g>
    <Brillos t={t} x={480} y={300} r={220} n={10} />
  </g>
);

const Intro: React.FC<{ t: number; tema: string }> = ({ t, tema }) => {
  const n = (ES.intro || 0) % 4, f = (i: number) => FONDOS[i % 8][0], tx = (x: number, y: number, z: number, s: string, c = "#FFFFFF", k0 = 0) => <text key={`${x}-${y}`} x={x} y={y} textAnchor="middle" fontFamily={BIG} fontSize={z} fill={c} stroke={INK} strokeWidth={Math.max(8, z * 0.07)} style={{ paintOrder: "stroke" }} transform={`translate(${x} ${y - z * 0.36}) scale(${pop(t, k0, 0.4)}) translate(${-x} ${-(y - z * 0.36)})`}>{s}</text>;
  if (n === 0) return <Intro0 t={t} tema={tema} />;
  if (n === 1) return <g><rect width={960} height={600} fill={tono(f(2), 0.75)} />{Array.from({ length: 8 }, (_, i) => { const x = 135 + (i % 4) * 230, y = 165 + Math.floor(i / 4) * 190, s = pop(t, 0.1 + i * 0.12); return <g key={i} transform={`translate(${x} ${y + osc(t, 0.8, i * 0.12) * 9}) scale(${s}) rotate(${osc(t, 0.6, i * 0.1) * 6})`}><rect x={-88} y={-78} width={176} height={156} rx={24} fill={f(i)} stroke={INK} strokeWidth={8} /><text y={46} textAnchor="middle" fontFamily={BIG} fontSize={128} fill="#FFFFFF" stroke={INK} strokeWidth={11} style={{ paintOrder: "stroke" }}>{i + 1}</text></g>; })}<Letrero x={480} y={560} texto={tema.toUpperCase()} size={66} s={pop(t, 0.9)} /></g>;
  if (n === 2) return <g><rect width={960} height={600} fill={f(3)} /><g transform="translate(480 300)">{Array.from({ length: 12 }, (_, i) => <circle key={i} r={620 - i * 52 + ((t * 40) % 52)} fill={i % 2 ? f(3) : tono(f(3), 0.82)} />)}</g>{tx(480, 330, tema.length > 13 ? 104 : tema.length > 8 ? 140 : 190, tema.toUpperCase(), P.amarillo)}{tx(480, 470, 84, "¿CUÁNTO SABES?", "#FFFFFF", 0.35)}<Brillos t={t} x={480} y={270} r={330} n={12} /></g>;
  return <g><rect width={960} height={600} fill={tono(f(6), 0.8)} />{[-1, 1].map((q) => <path key={q} d={`M ${480 + q * 330} 640 L ${480 + q * 330 + osc(t, 0.4, q) * 200 - 190} -40 L ${480 + q * 330 + osc(t, 0.4, q) * 200 + 190} -40 Z`} fill="#FFFFFF" opacity={0.17} />)}{["A", "B", "C"].map((l, i) => <g key={l} transform={`translate(${220 + i * 260} ${250 - Math.abs(osc(t, 0.9, i * 0.16)) * 46}) scale(${pop(t, 0.1 + i * 0.14)}) rotate(${osc(t, 0.6, i * 0.2) * 9})`}><circle r={108} fill={botonDe().c[i]} stroke={INK} strokeWidth={10} /><text y={56} textAnchor="middle" fontFamily={BIG} fontSize={156} fill="#FFFFFF" stroke={INK} strokeWidth={13} style={{ paintOrder: "stroke" }}>{l}</text></g>)}<Letrero x={480} y={530} texto={tema.toUpperCase()} size={72} s={pop(t, 0.5)} /></g>;
};
const Final: React.FC<{ t: number }> = ({ t }) => {
  const n = (ES.intro || 0) % 4, f = (i: number) => FONDOS[i % 8];
  if (n === 0) return <Final0 t={t} />;
  if (n === 1) return <g><RayosToma t={t} c1={f(4)[0]} c2={f(4)[1]} /><Confeti t={t} n={60} /><g transform={`translate(480 290) scale(${pop(t, 0.1, 0.45)}) rotate(${osc(t, 0.7) * 4})`} stroke={INK} strokeWidth={10} strokeLinejoin="round"><path d="M -110 -130 H -190 Q -190 10 -84 24 M 110 -130 H 190 Q 190 10 84 24" fill="none" strokeWidth={36} /><path d="M -110 -130 H -190 Q -190 10 -84 24 M 110 -130 H 190 Q 190 10 84 24" fill="none" stroke="#E5A100" strokeWidth={16} /><path d="M -122 -170 H 122 Q 122 60 0 74 Q -122 60 -122 -170 Z" fill={P.amarillo} /><path d="M -24 70 H 24 V 130 H -24 Z M -92 130 H 92 V 178 H -92 Z" fill="#E5A100" /><text y={-10} textAnchor="middle" fontFamily={BIG} fontSize={130} fill="#FFFFFF" strokeWidth={12} style={{ paintOrder: "stroke" }}>8/8</text></g><Brillos t={t} x={480} y={270} r={240} n={10} /></g>;
  if (n === 2) return <g><rect width={960} height={600} fill={tono(f(2)[0], 0.8)} /><Confeti t={t} n={60} />{Array.from({ length: 8 }, (_, i) => <g key={i} transform={`translate(${148 + (i % 4) * 222} ${200 + Math.floor(i / 4) * 210}) scale(${pop(t, 0.1 + i * 0.09)})`}><circle r={82} fill={i % 3 === 2 ? P.rojo : P.verde} stroke={INK} strokeWidth={9} /><path d={i % 3 === 2 ? "M -30 -30 L 30 30 M 30 -30 L -30 30" : "M -36 2 L -10 30 L 38 -28"} fill="none" stroke="#FFFFFF" strokeWidth={21} strokeLinecap="round" strokeLinejoin="round" /></g>)}</g>;
  return <g><RayosToma t={t} c1={f(7)[0]} c2={f(7)[1]} /><Confeti t={t} n={60} /><g transform={`translate(480 300) scale(${pop(t, 0.1, 0.45)}) rotate(${osc(t, 0.7) * 4})`}><path d="M -250 -150 H 250 Q 290 -150 290 -110 V 70 Q 290 110 250 110 H -60 L -150 200 L -140 110 H -250 Q -290 110 -290 70 V -110 Q -290 -150 -250 -150 Z" fill="#FFFFFF" stroke={INK} strokeWidth={11} strokeLinejoin="round" />{[-140, 0, 140].map((x, i) => <circle key={x} cx={x} cy={-20 - Math.abs(osc(t, 1, i * 0.15)) * 34} r={38} fill={f(i + 1)[0]} stroke={INK} strokeWidth={8} />)}</g></g>;
};

const Cabecera: React.FC<{ t: number; tema: string; n: number; total: number }> = ({ t, tema, n, total }) => (
  <>
    <div style={{ position: "absolute", left: 60, top: 60, transformOrigin: "0% 50%", transform: `rotate(${-2 + osc(t, 0.4) * 1}deg) scale(${1 + osc(t, 0.9) * 0.02})`, background: P.rojo, border: `6px solid ${INK}`, borderRadius: 14, padding: "6px 22px 10px", boxShadow: `0 8px 0 ${INK}`, maxWidth: 720, ...trazo(7), fontSize: Math.min(64, Math.floor(640 / (tema.length * 0.5))), lineHeight: 1.05, textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "clip" }}>
      {tema.toUpperCase()}
    </div>
    {n > 0 && <div style={{ position: "absolute", left: 818, top: 62, width: 170, height: 92, borderRadius: 46, background: "#FFFFFF", border: `6px solid ${INK}`, boxShadow: `0 8px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BIG, fontSize: 56, color: INK }}>
      {n}<span style={{ color: "#8A84A0", fontSize: 40, marginLeft: 4 }}>/{total}</span>
    </div>}
  </>
);

const CINTAS = ["¿CUÁNTAS ACIERTAS?", "¿TE ATREVES?", "NO HAGAS TRAMPA", "¿SACAS 8 DE 8?", "PONTE A PRUEBA", "¿PASAS O REPRUEBAS?", "PIENSA RÁPIDO", "RETA A TU FAMILIA", "¿ERES EXPERTO?", "SIN BUSCAR EN GOOGLE"];
const SELLOS: [number, number, string][] = [[70, 125, "#FFC21F"], [760, 125, "#FF6F91"], [70, 40, "#22C6B6"], [760, 40, "#FFC21F"]];
/** PORTADA: primer cuadro del video (sirve de miniatura) y se saca aparte como portada.jpg */
const Portada: React.FC<{ tema: string; frase: { txt: string; clave?: string }; ficha: Ficha; n: number; fondo: [string, string]; estilo: NonNullable<CuriosoProps["estilo"]> }> = ({ tema, frase, ficha, n, fondo, estilo }) => {
  const der = estilo.lado === "der";
  const largo = frase.txt.length;
  const fs = largo > 34 ? 104 : largo > 24 ? 122 : 142;
  return (
    <AbsoluteFill>
      <FondoRayos t={0} c={[tono(fondo[0], 0.88), fondo[1]]} patron={estilo.fondo} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><radialGradient id="pvin" cx="50%" cy="45%" r="70%"><stop offset="55%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#0B0620" stopOpacity={0.5} /></radialGradient></defs>
        <rect width={1080} height={1920} fill="url(#pvin)" />
        {/* signos de pregunta alrededor */}
        {((estilo.sello || 0) % 2 ? [[620, 330, -18, 0.8], [140, 420, 14, 0.9], [90, 1010, 10, 0.8], [960, 1060, -12, 1.1], [300, 270, 8, 0.7]] : [[420, 330, -18, 0.8], [930, 420, 14, 0.9], [90, 1010, 10, 0.8], [960, 1060, -12, 1.1], [820, 250, 8, 0.7]]).map(([x, y, r, e], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${e})`}>
            <circle r={62} fill={[P.amarillo, P.turquesa, P.rosa, P.rojo, P.amarillo][i]} stroke={INK} strokeWidth={8} />
            <text y={34} textAnchor="middle" fontFamily={BIG} fontSize={92} fill="#FFFFFF" stroke={INK} strokeWidth={8} style={{ paintOrder: "stroke" }}>?</text>
          </g>
        ))}
        <Brillos t={0.6} x={540} y={720} r={430} n={10} />
      </svg>
      <Cabecera t={0} tema={tema} n={0} total={n} />
      {/* sello de número de preguntas */}
      <div style={{ position: "absolute", left: SELLOS[(estilo.sello || 0) % 4][0], top: 300, width: 250, height: 250, borderRadius: SELLOS[(estilo.sello || 0) % 4][1], background: SELLOS[(estilo.sello || 0) % 4][2], border: `10px solid ${INK}`, boxShadow: `0 12px 0 ${INK}`, transform: "rotate(-10deg)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ ...trazo(14), fontSize: 150, lineHeight: 0.9 }}>{n}</div>
        <div style={{ ...trazo(7), fontSize: 40, letterSpacing: 2 }}>PREGUNTAS</div>
      </div>
      {/* la frase gancho */}
      <div style={{ position: "absolute", left: 60, width: 960, top: 560, height: 420, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", transform: "rotate(-3deg)" }}>
        <div style={{ ...trazo(18), fontSize: fs, lineHeight: 1.02, textTransform: "uppercase" }}><ConClave txt={frase.txt} clave={frase.clave} /></div>
      </div>
      {/* reto en cinta */}
      <div style={{ position: "absolute", left: (estilo.cinta || 0) % 2 ? 120 : 300, top: 1010, background: [P.rojo, P.azul, P.morado, P.verdeOsc][(estilo.cinta || 0) % 4], border: `7px solid ${INK}`, borderRadius: 18, boxShadow: `0 10px 0 ${INK}`, padding: "10px 34px 16px", transform: `rotate(${(estilo.cinta || 0) % 2 ? -4 : 4}deg)`, ...trazo(9), fontSize: 62, whiteSpace: "nowrap" }}>{CINTAS[(estilo.cinta || 0) % CINTAS.length]}</div>
      {/* opciones de muestra */}
      {["A", "B", "C"].map((l, i) => (
        <div key={l} style={{ position: "absolute", left: der ? 85 : 715, top: 1190 + i * 112, width: 280, height: 88, background: botonDe().bg[i % botonDe().bg.length], border: `6px solid ${INK}`, borderRadius: botonDe().r, boxShadow: `0 8px 0 ${INK}`, display: "flex", alignItems: "center", gap: 18, paddingLeft: 16, transform: `rotate(${[-2, 1.5, -1][i]}deg)` }}>
          <div style={{ width: 58, height: 58, borderRadius: botonDe().rl * 0.8, background: botonDe().c[i], border: `5px solid ${INK}`, ...trazo(6), fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>{l}</div>
          <div style={{ ...trazo(0, botonDe().tx), fontSize: 52, letterSpacing: 4 }}>???</div>
        </div>
      ))}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={der ? "translate(1080 0) scale(-1 1)" : undefined}>
          <Personaje f={ficha} x={300} y={1400} t={0.4} habla={0.75} apunta={[620, 760]} feliz={1} s={1.12 * (estilo.escala || 1)} pose={estilo.pose} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const Curioso: React.FC<CuriosoProps> = (props) => {
  useFuentes();
  const frame = useCurrentFrame();
  const t = frame / FPS_C;
  const { tiempos: T, preguntas: Q } = props;
  const ficha = props.personaje?.ropa ? props.personaje : FICHA_EJEMPLO;
  const estilo = props.estilo || {};
  const der = estilo.lado === "der";

  // ¿en qué parte vamos?
  const qi = T.preguntas.findIndex((p) => t >= p.s && t < p.e);
  const enCierre = t >= T.cierre.s;
  const modo: "gancho" | "pregunta" | "cierre" = qi >= 0 ? "pregunta" : enCierre ? "cierre" : "gancho";
  ponPaleta(`${ficha.nombre || ""}|${Q[0]?.p || ""}|${Q[1]?.p || ""}`, estilo.paleta);
  ES = estilo;
  const colores = ordenFondos(`${props.tema}|${ficha.nombre || ""}|${Q[0]?.p || ""}`);
  const fondoPortada = FONDOS[colores.portada];
  const fondo = modo === "pregunta" ? FONDOS[colores.preguntas[qi % FONDOS.length]] : fondoPortada;
  const tramo = modo === "pregunta" ? T.preguntas[qi] : modo === "cierre" ? T.cierre : T.gancho;

  // boca: lo fuerte que suena la voz en este cuadro
  let habla = 0;
  for (const a of props.audios) { const f = frame - Math.round(a.s * FPS_C); if (f >= 0 && f < a.env.length) habla = Math.max(habla, a.env[f]); }

  // golpe de entrada en cada pregunta
  const entra = modo === "pregunta" ? pop(t, tramo.s, 0.35) : 1;

  let centro: React.ReactNode = null;
  let apunta: [number, number] = [560, 1150];
  let feliz = 0;
  let explica: React.ReactNode = null;
  if (modo === "pregunta") {
    const q = Q[qi], tq = T.preguntas[qi];
    const rev = t >= tq.revela.s;
    const pr = pop(t, tq.revela.s, 0.35);
    feliz = rev ? 1 : 0;
    centro = (
      <>
        <div style={{ position: "absolute", left: 50, width: 980, top: estilo.arriba ? 182 : 838, height: 200, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", ...trazo(11), fontSize: q.p.length > 70 ? 54 : q.p.length > 48 ? 62 : 72, lineHeight: 1.08, transform: `scale(${entra})` }}>
          <span><ConClave txt={q.p} clave={q.clave} /></span>
        </div>
        {q.opciones.map((o, i) => {
          const aparece = outC(k(t, tq.voz.s + 0.35 + i * 0.28, tq.voz.s + 0.65 + i * 0.28));
          const esOk = i === q.ok;
          const B = botonDe(), bg = rev && esOk ? P.verde : B.bg[i % B.bg.length];
          const ap = rev && !esOk ? 0.38 : 1;
          const sc = rev && esOk ? 1 + 0.08 * Math.sin(Math.PI * clamp((t - tq.revela.s) / 0.35)) : 1;
          return (
            <div key={i} style={{ position: "absolute", left: 90, width: 900, top: 1060 + i * 116, height: 96, borderRadius: B.r, background: bg, border: `7px solid ${INK}`, boxShadow: `0 9px 0 ${INK}`, opacity: aparece * ap, transform: `translateX(${(1 - aparece) * 300}px) scale(${sc})`, filter: rev && !esOk ? "grayscale(1)" : "none", display: "flex", alignItems: "center", boxSizing: "border-box" }}>
              <div style={{ width: 74, height: 74, marginLeft: 10, borderRadius: B.rl, background: rev && esOk ? "#FFFFFF" : B.c[i], border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...trazo(rev && esOk ? 0 : 6), color: rev && esOk ? P.verdeOsc : "#FFFFFF", fontSize: 46, boxSizing: "border-box" }}>{rev && esOk ? "✓" : "ABC"[i]}</div>
              <div style={{ flex: 1, paddingLeft: 22, paddingRight: 20, fontFamily: TXT, fontWeight: 900, fontSize: o.length > 30 ? 36 : 44, color: rev && esOk ? "#FFFFFF" : B.tx, lineHeight: 1.05, WebkitTextStroke: rev && esOk ? `5px ${INK}` : "0px", paintOrder: "stroke fill" }}>{o}</div>
            </div>
          );
        })}
        {/* cuenta regresiva de 3 */}
        {t >= tq.cuenta.s - 0.2 && t < tq.revela.s + 0.25 && (() => {
          const pc = k(t, tq.cuenta.s, tq.cuenta.e);
          const n = Math.max(1, 3 - Math.floor(pc * 3));
          const pn = k(t, tq.cuenta.s + (3 - n) * ((tq.cuenta.e - tq.cuenta.s) / 3), tq.cuenta.s + (3 - n) * ((tq.cuenta.e - tq.cuenta.s) / 3) + 0.22);
          const s = pop(t, tq.cuenta.s - 0.2) * (1 - k(t, tq.revela.s, tq.revela.s + 0.25));
          const ang = pc * 360;
          return (
            <div style={{ position: "absolute", left: 846, top: estilo.arriba ? 868 : 708, width: 170, height: 170, transform: `scale(${s})` }}>
              <svg width={170} height={170} style={{ position: "absolute", inset: 0 }}>
                <circle cx={85} cy={85} r={76} fill="#FFFFFF" stroke={INK} strokeWidth={9} />
                <path d={`M 85 85 L 85 15 A 70 70 0 ${ang > 180 ? 1 : 0} 1 ${85 + Math.sin((ang * Math.PI) / 180) * 70} ${85 - Math.cos((ang * Math.PI) / 180) * 70} Z`} fill={P.rojo} opacity={0.25} />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", ...trazo(8, n === 1 ? P.rojo : P.amarillo), fontSize: 112, transform: `scale(${0.6 + 0.4 * outC(pn) + (1 - pn) * 0.4})` }}>{n}</div>
            </div>
          );
        })()}
      </>
    );
    apunta = rev ? [760, 1540] : t < tq.voz.e ? [540, estilo.arriba ? 700 : 920] : [540, 1180];
    if (rev) {
      const pe = pop(t, tq.revela.s + 0.3, 0.35);
      explica = (
        <div style={{ position: "absolute", left: der ? 60 : 520, width: 500, top: 1440, minHeight: 150, transform: `scale(${pe})`, transformOrigin: der ? "100% 50%" : "0% 50%", background: "#FFFFFF", border: `7px solid ${INK}`, borderRadius: 30, boxShadow: `0 9px 0 ${INK}`, padding: "18px 24px", boxSizing: "border-box", fontFamily: TXT, fontWeight: 800, fontSize: q.explica.length > 70 ? 31 : 36, color: INK, lineHeight: 1.18 }}>
          {der ? <>
            <div style={{ position: "absolute", right: -38, top: 46, width: 0, height: 0, borderTop: "24px solid transparent", borderBottom: "24px solid transparent", borderLeft: `38px solid ${INK}` }} />
            <div style={{ position: "absolute", right: -26, top: 54, width: 0, height: 0, borderTop: "16px solid transparent", borderBottom: "16px solid transparent", borderLeft: "28px solid #FFFFFF" }} />
          </> : <>
            <div style={{ position: "absolute", left: -38, top: 46, width: 0, height: 0, borderTop: "24px solid transparent", borderBottom: "24px solid transparent", borderRight: `38px solid ${INK}` }} />
            <div style={{ position: "absolute", left: -26, top: 54, width: 0, height: 0, borderTop: "16px solid transparent", borderBottom: "16px solid transparent", borderRight: "28px solid #FFFFFF" }} />
          </>}
          <span style={{ color: P.verdeOsc, fontFamily: BIG, fontWeight: 400, fontSize: 40 }}>¡{"ABC"[q.ok]}! </span>{q.explica}
        </div>
      );
      void pr;
    }
  } else {
    const g = modo === "gancho" ? props.gancho : props.cierre;
    const s = pop(t, tramo.s + 0.1, 0.4);
    centro = (
      <div style={{ position: "absolute", left: 50, width: 980, top: 860, height: 520, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", ...trazo(13), fontSize: g.txt.length > 60 ? 76 : 88, lineHeight: 1.08, transform: `scale(${s}) rotate(${osc(t, 0.5) * 1.2}deg)` }}>
        <span><ConClave txt={g.txt} clave={g.clave} /></span>
        {modo === "cierre" && <div style={{ marginTop: 30, ...trazo(8, "#FFFFFF"), fontSize: 90, transform: `translateY(${Math.abs(osc(t, 1.4)) * 20}px)` }}>▼</div>}
      </div>
    );
    apunta = [560, 1060];
    feliz = modo === "cierre" ? 1 : 0.4;
  }

  return (
    <AbsoluteFill style={{ background: fondo[0] }}>
      <FondoRayos t={t} c={fondo} patron={estilo.fondo} />
      <Cabecera t={t} tema={props.tema} n={modo === "pregunta" ? qi + 1 : 0} total={Q.length} />
      <MiniVideo ver={qi >= 0 ? Q[qi].ver : undefined} r={qi >= 0 ? T.preguntas[qi].revela.s : undefined} t={t} tema={props.tema} q={Math.max(0, qi)} s={tramo.s} e={tramo.e} modo={modo} />
      {centro}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g transform={der ? "translate(1080 0) scale(-1 1)" : undefined}>
          <Personaje f={ficha} x={265} y={1610} t={t} habla={habla} apunta={apunta} feliz={feliz} s={estilo.escala || 1} pose={estilo.pose} />
        </g>
      </svg>
      {explica}
      {frame < 2 && <Portada tema={props.tema} frase={props.portada?.txt ? props.portada : { txt: props.gancho?.txt || "¿Puedes con las 8?", clave: props.gancho?.clave }} ficha={ficha} n={Q.length} fondo={fondoPortada} estilo={estilo} />}

      {/* sonido */}
      <Audio src={staticFile(props.musica || "sfx/musica.wav")} loop volume={0.06} />
      {props.audios.map((a, i) => <Sequence key={`v${i}`} from={Math.round(a.s * FPS_C)} layout="none"><Audio src={staticFile(a.src)} volume={1} /></Sequence>)}
      {T.preguntas.map((p, i) => (
        <React.Fragment key={`s${i}`}>
          <Sequence from={Math.round(p.s * FPS_C)} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.5} /></Sequence>
          {[0, 1, 2].map((j) => <Sequence key={j} from={Math.round((p.voz.s + 0.35 + j * 0.28) * FPS_C)} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.35} /></Sequence>)}
          {[0, 1, 2].map((j) => <Sequence key={`t${j}`} from={Math.round((p.cuenta.s + (j * (p.cuenta.e - p.cuenta.s)) / 3) * FPS_C)} layout="none"><Audio src={staticFile("sfx/tic.wav")} volume={0.7} /></Sequence>)}
          <Sequence from={Math.round(p.revela.s * FPS_C)} layout="none"><Audio src={staticFile("sfx/ding.wav")} volume={0.7} /></Sequence>
          {[1, 2, 3].map((j) => <Sequence key={`c${j}`} from={Math.round(tramoToma(p, j, !!Q[i]?.ver).s * FPS_C)} layout="none"><Audio src={staticFile("sfx/click.wav")} volume={0.18} /></Sequence>)}
        </React.Fragment>
      ))}
      {SFX_TOMAS.map((x, i) => {
        const p = T.preguntas[x.q]; if (!p) return null;
        if (Q[x.q]?.ver && x.toma === 3) return null; const at = tramoToma(p, x.toma, !!Q[x.q]?.ver).s + x.t;
        return <Sequence key={`x${i}`} from={Math.max(0, Math.round(at * FPS_C))} layout="none"><Audio src={staticFile(`sfx/${x.s}.wav`)} volume={0.6 * (x.v ?? 1)} /></Sequence>;
      })}
      <Sequence from={Math.round(T.cierre.s * FPS_C)} layout="none"><Audio src={staticFile("sfx/logro.wav")} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
