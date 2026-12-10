// Nicho «Escape»: personaje atrapado en cueva o volcán, sube 10 pisos contestando preguntas. 3 videos (4+3+3).
// Todo pasa en GitHub: «escape-historia.yml» (Gemini inventa la historia y se dibuja al personaje)
// y «escape-video.yml» (Gemini graba las voces, varias máquinas hacen el video y se escriben los textos).
(function () {
  const VOCES = [
    ["Charon", "Hombre serio, de documental"], ["Puck", "Hombre alegre y juguetón"], ["Fenrir", "Hombre emocionado"],
    ["Orus", "Hombre firme"], ["Algenib", "Hombre grave"], ["Iapetus", "Hombre claro"], ["Umbriel", "Hombre relajado"],
    ["Kore", "Mujer firme"], ["Aoede", "Mujer suave"], ["Zephyr", "Mujer brillante"], ["Leda", "Mujer juvenil"],
    ["Sulafat", "Mujer cálida"], ["Despina", "Mujer tranquila"], ["Laomedeia", "Mujer animada"],
  ];
  const DEF = { narrador: "Fenrir", personaje: "Puck" };
  const LUGAR = { cueva: "🌊 Cueva que se inunda", volcan: "🌋 Volcán con lava" };
  const K = { lista: "escape.historias", trabajo: "escape.trabajo", voces: "escape.voces" };
  const historias = () => guardado.leer(K.lista, []);
  const ponHistorias = (l) => guardado.poner(K.lista, l);
  const trabajo = () => guardado.leer(K.trabajo, null);
  const ponTrabajo = (t) => guardado.poner(K.trabajo, t);
  const b64 = (s) => btoa(unescape(encodeURIComponent(s)));
  const texto = (u8) => new TextDecoder().decode(u8);

  // ---------- voces ----------
  const audio = new Audio();
  let sonando = "";
  function oir(sel, btn) {
    const nombre = document.getElementById(sel).value, n = VOCES.findIndex((v) => v[0] === nombre) + 1;
    document.querySelectorAll(".voz button").forEach((b) => b.classList.remove("suena"));
    if (sonando === sel + nombre && !audio.paused) { audio.pause(); sonando = ""; return; }
    audio.src = `voces/${String(n).padStart(2, "0")}-${nombre}.m4a`; audio.play(); sonando = sel + nombre; btn.classList.add("suena");
    audio.onended = () => btn.classList.remove("suena");
  }
  const opciones = (elegida) => VOCES.map(([n, d], i) => `<option value="${n}" ${n === elegida ? "selected" : ""}>${i + 1}. ${n} — ${d}</option>`).join("");
  const filaVoz = (id, titulo, elegida) => `<div><label class="campo" for="${id}">${titulo}</label>
    <div class="voz"><select id="${id}">${opciones(elegida)}</select><button type="button" aria-label="Escuchar" onclick="ESCAPE.oir('${id}', this)">▶</button></div></div>`;

  // ---------- pantalla ----------
  function abrir() {
    const v = { ...DEF, ...guardado.leer(K.voces, {}) };
    const t = trabajo();
    pintar(`
      <header class="barra"><button class="icono" onclick="ir('')" aria-label="Volver">←</button><h1 class="titulo-grande">ESCAPE <span>· 10 PISOS</span></h1></header>
      <main>
        <div class="panel">
          <h2>✨ Nueva historia</h2>
          <div class="dos">
            <div><label class="campo" for="idea">Personaje (si quieres)</label>
            <input type="text" id="idea" maxlength="120" placeholder="ej. un ajolote, una abeja, un minero" /></div>
            <div><label class="campo" for="tema">Tema de las preguntas (si quieres)</label>
            <input type="text" id="tema" maxlength="120" placeholder="ej. animales, México, matemáticas" /></div>
          </div>
          <div class="dos" style="margin-top:12px">${filaVoz("vNar", "🎙 Narrador", v.narrador)}${filaVoz("vPer", "😱 Personaje", v.personaje)}</div>
          <button class="btn grande" id="bNueva" onclick="ESCAPE.nueva()" ${t && !t.error ? "disabled" : ""}>Nueva historia</button>
        </div>
        <div id="trabajo"></div>
        <div class="historias" id="lista"></div>
      </main>`);
    ["vNar", "vPer"].forEach((id) => $("#" + id).addEventListener("change", () => guardado.poner(K.voces, { narrador: $("#vNar").value, personaje: $("#vPer").value })));
    pintarTrabajo();
    pintarLista();
  }

  function pintarTrabajo() {
    const caja = $("#trabajo"); if (!caja) return;
    const t = trabajo();
    if (!t) { caja.innerHTML = ""; return; }
    const hh = historias().find((y) => y.id === t.id)?.h, E = hh?.escenarios?.[(t.parte || 1) - 1];
    const lugar = E?.peligro?.color ? { colores: E.peligro.color } : hh?.lugar || "volcan";
    caja.innerHTML = t.error
      ? `<div class="panel mision error"><p>❌ ${esc(t.error)}</p><div class="fila">${t.url ? `<button class="btn chico" onclick="ESCAPE.verEnGitHub()">Ver en GitHub</button>` : ""}<button class="btn chico" onclick="ESCAPE.cerrarError()">Cerrar</button></div></div>`
      : misionHTML(t, ARTE.torreEscape(t.pct || 0.02, lugar));
    const b = $("#bNueva"); if (b) b.disabled = !!(t && !t.error);
  }

  function bloqueTextos(id, n, tx) {
    if (!tx) return "";
    const fila = (nombre, valor) => `<div class="t"><b>${nombre}</b><button class="btn chico" onclick="ESCAPE.copiar('${id}',${n},'${nombre}')">📋 Copiar</button></div><p>${esc(valor)}</p>`;
    return `<div class="textos">${fila("Título", tx.titulo)}${fila("Descripción", tx.descripcion)}${fila("Hashtags", tx.hashtags.join(" "))}${fila("Etiquetas", tx.etiquetas.join(", "))}</div>`;
  }
  const todoJunto = (tx) => `${tx.titulo}\n\n${tx.descripcion}\n\n${tx.hashtags.join(" ")}`;

  function pintarLista() {
    const caja = $("#lista"); if (!caja) return;
    const t = trabajo(), ocupado = !!(t && !t.error);
    const l = historias();
    caja.innerHTML = l.map((x) => {
      const h = x.h, sig = [0, 1, 2].find((i) => !x.partes[i]?.video);
      const partes = [1, 2, 3].map((n) => {
        const p = x.partes[n - 1];
        if (p?.video) {
          const pub = p.pub || {};
          return `<div class="parte lista"><b class="n">VIDEO ${n} DE 3</b> <span class="ok">✔ listo</span>
            <video src="${esc(verArchivo(p.video))}" controls playsinline preload="metadata" ${x.foto ? `poster="${esc(verArchivo(x.foto))}"` : ""}></video>
            ${bloqueTextos(x.id, n, p.textos)}
            <b style="font-size:14px;color:var(--suave)">PUBLICAR</b>
            <div class="redes">
              <button class="red yt ${pub.youtube ? "hecho" : ""}" onclick="ESCAPE.publicar('${x.id}',${n},'youtube')">${pub.youtube ? "✔ YouTube" : "YouTube"}</button>
              <button class="red fb ${pub.facebook ? "hecho" : ""}" onclick="ESCAPE.publicar('${x.id}',${n},'facebook')">${pub.facebook ? "✔ Facebook" : "Facebook"}</button>
              <button class="red tt ${pub.tiktok ? "hecho" : ""}" onclick="ESCAPE.publicar('${x.id}',${n},'tiktok')">${pub.tiktok ? "✔ TikTok" : "TikTok"}</button>
            </div>
            <div class="fila" style="margin-top:8px"><button class="btn chico" onclick="ESCAPE.parte('${x.id}',${n})" ${ocupado ? "disabled" : ""}>🔁 Hacerlo otra vez</button></div></div>`;
        }
        if (n - 1 === sig) return `<div class="parte"><b class="n">VIDEO ${n} DE 3</b><div style="margin-top:10px"><button class="btn grande" onclick="ESCAPE.parte('${x.id}',${n})" ${ocupado ? "disabled" : ""}>▶ Hacer video ${n}</button></div></div>`;
        return `<div class="parte apagada"><b class="n">VIDEO ${n} DE 3</b><div class="ayuda" style="margin:6px 0 0">Primero el video ${n - 1}</div></div>`;
      }).join("");
      const sinVideos = !x.partes.some((p) => p?.video);
      return `<article class="panel historia">
        ${x.foto ? `<img class="foto" src="${esc(verArchivo(x.foto))}" alt="${esc(h.nombre)}">` : `<div class="foto"></div>`}
        <div>
          <div class="quien">${esc(h.nombre)}</div>
          <div class="de">${esc((h.titulo || []).join(" "))}<br>${h.escenarios?.length ? esc(h.escenarios.map((e) => e.nombre).join(" → ")) : LUGAR[h.lugar] || ""}</div>
          ${sinVideos ? `<div class="fila" style="margin-bottom:10px">
              <button class="btn chico" onclick="ESCAPE.otro('${x.id}', true)" ${ocupado ? "disabled" : ""}>🔄 Hacer otro</button>
              <button class="btn chico" onclick="ESCAPE.otro('${x.id}', false)" ${ocupado ? "disabled" : ""}>🎲 Otra historia</button>
            </div>` : ""}
          <div class="ayuda" style="margin:0">🎙 ${esc(h.voces?.narrador || DEF.narrador)} · 😱 ${esc(h.voces?.personaje || DEF.personaje)}
            ${sinVideos ? ` · <a href="#" onclick="ESCAPE.cambiarVoces('${x.id}');return false">usar las voces de arriba</a>` : ""}</div>
          <div class="fila" style="margin-top:10px"><button class="btn chico" onclick="ESCAPE.borrar('${x.id}')" aria-label="Borrar historia">🗑 Borrar</button></div>
        </div>
        <div class="partes">${partes}</div>
      </article>`;
    }).join("") || `<div class="panel vacio">Todavía no hay historias.<br>Pulsa <b>NUEVA HISTORIA</b>.</div>`;
  }

  // ---------- acciones ----------
  const voces = () => ({ narrador: $("#vNar")?.value || DEF.narrador, personaje: $("#vPer")?.value || DEF.personaje });

  async function empezar(t, flujo, inputs) {
    ponTrabajo({ ...t, msg: "Pidiendo a GitHub…", pct: 0.02, inicio: Date.now() });
    pintarTrabajo(); pintarLista();
    try {
      const run = await GH.lanzar(flujo, inputs);
      ponTrabajo({ ...trabajo(), run, msg: "GitHub arrancó la fábrica" });
      seguir();
    } catch (e) { falla(e); }
  }
  function falla(e, url) { ponTrabajo({ ...(trabajo() || {}), error: e.message || String(e), url }); pintarTrabajo(); pintarLista(); }

  function nueva(idea = $("#idea")?.value.trim() || "", reemplaza = null, tema = $("#tema")?.value.trim() || "") {
    if (DEMO) return aviso("Modo muestra");
    const v = voces(), pedido = `h${Date.now().toString(36)}`;
    empezar({ tipo: "historia", pedido, reemplaza, idea, estimado: 3 }, "escape-historia.yml", { pedido, idea: idea.slice(0, 120), tema: tema.slice(0, 120), narrador: v.narrador, personaje: v.personaje,
      // todo lo que ya salió (lugares y preguntas de todas las historias) para que GitHub no lo repita
      evita: [...new Set(historias().flatMap((y) => (y.h?.escenarios || []).map((e) => e.nombre)).filter(Boolean))].join("|").slice(0, 1500),
      preguntas: historias().flatMap((y) => (y.h?.preguntas || []).map((q) => String(q.pregunta || "").replace(/\|/g, " "))).filter(Boolean).join("|").slice(-6000) });
  }
  function otro(id, mismaIdea) {
    const x = historias().find((y) => y.id === id);
    nueva(mismaIdea ? x?.h?.idea || "" : "", id, mismaIdea ? x?.h?.tema || "" : "");
  }
  function parte(id, n) {
    if (DEMO) return aviso("Modo muestra");
    const x = historias().find((y) => y.id === id); if (!x) return;
    const pedido = `${id}-p${n}-${Date.now().toString(36).slice(-4)}`;
    empezar({ tipo: "parte", pedido, id, parte: n, estimado: 7 }, "escape-video.yml", { pedido, parte: String(n), historia: b64(JSON.stringify(x.h)) });
  }

  let siguiendo = false;
  async function seguir() {
    if (siguiendo) return; siguiendo = true;
    try {
      for (;;) {
        const t = trabajo();
        if (!t || t.error || !t.run) break;
        let a;
        try { a = await GH.avance(t.run, t.inicio, t.estimado); }
        catch (e) { a = { listo: false, texto: "Sin conexión, reintentando…", pct: t.pct }; }
        if (!a.listo) {
          ponTrabajo({ ...trabajo(), msg: a.texto, pct: a.pct, etapa: a.etapa, faltan: a.faltan, maquinas: a.maquinas });
          pintarTrabajo();
          await new Promise((ok) => setTimeout(ok, 8000));
          continue;
        }
        if (!a.ok) { falla(new Error(`La fábrica de GitHub falló (${a.texto}).`), a.url); break; }
        ponTrabajo({ ...t, msg: "Bajando al celular…", pct: 0.98 }); pintarTrabajo();
        try { t.tipo === "historia" ? await recibirHistoria(t) : await recibirParte(t); ponTrabajo(null); aviso("✅ ¡Listo!"); avisoListo(t); }
        catch (e) { falla(e); }
        pintarTrabajo(); pintarLista();
        break;
      }
    } finally { siguiendo = false; }
  }

  async function recibirHistoria(t) {
    const f = await GH.artefacto(t.run, "historia");
    const h = JSON.parse(texto(f["historia.json"]));
    const foto = f["foto.jpg"] ? await guardarArchivo(`escape/${h.id}/foto.jpg`, f["foto.jpg"]) : "";
    let l = historias();
    if (t.reemplaza) { l = l.filter((y) => y.id !== t.reemplaza); borrarCarpeta(`escape/${t.reemplaza}`); }
    ponHistorias([{ id: h.id, h, foto, partes: [null, null, null], creada: Date.now() }, ...l]);
  }
  async function recibirParte(t) {
    const f = await GH.artefacto(t.run, "video");
    if (!f["video.mp4"]) throw new Error("GitHub no dejó el video.");
    const video = await guardarArchivo(`escape/${t.id}/parte${t.parte}-${Date.now().toString(36)}.mp4`, f["video.mp4"]);
    const textos = f["textos.json"] ? JSON.parse(texto(f["textos.json"])) : null;
    const l = historias(), x = l.find((y) => y.id === t.id);
    if (!x) return;
    x.partes[t.parte - 1] = { video, textos, pub: {} };
    ponHistorias(l);
  }
  function avisoListo(t) {
    P().LocalNotifications?.schedule?.({ notifications: [{ id: Date.now() % 100000, title: "KUK ART 🏆", body: t.tipo === "historia" ? "La historia nueva está lista" : `El video ${t.parte} está listo` }] }).catch(() => {});
  }

  function cambiarVoces(id) {
    const l = historias(), x = l.find((y) => y.id === id); if (!x) return;
    x.h.voces = voces(); ponHistorias(l); pintarLista(); aviso("✔ Voces cambiadas");
  }
  function borrar(id) {
    const x = historias().find((y) => y.id === id);
    if (!confirm(`¿Borrar la historia de ${x?.h?.nombre || "este personaje"}?`)) return;
    ponHistorias(historias().filter((y) => y.id !== id)); borrarCarpeta(`escape/${id}`); pintarLista();
  }
  function copiarTexto(id, n, nombre) {
    const tx = historias().find((y) => y.id === id)?.partes[n - 1]?.textos; if (!tx) return;
    copiar({ "Título": tx.titulo, "Descripción": tx.descripcion, "Hashtags": tx.hashtags.join(" "), "Etiquetas": tx.etiquetas.join(", ") }[nombre], nombre);
  }
  async function publicar(id, n, red) {
    const l = historias(), x = l.find((y) => y.id === id), p = x?.partes[n - 1]; if (!p) return;
    try {
      if (red === "tiktok") {
        // TikTok no deja publicar solo: se copia el texto y se abre TikTok con el video
        await copiar(todoJunto(p.textos || { titulo: "", descripcion: "", hashtags: [] }), "Texto para TikTok");
        if (!NATIVO()) return;
        await P().Share.share({ title: p.textos?.titulo || "", files: [p.video], dialogTitle: "Escoge TikTok" });
        if (confirm("¿Ya lo publicaste en TikTok?")) { p.pub = { ...(p.pub || {}), tiktok: Date.now() }; ponHistorias(l); pintarLista(); }
        return;
      }
      const PUB = window.PUBLICAR?.[red];
      if (!PUB?.conectado()) return aviso(`Primero conecta ${red === "youtube" ? "YouTube" : "Facebook"} en ⚙ Ajustes`);
      if (!confirm(`¿Publicar el video ${n} en ${red === "youtube" ? "YouTube" : "Facebook"}?`)) return;
      aviso("Subiendo…");
      const r = await PUB.subir({ video: p.video, textos: p.textos });
      p.pub = { ...(p.pub || {}), [red]: r || Date.now() }; ponHistorias(l); pintarLista(); aviso("✅ Publicado");
    } catch (e) { aviso(e.message || "No se pudo"); }
  }

  // modo muestra (en la computadora, ?demo) para ver el diseño
  async function cargarDemo() {
    if (!window.DEMO_DATOS) await new Promise((ok) => { const s = document.createElement("script"); s.src = "demo/demo.js"; s.onload = ok; document.head.appendChild(s); });
    const { h, tx } = window.DEMO_DATOS;
    ponHistorias([{ id: "don-beto-demo", h: { ...h, id: "don-beto-demo", voces: DEF }, foto: "demo/foto.jpg", partes: [{ video: "demo/parte1.mp4", textos: tx, pub: { tiktok: 1 } }, null, null] }]);
    ponTrabajo(/trabajo/.test(location.search) ? { tipo: "parte", id: "don-beto-demo", etapa: "video", msg: "Las computadoras hacen el video", pct: 0.62, faltan: 3, maquinas: { listas: 3, total: 4 } } : null);
  }

  registrarNicho({
    id: "escape", nombre: "Escape", lema: "10 pisos · 3 videos",
    chip: () => { const n = historias().length; return n ? `${n} historia${n > 1 ? "s" : ""}` : "nuevo"; },
    abrir,
    alAbrirApp: () => {
      if (DEMO) return cargarDemo().then(() => location.hash && pantalla());
      seguir();
      P().App?.addListener?.("resume", seguir);
    },
  });
  window.ESCAPE = { oir, nueva, otro, parte, cambiarVoces, borrar, publicar, copiar: copiarTexto,
    cerrarError: () => { ponTrabajo(null); pintarTrabajo(); pintarLista(); },
    verEnGitHub: () => { const u = trabajo()?.url; if (u) window.open(u, "_blank"); } };
})();
