// MOTOR DE PLANOS (no lo edita Claude). Cada episodio declara una lista de PLANOS: qué escenario, qué actores
// y qué hay al frente, anclados a una frase de la voz. La cámara corta sola cada ~2.6 s alternando
// plano general / medio del que habla / primer plano / medio del otro, y se acerca un poco en cada toma.
import React from "react";
import { Cabezon, CabezonProps, Look } from "./cabezon";
import { S, TOTAL_S, boca, quienHabla } from "./tiempo";

/** un actor: q = id del personaje en el guion (los de relleno empiezan con «x») */
export type Actor = Partial<CabezonProps> & { q: string; look: Look; x: number };
export type Plano = {
  /** ancla: id de frase («s03b») o de escena («s03») donde empieza este plano */
  a: string;
  /** segundos de desfase sobre el ancla (puede ser negativo) */
  o?: number;
  /** escenario de fondo (mundo 1920×1080, piso en y≈930) */
  set?: (t: number) => React.ReactNode;
  /** actores; k = segundos desde que empezó el plano */
  act?: (t: number, k: number) => Actor[];
  /** cosas delante de los actores (mesa, carro, perro…) */
  frente?: (t: number, k: number) => React.ReactNode;
  /** pantalla completa en vez de set+actores (celular, libreta, llamada…) */
  full?: (t: number, k: number) => React.ReactNode;
  /** cámara fija [x, y, zoom] en vez de la automática */
  fijo?: [number, number, number];
};

type PlanoT = Plano & { ini: number };

export const ordenar = (planos: Plano[]): PlanoT[] =>
  planos.map((p) => ({ ...p, ini: S(p.a) + (p.o ?? 0) - 0.15 })).sort((a, b) => a.ini - b.ini);

const camara = (e: PlanoT, t: number, k: number, dur: number, actores: Actor[]): [number, number, number] => {
  if (e.fijo) return [e.fijo[0], e.fijo[1], e.fijo[2] * (1 + 0.03 * k)];
  const n = Math.max(1, Math.round(dur / 2.6));
  const j = Math.min(n - 1, Math.floor((k / dur) * n));
  const kk = k - (j * dur) / n;
  const focos = actores.filter((a) => !a.q.startsWith("x") || actores.length <= 2).map((a) => {
    const s = a.s ?? 1, A = a.look.alto ?? 1;
    const yPies = a.y ?? 930;
    return { q: a.q, x: a.x, y: yPies - (a.sentado ? 330 : 430 * A) * s };
  });
  if (!focos.length) return [960, 540, 1.02 + 0.02 * k];
  const iH = Math.max(0, focos.findIndex((f) => f.q === quienHabla(t)));
  const tipo = j % 4;
  const cx = focos.reduce((a, f) => a + f.x, 0) / focos.length;
  const cy = focos.reduce((a, f) => a + f.y, 0) / focos.length;
  const push = 1 + 0.035 * kk;
  if ((j === 0 && n > 1) || tipo === 0) return [cx, Math.min(560, cy + 120), 1.08 * push];
  const f = tipo === 3 && focos.length > 1 ? focos[(iH + 1) % focos.length] : focos[iH];
  if (tipo === 2) return [f.x, f.y + 30, 2.6 * push];
  return [f.x, f.y + 90, 1.8 * push];
};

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
  const [x, y, z] = camara(e, t, k, dur, act);
  return (
    <g transform={`translate(960 540) scale(${z}) translate(${-x} ${-y})`}>
      {e.set?.(t)}
      {act.map(({ q, ...a }) => <Cabezon key={q} t={t} y={930} {...a} />)}
      {e.frente?.(t, k)}
    </g>
  );
};
