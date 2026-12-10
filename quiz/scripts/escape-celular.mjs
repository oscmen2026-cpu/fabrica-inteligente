// El «Escape» desde el celular (app KUK ART): lo que en la laptop hace quiz/motor/escape.mjs (Gemini inventa, Gemini graba
// las voces, se escriben los textos) aquí pasa en GitHub. Si cambia el prompt o los datos del video en escape.mjs, cámbialos aquí también.
//   MODO=historia → PERSONAJE_IDEA, TEMA, EVITA, NARRADOR, PERSONAJE → out/historia.json y out/foto.jpg
//   MODO=plan     → HISTORIA (json en base64), PARTE → ep, carpeta y llave de caché de las voces (GITHUB_OUTPUT)
//   MODO=voces    → HISTORIA, PARTE → escape/<id>-p<n>.json, voces en motor/public/escape/<id>/p<n>/ y out/textos.json
// Las llaves de Gemini llegan en el secreto GEMINI_API_KEY (una o varias, separadas por renglón, coma o espacio).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { pideNoRepetir, cambiaRepetidas, revisaEscenarios } from "../motor/escape-reglas.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(RAIZ, "out");
const PUB = path.join(RAIZ, "motor", "public");
const PARTES = [[0, 4], [4, 7], [7, 10]];
const VOCES_DEF = { narrador: "Fenrir", personaje: "Puck" };
const VOCES_OK = ["Charon", "Puck", "Fenrir", "Orus", "Algenib", "Iapetus", "Umbriel", "Kore", "Aoede", "Zephyr", "Leda", "Sulafat", "Despina", "Laomedeia"];
const CLAVES = String(process.env.GEMINI_API_KEY || "").split(/\r?\n/).filter((l) => !l.trim().startsWith("#")).flatMap((l) => l.split(/[\s,;]+/)).filter((c) => c.length > 20);
if (!CLAVES.length) throw new Error("Falta el secreto GEMINI_API_KEY en el repositorio");
const agotadas = new Set();
const vivas = () => CLAVES.filter((c) => !agotadas.has(c));
const diario = (m) => /per ?day|PerDay|daily/i.test(m);
const leer = (p, d) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return d; } };
const guarda = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o, null, 1)); };
const slug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
const salida = (k, v) => { if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); };
fs.mkdirSync(OUT, { recursive: true });

/** llama a Gemini probando modelos y llaves; tipo "texto" devuelve el JSON, "voz" el audio */
async function gemini(modelos, cuerpo, sacar) {
  let ultimo = "";
  for (let vuelta = 0; vuelta < 4; vuelta++) {
    let cupo = false;
    for (const clave of vivas()) {
      let cupoLlave = false;
      for (const m of modelos) {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(clave)}`, {
          method: "POST", headers: { "content-type": "application/json" }, signal: AbortSignal.timeout(180000), body: JSON.stringify(cuerpo),
        }).catch((e) => ({ ok: false, status: 0, json: async () => ({ error: { message: e.message } }) }));
        const d = await r.json().catch(() => ({}));
        if (r.ok) { const x = sacar(d); if (x) return x; ultimo = `${m}: respuesta vacía o inválida`; continue; }
        ultimo = `${m}: ${d?.error?.message || `HTTP ${r.status}`}`;
        if (r.status === 400 && /api key/i.test(ultimo)) { agotadas.add(clave); break; }
        if (r.status === 429) cupoLlave = true;
      }
      if (cupoLlave && diario(ultimo)) { agotadas.add(clave); console.log("Una llave de Gemini se quedó sin cupo hoy, sigo con otra…"); continue; }
      if (cupoLlave) cupo = true;
      break;
    }
    if (!vivas().length) throw new Error("Se acabó el cupo de Gemini de hoy en todas tus llaves. " + ultimo);
    if (!cupo) break;
    console.log("Gemini pide esperar (límite por minuto)…");
    await espera(45000);
  }
  throw new Error(`Gemini no respondió. ${ultimo}`);
}
const MODELOS_TEXTO = ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.5-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"];
const geminiJSON = (texto) => gemini(MODELOS_TEXTO, { contents: [{ parts: [{ text: texto }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.9 } }, (d) => {
  const res = (d?.candidates?.[0]?.content?.parts ?? []).map((p) => p.text || "").join("").replace(/^```(json)?/i, "").replace(/```\s*$/, "").trim();
  try { return JSON.parse(res); } catch { const x = res.match(/\{[\s\S]*\}/); try { return x ? JSON.parse(x[0]) : null; } catch { return null; } }
});

// ---------- la historia (igual que quiz/motor/escape.mjs) ----------
const NOMBRE_LUGAR = { cueva: "una cueva", volcan: "un volcán", barco: "un barco que se hunde", pantano: "un pantano", piramide: "una pirámide", hielo: "una cueva de hielo" };
const PIDE = ({ personaje, tema, evita = [], usadas = [], corrige = "" }) => `Inventa una historia para un video corto vertical en español de México (TikTok), tipo "escape con preguntas".
Un personaje queda atrapado en un lugar que se llena de peligro que sube desde abajo.
Para escapar sube una torre de 10 pisos: en cada piso contesta una pregunta (siempre acierta).
PERSONAJE: ${personaje ? `lo escogió Oscar: «${personaje}». Respétalo tal cual (si es un animal, insecto o cosa, el personaje ES ese animal; ponle un nombre chistoso que lo diga, ej. "Ajolote Pepe", "Abeja Chela").` : "invéntalo tú: ORIGINAL (no famoso, no de caricaturas ni series)."}
TEMA DE LAS PREGUNTAS: ${tema ? `«${tema}». TODAS las 10 preguntas son de ese tema.` : "cultura general variada."}
LUGAR: NO hay lista: INVÉNTALO a partir de la historia y del personaje (dónde tendría sentido que quede atrapado: un ajolote en un canal que se seca y se llena de lodo, una abeja en un panal que se llena de miel, un minero en una mina que se inunda, un pirata en un barco que se hunde, un panadero en un horno con masa que sube…). El lugar es una torre de cuartos y desde abajo sube "el peligro" (un líquido o algo que sube: agua, lava, lodo, miel, arena, chocolate, nieve…) y en el peligro vive un bicho que salta (piraña, cocodrilo, tiburón, abeja reina, gusano…).${evita.length ? ` Tiene que ser MUY distinto de estos que ya salieron: ${evita.join("; ")}.` : ""}
Son 3 VIDEOS y cada video pasa en un LUGAR DISTINTO: la historia avanza (ej. abeja: 1 el panal se llena de miel, 2 escapa al tronco hueco del árbol y sube la lluvia, 3 llega a la flor gigante y sube el rocío). Los 3 lugares con colores MUY distintos entre sí y con forma de subir distinta ("subida": escalera|cuerda|liana|escalones|tubo|elevador, sin repetir). El título y el gancho de cada parte hablan de SU lugar.
Describe cada uno en "escenarios" con colores bonitos que combinen y se vean bien en dibujo animado (paredes claras, peligro de color fuerte que contraste).
Reglas:
- Preguntas para todo público, de FÁCIL (1) a DIFÍCIL (10), datos 100% verdaderos y verificables, sin política ni religión.
- 3 opciones cortas (máx 14 letras cada una), solo UNA correcta; la correcta en posiciones variadas (0, 1 o 2), no siempre la misma.
- Frases del personaje MUY cortas (máx 4 palabras), chistosas, de mexicano asustado, sin groserías.
- El narrador emocionado, frases cortas.
CÓMO SE VE: si el personaje es una PERSONA llena "look" y pon "bicho": null. Si es ANIMAL, INSECTO o criatura, pon "look": null y llena "bicho" con las piezas que más se parezcan (ej. ajolote: forma redondo, color rosa, branquias, cola pez; abeja: insecto, amarillo, rayas negras, antenas, alas insecto, aguijon, patas 6; gato: orejas gato, bigotes, cola larga; pollito: pico, alas pajaro; rana: verde, manchas, boca normal).
Devuelve SOLO este JSON:
{
 "nombre": "nombre corto y chistoso",
 "mujer": false,
 "look": {"cuerpo": "normal|gordito|flaco|alto|nino|abuelo|senora|joven", "peinado": "puntas|calvo|canoso|chongo|coleta|rizado|cresta|largo|raya|trenzas|copete", "sombrero": "nada|gorra|vaquero|gorro|boina|palma", "lentes": false, "bigote": false, "barba": false, "camisa": "#RRGGBB color vivo", "pantalon": "#RRGGBB"},
 "bicho": {"forma": "redondo|alto|gusano|insecto", "color": "#RRGGBB", "color2": "#RRGGBB panza clara", "patron": "nada|rayas|manchas|puntos", "colorPatron": "#RRGGBB", "orejas": "nada|gato|perro|conejo|oso|raton", "cabeza": "nada|antenas|cuernos|branquias|cresta|melena", "alas": "nada|insecto|pajaro|murcielago", "cola": "nada|larga|esponjada|pez|enrollada|aguijon", "boca": "normal|pico|hocico|trompa", "patas": 2, "bigotes": false},
 "quiz": "de qué es el quiz para la portada, en mayúsculas, máx 3 palabras, ej. DE MATEMÁTICAS, DE CULTURA GENERAL, DE ANIMALES, DE MÉXICO",
 "escenarios": [{"nombre": "nombre del lugar, ej. Mina abandonada", "paredes": ["#RRGGBB", "#RRGGBB", "#RRGGBB", "#RRGGBB"], "roca": ["#RRGGBB oscuro", "#RRGGBB"], "textura": "roca|tablas|ladrillos|tronco|hielo|metal", "adorno": "cristal|ojo_de_buey|liana|jeroglifico|carambano|telarana|ventana|tuberia|cadena|hongo", "colorAdorno": "#RRGGBB", "luz": "antorcha|lampara|nada", "peligro": {"que": "agua|lava|lodo|miel|arena|chocolate|…", "lava": false, "color": ["#RRGGBB claro arriba", "#RRGGBB oscuro abajo"], "espuma": "#RRGGBB"}, "bicho": {"forma": "redondo|alto|gusano|insecto", "color": "#RRGGBB", "color2": "#RRGGBB", "patron": "nada|rayas|manchas|puntos", "colorPatron": "#RRGGBB", "orejas": "nada|gato|perro|conejo|oso|raton", "cabeza": "nada|antenas|cuernos|branquias|cresta|melena", "alas": "nada|insecto|pajaro|murcielago", "cola": "nada|larga|esponjada|pez|enrollada|aguijon", "boca": "normal|pico|hocico|trompa", "patas": 2, "bigotes": false}, "cielo": ["#RRGGBB arriba", "#RRGGBB", "#RRGGBB abajo"], "subida": "escalera|cuerda|liana|escalones|tubo|elevador", "portada": {"forma": "volcan|cueva|barco|piramide|castillo|edificio|mina|casa|arbol|iceberg (lo que más se parezca al lugar, se dibuja grande en la portada)", "color": "#RRGGBB"}}, {"…lugar del video 2…"}, {"…lugar del video 3…"}],
 "titulo": ["¡LA CUEVA", "SE INUNDA!"],
 "portada": [["título de la PORTADA de la parte 1: 2 renglones cortos (máx 3 palabras cada uno) que den miedo y curiosidad, ej. ¡DON BETO", "CAYÓ AL VOLCÁN!"], ["parte 2, distinto", "..."], ["parte 3, distinto", "..."]],
 "gancho": ["frase del narrador para la parte 1, MÁXIMO 6 palabras, ej. ¡Don Chuy quedó atrapado!", "para la parte 2", "para la parte 3"],
 "grito": ["grito del personaje al empezar cada parte, MÁXIMO 3 palabras", "...", "..."],
 "finales": [{"voz": "suspenso del narrador al terminar la parte 1, máx 16 palabras, que deje con ganas de la parte 2", "texto": ["2 renglones", "cortos en mayúsculas"], "arriba": "arana|murcielagos|monstruo"}, {"voz": "...", "texto": ["...", "..."], "arriba": "..."}, {"voz": "festejo final del narrador cuando escapa, máx 14 palabras", "texto": ["", ""], "arriba": "arana"}],
 "preguntas": [{"pregunta": "...", "opciones": ["", "", ""], "correcta": 0, "dato": "dato curioso hablado, máx 18 palabras, empieza con ¿Sabías que", "datoCorto": "el mismo dato escrito en máx 8 palabras", "piensa": "lo que grita mientras piensa", "alivio": "lo que dice tras el susto"}]
}
Exactamente 10 preguntas.${pideNoRepetir(usadas, evita)}${corrige ? `\nOJO, la vez pasada salió mal: ${corrige} Corrígelo.` : ""}`;

async function nuevaHistoria({ personaje, tema, evita, usadas = [] }, voces) {
  let h, corrige = "";
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    h = await geminiJSON(PIDE({ personaje, tema, evita, usadas, corrige }));
    if (!Array.isArray(h?.preguntas) || h.preguntas.length < 10) { corrige = "faltaron preguntas: son exactamente 10."; continue; }
    if (h.bicho && typeof h.bicho === "object" && h.bicho.color) { h.bicho.patas = Number(h.bicho.patas) === 6 ? 6 : 2; } else delete h.bicho;
    const ok = (E) => E && Array.isArray(E.paredes) && E.peligro && Array.isArray(E.peligro.color);
    h.escenarios = (Array.isArray(h.escenarios) ? h.escenarios : [h.escenario]).filter(ok).slice(0, 3);
    delete h.escenario;
    for (const E of h.escenarios) { if (E.bicho && E.bicho.color) E.bicho.patas = Number(E.bicho.patas) === 6 ? 6 : 2; else delete E.bicho; }
    corrige = revisaEscenarios(h, evita);
    if (!corrige) break;
  }
  if (!Array.isArray(h?.preguntas) || h.preguntas.length < 10) throw new Error("Gemini no dio las 10 preguntas, prueba otra vez");
  if (corrige) throw new Error(`Gemini no dio 3 lugares distintos (${corrige}), prueba otra vez`);
  h.lugar = h.escenarios[0]?.peligro?.lava ? "volcan" : "cueva"; // solo de respaldo
  h.preguntas = h.preguntas.slice(0, 10).map((q) => ({ ...q, correcta: Math.max(0, Math.min(2, Number(q.correcta) || 0)), opciones: (q.opciones || []).slice(0, 3).map(String) }));
  const quedan = await cambiaRepetidas(h, usadas, geminiJSON, tema);
  if (quedan) throw new Error(`Quedaron ${quedan} preguntas repetidas, prueba otra vez`);
  h.voces = { narrador: VOCES_OK.includes(voces.narrador) ? voces.narrador : VOCES_DEF.narrador, personaje: VOCES_OK.includes(voces.personaje) ? voces.personaje : VOCES_DEF.personaje };
  h.idea = personaje; h.tema = tema;
  h.id = `${slug(h.nombre || "escape") || "escape"}-${Date.now().toString(36).slice(-4)}`;
  return h;
}

function lineas(h, parte) {
  const [a, b] = PARTES[parte - 1];
  const N = h.voces?.narrador || VOCES_DEF.narrador, P = h.voces?.personaje || VOCES_DEF.personaje;
  const L = [
    { id: "G2", voz: P, como: "gritando", txt: h.grito?.[parte - 1] || "¡Ay, mamita!" },
    { id: "G1", voz: N, como: "", txt: h.gancho?.[parte - 1] || `¡${h.nombre} está atrapado!` },
  ];
  const BIEN = ["¡Correcto!", "¡Muy bien!", "¡Exacto!", "¡Así es!"];
  h.preguntas.slice(a, b).forEach((q, j) => {
    const [o1, o2, o3] = q.opciones;
    L.push(
      { id: `P${j}`, voz: N, como: "intrigado", txt: q.pregunta },
      { id: `O${j}`, voz: N, como: "", txt: `¿${o1}… ${o2}… o ${o3}?` },
      { id: `K${j}`, voz: P, como: "nervioso", txt: q.piensa || "¡Piensa, piensa!" },
      { id: `R${j}`, voz: P, como: "gritando", txt: `¡La ${"ABC"[q.correcta]}! ¡${q.opciones[q.correcta]}!` },
      { id: `C${j}`, voz: N, como: "triunfal", txt: BIEN[(a + j) % BIEN.length] },
      { id: `D${j}`, voz: N, como: "sorprendido", txt: q.dato },
    );
    if (j % 2 === 1 && q.alivio) L.push({ id: `X${j}`, voz: P, como: "aliviado", txt: q.alivio });
  });
  L.push({ id: "F1", voz: N, como: parte === 3 ? "feliz" : "con suspenso", txt: h.finales?.[parte - 1]?.voz || "" });
  return L.filter((l) => l.txt);
}

const escenarioDe = (h, parte) => h.escenarios?.[Math.min(parte, h.escenarios.length) - 1] ?? h.escenario ?? null;
function props(h, parte, durs) {
  const [a, b] = PARTES[parte - 1];
  const fin = h.finales?.[parte - 1] ?? {};
  return {
    carpeta: `escape/${h.id}/p${parte}`, nombre: h.nombre, look: { mujer: !!h.mujer, ...(h.look || {}) }, ...(h.bicho ? { bicho: h.bicho } : {}), lugar: h.lugar,
    titulo: h.titulo || ["¡ATRAPADO!", ""], ...(escenarioDe(h, parte) ? { escenario: escenarioDe(h, parte) } : {}), quiz: String(h.quiz || (h.tema ? `DE ${h.tema}` : "DE CULTURA GENERAL")).toUpperCase().replace(/^QUIZ\s+/, ""), ...(Array.isArray(h.portada?.[parte - 1]) ? { portada: h.portada[parte - 1].map((x) => String(x).toUpperCase()) } : {}), grito: String(h.grito?.[parte - 1] || "").toUpperCase(),
    inicio: a, total: 10, parte, ultima: parte === 3, arriba: ["arana", "murcielagos", "monstruo"].includes(fin.arriba) ? fin.arriba : "arana",
    finalTexto: fin.texto || ["¿LO LOGRARÁ?", ""],
    pisos: h.preguntas.slice(a, b).map((q, j) => ({ pregunta: q.pregunta, opciones: q.opciones, correcta: q.correcta, datoCorto: q.datoCorto || "", piensa: String(q.piensa || "").toUpperCase(), alivio: j % 2 === 1 ? String(q.alivio || "").toUpperCase() : "" })),
    durs,
  };
}

// ---------- voz (Gemini TTS) ----------
const MODELOS_VOZ = ["gemini-3.8-flash-tts", "gemini-2.5-flash-preview-tts", "gemini-3.1-flash-tts-preview"];
const wav = (pcm, sr = 24000) => { const x = Buffer.alloc(44); x.write("RIFF", 0); x.writeUInt32LE(36 + pcm.length, 4); x.write("WAVE", 8); x.write("fmt ", 12); x.writeUInt32LE(16, 16); x.writeUInt16LE(1, 20); x.writeUInt16LE(1, 22); x.writeUInt32LE(sr, 24); x.writeUInt32LE(sr * 2, 28); x.writeUInt16LE(2, 32); x.writeUInt16LE(16, 34); x.write("data", 36); x.writeUInt32LE(pcm.length, 40); return Buffer.concat([x, pcm]); };
const recorta = (pcm) => {
  const n = pcm.length / 2, fuerte = (i) => Math.abs(pcm.readInt16LE(i * 2)) > 500;
  let a = 0, b = n - 1;
  while (a < n && !fuerte(a)) a++;
  while (b > a && !fuerte(b)) b--;
  a = Math.max(0, a - 1200); b = Math.min(n - 1, b + 2400);
  return pcm.subarray(a * 2, (b + 1) * 2);
};
const voz = (texto, quien) => gemini(MODELOS_VOZ,
  { contents: [{ parts: [{ text: texto }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: quien } } } } },
  (d) => { const b64 = d?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data; return b64 ? Buffer.from(b64, "base64") : null; });

async function voces(h, parte) {
  const dir = path.join(PUB, "escape", h.id, `p${parte}`);
  const fdur = path.join(dir, "durs.json");
  fs.mkdirSync(dir, { recursive: true });
  const durs = leer(fdur, {});
  const L = lineas(h, parte);
  let i = 0;
  for (const l of L) {
    i++;
    const f = path.join(dir, `${l.id}.wav`);
    if (fs.existsSync(f) && durs[l.id]) continue; // ya grabada (viene de la caché de GitHub)
    const pcm = recorta(await voz(l.como ? `[${l.como}] ${l.txt}` : l.txt, l.voz));
    fs.writeFileSync(f, wav(pcm));
    durs[l.id] = +(pcm.length / 2 / 24000).toFixed(3);
    guarda(fdur, durs);
    console.log(`Voz ${i} de ${L.length} (${l.id})`);
  }
  // el gancho tiene que caber en 3 segundos: si el grito o la frase salen largos, se aceleran (máx 1.35x)
  const META = { G2: 1.1, G1: 1.9 };
  for (const [id, meta] of Object.entries(META)) {
    const f = path.join(dir, `${id}.wav`);
    if (!fs.existsSync(f) || !durs[id] || durs[`_r${id}`] || durs[id] <= meta) continue;
    const x = Math.min(1.35, durs[id] / meta), tmp = f + ".tmp.wav";
    spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", f, "-filter:a", `atempo=${x.toFixed(3)}`, "-ar", "24000", "-ac", "1", tmp]);
    if (fs.existsSync(tmp)) { fs.renameSync(tmp, f); durs[id] = +(durs[id] / x).toFixed(3); durs[`_r${id}`] = 1; guarda(fdur, durs); }
  }
  return durs;
}

async function textos(h, parte) {
  const [a, b] = PARTES[parte - 1];
  const lugar = escenarioDe(h, parte)?.nombre || (NOMBRE_LUGAR[h.lugar] || "una cueva").replace(/^una? /, "");
  let t;
  try {
    t = await geminiJSON(`Escribe los textos para publicar un video corto vertical (TikTok, YouTube Shorts y Facebook Reels) en español de México.
El video: ${h.nombre} quedó atrapado en un ${lugar} (${(h.titulo || []).join(" ")}) y para escapar sube pisos contestando preguntas de cultura general. Es la PARTE ${parte} de 3.
Preguntas de esta parte: ${h.preguntas.slice(a, b).map((q) => q.pregunta).join(" | ")}
Reglas: sin mentir, sin pedir "comenta" ni "sígueme", sin groserías.
Devuelve SOLO este JSON:
{"titulo": "título gancho, máx 70 letras, con 1 emoji, que diga Parte ${parte}", "descripcion": "2 o 3 frases cortas que den ganas de verlo, sin hashtags", "hashtags": ["#8 hashtags", "en español y populares", "incluye #quiz #culturageneral #trivia"], "etiquetas": ["12 etiquetas para YouTube", "sin #", "palabras que la gente busca"]}`);
  } catch (e) { console.log(`Textos de respaldo (${e.message})`); t = {}; }
  const hashtags = (Array.isArray(t.hashtags) && t.hashtags.length ? t.hashtags : ["#quiz", "#culturageneral", "#trivia", "#preguntas", "#escape", `#${h.lugar}`, "#retomental", "#parati"])
    .map((x) => "#" + String(x).replace(/[#\s]/g, "")).slice(0, 10);
  return {
    titulo: t.titulo || `${h.nombre} atrapado en el ${lugar} 😱 Parte ${parte}`,
    descripcion: t.descripcion || `¿Podrías escapar? ${h.nombre} tiene que contestar preguntas de cultura general para salir del ${lugar}. Parte ${parte} de 3.`,
    hashtags,
    etiquetas: (Array.isArray(t.etiquetas) && t.etiquetas.length ? t.etiquetas : ["quiz", "cultura general", "trivia", "preguntas y respuestas", "escape", lugar, "reto mental", "quiz en español"]).map((x) => String(x).replace(/#/g, "").trim()).slice(0, 15),
  };
}

const historiaDeEntrada = () => {
  const h = JSON.parse(Buffer.from(process.env.HISTORIA || "", "base64").toString("utf8"));
  if (!h?.id || !/^[a-z0-9-]+$/.test(h.id) || !Array.isArray(h.preguntas) || h.preguntas.length < 10) throw new Error("La historia que mandó la app no sirve");
  return h;
};

// ---------- modos ----------
const MODO = process.env.MODO;
if (MODO === "historia") {
  const evita = String(process.env.EVITA || "").split("|").map((x) => x.trim()).filter(Boolean).slice(0, 40);
  const usadas = String(process.env.EVITA_PREGUNTAS || "").split("|").map((x) => x.trim()).filter(Boolean);
  const h = await nuevaHistoria({ personaje: String(process.env.PERSONAJE_IDEA || "").trim().slice(0, 120), tema: String(process.env.TEMA || "").trim().slice(0, 120), evita, usadas },
    { narrador: process.env.NARRADOR, personaje: process.env.PERSONAJE });
  guarda(path.join(OUT, "historia.json"), h);
  console.log(`Historia: ${h.nombre} (${h.id}) · ${h.escenarios?.map((e) => e.nombre).join(" → ") || h.lugar}`);
  // foto del personaje: el inicio de la parte 1, sin voces
  const { empaquetar } = await import("../motor/render.mjs");
  const { renderStill, selectComposition } = await import("@remotion/renderer");
  const serveUrl = await empaquetar();
  const inputProps = props(h, 1, {});
  const comp = await selectComposition({ serveUrl, id: "Escape", inputProps, timeoutInMilliseconds: 240000 });
  await renderStill({ composition: comp, serveUrl, frame: 30, output: path.join(OUT, "foto.jpg"), imageFormat: "jpeg", scale: 0.5, inputProps, timeoutInMilliseconds: 240000 });
  console.log("Foto lista");
} else if (MODO === "plan") {
  const h = historiaDeEntrada(), parte = Number(process.env.PARTE);
  if (![1, 2, 3].includes(parte)) throw new Error("Parte inválida");
  salida("ep", `${h.id}-p${parte}`);
  salida("carpeta", `quiz/motor/public/escape/${h.id}/p${parte}`);
  salida("cache", `voces-${h.id}-p${parte}-${createHash("sha1").update(JSON.stringify(lineas(h, parte))).digest("hex").slice(0, 16)}`);
} else if (MODO === "voces") {
  const h = historiaDeEntrada(), parte = Number(process.env.PARTE);
  const durs = await voces(h, parte);
  guarda(path.join(RAIZ, "escape", `${h.id}-p${parte}.json`), props(h, parte, durs));
  guarda(path.join(OUT, "textos.json"), await textos(h, parte));
  console.log("Voces y textos listos");
} else throw new Error(`MODO desconocido: ${MODO}`);
