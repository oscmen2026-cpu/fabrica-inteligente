// Rig 2D del personaje del quiz (derivado del de Toño): cuerpos, peinados, sombreros, lentes y barbas distintos según el nombre.
// Rig 2D de Toño (derivado del de Rober) (coordenadas locales: origen entre los pies, cabeza en y≈-910).
import React from "react";
import { C, rnd } from "./util";
import { ASPECTO, Aspecto, Estampado, PROPORCION } from "./aspecto";

export type Eyes = "tired" | "open" | "wide" | "closed" | "x" | "sparkle" | "squint" | "up";
export type Mouth = "smile" | "grin" | "o" | "O" | "scream" | "chatter" | "clean" | "flat" | "disgust";
export type Hold = "controller" | "soap" | "collar" | "cup" | null;

export type TonoProps = {
  t: number;
  x: number; y: number; s?: number; rot?: number; pivotX?: number;
  outfit?: "shirt" | "robe" | "bare";
  eyes?: Eyes; look?: [number, number];
  mouth?: Mouth; brow?: number; browY?: number;
  handL?: [number, number]; handR?: [number, number];
  hold?: Hold; soapIn?: "L" | "R";
  tint?: number;     // 0..1 piel azul (frío)
  clean?: number;    // 0..1 brillo / sin manchas en la piel
  turban?: boolean; foam?: number; sweat?: boolean;
  tilt?: number; headDY?: number; walk?: number; // fase de caminata (0 = quieto)
  shiver?: number;
  smell?: number; flies?: number; fliesGo?: number;
  gafas?: number; cupName?: string; cupTurn?: number;
  bodyHidden?: boolean; // en la ducha solo se ve hombros+cabeza (el resto queda tras la mampara)
  aspecto?: Aspecto; // cuerpo y ropa; por defecto el del episodio (según el personaje y el tema)
};

const OUT = C.ink;
const LW = 12;

const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
};

// IK de dos huesos: codo hacia afuera
const ik = (S: [number, number], H: [number, number], L1: number, L2: number, side: number): [number, number] => {
  const dx = H[0] - S[0], dy = H[1] - S[1];
  const d = Math.min(Math.hypot(dx, dy), L1 + L2 - 1);
  const a = Math.atan2(dy, dx);
  const al = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const e1: [number, number] = [S[0] + L1 * Math.cos(a + al), S[1] + L1 * Math.sin(a + al)];
  const e2: [number, number] = [S[0] + L1 * Math.cos(a - al), S[1] + L1 * Math.sin(a - al)];
  return side < 0 ? (e1[0] < e2[0] ? e1 : e2) : (e1[0] > e2[0] ? e1 : e2);
};

const FLY = Array.from({ length: 4 }, (_, i) => ({ r: 230 + i * 38, sp: 1.6 + i * 0.45, ph: i * 1.9, cy: -1000 - (i % 2) * 90 }));

export const Controller: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d="M -125 -40 Q -125 -62 -95 -62 L 95 -62 Q 125 -62 125 -40 L 138 30 Q 142 62 110 58 Q 82 55 62 22 L -62 22 Q -82 55 -110 58 Q -142 62 -138 30 Z" fill="#2B2B33" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
    <rect x={-82} y={-30} width={14} height={40} rx={4} fill="#55556A" /><rect x={-95} y={-17} width={40} height={14} rx={4} fill="#55556A" />
    <circle cx={70} cy={-34} r={10} fill={C.yellow} /><circle cx={92} cy={-12} r={10} fill={C.red} /><circle cx={48} cy={-12} r={10} fill={C.blue} /><circle cx={70} cy={10} r={10} fill={C.green} />
  </g>
);

const Soap: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={-48} y={-30} width={96} height={60} rx={22} fill="#F59BC0" stroke={OUT} strokeWidth={9} />
    <rect x={-30} y={-18} width={34} height={10} rx={5} fill="#FFFFFF" opacity={0.7} />
  </g>
);

const Hand: React.FC<{ p: [number, number]; skin: string }> = ({ p, skin }) => (
  <g>
    <circle cx={p[0]} cy={p[1]} r={40} fill={skin} stroke={OUT} strokeWidth={LW} />
    <path d={`M ${p[0] - 18} ${p[1] + 10} q 18 12 36 0`} stroke={OUT} strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);

/** dibujo de la camiseta (sin letras ni logos), centrado en (0, -540) */
const Dibujo: React.FC<{ e: Estampado }> = ({ e }) => {
  const st = { stroke: OUT, strokeWidth: 8, strokeLinejoin: "round" as const };
  switch (e) {
    case "estrella": return <path d="M 0 -640 L 28 -572 L 100 -566 L 44 -520 L 62 -448 L 0 -488 L -62 -448 L -44 -520 L -100 -566 L -28 -572 Z" fill={C.yellow} {...st} />;
    case "palmera": return (<g>
      <path d="M -150 -440 Q 0 -500 150 -440 Z" fill="#F7D58A" {...st} />
      <path d="M 6 -452 Q 0 -540 22 -610" stroke={OUT} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d="M 6 -452 Q 0 -540 22 -610" stroke="#9A6A3A" strokeWidth={16} fill="none" strokeLinecap="round" />
      {[[-110, -590], [-80, -650], [110, -585], [90, -650]].map(([lx, ly], i) => <path key={i} d={`M 22 -612 Q ${(lx + 22) / 2} ${ly - 40} ${lx} ${ly}`} stroke="#2E9E5A" strokeWidth={26} fill="none" strokeLinecap="round" />)}
      <circle cx={-110} cy={-640} r={34} fill={C.yellow} {...st} />
    </g>);
    case "sol": return (<g>{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <line key={i} x1={Math.cos(a) * 70} y1={-545 + Math.sin(a) * 70} x2={Math.cos(a) * 105} y2={-545 + Math.sin(a) * 105} stroke={OUT} strokeWidth={14} strokeLinecap="round" />; })}<circle cx={0} cy={-545} r={58} fill={C.yellow} {...st} /></g>);
    case "avion": return <path d="M -120 -540 L 110 -560 Q 140 -560 130 -540 Q 140 -520 110 -520 L -120 -540 Z M -20 -548 L -70 -640 L -30 -640 L 40 -550 Z M -20 -530 L -70 -450 L -30 -450 L 40 -528 Z M -110 -545 L -140 -600 L -115 -600 L -80 -548 Z" fill="#FFFFFF" {...st} />;
    case "corazon": return <path d="M 0 -450 C -150 -540 -110 -650 -40 -640 C -15 -636 0 -615 0 -600 C 0 -615 15 -636 40 -640 C 110 -650 150 -540 0 -450 Z" fill={C.red} {...st} />;
    case "rayas": return <g>{[-640, -580, -520, -460].map((y) => <rect key={y} x={-238} y={y} width={476} height={26} fill="#2F5FB5" />)}</g>;
    case "copo": return <g stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round">{[0, 60, 120].map((a) => <line key={a} x1={0} y1={-640} x2={0} y2={-440} transform={`rotate(${a} 0 -540)`} />)}<circle cx={0} cy={-540} r={20} fill="#FFFFFF" /></g>;
    case "corbata": return <path d="M -24 -700 L 24 -700 L 16 -660 L 40 -500 L 0 -450 L -40 -500 L -16 -660 Z" fill={C.blue} {...st} />;
    case "nota": return <g><path d="M -40 -470 L -40 -620 L 60 -650 L 60 -500" stroke={OUT} strokeWidth={16} fill="none" strokeLinejoin="round" /><ellipse cx={-62} cy={-470} rx={34} ry={26} fill={OUT} /><ellipse cx={38} cy={-500} rx={34} ry={26} fill={OUT} /></g>;
    case "balon": return <g><circle cx={0} cy={-545} r={80} fill="#FFFFFF" {...st} /><path d="M 0 -575 L 28 -555 L 18 -522 L -18 -522 L -28 -555 Z" fill={OUT} /></g>;
    case "rombo": return <g>{[-120, 0, 120].map((x) => <path key={x} d={`M ${x} -610 L ${x + 50} -545 L ${x} -480 L ${x - 50} -545 Z`} fill={C.yellow} {...st} />)}</g>;
    case "flor": return <g>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 52} cy={-545 + Math.sin((a * Math.PI) / 180) * 52} r={40} fill="#FFFFFF" {...st} />)}<circle cx={0} cy={-545} r={34} fill={C.yellow} {...st} /></g>;
    case "bolitas": return <g fill="#FFFFFF" stroke={OUT} strokeWidth={4}>{[-640, -570, -500, -430].map((y, j) => [-160, -80, 0, 80, 160].map((x) => <circle key={x + "_" + y} cx={x + (j % 2) * 40 - 20} cy={y} r={14} />))}</g>;
    default: return null;
  }
};

/** ropa especial encima de la camisa (coordenadas del cuerpo, ya escaladas) */
const RopaEncima: React.FC<{ A: Aspecto; skin: string }> = ({ A, skin }) => {
  const st = { stroke: OUT, strokeWidth: LW, strokeLinejoin: "round" as const };
  const rc = A.ropaColor ?? "#5B8FD6";
  switch (A.ropa) {
    case "overol": return (<g>
      <path d="M -150 -620 L 150 -620 L 170 -330 L -170 -330 Z" fill={rc} {...st} />
      <rect x={-60} y={-580} width={120} height={80} rx={10} fill={mix(rc, "#000000", 0.15)} stroke={OUT} strokeWidth={7} />
      <path d="M -140 -616 L -170 -712 M 140 -616 L 170 -712" stroke={OUT} strokeWidth={48} strokeLinecap="round" />
      <path d="M -140 -616 L -170 -712 M 140 -616 L 170 -712" stroke={rc} strokeWidth={28} strokeLinecap="round" />
      <circle cx={-120} cy={-596} r={16} fill={C.yellow} stroke={OUT} strokeWidth={6} /><circle cx={120} cy={-596} r={16} fill={C.yellow} stroke={OUT} strokeWidth={6} />
      <rect x={-140} y={-300} width={70} height={60} rx={6} fill="#F2C14E" stroke={OUT} strokeWidth={6} transform="rotate(-8 -105 -270)" />
      <path d="M -134 -296 l 10 8 M -110 -300 l 10 8 M -86 -304 l 10 8" stroke={OUT} strokeWidth={4} />
    </g>);
    case "elegante": return (<g>
      <path d="M -120 -716 L -10 -716 L -60 -640 Z M 120 -716 L 10 -716 L 60 -640 Z" fill="#FFFFFF" {...st} />
      <path d="M 0 -700 L -70 -740 L -70 -660 Z M 0 -700 L 70 -740 L 70 -660 Z" fill={rc} stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
      <circle cx={0} cy={-700} r={18} fill={rc} stroke={OUT} strokeWidth={7} />
      {[-610, -530, -450].map((y) => <circle key={y} cx={0} cy={y} r={10} fill={OUT} opacity={0.6} />)}
    </g>);
    case "vestido": return (<g>
      <path d="M -120 -716 Q -60 -650 0 -700 Q 60 -650 120 -716 L 60 -720 Q 0 -690 -60 -720 Z" fill="#FFFFFF" {...st} />
      <g fill="#FFFFFF" stroke={OUT} strokeWidth={4}>{[-220, -140, -60, 20, 100, 180].map((x, i) => <circle key={x} cx={x + 20} cy={i % 2 ? -250 : -200} r={14} />)}</g>
    </g>);
    case "delantal": return (<g>
      <path d="M -110 -560 L 110 -560 L 150 -170 Q 0 -150 -150 -170 Z" fill={rc} {...st} />
      <path d="M -150 -170 Q -120 -140 -90 -168 Q -60 -140 -30 -166 Q 0 -140 30 -166 Q 60 -140 90 -168 Q 120 -140 150 -170" stroke={C.pink} strokeWidth={12} fill="none" />
      <rect x={-60} y={-330} width={120} height={80} rx={12} fill="#F7C6D9" stroke={OUT} strokeWidth={7} />
      <path d="M -110 -560 L -150 -716 M 110 -560 L 150 -716" stroke={rc} strokeWidth={18} />
      <path d="M -130 -460 L -250 -440" stroke={rc} strokeWidth={16} strokeLinecap="round" />
    </g>);
    case "tirantes": return (<g>
      <path d="M -150 -716 L -230 -690 Q -270 -600 -232 -560 Q -170 -600 -150 -716 Z" fill={skin} {...st} />
      <path d="M 150 -716 L 230 -690 Q 270 -600 232 -560 Q 170 -600 150 -716 Z" fill={skin} {...st} />
      <ellipse cx={70} cy={-470} rx={46} ry={34} fill="#E8D9A8" opacity={0.9} />
      <circle cx={-90} cy={-540} r={16} fill="#E8D9A8" />
    </g>);
    case "saco": return (<g>
      <path d="M -150 -716 L -228 -690 Q -276 -560 -250 -300 L -50 -300 L -40 -560 Z" fill={rc} {...st} />
      <path d="M 150 -716 L 228 -690 Q 276 -560 250 -300 L 50 -300 L 40 -560 Z" fill={rc} {...st} />
      <path d="M -150 -716 L -90 -600 L -130 -580 L -40 -480 M 150 -716 L 90 -600 L 130 -580 L 40 -480" stroke={OUT} strokeWidth={8} fill="none" strokeLinejoin="round" />
      <circle cx={-70} cy={-420} r={14} fill={OUT} /><circle cx={-70} cy={-350} r={14} fill={OUT} />
      <rect x={-200} y={-440} width={80} height={14} rx={6} fill={OUT} opacity={0.5} /><rect x={130} y={-640} width={70} height={60} rx={8} fill="#FFFFFF" stroke={OUT} strokeWidth={6} />
    </g>);
    default: return null;
  }
};

/** cosas en la mano */
const ObjetoMano: React.FC<{ o?: string; p: [number, number]; t: number }> = ({ o, p, t }) => {
  const st = { stroke: OUT, strokeWidth: 9, strokeLinejoin: "round" as const };
  const [x, y] = p;
  switch (o) {
    case "paleta": return (<g>
      <line x1={x} y1={y - 20} x2={x} y2={y - 170} stroke="#FFFFFF" strokeWidth={14} />
      <line x1={x} y1={y - 20} x2={x} y2={y - 170} stroke={OUT} strokeWidth={4} opacity={0.4} />
      <circle cx={x} cy={y - 220} r={64} fill={C.pink} {...st} />
      <path d={`M ${x} ${y - 220} m -40 0 a 40 40 0 1 1 40 40 a 26 26 0 1 1 -26 -26 a 12 12 0 1 1 12 12`} stroke="#FFFFFF" strokeWidth={9} fill="none" transform={`rotate(${t * 40} ${x} ${y - 220})`} />
    </g>);
    case "chancla": return (<g transform={`translate(${x} ${y - 60}) rotate(-25)`}>
      <ellipse cx={0} cy={0} rx={50} ry={110} fill="#3FA9F5" {...st} />
      <path d="M -40 -30 Q 0 20 40 -30" stroke="#F04452" strokeWidth={16} fill="none" />
    </g>);
    case "torta": return (<g transform={`translate(${x} ${y - 70})`}>
      <path d="M -90 10 Q -90 -60 0 -64 Q 90 -60 90 10 Z" fill="#E8A85C" {...st} />
      <rect x={-96} y={6} width={192} height={18} rx={8} fill="#5DBB63" stroke={OUT} strokeWidth={6} />
      <rect x={-92} y={22} width={184} height={18} rx={6} fill="#F04452" stroke={OUT} strokeWidth={6} />
      <path d="M -90 40 L 90 40 Q 90 74 0 74 Q -90 74 -90 40 Z" fill="#E8A85C" {...st} />
      {[-50, 0, 50].map((sx) => <ellipse key={sx} cx={sx} cy={-36} rx={8} ry={4} fill="#FFF4D6" />)}
    </g>);
    case "libro": return (<g transform={`translate(${x + 10} ${y - 60}) rotate(-8)`}>
      <rect x={-70} y={-90} width={140} height={180} rx={10} fill="#C0392B" {...st} />
      <rect x={-50} y={-70} width={100} height={30} rx={6} fill="#F2D45C" stroke={OUT} strokeWidth={5} />
      <line x1={-56} y1={-90} x2={-56} y2={90} stroke={OUT} strokeWidth={6} />
    </g>);
    default: return null;
  }
};

const EyeShape: React.FC<{ cx: number; eyes: Eyes; look: [number, number]; t: number; side: number; skin: string }> = ({ cx, eyes, look, t, side, skin }) => {
  const cy = -5;
  const blink = ((t * 30) % 100) < 4 && eyes !== "x" && eyes !== "closed";
  if (eyes === "x") return (<g stroke={OUT} strokeWidth={13} strokeLinecap="round"><line x1={cx - 28} y1={cy - 26} x2={cx + 28} y2={cy + 26} /><line x1={cx + 28} y1={cy - 26} x2={cx - 28} y2={cy + 26} /></g>);
  if (eyes === "closed" || blink) return <path d={`M ${cx - 34} ${cy} Q ${cx} ${cy + 22} ${cx + 34} ${cy}`} stroke={OUT} strokeWidth={11} fill="none" strokeLinecap="round" />;
  if (eyes === "squint") return <path d={`M ${cx - 34} ${cy + 6} Q ${cx} ${cy - 20} ${cx + 34} ${cy + 6}`} stroke={OUT} strokeWidth={11} fill="none" strokeLinecap="round" />;
  const ry = eyes === "wide" ? 44 : 38, rx = eyes === "wide" ? 42 : 38;
  const pr = eyes === "wide" ? 13 : 16;
  const lk: [number, number] = eyes === "up" ? [look[0] - 0.3 * side, -0.9] : look;
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#FFFFFF" stroke={OUT} strokeWidth={6} />
      <circle cx={cx + lk[0] * 14} cy={cy + lk[1] * 14} r={pr} fill={OUT} />
      <circle cx={cx + lk[0] * 14 + 5} cy={cy + lk[1] * 14 - 6} r={5} fill="#FFFFFF" />
      {eyes === "sparkle" && <path d={`M ${cx + 18} ${cy - 30} l 5 12 l 12 5 l -12 5 l -5 12 l -5 -12 l -12 -5 l 12 -5 z`} fill={C.yellow} stroke={OUT} strokeWidth={3} />}
      {eyes === "tired" && (
        <path d={`M ${cx - rx - 4} ${cy - ry - 4} L ${cx + rx + 4} ${cy - ry - 4} L ${cx + rx + 4} ${cy - 2 + side * 4} Q ${cx} ${cy + 4} ${cx - rx - 4} ${cy - 2 - side * 4} Z`} fill={skin} stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
      )}
    </g>
  );
};

const MouthShape: React.FC<{ m: Mouth; t: number }> = ({ m, t }) => {
  const y = 112;
  switch (m) {
    case "smile": return <path d={`M -55 ${y} Q 0 ${y + 34} 55 ${y}`} stroke={OUT} strokeWidth={9} fill="none" strokeLinecap="round" />;
    case "flat": return <path d={`M -40 ${y + 8} L 40 ${y + 8}`} stroke={OUT} strokeWidth={9} strokeLinecap="round" />;
    case "disgust": return <path d={`M -50 ${y + 12} q 12 -14 25 0 t 25 0 t 25 0 t 25 0`} stroke={OUT} strokeWidth={9} fill="none" strokeLinecap="round" />;
    case "o": return <ellipse cx={0} cy={y + 8} rx={17} ry={21} fill="#5A1E22" stroke={OUT} strokeWidth={8} />;
    case "O": return (<g><ellipse cx={0} cy={y + 12} rx={30} ry={38} fill="#5A1E22" stroke={OUT} strokeWidth={9} /><ellipse cx={0} cy={y + 34} rx={16} ry={9} fill={C.red} /></g>);
    case "scream": return (<g><path d={`M -62 ${y - 10} Q 0 ${y - 24} 62 ${y - 10} Q 66 ${y + 70} 0 ${y + 82} Q -66 ${y + 70} -62 ${y - 10} Z`} fill="#5A1E22" stroke={OUT} strokeWidth={9} /><ellipse cx={0} cy={y + 58} rx={30} ry={13} fill={C.red} /><rect x={-44} y={y - 16} width={88} height={16} rx={5} fill="#F2D45C" /></g>);
    case "chatter": {
      const o = Math.sin(t * 60) > 0 ? 4 : 0;
      return (<g transform={`translate(${o - 2} 0)`}><rect x={-62} y={y - 16} width={124} height={44} rx={14} fill="#FFFFFF" stroke={OUT} strokeWidth={8} />
        <line x1={-62} y1={y + 6} x2={62} y2={y + 6} stroke={OUT} strokeWidth={5} />
        {[-31, 0, 31].map((xx) => <line key={xx} x1={xx} y1={y - 14} x2={xx} y2={y + 26} stroke={OUT} strokeWidth={4} />)}</g>);
    }
    default: { // grin / clean
      const teeth = m === "clean" ? "#FFFFFF" : "#F2D45C";
      return (<g>
        <path d={`M -72 ${y - 4} Q 0 ${y + 76} 72 ${y - 4} Z`} fill="#5A1E22" stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
        <path d={`M -64 ${y + 2} L 64 ${y + 2} L 56 ${y + 18} L -56 ${y + 18} Z`} fill={teeth} />
        {m === "grin" && <rect x={-12} y={y + 2} width={14} height={18} fill="#5A1E22" />}
      </g>);
    }
  }
};

/** pelo, sombrero y detalles de la cabeza (coordenadas de la cabeza: centro 0,0; radio ≈ 215×196) */
const Peinado: React.FC<{ A: Aspecto; capa: "atras" | "frente" }> = ({ A, capa }) => {
  const pe = A.peinado ?? (A.mujer ? "largo" : "puntas");
  const st = { stroke: OUT, strokeWidth: LW, strokeLinejoin: "round" as const };
  const brillo = mix(A.pelo, "#FFFFFF", 0.3);
  const gorro = (A.sombrero ?? "nada") !== "nada";
  if (capa === "atras") {
    if (pe === "largo") return <path d="M -230 -20 C -250 200 -260 330 -200 360 L 200 360 C 260 330 250 200 230 -20 Z" fill={A.pelo} {...st} />;
    if (pe === "coleta") return <path d="M 150 -170 C 330 -170 360 60 300 260 C 280 300 240 290 250 250 C 290 80 260 -60 120 -110 Z" fill={A.pelo} {...st} />;
    if (pe === "trenzas") return <g>{[-1, 1].map((sd) => <g key={sd}>{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={sd * (205 + i * 6)} cy={60 + i * 62} rx={44 - i * 2} ry={40} fill={A.pelo} {...st} />)}
      <circle cx={sd * 232} cy={370} r={20} fill={C.pink} stroke={OUT} strokeWidth={7} /></g>)}</g>;
    if (pe === "rizado" && A.mujer) return <g>{Array.from({ length: 12 }, (_, i) => { const a = Math.PI * (-1.15 + i * 0.118); return <circle key={i} cx={Math.cos(a) * 235} cy={-20 + Math.sin(a) * 225} r={78} fill={A.pelo} {...st} />; })}</g>;
    return null;
  }
  // capa del frente
  const casco = "M -214 6 C -238 -150 -150 -228 0 -228 C 150 -228 238 -150 214 6 L 200 -40 Q 120 -126 0 -132 Q -120 -126 -200 -40 Z";
  const pelo = (() => {
    switch (pe) {
      case "puntas": return (<g>
        <path d="M -214 6 C -238 -150 -150 -228 0 -228 C 150 -228 238 -150 214 6 L 196 -58 L 172 -96 L 140 -80 L 110 -116 L 75 -88 L 40 -122 L 5 -90 L -30 -124 L -65 -92 L -100 -118 L -135 -88 L -170 -102 L -196 -58 Z" fill={A.pelo} {...st} />
        <path d="M -120 -190 Q -40 -215 40 -200" stroke={brillo} strokeWidth={16} fill="none" strokeLinecap="round" /></g>);
      case "raya": return (<g>
        <path d="M -214 6 C -240 -170 -120 -234 20 -228 C 160 -224 238 -150 214 6 L 202 -50 Q 150 -140 -60 -150 L -90 -110 Q -170 -100 -202 -40 Z" fill={A.pelo} {...st} />
        <path d="M -60 -150 Q -70 -190 -50 -222" stroke={OUT} strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d="M 20 -205 Q 100 -200 160 -170" stroke={brillo} strokeWidth={14} fill="none" strokeLinecap="round" /></g>);
      case "copete": return (<g>
        <path d={casco} fill={A.pelo} {...st} />
        <path d="M -170 -150 C -150 -320 120 -330 170 -220 C 120 -250 60 -240 30 -170 Z" fill={A.pelo} {...st} />
        <path d="M -90 -250 Q 20 -300 110 -260" stroke={brillo} strokeWidth={14} fill="none" strokeLinecap="round" /></g>);
      case "calvo": return (<g>
        <path d="M -216 40 Q -236 -40 -196 -90 L -176 -20 Q -190 20 -200 50 Z" fill={A.pelo} {...st} />
        <path d="M 216 40 Q 236 -40 196 -90 L 176 -20 Q 190 20 200 50 Z" fill={A.pelo} {...st} />
        <path d="M -80 -165 Q 0 -190 70 -170" stroke="#FFFFFF" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.6} /></g>);
      case "canoso": return (<g>
        {[-1, 1].map((sd) => <g key={sd}>{[[190, -90, 46], [215, -30, 50], [205, 40, 40]].map(([x, y, r], i) => <circle key={i} cx={sd * x} cy={y} r={r} fill={A.pelo} {...st} />)}</g>)}
        <path d="M -70 -170 Q 0 -190 60 -175" stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.6} />
        <path d="M -60 -140 Q 0 -150 60 -140 M -40 -118 Q 0 -126 40 -118" stroke={OUT} strokeWidth={5} fill="none" opacity={0.5} strokeLinecap="round" /></g>);
      case "rizado": return (<g>
        <path d={casco} fill={A.pelo} {...st} />
        {Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1.05 + i * 0.09); return <circle key={i} cx={Math.cos(a) * 205} cy={-20 + Math.sin(a) * 200} r={58} fill={A.pelo} {...st} />; })}
        <path d={casco} fill={A.pelo} /></g>);
      case "cresta": return (<g>
        <path d={casco} fill={mix(A.pelo, "#FFFFFF", 0.55)} {...st} opacity={0.9} />
        <path d="M -50 -110 L -60 -250 L -20 -200 L 0 -320 L 25 -205 L 70 -270 L 55 -110 Z" fill={A.pelo} {...st} /></g>);
      case "chongo": return (<g>
        <circle cx={0} cy={-250} r={86} fill={A.pelo} {...st} />
        {!A.mono && <path d="M -60 -190 Q 0 -170 60 -190" stroke={C.pink} strokeWidth={18} fill="none" strokeLinecap="round" />}
        <path d="M -214 6 C -238 -150 -150 -230 0 -230 C 150 -230 238 -150 214 6 L 196 -40 Q 120 -150 0 -150 Q -120 -150 -196 -40 Z" fill={A.pelo} {...st} />
        <path d="M -110 -200 Q -40 -222 30 -212" stroke={brillo} strokeWidth={14} fill="none" strokeLinecap="round" /></g>);
      case "coleta": case "largo": case "trenzas": return (<g>
        <path d="M -214 6 C -238 -150 -150 -230 0 -230 C 150 -230 238 -150 214 6 L 190 -70 Q 140 -110 70 -100 L 40 -140 L 0 -96 Q -110 -120 -190 -60 Z" fill={A.pelo} {...st} />
        <path d="M -120 -190 Q -40 -215 40 -200" stroke={brillo} strokeWidth={14} fill="none" strokeLinecap="round" />
        {pe !== "trenzas" && !gorro && !A.mono && <circle cx={150} cy={-170} r={46} fill={C.pink} stroke={OUT} strokeWidth={10} />}</g>);
      default: return null;
    }
  })();
  const sc = A.sombreroColor ?? C.red;
  const hat = (() => {
    switch (A.sombrero) {
      case "gorra": return (<g>
        <path d="M -222 -40 C -240 -270 240 -270 222 -40 Q 0 -90 -222 -40 Z" fill={sc} {...st} />
        <path d="M -40 -70 Q 140 -90 300 -40 Q 310 -10 270 -4 Q 120 -30 -30 -24 Z" fill={mix(sc, "#000000", 0.2)} {...st} />
        <circle cx={0} cy={-232} r={16} fill={sc} stroke={OUT} strokeWidth={7} />
        <path d="M -150 -150 Q -60 -200 40 -190" stroke="#FFFFFF" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.4} /></g>);
      case "vaquero": return (<g>
        <ellipse cx={0} cy={-150} rx={340} ry={62} fill={sc} {...st} />
        <path d="M -170 -160 C -180 -330 -60 -320 0 -290 C 60 -320 180 -330 170 -160 Q 0 -130 -170 -160 Z" fill={sc} {...st} />
        <path d="M -168 -186 Q 0 -160 168 -186 L 170 -160 Q 0 -134 -170 -160 Z" fill={OUT} />
        <path d="M -300 -165 Q -340 -200 -330 -230" stroke={OUT} strokeWidth={8} fill="none" opacity={0} /></g>);
      case "gorro": return (<g>
        <path d="M -222 -40 C -240 -300 240 -300 222 -40 Z" fill={sc} {...st} />
        {[-140, -70, 0, 70, 140].map((x) => <line key={x} x1={x} y1={-60} x2={x * 0.6} y2={-230} stroke={mix(sc, "#000000", 0.25)} strokeWidth={8} />)}
        <rect x={-236} y={-90} width={472} height={70} rx={30} fill={mix(sc, "#FFFFFF", 0.3)} {...st} />
        <circle cx={0} cy={-290} r={46} fill="#FFFFFF" {...st} /></g>);
      case "boina": return (<g>
        <path d="M -250 -110 C -260 -260 220 -280 250 -140 Q 40 -60 -250 -110 Z" fill={sc} {...st} />
        <rect x={-10} y={-268} width={20} height={30} rx={8} fill={sc} stroke={OUT} strokeWidth={7} /></g>);
      case "palma": return (<g>
        <ellipse cx={0} cy={-150} rx={300} ry={58} fill="#E8C97A" {...st} />
        <path d="M -160 -160 C -170 -320 170 -320 160 -160 Q 0 -130 -160 -160 Z" fill="#E8C97A" {...st} />
        <path d="M -162 -190 Q 0 -165 162 -190 L 164 -164 Q 0 -138 -164 -164 Z" fill="#C0392B" />
        <g stroke="#B8954A" strokeWidth={6} opacity={0.8}>{[-220, -140, -60, 60, 140, 220].map((x) => <line key={x} x1={x} y1={-128} x2={x * 0.92} y2={-170} />)}{[-100, -30, 40, 110].map((x) => <line key={"c" + x} x1={x} y1={-200} x2={x * 0.8} y2={-280} />)}</g>
      </g>);
      default: return null;
    }
  })();
  const mono = A.mono ? (<g transform="translate(150 -210) rotate(15)">
    <path d="M 0 0 L -95 -60 L -95 60 Z M 0 0 L 95 -60 L 95 60 Z" fill={A.mono} stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
    <circle cx={0} cy={0} r={28} fill={A.mono} stroke={OUT} strokeWidth={9} />
  </g>) : null;
  return <g>{pelo}{hat}{mono}</g>;
};

/** lentes redondos, barba, pecas y arrugas (encima de la cara) */
const Detalles: React.FC<{ A: Aspecto; skin: string }> = ({ A, skin }) => (
  <g>
    {A.pecas && <g fill={mix(skin, "#6A3A1E", 0.45)}>{[[-160, 40], [-140, 62], [-120, 38], [160, 40], [140, 62], [120, 38]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} />)}</g>}
    {A.cuerpo === "abuelo" || A.cuerpo === "senora" ? <path d="M -180 70 Q -168 90 -175 110 M 180 70 Q 168 90 175 110" stroke={OUT} strokeWidth={5} fill="none" opacity={0.45} strokeLinecap="round" /> : null}
    {A.lentes && <g>
      <circle cx={-95} cy={-5} r={64} fill="#FFFFFF" fillOpacity={0.18} stroke={OUT} strokeWidth={11} />
      <circle cx={95} cy={-5} r={64} fill="#FFFFFF" fillOpacity={0.18} stroke={OUT} strokeWidth={11} />
      <path d="M -32 -10 Q 0 -26 32 -10" stroke={OUT} strokeWidth={10} fill="none" />
      <line x1={-158} y1={-14} x2={-208} y2={-24} stroke={OUT} strokeWidth={9} /><line x1={158} y1={-14} x2={208} y2={-24} stroke={OUT} strokeWidth={9} />
      <path d="M -128 -40 L -100 -50 M 62 -40 L 90 -50" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
    </g>}
  </g>
);

export const Tono: React.FC<TonoProps> = (p) => {
  const {
    t, x, y, s = 0.9, rot = 0, pivotX = 0, outfit = "shirt", eyes = "open", look = [0, 0], mouth = "smile",
    brow = 0, browY = 0, hold = null, tint = 0, clean = 0, turban = false, foam = 0, sweat = false,
    tilt = 0, headDY = 0, walk = 0, shiver = 0, smell = 0, flies = 0, fliesGo = 0, bodyHidden = false, soapIn = "R", gafas = 0, cupName = "", cupTurn = 1,
  } = p;
  const A = p.aspecto ?? ASPECTO;
  const P = PROPORCION[A.cuerpo ?? "normal"] ?? PROPORCION.normal;
  const bx = P.ancho, by = P.alto, cab = P.cabeza;
  const skin = mix(mix(A.piel, "#E9C59C", clean * 0.6), "#A9D3EE", tint);
  const breathe = Math.sin(t * 2.4) * 4;
  const sh = shiver ? Math.sin(t * 70) * 6 * shiver : 0;
  const wk = walk ? Math.sin(walk * Math.PI * 2) : 0;
  const bob = walk ? -Math.abs(Math.sin(walk * Math.PI * 2)) * 18 : 0;
  // manos: las coordenadas de la escena son para el cuerpo normal; se ajustan a las proporciones de este cuerpo
  const hL0 = p.handL ?? [-95, -470];
  const hR0 = p.handR ?? [95, -470];
  const hL: [number, number] = [hL0[0] * bx, hL0[1] * by], hR: [number, number] = [hR0[0] * bx, hR0[1] * by];
  const SL: [number, number] = [-205 * bx, (-680 + breathe * 0.5) * by], SR: [number, number] = [205 * bx, (-680 + breathe * 0.5) * by];
  const eL = ik(SL, hL, 150 * by, 160 * by, -1), eR = ik(SR, hR, 150 * by, 160 * by, 1);
  const sleeve = outfit === "robe" ? C.robe : outfit === "bare" || A.ropa === "tirantes" ? skin : A.ropa === "saco" ? (A.ropaColor ?? A.camisa) : A.camisa;
  const headY = -716 * by - 194 * cab + breathe + headDY;
  const gruesoBrazo = Math.pow(bx, 0.6);
  // camisa larga (tapa la panza): señoras, abuelos, niños y mujeres
  const larga = A.mujer || A.cuerpo === "senora" || A.cuerpo === "abuelo" || A.cuerpo === "nino";

  const arm = (S: [number, number], E: [number, number], H: [number, number]) => (
    <g>
      <line x1={S[0]} y1={S[1]} x2={E[0]} y2={E[1]} stroke={OUT} strokeWidth={96 * gruesoBrazo + LW * 2} strokeLinecap="round" />
      <line x1={E[0]} y1={E[1]} x2={H[0]} y2={H[1]} stroke={OUT} strokeWidth={66 * gruesoBrazo + LW * 2} strokeLinecap="round" />
      <line x1={E[0]} y1={E[1]} x2={H[0]} y2={H[1]} stroke={skin} strokeWidth={66 * gruesoBrazo} strokeLinecap="round" />
      <line x1={S[0]} y1={S[1]} x2={E[0]} y2={E[1]} stroke={sleeve} strokeWidth={96 * gruesoBrazo} strokeLinecap="round" />
      <Hand p={H} skin={skin} />
    </g>
  );

  const headTf = `translate(0 ${headY}) rotate(${tilt}) scale(${cab})`;
  const tf = `translate(${x + sh} ${y + bob}) scale(${s}) rotate(${rot} ${pivotX} 0)`;
  const panza = P.panza;
  return (
    <g transform={tf}>
      {/* pelo de atrás (largo, coleta, trenzas) */}
      {!turban && <g transform={headTf}><Peinado A={A} capa="atras" /></g>}
      <g transform={`scale(${bx} ${by})`}>
        {!bodyHidden && <Legs outfit={outfit} wk={wk} skin={skin} pants={A.falda ? skin : A.pantalon} shoe={A.zapato} corto={A.ropa === "elegante"} />}
        {/* falda */}
        {!bodyHidden && outfit === "shirt" && A.falda && <path d="M -236 -350 L 236 -350 L 286 -150 Q 0 -118 -286 -150 Z" fill={A.pantalon} stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />}
        {/* torso */}
        {outfit === "shirt" && (
          <g>
            {!larga && <>
              <ellipse cx={0} cy={-372 + breathe * 0.4 + panza * 20} rx={232 + panza * 20} ry={108 + panza * 42} fill={skin} stroke={OUT} strokeWidth={LW} />
              <path d={`M -14 ${-352 + panza * 40} q 14 12 28 0`} stroke={OUT} strokeWidth={7} fill="none" strokeLinecap="round" />
              {!A.falda && <path d="M -232 -335 L 232 -335 L 226 -300 L -226 -300 Z" fill={A.pantalon} stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />}
            </>}
            {larga
              ? <path d={`M -150 -716 Q 0 -682 150 -716 L 228 -690 Q ${276 + panza * 30} -560 ${262 + panza * 30} -420 Q ${256 + panza * 20} -330 236 -320 Q 0 ${-300 + panza * 20} -236 -320 Q ${-256 - panza * 20} -330 ${-262 - panza * 30} -420 Q ${-276 - panza * 30} -560 -228 -690 Z`}
                fill={A.camisa} stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />
              : <path d={`M -150 -716 Q 0 -682 150 -716 L 228 -690 Q 276 -560 258 -430 L 246 ${-400 + breathe * 0.4}
              L 210 -388 L 175 -404 L 140 -386 L 100 -404 L 60 -388 L 20 -404 L -20 -386 L -60 -404 L -100 -388 L -140 -404 L -180 -387 L -215 -402
              L -246 ${-400 + breathe * 0.4} Q -276 -560 -228 -690 Z`} fill={A.camisa} stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />}
            {/* el dibujo no se estira: se compensa la escala del cuerpo */}
            <g transform={`translate(0 -545) scale(${Math.min(1, 1 / bx)} ${1 / by}) scale(${Math.min(bx, by)}) translate(0 545)`}><Dibujo e={A.estampado} /></g>
            {A.collar && <g>{Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (0.15 + i * 0.07); return <circle key={i} cx={Math.cos(a) * 150} cy={-720 + Math.sin(a) * 90} r={14} fill="#FFFDF7" stroke={OUT} strokeWidth={5} />; })}</g>}
            <RopaEncima A={A} skin={skin} />
          </g>
        )}
        {outfit === "robe" && (
          <g>
            <path d="M -150 -716 Q 0 -690 150 -716 L 232 -690 Q 286 -480 262 -180 L -262 -180 Q -286 -480 -232 -690 Z" fill={C.robe} stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />
            <path d="M -110 -712 L 0 -520 L 110 -712 Z" fill={skin} stroke={OUT} strokeWidth={9} strokeLinejoin="round" />
            <path d="M -120 -714 L 0 -505 L 40 -180" stroke="#FFFFFF" strokeWidth={22} fill="none" />
            <path d="M 120 -714 L 0 -505" stroke="#FFFFFF" strokeWidth={22} fill="none" />
            <rect x={-268} y={-420} width={536} height={40} rx={14} fill="#5FA6D6" stroke={OUT} strokeWidth={9} />
            <path d="M 60 -380 l -20 110 l 34 0 z" fill="#5FA6D6" stroke={OUT} strokeWidth={8} strokeLinejoin="round" />
          </g>
        )}
        {outfit === "bare" && (
          <path d="M -150 -716 Q 0 -690 150 -716 L 228 -690 Q 276 -560 258 -300 L -258 -300 Q -276 -560 -228 -690 Z" fill={skin} stroke={OUT} strokeWidth={LW} />
        )}
      </g>
      {/* olor */}
      {smell > 0 && <Smell t={t} a={smell} />}
      {/* cabeza */}
      <g transform={headTf}>
        <circle cx={-210} cy={10} r={38} fill={skin} stroke={OUT} strokeWidth={LW} />
        <circle cx={210} cy={10} r={38} fill={skin} stroke={OUT} strokeWidth={LW} />
        <ellipse cx={0} cy={0} rx={215} ry={196} fill={skin} stroke={OUT} strokeWidth={LW} />
        <ellipse cx={-150} cy={68} rx={40} ry={22} fill="#F08A8A" opacity={0.55 + clean * 0.2} />
        <ellipse cx={150} cy={68} rx={40} ry={22} fill="#F08A8A" opacity={0.55 + clean * 0.2} />
        {/* barba (debajo de la boca) */}
        {A.barba && <path d="M -206 20 Q -200 200 0 214 Q 200 200 206 20 Q 170 110 90 118 Q 40 90 0 92 Q -40 90 -90 118 Q -170 110 -206 20 Z" fill={A.pelo} stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />}
        {/* pelo y sombrero */}
        {!turban && <Peinado A={A} capa="frente" />}
        {turban && (
          <g>
            <path d="M -222 0 C -250 -250 250 -250 222 0 Q 0 -78 -222 0 Z" fill="#FFFFFF" stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />
            <path d="M -200 -60 Q 0 -120 200 -60" stroke="#F7A8C6" strokeWidth={14} fill="none" />
            <path d="M -140 -170 Q 0 -200 140 -170" stroke="#F7A8C6" strokeWidth={14} fill="none" />
            <path d="M 60 -205 q 60 -70 120 -10 q -40 30 -100 30 z" fill="#FFFFFF" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
          </g>
        )}
        {A.mujer && <g>
          <circle cx={-212} cy={58} r={14} fill={C.yellow} stroke={OUT} strokeWidth={6} />
          <circle cx={212} cy={58} r={14} fill={C.yellow} stroke={OUT} strokeWidth={6} />
        </g>}
        {foam > 0 && <Foam a={foam} t={t} />}
        {/* cejas (canosas en los abuelos) */}
        <g transform={`translate(0 ${browY})`}>
          <rect x={-150} y={-112} width={112} height={24} rx={12} fill={A.cuerpo === "abuelo" ? A.pelo : OUT} stroke={OUT} strokeWidth={A.cuerpo === "abuelo" ? 5 : 0} transform={`rotate(${brow} -94 -100)`} />
          <rect x={38} y={-112} width={112} height={24} rx={12} fill={A.cuerpo === "abuelo" ? A.pelo : OUT} stroke={OUT} strokeWidth={A.cuerpo === "abuelo" ? 5 : 0} transform={`rotate(${-brow} 94 -100)`} />
        </g>
        <EyeShape cx={-95} eyes={eyes} look={look} t={t} side={-1} skin={skin} />
        <EyeShape cx={95} eyes={eyes} look={look} t={t + 0.01} side={1} skin={skin} />
        {A.mujer && eyes !== "closed" && eyes !== "x" && eyes !== "squint" && (
          <g stroke={OUT} strokeWidth={8} strokeLinecap="round">
            <line x1={-140} y1={-34} x2={-160} y2={-52} /><line x1={140} y1={-34} x2={160} y2={-52} />
          </g>
        )}
        <Detalles A={A} skin={skin} />
        {/* gafas de sol */}
        {gafas > 0 && (
          <g transform={`translate(0 ${(1 - gafas) * -260})`} opacity={Math.min(1, gafas * 2)}>
            <path d="M -182 -52 L -14 -52 L -24 30 Q -40 52 -100 50 Q -168 48 -176 20 Z" fill="#151515" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
            <path d="M 182 -52 L 14 -52 L 24 30 Q 40 52 100 50 Q 168 48 176 20 Z" fill="#151515" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
            <line x1={-14} y1={-44} x2={14} y2={-44} stroke={OUT} strokeWidth={12} />
            <path d="M -150 -36 L -100 -36" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
            <path d="M 50 -36 L 100 -36" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
          </g>
        )}
        {/* nariz y boca */}
        <path d={A.cuerpo === "abuelo" || A.cuerpo === "gordito" ? "M -24 44 Q 0 86 24 44" : "M -14 50 Q 0 72 14 50"} stroke={OUT} strokeWidth={8} fill={A.cuerpo === "abuelo" || A.cuerpo === "gordito" ? mix(skin, "#C0605A", 0.25) : "none"} strokeLinecap="round" />
        {A.bigote && <path d="M -86 92 Q -40 66 0 84 Q 40 66 86 92 Q 50 104 0 96 Q -50 104 -86 92 Z" fill={A.pelo} stroke={OUT} strokeWidth={7} strokeLinejoin="round" />}
        <MouthShape m={mouth} t={t} />
        {sweat && (
          <g fill="#7EC8F2" stroke={OUT} strokeWidth={6}>
            <path d={`M -232 ${-70 + ((t * 40) % 40)} q 16 26 0 38 q -16 -12 0 -38 z`} />
            <path d={`M 236 ${-40 + ((t * 40 + 20) % 40)} q 16 26 0 38 q -16 -12 0 -38 z`} />
          </g>
        )}
      </g>
      {/* brazos y objetos */}
      {arm(SL, eL, hL)}
      {arm(SR, eR, hR)}
      <ObjetoMano o={A.objeto} p={hR} t={t} />
      {hold === "controller" && <Controller x={(hL[0] + hR[0]) / 2} y={(hL[1] + hR[1]) / 2 + 6} />}
      {hold === "cup" && <Cup x={hR[0]} y={hR[1] - 70} name={cupName} turn={cupTurn} />}
      {hold === "soap" && (soapIn === "R" ? <Soap x={hR[0]} y={hR[1] - 30} r={-20 + Math.sin(t * 18) * 12} /> : <Soap x={hL[0]} y={hL[1] - 30} r={20} />)}
      {flies > 0 && <Flies t={t} a={flies} go={fliesGo} />}
    </g>
  );
};

/** altura de la cabeza (centro) de un personaje sobre sus pies, en unidades locales (multiplícala por s) */
export const altoCabeza = (a: Aspecto = ASPECTO) => { const P = PROPORCION[a.cuerpo ?? "normal"] ?? PROPORCION.normal; return 716 * P.alto + 194 * P.cabeza; };


const Legs: React.FC<{ outfit: string; wk: number; skin: string; pants: string; shoe: string; corto?: boolean }> = ({ outfit, wk, skin, pants, shoe, corto }) => {
  const up = (side: number) => Math.max(0, wk * side) * 34;
  const leg = (side: number) => {
    const lift = up(side);
    const x0 = side < 0 ? -165 : 25, x1 = side < 0 ? -25 : 165;
    return (
      <g key={side} transform={`translate(0 ${-lift})`}>
        {outfit === "robe"
          ? <rect x={x0 + 22} y={-200} width={x1 - x0 - 44} height={170} fill={skin} stroke={OUT} strokeWidth={LW} />
          : <path d={`M ${x0} -320 L ${x1} -320 L ${x1 - 6} -40 L ${x0 + 6} -40 Z`} fill={pants} stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />}
        {corto && outfit !== "robe" && <g>
          <path d={`M ${x0 + 12} -200 L ${x1 - 12} -200 L ${x1 - 12} -46 L ${x0 + 12} -46 Z`} fill={skin} stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />
          <rect x={x0 + 10} y={-110} width={x1 - x0 - 20} height={60} fill="#FFFFFF" stroke={OUT} strokeWidth={8} />
          <path d={`M ${x0 - 4} -320 L ${x1 + 4} -320 L ${x1 + 8} -190 L ${x0 - 8} -190 Z`} fill={pants} stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />
        </g>}
        {outfit !== "robe" && !corto && <line x1={(x0 + x1) / 2} y1={-250} x2={(x0 + x1) / 2 + 6} y2={-80} stroke={OUT} strokeWidth={5} opacity={0.5} />}
        <ellipse cx={(x0 + x1) / 2 + side * 14} cy={-28} rx={88} ry={34} fill={outfit === "robe" ? "#F59BC0" : shoe} stroke={OUT} strokeWidth={LW} />
      </g>
    );
  };
  return <g>{leg(-1)}{leg(1)}</g>;
};

const Smell: React.FC<{ t: number; a: number }> = ({ t, a }) => (
  <g stroke={C.smell} strokeWidth={10} fill="none" strokeLinecap="round" opacity={a}>
    {[[-290, -560], [290, -600], [-250, -800], [270, -840]].map(([sx, sy], i) => {
      const o = ((t * 0.9 + i * 0.27) % 1);
      const yy = sy - o * 120;
      return <path key={i} opacity={Math.sin(o * Math.PI)} d={`M ${sx} ${yy} q ${18 * (i % 2 ? 1 : -1)} -25 0 -50 q ${-18 * (i % 2 ? 1 : -1)} -25 0 -50`} />;
    })}
  </g>
);

const Foam: React.FC<{ a: number; t: number }> = ({ a, t }) => {
  const R2 = rnd(31);
  const pts = Array.from({ length: 16 }, () => [(R2() - 0.5) * 380, -150 - R2() * 90, 34 + R2() * 30]);
  return (
    <g opacity={Math.min(1, a * 1.4)}>
      {pts.map(([px, py, r], i) => <circle key={i} cx={px} cy={py + Math.sin(t * 3 + i) * 3} r={r * Math.min(1, a * 1.2 + (i % 3) * 0.1)} fill="#FFFFFF" stroke={OUT} strokeWidth={7} />)}
      {pts.map(([px, py, r], i) => <circle key={"b" + i} cx={px} cy={py} r={r * 0.82 * Math.min(1, a * 1.2)} fill="#FFFFFF" />)}
    </g>
  );
};

const Flies: React.FC<{ t: number; a: number; go: number }> = ({ t, a, go }) => (
  <g opacity={a}>
    {FLY.map((f, i) => {
      const ang = t * f.sp + f.ph;
      const fx = Math.cos(ang) * f.r + go * (900 + i * 160);
      const fy = f.cy + Math.sin(ang * 1.7) * 60 - go * (500 + i * 90);
      const flap = Math.sin(t * 90 + i) > 0 ? 1 : 0.6;
      return (
        <g key={i} transform={`translate(${fx} ${fy})`}>
          <ellipse cx={-9} cy={-12} rx={11} ry={7 * flap} fill="#DDEBF2" stroke={OUT} strokeWidth={3} />
          <ellipse cx={9} cy={-12} rx={11} ry={7 * flap} fill="#DDEBF2" stroke={OUT} strokeWidth={3} />
          <circle r={10} fill={OUT} />
          <path d="M 12 -4 q 16 6 8 18" stroke={OUT} strokeWidth={2} fill="none" opacity={0.5} />
        </g>
      );
    })}
  </g>
);

/** vaso de café para llevar con el nombre escrito a plumón; turn 0 = de lado, 1 = nombre de frente */
export const Cup: React.FC<{ x: number; y: number; name?: string; turn?: number; s?: number }> = ({ x, y, name = "", turn = 1, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -62 -110 L 62 -110 L 50 110 L -50 110 Z" fill="#FFFFFF" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -58 -40 L 58 -40 L 54 30 L -54 30 Z" fill="#8B5A2B" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-74} y={-138} width={148} height={34} rx={10} fill="#3A2A22" stroke={OUT} strokeWidth={9} />
    {name && <text x={0} y={84} textAnchor="middle" fontFamily="Comic Sans MS, TnInter, sans-serif" fontWeight={900} fontSize={46} fill={C.red} opacity={turn} transform={`scale(${0.3 + 0.7 * turn} 1)`}>{name}</text>}
    <circle cx={0} cy={-5} r={20} fill="#FFFFFF" opacity={0.25} />
  </g>
);
