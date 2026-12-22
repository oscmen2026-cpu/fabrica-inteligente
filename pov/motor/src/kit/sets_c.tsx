// Escenarios del ep. 05+ (estilo caricatura limpia con contorno grueso, brillos y sombreado en dos tonos).
import React from "react";
import { TINTA, cl } from "./cabezon";
import { Manchas } from "./sets_a";
import { Pared, Piso, Letrero, Lampara, Lluvia, Arbol, FondoDetalle } from "./sets_b";

const F = "Segoe UI Black, Arial Black, Arial";
const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 3.1) * 43758.5453; return v - Math.floor(v); };

// ---------------- CARRO (de lado, con volumen, brillos y defensas) ----------------
export const Carro: React.FC<{ x: number; y: number; s?: number; col?: string; flip?: boolean; cofre?: number; humo?: number; t?: number; mov?: boolean; luces?: boolean; letrero?: boolean }> = ({ x, y, s = 1, col = "#D9412E", flip, cofre = 0, humo = 0, t = 0, mov, luces, letrero }) => (
  <g transform={`translate(${x} ${y + (mov ? Math.sin(t * 22) * 1.5 : 0)}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={6} rx={315} ry={18} fill="rgba(20,15,10,0.28)" />
    {/* carrocería */}
    <path d="M -300 -40 L -300 -120 Q -290 -150 -230 -156 L -150 -160 L -90 -240 L 110 -240 L 180 -160 L 280 -150 Q 310 -140 310 -90 L 310 -40 Z" fill={col} stroke={TINTA} strokeWidth={7} strokeLinejoin="round" />
    {/* sombra baja y brillo superior en carrocería */}
    <path d="M -296 -74 L 306 -74 L 306 -44 L -296 -44 Z" fill="#000000" opacity={0.14} />
    <path d="M -82 -232 L 102 -232 L 164 -168 L -132 -168 Z" fill="#FFFFFF" opacity={0.12} />
    {/* ventanas con reflejo */}
    <path d="M -80 -228 L 100 -228 L 160 -164 L -130 -164 Z" fill="#9ED4F2" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -45 -224 L -15 -224 L -45 -168 L -75 -168 Z M 45 -224 L 68 -224 L 38 -168 L 15 -168 Z" fill="#FFFFFF" opacity={0.35} />
    <line x1={10} y1={-228} x2={10} y2={-164} stroke={TINTA} strokeWidth={6} />
    <line x1={10} y1={-160} x2={10} y2={-50} stroke={TINTA} strokeWidth={4.5} opacity={0.65} />
    {/* manijas y defensas */}
    <rect x={-50} y={-140} width={32} height={9} rx={4} fill="#2E2E2E" stroke={TINTA} strokeWidth={2} />
    <rect x={60} y={-140} width={32} height={9} rx={4} fill="#2E2E2E" stroke={TINTA} strokeWidth={2} />
    <rect x={-314} y={-68} width={36} height={24} rx={8} fill="#4A4E58" stroke={TINTA} strokeWidth={5} />
    <rect x={282} y={-68} width={36} height={24} rx={8} fill="#4A4E58" stroke={TINTA} strokeWidth={5} />
    {letrero && <g><rect x={-120} y={-130} width={250} height={70} rx={8} fill="#F4EFE4" stroke={TINTA} strokeWidth={4.5} /><text x={5} y={-102} textAnchor="middle" fontFamily="Segoe Print, Comic Sans MS, Arial" fontSize={24} fill="#D9412E" transform={flip ? "scale(-1 1) translate(-10 0)" : undefined}>Taller Pérez e Hijo</text><text x={5} y={-74} textAnchor="middle" fontFamily="Segoe Print, Comic Sans MS, Arial" fontSize={18} fill="#2F5E9E" transform={flip ? "scale(-1 1) translate(-10 0)" : undefined}>Vamos a donde estés</text></g>}
    {/* cofre */}
    <g transform={`rotate(${-cofre * 48} 180 -160)`}><path d="M 180 -160 L 280 -150 Q 300 -146 304 -132 L 186 -140 Z" fill={col} stroke={TINTA} strokeWidth={6} /></g>
    {cofre > 0.3 && <g><rect x={190} y={-140} width={100} height={60} fill="#4A4A4A" stroke={TINTA} strokeWidth={4.5} /><circle cx={225} cy={-110} r={16} fill="#8A8A8A" stroke={TINTA} strokeWidth={3.5} /><rect x={250} y={-130} width={30} height={40} fill="#C0463A" stroke={TINTA} strokeWidth={3.5} /></g>}
    {humo > 0 && [0, 1, 2, 3].map((i) => { const k = (t * 0.6 + i / 4) % 1; return <circle key={i} cx={250 + Math.sin(t * 2 + i) * 20} cy={-170 - k * 220} r={30 + k * 60} fill="#E9E9E9" opacity={humo * 0.6 * (1 - k)} />; })}
    {luces && <path d="M 305 -110 L 700 -170 L 700 -30 Z" fill="#FFF3B0" opacity={0.35} />}
    <rect x={294} y={-120} width={18} height={24} rx={5} fill="#FFF3B0" stroke={TINTA} strokeWidth={4} />
    <rect x={-308} y={-114} width={14} height={22} rx={4} fill="#E84A3A" stroke={TINTA} strokeWidth={4} />
    {[-190, 200].map((wx) => (
      <g key={wx} transform={`translate(${wx} -40) rotate(${mov ? t * 500 : 0})`}>
        <circle r={55} fill="#232323" stroke={TINTA} strokeWidth={6.5} />
        <circle r={30} fill="#D2D6DC" stroke={TINTA} strokeWidth={4.5} />
        <circle r={11} fill="#6A6E76" stroke={TINTA} strokeWidth={3} />
        <line x1={-26} y1={0} x2={26} y2={0} stroke="#6A6E76" strokeWidth={6} /><line x1={0} y1={-26} x2={0} y2={26} stroke="#6A6E76" strokeWidth={6} />
      </g>
    ))}
  </g>
);

// ---------------- CALL CENTER ----------------
export const Cubiculo: React.FC<{ x: number; y: number; t: number; i?: number }> = ({ x, y, t, i = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-170} y={-420} width={18} height={420} fill="#7A8CA8" stroke={TINTA} strokeWidth={5} />
    <rect x={-170} y={-420} width={340} height={22} fill="#9AB0CC" stroke={TINTA} strokeWidth={5} />
    <rect x={-160} y={-200} width={330} height={26} fill="#E6E0D2" stroke={TINTA} strokeWidth={5.5} />
    <rect x={-160} y={-182} width={330} height={8} fill="#000000" opacity={0.12} />
    <rect x={-40} y={-330} width={150} height={110} rx={8} fill="#2E2E2E" stroke={TINTA} strokeWidth={5.5} />
    <rect x={-30} y={-320} width={130} height={86} rx={3} fill={i % 2 ? "#7FB2E0" : "#9AD0A8"} />
    {[0, 1, 2].map((k) => <rect key={k} x={-20} y={-310 + k * 22} width={40 + ((Math.floor(t * 2) + k + i) % 4) * 18} height={8} rx={3} fill="#FFFFFF" opacity={0.85} />)}
    <rect x={25} y={-220} width={20} height={20} fill="#3A3A3A" stroke={TINTA} strokeWidth={3} />
    <rect x={-120} y={-215} width={70} height={14} rx={3} fill="#4A4A4A" stroke={TINTA} strokeWidth={3} />
    <rect x={95} y={-330} width={60} height={44} rx={3} fill="#F2C230" stroke={TINTA} strokeWidth={3.5} transform="rotate(6 125 -308)" />
  </g>
);
export const CallCenter: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Pared col="#B8CBE0" man="#7E96B4" seed={12} />
    <Letrero x={960} y={110} w={760} h={90} txt="CRÉDITOS FÁCILES · COBRANZA" bg="#2F5E9E" fs={44} />
    <g transform="translate(1650 230)"><circle r={60} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} /><line x1={0} y1={0} x2={0} y2={-42} stroke={TINTA} strokeWidth={6} transform={`rotate(${t * 6})`} /><line x1={0} y1={0} x2={30} y2={0} stroke={TINTA} strokeWidth={7} transform={`rotate(${t * 0.5})`} /></g>
    <Letrero x={300} y={250} w={330} h={120} txt={"META DEL DÍA\n200 LLAMADAS"} bg="#D9412E" fs={32} />
    {[200, 700, 1200, 1700].map((xx) => <Lampara key={xx} x={xx} y={-20} col="#E8F2FF" />)}
    <Piso col="#8E9AB0" linea="#6E7A90" y={930} tablas />
  </g>
);

// ---------------- ESTACIONAMIENTO ----------------
export const Estacionamiento: React.FC<{ t: number; tarde?: boolean }> = ({ t, tarde }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill={tarde ? "#F2B880" : "#8EC5EC"} />
    <rect x={-600} y={300} width={3200} height={500} fill={tarde ? "#F5D2A8" : "#BFE0F4"} opacity={0.6} />
    <g transform="translate(260 250)">
      <rect x={0} y={0} width={900} height={560} fill="#D8DEE6" stroke={TINTA} strokeWidth={7} />
      <rect x={0} y={0} width={900} height={24} fill="#AEB8C4" stroke={TINTA} strokeWidth={5} />
      {Array.from({ length: 4 }, (_, r) => Array.from({ length: 7 }, (_, c) => (
        <g key={`${r}-${c}`}>
          <rect x={30 + c * 125} y={36 + r * 128} width={95} height={90} rx={4} fill="#6FA8D6" stroke={TINTA} strokeWidth={4.5} />
          <path d={`M ${40 + c * 125} ${42 + r * 128} L ${65 + c * 125} ${42 + r * 128} L ${40 + c * 125} ${85 + r * 128} Z`} fill="#FFFFFF" opacity={0.28} />
        </g>
      )))}
      <Letrero x={450} y={-40} w={560} h={70} txt="CRÉDITOS FÁCILES" bg="#2F5E9E" fs={40} />
    </g>
    <Arbol x={1400} y={820} s={0.9} t={t} col="#4FA35A" />
    <Arbol x={1750} y={820} s={1} t={t + 1} col="#4FA35A" />
    <rect x={-600} y={800} width={3200} height={600} fill="#6E7078" />
    {Array.from({ length: 12 }, (_, i) => <line key={i} x1={-300 + i * 260} y1={830} x2={-340 + i * 260} y2={1080} stroke="#F4F1EA" strokeWidth={8} />)}
  </g>
);

// ---------------- COLONIA (calle de casas con detalle, toldos, sombras y nubes) ----------------
export const Colonia: React.FC<{ t: number; hora?: "manana" | "dia" | "tarde" | "noche" }> = ({ t, hora = "dia" }) => {
  const cielo = { manana: ["#F7B98A", "#FDE7C8"], dia: ["#6EC0F2", "#D8EEFA"], tarde: ["#F09A5A", "#F8D8A0"], noche: ["#1C2A4A", "#3A4A70"] }[hora];
  const casas = [
    { c: "#F2C230", toldo: "#D9412E" },
    { c: "#E07A5A", toldo: "#2F5E9E" },
    { c: "#7FC1A8", toldo: "#E8A030" },
    { c: "#E89AB0", toldo: "#3F8A5A" },
    { c: "#9AB8E8", toldo: "#D9412E" },
    { c: "#F2A23A", toldo: "#2F5E9E" },
  ];
  return (
    <g>
      <defs><linearGradient id={`col${hora}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={cielo[0]} /><stop offset="1" stopColor={cielo[1]} /></linearGradient></defs>
      <rect x={-600} y={-400} width={3200} height={1400} fill={`url(#col${hora})`} />
      {/* nubes suaves */}
      {hora !== "noche" && [100, 780, 1480].map((cx, i) => (
        <g key={i} transform={`translate(${cx + Math.sin(t * 0.2 + i) * 18} ${120 + (i % 2) * 55})`} opacity={0.75}>
          <ellipse cx={0} cy={0} rx={90} ry={32} fill="#FFFFFF" />
          <circle cx={-35} cy={-16} r={34} fill="#FFFFFF" />
          <circle cx={25} cy={-20} r={40} fill="#FFFFFF" />
        </g>
      ))}
      {casas.map(({ c, toldo }, i) => {
        const h = 460 - (i % 2) * 30;
        return (
          <g key={i} transform={`translate(${-300 + i * 420} ${380 + (i % 2) * 30})`}>
            {/* fachada + sombra lateral */}
            <rect x={0} y={0} width={380} height={h} fill={c} stroke={TINTA} strokeWidth={6.5} />
            <rect x={346} y={3} width={31} height={h - 6} fill="#000000" opacity={0.1} />
            {/* zoclo abajo */}
            <rect x={3} y={h - 46} width={374} height={43} fill="#000000" opacity={0.12} />
            {/* cornisa / techo */}
            <rect x={-14} y={-24} width={408} height={30} rx={4} fill="#F2EBDC" stroke={TINTA} strokeWidth={6} />
            <rect x={-10} y={-2} width={400} height={8} fill="#000000" opacity={0.12} />
            {/* ventana con marco, cruz y brillo */}
            <g transform="translate(40 72)">
              <rect x={0} y={0} width={118} height={110} rx={4} fill={hora === "noche" ? "#F8E08A" : "#A9DCF5"} stroke={TINTA} strokeWidth={5.5} />
              {hora !== "noche" && <path d="M 10 8 L 42 8 L 10 64 Z" fill="#FFFFFF" opacity={0.4} />}
              <line x1={59} y1={0} x2={59} y2={110} stroke={TINTA} strokeWidth={4.5} />
              <line x1={0} y1={55} x2={118} y2={55} stroke={TINTA} strokeWidth={4.5} />
              <rect x={-10} y={108} width={138} height={16} rx={4} fill="#F2EBDC" stroke={TINTA} strokeWidth={4.5} />
            </g>
            {/* toldo en casas pares */}
            {i % 2 === 0 && (
              <path d="M 28 66 L 170 66 L 182 94 L 16 94 Z" fill={toldo} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
            )}
            {/* puerta con tablero y chapa */}
            <g transform={`translate(216 ${h - 240})`}>
              <rect x={0} y={0} width={118} height={240} rx={4} fill="#8C5A3A" stroke={TINTA} strokeWidth={5.5} />
              <rect x={16} y={18} width={86} height={84} rx={3} fill="#76492D" stroke={TINTA} strokeWidth={3.5} />
              <rect x={16} y={120} width={86} height={96} rx={3} fill="#76492D" stroke={TINTA} strokeWidth={3.5} />
              <circle cx={96} cy={126} r={7} fill="#F2C230" stroke={TINTA} strokeWidth={3} />
            </g>
            {/* maceta junto a la puerta */}
            {i % 2 === 1 && (
              <g transform={`translate(178 ${h})`}>
                <path d="M -22 0 L -28 -42 L 28 -42 L 22 0 Z" fill="#C45A3A" stroke={TINTA} strokeWidth={4.5} />
                <circle cx={0} cy={-62} r={28} fill="#4FA35A" stroke={TINTA} strokeWidth={4.5} />
                <circle cx={-16} cy={-50} r={18} fill="#5EB868" stroke={TINTA} strokeWidth={4} />
              </g>
            )}
          </g>
        );
      })}
      {/* banqueta con borde y sombra */}
      <rect x={-600} y={840} width={3200} height={74} fill="#D4CBB8" stroke={TINTA} strokeWidth={5} />
      <rect x={-600} y={914} width={3200} height={22} fill="#ACA390" stroke={TINTA} strokeWidth={5} />
      {/* asfalto */}
      <rect x={-600} y={936} width={3200} height={500} fill="#5C5E66" />
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-500 + i * 320} y={1004} width={160} height={16} rx={4} fill="#F2C230" stroke={TINTA} strokeWidth={3} />)}
      {hora === "noche" && <rect x={-600} y={-400} width={3200} height={1400} fill="#0A1430" opacity={0.25} />}
    </g>
  );
};

// ---------------- CARRETERA DE NOCHE CON LLUVIA ----------------
export const Carretera: React.FC<{ t: number; lluvia?: number }> = ({ t, lluvia = 1 }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#16203A" />
    <path d="M -600 620 L -100 520 L 400 580 L 1000 500 L 1600 560 L 2600 520 L 2600 760 L -600 760 Z" fill="#22304E" />
    {Math.sin(t * 1.7) > 0.97 && <rect x={-600} y={-400} width={3200} height={1400} fill="#DDE6FF" opacity={0.35} />}
    <rect x={-600} y={760} width={3200} height={700} fill="#2A2C34" />
    {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-500 + i * 340} y={900} width={180} height={14} rx={4} fill="#F2E28A" opacity={0.85} />)}
    {/* barandal */}
    <rect x={-600} y={720} width={3200} height={16} fill="#9AA0A8" stroke={TINTA} strokeWidth={4} />
    {Array.from({ length: 22 }, (_, i) => <rect key={i} x={-560 + i * 150} y={720} width={10} height={60} fill="#9AA0A8" stroke={TINTA} strokeWidth={2.5} />)}
    <g transform="translate(1500 760)"><rect x={-6} y={-260} width={12} height={260} fill="#9AA0A8" stroke={TINTA} strokeWidth={3} /><Letrero x={0} y={-290} w={150} h={70} txt="KM 22" bg="#2F8A4A" fs={34} /></g>
    {/* charcos que brillan */}
    {[0, 1, 2].map((i) => <ellipse key={i} cx={200 + i * 600} cy={1010} rx={150} ry={18} fill="#5A6A9A" opacity={0.5 + 0.2 * Math.sin(t * 3 + i)} />)}
    <Lluvia t={t} k={lluvia} />
  </g>
);

// ---------------- TALLER DEL PAPÁ / TIENDA DE CELULARES ----------------
export const Taller: React.FC<{ t: number; celulares?: boolean }> = ({ celulares }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill={celulares ? "#1C2A4A" : "#F7C98A"} />
    <g transform="translate(460 230)">
      <rect x={0} y={0} width={1000} height={700} fill={celulares ? "#3A4A70" : "#E9D2A8"} stroke={TINTA} strokeWidth={7} />
      <rect x={0} y={0} width={1000} height={26} fill="#000000" opacity={0.12} />
      {celulares ? (
        <g><Letrero x={500} y={70} w={700} h={100} txt="CELULARES Y ACCESORIOS" bg="#E83A8A" fs={46} />
          <rect x={120} y={180} width={760} height={520} fill="#8ED0F4" stroke={TINTA} strokeWidth={6} />
          <path d="M 140 195 L 260 195 L 140 420 Z" fill="#FFFFFF" opacity={0.28} />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={160 + (i % 6) * 120} y={240 + Math.floor(i / 6) * 180} width={60} height={110} rx={10} fill="#2E2E2E" stroke={TINTA} strokeWidth={4.5} />)}</g>
      ) : (
        <g><Letrero x={500} y={70} w={640} h={100} txt="TALLER PÉREZ" bg="#D9412E" fs={54} />
          <rect x={120} y={180} width={760} height={520} fill="#5A5A5A" stroke={TINTA} strokeWidth={6.5} />
          {Array.from({ length: 10 }, (_, i) => <line key={i} x1={120} y1={210 + i * 50} x2={880} y2={210 + i * 50} stroke="#424242" strokeWidth={6} />)}
          <g transform="translate(200 640)"><rect x={0} y={-90} width={140} height={90} rx={6} fill="#C0463A" stroke={TINTA} strokeWidth={5.5} />{[0, 1, 2].map((i) => <rect key={i} x={10 + i * 42} y={-120} width={14} height={34} fill="#9AA0A8" stroke={TINTA} strokeWidth={3.5} />)}</g></g>
      )}
    </g>
    <rect x={-600} y={930} width={3200} height={500} fill="#7C7870" stroke={TINTA} strokeWidth={5} />
  </g>
);

// ---------------- DETALLES ----------------
/** Celular con llamada entrante */
export const Llamada: React.FC<{ k: number; quien: string; manga?: string; noche?: boolean }> = ({ k, quien, manga = "#2F5E9E", noche }) => (
  <g>
    <FondoDetalle col={noche ? "#2A3350" : "#E8C9A0"} mesa={noche ? "#3A3A44" : "#8C6A48"} />
    <g transform={`translate(960 560) rotate(${Math.sin(k * 30) * (Math.sin(k * 5) > 0 ? 3 : 0)})`}>
      <path d="M 60 330 L 60 830" stroke={TINTA} strokeWidth={130} strokeLinecap="round" /><path d="M 60 330 L 60 830" stroke={manga} strokeWidth={118} strokeLinecap="round" />
      <rect x={-230} y={-440} width={460} height={860} rx={50} fill="#2A2A2A" stroke={TINTA} strokeWidth={8} />
      <rect x={-205} y={-405} width={410} height={790} rx={24} fill="#2F4E7A" />
      <circle cx={0} cy={-200} r={90} fill="#9AB0CC" stroke="#E9E9E9" strokeWidth={6} />
      <text x={0} y={-60} textAnchor="middle" fontFamily={F} fontSize={44} fill="#FFFFFF">{quien}</text>
      <text x={0} y={-10} textAnchor="middle" fontFamily="Segoe UI, Arial" fontSize={30} fill="#CFE0F4">llamando…</text>
      {[0, 1, 2].map((i) => <circle key={i} cx={0} cy={-200} r={90 + ((k * 80 + i * 40) % 120)} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={1 - ((k * 80 + i * 40) % 120) / 120} />)}
      <circle cx={-110} cy={260} r={56} fill="#E84A3A" stroke={TINTA} strokeWidth={4} /><circle cx={110} cy={260} r={56 + Math.sin(k * 10) * 6} fill="#3FC06A" stroke={TINTA} strokeWidth={4} />
      <circle cx={0} cy={470} r={95} fill="#F2CEAA" stroke={TINTA} strokeWidth={7} />
    </g>
  </g>
);
/** Servilleta con el plan */
export const Servilleta: React.FC<{ k: number }> = ({ k }) => (
  <g>
    <FondoDetalle col="#F2C98A" mesa="#D9412E" />
    <g transform="translate(960 560) rotate(-5)">
      <rect x={-380} y={-360} width={760} height={680} fill="#FBFAF4" stroke={TINTA} strokeWidth={6.5} />
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={-380} y1={-300 + i * 85} x2={380} y2={-300 + i * 85} stroke="#EDE6D6" strokeWidth={6} />)}
      {[["NO local (renta = muy cara)", "#D9412E"], ["SÍ: voy a donde esté el carro", "#2F8A4A"], ["Herramienta de papá", "#2F5E9E"], ["Gato hidráulico + celular", "#2F5E9E"]].map(([txt, c], i) => {
        const v = cl((k - 0.3 - i * 0.7) / 0.4);
        return <text key={i} x={-330} y={-230 + i * 150} fontFamily="Segoe Print, Comic Sans MS, Arial" fontSize={44} fill={c} opacity={v}>{txt}</text>;
      })}
      <path d={`M -340 -260 L ${-340 + cl((k - 0.3) / 0.6) * 600} -260`} stroke="#D9412E" strokeWidth={6} opacity={0.8} />
    </g>
  </g>
);
/** Puerta del carro pintada al final */
export const PuertaPintada: React.FC<{ k: number }> = ({ k }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#D9412E" />
    <Manchas seed={7} col="#8A1E12" w={1920} h={1080} />
    <rect x={160} y={180} width={1600} height={720} rx={40} fill="none" stroke={TINTA} strokeWidth={12} />
    <rect x={1500} y={480} width={140} height={34} rx={12} fill="#2E2E2E" />
    <g opacity={cl(k / 1.2)}>
      <text x={960} y={470} textAnchor="middle" fontFamily="Segoe Print, Comic Sans MS, Arial" fontSize={130} fill="#F4EFE4" stroke={TINTA} strokeWidth={8} paintOrder="stroke">Taller Pérez e Hijo</text>
      <text x={960} y={640} textAnchor="middle" fontFamily="Segoe Print, Comic Sans MS, Arial" fontSize={80} fill="#F2C230" stroke={TINTA} strokeWidth={6} paintOrder="stroke">Vamos a donde estés</text>
    </g>
    <g transform={`translate(${mx2(1700, 1300, k)} ${700 - Math.sin(k * 6) * 20}) rotate(-30)`}>
      <rect x={-14} y={-160} width={28} height={160} fill="#8C5A3A" stroke={TINTA} strokeWidth={5} /><rect x={-24} y={-210} width={48} height={60} fill="#F4EFE4" stroke={TINTA} strokeWidth={5} />
    </g>
  </g>
);
const mx2 = (a: number, b: number, k: number) => a + (b - a) * cl(k / 3);
/** Mensaje del papá */
export const MensajePapa: React.FC<{ k: number }> = ({ k }) => (
  <g>
    <FondoDetalle col="#2A3350" mesa="#3A3A44" />
    <g transform="translate(960 560)">
      <rect x={-230} y={-440} width={460} height={860} rx={50} fill="#2A2A2A" stroke={TINTA} strokeWidth={8} />
      <rect x={-205} y={-405} width={410} height={790} rx={24} fill="#ECE5DA" />
      <rect x={-205} y={-405} width={410} height={100} rx={24} fill="#3E7A5E" />
      <text x={-150} y={-340} fontFamily={F} fontSize={34} fill="#FFFFFF">Papá</text>
      <g opacity={cl((k - 0.6) / 0.3)} transform={`translate(0 ${(1 - cl((k - 0.6) / 0.3)) * 20})`}>
        <rect x={-180} y={-200} width={300} height={90} rx={20} fill="#FFFFFF" stroke="#B9B2A4" strokeWidth={2} />
        <text x={-160} y={-142} fontFamily="Segoe UI, Arial" fontWeight={700} fontSize={40} fill="#2A2A2A">Orgulloso.</text>
      </g>
    </g>
  </g>
);
export const rndX = rnd;