// Corre DENTRO de GitHub: graba la voz, calcula los tiempos y dibuja el quiz con mini videos (vivo.cpp).
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn, spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
const MODO = process.env.MODO || "todo", C = path.resolve(process.env.VIVO || "nod/vivo"), S = path.resolve("out"), G = !!process.env.GITHUB_ACTIONS;
const corre = (c, a, op = {}) => { const r = spawnSync(c, a, { stdio: "inherit", cwd: C, ...op }); if (r.status !== 0) { console.error(`falló: ${c}`); process.exit(1); } };
const total = () => +/^FIN\t([\d.]+)/m.exec(fs.readFileSync(path.join(C, "plan.txt"), "utf8"))[1];
const espera = (cmd) => new Promise((ok) => spawn("bash", ["-c", cmd], { cwd: C, stdio: "inherit" }).on("exit", (c) => { if (c) { console.error("falló un pedazo"); process.exit(1); } ok(); }));
const instala = (dibuja) => { if (!G) return; corre("sudo", ["apt-get", "update", "-qq"]); corre("sudo", ["apt-get", "install", "-y", "-qq", "--no-install-recommends", "ffmpeg", ...(dibuja ? ["libcairo2-dev", "libcairo2", "fontconfig", "g++"] : [])]); if (dibuja) { corre("pip", ["install", "-q", "--break-system-packages", "cairosvg", "numpy", "scipy", "edge-tts"]); const f = path.join(process.env.HOME, ".fonts"); fs.mkdirSync(f, { recursive: true }); fs.copyFileSync(path.join(C, "lg.ttf"), path.join(f, "lg.ttf")); corre("fc-cache", ["-f"]); } };
// ---------- reparto en varias máquinas (Oscar, 30/12/2026): cada máquina dibuja ~15 s de video (hasta 6) y otra hace solo el sonido ----------
const PARTE = process.env.PARTE || "1", PARTES = Math.max(1, +process.env.PARTES || 1), HILOS = 4;
const reparte = (seg) => { const m = Math.min(6, Math.max(1, Math.ceil(seg / 15))); console.log(`${seg.toFixed(1)} s de video en ${m} máquinas`); fs.appendFileSync(process.env.GITHUB_OUTPUT || "/dev/stdout", `partes=${JSON.stringify([...Array.from({ length: m }, (_, i) => String(i + 1)), "audio"])}\nn=${m}\n`); };
/** pedazos que le tocan a esta máquina: [número de pedazo, de cuántos] */
const mios = () => Array.from({ length: HILOS }, (_, i) => [(+PARTE - 1) * HILOS + i + 1, PARTES * HILOS]);
/** las voces se graban UNA vez (en «revisar») y todas las máquinas usan las mismas */
const BASE = path.join(S, "base.tgz"), guardaBase = (que) => corre("tar", ["-czf", BASE, ...que], { cwd: C }), traeBase = () => { if (!fs.existsSync(BASE)) { console.error("no llegaron las voces a esta máquina"); process.exit(1); } corre("tar", ["-xzf", BASE], { cwd: C }); };
const voces = async () => {
  corre("python3", ["plan.py"]); const aud = path.join(C, "audio"), l = JSON.parse(fs.readFileSync(path.join(C, "frases.json"), "utf8")), v = JSON.parse(fs.readFileSync(path.join(C, "quiz.json"), "utf8")).voz || { voz: "es-MX-JorgeNeural", rate: "+12%" }, { grabaVoces, habla } = await import(pathToFileURL(path.join(C, "voz.mjs")).href);
  fs.mkdirSync(aud, { recursive: true }); if (!process.env.VOZ_LISTA) { await grabaVoces(l.map((txt) => ({ txt, voz: v })), aud); for (const [i, t] of l.entries()) await habla(t, path.join(aud, `v${i}.wav`), 30); } corre("python3", ["plan.py"]);
};
const alista = () => {
  corre("g++", ["-O3", "-march=native", "-w", "vivo.cpp", "-o", "vivo", "-lcairo"]);
  corre("python3", ["-c", `import json,os,cairosvg
os.makedirs('piezas',exist_ok=True)
for n,s in json.load(open('piezas.json')).items(): cairosvg.svg2png(bytestring=('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 32 32">'+s+'</svg>').encode(),write_to='piezas/'+n+'.png',output_width=640,output_height=640)`]);
};
const dibuja = (l) => { const k = Math.floor(total() * 30); return Promise.all(l.map(([p, de]) => espera(`set -o pipefail; ./vivo plan.txt piezas/ ${Math.floor((k * (p - 1)) / de)} ${Math.floor((k * p) / de)} | ffmpeg -y -loglevel error -f rawvideo -pix_fmt bgr0 -s 1080x1920 -r 30 -i - -c:v libx264 -preset fast -crf 19 -maxrate 9000k -bufsize 14000k -pix_fmt yuv420p "${path.join(S, `parte-${p}.mp4`)}"`))); };
const suena = () => { corre("python3", ["sonido.py", ".", path.join(S, "audio.wav")]); corre("ffmpeg", ["-y", "-loglevel", "error", "-i", path.join(S, "audio.wav"), "-af", "loudnorm=I=-14:TP=-1.2:LRA=11", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "-f", "adts", path.join(S, "audio.aac")]); fs.rmSync(path.join(S, "audio.wav")); };
const todo = async () => { instala(true); alista(); await voces(); const n = Math.max(2, os.cpus().length); await dibuja(Array.from({ length: n }, (_, i) => [i + 1, n])); suena(); return n; };
const junta = (n) => { fs.writeFileSync(path.join(S, "lista.txt"), Array.from({ length: n }, (_, i) => `file 'parte-${i + 1}.mp4'`).join("\n")); corre("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", path.join(S, "lista.txt"), "-i", path.join(S, "audio.aac"), "-map", "0:v", "-map", "1:a", "-c", "copy", "-shortest", "-movflags", "+faststart", path.join(S, "video.mp4")]); corre("ffmpeg", ["-y", "-loglevel", "error", "-ss", "0.5", "-i", path.join(S, "video.mp4"), "-frames:v", "1", path.join(S, "foto.jpg")]); };
fs.mkdirSync(S, { recursive: true });
if (MODO === "revisar") { instala(true); await voces(); guardaBase(fs.readdirSync(C).filter((x) => x === "audio" || /\.(txt|json)$/.test(x))); reparte(total()); }
else if (MODO === "parte") { instala(true); traeBase(); if (PARTE === "audio") suena(); else { alista(); await dibuja(mios()); } }
else if (MODO === "unir") { instala(false); junta(fs.readdirSync(S).filter((f) => /^parte-\d+\.mp4$/.test(f)).length); }
else junta(await todo());

if (MODO === "unir") { const v = path.join(S, "video.mp4"); spawnSync("ffmpeg", ["-i", v, "-map", "0:v", "-c", "copy", "-f", "null", "-"], { stdio: "inherit" }); spawnSync("ffmpeg", ["-i", v, "-map", "0:a", "-c", "copy", "-f", "null", "-"], { stdio: "inherit" }); spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", v, "-vf", "fps=1/4,scale=150:-1,tile=8x4", "-frames:v", "1", "-q:v", "6", path.join(S, "hoja.jpg")]); console.log("HOJA" + fs.readFileSync(path.join(S, "hoja.jpg")).toString("base64").replace(/.{4000}/g, "$&\nHOJA")); }
