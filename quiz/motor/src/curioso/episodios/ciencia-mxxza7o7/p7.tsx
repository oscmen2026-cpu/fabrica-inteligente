// Pregunta 2 (Ciencia): una taza de agua en la cocina en una mañana de nieve, a 0 °C.
import React from "react";
import { INK, P, k, io, outC, pop, lerp, osc, azar, tono, sacude, Camara, Onoma, Brillos, Letrero, Signos, Sombra } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
type Sonido = "golpe" | "whoosh" | "pop" | "ding" | "boing" | "chirp" | "pasos" | "campana" | "risa" | "wah" | "error" | "click" | "alarma";
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= lugar y objetos (iguales en las 4 tomas) =================
const PARED = "#FFE3B3", AZULEJO_A = "#CFEFFF", AZULEJO_B = "#FFFFFF", MADERA = P.cafeClaro, PISO = "#B5763D";
const TAZA = P.azul, AGUA = P.celeste, HIELO = "#EAF8FF", MANGA = P.rojo;
const TX = 480, TY = 420; // la taza: centro de su base sobre la mesa
const TERMO_X = 690;

/** copo / cristal de hielo de 6 brazos */
const Copo: React.FC<{ x: number; y: number; r: number; rot?: number }> = ({ x, y, r, rot = 0 }) => {
  if (r <= 0.5) return null;
  const brazos = [0, 1, 2, 3, 4, 5].map((i) => {
    const a = (i / 6) * Math.PI * 2;
    const ex = Math.cos(a) * r, ey = Math.sin(a) * r, mx = Math.cos(a) * r * 0.55, my = Math.sin(a) * r * 0.55;
    const b1 = a + 0.7, b2 = a - 0.7;
    return `M 0 0 L ${ex} ${ey} M ${mx} ${my} L ${mx + Math.cos(b1) * r * 0.35} ${my + Math.sin(b1) * r * 0.35} M ${mx} ${my} L ${mx + Math.cos(b2) * r * 0.35} ${my + Math.sin(b2) * r * 0.35}`;
  }).join(" ");
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={brazos} stroke={INK} strokeWidth={Math.max(2.5, r * 0.3)} strokeLinecap="round" fill="none" />
      <path d={brazos} stroke="#FFFFFF" strokeWidth={Math.max(1.2, r * 0.14)} strokeLinecap="round" fill="none" />
    </g>
  );
};

/** cocina con ventana nevada, repisa, reloj, azulejos, mesa y piso */
const Cocina: React.FC<{ t: number; escarcha?: number }> = ({ t, escarcha = 0 }) => (
  <g>
    <rect x={-400} y={-400} width={1760} height={1000} fill={PARED} />
    {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M ${-380 + i * 60} -400 L ${-380 + i * 60} 300`} stroke={tono(PARED, 0.95)} strokeWidth={14} />)}
    {/* azulejos */}
    {Array.from({ length: 44 * 3 }, (_, n) => {
      const c = n % 44, f = Math.floor(n / 44);
      return <rect key={n} x={-400 + c * 40} y={300 + f * 40} width={40} height={40} fill={(c + f) % 2 ? AZULEJO_A : AZULEJO_B} stroke={tono(AZULEJO_A, 0.8)} strokeWidth={2} />;
    })}
    <rect x={-400} y={296} width={1760} height={10} fill={P.turquesa} stroke={INK} strokeWidth={4} />
    {/* ventana con nieve afuera */}
    <rect x={90} y={60} width={240} height={220} rx={12} fill="#D9EEFF" {...L} strokeWidth={7} />
    <path d="M 98 228 Q 170 186 232 212 Q 282 196 322 218 L 322 272 L 98 272 Z" fill="#FFFFFF" stroke={tono("#D9EEFF", 0.85)} strokeWidth={3} />
    <path d="M 262 214 L 240 214 L 251 150 Z" fill={P.verdeOsc} {...L} strokeWidth={3} />
    <path d="M 245 180 L 251 150 L 257 180 Q 251 172 245 180 Z" fill="#FFFFFF" />
    <path d="M 140 226 L 116 226 L 128 172 Z" fill={P.verdeOsc} {...L} strokeWidth={3} />
    {Array.from({ length: 22 }, (_, i) => {
      const x = 102 + azar(i + 40) * 216 + osc(t, 0.6, azar(i)) * 5;
      const y = 68 + ((azar(i + 60) * 200 + t * 45) % 200);
      return <circle key={i} cx={x} cy={y} r={3 + azar(i + 80) * 3} fill="#FFFFFF" stroke={tono("#D9EEFF", 0.75)} strokeWidth={1.5} />;
    })}
    {/* escarcha en las esquinas del vidrio */}
    {escarcha > 0 && [[98, 68, 1, 1], [322, 68, -1, 1], [98, 272, 1, -1], [322, 272, -1, -1]].map(([x, y, sx, sy], i) => (
      <path key={i} d={`M ${x} ${y} L ${x + sx * 70 * escarcha} ${y} Q ${x + sx * 30 * escarcha} ${y + sy * 30 * escarcha} ${x} ${y + sy * 70 * escarcha} Z`} fill="#FFFFFF" opacity={0.85} />
    ))}
    <rect x={204} y={60} width={12} height={220} fill={MADERA} {...L} strokeWidth={4} />
    <rect x={90} y={164} width={240} height={12} fill={MADERA} {...L} strokeWidth={4} />
    <rect x={90} y={60} width={240} height={220} rx={12} fill="none" stroke={MADERA} strokeWidth={10} />
    <rect x={90} y={60} width={240} height={220} rx={12} fill="none" stroke={INK} strokeWidth={5} />
    <rect x={72} y={276} width={276} height={18} rx={6} fill={MADERA} {...L} strokeWidth={5} />
    {/* cortinas */}
    <path d={`M 60 40 Q 100 40 100 40 Q ${96 + osc(t, 0.4) * 4} 160 120 240 Q 80 250 56 240 Z`} fill={P.rosa} {...L} />
    <path d={`M 360 40 Q 320 40 320 40 Q ${324 + osc(t, 0.4, 0.3) * 4} 160 300 240 Q 340 250 364 240 Z`} fill={P.rosa} {...L} />
    <rect x={40} y={30} width={340} height={14} rx={7} fill={P.cafe} {...L} strokeWidth={4} />
    {/* reloj */}
    <circle cx={540} cy={100} r={44} fill="#FFFFFF" {...L} strokeWidth={6} />
    <circle cx={540} cy={100} r={36} fill="none" stroke={P.naranja} strokeWidth={5} />
    <path d={`M 540 100 L ${540 + Math.cos(t * 2 - 1.2) * 26} ${100 + Math.sin(t * 2 - 1.2) * 26} M 540 100 L 540 78`} {...L} strokeWidth={4} />
    <circle cx={540} cy={100} r={4} fill={INK} />
    {/* repisa con frascos */}
    <rect x={770} y={146} width={200} height={14} rx={5} fill={MADERA} {...L} strokeWidth={5} />
    {[[800, P.amarillo, 60], [852, P.verde, 46], [902, P.morado, 56]].map(([x, c, h], i) => (
      <g key={i}>
        <rect x={(x as number) - 20} y={146 - (h as number)} width={40} height={h as number} rx={10} fill={c as string} {...L} strokeWidth={4} />
        <rect x={(x as number) - 22} y={146 - (h as number) - 10} width={44} height={12} rx={4} fill={P.rojo} {...L} strokeWidth={3} />
      </g>
    ))}
    {/* piso y mesa */}
    <rect x={-400} y={540} width={1760} height={600} fill={PISO} stroke={INK} strokeWidth={5} />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${-300 + i * 140} 540 L ${-420 + i * 160} 1000`} stroke={tono(PISO, 0.82)} strokeWidth={5} />)}
    <rect x={100} y={430} width={34} height={300} fill={tono(MADERA, 0.8)} {...L} />
    <rect x={826} y={430} width={34} height={300} fill={tono(MADERA, 0.8)} {...L} />
    <rect x={60} y={436} width={840} height={52} fill={P.cafe} {...L} strokeWidth={6} />
    <rect x={50} y={408} width={860} height={32} rx={10} fill={MADERA} {...L} strokeWidth={6} />
    <path d="M 80 418 L 300 418 M 620 426 L 880 426" stroke={tono(MADERA, 1.2)} strokeWidth={4} strokeLinecap="round" />
    {/* mantelito a cuadros */}
    <path d="M 340 410 L 620 410 L 640 452 L 320 452 Z" fill={P.rojo} {...L} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M ${355 + i * 40} 411 L ${345 + i * 44} 451`} stroke="#FFFFFF" strokeWidth={7} />)}
  </g>
);

/** termómetro de pie (origen = base) */
const Termometro: React.FC<{ x: number; y: number; temp: number }> = ({ x, y, temp }) => {
  const alto = (v: number) => ((v + 10) / 40) * 170; // -10 … 30 °C
  const h = alto(Math.max(-10, Math.min(30, temp)));
  return (
    <g transform={`translate(${x} ${y})`}>
      <Sombra x={0} y={0} w={50} />
      <rect x={-46} y={-268} width={92} height={262} rx={20} fill={P.amarillo} {...L} strokeWidth={6} />
      <rect x={-16} y={-250} width={32} height={222} rx={16} fill="#FFFFFF" {...L} />
      <rect x={-7} y={-42 - h} width={14} height={h + 10} rx={7} fill={P.rojo} />
      <circle cx={0} cy={-34} r={24} fill={P.rojo} {...L} />
      <circle cx={-7} cy={-41} r={6} fill="#FFFFFF" opacity={0.7} />
      {[-10, 0, 10, 20, 30].map((v) => (
        <g key={v}>
          <path d={`M 16 ${-52 - alto(v)} L 28 ${-52 - alto(v)}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <path d={`M -28 ${-52 - alto(v)} L -16 ${-52 - alto(v)}`} stroke={v === 0 ? P.azul : INK} strokeWidth={v === 0 ? 6 : 4} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

/** mano con manga roja que llega desde la derecha (origen = palma) */
const Mano: React.FC<{ cierra?: number }> = ({ cierra = 0 }) => (
  <g>
    <rect x={56} y={-44} width={560} height={88} rx={30} fill={MANGA} {...L} strokeWidth={6} />
    <path d="M 120 -40 L 120 40 M 200 -42 L 200 42" stroke={tono(MANGA, 0.8)} strokeWidth={6} />
    <rect x={44} y={-48} width={34} height={96} rx={12} fill="#FFFFFF" {...L} strokeWidth={5} />
    {[-30, -10, 10, 30].map((yy, i) => {
      const fx = lerp(-62, -30, cierra) - (i === 1 || i === 2 ? 6 : 0);
      return (
        <g key={i}>
          <path d={`M 0 ${yy} L ${fx} ${yy + cierra * 4}`} stroke={INK} strokeWidth={26} strokeLinecap="round" />
          <path d={`M 0 ${yy} L ${fx} ${yy + cierra * 4}`} stroke={P.piel} strokeWidth={16} strokeLinecap="round" />
        </g>
      );
    })}
    <ellipse cx={14} cy={0} rx={42} ry={46} fill={P.piel} {...L} />
    <path d={`M 0 -36 L ${lerp(-34, -18, cierra)} ${lerp(-66, -52, cierra)}`} stroke={INK} strokeWidth={26} strokeLinecap="round" />
    <path d={`M 0 -36 L ${lerp(-34, -18, cierra)} ${lerp(-66, -52, cierra)}`} stroke={P.piel} strokeWidth={16} strokeLinecap="round" />
  </g>
);

/** la taza (origen = centro de la base). hielo 0→1 = cristales en el borde del agua; placa = el hielo se desprende (0→1); trozos = hielo flotando */
const Taza: React.FC<{ x: number; y: number; t: number; s?: number; rot?: number; hielo?: number; placa?: number; grieta?: number; trozos?: number; children?: React.ReactNode }> = ({ x, y, t, s = 1, rot = 0, hielo = 0, placa = -1, grieta = 0, trozos = 0, children }) => {
  const WY = -160, RX = 80, RY = 15;
  const crack = "M -10 -166 L -24 -158 L -6 -150";
  const piezaA = "M -78 -160 Q -72 -171 -30 -174 L -10 -166 L -24 -158 L -6 -150 L -40 -146 Q -72 -149 -78 -160 Z";
  const piezaB = "M -10 -166 L 20 -174 Q 70 -171 78 -160 Q 70 -149 30 -146 L -6 -150 L -24 -158 Z";
  const sep = outC(Math.max(0, placa));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <Sombra x={0} y={0} w={95} />
      {/* asa */}
      <path d="M 82 -142 Q 142 -142 138 -92 Q 134 -48 78 -50" stroke={INK} strokeWidth={28} fill="none" strokeLinecap="round" />
      <path d="M 82 -142 Q 142 -142 138 -92 Q 134 -48 78 -50" stroke={TAZA} strokeWidth={15} fill="none" strokeLinecap="round" />
      {/* cuerpo */}
      <path d="M -90 -170 L 90 -170 L 80 -22 Q 78 0 56 0 L -56 0 Q -78 0 -80 -22 Z" fill={TAZA} {...L} strokeWidth={6} />
      <path d="M -86 -116 L 86 -116 L 84 -88 L -84 -88 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} />
      {[-60, -20, 20, 60].map((xx) => <circle key={xx} cx={xx} cy={-102} r={7} fill={P.amarillo} stroke={INK} strokeWidth={3} />)}
      <path d="M -66 -150 L -62 -36" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.55} />
      {/* boca y agua */}
      <ellipse cx={0} cy={-170} rx={90} ry={20} fill={tono(TAZA, 0.7)} {...L} strokeWidth={6} />
      <ellipse cx={0} cy={WY} rx={RX} ry={RY} fill={AGUA} stroke={INK} strokeWidth={3} />
      <ellipse cx={-18} cy={WY - 4} rx={26} ry={4} fill="#FFFFFF" opacity={0.6} />
      {/* escarcha del borde y cristales */}
      {hielo > 0 && <ellipse cx={0} cy={WY} rx={RX - 3} ry={RY - 2} fill="none" stroke={HIELO} strokeWidth={8 * hielo} opacity={0.9} />}
      {Array.from({ length: 12 }, (_, i) => {
        const a = azar(i + 3) * Math.PI * 2, f = 0.62 + azar(i + 13) * 0.3;
        const g = pop(hielo, i / 14, 0.12);
        return <Copo key={i} x={Math.cos(a) * RX * f} y={WY + Math.sin(a) * RY * f} r={(5 + azar(i + 23) * 5) * g} rot={i * 17 + t * 20} />;
      })}
      {/* placa de hielo que se parte */}
      {placa >= 0 && (
        <g>
          <path d={piezaA} fill={HIELO} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <g transform={`translate(${sep * 16} ${sep * 7}) rotate(${sep * 16} 30 -160)`} opacity={1 - sep * 0.25}>
            <path d={piezaB} fill={HIELO} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
            <path d="M 24 -168 L 52 -166" stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" />
          </g>
          <path d={crack} fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" strokeDasharray="44" strokeDashoffset={44 * (1 - grieta)} />
          {sep > 0 && sep < 1 && [0, 1, 2, 3].map((i) => {
            const p = sep;
            return <circle key={i} cx={-6 + (i - 1.5) * 8 + p * (i - 1.5) * 14} cy={-158 - Math.sin(p * Math.PI) * (10 + i * 4)} r={1.8} fill="#FFFFFF" stroke={INK} strokeWidth={0.8} />;
          })}
        </g>
      )}
      {/* trozos de hielo flotando */}
      {trozos > 0 && [[-40, 0, 1], [10, 0.4, -1], [46, 0.8, 1]].map(([xx, fa, sg], i) => (
        <path key={i} transform={`translate(${xx + osc(t, 2.4, fa) * 10 * trozos} ${WY - 2 + osc(t, 3, fa) * 2 * trozos}) rotate(${sg * osc(t, 2, fa) * 18 * trozos})`}
          d="M -14 -4 L -4 -9 L 12 -6 L 15 2 L 2 6 L -12 4 Z" fill={HIELO} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      ))}
      {children}
    </g>
  );
};

/** vapor que sube de la taza (se apaga con `fuerza`) */
const Vapor: React.FC<{ t: number; fuerza: number }> = ({ t, fuerza }) => (
  <g opacity={fuerza}>
    {[0, 1, 2].map((i) => {
      const x = TX - 40 + i * 40, sube = ((t * 0.8 + i * 0.33) % 1);
      return <path key={i} d={`M ${x} ${TY - 185 - sube * 40} q 14 -20 0 -40 q -14 -20 0 -40`} stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" opacity={1 - sube} />;
    })}
  </g>
);

// ================= 1. taza en la mesa, termómetro baja a 0 °C =================
const T1: T = ({ t, d }) => {
  const temp = lerp(18, 0, io(k(t, 0.1, 1.45)));
  const llega = pop(t, 1.45, 0.35);
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 560, y: 290, z: 1.18 }}>
      <Cocina t={t} escarcha={k(t, 0.3, d) * 0.4} />
      <Vapor t={t} fuerza={1 - k(t, 0, 1.2)} />
      <Taza x={TX} y={TY} t={t} hielo={k(t, 1.6, d) * 0.12} />
      <Termometro x={TERMO_X} y={TY} temp={temp} />
      {llega > 0 && <Letrero x={TERMO_X} y={128} texto="0 °C" size={58} color={P.celeste} s={llega} rot={-6} />}
      {llega > 0 && <Brillos t={t} x={TERMO_X} y={300} r={70} n={4} color="#DDF3FF" />}
      {/* flechita de frío que baja junto al termómetro */}
      <g opacity={1 - k(t, 1.3, 1.6)}>
        <path d={`M ${TERMO_X + 74} ${200 + k(t, 0.1, 1.45) * 90} l 0 50 l -14 -16 m 14 16 l 14 -16`} stroke={P.azul} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Camara>
  );
};

// ================= 2. la cámara baja y se forman cristales =================
const T2: T = ({ t, d }) => {
  const hielo = lerp(0.12, 0.85, k(t, 0, d * 0.9));
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 150, z: 1.5 }} a={{ x: 480, y: 252, z: 2.5 }}>
      <Cocina t={t} escarcha={0.4 + k(t, 0, d) * 0.4} />
      <Termometro x={TERMO_X} y={TY} temp={0} />
      <Taza x={TX} y={TY} t={t} hielo={hielo} />
      {/* cristales grandes que aparecen sobre el agua */}
      {Array.from({ length: 5 }, (_, i) => {
        const s = pop(t, 0.25 + i * 0.28, 0.35);
        const x = TX - 60 + i * 30, y = TY - 186 - azar(i + 5) * 22 + osc(t, 0.7, i * 0.2) * 3;
        return <Copo key={i} x={x} y={y} r={11 * s} rot={t * 40 + i * 25} />;
      })}
      <Brillos t={t} x={TX} y={TY - 165} r={95} n={6} color="#EAF8FF" />
    </Camara>
  );
};

// ================= 3. primer plano: el hielo se desprende =================
const T3: T = ({ t, d }) => {
  const grieta = io(k(t, 0.15, 0.7));
  const placa = k(t, 0.75, 1.6);
  return (
    <Camara t={t} d={d} de={{ x: 470, y: 258, z: 2.9 }} a={{ x: 488, y: 262, z: 3.5 }} sac={sacude(t, 0.75, 10)}>
      <Cocina t={t} escarcha={0.8} />
      <Taza x={TX} y={TY} t={t} hielo={1} placa={placa} grieta={grieta} />
      <Onoma t={t} cuando={0.75} texto="¡CRAC!" x={TX + 70} y={TY - 215} size={26} rot={10} />
      {placa > 0 && <Brillos t={t} x={TX + 20} y={TY - 162} r={40} n={4} color="#FFFFFF" />}
    </Camara>
  );
};

// ================= 4. la mano agita la taza: crujido =================
const T4: T = ({ t, d }) => {
  const entra = outC(k(t, 0, 0.4));
  const agita = k(t, 0.5, 0.65) * (1 - k(t, 1.6, d));
  const rot = osc(t, 3.2) * 9 * agita;
  const dx = osc(t, 3.2, 0.25) * 10 * agita;
  return (
    <Camara t={t} d={d} de={{ x: 540, y: 300, z: 1.45 }} a={{ x: 520, y: 290, z: 1.65 }} sac={sacude(t, 0.6, 12)}>
      <Cocina t={t} escarcha={0.8} />
      <Termometro x={TERMO_X} y={TY} temp={0} />
      <Taza x={TX + dx} y={TY} t={t} rot={rot} hielo={1} trozos={0.3 + agita * 0.7}>
        <g transform={`translate(${152 + (1 - entra) * 420} -96)`}>
          <Mano cierra={k(t, 0.35, 0.5)} />
        </g>
      </Taza>
      {/* gotitas que saltan al agitar */}
      {agita > 0 && [0, 1, 2, 3, 4].map((i) => {
        const ciclo = (t * 2.4 + azar(i)) % 1;
        const x = TX + dx + (azar(i + 9) - 0.5) * 140 + (azar(i + 3) - 0.5) * 60 * ciclo;
        const y = TY - 180 - Math.sin(ciclo * Math.PI) * 50;
        return <path key={i} d={`M ${x} ${y - 9} Q ${x + 7} ${y + 2} ${x} ${y + 5} Q ${x - 7} ${y + 2} ${x} ${y - 9} Z`} fill={AGUA} stroke={INK} strokeWidth={2.5} opacity={agita} />;
      })}
      {agita > 0 && [0, 1, 2].map((i) => <path key={i} d={`M ${TX - 120 - i * 6} ${TY - 150 + i * 40} q -16 ${osc(t, 4, i * 0.3) * 8} -32 0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" opacity={agita} />)}
      <Onoma t={t} cuando={0.6} texto="¡CRIC!" x={TX - 150} y={TY - 260} size={46} rot={-10} />
      <Signos t={t} x={TX} y={TY - 250} n={3} r={70} desde={1.3} />
    </Camara>
  );
};

export const TOMAS: React.FC<{ t: number; d: number }>[] = [T1, T2, T3, T4];

export const SFX: { s: Sonido; toma: number; t: number; v?: number }[] = [
  { s: "click", toma: 0, t: 0.15, v: 0.5 },
  { s: "ding", toma: 0, t: 1.45 },
  { s: "whoosh", toma: 1, t: 0.05, v: 0.6 },
  { s: "pop", toma: 1, t: 0.25, v: 0.5 },
  { s: "pop", toma: 1, t: 0.81, v: 0.5 },
  { s: "pop", toma: 1, t: 1.37, v: 0.5 },
  { s: "chirp", toma: 1, t: 1.5, v: 0.5 },
  { s: "click", toma: 2, t: 0.2, v: 0.6 },
  { s: "golpe", toma: 2, t: 0.75, v: 0.7 },
  { s: "pop", toma: 2, t: 1.2, v: 0.4 },
  { s: "whoosh", toma: 3, t: 0.05, v: 0.6 },
  { s: "golpe", toma: 3, t: 0.6, v: 0.7 },
  { s: "click", toma: 3, t: 0.9, v: 0.6 },
  { s: "click", toma: 3, t: 1.2, v: 0.6 },
  { s: "click", toma: 3, t: 1.5, v: 0.6 },
];
