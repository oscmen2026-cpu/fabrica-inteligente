// Reglas para que el «Escape» no se repita: ni preguntas (dentro de la historia ni contra las anteriores)
// ni lugares (los 3 de la historia distintos entre sí y distintos de las historias anteriores).
// Lo usan la laptop (motor/escape.mjs) y GitHub para la app (scripts/escape-celular.mjs).

const SUBIDAS = ["escalera", "cuerda", "escalones", "tubo", "elevador", "liana"];
const TEXTURAS = ["roca", "tablas", "ladrillos", "tronco", "hielo", "metal"];
const VACIAS = new Set("el la los las un una unos unas de del en y o a al que es son se su sus por para con cual cuál cuales cuantos cuántos cuantas cuántas como cómo qué que quien quién donde dónde tiene tienen hay mas más muy le lo esta este está planeta mundo tierra cuanto cuanta total humano encuentra ubica llama llamado conocido aproximadamente aprox".split(" "));

export const normaliza = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const palabras = (s) => new Set(normaliza(s).split(" ").filter((w) => (w.length > 2 || /^\d+$/.test(w)) && !VACIAS.has(w)));

/** ¿son la misma pregunta (aunque cambien unas palabras)? */
export function parecidas(a, b) {
  const A = palabras(a), B = palabras(b);
  if (!A.size || !B.size) return normaliza(a) === normaliza(b);
  let comun = 0;
  for (const w of A) if (B.has(w)) comun++;
  const menor = Math.min(A.size, B.size);
  // la misma idea: todas las palabras importantes de la corta están en la otra, o casi todas si son muchas
  return normaliza(a) === normaliza(b) || (A.size === B.size && comun === A.size) || (menor >= 2 && comun === menor) || (comun >= 3 && comun / menor >= 0.75);
}

// las preguntas «de siempre» que salen en todos los quiz: se piden evitar desde el principio
export const TRILLADAS = [
  "¿Cuál es el océano más grande?", "¿Cuál es el planeta rojo?", "¿En qué continente está Egipto?", "¿Cuál es la capital de Australia?",
  "¿Cuántos huesos tiene un adulto?", "¿Cuál es el órgano más grande del cuerpo?", "¿Cuál es el mamífero más grande?", "¿Cuántos días tiene una semana?",
  "¿Cuántos minutos tiene una hora?", "¿Qué gas abunda más en el aire?", "¿En qué año llegó el hombre a la Luna?", "¿Cuál es el hueso más largo?",
];

/** los índices de las preguntas que se repiten (dentro de la historia o contra las usadas) */
export function repetidas(preguntas, usadas = []) {
  const malas = [];
  preguntas.forEach((q, i) => {
    const t = q.pregunta || "";
    if (usadas.some((u) => parecidas(t, u)) || preguntas.slice(0, i).some((p) => parecidas(t, p.pregunta))) malas.push(i);
  });
  return malas;
}

/** ¿los 3 lugares están bien? Arregla solo lo que se puede (forma de subir y textura) y dice qué falta */
export function revisaEscenarios(h, lugaresViejos = []) {
  const E = h.escenarios || [];
  if (E.length < 3) return `Faltan lugares: diste ${E.length} y son 3 (uno por video).`;
  const nombres = E.map((e) => normaliza(e.nombre));
  if (new Set(nombres).size < 3 || nombres.some((n, i) => nombres.some((m, j) => j < i && parecidas(n, m)))) return "Los 3 lugares se repiten entre sí: tienen que ser 3 lugares distintos.";
  const viejo = E.find((e) => lugaresViejos.some((v) => parecidas(e.nombre, v)));
  if (viejo) return `El lugar «${viejo.nombre}» ya salió en otra historia: inventa otro.`;
  // la forma de subir y la textura, sin repetir (si Gemini repitió, se cambia a una libre)
  for (const [campo, lista] of [["subida", SUBIDAS], ["textura", TEXTURAS]]) {
    const vistos = new Set();
    for (const e of E) {
      if (!lista.includes(e[campo]) || vistos.has(e[campo])) e[campo] = lista.find((x) => !vistos.has(x) && !E.some((o) => o !== e && o[campo] === x)) || lista.find((x) => !vistos.has(x));
      vistos.add(e[campo]);
    }
  }
  // colores de pared: si dos lugares quedaron casi iguales, se pide otro
  const tono = (e) => normaliza((e.paredes || [])[0]);
  if (new Set(E.map(tono)).size < 3) return "Dos lugares tienen los mismos colores: cada lugar con colores MUY distintos.";
  return "";
}

/** texto para el prompt: lo que no se puede repetir */
export const pideNoRepetir = (usadas, lugaresViejos) => `
NO REPETIR (muy importante):
- Ninguna de las 10 preguntas puede repetirse ni parecerse entre sí (cada una de un dato distinto).
- PROHIBIDO usar estas preguntas que ya salieron en otros videos, ni la misma idea con otras palabras: ${[...TRILLADAS, ...usadas].slice(-90).join(" | ")}
- Busca datos menos conocidos pero fáciles de entender (que la gente diga «¡no sabía!»).${lugaresViejos.length ? `
- Lugares que YA salieron (no uses ninguno ni uno parecido): ${lugaresViejos.slice(0, 15).join("; ")}.` : ""}`;

/** pide a Gemini preguntas nuevas para los lugares que se repitieron y las pone en su sitio */
export async function cambiaRepetidas(h, usadas, geminiJSON, tema) {
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    const malas = repetidas(h.preguntas, usadas);
    if (!malas.length) return 0;
    const quedan = h.preguntas.filter((_, i) => !malas.includes(i)).map((q) => q.pregunta);
    const r = await geminiJSON(`Necesito ${malas.length} preguntas NUEVAS para un quiz en español de México. Tema: ${tema || "cultura general variada"}.
Dificultad de cada una (1 fácil a 10 difícil): ${malas.map((i) => i + 1).join(", ")}.
Datos 100% verdaderos, para todo público, sin política ni religión. 3 opciones cortas (máx 14 letras), una correcta en posición variada.
NO pueden parecerse a ninguna de estas: ${[...quedan, ...TRILLADAS, ...usadas].slice(-120).join(" | ")}
Devuelve SOLO este JSON: {"preguntas": [{"pregunta": "...", "opciones": ["", "", ""], "correcta": 0, "dato": "dato curioso hablado, máx 18 palabras, empieza con ¿Sabías que", "datoCorto": "máx 8 palabras", "piensa": "lo que grita mientras piensa, máx 4 palabras", "alivio": "lo que dice tras el susto, máx 4 palabras"}]}`).catch(() => null);
    const nuevas = (r?.preguntas || []).filter((q) => q?.pregunta && Array.isArray(q.opciones) && q.opciones.length >= 3);
    malas.forEach((i, k) => { if (nuevas[k]) h.preguntas[i] = { ...nuevas[k], correcta: Math.max(0, Math.min(2, Number(nuevas[k].correcta) || 0)), opciones: nuevas[k].opciones.slice(0, 3).map(String) }; });
  }
  return repetidas(h.preguntas, usadas).length;
}
