// Pregunta 4 (Biblia): un hombre huye en barco desde un puerto antiguo. 4 tomas de un mismo mini video.
import React from "react";
import { INK, P, k, io, outC, pop, lerp, osc, azar, tono, sacude, Camara, Cielo, CIELO_DIA, Sol, Nube, Olas, Onoma, Vineta, Persona } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= lugar, hora y personajes (iguales en las 4 tomas) =================
const MAD = "#9A5B2A", MAD_CL = "#C58A4A", MAD_OS = "#6E3E1C";
const CUERDA = "#D9B27A";
const VELA = "#FFF4DC";
const NUBE_OSC = "#6A7490";
const PIEDRA = ["#F2D08A", "#E8B86A", "#F6E0B0"];
const HORIZ = 330;
// el pasajero (Jonás): túnica turquesa, manto café, barba castaña
const J = { piel: P.piel, tunica: P.turquesa, manto: "#B5763A", pelo: "#4A2E1A" };
// el marino: camisa naranja y pañuelo rojo
const M = { piel: P.pielMorena, ropa: P.naranja, pantalon: "#3B3F6B", pelo: "#2A1A10" };
const Panuelo = (
  <g>
    <path d="M 36 -226 L 62 -214 L 54 -198 Z" fill={P.rojo} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -42 -220 Q -42 -258 0 -258 Q 42 -258 42 -220 Q 0 -234 -42 -220 Z" fill={P.rojo} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {[-22, 0, 22].map((x) => <circle key={x} cx={x} cy={-244} r={4} fill="#FFFFFF" />)}
  </g>
);

const ondas = (x0: number, x1: number, y: number, a: number, fase: number) => {
  let d = `M ${x0 - fase} ${y}`;
  for (let x = x0 - fase; x < x1; x += 50) d += ` q 12.5 ${-a} 25 0 q 12.5 ${a} 25 0`;
  return d;
};

const Cuerda: React.FC<{ d: string }> = ({ d }) => (
  <g fill="none" strokeLinecap="round">
    <path d={d} stroke={INK} strokeWidth={18} />
    <path d={d} stroke={CUERDA} strokeWidth={10} />
    <path d={d} stroke={tono(CUERDA, 0.72)} strokeWidth={10} strokeDasharray="5 11" />
  </g>
);

const Gaviota: React.FC<{ x: number; y: number; s?: number; t: number; f?: number }> = ({ x, y, s = 1, t, f = 0 }) => {
  const a = osc(t, 2.2, f) * 14;
  const ala = `M -44 ${-6 - a} Q -22 ${-20 - a * 0.5} 0 0 Q 22 ${-20 - a * 0.5} 44 ${-6 - a}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={ala} fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
      <path d={ala} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx={0} cy={2} rx={11} ry={7} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
    </g>
  );
};

const Palmera: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => {
  const m = osc(t, 0.6, x * 0.01) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 0 0 Q -10 -60 6 -120" stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d="M 0 0 Q -10 -60 6 -120" stroke="#B8742A" strokeWidth={13} fill="none" strokeLinecap="round" />
      <g transform={`rotate(${m} 6 -120)`}>
        {[-170, -130, -90, -50, -10].map((a, i) => {
          const cx = 6 + Math.cos((a * Math.PI) / 180) * 40, cy = -120 + Math.sin((a * Math.PI) / 180) * 40;
          return <ellipse key={i} cx={cx} cy={cy} rx={46} ry={13} fill={i % 2 ? P.verde : P.verdeOsc} {...L} strokeWidth={4} transform={`rotate(${a} ${cx} ${cy})`} />;
        })}
      </g>
    </g>
  );
};

const Brillitos: React.FC<{ t: number; y: number }> = ({ t, y }) => (
  <g>{Array.from({ length: 16 }, (_, i) => {
    const x = azar(i + 30) * 1500 - 300 + osc(t, 0.4, azar(i)) * 12, yy = y + 14 + azar(i + 60) * 130;
    return <line key={i} x1={x} y1={yy} x2={x + 26 + azar(i + 2) * 20} y2={yy} stroke={tono(P.mar, 1.35)} strokeWidth={4} strokeLinecap="round" />;
  })}</g>
);

/** cielo de mediodía y mar (vista lateral del puerto) */
const Fondo: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Cielo colores={CIELO_DIA} hasta={HORIZ} />
    <Sol x={820} y={100} r={55} t={t} />
    <Nube x={260} y={80} s={0.9} t={t} vel={10} />
    <Nube x={640} y={160} s={0.6} t={t} vel={6} />
    <Nube x={1080} y={70} s={0.8} t={t} vel={-5} />
    <rect x={-420} y={HORIZ} width={1800} height={800} fill={P.mar} stroke={INK} strokeWidth={5} />
    <Brillitos t={t} y={HORIZ} />
  </g>
);

/** el pueblo del puerto sobre la colina */
const CASAS: [number, number, number, number][] = [[-370, 110, 150, 0], [-255, 95, 195, 1], [-150, 100, 130, 2], [-45, 80, 165, 0], [40, 95, 112, 1], [140, 80, 86, 2], [225, 70, 62, 0]];
const Ciudad: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <path d={`M -420 ${HORIZ + 15} L -420 200 Q -260 165 -120 205 Q 20 245 150 295 Q 230 325 320 ${HORIZ + 15} Z`} fill="#D9A45A" {...L} />
    {CASAS.map(([x, w, h, c], i) => {
      const y = HORIZ + 15 - h;
      return (
        <g key={i}>
          {i === 1 && <path d={`M ${x + 10} ${y - 8} Q ${x + w / 2} ${y - 80} ${x + w - 10} ${y - 8} Z`} fill={P.turquesa} {...L} />}
          <rect x={x} y={y} width={w} height={h} fill={PIEDRA[c]} {...L} />
          <rect x={x - 6} y={y - 10} width={w + 12} height={14} rx={4} fill={tono(PIEDRA[c], 0.85)} {...L} strokeWidth={4} />
          <rect x={x + w * 0.2} y={y + 24} width={w * 0.22} height={24} rx={6} fill="#5A3418" {...L} strokeWidth={3} />
          <rect x={x + w * 0.58} y={y + 24} width={w * 0.22} height={24} rx={6} fill="#5A3418" {...L} strokeWidth={3} />
          {h > 100 && <path d={`M ${x + w * 0.38} ${HORIZ + 15} L ${x + w * 0.38} ${HORIZ - 15} Q ${x + w * 0.5} ${HORIZ - 38} ${x + w * 0.62} ${HORIZ - 15} L ${x + w * 0.62} ${HORIZ + 15} Z`} fill="#5A3418" {...L} strokeWidth={3} />}
        </g>
      );
    })}
    <rect x={-420} y={HORIZ + 12} width={760} height={16} fill={P.arena} {...L} strokeWidth={4} />
    <Palmera x={120} y={HORIZ + 18} s={0.8} t={t} />
    <Palmera x={300} y={HORIZ + 20} s={0.7} t={t + 0.4} />
  </g>
);

/** muelle de madera con bolardo, rollo de cuerda, cajas y barril */
const Muelle: React.FC = () => (
  <g>
    {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-390 + i * 105} y={430} width={26} height={120} fill={MAD_OS} {...L} />)}
    <rect x={-430} y={438} width={910} height={32} fill={MAD} {...L} />
    <rect x={-430} y={416} width={910} height={24} rx={4} fill={MAD_CL} {...L} />
    {Array.from({ length: 15 }, (_, i) => <line key={i} x1={-400 + i * 60} y1={420} x2={-400 + i * 60} y2={436} stroke={tono(MAD_CL, 0.75)} strokeWidth={4} />)}
    <rect x={438} y={384} width={28} height={40} rx={6} fill={MAD_OS} {...L} />
    <ellipse cx={452} cy={384} rx={20} ry={8} fill={MAD} {...L} strokeWidth={4} />
    <ellipse cx={210} cy={422} rx={42} ry={14} fill={CUERDA} {...L} />
    <ellipse cx={210} cy={418} rx={28} ry={9} fill="none" stroke={tono(CUERDA, 0.7)} strokeWidth={4} />
    <ellipse cx={210} cy={416} rx={14} ry={5} fill={tono(CUERDA, 0.6)} />
    <rect x={-110} y={356} width={72} height={64} rx={6} fill={MAD_CL} {...L} />
    <path d="M -104 362 L -44 414 M -44 362 L -104 414" stroke={MAD} strokeWidth={6} strokeLinecap="round" />
    <rect x={-60} y={378} width={56} height={42} rx={6} fill="#D9A45A" {...L} />
    <rect x={40} y={364} width={56} height={58} rx={16} fill={MAD} {...L} />
    {[378, 406].map((y) => <rect key={y} x={38} y={y} width={60} height={7} fill={P.grisOsc} />)}
  </g>
);

/** Jonás pequeño de pie en la cubierta (pies en 0,0; el casco le tapa las piernas) */
const JonasMini: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`rotate(${osc(t, 0.9) * 3} 0 0)`}>
    <path d="M -28 4 Q -30 -58 0 -62 Q 30 -58 28 4 Z" fill={J.tunica} {...L} strokeWidth={4} />
    <path d="M -26 -30 Q -12 -58 14 -62 L 22 -56 Q 0 -48 -18 -6 Z" fill={J.manto} {...L} strokeWidth={3} />
    <circle cx={0} cy={-86} r={26} fill={J.piel} {...L} strokeWidth={4} />
    <path d="M -26 -90 Q -28 -116 0 -116 Q 28 -116 26 -90 Q 14 -102 0 -100 Q -14 -102 -26 -90 Z" fill={J.pelo} {...L} strokeWidth={3} />
    <path d="M -24 -80 Q -24 -52 0 -50 Q 24 -52 24 -80 Q 12 -68 0 -72 Q -12 -68 -24 -80 Z" fill={J.pelo} {...L} strokeWidth={3} />
    <circle cx={4} cy={-88} r={3.5} fill={INK} /><circle cx={16} cy={-88} r={3.5} fill={INK} />
  </g>
);

/** el barco antiguo (proa a la derecha). y = línea del agua. vela = 0 floja → 1 inflada */
const Barco: React.FC<{ x: number; y: number; s?: number; rot?: number; vela?: number; t: number; agua?: boolean }> = ({ x, y, s = 1, rot = 0, vela = 0, t, agua = true }) => {
  const c = 30 + vela * 70;
  const fl = osc(t, 1.6) * 10;
  const fase = (t * 40) % 50;
  const bajo = (xx: number) => { const u = (xx + 150) / 300; return -160 + c * 2 * u * (1 - u); };
  const borde = `M -160 -385 L 160 -385 Q ${172 + vela * 18} -270 150 -160 Q 0 ${-160 + c} -150 -160 Q ${-170 + vela * 10} -270 -160 -385 Z`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-12} y={-440} width={24} height={360} fill={MAD_OS} {...L} />
      <path d={`M 12 -436 Q 50 ${-446 + fl} 92 ${-430 + fl} Q 52 ${-418 + fl * 0.5} 12 -408 Z`} fill={P.amarillo} {...L} strokeWidth={4} />
      <path d="M 0 -420 L 300 -175 M 0 -420 L -305 -160" stroke={INK} strokeWidth={3} />
      <path d={borde} fill={VELA} />
      {[-110, -10, 90].map((x0) => <path key={x0} d={`M ${x0} -385 L ${x0 + 40} -385 L ${x0 + 40} ${bajo(x0 + 40)} L ${x0} ${bajo(x0)} Z`} fill={P.rojo} />)}
      <path d={borde} fill="none" {...L} strokeWidth={6} />
      <rect x={-175} y={-400} width={350} height={20} rx={10} fill={MAD} {...L} />
      <g transform="translate(-90 -96)"><JonasMini t={t} /></g>
      <path d="M -262 -100 L 238 -100 Q 290 -108 302 -170 Q 308 -206 334 -200 Q 352 -176 324 -130 Q 292 -24 180 40 L -180 40 Q -282 4 -302 -100 Q -310 -150 -326 -186 Q -292 -184 -282 -140 Q -274 -108 -262 -100 Z" fill={MAD} {...L} strokeWidth={7} />
      <path d="M -290 -56 Q 0 -42 296 -70 M -262 -10 Q 0 2 262 -18" stroke={MAD_OS} strokeWidth={5} fill="none" />
      <rect x={-262} y={-114} width={500} height={16} rx={8} fill={MAD_CL} {...L} />
      {[-210, -134, -58, 18, 94, 170].map((xx, i) => (
        <g key={xx}>
          <circle cx={xx} cy={-74} r={21} fill={[P.amarillo, P.rojo, P.azul][i % 3]} {...L} strokeWidth={4} />
          <circle cx={xx} cy={-74} r={6} fill={P.gris} stroke={INK} strokeWidth={3} />
        </g>
      ))}
      <ellipse cx={268} cy={-128} rx={15} ry={10} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
      <circle cx={273} cy={-128} r={5} fill={INK} />
      {agua && (
        <g>
          <path d={`${ondas(-370, 390, 4, 10, fase)} l 0 70 L ${-370 - fase} 74 Z`} fill={P.mar} />
          <path d={ondas(-370, 390, 4, 10, fase)} fill="none" stroke="#DFF4FF" strokeWidth={5} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/** Jonás de medio cuerpo, grande (origen = abajo del pecho) */
const Jonas: React.FC<{ t: number; miedo: number }> = ({ t, miedo }) => {
  const m = miedo;
  const ex = 6 + m * 3;
  const boca = 8 + m * 12 + osc(t, 5) * 2 * m;
  return (
    <g>
      <path d="M -130 60 Q -132 -110 0 -128 Q 132 -110 130 60 Z" fill={J.tunica} {...L} strokeWidth={6} />
      <path d="M -122 -40 Q -70 -118 20 -126 L 64 -112 Q -24 -96 -98 30 Z" fill={J.manto} {...L} strokeWidth={5} />
      <rect x={-26} y={-168} width={52} height={50} fill={J.piel} {...L} strokeWidth={5} />
      <circle cx={-82} cy={-225} r={17} fill={J.piel} {...L} />
      <circle cx={82} cy={-225} r={17} fill={J.piel} {...L} />
      <circle cx={0} cy={-230} r={82} fill={J.piel} {...L} strokeWidth={6} />
      <path d="M -84 -240 Q -90 -322 0 -318 Q 90 -322 84 -240 Q 62 -282 0 -280 Q -62 -282 -84 -240 Z" fill={J.pelo} {...L} />
      <path d="M -80 -215 Q -84 -128 0 -118 Q 84 -128 80 -215 Q 62 -170 32 -178 Q 0 -166 -32 -178 Q -62 -170 -80 -215 Z" fill={J.pelo} {...L} />
      <ellipse cx={4} cy={-156} rx={13 + m * 3} ry={boca} fill="#7A1F2B" stroke={INK} strokeWidth={4} />
      <path d="M -34 -184 Q 4 -198 42 -184" stroke={J.pelo} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M 6 -218 Q 24 -200 8 -194" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      {[-30, 34].map((x, i) => (
        <g key={i}>
          <ellipse cx={x} cy={-228} rx={17 + m * 4} ry={20 + m * 7} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
          <circle cx={x + ex} cy={-226} r={9 - m * 3} fill={INK} />
        </g>
      ))}
      <path d={`M -54 ${-256 + m * 2} Q -32 ${-264 - m * 6} -10 ${-260 - m * 12}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d={`M 12 ${-260 - m * 12} Q 34 ${-264 - m * 6} 58 ${-256 + m * 2}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
      {[0, 1].map((i) => {
        const f = (t * 0.9 + i * 0.5) % 1, x = i ? 70 : -72, y = -268 + f * 70;
        return <path key={i} d={`M ${x} ${y - 14} Q ${x + 10} ${y + 2} ${x} ${y + 8} Q ${x - 10} ${y + 2} ${x} ${y - 14} Z`} fill={P.celeste} stroke={INK} strokeWidth={3} opacity={m * (1 - f * 0.6)} />;
      })}
    </g>
  );
};

// ================= toma 1: el marino suelta la cuerda gruesa =================
const SUELTA = 0.6, CAE = 1.35;
const T1: T = ({ t, d }) => {
  const bx = 820 + k(t, 1.1, d) * 18;
  const S = { x: bx - 290 * 0.9, y: 471 - 112 * 0.9 };
  const brazo = t < SUELTA ? 0.35 : lerp(0.35, 1.05, outC(k(t, SUELTA, SUELTA + 0.25)));
  const H = { x: 330 + (52 + 3.5) * 0.85, y: 430 + (-96 - 24.5) * 0.85 };
  const W = { x: 515, y: 492 };
  const p = k(t, SUELTA, CAE);
  const E = t < SUELTA ? H : { x: lerp(H.x, W.x, p), y: lerp(H.y, W.y, p * p) - Math.sin(p * Math.PI) * 70 + (t > CAE ? osc(t, 1.2) * 3 : 0) };
  const sag = t < SUELTA ? 18 + osc(t, 1.2) * 6 : lerp(18, 90, p);
  const cuerda = `M ${S.x} ${S.y} Q ${(S.x + E.x) / 2} ${(S.y + E.y) / 2 + sag} ${E.x} ${E.y}`;
  const tt = t - CAE;
  return (
    <Camara t={t} d={d} de={{ x: 430, y: 330, z: 1.4 }} a={{ x: 470, y: 320, z: 1.55 }} sac={sacude(t, CAE, 6)}>
      <Fondo t={t} />
      <Ciudad t={t} />
      <Barco x={bx} y={471} s={0.9} rot={osc(t, 0.5) * 1.2} vela={k(t, 1.1, d) * 0.4} t={t} />
      <Muelle />
      <Persona x={330} y={430} s={0.85} t={t} piel={M.piel} ropa={M.ropa} pantalon={M.pantalon} pelo={M.pelo} brazo={brazo} boca={t < SUELTA ? "o" : "feliz"} gorro={Panuelo} />
      <Olas t={t} y={482} alto={18} vel={0.8} />
      <Cuerda d={cuerda} />
      {tt > 0 && tt < 0.7 && (
        <g>
          <ellipse cx={W.x} cy={W.y + 6} rx={20 + tt * 140} ry={6 + tt * 30} fill="none" stroke="#DFF4FF" strokeWidth={6} opacity={1 - tt / 0.7} />
          {Array.from({ length: 9 }, (_, i) => {
            const a = Math.PI * (0.15 + (0.7 * i) / 8), v = 180 + azar(i + 3) * 120;
            return <circle key={i} cx={W.x + Math.cos(a) * v * tt} cy={W.y - Math.sin(a) * v * tt * 1.6 + 700 * tt * tt} r={8} fill="#DFF4FF" stroke={INK} strokeWidth={3} opacity={1 - tt / 0.7} />;
          })}
        </g>
      )}
      <Gaviota x={lerp(150, 330, k(t, 0, d))} y={175} s={0.8} t={t} />
      <Onoma t={t} cuando={CAE} texto="¡PLOF!" x={620} y={220} size={60} rot={8} />
    </Camara>
  );
};

// ================= toma 2: el barco se aleja lentamente de la costa =================
const T2: T = ({ t, d }) => {
  const pp = k(t, 0, d);
  const bx = lerp(838, 900, pp), by = lerp(471, 430, pp), bs = lerp(0.9, 0.68, pp);
  const S = { x: bx - 290 * bs, y: by - 112 * bs };
  const popa = bx - 330 * bs;
  return (
    <Camara t={t} d={d} de={{ x: 470, y: 320, z: 1.0 }} a={{ x: 560, y: 310, z: 0.9 }}>
      <Fondo t={t + 2} />
      <Ciudad t={t + 2} />
      <Barco x={bx} y={by} s={bs} rot={osc(t, 0.5, 0.3) * 2} vela={0.4 + io(pp) * 0.6} t={t + 2} />
      <Cuerda d={`M ${S.x} ${S.y} Q ${S.x - 30} ${S.y + 60} ${S.x - 70} ${by + 24}`} />
      {Array.from({ length: 7 }, (_, i) => {
        const f = (t * 1.2 + i / 7) % 1, xx = popa - 10 - f * 280;
        return <path key={i} d={`M ${xx} ${by + 10 + (i % 2) * 14} q 20 -8 40 0`} stroke="#E6F6FF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={1 - f} />;
      })}
      <Muelle />
      <Persona x={330} y={430} s={0.85} t={t} piel={M.piel} ropa={M.ropa} pantalon={M.pantalon} pelo={M.pelo} brazo={0.85 + osc(t, 1.6) * 0.15} boca="feliz" gorro={Panuelo} />
      <Olas t={t + 2} y={482} alto={18} vel={0.8} />
      <Gaviota x={lerp(330, 560, pp)} y={170 + osc(t, 0.7) * 10} s={0.8} t={t + 2} />
      <Gaviota x={lerp(120, 300, pp)} y={110} s={0.6} t={t} f={0.4} />
    </Camara>
  );
};

// ================= toma 3: el hombre mira al horizonte con miedo =================
const T3: T = ({ t, d }) => {
  const m = outC(k(t, 0.15, 0.9));
  const incl = osc(t, 0.5) * 2.5;
  const tiembla = osc(t, 7) * 3 * m;
  const bajoV = (x: number) => { const u = (x - 620) / 370; return 120 + 2 * u * (1 - u) * 44; };
  const velaD = "M 610 -140 L 1010 -140 L 990 120 Q 805 164 620 120 Z";
  return (
    <g>
      <Camara t={t} d={d} de={{ x: 450, y: 320, z: 1.05 }} a={{ x: 430, y: 300, z: 1.35 }}>
        <g transform={`rotate(${incl} 480 360)`}>
          <Cielo colores={CIELO_DIA} hasta={360} />
          <Sol x={140} y={90} r={45} t={t + 4} />
          <Nube x={330} y={110} s={0.7} t={t} vel={8} />
          <Nube x={lerp(700, 680, k(t, 0, d))} y={315} s={0.45 + 0.25 * m} color={NUBE_OSC} />
          <rect x={-420} y={360} width={1800} height={700} fill={P.mar} stroke={INK} strokeWidth={5} />
          <g transform={`translate(${-k(t, 0, d) * 30} 0)`}>
            <path d="M 20 362 Q 60 326 120 334 Q 180 320 260 362 Z" fill="#D9A45A" {...L} strokeWidth={4} />
            {[[70, 18, 22], [92, 14, 30], [110, 20, 18], [134, 12, 26], [150, 18, 16]].map(([x, w, h], i) => <rect key={i} x={x} y={338 - h} width={w} height={h} fill={PIEDRA[i % 3]} stroke={INK} strokeWidth={3} />)}
          </g>
          <Brillitos t={t + 4} y={360} />
          <Gaviota x={lerp(620, 560, k(t, 0, d))} y={200} s={0.6} t={t} f={0.3} />
        </g>
        <rect x={772} y={-200} width={36} height={700} fill={MAD_OS} {...L} />
        <path d={velaD} fill={VELA} />
        {[680, 800, 920].map((x0) => <path key={x0} d={`M ${x0} -140 L ${x0 + 50} -140 L ${x0 + 50} ${bajoV(x0 + 50)} L ${x0} ${bajoV(x0)} Z`} fill={P.rojo} />)}
        <path d={velaD} fill="none" {...L} strokeWidth={6} />
        <path d="M 800 110 L 1040 470" stroke={INK} strokeWidth={4} />
        <g transform={`translate(${400 + tiembla} 520)`}>
          <Jonas t={t} miedo={m} />
          <path d="M -104 -100 Q -140 -90 -150 -58 M 104 -100 Q 140 -90 150 -58" stroke={INK} strokeWidth={36} fill="none" strokeLinecap="round" />
          <path d="M -104 -100 Q -140 -90 -150 -58 M 104 -100 Q 140 -90 150 -58" stroke={J.tunica} strokeWidth={26} fill="none" strokeLinecap="round" />
          {[0, 1, 2].map((i) => {
            const a = ((-60 + i * 22) * Math.PI) / 180;
            return <path key={i} d={`M ${Math.cos(a) * 112} ${-230 + Math.sin(a) * 112} L ${Math.cos(a) * 140} ${-230 + Math.sin(a) * 140}`} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={m} />;
          })}
          {[0, 1, 2].map((i) => {
            const a = ((-120 - i * 22) * Math.PI) / 180;
            return <path key={`b${i}`} d={`M ${Math.cos(a) * 112} ${-230 + Math.sin(a) * 112} L ${Math.cos(a) * 140} ${-230 + Math.sin(a) * 140}`} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={m} />;
          })}
        </g>
        <rect x={-200} y={486} width={1400} height={300} fill={MAD} {...L} />
        {[524, 562, 600].map((y) => <line key={y} x1={-200} y1={y} x2={1200} y2={y} stroke={MAD_OS} strokeWidth={5} />)}
        <rect x={-200} y={452} width={1400} height={36} rx={10} fill={MAD_CL} {...L} strokeWidth={6} />
        {[120, 690, 860].map((x) => <circle key={x} cx={x} cy={470} r={5} fill={MAD_OS} />)}
        <g transform={`translate(${400 + tiembla} 0)`}>
          {[-150, 150].map((x) => (
            <g key={x}>
              <circle cx={x} cy={462} r={24} fill={J.piel} {...L} />
              {[-10, 0, 10].map((f) => <line key={f} x1={x + f} y1={470} x2={x + f} y2={482} stroke={INK} strokeWidth={3} strokeLinecap="round" />)}
            </g>
          ))}
        </g>
      </Camara>
      <Vineta fuerza={0.15 + 0.3 * m} />
    </g>
  );
};

// ================= toma 4: las olas golpean el casco =================
const GOLPES = [0.3, 0.9, 1.5];
const T4: T = ({ t, d }) => {
  const sac: [number, number] = [0, 0];
  GOLPES.forEach((g, i) => { const s = sacude(t, g, i === 1 ? 7 : 12); sac[0] += s[0]; sac[1] += s[1]; });
  const jolt = GOLPES.reduce((a, g) => a + Math.sin(k(t, g, g + 0.5) * Math.PI) * 2.2, 0);
  const H = { x: 795, y: 428 };
  return (
    <Camara t={t} d={d} de={{ x: 560, y: 330, z: 1.25 }} a={{ x: 610, y: 335, z: 1.4 }} sac={sac}>
      <Cielo colores={CIELO_DIA} hasta={300} />
      <Sol x={880} y={95} r={45} t={t + 6} />
      <Nube x={840} y={170} s={0.7} t={t} vel={8} />
      <Nube x={300} y={120} s={0.8} t={t} vel={6} />
      <rect x={-420} y={300} width={1800} height={800} fill={P.mar} stroke={INK} strokeWidth={5} />
      <Brillitos t={t + 6} y={300} />
      <Barco x={380} y={430} s={1.5} rot={osc(t, 0.7) * 1.2 - jolt} vela={1} t={t + 6} agua={false} />
      {GOLPES.map((g, i) => {
        if (t < g - 0.4 || t > g + 0.3) return null;
        const ap = io(k(t, g - 0.4, g));
        const cx = lerp(1100, 820, ap);
        const h = t < g ? lerp(30, 100, ap) : lerp(100, 0, k(t, g, g + 0.3));
        return (
          <g key={i}>
            <path d={`M ${cx - 150} 500 Q ${cx - 60} 500 ${cx - 25} ${500 - h} Q ${cx + 5} ${500 - h - 22} ${cx + 40} ${500 - h + 12} Q ${cx + 90} 500 ${cx + 170} 500 Z`} fill={tono(P.mar, 1.12)} {...L} />
            {[0, 1, 2].map((j) => <circle key={j} cx={cx - 22 + j * 18} cy={500 - h - 8 + j * 6} r={13 - j * 2} fill="#FFFFFF" stroke={INK} strokeWidth={3} />)}
          </g>
        );
      })}
      <Olas t={t} y={468} alto={22} vel={2} />
      {GOLPES.map((g, gi) => {
        const tt = t - g;
        if (tt < 0 || tt > 0.7) return null;
        const sc = pop(t, g, 0.2), op = 1 - k(t, g + 0.15, g + 0.5);
        const corona = Array.from({ length: 13 }, (_, j) => {
          const a = Math.PI - (j * Math.PI) / 12, r = j % 2 ? 40 : 110 * (0.7 + 0.3 * azar(j + gi * 7));
          return `${j ? "L" : "M"} ${Math.cos(a) * r * 1.1} ${-Math.sin(a) * r}`;
        }).join(" ") + " Z";
        return (
          <g key={`s${gi}`}>
            <g transform={`translate(${H.x} ${H.y}) scale(${sc})`} opacity={op}>
              <path d={corona} fill="#FFFFFF" {...L} />
            </g>
            {Array.from({ length: 12 }, (_, i) => {
              const a = Math.PI * (0.2 + 0.6 * azar(i + gi * 13)), v = 380 + azar(i + 5 + gi) * 300;
              return <circle key={i} cx={H.x + Math.cos(a) * v * tt * 0.8} cy={H.y - Math.sin(a) * v * tt + 1100 * tt * tt} r={(9 + azar(i) * 8) * (1 - tt * 0.7)} fill="#DFF4FF" stroke={INK} strokeWidth={3} />;
            })}
          </g>
        );
      })}
      <Onoma t={t} cuando={GOLPES[0]} texto="¡SPLASH!" x={600} y={190} size={70} rot={-8} />
    </Camara>
  );
};

export const TOMAS: T[] = [T1, T2, T3, T4];

/** sonidos de las tomas: toma = 0..3, t = segundos dentro de la toma */
export const SFX: { s: string; toma: number; t: number; v?: number }[] = [
  { s: "whoosh", toma: 0, t: SUELTA },
  { s: "golpe", toma: 0, t: CAE, v: 0.6 },
  { s: "campana", toma: 1, t: 0.2, v: 0.7 },
  { s: "chirp", toma: 1, t: 0.9, v: 0.6 },
  { s: "wah", toma: 2, t: 0.5, v: 0.6 },
  { s: "golpe", toma: 3, t: GOLPES[0], v: 0.9 },
  { s: "golpe", toma: 3, t: GOLPES[1], v: 0.6 },
  { s: "golpe", toma: 3, t: GOLPES[2], v: 0.9 },
];
