// «¿Qué pasaría si fueras invisible frente a tu crush… pero solo cuando dice la verdad?»
// Valeria (17) se vuelve invisible cada vez que Emiliano dice algo 100 % cierto. Camión 629, puesto de tamales, prepa y jardín.
import React from "react";
import {
  Cabezon, G, camina, S, r, mix, rr, rnd, boca, esc, TINTA, Tel, Bolsa, Hoja, Perro, Colonia, Banca, Libreta, FondoDetalle,
  type Look, type Plano, type Actor,
} from "../../kit";
import type { Ambiente, Musica, Sfx } from "../../Video";

const F = "Segoe UI Black, Arial Black, Arial";
const MANO = "Segoe Print, Comic Sans MS, Arial";
const T = (id: string, o = 0) => S(id) + o;

// ---------------- ELENCO (cada Look una sola vez) ----------------
const TU: Look = { flaco: true, piel: "#EBC7A0", pelo: "cola", colPelo: "#1E1A18", camisa: "#FF6FA8", pantalon: "#3D6FB8", zapato: "#F7F4EE", mochila: "#FF9EC4" };
const EMI: Look = { flaco: true, piel: "#D9A273", pelo: "corto", colPelo: "#1E1A18", camisa: "#6FE3C1", pantalon: "#3D6FB8", zapato: "#F7F4EE" };
const EMI_PALIDO: Look = { ...EMI, piel: "#F2E6D6" };
const EMI_ROJO: Look = { ...EMI, piel: "#EE8F78" };
const ROCIO: Look = { flaco: true, piel: "#D9A273", pelo: "chongo", colPelo: "#1E1A18", camisa: "#9B5DE5", delantal: "#FFD23F", falda: "#7B3FC4", pantalon: "#3A3060" };
const TRINI: Look = { flaco: true, piel: "#EBC7A0", pelo: "canoso", lentes: true, camisa: "#FF8FB1", falda: "#FF8FB1", pantalon: "#5A4A6A", alto: 0.92 };
const IKER: Look = { flaco: true, piel: "#F7DCC2", pelo: "raya", colPelo: "#F2C230", camisa: "#F23A2E", pantalon: "#2E3440", zapato: "#FFFFFF" };
const IKER_SG: Look = { ...IKER, pelo: "corto" };
const ULI: Look = { flaco: true, panza: 1.4, piel: "#E8C29C", pelo: "gorra", colGorra: "#2F6FE0", lentes: true, camisa: "#FF8A2E", pantalon: "#3D4F6B" };
const GIL: Look = { flaco: true, panza: 1.8, piel: "#D9A273", pelo: "canoso", bigote: "#E8E4DC", camisa: "#8ED3FF", mangaCorta: true, pantalon: "#2E3A5A" };
const MARI: Look = { flaco: true, piel: "#F2D2B2", pelo: "corto", colPelo: "#D2582E", lentes: true, camisa: "#8A3FD1", falda: "#3A2E5A", pantalon: "#3A2E5A" };
const SENORA: Look = { flaco: true, piel: "#D9A273", pelo: "chongo", colPelo: "#3A2A20", camisa: "#3FC47A", falda: "#F25C54", panza: 1, alto: 0.95 };
const SABIO: Look = { flaco: true, piel: "#F7DCC2", pelo: "calvo", bigote: "#F2F2F2", camisa: "#3A4A9A", corbata: "#F2C230", panza: 0.6 };
const CIENT: Look = { flaco: true, piel: "#EBC7A0", pelo: "cola", colPelo: "#5A3A22", lentes: true, camisa: "#FFFFFF", corbata: "#3D8BFD" };
const POLI: Look = { flaco: true, piel: "#EBC7A0", pelo: "gorra", colGorra: "#22358A", camisa: "#2F4FB8", bigote: "#3A2A20" };
const JUEZ: Look = { flaco: true, piel: "#D9A273", pelo: "canoso", lentes: true, camisa: "#2A2A48" };
const PAPA: Look = { flaco: true, piel: "#D9A273", pelo: "gorra", colGorra: "#3D8BFD", camisa: "#FFC93C", bigote: "#2B1E16" };
const VENDE: Look = { flaco: true, piel: "#D9A273", pelo: "gorra", colGorra: "#FF4F8B", camisa: "#FFFFFF", delantal: "#3FC47A", bigote: "#2B1E16" };
const AL = (i: number): Look => ({
  flaco: true, piel: ["#F2E4CC", "#E8CFAE", "#D9A273", "#EBC7A0"][i % 4], pelo: (["corto", "cola", "raya", "chongo", "gorra", "cola"] as const)[i % 6],
  colPelo: ["#2B1E16", "#5A3A22", "#1E1A18"][i % 3], colGorra: ["#3DDC97", "#FF4F8B", "#3D8BFD"][i % 3],
  camisa: ["#FFC93C", "#7FD3FF", "#B565F5", "#3DDC97", "#FF7A3D", "#FF8FB1"][i % 6], pantalon: "#2E3A5A",
});

type P = Partial<Actor>;
const A = (q: string, look: Look, x: number, p: P = {}): Actor => ({ q, look, x, ...p });
const SEN: P = { sentado: true, y: 870, silla: false };
const SB: P = { sentado: true, y: 880 };
const TUBO: P = { bD: { h: 166, c: -6 } };
const yap = (t: number, f = 9) => 0.3 + 0.25 * Math.sin(t * f);

// ---------------- INVISIBLE ----------------
/** opacidad de quien se esfuma: 1 → min desde «a», y de vuelta a 1 desde «b» */
const fade = (t: number, a: number, b = 1e9, min = 0.13) => mix(mix(1, min, r(t, a, a + 0.7)), 1, r(t, b, b + 0.7));
const vis = (a: Actor, o: number): Actor[] => (o > 0.97 ? [a] : []);
const Brillos: React.FC<{ x: number; y: number; t: number; n?: number; rad?: number }> = ({ x, y, t, n = 7, rad = 130 }) => (
  <g>{Array.from({ length: n }, (_, i) => {
    const a = i * 2.4 + t * 1.3, k = (t * 0.8 + i / n) % 1;
    const px = x + Math.cos(a) * rad * (0.5 + 0.5 * rnd(i)), py = y + Math.sin(a) * rad * 0.9 - k * 70, s = Math.sin(k * Math.PI) * 16;
    return <path key={i} d={`M ${px} ${py - s} L ${px + s * 0.3} ${py} L ${px} ${py + s} L ${px - s * 0.3} ${py} Z M ${px - s} ${py} L ${px} ${py + s * 0.3} L ${px + s} ${py} L ${px} ${py - s * 0.3} Z`} fill="#FFFFFF" stroke="#5FC8F5" strokeWidth={2} />;
  })}</g>
);
const Fant: React.FC<{ t: number; a: Actor; o: number }> = ({ t, a, o }) => {
  if (o > 0.97) return null;
  const { q, silla, ...p } = a;
  void silla;
  const hy = (p.y ?? 930) - (p.sentado ? 350 : 425);
  return (
    <g>
      <g opacity={o}><Cabezon t={t} y={930} {...p} boca={p.boca ?? boca(t, q)} sombra={false} /></g>
      {o < 0.8 && <Brillos x={p.x} y={hy + 140} t={t} />}
    </g>
  );
};
/** la barrita de la verdad sobre la cabeza de Emiliano */
const Barrita: React.FC<{ x: number; y: number; p: number; t: number; a?: number }> = ({ x, y, p, t, a = 1 }) => {
  if (a <= 0.01) return null;
  const w = 270, col = p >= 99.5 ? "#3FD66A" : p > 60 ? "#FFC93C" : "#FF5A4E";
  return (
    <g transform={`translate(${x} ${y + Math.sin(t * 3) * 5}) scale(${0.6 + 0.4 * a})`} opacity={a}>
      <ellipse cx={0} cy={0} rx={190} ry={70} fill={col} opacity={0.25} />
      <rect x={-w / 2} y={-36} width={w} height={72} rx={36} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} />
      <rect x={-w / 2 + 10} y={-26} width={Math.max(30, ((w - 20) * p) / 100)} height={52} rx={26} fill={col} />
      <rect x={-w / 2 + 18} y={-20} width={Math.max(10, ((w - 40) * p) / 100)} height={12} rx={6} fill="#FFFFFF" opacity={0.4} />
      <text x={0} y={15} textAnchor="middle" fontFamily={F} fontSize={42} fill={TINTA} stroke="#FFFFFF" strokeWidth={6} paintOrder="stroke">{Math.round(p)}%</text>
    </g>
  );
};
const bY = (a: P) => (a.y ?? 930) - (a.sentado ? 505 : 585);
const hY = (a: P) => (a.y ?? 930) - (a.sentado ? 347 : 422);
const barV = (x: number, y: number): [number, number, number, number] => [x - 170, y - 60, 340, 120];

// ---------------- OBJETOS DE MANO ----------------
const Tamal: React.FC<{ col?: string }> = ({ col = "#F2E2B0" }) => <g transform="rotate(-20)"><path d="M -42 -14 Q 0 -40 42 -14 L 30 12 Q 0 22 -30 12 Z" fill="#E8D48A" stroke={TINTA} strokeWidth={4} /><ellipse cx={0} cy={-6} rx={26} ry={12} fill={col} stroke={TINTA} strokeWidth={3} /></g>;
const Moneda: React.FC = () => <g><circle cx={0} cy={-14} r={16} fill="#FFD23F" stroke={TINTA} strokeWidth={4} /><circle cx={-4} cy={-18} r={5} fill="#FFFFFF" opacity={0.6} /></g>;
const Charola: React.FC = () => (
  <g transform="translate(20 -20)">
    <rect x={-80} y={-10} width={160} height={22} rx={8} fill="#FF7A3D" stroke={TINTA} strokeWidth={5} />
    <ellipse cx={-22} cy={-16} rx={40} ry={16} fill="#3FC47A" stroke={TINTA} strokeWidth={4} />
    <ellipse cx={28} cy={-14} rx={36} ry={14} fill="#F25C54" stroke={TINTA} strokeWidth={4} />
    <path d="M -40 -26 l 14 -10 l 6 12 M 10 -24 l 16 -10 l 4 12" fill="#FFE08A" stroke={TINTA} strokeWidth={3} />
  </g>
);
const Mango: React.FC = () => <g><path d="M -24 0 L -30 -60 L 30 -60 L 24 0 Z" fill="#FFFFFF" opacity={0.85} stroke={TINTA} strokeWidth={4} /><path d="M 0 -58 L 0 -130" stroke="#C98A48" strokeWidth={6} /><path d="M -30 -100 Q 0 -150 30 -100 Q 36 -70 0 -62 Q -36 -70 -30 -100 Z" fill="#FFB020" stroke={TINTA} strokeWidth={4} /><path d="M -20 -100 Q 0 -120 20 -100" stroke="#E8402E" strokeWidth={8} fill="none" /></g>;
const Llavero: React.FC = () => <g transform="rotate(-30)"><circle cx={0} cy={-6} r={10} fill="none" stroke="#C9CED6" strokeWidth={5} /><rect x={-7} y={-80} width={14} height={66} fill="#FFD23F" stroke={TINTA} strokeWidth={3} /><path d="M -7 -80 L 0 -96 L 7 -80 Z" fill="#F2C98A" stroke={TINTA} strokeWidth={3} /><rect x={-7} y={-24} width={14} height={10} fill="#FF8FB1" stroke={TINTA} strokeWidth={2} /></g>;
const Sobre: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s}) rotate(-8)`}><rect x={-50} y={-62} width={100} height={64} rx={4} fill="#FFD23F" stroke={TINTA} strokeWidth={4} /><path d="M -50 -62 L 0 -28 L 50 -62" stroke={TINTA} strokeWidth={3} fill="none" /></g>;
const Cuaderno: React.FC = () => <g transform="rotate(-12)"><rect x={-50} y={-70} width={100} height={76} rx={4} fill="#3D8BFD" stroke={TINTA} strokeWidth={4} /><rect x={-40} y={-62} width={80} height={60} fill="#FFFFFF" /><circle cx={-8} cy={-34} r={14} fill="none" stroke="#5A5A5A" strokeWidth={3} /><path d="M 8 -20 l 22 -18" stroke="#5A5A5A" strokeWidth={3} /></g>;
const Lapiz: React.FC<{ tiembla?: number; t?: number }> = ({ tiembla = 0, t = 0 }) => <g transform={`rotate(${-40 + Math.sin(t * 40) * 8 * tiembla})`}><rect x={-5} y={-70} width={10} height={60} fill="#FFD23F" stroke={TINTA} strokeWidth={3} /><path d="M -5 -10 L 0 4 L 5 -10 Z" fill="#F2C98A" stroke={TINTA} strokeWidth={2} /></g>;
const Panuelo: React.FC<{ t: number }> = ({ t }) => <g transform={`rotate(${Math.sin(t * 6) * 12})`}><path d="M -26 -50 L 26 -46 L 22 10 L -28 6 Z" fill="#FFD23F" stroke={TINTA} strokeWidth={4} /><path d="M -20 -30 L 18 -28" stroke="#E8A020" strokeWidth={3} /></g>;
const Silbato: React.FC = () => <g><rect x={-6} y={-30} width={34} height={20} rx={8} fill="#D8DEE8" stroke={TINTA} strokeWidth={4} /><circle cx={0} cy={-20} r={12} fill="#D8DEE8" stroke={TINTA} strokeWidth={4} /></g>;
const Gluco: React.FC<{ t: number }> = ({ t }) => <g transform="rotate(-10)"><rect x={-26} y={-60} width={52} height={64} rx={10} fill="#3D8BFD" stroke={TINTA} strokeWidth={4} /><rect x={-17} y={-50} width={34} height={22} fill={Math.sin(t * 8) > 0 ? "#B8FF9A" : "#7FD36A"} /><circle cx={0} cy={-12} r={7} fill="#FFFFFF" stroke={TINTA} strokeWidth={2} /></g>;
const Regla: React.FC = () => <g transform="rotate(-60)"><rect x={-8} y={-130} width={16} height={130} fill="#FFD23F" stroke={TINTA} strokeWidth={3} />{Array.from({ length: 8 }, (_, i) => <line key={i} x1={-8} y1={-120 + i * 15} x2={0} y2={-120 + i * 15} stroke={TINTA} strokeWidth={2} />)}</g>;
const Harina: React.FC<{ incl?: number }> = ({ incl = 0 }) => <g transform={`rotate(${incl})`}><path d="M -38 0 L -44 -100 L 44 -100 L 38 0 Z" fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><rect x={-30} y={-70} width={60} height={30} fill="#FFC93C" stroke={TINTA} strokeWidth={3} /></g>;
const Tenis: React.FC<{ rot?: number }> = ({ rot = 0 }) => <g transform={`rotate(${rot})`}><path d="M -40 0 L -40 -30 Q -20 -36 0 -24 L 40 -14 Q 50 -4 44 6 L -40 6 Z" fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><rect x={-42} y={0} width={90} height={10} rx={4} fill="#F23A2E" stroke={TINTA} strokeWidth={3} /></g>;
const Lista: React.FC<{ k: number }> = ({ k }) => <g><rect x={-30} y={-40} width={60} height={40 + 260 * r(k, 0.5, 3)} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />{Array.from({ length: Math.floor(1 + 12 * r(k, 0.5, 3)) }, (_, i) => <line key={i} x1={-20} y1={-26 + i * 22} x2={18} y2={-26 + i * 22} stroke="#7FA8E8" strokeWidth={4} />)}</g>;
const MochilaV: React.FC<{ t: number }> = ({ t }) => <g transform={`rotate(${180 + Math.sin(t * 12) * 14})`}><rect x={-44} y={-20} width={88} height={100} rx={22} fill="#3FC47A" stroke={TINTA} strokeWidth={5} /><rect x={-30} y={40} width={60} height={30} rx={8} fill="#2FA060" stroke={TINTA} strokeWidth={3} /></g>;
const Cereal: React.FC<{ t: number; sirve?: boolean }> = ({ t, sirve }) => <g transform={`rotate(${sirve ? 50 : 0})`}><rect x={-34} y={-100} width={68} height={100} rx={4} fill="#FF4F8B" stroke={TINTA} strokeWidth={4} /><circle cx={0} cy={-56} r={18} fill="#FFD23F" stroke={TINTA} strokeWidth={3} />{sirve && Array.from({ length: 5 }, (_, i) => <circle key={i} cx={40 + ((t * 120 + i * 30) % 90)} cy={-90 + i * 6} r={7} fill="#F2B84A" stroke={TINTA} strokeWidth={2} />)}</g>;
const Dibujo: React.FC = () => <g transform="rotate(-8)"><rect x={-60} y={-90} width={120} height={90} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><circle cx={-22} cy={-46} r={22} fill="none" stroke="#FF6FA8" strokeWidth={5} /><circle cx={22} cy={-46} r={22} fill="none" stroke="#3FC47A" strokeWidth={5} /><path d="M -6 -60 q 6 -8 12 0" stroke="#F23A2E" strokeWidth={4} fill="none" /></g>;
const Audifonos: React.FC<{ x: number; y: number; t: number; rot?: number }> = ({ x, y, t, rot = 0 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 2.5) * 10}) rotate(${rot})`}>
    <path d="M -96 10 C -100 -120 100 -120 96 10" stroke={TINTA} strokeWidth={16} fill="none" />
    <path d="M -96 10 C -100 -120 100 -120 96 10" stroke="#FFFFFF" strokeWidth={8} fill="none" />
    <rect x={-116} y={-10} width={36} height={56} rx={14} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} />
    <rect x={80} y={-10} width={36} height={56} rx={14} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} />
  </g>
);
const Salsa: React.FC<{ x: number; y: number }> = ({ x, y }) => <g><path d={`M ${x + 14} ${y - 466} q 22 -14 44 2 q -6 20 -22 14 q -10 18 -24 2 Z`} fill="#3FC47A" stroke={TINTA} strokeWidth={3} /></g>;

// ---------------- DECORADOS COMUNES ----------------
const COLS = ["#FF4F8B", "#FFC93C", "#3DDC97", "#3D8BFD", "#FF7A3D", "#B565F5"];
const PapelPicado: React.FC<{ t: number; y?: number }> = ({ t, y = 30 }) => (
  <g>
    <path d={`M -200 ${y} Q 960 ${y + 50} 2120 ${y}`} stroke={TINTA} strokeWidth={3} fill="none" />
    {Array.from({ length: 26 }, (_, i) => {
      const x = -160 + i * 90, u = (x - 960) / 1160, yy = y + 25 * (1 - u * u);
      return (
        <g key={i} transform={`translate(${x} ${yy}) rotate(${Math.sin(t * 2 + i) * 5})`}>
          <path d="M -38 0 L 38 0 L 38 56 L 27 66 L 16 56 L 5 66 L -6 56 L -17 66 L -28 56 L -38 66 Z" fill={COLS[i % 6]} stroke={TINTA} strokeWidth={3} />
          <circle cx={0} cy={26} r={9} fill="#FFFFFF" opacity={0.55} />
        </g>
      );
    })}
  </g>
);
const Rayos: React.FC<{ t: number; cols: [string, string]; cx?: number; cy?: number }> = ({ t, cols, cx = 960, cy = 540 }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1900} fill={cols[0]} />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d="M 0 0 L 2600 -300 L 2600 300 Z" fill={cols[1]} opacity={0.6} transform={`translate(${cx} ${cy}) rotate(${i * 40 + t * 6})`} />)}
  </g>
);
const Tinte: React.FC<{ col: string; op: number }> = ({ col, op }) => (op > 0.005 ? <rect x={-800} y={-600} width={3600} height={2200} fill={col} opacity={op} /> : null);
const Gato: React.FC<{ x: number; y: number; t: number; s?: number; flip?: boolean; mira?: number; brilla?: boolean; acostado?: boolean; pata?: number }> = ({ x, y, t, s = 1, flip, mira = 0, brilla, acostado, pata = 0 }) => {
  const col = "#F5A54A", osc = "#D9782E", cola = `M -50 -24 Q -120 ${-40 + Math.sin(t * 3) * 22} -96 ${-112 + Math.sin(t * 3) * 16}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={4} rx={76} ry={11} fill="#000" opacity={0.15} />
      <path d={cola} stroke={TINTA} strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d={cola} stroke={col} strokeWidth={12} fill="none" strokeLinecap="round" />
      {acostado ? <ellipse cx={0} cy={-32} rx={86} ry={34} fill={col} stroke={TINTA} strokeWidth={5} />
        : <path d="M -58 0 Q -68 -98 0 -104 Q 58 -98 52 0 Z" fill={col} stroke={TINTA} strokeWidth={5} />}
      <path d="M -30 -62 q 12 8 0 18 M 0 -72 q 12 8 0 18 M 28 -62 q 12 8 0 18" stroke={osc} strokeWidth={6} fill="none" />
      {pata > 0 && <ellipse cx={60 + pata * 50} cy={-12} rx={22} ry={13} fill={col} stroke={TINTA} strokeWidth={4} />}
      <g transform={`translate(${acostado ? 74 : 10} ${acostado ? -64 : -124})`}>
        <path d="M -46 -18 L -42 -70 L -12 -42 Z M 46 -18 L 42 -70 L 12 -42 Z" fill={col} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -38 -30 L -38 -56 L -22 -40 Z M 38 -30 L 38 -56 L 22 -40 Z" fill="#FF9EC4" />
        <circle r={50} fill={col} stroke={TINTA} strokeWidth={5} />
        {[-19, 19].map((ex) => <g key={ex}><ellipse cx={ex + mira * 4} cy={-6} rx={12} ry={15} fill={brilla ? "#E8FF5A" : "#FFFFFF"} stroke={TINTA} strokeWidth={3} /><ellipse cx={ex + mira * 7} cy={-6} rx={4} ry={11} fill={TINTA} /></g>)}
        <path d="M -7 12 L 7 12 L 0 20 Z" fill="#F27A9A" stroke={TINTA} strokeWidth={2} />
        <path d="M -12 26 q 6 6 12 0 q 6 6 12 0 M -30 14 L -66 6 M -30 20 L -66 24 M 30 14 L 66 6 M 30 20 L 66 24" stroke={TINTA} strokeWidth={3} fill="none" />
      </g>
    </g>
  );
};
const Paloma: React.FC<{ x: number; y: number; t: number; i?: number; flip?: boolean; sospecha?: boolean; s?: number }> = ({ x, y, t, i = 0, flip, sospecha, s = 1 }) => {
  const pica = !sospecha && Math.sin(t * 5 + i * 2) > 0.5 ? 12 : 0;
  return (
    <g transform={`translate(${x + (sospecha ? 0 : Math.sin(t * 1.5 + i) * 14)} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M -10 0 L -14 14 M 6 0 L 4 14" stroke="#FF7A3D" strokeWidth={4} />
      <ellipse cx={0} cy={-18} rx={32} ry={20} fill="#A8B8E8" stroke={TINTA} strokeWidth={4} />
      <path d="M -30 -20 L -50 -30 L -44 -10 Z" fill="#7F8FC8" stroke={TINTA} strokeWidth={3} />
      <path d="M -14 -24 q 14 -10 26 2" stroke="#7F8FC8" strokeWidth={5} fill="none" />
      <g transform={`translate(24 ${-38 + pica})`}>
        <circle r={14} fill="#6FD6B0" stroke={TINTA} strokeWidth={4} />
        <path d="M 12 0 L 24 4 L 12 7 Z" fill="#FFB020" stroke={TINTA} strokeWidth={2} />
        <circle cx={4} cy={-3} r={sospecha ? 5 : 3} fill={TINTA} />
        {sospecha && <path d="M -4 -12 L 12 -8" stroke={TINTA} strokeWidth={3} />}
      </g>
    </g>
  );
};

// ---------------- CAMIÓN 629 POR DENTRO ----------------
const ASIENTOS = [720, 980, 1260, 1560];
const CamionIn: React.FC<{ t: number; mov?: boolean; rojo?: boolean; luz?: number; sacude?: number; tubos?: number[]; radio?: boolean }> = ({ t, mov = true, rojo, luz = 1, sacude = 0, tubos = [1012], radio }) => {
  const dx = mov ? t * 360 : 40, sh = sacude * Math.sin(t * 38) * 9;
  const W = 14 * 240;
  return (
    <g transform={`translate(0 ${sh})`}>
      <rect x={-600} y={-400} width={3200} height={1500} fill="#FFE27A" />
      <defs><clipPath id="bwin">{[400, 840, 1280, 1720].map((wx) => <rect key={wx} x={wx - 190} y={150} width={380} height={320} rx={26} />)}</clipPath></defs>
      <g clipPath="url(#bwin)">
        <rect x={-600} y={100} width={3200} height={420} fill="#8FDBFF" />
        {[0, 1, 2].map((i) => <ellipse key={i} cx={((i * 700 - dx * 0.1) % 2400 + 2400) % 2400 - 200} cy={210 + i * 20} rx={80} ry={26} fill="#FFFFFF" opacity={0.85} />)}
        {Array.from({ length: 14 }, (_, j) => {
          const hx = (((j * 240 - dx) % W) + W) % W - 400, h = 150 + ((j * 53) % 90);
          return (
            <g key={j}>
              <rect x={hx} y={500 - h} width={220} height={h + 30} fill={["#FF8FB1", "#FFD23F", "#7FE0C0", "#FFA94D", "#B79CFF", "#6FC3FF"][j % 6]} stroke={TINTA} strokeWidth={5} />
              <rect x={hx + 30} y={530 - h} width={50} height={46} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} />
              <rect x={hx + 130} y={530 - h} width={50} height={46} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} />
              {j % 3 === 0 && <circle cx={hx + 230} cy={500 - h} r={52} fill="#4FCB5A" stroke={TINTA} strokeWidth={4} />}
            </g>
          );
        })}
      </g>
      {[400, 840, 1280, 1720].map((wx) => <g key={wx}><rect x={wx - 190} y={150} width={380} height={320} rx={26} fill="none" stroke={TINTA} strokeWidth={8} /><path d={`M ${wx - 160} 170 L ${wx - 100} 170 L ${wx - 170} 300 Z`} fill="#FFFFFF" opacity={0.3} /></g>)}
      {/* parabrisas y tablero */}
      <rect x={-200} y={130} width={380} height={420} rx={20} fill="#9FE4FF" stroke={TINTA} strokeWidth={8} />
      <path d="M -190 540 L 60 330 L 120 330 L 170 540 Z" fill="#6A7590" />
      <path d="M 90 520 L 90 350" stroke="#FFE27A" strokeWidth={6} strokeDasharray="30 30" strokeDashoffset={-dx * 0.3} />
      <g transform="translate(110 200)"><rect x={-24} y={-10} width={48} height={120} rx={10} fill="#2E2E3A" stroke={TINTA} strokeWidth={4} /><circle cx={0} cy={18} r={14} fill={rojo ? "#FF3B30" : "#5A2020"} /><circle cx={0} cy={50} r={14} fill="#5A4A20" /><circle cx={0} cy={82} r={14} fill={rojo ? "#204A2A" : "#3FE06A"} />{rojo && <circle cx={0} cy={18} r={30} fill="#FF3B30" opacity={0.3} />}</g>
      <rect x={-120} y={60} width={240} height={60} rx={10} fill="#2E2E3A" stroke={TINTA} strokeWidth={5} />
      <text x={0} y={104} textAnchor="middle" fontFamily={F} fontSize={44} fill="#FFB020">629</text>
      <g transform={`translate(60 ${160}) rotate(${Math.sin(t * 2.4) * 12} 0 0)`}><line x1={0} y1={0} x2={0} y2={70} stroke={TINTA} strokeWidth={3} /><rect x={-16} y={70} width={32} height={32} rx={6} fill="#FF4F8B" stroke={TINTA} strokeWidth={3} /><circle cx={-6} cy={80} r={3} fill="#FFF" /><circle cx={6} cy={92} r={3} fill="#FFF" /></g>
      <path d="M -220 560 L 420 560 L 420 700 L -220 700 Z" fill="#3D5AFE" stroke={TINTA} strokeWidth={6} />
      <rect x={-200} y={575} width={150} height={60} rx={8} fill="#2E2E3A" stroke={TINTA} strokeWidth={4} />
      {radio && [0, 1, 2].map((i) => { const k = (t * 0.6 + i / 3) % 1; return <text key={i} x={-130 + Math.sin(k * 8) * 20} y={560 - k * 160} fontFamily={F} fontSize={44} fill={COLS[i + 2]} opacity={1 - k}>♪</text>; })}
      <ellipse cx={170} cy={660} rx={26} ry={90} fill="none" stroke={TINTA} strokeWidth={16} transform="rotate(-12 170 660)" />
      <ellipse cx={170} cy={660} rx={26} ry={90} fill="none" stroke="#FF4F8B" strokeWidth={8} transform="rotate(-12 170 660)" />
      {/* asiento del chofer */}
      <rect x={320} y={560} width={80} height={240} rx={26} fill="#F25C54" stroke={TINTA} strokeWidth={6} />
      {/* panel de abajo, franja y piso */}
      <rect x={420} y={520} width={2200} height={420} fill="#2EC4B6" />
      <rect x={420} y={508} width={2200} height={18} fill="#FF4F8B" stroke={TINTA} strokeWidth={4} />
      {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={480 + i * 160} cy={560} r={6} fill="#FFFFFF" opacity={0.5} />)}
      <rect x={1460} y={100} width={150} height={38} rx={6} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} transform="rotate(3 1535 119)" />
      <text x={1535} y={128} textAnchor="middle" fontFamily={F} fontSize={20} fill="#F23A2E" transform="rotate(3 1535 119)">BAJAN POR ATRÁS</text>
      {/* barandal, agarraderas y tubos */}
      <rect x={420} y={76} width={2200} height={16} rx={8} fill="#D8DEE8" stroke={TINTA} strokeWidth={4} />
      {[560, 1100, 1480, 1840].map((ax, i) => <g key={ax} transform={`rotate(${Math.sin(t * 3 + i) * 8 + sacude * Math.sin(t * 20) * 10} ${ax} 84)`}><line x1={ax} y1={84} x2={ax} y2={140} stroke={TINTA} strokeWidth={4} /><ellipse cx={ax} cy={156} rx={16} ry={20} fill="none" stroke="#FFC93C" strokeWidth={8} /></g>)}
      {tubos.map((x) => <g key={x}><rect x={x - 10} y={84} width={20} height={850} fill="#D8DEE8" stroke={TINTA} strokeWidth={4} /><rect x={x - 5} y={90} width={5} height={840} fill="#FFFFFF" opacity={0.6} /></g>)}
      {ASIENTOS.map((x) => (
        <g key={x}>
          <rect x={x - 115} y={560} width={230} height={240} rx={34} fill="#F25C54" stroke={TINTA} strokeWidth={6} />
          <rect x={x - 95} y={580} width={190} height={30} rx={14} fill="#FFFFFF" opacity={0.2} />
          <rect x={x - 125} y={770} width={250} height={50} rx={16} fill="#C9362E" stroke={TINTA} strokeWidth={5} />
          <rect x={x - 100} y={820} width={18} height={110} fill="#8A8F99" stroke={TINTA} strokeWidth={3} />
          <rect x={x + 82} y={820} width={18} height={110} fill="#8A8F99" stroke={TINTA} strokeWidth={3} />
        </g>
      ))}
      <rect x={-600} y={930} width={3200} height={500} fill="#5B6BB8" />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={-600} y1={950 + i * 14} x2={2600} y2={950 + i * 14} stroke="#4A58A0" strokeWidth={4} />)}
      <Tinte col="#101838" op={(1 - luz) * 0.55} />
    </g>
  );
};

// ---------------- PUESTO DE TAMALES ----------------
const Carrito: React.FC<{ x: number; y?: number; t: number; olla?: "arriba" | "piso" | "no"; mucho?: boolean; humo?: number }> = ({ x, y = 940, t, olla = "arriba", mucho, humo = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={296} y={-760} width={14} height={700} fill="#8A8F99" stroke={TINTA} strokeWidth={4} />
    <g transform={`translate(303 -760) rotate(${Math.sin(t * 1.2) * 2})`}>
      {Array.from({ length: 8 }, (_, i) => i === 5 ? null : <path key={i} d={`M 0 0 L ${-300 + i * 75} 120 L ${-225 + i * 75} 120 Z`} fill={i % 2 ? "#FFFFFF" : "#F23A2E"} stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />)}
      <path d={`M 75 120 L 110 ${160 + Math.sin(t * 5) * 14} L 150 120`} fill="#F23A2E" stroke={TINTA} strokeWidth={4} />
    </g>
    <rect x={-330} y={-200} width={660} height={160} rx={10} fill="#2F7FE0" stroke={TINTA} strokeWidth={6} />
    <rect x={-330} y={-120} width={660} height={22} fill="#FFFFFF" opacity={0.85} />
    <rect x={-326} y={-70} width={652} height={28} fill="#000" opacity={0.15} />
    <path d="M -350 -214 L 350 -214 L 340 -170 L -340 -170 Z" fill="#FFF3D6" stroke={TINTA} strokeWidth={5} />
    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-320 + i * 58} cy={-192} r={9} fill={COLS[i % 6]} />)}
    {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${-345 + i * 58} -170 l 29 22 l 29 -22 Z`} fill="#FFF3D6" stroke={TINTA} strokeWidth={3} />)}
    <rect x={-250} y={-176} width={70} height={14} fill="#FFD23F" stroke={TINTA} strokeWidth={3} />
    {[-210, 210].map((wx) => <g key={wx}><circle cx={wx} cy={-30} r={34} fill="#2E2E3A" stroke={TINTA} strokeWidth={5} /><circle cx={wx} cy={-30} r={12} fill="#D8DEE8" /></g>)}
    {Array.from({ length: mucho ? 12 : 5 }, (_, i) => <g key={i} transform={`translate(${-290 + (i % 6) * 40} ${-224 - Math.floor(i / 6) * 22})`}><Tamal col={i % 2 ? "#F2E2B0" : "#FFB3C6"} /></g>)}
    {olla !== "no" && (
      <g transform={olla === "arriba" ? "translate(130 -214)" : "translate(-560 60)"}>
        <path d="M -110 0 L -100 -190 L 100 -190 L 110 0 Z" fill="#C9D3DE" stroke={TINTA} strokeWidth={6} />
        <rect x={-92} y={-180} width={30} height={170} fill="#FFFFFF" opacity={0.4} />
        <ellipse cx={0} cy={-190} rx={104} ry={20} fill="#E8EEF4" stroke={TINTA} strokeWidth={5} />
        <path d="M -110 -150 q -30 0 -26 30 M 110 -150 q 30 0 26 30" stroke={TINTA} strokeWidth={7} fill="none" />
        {[0, 1, 2].map((i) => { const k = (t * 0.5 + i / 3) % 1; return <path key={i} d={`M ${-50 + i * 50} -200 q -20 -40 0 -80 q 20 -40 0 -80`} stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.7 * Math.sin(k * Math.PI)} transform={`translate(0 ${-k * 60})`} />; })}
        {humo > 0 && [0, 1].map((i) => { const k = (t * 0.7 + i / 2) % 1; return <circle key={i} cx={90 + k * 30} cy={-120 - k * 160} r={24 + k * 40} fill="#5A5048" opacity={humo * 0.6 * (1 - k)} />; })}
      </g>
    )}
  </g>
);
const Cubeta: React.FC<{ x: number; y?: number }> = ({ x, y = 930 }) => <g transform={`translate(${x} ${y})`}><path d="M -56 0 L -66 -110 L 66 -110 L 56 0 Z" fill="#FF7A3D" stroke={TINTA} strokeWidth={5} /><ellipse cx={0} cy={-110} rx={66} ry={12} fill="#E8602A" stroke={TINTA} strokeWidth={4} /></g>;
const Esquina: React.FC<{ t: number; hora?: "manana" | "dia" | "tarde" }> = ({ t, hora = "manana" }) => <g><Colonia t={t} hora={hora} /><PapelPicado t={t} y={20} /></g>;

// ---------------- SALÓN DE LA PREPA ----------------
const Salon: React.FC<{ t: number; reloj?: number; calor?: boolean }> = ({ t, reloj = 1, calor }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#8FE8C8" />
    {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 173) % 2000} cy={120 + ((i * 97) % 380)} r={10} fill="#FFFFFF" opacity={0.25} />)}
    <rect x={-600} y={640} width={3200} height={300} fill="#FFB84D" />
    <rect x={-600} y={630} width={3200} height={18} fill="#FF7A3D" stroke={TINTA} strokeWidth={4} />
    <PapelPicado t={t} y={10} />
    <g transform="translate(300 170)">
      <rect x={-20} y={-20} width={840} height={380} rx={10} fill="#C98A48" stroke={TINTA} strokeWidth={6} />
      <rect x={0} y={0} width={800} height={340} fill="#2E8B62" stroke={TINTA} strokeWidth={4} />
      <text x={60} y={90} fontFamily={MANO} fontSize={46} fill="#FFFFFF" opacity={0.9}>x² + 2x = 15</text>
      <circle cx={640} cy={110} r={50} fill="none" stroke="#FFE27A" strokeWidth={6} />
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={640 + Math.cos(i * 0.8) * 62} y1={110 + Math.sin(i * 0.8) * 62} x2={640 + Math.cos(i * 0.8) * 84} y2={110 + Math.sin(i * 0.8) * 84} stroke="#FFE27A" strokeWidth={5} />)}
      <path d="M 80 220 q 60 -60 120 0 t 120 0 t 120 0" stroke="#FF9EC4" strokeWidth={6} fill="none" />
      <rect x={20} y={330} width={760} height={18} fill="#A86A30" stroke={TINTA} strokeWidth={3} />
      <rect x={600} y={320} width={50} height={12} fill="#FFFFFF" />
    </g>
    <g transform="translate(1210 190)">
      <rect x={0} y={0} width={340} height={260} rx={8} fill="#D9A066" stroke={TINTA} strokeWidth={6} />
      {[[30, 30, "#FFE27A"], [170, 40, "#FF9EC4"], [60, 140, "#7FD3FF"], [200, 150, "#B3F5A0"]].map(([a, b, c], i) => <g key={i}><rect x={a as number} y={b as number} width={110} height={80} fill={c as string} stroke={TINTA} strokeWidth={3} transform={`rotate(${i % 2 ? 4 : -5} ${(a as number) + 55} ${(b as number) + 40})`} /><circle cx={(a as number) + 55} cy={(b as number) + 6} r={7} fill="#F23A2E" stroke={TINTA} strokeWidth={2} /></g>)}
    </g>
    <g transform="translate(1640 160)">
      <rect x={0} y={0} width={300} height={380} fill="#9FE4FF" stroke={TINTA} strokeWidth={7} />
      <circle cx={220} cy={80} r={40} fill="#FFE27A" />
      <path d="M 0 300 Q 80 240 160 290 T 300 270 L 300 380 L 0 380 Z" fill="#4FCB5A" />
      <line x1={150} y1={0} x2={150} y2={380} stroke={TINTA} strokeWidth={6} /><line x1={0} y1={190} x2={300} y2={190} stroke={TINTA} strokeWidth={6} />
      <rect x={-14} y={372} width={328} height={20} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />
      <path d="M 40 372 L 30 330 L 80 330 L 70 372 Z" fill="#FF7A3D" stroke={TINTA} strokeWidth={4} /><circle cx={55} cy={310} r={28} fill="#3DDC97" stroke={TINTA} strokeWidth={4} />
    </g>
    <g transform="translate(1180 120)"><circle r={54} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} /><line x1={0} y1={0} x2={0} y2={-38} stroke={TINTA} strokeWidth={6} transform={`rotate(${t * 30 * reloj})`} /><line x1={0} y1={0} x2={26} y2={0} stroke="#F23A2E" strokeWidth={7} transform={`rotate(${t * 3 * reloj})`} /></g>
    {calor && <g transform="translate(960 -60)"><rect x={-40} y={0} width={80} height={30} fill="#8A8F99" /><g transform={`rotate(${t * 40})`}><ellipse cx={0} cy={60} rx={150} ry={18} fill="#D8DEE8" stroke={TINTA} strokeWidth={4} /></g></g>}
    <rect x={-600} y={930} width={3200} height={500} fill="#F4C27A" />
    {Array.from({ length: 8 }, (_, i) => <line key={i} x1={-600} y1={960 + i * 40} x2={2600} y2={960 + i * 40} stroke="#D9A05A" strokeWidth={3} />)}
    {calor && <Tinte col="#FF7A3D" op={0.12} />}
  </g>
);
/** pupitre delante de un alumno sentado (misma x, y que el actor) */
const Pupitre: React.FC<{ x: number; y: number; flip?: boolean; col?: string; libro?: boolean }> = ({ x, y, flip, col = "#FFC93C", libro = true }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <rect x={60} y={-178} width={260} height={24} rx={6} fill={col} stroke={TINTA} strokeWidth={5} />
    <rect x={64} y={-160} width={252} height={8} fill="#000" opacity={0.14} />
    <rect x={180} y={-154} width={18} height={154} fill="#8A8F99" stroke={TINTA} strokeWidth={4} />
    {libro && <g><rect x={200} y={-196} width={90} height={18} rx={3} fill="#3D8BFD" stroke={TINTA} strokeWidth={3} /><rect x={206} y={-210} width={76} height={14} rx={3} fill="#FF4F8B" stroke={TINTA} strokeWidth={3} /></g>}
  </g>
);

// ---------------- CAFETERÍA ----------------
const Cafeteria: React.FC<{ t: number; jugo?: number }> = ({ t, jugo = 0 }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#FFD23F" />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-600 + i * 280} y={-400} width={120} height={1000} fill="#FFC21A" />)}
    <rect x={-600} y={580} width={3200} height={40} fill="#FF7A3D" stroke={TINTA} strokeWidth={4} />
    <PapelPicado t={t} y={10} />
    <g transform="translate(760 130)">
      <rect x={0} y={0} width={420} height={250} rx={10} fill="#2E3440" stroke="#C98A48" strokeWidth={12} />
      {[["CHILAQUILES", "$35", "#FFE27A"], ["TORTA", "$30", "#7FE0C0"], ["AGUA FRESCA", "$15", "#FF9EC4"]].map(([a, b, c], i) => <g key={i}><text x={24} y={70 + i * 66} fontFamily={MANO} fontSize={32} fill={c}>{a}</text><text x={396} y={70 + i * 66} textAnchor="end" fontFamily={MANO} fontSize={32} fill="#FFFFFF">{b}</text></g>)}
    </g>
    <g transform="translate(120 560)">
      <rect x={0} y={0} width={520} height={370} fill="#3D8BFD" stroke={TINTA} strokeWidth={6} />
      <rect x={-10} y={-20} width={540} height={30} fill="#D8DEE8" stroke={TINTA} strokeWidth={5} />
      {[80, 250, 420].map((ox, i) => <g key={ox}><path d={`M ${ox - 60} -20 L ${ox - 54} -130 L ${ox + 54} -130 L ${ox + 60} -20 Z`} fill={["#F25C54", "#3FC47A", "#FF7A3D"][i]} stroke={TINTA} strokeWidth={5} /><ellipse cx={ox} cy={-130} rx={56} ry={12} fill="#FFF3D6" stroke={TINTA} strokeWidth={4} />{[0, 1].map((q) => { const k = (t * 0.5 + q / 2 + i * 0.3) % 1; return <path key={q} d={`M ${ox - 15 + q * 30} -140 q -12 -30 0 -60`} stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.6 * Math.sin(k * Math.PI)} transform={`translate(0 ${-k * 40})`} />; })}</g>)}
      <rect x={20} y={60} width={480} height={20} fill="#FFFFFF" opacity={0.3} />
    </g>
    <g transform="translate(1380 200)"><rect x={0} y={0} width={240} height={300} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} transform="rotate(3 120 150)" /><circle cx={120} cy={110} r={60} fill="#FF4F8B" stroke={TINTA} strokeWidth={4} /><path d="M 70 200 L 170 200 M 70 240 L 150 240" stroke="#3D8BFD" strokeWidth={10} /></g>
    <rect x={-600} y={930} width={3200} height={500} fill="#FFFFFF" />
    {Array.from({ length: 40 }, (_, i) => <rect key={i} x={-600 + (i % 20) * 160 + (Math.floor(i / 20) % 2) * 80} y={930 + Math.floor(i / 20) * 70} width={80} height={70} fill="#F25C54" />)}
    {jugo > 0 && <ellipse cx={1100} cy={950} rx={60 + 160 * jugo} ry={14 + 20 * jugo} fill="#FFA020" opacity={0.85} stroke={TINTA} strokeWidth={3} />}
  </g>
);
const Garrafon: React.FC<{ x: number; y?: number }> = ({ x, y = 940 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-80} y={-330} width={160} height={330} rx={10} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} />
    <rect x={-60} y={-250} width={40} height={18} rx={4} fill="#3D8BFD" stroke={TINTA} strokeWidth={3} />
    <path d="M -90 -330 Q -100 -560 0 -580 Q 100 -560 90 -330 Z" fill="#7FD3FF" opacity={0.85} stroke={TINTA} strokeWidth={6} />
    <path d="M -60 -360 Q -70 -500 -20 -540" stroke="#FFFFFF" strokeWidth={14} opacity={0.6} fill="none" strokeLinecap="round" />
  </g>
);
const MesaCafe: React.FC<{ x: number; w?: number }> = ({ x, w = 700 }) => (
  <g transform={`translate(${x} 940)`}>
    <rect x={-w / 2} y={-200} width={w} height={30} rx={8} fill="#3DDC97" stroke={TINTA} strokeWidth={6} />
    <rect x={-w / 2 + 6} y={-176} width={w - 12} height={8} fill="#000" opacity={0.15} />
    <rect x={-w / 2 + 40} y={-170} width={18} height={170} fill="#8A8F99" stroke={TINTA} strokeWidth={4} />
    <rect x={w / 2 - 58} y={-170} width={18} height={170} fill="#8A8F99" stroke={TINTA} strokeWidth={4} />
    <rect x={-60} y={-222} width={40} height={22} fill="#FF7A3D" stroke={TINTA} strokeWidth={3} />
  </g>
);

// ---------------- PASILLO DE LOCKERS ----------------
const LX = (n: number) => -40 + (n - 40) * 125 + 60; // centro del locker número n
const HUELLAS = Array.from({ length: 10 }, (_, i) => [300 + i * 62, 1000 - i * 6 + (i % 2) * 22] as [number, number]);
const Pasillo: React.FC<{ t: number; harina?: number; huellas?: number; abre47?: number; abre52?: number; tarde?: boolean }> = ({ t, harina = 0, huellas = 0, abre47 = 0, abre52 = 0, tarde }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#7FD3FF" />
    <rect x={-600} y={-400} width={3200} height={180} fill="#FFFFFF" opacity={0.25} />
    <PapelPicado t={t} y={10} />
    {[180, 840, 1500].map((wx) => <g key={wx}><rect x={wx} y={110} width={260} height={150} rx={8} fill={tarde ? "#FFB070" : "#C6F0FF"} stroke={TINTA} strokeWidth={6} /><line x1={wx + 130} y1={110} x2={wx + 130} y2={260} stroke={TINTA} strokeWidth={5} /><path d={`M ${wx + 14} 124 L ${wx + 60} 124 L ${wx + 14} 200 Z`} fill="#FFFFFF" opacity={0.45} /></g>)}
    <g transform="translate(560 120)"><rect x={0} y={0} width={190} height={140} fill="#FFE27A" stroke={TINTA} strokeWidth={5} transform="rotate(-3 95 70)" /><circle cx={60} cy={60} r={30} fill="#FF4F8B" /><path d="M 110 50 L 160 50 M 110 80 L 150 80 M 30 110 L 160 110" stroke="#3D8BFD" strokeWidth={8} /></g>
    <g transform="translate(1180 120)"><rect x={0} y={0} width={220} height={150} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} transform="rotate(4 110 75)" /><path d="M 30 110 L 70 50 L 110 90 L 150 40 L 190 110 Z" fill="#3DDC97" stroke={TINTA} strokeWidth={3} /><circle cx={170} cy={36} r={16} fill="#FFC93C" /></g>
    {Array.from({ length: 16 }, (_, i) => {
      const n = 40 + i, x = -40 + i * 125, col = ["#F25C54", "#FFC93C", "#3D8BFD", "#2EC4B6"][i % 4];
      const ab = n === 47 ? abre47 : n === 52 ? abre52 : 0;
      return (
        <g key={i}>
          <rect x={x} y={330} width={120} height={570} fill={ab > 0 ? "#2A3560" : col} stroke={TINTA} strokeWidth={6} />
          {n === 47 && ab > 0 && <g><path d={`M ${x + 20} 420 L ${x + 100} 420 L ${x + 90} 600 L ${x + 30} 600 Z`} fill="#B565F5" stroke={TINTA} strokeWidth={4} /><rect x={x + 30} y={700} width={60} height={80} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} transform={`rotate(-8 ${x + 60} 740)`} /></g>}
          {n === 52 && ab > 0 && <g>{[0, 1, 2].map((g) => <rect key={g} x={x + 14 + g * 32} y={440} width={26} height={60} rx={8} fill="#3D8BFD" stroke={TINTA} strokeWidth={3} />)}<g transform={`translate(${x + 60} 640)`}><Tenis /></g><g transform={`translate(${x + 60} 720)`}><Tenis rot={8} /></g><g transform={`translate(${x + 60} 860)`}><Sobre /></g></g>}
          {ab > 0 ? (
            <g transform={`translate(${x + 120} 330) scale(${1 - 0.8 * ab} 1)`}><rect x={0} y={0} width={120} height={570} fill={col} stroke={TINTA} strokeWidth={6} /></g>
          ) : (
            <g>
              {[0, 1, 2, 3].map((v) => <rect key={v} x={x + 30} y={360 + v * 18} width={60} height={8} rx={3} fill="#000" opacity={0.3} />)}
              <rect x={x + 6} y={340} width={16} height={550} fill="#FFFFFF" opacity={0.18} />
              <rect x={x + 36} y={450} width={48} height={26} rx={4} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} />
              <text x={x + 60} y={471} textAnchor="middle" fontFamily={F} fontSize={22} fill={TINTA}>{n}</text>
              <rect x={x + 94} y={540} width={12} height={60} rx={5} fill="#D8DEE8" stroke={TINTA} strokeWidth={3} />
              {n === 52 && <circle cx={x + 100} cy={630} r={14} fill="#2E3440" stroke="#D8DEE8" strokeWidth={4} />}
            </g>
          )}
        </g>
      );
    })}
    <rect x={-600} y={900} width={3200} height={500} fill="#FF9EC4" />
    {Array.from({ length: 20 }, (_, i) => <line key={i} x1={-600 + i * 180} y1={900} x2={-600 + i * 180 - (i - 9) * 40} y2={1200} stroke="#F27AAE" strokeWidth={4} />)}
    <rect x={-600} y={895} width={3200} height={14} fill="#B565F5" stroke={TINTA} strokeWidth={3} />
    {harina > 0 && <g opacity={Math.min(1, harina)}><rect x={-600} y={905} width={3200} height={500} fill="#FFFDF6" />{Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx={rnd(i) * 1900} cy={940 + rnd(i + 3) * 120} rx={40 + rnd(i + 5) * 80} ry={10} fill="#EDE6D6" />)}</g>}
    {HUELLAS.slice(0, Math.floor(huellas * HUELLAS.length)).map(([hx, hy], i) => <g key={i} transform={`translate(${hx} ${hy}) rotate(${i % 2 ? 6 : -6})`}><ellipse cx={0} cy={0} rx={22} ry={10} fill="#C9B89A" /><ellipse cx={-26} cy={0} rx={9} ry={8} fill="#C9B89A" /></g>)}
  </g>
);

// ---------------- PATIO DE LA PREPA ----------------
const Patio: React.FC<{ t: number; tarde?: boolean; huellas?: number }> = ({ t, tarde, huellas = 0 }) => (
  <g>
    <defs><linearGradient id={`pat${tarde ? 1 : 0}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={tarde ? "#FF9E6B" : "#5EC4FF"} /><stop offset="1" stopColor={tarde ? "#FFE1A8" : "#D4F1FF"} /></linearGradient></defs>
    <rect x={-600} y={-400} width={3200} height={1400} fill={`url(#pat${tarde ? 1 : 0})`} />
    <g transform="translate(-100 170)">
      <rect x={0} y={0} width={2120} height={560} fill="#FF8FA3" stroke={TINTA} strokeWidth={7} />
      <rect x={-20} y={-30} width={2160} height={40} rx={6} fill="#FFF3D6" stroke={TINTA} strokeWidth={6} />
      {Array.from({ length: 2 }, (_, rr0) => Array.from({ length: 9 }, (_, c) => (
        <g key={`${rr0}-${c}`}>
          <rect x={60 + c * 230} y={50 + rr0 * 220} width={150} height={140} rx={6} fill="#9FE4FF" stroke={TINTA} strokeWidth={5} />
          <path d={`M ${70 + c * 230} ${60 + rr0 * 220} L ${110 + c * 230} ${60 + rr0 * 220} L ${70 + c * 230} ${130 + rr0 * 220} Z`} fill="#FFFFFF" opacity={0.4} />
          <rect x={50 + c * 230} y={186 + rr0 * 220} width={170} height={14} fill="#FFF3D6" stroke={TINTA} strokeWidth={3} />
        </g>
      )))}
      <rect x={0} y={500} width={2120} height={60} fill="#000" opacity={0.1} />
    </g>
    <PapelPicado t={t} y={20} />
    {[[150, "#3DDC97"], [1780, "#4FCB5A"]].map(([ax, c], i) => <g key={i} transform={`translate(${ax} 930)`}><path d="M -22 0 L -14 -300 L 14 -300 L 22 0 Z" fill="#B8783A" stroke={TINTA} strokeWidth={5} /><g transform={`rotate(${Math.sin(t + i) * 2} 0 -300)`}>{[[-90, -360, 110], [70, -380, 120], [0, -470, 130]].map(([a, b, rad], j) => <circle key={j} cx={a} cy={b} r={rad} fill={j % 2 ? (c as string) : "#7FE08A"} stroke={TINTA} strokeWidth={5} />)}</g></g>)}
    <rect x={-600} y={730} width={3200} height={700} fill="#FFD08A" />
    <path d="M -600 860 L 2600 860" stroke="#FFFFFF" strokeWidth={10} />
    <ellipse cx={960} cy={1000} rx={300} ry={50} fill="none" stroke="#FFFFFF" strokeWidth={10} />
    {Array.from({ length: Math.floor(huellas * 8) }, (_, i) => <ellipse key={i} cx={600 + i * 150} cy={980 - (i % 2) * 20} rx={22} ry={9} fill="#C98A48" opacity={0.6} />)}
  </g>
);
const CarritoMango: React.FC<{ x: number; t: number }> = ({ x, t }) => (
  <g transform={`translate(${x} 940)`}>
    <rect x={-8} y={-720} width={16} height={540} fill="#8A8F99" stroke={TINTA} strokeWidth={4} />
    <path d={`M -260 -600 Q 0 ${-760 + Math.sin(t) * 6} 260 -600 Z`} fill="#3DDC97" stroke={TINTA} strokeWidth={6} />
    {[-160, -60, 40, 140].map((sx, i) => <path key={i} d={`M ${sx} -606 Q ${sx + 50} -690 ${sx + 50} -690`} stroke="#FFFFFF" strokeWidth={8} opacity={0.5} />)}
    <rect x={-230} y={-430} width={460} height={250} rx={12} fill="#FFFFFF" opacity={0.7} stroke={TINTA} strokeWidth={6} />
    {Array.from({ length: 8 }, (_, i) => <g key={i} transform={`translate(${-180 + (i % 4) * 120} ${-260 - Math.floor(i / 4) * 100})`}><Mango /></g>)}
    <rect x={-250} y={-190} width={500} height={150} rx={10} fill="#FFC93C" stroke={TINTA} strokeWidth={6} />
    <rect x={-240} y={-130} width={480} height={20} fill="#F23A2E" />
    {[-180, 180].map((wx) => <circle key={wx} cx={wx} cy={-30} r={30} fill="#2E2E3A" stroke={TINTA} strokeWidth={5} />)}
  </g>
);

// ---------------- JARDÍN CON FUENTE ----------------
const Jardin: React.FC<{ t: number; tarde?: boolean; moneda?: number }> = ({ t, tarde, moneda = -1 }) => (
  <g>
    <defs><linearGradient id={`jar${tarde ? 1 : 0}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={tarde ? "#FF8A5B" : "#4FC3FF"} /><stop offset="1" stopColor={tarde ? "#FFE0A0" : "#CFF1FF"} /></linearGradient></defs>
    <rect x={-600} y={-400} width={3200} height={1400} fill={`url(#jar${tarde ? 1 : 0})`} />
    {Array.from({ length: 7 }, (_, i) => (
      <g key={i} transform={`translate(${-300 + i * 340} ${380 + (i % 2) * 30})`}>
        <rect x={0} y={0} width={320} height={360} fill={["#FFC93C", "#FF8FB1", "#7FE0C0", "#FFA94D", "#B79CFF", "#6FC3FF", "#FF7A6B"][i]} stroke={TINTA} strokeWidth={6} />
        {[30, 170].map((ax) => <path key={ax} d={`M ${ax} 360 L ${ax} 200 Q ${ax + 60} 130 ${ax + 120} 200 L ${ax + 120} 360 Z`} fill="#FFF3D6" stroke={TINTA} strokeWidth={4} />)}
        <rect x={-10} y={-20} width={340} height={26} fill="#FFF3D6" stroke={TINTA} strokeWidth={5} />
      </g>
    ))}
    <PapelPicado t={t} y={30} />
    {[[180, "#3DDC97"], [1760, "#4FCB5A"]].map(([ax, c], i) => <g key={i} transform={`translate(${ax} 900)`}><path d="M -24 0 L -14 -320 L 14 -320 L 24 0 Z" fill="#B8783A" stroke={TINTA} strokeWidth={5} /><g transform={`rotate(${Math.sin(t * 0.8 + i) * 2} 0 -320)`}>{[[-110, -380, 120], [90, -400, 130], [0, -500, 140], [-40, -320, 100]].map(([a, b, rad], j) => <circle key={j} cx={a} cy={b} r={rad} fill={j % 2 ? (c as string) : "#7FE08A"} stroke={TINTA} strokeWidth={5} />)}</g></g>)}
    <rect x={-600} y={760} width={3200} height={700} fill="#6FD36F" />
    <path d="M -600 860 Q 960 820 2600 860 L 2600 1300 L -600 1300 Z" fill="#F2D7A6" stroke={TINTA} strokeWidth={4} />
    {/* fuente */}
    <g transform="translate(1000 900)">
      <ellipse cx={0} cy={-40} rx={330} ry={60} fill="#5FC8F5" stroke={TINTA} strokeWidth={6} />
      {[0, 1].map((i) => { const k = (t * 0.5 + i / 2) % 1; return <ellipse key={i} cx={0} cy={-40} rx={60 + k * 240} ry={10 + k * 40} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={1 - k} />; })}
      {moneda >= 0 && moneda < 1.2 && <ellipse cx={60} cy={-40} rx={40 + moneda * 120} ry={8 + moneda * 20} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={Math.max(0, 1 - moneda)} />}
      {moneda >= 0.2 && <g><circle cx={60} cy={-30} r={12} fill="#FFD23F" stroke={TINTA} strokeWidth={3} /><circle cx={60} cy={-30} r={22 + Math.sin(t * 6) * 6} fill="#FFE27A" opacity={0.35} /></g>}
      <path d="M -340 -40 L -320 60 Q 0 100 320 60 L 340 -40 Q 0 30 -340 -40 Z" fill="#FF9F5A" stroke={TINTA} strokeWidth={6} />
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-290 + i * 75} y={0} width={44} height={44} rx={4} fill={i % 2 ? "#3D8BFD" : "#FFFFFF"} stroke={TINTA} strokeWidth={3} transform={`rotate(45 ${-268 + i * 75} 22)`} />)}
      <rect x={-30} y={-260} width={60} height={220} fill="#FFC93C" stroke={TINTA} strokeWidth={5} />
      <ellipse cx={0} cy={-260} rx={120} ry={26} fill="#FF9F5A" stroke={TINTA} strokeWidth={5} />
      {Array.from({ length: 10 }, (_, i) => { const k = (t * 1.2 + i / 10) % 1, sgn = i % 2 ? 1 : -1; return <circle key={i} cx={sgn * (20 + k * 160)} cy={-300 - Math.sin(k * Math.PI) * 90 + k * 240} r={9} fill="#9FE4FF" stroke="#FFFFFF" strokeWidth={2} />; })}
    </g>
  </g>
);
const Palomas: React.FC<{ t: number; xs?: number[] }> = ({ t, xs = [420, 520, 1440, 1560, 1650] }) => <g>{xs.map((x, i) => <Paloma key={i} x={x} y={980 + (i % 2) * 24} t={t} i={i} flip={i % 2 === 1} />)}</g>;

// ---------------- COCINA DE LA CASA ----------------
const CocinaCasa: React.FC<{ t: number; luz?: number; micro?: boolean }> = ({ t, luz = 1, micro }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#FFD966" />
    <g>{Array.from({ length: 40 }, (_, i) => <rect key={i} x={-600 + i * 70} y={520} width={70} height={70} fill={i % 2 ? "#3D8BFD" : "#FFFFFF"} stroke={TINTA} strokeWidth={2} />)}{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={-565 + i * 70} cy={555} r={14} fill={i % 2 ? "#FFFFFF" : "#F25C54"} />)}</g>
    <g transform="translate(160 160)">
      <rect x={0} y={0} width={340} height={300} fill={luz < 0.5 ? "#2A3560" : "#8FD8FF"} stroke={TINTA} strokeWidth={7} />
      <circle cx={250} cy={80} r={34} fill={luz < 0.5 ? "#F4EFD0" : "#FFE27A"} />
      <line x1={170} y1={0} x2={170} y2={300} stroke={TINTA} strokeWidth={6} />
      <path d={`M -16 -12 L 120 -12 Q ${100 + Math.sin(t) * 6} 120 60 160 Q 20 120 -16 150 Z M 356 -12 L 220 -12 Q ${240 + Math.sin(t + 1) * 6} 120 280 160 Q 320 120 356 150 Z`} fill="#F23A2E" stroke={TINTA} strokeWidth={4} />
      <rect x={-20} y={296} width={380} height={22} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />
    </g>
    <g transform="translate(640 200)">
      <rect x={0} y={90} width={400} height={18} fill="#C98A48" stroke={TINTA} strokeWidth={4} />
      {COLS.map((c, i) => <rect key={i} x={14 + i * 64} y={30 - (i % 2) * 14} width={46} height={60 + (i % 2) * 14} rx={8} fill={c} stroke={TINTA} strokeWidth={4} />)}
      <rect x={0} y={210} width={400} height={18} fill="#C98A48" stroke={TINTA} strokeWidth={4} />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={70 + i * 130} cy={180} rx={56} ry={30} fill={["#FFFFFF", "#7FE0C0", "#FF9EC4"][i]} stroke={TINTA} strokeWidth={4} />)}
    </g>
    <g transform="translate(1060 640)">
      <rect x={0} y={0} width={520} height={290} fill="#2EC4B6" stroke={TINTA} strokeWidth={6} />
      <rect x={-10} y={-24} width={540} height={28} fill="#FFF3D6" stroke={TINTA} strokeWidth={5} />
      {[20, 270].map((dx) => <rect key={dx} x={dx} y={30} width={230} height={230} rx={8} fill="#3DDC97" stroke={TINTA} strokeWidth={4} />)}
      <g transform="translate(250 -170)"><rect x={0} y={0} width={220} height={146} rx={12} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} /><rect x={16} y={16} width={136} height={110} rx={6} fill={micro ? "#FFE27A" : "#2E3440"} stroke={TINTA} strokeWidth={4} />{[0, 1, 2].map((b) => <circle key={b} cx={186} cy={36 + b * 34} r={9} fill="#3D8BFD" stroke={TINTA} strokeWidth={2} />)}{micro && <path d={`M 40 70 q 20 ${-20 + Math.sin(t * 10) * 10} 40 0 t 40 0`} stroke="#FF7A3D" strokeWidth={6} fill="none" />}</g>
    </g>
    <g transform="translate(1620 250)"><rect x={0} y={0} width={280} height={680} rx={40} fill="#F25C54" stroke={TINTA} strokeWidth={7} /><line x1={0} y1={230} x2={280} y2={230} stroke={TINTA} strokeWidth={6} /><rect x={30} y={120} width={16} height={80} rx={7} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} /><rect x={30} y={270} width={16} height={120} rx={7} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} /><rect x={100} y={300} width={120} height={140} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} transform="rotate(5 160 370)" /><circle cx={140} cy={350} r={20} fill="#FFC93C" /><path d="M 120 410 L 200 410" stroke="#3DDC97" strokeWidth={7} />{[[70, 60, "#3D8BFD"], [210, 90, "#FFC93C"], [230, 520, "#3DDC97"]].map(([a, b, c], i) => <circle key={i} cx={a as number} cy={b as number} r={14} fill={c as string} stroke={TINTA} strokeWidth={3} />)}</g>
    <line x1={960} y1={-200} x2={960} y2={110} stroke={TINTA} strokeWidth={4} />
    <path d="M 920 110 L 1000 110 L 990 150 L 930 150 Z" fill="#FF4F8B" stroke={TINTA} strokeWidth={4} />
    <circle cx={960} cy={170} r={24} fill={luz > 0.5 ? "#FFF6C4" : "#6A6A6A"} stroke={TINTA} strokeWidth={4} />
    {luz > 0.5 && <ellipse cx={960} cy={480} rx={520} ry={420} fill="#FFF6C4" opacity={0.22} />}
    <rect x={-600} y={930} width={3200} height={500} fill="#F7A6C8" />
    {Array.from({ length: 30 }, (_, i) => <line key={i} x1={-600 + i * 120} y1={930} x2={-600 + i * 120 - (i - 13) * 34} y2={1300} stroke="#E886B0" strokeWidth={3} />)}
    <rect x={-600} y={922} width={3200} height={14} fill="#C2509A" stroke={TINTA} strokeWidth={3} />
    <Tinte col="#0E1640" op={(1 - luz) * 0.6} />
  </g>
);
const MesaCocina: React.FC<{ x?: number; libreta?: boolean; cereal?: boolean; t?: number; luz?: number }> = ({ x = 900, libreta, cereal, luz = 1 }) => (
  <g transform={`translate(${x} 940)`}>
    <defs><pattern id="mcuad" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#FFFFFF" /><rect width="20" height="20" fill="#3D8BFD" /><rect x="20" y="20" width="20" height="20" fill="#3D8BFD" /></pattern></defs>
    <path d="M -330 -230 L 330 -230 L 350 -150 L -350 -150 Z" fill="url(#mcuad)" stroke={TINTA} strokeWidth={6} />
    <rect x={-300} y={-150} width={24} height={150} fill="#B8783A" stroke={TINTA} strokeWidth={4} />
    <rect x={276} y={-150} width={24} height={150} fill="#B8783A" stroke={TINTA} strokeWidth={4} />
    {libreta && <g transform="translate(-60 -236) rotate(-4)"><rect x={-70} y={-20} width={140} height={26} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><rect x={-70} y={-20} width={20} height={26} fill="#FFC93C" /></g>}
    {cereal && <g transform="translate(140 -232)"><path d="M -50 0 Q -50 -40 0 -40 Q 50 -40 50 0 Z" fill="#FFFFFF" stroke={TINTA} strokeWidth={4} transform="scale(1 -1) translate(0 0)" /><ellipse cx={0} cy={-4} rx={50} ry={12} fill="#F2B84A" stroke={TINTA} strokeWidth={4} /></g>}
  </g>
);

// ---------------- RECÁMARAS ----------------
const Cuarto: React.FC<{ t: number; abuela?: boolean }> = ({ t, abuela }) => {
  const pared = abuela ? "#9FDCF7" : "#FFB3D1", cobija = abuela ? "#FFC93C" : "#FF6FA8";
  return (
    <g>
      <rect x={-600} y={-400} width={3200} height={1400} fill={pared} />
      {Array.from({ length: 60 }, (_, i) => abuela
        ? <g key={i} transform={`translate(${(i % 12) * 170 - 40} ${Math.floor(i / 12) * 170 + 40})`}><circle r={12} fill="#FFFFFF" opacity={0.6} />{[0, 1, 2, 3, 4].map((p) => <circle key={p} cx={Math.cos(p * 1.26) * 16} cy={Math.sin(p * 1.26) * 16} r={8} fill="#FF8FB1" opacity={0.6} />)}</g>
        : <circle key={i} cx={(i % 12) * 170 + (Math.floor(i / 12) % 2) * 85} cy={Math.floor(i / 12) * 170 + 60} r={16} fill="#FFFFFF" opacity={0.45} />)}
      <g transform="translate(1340 150)">
        <rect x={0} y={0} width={340} height={300} fill="#24306A" stroke={TINTA} strokeWidth={7} />
        <circle cx={240} cy={80} r={34} fill="#FFF6C4" />
        {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={40 + i * 60} cy={40 + (i % 2) * 70} r={4 + (Math.sin(t * 3 + i) > 0 ? 2 : 0)} fill="#FFFFFF" />)}
        <line x1={170} y1={0} x2={170} y2={300} stroke={TINTA} strokeWidth={6} />
        <path d="M -20 -14 L 110 -14 Q 90 120 50 160 Q 10 120 -20 150 Z M 360 -14 L 230 -14 Q 250 120 290 160 Q 330 120 360 150 Z" fill={abuela ? "#FFFFFF" : "#B565F5"} stroke={TINTA} strokeWidth={4} />
      </g>
      {abuela ? (
        <g>
          <g transform="translate(300 180)"><rect x={0} y={0} width={260} height={200} fill="#FFC93C" stroke={TINTA} strokeWidth={8} /><rect x={16} y={16} width={228} height={168} fill="#7FE0C0" /><path d="M 16 150 L 90 80 L 150 130 L 200 90 L 244 140 L 244 184 L 16 184 Z" fill="#3DDC97" /><circle cx={190} cy={50} r={20} fill="#FFE27A" /></g>
          <g transform="translate(700 300)"><rect x={0} y={60} width={360} height={18} fill="#C98A48" stroke={TINTA} strokeWidth={4} />{[["#FF4F8B", 20], ["#FFFFFF", 110], ["#3D8BFD", 200], ["#FFC93C", 290]].map(([c, x], i) => <g key={i}><path d={`M ${x} 60 L ${(x as number) + 10} 10 L ${(x as number) + 40} 10 L ${(x as number) + 50} 60 Z`} fill={c as string} stroke={TINTA} strokeWidth={3} /><circle cx={(x as number) + 25} cy={0} r={14} fill={c as string} stroke={TINTA} strokeWidth={3} /></g>)}</g>
        </g>
      ) : (
        <g>
          <path d="M 100 90 Q 700 170 1300 90" stroke={TINTA} strokeWidth={3} fill="none" />
          {Array.from({ length: 14 }, (_, i) => { const x = 140 + i * 85, u = (x - 700) / 600; return <circle key={i} cx={x} cy={110 + 40 * (1 - u * u) + 12} r={12} fill={COLS[i % 6]} stroke={TINTA} strokeWidth={3} opacity={0.6 + 0.4 * Math.sin(t * 4 + i)} />; })}
          <g transform="translate(260 200) rotate(-4)"><rect x={0} y={0} width={220} height={280} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} /><circle cx={110} cy={110} r={60} fill="#FF4F8B" stroke={TINTA} strokeWidth={4} /><path d="M 70 100 q 15 -20 30 0 M 120 100 q 15 -20 30 0 M 80 140 q 30 30 60 0" stroke={TINTA} strokeWidth={5} fill="none" /><rect x={30} y={210} width={160} height={40} fill="#3DDC97" /></g>
          <g transform="translate(640 260) rotate(3)"><rect x={0} y={0} width={240} height={180} fill="#FFE27A" stroke={TINTA} strokeWidth={6} />{[0, 1, 2].map((i) => <path key={i} d={`M ${40 + i * 70} 140 L ${70 + i * 70} 50 L ${100 + i * 70} 140 Z`} fill={COLS[i + 1]} stroke={TINTA} strokeWidth={3} />)}</g>
          <g transform="translate(1000 320)"><rect x={0} y={60} width={260} height={18} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><circle cx={50} cy={34} r={30} fill="#FFC93C" stroke={TINTA} strokeWidth={4} /><circle cx={130} cy={30} r={32} fill="#7FD3FF" stroke={TINTA} strokeWidth={4} /><circle cx={210} cy={36} r={26} fill="#B565F5" stroke={TINTA} strokeWidth={4} /></g>
        </g>
      )}
      <rect x={-600} y={930} width={3200} height={500} fill={abuela ? "#C98A48" : "#B79CFF"} />
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={-600} y1={960 + i * 40} x2={2600} y2={960 + i * 40} stroke={abuela ? "#A86A30" : "#9A7FE8"} strokeWidth={3} />)}
      <g transform="translate(960 930)">
        <rect x={-460} y={-420} width={60} height={420} rx={14} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} />
        <rect x={400} y={-300} width={60} height={300} rx={14} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} />
        <rect x={-420} y={-180} width={840} height={110} rx={20} fill={cobija} stroke={TINTA} strokeWidth={6} />
        {Array.from({ length: 10 }, (_, i) => abuela
          ? <rect key={i} x={-400 + i * 80} y={-170} width={70} height={45} fill={COLS[i % 6]} stroke={TINTA} strokeWidth={2} />
          : <g key={i} transform={`translate(${-370 + i * 82} -130)`}><path d="M -14 -14 Q 0 -24 14 -14 Q 14 10 0 18 Q -14 10 -14 -14 Z" fill="#F23A2E" stroke={TINTA} strokeWidth={2} /><path d="M -8 -16 L 0 -22 L 8 -16" stroke="#3FC47A" strokeWidth={4} /></g>)}
        <rect x={-400} y={-70} width={800} height={30} fill="#000" opacity={0.15} />
        <ellipse cx={-320} cy={-196} rx={80} ry={36} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} />
      </g>
      {abuela && <g transform="translate(1600 930)"><rect x={-90} y={-220} width={180} height={220} fill="#C98A48" stroke={TINTA} strokeWidth={5} /><rect x={-70} y={-150} width={140} height={20} fill="#A86A30" /><path d="M -50 -220 L -30 -330 L 30 -330 L 50 -220 Z" fill="#FFE27A" stroke={TINTA} strokeWidth={4} /><ellipse cx={0} cy={-300} rx={180} ry={200} fill="#FFF6C4" opacity={0.2} /></g>}
    </g>
  );
};

// ---------------- DATOS CURIOSOS (escenario de «esto es real») ----------------
type TipoDato = "sonrojo" | "mentiras" | "poligrafo" | "capa";
const Dato: React.FC<{ t: number; tipo: TipoDato }> = ({ t, tipo }) => {
  const cols: Record<TipoDato, [string, string]> = { sonrojo: ["#FFD23F", "#FFB03B"], mentiras: ["#7FE0C0", "#B3F5E0"], poligrafo: ["#8FD3FF", "#C6E9FF"], capa: ["#E8B3FF", "#F6DAFF"] };
  return (
    <g>
      <Rayos t={t} cols={cols[tipo]} cx={1300} cy={300} />
      <rect x={-600} y={900} width={3200} height={500} fill="#C98A48" />
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={-600} y1={930 + i * 40} x2={2600} y2={930 + i * 40} stroke="#A86A30" strokeWidth={3} />)}
      <rect x={-600} y={890} width={3200} height={16} fill="#8A4A2E" stroke={TINTA} strokeWidth={3} />
      {tipo === "sonrojo" && <g>
        <g transform="translate(1500 900)"><rect x={-110} y={-360} width={220} height={360} fill="#8A4A2E" stroke={TINTA} strokeWidth={6} />{[0, 1, 2].map((i) => <rect key={i} x={-100} y={-350 + i * 115} width={200} height={14} fill="#5A2E1E" />)}{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-94 + (i % 6) * 32} y={-336 + Math.floor(i / 6) * 115} width={26} height={96} fill={COLS[i % 6]} stroke={TINTA} strokeWidth={3} />)}</g>
        <g transform="translate(330 900)"><rect x={-10} y={-260} width={20} height={260} fill="#8A4A2E" stroke={TINTA} strokeWidth={4} /><circle cx={0} cy={-330} r={80} fill="#7FD3FF" stroke={TINTA} strokeWidth={6} /><path d="M -50 -360 q 30 -20 50 10 q 30 30 40 0 M -60 -300 q 40 20 90 -10" stroke="#3DDC97" strokeWidth={14} fill="none" /></g>
      </g>}
      {tipo === "mentiras" && <g transform="translate(1450 200)"><rect x={0} y={0} width={420} height={300} fill="#2E8B62" stroke="#C98A48" strokeWidth={14} />{Array.from({ length: Math.min(9, Math.floor(1 + t * 2) % 10) }, (_, i) => <line key={i} x1={50 + i * 36} y1={60} x2={50 + i * 36 + (i % 5 === 4 ? -150 : 0)} y2={i % 5 === 4 ? 60 : 160} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />)}</g>}
      {tipo === "poligrafo" && <g transform="translate(1420 900)">
        <rect x={-200} y={-300} width={400} height={300} rx={10} fill="#8A4A2E" stroke={TINTA} strokeWidth={6} />
        <rect x={-180} y={-440} width={360} height={150} rx={8} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} />
        {[0, 1, 2].map((i) => <path key={i} d={`M -170 ${-410 + i * 45} ${Array.from({ length: 18 }, (_, j) => `L ${-170 + j * 20} ${-410 + i * 45 + Math.sin(j * 1.7 + t * 6 + i) * (8 + i * 6)}`).join(" ")}`} stroke={["#F23A2E", "#3D8BFD", "#3FC47A"][i]} strokeWidth={4} fill="none" />)}
        {[0, 1, 2].map((i) => <line key={i} x1={150} y1={-410 + i * 45 + Math.sin(t * 6 + i + 30) * 10} x2={220} y2={-470 + i * 20} stroke={TINTA} strokeWidth={4} />)}
        <path d="M -200 -150 Q -400 -100 -520 -260" stroke={TINTA} strokeWidth={6} fill="none" />
      </g>}
      {tipo === "capa" && <g>
        <g transform="translate(1450 900)"><rect x={-260} y={-260} width={520} height={30} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} /><rect x={-240} y={-230} width={20} height={230} fill="#8A8F99" /><rect x={220} y={-230} width={20} height={230} fill="#8A8F99" />
          <g opacity={0.25 + 0.2 * Math.sin(t * 3)}><rect x={-60} y={-440} width={120} height={180} rx={10} fill="#3D8BFD" stroke={TINTA} strokeWidth={5} strokeDasharray="18 14" /></g>
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={0} cy={-350} r={90 + i * 26} fill="none" stroke="#B565F5" strokeWidth={4} strokeDasharray="10 12" opacity={0.6} />)}
          {[-180, 180].map((fx, i) => <g key={i}><path d={`M ${fx - 30} -260 L ${fx - 20} -340 L ${fx + 20} -340 L ${fx + 30} -260 Z`} fill={i ? "#3DDC97" : "#FF4F8B"} stroke={TINTA} strokeWidth={4} />{[0, 1].map((b) => <circle key={b} cx={fx} cy={-300 - ((t * 60 + b * 30) % 60)} r={6} fill="#FFFFFF" />)}</g>)}
        </g>
      </g>}
      <PapelPicado t={t} y={10} />
    </g>
  );
};
/** escritorio de madera delante de un actor sentado (misma x, y) */
const MesaDato: React.FC<{ x: number; y: number; t: number; mazo?: boolean }> = ({ x, y, t, mazo }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={40} y={-178} width={380} height={26} rx={6} fill="#B8783A" stroke={TINTA} strokeWidth={6} />
    <rect x={60} y={-152} width={340} height={152} fill="#8A4A2E" stroke={TINTA} strokeWidth={5} />
    <rect x={80} y={-130} width={300} height={10} fill="#000" opacity={0.2} />
    <rect x={180} y={-196} width={130} height={18} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} />
    {mazo ? <g transform={`translate(330 -200) rotate(${-30 + Math.abs(Math.sin(t * 5)) * 40})`}><rect x={-6} y={-80} width={12} height={80} fill="#5A2E1E" stroke={TINTA} strokeWidth={3} /><rect x={-26} y={-104} width={52} height={30} rx={6} fill="#8A4A2E" stroke={TINTA} strokeWidth={4} /></g>
      : <path d="M 330 -200 Q 380 -300 360 -330 Q 340 -290 320 -200 Z" fill="#FFFFFF" stroke={TINTA} strokeWidth={3} />}
  </g>
);

// ---------------- PANTALLAS COMPLETAS ----------------
const Mano: React.FC<{ x: number; y: number; a?: number; manga?: string; s?: number; o?: number }> = ({ x, y, a = 0, manga = TU.camisa, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} opacity={o}>
    <path d="M 0 0 L 0 520" stroke={TINTA} strokeWidth={130} strokeLinecap="round" />
    <path d="M 0 0 L 0 520" stroke={manga} strokeWidth={118} strokeLinecap="round" />
    <circle cx={0} cy={-30} r={90} fill={TU.piel} stroke={TINTA} strokeWidth={7} />
  </g>
);
/** celular grande en la mano; children se dibuja en la pantalla (x -205..205, y -405..385) */
const TelGrande: React.FC<{ k: number; id: string; fondo?: string; mesa?: string; children: React.ReactNode }> = ({ k, id, fondo = "#FFC93C", mesa = "#FF7A3D", children }) => (
  <g>
    <FondoDetalle col={fondo} mesa={mesa} />
    <defs><clipPath id={id}><rect x={-205} y={-405} width={410} height={790} rx={24} /></clipPath></defs>
    <g transform={`translate(960 ${560 + Math.sin(k * 1.3) * 6}) rotate(-3)`}>
      <Mano x={70} y={340} />
      <rect x={-232} y={-450} width={464} height={880} rx={50} fill="#2A2A2A" stroke={TINTA} strokeWidth={8} />
      <g clipPath={`url(#${id})`}><rect x={-205} y={-405} width={410} height={790} fill="#FFFFFF" />{children}</g>
      <Mano x={-130} y={370} a={18} s={0.75} />
    </g>
  </g>
);
/** un muñeco metido en un recuadro (para pantallas y recuerdos): cabeza centrada en (cx, cy) */
const Busto: React.FC<{ t: number; cx: number; cy: number; s: number; a: P & { q: string; look: Look } }> = ({ t, cx, cy, s, a: { q, silla, ...a } }) => {
  void silla;
  return <Cabezon t={t} x={cx} y={cy + 422 * s} s={s} sombra={false} boca={boca(t, q)} {...a} />;
};
const VideoLlamada: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <TelGrande k={k} id="vll" fondo="#7FE0C0" mesa="#3D8BFD">
    <rect x={-205} y={-405} width={410} height={420} fill="#FFE27A" />
    <rect x={-120} y={-300} width={240} height={180} fill="#FF9EC4" stroke={TINTA} strokeWidth={4} />
    <Busto t={t} cx={0} cy={-170} s={0.75} a={{ q: "emiliano", look: EMI, emo: t > T("s08b") ? "preocupado" : "neutral", yaw: 0.1, ...G.rasca(t) }} />
    {[["#B3F5E0", -205, AL(1)], ["#C6E9FF", 0, AL(4)]].map(([c, x, lk], i) => (
      <g key={i}><rect x={x as number} y={15} width={205} height={200} fill={c as string} stroke={TINTA} strokeWidth={3} /><Busto t={t} cx={(x as number) + 102} cy={120} s={0.36} a={{ q: `x${i}`, look: lk as Look, emo: "neutral", yaw: 0.2 * (i ? 1 : -1) }} /></g>
    ))}
    <rect x={-205} y={215} width={410} height={170} fill="#FFB3D1" stroke={TINTA} strokeWidth={3} />
    <Busto t={t} cx={0} cy={310} s={0.36} a={{ q: "tu", look: TU, emo: t > T("s08b") ? "sorpresa" : "feliz", rubor: 0.8 }} />
    <g opacity={r(t, T("s08b", 3), T("s08b", 4))}><rect x={-205} y={215} width={410} height={170} fill="#FFB3D1" /><Brillos x={0} y={300} t={t} rad={90} /></g>
  </TelGrande>
);
const TelVistas: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const n = Math.round(mix(37, 4800, r(k, 0.3, 4.6)));
  return (
    <TelGrande k={k} id="tvi" fondo="#FF8FB1" mesa="#B565F5">
      <rect x={-205} y={-405} width={410} height={420} fill="#FFD23F" />
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-205 + i * 70} y={-120} width={70} height={140} fill={i % 2 ? "#F25C54" : "#FFFFFF"} />)}
      <Busto t={t} cx={0} cy={-230} s={0.55} a={{ q: "x9", look: IKER, sentado: true, emo: "sorpresa", ...G.arriba(t), boca: yap(t, 12) }} />
      <g transform="translate(110 -60)"><Tenis rot={-20 + Math.sin(t * 5) * 10} /></g>
      <rect x={-205} y={-20} width={410} height={12} fill="#DDDDDD" /><rect x={-205} y={-20} width={410 * ((k * 0.3) % 1)} height={12} fill="#F23A2E" />
      <g transform="translate(-170 80)"><ellipse cx={20} cy={0} rx={26} ry={16} fill="none" stroke={TINTA} strokeWidth={5} /><circle cx={20} cy={0} r={7} fill={TINTA} /></g>
      <text x={-110} y={95} fontFamily={F} fontSize={52} fill={TINTA}>{n.toLocaleString("en-US")}</text>
      {Array.from({ length: 6 }, (_, i) => { const kk = (k * 0.7 + i / 6) % 1; return <path key={i} d="M 0 8 C -24 -12 -12 -30 0 -16 C 12 -30 24 -12 0 8 Z" fill="#FF4F8B" stroke={TINTA} strokeWidth={3} transform={`translate(${140 - i * 12 + Math.sin(kk * 9) * 14} ${360 - kk * 300}) scale(${1.4})`} opacity={1 - kk} />; })}
      {[0, 1, 2].map((i) => <rect key={i} x={-180} y={160 + i * 60} width={300 - i * 60} height={30} rx={10} fill="#E8EEF4" />)}
    </TelGrande>
  );
};
const TelCuadros: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const con = Math.floor(k / 1.1) % 2 === 0;
  return (
    <TelGrande k={k} id="tcu" fondo="#7FD3FF" mesa="#2EC4B6">
      <rect x={-205} y={-405} width={410} height={500} fill="#FFD23F" />
      <rect x={-205} y={-40} width={410} height={135} fill="#FFFFFF" />
      <g opacity={con ? 1 : 0}><Busto t={t} cx={90} cy={-250} s={0.42} a={{ q: "x8", look: TU, emo: "sorpresa", boca: 0, bD: { h: 60, c: 30 }, manoD: <Charola /> }} /></g>
      {!con && <g><circle cx={90} cy={-200} r={90} fill="none" stroke="#F23A2E" strokeWidth={8} strokeDasharray="20 12" /></g>}
      <Busto t={t} cx={-80} cy={-200} s={0.48} a={{ q: "x9", look: IKER, emo: "sorpresa", ...G.arriba(t), boca: 0.6 }} />
      <rect x={-205} y={95} width={410} height={14} fill="#DDDDDD" /><rect x={-205} y={95} width={con ? 190 : 200} height={14} fill="#F23A2E" />
      {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-190 + i * 80} y={140} width={70} height={90} fill={i === (con ? 2 : 3) ? "#FFE27A" : "#C6E9FF"} stroke={i === (con ? 2 : 3) ? "#F23A2E" : TINTA} strokeWidth={i === (con ? 2 : 3) ? 6 : 2} />)}
      <g transform={`translate(${-60 + Math.sin(k * 3) * 20} 300)`}><circle r={36} fill="#F7DCC2" stroke={TINTA} strokeWidth={4} /></g>
    </TelGrande>
  );
};
const TelFotoLibreta: React.FC<{ k: number }> = ({ k }) => (
  <TelGrande k={k} id="tfl" fondo="#FF9EC4" mesa="#3D8BFD">
    <rect x={-205} y={-405} width={410} height={790} fill="#2E3440" />
    <g transform={`translate(0 -20) rotate(-6) scale(${1 + 0.06 * r(k, 0, 4)})`}>
      <rect x={-170} y={-260} width={340} height={440} fill="#FFFDF2" stroke={TINTA} strokeWidth={4} />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={-170} y1={-200 + i * 46} x2={170} y2={-200 + i * 46} stroke="#9DC6F2" strokeWidth={2} />)}
      <line x1={-120} y1={-260} x2={-120} y2={180} stroke="#F28A8A" strokeWidth={3} />
      <text x={-100} y={-150} fontFamily={MANO} fontSize={34} fill="#2A3A5A">Rocío</text>
      <text x={150} y={-150} textAnchor="end" fontFamily={MANO} fontSize={34} fill="#2A3A5A">4,200</text>
      <text x={-100} y={-58} fontFamily={MANO} fontSize={34} fill="#2A3A5A">interés</text>
      <text x={150} y={-58} textAnchor="end" fontFamily={MANO} fontSize={34} fill="#F23A2E">+300</text>
      <line x1={-100} y1={-20} x2={150} y2={-20} stroke="#2A3A5A" strokeWidth={4} />
      <text x={150} y={34} textAnchor="end" fontFamily={MANO} fontSize={44} fill="#F23A2E">4,500</text>
    </g>
  </TelGrande>
);
const ManosTubo: React.FC<{ t: number; k: number; o: number }> = ({ t, k, o }) => (
  <g>
    <g transform="translate(960 540) scale(2.4) translate(-1000 -330)"><CamionIn t={t} tubos={[1000]} /></g>
    <Tinte col="#FFFFFF" op={0.15} />
    <Mano x={820} y={620 + Math.sin(k * 2) * 6} a={-28} o={o} s={0.9} />
    <Mano x={1100} y={480 + Math.sin(k * 2 + 1) * 6} a={24} o={o} s={0.9} />
    {o < 0.8 && <><Brillos x={860} y={560} t={t} rad={160} /><Brillos x={1080} y={420} t={t + 1} rad={160} /></>}
  </g>
);
const HojaReglas: React.FC<{ t: number; k: number; desde: number; n: number }> = ({ t, k, desde, n }) => {
  const reglas = ["1. 100% + su voz", "2. 99% = visible", "3. su frase + 8 seg"];
  return (
    <g>
      <FondoDetalle col="#FFB3D1" mesa="#FF6FA8" />
      <g transform="translate(940 540) rotate(-3)">
        <rect x={-430} y={-420} width={860} height={800} fill="#FFFDF2" stroke={TINTA} strokeWidth={7} />
        {Array.from({ length: 15 }, (_, i) => <line key={i} x1={-430} y1={-330 + i * 50} x2={430} y2={-330 + i * 50} stroke="#9DC6F2" strokeWidth={3} />)}
        <line x1={-340} y1={-420} x2={-340} y2={380} stroke="#F28A8A" strokeWidth={4} />
        <text x={-310} y={-340} fontFamily={MANO} fontSize={52} fill="#8A3FD1">REGLAS</text>
        <path d="M -310 -326 L 0 -326" stroke="#8A3FD1" strokeWidth={6} />
        {reglas.slice(0, n).map((txt, i) => {
          const p = i < desde ? 1 : r(k, 0.3 + (i - desde) * 2.2, 2 + (i - desde) * 2.2);
          return <g key={i}><text x={-300} y={-200 + i * 150} fontFamily={MANO} fontSize={58} fill="#8A3FD1">{txt.slice(0, Math.ceil(txt.length * p))}</text>{i === 1 && p > 0.99 && <path d="M -300 -30 L 300 -30" stroke="#FF4F8B" strokeWidth={6} opacity={0.7} />}</g>;
        })}
        <g transform={`translate(${-280 + 40 * Math.sin(k * 3)} 300)`}><rect x={-12} y={-120} width={24} height={120} fill="#8A3FD1" stroke={TINTA} strokeWidth={4} transform="rotate(30)" /></g>
      </g>
      <g transform="translate(1520 1100)"><Gato x={0} y={0} t={t} s={1.6} flip mira={-2} /></g>
    </g>
  );
};
const CuadernoPerro: React.FC<{ t: number; k: number; brillo?: boolean }> = ({ t, k, brillo }) => (
  <g>
    <FondoDetalle col="#FFE27A" mesa="#F25C54" />
    <g transform={`translate(960 560) rotate(-4) scale(${1 + 0.04 * k})`}>
      <rect x={-620} y={-380} width={1240} height={740} rx={16} fill="#3D8BFD" stroke={TINTA} strokeWidth={8} />
      <rect x={-590} y={-350} width={580} height={680} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />
      <rect x={10} y={-350} width={580} height={680} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />
      {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={0} cy={-320 + i * 70} r={12} fill="#D8DEE8" stroke={TINTA} strokeWidth={3} />)}
      <g transform="translate(-320 160) scale(2.2)"><Perro x={0} y={0} t={t} col="#FFC93C" /><path d="M 20 -120 Q 58 -170 96 -120 Z" fill="#F23A2E" stroke={TINTA} strokeWidth={4} /><rect x={18} y={-124} width={80} height={10} rx={4} fill="#C9362E" stroke={TINTA} strokeWidth={3} /></g>
      {[0, 1, 2].map((i) => <circle key={i} cx={180 + i * 130} cy={-120 + (i % 2) * 60} r={50} fill="none" stroke="#8A8F99" strokeWidth={5} />)}
      <path d="M 120 120 Q 300 60 480 140" stroke="#8A8F99" strokeWidth={5} fill="none" />
    </g>
    {brillo && <Brillos x={1300} y={500} t={t} rad={260} />}
  </g>
);
const Cochinito: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const roto = r(k, 0.6, 1);
  return (
    <g>
      <FondoDetalle col="#FFD966" mesa="#3D8BFD" />
      <g transform="translate(860 700)">
        {[[-1, -40], [1, 40]].map(([sg, dx], i) => <g key={i} transform={`translate(${dx * roto * 3} ${-roto * 20}) rotate(${sg * roto * 25})`}>
          <path d={sg < 0 ? "M 0 -200 Q -260 -200 -260 -40 Q -260 80 0 80 L 20 0 L -20 -60 Z" : "M 0 -200 Q 260 -200 260 -40 Q 260 80 0 80 L 20 0 L -20 -60 Z"} fill="#FF8FB1" stroke={TINTA} strokeWidth={7} strokeLinejoin="round" />
          {sg < 0 ? <g><circle cx={-180} cy={-80} r={10} fill={TINTA} /><ellipse cx={-262} cy={-40} rx={30} ry={40} fill="#FF6FA8" stroke={TINTA} strokeWidth={5} /></g> : <path d="M 250 -60 q 40 -10 30 30" stroke={TINTA} strokeWidth={6} fill="none" />}
        </g>)}
        {Array.from({ length: 16 }, (_, i) => { const p = r(k, 0.8 + i * 0.05, 1.4 + i * 0.05); const px = (rnd(i) - 0.5) * 900 * p, py = 40 + rnd(i + 3) * 80 * p; return <g key={i} transform={`translate(${px + (i === 3 ? r(k, 2.5, 3.5) * 200 : 0)} ${py})`}><ellipse rx={30} ry={14} fill="#FFD23F" stroke={TINTA} strokeWidth={4} /><ellipse rx={14} ry={6} fill="#FFE98A" /></g>; })}
      </g>
      <g transform={`translate(${1700 - r(k, 2.2, 3) * 300 + r(k, 3.2, 4) * 300} 740)`}><ellipse cx={0} cy={0} rx={120} ry={60} fill="#F5A54A" stroke={TINTA} strokeWidth={7} />{[-50, 0, 50].map((dx) => <line key={dx} x1={-110} y1={dx / 3} x2={-80} y2={dx / 3} stroke={TINTA} strokeWidth={5} />)}<path d="M 40 -50 q 30 -20 60 0" stroke="#D9782E" strokeWidth={10} fill="none" /></g>
    </g>
  );
};
const DentroLocker: React.FC<{ t: number; k: number; contar?: boolean }> = ({ t, k, contar }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#3D8BFD" />
    <rect x={420} y={40} width={1080} height={1000} fill="#2A3560" stroke={TINTA} strokeWidth={10} />
    <rect x={420} y={430} width={1080} height={24} fill="#8A8F99" stroke={TINTA} strokeWidth={5} />
    {!contar && <g>
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${560 + i * 150} 430)`}><rect x={-46} y={-230} width={92} height={230} rx={22} fill={["#3D8BFD", "#7FD3FF", "#3DDC97"][i]} stroke={TINTA} strokeWidth={6} /><rect x={-30} y={-270} width={60} height={44} rx={8} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} /><rect x={-36} y={-180} width={20} height={150} fill="#FFFFFF" opacity={0.35} /></g>)}
      <g transform="translate(1230 400) scale(3.2)"><Tenis /></g><g transform="translate(1250 280) scale(3) "><Tenis rot={-8} /></g>
      <g transform={`translate(960 ${860 - 20 * Math.sin(t * 3)}) scale(4)`}><Sobre /></g>
      <ellipse cx={960} cy={760} rx={260} ry={120} fill="#FFE27A" opacity={0.25 + 0.15 * Math.sin(t * 4)} />
      <g opacity={r(k, 2.5, 3.5) * 0.35}><Mano x={1300} y={1050} a={-35} /></g>
    </g>}
    {contar && <g>
      <g transform="translate(700 760) scale(3)"><Sobre /></g>
      {Array.from({ length: 9 }, (_, i) => { const p = r(k, 0.4 + i * 0.6, 0.8 + i * 0.6); return (
        <g key={i} opacity={p} transform={`translate(${1000 + (i % 3) * 40 + p * 60} ${700 - i * 14}) rotate(${-10 + i * 3})`}>
          <rect x={-150} y={-70} width={300} height={140} rx={8} fill={i % 2 ? "#8EB0F0" : "#FF9EC4"} stroke={TINTA} strokeWidth={5} />
          <circle cx={0} cy={0} r={40} fill="none" stroke={TINTA} strokeWidth={4} opacity={0.5} />
          <text x={-130} y={-28} fontFamily={F} fontSize={36} fill="#2E2E2E">{i % 2 ? 500 : 200}</text>
          {i === 6 && <rect x={-30} y={-80} width={50} height={160} fill="#FFFFFF" opacity={0.6} stroke="#8A8F99" strokeWidth={2} />}
        </g>
      ); })}
      <g opacity={0.35}><Mano x={1400} y={1000} a={-50} s={0.9} /><Mano x={760} y={1060} a={30} s={0.9} /></g>
      <Brillos x={1100} y={600} t={t} rad={260} />
    </g>}
  </g>
);
/** recuerdo dentro de la puerta del locker (espejo): children se dibuja en el mundo 1920×1080 */
const Espejo: React.FC<{ t: number; k: number; children: React.ReactNode; col?: string; id: string }> = ({ t, k, children, col = "#FFC93C", id }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill={col} />
    {Array.from({ length: 5 }, (_, v) => <rect key={v} x={240} y={60 + v * 30} width={1440} height={14} rx={6} fill="#000" opacity={0.15} />)}
    <defs><clipPath id={id}><rect x={330} y={220} width={1260} height={760} rx={40} /></clipPath></defs>
    <rect x={318} y={208} width={1284} height={784} rx={46} fill="#D8DEE8" stroke={TINTA} strokeWidth={8} />
    <g clipPath={`url(#${id})`}>
      <g transform={`translate(330 220) scale(${0.656 * (1 + 0.03 * k)})`}>{children}</g>
      <path d={`M ${400 + ((t * 120) % 1600)} 220 l 120 0 l -300 760 l -120 0 Z`} fill="#FFFFFF" opacity={0.25} />
      <rect x={330} y={220} width={1260} height={760} fill="#BFE8FF" opacity={0.12} />
    </g>
  </g>
);
const Mitades: React.FC<{ t: number; k: number; izq: React.ReactNode; der: React.ReactNode }> = ({ izq, der }) => (
  <g>
    <rect x={0} y={0} width={1920} height={1080} fill="#FF8FB1" />
    <defs><clipPath id="mi1"><rect x={40} y={140} width={900} height={800} rx={30} /></clipPath><clipPath id="mi2"><rect x={980} y={140} width={900} height={800} rx={30} /></clipPath></defs>
    <g clipPath="url(#mi1)"><g transform="translate(-180 140) scale(0.74)">{izq}</g></g>
    <g clipPath="url(#mi2)"><g transform="translate(760 140) scale(0.74)">{der}</g></g>
    <rect x={40} y={140} width={900} height={800} rx={30} fill="none" stroke={TINTA} strokeWidth={10} />
    <rect x={980} y={140} width={900} height={800} rx={30} fill="none" stroke={TINTA} strokeWidth={10} />
  </g>
);

/** por dentro del locker 47: suéter con olor a quesadilla, examen viejo y tú (invisible) apretada */
const Locker47: React.FC<{ t: number; tierno?: boolean }> = ({ t, tierno }) => (
  <g>
    <rect x={-100} y={-100} width={2200} height={1300} fill="#5A3FA8" />
    <rect x={560} y={0} width={800} height={1080} fill="#7B5FD1" stroke={TINTA} strokeWidth={10} />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={700} y={60 + i * 50} width={520} height={18} rx={8} fill="#FFE27A" opacity={0.85} />)}
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${700} ${78 + i * 50} L 1220 ${78 + i * 50} L 1300 ${700 + i * 40} L 620 ${700 + i * 40} Z`} fill="#FFE27A" opacity={0.06} />)}
    <g transform="translate(700 300)"><line x1={0} y1={-60} x2={0} y2={0} stroke={TINTA} strokeWidth={5} /><path d="M -90 0 L 90 0 L 110 80 L 70 80 L 70 300 L -70 300 L -70 80 L -110 80 Z" fill="#3DDC97" stroke={TINTA} strokeWidth={6} />{[0, 1, 2].map((i) => { const k = (t * 0.5 + i / 3) % 1; return <path key={i} d={`M ${20 + i * 30} 80 q 14 -30 0 -60`} stroke="#C9B37A" strokeWidth={6} fill="none" opacity={0.7 * Math.sin(k * Math.PI)} transform={`translate(0 ${-k * 50})`} />; })}</g>
    <g transform="translate(1210 720) rotate(8)"><rect x={-80} y={-110} width={160} height={210} fill="#FFFDF2" stroke={TINTA} strokeWidth={5} />{[0, 1, 2, 3].map((i) => <line key={i} x1={-60} y1={-60 + i * 30} x2={50} y2={-60 + i * 30} stroke="#9DC6F2" strokeWidth={4} />)}<circle cx={40} cy={-80} r={24} fill="none" stroke="#F23A2E" strokeWidth={5} /><text x={40} y={-68} textAnchor="middle" fontFamily={MANO} fontSize={32} fill="#F23A2E">5</text></g>
    <Fant t={t} a={A("tu", TU, 960, { y: 1060, emo: tierno ? "triste" : "preocupado", yaw: tierno ? 0.4 : 0, mira: tierno ? [3, -2] : [0, -2], ...(tierno ? G.pecho : G.cruz), rubor: tierno ? 1 : 0, sudor: tierno ? 0 : 1, lagrima: tierno ? 0.5 : 0 })} o={0.42} />
  </g>
);
/** vista desde la rendija del locker */
const Rendija: React.FC = () => (
  <g>
    <rect x={-800} y={-600} width={3600} height={760} fill="#3A2A70" />
    <rect x={-800} y={980} width={3600} height={900} fill="#3A2A70" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-800} y={250 + i * 190} width={3600} height={95} fill="#3A2A70" />)}
    <rect x={-800} y={-600} width={1050} height={2400} fill="#3A2A70" /><rect x={1850} y={-600} width={1000} height={2400} fill="#3A2A70" />
  </g>
);

// ---------------- ATAJOS DE ESCENA ----------------
type CamP = { mov?: boolean; rojo?: boolean; luz?: number; sacude?: number; tubos?: number[]; radio?: boolean };
const bus = (o: CamP = {}, extra?: (t: number) => React.ReactNode) => (t: number) => <g><CamionIn t={t} {...o} />{extra?.(t)}</g>;
const gil = (t: number, p: P = {}): Actor => A("gildardo", GIL, 300, { ...SEN, flip: true, ...G.cargar, yaw: -0.3, ...p });
const emiS = (p: P = {}): Actor => A("emiliano", EMI, 1560, { ...SEN, flip: true, yaw: 0.3, ...p });
const uliS = (p: P = {}): Actor => A("ulises", ULI, 1260, { ...SEN, yaw: 0.3, ...p });
const sacudon = (t: number, a: number) => (t > a && t < a + 1.6 ? 1 : 0);
const salon = (o: { reloj?: number; calor?: boolean } = {}, extra?: (t: number) => React.ReactNode) => (t: number) => <g><Salon t={t} {...o} />{extra?.(t)}</g>;
const ALUMNOS = [260, 620, 980, 1340, 1700];
const pupis = (xs: number[] = ALUMNOS) => <g>{xs.map((x, i) => <Pupitre key={x} x={x} y={880} col={COLS[(i + 1) % 6]} />)}</g>;
const extrasSalon = (t: number, skip: number[], f: (i: number) => P = () => ({})): Actor[] =>
  ALUMNOS.map((x, i) => (skip.includes(i) ? null : A(`x${i}`, AL(i), x, { ...SB, yaw: 0.3, emo: "neutral", ...f(i) }))).filter((a): a is Actor => !!a);

export const PLANOS: Plano[] = [
  // ======== s01 GANCHO: desaparecida en el camión ========
  { a: "s01", set: bus({}, (t) => <Fant t={t} a={A("tu", TU, 980, { ...SEN, ...TUBO, emo: "sorpresa", yaw: 0.2, mira: [3, -2], rubor: 0.8, sudor: 0.6 })} o={0.45 + 0.4 * Math.sin(t * 6)} />),
    act: (t) => [gil(t), uliS({ emo: "feliz", ...G.habla(t), boca: yap(t) }), emiS({ emo: "feliz", ...G.trabaja(t), manoI: <Cuaderno /> })],
    frente: (t) => <Barrita x={1560} y={bY(SEN)} p={100} t={t} a={0.5 + 0.5 * Math.sin(t * 6)} />, fijo: [1100, 560, 1.3] },
  { a: "s01b", set: bus(), act: (t) => [gil(t), A("tu", TU, 980, { ...SEN, ...TUBO, emo: "pensando", yaw: 0.5, mira: [4, 0], rubor: 0.6 }), uliS({ emo: "feliz", mira: [3, 0] }), emiS({ emo: "neutral", ...G.trabaja(t), manoI: <Cuaderno />, mira: [0, 3] })] },
  { a: "s01c", set: bus(), act: (t) => [A("tu", TU, 980, { ...SEN, ...TUBO, emo: t > T("s01c", 2) ? "sorpresa" : "pensando", yaw: 0.6, mira: [4, -1], rubor: r(t, T("s01c", 1), T("s01c", 3)) }), uliS({ emo: "sorpresa", yaw: 0.6, mira: [3, 0] }), emiS({ emo: "feliz", ...G.habla(t), rubor: 0.5 })],
    frente: (t) => <Barrita x={1560} y={bY(SEN)} p={100 * r(t, T("s01c", 0.5), T("s01c", 4))} t={t} a={r(t, T("s01c", 0.3), T("s01c", 0.8))} />, ver: barV(1560, bY(SEN)) },
  { a: "s01d", set: (t) => { const o = fade(t, T("s01d", 0.3)); const v = A("tu", TU, 980, { ...SEN, ...TUBO, emo: "sorpresa", yaw: 0.2, mira: [0, 3] }); return <g><CamionIn t={t} />{o <= 0.97 && <Fant t={t} a={v} o={o} />}</g>; },
    act: (t) => { const k = t - T("s01d"); const o = fade(t, T("s01d", 0.3)); const sit = k > 4.6;
      return [...vis(A("tu", TU, 980, { ...SEN, ...TUBO, emo: "sorpresa", yaw: 0.2, mira: [0, 3] }), o), gil(t),
        sit ? A("x1", SENORA, 980, { ...SEN, emo: "neutral", yaw: 0.2, ...G.cargar, manoD: <Bolsa col="#3FC47A" />, manoI: <Bolsa col="#F25C54" />, salto: Math.max(0, 1 - (k - 4.6) * 4) * 20 })
          : A("x1", SENORA, 0, { ...camina(t, T("s01d", 1.2), T("s01d", 4.4), 300, 900), emo: "neutral", yaw: 0.3, manoD: <Bolsa col="#3FC47A" />, manoI: <Bolsa col="#F25C54" /> }),
        uliS({ emo: "neutral" }), emiS({ emo: "feliz", ...G.trabaja(t), manoI: <Cuaderno /> })]; } },
  { a: "s01e", set: bus({}, (t) => <Fant t={t} a={A("tu", TU, 980, { ...SEN, ...G.arriba(t), emo: "enojado", yaw: 0.3, mira: [0, -3], sudor: 1 })} o={0.3} />),
    act: (t) => [A("x1", SENORA, 980, { ...SEN, emo: "sorpresa", yaw: Math.sin(t * 6) * 0.6, ...G.cargar, manoD: <Bolsa col="#3FC47A" />, salto: 18 * Math.abs(Math.sin(t * 9)), sudor: 1 })], fijo: [980, 560, 1.7] },
  { a: "s01f", set: salon({}, (t) => <Fant t={t} a={A("tu", TU, 960, { emo: "sorpresa", yaw: 0, mira: [0, -1], sudor: 1, ...G.pecho })} o={0.55 + 0.4 * Math.sin(t * 4)} />),
    act: (t) => [...[200, 420, 1500, 1720].map((x, i) => A(`x${i}`, AL(i + 2), x, { emo: "sorpresa" as const, yaw: i < 2 ? 0.5 : -0.5, flip: i >= 2, ...(i % 2 ? G.senala(t) : G.oreja), manoD: i % 2 ? undefined : <Tel /> })),
      A("emiliano", EMI, 1250, { flip: true, emo: "sorpresa", yaw: 0.4, ...G.arriba(t), rubor: 1, boca: t > T("s01f", 4.2) ? yap(t, 8) : 0 })] },
  { a: "s01g", set: bus({}, (t) => <g><Rayos t={t} cols={["#FFFFFF00", "#FF9EC4"]} cx={960} cy={300} /><Fant t={t} a={A("tu", TU, 760, { ...TUBO, emo: "sorpresa", yaw: 0.5, mira: [4, -2], rubor: 1 })} o={0.5 + 0.35 * Math.sin(t * 3)} /></g>),
    act: (t) => [A("emiliano", EMI, 1200, { flip: true, emo: "pensando", yaw: 0.5, ...G.rasca(t), rubor: 0.6 })],
    frente: (t) => <Barrita x={1200} y={bY({})} p={100} t={t} />, fijo: [980, 520, 1.25] },
  { a: "s01h", set: bus(), act: (t) => { const k = t - T("s01h"); return [gil(t), A("tu", TU, 980, { ...SEN, ...TUBO, emo: "pensando", yaw: 0.4 }), A("x1", SENORA, mix(900, 300, r(k, 0, 1.8)), { emo: "sorpresa", yaw: 0.3, paso: k < 1.8 ? -t * 2.4 : null, manoD: <Bolsa col="#3FC47A" /> }), emiS({ ...G.trabaja(t), manoI: <Cuaderno /> })]; },
    frente: (t) => <g opacity={0.5}>{Array.from({ length: 8 }, (_, i) => <rect key={i} x={((i * 400 + t * 3000) % 2600) - 400} y={100 + i * 120} width={420} height={10} rx={5} fill="#FFFFFF" />)}</g> },

  // ======== s02 Tamales a las cinco y media ========
  { a: "s02", set: (t) => <Esquina t={t} hora="manana" />, act: (t) => [A("rocio", ROCIO, 760, { emo: "feliz", yaw: 0.4, ...G.trabaja(t) }), A("tu", TU, 1180, { flip: true, emo: "triste", yaw: 0.3, ...G.trabaja(t + 1), boca: Math.max(0, Math.sin(t * 1.4)) * 0.9, ladeo: 6 })], frente: (t) => <Carrito x={960} t={t} /> },
  { a: "s02b", set: (t) => <Esquina t={t} hora="manana" />, act: (t) => [A("rocio", ROCIO, 760, { emo: "feliz", yaw: 0.4, ...G.da, manoD: <Tamal />, boca: yap(t, 7) }), A("tu", TU, 1180, { flip: true, emo: "neutral", yaw: 0.4, ...G.trabaja(t) }), A("x1", AL(4), 0, { ...camina(t, T("s02b"), T("s02b", 2.5), 1900, 1560), emo: "feliz", yaw: -0.3 })], frente: (t) => <Carrito x={960} t={t} /> },
  { a: "s02c", set: (t) => <Esquina t={t} hora="manana" />, act: (t) => [A("rocio", ROCIO, 760, { emo: "enojado", yaw: 0.5, ...G.senala(t) }), A("tu", TU, 1180, { flip: true, emo: t > T("s02c", 2.6) ? "sorpresa" : "pensando", yaw: 0.2, bD: { h: 60 + Math.sin(t * 3) * 30, c: 20 }, manoD: <Tamal col="#FFB3C6" /> })], frente: (t) => <Carrito x={960} t={t} /> },
  { a: "s02d", set: (t) => <Esquina t={t} hora="manana" />, act: (t) => [A("rocio", ROCIO, 760, { emo: "pensando", yaw: 0.6, mira: [3, 2], ...G.rasca(t) }), A("tu", TU, 1180, { flip: true, emo: "pensando", yaw: 0.6, mira: [-3, 2], ...G.rasca(t + 1) })], frente: (t) => <Carrito x={960} t={t} humo={1} />, ver: [930, 400, 420, 340] },
  { a: "s02e", set: (t) => <Esquina t={t} hora="manana" />, act: (t) => [A("rocio", ROCIO, 760, { emo: "preocupado", yaw: -0.4, mira: [-3, 0], bD: { h: 60, c: 30 }, sudor: 0.6 }), A("tu", TU, 1180, { flip: true, emo: "sorpresa", yaw: 0.5, mira: [-3, 2] })], frente: (t) => <Carrito x={960} t={t} /> },
  { a: "s02e", o: 3.2, full: (t, k) => <Libreta k={k} manga={ROCIO.camisa} filas={[["Préstamo Begoña", "4,200"], ["Abono enero", "0"], ["Abono febrero", "0"]]} total="Debo: $4,200" /> },
  { a: "s02g", set: (t) => <Esquina t={t} hora="manana" />, act: (t) => [A("rocio", ROCIO, 760, { emo: "feliz", yaw: 0.5, ...(t > T("s02g", 2.5) ? G.saludo(t) : { ...G.da, manoD: <Tamal col="#B3F5A0" /> }) }), A("tu", TU, 0, { ...camina(t, T("s02g", 2.2), T("s02g", 4.4), 1180, 1900), emo: "sorpresa", yaw: 0.4, ...(t < T("s02g", 2.2) ? { flip: true, manoD: <Tamal col="#B3F5A0" />, bD: { h: 70, c: 10 } } : {}) })], frente: (t) => <Carrito x={960} t={t} /> },

  // ======== s03 El camión que se apaga ========
  { a: "s03", set: bus({ rojo: true, radio: true }), act: (t) => [gil(t, { emo: "triste", lagrima: 1 }), A("tu", TU, 0, { ...camina(t, T("s03a", 0.5), T("s03a", 4), 520, 950), y: 950, emo: "neutral", yaw: 0.3, manoI: <Tamal col="#B3F5A0" /> }), uliS({ ...G.boca, manoD: <Tamal col="#B3F5A0" />, emo: "feliz" }), emiS({ ...G.trabaja(t), manoI: <Cuaderno /> })] },
  { a: "s03b", set: bus({ rojo: true, mov: false, radio: true }), act: (t) => [gil(t, { emo: "triste", lagrima: 1, yaw: 0.4, flip: false, bD: { h: 150, c: 40 }, manoD: <Panuelo t={t} /> }), A("tu", TU, 620, { y: 950, flip: true, emo: "preocupado", yaw: 0.4, ...G.pecho })] },
  { a: "s03c", set: (t) => <CamionIn t={t} sacude={sacudon(t, T("s03c", 1)) + sacudon(t, T("s03c", 4))} luz={t > T("s03c", 1.4) && t < T("s03c", 3.4) ? 0.3 : 1} mov={!(t > T("s03c", 1.4) && t < T("s03c", 3.4))} />,
    act: (t) => [gil(t, { emo: "triste", lagrima: 1 }), A("tu", TU, 950, { y: 950, ...TUBO, emo: "sorpresa", salto: sacudon(t, T("s03c", 1)) * 20 * Math.abs(Math.sin(t * 20)), yaw: 0.2 }), A("x1", SENORA, 720, { ...SEN, emo: "preocupado", ...G.arriba(t) }), uliS({ emo: "sorpresa", ...G.arriba(t) }), emiS({ emo: "neutral", ...G.trabaja(t), manoI: <Cuaderno /> })] },
  { a: "s03d", set: bus(), act: (t) => [A("ulises", ULI, 980, { ...SEN, emo: "feliz", yaw: -0.3, ...G.habla(t), mira: [-2, -2] }), A("tu", TU, 720, { y: 950, emo: t > T("s03d", 2.5) ? "enojado" : "sorpresa", yaw: 0.5, ...G.cintura })] },
  { a: "s03e", set: bus(), act: (t) => [A("ulises", ULI, 980, { ...SEN, emo: "feliz", yaw: -0.2, ...G.boca, manoD: <Tamal col="#B3F5A0" />, boca: 0.4 * Math.abs(Math.sin(t * 8)) }), A("tu", TU, 720, { y: 950, emo: "pensando", yaw: 0.4, mira: [0, -3], ...G.cruz })] },
  { a: "s03f", set: bus(), act: (t) => [A("tu", TU, 1250, { y: 950, ...TUBO, emo: "feliz", yaw: 0.6, mira: [4, -1], rubor: 1 }), emiS({ emo: "neutral", ...G.trabaja(t), manoI: <Cuaderno />, mira: [0, 3] })], frente: (t) => <Audifonos x={1560} y={hY(SEN) + 120} t={0} /> },

  // ======== s04 El muchacho que se esfuma ========
  { a: "s04", set: bus(), act: (t) => [A("tu", TU, 1300, { y: 950, emo: "preocupado", sudor: 1, yaw: t > T("s04a", 4) ? 0.6 : -0.4, flip: t < T("s04a", 4), ...G.pecho }), emiS({ ...G.trabaja(t), manoI: <Cuaderno /> }), uliS({ emo: "pensando", mira: [3, -2] })] },
  { a: "s04b", set: bus(), act: (t) => [A("tu", TU, 1300, { y: 950, flip: true, emo: "feliz", yaw: -0.5, mira: [-3, 0], rubor: 1, ...G.rasca(t) }), emiS({ emo: "sorpresa", rubor: 1, mira: [-3, -2], manoI: <Cuaderno /> })] },
  { a: "s04c", set: bus({}, (t) => <g transform="translate(1520 780)"><Cuaderno /></g>), act: (t) => [A("tu", TU, 1300, { y: 950, emo: "sorpresa", yaw: 0.5, mira: [3, 2], flip: t < T("s04c", 1) }), uliS({ emo: "neutral", mira: [3, 0] })] },
  { a: "s04c", o: 3.4, full: (t, k) => <CuadernoPerro t={t} k={k} /> },
  { a: "s04d", set: bus({}, (t) => <g transform="translate(1520 780)"><Cuaderno /></g>), act: (t) => [A("ulises", ULI, 1420, { emo: "pensando", inclina: 40, yaw: 0.6, ...G.habla(t), mira: [3, 4] }), A("tu", TU, 1080, { y: 950, emo: "preocupado", yaw: 0.5, ...G.rasca(t) })] },
  { a: "s04e", set: bus(), act: (t) => [A("tu", TU, 980, { ...SEN, emo: "triste", yaw: -0.6, mira: [-3, -2], ...G.cargar, ladeo: 8 }), uliS({ emo: "preocupado", yaw: -0.5, ...G.pecho })] },
  { a: "s04f", set: bus({}, (t) => <g><g transform="translate(1520 780)"><Cuaderno /></g><Brillos x={1560} y={600} t={t} rad={140} /></g>), act: () => [], fijo: [1500, 650, 2.2] },

  // ======== s05 La Tamalita ========
  { a: "s05", set: salon(), act: (t) => [...extrasSalon(t, [2, 3], (i) => ({ mira: [-3, 0], yaw: -0.3 })), A("iker", IKER, 1500, { y: 950, flip: true, emo: "orgullo", yaw: 0.4, bD: { h: 140, c: 20 }, manoD: <Tel /> }), A("tu", TU, 0, { ...camina(t, T("s05a", 1), T("s05a", 5.5), -100, 900), y: 950, emo: "preocupado", yaw: 0.3, ...G.cargar })], frente: () => pupis([260, 620, 1700]) },
  { a: "s05b", set: salon(), act: (t) => [...extrasSalon(t, [2, 3], () => ({ emo: "feliz", boca: yap(t, 11), mira: [-3, 0] })), A("tu", TU, 900, { y: 950, emo: "triste", yaw: 0.4, rubor: 0.5, ...G.cargar }), A("iker", IKER, 1400, { y: 950, flip: true, emo: "feliz", yaw: 0.4, ...G.senala(t), manoI: <Tel />, bI: { h: 140, c: 20 } })], frente: () => pupis([260, 620, 1700]) },
  { a: "s05c", set: salon(), act: (t) => [...extrasSalon(t, [2], (i) => ({ emo: "feliz", boca: yap(t + i, 12), salto: Math.abs(Math.sin(t * 8 + i)) * 10, ...(i % 2 ? G.arriba(t) : G.pecho) })), A("tu", TU, 980, { ...SB, emo: "feliz", yaw: 0.1, ...G.abraza, sudor: 0.7, ladeo: -4 })], frente: () => pupis() },
  { a: "s05d", set: salon(), act: (t) => [A("tu", TU, 980, { ...SB, emo: "triste", yaw: 0.5, mira: [3, 0], rubor: 1, ...G.abraza }), A("iker", IKER, 1380, { y: 950, flip: true, emo: "feliz", yaw: 0.4, bD: { h: 120, c: 30 }, manoD: <Tel />, inclina: 10 }), A("x0", AL(0), 260, { ...SB, emo: "feliz", boca: yap(t), yaw: 0.4 })], frente: () => pupis([260, 980]) },
  { a: "s05e", set: (t) => <Dato t={t} tipo="sonrojo" />, act: (t) => [A("x9", SABIO, 700, { ...SB, emo: "pensando", yaw: 0.4, mira: [3, 3], ...G.trabaja(t), rubor: 0.9 })], frente: (t) => <MesaDato x={700} y={880} t={t} /> },
  { a: "s05f", set: (t) => <Rayos t={t} cols={["#FF9EC4", "#FFE27A"]} />, act: (t) => [A("tu", TU, 960, { emo: "preocupado", yaw: 0, rubor: 1, ...G.rasca(t), sudor: 0.5 })],
    frente: (t) => <g><Perro x={400} y={940} t={t} col="#FFC93C" /><Gato x={1450} y={940} t={t} flip mira={-2} /><Paloma x={1720} y={940} t={t} flip s={1.6} sospecha /></g> },

  // ======== s06 Un peso en la fuente ========
  { a: "s06", set: (t) => <Jardin t={t} />, act: (t) => [A("trini", TRINI, 640, { y: 1000, emo: "enojado", yaw: 0.4, bD: { h: 60 + 60 * Math.abs(Math.sin(t * 4)), c: -20 } }), A("tu", TU, 1340, { y: 1000, flip: true, emo: "feliz", yaw: 0.3, ...G.cargar })],
    frente: (t) => <g><Palomas t={t} xs={[300, 420, 860, 1560, 1700]} />{Array.from({ length: 8 }, (_, i) => { const k = (t * 1.4 + i / 8) % 1; return <circle key={i} cx={760 + k * 300 + i * 6} cy={640 + k * k * 380 - k * 120} r={7} fill="#F2C98A" stroke={TINTA} strokeWidth={2} />; })}</g> },
  { a: "s06a", o: 5, set: (t) => <Jardin t={t} />, act: (t) => [A("trini", TRINI, 900, { y: 1000, emo: "enojado", yaw: 0.6, ...G.trabaja(t), ladeo: 4 })], frente: (t) => <g>{[1100, 1200, 1300, 1420].map((x, i) => <Paloma key={i} x={x} y={1000 - Math.abs(Math.sin(t * 7 + i)) * 40} t={t} i={i} flip s={1.3} />)}</g> },
  { a: "s06b", set: (t) => <Jardin t={t} />, act: (t) => [A("trini", TRINI, 700, { y: 1000, emo: "orgullo", yaw: 0.5, ...(t > T("s06b", 3) ? { ...G.da, manoD: <Moneda /> } : G.habla(t)) }), A("tu", TU, 1150, { y: 1000, flip: true, emo: "pensando", yaw: 0.4, ...G.cruz })], frente: (t) => <Palomas t={t} xs={[300, 1500, 1650]} /> },
  { a: "s06c", set: (t) => <Jardin t={t} />, act: (t) => [A("tu", TU, 1150, { y: 1000, flip: true, emo: t > T("s06c", 2.5) ? "feliz" : "pensando", yaw: 0.2, ...(t > T("s06c", 2.5) ? G.pecho : { bD: { h: 30, c: 60 }, manoD: <Moneda /> }), rubor: r(t, T("s06c", 3), T("s06c", 5)) }), A("trini", TRINI, 700, { y: 1000, emo: "feliz", yaw: 0.5, ...G.cintura })],
    frente: (t) => <g opacity={r(t, T("s06c", 3), T("s06c", 4))}><Busto t={t} cx={1500} cy={330} s={0.38} a={{ q: "x7", look: EMI, emo: "feliz", boca: 0 }} /><circle cx={1500} cy={330} r={120} fill="none" stroke="#FFFFFF" strokeWidth={10} strokeDasharray="4 18" strokeLinecap="round" /></g> },
  { a: "s06d", set: (t) => <Jardin t={t} />, act: (t) => [A("tu", TU, 1300, { y: 1000, flip: true, emo: "feliz", yaw: 0.2, rubor: 0.8, ...(t < T("s06d", 3.2) ? G.pecho : { bD: { h: mix(20, 150, r(t, T("s06d", 3.2), T("s06d", 3.6))), c: 0 } }) })], frente: (t) => <g><Paloma x={760} y={880} t={t} s={1.4} sospecha /></g> },
  { a: "s06e", set: (t) => <Jardin t={t} moneda={t - T("s06e", 1)} />, act: (t) => [A("tu", TU, 1340, { y: 1000, flip: true, emo: t > T("s06e", 4) ? "pensando" : "feliz", yaw: 0.3, ...(t > T("s06e", 4) ? { ...G.cargar, mira: [0, 4] as [number, number] } : {}) }), A("trini", TRINI, 520, { y: 1000, emo: "pensando", yaw: 0.5, ...G.cintura })],
    frente: (t) => { const k = r(t, T("s06e"), T("s06e", 1)); return <g>{k < 1 && <g transform={`translate(${mix(1250, 1060, k)} ${mix(560, 860, k) - Math.sin(k * Math.PI) * 220}) rotate(${k * 720})`}><Moneda /></g>}<Paloma x={760} y={880} t={t} s={1.4} sospecha /></g>; }, ver: [700, 500, 700, 450] },
  { a: "s06f", set: (t) => <Jardin t={t} moneda={5} />, act: (t) => [A("trini", TRINI, 0, { ...camina(t, T("s06f", 0.5), T("s06f", 5), 700, 200), y: 1000, emo: "feliz", yaw: 0.3 }), A("tu", TU, 1340, { y: 1000, flip: true, emo: "pensando", yaw: 0.3, ...G.rasca(t) })], frente: (t) => <g><Paloma x={760} y={880} t={t} s={1.4} sospecha /><Brillos x={1060} y={830} t={t} rad={50} n={4} /></g> },

  // ======== s07 Las 7:42 ========
  { a: "s07", set: bus(), act: (t) => [gil(t), A("tu", TU, 950, { y: 950, ...TUBO, emo: "feliz", yaw: 0.5, mira: [4, 0], rubor: 0.5 }), uliS({ emo: "feliz", yaw: 0.6, ...G.habla(t) }), emiS({ emo: "neutral", ...G.cruz })] },
  { a: "s07b", set: (t) => <g><CamionIn t={t} /><Fant t={t} a={A("tu", TU, 950, { y: 950, ...TUBO, emo: "sorpresa", yaw: 0.5 })} o={fade(t, T("s07b", 5.3))} /></g>,
    act: (t) => [...vis(A("tu", TU, 950, { y: 950, ...TUBO, emo: "feliz", yaw: 0.5, mira: [4, 0] }), fade(t, T("s07b", 5.3))), uliS({ emo: "neutral", yaw: 0.6 }), emiS({ emo: "triste", ...G.habla(t, 0.6), boca: boca(t, "emiliano") + Math.max(0, Math.sin(t * 1.3)) * 0.4, ladeo: 8 })] },
  { a: "s07c", full: (t, k) => <ManosTubo t={t} k={k} o={mix(1, 0.08, r(k, 1, 3.6))} /> },
  { a: "s07d", set: bus({}, (t) => <Fant t={t} a={A("tu", TU, 950, { y: 950, ...TUBO, emo: "sorpresa", yaw: 0.6, mira: [4, -3] })} o={0.15} />), act: (t) => [uliS({ emo: "neutral", yaw: 0.6 }), emiS({ emo: "neutral", ...G.rasca(t) })],
    frente: (t) => <Barrita x={1560} y={bY(SEN)} p={100 * r(t, T("s07d", 1), T("s07d", 4))} t={t} a={r(t, T("s07d", 0.5), T("s07d", 1))} />, ver: barV(1560, bY(SEN)) },
  { a: "s07e", set: bus({}, (t) => <Fant t={t} a={A("tu", TU, 950, { y: 950, ...TUBO, emo: "pensando", yaw: 0.6, mira: [4, -3] })} o={0.15} />), act: (t) => [uliS({ emo: t > T("s07e", 3) ? "pensando" : "neutral", yaw: 0.6 }), emiS({ emo: "feliz", ...G.habla(t), sudor: 0.5 })],
    frente: (t) => <Barrita x={1560} y={bY(SEN)} p={mix(100, 3, r(t, T("s07e", 1.5), T("s07e", 5.5)))} t={t} />, ver: barV(1560, bY(SEN)) },
  { a: "s07f", set: bus({}, (t) => <Fant t={t} a={A("tu", TU, 950, { y: 950, ...TUBO, emo: "sorpresa", yaw: 0.2 })} o={mix(0.15, 1, r(t, T("s07f", 3), T("s07f", 3.8)))} />),
    act: (t) => [...vis(A("tu", TU, 950, { y: 950, ...TUBO, emo: "sorpresa", yaw: 0.2, sudor: 1, mira: [0, -2] }), mix(0.15, 1, r(t, T("s07f", 3), T("s07f", 3.8)))), emiS({ emo: "neutral", ...G.cruz })],
    frente: (t) => <Barrita x={1560} y={bY(SEN)} p={3} t={t} a={1 - r(t, T("s07f", 5), T("s07f", 6))} /> },
  { a: "s07g", set: (t) => <CamionIn t={t} sacude={sacudon(t, T("s07g", 0.6))} luz={t > T("s07g", 1.4) ? 0.35 : 1} mov={t < T("s07g", 1.4)} />,
    act: (t) => [gil(t, { emo: "triste", lagrima: 1, ...(t > T("s07g", 2.5) ? { bD: { h: 150, c: 40 }, manoD: <Panuelo t={t} />, flip: false } : {}) }), A("tu", TU, 950, { y: 950, ...TUBO, emo: "sorpresa", sudor: 1, salto: sacudon(t, T("s07g", 0.6)) * 18 * Math.abs(Math.sin(t * 20)) }), uliS({ emo: "sorpresa", ...G.arriba(t) })] },

  // ======== s08 El cereal flotante ========
  { a: "s08", set: (t) => <CocinaCasa t={t} />, act: (t) => [A("tu", TU, 760, { ...SB, emo: "pensando", yaw: 0.4, ...G.pecho, manoD: <Tel /> })], frente: (t) => <g><MesaCocina x={900} /><Gato x={1130} y={710} t={t} s={0.8} flip mira={-1} /></g> },
  { a: "s08a", o: 4, full: (t, k) => <VideoLlamada t={t} k={k} /> },
  { a: "s08c", set: (t) => <g><CocinaCasa t={t} /><Fant t={t} a={A("tu", TU, 760, { ...SB, emo: "sorpresa", yaw: 0.5, ...G.saludo(t) })} o={0.16} /></g>, act: () => [], frente: (t) => <g><MesaCocina x={900} /><Gato x={1130} y={710} t={t} s={0.8} flip mira={-2.5} /></g>, fijo: [950, 560, 1.5] },
  { a: "s08d", set: (t) => <g><CocinaCasa t={t} /><Fant t={t} a={A("tu", TU, 760, { ...SB, emo: "feliz", yaw: 0.5, bD: { h: 80, c: 10 } })} o={0.14} /></g>,
    act: (t) => [A("rocio", ROCIO, 0, { ...camina(t, T("s08d", 2), T("s08d", 4.5), 1900, 1380), emo: t > T("s08d", 4.5) ? "sorpresa" : "neutral", yaw: -0.3, ...(t > T("s08d", 4.5) ? G.boca : {}) })],
    frente: (t) => <g><MesaCocina x={900} cereal /><g transform={`translate(948 ${640 + Math.sin(t * 3) * 8})`}><Cereal t={t} sirve /></g><Gato x={1130} y={710} t={t} s={0.8} flip mira={-2} /></g> },
  { a: "s08e", set: (t) => <CocinaCasa t={t} />, act: (t) => [A("rocio", ROCIO, 1380, { flip: true, emo: "preocupado", yaw: 0.4, ...G.pecho, sudor: 1, mira: [-3, 0] })], frente: (t) => <g><MesaCocina x={900} cereal /><g transform={`translate(948 ${640 + Math.sin(t * 3) * 8})`}><Cereal t={t} /></g></g> },
  { a: "s08f", set: (t) => <CocinaCasa t={t} luz={t > T("s08f", 2.6) ? 0 : 1} />, act: (t) => [A("rocio", ROCIO, 0, { ...(t < T("s08f", 2.2) ? { x: 1380, flip: true, ...G.cabeza } : camina(t, T("s08f", 2.6), T("s08f", 5), 1380, 2100)), emo: "preocupado", yaw: 0.3 })],
    frente: (t) => <g><MesaCocina x={900} cereal /><Tinte col="#0E1640" op={t > T("s08f", 2.6) ? 0.45 : 0} /></g> },
  { a: "s08f", o: 4.6, set: (t) => <g><CocinaCasa t={t} luz={0} /><Fant t={t} a={A("tu", TU, 760, { ...SB, emo: "feliz", yaw: 0.5, ...G.boca, boca: 0.3 * Math.abs(Math.sin(t * 7)) })} o={0.3} /></g>, act: () => [],
    frente: (t) => <g><MesaCocina x={900} cereal /><Tinte col="#0E1640" op={0.4} /><Gato x={1130} y={710} t={t} s={0.8} flip mira={-2.5} brilla /></g>, fijo: [950, 600, 1.6] },

  // ======== s09 Las reglas ========
  { a: "s09", set: (t) => <Cuarto t={t} />, act: (t) => [A("tu", TU, 760, { ...SEN, emo: "pensando", yaw: 0.4, mira: [3, 3], ...G.trabaja(t), manoD: <Hoja /> })], frente: (t) => <Gato x={1100} y={800} t={t} acostado mira={-2} /> },
  { a: "s09b", full: (t, k) => <HojaReglas t={t} k={k} desde={0} n={1} /> },
  { a: "s09c", set: (t) => <Cuarto t={t} />, act: (t) => [A("tu", TU, 760, { ...SEN, emo: "pensando", yaw: 0.2, mira: [0, -3], ...G.rasca(t), manoD: <Lapiz /> })], frente: (t) => <Gato x={980} y={800} t={t} acostado pata={Math.abs(Math.sin(t * 2))} /> },
  { a: "s09d", full: (t, k) => <HojaReglas t={t} k={k} desde={1} n={3} /> },
  { a: "s09e", set: (t) => <Cuarto t={t} />, act: (t) => [A("tu", TU, 760, { ...SEN, emo: "preocupado", yaw: 0.1, mira: [0, -4], ...G.cabeza })], frente: (t) => <g><g transform="translate(980 780)"><Hoja /></g><Gato x={1000} y={800} t={t} acostado /></g> },
  { a: "s09f", set: (t) => <Cuarto t={t} />, act: (t) => [A("tu", TU, 760, { ...SEN, emo: "triste", yaw: 0.2, ...G.abraza, lagrima: r(t, T("s09f", 1), T("s09f", 2)), ladeo: 6 })], frente: (t) => <Gato x={1000} y={800} t={t} acostado mira={-2} />, fijo: [800, 480, 2] },

  // ======== s10 Los tenis de Iker ========
  { a: "s10", set: (t) => <g><Cafeteria t={t} /><Banca x={1150} y={940} /></g>, act: (t) => [A("x1", AL(1), 1500, { emo: "feliz", yaw: -0.3, flip: true, ...G.arriba(t) }), A("iker", IKER, 1150, { y: 850, emo: "orgullo", yaw: 0.3, ...G.cintura, salto: Math.abs(Math.sin(t * 4)) * 10 }), A("tu", TU, 0, { ...camina(t, T("s10a"), T("s10a", 3), 300, 700), emo: "neutral", yaw: 0.4, bD: { h: 70, c: 20 }, manoD: <Charola /> })] },
  { a: "s10b", set: (t) => <g><Cafeteria t={t} /><Banca x={1150} y={940} /></g>, act: (t) => [A("iker", IKER, 1150, { y: 850, emo: "orgullo", yaw: 0.2, ...G.arriba(t), inclina: Math.sin(t * 3) * 6 }), A("tu", TU, 700, { emo: "pensando", yaw: 0.5, bD: { h: 70, c: 20 }, manoD: <Charola /> })], frente: (t) => <g transform={`translate(1180 ${850 + Math.sin(t * 6) * 4})`}><Tenis /></g> },
  { a: "s10c", set: (t) => <g><Cafeteria t={t} /><Banca x={1150} y={940} /></g>, act: (t) => [A("tu", TU, 700, { emo: "sorpresa", yaw: 0.5, mira: [4, 0], bD: { h: 70, c: 20 }, manoD: <Charola /> }), A("iker", IKER, 1150, { y: 850, emo: "sorpresa", yaw: 0.4, mira: [3, 2], ...G.cintura }), A("emiliano", EMI, 1560, { flip: true, emo: "neutral", yaw: 0.4, ...G.senala(t) })],
    frente: (t) => <Barrita x={1560} y={bY({})} p={100} t={t} a={r(t, T("s10c", 1), T("s10c", 1.5))} /> },
  { a: "s10d", set: (t) => <g><Cafeteria t={t} /><Banca x={1150} y={940} /><Fant t={t} a={A("tu", TU, 840, { emo: "sorpresa", yaw: 0.5, bD: { h: 120, c: 10 } })} o={fade(t, T("s10d", 0.2))} /></g>,
    act: (t) => [...vis(A("tu", TU, 840, { emo: "sorpresa", yaw: 0.5, bD: { h: 120, c: 10 }, manoD: <Charola /> }), fade(t, T("s10d", 0.2))), A("iker", IKER, 1150, { y: 850, emo: t > T("s10d", 3) ? "sorpresa" : "orgullo", yaw: -0.4, mira: [-3, 0], ...G.cintura })],
    frente: (t) => fade(t, T("s10d", 0.2)) > 0.97 ? null : <g transform={`translate(1010 ${470 + Math.sin(t * 2.5) * 12}) scale(1.3)`}><Charola /></g> },
  { a: "s10e", set: (t) => <g><Cafeteria t={t} /><Banca x={1150} y={940} /></g>, act: (t) => [A("iker", IKER, 1150, { y: 850, emo: "sorpresa", yaw: -0.3, ...G.arriba(t), sudor: 1, salto: Math.abs(Math.sin(t * 10)) * 14 })], frente: (t) => <g transform={`translate(1010 ${470 + Math.sin(t * 6) * 18}) rotate(${Math.sin(t * 5) * 10}) scale(1.3)`}><Charola /></g>, fijo: [1100, 500, 1.6] },
  { a: "s10f", set: (t) => <g><Cafeteria t={t} jugo={r(t, T("s10f", 1), T("s10f", 3))} /><Banca x={1350} y={940} /></g>,
    act: (t) => { const k = t - T("s10f"); return [k < 1.5 ? A("iker", IKER, 1250, { y: 930, emo: "sorpresa", ...G.arriba(t), inclina: Math.sin(t * 14) * 25, sudor: 1 }) : A("iker", IKER, 1150, { ...SEN, y: 930, emo: "triste", yaw: 0.2, ...G.cabeza, lagrima: 0.6 }), A("x1", AL(1), 600, { emo: "feliz", ...G.oreja, manoD: <Tel />, boca: yap(t) })]; },
    frente: (t) => { const k = r(t, T("s10f", 1.2), T("s10f", 2.6)); return <g><g transform={`translate(${mix(1250, 800, k)} ${mix(900, 900, k) - Math.sin(k * Math.PI) * 400}) rotate(${k * 540})`}><Tenis /></g><g transform="translate(1010 905) scale(1.2)"><Charola /></g></g>; } },

  // ======== s11 La charola fantasma ========
  { a: "s11", set: (t) => <Cafeteria t={t} jugo={1} />, act: (t) => [A("iker", IKER, 980, { ...SEN, y: 930, emo: "triste", yaw: 0.1, bD: { h: 70, c: 20 }, manoD: <Tenis /> }), ...[360, 600, 1360, 1600].map((x, i) => A(`x${i}`, AL(i + 1), x, { flip: i >= 2, emo: "feliz" as const, yaw: i < 2 ? 0.5 : -0.5, bD: { h: 150, c: 20 }, manoD: <Tel />, boca: yap(t + i) }))] },
  { a: "s11b", full: (t, k) => <TelVistas t={t} k={k} /> },
  { a: "s11c", set: (t) => <Cafeteria t={t} jugo={1} />, act: (t) => [A("ulises", ULI, 900, { emo: "orgullo", yaw: 0.3, ...G.pecho }), A("x2", AL(3), 1300, { flip: true, emo: "pensando", yaw: 0.3, ...G.rasca(t) })] },
  { a: "s11d", set: (t) => <Cafeteria t={t} jugo={1} />, act: (t) => [...vis(A("tu", TU, 1560, { flip: true, emo: "sorpresa", yaw: 0.3, bD: { h: 70, c: 20 }, manoD: <Charola /> }), r(t, T("s11d", 1), T("s11d", 1.3)) > 0.5 ? 1 : 0.1)],
    frente: (t) => <g>{t > T("s11d", 1.2) && <Salsa x={1560} y={930} />}<Garrafon x={1440} />{t < T("s11d", 1.2) && <Brillos x={1560} y={600} t={t} />}</g> },
  { a: "s11e", set: (t) => <Cafeteria t={t} jugo={1} />, act: (t) => [A("tu", TU, 1300, { flip: true, emo: "orgullo", yaw: 0.2, ...G.saludo(t), manoI: <Charola /> }), A("iker", IKER, 700, { ...SEN, y: 930, emo: "triste", yaw: 0.3, ...G.cabeza })], frente: () => <Salsa x={1300} y={930} /> },
  { a: "s11f", set: (t) => <Cafeteria t={t} />, act: (t) => [A("iker", IKER, 960, { emo: "enojado", yaw: 0.1, mira: [0, 3], ...G.oreja, bD: { h: 40, c: 100 }, manoD: <Tel /> })], frente: () => <Tinte col="#2A0E3A" op={0.35} />, fijo: [960, 480, 2.2] },

  // ======== s12 Lunes: mango con chile ========
  { a: "s12", set: (t) => <Colonia t={t} hora="dia" />, act: (t) => [A("x5", VENDE, 1450, { emo: "feliz", yaw: -0.3, flip: true, ...G.trabaja(t) }), A("emiliano", EMI, 1050, { emo: "neutral", yaw: 0.4, mira: [3, 0], ...G.cruz }), A("tu", TU, 0, { ...camina(t, T("s12a", 0.5), T("s12a", 4.5), 100, 650), emo: "pensando", yaw: 0.4, rubor: 0.4 })], frente: (t) => <CarritoMango x={1450} t={t} /> },
  { a: "s12b", set: (t) => <Colonia t={t} hora="dia" />, act: (t) => [A("tu", TU, 700, { emo: "feliz", yaw: 0.5, rubor: 1, ...G.habla(t) }), A("emiliano", EMI, 1050, { flip: true, emo: "sorpresa", yaw: 0.4, rubor: 0.5 })], frente: (t) => <CarritoMango x={1450} t={t} /> },
  { a: "s12c", set: (t) => <g><Colonia t={t} hora="dia" /><Fant t={t} a={A("tu", TU, 700, { emo: "sorpresa", yaw: 0.5 })} o={fade(t, T("s12c", 4.1))} /></g>,
    act: (t) => [...vis(A("tu", TU, 700, { emo: "feliz", yaw: 0.5, rubor: 0.8, mira: [3, 0] }), fade(t, T("s12c", 4.1))), A("emiliano", EMI, 1050, { flip: true, emo: "feliz", yaw: 0.4, ...G.habla(t), lagrima: r(t, T("s12c", 3), T("s12c", 4)) })],
    frente: (t) => <g><CarritoMango x={1450} t={t} /><Barrita x={1050} y={bY({})} p={100} t={t} a={r(t, T("s12c", 1), T("s12c", 1.5))} /></g>, ver: barV(1050, bY({})) },
  { a: "s12d", set: (t) => <g><Colonia t={t} hora="dia" /><Fant t={t} a={A("tu", TU, 1150, { emo: "feliz", yaw: 0.5, ...G.da })} o={t < T("s12d", 2.6) ? 0.15 : 1} /></g>,
    act: (t) => { const k = t - T("s12d"); return [...vis(A("tu", TU, k < 5 ? 1150 : 800, { emo: k > 6 ? "preocupado" : "feliz", yaw: 0.5, flip: k >= 5, ...(k < 5 ? { ...G.da, manoD: <Moneda /> } : k < 6.5 ? { ...G.da, manoD: <Mango /> } : G.cintura), rubor: 0.7 }), k < 2.6 ? 0.15 : 1),
      A("x5", VENDE, 1450, { emo: "feliz", yaw: -0.3, flip: true, ...G.trabaja(t) }), A("emiliano", EMI, 550, { emo: "feliz", yaw: 0.4, ...(k > 6 ? { ...G.boca, manoD: <Mango /> } : G.cruz) })]; },
    frente: (t) => <CarritoMango x={1450} t={t} /> },
  { a: "s12e", set: (t) => <Colonia t={t} hora="tarde" />, act: (t) => [A("tu", TU, 0, { ...camina(t, T("s12e"), T("s12e", 5.6), 100, 1800), emo: "feliz", yaw: 0.4, sudor: 1, rubor: 0.6, ladeo: Math.sin(t * 8) * 4 })] },

  // ======== s13 Martes: la mochila de fresas ========
  { a: "s13", set: bus(), act: (t) => [gil(t), A("tu", TU, 980, { ...SEN, ...TUBO, emo: "neutral", yaw: 0.5, mira: [4, 0] }), uliS({ flip: false, emo: "pensando", yaw: 0.5, ...G.habla(t), boca: t < T("s13a", 3) ? 0 : yap(t) }), emiS({ emo: "neutral", ...G.trabaja(t), manoI: <Cuaderno /> })] },
  { a: "s13b", set: bus(), act: (t) => [A("tu", TU, 980, { ...SEN, ...TUBO, emo: "sorpresa", yaw: 0.5, mira: [4, -1], rubor: 1 }), uliS({ emo: "feliz", yaw: 0.6 }), emiS({ emo: "feliz", ...G.habla(t), rubor: 0.5 })], frente: (t) => <Barrita x={1560} y={bY(SEN)} p={100} t={t} a={r(t, T("s13b", 2), T("s13b", 2.5))} />, ver: barV(1560, bY(SEN)) },
  { a: "s13c", set: (t) => <g><CamionIn t={t} /><Fant t={t} a={A("tu", TU, 980, { ...SEN, ...TUBO, emo: "sorpresa", yaw: 0.2 })} o={fade(t, T("s13c", 0.3))} /></g>,
    act: (t) => { const k = t - T("s13c"); return [...vis(A("tu", TU, 980, { ...SEN, ...TUBO, emo: "sorpresa", yaw: 0.2 }), fade(t, T("s13c", 0.3))),
      k > 5 ? A("x1", SENORA, 980, { ...SEN, emo: "neutral", ...G.cargar, manoD: <Bolsa col="#F25C54" />, manoI: <Bolsa col="#F25C54" />, salto: Math.max(0, 1 - (k - 5) * 4) * 22 })
        : A("x1", SENORA, 0, { ...camina(t, T("s13c", 1.5), T("s13c", 4.8), 300, 900), emo: "neutral", yaw: 0.3, manoD: <Bolsa col="#F25C54" />, manoI: <Bolsa col="#F25C54" /> }), uliS({ emo: "neutral" }), emiS({ ...G.trabaja(t), manoI: <Cuaderno /> })]; } },
  { a: "s13d", set: bus({}, (t) => <Fant t={t} a={A("tu", TU, 980, { ...SEN, ...G.arriba(t), emo: "enojado", yaw: 0.3, sudor: 1 })} o={0.3} />), act: (t) => [A("x1", SENORA, 980, { ...SEN, emo: "sorpresa", yaw: Math.sin(t * 7) * 0.6, ...G.cargar, manoD: <Bolsa col="#F25C54" />, salto: 22 * Math.abs(Math.sin(t * 9)), sudor: 1 })], fijo: [980, 560, 1.7] },
  { a: "s13e", set: bus({}, (t) => <Fant t={t} a={A("tu", TU, 980, { ...SEN, emo: "enojado", sudor: 1, ladeo: 10 })} o={mix(0.3, 1, r(t, T("s13e", 3.5), T("s13e", 4.2)))} />),
    act: (t) => [...vis(A("tu", TU, 980, { ...SEN, emo: "enojado", sudor: 1, ladeo: 10, ...G.rasca(t) }), mix(0.3, 1, r(t, T("s13e", 3.5), T("s13e", 4.2)))), t < T("s13e", 2) ? A("x1", SENORA, 980, { emo: "sorpresa", yaw: 0.2, ...G.cabeza, salto: 30, manoD: <Bolsa col="#F25C54" /> }) : A("x1", SENORA, 0, { ...camina(t, T("s13e", 2), T("s13e", 3.6), 980, 600), emo: "preocupado", manoD: <Bolsa col="#F25C54" /> }), uliS({ emo: "sorpresa", yaw: -0.3 })] },
  { a: "s13f", set: bus(), act: (t) => [A("tu", TU, 980, { ...SEN, emo: t > T("s13f", 4) ? "preocupado" : "feliz", yaw: 0.3, rubor: 0.9, ...(t > T("s13f", 4) ? { bD: { h: -20, c: -30 } } : { ...G.pecho, manoD: <Llavero /> }) }), uliS({ emo: "pensando", yaw: -0.4, mira: [-3, 0] })], fijo: [1050, 520, 1.8] },

  // ======== s14 Miércoles: rara ========
  { a: "s14", set: (t) => <Pasillo t={t} />, act: (t) => [A("iker", IKER, 1150, { emo: "orgullo", yaw: 0.4, bD: { h: 150, c: -30 } }), A("emiliano", EMI, 1450, { flip: true, emo: "neutral", yaw: 0.3, manoI: <Cuaderno />, bI: { h: 30, c: 60 } }), A("tu", TU, 0, { ...camina(t, T("s14a", 0.5), T("s14a", 5), 100, 650), emo: "feliz", yaw: 0.4, manoD: <Tamal col="#FFB3C6" /> })] },
  { a: "s14b", set: (t) => <Pasillo t={t} />, act: (t) => [A("tu", TU, 650, { emo: "sorpresa", yaw: 0.6, mira: [4, 0], manoD: <Tamal col="#FFB3C6" />, bD: { h: 40, c: 30 } }), A("iker", IKER, 1150, { emo: "feliz", yaw: 0.4, ...G.habla(t) }), A("emiliano", EMI, 1450, { flip: true, emo: "sorpresa", yaw: 0.3, rubor: 0.7 })] },
  { a: "s14c", set: (t) => <Pasillo t={t} />, act: (t) => [A("emiliano", EMI, 1450, { flip: true, emo: "pensando", yaw: 0.3, ...G.rasca(t), rubor: 0.7 }), A("iker", IKER, 1150, { emo: "feliz", yaw: 0.5 })], frente: (t) => <Barrita x={1450} y={bY({})} p={100} t={t} a={r(t, T("s14c", 0.8), T("s14c", 1.2))} />, ver: barV(1450, bY({})) },
  { a: "s14d", set: (t) => <g><Pasillo t={t} /><Fant t={t} a={A("tu", TU, 650, { emo: "triste", yaw: 0.4, ...G.boca, lagrima: 1 })} o={fade(t, T("s14d", 0.1))} /></g>,
    act: (t) => [...vis(A("tu", TU, 650, { emo: "triste", yaw: 0.4 }), fade(t, T("s14d", 0.1))), A("iker", IKER, 1150, { emo: "feliz", yaw: 0.5 }), A("emiliano", EMI, 1450, { flip: true, emo: "pensando", yaw: 0.3, ...G.habla(t), boca: yap(t, 8) })],
    frente: (t) => { const k = r(t, T("s14d", 1), T("s14d", 1.6), (x) => x * x); return <g transform={`translate(${720} ${mix(620, 920, k)}) rotate(${k * 160})`}><Tamal col="#FFB3C6" /></g>; } },
  { a: "s14e", set: (t) => <g><Pasillo t={t} /><Fant t={t} a={A("tu", TU, 0, { ...camina(t, T("s14e", 0.5), T("s14e", 4.5), 650, 150), emo: "triste", lagrima: 1, ...G.boca })} o={0.25} /></g>,
    act: (t) => [A("x1", AL(2), 0, { ...camina(t, T("s14e"), T("s14e", 4), 1900, 900), emo: "feliz", yaw: -0.3, manoD: <Tel />, bD: { h: 40, c: 100 } })], frente: (t) => <g transform="translate(720 920) rotate(160)"><Tamal col="#FFB3C6" /></g>, fijo: [600, 560, 1.4] },
  { a: "s14f", set: (t) => <Pasillo t={t} />, act: (t) => [A("emiliano", EMI, 1450, { flip: true, emo: "feliz", yaw: 0.3, ...G.habla(t), boca: yap(t, 8), rubor: 1 }), A("iker", IKER, 1150, { emo: "sorpresa", yaw: 0.5, ...G.cruz })], frente: (t) => <g transform="translate(720 920) rotate(160)"><Tamal col="#FFB3C6" /></g> },
  { a: "s14g", set: (t) => <Pasillo t={t} />, act: (t) => [A("emiliano", EMI, 1450, { flip: true, emo: "feliz", yaw: 0.1, rubor: 1, ...G.rasca(t) })], fijo: [1450, 500, 2.4] },

  // ======== s15 Dos mentiras al día ========
  { a: "s15", set: (t) => <Dato t={t} tipo="mentiras" />, act: (t) => [A("x9", CIENT, 1250, { flip: true, emo: "pensando", yaw: 0.3, ...G.senala(t), manoI: <Hoja /> }), A("x1", AL(1), 300, { ...SB, emo: "pensando", yaw: 0.4, ...G.trabaja(t) }), A("x2", AL(4), 720, { ...SB, emo: "feliz", yaw: 0.4, ...G.trabaja(t + 1) })], frente: () => pupis([300, 720]) },
  { a: "s15b", set: (t) => <Patio t={t} />, act: (t) => [A("emiliano", EMI, 1100, { flip: true, emo: "neutral", yaw: 0.2, ...G.boca, boca: Math.max(0, Math.sin(t * 1.8)) }), A("tu", TU, 650, { emo: "pensando", yaw: 0.5, mira: [3, -3], ...G.rasca(t) })],
    frente: (t) => <Barrita x={1100} y={bY({})} p={Math.floor(t * 2) % 2 ? 100 : 0} t={t} />, ver: barV(1100, bY({})) },
  { a: "s15c", set: (t) => <Esquina t={t} hora="tarde" />, act: (t) => [A("rocio", ROCIO, 800, { emo: "preocupado", yaw: 0.3, mira: [0, 4], ...G.trabaja(t) }), A("tu", TU, 0, { ...camina(t, T("s15c"), T("s15c", 2.5), 1900, 1250), emo: "feliz", yaw: -0.3, manoD: <Llavero /> })], frente: (t) => <Carrito x={960} t={t} /> },
  { a: "s15d", set: (t) => <Esquina t={t} hora="tarde" />, act: (t) => [A("rocio", ROCIO, 800, { emo: "preocupado", yaw: 0.5, ...G.da, manoD: <Hoja /> }), A("tu", TU, 1250, { flip: true, emo: "preocupado", yaw: 0.4, sudor: 0.8, bD: { h: -25, c: -40 }, manoD: <Llavero /> })], frente: (t) => <Carrito x={960} t={t} /> },
  { a: "s15e", full: (t, k) => <Libreta k={k} manga={TU.camisa} filas={[["Mango con chile", "35"], ["Llavero de lápiz", "120"]]} total="Total: $155" /> },

  // ======== s16 Lo que pesa el doble ========
  { a: "s16", set: (t) => <Cuarto t={t} abuela />, act: (t) => [A("trini", TRINI, 820, { ...SEN, emo: "pensando", yaw: 0.3, mira: [2, 2], bD: { h: 60, c: 70 }, manoD: <Gluco t={t} /> }), A("tu", TU, 1160, { ...SEN, flip: true, emo: "preocupado", yaw: 0.3, mira: [-3, 1] })] },
  { a: "s16b", set: (t) => <Cuarto t={t} abuela />, act: (t) => [A("trini", TRINI, 820, { ...SEN, emo: "triste", yaw: 0.5, ...G.habla(t), manoI: <Gluco t={t} /> }), A("tu", TU, 1160, { ...SEN, flip: true, emo: "feliz", yaw: 0.3, ...G.boca })] },
  { a: "s16c", set: (t) => <Cuarto t={t} abuela />, act: (t) => [A("tu", TU, 1160, { ...SEN, flip: true, emo: "preocupado", yaw: 0.4, ...(Math.floor(t * 1.2) % 2 ? G.arriba(t) : G.habla(t, 2)), boca: yap(t, 14) }), A("trini", TRINI, 820, { ...SEN, emo: "sorpresa", yaw: 0.5, ...G.pecho })] },
  { a: "s16d", set: (t) => <Cuarto t={t} abuela />, act: (t) => [A("trini", TRINI, 820, { ...SEN, emo: "orgullo", yaw: 0.5, ...G.senala(t), ladeo: 4 }), A("tu", TU, 1160, { ...SEN, flip: true, emo: "pensando", yaw: 0.3 })] },
  { a: "s16e", set: (t) => <Cuarto t={t} abuela />, act: (t) => [A("tu", TU, 1160, { ...SEN, flip: true, emo: "neutral", yaw: 0.1, mira: [0, 4], ladeo: Math.sin(t * 6) * 8, ...G.pecho, manoD: <Tel /> }), A("trini", TRINI, 820, { ...SEN, emo: "pensando", yaw: 0.5, ...G.cruz })] },
  { a: "s16f", set: (t) => <Cuarto t={t} abuela />, act: (t) => [A("tu", TU, 1160, { ...SEN, flip: true, emo: "pensando", yaw: 0.1, mira: [0, 4], ...G.pecho, manoD: <Tel /> })], frente: () => <Tinte col="#1A1040" op={0.35} />, fijo: [1160, 500, 2.4] },

  // ======== s17 Jueves: las letras chiquitas ========
  { a: "s17", set: salon({ calor: true }), act: (t) => [...extrasSalon(t, [2, 3], (i) => ({ sudor: 1, ...G.saludo(t + i), manoD: <Hoja /> })), A("tu", TU, 980, { ...SB, emo: "pensando", sudor: 1, yaw: 0.5, mira: [3, 0] }), A("emiliano", EMI, 1340, { ...SB, emo: "neutral", sudor: 1, ...G.saludo(t), manoD: <Cuaderno /> })], frente: () => pupis() },
  { a: "s17b", set: salon({ calor: true }), act: (t) => [A("emiliano", EMI, 1340, { ...SB, emo: "neutral", sudor: 1, yaw: -0.2, ...G.saludo(t * 1.4), manoD: <Cuaderno /> }), A("tu", TU, 980, { ...SB, emo: "sorpresa", yaw: 0.5, sudor: 1 })], frente: (t) => <g>{pupis([980, 1340])}<Barrita x={1340} y={bY(SB)} p={100} t={t} /></g>, ver: barV(1340, bY(SB)) },
  { a: "s17c", set: salon({ calor: true, reloj: 30 }, (t) => <Fant t={t} a={A("tu", TU, 980, { ...SB, emo: "preocupado", yaw: 0.2, mira: [3, -4] })} o={fade(t, T("s17b", 0.8))} />), act: (t) => [...extrasSalon(t, [2], (i) => ({ sudor: 1, ...G.saludo(t + i), manoD: <Hoja /> }))], frente: () => pupis() },
  { a: "s17d", set: salon({ calor: true }, (t) => <Fant t={t} a={A("tu", TU, 980, { ...SB, emo: "sorpresa", yaw: -0.3 })} o={0.15} />), act: (t) => [A("maricela", MARI, 520, { emo: "enojado", yaw: 0.5, mira: [3, 1], ...G.habla(t), manoI: <Hoja />, bI: { h: 40, c: 60 } }), A("x4", AL(4), 1700, { ...SB, emo: "sorpresa", yaw: -0.4 })], frente: () => pupis([980, 1700]) },
  { a: "s17e", set: salon({ calor: true }, (t) => <Fant t={t} a={A("tu", TU, 900, { ...G.arriba(t), emo: "enojado", yaw: -0.4, flip: true, salto: Math.abs(Math.sin(t * 7)) * 50, sudor: 1 })} o={0.25} />), act: (t) => [A("maricela", MARI, 520, { emo: "neutral", yaw: 0.5, ...G.boca, manoD: <Silbato />, manoI: <Hoja />, bI: { h: 40, c: 60 } })] },
  { a: "s17f", set: salon({ reloj: 30 }, (t) => <Fant t={t} a={A("tu", TU, 980, { ...SB, emo: "triste", yaw: 0.1, ...G.cabeza })} o={mix(0.15, 0.9, r(t, T("s17f", 1), T("s17f", 6)))} />), act: () => [], frente: () => pupis([980]), fijo: [1080, 560, 1.6] },

  // ======== s18 Viernes: la cacería ========
  { a: "s18", set: (t) => <Pasillo t={t} />, act: (t) => [A("iker", IKER, 900, { emo: "enojado", yaw: 0.1, mira: [0, 3], bD: { h: 40, c: 100 }, manoD: <Tel />, ...G.rasca(t) })] },
  { a: "s18b", full: (t, k) => <TelCuadros t={t} k={k} /> },
  { a: "s18c", set: (t) => <Pasillo t={t} />, act: (t) => [A("iker", IKER, 900, { emo: "orgullo", yaw: 0.4, ...G.da, manoD: <Tel /> }), A("maricela", MARI, 0, { ...camina(t, T("s18c"), T("s18c", 3), 1900, 1250), emo: "enojado", yaw: -0.2, ...(t > T("s18c", 3) ? { ...G.boca, manoD: <Silbato /> } : {}) })] },
  { a: "s18d", set: (t) => <Pasillo t={t} />, act: (t) => [A("maricela", MARI, 1100, { flip: true, emo: "enojado", yaw: 0.2, ...G.senala(t), manoI: <Harina />, bI: { h: 30, c: 40 } }), A("iker", IKER, 750, { emo: "feliz", yaw: 0.5, ...G.cintura })] },
  { a: "s18e", set: (t) => <Pasillo t={t} harina={r(t, T("s18e", 0.5), T("s18e", 4.5))} />, act: (t) => [A("maricela", MARI, 0, { ...camina(t, T("s18e"), T("s18e", 5), 1500, 500), emo: "orgullo", yaw: 0.2, bD: { h: 90, c: 40 }, manoD: <Harina incl={130} /> })],
    frente: (t) => <g>{Array.from({ length: 5 }, (_, i) => { const k = (t * 1.2 + i / 5) % 1; return <circle key={i} cx={mix(1500, 500, r(t, T("s18e"), T("s18e", 5))) - 140 + i * 20} cy={880 - k * 120} r={30 + k * 50} fill="#FFFFFF" opacity={0.7 * (1 - k)} />; })}</g> },
  { a: "s18f", set: (t) => <Pasillo t={t} harina={1} />, act: () => [], fijo: [960, 640, 1.15] },

  // ======== s19 Huellas en la harina ========
  { a: "s19", set: (t) => <Pasillo t={t} harina={1} />, act: (t) => [A("tu", TU, 600, { emo: "preocupado", yaw: 0.5, mira: [4, 0], ...G.abraza }), A("emiliano", EMI, 0, { ...camina(t, T("s19a"), T("s19a", 4), 1900, 1150), emo: "triste", yaw: -0.3 }), A("ulises", ULI, 0, { ...camina(t, T("s19a"), T("s19a", 4.3), 2150, 1450), emo: "neutral", yaw: -0.3 })] },
  { a: "s19b", set: (t) => <Pasillo t={t} harina={1} />, act: (t) => [A("tu", TU, 600, { emo: "triste", yaw: 0.5, mira: [4, 0], ...G.pecho }), A("emiliano", EMI, 1150, { flip: true, emo: "triste", yaw: 0.6, ...G.habla(t, 0.6), lagrima: 0.4 }), A("ulises", ULI, 1450, { flip: true, emo: "preocupado", yaw: 0.4 })], frente: (t) => <Barrita x={1150} y={bY({})} p={100} t={t} a={r(t, T("s19b", 1), T("s19b", 1.5))} /> },
  { a: "s19c", set: (t) => <g><Pasillo t={t} harina={1} huellas={r(t, T("s19c", 1), T("s19c", 5.5), (x) => x)} /><Fant t={t} a={A("tu", TU, 0, { ...camina(t, T("s19c", 1), T("s19c", 5.5), 300, 860), emo: "preocupado", sudor: 1 })} o={fade(t, T("s19c", 0.1))} /></g>,
    act: (t) => [A("emiliano", EMI, 1150, { flip: true, emo: "triste", yaw: 0.2 }), A("ulises", ULI, 1450, { flip: true, emo: "sorpresa", yaw: 0.4, mira: [-3, 4] })] },
  { a: "s19d", set: (t) => <Pasillo t={t} harina={1} huellas={1} />, act: (t) => [A("maricela", MARI, 0, { ...camina(t, T("s19d"), T("s19d", 2), 1900, 1200), emo: "enojado", yaw: -0.2, ...(t > T("s19d", 2) ? G.arriba(t) : {}), manoD: <Regla />, salto: t > T("s19d", 2) ? Math.abs(Math.sin(t * 8)) * 20 : 0 })] },
  { a: "s19e", set: (t) => <Pasillo t={t} harina={1} huellas={1} abre47={1 - r(t, T("s19e", 0.3), T("s19e", 1.2))} />, act: (t) => [A("maricela", MARI, 620, { emo: "pensando", yaw: 0.3, mira: [0, 4], ...G.trabaja(t), inclina: 30, manoD: <Regla /> })] },
  { a: "s19e", o: 4.8, set: (t) => <Locker47 t={t} />, act: () => [], fijo: [960, 540, 1.05] },

  // ======== s20 Un muchacho cansado ========
  { a: "s20", set: (t) => <Pasillo t={t} harina={1} huellas={1} />, act: (t) => [A("emiliano", EMI, 900, { ...SEN, y: 940, emo: "triste", yaw: 0.2, mira: [2, 4], ...G.trabaja(t), manoI: <Cuaderno /> }), A("ulises", ULI, 1250, { flip: true, emo: "preocupado", yaw: 0.3, bD: { h: 80, c: 40 + Math.sin(t * 5) * 15 } })], frente: () => <Rendija />, fijo: [1050, 560, 1.2] },
  { a: "s20b", set: (t) => <Pasillo t={t} harina={1} huellas={1} />, act: (t) => [A("emiliano", EMI, 900, { ...SEN, y: 940, emo: "triste", yaw: 0.3, ...G.habla(t, 0.6), manoI: <Cuaderno /> }), A("ulises", ULI, 1250, { flip: true, emo: "triste", yaw: 0.3 })], frente: (t) => <Barrita x={900} y={bY({ ...SEN, y: 940 })} p={100} t={t} /> },
  { a: "s20c", set: (t) => <Pasillo t={t} harina={1} huellas={1} />, act: (t) => [A("emiliano", EMI, 900, { ...SEN, y: 940, emo: "triste", yaw: 0.2, mira: [2, 4], ...G.trabaja(t), manoI: <Cuaderno /> })], frente: (t) => <Barrita x={900} y={bY({ ...SEN, y: 940 })} p={100} t={t} />, fijo: [900, 520, 2] },
  { a: "s20d", set: (t) => <Locker47 t={t} tierno />, act: () => [], fijo: [960, 540, 1.1] },
  { a: "s20d", o: 4.2, set: (t) => <Pasillo t={t} harina={1} huellas={1} />, act: (t) => [A("emiliano", EMI, 900, { ...SEN, y: 940, emo: "triste", yaw: 0.2, mira: [2, 4], ...G.trabaja(t), manoI: <Cuaderno /> }), A("ulises", ULI, 1250, { flip: true, emo: "preocupado", yaw: 0.3 })], frente: () => <Rendija />, fijo: [1050, 560, 1.2] },
  { a: "s20e", set: (t) => <Pasillo t={t} harina={1} huellas={1} />, act: (t) => [A("ulises", ULI, 1150, { flip: true, emo: "orgullo", yaw: 0.3, ...G.habla(t), bD: { h: 80, c: 40 + Math.sin(t * 5) * 15 } }), A("emiliano", EMI, 900, { ...SEN, y: 940, emo: "pensando", yaw: 0.4, mira: [2, -4] })] },
  { a: "s20f", set: (t) => <Pasillo t={t} harina={1} huellas={1} />, act: (t) => [A("ulises", ULI, 1150, { flip: true, emo: "feliz", yaw: 0.1, ...G.pecho })], fijo: [1150, 480, 2.4] },

  // ======== s21 El sobre amarillo ========
  { a: "s21", set: (t) => <Dato t={t} tipo="poligrafo" />, act: (t) => [A("x9", POLI, 950, { emo: "orgullo", yaw: 0.4, ...G.senala(t) }), A("x1", AL(3), 520, { ...SB, emo: "preocupado", sudor: 1, yaw: 0.4, mira: [3, 0] })] },
  { a: "s21b", set: (t) => <Dato t={t} tipo="poligrafo" />, act: (t) => [A("x9", JUEZ, 640, { ...SB, emo: "pensando", yaw: Math.sin(t * 3) * 0.6, ...G.cruz })], frente: (t) => <MesaDato x={640} y={880} t={t} mazo /> },
  { a: "s21c", set: salon(), act: (t) => [...[0, 1, 2].map((i) => A(`x${i}`, AL(i), 0, { ...camina(t, T("s21c", i * 0.6), T("s21c", 2.5 + i * 0.6), i % 2 ? 1700 : 300, i % 2 ? 500 : 1500), emo: "sorpresa" as const, yaw: 0.2, ...(i === 1 ? G.arriba(t) : {}) })), A("maricela", MARI, 1650, { flip: true, emo: "enojado", ...G.boca, manoD: <Silbato />, salto: Math.abs(Math.sin(t * 6)) * 14 })],
    frente: (t) => <g>{Array.from({ length: 6 }, (_, i) => { const k = (t * 0.4 + i / 6) % 1; return <g key={i} transform={`translate(${200 + i * 300 + Math.sin(t * 2 + i) * 60} ${-60 + k * 1100}) rotate(${t * 90 + i * 40})`}><Hoja /></g>; })}</g> },
  { a: "s21d", set: salon(), act: (t) => [A("maricela", MARI, 620, { emo: "enojado", yaw: 0.4, bD: { h: 150, c: 10 }, manoD: <MochilaV t={t} />, ...(t > T("s21d", 3) ? { bI: { h: -96, c: 4 } } : {}) }), ...extrasSalon(t, [0, 1, 3], () => ({ emo: "sorpresa", yaw: 0.6, mira: [4, 0] })), A("emiliano", EMI, 1340, { ...SB, emo: "sorpresa", yaw: -0.2, manoD: <Lapiz />, bD: { h: 60, c: 60 } })], frente: () => pupis([980, 1340, 1700]) },
  { a: "s21e", full: (t, k) => <Libreta k={k} manga={TU.camisa} filas={[["Sobre graduación", "4,200"], ["Deuda de mamá", "4,200"]]} total="¡Igualitos!" /> },

  // ======== s22 Lo juro ========
  { a: "s22", set: salon(), act: (t) => [...extrasSalon(t, [2, 3], (i) => ({ emo: "enojado", yaw: i < 2 ? 0.6 : -0.6, flip: i > 3, mira: [i < 2 ? 4 : -4, 0] })), A("tu", TU, 980, { ...SB, emo: "preocupado", yaw: 0.6, mira: [4, 0] }), A("emiliano", EMI_PALIDO, 1340, { ...SB, emo: "preocupado", sudor: 1, yaw: -0.1, bD: { h: 60, c: 60 }, manoD: <Lapiz tiembla={1} t={t} /> })], frente: () => pupis() },
  { a: "s22b", set: salon(), act: (t) => [A("emiliano", EMI_PALIDO, 1340, { y: 950, emo: "triste", sudor: 1, yaw: 0, ...G.arriba(t) }), A("tu", TU, 980, { ...SB, emo: "sorpresa", yaw: 0.6, mira: [4, -2] })], frente: (t) => <g>{pupis([980])}<Barrita x={1340} y={bY({ y: 950 })} p={100} t={t} a={r(t, T("s22b", 0.8), T("s22b", 1.3))} /></g>, ver: barV(1340, bY({ y: 950 })) },
  { a: "s22c", set: salon({}, (t) => <Fant t={t} a={A("tu", TU, 980, { ...SB, emo: "sorpresa", yaw: 0.2, sudor: 1 })} o={fade(t, T("s22c", 0.2))} />),
    act: (t) => [...vis(A("tu", TU, 980, { ...SB, emo: "sorpresa", yaw: 0.2 }), fade(t, T("s22c", 0.2))), ...extrasSalon(t, [2], (i) => ({ emo: t > T("s22c", 3) ? "sorpresa" : "neutral", yaw: i < 2 ? 0.6 : -0.6, flip: i > 2, mira: [i < 2 ? 4 : -4, 0] }))], frente: () => pupis() },
  { a: "s22d", set: salon({}, (t) => <Fant t={t} a={A("tu", TU, 980, { ...SB, emo: "preocupado", yaw: 0.4, sudor: 1 })} o={0.15} />), act: (t) => [A("iker", IKER, 1500, { y: 950, flip: true, emo: "orgullo", yaw: 0.4, ...G.senala(t), manoI: <Tel />, bI: { h: 140, c: 20 } }), A("x0", AL(0), 620, { ...SB, emo: "sorpresa", yaw: 0.5 })], frente: () => pupis([620, 980]) },
  { a: "s22e", set: salon({}, (t) => <Fant t={t} a={A("tu", TU, 980, { ...SB, emo: "preocupado", yaw: 0, sudor: 1 })} o={0.15} />), act: (t) => [...extrasSalon(t, [2], (i) => ({ emo: "enojado", yaw: i < 2 ? 0.6 : -0.6, flip: i > 2, mira: [i < 2 ? 4 : -4, 0], ...(i === 3 ? G.senala(t) : {}) }))], frente: () => pupis() },
  { a: "s22f", set: salon({}, (t) => <Fant t={t} a={A("tu", TU, 980, { ...SB, emo: "triste", yaw: 0, sudor: 1, ...G.cabeza })} o={0.3} />), act: () => [], frente: () => <g>{pupis([980])}<Tinte col="#1A1040" op={0.35} /></g>, fijo: [1060, 560, 1.8] },

  // ======== s23 La oferta de Iker ========
  { a: "s23", set: (t) => <Pasillo t={t} tarde />, act: (t) => [A("tu", TU, 800, { emo: "preocupado", yaw: 0.4, ...G.cargar }), A("iker", IKER_SG, 0, { ...camina(t, T("s23a"), T("s23a", 3), 1700, 1060), ...(t > T("s23a", 3) ? { flip: true, bD: { h: 150, c: 10 } } : {}), emo: "enojado", yaw: 0.3 })] },
  { a: "s23b", set: (t) => <Pasillo t={t} tarde />, act: (t) => [A("tu", TU, 800, { emo: "sorpresa", yaw: 0.5, mira: [3, -1], ...G.cargar }), A("iker", IKER_SG, 1060, { flip: true, emo: "enojado", yaw: 0.4, ...G.habla(t), bI: { h: 150, c: 10 } })] },
  { a: "s23c", full: (t, k) => <TelFotoLibreta k={k} /> },
  { a: "s23c", o: 4, set: (t) => <Pasillo t={t} tarde />, act: (t) => [A("tu", TU, 800, { emo: "preocupado", yaw: 0.5, sudor: 1, ...G.cargar }), A("iker", IKER_SG, 1060, { flip: true, emo: "orgullo", yaw: 0.4, ...G.da })] },
  { a: "s23d", set: (t) => <Pasillo t={t} tarde />, act: (t) => [A("tu", TU, 800, { emo: "pensando", yaw: 0.5, mira: [4, 1], ...G.cruz }), A("iker", IKER_SG, 1060, { look: { ...IKER_SG, mochila: "#2E3440" }, flip: true, emo: "orgullo", yaw: 0.4, ...G.cintura })], frente: (t) => <g transform={`translate(1110 ${620 + Math.sin(t * 3) * 3}) scale(0.8)`}><Sobre /><ellipse cx={0} cy={-30} rx={70} ry={50} fill="#FFE27A" opacity={0.3} /></g> },
  { a: "s23e", set: (t) => <Pasillo t={t} tarde />, act: (t) => [A("tu", TU, 800, { emo: "preocupado", yaw: 0.1, mira: [0, -3], sudor: 1, ...G.rasca(t) }), A("iker", IKER_SG, 1060, { flip: true, emo: "orgullo", yaw: 0.4, ...G.cruz })] },
  { a: "s23e", o: 4.3, full: (t, k) => <Mitades t={t} k={k}
      izq={<g><Cuarto t={t} abuela /><Cabezon t={t} x={960} y={870} look={ROCIO} sentado emo="feliz" yaw={0.1} ladeo={8} {...G.abraza} /></g>}
      der={<g><Salon t={t} /><Cabezon t={t} x={960} y={880} look={EMI} sentado emo="triste" lagrima={1} yaw={0} {...G.cabeza} /><Pupitre x={960} y={880} /></g>} /> },

  // ======== s24 Diez segundos ========
  { a: "s24", set: (t) => <Pasillo t={t} tarde />, act: (t) => [A("tu", TU, 800, { emo: "preocupado", yaw: 0.2, sudor: 1, bD: { h: 10, c: 140 }, bI: { h: -10, c: -140 } }), A("iker", IKER_SG, 1060, { flip: true, emo: "orgullo", yaw: 0.4, ...G.da })], fijo: [930, 520, 1.7] },
  { a: "s24b", full: (t, k) => <Espejo t={t} k={k} id="es1" col="#F25C54"><Esquina t={t} hora="manana" /><Cabezon t={t} x={760} y={930} look={ROCIO} emo="preocupado" yaw={0.4} mira={[0, 4]} {...G.trabaja(t)} /><Carrito x={960} t={t} /></Espejo> },
  { a: "s24c", full: (t, k) => <Espejo t={t} k={k} id="es2" col="#FFC93C"><Pasillo t={t} harina={1} /><Cabezon t={t} x={900} y={940} look={EMI} sentado emo="triste" yaw={0.2} mira={[2, 4]} {...G.trabaja(t)} manoI={<Cuaderno />} /></Espejo> },
  { a: "s24d", full: (t, k) => <Espejo t={t} k={k} id="es3" col="#3D8BFD"><Jardin t={t} /><Cabezon t={t} x={900} y={1000} look={TRINI} emo="orgullo" yaw={0.3} {...G.senala(t)} boca={0} /></Espejo> },
  { a: "s24e", set: (t) => <Pasillo t={t} tarde />, act: (t) => [A("tu", TU, 800, { emo: "preocupado", yaw: Math.sin(t * 2) * 0.5, mira: [Math.sin(t * 2) * 4, -1], sudor: 1, bD: { h: 10, c: 140 }, bI: { h: -10, c: -140 } })], fijo: [800, 470, 2.5] },
  { a: "s24f", set: (t) => <Pasillo t={t} tarde />, act: (t) => [A("tu", TU, 0, { ...camina(t, T("s24f", 0.5), T("s24f", 2.6), 800, -300), emo: "orgullo", yaw: 0.3 }), A("iker", IKER_SG, 1060, { flip: true, emo: "sorpresa", yaw: 0.4, ...G.da })] },

  // ======== s25 El carrito azul ========
  { a: "s25", set: (t) => <g><Esquina t={t} hora="tarde" /><Cubeta x={820} /></g>, act: (t) => [A("rocio", ROCIO, 820, { sentado: true, y: 915, silla: false, emo: "triste", yaw: 0.2, ...G.cabeza }), A("tu", TU, 0, { ...camina(t, T("s25a", 1), T("s25a", 4), 1900, 1150), emo: "sorpresa", yaw: -0.3 })], frente: (t) => <Carrito x={1250} t={t} olla="piso" /> },
  { a: "s25b", set: (t) => <g><Esquina t={t} hora="tarde" /><Cubeta x={820} /></g>, act: (t) => [A("rocio", ROCIO, 820, { sentado: true, y: 915, silla: false, emo: "triste", yaw: 0.4, ...G.habla(t, 0.6), lagrima: 1 }), A("tu", TU, 1080, { flip: true, emo: "triste", yaw: 0.4, ...G.pecho })], frente: (t) => <Carrito x={1250} t={t} olla="piso" /> },
  { a: "s25c", set: (t) => <g><Esquina t={t} hora="tarde" /><Fant t={t} a={A("x7", PAPA, 900, { emo: "feliz", yaw: 0.5, ...G.trabaja(t) })} o={0.45} /></g>, act: () => [], frente: (t) => <g><Carrito x={1250} t={t} olla="no" /><Tinte col="#FFB03B" op={0.15} /></g>, fijo: [1150, 560, 1.3] },
  { a: "s25d", set: (t) => <g><Esquina t={t} hora="tarde" /><Cubeta x={820} /></g>, act: (t) => [A("rocio", ROCIO, 820, { sentado: true, y: 915, silla: false, emo: "feliz", yaw: 0.4, ...G.habla(t), lagrima: 1 }), A("tu", TU, 1050, { sentado: true, y: 930, silla: false, flip: true, emo: "triste", yaw: 0.4, ...G.da })], frente: (t) => <Carrito x={1250} t={t} olla="piso" /> },
  { a: "s25e", set: (t) => <g><Esquina t={t} hora="tarde" /><Cubeta x={820} /></g>, act: (t) => [A("rocio", ROCIO, 820, { sentado: true, y: 915, silla: false, emo: "triste", yaw: 0.3, ...G.abraza }), A("tu", TU, 960, { flip: true, emo: "triste", yaw: 0.3, ...G.abraza, lagrima: 1 })], frente: (t) => <Carrito x={1250} t={t} olla="piso" /> },

  // ======== s26 Invisible a medias ========
  { a: "s26", set: (t) => <Dato t={t} tipo="capa" />, act: (t) => [A("x9", CIENT, 900, { emo: "orgullo", yaw: 0.4, ...G.senala(t) }), A("x1", { ...CIENT, pelo: "raya", colPelo: "#1E1A18", corbata: "#FF4F8B" }, 560, { emo: "sorpresa", yaw: 0.4, ...G.pecho })] },
  { a: "s26b", set: (t) => <g><CocinaCasa t={t} micro /><Fant t={t} a={A("tu", TU, 1020, { emo: "feliz", yaw: 0.5, ...G.senala(t) })} o={0.5 + 0.2 * Math.sin(t * 4)} /></g>, act: () => [], frente: (t) => <Gato x={1500} y={930} t={t} flip mira={-2} />, fijo: [1150, 560, 1.4] },
  { a: "s26c", full: (t, k) => <Cochinito t={t} k={k} /> },
  { a: "s26d", full: (t, k) => <Libreta k={k} manga={TU.camisa} filas={[["Mis ahorros", "310"], ["Deuda Begoña", "4,500"]]} total="Faltan: $4,190" /> },
  { a: "s26e", set: (t) => <CocinaCasa t={t} />, act: (t) => [A("tu", TU, 760, { ...SB, emo: t > T("s26e", 3) ? "feliz" : "triste", yaw: 0.4, ...(t > T("s26e", 3) ? G.boca : G.cabeza), boca: t > T("s26e", 3) ? yap(t, 12) * 0.7 : 0 })], frente: (t) => <g><MesaCocina x={900} libreta /><Gato x={860} y={710} t={t} s={0.8} acostado mira={-1} /></g> },

  // ======== s27 La verdad más larga ========
  { a: "s27", set: (t) => <g><Patio t={t} /><Banca x={1080} y={940} /></g>, act: (t) => [A("emiliano", EMI, 1180, { sentado: true, y: 945, silla: false, emo: "neutral", yaw: 0.1, mira: [0, 3], ...G.trabaja(t), manoI: <Cuaderno /> }), A("tu", TU, 0, { ...camina(t, T("s27a"), T("s27a", 4.5), 100, 760), emo: "orgullo", yaw: 0.4 })] },
  { a: "s27b", set: (t) => <g><Patio t={t} /><Banca x={1080} y={940} /></g>, act: (t) => [A("tu", TU, 960, { sentado: true, y: 945, silla: false, emo: "feliz", yaw: 0.6, rubor: 0.8, ...G.habla(t) }), A("emiliano", EMI, 1220, { sentado: true, y: 945, silla: false, flip: true, emo: "sorpresa", yaw: 0.4, rubor: 0.7, manoI: <Cuaderno /> })] },
  { a: "s27c", set: (t) => <g><Patio t={t} /><Banca x={1080} y={940} /></g>, act: (t) => [A("tu", TU, 960, { sentado: true, y: 945, silla: false, emo: "feliz", yaw: 0.6, mira: [4, -1] }), A("emiliano", EMI, 1220, { sentado: true, y: 945, silla: false, flip: true, emo: "feliz", yaw: 0.4, ...G.habla(t), manoD: <Lapiz />, manoI: <Cuaderno /> })], frente: (t) => <Barrita x={1220} y={bY({ sentado: true, y: 945 })} p={100} t={t} a={r(t, T("s27c", 1), T("s27c", 1.5))} /> },
  { a: "s27d", set: (t) => <g><Patio t={t} huellas={r(t, T("s27d", 2.5), T("s27d", 5.5))} /><Banca x={1080} y={940} /><Fant t={t} a={A("tu", TU, 960, { sentado: true, y: 945, emo: "orgullo", yaw: 0.6 })} o={t < T("s27d", 2.5) ? fade(t, T("s27d", 0.2)) : 0} /></g>,
    act: (t) => [...vis(A("tu", TU, 960, { sentado: true, y: 945, silla: false, emo: "orgullo", yaw: 0.6 }), fade(t, T("s27d", 0.2))), A("emiliano", EMI, 1220, { sentado: true, y: 945, silla: false, flip: true, emo: "feliz", yaw: 0.3, ...G.habla(t), boca: yap(t, 10), manoD: <Lapiz />, manoI: <Cuaderno /> })], frente: (t) => <Barrita x={1220} y={bY({ sentado: true, y: 945 })} p={100} t={t} /> },
  { a: "s27e", set: (t) => <g><Pasillo t={t} /><Fant t={t} a={A("tu", TU, 1420, { emo: "pensando", yaw: 0.6, mira: [4, 2], ...G.trabaja(t) })} o={0.25} /></g>, act: () => [],
    frente: (t) => <g transform={`translate(${LX(52) + 40} 630) rotate(${t * 200})`}><circle r={14} fill="#2E3440" stroke="#D8DEE8" strokeWidth={4} /><line x1={0} y1={0} x2={0} y2={-12} stroke="#FFFFFF" strokeWidth={3} /></g>, fijo: [1480, 560, 1.7] },

  // ======== s28 Nadie lo sabría ========
  { a: "s28", full: (t, k) => <DentroLocker t={t} k={k} /> },
  { a: "s28b", full: (t, k) => <DentroLocker t={t} k={k} contar /> },
  { a: "s28c", set: (t) => <g><Pasillo t={t} abre52={1} /><Fant t={t} a={A("tu", TU, 1300, { emo: "pensando", yaw: 0.2, bD: { h: 70, c: 30 }, sudor: 1 })} o={0.25} /></g>, act: () => [],
    frente: (t) => <g><g transform="translate(1480 660)"><Sobre s={1.3} /></g><g opacity={r(t, T("s28c", 2), T("s28c", 3))}><circle cx={1050} cy={300} r={150} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} /><circle cx={1180} cy={470} r={22} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><Busto t={t} cx={1050} cy={290} s={0.45} a={{ q: "x7", look: ROCIO, emo: "feliz", boca: 0 }} /></g></g>, fijo: [1250, 520, 1.4] },
  { a: "s28d", set: (t) => <g><Pasillo t={t} abre52={1} /><Fant t={t} a={A("tu", TU, 1300, { emo: "orgullo", yaw: 0.4, ...G.da })} o={0.3} /></g>, act: () => [], frente: (t) => <g transform={`translate(${mix(1490, 1520, r(t, T("s28d", 1.5), T("s28d", 3)))} ${mix(640, 860, r(t, T("s28d", 1.5), T("s28d", 3)))})`}><Sobre s={1.2} /></g>, fijo: [1350, 560, 1.6] },
  { a: "s28e", set: (t) => <g><Pasillo t={t} abre52={1 - r(t, T("s28e", 0.3), T("s28e", 1.2))} /><Fant t={t} a={A("tu", TU, 1300, { emo: "sorpresa", yaw: 0.3 })} o={mix(0.3, 1, r(t, T("s28e", 3), T("s28e", 3.6)))} /></g>,
    act: (t) => [...vis(A("tu", TU, 1300, { emo: "sorpresa", yaw: -0.4, flip: true, sudor: 1 }), mix(0.3, 1, r(t, T("s28e", 3), T("s28e", 3.6)))), A("maricela", MARI, 0, { ...camina(t, T("s28e", 1), T("s28e", 3.2), -200, 950), emo: t > T("s28e", 3.4) ? "sorpresa" : "neutral", yaw: 0.3 })] },

  // ======== s29 Talla veintitrés ========
  { a: "s29", set: (t) => <Pasillo t={t} />, act: (t) => [A("maricela", MARI, 950, { emo: "enojado", yaw: 0.4, ...G.senala(t), manoI: <Regla />, salto: Math.abs(Math.sin(t * 6)) * 8 }), A("tu", TU, 1300, { flip: true, emo: "sorpresa", yaw: 0.3, sudor: 1, ...G.arriba(t) })] },
  { a: "s29b", set: (t) => <Pasillo t={t} />, act: (t) => [A("maricela", MARI, 950, { emo: "sorpresa", yaw: 0.4, ...G.cintura }), A("tu", TU, 1300, { emo: "orgullo", yaw: -0.4, mira: [-3, 0], ...G.senala(t) })] },
  { a: "s29c", set: (t) => <Pasillo t={t} />, act: (t) => { const k = t - T("s29c"); const pita = [1, 2.2, 3.4].some((p) => k > p && k < p + 0.5); return [A("maricela", MARI, 950, { emo: "enojado", ...G.boca, manoD: <Silbato />, salto: pita ? 26 : 0 }), A("tu", TU, 1300, { flip: true, emo: "sorpresa", yaw: 0.3 }), A("x1", AL(1), 0, { ...camina(t, T("s29c", 2), T("s29c", 5), -200, 450), emo: "sorpresa", yaw: 0.3 }), A("x2", AL(5), 0, { ...camina(t, T("s29c", 2.5), T("s29c", 5.5), 2100, 1700), emo: "sorpresa", yaw: -0.3 })]; } },
  { a: "s29d", set: (t) => <Pasillo t={t} abre52={r(t, T("s29d", 0.3), T("s29d", 1))} />, act: (t) => [A("maricela", MARI, 1320, { emo: t > T("s29d", 2) ? "orgullo" : "neutral", yaw: 0.5, ...(t > T("s29d", 2) ? { ...G.arriba(t), manoD: <Sobre /> } : G.da) }), A("iker", IKER, 0, { ...camina(t, T("s29d", 3), T("s29d", 6), -300, 700), emo: "sorpresa", yaw: 0.3, manoD: <Tenis />, manoI: <Tenis rot={10} />, bD: { h: 60, c: 20 }, bI: { h: -60, c: -20 } })] },
  { a: "s29e", set: (t) => <Pasillo t={t} abre52={1} />, act: (t) => [A("iker", IKER, 800, { emo: "sorpresa", yaw: 0.4, ...G.arriba(t), manoD: <Tenis />, manoI: <Tenis rot={10} />, sudor: 1, salto: Math.abs(Math.sin(t * 9)) * 16 }), A("maricela", MARI, 1320, { flip: true, emo: "enojado", yaw: 0.4, bD: { h: 80, c: 10 }, manoD: <Sobre /> })] },
  { a: "s29f", set: (t) => <Pasillo t={t} abre52={1} />, act: (t) => [A("maricela", MARI, 1150, { flip: true, emo: "enojado", yaw: 0.4, ...G.senala(t), manoI: <Sobre /> }), A("iker", IKER, 0, { ...(t < T("s29f", 4) ? { x: 800, ...G.cabeza } : camina(t, T("s29f", 4), T("s29f", 6.5), 800, -300)), emo: "triste", yaw: 0.3, manoD: <Tenis /> }), A("tu", TU, 1500, { flip: true, emo: "orgullo", yaw: 0.4, ...G.cruz })] },

  // ======== s30 Noventa y dos por ciento ========
  { a: "s30", set: (t) => <Patio t={t} tarde />, act: (t) => [A("tu", TU, 900, { emo: "orgullo", yaw: 0.1, rubor: 0.7, ...G.saludo(t) }), ...[300, 560, 1300, 1580].map((x, i) => A(`x${i}`, AL(i + 1), x, { flip: i > 1, emo: "feliz" as const, yaw: i > 1 ? -0.5 : 0.5, ...G.arriba(t + i), boca: yap(t + i), salto: Math.abs(Math.sin(t * 7 + i)) * 14 }))] },
  { a: "s30b", set: (t) => <Patio t={t} tarde />, act: (t) => [A("tu", TU, 800, { emo: "sorpresa", yaw: 0.5, mira: [4, 0], rubor: 0.8, ...G.pecho }), A("emiliano", EMI, 0, { ...camina(t, T("s30b"), T("s30b", 3.5), 2000, 1150), emo: "feliz", yaw: -0.3, rubor: 0.8 })] },
  { a: "s30c", set: (t) => <Patio t={t} tarde />, act: (t) => [A("emiliano", EMI, 1150, { flip: true, emo: "feliz", yaw: 0.4, rubor: 1, ...G.rasca(t) }), A("tu", TU, 800, { emo: "feliz", yaw: 0.5, rubor: 0.8 })], frente: (t) => <Barrita x={1150} y={bY({})} p={92} t={t} a={r(t, T("s30c", 1.5), T("s30c", 2))} /> },
  { a: "s30d", set: (t) => <Patio t={t} tarde />, act: (t) => [A("tu", TU, 800, { emo: "pensando", yaw: 0.5, mira: [3, -4], ...G.rasca(t) }), A("emiliano", EMI, 1150, { flip: true, emo: "feliz", yaw: -0.2, rubor: 1, ...G.cruz })], frente: (t) => <Barrita x={1150} y={bY({})} p={92} t={t} />, ver: barV(1150, bY({})) },
  { a: "s30e", set: (t) => <Patio t={t} tarde />, act: (t) => [A("tu", TU, 800, { emo: "pensando", yaw: 0.6, mira: [4, -2], ...G.cruz }), A("emiliano", EMI, 1150, { flip: true, emo: "preocupado", yaw: -0.6, rubor: 1, ...G.rasca(t) })], frente: (t) => <Barrita x={1150} y={bY({})} p={92} t={t} a={1 - r(t, T("s30e", 2.5), T("s30e", 3.5))} /> },

  // ======== s31 Trescientos tamales ========
  { a: "s31", set: (t) => <Esquina t={t} hora="dia" />, act: (t) => [A("rocio", ROCIO, 760, { emo: t > T("s31a", 4) ? "sorpresa" : "neutral", yaw: 0.5, ...(t > T("s31a", 4) ? G.boca : G.trabaja(t)) }), A("tu", TU, 520, { emo: "sorpresa", yaw: 0.6, mira: [4, 0] }), A("ulises", ULI, 1350, { flip: true, emo: "orgullo", yaw: 0.4, ...G.da, manoD: <Lista k={t - T("s31a")} /> })], frente: (t) => <Carrito x={960} t={t} /> },
  { a: "s31b", set: (t) => <Esquina t={t} hora="dia" />, act: (t) => [A("rocio", ROCIO, 760, { emo: "feliz", yaw: 0.3, ...G.trabaja(t) }), A("tu", TU, 1180, { flip: true, emo: "sorpresa", yaw: 0.4, ...G.pecho })], frente: (t) => <Carrito x={960} t={t} mucho /> },
  { a: "s31c", full: (t, k) => <Libreta k={k} manga={TU.camisa} filas={[["Tamales", "300"], ["Precio", "x $14"], ["Total", "$4,200"]]} total="¡Sí sale!" /> },
  { a: "s31d", full: (t, k) => <Libreta k={k} manga={TU.camisa} filas={[["Pedido", "4,200"], ["Mis ahorros", "+ 310"], ["Señora Begoña", "- 4,500"]]} total="Sobran: $10" /> },
  { a: "s31e", set: (t) => <Esquina t={t} hora="dia" />, act: (t) => [A("ulises", ULI, 1100, { flip: true, emo: "orgullo", yaw: 0.3, ...G.pecho }), A("tu", TU, 850, { emo: "feliz", yaw: 0.4, ...G.abraza, rubor: 0.5 })], frente: (t) => <Carrito x={400} t={t} mucho /> },
  { a: "s31f", set: (t) => <Esquina t={t} hora="dia" />, act: (t) => [A("rocio", ROCIO, 700, { emo: "feliz", yaw: 0.4, ...G.arriba(t), salto: Math.abs(Math.sin(t * 6)) * 40 }), A("tu", TU, 980, { flip: true, emo: "feliz", yaw: 0.4, ...G.arriba(t + 0.5), salto: Math.abs(Math.sin(t * 6 + 1)) * 40 }), A("ulises", ULI, 1350, { flip: true, emo: "feliz", yaw: 0.3, ...G.boca, manoD: <Tamal />, boca: 0.4 * Math.abs(Math.sin(t * 8)) })], fijo: [1020, 520, 1.25] },

  // ======== s32 El último peso ========
  { a: "s32", set: (t) => <Jardin t={t} tarde />, act: (t) => [A("trini", TRINI, 0, { ...camina(t, T("s32a", 0.3), T("s32a", 4.5), -200, 600), y: 1000, emo: "feliz", yaw: 0.3 }), A("tu", TU, 0, { ...camina(t, T("s32a", 0.6), T("s32a", 5), -100, 1300), y: 1000, emo: "feliz", yaw: 0.3 })], frente: (t) => <Palomas t={t} /> },
  { a: "s32b", set: (t) => <Jardin t={t} tarde />, act: (t) => [A("trini", TRINI, 640, { y: 1000, emo: "feliz", yaw: 0.5, ...(t > T("s32b", 2.5) ? { ...G.da, manoD: <Moneda /> } : G.habla(t)) }), A("tu", TU, 1250, { y: 1000, flip: true, emo: "pensando", yaw: 0.4 })], frente: (t) => <Palomas t={t} xs={[300, 1500, 1660]} /> },
  { a: "s32c", set: (t) => <Jardin t={t} tarde />, act: (t) => [A("tu", TU, 1250, { y: 1000, flip: true, emo: "orgullo", yaw: 0.4, ...G.habla(t), manoI: <Moneda /> }), A("trini", TRINI, 640, { y: 1000, emo: "sorpresa", yaw: 0.5, ...G.pecho })] },
  { a: "s32d", set: (t) => <Jardin t={t} tarde moneda={t - T("s32d", 2)} />, act: (t) => [A("tu", TU, 1340, { y: 1000, flip: true, emo: "feliz", yaw: 0.2, bD: { h: mix(20, 150, r(t, T("s32d", 0.6), T("s32d", 1))), c: 0 } }), A("trini", TRINI, 520, { y: 1000, emo: "feliz", yaw: 0.5, ...G.cintura })],
    frente: (t) => { const k = r(t, T("s32d", 1), T("s32d", 2)); const p = r(t, T("s32d", 1.5), T("s32d", 3)); return <g>{k < 1 && <g transform={`translate(${mix(1250, 1060, k)} ${mix(560, 860, k) - Math.sin(k * Math.PI) * 220}) rotate(${k * 720})`}><Moneda /></g>}<Paloma x={mix(760, 1040, p)} y={mix(880, 850, p) - Math.sin(p * Math.PI) * 120} t={t} s={1.4} /></g>; } },
  { a: "s32e", set: (t) => <Jardin t={t} tarde moneda={5} />, act: (t) => [A("tu", TU, 1100, { y: 1000, emo: "feliz", yaw: 0, mira: [0, 4], ...G.cargar, rubor: 0.5 })], fijo: [1100, 640, 2] },
  { a: "s32f", set: (t) => <Jardin t={t} tarde moneda={5} />, act: (t) => [A("trini", TRINI, 900, { y: 1000, emo: "orgullo", yaw: 0.4, ...G.abraza }), A("tu", TU, 1080, { y: 1000, flip: true, emo: "feliz", yaw: 0.4, ...G.abraza })], frente: (t) => <Palomas t={t} xs={[300, 420, 1560]} /> },

  // ======== s33 Me gusta Valeria ========
  { a: "s33", set: bus({ radio: true }), act: (t) => [gil(t, { emo: "triste", lagrima: 1 }), A("tu", TU, 950, { y: 950, ...TUBO, emo: "neutral", yaw: 0.3 }), uliS({ emo: "feliz", yaw: 0.6 }), emiS({ emo: "neutral", ...G.trabaja(t), manoI: <Cuaderno /> })] },
  { a: "s33a", o: 5.8, set: bus({ radio: true, rojo: true, mov: false }), act: (t) => [gil(t, { emo: "triste", lagrima: 1, flip: false, yaw: 0.4, bD: { h: 150, c: 40 }, manoD: <Panuelo t={t} /> })], fijo: [300, 540, 2.2] },
  { a: "s33b", set: bus({ radio: true }), act: (t) => [gil(t, { emo: "triste", lagrima: 1, flip: false, yaw: 0.4, bD: { h: 150, c: 40 }, manoD: <Panuelo t={t} /> }), A("tu", TU, 650, { y: 950, flip: true, emo: "pensando", yaw: 0.4, ...G.cruz })] },
  { a: "s33c", set: bus(), act: (t) => [A("tu", TU, 1000, { y: 950, ...TUBO, emo: "neutral", yaw: 0.2 }), uliS({ emo: "feliz", yaw: 0.6, ...G.habla(t), bD: { h: 95 + Math.sin(t * 9) * 10, c: -10 } }), emiS({ emo: "preocupado", rubor: 1, sudor: 0.6, ...G.rasca(t) })] },
  { a: "s33d", set: bus(), act: (t) => [A("tu", TU, 1000, { y: 950, ...TUBO, emo: "sorpresa", yaw: 0.6, mira: [4, 0], rubor: 1 }), uliS({ emo: "feliz", yaw: 0.6 }), emiS({ emo: "feliz", rubor: 1, yaw: 0.1, ...G.pecho })] },
  { a: "s33e", set: bus(), act: (t) => [A("tu", TU, 1000, { y: 950, emo: "sorpresa", yaw: 0, mira: [0, 4], ...G.cargar }), emiS({ emo: "preocupado", rubor: 1, yaw: 0.4 })], fijo: [1000, 600, 1.9] },
  { a: "s33f", set: (t) => <CamionIn t={t} sacude={sacudon(t, T("s33f", 1))} />, act: (t) => [A("tu", TU, 1000, { y: 950, ...TUBO, emo: "triste", yaw: 0.3, mira: [3, 2], salto: sacudon(t, T("s33f", 1)) * 18 * Math.abs(Math.sin(t * 20)), lagrima: r(t, T("s33f", 3), T("s33f", 4)) * 0.6 }), uliS({ emo: "sorpresa", ...G.arriba(t) }), emiS({ emo: "preocupado", rubor: 1, yaw: 0.6 })] },

  // ======== s34 De frente ========
  { a: "s34", set: bus(), act: (t) => [A("tu", TU, 1000, { y: 950, emo: "pensando", yaw: 0.1, mira: [0, 4], ...G.cargar })], fijo: [1000, 520, 2.2] },
  { a: "s34a", o: 4.2, set: bus(), act: (t) => [A("tu", TU, 1000, { y: 950, ...TUBO, emo: "pensando", yaw: -0.3, mira: [-3, -2] }), uliS({ emo: "preocupado", yaw: 0.6 }), emiS({ emo: "triste", rubor: 0.8, yaw: 0.2, mira: [0, 3] })] },
  { a: "s34b", set: bus(), act: (t) => [A("tu", TU, 0, { ...camina(t, T("s34b", 0.3), T("s34b", 3.5), 950, 1380), y: 950, emo: "orgullo", yaw: 0.4 }), uliS({ emo: "sorpresa", yaw: 0.4 }), emiS({ emo: "sorpresa", rubor: 0.8, mira: [-3, -2] })] },
  { a: "s34c", set: bus(), act: (t) => [A("tu", TU, 1340, { y: 950, emo: "feliz", yaw: 0.5, rubor: 1, ...G.pecho }), emiS({ emo: "sorpresa", rubor: 1, mira: [-3, -2] })] },
  { a: "s34d", set: bus({}, (t) => <Fant t={t} a={emiS({ emo: "sorpresa", rubor: 1, mira: [-3, -2] })} o={fade(t, T("s34d", 0.2), 1e9, 0)} />),
    act: (t) => [A("tu", TU, 1300, { y: 950, emo: "sorpresa", yaw: 0.5, ...G.boca }), A("ulises", ULI, 980, { ...SEN, emo: "sorpresa", yaw: 0.6, ...G.arriba(t), salto: Math.abs(Math.sin(t * 8)) * 16 }), ...vis(emiS({ emo: "sorpresa", rubor: 1, mira: [-3, -2] }), fade(t, T("s34d", 0.2)))],
    frente: (t) => (t > T("s34d", 0.6) ? <Audifonos x={1560} y={hY(SEN) + 20} t={t} /> : null) },
  { a: "s34e", set: bus({}, (t) => <Fant t={t} a={emiS({ emo: "sorpresa", rubor: 1, mira: [-3, -2], manoI: <Cuaderno /> })} o={fade(t, T("s34e", 1.5), 1e9, 0)} />),
    act: (t) => [A("tu", TU, 1300, { y: 950, flip: true, emo: "feliz", yaw: -0.5, mira: [-3, 0], rubor: 1, ...G.rasca(t), boca: 0.3 * Math.abs(Math.sin(t * 9)) }), ...vis(emiS({ emo: "sorpresa", rubor: 1, mira: [-3, -2], manoI: <Cuaderno /> }), fade(t, T("s34e", 1.5)))],
    frente: () => <Tinte col="#FFB03B" op={0.28} /> },

  // ======== s35 Él también ========
  { a: "s35", set: bus(), act: (t) => [A("tu", TU, 1300, { y: 950, emo: t > T("s35a", 4) ? "feliz" : "sorpresa", yaw: 0.6, mira: [4, -2], rubor: 1, ...G.pecho })], frente: (t) => <Audifonos x={1560} y={hY(SEN) + 20} t={t} rot={Math.sin(t * 10) * 10} /> },
  { a: "s35b", set: bus({}, (t) => <Fant t={t} a={emiS({ emo: "preocupado", rubor: 1, ...G.rasca(t) })} o={0.14} />), act: (t) => [A("tu", TU, 1300, { y: 950, emo: "feliz", yaw: 0.6, mira: [4, -2], rubor: 1, ...G.cruz })], frente: (t) => <Audifonos x={1560} y={hY(SEN) + 20} t={t} rot={Math.sin(t * 12) * 12} />, fijo: [1430, 560, 1.6] },
  { a: "s35c", full: (t, k) => <Mitades t={t} k={k}
      izq={<g><Jardin t={t} moneda={k - 2} /><Cabezon t={t} x={1300} y={1000} look={TU} flip emo="feliz" yaw={0.2} bD={{ h: mix(20, 150, r(k, 0.5, 1)), c: 0 }} /></g>}
      der={<g><Jardin t={t} moneda={k - 2.4} /><Cabezon t={t} x={1300} y={1000} look={EMI} flip emo="feliz" yaw={0.2} bD={{ h: mix(20, 150, r(k, 0.9, 1.4)), c: 0 }} /></g>} /> },
  { a: "s35d", set: (t) => <CamionIn t={t} sacude={sacudon(t, T("s35d", 0.8))} luz={t > T("s35d", 1.5) ? 0.4 : 1} mov={t < T("s35d", 1.5)} />, act: (t) => [gil(t, { emo: "triste", lagrima: 1, flip: false, yaw: 0.4, bD: { h: 150, c: 40 }, manoD: <Panuelo t={t} />, salto: sacudon(t, T("s35d", 0.8)) * 14 }), A("tu", TU, 700, { y: 950, emo: "sorpresa", yaw: 0.4, ...G.arriba(t) })] },
  { a: "s35e", set: bus({ radio: true }), act: (t) => [gil(t, { emo: "feliz", lagrima: 1, flip: false, yaw: 0.4, ...G.arriba(t) })], fijo: [320, 520, 2] },
  { a: "s35f", set: bus(), act: (t) => [A("ulises", ULI, 980, { ...SEN, emo: "orgullo", yaw: 0.2, ...G.pecho }), A("tu", TU, 1300, { y: 950, flip: true, emo: "pensando", yaw: 0.3, mira: [-3, 0], ...G.cintura })], frente: (t) => <Audifonos x={1560} y={hY(SEN) + 20} t={t} /> },

  // ======== s36 Rara como yo ========
  { a: "s36", set: bus({}, (t) => <Fant t={t} a={A("emiliano", EMI_ROJO, 1560, { ...SEN, flip: true, emo: "feliz", rubor: 1, yaw: 0.3 })} o={mix(0.1, 1, r(t, T("s36a", 0.5), T("s36a", 1.5)))} />),
    act: (t) => [A("tu", TU, 1260, { ...SEN, emo: "feliz", yaw: 0.6, rubor: 1 }), A("ulises", ULI, 980, { ...SEN, emo: "feliz", yaw: 0.6 }), ...vis(A("emiliano", EMI_ROJO, 1560, { ...SEN, flip: true, emo: "feliz", rubor: 1, yaw: 0.3 }), mix(0.1, 1, r(t, T("s36a", 0.5), T("s36a", 1.5))))],
    frente: (t) => (t < T("s36a", 1.5) ? <Audifonos x={1560} y={hY(SEN) + 20} t={t} /> : null) },
  { a: "s36b", set: bus(), act: (t) => [A("tu", TU, 1260, { ...SEN, emo: "pensando", yaw: 0.6, rubor: 0.8, ...G.habla(t) }), A("emiliano", EMI_ROJO, 1560, { ...SEN, flip: true, emo: "preocupado", rubor: 1, yaw: 0.3 })] },
  { a: "s36c", set: bus(), act: (t) => [A("tu", TU, 1260, { ...SEN, emo: "sorpresa", yaw: 0.6, rubor: 1 }), A("emiliano", EMI_ROJO, 1560, { ...SEN, flip: true, emo: "feliz", rubor: 1, yaw: 0.3, ...G.da, manoD: <Dibujo /> })] },
  { a: "s36d", set: bus(), act: (t) => [A("tu", TU, 1260, { ...SEN, emo: "feliz", yaw: 0.6, rubor: 1, ...G.da, manoD: <Llavero />, manoI: <Dibujo /> }), A("emiliano", EMI_ROJO, 1560, { ...SEN, flip: true, emo: "feliz", rubor: 1, yaw: 0.3, ...(t > T("s36d", 3) ? { ...G.pecho, manoD: <Llavero /> } : {}) }), A("ulises", ULI, 980, { ...SEN, emo: "feliz", yaw: 0.6, ...G.saludo(t) })] },
  { a: "s36e", set: bus({ radio: true }), act: (t) => [gil(t, { emo: "feliz", lagrima: 1 }), A("ulises", ULI, 980, { ...SEN, emo: "feliz", yaw: 0.6 }), A("tu", TU, 1260, { ...SEN, emo: "feliz", yaw: 0.6, rubor: 0.8 }), A("emiliano", EMI, 1560, { ...SEN, flip: true, emo: "feliz", rubor: 0.8, yaw: 0.3 })], frente: () => <Tinte col="#FF9EC4" op={0.12} />, fijo: [960, 540, 1.02] },
  { a: "s36f", set: bus(), act: (t) => [A("tu", TU, 1260, { ...SEN, emo: "feliz", yaw: 0.6, rubor: 0.8, boca: yap(t, 11) }), A("emiliano", EMI, 1560, { ...SEN, flip: true, emo: "feliz", rubor: 0.8, yaw: 0.3, boca: yap(t + 1, 10), ...G.habla(t) })], frente: (t) => <Audifonos x={1410} y={hY(SEN) - 20} t={t} /> },
  { a: "s36g", set: bus({ radio: true }), act: (t) => [gil(t, { emo: "feliz", lagrima: 1 }), A("ulises", ULI, 980, { ...SEN, emo: "feliz", yaw: 0.6, ...G.boca, manoD: <Tamal /> }), A("tu", TU, 1260, { ...SEN, emo: "feliz", yaw: 0.6, rubor: 0.8, manoD: <Dibujo />, ...G.pecho }), A("emiliano", EMI, 1560, { ...SEN, flip: true, emo: "feliz", rubor: 0.8, yaw: 0.3, ...G.pecho, manoD: <Llavero /> })], frente: () => <Tinte col="#FFB03B" op={0.12} />, fijo: [960, 540, 1.02] },
];

// ---------------- AMBIENTE ----------------
const LUGAR: Record<string, Ambiente> = { bus: "carretera", calle: "exterior", dentro: "interior" };
const TIPO: Record<string, keyof typeof LUGAR> = {
  s01: "bus", s02: "calle", s03: "bus", s04: "bus", s05: "dentro", s06: "calle", s07: "bus", s08: "dentro", s09: "dentro", s10: "dentro", s11: "dentro", s12: "calle",
  s13: "bus", s14: "dentro", s15: "calle", s16: "dentro", s17: "dentro", s18: "dentro", s19: "dentro", s20: "dentro", s21: "dentro", s22: "dentro", s23: "dentro", s24: "dentro",
  s25: "calle", s26: "dentro", s27: "calle", s28: "dentro", s29: "dentro", s30: "calle", s31: "calle", s32: "calle", s33: "bus", s34: "bus", s35: "bus", s36: "bus",
};
export const AMBIENTE: Record<string, Ambiente> = Object.fromEntries(Object.entries(TIPO).map(([k, v]) => [k, LUGAR[v]]));

// ---------------- SONIDOS (uno en cada acción) ----------------
const SN: [Sfx, string, number, number?][] = [
  // s01
  ["boing", "s01", 0.4], ["motor", "s01", 0.2, 0.5], ["latido", "s01a", 2], ["ding", "s01c", 4], ["whoosh", "s01d", 0.3], ["pasos", "s01d", 1.3], ["golpe", "s01d", 4.6], ["boing", "s01e", 0.2], ["pop", "s01f", 0.5], ["latido", "s01f", 3], ["ding", "s01g", 1], ["whoosh", "s01h", 0.1],
  // s02
  ["agua", "s02a", 0.5, 0.6], ["servir", "s02a", 3], ["bocina", "s02b", 2], ["click", "s02b", 4.5], ["servir", "s02c", 2.5], ["impacto", "s02d", 1], ["cajon", "s02e", 1], ["click", "s02e", 3.3], ["pop", "s02f", 0.5], ["pasos", "s02g", 2.2],
  // s03
  ["motor", "s03a", 0], ["pasos", "s03a", 0.5], ["campana", "s03a", 5], ["clink", "s03b", 1], ["golpe", "s03c", 1], ["motor", "s03c", 1.4, 0.7], ["impacto", "s03c", 4], ["boing", "s03d", 2.5], ["pop", "s03e", 1.5], ["latido", "s03f", 2],
  // s04
  ["latido", "s04a", 1], ["latido", "s04a", 3], ["pop", "s04b", 2.5], ["whoosh", "s04c", 0.5], ["click", "s04c", 3.4], ["boing", "s04d", 1], ["motor", "s04e", 0.5, 0.5], ["ding", "s04f", 0.5],
  // s05
  ["puerta_abre", "s05a", 1], ["pasos", "s05a", 1.5], ["bip", "s05a", 4], ["pop", "s05b", 1], ["boing", "s05c", 0.5], ["clink", "s05d", 1], ["click", "s05e", 1], ["ding", "s05e", 5], ["boing", "s05f", 0.5],
  // s06
  ["pop", "s06a", 1], ["pop", "s06a", 3], ["agua", "s06a", 5, 0.7], ["clink", "s06b", 3], ["latido", "s06c", 2.5], ["whoosh", "s06d", 3.2], ["agua", "s06e", 1], ["ding", "s06e", 1.2], ["boing", "s06e", 4], ["pasos", "s06f", 0.5],
  // s07
  ["motor", "s07a", 0, 0.5], ["campana", "s07b", 3], ["whoosh", "s07b", 5.3], ["ding", "s07c", 1.5], ["latido", "s07c", 3], ["ding", "s07d", 1], ["logro", "s07d", 4], ["bip", "s07e", 2], ["bip", "s07e", 4], ["pop", "s07f", 3], ["golpe", "s07g", 0.6], ["motor", "s07g", 1.4, 0.7],
  // s08
  ["notificacion", "s08a", 1], ["vibracion", "s08a", 3.5], ["whoosh", "s08b", 3.5], ["boing", "s08c", 2], ["servir", "s08d", 0.5], ["puerta_abre", "s08d", 2], ["pasos", "s08d", 2.5], ["impacto", "s08d", 4.6], ["click", "s08f", 2.6], ["pasos", "s08f", 3], ["clink", "s08f", 5.5],
  // s09
  ["click", "s09a", 1], ["pop", "s09b", 0.5], ["pop", "s09c", 2], ["pop", "s09d", 0.4], ["pop", "s09d", 2.6], ["latido", "s09e", 3], ["latido", "s09f", 1],
  // s10
  ["pasos", "s10a", 0.2], ["golpe", "s10a", 2], ["boing", "s10b", 1], ["ding", "s10c", 1], ["whoosh", "s10d", 0.2], ["boing", "s10d", 3], ["frenazo", "s10e", 0.3], ["agua", "s10f", 1], ["impacto", "s10f", 1.5], ["boing", "s10f", 2.6],
  // s11
  ["notificacion", "s11a", 1], ["notificacion", "s11a", 2.5], ["notificacion", "s11b", 1], ["notificacion", "s11b", 3], ["ding", "s11c", 2], ["pop", "s11d", 1.2], ["logro", "s11e", 0.3], ["latido", "s11f", 0.5],
  // s12
  ["pasos", "s12a", 0.6], ["campana", "s12a", 3], ["latido", "s12b", 0.5], ["whoosh", "s12c", 4.1], ["clink", "s12d", 3], ["servir", "s12d", 5], ["pop", "s12d", 6.6], ["pasos", "s12e", 0.3],
  // s13
  ["motor", "s13a", 0, 0.5], ["ding", "s13b", 2.2], ["whoosh", "s13c", 0.3], ["pasos", "s13c", 1.5], ["golpe", "s13c", 5], ["boing", "s13d", 0.2], ["pasos", "s13e", 2], ["pop", "s13e", 3.6], ["cajon", "s13f", 4],
  // s14
  ["pasos", "s14a", 0.5], ["cajon", "s14a", 3], ["click", "s14b", 1], ["ding", "s14c", 0.8], ["whoosh", "s14d", 0.1], ["golpe", "s14d", 1.6], ["latido", "s14e", 1], ["pasos", "s14e", 0.6], ["latido", "s14g", 0.5],
  // s15
  ["click", "s15a", 1], ["click", "s15a", 3], ["bip", "s15b", 0.5], ["bip", "s15b", 1.5], ["clink", "s15c", 0.5], ["clink", "s15c", 2], ["cajon", "s15d", 1], ["pop", "s15e", 0.5],
  // s16
  ["bip", "s16a", 2], ["bip", "s16a", 2.6], ["bip", "s16a", 3.2], ["boing", "s16b", 1], ["whoosh", "s16c", 0.5], ["ding", "s16d", 3], ["notificacion", "s16e", 2], ["latido", "s16f", 0.3],
  // s17
  ["agua", "s17a", 0, 0.4], ["ding", "s17b", 0.8], ["whoosh", "s17b", 1.2], ["click", "s17c", 1], ["click", "s17c", 2], ["click", "s17c", 3], ["bip", "s17d", 0.3], ["boing", "s17e", 0.5], ["boing", "s17e", 2], ["latido", "s17f", 2],
  // s18
  ["click", "s18a", 1], ["click", "s18b", 1], ["click", "s18b", 2.2], ["bip", "s18c", 3.2], ["pasos", "s18c", 0.2], ["golpe", "s18d", 2], ["whoosh", "s18e", 0.5], ["agua", "s18e", 1, 0.5], ["latido", "s18f", 0.5],
  // s19
  ["pasos", "s19a", 0.2], ["ding", "s19b", 1], ["whoosh", "s19c", 0.1], ["pasos", "s19c", 1], ["pasos", "s19c", 3], ["bip", "s19d", 0.5], ["pasos", "s19d", 0], ["golpe_puerta", "s19e", 1], ["latido", "s19e", 5],
  // s20
  ["latido", "s20a", 1], ["click", "s20b", 1], ["ding", "s20c", 0.5], ["latido", "s20d", 1], ["pop", "s20e", 1], ["boing", "s20f", 1],
  // s21
  ["bip", "s21a", 1], ["bip", "s21a", 4], ["golpe", "s21b", 2], ["golpe", "s21b", 4], ["bip", "s21c", 0.5], ["pasos", "s21c", 1], ["whoosh", "s21d", 1], ["impacto", "s21d", 4], ["pop", "s21e", 0.5],
  // s22
  ["latido", "s22a", 1], ["latido", "s22a", 4], ["ding", "s22b", 1], ["whoosh", "s22c", 0.2], ["impacto", "s22c", 3], ["click", "s22d", 0.5], ["latido", "s22e", 1], ["latido", "s22f", 0.3],
  // s23
  ["pasos", "s23a", 0], ["golpe_puerta", "s23a", 3], ["notificacion", "s23b", 3], ["click", "s23c", 0.3], ["latido", "s23d", 1], ["latido", "s23e", 2], ["pop", "s23e", 4.3],
  // s24
  ["latido", "s24a", 0.3], ["latido", "s24a", 1.5], ["latido", "s24b", 0.5], ["clink", "s24b", 2], ["latido", "s24c", 0.5], ["latido", "s24d", 0.5], ["latido", "s24e", 0.3], ["latido", "s24e", 1.3], ["pasos", "s24f", 0.5],
  // s25
  ["pasos", "s25a", 1], ["impacto", "s25a", 4], ["bocina", "s25b", 3], ["golpe", "s25c", 1], ["golpe", "s25c", 2], ["latido", "s25d", 2], ["latido", "s25e", 2],
  // s26
  ["bip", "s26a", 2], ["ding", "s26a", 5], ["bip", "s26b", 1], ["ding", "s26b", 4], ["impacto", "s26c", 0.6], ["clink", "s26c", 1], ["clink", "s26c", 1.6], ["pop", "s26d", 0.5], ["boing", "s26e", 1],
  // s27
  ["pasos", "s27a", 0.2], ["latido", "s27b", 1], ["click", "s27c", 1], ["ding", "s27c", 1], ["whoosh", "s27d", 0.2], ["pasos", "s27d", 2.5], ["click", "s27e", 2], ["click", "s27e", 3], ["llave", "s27e", 5],
  // s28
  ["puerta_abre", "s28a", 0.2], ["ding", "s28a", 2], ["clink", "s28b", 1], ["clink", "s28b", 2.2], ["clink", "s28b", 3.4], ["latido", "s28c", 1], ["latido", "s28c", 3], ["golpe_puerta", "s28e", 1.1], ["pop", "s28e", 3], ["frenazo", "s28e", 3.2],
  // s29
  ["bip", "s29a", 0.3], ["impacto", "s29b", 1], ["bip", "s29c", 1], ["bip", "s29c", 2.2], ["bip", "s29c", 3.4], ["puerta_abre", "s29d", 0.3], ["ding", "s29d", 2], ["pasos", "s29d", 3], ["boing", "s29e", 0.5], ["campana", "s29f", 2], ["pasos", "s29f", 4],
  // s30
  ["logro", "s30a", 0.3], ["campana", "s30a", 1], ["pasos", "s30b", 0], ["latido", "s30b", 3], ["ding", "s30c", 1.5], ["bip", "s30d", 1.5], ["latido", "s30e", 1],
  // s31
  ["pop", "s31a", 1], ["whoosh", "s31a", 2], ["impacto", "s31a", 4], ["servir", "s31b", 1], ["pop", "s31c", 0.5], ["pop", "s31d", 0.5], ["logro", "s31d", 3], ["boing", "s31e", 0.5], ["campana", "s31f", 0.5],
  // s32
  ["pasos", "s32a", 0.5], ["agua", "s32a", 0, 0.5], ["clink", "s32b", 2.5], ["latido", "s32c", 1], ["whoosh", "s32d", 0.6], ["agua", "s32d", 2], ["ding", "s32e", 1], ["logro", "s32f", 0.3],
  // s33
  ["motor", "s33a", 0, 0.5], ["campana", "s33a", 4], ["clink", "s33a", 6.5], ["boing", "s33c", 1], ["latido", "s33d", 1], ["latido", "s33e", 1], ["golpe", "s33f", 1], ["motor", "s33f", 1.5, 0.6],
  // s34
  ["latido", "s34a", 1], ["pasos", "s34b", 0.3], ["latido", "s34c", 2], ["whoosh", "s34d", 0.2], ["boing", "s34d", 1], ["whoosh", "s34e", 1.5],
  // s35
  ["pop", "s35a", 3], ["click", "s35b", 2], ["agua", "s35c", 2], ["agua", "s35c", 2.4], ["golpe", "s35d", 0.8], ["motor", "s35d", 1.5, 0.6], ["campana", "s35e", 0.3], ["pop", "s35f", 1],
  // s36
  ["pop", "s36a", 0.5], ["logro", "s36a", 1.5], ["latido", "s36b", 1], ["pop", "s36c", 1], ["ding", "s36d", 1], ["logro", "s36d", 3], ["campana", "s36e", 0.5], ["motor", "s36f", 0, 0.4], ["logro", "s36g", 1],
];
export const SONIDOS: { s: Sfx; t: number; v?: number }[] = SN.map(([s, id, o, v]) => ({ s, t: T(id, o), ...(v ? { v } : {}) }));

// ---------------- MÚSICA (de 0 al final, sin huecos) ----------------
const TRAMOS: [string, "alegre" | "tension"][] = [
  ["s01", "tension"], ["s02", "alegre"], ["s05", "tension"], ["s06", "alegre"], ["s07", "tension"], ["s08", "alegre"], ["s14", "tension"],
  ["s29", "alegre"], ["s33", "tension"], ["s34d", "alegre"],
];
export const MUSICA: Musica[] = TRAMOS.map(([id, animo], i) => ({ desde: S(id), hasta: i + 1 < TRAMOS.length ? S(TRAMOS[i + 1][0]) : esc("s36").e, animo }));
