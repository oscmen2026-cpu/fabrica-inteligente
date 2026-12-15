// Rig del ep. 04+ (estilo caricatura limpia con contorno grueso, brillos y sombreado suave).
// Coordenadas: pies en (x, y). Altura ~560 px a s=1. Ángulos en grados: 0 = hacia abajo, 90 = hacia la derecha de la pantalla.
import React from "react";

export const TINTA = "#141414";
export type Emo = "neutral" | "feliz" | "triste" | "enojado" | "sorpresa" | "preocupado" | "pensando" | "orgullo";
export type Pelo = "gorra" | "corto" | "chongo" | "cola" | "raya" | "canoso" | "rebozo" | "calvo" | "cresta" | "trenzas" | "largo" | "afro" | "flequillo";
export type Gorro = "sombrero" | "charro" | "casco" | "chef" | "corona" | "gorro" | "diadema";
export type Prenda = "playera" | "sudadera" | "camisa" | "traje" | "bata" | "overol" | "chaleco" | "futbol" | "vestido";
export type Cuerpo = "normal" | "gordo" | "alto" | "flaco" | "bajito" | "nino";

export type Look = {
  pelo: Pelo; colPelo?: string; colGorra?: string;
  camisa: string; pantalon?: string; zapato?: string; delantal?: string; falda?: string;
  bigote?: string; lentes?: boolean; panza?: number; mangaCorta?: boolean; gafete?: boolean; corbata?: string; alto?: number;
  /** estilo «flaco» (ep. 05+): cuerpo delgado, piernas de palito negras, cabeza color piel */
  flaco?: boolean; piel?: string; guantes?: string; mochila?: string; diadema?: boolean; capucha?: string;
  /** antifaz o venda sobre los ojos (color): va pegado a la cabeza, aunque se mueva */
  antifaz?: string;
  /** --- estilo stickman (por defecto) --- */
  /** "clasico" = el dibujo anterior con cara color piel */
  estilo?: "stickman" | "clasico";
  cuerpo?: Cuerpo; prenda?: Prenda; colPrenda?: string; numero?: number; gorro?: Gorro;
  /** mujer: pestañas y rubor al sonreír */
  mujer?: boolean; lentesSol?: boolean; barba?: string; aretes?: string; baston?: boolean;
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
  if (!c.startsWith("#") || c.length < 7) return c;
  const n = parseInt(c.slice(1, 7), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * (1 + k))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

/** Extremidad con contorno grueso estilo caricatura */
const Miembro: React.FC<{ d: string; col: string; w: number }> = ({ d, col, w }) => (
  <g>
    <path d={d} stroke={TINTA} strokeWidth={w + 10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

// Cejas por emoción: [ángulo interior, alto] (grados; + = el lado de adentro baja)
const CEJA: Record<Emo, [number, number]> = {
  neutral: [0, 0], feliz: [-6, -5], triste: [-22, -2], enojado: [24, 4], sorpresa: [-4, -17],
  preocupado: [-18, -6], pensando: [10, 0], orgullo: [8, 2],
};

const CabezonClasico: React.FC<CabezonProps> = (p) => {
  const { x, y, s = 1, t, look, flip = false, emo = "neutral", boca = 0, mira = [0, 0], yaw = 0, ladeo = 0, inclina = 0,
    paso = null, sentado = false, salto = 0, sudor = 0, lagrima = 0, rubor = 0, sombra = true } = p;
  const A = look.alto ?? 1;
  const panza = look.panza ?? 0;
  const pant = look.pantalon ?? "#3E4F6B";
  const zap = look.zapato ?? "#2A2622";
  const piel = look.piel ?? (look.flaco ? "#F2CEAA" : "#F6DEC4");

  // ---- piernas (ciclo de caminar si hay paso) ----
  const fase = paso === null ? 0 : paso * Math.PI * 2;
  const rebote = paso === null ? 0 : Math.abs(Math.sin(fase)) * 7;
  const resp = Math.sin(t * 2.3) * 2;
  const FL = !!look.flaco;
  const cadY = sentado ? -95 : (FL ? -185 : -170) * A;
  const pierna = (lado: number) => {
    const hx = lado * (FL ? 11 : 22), hy = cadY;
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
        {FL ? <path d={`M ${hx} ${hy} L ${kx} ${ky} L ${fx} ${fy}`} stroke={TINTA} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          : <Miembro d={`M ${hx} ${hy} L ${kx} ${ky} L ${fx} ${fy}`} col={pant} w={30} />}
        <ellipse cx={fx + dir * (FL ? 10 : 14)} cy={fy + 3} rx={FL ? 19 : 27} ry={FL ? 10 : 13} fill={zap} stroke={TINTA} strokeWidth={5.5} />
      </g>
    );
  };

  // ---- torso ----
  const hom = -330 * A + (sentado ? 75 * A : 0) + resp;
  const hip = cadY + 6;
  const ancho = FL ? 40 + panza * 12 : 58 + panza * 18;
  const HS = FL ? 32 : 50, HC = FL ? 31 : 48;
  const torso = `M ${-HS} ${hom} C ${-ancho - 6} ${hom + 30} ${-ancho} ${hip - 40} ${-HC} ${hip} L ${HC} ${hip} C ${ancho} ${hip - 40} ${ancho + 6} ${hom + 30} ${HS} ${hom} Z`;

  // ---- brazos ----
  const brazo = (lado: number, b: Brazo | undefined, mano?: React.ReactNode) => {
    const def: Brazo = { h: lado * 12, c: 0 };
    const { h, c } = b ?? def;
    const sx = lado * (FL ? 29 : 46), sy = hom + 18;
    const [ex, ey] = pt(sx, sy, h, 82 * A);
    const [hx, hy] = pt(ex, ey, h + c, 78 * A);
    const manga = look.camisa;
    return (
      <g key={lado}>
        {look.mangaCorta ? (
          <>
            <Miembro d={`M ${sx} ${sy} L ${(sx + ex) / 2} ${(sy + ey) / 2}`} col={manga} w={30} />
            <path d={`M ${(sx + ex) / 2} ${(sy + ey) / 2} L ${ex} ${ey} L ${hx} ${hy}`} stroke={TINTA} strokeWidth={9.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : (
          <Miembro d={`M ${sx} ${sy} L ${ex} ${ey} L ${hx} ${hy}`} col={manga} w={FL ? 16 : 26} />
        )}
        <circle cx={hx} cy={hy} r={FL ? 12 : 16} fill={look.guantes ?? piel} stroke={TINTA} strokeWidth={5} />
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
    const ex = fx + lado * 31 + mira[0] * 3, ey = -2 + mira[1] * 3;
    if (parp) return <line x1={ex - 9} y1={ey} x2={ex + 9} y2={ey} stroke={TINTA} strokeWidth={5} strokeLinecap="round" />;
    if (emo === "feliz" && boca < 0.2) return <path d={`M ${ex - 10} ${ey + 3} Q ${ex} ${ey - 9} ${ex + 10} ${ey + 3}`} stroke={TINTA} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
    return (
      <g>
        <ellipse cx={ex} cy={ey} rx={emo === "sorpresa" ? 10 : 8.5} ry={emo === "sorpresa" ? 12.5 : 10} fill={TINTA} />
        <circle cx={ex - 2.5} cy={ey - 3.5} r={2.6} fill="#FFFFFF" />
      </g>
    );
  };

  const ceja = (lado: number) => {
    const cx = fx + lado * 31, cy = -34 + cAlt;
    return <line x1={cx - 17} y1={cy} x2={cx + 17} y2={cy} stroke={TINTA} strokeWidth={7} strokeLinecap="round"
      transform={`rotate(${cAng * -lado} ${cx} ${cy})`} />;
  };

  const bocaEl = (() => {
    const bx = fx * 1.05, by = 45;
    if (boca > 0.08) {
      const h = 7 + boca * 26, w = 17 + boca * 7;
      return (
        <g>
          <ellipse cx={bx} cy={by + h / 3} rx={w} ry={h / 1.4} fill="#6E1E1E" stroke={TINTA} strokeWidth={5} />
          <ellipse cx={bx} cy={by + h / 1.4} rx={w * 0.58} ry={h / 3.8} fill="#E0686A" />
        </g>
      );
    }
    if (emo === "feliz" || emo === "orgullo") return <path d={`M ${bx - 21} ${by} Q ${bx + (emo === "orgullo" ? 6 : 0)} ${by + 22} ${bx + 21} ${by - (emo === "orgullo" ? 6 : 0)}`} stroke={TINTA} strokeWidth={6} fill="none" strokeLinecap="round" />;
    if (emo === "triste" || emo === "preocupado") return <path d={`M ${bx - 17} ${by + 11} Q ${bx} ${by - 4} ${bx + 17} ${by + 11}`} stroke={TINTA} strokeWidth={6} fill="none" strokeLinecap="round" />;
    if (emo === "sorpresa") return <ellipse cx={bx} cy={by + 6} rx={11} ry={14} fill="#6E1E1E" stroke={TINTA} strokeWidth={5} />;
    if (emo === "enojado") return <path d={`M ${bx - 19} ${by + 6} L ${bx + 19} ${by + 4}`} stroke={TINTA} strokeWidth={6} strokeLinecap="round" />;
    return <path d={`M ${bx - 15} ${by + 2} Q ${bx} ${by + 9} ${bx + 15} ${by + 2}`} stroke={TINTA} strokeWidth={6} fill="none" strokeLinecap="round" />;
  })();

  const cp = look.colPelo ?? "#3A2518";
  const dir = flip ? -1 : 1;

  const peloAtras = (() => {
    if (look.pelo === "cola") return <path d={`M ${-dir * 70} -40 C ${-dir * 155} 0 ${-dir * 145} 112 ${-dir * 95} 152 C ${-dir * 110} 92 ${-dir * 100} 30 ${-dir * 50} -10 Z`} fill={cp} stroke={TINTA} strokeWidth={6} />;
    if (look.pelo === "rebozo") return <path d={`M -112 -20 C -120 -130 120 -130 112 -20 L 120 120 C 60 100 -60 100 -120 120 Z`} fill={look.colGorra ?? "#5E6B8A"} stroke={TINTA} strokeWidth={6} />;
    return null;
  })();

  const peloArriba = (() => {
    switch (look.pelo) {
      case "gorra": {
        const g = look.colGorra ?? "#2F4E7A";
        return (
          <g>
            <path d={`M -98 -24 C -104 -120 104 -120 98 -24 Z`} fill={g} stroke={TINTA} strokeWidth={6} />
            <path d={`M -60 -78 Q 0 -98 55 -78`} stroke="#FFFFFF" strokeWidth={7} opacity={0.18} fill="none" strokeLinecap="round" />
            <path d={`M ${dir * 20} -30 Q ${dir * 110} -46 ${dir * 150} -14 Q ${dir * 100} -6 ${dir * 20} -18 Z`} fill={osc(g, -0.25)} stroke={TINTA} strokeWidth={5.5} />
            <path d={`M -96 -34 C -60 -20 60 -20 96 -34`} stroke={osc(g, -0.35)} strokeWidth={6} fill="none" />
          </g>
        );
      }
      case "corto": case "canoso": case "raya": {
        const col = look.pelo === "canoso" ? "#C9C6BE" : cp;
        const fleco = look.pelo === "raya"
          ? `M -100 -6 C -106 -118 106 -118 100 -6 C 90 -50 40 -62 -10 -56 C -50 -52 -84 -40 -100 -6 Z`
          : `M -100 0 C -108 -122 108 -122 100 0 L 88 -34 L 70 -46 L 52 -38 L 34 -52 L 14 -42 L -8 -56 L -28 -44 L -50 -54 L -70 -40 L -88 -40 Z`;
        return (
          <g>
            <path d={fleco} fill={col} stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
            <path d="M -52 -80 Q 0 -98 52 -80" stroke="#FFFFFF" strokeWidth={7} opacity={0.16} fill="none" strokeLinecap="round" />
          </g>
        );
      }
      case "chongo": case "cola":
        return (
          <g>
            {look.pelo === "chongo" && <circle cx={-dir * 10} cy={-112} r={34} fill={cp} stroke={TINTA} strokeWidth={6} />}
            <path d={`M -100 -4 C -108 -122 108 -122 100 -4 C 80 -60 30 -66 -6 -58 C -46 -54 -86 -44 -100 -4 Z`} fill={cp} stroke={TINTA} strokeWidth={6} />
            <path d="M -50 -80 Q 0 -98 50 -80" stroke="#FFFFFF" strokeWidth={7} opacity={0.18} fill="none" strokeLinecap="round" />
          </g>
        );
      case "rebozo":
        return <path d={`M -106 -10 C -114 -130 114 -130 106 -10 C 90 -70 -90 -70 -106 -10 Z`} fill={look.colGorra ?? "#5E6B8A"} stroke={TINTA} strokeWidth={6} />;
      default: return null;
    }
  })();

  return (
    <g transform={`translate(${x} ${y - rebote - salto}) scale(${s * (flip ? -1 : 1)} ${s})`}>
      {sombra && <ellipse cx={0} cy={rebote + salto + 4} rx={96} ry={17} fill="rgba(20,15,10,0.22)" />}
      <g transform={`rotate(${inclina} 0 ${cadY})`}>
        <g>{pierna(-1)}{pierna(1)}</g>
        {/* torso y brazo de atrás */}
        {look.mochila && <rect x={-ancho - 30} y={hom + 20} width={60} height={110} rx={18} fill={look.mochila} stroke={TINTA} strokeWidth={6} />}
        {!p.frenteI && brazo(-1, p.bI, p.manoI)}
        <path d={torso} fill={look.camisa} stroke={TINTA} strokeWidth={6.5} strokeLinejoin="round" />
        {/* sombra suave en la parte baja de la camisa */}
        <path d={`M ${-ancho + 6} ${hip - 28} C -30 ${hip - 10} 30 ${hip - 10} ${ancho - 6} ${hip - 28} L ${HC - 2} ${hip - 2} L ${-HC + 2} ${hip - 2} Z`} fill={osc(look.camisa, -0.18)} />
        {/* cuello sencillo de camisa */}
        <path d={`M -18 ${hom + 2} Q 0 ${hom + 18} 18 ${hom + 2}`} stroke={TINTA} strokeWidth={4.5} fill="none" strokeLinecap="round" />
        {look.falda && <path d={`M -54 ${hip - 14} L -78 ${hip + 70} L 78 ${hip + 70} L 54 ${hip - 14} Z`} fill={look.falda} stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />}
        {look.delantal && (
          <g>
            {/* tirantes del delantal */}
            <line x1={-26} y1={hom + 4} x2={-28} y2={hom + 52} stroke={TINTA} strokeWidth={11} strokeLinecap="round" />
            <line x1={-26} y1={hom + 4} x2={-28} y2={hom + 52} stroke={look.delantal} strokeWidth={5} strokeLinecap="round" />
            <line x1={26} y1={hom + 4} x2={28} y2={hom + 52} stroke={TINTA} strokeWidth={11} strokeLinecap="round" />
            <line x1={26} y1={hom + 4} x2={28} y2={hom + 52} stroke={look.delantal} strokeWidth={5} strokeLinecap="round" />
            <path d={`M -36 ${hom + 50} L 36 ${hom + 50} L 46 ${hip + 40} L -46 ${hip + 40} Z`} fill={look.delantal} stroke={TINTA} strokeWidth={5.5} strokeLinejoin="round" />
            {/* bolsita del delantal */}
            <path d={`M -20 ${hip - 6} L 20 ${hip - 6} L 18 ${hip + 18} Q 0 ${hip + 24} -18 ${hip + 18} Z`} fill={osc(look.delantal, -0.12)} stroke={TINTA} strokeWidth={4} />
          </g>
        )}
        {look.corbata && <path d={`M -9 ${hom + 4} L 9 ${hom + 4} L 13 ${hom + 90} L 0 ${hom + 104} L -13 ${hom + 90} Z`} fill={look.corbata} stroke={TINTA} strokeWidth={4.5} />}
        {look.gafete && <g><rect x={18} y={hom + 46} width={28} height={36} rx={3} fill="#F2EEE4" stroke={TINTA} strokeWidth={4} /><rect x={22} y={hom + 50} width={20} height={14} fill="#7A9CC0" /></g>}

        {/* cabeza */}
        <g transform={`translate(0 ${hcY}) rotate(${ladeo})`}>
          {peloAtras}
          {/* orejitas estilo caricatura */}
          <circle cx={-R + 4} cy={8} r={16} fill={piel} stroke={TINTA} strokeWidth={6} />
          <circle cx={R - 4} cy={8} r={16} fill={piel} stroke={TINTA} strokeWidth={6} />
          {/* cabeza principal */}
          <circle cx={0} cy={0} r={R} fill={piel} stroke={TINTA} strokeWidth={6.5} />
          {/* sombra suave en la barbilla (efecto dos tonos) */}
          <path d={`M ${-R + 14} 52 A ${R} ${R} 0 0 0 ${R - 14} 52 A ${R * 1.15} ${R * 0.72} 0 0 1 ${-R + 14} 52 Z`} fill="#000000" opacity={0.07} />
          {peloArriba}
          {look.capucha && <path d="M -112 10 C -120 -140 120 -140 112 10 C 100 -60 -100 -60 -112 10 Z" fill={look.capucha} stroke={TINTA} strokeWidth={6} />}
          {look.diadema && <g><path d="M -104 -6 C -104 -130 104 -130 104 -6" stroke={TINTA} strokeWidth={10} fill="none" /><rect x={-114} y={-22} width={22} height={40} rx={8} fill="#2E2E2E" stroke={TINTA} strokeWidth={5} /><rect x={92} y={-22} width={22} height={40} rx={8} fill="#2E2E2E" stroke={TINTA} strokeWidth={5} /><path d={`M ${-104} 14 Q -80 60 ${fx - 24} 50`} stroke={TINTA} strokeWidth={6} fill="none" /><circle cx={fx - 24} cy={50} r={7} fill="#2E2E2E" /></g>}
          {rubor > 0 && <g opacity={rubor}><ellipse cx={fx - 48} cy={24} rx={16} ry={9} fill="#E89A8E" /><ellipse cx={fx + 48} cy={24} rx={16} ry={9} fill="#E89A8E" /></g>}
          <g>{ojo(-1)}{ojo(1)}</g>
          {/* nariz sencilla estilo caricatura */}
          <path d={`M ${fx - 2} 10 Q ${fx + 6} 18 ${fx - 3} 23`} stroke={TINTA} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          <g>{ceja(-1)}{ceja(1)}</g>
          {look.lentes && <g fill="none" stroke={TINTA} strokeWidth={5}><circle cx={fx - 31} cy={-2} r={21} /><circle cx={fx + 31} cy={-2} r={21} /><line x1={fx - 10} y1={-2} x2={fx + 10} y2={-2} /></g>}
          {look.antifaz && <rect x={-106} y={-26} width={212} height={44} rx={14} fill={look.antifaz} stroke={TINTA} strokeWidth={5} />}
          {look.bigote && <path d={`M ${fx - 28} ${36} Q ${fx} ${20} ${fx + 28} ${36} Q ${fx} ${32} ${fx - 28} ${36} Z`} fill={look.bigote} stroke={TINTA} strokeWidth={4} />}
          {bocaEl}
          {sudor > 0 && <path d={`M ${dir * 78} -40 q 8 16 0 24 q -8 -8 0 -24 Z`} fill="#8EC5E8" stroke={TINTA} strokeWidth={3} opacity={sudor} transform={`translate(0 ${(t * 40) % 30})`} />}
          {lagrima > 0 && <path d={`M ${fx - 32} 12 q 7 16 0 22 q -7 -6 0 -22 Z`} fill="#8EC5E8" stroke={TINTA} strokeWidth={3} opacity={lagrima} transform={`translate(0 ${(t * 50) % 50})`} />}
        </g>
        {brazo(1, p.bD, p.manoD)}
        {p.frenteI && brazo(-1, p.bI, p.manoI)}
      </g>
    </g>
  );
};


// ===================== ESTILO STICKMAN (por defecto desde dic. 2026) =====================
// Cabeza redonda negra con ojos blancos grandes, brazos de palito negros, ropa de color.
// Misma API que antes: pies en (x, y), ~560 px de alto a s=1. Para el dibujo anterior usa look.estilo = "clasico".
const NEGRO = "#151515";
const BL = "#FFFFFF";
const CEJA_S: Record<Emo, [number, number]> = {
  neutral: [0, 0], feliz: [-8, -4], triste: [-24, 2], enojado: [26, 6], sorpresa: [-6, -14],
  preocupado: [-20, -4], pensando: [12, 0], orgullo: [10, 2],
};

export const Cabezon: React.FC<CabezonProps> = (p) => {
  if (p.look.estilo === "clasico") return <CabezonClasico {...p} />;
  const { x, y, s = 1, t, look, flip = false, emo = "neutral", boca = 0, mira = [0, 0], yaw = 0, ladeo = 0, inclina = 0,
    paso = null, sentado = false, salto = 0, sudor = 0, lagrima = 0, rubor = 0, sombra = true } = p;
  const cuerpo = look.cuerpo ?? (look.flaco ? "flaco" : (look.panza ?? 0) > 0.6 ? "gordo" : "normal");
  const A = (look.alto ?? 1) * (cuerpo === "alto" ? 1.12 : cuerpo === "bajito" ? 0.86 : cuerpo === "nino" ? 0.7 : 1);
  const AN = cuerpo === "gordo" ? 1.35 : cuerpo === "flaco" ? 0.82 : cuerpo === "nino" ? 0.85 : 1;
  const pant = look.pantalon ?? "#2F3A56";
  const zap = look.zapato ?? NEGRO;
  const mano = look.guantes ?? NEGRO;
  const dir = flip ? -1 : 1;

  const fase = paso === null ? 0 : paso * Math.PI * 2;
  const rebote = paso === null ? 0 : Math.abs(Math.sin(fase)) * 7;
  const resp = Math.sin(t * 2.3) * 2.2;
  const cadY = sentado ? -95 : -175 * A;

  const pierna = (lado: number) => {
    const hx = lado * 24 * AN, hy = cadY;
    let muslo: number, rod: number;
    if (sentado) { muslo = 80 * dir; rod = -80 * dir; }
    else if (paso !== null) {
      const f = fase + (lado > 0 ? Math.PI : 0);
      muslo = Math.sin(f) * 26 * dir;
      rod = -Math.max(0, Math.cos(f)) * 34 * dir;
    } else { muslo = lado * 3; rod = 0; }
    const L1 = sentado ? 80 : 92 * A, L2 = sentado ? 90 : 84 * A;
    const [kx, ky] = pt(hx, hy, muslo, L1);
    const [fx, fy] = pt(kx, ky, muslo + rod, L2);
    const conPant = !look.falda && look.prenda !== "vestido";
    return (
      <g key={lado}>
        <path d={`M ${hx} ${hy} L ${kx} ${ky} L ${fx} ${fy}`} stroke={NEGRO} strokeWidth={17} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {conPant && <path d={`M ${hx} ${hy} L ${kx} ${ky} L ${(kx + fx * 3) / 4} ${(ky + fy * 3) / 4}`} stroke={pant} strokeWidth={28} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
        <ellipse cx={fx + dir * 12} cy={fy + 2} rx={25} ry={12} fill={zap} stroke={NEGRO} strokeWidth={4} />
      </g>
    );
  };

  const hom = -330 * A + (sentado ? 75 * A : 0) + resp;
  const hip = cadY + 6;
  const ancho = 62 * AN + (cuerpo === "gordo" ? 16 : 0);
  const HS = 56 * AN, HC = 54 * AN;
  const torso = `M ${-HS} ${hom} C ${-ancho - 8} ${hom + 30} ${-ancho} ${hip - 40} ${-HC} ${hip} L ${HC} ${hip} C ${ancho} ${hip - 40} ${ancho + 8} ${hom + 30} ${HS} ${hom} Z`;
  const ropa = look.camisa;

  const brazo = (lado: number, b: Brazo | undefined, enMano?: React.ReactNode) => {
    const { h, c } = b ?? { h: lado * 12, c: 0 };
    const sx = lado * (HS - 4), sy = hom + 18;
    const [ex, ey] = pt(sx, sy, h, 84 * A);
    const [hx, hy] = pt(ex, ey, h + c, 80 * A);
    const [mx2, my2] = pt(sx, sy, h, 34 * A);
    return (
      <g key={lado}>
        <path d={`M ${sx} ${sy} L ${ex} ${ey} L ${hx} ${hy}`} stroke={NEGRO} strokeWidth={19} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {!look.mangaCorta && look.prenda !== "chaleco" && <path d={`M ${sx} ${sy} L ${mx2} ${my2}`} stroke={NEGRO} strokeWidth={36} strokeLinecap="round" />}
        {!look.mangaCorta && look.prenda !== "chaleco" && <path d={`M ${sx} ${sy} L ${mx2} ${my2}`} stroke={look.prenda === "bata" ? "#F4F7FA" : ropa} strokeWidth={26} strokeLinecap="round" />}
        <circle cx={hx} cy={hy} r={19} fill={mano} stroke={NEGRO} strokeWidth={3} />
        {enMano && <g transform={`translate(${hx} ${hy})`}>{enMano}</g>}
        {lado > 0 && look.baston && !enMano && <path d={`M ${hx} ${hy - 12} q -2 -26 22 -24 M ${hx} ${hy - 12} L ${hx + 8} ${-4 - (salto || 0)}`} stroke="#8B5A2B" strokeWidth={9} fill="none" strokeLinecap="round" />}
      </g>
    );
  };

  // ---- ropa encima del torso ----
  const cy = (hom + hip) / 2;
  const prendaEl = (() => {
    switch (look.prenda) {
      case "sudadera": return <g><path d={`M -16 ${hom + 6} v 44 M 16 ${hom + 6} v 44`} stroke={BL} strokeWidth={5} strokeLinecap="round" /><circle cx={-16} cy={hom + 52} r={5} fill={BL} /><circle cx={16} cy={hom + 52} r={5} fill={BL} /><path d={`M ${-ancho + 16} ${hip - 34} L ${ancho - 16} ${hip - 34}`} stroke={NEGRO} strokeWidth={4} opacity={0.3} /></g>;
      case "camisa": return <g><path d={`M -22 ${hom} L 0 ${hom + 30} L 22 ${hom} M 0 ${hom + 30} L 0 ${hip}`} stroke={NEGRO} strokeWidth={4} fill="none" />{[0, 1, 2].map((i) => <circle key={i} cx={0} cy={hom + 50 + i * 28} r={4} fill={NEGRO} />)}</g>;
      case "traje": return <g><path d={`M 0 ${hom} L -22 ${hom + 40} L 0 ${hip - 10} L 22 ${hom + 40} Z`} fill={BL} stroke={NEGRO} strokeWidth={4} /><path d={`M 0 ${hom + 18} L -9 ${hom + 70} L 0 ${hom + 100} L 9 ${hom + 70} Z`} fill={look.corbata ?? "#C8202E"} /></g>;
      case "bata": return <g><path d={`M ${-HS} ${hom} L ${-HS - 8} ${hip + 50} L ${HS + 8} ${hip + 50} L ${HS} ${hom} Z`} fill="#F4F7FA" stroke={NEGRO} strokeWidth={6} /><path d={`M 0 ${hom + 10} L 0 ${hip + 50}`} stroke={NEGRO} strokeWidth={4} /><rect x={HS - 44} y={hom + 40} width={26} height={30} fill={BL} stroke={NEGRO} strokeWidth={4} /><path d={`M -30 ${hom + 10} q -10 60 10 70 q 20 4 20 -20`} stroke="#5B6B7A" strokeWidth={6} fill="none" /></g>;
      case "overol": return <g><path d={`M ${-HC + 12} ${cy - 10} L ${HC - 12} ${cy - 10} L ${HC - 4} ${hip} L ${-HC + 4} ${hip} Z`} fill={look.colPrenda ?? "#3D6A9E"} stroke={NEGRO} strokeWidth={5} /><path d={`M ${-HS + 18} ${hom} L ${-HC + 20} ${cy - 10} M ${HS - 18} ${hom} L ${HC - 20} ${cy - 10}`} stroke={look.colPrenda ?? "#3D6A9E"} strokeWidth={10} /></g>;
      case "chaleco": return <g><path d={`M ${-HS + 4} ${hom + 6} L -10 ${hip} L ${-HC + 4} ${hip} Z M ${HS - 4} ${hom + 6} L 10 ${hip} L ${HC - 4} ${hip} Z`} fill={look.colPrenda ?? "#F28C28"} stroke={NEGRO} strokeWidth={5} /><path d={`M ${-ancho + 10} ${cy} L -16 ${cy} M ${ancho - 10} ${cy} L 16 ${cy}`} stroke="#F4F48A" strokeWidth={8} /></g>;
      case "futbol": return <text x={0} y={cy + 22} fontFamily="Arial Black, Arial" fontSize={58} textAnchor="middle" fill={BL} stroke={NEGRO} strokeWidth={3}>{look.numero ?? 10}</text>;
      case "vestido": return <g><path d={`M ${-HC} ${hip - 14} L ${-HC - 36} ${hip + 74} L ${HC + 36} ${hip + 74} L ${HC} ${hip - 14} Z`} fill={ropa} stroke={NEGRO} strokeWidth={6} />{[0, 1, 2, 3].map((i) => <circle key={i} cx={-42 + i * 28} cy={hip + 40} r={7} fill={BL} opacity={0.8} />)}</g>;
      default: return <path d={`M -18 ${hom + 2} Q 0 ${hom + 18} 18 ${hom + 2}`} stroke={NEGRO} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
    }
  })();

  // ---- cabeza ----
  const R = 102;
  const hcY = hom - 92;
  const fx = yaw * 30 + mira[0] * 4;
  const parp = (t % 3.7) < 0.12 && t > 0.3;
  const [cAng, cAlt] = CEJA_S[emo];
  const fem = !!look.mujer;

  const ojo = (lado: number) => {
    const ex = fx + lado * 40, ey = -8;
    const px = ex + mira[0] * 6 + lado * 2, py = ey + mira[1] * 6 + (emo === "triste" ? 8 : 0);
    if (parp) return <path d={`M ${ex - 22} ${ey} L ${ex + 22} ${ey}`} stroke={BL} strokeWidth={7} strokeLinecap="round" />;
    if ((emo === "feliz" || emo === "orgullo") && boca < 0.2) return <path d={`M ${ex - 22} ${ey + 6} Q ${ex} ${ey - 20} ${ex + 22} ${ey + 6}`} stroke={BL} strokeWidth={8} fill="none" strokeLinecap="round" />;
    const rx = emo === "sorpresa" ? 29 : 25, ry = emo === "sorpresa" ? 36 : 31;
    return (
      <g>
        <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill={BL} />
        {(emo === "enojado" || emo === "pensando") && <path d={`M ${ex - 30} ${ey - 34} L ${ex + 30} ${ey - 34} L ${ex + 30} ${ey - (emo === "enojado" ? 10 : 18) - lado * 0} L ${ex - 30} ${ey - (emo === "enojado" ? 10 : 18)} Z`} fill={NEGRO} transform={`rotate(${emo === "enojado" ? -lado * 14 : 0} ${ex} ${ey})`} />}
        <circle cx={px} cy={py} r={emo === "sorpresa" ? 9 : 12} fill={NEGRO} />
        <circle cx={px + 4} cy={py - 5} r={4} fill={BL} />
        {fem && [0, 1, 2].map((k) => <path key={k} d={`M ${ex + lado * (rx - 8) + lado * k * 7} ${ey - ry + 8} l ${lado * 10} -12`} stroke={BL} strokeWidth={4.5} strokeLinecap="round" />)}
      </g>
    );
  };
  const ceja = (lado: number) => {
    const cx = fx + lado * 40, cy2 = -52 + cAlt;
    return <line x1={cx - 20} y1={cy2} x2={cx + 20} y2={cy2} stroke={BL} strokeWidth={7} strokeLinecap="round" transform={`rotate(${cAng * -lado} ${cx} ${cy2})`} />;
  };
  const bocaEl = (() => {
    const bx = fx, by = 44;
    if (boca > 0.08) {
      const h = 8 + boca * 28, w = 18 + boca * 8;
      return <g><ellipse cx={bx} cy={by + h / 3} rx={w} ry={h / 1.4} fill="#7A1622" stroke={BL} strokeWidth={4} /><ellipse cx={bx} cy={by + h / 1.4} rx={w * 0.58} ry={h / 3.8} fill="#E8505B" /></g>;
    }
    if (emo === "feliz") return <g><path d={`M ${bx - 30} ${by - 4} Q ${bx} ${by + 38} ${bx + 30} ${by - 4} Z`} fill={BL} /><path d={`M ${bx - 16} ${by + 16} Q ${bx} ${by + 28} ${bx + 16} ${by + 16}`} fill="#E8505B" /></g>;
    if (emo === "orgullo") return <path d={`M ${bx - 24} ${by + 4} Q ${bx + 4} ${by + 24} ${bx + 28} ${by - 4}`} stroke={BL} strokeWidth={7} fill="none" strokeLinecap="round" />;
    if (emo === "triste" || emo === "preocupado") return <path d={`M ${bx - 24} ${by + 16} Q ${bx} ${by - 4} ${bx + 24} ${by + 16}`} stroke={BL} strokeWidth={7} fill="none" strokeLinecap="round" />;
    if (emo === "sorpresa") return <ellipse cx={bx} cy={by + 8} rx={15} ry={20} fill="#7A1622" stroke={BL} strokeWidth={4} />;
    if (emo === "enojado") return <g><rect x={bx - 26} y={by} width={52} height={18} rx={6} fill={BL} /><line x1={bx - 26} y1={by + 9} x2={bx + 26} y2={by + 9} stroke={NEGRO} strokeWidth={3} /></g>;
    return <path d={`M ${bx - 18} ${by + 4} Q ${bx} ${by + 16} ${bx + 18} ${by + 4}`} stroke={BL} strokeWidth={7} fill="none" strokeLinecap="round" />;
  })();

  const cp = NEGRO;
  const peloAtras = (() => {
    switch (look.pelo) {
      case "cola": return <g><path d={`M ${-dir * 70} -40 C ${-dir * 150} -20 ${-dir * 140} 90 ${-dir * 110} 110 C ${-dir * 112} 50 ${-dir * 96} 10 ${-dir * 60} -20 Z`} fill={cp} /><circle cx={-dir * 82} cy={-44} r={13} fill={look.colPelo ?? "#4FA3E3"} stroke={NEGRO} strokeWidth={4} /></g>;
      case "largo": return <path d={`M -104 -10 Q -122 140 -86 180 L 86 180 Q 122 140 104 -10 Z`} fill={cp} />;
      case "trenzas": return <g>{[-1, 1].map((sg) => <g key={sg}><path d={`M ${sg * 92} 10 q ${sg * 30} 60 ${sg * 10} 140`} stroke={cp} strokeWidth={26} strokeLinecap="round" fill="none" strokeDasharray="20 6" /><circle cx={sg * 102} cy={156} r={12} fill={look.colPelo ?? "#E8505B"} stroke={NEGRO} strokeWidth={4} /></g>)}</g>;
      case "rebozo": return <path d="M -112 -20 C -120 -130 120 -130 112 -20 L 120 120 C 60 100 -60 100 -120 120 Z" fill={look.colGorra ?? "#5E6B8A"} stroke={NEGRO} strokeWidth={6} />;
      default: return null;
    }
  })();
  const peloArriba = (() => {
    switch (look.pelo) {
      case "chongo": return <g><circle cx={-dir * 6} cy={-R - 6} r={40} fill={cp} /><path d={`M -28 ${-R + 22} L 22 ${-R + 22}`} stroke={look.colPelo ?? "#E8505B"} strokeWidth={8} /></g>;
      case "afro": return <g fill={cp}>{[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = 3.4 + i * 0.52; return <circle key={i} cx={Math.cos(a) * R * 0.95} cy={-20 + Math.sin(a) * R * 0.85} r={44} />; })}</g>;
      case "cresta": return <path d={`M -16 ${-R + 6} L -10 ${-R - 60} L 0 ${-R - 10} L 10 ${-R - 70} L 18 ${-R + 6} Z`} fill={look.colPelo ?? "#7B4FE0"} stroke={NEGRO} strokeWidth={5} />;
      case "flequillo": return <path d={`M ${-R * 0.9} -30 Q ${-R * 0.6} ${-R * 1.1} 0 ${-R * 1.05} Q ${R * 0.6} ${-R * 1.1} ${R * 0.9} -30 Q 40 -60 ${-R * 0.9} -30 Z`} fill={look.colPelo ?? "#3A2416"} />;
      case "canoso": return <path d={`M -96 -30 Q -60 -112 0 -108 Q 60 -112 96 -30 Q 50 -70 0 -66 Q -50 -70 -96 -30 Z`} fill="#BDBDBD" />;
      case "gorra": { const g = look.colGorra ?? "#D9412E"; return <g><path d={`M -98 -40 Q -90 -130 0 -128 Q 90 -130 98 -40 Z`} fill={g} stroke={NEGRO} strokeWidth={6} /><path d={`M ${dir * 40} -44 Q ${dir * 130} -50 ${dir * 150} -30 L ${dir * 60} -28 Z`} fill={osc(g, -0.2)} stroke={NEGRO} strokeWidth={6} /></g>; }
      case "rebozo": return <path d="M -106 -10 C -114 -130 114 -130 106 -10 C 90 -70 -90 -70 -106 -10 Z" fill={look.colGorra ?? "#5E6B8A"} stroke={NEGRO} strokeWidth={6} />;
      default: return null;
    }
  })();
  const gorroEl = (() => {
    const c = look.colGorra;
    switch (look.gorro) {
      case "sombrero": return <g><ellipse cx={0} cy={-80} rx={150} ry={28} fill={c ?? "#C99A4E"} stroke={NEGRO} strokeWidth={6} /><path d="M -70 -84 Q -64 -170 0 -160 Q 64 -170 70 -84 Z" fill={c ?? "#C99A4E"} stroke={NEGRO} strokeWidth={6} /><path d="M -66 -104 L 66 -104" stroke="#7A4A22" strokeWidth={10} /></g>;
      case "charro": return <g><ellipse cx={0} cy={-80} rx={180} ry={36} fill={c ?? "#2A1A10"} stroke={NEGRO} strokeWidth={6} /><path d="M -60 -90 Q -50 -200 0 -190 Q 50 -200 60 -90 Z" fill={c ?? "#2A1A10"} stroke={NEGRO} strokeWidth={6} /><ellipse cx={0} cy={-80} rx={150} ry={22} fill="none" stroke="#E8C14A" strokeWidth={6} /></g>;
      case "casco": return <g><path d="M -108 -30 Q -104 -140 0 -140 Q 104 -140 108 -30 Z" fill={c ?? "#F7C21B"} stroke={NEGRO} strokeWidth={6} /><path d="M -124 -30 L 124 -30" stroke={NEGRO} strokeWidth={14} strokeLinecap="round" /></g>;
      case "chef": return <g><rect x={-70} y={-150} width={140} height={80} fill={BL} stroke={NEGRO} strokeWidth={6} /><g fill={BL} stroke={NEGRO} strokeWidth={6}><circle cx={-50} cy={-170} r={40} /><circle cx={0} cy={-190} r={46} /><circle cx={50} cy={-170} r={40} /></g><rect x={-68} y={-160} width={136} height={40} fill={BL} /></g>;
      case "corona": return <g><path d="M -70 -80 L -70 -160 L -35 -120 L 0 -170 L 35 -120 L 70 -160 L 70 -80 Z" fill={c ?? "#F7C21B"} stroke={NEGRO} strokeWidth={6} /><circle cx={0} cy={-112} r={10} fill="#E8505B" /></g>;
      case "gorro": return <g><path d="M -100 -30 Q -96 -150 0 -150 Q 96 -150 100 -30 Z" fill={c ?? "#4FA3E3"} stroke={NEGRO} strokeWidth={6} /><circle cx={0} cy={-160} r={24} fill={BL} stroke={NEGRO} strokeWidth={5} /><path d="M -100 -40 L 100 -40" stroke={BL} strokeWidth={14} /></g>;
      case "diadema": return <g><path d="M -100 -40 Q 0 -150 100 -40" stroke={c ?? "#F06BA8"} strokeWidth={16} fill="none" /><circle cx={60} cy={-110} r={22} fill={c ?? "#F06BA8"} stroke={NEGRO} strokeWidth={5} /></g>;
      default: return null;
    }
  })();

  return (
    <g transform={`translate(${x} ${y - rebote - salto}) scale(${s * (flip ? -1 : 1)} ${s})`}>
      {sombra && <ellipse cx={0} cy={rebote + salto + 4} rx={92} ry={15} fill="rgba(20,15,10,0.2)" />}
      <g transform={`rotate(${inclina} 0 ${cadY})`}>
        {look.mochila && <rect x={-ancho - 30} y={hom + 20} width={56} height={110} rx={18} fill={look.mochila} stroke={NEGRO} strokeWidth={6} />}
        {look.pelo === "largo" && <g transform={`translate(0 ${hcY}) rotate(${ladeo})`}>{peloAtras}</g>}
        <g>{pierna(-1)}{pierna(1)}</g>
        {!p.frenteI && brazo(-1, p.bI, p.manoI)}
        {look.falda && <path d={`M ${-HC} ${hip - 14} L ${-HC - 24} ${hip + 70} L ${HC + 24} ${hip + 70} L ${HC} ${hip - 14} Z`} fill={look.falda} stroke={NEGRO} strokeWidth={6} strokeLinejoin="round" />}
        <path d={torso} fill={ropa} stroke={NEGRO} strokeWidth={6.5} strokeLinejoin="round" />
        <path d={`M ${-ancho + 6} ${hip - 28} C -30 ${hip - 10} 30 ${hip - 10} ${ancho - 6} ${hip - 28} L ${HC - 2} ${hip - 2} L ${-HC + 2} ${hip - 2} Z`} fill={osc(ropa, -0.18)} />
        {prendaEl}
        {look.delantal && <path d={`M -40 ${cy - 10} L 40 ${cy - 10} L 50 ${hip + 40} L -50 ${hip + 40} Z`} fill={look.delantal} stroke={NEGRO} strokeWidth={5.5} strokeLinejoin="round" />}
        {look.corbata && look.prenda !== "traje" && <path d={`M -9 ${hom + 4} L 9 ${hom + 4} L 13 ${hom + 90} L 0 ${hom + 104} L -13 ${hom + 90} Z`} fill={look.corbata} stroke={NEGRO} strokeWidth={4.5} />}
        {look.gafete && <g><rect x={18} y={hom + 46} width={28} height={36} rx={3} fill="#F2EEE4" stroke={NEGRO} strokeWidth={4} /><rect x={22} y={hom + 50} width={20} height={14} fill="#7A9CC0" /></g>}

        <g transform={`translate(0 ${hcY}) rotate(${ladeo})`}>
          {look.pelo !== "largo" && peloAtras}
          <circle cx={0} cy={0} r={R} fill={NEGRO} />
          <path d={`M ${-R * 0.76} ${-R * 0.6} Q ${-R * 0.4} ${-R} ${R * 0.3} ${-R * 0.94}`} stroke={BL} strokeWidth={5} opacity={0.35} fill="none" strokeLinecap="round" />
          {peloArriba}
          {look.capucha && <path d="M -112 10 C -120 -140 120 -140 112 10 C 100 -60 -100 -60 -112 10 Z" fill={look.capucha} stroke={NEGRO} strokeWidth={6} />}
          {gorroEl}
          {look.diadema && <g><path d="M -104 -6 C -104 -130 104 -130 104 -6" stroke="#555" strokeWidth={10} fill="none" /><rect x={-114} y={-22} width={22} height={40} rx={8} fill="#2E2E2E" stroke={BL} strokeWidth={3} /><rect x={92} y={-22} width={22} height={40} rx={8} fill="#2E2E2E" stroke={BL} strokeWidth={3} /></g>}
          {(rubor > 0 || (fem && (emo === "feliz" || emo === "orgullo"))) && <g opacity={rubor || 0.9} stroke="#E8505B" strokeWidth={5}>{[-1, 1].map((sg) => [0, 1, 2, 3].map((q) => <line key={`${sg}${q}`} x1={fx + sg * 62 - 14 + q * 10} y1={26} x2={fx + sg * 62 - 20 + q * 10} y2={40} />))}</g>}
          <g>{ojo(-1)}{ojo(1)}</g>
          <g>{ceja(-1)}{ceja(1)}</g>
          {look.lentes && <g fill="none" stroke="#C9A227" strokeWidth={6}><circle cx={fx - 40} cy={-8} r={35} /><circle cx={fx + 40} cy={-8} r={35} /><line x1={fx - 5} y1={-8} x2={fx + 5} y2={-8} /></g>}
          {look.lentesSol && <g><rect x={fx - 80} y={-34} width={72} height={48} rx={14} fill="#1E2A44" stroke={BL} strokeWidth={4} /><rect x={fx + 8} y={-34} width={72} height={48} rx={14} fill="#1E2A44" stroke={BL} strokeWidth={4} /><path d={`M ${fx - 60} -24 l 20 0`} stroke={BL} strokeWidth={5} opacity={0.6} /></g>}
          {look.antifaz && <rect x={-106} y={-36} width={212} height={50} rx={14} fill={look.antifaz} stroke={BL} strokeWidth={4} />}
          {bocaEl}
          {look.bigote && <path d={`M ${fx - 44} 38 Q ${fx - 22} 18 ${fx} 32 Q ${fx + 22} 18 ${fx + 44} 38 Q ${fx + 20} 46 ${fx} 38 Q ${fx - 20} 46 ${fx - 44} 38 Z`} fill={look.bigote === "#2B1E16" ? "#8C8C8C" : look.bigote} stroke={BL} strokeWidth={3} />}
          {look.barba && <path d={`M ${-R * 0.8} 30 Q 0 ${R + 50} ${R * 0.8} 30 Q 0 ${R - 10} ${-R * 0.8} 30 Z`} fill={look.barba} stroke={NEGRO} strokeWidth={4} />}
          {look.aretes && <g fill={look.aretes} stroke={NEGRO} strokeWidth={3}><circle cx={-R + 6} cy={30} r={10} /><circle cx={R - 6} cy={30} r={10} /></g>}
          {sudor > 0 && <path d={`M ${dir * 86} -50 q 10 18 0 28 q -10 -10 0 -28 Z`} fill="#8EC5E8" stroke={BL} strokeWidth={3} opacity={sudor} transform={`translate(0 ${(t * 40) % 30})`} />}
          {lagrima > 0 && [-1, 1].map((sg) => <path key={sg} d={`M ${fx + sg * 40} 18 q -10 40 0 66 q 10 -26 0 -66`} fill="#7FD3FF" stroke={BL} strokeWidth={2} opacity={lagrima} transform={`translate(0 ${((t * 50) % 40) * 0.4})`} />)}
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