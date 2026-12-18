// Pregunta 2 (Biblia): el viajero, su animal y el camino estrecho entre los muros de las viñas.
import React from "react";
import { INK, P, k, io, outC, lerp, osc, azar, tono, sacude, Camara, Cielo, CIELO_DIA, Sol, Nube, Onoma, Signos, Brillos, Sombra, Vineta } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= lugar, personajes y colores (los mismos en las 4 tomas) =================
const C = {
  asno: "#A39A90", asnoOsc: "#857B71", hocico: "#E6DDD2", crin: "#4A3B33", manta: "#E2463A", cinta: "#F2B23A",
  tunica: "#F3E4C2", manto: "#2F6FD0", turbante: "#FFE08A", barba: "#6B4A2E", piel: P.pielMorena,
  muro: "#D8B98A", tierra: "#D9A066", tierraOsc: "#B97F48", hoja: "#4CB050", uva: "#7B3FE4", polvo1: "#EBCB93", polvo2: "#E0B676",
};
const SUELO = 545; // línea de los pies en el camino
const wrap = (v: number, w: number) => ((v % w) + w) % w;

const Palmera: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 0 0 Q 12 -60 -6 -130" fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" />
    <path d="M 0 0 Q 12 -60 -6 -130" fill="none" stroke={P.cafe} strokeWidth={9} strokeLinecap="round" />
    {[[-70, -100], [64, -104], [-56, -160], [52, -162], [4, -178]].map(([dx, dy], i) => (
      <g key={i}>
        <path d={`M -6 -130 Q ${(dx - 6) / 2} ${-160} ${dx} ${dy}`} fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />
        <path d={`M -6 -130 Q ${(dx - 6) / 2} ${-160} ${dx} ${dy}`} fill="none" stroke={i % 2 ? P.verde : P.verdeOsc} strokeWidth={9} strokeLinecap="round" />
      </g>
    ))}
  </g>
);

/** fondo completo: cielo de día, cerros de arena, palmeras, viñas y el muro de atrás, y el camino de tierra. ox = avance del paisaje */
const Lugar: React.FC<{ t: number; ox?: number }> = ({ t, ox = 0 }) => (
  <g>
    <Cielo colores={CIELO_DIA} />
    <Sol x={820} y={105} r={50} t={t} />
    <Nube x={210 - ox * 0.1} y={95} s={0.9} t={t} vel={8} />
    <Nube x={600 - ox * 0.1} y={60} s={0.7} t={t} vel={5} />
    <g transform={`translate(${-ox * 0.2} 0)`}>
      <path d="M -400 380 Q -150 250 100 350 Q 300 230 520 340 Q 760 220 1000 330 Q 1200 260 1500 360 L 1500 700 L -400 700 Z" fill="#E8B878" {...L} />
      <path d="M 380 330 L 380 296 L 420 280 L 460 296 L 460 330 Z" fill="#F3DDB0" {...L} strokeWidth={4} />
      <rect x={410} y={306} width={16} height={24} fill={C.tierraOsc} stroke={INK} strokeWidth={3} />
    </g>
    <g transform={`translate(${-ox * 0.35} 0)`}>
      <Palmera x={120} y={378} s={0.7} />
      <Palmera x={690} y={372} s={0.6} />
      <Palmera x={1150} y={378} s={0.7} />
    </g>
    <rect x={-400} y={372} width={1760} height={120} fill="#A9D867" {...L} />
    {Array.from({ length: 16 }, (_, i) => {
      const x = wrap(i * 100 - ox * 0.7, 1600) - 250, y = 434 + (i % 2) * 6;
      return (
        <g key={i}>
          <path d={`M ${x} ${y} L ${x} ${y - 46}`} stroke="#8A5A2B" strokeWidth={6} />
          {[[-22, -50], [0, -64], [22, -50], [-10, -38], [14, -36]].map(([a, b], j) => <circle key={j} cx={x + a} cy={y + b} r={18} fill={j % 2 ? C.hoja : tono(C.hoja, 0.82)} stroke={INK} strokeWidth={4} />)}
          {[[-8, -30], [2, -24], [12, -30], [4, -37]].map(([a, b], j) => <circle key={`u${j}`} cx={x + a} cy={y + b} r={6} fill={C.uva} stroke={INK} strokeWidth={2} />)}
        </g>
      );
    })}
    <rect x={-400} y={440} width={1760} height={44} fill={C.muro} {...L} />
    {Array.from({ length: 24 }, (_, i) => <rect key={i} x={wrap(i * 70 - ox, 1680) - 300} y={444} width={62} height={17} rx={7} fill={tono(C.muro, 0.9 + azar(i) * 0.15)} stroke={INK} strokeWidth={3} />)}
    {Array.from({ length: 24 }, (_, i) => <rect key={`b${i}`} x={wrap(i * 70 + 35 - ox, 1680) - 300} y={463} width={62} height={17} rx={7} fill={tono(C.muro, 0.88 + azar(i + 40) * 0.15)} stroke={INK} strokeWidth={3} />)}
    <rect x={-400} y={484} width={1760} height={220} fill={C.tierra} {...L} />
    <path d="M -400 515 L 1360 515 M -400 568 L 1360 568" stroke={C.tierraOsc} strokeWidth={5} strokeDasharray="60 30" strokeDashoffset={ox} />
    {Array.from({ length: 18 }, (_, i) => <ellipse key={i} cx={wrap(i * 95 - ox, 1710) - 300} cy={500 + azar(i + 7) * 75} rx={6 + azar(i) * 6} ry={4} fill={tono(C.tierra, 0.75)} stroke={INK} strokeWidth={2} />)}
  </g>
);

/** muro bajo de delante (se dibuja al final): hace que el camino se vea estrecho */
const Frente: React.FC<{ ox?: number }> = ({ ox = 0 }) => (
  <g>
    <rect x={-400} y={582} width={1760} height={200} fill={tono(C.muro, 0.92)} {...L} />
    {Array.from({ length: 24 }, (_, i) => <rect key={i} x={wrap(i * 80 - ox * 1.3, 1920) - 300} y={588} width={72} height={20} rx={8} fill={tono(C.muro, 0.88 + azar(i + 3) * 0.16)} stroke={INK} strokeWidth={3} />)}
    {Array.from({ length: 24 }, (_, i) => <rect key={`b${i}`} x={wrap(i * 80 + 40 - ox * 1.3, 1920) - 300} y={611} width={72} height={20} rx={8} fill={tono(C.muro, 0.86 + azar(i + 60) * 0.16)} stroke={INK} strokeWidth={3} />)}
    {Array.from({ length: 10 }, (_, i) => { const x = wrap(i * 190 - ox * 1.3, 1900) - 300; return <path key={`p${i}`} d={`M ${x} 584 l 6 -18 l 6 18 m 2 0 l 7 -14 l 5 14`} stroke={P.verdeOsc} strokeWidth={4} fill="none" strokeLinecap="round" />; })}
  </g>
);

/** luz misteriosa más adelante en el camino */
const Luz: React.FC<{ t: number; x: number; o: number }> = ({ t, x, o }) => {
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <ellipse cx={x} cy={420} rx={110 + osc(t, 1.2) * 8} ry={190} fill="#FFF6C8" opacity={0.35} />
      <ellipse cx={x} cy={430} rx={60} ry={130} fill="#FFFBE6" opacity={0.55} />
      <Brillos t={t} x={x} y={400} r={90} n={6} />
    </g>
  );
};

const Aves: React.FC<{ t: number }> = ({ t }) => (
  <g>{[0, 1, 2].map((i) => {
    const x = 180 + i * 70 + t * 60, y = 160 + i * 18 + osc(t, 1.2, i * 0.3) * 6, a = osc(t, 3, i * 0.2) * 8;
    return <path key={i} d={`M ${x - 18} ${y - a} Q ${x - 8} ${y - 10} ${x} ${y} Q ${x + 8} ${y - 10} ${x + 18} ${y - a}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />;
  })}</g>
);

/** nube de polvo que se abre hacia arriba desde (x, y) a partir de `desde` */
const Polvareda: React.FC<{ t: number; x: number; y: number; desde: number; n?: number; fuerza?: number }> = ({ t, x, y, desde, n = 14, fuerza = 1 }) => {
  if (t < desde) return null;
  const p = k(t, desde, desde + 1.6), q = outC(p);
  return (
    <g>{Array.from({ length: n }, (_, i) => {
      const a = Math.PI + (i / (n - 1)) * Math.PI, dist = (60 + azar(i) * 140) * q * fuerza;
      const cx = x + Math.cos(a) * dist * 1.4, cy = y + Math.sin(a) * dist * 0.7 - p * 20;
      const r = (16 + azar(i + 3) * 22) * (0.5 + q) * fuerza;
      return <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? C.polvo1 : C.polvo2} stroke={INK} strokeWidth={3} opacity={1 - p * 0.75} />;
    })}</g>
  );
};

/** cabeza del animal (origen = arriba del cuello, mira a la derecha). boca 0..1 = cuánto abre */
const Cabeza: React.FC<{ t: number; boca: number }> = ({ t, boca }) => {
  const a = boca * 38, ar = (a * Math.PI) / 180;
  const jx = 20 + 72 * Math.cos(ar) - 22 * Math.sin(ar), jy = 22 + 72 * Math.sin(ar) + 22 * Math.cos(ar);
  const mx = (20 + jx) / 2 + 18, my = (22 + jy) / 2 + 4;
  const oreja = osc(t, 0.7) * 4 - boca * 14;
  return (
    <g>
      <g transform={`rotate(${-28 + oreja} -8 -30)`}><ellipse cx={-8} cy={-70} rx={13} ry={40} fill={C.asnoOsc} {...L} /><ellipse cx={-8} cy={-70} rx={6} ry={27} fill="#F4A9B8" /></g>
      <g transform={`rotate(${-6 + oreja * 0.6} 12 -34)`}><ellipse cx={12} cy={-74} rx={13} ry={40} fill={C.asno} {...L} /><ellipse cx={12} cy={-74} rx={6} ry={27} fill="#F4A9B8" /><path d="M 12 -114 L 12 -102" stroke={C.crin} strokeWidth={8} strokeLinecap="round" /></g>
      {boca > 0.02 && <path d={`M 18 20 L 100 18 L ${jx + 8} ${jy - 4} Z`} fill="#7A1F2B" {...L} strokeWidth={4} />}
      {boca > 0.02 && <ellipse cx={mx} cy={my} rx={20} ry={8} fill="#FF7A8A" stroke={INK} strokeWidth={3} transform={`rotate(${a * 0.6} ${mx} ${my})`} />}
      <g transform={`rotate(${a} 20 22)`}>
        <path d="M 16 20 L 96 22 Q 106 34 92 44 L 28 40 Q 12 34 16 20 Z" fill={C.hocico} {...L} />
        {boca > 0.1 && <path d="M 70 22 L 94 23 L 92 15 L 72 14 Z" fill="#FFFFFF" stroke={INK} strokeWidth={3} />}
      </g>
      <path d="M -26 -18 Q -18 -50 24 -44 Q 56 -38 82 -10 L 100 14 Q 102 24 92 26 L 20 26 Q -24 22 -26 -18 Z" fill={C.asno} {...L} strokeWidth={6} />
      <ellipse cx={84} cy={8} rx={25} ry={18} fill={C.hocico} {...L} />
      <ellipse cx={96} cy={2} rx={4} ry={6} fill={INK} />
      {boca > 0.1 && <path d="M 66 24 L 96 24 L 94 33 L 68 33 Z" fill="#FFFFFF" stroke={INK} strokeWidth={3} />}
      <path d="M -6 -26 L 40 24 M 58 -16 Q 66 4 64 24" stroke={C.manta} strokeWidth={6} strokeLinecap="round" fill="none" />
      <path d="M -10 -40 Q -2 -62 8 -44 Q 16 -60 24 -42" fill={C.crin} {...L} strokeWidth={4} />
      <circle cx={26} cy={-16} r={9 + boca * 5} fill="#FFFFFF" {...L} strokeWidth={4} />
      <circle cx={29 + boca} cy={-16} r={4.5} fill={INK} />
      {boca > 0.2 && <path d={`M 12 ${-32 - boca * 8} Q 26 ${-42 - boca * 8} 40 ${-34 - boca * 6}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />}
    </g>
  );
};

/** el animal de carga gris con manta roja (pies en x, y; mira a la derecha). freno 0..1 = patas clavadas y cuerpo hacia atrás */
const Burro: React.FC<{ x: number; y: number; s?: number; t: number; camina?: boolean; freno?: number; boca?: number; cabeza?: number; jinete?: React.ReactNode }> = ({ x, y, s = 1, t, camina = false, freno = 0, boca = 0, cabeza = 0, jinete }) => {
  const f = camina ? osc(t, 1.8) : 0;
  const bob = camina ? -Math.abs(f) * 6 : 0;
  const incl = -freno * 9;
  const ca = Math.cos((incl * Math.PI) / 180), sa = Math.sin((incl * Math.PI) / 180);
  const rot = (px: number, py: number): [number, number] => [-70 + (px + 70) * ca - py * sa, (px + 70) * sa + py * ca + bob];
  const patas: [number, number, boolean][] = [[-45, -1, false], [85, -1, false], [-75, 1, true], [55, 1, true]];
  const cuerpo = `translate(0 ${bob}) rotate(${incl} -70 0)`;
  const colaX = -134 + osc(t, 1.2) * 8;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={10} y={0} w={130} />
      <g transform={cuerpo}>
        <path d={`M -108 -150 Q -140 -120 ${colaX} -78`} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <path d={`M -108 -150 Q -140 -120 ${colaX} -78`} fill="none" stroke={C.asno} strokeWidth={7} strokeLinecap="round" />
        <ellipse cx={colaX} cy={-70} rx={10} ry={18} fill={C.crin} stroke={INK} strokeWidth={4} />
      </g>
      {patas.map(([lx, sg, cerca], i) => {
        const [hx, hy] = rot(lx, -100);
        const fx = lx + sg * f * 26 + freno * (lx > 0 ? 46 : 22);
        const kx = (hx + fx) / 2 + (camina ? sg * f * 8 : 0), ky = (hy - 10) / 2;
        const d = `M ${hx} ${hy} L ${kx} ${ky} L ${fx} -10`;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
            <path d={d} fill="none" stroke={cerca ? C.asno : C.asnoOsc} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
            <rect x={fx - 13} y={-14} width={26} height={14} rx={4} fill={C.crin} stroke={INK} strokeWidth={4} />
          </g>
        );
      })}
      <g transform={cuerpo}>
        <ellipse cx={0} cy={-132} rx={118} ry={54} fill={C.asno} stroke={INK} strokeWidth={6} />
        <path d="M -70 -96 Q 0 -82 70 -98" stroke={C.hocico} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M 108 -104 Q 160 -168 172 -232 L 126 -250 Q 112 -196 62 -168" fill={C.asno} {...L} strokeWidth={6} />
        <path d="M 64 -172 Q 112 -200 124 -254" fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" />
        <path d="M 64 -172 Q 112 -200 124 -254" fill="none" stroke={C.crin} strokeWidth={10} strokeLinecap="round" />
        <g transform={`translate(150 -240) rotate(${cabeza})`}><Cabeza t={t} boca={boca} /></g>
        <path d="M -62 -176 Q -5 -194 50 -179 L 56 -118 Q -5 -106 -66 -120 Z" fill={C.manta} {...L} />
        <path d="M -64 -134 Q -5 -122 54 -132" stroke={C.cinta} strokeWidth={6} fill="none" />
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${-58 + i * 15} ${-118 + Math.abs(i - 3.5) * 0.6} l 0 10`} stroke={C.cinta} strokeWidth={4} strokeLinecap="round" />)}
        {jinete && <g transform="translate(-5 -182)">{jinete}</g>}
      </g>
    </g>
  );
};

/** parte de arriba del viajero (origen = cadera, mira a la derecha). cubre 0..1 = sube el manto frente a la cara */
const Torso: React.FC<{ t: number; cubre: number; susto: number }> = ({ t, cubre, susto }) => {
  const hx = lerp(56, 40, cubre), hy = lerp(-36, -104, cubre);
  const staff = "M -70 40 L -14 -176 Q -6 -204 16 -196 Q 30 -188 22 -172";
  return (
    <g>
      <path d={staff} fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
      <path d={staff} fill="none" stroke="#9A5B2A" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M -24 -70 L -46 -50" stroke={INK} strokeWidth={24} strokeLinecap="round" />
      <path d="M -24 -70 L -46 -50" stroke={C.tunica} strokeWidth={15} strokeLinecap="round" />
      <circle cx={-46} cy={-50} r={10} fill={C.piel} {...L} strokeWidth={4} />
      <path d="M -30 -124 Q -58 -100 -52 -66 L -38 -72 Q -42 -100 -22 -118 Z" fill={C.turbante} {...L} strokeWidth={4} />
      <path d="M -34 0 Q -40 -58 -26 -80 Q 0 -92 26 -80 Q 40 -58 34 0 Z" fill={C.tunica} {...L} />
      <path d="M -26 -80 Q 14 -70 30 -16 L 34 0 L 14 0 Q 4 -46 -30 -60 Z" fill={C.manto} {...L} strokeWidth={4} />
      <rect x={-36} y={-34} width={72} height={11} rx={5} fill={C.cinta} {...L} strokeWidth={4} />
      <circle cx={4} cy={-112} r={32} fill={C.piel} {...L} />
      <path d="M 32 -116 Q 44 -108 33 -100" fill={C.piel} {...L} strokeWidth={4} />
      <path d="M -24 -104 Q -22 -66 8 -62 Q 34 -68 34 -102 Q 8 -92 -24 -104 Z" fill={C.barba} {...L} strokeWidth={4} />
      {susto > 0.5
        ? <ellipse cx={16} cy={-86} rx={7} ry={10} fill="#7A1F2B" stroke={INK} strokeWidth={3} />
        : <path d="M 8 -90 Q 16 -84 24 -90" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />}
      {susto > 0.5
        ? <g><circle cx={6} cy={-112} r={9} fill="#FFFFFF" stroke={INK} strokeWidth={3} /><circle cx={25} cy={-112} r={9} fill="#FFFFFF" stroke={INK} strokeWidth={3} /><circle cx={9} cy={-111} r={4} fill={INK} /><circle cx={28} cy={-111} r={4} fill={INK} /></g>
        : <g><circle cx={8} cy={-112} r={4.5} fill={INK} /><circle cx={24} cy={-112} r={4.5} fill={INK} /></g>}
      <path d="M -30 -118 Q -34 -160 4 -160 Q 42 -160 38 -118 Q 4 -132 -30 -118 Z" fill={C.turbante} {...L} />
      <path d="M -24 -136 Q 6 -148 34 -132" stroke={tono(C.turbante, 0.8)} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M 22 -72 L ${hx} ${hy}`} stroke={INK} strokeWidth={24} strokeLinecap="round" />
      <path d={`M 22 -72 L ${hx} ${hy}`} stroke={C.tunica} strokeWidth={15} strokeLinecap="round" />
      {cubre > 0.05 && <path d={`M -22 -66 L ${hx - 14} ${hy - 6} L ${hx + 18} ${hy + 10} Q 46 -40 34 -2 Z`} fill={C.manto} {...L} strokeWidth={4} />}
      <circle cx={hx} cy={hy} r={10} fill={C.piel} {...L} strokeWidth={4} />
      {susto > 0.5 && [[-38, -146, 0], [48, -138, 0.4]].map(([gx, gy, fa], i) => {
        const yy = gy + ((t * 1.5 + fa) % 1) * 18;
        return <path key={i} d={`M ${gx} ${yy - 12} Q ${gx + 9} ${yy + 2} ${gx} ${yy + 6} Q ${gx - 9} ${yy + 2} ${gx} ${yy - 12} Z`} fill={P.celeste} stroke={INK} strokeWidth={3} />;
      })}
    </g>
  );
};

/** el viajero: túnica crema, manto azul, turbante amarillo, barba café y cayado. monta = sentado (origen = asiento); si no, de pie (origen = pies) */
const Viajero: React.FC<{ x: number; y: number; s?: number; t: number; monta?: boolean; cubre?: number; susto?: number; incl?: number; paso?: number }> = ({ x, y, s = 1, t, monta = false, cubre = 0, susto = 0, incl = 0, paso = 0 }) => {
  const f = osc(t, 2.4) * paso;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {monta ? (
        <g>
          <path d="M -30 -6 Q -38 40 -6 76 L 30 76 Q 36 30 32 -6 Z" fill={C.tunica} {...L} />
          <path d="M -8 70 L 30 70" stroke={C.manto} strokeWidth={6} />
          <rect x={10} y={74} width={14} height={10} fill={C.piel} stroke={INK} strokeWidth={3} />
          <ellipse cx={22} cy={86} rx={18} ry={8} fill={P.cafe} {...L} strokeWidth={4} />
        </g>
      ) : (
        <g>
          <Sombra x={0} y={0} w={60} />
          <ellipse cx={-20 + f * 18} cy={-4} rx={18} ry={8} fill={P.cafe} {...L} strokeWidth={4} />
          <ellipse cx={22 - f * 18} cy={-4} rx={18} ry={8} fill={P.cafe} {...L} strokeWidth={4} />
          <path d="M -34 -150 Q -44 -70 -54 -8 Q 0 2 54 -8 Q 44 -70 34 -150 Z" fill={C.tunica} {...L} />
          <path d="M -50 -30 Q 0 -20 50 -30" stroke={C.manto} strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      )}
      <g transform={`translate(0 ${monta ? 0 : -150}) rotate(${incl})`}>
        <Torso t={t} cubre={cubre} susto={susto} />
      </g>
    </g>
  );
};

// ================= 1. viaja por el camino estrecho (plano general) =================
const T1: T = ({ t, d }) => {
  const ox = t * 160;
  const bx = lerp(360, 470, k(t, 0, d));
  return (
    <Camara t={t} d={d} de={{ x: 470, y: 330, z: 1 }} a={{ x: 500, y: 340, z: 1.1 }}>
      <Lugar t={t} ox={ox} />
      <Aves t={t} />
      <Luz t={t} x={1180 - ox} o={k(t, 1.0, d) * 0.7} />
      {Array.from({ length: 6 }, (_, i) => {
        const p = (t * 1.8 + i / 6) % 1;
        return <circle key={i} cx={bx - 110 - p * 90} cy={SUELO - 6 - p * 22} r={8 + p * 14} fill={C.polvo1} stroke={INK} strokeWidth={2} opacity={0.9 - p * 0.9} />;
      })}
      <Burro x={bx} y={SUELO} s={0.9} t={t} camina jinete={<Viajero x={0} y={0} s={0.85} t={t} monta />} />
      <Frente ox={ox} />
    </Camara>
  );
};

// ================= 2. frenazo con polvareda (acercamiento) =================
const T2: T = ({ t, d }) => {
  const av = outC(k(t, 0, 0.4));
  const ox = 320 + 70 * av, bx = 470 + 50 * av;
  const freno = outC(k(t, 0.3, 0.5));
  const lanza = 22 * Math.sin(Math.PI * k(t, 0.35, 0.95));
  const susto = t > 0.42 ? 1 : 0;
  return (
    <Camara t={t} d={d} de={{ x: 520, y: 360, z: 1.3 }} a={{ x: 545, y: 350, z: 1.45 }} sac={sacude(t, 0.4, 20)}>
      <Lugar t={t + 2} ox={ox} />
      <Aves t={t + 2} />
      <Luz t={t} x={1180 - ox} o={0.7 + 0.3 * k(t, 0.4, 0.8)} />
      <Polvareda t={t} x={bx - 100} y={SUELO} desde={0.38} n={9} fuerza={0.8} />
      {t > 0.35 && <path d={`M ${bx + 60} ${SUELO + 4} L ${bx + 60 - 90 * k(t, 0.35, 0.5)} ${SUELO + 4} M ${bx + 90} ${SUELO + 10} L ${bx + 90 - 90 * k(t, 0.35, 0.5)} ${SUELO + 10}`} stroke={C.tierraOsc} strokeWidth={6} strokeLinecap="round" />}
      <Burro x={bx} y={SUELO} s={0.9} t={t + 2} camina={t < 0.35} freno={freno} jinete={<Viajero x={0} y={0} s={0.85} t={t} monta incl={lanza} susto={susto} />} />
      <Polvareda t={t} x={bx + 110} y={SUELO + 4} desde={0.38} n={14} />
      <Frente ox={ox} />
      <Onoma t={t} cuando={0.4} texto="¡ZAS!" x={720} y={220} size={72} rot={8} />
    </Camara>
  );
};

// ================= 3. abre la boca de par en par (detalle de la cabeza) =================
const T3: T = ({ t, d }) => {
  const boca = io(k(t, 0.2, 0.7)) * (0.85 + 0.15 * osc(t, 3));
  return (
    <Camara t={t} d={d} de={{ x: 650, y: 292, z: 2.1 }} a={{ x: 668, y: 285, z: 2.5 }} sac={sacude(t, 0.25, 8)}>
      <Lugar t={t + 4} ox={390} />
      <Luz t={t} x={790} o={1} />
      <Polvareda t={t} x={410} y={SUELO} desde={-1.2} n={9} fuerza={0.8} />
      <Burro x={520} y={SUELO} s={0.9} t={t + 4} freno={1} boca={boca} cabeza={-14 * boca} jinete={<Viajero x={0} y={0} s={0.85} t={t} monta incl={-6} susto={1} />} />
      <Polvareda t={t} x={630} y={SUELO + 4} desde={-1.2} n={14} />
      {boca > 0.5 && [0, 1, 2].map((i) => {
        const p = (t * 1.6 + i / 3) % 1;
        return <path key={i} d={`M ${742 + p * 60} ${282 - p * 22} Q ${768 + p * 80} ${330} ${742 + p * 60} ${378 + p * 22}`} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={1 - p} />;
      })}
      <Brillos t={t} x={655} y={285} r={115} n={7} />
      <Vineta fuerza={0.35} />
    </Camara>
  );
};

// ================= 4. el viajero retrocede tapándose con el manto (otro ángulo) =================
const T4: T = ({ t, d }) => {
  const vx = lerp(420, 230, outC(k(t, 0, 1.4)));
  const vy = 560 - Math.sin(Math.PI * k(t, 0, 0.4)) * 50;
  const boca = 0.45 + 0.45 * Math.abs(osc(t, 1.6));
  return (
    <Camara t={t} d={d} de={{ x: 420, y: 350, z: 1.25 }} a={{ x: 390, y: 340, z: 1.4 }}>
      <Lugar t={t + 6} ox={390} />
      <Luz t={t} x={790} o={1} />
      <Burro x={520} y={SUELO} s={0.9} t={t + 6} freno={lerp(1, 0.4, k(t, 0, 1))} boca={boca} cabeza={-10} />
      <Polvareda t={t} x={630} y={SUELO + 4} desde={-3} n={14} />
      <Viajero x={vx} y={vy} s={0.95} t={t} incl={-12} cubre={io(k(t, 0.1, 0.6))} susto={1} paso={t > 0.4 ? 1 : 0} />
      <Frente ox={390} />
      <Signos t={t} x={vx} y={vy - 330} n={3} r={70} desde={0.4} />
      <Onoma t={t} cuando={0.25} texto="¡AY!" x={vx - 120} y={190} size={64} rot={-10} />
    </Camara>
  );
};

export const TOMAS: T[] = [T1, T2, T3, T4];
/** sonidos: toma = 0..3, t = segundos dentro de la toma */
export const SFX = [
  { s: "pasos", toma: 0, t: 0 }, { s: "pasos", toma: 0, t: 1.0 },
  { s: "whoosh", toma: 1, t: 0.25 }, { s: "golpe", toma: 1, t: 0.4, v: 1.2 },
  { s: "campana", toma: 2, t: 0.1, v: 0.8 }, { s: "wah", toma: 2, t: 0.25 },
  { s: "boing", toma: 3, t: 0.05 }, { s: "pasos", toma: 3, t: 0.4 },
];
