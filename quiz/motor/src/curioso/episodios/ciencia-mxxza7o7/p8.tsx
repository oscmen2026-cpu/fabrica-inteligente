// Pregunta 8 (Ciencia): la letra que falta en la tabla periódica.
// Un mismo laboratorio de día: la científica de bata blanca, gafas y pelo morado; su mesa de madera,
// la tabla periódica impresa, la lupa, el marcador amarillo y las fichas de letras de madera.
import React from "react";
import { INK, P, k, io, outC, pop, lerp, osc, azar, tono, sacude, Camara, Nube, Onoma, Signos, Brillos, Vineta, Persona } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
type Sfx = "golpe" | "whoosh" | "pop" | "ding" | "boing" | "chirp" | "pasos" | "campana" | "risa" | "wah" | "error" | "click" | "alarma";
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= lugar y personaje (iguales en las 4 tomas) =================
const PARED = "#BFEDE3", PARED2 = "#A4E0D3", MADERA = "#C98B4E", MADERA2 = "#A86F38", PAPEL = "#FFFBEF";
const BATA = "#FFFFFF", PUNO = P.turquesa, PELO = "#6A3FB5", FICHA = "#F4D9A0", RESALTA = "#FFF35A";
const Gafas = (
  <g>
    <circle cx={-15} cy={-207} r={14} fill="#DFF6FF" fillOpacity={0.45} stroke={INK} strokeWidth={4} />
    <circle cx={15} cy={-207} r={14} fill="#DFF6FF" fillOpacity={0.45} stroke={INK} strokeWidth={4} />
    <path d="M -2 -208 L 2 -208 M -29 -209 L -40 -214 M 29 -209 L 40 -214" stroke={INK} strokeWidth={4} strokeLinecap="round" />
  </g>
);

// ================= la tabla periódica impresa =================
const FILAS = [
  "H . . . . . . . . . . . . . . . . He",
  "Li Be . . . . . . . . . . B C N O F Ne",
  "Na Mg . . . . . . . . . . Al Si P S Cl Ar",
  "K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr",
  "Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe",
  "Cs Ba La Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn",
  "Fr Ra Ac Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og",
];
const FBLOQUE = ["Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu", "Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr"];
const NOMET = ["H", "C", "N", "O", "P", "S", "Se"], SEMI = ["B", "Si", "Ge", "As", "Sb", "Te"];
const colorDe = (f: number, c: number, s: string) => {
  if (c === 18) return tono(P.morado, 1.55);
  if (NOMET.includes(s)) return P.amarillo;
  if (c === 17) return tono(P.turquesa, 1.4);
  if (c === 1) return tono(P.rojo, 1.45);
  if (c === 2) return tono(P.naranja, 1.4);
  if (c >= 3 && c <= 12) return P.celeste;
  if (SEMI.includes(s)) return "#A8E06A";
  return f > 0 ? "#9FD8C0" : P.verde;
};
type Celda = { f: number; c: number; s: string; col: string };
const CELDAS: Celda[] = [];
FILAS.forEach((fila, i) => fila.split(" ").forEach((s, j) => { if (s !== ".") CELDAS.push({ f: i + 1, c: j + 1, s, col: colorDe(i + 1, j + 1, s) }); }));
FBLOQUE.forEach((fila, i) => fila.split(" ").forEach((s, j) => CELDAS.push({ f: 8 + i, c: 3 + j, s, col: tono(P.rosa, 1.45) })));

const SX = 60, SY = 60, C = 40;
const cx = (c: number) => SX + 20 + (c - 1) * C;
const cy = (f: number) => (f <= 7 ? SY + 56 + (f - 1) * C : SY + 56 + 7 * C + 14 + (f - 8) * C);
/** la hoja impresa vista desde arriba (ocupa x 60..820, y 60..510) */
const Tabla: React.FC = () => (
  <g>
    <rect x={SX + 10} y={SY + 12} width={760} height={450} rx={12} fill="#000000" opacity={0.16} />
    <rect x={SX} y={SY} width={760} height={450} rx={12} fill={PAPEL} {...L} strokeWidth={6} />
    <rect x={SX + 20} y={SY + 18} width={210} height={16} rx={8} fill={P.morado} />
    <rect x={SX + 244} y={SY + 21} width={130} height={10} rx={5} fill={P.gris} />
    <rect x={SX + 386} y={SY + 21} width={70} height={10} rx={5} fill={P.gris} />
    {CELDAS.map((e) => (
      <g key={`${e.f}-${e.c}`}>
        <rect x={cx(e.c) + 2} y={cy(e.f) + 2} width={C - 4} height={C - 4} rx={5} fill={e.col} stroke={INK} strokeWidth={2.5} />
        <text x={cx(e.c) + C / 2} y={cy(e.f) + C / 2 + 7} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={e.s.length > 1 ? 17 : 21} fill={INK}>{e.s}</text>
      </g>
    ))}
    <path d={`M ${cx(3) + 6} ${cy(6) + C - 4} L ${cx(3) + 6} ${cy(8) + 4}`} stroke={P.grisOsc} strokeWidth={2.5} strokeDasharray="4 4" />
  </g>
);

// ================= piezas =================
const Matraz: React.FC<{ x: number; y: number; c: string; t: number; s?: number }> = ({ x, y, c, t, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -12 -80 L 12 -80 L 12 -45 L 40 0 L -40 0 L -12 -45 Z" fill="#E8F8FF" />
    <path d="M -27 -20 L 27 -20 L 40 0 L -40 0 Z" fill={c} />
    <path d="M -12 -80 L 12 -80 L 12 -45 L 40 0 L -40 0 L -12 -45 Z" fill="none" {...L} />
    <rect x={-16} y={-90} width={32} height={11} rx={4} fill={tono(c, 0.7)} {...L} strokeWidth={4} />
    {[0, 1, 2].map((i) => { const ph = (t * 0.9 + i / 3 + azar(i + x) * 0.2) % 1; return <circle key={i} cx={-8 + i * 8} cy={-10 - ph * 60} r={3 + ph * 3} fill="#FFFFFF" stroke={INK} strokeWidth={2} opacity={1 - ph} />; })}
  </g>
);
const FichaFrente: React.FC<{ x: number; y: number; l: string }> = ({ x, y, l }) => (
  <g>
    <rect x={x - 15} y={y - 22} width={30} height={24} rx={5} fill={FICHA} {...L} strokeWidth={3.5} />
    <text x={x} y={y - 3} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={17} fill={INK}>{l}</text>
  </g>
);
/** ficha de madera vista desde arriba */
const Ficha: React.FC<{ x: number; y: number; l: string; rot?: number; s?: number; brilla?: number }> = ({ x, y, l, rot = 0, s = 1, brilla = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {brilla > 0 && <rect x={-40} y={-40} width={80} height={80} rx={16} fill={RESALTA} opacity={0.7 * brilla} />}
    <rect x={-26} y={-24} width={56} height={56} rx={9} fill="#000000" opacity={0.15} />
    <rect x={-28} y={-28} width={56} height={56} rx={9} fill={FICHA} {...L} strokeWidth={5} />
    <rect x={-20} y={-20} width={40} height={40} rx={6} fill="none" stroke={tono(FICHA, 0.85)} strokeWidth={3} />
    <text x={0} y={13} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={36} fill={INK}>{l}</text>
  </g>
);
const FICHAS = [
  { l: "Q", x: 880, y: 200, r: -8 },
  { l: "Z", x: 940, y: 262, r: 12 },
  { l: "W", x: 900, y: 335, r: 6 },
  { l: "X", x: 868, y: 440, r: -4 },
];
const LupaQuieta: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <path d={`M ${x + 26} ${y + 26} L ${x + 80} ${y + 52}`} stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <path d={`M ${x + 26} ${y + 26} L ${x + 80} ${y + 52}`} stroke={P.rojo} strokeWidth={12} strokeLinecap="round" />
    <circle cx={x} cy={y} r={34} fill="#DFF6FF" fillOpacity={0.6} stroke={P.gris} strokeWidth={9} />
    <circle cx={x} cy={y} r={39} fill="none" stroke={INK} strokeWidth={4} />
    <path d={`M ${x - 18} ${y - 8} Q ${x - 14} ${y - 20} ${x - 2} ${y - 22}`} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);
const MarcadorQuieto: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(8)`}>
    <rect x={-60} y={-14} width={92} height={28} rx={10} fill={P.amarillo} {...L} strokeWidth={4} />
    <rect x={30} y={-12} width={36} height={24} rx={8} fill={P.naranja} {...L} strokeWidth={4} />
    <path d="M -60 -8 L -74 -4 L -74 4 L -60 8 Z" fill={RESALTA} {...L} strokeWidth={3} />
  </g>
);
/** mesa vista desde arriba con la hoja y los objetos */
const Escritorio: React.FC<{ t: number; lupa?: boolean; marcador?: boolean }> = ({ t, lupa = true, marcador = true }) => (
  <g>
    <rect x={-400} y={-400} width={1760} height={1400} fill={MADERA} />
    {Array.from({ length: 16 }, (_, i) => <line key={i} x1={-400 + i * 120} y1={-400} x2={-400 + i * 120} y2={1000} stroke={MADERA2} strokeWidth={5} />)}
    {Array.from({ length: 22 }, (_, i) => { const x = -360 + azar(i) * 1680, y = -300 + azar(i + 30) * 1200; return <path key={`v${i}`} d={`M ${x} ${y} q 14 30 0 60 q -14 30 0 60`} stroke={tono(MADERA, 0.86)} strokeWidth={4} fill="none" strokeLinecap="round" />; })}
    <Tabla />
    {FICHAS.map((f) => <Ficha key={f.l} x={f.x} y={f.y} l={f.l} rot={f.r} />)}
    <g>
      <circle cx={905} cy={565} r={46} fill="#E8F8FF" {...L} strokeWidth={6} />
      <circle cx={905} cy={565} r={35} fill={P.turquesa} stroke={tono(P.turquesa, 0.7)} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={905 + Math.cos(i * 1.7 + t * 2) * 18} cy={565 + Math.sin(i * 1.7 + t * 2) * 14} r={4 + 2 * (0.5 + 0.5 * osc(t, 1.5, i * 0.25))} fill="#FFFFFF" stroke={INK} strokeWidth={2} />)}
    </g>
    {lupa && <LupaQuieta x={150} y={548} />}
    {marcador && <MarcadorQuieto x={560} y={556} />}
  </g>
);
/** brazo y mano de la científica, el dedo índice termina en (x, y) */
const Mano: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = -25, s = 1.1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-44} y={128} width={92} height={600} rx={30} fill={BATA} {...L} strokeWidth={6} />
    <path d="M -30 300 L -30 700 M 24 330 L 24 700" stroke="#DDE2EE" strokeWidth={6} />
    <rect x={-40} y={106} width={84} height={34} rx={12} fill={PUNO} {...L} strokeWidth={5} />
    <rect x={-32} y={44} width={68} height={72} rx={24} fill={P.piel} {...L} strokeWidth={5} />
    <path d="M -14 60 Q -8 66 -2 60 M 6 64 Q 12 70 18 64" stroke={tono(P.piel, 0.75)} strokeWidth={4} fill="none" strokeLinecap="round" />
    <ellipse cx={-34} cy={78} rx={12} ry={24} fill={P.piel} {...L} strokeWidth={5} transform="rotate(20 -34 78)" />
    <rect x={-10} y={0} width={20} height={64} rx={10} fill={P.piel} {...L} strokeWidth={5} />
    <path d="M -5 8 Q 0 4 5 8" stroke={tono(P.piel, 0.75)} strokeWidth={3} fill="none" strokeLinecap="round" />
  </g>
);

// ================= toma 1: la mesa con la tabla impresa =================
const T1: T = ({ t, d }) => {
  const p = k(t, 0.1, 0.85);
  const hx = 470 + Math.sin(p * Math.PI * 2) * 50 * (1 - p), hy = lerp(90, 432, io(p));
  const sy = lerp(0.42, 0.16, outC(p)), rot = Math.sin(p * Math.PI * 3) * 12 * (1 - p);
  const anda = k(t, 0, 0.7);
  const luz = k(t, 1.2, 1.3);
  const polvo = k(t, 0.85, 1.25);
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 480, y: 372, z: 1.35 }} sac={sacude(t, 0.85, 7, 0.3)}>
      <rect x={-400} y={-400} width={1760} height={1400} fill={PARED} />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-400 + i * 160} y={-400} width={80} height={800} fill={PARED2} opacity={0.5} />)}
      <defs><clipPath id="p8-ventana"><rect x={70} y={50} width={220} height={180} rx={10} /></clipPath></defs>
      <g clipPath="url(#p8-ventana)">
        <rect x={70} y={50} width={220} height={180} fill="#8FD8FF" />
        <Nube x={150} y={120} s={0.45} t={t} vel={14} />
        <Nube x={250} y={185} s={0.35} t={t} vel={8} />
      </g>
      <rect x={70} y={50} width={220} height={180} rx={10} fill="none" {...L} strokeWidth={7} />
      <path d="M 180 50 L 180 230 M 70 140 L 290 140" stroke={INK} strokeWidth={6} />
      <rect x={540} y={150} width={380} height={18} rx={6} fill={MADERA2} {...L} />
      <Matraz x={600} y={150} c={P.rosa} t={t} />
      <Matraz x={700} y={150} c={P.verde} t={t + 0.4} s={0.8} />
      <Matraz x={800} y={150} c={P.amarillo} t={t + 0.8} s={1.1} />
      <rect x={862} y={96} width={34} height={54} rx={6} fill={P.azul} {...L} strokeWidth={4} />
      <Persona x={lerp(840, 650, outC(anda))} y={470} s={1.15} t={t} camina={anda < 1} voltea ropa={BATA} pantalon="#3B3F6B" pelo={PELO} brazo={1 - k(t, 0.1, 0.6)} boca={t > 0.85 ? "feliz" : "o"} gorro={Gafas} />
      <path d="M 20 390 L 940 390 L 1010 480 L -50 480 Z" fill={MADERA} {...L} strokeWidth={6} />
      <rect x={-60} y={480} width={1080} height={200} fill={MADERA2} {...L} strokeWidth={6} />
      <path d="M -60 520 L 1020 520" stroke={tono(MADERA2, 0.85)} strokeWidth={5} />
      <g>
        <ellipse cx={110} cy={445} rx={46} ry={12} fill={P.grisOsc} {...L} strokeWidth={4} />
        <path d="M 110 440 L 150 330 L 205 272" stroke={INK} strokeWidth={14} strokeLinecap="round" fill="none" />
        <path d="M 110 440 L 150 330 L 205 272" stroke={P.rojo} strokeWidth={7} strokeLinecap="round" fill="none" />
        <path d={`M 180 262 L 250 284 L 222 330 Z`} fill={P.rojo} {...L} strokeWidth={5} />
        <circle cx={232} cy={310} r={9} fill={luz > 0 ? "#FFF6A8" : "#EEE7C8"} stroke={INK} strokeWidth={3} />
      </g>
      <g transform={`translate(${hx} ${hy}) rotate(${rot}) scale(0.42 ${sy}) translate(-440 -285)`}><Tabla /></g>
      {polvo > 0 && polvo < 1 && [0, 1, 2, 3, 4, 5].map((i) => { const a = Math.PI + (i / 5) * Math.PI; return <circle key={i} cx={480 + Math.cos(a) * (170 + polvo * 70)} cy={436 + Math.sin(a) * (16 + polvo * 30)} r={9 * (1 - polvo) + 2} fill="#FFFFFF" stroke={INK} strokeWidth={2.5} />; })}
      <g>
        <path d="M 196 395 L 244 395 L 244 450 Q 244 458 236 458 L 204 458 Q 196 458 196 450 Z" fill="#E8F8FF" />
        <rect x={198} y={420} width={44} height={36} rx={6} fill={P.turquesa} />
        <path d="M 196 395 L 244 395 L 244 450 Q 244 458 236 458 L 204 458 Q 196 458 196 450 Z" fill="none" {...L} strokeWidth={4} />
        {[0, 1, 2].map((i) => { const ph = (t * 1.3 + i / 3) % 1; return <circle key={i} cx={212 + i * 9} cy={448 - ph * 70} r={3 + ph * 3} fill="#FFFFFF" stroke={INK} strokeWidth={2} opacity={1 - ph} />; })}
      </g>
      <g>
        <path d="M 336 452 L 380 462" stroke={INK} strokeWidth={13} strokeLinecap="round" />
        <path d="M 336 452 L 380 462" stroke={P.rojo} strokeWidth={6} strokeLinecap="round" />
        <ellipse cx={312} cy={446} rx={28} ry={10} fill="#DFF6FF" stroke={P.gris} strokeWidth={6} />
        <ellipse cx={312} cy={446} rx={31} ry={13} fill="none" stroke={INK} strokeWidth={3} />
      </g>
      <FichaFrente x={700} y={452} l="Q" /><FichaFrente x={738} y={458} l="W" /><FichaFrente x={776} y={450} l="X" />
      <g transform="translate(620 462) rotate(-6)"><rect x={-34} y={-8} width={52} height={14} rx={6} fill={P.amarillo} {...L} strokeWidth={3} /><rect x={14} y={-8} width={20} height={14} rx={5} fill={P.naranja} {...L} strokeWidth={3} /></g>
      {luz > 0 && <path d="M 222 318 L 120 460 L 430 460 Z" fill="#FFF6A8" opacity={0.3 * luz} />}
      <Onoma t={t} cuando={0.85} texto="¡PLAF!" x={480} y={300} size={58} rot={-6} />
    </Camara>
  );
};

// ================= toma 2: la cámara recorre fila tras fila con la lupa =================
const T2: T = ({ t, d }) => {
  const q = k(t, 0.1, d - 0.1) * 4.999;
  const n = Math.floor(q), u = q - n, fila = 2 + n;
  const ux = io(k(u, 0, 0.8));
  const x0 = cx(1) + C / 2, x1 = cx(18) + C / 2;
  const lx = n % 2 === 0 ? lerp(x0, x1, ux) : lerp(x1, x0, ux);
  const ly = cy(fila) + C / 2 + C * io(k(u, 0.8, 1));
  const cam = { x: lerp(480, lx, 0.6), y: lerp(300, ly, 0.75), z: 1.6 };
  const R = 62;
  return (
    <Camara t={t} d={d} de={cam} a={cam}>
      <Escritorio t={t} lupa={false} />
      <rect x={cx(1)} y={ly - C / 2 + 1} width={18 * C} height={C - 2} rx={6} fill={RESALTA} opacity={0.28} />
      <defs><clipPath id="p8-lupa"><circle cx={lx} cy={ly} r={R} /></clipPath></defs>
      <path d={`M ${lx + 46} ${ly + 46} L ${lx + 120} ${ly + 120}`} stroke={INK} strokeWidth={28} strokeLinecap="round" />
      <path d={`M ${lx + 46} ${ly + 46} L ${lx + 120} ${ly + 120}`} stroke={P.rojo} strokeWidth={17} strokeLinecap="round" />
      <path d={`M ${lx + 128} ${ly + 128} L ${lx + 420} ${ly + 520}`} stroke={INK} strokeWidth={92} strokeLinecap="round" />
      <path d={`M ${lx + 128} ${ly + 128} L ${lx + 420} ${ly + 520}`} stroke={BATA} strokeWidth={80} strokeLinecap="round" />
      <circle cx={lx + 150} cy={ly + 158} r={34} fill={PUNO} {...L} />
      <circle cx={lx + 122} cy={ly + 124} r={26} fill={P.piel} {...L} />
      <g clipPath="url(#p8-lupa)">
        <rect x={lx - R} y={ly - R} width={R * 2} height={R * 2} fill={PAPEL} />
        <g transform={`translate(${lx} ${ly}) scale(1.8) translate(${-lx} ${-ly})`}><Tabla /></g>
      </g>
      <circle cx={lx} cy={ly} r={R} fill="#BFF0FF" opacity={0.15} />
      <path d={`M ${lx - 40} ${ly - 14} Q ${lx - 34} ${ly - 40} ${lx - 8} ${ly - 46}`} stroke="#FFFFFF" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.85} />
      <circle cx={lx} cy={ly} r={R + 6} fill="none" stroke={P.gris} strokeWidth={12} />
      <circle cx={lx} cy={ly} r={R} fill="none" stroke={INK} strokeWidth={4} />
      <circle cx={lx} cy={ly} r={R + 12} fill="none" stroke={INK} strokeWidth={4} />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${lx + (n % 2 === 0 ? -90 - i * 26 : 90 + i * 26)} ${ly - 20 + i * 20} l ${n % 2 === 0 ? -30 : 30} 0`} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.8 * (1 - Math.abs(ux - 0.5) * 2)} />)}
    </Camara>
  );
};

// ================= toma 3: primer plano, el marcador resalta símbolos y queda un hueco =================
const T3: T = ({ t, d }) => {
  const avance = k(t, 0.05, 1.05);
  const punta = lerp(cx(1), cx(9), avance);
  const fila = cy(4);
  const sube = k(t, 1.1, 1.5);
  const mx = punta + sube * 160, my = fila + C / 2 - sube * 160;
  const hueco = pop(t, 1.2, 0.35);
  const late = 1 + 0.07 * osc(t, 2.2);
  const hx = cx(8) + C / 2, hy = cy(2) + C / 2;
  return (
    <g>
      <Camara t={t} d={d} de={{ x: 230, y: 255, z: 2.5 }} a={{ x: 330, y: 200, z: 2.65 }}>
        <Escritorio t={t} marcador={false} />
        <rect x={cx(1)} y={fila + 5} width={Math.max(0, punta - cx(1))} height={C - 10} rx={6} fill={RESALTA} opacity={0.6} />
        {Array.from({ length: 8 }, (_, i) => {
          const s = pop(t, 0.05 + ((i + 1) / 8) * 1.0, 0.25);
          if (s <= 0) return null;
          const x = cx(i + 1) + C - 6, y = fila + 6;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
              <circle r={8} fill={P.verde} stroke={INK} strokeWidth={2.5} />
              <path d="M -4 0 L -1 3 L 4 -3" stroke="#FFFFFF" strokeWidth={2.5} fill="none" strokeLinecap="round" />
            </g>
          );
        })}
        {hueco > 0 && (
          <g transform={`translate(${hx} ${hy}) scale(${hueco * late})`}>
            <rect x={-C / 2 + 2} y={-C / 2 + 2} width={C - 4} height={C - 4} rx={5} fill="#FFFFFF" stroke={P.rojo} strokeWidth={3} strokeDasharray="6 4" />
            <text x={0} y={10} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={28} fill={P.rojo} stroke={INK} strokeWidth={2} style={{ paintOrder: "stroke" }}>?</text>
          </g>
        )}
        {t > 1.2 && <Brillos t={t} x={hx} y={hy} r={36} n={4} />}
        <g transform={`translate(${mx} ${my}) rotate(30)`}>
          <path d="M -9 0 L 9 0 L 13 -22 L -13 -22 Z" fill={RESALTA} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <rect x={-15} y={-100} width={30} height={80} rx={8} fill={P.amarillo} stroke={INK} strokeWidth={3} />
          <rect x={-9} y={-92} width={6} height={56} rx={3} fill="#FFFFFF" opacity={0.6} />
          <rect x={-16} y={-140} width={32} height={44} rx={9} fill={P.naranja} stroke={INK} strokeWidth={3} />
        </g>
      </Camara>
      <Vineta fuerza={0.4 * k(t, 1.1, 1.5)} />
    </g>
  );
};

// ================= toma 4: la mano señala Q y W y se detiene =================
const T4: T = ({ t, d }) => {
  const q = FICHAS[0], w = FICHAS[2];
  const ini = { x: 820, y: 760 }, alto = { x: 690, y: 300 };
  const a = io(k(t, 0, 0.3)), b = io(k(t, 0.45, 0.75)), c = outC(k(t, 0.9, 1.15));
  let px = lerp(ini.x, q.x, a), py = lerp(ini.y, q.y + 20, a);
  if (t > 0.45) { px = lerp(q.x, w.x, b); py = lerp(q.y + 20, w.y + 20, b); }
  if (t > 0.9) { px = lerp(w.x, alto.x, c); py = lerp(w.y + 20, alto.y, c); }
  const tiembla = k(t, 1.15, 1.25);
  px += osc(t, 7) * 2 * tiembla;
  const toque = (cuando: number) => k(t, cuando, cuando + 0.35);
  const Onda: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) => (p > 0 && p < 1 ? <circle cx={x} cy={y} r={20 + p * 60} fill="none" stroke={P.blanco} strokeWidth={6 * (1 - p) + 1} /> : null);
  return (
    <Camara t={t} d={d} de={{ x: 640, y: 340, z: 1.2 }} a={{ x: 680, y: 300, z: 1.4 }} sac={sacude(t, 1.15, 6, 0.25)}>
      <Escritorio t={t} />
      <Ficha x={q.x} y={q.y} l={q.l} rot={q.r} s={1 + 0.15 * Math.sin(toque(0.3) * Math.PI)} brilla={k(t, 0.28, 0.35) * (1 - k(t, 0.6, 0.9))} />
      <Ficha x={w.x} y={w.y} l={w.l} rot={w.r} s={1 + 0.15 * Math.sin(toque(0.75) * Math.PI)} brilla={k(t, 0.73, 0.8) * (1 - k(t, 1.05, 1.35))} />
      <Onda x={q.x} y={q.y} p={toque(0.3)} />
      <Onda x={w.x} y={w.y} p={toque(0.75)} />
      <Mano x={px} y={py} rot={lerp(-25, -15, c)} />
      <Signos t={t} x={alto.x - 10} y={alto.y - 30} n={3} r={80} desde={1.2} />
    </Camara>
  );
};

export const TOMAS: React.FC<{ t: number; d: number }>[] = [T1, T2, T3, T4];

export const SFX: { s: Sfx; toma: number; t: number; v?: number }[] = [
  { s: "whoosh", toma: 0, t: 0.1, v: 0.6 },
  { s: "golpe", toma: 0, t: 0.85, v: 0.5 },
  { s: "click", toma: 0, t: 1.2, v: 0.7 },
  { s: "whoosh", toma: 1, t: 0.1, v: 0.5 },
  { s: "click", toma: 1, t: 0.46, v: 0.4 },
  { s: "click", toma: 1, t: 0.82, v: 0.4 },
  { s: "click", toma: 1, t: 1.18, v: 0.4 },
  { s: "click", toma: 1, t: 1.54, v: 0.4 },
  { s: "pop", toma: 2, t: 0.3, v: 0.5 },
  { s: "pop", toma: 2, t: 0.55, v: 0.5 },
  { s: "pop", toma: 2, t: 0.8, v: 0.5 },
  { s: "pop", toma: 2, t: 1.05, v: 0.5 },
  { s: "boing", toma: 2, t: 1.2, v: 0.7 },
  { s: "whoosh", toma: 3, t: 0.05, v: 0.5 },
  { s: "click", toma: 3, t: 0.3, v: 0.8 },
  { s: "click", toma: 3, t: 0.75, v: 0.8 },
  { s: "chirp", toma: 3, t: 1.2, v: 0.6 },
];
