// Escenarios del ep. 04 (parte 1: cocina y detalles, tomados de la muestra aprobada).
import React from "react";
import { TINTA, rr, mx, cl } from "./cabezon";

export const Cuchara: React.FC<{ a?: number }> = ({ a = 0 }) => (
  <g transform={`rotate(${a})`}>
    <line x1={0} y1={0} x2={0} y2={-95} stroke={TINTA} strokeWidth={13} strokeLinecap="round" />
    <line x1={0} y1={0} x2={0} y2={-95} stroke="#B98A52" strokeWidth={7} strokeLinecap="round" />
    <ellipse cx={0} cy={-104} rx={15} ry={22} fill="#C99A62" stroke={TINTA} strokeWidth={4} />
  </g>
);


/** Manchas suaves de acuarela para que la pared no sea color plano */
export const Manchas: React.FC<{ seed: number; col: string; n?: number; w: number; h: number }> = ({ seed, col, n = 14, w, h }) => {
  const rnd = (i: number) => { const v = Math.sin(seed * 99 + i * 12.9898) * 43758.5453; return v - Math.floor(v); };
  return <g>{Array.from({ length: n }, (_, i) => <ellipse key={i} cx={rnd(i) * w} cy={rnd(i + 50) * h} rx={60 + rnd(i + 9) * 160} ry={40 + rnd(i + 19) * 110} fill={col} opacity={0.08 + rnd(i + 29) * 0.1} />)}</g>;
};


export const Cocina: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>
      <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3E5878" /><stop offset="1" stopColor="#A9B8C6" /></linearGradient>
      <radialGradient id="foco" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFE7A8" stopOpacity={0.55} /><stop offset="1" stopColor="#FFE7A8" stopOpacity={0} /></radialGradient>
    </defs>
    {/* pared y piso */}
    <rect x={-400} y={-200} width={2800} height={1100} fill="#B9C9B6" />
    <Manchas seed={3} col="#7E9884" w={2400} h={900} />
    <rect x={-400} y={880} width={2800} height={500} fill="#CDB89A" />
    {Array.from({ length: 30 }, (_, i) => <line key={i} x1={-400 + i * 110} y1={880} x2={-400 + i * 110 - (i - 14) * 30} y2={1380} stroke="#A89274" strokeWidth={3} />)}
    {[940, 1020, 1130, 1280].map((yy, i) => <line key={i} x1={-400} y1={yy} x2={2400} y2={yy} stroke="#A89274" strokeWidth={3} />)}
    <rect x={-400} y={862} width={2800} height={22} fill="#8C7A64" stroke={TINTA} strokeWidth={4} />
    {/* ventana de madrugada */}
    <g transform="translate(250 250)">
      <rect x={0} y={0} width={330} height={300} fill="url(#cielo)" stroke={TINTA} strokeWidth={6} />
      <circle cx={250} cy={70} r={6} fill="#F4F1EA" opacity={0.8} />
      <path d="M 0 230 L 60 190 L 120 215 L 200 170 L 330 220 L 330 300 L 0 300 Z" fill="#4E6278" />
      <rect x={30} y={240} width={50} height={60} fill="#3E4E62" /><rect x={240} y={225} width={60} height={75} fill="#3E4E62" />
      <rect x={42} y={252} width={10} height={12} fill="#F2C96A" />
      <line x1={165} y1={0} x2={165} y2={300} stroke={TINTA} strokeWidth={6} /><line x1={0} y1={150} x2={330} y2={150} stroke={TINTA} strokeWidth={6} />
      <rect x={-20} y={296} width={370} height={22} fill="#E9E1D0" stroke={TINTA} strokeWidth={5} />
      {/* cortinita */}
      <path d={`M -10 -10 L 120 -10 Q ${100 + Math.sin(t) * 4} 120 70 150 Q 20 110 -10 140 Z`} fill="#E8C86A" stroke={TINTA} strokeWidth={4} />
      <path d={`M 340 -10 L 210 -10 Q ${230 + Math.sin(t + 1) * 4} 120 260 150 Q 310 110 340 140 Z`} fill="#E8C86A" stroke={TINTA} strokeWidth={4} />
      <line x1={-30} y1={-12} x2={360} y2={-12} stroke={TINTA} strokeWidth={7} />
      {/* maceta */}
      <rect x={250} y={262} width={50} height={36} fill="#B5653E" stroke={TINTA} strokeWidth={4} />
      <path d="M 262 262 Q 250 220 275 210 Q 290 230 288 262 Z" fill="#5E8A4E" stroke={TINTA} strokeWidth={3} />
    </g>
    {/* calendario */}
    <g transform="translate(700 250) rotate(-2)">
      <rect x={0} y={0} width={150} height={190} fill="#F4EFE4" stroke={TINTA} strokeWidth={4} />
      <rect x={0} y={0} width={150} height={60} fill="#C0463A" stroke={TINTA} strokeWidth={4} />
      <text x={75} y={40} textAnchor="middle" fontFamily="Segoe UI Black, Arial" fontSize={22} fill="#F4EFE4">TORTILLERÍA</text>
      {Array.from({ length: 20 }, (_, i) => <rect key={i} x={12 + (i % 5) * 26} y={75 + Math.floor(i / 5) * 26} width={20} height={18} fill="none" stroke="#9A8F7E" strokeWidth={2} />)}
      <circle cx={75} cy={-8} r={6} fill={TINTA} />
    </g>
    {/* repisa con frascos */}
    <g transform="translate(940 300)">
      <rect x={0} y={90} width={380} height={18} fill="#8C6A48" stroke={TINTA} strokeWidth={4} />
      {[["#D9A441", 20], ["#B8433A", 90], ["#8A6A3A", 160], ["#6F8F86", 240], ["#E9DFCF", 310]].map(([c, xx], i) => (
        <g key={i}><rect x={Number(xx)} y={30 - (i % 2) * 12} width={48} height={60 + (i % 2) * 12} rx={8} fill={String(c)} stroke={TINTA} strokeWidth={4} /><rect x={Number(xx) - 2} y={22 - (i % 2) * 12} width={52} height={14} fill="#7A6A58" stroke={TINTA} strokeWidth={3} /></g>
      ))}
    </g>
    {/* azulejo detrás de la estufa */}
    <g transform="translate(1180 430)">
      <rect x={0} y={0} width={420} height={250} fill="#E6E4DA" stroke={TINTA} strokeWidth={4} />
      {Array.from({ length: 7 }, (_, i) => <line key={i} x1={i * 60} y1={0} x2={i * 60} y2={250} stroke="#B9B6A8" strokeWidth={3} />)}
      {Array.from({ length: 4 }, (_, i) => <line key={i} x1={0} y1={i * 62} x2={420} y2={i * 62} stroke="#B9B6A8" strokeWidth={3} />)}
      {[[60, 62], [240, 124], [360, 0]].map(([a, b], i) => <rect key={i} x={a} y={b} width={60} height={62} fill="#4E7A9A" opacity={0.6} />)}
    </g>
    {/* estufa */}
    <g transform="translate(1210 640)">
      <rect x={0} y={0} width={360} height={230} rx={8} fill="#EDEAE2" stroke={TINTA} strokeWidth={6} />
      <rect x={-8} y={-16} width={376} height={22} rx={4} fill="#3A3A3A" stroke={TINTA} strokeWidth={4} />
      <rect x={40} y={60} width={280} height={140} rx={6} fill="#2E2E2E" stroke={TINTA} strokeWidth={4} />
      <rect x={60} y={80} width={240} height={30} fill="#5A5A5A" opacity={0.6} />
      {[40, 100, 260, 320].map((xx, i) => <circle key={i} cx={xx} cy={30} r={10} fill="#C9C4B8" stroke={TINTA} strokeWidth={3} />)}
    </g>
    {/* la olla de peltre */}
    <g transform="translate(1390 520)">
      <path d="M -120 0 L 120 0 L 105 110 Q 0 130 -105 110 Z" fill="#3D6A9E" stroke={TINTA} strokeWidth={6} />
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-90 + (i % 6) * 36} cy={30 + Math.floor(i / 6) * 40} r={5} fill="#F4F1EA" opacity={0.85} />)}
      <ellipse cx={0} cy={0} rx={122} ry={22} fill="#EFE4C8" stroke={TINTA} strokeWidth={5} />
      <path d="M -120 10 Q -150 10 -146 40" stroke={TINTA} strokeWidth={7} fill="none" /><path d="M 120 10 Q 150 10 146 40" stroke={TINTA} strokeWidth={7} fill="none" />
      {/* vapor */}
      {[0, 1, 2].map((i) => {
        const k = ((t * 0.5 + i / 3) % 1);
        return <path key={i} d={`M ${-50 + i * 50} -10 q -20 -40 0 -80 q 20 -40 0 -80`} stroke="#FFFFFF" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.55 * Math.sin(k * Math.PI)} transform={`translate(0 ${-k * 60})`} />;
      })}
    </g>
    {/* refri */}
    <g transform="translate(1660 220)">
      <rect x={0} y={0} width={300} height={660} rx={24} fill="#EDE6D3" stroke={TINTA} strokeWidth={6} />
      <line x1={0} y1={220} x2={300} y2={220} stroke={TINTA} strokeWidth={5} />
      <rect x={30} y={120} width={14} height={70} rx={6} fill="#9A9488" stroke={TINTA} strokeWidth={3} /><rect x={30} y={250} width={14} height={110} rx={6} fill="#9A9488" stroke={TINTA} strokeWidth={3} />
      <rect x={110} y={270} width={110} height={130} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} transform="rotate(4 165 335)" />
      <circle cx={150} cy={320} r={18} fill="#E8C24A" /><path d="M 130 380 L 200 380" stroke="#5E8A4E" strokeWidth={6} /><path d="M 185 300 l 10 30 l 20 -10" stroke="#3D6A9E" strokeWidth={5} fill="none" />
      {[["#C0463A", 80, 60], ["#3D6A9E", 200, 90], ["#E8C24A", 240, 470], ["#5E8A4E", 110, 520]].map(([c, a, b], i) => <circle key={i} cx={Number(a)} cy={Number(b)} r={13} fill={String(c)} stroke={TINTA} strokeWidth={3} />)}
    </g>
    {/* foco colgando */}
    <line x1={980} y1={-200} x2={980} y2={130} stroke={TINTA} strokeWidth={4} />
    <circle cx={980} cy={300} r={420} fill="url(#foco)" />
    <path d="M 950 130 L 1010 130 L 1000 160 L 960 160 Z" fill="#5A5A5A" stroke={TINTA} strokeWidth={4} />
    <circle cx={980} cy={180} r={26} fill="#FFF2C4" stroke={TINTA} strokeWidth={4} />
  </g>
);


/** Cuerpo de la olla dibujado otra vez encima, para que la cuchara quede ADENTRO */
export const OllaFrente: React.FC<{ t: number }> = () => (
  <g transform="translate(1390 520)">
    <path d="M -120 0 L 120 0 L 105 110 Q 0 130 -105 110 Z" fill="#3D6A9E" stroke={TINTA} strokeWidth={6} />
    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-90 + (i % 6) * 36} cy={30 + Math.floor(i / 6) * 40} r={5} fill="#F4F1EA" opacity={0.85} />)}
    <path d="M -122 0 A 122 22 0 0 0 122 0" fill="none" stroke={TINTA} strokeWidth={5} />
  </g>
);


/** Mesa con mantel rojo de cuadritos, en primer plano */
export const Mesa: React.FC = () => (
  <g transform="translate(-60 820)">
    <defs>
      <pattern id="cuadros" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#F4EFE4" /><rect width="22" height="22" fill="#C0463A" /><rect x="22" y="22" width="22" height="22" fill="#C0463A" /><rect x="22" width="22" height="22" fill="#D98A80" /><rect y="22" width="22" height="22" fill="#D98A80" /></pattern>
    </defs>
    <path d="M 0 0 L 420 0 L 460 150 L -30 150 Z" fill="url(#cuadros)" stroke={TINTA} strokeWidth={6} />
    <rect x={60} y={150} width={24} height={150} fill="#7A5A3A" stroke={TINTA} strokeWidth={4} />
    <rect x={350} y={150} width={24} height={150} fill="#7A5A3A" stroke={TINTA} strokeWidth={4} />
    {/* jarro de café */}
    <path d="M 250 -70 L 310 -70 L 302 0 L 258 0 Z" fill="#B5653E" stroke={TINTA} strokeWidth={5} />
    <path d="M 310 -56 q 26 6 0 36" stroke={TINTA} strokeWidth={6} fill="none" />
  </g>
);


/** Plano de detalle: la bolita de masa en el vaso de agua */
export const Detalle: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const k = t - t0;
  const suelta = 1.2;            // la mano suelta la bolita
  const cae = rr(k, suelta, suelta + 0.35);
  const sube = rr(k, 3.3, 5.4);   // se hunde un poco y luego sube
  const hunde = rr(k, suelta + 0.35, 1.9);
  const by = k < suelta ? 250 + Math.sin(k * 3) * 4 : mx(mx(mx(250, 560, cae), 720, hunde), 455, sube) + (sube > 0.99 ? Math.sin(k * 3) * 6 : 0);
  const onda = k > suelta + 0.3 ? cl((k - suelta - 0.3) / 1.2) : 0;
  const onda2 = k > 5.3 ? cl((k - 5.3) / 1.4) : 0;
  const manoY = mx(0, -260, rr(k, suelta + 0.1, suelta + 0.9));
  return (
    <g>
      <rect x={0} y={0} width={1920} height={1080} fill="#B9C9B6" />
      <Manchas seed={8} col="#6F8A76" w={1920} h={760} />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={i * 240} y1={0} x2={i * 240} y2={760} stroke="#A3B6A2" strokeWidth={4} />)}
      <rect x={0} y={760} width={1920} height={320} fill="#9A7650" />
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M 0 ${800 + i * 50} Q 960 ${790 + i * 52} 1920 ${805 + i * 50}`} stroke="#86643F" strokeWidth={4} fill="none" />)}
      <rect x={0} y={752} width={1920} height={14} fill="#6E5234" />
      {/* tazón de masa al lado */}
      <g transform="translate(1420 760)">
        <path d="M -230 -150 L 230 -150 Q 210 30 0 40 Q -210 30 -230 -150 Z" fill="#D9A441" stroke={TINTA} strokeWidth={7} />
        <ellipse cx={0} cy={-150} rx={232} ry={40} fill="#F2E6C4" stroke={TINTA} strokeWidth={6} />
        <path d="M -120 -160 q 40 -30 80 0 q 40 -20 70 6" stroke="#D8C9A0" strokeWidth={8} fill="none" />
      </g>
      {/* vaso */}
      <g transform="translate(860 0)">
        <path d="M -150 330 L 150 330 L 130 770 L -130 770 Z" fill="#DDEAF0" opacity={0.55} stroke={TINTA} strokeWidth={7} />
        <path d={`M -144 455 Q ${-70} ${455 + Math.sin(k * 6) * 8 * onda} 0 455 Q 70 ${455 - Math.sin(k * 6) * 8 * onda} 144 455 L 131 765 L -131 765 Z`} fill="#8EC5E8" opacity={0.6} />
        <path d="M -110 360 L -95 730" stroke="#FFFFFF" strokeWidth={12} opacity={0.7} strokeLinecap="round" />
        {/* ondas */}
        {onda > 0 && onda < 1 && <ellipse cx={0} cy={455} rx={30 + onda * 110} ry={6 + onda * 12} fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={1 - onda} />}
        {onda2 > 0 && onda2 < 1 && <ellipse cx={0} cy={455} rx={30 + onda2 * 110} ry={6 + onda2 * 12} fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={1 - onda2} />}
        {/* burbujitas mientras sube */}
        {sube > 0 && sube < 1 && [0, 1, 2].map((i) => <circle key={i} cx={-20 + i * 22} cy={by + 60 - ((k * 120 + i * 40) % 120)} r={7} fill="none" stroke="#FFFFFF" strokeWidth={3} />)}
        {/* bolita de masa */}
        <circle cx={0} cy={by} r={42} fill="#F2E6C4" stroke={TINTA} strokeWidth={6} />
        <path d={`M -18 ${by - 14} q 10 -10 22 -4`} stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* la mano que suelta (desde arriba) */}
        <g transform={`translate(30 ${manoY})`}>
          <path d="M 120 -40 L 60 200" stroke={TINTA} strokeWidth={64} strokeLinecap="round" />
          <path d="M 120 -40 L 60 200" stroke="#7F98AE" strokeWidth={54} strokeLinecap="round" />
          <circle cx={40} cy={240} r={52} fill="#FBFAF6" stroke={TINTA} strokeWidth={6} />
          <path d={`M ${k < suelta ? 0 : -14} 272 q -16 10 -20 -6`} stroke={TINTA} strokeWidth={5} fill="none" />
        </g>
      </g>
    </g>
  );
};

