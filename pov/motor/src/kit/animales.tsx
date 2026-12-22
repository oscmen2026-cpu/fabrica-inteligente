// Animales en estilo stickman: contorno negro grueso, ojos blancos grandes y movimiento propio.
// Todos: pies (o base) en (x, y), t = segundos, s = escala, flip = mira a la izquierda.
// paso (0..1 que avanza) hace caminar; sin paso se quedan en su lugar haciendo algo (colita, respirar, aletear).
import React from "react";

const N = "#151515";
const B = "#FFFFFF";
type P = { x: number; y: number; t: number; s?: number; flip?: boolean; paso?: number | null; col?: string; feliz?: boolean };

const parpadea = (t: number, d = 0) => ((t + d) % 3.3) < 0.12;
/** ojo blanco grande con pupila (o cerrado si parpadea) */
const Ojo: React.FC<{ x: number; y: number; r?: number; t: number; d?: number; mira?: number }> = ({ x, y, r = 14, t, d = 0, mira = 1 }) =>
  parpadea(t, d) ? <path d={`M ${x - r} ${y} L ${x + r} ${y}`} stroke={N} strokeWidth={5} strokeLinecap="round" />
    : <g><ellipse cx={x} cy={y} rx={r} ry={r * 1.2} fill={B} stroke={N} strokeWidth={4} /><circle cx={x + mira * r * 0.3} cy={y + 2} r={r * 0.48} fill={N} /><circle cx={x + mira * r * 0.3 + 3} cy={y - 3} r={r * 0.18} fill={B} /></g>;
const Sombra: React.FC<{ w: number }> = ({ w }) => <ellipse cx={0} cy={4} rx={w} ry={w * 0.16} fill="#000" opacity={0.16} />;
const marco = (p: P, hijos: React.ReactNode) => {
  const s = p.s ?? 1, rb = p.paso == null ? 0 : Math.abs(Math.sin(p.paso * Math.PI * 2)) * 6;
  return <g transform={`translate(${p.x} ${p.y - rb}) scale(${p.flip ? -s : s} ${s})`}>{hijos}</g>;
};
const pata = (paso: number | null | undefined, dx: number, fase: number, h: number, col: string, w = 16) => (
  <g key={dx} transform={`translate(${dx} ${-h}) rotate(${paso == null ? 0 : Math.sin(paso * Math.PI * 2 + fase) * 20})`}>
    <rect x={-w / 2} y={0} width={w} height={h} rx={w / 2} fill={col} stroke={N} strokeWidth={4} />
  </g>
);

/** Gato: mueve la cola, parpadea; sentado si no camina */
export const Gato: React.FC<P> = (p) => {
  const c = p.col ?? "#F29E4C", t = p.t, cam = p.paso != null;
  return marco(p, <g>
    <Sombra w={60} />
    {cam ? <>{pata(p.paso, -30, 0, 40, c)}{pata(p.paso, -14, Math.PI, 40, c)}{pata(p.paso, 22, Math.PI, 40, c)}{pata(p.paso, 38, 0, 40, c)}</> : <><ellipse cx={-26} cy={-10} rx={22} ry={12} fill={c} stroke={N} strokeWidth={4} /><ellipse cx={26} cy={-10} rx={16} ry={10} fill={c} stroke={N} strokeWidth={4} /></>}
    <path d={`M -44 ${cam ? -62 : -30} q -40 -10 -36 ${-50 + Math.sin(t * 3) * 16}`} stroke={N} strokeWidth={16} fill="none" strokeLinecap="round" />
    <path d={`M -44 ${cam ? -62 : -30} q -40 -10 -36 ${-50 + Math.sin(t * 3) * 16}`} stroke={c} strokeWidth={9} fill="none" strokeLinecap="round" />
    {cam ? <ellipse cx={0} cy={-66} rx={54} ry={28} fill={c} stroke={N} strokeWidth={5} /> : <ellipse cx={0} cy={-52} rx={40} ry={44} fill={c} stroke={N} strokeWidth={5} />}
    <g transform={`translate(${cam ? 50 : 8} ${cam ? -98 : -112}) rotate(${Math.sin(t * 1.3) * 4})`}>
      <path d="M -30 -18 L -26 -52 L -6 -28 Z M 30 -18 L 26 -52 L 6 -28 Z" fill={c} stroke={N} strokeWidth={4} strokeLinejoin="round" />
      <circle r={34} fill={c} stroke={N} strokeWidth={5} />
      <Ojo x={-12} y={-4} r={10} t={t} /><Ojo x={14} y={-4} r={10} t={t} />
      <path d="M -4 12 L 4 12 L 0 17 Z" fill="#E8707A" /><path d="M 0 17 q -6 8 -12 4 M 0 17 q 6 8 12 4" stroke={N} strokeWidth={3} fill="none" />
      <path d="M -40 10 L -22 12 M -40 18 L -22 16 M 40 10 L 22 12 M 40 18 L 22 16" stroke={N} strokeWidth={2.5} />
    </g>
  </g>);
};

/** Pájaro: vuela si vuela=true (aletea y sube/baja), si no, salta en el piso */
export const Pajaro: React.FC<P & { vuela?: boolean }> = (p) => {
  const c = p.col ?? "#4FA3E3", t = p.t, ala = Math.sin(t * (p.vuela ? 22 : 4)) * (p.vuela ? 40 : 8);
  const dy = p.vuela ? Math.sin(t * 2) * 12 : -Math.abs(Math.sin(t * 3)) * 6;
  return marco(p, <g transform={`translate(0 ${dy})`}>
    {!p.vuela && <><Sombra w={24} /><path d="M -6 -20 L -6 0 M 6 -20 L 6 0" stroke="#F2A33A" strokeWidth={5} strokeLinecap="round" /></>}
    <path d="M -34 -40 L -56 -50 L -52 -30 Z" fill={c} stroke={N} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={0} cy={-40} rx={34} ry={24} fill={c} stroke={N} strokeWidth={5} />
    <path d={`M -10 -44 q 10 ${-ala} 28 ${-ala * 0.6 - 4} q -6 18 -28 8 Z`} fill={c} stroke={N} strokeWidth={4} />
    <circle cx={26} cy={-62} r={20} fill={c} stroke={N} strokeWidth={5} />
    <path d="M 42 -64 L 60 -58 L 42 -54 Z" fill="#F2A33A" stroke={N} strokeWidth={3} strokeLinejoin="round" />
    <Ojo x={30} y={-66} r={7} t={t} d={1} />
  </g>);
};

/** Gallina: picotea el suelo cada rato */
export const Gallina: React.FC<P> = (p) => {
  const c = p.col ?? "#FFFFFF", t = p.t, pica = p.paso == null ? Math.max(0, Math.sin(t * 2.2)) ** 6 : 0;
  return marco(p, <g>
    <Sombra w={40} />
    <path d="M -10 -30 L -12 0 M 10 -30 L 12 0 M -12 0 l -10 4 M 12 0 l 10 4" stroke="#F2A33A" strokeWidth={6} strokeLinecap="round" />
    <path d="M -40 -64 Q -62 -96 -46 -100 Q -40 -80 -30 -72 Z" fill={c} stroke={N} strokeWidth={4} />
    <ellipse cx={0} cy={-56} rx={42} ry={32} fill={c} stroke={N} strokeWidth={5} />
    <path d="M -14 -58 q 20 -14 34 2 q -14 14 -34 -2 Z" fill="#EDEDED" stroke={N} strokeWidth={3} />
    <g transform={`rotate(${pica * 60} 26 -78)`}>
      <circle cx={30} cy={-92} r={20} fill={c} stroke={N} strokeWidth={5} />
      <path d="M 22 -110 q 4 -14 10 -2 q 4 -12 10 0 q 4 -10 6 4 Z" fill="#E33D3D" stroke={N} strokeWidth={3} />
      <path d="M 46 -92 L 62 -86 L 46 -80 Z" fill="#F2A33A" stroke={N} strokeWidth={3} />
      <path d="M 44 -80 q 4 10 -2 14 q -6 -4 2 -14" fill="#E33D3D" />
      <Ojo x={34} y={-96} r={7} t={t} d={2} />
    </g>
  </g>);
};

/** Vaca: rumia (mueve la boca) y mueve la cola */
export const Vaca: React.FC<P> = (p) => {
  const t = p.t, c = p.col ?? "#FFFFFF";
  return marco(p, <g>
    <Sombra w={110} />
    {pata(p.paso, -66, 0, 70, c, 22)}{pata(p.paso, -40, Math.PI, 70, c, 22)}{pata(p.paso, 40, Math.PI, 70, c, 22)}{pata(p.paso, 66, 0, 70, c, 22)}
    <path d={`M -96 -120 q -20 30 ${-10 + Math.sin(t * 2) * 10} 70`} stroke={N} strokeWidth={6} fill="none" strokeLinecap="round" />
    <rect x={-104} y={-160} width={200} height={100} rx={46} fill={c} stroke={N} strokeWidth={6} />
    <path d="M -70 -150 q 30 -6 34 24 q -20 20 -40 0 Z M 20 -100 q 24 -10 40 10 q -10 26 -36 10 Z" fill={N} />
    <ellipse cx={0} cy={-62} rx={22} ry={14} fill="#F4A6B8" stroke={N} strokeWidth={4} />
    <g transform="translate(110 -150)">
      <path d="M -30 -40 q -20 -24 -4 -32 M 30 -40 q 20 -24 4 -32" stroke="#E8D9B0" strokeWidth={10} strokeLinecap="round" fill="none" />
      <ellipse cx={0} cy={-6} rx={46} ry={44} fill={c} stroke={N} strokeWidth={6} />
      <ellipse cx={-50} cy={-26} rx={20} ry={10} fill={c} stroke={N} strokeWidth={4} /><ellipse cx={50} cy={-26} rx={20} ry={10} fill={c} stroke={N} strokeWidth={4} />
      <ellipse cx={0} cy={22 + Math.sin(t * 5) * 2} rx={38} ry={22} fill="#F4A6B8" stroke={N} strokeWidth={5} />
      <circle cx={-12} cy={22} r={5} fill={N} /><circle cx={12} cy={22} r={5} fill={N} />
      <Ojo x={-18} y={-16} r={11} t={t} /><Ojo x={18} y={-16} r={11} t={t} />
    </g>
  </g>);
};

/** Cerdito */
export const Cerdo: React.FC<P> = (p) => {
  const t = p.t, c = p.col ?? "#F7A9C0";
  return marco(p, <g>
    <Sombra w={70} />
    {pata(p.paso, -40, 0, 34, c, 18)}{pata(p.paso, -18, Math.PI, 34, c, 18)}{pata(p.paso, 26, Math.PI, 34, c, 18)}{pata(p.paso, 46, 0, 34, c, 18)}
    <path d={`M -70 -66 q -18 ${-6 + Math.sin(t * 6) * 4} -14 -18 q 10 4 2 12`} stroke={N} strokeWidth={4} fill="none" />
    <ellipse cx={0} cy={-62} rx={72} ry={42} fill={c} stroke={N} strokeWidth={5} />
    <g transform="translate(70 -76)">
      <path d="M -24 -30 L -30 -54 L -6 -40 Z M 16 -34 L 20 -58 L 30 -32 Z" fill={c} stroke={N} strokeWidth={4} />
      <circle r={34} fill={c} stroke={N} strokeWidth={5} />
      <ellipse cx={24} cy={8} rx={16} ry={13} fill="#F08AA8" stroke={N} strokeWidth={4} /><circle cx={19} cy={8} r={3} fill={N} /><circle cx={29} cy={8} r={3} fill={N} />
      <Ojo x={-6} y={-10} r={9} t={t} /><Ojo x={14} y={-14} r={8} t={t} />
    </g>
  </g>);
};

/** Caballo (también sirve de burro con col="#8C8C8C" y orejas=largas) */
export const Caballo: React.FC<P & { orejas?: "cortas" | "largas"; crin?: string }> = (p) => {
  const t = p.t, c = p.col ?? "#A0663A", crin = p.crin ?? "#3A2416", lar = p.orejas === "largas";
  return marco(p, <g>
    <Sombra w={110} />
    {pata(p.paso, -62, 0, 100, c, 20)}{pata(p.paso, -40, Math.PI, 100, c, 20)}{pata(p.paso, 44, Math.PI, 100, c, 20)}{pata(p.paso, 66, 0, 100, c, 20)}
    <path d={`M -96 -160 q -30 20 ${-22 + Math.sin(t * 2.4) * 10} 80`} stroke={crin} strokeWidth={18} fill="none" strokeLinecap="round" />
    <rect x={-100} y={-190} width={190} height={92} rx={44} fill={c} stroke={N} strokeWidth={6} />
    <g transform={`translate(80 -180) rotate(${-30 + Math.sin(t * 1.2) * 3})`}>
      <rect x={-20} y={-110} width={56} height={120} rx={26} fill={c} stroke={N} strokeWidth={6} />
      <path d="M -20 -100 q -16 40 -4 100" stroke={crin} strokeWidth={14} fill="none" strokeLinecap="round" />
    </g>
    <g transform="translate(150 -268) rotate(30)">
      <path d={lar ? "M -14 -34 L -20 -96 L 2 -40 Z M 10 -34 L 14 -96 L 26 -36 Z" : "M -14 -34 L -16 -64 L 2 -40 Z M 10 -34 L 14 -62 L 24 -36 Z"} fill={c} stroke={N} strokeWidth={4} />
      <rect x={-34} y={-40} width={70} height={110} rx={32} fill={c} stroke={N} strokeWidth={6} />
      <ellipse cx={2} cy={50} rx={32} ry={22} fill="#D9A27A" stroke={N} strokeWidth={4} />
      <circle cx={-8} cy={52} r={4} fill={N} /><circle cx={12} cy={52} r={4} fill={N} />
      <Ojo x={-10} y={-6} r={10} t={t} /><Ojo x={16} y={-6} r={10} t={t} />
    </g>
  </g>);
};

/** Conejo: brinca */
export const Conejo: React.FC<P> = (p) => {
  const t = p.t, c = p.col ?? "#EDEDED", br = p.paso == null ? 0 : Math.abs(Math.sin(p.paso * Math.PI * 2)) * 30;
  return marco(p, <g>
    <Sombra w={40} />
    <g transform={`translate(0 ${-br})`}>
      <ellipse cx={-20} cy={-10} rx={26} ry={12} fill={c} stroke={N} strokeWidth={4} />
      <circle cx={-44} cy={-40} r={14} fill={B} stroke={N} strokeWidth={4} />
      <ellipse cx={0} cy={-46} rx={36} ry={38} fill={c} stroke={N} strokeWidth={5} />
      <g transform={`translate(18 -96) rotate(${Math.sin(t * 2) * 5})`}>
        <ellipse cx={-14} cy={-50} rx={11} ry={36} fill={c} stroke={N} strokeWidth={4} /><ellipse cx={-14} cy={-50} rx={5} ry={26} fill="#F4A6B8" />
        <ellipse cx={12} cy={-52} rx={11} ry={36} fill={c} stroke={N} strokeWidth={4} /><ellipse cx={12} cy={-52} rx={5} ry={26} fill="#F4A6B8" />
        <circle r={30} fill={c} stroke={N} strokeWidth={5} />
        <Ojo x={-10} y={-4} r={8} t={t} /><Ojo x={12} y={-4} r={8} t={t} />
        <path d="M -3 10 L 5 10 L 1 15 Z" fill="#E8707A" /><path d="M -5 20 L -5 26 M 7 20 L 7 26" stroke={N} strokeWidth={3} />
      </g>
    </g>
  </g>);
};

/** Pato */
export const Pato: React.FC<P> = (p) => {
  const t = p.t, c = p.col ?? "#FFE066";
  return marco(p, <g>
    <Sombra w={36} />
    {pata(p.paso, -8, 0, 22, "#F2A33A", 8)}{pata(p.paso, 10, Math.PI, 22, "#F2A33A", 8)}
    <path d="M -40 -46 L -58 -60 L -50 -38 Z" fill={c} stroke={N} strokeWidth={4} />
    <ellipse cx={0} cy={-42} rx={42} ry={26} fill={c} stroke={N} strokeWidth={5} />
    <path d={`M -12 -46 q 20 ${-8 - Math.sin(t * 3) * 4} 36 0 q -18 14 -36 0 Z`} fill="#F2D24A" stroke={N} strokeWidth={3} />
    <circle cx={28} cy={-76} r={22} fill={c} stroke={N} strokeWidth={5} />
    <path d="M 44 -76 q 22 -2 24 6 q -10 10 -26 4 Z" fill="#F2A33A" stroke={N} strokeWidth={3} />
    <Ojo x={32} y={-82} r={8} t={t} d={0.7} />
  </g>);
};

/** Mariposa: revolotea en su lugar */
export const Mariposa: React.FC<P> = (p) => {
  const t = p.t, c = p.col ?? "#F06BA8", a = Math.abs(Math.sin(t * 14));
  return marco(p, <g transform={`translate(${Math.sin(t * 1.7) * 30} ${Math.sin(t * 2.3) * 20 - 60})`}>
    <g transform={`scale(${0.3 + a * 0.7} 1)`}>
      <ellipse cx={-22} cy={-10} rx={22} ry={18} fill={c} stroke={N} strokeWidth={3} /><ellipse cx={-18} cy={14} rx={14} ry={12} fill={c} stroke={N} strokeWidth={3} />
      <ellipse cx={22} cy={-10} rx={22} ry={18} fill={c} stroke={N} strokeWidth={3} /><ellipse cx={18} cy={14} rx={14} ry={12} fill={c} stroke={N} strokeWidth={3} />
    </g>
    <rect x={-4} y={-22} width={8} height={44} rx={4} fill={N} />
    <path d="M -2 -22 q -8 -14 -14 -14 M 2 -22 q 8 -14 14 -14" stroke={N} strokeWidth={2} fill="none" />
  </g>);
};

/** Pez dentro de su pecera (va sobre una mesa) */
export const Pecera: React.FC<P> = (p) => {
  const t = p.t, c = p.col ?? "#F28C28", px = Math.sin(t * 0.9) * 26;
  return marco(p, <g>
    <path d="M -70 -10 Q -90 -90 -50 -130 L 50 -130 Q 90 -90 70 -10 Z" fill="#BFE7FF" opacity={0.75} stroke={N} strokeWidth={5} />
    <path d="M -64 -100 L 64 -100" stroke="#7FC3EA" strokeWidth={4} />
    <g transform={`translate(${px} -60) scale(${Math.cos(t * 0.9) > 0 ? 1 : -1} 1)`}>
      <path d="M -22 0 L -40 -14 L -40 14 Z" fill={c} stroke={N} strokeWidth={3} />
      <ellipse cx={0} cy={0} rx={24} ry={16} fill={c} stroke={N} strokeWidth={4} />
      <Ojo x={10} y={-3} r={5} t={t} />
    </g>
    {[0, 1, 2].map((i) => <circle key={i} cx={px + 20} cy={-80 - ((t * 30 + i * 20) % 50)} r={4} fill="none" stroke={B} strokeWidth={2} />)}
  </g>);
};

/** Perrito stickman (el Perro de antes sigue existiendo en el kit) */
export const Perrito: React.FC<P> = (p) => {
  const t = p.t, c = p.col ?? "#C98A4A", feliz = p.feliz ?? true;
  return marco(p, <g>
    <Sombra w={64} />
    {pata(p.paso, -36, 0, 42, c)}{pata(p.paso, -18, Math.PI, 42, c)}{pata(p.paso, 24, Math.PI, 42, c)}{pata(p.paso, 42, 0, 42, c)}
    <path d={`M -52 -66 q -30 ${feliz ? -40 + Math.sin(t * 14) * 14 : 10} -36 -50`} stroke={N} strokeWidth={15} fill="none" strokeLinecap="round" />
    <path d={`M -52 -66 q -30 ${feliz ? -40 + Math.sin(t * 14) * 14 : 10} -36 -50`} stroke={c} strokeWidth={8} fill="none" strokeLinecap="round" />
    <ellipse cx={0} cy={-64} rx={60} ry={30} fill={c} stroke={N} strokeWidth={5} />
    <g transform="translate(56 -96)">
      <ellipse cx={-26} cy={-6} rx={14} ry={26} fill="#7A4A22" stroke={N} strokeWidth={4} transform="rotate(20 -26 -6)" />
      <circle r={34} fill={c} stroke={N} strokeWidth={5} />
      <ellipse cx={28} cy={8} rx={10} ry={7} fill={N} />
      <Ojo x={0} y={-8} r={10} t={t} /><Ojo x={20} y={-10} r={8} t={t} />
      {feliz && <path d={`M 10 18 q 6 ${12 + Math.sin(t * 12) * 4} 14 0`} fill="#E9707A" stroke={N} strokeWidth={3} />}
    </g>
  </g>);
};
