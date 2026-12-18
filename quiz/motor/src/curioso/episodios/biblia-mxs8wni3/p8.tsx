// Pregunta 8 (Biblia): Sara, la anciana que teje frente a su tienda en el desierto, al atardecer.
import React from "react";
import { INK, P, k, io, lerp, osc, azar, tono, sacude, Camara, Nube, Onoma, Signos, Brillos, Sombra, Vineta } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
type Pt = { x: number; y: number };
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= colores del mini video (iguales en las 4 tomas) =================
const C = {
  cielo: ["#C9405A", "#E85F4C", "#FF8A47", "#FFB25E", "#FFD27A"],
  sol: "#FFE08A", solBrillo: "#FFF4C4",
  dunaLejos: "#D9844A", dunaMedio: "#E9A35E", arena: "#F4C882", arenaOsc: "#DDA866",
  piel: "#E8B48A", pielOsc: "#C98E66", pelo: "#F1EEE8", ceja: "#D8D2C8",
  ropa: "#2A8C95", ropaOsc: "#1F6D74", velo: "#7B4FC9", faja: "#FFD23F",
  lana: "#F7EEDB", lanaOsc: "#D9C7A2", franja: "#E0473E",
  madera: "#C98A45", maderaOsc: "#8A5A2B",
  tienda: "#5E3B24", tiendaRaya: "#7E5434", cojin: "#C0602F", alfombra: "#B8323E", camello: "#D9A35E",
};

// ================= ayudantes de geometría =================
const rotar = (p: Pt, c: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180, dx = p.x - c.x, dy = p.y - c.y;
  return { x: c.x + dx * Math.cos(a) - dy * Math.sin(a), y: c.y + dx * Math.sin(a) + dy * Math.cos(a) };
};
const grados = (a: Pt, b: Pt) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
/** centro de la mano para que su agarre (local 0,-24) quede sobre el punto g */
const centro = (g: Pt, deg: number): Pt => { const a = (deg * Math.PI) / 180; return { x: g.x - 24 * Math.sin(a), y: g.y + 24 * Math.cos(a) }; };
const cruce = (a: Pt, b: Pt, c: Pt, d: Pt): Pt => {
  const den = (a.x - b.x) * (c.y - d.y) - (a.y - b.y) * (c.x - d.x);
  if (Math.abs(den) < 1e-6) return a;
  const u = ((a.x - c.x) * (c.y - d.y) - (a.y - c.y) * (c.x - d.x)) / den;
  return { x: a.x + u * (b.x - a.x), y: a.y + u * (b.y - a.y) };
};
const ELIPSE = (rx: number, ry: number) => `M ${-rx} 0 A ${rx} ${ry} 0 1 0 ${rx} 0 A ${rx} ${ry} 0 1 0 ${-rx} 0`;

// ================= el lugar: desierto al atardecer =================
const CieloTarde: React.FC<{ hasta: number }> = ({ hasta }) => {
  const h = (hasta + 400) / C.cielo.length;
  return <g>{C.cielo.map((c, i) => <rect key={i} x={-400} y={-400 + i * h} width={1760} height={h + 2} fill={c} />)}</g>;
};
const SolTarde: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => {
  const b = 1 + osc(t, 0.6) * 0.04;
  return (
    <g>
      <circle cx={x} cy={y} r={r * 2.3 * b} fill={C.solBrillo} opacity={0.16} />
      <circle cx={x} cy={y} r={r * 1.6 * b} fill={C.solBrillo} opacity={0.28} />
      <circle cx={x} cy={y} r={r} fill={C.sol} stroke={INK} strokeWidth={5} />
      <circle cx={x - r * 0.32} cy={y - r * 0.3} r={r * 0.22} fill="#FFF6D6" />
      <path d={`M ${x - r * 0.8} ${y + r * 0.35} L ${x + r * 0.8} ${y + r * 0.35} M ${x - r * 0.6} ${y + r * 0.62} L ${x + r * 0.6} ${y + r * 0.62}`} stroke="#FFC24D" strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};
const Aves: React.FC<{ t: number; x: number; y: number; vel?: number }> = ({ t, x, y, vel = 40 }) => (
  <g>{[0, 1, 2].map((i) => {
    const f = osc(t, 2.2, i * 0.3), bx = x + i * 46 + t * vel, by = y + (i % 2) * 22 + osc(t, 0.5, i * 0.2) * 6;
    return <path key={i} d={`M ${bx - 16} ${by} Q ${bx - 8} ${by - 10 * f} ${bx} ${by} Q ${bx + 8} ${by - 10 * f} ${bx + 16} ${by}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  })}</g>
);
const Dunas: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <path d={`M -400 ${y - 40} Q -150 ${y - 130} 100 ${y - 50} Q 330 ${y - 150} 560 ${y - 40} Q 800 ${y - 140} 1060 ${y - 50} Q 1250 ${y - 110} 1360 ${y - 40} L 1360 1000 L -400 1000 Z`} fill={C.dunaLejos} {...L} />
    <path d={`M -400 ${y - 5} Q -100 ${y - 70} 220 ${y - 10} Q 520 ${y - 80} 800 ${y - 5} Q 1100 ${y - 60} 1360 ${y} L 1360 1000 L -400 1000 Z`} fill={C.dunaMedio} {...L} />
    <rect x={-400} y={y} width={1760} height={700} fill={C.arena} stroke={INK} strokeWidth={5} />
    {Array.from({ length: 18 }, (_, i) => { const xx = -60 + i * 62 + azar(i + 20) * 30, yy = y + 30 + azar(i + 40) * 150; return <path key={i} d={`M ${xx} ${yy} q 18 -8 36 0`} stroke={C.arenaOsc} strokeWidth={4} fill="none" strokeLinecap="round" />; })}
  </g>
);
const Desierto: React.FC<{ t: number; solY: number; solX: number; solR?: number; hor?: number }> = ({ t, solY, solX, solR = 70, hor = 430 }) => (
  <g>
    <CieloTarde hasta={hor} />
    <SolTarde x={solX} y={solY} r={solR} t={t} />
    <Nube x={160} y={hor - 300} s={0.8} color="#FFB08A" t={t} vel={8} />
    <Nube x={860} y={hor - 250} s={0.6} color="#FFC79A" t={t} vel={-6} />
    <Aves t={t} x={280} y={hor - 230} />
    <Dunas y={hor} />
  </g>
);
const HOJAS = [-165, -135, -100, -60, -25, 10];
const Palmera: React.FC<{ x: number; y: number; s?: number; t: number; fase?: number }> = ({ x, y, s = 1, t, fase = 0 }) => {
  const m = osc(t, 0.5, fase) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={0} y={0} w={70} />
      <path d="M 0 0 Q -10 -140 30 -260" fill="none" stroke={INK} strokeWidth={32} strokeLinecap="round" />
      <path d="M 0 0 Q -10 -140 30 -260" fill="none" stroke="#9A6A3A" strokeWidth={22} strokeLinecap="round" />
      {Array.from({ length: 8 }, (_, i) => {
        const p = (i + 0.5) / 8, bx = 2 * (1 - p) * p * -10 + p * p * 30, by = 2 * (1 - p) * p * -140 + p * p * -260;
        return <path key={i} d={`M ${bx - 9} ${by} Q ${bx} ${by + 5} ${bx + 9} ${by}`} stroke="#6E4524" strokeWidth={4} fill="none" strokeLinecap="round" />;
      })}
      {HOJAS.map((a0, i) => {
        const a = a0 + m * (i % 2 ? 1 : -1) * 1.5, lg = 1 - Math.abs(i - 2.5) * 0.06, izq = Math.abs(a0) > 90;
        return (
          <g key={i} transform={`translate(30 -260) rotate(${a}) scale(${lg} ${izq ? -lg : lg})`}>
            <path d="M 0 0 Q 75 -50 150 20 Q 70 -6 0 0 Z" fill={i % 2 ? "#3CA04E" : "#4DB85C"} {...L} strokeWidth={4} />
            <path d="M 6 -2 Q 75 -30 146 18" stroke="#2A7A3A" strokeWidth={3} fill="none" />
          </g>
        );
      })}
      {[[22, -250], [36, -246], [28, -238]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={7} fill="#8A3A1E" stroke={INK} strokeWidth={3} />)}
    </g>
  );
};
const Tienda: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Sombra x={0} y={0} w={260} />
    <path d="M -205 -150 L -290 0 M 205 -150 L 290 0" stroke={INK} strokeWidth={4} />
    <rect x={-296} y={-12} width={10} height={16} fill={C.maderaOsc} stroke={INK} strokeWidth={3} />
    <rect x={286} y={-12} width={10} height={16} fill={C.maderaOsc} stroke={INK} strokeWidth={3} />
    <path d="M 0 -175 L 0 -222" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    <path d={`M 2 -220 Q 22 ${-216 + osc(t, 1.4) * 4} ${44 + osc(t, 1.4, 0.2) * 4} ${-210 + osc(t, 1.4, 0.3) * 5} L 2 -198 Z`} fill={P.amarillo} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -230 0 L -205 -150 Q -150 -185 -100 -165 Q -50 -200 0 -175 Q 50 -200 100 -165 Q 150 -185 205 -150 L 230 0 Z" fill={C.tienda} {...L} strokeWidth={6} />
    {[-160, -110, -55, 55, 110, 160].map((xx) => <path key={xx} d={`M ${xx} -148 L ${xx * 1.08} -6`} stroke={C.tiendaRaya} strokeWidth={16} />)}
    <path d="M -60 0 L 0 -140 L 60 0 Z" fill="#2A1A10" {...L} />
    <circle cx={0} cy={-45} r={28 + osc(t, 1.1) * 3} fill={P.amarillo} opacity={0.3} />
    <circle cx={0} cy={-45} r={10} fill={P.amarillo} stroke={INK} strokeWidth={3} />
    <path d="M 0 -140 L 66 0 L 96 0 L 14 -138 Z" fill={C.tiendaRaya} {...L} strokeWidth={5} />
    <path d="M -230 0 L 230 0" stroke={INK} strokeWidth={6} />
  </g>
);
const Camello: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => {
  const mastica = osc(t, 1.6) * 3, cab = osc(t, 0.5) * 3, cu = C.camello;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={10} y={0} w={150} />
      <path d="M -125 -60 Q -150 -40 -140 -10" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
      <ellipse cx={-10} cy={-112} rx={58} ry={48} fill={cu} {...L} strokeWidth={6} />
      <ellipse cx={0} cy={-58} rx={128} ry={56} fill={cu} {...L} strokeWidth={6} />
      <path d="M -60 -100 Q -10 -150 40 -100 L 50 -70 L -70 -70 Z" fill={C.alfombra} {...L} strokeWidth={5} />
      <path d="M -64 -80 L 46 -80" stroke={P.amarillo} strokeWidth={6} />
      <ellipse cx={-70} cy={-8} rx={44} ry={14} fill={tono(cu, 0.85)} {...L} strokeWidth={5} />
      <ellipse cx={70} cy={-8} rx={44} ry={14} fill={tono(cu, 0.85)} {...L} strokeWidth={5} />
      <path d="M 100 -80 Q 160 -100 155 -165" stroke={INK} strokeWidth={42} fill="none" strokeLinecap="round" />
      <path d="M 100 -80 Q 160 -100 155 -165" stroke={cu} strokeWidth={30} fill="none" strokeLinecap="round" />
      <g transform={`rotate(${cab} 155 -170)`}>
        <ellipse cx={175} cy={-178} rx={44} ry={24} fill={cu} {...L} strokeWidth={5} />
        <ellipse cx={140} cy={-198} rx={8} ry={12} fill={tono(cu, 0.85)} {...L} strokeWidth={4} />
        <path d="M 158 -186 Q 166 -181 174 -186" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d={`M 196 ${-164 + mastica} Q 208 ${-160 + mastica} 216 ${-168 + mastica}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        <circle cx={210} cy={-184} r={3.5} fill={INK} />
      </g>
    </g>
  );
};

// ================= objetos: agujas, ovillos, cesta =================
const Aguja: React.FC<{ a: Pt; b: Pt; w?: number }> = ({ a, b, w = 6 }) => (
  <g>
    <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={INK} strokeWidth={w + 5} strokeLinecap="round" />
    <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.madera} strokeWidth={w} strokeLinecap="round" />
    <circle cx={a.x} cy={a.y} r={w * 1.1} fill={C.maderaOsc} stroke={INK} strokeWidth={Math.max(2.5, w * 0.4)} />
  </g>
);
const Ovillo: React.FC<{ x: number; y: number; r?: number; rot?: number; c?: string }> = ({ x, y, r = 18, rot = 0, c = C.lana }) => {
  const w = Math.max(2, r * 0.1);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <circle r={r} fill={c} stroke={INK} strokeWidth={Math.max(3, r * 0.12)} />
      {[-0.5, 0, 0.5].map((f, i) => <path key={i} d={`M ${-r * 0.8} ${f * r} Q 0 ${f * r - r * 0.5} ${r * 0.8} ${f * r}`} stroke={tono(c, 0.82)} strokeWidth={w} fill="none" strokeLinecap="round" />)}
      <path d={`M ${-r * 0.3} ${-r * 0.85} Q ${r * 0.4} 0 ${-r * 0.2} ${r * 0.85}`} stroke={tono(c, 0.82)} strokeWidth={w} fill="none" strokeLinecap="round" />
    </g>
  );
};
const Cesta: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Ovillo x={-12} y={-44} r={16} c={C.franja} rot={20} />
    <Ovillo x={14} y={-46} r={15} c={P.amarillo} rot={-30} />
    <path d="M -40 -40 L 40 -40 L 32 0 L -32 0 Z" fill={C.madera} {...L} />
    {[-30, -20, -10].map((yy) => <path key={yy} d={`M ${-37 + (yy + 40) * 0.2} ${yy} L ${37 - (yy + 40) * 0.2} ${yy}`} stroke={C.maderaOsc} strokeWidth={3} />)}
    <rect x={-44} y={-46} width={88} height={10} rx={5} fill={C.maderaOsc} stroke={INK} strokeWidth={4} />
  </g>
);

// ================= la protagonista: Sara, anciana sentada tejiendo =================
const Sara: React.FC<{ x: number; y: number; s?: number; t: number; largo?: number; teje?: number; mira?: number; cierra?: boolean; boca?: "sonrisa" | "o"; nudo?: number; alza?: number; giro?: number }> = ({ x, y, s = 1, t, largo = 0.5, teje = 1, mira = 0, cierra = false, boca = "sonrisa", nudo = 0, alza = 0, giro = 0 }) => {
  const a = osc(t, 2.4) * teje, b = osc(t, 2.4, 0.25) * teje;
  const hl: Pt = { x: -28 - a * 3, y: -98 + b * 3 };
  const hr: Pt = { x: 30 + a * 8, y: -100 - b * 6 };
  const H = 26 + largo * 62;
  const p1: Pt = { x: hl.x + 4, y: hl.y - 4 }, p2: Pt = { x: hl.x + 34, y: hl.y - 34 };
  const ex = mira * 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={0} y={0} w={150} />
      <rect x={-150} y={-12} width={300} height={22} rx={6} fill={C.alfombra} {...L} />
      {[-110, -55, 0, 55, 110].map((xx) => <path key={xx} d={`M ${xx - 10} -1 L ${xx} -7 L ${xx + 10} -1 L ${xx} 5 Z`} fill={P.amarillo} />)}
      <Cesta x={-122} y={-10} s={0.9} />
      <ellipse cx={0} cy={-24} rx={104} ry={22} fill={C.cojin} {...L} />
      <path d="M -92 -26 Q -100 -96 -56 -112 L 56 -112 Q 100 -96 92 -26 Q 0 -12 -92 -26 Z" fill={C.ropa} {...L} />
      <path d="M -40 -100 Q -30 -62 -46 -30 M 36 -100 Q 44 -60 30 -28" stroke={C.ropaOsc} strokeWidth={4} fill="none" strokeLinecap="round" />
      <ellipse cx={-34} cy={-20} rx={18} ry={9} fill={C.maderaOsc} {...L} strokeWidth={4} />
      <ellipse cx={34} cy={-20} rx={18} ry={9} fill={C.maderaOsc} {...L} strokeWidth={4} />
      <Ovillo x={118} y={-22} r={18} rot={t * 40 * teje} />
      <g transform={`translate(0 ${-alza})`}>
        {/* cuerpo */}
        <path d="M -52 -104 Q -60 -165 -36 -178 Q 0 -186 36 -178 Q 60 -165 52 -104 Z" fill={C.ropa} {...L} />
        <path d="M 0 -176 L 0 -126" stroke={C.ropaOsc} strokeWidth={4} />
        <rect x={-54} y={-122} width={108} height={14} rx={6} fill={C.faja} {...L} strokeWidth={4} />
        {/* cabeza con velo */}
        <g transform={`rotate(${giro} 0 -200)`}>
          <path d="M -46 -205 Q -56 -266 0 -268 Q 56 -266 46 -205 L 66 -152 Q 0 -168 -66 -152 Z" fill={C.velo} {...L} />
          <circle cx={0} cy={-212} r={36} fill={C.piel} {...L} />
          <path d="M -34 -222 Q -20 -236 0 -233 Q 20 -236 34 -222 Q 18 -227 0 -225 Q -18 -227 -34 -222 Z" fill={C.pelo} stroke={INK} strokeWidth={3} />
          <path d="M -42 -215 Q -44 -258 0 -258 Q 44 -258 42 -215 Q 36 -240 0 -242 Q -36 -240 -42 -215 Z" fill={C.velo} {...L} strokeWidth={4} />
          {[-13, 13].map((ox) => {
            const cx = ox + ex, cy = -210;
            return (
              <g key={ox}>
                <path d={`M ${cx - 8} ${cy - 12} Q ${cx} ${cy - 17} ${cx + 8} ${cy - 12}`} stroke={C.ceja} strokeWidth={5} fill="none" strokeLinecap="round" />
                {cierra
                  ? <path d={`M ${cx - 6} ${cy - 1} Q ${cx} ${cy + 4} ${cx + 6} ${cy - 1}`} stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
                  : <g><ellipse cx={cx} cy={cy} rx={4.5} ry={5.5} fill={INK} /><circle cx={cx + 1.5} cy={cy - 2} r={1.6} fill="#FFFFFF" /></g>}
              </g>
            );
          })}
          <path d="M -27 -214 l -7 -3 M -27 -209 l -7 2 M 27 -214 l 7 -3 M 27 -209 l 7 2" stroke={C.pielOsc} strokeWidth={2.5} strokeLinecap="round" />
          <circle cx={-20} cy={-197} r={7} fill="#F08A7A" opacity={0.45} /><circle cx={20} cy={-197} r={7} fill="#F08A7A" opacity={0.45} />
          <path d={`M ${2 + ex * 0.8} -206 Q ${7 + ex * 0.8} -198 ${1 + ex * 0.8} -196`} stroke={C.pielOsc} strokeWidth={3} fill="none" strokeLinecap="round" />
          {boca === "o"
            ? <ellipse cx={ex * 0.6} cy={-186} rx={5} ry={6} fill="#7A1F2B" stroke={INK} strokeWidth={2.5} />
            : <path d="M -9 -188 Q 0 -181 9 -188" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />}
          <path d="M -6 -178 Q 0 -176 6 -178" stroke={C.pielOsc} strokeWidth={2} fill="none" strokeLinecap="round" />
        </g>
        {/* brazos */}
        <path d={`M -42 -166 Q -78 -118 ${hl.x} ${hl.y}`} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d={`M -42 -166 Q -78 -118 ${hl.x} ${hl.y}`} stroke={C.ropa} strokeWidth={17} fill="none" strokeLinecap="round" />
        <path d={`M 42 -166 Q 78 -118 ${hr.x} ${hr.y}`} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d={`M 42 -166 Q 78 -118 ${hr.x} ${hr.y}`} stroke={C.ropa} strokeWidth={17} fill="none" strokeLinecap="round" />
        {/* tela de lana fina colgando de la aguja izquierda */}
        <path d={`M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p2.x + 3} ${p2.y + H} L ${p1.x - 3} ${p1.y + H} Z`} fill={C.lana} {...L} strokeWidth={4} />
        {Array.from({ length: 3 }, (_, c) => {
          const u = (c + 0.5) / 3, cx = lerp(p1.x, p2.x, u), cy0 = lerp(p1.y, p2.y, u);
          return Array.from({ length: 8 }, (_, r) => {
            const cy = cy0 + 9 + r * 10;
            if (cy > cy0 + H - 16) return null;
            return <path key={`${c}-${r}`} d={`M ${cx - 4} ${cy - 3} L ${cx} ${cy + 2} L ${cx + 4} ${cy - 3}`} stroke={C.lanaOsc} strokeWidth={2.5} fill="none" strokeLinecap="round" />;
          });
        })}
        <path d={`M ${p1.x - 1} ${p1.y + H - 9} L ${p2.x + 2} ${p2.y + H - 9}`} stroke={C.franja} strokeWidth={5} />
        {/* agujas y manos */}
        <Aguja a={{ x: hl.x - 16, y: hl.y + 16 }} b={{ x: hl.x + 52, y: hl.y - 52 }} w={5} />
        <Aguja a={{ x: hr.x + 16, y: hr.y + 14 }} b={{ x: hr.x - 54, y: hr.y - 46 }} w={5} />
        <circle cx={hl.x} cy={hl.y} r={12} fill={C.piel} {...L} strokeWidth={4} />
        <circle cx={hr.x} cy={hr.y} r={12} fill={C.piel} {...L} strokeWidth={4} />
        <path d={`M ${hr.x} ${hr.y} Q 100 ${hr.y - 10} 112 ${-34 + alza}`} stroke={C.lanaOsc} strokeWidth={3} fill="none" strokeLinecap="round" />
        {nudo > 0 && (
          <g transform={`translate(${hr.x + 6} ${hr.y - 8}) scale(${nudo})`}>
            <path d="M -10 0 C -14 -14 8 -16 8 -4 S -8 10 -12 -2 S 4 -18 12 -8 S 6 12 -4 8" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
            <path d="M -10 0 C -14 -14 8 -16 8 -4 S -8 10 -12 -2 S 4 -18 12 -8 S 6 12 -4 8" stroke={C.lana} strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        )}
      </g>
    </g>
  );
};

// ================= primer plano: sus manos tejiendo =================
const Mano: React.FC<{ x: number; y: number; rot: number; espejo?: boolean; brazo?: number; parte: "atras" | "delante" }> = ({ x, y, rot, espejo = false, brazo = 70, parte }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${espejo ? -1 : 1} 1)`}>
    {parte === "atras" ? (
      <g>
        <g transform={`rotate(${brazo})`}>
          <path d="M -56 24 L -72 170 L 72 170 L 56 24 Z" fill={C.ropa} {...L} strokeWidth={6} />
          <path d="M -60 40 Q 0 58 60 40" stroke={C.ropaOsc} strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
        <ellipse cx={0} cy={0} rx={58} ry={46} fill={C.piel} {...L} strokeWidth={6} />
        <circle cx={-18} cy={14} r={5} fill={C.pielOsc} opacity={0.5} />
        <circle cx={12} cy={22} r={4} fill={C.pielOsc} opacity={0.5} />
      </g>
    ) : (
      <g>
        {[0, 1, 2, 3].map((i) => {
          const fx = -36 + i * 24, fy = -34 + Math.abs(i - 1.5) * 4;
          return (
            <g key={i}>
              <ellipse cx={fx} cy={fy} rx={14} ry={20} fill={C.piel} {...L} strokeWidth={5} />
              <path d={`M ${fx - 7} ${fy - 9} Q ${fx} ${fy - 15} ${fx + 7} ${fy - 9} Z`} fill="#F7E2D0" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
              <path d={`M ${fx - 7} ${fy + 5} Q ${fx} ${fy + 10} ${fx + 7} ${fy + 5}`} stroke={C.pielOsc} strokeWidth={3} fill="none" strokeLinecap="round" />
            </g>
          );
        })}
        <ellipse cx={54} cy={-14} rx={15} ry={26} fill={C.piel} {...L} strokeWidth={5} transform="rotate(-35 54 -14)" />
      </g>
    )}
  </g>
);
const FondoCerca: React.FC<{ t: number; solY: number }> = ({ t, solY }) => (
  <g>
    <Desierto t={t} solY={solY} solX={790} solR={85} hor={300} />
    <Palmera x={60} y={330} s={1.2} t={t} />
    <path d="M -300 760 Q -80 340 480 335 Q 1040 340 1260 760 Z" fill={C.ropa} {...L} strokeWidth={7} />
    <path d="M 150 520 Q 260 450 300 600 M 820 470 Q 730 450 720 620 M 470 350 Q 500 420 450 480" stroke={C.ropaOsc} strokeWidth={7} fill="none" strokeLinecap="round" />
  </g>
);
const ManosCerca: React.FC<{ t: number; nudo?: number; largo?: number; ang?: number; teje?: number; tiembla?: number; golpe?: number }> = ({ t, nudo = 0, largo = 0.6, ang = 0, teje = 0, tiembla = 0, golpe = 0 }) => {
  const tx = osc(t, 7) * 3 * tiembla, ty = osc(t, 6, 0.3) * 2 * tiembla;
  const mv = osc(t, 2.4) * teje;
  const A: Pt = { x: 230 + tx, y: 450 + ty + mv * 5 }, B: Pt = { x: 650 + tx, y: 160 + ty + mv * 5 };
  const gL: Pt = { x: lerp(A.x, B.x, 0.2), y: lerp(A.y, B.y, 0.2) };
  const gR: Pt = { x: 680 + tx, y: 410 + ty };
  const giro = ang + mv * 7;
  const Cc = rotar({ x: 740 + tx, y: 450 + ty }, gR, giro), D = rotar({ x: 330 + tx, y: 170 + ty }, gR, giro);
  const rotL = grados(A, B), rotR = grados(D, Cc);
  const cL = centro(gL, rotL), cR = centro(gR, rotR);
  const H = 140 + largo * 70;
  const p1: Pt = { x: lerp(A.x, B.x, 0.3), y: lerp(A.y, B.y, 0.3) }, p2: Pt = { x: lerp(A.x, B.x, 0.58), y: lerp(A.y, B.y, 0.58) };
  const X = cruce(A, B, Cc, D);
  const dedo = rotar({ x: cR.x, y: cR.y - 56 }, cR, rotR);
  const punta: Pt = { x: lerp(Cc.x, D.x, 0.55), y: lerp(Cc.y, D.y, 0.55) };
  const nc = rotar({ x: cR.x, y: cR.y - 32 }, cR, rotR);
  const ov: Pt = { x: 850, y: 500 };
  const tela = `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p2.x + 6} ${p2.y + H} L ${p1.x - 6} ${p1.y + H} Z`;
  const enredo = "M 0 0 C 30 -40 70 -10 40 20 S -20 30 0 -10 S 70 -40 60 10 S 10 40 -10 10";
  return (
    <g>
      {/* hilo del ovillo al dedo */}
      <path d={`M ${ov.x - 30} ${ov.y - 30} Q ${ov.x - 40} ${dedo.y - 20} ${dedo.x} ${dedo.y}`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d={`M ${ov.x - 30} ${ov.y - 30} Q ${ov.x - 40} ${dedo.y - 20} ${dedo.x} ${dedo.y}`} stroke={C.lana} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Ovillo x={ov.x} y={ov.y} r={50} rot={10 + t * 60 * teje} />
      {/* tela fina */}
      <path d={tela} fill={C.lana} />
      {Array.from({ length: 6 }, (_, c) => {
        const u = (c + 0.5) / 6, cx = lerp(p1.x, p2.x, u), cy0 = lerp(p1.y, p2.y, u);
        return Array.from({ length: 12 }, (_, r) => {
          const cy = cy0 + 18 + r * 17;
          if (cy > cy0 + H - 52) return null;
          return <path key={`${c}-${r}`} d={`M ${cx - 7} ${cy - 5} L ${cx} ${cy + 4} L ${cx + 7} ${cy - 5}`} stroke={C.lanaOsc} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
        });
      })}
      <path d={`M ${p1.x - 5} ${p1.y + H - 38} L ${p2.x + 5} ${p2.y + H - 38}`} stroke={C.franja} strokeWidth={10} />
      <path d={`M ${p1.x - 5} ${p1.y + H - 20} L ${p2.x + 5} ${p2.y + H - 20}`} stroke={P.amarillo} strokeWidth={7} />
      <path d={tela} fill="none" {...L} strokeWidth={6} />
      {Array.from({ length: 9 }, (_, i) => {
        const u = (i + 0.5) / 9, fx = lerp(p1.x - 6, p2.x + 6, u), fy = lerp(p1.y, p2.y, u) + H;
        return <path key={i} d={`M ${fx} ${fy} L ${fx + osc(t, 1, i * 0.1) * 3} ${fy + 18}`} stroke={C.lanaOsc} strokeWidth={5} strokeLinecap="round" />;
      })}
      {/* manos (palma), agujas, puntos sobre la aguja y dedos encima */}
      <Mano x={cL.x} y={cL.y} rot={rotL} parte="atras" />
      <Mano x={cR.x} y={cR.y} rot={rotR} espejo parte="atras" />
      <Aguja a={A} b={B} w={12} />
      <Aguja a={Cc} b={D} w={12} />
      {Array.from({ length: 7 }, (_, i) => {
        const u = lerp(0.31, 0.57, i / 6), cx = lerp(A.x, B.x, u), cy = lerp(A.y, B.y, u);
        return (
          <g key={i} transform={`translate(${cx} ${cy}) rotate(${rotL})`}>
            <ellipse cx={0} cy={2} rx={9} ry={14} fill="none" stroke={INK} strokeWidth={10} />
            <ellipse cx={0} cy={2} rx={9} ry={14} fill="none" stroke={C.lana} strokeWidth={5} />
          </g>
        );
      })}
      <path d={`M ${dedo.x} ${dedo.y} Q ${(dedo.x + punta.x) / 2} ${Math.min(dedo.y, punta.y) - 30} ${punta.x} ${punta.y}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d={`M ${dedo.x} ${dedo.y} Q ${(dedo.x + punta.x) / 2} ${Math.min(dedo.y, punta.y) - 30} ${punta.x} ${punta.y}`} stroke={C.lana} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Mano x={cL.x} y={cL.y} rot={rotL} parte="delante" />
      <Mano x={cR.x} y={cR.y} rot={rotR} espejo parte="delante" />
      {/* el hilo se enreda entre los dedos */}
      {nudo > 0.01 && (
        <g>
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${nc.x} ${nc.y}) rotate(${rotR + (i ? 14 : -10)})`}>
              <path d={ELIPSE(66 - i * 8, 18 + i * 6)} pathLength={1} strokeDasharray={`${nudo} 1`} stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
              <path d={ELIPSE(66 - i * 8, 18 + i * 6)} pathLength={1} strokeDasharray={`${nudo} 1`} stroke={C.lana} strokeWidth={6} fill="none" strokeLinecap="round" />
            </g>
          ))}
          <g transform={`translate(${nc.x - 80} ${nc.y - 40}) scale(${nudo})`}>
            <path d={enredo} stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
            <path d={enredo} stroke={C.lana} strokeWidth={6} fill="none" strokeLinecap="round" />
          </g>
        </g>
      )}
      {/* choque de las agujas */}
      {golpe > 0 && (
        <g opacity={golpe}>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2 + 0.2, r0 = 26, r1 = 50 + (1 - golpe) * 30;
            const x1 = X.x + Math.cos(a) * r0, y1 = X.y + Math.sin(a) * r0, x2 = X.x + Math.cos(a) * r1, y2 = X.y + Math.sin(a) * r1;
            return (
              <g key={i}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={11} strokeLinecap="round" />
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={P.amarillo} strokeWidth={6} strokeLinecap="round" />
              </g>
            );
          })}
          <circle cx={X.x} cy={X.y} r={14 + (1 - golpe) * 22} fill="none" stroke="#FFFFFF" strokeWidth={5} />
        </g>
      )}
    </g>
  );
};

// ================= 1. plano general: la anciana teje una tela muy fina =================
const T1: T = ({ t, d }) => {
  const largo = lerp(0.2, 0.6, k(t, 0, d));
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 475, y: 400, z: 1.45 }}>
      <Desierto t={t} solY={lerp(205, 222, k(t, 0, d))} solX={650} />
      <Palmera x={40} y={445} s={0.8} t={t} fase={0.4} />
      <Tienda x={250} y={470} s={0.95} t={t} />
      <Palmera x={880} y={455} s={1.1} t={t} />
      <Camello x={740} y={505} s={0.6} t={t} />
      <Sara x={480} y={560} s={1.05} t={t} largo={largo} teje={1} />
      {t > 1.1 && <Brillos t={t} x={470} y={470} r={45} n={4} />}
    </Camara>
  );
};

// ================= 2. acercamiento: el hilo se enreda entre sus dedos =================
const T2: T = ({ t, d }) => {
  const nudo = io(k(t, 0.45, 1.3));
  const teje = 1 - k(t, 0.35, 0.7);
  const tiembla = k(t, 0.5, 0.8) * (1 - k(t, 1.5, d));
  return (
    <Camara t={t} d={d} de={{ x: 470, y: 320, z: 1.0 }} a={{ x: 600, y: 300, z: 1.3 }}>
      <FondoCerca t={t + 2} solY={190} />
      <ManosCerca t={t + 2} nudo={nudo} largo={0.6} teje={teje} tiembla={tiembla} />
      <Signos t={t} x={700} y={210} n={3} r={80} desde={1.0} />
      <Onoma t={t} cuando={0.85} texto="¡UY!" x={820} y={140} size={60} rot={8} />
    </Camara>
  );
};

// ================= 3. ella suspira mirando el atardecer =================
const T3: T = ({ t, d }) => {
  const alza = Math.sin(k(t, 0.3, 1.5) * Math.PI) * 8;
  const sx = 280, sy = 560, ss = 1.3;
  const mx = sx + 8 * ss, my = sy + (-186 - alza) * ss;
  return (
    <Camara t={t} d={d} de={{ x: 300, y: 290, z: 1.8 }} a={{ x: 520, y: 300, z: 1.05 }}>
      <Desierto t={t + 4} solY={lerp(300, 372, io(k(t, 0, d)))} solX={700} solR={78} />
      <Tienda x={40} y={470} s={0.9} t={t} />
      <Palmera x={890} y={455} s={1.05} t={t} />
      <Camello x={600} y={505} s={0.55} t={t} />
      <Sara x={sx} y={sy} s={ss} t={t} largo={0.65} teje={0} mira={1} giro={7} cierra={t > 0.6 && t < 1.35} boca={t > 0.55 && t < 1.45 ? "o" : "sonrisa"} nudo={0.7} alza={alza} />
      {[0, 1, 2].map((i) => {
        const p = k(t, 0.6 + i * 0.18, 1.5 + i * 0.18);
        if (p <= 0 || p >= 1) return null;
        const bx = mx + 10 + p * 120 + i * 10, by = my - p * 50 + osc(p, 1, i * 0.3) * 6;
        return <path key={i} d={`M ${bx} ${by} q 10 -12 20 0 q 10 12 20 0`} stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={1 - p} />;
      })}
    </Camara>
  );
};

// ================= 4. detalle: las agujas chocan ¡tic, tac! =================
const T4: T = ({ t, d }) => {
  const ang = -14 * Math.abs(Math.sin((Math.PI * (t - 0.35)) / 0.8));
  const golpe = Math.max(...[0.35, 1.15].map((c) => (t >= c ? 1 - k(t, c, c + 0.3) : 0)));
  const s1 = sacude(t, 0.35, 6, 0.25), s2 = sacude(t, 1.15, 6, 0.25);
  return (
    <g>
      <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1.1 }} a={{ x: 485, y: 285, z: 1.45 }} sac={[s1[0] + s2[0], s1[1] + s2[1]]}>
        <FondoCerca t={t + 6} solY={lerp(235, 255, k(t, 0, d))} />
        <ManosCerca t={t + 6} largo={lerp(0.7, 0.8, k(t, 0, d))} ang={ang} golpe={golpe} />
        <Onoma t={t} cuando={0.35} texto="¡TIC!" x={310} y={150} size={60} rot={-10} />
        <Onoma t={t} cuando={1.15} texto="¡TAC!" x={670} y={140} size={60} rot={8} />
      </Camara>
      <Vineta fuerza={0.3} />
    </g>
  );
};

export const TOMAS: React.FC<{ t: number; d: number }>[] = [T1, T2, T3, T4];

/** sonidos de las tomas: toma = 0..3, t = segundos dentro de la toma */
export const SFX = [
  { s: "click", toma: 0, t: 0.5, v: 0.5 }, { s: "click", toma: 0, t: 1.3, v: 0.5 },
  { s: "boing", toma: 1, t: 0.85, v: 0.7 },
  { s: "whoosh", toma: 2, t: 0.6, v: 0.5 }, { s: "chirp", toma: 2, t: 1.2, v: 0.6 },
  { s: "click", toma: 3, t: 0.35 }, { s: "click", toma: 3, t: 1.15 },
];
