// Escenarios de Toño: la calle de Nueva York y la cafetería (con la cajera). Coordenadas del mundo 1080×1920.
import React from "react";
import { C } from "./util";

const O = C.ink;

// ---------- calle de Nueva York ----------
const EDIF: [number, number, number, string][] = [
  [-360, 210, 520, "#5F7FB8"], [-150, 180, 700, "#7290C6"], [40, 230, 430, "#5A77AE"], [280, 160, 820, "#6886BF"],
  [460, 220, 560, "#5470A8"], [700, 190, 640, "#7493CB"], [900, 240, 480, "#5B78B0"], [1160, 210, 720, "#6A88C2"], [1380, 200, 540, "#5774AC"],
];

export const Calle: React.FC<{ t: number }> = ({ t }) => {
  const taxi = ((t * 520) % 2600) - 700;
  return (
    <g>
      <defs>
        <linearGradient id="tnCielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4FA8EC" /><stop offset="1" stopColor="#BFE6FF" /></linearGradient>
      </defs>
      <rect x={-400} y={-200} width={1880} height={1500} fill="url(#tnCielo)" />
      <circle cx={880} cy={260} r={90} fill="#FFE98A" stroke={O} strokeWidth={8} />
      {/* skyline */}
      {EDIF.map(([x, w, h, col], i) => (
        <g key={i}>
          <rect x={x} y={1180 - h} width={w} height={h + 20} fill={col} stroke={O} strokeWidth={10} />
          {Array.from({ length: Math.floor(h / 90) }, (_, r) => [0, 1, 2].map((c) => (
            <rect key={`${r}${c}`} x={x + 24 + c * (w - 48) / 3} y={1180 - h + 34 + r * 90} width={(w - 48) / 3 - 18} height={44} fill={(r * 3 + c + i) % 4 ? "#D6ECFF" : "#FFE98A"} stroke={O} strokeWidth={4} />
          )))}
        </g>
      ))}
      {/* Empire State de juguete */}
      <g>
        <rect x={560} y={330} width={120} height={850} fill="#8EA6D2" stroke={O} strokeWidth={10} />
        <rect x={590} y={230} width={60} height={110} fill="#8EA6D2" stroke={O} strokeWidth={9} />
        <rect x={610} y={110} width={20} height={130} fill="#8EA6D2" stroke={O} strokeWidth={7} />
        {Array.from({ length: 9 }, (_, r) => <rect key={r} x={578} y={370 + r * 88} width={84} height={40} fill="#FFE98A" stroke={O} strokeWidth={4} />)}
      </g>
      {/* acera, calle y taxi */}
      <rect x={-400} y={1180} width={1880} height={110} fill="#4B4F5C" stroke={O} strokeWidth={10} />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-380 + i * 170} y={1228} width={90} height={14} fill={C.yellow} />)}
      <g transform={`translate(${taxi} 1150)`}>
        <rect x={-170} y={-70} width={340} height={90} rx={26} fill={C.yellow} stroke={O} strokeWidth={9} />
        <path d="M -100 -70 L -60 -130 L 70 -130 L 110 -70 Z" fill={C.yellow} stroke={O} strokeWidth={9} strokeLinejoin="round" />
        <path d="M -78 -74 L -50 -118 L 0 -118 L 0 -74 Z M 14 -74 L 14 -118 L 62 -118 L 88 -74 Z" fill="#BFE6FF" stroke={O} strokeWidth={5} />
        <rect x={-30} y={-158} width={60} height={28} rx={6} fill="#FFFFFF" stroke={O} strokeWidth={6} />
        <text x={0} y={-137} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={22} fill={O}>TAXI</text>
        <circle cx={-100} cy={24} r={36} fill="#26262C" stroke={O} strokeWidth={8} /><circle cx={100} cy={24} r={36} fill="#26262C" stroke={O} strokeWidth={8} />
      </g>
      <rect x={-400} y={1290} width={1880} height={700} fill="#D8D3C8" stroke={O} strokeWidth={10} />
      {Array.from({ length: 14 }, (_, i) => <line key={i} x1={-400 + i * 150} y1={1290} x2={-460 + i * 150} y2={1990} stroke="#B9B3A6" strokeWidth={6} />)}
      {/* farola */}
      <rect x={70} y={640} width={26} height={700} fill="#2B2F38" stroke={O} strokeWidth={7} />
      <path d="M 40 640 L 126 640 L 110 590 L 56 590 Z" fill="#2B2F38" stroke={O} strokeWidth={7} strokeLinejoin="round" />
      <circle cx={83} cy={656} r={18} fill="#FFE98A" stroke={O} strokeWidth={5} />
    </g>
  );
};

// ---------- cafetería ----------
export const Cafe: React.FC<{ t: number; luz?: number }> = ({ t, luz = 1 }) => (
  <g>
    <rect x={-400} y={-200} width={1880} height={1500} fill={C.brick} />
    {Array.from({ length: 24 }, (_, r) => (
      <g key={r}>
        <line x1={-400} y1={-200 + r * 64} x2={1480} y2={-200 + r * 64} stroke={C.brickLine} strokeWidth={6} />
        {Array.from({ length: 16 }, (_, c) => <line key={c} x1={-400 + c * 130 + (r % 2) * 65} y1={-200 + r * 64} x2={-400 + c * 130 + (r % 2) * 65} y2={-136 + r * 64} stroke={C.brickLine} strokeWidth={6} />)}
      </g>
    ))}
    {/* ventana con la ciudad */}
    <rect x={40} y={330} width={380} height={460} rx={14} fill="#BFE6FF" stroke={O} strokeWidth={14} />
    {[[70, 520, 90], [170, 420, 70], [250, 560, 110], [330, 470, 70]].map(([x, y, w], i) => <rect key={i} x={x} y={y} width={w} height={790 - y} fill="#7290C6" stroke={O} strokeWidth={5} />)}
    <line x1={230} y1={330} x2={230} y2={790} stroke={O} strokeWidth={10} />
    <text x={230} y={300} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={64} fill={C.yellow} stroke={O} strokeWidth={8} style={{ paintOrder: "stroke" }}>NY COFFEE</text>
    {/* pizarra del menú */}
    <g transform="rotate(-2 820 380)">
      <rect x={590} y={250} width={460} height={290} rx={16} fill="#24302A" stroke={C.wood} strokeWidth={18} />
      <text x={820} y={320} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={60} fill="#FFFFFF">MENU</text>
      {[["COFFEE", "$3"], ["BAGEL", "$4"], ["MUFFIN", "$3"]].map(([a, b], i) => (
        <g key={a}>
          <text x={630} y={380 + i * 52} fontFamily="TnAnton, Impact" fontSize={40} fill={i === 0 ? C.yellow : "#E8E8E8"}>{a}</text>
          <text x={1010} y={380 + i * 52} textAnchor="end" fontFamily="TnAnton, Impact" fontSize={40} fill="#E8E8E8">{b}</text>
        </g>
      ))}
    </g>
    {/* lámparas */}
    {[300, 780].map((x) => (
      <g key={x}>
        <line x1={x} y1={-200} x2={x} y2={120} stroke={O} strokeWidth={6} />
        <path d={`M ${x - 60} 170 L ${x + 60} 170 L ${x + 30} 110 L ${x - 30} 110 Z`} fill={C.yellow} stroke={O} strokeWidth={8} strokeLinejoin="round" />
        <circle cx={x} cy={180} r={70 * luz} fill="#FFF6B0" opacity={0.35 * luz} />
      </g>
    ))}
    <rect x={-400} y={1300} width={1880} height={700} fill="#6B4A33" />
    {Array.from({ length: 12 }, (_, i) => <line key={i} x1={-400} y1={1330 + i * 60} x2={1480} y2={1330 + i * 60} stroke="#5A3D29" strokeWidth={6} />)}
    {/* vapor de la cafetera (detrás de la cajera) */}
    {[0, 1, 2].map((i) => { const o = (t * 0.6 + i * 0.33) % 1; return <path key={i} d={`M ${1000 + i * 20} ${1000 - o * 160} q 16 -20 0 -40 q -16 -20 0 -40`} stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={(1 - o) * 0.8} />; })}
  </g>
);

/** mostrador (va delante de la cajera) */
export const Mostrador: React.FC<{ t: number }> = () => (
  <g>
    <rect x={560} y={1160} width={940} height={60} rx={10} fill={C.woodDark} stroke={O} strokeWidth={10} />
    <rect x={580} y={1220} width={900} height={760} fill={C.wood} stroke={O} strokeWidth={10} />
    {Array.from({ length: 6 }, (_, i) => <line key={i} x1={600 + i * 150} y1={1240} x2={600 + i * 150} y2={1980} stroke={C.woodDark} strokeWidth={6} />)}
    {/* cafetera y caja registradora */}
    <rect x={930} y={940} width={170} height={220} rx={12} fill="#B9C3CF" stroke={O} strokeWidth={10} />
    <rect x={955} y={970} width={120} height={60} rx={8} fill="#3A3F4A" stroke={O} strokeWidth={6} />
    <rect x={990} y={1080} width={50} height={40} fill="#3A2A22" stroke={O} strokeWidth={6} />
    <path d="M 610 1160 L 640 1060 L 790 1060 L 800 1160 Z" fill="#3A3F4A" stroke={O} strokeWidth={9} strokeLinejoin="round" />
    <rect x={650} y={1072} width={130} height={36} rx={6} fill="#7CE0A0" stroke={O} strokeWidth={5} />
    <text x={715} y={1100} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={28} fill={O}>$3.00</text>
  </g>
);

// ---------- la cajera (solo de cintura para arriba, detrás del mostrador) ----------
export type AnimoCajera = "seria" | "sonrie" | "ceno";
export const Cajera: React.FC<{ t: number; x: number; y: number; animo: AnimoCajera; habla?: boolean; mano?: number }> = ({ t, x, y, animo, habla = false, mano = 0 }) => {
  const resp = Math.sin(t * 2.2) * 4;
  const boca = habla ? 0.4 + 0.6 * Math.abs(Math.sin(t * 16)) : 0;
  const parp = ((t * 30 + 37) % 110) < 4;
  return (
    <g transform={`translate(${x} ${y + resp})`}>
      {/* coleta */}
      <path d="M 120 -480 Q 230 -420 190 -250 Q 170 -320 110 -380 Z" fill="#6B3A1E" stroke={O} strokeWidth={10} strokeLinejoin="round" />
      {/* cuerpo: camisa blanca + delantal verde */}
      <path d="M -190 0 Q -200 -230 -120 -300 L 120 -300 Q 200 -230 190 0 Z" fill="#FFFFFF" stroke={O} strokeWidth={12} strokeLinejoin="round" />
      <path d="M -110 0 L -100 -250 L 100 -250 L 110 0 Z" fill={C.apron} stroke={O} strokeWidth={10} strokeLinejoin="round" />
      <circle cx={0} cy={-170} r={30} fill="#FFFFFF" stroke={O} strokeWidth={6} />
      <path d="M -14 -178 q 14 -14 28 0 q -14 18 -28 0" fill={C.apron} />
      {/* brazo que entrega (mano 0..1) */}
      <path d={`M 150 -240 Q ${200 - mano * 160} ${-150 - mano * 40} ${170 - mano * 330} ${-60 - mano * 80}`} stroke={O} strokeWidth={74} fill="none" strokeLinecap="round" />
      <path d={`M 150 -240 Q ${200 - mano * 160} ${-150 - mano * 40} ${170 - mano * 330} ${-60 - mano * 80}`} stroke="#FFFFFF" strokeWidth={52} fill="none" strokeLinecap="round" />
      <circle cx={170 - mano * 330} cy={-60 - mano * 80} r={34} fill="#F0C9A0" stroke={O} strokeWidth={10} />
      {/* cabeza */}
      <g transform="translate(0 -440)">
        <ellipse cx={0} cy={0} rx={150} ry={145} fill="#F0C9A0" stroke={O} strokeWidth={12} />
        <path d="M -152 -10 Q -150 -170 0 -168 Q 150 -170 152 -10 Q 110 -90 20 -110 Q -60 -80 -152 -10 Z" fill="#6B3A1E" stroke={O} strokeWidth={10} strokeLinejoin="round" />
        <ellipse cx={-95} cy={50} rx={28} ry={16} fill="#F08A8A" opacity={animo === "sonrie" ? 0.7 : 0.35} />
        <ellipse cx={95} cy={50} rx={28} ry={16} fill="#F08A8A" opacity={animo === "sonrie" ? 0.7 : 0.35} />
        {/* cejas */}
        <rect x={-95} y={-52} width={60} height={14} rx={7} fill={O} transform={`rotate(${animo === "ceno" ? 18 : animo === "sonrie" ? -6 : 0} -65 -45)`} />
        <rect x={35} y={-52} width={60} height={14} rx={7} fill={O} transform={`rotate(${animo === "ceno" ? -18 : animo === "sonrie" ? 6 : 0} 65 -45)`} />
        {/* ojos */}
        {parp || animo === "sonrie" && !habla
          ? <g stroke={O} strokeWidth={9} fill="none" strokeLinecap="round"><path d="M -85 0 Q -60 -20 -35 0" /><path d="M 35 0 Q 60 -20 85 0" /></g>
          : <g><circle cx={-60} cy={0} r={20} fill={O} /><circle cx={60} cy={0} r={20} fill={O} /><circle cx={-54} cy={-6} r={6} fill="#FFFFFF" /><circle cx={66} cy={-6} r={6} fill="#FFFFFF" /></g>}
        {/* boca */}
        {habla
          ? <ellipse cx={0} cy={70} rx={30} ry={8 + boca * 22} fill="#5A1E22" stroke={O} strokeWidth={7} />
          : animo === "sonrie"
            ? <path d="M -50 58 Q 0 110 50 58 Z" fill="#5A1E22" stroke={O} strokeWidth={8} strokeLinejoin="round" />
            : animo === "ceno"
              ? <path d="M -36 82 Q 0 62 36 82" stroke={O} strokeWidth={9} fill="none" strokeLinecap="round" />
              : <path d="M -30 74 L 30 74" stroke={O} strokeWidth={9} strokeLinecap="round" />}
        {/* gorrita */}
        <path d="M -110 -140 Q 0 -200 110 -140 L 100 -110 Q 0 -150 -100 -110 Z" fill={C.apron} stroke={O} strokeWidth={9} strokeLinejoin="round" />
      </g>
    </g>
  );
};

/** ticket que cae al mostrador */
export const Ticket: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d="M -70 -110 L 70 -110 L 70 100 L 56 112 L 42 100 L 28 112 L 14 100 L 0 112 L -14 100 L -28 112 L -42 100 L -56 112 L -70 100 Z" fill="#FFFFFF" stroke={O} strokeWidth={8} strokeLinejoin="round" />
    <text x={0} y={-62} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={30} fill={O}>CHECK</text>
    <line x1={-48} y1={-40} x2={48} y2={-40} stroke="#B9B3A6" strokeWidth={5} />
    <text x={-48} y={0} fontFamily="TnAnton, Impact" fontSize={26} fill={O}>COFFEE</text>
    <text x={48} y={0} textAnchor="end" fontFamily="TnAnton, Impact" fontSize={26} fill={O}>$3</text>
    <text x={0} y={64} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={24} fill={C.green}>THANK YOU!</text>
  </g>
);
