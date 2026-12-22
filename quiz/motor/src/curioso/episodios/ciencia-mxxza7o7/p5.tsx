// Pregunta 7 (Ciencia): «¿Qué partícula subatómica tiene carga positiva?»
// Mini video de 4 tomas en la misma aula: el profe dibuja el átomo → el modelo del escritorio gira →
// zoom a una partícula del núcleo que se enciende en rojo → el marcador subraya la palabra (ilegible).
import React from "react";
import { INK, P, k, io, outC, lerp, osc, azar, tono, sacude, Camara, Onoma, Signos, Brillos, Vineta, Sombra } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
type Pt = [number, number];
const L = { stroke: INK, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= el lugar y los colores (iguales en las 4 tomas) =================
const PARED = "#FBE0B0", ZOCALO = "#6FC3A8", PISO = "#C98F55", PIZARRA = "#FDFDFB", MARCO = "#AEB6C7";
const MADERA = "#B87A3A", MADERA_OSC = "#8A5A2B", TINTA = "#E0283C", TINTA_AZUL = "#24305E";
const BATA = "#FFFFFF", CANAS = "#D5DAE4", PANT = "#3B3F6B";
/** dibujo del átomo en la pizarra */
const DIB = { x: 470, y: 185, rx: 110, ry: 36 };
const ORB_ANG = [0, 60, 120];
/** modelo de átomo sobre el escritorio */
const MOD = { x: 810, y: 300, base: 395 };
/** giro con el que termina cada toma (para que la siguiente siga igual) */
const GIRO_T1 = 1.2, GIRO_T2 = 9.4;

const poli = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
const rango = (n: number, f: (u: number) => Pt) => Array.from({ length: Math.max(2, n) }, (_, i) => f(i / (Math.max(2, n) - 1)));

// ---------- dibujo de la pizarra ----------
const NUC_DIB: Pt[] = [[0, 0], [15, -8], [-15, -6], [7, 14], [-9, 13], [15, 9], [-2, -17]];
const puntoOrbita = (j: number, f: number): Pt => {
  const th = f * Math.PI * 2, a = (ORB_ANG[j] * Math.PI) / 180;
  const lx = Math.cos(th) * DIB.rx, ly = Math.sin(th) * DIB.ry;
  return [DIB.x + lx * Math.cos(a) - ly * Math.sin(a), DIB.y + lx * Math.sin(a) + ly * Math.cos(a)];
};
/** dónde está la punta del marcador cuando el dibujo va en p (0..1) */
const penDibujo = (p: number): Pt => {
  if (p < 0.25) {
    const f = p / 0.25, i = Math.min(6, Math.floor(f * 7)), g = f * 7 - i;
    const [ox, oy] = NUC_DIB[i];
    return [DIB.x + ox + Math.cos(g * Math.PI * 2) * 11, DIB.y + oy + Math.sin(g * Math.PI * 2) * 11];
  }
  const q = (p - 0.25) / 0.25, j = Math.min(2, Math.floor(q));
  return puntoOrbita(j, Math.min(1, q - j));
};
const DibujoAtomo: React.FC<{ p: number }> = ({ p }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    {NUC_DIB.map(([ox, oy], i) => {
      const f = k(p, (i / 7) * 0.25, ((i + 1) / 7) * 0.25);
      if (f <= 0) return null;
      const cx = DIB.x + ox, cy = DIB.y + oy;
      return (
        <g key={i}>
          {f >= 1 && <circle cx={cx} cy={cy} r={11} fill={i % 2 ? "#FFD0D5" : "#F58A97"} />}
          <path d={poli(rango(Math.ceil(f * 24) + 1, (u) => [cx + Math.cos(u * f * Math.PI * 2) * 11, cy + Math.sin(u * f * Math.PI * 2) * 11]))} stroke={TINTA} strokeWidth={4} />
        </g>
      );
    })}
    {[0, 1, 2].map((j) => {
      const f = k(p, 0.25 + j * 0.25, 0.5 + j * 0.25);
      if (f <= 0) return null;
      const [ex, ey] = puntoOrbita(j, 0.18 + j * 0.3);
      return (
        <g key={`o${j}`}>
          <path d={poli(rango(Math.ceil(f * 60) + 1, (u) => puntoOrbita(j, u * f)))} stroke={TINTA} strokeWidth={4} />
          {f >= 1 && <circle cx={ex} cy={ey} r={8} fill={TINTA} />}
        </g>
      );
    })}
  </g>
);
/** palabra escrita a mano (ilegible, nunca se lee la respuesta) */
const garabato = (u: number): Pt => [610 + 150 * u - 10 * Math.sin(u * Math.PI * 14), 232 - 18 * (0.5 + 0.5 * Math.cos(u * Math.PI * 14))];
const SUB1: [Pt, Pt] = [[600, 260], [775, 255]];
const SUB2: [Pt, Pt] = [[606, 270], [768, 268]];
const linea = (a: Pt, b: Pt, f: number): Pt => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];

// ---------- el aula ----------
const Aula: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-400} y={-400} width={1760} height={1400} fill={PARED} />
    {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-300 + i * 110} y={-400} width={50} height={780} fill={tono(PARED, 0.96)} />)}
    <rect x={-400} y={375} width={1760} height={100} fill={ZOCALO} stroke={INK} strokeWidth={5} />
    <path d="M -400 395 L 1360 395" stroke={tono(ZOCALO, 0.8)} strokeWidth={5} />
    <rect x={-400} y={470} width={1760} height={600} fill={PISO} stroke={INK} strokeWidth={5} />
    {[505, 550, 605].map((yy) =><path key={yy} d={`M -400 ${yy} L 1360 ${yy}`} stroke={tono(PISO, 0.82)} strokeWidth={4} />)}
    {Array.from({ length: 16 }, (_, i) => <path key={`j${i}`} d={`M ${-200 + i * 120 + (i % 3) * 30} ${i % 2 ? 505 : 550} l 0 ${i % 2 ? 45 : 55}`} stroke={tono(PISO, 0.82)} strokeWidth={4} />)}

    {/* ventana con cielo de día */}
    <defs><clipPath id="p7-ventana"><rect x={40} y={50} width={160} height={180} /></clipPath></defs>
    <g clipPath="url(#p7-ventana)">
      <rect x={40} y={50} width={160} height={180} fill="#74CCFF" />
      <circle cx={165} cy={90} r={24} fill={P.amarillo} stroke={INK} strokeWidth={4} />
      <g transform={`translate(${60 + ((t * 14) % 60)} 150) scale(0.45)`}>
        <path d="M -90 30 Q -110 -10 -70 -20 Q -60 -60 -15 -50 Q 10 -80 50 -55 Q 95 -60 95 -15 Q 125 0 100 30 Z" fill="#FFFFFF" stroke={INK} strokeWidth={8} />
      </g>
      <path d="M 40 230 Q 90 190 140 215 Q 175 195 200 210 L 200 230 Z" fill={P.verde} stroke={INK} strokeWidth={4} />
    </g>
    <rect x={40} y={50} width={160} height={180} rx={6} fill="none" stroke="#FFFFFF" strokeWidth={14} />
    <rect x={40} y={50} width={160} height={180} rx={6} fill="none" stroke={INK} strokeWidth={5} />
    <path d="M 120 50 L 120 230 M 40 140 L 200 140" stroke="#FFFFFF" strokeWidth={8} />
    <path d="M 120 50 L 120 230 M 40 140 L 200 140" stroke={INK} strokeWidth={2} opacity={0.4} />
    <rect x={30} y={228} width={180} height={14} rx={5} fill="#FFFFFF" stroke={INK} strokeWidth={4} />

    {/* cartel de la tabla periódica */}
    <rect x={50} y={258} width={150} height={104} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
    {Array.from({ length: 4 }, (_, f) => Array.from({ length: 7 }, (_, c) => {
      if (f === 0 && c > 0 && c < 6) return null;
      if (f === 1 && c > 1 && c < 5) return null;
      return <rect key={`${f}-${c}`} x={60 + c * 19} y={268 + f * 21} width={15} height={17} rx={3} fill={[P.rojo, P.amarillo, P.turquesa, P.morado, P.verde, P.azul, P.naranja][(c + f) % 7]} stroke={INK} strokeWidth={2} />;
    }))}

    {/* reloj */}
    <circle cx={880} cy={80} r={40} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={880 + Math.cos(a) * 30} y1={80 + Math.sin(a) * 30} x2={880 + Math.cos(a) * 35} y2={80 + Math.sin(a) * 35} stroke={INK} strokeWidth={3} />; })}
    <path d={`M 880 80 L ${880 + Math.cos(((40 + t * 30) * Math.PI) / 180) * 28} ${80 + Math.sin(((40 + t * 30) * Math.PI) / 180) * 28}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
    <path d="M 880 80 L 866 66" stroke={TINTA} strokeWidth={5} strokeLinecap="round" />
    <circle cx={880} cy={80} r={4} fill={INK} />

    {/* pizarra blanca */}
    <rect x={250} y={50} width={540} height={285} rx={12} fill={PIZARRA} stroke={MARCO} strokeWidth={16} />
    <rect x={242} y={42} width={556} height={301} rx={16} fill="none" stroke={INK} strokeWidth={5} />
    <path d="M 290 300 L 360 80 M 320 310 L 380 120 M 700 300 L 750 140" stroke="#EAF1F8" strokeWidth={10} strokeLinecap="round" />
    <text x={700} y={122} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={42} fill={TINTA_AZUL}>CARGA +</text>
    <rect x={300} y={343} width={440} height={14} rx={5} fill={MARCO} stroke={INK} strokeWidth={4} />
    <rect x={330} y={333} width={46} height={12} rx={4} fill={P.azul} stroke={INK} strokeWidth={3} />
    <rect x={390} y={333} width={46} height={12} rx={4} fill={INK} stroke={INK} strokeWidth={3} />
    <rect x={650} y={328} width={60} height={17} rx={4} fill={P.amarillo} stroke={INK} strokeWidth={3} />
    <rect x={650} y={339} width={60} height={6} fill="#5D6577" />

    {/* escritorio del profe */}
    <rect x={680} y={395} width={360} height={22} rx={4} fill={MADERA} stroke={INK} strokeWidth={5} />
    <rect x={700} y={417} width={320} height={52} fill={MADERA_OSC} stroke={INK} strokeWidth={5} />
    <rect x={760} y={430} width={80} height={24} rx={4} fill={MADERA} stroke={INK} strokeWidth={4} />
    <circle cx={800} cy={442} r={4} fill={INK} />
    {/* taza con lápices */}
    <path d="M 716 395 L 712 355 L 748 355 L 744 395 Z" fill={P.turquesa} stroke={INK} strokeWidth={4} />
    <path d="M 722 356 L 716 330 M 732 356 L 734 326 M 742 356 L 752 334" stroke={P.amarillo} strokeWidth={6} strokeLinecap="round" />
    <path d="M 722 356 L 716 330 M 732 356 L 734 326 M 742 356 L 752 334" stroke={INK} strokeWidth={2} strokeLinecap="round" opacity={0.5} />
    {/* libros */}
    <rect x={905} y={378} width={90} height={17} rx={3} fill={P.morado} stroke={INK} strokeWidth={4} />
    <rect x={912} y={361} width={80} height={17} rx={3} fill={P.verde} stroke={INK} strokeWidth={4} />
    <rect x={902} y={344} width={86} height={17} rx={3} fill={P.naranja} stroke={INK} strokeWidth={4} />
  </g>
);

// ---------- el modelo de átomo del escritorio ----------
const NUC = Array.from({ length: 13 }, (_, i) => {
  const yy = 1 - (2 * (i + 0.5)) / 13, rr = Math.sqrt(1 - yy * yy), th = i * 2.39996;
  return { x: Math.cos(th) * rr * 20, y: yy * 20, z: Math.sin(th) * rr * 20, c: i % 2 ? "#B9C2D3" : "#F7A65E" };
});
/** la partícula que se resalta en la toma 3 (está en el ecuador) */
const H = 6;
const ModeloAtomo: React.FC<{ t: number; a: number; hl?: number }> = ({ t, a, hl = 0 }) => {
  const { x: cx, y: cy, base } = MOD;
  const R = 62;
  const anillo = (j: number) => {
    const ry = R * (0.26 + 0.1 * Math.sin(a * 0.7 + j * 2)), ang = ((j * 60 + a * 10) * Math.PI) / 180;
    return (th: number): Pt => {
      const lx = Math.cos(th) * R, ly = Math.sin(th) * ry;
      return [cx + lx * Math.cos(ang) - ly * Math.sin(ang), cy + lx * Math.sin(ang) + ly * Math.cos(ang)];
    };
  };
  const anillos = [0, 1, 2].map(anillo);
  const elec = [0, 1, 2].map((j) => { const th = t * 3.2 + j * 2.1 + a * 0.5; return { j, th, front: Math.sin(th) > 0, p: anillos[j](th) }; });
  const bolas = NUC.map((b, i) => ({ i, c: b.c, sx: b.x * Math.cos(a) + b.z * Math.sin(a), sy: b.y, sz: -b.x * Math.sin(a) + b.z * Math.cos(a) })).sort((p, q) => p.sz - q.sz);
  const mitad = (j: number, desde: number) => (
    <g key={`${j}-${desde}`}>
      <path d={poli(rango(30, (u) => anillos[j](desde + u * Math.PI)))} fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
      <path d={poli(rango(30, (u) => anillos[j](desde + u * Math.PI)))} fill="none" stroke="#9AA3B5" strokeWidth={2} strokeLinecap="round" />
    </g>
  );
  const electron = (e: { j: number; p: Pt }) => (
    <g key={`e${e.j}`}>
      <circle cx={e.p[0]} cy={e.p[1]} r={8} fill={P.azul} stroke={INK} strokeWidth={2.2} />
      <circle cx={e.p[0] - 2.5} cy={e.p[1] - 2.5} r={2.4} fill="#FFFFFF" opacity={0.8} />
    </g>
  );
  return (
    <g>
      <path d={`M ${cx} ${base} L ${cx} ${cy + 10}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d={`M ${cx} ${base} L ${cx} ${cy + 10}`} stroke="#7A8296" strokeWidth={4.5} strokeLinecap="round" />
      <path d={`M ${cx - 38} ${base} L ${cx + 38} ${base} L ${cx + 28} ${base - 14} L ${cx - 28} ${base - 14} Z`} fill={MADERA_OSC} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      {[0, 1, 2].map((j) => mitad(j, Math.PI))}
      {elec.filter((e) => !e.front).map(electron)}
      {bolas.map((b) => {
        const esH = b.i === H, sc = esH ? 1 + 0.25 * hl + 0.05 * osc(t, 3) * hl : 1;
        const r = 11 * (1 + b.sz / 140) * sc, x = cx + b.sx, y = cy + b.sy;
        return (
          <g key={b.i}>
            {esH && hl > 0 && <circle cx={x} cy={y} r={r * (1.7 + 0.15 * osc(t, 2.5))} fill={P.rojo} opacity={0.3 * hl} />}
            {esH && hl > 0 && <circle cx={x} cy={y} r={r * (1.35 + 0.1 * osc(t, 2.5, 0.3))} fill="none" stroke={P.amarillo} strokeWidth={1.6} opacity={hl} />}
            <circle cx={x} cy={y} r={r} fill={esH ? b.c : tono(b.c, 1 - 0.35 * hl)} stroke={INK} strokeWidth={1.9} />
            {esH && hl > 0 && <circle cx={x} cy={y} r={r} fill={P.rojo} stroke={INK} strokeWidth={1.9} opacity={hl} />}
            <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.28} fill="#FFFFFF" opacity={0.65} />
          </g>
        );
      })}
      {[0, 1, 2].map((j) => mitad(j, 0))}
      {elec.filter((e) => e.front).map(electron)}
    </g>
  );
};

// ---------- el profe (bata blanca, gafas, bigote canoso, corbata roja) ----------
/** pies en (x, y); mira a la izquierda. mano = punta del marcador en coordenadas de la toma */
const Profe: React.FC<{ x: number; y: number; s?: number; t: number; mano?: Pt; habla?: boolean; camina?: number }> = ({ x, y, s = 1, t, mano, habla, camina = 0 }) => {
  const S: Pt = [-30, -160];
  const Hm: Pt = mano ? [(mano[0] - x) / s, (mano[1] - y) / s] : [-46, -92];
  const vx = Hm[0] - S[0], vy = Hm[1] - S[1], len = Math.max(1, Math.hypot(vx, vy));
  let nx = -vy / len, ny = vx / len;
  if (ny < 0) { nx = -nx; ny = -ny; }
  const puno: Pt = [Hm[0] + 11, Hm[1] + 13];
  const E: Pt = [(S[0] + puno[0]) / 2 + nx * 18, (S[1] + puno[1]) / 2 + ny * 18];
  const f = osc(t, 2) * camina;
  const boca = habla ? 2.5 + Math.abs(osc(t, 3)) * 5 : 2;
  const brazo = `M ${S[0]} ${S[1]} L ${E[0]} ${E[1]} L ${puno[0]} ${puno[1]}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={0} y={0} w={55} />
      <path d={`M -12 -92 L ${-14 + f * 14} -6`} stroke={PANT} strokeWidth={22} strokeLinecap="round" />
      <path d={`M 12 -92 L ${14 - f * 14} -6`} stroke={PANT} strokeWidth={22} strokeLinecap="round" />
      <ellipse cx={-22 + f * 14} cy={-3} rx={19} ry={9} fill={INK} /><ellipse cx={6 - f * 14} cy={-3} rx={19} ry={9} fill={INK} />
      {/* bata */}
      <path d="M -44 -62 Q -50 -170 0 -178 Q 50 -170 44 -62 L 26 -56 L -26 -56 Z" fill={BATA} {...L} strokeWidth={5} />
      <path d="M -14 -176 L 0 -138 L 14 -176 Z" fill={P.celeste} {...L} strokeWidth={3} />
      <path d="M -5 -170 L 5 -170 L 8 -124 L 0 -114 L -8 -124 Z" fill={P.rojo} {...L} strokeWidth={3} />
      <path d="M -14 -176 L -6 -110 L -4 -60 M 14 -176 L 6 -110" fill="none" {...L} strokeWidth={3} />
      <rect x={12} y={-140} width={22} height={22} rx={3} fill={BATA} {...L} strokeWidth={3} />
      <path d="M 18 -140 L 18 -152 M 26 -140 L 28 -150" stroke={P.azul} strokeWidth={4} strokeLinecap="round" />
      <path d="M 26 -140 L 28 -150" stroke={P.rojo} strokeWidth={4} strokeLinecap="round" />
      {/* brazo de atrás */}
      <path d="M 34 -160 Q 50 -122 42 -90" fill="none" stroke={INK} strokeWidth={24} strokeLinecap="round" />
      <path d="M 34 -160 Q 50 -122 42 -90" fill="none" stroke={BATA} strokeWidth={16} strokeLinecap="round" />
      <circle cx={42} cy={-86} r={11} fill={P.piel} {...L} strokeWidth={4} />
      {/* cabeza */}
      <circle cx={0} cy={-215} r={38} fill={P.piel} {...L} strokeWidth={5} />
      <path d="M 10 -246 Q 44 -240 40 -206 Q 38 -188 26 -182 Q 34 -206 22 -222 Q 18 -240 10 -246 Z" fill={CANAS} {...L} strokeWidth={3.5} />
      <circle cx={20} cy={-210} r={8} fill={P.piel} {...L} strokeWidth={3} />
      <ellipse cx={-8} cy={-240} rx={10} ry={5} fill="#FFFFFF" opacity={0.55} />
      <path d="M -36 -212 Q -48 -204 -36 -198" fill={P.piel} {...L} strokeWidth={3.5} />
      <path d="M -34 -229 L -20 -233 M -12 -233 L 2 -229" stroke={CANAS} strokeWidth={5} strokeLinecap="round" />
      <path d="M -34 -229 L -20 -233 M -12 -233 L 2 -229" stroke={INK} strokeWidth={1.5} strokeLinecap="round" />
      <circle cx={-26} cy={-217} r={11} fill="#DFF3FF" opacity={0.6} {...L} strokeWidth={3} />
      <circle cx={-4} cy={-217} r={11} fill="#DFF3FF" opacity={0.6} {...L} strokeWidth={3} />
      <path d="M -15 -218 L -15 -218 M 7 -219 L 16 -222" {...L} strokeWidth={3} />
      <circle cx={-29} cy={-216} r={3.5} fill={INK} /><circle cx={-7} cy={-216} r={3.5} fill={INK} />
      <path d="M -36 -194 Q -26 -202 -16 -196 Q -6 -202 4 -194 Q -6 -188 -16 -192 Q -26 -188 -36 -194 Z" fill={CANAS} {...L} strokeWidth={2.5} />
      <ellipse cx={-17} cy={-183} rx={6} ry={boca} fill="#7A1F2B" {...L} strokeWidth={2.5} />
      {/* brazo que dibuja, con el marcador rojo */}
      <path d={brazo} fill="none" stroke={INK} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
      <path d={brazo} fill="none" stroke={BATA} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${Hm[0]} ${Hm[1]} L ${puno[0] + 6} ${puno[1] + 7}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <path d={`M ${Hm[0] + 2} ${Hm[1] + 2} L ${puno[0] + 6} ${puno[1] + 7}`} stroke={TINTA} strokeWidth={5} strokeLinecap="round" />
      <circle cx={puno[0]} cy={puno[1]} r={11} fill={P.piel} {...L} strokeWidth={4} />
    </g>
  );
};

// ---------- alumnos de espaldas (primer plano) ----------
const Alumno: React.FC<{ x: number; y: number; t: number; pelo: string; ropa: string; mano?: number; coletas?: boolean }> = ({ x, y, t, pelo, ropa, mano = 0, coletas }) => (
  <g transform={`translate(${x} ${y + osc(t, 0.5, azar(x)) * 2})`}>
    <path d="M -72 110 Q -72 42 0 38 Q 72 42 72 110 Z" fill={ropa} {...L} strokeWidth={5} />
    <path d="M -20 40 Q 0 52 20 40" fill="none" stroke={tono(ropa, 0.75)} strokeWidth={5} />
    <circle cx={-35} cy={4} r={9} fill={P.piel} {...L} strokeWidth={3.5} /><circle cx={35} cy={4} r={9} fill={P.piel} {...L} strokeWidth={3.5} />
    {coletas && <g><circle cx={-42} cy={-14} r={15} fill={pelo} {...L} strokeWidth={4} /><circle cx={42} cy={-14} r={15} fill={pelo} {...L} strokeWidth={4} /></g>}
    <circle cx={0} cy={0} r={36} fill={pelo} {...L} strokeWidth={5} />
    <path d="M -14 -24 Q 0 -32 14 -24" fill="none" stroke={tono(pelo, 1.35)} strokeWidth={5} strokeLinecap="round" />
    {mano > 0 && <g>
      <path d={`M 44 50 L ${54 + mano * 6} ${50 - mano * 130}`} stroke={INK} strokeWidth={24} strokeLinecap="round" />
      <path d={`M 44 50 L ${54 + mano * 6} ${50 - mano * 130}`} stroke={ropa} strokeWidth={16} strokeLinecap="round" />
      <circle cx={54 + mano * 6} cy={50 - mano * 130 - 6} r={13} fill={P.piel} {...L} strokeWidth={4} />
    </g>}
  </g>
);

// ================= 1. el profe dibuja el átomo en la pizarra =================
const T1: T = ({ t, d }) => {
  const p = k(t, 0.1, d * 0.85);
  const pen = penDibujo(p);
  const bx = 600 + (pen[0] - DIB.x) * 0.5;
  const levanta = outC(k(t, d * 0.55, d * 0.72));
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 500, y: 285, z: 1.08 }}>
      <Aula t={t} />
      <DibujoAtomo p={p} />
      <ModeloAtomo t={t} a={(t / d) * GIRO_T1} />
      <Profe x={bx} y={490} s={1.3} t={t} mano={pen} habla camina={0.4} />
      <Alumno x={150} y={535} t={t} pelo="#4A2E1A" ropa={P.amarillo} mano={levanta} coletas />
      <Alumno x={370} y={545} t={t + 1} pelo="#1B1430" ropa={P.verde} />
      <Alumno x={610} y={540} t={t + 2} pelo="#C0542A" ropa={P.morado} />
      <Alumno x={830} y={548} t={t + 3} pelo="#3A2416" ropa={P.turquesa} />
      {levanta > 0.6 && <Signos t={t} x={215} y={360} n={2} r={55} desde={d * 0.65} />}
    </Camara>
  );
};

// ================= 2. corte al modelo del escritorio: el profe lo hace girar =================
const giroT2 = (t: number) => GIRO_T1 + t * 2.6 + 3 * outC(k(t, 0.2, 0.8));
const T2: T = ({ t, d }) => {
  const a = giroT2(t);
  const empuja = outC(k(t, 0.05, 0.3)), suelta = io(k(t, 0.4, 0.8));
  const hx = 690 + 60 * empuja - 140 * suelta, hy = 300 + 10 * suelta;
  const rapido = k(t, 0.2, 0.4) * (1 - k(t, 1.2, 1.7));
  return (
    <g>
      <Camara t={t} d={d} de={{ x: 800, y: 300, z: 2.2 }} a={{ x: 810, y: 300, z: 2.6 }} sac={sacude(t, 0.3, 8)}>
        <Aula t={t + 2} />
        <DibujoAtomo p={1} />
        {rapido > 0 && [0, 1, 2, 3].map((i) => {
          const r0 = 74 + i * 7, f0 = -a * 1.6 + i * 1.6;
          return <path key={i} d={poli(rango(14, (u) => [MOD.x + Math.cos(f0 + u * 1.1) * r0, MOD.y + Math.sin(f0 + u * 1.1) * r0 * 0.75]))} fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" opacity={rapido * 0.7} />;
        })}
        <ModeloAtomo t={t} a={a} />
        {suelta < 1 && <g>
          <path d={`M 560 430 Q 620 330 ${hx - 14} ${hy + 4}`} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
          <path d={`M 560 430 Q 620 330 ${hx - 14} ${hy + 4}`} fill="none" stroke={BATA} strokeWidth={22} strokeLinecap="round" />
          <path d={`M ${hx - 4} ${hy} L ${hx + 16} ${hy - 4}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <path d={`M ${hx - 4} ${hy} L ${hx + 16} ${hy - 4}`} stroke={P.piel} strokeWidth={5} strokeLinecap="round" />
          <circle cx={hx - 6} cy={hy + 2} r={12} fill={P.piel} stroke={INK} strokeWidth={3} />
        </g>}
      </Camara>
      <Onoma t={t} cuando={0.3} texto="¡ZUM!" x={230} y={140} size={80} />
    </g>
  );
};

// ================= 3. zoom a una partícula del núcleo que se enciende en rojo =================
const T3: T = ({ t, d }) => {
  const hb = NUC[H];
  let aF = Math.atan2(-hb.x, hb.z);
  while (aF < GIRO_T2 + 1.2) aF += Math.PI * 2;
  const a = lerp(GIRO_T2, aF, outC(k(t, 0, 0.9)));
  const hl = k(t, 0.9, 1.2);
  return (
    <g>
      <Camara t={t} d={d} de={{ x: 810, y: 300, z: 2.6 }} a={{ x: 810, y: 300, z: 4.4 }}>
        <Aula t={t + 4} />
        <DibujoAtomo p={1} />
        <ModeloAtomo t={t + 2} a={a} hl={hl} />
      </Camara>
      {/* electrones que pasan zumbando por delante */}
      {[0, 1].map((j) => {
        const q = k(t, 0.1 + j * 0.3, 0.6 + j * 0.3);
        if (q <= 0 || q >= 1) return null;
        const x = j ? lerp(1080, -120, q) : lerp(-120, 1080, q), y = (j ? 470 : 130) + Math.sin(q * Math.PI) * (j ? -40 : 40);
        const dir = j ? 1 : -1;
        return (
          <g key={j}>
            {[0, 1, 2].map((i) => <line key={i} x1={x + dir * 50} y1={y - 18 + i * 18} x2={x + dir * (130 + i * 30)} y2={y - 18 + i * 18} stroke={P.celeste} strokeWidth={7} strokeLinecap="round" />)}
            <circle cx={x} cy={y} r={36} fill={P.azul} stroke={INK} strokeWidth={6} />
            <circle cx={x - 11} cy={y - 11} r={10} fill="#FFFFFF" opacity={0.75} />
          </g>
        );
      })}
      {hl > 0 && <g opacity={hl} transform={`rotate(${t * 25} 480 300)`}>
        {Array.from({ length: 12 }, (_, i) => {
          const an = (i / 12) * Math.PI * 2, r0 = 105 + osc(t, 2, i / 12) * 6;
          return <line key={i} x1={480 + Math.cos(an) * r0} y1={300 + Math.sin(an) * r0} x2={480 + Math.cos(an) * (r0 + 40)} y2={300 + Math.sin(an) * (r0 + 40)} stroke={P.amarillo} strokeWidth={9} strokeLinecap="round" />;
        })}
      </g>}
      {hl > 0 && <Brillos t={t} x={480} y={300} r={175} n={7} />}
      {hl > 0 && <Signos t={t} x={480} y={290} n={3} r={215} desde={1.05} />}
      <Vineta fuerza={0.25 + 0.3 * hl} />
    </g>
  );
};

// ================= 4. detalle: el marcador escribe y subraya la palabra =================
const puntaT4 = (t: number): Pt => {
  if (t < 0.15) return linea([840, 340], garabato(0), outC(k(t, 0, 0.15)));
  if (t < 0.85) return garabato(k(t, 0.15, 0.85));
  if (t < 0.95) return linea(garabato(1), SUB1[0], io(k(t, 0.85, 0.95)));
  if (t < 1.3) return linea(SUB1[0], SUB1[1], k(t, 0.95, 1.3));
  if (t < 1.4) return linea(SUB1[1], SUB2[0], io(k(t, 1.3, 1.4)));
  if (t < 1.7) return linea(SUB2[0], SUB2[1], k(t, 1.4, 1.7));
  return linea(SUB2[1], [860, 360], io(k(t, 1.75, 2.1)));
};
const T4: T = ({ t, d }) => {
  const esc = k(t, 0.15, 0.85), s1 = k(t, 0.95, 1.3), s2 = k(t, 1.4, 1.7);
  const [mx, my] = puntaT4(t);
  const fin = k(t, 1.7, 1.9);
  return (
    <Camara t={t} d={d} de={{ x: 650, y: 215, z: 2.0 }} a={{ x: 668, y: 228, z: 2.3 }}>
      <Aula t={t + 6} />
      <DibujoAtomo p={1} />
      <path d="M 578 196 Q 596 204 603 222" fill="none" stroke={TINTA} strokeWidth={4} strokeLinecap="round" />
      <path d="M 594 218 L 604 226 L 608 212" fill="none" stroke={TINTA} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      {esc > 0 && <path d={poli(rango(Math.ceil(esc * 160) + 1, (u) => garabato(u * esc)))} fill="none" stroke={TINTA} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />}
      {s1 > 0 && <path d={poli([SUB1[0], linea(SUB1[0], SUB1[1], s1)])} stroke={TINTA} strokeWidth={5} strokeLinecap="round" />}
      {s2 > 0 && <path d={poli([SUB2[0], linea(SUB2[0], SUB2[1], s2)])} stroke={TINTA} strokeWidth={5} strokeLinecap="round" />}
      {fin > 0 && <g opacity={fin}><Brillos t={t} x={688} y={240} r={105} n={6} /></g>}
      {/* mano del profe con el marcador rojo */}
      <g>
        <path d={`M ${mx + 30} ${my + 34} L ${mx + 140} ${my + 210}`} stroke={INK} strokeWidth={38} strokeLinecap="round" />
        <path d={`M ${mx + 30} ${my + 34} L ${mx + 140} ${my + 210}`} stroke={BATA} strokeWidth={30} strokeLinecap="round" />
        <path d={`M ${mx + 22} ${my + 52} L ${mx + 50} ${my + 36}`} stroke={INK} strokeWidth={3} strokeLinecap="round" />
        <path d={`M ${mx} ${my} L ${mx + 30} ${my + 32}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <path d={`M ${mx + 2} ${my + 2} L ${mx + 30} ${my + 32}`} stroke={TINTA} strokeWidth={8} strokeLinecap="round" />
        <path d={`M ${mx + 8} ${my + 8} L ${mx + 12} ${my + 12}`} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
        <circle cx={mx} cy={my} r={2.5} fill="#7A1020" />
        <ellipse cx={mx + 22} cy={my + 26} rx={15} ry={13} fill={P.piel} stroke={INK} strokeWidth={3} />
        <path d={`M ${mx + 12} ${my + 20} Q ${mx + 8} ${my + 28} ${mx + 16} ${my + 32}`} fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      </g>
    </Camara>
  );
};

export const TOMAS: React.FC<{ t: number; d: number }>[] = [T1, T2, T3, T4];

export const SFX = [
  { s: "chirp", toma: 0, t: 0.15, v: 0.5 }, { s: "chirp", toma: 0, t: 0.8, v: 0.5 }, { s: "chirp", toma: 0, t: 1.3, v: 0.5 },
  { s: "click", toma: 1, t: 0.1 }, { s: "whoosh", toma: 1, t: 0.3 },
  { s: "whoosh", toma: 2, t: 0.05, v: 0.7 }, { s: "whoosh", toma: 2, t: 0.4, v: 0.5 }, { s: "ding", toma: 2, t: 0.9 },
  { s: "chirp", toma: 3, t: 0.2, v: 0.6 }, { s: "chirp", toma: 3, t: 0.95, v: 0.6 }, { s: "chirp", toma: 3, t: 1.4, v: 0.6 }, { s: "ding", toma: 3, t: 1.75 },
];
