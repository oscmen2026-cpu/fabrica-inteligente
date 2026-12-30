// Copia de mundo/cine/fabrica.mjs para VIDEOS CONVERTIDOS. exacto = mismos segundos y audio que el original.
// Corre DENTRO de GitHub (toma el lugar de scripts/fabricar-quiz.mjs solo en la rama del episodio): dibuja el video con el motor CINE.
// MODO=revisar reparte el trabajo · MODO=parte dibuja un pedazo (o hace el sonido) · MODO=unir junta todo.
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import os from "node:os";
import { pathToFileURL } from "node:url";
const MODO = process.env.MODO || "todo", C = path.resolve(process.env.CINE || (fs.existsSync("nod/mundo/cine") ? "nod/mundo/cine" : "cine")), O = path.join(C, "obra"), S = path.resolve("out"), AQUI = !!process.env.GITHUB_ACTIONS;
const corre = (c, a, op = {}) => { const r = spawnSync(c, a, { stdio: "inherit", ...op }); if (r.status !== 0) { console.error(`falló: ${c} ${a.join(" ").slice(0, 200)}`); process.exit(1); } };
/** video convertido: los tiempos ya vienen medidos del original; no se graban voces, no lleva portada ni pregunta final */
const exacta = async () => {
  const { h: cruda, tema } = JSON.parse(fs.readFileSync(path.join(O, "historia.json"), "utf8")), { limpia, arma } = await import(pathToFileURL(path.join(C, "director.mjs")).href), { h } = limpia(cruda);
  if (h.frases.length !== cruda.exacto.voces.length) throw new Error("no cuadran las tomas"); console.log(arma(h, cruda.exacto.voces, O, { tema, marca: "", mapa: { paises: {} } }));
  const f = path.join(O, "plan.txt"), l = fs.readFileSync(f, "utf8").split("\n"), a = l.findIndex((x) => /^T\t.*\tportada=1/.test(x)); if (a >= 0) { let b = a + 1; while (b < l.length && !l[b].startsWith("T\t")) b++; l.splice(a, b - a); const c = l[a].split("\t"); c[1] = "0"; l[a] = c.join("\t"); }
  // la última toma llega hasta el final del original; la tarjeta de pregunta se quita
  const z = l.findIndex((x) => /^T\t.*\tlugar=FINAL/.test(x)); if (z > 0) l.splice(z, 1); let u = l.length - 1; while (u > 0 && !l[u].startsWith("T\t")) u--; const c = l[u].split("\t"); c[2] = String(cruda.exacto.dur + 1); l[u] = c.join("\t"); fs.writeFileSync(f, l.map((x) => (/^FIN\t/.test(x) ? `FIN\t${cruda.exacto.dur}` : x)).join("\n"));
};
const CRUDA = () => JSON.parse(fs.readFileSync(path.join(O, "historia.json"), "utf8")), EXACTO = () => !!CRUDA().h.exacto;
/** personajes que en el original son fruta, verdura o animal: conservan su cabeza. Solo cambia la copia que está en GitHub */
const cabezas = () => {
  const K = CRUDA().h.cabezas || {}; if (!Object.keys(K).length) return; const f = path.join(O, "plan.txt"), l = fs.readFileSync(f, "utf8").split("\n"), pz = JSON.parse(fs.readFileSync(path.join(O, "piezas.json"), "utf8"));
  const M = path.join(C, "motor.h"), D = path.join(C, "cine.cpp"); let m = fs.readFileSync(M, "utf8"), d = fs.readFileSync(D, "utf8"), van = 0; const cambia = (t, a, b) => { if (!t.includes(a)) return t; van++; return t.replace(a, () => b); };
  m = cambia(m, "struct P{K piel", "void dibujo(const string&n,double x,double y,double t,double g,int fl,double a);\nstruct P{K piel"); m = cambia(m, "K csomb{.2,.2,.3},c2{1,1,1};};", "K csomb{.2,.2,.3},c2{1,1,1};string fruta;};");
  m = cambia(m, " if(p.peinado==2||p.peinado==6)forma([=]{M(-46,30)", " bool fr=!p.fruta.empty();if(fr){dibujo(p.fruta,0,38,176,0,1,1);}\n if(!fr&&(p.peinado==2||p.peinado==6))forma([=]{M(-46,30)"); m = cambia(m, " for(int s:{-1,1}){forma([=]{ov(s*41-g*.35,52,8,13);}", " if(!fr)for(int s:{-1,1}){forma([=]{ov(s*41-g*.35,52,8,13);}"); m = cambia(m, " forma(cr,p.piel,0,6+g,.88);", " if(!fr)forma(cr,p.piel,0,6+g,.88);"); m = cambia(m, " np();cr();linea(w);\n", " if(!fr){np();cr();linea(w);}\n"); m = cambia(m, " {K pe=p.pelo;int q=p.peinado;", " if(!fr){K pe=p.pelo;int q=p.peinado;"); d = cambia(d, 'p.lentes=N(m,"lentes");', 'p.lentes=N(m,"lentes");p.fruta=S(m,"fruta");');
  if (van !== 8) { console.log("el motor cambió: las cabezas salen de persona", van); return; } fs.writeFileSync(M, m); fs.writeFileSync(D, d);
  for (const [id, k] of Object.entries(K)) { const i = l.findIndex((x) => x.startsWith(`P\t${id}\t`)); if (i < 0) continue; l[i] = l[i].replace(/\tpiel=[^\t]*/, `\tpiel=${k.piel}`).replace(/\t(barba|viejo)=[^\t]*/g, "\t$1=0") + `\tfruta=${k.pieza}`; pz[k.pieza] = k.svg; }
  fs.writeFileSync(f, l.join("\n")); fs.writeFileSync(path.join(O, "piezas.json"), JSON.stringify(pz));
};
/** la historia llega como texto: aquí se graban las voces y el director arma la película */
const pelicula = async () => {
  if (fs.existsSync(path.join(O, "plan.txt"))) return; if (EXACTO()) return exacta(); const { h: cruda, tema } = JSON.parse(fs.readFileSync(path.join(O, "historia.json"), "utf8"));
  const lib = (f) => import(pathToFileURL(path.join(C, f)).href), { limpia, arma, vocesDe } = await lib("director.mjs"), { grabaVoces, habla, tiempos } = await lib("voz.mjs"), { h } = limpia(cruda), V = vocesDe(h), aud = path.join(O, "audio"), voces = []; fs.mkdirSync(aud, { recursive: true });
  if (!process.env.VOZ_LISTA) await grabaVoces(h.frases.map((f) => ({ txt: f.txt, voz: V[f.quien] })), aud);
  for (const [i, f] of h.frases.entries()) { const v = await habla(f.txt, path.join(aud, `v${i}.wav`), 24); voces.push({ ...v, w: tiempos(f.txt, v) }); }
  console.log(arma(h, voces, O, { tema, marca: cruda.marca ?? "MUNDO CURIOSO", mapa: JSON.parse(fs.readFileSync(path.join(O, "mapa.json"), "utf8")) }));
};
const total = () => +/^FIN\t([\d.]+)/m.exec(fs.readFileSync(path.join(O, "plan.txt"), "utf8"))[1];
const prepara = (dibuja) => {
  if (AQUI) { corre("sudo", ["apt-get", "update", "-qq"]); corre("sudo", ["apt-get", "install", "-y", "-qq", "--no-install-recommends", "ffmpeg", ...(dibuja ? ["libcairo2-dev", "libcairo2", "fontconfig", "g++"] : [])]); corre("pip", ["install", "-q", "--break-system-packages", ...(dibuja ? ["cairosvg", "pillow", "numpy", "scipy", "edge-tts"] : [])]); }
  if (!dibuja) return;
  if (AQUI) { const f = path.join(process.env.HOME, ".fonts"); fs.mkdirSync(f, { recursive: true }); fs.copyFileSync(path.join(C, "lg.ttf"), path.join(f, "lg.ttf")); corre("fc-cache", ["-f"]); }
  };
const compila = () => corre("g++", ["-O3", "-march=native", "-w", "cine.cpp", "-o", "cine", "-lcairo"], { cwd: C });
/** los dibujos de la Fábrica que usa esta historia, en PNG */
const piezas = () => {
  corre("python3", ["-c", `import json,os,cairosvg,sys
o=sys.argv[1];d=json.load(open(o+'/piezas.json'));os.makedirs(o+'/piezas',exist_ok=True)
for n,s in d.items():
    if s.startswith('<svg'): # un lugar aprendido: fondo completo; si quedó casi vacío no se usa
        try:
            f=o+'/piezas/'+n+'.png';cairosvg.svg2png(bytestring=s.encode(),write_to=f,output_width=1080,output_height=1920)
            from PIL import Image
            i=Image.open(f).convert('RGBA').resize((54,96));p=list(i.getdata());c={(q[0]//24,q[1]//24,q[2]//24) for q in p}
            if sum(q[3]>200 for q in p)<len(p)*.96 or len(c)<9: os.remove(f);print('lugar vacio',n)
        except Exception as e: print('sin lugar',n,repr(e)[:80])
        continue
    try: cairosvg.svg2png(bytestring=('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 32 32">'+s+'</svg>').encode(),write_to=o+'/piezas/'+n+'.png',output_width=640,output_height=640)
    except Exception as e: print('sin dibujo',n,repr(e)[:80])`, O]);
  for (const f of fs.readdirSync(O).filter((x) => /^mapa-.*\.txt$/.test(x))) fs.copyFileSync(path.join(O, f), path.join(O, "piezas", f));
};
const pedazo = (n, de) => { const cuadros = Math.floor(total() * 24), a = Math.floor((cuadros * (n - 1)) / de), b = Math.floor((cuadros * n) / de); return espera_(["-c", `set -o pipefail; ./cine obra/plan.txt obra/piezas/ ${a} ${b} | ffmpeg -y -loglevel error -f rawvideo -pix_fmt bgr0 -s 1080x1920 -r 24 -i - -c:v libx264 -preset fast -crf 19 -maxrate 9000k -bufsize 14000k -pix_fmt yuv420p "${path.join(S, `parte-${n}.mp4`)}"`], ); };
const espera_ = (a) => new Promise((ok) => { const p = spawn("bash", a, { cwd: C, stdio: "inherit", env: { ...process.env, TEMA: String(TEMA()) } }); p.on("exit", (c) => { if (c) { console.error("falló un pedazo"); process.exit(1); } ok(); }); });
const TEMA = () => { try { return JSON.parse(fs.readFileSync(path.join(O, "historia.json"), "utf8")).tema === "cine" ? 1 : 0; } catch { return process.env.TEMA || 0; } };
const audio = () => (EXACTO() ? corre("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-t", String(total()), path.join(S, "audio.wav")]) : corre("python3", [path.join(C, "sonido.py"), O, path.join(S, "audio.wav")])); // el audio original lo pone la laptop: no se sube a GitHub
const junta = (n) => {
  fs.writeFileSync(path.join(S, "lista.txt"), Array.from({ length: n }, (_, i) => `file 'parte-${i + 1}.mp4'`).join("\n")); const son = fs.existsSync(path.join(S, "audio.aac")) ? "audio.aac" : "audio.wav";
  corre("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", path.join(S, "lista.txt"), "-i", path.join(S, son), "-map", "0:v", "-map", "1:a", "-c:v", "copy", ...(son.endsWith("aac") ? ["-c:a", "copy"] : [...(EXACTO() ? [] : ["-af", "loudnorm=I=-14:TP=-1.2:LRA=11"]), "-ar", "44100", "-c:a", "aac", "-b:a", "192k"]), "-shortest", "-movflags", "+faststart", path.join(S, "video.mp4")]);
  corre("ffmpeg", ["-y", "-loglevel", "error", "-ss", "0.5", "-i", path.join(S, "video.mp4"), "-frames:v", "1", path.join(S, "foto.jpg")]);
};
fs.mkdirSync(S, { recursive: true });
// ---------- reparto en varias máquinas (Oscar, 30/12/2026): cada máquina dibuja ~15 s de video (hasta 6) y otra hace solo el sonido ----------
const PARTE = process.env.PARTE || "1", PARTES = Math.max(1, +process.env.PARTES || 1), HILOS = 4;
const reparte = (seg) => { const m = Math.min(6, Math.max(1, Math.ceil(seg / 15))); console.log(`${seg.toFixed(1)} s de video en ${m} máquinas`); fs.appendFileSync(process.env.GITHUB_OUTPUT || "/dev/stdout", `partes=${JSON.stringify([...Array.from({ length: m }, (_, i) => String(i + 1)), "audio"])}\nn=${m}\n`); };
/** pedazos que le tocan a esta máquina: [número de pedazo, de cuántos] */
const mios = () => Array.from({ length: HILOS }, (_, i) => [(+PARTE - 1) * HILOS + i + 1, PARTES * HILOS]);
/** las voces se graban UNA vez (en «revisar») y todas las máquinas usan las mismas */
const BASE = path.join(S, "base.tgz"), guardaBase = (que) => corre("tar", ["-czf", BASE, ...que], { cwd: C }), traeBase = () => { if (!fs.existsSync(BASE)) { console.error("no llegaron las voces a esta máquina"); process.exit(1); } corre("tar", ["-xzf", BASE], { cwd: C }); };
const aac = () => { corre("ffmpeg", ["-y", "-loglevel", "error", "-i", path.join(S, "audio.wav"), ...(EXACTO() ? [] : ["-af", "loudnorm=I=-14:TP=-1.2:LRA=11"]), "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "-f", "adts", path.join(S, "audio.aac")]); fs.rmSync(path.join(S, "audio.wav")); };
// una sola máquina hace todo (voces, película, dibujo y sonido) usando todos sus núcleos a la vez
const todo = async () => { prepara(true); await pelicula(); cabezas(); compila(); piezas(); const n = Math.max(2, os.cpus().length); await Promise.all([...Array.from({ length: n }, (_, i) => pedazo(i + 1, n))]); audio(); return n; };
if (MODO === "revisar") { prepara(true); await pelicula(); guardaBase(["obra"]); reparte(total()); }
else if (MODO === "parte") { prepara(true); traeBase(); if (PARTE === "audio") { audio(); aac(); } else { cabezas(); compila(); piezas(); await Promise.all(mios().map(([k, de]) => pedazo(k, de))); } }
else if (MODO === "unir") { if (AQUI) { corre("sudo", ["apt-get", "update", "-qq"]); corre("sudo", ["apt-get", "install", "-y", "-qq", "--no-install-recommends", "ffmpeg"]); } junta(fs.readdirSync(S).filter((f) => /^parte-\d+\.mp4$/.test(f)).length); }
else junta(await todo());

if (MODO === "unir") { const v = path.join(S, "video.mp4"); spawnSync("ffmpeg", ["-i", v, "-map", "0:v", "-c", "copy", "-f", "null", "-"], { stdio: "inherit" }); spawnSync("ffmpeg", ["-i", v, "-map", "0:a", "-c", "copy", "-f", "null", "-"], { stdio: "inherit" }); spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", v, "-vf", "fps=1/4,scale=150:-1,tile=8x4", "-frames:v", "1", "-q:v", "6", path.join(S, "hoja.jpg")]); console.log("HOJA" + fs.readFileSync(path.join(S, "hoja.jpg")).toString("base64").replace(/.{4000}/g, "$&\nHOJA")); }
