// Fábrica en GitHub del quiz de KUK ART (composición «Curioso»). EPISODIO = <id> (rama ep-<id>).
// La rama trae quiz/curioso/<id>.json (las props del video), las voces en quiz/motor/public/curioso/<id>/
// y las tomas en quiz/motor/src/curioso/episodios/<id>/tomas.tsx (actual.ts ya apunta ahí).
//   MODO=revisar → revisa el código y decide en cuántas máquinas se reparte (hasta 12, ~7 s de video cada una)
//   MODO=parte   → PARTE=audio solo el sonido; PARTE=0..N-1 su tramo de imagen
//   MODO=unir    → junta todo y deja out/video.mp4 y out/foto.jpg
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(RAIZ, "out");
const MODO = process.env.MODO || "revisar";
const MAQUINAS = 12, SEG_POR_MAQUINA = 7;
const ep = String(process.env.EPISODIO || "").trim();
if (!/^[a-z0-9-]{3,80}$/.test(ep)) throw new Error(`Episodio inválido: «${ep}»`);
const inputProps = JSON.parse(fs.readFileSync(path.join(RAIZ, "curioso", `${ep}.json`), "utf8"));
fs.mkdirSync(OUT, { recursive: true });

const correr = (cmd, args) => {
  console.log(`> ${cmd} ${args.join(" ")}`);
  return spawnSync(cmd, args, { cwd: RAIZ, stdio: "inherit" }).status ?? 1;
};
const progreso = (nombre) => { let ult = -1; return ({ progress }) => { const p = Math.floor(progress * 100); if (p >= ult + 10) { ult = p; console.log(`${nombre} ${p}%`); } }; };

async function preparar() {
  const { empaquetar } = await import("../motor/render.mjs");
  const { selectComposition } = await import("@remotion/renderer");
  const serveUrl = await empaquetar();
  const comp = await selectComposition({ serveUrl, id: "Curioso", inputProps, timeoutInMilliseconds: 240000 });
  return { serveUrl, comp };
}

if (MODO === "revisar") {
  if (correr("npx", ["tsc", "-p", "motor/tsconfig.json"]) !== 0) throw new Error("El código tiene errores");
  const { comp } = await preparar();
  const seg = comp.durationInFrames / comp.fps;
  const n = Math.min(MAQUINAS, Math.max(1, Math.ceil(seg / SEG_POR_MAQUINA)));
  console.log(`Video de ${seg.toFixed(0)} s → ${n} máquinas de imagen + 1 de sonido`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `partes=${JSON.stringify(["audio", ...Array.from({ length: n }, (_, i) => String(i))])}\nn=${n}\n`);
} else if (MODO === "parte") {
  const { renderMedia } = await import("@remotion/renderer");
  const { serveUrl, comp } = await preparar();
  const parte = String(process.env.PARTE);
  if (parte === "audio") {
    await renderMedia({ composition: comp, serveUrl, codec: "aac", inputProps, outputLocation: path.join(OUT, "audio.aac"), timeoutInMilliseconds: 240000, onProgress: progreso("Sonido") });
  } else {
    const n = Number(process.env.PARTES) || 1, i = Number(parte);
    const tam = Math.ceil(comp.durationInFrames / n);
    const a = i * tam, b = Math.min(comp.durationInFrames - 1, (i + 1) * tam - 1);
    if (a <= b) {
      console.log(`Parte ${i + 1} de ${n}: fotogramas ${a}–${b}`);
      await renderMedia({ composition: comp, serveUrl, codec: "h264", muted: true, frameRange: [a, b], concurrency: null, inputProps, timeoutInMilliseconds: 240000,
        outputLocation: path.join(OUT, `parte-${String(i).padStart(2, "0")}.mp4`), onProgress: progreso(`Parte ${i + 1}`) });
    }
  }
} else if (MODO === "unir") {
  const partes = fs.readdirSync(OUT).filter((f) => /^parte-\d+\.mp4$/.test(f)).sort();
  if (!partes.length || !fs.existsSync(path.join(OUT, "audio.aac"))) throw new Error("Faltan partes del video o el sonido");
  fs.writeFileSync(path.join(OUT, "lista.txt"), partes.map((f) => `file '${f}'`).join("\n") + "\n");
  const args = ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", path.join(OUT, "lista.txt"), "-i", path.join(OUT, "audio.aac"),
    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5,aresample=48000", "-c:a", "aac", "-b:a", "192k", "-shortest", path.join(OUT, "video.mp4")];
  if (correr("ffmpeg", args) !== 0 && correr("npx", ["remotion", "ffmpeg", ...args]) !== 0) throw new Error("No pude unir las partes");
  correr("ffmpeg", ["-y", "-v", "error", "-ss", "1", "-i", path.join(OUT, "video.mp4"), "-frames:v", "1", "-vf", "scale=360:-1", path.join(OUT, "foto.jpg")]);
  console.log(`Listo: ${path.join(OUT, "video.mp4")} (${partes.length} partes unidas)`);
}
