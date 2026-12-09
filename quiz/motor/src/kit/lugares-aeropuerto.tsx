// Escenarios del Día 2: terminal del aeropuerto, mostradores (info, check-in, migración), pasillo de la carrera y la puerta.
import React from "react";
import { C } from "./util";

const O = C.ink;

/** avión de juguete (de lado), mirando a la derecha */
export const Avion: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({ x, y, s = 1, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M -230 0 Q -230 -46 -170 -46 L 170 -46 Q 250 -40 260 0 Q 250 40 170 40 L -170 40 Q -230 40 -230 0 Z" fill="#FFFFFF" stroke={O} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -200 -40 L -250 -150 L -190 -150 L -120 -44 Z" fill={C.blue} stroke={O} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -40 10 L -130 120 L -70 120 L 60 14 Z" fill="#D9E2EE" stroke={O} strokeWidth={9} strokeLinejoin="round" />
    {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={-120 + i * 36} cy={-12} r={10} fill="#BFE6FF" stroke={O} strokeWidth={4} />)}
    <path d="M 190 -30 Q 236 -26 244 -4 L 196 -4 Z" fill="#2B3A55" />
    <rect x={-230} y={4} width={480} height={12} fill={C.blue} />
  </g>
);

/** terminal: ventanales con la pista, suelo brillante. pantalla de salidas y carteles de puertas opcionales */
export const Terminal: React.FC<{ t: number; pantalla?: boolean; carteles?: boolean; avionX?: number; avionY?: number; avionR?: number }> = ({ t, pantalla = true, carteles = true, avionX, avionY = 560, avionR = 0 }) => {
  const pasa = avionX ?? (((t * 90) % 2200) - 600);
  return (
    <g>
      <rect x={-400} y={-200} width={1880} height={1500} fill="#E6EAF0" />
      {/* ventanales */}
      <rect x={-400} y={180} width={1880} height={700} fill="#8FD0FF" />
      <rect x={-400} y={700} width={1880} height={180} fill="#9AA3AE" />
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-380 + i * 200} y={780} width={110} height={14} fill="#FFFFFF" />)}
      <Avion x={pasa} y={avionY} s={0.9} r={avionR} />
      {Array.from({ length: 11 }, (_, i) => <rect key={i} x={-410 + i * 190} y={170} width={22} height={720} fill="#B8C2CE" stroke={O} strokeWidth={6} />)}
      <rect x={-400} y={160} width={1880} height={30} fill="#B8C2CE" stroke={O} strokeWidth={8} />
      <rect x={-400} y={880} width={1880} height={30} fill="#B8C2CE" stroke={O} strokeWidth={8} />
      {/* suelo */}
      <rect x={-400} y={1300} width={1880} height={700} fill="#CDD5DF" />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={-400} y1={1330 + i * 60} x2={1480} y2={1330 + i * 60} stroke="#B7C0CC" strokeWidth={5} />)}
      <rect x={-400} y={1270} width={1880} height={34} fill="#9AA3AE" />
      {pantalla && (
        <g transform="translate(0 230)">
          <rect x={560} y={-40} width={480} height={170} rx={10} fill="#151A26" stroke={O} strokeWidth={10} />
          <text x={590} y={0} fontFamily="TnAnton, Impact" fontSize={30} fill={C.yellow}>DEPARTURES</text>
          {[["NY 22", "GATE 5", "BOARDING"], ["MIA 14", "GATE 2", "ON TIME"], ["CHI 08", "GATE 9", "DELAYED"]].map(([a, b, c], i) => (
            <g key={a}>
              <text x={590} y={40 + i * 32} fontFamily="TnAnton, Impact" fontSize={26} fill="#FFFFFF">{a}</text>
              <text x={730} y={40 + i * 32} fontFamily="TnAnton, Impact" fontSize={26} fill="#FFFFFF">{b}</text>
              <text x={880} y={40 + i * 32} fontFamily="TnAnton, Impact" fontSize={26} fill={i === 0 ? (Math.sin(t * 6) > 0 ? C.green : "#1E7A43") : i === 2 ? C.red : "#FFFFFF"}>{c}</text>
            </g>
          ))}
        </g>
      )}
      {carteles && (
        <g>
          <rect x={-60} y={980} width={320} height={110} rx={12} fill={C.yellow} stroke={O} strokeWidth={9} />
          <text x={100} y={1052} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={52} fill={O}>← GATES 1-4</text>
          <rect x={820} y={980} width={320} height={110} rx={12} fill={C.yellow} stroke={O} strokeWidth={9} />
          <text x={980} y={1052} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={52} fill={O}>GATES 6-9 →</text>
          <line x1={100} y1={910} x2={100} y2={980} stroke={O} strokeWidth={8} /><line x1={980} y1={910} x2={980} y2={980} stroke={O} strokeWidth={8} />
        </g>
      )}
    </g>
  );
};

/** mostrador con letrero (va delante de la persona) */
export const Mesa: React.FC<{ letrero: string; col: string; cabina?: boolean }> = ({ letrero, col, cabina = false }) => (
  <g>
    {cabina && (
      <g>
        <rect x={560} y={560} width={560} height={620} fill="#BFE6FF" opacity={0.35} stroke={O} strokeWidth={10} />
        <path d="M 600 620 L 680 580 M 610 700 L 760 620" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" opacity={0.8} />
      </g>
    )}
    <rect x={560} y={1160} width={940} height={60} rx={10} fill={O} />
    <rect x={566} y={1164} width={928} height={50} rx={8} fill="#DDE3EA" />
    <rect x={580} y={1220} width={900} height={760} fill={col} stroke={O} strokeWidth={10} />
    <rect x={640} y={1290} width={400} height={110} rx={14} fill="#FFFFFF" stroke={O} strokeWidth={8} />
    <text x={840} y={1368} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={62} fill={O}>{letrero}</text>
    {Array.from({ length: 5 }, (_, i) => <line key={i} x1={600 + i * 180} y1={1440} x2={600 + i * 180} y2={1980} stroke="#00000022" strokeWidth={6} />)}
  </g>
);

export type Animo = "seria" | "sonrie" | "ceno";
/** persona de cintura para arriba, detrás de un mostrador. mano 0..1 estira el brazo; dir −1 hacia Toño, +1 hacia la derecha */
export const Persona: React.FC<{
  t: number; x: number; y: number; animo: Animo; habla?: boolean; mano?: number; dir?: 1 | -1; manoAlta?: number;
  camisa: string; chaleco?: string; gorra?: string; coleta?: boolean; pelo?: string; piel?: string; bigote?: boolean; insignia?: string;
}> = ({ t, x, y, animo, habla = false, mano = 0, dir = -1, manoAlta = 80, camisa, chaleco, gorra, coleta = false, pelo = "#2B1A10", piel = "#F0C9A0", bigote = false, insignia }) => {
  const resp = Math.sin(t * 2.2) * 4;
  const boca = habla ? 0.4 + 0.6 * Math.abs(Math.sin(t * 16)) : 0;
  const parp = ((t * 30 + 37) % 110) < 4;
  const hx = dir < 0 ? 170 - mano * 330 : 170 + mano * 160, hy = -60 - mano * manoAlta;
  const brazo = `M ${dir < 0 ? 150 : 150} -240 Q ${dir < 0 ? 200 - mano * 160 : 230 + mano * 40} ${-150 - mano * 40} ${hx} ${hy}`;
  return (
    <g transform={`translate(${x} ${y + resp})`}>
      {coleta && <path d="M 120 -480 Q 230 -420 190 -250 Q 170 -320 110 -380 Z" fill={pelo} stroke={O} strokeWidth={10} strokeLinejoin="round" />}
      <path d="M -190 0 Q -200 -230 -120 -300 L 120 -300 Q 200 -230 190 0 Z" fill={camisa} stroke={O} strokeWidth={12} strokeLinejoin="round" />
      {chaleco && <path d="M -110 0 L -100 -250 L 100 -250 L 110 0 Z" fill={chaleco} stroke={O} strokeWidth={10} strokeLinejoin="round" />}
      <path d="M -40 -300 L 0 -250 L 40 -300" fill="#FFFFFF" stroke={O} strokeWidth={8} strokeLinejoin="round" />
      {insignia && <g><rect x={-130} y={-230} width={90} height={44} rx={8} fill={C.yellow} stroke={O} strokeWidth={6} /><text x={-85} y={-199} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={24} fill={O}>{insignia}</text></g>}
      <path d={brazo} stroke={O} strokeWidth={74} fill="none" strokeLinecap="round" />
      <path d={brazo} stroke={camisa} strokeWidth={52} fill="none" strokeLinecap="round" />
      <circle cx={hx} cy={hy} r={34} fill={piel} stroke={O} strokeWidth={10} />
      {mano > 0.6 && <path d={`M ${hx + dir * 30} ${hy - 6} l ${dir * 40} -4`} stroke={O} strokeWidth={22} strokeLinecap="round" />}
      <g transform="translate(0 -440)">
        <ellipse cx={0} cy={0} rx={150} ry={145} fill={piel} stroke={O} strokeWidth={12} />
        <path d="M -152 -10 Q -150 -170 0 -168 Q 150 -170 152 -10 Q 110 -90 20 -110 Q -60 -80 -152 -10 Z" fill={pelo} stroke={O} strokeWidth={10} strokeLinejoin="round" />
        <ellipse cx={-95} cy={50} rx={28} ry={16} fill="#F08A8A" opacity={animo === "sonrie" ? 0.7 : 0.35} />
        <ellipse cx={95} cy={50} rx={28} ry={16} fill="#F08A8A" opacity={animo === "sonrie" ? 0.7 : 0.35} />
        <rect x={-95} y={-52} width={60} height={14} rx={7} fill={O} transform={`rotate(${animo === "ceno" ? 18 : animo === "sonrie" ? -6 : 0} -65 -45)`} />
        <rect x={35} y={-52} width={60} height={14} rx={7} fill={O} transform={`rotate(${animo === "ceno" ? -18 : animo === "sonrie" ? 6 : 0} 65 -45)`} />
        {parp || (animo === "sonrie" && !habla)
          ? <g stroke={O} strokeWidth={9} fill="none" strokeLinecap="round"><path d="M -85 0 Q -60 -20 -35 0" /><path d="M 35 0 Q 60 -20 85 0" /></g>
          : <g><circle cx={-60} cy={0} r={20} fill={O} /><circle cx={60} cy={0} r={20} fill={O} /><circle cx={-54} cy={-6} r={6} fill="#FFFFFF" /><circle cx={66} cy={-6} r={6} fill="#FFFFFF" /></g>}
        {bigote && <path d="M -70 52 Q -30 30 0 46 Q 30 30 70 52 Q 40 64 0 56 Q -40 64 -70 52 Z" fill={pelo} stroke={O} strokeWidth={6} strokeLinejoin="round" />}
        {habla
          ? <ellipse cx={0} cy={78} rx={30} ry={8 + boca * 22} fill="#5A1E22" stroke={O} strokeWidth={7} />
          : animo === "sonrie"
            ? <path d="M -50 66 Q 0 116 50 66 Z" fill="#5A1E22" stroke={O} strokeWidth={8} strokeLinejoin="round" />
            : animo === "ceno"
              ? <path d="M -36 90 Q 0 70 36 90" stroke={O} strokeWidth={9} fill="none" strokeLinecap="round" />
              : <path d="M -30 82 L 30 82" stroke={O} strokeWidth={9} strokeLinecap="round" />}
        {gorra && (
          <g>
            <path d="M -130 -110 Q -130 -200 0 -205 Q 130 -200 130 -110 Z" fill={gorra} stroke={O} strokeWidth={10} strokeLinejoin="round" />
            <path d="M -150 -112 L 150 -112 L 120 -84 L -120 -84 Z" fill={O} />
            <circle cx={0} cy={-160} r={20} fill={C.yellow} stroke={O} strokeWidth={6} />
          </g>
        )}
      </g>
    </g>
  );
};

export const Maleta: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({ x, y, s = 1, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-20} y={-430} width={16} height={130} fill="#3A3F4A" stroke={O} strokeWidth={6} />
    <rect x={30} y={-430} width={16} height={130} fill="#3A3F4A" stroke={O} strokeWidth={6} />
    <rect x={-34} y={-450} width={96} height={30} rx={10} fill="#3A3F4A" stroke={O} strokeWidth={7} />
    <rect x={-110} y={-310} width={240} height={290} rx={30} fill={C.red} stroke={O} strokeWidth={10} />
    {[-50, 10, 70].map((xx) => <line key={xx} x1={xx} y1={-300} x2={xx} y2={-30} stroke="#A8161A" strokeWidth={10} />)}
    <rect x={-60} y={-200} width={130} height={60} rx={8} fill="#FFFFFF" stroke={O} strokeWidth={6} />
    <text x={5} y={-158} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={34} fill={O}>NYC</text>
    <circle cx={-70} cy={-10} r={18} fill="#26262C" stroke={O} strokeWidth={6} /><circle cx={90} cy={-10} r={18} fill="#26262C" stroke={O} strokeWidth={6} />
  </g>
);

/** pasillo de la carrera: pared con puertas numeradas que se desplaza (off en px) */
export const Pasillo: React.FC<{ t: number; off: number }> = ({ off }) => (
  <g>
    <rect x={-400} y={-200} width={1880} height={1500} fill="#E6EAF0" />
    <rect x={-400} y={1300} width={1880} height={700} fill="#CDD5DF" />
    <rect x={-400} y={1270} width={1880} height={34} fill="#9AA3AE" />
    {/* cinta transportadora del suelo */}
    <rect x={-400} y={1500} width={1880} height={90} fill="#3A3F4A" stroke={O} strokeWidth={8} />
    {Array.from({ length: 30 }, (_, i) => { const x = -400 + ((i * 90 - off * 1.3) % 2700 + 2700) % 2700 - 400; return <line key={i} x1={x} y1={1505} x2={x} y2={1585} stroke="#5A606C" strokeWidth={8} />; })}
    {Array.from({ length: 8 }, (_, i) => {
      const x = ((i * 520 - off) % 4160 + 4160) % 4160 - 900;
      return (
        <g key={i}>
          <rect x={x} y={360} width={340} height={480} rx={10} fill="#8FD0FF" stroke={O} strokeWidth={10} />
          <rect x={x + 60} y={240} width={220} height={90} rx={10} fill={C.yellow} stroke={O} strokeWidth={8} />
          <text x={x + 170} y={305} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={54} fill={O}>{`GATE ${[1, 2, 3, 4, 6, 7, 8, 9][i]}`}</text>
        </g>
      );
    })}
  </g>
);

/** la puerta 5: dos hojas que se cierran (cierre 0 = abiertas, 1 = cerradas). Por la ventana se ve el avión */
export const Puerta: React.FC<{ t: number; cierre: number; avionX: number; avionR?: number; luz: number }> = ({ cierre, avionX, avionR = 0, luz }) => (
  <g>
    <rect x={-400} y={-200} width={1880} height={1500} fill="#E6EAF0" />
    <rect x={-400} y={1300} width={1880} height={700} fill="#CDD5DF" />
    <rect x={-400} y={1270} width={1880} height={34} fill="#9AA3AE" />
    {/* ventanal con el avión que se va */}
    <rect x={-380} y={300} width={500} height={600} rx={12} fill="#8FD0FF" stroke={O} strokeWidth={10} />
    <rect x={-380} y={760} width={500} height={140} fill="#9AA3AE" />
    <g><svg x={-380} y={300} width={500} height={600} overflow="hidden"><Avion x={avionX + 380} y={330} s={0.6} r={avionR} /></svg></g>
    {/* marco de la puerta */}
    <rect x={240} y={330} width={640} height={950} fill="#2B3A55" stroke={O} strokeWidth={12} />
    <rect x={260} y={350} width={600} height={930} fill="#5A6C8A" />
    <path d="M 300 1270 L 560 700 L 820 1270 Z" fill="#46597A" />
    <rect x={260} y={350} width={300 * cierre} height={930} fill="#C9D2DE" stroke={O} strokeWidth={10} />
    <rect x={860 - 300 * cierre} y={350} width={300 * cierre} height={930} fill="#C9D2DE" stroke={O} strokeWidth={10} />
    {cierre > 0.2 && <rect x={260 + 300 * cierre - 50} y={720} width={22} height={170} rx={8} fill="#8C96A3" stroke={O} strokeWidth={5} />}
    <rect x={380} y={200} width={360} height={110} rx={12} fill={C.yellow} stroke={O} strokeWidth={9} />
    <text x={560} y={278} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={68} fill={O}>GATE 5</text>
    <circle cx={810} cy={255} r={30} fill={luz > 0 ? C.red : "#5A1E22"} stroke={O} strokeWidth={7} />
    {luz > 0 && <circle cx={810} cy={255} r={70} fill={C.red} opacity={0.3} />}
  </g>
);
