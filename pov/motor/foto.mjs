// Fotos de control del episodio actual:  node motor/foto.mjs 1.5 12 40.2   ->  motor/fotos/foto_NNNN.jpg (mitad de tamaño)
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { fotos } from "./render.mjs";

const carpeta = path.join(path.dirname(fileURLToPath(import.meta.url)), "fotos");
fs.mkdirSync(carpeta, { recursive: true });
const segs = process.argv.slice(2);
if (!segs.length) { console.log("Uso: node motor/foto.mjs <segundo> [segundo...]"); process.exit(1); }
for (const f of await fotos(segs, carpeta)) console.log(f);
