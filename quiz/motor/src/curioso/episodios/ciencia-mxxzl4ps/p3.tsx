// Pregunta 3 (Ciencia): ¿qué gas forma la mayor parte del aire?
// Mini video: un bosque con viento → una hoja naranja se suelta y vuela hasta la lupa de la exploradora
// → vemos el aire por la lupa → entramos y aparecen las moléculas (las azules en pareja son mayoría).
import React from "react";
import { INK, P, k, io, outC, pop, lerp, osc, azar, tono, Camara, Cielo, CIELO_DIA, Sol, Nube, Campo, Onoma, Brillos, Sombra, Letrero, Persona } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
type S = "golpe" | "whoosh" | "pop" | "ding" | "boing" | "chirp" | "pasos" | "campana" | "risa" | "wah" | "error" | "click" | "alarma";
type Boca = "feliz" | "o" | "susto";
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= lugar, reparto y objetos (iguales en las 4 tomas) =================
const SUELO = 440;
const HOJA = P.naranja; // la hoja protagonista
const NINA = { x: 780, y: 570, piel: P.pielMorena, ropa: P.turquesa, pantalon: "#5A3E8A", pelo: "#2A1A10" };
const MANO = { x: NINA.x + 62, y: NINA.y - 166 }; // mano derecha con brazo = 1
const LENTE = { x: 820, y: 342, r: 36 };
const ARBOL_GRANDE = { x: 270, y: 575, s: 1.05 };
const SUELTA = { x: 425, y: 310 }; // de aquí se suelta la hoja
const N2 = P.azul, O2 = P.rojo, AR = P.morado;

// las partículas del aire (las mismas en las tomas 3 y 4)
const MOLES = Array.from({ length: 26 }, (_, i) => ({
  x: 60 + azar(i + 200) * 840,
  y: 50 + azar(i + 300) * 500,
  c: i === 25 ? AR : i % 6 === 5 ? O2 : N2,
  rot: azar(i + 400) * 180,
  gira: (azar(i + 500) - 0.5) * 160,
}));
const EXTRA = Array.from({ length: 10 }, (_, i) => ({ x: 90 + azar(i + 700) * 780, y: 90 + azar(i + 800) * 420, rot: azar(i + 900) * 180 }));
const FLORES = Array.from({ length: 12 }, (_, i) => ({ x: 20 + azar(i + 90) * 900, y: SUELO + 40 + azar(i + 91) * 140, c: [P.rosa, P.amarillo, P.blanco, P.morado][i % 4] }));

// ================= piezas =================
const Arbol: React.FC<{ x: number; y: number; s?: number; t: number; fase?: number; c?: string }> = ({ x, y, s = 1, t, fase = 0, c = P.verde }) => {
  const ang = 3 + osc(t, 0.9, fase) * 4 + osc(t, 2.3, fase * 2) * 1.5;
  const copa: [number, number, number][] = [[0, -270, 95], [-85, -235, 66], [85, -235, 66], [-50, -330, 70], [50, -330, 70], [0, -370, 55]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={0} y={0} w={110} />
      <g transform={`rotate(${ang} 0 0)`}>
        <path d="M -28 0 Q -14 -110 -16 -230 L 16 -230 Q 14 -110 28 0 Z" fill={P.cafe} {...L} strokeWidth={6} />
        <path d="M 6 -150 Q 40 -180 60 -200" stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" />
        <path d="M 6 -150 Q 40 -180 60 -200" stroke={P.cafe} strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d="M -6 -40 L -6 -120 M 8 -70 L 8 -110" stroke={tono(P.cafe, 0.72)} strokeWidth={5} strokeLinecap="round" />
        {copa.map(([cx, cy, r], i) => <circle key={`o${i}`} cx={cx} cy={cy} r={r + 6} fill={INK} />)}
        {copa.map(([cx, cy, r], i) => <circle key={`f${i}`} cx={cx} cy={cy} r={r} fill={c} />)}
        {copa.map(([cx, cy, r], i) => <circle key={`b${i}`} cx={cx - r * 0.3} cy={cy - r * 0.3} r={r * 0.33} fill={tono(c, 1.25)} />)}
        {[[-40, -280], [30, -300], [60, -250], [-75, -225], [0, -350], [-30, -200]].map(([a, b], i) => (
          <path key={`h${i}`} d={`M ${a} ${b} q 9 -11 18 0`} stroke={tono(c, 0.7)} strokeWidth={5} fill="none" strokeLinecap="round" />
        ))}
      </g>
    </g>
  );
};
const Arbusto: React.FC<{ x: number; y: number; t: number; c?: string }> = ({ x, y, t, c = "#2FB35A" }) => {
  const sw = 4 + osc(t, 1.2, x * 0.01) * 4;
  const b: [number, number, number][] = [[-42, -30, 34], [0, -46, 42], [42, -30, 34]];
  return (
    <g transform={`translate(${x} ${y}) skewX(${-sw})`}>
      {b.map(([a, bb, r], i) => <circle key={`o${i}`} cx={a} cy={bb} r={r + 5} fill={INK} />)}
      {b.map(([a, bb, r], i) => <circle key={`f${i}`} cx={a} cy={bb} r={r} fill={c} />)}
      {[[-40, -36], [6, -58], [34, -24], [-10, -22]].map(([a, bb], i) => <circle key={`r${i}`} cx={a} cy={bb} r={6} fill={P.rojo} stroke={INK} strokeWidth={2.5} />)}
    </g>
  );
};
const Flor: React.FC<{ x: number; y: number; c: string; t: number; i: number }> = ({ x, y, c, t, i }) => (
  <g transform={`rotate(${8 + osc(t, 1.3, i * 0.1) * 10} ${x} ${y})`}>
    <path d={`M ${x} ${y} L ${x} ${y - 26}`} stroke={P.verdeOsc} strokeWidth={4} strokeLinecap="round" />
    {[0, 1, 2, 3, 4].map((j) => { const a = (j / 5) * Math.PI * 2; return <circle key={j} cx={x + Math.cos(a) * 8} cy={y - 32 + Math.sin(a) * 8} r={7} fill={c} stroke={INK} strokeWidth={2.5} />; })}
    <circle cx={x} cy={y - 32} r={5} fill={P.naranja} stroke={INK} strokeWidth={2} />
  </g>
);
const Hoja: React.FC<{ x: number; y: number; rot?: number; s?: number; c?: string }> = ({ x, y, rot = 0, s = 1, c = HOJA }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -46 3 L -30 0" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <path d="M -32 0 Q -8 -28 34 0 Q -8 28 -32 0 Z" fill={c} {...L} strokeWidth={4} />
    <path d="M -26 0 L 26 0 M -8 0 L 4 -10 M -8 0 L 4 10 M 8 0 L 18 -7 M 8 0 L 18 7" stroke={tono(c, 0.7)} strokeWidth={3} strokeLinecap="round" fill="none" />
  </g>
);
const HojasVuelan: React.FC<{ t: number; n?: number }> = ({ t, n = 10 }) => (
  <g>{Array.from({ length: n }, (_, i) => {
    const x = ((azar(i + 3) * 1500 + t * (380 + azar(i) * 220)) % 1500) - 300;
    const y = 80 + azar(i + 17) * 360 + osc(t, 0.8 + azar(i) * 0.6, azar(i + 5)) * 30;
    return <Hoja key={i} x={x} y={y} rot={t * 300 * (i % 2 ? 1 : -1) + i * 40} s={0.32 + azar(i + 8) * 0.2} c={[P.verde, P.amarillo, P.verdeOsc, P.cafeClaro][i % 4]} />;
  })}</g>
);
const Viento: React.FC<{ t: number; n?: number; y0?: number; alto?: number; o?: number }> = ({ t, n = 7, y0 = 60, alto = 380, o = 0.85 }) => (
  <g opacity={o}>{Array.from({ length: n }, (_, i) => {
    const x = ((azar(i + 40) * 1500 + t * 650) % 1500) - 350, y = y0 + azar(i + 61) * alto;
    return <path key={i} d={`M ${x} ${y} q 40 -18 80 0 t 80 0 q 30 -4 34 -26 q -2 -18 -20 -14`} stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  })}</g>
);
const Pajaros: React.FC<{ t: number }> = ({ t }) => (
  <g>{[0, 1, 2].map((i) => {
    const x = 110 + i * 60 + t * 60, y = 125 + i * 18 + osc(t, 1.5, i * 0.3) * 6, a = osc(t, 3, i * 0.2) * 8;
    return <path key={i} d={`M ${x - 16} ${y - a} Q ${x - 8} ${y - 8} ${x} ${y} Q ${x + 8} ${y - 8} ${x + 16} ${y - a}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />;
  })}</g>
);
const SOMBRERO = (
  <g>
    <path d="M -66 -232 Q 0 -250 66 -232 Q 0 -220 -66 -232 Z" fill="#E8C690" stroke={INK} strokeWidth={4} />
    <path d="M -40 -236 Q -40 -284 0 -284 Q 40 -284 40 -236 Z" fill="#E8C690" stroke={INK} strokeWidth={4} />
    <rect x={-39} y={-250} width={78} height={10} fill={P.verdeOsc} />
  </g>
);
/** lupa pequeña en la mano de la exploradora */
const LupaMano: React.FC = () => (
  <g>
    <path d={`M ${MANO.x} ${MANO.y} L 832 376`} stroke={INK} strokeWidth={15} strokeLinecap="round" />
    <path d={`M ${MANO.x} ${MANO.y} L 832 376`} stroke={P.cafe} strokeWidth={8} strokeLinecap="round" />
    <circle cx={MANO.x} cy={MANO.y} r={11} fill={NINA.piel} stroke={INK} strokeWidth={4} />
    <circle cx={LENTE.x} cy={LENTE.y} r={LENTE.r} fill="#DDF4FF" opacity={0.6} />
    <circle cx={LENTE.x} cy={LENTE.y} r={LENTE.r} fill="none" stroke={INK} strokeWidth={14} />
    <circle cx={LENTE.x} cy={LENTE.y} r={LENTE.r} fill="none" stroke={P.rojo} strokeWidth={7} />
    <path d={`M ${LENTE.x - 22} ${LENTE.y - 6} Q ${LENTE.x - 20} ${LENTE.y - 20} ${LENTE.x - 6} ${LENTE.y - 22}`} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);
const Nina: React.FC<{ t: number; boca?: Boca }> = ({ t, boca = "feliz" }) => (
  <g>
    {/* coleta al viento */}
    <path d={`M ${NINA.x + 30} ${NINA.y - 225} Q ${NINA.x + 70} ${NINA.y - 232 + osc(t, 2.2) * 8} ${NINA.x + 100} ${NINA.y - 214 + osc(t, 2.2, 0.3) * 12}`} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d={`M ${NINA.x + 30} ${NINA.y - 225} Q ${NINA.x + 70} ${NINA.y - 232 + osc(t, 2.2) * 8} ${NINA.x + 100} ${NINA.y - 214 + osc(t, 2.2, 0.3) * 12}`} stroke={NINA.pelo} strokeWidth={13} fill="none" strokeLinecap="round" />
    <Persona x={NINA.x} y={NINA.y} t={t} piel={NINA.piel} ropa={NINA.ropa} pantalon={NINA.pantalon} pelo={NINA.pelo} brazo={1} boca={boca} gorro={SOMBRERO} />
    {/* mochila de exploradora */}
    <rect x={NINA.x - 50} y={NINA.y - 160} width={18} height={52} rx={6} fill={P.naranja} stroke={INK} strokeWidth={4} />
    <LupaMano />
  </g>
);
/** el bosque con viento: el mismo lugar en las 4 tomas */
const Bosque: React.FC<{ t: number; nina?: boolean; boca?: Boca; hojas?: boolean }> = ({ t, nina = true, boca = "feliz", hojas = true }) => (
  <g>
    <Cielo colores={CIELO_DIA} />
    <Sol x={860} y={95} r={46} t={t} />
    <Nube x={180} y={90} s={0.9} t={t} vel={40} />
    <Nube x={560} y={58} s={0.7} t={t} vel={55} />
    <Nube x={1100} y={110} s={0.8} t={t} vel={30} />
    <Pajaros t={t} />
    <Campo y={SUELO} color={P.pasto} cerros="#46B65A" />
    {Array.from({ length: 11 }, (_, i) => (
      <Arbol key={i} x={-90 + i * 135 + azar(i) * 30} y={SUELO + 18 + azar(i + 2) * 10} s={0.48 + azar(i + 4) * 0.12} t={t} fase={azar(i)} c={P.verdeOsc} />
    ))}
    <path d={`M 600 ${SUELO + 12} Q 650 520 560 640 L 920 640 Q 770 520 668 ${SUELO + 12} Z`} fill={P.arena} stroke={INK} strokeWidth={4} />
    {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={640 + i * 30 + azar(i + 30) * 20} cy={480 + i * 32} rx={9} ry={5} fill={tono(P.arena, 0.82)} />)}
    <Arbol x={-20} y={540} s={0.9} t={t} fase={0.7} c={tono(P.verde, 0.9)} />
    <Arbol x={560} y={500} s={0.72} t={t} fase={0.4} c={P.verde} />
    <Arbol x={1080} y={520} s={0.85} t={t} fase={0.2} c={P.verde} />
    {FLORES.map((f, i) => <Flor key={i} x={f.x} y={f.y} c={f.c} t={t} i={i} />)}
    <Arbusto x={470} y={560} t={t} />
    <Arbol x={ARBOL_GRANDE.x} y={ARBOL_GRANDE.y} s={ARBOL_GRANDE.s} t={t} fase={0.1} c={P.verde} />
    <Arbusto x={1010} y={600} t={t} c={P.verde} />
    {nina && <Nina t={t} boca={boca} />}
    {Array.from({ length: 16 }, (_, i) => {
      const x = i * 65 + azar(i + 70) * 30, y = 605, sw = 10 + osc(t, 1.4, i * 0.13) * 8;
      return <path key={`p${i}`} d={`M ${x} ${y} Q ${x + sw * 0.5} ${y - 30} ${x + sw} ${y - 50} M ${x + 14} ${y} Q ${x + 14 + sw * 0.5} ${y - 25} ${x + 14 + sw} ${y - 40}`} stroke={P.verdeOsc} strokeWidth={6} fill="none" strokeLinecap="round" />;
    })}
    {hojas && <HojasVuelan t={t} />}
    <Viento t={t} />
  </g>
);
/** molécula de caricatura: doble = dos bolitas pegadas */
const Molecula: React.FC<{ x: number; y: number; rot?: number; s?: number; c: string; doble?: boolean; cara?: boolean }> = ({ x, y, rot = 0, s = 1, c, doble = true, cara = true }) => {
  const a = doble ? -24 : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {doble && <circle cx={24} cy={0} r={28} fill={c} {...L} strokeWidth={6} />}
      {doble && <circle cx={15} cy={-10} r={7} fill="#FFFFFF" opacity={0.7} />}
      <circle cx={a} cy={0} r={28} fill={c} {...L} strokeWidth={6} />
      <circle cx={a - 9} cy={-10} r={7} fill="#FFFFFF" opacity={0.7} />
      {cara && <g>
        <circle cx={a - 7} cy={2} r={4} fill={INK} /><circle cx={a + 7} cy={2} r={4} fill={INK} />
        <path d={`M ${a - 7} 12 Q ${a} 18 ${a + 7} 12`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
      </g>}
    </g>
  );
};
/** las partículas del aire; tt = tiempo continuo desde la toma 3 */
const Aire: React.FC<{ tt: number; z: number; s: number; cara: boolean; latido?: number }> = ({ tt, z, s, cara, latido = 0 }) => (
  <g>{MOLES.map((m, i) => {
    const x = 480 + (m.x - 480) * z + tt * 30, y = 300 + (m.y - 300) * z + osc(tt, 0.6, azar(i + 600)) * 10;
    const ss = s * (m.c === N2 ? 1 + latido * (0.08 + 0.05 * osc(tt, 2.5, i * 0.1)) : 1);
    return <Molecula key={i} x={x} y={y} rot={m.rot + tt * m.gira} s={ss} c={m.c} doble={m.c !== AR} cara={cara} />;
  })}</g>
);
/** lo de afuera de la lupa grande: el mismo bosque, de cerca y un poco oscuro */
const Afuera: React.FC<{ t: number; z: number }> = ({ t, z }) => (
  <g>
    <g transform={`translate(480 300) scale(${z}) translate(${-LENTE.x} ${-LENTE.y})`}><Bosque t={t} nina={false} /></g>
    <rect x={-400} y={-400} width={1760} height={1400} fill={P.noche} opacity={0.32} />
  </g>
);
/** la lupa de la exploradora vista de muy cerca (su mano turquesa la sostiene) */
const Lente: React.FC<{ r: number; id: string; children: React.ReactNode }> = ({ r, id, children }) => {
  const cx = 480, cy = 300, a = r * 0.71;
  const mx = cx + a + 90, my = cy + a + 90;
  return (
    <g>
      <defs><clipPath id={id}><circle cx={cx} cy={cy} r={r} /></clipPath></defs>
      <path d={`M ${mx + 40} ${my + 220} L ${mx} ${my}`} stroke={INK} strokeWidth={72} strokeLinecap="round" />
      <path d={`M ${mx + 40} ${my + 220} L ${mx} ${my}`} stroke={NINA.ropa} strokeWidth={60} strokeLinecap="round" />
      <path d={`M ${cx + a} ${cy + a} L ${cx + a + 220} ${cy + a + 220}`} stroke={INK} strokeWidth={52} strokeLinecap="round" />
      <path d={`M ${cx + a} ${cy + a} L ${cx + a + 220} ${cy + a + 220}`} stroke={P.cafe} strokeWidth={38} strokeLinecap="round" />
      <ellipse cx={mx} cy={my} rx={42} ry={34} fill={NINA.piel} {...L} strokeWidth={6} transform={`rotate(45 ${mx} ${my})`} />
      <path d={`M ${mx - 22} ${my + 6} l 18 -18 M ${mx - 6} ${my + 22} l 18 -18`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <g clipPath={`url(#${id})`}>{children}</g>
      <path d={`M ${cx - r * 0.75} ${cy - r * 0.2} A ${r * 0.78} ${r * 0.78} 0 0 1 ${cx - r * 0.2} ${cy - r * 0.75}`} stroke="#FFFFFF" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.8} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={INK} strokeWidth={36} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={P.rojo} strokeWidth={22} />
      <path d={`M ${cx + r * 0.2} ${cy - r * 0.98} A ${r} ${r} 0 0 1 ${cx + r * 0.7} ${cy - r * 0.71}`} stroke={tono(P.rojo, 1.4)} strokeWidth={7} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ================= 1. bosque con árboles al viento (plano general) =================
const T1: T = ({ t, d }) => {
  const suelta = 0.9;
  const p = k(t, suelta, d);
  const hx = t < suelta ? SUELTA.x + osc(t, 6) * 3 : lerp(SUELTA.x, 600, outC(p));
  const hy = t < suelta ? SUELTA.y + osc(t, 5, 0.2) * 3 : SUELTA.y - Math.sin(p * Math.PI) * 50 - p * 40;
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 520, y: 290, z: 1.1 }}>
      <Bosque t={t} />
      <Hoja x={hx} y={hy} rot={t < suelta ? osc(t, 5) * 25 : p * 220} s={0.6} />
      {t > suelta && [1, 2, 3].map((i) => <circle key={i} cx={hx - i * 26} cy={hy + osc(t, 3, i * 0.2) * 6} r={7 - i * 1.5} fill="#FFFFFF" stroke={INK} strokeWidth={2} opacity={0.9} />)}
      <Onoma t={t} cuando={suelta} texto="¡FIUU!" x={560} y={140} size={64} rot={-6} />
    </Camara>
  );
};

// ================= 2. la cámara sigue la hoja que vibra =================
const T2: T = ({ t, d }) => {
  const p = k(t, 0, d * 0.8), e = outC(p), vib = 1 - p * 0.5;
  const hx = lerp(600, LENTE.x, e) + osc(t, 9) * 4 * vib;
  const hy = lerp(270, LENTE.y, p) + Math.sin(p * Math.PI * 3) * 30 * (1 - p) + osc(t, 11, 0.3) * 3 * vib;
  const llega = t > d * 0.8;
  return (
    <Camara t={t} d={d} de={{ x: 600, y: 280, z: 1.7 }} a={{ x: LENTE.x - 20, y: LENTE.y + 10, z: 2.1 }}>
      <Bosque t={t + 2} boca={llega ? "o" : "feliz"} />
      {[1, 2, 3, 4].map((i) => <circle key={i} cx={hx - i * 24} cy={hy - Math.sin((p - i * 0.04) * Math.PI * 3) * 10} r={6 - i} fill="#FFFFFF" stroke={INK} strokeWidth={2} opacity={1 - p * 0.6} />)}
      <Hoja x={hx} y={hy} rot={osc(t, 7) * 22 + (1 - e) * 120} s={0.6} />
      <path d={`M ${hx - 30} ${hy - 22} q -7 -6 0 -12 M ${hx + 30} ${hy - 22} q 7 -6 0 -12 M ${hx - 34} ${hy + 18} q -7 6 0 12`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * osc(t, 6)} />
      {llega && <Brillos t={t} x={LENTE.x} y={LENTE.y} r={58} n={5} />}
    </Camara>
  );
};

// ================= 3. primer plano: el aire por la lupa =================
const T3: T = ({ t, d }) => {
  const r = 160 + 60 * pop(t, 0, 0.4);
  const p = k(t, 0, d);
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 480, y: 300, z: 1.08 }}>
      <Afuera t={t + 4} z={2.4} />
      <Lente r={r} id="p3-lente-a">
        <g transform={`translate(480 300) scale(4.2) translate(${-LENTE.x} ${-LENTE.y})`}><Bosque t={t + 4} nina={false} hojas={false} /></g>
        <rect x={-400} y={-400} width={1760} height={1400} fill="#FFFFFF" opacity={0.5} />
        <Hoja x={340 + osc(t, 9) * 6} y={370 + osc(t, 7, 0.2) * 5} rot={-18 + osc(t, 6) * 8} s={3} />
        <Viento t={t} n={5} y0={150} alto={300} o={0.7} />
        <Aire tt={t} z={lerp(0.55, 0.8, p)} s={lerp(0.14, 0.3, io(p))} cara={false} />
        <Brillos t={t} x={480} y={300} r={150} n={5} />
      </Lente>
    </Camara>
  );
};

// ================= 4. las moléculas en pareja dominan =================
const T4: T = ({ t, d }) => {
  const r = lerp(220, 620, io(k(t, 0, 0.7)));
  const z = lerp(0.8, 1.05, io(k(t, 0, d)));
  const s = lerp(0.3, 0.85, io(k(t, 0, 0.8)));
  const latido = k(t, d * 0.5, d * 0.7);
  const tt = t + 2;
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 480, y: 300, z: 1.06 }}>
      <Afuera t={t + 6} z={2.4} />
      <Lente r={r} id="p3-lente-b">
        <rect x={-400} y={-400} width={1760} height={1400} fill="#DDF3FF" />
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={480} cy={300} r={100 + i * 130 + ((t * 70) % 130)} fill="none" stroke="#FFFFFF" strokeWidth={12} opacity={0.6} />)}
        <Hoja x={40} y={640} rot={-25} s={7} />
        <Viento t={t} n={5} y0={80} alto={440} o={0.8} />
        <Aire tt={tt} z={z} s={s} cara={s > 0.5} latido={latido} />
        {EXTRA.map((m, i) => {
          const q = pop(t, d * 0.35 + i * 0.07, 0.3);
          if (q <= 0) return null;
          return <Molecula key={i} x={m.x + tt * 30} y={m.y + osc(tt, 0.6, i * 0.17) * 10} rot={m.rot + tt * 40 * (i % 2 ? 1 : -1)} s={s * q * (1 + latido * 0.08)} c={N2} />;
        })}
        <Brillos t={t} x={480} y={300} r={240} n={8} />
      </Lente>
      <Letrero x={480} y={100} texto="¿CUÁL GANA?" size={72} color={P.amarillo} s={pop(t, d * 0.65)} rot={-4} />
    </Camara>
  );
};

export const TOMAS: React.FC<{ t: number; d: number }>[] = [T1, T2, T3, T4];

export const SFX: { s: S; toma: number; t: number; v?: number }[] = [
  { s: "whoosh", toma: 0, t: 0.1, v: 0.6 },
  { s: "chirp", toma: 0, t: 0.35, v: 0.6 },
  { s: "whoosh", toma: 0, t: 0.9 },
  { s: "whoosh", toma: 1, t: 0.05, v: 0.7 },
  { s: "pop", toma: 1, t: 1.6, v: 0.8 },
  { s: "ding", toma: 2, t: 0.15 },
  { s: "whoosh", toma: 2, t: 0.8, v: 0.5 },
  { s: "whoosh", toma: 3, t: 0.05 },
  { s: "pop", toma: 3, t: 0.75, v: 0.7 },
  { s: "pop", toma: 3, t: 0.95, v: 0.7 },
  { s: "pop", toma: 3, t: 1.15, v: 0.7 },
  { s: "ding", toma: 3, t: 1.3 },
];
