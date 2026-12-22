// Pregunta 6 (Ciencia): «¿Cuál es el metal más liviano?» — taller con balanza, barra de metal, número de gramos y pluma.
import React from "react";
import { INK, P, k, io, outC, lerp, osc, azar, tono, sacude, Camara, Onoma, Brillos, Vineta, Persona, Sombra } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= lugar, personaje y objetos (iguales en las 4 tomas) =================
const PARED = "#F4B860", PARED2 = "#E9A94E", TABLERO = "#D99A5B", MESA = "#B86F32", MESA2 = "#8F5124", PISO = "#6E4A2E";
const PIEL = P.pielMorena, BATA = "#FFFFFF", PANTALON = "#3B3F6B", PELO = "#E0603A", METAL = "#C3CAD6";
const BX = 560;            // centro de la balanza
const MESA_Y = 400;        // altura de la mesa de trabajo
const PLATO_Y = MESA_Y - 102; // parte de arriba del plato de la balanza
const BAR_X = BX - 20;     // donde queda la barra sobre el plato

const GAFAS = (
  <g>
    <rect x={-42} y={-236} width={84} height={10} rx={5} fill={P.morado} stroke={INK} strokeWidth={3} />
    <circle cx={-17} cy={-231} r={13} fill={P.celeste} stroke={INK} strokeWidth={4} />
    <circle cx={17} cy={-231} r={13} fill={P.celeste} stroke={INK} strokeWidth={4} />
    <circle cx={-21} cy={-235} r={4} fill="#FFFFFF" /><circle cx={13} cy={-235} r={4} fill="#FFFFFF" />
  </g>
);

/** el taller completo: pared, ventana, tablero de herramientas, lámpara, repisa y mesa */
const Taller: React.FC<{ t: number }> = ({ t }) => {
  const lx = BX + osc(t, 0.5) * 6;
  const dientes = "M 595 118" + Array.from({ length: 8 }, () => " l -9 8 l 9 8").join("");
  return (
    <g>
      <rect x={-400} y={-400} width={1760} height={1400} fill={PARED} />
      {Array.from({ length: 18 }, (_, i) => <path key={i} d={`M ${-350 + i * 100} -400 L ${-350 + i * 100} ${MESA_Y}`} stroke={PARED2} strokeWidth={5} />)}
      {/* ventana con el mismo día soleado */}
      <rect x={50} y={50} width={220} height={190} rx={10} fill={P.cielo} />
      <circle cx={215} cy={100} r={26} fill={P.amarillo} stroke={INK} strokeWidth={4} />
      <ellipse cx={100 + ((t * 10) % 40)} cy={105} rx={34} ry={14} fill="#FFFFFF" />
      <path d="M 50 195 Q 110 165 160 188 Q 220 168 270 195 L 270 240 L 50 240 Z" fill={P.pasto} stroke={INK} strokeWidth={4} />
      <path d="M 160 50 L 160 240 M 50 145 L 270 145" stroke="#FFFFFF" strokeWidth={10} />
      <rect x={50} y={50} width={220} height={190} rx={10} fill="none" stroke={INK} strokeWidth={7} />
      <rect x={36} y={240} width={248} height={18} rx={6} fill={MESA} {...L} />
      {/* tablero perforado con herramientas */}
      <rect x={330} y={40} width={500} height={230} rx={12} fill={TABLERO} {...L} strokeWidth={6} />
      {Array.from({ length: 19 * 9 }, (_, n) => <circle key={n} cx={350 + (n % 19) * 25} cy={58 + Math.floor(n / 19) * 25} r={3.5} fill={tono(TABLERO, 0.7)} />)}
      {/* martillo */}
      <rect x={392} y={95} width={16} height={150} rx={6} fill={P.cafeClaro} {...L} strokeWidth={4} />
      <rect x={362} y={72} width={76} height={30} rx={6} fill={P.grisOsc} {...L} strokeWidth={4} />
      {/* llave que se mece */}
      <g transform={`rotate(${osc(t, 0.9) * 10} 490 66)`}>
        <rect x={481} y={66} width={18} height={170} rx={8} fill={METAL} {...L} strokeWidth={4} />
        <circle cx={490} cy={66} r={22} fill={METAL} {...L} strokeWidth={4} />
        <rect x={482} y={40} width={16} height={24} fill={TABLERO} />
        <circle cx={490} cy={238} r={16} fill={METAL} {...L} strokeWidth={4} />
        <circle cx={490} cy={238} r={6} fill={TABLERO} {...L} strokeWidth={3} />
      </g>
      {/* serrucho */}
      <path d="M 595 110 L 655 110 L 655 250 L 595 250 Z" fill="#DDE3EC" {...L} strokeWidth={4} />
      <path d={dientes} fill="none" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <rect x={580} y={56} width={90} height={60} rx={18} fill={P.rojo} {...L} strokeWidth={4} />
      <ellipse cx={625} cy={86} rx={24} ry={12} fill={TABLERO} {...L} strokeWidth={3} />
      {/* desarmador */}
      <rect x={707} y={60} width={26} height={74} rx={10} fill={P.amarillo} {...L} strokeWidth={4} />
      <rect x={716} y={132} width={8} height={100} fill={METAL} {...L} strokeWidth={3} />
      {/* pinzas */}
      <path d="M 780 240 Q 772 190 788 150 L 795 80" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M 800 240 Q 808 190 792 150 L 785 80" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M 780 240 Q 772 190 788 150 L 795 80" stroke={P.azul} strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M 800 240 Q 808 190 792 150 L 785 80" stroke={P.azul} strokeWidth={7} fill="none" strokeLinecap="round" />
      <circle cx={790} cy={150} r={7} fill={METAL} stroke={INK} strokeWidth={3} />
      {/* repisa con frascos */}
      <rect x={860} y={196} width={260} height={16} rx={5} fill={MESA} {...L} />
      {([[900, P.verde], [960, P.morado], [1020, P.azul]] as [number, string][]).map(([x, c], i) => (
        <g key={i}>
          <rect x={x - 22} y={136} width={44} height={60} rx={10} fill={tono(c, 1.55)} />
          <rect x={x - 22} y={162} width={44} height={34} rx={8} fill={c} />
          <rect x={x - 22} y={136} width={44} height={60} rx={10} fill="none" {...L} strokeWidth={4} />
          <rect x={x - 26} y={126} width={52} height={14} rx={5} fill={P.grisOsc} {...L} strokeWidth={4} />
          <path d={`M ${x - 12} 148 L ${x - 12} 186`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
        </g>
      ))}
      {/* lámpara colgante con su cono de luz */}
      <path d={`M ${BX} -400 L ${lx} 10`} stroke={INK} strokeWidth={5} />
      <path d={`M ${lx - 46} 52 L ${lx - 220} ${MESA_Y} L ${lx + 220} ${MESA_Y} L ${lx + 46} 52 Z`} fill="#FFF6B8" opacity={0.3} />
      <path d={`M ${lx - 50} 52 L ${lx - 26} 10 L ${lx + 26} 10 L ${lx + 50} 52 Z`} fill={P.verde} {...L} />
      <ellipse cx={lx} cy={56} rx={18} ry={10} fill="#FFF3B0" {...L} strokeWidth={4} />
      {Array.from({ length: 14 }, (_, i) => {
        const yy = 70 + ((azar(i + 20) * 320 + t * 28) % 320);
        const xx = lx + (azar(i) - 0.5) * (60 + (yy - 60) * 1.0) + osc(t, 0.4, azar(i + 5)) * 8;
        return <circle key={i} cx={xx} cy={yy} r={2.5 + azar(i + 9) * 2} fill="#FFFFFF" opacity={0.6} />;
      })}
      {/* mesa de trabajo */}
      <rect x={-400} y={MESA_Y} width={1760} height={34} fill={MESA} {...L} strokeWidth={6} />
      {[-220, 90, 330, 780, 1010].map((x) => <path key={x} d={`M ${x} ${MESA_Y + 14} q 40 -6 80 0 t 60 0`} stroke={tono(MESA, 0.8)} strokeWidth={4} fill="none" strokeLinecap="round" />)}
      <rect x={-400} y={MESA_Y + 34} width={1760} height={130} fill={MESA2} {...L} strokeWidth={6} />
      {[-180, 100, 450, 800].map((x) => (
        <g key={x}>
          <rect x={x} y={MESA_Y + 52} width={240} height={94} rx={10} fill={tono(MESA2, 1.15)} {...L} />
          <rect x={x + 90} y={MESA_Y + 90} width={60} height={14} rx={7} fill={P.amarillo} {...L} strokeWidth={4} />
        </g>
      ))}
      <rect x={-400} y={MESA_Y + 164} width={1760} height={600} fill={PISO} {...L} strokeWidth={6} />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${-380 + i * 150} ${MESA_Y + 164} L ${-430 + i * 150} 1000`} stroke={tono(PISO, 0.8)} strokeWidth={5} />)}
      {/* cosas sobre la mesa */}
      <g>
        <rect x={120} y={344} width={110} height={56} rx={8} fill={P.azul} {...L} />
        <rect x={110} y={322} width={50} height={26} rx={4} fill={P.grisOsc} {...L} strokeWidth={4} />
        <rect x={190} y={322} width={50} height={26} rx={4} fill={P.grisOsc} {...L} strokeWidth={4} />
        <path d="M 240 360 L 290 360" stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <circle cx={292} cy={360} r={9} fill={P.rojo} stroke={INK} strokeWidth={3} />
      </g>
      <g>
        <rect x={770} y={336} width={140} height={64} rx={10} fill={P.rojo} {...L} />
        <path d="M 805 336 Q 805 306 840 306 Q 875 306 875 336" fill="none" stroke={INK} strokeWidth={8} />
        <rect x={826} y={352} width={28} height={16} rx={4} fill={P.amarillo} {...L} strokeWidth={3} />
      </g>
      {[[330, 394], [352, 396], [740, 395], [950, 394]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill={METAL} stroke={INK} strokeWidth={2.5} />)}
    </g>
  );
};

/** balanza digital sobre la mesa; num = lo que marca la pantalla */
const Balanza: React.FC<{ num: string; hunde?: number; brilla?: number }> = ({ num, hunde = 0, brilla = 0 }) => (
  <g>
    <Sombra x={BX} y={MESA_Y + 4} w={160} />
    <rect x={BX - 150} y={MESA_Y - 70} width={300} height={70} rx={18} fill={P.turquesa} {...L} strokeWidth={6} />
    <path d={`M ${BX - 132} ${MESA_Y - 60} L ${BX + 128} ${MESA_Y - 60}`} stroke={tono(P.turquesa, 1.35)} strokeWidth={5} strokeLinecap="round" />
    <rect x={BX - 92} y={MESA_Y - 57} width={154} height={46} rx={8} fill="#1F3A2C" {...L} strokeWidth={5} />
    {brilla > 0 && <rect x={BX - 102} y={MESA_Y - 66} width={174} height={64} rx={12} fill="none" stroke={P.amarillo} strokeWidth={6} opacity={brilla} />}
    <text x={BX - 15} y={MESA_Y - 22} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={34} fill="#7CFF9E">{num} g</text>
    <circle cx={BX + 95} cy={MESA_Y - 44} r={11} fill={P.rojo} {...L} strokeWidth={4} />
    <circle cx={BX + 125} cy={MESA_Y - 44} r={11} fill={P.amarillo} {...L} strokeWidth={4} />
    <rect x={BX + 84} y={MESA_Y - 24} width={52} height={10} rx={5} fill={tono(P.turquesa, 0.75)} />
    <rect x={BX - 18} y={MESA_Y - 88 + hunde} width={36} height={20} fill={P.gris} {...L} strokeWidth={4} />
    <rect x={BX - 135} y={PLATO_Y + hunde} width={270} height={16} rx={8} fill="#DDE3EC" {...L} strokeWidth={6} />
    <path d={`M ${BX - 115} ${PLATO_Y + 6 + hunde} L ${BX - 40} ${PLATO_Y + 6 + hunde}`} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
  </g>
);

/** barra de metal plateada; (x, y) = centro de abajo */
const Barra: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -90 -40 L -68 -60 L 112 -60 L 90 -40 Z" fill="#EEF1F6" {...L} />
    <path d="M 90 -40 L 112 -60 L 112 -20 L 90 0 Z" fill="#A9B1C0" {...L} />
    <rect x={-90} y={-40} width={180} height={40} rx={4} fill="#CDD3DD" {...L} />
    <path d="M -74 -28 L 40 -28" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
    <path d="M -56 -50 L 64 -50" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
    <path d="M 50 -12 l 14 -6 M 20 -9 l 10 -4" stroke="#9AA3B5" strokeWidth={3} strokeLinecap="round" />
  </g>
);

/** pluma blanca con punta rosa */
const Pluma: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M 0 -60 Q 34 -24 18 28 Q 8 46 0 54 Q -10 40 -20 24 Q -30 -26 0 -60 Z" fill="#FFFFFF" {...L} />
    <path d="M 0 -60 Q 18 -40 14 -22 Q 0 -30 -12 -24 Q -14 -46 0 -60 Z" fill={P.rosa} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M 0 -50 Q 2 10 0 72" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
    {[-8, 8, 24].map((yy) => <path key={yy} d={`M 1 ${yy} L 14 ${yy - 12} M -1 ${yy} L -14 ${yy - 12}`} stroke="#C9D2E6" strokeWidth={3} strokeLinecap="round" />)}
  </g>
);

/** mano con manga de bata que entra desde arriba a la izquierda; (x, y) = punto donde agarra */
const Mano: React.FC<{ x: number; y: number; abre: number; parte: "atras" | "frente" }> = ({ x, y, abre, parte }) => {
  if (parte === "atras") {
    return (
      <g>
        <path d={`M ${x - 560} ${y - 420} L ${x - 40} ${y - 40}`} stroke={INK} strokeWidth={72} strokeLinecap="round" />
        <path d={`M ${x - 560} ${y - 420} L ${x - 40} ${y - 40}`} stroke={BATA} strokeWidth={60} strokeLinecap="round" />
        <path d={`M ${x - 92} ${y - 78} L ${x - 58} ${y - 53}`} stroke={INK} strokeWidth={74} />
        <path d={`M ${x - 89} ${y - 76} L ${x - 61} ${y - 55}`} stroke={P.morado} strokeWidth={62} />
        <ellipse cx={x} cy={y - 20} rx={42} ry={30} fill={PIEL} {...L} />
      </g>
    );
  }
  return (
    <g>
      {[0, 1, 2, 3].map((i) => {
        const fx = x - 30 + i * 20;
        return <rect key={i} x={fx - 9} y={y - 20 - abre * 16} width={18} height={36 - abre * 14} rx={9} fill={PIEL} {...L} strokeWidth={4} transform={`rotate(${abre * (i - 1.5) * 14} ${fx} ${y - 20})`} />;
      })}
    </g>
  );
};

// ================= toma 1: taller, la científica entra y la cámara va a la balanza =================
const Toma1: T = ({ t, d }) => {
  const anda = k(t, 0, 1.35);
  const camina = anda < 1;
  const s = 1.25, brazo = 1.3, py = 620;
  const px = lerp(-90, 320, outC(anda));
  const f = camina ? osc(t, 2.2) : 0;
  const bob = camina ? -Math.abs(f) * 5 : 0;
  const hx = px + (52 + f * 16 + brazo * 10) * s, hy = py + bob + (-96 - brazo * 70) * s;
  return (
    <Camara t={t} d={d} de={{ x: 470, y: 300, z: 0.92 }} a={{ x: 540, y: 330, z: 1.2 }}>
      <Taller t={t} />
      <Balanza num="0.0" brilla={t > 1.1 ? 0.5 + 0.5 * osc(t, 2) : 0} />
      <Persona x={px} y={py} s={s} t={t} camina={camina} brazo={brazo} piel={PIEL} ropa={BATA} pantalon={PANTALON} pelo={PELO} gorro={GAFAS} boca={camina ? "feliz" : "o"} />
      <Barra x={hx} y={hy - 4} s={0.5} rot={-6 + f * 4} />
      <circle cx={hx} cy={hy} r={11 * s} fill={PIEL} stroke={INK} strokeWidth={4} />
    </Camara>
  );
};

// ================= toma 2: la mano pone la barra en el plato =================
const Toma2: T = ({ t, d }) => {
  const p = io(k(t, 0.05, 0.9));
  const pos = t >= 0.9;
  const hunde = pos ? 4 * Math.exp(-(t - 0.9) * 5) * Math.cos((t - 0.9) * 28) : 0;
  const bx = lerp(BX - 340, BAR_X, p), by = lerp(150, PLATO_Y, p) + hunde;
  const va = io(k(t, 1.05, 1.7)), abre = k(t, 0.95, 1.15);
  const gx = bx + 8 - va * 420, gy = by - 32 - va * 320;
  const golpe = 1 - k(t, 0.9, 1.3);
  return (
    <Camara t={t} d={d} de={{ x: 470, y: 270, z: 1.55 }} a={{ x: 545, y: 300, z: 1.85 }} sac={sacude(t, 0.9, 5, 0.3)}>
      <Taller t={t} />
      <Balanza num={pos ? "-.-" : "0.0"} hunde={hunde} />
      {p > 0.05 && p < 0.97 && [0, 1, 2].map((i) => (
        <path key={i} d={`M ${bx - 110 - i * 26} ${by - 70 - i * 18} q -30 -16 -60 -30`} stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
      ))}
      <Mano x={gx} y={gy} abre={abre} parte="atras" />
      <Barra x={bx} y={by} s={0.8} />
      <Mano x={gx} y={gy} abre={abre} parte="frente" />
      {pos && golpe > 0 && (
        <path d={`M ${BX - 150} ${PLATO_Y - 4} l -24 -12 M ${BX + 150} ${PLATO_Y - 4} l 24 -12 M ${BX - 140} ${PLATO_Y + 14} l -26 4 M ${BX + 140} ${PLATO_Y + 14} l 26 4`} stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={golpe} />
      )}
      <Onoma t={t} cuando={0.92} texto="¡TIC!" x={BX + 170} y={190} size={56} rot={8} />
    </Camara>
  );
};

// ================= toma 3: zoom a la pantalla, los gramos suben y se quedan cortos =================
const Toma3: T = ({ t, d }) => {
  const val = 5.3 * outC(k(t, 0.15, 1.05));
  const listo = t >= 1.05;
  const brilla = listo ? 1 - k(t, 1.05, 1.8) * 0.6 : 0;
  const plumaY = lerp(205, 252, k(t, 1.2, d)), plumaX = BX + 60 + osc(t, 0.8) * 18;
  return (
    <g>
      <Camara t={t} d={d} de={{ x: 545, y: 345, z: 2.9 }} a={{ x: 545, y: 352, z: 3.6 }}>
        <Taller t={t} />
        <Balanza num={val.toFixed(1)} brilla={brilla} />
        <Barra x={BAR_X} y={PLATO_Y} s={0.8} />
        {listo && <Brillos t={t} x={BX - 15} y={366} r={92} n={6} />}
        {t > 1.2 && <Pluma x={plumaX} y={plumaY} rot={osc(t, 0.7) * 30} s={0.55} />}
      </Camara>
      <Vineta fuerza={0.45} />
    </g>
  );
};

// ================= toma 4: detalle, la pluma flota junto a la barra y se posa =================
const Toma4: T = ({ t, d }) => {
  const land = io(k(t, 1.3, 1.7));
  const baja = io(k(t, 0.1, 1.6));
  const fx = lerp(BX + 60, BX + 100, baja) + Math.sin(t * 3.2) * 34 * (1 - land);
  const fy = lerp(250, PLATO_Y - 8, baja) - Math.sin(k(t, 0, 1.1) * Math.PI) * 50;
  const rot = lerp(Math.sin(t * 3.2 + 0.6) * 35, 78, land);
  return (
    <g>
      <Camara t={t} d={d} de={{ x: 560, y: 248, z: 2.15 }} a={{ x: 600, y: 262, z: 2.5 }}>
        <Taller t={t} />
        <Balanza num="5.3" />
        <Barra x={BAR_X} y={PLATO_Y} s={0.8} />
        <Brillos t={t} x={BAR_X + 10} y={PLATO_Y - 30} r={75} n={4} />
        {[0, 1, 2].map((i) => {
          const ox = ((t * 30 + i * 20) % 60) - 30;
          return <path key={i} d={`M ${BX + 10 + i * 45 + ox} ${190 + i * 24} q 20 -14 40 0 t 40 0`} stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.75 * (1 - land)} />;
        })}
        <Pluma x={fx} y={fy} rot={rot} s={0.6} />
      </Camara>
      <Vineta fuerza={0.35} />
    </g>
  );
};

export const TOMAS: React.FC<{ t: number; d: number }>[] = [Toma1, Toma2, Toma3, Toma4];

export const SFX: { s: string; toma: number; t: number; v?: number }[] = [
  { s: "pasos", toma: 0, t: 0.05, v: 0.8 },
  { s: "whoosh", toma: 1, t: 0.15, v: 0.7 },
  { s: "click", toma: 1, t: 0.9 },
  { s: "click", toma: 2, t: 0.35, v: 0.6 },
  { s: "click", toma: 2, t: 0.7, v: 0.6 },
  { s: "ding", toma: 2, t: 1.05 },
  { s: "whoosh", toma: 3, t: 0.1, v: 0.5 },
  { s: "pop", toma: 3, t: 1.6, v: 0.7 },
];
