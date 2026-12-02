// Tiempos del episodio actual (src/ep.ts lo escribe el servidor). Todo se mide en SEGUNDOS ABSOLUTOS del video.
import { G, T } from "../ep";
import type { Opcion } from "./ui";

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const TOTAL: number = T.total;
export const FIN = TOTAL / FPS;

export type Linea = { id: string; tipo?: string; txt: string; tts?: string; nivel?: number; grande?: boolean; nosub?: boolean; quien?: string };
export type Escena = { id: string; titulo?: string; decorado?: string; imagen?: string; lineas: Linea[] };
export type Guion = {
  titulo: string; dia: number; diasRestantes: number; nivelInicial: number; idioma?: string; personaje?: string;
  ganador?: Opcion; perdedor?: Opcion; opciones?: Opcion[]; frases?: { en: string; es: string }[]; escenas: Escena[];
};
export const GUION = G as unknown as Guion;
export const ESC = T.escenas as { id: string; s: number; e: number; audio?: string; a?: number }[];
type Voz = { s: number; e: number };
const VOZ = T.voz as Record<string, Voz>;
export const LINEAS: (Linea & Voz & { escena: string })[] = GUION.escenas.flatMap((e) =>
  e.lineas.filter((l) => VOZ[l.id]).map((l) => ({ ...l, ...VOZ[l.id], escena: e.id })));

/** frase de voz por id ("s03b") → {s, e} en segundos absolutos */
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
/** primera línea de un tipo (gancho, giro, repaso, votacion, cta, bucle…) */
export const tipo = (t: string) => LINEAS.find((l) => l.tipo === t);

/** ¿habla el narrador en el segundo t? */
export const habla = (t: number) => LINEAS.some((v) => t >= v.s - 0.05 && t < v.e + 0.1);

/** inicio del rebobinado del bucle (la frase «bucle»); el video vuelve al fotograma 0 al terminar */
export const BUCLE = tipo("bucle")?.s ?? Math.max(0, FIN - 2.6);
const B0 = BUCLE + 0.25, B1 = FIN + 1 / FPS;
/** tiempo que ve la escena: igual al real hasta el bucle; luego corre hacia atrás, rápido, hasta 0 */
export const tau = (t: number) => {
  if (t < B0) return t;
  const u = Math.min(1, (t - B0) / (B1 - B0));
  const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  return B0 * (1 - e);
};
export const rebobina = (t: number) => t >= BUCLE;
