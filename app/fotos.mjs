// Saca fotos de las pantallas (modo muestra) con el navegador de Remotion: node app/fotos.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
// usa el Remotion del generador (carpeta de arriba de fabrica-github)
const req = createRequire(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "package.json"));
const { openBrowser } = req("@remotion/renderer");
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const U = pathToFileURL(path.join(AQUI, "www", "index.html")).href;
const SAL = path.join(AQUI, "fotos"); fs.mkdirSync(SAL, { recursive: true });
const FOTOS = [
  ["1-inicio-celular", "?demo", 412, 915, 2, false],
  ["2-escape-celular", "?demo#escape", 412, 915, 2, true],
  ["3-trabajando-celular", "?demo=trabajo#escape", 412, 915, 2, true],
  ["4-inicio-tablet", "?demo", 1280, 800, 1, true],
  ["5-escape-tablet", "?demo#escape", 1280, 800, 1, true],
];
const b = await openBrowser("chrome", { chromiumOptions: { disableWebSecurity: true } });
try {
  for (const [nombre, q, w, h, esc, todo] of FOTOS) {
    const page = await b.newPage({ context: () => null, logLevel: "error", indent: false, pageIndex: 0, onBrowserLog: (l) => console.log("  navegador:", l.text), onLog: () => {} });
    await page.setViewport({ width: w, height: h, deviceScaleFactor: esc });
    await page.goto({ url: U + q, timeout: 150000 });
    await new Promise((ok) => setTimeout(ok, 1500));
    const alto = todo ? await page.evaluate(() => document.documentElement.scrollHeight) : h;
    const r = await page._client().send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: alto, scale: 1 } });
    fs.writeFileSync(path.join(SAL, nombre + ".png"), Buffer.from((r.value || r).data, "base64"));
    console.log("foto", nombre, alto);
    await page.close();
  }
} finally { await b.close({ silent: true }); }
