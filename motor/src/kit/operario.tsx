// El protagonista: muñeco de juguete con casco amarillo y mono azul (TÚ). También sirve para gente común (casco={false}).
// Se coloca en un punto del MUNDO (x, y) y escala con la cámara. Alto ≈ 1,9 m.
import React from "react";
import { COL, EnPunto, tono } from "./arte";

export type Pose = "quieto" | "puno" | "senala" | "camina" | "asco" | "saluda";

export const Operario: React.FC<{
  x: number; y: number; z?: number; s?: number; t: number;
  pose?: Pose; p?: number; espalda?: boolean; casco?: boolean; ropa?: string; piel?: string; barba?: boolean; pelo?: string;
}> = ({ x, y, z = 0, s = 1, t, pose = "quieto", p = 1, espalda = false, casco = true, ropa = COL.mono, piel = COL.piel, barba = true, pelo = "#3b2414" }) => {
  const camina = pose === "camina";
  const paso = camina ? Math.sin(t * 9) : 0;
  const rebote = camina ? Math.abs(Math.sin(t * 9)) * -3 : Math.sin(t * 2.2) * 0.8;
  // brazo derecho (el de la pantalla): 0 = abajo, -165 = puño arriba, -90 = señala
  const angDer = pose === "puno" ? -165 * p + Math.sin(t * 10) * 6 * p : pose === "senala" ? -95 * p : pose === "saluda" ? -150 * p + Math.sin(t * 9) * 18 * p : camina ? paso * 22 : 4;
  const angIzq = camina ? -paso * 22 : pose === "asco" ? -40 * p : -4;
  const ropaOsc = tono(ropa, 0.68);
  const Brazo: React.FC<{ lado: 1 | -1; ang: number }> = ({ lado, ang }) => (
    <g transform={`rotate(${ang * lado} ${21 * lado} -82)`}>
      <rect x={lado > 0 ? 18 : -26} y={-86} width={8} height={34} rx={3} fill={lado > 0 ? ropaOsc : ropa} />
      <rect x={lado > 0 ? 17 : -27} y={-55} width={10} height={10} rx={3} fill={piel} />
    </g>
  );
  return (
    <EnPunto x={x} y={y} z={z} s={s}>
      <ellipse cx={0} cy={0} rx={26} ry={8} fill="#000" opacity={0.18} />
      <g transform={`translate(0 ${rebote})`}>
        {/* piernas y botas */}
        <g transform={`translate(0 ${paso > 0 ? -paso * 4 : 0})`}>
          <rect x={-16} y={-48} width={13} height={42} fill={ropa} /><rect x={-17} y={-9} width={15} height={9} rx={2} fill="#1a1a1a" />
        </g>
        <g transform={`translate(0 ${paso < 0 ? paso * 4 : 0})`}>
          <rect x={3} y={-48} width={13} height={42} fill={ropaOsc} /><rect x={2} y={-9} width={15} height={9} rx={2} fill="#111" />
        </g>
        {/* brazo de atrás */}
        {espalda ? <Brazo lado={1} ang={angDer} /> : <Brazo lado={-1} ang={angIzq} />}
        {/* torso con cintas reflectantes */}
        <rect x={-20} y={-88} width={40} height={44} rx={4} fill={ropa} />
        <rect x={13} y={-88} width={7} height={44} fill={ropaOsc} />
        {casco && <><rect x={-20} y={-72} width={40} height={4} fill={COL.raya} /><rect x={-20} y={-60} width={40} height={4} fill={COL.raya} /></>}
        {!espalda && casco && <rect x={-2} y={-88} width={4} height={30} fill={ropaOsc} />}
        {/* brazo de adelante */}
        {espalda ? <Brazo lado={-1} ang={angIzq} /> : <Brazo lado={1} ang={angDer} />}
        {/* cabeza */}
        <rect x={-15} y={-116} width={30} height={30} rx={5} fill={espalda ? tono(piel, 0.9) : piel} />
        <rect x={10} y={-116} width={5} height={30} fill={COL.pielOsc} opacity={0.6} />
        {!espalda && (
          <g>
            {barba && <path d="M-15,-100 L15,-100 L15,-90 Q0,-82 -15,-90 Z" fill={COL.barba} />}
            <rect x={-9} y={-108} width={4} height={5} rx={1} fill="#111" /><rect x={5} y={-108} width={4} height={5} rx={1} fill="#111" />
            {pose === "asco"
              ? <><path d="M-7,-94 Q0,-99 7,-94" stroke="#3a1a0a" strokeWidth={2.5} fill="none" /><rect x={-15} y={-116} width={30} height={30} rx={5} fill="#7bd36a" opacity={0.25 * p} /></>
              : <path d="M-6,-96 Q0,-92 6,-96" stroke="#3a1a0a" strokeWidth={2.5} fill="none" />}
          </g>
        )}
        {!casco && <path d="M-16,-108 Q-16,-122 0,-122 Q16,-122 16,-108 L16,-112 L-16,-112 Z" fill={pelo} />}
        {/* casco */}
        {casco && (
          <g>
            <ellipse cx={0} cy={-113} rx={22} ry={5} fill={COL.cascoOsc} />
            <path d="M-17,-113 Q-17,-131 0,-132 Q17,-131 17,-113 Z" fill={COL.casco} />
            <path d="M-3,-131 L3,-131 L3,-113 L-3,-113 Z" fill={COL.cascoOsc} opacity={0.7} />
            <ellipse cx={-8} cy={-124} rx={4} ry={2.5} fill="#fff7c2" opacity={0.8} />
          </g>
        )}
      </g>
    </EnPunto>
  );
};
