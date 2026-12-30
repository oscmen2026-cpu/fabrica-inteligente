// VOZ: graba cada frase con su voz (siempre español de México) y mide cuándo se dice cada palabra. Sirve igual en la laptop y en GitHub.
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { clave } from "../../piezas/componer.mjs";
const lee = (f, d) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } };
const PY = process.env.PYTHON || (process.platform === "win32" ? "python" : "python3");
const PY_VOZ = `import asyncio,json,os,sys
print("abre",flush=True)
try:
    # en Windows, preguntar la versión del sistema (WMI) a veces se queda trabado para siempre
    import platform
    def _no(*a,**k): raise OSError("sin wmi")
    if hasattr(platform,"_wmi_query"): platform._wmi_query=_no
except Exception: pass
import edge_tts
print("listo",flush=True)
async def una(t,o,b,k):
    w=[]
    c=edge_tts.Communicate(t,boundary="WordBoundary",**k) if b else edge_tts.Communicate(t,**k)
    with open(o+".tmp","wb") as f:
        async for x in c.stream():
            if x["type"]=="audio": f.write(x["data"])
            elif x["type"]=="WordBoundary": w.append([x["text"],x["offset"]/1e7,(x["offset"]+x["duration"])/1e7])
    if os.path.getsize(o+".tmp")<500: raise Exception("voz vacia")
    json.dump(w,open(o+".json","w",encoding="utf-8"),ensure_ascii=False)
    os.replace(o+".tmp",o)
async def todas():
    b=True
    for i,(t,o,k) in enumerate(json.load(sys.stdin)):
        if os.path.exists(o): continue
        for q in range(8):
            print("frase",i,q,flush=True)
            try:
                try: await asyncio.wait_for(una(t,o,b,k),60)
                except TypeError:
                    b=False
                    await asyncio.wait_for(una(t,o,b,k),60)
                break
            except Exception as e:
                print("falla",repr(e)[:150],flush=True)
                if q==7: sys.exit("la voz no contesto: "+repr(e)[:150])
                await asyncio.sleep(3*(q+1))
asyncio.run(todas())`;
/** frases: [{ txt, voz: { voz, rate, pitch } }] */
export async function grabaVoces(frases, aud, nota = () => {}) {
  const l = frases.map(({ txt, voz: v = {} }, i) => [txt, path.join(aud, `v${i}.mp3`), { voice: v.voz || "es-MX-JorgeNeural", rate: v.rate || "+0%", pitch: v.pitch || "+0Hz" }]); let err = "";
  for (let v = 1; v <= 3; v++) {
    err = await new Promise((ok) => { let e = ""; const p = spawn(PY, ["-c", PY_VOZ], { windowsHide: true, env: { ...process.env, PYTHONIOENCODING: "utf-8", PYTHONUTF8: "1" } }), reloj = setTimeout(() => { try { p.kill(); } catch {} }, 900000); p.stdout.on("data", (d) => { console.log(String(d).trim()); const m = /frase (\d+) /.exec(String(d)); if (m) nota(+m[1] + 1, l.length); }); p.stderr.on("data", (d) => (e += d)); p.on("error", (x) => ok(String(x))); p.on("exit", (c) => { clearTimeout(reloj); ok(c === 0 ? "" : e.slice(-300) || `salió con ${c}`); }); p.stdin.on("error", () => {}); p.stdin.end(JSON.stringify(l)); });
    if (!err && l.every(([, o]) => fs.existsSync(o))) return; console.log(`voz, vuelta ${v}: ${err}`);
  }
  throw new Error(`No se pudo hacer la voz: ${err}`);
}
export async function habla(txt, sale, fps = 30) {
  const mp3 = sale.replace(/\.wav$/, ".mp3");
  spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", mp3, "-ac", "1", "-ar", "24000", "-c:a", "pcm_s16le", sale], { windowsHide: true }); if (!fs.existsSync(sale)) throw new Error("No pude convertir la voz.");
  const w = lee(mp3 + ".json", []), pcm = fs.readFileSync(sale).subarray(44), n = pcm.length >> 1, v = (i) => Math.abs(pcm.readInt16LE(i * 2)) / 32768; let a = 0, b = n - 1; while (a < n && v(a) < 0.012) a += 8; while (b > a && v(b) < 0.012) b -= 8; a = Math.max(0, a - 700); b = Math.min(n, b + 1600);
  const c = pcm.subarray(a * 2, b * 2);
  const cab = Buffer.alloc(44); cab.write("RIFF", 0); cab.writeUInt32LE(36 + c.length, 4); cab.write("WAVEfmt ", 8); cab.writeUInt32LE(16, 16); cab.writeUInt16LE(1, 20); cab.writeUInt16LE(1, 22); cab.writeUInt32LE(24000, 24); cab.writeUInt32LE(48000, 28); cab.writeUInt16LE(2, 32); cab.writeUInt16LE(16, 34); cab.write("data", 36); cab.writeUInt32LE(c.length, 40); fs.writeFileSync(sale, Buffer.concat([cab, c]));
  fs.rmSync(mp3, { force: true }); fs.rmSync(mp3 + ".json", { force: true });
  const m = c.length >> 1, env = []; const pf = 24000 / fps; for (let f = 0; f * pf < m; f++) { let s = 0, k = 0; for (let i = f * pf; i < Math.min(m, (f + 1) * pf); i += 4) { const q = c.readInt16LE(i * 2) / 32768; s += q * q; k++; } env.push(Math.sqrt(s / Math.max(1, k))); } const top = [...env].sort((x, y) => x - y)[Math.floor(env.length * 0.92)] || 1;
  return { dur: m / 24000, env: env.map((x) => Math.round(Math.min(1, x / top) * 100) / 100), w: w.map(([t, s, e]) => [t, s - a / 24000, e - a / 24000]) };
}
/** pone tiempo a cada palabra del guion: con los tiempos de la voz o, si no llegaron, según sus letras */
export function tiempos(txt, v) {
  const p = txt.replace(/\s+/g, " ").trim().split(" "), L = (s) => clave(s).replace(/ /g, ""), pesa = p.map((x) => L(x).length + 1.5 + (/\d{2,}/.test(x) ? x.replace(/\D/g, "").length * 2.2 : 0) + (/[.?!…:]$/.test(x) ? 5 : /[,;]$/.test(x) ? 3 : 0)), tot = pesa.reduce((a, b) => a + b, 0);
  let t = 0; const out = p.map((x, i) => { const s = t; t += (pesa[i] / tot) * v.dur; return { text: x, start: s, end: t }; });
  const w = (v.w || []).filter((x) => L(x[0])); let j = 0, bien = 0; const fijas = out.map(() => null);
  for (let i = 0; i < out.length && j < w.length; i++) for (let k = j; k < Math.min(w.length, j + 4); k++) if (L(out[i].text) === L(w[k][0]) || (L(out[i].text).startsWith(L(w[k][0])) && L(w[k][0]).length > 1)) { fijas[i] = w[k]; j = k + 1; bien++; break; }
  if (bien >= out.length * 0.6) { out.forEach((o, i) => { if (fijas[i]) { o.start = fijas[i][1]; o.end = fijas[i][2]; } }); for (let i = 0; i < out.length; i++) if (!fijas[i]) { let a = i - 1, b = i; while (b < out.length && !fijas[b]) b++; const s = a >= 0 ? out[a].end : 0, e = b < out.length ? out[b].start : v.dur, n = b - i; for (let q = i; q < b; q++) { out[q].start = s + ((e - s) * (q - i)) / n; out[q].end = s + ((e - s) * (q - i + 1)) / n; } i = b; } }
  return out;
}
