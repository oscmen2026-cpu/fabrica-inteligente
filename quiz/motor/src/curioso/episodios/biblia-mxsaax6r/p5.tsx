// Pregunta 5 (Biblia): la colina árida bajo la tormenta. Un viajero con cayado camina hacia la colina,
// el viento levanta piedritas (una vuela hasta la roca de la cima), acercamiento a la roca y el sol se oculta.
import React from "react";
import { INK, P, k, io, outC, lerp, osc, azar, tono, sacude, Camara, Cielo, CIELO_TORMENTA, Sol, Nube, Rayo, Lluvia, Onoma, Sombra, Vineta, Persona } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
type Sfx = { s: "golpe" | "whoosh" | "pop" | "ding" | "boing" | "chirp" | "pasos" | "campana" | "risa" | "wah" | "error" | "click" | "alarma"; toma: number; t: number; v?: number };
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= lugar, colores y piezas (iguales en las 4 tomas) =================
const C = {
  tierra: "#D2AE74", tierraOsc: "#B08850", camino: "#E6CB96", colina: "#B98A52", colinaOsc: "#9C703E",
  roca: "#BDB2A0", rocaOsc: "#8F8574", hueco: "#3E352E", lejos: "#8E7D66", muro: "#CDB48A", muroOsc: "#A88F66",
  nubeG: "#6A7490", nubeN: "#2B3048", tunica: "#3A6EA5", manto: "#E0C9A0", pelo: "#3A2416", seco: "#C9B45A", secoOsc: "#A8954A",
  tronco: "#6E4A2A", hoja: "#8A9A4A", polvo: "#E8D6B0", piedra: "#C9BBA2",
};
const SOL = { x: 300, y: 115 };
const SUELO = 470;
const CIMA = { x: 620, ancho: 320, alto: 275 };
/** altura de la superficie de la colina en x */
const colinaY = (x: number) => {
  const u = (x - CIMA.x) / CIMA.ancho;
  if (Math.abs(u) >= 1) return SUELO;
  return SUELO - CIMA.alto * (0.5 + 0.5 * Math.cos(Math.PI * u));
};
const ROCA = { x: 625, y: colinaY(625) + 30 };
const OJOS = [{ x: ROCA.x - 33, y: ROCA.y - 62 }, { x: ROCA.x + 33, y: ROCA.y - 62 }];
/** la piedra que el viento lleva hasta la roca: dónde queda al final */
const PIEDRA_FIN = { x: 538, y: colinaY(538) + 6 };

const colinaD = (() => {
  let d = `M 290 ${SUELO + 40}`;
  for (let x = 290; x <= 950; x += 10) d += ` L ${x} ${colinaY(x).toFixed(1)}`;
  return d + ` L 950 ${SUELO + 40} Z`;
})();
const sombraColinaD = (() => {
  let d = `M 700 ${colinaY(700).toFixed(1)}`;
  for (let x = 710; x <= 950; x += 10) d += ` L ${x} ${colinaY(x).toFixed(1)}`;
  return d + ` L 950 ${SUELO + 40} L 780 ${SUELO + 40} Q 730 340 700 ${colinaY(700).toFixed(1)} Z`;
})();

const Montes: React.FC = () => (
  <g>
    <path d={`M -400 ${SUELO} Q -260 330 -90 405 Q 60 330 210 398 Q 330 350 430 420 Q 640 300 880 390 Q 1080 310 1360 ${SUELO} Z`} fill={C.lejos} {...L} />
    <path d="M -60 410 Q 0 380 60 392 M 700 360 Q 760 340 820 362" stroke={tono(C.lejos, 0.85)} strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

const Muralla: React.FC = () => (
  <g>
    <path d="M -10 412 Q -10 368 30 368 Q 70 368 70 412 Z" fill="#D9B45A" {...L} strokeWidth={4} />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-256 + i * 40} y={398} width={22} height={16} fill={C.muro} {...L} strokeWidth={3} />)}
    <rect x={-260} y={410} width={480} height={70} fill={C.muro} {...L} strokeWidth={4} />
    {Array.from({ length: 10 }, (_, i) => <path key={`l${i}`} d={`M ${-250 + i * 48} ${430 + (i % 2) * 18} l 26 0`} stroke={C.muroOsc} strokeWidth={4} strokeLinecap="round" />)}
    {[-170, 130].map((x) => (
      <g key={x}>
        {[0, 1, 2].map((j) => <rect key={j} x={x - 32 + j * 24} y={358} width={16} height={16} fill={C.muro} {...L} strokeWidth={3} />)}
        <rect x={x - 32} y={370} width={64} height={110} fill={C.muro} {...L} strokeWidth={4} />
        <path d={`M ${x - 9} 420 L ${x - 9} 404 Q ${x} 392 ${x + 9} 404 L ${x + 9} 420 Z`} fill={C.hueco} />
      </g>
    ))}
  </g>
);

const RAMAS: { d: string; w: number }[] = [
  { d: "M 0 0 Q -6 -70 4 -120", w: 18 },
  { d: "M 2 -96 Q -30 -138 -62 -160", w: 10 },
  { d: "M 4 -116 Q 30 -160 56 -180", w: 9 },
  { d: "M -40 -146 Q -48 -180 -38 -206", w: 6 },
  { d: "M 32 -150 Q 62 -152 84 -140", w: 5 },
  { d: "M 4 -120 Q 0 -170 10 -214", w: 7 },
];
const ArbolSeco: React.FC<{ x: number; y: number; s?: number; t: number; viento: number }> = ({ x, y, s = 1, t, viento }) => {
  const a = osc(t, 0.9) * 3 * viento + viento * 3;
  const hojas = [[-62, -160], [56, -180], [-38, -206], [84, -140], [10, -214]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={0} y={0} w={70} />
      <g transform={`rotate(${a} 0 0)`}>
        {RAMAS.map((r, i) => <path key={`n${i}`} d={r.d} stroke={INK} strokeWidth={r.w + 9} fill="none" strokeLinecap="round" />)}
        {RAMAS.map((r, i) => <path key={`c${i}`} d={r.d} stroke={C.tronco} strokeWidth={r.w} fill="none" strokeLinecap="round" />)}
        <path d="M -4 -30 Q 2 -50 -2 -70" stroke={tono(C.tronco, 0.75)} strokeWidth={3} fill="none" />
        {hojas.map(([hx, hy], i) => (
          <ellipse key={i} cx={hx} cy={hy} rx={11} ry={6} fill={C.hoja} {...L} strokeWidth={3}
            transform={`rotate(${20 + osc(t, 2 + i * 0.3, i * 0.2) * 25 * viento} ${hx} ${hy})`} />
        ))}
      </g>
    </g>
  );
};

const Matojo: React.FC<{ x: number; y: number; s?: number; t: number; viento: number }> = ({ x, y, s = 1, t, viento }) => {
  const a = (osc(t, 1.6, x * 0.01) * 6 + 8) * viento;
  const tallos = [-50, -30, -12, 8, 26, 46];
  const d = (g: number, i: number) => `M 0 0 Q ${g * 0.4} -20 ${g * 0.7 + a} ${-30 - (i % 2) * 12}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {tallos.map((g, i) => <path key={`n${i}`} d={d(g, i)} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />)}
      {tallos.map((g, i) => <path key={`c${i}`} d={d(g, i)} stroke={i % 2 ? C.seco : C.secoOsc} strokeWidth={5} fill="none" strokeLinecap="round" />)}
    </g>
  );
};

/** la roca de la cima, con su forma rara (dos huecos y una grieta) */
const Roca: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -85 16 Q -102 -50 -62 -92 Q -10 -128 45 -108 Q 102 -84 88 16 Q 0 6 -85 16 Z" fill={C.roca} {...L} strokeWidth={6} />
    <path d="M 50 -104 Q 100 -82 88 16 Q 72 12 60 10 Q 82 -40 50 -104 Z" fill={C.rocaOsc} opacity={0.6} />
    <path d="M -64 -78 Q -44 -106 -8 -114" stroke={tono(C.roca, 1.3)} strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M -50 -66 Q -34 -84 -16 -68 Q -16 -46 -34 -42 Q -52 -48 -50 -66 Z" fill={C.hueco} {...L} strokeWidth={3} />
    <path d="M 16 -68 Q 34 -84 50 -66 Q 52 -48 34 -42 Q 16 -46 16 -68 Z" fill={C.hueco} {...L} strokeWidth={3} />
    <path d="M -6 -30 Q 0 -40 6 -30 L 0 -20 Z" fill={C.hueco} />
    <path d="M -36 -6 L -20 -12 L -6 -4 L 10 -12 L 26 -5" stroke={C.hueco} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 62 -92 L 52 -78 L 60 -64" stroke={C.rocaOsc} strokeWidth={3} fill="none" />
    {[[-70, -20, 6], [-58, -4, 4], [70, -30, 5]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill="#9AA05A" />)}
    <path d="M -100 20 Q 0 6 100 20" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
    {[[-96, 22, 9], [92, 22, 8], [-70, 26, 6]].map(([a, b, r], i) => <ellipse key={`p${i}`} cx={a} cy={b} rx={r * 1.3} ry={r} fill={C.roca} {...L} strokeWidth={3} />)}
  </g>
);

/** la piedrita que el viento arrastra */
const Piedra: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -14 4 Q -16 -10 -4 -13 Q 10 -15 15 -4 Q 17 8 4 11 Q -12 12 -14 4 Z" fill={C.piedra} {...L} strokeWidth={3.5} />
    <path d="M -8 -4 Q 0 -8 8 -4" stroke={tono(C.piedra, 0.75)} strokeWidth={3} fill="none" strokeLinecap="round" />
  </g>
);

/** el cielo, el sol (cubre = cuánto lo tapan las nubes negras), la colina, la roca, la muralla lejana y el árbol seco */
const Lugar: React.FC<{ t: number; cubre: number; viento: number }> = ({ t, cubre, viento }) => (
  <g>
    <Cielo colores={CIELO_TORMENTA} hasta={SUELO} />
    <Sol x={SOL.x} y={SOL.y} r={50} t={t} />
    <Nube x={560} y={70} s={1.5} color={C.nubeG} t={t} vel={8} />
    <Nube x={840} y={120} s={1.2} color={C.nubeG} t={t} vel={6} />
    <Nube x={60} y={60} s={1.2} color={C.nubeG} t={t} vel={5} />
    <Nube x={lerp(SOL.x - 330, SOL.x - 70, cubre)} y={SOL.y + 18} s={1.45} color={C.nubeN} />
    <Nube x={lerp(SOL.x + 340, SOL.x + 75, cubre)} y={SOL.y - 10} s={1.6} color={tono(C.nubeN, 1.15)} />
    <Nube x={SOL.x + 10} y={lerp(-160, SOL.y - 30, cubre)} s={1.8} color={C.nubeN} />
    <Montes />
    <Muralla />
    <path d={colinaD} fill={C.colina} {...L} strokeWidth={6} />
    <path d={sombraColinaD} fill={C.colinaOsc} opacity={0.55} />
    {[[420, 30], [470, 50], [760, 40], [820, 70]].map(([x, dy], i) => <path key={i} d={`M ${x} ${colinaY(x) + dy} q 25 -6 45 -22`} stroke={C.colinaOsc} strokeWidth={5} fill="none" strokeLinecap="round" />)}
    <path d={`M 330 ${SUELO} Q 420 ${colinaY(430) + 30} 480 ${colinaY(480) + 22} Q 530 ${colinaY(530) + 26} 560 ${colinaY(560) + 16}`} stroke={C.camino} strokeWidth={12} fill="none" strokeLinecap="round" />
    {[390, 470, 720, 790, 860].map((x, i) => <ellipse key={i} cx={x} cy={colinaY(x) + 20} rx={13} ry={8} fill={C.roca} {...L} strokeWidth={3} />)}
    <Matojo x={500} y={colinaY(500) + 8} s={0.8} t={t} viento={viento} />
    <Matojo x={740} y={colinaY(740) + 8} s={0.9} t={t + 0.4} viento={viento} />
    <Roca x={ROCA.x} y={ROCA.y} />
    {/* llanura seca */}
    <rect x={-400} y={SUELO} width={1760} height={700} fill={C.tierra} {...L} />
    <path d={`M -120 640 Q 160 520 350 ${SUELO + 3} L 392 ${SUELO + 3} Q 220 540 40 660 Z`} fill={C.camino} />
    {Array.from({ length: 16 }, (_, i) => {
      const x = -60 + i * 68 + azar(i + 200) * 30, y = 500 + azar(i + 220) * 90;
      return <path key={i} d={`M ${x} ${y} l 16 5 l 10 -7 l 14 6 m -24 1 l -4 10`} stroke={C.tierraOsc} strokeWidth={3} fill="none" strokeLinecap="round" />;
    })}
    {Array.from({ length: 12 }, (_, i) => {
      const x = -40 + i * 90 + azar(i + 240) * 40, y = 486 + azar(i + 260) * 100, a = (osc(t, 1.4, i * 0.1) * 3 + 4) * viento;
      return <path key={`h${i}`} d={`M ${x} ${y} l ${5 + a} -14 l 5 14 m 3 0 l ${6 + a} -11 l 3 11`} stroke={C.secoOsc} strokeWidth={4} fill="none" strokeLinecap="round" />;
    })}
    <ArbolSeco x={150} y={490} s={1.1} t={t} viento={viento} />
    <Matojo x={70} y={560} s={1.1} t={t + 0.7} viento={viento} />
    {/* rayos de sol que se apagan cuando las nubes lo tapan */}
    {cubre < 0.95 && (
      <g opacity={(1 - cubre) * 0.3}>
        {[0, 1, 2, 3].map((i) => {
          const a0 = 0.45 + i * 0.24, a1 = a0 + 0.09;
          return <path key={i} d={`M ${SOL.x} ${SOL.y} L ${SOL.x + Math.cos(a0) * 900} ${SOL.y + Math.sin(a0) * 900} L ${SOL.x + Math.cos(a1) * 900} ${SOL.y + Math.sin(a1) * 900} Z`} fill="#FFF1B8" />;
        })}
      </g>
    )}
  </g>
);

/** piedritas del suelo; rafaga = segundo en que el viento las levanta (sin rafaga se quedan quietas) */
const GUI = Array.from({ length: 11 }, (_, i) => ({
  x: 170 + i * 38 + azar(i + 40) * 16, y: 488 + azar(i + 60) * 40, r: 7 + azar(i + 80) * 7,
  c: [C.roca, "#A89C88", "#D8CDB8"][i % 3], dx: 140 + azar(i + 90) * 170, alto: 30 + azar(i + 70) * 60,
}));
const Guijarros: React.FC<{ t: number; rafaga?: number }> = ({ t, rafaga }) => (
  <g>
    {GUI.map((g, i) => {
      const p = rafaga === undefined ? 0 : k(t, rafaga + i * 0.05, rafaga + i * 0.05 + 0.8);
      const x = g.x + g.dx * outC(p), y = g.y - Math.sin(p * Math.PI) * g.alto;
      const pp = rafaga === undefined ? 0 : k(t, rafaga + i * 0.05, rafaga + i * 0.05 + 0.6);
      return (
        <g key={i}>
          {pp > 0 && pp < 1 && <circle cx={g.x + pp * 30} cy={g.y - pp * 14} r={10 + pp * 30} fill={C.polvo} stroke={INK} strokeWidth={2} opacity={(1 - pp) * 0.7} />}
          {p > 0 && p < 1 && <Sombra x={x} y={g.y + 4} w={g.r * 1.2} />}
          <ellipse cx={x} cy={y} rx={g.r * 1.3} ry={g.r} fill={g.c} {...L} strokeWidth={3} transform={`rotate(${p * 300 * (azar(i) - 0.3)} ${x} ${y})`} />
        </g>
      );
    })}
  </g>
);

const Viajero: React.FC<{ x: number; y: number; s: number; t: number; camina?: boolean; boca?: "feliz" | "o" | "susto"; brazo?: number }> = ({ x, y, s, t, camina = false, boca = "feliz", brazo = 0 }) => {
  const f = camina ? osc(t, 2.2) : 0;
  const hx = -52 - f * 16;
  const cola = osc(t, 3);
  const extra = (
    <g>
      <path d={`M 34 -218 Q 70 ${-214 + cola * 8} ${96 + cola * 6} ${-196 + cola * 10} Q 70 -200 36 -204 Z`} fill={C.manto} {...L} strokeWidth={4} />
      <path d="M -45 -198 Q -50 -260 0 -260 Q 50 -260 45 -198 Q 32 -232 0 -234 Q -32 -232 -45 -198 Z" fill={C.manto} {...L} strokeWidth={4} />
      <path d="M -44 -224 Q 0 -244 44 -224" stroke="#A8442A" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d={`M ${hx - 6} -250 L ${hx + 6} -2 M ${hx - 6} -250 Q ${hx - 8} -282 ${hx + 18} -278`} stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" />
      <path d={`M ${hx - 6} -250 L ${hx + 6} -2 M ${hx - 6} -250 Q ${hx - 8} -282 ${hx + 18} -278`} stroke={C.tronco} strokeWidth={6} fill="none" strokeLinecap="round" />
      <circle cx={hx} cy={-96} r={11} fill={P.pielMorena} {...L} strokeWidth={4} />
    </g>
  );
  return <Persona x={x} y={y} s={s} t={t} camina={camina} boca={boca} brazo={brazo} ropa={C.tunica} pantalon="#7A5232" pelo={C.pelo} piel={P.pielMorena} gorro={extra} />;
};

const Viento: React.FC<{ t: number; fuerza: number; y0: number; alto: number }> = ({ t, fuerza, y0, alto }) => (
  <g opacity={0.75 * fuerza}>
    {Array.from({ length: 12 }, (_, i) => {
      const x = ((t * (700 + azar(i + 5) * 500) + azar(i) * 1500) % 1500) - 300;
      const y = y0 + azar(i + 20) * alto, w = 70 + azar(i + 30) * 90;
      return <path key={i} d={`M ${x} ${y} q ${w / 2} -12 ${w} 0 q ${w / 3} 10 ${w / 2} -6`} stroke={P.blanco} strokeWidth={5} fill="none" strokeLinecap="round" />;
    })}
  </g>
);
const Polvo: React.FC<{ t: number; fuerza: number; y0: number; alto: number }> = ({ t, fuerza, y0, alto }) => (
  <g>
    {Array.from({ length: 22 }, (_, i) => {
      const x = ((t * 500 * fuerza + azar(i + 100) * 1400) % 1400) - 200;
      const y = y0 + azar(i + 120) * alto + osc(t, 1.3, azar(i)) * 10;
      return <circle key={i} cx={x} cy={y} r={2 + azar(i + 140) * 4} fill={C.polvo} stroke={INK} strokeWidth={1.5} opacity={0.85} />;
    })}
  </g>
);
const Cuervos: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const a = t * 0.9 + i * 2.1, x = ROCA.x + Math.cos(a) * (110 + i * 25), y = 62 + Math.sin(a) * 26 + i * 10, ala = 8 + osc(t, 2.5, i * 0.3) * 7;
      return <path key={i} d={`M ${x - 16} ${y - ala} Q ${x - 8} ${y - 2} ${x} ${y} Q ${x + 8} ${y - 2} ${x + 16} ${y - ala}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    })}
  </g>
);
const Oscuro: React.FC<{ o: number }> = ({ o }) => <rect x={-400} y={-400} width={1760} height={1400} fill="#0E1230" opacity={o} />;

// ================= 1. la colina árida bajo la tormenta (plano general) =================
const T1: T = ({ t, d }) => (
  <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 500, y: 290, z: 1.12 }} sac={sacude(t, 1.2, 6)}>
    <Lugar t={t} cubre={lerp(0.15, 0.3, k(t, 0, d))} viento={0.5} />
    <Guijarros t={t} />
    <Cuervos t={t} />
    <Viajero x={lerp(110, 200, k(t, 0, d))} y={505} s={0.45} t={t} camina />
    <Polvo t={t} fuerza={0.5} y0={430} alto={120} />
    <Viento t={t} fuerza={0.5} y0={280} alto={260} />
    <Rayo t={t} cuando={1.2} x={840} />
  </Camara>
);

// ================= 2. el viento levanta las piedritas (a ras del suelo) =================
const T2: T = ({ t, d }) => {
  const raf = 0.35;
  const pv = k(t, 0.5, 1.4);
  return (
    <Camara t={t} d={d} de={{ x: 300, y: 440, z: 1.9 }} a={{ x: 360, y: 430, z: 2.05 }}>
      <Lugar t={t} cubre={0.3} viento={lerp(0.5, 1.2, k(t, 0.2, 0.6))} />
      <Guijarros t={t} rafaga={raf} />
      {pv < 1 && <Piedra x={lerp(380, 640, pv)} y={lerp(500, 250, pv) - Math.sin(pv * Math.PI) * 60} rot={pv * 540} s={1.3} />}
      <Viajero x={lerp(200, 250, k(t, 0, d))} y={505} s={0.45} t={t} camina />
      <Polvo t={t} fuerza={1.4} y0={420} alto={150} />
      <Viento t={t} fuerza={k(t, 0.2, 0.5)} y0={330} alto={220} />
      <Onoma t={t} cuando={raf} texto="¡FUUU!" x={470} y={330} size={46} rot={-6} />
    </Camara>
  );
};

// ================= 3. acercamiento a la roca de forma rara =================
const T3: T = ({ t, d }) => {
  const vuela = k(t, 0, 0.45), rueda = io(k(t, 0.45, 1.0));
  const lx = 512, ly = colinaY(512) + 2;
  const px = t < 0.45 ? lerp(430, lx, vuela) : lerp(lx, PIEDRA_FIN.x, rueda);
  const py = t < 0.45 ? lerp(60, ly, vuela * vuela) : lerp(ly, PIEDRA_FIN.y, rueda) - Math.sin(rueda * Math.PI) * 12;
  return (
    <Camara t={t} d={d} de={{ x: 600, y: 250, z: 1.6 }} a={{ x: 625, y: 170, z: 2.4 }} sac={sacude(t, 0.45, 8, 0.3)}>
      <Lugar t={t} cubre={lerp(0.3, 0.4, k(t, 0, d))} viento={1} />
      {/* el viento silba por los huecos de la roca */}
      {OJOS.map((o, j) => (
        <g key={j}>
          <g transform={`rotate(${t * 220 * (j ? -1 : 1)} ${o.x} ${o.y})`}>
            <path d={`M ${o.x + 9} ${o.y} A 9 9 0 1 1 ${o.x} ${o.y - 9}`} stroke={C.polvo} strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
          {Array.from({ length: 5 }, (_, i) => {
            const q = (t * 1.2 + i / 5 + j * 0.1) % 1;
            return <circle key={i} cx={o.x + q * 90} cy={o.y - q * 24 + osc(t, 2, i * 0.2) * 4} r={2.5 + azar(i + j * 7) * 2} fill={C.polvo} stroke={INK} strokeWidth={1.2} opacity={1 - q} />;
          })}
        </g>
      ))}
      <Piedra x={px} y={py} rot={Math.min(t, 1) * 500} s={1.3} />
      {t > 0.45 && t < 0.9 && <circle cx={lx} cy={ly} r={8 + k(t, 0.45, 0.9) * 26} fill={C.polvo} stroke={INK} strokeWidth={2} opacity={(1 - k(t, 0.45, 0.9)) * 0.8} />}
      <Viento t={t} fuerza={0.8} y0={60} alto={220} />
      <Onoma t={t} cuando={0.45} texto="¡TOC!" x={470} y={115} size={44} rot={-8} />
      <Vineta fuerza={0.25 + k(t, 0.6, d) * 0.3} />
    </Camara>
  );
};

// ================= 4. el sol se oculta tras las nubes negras (se abre el plano) =================
const T4: T = ({ t, d }) => {
  const cubre = lerp(0.4, 1, io(k(t, 0, 1.2)));
  const anda = t < 0.7;
  const asusta = t > 1.3;
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 230, z: 1.3 }} a={{ x: 470, y: 310, z: 1.0 }} sac={sacude(t, 1.3, 16)}>
      <Lugar t={t} cubre={cubre} viento={1.1} />
      <Guijarros t={t} rafaga={-10} />
      <Piedra x={PIEDRA_FIN.x} y={PIEDRA_FIN.y} rot={500} s={1.3} />
      <Viajero x={lerp(250, 285, k(t, 0, 0.7))} y={505} s={0.5} t={t} camina={anda} boca={asusta ? "susto" : "o"} brazo={asusta ? 1 : 0} />
      <Viento t={t} fuerza={0.9} y0={200} alto={300} />
      <Oscuro o={(cubre - 0.4) * 0.6} />
      <g opacity={k(t, 1.4, 1.8)}><Lluvia t={t} n={45} inclina={0.3} /></g>
      <Rayo t={t} cuando={1.3} x={760} />
      <Onoma t={t} cuando={1.3} texto="¡BRUUM!" x={690} y={150} size={60} rot={6} />
    </Camara>
  );
};

export const TOMAS: React.FC<{ t: number; d: number }>[] = [T1, T2, T3, T4];

export const SFX: Sfx[] = [
  { s: "pasos", toma: 0, t: 0.1, v: 0.6 },
  { s: "golpe", toma: 0, t: 1.2, v: 0.7 },
  { s: "pasos", toma: 1, t: 0, v: 0.5 },
  { s: "whoosh", toma: 1, t: 0.3, v: 1.1 },
  { s: "whoosh", toma: 2, t: 0.05, v: 0.8 },
  { s: "click", toma: 2, t: 0.45, v: 1.2 },
  { s: "whoosh", toma: 3, t: 0.2, v: 0.8 },
  { s: "golpe", toma: 3, t: 1.3, v: 1.3 },
];
