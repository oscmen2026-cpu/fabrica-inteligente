// Reparte el mismo «fabrica render» de la laptop: mismos ajustes de imagen, misma mezcla de voz y volumen.
import fs from "node:fs"; import path from "node:path"; import { spawnSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const AQUI = path.dirname(fileURLToPath(import.meta.url)), que = process.argv[2], id = (process.env.ID || process.env.PEDIDO || fs.readFileSync(path.join(AQUI, "PEDIDO"), "utf8")).trim().split(/\s/)[0];
if (!/^[a-z0-9-]{3,80}$/.test(id)) throw new Error("Id raro");
const corre = (c, a) => { const r = spawnSync(c, a, { stdio: "inherit" }); if (r.status !== 0) { console.log(`Falló ${c} ${a[0]}`); process.exit(1); } };
const sale = (k, v) => fs.appendFileSync(process.env.GITHUB_OUTPUT || "/dev/stdout", `${k}=${v}\n`);
const render = { "--crf": "20", "--jpeg-quality": "80", "--timeout": "120000", ...(JSON.parse(fs.readFileSync("estilos/cartoon-tinta/estilo.json", "utf8")).render || {}) }; delete render["--concurrency"];
const ops = Object.entries(render).map(([k, v]) => `${k}=${v}`);
fs.mkdirSync("out", { recursive: true });
if (que === "plan") {
  const r = spawnSync("npx", ["remotion", "compositions", "src/index.ts"], { encoding: "utf8" }), m = new RegExp(`${id}\\s+(\\d+)\\s+(\\d+)x(\\d+)\\s+(\\d+)`).exec(r.stdout || ""); console.log(r.stdout, r.stderr); if (!m) process.exit(1);
  const T = +m[4], n = Math.min(14, Math.max(1, Math.ceil(T / 1200))), l = ["audio"]; for (let i = 0; i < n; i++) l.push(`${String(i).padStart(2, "0")}:${Math.floor(T * i / n)}-${Math.floor(T * (i + 1) / n) - 1}`); sale("id", id); sale("partes", JSON.stringify(l)); console.log(`${T} cuadros en ${n} partes`);
} else if (que === "parte") {
  const p = process.env.PARTE; if (p === "audio") corre("npx", ["remotion", "render", "src/index.ts", id, "out/audio.wav", "--codec=wav", "--timeout=120000", "--concurrency=100%"]);
  else { const [n, f] = p.split(":"); corre("npx", ["remotion", "render", "src/index.ts", id, `out/p${n}.mp4`, `--frames=${f}`, "--muted", "--concurrency=100%", ...ops]); }
} else {
  const l = fs.readdirSync("out").filter((x) => /^p\d+\.mp4$/.test(x)).sort(); fs.writeFileSync("out/l.txt", l.map((x) => `file '${x}'`).join("\n"));
  corre("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "out/l.txt", "-c", "copy", "out/bruto.mp4"]);
  corre("ffmpeg", ["-v", "error", "-y", "-i", "out/bruto.mp4", "-i", "out/audio.wav", "-i", `public/videos/${id}/voz.mp3`, "-filter_complex", "[2:a]aresample=48000,aformat=channel_layouts=stereo[voz];[1:a][voz]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]", "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", "out/final.mp4"]);
  corre("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,width,height,nb_frames:format=duration,size", "-of", "default=nw=1", "out/final.mp4"]);
}
