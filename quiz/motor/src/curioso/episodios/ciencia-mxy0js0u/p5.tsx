// Pregunta 1 (Ciencia): ¿Qué gas constituye la mayor parte del aire?
// Un mismo bosque con viento: la hoja cae de la rama, aterriza junto a la botella de gas y una mano la levanta.
import React from "react";
import { INK, P, k, io, outC, lerp, osc, azar, tono, Camara, Cielo, CIELO_DIA, Sol, Nube, Campo, Brillos, Sombra, Vineta, Signos, Persona } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= el lugar, los objetos y la persona (iguales en las 4 tomas) =================
const SUELO = 440;
const ARBOL = { x: 300, y: 505 };
const PUNTA = { x: 490, y: 300 }; // punta de la rama de donde cae la hoja
const HOJA_INI = { x: 490, y: 325 };
const HOJA_MEDIO = { x: 490, y: 440 }; // donde termina la toma 2
const HOJA_SUELO = { x: 535, y: 518 };
const BOT = { x: 610, y: 525 };
const BATA = "#F4F6FF", PANT = "#3B3F6B", PIEL = P.pielMorena, PELO = "#2A1A10", PUNO = P.turquesa;
const HOJA_C = "#FFA62B";
const BOT_C = P.turquesa;
const COPA = P.verde;

/** viento: -1..1, suave y con ráfagas */
const viento = (t: number) => osc(t, 0.5) * 0.6 + osc(t, 1.3, 0.2) * 0.4;

const Hoja: React.FC<{ x: number; y: number; rot?: number; s?: number; c?: string }> = ({ x, y, rot = 0, s = 1, c = HOJA_C }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M 0 -20 L 0 -28" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    <path d="M 0 -20 Q 18 -6 0 22 Q -18 -6 0 -20 Z" fill={c} {...L} strokeWidth={4} />
    <path d="M 0 -14 L 0 16 M 0 -2 L 7 -8 M 0 6 L -7 0" stroke={tono(c, 0.7)} strokeWidth={2.5} strokeLinecap="round" fill="none" />
  </g>
);

const Pino: React.FC<{ x: number; y: number; s: number; c: string; t: number; f: number }> = ({ x, y, s, c, t, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${osc(t, 0.5, f) * 2.5 + viento(t) * 1.5})`}>
    <rect x={-10} y={-40} width={20} height={42} fill={P.cafe} {...L} strokeWidth={4} />
    <path d="M -70 -30 L 0 -120 L 70 -30 Z" fill={c} {...L} />
    <path d="M -56 -85 L 0 -170 L 56 -85 Z" fill={tono(c, 1.08)} {...L} />
    <path d="M -40 -140 L 0 -215 L 40 -140 Z" fill={tono(c, 1.16)} {...L} />
  </g>
);

const Copudo: React.FC<{ x: number; y: number; s: number; c: string; t: number; f: number }> = ({ x, y, s, c, t, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${osc(t, 0.6, f) * 3 + viento(t) * 2})`}>
    <rect x={-12} y={-90} width={24} height={92} rx={6} fill={P.cafe} {...L} strokeWidth={4} />
    <circle cx={-35} cy={-110} r={45} fill={c} {...L} />
    <circle cx={35} cy={-115} r={48} fill={c} {...L} />
    <circle cx={0} cy={-150} r={52} fill={tono(c, 1.1)} {...L} />
    <circle cx={-14} cy={-165} r={14} fill={tono(c, 1.3)} />
  </g>
);

/** el árbol grande del bosque; con `hoja` la hoja naranja sigue colgada de la punta de la rama */
const ArbolGrande: React.FC<{ t: number; hoja?: boolean }> = ({ t, hoja = true }) => {
  const w = viento(t);
  const copas: [number, number, number, number][] = [[215, 230, 85, 1], [385, 215, 90, 1.05], [190, 150, 70, 1.12], [410, 130, 72, 1.1], [300, 150, 105, 1.15], [300, 250, 80, 0.95]];
  return (
    <g>
      <Sombra x={ARBOL.x} y={ARBOL.y} w={150} />
      <path d="M 230 508 Q 262 490 270 470 M 370 508 Q 338 490 332 470" stroke={INK} strokeWidth={18} strokeLinecap="round" fill="none" />
      <path d="M 230 508 Q 262 490 270 470 M 370 508 Q 338 490 332 470" stroke="#7A4A22" strokeWidth={9} strokeLinecap="round" fill="none" />
      <path d="M 255 508 Q 275 420 280 255 L 322 255 Q 328 420 350 508 Z" fill="#8A5A2B" {...L} strokeWidth={6} />
      <path d="M 292 480 Q 290 420 296 360 M 318 470 Q 322 430 318 390" stroke="#6E4520" strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={306} cy={405} rx={13} ry={18} fill="#4A2E14" {...L} strokeWidth={4} />
      {/* rama con la hoja */}
      <g transform={`rotate(${w * 3} 325 355)`}>
        <path d={`M 318 360 Q 410 335 ${PUNTA.x} ${PUNTA.y}`} stroke={INK} strokeWidth={26} strokeLinecap="round" fill="none" />
        <path d={`M 318 360 Q 410 335 ${PUNTA.x} ${PUNTA.y}`} stroke="#8A5A2B" strokeWidth={15} strokeLinecap="round" fill="none" />
        {[[410, 322, -40], [450, 305, 30], [430, 345, 150]].map(([a, b, r], i) => <Hoja key={i} x={a} y={b} rot={r + osc(t, 1.8, i * 0.3) * 12} s={0.8} c={P.verde} />)}
        {hoja && <Hoja x={HOJA_INI.x} y={HOJA_INI.y} rot={osc(t, 2.4) * 22 + w * 10} s={1} />}
      </g>
      {/* copa */}
      <g transform={`rotate(${w * 2.5} 300 320)`}>
        {copas.map(([x, y, r, f], i) => <circle key={i} cx={x} cy={y} r={r} fill={tono(COPA, f)} {...L} strokeWidth={6} />)}
        {[[260, 110], [350, 170], [220, 200], [400, 230], [180, 140]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={14 + (i % 2) * 6} fill={tono(COPA, 1.35)} />)}
        {[[240, 260], [360, 120], [330, 260], [170, 190]].map(([x, y], i) => <circle key={`n${i}`} cx={x} cy={y} r={7} fill={HOJA_C} stroke={INK} strokeWidth={3} />)}
      </g>
    </g>
  );
};

/** botella de gas (base en x, y), etiqueta sin la respuesta */
const Botella: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-8} y={-176} width={16} height={30} fill={P.gris} {...L} strokeWidth={4} />
    <rect x={6} y={-170} width={18} height={10} rx={3} fill={P.grisOsc} {...L} strokeWidth={3} />
    <ellipse cx={0} cy={-178} rx={22} ry={7} fill={P.rojo} {...L} strokeWidth={4} />
    <path d="M -36 0 L -36 -112 Q -36 -150 0 -150 Q 36 -150 36 -112 L 36 0 Z" fill={BOT_C} {...L} strokeWidth={6} />
    <path d="M -36 -118 Q 0 -128 36 -118" stroke={tono(BOT_C, 0.7)} strokeWidth={8} fill="none" />
    <rect x={-26} y={-136} width={9} height={120} rx={4} fill="#FFFFFF" opacity={0.45} />
    <rect x={-30} y={-108} width={60} height={52} rx={8} fill="#FFFFFF" {...L} strokeWidth={4} />
    <path d="M -11 -92 L 11 -92" stroke={INK} strokeWidth={5} />
    <circle cx={-11} cy={-92} r={9} fill={P.azul} {...L} strokeWidth={3} />
    <circle cx={11} cy={-92} r={9} fill={P.azul} {...L} strokeWidth={3} />
    <text x={0} y={-62} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={17} fill={INK}>GAS</text>
    <rect x={-39} y={-12} width={78} height={12} rx={4} fill={tono(BOT_C, 0.7)} {...L} strokeWidth={4} />
  </g>
);

const Pajaro: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  const a = osc(t, 3);
  return <path transform={`translate(${x} ${y}) scale(${s})`} d={`M -26 ${-a * 12} Q -12 -10 0 0 Q 12 -10 26 ${-a * 12}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />;
};

/** hojitas que vuela el viento */
const Revoloteo: React.FC<{ t: number; n?: number; vel?: number; y0?: number; alto?: number; sem?: number }> = ({ t, n = 10, vel = 260, y0 = 120, alto = 380, sem = 0 }) => (
  <g>{Array.from({ length: n }, (_, i) => {
    const j = i + sem;
    const x = ((azar(j) * 1300 + t * vel * (0.8 + azar(j + 3) * 0.5)) % 1300) - 170;
    const y = y0 + azar(j + 7) * alto + osc(t, 0.8 + azar(j) * 0.6, azar(j + 1)) * 25;
    return <Hoja key={i} x={x} y={y} rot={t * 220 * (azar(j + 2) - 0.3) + j * 40} s={0.45 + azar(j + 5) * 0.3} c={[P.verde, "#8BD34A", HOJA_C][i % 3]} />;
  })}</g>
);

/** ráfaga de viento en rizo que cruza la toma */
const Rafaga: React.FC<{ t: number; desde: number; y: number; dur?: number }> = ({ t, desde, y, dur = 0.9 }) => {
  const p = k(t, desde, desde + dur);
  if (p <= 0 || p >= 1) return null;
  const x = lerp(-150, 1150, p);
  const d = `M ${x - 280} ${y} L ${x} ${y} q 50 0 50 -30 q 0 -26 -26 -26 q -22 0 -20 22`;
  return (
    <g opacity={Math.sin(p * Math.PI)}>
      <path d={d} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** pasto del frente que se mece */
const Pastito: React.FC<{ t: number }> = ({ t }) => (
  <g>{Array.from({ length: 22 }, (_, i) => {
    const x = -60 + i * 50 + azar(i + 30) * 20, y = 545 + azar(i + 40) * 50, w = viento(t + azar(i) * 0.4) * 10;
    return <path key={i} d={`M ${x} ${y} q ${w} -18 ${w * 1.6 - 6} -32 M ${x + 8} ${y} q ${w} -22 ${w * 1.8 + 6} -40 M ${x + 16} ${y} q ${w} -14 ${w * 1.4 + 12} -26`} stroke={tono(P.pasto, 0.72)} strokeWidth={5} strokeLinecap="round" fill="none" />;
  })}</g>
);

/** el bosque completo (mismo de día, mismo viento) */
const Bosque: React.FC<{ t: number; hoja?: boolean }> = ({ t, hoja }) => (
  <g>
    <Cielo colores={CIELO_DIA} />
    <Sol x={820} y={95} r={52} t={t} />
    <Nube x={150} y={90} s={0.9} t={t} vel={30} />
    <Nube x={560} y={60} s={0.7} t={t} vel={22} />
    <Nube x={980} y={150} s={0.6} t={t} vel={26} />
    <Campo y={SUELO} color={P.pasto} cerros="#3FA956" />
    {[[-40, 0.8], [60, 0.7], [150, 0.85], [470, 0.75], [560, 0.85], [660, 0.7], [770, 0.85], [880, 0.75], [990, 0.8]].map(([x, s], i) => <Pino key={i} x={x} y={455 + (i % 2) * 8} s={s} c={i % 2 ? "#2E8B4A" : "#27794A"} t={t} f={azar(i)} />)}
    {[[120, 0.8], [520, 0.75], [740, 0.85], [905, 0.8]].map(([x, s], i) => <Copudo key={i} x={x} y={478 + (i % 2) * 6} s={s} c={i % 2 ? "#4CC05E" : "#3DAE55"} t={t} f={azar(i + 20)} />)}
    <path d={`M -400 560 Q 200 520 480 540 Q 760 560 1360 525`} stroke={tono(P.pasto, 0.85)} strokeWidth={4} fill="none" />
    <ArbolGrande t={t} hoja={hoja} />
    {/* flores, hongo y piedra */}
    {[[170, 530, P.rosa], [420, 535, P.amarillo], [800, 545, P.rojo], [880, 520, P.amarillo], [60, 560, P.morado]].map(([x, y, c], i) => (
      <g key={i} transform={`rotate(${viento(t + i * 0.3) * 8} ${x} ${y})`}>
        <path d={`M ${x} ${y} L ${x} ${Number(y) - 26}`} stroke={P.verdeOsc} strokeWidth={4} />
        {[0, 1, 2, 3, 4].map((p) => <circle key={p} cx={Number(x) + Math.cos(p * 1.256) * 8} cy={Number(y) - 26 + Math.sin(p * 1.256) * 8} r={6} fill={String(c)} stroke={INK} strokeWidth={2.5} />)}
        <circle cx={x} cy={Number(y) - 26} r={4} fill={P.amarillo} stroke={INK} strokeWidth={2} />
      </g>
    ))}
    <g>
      <rect x={455} y={505} width={12} height={20} rx={4} fill="#FFF3DC" {...L} strokeWidth={3} />
      <path d="M 442 508 Q 461 478 480 508 Z" fill={P.rojo} {...L} strokeWidth={4} />
      <circle cx={455} cy={499} r={3} fill="#FFFFFF" /><circle cx={467} cy={496} r={3} fill="#FFFFFF" />
    </g>
    <path d="M 690 540 Q 692 508 725 506 Q 758 508 760 540 Z" fill={P.gris} {...L} />
    <path d="M 705 520 Q 718 512 730 516" stroke="#C6CCD8" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

/** piernas de la científica (bata blanca) que llegan caminando */
const Pies: React.FC<{ x: number; y: number; t: number; anda: number }> = ({ x, y, t, anda }) => {
  const f = osc(t, 2.2) * anda;
  return (
    <g>
      <Sombra x={x} y={y} w={70} />
      <path d={`M ${x - 14} ${y - 190} L ${x - 16 + f * 24} ${y - 8}`} stroke={INK} strokeWidth={32} strokeLinecap="round" />
      <path d={`M ${x - 14} ${y - 190} L ${x - 16 + f * 24} ${y - 8}`} stroke={PANT} strokeWidth={22} strokeLinecap="round" />
      <path d={`M ${x + 14} ${y - 190} L ${x + 16 - f * 24} ${y - 8}`} stroke={INK} strokeWidth={32} strokeLinecap="round" />
      <path d={`M ${x + 14} ${y - 190} L ${x + 16 - f * 24} ${y - 8}`} stroke={PANT} strokeWidth={22} strokeLinecap="round" />
      <ellipse cx={x - 28 + f * 24} cy={y - 4} rx={26} ry={11} fill={INK} />
      <ellipse cx={x + 4 - f * 24} cy={y - 4} rx={26} ry={11} fill={INK} />
      <path d={`M ${x - 46} ${y - 260} L ${x - 50} ${y - 150} Q ${x} ${y - 140} ${x + 50} ${y - 150} L ${x + 46} ${y - 260} Z`} fill={BATA} {...L} />
      <path d={`M ${x} ${y - 260} L ${x} ${y - 146}`} stroke={tono(BATA, 0.8)} strokeWidth={4} />
    </g>
  );
};

/** mano de la científica (coordenadas de la botella); cierra 0→1 envuelve los dedos */
const Mano: React.FC<{ x: number; y: number; cierra: number }> = ({ x, y, cierra }) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform="rotate(22 40 -32)">
      <rect x={66} y={-62} width={520} height={60} rx={24} fill={BATA} {...L} strokeWidth={6} />
      <path d="M 140 -56 L 140 -8 M 260 -56 L 260 -8" stroke={tono(BATA, 0.82)} strokeWidth={4} />
      <rect x={44} y={-60} width={30} height={56} rx={8} fill={PUNO} {...L} strokeWidth={5} />
    </g>
    <ellipse cx={36} cy={-32} rx={26} ry={30} fill={PIEL} {...L} strokeWidth={5} />
    {[0, 1, 2].map((i) => {
      const w = lerp(16, 62, cierra);
      return <rect key={i} x={34 - w} y={-50 + i * 13} width={w + 8} height={12} rx={6} fill={PIEL} {...L} strokeWidth={4} />;
    })}
    <path d={`M 30 -56 Q ${lerp(20, 4, cierra)} -66 ${lerp(10, -10, cierra)} -60`} stroke={INK} strokeWidth={15} strokeLinecap="round" fill="none" />
    <path d={`M 30 -56 Q ${lerp(20, 4, cierra)} -66 ${lerp(10, -10, cierra)} -60`} stroke={PIEL} strokeWidth={7} strokeLinecap="round" fill="none" />
  </g>
);

// ================= toma 1: plano general del bosque con viento =================
const Q1a: T = ({ t, d }) => (
  <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 470, y: 310, z: 1.1 }}>
    <Bosque t={t} />
    {[0, 1, 2].map((i) => <Pajaro key={i} x={lerp(-60 - i * 70, 640 - i * 70, k(t, 0, d))} y={130 + i * 26 + osc(t, 1, i * 0.3) * 8} t={t + i * 0.2} s={0.8 - i * 0.1} />)}
    <Botella x={BOT.x} y={BOT.y} />
    <Persona x={lerp(1010, 850, k(t, 0, d))} y={565} s={0.62} t={t} ropa={BATA} pantalon={PANT} piel={PIEL} pelo={PELO} camina voltea />
    <Rafaga t={t} desde={0.05} y={250} dur={1.1} />
    <Rafaga t={t} desde={0.8} y={400} dur={1.1} />
    <Revoloteo t={t} n={12} vel={300} y0={140} alto={340} />
    <Pastito t={t} />
  </Camara>
);

// ================= toma 2: la rama suelta la hoja =================
const Q1b: T = ({ t, d }) => {
  const suelta = 0.3;
  const p = k(t, suelta, d);
  const hx = HOJA_INI.x + Math.sin(p * Math.PI * 3) * 35;
  const hy = lerp(HOJA_INI.y, HOJA_MEDIO.y, p);
  return (
    <Camara t={t} d={d} de={{ x: 420, y: 260, z: 1.9 }} a={{ x: 470, y: 330, z: 2.05 }}>
      <Bosque t={t + 2} hoja={t < suelta} />
      {t >= suelta && (
        <g>
          <Hoja x={hx} y={hy} rot={Math.sin(p * Math.PI * 3) * 40} s={1} />
          {p < 0.4 && <path d={`M ${PUNTA.x - 22} ${PUNTA.y + 4} l -14 -10 M ${PUNTA.x + 22} ${PUNTA.y + 4} l 14 -10 M ${PUNTA.x} ${PUNTA.y - 14} l 0 -16`} stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={1 - p * 2.5} />}
          {[0, 1, 2].map((i) => { const q = k(t, suelta + i * 0.35, suelta + i * 0.35 + 0.8); return q > 0 && q < 1 ? <circle key={i} cx={hx + (i - 1) * 14} cy={hy - 30 - q * 30} r={4 * (1 - q) + 1} fill="#FFFFFF" stroke={INK} strokeWidth={2} /> : null; })}
        </g>
      )}
      <Revoloteo t={t} n={6} vel={180} y0={170} alto={260} sem={40} />
    </Camara>
  );
};

// ================= toma 3: zoom a la botella, la hoja llega, ráfaga «whoosh» =================
const Q1c: T = ({ t, d }) => {
  const p = k(t, 0, 0.95);
  const hx = lerp(HOJA_MEDIO.x, HOJA_SUELO.x, p) + Math.sin(p * Math.PI * 2) * 20 * (1 - p);
  const hy = lerp(HOJA_MEDIO.y, HOJA_SUELO.y, outC(p));
  const llega = outC(k(t, 1.0, 1.7));
  return (
    <Camara t={t} d={d} de={{ x: 560, y: 410, z: 1.5 }} a={{ x: 615, y: 430, z: 2.3 }}>
      <Bosque t={t + 4} hoja={false} />
      <Hoja x={hx} y={hy} rot={lerp(0, 75, p)} s={1} />
      <Botella x={BOT.x} y={BOT.y} />
      {t > 0.45 && <Brillos t={t} x={BOT.x} y={BOT.y - 82} r={58} n={4} />}
      <Rafaga t={t} desde={0.35} y={400} dur={0.7} />
      <Rafaga t={t} desde={0.5} y={470} dur={0.7} />
      <Revoloteo t={t} n={8} vel={t > 0.35 && t < 1.1 ? 700 : 260} y0={300} alto={220} sem={70} />
      {t > 1.0 && <Pies x={lerp(1000, 770, llega)} y={540} t={t} anda={1 - k(t, 1.55, 1.75)} />}
    </Camara>
  );
};

// ================= toma 4: la mano toma la botella y muestra la etiqueta =================
const Q1d: T = ({ t, d }) => {
  const ent = outC(k(t, 0, 0.55));
  const cierra = k(t, 0.45, 0.65);
  const sube = io(k(t, 0.7, 1.3));
  const giro = lerp(0, -6, sube) + osc(t, 1.2) * 1.5 * sube;
  return (
    <g>
      <Camara t={t} d={d} de={{ x: 615, y: 420, z: 2.3 }} a={{ x: 605, y: 375, z: 2.75 }}>
        <Bosque t={t + 6} hoja={false} />
        <Hoja x={HOJA_SUELO.x} y={HOJA_SUELO.y} rot={75 + viento(t) * 6} s={1} />
        <ellipse cx={BOT.x} cy={BOT.y} rx={44 * (1 - sube * 0.4)} ry={8 * (1 - sube * 0.4)} fill="#000000" opacity={0.2} />
        <g transform={`translate(${BOT.x} ${BOT.y - sube * 80}) rotate(${giro}) scale(${1 + sube * 0.1})`}>
          <Botella x={0} y={0} />
          <Mano x={lerp(380, 0, ent)} y={lerp(70, 0, ent)} cierra={cierra} />
        </g>
        {t > 1.2 && <Brillos t={t} x={BOT.x - 4} y={BOT.y - 80 - 82} r={62} n={5} />}
        <Signos t={t} x={BOT.x - 10} y={BOT.y - 150} n={3} r={95} desde={1.35} />
      </Camara>
      <Vineta fuerza={0.35} />
    </g>
  );
};

export const TOMAS: T[] = [Q1a, Q1b, Q1c, Q1d];

export const SFX: { s: string; toma: number; t: number; v?: number }[] = [
  { s: "whoosh", toma: 0, t: 0.1, v: 0.5 },
  { s: "chirp", toma: 0, t: 0.8, v: 0.7 },
  { s: "pop", toma: 1, t: 0.3, v: 0.6 },
  { s: "whoosh", toma: 2, t: 0.35 },
  { s: "pasos", toma: 2, t: 1.05, v: 0.7 },
  { s: "click", toma: 3, t: 0.55 },
  { s: "ding", toma: 3, t: 1.25, v: 0.8 },
];
