// Foto de muestra (no sale en los videos): estilo «escape con peligro que sube».
// Una torre de cuevas vista de corte: abajo el personaje con el agua subiendo, arriba la salida con el cofre.
// Las 3 respuestas son 3 caminos dentro de la escena (puerta, escalera, cuerda) con su burbujita A/B/C.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Tono } from "./kit/tono";
import { aspectoPara } from "./kit/aspecto";
import { C, FONT_BIG } from "./kit/util";

const INK = C.ink;
export const X0 = 150, X1 = 930, W = X1 - X0; // la torre: alta y angosta

const txt = (size: number, color = "#FFFFFF", trazo = 8): React.CSSProperties => ({
  fontFamily: FONT_BIG, fontSize: size, color, WebkitTextStroke: `${trazo}px ${INK}`, paintOrder: "stroke fill", lineHeight: 1.02, textAlign: "center",
});

/** un cuarto de la cueva con pared del fondo, piedras y piso */
export const Cuarto: React.FC<{ y: number; h: number; fondo: string; fondo2: string }> = ({ y, h, fondo, fondo2 }) => (
  <g>
    <rect x={X0} y={y} width={W} height={h} rx={34} fill={fondo} stroke={INK} strokeWidth={10} />
    {[[0.12, 0.28, 50], [0.38, 0.6, 40], [0.66, 0.3, 46], [0.86, 0.66, 36], [0.24, 0.78, 30], [0.55, 0.18, 28]].map(([fx, fy, r], i) => (
      <ellipse key={i} cx={X0 + W * fx} cy={y + h * fy} rx={r} ry={r * 0.66} fill={fondo2} />
    ))}
    <rect x={X0} y={y + h - 30} width={W} height={30} fill="#9A6234" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 9 }, (_, i) => <line key={i} x1={X0 + 40 + i * 88} y1={y + h - 30} x2={X0 + 60 + i * 88} y2={y + h} stroke="#6E4422" strokeWidth={5} />)}
  </g>
);

/** antorcha en la pared con su luz naranja */
export const Antorcha: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <circle cx={x} cy={y - 30} r={190} fill="url(#luzNaranja)" />
    <rect x={x - 9} y={y - 10} width={18} height={70} rx={6} fill={C.woodDark} stroke={INK} strokeWidth={5} />
    <path d={`M ${x - 22} ${y - 8} L ${x + 22} ${y - 8} L ${x + 14} ${y + 8} L ${x - 14} ${y + 8} Z`} fill="#6B6B78" stroke={INK} strokeWidth={5} />
    <path d={`M ${x} ${y - 80} Q ${x + 30} ${y - 40} ${x + 18} ${y - 12} Q ${x} ${y} ${x - 18} ${y - 12} Q ${x - 30} ${y - 40} ${x} ${y - 80} Z`} fill="#FF8A1E" stroke={INK} strokeWidth={5} />
    <path d={`M ${x} ${y - 52} Q ${x + 14} ${y - 30} ${x + 8} ${y - 16} Q ${x} ${y - 10} ${x - 8} ${y - 16} Q ${x - 14} ${y - 30} ${x} ${y - 52} Z`} fill="#FFE32E" />
  </g>
);

/** cristal que brilla */
export const Cristal: React.FC<{ x: number; y: number; s?: number; color: string; rot?: number }> = ({ x, y, s = 1, color, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <circle r={80} fill={color} opacity={0.45} />
    <path d="M -28 30 L -36 -20 L -10 -70 L 14 -20 L 6 30 Z" fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 6 30 L 14 -20 L 36 -46 L 44 0 L 30 30 Z" fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={0.85} />
    <path d="M -24 -12 L -12 -50" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
  </g>
);

/** burbujita con la letra y, abajo, la respuesta en chiquito */
const Opcion: React.FC<{ x: number; y: number; letra: string; color: string; texto: string }> = ({ x, y, letra, color, texto }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={50} fill="#FFFFFF" opacity={0.25} />
    <circle r={40} fill={color} stroke={INK} strokeWidth={7} />
    <text y={17} textAnchor="middle" fontFamily={FONT_BIG} fontSize={50} fill="#FFFFFF" stroke={INK} strokeWidth={6} paintOrder="stroke">{letra}</text>
    <rect x={-78} y={48} width={156} height={44} rx={22} fill="#FFFDF7" stroke={INK} strokeWidth={6} />
    <text y={80} textAnchor="middle" fontFamily={FONT_BIG} fontSize={30} fill={INK}>{texto}</text>
  </g>
);

/** pez con dientes saltando del agua */
export const Piranha: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M 70 0 L 120 -40 L 112 0 L 120 40 Z" fill="#7A3FA8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -90 0 Q -70 -70 20 -60 Q 90 -40 80 0 Q 90 40 20 60 Q -70 70 -90 0 Z" fill="#B66BFF" stroke={INK} strokeWidth={8} />
    <path d="M -30 -58 L -10 -96 L 20 -60 Z" fill="#7A3FA8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -92 0 L -40 -14 L -40 26 Z" fill="#5A1E22" stroke={INK} strokeWidth={6} />
    <path d="M -88 -4 L -78 8 L -70 -6 L -60 8 L -52 -8 L -44 6" stroke="#FFFFFF" strokeWidth={7} fill="none" strokeLinejoin="round" />
    <path d="M -86 6 L -76 -6 L -66 10 L -56 -4 L -46 12" stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinejoin="round" />
    <circle cx={-34} cy={-24} r={16} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
    <circle cx={-38} cy={-24} r={7} fill={INK} />
    <path d="M -54 -44 L -20 -34" stroke={INK} strokeWidth={7} strokeLinecap="round" />
  </g>
);

export const ola = (y: number, a: number, fase = 0) =>
  `M ${-405 + fase} ${y} ` + Array.from({ length: 14 }, (_, i) => `Q ${-405 + i * 135 + 67 + fase} ${y - a} ${-405 + (i + 1) * 135 + fase} ${y}`).join(" ") + ` L ${-405 + 14 * 135 + fase} ${y + 3000} L ${-405 + fase} ${y + 3000} Z`;

export const Muestra: React.FC = () => {
  const chuy = aspectoPara("Don Chuy", "cueva");
  const AGUA = 1560; // nivel del agua: ya le moja los pies a Chuy
  // cuartos de abajo hacia arriba
  const R1 = { y: 1180, h: 420 }, R2 = { y: 880, h: 250 }, R3 = { y: 580, h: 250 }, R4 = { y: 270, h: 260 };
  return (
    <AbsoluteFill style={{ background: "#3A2466" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="luzNaranja"><stop offset="0" stopColor="#FFC24A" stopOpacity={0.9} /><stop offset="1" stopColor="#FFB347" stopOpacity={0} /></radialGradient>
          <radialGradient id="luzDia"><stop offset="0" stopColor="#FFF3B0" stopOpacity={0.75} /><stop offset="1" stopColor="#FFF3B0" stopOpacity={0} /></radialGradient>
          <radialGradient id="oro"><stop offset="0" stopColor="#FFE32E" stopOpacity={0.8} /><stop offset="1" stopColor="#FFE32E" stopOpacity={0} /></radialGradient>
          <linearGradient id="agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4FE0FF" /><stop offset="1" stopColor="#1F78E8" /></linearGradient>
          <linearGradient id="roca" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3A2466" /><stop offset="0.5" stopColor="#5E3D96" /><stop offset="1" stopColor="#3A2466" /></linearGradient>
        </defs>

        {/* la montaña de roca alrededor de la torre */}
        <rect x={0} y={200} width={1080} height={1720} fill="url(#roca)" />
        {Array.from({ length: 34 }, (_, i) => {
          const x = (i * 263) % 1080, y = 240 + ((i * 397) % 1600), r = 24 + ((i * 17) % 40);
          return <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.6} fill="#4E3180" />;
        })}
        {/* cristales en la roca de afuera */}
        <Cristal x={70} y={760} s={0.9} color="#6FFFF2" rot={-20} />
        <Cristal x={1010} y={1040} s={0.8} color="#F09CFF" rot={18} />
        <Cristal x={80} y={1380} s={0.7} color="#F09CFF" rot={-10} />
        <Cristal x={1000} y={480} s={0.7} color="#6FFFF2" rot={14} />

        {/* ---------- CUARTO 4 (arriba): la salida con el cofre ---------- */}
        <Cuarto y={R4.y} h={R4.h} fondo="#F2B266" fondo2="#E09A50" />
        <rect x={700} y={R4.y + 14} width={200} height={170} rx={20} fill="#9ED8FF" stroke={INK} strokeWidth={9} />
        <path d={`M 700 ${R4.y + 130} Q 800 ${R4.y + 100} 900 ${R4.y + 130} L 900 ${R4.y + 184} L 700 ${R4.y + 184} Z`} fill="#6CC35A" />
        <circle cx={850} cy={R4.y + 56} r={24} fill={C.yellow} />
        <circle cx={760} cy={R4.y + 140} r={260} fill="url(#luzDia)" />
        <g transform={`translate(430 ${R4.y + R4.h - 32})`}>
          <circle cx={0} cy={-60} r={130} fill="url(#oro)" />
          <rect x={-80} y={-70} width={160} height={70} rx={8} fill="#A0612E" stroke={INK} strokeWidth={8} />
          <path d="M -80 -70 Q 0 -150 80 -70 Z" fill="#B8733A" stroke={INK} strokeWidth={8} />
          {[-50, -20, 10, 40].map((x, i) => <circle key={x} cx={x} cy={-78 - (i % 2) * 14} r={16} fill={C.yellow} stroke={INK} strokeWidth={4} />)}
          <rect x={-14} y={-50} width={28} height={30} rx={5} fill={C.yellow} stroke={INK} strokeWidth={5} />
        </g>
        <g transform={`translate(${X0 + 60} ${R4.y + R4.h - 30})`}>{[-1, 1].map((d) => <path key={d} d={`M 0 0 Q ${d * 30} -60 ${d * 50} -80`} stroke="#3E9E4A" strokeWidth={14} fill="none" strokeLinecap="round" />)}</g>
        <Antorcha x={250} y={R4.y + 110} />

        {/* ---------- CUARTO 3: la mina de cristales ---------- */}
        <Cuarto y={R3.y} h={R3.h} fondo="#C48AE6" fondo2="#AE72D4" />
        <Cristal x={300} y={R3.y + R3.h - 60} s={1.1} color="#6FFFF2" />
        <Cristal x={420} y={R3.y + R3.h - 50} s={0.8} color="#F09CFF" rot={12} />
        <Cristal x={780} y={R3.y + R3.h - 58} s={1} color="#F09CFF" rot={-8} />
        <g transform={`translate(600 ${R3.y + R3.h - 40})`}>
          <rect x={-70} y={-60} width={140} height={60} rx={6} fill="#6B6B78" stroke={INK} strokeWidth={7} />
          <circle cx={-40} cy={4} r={16} fill="#3A3A44" stroke={INK} strokeWidth={5} /><circle cx={40} cy={4} r={16} fill="#3A3A44" stroke={INK} strokeWidth={5} />
          {[-40, -10, 22].map((x, i) => <path key={x} d={`M ${x} -60 l 14 -26 l 14 26 z`} fill={i % 2 ? "#F09CFF" : "#6FFFF2"} stroke={INK} strokeWidth={4} />)}
        </g>
        <Antorcha x={860} y={R3.y + 100} />

        {/* ---------- CUARTO 2: murciélagos y telarañas ---------- */}
        <Cuarto y={R2.y} h={R2.h} fondo="#9C7EC4" fondo2="#8A6AB4" />
        {[230, 380, 700, 850].map((x, i) => <path key={x} d={`M ${x - 24} ${R2.y + 4} L ${x} ${R2.y + 70 + (i % 2) * 26} L ${x + 24} ${R2.y + 4} Z`} fill="#C8B2D8" stroke={INK} strokeWidth={6} />)}
        <g stroke="#E8E4F0" strokeWidth={3} fill="none" opacity={0.7}>
          <path d={`M ${X0 + 6} ${R2.y + 6} L ${X0 + 120} ${R2.y + 6} M ${X0 + 6} ${R2.y + 6} L ${X0 + 6} ${R2.y + 120} M ${X0 + 6} ${R2.y + 6} L ${X0 + 90} ${R2.y + 90}`} />
          <path d={`M ${X0 + 50} ${R2.y + 6} Q ${X0 + 40} ${R2.y + 40} ${X0 + 6} ${R2.y + 50} M ${X0 + 96} ${R2.y + 6} Q ${X0 + 76} ${R2.y + 76} ${X0 + 6} ${R2.y + 96}`} />
        </g>
        {[[300, R2.y + 120], [460, R2.y + 90], [800, R2.y + 130]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d="M 0 0 q -40 -30 -76 8 q 30 -6 40 16 q 16 -18 36 -18 q 20 0 36 18 q 10 -22 40 -16 q -36 -38 -76 -8 z" fill="#3A2A48" stroke={INK} strokeWidth={5} />
            <circle cx={-10} cy={2} r={5} fill="#FF3B3B" /><circle cx={10} cy={2} r={5} fill="#FF3B3B" />
          </g>
        ))}
        <Antorcha x={600} y={R2.y + 110} />

        {/* ---------- CUARTO 1 (abajo): Chuy y los 3 caminos ---------- */}
        <Cuarto y={R1.y} h={R1.h} fondo="#E39A5A" fondo2="#CC8246" />
        <Antorcha x={520} y={R1.y + 96} />
        {/* caja flotando */}
        <g transform={`translate(890 ${AGUA - 10}) rotate(-12)`}><rect x={-34} y={-60} width={68} height={70} rx={10} fill="#A0612E" stroke={INK} strokeWidth={6} /><line x1={-34} y1={-40} x2={34} y2={-40} stroke={INK} strokeWidth={5} /><line x1={-34} y1={-10} x2={34} y2={-10} stroke={INK} strokeWidth={5} /></g>
        {/* grieta por donde entra el agua a chorros */}
        <path d={`M ${X1} ${R1.y + 40} L ${X1 - 30} ${R1.y + 80} L ${X1 - 8} ${R1.y + 120}`} stroke={INK} strokeWidth={8} fill="none" />
        <path d={`M ${X1 - 10} ${R1.y + 80} Q ${X1 - 120} ${R1.y + 140} ${X1 - 150} ${AGUA}`} stroke="#6FE6FF" strokeWidth={40} fill="none" />
        <path d={`M ${X1 - 10} ${R1.y + 80} Q ${X1 - 120} ${R1.y + 140} ${X1 - 150} ${AGUA}`} stroke="#FFFFFF" strokeWidth={8} fill="none" strokeDasharray="18 24" opacity={0.8} />
        {/* A: puerta */}
        <g>
          <path d={`M 190 ${R1.y + R1.h - 30} L 190 ${R1.y + 200} Q 190 ${R1.y + 130} 260 ${R1.y + 130} Q 330 ${R1.y + 130} 330 ${R1.y + 200} L 330 ${R1.y + R1.h - 30} Z`} fill={C.wood} stroke={INK} strokeWidth={9} />
          {[225, 260, 295].map((x) => <line key={x} x1={x} y1={R1.y + 145} x2={x} y2={R1.y + R1.h - 34} stroke={C.woodDark} strokeWidth={6} />)}
          <circle cx={312} cy={R1.y + 290} r={11} fill={C.yellow} stroke={INK} strokeWidth={5} />
        </g>
        {/* B: escalera que sube por un hoyo al cuarto 2 */}
        <g>
          <rect x={560} y={R2.y + R2.h - 32} width={140} height={84} fill="#4A2E78" />
          <line x1={580} y1={R2.y + R2.h - 90} x2={588} y2={AGUA + 30} stroke={C.woodDark} strokeWidth={20} />
          <line x1={680} y1={R2.y + R2.h - 90} x2={672} y2={AGUA + 30} stroke={C.woodDark} strokeWidth={20} />
          {Array.from({ length: 9 }, (_, i) => <line key={i} x1={582} y1={R2.y + R2.h - 70 + i * 60} x2={678} y2={R2.y + R2.h - 70 + i * 60} stroke={C.wood} strokeWidth={14} />)}
        </g>
        {/* C: cuerda que cuelga de un hoyo */}
        <g>
          <ellipse cx={830} cy={R1.y + 6} rx={60} ry={20} fill="#4A2E78" stroke={INK} strokeWidth={6} />
          <path d={`M 830 ${R1.y + 6} Q 842 ${R1.y + 200} 826 ${R1.y + 330}`} stroke="#D9B26A" strokeWidth={16} fill="none" />
          <path d={`M 830 ${R1.y + 6} Q 842 ${R1.y + 200} 826 ${R1.y + 330}`} stroke={INK} strokeWidth={4} fill="none" strokeDasharray="10 14" opacity={0.5} />
          <circle cx={826} cy={R1.y + 342} r={16} fill="#D9B26A" stroke={INK} strokeWidth={5} />
        </g>
        {/* las 3 respuestas: una burbujita en cada camino */}
        <Opcion x={260} y={R1.y + 60} letra="A" color="#F2A71B" texto="SATURNO" />
        <Opcion x={630} y={R1.y + 150} letra="B" color={C.blue} texto="JÚPITER" />
        <Opcion x={760} y={R1.y + 220} letra="C" color={C.pink} texto="NEPTUNO" />

        {/* Chuy asustado, sudando, con el agua a los pies */}
        <Tono t={2.3} x={430} y={AGUA + 24} s={0.22} aspecto={chuy} eyes="wide" mouth="O" brow={-16} sweat look={[0.8, -0.5]} handL={[-200, -880]} handR={[200, -880]} shiver={0.5} />
        {/* gotas de sudor grandes que saltan */}
        {[[370, AGUA - 240, -20], [492, AGUA - 250, 20]].map(([x, y, r], i) => <path key={i} d={`M ${x} ${y} q 14 24 0 34 q -14 -10 0 -34 z`} fill="#7EC8F2" stroke={INK} strokeWidth={4} transform={`rotate(${r} ${x} ${y})`} />)}

        {/* ---------- el agua que sube, con olas y espuma ---------- */}
        <path d={ola(AGUA, 40)} fill="url(#agua)" opacity={0.92} stroke={INK} strokeWidth={8} />
        <path d={ola(AGUA + 70, 26, 60)} fill="#2A8CF0" opacity={0.45} />
        {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={i * 70 + 20} cy={AGUA - 16 + (i % 3) * 8} r={14 + (i % 4) * 5} fill="#FFFFFF" opacity={0.9} />)}
        {/* salpicaduras contra la pared */}
        {[[X0 + 20, AGUA - 70], [X0 + 50, AGUA - 110], [X1 - 40, AGUA - 90], [X1 - 80, AGUA - 130]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={10 + (i % 2) * 6} fill="#BFE9FF" stroke={INK} strokeWidth={3} />)}
        {/* el pez con dientes salta junto a Chuy */}
        <Piranha x={620} y={AGUA - 40} s={0.75} rot={-24} />
        <Piranha x={260} y={1760} s={0.6} rot={8} />
        <ellipse cx={820} cy={1820} rx={90} ry={26} fill="#14509E" opacity={0.5} />
        {[[160, 1660], [470, 1730], [720, 1650], [930, 1760], [380, 1850], [640, 1880]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={8 + (i % 3) * 6} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.7} />)}

        {/* cuenta atrás en el cuarto de los murciélagos */}
        <g transform={`translate(${X0 + W / 2 - 160} ${R2.y + R2.h / 2})`}>
          <circle r={70} fill="#1C2030" stroke={INK} strokeWidth={8} />
          <circle r={55} fill="none" stroke="#3B4052" strokeWidth={14} />
          <circle r={55} fill="none" stroke={C.yellow} strokeWidth={14} strokeDasharray={`${2 * Math.PI * 55 * 0.6} 999`} transform="rotate(-90)" strokeLinecap="round" />
        </g>
      </svg>

      {/* número de la cuenta */}
      <div style={{ position: "absolute", left: X0 + W / 2 - 160 - 80, top: 880 + 125 - 50, width: 160, ...txt(84, "#FFFFFF", 0) }}>3</div>
      {/* pregunta chica arriba, con el avance */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 46, padding: "16px 24px 20px", background: "#FFFDF7", border: `7px solid ${INK}`, borderRadius: 26, boxShadow: `0 9px 0 ${INK}` }}>
        <div style={{ ...txt(46, INK, 0) }}>¿CUÁL ES EL PLANETA MÁS GRANDE DEL SISTEMA SOLAR?</div>
      </div>
      <div style={{ position: "absolute", right: 60, top: 18, padding: "4px 18px", background: C.yellow, border: `5px solid ${INK}`, borderRadius: 16, ...txt(30, INK, 0) }}>1/10</div>
      {/* salida */}
      <div style={{ position: "absolute", left: 610, top: 270 + 188, ...txt(40, C.yellow, 7) }}>⬆ SALIDA</div>
    </AbsoluteFill>
  );
};
