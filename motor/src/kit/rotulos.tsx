// Capa de rótulos que pone EL MOTOR (no las escenas), leyendo el guion:
//  · subtítulo de UNA palabra en mayúsculas, centro-abajo
//  · chapa negra con el dato («150 L al día») cuando la línea trae "chapa"
//  · nombre técnico en AMARILLO arqueado cuando la línea trae "rotulo" («REJA DE DESBASTE»)
//  · iconos: ◀◀ en cada «tú que eres inteligente», ✕ rojo en cada «pero», ⚠ si "icono": "alerta"
//  · confeti en la línea "logro" («Felicidades…»)
import React from "react";
import { GUION, V, rnd } from "./tiempo";

export type Linea = { id: string; txt: string; tts?: string; tipo?: string; chapa?: string; rotulo?: string; icono?: string; nosub?: boolean };
const LINEAS: Linea[] = (GUION.escenas as { lineas: Linea[] }[]).flatMap((e) => e.lineas);
const limpio = (s: string) => s.replace(/[*^«»"]/g, "");

// ---------- eventos con tiempo ----------
type Ev = { s: number; e: number; txt: string };
const sigS = (i: number, def: number) => (i + 1 < LINEAS.length ? V(LINEAS[i + 1].id).s : def);
export const CHAPAS: Ev[] = [];
export const ROTULOS: Ev[] = [];
export const ICONOS: (Ev & { tipo: "rebobinar" | "x" | "alerta" | "reloj" })[] = [];
export const LOGROS: number[] = [];
LINEAS.forEach((l, i) => {
  const { s, e } = V(l.id);
  if (l.chapa) CHAPAS.push({ s, e: Math.max(e + 0.6, s + 2.2), txt: l.chapa });
  if (l.rotulo) ROTULOS.push({ s: s + 0.15, e: Math.max(sigS(i, e + 1.5) + 0.25, s + 2), txt: l.rotulo.toUpperCase() });
  const ic = l.icono ?? (l.tipo === "inteligente" ? "rebobinar" : l.tipo === "pero" ? "x" : "");
  if (ic === "rebobinar" || ic === "x" || ic === "alerta" || ic === "reloj") ICONOS.push({ s, e: s + 1.4, txt: "", tipo: ic });
  if (l.tipo === "logro") LOGROS.push(s);
});
// una chapa nueva corta la anterior
CHAPAS.forEach((c, i) => { if (CHAPAS[i + 1] && CHAPAS[i + 1].s < c.e) c.e = CHAPAS[i + 1].s; });
ROTULOS.forEach((c, i) => { if (ROTULOS[i + 1] && ROTULOS[i + 1].s < c.e) c.e = ROTULOS[i + 1].s; });

// ---------- palabras del subtítulo ----------
const PALABRAS: Ev[] = [];
for (const l of LINEAS) {
  if (l.nosub || !l.txt) continue;
  const { s, e } = V(l.id);
  const ws = limpio(l.txt).split(/\s+/).filter(Boolean);
  const peso = ws.map((w) => w.length + 2 + (/[.,!?…:;]$/.test(w) ? 5 : 0));
  const tot = peso.reduce((a, b) => a + b, 0);
  let acc = 0;
  ws.forEach((w, i) => {
    const a = s + ((e - s) * acc) / tot;
    acc += peso[i];
    PALABRAS.push({ s: a, e: s + ((e - s) * acc) / tot, txt: w.replace(/[.,!?…:;¿¡]/g, "").toUpperCase() });
  });
}

const FUENTE = "Lilita One, Nunito, sans-serif";
const X = 460; // centro útil (el 15 % derecho es de la interfaz de la app)
const pop = (d: number) => (d < 0 ? 0 : d < 0.12 ? (d / 0.12) * 1.15 : d < 0.22 ? 1.15 - ((d - 0.12) / 0.1) * 0.15 : 1);
const activo = <T extends Ev>(l: T[], t: number) => l.find((x) => t >= x.s && t < x.e);

const Chapa: React.FC<{ ev: Ev; t: number }> = ({ ev, t }) => {
  const [grande, ...resto] = ev.txt.split(" ");
  const chico = resto.join(" ");
  const g = 78, c = 34;
  const ancho = grande.length * g * 0.56 + (chico ? chico.length * c * 0.52 + 22 : 0) + 64;
  const k = pop(t - ev.s) * Math.min(1, (ev.e - t) / 0.15);
  return (
    <g transform={`translate(${X} 230) scale(${k})`}>
      <rect x={-ancho / 2} y={-52} width={ancho} height={104} rx={30} fill="#0d0d0d" opacity={0.88} />
      <text x={-ancho / 2 + 32} y={26} fontFamily={FUENTE} fontSize={g} fill="#fff">
        {grande}<tspan fontSize={c} dx={14} fontFamily="Nunito, sans-serif" fontWeight={800}>{chico}</tspan>
      </text>
    </g>
  );
};

const Rotulo: React.FC<{ ev: Ev; t: number }> = ({ ev, t }) => {
  const tam = Math.min(104, 860 / Math.max(4, ev.txt.length * 0.6));
  const k = pop(t - ev.s) * Math.min(1, (ev.e - t) / 0.15);
  const giro = Math.sin((t - ev.s) * 3) * 1.5;
  const W = Math.min(880, ev.txt.length * tam * 0.62 + 120);
  const d = `M${-W / 2},40 Q0,${-40 - tam * 0.2} ${W / 2},40`;
  const id = `arco${Math.round(ev.s * 100)}`;
  return (
    <g transform={`translate(${X} 470) scale(${k}) rotate(${giro})`}>
      <defs><path id={id} d={d} /></defs>
      <text fontFamily={FUENTE} fontSize={tam} fill="#5a3200" textAnchor="middle" transform="translate(0 9)">
        <textPath href={`#${id}`} startOffset="50%">{ev.txt}</textPath>
      </text>
      <text fontFamily={FUENTE} fontSize={tam} fill="#ffd21f" stroke="#5a3200" strokeWidth={12} strokeLinejoin="round" textAnchor="middle" style={{ paintOrder: "stroke" }}>
        <textPath href={`#${id}`} startOffset="50%">{ev.txt}</textPath>
      </text>
    </g>
  );
};

const Icono: React.FC<{ ev: (typeof ICONOS)[number]; t: number; y: number }> = ({ ev, t, y }) => {
  const k = pop(t - ev.s) * Math.min(1, (ev.e - t) / 0.2);
  const sombra = { filter: "drop-shadow(0 6px 6px rgba(0,0,0,.35))" };
  return (
    <g transform={`translate(${X} ${y}) scale(${k * 1.5})`} style={sombra}>
      {ev.tipo === "rebobinar" && (
        <g fill="#fff" stroke="#2a2a2a" strokeWidth={3} strokeLinejoin="round">
          <polygon points="-6,-30 -6,30 -52,0" /><polygon points="44,-30 44,30 -2,0" />
        </g>
      )}
      {ev.tipo === "x" && (
        <g>
          <circle r={46} fill="#fff" />
          <circle r={38} fill="#e8262b" />
          <path d="M-17,-17 L17,17 M17,-17 L-17,17" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
        </g>
      )}
      {ev.tipo === "alerta" && (
        <g>
          <polygon points="0,-48 48,38 -48,38" fill="#ffd21f" stroke="#1a1a1a" strokeWidth={7} strokeLinejoin="round" />
          <rect x={-5} y={-20} width={10} height={34} rx={4} fill="#1a1a1a" /><circle cy={26} r={6} fill="#1a1a1a" />
        </g>
      )}
      {ev.tipo === "reloj" && (
        <g>
          <circle r={44} fill="#fff" stroke="#1a1a1a" strokeWidth={6} />
          <path d={`M0,0 L0,-30 M0,0 L${Math.sin(t * 6) * 22},${-Math.cos(t * 6) * 22}`} stroke="#1a1a1a" strokeWidth={6} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

const COLS_CONFETI = ["#ffd21f", "#e8262b", "#2f62d8", "#57e03a", "#ff8fd0", "#ffffff", "#ff8a1f"];
const Confeti: React.FC<{ t: number }> = ({ t }) => {
  const s0 = LOGROS.find((s) => t >= s && t < s + 4);
  if (s0 === undefined) return null;
  const d = t - s0;
  return (
    <g>
      {Array.from({ length: 130 }, (_, i) => {
        const x = rnd(i * 2.3) * 1080 + Math.sin(d * 3 + i) * 30;
        const y = -60 + (d * (420 + rnd(i * 5.1) * 520)) - rnd(i * 7.7) * 300;
        if (y < -40 || y > 1960) return null;
        return <rect key={i} x={x} y={y} width={16} height={26} fill={COLS_CONFETI[i % COLS_CONFETI.length]} transform={`rotate(${d * 300 * (rnd(i) - 0.5) + i * 23} ${x + 8} ${y + 13})`} opacity={Math.min(1, (4 - d) / 0.6)} />;
      })}
    </g>
  );
};

const Palabra: React.FC<{ t: number }> = ({ t }) => {
  const w = PALABRAS.find((x) => t >= x.s - 0.02 && t < x.e + 0.08);
  if (!w) return null;
  const tam = Math.min(84, 860 / Math.max(3, w.txt.length * 0.62));
  const k = 0.85 + 0.15 * Math.min(1, (t - w.s + 0.02) / 0.08);
  return (
    <text x={X} y={1320} transform={`translate(${X * (1 - k)} ${1320 * (1 - k)}) scale(${k})`} textAnchor="middle" fontFamily={FUENTE} fontSize={tam}
      fill="#ffffff" stroke="#111111" strokeWidth={13} strokeLinejoin="round" style={{ paintOrder: "stroke" }} letterSpacing={2}>
      {w.txt}
    </text>
  );
};

export const Rotulos: React.FC<{ t: number }> = ({ t }) => {
  const ch = activo(CHAPAS, t), ro = activo(ROTULOS, t), ic = activo(ICONOS, t);
  return (
    <g>
      {ch && <Chapa ev={ch} t={t} />}
      {ic && <Icono ev={ic} t={t} y={ch ? 390 : 250} />}
      {ro && <Rotulo ev={ro} t={t} />}
      <Confeti t={t} />
      <Palabra t={t} />
    </g>
  );
};
