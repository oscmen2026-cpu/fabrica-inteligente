// Kit 3D low-poly «de juguete» (SVG isométrico): paleta, cámara, suelo, cajas, cilindros, tanques en corte, tubos,
// galpón, casas, árboles, cerros, nubes, bacterias y burbujas. Todo se coloca en coordenadas del MUNDO (metros):
// x hacia abajo-derecha, y hacia abajo-izquierda, z hacia arriba. La cámara (<Mundo cam>) decide qué se ve.
import React, { createContext, useContext } from "react";
import { rnd } from "./tiempo";

export const COL = {
  cielo: "#3d9bff", cieloLuz: "#a9dcff",
  cesped: "#57e03a", cespedOsc: "#3cbf25", cespedLuz: "#86f25f",
  cerro: "#4fd236", cerroOsc: "#36a823",
  tierra: "#b8532b", tierraOsc: "#8f3b1b", tierraLuz: "#d06b3c",
  concreto: "#d9d4c7", concretoOsc: "#a9a396", concretoLuz: "#f1ede3",
  crema: "#efe6cf", cremaOsc: "#cdbf9c",
  metal: "#a7b4c6", metalOsc: "#6f7d92", metalLuz: "#d3dbe6",
  casco: "#ffd21f", cascoOsc: "#e0a400",
  mono: "#1d2b59", monoOsc: "#121c3d", raya: "#dfe5f0",
  piel: "#efbf95", pielOsc: "#cf9a70", barba: "#7a4a2a",
  verde: "#2f9a3c", verdeOsc: "#1f6e2a",
  rojo: "#e8262b", rojoOsc: "#a8161a",
  azul: "#2f62d8", azulOsc: "#1d3f99",
  amarillo: "#ffd21f", naranja: "#ff8a1f",
  agua: "#3fa9f5", aguaLuz: "#9fdcff", aguaSucia: "#8a6a3c", aguaCafe: "#6e4a26",
  lodo: "#7a4b28", lodoOsc: "#5a3418", arena: "#d8b77a",
  morado: "#8e44c9", turquesa: "#2fb38f", madera: "#8a5a32", maderaOsc: "#5e3a1e",
  blanco: "#ffffff", negro: "#151515",
};

/** aclara (f > 1) u oscurece (f < 1) un color #rrggbb */
export const tono = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => (f <= 1 ? v * f : v + (255 - v) * (f - 1)));
  return `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}`;
};

// ---------- cámara isométrica ----------
export type Cam = { x: number; y: number; z?: number; zoom?: number; cx?: number; cy?: number; horizonte?: number };
type CamLlena = Required<Cam>;
const C30 = Math.cos(Math.PI / 6), S30 = 0.5, K = 60; // 60 px por metro con zoom 1
const Ctx = createContext<CamLlena>({ x: 0, y: 0, z: 0, zoom: 1, cx: 460, cy: 960, horizonte: 560 });
export const useCam = () => useContext(Ctx);
export const proy = (c: CamLlena, x: number, y: number, z = 0): [number, number] => {
  const k = K * c.zoom;
  return [c.cx + (x - c.x - (y - c.y)) * C30 * k, c.cy + (x - c.x + (y - c.y)) * S30 * k - (z - c.z) * k];
};
/** px por metro con la cámara actual */
export const escala = (c: CamLlena) => K * c.zoom;
const pts = (a: [number, number][]) => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

export type Clave = { t: number } & Cam;
/** cámara que viaja entre claves [{t, x, y, zoom}, …] con curva suave (t en segundos absolutos) */
export const camara = (t: number, claves: Clave[]): Cam => {
  if (t <= claves[0].t) return claves[0];
  for (let i = 0; i < claves.length - 1; i++) {
    const a = claves[i], b = claves[i + 1];
    if (t <= b.t) {
      const p = (t - a.t) / Math.max(0.001, b.t - a.t);
      const e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
      const m = (u?: number, v?: number, d = 0) => (u ?? d) + ((v ?? d) - (u ?? d)) * e;
      return { x: m(a.x, b.x), y: m(a.y, b.y), z: m(a.z, b.z), zoom: m(a.zoom, b.zoom, 1), horizonte: m(a.horizonte, b.horizonte, 560) };
    }
  }
  return claves[claves.length - 1];
};

/** Escenario: cielo + cerros + nubes + césped (pantalla) y, encima, el mundo con su cámara */
export const Mundo: React.FC<{ cam: Cam; t: number; children?: React.ReactNode; cielo?: boolean; suelo?: string; matas?: boolean }> = ({ cam, t, children, cielo = true, suelo = COL.cesped, matas = true }) => {
  const c: CamLlena = { x: cam.x, y: cam.y, z: cam.z ?? 0, zoom: cam.zoom ?? 1, cx: cam.cx ?? 460, cy: cam.cy ?? 960, horizonte: cam.horizonte ?? 560 };
  const h = c.horizonte;
  const par = (c.x - c.y) * 6; // paralaje de los cerros
  return (
    <g>
      {cielo && (
        <>
          <defs>
            <linearGradient id="gCielo" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={COL.cielo} /><stop offset="1" stopColor={COL.cieloLuz} />
            </linearGradient>
          </defs>
          <rect width={1080} height={h + 40} fill="url(#gCielo)" />
          {[0, 1, 2].map((i) => <Nube key={i} x={((((i * 430 + t * 14 - par * 0.3) % 1500) + 1500) % 1500) - 200} y={110 + i * 90} s={0.8 + i * 0.25} />)}
          {[-1, 0, 1, 2, 3].map((i) => {
            const x = i * 380 - (((par % 380) + 380) % 380) + (i % 2) * 90;
            const r = 230 + (Math.abs(i) % 3) * 60;
            return <path key={i} d={`M${x - r},${h + 4} Q${x - r * 0.6},${h - r * 0.75} ${x},${h - r * 0.62} Q${x + r * 0.6},${h - r * 0.75} ${x + r},${h + 4} Z`} fill={i % 2 ? COL.cerro : COL.cerroOsc} />;
          })}
        </>
      )}
      <rect y={h} width={1080} height={1920 - h} fill={suelo} />
      <Ctx.Provider value={c}>
        {matas && <Matas />}
        {children}
      </Ctx.Provider>
    </g>
  );
};

/** matas de pasto y florecitas fijas en el mundo (se mueven con la cámara) */
const Matas: React.FC = () => {
  const c = useCam();
  const out: React.ReactNode[] = [];
  const R = Math.ceil(14 / c.zoom) + 4;
  const gx = Math.floor(c.x), gy = Math.floor(c.y);
  for (let i = gx - R; i <= gx + R; i++)
    for (let j = gy - R; j <= gy + R; j++) {
      const k = rnd(i * 31.7 + j * 7.3);
      if (k > 0.33) continue;
      const [sx, sy] = proy(c, i + rnd(i + j * 3), j + rnd(j - i * 5));
      if (sy < c.horizonte + 10 || sy > 1940 || sx < -40 || sx > 1120) continue;
      const s = Math.min(2.2, c.zoom) * 9;
      out.push(k < 0.05
        ? <circle key={`${i}_${j}`} cx={sx} cy={sy} r={s * 0.45} fill={k < 0.025 ? "#ff8fd0" : "#ffffff"} />
        : <polygon key={`${i}_${j}`} points={pts([[sx - s, sy], [sx, sy - s * 1.8], [sx + s, sy]])} fill={k < 0.2 ? COL.cespedOsc : COL.cespedLuz} />);
    }
  return <g>{out}</g>;
};

export const Nube: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={0.95}>
    <ellipse cx={0} cy={0} rx={70} ry={34} fill="#fff" /><circle cx={-30} cy={-18} r={34} fill="#fff" /><circle cx={22} cy={-26} r={40} fill="#fff" />
    <ellipse cx={0} cy={14} rx={70} ry={14} fill="#dceeff" />
  </g>
);

// ---------- piezas del mundo ----------
/** plancha plana en el suelo (camino de tierra, piso de concreto, charco…) con puntos opcionales */
export const Piso: React.FC<{ p: [number, number][]; col?: string; z?: number; puntos?: boolean }> = ({ p, col = COL.tierra, z = 0, puntos = true }) => {
  const c = useCam();
  const sp = p.map(([x, y]) => proy(c, x, y, z));
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
  const manchas: React.ReactNode[] = [];
  if (puntos)
    for (let i = 0; i < 40; i++) {
      const x = Math.min(...xs) + rnd(i * 3.1 + xs[0]) * (Math.max(...xs) - Math.min(...xs));
      const y = Math.min(...ys) + rnd(i * 7.7 + ys[0]) * (Math.max(...ys) - Math.min(...ys));
      const [sx, sy] = proy(c, x, y, z);
      manchas.push(<ellipse key={i} cx={sx} cy={sy} rx={4 * c.zoom} ry={2.4 * c.zoom} fill={tono(col, 0.72)} />);
    }
  const id = `cl${Math.round(Math.abs(xs[0] * 97 + ys[0] * 13 + z * 7))}`;
  return (
    <g>
      <defs><clipPath id={id}><polygon points={pts(sp)} /></clipPath></defs>
      <polygon points={pts(sp)} fill={col} stroke={tono(col, 0.8)} strokeWidth={2} strokeLinejoin="round" />
      <g clipPath={`url(#${id})`}>{manchas}</g>
    </g>
  );
};

/** caja de tres caras (paredes, bloques, máquinas, cajones). w = largo en x, d = fondo en y, h = alto */
export const Caja: React.FC<{ x: number; y: number; z?: number; w: number; d: number; h: number; col: string; arriba?: string; o?: number; borde?: boolean }> = ({
  x, y, z = 0, w, d, h, col, arriba, o, borde = true,
}) => {
  const c = useCam();
  const P = (a: number, b: number, e: number) => proy(c, a, b, e);
  const s = borde ? tono(col, 0.62) : undefined;
  return (
    <g opacity={o}>
      <polygon points={pts([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)])} fill={tono(col, 0.74)} stroke={s} strokeWidth={1.5} strokeLinejoin="round" />
      <polygon points={pts([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)])} fill={col} stroke={s} strokeWidth={1.5} strokeLinejoin="round" />
      <polygon points={pts([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)])} fill={arriba ?? tono(col, 1.14)} stroke={s} strokeWidth={1.5} strokeLinejoin="round" />
    </g>
  );
};

const gradCil = (col: string) => {
  const id = `gc${col.slice(1)}`;
  return {
    id,
    def: (
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={tono(col, 0.95)} /><stop offset="0.32" stopColor={tono(col, 1.12)} /><stop offset="1" stopColor={tono(col, 0.66)} />
      </linearGradient>
    ),
  };
};

/** cilindro vertical (tanque, silo, columna, poste). tapa = color de la cara de arriba */
export const Cilindro: React.FC<{ x: number; y: number; z?: number; r: number; h: number; col: string; tapa?: string }> = ({ x, y, z = 0, r, h, col, tapa }) => {
  const c = useCam();
  const k = escala(c), rx = r * 1.2247 * k, ry = r * 0.7071 * k;
  const [tx, ty] = proy(c, x, y, z + h), [bx, by] = proy(c, x, y, z);
  const g = gradCil(col);
  return (
    <g>
      <defs>{g.def}</defs>
      <path d={`M${tx - rx},${ty} L${bx - rx},${by} A${rx} ${ry} 0 0 0 ${bx + rx},${by} L${tx + rx},${ty} Z`} fill={`url(#${g.id})`} stroke={tono(col, 0.6)} strokeWidth={1.5} />
      <ellipse cx={tx} cy={ty} rx={rx} ry={ry} fill={tapa ?? tono(col, 1.18)} stroke={tono(col, 0.6)} strokeWidth={1.5} />
    </g>
  );
};

/** cúpula (biodigestor, domo). Va encima de un cilindro: z = alto del cilindro */
export const Cupula: React.FC<{ x: number; y: number; z?: number; r: number; alto?: number; col?: string }> = ({ x, y, z = 0, r, alto, col = COL.verde }) => {
  const c = useCam();
  const k = escala(c), rx = r * 1.2247 * k, ry = r * 0.7071 * k, ha = (alto ?? r * 0.7) * k;
  const [cx, cy] = proy(c, x, y, z);
  const id = `gd${col.slice(1)}`;
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="35%" cy="25%" r="80%">
          <stop offset="0" stopColor={tono(col, 1.35)} /><stop offset="0.5" stopColor={col} /><stop offset="1" stopColor={tono(col, 0.62)} />
        </radialGradient>
      </defs>
      <path d={`M${cx - rx},${cy} A${rx} ${ha + ry * 0.4} 0 0 1 ${cx + rx},${cy} A${rx} ${ry} 0 0 1 ${cx - rx},${cy} Z`} fill={`url(#${id})`} stroke={tono(col, 0.55)} strokeWidth={2} />
    </g>
  );
};

export type Capa = { hasta: number; col: string };
/**
 * Tanque redondo CORTADO EN CUÑA para ver por dentro (como en la referencia).
 * capas: de abajo arriba, cada una con su altura final («hasta», en metros) y su color.
 * dentro: lo que se dibuja dentro del corte (burbujas, bacterias, aspas…), después de las caras del corte.
 */
export const TanqueCorte: React.FC<{
  x: number; y: number; r: number; h: number; capas: Capa[]; pared?: string; grosor?: number; dentro?: React.ReactNode; borde?: string;
}> = ({ x, y, r, h, capas, pared = COL.concreto, grosor = 0.25, dentro, borde }) => {
  const c = useCam();
  const k = escala(c);
  const rad = (g: number) => (g * Math.PI) / 180;
  const arco = (g1: number, g2: number, z: number, rr = r): [number, number][] => {
    const n = 28, out: [number, number][] = [];
    for (let i = 0; i <= n; i++) { const a = rad(g1 + ((g2 - g1) * i) / n); out.push(proy(c, x + rr * Math.cos(a), y + rr * Math.sin(a), z)); }
    return out;
  };
  const tope = capas.length ? capas[capas.length - 1].hasta : 0;
  const caraCorte = (dx: number, dy: number, sombra: number) => {
    const P = (u: number, z: number) => proy(c, x + dx * u, y + dy * u, z);
    let z0 = 0;
    const q = capas.map((cp, i) => {
      const el = <polygon key={i} points={pts([P(0, z0), P(r - grosor, z0), P(r - grosor, cp.hasta), P(0, cp.hasta)])} fill={tono(cp.col, sombra)} />;
      z0 = cp.hasta;
      return el;
    });
    return (
      <g>
        {q}
        <polygon points={pts([P(r - grosor, 0), P(r, 0), P(r, h), P(r - grosor, h)])} fill={tono(pared, sombra * 0.95)} stroke={tono(pared, 0.6)} strokeWidth={1.2} />
      </g>
    );
  };
  const superficie = capas.length ? tono(capas[capas.length - 1].col, 1.12) : pared;
  return (
    <g>
      {/* pared interior del fondo, por encima del contenido */}
      <polygon points={pts([...arco(90, 360, h, r - grosor), ...arco(360, 90, tope, r - grosor)])} fill={tono(pared, 0.7)} />
      {/* superficie del contenido */}
      {capas.length > 0 && <polygon points={pts([proy(c, x, y, tope), ...arco(90, 360, tope, r - grosor)])} fill={superficie} />}
      {/* caras del corte */}
      {caraCorte(1, 0, 0.82)}
      {caraCorte(0, 1, 1)}
      {dentro}
      {/* pared exterior visible a cada lado del corte */}
      <polygon points={pts([...arco(90, 135, 0), ...arco(135, 90, h)])} fill={pared} stroke={tono(pared, 0.6)} strokeWidth={1.5} />
      <polygon points={pts([...arco(-45, 0, 0), ...arco(0, -45, h)])} fill={tono(pared, 0.72)} stroke={tono(pared, 0.6)} strokeWidth={1.5} />
      {/* borde de arriba */}
      <polyline points={pts(arco(90, 360, h, r - grosor / 2))} fill="none" stroke={borde ?? tono(pared, 1.1)} strokeWidth={grosor * k * 0.9} strokeLinecap="round" />
    </g>
  );
};

/** tubo entre dos puntos del mundo. flujo > 0 dibuja rayitas que avanzan (t en segundos) */
export const Tubo: React.FC<{ de: [number, number, number]; a: [number, number, number]; r?: number; col?: string; flujo?: number; t?: number; colFlujo?: string }> = ({
  de, a, r = 0.18, col = COL.rojo, flujo = 0, t = 0, colFlujo = "#ffffff",
}) => {
  const c = useCam();
  const [x1, y1] = proy(c, ...de), [x2, y2] = proy(c, ...a);
  const w = r * 2 * escala(c);
  return (
    <g strokeLinecap="round">
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={tono(col, 0.6)} strokeWidth={w + 4} />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={col} strokeWidth={w} />
      <line x1={x1} y1={y1 - w * 0.22} x2={x2} y2={y2 - w * 0.22} stroke={tono(col, 1.4)} strokeWidth={w * 0.22} opacity={0.7} />
      {flujo > 0 && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={colFlujo} strokeWidth={w * 0.3} strokeDasharray={`${w * 0.6} ${w * 1.4}`} strokeDashoffset={-t * 120 * flujo} opacity={0.8} />}
    </g>
  );
};

/** casita con techo a dos aguas */
export const Casa: React.FC<{ x: number; y: number; w?: number; d?: number; h?: number; pared?: string; techo?: string }> = ({
  x, y, w = 2, d = 2, h = 1.6, pared = COL.crema, techo = COL.rojo,
}) => {
  const c = useCam();
  const P = (a: number, b: number, e: number) => proy(c, a, b, e);
  const cima = h + d * 0.45;
  return (
    <g>
      <Caja x={x} y={y} w={w} d={d} h={h} col={pared} />
      <polygon points={pts([P(x + w, y, h), P(x + w, y + d, h), P(x + w, y + d / 2, cima)])} fill={tono(pared, 0.7)} stroke={tono(pared, 0.55)} strokeWidth={1.5} />
      <polygon points={pts([P(x, y + d / 2, cima), P(x + w, y + d / 2, cima), P(x + w, y + d, h), P(x, y + d, h)])} fill={techo} stroke={tono(techo, 0.6)} strokeWidth={1.5} />
      <polygon points={pts([P(x, y, h), P(x + w, y, h), P(x + w, y + d / 2, cima), P(x, y + d / 2, cima)])} fill={tono(techo, 1.15)} stroke={tono(techo, 0.6)} strokeWidth={1.5} />
      <polygon points={pts([P(x + w * 0.2, y + d, 0), P(x + w * 0.42, y + d, 0), P(x + w * 0.42, y + d, h * 0.62), P(x + w * 0.2, y + d, h * 0.62)])} fill={COL.madera} />
      <polygon points={pts([P(x + w * 0.58, y + d, h * 0.35), P(x + w * 0.82, y + d, h * 0.35), P(x + w * 0.82, y + d, h * 0.7), P(x + w * 0.58, y + d, h * 0.7)])} fill={COL.aguaLuz} stroke="#fff" strokeWidth={2} />
    </g>
  );
};

/** edificio de ciudad con ventanitas */
export const Edificio: React.FC<{ x: number; y: number; w?: number; d?: number; h?: number; col?: string }> = ({ x, y, w = 2, d = 2, h = 5, col = COL.crema }) => {
  const c = useCam();
  const P = (a: number, b: number, e: number) => proy(c, a, b, e);
  const v: React.ReactNode[] = [];
  for (let i = 0; i < Math.floor(h / 1.1); i++)
    for (let j = 0; j < 2; j++) {
      const z = 0.5 + i * 1.1, u = x + w * (0.18 + j * 0.45);
      v.push(<polygon key={`a${i}${j}`} points={pts([P(u, y + d, z), P(u + w * 0.25, y + d, z), P(u + w * 0.25, y + d, z + 0.6), P(u, y + d, z + 0.6)])} fill={COL.aguaLuz} />);
      const q = y + d * (0.18 + j * 0.45);
      v.push(<polygon key={`b${i}${j}`} points={pts([P(x + w, q, z), P(x + w, q + d * 0.25, z), P(x + w, q + d * 0.25, z + 0.6), P(x + w, q, z + 0.6)])} fill={tono(COL.aguaLuz, 0.75)} />);
    }
  return <g><Caja x={x} y={y} w={w} d={d} h={h} col={col} />{v}</g>;
};

/** galpón: columnas y techo de lámina inclinado (como el de las vacas) */
export const Galpon: React.FC<{ x: number; y: number; w: number; d: number; h?: number }> = ({ x, y, w, d, h = 3 }) => {
  const c = useCam();
  const P = (a: number, b: number, e: number) => proy(c, a, b, e);
  const n = Math.max(1, Math.round(w / 2.5));
  const cols: React.ReactNode[] = [];
  for (let i = 0; i <= n; i++) {
    const u = x + (w * i) / n;
    cols.push(<Caja key={`c${i}`} x={u - 0.08} y={y + d - 0.16} w={0.16} d={0.16} h={h} col={COL.metalOsc} borde={false} />);
  }
  const lam: React.ReactNode[] = [];
  for (let i = 0; i <= 16; i++) {
    const u = x + (w * i) / 16;
    const [a1, b1] = P(u, y, h + 0.8), [a2, b2] = P(u, y + d, h);
    lam.push(<line key={i} x1={a1} y1={b1} x2={a2} y2={b2} stroke={COL.metalOsc} strokeWidth={1.5} opacity={0.6} />);
  }
  return (
    <g>
      <Caja x={x} y={y - 0.3} w={w} d={0.3} h={h - 0.3} col={COL.crema} />
      {cols}
      <polygon points={pts([P(x, y, h + 0.8), P(x + w, y, h + 0.8), P(x + w, y + d, h), P(x, y + d, h)])} fill={COL.metalLuz} stroke={COL.metalOsc} strokeWidth={2} />
      {lam}
    </g>
  );
};

/** árbol low-poly */
export const Arbol: React.FC<{ x: number; y: number; s?: number; t?: number }> = ({ x, y, s = 1, t = 0 }) => {
  const c = useCam();
  const k = escala(c) * s;
  const [bx, by] = proy(c, x, y, 0);
  const m = Math.sin(t * 1.3 + x) * 0.03 * k;
  return (
    <g>
      <ellipse cx={bx} cy={by} rx={0.8 * k} ry={0.35 * k} fill="#000" opacity={0.12} />
      <rect x={bx - 0.1 * k} y={by - 1.1 * k} width={0.2 * k} height={1.1 * k} fill={COL.madera} />
      <polygon points={pts([[bx - 0.75 * k + m, by - 0.9 * k], [bx + m, by - 2.6 * k], [bx + 0.75 * k + m, by - 0.9 * k]])} fill={COL.cespedOsc} />
      <polygon points={pts([[bx + m, by - 2.6 * k], [bx + 0.75 * k + m, by - 0.9 * k], [bx + 0.15 * k + m, by - 1.05 * k]])} fill={tono(COL.cespedOsc, 0.8)} />
      <polygon points={pts([[bx - 0.55 * k + m, by - 1.6 * k], [bx + m * 1.4, by - 3.1 * k], [bx + 0.55 * k + m, by - 1.6 * k]])} fill={COL.cesped} />
    </g>
  );
};

/** poste de madera con travesaño */
export const Poste: React.FC<{ x: number; y: number; h?: number }> = ({ x, y, h = 4 }) => (
  <g>
    <Caja x={x - 0.08} y={y - 0.08} w={0.16} d={0.16} h={h} col={COL.madera} />
    <Caja x={x - 0.6} y={y - 0.05} z={h - 0.5} w={1.2} d={0.1} h={0.1} col={COL.maderaOsc} />
  </g>
);

/** foco/bombilla en un punto del mundo; brillo 0..1 */
export const Foco: React.FC<{ x: number; y: number; z: number; brillo?: number; s?: number }> = ({ x, y, z, brillo = 1, s = 1 }) => {
  const c = useCam();
  const [cx, cy] = proy(c, x, y, z);
  const k = escala(c) * s * 0.5;
  return (
    <g>
      <circle cx={cx} cy={cy} r={k * 2.6} fill="#fff6b0" opacity={0.45 * brillo} />
      <circle cx={cx} cy={cy} r={k * 0.7} fill={brillo > 0.2 ? "#fff3a0" : "#e6e6e6"} stroke="#9a9a9a" strokeWidth={2} />
      <rect x={cx - k * 0.32} y={cy + k * 0.55} width={k * 0.64} height={k * 0.45} fill={COL.metalOsc} />
    </g>
  );
};

// ---------- cosas pequeñas y animadas ----------
/** bacteria con cara que come (boca que se abre y cierra). gorda > 1 = infladita */
export const Bacteria: React.FC<{ x: number; y: number; z: number; t: number; col?: string; s?: number; gorda?: number }> = ({ x, y, z, t, col = COL.morado, s = 1, gorda = 1 }) => {
  const c = useCam();
  const [cx, cy0] = proy(c, x, y, z);
  const k = escala(c) * 0.32 * s;
  const cy = cy0 + Math.sin(t * 3 + x * 5) * k * 0.15;
  const b = Math.abs(Math.sin(t * 7 + y * 3));
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={k * 1.1 * gorda} ry={k * 0.85 * gorda} fill={col} stroke={tono(col, 0.6)} strokeWidth={2} />
      <ellipse cx={cx - k * 0.35} cy={cy - k * 0.35} rx={k * 0.32} ry={k * 0.18} fill={tono(col, 1.4)} opacity={0.7} />
      <circle cx={cx + k * 0.25} cy={cy - k * 0.15} r={k * 0.2} fill="#fff" /><circle cx={cx + k * 0.6} cy={cy - k * 0.15} r={k * 0.2} fill="#fff" />
      <circle cx={cx + k * 0.3} cy={cy - k * 0.12} r={k * 0.09} fill="#111" /><circle cx={cx + k * 0.65} cy={cy - k * 0.12} r={k * 0.09} fill="#111" />
      <ellipse cx={cx + k * 0.48} cy={cy + k * 0.3} rx={k * 0.25} ry={k * 0.05 + b * k * 0.18} fill="#3a0f1a" />
    </g>
  );
};

/** burbujas que suben en bucle dentro de una zona del mundo */
export const Burbujas: React.FC<{ x: number; y: number; z0: number; z1: number; ancho?: number; n?: number; t: number; col?: string }> = ({
  x, y, z0, z1, ancho = 1.5, n = 14, t, col = "#ffffff",
}) => {
  const c = useCam();
  const k = escala(c);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const v = 0.25 + rnd(i * 3.3) * 0.4;
        const fase = (t * v + rnd(i * 9.1)) % 1;
        const [bx, by] = proy(c, x + (rnd(i * 1.7) - 0.5) * ancho, y + (rnd(i * 5.3) - 0.5) * ancho, z0 + (z1 - z0) * fase);
        return <circle key={i} cx={bx + Math.sin(t * 4 + i) * 3} cy={by} r={k * (0.05 + rnd(i) * 0.06)} fill={col} opacity={0.85 * (1 - fase * 0.6)} stroke="#8fc8ea" strokeWidth={1} />;
      })}
    </g>
  );
};

/** granitos/partículas que caen (arena, sólidos) desde z0 hasta z1 */
export const Caen: React.FC<{ x: number; y: number; z0: number; z1: number; ancho?: number; n?: number; t: number; col?: string; v?: number }> = ({
  x, y, z0, z1, ancho = 1.5, n = 18, t, col = COL.arena, v = 0.35,
}) => {
  const c = useCam();
  const k = escala(c);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const fase = (t * v * (0.7 + rnd(i * 4.4) * 0.6) + rnd(i * 2.9)) % 1;
        const [bx, by] = proy(c, x + (rnd(i * 1.3) - 0.5) * ancho, y + (rnd(i * 6.1) - 0.5) * ancho, z0 - (z0 - z1) * fase);
        return <rect key={i} x={bx} y={by} width={k * 0.08} height={k * 0.08} fill={col} transform={`rotate(${i * 37} ${bx} ${by})`} />;
      })}
    </g>
  );
};

/** dibuja lo que pongas (en px, origen = el punto) en un punto del mundo, escalado con la cámara */
export const EnPunto: React.FC<{ x: number; y: number; z?: number; s?: number; children: React.ReactNode }> = ({ x, y, z = 0, s = 1, children }) => {
  const c = useCam();
  const [sx, sy] = proy(c, x, y, z);
  return <g transform={`translate(${sx} ${sy}) scale(${c.zoom * s})`}>{children}</g>;
};

export const Pol: React.FC<{ p: string; f: string; o?: number; s?: string; sw?: number }> = ({ p, f, o, s, sw }) => (
  <polygon points={p} fill={f} opacity={o} stroke={s} strokeWidth={sw} strokeLinejoin="round" />
);
