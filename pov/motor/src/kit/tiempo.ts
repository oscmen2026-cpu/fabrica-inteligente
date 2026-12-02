// Tiempos del episodio actual (src/ep.ts lo escribe el servidor). Todo en SEGUNDOS ABSOLUTOS del video.
import { G, T } from "../ep";
import { cl } from "./cabezon";

export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const TOTAL = T.total;
export const TOTAL_S = T.total / FPS;
export const ESC = T.escenas as { id: string; s: number; e: number; audio?: string }[];
export const GUION = G;
type Voz = { s: number; e: number; quien: string };
const VOZ = T.voz as Record<string, Voz>;
const LINEAS = Object.entries(VOZ).map(([id, v]) => ({ id, ...v })).sort((a, b) => a.s - b.s);

/** frase de voz por id ("s03b") → {s, e, quien} */
export const V = (id: string): Voz => {
  if (!VOZ[id]) throw new Error(`No existe la frase ${id}`);
  return VOZ[id];
};
/** escena por id ("s03") → {s, e} */
export const esc = (id: string) => {
  const e = ESC.find((x) => x.id === id);
  if (!e) throw new Error(`No existe la escena ${id}`);
  return e;
};
/** inicio de una frase («s03b») o de una escena («s03») */
export const S = (id: string) => (VOZ[id] ? VOZ[id].s : esc(id).s);

export const io = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
export const sale = (x: number) => 1 - (1 - x) ** 3;
/** progreso 0→1 entre los segundos a y b */
export const r = (t: number, a: number, b: number, f = io) => f(cl((t - a) / (b - a)));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** ¿habla alguien (o «quien») en el segundo t? */
export const habla = (t: number, quien?: string) => LINEAS.some((v) => t >= v.s && t < v.e && (!quien || v.quien === quien));
/** quién está hablando en t ("nar" si nadie) */
export const quienHabla = (t: number) => LINEAS.find((l) => t >= l.s - 0.2 && t <= l.e + 0.2)?.quien ?? "nar";
/** apertura de boca 0..1 mientras habla «quien» */
export const boca = (t: number, quien: string) =>
  habla(t, quien) ? cl(0.35 + 0.45 * Math.sin(t * 17) + 0.25 * Math.sin(t * 7.3)) : 0;

/** pseudoaleatorio estable 0..1 */
export const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
