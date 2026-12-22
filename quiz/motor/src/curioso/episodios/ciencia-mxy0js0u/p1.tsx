// Pregunta 8 (Ciencia): la velocidad de la luz. Un mismo mini video en el desierto:
// la científica llega al láser → dispara → el medidor se vuelve loco → el polvo se levanta al paso del rayo.
import React from "react";
import { INK, P, k, io, outC, lerp, osc, azar, tono, sacude, Camara, Cielo, Sol, Nube, Onoma, Brillos, Sombra, Vineta, Persona } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
type Sfx = "golpe" | "whoosh" | "pop" | "ding" | "boing" | "chirp" | "pasos" | "campana" | "risa" | "wah" | "error" | "click" | "alarma";
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= el lugar (mismo desierto a mediodía en las 4 tomas) =================
const ARENA = "#F2D08A", DUNA = "#F7C873", MESA = "#E0894B";
const HORIZ = 380;
// posiciones fijas del mundo
const LASER = { x: 300, y: 477 };          // boca del cañón en (468, 350)
const BOCA = { x: LASER.x + 168, y: LASER.y - 127 };
const MEDIDOR = { x: 700, y: 600 };        // aro sensor en (700, 350)
const HAZ_Y = BOCA.y;

const Cactus: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Sombra x={0} y={0} w={36} />
    <path d="M -18 -90 L -52 -90 L -52 -150" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M -18 -90 L -52 -90 L -52 -150" fill="none" stroke={P.verde} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 18 -120 L 50 -120 L 50 -175" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 18 -120 L 50 -120 L 50 -175" fill="none" stroke={P.verde} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" />
    <rect x={-22} y={-220} width={44} height={222} rx={22} fill={P.verde} {...L} />
    <path d="M 0 -200 L 0 -10" stroke={P.verdeOsc} strokeWidth={5} />
    {[-180, -140, -100, -60].map((yy, i) => <path key={i} d={`M -22 ${yy} l -8 -4 M 22 ${yy + 15} l 8 -4`} stroke={INK} strokeWidth={3} />)}
    <circle cx={0} cy={-224} r={9} fill={P.rosa} {...L} strokeWidth={3} />
  </g>
);

/** ondas de calor que suben */
const Calor: React.FC<{ t: number; h: number }> = ({ t, h }) => (
  <g opacity={0.45}>
    {Array.from({ length: 7 }, (_, i) => {
      const x = 40 + i * 140 + azar(i + 20) * 40, sube = ((t * 70 + azar(i) * 120) % 120);
      const y = h + 40 - sube;
      return <path key={i} d={`M ${x} ${y} q 10 -12 0 -24 q -10 -12 0 -24 q 10 -12 0 -24`} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" opacity={1 - sube / 120} />;
    })}
  </g>
);

const Desierto: React.FC<{ t: number; h?: number }> = ({ t, h = HORIZ }) => (
  <g>
    <Cielo colores={["#3FAEF5", "#74CCFF", "#BFE9FF", "#FFE9A8"]} hasta={h} />
    <circle cx={800} cy={95} r={160} fill="#FFF6C8" opacity={0.3 + 0.08 * osc(t, 1.2)} />
    <circle cx={800} cy={95} r={110} fill="#FFF0A0" opacity={0.45} />
    <Sol x={800} y={95} r={58} t={t} />
    <Nube x={210} y={95} s={0.6} t={t} vel={8} />
    <path d={`M -400 ${h + 10} L -60 ${h + 10} L -40 ${h - 90} L 140 ${h - 100} L 160 ${h + 10} L 520 ${h + 10} L 540 ${h - 55} L 640 ${h - 62} L 660 ${h + 10} L 1360 ${h + 10} Z`} fill={MESA} {...L} />
    <path d={`M -44 ${h - 55} L 150 ${h - 62} M 538 ${h - 25} L 645 ${h - 30}`} stroke={tono(MESA, 0.8)} strokeWidth={6} />
    <path d={`M -400 ${h + 14} Q -150 ${h - 40} 100 ${h + 8} Q 350 ${h - 36} 600 ${h + 10} Q 850 ${h - 46} 1100 ${h + 8} Q 1250 ${h - 24} 1360 ${h + 14} L 1360 1000 L -400 1000 Z`} fill={DUNA} {...L} />
    <rect x={-400} y={h + 24} width={1760} height={800} fill={ARENA} stroke={INK} strokeWidth={5} />
    {Array.from({ length: 20 }, (_, i) => {
      const x = -80 + i * 58 + azar(i + 3) * 30, y = h + 50 + azar(i + 11) * 220;
      return <path key={i} d={`M ${x} ${y} q 18 -8 36 0 q 18 8 36 0`} stroke={tono(ARENA, 0.82)} strokeWidth={4} fill="none" strokeLinecap="round" />;
    })}
    {[[140, h + 140, 22], [560, h + 90, 16], [880, h + 230, 26]].map(([x, y, r], i) => (
      <g key={i}><ellipse cx={x} cy={y} rx={r} ry={r * 0.6} fill="#C9A26A" {...L} strokeWidth={4} /><ellipse cx={x - r * 0.3} cy={y - r * 0.2} rx={r * 0.3} ry={r * 0.15} fill="#E2C28E" /></g>
    ))}
    <Cactus x={70} y={h + 60} s={0.5} />
    <Cactus x={880} y={h + 125} s={0.75} />
    <Calor t={t} h={h} />
  </g>
);

// ================= la científica (misma ropa en todo el video) =================
const GorroGafas = (
  <g>
    <path d="M -60 -230 Q 0 -246 60 -230 Q 42 -236 35 -246 Q 30 -278 0 -278 Q -30 -278 -35 -246 Q -42 -236 -60 -230 Z" fill="#E8D6A8" stroke={INK} strokeWidth={4} />
    <rect x={-32} y={-244} width={64} height={7} fill={P.naranja} />
    <path d="M -40 -206 L 40 -206" stroke={INK} strokeWidth={6} />
    <rect x={-31} y={-216} width={26} height={20} rx={8} fill={P.celeste} stroke={INK} strokeWidth={4} />
    <rect x={5} y={-216} width={26} height={20} rx={8} fill={P.celeste} stroke={INK} strokeWidth={4} />
    <path d="M -26 -212 l 8 0 M 10 -212 l 8 0" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
  </g>
);
const CIENT = { piel: P.pielMorena, ropa: "#F4F6FF", pantalon: "#3B3F6B", pelo: "#2B1B10", gorro: GorroGafas };

// ================= los aparatos =================
const Laser: React.FC<{ x: number; y: number; s?: number; t: number; carga?: number; retro?: number }> = ({ x, y, s = 1, t, carga = 0, retro = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Sombra x={0} y={0} w={70} />
    <path d="M 0 -80 L -55 0 M 0 -80 L 55 0 M 0 -80 L 8 4" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <path d="M 0 -80 L -55 0 M 0 -80 L 55 0 M 0 -80 L 8 4" stroke={P.grisOsc} strokeWidth={6} strokeLinecap="round" />
    <path d="M -20 -100 Q -90 -60 -120 0" stroke={INK} strokeWidth={6} fill="none" />
    <rect x={-14} y={-102} width={28} height={26} rx={6} fill={P.grisOsc} {...L} />
    <g transform={`translate(${-retro * 14} 0)`}>
      <rect x={-90} y={-160} width={180} height={66} rx={22} fill={P.morado} {...L} strokeWidth={6} />
      <rect x={-72} y={-151} width={100} height={12} rx={6} fill={tono(P.morado, 1.4)} />
      {[0, 1, 2].map((i) => <rect key={i} x={-72 + i * 22} y={-130} width={12} height={26} rx={5} fill={tono(P.morado, 0.7)} />)}
      <rect x={10} y={-130} width={62} height={20} rx={6} fill={INK} />
      <rect x={14} y={-126} width={54 * carga} height={12} rx={4} fill={carga > 0.95 ? P.amarillo : P.verde} />
      <rect x={86} y={-142} width={64} height={30} rx={8} fill={P.gris} {...L} />
      {[0, 1].map((i) => <rect key={i} x={100 + i * 22} y={-147} width={9} height={40} rx={3} fill={P.grisOsc} {...L} strokeWidth={3} />)}
      <circle cx={154} cy={-127} r={17 + carga * 26 + osc(t, 6) * 3 * carga} fill={P.rojo} opacity={0.3 * carga} />
      <circle cx={154} cy={-127} r={16} fill={carga > 0 ? P.rojo : "#7A1F2B"} {...L} />
      <circle cx={149} cy={-132} r={5} fill="#FFD6DC" />
      <rect x={-52} y={-176} width={36} height={18} rx={6} fill={P.rojo} {...L} strokeWidth={4} />
      <circle cx={60} cy={-170} r={7} fill={osc(t, 3) > 0 ? P.verde : P.verdeOsc} {...L} strokeWidth={3} />
      <path d="M 60 -177 L 60 -200" stroke={INK} strokeWidth={4} />
    </g>
  </g>
);

const Medidor: React.FC<{ x: number; y: number; s?: number; t: number; pantalla: string; alerta?: boolean }> = ({ x, y, s = 1, t, pantalla, alerta }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Sombra x={0} y={0} w={60} />
    <path d="M -45 0 L 0 -30 L 45 0" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
    <rect x={-8} y={-92} width={16} height={92} fill={P.grisOsc} {...L} strokeWidth={4} />
    <rect x={-5} y={-228} width={10} height={32} fill={P.gris} {...L} strokeWidth={3} />
    <circle cx={0} cy={-250} r={24} fill="none" stroke={INK} strokeWidth={13} />
    <circle cx={0} cy={-250} r={24} fill="none" stroke={P.turquesa} strokeWidth={6} />
    <rect x={-80} y={-200} width={160} height={112} rx={18} fill={P.amarillo} {...L} strokeWidth={6} />
    <rect x={-66} y={-188} width={132} height={58} rx={8} fill="#123A2A" {...L} strokeWidth={4} />
    <text x={0} y={-146} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={34} fill="#7CFF9B">{pantalla}</text>
    <path d="M -60 -184 L -20 -184" stroke="#2C6A4A" strokeWidth={3} />
    <circle cx={-52} cy={-108} r={10} fill={P.grisOsc} {...L} strokeWidth={3} />
    <path d={`M -52 -108 L ${-52 + Math.cos(t * 9) * 8} ${-108 + Math.sin(t * 9) * 8}`} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
    <circle cx={-22} cy={-108} r={10} fill={P.grisOsc} {...L} strokeWidth={3} />
    <circle cx={50} cy={-108} r={10} fill={alerta && osc(t, 4) > 0 ? P.rojo : "#7A1F2B"} {...L} strokeWidth={3} />
    {alerta && osc(t, 4) > 0 && <circle cx={50} cy={-108} r={20} fill={P.rojo} opacity={0.35} />}
  </g>
);

/** el rayo láser: de x1 a x2 a la altura y */
const Haz: React.FC<{ x1: number; x2: number; y: number; t: number; grueso?: number }> = ({ x1, x2, y, t, grueso = 1 }) => {
  if (x2 <= x1) return null;
  const g = grueso * (1 + osc(t, 9) * 0.12);
  return (
    <g>
      <line x1={x1} y1={y} x2={x2} y2={y} stroke={P.rojo} strokeWidth={34 * g} strokeLinecap="round" opacity={0.25} />
      <line x1={x1} y1={y} x2={x2} y2={y} stroke={INK} strokeWidth={17 * g} strokeLinecap="round" />
      <line x1={x1} y1={y} x2={x2} y2={y} stroke={P.rojo} strokeWidth={11 * g} strokeLinecap="round" />
      <line x1={x1} y1={y} x2={x2} y2={y} stroke="#FFE3E7" strokeWidth={4 * g} strokeLinecap="round" />
    </g>
  );
};

const BolaPaja: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <circle r={34} fill="#D9B27A" {...L} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${-26 + i * 6} ${-20 + i * 4} Q 0 ${30 - i * 10} ${26 - i * 4} ${-10 + i * 6}`} stroke="#9A6A34" strokeWidth={4} fill="none" />)}
  </g>
);

const Lagartija: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => {
  const f = osc(t, 5);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={0} y={4} w={40} />
      <path d={`M 30 -10 Q 70 ${-10 + f * 10} 105 ${-2 - f * 12}`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={`M 30 -10 Q 70 ${-10 + f * 10} 105 ${-2 - f * 12}`} stroke="#6CC04A" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d={`M -14 -6 L ${-26 + f * 10} 6 M 16 -6 L ${26 - f * 10} 6`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={0} cy={-12} rx={36} ry={13} fill="#6CC04A" {...L} strokeWidth={4} />
      {[-10, 6, 20].map((xx, i) => <circle key={i} cx={xx} cy={-16} r={3} fill={P.verdeOsc} />)}
      <ellipse cx={-42} cy={-18} rx={17} ry={11} fill="#6CC04A" {...L} strokeWidth={4} />
      <circle cx={-46} cy={-22} r={4} fill={INK} />
    </g>
  );
};

// ================= 1. desierto, sol intenso y sombra corta =================
const A: T = ({ t, d }) => {
  const anda = outC(k(t, 0, 1.4));
  const px = lerp(40, 210, anda);
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 390, y: 330, z: 1.2 }}>
      <Desierto t={t} />
      <BolaPaja x={lerp(1000, -100, k(t, 0, d))} y={500 - Math.abs(Math.sin(t * 5)) * 26} rot={-t * 300} s={0.9} />
      <Laser x={LASER.x} y={LASER.y} t={t} carga={k(t, 1.6, d) * 0.3} />
      <Medidor x={MEDIDOR.x} y={MEDIDOR.y} s={1} t={t} pantalla="--- ---" />
      <Persona x={px} y={520} s={0.9} t={t} camina={t < 1.4} brazo={io(k(t, 1.4, 1.8))} {...CIENT} />
      <Brillos t={t} x={800} y={95} r={95} n={6} color="#FFFFFF" />
    </Camara>
  );
};

// ================= 2. el láser dispara: ¡ZAP! =================
const B: T = ({ t, d }) => {
  const FUEGO = 0.35;
  const carga = t < FUEGO ? lerp(0.3, 1, k(t, 0, FUEGO)) : 1;
  const x2 = lerp(BOCA.x, 1500, outC(k(t, FUEGO, FUEGO + 0.18)));
  const flash = t >= FUEGO ? 1 - k(t, FUEGO, FUEGO + 0.3) : 0;
  const retro = t >= FUEGO ? Math.sin(k(t, FUEGO, FUEGO + 0.25) * Math.PI) : 0;
  return (
    <Camara t={t} d={d} de={{ x: 360, y: 330, z: 1.7 }} a={{ x: 470, y: 340, z: 1.5 }} sac={sacude(t, FUEGO, 16)}>
      <Desierto t={t + 2} />
      <Medidor x={MEDIDOR.x} y={MEDIDOR.y} s={1} t={t} pantalla="--- ---" />
      <Laser x={LASER.x} y={LASER.y} t={t} carga={carga} retro={retro} />
      {t >= FUEGO && <Haz x1={BOCA.x} x2={x2} y={HAZ_Y} t={t} />}
      {flash > 0 && <circle cx={BOCA.x} cy={BOCA.y} r={30 + (1 - flash) * 60} fill="#FFF3B0" stroke={INK} strokeWidth={4} opacity={flash} />}
      {t >= FUEGO && Array.from({ length: 8 }, (_, i) => {
        const p = k(t, FUEGO, FUEGO + 0.7), a = Math.PI + (i / 7) * Math.PI;
        return <circle key={i} cx={LASER.x + Math.cos(a) * (40 + p * 90)} cy={LASER.y - 6 + Math.sin(a) * (10 + p * 40)} r={9 * (1 - p) + 2} fill="#E8C27A" stroke={INK} strokeWidth={3} opacity={1 - p} />;
      })}
      <Persona x={210} y={520} s={0.9} t={t} brazo={1} boca={t >= FUEGO ? "susto" : "feliz"} {...CIENT} />
      <Onoma t={t} cuando={FUEGO} texto="¡ZAP!" x={560} y={230} size={70} color={P.amarillo} />
    </Camara>
  );
};

// ================= 3. acercamiento al medidor digital =================
const PRIM = [1, 2, 4, 5, 6, 7, 8, 9];
const cifras = (n: number) => {
  const a = PRIM[Math.floor(azar(n * 13 + 1) * 8)];
  const r = Array.from({ length: 5 }, (_, i) => Math.floor(azar(n * 13 + i + 2) * 10));
  return `${a}${r[0]}${r[1]} ${r[2]}${r[3]}${r[4]}`;
};
const C: T = ({ t, d }) => {
  const pantalla = t < 1.45 ? cifras(Math.floor(t / 0.07)) : (osc(t, 3) > -0.3 ? "??? ???" : "");
  return (
    <g>
      <Camara t={t} d={d} de={{ x: 660, y: 400, z: 1.25 }} a={{ x: 700, y: 430, z: 2.4 }} sac={sacude(t, 1.45, 6, 0.3)}>
        <Desierto t={t + 4} />
        <Laser x={LASER.x} y={LASER.y} t={t} carga={1} />
        <Haz x1={BOCA.x} x2={1500} y={HAZ_Y} t={t} />
        <Medidor x={MEDIDOR.x} y={MEDIDOR.y} s={1} t={t} pantalla={pantalla} alerta />
        <Haz x1={MEDIDOR.x - 2} x2={MEDIDOR.x + 30} y={HAZ_Y} t={t} />
        <Brillos t={t} x={MEDIDOR.x} y={HAZ_Y} r={42} n={5} />
        {[0, 1, 2].map((i) => {
          const p = ((t * 1.6 + i / 3) % 1);
          return <path key={i} d={`M ${MEDIDOR.x - 92 - p * 30} ${MEDIDOR.y - 170 + i * 20} l -14 0`} stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={1 - p} />;
        })}
      </Camara>
      <Vineta fuerza={0.35 * k(t, 0, d)} />
    </g>
  );
};

// ================= 4. el polvo se levanta al paso del rayo =================
const D: T = ({ t, d }) => {
  const Y = 380, SUELO = 450;
  return (
    <Camara t={t} d={d} de={{ x: 420, y: 320, z: 1.05 }} a={{ x: 540, y: 310, z: 1.15 }}>
      <Desierto t={t + 6} h={300} />
      {/* el láser y el medidor, lejos en el horizonte */}
      <Laser x={60} y={330} s={0.35} t={t} carga={1} />
      <Medidor x={330} y={345} s={0.35} t={t} pantalla="" alerta />
      {/* banco de arena en primer plano */}
      <path d={`M -400 ${SUELO} Q 0 ${SUELO - 30} 400 ${SUELO} Q 800 ${SUELO + 25} 1360 ${SUELO - 10} L 1360 1000 L -400 1000 Z`} fill={tono(ARENA, 1.08)} {...L} />
      {Array.from({ length: 14 }, (_, i) => {
        const x = -60 + i * 85 + azar(i + 40) * 30, y = SUELO + 40 + azar(i + 41) * 110;
        return <path key={i} d={`M ${x} ${y} q 22 -10 44 0 q 22 10 44 0`} stroke={tono(ARENA, 0.82)} strokeWidth={5} fill="none" strokeLinecap="round" />;
      })}
      {Array.from({ length: 9 }, (_, i) => {
        const x = 40 + i * 110 + azar(i + 60) * 40, y = SUELO - 6 + azar(i + 61) * 30, j = osc(t, 11, azar(i)) * 3;
        return <ellipse key={i} cx={x + j} cy={y - Math.abs(j)} rx={10 + azar(i + 62) * 8} ry={7} fill="#B98E5A" {...L} strokeWidth={3} />;
      })}
      <Lagartija x={lerp(640, -160, io(k(t, 0.15, 1.7)))} y={SUELO + 50} s={1.1} t={t} />
      {/* polvo que sube hacia el rayo */}
      {Array.from({ length: 30 }, (_, i) => {
        const ti = azar(i) * 1.3, p = k(t, ti, ti + 0.9);
        if (p <= 0 || p >= 1) return null;
        const x0 = azar(i + 30) * 1100 - 40;
        const x = x0 + p * 140 + Math.sin(p * 6 + i) * 12, y = SUELO - 4 - outC(p) * (SUELO - Y + 30 + azar(i + 5) * 40);
        const r = 6 + p * 18 * (0.6 + azar(i + 7));
        return <circle key={i} cx={x} cy={y} r={r} fill={i % 3 ? "#E8C27A" : "#F4DDAA"} stroke={INK} strokeWidth={3} opacity={1 - p * 0.8} />;
      })}
      <Haz x1={-300} x2={1400} y={Y} t={t} grueso={1.3} />
      {/* chispas que corren por el rayo */}
      {Array.from({ length: 8 }, (_, i) => {
        const x = ((azar(i + 80) * 1400 + t * 2400) % 1500) - 250;
        return <line key={i} x1={x} y1={Y + (azar(i) - 0.5) * 8} x2={x + 70} y2={Y + (azar(i) - 0.5) * 8} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />;
      })}
      <Brillos t={t} x={lerp(300, 700, k(t, 0, d))} y={Y} r={50} n={4} />
    </Camara>
  );
};

export const TOMAS: React.FC<{ t: number; d: number }>[] = [A, B, C, D];

export const SFX: { s: Sfx; toma: number; t: number; v?: number }[] = [
  { s: "pasos", toma: 0, t: 0.1, v: 0.7 },
  { s: "click", toma: 0, t: 1.75 },
  { s: "chirp", toma: 1, t: 0.05, v: 0.6 },
  { s: "golpe", toma: 1, t: 0.35, v: 0.8 },
  { s: "whoosh", toma: 1, t: 0.37 },
  { s: "click", toma: 2, t: 0.15, v: 0.6 },
  { s: "click", toma: 2, t: 0.6, v: 0.6 },
  { s: "click", toma: 2, t: 1.05, v: 0.6 },
  { s: "alarma", toma: 2, t: 1.45, v: 0.5 },
  { s: "whoosh", toma: 3, t: 0.1, v: 0.8 },
  { s: "pop", toma: 3, t: 0.7, v: 0.5 },
];
