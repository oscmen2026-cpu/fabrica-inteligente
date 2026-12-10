// Dibuja el ícono y la pantalla de inicio de KUK ART (assets/*.png) desde el logo de www/arte.js: node app/iconos.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const req = createRequire(path.join(AQUI, "..", "..", "package.json"));
const { openBrowser } = req("@remotion/renderer");
const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(AQUI, "www", "arte.js"), "utf8"), ctx);
const logo = (f) => ctx.window.ARTE.logo(f);
const fuente = pathToFileURL(path.join(AQUI, "www", "fuentes", "orbitron-900.woff2")).href;
const FONDO = "radial-gradient(circle at 50% 40%, #2a1060 0%, #07050f 70%)";
const P = {
  "icon-only": [1024, 1024, `<div style="width:100%;height:100%;background:${FONDO};display:grid;place-items:center"><div style="width:74%">${logo(false)}</div></div>`],
  "icon-foreground": [1024, 1024, `<div style="width:100%;height:100%;display:grid;place-items:center"><div style="width:56%">${logo(false)}</div></div>`],
  "icon-background": [1024, 1024, `<div style="width:100%;height:100%;background:${FONDO}"></div>`],
  "splash": [2732, 2732, `<div style="width:100%;height:100%;background:${FONDO};display:grid;place-items:center"><div style="text-align:center"><div style="width:700px;margin:auto">${logo(false)}</div>
     <div style="font:900 190px Orbitron;letter-spacing:20px;color:#f1ecff;margin-top:40px">KUK <span style="color:#ff6a1f;text-shadow:0 0 40px #ff6a1f">ART</span></div></div></div>`],
};
P["splash-dark"] = P.splash;
const SAL = path.join(AQUI, "assets"); fs.mkdirSync(SAL, { recursive: true });
const b = await openBrowser("chrome");
try {
  for (const [nombre, [w, h, html]] of Object.entries(P)) {
    const f = path.join(SAL, "_tmp.html");
    fs.writeFileSync(f, `<!doctype html><style>@font-face{font-family:Orbitron;font-weight:900;src:url(${fuente})}html,body{margin:0;width:${w}px;height:${h}px;background:transparent}svg{width:100%;height:auto;display:block}</style>${html}`);
    const page = await b.newPage({ context: () => null, logLevel: "error", indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => {} });
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await page.goto({ url: pathToFileURL(f).href, timeout: 150000 });
    await new Promise((ok) => setTimeout(ok, 800));
    const r = await page._client().send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false, ...(nombre === "icon-foreground" ? {} : {}) });
    fs.writeFileSync(path.join(SAL, nombre + ".png"), Buffer.from((r.value || r).data, "base64"));
    console.log("listo", nombre);
    await page.close();
  }
} finally { fs.rmSync(path.join(SAL, "_tmp.html"), { force: true }); await b.close({ silent: true }); }
