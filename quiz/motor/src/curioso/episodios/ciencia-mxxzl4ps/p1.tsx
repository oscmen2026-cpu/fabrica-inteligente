// Pregunta 1 (Ciencia): «¿Qué planeta es el más cercano al Sol?»
// Un mismo mini video: un cohete rojo y blanco cruza el sistema solar, llega al planeta gris más interno,
// aterriza junto a un cráter y su astronauta señala un cartel flotante con el nombre escondido.
import React from "react";
import { INK, P, k, io, outC, pop, lerp, osc, azar, tono, sacude, Camara, Estrellas, Onoma, Signos, Brillos, Velocidad, Vineta, Letrero } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= el lugar y los objetos (iguales en las 4 tomas) =================
const ESPACIO = "#151B44";
const NEBULOSA = [P.morado, P.rosa, P.turquesa];
const GRIS = "#A9A6A0";
const GRIS_OSC = "#7E7B76";
const COHETE = { cuerpo: "#FFFFFF", punta: P.rojo, franja: P.azul, ventana: P.celeste };
const TRAJE = { tela: "#F4F6FF", panel: P.turquesa, visor: "#24305E" };

/** el Sol en el plano general */
const SOL = { x: 130, y: 300, r: 105 };
/** órbitas vistas en perspectiva (elipses alrededor del Sol). i = 0 es el planeta gris, el más interno. */
const ORB = [
  { rx: 190, ry: 64, a0: 0.35, v: 0.09, r: 26, c: GRIS },
  { rx: 290, ry: 96, a0: -1.2, v: 0.06, r: 30, c: "#F2B84B" },
  { rx: 400, ry: 132, a0: 0.95, v: 0.045, r: 34, c: P.azul },
  { rx: 520, ry: 170, a0: -0.55, v: 0.035, r: 26, c: "#E0603A" },
  { rx: 700, ry: 230, a0: 0.18, v: 0.02, r: 66, c: "#E8B27A" },
];
/** posición del planeta i en el tiempo continuo T (T = número de toma × 2 + t) */
const pos = (i: number, T: number) => {
  const o = ORB[i], a = o.a0 + o.v * T;
  return { x: SOL.x + Math.cos(a) * o.rx, y: SOL.y + Math.sin(a) * o.ry, atras: Math.sin(a) < 0 };
};

/** superficie del planeta gris en los primeros planos: altura del suelo en x */
const sueloY = (x: number) => { const u = (x + 400) / 1760; return 420 - 240 * u * (1 - u); };
const ATERRIZA_X = 380;

// ================= piezas =================
const Espacio: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-400} y={-400} width={1760} height={1400} fill={ESPACIO} />
    {NEBULOSA.map((c, i) => (
      <ellipse key={i} cx={[760, 300, 560][i] + osc(t, 0.05, i) * 20} cy={[120, 520, 330][i]} rx={[300, 260, 200][i]} ry={[110, 90, 70][i]} fill={c} opacity={0.18} transform={`rotate(${[-15, 10, -5][i]} ${[760, 300, 560][i]} ${[120, 520, 330][i]})`} />
    ))}
    <Estrellas t={t} n={70} alto={600} />
    {Array.from({ length: 7 }, (_, i) => {
      const x = 60 + azar(i + 300) * 840, y = 30 + azar(i + 320) * 540, s = 7 + 6 * (0.5 + 0.5 * osc(t, 1.3, azar(i)));
      return <path key={i} d={`M ${x} ${y - s} Q ${x} ${y} ${x + s} ${y} Q ${x} ${y} ${x} ${y + s} Q ${x} ${y} ${x - s} ${y} Q ${x} ${y} ${x} ${y - s} Z`} fill="#FFF6C8" />;
    })}
  </g>
);

/** Sol con cara, corona que gira, brillo que late y ondas de calor */
const SolBrillante: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => {
  const late = 1 + osc(t, 1.2) * 0.04;
  const pico = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2, rr = r * (i % 2 ? 1.12 : 1.34 + osc(t, 2, i * 0.13) * 0.05);
    return `${i ? "L" : "M"} ${Math.cos(a) * rr} ${Math.sin(a) * rr}`;
  }).join(" ") + " Z";
  return (
    <g>
      {[2.6, 2.0, 1.6].map((f, i) => <circle key={i} cx={x} cy={y} r={r * f * late} fill="#FFC93C" opacity={0.08 + i * 0.06} />)}
      {[0, 1, 2].map((i) => {
        const p = ((t * 0.6 + i / 3) % 1);
        return <circle key={`o${i}`} cx={x} cy={y} r={r * (1.4 + p * 1.6)} fill="none" stroke={P.naranja} strokeWidth={8 * (1 - p)} opacity={0.7 * (1 - p)} />;
      })}
      <g transform={`translate(${x} ${y}) rotate(${t * 18})`}>
        <path d={pico} fill={P.naranja} {...L} strokeWidth={6} />
      </g>
      <circle cx={x} cy={y} r={r * late} fill={P.amarillo} {...L} strokeWidth={7} />
      <circle cx={x - r * 0.35} cy={y - r * 0.38} r={r * 0.2} fill="#FFF3B0" />
      <circle cx={x + r * 0.42} cy={y + r * 0.3} r={r * 0.12} fill="#FFB800" />
      <path d={`M ${x - r * 0.42} ${y - r * 0.05} q ${r * 0.15} ${-r * 0.18} ${r * 0.3} 0 M ${x + r * 0.12} ${y - r * 0.05} q ${r * 0.15} ${-r * 0.18} ${r * 0.3} 0`} fill="none" {...L} strokeWidth={Math.max(4, r * 0.06)} />
      <path d={`M ${x - r * 0.3} ${y + r * 0.22} Q ${x} ${y + r * 0.52} ${x + r * 0.3} ${y + r * 0.22} Z`} fill="#E2453A" {...L} strokeWidth={Math.max(4, r * 0.05)} />
      <ellipse cx={x - r * 0.55} cy={y + r * 0.2} rx={r * 0.13} ry={r * 0.08} fill={P.rosa} opacity={0.7} />
      <ellipse cx={x + r * 0.55} cy={y + r * 0.2} rx={r * 0.13} ry={r * 0.08} fill={P.rosa} opacity={0.7} />
    </g>
  );
};

/** cráteres del planeta gris (dibujados relativos al centro, en radios) */
const CRATERES = [[-0.35, -0.3, 0.22], [0.3, 0.1, 0.28], [-0.15, 0.45, 0.16], [0.45, -0.45, 0.13], [-0.55, 0.15, 0.12]];
const Planeta: React.FC<{ i: number; x: number; y: number; t: number; cara?: boolean }> = ({ i, x, y, t, cara }) => {
  const o = ORB[i], r = o.r;
  const bandas = (ys: number[], col: string, ancho: number) => ys.map((h, j) => {
    const w = Math.sqrt(Math.max(0, r * r - h * h * r * r)) - 2;
    return <line key={j} x1={x - w} y1={y + h * r} x2={x + w} y2={y + h * r} stroke={col} strokeWidth={ancho} />;
  });
  return (
    <g>
      {i === 4 && <ellipse cx={x} cy={y} rx={r * 1.15} ry={r * 1.05} fill="none" stroke="#FFE2B0" strokeWidth={3} opacity={0.5} />}
      <circle cx={x} cy={y} r={r} fill={o.c} />
      {i === 0 && CRATERES.map(([a, b, c], j) => <g key={j}><circle cx={x + a * r} cy={y + b * r} r={c * r} fill={GRIS_OSC} /><circle cx={x + a * r + c * r * 0.25} cy={y + b * r + c * r * 0.25} r={c * r * 0.6} fill={tono(GRIS_OSC, 0.85)} /></g>)}
      {i === 1 && bandas([-0.5, 0, 0.45], "#E39A2E", 5)}
      {i === 2 && <g fill={P.verde}><circle cx={x - r * 0.3} cy={y - r * 0.25} r={r * 0.3} /><circle cx={x + r * 0.35} cy={y + r * 0.2} r={r * 0.32} /><circle cx={x - r * 0.1} cy={y + r * 0.55} r={r * 0.18} /><ellipse cx={x + r * 0.1} cy={y - r * 0.75} rx={r * 0.4} ry={r * 0.12} fill="#FFFFFF" /></g>}
      {i === 3 && <g fill="#B8452A"><circle cx={x - r * 0.3} cy={y + r * 0.1} r={r * 0.22} /><circle cx={x + r * 0.35} cy={y - r * 0.3} r={r * 0.16} /></g>}
      {i === 4 && <g>{bandas([-0.62, -0.3, 0.05, 0.4, 0.7], "#C8844A", 9)}<ellipse cx={x + r * 0.3 + osc(t, 0.2) * 3} cy={y + r * 0.22} rx={r * 0.2} ry={r * 0.11} fill="#D2553A" {...L} strokeWidth={3} /></g>}
      <path d={`M ${x + r * 0.2} ${y - r * 0.98} A ${r} ${r} 0 0 1 ${x + r * 0.2} ${y + r * 0.98} A ${r * 0.85} ${r} 0 0 0 ${x + r * 0.2} ${y - r * 0.98} Z`} fill="#000000" opacity={0.18} />
      <circle cx={x - r * 0.45} cy={y - r * 0.45} r={r * 0.16} fill="#FFFFFF" opacity={0.45} />
      <circle cx={x} cy={y} r={r} fill="none" {...L} strokeWidth={i === 4 ? 6 : 5} />
      {cara && (
        <g>
          <circle cx={x - r * 0.28} cy={y - r * 0.05} r={r * 0.09} fill={INK} /><circle cx={x + r * 0.28} cy={y - r * 0.05} r={r * 0.09} fill={INK} />
          <ellipse cx={x} cy={y + r * 0.3} rx={r * 0.12} ry={r * 0.14 + osc(t, 3) * r * 0.03} fill="#7A1F2B" stroke={INK} strokeWidth={2} />
          <path d={`M ${x + r * 0.75} ${y - r * 0.65 + ((t * 0.9) % 1) * r * 0.5} q ${r * 0.12} ${r * 0.2} 0 ${r * 0.26} q ${-r * 0.12} ${-r * 0.06} 0 ${-r * 0.26} Z`} fill={P.celeste} stroke={INK} strokeWidth={2} />
        </g>
      )}
    </g>
  );
};

/** cohete rojo y blanco. Origen en el centro; con rot = 0 apunta hacia arriba. Mide ~140 px de la punta a las aletas. */
const Cohete: React.FC<{ x: number; y: number; s?: number; rot?: number; fuego?: number; t: number; piloto?: boolean }> = ({ x, y, s = 1, rot = 0, fuego = 1, t, piloto }) => {
  const largo = 60 * fuego * (1 + 0.18 * osc(t, 9));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {fuego > 0.02 && (
        <g>
          <path d={`M -16 56 Q -10 ${56 + largo * 0.7} 0 ${56 + largo} Q 10 ${56 + largo * 0.7} 16 56 Z`} fill={P.naranja} {...L} strokeWidth={4} />
          <path d={`M -8 56 Q -4 ${56 + largo * 0.45} 0 ${56 + largo * 0.65} Q 4 ${56 + largo * 0.45} 8 56 Z`} fill={P.amarillo} />
        </g>
      )}
      <path d="M -30 8 L -54 54 L -28 44 Z" fill={COHETE.punta} {...L} />
      <path d="M 30 8 L 54 54 L 28 44 Z" fill={COHETE.punta} {...L} />
      <rect x={-17} y={40} width={34} height={16} rx={4} fill={P.grisOsc} {...L} strokeWidth={4} />
      <path d="M 0 -84 Q 36 -44 31 44 L -31 44 Q -36 -44 0 -84 Z" fill={COHETE.cuerpo} {...L} strokeWidth={6} />
      <path d="M 0 -84 Q 22 -62 26 -44 L -26 -44 Q -22 -62 0 -84 Z" fill={COHETE.punta} {...L} strokeWidth={5} />
      <rect x={-31} y={20} width={62} height={11} fill={COHETE.franja} stroke={INK} strokeWidth={3} />
      <path d="M -18 -36 Q -22 0 -20 36" stroke="#DDE2EE" strokeWidth={6} fill="none" strokeLinecap="round" />
      <circle cx={0} cy={-10} r={17} fill={COHETE.ventana} {...L} strokeWidth={5} />
      {piloto && <g><circle cx={0} cy={-8} r={10} fill={TRAJE.tela} stroke={INK} strokeWidth={2} /><ellipse cx={1} cy={-8} rx={7} ry={5} fill={TRAJE.visor} /></g>}
      <path d="M -8 -18 Q -4 -24 4 -22" stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  );
};
/** ángulo para que la punta del cohete mire en la dirección (dx, dy) */
const rumbo = (dx: number, dy: number) => (Math.atan2(dx, -dy) * 180) / Math.PI;

/** astronauta (pies en x, y; ~190 px con s = 1). brazo: 0 abajo → 1 señala arriba. paso: fase de caminar. */
const Astronauta: React.FC<{ x: number; y: number; s?: number; t: number; brazo?: number; camina?: boolean }> = ({ x, y, s = 1, t, brazo = 0, camina }) => {
  const f = camina ? osc(t, 2.4) : 0, bob = camina ? -Math.abs(f) * 6 : osc(t, 0.8) * 2;
  const mx = lerp(52, 66, brazo), my = lerp(-62, -200, brazo);
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={50} ry={9} fill="#000000" opacity={0.25} />
      <rect x={-56} y={-124} width={24} height={60} rx={8} fill="#C9CEDB" {...L} />
      <rect x={-27 + f * 10} y={-58} width={22} height={54} rx={9} fill={TRAJE.tela} {...L} />
      <rect x={5 - f * 10} y={-58} width={22} height={54} rx={9} fill={TRAJE.tela} {...L} />
      <ellipse cx={-16 + f * 10} cy={-4} rx={17} ry={9} fill={P.grisOsc} {...L} strokeWidth={4} />
      <ellipse cx={16 - f * 10} cy={-4} rx={17} ry={9} fill={P.grisOsc} {...L} strokeWidth={4} />
      <rect x={-40} y={-128} width={80} height={76} rx={24} fill={TRAJE.tela} {...L} strokeWidth={6} />
      <rect x={-18} y={-112} width={36} height={26} rx={6} fill={TRAJE.panel} {...L} strokeWidth={4} />
      <circle cx={-8} cy={-99} r={4} fill={P.rojo} /><circle cx={6} cy={-99} r={4} fill={P.amarillo} />
      <path d={`M -36 -114 L ${-54 - f * 10} -66`} stroke={INK} strokeWidth={28} strokeLinecap="round" />
      <path d={`M -36 -114 L ${-54 - f * 10} -66`} stroke={TRAJE.tela} strokeWidth={18} strokeLinecap="round" />
      <circle cx={-54 - f * 10} cy={-62} r={12} fill={P.naranja} {...L} strokeWidth={4} />
      <path d={`M 36 -114 L ${mx} ${my}`} stroke={INK} strokeWidth={28} strokeLinecap="round" />
      <path d={`M 36 -114 L ${mx} ${my}`} stroke={TRAJE.tela} strokeWidth={18} strokeLinecap="round" />
      <circle cx={mx} cy={my - 4} r={12} fill={P.naranja} {...L} strokeWidth={4} />
      <path d="M 0 -194 L 0 -214" {...L} strokeWidth={4} />
      <circle cx={0} cy={-218} r={6} fill={P.rojo} {...L} strokeWidth={3} />
      <circle cx={0} cy={-156} r={42} fill={TRAJE.tela} {...L} strokeWidth={6} />
      <ellipse cx={6} cy={-154} rx={30} ry={24} fill={TRAJE.visor} {...L} strokeWidth={4} />
      <path d="M -10 -166 Q 0 -174 14 -170" stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
      <ellipse cx={6} cy={-150} rx={14} ry={8} fill={P.amarillo} opacity={0.35} />
    </g>
  );
};

/** suelo gris del planeta interno, con cráteres, rocas y el gran cráter del centro */
const Superficie: React.FC<{ t: number }> = ({ t }) => {
  const d = `M -400 ${sueloY(-400)} ` + Array.from({ length: 23 }, (_, i) => { const x = -400 + i * 80; return `L ${x} ${sueloY(x)}`; }).join(" ") + " L 1400 1000 L -400 1000 Z";
  return (
    <g>
      <path d={d} fill={GRIS} {...L} strokeWidth={7} />
      <path d={`M -400 ${sueloY(-400) + 14} ` + Array.from({ length: 23 }, (_, i) => { const x = -400 + i * 80; return `L ${x} ${sueloY(x) + 14}`; }).join(" ")} stroke="#FFD27A" strokeWidth={6} fill="none" opacity={0.6} />
      {Array.from({ length: 9 }, (_, i) => {
        const cx = -60 + azar(i + 40) * 1080, cy = sueloY(cx) + 40 + azar(i + 60) * 180, rx = 26 + azar(i + 80) * 40;
        if (Math.abs(cx - 600) < 200 && cy < 560) return null;
        return <g key={i}><ellipse cx={cx} cy={cy} rx={rx} ry={rx * 0.32} fill={GRIS_OSC} {...L} strokeWidth={4} /><ellipse cx={cx + rx * 0.12} cy={cy + rx * 0.06} rx={rx * 0.7} ry={rx * 0.18} fill={tono(GRIS_OSC, 0.8)} /></g>;
      })}
      {/* el gran cráter */}
      <ellipse cx={600} cy={472} rx={190} ry={58} fill={tono(GRIS, 1.15)} {...L} strokeWidth={6} />
      <ellipse cx={600} cy={478} rx={160} ry={44} fill={GRIS_OSC} {...L} strokeWidth={5} />
      <path d="M 448 470 Q 600 440 752 470 Q 600 452 448 470 Z" fill={tono(GRIS_OSC, 0.7)} />
      <ellipse cx={640} cy={490} rx={90} ry={20} fill={tono(GRIS_OSC, 0.75)} />
      <ellipse cx={560} cy={482} rx={20} ry={7} fill={tono(GRIS_OSC, 1.2)} />
      {Array.from({ length: 12 }, (_, i) => {
        const x = -40 + azar(i + 200) * 1040, y = sueloY(x) + 20 + azar(i + 220) * 220, s = 8 + azar(i + 240) * 12;
        return <path key={i} d={`M ${x - s} ${y} Q ${x - s} ${y - s} ${x} ${y - s * 1.1} Q ${x + s} ${y - s} ${x + s} ${y} Z`} fill={tono(GRIS, 0.9)} {...L} strokeWidth={3} />;
      })}
      {/* calor que sube del suelo */}
      {Array.from({ length: 6 }, (_, i) => {
        const x = 60 + i * 160 + azar(i + 500) * 40, p = (t * 0.7 + azar(i + 510)) % 1, y = sueloY(x) + 60 - p * 120;
        return <path key={`c${i}`} d={`M ${x} ${y} q 10 -14 0 -28 q -10 -14 0 -28`} stroke="#FFB24A" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7 * Math.sin(p * Math.PI)} />;
      })}
    </g>
  );
};

/** cielo de los primeros planos: el Sol enorme asomando, muy cerca */
const CieloCerca: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Espacio t={t} />
    <SolBrillante x={40} y={90} r={190} t={t} />
  </g>
);

/** cartel flotante con el nombre ESCONDIDO (nunca se ve la respuesta) */
const CartelNombre: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <g transform={`translate(${x} ${y + osc(t, 0.9) * 8}) rotate(${osc(t, 0.6) * 4}) scale(${s})`}>
    <rect x={-170} y={-60} width={340} height={120} rx={30} fill={P.morado} opacity={0.35} transform="scale(1.15)" />
    <rect x={-160} y={-55} width={320} height={110} rx={26} fill={P.blanco} {...L} strokeWidth={7} />
    <rect x={-146} y={-42} width={292} height={84} rx={18} fill="none" stroke={P.amarillo} strokeWidth={6} strokeDasharray="14 10" />
    <Letrero x={0} y={30} texto="¿ ? ? ?" size={84} color={P.morado} />
    <path d="M -120 55 L -150 110 M 120 55 L 150 110" stroke="#FFFFFF" strokeWidth={4} strokeDasharray="6 8" opacity={0.6} />
  </g>
);

// ================= toma 1: plano general del sistema solar =================
const C_INI = { x: 1010, y: 90 }, C_MED = { x: 560, y: 235 };
const Toma1: T = ({ t, d }) => {
  const p = io(k(t, 0.2, d));
  const cx = lerp(C_INI.x, C_MED.x, p), cy = lerp(C_INI.y, C_MED.y, p) + osc(t, 1.5) * 6;
  const cometa = k(t, 0.1, 1.6);
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 450, y: 300, z: 1.08 }}>
      <Espacio t={t} />
      {cometa > 0 && cometa < 1 && (
        <g transform={`translate(${lerp(980, 520, cometa)} ${lerp(40, 110, cometa)})`}>
          <path d="M 0 -10 L 150 -30 L 150 30 Z" fill="#BFE6FF" opacity={0.5} />
          <circle r={12} fill="#FFFFFF" {...L} strokeWidth={4} />
        </g>
      )}
      {ORB.map((o, i) => <ellipse key={i} cx={SOL.x} cy={SOL.y} rx={o.rx} ry={o.ry} fill="none" stroke="#FFFFFF" strokeWidth={3} strokeDasharray="12 12" opacity={i === 0 ? 0.55 : 0.3} />)}
      {ORB.map((_, i) => { const q = pos(i, t); return q.atras ? <Planeta key={i} i={i} x={q.x} y={q.y} t={t} /> : null; })}
      <SolBrillante x={SOL.x} y={SOL.y} r={SOL.r} t={t} />
      {ORB.map((_, i) => { const q = pos(i, t); return !q.atras ? <Planeta key={i} i={i} x={q.x} y={q.y} t={t} /> : null; })}
      <Cohete x={cx} y={cy} s={0.42} rot={rumbo(C_MED.x - C_INI.x, C_MED.y - C_INI.y)} t={t} fuego={1} />
      <Brillos t={t} x={SOL.x} y={SOL.y} r={SOL.r * 1.7} n={6} />
    </Camara>
  );
};

// ================= toma 2: la cámara se acerca al planeta más interno =================
const Toma2: T = ({ t, d }) => {
  const T0 = 2 + t;
  const gris = pos(0, T0), fin = pos(0, 2 + d);
  const p = outC(k(t, 0, d * 0.9));
  const meta = { x: fin.x + 46, y: fin.y - 52 };
  const cx = lerp(C_MED.x, meta.x, p), cy = lerp(C_MED.y, meta.y, p);
  const s = lerp(0.42, 0.3, p);
  return (
    <Camara t={t} d={d} de={{ x: 470, y: 290, z: 1.1 }} a={{ x: fin.x + 10, y: fin.y - 10, z: 2.7 }}>
      <Espacio t={t + 2} />
      {ORB.slice(0, 3).map((o, i) => <ellipse key={i} cx={SOL.x} cy={SOL.y} rx={o.rx} ry={o.ry} fill="none" stroke="#FFFFFF" strokeWidth={3} strokeDasharray="12 12" opacity={i === 0 ? 0.55 : 0.3} />)}
      {[1, 2].map((i) => { const q = pos(i, T0); return q.atras ? <Planeta key={i} i={i} x={q.x} y={q.y} t={T0} /> : null; })}
      <SolBrillante x={SOL.x} y={SOL.y} r={SOL.r} t={T0} />
      {[1, 2].map((i) => { const q = pos(i, T0); return !q.atras ? <Planeta key={i} i={i} x={q.x} y={q.y} t={T0} /> : null; })}
      <Planeta i={0} x={gris.x} y={gris.y} t={t} cara={t > 0.6} />
      {t > 0.6 && <Signos t={t} x={gris.x} y={gris.y - 10} n={2} r={44} desde={0.7} />}
      <g opacity={1 - k(t, 0.4, 1.2)}><Velocidad t={t} y={240} alto={140} /></g>
      <Cohete x={cx} y={cy} s={s} rot={lerp(rumbo(C_MED.x - C_INI.x, C_MED.y - C_INI.y), rumbo(meta.x - C_MED.x, meta.y - C_MED.y) - 40, p)} t={t} fuego={lerp(1, 0.4, p)} />
    </Camara>
  );
};

// ================= toma 3: primer plano del cráter gris (el cohete aterriza) =================
const Toma3: T = ({ t, d }) => {
  const baja = io(k(t, 0, 0.9));
  const ry = lerp(-140, sueloY(ATERRIZA_X) - 56, baja);
  const sac = sacude(t, 0.9, 16);
  const polvo = k(t, 0.9, 1.8);
  return (
    <Camara t={t} d={d} de={{ x: 470, y: 300, z: 1.02 }} a={{ x: 560, y: 410, z: 1.45 }} sac={sac}>
      <CieloCerca t={t + 4} />
      <Superficie t={t} />
      {t > 0.9 && Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI + (i / 8) * Math.PI, x = ATERRIZA_X + Math.cos(a) * (40 + polvo * 160), y = sueloY(ATERRIZA_X) + Math.sin(a) * (10 + polvo * 50);
        return <circle key={i} cx={x} cy={y} r={(16 + azar(i) * 10) * (1 - polvo) + 3} fill={tono(GRIS, 1.25)} stroke={INK} strokeWidth={3} opacity={1 - polvo * 0.7} />;
      })}
      <Cohete x={ATERRIZA_X} y={ry} s={1} rot={osc(t, 1.4) * 3 * (1 - baja)} t={t} fuego={t < 0.95 ? 1 : 0} piloto />
      <Onoma t={t} cuando={0.9} texto="¡TUM!" x={760} y={230} size={80} />
      <Vineta fuerza={0.3} />
    </Camara>
  );
};

// ================= toma 4: zoom rápido al nombre flotante (escondido) =================
const Toma4: T = ({ t, d }) => {
  const sale = k(t, 0, 0.6);
  const ax = lerp(ATERRIZA_X + 60, 470, outC(sale));
  const brazo = io(k(t, 0.5, 0.8));
  const cartel = pop(t, 0.35, 0.4);
  return (
    <Camara t={t} d={d * 0.55} de={{ x: 480, y: 320, z: 1 }} a={{ x: 610, y: 190, z: 2.1 }}>
      <CieloCerca t={t + 6} />
      <Superficie t={t + 2} />
      <Cohete x={ATERRIZA_X} y={sueloY(ATERRIZA_X) - 56} s={1} t={t} fuego={0} />
      {[0, 1, 2].map((i) => { const x = ATERRIZA_X + 40 + i * 26; return x < ax - 20 ? <ellipse key={i} cx={x} cy={sueloY(x) + 8 + (i % 2) * 8} rx={9} ry={4} fill={GRIS_OSC} /> : null; })}
      <Astronauta x={ax} y={sueloY(ax) + 6} s={0.85} t={t} brazo={brazo} camina={t < 0.6} />
      <g transform={`translate(610 170) scale(${cartel}) translate(-610 -170)`}>
        <CartelNombre x={610} y={170} t={t} />
      </g>
      {cartel > 0.9 && <Brillos t={t} x={610} y={170} r={200} n={8} />}
      <Signos t={t} x={610} y={130} n={3} r={150} desde={0.8} />
    </Camara>
  );
};

export const TOMAS: T[] = [Toma1, Toma2, Toma3, Toma4];

export const SFX = [
  { s: "whoosh", toma: 0, t: 0.25, v: 1 },
  { s: "whoosh", toma: 1, t: 0.05, v: 1 },
  { s: "chirp", toma: 1, t: 0.7, v: 0.8 },
  { s: "whoosh", toma: 2, t: 0.1, v: 0.7 },
  { s: "golpe", toma: 2, t: 0.9, v: 1.1 },
  { s: "whoosh", toma: 3, t: 0.0, v: 1 },
  { s: "pop", toma: 3, t: 0.35, v: 1 },
  { s: "ding", toma: 3, t: 0.85, v: 1 },
];
