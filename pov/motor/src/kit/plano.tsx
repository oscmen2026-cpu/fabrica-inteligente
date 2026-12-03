// MOTOR DE PLANOS (no lo edita Claude). Cada episodio declara una lista de PLANOS: qué escenario, qué actores
// y qué hay al frente, anclados a una frase de la voz. La cámara corta sola cada ~2.6 s alternando
// plano general / medio del que habla / primer plano / medio del otro, y se acerca un poco en cada toma.
// La cámara nunca se sale del mundo 1920×1080 y, si el plano tiene `ver`, esa zona siempre sale entera.
import React from "react";
import { Cabezon, CabezonProps, Look, TINTA } from "./cabezon";
import { S, TOTAL_S, boca, quienHabla } from "./tiempo";

/** un actor: q = id del personaje en el guion (los de relleno empiezan con «x»).
 *  Si está `sentado`, el motor le pone un banco debajo; `silla: false` si el escenario ya trae su silla. */
export type Actor = Partial<CabezonProps> & { q: string; look: Look; x: number; silla?: boolean };
export type Plano = {
  /** ancla: id de frase («s03b») o de escena («s03») donde empieza este plano */
  a: string;
  /** segundos de desfase sobre el ancla (puede ser negativo) */
  o?: number;
  /** escenario de fondo (mundo 1920×1080, piso en y≈930) */
  set?: (t: number) => React.ReactNode;
  /** actores; k = segundos desde que empezó el plano */
  act?: (t: number, k: number) => Actor[];
  /** cosas delante de los actores (mesa, computadora, carro, perro…) */
  frente?: (t: number, k: number) => React.ReactNode;
  /** pantalla completa en vez de set+actores (celular, libreta, llamada…) */
  full?: (t: number, k: number) => React.ReactNode;
  /** cámara fija [x, y, zoom] en vez de la automática */
  fijo?: [number, number, number];
  /** zona [x, y, ancho, alto] que SIEMPRE debe verse entera (pizarrón con cifras, letrero, computadora, objeto clave):
   *  la cámara automática sigue cortando, pero no se acerca tanto como para cortarla */
  ver?: [number, number, number, number];
};

type PlanoT = Plano & { ini: number };

export const ordenar = (planos: Plano[]): PlanoT[] =>
  planos.map((p) => ({ ...p, ini: S(p.a) + (p.o ?? 0) - 0.15 })).sort((a, b) => a.ini - b.ini);

const clamp = (v: number, a: number, b: number) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)));

/** ajusta la toma: deja entera la zona `ver` y no deja ver fuera del mundo */
const encuadrar = ([x, y, z]: [number, number, number], ver?: [number, number, number, number]): [number, number, number] => {
  if (ver) {
    // la zona `ver` y la cara que la cámara quería enfocar salen las dos enteras
    const [vx, vy, vw, vh] = ver, m = 50, c = 230;
    const x0 = Math.min(vx, x - c), x1 = Math.max(vx + vw, x + c), y0 = Math.min(vy, y - c), y1 = Math.max(vy + vh, y + c);
    z = Math.min(z, 1920 / (x1 - x0 + 2 * m), 1080 / (y1 - y0 + 2 * m));
    x = clamp(x, x1 + m - 960 / z, x0 - m + 960 / z);
    y = clamp(y, y1 + m - 540 / z, y0 - m + 540 / z);
  }
  if (z >= 1) {
    x = clamp(x, 960 / z, 1920 - 960 / z);
    y = clamp(y, 540 / z, 1080 - 540 / z);
  }
  return [x, y, z];
};

const camara = (e: PlanoT, t: number, k: number, dur: number, actores: Actor[]): [number, number, number] => {
  if (e.fijo) return [e.fijo[0], e.fijo[1], e.fijo[2] * (1 + 0.03 * k)];
  const n = Math.max(1, Math.round(dur / 2.6));
  const j = Math.min(n - 1, Math.floor((k / dur) * n));
  const kk = k - (j * dur) / n;
  const focos = actores.filter((a) => !a.q.startsWith("x") || actores.length <= 2).map((a) => {
    const s = a.s ?? 1, A = a.look.alto ?? 1;
    const yPies = a.y ?? 930;
    return { q: a.q, x: a.x, y: yPies - (a.sentado ? 330 : 430 * A) * s, sentado: !!a.sentado, dir: a.flip ? -1 : 1 };
  });
  if (!focos.length) return [960, 540, 1.02 + 0.02 * k];
  const iH = Math.max(0, focos.findIndex((f) => f.q === quienHabla(t)));
  const tipo = j % 4;
  const cx = focos.reduce((a, f) => a + f.x, 0) / focos.length;
  const cy = focos.reduce((a, f) => a + f.y, 0) / focos.length;
  const push = 1 + 0.035 * kk;
  if ((j === 0 && n > 1) || tipo === 0) return [cx, Math.min(560, cy + 120), 1.08 * push];
  const f = tipo === 3 && focos.length > 1 ? focos[(iH + 1) % focos.length] : focos[iH];
  // sentado: la toma baja y se corre hacia donde mira, para que se vean las manos y lo que tiene enfrente (computadora, plato, máquina)
  if (tipo === 2) return f.sentado ? [f.x + 70 * f.dir, f.y + 110, 2.1 * push] : [f.x, f.y + 30, 2.6 * push];
  return f.sentado ? [f.x + 110 * f.dir, f.y + 160, 1.6 * push] : [f.x, f.y + 90, 1.8 * push];
};

/** banco con respaldo que el motor pone debajo de cada actor sentado (pies en x, y) */
const Banco: React.FC<{ x: number; y: number; s: number; flip: boolean }> = ({ x, y, s, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${s * (flip ? -1 : 1)} ${s})`}>
    <path d="M -64 -78 L -70 0 M 34 -78 L 40 0" stroke={TINTA} strokeWidth={11} strokeLinecap="round" />
    <path d="M -64 -78 L -70 0 M 34 -78 L 40 0" stroke="#8A5A2E" strokeWidth={5} strokeLinecap="round" />
    <rect x={-92} y={-250} width={20} height={176} rx={8} fill="#B8783A" stroke={TINTA} strokeWidth={5} />
    <rect x={-84} y={-96} width={140} height={24} rx={9} fill="#C98A48" stroke={TINTA} strokeWidth={5} />
  </g>
);

/** dibuja el plano que toca en el segundo t */
export const Cuadro: React.FC<{ planos: PlanoT[]; t: number }> = ({ planos, t }) => {
  if (!planos.length) return null;
  let i = 0;
  while (i + 1 < planos.length && planos[i + 1].ini <= t) i++;
  const e = planos[i];
  const k = Math.max(0, t - e.ini);
  const dur = Math.max(0.5, (planos[i + 1]?.ini ?? TOTAL_S) - e.ini);
  if (e.full) return <>{e.full(t, k)}</>;
  const act = (e.act?.(t, k) ?? []).map((a) => ({ ...a, boca: a.boca ?? boca(t, a.q) }));
  const [x, y, z] = encuadrar(camara(e, t, k, dur, act), e.ver);
  return (
    <g transform={`translate(960 540) scale(${z}) translate(${-x} ${-y})`}>
      {e.set?.(t)}
      {act.map(({ q, silla, ...a }) => (
        <g key={q}>
          {a.sentado && silla !== false && <Banco x={a.x} y={a.y ?? 930} s={a.s ?? 1} flip={!!a.flip} />}
          <Cabezon t={t} y={930} {...a} />
        </g>
      ))}
      {e.frente?.(t, k)}
    </g>
  );
};
