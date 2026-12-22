// Pregunta 5 (Ciencia): un modelo atómico holográfico en un laboratorio de caricatura.
// Las 4 tomas son un solo plano continuo: el reloj global T = toma × 2 s + t, así el átomo nunca "salta".
import React from "react";
import { INK, P, k, io, outC, pop, lerp, osc, azar, tono, sacude, Camara, Onoma, Brillos, Vineta, Persona, Sombra } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= lugar y piezas (iguales en las 4 tomas) =================
const AC = { x: 480, y: 255 };       // centro del átomo
const RX = 205, RY = 62;             // órbitas
const ORB = [0, 60, 120];            // inclinación de cada órbita
const PARED = "#4C3FA0", PISO = "#8E86C8";
const BATA = "#F4F6FF", PANTALON = "#3B3F6B", PELO = "#2E1B10", PIEL = P.pielMorena;
const AZUL_E = "#2F9BFF";

/** reloj global del mini video */
const reloj = (toma: number, t: number) => toma * 2 + t;

const Gafas = (
  <g>
    <rect x={-42} y={-232} width={84} height={10} rx={4} fill={P.turquesa} stroke={INK} strokeWidth={3} />
    <circle cx={-17} cy={-228} r={14} fill="#BFF3FF" stroke={INK} strokeWidth={4} />
    <circle cx={17} cy={-228} r={14} fill="#BFF3FF" stroke={INK} strokeWidth={4} />
    <circle cx={-21} cy={-232} r={4} fill="#FFFFFF" /><circle cx={13} cy={-232} r={4} fill="#FFFFFF" />
  </g>
);

const Matraz: React.FC<{ x: number; y: number; c: string; T: number; s?: number; i: number }> = ({ x, y, c, T, s = 1, i }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2].map((b) => {
      const p = ((T * 0.8 + azar(i * 7 + b)) % 1);
      return <circle key={b} cx={(azar(i + b * 3) - 0.5) * 16 + osc(T, 1.5, b) * 3} cy={-40 - p * 50} r={4 + b} fill={tono(c, 1.4)} stroke={INK} strokeWidth={2} opacity={1 - p} />;
    })}
    <path d="M -9 -58 L -9 -34 L -30 0 Q -32 6 -26 6 L 26 6 Q 32 6 30 0 L 9 -34 L 9 -58 Z" fill="#E6F6FF" {...L} strokeWidth={4} />
    <path d="M -22 -12 L 22 -12 L 28 0 Q 30 4 25 4 L -25 4 Q -30 4 -28 0 Z" fill={c} />
    <path d="M -9 -58 L -9 -34 L -30 0 Q -32 6 -26 6 L 26 6 Q 32 6 30 0 L 9 -34 L 9 -58 Z" fill="none" {...L} strokeWidth={4} />
    <rect x={-13} y={-64} width={26} height={8} rx={3} fill="#FFFFFF" {...L} strokeWidth={3} />
  </g>
);
const Tubo: React.FC<{ x: number; y: number; c: string }> = ({ x, y, c }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -8 -50 L -8 -6 Q 0 6 8 -6 L 8 -50" fill="#E6F6FF" {...L} strokeWidth={3} />
    <path d="M -7 -22 L -7 -6 Q 0 4 7 -6 L 7 -22 Z" fill={c} />
  </g>
);

/** el laboratorio de fondo: pared con azulejos, estante, póster de cuadritos, mesa con microscopio y piso */
const Laboratorio: React.FC<{ T: number }> = ({ T }) => (
  <g>
    <rect x={-400} y={-400} width={1760} height={1400} fill={PARED} />
    {Array.from({ length: 22 }, (_, i) => <line key={`v${i}`} x1={-300 + i * 70} y1={-400} x2={-300 + i * 70} y2={470} stroke={tono(PARED, 0.88)} strokeWidth={3} />)}
    {Array.from({ length: 12 }, (_, i) => <line key={`h${i}`} x1={-400} y1={-360 + i * 70} x2={1360} y2={-360 + i * 70} stroke={tono(PARED, 0.88)} strokeWidth={3} />)}
    {/* franja de azulejos claros */}
    <rect x={-400} y={360} width={1760} height={110} fill={tono(PARED, 1.25)} stroke={INK} strokeWidth={5} />
    {Array.from({ length: 26 }, (_, i) => <rect key={`z${i}`} x={-400 + i * 70} y={360} width={70} height={55} fill={i % 2 ? tono(PARED, 1.35) : tono(PARED, 1.2)} />)}
    {/* póster de cuadritos de colores */}
    <g transform={`translate(700 60) rotate(${osc(T, 0.3) * 1.2})`}>
      <rect x={0} y={0} width={210} height={140} rx={10} fill="#FFF6E0" {...L} />
      {Array.from({ length: 24 }, (_, i) => {
        const col = i % 8, fil = Math.floor(i / 8);
        if (fil === 0 && col > 0 && col < 7) return null;
        return <rect key={i} x={12 + col * 24} y={18 + fil * 36} width={20} height={30} rx={4} fill={[P.rosa, P.amarillo, P.turquesa, P.naranja, P.verde, P.celeste][(i * 5) % 6]} stroke={INK} strokeWidth={2} />;
      })}
    </g>
    {/* estante con matraces */}
    <rect x={-60} y={150} width={330} height={18} rx={6} fill={P.cafeClaro} {...L} />
    <path d="M 0 168 L 20 200 M 220 168 L 200 200" stroke={P.cafe} strokeWidth={8} strokeLinecap="round" />
    <Matraz x={40} y={144} c={P.verde} T={T} i={1} />
    <Matraz x={120} y={144} c={P.rosa} T={T} s={0.8} i={2} />
    <Tubo x={175} y={144} c={P.amarillo} /><Tubo x={198} y={144} c={P.turquesa} /><Tubo x={221} y={144} c={P.naranja} />
    {/* piso */}
    <rect x={-400} y={470} width={1760} height={600} fill={PISO} stroke={INK} strokeWidth={5} />
    {Array.from({ length: 14 }, (_, i) => <line key={`p${i}`} x1={-300 + i * 110} y1={470} x2={-600 + i * 160} y2={700} stroke={tono(PISO, 0.88)} strokeWidth={4} />)}
    {/* mesa con microscopio a la derecha */}
    <rect x={690} y={400} width={330} height={22} rx={6} fill="#E8EAF4" {...L} />
    <rect x={710} y={422} width={18} height={110} fill="#C9CEDF" {...L} strokeWidth={4} />
    <rect x={980} y={422} width={18} height={110} fill="#C9CEDF" {...L} strokeWidth={4} />
    <g transform="translate(830 400)">
      <rect x={-40} y={-14} width={80} height={14} rx={5} fill={P.grisOsc} {...L} strokeWidth={4} />
      <path d="M 10 -14 Q 34 -50 14 -86" stroke={INK} strokeWidth={20} fill="none" strokeLinecap="round" />
      <path d="M 10 -14 Q 34 -50 14 -86" stroke={P.gris} strokeWidth={10} fill="none" strokeLinecap="round" />
      <rect x={-34} y={-40} width={44} height={8} rx={3} fill={P.grisOsc} {...L} strokeWidth={3} />
      <rect x={-12} y={-112} width={22} height={60} rx={6} fill={P.blanco} {...L} strokeWidth={4} transform="rotate(-20 0 -82)" />
    </g>
    <Matraz x={930} y={400} c={P.morado} T={T + 0.4} s={0.9} i={3} />
  </g>
);

/** proyector de hologramas bajo el átomo + su haz de luz */
const Proyector: React.FC<{ T: number; luz: number }> = ({ T, luz }) => (
  <g>
    <path d={`M 445 470 L 520 470 L ${AC.x + 250} ${AC.y - 160} L ${AC.x - 250} ${AC.y - 160} Z`} fill={P.celeste} opacity={0.18 * luz} />
    <path d={`M 460 470 L 505 470 L ${AC.x + 120} ${AC.y - 60} L ${AC.x - 120} ${AC.y - 60} Z`} fill="#FFFFFF" opacity={0.12 * luz} />
    <Sombra x={482} y={540} w={110} />
    <path d="M 400 540 L 565 540 L 540 480 L 425 480 Z" fill="#5D6577" {...L} strokeWidth={6} />
    <rect x={435} y={462} width={95} height={22} rx={8} fill="#9AA3B5" {...L} />
    <ellipse cx={482} cy={462} rx={40} ry={9} fill={P.celeste} stroke={INK} strokeWidth={4} opacity={0.6 + 0.4 * luz} />
    {[0, 1, 2].map((i) => <circle key={i} cx={440 + i * 22} cy={512} r={6} fill={[P.verde, P.amarillo, P.rojo][i]} stroke={INK} strokeWidth={2.5} opacity={0.4 + 0.6 * Math.max(0, osc(T, 2, i * 0.3))} />)}
  </g>
);

type E = { x: number; y: number; atras: boolean; i: number; a: number; j: number };
const giroOrb = (j: number, T: number) => ORB[j] + T * 18;
const punto = (j: number, a: number, T: number) => {
  const lx = Math.cos(a) * RX, ly = Math.sin(a) * RY, r = (giroOrb(j, T) * Math.PI) / 180;
  return { x: lx * Math.cos(r) - ly * Math.sin(r), y: lx * Math.sin(r) + ly * Math.cos(r) };
};
const angulo = (j: number, m: number, T: number) => T * (1.4 + j * 0.35) * Math.PI + m * Math.PI + j * 1.3;
const electrones = (T: number): E[] => {
  const out: E[] = [];
  ORB.forEach((_, j) => [0, 1].forEach((m) => {
    const a = angulo(j, m, T), p = punto(j, a, T);
    out.push({ ...p, atras: Math.sin(a) < 0, i: j * 2 + m, a, j });
  }));
  return out;
};

const NUC: [number, number, boolean][] = [
  [-12, -30, true], [4, -28, false], [-22, -10, false], [20, -14, true], [30, -8, false],
  [0, 0, true], [-26, 16, true], [-8, 22, false], [24, 14, true], [6, 30, false],
];
const Nucleo: React.FC<{ T: number; brilla: number }> = ({ T, brilla }) => (
  <g>
    <circle r={62 + osc(T, 1.2) * 4} fill={P.amarillo} opacity={0.18 + 0.25 * brilla} />
    <circle r={46} fill={P.amarillo} opacity={0.12 + 0.2 * brilla} />
    {[...NUC].sort((a, b) => a[1] - b[1]).map(([x, y, p], i) => {
      const w = osc(T, 2.2, i * 0.17) * 2.5;
      const c = p ? P.rojo : P.gris;
      return (
        <g key={i}>
          <circle cx={x + w} cy={y - w * 0.6} r={19} fill={c} stroke={INK} strokeWidth={4} />
          <circle cx={x + w - 6} cy={y - w * 0.6 - 6} r={5} fill={tono(c, 1.5)} />
        </g>
      );
    })}
  </g>
);

const Electron: React.FC<{ e: E; T: number; resalta: number }> = ({ e, T, resalta }) => {
  const rastro = [0.12, 0.24, 0.36].map((da) => punto(e.j, e.a - da * (1 + e.j * 0.2), T));
  return (
    <g>
      {rastro.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={12 - i * 3} fill={AZUL_E} opacity={0.45 - i * 0.12} />)}
      {resalta > 0 && <circle cx={e.x} cy={e.y} r={18 + 26 * resalta + osc(T, 3, e.i * 0.2) * 4} fill={P.celeste} opacity={0.35 * resalta} />}
      {resalta > 0 && (
        <g transform={`translate(${e.x} ${e.y}) rotate(${T * 140 + e.i * 30}) scale(${resalta})`}>
          <path d="M 0 -42 Q 4 -4 42 0 Q 4 4 0 42 Q -4 4 -42 0 Q -4 -4 0 -42 Z" fill="#DFF4FF" stroke={INK} strokeWidth={2.5} opacity={0.9} />
        </g>
      )}
      <circle cx={e.x} cy={e.y} r={17} fill={AZUL_E} stroke={INK} strokeWidth={4} />
      <circle cx={e.x - 5} cy={e.y - 5} r={5} fill="#FFFFFF" />
    </g>
  );
};

/** el átomo completo. s = tamaño, aparece = 0..1, res = brillo de cada electrón, nube = nube de electrones */
const Atomo: React.FC<{ T: number; s?: number; aparece?: number; res?: number[]; nube?: number; brilla?: number }> = ({ T, s = 1, aparece = 1, res = [], nube = 0, brilla = 0 }) => {
  const es = electrones(T);
  const atras = es.filter((e) => e.atras), frente = es.filter((e) => !e.atras);
  const giro = (1 - aparece) * -200;
  return (
    <g transform={`translate(${AC.x} ${AC.y + osc(T, 0.5) * 6}) rotate(${giro}) scale(${s * aparece})`}>
      {nube > 0 && (
        <g>
          <circle r={250} fill={P.celeste} opacity={0.12 * nube} />
          <circle r={180} fill={P.celeste} opacity={0.12 * nube} />
          {Array.from({ length: 70 }, (_, i) => {
            const a = azar(i) * Math.PI * 2 + T * (0.3 + azar(i + 2) * 0.5), rr = 70 + azar(i + 11) * 170;
            const b = 0.5 + 0.5 * osc(T, 1 + azar(i + 4), azar(i + 6));
            return <circle key={i} cx={Math.cos(a) * rr} cy={Math.sin(a) * rr * 0.85} r={3 + azar(i + 8) * 4} fill="#DFF4FF" opacity={nube * (0.3 + 0.6 * b)} />;
          })}
        </g>
      )}
      {ORB.map((_, j) => (
        <g key={j} transform={`rotate(${giroOrb(j, T)})`}>
          <ellipse rx={RX} ry={RY} fill="none" stroke={INK} strokeWidth={9} opacity={0.55} />
          <ellipse rx={RX} ry={RY} fill="none" stroke={P.celeste} strokeWidth={4} strokeDasharray="18 10" strokeDashoffset={-T * 60} />
        </g>
      ))}
      {atras.map((e) => <Electron key={e.i} e={e} T={T} resalta={res[e.i] ?? 0} />)}
      <Nucleo T={T} brilla={brilla} />
      {frente.map((e) => <Electron key={e.i} e={e} T={T} resalta={res[e.i] ?? 0} />)}
    </g>
  );
};

const Cientifica: React.FC<{ T: number; brazo: number; boca?: "feliz" | "o" | "susto"; s?: number; x?: number }> = ({ T, brazo, boca = "feliz", s = 1.05, x = 150 }) => (
  <Persona x={x} y={590} s={s} t={T} piel={PIEL} ropa={BATA} pantalon={PANTALON} pelo={PELO} brazo={brazo} boca={boca} gorro={Gafas} />
);

/** brillo de los electrones en la toma 3 (y sigue encendido en la 4) */
const brilloE = (i: number, t: number) => pop(t, 0.2 + i * 0.22, 0.3);

// ================= 1. el modelo atómico aparece y gira =================
const A: T = ({ t, d }) => {
  const T = reloj(0, t);
  const ap = outC(k(t, 0, 0.7));
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 320, z: 1 }} a={{ x: 480, y: 300, z: 1.08 }}>
      <Laboratorio T={T} />
      <Proyector T={T} luz={k(t, 0, 0.3)} />
      <Atomo T={T} aparece={Math.max(0.01, ap)} />
      <Brillos t={T} x={AC.x} y={AC.y} r={250} n={6} color="#DFF4FF" />
      <Cientifica T={T} brazo={0.3 + 0.7 * pop(t, 0.5, 0.4)} boca={t > 0.5 ? "o" : "feliz"} />
    </Camara>
  );
};

// ================= 2. la cámara entra en la nube de electrones =================
const B: T = ({ t, d }) => {
  const T = reloj(1, t);
  const nube = io(k(t, 0, 0.9));
  return (
    <g>
      <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1.1 }} a={{ x: 600, y: 200, z: 2.0 }}>
        <Laboratorio T={T} />
        <Proyector T={T} luz={1} />
        <Atomo T={T} nube={nube} />
        <Cientifica T={T} brazo={1} boca="o" />
        <circle cx={AC.x + 120} cy={AC.y - 60} r={lerp(320, 150, nube)} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeDasharray="14 12" opacity={0.8} transform={`rotate(${T * 40} ${AC.x + 120} ${AC.y - 60})`} />
      </Camara>
      <Vineta fuerza={0.35 * nube} />
    </g>
  );
};

// ================= 3. los electrones se iluminan con destellos azules =================
const C: T = ({ t, d }) => {
  const T = reloj(2, t);
  const res = [0, 1, 2, 3, 4, 5].map((i) => brilloE(i, t));
  return (
    <g>
      <Camara t={t} d={d} de={{ x: 480, y: 270, z: 1.3 }} a={{ x: 470, y: 262, z: 1.45 }} sac={sacude(t, 1.5, 12)}>
        <Laboratorio T={T} />
        <Proyector T={T} luz={1} />
        <Atomo T={T} nube={1 - k(t, 0, 0.8) * 0.6} res={res} />
        {t > 1.45 && <circle cx={AC.x} cy={AC.y} r={lerp(40, 420, k(t, 1.45, 1.9))} fill="none" stroke={P.celeste} strokeWidth={14 * (1 - k(t, 1.45, 1.9))} />}
        <Cientifica T={T} brazo={1} boca="susto" />
        <Onoma t={t} cuando={1.5} texto="¡ZAS!" x={740} y={110} color={P.celeste} size={70} rot={8} />
      </Camara>
      <Vineta fuerza={0.3} />
    </g>
  );
};

// ================= 4. zoom al núcleo mientras los electrones giran =================
const D: T = ({ t, d }) => {
  const T = reloj(3, t);
  return (
    <g>
      <Camara t={t} d={d} de={{ x: AC.x, y: AC.y, z: 1.5 }} a={{ x: AC.x, y: AC.y + 4, z: 3.6 }}>
        <Laboratorio T={T} />
        <Proyector T={T} luz={1} />
        <Atomo T={T} nube={0.4} res={[1, 1, 1, 1, 1, 1]} brilla={k(t, 0.3, 1.5)} />
        <Brillos t={T} x={AC.x} y={AC.y} r={lerp(80, 50, k(t, 0, d))} n={5} />
      </Camara>
      <Vineta fuerza={0.25 + 0.3 * k(t, 0, d)} />
    </g>
  );
};

export const TOMAS: React.FC<{ t: number; d: number }>[] = [A, B, C, D];

type S = "golpe" | "whoosh" | "pop" | "ding" | "boing" | "chirp" | "pasos" | "campana" | "risa" | "wah" | "error" | "click" | "alarma";
export const SFX: { s: S; toma: number; t: number; v?: number }[] = [
  { s: "whoosh", toma: 0, t: 0.05 },
  { s: "ding", toma: 0, t: 0.55, v: 0.7 },
  { s: "whoosh", toma: 1, t: 0.1, v: 0.8 },
  { s: "chirp", toma: 1, t: 0.8, v: 0.6 },
  { s: "pop", toma: 2, t: 0.2 },
  { s: "pop", toma: 2, t: 0.64 },
  { s: "pop", toma: 2, t: 1.08 },
  { s: "golpe", toma: 2, t: 1.5, v: 0.8 },
  { s: "whoosh", toma: 3, t: 0.05, v: 0.8 },
  { s: "campana", toma: 3, t: 1.4, v: 0.6 },
];
