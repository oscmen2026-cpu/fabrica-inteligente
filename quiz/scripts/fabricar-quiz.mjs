// Corre DENTRO de GitHub (toma el lugar de scripts/fabricar-quiz.mjs solo en la rama del video): dibuja con motor/comic.py, pone el sonido y lo junta.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn, spawnSync } from "node:child_process";
const MODO = process.env.MODO || "todo", C = path.resolve(process.env.PORQUE || "nod/porque"), S = path.resolve("out"), G = !!process.env.GITHUB_ACTIONS;
const corre = (c, a, op = {}) => { const r = spawnSync(c, a, { stdio: "inherit", cwd: C, ...op }); if (r.status !== 0) { console.error(`falló: ${c} ${a.join(" ").slice(0, 160)}`); process.exit(1); } };
const instala = (dibuja) => { if (!G) return; const hay = (x) => spawnSync("sh", ["-c", x]).status === 0, apt = (l) => { for (let i = 0; i < 4; i++) if (spawnSync("sudo", ["sh", "-c", `timeout 100 apt-get update -qq; timeout 150 apt-get install -y -qq --no-install-recommends ${l}`], { stdio: "inherit" }).status === 0) return true; return false; };
  // los servidores de Ubuntu a veces tardan 10 minutos: ffmpeg se baja de pip y solo se pide a Ubuntu lo que de verdad falte
  if (!hay("command -v ffmpeg")) { if (!hay("pip install -q --break-system-packages imageio-ffmpeg && sudo ln -sf $(python3 -c 'import imageio_ffmpeg as i;print(i.get_ffmpeg_exe())') /usr/local/bin/ffmpeg && ffmpeg -version")) apt("ffmpeg"); }
  if (dibuja && !hay("ldconfig -p | grep -q libcairo.so.2 && command -v fc-cache")) apt("libcairo2 fontconfig");
  if (dibuja) { corre("pip", ["install", "-q", "--break-system-packages", "cairocffi", "cairosvg", "numpy", "scipy", "soundfile", "opencv-python-headless"]); const f = path.join(process.env.HOME, ".fonts"); fs.mkdirSync(f, { recursive: true }); fs.copyFileSync(path.join(C, "Archivo.ttf"), path.join(f, "Archivo.ttf")); corre("fc-cache", ["-f"]); } };
// ---------- reparto en varias máquinas (Oscar, 30/12/2026): cada máquina dibuja ~15 s de video (hasta 6) y otra hace solo el sonido ----------
const PARTE = process.env.PARTE || "1", PARTES = Math.max(1, +process.env.PARTES || 1), HILOS = 4;
const reparte = (seg) => { const m = Math.min(6, Math.max(1, Math.ceil(seg / 15))); console.log(`${seg.toFixed(1)} s de video en ${m} máquinas`); fs.appendFileSync(process.env.GITHUB_OUTPUT || "/dev/stdout", `partes=${JSON.stringify([...Array.from({ length: m }, (_, i) => String(i + 1)), "audio"])}\nn=${m}\n`); };
/** pedazos que le tocan a esta máquina: [número de pedazo, de cuántos] */
const mios = () => Array.from({ length: HILOS }, (_, i) => [(+PARTE - 1) * HILOS + i + 1, PARTES * HILOS]);
const dibuja = (l) => Promise.all(l.map(([k, de]) => new Promise((ok) => spawn("python3", ["comic.py", String(k - 1), String(de)], { cwd: C, stdio: "inherit" }).on("exit", (c) => { if (c) { console.error("falló un pedazo"); process.exit(1); } fs.copyFileSync(path.join(C, `part${k - 1}.mp4`), path.join(S, `parte-${k}.mp4`)); ok(); }))));
const suena = () => { corre("python3", ["sonido.py", "mezcla"]); corre("ffmpeg", ["-y", "-loglevel", "error", "-i", "mix.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "-f", "adts", path.join(S, "audio.aac")]); };
const segundos = () => { const b = fs.readFileSync(path.join(C, "voz.wav")); return b.length / b.readUInt32LE(28); };
const todo = async () => {
  instala(true); corre("python3", ["sonido.py", "prepara"]); const n = Math.max(2, os.cpus().length); await dibuja(Array.from({ length: n }, (_, i) => [i + 1, n])); suena(); return n;
};
const junta = (n) => { fs.writeFileSync(path.join(S, "lista.txt"), Array.from({ length: n }, (_, i) => `file 'parte-${i + 1}.mp4'`).join("\n")); corre("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", path.join(S, "lista.txt"), "-i", path.join(S, "audio.aac"), "-map", "0:v", "-map", "1:a", "-c", "copy", "-movflags", "+faststart", path.join(S, "video.mp4")], { cwd: S }); corre("ffmpeg", ["-y", "-loglevel", "error", "-ss", "0.7", "-i", path.join(S, "video.mp4"), "-frames:v", "1", path.join(S, "foto.jpg")], { cwd: S }); };
fs.mkdirSync(S, { recursive: true });
if (MODO === "revisar") reparte(segundos()); else if (MODO === "parte") { instala(true); corre("python3", ["sonido.py", "prepara"]); if (PARTE === "audio") suena(); else await dibuja(mios()); } else if (MODO === "unir") { if (G) { spawnSync("sudo", ["apt-get", "update", "-qq"], { stdio: "inherit" }); spawnSync("sudo", ["apt-get", "install", "-y", "-qq", "--no-install-recommends", "ffmpeg"], { stdio: "inherit" }); } junta(fs.readdirSync(S).filter((f) => /^parte-\d+\.mp4$/.test(f)).length); } else junta(await todo());

if (MODO === "unir") { const v = path.join(S, "video.mp4"); spawnSync("ffmpeg", ["-i", v, "-map", "0:v", "-c", "copy", "-f", "null", "-"], { stdio: "inherit" }); spawnSync("ffmpeg", ["-i", v, "-map", "0:a", "-c", "copy", "-f", "null", "-"], { stdio: "inherit" }); spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", v, "-vf", "fps=1/4,scale=150:-1,tile=8x4", "-frames:v", "1", "-q:v", "6", path.join(S, "hoja.jpg")]); console.log("HOJA" + fs.readFileSync(path.join(S, "hoja.jpg")).toString("base64").replace(/.{4000}/g, "$&\nHOJA")); }
