// Episodio de demostración (y ejemplo de calidad mínima). Muestra el contrato de un episodio y el uso del kit 3D de juguete.
import React from "react";
import {
  Arbol, Bacteria, Burbujas, COL, Caja, Casa, Cilindro, Cupula, EnPunto, Mundo, Operario, Piso, TanqueCorte, Tubo,
  V, camara, esc, r,
} from "../../kit";
import type { Ambiente, Sfx } from "../../Video";

// ---------- s01 · gancho: una casa → un barrio entero ----------
const CASAS: [number, number, string][] = [];
for (let i = -3; i <= 3; i++)
  for (let j = -3; j <= 3; j++) if ((i + j) % 2 === 0 && !(i === 0 && j === 0)) CASAS.push([i * 3.6, j * 3.6, [COL.rojo, COL.azul, COL.naranja][(i * 7 + j * 3 + 21) % 3]]);
CASAS.push([0, 0, COL.rojo]);
CASAS.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));

const S01: React.FC<{ t: number }> = ({ t }) => {
  const cam = camara(t, [
    { t: 0, x: 1.2, y: 1.2, zoom: 2.3, horizonte: 420 },
    { t: V("s01a").e, x: 1.2, y: 1.2, zoom: 1.9, horizonte: 420 },
    { t: V("s01b").e, x: 0, y: 0, zoom: 0.62, horizonte: 520 },
  ]);
  return (
    <Mundo cam={cam} t={t}>
      <Piso p={[[-14, 1.9], [14, 1.9], [14, 2.6], [-14, 2.6]]} col={COL.tierra} />
      {/* lo de atrás primero: se ordena por x + y (profundidad) junto con el operario */}
      {[
        ...CASAS.map(([x, y, techo], i) => ({
          d: x + y + 2,
          el: (i * 5) % 7 === 3 ? <Arbol key={i} x={x + 1} y={y + 1} t={t} /> : <Casa key={i} x={x} y={y} techo={techo} />,
        })),
        { d: 2.9, el: <Operario key="op" x={2.5} y={0.4} t={t} pose={t > V("s01b").s ? "senala" : "quieto"} p={r(t, V("s01b").s, V("s01b").s + 0.4)} /> },
      ].sort((a, b) => a.d - b.d).map((o) => o.el)}
    </Mundo>
  );
};

// ---------- s02 · paso: canal con basura → reja de desbaste ----------
const Toallita = () => <rect x={-16} y={-8} width={32} height={16} rx={3} fill="#ffffff" stroke="#c9c9c9" strokeWidth={2} transform="rotate(-8)" />;
const Botella = () => <g transform="rotate(70)"><rect x={-7} y={-20} width={14} height={34} rx={5} fill="#5cc8ff" stroke="#2a7fb8" strokeWidth={2} /><rect x={-4} y={-26} width={8} height={7} fill="#e8262b" /></g>;
const Zapato = () => <path d="M-20,4 L-18,-10 L-4,-10 L2,-2 L20,0 L20,8 L-20,8 Z" fill="#6b3a1e" stroke="#3d1f0e" strokeWidth={2} />;
const BASURA = [Toallita, Botella, Zapato, Toallita];

const S02: React.FC<{ t: number }> = ({ t }) => {
  const s = esc("s02").s;
  const baja = r(t, V("s02b").s + 0.5, V("s02b").s + 1.1);
  const cam = camara(t, [
    { t: s, x: -2, y: 0.5, zoom: 1.7, horizonte: 380 },
    { t: V("s02a").e, x: 0, y: 0.8, zoom: 1.5, horizonte: 380 },
    { t: V("s02b").s + 0.3, x: 2, y: 2.4, zoom: 2.2, horizonte: 380 },
    { t: V("s02c").s, x: 3.6, y: 0.6, zoom: 2, horizonte: 380 },
    { t: esc("s02").e, x: 3.8, y: 0.4, zoom: 2.3, horizonte: 380 },
  ]);
  return (
    <Mundo cam={cam} t={t}>
      <Caja x={-12} y={-1.3} w={24} d={0.3} h={1} col={COL.concreto} />
      <Piso p={[[-12, -1], [12, -1], [12, 1], [-12, 1]]} z={0.7} col={COL.aguaSucia} />
      {BASURA.map((B, i) => {
        const x = Math.min(-8 + 2 * (t - s) - i * 1.5, 3.65 - i * 0.42);
        return <EnPunto key={i} x={x} y={-0.5 + i * 0.35} z={0.72 + Math.sin(t * 3 + i) * 0.04}><B /></EnPunto>;
      })}
      {Array.from({ length: 9 }, (_, i) => (
        <Caja key={i} x={3.95} y={-1 + i * 0.25} z={(1 - baja) * 9} w={0.12} d={0.08} h={1.4} col={COL.metalOsc} />
      ))}
      <Caja x={3.9} y={-1.2} z={1.3 + (1 - baja) * 9} w={0.22} d={2.4} h={0.18} col={COL.amarillo} />
      <Caja x={-12} y={1} w={24} d={0.3} h={1} col={COL.concreto} />
      <Operario x={2.2} y={2.6} t={t} pose={t > V("s02b").s ? "puno" : "asco"} p={t > V("s02b").s ? r(t, V("s02b").s, V("s02b").s + 0.35) : r(t, V("s02a").s, V("s02a").s + 0.5)} />
    </Mundo>
  );
};

// ---------- s03 · logro: plano general de la planta ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const s = esc("s03").s;
  const cam = camara(t, [
    { t: s, x: 1.5, y: 1.5, zoom: 1.5, horizonte: 470 },
    { t: esc("s03").e, x: 0.5, y: 0.5, zoom: 0.95, horizonte: 560 },
  ]);
  return (
    <Mundo cam={cam} t={t}>
      <Arbol x={-3} y={-7} t={t} /><Arbol x={7} y={-8} t={t} s={1.2} />
      <Cilindro x={5.5} y={-3.5} r={1.7} h={1.5} col={COL.concreto} />
      <Cupula x={5.5} y={-3.5} z={1.5} r={1.7} col={COL.verde} />
      <Tubo de={[2, -0.6, 1.6]} a={[4.2, -2.6, 1.6]} col={COL.rojo} flujo={1} t={t} />
      <Piso p={[[-6, 3.5], [8, 3.5], [8, 5], [-6, 5]]} col={COL.tierra} />
      <TanqueCorte x={0} y={0} r={2.3} h={2.2} capas={[{ hasta: 0.5, col: COL.lodo }, { hasta: 1.8, col: COL.agua }]}
        dentro={
          <g>
            <Burbujas x={1.1} y={0.05} z0={0.6} z1={1.7} ancho={1.4} t={t} />
            <Bacteria x={1.3} y={0.05} z={1.1} t={t} col={COL.morado} />
            <Bacteria x={0.6} y={0.05} z={0.8} t={t + 1} col={COL.turquesa} s={0.8} />
            <Bacteria x={0.05} y={1.2} z={1.2} t={t + 2} col={COL.turquesa} />
            <Bacteria x={0.05} y={0.6} z={0.9} t={t + 3} col={COL.morado} s={0.8} />
          </g>
        } />
      <Operario x={3.2} y={3.1} t={t} pose="saluda" p={r(t, s + 0.2, s + 0.6)} />
    </Mundo>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03 };
export const AMBIENTE: Record<string, Ambiente> = { s01: "ciudad", s02: "agua", s03: "granja" };
export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "golpe", t: V("s02b").s + 1.1 },
  { s: "burbujas", t: esc("s03").s + 0.2, v: 0.6 },
];
