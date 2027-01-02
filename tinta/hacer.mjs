// Reparte el mismo «fabrica render» de la laptop: mismos ajustes de imagen, misma mezcla de voz y volumen.
import fs from "node:fs"; import path from "node:path"; import { spawnSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const AQUI = path.dirname(fileURLToPath(import.meta.url)), que = process.argv[2], id = (process.env.ID || process.env.PEDIDO || fs.readFileSync(path.join(AQUI, "PEDIDO"), "utf8")).trim().split(/\s/)[0];
if (!/^[a-z0-9-]{3,80}$/.test(id)) throw new Error("Id raro");
// los dibujos y la voz del video llegan en la rama ep-<id>; si no vienen ahí, se usan los que ya tiene el programa
const de = path.join(AQUI, "videos", id);
if (fs.existsSync(path.join(de, "meta.json"))) {
  const m = JSON.parse(fs.readFileSync(path.join(de, "meta.json"), "utf8")), v = `v_${id.replace(/-/g, "_")}`, src = `src/videos/${id}`, voz = `public/videos/${id}`;
  for (const d of [src, voz]) fs.rmSync(d, { recursive: true, force: true }); fs.cpSync(path.join(de, "src"), src, { recursive: true }); fs.cpSync(path.join(de, "voz"), voz, { recursive: true });
  fs.writeFileSync("src/videos/lista.ts", `import type React from "react";\nimport * as ${v} from "./${id}/Video";\nexport const VIDEOS: { id: string; duracion: number; Video: React.FC<any>; vertical?: boolean; nativo?: boolean }[] = [{ id: ${v}.ID, duracion: ${v}.DURACION, Video: ${v}.Video, vertical: ${m.vertical === true} }];\n`);
}
const corre = (c, a) => { const r = spawnSync(c, a, { stdio: "inherit" }); if (r.status !== 0) { console.log(`Falló ${c} ${a[0]}`); process.exit(1); } };
const sale = (k, v) => fs.appendFileSync(process.env.GITHUB_OUTPUT || "/dev/stdout", `${k}=${v}\n`);
const render = { "--crf": "20", "--jpeg-quality": "80", "--timeout": "120000", ...(JSON.parse(fs.readFileSync("estilos/cartoon-tinta/estilo.json", "utf8")).render || {}) }; delete render["--concurrency"];
const ops = Object.entries(render).map(([k, v]) => `${k}=${v}`);
fs.mkdirSync("out", { recursive: true });
if (que === "plan") {
  const r = spawnSync("npx", ["remotion", "compositions", "src/index.ts", ...(process.env.NAV ? [`--browser-executable=${process.env.NAV}`] : [])], { encoding: "utf8" }), m = new RegExp(`${id}\\s+(\\d+)\\s+(\\d+)x(\\d+)\\s+(\\d+)`).exec(r.stdout || ""); console.log(r.stdout, r.stderr); if (!m) process.exit(1);
  const T = +m[4], n = Math.min(14, Math.max(1, Math.ceil(T / 1200))), l = []; for (let i = 0; i < n; i++) l.push(`${String(i).padStart(2, "0")}:${Math.floor(T * i / n)}-${Math.floor(T * (i + 1) / n) - 1}`); sale("id", id); sale("partes", JSON.stringify(l)); console.log(`${T} cuadros en ${n} partes`);
  const c = spawnSync("npx", ["tsc", "--noEmit", "-p", "."], { encoding: "utf8" }), mal = (c.stdout || "").split("\n").filter((x) => x.includes(`videos/${id}/`) && /error TS/.test(x)); if (mal.length) { console.log("Errores en los dibujos:\n" + mal.slice(0, 20).join("\n")); process.exit(1); }
} else if (que === "parte") {
  // cada parte lleva su pedazo de música y efectos sin comprimir: al pegarlas no se nota la unión
  const [n, f] = process.env.PARTE.split(":"); corre("npx", ["remotion", "render", "src/index.ts", id, `out/p${n}.mkv`, `--frames=${f}`, "--codec=h264-mkv", "--audio-codec=pcm-16", "--enforce-audio-track", "--concurrency=100%", ...(process.env.NAV ? [`--browser-executable=${process.env.NAV}`] : []), ...ops]);
} else {
  const l = fs.readdirSync("out").filter((x) => /^p\d+\.mkv$/.test(x)).sort(); fs.writeFileSync("out/l.txt", l.map((x) => `file '${x}'`).join("\n"));
  corre("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "out/l.txt", "-c", "copy", "out/bruto.mkv"]);
  corre("ffmpeg", ["-v", "error", "-y", "-i", "out/bruto.mkv", "-i", `public/videos/${id}/voz.mp3`, "-filter_complex", "[1:a]aresample=48000,aformat=channel_layouts=stereo[voz];[0:a][voz]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]", "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", "out/video.mp4"]);
  corre("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,width,height,nb_frames:format=duration,size", "-of", "default=nw=1", "out/video.mp4"]);
}
