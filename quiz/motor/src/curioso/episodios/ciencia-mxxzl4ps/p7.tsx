// Pregunta 3 (Ciencia): el chef, el pastel y la fresa… y lo que pasa por dentro del cuerpo.
import React from "react";
import { INK, P, k, io, outC, pop, lerp, osc, azar, tono, sacude, clamp, Camara, Nube, Onoma, Brillos, Vineta, Sombra } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
/** grosor de contorno que se ve de 4–6 px aunque la pieza esté escalada */
const sw = (s: number, w = 5) => clamp(w / s, 3, 12);

// ================= el lugar y los personajes (iguales en las 4 tomas) =================
const PARED = "#BFEFE8", AZULEJO = "#A2E1D6", MADERA = "#E0A860", MADERA_OSC = "#8A5A2B", MUEBLE = "#FF8A5C";
const PIEL = P.piel, CHAQUETA = "#FFFFFF", DELANTAL = P.azul, PANUELO = P.rojo, BIGOTE = "#5A3418";
const TABLA = "#F2C98A";

/** pared de la cocina: azulejos, ventana de día, repisa con frascos y utensilios colgados */
const Cocina: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-400} y={-400} width={1760} height={1400} fill={PARED} />
    {Array.from({ length: 23 }, (_, i) => <line key={`v${i}`} x1={-400 + i * 80} y1={-400} x2={-400 + i * 80} y2={430} stroke={AZULEJO} strokeWidth={4} />)}
    {Array.from({ length: 11 }, (_, i) => <line key={`h${i}`} x1={-400} y1={-360 + i * 80} x2={1360} y2={-360 + i * 80} stroke={AZULEJO} strokeWidth={4} />)}
    {/* ventana */}
    <rect x={630} y={40} width={250} height={190} rx={14} fill="#8FD8FF" {...L} strokeWidth={7} />
    <circle cx={830} cy={85} r={24} fill={P.amarillo} {...L} strokeWidth={4} />
    <Nube x={700} y={160} s={0.4} t={t} vel={10} />
    <path d="M 755 40 L 755 230 M 630 135 L 880 135" stroke={INK} strokeWidth={7} />
    <path d="M 616 34 Q 660 120 646 244 L 606 244 Z" fill={P.rojo} {...L} />
    <path d="M 894 34 Q 850 120 864 244 L 904 244 Z" fill={P.rojo} {...L} />
    <rect x={596} y={20} width={318} height={16} rx={8} fill={MADERA_OSC} {...L} />
    {/* repisa con frascos */}
    <rect x={50} y={150} width={330} height={18} rx={6} fill={MADERA_OSC} {...L} />
    {[[95, P.amarillo], [170, P.verde], [245, P.naranja], [320, P.morado]].map(([x, c], i) => (
      <g key={i}>
        <rect x={(x as number) - 26} y={88} width={52} height={62} rx={12} fill="#E8F6FF" {...L} strokeWidth={4} />
        <rect x={(x as number) - 22} y={112} width={44} height={34} rx={8} fill={c as string} />
        <rect x={(x as number) - 22} y={78} width={44} height={14} rx={5} fill={tono(c as string, 0.8)} {...L} strokeWidth={4} />
      </g>
    ))}
    {/* utensilios colgados */}
    <path d="M 410 60 L 590 60" stroke={MADERA_OSC} strokeWidth={10} strokeLinecap="round" />
    <g transform={`rotate(${osc(t, 0.5) * 3} 440 60)`}>
      <path d="M 440 60 L 440 150" stroke={P.grisOsc} strokeWidth={8} strokeLinecap="round" />
      <path d="M 418 150 Q 440 185 462 150 Z" fill={P.gris} {...L} strokeWidth={4} />
    </g>
    <g transform={`rotate(${osc(t, 0.5, 0.3) * 3} 500 60)`}>
      <path d="M 500 60 L 500 140" stroke={MADERA_OSC} strokeWidth={8} strokeLinecap="round" />
      <rect x={484} y={136} width={32} height={40} rx={8} fill={P.gris} {...L} strokeWidth={4} />
    </g>
    <g transform={`rotate(${osc(t, 0.5, 0.6) * 3} 560 60)`}>
      <path d="M 560 60 L 560 118" stroke={INK} strokeWidth={6} />
      <circle cx={560} cy={150} r={32} fill={P.grisOsc} {...L} strokeWidth={5} />
      <circle cx={560} cy={150} r={20} fill={P.gris} />
    </g>
  </g>
);

/** mostrador de madera con muebles coral (por delante del chef) */
const Mesa: React.FC = () => (
  <g>
    <rect x={-400} y={418} width={1760} height={26} fill={MADERA} {...L} strokeWidth={6} />
    <rect x={-400} y={444} width={1760} height={600} fill={MUEBLE} {...L} strokeWidth={6} />
    {[-40, 200, 440, 680, 920].map((x) => (
      <g key={x}>
        <rect x={x} y={470} width={200} height={170} rx={12} fill={tono(MUEBLE, 1.12)} {...L} />
        <rect x={x + 80} y={490} width={40} height={10} rx={5} fill={P.gris} {...L} strokeWidth={3} />
      </g>
    ))}
  </g>
);

/** el chef de medio cuerpo (cintura en x, y); mano = posición de la mano derecha relativa a la cintura */
const Chef: React.FC<{ x: number; y: number; t: number; mano: [number, number]; enMano?: React.ReactNode; boca?: "feliz" | "o" | "mastica" }> = ({ x, y, t, mano, enMano, boca = "feliz" }) => {
  const [hx, hy] = mano;
  const resp = osc(t, 0.7) * 2.5;
  const ex = (70 + hx) / 2 + 40, ey = Math.max(-150, (-140 + hy) / 2) + 40;
  const brazo = `M 70 -140 Q ${ex} ${ey} ${hx} ${hy}`;
  const bocaEl = boca === "feliz"
    ? <path d="M -16 36 Q 0 48 16 36" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
    : boca === "o"
      ? <ellipse cx={0} cy={38} rx={10} ry={12} fill="#7A1F2B" {...L} strokeWidth={3} />
      : <ellipse cx={0} cy={38} rx={12} ry={3 + Math.abs(osc(t, 2.5)) * 8} fill="#7A1F2B" {...L} strokeWidth={3} />;
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* brazo izquierdo apoyado */}
      <path d="M -66 -140 Q -130 -80 -112 0" stroke={INK} strokeWidth={38} fill="none" strokeLinecap="round" />
      <path d="M -66 -140 Q -130 -80 -112 0" stroke={CHAQUETA} strokeWidth={26} fill="none" strokeLinecap="round" />
      <circle cx={-112} cy={4} r={17} fill={PIEL} {...L} strokeWidth={4} />
      {/* torso */}
      <path d="M -82 30 L -80 -120 Q -72 -172 0 -174 Q 72 -172 80 -120 L 82 30 Z" fill={CHAQUETA} {...L} strokeWidth={6} />
      <path d="M 12 -150 L 12 -50" stroke="#DDE3EE" strokeWidth={4} />
      {[-135, -105, -75].map((yy) => <g key={yy}><circle cx={-16} cy={yy} r={6} fill={P.gris} stroke={INK} strokeWidth={3} /><circle cx={36} cy={yy} r={6} fill={P.gris} stroke={INK} strokeWidth={3} /></g>)}
      <path d="M -58 -50 L 58 -50 L 64 30 L -64 30 Z" fill={DELANTAL} {...L} strokeWidth={5} />
      <path d="M -58 -50 L -76 -150 M 58 -50 L 76 -150" stroke={DELANTAL} strokeWidth={6} />
      {/* pañuelo */}
      <path d="M -40 -170 Q 0 -146 40 -170 L 24 -128 L 0 -116 L -24 -128 Z" fill={PANUELO} {...L} strokeWidth={4} />
      {/* cabeza */}
      <g transform={`translate(0 ${-232 + resp})`}>
        <circle cx={-58} cy={6} r={13} fill={PIEL} {...L} strokeWidth={4} />
        <circle cx={58} cy={6} r={13} fill={PIEL} {...L} strokeWidth={4} />
        <circle cx={0} cy={0} r={60} fill={PIEL} {...L} strokeWidth={6} />
        <circle cx={-36} cy={18} r={10} fill={P.rosa} opacity={0.45} />
        <circle cx={36} cy={18} r={10} fill={P.rosa} opacity={0.45} />
        <ellipse cx={-21} cy={-8} rx={6} ry={8} fill={INK} />
        <ellipse cx={21} cy={-8} rx={6} ry={8} fill={INK} />
        <circle cx={-19} cy={-11} r={2.2} fill="#FFFFFF" /><circle cx={23} cy={-11} r={2.2} fill="#FFFFFF" />
        <path d="M -32 -26 Q -21 -33 -10 -26 M 10 -26 Q 21 -33 32 -26" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        <ellipse cx={0} cy={8} rx={11} ry={9} fill={tono(PIEL, 0.88)} {...L} strokeWidth={3} />
        {bocaEl}
        <path d="M -2 22 Q -20 12 -40 26 Q -30 34 -18 28 Q -8 26 -2 24 Z M 2 22 Q 20 12 40 26 Q 30 34 18 28 Q 8 26 2 24 Z" fill={BIGOTE} {...L} strokeWidth={3} />
        {/* gorro de chef */}
        <circle cx={-38} cy={-92} r={34} fill={CHAQUETA} {...L} strokeWidth={5} />
        <circle cx={38} cy={-92} r={34} fill={CHAQUETA} {...L} strokeWidth={5} />
        <circle cx={0} cy={-112} r={42} fill={CHAQUETA} {...L} strokeWidth={5} />
        <rect x={-52} y={-78} width={104} height={34} rx={8} fill={CHAQUETA} {...L} strokeWidth={5} />
        <path d="M -26 -72 L -26 -50 M 0 -72 L 0 -50 M 26 -72 L 26 -50" stroke="#DDE3EE" strokeWidth={4} />
      </g>
      {/* brazo derecho */}
      <path d={brazo} stroke={INK} strokeWidth={38} fill="none" strokeLinecap="round" />
      <path d={brazo} stroke={CHAQUETA} strokeWidth={26} fill="none" strokeLinecap="round" />
      <g transform={`translate(${hx} ${hy})`}>
        {enMano}
        <circle r={19} fill={PIEL} {...L} strokeWidth={4} />
        <path d="M -8 -12 Q 4 -16 12 -8" stroke={tono(PIEL, 0.8)} strokeWidth={3} fill="none" />
      </g>
    </g>
  );
};

// ---------- objetos ----------
const FRESA = "M 0 -40 Q 50 -48 46 0 Q 40 40 0 62 Q -40 40 -46 0 Q -50 -48 0 -40 Z";
const SEMILLAS: [number, number][] = [[-22, -16], [10, -22], [26, 4], [-10, 10], [-26, 20], [8, 34], [0, -4], [18, 22]];
const Fresa: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d={FRESA} fill={P.rojo} {...L} strokeWidth={sw(s)} />
    <path d="M -30 -20 Q -36 6 -22 30" stroke="#FF7A8A" strokeWidth={8} fill="none" strokeLinecap="round" />
    {SEMILLAS.map(([a, b], i) => <ellipse key={i} cx={a} cy={b} rx={3} ry={5} fill="#FFE27A" />)}
    <path d="M 0 -42 L -30 -58 L -14 -40 L -34 -36 L -8 -34 L 0 -48 L 8 -34 L 34 -36 L 14 -40 L 30 -58 Z" fill={P.verde} {...L} strokeWidth={sw(s, 4)} />
  </g>
);
/** media fresa (lado -1 = izquierda, 1 = derecha) con el corte visible */
const MitadFresa: React.FC<{ x: number; y: number; s?: number; lado: 1 | -1; rot?: number }> = ({ x, y, s = 1, lado, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * -lado} ${s})`}>
    <path d="M 0 -40 Q -50 -48 -46 0 Q -40 40 0 62 Z" fill={P.rojo} {...L} strokeWidth={sw(s)} />
    <path d="M -4 -32 Q -38 -38 -38 0 Q -34 32 -4 50 Z" fill="#FF8FA3" />
    <path d="M -6 -24 Q -20 4 -6 40" stroke="#FFD6DE" strokeWidth={7} fill="none" strokeLinecap="round" />
    <path d="M 0 -42 L -30 -58 L -14 -40 L -34 -36 L -8 -34 L 0 -48 Z" fill={P.verde} {...L} strokeWidth={sw(s, 4)} />
  </g>
);
const Cuchillo: React.FC = () => (
  <g>
    <path d="M 14 -14 L 150 -14 Q 184 -12 190 8 L 14 14 Z" fill="#E4E9F2" {...L} />
    <path d="M 30 -6 L 150 -6" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
    <rect x={-50} y={-11} width={66} height={22} rx={9} fill="#5A3418" {...L} />
    <circle cx={-32} cy={0} r={3.5} fill="#DDE3EE" /><circle cx={-8} cy={0} r={3.5} fill="#DDE3EE" />
  </g>
);
const Cuchara: React.FC<{ rot?: number; llena?: number }> = ({ rot = 0, llena = 1 }) => (
  <g transform={`rotate(${rot})`}>
    <path d="M -50 0 L 30 0" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <path d="M -50 0 L 30 0" stroke="#DDE3EE" strokeWidth={7} strokeLinecap="round" />
    <ellipse cx={50} cy={0} rx={26} ry={14} fill="#DDE3EE" {...L} strokeWidth={4} />
    {llena > 0.05 && <ellipse cx={50} cy={-6} rx={20 * llena} ry={10 * llena} fill="#FFFFFF" {...L} strokeWidth={3} />}
  </g>
);
const glaseado = (a: number, y0: number, h: number) => {
  let d = `M ${-a} ${y0 + 10} Q ${-a} ${y0} ${-a + 10} ${y0} L ${a - 10} ${y0} Q ${a} ${y0} ${a} ${y0 + 10} L ${a} ${y0 + h * 0.5}`;
  const n = 5, w = (2 * a) / n;
  for (let i = 0; i < n; i++) { const g = i % 2 ? h * 1.4 : h * 0.6; d += ` q ${-w / 4} ${g} ${-w / 2} 0 q ${-w / 4} ${-h * 0.3} ${-w / 2} 0`; }
  return d + " Z";
};
/** pastel de dos pisos sobre su base (origen = base apoyada en la mesa) */
const Pastel: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Sombra x={0} y={0} w={120} />
    <path d="M -40 0 L 40 0 L 20 -18 L -20 -18 Z" fill="#E8F0FF" {...L} />
    <ellipse cx={0} cy={-22} rx={122} ry={12} fill="#E8F0FF" {...L} />
    <rect x={-100} y={-112} width={200} height={90} rx={14} fill="#F7D9A8" {...L} strokeWidth={6} />
    <rect x={-98} y={-72} width={196} height={11} fill={P.rojo} />
    <path d={glaseado(100, -112, 24)} fill={P.rosa} {...L} />
    <rect x={-66} y={-182} width={132} height={72} rx={12} fill="#F7D9A8" {...L} strokeWidth={6} />
    <path d={glaseado(66, -182, 20)} fill={P.rosa} {...L} />
    {[-80, -40, 0, 40, 80].map((xx, i) => <circle key={i} cx={xx} cy={-30} r={6} fill="#FFFFFF" stroke={INK} strokeWidth={3} />)}
    <Fresa x={0} y={-198} s={0.32} />
  </g>
);
/** sartén chisporroteando sobre la hornilla (origen = hornilla) */
const Sarten: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-86} y={-10} width={172} height={12} rx={5} fill={P.grisOsc} {...L} strokeWidth={4} />
    {[-40, 0, 40].map((xx, i) => <path key={i} d={`M ${xx - 8} -10 Q ${xx} ${-30 - osc(t, 5, i * 0.3) * 6} ${xx + 8} -10 Z`} fill={i % 2 ? P.amarillo : P.naranja} stroke={INK} strokeWidth={2.5} />)}
    <rect x={60} y={-40} width={120} height={16} rx={8} fill="#2A2E40" {...L} strokeWidth={4} />
    <path d="M -80 -14 L 80 -14 L 68 -44 L -68 -44 Z" fill="#3A3F55" {...L} />
    <ellipse cx={0} cy={-44} rx={68} ry={12} fill="#5D6577" {...L} strokeWidth={4} />
    {Array.from({ length: 7 }, (_, i) => {
      const p = (t * 2.6 + azar(i + 70)) % 1, xx = -48 + i * 16 + osc(p, 1, i) * 6;
      return <circle key={i} cx={xx} cy={-48 - p * 46 + p * p * 30} r={4 * (1 - p) + 1.5} fill={P.amarillo} stroke={INK} strokeWidth={2} opacity={1 - p * 0.7} />;
    })}
    {[0, 1, 2].map((i) => {
      const p = (t * 0.8 + i * 0.33) % 1;
      return <path key={`v${i}`} d={`M ${-30 + i * 30} ${-60 - p * 70} q 12 -16 0 -32 q -12 -16 0 -32`} stroke="#FFFFFF" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.85 * (1 - p)} />;
    })}
  </g>
);
/** tabla de picar sobre el mostrador (vista de frente, plano general) */
const Tabla: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <rect x={x} y={y - 12} width={260} height={14} rx={6} fill={TABLA} {...L} strokeWidth={4} />
    <circle cx={x + 240} cy={y - 5} r={4} fill={MADERA_OSC} />
  </g>
);
/** gotitas de jugo que salpican en el segundo c */
const Jugo: React.FC<{ t: number; c: number; x: number; y: number; n?: number }> = ({ t, c, x, y, n = 12 }) => {
  if (t < c) return null;
  return (
    <g>{Array.from({ length: n }, (_, i) => {
      const p = k(t, c, c + 0.7);
      if (p >= 1) return null;
      const vx = (azar(i + c * 10) - 0.5) * 520, vy = -180 - azar(i + 30 + c * 10) * 260;
      const xx = x + vx * p, yy = y + vy * p + 520 * p * p;
      return <circle key={i} cx={xx} cy={yy} r={9 * (1 - p) + 3} fill={i % 3 ? P.rojo : "#FF8FA3"} stroke={INK} strokeWidth={2.5} />;
    })}</g>
  );
};
/** gota de sangre (origen = centro) */
const Gota: React.FC<{ x: number; y: number; s?: number; estira?: number }> = ({ x, y, s = 1, estira = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s} ${s * estira})`}>
    <path d="M 0 -22 Q 16 0 16 8 Q 16 22 0 22 Q -16 22 -16 8 Q -16 0 0 -22 Z" fill="#D8283F" {...L} strokeWidth={sw(s, 4)} />
    <ellipse cx={-6} cy={6} rx={3.5} ry={6} fill="#FF8A99" />
  </g>
);

// ================= 1. el chef endulza el pastel; la cámara busca su mano =================
const T1: T = ({ t, d }) => {
  const inclina = io(k(t, 0.15, 0.45)) * 55 * (1 - io(k(t, 1.0, 1.3)));
  const vacia = 1 - k(t, 0.4, 0.9);
  const mueve = io(k(t, 1.05, 1.65));
  const hx = lerp(135, 380, mueve), hy = lerp(-290, -38, mueve);
  const agarra = t > 1.62;
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 640, y: 340, z: 1.9 }}>
      <Cocina t={t} />
      <Chef x={330} y={440} t={t} mano={[hx, hy]} boca={t < 1.05 ? "feliz" : "o"}
        enMano={agarra ? <g transform="scale(0.6)"><Cuchillo /></g> : <Cuchara rot={inclina} llena={vacia} />} />
      <Mesa />
      <Tabla x={590} y={420} />
      <Fresa x={620} y={377} s={0.5} rot={-6} />
      <Fresa x={668} y={379} s={0.48} rot={8} />
      {!agarra && <g transform="translate(710 402) scale(0.6)"><Cuchillo /></g>}
      <Pastel x={480} y={428} s={0.85} />
      {Array.from({ length: 20 }, (_, i) => {
        const ts = 0.38 + i * 0.03, p = k(t, ts, ts + 0.35);
        if (t < ts) return null;
        const xx = 498 + (azar(i) - 0.5) * 14 + (azar(i + 3) - 0.5) * 70 * p, yy = lerp(192, 262 + azar(i + 5) * 8, p * p);
        return <rect key={i} x={xx - 4} y={yy - 4} width={8} height={8} rx={2} fill="#FFFFFF" stroke={INK} strokeWidth={2} transform={`rotate(${i * 37 + p * 90} ${xx} ${yy})`} />;
      })}
      <Sarten x={880} y={420} s={0.9} t={t} />
      {agarra && <Brillos t={t} x={330 + hx + 50} y={440 + hy - 10} r={60} n={4} />}
    </Camara>
  );
};

// ================= 2. primer plano: el cuchillo parte las fresas =================
const CORTES = [0.45, 1.25];
const bajada = (t: number, c: number) => {
  if (t < c - 0.25 || t > c + 0.4) return 0;
  if (t < c) return io(k(t, c - 0.25, c));
  return 1 - io(k(t, c + 0.1, c + 0.4));
};
const FresaPartida: React.FC<{ x: number; y: number; s: number; t: number; c: number }> = ({ x, y, s, t, c }) => {
  if (t < c) return <Fresa x={x} y={y} s={s} />;
  const sep = outC(k(t, c, c + 0.35));
  return (
    <g>
      <MitadFresa x={x - 6 - sep * 34} y={y + sep * 6} s={s} lado={-1} rot={-sep * 14} />
      <MitadFresa x={x + 6 + sep * 34} y={y + sep * 6} s={s} lado={1} rot={sep * 14} />
    </g>
  );
};
const T2: T = ({ t, d }) => {
  const baja = Math.max(...CORTES.map((c) => bajada(t, c)));
  const hx = lerp(500, 740, io(k(t, 0.85, 1.05))), hy = lerp(205, 410, baja);
  const s1 = sacude(t, CORTES[0], 12), s2 = sacude(t, CORTES[1], 12);
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 500, y: 320, z: 1.12 }} sac={[s1[0] + s2[0], s1[1] + s2[1]]}>
      <rect x={-400} y={-400} width={1760} height={1400} fill={PARED} />
      {Array.from({ length: 14 }, (_, i) => <line key={`v${i}`} x1={-400 + i * 160} y1={-400} x2={-400 + i * 160} y2={300} stroke={AZULEJO} strokeWidth={6} />)}
      {Array.from({ length: 6 }, (_, i) => <line key={`h${i}`} x1={-400} y1={-340 + i * 160} x2={1360} y2={-340 + i * 160} stroke={AZULEJO} strokeWidth={6} />)}
      {/* superficie del mostrador */}
      <rect x={-400} y={296} width={1760} height={800} fill={MADERA} {...L} strokeWidth={6} />
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M -400 ${340 + i * 50} Q 480 ${330 + i * 50 + (i % 2 ? 12 : -12)} 1360 ${340 + i * 50}`} stroke={tono(MADERA, 0.9)} strokeWidth={4} fill="none" />)}
      {/* el pastel al fondo y la sartén chisporroteando */}
      <Pastel x={60} y={330} s={1.2} />
      <Sarten x={830} y={320} s={1.5} t={t} />
      {/* tabla de picar */}
      <rect x={150} y={440} width={720} height={34} rx={14} fill={tono(TABLA, 0.8)} {...L} strokeWidth={6} />
      <rect x={140} y={350} width={740} height={104} rx={30} fill={TABLA} {...L} strokeWidth={6} />
      <circle cx={830} cy={400} r={12} fill={tono(TABLA, 0.75)} {...L} strokeWidth={4} />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${200 + i * 60} ${380 + i * 20} l 60 -4`} stroke={tono(TABLA, 0.85)} strokeWidth={4} strokeLinecap="round" />)}
      <FresaPartida x={360} y={331} s={1.6} t={t} c={CORTES[0]} />
      <FresaPartida x={600} y={331} s={1.6} t={t} c={CORTES[1]} />
      <Jugo t={t} c={CORTES[0]} x={360} y={360} />
      <Jugo t={t} c={CORTES[1]} x={600} y={360} />
      {/* brazo, mano y cuchillo */}
      <path d={`M 1150 40 Q ${hx + 160} ${hy - 120} ${hx + 26} ${hy - 6}`} stroke={INK} strokeWidth={72} fill="none" strokeLinecap="round" />
      <path d={`M 1150 40 Q ${hx + 160} ${hy - 120} ${hx + 26} ${hy - 6}`} stroke={CHAQUETA} strokeWidth={58} fill="none" strokeLinecap="round" />
      <g transform={`translate(${hx} ${hy}) scale(-1.4 1.4)`}><Cuchillo /></g>
      <circle cx={hx} cy={hy} r={34} fill={PIEL} {...L} strokeWidth={6} />
      <path d={`M ${hx - 24} ${hy - 14} Q ${hx - 36} ${hy + 4} ${hx - 20} ${hy + 14}`} fill={PIEL} {...L} strokeWidth={5} />
      <path d={`M ${hx - 6} ${hy - 22} Q ${hx + 10} ${hy - 26} ${hx + 20} ${hy - 14}`} stroke={tono(PIEL, 0.8)} strokeWidth={4} fill="none" />
      <Onoma t={t} cuando={CORTES[0]} texto="¡ZAS!" x={250} y={140} size={80} />
      <Onoma t={t} cuando={CORTES[1] + 0.05} texto="¡CHSS!" x={780} y={130} size={56} rot={8} color={P.blanco} />
    </Camara>
  );
};

// ================= 3. viaje al interior del cuerpo del chef =================
const Interior: React.FC<{ t: number; luz: number }> = ({ t, luz }) => {
  const late = 1 + osc(t, 1.6) * 0.03 * (0.4 + luz);
  return (
    <g>
      <rect x={-700} y={-500} width={1400} height={1000} fill="#FF9CAE" />
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(azar(i + 20) - 0.5) * 760} cy={(azar(i + 40) - 0.5) * 480} r={18 + azar(i + 60) * 30} fill="#FFB4C2" />)}
      {/* costillas */}
      {[0, 1, 2].map((i) => {
        const dd = `M -340 ${-230 + i * 36} Q 0 ${-150 + i * 36} 340 ${-230 + i * 36}`;
        return <g key={i}><path d={dd} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" /><path d={dd} stroke="#FFF4E6" strokeWidth={16} fill="none" strokeLinecap="round" /></g>;
      })}
      {/* esófago */}
      <path d="M 80 -260 Q 70 -200 96 -150" stroke={INK} strokeWidth={36} fill="none" strokeLinecap="round" />
      <path d="M 80 -260 Q 70 -200 96 -150" stroke="#F27C92" strokeWidth={24} fill="none" strokeLinecap="round" />
      {/* hígado */}
      <path d="M -300 -110 Q -292 -170 -180 -165 Q -60 -160 -24 -118 Q -12 -78 -62 -68 Q -160 -40 -250 -46 Q -308 -62 -300 -110 Z" fill="#B5413A" {...L} strokeWidth={6} />
      <path d="M -250 -120 Q -190 -140 -120 -130" stroke="#D46A5E" strokeWidth={8} fill="none" strokeLinecap="round" />
      <ellipse cx={-80} cy={-60} rx={22} ry={14} fill="#5FB85A" {...L} strokeWidth={4} />
      {/* estómago con la fresa y el azúcar */}
      <g transform={`translate(150 -80) scale(${1 + osc(t, 0.9) * 0.03}) translate(-150 80)`}>
        <path d="M 86 -158 Q 70 -70 110 -40 Q 170 0 230 -40 Q 280 -100 236 -142 Q 196 -170 160 -130 Q 130 -104 110 -150 Z" fill="#F0607A" {...L} strokeWidth={6} />
        <path d="M 120 -60 Q 170 -30 220 -60" stroke="#D84862" strokeWidth={6} fill="none" strokeLinecap="round" />
        {Array.from({ length: 7 }, (_, i) => <rect key={i} x={140 + azar(i + 5) * 70 + osc(t, 0.8, i * 0.2) * 5} y={-110 + azar(i + 9) * 50} width={10} height={10} rx={2} fill="#FFFFFF" stroke={INK} strokeWidth={2} transform={`rotate(${i * 30 + t * 40} ${145 + azar(i + 5) * 70} ${-105 + azar(i + 9) * 50})`} />)}
        <MitadFresa x={170} y={-90} s={0.3} lado={1} rot={t * 30} />
      </g>
      {/* intestinos */}
      {[210, 268].map((yy, j) => {
        const dd = `M -360 ${yy} Q -300 ${yy - 40} -240 ${yy} T -120 ${yy} T 0 ${yy} T 120 ${yy} T 240 ${yy} T 360 ${yy}`;
        return <g key={j}><path d={dd} stroke={INK} strokeWidth={50} fill="none" strokeLinecap="round" /><path d={dd} stroke={j ? "#F49AA3" : "#F7A9B0"} strokeWidth={38} fill="none" strokeLinecap="round" /></g>;
      })}
      {/* vaso sanguíneo con glóbulos y azúcar */}
      <path d="M -420 150 L 420 150" stroke={INK} strokeWidth={62} />
      <path d="M -420 150 L 420 150" stroke="#C81E3A" strokeWidth={48} />
      {Array.from({ length: 12 }, (_, i) => {
        const xx = ((i * 80 + t * 240) % 960) - 480;
        return i % 3 === 0
          ? <rect key={i} x={xx - 8} y={142} width={16} height={16} rx={3} fill="#FFFFFF" stroke={INK} strokeWidth={3} transform={`rotate(${t * 120 + i * 20} ${xx} 150)`} />
          : <g key={i}><ellipse cx={xx} cy={150 + osc(t, 1, i * 0.2) * 6} rx={16} ry={10} fill={P.rojo} stroke={INK} strokeWidth={3} /><ellipse cx={xx} cy={150 + osc(t, 1, i * 0.2) * 6} rx={6} ry={3} fill="#A81830" /></g>;
      })}
      {/* el órgano que se enciende */}
      {luz > 0 && <ellipse cx={60} cy={60} rx={230 * late} ry={90 * late} fill="#FFF6A8" opacity={0.55 * luz} />}
      <path d="M -70 20 Q -130 40 -110 100 Q -90 140 -40 120" stroke={INK} strokeWidth={34} fill="none" strokeLinecap="round" />
      <path d="M -70 20 Q -130 40 -110 100 Q -90 140 -40 120" stroke="#F7A9B0" strokeWidth={22} fill="none" strokeLinecap="round" />
      <g transform={`translate(60 60) scale(${late}) translate(-60 -60)`}>
        <path d="M -80 46 Q -104 92 -52 100 Q 40 86 120 74 Q 196 64 206 40 Q 196 14 124 30 Q 30 42 -20 32 Q -72 24 -80 46 Z" fill={luz > 0 ? tono("#F7C66B", 1 + 0.35 * luz) : "#F7C66B"} {...L} strokeWidth={6} />
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={-50 + i * 28} cy={58 + (i % 2 ? 8 : -4) - i * 1.5} r={7} fill={tono("#F7C66B", 0.85 + 0.25 * luz)} />)}
      </g>
      {luz > 0 && Array.from({ length: 8 }, (_, i) => {
        const p = (t * 0.9 + azar(i + 80)) % 1;
        return <circle key={i} cx={-40 + i * 30 + osc(p, 1, i * 0.1) * 6} cy={lerp(84, 150, p)} r={7} fill={P.amarillo} stroke={INK} strokeWidth={2.5} opacity={luz * (1 - p * 0.5)} />;
      })}
      {luz > 0 && <Brillos t={t} x={60} y={60} r={170 * luz} n={6} />}
    </g>
  );
};
const T3: T = ({ t, d }) => {
  const r = lerp(0, 900, io(k(t, 0.3, 1.15)));
  const luz = io(k(t, 0.95, 1.35));
  const sube = io(k(t, 0, 0.3));
  return (
    <Camara t={t} d={d} de={{ x: 400, y: 300, z: 1.1 }} a={{ x: 330, y: 350, z: 1.7 }}>
      <Cocina t={t} />
      <Chef x={330} y={440} t={t} mano={[lerp(120, 44, sube), lerp(-120, -196, sube)]} boca={t < 0.25 ? "o" : "mastica"}
        enMano={t < 0.3 ? <MitadFresa x={-24} y={-6} s={0.36} lado={1} /> : undefined} />
      <Mesa />
      <Tabla x={590} y={420} />
      <MitadFresa x={612} y={380} s={0.48} lado={-1} rot={-10} />
      <MitadFresa x={680} y={380} s={0.48} lado={1} rot={10} />
      <g transform="translate(720 402) scale(0.6)"><Cuchillo /></g>
      <Pastel x={480} y={428} s={0.85} />
      <Sarten x={880} y={420} s={0.9} t={t} />
      <defs><clipPath id="p3-lupa-cuerpo"><circle cx={330} cy={350} r={Math.max(1, r)} /></clipPath></defs>
      {r > 1 && (
        <g clipPath="url(#p3-lupa-cuerpo)">
          <g transform="translate(330 350) scale(0.9)"><Interior t={t} luz={luz} /></g>
          <Vineta fuerza={0.35} />
        </g>
      )}
      {r > 1 && r < 820 && <g><circle cx={330} cy={350} r={r} fill="none" stroke={INK} strokeWidth={14} /><circle cx={330} cy={350} r={r} fill="none" stroke="#FFFFFF" strokeWidth={7} /></g>}
    </Camara>
  );
};

// ================= 4. detalle: la gota de sangre cae en la tira =================
const T4: T = ({ t, d }) => {
  const DEDO_X = 560, PUNTA_Y = 112, TIRA_Y = 214;
  const crece = io(k(t, 0, 0.5));
  const cae = k(t, 0.55, 0.85);
  const toca = t >= 0.85;
  const gy = lerp(PUNTA_Y + 14, TIRA_Y - 14, cae * cae);
  const carga = k(t, 1.05, 1.85);
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 560, y: 270, z: 1.32 }} sac={sacude(t, 0.85, 8)}>
      <rect x={-400} y={-400} width={1760} height={1400} fill={PARED} />
      {Array.from({ length: 14 }, (_, i) => <line key={`v${i}`} x1={-400 + i * 160} y1={-400} x2={-400 + i * 160} y2={330} stroke={AZULEJO} strokeWidth={6} />)}
      {Array.from({ length: 6 }, (_, i) => <line key={`h${i}`} x1={-400} y1={-340 + i * 160} x2={1360} y2={-340 + i * 160} stroke={AZULEJO} strokeWidth={6} />)}
      <rect x={-400} y={326} width={1760} height={800} fill={MADERA} {...L} strokeWidth={6} />
      {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M -400 ${370 + i * 50} Q 480 ${360 + i * 50 + (i % 2 ? 12 : -12)} 1360 ${370 + i * 50}`} stroke={tono(MADERA, 0.9)} strokeWidth={4} fill="none" />)}
      {/* lo que quedó en la mesa */}
      <Pastel x={170} y={400} s={0.9} />
      <MitadFresa x={340} y={460} s={0.6} lado={-1} rot={-14} />
      <MitadFresa x={395} y={462} s={0.6} lado={1} rot={12} />
      {/* lapicero para pinchar */}
      <g transform="rotate(-12 820 470)">
        <rect x={740} y={456} width={150} height={30} rx={15} fill={P.rosa} {...L} />
        <rect x={880} y={462} width={30} height={18} rx={6} fill={P.gris} {...L} strokeWidth={4} />
        <rect x={770} y={452} width={40} height={10} rx={4} fill={tono(P.rosa, 0.8)} {...L} strokeWidth={3} />
      </g>
      {/* glucómetro con su tira */}
      <Sombra x={DEDO_X} y={520} w={110} />
      <rect x={DEDO_X - 14} y={TIRA_Y} width={28} height={190} rx={4} fill="#FFFFFF" {...L} strokeWidth={4} />
      <rect x={DEDO_X - 10} y={TIRA_Y + 4} width={20} height={22} rx={3} fill={P.naranja} stroke={INK} strokeWidth={3} />
      {toca && <ellipse cx={DEDO_X} cy={TIRA_Y + 14} rx={11 + 5 * outC(k(t, 0.85, 1.1))} ry={9} fill="#D8283F" stroke={INK} strokeWidth={3} />}
      <path d={`M ${DEDO_X - 8} ${TIRA_Y + 50} L ${DEDO_X - 8} ${TIRA_Y + 170} M ${DEDO_X + 8} ${TIRA_Y + 50} L ${DEDO_X + 8} ${TIRA_Y + 170}`} stroke={P.gris} strokeWidth={3} />
      <rect x={DEDO_X - 95} y={330} width={190} height={190} rx={36} fill={P.azul} {...L} strokeWidth={7} />
      <rect x={DEDO_X - 30} y={322} width={60} height={18} rx={6} fill={tono(P.azul, 0.7)} {...L} strokeWidth={4} />
      <rect x={DEDO_X - 70} y={356} width={140} height={84} rx={14} fill="#CFF5D8" {...L} strokeWidth={5} />
      {!toca && [0, 1, 2].map((i) => <circle key={i} cx={DEDO_X - 30 + i * 30} cy={398} r={8} fill={INK} opacity={0.3 + 0.7 * Math.max(0, osc(t, 1.5, -i * 0.25))} />)}
      {toca && (
        <g>
          <rect x={DEDO_X - 52} y={388} width={104} height={20} rx={6} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
          <rect x={DEDO_X - 50} y={390} width={100 * carga} height={16} rx={5} fill={P.verde} />
          <Gota x={DEDO_X} y={372} s={0.45} />
        </g>
      )}
      <circle cx={DEDO_X - 36} cy={478} r={16} fill={P.amarillo} {...L} strokeWidth={4} />
      <circle cx={DEDO_X + 36} cy={478} r={16} fill={P.verde} {...L} strokeWidth={4} />
      {/* la mano del chef: el dedo pinchado arriba */}
      <g transform={`translate(0 ${osc(t, 0.8) * 3})`}>
        <path d={`M 250 -120 Q 380 -20 ${DEDO_X - 40} 40`} stroke={INK} strokeWidth={76} fill="none" strokeLinecap="round" />
        <path d={`M 250 -120 Q 380 -20 ${DEDO_X - 40} 40`} stroke={CHAQUETA} strokeWidth={62} fill="none" strokeLinecap="round" />
        <circle cx={DEDO_X - 24} cy={50} r={40} fill={PIEL} {...L} strokeWidth={6} />
        <rect x={DEDO_X - 14} y={50} width={28} height={PUNTA_Y - 50 + 8} rx={14} fill={PIEL} {...L} strokeWidth={5} />
        <path d={`M ${DEDO_X - 8} ${PUNTA_Y - 24} L ${DEDO_X + 8} ${PUNTA_Y - 24}`} stroke={tono(PIEL, 0.8)} strokeWidth={3} strokeLinecap="round" />
        <circle cx={DEDO_X - 50} cy={58} r={14} fill={PIEL} {...L} strokeWidth={4} />
        {t < 0.55 && <Gota x={DEDO_X} y={PUNTA_Y + 8 + 6 * crece} s={0.3 + 0.55 * crece} />}
      </g>
      {t >= 0.55 && !toca && <Gota x={DEDO_X} y={gy} s={0.85} estira={1 + cae * 0.35} />}
      {toca && Array.from({ length: 6 }, (_, i) => {
        const p = k(t, 0.85, 1.25), a = Math.PI + (i / 5) * Math.PI;
        if (p >= 1) return null;
        return <circle key={i} cx={DEDO_X + Math.cos(a) * (14 + p * 46)} cy={TIRA_Y + 10 + Math.sin(a) * (8 + p * 30) + p * p * 30} r={5 * (1 - p) + 1.5} fill="#D8283F" stroke={INK} strokeWidth={2} />;
      })}
      {toca && <Brillos t={t} x={DEDO_X} y={TIRA_Y + 14} r={50 + 10 * pop(t, 0.9)} n={5} />}
      <Onoma t={t} cuando={0.85} texto="¡PLIC!" x={770} y={170} size={66} rot={6} />
    </Camara>
  );
};

export const TOMAS: React.FC<{ t: number; d: number }>[] = [T1, T2, T3, T4];

export const SFX: { s: string; toma: number; t: number; v?: number }[] = [
  { s: "pop", toma: 0, t: 0.4, v: 0.7 }, { s: "whoosh", toma: 0, t: 1.05 }, { s: "click", toma: 0, t: 1.62 },
  { s: "golpe", toma: 1, t: 0.45 }, { s: "golpe", toma: 1, t: 1.25 }, { s: "chirp", toma: 1, t: 1.3, v: 0.6 },
  { s: "whoosh", toma: 2, t: 0.3 }, { s: "ding", toma: 2, t: 1.0 },
  { s: "pop", toma: 3, t: 0.85 }, { s: "click", toma: 3, t: 1.05 }, { s: "ding", toma: 3, t: 1.85, v: 0.7 },
];
