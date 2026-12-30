// Corre DENTRO de GitHub: graba la voz, dibuja el Quiz (quiz.py con el motor de Ya Sé Por Qué) y lo junta.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn, spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
const MODO = process.env.MODO || "todo", C = path.resolve(process.env.QUIZ2 || "nod/quiz2"), S = path.resolve("out"), G = !!process.env.GITHUB_ACTIONS;
const corre = (c, a, op = {}) => { const r = spawnSync(c, a, { stdio: "inherit", cwd: C, ...op }); if (r.status !== 0) { console.error(`falló: ${c} ${a.join(" ").slice(0, 160)}`); process.exit(1); } };
const instala = (dibuja) => { if (!G) return; const hay = (x) => spawnSync("sh", ["-c", x]).status === 0, apt = (l) => { for (let i = 0; i < 4; i++) if (spawnSync("sudo", ["sh", "-c", `timeout 100 apt-get update -qq; timeout 150 apt-get install -y -qq --no-install-recommends ${l}`], { stdio: "inherit" }).status === 0) return true; return false; };
  // los servidores de Ubuntu a veces tardan 10 minutos: ffmpeg se baja de pip y solo se pide a Ubuntu lo que de verdad falte
  if (!hay("command -v ffmpeg")) { if (!hay("pip install -q --break-system-packages imageio-ffmpeg && sudo ln -sf $(python3 -c 'import imageio_ffmpeg as i;print(i.get_ffmpeg_exe())') /usr/local/bin/ffmpeg && ffmpeg -version")) apt("ffmpeg"); }
  if (dibuja && !hay("ldconfig -p | grep -q libcairo.so.2 && command -v fc-cache")) apt("libcairo2 fontconfig");
  if (dibuja) { corre("pip", ["install", "-q", "--break-system-packages", "cairocffi", "cairosvg", "numpy", "scipy", "soundfile", "opencv-python-headless", "edge-tts"]); const f = path.join(process.env.HOME, ".fonts"); fs.mkdirSync(f, { recursive: true }); for (const x of ["Archivo.ttf", "lg.ttf"]) fs.copyFileSync(path.join(C, x), path.join(f, x)); corre("fc-cache", ["-f"]); } };
// ---------- reparto en varias máquinas (Oscar, 30/12/2026): cada máquina dibuja ~15 s de video (hasta 6) y otra hace solo el sonido ----------
const PARTE = process.env.PARTE || "1", PARTES = Math.max(1, +process.env.PARTES || 1), HILOS = 4;
const reparte = (seg) => { const m = Math.min(6, Math.max(1, Math.ceil(seg / 15))); console.log(`${seg.toFixed(1)} s de video en ${m} máquinas`); fs.appendFileSync(process.env.GITHUB_OUTPUT || "/dev/stdout", `partes=${JSON.stringify([...Array.from({ length: m }, (_, i) => String(i + 1)), "audio"])}\nn=${m}\n`); };
/** pedazos que le tocan a esta máquina: [número de pedazo, de cuántos] */
const mios = () => Array.from({ length: HILOS }, (_, i) => [(+PARTE - 1) * HILOS + i + 1, PARTES * HILOS]);
/** las voces se graban UNA vez (en «revisar») y todas las máquinas usan las mismas */
const BASE = path.join(S, "base.tgz"), guardaBase = (que) => corre("tar", ["-czf", BASE, ...que], { cwd: C }), traeBase = () => { if (!fs.existsSync(BASE)) { console.error("no llegaron las voces a esta máquina"); process.exit(1); } corre("tar", ["-xzf", BASE], { cwd: C }); };
const voces = async () => {
  const aud = path.join(C, "audio"); fs.mkdirSync(aud, { recursive: true });
  if (!process.env.VOZ_LISTA) { corre("python3", ["quiz.py", "frases"]); const l = JSON.parse(fs.readFileSync(path.join(C, "frases.json"), "utf8")), v = JSON.parse(fs.readFileSync(path.join(C, "quiz.json"), "utf8")).voz, { grabaVoces, habla } = await import(pathToFileURL(path.join(C, "voz.mjs")).href); await grabaVoces(l.map((txt) => ({ txt, voz: v })), aud); for (const [i, t] of l.entries()) await habla(t, path.join(aud, `v${i}.wav`), 30); }
  corre("python3", ["quiz.py", "info"]);
};
const dibuja = (l) => Promise.all(l.map(([k, de]) => new Promise((ok) => spawn("python3", ["quiz.py", String(k - 1), String(de)], { cwd: C, stdio: "inherit" }).on("exit", (c) => { if (c) { console.error("falló un pedazo"); process.exit(1); } fs.copyFileSync(path.join(C, `part${k - 1}.mp4`), path.join(S, `parte-${k}.mp4`)); ok(); }))));
const suena = () => { corre("python3", ["quiz.py", "sonido"]); corre("ffmpeg", ["-y", "-loglevel", "error", "-i", "mix.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "-f", "adts", path.join(S, "audio.aac")]); };
const todo = async () => { instala(true); await voces(); const n = Math.max(2, os.cpus().length); await dibuja(Array.from({ length: n }, (_, i) => [i + 1, n])); suena(); return n; };
const junta = (n) => { fs.writeFileSync(path.join(S, "lista.txt"), Array.from({ length: n }, (_, i) => `file 'parte-${i + 1}.mp4'`).join("\n")); corre("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", path.join(S, "lista.txt"), "-i", path.join(S, "audio.aac"), "-map", "0:v", "-map", "1:a", "-c", "copy", "-shortest", "-movflags", "+faststart", path.join(S, "video.mp4")]); corre("ffmpeg", ["-y", "-loglevel", "error", "-ss", "0.5", "-i", path.join(S, "video.mp4"), "-frames:v", "1", path.join(S, "foto.jpg")]); };
fs.mkdirSync(S, { recursive: true });
if (MODO === "revisar") { instala(true); await voces(); guardaBase(["audio", ...["frases.json", "info.json"].filter((x) => fs.existsSync(path.join(C, x)))]); reparte(JSON.parse(fs.readFileSync(path.join(C, "info.json"), "utf8")).total); }
else if (MODO === "parte") { instala(true); traeBase(); if (PARTE === "audio") suena(); else await dibuja(mios()); }
else if (MODO === "unir") { instala(false); junta(fs.readdirSync(S).filter((f) => /^parte-\d+\.mp4$/.test(f)).length); }
else junta(await todo());

if (MODO === "unir") { const v = path.join(S, "video.mp4"); spawnSync("ffmpeg", ["-i", v, "-map", "0:v", "-c", "copy", "-f", "null", "-"], { stdio: "inherit" }); spawnSync("ffmpeg", ["-i", v, "-map", "0:a", "-c", "copy", "-f", "null", "-"], { stdio: "inherit" }); spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", v, "-vf", "fps=1/4,scale=150:-1,tile=8x4", "-frames:v", "1", "-q:v", "6", path.join(S, "hoja.jpg")]); console.log("HOJA" + fs.readFileSync(path.join(S, "hoja.jpg")).toString("base64").replace(/.{4000}/g, "$&\nHOJA")); }
