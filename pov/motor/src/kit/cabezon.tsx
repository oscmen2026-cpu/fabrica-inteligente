// Rig del ep. 04 (estilo Otra Vida): cabeza blanca grande, ojos de puntito, cejas que actúan,
// brazos y piernas con codo y rodilla para que el personaje SE MUEVA (caminar, batir, cargar, señalar).
// Coordenadas: pies en (x, y). Altura ~560 px a s=1. Ángulos en grados: 0 = hacia abajo, 90 = hacia la derecha de la pantalla.
import React from "react";

export const TINTA = "#1B1A18";
export type Emo = "neutral" | "feliz" | "triste" | "enojado" | "sorpresa" | "preocupado" | "pensando" | "orgullo";
export type Pelo = "gorra" | "corto" | "chongo" | "cola" | "raya" | "canoso" | "rebozo" | "calvo";

export type Look = {
  pelo: Pelo; colPelo?: string; colGorra?: string;
  camisa: string; pantalon?: string; zapato?: string; delantal?: string; falda?: string;
  bigote?: string; lentes?: boolean; panza?: number; mangaCorta?: boolean; gafete?: boolean; corbata?: string; alto?: number;
  /** estilo «flaco» (ep. 05+): cuerpo delgado, piernas de palito negras, cabeza color piel */
  flaco?: boolean; piel?: string; guantes?: string; mochila?: string; diadema?: boolean; capucha?: string;
  /** antifaz o venda sobre los ojos (color): va pegado a la cabeza, aunque se mueva */
  antifaz?: string;
};

export type Brazo = { h: number; c: number }; // h = hombro, c = codo (se suma al hombro)
export type CabezonProps = {
  x: number; y: number; s?: number; t: number; look: Look; flip?: boolean;
  emo?: Emo; boca?: number; mira?: [number, number]; yaw?: number; ladeo?: number; inclina?: number;
  bI?: Brazo; bD?: Brazo; paso?: number | null; sentado?: boolean; salto?: number;
  manoD?: React.ReactNode; manoI?: React.ReactNode; sudor?: number; lagrima?: number; rubor?: number; sombra?: boolean; frenteI?: boolean;
};

const rad = (a: number) => (a * Math.PI) / 180;
const pt = (x: number, y: number, a: number, L: number): [number, number] => [x + Math.sin(rad(a)) * L, y + Math.cos(rad(a)) * L];
const osc = (c: string, k: number) => {
  const n = parseInt(c.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * (1 + k))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

/** Extremidad con contorno: un trazo negro grueso y encima el color. */
const Miembro: React.FC<{ d: string; col: string; w: number }> = ({ d, col, w }) => (
  <g>
    <path d={d} stroke={TINTA} strokeWidth={w + 7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

// Cejas por emoción: [ángulo interior, alto] (grados; + = el lado de adentro baja)
const CEJA: Record<Emo, [number, number]> = {
  neutral: [0, 0], feliz: [-6, -4], triste: [-22, -2], enojado: [24, 4], sorpresa: [-4, -16],
  preocupado: [-18, -6], pensando: [10, 0], orgullo: [8, 2],
};

export const Cabezon: React.FC<CabezonProps> = (p) => {
  const { x, y, s = 1, t, look, flip = false, emo = "neutral", boca = 0, mira = [0, 0], yaw = 0, ladeo = 0, inclina = 0,
    paso = null, sentado = false, salto = 0, sudor = 0, lagrima = 0, rubor = 0, sombra = true } = p;
  const A = look.alto ?? 1;
  const panza = look.panza ?? 0;
  const pant = look.pantalon ?? "#3E4F6B";
  const zap = look.zapato ?? "#2A2622";
  // ---- piernas (ciclo de caminar si hay paso) ----
  const fase = paso === null ? 0 : paso * Math.PI * 2;
  const rebote = paso === null ? 0 : Math.abs(Math.sin(fase)) * 7;
  const resp = Math.sin(t * 2.3) * 2;
  const FL = !!look.flaco;
  const cadY = sentado ? -95 : (FL ? -185 : -170) * A;
  const pierna = (lado: number) => {
    const hx = lado * (FL ? 10 : 22), hy = cadY;
    let muslo: number, rod: number;
    if (sentado) { muslo = 80 * (flip ? -1 : 1); rod = -80 * (flip ? -1 : 1); }
    else if (paso !== null) {
      const f = fase + (lado > 0 ? Math.PI : 0);
      muslo = Math.sin(f) * 26 * (flip ? -1 : 1);
      rod = -Math.max(0, Math.cos(f)) * 34 * (flip ? -1 : 1);
    } else { muslo = lado * 3; rod = 0; }
    const L1 = sentado ? 80 : (FL ? 98 : 90) * A, L2 = sentado ? 90 : (FL ? 90 : 82) * A;
    const [kx, ky] = pt(hx, hy, muslo, L1);
    const [fx, fy] = pt(kx, ky, muslo + rod, L2);
    const dir = flip ? -1 : 1;
    return (
      <g key={lado}>
        {FL ? <path d={`M ${hx} ${hy} L ${kx} ${ky} L ${fx} ${fy}`} stroke={TINTA} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          : <Miembro d={`M ${hx} ${hy} L ${kx} ${ky} L ${fx} ${fy}`} col={pant} w={30} />}
        <ellipse cx={fx + dir * (FL ? 10 : 14)} cy={fy + 3} rx={FL ? 18 : 26} ry={FL ? 9 : 12} fill={zap} stroke={TINTA} strokeWidth={4} />
      </g>
    );
  };
  // ---- torso ----
  const hom = -330 * A + (sentado ? 75 * A : 0) + resp;
  const hip = cadY + 6;
  const ancho = FL ? 38 + panza * 12 : 58 + panza * 18;
  const HS = FL ? 30 : 50, HC = FL ? 30 : 48;
  const torso = `M ${-HS} ${hom} C ${-ancho - 6} ${hom + 30} ${-ancho} ${hip - 40} ${-HC} ${hip} L ${HC} ${hip} C ${ancho} ${hip - 40} ${ancho + 6} ${hom + 30} ${HS} ${hom} Z`;
  // ---- brazos ----
  const brazo = (lado: number, b: Brazo | undefined, mano?: React.ReactNode) => {
    const def: Brazo = { h: lado * 12, c: 0 };
    const { h, c } = b ?? def;
    const sx = lado * (FL ? 28 : 46), sy = hom + 18;
    const [ex, ey] = pt(sx, sy, h, 82 * A);
    const [hx, hy] = pt(ex, ey, h + c, 78 * A);
    const manga = look.camisa;
    return (
      <g key={lado}>
        {look.mangaCorta ? (
          <>
            <Miembro d={`M ${sx} ${sy} L ${(sx + ex) / 2} ${(sy + ey) / 2}`} col={manga} w={30} />
            <path d={`M ${(sx + ex) / 2} ${(sy + ey) / 2} L ${ex} ${ey} L ${hx} ${hy}`} stroke={TINTA} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : (
          <Miembro d={`M ${sx} ${sy} L ${ex} ${ey} L ${hx} ${hy}`} col={manga} w={FL ? 15 : 26} />
        )}
        <circle cx={hx} cy={hy} r={FL ? 11 : 15} fill={look.guantes ?? (FL ? look.piel ?? "#F2E4CC" : "#FBFAF6")} stroke={TINTA} strokeWidth={4} />
        {mano && <g transform={`translate(${hx} ${hy})`}>{mano}</g>}
      </g>
    );
  };
  // ---- cabeza ----
  const R = 100;
  const hcY = hom - 92;
  const fx = yaw * 34 + mira[0] * 4;
  const parp = (t % 3.7) < 0.12 && t > 0.3;
  const [cAng, cAlt] = CEJA[emo];
  const ojo = (lado: number) => {
    const ex = fx + lado * 30 + mira[0] * 3, ey = -2 + mira[1] * 3;
    return parp ? <line x1={ex - 8} y1={ey} x2={ex + 8} y2={ey} stroke={TINTA} strokeWidth={4} strokeLinecap="round" />
      : emo === "feliz" && boca < 0.2 ? <path d={`M ${ex - 9} ${ey + 3} Q ${ex} ${ey - 8} ${ex + 9} ${ey + 3}`} stroke={TINTA} strokeWidth={4.5} fill="none" strokeLinecap="round" />
        : <ellipse cx={ex} cy={ey} rx={emo === "sorpresa" ? 9 : 7.5} ry={emo === "sorpresa" ? 11 : 8.5} fill={TINTA} />;
  };
  const ceja = (lado: number) => {
    const cx = fx + lado * 30, cy = -32 + cAlt;
    // ángulo + = el extremo de adentro (hacia la nariz) baja
    return <line x1={cx - 16} y1={cy} x2={cx + 16} y2={cy} stroke={TINTA} strokeWidth={6} strokeLinecap="round"
      transform={`rotate(${cAng * -lado} ${cx} ${cy})`} />;
  };
  const bocaEl = (() => {
    const bx = fx * 1.05, by = 44;
    if (boca > 0.08) {
      const h = 6 + boca * 26, w = 16 + boca * 6;
      return (
        <g>
          <ellipse cx={bx} cy={by + h / 3} rx={w} ry={h / 1.4} fill="#7A2626" stroke={TINTA} strokeWidth={4} />
          <ellipse cx={bx} cy={by + h / 1.4} rx={w * 0.55} ry={h / 4} fill="#D9686A" />
        </g>
      );
    }
    if (emo === "feliz" || emo === "orgullo") return <path d={`M ${bx - 20} ${by} Q ${bx + (emo === "orgullo" ? 6 : 0)} ${by + 20} ${bx + 20} ${by - (emo === "orgullo" ? 6 : 0)}`} stroke={TINTA} strokeWidth={5} fill="none" strokeLinecap="round" />;
    if (emo === "triste" || emo === "preocupado") return <path d={`M ${bx - 16} ${by + 10} Q ${bx} ${by - 4} ${bx + 16} ${by + 10}`} stroke={TINTA} strokeWidth={5} fill="none" strokeLinecap="round" />;
    if (emo === "sorpresa") return <ellipse cx={bx} cy={by + 6} rx={10} ry={13} fill="#7A2626" stroke={TINTA} strokeWidth={4} />;
    if (emo === "enojado") return <path d={`M ${bx - 18} ${by + 6} L ${bx + 18} ${by + 4}`} stroke={TINTA} strokeWidth={5} strokeLinecap="round" />;
    return <path d={`M ${bx - 14} ${by + 2} Q ${bx} ${by + 8} ${bx + 14} ${by + 2}`} stroke={TINTA} strokeWidth={5} fill="none" strokeLinecap="round" />;
  })();
  const cp = look.colPelo ?? "#2B1E16";
  const dir = flip ? -1 : 1;
  const peloAtras = (() => {
    if (look.pelo === "cola") return <path d={`M ${-dir * 70} -40 C ${-dir * 150} 0 ${-dir * 140} 110 ${-dir * 95} 150 C ${-dir * 110} 90 ${-dir * 100} 30 ${-dir * 50} -10 Z`} fill={cp} stroke={TINTA} strokeWidth={4} />;
    if (look.pelo === "rebozo") return <path d={`M -112 -20 C -120 -130 120 -130 112 -20 L 120 120 C 60 100 -60 100 -120 120 Z`} fill={look.colGorra ?? "#5E6B8A"} stroke={TINTA} strokeWidth={4} />;
    return null;
  })();
  const peloArriba = (() => {
    switch (look.pelo) {
      case "gorra": {
        const g = look.colGorra ?? "#2F4E7A";
        return (
          <g>
            <path d={`M -98 -24 C -104 -120 104 -120 98 -24 Z`} fill={g} stroke={TINTA} strokeWidth={4.5} />
            <path d={`M ${dir * 20} -30 Q ${dir * 110} -46 ${dir * 150} -14 Q ${dir * 100} -6 ${dir * 20} -18 Z`} fill={osc(g, -0.25)} stroke={TINTA} strokeWidth={4} />
            <path d={`M -96 -34 C -60 -20 60 -20 96 -34`} stroke={osc(g, -0.35)} strokeWidth={5} fill="none" />
          </g>
        );
      }
      case "corto": case "canoso": case "raya": {
        const col = look.pelo === "canoso" ? "#C9C6BE" : cp;
        const fleco = look.pelo === "raya"
          ? `M -100 -6 C -106 -118 106 -118 100 -6 C 90 -50 40 -62 -10 -56 C -50 -52 -84 -40 -100 -6 Z`
          : `M -100 0 C -108 -122 108 -122 100 0 L 88 -34 L 70 -46 L 52 -38 L 34 -52 L 14 -42 L -8 -56 L -28 -44 L -50 -54 L -70 -40 L -88 -40 Z`;
        return <path d={fleco} fill={col} stroke={TINTA} strokeWidth={4.5} strokeLinejoin="round" />;
      }
      case "chongo": case "cola":
        return (
          <g>
            {look.pelo === "chongo" && <circle cx={-dir * 10} cy={-112} r={34} fill={cp} stroke={TINTA} strokeWidth={4.5} />}
            <path d={`M -100 -4 C -108 -122 108 -122 100 -4 C 80 -60 30 -66 -6 -58 C -46 -54 -86 -44 -100 -4 Z`} fill={cp} stroke={TINTA} strokeWidth={4.5} />
          </g>
        );
      case "rebozo":
        return <path d={`M -106 -10 C -114 -130 114 -130 106 -10 C 90 -70 -90 -70 -106 -10 Z`} fill={look.colGorra ?? "#5E6B8A"} stroke={TINTA} strokeWidth={4.5} />;
      default: return null;
    }
  })();
  return (
    <g transform={`translate(${x} ${y - rebote - salto}) scale(${s * (flip ? -1 : 1)} ${s})`}>
      {sombra && <ellipse cx={0} cy={rebote + salto + 4} rx={95} ry={16} fill="rgba(40,30,20,0.18)" />}
      <g transform={`rotate(${inclina} 0 ${cadY})`}>
        <g>{pierna(-1)}{pierna(1)}</g>
        {/* torso y brazo de atrás */}
        {look.mochila && <rect x={-ancho - 30} y={hom + 20} width={60} height={110} rx={18} fill={look.mochila} stroke={TINTA} strokeWidth={5} />}
        {!p.frenteI && brazo(-1, p.bI, p.manoI)}
        <path d={torso} fill={look.camisa} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
        <path d={`M ${-ancho + 6} ${hip - 26} C -30 ${hip - 10} 30 ${hip - 10} ${ancho - 6} ${hip - 26} L 48 ${hip} L -48 ${hip} Z`} fill={osc(look.camisa, -0.18)} />
        {look.falda && <path d={`M -54 ${hip - 14} L -78 ${hip + 70} L 78 ${hip + 70} L 54 ${hip - 14} Z`} fill={look.falda} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />}
        {look.delantal && <path d={`M -36 ${hom + 50} L 36 ${hom + 50} L 46 ${hip + 40} L -46 ${hip + 40} Z`} fill={look.delantal} stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />}
        {look.corbata && <path d={`M -9 ${hom + 4} L 9 ${hom + 4} L 13 ${hom + 90} L 0 ${hom + 104} L -13 ${hom + 90} Z`} fill={look.corbata} stroke={TINTA} strokeWidth={3.5} />}
        {look.gafete && <g><rect x={18} y={hom + 46} width={28} height={36} rx={3} fill="#F2EEE4" stroke={TINTA} strokeWidth={3} /><rect x={22} y={hom + 50} width={20} height={14} fill="#7A9CC0" /></g>}
        {/* cabeza */}
        <g transform={`translate(0 ${hcY}) rotate(${ladeo})`}>
          {peloAtras}
          <circle cx={0} cy={0} r={R} fill={look.piel ?? (FL ? "#F2E4CC" : "#FBFAF6")} stroke={TINTA} strokeWidth={5.5} />
          {peloArriba}
          {look.capucha && <path d="M -112 10 C -120 -140 120 -140 112 10 C 100 -60 -100 -60 -112 10 Z" fill={look.capucha} stroke={TINTA} strokeWidth={5} />}
          {look.diadema && <g><path d="M -104 -6 C -104 -130 104 -130 104 -6" stroke={TINTA} strokeWidth={9} fill="none" /><rect x={-114} y={-22} width={22} height={40} rx={8} fill="#2E2E2E" stroke={TINTA} strokeWidth={4} /><rect x={92} y={-22} width={22} height={40} rx={8} fill="#2E2E2E" stroke={TINTA} strokeWidth={4} /><path d={`M ${-104} 14 Q -80 60 ${fx - 24} 50`} stroke={TINTA} strokeWidth={5} fill="none" /><circle cx={fx - 24} cy={50} r={7} fill="#2E2E2E" /></g>}
          {rubor > 0 && <g opacity={rubor}><ellipse cx={fx - 48} cy={24} rx={16} ry={9} fill="#E89A8E" /><ellipse cx={fx + 48} cy={24} rx={16} ry={9} fill="#E89A8E" /></g>}
          <g>{ojo(-1)}{ojo(1)}</g>
          <g>{ceja(-1)}{ceja(1)}</g>
          {look.lentes && <g fill="none" stroke={TINTA} strokeWidth={4}><circle cx={fx - 30} cy={-2} r={20} /><circle cx={fx + 30} cy={-2} r={20} /><line x1={fx - 10} y1={-2} x2={fx + 10} y2={-2} /></g>}
          {look.antifaz && <rect x={-106} y={-26} width={212} height={44} rx={14} fill={look.antifaz} stroke={TINTA} strokeWidth={4} />}
          {look.bigote && <path d={`M ${fx - 26} ${36} Q ${fx} ${22} ${fx + 26} ${36} Q ${fx} ${32} ${fx - 26} ${36} Z`} fill={look.bigote} stroke={TINTA} strokeWidth={3} />}
          {bocaEl}
          {sudor > 0 && <path d={`M ${dir * 78} -40 q 8 16 0 24 q -8 -8 0 -24 Z`} fill="#8EC5E8" stroke={TINTA} strokeWidth={2.5} opacity={sudor} transform={`translate(0 ${(t * 40) % 30})`} />}
          {lagrima > 0 && <path d={`M ${fx - 32} 12 q 7 16 0 22 q -7 -6 0 -22 Z`} fill="#8EC5E8" stroke={TINTA} strokeWidth={2.5} opacity={lagrima} transform={`translate(0 ${(t * 50) % 50})`} />}
        </g>
        {brazo(1, p.bD, p.manoD)}
        {p.frenteI && brazo(-1, p.bI, p.manoI)}
      </g>
    </g>
  );
};

/** Ayudas de animación */
export const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const rr = (t: number, a: number, b: number) => { const k = cl((t - a) / (b - a)); return k * k * (3 - 2 * k); };
export const mx = (a: number, b: number, k: number) => a + (b - a) * k;
/** Boca hablando: entre a y b abre y cierra con ritmo de sílabas. */
export const hablaEntre = (t: number, a: number, b: number) => (t > a && t < b ? cl(0.35 + 0.45 * Math.sin(t * 17) + 0.25 * Math.sin(t * 7.3)) : 0);
