// Demo mínima del formato POV: muestra set + actores + frente, caminar, gestos, perro y una pantalla completa.
import React from "react";
import { Carro, Celular, Colonia, G, Perro, S, Taller, camina, type Look, type Plano } from "../../kit";
import type { Ambiente, Musica, Sfx } from "../../Video";

const P = "#F2E4CC";
const TU: Look = { flaco: true, piel: P, pelo: "gorra", colGorra: "#D9412E", camisa: "#2F5E9E", pantalon: "#2E3440", bigote: "#2B1E16" };
const JEFE: Look = { flaco: true, piel: "#F0DCC4", pelo: "raya", colPelo: "#1E1A18", camisa: "#3A4660", corbata: "#C0392B", pantalon: "#23293A", lentes: true, panza: 1.2 };

export const PLANOS: Plano[] = [
  { a: "s01a", set: (t) => <Colonia t={t} hora="tarde" />,
    act: (t) => [
      { q: "tu", look: TU, x: 760, y: 940, emo: "orgullo", yaw: 0.4, ...G.cintura },
      { q: "jefe", look: JEFE, y: 940, ...camina(t, S("s01a") + 0.5, S("s01a") + 4, 1900, 1150), emo: "sorpresa", yaw: -0.3 }],
    frente: (t) => <g><Carro x={300} y={960} col="#D9412E" letrero t={t} /><Perro x={980} y={950} t={t} /></g> },
  { a: "s01b", set: (t) => <Taller t={t} />,
    act: (t) => [
      { q: "jefe", look: JEFE, x: 1100, y: 940, flip: true, emo: "preocupado", yaw: 0.3, ...G.habla(t) },
      { q: "tu", look: TU, x: 760, y: 940, emo: "feliz", yaw: 0.4 }] },
  { a: "s02", full: (t, k) => <Celular k={k} titulo="Jefe" manga="#2F5E9E" msgs={[{ txt: "¿Tienes tiempo mañana?\nSe me descompuso el carro." }]} /> },
];
export const AMBIENTE: Record<string, Ambiente> = { s01: "exterior", s02: "interior" };
export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [{ s: "notificacion", t: S("s02") + 0.4 }];
export const MUSICA: Musica[] = [{ desde: 0, hasta: 14, animo: "alegre" }];
