// Portada del episodio actual (si escenas.tsx exporta PORTADA):  node motor/portada.mjs [salida.jpg]  ->  1280x720
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { getCompositions, renderStill } from "@remotion/renderer";
import { empaquetar } from "./render.mjs";

const sale = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), "fotos", "portada.jpg"));
fs.mkdirSync(path.dirname(sale), { recursive: true });
const serveUrl = await empaquetar(), nav = process.env.NAVEGADOR || undefined;
const composition = (await getCompositions(serveUrl, { browserExecutable: nav })).find((c) => c.id === "Portada");
if (!composition) console.log("Este episodio no trae PORTADA.");
else { await renderStill({ composition, serveUrl, frame: 0, output: sale, imageFormat: "jpeg", jpegQuality: 93, scale: 2 / 3, browserExecutable: nav }); console.log(sale); }
