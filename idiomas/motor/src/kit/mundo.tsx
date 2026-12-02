// Cámara y lienzo del mundo (1080×1920). Una escena devuelve <Mundo cam={…}> con el decorado y Toño,
// y encima (fuera del Mundo) bocadillos y tarjetas en coordenadas de pantalla.
import React from "react";
import { io, k, lerp, outC } from "./util";

export type Cam = { cx: number; cy: number; z: number };
/** plano general: todo el lienzo 1080×1920 */
export const GENERAL: Cam = { cx: 540, cy: 960, z: 1 };

/** cámara por claves: [{ t, cx, cy, z }, …] con transición suave entre claves (ordenadas por t) */
export const camara = (t: number, claves: ({ t: number } & Cam)[]): Cam => {
  if (!claves.length) return GENERAL;
  if (t <= claves[0].t) return claves[0];
  for (let i = 1; i < claves.length; i++) {
    const a = claves[i - 1], b = claves[i];
    if (t < b.t) { const u = io(k(t, a.t, b.t)); return { cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u), z: lerp(a.z, b.z, u) }; }
  }
  return claves[claves.length - 1];
};
/** pequeño «golpe» de zoom en cada corte (segundos de corte) */
export const golpeZoom = (c: Cam, t: number, cortes: number[], f = 0.06): Cam => {
  let z = c.z;
  for (const cut of cortes) if (t >= cut && t < cut + 0.25) z *= 1 + f * (1 - outC(k(t, cut, cut + 0.25)));
  return { ...c, z };
};
/** sacudida de cámara tras cada golpe */
export const sacude = (c: Cam, t: number, golpes: number[], fuerza = 18): Cam => {
  let { cx, cy } = c;
  for (const g of golpes) { const d = t - g; if (d >= 0 && d < 0.4) { cx += Math.sin(d * 90) * fuerza * (1 - d / 0.4); cy += Math.cos(d * 70) * fuerza * 0.8 * (1 - d / 0.4); } }
  return { ...c, cx, cy };
};
/** punto del mundo → punto de pantalla (para poner bocadillos sobre cabezas) */
export const scr = (c: Cam, x: number, y: number): [number, number] => [540 + (x - c.cx) * c.z, 960 + (y - c.cy) * c.z];

export const Mundo: React.FC<{ cam: Cam; fondo?: string; children?: React.ReactNode }> = ({ cam, fondo = "#E6EAF0", children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, background: fondo }}>
    <g transform={`translate(540 960) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>{children}</g>
  </svg>
);
/** mezcla de dos cámaras (u de 0 a 1) */
export const mv = (a: Cam, b: Cam, u: number): Cam => ({ cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u), z: lerp(a.z, b.z, u) });
