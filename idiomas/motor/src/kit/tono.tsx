// Rig 2D de Toño (derivado del de Rober) (coordenadas locales: origen entre los pies, cabeza en y≈-910).
import React from "react";
import { C, rnd } from "./util";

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

const EyeShape: React.FC<{ cx: number; eyes: Eyes; look: [number, number]; t: number; side: number }> = ({ cx, eyes, look, t, side }) => {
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
        <path d={`M ${cx - rx - 4} ${cy - ry - 4} L ${cx + rx + 4} ${cy - ry - 4} L ${cx + rx + 4} ${cy - 2 + side * 4} Q ${cx} ${cy + 4} ${cx - rx - 4} ${cy - 2 - side * 4} Z`} fill={C.skin} stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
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

export const Tono: React.FC<TonoProps> = (p) => {
  const {
    t, x, y, s = 0.9, rot = 0, pivotX = 0, outfit = "shirt", eyes = "open", look = [0, 0], mouth = "smile",
    brow = 0, browY = 0, hold = null, tint = 0, clean = 0, turban = false, foam = 0, sweat = false,
    tilt = 0, headDY = 0, walk = 0, shiver = 0, smell = 0, flies = 0, fliesGo = 0, bodyHidden = false, soapIn = "R", gafas = 0, cupName = "", cupTurn = 1,
  } = p;
  const skin = mix(mix(C.skin, "#E9C59C", clean * 0.6), "#A9D3EE", tint);
  const breathe = Math.sin(t * 2.4) * 4;
  const sh = shiver ? Math.sin(t * 70) * 6 * shiver : 0;
  const wk = walk ? Math.sin(walk * Math.PI * 2) : 0;
  const bob = walk ? -Math.abs(Math.sin(walk * Math.PI * 2)) * 18 : 0;
  // poses de manos por defecto: sujetando el mando
  const hL = p.handL ?? [-95, -470];
  const hR = p.handR ?? [95, -470];
  const SL: [number, number] = [-205, -680 + breathe * 0.5], SR: [number, number] = [205, -680 + breathe * 0.5];
  const eL = ik(SL, hL, 150, 160, -1), eR = ik(SR, hR, 150, 160, 1);
  const sleeve = outfit === "robe" ? C.robe : outfit === "bare" ? skin : C.shirt;
  const headY = -910 + breathe + headDY;

  const arm = (S: [number, number], E: [number, number], H: [number, number]) => (
    <g>
      <line x1={S[0]} y1={S[1]} x2={E[0]} y2={E[1]} stroke={OUT} strokeWidth={96 + LW * 2} strokeLinecap="round" />
      <line x1={E[0]} y1={E[1]} x2={H[0]} y2={H[1]} stroke={OUT} strokeWidth={66 + LW * 2} strokeLinecap="round" />
      <line x1={E[0]} y1={E[1]} x2={H[0]} y2={H[1]} stroke={skin} strokeWidth={66} strokeLinecap="round" />
      <line x1={S[0]} y1={S[1]} x2={E[0]} y2={E[1]} stroke={sleeve} strokeWidth={96} strokeLinecap="round" />
      <Hand p={H} skin={skin} />
    </g>
  );

  const tf = `translate(${x + sh} ${y + bob}) scale(${s}) rotate(${rot} ${pivotX} 0)`;
  return (
    <g transform={tf}>
      {/* moscas (antes del cuerpo las de atrás) */}
      {!bodyHidden && <Legs outfit={outfit} wk={wk} skin={skin} />}
      {/* torso */}
      {outfit === "shirt" && (
        <g>
          <ellipse cx={0} cy={-372 + breathe * 0.4} rx={232} ry={108} fill={skin} stroke={OUT} strokeWidth={LW} />
          <path d="M -14 -352 q 14 12 28 0" stroke={OUT} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M -232 -335 L 232 -335 L 226 -300 L -226 -300 Z" fill={C.pants} stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />
          <path d={`M -150 -716 Q 0 -682 150 -716 L 228 -690 Q 276 -560 258 -430 L 246 ${-400 + breathe * 0.4}
            L 210 -388 L 175 -404 L 140 -386 L 100 -404 L 60 -388 L 20 -404 L -20 -386 L -60 -404 L -100 -388 L -140 -404 L -180 -387 L -215 -402
            L -246 ${-400 + breathe * 0.4} Q -276 -560 -228 -690 Z`} fill={C.shirt} stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />
          <text x={0} y={-520} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={120} fill="#FFFFFF" stroke={OUT} strokeWidth={8} style={{ paintOrder: "stroke" }}>I <tspan fill={C.red}>♥</tspan> NY</text>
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
      {/* olor */}
      {smell > 0 && <Smell t={t} a={smell} />}
      {/* cabeza */}
      <g transform={`translate(0 ${headY}) rotate(${tilt})`}>
        <circle cx={-210} cy={10} r={38} fill={skin} stroke={OUT} strokeWidth={LW} />
        <circle cx={210} cy={10} r={38} fill={skin} stroke={OUT} strokeWidth={LW} />
        <ellipse cx={0} cy={0} rx={215} ry={196} fill={skin} stroke={OUT} strokeWidth={LW} />
        {/* barba incipiente y granos (se aclaran al ducharse: los granos se quedan, el sudor no) */}
        <ellipse cx={-150} cy={68} rx={40} ry={22} fill="#F08A8A" opacity={0.55 + clean * 0.2} />
        <ellipse cx={150} cy={68} rx={40} ry={22} fill="#F08A8A" opacity={0.55 + clean * 0.2} />
        {/* pelo */}
        {!turban && (
          <g>
            <path d="M -214 6 C -238 -150 -150 -228 0 -228 C 150 -228 238 -150 214 6 L 196 -58 L 172 -96 L 140 -80 L 110 -116 L 75 -88 L 40 -122 L 5 -90 L -30 -124 L -65 -92 L -100 -118 L -135 -88 L -170 -102 L -196 -58 Z"
              fill="#3B2414" stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />
            <path d="M -120 -190 Q -40 -215 40 -200" stroke="#7A5236" strokeWidth={16} fill="none" strokeLinecap="round" />
          </g>
        )}
        {turban && (
          <g>
            <path d="M -222 0 C -250 -250 250 -250 222 0 Q 0 -78 -222 0 Z" fill="#FFFFFF" stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />
            <path d="M -200 -60 Q 0 -120 200 -60" stroke="#F7A8C6" strokeWidth={14} fill="none" />
            <path d="M -140 -170 Q 0 -200 140 -170" stroke="#F7A8C6" strokeWidth={14} fill="none" />
            <path d="M 60 -205 q 60 -70 120 -10 q -40 30 -100 30 z" fill="#FFFFFF" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
          </g>
        )}
        {foam > 0 && <Foam a={foam} t={t} />}
        {/* cejas */}
        <g transform={`translate(0 ${browY})`}>
          <rect x={-150} y={-112} width={112} height={24} rx={12} fill={OUT} transform={`rotate(${brow} -94 -100)`} />
          <rect x={38} y={-112} width={112} height={24} rx={12} fill={OUT} transform={`rotate(${-brow} 94 -100)`} />
        </g>
        {/* ojos dentro de las gafas */}
        <EyeShape cx={-95} eyes={eyes} look={look} t={t} side={-1} />
        <EyeShape cx={95} eyes={eyes} look={look} t={t + 0.01} side={1} />
        {/* gafas */}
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
        <path d="M -14 50 Q 0 72 14 50" stroke={OUT} strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d="M -86 92 Q -40 66 0 84 Q 40 66 86 92 Q 50 104 0 96 Q -50 104 -86 92 Z" fill="#3B2414" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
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
      {hold === "controller" && <Controller x={(hL[0] + hR[0]) / 2} y={(hL[1] + hR[1]) / 2 + 6} />}
      {hold === "cup" && <Cup x={hR[0]} y={hR[1] - 70} name={cupName} turn={cupTurn} />}
      {hold === "soap" && (soapIn === "R" ? <Soap x={hR[0]} y={hR[1] - 30} r={-20 + Math.sin(t * 18) * 12} /> : <Soap x={hL[0]} y={hL[1] - 30} r={20} />)}
      {flies > 0 && <Flies t={t} a={flies} go={fliesGo} />}
    </g>
  );
};

const Legs: React.FC<{ outfit: string; wk: number; skin: string }> = ({ outfit, wk, skin }) => {
  const up = (side: number) => Math.max(0, wk * side) * 34;
  const leg = (side: number) => {
    const lift = up(side);
    const x0 = side < 0 ? -165 : 25, x1 = side < 0 ? -25 : 165;
    return (
      <g key={side} transform={`translate(0 ${-lift})`}>
        {outfit === "robe"
          ? <rect x={x0 + 22} y={-200} width={x1 - x0 - 44} height={170} fill={skin} stroke={OUT} strokeWidth={LW} />
          : <path d={`M ${x0} -320 L ${x1} -320 L ${x1 - 6} -40 L ${x0 + 6} -40 Z`} fill={C.pants} stroke={OUT} strokeWidth={LW} strokeLinejoin="round" />}
        {outfit !== "robe" && <line x1={(x0 + x1) / 2} y1={-250} x2={(x0 + x1) / 2 + 6} y2={-80} stroke={OUT} strokeWidth={5} opacity={0.5} />}
        <ellipse cx={(x0 + x1) / 2 + side * 14} cy={-28} rx={88} ry={34} fill={outfit === "robe" ? "#F59BC0" : C.shoe} stroke={OUT} strokeWidth={LW} />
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
