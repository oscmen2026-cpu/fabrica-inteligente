// Pregunta 5 (Ciencia): ¿Qué fenómeno causa la aurora boreal?
// Mini video: una fotógrafa llega de noche a una cabaña ártica con su trípode, el cielo se enciende de luces,
// una lluvia de chispas cruza las cortinas de luz y su cámara las captura.
import React from "react";
import { INK, P, k, io, outC, lerp, osc, azar, tono, sacude, clamp, Camara, Cielo, CIELO_NOCHE, Luna, Estrellas, Onoma, Brillos, Vineta, Persona, Sombra } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= lugar, colores y personaje (iguales en las 4 tomas) =================
const NIEVE = "#EEF5FF";
const NIEVE_SOMBRA = "#C6D8F4";
const PINO = "#1E7A5E";
const MONTE = "#7F95C8";
const PARKA = P.rojo;
const CUERPO = "#3A3F52";
const AUR = ["#3CF0A0", "#2FE0C8", "#B07BFF"];

/** cortinas de luz que ondulan en el cielo (fuerza 0 = apagada, 1 = plena, >1 = más brillante) */
const Aurora: React.FC<{ t: number; fuerza: number; y?: number; alto?: number; x0?: number; x1?: number }> = ({ t, fuerza, y = 120, alto = 170, x0 = -260, x1 = 1220 }) => {
  if (fuerza <= 0) return null;
  const N = 30;
  return (
    <g>
      {[2, 1, 0].map((b) => {
        const top: [number, number][] = [], bot: [number, number][] = [];
        for (let i = 0; i <= N; i++) {
          const x = lerp(x0, x1, i / N);
          const ola = Math.sin(x * 0.008 + t * 1.4 + b * 1.7) * 34 + Math.sin(x * 0.019 - t * 0.9 + b) * 14;
          const yy = y + b * 46 + ola;
          const h = alto * (0.55 + 0.45 * Math.sin(x * 0.012 + t * 1.1 + b * 2.3)) * (1 - b * 0.2) * (0.4 + 0.6 * Math.min(1, fuerza));
          top.push([x, yy]);
          bot.push([x, yy + h]);
        }
        const c = AUR[b];
        const linea = top.map(([a, bb], i) => `${i ? "L" : "M"} ${a} ${bb}`).join(" ");
        const cuerpo = linea + " " + bot.slice().reverse().map(([a, bb]) => `L ${a} ${bb}`).join(" ") + " Z";
        const op = clamp(0.5 * fuerza, 0, 0.85);
        return (
          <g key={b}>
            <path d={linea} stroke={c} strokeWidth={34} fill="none" opacity={op * 0.35} strokeLinecap="round" />
            <path d={cuerpo} fill={c} opacity={op} />
            {top.map(([a, bb], i) => (i % 2 ? null : <line key={i} x1={a} y1={bb + 4} x2={bot[i][0]} y2={bot[i][1] - 6} stroke={tono(c, 1.35)} strokeWidth={5} opacity={op * (0.5 + 0.5 * osc(t, 1.6, i * 0.13 + b))} strokeLinecap="round" />))}
            <path d={linea} stroke={tono(c, 1.5)} strokeWidth={6} fill="none" opacity={clamp(fuerza)} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

/** montañas nevadas al fondo con el borde del horizonte en y */
const Montanas: React.FC<{ y: number }> = ({ y }) => {
  const picos: [number, number, number][] = [[-200, 170, 40], [120, 230, 46], [470, 190, 40], [820, 210, 44]];
  return (
    <g>
      <path d={`M -400 ${y} L -200 ${y - 170} L -60 ${y - 60} L 120 ${y - 230} L 300 ${y - 70} L 470 ${y - 190} L 640 ${y - 50} L 820 ${y - 210} L 1000 ${y - 60} L 1360 ${y - 150} L 1360 ${y + 20} L -400 ${y + 20} Z`} fill={MONTE} {...L} />
      {picos.map(([px, h, w], i) => (
        <path key={i} d={`M ${px - w} ${y - h + 46} L ${px} ${y - h} L ${px + w} ${y - h + 46} L ${px + w * 0.4} ${y - h + 36} L ${px} ${y - h + 52} L ${px - w * 0.4} ${y - h + 36} Z`} fill={NIEVE} {...L} strokeWidth={4} />
      ))}
    </g>
  );
};

/** suelo de nieve con lomas desde y */
const Nevado: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <path d={`M -400 ${y} Q -150 ${y - 50} 120 ${y - 10} Q 380 ${y - 60} 620 ${y - 8} Q 860 ${y - 55} 1360 ${y} L 1360 1000 L -400 1000 Z`} fill={NIEVE} {...L} />
    {Array.from({ length: 9 }, (_, i) => {
      const x = -80 + i * 130 + azar(i + 40) * 40, yy = y + 40 + azar(i + 41) * 120;
      return <path key={i} d={`M ${x} ${yy} q 40 -18 80 0`} stroke={NIEVE_SOMBRA} strokeWidth={7} fill="none" strokeLinecap="round" />;
    })}
  </g>
);

const Pino: React.FC<{ x: number; y: number; s?: number; t?: number; fase?: number; color?: string }> = ({ x, y, s = 1, t = 0, fase = 0, color = PINO }) => {
  const m = osc(t, 0.9, fase) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={0} y={0} w={70} />
      <rect x={-12} y={-40} width={24} height={44} fill={P.cafe} {...L} />
      <g transform={`rotate(${m} 0 0)`}>
        {[0, 1, 2].map((i) => {
          const w = 90 - i * 22, yb = -30 - i * 55;
          return (
            <g key={i}>
              <path d={`M ${-w} ${yb} L 0 ${yb - 95} L ${w} ${yb} Z`} fill={color} {...L} />
              <path d={`M ${-w * 0.55} ${yb - 40} L 0 ${yb - 95} L ${w * 0.55} ${yb - 40} Q ${w * 0.25} ${yb - 30} 0 ${yb - 42} Q ${-w * 0.25} ${yb - 30} ${-w * 0.55} ${yb - 40} Z`} fill={NIEVE} {...L} strokeWidth={3} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

const Cabana: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Sombra x={0} y={0} w={180} />
    <rect x={60} y={-250} width={40} height={90} fill="#8E4B3A" {...L} />
    {[0, 1, 2, 3].map((i) => {
      const p = (t * 0.6 + i * 0.25) % 1;
      return <circle key={i} cx={80 + p * 170} cy={-262 - p * 70} r={14 + p * 22} fill="#DDE4F2" opacity={1 - p} stroke={INK} strokeWidth={3} />;
    })}
    <rect x={-150} y={-170} width={300} height={170} fill={P.cafeClaro} {...L} strokeWidth={6} />
    {[-140, -110, -80, -50, -20].map((yy) => <path key={yy} d={`M -146 ${yy} L 146 ${yy}`} stroke={P.cafe} strokeWidth={5} />)}
    <path d="M -185 -160 L 0 -270 L 185 -160 Z" fill="#7A3E2A" {...L} strokeWidth={6} />
    <path d="M -192 -156 L 0 -280 L 192 -156 Q 150 -138 120 -156 Q 60 -134 20 -156 Q -40 -136 -80 -156 Q -130 -134 -192 -156 Z" fill={NIEVE} {...L} />
    <rect x={-115} y={-128} width={76} height={64} rx={6} fill="#FFD86B" {...L} />
    <path d="M -77 -128 L -77 -64 M -115 -96 L -39 -96" stroke={INK} strokeWidth={4} />
    <circle cx={-77} cy={-96} r={70} fill="#FFE9A0" opacity={0.22 + 0.06 * osc(t, 1.3)} />
    <rect x={30} y={-120} width={72} height={120} rx={6} fill={P.cafe} {...L} />
    <circle cx={88} cy={-60} r={6} fill={P.amarillo} stroke={INK} strokeWidth={3} />
    <path d="M -170 0 Q -120 -26 -60 -4 Q 0 -22 60 -4 Q 120 -26 170 0 Z" fill={NIEVE} {...L} strokeWidth={4} />
  </g>
);

/** copos de nieve empujados por el viento */
const Ventisca: React.FC<{ t: number; n?: number; vel?: number; cae?: number }> = ({ t, n = 60, vel = 420, cae = 60 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const x = ((azar(i) * 1400 + t * vel * (0.7 + azar(i + 2) * 0.6)) % 1400) - 220;
      const y = ((azar(i + 30) * 700 + t * cae) % 700) - 50 + osc(t, 1.3, azar(i + 8)) * 14;
      const r = 3 + azar(i + 11) * 5;
      return <circle key={i} cx={x} cy={y} r={r} fill="#FFFFFF" stroke={INK} strokeWidth={1.5} opacity={0.92} />;
    })}
  </g>
);
/** ráfagas de viento (rayitas blancas curvas) */
const Rafagas: React.FC<{ t: number; n?: number }> = ({ t, n = 7 }) => (
  <g opacity={0.75}>
    {Array.from({ length: n }, (_, i) => {
      const x = ((azar(i + 60) * 1400 + t * 950) % 1400) - 250, y = 110 + azar(i + 65) * 380;
      return <path key={i} d={`M ${x} ${y} q 40 -14 80 0 q 30 10 60 -4 q 20 -10 10 -22`} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" />;
    })}
  </g>
);

const GORRO = (
  <g>
    <path d="M -36 -168 Q 0 -152 36 -168 L 38 -154 Q 0 -138 -38 -154 Z" fill={P.turquesa} stroke={INK} strokeWidth={4} />
    <path d="M 22 -156 L 30 -118 L 46 -122 L 36 -158 Z" fill={P.turquesa} stroke={INK} strokeWidth={4} />
    <path d="M -42 -218 Q -40 -270 0 -270 Q 40 -270 42 -218 Z" fill={P.amarillo} stroke={INK} strokeWidth={4} />
    <rect x={-46} y={-228} width={92} height={18} rx={9} fill={P.naranja} stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-274} r={13} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
  </g>
);
const Fotografa: React.FC<{ x: number; y: number; s?: number; t: number; camina?: boolean; brazo?: number; boca?: "feliz" | "o" | "susto" }> = ({ x, y, s = 1, t, camina, brazo = 0, boca = "o" }) => (
  <Persona x={x} y={y} s={s} t={t} piel={P.pielMorena} ropa={PARKA} pantalon="#2B3566" pelo="#2A1A12" camina={camina} brazo={brazo} boca={boca} gorro={GORRO} />
);

/** trípode (pies en x, y; mide 150 px) — abre 0 = cerrado, 1 = abierto */
const Tripode: React.FC<{ x: number; y: number; s?: number; abre?: number; rot?: number }> = ({ x, y, s = 1, abre = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {[-1, 1, 0].map((sg) => (
      <g key={sg}>
        <path d={`M 0 -150 L ${sg * (8 + 62 * abre)} ${sg === 0 ? 4 : 0}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <path d={`M 0 -150 L ${sg * (8 + 62 * abre)} ${sg === 0 ? 4 : 0}`} stroke={P.gris} strokeWidth={6} strokeLinecap="round" />
      </g>
    ))}
    <rect x={-20} y={-162} width={40} height={18} rx={6} fill={P.grisOsc} {...L} strokeWidth={4} />
  </g>
);
/** cámara de fotos chica (apoyada en x, y) */
const CamaraFoto: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-30} y={-88} width={44} height={22} rx={6} fill={CUERPO} {...L} />
    <rect x={-60} y={-72} width={120} height={70} rx={14} fill={CUERPO} {...L} />
    <rect x={-60} y={-58} width={120} height={12} fill={P.turquesa} stroke={INK} strokeWidth={3} />
    <circle cx={12} cy={-36} r={24} fill="#22263A" {...L} />
    <circle cx={12} cy={-36} r={11} fill={AUR[0]} opacity={0.85} />
    <circle cx={6} cy={-42} r={4} fill="#FFFFFF" />
    <circle cx={42} cy={-78} r={8} fill={P.rojo} {...L} strokeWidth={3} />
  </g>
);

const Fondo: React.FC<{ t: number; aurora: number; horizonte?: number }> = ({ t, aurora, horizonte = 430 }) => (
  <g>
    <Cielo colores={CIELO_NOCHE} />
    <Estrellas t={t} n={45} alto={horizonte - 80} />
    <Aurora t={t} fuerza={aurora} y={60} alto={150} />
    <Luna x={150} y={90} r={40} />
    <Montanas y={horizonte} />
    <Nevado y={horizonte} />
  </g>
);

// ================= 1. Noche ártica con nieve y viento =================
const A: T = ({ t, d }) => {
  const px = lerp(120, 400, k(t, 0, d));
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 520, y: 290, z: 1.12 }} sac={sacude(t, 0.25, 6)}>
      <Fondo t={t} aurora={k(t, d * 0.55, d) * 0.35} />
      <Pino x={600} y={440} s={0.6} t={t} fase={0.3} />
      <Cabana x={770} y={470} s={0.95} t={t} />
      <Pino x={930} y={500} s={0.85} t={t} fase={0.6} />
      {Array.from({ length: 8 }, (_, i) => {
        const fx = 100 + i * 38;
        return fx < px - 20 ? <ellipse key={i} cx={fx} cy={528 + (i % 2) * 12} rx={11} ry={5} fill={NIEVE_SOMBRA} /> : null;
      })}
      <Tripode x={px + 62} y={500} s={0.6} abre={0} rot={-22} />
      <Fotografa x={px} y={530} s={0.95} t={t} camina boca="o" />
      <Pino x={70} y={590} s={1.05} t={t} fase={0.1} />
      <Rafagas t={t} />
      <Ventisca t={t} n={70} vel={520} cae={70} />
      <Onoma t={t} cuando={0.25} texto="¡FIUU!" x={560} y={140} size={64} color={P.celeste} rot={-6} />
    </Camara>
  );
};

// ================= 2. Corte al cielo: aparecen luces verdes =================
const B: T = ({ t, d }) => {
  const f = lerp(0.35, 1, outC(k(t, 0, 1.2)));
  const brazo = io(k(t, 0.3, 0.8));
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 360, z: 1 }} a={{ x: 480, y: 270, z: 1.1 }}>
      <Cielo colores={CIELO_NOCHE} />
      <Estrellas t={t} n={55} alto={520} />
      <Aurora t={t} fuerza={f} y={70} alto={250} />
      <g opacity={k(t, 0.4, 0.9)}><Brillos t={t} x={560} y={190} r={170} n={6} color="#C9FFE6" /></g>
      <Montanas y={530} />
      <Nevado y={530} />
      <Pino x={60} y={600} s={1.1} t={t} fase={0.1} />
      <Pino x={180} y={570} s={0.75} t={t} fase={0.4} />
      <Cabana x={870} y={600} s={0.8} t={t} />
      <g transform="translate(470 600) scale(0.7)">
        <Tripode x={0} y={0} abre={k(t, 0, 0.5)} />
        <CamaraFoto x={0} y={-150} />
      </g>
      <Fotografa x={330} y={600} s={0.72} t={t} brazo={brazo} boca={t > 0.5 ? "susto" : "o"} />
      <Ventisca t={t} n={30} vel={260} cae={60} />
    </Camara>
  );
};

// ================= 3. Zoom a la ráfaga de partículas =================
const C: T = ({ t, d }) => {
  const f = 1 + 0.45 * Math.max(0, osc(t, 1.8));
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 330, z: 1.15 }} a={{ x: 540, y: 250, z: 1.7 }} sac={sacude(t, 0.8, 10)}>
      <Cielo colores={CIELO_NOCHE} />
      <Estrellas t={t} n={60} alto={600} />
      <Aurora t={t} fuerza={f} y={170} alto={230} />
      {Array.from({ length: 34 }, (_, i) => {
        const vel = 0.9 + azar(i + 1) * 0.7;
        const p = (t * vel + azar(i)) % 1;
        const x0 = -260 + azar(i + 5) * 320, y0 = -80 + azar(i + 3) * 260;
        const x = lerp(x0, x0 + 900, p), y = lerp(y0, y0 + 300, p);
        const c = i % 3 === 0 ? P.amarillo : i % 3 === 1 ? "#FFFFFF" : "#FFB2E0";
        const fade = 1 - k(p, 0.8, 1);
        const choque = k(p, 0.78, 1);
        return (
          <g key={i}>
            <g opacity={fade}>
              <line x1={x - 120} y1={y - 40} x2={x} y2={y} stroke={c} strokeWidth={6} strokeLinecap="round" opacity={0.55} />
              <circle cx={x} cy={y} r={16} fill={c} opacity={0.3} />
              <circle cx={x} cy={y} r={7} fill={c} stroke={INK} strokeWidth={3} />
            </g>
            {choque > 0 && <circle cx={x} cy={y} r={10 + choque * 34} fill="none" stroke={AUR[i % 3]} strokeWidth={5} opacity={1 - choque} />}
          </g>
        );
      })}
      <Montanas y={560} />
      <Nevado y={560} />
      <Pino x={120} y={640} s={1} t={t} />
      <Pino x={840} y={630} s={0.9} t={t} fase={0.5} />
      <Onoma t={t} cuando={0.8} texto="¡ZAS!" x={720} y={110} size={70} color={AUR[0]} rot={8} />
      <Vineta fuerza={0.45} />
    </Camara>
  );
};

// ================= 4. La cámara captura los destellos =================
const D: T = ({ t, d }) => {
  const clics = [0.55, 1.25];
  const press = Math.max(...clics.map((c) => Math.max(0, Math.sin(k(t, c - 0.18, c + 0.18) * Math.PI))));
  const flash = Math.max(...clics.map((c) => (t >= c ? 1 - k(t, c, c + 0.3) : 0)));
  const foco = Math.max(...clics.map((c) => (t >= c ? outC(k(t, c, c + 0.2)) : 0)));
  const hx = 652, hy = 64 + press * 44;
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 470, y: 290, z: 1.14 }} sac={sacude(t, 0.55, 8, 0.3)}>
      <Fondo t={t} aurora={1} horizonte={480} />
      <Pino x={90} y={560} s={1} t={t} />
      <Pino x={880} y={560} s={0.95} t={t} fase={0.5} />
      {/* trípode */}
      {[-1, 1, 0].map((sg) => (
        <g key={sg}>
          <path d={`M 480 420 L ${480 + sg * 120} 640`} stroke={INK} strokeWidth={24} strokeLinecap="round" />
          <path d={`M 480 420 L ${480 + sg * 120} 640`} stroke={P.gris} strokeWidth={12} strokeLinecap="round" />
        </g>
      ))}
      {/* cámara grande vista por detrás */}
      <path d="M 262 210 Q 200 300 262 380" stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" />
      <path d="M 262 210 Q 200 300 262 380" stroke={P.turquesa} strokeWidth={10} fill="none" strokeLinecap="round" />
      <rect x={330} y={110} width={130} height={56} rx={14} fill={CUERPO} {...L} strokeWidth={6} />
      <rect x={600} y={130} width={64} height={26} rx={8} fill={P.grisOsc} {...L} strokeWidth={5} />
      <ellipse cx={632} cy={128 + press * 8} rx={24} ry={12} fill={P.rojo} {...L} strokeWidth={5} />
      <rect x={258} y={150} width={444} height={272} rx={34} fill={CUERPO} {...L} strokeWidth={7} />
      <rect x={258} y={392} width={444} height={14} fill={tono(CUERPO, 0.75)} />
      <defs><clipPath id="p5-pantalla"><rect x={290} y={185} width={300} height={190} rx={14} /></clipPath></defs>
      <g clipPath="url(#p5-pantalla)">
        <g transform="translate(290 185) scale(0.3125 0.3167)">
          <rect x={0} y={0} width={960} height={600} fill={P.nocheOsc} />
          <Estrellas t={t} n={25} alto={320} />
          <Aurora t={t} fuerza={1.2} y={110} alto={220} x0={-80} x1={1040} />
          <path d="M 0 470 Q 240 430 480 465 Q 720 430 960 470 L 960 600 L 0 600 Z" fill={NIEVE} stroke={INK} strokeWidth={8} />
          {[90, 230, 760, 880].map((xx, i) => <path key={i} d={`M ${xx - 50} 480 L ${xx} ${330 - i * 10} L ${xx + 50} 480 Z`} fill={PINO} stroke={INK} strokeWidth={8} />)}
        </g>
        <rect x={290} y={185} width={300} height={190} fill="#FFFFFF" opacity={flash * 0.8} />
      </g>
      <rect x={290} y={185} width={300} height={190} rx={14} fill="none" {...L} strokeWidth={6} />
      <g opacity={foco} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round">
        <path d="M 330 215 l 0 -12 l 16 0 M 550 215 l 0 -12 l -16 0 M 330 345 l 0 12 l 16 0 M 550 345 l 0 12 l -16 0" />
      </g>
      <circle cx={312} cy={207} r={7} fill={P.rojo} opacity={0.5 + 0.5 * osc(t, 1.5)} />
      <circle cx={645} cy={228} r={26} fill={P.grisOsc} {...L} />
      <path d={`M 645 228 L ${645 + Math.cos(t * 3) * 18} ${228 + Math.sin(t * 3) * 18}`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
      <circle cx={645} cy={300} r={14} fill={P.turquesa} {...L} strokeWidth={4} />
      <circle cx={645} cy={345} r={14} fill={P.amarillo} {...L} strokeWidth={4} />
      {/* brazo y guante de la fotógrafa */}
      <path d={`M 1060 -60 Q 860 0 ${hx + 30} ${hy - 6}`} stroke={INK} strokeWidth={48} fill="none" strokeLinecap="round" />
      <path d={`M 1060 -60 Q 860 0 ${hx + 30} ${hy - 6}`} stroke={PARKA} strokeWidth={36} fill="none" strokeLinecap="round" />
      <ellipse cx={hx + 34} cy={hy - 4} rx={22} ry={20} fill="#FFFFFF" {...L} strokeWidth={4} />
      <ellipse cx={hx - 6} cy={hy + 10} rx={34} ry={28} fill={P.amarillo} {...L} />
      <ellipse cx={hx - 22} cy={hy + 32} rx={14} ry={12} fill={P.amarillo} {...L} strokeWidth={4} />
      <g opacity={k(t, 0.55, 0.7)}><Brillos t={t} x={440} y={280} r={200} n={8} color="#C9FFE6" /></g>
      <Ventisca t={t} n={24} vel={160} cae={90} />
      <rect x={-400} y={-400} width={1760} height={1400} fill="#FFFFFF" opacity={flash * 0.35} />
      <Onoma t={t} cuando={0.55} texto="¡CLIC!" x={800} y={470} size={66} color={P.amarillo} rot={8} />
    </Camara>
  );
};

export const TOMAS: T[] = [A, B, C, D];

export const SFX: { s: string; toma: number; t: number; v?: number }[] = [
  { s: "whoosh", toma: 0, t: 0.15, v: 0.8 },
  { s: "pasos", toma: 0, t: 0.4, v: 0.6 },
  { s: "ding", toma: 1, t: 0.5, v: 0.7 },
  { s: "chirp", toma: 1, t: 1.1, v: 0.5 },
  { s: "whoosh", toma: 2, t: 0.2, v: 0.8 },
  { s: "golpe", toma: 2, t: 0.8, v: 0.6 },
  { s: "click", toma: 3, t: 0.55 },
  { s: "click", toma: 3, t: 1.25 },
  { s: "ding", toma: 3, t: 1.5, v: 0.6 },
];
