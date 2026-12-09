// Criatura armable (animales, insectos, lo que sea) con el mismo trazo grueso de Toño.
// Gemini escoge las piezas (Bicho) según el personaje: un ajolote = rosa + branquias + cola;
// una abeja = amarillo con rayas + antenas + alas de insecto + 6 patas; un gato = orejas de gato + bigotes + cola larga.
// Acepta las mismas poses que <Tono> (ojos, boca, cejas, manos, sudor, temblor, caminar), así el video no cambia.
import React from "react";
import { C } from "./util";
import type { TonoProps } from "./tono";

export type Bicho = {
  forma?: "redondo" | "alto" | "gusano" | "insecto";
  color: string;          // color principal
  color2?: string;        // panza y cara
  patron?: "nada" | "rayas" | "manchas" | "puntos";
  colorPatron?: string;
  orejas?: "nada" | "gato" | "perro" | "conejo" | "oso" | "raton";
  cabeza?: "nada" | "antenas" | "cuernos" | "branquias" | "cresta" | "melena";
  alas?: "nada" | "insecto" | "pajaro" | "murcielago";
  cola?: "nada" | "larga" | "esponjada" | "pez" | "enrollada" | "aguijon";
  boca?: "normal" | "pico" | "hocico" | "trompa";
  patas?: 2 | 6;
  bigotes?: boolean;
};

const OUT = C.ink;
const LW = 12;
const FORMAS = { redondo: [290, 280], alto: [220, 330], gusano: [200, 340], insecto: [230, 260] } as const;

const Ojo: React.FC<{ x: number; eyes: string; look: [number, number]; r: number }> = ({ x, eyes, look, r }) => {
  if (eyes === "closed") return <path d={`M ${x - r} 0 Q ${x} ${r * 0.7} ${x + r} 0`} fill="none" stroke={OUT} strokeWidth={LW} strokeLinecap="round" />;
  if (eyes === "happy") return <path d={`M ${x - r} 10 Q ${x} ${-r * 0.8} ${x + r} 10`} fill="none" stroke={OUT} strokeWidth={LW} strokeLinecap="round" />;
  if (eyes === "x") return <g stroke={OUT} strokeWidth={LW} strokeLinecap="round"><line x1={x - r * 0.6} y1={-r * 0.6} x2={x + r * 0.6} y2={r * 0.6} /><line x1={x + r * 0.6} y1={-r * 0.6} x2={x - r * 0.6} y2={r * 0.6} /></g>;
  const R = eyes === "wide" ? r * 1.2 : eyes === "squint" ? r * 0.75 : r;
  const ry = eyes === "squint" ? R * 0.55 : R;
  const ly = eyes === "up" ? -0.8 : look[1];
  const pr = eyes === "wide" ? R * 0.38 : R * 0.48;
  return (
    <g>
      <ellipse cx={x} cy={0} rx={R} ry={ry} fill="#FFFFFF" stroke={OUT} strokeWidth={LW} />
      <circle cx={x + look[0] * (R - pr) * 0.8} cy={ly * (ry - pr) * 0.8} r={pr} fill={OUT} />
      <circle cx={x + look[0] * (R - pr) * 0.8 - pr * 0.35} cy={ly * (ry - pr) * 0.8 - pr * 0.35} r={pr * 0.3} fill="#FFFFFF" />
    </g>
  );
};

const Boca: React.FC<{ mouth: string; y: number; tipo: string; color: string }> = ({ mouth, y, tipo, color }) => {
  const abierta = mouth === "O" || mouth === "scream" || mouth === "o" || mouth === "chatter";
  if (tipo === "pico") {
    const a = abierta ? (mouth === "o" ? 22 : 46) : 0;
    return (
      <g transform={`translate(0 ${y - 20})`}>
        <path d={`M -60 0 L 0 ${-14} L 60 0 L 0 ${44} Z`} fill="#FFB020" stroke={OUT} strokeWidth={LW} strokeLinejoin="round" transform={`translate(0 ${-a / 2})`} />
        <path d={`M -54 4 L 54 4 L 0 ${40} Z`} fill="#F08A00" stroke={OUT} strokeWidth={LW} strokeLinejoin="round" transform={`translate(0 ${a / 2})`} />
      </g>
    );
  }
  const hocico = tipo === "hocico" || tipo === "trompa";
  const by = y + (hocico ? 20 : 0);
  return (
    <g>
      {hocico && <ellipse cx={0} cy={y - 10} rx={tipo === "trompa" ? 70 : 110} ry={tipo === "trompa" ? 60 : 75} fill={color} stroke={OUT} strokeWidth={LW} />}
      {hocico && <ellipse cx={0} cy={y - 50} rx={tipo === "trompa" ? 34 : 30} ry={tipo === "trompa" ? 22 : 20} fill={OUT} />}
      {mouth === "O" || mouth === "scream" ? <ellipse cx={0} cy={by + 30} rx={40} ry={52} fill="#6E1F2A" stroke={OUT} strokeWidth={LW} />
        : mouth === "o" ? <ellipse cx={0} cy={by + 26} rx={22} ry={26} fill="#6E1F2A" stroke={OUT} strokeWidth={LW} />
        : mouth === "chatter" ? <g><rect x={-52} y={by + 6} width={104} height={46} rx={18} fill="#FFFFFF" stroke={OUT} strokeWidth={LW} /><line x1={-52} y1={by + 29} x2={52} y2={by + 29} stroke={OUT} strokeWidth={6} /></g>
        : mouth === "flat" ? <line x1={-40} y1={by + 24} x2={40} y2={by + 24} stroke={OUT} strokeWidth={LW} strokeLinecap="round" />
        : <path d={`M -56 ${by + 8} Q 0 ${by + 70} 56 ${by + 8}`} fill={mouth === "grin" ? "#6E1F2A" : "none"} stroke={OUT} strokeWidth={LW} strokeLinecap="round" />}
    </g>
  );
};

export const Criatura: React.FC<TonoProps & { bicho: Bicho }> = (p) => {
  const { t, x, y, s = 0.9, eyes = "open", look = [0, 0], mouth = "smile", brow = 0, sweat = false, shiver = 0, walk = 0, tilt = 0 } = p;
  const b = p.bicho;
  const col = b.color || "#F28C9C", col2 = b.color2 || "#FFE3E8", cp = b.colorPatron || OUT;
  const [rx, ry] = FORMAS[b.forma ?? "redondo"] ?? FORMAS.redondo;
  const breathe = Math.sin(t * 2.4) * 6;
  const sh = shiver ? Math.sin(t * 70) * 6 * shiver : 0;
  const wk = walk ? Math.sin(walk * Math.PI * 2) : 0;
  const bob = walk ? -Math.abs(Math.sin(walk * Math.PI * 2)) * 18 : 0;
  const cy = -120 - ry;                 // centro del cuerpo
  const hy = cy - ry * 0.55 - 230 + breathe; // centro de la cabeza
  const HR = 250;
  const hL = p.handL ?? [-260, -420], hR = p.handR ?? [260, -420];
  const SL: [number, number] = [-rx * 0.8, cy - ry * 0.35], SR: [number, number] = [rx * 0.8, cy - ry * 0.35];
  const aleteo = Math.sin(t * (b.alas === "insecto" ? 40 : 10)) * (b.alas === "insecto" ? 12 : 18);
  const clipId = `bicho-${Math.round(x)}-${Math.round(y)}`;

  const brazo = (S: [number, number], H: [number, number]) => (
    <g>
      <line x1={S[0]} y1={S[1]} x2={H[0]} y2={H[1]} stroke={OUT} strokeWidth={70 + LW * 2} strokeLinecap="round" />
      <line x1={S[0]} y1={S[1]} x2={H[0]} y2={H[1]} stroke={col} strokeWidth={70} strokeLinecap="round" />
      <circle cx={H[0]} cy={H[1]} r={44} fill={col} stroke={OUT} strokeWidth={LW} />
    </g>
  );
  const pata = (lado: number) => {
    const fx = lado * 120 + lado * wk * 40, top = -120 - 10;
    return (
      <g key={lado}>
        <line x1={lado * 110} y1={top - 40} x2={fx} y2={-30} stroke={OUT} strokeWidth={80 + LW * 2} strokeLinecap="round" />
        <line x1={lado * 110} y1={top - 40} x2={fx} y2={-30} stroke={col} strokeWidth={80} strokeLinecap="round" />
        <ellipse cx={fx + lado * 20} cy={-22} rx={78} ry={36} fill={col} stroke={OUT} strokeWidth={LW} />
      </g>
    );
  };

  return (
    <g transform={`translate(${x + sh} ${y + bob}) scale(${s})`}>
      <defs><clipPath id={clipId}><ellipse cx={0} cy={cy} rx={rx} ry={ry} /></clipPath></defs>

      {/* alas (atrás) */}
      {b.alas === "insecto" && [-1, 1].map((l) => (
        <ellipse key={l} cx={l * (rx * 0.7)} cy={cy - ry * 0.6} rx={150} ry={230} fill="#DDF6FF" fillOpacity={0.85} stroke={OUT} strokeWidth={LW}
          transform={`rotate(${l * (35 + aleteo)} ${l * rx * 0.3} ${cy - ry * 0.4})`} />
      ))}
      {(b.alas === "pajaro" || b.alas === "murcielago") && [-1, 1].map((l) => (
        <path key={l} transform={`rotate(${l * aleteo} ${l * rx * 0.6} ${cy - ry * 0.3})`}
          d={b.alas === "pajaro"
            ? `M ${l * rx * 0.6} ${cy - ry * 0.4} Q ${l * (rx + 260)} ${cy - ry * 0.9} ${l * (rx + 220)} ${cy + 40} Q ${l * (rx + 100)} ${cy + 20} ${l * rx * 0.6} ${cy + 60} Z`
            : `M ${l * rx * 0.6} ${cy - ry * 0.4} L ${l * (rx + 300)} ${cy - ry * 0.8} L ${l * (rx + 230)} ${cy + 10} L ${l * (rx + 140)} ${cy - 40} L ${l * (rx + 80)} ${cy + 40} L ${l * rx * 0.6} ${cy + 60} Z`}
          fill={b.alas === "pajaro" ? col : "#4A3A5A"} stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />
      ))}

      {/* cola (atrás) */}
      {b.cola && b.cola !== "nada" && (
        <g>
          {b.cola === "larga" && <path d={`M ${rx * 0.6} ${cy + ry * 0.5} Q ${rx + 260} ${cy + ry * 0.2 + Math.sin(t * 3) * 40} ${rx + 200} ${cy - ry * 0.5}`} fill="none" stroke={OUT} strokeWidth={56 + LW * 2} strokeLinecap="round" />}
          {b.cola === "larga" && <path d={`M ${rx * 0.6} ${cy + ry * 0.5} Q ${rx + 260} ${cy + ry * 0.2 + Math.sin(t * 3) * 40} ${rx + 200} ${cy - ry * 0.5}`} fill="none" stroke={col} strokeWidth={56} strokeLinecap="round" />}
          {b.cola === "esponjada" && <ellipse cx={rx + 60} cy={cy + ry * 0.2} rx={130} ry={200} fill={col} stroke={OUT} strokeWidth={LW} transform={`rotate(${20 + Math.sin(t * 3) * 8} ${rx} ${cy + ry * 0.5})`} />}
          {b.cola === "pez" && <path d={`M ${rx * 0.7} ${cy + ry * 0.5} Q ${rx + 220} ${cy + ry * 0.6} ${rx + 300} ${cy + ry * 0.1 + Math.sin(t * 4) * 30} Q ${rx + 230} ${cy + ry * 0.9} ${rx * 0.6} ${cy + ry * 0.75} Z`} fill={col} stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />}
          {b.cola === "enrollada" && <path d={`M ${rx * 0.7} ${cy + ry * 0.6} Q ${rx + 140} ${cy + ry * 0.7} ${rx + 130} ${cy + ry * 0.3} Q ${rx + 120} ${cy + ry * 0.05} ${rx + 70} ${cy + ry * 0.2}`} fill="none" stroke={col} strokeWidth={36} strokeLinecap="round" />}
          {b.cola === "aguijon" && <path d={`M -40 ${cy + ry * 0.9} L 0 ${cy + ry + 120} L 40 ${cy + ry * 0.9} Z`} fill={OUT} />}
        </g>
      )}

      {/* patas */}
      {pata(-1)}{pata(1)}
      {b.patas === 6 && [-1, 1].map((l) => [0, 1].map((i) => (
        <path key={`${l}${i}`} d={`M ${l * rx * 0.85} ${cy + i * 80} l ${l * 120} ${40 + Math.sin(t * 8 + i) * 15} l ${l * 30} ${80}`} fill="none" stroke={OUT} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
      )))}

      {/* cuerpo */}
      {b.forma === "insecto" && <ellipse cx={0} cy={cy + ry * 0.55} rx={rx * 0.9} ry={ry * 0.6} fill={col} stroke={OUT} strokeWidth={LW} />}
      <ellipse cx={0} cy={cy} rx={rx} ry={ry} fill={col} stroke={OUT} strokeWidth={LW} />
      <g clipPath={`url(#${clipId})`}>
        {b.patron === "rayas" && [-2, -1, 0, 1, 2].map((i) => <rect key={i} x={-rx} y={cy + i * ry * 0.38 - 30} width={rx * 2} height={60} fill={cp} />)}
        {b.patron === "manchas" && [[-0.5, -0.4, 70], [0.45, -0.1, 90], [-0.2, 0.45, 60], [0.6, 0.6, 50]].map(([a, c, r], i) => <ellipse key={i} cx={a * rx} cy={cy + c * ry} rx={r} ry={r * 0.8} fill={cp} />)}
        {b.patron === "puntos" && Array.from({ length: 9 }, (_, i) => <circle key={i} cx={((i % 3) - 1) * rx * 0.55} cy={cy + (Math.floor(i / 3) - 1) * ry * 0.5} r={26} fill={cp} />)}
        <ellipse cx={0} cy={cy + ry * 0.25} rx={rx * 0.6} ry={ry * 0.6} fill={col2} />
      </g>
      <ellipse cx={0} cy={cy} rx={rx} ry={ry} fill="none" stroke={OUT} strokeWidth={LW} />
      {b.forma === "gusano" && [-0.3, 0.1, 0.5].map((f, i) => <path key={i} d={`M ${-rx * 0.85} ${cy + f * ry} Q 0 ${cy + f * ry + 30} ${rx * 0.85} ${cy + f * ry}`} fill="none" stroke={OUT} strokeWidth={8} opacity={0.5} />)}

      {/* brazos */}
      {brazo(SL, hL)}{brazo(SR, hR)}

      {/* cabeza */}
      <g transform={`translate(0 ${hy}) rotate(${tilt})`}>
        {b.cabeza === "branquias" && [-1, 1].map((l) => [-1, 0, 1].map((i) => (
          <path key={`${l}${i}`} d={`M ${l * HR * 0.85} ${i * 60} q ${l * 120} ${i * 70 - 30 + Math.sin(t * 5 + i) * 10} ${l * 170} ${i * 90 - 20}`} fill="none" stroke="#E2456A" strokeWidth={34} strokeLinecap="round" />
        )))}
        {b.cabeza === "melena" && <circle cx={0} cy={0} r={HR + 90} fill="#C9782A" stroke={OUT} strokeWidth={LW} />}
        {b.orejas && b.orejas !== "nada" && [-1, 1].map((l) => {
          const o = b.orejas;
          if (o === "gato") return <path key={l} d={`M ${l * 90} ${-HR * 0.8} L ${l * 200} ${-HR - 120} L ${l * 230} ${-HR * 0.35} Z`} fill={col} stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />;
          if (o === "conejo") return <ellipse key={l} cx={l * 100} cy={-HR - 150} rx={55} ry={180} fill={col} stroke={OUT} strokeWidth={LW} transform={`rotate(${l * 12} ${l * 100} ${-HR})`} />;
          if (o === "perro") return <ellipse key={l} cx={l * (HR + 10)} cy={-20} rx={70} ry={150} fill={b.colorPatron || col} stroke={OUT} strokeWidth={LW} transform={`rotate(${l * -15} ${l * HR} ${-HR * 0.5})`} />;
          const r = o === "raton" ? 120 : 80;
          return <circle key={l} cx={l * HR * 0.75} cy={-HR * 0.8} r={r} fill={col} stroke={OUT} strokeWidth={LW} />;
        })}
        <circle cx={0} cy={0} r={HR} fill={col} stroke={OUT} strokeWidth={LW} />
        {b.boca !== "pico" && <ellipse cx={0} cy={HR * 0.35} rx={HR * 0.62} ry={HR * 0.45} fill={col2} />}
        {b.cabeza === "antenas" && [-1, 1].map((l) => (
          <g key={l}>
            <path d={`M ${l * 70} ${-HR * 0.9} Q ${l * 120} ${-HR - 160} ${l * 190 + Math.sin(t * 6) * 10} ${-HR - 200}`} fill="none" stroke={OUT} strokeWidth={16} strokeLinecap="round" />
            <circle cx={l * 190 + Math.sin(t * 6) * 10} cy={-HR - 200} r={30} fill={b.colorPatron || col} stroke={OUT} strokeWidth={LW} />
          </g>
        ))}
        {b.cabeza === "cuernos" && [-1, 1].map((l) => <path key={l} d={`M ${l * 90} ${-HR * 0.85} Q ${l * 150} ${-HR - 140} ${l * 220} ${-HR - 120} Q ${l * 170} ${-HR - 40} ${l * 160} ${-HR * 0.7} Z`} fill="#F5E6C8" stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />)}
        {b.cabeza === "cresta" && <path d={`M -80 ${-HR + 10} L -50 ${-HR - 110} L 0 ${-HR - 20} L 40 ${-HR - 130} L 80 ${-HR + 10} Z`} fill="#F04452" stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />}

        {/* cara */}
        <g transform="translate(0 -40)">
          <Ojo x={-95} eyes={eyes} look={look} r={62} />
          <Ojo x={95} eyes={eyes} look={look} r={62} />
          <g stroke={OUT} strokeWidth={LW} strokeLinecap="round">
            <line x1={-150} y1={-95 + Math.min(0, brow) * 0.6} x2={-50} y2={-95 - brow} />
            <line x1={150} y1={-95 + Math.min(0, brow) * 0.6} x2={50} y2={-95 - brow} />
          </g>
        </g>
        <Boca mouth={mouth} y={70} tipo={b.boca || "normal"} color={col2} />
        {b.bigotes && [-1, 1].map((l) => [-1, 1].map((i) => <line key={`${l}${i}`} x1={l * 90} y1={60 + i * 18} x2={l * 260} y2={40 + i * 40} stroke={OUT} strokeWidth={7} strokeLinecap="round" />))}
        {sweat && <g fill="#7FD3FF" stroke={OUT} strokeWidth={8}>
          <path d={`M ${HR * 0.8} ${-HR * 0.3 + ((t * 120) % 90)} q 22 40 0 60 q -22 -20 0 -60 Z`} />
          <path d={`M ${-HR * 0.85} ${-HR * 0.1 + ((t * 100 + 40) % 90)} q 18 34 0 50 q -18 -16 0 -50 Z`} />
        </g>}
      </g>
    </g>
  );
};
