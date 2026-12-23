// Personaje de la Fábrica de Piezas con cuerpo que actúa: brazos y piernas con codos y rodillas, cara que cambia y boca que habla.
import React from "react";
const O = "#1E1B2E";
export type FichaF = { piel: string; manga: string; corta: boolean; pierna: string; atras: string; cabeza: string; caras: Record<string, [string, string]>; cerrados: string; habla: string[]; frente: string; gorro: string; torso: string; falda: string; alto: number };
/** ángulos en grados: 0 = hacia abajo, positivo = hacia adelante (derecha) */
type Pos = { bd: [number, number]; bi: [number, number]; pd: [number, number]; pi: [number, number]; inc: number; cab: number; dy: number; dx: number; rot: number };
const o = (t: number, v: number, f = 0) => Math.sin((t * v + f) * Math.PI * 2), c01 = (x: number) => Math.max(0, Math.min(1, x)), io = (x: number) => { const p = c01(x); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
export const GESTOS = ["normal", "camina", "corre", "salta", "senala", "arriba", "asombro", "cruzados", "piensa", "cae", "llora", "empuja", "carga", "enojo", "miedo", "baila", "saluda", "rie", "busca", "duerme", "entrega", "recibe", "vela", "abraza"];
export function postura(g: string, t: number, i: number, habla: number): Pos {
  const f = i * 0.23, a = o(t, 0.5, f), N: Pos = { bd: [14 + a * 4 + habla * 26, 22 + habla * 50], bi: [-14 - a * 4, -16 - habla * 26], pd: [5, 0], pi: [-5, 0], inc: 0, cab: a * 2 + habla * 3, dy: Math.abs(o(t, 0.5, f)) * 4, dx: 0, rot: 0 };
  switch (g) {
    case "camina": { const w = o(t, 1.1, f); return { ...N, bd: [-w * 34, 24], bi: [w * 34, 24], pd: [w * 30, -Math.max(0, -w) * 40], pi: [-w * 30, -Math.max(0, w) * 40], inc: 4, dy: Math.abs(o(t, 1.1, f + 0.25)) * 14 }; }
    case "corre": { const w = o(t, 2.1, f); return { ...N, bd: [-w * 66, 86], bi: [w * 66, 86], pd: [w * 56, -30 - Math.max(0, -w) * 66], pi: [-w * 56, -30 - Math.max(0, w) * 66], inc: 14, cab: -6, dy: Math.abs(o(t, 2.1, f + 0.25)) * 40 }; }
    case "salta": { const h = Math.abs(o(t, 0.95, f)); return { ...N, bd: [150 + h * 18, 14], bi: [-150 - h * 18, -14], pd: [10 + h * 22, -h * 60], pi: [-10 - h * 22, h * 30], dy: h * 120 }; }
    case "senala": return { ...N, bd: [98 + o(t, 1.6, f) * 6, 0], bi: [-24, 60], inc: 5, cab: 4 };
    case "arriba": return { ...N, bd: [158 + o(t, 1.7, f) * 12, 12], bi: [-158 + o(t, 1.7, f + 0.4) * 12, -12], dy: Math.abs(o(t, 1.5, f)) * 34, cab: -5 };
    case "asombro": return { ...N, bd: [128, 116], bi: [-128, -116], cab: o(t, 7) * 1.5, inc: -4, dx: o(t, 9, f) * 3 };
    case "cruzados": return { ...N, bd: [28, -118], bi: [-28, 118], cab: -4 + o(t, 0.4) * 5 };
    case "piensa": return { ...N, bd: [42, 142], bi: [-10, 92], cab: 8 + o(t, 0.4, f) * 4, inc: 3 };
    case "cae": { const p = io((t - 0.35) / 0.55), r = Math.max(0, 1 - Math.abs(t - 0.95) / 0.16) * 26; return { ...N, bd: [60 + p * 90, 20], bi: [-60 - p * 80, -20], pd: [10 + p * 52, -30 * p], pi: [-10 + p * 26, 0], rot: -86 * p, dy: r + p * 74, dx: -p * 90, cab: p * 8 }; }
    case "llora": return { ...N, bd: [70, 128], bi: [-70, -128], inc: 10, cab: 14 + o(t, 2.4) * 3, dy: Math.abs(o(t, 2.4)) * 6 };
    case "empuja": { const w = o(t, 0.9, f); return { ...N, bd: [82, 10], bi: [74, 10], inc: 22, pd: [34 + w * 8, -26], pi: [-34 + w * 8, -10], cab: -8, dx: w * 10, dy: -10 }; }
    case "carga": return { ...N, bd: [46, 52], bi: [-30, 96], inc: -7, dy: 0, dx: o(t, 1.4, f) * 5 };
    case "enojo": { const w = Math.abs(o(t, 2.2, f)); return { ...N, bd: [120 + w * 26, 50], bi: [-26, 64], pi: [-6, 0], pd: [10 + w * 18, -w * 40], inc: 8, cab: o(t, 4.4) * 4 }; }
    case "miedo": return { ...N, bd: [40, 128], bi: [-40, -128], inc: 9, pd: [18, -34], pi: [6, -30], dy: -26, dx: o(t, 11, f) * 6, cab: 6 };
    case "baila": { const w = o(t, 1.1, f); return { ...N, bd: [90 + w * 62, 44 * w], bi: [-90 + w * 62, 44 * w], pd: [12 + w * 14, -Math.max(0, w) * 40], pi: [-12 + w * 14, Math.min(0, w) * 40], inc: w * 9, cab: -w * 10, dy: Math.abs(w) * 26 }; }
    case "saluda": return { ...N, bd: [150, 20 + o(t, 2, f) * 34], cab: 5 };
    case "rie": return { ...N, bd: [36, 104], bi: [-36, -104], inc: -8 + o(t, 3) * 4, cab: -10, dy: Math.abs(o(t, 3)) * 16 };
    case "busca": return { ...N, bd: [112, 104], bi: [-18, -12], inc: 9, cab: o(t, 0.55, f) * 18, dx: o(t, 0.3, f) * 30 };
    case "duerme": return { ...N, bd: [10, 0], bi: [-10, 0], cab: 22 + o(t, 0.35) * 4, inc: 6 };
    case "entrega": case "recibe": case "vela": { const p = g === "vela" ? 1 : io((t - 0.4) / 0.5); return { ...N, bd: [16 + p * 58, 18 + p * 8], bi: [-14, -14], inc: 5 * p }; }
    case "abraza": return { ...N, bd: [74, 40], bi: [62, 40], inc: 8, cab: 8 };
    default: return N;
  }
}
const pt = (x: number, y: number, l: number, ang: number): [number, number] => [x + Math.sin((ang * Math.PI) / 180) * l, y + Math.cos((ang * Math.PI) / 180) * l];
const Hueso: React.FC<{ d: string; w: number; c: string }> = ({ d, w, c }) => <><path d={d} fill="none" stroke={O} strokeWidth={w + 17} strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></>;
const H: React.FC<{ h: string }> = ({ h }) => <g dangerouslySetInnerHTML={{ __html: h }} />;
/** pies en (x, y); mide unos 960 de alto con s = 1 */
export const Actor: React.FC<{ f: FichaF; x: number; y: number; s?: number; t: number; i?: number; g?: string; cara?: string; habla?: number; flip?: boolean; mano?: React.ReactNode }> = ({ f, x, y, s = 1, t, i = 0, g = "normal", cara = "normal", habla = 0, flip, mano }) => {
  const P = postura(g, t, i, habla), hip = -300, hom = -565, LB = 118, LP = 148, A = 1.34, cz = 1.5, [ojos, boca] = f.caras[cara] || f.caras.normal, parp = (t * 0.29 + i * 0.37) % 1 > 0.96 || g === "duerme", hb = habla > 0.14 && cara !== "grito" ? f.habla[habla > 0.5 ? 1 : 0] : "";
  const pierna = (l: number, [a, b]: [number, number]) => { const r = pt(l * 40, hip, LP, a), q = pt(r[0], r[1], LP - 14, a + b); return <g key={l}><Hueso d={`M ${l * 40} ${hip} L ${r[0]} ${r[1]} L ${q[0]} ${q[1]}`} w={44} c={f.pierna} /><g transform={`translate(${q[0]} ${q[1]}) rotate(${-(a + b) * 0.6})`}><path d="M -26 8 Q -30 -26 2 -26 Q 34 -22 54 6 Q 54 18 44 18 L -20 18 Q -28 16 -26 8 Z" fill="#3A2A36" stroke={O} strokeWidth={8} strokeLinejoin="round" /></g></g>; };
  const brazo = (l: number, [a, b]: [number, number], con?: React.ReactNode) => { const hx = l * 84, hy = hom + 44, r = pt(hx, hy, LB, a), q = pt(r[0], r[1], LB - 6, a + b); return <g key={`b${l}`}><Hueso d={`M ${hx} ${hy} L ${r[0]} ${r[1]} L ${q[0]} ${q[1]}`} w={f.corta ? 30 : 38} c={f.corta ? f.piel : f.manga} />{f.corta && <Hueso d={`M ${hx} ${hy} L ${hx + (r[0] - hx) * 0.55} ${hy + (r[1] - hy) * 0.55}`} w={42} c={f.manga === f.piel ? f.piel : f.manga} />}{con && <g transform={`translate(${q[0]} ${q[1]})`}>{con}</g>}<circle cx={q[0]} cy={q[1]} r={27} fill={f.piel} stroke={O} strokeWidth={8.500} />{g === "senala" && l > 0 && <path d={`M ${q[0] + 14} ${q[1] - 4} L ${q[0] + 56} ${q[1] - 10}`} stroke={O} strokeWidth={29} strokeLinecap="round" />}{g === "senala" && l > 0 && <path d={`M ${q[0] + 14} ${q[1] - 4} L ${q[0] + 56} ${q[1] - 10}`} stroke={f.piel} strokeWidth={13} strokeLinecap="round" />}</g>; };
  const k = s * f.alto, detras = /cruzados|abraza|carga|empuja/.test(g) ? false : true;
  return <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`}>
    <ellipse cx={P.dx} cy={8} rx={118 - Math.min(60, P.dy * 0.4)} ry={17} fill="#000" opacity={0.2} />
    <g transform={`translate(${P.dx} ${-P.dy}) rotate(${P.rot} 0 -40)`}>
      {pierna(-1, P.pi)}{pierna(1, P.pd)}
      <g transform={`rotate(${P.inc} 0 ${hip})`}>
        {detras && brazo(-1, P.bi)}
        {f.falda && <g transform={`translate(0 ${hip - 54}) scale(1.12) translate(-150 -60)`}><H h={f.falda} /></g>}
        <rect x={-26} y={hom - 34} width={52} height={70} fill={f.piel} stroke={O} strokeWidth={9} />
        <g transform={`translate(0 ${hom}) scale(${A}) translate(-150 -56)`}><H h={f.torso} /></g>
        <g transform={`translate(0 ${hom - 6}) rotate(${P.cab}) scale(${cz}) translate(-150 -240)`}><H h={f.atras} /><H h={f.cabeza} /><H h={hb || boca} /><H h={parp && !/sorpresa|grito|miedo/.test(cara) ? f.cerrados : ojos} /><H h={f.frente} />{f.gorro && <g transform="translate(0 -84)"><H h={f.gorro} /></g>}
          {(g === "llora" || cara === "triste" && g !== "normal") && [104, 196].map((q) => <path key={q} d={`M ${q} ${182 + ((t * 70) % 46)} q -9 16 0 22 q 9 -6 0 -22 Z`} fill="#6CC6FF" stroke={O} strokeWidth={3} />)}
          {g === "enojo" && [0, 1].map((q) => <circle key={q} cx={150 + (q ? 118 : -118)} cy={90 - ((t * 60 + q * 20) % 50)} r={12} fill="#FFFFFF" stroke={O} strokeWidth={4} opacity={0.85} />)}
          {/miedo|asombro/.test(g) && [0, 1].map((q) => <path key={q} d={`M ${246 + q * 22} ${96 + ((t * 80 + q * 30) % 60)} q -9 16 0 24 q 9 -8 0 -24 Z`} fill="#6CC6FF" stroke={O} strokeWidth={3} />)}
        </g>
        {!detras && brazo(-1, P.bi)}{brazo(1, P.bd, mano)}
      </g>
    </g>
    {g === "duerme" && [0, 1, 2].map((q) => { const v = (t * 0.5 + q / 3) % 1; return <text key={q} x={110 + v * 90} y={-900 - v * 160} fontSize={50 + v * 50} fontFamily="TnInter, sans-serif" fontWeight={900} fill="#FFFFFF" stroke={O} strokeWidth={10} paintOrder="stroke" opacity={1 - v}>Z</text>; })}
  </g>;
};
