// La app: pantalla de inicio con una tarjeta por nicho, ajustes y utilidades comunes.
// Para sumar un nicho nuevo: crea nichos/<id>.js que llame a registrarNicho({...}) y agrégalo en index.html.
const $ = (s, el = document) => el.querySelector(s);
const esc = (x) => String(x ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const P = () => window.Capacitor?.Plugins || {};
const NATIVO = () => !!window.Capacitor?.isNativePlatform?.();
const DEMO = !NATIVO() && /demo/.test(location.search);

// ---------- guardar en el celular ----------
const guardado = {
  leer: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  poner: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};
const aBase64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
/** guarda bytes en la memoria de la app y devuelve una dirección que <video>/<img> pueden abrir */
async function guardarArchivo(ruta, bytes) {
  if (!NATIVO()) return URL.createObjectURL(new Blob([bytes]));
  const { Filesystem } = P();
  await Filesystem.writeFile({ path: ruta, data: aBase64(bytes), directory: "DATA", recursive: true });
  const { uri } = await Filesystem.getUri({ path: ruta, directory: "DATA" });
  return uri;
}
async function borrarCarpeta(ruta) { if (NATIVO()) await P().Filesystem.rmdir({ path: ruta, directory: "DATA", recursive: true }).catch(() => {}); }
const verArchivo = (uri) => (uri && uri.startsWith("file:") ? window.Capacitor.convertFileSrc(uri) : uri);

// ---------- pequeños avisos ----------
let tAviso;
function aviso(txt) { const a = $("#aviso"); a.textContent = txt; a.hidden = false; clearTimeout(tAviso); tAviso = setTimeout(() => (a.hidden = true), 2200); }
async function copiar(texto, quien) {
  try { if (P().Clipboard) await P().Clipboard.write({ string: texto }); else await navigator.clipboard.writeText(texto); aviso(`✔ ${quien || "Texto"} copiado`); }
  catch { aviso("No pude copiar"); }
}

// ---------- progreso estilo «cargando nivel» (lo usan todos los nichos) ----------
const NIVELES = [["historia", "📜", "Historia"], ["voces", "🎙", "Voces"], ["video", "🎬", "Video"], ["listo", "🏆", "Listo"]];
/** t = trabajo guardado { tipo, etapa, pct, faltan, maquinas, msg }; escena = dibujo del nicho para ese porcentaje */
function misionHTML(t, escena = "") {
  const orden = NIVELES.map((n) => n[0]);
  const etapa = t.tipo === "historia" ? "historia" : t.etapa === "unir" ? "video" : t.etapa || "voces";
  const iAhora = orden.indexOf(etapa);
  const pct = Math.round((t.pct || 0.02) * 100);
  const m = t.maquinas;
  return `<div class="panel mision">
    <div class="arriba"><div class="que">Nivel ${iAhora + 1} de 4<b id="mQue">${esc(t.msg || "Empezando…")}</b></div><div class="pct" id="mPct">${pct}<small>%</small></div></div>
    <div class="xp"><i id="mXp" style="width:${pct}%"></i></div>
    ${escena ? `<div class="escena-prog" id="mEscena">${escena}</div>` : ""}
    <div class="niveles">${NIVELES.map(([id, ic, nombre], i) => `<div class="nivel ${i < iAhora ? "hecho" : i === iAhora ? "ahora" : ""}"><span class="ic">${i < iAhora ? "✔" : ic}</span><span>${nombre}</span></div>`).join("")}</div>
    <div class="datos">
      <div class="dato"><small>Tiempo</small>⏱ ${t.faltan ? (t.faltan <= 1 ? "ya casi" : `faltan como ${t.faltan} min`) : "calculando…"}</div>
      <div class="dato"><small>Computadoras</small>${m ? `${m.listas} de ${m.total} listas<div class="maquinas">${Array.from({ length: m.total }, (_, i) => `<i class="${i < m.listas ? "on" : "va"}"></i>`).join("")}</div>` : t.etapa === "unir" ? "uniendo el video" : "1 trabajando"}</div>
    </div>
    <p class="nota">Puedes salir de la app: GitHub sigue trabajando. Te aviso con una notificación cuando esté listo.</p>
  </div>`;
}

// ---------- nichos ----------
const NICHOS = [];
function registrarNicho(n) { NICHOS.push(n); }
// los que vienen después: se ven en gris con «pronto»
const PRONTO = [
  { id: "granja", nombre: "Tú que eres inteligente", lema: "Construye un sistema real paso a paso" },
  { id: "vuelta", nombre: "La vuelta de tu vida", lema: "Historias en primera persona" },
  { id: "idiomas", nombre: "Idiomas 30 días", lema: "Frases para viajar" },
];

// ---------- pantallas ----------
function pintar(html) { $("#app").innerHTML = html; window.scrollTo(0, 0); }
function ir(ruta) { location.hash = ruta; }
function pantalla() {
  const r = location.hash.replace(/^#\/?/, "");
  if (r === "ajustes") return ajustes();
  const n = NICHOS.find((x) => x.id === r);
  if (n) return n.abrir();
  return inicio();
}
window.addEventListener("hashchange", pantalla);

function inicio() {
  const vivos = NICHOS.map((n) => `
    <button class="nicho vivo" onclick="ir('${n.id}')" aria-label="Abrir ${esc(n.nombre)}"><div class="dentro">
      <div class="arte">${ARTE[n.arte || n.id]()}</div>
      <div class="chips"><span class="chip ya">● Listo</span>${n.chip ? `<span class="chip">${esc(n.chip())}</span>` : ""}</div>
      <div class="info"><div class="nombre">${esc(n.nombre)}</div><div class="lema">${esc(n.lema)}</div></div>
      <span class="jugar">JUGAR ▶</span>
    </div></button>`).join("");
  const pronto = PRONTO.map((n) => `
    <div class="nicho pronto" aria-disabled="true"><div class="dentro">
      <div class="arte">${ARTE[n.id]()}</div>
      <div class="chips"><span class="chip">🔒 Pronto</span></div>
      <div class="info"><div class="nombre">${esc(n.nombre)}</div><div class="lema">${esc(n.lema)}</div></div>
    </div></div>`).join("");
  pintar(`
    <header class="barra"><div class="marca"><img src="img/emblema.png" alt=""><b>KUK <i>ART</i></b></div><button class="icono" onclick="ir('ajustes')" aria-label="Ajustes">⚙</button></header>
    <main>
      ${GH.token() || DEMO ? "" : `<div class="panel mision error"><p>Primero conecta GitHub: pulsa ⚙ arriba.</p></div>`}
      <p class="saludo">Hola, <b>Oscar</b>. ¿Qué video hacemos hoy?</p>
      <section class="nichos">${vivos}${pronto}</section>
    </main>`);
}

function ajustes() {
  pintar(`
    <header class="barra"><button class="icono" onclick="ir('')" aria-label="Volver">←</button><h1 class="titulo-grande">AJUSTES</h1></header>
    <main style="max-width:720px">
      <div class="panel">
        <h2>GitHub (la fábrica)</h2>
        <p class="ayuda">Tu llave de GitHub. Se guarda solo en este celular. ${GH.token() ? '<span class="ok">✔ Conectado</span>' : ""}</p>
        <input type="password" id="token" placeholder="github_pat_…" value="${esc(GH.token())}" autocomplete="off" />
        <div class="fila" style="margin-top:10px"><button class="btn verde" onclick="guardarToken()">Guardar</button></div>
      </div>
      <div class="panel">
        <h2>YouTube</h2>
        <p class="ayuda">Para publicar solo en tu canal. Llega en el siguiente paso.</p>
        <button class="btn" disabled>Conectar YouTube</button>
      </div>
      <div class="panel">
        <h2>Facebook</h2>
        <p class="ayuda">Para publicar solo en tu página. Llega en el siguiente paso.</p>
        <button class="btn" disabled>Conectar Facebook</button>
      </div>
      <p class="ayuda" style="text-align:center">TikTok no deja publicar solo: la app abre TikTok con el video y el texto ya copiado.</p>
    </main>`);
}
async function guardarToken() {
  const t = $("#token").value.trim();
  try { await GH.probarLlave(t); localStorage.setItem("gh.token", t); aviso("✔ GitHub conectado"); ir(""); }
  catch (e) { aviso(e.message); }
}

// arranque
document.addEventListener("DOMContentLoaded", () => {
  P().App?.addListener?.("backButton", () => { if (location.hash && location.hash !== "#") history.back(); else P().App.exitApp(); });
  NICHOS.forEach((n) => n.alAbrirApp?.());
  pantalla();
});
