// Fábrica en GitHub (idiomas): renderiza el episodio EPISODIO (ya subido en su rama) y deja out/video.mp4 y out/foto.jpg
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const id = String(process.env.EPISODIO || "").trim();
if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`Episodio inválido: «${id}»`);
const dir = path.join(RAIZ, "motor", "src", "episodios", id);
for (const f of ["guion.json", "tiempos.json", "escenas.tsx"]) {
  if (!fs.existsSync(path.join(dir, f))) throw new Error(`Falta ${f} del episodio ${id}`);
}

fs.writeFileSync(path.join(RAIZ, "motor", "src", "ep.ts"),
  `import T from "./episodios/${id}/tiempos.json";\nimport G from "./episodios/${id}/guion.json";\n\nexport { G, T };\n`);
fs.writeFileSync(path.join(RAIZ, "motor", "src", "actual.ts"), `export * from "./episodios/${id}/escenas";\n`);

const correr = (cmd, args) => {
  console.log(`> ${cmd} ${args.join(" ")}`);
  const r = spawnSync(cmd, args, { cwd: RAIZ, stdio: "inherit", shell: process.platform === "win32" });
  return r.status ?? 1;
};

if (correr("npx", ["tsc", "-p", "motor/tsconfig.json"]) !== 0) throw new Error("El código de las escenas tiene errores");

fs.mkdirSync(path.join(RAIZ, "out"), { recursive: true });
const bruto = path.join(RAIZ, "out", "bruto.mp4");
const final = path.join(RAIZ, "out", "video.mp4");
const { video, empaquetar } = await import("../motor/render.mjs");
const { renderStill, selectComposition } = await import("@remotion/renderer");
const serveUrl = await empaquetar();
let ultimo = -1;
await video(bruto, (p) => {
  const pct = Math.floor(p * 100);
  if (pct >= ultimo + 5) { ultimo = pct; console.log(`Renderizando ${pct}%`); }
}, serveUrl);

// portada para el mapa de 30 días (a mitad del video)
try {
  const comp = await selectComposition({ serveUrl, id: "Episodio" });
  await renderStill({ composition: comp, serveUrl, frame: Math.round(comp.durationInFrames * 0.6), output: path.join(RAIZ, "out", "foto.jpg"), imageFormat: "jpeg", scale: 1 / 3 });
} catch (e) { console.log(`Sin portada: ${e.message}`); }

const m = correr("npx", ["remotion", "ffmpeg", "-y", "-v", "error", "-i", bruto, "-c:v", "copy", "-af",
  "aresample=192000,loudnorm=I=-14:TP=-2,alimiter=limit=0.6:attack=1:release=60,volume=-3dB,aresample=48000", "-c:a", "aac", "-b:a", "192k", final]);
if (m !== 0) fs.copyFileSync(bruto, final);
fs.rmSync(bruto, { force: true });
console.log(`Listo: ${final}`);
