// Pregunta 7 (Biblia): el discípulo que camina sobre el agua en plena tormenta.
// Un solo mini video: misma noche de tormenta, mismo mar, misma barca, mismo discípulo y el Maestro al fondo.
import React from "react";
import { INK, P, k, io, lerp, osc, azar, tono, sacude, Camara, Cielo, CIELO_TORMENTA, Nube, Lluvia, Rayo, Olas, Onoma, Brillos, Vineta } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
type Son = "golpe" | "whoosh" | "pop" | "ding" | "boing" | "chirp" | "pasos" | "campana" | "risa" | "wah" | "error" | "click" | "alarma";
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= lugar, colores y personajes (iguales en las 4 tomas) =================
const C = {
  piel: "#D9A26E", pelo: "#3A2416", tunica: "#E3C48A", manto: "#2F6FB8", cinto: P.rojo,
  mar: "#2B67A8", marOsc: "#1E4A80", espuma: "#E4F4FF", madera: "#9A5B2A", maderaOsc: "#6E3E1A",
  vela: "#EFE3C8", luz: "#FFF2B0", cerros: "#3B4A66", nube: "#56607E", lluvia: "#C9E6FF",
};

/** cielo de tormenta nocturna, nubes, cerros del lago y agua de fondo; hor = línea del horizonte */
const Fondo: React.FC<{ t: number; hor: number }> = ({ t, hor }) => (
  <g>
    <Cielo colores={CIELO_TORMENTA} hasta={hor} />
    <Nube x={150} y={70} s={1.5} color={C.nube} t={t} vel={16} />
    <Nube x={560} y={40} s={1.8} color={tono(C.nube, 0.9)} t={t} vel={-10} />
    <Nube x={880} y={110} s={1.3} color={C.nube} t={t} vel={12} />
    <path d={`M -400 ${hor} Q -150 ${hor - 70} 100 ${hor - 20} Q 350 ${hor - 90} 600 ${hor - 15} Q 850 ${hor - 80} 1360 ${hor} L 1360 ${hor + 10} L -400 ${hor + 10} Z`} fill={C.cerros} {...L} />
    <rect x={-400} y={hor} width={1760} height={1400} fill={C.marOsc} stroke={INK} strokeWidth={5} />
    {Array.from({ length: 8 }, (_, i) => {
      const x = azar(i + 20) * 1100 - 70 + osc(t, 0.4, i * 0.2) * 14, y = hor + 14 + azar(i + 30) * 30;
      return <path key={i} d={`M ${x} ${y} l 40 0`} stroke={tono(C.marOsc, 1.35)} strokeWidth={4} strokeLinecap="round" />;
    })}
  </g>
);

/** pie descalzo de perfil (mira a la derecha); la planta está en (x, y) */
const Pie: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -38 0 Q -50 -4 -46 -22 Q -42 -44 -20 -48 L 2 -48 Q 14 -30 34 -22 Q 58 -16 60 -6 Q 60 2 48 2 L -30 2 Q -36 2 -38 0 Z" fill={C.piel} {...L} />
    {[[54, -12, 7], [45, -18, 6.5], [36, -21, 6], [28, -23, 5.5]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill={C.piel} stroke={INK} strokeWidth={3} />)}
    <path d="M -30 -14 Q -10 -8 10 -14" stroke={tono(C.piel, 0.78)} strokeWidth={3} fill="none" strokeLinecap="round" />
  </g>
);

/** piernas vistas de cerca saliendo de la túnica (para los planos de detalle) */
const Piernas: React.FC<{ hem: number; xl: number; xr: number; pies: { x: number; y: number; rot?: number }[]; s?: number }> = ({ hem, xl, xr, pies, s = 1.1 }) => {
  const n = 4, w = (xr - xl) / n;
  let dd = `M ${xl} -500 L ${xl} ${hem}`;
  for (let i = 0; i < n; i++) dd += ` Q ${xl + w * i + w / 2} ${hem + 20} ${xl + w * (i + 1)} ${hem}`;
  dd += ` L ${xr} -500 Z`;
  return (
    <g>
      {pies.map((f, i) => {
        const ax = f.x - 10 * s, ay = f.y - 40 * s;
        return (
          <g key={i}>
            <path d={`M ${ax} ${hem - 10} L ${ax} ${ay}`} stroke={INK} strokeWidth={36} strokeLinecap="round" />
            <path d={`M ${ax} ${hem - 10} L ${ax} ${ay}`} stroke={C.piel} strokeWidth={25} strokeLinecap="round" />
            <Pie x={f.x} y={f.y} s={s} rot={f.rot ?? 0} />
          </g>
        );
      })}
      <path d={dd} fill={C.tunica} {...L} strokeWidth={6} />
      <path d={`M ${xl + w * 1.3} ${hem + 4} L ${xl + w * 1.1} -300 M ${xl + w * 2.6} ${hem + 4} L ${xl + w * 2.8} -300`} stroke={tono(C.tunica, 0.82)} strokeWidth={6} strokeLinecap="round" />
      <path d={`M ${xr - 70} -500 L ${xr - 70} ${hem - 30} Q ${xr - 35} ${hem - 14} ${xr} ${hem - 30} L ${xr} -500 Z`} fill={C.manto} {...L} strokeWidth={6} />
    </g>
  );
};

/** cabeza del discípulo: barba, pelo oscuro; asombro 0..1 abre ojos y boca */
const Cabeza: React.FC<{ x: number; y: number; s?: number; sw?: number; asombro?: number }> = ({ x, y, s = 1, sw = 5, asombro = 0 }) => {
  const ojo = 4 + asombro * 7;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -44 -4 Q -50 -54 0 -56 Q 50 -54 44 -4 L 46 24 Q 32 6 30 -8 L -30 -8 Q -32 6 -46 24 Z" fill={C.pelo} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <circle cx={0} cy={0} r={38} fill={C.piel} stroke={INK} strokeWidth={sw} />
      <path d="M -38 -8 Q -36 -48 0 -48 Q 36 -48 38 -8 Q 24 -28 6 -22 Q -12 -32 -38 -8 Z" fill={C.pelo} stroke={INK} strokeWidth={sw * 0.8} strokeLinejoin="round" />
      <path d="M -37 4 Q -36 52 0 58 Q 36 52 37 4 Q 26 22 14 20 Q 0 14 -14 20 Q -26 22 -37 4 Z" fill={C.pelo} stroke={INK} strokeWidth={sw * 0.8} strokeLinejoin="round" />
      <path d="M -16 21 Q 0 12 16 21" stroke={tono(C.pelo, 0.7)} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M 0 -2 Q 8 9 0 13" stroke={tono(C.piel, 0.68)} strokeWidth={3} fill="none" strokeLinecap="round" />
      {[-13, 13].map((ex) => (
        <g key={ex}>
          <ellipse cx={ex} cy={-6} rx={ojo} ry={ojo * 1.18} fill="#FFFFFF" stroke={INK} strokeWidth={sw * 0.6} />
          <circle cx={ex + 1} cy={-6} r={3.6} fill={INK} />
          <path d={`M ${ex - 9} ${-18 - asombro * 9} Q ${ex} ${-24 - asombro * 11} ${ex + 9} ${-18 - asombro * 8}`} stroke={INK} strokeWidth={sw * 0.9} fill="none" strokeLinecap="round" />
        </g>
      ))}
      <ellipse cx={0} cy={31} rx={5 + asombro * 5} ry={3 + asombro * 10} fill="#7A1F2B" stroke={INK} strokeWidth={sw * 0.6} />
    </g>
  );
};

/** el discípulo de cuerpo entero (pies en x, y); brazos 0..1 los abre para equilibrarse */
const Discipulo: React.FC<{ x: number; y: number; s?: number; t: number; brazos?: number; paso?: number; asombro?: number }> = ({ x, y, s = 1, t, brazos = 0, paso = 0, asombro = 0 }) => {
  const f = paso * osc(t, 1.6), wob = brazos * osc(t, 1.3) * 12;
  const hl: [number, number] = [-30 - lerp(16, 88, brazos), -162 + lerp(72, 0, brazos) + wob];
  const hr: [number, number] = [30 + lerp(16, 88, brazos), -162 + lerp(72, 0, brazos) - wob];
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${brazos * osc(t, 0.9) * 4})`}>
      {[-12, 12].map((lx, i) => {
        const fx = lx + (i ? -f : f) * 14;
        return (
          <g key={lx}>
            <path d={`M ${lx} -44 L ${fx} -18`} stroke={INK} strokeWidth={20} strokeLinecap="round" />
            <path d={`M ${lx} -44 L ${fx} -18`} stroke={C.piel} strokeWidth={12} strokeLinecap="round" />
            <Pie x={fx + 4} y={0} s={0.42} />
          </g>
        );
      })}
      <path d="M -44 -36 Q -50 -140 -32 -172 L 32 -172 Q 50 -140 44 -36 Q 22 -28 0 -36 Q -22 -28 -44 -36 Z" fill={C.tunica} {...L} />
      <path d="M -42 -112 Q 0 -100 42 -112" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M -42 -112 Q 0 -100 42 -112" stroke={C.cinto} strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M -32 -172 L -4 -172 L 40 -52 Q 30 -40 18 -44 Z" fill={C.manto} {...L} />
      {[hl, hr].map(([hx, hy], i) => {
        const sx = i ? 30 : -30;
        return (
          <g key={i}>
            <path d={`M ${sx} -162 L ${hx} ${hy}`} stroke={INK} strokeWidth={26} strokeLinecap="round" />
            <path d={`M ${sx} -162 L ${hx} ${hy}`} stroke={C.tunica} strokeWidth={17} strokeLinecap="round" />
            <circle cx={hx} cy={hy} r={11} fill={C.piel} stroke={INK} strokeWidth={4} />
          </g>
        );
      })}
      <Cabeza x={0} y={-212} asombro={asombro} />
    </g>
  );
};

/** el Maestro al fondo, de túnica blanca y con un resplandor; tiende la mano hacia la izquierda */
const Maestro: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y + osc(t, 0.6) * 3}) scale(${s})`}>
    <ellipse cx={0} cy={-120} rx={120 + osc(t, 1) * 8} ry={170 + osc(t, 1) * 10} fill={C.luz} opacity={0.22} />
    <ellipse cx={0} cy={-120} rx={80} ry={130} fill={C.luz} opacity={0.2} />
    <ellipse cx={0} cy={0} rx={70} ry={12} fill={C.luz} opacity={0.45} />
    <ellipse cx={-12} cy={-2} rx={12} ry={6} fill={C.piel} stroke={INK} strokeWidth={4} /><ellipse cx={14} cy={-2} rx={12} ry={6} fill={C.piel} stroke={INK} strokeWidth={4} />
    <path d="M -40 -6 Q -46 -120 -30 -170 L 30 -170 Q 46 -120 40 -6 Z" fill="#FFFFFF" {...L} />
    <path d="M -30 -170 L -6 -170 L 32 -40 L 16 -32 Z" fill={P.rojo} {...L} />
    <path d="M 28 -160 L 46 -95" stroke={INK} strokeWidth={24} strokeLinecap="round" /><path d="M 28 -160 L 46 -95" stroke="#FFFFFF" strokeWidth={15} strokeLinecap="round" />
    <circle cx={46} cy={-92} r={10} fill={C.piel} stroke={INK} strokeWidth={4} />
    <path d={`M -26 -160 L -96 ${-150 + osc(t, 0.8) * 5}`} stroke={INK} strokeWidth={24} strokeLinecap="round" /><path d={`M -26 -160 L -96 ${-150 + osc(t, 0.8) * 5}`} stroke="#FFFFFF" strokeWidth={15} strokeLinecap="round" />
    <circle cx={-100} cy={-150 + osc(t, 0.8) * 5} r={10} fill={C.piel} stroke={INK} strokeWidth={4} />
    <path d="M -38 -196 Q -42 -246 0 -248 Q 42 -246 38 -196 L 40 -160 L -40 -160 Z" fill="#6A4424" {...L} />
    <circle cx={0} cy={-205} r={32} fill={C.piel} {...L} />
    <path d="M -31 -200 Q -30 -160 0 -156 Q 30 -160 31 -200 Q 18 -184 0 -186 Q -18 -184 -31 -200 Z" fill="#6A4424" stroke={INK} strokeWidth={4} />
    <path d="M -32 -212 Q -28 -240 0 -238 Q 28 -240 32 -212 Q 14 -226 0 -222 Q -14 -226 -32 -212 Z" fill="#6A4424" stroke={INK} strokeWidth={4} />
    <circle cx={-10} cy={-208} r={4} fill={INK} /><circle cx={10} cy={-208} r={4} fill={INK} />
    <path d="M -8 -192 Q 0 -186 8 -192" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
  </g>
);

/** la barca de pesca con los otros discípulos asomados; y = línea del agua */
const Barca: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) rotate(${osc(t, 0.5) * 4}) scale(${s})`}>
    <rect x={-8} y={-340} width={16} height={290} fill={C.madera} {...L} />
    <path d={`M 8 -330 Q ${70 + osc(t, 2.2) * 18} -270 8 -150 Z`} fill={C.vela} {...L} />
    <path d={`M 8 -300 Q ${40 + osc(t, 2.2) * 10} -260 8 -190`} stroke={tono(C.vela, 0.85)} strokeWidth={4} fill="none" />
    {[[-170, P.verdeOsc, 0], [-95, P.morado, 1], [120, P.naranja, 2]].map(([hx, cap, i]) => (
      <g key={i as number} transform={`translate(${hx as number} ${-96 + osc(t, 1.4, (i as number) * 0.3) * 4})`}>
        <path d="M -30 30 Q -32 -10 0 -12 Q 32 -10 30 30 Z" fill={cap as string} {...L} />
        <circle cx={0} cy={-30} r={24} fill={C.piel} {...L} />
        <path d="M -28 -26 Q -28 -62 0 -62 Q 28 -62 28 -26 Q 14 -46 0 -44 Q -14 -46 -28 -26 Z" fill={cap as string} stroke={INK} strokeWidth={4} />
        <path d="M -22 -22 Q -20 6 0 8 Q 20 6 22 -22 Q 10 -12 0 -14 Q -10 -12 -22 -22 Z" fill={C.pelo} stroke={INK} strokeWidth={3} />
        <circle cx={-8} cy={-32} r={3.5} fill={INK} /><circle cx={9} cy={-32} r={3.5} fill={INK} />
        <ellipse cx={0} cy={-16} rx={4} ry={5} fill="#7A1F2B" />
      </g>
    ))}
    <path d="M 140 -100 L 230 -150" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M 140 -100 L 230 -150" stroke={P.naranja} strokeWidth={13} strokeLinecap="round" />
    <circle cx={234} cy={-152} r={9} fill={C.piel} stroke={INK} strokeWidth={4} />
    <path d="M -260 -70 L 260 -70 Q 240 10 170 30 L -170 30 Q -240 10 -260 -70 Z" fill={C.madera} {...L} strokeWidth={6} />
    {[-40, -10].map((yy) => <path key={yy} d={`M ${-250 + (yy + 70) * 0.6} ${yy} L ${250 - (yy + 70) * 0.6} ${yy}`} stroke={C.maderaOsc} strokeWidth={5} />)}
    <rect x={-270} y={-84} width={540} height={16} rx={6} fill={C.maderaOsc} {...L} strokeWidth={4} />
    <path d="M -200 -84 L -200 -128" stroke={INK} strokeWidth={4} />
    <circle cx={-200} cy={-138} r={26 + osc(t, 3) * 3} fill={C.luz} opacity={0.35} />
    <rect x={-212} y={-152} width={24} height={30} rx={5} fill={P.amarillo} stroke={INK} strokeWidth={4} />
  </g>
);

/** anillos que se abren en el agua desde (x, y) */
const Anillos: React.FC<{ x: number; y: number; t: number; w?: number; n?: number; desde?: number }> = ({ x, y, t, w = 140, n = 3, desde = 0 }) => (
  <g>{Array.from({ length: n }, (_, i) => {
    const q = (t - desde - i * 0.3) / 1.1;
    if (q < 0) return null;
    const p = q % 1, rx = w * (0.25 + p);
    return <ellipse key={i} cx={x} cy={y} rx={rx} ry={rx * 0.22} fill="none" stroke={C.espuma} strokeWidth={6 * (1 - p) + 1} opacity={1 - p} />;
  })}</g>
);

/** salpicadura con corona y gotitas que saltan en `cuando` */
const Salpica: React.FC<{ x: number; y: number; t: number; cuando: number; s?: number }> = ({ x, y, t, cuando, s = 1 }) => {
  if (t < cuando) return null;
  const p = k(t, cuando, cuando + 0.75);
  if (p >= 1) return null;
  const h = 46 * Math.sin(p * Math.PI), rx = 30 + p * 90;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={rx} ry={rx * 0.25} fill="none" stroke={C.espuma} strokeWidth={5} opacity={1 - p} />
      <path d={`M -44 0 L -34 ${-h} L -18 -6 L 0 ${-h * 1.4} L 18 -6 L 34 ${-h} L 44 0 Z`} fill={C.espuma} {...L} strokeWidth={4} />
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * (0.15 + 0.7 * (i / 8)), v = 130 + azar(i + 61) * 80;
        const dx = Math.cos(a) * v * p, dy = -Math.sin(a) * v * p * 1.4 + 250 * p * p;
        const r = (8 + azar(i + 3) * 6) * (1 - p * 0.5);
        return <circle key={i} cx={dx} cy={dy - 10} r={r} fill="#BFE6FF" stroke={INK} strokeWidth={3} />;
      })}
    </g>
  );
};

/** gota en forma de lágrima con la punta arriba; (x, y) = su centro */
const Gota: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 14 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M 0 ${-r * 1.9} Q ${r} ${-r * 0.5} ${r} 0 A ${r} ${r} 0 0 1 ${-r} 0 Q ${-r} ${-r * 0.5} 0 ${-r * 1.9} Z`} fill="#BFE6FF" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={-r * 0.35} cy={-r * 0.2} rx={r * 0.22} ry={r * 0.4} fill="#FFFFFF" />
  </g>
);

/** franja de agua delantera con olitas (tapa lo que se hunde) */
const AguaDelante: React.FC<{ t: number; y: number }> = ({ t, y }) => {
  const desp = (t * 50) % 100;
  let dd = `M ${-400 - desp} ${y}`;
  for (let i = 0; i < 18; i++) dd += ` q 25 -12 50 0 q 25 12 50 0`;
  dd += ` L 1500 1000 L -400 1000 Z`;
  return <path d={dd} fill={C.mar} opacity={0.88} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
};

// ================= toma 1: los pies descalzos bajan de la barca al mar =================
const TA: T = ({ t, d }) => {
  const hor = 190, agua = 430;
  const p1 = io(k(t, 0.05, 0.75)), p2 = io(k(t, 0.85, 1.45));
  const hem = lerp(agua - 380, agua - 200, p1);
  const f1 = { x: lerp(430, 470, p1), y: lerp(agua - 290, agua, p1), rot: (1 - p1) * 22 };
  const f2 = { x: lerp(500, 590, p2), y: lerp(hem + 80, agua + 14, p2), rot: (1 - p2) * 22 };
  return (
    <Camara t={t} d={d} de={{ x: 470, y: 330, z: 1.05 }} a={{ x: 510, y: 370, z: 1.3 }} sac={sacude(t, 0.75, 7)}>
      <Fondo t={t} hor={hor} />
      <Olas t={t} y={hor + 50} color={C.mar} alto={14} vel={1.2} />
      <Maestro x={770} y={hor + 80} s={0.4} t={t} />
      <g transform={`rotate(${osc(t, 0.5) * 2} 100 ${agua})`}>
        <path d={`M -300 110 L 300 110 Q 285 330 210 ${agua + 30} L -300 ${agua + 30} Z`} fill={C.madera} {...L} strokeWidth={7} />
        {[170, 240, 310].map((yy) => <path key={yy} d={`M -300 ${yy} L ${300 - (yy - 110) * 0.35} ${yy}`} stroke={C.maderaOsc} strokeWidth={6} />)}
        <rect x={-310} y={92} width={620} height={24} rx={8} fill={C.maderaOsc} {...L} />
      </g>
      <Anillos x={f1.x + 10} y={agua} t={t} desde={0.75} w={150} />
      <Anillos x={f2.x + 10} y={agua + 14} t={t} desde={1.45} w={130} />
      <Piernas hem={hem} xl={380} xr={650} pies={[f1, f2]} />
      <Salpica x={f1.x + 10} y={agua} t={t} cuando={0.75} s={0.7} />
      <Salpica x={f2.x + 10} y={agua + 14} t={t} cuando={1.45} s={0.6} />
      {t > 0.75 && <g opacity={k(t, 0.75, 1)}><Brillos t={t} x={520} y={agua - 40} r={150} n={5} color={C.luz} /></g>}
      <Lluvia t={t} n={45} color={C.lluvia} inclina={-0.3} />
    </Camara>
  );
};

// ================= toma 2: de pie sobre el mar, el agua se ondula bajo su peso =================
const TB: T = ({ t, d }) => {
  const hor = 250, yb = 480;
  const xm = lerp(460, 560, k(t, 0, d));
  const hunde = io(k(t, 0, 0.6));
  return (
    <Camara t={t} d={d} de={{ x: 420, y: 310, z: 1 }} a={{ x: 530, y: 320, z: 1.12 }}>
      <Fondo t={t} hor={hor} />
      <Olas t={t} y={hor + 40} color={C.mar} alto={16} vel={1.4} />
      <Maestro x={850} y={hor + 130} s={0.75} t={t} />
      <Barca x={150} y={hor + 150} s={0.75} t={t} />
      <ellipse cx={xm} cy={yb + 4} rx={110 + osc(t, 1.3) * 10} ry={22} fill={tono(C.marOsc, 0.8)} stroke={INK} strokeWidth={4} />
      <path d={`M ${xm - 230} ${yb - 8} Q ${xm} ${yb + 30 * hunde + osc(t, 1.3) * 6} ${xm + 230} ${yb - 8}`} stroke={C.espuma} strokeWidth={7} fill="none" strokeLinecap="round" />
      <Anillos x={xm} y={yb + 4} t={t} w={170} n={3} />
      <Discipulo x={xm} y={yb + 6 * hunde + osc(t, 1.3) * 5} s={0.95} t={t} brazos={0.75} paso={0.5} asombro={0.25} />
      <path d={`M ${xm - 60} ${yb + 2} Q ${xm} ${yb + 16} ${xm + 60} ${yb + 2}`} stroke={C.espuma} strokeWidth={5} fill="none" strokeLinecap="round" />
      <Lluvia t={t} n={55} color={C.lluvia} inclina={-0.3} />
    </Camara>
  );
};

// ================= toma 3: un relámpago ilumina su cara de asombro =================
const TC: T = ({ t, d }) => {
  const cuando = 0.5;
  const as = io(k(t, cuando, cuando + 0.3));
  const destello = t >= cuando ? 1 - k(t, cuando, cuando + 0.6) : 0;
  const sombra = t < cuando ? 0.32 : lerp(0, 0.12, k(t, cuando, cuando + 0.8));
  const viento = osc(t, 1.8) * 6;
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 480, y: 290, z: 1.18 }} sac={sacude(t, cuando, 20)}>
      <Fondo t={t} hor={520} />
      <Rayo t={t} cuando={cuando} x={790} />
      <path d="M 200 640 Q 215 470 480 450 Q 745 470 760 640 Z" fill={C.tunica} {...L} strokeWidth={7} />
      <path d="M 280 540 Q 400 470 520 466 L 640 640 L 470 640 Z" fill={C.manto} {...L} strokeWidth={7} />
      <g transform={`rotate(${viento * 0.3} 480 450)`}>
        <Cabeza x={480} y={290} s={3.5} sw={1.8} asombro={lerp(0.2, 1, as)} />
      </g>
      {[0, 1, 2].map((i) => <path key={i} d={`M ${640 + i * 18} ${170 + i * 40} q 40 ${viento} 80 0`} stroke={C.espuma} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />)}
      <rect x={-400} y={-400} width={1760} height={1400} fill={CIELO_TORMENTA[0]} opacity={sombra} />
      <rect x={-400} y={-400} width={1760} height={1400} fill="#FFFFFF" opacity={destello * 0.4} />
      <Lluvia t={t} n={40} color={C.lluvia} inclina={-0.3} />
      <Onoma t={t} cuando={cuando + 0.05} texto="¡CRAC!" x={220} y={130} size={70} rot={-10} />
      <Vineta fuerza={0.45} />
    </Camara>
  );
};

// ================= toma 4: gotas de su túnica caen al agua: ¡plop! ¡plop! =================
const TD: T = ({ t, d }) => {
  const hor = 150, agua = 420, hem = agua - 200 + osc(t, 1.2) * 4;
  const hund = io(k(t, 0, d)) * 16;
  const caidas = [{ x: 420, c: 0.35, r: 16 }, { x: 610, c: 1.1, r: 18 }, { x: 520, c: 1.75, r: 12 }];
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 330, z: 1.2 }} a={{ x: 490, y: 360, z: 1.38 }}>
      <Fondo t={t} hor={hor} />
      <Olas t={t} y={hor + 40} color={C.mar} alto={14} vel={1.3} />
      <Anillos x={510} y={agua + 6} t={t} w={180} n={3} />
      <Piernas hem={hem} xl={380} xr={650} pies={[{ x: 450, y: agua + hund }, { x: 570, y: agua + 12 + hund }]} />
      {caidas.map((g, i) => {
        const forma = k(t, g.c - 0.6, g.c - 0.3), cae = k(t, g.c - 0.3, g.c);
        if (t >= g.c) return null;
        const y = cae > 0 ? lerp(hem + 26, agua + 10, cae * cae) : hem + 6 + forma * 20;
        return <Gota key={i} x={g.x} y={y} r={g.r * (0.4 + 0.6 * Math.max(forma, cae > 0 ? 1 : 0))} />;
      })}
      <AguaDelante t={t} y={agua + 12} />
      {caidas.map((g, i) => <g key={i}><Anillos x={g.x} y={agua + 12} t={t} desde={g.c} w={90} n={2} /><Salpica x={g.x} y={agua + 12} t={t} cuando={g.c} s={i === 2 ? 0.6 : 0.9} /></g>)}
      <Lluvia t={t} n={40} color={C.lluvia} inclina={-0.3} />
      <Onoma t={t} cuando={0.35} texto="¡PLOP!" x={230} y={190} size={60} rot={-10} />
      <Onoma t={t} cuando={1.1} texto="¡PLOP!" x={740} y={160} size={60} rot={8} />
    </Camara>
  );
};

export const TOMAS: T[] = [TA, TB, TC, TD];
export const SFX: { s: Son; toma: number; t: number; v?: number }[] = [
  { s: "pasos", toma: 0, t: 0.75 }, { s: "pop", toma: 0, t: 1.45, v: 0.8 },
  { s: "whoosh", toma: 1, t: 0.1 }, { s: "wah", toma: 1, t: 0.9, v: 0.6 },
  { s: "golpe", toma: 2, t: 0.5, v: 1.2 },
  { s: "pop", toma: 3, t: 0.35 }, { s: "pop", toma: 3, t: 1.1 }, { s: "pop", toma: 3, t: 1.75, v: 0.6 },
];
