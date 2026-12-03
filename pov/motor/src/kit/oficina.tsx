// Computadora con escritorio para un actor SENTADO que teclea. Se pone en `frente` con la MISMA x, y (y flip) del actor:
//   act: (t) => [{ q: "tu", look: YO, x: 700, y: 870, sentado: true, ...G.teclea(t) }],
//   frente: (t) => <Compu x={700} y={870} t={t} />
// El escritorio queda a la altura de las manos y la pantalla mira a la cámara, así sale en las tomas cercanas.
import React from "react";
import { TINTA } from "./cabezon";
import { rnd } from "./tiempo";

export const Compu: React.FC<{
  x: number; y: number; t: number; s?: number; flip?: boolean;
  /** laptop (default) o pc de escritorio con monitor */
  tipo?: "laptop" | "pc";
  /** color de lo que se ve en la pantalla */
  pantalla?: string;
  /** color del escritorio */
  mesa?: string;
}> = ({ x, y, t, s = 1, flip = false, tipo = "laptop", pantalla = "#7FD3FF", mesa = "#C98A48" }) => {
  const sx = 170, top = -178; // las manos de G.teclea quedan en ~(157, -188)
  const pc = tipo === "pc";
  const W = pc ? 190 : 170, Hh = pc ? 135 : 115;
  const bx = sx + 30, by = top - (pc ? 60 : 12) - Hh;
  const scroll = (t * 40) % 24;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (flip ? -1 : 1)} ${s})`}>
      {/* escritorio */}
      <rect x={40} y={top} width={380} height={26} rx={6} fill={mesa} stroke={TINTA} strokeWidth={6} />
      <rect x={56} y={top + 26} width={22} height={-top - 26} fill="#8A5A2E" stroke={TINTA} strokeWidth={5} />
      <rect x={382} y={top + 26} width={22} height={-top - 26} fill="#8A5A2E" stroke={TINTA} strokeWidth={5} />
      <rect x={250} y={top + 30} width={150} height={60} rx={6} fill={mesa} stroke={TINTA} strokeWidth={5} />
      <line x1={300} y1={top + 60} x2={350} y2={top + 60} stroke={TINTA} strokeWidth={5} strokeLinecap="round" />
      {/* teclado / base */}
      {pc
        ? <rect x={sx - 40} y={top - 14} width={130} height={14} rx={4} fill="#E8E4DA" stroke={TINTA} strokeWidth={4} />
        : <path d={`M ${bx - 14} ${top} L ${bx + W + 14} ${top} L ${bx + W + 4} ${top - 12} L ${bx - 4} ${top - 12} Z`} fill="#B9BEC8" stroke={TINTA} strokeWidth={4} />}
      {pc && <path d={`M ${bx + W / 2 - 10} ${top - 12} L ${bx + W / 2 - 10} ${by + Hh} L ${bx + W / 2 + 10} ${by + Hh} L ${bx + W / 2 + 10} ${top - 12} Z M ${bx + W / 2 - 36} ${top} L ${bx + W / 2 + 36} ${top} L ${bx + W / 2 + 26} ${top - 12} L ${bx + W / 2 - 26} ${top - 12} Z`} fill="#4A4F66" stroke={TINTA} strokeWidth={4} />}
      {/* pantalla que mira a la cámara */}
      <rect x={bx} y={by} width={W} height={Hh} rx={10} fill="#3A3F5A" stroke={TINTA} strokeWidth={6} />
      <rect x={bx + 12} y={by + 12} width={W - 24} height={Hh - 24} rx={4} fill={pantalla} />
      <g>
        {Array.from({ length: 5 }, (_, i) => {
          const ly = by + 26 + i * 18 - scroll * 0.5;
          if (ly < by + 18 || ly > by + Hh - 18) return null;
          return <rect key={i} x={bx + 24} y={ly} width={(W - 60) * (0.45 + 0.5 * rnd(i + Math.floor(t * 2)))} height={8} rx={4} fill="#FFFFFF" opacity={0.85} />;
        })}
      </g>
      <circle cx={bx + W - 26} cy={by + 26} r={8} fill="#FFFFFF" opacity={0.25 + 0.25 * Math.sin(t * 4)} />
    </g>
  );
};
