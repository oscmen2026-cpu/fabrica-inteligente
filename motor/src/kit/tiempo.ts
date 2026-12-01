// Tiempos del episodio actual (src/ep.ts lo escribe el servidor) + utilidades de animación deterministas.
// Todo se mide en SEGUNDOS ABSOLUTOS del video.
import { G, T } from "../ep";

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const TOTAL = T.total;
export const ESC = T.escenas as { id: string; s: number; e: number; audio?: string }[];
export const GUION = G;
type Voz = { s: number; e: number; quien: string };
const VOZ = T.voz as Record<string, Voz>;

/** frase de voz por id ("s03b") → {s, e, quien} en segundos absolutos */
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

export const cl = (x: number) => Math.min(1, Math.max(0, x));
export const io = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
export const sale = (x: number) => 1 - (1 - x) ** 3;
export const lin = (x: number) => x;
/** progreso 0→1 entre los segundos a y b con curva f */
export const r = (t: number, a: number, b: number, f = io) => f(cl((t - a) / (b - a)));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** ¿habla alguien (o «quien») en el segundo t? */
export const habla = (t: number, quien?: string) =>
  Object.values(VOZ).some((v) => t >= v.s && t < v.e && (!quien || v.quien === quien));

/** apertura de boca 0..1 mientras habla «quien» */
export const boca = (t: number, quien: string) =>
  habla(t, quien) ? 0.35 + 0.65 * Math.abs(Math.sin(t * 17) * Math.sin(t * 6.3 + 1)) : 0;

/** sacudida [x, y] que decae tras cada golpe */
export const sacude = (t: number, golpes: number[], fuerza = 14) => {
  let x = 0, y = 0;
  for (const g of golpes) {
    const d = t - g;
    if (d >= 0 && d < 0.4) {
      const k = fuerza * (1 - d / 0.4) ** 2;
      x += k * Math.sin(d * 90);
      y += k * Math.cos(d * 70);
    }
  }
  return [x, y];
};

/** pseudoaleatorio estable 0..1 */
export const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** parpadeo natural (1 abierto, 0 cerrado) */
export const parpado = (t: number, fase = 0) => {
  const c = (t + fase) % 3.7;
  return c < 0.12 ? Math.abs(c - 0.06) / 0.06 : 1;
};
