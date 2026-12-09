// Lugares y trampas del quiz de escape (van DENTRO del <Mundo>, en coordenadas del mundo 1080×1920).
// Fondos grandes (de x −700 a 1780 y de y −600 a 2500) para que la cámara pueda moverse y hacer zoom sin ver bordes.
import React from "react";
import { C, rnd } from "./util";

const O = C.ink;
const st = { stroke: O, strokeWidth: 10, strokeLinejoin: "round" as const };

/** antorcha con fuego que parpadea */
export const Antorcha: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  const f = 1 + 0.12 * Math.sin(t * 17 + x) + 0.08 * Math.sin(t * 29 + y);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={-70} r={120 * f} fill="#FFB43A" opacity={0.18} />
      <path d="M -26 0 L 26 0 L 14 110 L -14 110 Z" fill="#6B4426" {...st} />
      <rect x={-40} y={-16} width={80} height={26} rx={8} fill="#8C93A8" {...st} />
      <path d={`M 0 ${-130 * f} Q 46 -60 30 -18 Q 0 0 -30 -18 Q -46 -60 0 ${-130 * f} Z`} fill="#FF7A1A" {...st} />
      <path d={`M 0 ${-80 * f} Q 22 -40 14 -20 Q 0 -10 -14 -20 Q -22 -40 0 ${-80 * f} Z`} fill={C.yellow} />
    </g>
  );
};

/** salón de un castillo: muro de piedra, antorchas, estandartes y piso de losas */
export const Castillo: React.FC<{ t: number; luz?: number }> = ({ t, luz = 1 }) => {
  const R = rnd(3);
  const filas = Array.from({ length: 22 }, (_, i) => i);
  return (
    <g>
      <rect x={-700} y={-600} width={2480} height={2200} fill="#4E5468" />
      {filas.map((r) => Array.from({ length: 16 }, (_, c) => {
        const w = 200, h = 100, x = -700 + c * w + (r % 2 ? 100 : 0), y = -600 + r * h;
        if (y > 1500) return null;
        const tono = ["#565D73", "#4B5165", "#5E6579", "#51586C"][Math.floor(R() * 4)];
        return <rect key={`${r}-${c}`} x={x + 5} y={y + 5} width={w - 10} height={h - 10} rx={10} fill={tono} stroke="#3B4052" strokeWidth={6} />;
      }))}
      {/* estandartes */}
      {[[200, C.purple], [880, C.red]].map(([x, col]) => (
        <g key={String(x)}>
          <rect x={(x as number) - 90} y={170} width={180} height={18} rx={8} fill="#8A5A32" {...st} />
          <path d={`M ${(x as number) - 75} 188 L ${(x as number) + 75} 188 L ${(x as number) + 75} 520 L ${x} 460 L ${(x as number) - 75} 520 Z`} fill={col as string} {...st} />
          <path d={`M ${x} 260 L ${(x as number) + 32} 320 L ${x} 380 L ${(x as number) - 32} 320 Z`} fill={C.yellow} stroke={O} strokeWidth={7} />
        </g>
      ))}
      <Antorcha x={120} y={760} t={t} />
      <Antorcha x={960} y={760} t={t + 0.4} />
      {/* piso */}
      <rect x={-700} y={1500} width={2480} height={1000} fill="#6B5A4A" />
      <rect x={-700} y={1490} width={2480} height={24} fill="#3B3036" />
      {Array.from({ length: 8 }, (_, r) => <line key={r} x1={-700} y1={1560 + r * r * 22} x2={1780} y2={1560 + r * r * 22} stroke="#584A3D" strokeWidth={8} />)}
      {Array.from({ length: 14 }, (_, c) => <line key={c} x1={540 + (c - 7) * 120} y1={1514} x2={540 + (c - 7) * 520} y2={2500} stroke="#584A3D" strokeWidth={8} />)}
      {luz < 1 && <rect x={-700} y={-600} width={2480} height={3100} fill="#0B0D18" opacity={1 - luz} />}
    </g>
  );
};

/** isla desierta: cielo, mar con olas, arena, palmera y balsa */
export const Isla: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-700} y={-600} width={2480} height={1800} fill="#7CC8F2" />
    <circle cx={850} cy={330} r={110} fill={C.yellow} {...st} />
    {[[150, 300], [600, 200]].map(([x, y], i) => <g key={i} transform={`translate(${x + Math.sin(t * 0.3 + i) * 30} ${y})`}>{[[-70, 0, 60], [0, -30, 80], [80, 0, 60]].map(([cx, cy, r], j) => <circle key={j} cx={cx} cy={cy} r={r} fill="#FFFFFF" />)}</g>)}
    <rect x={-700} y={1000} width={2480} height={700} fill="#2E8FD0" />
    {Array.from({ length: 5 }, (_, r) => <path key={r} d={`M -700 ${1050 + r * 90} ${Array.from({ length: 26 }, (_, i) => `q 50 ${-26 + Math.sin(t * 2 + r + i) * 6} 100 0`).join(" ")}`} stroke="#BDE6FF" strokeWidth={10} fill="none" opacity={0.7} />)}
    <path d="M -700 1460 Q 540 1340 1780 1460 L 1780 2500 L -700 2500 Z" fill="#F2D58A" {...st} />
    {/* palmera */}
    <path d="M 880 1440 Q 860 1100 940 820" stroke={O} strokeWidth={58} fill="none" strokeLinecap="round" />
    <path d="M 880 1440 Q 860 1100 940 820" stroke="#9A6A3A" strokeWidth={40} fill="none" strokeLinecap="round" />
    {[[-260, 30], [-200, -120], [170, -110], [240, 40], [0, -190]].map(([dx, dy], i) => (
      <path key={i} d={`M 940 820 Q ${940 + dx * 0.5} ${820 + dy - 60 + Math.sin(t * 1.5 + i) * 10} ${940 + dx} ${820 + dy + 80}`} stroke="#2E9E5A" strokeWidth={46} fill="none" strokeLinecap="round" />
    ))}
    <circle cx={915} cy={850} r={30} fill="#7A4A26" {...st} /><circle cx={960} cy={860} r={30} fill="#7A4A26" {...st} />
    {/* balsa */}
    <g transform={`translate(160 ${1240 + Math.sin(t * 2) * 8}) rotate(${Math.sin(t * 1.4) * 3})`}>
      {[-90, -30, 30, 90].map((dx) => <rect key={dx} x={dx - 28} y={-20} width={56} height={60} rx={14} fill="#B07A44" {...st} />)}
    </g>
  </g>
);

/** cueva: roca oscura, estalactitas y cristales que brillan */
export const Cueva: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-700} y={-600} width={2480} height={3100} fill="#2C2638" />
    <path d="M -700 -600 L 1780 -600 L 1780 520 Q 1500 380 1300 500 Q 1100 300 900 460 Q 700 260 540 420 Q 380 260 180 460 Q 0 300 -200 480 Q -450 360 -700 520 Z" fill="#3A3248" {...st} />
    {[60, 260, 480, 700, 900].map((x, i) => <path key={x} d={`M ${x - 50} 420 L ${x + 50} 420 L ${x} ${560 + (i % 2) * 80} Z`} fill="#4A4060" {...st} />)}
    {[[140, 1380, C.blue], [960, 1320, C.purple], [700, 1430, C.green]].map(([x, y, col], i) => {
      const b = 0.5 + 0.5 * Math.sin(t * 2.5 + i * 2);
      return (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r={140} fill={col as string} opacity={0.12 + 0.1 * b} />
          <path d="M -40 60 L -20 -90 L 10 60 Z M 0 60 L 30 -60 L 50 60 Z M -60 60 L -50 -20 L -20 60 Z" fill={col as string} {...st} />
          <path d="M -24 -40 L -18 10" stroke="#FFFFFF" strokeWidth={8} opacity={0.4 + 0.5 * b} strokeLinecap="round" />
        </g>
      );
    })}
    <path d="M -700 1480 Q 540 1420 1780 1480 L 1780 2500 L -700 2500 Z" fill="#433A52" {...st} />
    {[[200, 1600, 70], [820, 1680, 90], [500, 1800, 60]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.45} fill="#4F4560" {...st} />)}
  </g>
);

/** puerta del escape: arco de madera con candado. abre 0..1 (0 = cerrada, 1 = abierta con luz detrás). Base de la puerta en (x, y). */
export const PuertaEscape: React.FC<{ x: number; y: number; abre?: number; t: number; s?: number; color?: string; candado?: boolean }> = ({ x, y, abre = 0, t, s = 1, color = "#8A5A32", candado = true }) => {
  const w = 420, h = 640;
  const arco = `M ${-w / 2} 0 L ${-w / 2} ${-h + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${w / 2} ${-h + w / 2} L ${w / 2} 0 Z`;
  const cae = Math.min(1, abre * 3);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* marco de piedra */}
      <path d={`M ${-w / 2 - 60} 10 L ${-w / 2 - 60} ${-h + w / 2} A ${w / 2 + 60} ${w / 2 + 60} 0 0 1 ${w / 2 + 60} ${-h + w / 2} L ${w / 2 + 60} 10 Z`} fill="#8C93A8" {...st} />
      {/* hueco: oscuro o con luz */}
      <path d={arco} fill={abre > 0 ? "#FFF3B0" : "#1A1622"} {...st} />
      {abre > 0 && <g opacity={abre}>
        {Array.from({ length: 7 }, (_, i) => { const a = -Math.PI / 2 + (i - 3) * 0.32; return <path key={i} d={`M 0 ${-h / 2} L ${Math.cos(a - 0.08) * 900} ${-h / 2 + Math.sin(a - 0.08) * 900} L ${Math.cos(a + 0.08) * 900} ${-h / 2 + Math.sin(a + 0.08) * 900} Z`} fill="#FFF7C8" opacity={0.35 + 0.15 * Math.sin(t * 3 + i)} />; })}
      </g>}
      {/* la hoja de la puerta se abre hacia la izquierda (se encoge en x) */}
      <g transform={`translate(${-w / 2} 0) scale(${1 - 0.82 * abre} 1) translate(${w / 2} 0)`}>
        <path d={arco} fill={color} {...st} />
        {[-120, -40, 40, 120].map((dx) => <line key={dx} x1={dx} y1={-8} x2={dx} y2={-h + w / 2 - (Math.abs(dx) < 60 ? 160 : 90)} stroke="#5E3A1E" strokeWidth={8} />)}
        {[-140, -420].map((dy) => <rect key={dy} x={-w / 2 + 8} y={dy - 18} width={w - 16} height={36} rx={6} fill="#4A4F63" stroke={O} strokeWidth={7} />)}
        <circle cx={w / 2 - 60} cy={-300} r={18} fill={C.yellow} stroke={O} strokeWidth={7} />
      </g>
      {/* candado: se cae cuando la puerta empieza a abrirse */}
      {candado && cae < 1 && (
        <g transform={`translate(${w / 2 - 60 + cae * 40} ${-250 + cae * cae * 300}) rotate(${cae * 70})`} opacity={1 - cae}>
          <path d="M -26 0 L -26 -30 Q -26 -60 0 -60 Q 26 -60 26 -30 L 26 0" stroke={O} strokeWidth={22} fill="none" />
          <path d="M -26 0 L -26 -30 Q -26 -60 0 -60 Q 26 -60 26 -30 L 26 0" stroke="#B8BDC9" strokeWidth={12} fill="none" />
          <rect x={-44} y={-4} width={88} height={76} rx={14} fill={C.yellow} stroke={O} strokeWidth={8} />
          <circle cx={0} cy={26} r={9} fill={O} /><rect x={-4} y={28} width={8} height={22} fill={O} />
        </g>
      )}
    </g>
  );
};

/** jaula que cae del techo sobre el personaje. baja 0..1 (0 = arriba, fuera de cuadro; 1 = en el piso). Base en (x, y). */
export const Jaula: React.FC<{ x: number; y: number; baja: number; s?: number }> = ({ x, y, baja, s = 1 }) => {
  const off = (1 - Math.min(1, baja)) * -1600;
  const rebote = baja >= 1 ? 0 : 0;
  return (
    <g transform={`translate(${x} ${y + off + rebote}) scale(${s})`}>
      <line x1={0} y1={-1300} x2={0} y2={-3000} stroke={O} strokeWidth={14} />
      <path d="M -330 -1180 Q 0 -1380 330 -1180 Z" fill="#6A7088" {...st} />
      {Array.from({ length: 9 }, (_, i) => { const xx = -320 + i * 80; return <line key={i} x1={xx} y1={-1190 + Math.abs(xx) * 0.0} x2={xx} y2={0} stroke={O} strokeWidth={22} />; })}
      {Array.from({ length: 9 }, (_, i) => { const xx = -320 + i * 80; return <line key={i} x1={xx} y1={-1180} x2={xx} y2={0} stroke="#9AA0B4" strokeWidth={10} />; })}
      {[-1180, -600, 0].map((yy) => <rect key={yy} x={-345} y={yy - 18} width={690} height={36} rx={12} fill="#6A7088" {...st} />)}
    </g>
  );
};

/** pinchos que salen del piso. sale 0..1. Centro de la fila en (x, y) (y = nivel del piso). */
export const Pinchos: React.FC<{ x: number; y: number; sale: number; ancho?: number }> = ({ x, y, sale, ancho = 700 }) => {
  const n = Math.max(3, Math.round(ancho / 90));
  const alto = 170 * Math.min(1, sale);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-ancho / 2 - 20} y={-14} width={ancho + 40} height={30} rx={8} fill="#3B3036" {...st} />
      {Array.from({ length: n }, (_, i) => {
        const xx = -ancho / 2 + (i + 0.5) * (ancho / n);
        return <path key={i} d={`M ${xx - 34} -6 L ${xx} ${-6 - alto} L ${xx + 34} -6 Z`} fill="#B8BDC9" stroke={O} strokeWidth={8} strokeLinejoin="round" />;
      })}
    </g>
  );
};
