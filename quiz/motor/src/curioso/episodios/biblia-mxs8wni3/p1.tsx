// Pregunta 1 (Biblia): un anciano lleva la cuenta de sus años con rayas en una tabla de madera.
// Un solo lugar para las 4 tomas: un cuarto de adobe al atardecer, con ventana, lámpara de aceite y la tabla en el muro.
import React from "react";
import { INK, P, k, io, lerp, osc, azar, tono, sacude, clamp, Camara, Cielo, CIELO_ATARDECER, Sol, Onoma, Signos, Brillos, Vineta, Sombra } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= colores del mini video =================
const C = {
  muro: "#E4B77C", muroOsc: "#C9955A", piedra: "#EDC892",
  piso: "#A8703C", pisoOsc: "#86552A",
  madera: "#B9803F", maderaClara: "#D29A55", maderaOsc: "#7A4A22",
  tunica: "#C2603A", manto: "#F1E2BE", barba: "#F7F7F2", barbaSom: "#CDD1DC",
  piel: P.piel, carbon: "#2E2230", polvo: "#EFE3C8",
};

// ================= la tabla con las rayas =================
const TB_W = 430, TB_H = 310;
type Marca = { x1: number; y1: number; x2: number; y2: number; fila: number; g: number };
const MARCAS: Marca[] = (() => {
  const out: Marca[] = [];
  for (let f = 0; f < 7; f++) {
    for (let c = 0; c < 7; c++) {
      if (f === 6 && c > 3) continue;
      const gx = 20 + c * 58, gy = 22 + f * 40, g = f * 7 + c;
      const n = f === 6 && c === 3 ? 3 : 5;
      for (let i = 0; i < Math.min(n, 4); i++) {
        const j = f * 100 + c * 10 + i;
        out.push({ x1: gx + i * 9 + (azar(j) - 0.5) * 3, y1: gy + (azar(j + 1) - 0.5) * 3, x2: gx + i * 9 + (azar(j + 2) - 0.5) * 5, y2: gy + 28 + (azar(j + 3) - 0.5) * 3, fila: f, g });
      }
      if (n === 5) out.push({ x1: gx - 5, y1: gy + 22, x2: gx + 33, y2: gy + 6, fila: f, g });
    }
  }
  return out;
})();
/** la raya nueva (la 4.ª del último grupo) */
const NUEVA = { x: 20 + 3 * 58 + 3 * 9, y1: 22 + 6 * 40, y2: 22 + 6 * 40 + 28 };
const wob = (i: number) => Math.sin(i * 2.7) * 1.3;

/** tabla de madera colgada; geometría en píxeles (X, Y = esquina, S = escala) para que el contorno no engorde */
const Tabla: React.FC<{ X: number; Y: number; S: number; polvo?: number; barre?: number; nueva?: number; cuenta?: number }> = ({ X, Y, S, polvo = 0.75, barre = 0, nueva = 1, cuenta = -9 }) => {
  const px = (v: number) => X + v * S, py = (v: number) => Y + v * S;
  const sw = 2 + S * 1.6, tram = TB_H / 3;
  const pts: string[] = [];
  if (nueva > 0) {
    const nP = 10, last = Math.floor(nueva * nP);
    for (let i = 0; i <= last; i++) pts.push(`${i ? "L" : "M"} ${px(NUEVA.x + wob(i))} ${py(NUEVA.y1 + (NUEVA.y2 - NUEVA.y1) * (i / nP))}`);
    pts.push(`L ${px(NUEVA.x + wob(nueva * nP))} ${py(NUEVA.y1 + (NUEVA.y2 - NUEVA.y1) * nueva)}`);
  }
  return (
    <g>
      <rect x={px(10)} y={py(12)} width={TB_W * S} height={TB_H * S} rx={8 * S} fill="#000000" opacity={0.18} />
      {[0, 1, 2].map((i) => <rect key={i} x={px(0)} y={py(i * tram)} width={TB_W * S} height={tram * S} fill={i === 1 ? C.madera : C.maderaClara} stroke={C.maderaOsc} strokeWidth={2 + S} />)}
      {Array.from({ length: 9 }, (_, i) => {
        const fy = (i % 3) * tram + 18 + azar(i + 40) * 66, x0 = azar(i + 60) * 180;
        return <path key={i} d={`M ${px(x0)} ${py(fy)} q ${60 * S} ${-6 * S} ${120 * S} 0 t ${120 * S} 0`} stroke={C.maderaOsc} strokeWidth={1.5 + S} fill="none" opacity={0.35} />;
      })}
      {[[360, 58], [80, 248], [300, 186]].map(([a, b], i) => <ellipse key={i} cx={px(a)} cy={py(b)} rx={10 * S} ry={5 * S} fill="none" stroke={C.maderaOsc} strokeWidth={1.5 + S} opacity={0.5} />)}
      <rect x={px(0)} y={py(0)} width={TB_W * S} height={TB_H * S} rx={6 * S} fill="none" stroke={INK} strokeWidth={5 + S} />
      {[[12, 12], [TB_W - 12, 12], [12, TB_H - 12], [TB_W - 12, TB_H - 12]].map(([a, b], i) => <circle key={i} cx={px(a)} cy={py(b)} r={4.5 * S} fill="#9AA3B5" stroke={INK} strokeWidth={2 + S * 0.8} />)}
      {MARCAS.map((m, i) => {
        const gl = clamp((cuenta - m.g) / 1.5);
        return (
          <g key={i}>
            {gl > 0 && <line x1={px(m.x1)} y1={py(m.y1)} x2={px(m.x2)} y2={py(m.y2)} stroke={P.amarillo} strokeWidth={sw + 9} strokeLinecap="round" opacity={0.85 * gl} />}
            <line x1={px(m.x1)} y1={py(m.y1)} x2={px(m.x2)} y2={py(m.y2)} stroke={C.carbon} strokeWidth={sw} strokeLinecap="round" opacity={0.42 + 0.58 * (m.fila / 6)} />
          </g>
        );
      })}
      {pts.length > 1 && <path d={pts.join(" ")} stroke={C.carbon} strokeWidth={sw + 0.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      {/* polvo acumulado */}
      <rect x={px(0)} y={py(0)} width={TB_W * S} height={TB_H * S} rx={6 * S} fill="#E9DCBF" opacity={0.3 * polvo * (1 - barre)} />
      <path d={`M ${px(4)} ${py(3)} Q ${px(60)} ${py(-6)} ${px(120)} ${py(2)} Q ${px(200)} ${py(-8)} ${px(280)} ${py(2)} Q ${px(360)} ${py(-7)} ${px(426)} ${py(3)} Z`} fill={C.polvo} stroke={INK} strokeWidth={2} opacity={polvo * (1 - barre)} />
      {Array.from({ length: 80 }, (_, i) => {
        const u = azar(i + 200), v = azar(i + 300);
        const q = clamp((barre * 1.5 - u) / 0.5);
        if (q >= 1) return null;
        const dx = (q * 140 + q * q * 120) * S, dy = -(q * 60 + azar(i + 500) * q * 80) * S;
        return <circle key={i} cx={px(u * TB_W) + dx} cy={py(v * TB_H) + dy} r={(1.5 + azar(i + 400) * 3) * S} fill={C.polvo} opacity={0.8 * polvo * (1 - q)} />;
      })}
    </g>
  );
};

// ================= el lugar =================
const Muro: React.FC = () => (
  <g>
    <rect x={-400} y={-400} width={1760} height={1400} fill={C.muro} />
    {Array.from({ length: 12 }, (_, f) => (
      <g key={f}>
        {Array.from({ length: 11 }, (_, c) => {
          const x = -120 + c * 120 + (f % 2) * 60, y = -90 + f * 60, j = f * 11 + c;
          return <rect key={c} x={x + 4} y={y + 4} width={112} height={52} rx={14} fill={azar(j) > 0.55 ? C.piedra : tono(C.muro, 1.03)} stroke={C.muroOsc} strokeWidth={3} />;
        })}
      </g>
    ))}
  </g>
);
const Cantaro: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#C8693A" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Sombra x={0} y={0} w={44} />
    <path d="M -16 -100 L 16 -100 L 14 -86 Q 46 -70 42 -36 Q 38 -4 0 0 Q -38 -4 -42 -36 Q -46 -70 -14 -86 Z" fill={c} {...L} />
    <rect x={-20} y={-108} width={40} height={10} rx={4} fill={tono(c, 0.85)} {...L} strokeWidth={4} />
    <path d="M -38 -52 Q 0 -42 38 -52" stroke={tono(c, 1.35)} strokeWidth={6} fill="none" />
    <path d="M -36 -38 Q 0 -28 36 -38" stroke={tono(c, 0.75)} strokeWidth={4} fill="none" />
    <ellipse cx={-22} cy={-62} rx={5} ry={12} fill="#FFFFFF" opacity={0.35} />
  </g>
);
const VENT = "M 50 330 L 50 170 Q 50 100 140 100 Q 230 100 230 170 L 230 330 Z";
const Cuarto: React.FC<{ t: number }> = ({ t }) => {
  const fl = 1 + 0.14 * osc(t, 4.3) + 0.07 * osc(t, 9.1);
  const hoja = osc(t, 0.5) * 4;
  return (
    <g>
      <Muro />
      {/* ventana al atardecer */}
      <defs><clipPath id="p1-ventana"><path d={VENT} /></clipPath></defs>
      <g clipPath="url(#p1-ventana)">
        <Cielo colores={CIELO_ATARDECER} hasta={330} />
        <Sol x={176} y={262} r={26} t={t} />
        {[0, 1].map((i) => { const bx = 70 + i * 40 + t * 30, by = 150 + i * 18 + osc(t, 1.2, i * 0.4) * 4; return <path key={i} d={`M ${bx} ${by} q 6 -7 12 0 q 6 -7 12 0`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />; })}
        <path d="M 30 300 Q 90 262 150 292 Q 200 268 260 290 L 260 360 L 30 360 Z" fill="#E59A52" {...L} strokeWidth={4} />
        <path d="M 30 318 Q 120 296 260 320 L 260 360 L 30 360 Z" fill="#D07F3E" {...L} strokeWidth={4} />
        <path d="M 92 314 Q 86 262 100 222" stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
        <path d="M 92 314 Q 86 262 100 222" stroke={C.maderaOsc} strokeWidth={5} fill="none" strokeLinecap="round" />
        <g transform={`rotate(${hoja} 100 222)`}>
          {[[-46, 8], [-30, -22], [34, -18], [48, 12]].map(([a, b], i) => <path key={i} d={`M 100 222 Q ${100 + a * 0.5} ${222 + b - 16} ${100 + a} ${222 + b} Q ${100 + a * 0.5} ${222 + b - 4} 100 222 Z`} fill="#3E9A4E" stroke={INK} strokeWidth={3} strokeLinejoin="round" />)}
        </g>
      </g>
      <path d={VENT} fill="none" stroke={INK} strokeWidth={24} strokeLinejoin="round" />
      <path d={VENT} fill="none" stroke={C.maderaClara} strokeWidth={14} strokeLinejoin="round" />
      <rect x={34} y={326} width={212} height={20} rx={6} fill={C.maderaClara} {...L} />
      {/* repisa con un rollo y un tazón */}
      <rect x={290} y={160} width={170} height={12} rx={3} fill={C.maderaClara} {...L} strokeWidth={4} />
      <path d="M 310 172 l 0 18 l 16 -18 Z M 440 172 l 0 18 l -16 -18 Z" fill={C.maderaOsc} {...L} strokeWidth={3} />
      <rect x={306} y={136} width={70} height={24} rx={12} fill="#F3E3B5" {...L} strokeWidth={4} />
      <circle cx={306} cy={148} r={13} fill={C.maderaOsc} {...L} strokeWidth={3} /><circle cx={376} cy={148} r={13} fill={C.maderaOsc} {...L} strokeWidth={3} />
      <path d="M 398 138 L 458 138 Q 454 160 428 160 Q 402 160 398 138 Z" fill="#C8693A" {...L} strokeWidth={4} />
      {/* zócalo y piso */}
      <rect x={-400} y={452} width={1760} height={22} fill={C.muroOsc} stroke={INK} strokeWidth={4} />
      <rect x={-400} y={472} width={1760} height={600} fill={C.piso} stroke={INK} strokeWidth={5} />
      {[506, 548, 600].map((yy, i) => <g key={i}><line x1={-400} y1={yy} x2={1360} y2={yy} stroke={C.pisoOsc} strokeWidth={3} />{Array.from({ length: 7 }, (_, j) => <line key={j} x1={-60 + j * 180 + i * 70} y1={yy - (i === 0 ? 34 : 42)} x2={-60 + j * 180 + i * 70} y2={yy} stroke={C.pisoOsc} strokeWidth={3} />)}</g>)}
      {/* rayo de luz de la ventana */}
      <path d="M 52 330 L 228 330 L 700 640 L 300 640 Z" fill="#FFE9A8" opacity={0.2} />
      {/* alfombra */}
      <path d="M 340 528 L 700 528 L 740 596 L 300 596 Z" fill="#B83B3B" {...L} />
      <path d="M 360 540 L 690 540 L 718 584 L 330 584 Z" fill="none" stroke={P.amarillo} strokeWidth={5} strokeLinejoin="round" />
      {[420, 520, 620].map((xx) => <path key={xx} d={`M ${xx} 548 l 16 14 l -16 14 l -16 -14 Z`} fill={P.amarillo} stroke={INK} strokeWidth={3} />)}
      {/* cántaros */}
      <Cantaro x={110} y={566} />
      <Cantaro x={172} y={572} s={0.72} c="#B85C30" />
      {/* banquito con lámpara de aceite */}
      <Sombra x={260} y={562} w={50} />
      <path d="M 228 492 L 220 560 M 292 492 L 300 560" stroke={INK} strokeWidth={13} strokeLinecap="round" />
      <path d="M 228 492 L 220 560 M 292 492 L 300 560" stroke={C.maderaOsc} strokeWidth={6} strokeLinecap="round" />
      <rect x={214} y={480} width={92} height={16} rx={5} fill={C.maderaClara} {...L} strokeWidth={4} />
      <circle cx={292} cy={446} r={70 * fl} fill="#FFD27A" opacity={0.22} />
      <path d="M 228 480 Q 226 458 258 456 L 290 460 Q 300 462 296 470 Q 290 482 258 482 Z" fill="#C8693A" {...L} strokeWidth={4} />
      <g transform={`translate(292 458) scale(${0.9 + 0.1 * fl} ${fl})`}>
        <path d="M 0 0 Q -12 -14 0 -36 Q 12 -14 0 0 Z" fill={P.amarillo} stroke={INK} strokeWidth={3} />
        <path d="M 0 -2 Q -5 -8 0 -18 Q 5 -8 0 -2 Z" fill={P.naranja} />
      </g>
      {/* canasta con rollos */}
      <Sombra x={900} y={570} w={60} />
      <rect x={874} y={470} width={20} height={70} rx={10} fill="#F3E3B5" {...L} strokeWidth={4} transform="rotate(-12 884 520)" />
      <rect x={902} y={462} width={20} height={76} rx={10} fill="#F3E3B5" {...L} strokeWidth={4} transform="rotate(10 912 520)" />
      <path d="M 852 508 L 948 508 L 938 570 L 862 570 Z" fill="#D9A45A" {...L} />
      {[524, 540, 556].map((yy) => <path key={yy} d={`M 856 ${yy} L 944 ${yy}`} stroke={C.maderaOsc} strokeWidth={3} />)}
      {/* motas de polvo en la luz */}
      {Array.from({ length: 16 }, (_, i) => {
        const x = 110 + azar(i + 30) * 420 + t * (6 + azar(i) * 10), y = 200 + azar(i + 60) * 330 + osc(t, 0.3 + azar(i) * 0.3, azar(i + 9)) * 10;
        return <circle key={i} cx={x} cy={y} r={2 + azar(i + 90) * 2.5} fill="#FFF6D6" opacity={0.75} />;
      })}
    </g>
  );
};

// ================= el anciano (mira a la derecha; pies en x, y) =================
const REPOSO: [number, number] = [46, -128];
const Anciano: React.FC<{ x: number; y: number; s?: number; t: number; camina?: boolean; mano?: [number, number]; inclina?: number; mejilla?: number; soplando?: boolean }> = ({ x, y, s = 1, t, camina = false, mano = REPOSO, inclina = 0, mejilla = 0, soplando = false }) => {
  const f = camina ? osc(t, 1.6) : 0;
  const bob = camina ? -Math.abs(f) * 5 : 0;
  const ba = osc(t, 0.6) * 3;
  const [hx, hy] = mano;
  const sx = 24, sy = -212;
  const ex = (sx + hx) / 2 + 8, ey = (sy + hy) / 2 + 36;
  const piel = C.piel;
  const baston = "M -64 0 L -64 -306 Q -64 -344 -38 -340 Q -18 -334 -30 -316";
  const brazoAtras = "M -24 -210 Q -50 -200 -60 -188";
  const cinto = "M -54 -142 Q 0 -130 58 -142";
  const brazo = `M ${sx} ${sy} Q ${ex} ${ey} ${hx - 4} ${hy + 6}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={6} y={0} w={74} />
      <g transform={`translate(0 ${bob}) rotate(${inclina})`}>
        {/* bastón y brazo de atrás */}
        <path d={baston} stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={baston} stroke={C.maderaClara} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={brazoAtras} stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" />
        <path d={brazoAtras} stroke={tono(C.tunica, 0.85)} strokeWidth={22} fill="none" strokeLinecap="round" />
        <circle cx={-64} cy={-186} r={12} fill={piel} {...L} strokeWidth={4} />
        {/* sandalias */}
        <ellipse cx={-18 + f * 14} cy={-4} rx={22} ry={9} fill={C.maderaOsc} {...L} strokeWidth={4} />
        <ellipse cx={26 - f * 14} cy={-4} rx={22} ry={9} fill={C.maderaOsc} {...L} strokeWidth={4} />
        <ellipse cx={-6 + f * 14} cy={-9} rx={8} ry={5} fill={piel} stroke={INK} strokeWidth={2} />
        <ellipse cx={38 - f * 14} cy={-9} rx={8} ry={5} fill={piel} stroke={INK} strokeWidth={2} />
        {/* túnica */}
        <path d="M -52 -6 Q -62 -120 -44 -222 Q 0 -246 44 -222 Q 64 -120 60 -6 Q 4 4 -52 -6 Z" fill={C.tunica} {...L} strokeWidth={6} />
        <path d="M -54 -28 Q 4 -16 61 -28" stroke={tono(C.tunica, 0.72)} strokeWidth={9} fill="none" />
        <path d="M -30 -60 Q -34 -110 -26 -150 M 34 -50 Q 40 -100 36 -140" stroke={tono(C.tunica, 0.8)} strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* manto de rayas */}
        <path d="M -44 -222 Q -10 -240 22 -236 Q 50 -160 54 -70 Q 20 -58 -14 -76 Q -46 -150 -44 -222 Z" fill={C.manto} {...L} />
        <path d="M -18 -230 Q 8 -152 14 -70" stroke={P.azul} strokeWidth={7} fill="none" />
        <path d="M -4 -234 Q 22 -152 30 -66" stroke={P.azul} strokeWidth={4} fill="none" />
        {/* cinto */}
        <path d={cinto} stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" />
        <path d={cinto} stroke={C.maderaOsc} strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d="M 44 -138 Q 48 -118 42 -100" stroke={C.maderaOsc} strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* cabeza calva con pelo blanco */}
        <circle cx={10} cy={-278} r={38} fill={piel} {...L} />
        <path d="M -24 -302 Q -42 -290 -36 -262 Q -28 -248 -14 -256 Q -24 -276 -12 -298 Z" fill={C.barba} {...L} strokeWidth={4} />
        <ellipse cx={-6} cy={-274} rx={8} ry={12} fill={piel} {...L} strokeWidth={4} />
        <path d="M 2 -300 q 14 -6 28 0 M 6 -308 q 12 -5 22 0" stroke={tono(piel, 0.72)} strokeWidth={3} fill="none" strokeLinecap="round" />
        <path d="M 20 -290 q 12 -14 30 -4 q -8 6 -16 4 q -8 3 -14 0 Z" fill={C.barba} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <path d={soplando ? "M 26 -282 q 7 -3 14 0" : "M 26 -282 q 7 5 14 0"} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M 22 -276 l -6 4 M 22 -281 l -7 0" stroke={tono(piel, 0.7)} strokeWidth={2.5} strokeLinecap="round" />
        {/* barba larga */}
        <path d={`M -6 -266 Q -16 -226 -6 -186 Q 4 -146 ${18 + ba} -100 Q 34 -134 40 -164 Q 52 -206 56 -252 Q 40 -254 28 -256 Q 10 -256 -6 -266 Z`} fill={C.barba} {...L} />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${6 + i * 12} -246 Q ${4 + i * 12} -200 ${14 + i * 6 + ba} ${-150 + i * 8}`} stroke={C.barbaSom} strokeWidth={3} fill="none" strokeLinecap="round" />)}
        {mejilla > 0.05 && <ellipse cx={34} cy={-262} rx={10 + mejilla * 9} ry={8 + mejilla * 6} fill={piel} stroke={INK} strokeWidth={3} />}
        <ellipse cx={30} cy={-264} rx={8} ry={5} fill="#F29C8A" opacity={0.55} />
        <path d="M 30 -258 q 14 -10 28 0 q -6 9 -14 6 q -8 1 -14 -6 Z" fill={C.barba} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        {soplando && <ellipse cx={61} cy={-248} rx={5} ry={6} fill="#7A1F2B" stroke={INK} strokeWidth={3} />}
        <ellipse cx={47} cy={-273} rx={11} ry={13} fill={tono(piel, 0.96)} {...L} strokeWidth={4} />
        {/* brazo de adelante con el carboncillo */}
        <path d={brazo} stroke={INK} strokeWidth={32} fill="none" strokeLinecap="round" />
        <path d={brazo} stroke={C.tunica} strokeWidth={23} fill="none" strokeLinecap="round" />
        <path d={`M ${hx} ${hy} L ${hx + 10} ${hy - 16}`} stroke={C.carbon} strokeWidth={6} strokeLinecap="round" />
        <circle cx={hx} cy={hy} r={12} fill={piel} {...L} strokeWidth={4} />
      </g>
    </g>
  );
};

// ================= manos en primer plano =================
/** mano que sostiene el carboncillo; (x, y) = la punta que toca la madera */
const ManoVieja: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -60 92 L -120 152" stroke={INK} strokeWidth={58} strokeLinecap="round" />
    <path d="M -60 92 L -120 152" stroke={C.piel} strokeWidth={48} strokeLinecap="round" />
    <path d="M -128 168 L -300 350" stroke={INK} strokeWidth={124} strokeLinecap="round" />
    <path d="M -128 168 L -300 350" stroke={C.tunica} strokeWidth={112} strokeLinecap="round" />
    <path d="M -168 214 L -260 310" stroke={tono(C.tunica, 0.82)} strokeWidth={10} strokeLinecap="round" />
    <ellipse cx={-122} cy={160} rx={62} ry={26} transform="rotate(43 -122 160)" fill={tono(C.tunica, 0.85)} {...L} />
    {/* carboncillo */}
    <path d="M 0 0 L -50 46" stroke={INK} strokeWidth={18} strokeLinecap="round" />
    <path d="M 1 -1 L -49 45" stroke={C.carbon} strokeWidth={10} strokeLinecap="round" />
    <path d="M -8 4 L -28 22" stroke="#6A6070" strokeWidth={3} strokeLinecap="round" />
    {/* puño */}
    <ellipse cx={-56} cy={74} rx={52} ry={40} transform="rotate(-42 -56 74)" fill={C.piel} {...L} />
    {[[-20, 70, 16], [-28, 92, 15], [-42, 110, 14]].map(([a, b, r], i) => (
      <g key={i}>
        <circle cx={a} cy={b} r={r} fill={C.piel} {...L} strokeWidth={4} />
        <path d={`M ${a - 4} ${b - 6} q 5 5 0 11`} stroke={tono(C.piel, 0.7)} strokeWidth={3} fill="none" strokeLinecap="round" />
      </g>
    ))}
    {/* índice y pulgar apretando */}
    <path d="M -62 36 L -16 8" stroke={INK} strokeWidth={26} strokeLinecap="round" />
    <path d="M -62 36 L -16 8" stroke={C.piel} strokeWidth={18} strokeLinecap="round" />
    <path d="M -40 26 q 3 6 -2 10 M -30 20 q 3 6 -2 10" stroke={tono(C.piel, 0.7)} strokeWidth={3} fill="none" strokeLinecap="round" />
    <ellipse cx={-14} cy={8} rx={6} ry={4} fill="#FBE3CF" stroke={INK} strokeWidth={2} transform="rotate(-30 -14 8)" />
    <path d="M -34 62 L -8 26" stroke={INK} strokeWidth={24} strokeLinecap="round" />
    <path d="M -34 62 L -8 26" stroke={C.piel} strokeWidth={16} strokeLinecap="round" />
    {/* venas y manchas de la edad */}
    <path d="M -100 96 q 14 -14 28 -6 q 12 6 24 -8" stroke="#C99A85" strokeWidth={4} fill="none" strokeLinecap="round" />
    <path d="M -92 112 q 16 -6 30 4" stroke="#C99A85" strokeWidth={3} fill="none" strokeLinecap="round" />
    <circle cx={-72} cy={68} r={5} fill={tono(C.piel, 0.84)} /><circle cx={-58} cy={92} r={4} fill={tono(C.piel, 0.84)} /><circle cx={-88} cy={82} r={3.5} fill={tono(C.piel, 0.84)} />
  </g>
);
/** la otra mano, apoyada plana sobre la tabla */
const ManoApoyo: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(-18)`}>
    <path d="M 0 40 L -6 110" stroke={INK} strokeWidth={54} strokeLinecap="round" />
    <path d="M 0 40 L -6 110" stroke={C.piel} strokeWidth={44} strokeLinecap="round" />
    <path d="M -8 130 L -30 330" stroke={INK} strokeWidth={120} strokeLinecap="round" />
    <path d="M -8 130 L -30 330" stroke={C.tunica} strokeWidth={108} strokeLinecap="round" />
    <ellipse cx={-8} cy={122} rx={64} ry={24} transform="rotate(-6 -8 122)" fill={tono(C.tunica, 0.85)} {...L} />
    {[[-26, -6, -38, -66], [-9, -14, -12, -84], [9, -12, 14, -80], [25, -4, 38, -58], [-28, 24, -66, -6]].map(([a, b, c2, e], i) => (
      <g key={i}>
        <path d={`M ${a} ${b} L ${c2} ${e}`} stroke={INK} strokeWidth={24} strokeLinecap="round" />
        <path d={`M ${a} ${b} L ${c2} ${e}`} stroke={C.piel} strokeWidth={16} strokeLinecap="round" />
        <path d={`M ${lerp(a, c2, 0.6) - 5} ${lerp(b, e, 0.6)} l 10 0 M ${lerp(a, c2, 0.6) - 4} ${lerp(b, e, 0.6) + 5} l 8 0`} stroke={tono(C.piel, 0.7)} strokeWidth={2.5} strokeLinecap="round" />
      </g>
    ))}
    <ellipse cx={0} cy={14} rx={38} ry={36} fill={C.piel} {...L} />
    <path d="M -20 30 q 10 -12 20 -4 q 10 8 20 -6" stroke="#C99A85" strokeWidth={4} fill="none" strokeLinecap="round" />
    <circle cx={-12} cy={4} r={4.5} fill={tono(C.piel, 0.84)} /><circle cx={14} cy={18} r={3.5} fill={tono(C.piel, 0.84)} />
  </g>
);
/** nubecita de polvo que salta al tocar la madera */
const Polvareda: React.FC<{ t: number; x: number; y: number; desde: number; s?: number }> = ({ t, x, y, desde, s = 1 }) => {
  const p = k(t, desde, desde + 0.6);
  if (t < desde || p >= 1) return null;
  return (
    <g>{Array.from({ length: 7 }, (_, i) => {
      const a = -Math.PI * 0.9 + i * 0.3, r = (8 + p * 40) * s;
      return <circle key={i} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r * 0.7} r={(3 + (1 - p) * 5) * s} fill={C.polvo} stroke={INK} strokeWidth={1.5} opacity={1 - p} />;
    })}</g>
  );
};
const LuzLampara: React.FC<{ t: number }> = ({ t }) => <rect x={-400} y={-400} width={1760} height={1400} fill="#FFB347" opacity={0.06 + 0.03 * osc(t, 3.3)} />;

// ================= posiciones compartidas =================
const BX = 520, BY = 110, BS = 0.85;
const AX0 = 410, AX1 = 500, AY = 560, AS = 1.15;
const PUNTA: [number, number] = [BX + NUEVA.x * BS, BY + NUEVA.y1 * BS];
/** mano (coordenadas del anciano) para que la punta del carboncillo llegue a la raya nueva */
const manoHacia = (ax: number, p: number): [number, number] => {
  const tx = (PUNTA[0] - ax) / AS - 10, ty = (PUNTA[1] - AY) / AS + 16;
  return [lerp(REPOSO[0], tx, p), lerp(REPOSO[1], ty, p)];
};

// ================= 1. plano general: camina a la tabla y apoya el carboncillo =================
const Toma1: T = ({ t, d }) => {
  const ax = lerp(AX0, AX1, io(k(t, 0, 0.85)));
  const sube = io(k(t, 0.85, 1.45));
  return (
    <g>
      <Camara t={t} d={d} de={{ x: 470, y: 310, z: 1 }} a={{ x: 560, y: 285, z: 1.16 }}>
        <Cuarto t={t} />
        <Tabla X={BX} Y={BY} S={BS} polvo={0.75} nueva={0} />
        <Anciano x={ax} y={AY} s={AS} t={t} camina={t < 0.85} mano={manoHacia(ax, sube)} />
        <Polvareda t={t} x={PUNTA[0]} y={PUNTA[1]} desde={1.45} />
      </Camara>
      <Vineta fuerza={0.3} />
    </g>
  );
};

// ================= 2. detalle: las manos tiemblan y trazan la raya =================
const T2X = -50, T2Y = -332, T2S = 2.4;
const Toma2: T = ({ t, d }) => {
  const nueva = io(k(t, 0.2, 1.55));
  const tx = osc(t, 7) * 3 + osc(t, 11.3) * 2, ty = osc(t, 9.1) * 2.5;
  const tipX = T2X + (NUEVA.x + wob(nueva * 10)) * T2S + tx;
  const tipY = T2Y + (NUEVA.y1 + (NUEVA.y2 - NUEVA.y1) * nueva) * T2S + ty;
  const parpadeo = 0.55 + 0.45 * osc(t, 4);
  return (
    <g>
      <Camara t={t} d={d} de={{ x: 470, y: 330, z: 1.02 }} a={{ x: 480, y: 345, z: 1.12 }}>
        <Muro />
        <Tabla X={T2X} Y={T2Y} S={T2S} polvo={0.75} nueva={nueva} />
        {/* migas de carbón que caen */}
        {Array.from({ length: 10 }, (_, i) => {
          const tb = 0.25 + i * 0.13;
          if (t < tb) return null;
          const tt = t - tb;
          const y0 = T2Y + (NUEVA.y1 + (NUEVA.y2 - NUEVA.y1) * io(k(tb, 0.2, 1.55))) * T2S;
          const x = T2X + NUEVA.x * T2S + 6 + (azar(i) - 0.3) * 16 + tt * 30 * (azar(i + 7) - 0.5), y = y0 + tt * tt * 900 + tt * 40;
          if (y > 720) return null;
          const w = 5 + azar(i + 3) * 4;
          return <rect key={i} x={x} y={y} width={w} height={w} fill={C.carbon} transform={`rotate(${tt * 400 + i * 30} ${x} ${y})`} />;
        })}
        <ManoApoyo x={150 + tx * 0.6} y={395 + ty * 0.6} s={1.4} />
        <ManoVieja x={tipX} y={tipY} s={1.6} />
        {/* rayitas de temblor */}
        <g opacity={parpadeo}>
          {[[-200, 40], [-150, 200], [40, 170]].map(([a, b], i) => (
            <path key={i} d={`M ${tipX + a} ${tipY + b} q -10 14 0 28 M ${tipX + a - 14} ${tipY + b + 4} q -10 12 0 22`} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" />
          ))}
          {[[-60, 60], [70, 40]].map(([a, b], i) => (
            <path key={`r${i}`} d={`M ${70 + a} ${400 + b} q 10 12 0 24 M ${84 + a} ${404 + b} q 10 10 0 18`} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" />
          ))}
        </g>
        <LuzLampara t={t} />
      </Camara>
      <Vineta fuerza={0.5} />
    </g>
  );
};

// ================= 3. acercamiento: muchas marcas, años y años =================
const Toma3: T = ({ t, d }) => {
  const cuenta = lerp(-2, 50, io(k(t, 0.1, 1.6)));
  return (
    <g>
      <Camara t={t} d={d} de={{ x: 250, y: 170, z: 1.75 }} a={{ x: 470, y: 320, z: 1.0 }}>
        <Muro />
        <Tabla X={40} Y={36} S={1.9} polvo={0.75} nueva={1} cuenta={cuenta} />
        {t > 1.3 && <Brillos t={t} x={450} y={330} r={300} n={7} />}
        <Signos t={t} x={760} y={150} n={3} r={80} desde={1.35} />
        <LuzLampara t={t} />
      </Camara>
      <Vineta fuerza={0.45} />
    </g>
  );
};

// ================= 4. se inclina y sopla el polvo de la tabla =================
const Toma4: T = ({ t, d }) => {
  const inc = lerp(0, 7, io(k(t, 0, 0.45)));
  const soplando = t >= 0.5;
  const mejilla = soplando ? lerp(1, 0.4, k(t, 0.5, 1.7)) : k(t, 0.15, 0.45);
  const barre = io(k(t, 0.5, 1.6));
  const aire = k(t, 0.5, 0.65) * (1 - k(t, 1.5, 1.8));
  const a = (inc * Math.PI) / 180;
  const mx = AX1 + AS * (62 * Math.cos(a) + 248 * Math.sin(a)), my = AY + AS * (62 * Math.sin(a) - 248 * Math.cos(a));
  return (
    <g>
      <Camara t={t} d={d} de={{ x: 600, y: 270, z: 1.75 }} a={{ x: 640, y: 280, z: 1.9 }} sac={sacude(t, 0.5, 6)}>
        <Cuarto t={t} />
        <Tabla X={BX} Y={BY} S={BS} polvo={0.75} barre={barre} nueva={1} />
        <Anciano x={AX1} y={AY} s={AS} t={t} inclina={inc} mejilla={mejilla} soplando={soplando} />
        {aire > 0 && [-14, 0, 14].map((o, i) => (
          <path key={i} d={`M ${mx + 6} ${my + o * 0.6} q 50 ${o - 10} 110 ${o} t 120 ${o * 0.5} t 120 0`} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray="26 20" strokeDashoffset={-t * 320} opacity={0.85 * aire} />
        ))}
        {Array.from({ length: 18 }, (_, i) => {
          const u = azar(i + 700), tb = 0.55 + u * 0.75, q = k(t, tb, tb + 0.9);
          if (q <= 0 || q >= 1) return null;
          const x0 = BX + u * TB_W * BS, y0 = BY + (0.1 + azar(i + 800) * 0.8) * TB_H * BS;
          return <circle key={i} cx={x0 + q * 200} cy={y0 - q * 70 - q * q * 40} r={6 + q * 22} fill={C.polvo} stroke={INK} strokeWidth={2} opacity={(1 - q) * 0.85} />;
        })}
        {t > 1.45 && <Brillos t={t} x={720} y={240} r={110} n={5} />}
        <Onoma t={t} cuando={0.55} texto="¡FUUU!" x={770} y={150} size={46} rot={-6} />
      </Camara>
      <Vineta fuerza={0.3} />
    </g>
  );
};

export const TOMAS: React.FC<{ t: number; d: number }>[] = [Toma1, Toma2, Toma3, Toma4];

/** sonidos de las tomas: toma = 0..3, t = segundos dentro de la toma */
export const SFX: { s: string; toma: number; t: number; v?: number }[] = [
  { s: "pasos", toma: 0, t: 0, v: 0.8 },
  { s: "click", toma: 0, t: 1.45 },
  { s: "click", toma: 1, t: 0.25, v: 0.8 },
  { s: "click", toma: 1, t: 1.0, v: 0.6 },
  { s: "whoosh", toma: 2, t: 0.05, v: 0.8 },
  { s: "ding", toma: 2, t: 1.4 },
  { s: "whoosh", toma: 3, t: 0.5, v: 1.2 },
  { s: "ding", toma: 3, t: 1.5, v: 0.8 },
];
