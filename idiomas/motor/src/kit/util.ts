// Paleta, fuentes y utilidades de animación (deterministas) del estilo Toño.
export const C = {
  wall: "#28334E", wallStripe: "#303C59", floor: "#59402E", floorLine: "#4A3426",
  ink: "#201C21", skin: "#D9A877", skinShade: "#C08D5E", shirt: "#F28C28", shirtStain: "#D9741A",
  pants: "#3E5A8C", shoe: "#5A3A22", yellow: "#FFE32E", red: "#F04452", pink: "#EE5790",
  blue: "#389AE4", green: "#3ABD6C", white: "#FFFDF7", purple: "#8E5BD6",
  tile: "#BFE3DA", tileLine: "#9CCFC4", robe: "#8CC8EC", frost: "#DDF1F6", smell: "#7BC943",
  brick: "#B5523B", brickLine: "#8E3B2A", wood: "#8A5A32", woodDark: "#5E3A1E", apron: "#2E8B57", sky: "#7CC8F2",
};
export const FONT_BIG = "TnAnton, Impact, sans-serif";
export const FONT_TEXT = "TnInter, Arial, sans-serif";

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** curva suave de entrada y salida */
export const io = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** curva que frena al final */
export const outC = (t: number) => 1 - Math.pow(1 - t, 3);
/** progreso 0..1 entre los segundos a y b */
export const k = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const backOut = (t: number) => { const c1 = 1.9, c3 = c1 + 1; const u = t - 1; return t <= 0 ? 0 : t >= 1 ? 1 : 1 + c3 * u * u * u + c1 * u * u; };
/** aparición con rebote que empieza en el segundo a */
export const pop = (t: number, a: number, d = 0.28) => backOut(k(t, a, a + d));
/** generador pseudoaleatorio estable: const R = rnd(7); R() → 0..1 */
export const rnd = (seed: number) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
