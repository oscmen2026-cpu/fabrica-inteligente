// Kit de las «tomas» del quiz KUK ART: el mini video de arriba (SVG de 960×600, estilo plano con contorno negro).
// Todo depende del tiempo: nada de Math.random, Date.now ni animaciones CSS.
import React from "react";

export const TW = 960, TH = 600;
export const INK = "#1B1430";
export const P = {
  ink: INK, blanco: "#FFFFFF", negro: "#1B1430", amarillo: "#FFD23F", naranja: "#FF8A1F", rojo: "#F0364A", rosa: "#FF5FA2",
  morado: "#7B3FE4", azul: "#2F7BEA", celeste: "#7FD3FF", turquesa: "#16C2B0", verde: "#3CC86A", verdeOsc: "#23944A",
  cafe: "#8A5A2B", cafeClaro: "#C08A4E", piel: "#F6C79B", pielMorena: "#C98A5B", gris: "#9AA3B5", grisOsc: "#5D6577",
  cielo: "#8FD8FF", noche: "#1E2A5A", nocheOsc: "#121A3D", mar: "#1F8BD8", marOsc: "#1667A8", arena: "#F2D08A", pasto: "#5BD15B",
};

// ---------- tiempo ----------
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** progreso 0→1 entre a y b */
export const k = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const io = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const outC = (p: number) => 1 - Math.pow(1 - p, 3);
export const backOut = (p: number) => { if (p <= 0) return 0; if (p >= 1) return 1; const c1 = 1.9, c3 = c1 + 1, u = p - 1; return 1 + c3 * u * u * u + c1 * u * u; };
/** aparece con rebote en el segundo a */
export const pop = (t: number, a: number, d = 0.3) => backOut(k(t, a, a + d));
/** aleatorio fijo (0..1) */
export const azar = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** oscilación */
export const osc = (t: number, vel = 1, fase = 0) => Math.sin((t * vel + fase) * Math.PI * 2);
/** sacudida: devuelve [dx, dy] que se apaga tras el golpe en `cuando` */
export const sacude = (t: number, cuando: number, fuerza = 18, dura = 0.45): [number, number] => {
  const p = k(t, cuando, cuando + dura);
  if (t < cuando || p >= 1) return [0, 0];
  const f = fuerza * (1 - p);
  return [Math.sin(t * 90) * f, Math.cos(t * 77) * f * 0.8];
};
export const tono = (hex: string, f: number) => {
  const n = hex.replace("#", "");
  const c = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16));
  const m = c.map((v) => (f >= 1 ? Math.round(v + (255 - v) * (f - 1)) : Math.round(v * f)));
  return "#" + m.map((v) => clamp(v, 0, 255).toString(16).padStart(2, "0")).join("");
};

// ---------- cámara de la toma ----------
/** Cámara: zoom y paneo suave a lo largo de la toma (d = duración). de/a = {x, y, z} centro y zoom. sac = sacudida [dx,dy]. */
export const Camara: React.FC<{ t: number; d: number; de?: { x: number; y: number; z: number }; a?: { x: number; y: number; z: number }; sac?: [number, number]; children: React.ReactNode }> = ({ t, d, de = { x: 480, y: 300, z: 1 }, a, sac = [0, 0], children }) => {
  const p = io(k(t, 0, d));
  const fin = a ?? { x: de.x, y: de.y, z: de.z * 1.08 };
  const x = lerp(de.x, fin.x, p), y = lerp(de.y, fin.y, p), z = lerp(de.z, fin.z, p);
  return <g transform={`translate(${480 + sac[0]} ${300 + sac[1]}) scale(${z}) translate(${-x} ${-y})`}>{children}</g>;
};

// ---------- fondos ----------
/** fondo de rayos (sol radiante) para tomas «de estudio» */
export const RayosToma: React.FC<{ t: number; c1: string; c2: string; cx?: number; cy?: number }> = ({ t, c1, c2, cx = 480, cy = 300 }) => (
  <g>
    <rect x={-400} y={-400} width={1760} height={1400} fill={c1} />
    <g transform={`rotate(${t * 12} ${cx} ${cy})`}>
      {Array.from({ length: 16 }, (_, i) => {
        const a0 = (i / 16) * Math.PI * 2, a1 = a0 + Math.PI / 16;
        return <path key={i} d={`M ${cx} ${cy} L ${cx + Math.cos(a0) * 1500} ${cy + Math.sin(a0) * 1500} L ${cx + Math.cos(a1) * 1500} ${cy + Math.sin(a1) * 1500} Z`} fill={c2} />;
      })}
    </g>
  </g>
);
/** cielo en franjas planas (de arriba hacia el horizonte) */
export const Cielo: React.FC<{ colores?: string[]; hasta?: number }> = ({ colores = ["#5EC3FF", "#7FD3FF", "#A6E3FF"], hasta = 600 }) => (
  <g>{colores.map((c, i) => <rect key={i} x={-400} y={-400 + (i * (hasta + 400)) / colores.length} width={1760} height={(hasta + 400) / colores.length + 2} fill={c} />)}</g>
);
export const CIELO_DIA = ["#4FB8FF", "#74CCFF", "#9BDDFF"];
export const CIELO_NOCHE = ["#0F1638", "#1A2452", "#26346B"];
export const CIELO_TORMENTA = ["#3A4566", "#4B5778", "#5E6A8A"];
export const CIELO_ATARDECER = ["#FF7A59", "#FFA45C", "#FFD27A"];

export const Sol: React.FC<{ x: number; y: number; r?: number; t: number }> = ({ x, y, r = 60, t }) => (
  <g>
    <g transform={`rotate(${t * 20} ${x} ${y})`}>
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={x + Math.cos(a) * (r + 12)} y1={y + Math.sin(a) * (r + 12)} x2={x + Math.cos(a) * (r + 34)} y2={y + Math.sin(a) * (r + 34)} stroke="#FFB800" strokeWidth={10} strokeLinecap="round" />; })}
    </g>
    <circle cx={x} cy={y} r={r} fill="#FFD23F" stroke={INK} strokeWidth={5} />
    <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.25} fill="#FFF3B0" />
  </g>
);
export const Luna: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 50 }) => (
  <g>
    <circle cx={x} cy={y} r={r * 1.6} fill="#FFF7C2" opacity={0.15} />
    <circle cx={x} cy={y} r={r} fill="#FFF3B0" stroke={INK} strokeWidth={5} />
    <circle cx={x - r * 0.3} cy={y + r * 0.2} r={r * 0.18} fill="#E8DB8C" /><circle cx={x + r * 0.35} cy={y - r * 0.25} r={r * 0.12} fill="#E8DB8C" />
  </g>
);
export const Estrellas: React.FC<{ t: number; n?: number; alto?: number }> = ({ t, n = 30, alto = 330 }) => (
  <g>{Array.from({ length: n }, (_, i) => { const x = azar(i) * 960, y = azar(i + 50) * alto, s = 2 + azar(i + 9) * 4; const b = 0.5 + 0.5 * osc(t, 0.8 + azar(i) , azar(i + 3)); return <circle key={i} cx={x} cy={y} r={s * (0.6 + 0.4 * b)} fill="#FFFFFF" opacity={0.5 + 0.5 * b} />; })}</g>
);
export const Nube: React.FC<{ x: number; y: number; s?: number; color?: string; t?: number; vel?: number }> = ({ x, y, s = 1, color = "#FFFFFF", t = 0, vel = 0 }) => (
  <g transform={`translate(${x + t * vel} ${y}) scale(${s})`}>
    <path d="M -90 30 Q -110 -10 -70 -20 Q -60 -60 -15 -50 Q 10 -80 50 -55 Q 95 -60 95 -15 Q 125 0 100 30 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -70 18 Q -40 28 -10 18" stroke={tono(color, 0.85)} strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);
/** cerros y pasto en el horizonte y */
export const Campo: React.FC<{ y?: number; color?: string; cerros?: string }> = ({ y = 430, color = P.pasto, cerros = "#46B65A" }) => (
  <g>
    <path d={`M -400 ${y} Q -200 ${y - 120} 0 ${y - 20} Q 200 ${y - 150} 420 ${y - 10} Q 640 ${y - 140} 860 ${y - 20} Q 1100 ${y - 110} 1360 ${y} L 1360 1000 L -400 1000 Z`} fill={cerros} stroke={INK} strokeWidth={5} />
    <rect x={-400} y={y} width={1760} height={600} fill={color} stroke={INK} strokeWidth={5} />
    {Array.from({ length: 26 }, (_, i) => { const x = -100 + i * 45 + azar(i) * 20, yy = y + 30 + azar(i + 7) * 140; return <path key={i} d={`M ${x} ${yy} l 6 -16 l 6 16 m 2 0 l 6 -12 l 4 12`} stroke={tono(color, 0.75)} strokeWidth={4} fill="none" strokeLinecap="round" />; })}
  </g>
);

// ---------- clima y efectos ----------
export const Lluvia: React.FC<{ t: number; n?: number; vel?: number; color?: string; inclina?: number }> = ({ t, n = 60, vel = 900, color = "#BFE6FF", inclina = -0.25 }) => (
  <g>{Array.from({ length: n }, (_, i) => {
    const x0 = azar(i) * 1200 - 120, y = ((azar(i + 99) * 800 + t * vel) % 800) - 100, x = x0 + y * inclina;
    return <line key={i} x1={x} y1={y} x2={x + 26 * inclina} y2={y + 30} stroke={color} strokeWidth={4} strokeLinecap="round" opacity={0.8} />;
  })}</g>
);
/** rayo que cae en el segundo `cuando` (dura ~0.3 s) con destello de toda la toma */
export const Rayo: React.FC<{ t: number; cuando: number; x?: number }> = ({ t, cuando, x = 600 }) => {
  const p = k(t, cuando, cuando + 0.35);
  if (t < cuando || p >= 1) return null;
  const vis = p < 0.15 || (p > 0.3 && p < 0.5) ? 1 : 0.35;
  return (
    <g opacity={vis}>
      <rect x={-400} y={-400} width={1760} height={1400} fill="#FFFFFF" opacity={0.45 * (1 - p)} />
      <path d={`M ${x} -20 L ${x - 40} 140 L ${x + 10} 140 L ${x - 50} 330 L ${x + 60} 120 L ${x + 5} 120 L ${x + 45} -20 Z`} fill="#FFF36B" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};
/** olas en la altura y */
export const Olas: React.FC<{ t: number; y: number; color?: string; alto?: number; vel?: number }> = ({ t, y, color = P.mar, alto = 22, vel = 1 }) => {
  const capas = [0, 1, 2];
  return (
    <g>{capas.map((c) => {
      const yy = y + c * 34, desp = (t * 60 * vel * (c % 2 ? -1 : 1)) % 120;
      let d = `M ${-400 + desp} ${yy}`;
      for (let i = 0; i < 16; i++) d += ` q 30 ${-alto} 60 0 q 30 ${alto} 60 0`;
      d += ` L 1600 1000 L -400 1000 Z`;
      return <path key={c} d={d} fill={tono(color, 1 - c * 0.12)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
    })}</g>
  );
};
/** onomatopeya tipo cómic que salta en `cuando` («¡PUM!», «¡ZAS!») */
export const Onoma: React.FC<{ t: number; cuando: number; texto: string; x: number; y: number; color?: string; size?: number; rot?: number }> = ({ t, cuando, texto, x, y, color = P.amarillo, size = 90, rot = -8 }) => {
  const s = pop(t, cuando, 0.25);
  if (s <= 0) return null;
  const w = texto.length * size * 0.55 + 60;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d={Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, r = i % 2 ? 0.75 : 1; return `${i ? "L" : "M"} ${Math.cos(a) * w * 0.62 * r} ${Math.sin(a) * size * 1.05 * r}`; }).join(" ") + " Z"} fill={P.rojo} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <text x={0} y={size * 0.35} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={size} fill={color} stroke={INK} strokeWidth={8} style={{ paintOrder: "stroke" }}>{texto}</text>
    </g>
  );
};
/** signos de interrogación que flotan alrededor de (x, y) */
export const Signos: React.FC<{ t: number; x: number; y: number; n?: number; r?: number; desde?: number }> = ({ t, x, y, n = 3, r = 90, desde = 0 }) => (
  <g>{Array.from({ length: n }, (_, i) => {
    const s = pop(t, desde + i * 0.15), a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.8;
    const xx = x + Math.cos(a) * r, yy = y + Math.sin(a) * r + osc(t, 1.2, i * 0.3) * 8;
    return <text key={i} x={xx} y={yy} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={70 * s} fill={i % 2 ? P.amarillo : P.blanco} stroke={INK} strokeWidth={7} style={{ paintOrder: "stroke" }} transform={`rotate(${osc(t, 0.8, i) * 12} ${xx} ${yy})`}>?</text>;
  })}</g>
);
/** destellos/brillos alrededor de un punto */
export const Brillos: React.FC<{ t: number; x: number; y: number; r?: number; n?: number; color?: string }> = ({ t, x, y, r = 80, n = 6, color = "#FFF6A8" }) => (
  <g>{Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + t * 0.6, b = 0.5 + 0.5 * osc(t, 1.5, i / n), s = 10 + 12 * b;
    const xx = x + Math.cos(a) * r, yy = y + Math.sin(a) * r;
    return <path key={i} d={`M ${xx} ${yy - s} Q ${xx} ${yy} ${xx + s} ${yy} Q ${xx} ${yy} ${xx} ${yy + s} Q ${xx} ${yy} ${xx - s} ${yy} Q ${xx} ${yy} ${xx} ${yy - s} Z`} fill={color} stroke={INK} strokeWidth={2.5} />;
  })}</g>
);
/** líneas de velocidad horizontales (para cosas que corren) */
export const Velocidad: React.FC<{ t: number; y?: number; alto?: number; color?: string }> = ({ t, y = 300, alto = 300, color = "#FFFFFF" }) => (
  <g opacity={0.8}>{Array.from({ length: 14 }, (_, i) => { const yy = y - alto / 2 + azar(i) * alto, x = 1000 - ((t * 1800 + azar(i + 4) * 1200) % 1400); return <line key={i} x1={x} y1={yy} x2={x + 120 + azar(i) * 120} y2={yy} stroke={color} strokeWidth={5} strokeLinecap="round" />; })}</g>
);
export const Confeti: React.FC<{ t: number; desde?: number; n?: number }> = ({ t, desde = 0, n = 40 }) => {
  if (t < desde) return null;
  const cs = [P.amarillo, P.rojo, P.turquesa, P.rosa, P.verde, P.azul];
  return <g>{Array.from({ length: n }, (_, i) => { const tt = t - desde, x = azar(i) * 960 + osc(tt, 0.7, i * 0.1) * 30, y = -30 + tt * (250 + azar(i + 5) * 250); return <rect key={i} x={x} y={y} width={14} height={8} fill={cs[i % cs.length]} transform={`rotate(${tt * 300 + i * 40} ${x} ${y})`} />; })}</g>;
};
/** sombra ovalada en el piso */
export const Sombra: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 80 }) => <ellipse cx={x} cy={y} rx={w} ry={w * 0.18} fill="#000000" opacity={0.18} />;
/** viñeta oscura alrededor (para acercamientos dramáticos) */
export const Vineta: React.FC<{ fuerza?: number }> = ({ fuerza = 0.5 }) => (
  <g>
    <defs><radialGradient id="vin" cx="50%" cy="50%" r="70%"><stop offset="55%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#000" stopOpacity={fuerza} /></radialGradient></defs>
    <rect x={0} y={0} width={960} height={600} fill="url(#vin)" />
  </g>
);
/** texto grande de cartel dentro de la toma */
export const Letrero: React.FC<{ x: number; y: number; texto: string; size?: number; color?: string; s?: number; rot?: number }> = ({ x, y, texto, size = 80, color = P.blanco, s = 1, rot = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="TnAnton, Impact" fontSize={size} fill={color} stroke={INK} strokeWidth={size / 9} style={{ paintOrder: "stroke" }} transform={`rotate(${rot} ${x} ${y}) translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>{texto}</text>
);

// ---------- gente sencilla para las tomas ----------
/** persona de caricatura de cuerpo entero (pies en x, y; mide ~220 px con s = 1). camina = fase de caminar. */
export const Persona: React.FC<{ x: number; y: number; s?: number; t?: number; piel?: string; ropa?: string; pantalon?: string; pelo?: string; camina?: boolean; brazo?: number; voltea?: boolean; boca?: "feliz" | "o" | "susto"; gorro?: React.ReactNode }> = ({ x, y, s = 1, t = 0, piel = P.piel, ropa = P.azul, pantalon = "#3B3F6B", pelo = "#4A2E1A", camina = false, brazo = 0, voltea = false, boca = "feliz", gorro }) => {
  const f = camina ? osc(t, 2.2) : 0, bob = camina ? Math.abs(f) * -5 : 0;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${voltea ? -s : s} ${s})`}>
      <Sombra x={0} y={0} w={50} />
      <path d={`M -12 -90 L ${-14 + f * 22} -4`} stroke={pantalon} strokeWidth={22} strokeLinecap="round" />
      <path d={`M 12 -90 L ${14 - f * 22} -4`} stroke={pantalon} strokeWidth={22} strokeLinecap="round" />
      <ellipse cx={-14 + f * 22} cy={-2} rx={17} ry={9} fill={INK} /><ellipse cx={14 - f * 22} cy={-2} rx={17} ry={9} fill={INK} />
      <path d="M -36 -100 Q -40 -165 0 -168 Q 40 -165 36 -100 Z" fill={ropa} stroke={INK} strokeWidth={5} />
      <path d={`M -32 -155 L ${-52 - f * 16} ${-100 + Math.abs(f) * 4}`} stroke={ropa} strokeWidth={18} strokeLinecap="round" />
      <path d={`M 32 -155 L ${52 + f * 16 + brazo * 10} ${-100 - brazo * 70}`} stroke={ropa} strokeWidth={18} strokeLinecap="round" />
      <circle cx={-52 - f * 16} cy={-96} r={11} fill={piel} stroke={INK} strokeWidth={4} />
      <circle cx={52 + f * 16 + brazo * 10} cy={-96 - brazo * 70} r={11} fill={piel} stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={-205} r={40} fill={piel} stroke={INK} strokeWidth={5} />
      <path d="M -40 -212 Q -38 -252 0 -250 Q 38 -252 40 -212 Q 22 -228 0 -226 Q -22 -228 -40 -212 Z" fill={pelo} stroke={INK} strokeWidth={4} />
      <circle cx={-14} cy={-205} r={5} fill={INK} /><circle cx={14} cy={-205} r={5} fill={INK} />
      {boca === "feliz" ? <path d="M -12 -188 Q 0 -178 12 -188" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" /> : <ellipse cx={0} cy={-185} rx={boca === "susto" ? 9 : 6} ry={boca === "susto" ? 12 : 7} fill="#7A1F2B" stroke={INK} strokeWidth={3} />}
      {gorro}
    </g>
  );
};
