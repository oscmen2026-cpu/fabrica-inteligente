// Empaqueta el motor y renderiza fotos o el MP4 del episodio actual (src/ep.ts + src/actual.ts).
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));

export const empaquetar = () =>
  bundle({ entryPoint: path.join(AQUI, "src", "index.ts"), publicDir: path.join(AQUI, "public") });

/** abre el navegador de Remotion; en una laptop lenta a veces tarda más de 25 s: se reintenta hasta 4 veces */
export async function abrirNavegador() {
  for (let i = 1; ; i++) {
    try { return await openBrowser("chrome"); }
    catch (e) { if (i >= 4) throw e; console.log(`El navegador tardó en abrir; intento ${i + 1} de 4…`); }
  }
}

export async function fotos(segundos, carpeta, serveUrl) {
  serveUrl ??= await empaquetar();
  const puppeteerInstance = await abrirNavegador();
  try {
    const comp = await selectComposition({ serveUrl, id: "Episodio", puppeteerInstance, timeoutInMilliseconds: 240000 });
    const hechas = [];
    for (const s of segundos) {
      const frame = Math.min(comp.durationInFrames - 1, Math.max(0, Math.round(Number(s) * 30)));
      const output = path.join(carpeta, `foto_${String(frame).padStart(4, "0")}.jpg`);
      await renderStill({ composition: comp, serveUrl, frame, output, imageFormat: "jpeg", scale: 0.5, puppeteerInstance, timeoutInMilliseconds: 240000 });
      hechas.push(output);
    }
    return hechas;
  } finally { await puppeteerInstance.close({ silent: true }).catch(() => {}); }
}

export async function video(salida, alProgreso, serveUrl, cancelSignal) {
  serveUrl ??= await empaquetar();
  const comp = await selectComposition({ serveUrl, id: "Episodio" });
  await renderMedia({
    composition: comp, serveUrl, codec: "h264", outputLocation: salida, concurrency: null, cancelSignal,
    onProgress: ({ progress }) => alProgreso?.(progress),
  });
  return salida;
}
