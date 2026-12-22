// Pregunta 7 (Ciencia): la inclinación del eje terrestre. Un mismo espacio estrellado, el mismo Sol, la misma Tierra y la misma Luna en las 4 tomas.
import React from "react";
import { INK, P, k, io, outC, pop, lerp, osc, azar, tono, Camara, Sol, Luna, Brillos, Letrero, Vineta } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= el lugar y los objetos (iguales en las 4 tomas) =================
const TILT = 23.5; // grados del eje
const DUR = 2; // duración aproximada de cada toma, para que el giro siga de una a otra
const GIRO = 0.9; // radianes por segundo
const G = (toma: number, t: number) => toma * DUR + t;
const ESPACIO = "#121A3D";

const rad = (g: number) => (g * Math.PI) / 180;
const arco = (R: number, a0: number, a1: number) => {
  const x0 = Math.cos(rad(a0)) * R, y0 = Math.sin(rad(a0)) * R, x1 = Math.cos(rad(a1)) * R, y1 = Math.sin(rad(a1)) * R;
  return `M ${x0} ${y0} A ${R} ${R} 0 0 ${a1 > a0 ? 1 : 0} ${x1} ${y1}`;
};

/** espacio de fondo: nebulosas, estrellas que titilan y un planeta con anillo; dx = paralaje de la cámara */
const Espacio: React.FC<{ t: number; dx?: number }> = ({ t, dx = 0 }) => (
  <g>
    <rect x={-400} y={-400} width={1760} height={1400} fill={ESPACIO} />
    <circle cx={140 + dx * 0.25} cy={500} r={280} fill={P.morado} opacity={0.2} />
    <circle cx={840 + dx * 0.25} cy={110} r={220} fill={P.rosa} opacity={0.1} />
    <circle cx={720 + dx * 0.25} cy={590} r={200} fill={P.turquesa} opacity={0.09} />
    {Array.from({ length: 95 }, (_, i) => {
      const x = -320 + azar(i + 700) * 1600 + dx * (0.4 + azar(i + 800) * 0.6);
      const y = -220 + azar(i + 900) * 1040;
      const b = 0.5 + 0.5 * osc(t, 0.6 + azar(i + 1000), azar(i + 1100));
      const s = 1.5 + azar(i + 1200) * 3.5;
      if (i % 9 === 0) {
        const z = 7 + 6 * b;
        return <path key={i} d={`M ${x} ${y - z} Q ${x} ${y} ${x + z} ${y} Q ${x} ${y} ${x} ${y + z} Q ${x} ${y} ${x - z} ${y} Q ${x} ${y} ${x} ${y - z} Z`} fill="#FFF6C8" opacity={0.6 + 0.4 * b} />;
      }
      return <circle key={i} cx={x} cy={y} r={s * (0.6 + 0.4 * b)} fill="#FFFFFF" opacity={0.45 + 0.55 * b} />;
    })}
    <Anillado x={860 + dx * 0.5} y={500} />
  </g>
);
const Anillado: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(-18)`}>
    <path d="M -78 0 A 78 20 0 0 1 78 0" fill="none" stroke={INK} strokeWidth={14} />
    <path d="M -78 0 A 78 20 0 0 1 78 0" fill="none" stroke={P.naranja} strokeWidth={7} />
    <circle cx={0} cy={0} r={40} fill={P.morado} {...L} />
    <path d="M -36 -12 Q 0 -4 36 -12 M -38 8 Q 0 16 38 8" stroke={tono(P.morado, 1.35)} strokeWidth={6} fill="none" />
    <path d="M -78 0 A 78 20 0 0 0 78 0" fill="none" stroke={INK} strokeWidth={14} />
    <path d="M -78 0 A 78 20 0 0 0 78 0" fill="none" stroke={P.amarillo} strokeWidth={7} />
  </g>
);

/** continentes: lon (rad), lat (-1 arriba … 1 abajo, fracción del radio), ancho y alto */
const CONT = [
  { lon: 0, lat: -0.38, w: 0.34, h: 0.26, c: P.verde },
  { lon: 0.45, lat: 0.22, w: 0.2, h: 0.4, c: P.verdeOsc },
  { lon: 1.9, lat: -0.3, w: 0.42, h: 0.3, c: P.verde },
  { lon: 2.3, lat: 0.18, w: 0.24, h: 0.3, c: P.arena },
  { lon: 3.5, lat: -0.15, w: 0.36, h: 0.26, c: P.verdeOsc },
  { lon: 3.9, lat: 0.5, w: 0.2, h: 0.14, c: P.arena },
  { lon: 5.1, lat: 0.05, w: 0.26, h: 0.36, c: P.verde },
  { lon: 5.6, lat: -0.55, w: 0.2, h: 0.12, c: P.arena },
];
const NUBES = [
  { lon: 0.8, lat: -0.1, w: 0.3 }, { lon: 2.7, lat: 0.4, w: 0.25 }, { lon: 4.4, lat: -0.42, w: 0.32 }, { lon: 5.9, lat: 0.3, w: 0.22 },
];
const BLOB = "M -1 0 Q -1.05 -0.9 -0.2 -0.95 Q 0.5 -1.1 0.95 -0.4 Q 1.1 0.5 0.4 0.9 Q -0.3 1.1 -0.8 0.6 Q -1 0.35 -1 0 Z";

/** la Tierra con su eje inclinado. giro = rotación (rad), noche 0..1 = sombra que entra por la derecha, eje 0..1 = eje dibujado, brillo = eje resaltado */
const Tierra: React.FC<{ x: number; y: number; r: number; giro: number; noche?: number; eje?: number; brillo?: number; flecha?: number }> = ({ x, y, r, giro, noche = 0, eje = 1, brillo = 0, flecha = 0 }) => {
  const largo = (r + 80) * eje;
  const rx = Math.max(0.01, r * (1 - noche));
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><clipPath id="p7-globo"><circle cx={0} cy={0} r={r} /></clipPath></defs>
      <circle cx={0} cy={0} r={r + 22} fill={P.celeste} opacity={0.18} />
      <g transform={`rotate(${TILT})`}>
        {/* eje, parte de atrás */}
        {brillo > 0 && <path d={`M 0 ${-largo} L 0 ${largo}`} stroke={P.amarillo} strokeWidth={34} strokeLinecap="round" opacity={0.55 * brillo} />}
        <path d={`M 0 ${-largo} L 0 ${largo}`} stroke={INK} strokeWidth={13} strokeLinecap="round" />
        <path d={`M 0 ${-largo} L 0 ${largo}`} stroke={P.gris} strokeWidth={6} strokeLinecap="round" />
        <g clipPath="url(#p7-globo)">
          <circle cx={0} cy={0} r={r} fill={P.mar} />
          {[-0.5, 0, 0.5].map((la) => <ellipse key={la} cx={0} cy={la * r} rx={r * Math.sqrt(1 - la * la)} ry={r * 0.08} fill="none" stroke={P.celeste} strokeWidth={3} opacity={0.35} />)}
          {CONT.map((c, i) => {
            const a = c.lon + giro, cs = Math.cos(a);
            if (cs <= 0.03) return null;
            const X = r * Math.sin(a) * Math.sqrt(1 - c.lat * c.lat), Y = c.lat * r;
            return <path key={i} d={BLOB} transform={`translate(${X} ${Y}) scale(${c.w * r * cs} ${c.h * r})`} fill={c.c} stroke={INK} strokeWidth={4} vectorEffect="non-scaling-stroke" />;
          })}
          {NUBES.map((c, i) => {
            const a = c.lon + giro * 1.25, cs = Math.cos(a);
            if (cs <= 0.03) return null;
            const X = r * Math.sin(a) * Math.sqrt(1 - c.lat * c.lat), Y = c.lat * r;
            return <ellipse key={i} cx={X} cy={Y} rx={c.w * r * cs} ry={r * 0.045} fill="#FFFFFF" opacity={0.85} />;
          })}
          <ellipse cx={0} cy={-r * 0.97} rx={r * 0.45} ry={r * 0.16} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={r * 0.97} rx={r * 0.5} ry={r * 0.17} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
        </g>
        {flecha > 0 && (
          <g opacity={flecha}>
            <path d={`M ${-r * 0.95} 12 A ${r * 0.95} ${r * 0.26} 0 0 0 ${r * 0.95} 12`} fill="none" stroke="#FFFFFF" strokeWidth={7} strokeDasharray="18 12" strokeLinecap="round" />
            <path d={`M ${r * 0.95 - 16} 18 L ${r * 0.95 + 16} 18 L ${r * 0.95} -12 Z`} fill="#FFFFFF" {...L} strokeWidth={3} />
          </g>
        )}
      </g>
      {/* noche (en coordenadas del espacio: la luz viene de la izquierda) */}
      {noche > 0 && <path d={`M 0 ${-r} A ${r} ${r} 0 0 1 0 ${r} A ${rx} ${r} 0 0 0 0 ${-r} Z`} fill="#070B26" opacity={0.6} />}
      <path d={`M ${-r * 0.55} ${-r * 0.7} A ${r * 0.9} ${r * 0.9} 0 0 0 ${-r * 0.85} ${r * 0.1}`} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.45} />
      <circle cx={0} cy={0} r={r} fill="none" stroke={INK} strokeWidth={7} />
      {/* puntas del eje, adelante */}
      <g transform={`rotate(${TILT})`}>
        {eje > 0.95 && <circle cx={0} cy={-largo} r={13} fill={P.rojo} {...L} />}
        {eje > 0.95 && <circle cx={0} cy={largo} r={11} fill={P.azul} {...L} />}
      </g>
    </g>
  );
};

/** la Luna que gira alrededor de la Tierra (tiempo global g). Devuelve [atrás, adelante] */
const lunaPos = (g: number, x: number, y: number, R: number) => {
  const a = g * 0.55 + 0.6;
  return { lx: x + Math.cos(a) * R, ly: y + Math.sin(a) * R * 0.28 - 20, delante: Math.sin(a) > 0 };
};

/** la marca del ángulo: línea vertical punteada + arco + transportador */
const Marcador: React.FC<{ x: number; y: number; r: number; ref0: number; arcoP: number; trans: number }> = ({ x, y, r, ref0, arcoP, trans }) => {
  const h = (r + 95) * ref0;
  const R1 = r + 22, R2 = r + 72;
  return (
    <g transform={`translate(${x} ${y})`}>
      {trans > 0 && (
        <g transform={`scale(${trans})`} opacity={0.9}>
          <path d={`M ${-R2} 0 A ${R2} ${R2} 0 0 1 ${R2} 0 L ${R1} 0 A ${R1} ${R1} 0 0 0 ${-R1} 0 Z`} fill={P.amarillo} opacity={0.35} stroke={INK} strokeWidth={5} />
          {Array.from({ length: 19 }, (_, i) => {
            const g = -180 + i * 10, lg = i % 3 === 0 ? 22 : 11;
            return <line key={i} x1={Math.cos(rad(g)) * R2} y1={Math.sin(rad(g)) * R2} x2={Math.cos(rad(g)) * (R2 - lg)} y2={Math.sin(rad(g)) * (R2 - lg)} stroke={INK} strokeWidth={4} />;
          })}
        </g>
      )}
      {ref0 > 0 && <path d={`M 0 ${-h} L 0 ${h}`} stroke="#FFFFFF" strokeWidth={6} strokeDasharray="16 12" strokeLinecap="round" />}
      {arcoP > 0 && (
        <g>
          <path d={arco(r + 48, -90, -90 + TILT * arcoP)} fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />
          <path d={arco(r + 48, -90, -90 + TILT * arcoP)} fill="none" stroke={P.naranja} strokeWidth={9} strokeLinecap="round" />
          <circle cx={Math.cos(rad(-90 + TILT * arcoP)) * (r + 48)} cy={Math.sin(rad(-90 + TILT * arcoP)) * (r + 48)} r={10} fill={P.amarillo} {...L} strokeWidth={4} />
        </g>
      )}
    </g>
  );
};

const Satelite: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-58} y={-12} width={38} height={24} fill={P.azul} {...L} strokeWidth={4} />
    <rect x={20} y={-12} width={38} height={24} fill={P.azul} {...L} strokeWidth={4} />
    <path d="M -45 -12 L -45 12 M -32 -12 L -32 12 M 33 -12 L 33 12 M 46 -12 L 46 12" stroke={P.celeste} strokeWidth={3} />
    <rect x={-20} y={-18} width={40} height={36} rx={6} fill={P.gris} {...L} strokeWidth={4} />
    <path d="M 0 -18 L 0 -34" stroke={INK} strokeWidth={4} /><circle cx={0} cy={-36} r={6} fill={P.rojo} stroke={INK} strokeWidth={3} />
  </g>
);
const Copo: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {[0, 60, 120].map((a) => (
      <g key={a} transform={`rotate(${a})`}>
        <path d="M 0 -34 L 0 34 M -10 -24 L 0 -16 L 10 -24 M -10 24 L 0 16 L 10 24" stroke={INK} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M 0 -34 L 0 34 M -10 -24 L 0 -16 L 10 -24 M -10 24 L 0 16 L 10 24" stroke="#DFF4FF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
    ))}
  </g>
);
const Solcito: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${t * 40})`}>
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M 0 -30 L 0 -44`} transform={`rotate(${i * 45})`} stroke={P.naranja} strokeWidth={8} strokeLinecap="round" />)}
    <circle cx={0} cy={0} r={22} fill={P.amarillo} {...L} />
  </g>
);

// ================= toma 1: la Tierra gira despacio en el espacio =================
const TX = 520, TY = 300, TR = 150;
const Q7a: T = ({ t, d }) => {
  const g = G(0, t);
  const luna = lunaPos(g, TX, TY, TR + 140);
  const sat = k(t, 0, d);
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 0.95 }} a={{ x: 510, y: 300, z: 1.12 }}>
      <Espacio t={g} dx={-g * 12} />
      <Sol x={110} y={110} r={55} t={g} />
      <ellipse cx={110} cy={110} rx={560} ry={280} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeDasharray="14 16" strokeDashoffset={-g * 40} opacity={0.35} />
      {!luna.delante && <Luna x={luna.lx} y={luna.ly} r={26} />}
      <Tierra x={TX} y={TY} r={TR} giro={g * GIRO} flecha={0.4 + 0.4 * k(t, 0.1, 0.6)} />
      {luna.delante && <Luna x={luna.lx} y={luna.ly} r={26} />}
      <Satelite x={lerp(1000, -80, sat)} y={lerp(540, 470, sat)} rot={-12 + osc(t, 0.6) * 8} />
    </Camara>
  );
};

// ================= toma 2: se marca el ángulo del eje =================
const Q7b: T = ({ t, d }) => {
  const g = G(1, t);
  const ref0 = outC(k(t, 0.1, 0.5));
  const arcoP = io(k(t, 0.45, 1.0));
  const trans = pop(t, 0.2, 0.35);
  const ex = TX + Math.cos(rad(-90 + TILT * 0.5)) * (TR + 48), ey = TY + Math.sin(rad(-90 + TILT * 0.5)) * (TR + 48);
  return (
    <Camara t={t} d={d} de={{ x: 545, y: 235, z: 1.35 }} a={{ x: 565, y: 215, z: 1.55 }}>
      <Espacio t={g} dx={-g * 12} />
      <Tierra x={TX} y={TY} r={TR} giro={g * GIRO} brillo={0.4 * arcoP} />
      <Marcador x={TX} y={TY} r={TR} ref0={ref0} arcoP={arcoP} trans={trans} />
      {t > 1.0 && <path d={`M ${ex + 8} ${ey - 10} Q ${ex + 60} ${ey - 70} 660 95`} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeDasharray="8 8" opacity={pop(t, 1.0)} />}
      <Letrero x={700} y={100} texto="23,5°" size={72} color={P.amarillo} s={pop(t, 1.0, 0.3)} rot={-6} />
      <Brillos t={t} x={ex} y={ey} r={34} n={4} />
    </Camara>
  );
};

// ================= toma 3: la cámara gira alrededor del globo =================
const Q7c: T = ({ t, d }) => {
  const g = G(2, t);
  const p = io(k(t, 0, d));
  const roll = lerp(-12, 8, p);
  const dx = lerp(260, -60, p);
  const luna = lunaPos(g, TX, TY, TR + 140);
  const polo = { x: TX + Math.sin(rad(TILT)) * (TR + 80), y: TY - Math.cos(rad(TILT)) * (TR + 80) };
  return (
    <Camara t={t} d={d} de={{ x: 520, y: 300, z: 1.12 }} a={{ x: 520, y: 290, z: 1.3 }}>
      <g transform={`rotate(${roll} 520 300)`}>
        <Espacio t={g} dx={dx} />
        <Sol x={lerp(-220, 40, p)} y={lerp(420, 300, p)} r={60} t={g} />
        <ellipse cx={TX} cy={TY + 10} rx={TR + 125} ry={50} fill="none" stroke={P.celeste} strokeWidth={5} strokeDasharray="22 16" strokeDashoffset={g * 90} opacity={0.55} />
        {!luna.delante && <Luna x={luna.lx} y={luna.ly} r={26} />}
        <Tierra x={TX} y={TY} r={TR} giro={g * GIRO} brillo={0.55 + 0.45 * osc(t, 1.4)} />
        <Marcador x={TX} y={TY} r={TR} ref0={1} arcoP={1} trans={0} />
        {luna.delante && <Luna x={luna.lx} y={luna.ly} r={26} />}
        <path d={`M ${TX - TR - 125} ${TY + 10} A ${TR + 125} 50 0 0 0 ${TX + TR + 125} ${TY + 10}`} fill="none" stroke={P.celeste} strokeWidth={6} strokeDasharray="22 16" strokeDashoffset={g * 90} />
        {[0, 1, 2].map((i) => {
          const a = (g * 1.6 + i * 2.1) % (Math.PI * 2);
          if (Math.sin(a) < 0) return null;
          const ax = TX + Math.cos(a) * (TR + 125), ay = TY + 10 + Math.sin(a) * 50;
          return <path key={i} d="M -14 -12 L 14 0 L -14 12 Z" transform={`translate(${ax} ${ay}) rotate(${(a * 180) / Math.PI + 90})`} fill={P.amarillo} {...L} strokeWidth={4} />;
        })}
        <Brillos t={t} x={polo.x} y={polo.y} r={45} n={5} />
      </g>
      <Vineta fuerza={0.35} />
    </Camara>
  );
};

// ================= toma 4: el Sol proyecta la sombra y salen las estaciones =================
const Q7d: T = ({ t, d }) => {
  const g = G(3, t);
  const EX = 600, EY = 300, ER = 150;
  const noche = io(k(t, 0.15, 0.8));
  const luna = lunaPos(g, EX, EY, ER + 130);
  const norte = { x: EX + Math.sin(rad(TILT)) * ER, y: EY - Math.cos(rad(TILT)) * ER };
  const sur = { x: EX - Math.sin(rad(TILT)) * ER, y: EY + Math.cos(rad(TILT)) * ER };
  return (
    <Camara t={t} d={d} de={{ x: 430, y: 300, z: 1.0 }} a={{ x: 480, y: 300, z: 1.1 }}>
      <Espacio t={g} dx={-60 - t * 10} />
      <circle cx={60} cy={300} r={170} fill={P.amarillo} opacity={0.18} />
      <Sol x={60} y={300} r={85} t={g} />
      {[-130, -85, -40, 0, 40, 85, 130].map((dy, i) => {
        const x2 = EX - Math.sqrt(ER * ER - dy * dy) - 6;
        const largoP = outC(k(t, i * 0.04, 0.35 + i * 0.04));
        return <line key={i} x1={175} y1={EY + dy * 0.6} x2={lerp(175, x2, largoP)} y2={EY + dy * lerp(0.6, 1, largoP)} stroke="#FFE27A" strokeWidth={7} strokeDasharray="26 14" strokeDashoffset={-g * 120} strokeLinecap="round" opacity={0.85} />;
      })}
      {!luna.delante && <Luna x={luna.lx} y={luna.ly} r={22} />}
      <Tierra x={EX} y={EY} r={ER} giro={g * GIRO} noche={noche} />
      {luna.delante && <Luna x={luna.lx} y={luna.ly} r={22} />}
      <Copo x={norte.x + 70} y={norte.y - 40} s={pop(t, 0.95)} rot={g * 30} />
      <Letrero x={790} y={78} texto="INVIERNO" size={56} color="#DFF4FF" s={pop(t, 1.0)} rot={-5} />
      <Solcito x={sur.x - 70} y={sur.y + 30} s={pop(t, 1.25)} t={g} />
      <Letrero x={430} y={560} texto="VERANO" size={56} color={P.amarillo} s={pop(t, 1.3)} rot={4} />
      {t > 1.25 && <Brillos t={t} x={sur.x} y={sur.y} r={40} n={4} />}
    </Camara>
  );
};

export const TOMAS: T[] = [Q7a, Q7b, Q7c, Q7d];

export const SFX: { s: "golpe" | "whoosh" | "pop" | "ding" | "boing" | "chirp" | "pasos" | "campana" | "risa" | "wah" | "error" | "click" | "alarma"; toma: number; t: number; v?: number }[] = [
  { s: "whoosh", toma: 0, t: 0.05, v: 0.6 },
  { s: "click", toma: 1, t: 0.15 },
  { s: "pop", toma: 1, t: 0.25 },
  { s: "ding", toma: 1, t: 1.0 },
  { s: "whoosh", toma: 2, t: 0.1 },
  { s: "campana", toma: 2, t: 1.0, v: 0.5 },
  { s: "whoosh", toma: 3, t: 0.15, v: 0.7 },
  { s: "pop", toma: 3, t: 1.0 },
  { s: "pop", toma: 3, t: 1.3 },
];
