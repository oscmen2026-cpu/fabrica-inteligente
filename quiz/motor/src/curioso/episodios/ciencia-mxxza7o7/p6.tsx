// Pregunta 4 (Ciencia): «¿Cuál es la unidad básica de la vida?» — laboratorio de noche, la científica mira por el microscopio.
import React from "react";
import { INK, P, k, io, outC, pop, lerp, osc, azar, tono, sacude, Camara, Estrellas, Luna, Onoma, Brillos, Vineta, Persona } from "../../kit";

type T = React.FC<{ t: number; d: number }>;
const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ================= lugar, colores y personaje (los mismos en las 4 tomas) =================
const C = {
  pared: "#2B3566", paredOsc: "#222A52", zocalo: "#34407A", piso: "#3A4370",
  mesa: "#5D6577", mesaTop: "#AEB6C7", bata: "#F4F6FF", luz: "#FFE9A8",
  cuerpo: P.turquesa, metal: "#E8ECF5", muestra: "#FF8FB8", vidrio: "#CFF1FF",
  piel: P.pielMorena, pelo: "#5A2A7A", pantalon: "#3B3F6B",
};
const LIQUIDOS = [P.verde, P.rosa, P.amarillo, P.celeste, P.naranja];

/** detalles de la bata y las gafas de la científica (van en el `gorro` de Persona) */
const BataGafas = (
  <g>
    <path d="M -38 -104 L -40 -62 L 40 -62 L 38 -104 Z" fill={C.bata} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 0 -104 L 0 -64" stroke={tono(C.bata, 0.8)} strokeWidth={4} />
    <path d="M -16 -166 L 0 -128 L 16 -166" fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <rect x={10} y={-150} width={16} height={18} rx={3} fill="#DDE2EE" stroke={INK} strokeWidth={3} />
    <path d="M 15 -158 L 15 -146" stroke={P.azul} strokeWidth={4} strokeLinecap="round" />
    <path d="M -40 -232 Q 0 -246 40 -232" stroke={INK} strokeWidth={6} fill="none" />
    <circle cx={-16} cy={-234} r={12} fill={P.celeste} stroke={INK} strokeWidth={4} />
    <circle cx={16} cy={-234} r={12} fill={P.celeste} stroke={INK} strokeWidth={4} />
    <circle cx={-20} cy={-238} r={4} fill="#FFFFFF" /><circle cx={12} cy={-238} r={4} fill="#FFFFFF" />
  </g>
);

/** portaobjetos con la gota de muestra (centro en x, y) */
const Porta: React.FC<{ x: number; y: number; s?: number; brillo?: number }> = ({ x, y, s = 1, brillo = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-42} y={-5} width={84} height={10} rx={3} fill={C.vidrio} stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={-6} rx={13} ry={6} fill={C.muestra} stroke={INK} strokeWidth={3} />
    <ellipse cx={-4} cy={-8} rx={4} ry={2} fill="#FFFFFF" opacity={0.6 + brillo * 0.4} />
  </g>
);

/** microscopio (base en x, y). baja = cuánto baja el objetivo (0..55), luz = foco de abajo (0..1), giro = grados de la perilla */
const Microscopio: React.FC<{ x: number; y: number; s?: number; baja?: number; luz?: number; giro?: number; porta?: boolean }> = ({ x, y, s = 1, baja = 0, luz = 0, giro = 0, porta = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={120} ry={14} fill="#000000" opacity={0.22} />
    {luz > 0 && <path d={`M 22 -60 L 58 -60 L ${70 + 20 * luz} -150 L ${10 - 20 * luz} -150 Z`} fill={C.luz} opacity={0.45 * luz} />}
    <rect x={-100} y={-36} width={200} height={36} rx={14} fill={C.cuerpo} {...L} strokeWidth={6} />
    <path d="M -86 -24 L 80 -24" stroke={tono(C.cuerpo, 0.8)} strokeWidth={5} strokeLinecap="round" />
    <rect x={24} y={-62} width={32} height={26} rx={6} fill={C.metal} {...L} />
    <circle cx={40} cy={-62} r={10} fill={luz > 0 ? C.luz : "#8E97AB"} {...L} strokeWidth={4} />
    <path d="M -80 -36 L -80 -190 Q -80 -250 -20 -262 L 20 -262 L 20 -228 L -10 -228 Q -44 -222 -44 -180 L -44 -36 Z" fill={C.cuerpo} {...L} strokeWidth={6} />
    <rect x={-50} y={-128} width={150} height={16} rx={6} fill={P.grisOsc} {...L} />
    <rect x={-36} y={-136} width={10} height={10} rx={2} fill={C.metal} {...L} strokeWidth={3} />
    {porta && <Porta x={40} y={-133} brillo={luz} />}
    <rect x={22} y={-232} width={36} height={30 + baja} rx={6} fill={C.metal} {...L} />
    <rect x={28} y={-208 + baja} width={24} height={8} rx={3} fill={P.amarillo} {...L} strokeWidth={3} />
    <rect x={0} y={-292} width={80} height={62} rx={14} fill={C.cuerpo} {...L} strokeWidth={6} />
    <g transform="rotate(-25 30 -292)">
      <rect x={12} y={-372} width={36} height={84} rx={8} fill={C.metal} {...L} />
      <rect x={6} y={-382} width={48} height={18} rx={6} fill={P.grisOsc} {...L} />
    </g>
    <g transform={`rotate(${giro} -62 -150)`}>
      <circle cx={-62} cy={-150} r={24} fill={C.metal} {...L} />
      {[0, 60, 120].map((a) => <path key={a} d="M -62 -170 L -62 -130" stroke={tono(C.metal, 0.7)} strokeWidth={4} transform={`rotate(${a} -62 -150)`} />)}
      <circle cx={-62} cy={-150} r={8} fill={P.grisOsc} />
    </g>
  </g>
);

/** matraz con líquido de color que brilla y burbujea (base en x, y) */
const Matraz: React.FC<{ x: number; y: number; s?: number; c: string; t: number; i?: number }> = ({ x, y, s = 1, c, t, i = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-22} r={55} fill={c} opacity={0.18 + 0.08 * osc(t, 0.9, i * 0.2)} />
    <path d="M -12 -90 L -12 -55 L -40 0 L 40 0 L 12 -55 L 12 -90 Z" fill={C.vidrio} opacity={0.55} />
    <path d="M -29 -22 L -40 0 L 40 0 L 29 -22 Z" fill={c} />
    {[0, 1, 2].map((b) => { const yy = -8 - ((t * 40 + b * 22 + i * 7) % 66); return <circle key={b} cx={(b - 1) * 8 + osc(t, 1.5, b * 0.3) * 3} cy={yy} r={4 + b} fill="#FFFFFF" stroke={INK} strokeWidth={2} opacity={0.85} />; })}
    <path d="M -12 -90 L -12 -55 L -40 0 L 40 0 L 12 -55 L 12 -90 Z" fill="none" {...L} />
    <rect x={-17} y={-98} width={34} height={10} rx={4} fill="#DDE2EE" {...L} strokeWidth={3} />
  </g>
);

/** gradilla con tubos de ensayo */
const Gradilla: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <rect x={-54 + i * 30} y={-96} width={18} height={84} rx={9} fill={C.vidrio} opacity={0.6} />
        <rect x={-54 + i * 30} y={-50 - osc(t, 0.6, i * 0.25) * 4} width={18} height={38 + osc(t, 0.6, i * 0.25) * 4} rx={9} fill={LIQUIDOS[i]} />
        <rect x={-54 + i * 30} y={-96} width={18} height={84} rx={9} fill="none" {...L} strokeWidth={4} />
      </g>
    ))}
    <rect x={-66} y={-40} width={132} height={14} rx={4} fill={P.cafeClaro} {...L} strokeWidth={4} />
    <rect x={-66} y={-12} width={132} height={12} rx={4} fill={P.cafe} {...L} strokeWidth={4} />
  </g>
);

/** luces borrosas del laboratorio al fondo (para tomas cercanas) */
const Bokeh: React.FC<{ t: number; n?: number }> = ({ t, n = 14 }) => (
  <g>{Array.from({ length: n }, (_, i) => (
    <circle key={i} cx={azar(i + 30) * 1100 - 70 + t * (azar(i) - 0.5) * 20} cy={azar(i + 60) * 640 - 20} r={30 + azar(i + 90) * 60}
      fill={LIQUIDOS[i % LIQUIDOS.length]} opacity={0.12 + 0.08 * osc(t, 0.5, azar(i))} />
  ))}</g>
);

/** pared del laboratorio con ventana de noche, repisas y reloj */
const Laboratorio: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-400} y={-400} width={1760} height={1400} fill={C.pared} />
    {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M ${-100 + i * 90} -100 L ${-100 + i * 90} 420`} stroke={C.paredOsc} strokeWidth={4} />)}
    {/* ventana */}
    <rect x={60} y={80} width={210} height={220} rx={10} fill={P.nocheOsc} {...L} strokeWidth={7} />
    <g transform="translate(60 80) scale(0.22 0.37)"><Estrellas t={t} n={18} alto={560} /></g>
    <Luna x={205} y={135} r={26} />
    <path d="M 165 80 L 165 300 M 60 190 L 270 190" stroke={INK} strokeWidth={7} />
    <rect x={50} y={296} width={230} height={16} rx={4} fill={C.mesaTop} {...L} />
    {/* repisa con matraces */}
    <rect x={330} y={190} width={260} height={14} rx={4} fill={P.cafeClaro} {...L} />
    <Matraz x={370} y={190} s={0.7} c={P.verde} t={t} i={1} />
    <Matraz x={450} y={190} s={0.55} c={P.rosa} t={t} i={2} />
    <Matraz x={530} y={190} s={0.75} c={P.amarillo} t={t} i={3} />
    {/* reloj */}
    <circle cx={800} cy={120} r={46} fill="#FFFFFF" {...L} strokeWidth={6} />
    <path d={`M 800 120 L ${800 + Math.cos(-1.2 + t * 0.4) * 30} ${120 + Math.sin(-1.2 + t * 0.4) * 30} M 800 120 L 800 92`} {...L} strokeWidth={5} />
    {/* lámpara colgante */}
    <path d="M 600 -200 L 600 110" stroke={INK} strokeWidth={5} />
    <rect x={-400} y={420} width={1760} height={20} fill={C.zocalo} />
    <rect x={-400} y={560} width={1760} height={500} fill={C.piso} stroke={INK} strokeWidth={5} />
    {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M ${-100 + i * 130} 560 L ${-260 + i * 170} 640`} stroke={tono(C.piso, 0.8)} strokeWidth={4} />)}
  </g>
);

/** mesa larga del laboratorio (tapa en y) */
const Mesa: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <rect x={300} y={y} width={800} height={140} fill={C.mesa} {...L} strokeWidth={6} />
    {[340, 520, 700, 880].map((xx) => <g key={xx}><rect x={xx} y={y + 40} width={150} height={88} rx={6} fill={tono(C.mesa, 1.12)} {...L} strokeWidth={4} /><rect x={xx + 60} y={y + 54} width={30} height={8} rx={4} fill={C.metal} {...L} strokeWidth={3} /></g>)}
    <rect x={285} y={y - 14} width={830} height={26} rx={8} fill={C.mesaTop} {...L} strokeWidth={6} />
  </g>
);

/** pantalla de la lámpara y su cono de luz (prende = 0..1) */
const Lampara: React.FC<{ prende: number }> = ({ prende }) => (
  <g>
    <path d={`M 560 140 L 640 140 L ${820} 420 L ${380} 420 Z`} fill={C.luz} opacity={0.2 * prende} />
    <path d="M 570 110 L 630 110 L 660 145 L 540 145 Z" fill={P.verdeOsc} {...L} />
    <ellipse cx={600} cy={148} rx={22} ry={10} fill={prende > 0.3 ? C.luz : "#8E97AB"} {...L} strokeWidth={4} />
  </g>
);

// ================= 1. laboratorio de noche, luz tenue: ella llega con la muestra =================
const MX = 600, MY = 420, MS = 0.5; // microscopio en la mesa (plano general)
const T1: T = ({ t, d }) => {
  const parpadeo = t < 0.25 ? 0 : t < 0.6 ? (osc(t, 9) > 0 ? 1 : 0.2) : 1;
  const anda = t < 1.3;
  const wx = lerp(140, 490, io(k(t, 0, 1.3)));
  const brazo = lerp(0.3, 1, k(t, 1.05, 1.4));
  const f = anda ? osc(t, 2.2) : 0, bob = anda ? -Math.abs(f) * 5 : 0;
  const hx = wx + 52 + f * 16 + brazo * 10, hy = 560 + bob - 96 - brazo * 70;
  const pv = io(k(t, 1.4, 1.75));
  const meta = { x: MX + 40 * MS, y: MY - 133 * MS };
  const px = lerp(hx, meta.x, pv), py = lerp(hy, meta.y, pv) - Math.sin(pv * Math.PI) * 50;
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 1 }} a={{ x: 540, y: 330, z: 1.14 }}>
      <Laboratorio t={t} />
      <Mesa y={420} />
      <Gradilla x={790} y={420} s={0.8} t={t} />
      <Matraz x={930} y={420} s={0.9} c={P.celeste} t={t} i={4} />
      <Microscopio x={MX} y={MY} s={MS} luz={0} />
      <Persona x={wx} y={560} s={1} t={t} piel={C.piel} ropa={C.bata} pantalon={C.pantalon} pelo={C.pelo} camina={anda} brazo={brazo} boca={t > 1.4 ? "o" : "feliz"} gorro={BataGafas} />
      <Porta x={px} y={py} s={MS * 1.1} />
      <rect x={-400} y={-400} width={1760} height={1400} fill={P.nocheOsc} opacity={0.32} />
      <Lampara prende={parpadeo} />
      {pv >= 1 && <Brillos t={t} x={meta.x} y={meta.y} r={30} n={4} />}
      <Vineta fuerza={0.55} />
    </Camara>
  );
};

// ================= 2. corte al objetivo que baja hacia la muestra =================
const T2: T = ({ t, d }) => {
  const baja = io(k(t, 0.15, 1.45)) * 52;
  const luz = outC(k(t, 0.1, 0.45));
  return (
    <Camara t={t} d={d} de={{ x: 470, y: 400, z: 1 }} a={{ x: 510, y: 470, z: 1.5 }}>
      <rect x={-400} y={-400} width={1760} height={1400} fill={C.pared} />
      <Bokeh t={t} />
      <rect x={-400} y={745} width={1760} height={400} fill={C.mesaTop} stroke={INK} strokeWidth={6} />
      <Gradilla x={830} y={760} s={1.5} t={t} />
      <Microscopio x={430} y={760} s={1.8} baja={baja} luz={luz} giro={t * 60} porta />
      {/* polvito flotando en la luz */}
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={i} cx={480 + (azar(i) - 0.5) * 120 + osc(t, 0.4, i * 0.1) * 10} cy={500 - ((t * 30 + azar(i + 5) * 160) % 160)} r={2 + azar(i + 2) * 3} fill={C.luz} opacity={0.8 * luz} />
      ))}
      {baja > 48 && <Brillos t={t} x={502} y={506} r={45} n={5} />}
      <rect x={-400} y={-400} width={1760} height={1400} fill={P.nocheOsc} opacity={0.2} />
      <Vineta fuerza={0.6} />
    </Camara>
  );
};

// ================= 3. lo que se ve por el ocular: se aclara la imagen =================
/** contorno blando y vivo (membrana que respira) */
const blob = (cx: number, cy: number, r: number, t: number, amp: number, seed: number, n = 22) => {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + amp * Math.sin(a * 3 + seed + t * 1.6) + amp * 0.5 * Math.sin(a * 5 - t * 2.1 + seed));
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.86];
  });
  const mid = (p: number[], q: number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const m0 = mid(pts[n - 1], pts[0]);
  let dd = `M ${m0[0]} ${m0[1]}`;
  for (let i = 0; i < n; i++) { const p = pts[i], m = mid(p, pts[(i + 1) % n]); dd += ` Q ${p[0]} ${p[1]} ${m[0]} ${m[1]}`; }
  return dd + " Z";
};
const Mito: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <ellipse cx={0} cy={0} rx={30} ry={14} fill={P.naranja} stroke={INK} strokeWidth={4} />
    <path d="M -20 0 l 6 -7 l 6 14 l 6 -14 l 6 14 l 6 -7" stroke="#FFD9A8" strokeWidth={3} fill="none" strokeLinejoin="round" />
  </g>
);
const T3: T = ({ t, d }) => {
  const foco = io(k(t, 0.1, 1.3));
  const borra = lerp(16, 0, foco);
  return (
    <Camara t={t} d={d} de={{ x: 480, y: 300, z: 0.95 }} a={{ x: 495, y: 290, z: 1.2 }}>
      <defs>
        <clipPath id="p4vista"><circle cx={480} cy={300} r={262} /></clipPath>
        <filter id="p4borroso" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={borra} /></filter>
      </defs>
      <rect x={-400} y={-400} width={1760} height={1400} fill="#0B0F24" />
      <g clipPath="url(#p4vista)">
        <rect x={180} y={0} width={600} height={600} fill="#FFF6DE" />
        <g filter={borra > 0.2 ? "url(#p4borroso)" : undefined}>
          {[[250, 70, 110, 1], [740, 540, 120, 2], [230, 560, 100, 3], [760, 70, 100, 4]].map(([x, y, r, s]) => (
            <path key={s} d={blob(x, y, r, t, 0.05, s)} fill="#E1F8EC" stroke="#2E9E78" strokeWidth={5} />
          ))}
          <path d={blob(480, 300, 182, t, 0.045, 0.7)} fill="#BFF0D8" stroke={INK} strokeWidth={7} />
          <path d={blob(480, 300, 160, t, 0.04, 1.4)} fill="#D2F6E4" opacity={0.8} />
          {/* retículo */}
          <path d={`M 400 220 q 20 ${-20 + osc(t, 0.8) * 5} 40 0 q 20 20 40 0 q 20 -20 40 0`} stroke={P.rosa} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d={`M 420 390 q 20 ${18 + osc(t, 0.8, 0.3) * 5} 40 0 q 20 -18 40 0 q 20 18 40 0`} stroke={P.rosa} strokeWidth={6} fill="none" strokeLinecap="round" />
          {/* núcleo */}
          <circle cx={505 + osc(t, 0.4) * 3} cy={295} r={64} fill={P.morado} stroke={INK} strokeWidth={6} />
          {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={505 + Math.cos(i * 0.9) * 38} cy={295 + Math.sin(i * 0.9) * 34} r={6} fill={tono(P.morado, 1.4)} />)}
          <circle cx={520 + osc(t, 0.4) * 3} cy={285} r={20} fill="#4A1E9E" stroke={INK} strokeWidth={4} />
          <circle cx={485} cy={272} r={9} fill="#FFFFFF" opacity={0.45} />
          <Mito x={370 + osc(t, 0.5) * 6} y={300} rot={70 + osc(t, 0.3) * 10} />
          <Mito x={600} y={400 + osc(t, 0.5, 0.4) * 5} rot={-20} />
          <Mito x={620} y={190} rot={30 + osc(t, 0.3, 0.2) * 8} />
          {Array.from({ length: 9 }, (_, i) => {
            const a = azar(i) * Math.PI * 2 + t * (0.3 + azar(i + 3) * 0.4), rr = 95 + azar(i + 7) * 50;
            return <circle key={i} cx={480 + Math.cos(a) * rr} cy={300 + Math.sin(a) * rr * 0.8} r={6 + azar(i + 1) * 5} fill={[P.amarillo, P.celeste, P.rosa][i % 3]} stroke={INK} strokeWidth={3} />;
          })}
        </g>
        {foco > 0.95 && <Brillos t={t} x={480} y={300} r={215} n={6} />}
      </g>
      <circle cx={480} cy={300} r={276} fill="none" stroke={P.grisOsc} strokeWidth={28} />
      <circle cx={480} cy={300} r={262} fill="none" stroke={INK} strokeWidth={7} />
      <circle cx={480} cy={300} r={290} fill="none" stroke={INK} strokeWidth={6} />
      <path d="M 300 120 A 250 250 0 0 1 420 60" stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.5} />
      <Vineta fuerza={0.5} />
    </Camara>
  );
};

// ================= 4. detalle: el dedo de la científica gira la perilla de enfoque =================
const T4: T = ({ t, d }) => {
  const giro = io(k(t, 0, 1.5)) * 140 + osc(t, 1.2) * 4;
  const empuja = osc(t, 1.2) * 6;
  const kx = 430, ky = 330, kr = 150;
  const fl = pop(t, 0.2, 0.4);
  return (
    <Camara t={t} d={d} de={{ x: 460, y: 310, z: 1.05 }} a={{ x: 470, y: 290, z: 1.22 }} sac={sacude(t, 0.9, 7)}>
      <rect x={-400} y={-400} width={1760} height={1400} fill={C.pared} />
      <Bokeh t={t} n={10} />
      {/* brazo del microscopio de cerca */}
      <path d="M -200 700 L -200 -60 Q -150 -200 200 -220 L 360 -220 L 360 700 Z" fill={C.cuerpo} {...L} strokeWidth={7} />
      <path d="M -150 680 L -150 -20 Q -110 -150 180 -170" stroke={tono(C.cuerpo, 1.25)} strokeWidth={14} fill="none" strokeLinecap="round" />
      <circle cx={kx} cy={ky} r={kr + 30} fill={tono(C.cuerpo, 0.8)} {...L} strokeWidth={6} />
      {/* perilla que gira */}
      <g transform={`rotate(${giro} ${kx} ${ky})`}>
        {Array.from({ length: 28 }, (_, i) => <rect key={i} x={kx - 9} y={ky - kr - 16} width={18} height={30} rx={5} fill={C.metal} stroke={INK} strokeWidth={4} transform={`rotate(${(i / 28) * 360} ${kx} ${ky})`} />)}
        <circle cx={kx} cy={ky} r={kr} fill={C.metal} {...L} strokeWidth={7} />
        <circle cx={kx} cy={ky} r={kr - 30} fill={tono(C.metal, 0.92)} stroke={tono(C.metal, 0.7)} strokeWidth={5} />
        <circle cx={kx} cy={ky} r={58} fill={P.grisOsc} {...L} strokeWidth={6} />
        <circle cx={kx} cy={ky} r={20} fill={C.metal} {...L} strokeWidth={4} />
        <path d={`M ${kx} ${ky - kr + 8} L ${kx} ${ky - 70}`} stroke={P.rojo} strokeWidth={10} strokeLinecap="round" />
      </g>
      <path d={`M ${kx - 70} ${ky - 110} A 130 130 0 0 1 ${kx + 40} ${ky - 128}`} stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.6} />
      {/* flecha de giro */}
      <g opacity={fl} transform={`rotate(${-20 + fl * 20} ${kx} ${ky})`}>
        <path d={`M ${kx - kr - 50} ${ky + 80} A ${kr + 55} ${kr + 55} 0 0 1 ${kx - 60} ${ky - kr - 45}`} stroke={INK} strokeWidth={24} fill="none" strokeLinecap="round" />
        <path d={`M ${kx - kr - 50} ${ky + 80} A ${kr + 55} ${kr + 55} 0 0 1 ${kx - 60} ${ky - kr - 45}`} stroke={P.amarillo} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d={`M ${kx - 80} ${ky - kr - 75} L ${kx - 30} ${ky - kr - 48} L ${kx - 78} ${ky - kr - 15} Z`} fill={P.amarillo} {...L} strokeWidth={5} />
      </g>
      {/* mano con la manga de la bata */}
      <g transform={`translate(${empuja * 0.6} ${empuja})`}>
        <path d="M 980 -40 L 760 60 L 820 230 L 1060 160 Z" fill={C.bata} {...L} strokeWidth={7} />
        <path d="M 760 60 L 820 230" stroke={tono(C.bata, 0.8)} strokeWidth={10} />
        <circle cx={800} cy={150} r={9} fill={P.turquesa} stroke={INK} strokeWidth={3} />
        <path d="M 780 110 Q 640 120 600 230 Q 640 300 720 280 Q 790 250 800 190 Z" fill={C.piel} {...L} strokeWidth={6} />
        {/* índice sobre el borde de la perilla */}
        <path d="M 690 160 Q 600 150 520 180" stroke={INK} strokeWidth={50} strokeLinecap="round" fill="none" />
        <path d="M 690 160 Q 600 150 520 180" stroke={C.piel} strokeWidth={38} strokeLinecap="round" fill="none" />
        <ellipse cx={516} cy={176} rx={12} ry={9} fill="#FFD9C8" stroke={INK} strokeWidth={3} transform="rotate(-20 516 176)" />
        <path d="M 600 160 q 6 8 0 16" stroke={tono(C.piel, 0.7)} strokeWidth={4} fill="none" strokeLinecap="round" />
        {/* pulgar del otro lado */}
        <path d="M 690 270 Q 640 330 595 340" stroke={INK} strokeWidth={46} strokeLinecap="round" fill="none" />
        <path d="M 690 270 Q 640 330 595 340" stroke={C.piel} strokeWidth={34} strokeLinecap="round" fill="none" />
      </g>
      {[0.3, 0.6, 0.9, 1.2].map((c) => t > c && t < c + 0.25 ? <path key={c} d="M 470 140 l -20 -30 M 500 130 l 0 -36 M 530 140 l 20 -30" stroke={P.amarillo} strokeWidth={7} strokeLinecap="round" /> : null)}
      <Onoma t={t} cuando={0.9} texto="¡CLIC!" x={190} y={120} size={72} />
      <rect x={-400} y={-400} width={1760} height={1400} fill={P.nocheOsc} opacity={0.18} />
      <Vineta fuerza={0.55} />
    </Camara>
  );
};

export const TOMAS: T[] = [T1, T2, T3, T4];

export const SFX: { s: string; toma: number; t: number; v?: number }[] = [
  { s: "click", toma: 0, t: 0.3, v: 0.8 },
  { s: "pasos", toma: 0, t: 0.1, v: 0.7 },
  { s: "pop", toma: 0, t: 1.72 },
  { s: "click", toma: 1, t: 0.1 },
  { s: "whoosh", toma: 1, t: 0.2, v: 0.8 },
  { s: "ding", toma: 1, t: 1.45, v: 0.7 },
  { s: "whoosh", toma: 2, t: 0.05, v: 0.7 },
  { s: "ding", toma: 2, t: 1.3 },
  { s: "click", toma: 3, t: 0.3 },
  { s: "click", toma: 3, t: 0.6 },
  { s: "click", toma: 3, t: 0.9, v: 1.1 },
  { s: "click", toma: 3, t: 1.2 },
];
