// Renderiza las pegatinas PNG transparentes del panel:  node motor/stickers.mjs
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderStill, selectComposition } from "@remotion/renderer";
import { empaquetar } from "./render.mjs";
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SALIDA = path.join(AQUI, "..", "panel", "img");
const LISTA = ["saluda", "celebra", "confundido", "piensa", "corre", "vaso", "gafas", "mareado", "grita", "avion", "maleta",
  "tarjeta-aeropuerto", "tarjeta-taxi", "tarjeta-entrevista", "tarjeta-comida", "tarjeta-hotel", "sello", "sello-ok",
  "dice-hello", "dice-excuse", "dice-window", "dice-business", "dice-que",
  ...["comida", "saludar", "aeropuerto", "entrevista", "taxi", "hotel", "compras", "medico", "telefono", "cita", "banco", "fiesta", "restaurante", "metro", "policia", "otro"].map((i) => `icono-${i}`)];
const SOLO = process.argv.slice(2);
const serveUrl = await empaquetar();
for (const cual of SOLO.length ? SOLO : LISTA) {
  const comp = await selectComposition({ serveUrl, id: "Sticker", inputProps: { cual } });
  await renderStill({ composition: comp, serveUrl, frame: 0, output: path.join(SALIDA, `stk-${cual}.png`), imageFormat: "png", inputProps: { cual }, scale: 0.5 });
  console.log("✓", cual);
}
