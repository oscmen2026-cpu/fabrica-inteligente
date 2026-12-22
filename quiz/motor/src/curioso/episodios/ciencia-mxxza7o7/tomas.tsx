// LO ESCRIBE EL SERVIDOR: junta las 8 preguntas, cada una dibujada en su archivo p<n>.tsx.
import React from "react";
import * as P1 from "./p1";
import * as P2 from "./p2";
import * as P3 from "./p3";
import * as P4 from "./p4";
import * as P5 from "./p5";
import * as P6 from "./p6";
import * as P7 from "./p7";
import * as P8 from "./p8";
type T = React.FC<{ t: number; d: number }>;
export const TOMAS: T[][] = [P1.TOMAS, P2.TOMAS, P3.TOMAS, P4.TOMAS, P5.TOMAS, P6.TOMAS, P7.TOMAS, P8.TOMAS] as T[][];
export const SFX: { s: string; q: number; toma: number; t: number; v?: number }[] = [...(P1.SFX || []).map((x) => ({ ...x, q: 0 })), ...(P2.SFX || []).map((x) => ({ ...x, q: 1 })), ...(P3.SFX || []).map((x) => ({ ...x, q: 2 })), ...(P4.SFX || []).map((x) => ({ ...x, q: 3 })), ...(P5.SFX || []).map((x) => ({ ...x, q: 4 })), ...(P6.SFX || []).map((x) => ({ ...x, q: 5 })), ...(P7.SFX || []).map((x) => ({ ...x, q: 6 })), ...(P8.SFX || []).map((x) => ({ ...x, q: 7 }))];
