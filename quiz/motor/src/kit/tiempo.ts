// Tiempos del episodio actual (src/ep.ts lo escribe el servidor). Todo se mide en SEGUNDOS ABSOLUTOS del video.
import { G, T } from "../ep";

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const TOTAL: number = T.total;
export const FIN = TOTAL / FPS;

export type Letra = "a" | "b" | "c";
/** una pregunta del quiz: p = la pregunta; a, b, c = las 3 respuestas; ok = la correcta; elige = la que dice el personaje; dato = curiosidad para la revelación */
export type Pregunta = { p: string; a: string; b: string; c: string; ok: Letra; elige: Letra; dato?: string; tema?: string };
/** q = índice (0, 1, 2…) de la pregunta a la que pertenece la línea (pregunta, opciones, cuenta, elige, revela, acierta, falla, dato) */
export type Linea = { id: string; tipo?: string; txt: string; tts?: string; q?: number; grande?: boolean; nosub?: boolean; quien?: string };
export type Escena = { id: string; titulo?: string; decorado?: string; imagen?: string; lineas: Linea[] };
export type Guion = {
  titulo: string; personaje?: string; lugar?: string; etapa: number; etapas: number; vidas: number;
  preguntas: Pregunta[]; escenas: Escena[];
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

// ---------- el quiz: preguntas, tramos y marcador ----------
export const PREGUNTAS: Pregunta[] = GUION.preguntas ?? [];
export const ETAPA = GUION.etapa ?? 1;
export const ETAPAS = GUION.etapas ?? 10;
export const VIDAS = GUION.vidas ?? 3;
type Tramo = { s: number; e: number };
/** momentos de la pregunta q (segundos absolutos): cuándo sale, cuándo se leen las opciones, la cuenta atrás, lo que elige el personaje, la revelación y el resultado */
export type TramoPregunta = { q: number; s: number; e: number; opciones?: Tramo; cuenta?: Tramo; elige?: Tramo; revela?: Tramo; resultado?: Tramo & { ok: boolean } };
const lin = (q: number, tp: string) => LINEAS.find((l) => l.q === q && l.tipo === tp);
export const TRAMOS: TramoPregunta[] = PREGUNTAS.map((_, q) => {
  const ls = LINEAS.filter((l) => l.q === q);
  if (!ls.length) return { q, s: 1e9, e: 1e9 };
  const res = lin(q, "acierta") ?? lin(q, "falla");
  const sig = LINEAS.find((l) => typeof l.q === "number" && l.q > q && l.tipo === "pregunta");
  const ultima = ls[ls.length - 1];
  return {
    q, s: ls[0].s, e: Math.min(sig ? sig.s - 0.05 : 1e9, ultima.e + 0.35),
    opciones: lin(q, "opciones"), cuenta: lin(q, "cuenta"), elige: lin(q, "elige"), revela: lin(q, "revela"),
    resultado: res ? { s: res.s, e: res.e, ok: res.tipo === "acierta" } : undefined,
  };
});
/** la pregunta que está en pantalla en el segundo t (o undefined) */
export const preguntaEn = (t: number) => TRAMOS.find((x) => t >= x.s && t < x.e);
/** puertas abiertas y vidas que quedan en el segundo t (cambian al empezar cada línea «acierta» o «falla») */
export const marcadorEn = (t: number) => {
  let abiertas = 0, vidas = VIDAS, ultimo: { t: number; ok: boolean } | undefined;
  for (const l of LINEAS) {
    if (l.s > t) break;
    if (l.tipo === "acierta") { abiertas++; ultimo = { t: l.s, ok: true }; }
    if (l.tipo === "falla") { vidas = Math.max(0, vidas - 1); ultimo = { t: l.s, ok: false }; }
  }
  return { abiertas, vidas, ultimo };
};
