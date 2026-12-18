// Pregunta 6 (Biblia): una mujer junto al pozo del desierto, al mediodía.
// Las 4 tomas son un mismo mini video: llena el cántaro → el agua brilla → mira al horizonte → apoya el cántaro.
import React from "react";
import { INK, P, k, io, lerp, osc, azar, tono, sacude, Camara, Cielo, Sol, Nube, Onoma, Brillos, Sombra, Vineta } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
type Pt = [number, number];
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= lugar, colores y hora (iguales en las 4 tomas) =================
const CIELO = ["#3FA9F5", "#64C0FF", "#93D6FF", "#CDEEFF"];
const SOL = { x: 820, y: 95 };
const ARENA = "#F2D08A", ARENA_OSC = "#DDB166", MONTE = "#D2927C";
const PIEDRA = "#C9B8A0", PIEDRA_OSC = "#9E8A70";
const BARRO = "#D2733A", BARRO_OSC = "#A9542A";
const AGUA = "#2F9BE8", AGUA_OSC = "#1A6CB8";
const ROPA = "#D9475B", VELO = P.turquesa, FAJA = P.amarillo, PIEL = P.pielMorena, PELO = "#2A1A12";
// posiciones fijas del plano general
const POZO = { x: 600, y: 500 };
const MUJ = { x: 400, y: 525, s: 1.05 };
const JARRO = { x: 505, y: 535, s: 0.85 };

const gira = (px: number, py: number, a: number): Pt => {
  const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return [px * c - py * s, px * s + py * c];
};
const estrella = (x: number, y: number, s: number) =>
  `M ${x} ${y - s} Q ${x} ${y} ${x + s} ${y} Q ${x} ${y} ${x} ${y + s} Q ${x} ${y} ${x - s} ${y} Q ${x} ${y} ${x} ${y - s} Z`;

// ================= piezas =================
const hoja = (cx: number, cy: number, ang: number, len: number, sw: number) => {
  const a = (ang * Math.PI) / 180;
  const tx = cx + Math.cos(a) * len, ty = cy + Math.sin(a) * len + len * 0.35;
  const nx = -Math.sin(a), ny = Math.cos(a);
  const mx = (cx + tx) / 2, my = (cy + ty) / 2 - len * 0.25;
  return `M ${cx} ${cy} Q ${mx + nx * sw} ${my + ny * sw} ${tx} ${ty} Q ${mx - nx * sw} ${my - ny * sw} ${cx} ${cy} Z`;
};
const Palmera: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => {
  const w = osc(t, 0.5, x * 0.01) * 6;
  const cx = 28 + w * 0.5, cy = -240;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={10} y={0} w={60} />
      <path d={`M -14 0 Q -4 -120 ${cx - 8} ${cy + 4} L ${cx + 8} ${cy + 6} Q 14 -120 14 0 Z`} fill="#A0703F" {...L} />
      {[-200, -160, -120, -80, -40].map((yy, i) => <path key={i} d={`M ${(-yy / 240) * 24 - 12} ${yy} q 12 7 24 0`} stroke="#6E4524" strokeWidth={4} fill="none" />)}
      {[185, 220, 255, 290, 322, -5].map((a, i) => <path key={i} d={hoja(cx, cy, a + w, 115, 20)} fill={i % 2 ? "#3CB55A" : "#2E9A4A"} {...L} strokeWidth={4} />)}
      {[[-10, 8], [6, 14], [18, 6]].map(([a, b], i) => <circle key={i} cx={cx + a} cy={cy + b} r={9} fill="#8A4A1E" stroke={INK} strokeWidth={3} />)}
    </g>
  );
};
const Tienda: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#B5462E" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -120 0 L -70 -90 L 70 -90 L 120 0 Z" fill={c} />
    {[-52, -17, 17, 52].map((xx, i) => <path key={i} d={`M ${xx} -90 L ${xx * 1.6} 0`} stroke="#F2E2C0" strokeWidth={9} />)}
    <path d="M -120 0 L -70 -90 L 70 -90 L 120 0 Z" fill="none" {...L} />
    <path d="M -22 0 L 0 -58 L 22 0 Z" fill="#3A2416" {...L} strokeWidth={4} />
    <path d="M -70 -90 L -82 -112 M 70 -90 L 82 -112" {...L} />
  </g>
);
const Desierto: React.FC<{ t: number; h: number }> = ({ t, h }) => (
  <g>
    <Cielo colores={CIELO} hasta={h + 20} />
    <Sol x={SOL.x} y={SOL.y} r={52} t={t} />
    <Nube x={230} y={105} s={0.7} t={t} vel={10} />
    <Nube x={560} y={70} s={0.5} t={t} vel={6} color="#F4FBFF" />
    <path d={`M -400 ${h} L -220 ${h - 120} L -60 ${h - 50} L 120 ${h - 170} L 300 ${h - 70} L 470 ${h - 150} L 640 ${h - 40} L 860 ${h - 190} L 1060 ${h - 60} L 1360 ${h - 110} L 1360 ${h + 10} L -400 ${h + 10} Z`} fill={MONTE} {...L} />
    <path d={`M 120 ${h - 170} L 160 ${h - 60} L 80 ${h - 40} Z M 860 ${h - 190} L 910 ${h - 70} L 820 ${h - 50} Z`} fill={tono(MONTE, 0.85)} />
    <path d={`M -400 ${h} Q -150 ${h - 50} 150 ${h + 5} Q 450 ${h - 65} 760 ${h + 5} Q 1050 ${h - 45} 1360 ${h} L 1360 ${h + 70} L -400 ${h + 70} Z`} fill={ARENA_OSC} {...L} />
    <Tienda x={730} y={h + 22} s={0.5} c="#B5462E" />
    <Tienda x={845} y={h + 18} s={0.4} c="#5A4FA8" />
    <path d={`M -400 ${h + 30} Q 100 ${h + 5} 500 ${h + 30} Q 900 ${h + 55} 1360 ${h + 25} L 1360 1300 L -400 1300 Z`} fill={ARENA} {...L} />
    {[0, 1, 2].map((i) => {
      const yy = h + 14 + i * 9, x0 = -400 + ((t * 50 + i * 40) % 60);
      let dd = `M ${x0} ${yy}`;
      for (let j = 0; j < 30; j++) dd += " q 15 -4 30 0 q 15 4 30 0";
      return <path key={i} d={dd} stroke="#FFFFFF" strokeWidth={2.5} fill="none" opacity={0.35} />;
    })}
    {Array.from({ length: 18 }, (_, i) => { const x = -200 + i * 80 + azar(i + 60) * 40, y = h + 60 + azar(i + 70) * 260; return <path key={i} d={`M ${x} ${y} q 18 -8 36 0`} stroke={ARENA_OSC} strokeWidth={4} fill="none" strokeLinecap="round" />; })}
    {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx={-100 + azar(i + 80) * 1160} cy={h + 70 + azar(i + 90) * 240} rx={9} ry={6} fill={PIEDRA} stroke={INK} strokeWidth={3} />)}
    <Palmera x={110} y={h + 70} s={0.95} t={t} />
    <Palmera x={905} y={h + 60} s={0.7} t={t + 0.4} />
  </g>
);
const Pajaros: React.FC<{ t: number; x: number; y: number; n?: number }> = ({ t, x, y, n = 3 }) => (
  <g>{Array.from({ length: n }, (_, i) => {
    const xx = x + i * 46 - t * 60 + azar(i + 20) * 20, yy = y + azar(i + 30) * 40 + osc(t, 0.8, i * 0.3) * 6, a = osc(t, 3, i * 0.25) * 10;
    return <path key={i} d={`M ${xx - 16} ${yy - 4 + a * 0.4} Q ${xx - 8} ${yy - 10 - a} ${xx} ${yy} Q ${xx + 8} ${yy - 10 - a} ${xx + 16} ${yy - 4 + a * 0.4}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />;
  })}</g>
);
/** pozo de piedra con postes y polea; pie en (x, y) */
const Pozo: React.FC<{ x: number; y: number; s?: number; soga?: boolean; t: number }> = ({ x, y, s = 1, soga = true, t }) => {
  const piedras: React.ReactNode[] = [];
  for (let j = 0; j < 4; j++) {
    const off = j % 2 ? 28 : 0;
    for (let i = -1; i < 6; i++) {
      let x0 = -136 + i * 56 + off, x1 = x0 + 50;
      x0 = Math.max(x0, -136); x1 = Math.min(x1, 136);
      if (x1 - x0 < 12) continue;
      piedras.push(<rect key={`${j}-${i}`} x={x0} y={-122 + j * 28} width={x1 - x0} height={23} rx={8} fill={tono(PIEDRA, 0.9 + azar(j * 7 + i + 40) * 0.2)} stroke={INK} strokeWidth={3} />);
    }
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={0} y={6} w={170} />
      <path d="M -142 -130 L -142 -8 Q 0 22 142 -8 L 142 -130 Z" fill={PIEDRA_OSC} {...L} />
      {piedras}
      <ellipse cx={0} cy={-130} rx={152} ry={36} fill={tono(PIEDRA, 1.12)} {...L} />
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M ${Math.cos(a) * 118} ${-128 + Math.sin(a) * 22} L ${Math.cos(a) * 152} ${-130 + Math.sin(a) * 36}`} stroke={INK} strokeWidth={3} />; })}
      <ellipse cx={0} cy={-128} rx={118} ry={22} fill="#3B2F25" {...L} strokeWidth={4} />
      <ellipse cx={0} cy={-122} rx={96} ry={13} fill={AGUA_OSC} />
      <ellipse cx={30 + osc(t, 0.7) * 6} cy={-123} rx={22} ry={4} fill="#BFE9FF" />
      {soga && <g><path d="M 0 -322 L 0 -122" stroke={INK} strokeWidth={10} /><path d="M 0 -322 L 0 -122" stroke="#C8A266" strokeWidth={5} /></g>}
      <rect x={-144} y={-345} width={24} height={225} rx={6} fill="#9A6232" {...L} />
      <rect x={120} y={-345} width={24} height={225} rx={6} fill="#9A6232" {...L} />
      <path d="M -136 -320 L -136 -200 M 128 -300 L 128 -160" stroke="#6E4524" strokeWidth={3} />
      <rect x={-162} y={-358} width={324} height={22} rx={8} fill="#B07840" {...L} />
      {[-60, -40, -20].map((xx) => <path key={xx} d={`M ${xx} -360 L ${xx} -334`} stroke="#C8A266" strokeWidth={6} />)}
      <path d="M 0 -336 L 0 -326" {...L} />
      <circle cx={0} cy={-322} r={18} fill="#8A5A2B" {...L} />
      <circle cx={0} cy={-322} r={5} fill={INK} />
    </g>
  );
};
/** cubo de madera; origen en el fondo, asa en (0, -62) */
const Cubo: React.FC<{ x: number; y: number; s?: number; rot?: number; agua?: boolean }> = ({ x, y, s = 1, rot = 0, agua = true }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -24 -44 Q 0 -80 24 -44" fill="none" stroke={INK} strokeWidth={5} />
    <path d="M -28 -44 L 28 -44 L 22 0 L -22 0 Z" fill="#9A6232" {...L} />
    <path d="M -27 -32 L 27 -32 M -24 -12 L 24 -12" stroke="#5D6577" strokeWidth={6} />
    <ellipse cx={0} cy={-44} rx={28} ry={6} fill={agua ? AGUA : "#5A3418"} {...L} strokeWidth={4} />
  </g>
);
/** cántaro de barro; base en (x, y), boca en (0, -112) */
const Cantaro: React.FC<{ x: number; y: number; s?: number; rot?: number; agua?: boolean }> = ({ x, y, s = 1, rot = 0, agua = false }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -22 -104 Q -78 -110 -56 -62 M 22 -104 Q 78 -110 56 -62" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <path d="M -22 -104 Q -78 -110 -56 -62 M 22 -104 Q 78 -110 56 -62" fill="none" stroke={BARRO} strokeWidth={6} strokeLinecap="round" />
    <path d="M -22 0 Q -60 -6 -58 -50 Q -56 -88 -24 -96 L -20 -112 L 20 -112 L 24 -96 Q 56 -88 58 -50 Q 60 -6 22 0 Z" fill={BARRO} {...L} />
    <path d="M -55 -74 L 55 -74 M -57 -40 L 57 -40" stroke={BARRO_OSC} strokeWidth={5} />
    <path d="M -54 -57 l 12 -10 l 12 10 l 12 -10 l 12 10 l 12 -10 l 12 10 l 12 -10 l 12 10" stroke="#FFE1B0" strokeWidth={5} fill="none" strokeLinejoin="round" />
    <path d="M -42 -80 Q -46 -44 -32 -18" stroke={tono(BARRO, 1.35)} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.8} />
    <ellipse cx={0} cy={-112} rx={26} ry={7} fill={BARRO_OSC} {...L} strokeWidth={4} />
    <ellipse cx={0} cy={-112} rx={17} ry={4} fill={agua ? AGUA : "#5A2A14"} />
  </g>
);
const Borrego: React.FC<{ x: number; y: number; s?: number; t: number; voltea?: boolean }> = ({ x, y, s = 1, t, voltea }) => {
  const come = Math.max(0, osc(t, 0.6, x * 0.003)) * 10;
  return (
    <g transform={`translate(${x} ${y}) scale(${voltea ? -s : s} ${s})`}>
      <Sombra x={0} y={0} w={55} />
      {[-28, -10, 14, 30].map((xx, i) => <rect key={i} x={xx - 5} y={-40} width={10} height={40} rx={4} fill={INK} />)}
      <g fill="#FFF8EA" {...L}>{[[-34, -52], [-12, -66], [14, -66], [34, -52], [0, -46]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={22} />)}</g>
      <ellipse cx={0} cy={-55} rx={40} ry={20} fill="#FFF8EA" />
      <g transform={`rotate(${come * 3} 46 -60)`}>
        <ellipse cx={56} cy={-54} rx={16} ry={20} fill="#3A3048" {...L} />
        <ellipse cx={44} cy={-70} rx={12} ry={6} fill="#3A3048" {...L} strokeWidth={3} transform="rotate(-30 44 -70)" />
        <circle cx={62} cy={-58} r={3.5} fill="#FFFFFF" />
      </g>
    </g>
  );
};
const Viajero: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => {
  const f = osc(t, 1.6);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M -8 -70 L ${-8 + f * 14} 0 M 8 -70 L ${8 - f * 14} 0`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
      <path d="M -26 -60 Q -30 -150 0 -152 Q 30 -150 26 -60 Z" fill="#9A6A3A" {...L} />
      <circle cx={0} cy={-176} r={24} fill={P.pielMorena} {...L} />
      <path d="M -28 -170 Q -30 -206 0 -206 Q 30 -206 28 -170 Q 0 -186 -28 -170 Z" fill="#E8E0CC" {...L} />
      <path d={`M -40 ${-150 + f * 4} L -44 0`} stroke="#6A4020" strokeWidth={9} strokeLinecap="round" />
      <path d={`M -40 ${-150 + f * 4} Q -50 -172 -34 -174`} stroke="#6A4020" strokeWidth={9} fill="none" strokeLinecap="round" />
    </g>
  );
};
/** ella: túnica rojiza, velo turquesa, faja amarilla. Mira a la derecha. mi/md = manos (coords locales).
 *  atras: algo en coords del mundo dibujado detrás de la cabeza; objeto: delante de la cabeza y detrás de los brazos. */
const Mujer: React.FC<{ x: number; y: number; s?: number; t: number; mi?: Pt; md?: Pt; mira?: number; boca?: "feliz" | "o"; viento?: number; atras?: React.ReactNode; objeto?: React.ReactNode }> = ({ x, y, s = 1, t, mi = [-46, -92], md = [46, -92], mira = 0.6, boca = "feliz", viento = 0.3, atras, objeto }) => {
  const tr = `translate(${x} ${y}) scale(${s})`;
  const v = viento * (12 + osc(t, 1.4) * 9);
  const m = mira * 6;
  const brazo = (sx: number, sy: number, h: Pt, lado: number) => {
    const cx = (sx + h[0]) / 2 + lado * 16, cy = (sy + h[1]) / 2 + 14;
    const dd = `M ${sx} ${sy} Q ${cx} ${cy} ${h[0]} ${h[1]}`;
    return (
      <g>
        <path d={dd} stroke={INK} strokeWidth={25} fill="none" strokeLinecap="round" />
        <path d={dd} stroke={ROPA} strokeWidth={15} fill="none" strokeLinecap="round" />
        <circle cx={h[0]} cy={h[1]} r={11} fill={PIEL} stroke={INK} strokeWidth={4} />
      </g>
    );
  };
  return (
    <g>
      <g transform={tr}>
        <Sombra x={0} y={0} w={64} />
        <path d={`M -30 -238 Q ${-70 - v} -222 ${-88 - v * 1.6} ${-160 + osc(t, 2) * 6} L ${-66 - v} -150 Q -52 -190 -34 -198 Z`} fill={tono(VELO, 0.85)} {...L} />
        <ellipse cx={-20} cy={-3} rx={16} ry={7} fill="#8A5A2B" stroke={INK} strokeWidth={3} />
        <ellipse cx={22} cy={-3} rx={16} ry={7} fill="#8A5A2B" stroke={INK} strokeWidth={3} />
        <path d="M -32 -168 Q -46 -90 -60 -8 Q 0 4 60 -8 Q 46 -90 32 -168 Q 0 -180 -32 -168 Z" fill={ROPA} {...L} />
        <path d="M 10 -96 Q 18 -50 12 -14 M -14 -90 Q -20 -50 -24 -14" stroke={tono(ROPA, 0.78)} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M -57 -22 Q 0 -10 57 -22" stroke={FAJA} strokeWidth={7} fill="none" />
        <path d="M -40 -120 Q 0 -110 40 -120 L 42 -102 Q 0 -92 -42 -102 Z" fill={FAJA} {...L} strokeWidth={4} />
        <path d={`M -18 -100 Q ${-24 - v * 0.3} -76 ${-20 - v * 0.5} -60`} stroke={FAJA} strokeWidth={9} fill="none" strokeLinecap="round" />
      </g>
      {atras}
      <g transform={tr}>
        <path d="M -46 -196 Q -52 -264 0 -264 Q 52 -264 46 -196 Q 52 -166 38 -156 Q 0 -146 -38 -156 Q -52 -166 -46 -196 Z" fill={VELO} {...L} />
        <circle cx={0} cy={-205} r={36} fill={PIEL} {...L} />
        <path d="M -32 -214 Q 0 -234 32 -214" stroke={PELO} strokeWidth={6} fill="none" />
        <path d="M -40 -210 Q -40 -252 0 -252 Q 40 -252 40 -210 Q 22 -230 0 -229 Q -22 -230 -40 -210 Z" fill={VELO} {...L} strokeWidth={4} />
        <path d="M -40 -224 Q 0 -246 40 -224" stroke={FAJA} strokeWidth={5} fill="none" />
        {[-12, 12].map((ex) => <g key={ex}><ellipse cx={ex + m} cy={-204} rx={4.5} ry={6} fill={INK} /><circle cx={ex + m + 1.5} cy={-206} r={1.6} fill="#FFFFFF" /><path d={`M ${ex + m - 6} -214 L ${ex + m + 5} -216`} stroke={INK} strokeWidth={3} strokeLinecap="round" /></g>)}
        <path d={`M ${m * 1.4 + 2} -200 q 4 6 -2 8`} stroke={tono(PIEL, 0.7)} strokeWidth={3} fill="none" strokeLinecap="round" />
        <circle cx={-20 + m} cy={-192} r={6} fill={P.rosa} opacity={0.4} /><circle cx={20 + m} cy={-192} r={6} fill={P.rosa} opacity={0.4} />
        {boca === "feliz"
          ? <path d={`M ${-9 + m} -188 Q ${m} -180 ${9 + m} -188`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
          : <ellipse cx={m} cy={-185} rx={5} ry={7} fill="#7A1F2B" stroke={INK} strokeWidth={3} />}
      </g>
      {objeto}
      <g transform={tr}>{brazo(-28, -150, mi, -1)}{brazo(28, -150, md, 1)}</g>
    </g>
  );
};

// ================= toma 1: llena el cántaro en el pozo =================
const T1: T = ({ t, d }) => {
  const a = lerp(8, 62, io(k(t, 0.1, 0.75))) + osc(t, 1.3) * 2;
  const bx = 455, by = 382;
  const enCubo = (px: number, py: number): Pt => { const [gx, gy] = gira(px, py, a); return [bx + gx, by + gy]; };
  const asa = enCubo(0, -62), fondo = enCubo(-10, -2), labio = enCubo(28, -44);
  const loc = (p: Pt): Pt => [(p[0] - MUJ.x) / MUJ.s, (p[1] - MUJ.y) / MUJ.s];
  const boca: Pt = [JARRO.x, JARRO.y - 112 * JARRO.s];
  const chorro = k(t, 0.35, 0.5);
  const lleno = k(t, 0.5, d);
  const polea: Pt = [POZO.x, POZO.y - 322];
  const fin: Pt = [lerp(labio[0], boca[0], chorro), lerp(labio[1], boca[1], chorro)];
  const ctrl: Pt = [labio[0] + 18 + osc(t, 6) * 4, labio[1] + 6];
  const dChorro = `M ${labio[0]} ${labio[1]} Q ${ctrl[0]} ${ctrl[1]} ${fin[0]} ${fin[1]}`;
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 330, z: 1.05 }} a={{ x: 470, y: 390, z: 1.35 }}>
      <Desierto t={t} h={380} />
      <Pajaros t={t} x={520} y={150} />
      <Borrego x={230} y={470} s={0.55} t={t} />
      <Borrego x={790} y={465} s={0.5} t={t + 0.7} voltea />
      <Pozo x={POZO.x} y={POZO.y} t={t} soga={false} />
      <path d={`M ${polea[0]} ${polea[1]} Q ${(polea[0] + asa[0]) / 2} ${(polea[1] + asa[1]) / 2 + 40} ${asa[0]} ${asa[1]}`} stroke={INK} strokeWidth={9} fill="none" />
      <path d={`M ${polea[0]} ${polea[1]} Q ${(polea[0] + asa[0]) / 2} ${(polea[1] + asa[1]) / 2 + 40} ${asa[0]} ${asa[1]}`} stroke="#C8A266" strokeWidth={4} fill="none" />
      <Mujer x={MUJ.x} y={MUJ.y} s={MUJ.s} t={t} mira={0.9} mi={loc(fondo)} md={loc(asa)}
        objeto={<Cubo x={bx} y={by} rot={a} agua={t < 1.4} />} />
      <Cantaro x={JARRO.x} y={JARRO.y} s={JARRO.s} agua={lleno > 0} />
      {chorro > 0 && <g>
        <path d={dChorro} stroke={INK} strokeWidth={20} fill="none" strokeLinecap="round" />
        <path d={dChorro} stroke={AGUA} strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d={dChorro} stroke="#BFE9FF" strokeWidth={3} fill="none" strokeLinecap="round" transform="translate(-3 0)" />
      </g>}
      {lleno > 0 && Array.from({ length: 7 }, (_, i) => {
        const ph = (t * 2.2 + azar(i)) % 1;
        const xx = boca[0] + (azar(i + 3) - 0.5) * 80 * ph, yy = boca[1] - 4 - Math.sin(ph * Math.PI) * 32;
        return <circle key={i} cx={xx} cy={yy} r={5 * (1 - ph) + 2} fill={AGUA} stroke={INK} strokeWidth={2} />;
      })}
      <Onoma t={t} cuando={0.7} texto="¡GLUP!" x={660} y={290} size={54} rot={8} color={P.celeste} />
    </Camara>
  );
};

// ================= toma 2: el agua del pozo brilla bajo el sol =================
const T2: T = ({ t, d }) => {
  const cx = 480, cy = 430;
  const gotas = [0.05, 0.75, 1.4];
  const pulso = 0.5 + 0.5 * osc(t, 1.6);
  const refl = { x: 610 + osc(t, 0.9) * 8, y: 420 };
  const balanceo = osc(t, 0.6) * 8;
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 320, z: 1 }} a={{ x: 560, y: 380, z: 1.3 }}>
      <Desierto t={t} h={230} />
      {/* brocal visto desde arriba */}
      <ellipse cx={cx} cy={cy} rx={560} ry={190} fill={tono(PIEDRA, 1.1)} {...L} strokeWidth={7} />
      {Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; return <path key={i} d={`M ${cx + Math.cos(a) * 440} ${cy + Math.sin(a) * 130} L ${cx + Math.cos(a) * 560} ${cy + Math.sin(a) * 190}`} stroke={INK} strokeWidth={4} />; })}
      {Array.from({ length: 10 }, (_, i) => { const a = ((i + 0.5) / 18) * Math.PI * 2 + Math.PI; return <ellipse key={i} cx={cx + Math.cos(a) * 500} cy={cy + Math.sin(a) * 160} rx={22} ry={8} fill={tono(PIEDRA, 1.25)} opacity={0.7} />; })}
      <ellipse cx={cx} cy={cy} rx={440} ry={130} fill="#4A3B2E" {...L} strokeWidth={6} />
      {Array.from({ length: 12 }, (_, i) => { const a = Math.PI + 0.15 + (i / 11) * (Math.PI - 0.3); const xx = cx + Math.cos(a) * 425, yy = cy + 2 + Math.sin(a) * 118; return <rect key={i} x={xx - 24} y={yy - 8} width={48} height={16} rx={6} fill="#6E5A44" stroke={INK} strokeWidth={2.5} transform={`rotate(${Math.cos(a) * -18} ${xx} ${yy})`} />; })}
      {/* agua */}
      <ellipse cx={cx} cy={450} rx={420} ry={110} fill={AGUA} {...L} strokeWidth={5} />
      <ellipse cx={cx + 20} cy={462} rx={330} ry={78} fill={tono(AGUA, 1.12)} opacity={0.6} />
      {Array.from({ length: 9 }, (_, i) => { const xx = cx - 300 + azar(i + 5) * 600 + osc(t, 0.5, i * 0.2) * 14, yy = 380 + azar(i + 15) * 130; return <path key={i} d={`M ${xx} ${yy} q 12 -6 24 0 q 12 6 24 0`} stroke="#D6F1FF" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />; })}
      {/* rayos del sol que caen al agua */}
      {[0, 1, 2].map((i) => <path key={i} d={`M ${SOL.x - 30 + i * 30} ${SOL.y} L ${refl.x - 140 + i * 90} ${refl.y} L ${refl.x - 70 + i * 90} ${refl.y} Z`} fill="#FFF6C8" opacity={0.12 + 0.12 * pulso} />)}
      {/* reflejo del sol: brilla fuerte */}
      <circle cx={refl.x} cy={refl.y} r={120 + pulso * 20} fill="#FFF6B0" opacity={0.25 + 0.2 * pulso} />
      <g transform={`rotate(${t * 40} ${refl.x} ${refl.y})`}>
        {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2, l = (i % 2 ? 60 : 100) + pulso * 40; return <line key={i} x1={refl.x + Math.cos(a) * 30} y1={refl.y + Math.sin(a) * 30} x2={refl.x + Math.cos(a) * l} y2={refl.y + Math.sin(a) * l} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.85} />; })}
      </g>
      <ellipse cx={refl.x} cy={refl.y} rx={70} ry={22} fill="#FFFBE0" stroke="#FFE27A" strokeWidth={4} />
      <ellipse cx={refl.x - 15} cy={refl.y - 5} rx={30} ry={8} fill="#FFFFFF" />
      {Array.from({ length: 14 }, (_, i) => {
        const b = Math.max(0, osc(t, 1.2 + azar(i + 40), azar(i + 41)));
        const xx = cx - 330 + azar(i + 42) * 660, yy = 385 + azar(i + 43) * 130;
        return b > 0.05 ? <path key={i} d={estrella(xx, yy, 6 + b * 14)} fill="#FFFFFF" stroke={INK} strokeWidth={2} /> : null;
      })}
      <Brillos t={t} x={refl.x} y={refl.y} r={150} n={7} />
      {/* gotas del cubo que cuelga y ondas */}
      {gotas.map((g, i) => {
        const q = k(t, g + 0.35, g + 1.4);
        if (q <= 0 || q >= 1) return null;
        return <g key={i}>{[0, 0.25].map((dl, j) => { const qq = clamp01(q - dl); if (qq <= 0) return null; const rx = 20 + qq * 300; return <ellipse key={j} cx={470} cy={450} rx={rx} ry={rx * 0.27} fill="none" stroke="#FFFFFF" strokeWidth={6 * (1 - qq) + 1} opacity={1 - qq} />; })}
          {q < 0.4 && Array.from({ length: 6 }, (_, j) => { const a = Math.PI + (j / 5) * Math.PI, r = q * 160; return <circle key={`c${j}`} cx={470 + Math.cos(a) * r} cy={450 + Math.sin(a) * r * 0.6 - Math.sin(q * Math.PI * 2.5) * 30} r={6} fill={tono(AGUA, 1.3)} stroke={INK} strokeWidth={2} />; })}
        </g>;
      })}
      {gotas.map((g, i) => {
        const p = k(t, g, g + 0.35);
        if (p <= 0 || p >= 1) return null;
        const yy = lerp(130, 450, p * p);
        return <path key={i} d={`M 470 ${yy - 22} Q 482 ${yy - 2} 470 ${yy + 6} Q 458 ${yy - 2} 470 ${yy - 22} Z`} fill={tono(AGUA, 1.2)} stroke={INK} strokeWidth={3} />;
      })}
      <path d={`M 470 -400 L ${470 + Math.sin((balanceo * Math.PI) / 180) * 30} ${120 - 62 * 1.4}`} stroke={INK} strokeWidth={9} />
      <path d={`M 470 -400 L ${470 + Math.sin((balanceo * Math.PI) / 180) * 30} ${120 - 62 * 1.4}`} stroke="#C8A266" strokeWidth={4} />
      <Cubo x={470} y={120 + osc(t, 0.8) * 4} s={1.4} rot={balanceo} agua={false} />
    </Camara>
  );
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// ================= toma 3: mira al horizonte esperando a alguien =================
const T3: T = ({ t, d }) => {
  const via = { x: lerp(870, 800, k(t, 0, d)), y: 392 };
  return (
    <Camara t={t} d={d} de={{ x: 390, y: 290, z: 1.75 }} a={{ x: 650, y: 350, z: 1.25 }}>
      <Desierto t={t} h={380} />
      <Pajaros t={t + 2} x={600} y={170} n={4} />
      {Array.from({ length: 5 }, (_, i) => { const ph = (t * 1.2 + i * 0.2) % 1; return <circle key={i} cx={via.x + 22 + ph * 50 + i * 4} cy={via.y - 8 - ph * 22} r={6 + ph * 12} fill="#EAD3A0" opacity={0.8 * (1 - ph)} stroke={INK} strokeWidth={2} />; })}
      <Viajero x={via.x} y={via.y} s={0.3} t={t} />
      <Borrego x={790} y={465} s={0.5} t={t + 0.7} voltea />
      <Borrego x={230} y={470} s={0.55} t={t} />
      <Pozo x={POZO.x} y={POZO.y} t={t} />
      <Mujer x={MUJ.x} y={MUJ.y} s={MUJ.s} t={t} mira={1} viento={1} md={[18, -226]} mi={[-82, -178]} boca={t > 1.1 ? "o" : "feliz"}
        atras={<Cantaro x={MUJ.x - 48 * MUJ.s} y={MUJ.y - 150 * MUJ.s} s={0.75} rot={-16} agua />} />
      {[0, 1, 2].map((i) => { const ph = (t * 0.9 + i * 0.33) % 1, xx = 760 - ph * 560, yy = 300 + i * 70 + osc(t, 1, i * 0.3) * 8; return <path key={i} d={`M ${xx} ${yy} q -30 -14 -60 0 q -20 10 -6 22`} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7 * Math.sin(ph * Math.PI)} />; })}
    </Camara>
  );
};

// ================= toma 4: apoya el cántaro en el borde del pozo =================
const T4: T = ({ t, d }) => {
  const PZ = { x: 480, y: 651, s: 1.7 };
  const js = 1.5;
  const base = { x: PZ.x - 80 * PZ.s, y: PZ.y - 110 * PZ.s };
  const baja = io(k(t, 0.05, 0.6));
  const jy = lerp(base.y - 150, base.y, baja);
  const rot = lerp(-14, 0, baja) + (t > 0.6 ? osc(t, 3) * 3 * (1 - k(t, 0.6, 1.2)) : 0);
  const suelta = io(k(t, 0.85, 1.5));
  const mano: Pt = [lerp(base.x - 60 * js, -60, suelta), lerp(jy - 70 * js, 280, suelta)];
  const boca: Pt = [base.x, jy - 112 * js];
  const gotea = k(t, 0.7, 1.7);
  const moja = k(t, 0.62, 1.2);
  const dBrazo = `M -200 120 Q ${(mano[0] - 200) / 2} ${mano[1] - 40} ${mano[0]} ${mano[1]}`;
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 320, z: 1 }} a={{ x: 390, y: 360, z: 1.2 }} sac={sacude(t, 0.6, 14)}>
      <Desierto t={t} h={250} />
      <Pajaros t={t} x={700} y={130} />
      <Pozo x={PZ.x} y={PZ.y} s={PZ.s} t={t} />
      {moja > 0 && <ellipse cx={base.x + 10} cy={base.y + 4} rx={70 * moja + 20} ry={12 * moja + 4} fill={PIEDRA_OSC} opacity={0.7} />}
      <Cantaro x={base.x} y={jy} s={js} rot={rot} agua />
      {gotea > 0 && <g>
        <path d={`M ${boca[0] + 26 * js} ${boca[1] + 4} Q ${boca[0] + 50 * js} ${boca[1] + 40} ${boca[0] + 52 * js} ${boca[1] + 20 + gotea * 120}`} stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d={`M ${boca[0] + 26 * js} ${boca[1] + 4} Q ${boca[0] + 50 * js} ${boca[1] + 40} ${boca[0] + 52 * js} ${boca[1] + 20 + gotea * 120}`} stroke={AGUA} strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>}
      {t > 0.6 && Array.from({ length: 8 }, (_, i) => {
        const p = k(t, 0.6, 1.3 + azar(i) * 0.3);
        if (p >= 1) return null;
        const xx = boca[0] + (azar(i + 11) - 0.5) * 200 * p, yy = boca[1] - (90 + azar(i + 12) * 80) * p + 260 * p * p;
        return <path key={i} d={`M ${xx} ${yy - 12} Q ${xx + 8} ${yy} ${xx} ${yy + 5} Q ${xx - 8} ${yy} ${xx} ${yy - 12} Z`} fill={tono(AGUA, 1.2)} stroke={INK} strokeWidth={2.5} />;
      })}
      <path d={dBrazo} stroke={INK} strokeWidth={48} fill="none" strokeLinecap="round" />
      <path d={dBrazo} stroke={ROPA} strokeWidth={36} fill="none" strokeLinecap="round" />
      <circle cx={mano[0] - 22} cy={mano[1] + 4} r={16} fill={FAJA} stroke={INK} strokeWidth={4} />
      <circle cx={mano[0]} cy={mano[1]} r={20} fill={PIEL} stroke={INK} strokeWidth={5} />
      {t > 0.9 && <Brillos t={t} x={boca[0]} y={boca[1] - 10} r={70} n={5} />}
      <Onoma t={t} cuando={0.6} texto="¡TOC!" x={640} y={200} size={70} rot={-6} />
      <Vineta fuerza={0.25} />
    </Camara>
  );
};

export const TOMAS: T[] = [T1, T2, T3, T4];
/** sonidos: toma = 0..3, t = segundos dentro de la toma */
export const SFX = [
  { s: "click", toma: 0, t: 0.15, v: 0.6 }, { s: "pop", toma: 0, t: 0.7 },
  { s: "ding", toma: 1, t: 0.4 }, { s: "ding", toma: 1, t: 1.1, v: 0.7 },
  { s: "whoosh", toma: 2, t: 0.1, v: 0.7 }, { s: "pasos", toma: 2, t: 0.8, v: 0.6 },
  { s: "golpe", toma: 3, t: 0.6, v: 0.8 }, { s: "ding", toma: 3, t: 0.95, v: 0.6 },
];
