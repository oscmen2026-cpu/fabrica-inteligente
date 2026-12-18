// Pregunta 3 (Biblia): el libro más corto del Nuevo Testamento.
// Mini video: en el cuarto de un escriba antiguo, al atardecer, un pergamino breve se abre, se termina de escribir, se cierra y se sella.
import React from "react";
import { INK, P, k, io, outC, pop, lerp, osc, azar, tono, sacude, Camara, Sombra, Onoma, Brillos, Vineta } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= lugar, objetos y personaje (iguales en las 4 tomas) =================
const PARED = "#E9C48C";
const MADERA = "#A8692F";
const MADERA_OSC = "#7A4A1F";
const PERG = "#F3DFB0";
const PERG_OSC = "#D9B97A";
const TINTA = "#3A2A1A";
const PIEL = "#D9A070"; // mano del escriba anciano
const MANGA = "#5B3E8E"; // túnica morada
const DORADO = "#E8C15A";
const CERA = "#C8202F";

/** posición fija del pergamino sobre la mesa */
const X0 = 300, YP = 470, ANCHO_MAX = 360, ANCHO_MIN = 36, TXT = 300;

/** garabato de escritura antigua (ilegible) que mide `len` px */
const garabato = (x: number, y: number, len: number, seed: number) => {
  let d = `M ${x} ${y}`, cx = 0, i = 0;
  while (cx < len && i < 200) {
    if (azar(seed + i * 3.1) < 0.14 && cx > 10) { d += ` m 10 0`; cx += 10; }
    else { const h = 3 + azar(seed + i) * 6; d += ` q 6 ${i % 2 ? h : -h} 12 0`; cx += 12; }
    i++;
  }
  return d;
};

/** mancha redonda irregular y suave (cera) */
const mancha = (cx: number, cy: number, r: number, seed: number) => {
  const n = 14;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, rr = r * (0.9 + azar(seed + i) * 0.2);
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
  });
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(pts[n - 1], pts[0]);
  let d = `M ${m0[0]} ${m0[1]}`;
  for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); d += ` Q ${pts[i][0]} ${pts[i][1]} ${m[0]} ${m[1]}`; }
  return d + " Z";
};

/** cuarto del escriba: pared de piedra, ventana al atardecer, repisa con rollos largos, mesa, lámpara de aceite y tintero */
const Cuarto: React.FC<{ t: number; plumaEnTintero?: boolean }> = ({ t, plumaEnTintero = true }) => (
  <g>
    <rect x={-400} y={-400} width={1760} height={800} fill={PARED} />
    {Array.from({ length: 9 }, (_, fila) => Array.from({ length: 13 }, (_, c) => (
      <rect key={`${fila}-${c}`} x={-280 + c * 120 + (fila % 2) * 60} y={-170 + fila * 60} width={116} height={56} rx={10}
        fill={tono(PARED, 0.96 + azar(fila * 13 + c) * 0.08)} stroke={tono(PARED, 0.8)} strokeWidth={3} />
    )))}
    {/* ventana en arco con el atardecer */}
    <path d="M 590 310 L 590 140 A 140 140 0 0 1 870 140 L 870 310 Z" fill={MADERA_OSC} {...L} strokeWidth={6} />
    <path d="M 610 300 L 610 145 A 120 120 0 0 1 850 145 L 850 300 Z" fill="#FFA45C" />
    <path d="M 610 160 A 120 120 0 0 1 850 160 L 850 200 L 610 200 Z" fill="#FF7A59" opacity={0.7} />
    <circle cx={735} cy={235 + osc(t, 0.1) * 2} r={34} fill={P.amarillo} stroke={INK} strokeWidth={4} />
    <path d="M 610 300 L 610 255 Q 670 222 730 252 Q 790 218 850 248 L 850 300 Z" fill="#8DBE5A" stroke={INK} strokeWidth={4} />
    <path d="M 610 300 L 610 278 Q 700 262 780 282 Q 820 270 850 276 L 850 300 Z" fill="#6FA048" stroke={INK} strokeWidth={4} />
    <path d="M 805 290 Q 790 240 812 200 Q 834 240 820 290 Z" fill={P.verdeOsc} stroke={INK} strokeWidth={4} />
    <path d="M 610 300 L 610 145 A 120 120 0 0 1 850 145 L 850 300 Z" fill="none" stroke={INK} strokeWidth={6} />
    <rect x={570} y={300} width={320} height={22} rx={6} fill={MADERA} {...L} />
    {/* rayo de luz con polvo flotando */}
    <path d="M 610 310 L 850 310 L 690 640 L 350 640 Z" fill="#FFF2B0" opacity={0.16} />
    {Array.from({ length: 14 }, (_, i) => {
      const ph = (azar(i) + t * 0.12) % 1, x = lerp(700, 500, ph) + azar(i + 20) * 150 + osc(t, 0.4, i * 0.2) * 10, y = 330 + ph * 260;
      return <circle key={i} cx={x} cy={y} r={2 + azar(i + 5) * 2.5} fill="#FFFBE0" opacity={0.75} />;
    })}
    {/* repisa con rollos LARGOS (para comparar) */}
    <rect x={30} y={205} width={330} height={18} rx={5} fill={MADERA} {...L} />
    <path d="M 60 223 L 80 260 M 330 223 L 310 260" stroke={MADERA_OSC} strokeWidth={10} strokeLinecap="round" />
    {[[60, 182, 280], [80, 142, 250], [110, 104, 200]].map(([x, y, w], i) => (
      <g key={i}>
        <rect x={x} y={y} width={w} height={40} rx={20} fill={[PERG, "#EBCF98", PERG][i]} {...L} />
        <ellipse cx={x + w - 18} cy={y + 20} rx={10} ry={16} fill={PERG_OSC} stroke={INK} strokeWidth={3} />
        <rect x={x + w * 0.45} y={y - 2} width={12} height={44} fill={[P.rojo, P.azul, P.verdeOsc][i]} stroke={INK} strokeWidth={3} />
      </g>
    ))}
    {/* mesa */}
    <rect x={-400} y={370} width={1760} height={400} fill={MADERA} stroke={INK} strokeWidth={6} />
    <rect x={-400} y={370} width={1760} height={18} fill={tono(MADERA, 1.2)} stroke={INK} strokeWidth={5} />
    {[440, 520, 600].map((y) => <path key={y} d={`M -400 ${y} L 1360 ${y}`} stroke={MADERA_OSC} strokeWidth={4} opacity={0.6} />)}
    {[[90, 470], [720, 560], [860, 450], [240, 590]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} q 30 -10 60 0`} stroke={MADERA_OSC} strokeWidth={4} fill="none" opacity={0.6} />)}
    {/* lámpara de aceite */}
    <g transform="translate(130 405)">
      <circle cx={52} cy={-42} r={60 + osc(t, 3) * 5} fill="#FFE27A" opacity={0.25} />
      <Sombra x={0} y={18} w={70} />
      <path d="M -60 0 Q -60 -40 0 -40 Q 40 -40 70 -22 L 60 -8 Q 40 18 0 18 Q -60 18 -60 0 Z" fill="#C8743A" {...L} />
      <ellipse cx={-6} cy={-34} rx={20} ry={6} fill={tono("#C8743A", 0.6)} stroke={INK} strokeWidth={3} />
      <path d="M -60 -6 Q -86 -12 -76 -30" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      <g transform={`translate(64 -26) scale(${1 + osc(t, 4) * 0.1} ${1 + osc(t, 3.3, 0.3) * 0.15})`}>
        <path d={`M 0 0 Q -14 -14 ${osc(t, 2.5) * 4} -40 Q 14 -14 0 0 Z`} fill={P.naranja} stroke={INK} strokeWidth={3} />
        <path d="M 0 -2 Q -6 -10 0 -22 Q 6 -10 0 -2 Z" fill={P.amarillo} />
      </g>
    </g>
    <Tintero x={810} y={420} pluma={plumaEnTintero} />
  </g>
);

const Tintero: React.FC<{ x: number; y: number; pluma: boolean }> = ({ x, y, pluma }) => (
  <g>
    <Sombra x={x} y={y + 30} w={46} />
    {pluma && <Pluma x={x + 4} y={y - 8} rot={18} s={0.8} />}
    <path d={`M ${x - 36} ${y + 30} Q ${x - 44} ${y - 10} ${x - 20} ${y - 20} L ${x + 20} ${y - 20} Q ${x + 44} ${y - 10} ${x + 36} ${y + 30} Z`} fill="#3E4A6B" {...L} />
    <ellipse cx={x} cy={y - 20} rx={22} ry={7} fill={TINTA} stroke={INK} strokeWidth={4} />
    <path d={`M ${x - 22} ${y - 4} Q ${x - 26} ${y + 14} ${x - 18} ${y + 22}`} stroke="#6D7BA0" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

/** pluma de ave: la punta está en (x, y) */
const Pluma: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 30, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M 0 0 L -6 -30 L 6 -30 Z" fill={TINTA} {...L} strokeWidth={3} />
    <path d="M 0 -26 Q -38 -120 -8 -250 Q 30 -150 6 -34 Z" fill="#FFF8EA" {...L} />
    {[-80, -115, -150, -185, -215].map((yy) => <path key={yy} d={`M -2 ${yy} l -16 -16 M 0 ${yy} l 12 -18`} stroke="#D9CBB0" strokeWidth={3} strokeLinecap="round" />)}
    <path d="M 2 -28 L -4 -250" stroke={INK} strokeWidth={3} />
  </g>
);

/** rollo (eje del pergamino) visto de frente */
const Rollo: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <rect x={x - 12} y={y - 114} width={24} height={22} rx={9} fill={MADERA} {...L} strokeWidth={4} />
    <rect x={x - 12} y={y + 92} width={24} height={22} rx={9} fill={MADERA} {...L} strokeWidth={4} />
    <rect x={x - 18} y={y - 96} width={36} height={192} rx={16} fill={PERG_OSC} {...L} />
    <path d={`M ${x - 6} ${y - 82} L ${x - 6} ${y + 82}`} stroke={tono(PERG, 1.1)} strokeWidth={6} strokeLinecap="round" />
  </g>
);

/** el pergamino breve: 4 renglones nada más. escrito = cuánto va del último renglón (0..1) */
const Pergamino: React.FC<{ ancho: number; escrito?: number }> = ({ ancho, escrito = 0.35 }) => {
  const top = YP - 80;
  const lineas = [0.9, 0.95, 0.85, escrito];
  return (
    <g>
      <Sombra x={X0 + ancho / 2} y={YP + 112} w={ancho / 2 + 40} />
      {ancho > 8 && <rect x={X0} y={top} width={ancho} height={160} fill={PERG} {...L} />}
      {ancho > 8 && <path d={`M ${X0 + 4} ${top + 148} L ${X0 + ancho - 4} ${top + 148}`} stroke={PERG_OSC} strokeWidth={8} />}
      {ancho > 60 && <rect x={X0 + 26} y={top + 30} width={16} height={20} rx={4} fill={P.rojo} stroke={INK} strokeWidth={2.5} />}
      {lineas.map((f, i) => {
        const x = X0 + (i === 0 ? 50 : 30), vis = Math.min(f * (TXT - (i === 0 ? 20 : 0)), X0 + ancho - 22 - x);
        return vis > 6 ? <path key={i} d={garabato(x, top + 40 + i * 30, vis, i * 31 + 5)} stroke={TINTA} strokeWidth={3.5} fill="none" strokeLinecap="round" /> : null;
      })}
      <Rollo x={X0} y={YP} />
      <Rollo x={X0 + ancho} y={YP} />
    </g>
  );
};

/** mano anciana del escriba con manga morada: la palma en (x, y), el brazo sale hacia +x (girado por rot) */
const Mano: React.FC<{ x: number; y: number; rot?: number; s?: number; cierra?: number }> = ({ x, y, rot = 0, s = 1, cierra = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M 30 -40 L 560 -80 L 560 110 L 30 44 Z" fill={MANGA} {...L} strokeWidth={6} />
    <path d="M 140 -46 Q 160 0 140 54 M 260 -56 Q 280 10 260 70" stroke={tono(MANGA, 0.72)} strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M 30 -42 L 66 -45 L 66 48 L 30 46 Z" fill={DORADO} {...L} strokeWidth={4} />
    <path d="M -4 -26 Q -28 -58 -58 -52" stroke={INK} strokeWidth={26} strokeLinecap="round" fill="none" />
    <path d="M -4 -26 Q -28 -58 -58 -52" stroke={PIEL} strokeWidth={15} strokeLinecap="round" fill="none" />
    <ellipse cx={0} cy={0} rx={44} ry={36} fill={PIEL} {...L} />
    {[-18, -3, 12, 26].map((yy, i) => {
      const len = 46 - cierra * 22 - Math.abs(i - 1.5) * 4, dd = `M -24 ${yy} L ${-24 - len} ${yy + cierra * 14}`;
      return (
        <g key={i}>
          <path d={dd} stroke={INK} strokeWidth={22} strokeLinecap="round" />
          <path d={dd} stroke={PIEL} strokeWidth={12} strokeLinecap="round" />
          <path d={`M ${-30 - len * 0.5} ${yy - 4 + cierra * 7} l 0 8`} stroke={tono(PIEL, 0.7)} strokeWidth={2.5} strokeLinecap="round" />
        </g>
      );
    })}
    <path d="M 6 -14 q 8 6 16 0 M 4 8 q 8 6 16 0" stroke={tono(PIEL, 0.7)} strokeWidth={3} fill="none" strokeLinecap="round" />
    <circle cx={20} cy={-20} r={4} fill={tono(PIEL, 0.8)} /><circle cx={10} cy={20} r={3} fill={tono(PIEL, 0.8)} />
  </g>
);

/** relieve de cruz (para el sello) */
const Cruz: React.FC<{ x: number; y: number; r: number; c: string }> = ({ x, y, r, c }) => {
  const w = r * 0.18;
  return (
    <g fill={c}>
      <rect x={x - w / 2} y={y - r * 0.5} width={w} height={r * 1.02} rx={w * 0.25} />
      <rect x={x - r * 0.36} y={y - r * 0.2} width={r * 0.72} height={w} rx={w * 0.25} />
    </g>
  );
};

/** sello de cera roja; marca = qué tanto se ve la cruz grabada (0..1) */
const Cera: React.FC<{ x: number; y: number; r: number; marca?: number; aplasta?: number }> = ({ x, y, r, marca = 0, aplasta = 0 }) => {
  const sw = r > 80 ? 7 : 4;
  return (
    <g>
      <path d={mancha(x + r * 0.05, y + r * 0.08, r * 1.02, 11)} fill="#000000" opacity={0.18} />
      <g transform={`translate(${x} ${y}) scale(${1 + aplasta * 0.1} ${1 - aplasta * 0.08}) translate(${-x} ${-y})`}>
        <path d={mancha(x, y, r, 7)} fill={CERA} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        <circle cx={x} cy={y} r={r * 0.72} fill={tono(CERA, 0.88)} stroke={tono(CERA, 0.62)} strokeWidth={sw * 0.8} />
        {marca > 0 && (
          <g opacity={marca}>
            <circle cx={x} cy={y} r={r * 0.62} fill="none" stroke={tono(CERA, 1.25)} strokeWidth={sw * 0.5} />
            {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return <circle key={i} cx={x + Math.cos(a) * r * 0.82} cy={y + Math.sin(a) * r * 0.82} r={r * 0.04} fill={tono(CERA, 0.6)} />; })}
            <Cruz x={x + r * 0.04} y={y + r * 0.04} r={r} c={tono(CERA, 0.5)} />
            <Cruz x={x - r * 0.025} y={y - r * 0.025} r={r} c={tono(CERA, 1.35)} />
            <Cruz x={x} y={y} r={r} c={tono(CERA, 1.05)} />
          </g>
        )}
        <ellipse cx={x - r * 0.42} cy={y - r * 0.48} rx={r * 0.2} ry={r * 0.09} fill="#FFFFFF" opacity={0.45} transform={`rotate(-35 ${x - r * 0.42} ${y - r * 0.48})`} />
      </g>
    </g>
  );
};

/** estampa de bronce con mango de madera; base en (x, y) */
const Estampa: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-32} y={-20} width={64} height={20} rx={5} fill="#D9A43A" {...L} strokeWidth={4} />
    <path d="M -14 -20 L -10 -84 L 10 -84 L 14 -20 Z" fill={MADERA} {...L} strokeWidth={4} />
    <circle cx={0} cy={-100} r={20} fill={MADERA} {...L} strokeWidth={4} />
    <path d="M -6 -76 L -4 -30" stroke={tono(MADERA, 1.3)} strokeWidth={4} strokeLinecap="round" />
  </g>
);

// ================= toma 1: la mano desenrolla un pergamino muy breve =================
const T1: T = ({ t, d }) => {
  const abre = io(k(t, 0.3, 1.6));
  const ancho = lerp(ANCHO_MIN, ANCHO_MAX, abre);
  const entra = outC(k(t, 0, 0.32));
  const manoX = lerp(980, X0 + ANCHO_MIN + 36, entra) + (ancho - ANCHO_MIN);
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 330, z: 1.0 }} a={{ x: 470, y: 410, z: 1.28 }}>
      <Cuarto t={t} />
      <Pergamino ancho={ancho} escrito={0.35} />
      {abre > 0 && abre < 1 && Array.from({ length: 8 }, (_, i) => {
        const p = (azar(i) + t * 1.4) % 1;
        return <circle key={i} cx={X0 + ancho + 10 + p * 60} cy={YP - 90 + azar(i + 3) * 180 - p * 30} r={3 + azar(i + 7) * 3} fill="#F7E8C4" stroke={INK} strokeWidth={1.5} opacity={1 - p} />;
      })}
      <Mano x={manoX} y={YP + osc(t, 1.2) * 4} rot={-6} s={0.9} cierra={0.55} />
    </Camara>
  );
};

// ================= toma 2: la pluma termina la última palabra =================
const T2: T = ({ t, d }) => {
  const escribe = k(t, 0, 1.3);
  const escrito = lerp(0.35, 0.78, escribe);
  const top = YP - 80, lineaY = top + 40 + 3 * 30;
  const finX = X0 + 30 + escrito * TXT;
  const punto = pop(t, 1.42, 0.2);
  const levanta = outC(k(t, 1.5, 1.95));
  const tipX = t < 1.3 ? finX : lerp(finX, finX + 14, k(t, 1.3, 1.42));
  const tipY = lineaY + (t < 1.3 ? osc(t, 5) * 5 : 0) - levanta * 50 + (t > 1.3 && t < 1.5 ? 2 : 0);
  const rot = 30 + osc(t, 2.5) * 4;
  const ang = (rot * Math.PI) / 180;
  return (
    <Camara t={t} d={d} de={{ x: 460, y: 460, z: 1.9 }} a={{ x: 520, y: 470, z: 2.2 }}>
      <Cuarto t={t} plumaEnTintero={false} />
      <Pergamino ancho={ANCHO_MAX} escrito={escrito} />
      {punto > 0 && <circle cx={finX + 14} cy={lineaY} r={5 * punto} fill={TINTA} />}
      {punto > 0 && <Brillos t={t} x={finX + 14} y={lineaY} r={34} n={4} />}
      <Pluma x={tipX} y={tipY} rot={rot} />
      <Mano x={tipX + Math.sin(ang) * 70 + 18} y={tipY - Math.cos(ang) * 70 + 20} rot={24} s={0.7} cierra={0.85} />
    </Camara>
  );
};

// ================= toma 3: se cierra y se sella con cera roja =================
const T3: T = ({ t, d }) => {
  const cierra = io(k(t, 0, 0.75));
  const ancho = lerp(ANCHO_MAX, ANCHO_MIN, cierra);
  const manoX = X0 + ancho + 36 + outC(k(t, 0.8, 1.15)) * 700;
  const sx = X0 + ANCHO_MIN / 2, sy = YP - 10;
  const gota = k(t, 0.7, 0.88);
  const cera = pop(t, 0.88, 0.25);
  const baja = io(k(t, 1.0, 1.3)), sube = io(k(t, 1.6, 2.0));
  const estY = lerp(lerp(sy - 330, sy, baja), sy - 360, sube);
  const golpe = t >= 1.3 && t < 1.6;
  const aplasta = golpe ? 1 - k(t, 1.3, 1.6) * 0.6 : 0;
  return (
    <Camara t={t} d={d} de={{ x: 440, y: 420, z: 1.35 }} a={{ x: 340, y: 440, z: 1.75 }} sac={sacude(t, 1.3, 16)}>
      <Cuarto t={t} />
      <Pergamino ancho={ancho} escrito={0.78} />
      {/* cinta roja alrededor del rollo cerrado */}
      {cierra >= 1 && <path d={`M ${X0 - 22} ${sy} L ${X0 + ANCHO_MIN + 22} ${sy}`} stroke={P.rojo} strokeWidth={10} strokeLinecap="round" />}
      {gota > 0 && gota < 1 && <path d={`M ${sx} ${lerp(sy - 220, sy - 12, gota * gota) - 14} Q ${sx + 10} ${lerp(sy - 220, sy - 12, gota * gota)} ${sx} ${lerp(sy - 220, sy - 12, gota * gota) + 6} Q ${sx - 10} ${lerp(sy - 220, sy - 12, gota * gota)} ${sx} ${lerp(sy - 220, sy - 12, gota * gota) - 14} Z`} fill={CERA} stroke={INK} strokeWidth={3} />}
      {cera > 0 && <g transform={`translate(${sx} ${sy}) scale(${cera}) translate(${-sx} ${-sy})`}><Cera x={sx} y={sy} r={30} marca={t >= 1.6 ? 1 : 0} aplasta={aplasta} /></g>}
      {t >= 0.95 && sube < 1 && (
        <g>
          <Estampa x={sx} y={estY + (golpe ? 2 : 0)} />
          <Mano x={sx + 26} y={estY - 104} rot={-58} s={0.55} cierra={0.9} />
        </g>
      )}
      {golpe && <path d={`M ${sx - 70} ${sy - 10} L ${sx - 96} ${sy - 22} M ${sx + 70} ${sy - 10} L ${sx + 96} ${sy - 22} M ${sx - 60} ${sy + 22} L ${sx - 90} ${sy + 34} M ${sx + 60} ${sy + 22} L ${sx + 90} ${sy + 34}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />}
      <Mano x={manoX} y={YP + 6} rot={-4} s={0.9} cierra={0.2} />
      <Onoma t={t} cuando={1.3} texto="¡PUM!" x={460} y={320} size={46} />
    </Camara>
  );
};

// ================= toma 4: detalle del sello con la cruz en relieve =================
const T4: T = ({ t, d }) => {
  const luz = k(t, 0.2, 0.9);
  const giro = lerp(-40, 220, io(k(t, 0, d)));
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1.0 }} a={{ x: 480, y: 295, z: 1.32 }}>
      <rect x={-400} y={-400} width={1760} height={1400} fill={MADERA} />
      {[-60, 60, 180, 300, 420, 540, 660].map((y) => <path key={y} d={`M -400 ${y} L 1360 ${y}`} stroke={MADERA_OSC} strokeWidth={6} opacity={0.55} />)}
      {[[120, 120], [760, 500], [820, 90], [160, 480]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} q 50 -16 100 0`} stroke={MADERA_OSC} strokeWidth={6} fill="none" opacity={0.55} />)}
      <circle cx={820} cy={60} r={260 + osc(t, 3) * 10} fill="#FFE27A" opacity={0.18} />
      {/* los dos rollos del pergamino cerrado, muy de cerca */}
      {[330, 490].map((x, i) => (
        <g key={i}>
          <rect x={x} y={-260} width={140} height={1120} rx={60} fill={PERG_OSC} stroke={INK} strokeWidth={7} />
          <path d={`M ${x + 34} -200 L ${x + 34} 800`} stroke={tono(PERG, 1.1)} strokeWidth={18} strokeLinecap="round" />
          <path d={`M ${x + 110} -200 L ${x + 110} 800`} stroke={tono(PERG_OSC, 0.85)} strokeWidth={10} strokeLinecap="round" />
        </g>
      ))}
      <path d="M 250 300 L 710 300" stroke={INK} strokeWidth={42} strokeLinecap="round" />
      <path d="M 250 300 L 710 300" stroke={P.rojo} strokeWidth={30} strokeLinecap="round" />
      <Cera x={480} y={300} r={150} marca={1} />
      {/* destello que recorre el borde del sello */}
      <g transform={`rotate(${giro} 480 300)`} opacity={0.8}>
        <path d="M 480 160 A 140 140 0 0 1 580 202" stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.7 * luz} />
      </g>
      <circle cx={480} cy={300} r={110} fill="#FFF6C8" opacity={0.12 * luz + 0.04 * osc(t, 2)} />
      {t > 0.3 && <Brillos t={t} x={480} y={300} r={200} n={6} />}
      <Vineta fuerza={0.45} />
    </Camara>
  );
};

export const TOMAS: T[] = [T1, T2, T3, T4];

/** sonidos: toma = 0..3, t = segundos dentro de la toma */
export const SFX = [
  { s: "whoosh", toma: 0, t: 0.3 },
  { s: "chirp", toma: 1, t: 0.2, v: 0.6 },
  { s: "click", toma: 1, t: 1.42 },
  { s: "whoosh", toma: 2, t: 0.05 },
  { s: "pop", toma: 2, t: 0.88 },
  { s: "golpe", toma: 2, t: 1.3, v: 1.2 },
  { s: "ding", toma: 3, t: 0.35 },
];
