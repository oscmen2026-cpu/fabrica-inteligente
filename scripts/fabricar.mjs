// Fábrica en GitHub: renderiza el episodio EPISODIO (ya subido en su rama ep-<id>).
// Se usa igual en la raíz (inteligente), idiomas/ y pov/. Modos (variable MODO):
//   revisar → apunta el motor al episodio, revisa el código (tsc) y decide en cuántas partes se renderiza
//   parte   → PARTE=audio renderiza solo el audio; PARTE=0..N-1 renderiza su tramo de imagen (sin audio)
//   unir    → junta las partes + el audio, ajusta el volumen a −14 LUFS y deja out/video.mp4 (y out/foto.jpg si FOTO=1)
//   todo    → todo en una sola máquina (como antes)
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(RAIZ, "out");
const MODO = process.env.MODO || "todo";
const id = String(process.env.EPISODIO || "").trim();
if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`Episodio inválido: «${id}»`);
const dir = path.join(RAIZ, "motor", "src", "episodios", id);
for (const f of ["guion.json", "tiempos.json", "escenas.tsx"]) {
  if (!fs.existsSync(path.join(dir, f))) throw new Error(`Falta ${f} del episodio ${id}`);
}
fs.writeFileSync(path.join(RAIZ, "motor", "src", "ep.ts"),
  `import T from "./episodios/${id}/tiempos.json";\nimport G from "./episodios/${id}/guion.json";\n\nexport { G, T };\n`);
fs.writeFileSync(path.join(RAIZ, "motor", "src", "actual.ts"), `export * from "./episodios/${id}/escenas";\n`);
fs.mkdirSync(OUT, { recursive: true });

const correr = (cmd, args) => {
  console.log(`> ${cmd} ${args.join(" ")}`);
  const r = spawnSync(cmd, args, { cwd: RAIZ, stdio: "inherit", shell: process.platform === "win32" });
  return r.status ?? 1;
};
// el ffmpeg de Remotion no trae «alimiter»: primero el ffmpeg de la máquina, luego el de Remotion con volumen simple
const tieneFfmpeg = spawnSync("ffmpeg", ["-version"]).status === 0;
const ffmpeg = (args) => correr("npx", ["remotion", "ffmpeg", "-y", "-v", "error", ...args]);
const ffmpegVolumen = (antes, despues) => {
  if (tieneFfmpeg && correr("ffmpeg", ["-y", "-v", "error", ...antes, "-af", VOLUMEN, ...despues]) === 0) return 0;
  if (ffmpeg([...antes, "-af", "loudnorm=I=-14:TP=-2,aresample=48000", ...despues]) === 0) return 0;
  return ffmpeg([...antes, ...despues]);
};
const VOLUMEN = "aresample=192000,loudnorm=I=-14:TP=-2,alimiter=limit=0.6:attack=1:release=60,volume=-3dB,aresample=48000";
const progreso = (nombre) => { let ult = -1; return ({ progress }) => { const p = Math.floor(progress * 100); if (p >= ult + 10) { ult = p; console.log(`${nombre} ${p}%`); } }; };

async function preparar() {
  const { empaquetar } = await import("../motor/render.mjs");
  const { selectComposition } = await import("@remotion/renderer");
  const serveUrl = await empaquetar();
  const comp = await selectComposition({ serveUrl, id: "Episodio" });
  return { serveUrl, comp };
}

async function foto(serveUrl, comp) {
  if (process.env.FOTO !== "1") return;
  const { renderStill } = await import("@remotion/renderer");
  try {
    await renderStill({ composition: comp, serveUrl, frame: Math.round(comp.durationInFrames * 0.6), output: path.join(OUT, "foto.jpg"), imageFormat: "jpeg", scale: 1 / 3 });
  } catch (e) { console.log(`Sin portada: ${e.message}`); }
}

if (MODO === "revisar") {
  if (correr("npx", ["tsc", "-p", "motor/tsconfig.json"]) !== 0) throw new Error("El código de las escenas tiene errores");
  const t = JSON.parse(fs.readFileSync(path.join(dir, "tiempos.json"), "utf8"));
  const seg = (t.total || 0) / (t.fps || 30);
  // ~60 s de video por máquina, entre 1 y 12 máquinas
  const n = Math.min(12, Math.max(1, Math.ceil(seg / 60)));
  const partes = ["audio", ...Array.from({ length: n }, (_, i) => String(i))];
  console.log(`Video de ${(seg / 60).toFixed(1)} min → ${n} partes en paralelo`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `partes=${JSON.stringify(partes)}\nn=${n}\n`);
} else if (MODO === "parte") {
  const { renderMedia } = await import("@remotion/renderer");
  const { serveUrl, comp } = await preparar();
  const parte = String(process.env.PARTE);
  if (parte === "audio") {
    await renderMedia({ composition: comp, serveUrl, codec: "aac", outputLocation: path.join(OUT, "audio.aac"), onProgress: progreso("Audio") });
  } else {
    const n = Number(process.env.PARTES) || 1, i = Number(parte);
    const tam = Math.ceil(comp.durationInFrames / n);
    const a = i * tam, b = Math.min(comp.durationInFrames - 1, (i + 1) * tam - 1);
    if (a <= b) {
      console.log(`Parte ${i + 1} de ${n}: fotogramas ${a}–${b}`);
      await renderMedia({ composition: comp, serveUrl, codec: "h264", muted: true, frameRange: [a, b], concurrency: null,
        outputLocation: path.join(OUT, `parte-${String(i).padStart(2, "0")}.mp4`), onProgress: progreso(`Parte ${i + 1}`) });
    }
  }
} else if (MODO === "unir") {
  const partes = fs.readdirSync(OUT).filter((f) => /^parte-\d+\.mp4$/.test(f)).sort();
  if (!partes.length || !fs.existsSync(path.join(OUT, "audio.aac"))) throw new Error("Faltan partes del video o el audio");
  fs.writeFileSync(path.join(OUT, "lista.txt"), partes.map((f) => `file '${f}'`).join("\n") + "\n");
  console.log(`Uniendo ${partes.length} partes + audio`);
  if (ffmpegVolumen(["-f", "concat", "-safe", "0", "-i", path.join(OUT, "lista.txt"), "-i", path.join(OUT, "audio.aac")],
    ["-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", path.join(OUT, "video.mp4")]) !== 0) {
    throw new Error("No pude unir las partes");
  }
  if (process.env.FOTO === "1") { const { serveUrl, comp } = await preparar(); await foto(serveUrl, comp); }
  console.log(`Listo: ${path.join(OUT, "video.mp4")}`);
} else {
  if (correr("npx", ["tsc", "-p", "motor/tsconfig.json"]) !== 0) throw new Error("El código de las escenas tiene errores");
  const { video } = await import("../motor/render.mjs");
  const { serveUrl, comp } = await preparar();
  const bruto = path.join(OUT, "bruto.mp4");
  let ult = -1;
  await video(bruto, (p) => { const pct = Math.floor(p * 100); if (pct >= ult + 5) { ult = pct; console.log(`Renderizando ${pct}%`); } }, serveUrl);
  await foto(serveUrl, comp);
  if (ffmpegVolumen(["-i", bruto], ["-c:v", "copy", "-c:a", "aac", "-b:a", "192k", path.join(OUT, "video.mp4")]) !== 0) fs.copyFileSync(bruto, path.join(OUT, "video.mp4"));
  fs.rmSync(bruto, { force: true });
  console.log(`Listo: ${path.join(OUT, "video.mp4")}`);
}
