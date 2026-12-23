// El personaje que presenta el quiz: medio cuerpo, hablando, señala la pregunta con una mano; la otra descansa casi quieta.
// Se arma con una ficha (JSON) que inventa la IA o que describe a un personaje famoso tal cual.
import React from "react";
import { INK, clamp, lerp, osc, tono, azar } from "./kit";

export type Ficha = {
  nombre: string;
  piel: string;
  cabello: { estilo: string; color: string };
  cara?: { pecas?: boolean; chapetes?: boolean; bigote?: string | null; barba?: string | null; lentes?: string; lentesColor?: string; ojos?: string; cejas?: string; dientes?: string };
  gorro?: { tipo: string; color: string; color2?: string; patron?: string };
  mascara?: { color: string; color2?: string; patron?: string; lentes?: string };
  ropa: { tipo: string; color: string; color2?: string; patron?: string; mangas?: string; cuello?: string; tirantes?: string; corbata?: string; emblema?: string; emblemaColor?: string; botones?: boolean; parche?: string };
  pantalon?: string;
  guantes?: string;
  accesorio?: string;
  accesorioColor?: string;
  arquetipo?: string;
  /** animal, robot o extraterrestre; vacío = persona. `piel` es el color de su cuerpo y `piel2` el del hocico o la panza */
  especie?: string;
  piel2?: string;
  /** forma: cabeza [ancho, alto] y cuerpo (ancho), 1 = normal */
  cabeza?: [number, number];
  cuerpo?: number;
};

export const FICHA_EJEMPLO: Ficha = {
  nombre: "Profe Lalo", piel: "#E8B58C", cabello: { estilo: "copete", color: "#2B1B12" },
  cara: { lentes: "redondos", bigote: "#2B1B12", chapetes: true },
  ropa: { tipo: "saco", color: "#2F7BEA", color2: "#FFFFFF", corbata: "#F0364A" },
};

type Pt = [number, number];
/** brazo de dos huesos: devuelve el codo para que la mano llegue a `m` desde el hombro `h` */
const codo = (h: Pt, m: Pt, l1: number, l2: number, lado: number): Pt => {
  const dx = m[0] - h[0], dy = m[1] - h[1];
  const d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 1);
  const a = Math.atan2(dy, dx);
  const b = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return [h[0] + Math.cos(a + lado * b) * l1, h[1] + Math.sin(a + lado * b) * l1];
};

const Patron: React.FC<{ id: string; r: Ficha["ropa"] | { color: string; color2?: string; patron?: string } }> = ({ id, r }) => {
  const c2 = r.color2 || tono(r.color, 0.7);
  if (r.patron === "rayas") return <pattern id={id} patternUnits="userSpaceOnUse" width={60} height={44}><rect width={60} height={44} fill={r.color} /><rect y={22} width={60} height={22} fill={c2} /></pattern>;
  if (r.patron === "cuadros") return (
    <pattern id={id} patternUnits="userSpaceOnUse" width={56} height={56}>
      <rect width={56} height={56} fill={r.color} />
      <rect x={0} y={18} width={56} height={14} fill={c2} opacity={0.55} /><rect x={18} y={0} width={14} height={56} fill={c2} opacity={0.55} />
      <rect x={0} y={44} width={56} height={4} fill={INK} opacity={0.25} /><rect x={44} y={0} width={4} height={56} fill={INK} opacity={0.25} />
    </pattern>
  );
  if (r.patron === "lunares") return <pattern id={id} patternUnits="userSpaceOnUse" width={50} height={50}><rect width={50} height={50} fill={r.color} /><circle cx={12} cy={12} r={7} fill={c2} /><circle cx={37} cy={37} r={7} fill={c2} /></pattern>;
  if (r.patron === "telarana") return (
    <pattern id={id} patternUnits="userSpaceOnUse" width={70} height={70}>
      <rect width={70} height={70} fill={r.color} />
      <path d="M 0 0 L 70 70 M 70 0 L 0 70 M 35 0 L 35 70 M 0 35 L 70 35" stroke={INK} strokeWidth={2.5} opacity={0.75} />
      <path d="M 20 35 Q 35 28 50 35 Q 42 50 35 55 Q 28 50 20 35 M 8 35 Q 35 15 62 35" stroke={INK} strokeWidth={2} fill="none" opacity={0.6} />
    </pattern>
  );
  return <pattern id={id} patternUnits="userSpaceOnUse" width={10} height={10}><rect width={10} height={10} fill={r.color} /></pattern>;
};

const Mano: React.FC<{ x: number; y: number; ang: number; color: string; senala?: boolean; abre?: number; relaja?: boolean }> = ({ x, y, ang, color, senala, abre = 1, relaja }) => (
  <g transform={`translate(${x} ${y}) rotate(${(ang * 180) / Math.PI}) scale(1.3)`}>
    {senala ? (
      <g>
        <rect x={6} y={-11} width={62} height={22} rx={11} fill={color} stroke={INK} strokeWidth={6} />
        <ellipse cx={0} cy={4} rx={34} ry={30} fill={color} stroke={INK} strokeWidth={6} />
        <path d="M -14 -14 Q 2 -24 16 -14" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M 8 20 Q 0 30 -14 24" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
    ) : relaja ? (
      // mano abierta y relajada (descansa frente al pecho): palma y encima los dedos separados, pulgar arriba
      <g>
        <ellipse cx={2} cy={2} rx={30} ry={27} fill={color} stroke={INK} strokeWidth={6} />
        {[-0.3, -0.1, 0.1, 0.3].map((a, i) => <rect key={i} x={14} y={-8} width={[40, 47, 45, 37][i]} height={16} rx={8} fill={color} stroke={INK} strokeWidth={5} transform={`translate(0 ${(i - 1.5) * 13}) rotate(${a * abre * 40})`} />)}
        <ellipse cx={4} cy={2} rx={22} ry={22} fill={color} />
        <rect x={-4} y={-8} width={34} height={16} rx={8} fill={color} stroke={INK} strokeWidth={5} transform="translate(0 -18) rotate(-50)" />
      </g>
    ) : (
      <g>
        {[-0.5, -0.17, 0.17, 0.5].map((a, i) => { const aa = a * (0.6 + 0.6 * abre); return <rect key={i} x={10} y={-9} width={i === 0 || i === 3 ? 42 : 50} height={18} rx={9} fill={color} stroke={INK} strokeWidth={5} transform={`rotate(${(aa * 180) / Math.PI})`} />; })}
        <rect x={-6} y={-9} width={38} height={18} rx={9} fill={color} stroke={INK} strokeWidth={5} transform={`rotate(${-80 * abre - 20})`} />
        <ellipse cx={4} cy={0} rx={32} ry={30} fill={color} stroke={INK} strokeWidth={6} />
      </g>
    )}
  </g>
);

/** Brazo con manga; desde el hombro h hasta la mano m. */
const Brazo: React.FC<{ h: Pt; m: Pt; lado: number; manga: string; manga2: string; corta: boolean; piel: string; mano: string; senala?: boolean; abre?: number; codoFijo?: Pt }> = ({ h, m, lado, manga, manga2, corta, piel, mano, senala, abre, codoFijo }) => {
  const e = codoFijo || codo(h, m, 150, 140, lado);
  const ang = Math.atan2(m[1] - e[1], m[0] - e[0]);
  const relaja = !!codoFijo && !senala;
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M ${h[0]} ${h[1]} L ${e[0]} ${e[1]} L ${m[0]} ${m[1]}`} stroke={INK} strokeWidth={68} />
      <path d={`M ${e[0]} ${e[1]} L ${m[0]} ${m[1]}`} stroke={corta ? piel : manga} strokeWidth={56} />
      <path d={`M ${h[0]} ${h[1]} L ${e[0]} ${e[1]}`} stroke={manga} strokeWidth={56} />
      {corta ? <path d={`M ${lerp(h[0], e[0], 0.78)} ${lerp(h[1], e[1], 0.78)} L ${e[0]} ${e[1]}`} stroke={manga2} strokeWidth={60} strokeLinecap="butt" /> : <path d={`M ${lerp(e[0], m[0], 0.8)} ${lerp(e[1], m[1], 0.8)} L ${lerp(e[0], m[0], 0.9)} ${lerp(e[1], m[1], 0.9)}`} stroke={manga2} strokeWidth={60} strokeLinecap="butt" />}
      <Mano x={m[0]} y={m[1]} ang={ang} color={mano} senala={senala} abre={abre} relaja={relaja} />
    </g>
  );
};

const Ojo: React.FC<{ x: number; parp: number; mira: Pt; color: string; abre: number }> = ({ x, parp, mira, color, abre }) => {
  const ry = 25 * abre * (1 - parp);
  return (
    <g>
      <ellipse cx={x} cy={-8} rx={22} ry={Math.max(2, ry)} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
      {ry > 6 && (
        <g>
          <circle cx={x + mira[0] * 8} cy={-6 + mira[1] * 8} r={13} fill={color} />
          <circle cx={x + mira[0] * 8} cy={-6 + mira[1] * 8} r={7} fill={INK} />
          <circle cx={x + mira[0] * 8 - 4} cy={-10 + mira[1] * 8} r={4} fill="#FFFFFF" />
        </g>
      )}
    </g>
  );
};

/** Personaje de medio cuerpo. (x, y) = centro de la cabeza. habla = 0..1 (apertura de boca), apunta = punto en pantalla al que señala. */
/** pose = la mano libre: «pecho» (descansa frente al pecho), «saluda» (saluda junto a la cara), «arriba» (brazo arriba, festejando). */
export const Personaje: React.FC<{ f: Ficha; x: number; y: number; t: number; habla: number; apunta: Pt; s?: number; feliz?: number; pose?: string }> = ({ f, x, y, t, habla, apunta, s = 1, feliz = 0, pose = "pecho" }) => {
  const piel = f.piel || "#F2C29B";
  const ropa = f.ropa || { tipo: "playera", color: "#2F7BEA" };
  const mano = f.guantes || piel;
  const corta = ropa.mangas === "cortas" || (ropa.tipo === "playera" && ropa.mangas !== "largas");
  const manga = `url(#ropa-${f.nombre.length})`;
  const manga2 = ropa.tipo === "saco" || ropa.tipo === "bata" ? (ropa.color2 || "#FFFFFF") : tono(ropa.color, 0.8);
  const masc = f.gorro?.tipo === "mascara" ? (f.mascara || { color: f.gorro.color, color2: f.gorro.color2, patron: "telarana" }) : null;

  // movimiento
  const bob = osc(t, 0.55) * 6 + habla * 4;
  const incl = osc(t, 0.37, 0.2) * 3 + habla * 2;
  // parpadeo fijo cada ~3 s
  const fase = (t + 0.7) % 3.1, parp = fase < 0.14 ? Math.sin((fase / 0.14) * Math.PI) : 0;
  const cejas = habla * 9 + Math.max(0, osc(t, 0.9)) * 4 + feliz * 6;
  // la cabeza mira hacia donde señala
  const ax = (apunta[0] - x) / s, ay = (apunta[1] - y) / s;
  const dist = Math.hypot(ax, ay) || 1;
  const mira: Pt = [clamp((ax / dist) * 1.2, -1, 1), clamp((ay / dist) * 1.2, -1, 1)];

  // hombros y manos (coordenadas relativas al centro de la cabeza)
  const cu = f.cuerpo || 1, [cw, ch] = f.cabeza || [1, 1], esp = masc ? "" : f.especie || "";
  const hD: Pt = [128 * cu, 190], hI: Pt = [-128 * cu, 190];
  const jab = Math.max(0, osc(t, 1.4)) * 4; // la mano que señala apenas se mueve
  const mD: Pt = [clamp(ax, 150, 330) - (ax / dist) * jab * 0.3, clamp(ay, -60, 160) - jab];
  const g1 = osc(t, 0.8, 0.1), g2 = osc(t, 1.3, 0.4);
  // la otra mano descansa abierta frente al pecho: codo abajo al costado y antebrazo cruzando suave hacia el centro
  const eI: Pt = pose === "saluda" ? [-232 + g1 * 3, 160 + g2 * 3] : pose === "arriba" ? [-222 + g1 * 3, 55 + g2 * 3] : pose === "cintura" ? [-262 * cu + g1 * 3, 300 + g2 * 2] : pose === "abajo" ? [-178 * cu + g1 * 2, 335] : [-200 + g1 * 3, 315 + g2 * 2];
  const mI: Pt = pose === "saluda" ? [-200 + osc(t, 1.6) * 18, -10 + g2 * 4] : pose === "arriba" ? [-196 + g1 * 5, -150 + Math.max(0, osc(t, 1.1)) * -10] : pose === "cintura" ? [-150 * cu, 372 + g2 * 2] : pose === "abajo" ? [-206 * cu + g1 * 8, 470] : [-62 + g1 * 4, 252 + g2 * 3 - Math.max(0, habla) * 3];

  const pelo = f.cabello?.color || "#3A2416";
  const est = f.cabello?.estilo || "corto";
  const gorro = f.gorro && f.gorro.tipo !== "ninguno" ? f.gorro : null;
  const cara = f.cara || {};
  const id = `ropa-${f.nombre.length}`, idG = `gorro-${f.nombre.length}`, idM = `masc-${f.nombre.length}`;
  const bocaA = clamp(habla, 0, 1);

  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s}) rotate(${incl * 0.3})`}>
      <defs>
        <Patron id={id} r={ropa} />
        {gorro && <Patron id={idG} r={{ color: gorro.color, color2: gorro.color2, patron: gorro.patron }} />}
        {masc && <Patron id={idM} r={{ color: masc.color, color2: masc.color2, patron: masc.patron === "liso" ? "liso" : "telarana" }} />}
        <clipPath id={`torso-${id}`}><path d="M -60 125 Q -150 128 -168 205 L -185 470 L 185 470 L 168 205 Q 150 128 60 125 Z" /></clipPath>
      </defs>

      {/* pelo de atrás */}
      {!masc && !esp && ["largo", "melena", "coletas", "chongo", "afro", "trenzas", "ondulado", "cola"].includes(est) && (
        <g transform={`scale(${cw} 1)`} fill={pelo} stroke={INK} strokeWidth={6}>
          {est === "largo" && <path d="M -110 -40 Q -130 120 -90 190 L 90 190 Q 130 120 110 -40 Z" />}
          {est === "melena" && <path d="M -112 -40 Q -128 70 -95 105 L 95 105 Q 128 70 112 -40 Z" />}
          {est === "coletas" && <><ellipse cx={-130} cy={20} rx={40} ry={70} /><ellipse cx={130} cy={20} rx={40} ry={70} /></>}
          {est === "chongo" && <circle cx={0} cy={-125 * ch} r={48} />}
          {est === "afro" && <path d="M -110 60 Q -190 40 -172 -40 Q -190 -120 -112 -150 Q -70 -215 0 -200 Q 70 -215 112 -150 Q 190 -120 172 -40 Q 190 40 110 60 Z" />}
          {est === "trenzas" && [-1, 1].map((g) => <g key={g}>{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={g * (118 + i * 3)} cy={40 + i * 44} rx={27 - i * 2} ry={27} />)}<rect x={g * 128 - 16} y={186} width={32} height={16} rx={7} fill="#F0364A" /></g>)}
          {est === "ondulado" && <path d="M -108 -40 Q -160 0 -128 50 Q -165 90 -126 130 Q -150 175 -96 200 L 96 200 Q 150 175 126 130 Q 165 90 128 50 Q 160 0 108 -40 Z" />}
          {est === "cola" && <path d="M 40 -110 Q 190 -170 176 -20 Q 170 70 122 96 Q 140 10 104 -40 Z" />}
        </g>
      )}

      <g transform={`scale(${cu} 1)`}>
      {/* torso */}
      <path d="M -60 125 Q -150 128 -168 205 L -185 470 L 185 470 L 168 205 Q 150 128 60 125 Z" fill={`url(#${id})`} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <g clipPath={`url(#torso-${id})`}>
        {ropa.patron === "telarana" && Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return <line key={i} x1={0} y1={200} x2={Math.cos(a) * 400} y2={200 + Math.sin(a) * 400} stroke={INK} strokeWidth={3} opacity={0.6} />; })}
        {f.pantalon && <g><rect x={-200} y={372} width={400} height={120} fill={f.pantalon} stroke={INK} strokeWidth={6} /><rect x={-200} y={372} width={400} height={16} fill={tono(f.pantalon, 0.75)} />
          {ropa.parche && <rect x={60} y={400} width={52} height={46} rx={6} fill={ropa.parche} stroke={INK} strokeWidth={4} strokeDasharray="8 6" transform="rotate(-8 86 423)" />}</g>}
        {ropa.tipo === "saco" && <g><path d="M -45 125 L 0 300 L 45 125 Z" fill={ropa.color2 || "#FFFFFF"} stroke={INK} strokeWidth={5} /><path d="M -62 128 L -10 300 L -70 250 L -95 170 Z M 62 128 L 10 300 L 70 250 L 95 170 Z" fill={tono(ropa.color, 0.82)} stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>}
        {ropa.tipo === "bata" && <g><path d="M -40 125 L 0 260 L 40 125 Z" fill={ropa.color2 || "#7FB7FF"} stroke={INK} strokeWidth={5} /><line x1={0} y1={260} x2={0} y2={470} stroke={INK} strokeWidth={5} /><rect x={60} y={250} width={60} height={50} rx={6} fill="none" stroke={INK} strokeWidth={4} /></g>}
        {ropa.tipo === "overol" && <g><rect x={-95} y={250} width={190} height={240} rx={20} fill={ropa.color2 || "#3060B0"} stroke={INK} strokeWidth={6} /><rect x={-40} y={280} width={80} height={60} rx={8} fill={tono(ropa.color2 || "#3060B0", 0.85)} stroke={INK} strokeWidth={4} /></g>}
        {ropa.tipo === "sudadera" && <g><path d="M -60 128 Q 0 210 60 128" fill={tono(ropa.color, 0.85)} stroke={INK} strokeWidth={5} /><line x1={-20} y1={185} x2={-24} y2={260} stroke={INK} strokeWidth={4} /><line x1={20} y1={185} x2={24} y2={260} stroke={INK} strokeWidth={4} /><rect x={-80} y={330} width={160} height={70} rx={14} fill={tono(ropa.color, 0.88)} stroke={INK} strokeWidth={5} /></g>}
        {ropa.tipo === "camisa" && <g><line x1={0} y1={150} x2={0} y2={470} stroke={INK} strokeWidth={4} />{[200, 260, 320].map((yy) => <circle key={yy} cx={14} cy={yy} r={6} fill={ropa.color2 || "#FFFFFF"} stroke={INK} strokeWidth={3} />)}</g>}
        {ropa.tipo === "vestido" && <path d="M -120 300 Q 0 330 120 300" stroke={ropa.color2 || "#FFFFFF"} strokeWidth={16} fill="none" />}
        {ropa.tirantes && <g>{[-1, 1].map((sg) => <g key={sg}><path d={`M ${sg * 78} 140 L ${sg * 70} 380`} stroke={INK} strokeWidth={32} /><path d={`M ${sg * 78} 140 L ${sg * 70} 380`} stroke={ropa.tirantes} strokeWidth={22} /><circle cx={sg * 71} cy={360} r={10} fill="#F2D06B" stroke={INK} strokeWidth={4} /></g>)}</g>}
        {ropa.corbata && <path d="M -14 140 L 14 140 L 22 170 L 10 290 L 0 310 L -10 290 L -22 170 Z" fill={ropa.corbata} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
        {ropa.emblema && ropa.emblema !== "ninguno" && <Emblema tipo={ropa.emblema} color={ropa.emblemaColor || INK} />}
      </g>
      </g>
      {/* cuello */}
      <path d="M -36 70 L -38 140 Q 0 165 38 140 L 36 70 Z" fill={masc ? `url(#${idM})` : piel} stroke={INK} strokeWidth={6} />
      {ropa.cuello && <path d="M -62 125 Q 0 175 62 125 L 52 150 Q 0 195 -52 150 Z" fill={ropa.cuello} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
      {(ropa.tipo === "camisa" || ropa.tipo === "saco") && !ropa.cuello && <path d="M -48 122 L -10 160 L -30 175 L -62 135 Z M 48 122 L 10 160 L 30 175 L 62 135 Z" fill={ropa.tipo === "saco" ? (ropa.color2 || "#FFFFFF") : (ropa.color2 || "#FFFFFF")} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
      {f.accesorio === "bufanda" && <path d="M -70 118 Q 0 165 70 118 L 72 150 Q 0 200 -72 150 Z M 30 150 L 60 260 L 20 262 L 10 160 Z" fill={f.accesorioColor || "#F0364A"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
      {f.accesorio === "collar" && <path d="M -50 135 Q 0 200 50 135" stroke={f.accesorioColor || "#FFD23F"} strokeWidth={9} fill="none" strokeDasharray="2 14" strokeLinecap="round" />}
      {f.accesorio === "medalla" && <g><path d="M -40 130 L 0 220 L 40 130" stroke={f.accesorioColor || "#F0364A"} strokeWidth={12} fill="none" /><circle cx={0} cy={232} r={26} fill="#FFD23F" stroke={INK} strokeWidth={5} /></g>}
      {f.accesorio === "panuelo" && <path d="M -55 128 Q 0 150 55 128 L 0 205 Z" fill={f.accesorioColor || "#F0364A"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}

      {/* brazo que se mueve (izquierda de la pantalla) */}
      <Brazo h={hI} m={mI} codoFijo={eI} lado={-1} manga={manga} manga2={manga2} corta={corta} piel={piel} mano={mano} abre={0.55 + 0.05 * osc(t, 1.1)} />

      {/* cabeza */}
      <g transform={`rotate(${incl + mira[0] * 3}) scale(${cw} ${ch})`}>
        {esp && <Atras e={esp} c={piel} c2={f.piel2 || tono(piel, 1.35)} t={t} />}
        {!esp && <ellipse cx={-98} cy={4} rx={20} ry={28} fill={masc ? masc.color : piel} stroke={INK} strokeWidth={6} />}
        {!esp && <ellipse cx={98} cy={4} rx={20} ry={28} fill={masc ? masc.color : piel} stroke={INK} strokeWidth={6} />}
        {esp === "robot" ? <rect x={-104} y={-104} width={208} height={214} rx={36} fill={piel} stroke={INK} strokeWidth={7} /> : esp === "alien" ? <path d="M 0 112 Q -62 100 -100 14 Q -138 -118 0 -124 Q 138 -118 100 14 Q 62 100 0 112 Z" fill={piel} stroke={INK} strokeWidth={7} /> : <ellipse cx={0} cy={0} rx={esp ? 108 : 100} ry={esp === "rana" ? 98 : 110} fill={masc ? `url(#${idM})` : piel} stroke={INK} strokeWidth={7} />}
        {masc ? (
          <MascaraCara masc={masc} mira={mira} parp={parp} habla={bocaA} cejas={cejas} />
        ) : (
          <g>
            {/* pelo de enfrente */}
            {esp ? <Cara e={esp} c={piel} c2={f.piel2 || tono(piel, 1.35)} /> : <PeloFrente estilo={est} color={pelo} tapado={!!gorro} />}
            {cara.chapetes && <><ellipse cx={-58} cy={38} rx={18} ry={11} fill="#FF8A8A" opacity={0.55} /><ellipse cx={58} cy={38} rx={18} ry={11} fill="#FF8A8A" opacity={0.55} /></>}
            {cara.pecas && Array.from({ length: 10 }, (_, i) => <circle key={i} cx={(i < 5 ? -1 : 1) * (40 + azar(i) * 32)} cy={22 + azar(i + 20) * 22} r={3.4} fill={tono(piel, 0.62)} />)}
            <g transform={esp === "rana" ? "translate(0 -78) scale(1.25)" : undefined}><Ojo x={-38} parp={parp} mira={mira} color={cara.ojos || "#5A3A22"} abre={1 + habla * 0.1} />
            <Ojo x={38} parp={parp} mira={mira} color={cara.ojos || "#5A3A22"} abre={1 + habla * 0.1} /></g>
            {/* cejas */}
            {esp !== "rana" && <path d={`M -62 ${-44 - cejas} Q -40 ${-58 - cejas * 1.2} -16 ${-46 - cejas * 0.6}`} stroke={cara.cejas || (esp ? tono(piel, 0.45) : est === "calvo" ? "#5A4030" : pelo)} strokeWidth={11} strokeLinecap="round" fill="none" />}
            {esp !== "rana" && <path d={`M 16 ${-46 - cejas * 0.6} Q 40 ${-58 - cejas * 1.2} 62 ${-44 - cejas}`} stroke={cara.cejas || (esp ? tono(piel, 0.45) : est === "calvo" ? "#5A4030" : pelo)} strokeWidth={11} strokeLinecap="round" fill="none" />}
            {cara.lentes && cara.lentes !== "no" && <Lentes tipo={cara.lentes} color={cara.lentesColor || INK} />}
            {/* nariz */}
            {!esp && <path d="M -4 6 Q 12 30 -8 36" stroke={tono(piel, 0.6)} strokeWidth={6} fill="none" strokeLinecap="round" />}
            {cara.barba && <path d="M -88 25 Q -80 112 0 118 Q 80 112 88 25 Q 70 70 40 62 Q 0 54 -40 62 Q -70 70 -88 25 Z" fill={cara.barba} stroke={INK} strokeWidth={5} />}
            {/* boca */}
            <g transform={`translate(0 ${62 + bocaA * 4})`}>
              {bocaA > 0.06 ? (
                <g>
                  <path d={`M ${-26 + bocaA * 4} 0 Q 0 ${-6 + feliz * 2} ${26 - bocaA * 4} 0 Q ${22} ${10 + bocaA * 34} 0 ${12 + bocaA * 36} Q ${-22} ${10 + bocaA * 34} ${-26 + bocaA * 4} 0 Z`} fill="#6E1A2A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                  {cara.dientes !== "chimuelo" && <path d={`M -16 1 L 16 1 L 14 9 L -14 9 Z`} fill="#FFFFFF" />}
                  {cara.dientes === "chimuelo" && <path d={`M -16 1 L -4 1 L -4 9 L -14 9 Z M 6 1 L 16 1 L 14 9 L 6 9 Z`} fill="#FFFFFF" />}
                  <ellipse cx={0} cy={6 + bocaA * 30} rx={12} ry={5 + bocaA * 3} fill="#FF7A8A" />
                </g>
              ) : (
                <path d={`M -26 0 Q 0 ${16 + feliz * 10} 26 0`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
              )}
            </g>
            {cara.bigote && <path d="M -46 56 Q -24 34 0 48 Q 24 34 46 56 Q 24 52 0 58 Q -24 52 -46 56 Z" fill={cara.bigote} stroke={INK} strokeWidth={4} />}
          </g>
        )}
        {gorro && <Gorro g={gorro} pat={`url(#${idG})`} />}
      </g>

      {/* brazo que señala (derecha de la pantalla), por encima de todo */}
      <Brazo h={hD} m={mD} lado={1} manga={manga} manga2={manga2} corta={corta} piel={piel} mano={mano} senala />
    </g>
  );
};

const Emblema: React.FC<{ tipo: string; color: string }> = ({ tipo, color }) => {
  if (tipo === "arana") return (
    <g transform="translate(0 250)" stroke={color} strokeWidth={7} strokeLinecap="round" fill="none">
      <ellipse cx={0} cy={0} rx={14} ry={24} fill={color} stroke="none" /><circle cx={0} cy={-28} r={10} fill={color} stroke="none" />
      {[-1, 1].map((sg) => <g key={sg}><path d={`M ${sg * 8} -14 L ${sg * 40} -40 L ${sg * 46} -70`} /><path d={`M ${sg * 10} -4 L ${sg * 50} -10 L ${sg * 64} -32`} /><path d={`M ${sg * 10} 6 L ${sg * 48} 22 L ${sg * 58} 48`} /><path d={`M ${sg * 8} 16 L ${sg * 34} 42 L ${sg * 36} 72`} /></g>)}
    </g>
  );
  if (tipo === "estrella") return <path transform="translate(0 255) scale(1.4)" d="M 0 -40 L 11 -12 L 40 -12 L 17 6 L 25 34 L 0 17 L -25 34 L -17 6 L -40 -12 L -11 -12 Z" fill={color} stroke={INK} strokeWidth={4} />;
  if (tipo === "rayo") return <path transform="translate(0 250) scale(1.3)" d="M 10 -50 L -26 6 L -2 6 L -14 50 L 26 -8 L 2 -8 Z" fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
  if (tipo === "corazon") return <path transform="translate(0 250) scale(1.3)" d="M 0 30 Q -50 -5 -30 -30 Q -12 -45 0 -22 Q 12 -45 30 -30 Q 50 -5 0 30 Z" fill={color} stroke={INK} strokeWidth={4} />;
  if (tipo === "circulo") return <circle cx={0} cy={250} r={48} fill={color} stroke={INK} strokeWidth={5} />;
  return null;
};

const Lentes: React.FC<{ tipo: string; color: string }> = ({ tipo, color }) => {
  if (tipo === "sol") return <g><rect x={-72} y={-32} width={60} height={42} rx={14} fill={INK} /><rect x={12} y={-32} width={60} height={42} rx={14} fill={INK} /><line x1={-12} y1={-18} x2={12} y2={-18} stroke={INK} strokeWidth={6} /><rect x={-62} y={-26} width={16} height={8} rx={4} fill="#FFFFFF" opacity={0.6} /></g>;
  const r = tipo === "cuadrados";
  return (
    <g fill="#FFFFFF" fillOpacity={0.15} stroke={color} strokeWidth={6}>
      {r ? <><rect x={-70} y={-36} width={60} height={50} rx={8} /><rect x={10} y={-36} width={60} height={50} rx={8} /></> : <><circle cx={-38} cy={-9} r={32} /><circle cx={38} cy={-9} r={32} /></>}
      <path d="M -8 -14 Q 0 -22 8 -14" fill="none" /><line x1={-70} y1={-14} x2={-98} y2={-20} /><line x1={70} y1={-14} x2={98} y2={-20} />
    </g>
  );
};

/** lo que va detrás de la cabeza de cada animal: orejas, melena, cresta, antenas */
const Atras: React.FC<{ e: string; c: string; c2: string; t: number }> = ({ e, c, c2, t }) => {
  const g = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const par = (n: React.ReactNode) => <>{[-1, 1].map((q) => <g key={q} transform={`scale(${q} 1)`}>{n}</g>)}</>;
  switch (e) {
    case "gato": case "tigre": case "zorro": { const h = e === "zorro" ? -196 : -168; return par(<><path d={`M 30 -92 L 92 ${h} L 112 -34 Z`} fill={c} {...g} /><path d={`M 54 -92 L 86 ${h + 38} L 97 -58 Z`} fill={e === "zorro" ? "#4A2A22" : "#F7A6B4"} /></>); }
    case "perro": return par(<path d={`M 62 -92 Q 150 -104 146 ${30 + osc(t, 0.7) * 5} Q 138 72 108 50 Q 96 0 82 -40 Z`} fill={tono(c, 0.62)} {...g} />);
    case "oso": case "panda": return par(<><circle cx={80} cy={-88} r={38} fill={e === "panda" ? "#2A2A34" : c} {...g} />{e === "oso" && <circle cx={80} cy={-88} r={18} fill={c2} />}</>);
    case "conejo": return par(<><path d={`M 22 -90 Q ${20 + osc(t, 0.6) * 5} -262 66 -256 Q 104 -240 80 -80 Z`} fill={c} {...g} /><path d="M 42 -108 Q 44 -226 64 -228 Q 82 -214 66 -100 Z" fill="#F7A6B4" /></>);
    case "leon": return <g fill={tono(c, 0.6)} {...g}>{Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 112} cy={Math.sin(a) * 118} r={40} />; })}<ellipse rx={118} ry={124} stroke="none" /></g>;
    case "mono": return par(<><circle cx={116} cy={0} r={40} fill={c} {...g} /><circle cx={118} cy={0} r={21} fill={c2} /></>);
    case "vaca": return par(<><path d="M 48 -96 Q 60 -160 104 -158 Q 92 -118 84 -82 Z" fill="#F3E3C3" {...g} /><path d="M 88 -48 Q 176 -84 168 -26 Q 138 8 98 -14 Z" fill={c} {...g} /></>);
    case "rana": return par(<circle cx={48} cy={-88} r={44} fill={c} {...g} />);
    case "ajolote": return par(<>{[-52, -10, 34].map((y, i) => <g key={y} transform={`rotate(${osc(t, 0.6, i * 0.2) * 5} 90 ${y})`}><path d={`M 84 ${y - 12} Q 130 ${y - 46 + i * 12} ${182 - Math.abs(i - 1) * 12} ${y - 40 + i * 24} Q 150 ${y + 8} 88 ${y + 16} Z`} fill={c2} {...g} /></g>)}</>);
    case "dino": return <g fill={c2} {...g}>{[-62, -32, 0, 32, 62].map((a) => <path key={a} d="M -30 -98 L 0 -164 L 30 -98 Z" transform={`rotate(${a})`} />)}</g>;
    case "robot": return <g><path d="M 0 -100 V -160" fill="none" {...g} strokeWidth={13} /><circle cx={0} cy={-168} r={18} fill={osc(t, 0.8) > 0 ? "#FF4D5E" : "#FFB3BA"} {...g} />{par(<rect x={98} y={-32} width={30} height={66} rx={9} fill={c2} {...g} />)}</g>;
    case "alien": return par(<><path d={`M 40 -104 Q 50 -160 ${88 + osc(t, 0.7) * 7} -172`} fill="none" {...g} strokeWidth={11} /><circle cx={88 + osc(t, 0.7) * 7} cy={-176} r={18} fill={c2} {...g} /></>);
    default: return null;
  }
};
/** la cara de cada animal: manchas, hocico, nariz y bigotes (los ojos y la boca son los de siempre) */
const Cara: React.FC<{ e: string; c: string; c2: string }> = ({ e, c, c2 }) => {
  const L = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const nariz = (col: string, y = 24) => <path d={`M -17 ${y - 8} Q 0 ${y - 16} 17 ${y - 8} Q 14 ${y + 8} 0 ${y + 14} Q -14 ${y + 8} -17 ${y - 8} Z`} fill={col} {...L} />;
  const hocico = (rx = 58, ry = 44, cy = 62) => <ellipse cx={0} cy={cy} rx={rx} ry={ry} fill={c2} />;
  const pelitos = <path d="M -62 44 L -122 32 M -62 58 L -124 62 M 62 44 L 122 32 M 62 58 L 124 62" fill="none" {...L} strokeWidth={4} />;
  switch (e) {
    case "gato": return <>{hocico()}{pelitos}{nariz("#F27C93")}</>;
    case "tigre": return <>{hocico()}<path d="M 0 -104 V -66 M -30 -98 L -24 -70 M 30 -98 L 24 -70 M -102 -14 L -72 -6 M -102 22 L -74 22 M 102 -14 L 72 -6 M 102 22 L 74 22" fill="none" {...L} strokeWidth={13} />{pelitos}{nariz("#F27C93")}</>;
    case "zorro": return <><path d="M -104 8 Q -58 6 -20 34 L 0 20 L 20 34 Q 58 6 104 8 Q 84 108 0 110 Q -84 108 -104 8 Z" fill={c2} />{nariz(INK)}</>;
    case "perro": return <><ellipse cx={42} cy={-14} rx={44} ry={48} fill={c2} opacity={0.75} />{hocico(62, 46)}{nariz(INK)}</>;
    case "oso": return <>{hocico()}{nariz(INK)}</>;
    case "panda": return <><ellipse cx={-42} cy={-6} rx={38} ry={44} fill="#2A2A34" transform="rotate(18 -42 -6)" /><ellipse cx={42} cy={-6} rx={38} ry={44} fill="#2A2A34" transform="rotate(-18 42 -6)" />{nariz(INK)}</>;
    case "conejo": return <>{hocico(46, 36, 60)}{pelitos}{nariz("#F27C93")}</>;
    case "leon": return <>{hocico(60, 44)}{nariz("#6B3A2A")}</>;
    case "mono": return <><path d="M 0 -58 Q -84 -82 -82 -8 Q -84 22 -68 38 Q -76 104 0 104 Q 76 104 68 38 Q 84 22 82 -8 Q 84 -82 0 -58 Z" fill={c2} /><path d="M -8 26 V 32 M 8 26 V 32" {...L} strokeWidth={8} /></>;
    case "vaca": return <><path d="M -100 -40 Q -70 -110 -20 -106 Q -6 -40 -50 -16 Q -84 -4 -106 -8 Z" fill={tono(c, 0.28)} /><ellipse cx={0} cy={64} rx={74} ry={42} fill={c2} {...L} /><path d="M -34 42 V 48 M 34 42 V 48" {...L} strokeWidth={12} /></>;
    case "rana": return <><path d="M -92 48 Q 0 112 92 48 Q 60 98 0 98 Q -60 98 -92 48 Z" fill={c2} /><path d="M -10 14 V 18 M 10 14 V 18" {...L} strokeWidth={8} /></>;
    case "ajolote": return <><ellipse cx={-66} cy={32} rx={20} ry={13} fill="#FF7A9A" opacity={0.6} /><ellipse cx={66} cy={32} rx={20} ry={13} fill="#FF7A9A" opacity={0.6} /><path d="M -7 20 V 23 M 7 20 V 23" {...L} strokeWidth={7} /></>;
    case "dino": return <>{hocico(66, 44)}<path d="M -20 30 V 34 M 20 30 V 34" {...L} strokeWidth={10} />{[[-74, -52, 11], [-52, -76, 7], [72, -56, 10]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={tono(c, 0.72)} />)}</>;
    case "pinguino": return <><path d="M 0 -44 Q -76 -84 -84 -8 Q -84 96 0 104 Q 84 96 84 -8 Q 76 -84 0 -44 Z" fill={c2} /><path d="M -28 16 Q 0 2 28 16 Q 12 42 0 46 Q -12 42 -28 16 Z" fill="#F7A21B" {...L} /></>;
    case "robot": return <><rect x={-84} y={-52} width={168} height={82} rx={24} fill={c2} {...L} />{[[-88, -88], [88, -88], [-88, 94], [88, 94]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={6} fill={tono(c, 0.6)} />)}<rect x={-52} y={46} width={104} height={48} rx={14} fill={tono(c, 1.25)} {...L} /></>;
    case "alien": return <><circle cx={0} cy={-72} r={21} fill="#FFFFFF" {...L} /><circle cx={2} cy={-70} r={10} fill={INK} /><path d="M -6 24 V 27 M 6 24 V 27" {...L} strokeWidth={6} /></>;
    default: return null;
  }
};

const PeloFrente: React.FC<{ estilo: string; color: string; tapado: boolean }> = ({ estilo, color, tapado }) => {
  if (estilo === "calvo") return null;
  const st = { fill: color, stroke: INK, strokeWidth: 6, strokeLinejoin: "round" as const };
  if (tapado) return <g {...st}><path d="M -96 -40 Q -92 -20 -78 -18 Q -80 -40 -70 -52 Z" /><path d="M 96 -40 Q 92 -20 78 -18 Q 80 -40 70 -52 Z" /><path d="M -40 -62 Q -20 -40 0 -60 Q 20 -40 40 -62 Z" /></g>;
  if (estilo === "afro") return <g {...st}><path d="M -101 -8 Q -116 -120 0 -122 Q 116 -120 101 -8 Q 96 -60 70 -62 Q 50 -84 24 -70 Q 0 -90 -24 -70 Q -50 -84 -70 -62 Q -96 -60 -101 -8 Z" /></g>;
  if (estilo === "hongo") return <g {...st}><path d="M -110 26 Q -140 -128 0 -130 Q 140 -128 110 26 Q 100 -8 94 -38 Q 0 -58 -94 -38 Q -100 -8 -110 26 Z" /></g>;
  if (estilo === "puntas") return <g {...st}><path d="M -104 -6 L -138 -66 L -100 -76 L -112 -140 L -56 -118 L -34 -178 L 6 -126 L 54 -172 L 64 -116 L 118 -132 L 102 -74 L 138 -58 L 104 -6 Q 96 -58 66 -66 L 44 -50 L 22 -70 L -6 -50 L -34 -70 L -58 -52 Q -92 -56 -104 -6 Z" /></g>;
  if (estilo === "ondulado" || estilo === "trenzas") return <g {...st}><path d="M -104 16 Q -122 -116 0 -120 Q 122 -116 104 16 Q 92 -56 0 -84 Q -92 -56 -104 16 Z" /><path d="M 0 -118 V -86" fill="none" strokeWidth={4} /></g>;
  if (estilo === "cola") return <g {...st}><path d="M -102 -6 Q -114 -118 0 -120 Q 114 -118 102 -6 Q 88 -44 60 -72 Q -40 -30 -86 -48 Q -96 -34 -102 -6 Z" /></g>;
  if (estilo === "rizado") return <g {...st}>{Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i / 8) * Math.PI; return <circle key={i} cx={Math.cos(a) * 92} cy={-30 + Math.sin(a) * 92} r={34} />; })}</g>;
  if (estilo === "cresta") return <g {...st}><path d="M -26 -100 L -14 -170 L 0 -112 L 12 -175 L 26 -100 Q 0 -80 -26 -100 Z" /><path d="M -100 -20 Q -100 -60 -82 -80 L -70 -40 Z M 100 -20 Q 100 -60 82 -80 L 70 -40 Z" /></g>;
  if (estilo === "copete") return <g {...st}><path d="M -100 -10 Q -112 -110 -10 -128 Q 90 -150 110 -60 Q 120 -30 100 -12 Q 92 -60 60 -72 Q 10 -70 -30 -100 Q -60 -60 -100 -10 Z" /></g>;
  if (estilo === "largo" || estilo === "melena") return <g {...st}><path d="M -104 20 Q -120 -110 0 -118 Q 120 -110 104 20 Q 96 -40 60 -62 Q 20 -40 -30 -70 Q -80 -50 -104 20 Z" /></g>;
  if (estilo === "coletas" || estilo === "chongo") return <g {...st}><path d="M -102 -10 Q -112 -116 0 -118 Q 112 -116 102 -10 Q 90 -70 0 -76 Q -90 -70 -102 -10 Z" /></g>;
  // corto
  return <g {...st}><path d="M -100 -10 Q -110 -118 0 -120 Q 110 -118 100 -10 Q 96 -56 70 -66 L 60 -50 L 44 -70 L 20 -54 L 0 -74 L -24 -54 L -44 -72 L -62 -50 L -72 -66 Q -96 -56 -100 -10 Z" /></g>;
};

const Gorro: React.FC<{ g: NonNullable<Ficha["gorro"]>; pat: string }> = ({ g, pat }) => {
  const st = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const };
  const c2 = g.color2 || tono(g.color, 0.75);
  switch (g.tipo) {
    case "orejeras": return (
      <g {...st}>
        <path d="M -108 -10 Q -118 -60 -100 -30 L -112 95 Q -100 112 -78 100 L -80 0 Z" fill={pat} />
        <path d="M 108 -10 Q 118 -60 100 -30 L 112 95 Q 100 112 78 100 L 80 0 Z" fill={pat} />
        <path d="M -106 -30 Q -110 -132 0 -134 Q 110 -132 106 -30 Q 0 -58 -106 -30 Z" fill={pat} />
        <path d="M -110 -34 Q 0 -66 110 -34 Q 112 -18 104 -12 Q 0 -44 -104 -12 Q -112 -18 -110 -34 Z" fill={c2} />
        <circle cx={0} cy={-132} r={10} fill={c2} />
      </g>
    );
    case "gorra": return <g {...st}><path d="M -104 -34 Q -106 -134 0 -134 Q 106 -134 104 -34 Z" fill={pat} /><path d="M -10 -44 Q 120 -60 160 -30 Q 120 -18 -10 -30 Z" fill={c2} /><circle cx={0} cy={-132} r={9} fill={c2} /></g>;
    case "gorro_lana": return <g {...st}><path d="M -104 -30 Q -106 -150 0 -150 Q 106 -150 104 -30 Z" fill={pat} /><rect x={-110} y={-52} width={220} height={34} rx={14} fill={c2} /><circle cx={0} cy={-156} r={26} fill={c2} /></g>;
    case "sombrero": case "vaquero": case "charro": {
      const ala = g.tipo === "charro" ? 210 : g.tipo === "vaquero" ? 170 : 150;
      return <g {...st}><ellipse cx={0} cy={-58} rx={ala} ry={g.tipo === "charro" ? 40 : 30} fill={g.color} /><path d={g.tipo === "charro" ? "M -72 -60 Q -70 -200 0 -205 Q 70 -200 72 -60 Z" : "M -80 -60 Q -84 -160 0 -164 Q 84 -160 80 -60 Z"} fill={pat} /><path d="M -80 -84 Q 0 -70 80 -84 L 80 -64 Q 0 -50 -80 -64 Z" fill={c2} />{g.tipo === "vaquero" && <path d={`M ${-ala} -58 Q ${-ala} -100 ${-ala + 30} -95 M ${ala} -58 Q ${ala} -100 ${ala - 30} -95`} fill="none" />}</g>;
    }
    case "casco": return <g {...st}><path d="M -112 -24 Q -114 -146 0 -148 Q 114 -146 112 -24 Z" fill={pat} /><rect x={-126} y={-40} width={252} height={24} rx={12} fill={c2} /><path d="M -20 -146 L -20 -40 M 20 -146 L 20 -40" stroke={tono(g.color, 0.75)} strokeWidth={10} /></g>;
    case "corona": return <g {...st}><path d="M -84 -70 L -96 -170 L -48 -120 L 0 -185 L 48 -120 L 96 -170 L 84 -70 Z" fill={g.color} />{[-50, 0, 50].map((xx) => <circle key={xx} cx={xx} cy={-98} r={12} fill={c2} />)}</g>;
    case "chef": return <g {...st}><rect x={-80} y={-90} width={160} height={56} rx={8} fill={g.color} /><path d="M -86 -86 Q -130 -150 -70 -176 Q -40 -230 10 -200 Q 70 -232 92 -170 Q 140 -140 86 -86 Z" fill={g.color} /></g>;
    case "diadema": return <g {...st}><path d="M -98 -30 Q -100 -124 0 -126 Q 100 -124 98 -30" fill="none" stroke={g.color} strokeWidth={18} /><circle cx={70} cy={-100} r={22} fill={c2} /></g>;
    case "capucha": return <g {...st}><path d="M -130 60 Q -150 -150 0 -158 Q 150 -150 130 60 L 104 60 Q 112 -96 0 -104 Q -112 -96 -104 60 Z" fill={pat} /></g>;
    default: return null;
  }
};

const MascaraCara: React.FC<{ masc: NonNullable<Ficha["mascara"]>; mira: Pt; parp: number; habla: number; cejas: number }> = ({ masc, mira, parp, habla, cejas }) => {
  const cierra = 1 - parp * 0.85;
  const sube = cejas * 0.6;
  return (
    <g>
      {masc.patron !== "liso" && (
        <g stroke={INK} strokeWidth={3} fill="none" opacity={0.8}>
          {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={0} y1={10} x2={Math.cos(a) * 140} y2={10 + Math.sin(a) * 140} />; })}
          {[34, 64, 94].map((r) => <ellipse key={r} cx={0} cy={10} rx={r} ry={r * 1.08} />)}
        </g>
      )}
      {[-1, 1].map((sg) => (
        <path key={sg} transform={`translate(${sg * 42 + mira[0] * 4} ${-6 - sube}) scale(${sg} ${cierra})`}
          d="M -32 -30 Q 10 -40 40 -12 Q 34 26 -6 30 Q -34 18 -32 -30 Z" fill={masc.lentes || "#FFFFFF"} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      ))}
      <path d={`M -24 ${70 + habla * 6} Q 0 ${76 + habla * 16} 24 ${70 + habla * 6}`} stroke={INK} strokeWidth={4} fill="none" opacity={0.6} />
    </g>
  );
};
