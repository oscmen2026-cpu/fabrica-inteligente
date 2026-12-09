// Cómo se ve el personaje de la serie: CUERPO, cara y peinado (según su nombre) y ropa (según el lugar o el tema).
// Cada nombre da siempre el mismo personaje, pero dos nombres distintos casi nunca se parecen:
// gordito, flaco, alto, niño, abuelo, señora, joven… con peinados, lentes, sombreros y barbas distintos.
// Sin letras, logos ni marcas en la ropa: solo dibujos sencillos.
import { GUION } from "./tiempo";

export type Estampado = "nada" | "estrella" | "palmera" | "sol" | "avion" | "corazon" | "rayas" | "copo" | "corbata" | "nota" | "balon" | "rombo" | "flor" | "bolitas";
export type Cuerpo = "normal" | "gordito" | "flaco" | "alto" | "nino" | "abuelo" | "senora" | "joven";
export type Peinado = "puntas" | "calvo" | "canoso" | "chongo" | "coleta" | "rizado" | "cresta" | "largo" | "raya" | "trenzas" | "copete";
export type Sombrero = "nada" | "gorra" | "vaquero" | "gorro" | "boina" | "palma";
/** ropa especial (encima de la camisa): overol, camisa con moño y short, vestido, delantal, camiseta de tirantes, saco */
export type Ropa = "normal" | "overol" | "elegante" | "vestido" | "delantal" | "tirantes" | "saco";
/** algo que trae en la mano derecha */
export type Objeto = "nada" | "paleta" | "chancla" | "torta" | "libro";
export type Aspecto = {
  mujer: boolean; piel: string; pelo: string; bigote: boolean;
  camisa: string; mancha: string; estampado: Estampado; pantalon: string; zapato: string;
  cuerpo?: Cuerpo; peinado?: Peinado; lentes?: boolean; sombrero?: Sombrero; sombreroColor?: string; barba?: boolean; falda?: boolean; collar?: boolean; pecas?: boolean;
  ropa?: Ropa; ropaColor?: string; objeto?: Objeto; mono?: string; // mono = color del moño grande en el pelo
};

/** proporciones de cada cuerpo: ancho del tronco, alto del cuerpo, tamaño de la cabeza y panza */
export const PROPORCION: Record<Cuerpo, { ancho: number; alto: number; cabeza: number; panza: number }> = {
  normal: { ancho: 1, alto: 1, cabeza: 1, panza: 0 },
  gordito: { ancho: 1.32, alto: 0.94, cabeza: 1.02, panza: 1 },
  flaco: { ancho: 0.74, alto: 1.1, cabeza: 0.9, panza: 0 },
  alto: { ancho: 0.92, alto: 1.24, cabeza: 0.92, panza: 0 },
  nino: { ancho: 0.8, alto: 0.66, cabeza: 1.06, panza: 0.3 },
  abuelo: { ancho: 1.02, alto: 0.92, cabeza: 0.98, panza: 0.5 },
  senora: { ancho: 1.16, alto: 0.92, cabeza: 0.98, panza: 0.6 },
  joven: { ancho: 0.88, alto: 1.06, cabeza: 0.96, panza: 0 },
};

/** Toño, el original */
export const TONO: Aspecto = { mujer: false, piel: "#D9A877", pelo: "#3B2414", bigote: true, camisa: "#F28C28", mancha: "#D9741A", estampado: "estrella", pantalon: "#3E5A8C", zapato: "#5A3A22", cuerpo: "normal", peinado: "puntas" };

const sinAcentos = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const hash = (s: string) => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const elige = <T,>(lista: T[], h: number) => lista[(h >>> 0) % lista.length];

const PIELES = ["#F2D2B0", "#E8B98C", "#D9A877", "#C28B5E", "#A46E45", "#7E5132"];
const PELOS = ["#2A1A10", "#3B2414", "#5C3A1E", "#8A5A2B", "#1E1A1A", "#B0762E", "#C9542B"];
const CANAS = ["#D9D9DE", "#BFC3CC", "#E8E8EC"];
const PANTALONES = ["#3E5A8C", "#2E3A59", "#5B4A8A", "#2F6B5A", "#4A4F63", "#6B4A2E"];
const COLORES = ["#F28C28", "#E85D8A", "#3FA9F5", "#3ABD6C", "#8E5BD6", "#FFC93C", "#F04452", "#2BB5A8"];
const ZAPATOS = ["#5A3A22", "#2B2B33", "#8A2E2E", "#3E5A8C"];
const SOMBREROS = ["#F04452", "#389AE4", "#3ABD6C", "#FFC93C", "#8E5BD6", "#C08D5E"];

// nombres que terminan en «a» pero son de hombre, y nombres de mujer que no terminan en «a»
const HOMBRES_A = ["luca", "joshua", "borja", "nikita", "garcia", "costa", "elias", "jonas", "tomas", "matias", "lucas", "andres", "nicolas", "chema"];
const MUJERES = ["carmen", "isabel", "raquel", "rocio", "consuelo", "pilar", "lourdes", "mercedes", "dolores", "ines", "beatriz", "luz", "sol", "abigail", "ruth", "esther", "noemi", "belen", "maribel", "yolanda", "karen", "jennifer", "lizbeth", "ximena", "itzel", "nayeli", "jazmin", "guadalupe", "lupe", "nahomi", "nicole", "carol", "mabel"];
const PALABRAS_MUJER = ["dona", "abuela", "abuelita", "senora", "seno", "tia", "nina"];
const PALABRAS_HOMBRE = ["don", "abuelo", "abuelito", "senor", "tio", "nino"];

export const esMujer = (nombre: string) => {
  const ps = sinAcentos(nombre).trim().replace(/[^a-z\s]/g, "").split(/\s+/);
  if (ps.some((p) => PALABRAS_MUJER.includes(p))) return true;
  if (ps.some((p) => PALABRAS_HOMBRE.includes(p))) return false;
  const n = ps.find((p) => p.length > 2) ?? ps[0] ?? "";
  if (MUJERES.includes(n)) return true;
  if (HOMBRES_A.includes(n)) return false;
  return /a$/.test(n);
};

/** el cuerpo sale del nombre: palabras como «don», «abuela», «niño», «gordo», «flaco»… mandan; si no, el nombre decide */
const cuerpoDe = (n: string, mujer: boolean, h: number): Cuerpo => {
  if (/(abuel|^don |^tata|viejit|ancian)/.test(n)) return mujer ? "senora" : "abuelo";
  if (/(^dona |^senora|^tia )/.test(n)) return "senora";
  if (/(^nino|^nina|chamac|chiquit|bebe|pequen)|ito$|ita$/.test(n)) return "nino";
  if (/(gord|panz|tripa)/.test(n)) return "gordito";
  if (/(flac|palit|huesit)/.test(n)) return "flaco";
  if (/(\balto\b|jirafa|grandot)/.test(n)) return "alto";
  return mujer ? elige<Cuerpo>(["joven", "senora", "flaco", "gordito", "nino", "alto", "normal"], h) : elige<Cuerpo>(["gordito", "flaco", "alto", "abuelo", "joven", "nino", "normal"], h);
};

const peinadoDe = (c: Cuerpo, mujer: boolean, h: number): Peinado => {
  if (c === "abuelo") return elige<Peinado>(["canoso", "calvo", "canoso"], h);
  if (c === "senora") return elige<Peinado>(["chongo", "rizado", "chongo"], h);
  if (mujer) return elige<Peinado>(["largo", "coleta", "trenzas", "rizado", "chongo"], h);
  if (c === "nino") return elige<Peinado>(["puntas", "copete", "rizado"], h);
  if (c === "joven") return elige<Peinado>(["cresta", "copete", "rizado", "raya"], h);
  return elige<Peinado>(["raya", "puntas", "rizado", "calvo", "copete"], h);
};

/** ropa según el tema o el lugar del escape: el primero que coincide gana */
const TEMAS: [RegExp, { camisa: string; estampado: Estampado }][] = [
  [/castillo|dragon|rey|reina|medieval|caballero/, { camisa: "#8E5BD6", estampado: "rombo" }],
  [/piramide|egipto|desierto|momia|faraon/, { camisa: "#E8B04B", estampado: "sol" }],
  [/isla|playa|barco|pirata|caribe|mar\b|naufrag/, { camisa: "#3FA9F5", estampado: "palmera" }],
  [/selva|jungla|bosque|templo/, { camisa: "#3ABD6C", estampado: "flor" }],
  [/nave|espacio|luna|marte|planeta|cohete/, { camisa: "#E6EAF0", estampado: "estrella" }],
  [/nieve|frio|polo|iglu|montana|invierno/, { camisa: "#3B6FD1", estampado: "copo" }],
];

/** los vecinos: personajes propios con sabor de vecindad mexicana de los 70 (no son copia de nadie) */
export const VECINDAD: Record<string, Partial<Aspecto>> = {
  chuchito: { mujer: false, cuerpo: "nino", peinado: "puntas", sombrero: "gorra", sombreroColor: "#F04452", ropa: "overol", ropaColor: "#5B8FD6", camisa: "#FFC93C", estampado: "rayas", pantalon: "#5B8FD6", lentes: false, pecas: false, bigote: false, barba: false, objeto: "torta", piel: "#C28B5E", pelo: "#2A1A10", zapato: "#5A3A22" },
  ricardito: { mujer: false, cuerpo: "nino", peinado: "raya", sombrero: "nada", ropa: "elegante", ropaColor: "#F04452", camisa: "#FFFFFF", estampado: "nada", pantalon: "#2F6B5A", lentes: true, pecas: false, bigote: false, barba: false, objeto: "nada", piel: "#F2D2B0", pelo: "#B0762E", zapato: "#2B2B33" },
  paquita: { mujer: true, cuerpo: "nino", peinado: "chongo", sombrero: "nada", mono: "#3FA9F5", ropa: "vestido", camisa: "#E85D8A", estampado: "bolitas", pantalon: "#E85D8A", falda: true, lentes: false, pecas: false, objeto: "paleta", piel: "#E8B98C", pelo: "#1E1A1A", zapato: "#8A2E2E" },
  "dona remedios": { mujer: true, cuerpo: "senora", peinado: "chongo", sombrero: "nada", ropa: "delantal", ropaColor: "#FFFDF7", camisa: "#8E5BD6", estampado: "nada", pantalon: "#5B4A8A", falda: true, collar: false, lentes: false, objeto: "chancla", piel: "#D9A877", pelo: "#3B2414", zapato: "#2B2B33" },
  "don lencho": { mujer: false, cuerpo: "gordito", peinado: "puntas", sombrero: "palma", ropa: "tirantes", camisa: "#F4F1EA", estampado: "nada", pantalon: "#4A4F63", bigote: true, barba: false, lentes: false, objeto: "nada", piel: "#A46E45", pelo: "#1E1A1A", zapato: "#5A3A22" },
  "profe anselmo": { mujer: false, cuerpo: "abuelo", peinado: "calvo", sombrero: "nada", ropa: "saco", ropaColor: "#6B7A3A", camisa: "#FFFFFF", estampado: "corbata", pantalon: "#6B4A2E", bigote: false, barba: false, lentes: true, objeto: "libro", piel: "#F2D2B0", pelo: "#BFC3CC", zapato: "#2B2B33" },
};

const oscurece = (h: string, f = 0.85) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * f).toString(16).padStart(2, "0")).join("");

export const aspectoPara = (nombre: string, tema: string): Aspecto => {
  const n = sinAcentos(nombre).trim();
  let base: Aspecto;
  if (/^(tono|tonio)$/.test(n)) base = { ...TONO };
  else {
    const h = hash(n || "x");
    const mujer = esMujer(nombre);
    const cuerpo = cuerpoDe(n, mujer, h);
    const viejo = cuerpo === "abuelo" || cuerpo === "senora";
    const peinado = peinadoDe(cuerpo, mujer, h >> 4);
    const sombrero: Sombrero = peinado === "calvo" || peinado === "chongo" || peinado === "trenzas" || peinado === "cresta" ? "nada"
      : elige<Sombrero>(cuerpo === "nino" ? ["gorra", "nada", "gorra"] : cuerpo === "abuelo" ? ["boina", "vaquero", "nada"] : ["nada", "gorra", "vaquero", "gorro", "nada", "nada"], h >> 7);
    base = {
      mujer, cuerpo, peinado, sombrero,
      piel: PIELES[h % PIELES.length],
      pelo: cuerpo === "abuelo" || (cuerpo === "senora" && (h >> 2) % 2 === 0) ? elige(CANAS, h >> 3) : elige(PELOS, h >> 3),
      bigote: !mujer && cuerpo !== "nino" && (cuerpo === "abuelo" || h % 3 === 0),
      barba: !mujer && cuerpo !== "nino" && cuerpo !== "abuelo" && (h >> 5) % 4 === 0,
      lentes: viejo || (h >> 9) % 4 === 0,
      falda: mujer && (cuerpo === "senora" || (h >> 11) % 2 === 0),
      collar: cuerpo === "senora",
      pecas: cuerpo === "nino" || (mujer && (h >> 13) % 3 === 0),
      pantalon: elige(PANTALONES, h >> 6), camisa: elige(COLORES, h >> 9), mancha: "#000000", estampado: elige<Estampado>(["estrella", "rayas", "rombo", "flor", "nada", "corazon", "sol", "nota"], h >> 8),
      zapato: elige(ZAPATOS, h >> 12), sombreroColor: elige(SOMBREROS, h >> 10),
    };
  }
  const v = VECINDAD[n];
  if (v) base = { ...base, ...v };
  const t = sinAcentos(tema);
  const m = TEMAS.find(([re]) => re.test(t));
  // la camisa conserva el color propio del personaje (así no salen todos iguales); el lugar solo cambia el dibujo
  return { ...base, mancha: oscurece(base.camisa), estampado: m && !v ? m[1].estampado : base.estampado };
};

type GuionLook = { look?: Partial<Aspecto>; lugar?: string; personaje?: string };
const g = GUION as unknown as GuionLook;
/** el aspecto del episodio que se está dibujando (la serie puede traer un «look» que manda) */
export const ASPECTO: Aspecto = {
  ...aspectoPara(g.personaje || "Toño", g.lugar || ""),
  ...(g.look ?? {}),
};
