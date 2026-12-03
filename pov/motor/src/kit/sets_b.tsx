// Escenarios del ep. 04 (parte 2): maquila, junta, parque, camión, oficinas, cochera, comedor, iglesia y tomas de detalle.
// Mundo de 1920×1080; el piso suele estar en y≈930. Colores apagados con acentos rojos/amarillos, textura de manchas.
import React from "react";
import { TINTA, mx, cl } from "./cabezon";
import { Manchas } from "./sets_a";

const F = "Segoe UI Black, Arial Black, Arial";
const rnd = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };

export const Pared: React.FC<{ col: string; man: string; seed?: number; y?: number }> = ({ col, man, seed = 1, y = 900 }) => (
  <g><rect x={-600} y={-400} width={3200} height={y + 400} fill={col} /><Manchas seed={seed} col={man} w={2000} h={y} n={18} /></g>
);
export const Piso: React.FC<{ col: string; linea: string; y?: number; tablas?: boolean }> = ({ col, linea, y = 900, tablas }) => (
  <g>
    <rect x={-600} y={y} width={3200} height={900} fill={col} />
    <rect x={-600} y={y - 14} width={3200} height={18} fill={linea} stroke={TINTA} strokeWidth={4} />
    {tablas ? Array.from({ length: 8 }, (_, i) => <line key={i} x1={-600} y1={y + 40 + i * 40} x2={2600} y2={y + 40 + i * 42} stroke={linea} strokeWidth={3} />)
      : Array.from({ length: 34 }, (_, i) => <line key={i} x1={-600 + i * 110} y1={y} x2={-600 + i * 110 - (i - 14) * 30} y2={y + 500} stroke={linea} strokeWidth={3} />)}
  </g>
);
export const Letrero: React.FC<{ x: number; y: number; w: number; h: number; txt: string; bg: string; fg?: string; fs?: number; rot?: number }> = ({ x, y, w, h, txt, bg, fg = "#F4EFE4", fs = 34, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={bg} stroke={TINTA} strokeWidth={5} />
    {txt.split("\n").map((l, i, a) => <text key={i} x={0} y={(i - (a.length - 1) / 2) * fs * 1.1 + fs * 0.36} textAnchor="middle" fontFamily={F} fontSize={fs} fill={fg}>{l}</text>)}
  </g>
);
export const Arbol: React.FC<{ x: number; y: number; s?: number; t?: number; col?: string }> = ({ x, y, s = 1, t = 0, col = "#6E8F5E" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -22 0 L -14 -260 L 14 -260 L 22 0 Z" fill="#7A5A3A" stroke={TINTA} strokeWidth={5} />
    <g transform={`rotate(${Math.sin(t * 0.8) * 1.5} 0 -260)`}>
      {[[-90, -330, 110], [70, -350, 120], [0, -430, 130], [-30, -300, 100], [80, -270, 90]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill={i % 2 ? col : "#7E9E6A"} stroke={TINTA} strokeWidth={5} />)}
    </g>
  </g>
);
export const Banca: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-150} width={340} height={22} rx={6} fill="#B5653E" stroke={TINTA} strokeWidth={4} />
    <rect x={-170} y={-118} width={340} height={22} rx={6} fill="#B5653E" stroke={TINTA} strokeWidth={4} />
    <rect x={-180} y={-90} width={360} height={26} rx={6} fill="#C9774A" stroke={TINTA} strokeWidth={4} />
    {[-150, 150].map((xx) => <path key={xx} d={`M ${xx} -64 L ${xx - 10} 0 M ${xx} -64 L ${xx + 10} 0 M ${xx} -150 L ${xx} -64`} stroke="#3A3A3A" strokeWidth={10} />)}
  </g>
);
export const Hielera: React.FC<{ x: number; y: number; s?: number; col?: string; abierta?: boolean; llena?: number }> = ({ x, y, s = 1, col = "#3D6A9E", abierta, llena = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-90} y={-110} width={180} height={110} rx={12} fill={col} stroke={TINTA} strokeWidth={5} />
    <rect x={-70} y={-90} width={140} height={20} rx={6} fill="#F4F1EA" opacity={0.85} />
    {abierta ? (
      <g>
        <path d="M -92 -110 L -70 -190 L 110 -190 L 92 -110 Z" fill="#E9E1D0" stroke={TINTA} strokeWidth={5} />
        {llena > 0 && Array.from({ length: Math.round(6 * llena) }, (_, i) => <path key={i} d={`M ${-70 + i * 24} -112 q 12 -30 24 0 Z`} fill="#D9C58A" stroke={TINTA} strokeWidth={3} />)}
      </g>
    ) : <rect x={-96} y={-130} width={192} height={26} rx={8} fill="#F4F1EA" stroke={TINTA} strokeWidth={5} />}
  </g>
);
export const MesaPlegable: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-200} y={-190} width={400} height={26} fill="#E9E1D0" stroke={TINTA} strokeWidth={5} />
    <path d="M -170 -164 L -120 0 M -120 -164 L -170 0 M 170 -164 L 120 0 M 120 -164 L 170 0" stroke="#5A5A5A" strokeWidth={9} />
  </g>
);
export const Ventana: React.FC<{ x: number; y: number; w: number; h: number; cielo: [string, string]; persiana?: boolean; noche?: boolean }> = ({ x, y, w, h, cielo, persiana, noche }) => {
  const id = `v${x}${y}`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={cielo[0]} /><stop offset="1" stopColor={cielo[1]} /></linearGradient></defs>
      <rect x={0} y={0} width={w} height={h} fill={`url(#${id})`} stroke={TINTA} strokeWidth={6} />
      {noche && <circle cx={w * 0.75} cy={h * 0.25} r={22} fill="#F4EFD0" opacity={0.9} />}
      <path d={`M 0 ${h * 0.78} L ${w * 0.2} ${h * 0.66} L ${w * 0.45} ${h * 0.72} L ${w * 0.7} ${h * 0.6} L ${w} ${h * 0.7} L ${w} ${h} L 0 ${h} Z`} fill={noche ? "#2A3346" : "#7F8FA0"} opacity={0.8} />
      {persiana && Array.from({ length: Math.floor(h / 26) }, (_, i) => <line key={i} x1={0} y1={i * 26 + 10} x2={w} y2={i * 26 + 10} stroke="#D9DCD6" strokeWidth={9} opacity={0.75} />)}
      <line x1={w / 2} y1={0} x2={w / 2} y2={h} stroke={TINTA} strokeWidth={6} />
      <rect x={-14} y={h - 4} width={w + 28} height={18} fill="#E9E1D0" stroke={TINTA} strokeWidth={4} />
    </g>
  );
};
export const Lampara: React.FC<{ x: number; y: number; on?: boolean; col?: string }> = ({ x, y, on = true, col = "#FFE7A8" }) => (
  <g>
    <line x1={x} y1={-400} x2={x} y2={y} stroke={TINTA} strokeWidth={4} />
    <path d={`M ${x - 60} ${y + 40} L ${x - 24} ${y} L ${x + 24} ${y} L ${x + 60} ${y + 40} Z`} fill="#5E6B6E" stroke={TINTA} strokeWidth={4} />
    {on && <ellipse cx={x} cy={y + 300} rx={260} ry={300} fill={col} opacity={0.14} />}
  </g>
);

// ---------------- MAQUILA (adentro) ----------------
export const Robot: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  const a1 = -30 + Math.sin(t * 2.2) * 25, a2 = 60 + Math.sin(t * 2.2 + 1) * 30;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-80} y={-60} width={160} height={60} rx={8} fill="#5A5F66" stroke={TINTA} strokeWidth={5} />
      <g transform={`translate(0 -60) rotate(${a1})`}>
        <rect x={-22} y={-200} width={44} height={200} rx={18} fill="#E07A2E" stroke={TINTA} strokeWidth={5} />
        <circle cx={0} cy={0} r={28} fill="#3A3D44" stroke={TINTA} strokeWidth={5} />
        <g transform={`translate(0 -200) rotate(${a2})`}>
          <rect x={-18} y={-160} width={36} height={160} rx={14} fill="#E8913E" stroke={TINTA} strokeWidth={5} />
          <circle cx={0} cy={0} r={22} fill="#3A3D44" stroke={TINTA} strokeWidth={5} />
          <path d="M -20 -160 L -30 -195 M 20 -160 L 30 -195" stroke={TINTA} strokeWidth={9} strokeLinecap="round" />
        </g>
      </g>
      <circle cx={60} cy={-30} r={8} fill={Math.sin(t * 6) > 0 ? "#E84A3A" : "#5A2020"} />
    </g>
  );
};
export const MesaLinea: React.FC<{ x: number; y: number; w?: number; t?: number }> = ({ x, y, w = 700, t = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-200} width={w} height={30} fill="#9AA3A8" stroke={TINTA} strokeWidth={5} />
    <rect x={-w / 2 + 20} y={-170} width={18} height={170} fill="#6A7176" stroke={TINTA} strokeWidth={4} />
    <rect x={w / 2 - 38} y={-170} width={18} height={170} fill="#6A7176" stroke={TINTA} strokeWidth={4} />
    {Array.from({ length: Math.floor(w / 60) }, (_, i) => (
      <path key={i} d={`M ${-w / 2 + 30 + i * 60} -200 q 15 -${30 + (i % 3) * 10} 30 0`} stroke={["#C0463A", "#E8C24A", "#3D6A9E", "#5E8A4E"][i % 4]} strokeWidth={7} fill="none" />
    ))}
    <rect x={-w / 2 + 40} y={-240} width={90} height={40} fill="#C9B48A" stroke={TINTA} strokeWidth={4} />
  </g>
);
export const Nave: React.FC<{ t: number; robot?: boolean }> = ({ t, robot = true }) => (
  <g>
    <Pared col="#AEB8BC" man="#7E8C92" seed={11} y={900} />
    {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-500 + i * 330} y={-400} width={26} height={1300} fill="#8E9AA0" stroke={TINTA} strokeWidth={4} />)}
    <rect x={-600} y={120} width={3200} height={16} fill="#E8C24A" stroke={TINTA} strokeWidth={3} />
    <Letrero x={420} y={230} w={300} h={80} txt="LÍNEA 2" bg="#3D6A9E" fs={44} />
    <Letrero x={1500} y={230} w={300} h={80} txt="LÍNEA 3" bg="#5A5F66" fs={44} />
    <Letrero x={960} y={60} w={560} h={70} txt="SEGURIDAD: 214 DÍAS SIN ACCIDENTES" bg="#5E8A4E" fs={28} />
    {[200, 700, 1250, 1750].map((xx) => <Lampara key={xx} x={xx} y={-30} />)}
    {robot && <Robot x={1560} y={720} t={t} s={0.8} />}
    <MesaLinea x={1560} y={760} w={600} />
    <Piso col="#8E979A" linea="#6E777A" y={900} />
    <rect x={-600} y={930} width={3200} height={14} fill="#E8C24A" opacity={0.8} />
  </g>
);

// ---------------- SALA DE JUNTAS ----------------
export const SalaJuntas: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Pared col="#C3CDD3" man="#8E9EA8" seed={21} />
    <Ventana x={1180} y={120} w={620} h={460} cielo={["#9DB2C6", "#DCE3E8"]} persiana />
    {/* aire acondicionado soplando */}
    <g transform="translate(330 120)">
      <rect x={0} y={0} width={300} height={90} rx={12} fill="#F2F2EE" stroke={TINTA} strokeWidth={5} />
      <line x1={20} y1={68} x2={280} y2={68} stroke="#9AA" strokeWidth={4} />
      {[0, 1, 2].map((i) => { const k = (t * 0.7 + i / 3) % 1; return <path key={i} d={`M ${60 + i * 80} ${100 + k * 120} q 20 20 0 40`} stroke="#9FC6E0" strokeWidth={6} fill="none" opacity={1 - k} />; })}
    </g>
    <Letrero x={760} y={300} w={240} h={150} txt={"EFICIENCIA\n2026"} bg="#5A5F66" fs={30} />
    {/* planta de plástico */}
    <g transform="translate(1000 900)">
      <path d="M -40 0 L -50 -110 L 50 -110 L 40 0 Z" fill="#B8433A" stroke={TINTA} strokeWidth={5} />
      {[-50, -20, 10, 40].map((a, i) => <path key={i} d={`M 0 -110 Q ${a * 2} -260 ${a * 3} -300`} stroke="#5E8A4E" strokeWidth={16} fill="none" strokeLinecap="round" />)}
    </g>
    <Piso col="#9AA5AA" linea="#7E888D" y={900} tablas />
  </g>
);
/** Mesa larga de juntas (va al frente de los personajes) */
export const MesaJuntas: React.FC = () => (
  <g>
    <path d="M 300 760 L 1620 760 L 1720 860 L 200 860 Z" fill="#E9E5DC" stroke={TINTA} strokeWidth={6} />
    <rect x={200} y={860} width={1520} height={40} fill="#B9B4A8" stroke={TINTA} strokeWidth={5} />
    <rect x={760} y={740} width={150} height={20} rx={4} fill="#2E2E2E" stroke={TINTA} strokeWidth={3} />
    <rect x={1000} y={748} width={120} height={14} fill="#F4F1EA" stroke={TINTA} strokeWidth={3} />
  </g>
);

// ---------------- FACHADA DE LA MAQUILA (afuera) ----------------
export const Maquila: React.FC<{ t: number; lluvia?: number; hora?: "dia" | "madrugada" | "tarde"; puesto?: boolean; fila?: boolean }> = ({ t, lluvia = 0, hora = "dia" }) => {
  const cielo: Record<string, [string, string]> = { dia: ["#A9C3D6", "#E3E6DF"], madrugada: ["#3E5878", "#A9B8C6"], tarde: ["#D9A97A", "#F1DDBF"] };
  const c = lluvia > 0 ? ["#7E8A94", "#B5BCC0"] : cielo[hora];
  return (
    <g>
      <defs><linearGradient id={`cm${hora}${lluvia}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="1" stopColor={c[1]} /></linearGradient></defs>
      <rect x={-600} y={-400} width={3200} height={1400} fill={`url(#cm${hora}${lluvia})`} />
      <path d="M -600 560 L -200 470 L 200 520 L 700 440 L 1200 510 L 1700 450 L 2600 520 L 2600 700 L -600 700 Z" fill="#9AA6AE" opacity={0.6} />
      {/* nave */}
      <rect x={300} y={300} width={1500} height={480} fill="#C9CCC6" stroke={TINTA} strokeWidth={6} />
      <path d="M 280 300 L 1050 200 L 1820 300 Z" fill="#9AA0A4" stroke={TINTA} strokeWidth={6} />
      {Array.from({ length: 10 }, (_, i) => <line key={i} x1={300 + i * 150} y1={300} x2={300 + i * 150} y2={780} stroke="#A9ACA6" strokeWidth={4} />)}
      <Letrero x={1050} y={380} w={620} h={100} txt="PLANTA NORTE · ARNESES" bg="#3D6A9E" fs={44} />
      <rect x={480} y={560} width={260} height={220} fill="#6E7378" stroke={TINTA} strokeWidth={5} />
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={480} y1={580 + i * 26} x2={740} y2={580 + i * 26} stroke="#5A5E62" strokeWidth={4} />)}
      {[900, 1100, 1300, 1500].map((xx) => <rect key={xx} x={xx} y={560} width={120} height={90} fill="#5E7A90" stroke={TINTA} strokeWidth={4} />)}
      {/* caseta y reja */}
      <g transform="translate(1700 900)">
        <rect x={0} y={-260} width={220} height={260} fill="#E9E1D0" stroke={TINTA} strokeWidth={6} />
        <rect x={30} y={-220} width={160} height={100} fill="#9DB2C6" stroke={TINTA} strokeWidth={5} />
        <path d="M -20 -260 L 240 -260 L 220 -300 L 0 -300 Z" fill="#B8433A" stroke={TINTA} strokeWidth={5} />
        <Letrero x={110} y={-330} w={180} h={50} txt="CASETA" bg="#2E2E2E" fs={26} />
      </g>
      <g>
        <rect x={-600} y={800} width={3200} height={10} fill="#5A5A5A" />
        {Array.from({ length: 30 }, (_, i) => <line key={i} x1={-600 + i * 40} y1={800} x2={-600 + i * 40} y2={930} stroke="#5A5A5A" strokeWidth={5} />)}
      </g>
      <Piso col="#9C9A92" linea="#7C7A72" y={930} tablas />
      {/* poste de luz */}
      <g><rect x={150} y={420} width={16} height={510} fill="#5A5A5A" stroke={TINTA} strokeWidth={3} /><path d="M 158 420 q 60 -30 100 0" stroke="#5A5A5A" strokeWidth={10} fill="none" /><rect x={240} y={414} width={50} height={18} fill="#F4EFD0" stroke={TINTA} strokeWidth={3} /></g>
      {lluvia > 0 && <Lluvia t={t} k={lluvia} />}
    </g>
  );
};
export const Lluvia: React.FC<{ t: number; k?: number }> = ({ t, k = 1 }) => (
  <g opacity={0.6 * k}>
    {Array.from({ length: 140 }, (_, i) => {
      const x = rnd(i) * 2600 - 300, sp = 900 + rnd(i + 7) * 500;
      const y = ((rnd(i + 3) * 1600 + t * sp) % 1600) - 300;
      return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 46} stroke="#E4ECF2" strokeWidth={3} />;
    })}
  </g>
);

// ---------------- CAMIÓN DE RUTA ----------------
export const Camion: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#8C8F7E" />
    {/* ventanas con la calle pasando */}
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(${60 + i * 470} 170)`}>
        <rect x={0} y={0} width={400} height={300} rx={20} fill="#B9C6D0" stroke={TINTA} strokeWidth={6} />
        <clipPath id={`cv${i}`}><rect x={0} y={0} width={400} height={300} rx={20} /></clipPath>
        <g clipPath={`url(#cv${i})`}>
          {Array.from({ length: 6 }, (_, j) => { const x = ((j * 260 - t * 420 - i * 470) % 1560 + 1560) % 1560 - 300; return <rect key={j} x={x} y={120 + (j % 3) * 30} width={200} height={300} fill={["#C9A07A", "#A9B89A", "#D9C3A0"][j % 3]} stroke={TINTA} strokeWidth={4} />; })}
        </g>
      </g>
    ))}
    <rect x={-600} y={480} width={3200} height={40} fill="#5E6150" />
    {/* tubo para agarrarse */}
    <rect x={-600} y={60} width={3200} height={16} rx={8} fill="#C9C9C0" stroke={TINTA} strokeWidth={4} />
    {/* asientos */}
    {[120, 590, 1060, 1530].map((xx) => (
      <g key={xx}><rect x={xx} y={560} width={300} height={260} rx={30} fill="#3D6A9E" stroke={TINTA} strokeWidth={6} /><rect x={xx - 10} y={780} width={320} height={60} rx={14} fill="#2F5580" stroke={TINTA} strokeWidth={5} /></g>
    ))}
    <rect x={-600} y={900} width={3200} height={400} fill="#4A4C42" />
  </g>
);

// ---------------- PARQUE ----------------
export const Parque: React.FC<{ t: number; hora?: "madrugada" | "dia" }> = ({ t, hora = "dia" }) => (
  <g>
    <defs><linearGradient id={`pq${hora}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={hora === "dia" ? "#AFC8D8" : "#4A6080"} /><stop offset="1" stopColor={hora === "dia" ? "#EEE8D6" : "#B4BCC4"} /></linearGradient></defs>
    <rect x={-600} y={-400} width={3200} height={1400} fill={`url(#pq${hora})`} />
    <path d="M -600 600 L 2600 600 L 2600 760 L -600 760 Z" fill="#B9B59E" />
    {/* casas al fondo */}
    {[-200, 150, 1250, 1600, 1950].map((xx, i) => <g key={xx}><rect x={xx} y={460 - (i % 2) * 40} width={300} height={200} fill={["#D9A97A", "#C9B48A", "#B8C2A8", "#E0C0A0", "#C4A0A0"][i]} stroke={TINTA} strokeWidth={5} /><rect x={xx + 40} y={510} width={60} height={60} fill="#5E7A90" stroke={TINTA} strokeWidth={3} /><rect x={xx + 180} y={540 - (i % 2) * 10} width={70} height={120} fill="#7A5A3A" stroke={TINTA} strokeWidth={3} /></g>)}
    {/* kiosco */}
    <g transform="translate(980 640)">
      <path d="M -220 -200 L 0 -330 L 220 -200 Z" fill="#B8433A" stroke={TINTA} strokeWidth={6} />
      {[-180, -60, 60, 180].map((xx) => <rect key={xx} x={xx - 8} y={-200} width={16} height={180} fill="#E9E1D0" stroke={TINTA} strokeWidth={3} />)}
      <rect x={-230} y={-30} width={460} height={40} fill="#C9C1AE" stroke={TINTA} strokeWidth={5} />
    </g>
    <Arbol x={260} y={760} s={1.1} t={t} />
    <Arbol x={1700} y={760} s={1.2} t={t + 2} />
    <rect x={-600} y={760} width={3200} height={600} fill="#A8B88A" />
    {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M ${rnd(i) * 2400 - 300} ${800 + rnd(i + 5) * 300} l 6 -18 l 6 18`} stroke="#7E9466" strokeWidth={4} fill="none" />)}
    <path d="M -600 900 Q 960 870 2600 900 L 2600 960 Q 960 930 -600 960 Z" fill="#D9CCAE" stroke={TINTA} strokeWidth={4} />
    {/* palomas */}
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${1300 + i * 70 + Math.sin(t * 2 + i) * 10} ${945})`}><ellipse cx={0} cy={0} rx={22} ry={14} fill="#8E949A" stroke={TINTA} strokeWidth={3} /><circle cx={18} cy={-14 + (Math.sin(t * 6 + i) > 0.6 ? 8 : 0)} r={9} fill="#8E949A" stroke={TINTA} strokeWidth={3} /></g>)}
  </g>
);
/** Puesto de jugos de Doña Tere */
export const PuestoJugos: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -200 -420 L 200 -420 L 230 -360 L -230 -360 Z" fill="#E8C24A" stroke={TINTA} strokeWidth={5} />
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${-230 + i * 77} -360 l 38 0 l -6 -60 l -32 0 Z`} fill="#C0463A" opacity={0.85} />)}
    <rect x={-190} y={-360} width={12} height={360} fill="#7A7A7A" /><rect x={178} y={-360} width={12} height={360} fill="#7A7A7A" />
    <rect x={-200} y={-200} width={400} height={200} fill="#5E8A4E" stroke={TINTA} strokeWidth={5} />
    <Letrero x={0} y={-110} w={300} h={70} txt="JUGOS TERE" bg="#F4EFE4" fg="#5E8A4E" fs={40} />
    {[-130, -40, 50, 140].map((xx, i) => <circle key={xx} cx={xx} cy={-225} r={26} fill={["#E8913E", "#E8C24A", "#E8913E", "#8EB84E"][i]} stroke={TINTA} strokeWidth={4} />)}
  </g>
);

// ---------------- OFICINAS ----------------
export const OficinaRH: React.FC<{ t: number; col?: string }> = ({ col = "#D9D3C4" }) => (
  <g>
    <Pared col={col} man="#A89E88" seed={31} />
    <Letrero x={960} y={170} w={560} h={80} txt="BOLSA DE TRABAJO" bg="#3D6A9E" fs={40} />
    <Letrero x={1500} y={330} w={300} h={170} txt={"SE SOLICITA\n18 A 35 AÑOS"} bg="#F4EFE4" fg="#B8433A" fs={34} rot={3} />
    <g transform="translate(240 260)"><rect x={0} y={0} width={240} height={300} fill="#8C6A48" stroke={TINTA} strokeWidth={5} />{[60, 140, 220].map((yy) => <rect key={yy} x={10} y={yy} width={220} height={12} fill="#6E5234" />)}{Array.from({ length: 9 }, (_, i) => <rect key={i} x={20 + (i % 3) * 70} y={10 + Math.floor(i / 3) * 80} width={40} height={48} fill={["#B8433A", "#3D6A9E", "#E8C24A"][i % 3]} stroke={TINTA} strokeWidth={3} />)}</g>
    <Piso col="#B9AE98" linea="#988C76" y={900} tablas />
  </g>
);
export const Escritorio: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-300} y={-260} width={600} height={34} fill="#8C6A48" stroke={TINTA} strokeWidth={5} />
    <rect x={-290} y={-226} width={580} height={226} fill="#7A5A3A" stroke={TINTA} strokeWidth={5} />
    <rect x={60} y={-430} width={200} height={140} rx={6} fill="#2E2E2E" stroke={TINTA} strokeWidth={5} /><rect x={74} y={-418} width={172} height={110} fill="#9DB2C6" />
    <rect x={140} y={-290} width={40} height={30} fill="#5A5A5A" />
    <rect x={-220} y={-290} width={160} height={24} fill="#F4F1EA" stroke={TINTA} strokeWidth={3} transform="rotate(-4 -140 -278)" />
  </g>
);
export const OficinaGob: React.FC<{ t: number }> = () => (
  <g>
    <Pared col="#CFC9A8" man="#A39C78" seed={41} />
    {[260, 760, 1260].map((xx, i) => (
      <g key={xx} transform={`translate(${xx} 220)`}>
        <rect x={0} y={0} width={420} height={420} fill="#E9E1D0" stroke={TINTA} strokeWidth={6} />
        <rect x={30} y={90} width={360} height={240} fill="#B9C6CC" stroke={TINTA} strokeWidth={5} />
        <Letrero x={210} y={45} w={260} h={60} txt={`VENTANILLA ${i + 1}`} bg="#7A5A3A" fs={30} />
        <rect x={-10} y={420} width={440} height={30} fill="#A08A6A" stroke={TINTA} strokeWidth={5} />
      </g>
    ))}
    <Letrero x={1780} y={200} w={220} h={120} txt={"TURNO\n047"} bg="#2E2E2E" fg="#E8C24A" fs={40} />
    <Piso col="#B4AE96" linea="#948E76" y={900} />
  </g>
);

// ---------------- CASA: SALA DE NOCHE ----------------
export const Sala: React.FC<{ t: number; noche?: boolean }> = ({ noche = true }) => (
  <g>
    <Pared col={noche ? "#7E8C9A" : "#C9B9A0"} man={noche ? "#5A6878" : "#A08A70"} seed={51} />
    <Ventana x={1300} y={180} w={360} h={330} cielo={noche ? ["#1E2840", "#3A4A68"] : ["#AFC8D8", "#EEE8D6"]} noche={noche} />
    <g transform="translate(620 240)"><rect x={0} y={0} width={220} height={160} fill="#E9E1D0" stroke={TINTA} strokeWidth={5} /><path d="M 20 140 L 80 70 L 130 110 L 170 60 L 200 140 Z" fill="#6E8F5E" /><circle cx={160} cy={40} r={16} fill="#E8C24A" /></g>
    {/* sillón */}
    <g transform="translate(700 900)">
      <rect x={-380} y={-300} width={760} height={150} rx={40} fill="#8A4A3A" stroke={TINTA} strokeWidth={6} />
      <rect x={-400} y={-170} width={800} height={130} rx={30} fill="#A0584A" stroke={TINTA} strokeWidth={6} />
      <rect x={-440} y={-260} width={90} height={230} rx={30} fill="#8A4A3A" stroke={TINTA} strokeWidth={6} /><rect x={350} y={-260} width={90} height={230} rx={30} fill="#8A4A3A" stroke={TINTA} strokeWidth={6} />
    </g>
    {/* lámpara de pie */}
    <g transform="translate(1180 900)"><rect x={-6} y={-460} width={12} height={460} fill="#3A3A3A" /><path d="M -70 -460 L -40 -560 L 40 -560 L 70 -460 Z" fill="#E8C86A" stroke={TINTA} strokeWidth={5} />{noche && <ellipse cx={0} cy={-300} rx={300} ry={360} fill="#FFE7A8" opacity={0.18} />}</g>
    <Piso col={noche ? "#5E5A52" : "#B4A48A"} linea={noche ? "#4A463E" : "#948470"} y={900} tablas />
    {noche && <rect x={-600} y={-400} width={3200} height={1400} fill="#14203A" opacity={0.25} />}
  </g>
);

// ---------------- COCHERA CONVERTIDA EN COCINA ----------------
export const Cochera: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Pared col="#D3C7AE" man="#A8987A" seed={61} />
    {/* cortina metálica arriba */}
    <rect x={-600} y={-400} width={3200} height={160} fill="#9AA0A4" />
    {Array.from({ length: 6 }, (_, i) => <line key={i} x1={-600} y1={-380 + i * 26} x2={2600} y2={-380 + i * 26} stroke="#7A8084" strokeWidth={5} />)}
    <Letrero x={960} y={120} w={600} h={110} txt={"TAMALES DE LA ABUELA"} bg="#B8433A" fs={48} />
    {/* pizarrón de pedidos */}
    <g transform="translate(1440 240)"><rect x={0} y={0} width={380} height={260} fill="#2E3A32" stroke="#8C6A48" strokeWidth={12} />{["VIE  300 COMEDOR", "SAB   48 FIESTA", "DOM   24 IGLESIA"].map((l, i) => <text key={i} x={24} y={70 + i * 70} fontFamily="Segoe Print, Comic Sans MS, Arial" fontSize={32} fill="#F4F1EA">{l}</text>)}</g>
    {/* estufas con 3 ollas */}
    {[300, 620, 940].map((xx, i) => (
      <g key={xx} transform={`translate(${xx} 900)`}>
        <rect x={-130} y={-170} width={260} height={170} fill="#5A5A5A" stroke={TINTA} strokeWidth={6} />
        <path d="M -120 -380 L 120 -380 L 105 -180 Q 0 -165 -105 -180 Z" fill={["#3D6A9E", "#B8433A", "#3D6A9E"][i]} stroke={TINTA} strokeWidth={6} />
        {Array.from({ length: 10 }, (_, j) => <circle key={j} cx={-90 + (j % 5) * 45} cy={-330 + Math.floor(j / 5) * 70} r={5} fill="#F4F1EA" opacity={0.85} />)}
        <ellipse cx={0} cy={-380} rx={122} ry={22} fill="#C9C1AE" stroke={TINTA} strokeWidth={5} />
        {[0, 1].map((q) => { const k = ((t * 0.5 + q / 2 + i * 0.3) % 1); return <path key={q} d={`M ${-30 + q * 60} -400 q -20 -40 0 -80 q 20 -40 0 -80`} stroke="#FFFFFF" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.5 * Math.sin(k * Math.PI)} transform={`translate(0 ${-k * 60})`} />; })}
        <ellipse cx={0} cy={-150} rx={70} ry={14} fill="#3A7ACC" opacity={0.6 + 0.3 * Math.sin(t * 20 + i)} />
      </g>
    ))}
    {/* mesa de acero con báscula */}
    <g transform="translate(1420 900)">
      <rect x={-260} y={-280} width={520} height={30} fill="#C9CDD0" stroke={TINTA} strokeWidth={5} />
      <path d="M -240 -250 L -240 0 M 240 -250 L 240 0 M -240 -100 L 240 -100" stroke="#9AA0A4" strokeWidth={14} />
      <rect x={-200} y={-350} width={160} height={70} rx={8} fill="#E9E5DC" stroke={TINTA} strokeWidth={5} /><rect x={-180} y={-336} width={70} height={30} fill="#5E8A4E" />
      {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M ${20 + i * 46} -282 q 20 -40 40 0 Z`} fill="#D9C58A" stroke={TINTA} strokeWidth={3} />)}
    </g>
    {/* hieleras apiladas */}
    <Hielera x={1820} y={900} s={0.9} /><Hielera x={1820} y={780} s={0.9} col="#B8433A" />
    <Piso col="#A8A49A" linea="#888478" y={900} />
  </g>
);

// ---------------- COMEDOR DE LA MAQUILA ----------------
export const Comedor: React.FC<{ t: number }> = () => (
  <g>
    <Pared col="#D9D6C4" man="#ACA890" seed={71} />
    <Letrero x={960} y={150} w={420} h={90} txt="COMEDOR" bg="#3D6A9E" fs={52} />
    <g transform="translate(1250 300)"><rect x={0} y={0} width={560} height={300} fill="#B9C6CC" stroke={TINTA} strokeWidth={6} />{Array.from({ length: 5 }, (_, i) => <rect key={i} x={30 + i * 106} y={190} width={90} height={60} rx={8} fill="#C0C4C6" stroke={TINTA} strokeWidth={3} />)}<rect x={-20} y={300} width={600} height={40} fill="#9AA0A4" stroke={TINTA} strokeWidth={5} /></g>
    <Letrero x={420} y={330} w={300} h={200} txt={"MENÚ\nVIERNES:\nTAMALES"} bg="#F4EFE4" fg="#2E2E2E" fs={36} />
    {[300, 900].map((xx) => <g key={xx} transform={`translate(${xx} 900)`}><rect x={-220} y={-200} width={440} height={26} fill="#E8C24A" stroke={TINTA} strokeWidth={5} /><path d="M -180 -174 L -180 0 M 180 -174 L 180 0" stroke="#5A5A5A" strokeWidth={10} /><rect x={-240} y={-110} width={480} height={18} fill="#B8433A" stroke={TINTA} strokeWidth={3} /></g>)}
    <Piso col="#B4B0A4" linea="#949084" y={900} />
  </g>
);

// ---------------- IGLESIA ----------------
export const Iglesia: React.FC<{ t: number; recuerdo?: boolean }> = ({ t }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#C9DCE6" />
    <g transform="translate(960 900)">
      <rect x={-420} y={-560} width={840} height={560} fill="#E6D3B0" stroke={TINTA} strokeWidth={6} />
      <path d="M -460 -560 L 0 -760 L 460 -560 Z" fill="#D9BE90" stroke={TINTA} strokeWidth={6} />
      <rect x={-560} y={-820} width={180} height={820} fill="#E6D3B0" stroke={TINTA} strokeWidth={6} /><rect x={380} y={-820} width={180} height={820} fill="#E6D3B0" stroke={TINTA} strokeWidth={6} />
      <path d="M -580 -820 L -470 -940 L -360 -820 Z M 360 -820 L 470 -940 L 580 -820 Z" fill="#B8433A" stroke={TINTA} strokeWidth={5} />
      <path d="M -470 -940 L -470 -1000 M -490 -980 L -450 -980 M 470 -940 L 470 -1000 M 450 -980 L 490 -980" stroke={TINTA} strokeWidth={6} />
      <g transform={`rotate(${Math.sin(t * 3) * 12} -470 -760)`}><path d="M -500 -720 Q -470 -800 -440 -720 Z" fill="#C99A3A" stroke={TINTA} strokeWidth={4} /></g>
      <path d="M -120 0 L -120 -260 Q 0 -380 120 -260 L 120 0 Z" fill="#7A5A3A" stroke={TINTA} strokeWidth={6} />
      <circle cx={0} cy={-430} r={70} fill="#9DB2C6" stroke={TINTA} strokeWidth={6} />
    </g>
    <Piso col="#C9BCA0" linea="#A99C80" y={930} tablas />
  </g>
);

// ---------------- TOMAS DE DETALLE (pantalla completa) ----------------
const ManoGrande: React.FC<{ x: number; y: number; a?: number; manga?: string; s?: number }> = ({ x, y, a = 0, manga = "#7F98AE", s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <path d="M 0 0 L 0 500" stroke={TINTA} strokeWidth={130} strokeLinecap="round" />
    <path d="M 0 0 L 0 500" stroke={manga} strokeWidth={118} strokeLinecap="round" />
    <circle cx={0} cy={-30} r={90} fill="#FBFAF6" stroke={TINTA} strokeWidth={7} />
  </g>
);
export const FondoDetalle: React.FC<{ col?: string; mesa?: string }> = ({ col = "#B9C9B6", mesa = "#9A7650" }) => (
  <g><rect x={0} y={0} width={1920} height={1080} fill={col} /><Manchas seed={5} col="#5A6A5A" w={1920} h={1080} /><rect x={0} y={700} width={1920} height={380} fill={mesa} />{Array.from({ length: 6 }, (_, i) => <path key={i} d={`M 0 ${740 + i * 55} Q 960 ${730 + i * 57} 1920 ${745 + i * 55}`} stroke="#00000022" strokeWidth={4} fill="none" />)}</g>
);
/** parte un texto en renglones de máximo n letras (respeta los saltos de línea que ya traiga) */
export const partir = (txt: string, n: number): string[] =>
  txt.split("\n").flatMap((p) => {
    const out: string[] = [];
    let l = "";
    for (const w of p.split(" ")) {
      if (!l) l = w;
      else if ((l + " " + w).length <= n) l += " " + w;
      else { out.push(l); l = w; }
      while (l.length > n) { out.push(l.slice(0, n)); l = l.slice(n); }
    }
    out.push(l);
    return out;
  });
/** Celular en la mano con un chat (sin logos). El texto se acomoda solo en renglones dentro del globo;
 *  si son muchos mensajes, el chat sube como en un celular de verdad (los viejos se van por arriba). */
export const Celular: React.FC<{ k: number; titulo: string; msgs: { txt: string; mio?: boolean }[]; manga?: string; aparece?: number }> = ({ k, titulo, msgs, manga = "#E8C24A", aparece = 0.6 }) => {
  const N = 20, LH = 40, ARR = -300, ABA = 250; // letras por renglón, alto de renglón, zona visible del chat
  const globos = msgs.map((m) => {
    const lines = partir(m.txt, N);
    const w = Math.min(400, Math.max(110, Math.max(...lines.map((l) => l.length)) * 17.5 + 40));
    return { ...m, lines, w, h: 28 + lines.length * LH };
  });
  let y = ARR;
  const pos = globos.map((g) => { const y0 = y; y += g.h + 22; return y0; });
  const vis = globos.map((_, i) => Math.max(0, Math.min(1, (k - i * aparece) / 0.3)));
  // el último globo visible debe quedar arriba de ABA: si no cabe, todo el chat sube
  const ult = vis.reduce((a, v, i) => (v > 0 ? i : a), -1);
  const sube = ult < 0 ? 0 : Math.max(0, pos[ult] + globos[ult].h - ABA) * Math.min(1, vis[ult] * 1.5);
  const tit = titulo.length > 14 ? Math.max(20, Math.round(30 * 14 / titulo.length)) : 30;
  return (
    <g>
      <FondoDetalle col="#C9C4B4" />
      <defs><clipPath id="cel-chat"><rect x={-225} y={-318} width={450} height={ABA + 330} /></clipPath></defs>
      <g transform={`translate(960 ${560 + Math.sin(k * 1.3) * 6}) rotate(-4)`}>
        <ManoGrande x={60} y={330} manga={manga} />
        <rect x={-250} y={-470} width={500} height={900} rx={50} fill="#2A2A2A" stroke={TINTA} strokeWidth={8} />
        <rect x={-225} y={-430} width={450} height={820} rx={20} fill="#ECE5DA" />
        <g clipPath="url(#cel-chat)">
          <g transform={`translate(0 ${-sube})`}>
            {globos.map((g, i) => {
              if (vis[i] <= 0) return null;
              const x = g.mio ? 205 - g.w : -205;
              return (
                <g key={i} opacity={vis[i]} transform={`translate(0 ${(1 - vis[i]) * 20})`}>
                  <rect x={x} y={pos[i]} width={g.w} height={g.h} rx={18} fill={g.mio ? "#CDEBC0" : "#FFFFFF"} stroke="#B9B2A4" strokeWidth={2} />
                  {g.lines.map((l, j) => <text key={j} x={x + 18} y={pos[i] + 44 + j * LH} fontFamily="Segoe UI, Arial" fontWeight={700} fontSize={30} fill="#2A2A2A">{l}</text>)}
                </g>
              );
            })}
          </g>
        </g>
        <rect x={-225} y={-430} width={450} height={110} rx={20} fill="#3E7A5E" />
        <circle cx={-170} cy={-375} r={30} fill="#D9C58A" stroke="#2A2A2A" strokeWidth={3} />
        <text x={-125} y={-364} fontFamily={F} fontSize={tit} fill="#F4F1EA">{titulo}</text>
        <ManoGrande x={-120} y={360} a={18} manga={manga} s={0.75} />
      </g>
    </g>
  );
};
/** Libreta de cuentas. Cada renglón se achica solo si no cabe, y la pluma escribe debajo del renglón nuevo sin tapar nada. */
export const Libreta: React.FC<{ k: number; filas: [string, string][]; total?: string; manga?: string }> = ({ k, filas, total, manga = "#7F98AE" }) => {
  const ANCHO = 660; // de x=-300 a x=360
  const tam = (txt: string, max: number) => Math.min(max, Math.floor(ANCHO / (Math.max(1, txt.length) * 0.58)));
  const yRow = (i: number) => -262 + i * 100;
  const vis = (i: number) => cl((k - 0.3 - i * 0.5) / 0.4);
  const n = filas.length;
  // la pluma va al renglón que se está escribiendo (y al total al final)
  const cur = Math.max(0, Math.min(n, Math.floor((k - 0.3) / 0.5)));
  const fs = cur < n ? tam(filas[cur][0] + "    " + filas[cur][1], 44) : 54;
  const largo = cur < n ? (filas[cur][0].length * fs * 0.58) : 0;
  const px = cur < n ? Math.min(-300 + largo + 20, 120) : 120;
  const py = (cur < n ? yRow(cur) : yRow(n) + 10) + 26;
  return (
    <g>
      <FondoDetalle col="#BFB49C" mesa="#8C6A48" />
      <g transform="translate(960 560) rotate(-3)">
        <rect x={-420} y={-400} width={840} height={760} fill="#F4F1E4" stroke={TINTA} strokeWidth={7} />
        {Array.from({ length: 14 }, (_, i) => <line key={i} x1={-400} y1={-300 + i * 50} x2={400} y2={-300 + i * 50} stroke="#9DB2C6" strokeWidth={3} />)}
        <line x1={-330} y1={-400} x2={-330} y2={360} stroke="#D98A80" strokeWidth={4} />
        {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={-380} cy={-340 + i * 95} r={12} fill="#BFB49C" stroke={TINTA} strokeWidth={3} />)}
        {filas.map(([a, b], i) => {
          const f = tam(a + "    " + b, 44);
          return <g key={i} opacity={vis(i)}><text x={-300} y={yRow(i)} fontFamily="Segoe Print, Comic Sans MS, Arial" fontSize={f} fill="#2A3A5A">{a}</text><text x={360} y={yRow(i)} textAnchor="end" fontFamily="Segoe Print, Comic Sans MS, Arial" fontSize={f} fill={b.startsWith("-") ? "#B8433A" : "#2A3A5A"}>{b}</text></g>;
        })}
        {total && <g opacity={cl((k - 0.4 - n * 0.5) / 0.4)}><line x1={-300} y1={yRow(n) - 50} x2={370} y2={yRow(n) - 50} stroke="#2A3A5A" strokeWidth={5} /><text x={360} y={yRow(n) + 10} textAnchor="end" fontFamily="Segoe Print, Comic Sans MS, Arial" fontSize={tam(total, 54)} fill="#2A3A5A">{total}</text></g>}
        {/* pluma: la punta queda debajo del renglón y el brazo sale hacia abajo a la derecha, fuera del texto */}
        <g transform={`translate(${px + Math.sin(k * 7) * 12} ${py})`}>
          <path d="M 0 0 L 90 160" stroke={TINTA} strokeWidth={18} strokeLinecap="round" /><path d="M 0 0 L 90 160" stroke="#E8C24A" strokeWidth={10} strokeLinecap="round" />
          <ManoGrande x={130} y={150} a={-30} manga={manga} s={0.8} />
        </g>
      </g>
    </g>
  );
};
/** Firma: papel, pluma y mano que tiembla */
export const Firma: React.FC<{ k: number; manga?: string }> = ({ k, manga = "#3D6A9E" }) => (
  <g>
    <FondoDetalle col="#C3CDD3" mesa="#E9E5DC" />
    <g transform="translate(900 600) rotate(-6)">
      <rect x={-380} y={-300} width={760} height={560} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} />
      <text x={0} y={-220} textAnchor="middle" fontFamily={F} fontSize={44} fill="#2E2E2E">FINIQUITO</text>
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-320} y={-160 + i * 50} width={i % 2 ? 560 : 640} height={14} fill="#C9CCD0" />)}
      <line x1={-300} y1={190} x2={300} y2={190} stroke="#2E2E2E" strokeWidth={4} />
      <path d={`M -260 180 ${Array.from({ length: Math.floor(cl((k - 1.2) / 1.5) * 14) }, (_, i) => `q 20 ${i % 2 ? -40 : 30} 40 ${(i % 3) - 1} `).join("")}`} stroke="#1A3A8A" strokeWidth={5} fill="none" />
      <g transform={`translate(${-240 + cl((k - 1.2) / 1.5) * 560 + Math.sin(k * 40) * 2} ${150 + Math.sin(k * 33) * 3})`}>
        <path d="M 0 30 L 120 -180" stroke={TINTA} strokeWidth={22} strokeLinecap="round" /><path d="M 0 30 L 120 -180" stroke="#2E2E2E" strokeWidth={13} strokeLinecap="round" />
        <ManoGrande x={150} y={-150} a={-145} manga={manga} s={0.85} />
      </g>
    </g>
  </g>
);
/** Billetes y monedas en la mesa */
export const Billetes: React.FC<{ k: number }> = ({ k }) => (
  <g>
    <FondoDetalle col="#BFB49C" mesa="#C0463A" />
    <g transform="translate(960 640)">
      {Array.from({ length: 9 }, (_, i) => {
        const vis = cl((k - i * 0.25) / 0.3);
        return <g key={i} opacity={vis} transform={`translate(${-300 + (i % 3) * 220 + rnd(i) * 40} ${-200 + Math.floor(i / 3) * 150 - (1 - vis) * 60}) rotate(${rnd(i + 3) * 30 - 15})`}>
          <rect x={-110} y={-55} width={220} height={110} rx={8} fill={i % 2 ? "#8EB0D0" : "#D99A8E"} stroke={TINTA} strokeWidth={5} />
          <circle cx={0} cy={0} r={32} fill="none" stroke={TINTA} strokeWidth={4} opacity={0.6} />
          <text x={-90} y={-20} fontFamily={F} fontSize={28} fill="#2E2E2E">{i % 2 ? 200 : 100}</text>
        </g>;
      })}
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-500 + rnd(i + 9) * 1000} cy={180 + rnd(i + 4) * 120} r={30} fill="#D9B04A" stroke={TINTA} strokeWidth={4} opacity={cl((k - 1 - i * 0.1) / 0.3)} />)}
    </g>
  </g>
);
/** Gafete en la palma de la mano */
export const Gafete: React.FC<{ k: number }> = ({ k }) => (
  <g>
    <FondoDetalle col="#9C9A92" mesa="#7C7A72" />
    <g transform={`translate(960 ${600 - Math.min(k, 1) * 40})`}>
      <ManoGrande x={0} y={260} manga="#3D6A9E" s={1.6} />
      <g transform={`rotate(${-8 + Math.sin(k) * 2})`}>
        <rect x={-170} y={-260} width={340} height={440} rx={20} fill="#F4F1E4" stroke={TINTA} strokeWidth={7} />
        <rect x={-170} y={-260} width={340} height={90} rx={20} fill="#3D6A9E" />
        <text x={0} y={-200} textAnchor="middle" fontFamily={F} fontSize={40} fill="#F4F1E4">PLANTA NORTE</text>
        <circle cx={0} cy={-60} r={70} fill="#FBFAF6" stroke={TINTA} strokeWidth={5} />
        <path d="M -70 -80 C -76 -150 76 -150 70 -80 L 60 -100 L 30 -96 L 0 -106 L -30 -96 L -60 -100 Z" fill="#C9C6BE" stroke={TINTA} strokeWidth={4} />
        <circle cx={-22} cy={-58} r={6} fill={TINTA} /><circle cx={22} cy={-58} r={6} fill={TINTA} />
        <text x={0} y={70} textAnchor="middle" fontFamily={F} fontSize={44} fill="#2E2E2E">RAMÓN</text>
        <text x={0} y={130} textAnchor="middle" fontFamily={F} fontSize={30} fill="#5A5A5A">LÍNEA 2 · 22 AÑOS</text>
      </g>
    </g>
  </g>
);
/** Lonchera abierta con tacos de frijoles */
export const Lonchera: React.FC<{ k: number }> = ({ k }) => (
  <g>
    <FondoDetalle col="#AFC8D8" mesa="#B5653E" />
    <g transform="translate(960 640) scale(1.5)">
      <rect x={-330} y={-180} width={660} height={240} rx={30} fill="#3D6A9E" stroke={TINTA} strokeWidth={7} />
      <g transform={`rotate(${-mx(0, 70, cl(k / 0.8))} -330 -180)`}><rect x={-330} y={-200} width={660} height={60} rx={20} fill="#2F5580" stroke={TINTA} strokeWidth={6} /></g>
      <rect x={-300} y={-160} width={600} height={190} rx={16} fill="#E9E1D0" />
      {[-160, 0, 160].map((xx) => <g key={xx}><path d={`M ${xx - 70} -60 Q ${xx} -150 ${xx + 70} -60 Z`} fill="#F2E6C4" stroke={TINTA} strokeWidth={5} /><path d={`M ${xx - 50} -70 Q ${xx} -120 ${xx + 50} -70`} stroke="#6A3A2A" strokeWidth={14} fill="none" /></g>)}
      <rect x={140} y={-20} width={130} height={40} rx={6} fill="#F4F1EA" stroke={TINTA} strokeWidth={3} transform="rotate(-6 200 0)" />
      <text x={150} y={10} fontFamily="Segoe Print, Comic Sans MS, Arial" fontSize={26} fill="#B8433A" transform="rotate(-6 200 0)">ánimo ♥</text>
    </g>
  </g>
);
