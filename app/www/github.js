// Habla con GitHub: lanza los flujos de la fábrica, sigue su avance y baja lo que dejan.
// La llave (token) se guarda solo en el celular.
(function () {
  const REPO = "oscmen2026-cpu/fabrica-inteligente";
  const nativo = () => !!window.Capacitor?.isNativePlatform?.();
  const HTTP = () => window.Capacitor?.Plugins?.CapacitorHttp;
  const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const token = () => localStorage.getItem("gh.token") || "";

  const cabeza = () => ({
    Authorization: `Bearer ${token()}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  });

  async function api(ruta, { metodo = "GET", cuerpo } = {}) {
    if (!token()) throw new Error("Primero pon tu llave de GitHub en Ajustes ⚙");
    const url = ruta.startsWith("http") ? ruta : `https://api.github.com/repos/${REPO}${ruta}`;
    const r = await fetch(url, { method: metodo, headers: { ...cabeza(), ...(cuerpo ? { "Content-Type": "application/json" } : {}) }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
    if (r.status === 401) throw new Error("GitHub no aceptó tu llave. Revísala en Ajustes ⚙");
    if (!r.ok) { const d = await r.json().catch(() => ({})); throw new Error(`GitHub respondió ${r.status}: ${d.message || "error"}`); }
    return r.status === 204 ? null : r.json();
  }

  /** lanza un flujo y devuelve el número de su corrida (se reconoce por «pedido» en su nombre) */
  async function lanzar(flujo, inputs) {
    const desde = Date.now() - 10 * 60000;
    await api(`/actions/workflows/${flujo}/dispatches`, { metodo: "POST", cuerpo: { ref: "main", inputs } });
    for (let i = 0; i < 40; i++) {
      await espera(3000);
      const d = await api(`/actions/workflows/${flujo}/runs?per_page=15&event=workflow_dispatch`);
      const run = (d.workflow_runs || []).find((r) => (r.display_title || "").includes(inputs.pedido) && new Date(r.created_at).getTime() > desde);
      if (run) return run.id;
    }
    throw new Error("GitHub no arrancó la fábrica. Prueba otra vez en un minuto.");
  }

  /** cómo va una corrida: { listo, ok, url, pct, etapa, texto, maquinas: {listas, total}, faltan (min) }
   *  etapa: "historia" | "voces" | "video" | "unir". El tiempo se calcula como en github-fabrica.mjs:
   *  un estimado total menos lo que va, corregido con cuántas máquinas ya terminaron. */
  async function avance(runId, inicio, estimadoMin) {
    const run = await api(`/actions/runs/${runId}`);
    const min = (Date.now() - inicio) / 60000;
    if (run.status === "completed") return { listo: true, ok: run.conclusion === "success", texto: run.conclusion, url: run.html_url };
    let etapa = "voces", texto = run.status === "queued" ? "En fila en GitHub" : "GitHub está trabajando", pct = 0.03, maquinas = null, faltan = null;
    try {
      const jobs = (await api(`/actions/runs/${runId}/jobs?per_page=50`)).jobs || [];
      const partes = jobs.filter((x) => /^Parte /.test(x.name));
      const listas = partes.filter((x) => x.status === "completed").length;
      const voces = jobs.find((x) => x.name === "Grabar voces");
      const unir = jobs.find((x) => x.name === "Unir video");
      const historia = jobs.find((x) => x.name === "Inventar historia");
      if (historia) {
        etapa = "historia";
        const paso = historia.steps?.find((s) => s.status === "in_progress")?.name || "";
        texto = /Gemini/.test(paso) ? "Gemini inventa la historia y se dibuja al personaje" : "Preparando la máquina";
        pct = /Gemini/.test(paso) ? 0.35 : historia.status === "completed" ? 0.95 : 0.12;
      } else if (unir && unir.status !== "queued") { etapa = "unir"; texto = "Uniendo el video"; pct = 0.93; faltan = 1; }
      else if (partes.length) {
        etapa = "video"; maquinas = { listas, total: partes.length };
        texto = "Las computadoras hacen el video";
        pct = 0.3 + 0.6 * (listas / partes.length);
        // todas las computadoras trabajan a la vez (~3.5 min cada una) y luego se une (~1.5 min)
        const arranque = Math.min(...partes.filter((x) => x.started_at).map((x) => new Date(x.started_at).getTime()));
        if (isFinite(arranque)) { const lleva = (Date.now() - arranque) / 60000; faltan = Math.max(1, Math.round(Math.max(0.5, 3.5 - lleva) + 1.5)); }
      } else if (voces) {
        etapa = "voces";
        texto = voces.status === "completed" ? "Preparando las computadoras" : voces.status === "in_progress" ? "Gemini graba las voces" : "En fila en GitHub";
        pct = voces.status === "completed" ? 0.27 : 0.06 + Math.min(0.18, min / estimadoMin * 0.5);
      }
    } catch {}
    pct = Math.min(0.97, Math.max(pct, Math.min(0.9, 0.04 + 0.86 * (min / estimadoMin) * 0.7)));
    if (faltan == null) faltan = Math.max(1, Math.round(estimadoMin - min));
    return { listo: false, etapa, texto, pct, maquinas, faltan };
  }

  const deBase64 = (b64) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };

  /** baja el zip de un artefacto y devuelve { "archivo": Uint8Array } */
  async function artefacto(runId, nombre) {
    const arts = await api(`/actions/runs/${runId}/artifacts`);
    const art = (arts.artifacts || []).find((a) => a.name === nombre);
    if (!art) throw new Error("GitHub terminó pero no dejó el resultado.");
    let bytes;
    if (nativo()) {
      // el celular lo baja directo (sin el límite de los navegadores); llega en base64
      // 1) GitHub contesta con un desvío a su almacén; 2) ese enlace se baja SIN la llave (el almacén la rechaza)
      const d = await HTTP().get({ url: art.archive_download_url, headers: cabeza(), disableRedirects: true, connectTimeout: 60000 });
      const h = d.headers || {}, ir = h.Location || h.location || Object.entries(h).find(([k]) => k.toLowerCase() === "location")?.[1];
      const r = ir ? await HTTP().get({ url: ir, responseType: "arraybuffer", readTimeout: 300000, connectTimeout: 60000 })
        : await HTTP().get({ url: art.archive_download_url, headers: cabeza(), responseType: "arraybuffer", readTimeout: 300000, connectTimeout: 60000 });
      if (r.status >= 400) throw new Error(`No pude bajar el resultado (${r.status})`);
      bytes = typeof r.data === "string" ? deBase64(r.data) : new Uint8Array(r.data);
    } else {
      const r = await fetch(art.archive_download_url, { headers: cabeza() });
      if (!r.ok) throw new Error(`No pude bajar el resultado (${r.status})`);
      bytes = new Uint8Array(await r.arrayBuffer());
    }
    return fflate.unzipSync(bytes);
  }

  async function probarLlave(t) {
    const r = await fetch(`https://api.github.com/repos/${REPO}`, { headers: { ...cabeza(), Authorization: `Bearer ${t}` } });
    if (!r.ok) throw new Error(r.status === 401 ? "Esa llave no sirve" : r.status === 404 ? "Esa llave no ve la fábrica" : `GitHub respondió ${r.status}`);
    return true;
  }

  window.GH = { api, lanzar, avance, artefacto, probarLlave, token, nativo };
})();
