// Pregunta 2 (Ciencia): «¿Cuál es el planeta más cercano al Sol?» — 4 tomas de ~2 s.
// Un mismo viaje: el cohetito con su piloto cruza el espacio, pasa por el modelo del sistema solar,
// roza el planeta rojo, vuelve al planeta chiquito junto al Sol y aterriza junto a un reloj solar.
import React from "react";
import { INK, P, k, io, outC, pop, lerp, osc, azar, tono, sacude, Camara, Onoma, Brillos, Velocidad, Sombra } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= lugar, objetos y personajes (los mismos en las 4 tomas) =================
const ESPACIO = "#0D1236";
const GRIS_ROCA = "#A9A6B8";

type Tipo = "roca" | "nubes" | "tierra" | "rojo";
const PLANETAS: { tipo: Tipo; c: string; rad: number; tam: number; vel: number; fase: number }[] = [
  { tipo: "roca", c: GRIS_ROCA, rad: 125, tam: 20, vel: 0.1, fase: 0.05 },
  { tipo: "nubes", c: "#F2C46B", rad: 185, tam: 30, vel: 0.07, fase: 0.6 },
  { tipo: "tierra", c: P.azul, rad: 250, tam: 32, vel: 0.05, fase: 0.3 },
  { tipo: "rojo", c: "#E0553A", rad: 315, tam: 25, vel: 0.035, fase: 0.85 },
];
// el modelo del sistema solar (tomas 2 y 3)
const CX = 480, CY = 310, PLANO = 0.55;

const POS = (i: number, tt: number, cx: number, cy: number, esc: number, plano: number) => {
  const pl = PLANETAS[i];
  const a = (pl.fase + tt * pl.vel) * Math.PI * 2;
  return { x: cx + Math.cos(a) * pl.rad * esc, y: cy + Math.sin(a) * pl.rad * esc * plano, prof: Math.sin(a) };
};

/** el espacio de fondo: nebulosas y estrellas que titilan */
const FondoEspacio: React.FC<{ t: number; dx?: number }> = ({ t, dx = 0 }) => (
  <g>
    <rect x={-900} y={-900} width={2760} height={2400} fill={ESPACIO} />
    <ellipse cx={780} cy={130} rx={300} ry={110} fill={P.morado} opacity={0.35} transform="rotate(-15 780 130)" />
    <ellipse cx={130} cy={520} rx={320} ry={90} fill={P.rosa} opacity={0.16} transform="rotate(10 130 520)" />
    <ellipse cx={520} cy={440} rx={420} ry={70} fill={P.turquesa} opacity={0.12} />
    {Array.from({ length: 130 }, (_, i) => {
      const x = -300 + azar(i + 1) * 1560 + dx * (0.3 + azar(i + 5) * 0.7);
      const y = -260 + azar(i + 40) * 1120;
      const b = 0.5 + 0.5 * osc(t, 0.7 + azar(i + 3), azar(i + 8));
      const s = 1.5 + azar(i + 11) * 3.5;
      if (i % 10 === 0) {
        const z = s * 3;
        return <path key={i} d={`M ${x} ${y - z} Q ${x} ${y} ${x + z} ${y} Q ${x} ${y} ${x} ${y + z} Q ${x} ${y} ${x - z} ${y} Q ${x} ${y} ${x} ${y - z} Z`} fill="#FFF6C8" opacity={0.6 + 0.4 * b} />;
      }
      return <circle key={i} cx={x} cy={y} r={s * (0.6 + 0.4 * b)} fill="#FFFFFF" opacity={0.45 + 0.55 * b} />;
    })}
  </g>
);

/** el Sol: brillo, llamaradas que giran y manchas */
const SolGrande: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => {
  const lat = 1 + osc(t, 1.2) * 0.04;
  return (
    <g>
      <circle cx={x} cy={y} r={r * 2.1 * lat} fill="#FFB800" opacity={0.12} />
      <circle cx={x} cy={y} r={r * 1.6 * lat} fill={P.amarillo} opacity={0.2} />
      <g transform={`rotate(${t * 25} ${x} ${y})`}>
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2, w = 0.16, lg = r * (1.3 + 0.1 * osc(t, 2, i / 14));
          return (
            <path key={i} d={`M ${x + Math.cos(a - w) * r * 0.92} ${y + Math.sin(a - w) * r * 0.92} Q ${x + Math.cos(a - 0.05) * lg * 0.95} ${y + Math.sin(a - 0.05) * lg * 0.95} ${x + Math.cos(a) * lg} ${y + Math.sin(a) * lg} Q ${x + Math.cos(a + 0.08) * r * 1.08} ${y + Math.sin(a + 0.08) * r * 1.08} ${x + Math.cos(a + w) * r * 0.92} ${y + Math.sin(a + w) * r * 0.92} Z`}
              fill={i % 2 ? P.naranja : "#FFB800"} {...L} />
          );
        })}
      </g>
      <circle cx={x} cy={y} r={r} fill={P.amarillo} stroke={INK} strokeWidth={6} />
      <circle cx={x + r * 0.06} cy={y + r * 0.06} r={r * 0.8} fill="#FFE36B" />
      <ellipse cx={x + r * 0.3} cy={y + r * 0.25} rx={r * 0.14} ry={r * 0.09} fill={tono(P.amarillo, 0.86)} />
      <ellipse cx={x - r * 0.2} cy={y + r * 0.45} rx={r * 0.09} ry={r * 0.06} fill={tono(P.amarillo, 0.86)} />
      <ellipse cx={x + r * 0.45} cy={y - r * 0.2} rx={r * 0.07} ry={r * 0.05} fill={tono(P.amarillo, 0.86)} />
      <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.2} fill="#FFF6C0" />
    </g>
  );
};

/** un planeta de caricatura; luz = ángulo (grados) hacia el Sol, para la sombra */
const Planeta: React.FC<{ x: number; y: number; r: number; tipo: Tipo; c: string; luz?: number }> = ({ x, y, r, tipo, c, luz = 180 }) => {
  const sc = r / 50, w = 5 / sc;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <circle r={50} fill={c} />
      {tipo === "roca" && [[-18, -12, 10], [16, 10, 13], [-8, 24, 7], [22, -22, 6], [-30, 10, 5]].map(([a, b, rr], i) => (
        <circle key={i} cx={a} cy={b} r={rr} fill={tono(c, 0.82)} stroke={tono(c, 0.62)} strokeWidth={w * 0.5} />
      ))}
      {tipo === "nubes" && [-26, -8, 10, 28].map((yy, i) => (
        <path key={i} d={`M -46 ${yy} Q 0 ${yy - 10 + (i % 2) * 14} 46 ${yy}`} stroke={tono(c, i % 2 ? 0.82 : 1.15)} strokeWidth={9} fill="none" strokeLinecap="round" />
      ))}
      {tipo === "tierra" && (
        <g>
          <path d="M -30 -30 Q -10 -40 0 -24 Q 8 -10 -6 -2 Q -20 8 -30 -6 Q -40 -18 -30 -30 Z" fill={P.verde} stroke={INK} strokeWidth={w * 0.6} />
          <path d="M 14 6 Q 34 0 36 18 Q 30 36 14 30 Q 4 20 14 6 Z" fill={P.verde} stroke={INK} strokeWidth={w * 0.6} />
          <path d="M -26 30 Q -10 24 4 34" stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      )}
      {tipo === "rojo" && (
        <g>
          <path d="M -20 -45 Q 0 -54 20 -45 Q 0 -36 -20 -45 Z" fill="#FFFFFF" />
          <path d="M -40 4 Q -20 -8 4 2 Q 18 10 30 2" stroke={tono(c, 0.78)} strokeWidth={10} fill="none" strokeLinecap="round" />
          {[[-14, 22, 9], [20, -16, 8], [26, 24, 6]].map(([a, b, rr], i) => <circle key={i} cx={a} cy={b} r={rr} fill={tono(c, 0.8)} stroke={tono(c, 0.6)} strokeWidth={w * 0.5} />)}
        </g>
      )}
      <g transform={`rotate(${luz})`}>
        <path d="M 0 -50 A 50 50 0 0 0 0 50 A 25 50 0 0 1 0 -50 Z" fill={INK} opacity={0.3} />
      </g>
      <circle cx={-20} cy={-20} r={8} fill="#FFFFFF" opacity={0.55} />
      <circle r={50} fill="none" stroke={INK} strokeWidth={w} />
    </g>
  );
};

/** el modelo del sistema solar: órbitas, planetas que giran y el Sol al centro */
const Sistema: React.FC<{ t: number; tt: number; cx: number; cy: number; esc?: number; plano?: number; solR?: number; tamEsc?: number; orbitas?: number }> = ({ t, tt, cx, cy, esc = 1, plano = PLANO, solR = 44, tamEsc = 1, orbitas = 0.55 }) => {
  const ps = PLANETAS.map((pl, i) => ({ pl, i, ...POS(i, tt, cx, cy, esc, plano) }));
  const dib = (o: (typeof ps)[number]) => (
    <Planeta key={o.i} x={o.x} y={o.y} r={o.pl.tam * tamEsc * (1 + 0.12 * o.prof)} tipo={o.pl.tipo} c={o.pl.c} luz={(Math.atan2(cy - o.y, cx - o.x) * 180) / Math.PI} />
  );
  return (
    <g>
      {PLANETAS.map((pl, i) => <ellipse key={`o${i}`} cx={cx} cy={cy} rx={pl.rad * esc} ry={pl.rad * esc * plano} fill="none" stroke="#9FB4FF" strokeWidth={3} strokeDasharray="10 12" opacity={orbitas} />)}
      {ps.filter((o) => o.prof < 0).map(dib)}
      <SolGrande x={cx} y={cy} r={solR} t={t} />
      {ps.filter((o) => o.prof >= 0).map(dib)}
    </g>
  );
};

/** el cohetito con su piloto en la ventana (apunta hacia arriba con rot = 0; base en y = 60) */
const Cohete: React.FC<{ x: number; y: number; s?: number; rot?: number; t: number; fuego?: number }> = ({ x, y, s = 1, rot = 0, t, fuego = 1 }) => {
  const fl = fuego * (1 + 0.25 * osc(t, 7));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {fuego > 0.02 && (
        <g>
          <path d={`M -18 56 Q 0 ${56 + 95 * fl} 18 56 Z`} fill={P.naranja} {...L} strokeWidth={4} />
          <path d={`M -9 56 Q 0 ${56 + 55 * fl} 9 56 Z`} fill={P.amarillo} />
        </g>
      )}
      <path d="M -30 24 L -56 60 L -26 48 Z" fill={P.rojo} {...L} />
      <path d="M 30 24 L 56 60 L 26 48 Z" fill={P.rojo} {...L} />
      <rect x={-20} y={40} width={40} height={16} rx={4} fill={P.grisOsc} {...L} strokeWidth={4} />
      <path d="M 0 -86 Q 40 -44 34 44 L -34 44 Q -40 -44 0 -86 Z" fill="#F4F6FF" {...L} strokeWidth={6} />
      <path d="M 0 -86 Q 26 -64 31 -44 L -31 -44 Q -26 -64 0 -86 Z" fill={P.rojo} {...L} strokeWidth={5} />
      <path d="M -36 18 L 36 18 L 35 30 L -35 30 Z" fill={P.turquesa} stroke={INK} strokeWidth={3} />
      <circle cx={0} cy={-10} r={21} fill={P.celeste} {...L} />
      <circle cx={0} cy={-6} r={12} fill={P.pielMorena} stroke={INK} strokeWidth={3} />
      <path d="M -12 -9 Q -12 -21 0 -20 Q 12 -21 12 -9 Q 4 -15 -12 -9 Z" fill="#2A1A10" />
      <circle cx={-4} cy={-5} r={2} fill={INK} /><circle cx={4} cy={-5} r={2} fill={INK} />
      <path d="M -4 1 Q 0 4 4 1" stroke={INK} strokeWidth={2} fill="none" strokeLinecap="round" />
      <path d="M -12 -22 Q -18 -14 -16 -6" stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
    </g>
  );
};

/** mira amarilla que gira alrededor de lo que enfocamos */
const Mira: React.FC<{ x: number; y: number; r: number; t: number; s: number }> = ({ x, y, r, t, s }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${t * 60})`}>
      <circle r={r} fill="none" stroke={P.amarillo} strokeWidth={3} strokeDasharray="8 7" />
      {[0, 90, 180, 270].map((a) => <path key={a} d={`M ${r + 4} 0 L ${r + 14} 0`} transform={`rotate(${a})`} stroke={P.amarillo} strokeWidth={4} strokeLinecap="round" />)}
    </g>
  );

/** reloj solar de piedra; ang = dirección de la sombra (grados, 0 = derecha) */
const RelojSolar: React.FC<{ x: number; y: number; s?: number; ang: number }> = ({ x, y, s = 1, ang }) => {
  const a = (ang * Math.PI) / 180, top = -142;
  const tip = { x: Math.cos(a) * 125, y: top + Math.sin(a) * 40 };
  const perp = { x: -Math.sin(a) * 9, y: Math.cos(a) * 3 };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={0} y={0} w={120} />
      <path d="M -72 0 L -52 -30 L -42 -128 L 42 -128 L 52 -30 L 72 0 Z" fill="#E8D9B5" {...L} strokeWidth={6} />
      <path d="M -30 -110 L -34 -30 M 18 -100 L 22 -40" stroke="#C9B88E" strokeWidth={6} strokeLinecap="round" />
      <path d={`M -150 ${top} L -150 ${top + 14} A 150 48 0 0 0 150 ${top + 14} L 150 ${top} Z`} fill="#C9B88E" {...L} strokeWidth={6} />
      <ellipse cx={0} cy={top} rx={150} ry={48} fill="#F2E6C4" {...L} strokeWidth={6} />
      <ellipse cx={0} cy={top} rx={118} ry={37} fill="none" stroke="#C9B88E" strokeWidth={4} />
      {Array.from({ length: 11 }, (_, i) => {
        const b = ((-60 + i * 12) * Math.PI) / 180, gr = i % 5 === 0;
        return <path key={i} d={`M ${Math.cos(b) * (gr ? 100 : 108)} ${top + Math.sin(b) * (gr ? 32 : 34.5)} L ${Math.cos(b) * 134} ${top + Math.sin(b) * 43}`} stroke={INK} strokeWidth={gr ? 6 : 4} strokeLinecap="round" />;
      })}
      <path d={`M ${perp.x} ${top + perp.y} L ${tip.x} ${tip.y} L ${-perp.x} ${top - perp.y} Z`} fill={P.grisOsc} opacity={0.65} />
      <path d={`M -8 ${top} L 66 ${top} L -8 ${top - 76} Z`} fill="#D9A441" {...L} strokeWidth={5} />
      <path d={`M 2 ${top - 10} L 2 ${top - 50}`} stroke="#F2C66A" strokeWidth={5} strokeLinecap="round" />
      <circle cx={0} cy={top} r={7} fill={INK} />
    </g>
  );
};

// ================= 1. el espacio con el Sol brillante =================
const P2a: T = ({ t, d }) => {
  const ruta = (tp: number) => { const p = outC(k(tp, 0, d)); return { x: lerp(1080, 650, p), y: lerp(500, 440, p) }; };
  const co = ruta(t);
  const pc = k(t, 0.1, 1.7), hx = lerp(980, 420, pc), hy = lerp(-40, 120, pc);
  const g = io(k(t, 0.8, 1.6));
  const solX = 230, solY = 300, solR = 110;
  return (
    <Camara t={t} d={d} de={{ x: 520, y: 300, z: 0.95 }} a={{ x: 470, y: 290, z: 1.06 }}>
      <FondoEspacio t={t} dx={-t * 20} />
      {pc > 0 && pc < 1 && (
        <g>
          <path d={`M ${hx + 3} ${hy + 10} L ${hx + 173} ${hy - 49} L ${hx - 3} ${hy - 10} Z`} fill="#BFE6FF" opacity={0.8} />
          <circle cx={hx} cy={hy} r={11} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
        </g>
      )}
      {g > 0 && (
        <g>
          <path d={`M ${solX - 50} ${solY - solR + 8} Q ${solX - 10} ${solY - solR - 110 * g} ${solX + 50} ${solY - solR + 8}`} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />
          <path d={`M ${solX - 50} ${solY - solR + 8} Q ${solX - 10} ${solY - solR - 110 * g} ${solX + 50} ${solY - solR + 8}`} stroke={P.naranja} strokeWidth={12} fill="none" strokeLinecap="round" />
        </g>
      )}
      <Sistema t={t} tt={t - 2} cx={solX} cy={solY} esc={2} plano={0.2} solR={solR} tamEsc={1.25} orbitas={0.3} />
      {Array.from({ length: 6 }, (_, i) => {
        const pp = ruta(t - (i + 1) * 0.1);
        return <circle key={i} cx={pp.x + 40 + i * 8} cy={pp.y + 12} r={14 - i * 1.8} fill="#DDE6FF" opacity={0.55 - i * 0.08} />;
      })}
      <Cohete x={co.x} y={co.y} s={0.55} rot={-72} t={t} />
      <Brillos t={t} x={solX} y={solY} r={solR * 1.6} n={6} />
    </Camara>
  );
};

// ================= 2. el modelo del sistema solar girando; enfocamos al más chiquito =================
const P2b: T = ({ t, d }) => {
  const p = io(k(t, 0.25, 1.5));
  const me = POS(0, t, CX, CY, 1, PLANO);
  const fx = lerp(CX, me.x, p), fy = lerp(CY, me.y, p), z = lerp(1, 2.5, p) + k(t, 1.5, d) * 0.1;
  const pr = outC(k(t, 0, d));
  return (
    <g transform={`translate(480 300) scale(${z}) translate(${-fx} ${-fy})`}>
      <FondoEspacio t={t} />
      <Sistema t={t} tt={t} cx={CX} cy={CY} />
      <Cohete x={lerp(900, 690, pr)} y={lerp(500, 440, pr)} s={0.35} rot={-75} t={t} />
      <Mira x={me.x} y={me.y} r={32} t={t} s={pop(t, 1.35)} />
      {t > 1.4 && <Brillos t={t} x={me.x} y={me.y} r={46} n={5} />}
    </g>
  );
};

// ================= 3. el planeta rojo se aleja… y volvemos al chiquito =================
const P2c: T = ({ t, d }) => {
  const tt = t + 2;
  const ma = POS(3, tt, CX, CY, 1, PLANO), me = POS(0, tt, CX, CY, 1, PLANO);
  const pa = io(k(t, 0, 0.9)), pb = io(k(t, 0.9, 1.4));
  const z = (pb > 0 ? lerp(1.6, 2.6, pb) : lerp(3.1, 1.6, pa)) + k(t, 1.4, d) * 0.12;
  const fx = lerp(ma.x, me.x, pb), fy = lerp(ma.y, me.y, pb);
  const latigo = Math.sin(k(t, 0.85, 1.45) * Math.PI);
  return (
    <g>
      <g transform={`translate(480 300) scale(${z}) translate(${-fx} ${-fy})`}>
        <FondoEspacio t={t} />
        <Sistema t={t} tt={tt} cx={CX} cy={CY} />
        <Cohete x={ma.x + lerp(110, -150, k(t, 0, 1.1))} y={ma.y - 34} s={0.22} rot={-90} t={t} />
        <Mira x={me.x} y={me.y} r={32} t={t} s={pop(t, 1.4)} />
        {t > 1.45 && <Brillos t={t} x={me.x} y={me.y} r={44} n={5} />}
      </g>
      {latigo > 0.02 && <g opacity={latigo}><Velocidad t={t} y={300} alto={560} /></g>}
    </g>
  );
};

// ================= 4. aterrizaje junto al reloj solar que marca la hora =================
const P2d: T = ({ t, d }) => {
  const baja = outC(k(t, 0, 0.55));
  const coX = 720, coS = 0.9, suelo = 425;
  const coY = lerp(-160, suelo - 60 * coS, baja);
  const sac = sacude(t, 0.55, 12);
  const ang = lerp(-45, 45, io(k(t, 0.7, d)));
  const polvo = k(t, 0.55, 1.4);
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 440, y: 420, z: 1.45 }} sac={sac}>
      <FondoEspacio t={t} />
      <SolGrande x={150} y={350} r={190} t={t} />
      <Planeta x={620} y={110} r={11} tipo="tierra" c={P.azul} luz={200} />
      <Planeta x={850} y={70} r={8} tipo="rojo" c="#E0553A" luz={200} />
      <path d="M -500 440 Q -200 400 100 430 Q 400 455 650 420 Q 900 395 1500 435 L 1500 1200 L -500 1200 Z" fill={GRIS_ROCA} {...L} strokeWidth={6} />
      {Array.from({ length: 9 }, (_, i) => {
        const x = -60 + i * 130 + azar(i + 21) * 60, y = 480 + azar(i + 31) * 110, rx = 26 + azar(i + 41) * 50;
        if (Math.abs(x - 400) < 150 && y < 580) return null;
        return (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={rx} ry={rx * 0.28} fill={tono(GRIS_ROCA, 0.8)} stroke={INK} strokeWidth={4} />
            <path d={`M ${x - rx * 0.8} ${y + 2} Q ${x} ${y + rx * 0.3} ${x + rx * 0.8} ${y + 2}`} stroke={tono(GRIS_ROCA, 1.2)} strokeWidth={4} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
      {[[120, 470, 16], [560, 520, 12], [860, 480, 18], [260, 600, 10]].map(([x, y, r], i) => (
        <path key={i} d={`M ${x - r} ${y} Q ${x - r} ${y - r} ${x} ${y - r * 1.1} Q ${x + r} ${y - r} ${x + r} ${y} Z`} fill={tono(GRIS_ROCA, 0.9)} {...L} strokeWidth={4} />
      ))}
      <RelojSolar x={400} y={560} ang={ang} />
      {polvo > 0 && polvo < 1 && [-1, 1].map((sg) => [0, 1, 2].map((j) => (
        <circle key={`${sg}${j}`} cx={coX + sg * (40 + polvo * (90 + j * 40))} cy={suelo - 6 - j * 10 - polvo * 20} r={(16 - j * 3) * (1 - polvo * 0.5)} fill="#D8D5E2" stroke={INK} strokeWidth={3} opacity={1 - polvo} />
      )))}
      <Cohete x={coX} y={coY} s={coS} t={t} fuego={1 - k(t, 0.5, 0.75)} />
      <Onoma t={t} cuando={0.55} texto="¡TUM!" x={820} y={250} size={60} rot={8} />
      {t > 1.6 && <Brillos t={t} x={400 + Math.cos((ang * Math.PI) / 180) * 125} y={418 + Math.sin((ang * Math.PI) / 180) * 40} r={30} n={4} />}
    </Camara>
  );
};

export const TOMAS: React.FC<{ t: number; d: number }>[] = [P2a, P2b, P2c, P2d];

type S = "golpe" | "whoosh" | "pop" | "ding" | "boing" | "chirp" | "pasos" | "campana" | "risa" | "wah" | "error" | "click" | "alarma";
export const SFX: { s: S; toma: number; t: number; v?: number }[] = [
  { s: "whoosh", toma: 0, t: 0.2, v: 0.7 },
  { s: "ding", toma: 0, t: 1.0, v: 0.5 },
  { s: "whoosh", toma: 1, t: 0.25, v: 0.6 },
  { s: "pop", toma: 1, t: 1.35 },
  { s: "whoosh", toma: 2, t: 0.88 },
  { s: "pop", toma: 2, t: 1.4 },
  { s: "golpe", toma: 3, t: 0.55 },
  { s: "click", toma: 3, t: 1.0, v: 0.6 },
  { s: "click", toma: 3, t: 1.4, v: 0.6 },
  { s: "ding", toma: 3, t: 1.75, v: 0.7 },
];
