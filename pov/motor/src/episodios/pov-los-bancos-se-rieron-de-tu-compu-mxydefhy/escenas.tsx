import React from "react";
import {
  G, camina, S, esc, rnd, rr, mx, cl, TINTA, Taza, Hoja, Fajo, Carro, Compu, Gato, Perrito, Pajaro,
  type Look, type Plano, type Actor,
} from "../../kit";
import type { Ambiente, Musica, Sfx } from "../../Video";

// ===================== ELENCO =====================
const TU: Look = { pelo: "flequillo", colPelo: "#A85A26", camisa: "#30304E", pantalon: "#8FA0C8", lentes: true, zapato: "#E8503A" };
const TUC: Look = { ...TU, corbata: "#E8404A" }; // con la corbata prestada
const TUV: Look = { ...TU, colPelo: "#DADAE4" }; // años después
const TUN: Look = { ...TU, cuerpo: "nino", camisa: "#FF6A4A", pantalon: "#3F6FD8" };
const CHI: Look = { pelo: "gorra", colGorra: "#7FD3FF", camisa: "#FFC92E", prenda: "camisa", pantalon: "#2FA08A", bigote: "#8A4A20", cuerpo: "gordo" };
const CHIC: Look = { ...CHI, corbata: "#3F6FD8" };
const CHIV: Look = { ...CHI, bigote: "#E6E6EE" };
const CHIN: Look = { pelo: "gorra", colGorra: "#7FD3FF", camisa: "#FFC92E", pantalon: "#2FA08A", cuerpo: "nino" };
const YAD: Look = { pelo: "chongo", colPelo: "#FF8A2E", camisa: "#FFB3DA", prenda: "overol", colPrenda: "#8A4FE0", pantalon: "#8A4FE0", guantes: "#F2C230", mujer: true };
const BAN: Look = { pelo: "calvo", camisa: "#A8622E", prenda: "traje", corbata: "#E2333F", pantalon: "#7A4420", lentes: true };
const BAN2: Look = { pelo: "canoso", camisa: "#2FA06A", prenda: "traje", corbata: "#FFD23A", pantalon: "#1E7A50", bigote: "#F2F2F2" };
const BAN3: Look = { pelo: "chongo", colPelo: "#FFD23A", camisa: "#E84A8A", prenda: "traje", corbata: "#7A4FE8", falda: "#C03070", mujer: true, aretes: "#FFD23A" };
const TEX: Look = { pelo: "calvo", gorro: "sombrero", colGorra: "#FFFFFF", camisa: "#2A48B0", prenda: "traje", corbata: "#C98A2E", pantalon: "#22389A", cuerpo: "alto", bigote: "#D9A860" };
const JUG: Look = { pelo: "cresta", colPelo: "#FF9A2E", camisa: "#3FB85A", prenda: "sudadera", pantalon: "#3F5FC8", cuerpo: "flaco", diadema: true };
const PAPA: Look = { pelo: "canoso", camisa: "#4FA8F0", prenda: "chaleco", colPrenda: "#E8803A", pantalon: "#7A5AC0", bigote: "#BDBDBD" };
const JEFE: Look = { pelo: "calvo", camisa: "#FF7A5A", prenda: "camisa", corbata: "#3F6FD8", cuerpo: "gordo", barba: "#8A4A20", pantalon: "#5A4FC0" };
const COMP: Look = { pelo: "largo", camisa: "#FF6FA8", prenda: "vestido", mujer: true, aretes: "#FFD23A" };
const MAMA: Look = { pelo: "chongo", colPelo: "#3FC8F0", camisa: "#4FB85A", prenda: "vestido", delantal: "#FFF6E5", mujer: true, cuerpo: "bajito" };
const TEND: Look = { pelo: "cola", colPelo: "#FFD24A", camisa: "#3FC8B8", delantal: "#FFE27A", mujer: true };
const ENS: Look[] = [
  { pelo: "afro", camisa: "#FF8A3A", prenda: "overol", colPrenda: "#2FA8E0", pantalon: "#2FA8E0" },
  { pelo: "trenzas", colPelo: "#FFD23A", camisa: "#5CD070", prenda: "overol", colPrenda: "#E84A8A", pantalon: "#E84A8A", mujer: true },
  { pelo: "calvo", camisa: "#FFD23A", prenda: "chaleco", colPrenda: "#7A4FE8", barba: "#C0622E", pantalon: "#3F5FC8" },
  { pelo: "largo", camisa: "#6FC4F5", delantal: "#FF9A2E", mujer: true },
  { pelo: "gorra", colGorra: "#5CD070", camisa: "#F06BA8", prenda: "sudadera", cuerpo: "alto", pantalon: "#3FA08A" },
];
const AMI: Look[] = [
  { pelo: "afro", camisa: "#FF7A4A", prenda: "futbol", numero: 7 },
  { pelo: "cola", colPelo: "#5CD070", camisa: "#B07AF5", prenda: "sudadera", mujer: true },
  { pelo: "gorra", colGorra: "#FFD23A", camisa: "#2FA8E0", cuerpo: "bajito" },
];
const TELE: Look = { pelo: "cola", colPelo: "#FF5A8A", camisa: "#FFD23A", prenda: "camisa", diadema: true, mujer: true, gafete: true };

const tu = (o: Partial<Actor>): Actor => ({ q: "tu", look: TU, x: 700, y: 940, yaw: 0.4, ...o });
const ch = (o: Partial<Actor>): Actor => ({ q: "chicho", look: CHI, x: 1150, y: 940, yaw: 0.4, ...o });
const ya = (o: Partial<Actor>): Actor => ({ q: "yadira", look: YAD, x: 1150, y: 940, yaw: 0.4, ...o });
const ba = (o: Partial<Actor>): Actor => ({ q: "banquero", look: BAN, x: 1250, y: 940, yaw: 0.4, ...o });
const te = (o: Partial<Actor>): Actor => ({ q: "texano", look: TEX, x: 1300, y: 940, yaw: 0.4, ...o });
const ju = (o: Partial<Actor>): Actor => ({ q: "cliente", look: JUG, x: 900, y: 940, yaw: 0.4, ...o });
const xx = (n: number, look: Look, o: Partial<Actor>): Actor => ({ q: "x" + n, look, x: 600, y: 940, yaw: 0.4, ...o });
/** carcajada de telenovela */
const RIE = (t: number, d = 0): Partial<Actor> => ({ emo: "feliz", boca: 0.55 + 0.4 * Math.sin(t * 15 + d), ladeo: Math.sin(t * 8 + d) * 9, inclina: -7 + 5 * Math.sin(t * 6 + d), bD: { h: 24, c: 100 + 8 * Math.sin(t * 15) }, bI: { h: -30, c: 100 } });
/** manos en el control de videojuego */
const CTRL = (t: number, d = 0): Partial<Actor> => ({ bD: { h: 30 + 5 * Math.sin(t * 13 + d), c: 66 }, bI: { h: 22 + 4 * Math.sin(t * 11 + d), c: 74 }, frenteI: true, ladeo: Math.sin(t * 4 + d) * 7 });
const BAILA = (t: number): Partial<Actor> => ({ bD: { h: 120 + 40 * Math.sin(t * 8), c: 30 }, bI: { h: -120 + 40 * Math.sin(t * 8), c: -30 }, ladeo: Math.sin(t * 8) * 14, inclina: Math.sin(t * 8) * 7, salto: Math.abs(Math.sin(t * 8)) * 30 });

// ===================== PIEZAS =====================
const O = { stroke: TINTA, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const FB = "Segoe UI Black, Arial Black, Arial";
const FM = "Segoe Print, Comic Sans MS, Arial";
const COLS = ["#7A4FF0", "#22C8B8", "#FF5A9A", "#3FA0FF", "#FF9A2E", "#5CD060"];
const md = (a: number, n: number) => ((a % n) + n) % n;
type XY = { x?: number; y?: number; s?: number; t?: number };

/** computadora con forma de nave; base en (x, y), ~245 px de alto */
const NaveP: React.FC<XY & { col?: string; on?: boolean; rot?: number; fuego?: boolean; sinPintar?: number }> = ({ x = 0, y = 0, s = 1, t = 0, col = COLS[0], on = true, rot = 0, fuego, sinPintar = 0 }) => {
  const luz = on ? `rgba(120,255,240,${0.75 + 0.25 * Math.sin(t * 6)})` : "#4A5A8A";
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {fuego && [-32, 0, 32].map((q, i) => <path key={q} d={`M ${q - 14} -4 Q ${q} ${70 + Math.sin(t * 30 + i) * 24} ${q + 14} -4 Z`} fill={i % 2 ? "#FFE14A" : "#FF7A2E"} {...O} strokeWidth={4} />)}
      <path d="M -58 -96 L -112 -4 L -52 -20 Z M 58 -96 L 112 -4 L 52 -20 Z" fill="#FFD23A" {...O} strokeWidth={6} />
      <path d="M -56 0 Q -86 -120 -44 -200 Q -20 -244 0 -246 Q 20 -244 44 -200 Q 86 -120 56 0 Z" fill={col} {...O} strokeWidth={6} />
      {sinPintar > 0 && <path d={`M -54 -4 Q -82 -120 -44 -196 L ${mx(-44, 40, sinPintar)} -196 L ${mx(-54, 50, sinPintar)} -4 Z`} fill="#E6E9F5" />}
      <path d="M 20 -230 Q 76 -140 46 -6 L 22 -6 Q 50 -130 8 -238 Z" fill="#000" opacity={0.16} />
      <path d="M -52 -150 Q -46 -194 -20 -220" stroke="#FFF" strokeWidth={10} opacity={0.55} fill="none" strokeLinecap="round" />
      <circle cx={0} cy={-142} r={36} fill="#1E2A6A" {...O} />
      <g transform={`translate(0 -142) rotate(${on ? t * 260 : 0})`}>{[0, 72, 144, 216, 288].map((a) => <path key={a} d="M 0 0 Q 16 -12 7 -28 Q -6 -20 0 0 Z" fill={luz} transform={`rotate(${a})`} />)}</g>
      {[0, 1, 2].map((i) => <path key={i} d={`M ${-34 + i * 4} ${-78 + i * 22} L ${34 - i * 4} ${-78 + i * 22}`} stroke={TINTA} strokeWidth={13} strokeLinecap="round" />)}
      {[0, 1, 2].map((i) => <path key={i} d={`M ${-34 + i * 4} ${-78 + i * 22} L ${34 - i * 4} ${-78 + i * 22}`} stroke={luz} strokeWidth={6} strokeLinecap="round" />)}
      <circle cx={0} cy={-216} r={8} fill={on ? "#FF5A6A" : "#8A8AA8"} {...O} strokeWidth={3} />
    </g>
  );
};
/** videojuego original de navecitas; esquina en (0, 0) */
const Juego: React.FC<{ w: number; h: number; t: number; lento?: boolean }> = ({ w, h, t, lento }) => {
  const q = lento ? Math.floor(t * 1.6) / 1.6 : t, ny = h * (0.5 + 0.24 * Math.sin(q * 2.2)), u = h / 100;
  return (
    <g>
      <rect width={w} height={h} fill="#2A1A8A" /><rect y={h * 0.78} width={w} height={h * 0.22} fill="#E0469A" />
      {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M ${w * 0.18 * (i + 0.6)} ${h * 0.78} l ${u * 9} ${-u * 14} l ${u * 9} ${u * 14} Z`} fill="#FF8ABF" />)}
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={md(rnd(i) * w - q * (20 + i * 5), w * 0.96) + w * 0.02} cy={rnd(i + 30) * h * 0.72 + u * 3} r={u * (1 + (i % 3) * 0.5)} fill="#FFF3A0" />)}
      {[0, 1, 2].map((i) => <rect key={i} x={w * 0.24 + md(q * 180 + i * 60, w * 0.62)} y={ny - u} width={u * 9} height={u * 2.4} fill="#6FFFE0" />)}
      {[0, 1, 2].map((i) => { const ex = w * 0.92 - md(q * 40 + i * w * 0.25, w * 0.6), ey = h * (0.2 + 0.22 * i) + Math.sin(q * 3 + i) * u * 5; return <g key={i}><ellipse cx={ex} cy={ey} rx={u * 9} ry={u * 4} fill={["#FF5A6A", "#5CD070", "#FFD23A"][i]} stroke={TINTA} strokeWidth={u} /><path d={`M ${ex - u * 4} ${ey - u * 3} q ${u * 4} ${-u * 7} ${u * 8} 0`} fill="#BFF3FF" stroke={TINTA} strokeWidth={u} /></g>; })}
      <path d={`M ${w * 0.1} ${ny - u * 6} L ${w * 0.22} ${ny} L ${w * 0.1} ${ny + u * 6} L ${w * 0.12} ${ny} Z`} fill="#FFF" stroke={TINTA} strokeWidth={u} />
      <rect x={u * 4} y={u * 4} width={u * 34} height={u * 5} rx={u * 2} fill="#FFF" opacity={0.4} /><rect x={u * 4} y={u * 4} width={u * (18 + 14 * Math.abs(Math.sin(q * 0.4)))} height={u * 5} rx={u * 2} fill="#5CF07A" />
    </g>
  );
};
/** tele o monitor de caja; base en (x, y) */
const TeleC: React.FC<XY & { w?: number; h?: number; col?: string; children?: React.ReactNode; plana?: boolean }> = ({ x = 0, y = 0, w = 300, h = 215, col = "#C9702E", children, plana }) => (
  <g transform={`translate(${x} ${y})`}>
    {plana ? <path d={`M -14 -30 L 14 -30 L 14 -8 L 70 -8 L 70 0 L -70 0 L -70 -8 L -14 -8 Z`} fill="#4A4FA0" {...O} /> : <path d={`M ${-w / 2 + 20} -14 L ${-w / 2 + 6} 0 M ${w / 2 - 20} -14 L ${w / 2 - 6} 0`} {...O} strokeWidth={12} />}
    <rect x={-w / 2 - 24} y={-h - (plana ? 66 : 54)} width={w + 48} height={h + 44} rx={plana ? 12 : 24} fill={col} {...O} strokeWidth={6} />
    <rect x={-w / 2 - 20} y={plana ? -44 : -30} width={w + 40} height={14} fill="#000" opacity={0.18} />
    <g transform={`translate(${-w / 2} ${-h - (plana ? 48 : 36)})`}>{children}<rect width={w} height={h} rx={8} fill="none" {...O} /><path d={`M ${w * 0.05} ${h * 0.07} L ${w * 0.25} ${h * 0.07} L ${w * 0.05} ${h * 0.5} Z`} fill="#FFF" opacity={0.2} /></g>
  </g>
);
/** computadora seria de oficina (la del gigante) */
const PCseria: React.FC<XY & { cara?: boolean; children?: React.ReactNode }> = ({ x = 0, y = 0, s = 1, cara, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-100} y={-46} width={200} height={46} rx={5} fill="#F2E3C0" {...O} /><path d="M -84 -28 L -10 -28 M -84 -16 L -10 -16" stroke="#B89A68" strokeWidth={5} /><circle cx={76} cy={-23} r={8} fill="#5CD070" {...O} strokeWidth={3} />
    <rect x={-84} y={-196} width={168} height={146} rx={12} fill="#F2E3C0" {...O} /><rect x={-66} y={-180} width={132} height={102} rx={6} fill="#8FC8F0" {...O} strokeWidth={4} />
    {children ?? <g>{[0, 1, 2, 3].map((i) => <rect key={i} x={-54} y={-168 + i * 21} width={i % 2 ? 66 : 100} height={9} rx={3} fill="#FFF" />)}</g>}
    {cara && <path d="M -18 -62 L 18 -62" {...O} />}
    <rect x={-82} y={-64} width={164} height={12} fill="#000" opacity={0.12} />
  </g>
);
const Bocina: React.FC<{ col?: string; rot?: number }> = ({ col = "#FF5A6A", rot = -14 }) => <g transform={`rotate(${rot})`}><path d="M 0 40 q -26 26 0 46 q 26 20 0 46 q -26 26 -10 60" fill="none" stroke={col} strokeWidth={8} /><rect x={-14} y={-52} width={28} height={92} rx={12} fill={col} {...O} /><rect x={-24} y={-62} width={34} height={28} rx={9} fill={col} {...O} /><rect x={-24} y={24} width={34} height={28} rx={9} fill={col} {...O} /></g>;
const TelF: React.FC<XY & { suena?: boolean; sin?: boolean; col?: string }> = ({ x = 0, y = 0, s = 1, t = 0, suena, sin, col = "#FF5A6A" }) => {
  const on = suena && Math.sin(t * 4) > -0.3;
  return (
    <g transform={`translate(${x} ${y}) rotate(${on ? Math.sin(t * 46) * 5 : 0}) scale(${s})`}>
      <path d="M -62 0 L -44 -60 L 44 -60 L 62 0 Z" fill={col} {...O} />{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={-16 + (i % 3) * 16} cy={-46 + Math.floor(i / 3) * 14} r={5} fill="#FFF" stroke={TINTA} strokeWidth={2} />)}
      <path d="M -58 -12 L 58 -12 L 61 -3 L -61 -3 Z" fill="#000" opacity={0.18} />
      {!sin && <path d="M -66 -66 Q 0 -104 66 -66 L 62 -46 L 38 -50 L 34 -68 L -34 -68 L -38 -50 L -62 -46 Z" fill={col} {...O} />}
      {on && [-1, 1].map((q) => <path key={q} d={`M ${q * 84} -92 q ${q * 18} 24 0 48 M ${q * 106} -106 q ${q * 26} 38 0 76`} fill="none" stroke="#FFE14A" strokeWidth={9} strokeLinecap="round" />)}
    </g>
  );
};
const Desarm: React.FC<{ rot?: number }> = ({ rot = 150 }) => <g transform={`rotate(${rot})`}><path d="M 0 -30 L 0 -86" stroke={TINTA} strokeWidth={12} strokeLinecap="round" /><path d="M 0 -30 L 0 -84" stroke="#D8E2F2" strokeWidth={6} /><rect x={-11} y={-32} width={22} height={50} rx={9} fill="#FF7A2E" {...O} strokeWidth={4} /></g>;
const Tornillo: React.FC<XY & { brilla?: boolean }> = ({ x = 0, y = 0, s = 1, t = 0, brilla }) => <g transform={`translate(${x} ${y}) scale(${s})`}>{brilla && <circle r={44 + Math.sin(t * 6) * 6} cy={-20} fill="#FFF3A0" opacity={0.6} />}<path d="M -7 -34 L 7 -34 L 0 6 Z" fill="#C9D4E8" {...O} strokeWidth={3} /><path d="M -7 -24 L 6 -20 M -5 -14 L 4 -10" stroke={TINTA} strokeWidth={3} /><path d="M -16 -36 Q 0 -56 16 -36 Z" fill="#E8EEFA" {...O} strokeWidth={4} /></g>;
const Control: React.FC<{ dx?: number; col?: string; cable?: boolean }> = ({ dx = -57, col = "#E8404A", cable = true }) => <g transform={`translate(${dx} 0)`}>{cable && <path d="M 0 -18 q 10 60 60 70 q 60 20 100 110" fill="none" stroke={TINTA} strokeWidth={6} />}<path d="M -52 -20 Q 0 -32 52 -20 Q 70 24 48 28 Q 30 24 22 8 L -22 8 Q -30 24 -48 28 Q -70 24 -52 -20 Z" fill={col} {...O} /><path d="M -40 -6 L -20 -6 M -30 -16 L -30 4" stroke="#FFF" strokeWidth={7} /><circle cx={26} cy={-10} r={6} fill="#FFD23A" /><circle cx={40} cy={-2} r={6} fill="#5CD070" /></g>;
const Carpeta: React.FC<{ col?: string }> = ({ col = "#FFB02E" }) => <g transform="rotate(-8)"><path d="M -54 -96 L -8 -96 L 4 -84 L 54 -84 L 54 10 L -54 10 Z" fill={col} {...O} /><rect x={-40} y={-66} width={76} height={50} rx={4} fill="#FFF" {...O} strokeWidth={3} /><path d="M 0 -60 L 14 -26 L -14 -26 Z" fill="#7A4FF0" /></g>;
const Contrato: React.FC = () => <g transform="rotate(-6)"><rect x={-52} y={-110} width={104} height={128} rx={4} fill="#C9A0F5" {...O} /><rect x={-52} y={-118} width={104} height={124} rx={4} fill="#FFF" {...O} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M -38 ${-98 + i * 18} L ${i % 2 ? 20 : 38} ${-98 + i * 18}`} stroke="#8A9AC8" strokeWidth={5} />)}</g>;
const Pluma: React.FC<{ rot?: number }> = ({ rot = 25 }) => <g transform={`rotate(${rot})`}><rect x={-9} y={-84} width={18} height={84} rx={8} fill="#2A48B0" {...O} strokeWidth={4} /><path d="M -8 0 L 8 0 L 0 24 Z" fill="#FFD23A" {...O} strokeWidth={4} /><path d="M 9 -76 L 9 -34" stroke="#FFD23A" strokeWidth={6} /></g>;
const Dulces: React.FC = () => <g>{[["#FF5A9A", -26, -14], ["#5CD070", 0, -30], ["#3FC8F0", 26, -14], ["#FFD23A", 2, -4]].map(([c, a, b], i) => <g key={i} transform={`translate(${a} ${b}) rotate(${i * 30})`}><path d="M -26 -9 L -12 0 L -26 9 Z M 26 -9 L 12 0 L 26 9 Z" fill={c as string} {...O} strokeWidth={3} /><circle r={13} fill={c as string} {...O} strokeWidth={3} /></g>)}</g>;
const Refresco: React.FC = () => <g><path d="M -20 0 L -24 -56 Q -10 -76 -10 -100 L 10 -100 Q 10 -76 24 -56 L 20 0 Z" fill="#FF9A2E" {...O} /><rect x={-23} y={-48} width={46} height={26} fill="#FFF3C0" {...O} strokeWidth={3} /><path d="M -15 -44 L -13 -6" stroke="#FFF" strokeWidth={5} opacity={0.6} /></g>;
const Pizza: React.FC<XY & { quita?: number }> = ({ x = 0, y = 0, s = 1, quita = 0 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -120 0 L -96 -36 L 96 -36 L 120 0 Z" fill="#F5D9A8" {...O} /><ellipse cx={0} cy={-20} rx={72} ry={18} fill="#E09A3E" {...O} /><ellipse cx={0} cy={-22} rx={60} ry={13} fill="#FFD84A" />{[[-30, -22], [4, -27], [34, -19], [0, -14]].slice(0, 4 - quita).map(([a, b], i) => <ellipse key={i} cx={a} cy={b} rx={10} ry={4.5} fill="#E8404A" />)}</g>;
const Rebanada: React.FC = () => <g transform="rotate(-20)"><path d="M -30 -50 L 30 -50 L 0 20 Z" fill="#FFD84A" {...O} /><path d="M -34 -52 Q 0 -72 34 -52" stroke="#C97A2E" strokeWidth={14} strokeLinecap="round" fill="none" /><circle cx={-6} cy={-32} r={7} fill="#E8404A" /><circle cx={8} cy={-16} r={6} fill="#E8404A" /></g>;
const Moneda: React.FC<XY> = ({ x = 0, y = 0, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse rx={18} ry={16} fill="#FFD23A" {...O} strokeWidth={4} /><ellipse rx={9} ry={8} fill="#F2A82E" /></g>;
/** caja de cartón con su nave dibujada; base en (x, y) */
const CajaC: React.FC<XY & { w?: number; h?: number; i?: number; abierta?: boolean; rot?: number }> = ({ x = 0, y = 0, w = 170, h = 130, i = 0, abierta, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {abierta && <path d={`M ${-w / 2} ${-h} L ${-w / 2 - 44} ${-h - 40} L ${-w / 2 + 14} ${-h - 34} Z M ${w / 2} ${-h} L ${w / 2 + 44} ${-h - 40} L ${w / 2 - 14} ${-h - 34} Z`} fill="#D9984A" {...O} />}
    <rect x={-w / 2} y={-h} width={w} height={h} rx={4} fill={["#F0B45E", "#F7C478", "#E8A048"][i % 3]} {...O} /><rect x={-w / 2 + 3} y={-h * 0.2} width={w - 6} height={h * 0.18} fill="#8A4A10" opacity={0.2} />
    {!abierta && <rect x={-12} y={-h} width={24} height={h * 0.24} fill="#FFF0C0" opacity={0.9} />}
    <circle cx={0} cy={-h * 0.46} r={h * 0.25} fill={COLS[i % 6]} {...O} strokeWidth={4} /><path d={`M 0 ${-h * 0.64} L ${h * 0.12} ${-h * 0.34} L 0 ${-h * 0.4} L ${-h * 0.12} ${-h * 0.34} Z`} fill="#FFF" />
  </g>
);
const CajaM: React.FC<{ i?: number }> = ({ i = 0 }) => <CajaC x={-57} y={58} w={180} h={134} i={i} />;
const MesaF: React.FC<{ x: number; w: number; y?: number; col?: string }> = ({ x, w, y = 748, col = "#E09A3E" }) => (
  <g><rect x={x + 24} y={y + 20} width={30} height={960 - y} fill="#A85E22" {...O} /><rect x={x + w - 54} y={y + 20} width={30} height={960 - y} fill="#A85E22" {...O} />
    <rect x={x} y={y} width={w} height={30} rx={8} fill={col} {...O} strokeWidth={6} /><rect x={x + 6} y={y + 5} width={w - 12} height={7} rx={3} fill="#FFF" opacity={0.35} /><rect x={x + 6} y={y + 18} width={w - 12} height={9} fill="#000" opacity={0.15} /></g>
);
/** mostrador o mesa cerrada hasta el piso */
const Mostr: React.FC<{ x: number; w: number; y?: number; col?: string; tapa?: string; vivo?: string }> = ({ x, w, y = 748, col = "#8A4FE0", tapa = "#FFD98A", vivo = "#FFD23A" }) => (
  <g><rect x={x + 14} y={y + 20} width={w - 28} height={965 - y} fill={col} {...O} strokeWidth={6} />{Array.from({ length: Math.max(1, Math.floor(w / 220)) }).map((_, i, a) => <rect key={i} x={x + 34 + i * ((w - 48) / a.length)} y={y + 52} width={(w - 48) / a.length - 22} height={120} rx={8} fill="none" stroke={vivo} strokeWidth={6} />)}
    <rect x={x + 16} y={935} width={w - 32} height={26} fill="#000" opacity={0.2} /><rect x={x} y={y} width={w} height={32} rx={8} fill={tapa} {...O} strokeWidth={6} /><rect x={x + 8} y={y + 5} width={w - 16} height={7} rx={3} fill="#FFF" opacity={0.45} /></g>
);
const Planta: React.FC<XY & { col?: string }> = ({ x = 0, y = 0, s = 1, t = 0, col = "#FF7A4A" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>{[-50, -25, 0, 25, 50].map((a, i) => <g key={i} transform={`rotate(${a + Math.sin(t * 1.5 + i) * 3} 0 -50)`}><path d="M 0 -50 Q -24 -110 0 -150 Q 24 -110 0 -50 Z" fill={i % 2 ? "#3FB85A" : "#5CD070"} {...O} strokeWidth={4} /></g>)}<path d="M -38 -56 L 38 -56 L 28 0 L -28 0 Z" fill={col} {...O} /><rect x={-44} y={-68} width={88} height={18} rx={5} fill={col} {...O} /></g>
);
const Cuadro: React.FC<{ x: number; y: number; w?: number; h?: number; col?: string; marco?: string; children?: React.ReactNode }> = ({ x, y, w = 150, h = 130, col = "#FFF6E5", marco = "#E8A02E", children }) => (
  <g transform={`translate(${x} ${y})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={marco} {...O} /><rect x={-w / 2 + 12} y={-h / 2 + 12} width={w - 24} height={h - 24} fill={col} {...O} strokeWidth={3} />{children}</g>
);
const Repisa: React.FC<{ x: number; y: number; w: number; children?: React.ReactNode }> = ({ x, y, w, children }) => <g>{children}<path d={`M ${x + 30} ${y + 16} l 0 34 l 26 -34 M ${x + w - 30} ${y + 16} l 0 34 l -26 -34`} fill="none" {...O} strokeWidth={7} /><rect x={x} y={y} width={w} height={20} rx={5} fill="#E09A3E" {...O} /></g>;
const Estr: React.FC<XY & { col?: string }> = ({ x = 0, y = 0, s = 1, col = "#FFD23A" }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M 0 -50 L 14 -18 L 48 -15 L 22 8 L 30 42 L 0 24 L -30 42 L -22 8 L -48 -15 L -14 -18 Z" fill={col} {...O} />;
const Planeta: React.FC<XY & { col?: string; aro?: string }> = ({ x = 0, y = 0, s = 1, col = "#FF8A4A", aro = "#FFE27A" }) => <g transform={`translate(${x} ${y}) scale(${s})`}><circle r={52} fill={col} {...O} /><path d="M -30 -22 Q 0 -6 34 -18 M -42 10 Q 0 26 40 14" stroke="#FFF" strokeWidth={7} opacity={0.4} fill="none" /><path d="M -50 14 Q -110 40 -84 48 Q 0 50 84 -8 Q 110 -36 48 -20" fill="none" stroke={TINTA} strokeWidth={16} strokeLinecap="round" /><path d="M -50 14 Q -110 40 -84 48 Q 0 50 84 -8 Q 110 -36 48 -20" fill="none" stroke={aro} strokeWidth={8} strokeLinecap="round" /></g>;
const Ovni: React.FC<XY & { luz?: boolean }> = ({ x = 0, y = 0, s = 1, t = 0, luz }) => <g transform={`translate(${x} ${y + Math.sin(t * 2.4) * 10}) rotate(${Math.sin(t * 1.7) * 6}) scale(${s})`}>{luz && <path d="M -40 18 L -130 330 L 130 330 L 40 18 Z" fill="#FFF3A0" opacity={0.4} />}<path d="M -46 -10 Q -40 -72 0 -72 Q 40 -72 46 -10 Z" fill="#A8F0FF" {...O} /><path d="M -26 -28 Q -22 -56 -4 -58" stroke="#FFF" strokeWidth={7} fill="none" strokeLinecap="round" /><path d="M -110 2 Q 0 -46 110 2 Q 0 48 -110 2 Z" fill="#B07AF5" {...O} />{[-66, -24, 24, 66].map((q, i) => <circle key={q} cx={q} cy={4} r={9} fill={Math.sin(t * 8 + i * 1.6) > 0 ? "#FFE14A" : "#FF5A9A"} {...O} strokeWidth={3} />)}</g>;
const Humo: React.FC<XY & { n?: number; col?: string }> = ({ x = 0, y = 0, t = 0, s = 1, n = 5, col = "#FFFFFF" }) => <g>{Array.from({ length: n }, (_, i) => { const k = md(t * 0.6 + i / n, 1); return <circle key={i} cx={x + Math.sin(t * 2 + i * 2) * 22 * s} cy={y - k * 210 * s} r={(16 + k * 42) * s} fill={col} stroke={TINTA} strokeWidth={3} strokeOpacity={0.4} opacity={0.8 * (1 - k)} />; })}</g>;
const Chispas: React.FC<XY & { col?: string }> = ({ x = 0, y = 0, t = 0, s = 1, col = "#FFE14A" }) => <g transform={`translate(${x} ${y}) scale(${s})`}>{Array.from({ length: 8 }, (_, i) => { const k = md(t * 2.6 + rnd(i), 1); return <path key={i} d={`M ${20 + k * 50} 0 l ${18 * (1 - k) + 4} 0`} stroke={col} strokeWidth={7} strokeLinecap="round" transform={`rotate(${i * 45 + Math.floor(t * 3) * 20})`} opacity={1 - k * 0.6} />; })}</g>;
const Rayos: React.FC<{ x: number; y: number; t: number; a: string; b: string }> = ({ x, y, t, a, b }) => <g><rect x={-20} y={-20} width={1960} height={1120} fill={a} /><g transform={`translate(${x} ${y}) rotate(${t * 5})`}>{Array.from({ length: 12 }, (_, i) => <path key={i} d="M 0 0 L 2300 -300 L 2300 300 Z" fill={b} transform={`rotate(${i * 30})`} />)}</g></g>;
const Confeti: React.FC<{ t: number; n?: number }> = ({ t, n = 50 }) => <g>{Array.from({ length: n }, (_, i) => { const y = md(t * (180 + rnd(i) * 160) + rnd(i + 40) * 1200, 1200) - 60, x = rnd(i + 90) * 1920 + Math.sin(t * 3 + i) * 24; return <rect key={i} x={x} y={y} width={18} height={12} rx={3} fill={COLS[i % 6]} stroke={TINTA} strokeWidth={2} transform={`rotate(${t * 200 + i * 40} ${x + 9} ${y + 6})`} />; })}</g>;
const Zoom: React.FC<{ k: number; children?: React.ReactNode; v?: number }> = ({ k, children, v = 0.018 }) => <g transform={`translate(960 540) scale(${1.01 + v * k}) translate(-960 -540)`}>{children}</g>;
/** mano grande para tomas de detalle: el brazo sale de (0,0) hacia abajo */
const Mano: React.FC<{ x: number; y: number; a?: number; s?: number; manga?: string; dedo?: boolean; children?: React.ReactNode }> = ({ x, y, a = 0, s = 1, manga = "#30304E", dedo, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><path d="M 0 60 L 0 900" stroke={TINTA} strokeWidth={76} strokeLinecap="round" /><path d="M 0 210 L 0 900" stroke={TINTA} strokeWidth={156} /><path d="M 0 216 L 0 900" stroke={manga} strokeWidth={140} />{children}
    {dedo && <path d="M -10 0 L -14 -112" stroke={TINTA} strokeWidth={40} strokeLinecap="round" />}<circle r={74} fill="#151515" /><path d="M -44 -36 Q -20 -58 14 -54" stroke="#FFF" strokeWidth={7} opacity={0.35} fill="none" strokeLinecap="round" /></g>
);
const Impresora: React.FC<XY & { humo?: boolean }> = ({ x = 0, y = 0, t = 0, humo }) => (
  <g transform={`translate(${x + (humo ? Math.sin(t * 40) * 2 : 0)} ${y})`}><path d={`M -70 -140 L 70 -140 L 62 ${-220 + Math.sin(t * 3) * 6} L -62 ${-220 + Math.sin(t * 3) * 6} Z`} fill="#FFF" {...O} /><rect x={-130} y={-150} width={260} height={130} rx={16} fill="#F5E6C8" {...O} strokeWidth={6} /><rect x={-126} y={-44} width={252} height={20} fill="#000" opacity={0.13} /><rect x={-86} y={-76} width={172} height={18} rx={6} fill="#3A2A5A" /><path d="M -70 -66 L 70 -66 L 84 0 L -84 0 Z" fill="#FFF" {...O} strokeWidth={4} /><path d="M -52 -46 L 40 -46 M -56 -28 L 52 -28" stroke="#8FA8E0" strokeWidth={6} />
    <circle cx={100} cy={-122} r={13} fill={Math.sin(t * 9) > 0 ? "#FF3A4A" : "#FFB0A0"} {...O} strokeWidth={4} /><rect x={40} y={-130} width={36} height={16} rx={6} fill="#5CD070" {...O} strokeWidth={3} />{humo && <Humo x={-60} y={-160} t={t} n={6} col="#D9D0F5" />}</g>
);
const Palma: React.FC<XY> = ({ x = 0, y = 0, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -18 0 Q 16 -190 -8 -390 L 16 -390 Q 44 -190 22 0 Z" fill="#C98A48" {...O} />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${-8 + (i % 3) * 3} ${-50 - i * 56} q 16 12 30 0`} fill="none" stroke="#8A5422" strokeWidth={5} />)}
    <g transform={`translate(4 -392) rotate(${Math.sin(t * 1.2 + x) * 3})`}>{[[1, -58], [1, -22], [1, 16], [-1, -58], [-1, -22], [-1, 16]].map(([d, a], i) => <path key={i} transform={`scale(${d} 1) rotate(${a})`} d="M 0 0 Q 90 -70 190 16 L 156 8 L 150 26 L 118 2 L 108 20 L 78 -8 L 64 10 L 40 -8 Z" fill={i % 2 ? "#2FB060" : "#4FD07A"} {...O} strokeWidth={4} />)}<circle cx={-8} cy={10} r={13} fill="#A8622E" {...O} strokeWidth={3} /><circle cx={14} cy={14} r={13} fill="#A8622E" {...O} strokeWidth={3} /></g></g>
);

// ===================== LUGARES =====================
const Fondo: React.FC<{ col: string; raya: string; piso: string; linea: string; zoc?: string; ajedrez?: boolean }> = ({ col, raya, piso, linea, zoc = "#FFFFFF", ajedrez }) => (
  <g><rect x={-300} y={-200} width={2500} height={1120} fill={col} />{Array.from({ length: 18 }, (_, i) => <rect key={i} x={-280 + i * 140} y={-200} width={64} height={1100} fill={raya} opacity={0.45} />)}
    <rect x={-300} y={900} width={2500} height={400} fill={piso} />{ajedrez ? Array.from({ length: 36 }, (_, i) => <path key={i} d={`M ${-260 + (i % 12) * 200 + (Math.floor(i / 12) % 2) * 100} ${900 + Math.floor(i / 12) * 60} l 100 0 l -8 60 l -100 0 Z`} fill={linea} />) : Array.from({ length: 5 }, (_, i) => <path key={i} d={`M -300 ${940 + i * 38} L 2200 ${940 + i * 38}`} stroke={linea} strokeWidth={5} />)}
    <rect x={-300} y={872} width={2500} height={30} fill={zoc} {...O} /><rect x={-300} y={892} width={2500} height={8} fill="#000" opacity={0.15} /></g>
);
const Vent: React.FC<{ x: number; y: number; w: number; h: number; a: string; b: string; t: number; tipo?: "ciudad" | "noche" | "mar"; marco?: string }> = ({ x, y, w, h, a, b, t, tipo = "ciudad", marco = "#FFFFFF" }) => (
  <g transform={`translate(${x} ${y})`}><rect width={w} height={h} fill={a} /><rect y={h * 0.55} width={w} height={h * 0.45} fill={b} />
    {tipo === "noche" ? <g><circle cx={w * 0.74} cy={h * 0.24} r={h * 0.1} fill="#FFF3B0" {...O} strokeWidth={3} />{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={w * (0.1 + rnd(i) * 0.8)} cy={h * rnd(i + 8) * 0.45 + 8} r={3 + Math.sin(t * 3 + i)} fill="#FFF" />)}</g> : <g transform={`translate(${w * 0.3 + Math.sin(t * 0.3) * w * 0.08} ${h * 0.22})`} fill="#FFF"><ellipse rx={w * 0.14} ry={h * 0.05} /><circle cx={-w * 0.04} cy={-h * 0.03} r={h * 0.05} /><circle cx={w * 0.04} cy={-h * 0.04} r={h * 0.06} /></g>}
    {tipo !== "mar" && Array.from({ length: 6 }, (_, i) => { const bh = h * (0.28 + rnd(i + x) * 0.3); return <g key={i}><rect x={(w / 6) * i + 2} y={h - bh} width={w / 6 - 4} height={bh} fill={["#7A6FF0", "#FF8AA8", "#4FB8E8", "#FFB04A", "#5CC8A0", "#C07AE8"][i]} stroke={TINTA} strokeWidth={3} />{[0, 1, 2].map((j) => <rect key={j} x={(w / 6) * (i + 0.28)} y={h - bh + 12 + j * 22} width={w / 14} height={10} fill={tipo === "noche" ? "#FFE98A" : "#E6F8FF"} />)}</g>; })}
    <rect width={w} height={h} fill="none" stroke={TINTA} strokeWidth={20} /><rect width={w} height={h} fill="none" stroke={marco} strokeWidth={11} /><path d={`M ${w / 2} 0 L ${w / 2} ${h}`} stroke={TINTA} strokeWidth={12} /><path d={`M ${w / 2} 0 L ${w / 2} ${h}`} stroke={marco} strokeWidth={6} /><path d={`M ${w * 0.06} ${h * 0.06} L ${w * 0.2} ${h * 0.06} L ${w * 0.06} ${h * 0.4} Z`} fill="#FFF" opacity={0.35} /></g>
);
/** sala de juntas del gigante de Texas */
const SalaTx: React.FC<{ t: number }> = ({ t }) => (
  <g><Fondo col="#FFC24A" raya="#FFD67A" piso="#E0704A" linea="#C85A38" zoc="#8A4FE0" />
    <Vent x={60} y={150} w={470} h={440} a="#4FC0FF" b="#FFB86A" t={t} /><Vent x={1390} y={150} w={470} h={440} a="#4FC0FF" b="#FFB86A" t={t} />
    {[590, 1290].map((x) => <g key={x}><rect x={x} y={-100} width={46} height={980} fill="#FF7A5A" {...O} /><rect x={x + 32} y={-100} width={12} height={975} fill="#000" opacity={0.14} /></g>)}
    <Cuadro x={960} y={330} w={420} h={320} col="#7FE0F0" marco="#C0622E"><rect x={-198} y={40} width={396} height={106} fill="#FFB04A" /><circle cx={110} cy={-70} r={34} fill="#FFF3A0" {...O} strokeWidth={4} /><path d="M -120 -40 Q -70 -86 -30 -40 L 30 -40 Q 70 -86 120 -40 Q 76 -50 44 -14 L 34 60 Q 0 96 -34 60 L -44 -14 Q -76 -50 -120 -40 Z" fill="#A8562E" {...O} /><circle cx={-18} cy={4} r={6} fill="#FFF" /><circle cx={18} cy={4} r={6} fill="#FFF" /><ellipse cx={0} cy={58} rx={22} ry={13} fill="#FFC8A0" {...O} strokeWidth={3} /></Cuadro>
    <Estr x={960} y={90} s={0.9} col="#E8404A" />
    <g transform="translate(700 890)"><path d="M -22 0 L -22 -180 Q 0 -210 22 -180 L 22 0 Z M -22 -70 L -56 -70 L -56 -130 L -36 -130 L -36 -92 L -22 -92 M 22 -50 L 56 -50 L 56 -110 L 36 -110 L 36 -72 L 22 -72" fill="#3FB85A" {...O} /><path d="M -44 0 L 44 0 L 34 50 L -34 50 Z" fill="#3FC8F0" {...O} /></g></g>
);
const MesaTx: React.FC<{ children?: React.ReactNode }> = ({ children }) => <g><path d="M 210 752 L 1710 752 L 1800 838 L 120 838 Z" fill="#C0622E" {...O} strokeWidth={7} /><path d="M 260 768 L 1660 768" stroke="#FFF" strokeWidth={9} opacity={0.25} /><rect x={120} y={838} width={1680} height={48} fill="#8A3E1A" {...O} strokeWidth={6} /><path d="M 300 886 L 330 1100 L 420 1100 L 420 886 Z M 1620 886 L 1590 1100 L 1500 1100 L 1500 886 Z" fill="#8A3E1A" {...O} />{children}</g>;
/** cheque en la mesa, visto en perspectiva */
const ChequeM: React.FC<XY> = ({ x = 0, y = 800 }) => <g transform={`translate(${x} ${y})`}><path d="M -96 -24 L 90 -24 L 108 26 L -112 26 Z" fill="#D8FFD0" {...O} /><path d="M -76 -10 L 10 -10 M -84 6 L 30 6" stroke="#4FB07A" strokeWidth={6} /><path d="M 46 -12 L 84 -12 L 92 14 L 50 14 Z" fill="#FFF" {...O} strokeWidth={3} /></g>;
const ChequeF: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const d = rr(k, 0.1, 0.9), px = mx(1500, 920, d) + (k > 0.9 && k < 1.2 ? Math.sin(k * 70) * 7 : 0);
  return (
    <Zoom k={k}><rect x={-20} y={-20} width={1960} height={1120} fill="#D9743A" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M -20 ${60 + i * 126} Q 700 ${30 + i * 130} 1940 ${70 + i * 124}`} stroke="#B8561E" strokeWidth={7} fill="none" />)}
      <g transform={`translate(${px} 500) rotate(-5)`}><rect x={-470} y={-210} width={940} height={420} rx={14} fill="#000" opacity={0.2} transform="translate(14 22)" /><rect x={-470} y={-210} width={940} height={420} rx={14} fill="#D8FFD0" {...O} strokeWidth={9} /><rect x={-440} y={-180} width={880} height={360} rx={8} fill="none" stroke="#4FB07A" strokeWidth={7} strokeDasharray="22 12" /><Estr x={-350} y={-100} s={1.1} col="#FF9A2E" />
        {[-120, -50].map((y) => <path key={y} d={`M -250 ${y} L 90 ${y}`} stroke="#4FB07A" strokeWidth={8} />)}<rect x={150} y={-140} width={260} height={100} rx={8} fill="#FFF" {...O} /><path d="M 180 -90 L 380 -90" stroke="#C8D8F0" strokeWidth={8} strokeDasharray="26 16" /><path d="M 60 130 L 410 130" stroke="#2A3A6A" strokeWidth={6} /><path d="M -400 40 L -20 40 M -400 90 L -120 90" stroke="#9AD8B0" strokeWidth={8} /></g>
      <Mano x={px + 560} y={650} a={-62} manga="#2A48B0" s={1.05} />
      <Mano x={mx(-300, 470, rr(k, 0.6, 0.95))} y={690} a={58} dedo s={1.05} />
      {k > 0.95 && k < 1.6 && <Chispas x={560} y={560} t={t} s={1.6} col="#FFF" />}</Zoom>
  );
};
/** calle de Miami con edificios de colores y palmeras */
const Miami: React.FC<{ t: number; hora?: "dia" | "tarde" | "noche"; tienda?: boolean }> = ({ t, hora = "dia", tienda }) => {
  const c = { dia: ["#3FB8FF", "#A8ECFF"], tarde: ["#FF7AA8", "#FFD07A"], noche: ["#3A2E9A", "#8A5AE0"] }[hora], n = hora === "noche";
  return (
    <g><rect x={-300} y={-200} width={2500} height={600} fill={c[0]} /><rect x={-300} y={330} width={2500} height={600} fill={c[1]} />
      <circle cx={1500} cy={210} r={n ? 60 : 92} fill={n ? "#FFF3B0" : "#FFE14A"} {...O} />{n && Array.from({ length: 24 }, (_, i) => <circle key={i} cx={rnd(i) * 1920} cy={rnd(i + 40) * 300} r={3 + Math.sin(t * 3 + i) * 1.5} fill="#FFF" />)}
      {!n && [200, 900, 1300].map((x, i) => <g key={i} transform={`translate(${md(x + t * 9, 2300) - 200} ${110 + i * 40})`} fill="#FFF" opacity={0.9}><ellipse rx={90} ry={28} /><circle cx={-30} cy={-16} r={32} /><circle cx={26} cy={-20} r={38} /></g>)}
      {[["#FF9AC0", "#FF5A8A"], ["#8AF0D0", "#22B8A0"], ["#FFE07A", "#FF9A2E"], ["#A8C8FF", "#5A7AF0"], ["#FFB08A", "#F0603A"]].map(([a, b], i) => { const h = 440 + (i % 2) * 90; return (
        <g key={i} transform={`translate(${-60 + i * 410} ${850 - h})`}><rect width={390} height={h} fill={a} {...O} strokeWidth={6} /><rect x={350} y={4} width={36} height={h - 8} fill="#000" opacity={0.1} /><rect x={150} y={-46} width={90} height={60} fill={b} {...O} /><rect x={-10} y={-10} width={410} height={26} rx={6} fill="#FFF" {...O} />
          {[0, 1].map((q) => <g key={q}><rect x={40 + q * 180} y={60} width={130} height={90} rx={q ? 40 : 8} fill={n ? "#FFE98A" : "#BDF0FF"} {...O} /><path d={`M ${30 + q * 180} 168 l 150 0`} stroke={b} strokeWidth={14} strokeLinecap="round" /></g>)}
          <path d={`M 20 ${h - 230} L 370 ${h - 230} L 392 ${h - 180} L -2 ${h - 180} Z`} fill={b} {...O} /><rect x={50} y={h - 176} width={110} height={176} fill="#7A4FD8" {...O} /><rect x={200} y={h - 160} width={150} height={100} fill={n ? "#FFE98A" : "#D8F8FF"} {...O} /><circle cx={142} cy={h - 86} r={7} fill="#FFD23A" /></g>); })}
      <rect x={-300} y={846} width={2500} height={120} fill="#FFE2B0" {...O} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${-200 + i * 200} 848 l -26 116`} stroke="#E8B878" strokeWidth={5} />)}<rect x={-300} y={966} width={2500} height={300} fill="#7A6AC8" {...O} />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={-200 + i * 280} y={1024} width={150} height={16} rx={5} fill="#FFE14A" />)}
      {!tienda && <Palma x={330} y={872} s={1.15} t={t} />}<Palma x={1760} y={872} s={1.2} t={t} />{n && <rect x={-300} y={-200} width={2500} height={1500} fill="#2A1E8A" opacity={0.14} />}</g>
  );
};
/** sala donde crecieron (viejo = años después, mismo sillón) */
const SalaC: React.FC<{ t: number; viejo?: boolean }> = ({ t, viejo }) => (
  <g><Fondo col={viejo ? "#7FE0D0" : "#FFB86A"} raya={viejo ? "#A0F0E0" : "#FFCF8A"} piso="#D9843A" linea="#B8621E" />
    <Vent x={90} y={180} w={330} h={330} a="#5CC8FF" b="#FFE08A" t={t} tipo="mar" /><path d="M 70 160 L 440 160" {...O} strokeWidth={12} /><path d={`M 80 166 L 190 166 Q ${160 + Math.sin(t) * 8} 380 110 540 L 72 540 Z M 432 166 L 330 166 Q ${360 + Math.sin(t) * 8} 380 400 540 L 440 540 Z`} fill="#FF6FA0" {...O} />
    <Cuadro x={600} y={330} w={200} h={170} col="#8AE8A0"><circle cx={-34} cy={6} r={26} fill="#151515" /><circle cx={34} cy={6} r={26} fill="#151515" /><path d="M -60 -10 Q -34 -46 -8 -10 Z" fill="#A85A26" /><path d="M 8 -8 Q 34 -44 60 -8 Z" fill="#7FD3FF" />{[-44, -24, 24, 44].map((q) => <circle key={q} cx={q} cy={4} r={7} fill="#FFF" />)}<path d="M -60 58 L -8 58 L -14 32 L -54 32 Z" fill="#FF6A4A" /><path d="M 60 58 L 8 58 L 14 32 L 54 32 Z" fill="#FFC92E" /></Cuadro>
    <Repisa x={760} y={390} w={330}><Planta x={820} y={390} s={0.62} t={t} /><rect x={880} y={300} width={26} height={90} fill="#3FA0FF" {...O} /><rect x={906} y={286} width={26} height={104} fill="#FF5A6A" {...O} /><rect x={932} y={306} width={30} height={84} fill="#FFD23A" {...O} /><Ovni x={1034} y={346} s={0.44} t={t} /></Repisa>
    <g transform="translate(760 930)"><rect x={-460} y={-330} width={920} height={210} rx={50} fill={viejo ? "#C05AA0" : "#7A5AF0"} {...O} strokeWidth={7} />{[-150, 150].map((q) => <path key={q} d={`M ${q} -320 L ${q} -150`} stroke={TINTA} strokeWidth={4} opacity={0.4} />)}<rect x={-440} y={-142} width={880} height={110} rx={28} fill={viejo ? "#D87AB8" : "#9A7AFF"} {...O} strokeWidth={7} /><rect x={-430} y={-64} width={860} height={26} rx={12} fill="#000" opacity={0.15} /><rect x={-520} y={-250} width={104} height={230} rx={40} fill={viejo ? "#C05AA0" : "#7A5AF0"} {...O} strokeWidth={7} /><rect x={416} y={-250} width={104} height={230} rx={40} fill={viejo ? "#C05AA0" : "#7A5AF0"} {...O} strokeWidth={7} />{viejo && <g><rect x={-300} y={-120} width={70} height={60} rx={6} fill="#FFD23A" {...O} strokeWidth={4} strokeDasharray="12 7" /><rect x={450} y={-190} width={46} height={50} rx={6} fill="#5CD070" {...O} strokeWidth={4} strokeDasharray="12 7" /></g>}</g>
    <g><rect x={1390} y={740} width={440} height={180} rx={10} fill="#C0622E" {...O} strokeWidth={6} /><path d="M 1610 756 L 1610 910" {...O} /><circle cx={1590} cy={830} r={8} fill="#FFD23A" /><circle cx={1630} cy={830} r={8} fill="#FFD23A" /><rect x={1394} y={896} width={432} height={20} fill="#000" opacity={0.18} />
      <TeleC x={1610} y={738} w={viejo ? 360 : 300} h={viejo ? 210 : 215} col={viejo ? "#3A2E8A" : "#E8823A"} plana={viejo}><Juego w={viejo ? 360 : 300} h={viejo ? 210 : 215} t={t} /></TeleC>
      {viejo ? <g transform="translate(1610 440)"><path d="M -60 0 Q -70 -90 0 -116 Q 70 -90 60 0 Z" fill="#FFD23A" {...O} strokeWidth={6} /><path d="M -42 -20 Q -46 -74 0 -94" stroke="#FFF" strokeWidth={8} fill="none" opacity={0.6} strokeLinecap="round" /><text x={0} y={-20} textAnchor="middle" fontFamily={FB} fontSize={76} fill="#7A4FF0" stroke={TINTA} strokeWidth={3}>9</text></g> : <path d="M 1610 470 L 1550 380 M 1610 470 L 1680 372" {...O} strokeWidth={8} />}</g></g>
);
const Oficina96: React.FC<{ t: number; noche?: boolean }> = ({ t, noche }) => (
  <g><Fondo col={noche ? "#7A8AF5" : "#8EF0C8"} raya={noche ? "#95A2FF" : "#B4F8DC"} piso="#4FC0B0" linea="#2FA090" zoc="#FFD98A" />
    <Vent x={90} y={170} w={400} h={340} a={noche ? "#2A1E8A" : "#5CC8FF"} b={noche ? "#6A3AC0" : "#FFE08A"} t={t} tipo={noche ? "noche" : "ciudad"} />
    <Cuadro x={680} y={320} w={240} h={210} col="#E8A860" marco="#C0622E">{[["#FFF07A", -70, -50], ["#FF9AC0", 0, -56], ["#8AE8FF", 62, -40], ["#A8F08A", -50, 34], ["#FFF", 30, 36]].map(([c, a, b], i) => <g key={i} transform={`translate(${a} ${b}) rotate(${i * 5 - 8})`}><rect x={-26} y={-24} width={52} height={48} fill={c as string} {...O} strokeWidth={3} /><path d="M -16 -8 L 16 -8 M -16 6 L 8 6" stroke="#6A5AA0" strokeWidth={4} /><circle cy={-22} r={5} fill="#E8404A" /></g>)}</Cuadro>
    <g transform="translate(960 300)"><circle r={66} fill="#FFF" {...O} strokeWidth={7} /><path d="M 0 0 L 0 -44" {...O} strokeWidth={8} transform={`rotate(${t * 20})`} /><path d="M 0 0 L 30 0" stroke="#E8404A" strokeWidth={8} strokeLinecap="round" transform={`rotate(${t * 4})`} /></g>
    <g transform="translate(1210 230)"><rect x={-80} y={0} width={160} height={190} fill="#FFF" {...O} /><rect x={-80} y={0} width={160} height={54} fill="#FF5A6A" {...O} /><text x={0} y={42} textAnchor="middle" fontFamily={FB} fontSize={38} fill="#FFF">1996</text>{Array.from({ length: 16 }, (_, i) => <rect key={i} x={-64 + (i % 4) * 34} y={70 + Math.floor(i / 4) * 28} width={24} height={18} fill={i < 7 ? "#FFB0B0" : "#D8E8FF"} />)}</g>
    <g transform="translate(1720 896)"><rect x={-110} y={-430} width={220} height={430} rx={8} fill="#FF9A3A" {...O} strokeWidth={6} />{[0, 1, 2].map((i) => <g key={i}><rect x={-92} y={-412 + i * 138} width={184} height={122} rx={6} fill="#FFB45A" {...O} /><rect x={-30} y={-372 + i * 138} width={60} height={16} rx={6} fill="#FFF" {...O} strokeWidth={4} /></g>)}<Planta x={-30} y={-432} s={0.85} t={t} col="#7A4FF0" /></g>
    <g transform="translate(1470 896)"><rect x={-54} y={-230} width={108} height={230} rx={8} fill="#FFF" {...O} /><path d="M -46 -232 L -52 -360 Q 0 -400 52 -360 L 46 -232 Z" fill="#6FD0F5" {...O} />{[0, 1, 2].map((i) => <circle key={i} cx={-20 + i * 18} cy={-244 - md(t * 40 + i * 30, 100)} r={7} fill="#FFF" opacity={0.8} />)}<rect x={-30} y={-190} width={60} height={40} fill="#3A6AD8" {...O} strokeWidth={4} /></g></g>
);
/** cocina de noche, con mucha luz de color */
const CocinaN: React.FC<{ t: number }> = ({ t }) => (
  <g><Fondo col="#FF9A9A" raya="#FFB4A8" piso="#FFF0C8" linea="#3FC0B8" zoc="#FFFFFF" ajedrez />
    <Vent x={120} y={180} w={360} h={310} a="#2A2A9A" b="#6A4AD8" t={t} tipo="noche" marco="#FFE27A" /><path d="M 100 166 L 500 166 L 500 230 q -40 34 -80 0 q -40 34 -80 0 q -40 34 -80 0 q -40 34 -80 0 q -40 34 -80 0 Z" fill="#3FC8F0" {...O} />
    <Repisa x={560} y={420} w={330}>{["#FFD23A", "#5CD070", "#FF7A4A", "#B07AF5"].map((c, i) => <g key={i}><rect x={584 + i * 76} y={346 - (i % 2) * 16} width={54} height={74 + (i % 2) * 16} rx={10} fill={c} {...O} /><rect x={580 + i * 76} y={334 - (i % 2) * 16} width={62} height={18} rx={5} fill="#FFF" {...O} strokeWidth={4} /></g>)}</Repisa>
    <Cuadro x={725} y={250} w={180} h={120} col="#FFF3A0" marco="#7A4FF0"><path d="M -50 20 Q 0 50 50 20 L 40 -4 L -40 -4 Z" fill="#E8404A" {...O} strokeWidth={4} /><path d="M -20 -14 q -8 -14 0 -24 M 14 -14 q -8 -14 0 -24" stroke="#FF9A2E" strokeWidth={6} fill="none" /></Cuadro>
    <g transform="translate(1250 896)">{Array.from({ length: 18 }, (_, i) => <rect key={i} x={-190 + (i % 6) * 64} y={-520 + Math.floor(i / 6) * 64} width={62} height={62} fill={i % 2 ? "#8AE8F0" : "#FFF"} stroke="#3FA8C0" strokeWidth={3} />)}<rect x={-190} y={-270} width={380} height={270} rx={10} fill="#FFD84A" {...O} strokeWidth={6} /><rect x={-150} y={-200} width={300} height={150} rx={10} fill="#7A3E1E" {...O} /><path d="M -130 -186 L -40 -186 L -130 -110 Z" fill="#FFF" opacity={0.25} /><rect x={-200} y={-290} width={400} height={26} rx={6} fill="#5A4FC0" {...O} />{[-140, -70, 70, 140].map((q) => <circle key={q} cx={q} cy={-236} r={13} fill="#E8404A" {...O} strokeWidth={4} />)}
      <g transform="translate(-90 -292)"><path d="M -54 0 Q -66 -80 0 -84 Q 66 -80 54 0 Z" fill="#3FB8F0" {...O} /><path d="M 52 -60 L 84 -84" {...O} strokeWidth={14} /><path d="M -30 -84 Q 0 -124 30 -84" fill="none" {...O} strokeWidth={9} /><Humo x={92} y={-96} t={t} s={0.5} n={3} /></g></g>
    <g transform="translate(1680 896)"><rect x={-140} y={-620} width={280} height={620} rx={34} fill="#4FE0B0" {...O} strokeWidth={7} /><path d="M -140 -400 L 140 -400" {...O} strokeWidth={6} /><rect x={-116} y={-490} width={18} height={66} rx={8} fill="#FFF" {...O} strokeWidth={4} /><rect x={-116} y={-370} width={18} height={96} rx={8} fill="#FFF" {...O} strokeWidth={4} /><rect x={104} y={-610} width={30} height={600} rx={14} fill="#000" opacity={0.1} /><rect x={-40} y={-360} width={110} height={90} fill="#FFF" {...O} strokeWidth={3} transform="rotate(5)" /><Estr x={24} y={-300} s={0.5} /><circle cx={-20} cy={-540} r={16} fill="#FF5A9A" {...O} strokeWidth={4} /><circle cx={50} cy={-500} r={16} fill="#FFD23A" {...O} strokeWidth={4} /></g>
    <path d={`M 960 -100 L 960 110`} {...O} /><path d="M 870 170 Q 880 104 960 104 Q 1040 104 1050 170 Z" fill="#FF6A3A" {...O} strokeWidth={6} /><circle cx={960} cy={180} r={26} fill="#FFF6B0" {...O} /><path d="M 880 176 L 480 900 L 1440 900 L 1040 176 Z" fill="#FFF3A0" opacity={0.22} /></g>
);
/** piezas de computadora sobre la mesa (y = tapa) */
const Piezas: React.FC<{ x: number; y?: number; t: number }> = ({ x, y = 750, t }) => (
  <g transform={`translate(${x} ${y})`}><rect x={-170} y={-150} width={210} height={150} rx={8} fill="#F2E3C0" {...O} strokeWidth={6} /><rect x={-154} y={-134} width={178} height={118} rx={4} fill="#3A9A6A" {...O} strokeWidth={4} /><rect x={-130} y={-114} width={56} height={50} fill="#FFD23A" {...O} strokeWidth={3} />{[0, 1, 2].map((i) => <rect key={i} x={-52 + i * 22} y={-118} width={13} height={74} fill={COLS[i + 2]} {...O} strokeWidth={3} />)}<path d="M -140 -40 q 40 -40 70 0 q 30 30 80 -10" stroke="#FF5A6A" strokeWidth={7} fill="none" />
    <g transform="translate(110 -48)"><rect x={-48} y={-48} width={96} height={96} rx={10} fill="#5A6AF0" {...O} /><circle r={38} fill="#1E2A6A" {...O} strokeWidth={4} /><g transform={`rotate(${t * 200})`}>{[0, 90, 180, 270].map((a) => <path key={a} d="M 0 0 Q 18 -14 8 -32 Q -8 -20 0 0 Z" fill="#7FF0F0" transform={`rotate(${a})`} />)}</g></g>
    <rect x={180} y={-24} width={150} height={24} rx={4} fill="#22B8A0" {...O} /><path d="M 200 -34 L 300 -34" stroke="#FFD23A" strokeWidth={12} strokeDasharray="10 5" />{[0, 1, 2, 3].map((i) => <Tornillo key={i} x={360 + i * 26} y={-2} s={0.5} />)}</g>
);
const PantLenta: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <Zoom k={k}><Rayos x={960} y={540} t={t} a="#FF9AC8" b="#FFB4D6" /><rect x={300} y={90} width={1320} height={860} rx={60} fill="#F2E3C0" {...O} strokeWidth={10} /><rect x={320} y={880} width={1280} height={50} rx={24} fill="#000" opacity={0.12} />
    <g transform="translate(400 170)"><Juego w={1120} h={660} t={t} lento /><rect width={1120} height={660} rx={14} fill="none" {...O} strokeWidth={9} /></g>
    {k > 1.2 && <g transform={`translate(${mx(1300, 700, rr(k, 1.2, 1.6))} 380) rotate(-3)`}><rect width={560} height={400} rx={10} fill="#FFF" {...O} strokeWidth={7} /><rect width={560} height={56} rx={10} fill="#5A7AF0" {...O} strokeWidth={6} />{Array.from({ length: 20 }, (_, i) => <rect key={i} x={24 + (i % 4) * 130} y={84 + Math.floor(i / 4) * 60} width={118} height={48} fill={i % 4 === 3 ? "#FFF0A0" : "#E6F0FF"} stroke="#8AA0E0" strokeWidth={3} />)}</g>}
    <g transform={`translate(${620} 620) rotate(${Math.floor(k * 1.4) * 180})`}><path d="M -50 -70 L 50 -70 L 6 0 L 50 70 L -50 70 L -6 0 Z" fill="#FFE27A" {...O} strokeWidth={8} /></g></Zoom>
);
const Sandwich: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <Zoom k={k}><rect x={-20} y={-20} width={1960} height={1120} fill="#5CE0D0" /><rect x={-20} y={690} width={1960} height={400} fill="#E8934A" {...O} strokeWidth={8} />
    <rect x={430} y={40} width={1060} height={620} rx={40} fill="#F2E3C0" {...O} strokeWidth={9} /><rect x={490} y={92} width={940} height={510} fill="#4F8AF0" {...O} strokeWidth={7} />
    {Array.from({ length: Math.min(26, 5 + Math.floor(k * 9)) }, (_, i) => { const x = 510 + rnd(i) * 680, y = 105 + rnd(i + 50) * 340; return <g key={i}><rect x={x} y={y} width={220} height={140} rx={6} fill="#FFF" {...O} strokeWidth={4} /><rect x={x} y={y} width={220} height={30} rx={6} fill={COLS[i % 6]} {...O} strokeWidth={4} /><path d={`M ${x + 16} ${y + 60} l 150 0 M ${x + 16} ${y + 86} l 110 0 M ${x + 16} ${y + 112} l 170 0`} stroke="#B0C0E8" strokeWidth={9} /></g>; })}
    <path d="M 420 780 L 1500 780 L 1600 1010 L 320 1010 Z" fill="#FFF6E0" {...O} strokeWidth={9} />{Array.from({ length: 36 }, (_, i) => { const f = Math.floor(i / 12), c = i % 12; return <rect key={i} x={440 - f * 28 + c * (84 + f * 5)} y={800 + f * 66} width={70 + f * 4} height={52} rx={8} fill={c === 5 ? "#FF9A8A" : "#FFFFFF"} stroke={TINTA} strokeWidth={4} />; })}
    <g transform={`translate(1000 ${860 - Math.abs(Math.sin(k * 3)) * 6}) rotate(-6)`}><path d="M -250 30 L 250 30 L 230 70 L -230 70 Z" fill="#F0B860" {...O} strokeWidth={8} /><path d="M -270 24 q 40 34 80 0 q 40 34 90 0 q 40 34 90 0 q 40 34 90 0 q 40 34 90 0 q 40 34 90 0 L 250 -6 L -250 -6 Z" fill="#6FD84A" {...O} strokeWidth={7} /><rect x={-240} y={-34} width={480} height={30} fill="#FF7A8A" {...O} strokeWidth={7} /><path d="M -240 -30 L -120 14 L -60 -30 Z" fill="#FFE14A" {...O} strokeWidth={6} /><path d="M -250 -34 Q -240 -130 0 -134 Q 240 -130 250 -34 Z" fill="#F0B860" {...O} strokeWidth={8} /><path d="M -180 -90 Q -90 -118 20 -116" stroke="#FFF" strokeWidth={14} opacity={0.4} fill="none" strokeLinecap="round" /></g>
    <Mano x={300} y={mx(1200, 800, rr(k, 0.2, 0.9))} a={24} dedo s={0.9} /></Zoom>
);
const Taza2: React.FC<XY> = ({ x = 0, y = 0 }) => <g transform={`translate(${x} ${y})`}><Taza /></g>;
const Zapato: React.FC<{ col?: string }> = ({ col = "#8A5AF0" }) => <g>{[0, 26].map((q) => <path key={q} transform={`translate(${q} 0)`} d="M -18 -4 L 6 -4 L 10 24 Q 34 28 40 44 L -20 44 Z" fill={col} {...O} strokeWidth={4} />)}</g>;
const Llaves: React.FC<{ t: number }> = ({ t }) => <g transform={`rotate(${Math.sin(t * 7) * 16})`}><circle cy={10} r={18} fill="none" stroke={TINTA} strokeWidth={10} /><circle cy={10} r={18} fill="none" stroke="#FFD23A" strokeWidth={5} />{[-24, 18].map((a) => <g key={a} transform={`translate(0 26) rotate(${a})`}><path d="M -8 0 L 8 0 L 8 26 L 5 62 L -5 62 L -8 26 Z M 5 40 L 17 40 L 17 52 L 5 52 Z" fill="#FF9A2E" {...O} strokeWidth={4} /></g>)}</g>;
/** cuarto con un puf en x, para quien arma en el piso (pies en y) */
const CuartoPuf: React.FC<{ t: number; x: number; y?: number }> = ({ t, x, y = 1000 }) => <g><Cuarto t={t} /><g transform={`translate(${x} ${y})`}><path d="M -104 0 Q -130 -84 -60 -92 Q 0 -100 56 -90 Q 104 -80 84 0 Q -10 14 -104 0 Z" fill="#FF7A4A" {...O} strokeWidth={6} /><path d="M -100 -14 Q -10 2 86 -14 L 84 0 Q -10 14 -104 0 Z" fill="#000" opacity={0.16} /><path d="M -84 -62 Q -40 -80 10 -80" stroke="#FFF" strokeWidth={8} opacity={0.4} fill="none" strokeLinecap="round" /></g></g>;
/** piezas regadas en el piso y un celular con su video (s17) */
const PiezasP: React.FC<{ t: number; x?: number }> = ({ t, x = 0 }) => (
  <g transform={`translate(${x} 0)`}><Piezas x={1120} y={985} t={t} /><g transform="translate(560 1030) rotate(-6)"><rect x={-64} y={-50} width={128} height={76} rx={10} fill="#3A2E8A" {...O} /><rect x={-52} y={-40} width={104} height={56} fill="#8AF0F5" /><path d="M -12 -28 L 16 -12 L -12 4 Z" fill="#FF5A6A" {...O} strokeWidth={3} /></g></g>
);
const Dulc: React.FC<XY> = ({ x = 0, y = 0 }) => <g transform={`translate(${x} ${y})`}><g transform="translate(0 -34)"><Dulces /></g><path d="M -58 -34 L 58 -34 Q 50 0 0 0 Q -50 0 -58 -34 Z" fill="#8AE8FF" {...O} /></g>;
const Palomitas: React.FC = () => <g>{[[-20, -62], [0, -72], [20, -62], [-8, -56], [12, -54]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={13} fill="#FFF3B0" {...O} strokeWidth={3} />)}<path d="M -34 -52 L 34 -52 L 24 14 L -24 14 Z" fill="#FFF" {...O} /><path d="M -20 -50 L -14 12 M 0 -50 L 0 12 M 20 -50 L 14 12" stroke="#FF5A6A" strokeWidth={9} /></g>;
const Gorrito:React.FC<XY & { col?: string }> = ({ x = 0, y = 0, s = 1, col = "#FF5A9A" }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -44 0 L 0 -104 L 44 0 Z" fill={col} {...O} /><path d="M -28 -34 L 24 -46 M -14 -68 L 10 -74" stroke="#FFF" strokeWidth={8} /><circle cy={-106} r={13} fill="#FFE14A" {...O} strokeWidth={4} /></g>;

/** banco elegante; v cambia de sucursal (0, 1, 2) */
const Banco: React.FC<{ t: number; v?: number }> = ({ t, v = 0 }) => {
  const [a, b, c, d] = [["#5CD0F0", "#86E0F8", "#FFB04A", "#3FA8D0"], ["#FF9AC8", "#FFB4D8", "#8A6AF0", "#E070A8"], ["#7AF0C0", "#A0F8D6", "#FF7A6A", "#3FC898"]][v];
  return (
    <g><Fondo col={a} raya={b} piso="#FFF0D0" linea={d} zoc="#FFD23A" ajedrez />
      {[130, 640, 1290, 1800].map((x) => <g key={x}><rect x={x - 42} y={60} width={84} height={820} fill="#FFF8E6" {...O} strokeWidth={6} />{[-18, 4].map((q) => <path key={q} d={`M ${x + q} 110 L ${x + q} 830`} stroke="#E8CFA0" strokeWidth={8} />)}<rect x={x - 62} y={40} width={124} height={44} rx={8} fill="#FFD23A" {...O} /><rect x={x - 62} y={836} width={124} height={44} rx={8} fill="#FFD23A" {...O} /></g>)}
      <rect x={-300} y={-60} width={2500} height={104} fill={c} {...O} strokeWidth={6} />{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={-40 + i * 130} cy={-2} r={16} fill="#FFE27A" {...O} strokeWidth={4} />)}
      {/* bóveda */}
      <g transform="translate(385 420)"><circle r={168} fill="#D8E4FF" {...O} strokeWidth={8} /><circle r={126} fill="#A8C0F5" {...O} />{Array.from({ length: 8 }, (_, i) => <circle key={i} cx={Math.cos(i * 0.785) * 147} cy={Math.sin(i * 0.785) * 147} r={10} fill="#FFD23A" {...O} strokeWidth={3} />)}<g transform={`rotate(${Math.sin(t * 0.8) * 40})`}><path d="M -70 0 L 70 0 M 0 -70 L 0 70" stroke={TINTA} strokeWidth={26} strokeLinecap="round" /><path d="M -70 0 L 70 0 M 0 -70 L 0 70" stroke="#FFD23A" strokeWidth={15} strokeLinecap="round" /><circle r={26} fill="#FF9A2E" {...O} /></g></g>
      <Vent x={1020} y={190} w={210} h={420} a="#3FB0FF" b="#FFD88A" t={t} />
      <Cuadro x={800} y={320} w={210} h={260} col="#FFF3A0" marco="#C0622E"><circle cy={-20} r={44} fill="#151515" /><path d="M -20 -26 L -10 -26 M 10 -26 L 20 -26" stroke="#FFF" strokeWidth={9} strokeLinecap="round" /><path d="M -60 96 Q -50 26 0 26 Q 50 26 60 96 Z" fill={c} {...O} strokeWidth={4} /><path d="M -14 0 L 14 0" stroke="#FFF" strokeWidth={5} /></Cuadro>
      <Cuadro x={1545} y={330} w={280} h={230} col="#D8FFE0" marco="#FFB02E"><path d="M -100 60 L -40 10 L 0 34 L 90 -60" fill="none" stroke="#22B86A" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" /><path d="M 60 -66 L 96 -66 L 92 -30" fill="none" stroke="#22B86A" strokeWidth={13} strokeLinecap="round" /></Cuadro>
      <Planta x={960} y={896} s={1.3} t={t} col={c} /></g>
  );
};
const EscritB: React.FC<{ x?: number; w?: number; dulces?: number; col?: string }> = ({ x = 980, w = 660, dulces = 1, col }) => <g><Mostr x={x} w={w} y={770} col={col ?? "#C0522E"} /><g transform={`translate(${x + 110} 770)`}>{dulces > 0 && <g transform="translate(0 -34)"><Dulces /></g>}<path d="M -58 -34 L 58 -34 Q 50 0 0 0 Q -50 0 -58 -34 Z" fill="#8AE8FF" {...O} opacity={0.9} /></g><g transform={`translate(${x + w - 110} 770)`}><rect x={-44} y={-12} width={88} height={12} rx={4} fill="#FFD23A" {...O} /><path d="M 0 -12 L 0 -84" {...O} strokeWidth={9} /><path d="M -50 -84 Q 0 -136 50 -84 Z" fill="#22B86A" {...O} /></g><rect x={x + w / 2 - 70} y={756} width={120} height={14} fill="#FFF" {...O} strokeWidth={4} /></g>;

const DECO = (t: number) => (
  <g>{Array.from({ length: 34 }, (_, i) => <circle key={i} cx={rnd(i) * 1960} cy={rnd(i + 60) * 820} r={3 + (i % 3) * 1.6 + Math.sin(t * 3 + i)} fill={i % 4 ? "#FFF" : "#FFE27A"} />)}</g>
);
/** pared pintada de negro espacial, con nebulosas de color para que las cabezas resalten */
const ParedEsp: React.FC<{ t: number }> = ({ t }) => <g><rect x={-300} y={-200} width={2500} height={1090} fill="#2E2470" />{[[200, 460, "#7A4FE8"], [760, 520, "#D8489A"], [1300, 440, "#3F7AF0"], [1800, 540, "#8A4FE8"]].map(([x, y, c], i) => <g key={i} fill={c as string}><ellipse cx={x as number} cy={y as number} rx={370 + 14 * Math.sin(t + i)} ry={210} opacity={0.5} /><ellipse cx={(x as number) + 50} cy={(y as number) + 20} rx={260} ry={140} opacity={0.6} /></g>)}{DECO(t)}</g>;
/** el local de paredes negras. p = cuánto llevan pintado (0..1) */
const Local: React.FC<{ t: number; p?: number; nueve?: boolean; deco?: boolean }> = ({ t, p = 1, nueve, deco = true }) => {
  const e = mx(-200, 2200, p);
  return (
    <g><Fondo col="#FFD06A" raya="#FFDE8A" piso="#4FC8C0" linea="#2FA0A8" zoc="#FF7AB0" ajedrez />
      {p < 1 ? <g><path d={`M -300 -200 L ${e} -200 ${Array.from({ length: 9 }, (_, i) => `L ${e + (i % 2 ? 46 : -36)} ${-60 + i * 116}`).join(" ")} L ${e} 872 L -300 872 Z`} fill="#3A2E8A" {...O} />{Array.from({ length: 18 }, (_, i) => rnd(i) * 1900 < e - 60 && <circle key={i} cx={rnd(i) * 1900} cy={rnd(i + 60) * 800} r={5} fill="#FFF" />)}{[0, 1, 2].map((i) => <path key={i} d={`M ${e - 200 + i * 90} 200 l 0 ${120 + i * 60}`} stroke="#6A5AD8" strokeWidth={26} strokeLinecap="round" opacity={0.5} />)}</g> : <ParedEsp t={t} />}
      {p >= 1 && deco && <g><path d="M -200 96 L 2100 96" stroke={TINTA} strokeWidth={22} /><path d="M -200 96 L 2100 96" stroke={`rgba(110,255,240,${0.85 + 0.15 * Math.sin(t * 5)})`} strokeWidth={11} />
        <Planeta x={210} y={300} s={1.15} /><Planeta x={1370} y={250} s={0.7} col="#5CD0A0" aro="#FF9AC8" /><Ovni x={960} y={250} s={0.95} t={t} />
        <Repisa x={430} y={440} w={340}><rect x={456} y={360} width={70} height={80} rx={6} fill="#FF8A3A" {...O} /><NaveP x={590} y={440} s={0.42} t={t} col={COLS[1]} /><rect x={650} y={376} width={90} height={64} rx={6} fill="#5CD070" {...O} /><circle cx={695} cy={408} r={20} fill="#FFF" {...O} strokeWidth={4} /></Repisa>
        <Cuadro x={1130} y={430} w={170} h={200} col="#FFD23A" marco="#FF5A9A"><Ovni x={0} y={-26} s={0.55} t={t} /><path d="M -58 76 L -20 30 L 6 60 L 30 36 L 60 76 Z" fill="#22B86A" {...O} strokeWidth={4} /></Cuadro></g>}
      <g transform="translate(1660 880)"><rect x={-130} y={-560} width={260} height={560} rx={8} fill="#FF7A4A" {...O} strokeWidth={7} /><rect x={-100} y={-520} width={200} height={300} rx={8} fill="#8AE8FF" {...O} /><path d="M -100 -300 L -40 -360 L 20 -310 L 100 -380 L 100 -226 L -100 -226 Z" fill="#FF9AC0" {...O} strokeWidth={4} /><path d="M -86 -506 L -30 -506 L -86 -400 Z" fill="#FFF" opacity={0.4} /><circle cx={96} cy={-180} r={14} fill="#FFD23A" {...O} /></g>
      {nueve && <g transform="translate(300 540)"><circle r={74} fill="#FFD23A" {...O} strokeWidth={7} /><text y={34} textAnchor="middle" fontFamily={FB} fontSize={98} fill="#7A4FF0" stroke={TINTA} strokeWidth={4}>9</text></g>}</g>
  );
};
const MesaTel: React.FC<{ t: number; suena?: number; sin?: number; x?: number; n?: number }> = ({ t, suena = -1, sin = -1, x = 640, n = 4 }) => <g><MesaF x={x} w={n * 225} col="#5CD070" />{Array.from({ length: n }, (_, i) => <TelF key={i} x={x + 115 + i * 225} y={750} t={t} suena={suena === i} sin={sin === i} col={["#FF5A6A", "#FFD23A", "#3FB8F0", "#FF8AC0"][i % 4]} />)}</g>;
const Rodillo: React.FC = () => <g transform="rotate(12)"><path d="M 0 20 L 0 -60 L 50 -60 L 50 -96" fill="none" stroke={TINTA} strokeWidth={13} strokeLinejoin="round" /><path d="M 0 20 L 0 -60 L 50 -60 L 50 -96" fill="none" stroke="#FFD23A" strokeWidth={6} strokeLinejoin="round" /><rect x={-30} y={-138} width={130} height={46} rx={16} fill="#4A3AB0" {...O} /></g>;
/** pizarrón con nombres tachados */
const Pizarron: React.FC<{ x: number; y: number; k: number; nave?: boolean }> = ({ x, y, k, nave }) => (
  <g transform={`translate(${x} ${y})`}><rect width={600} height={390} rx={12} fill="#1F9A78" {...O} strokeWidth={22} /><rect width={600} height={390} rx={12} fill="none" stroke="#FFB04A" strokeWidth={12} />
    {nave ? <g fill="none" stroke="#FFF" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round"><path d="M 300 40 Q 390 130 366 300 L 234 300 Q 210 130 300 40 Z" strokeDasharray={900} strokeDashoffset={900 * (1 - rr(k, 0, 1.6))} /><path d="M 226 200 L 150 310 L 234 290 M 374 200 L 450 310 L 366 290" stroke="#FFE14A" strokeDasharray={400} strokeDashoffset={400 * (1 - rr(k, 1.2, 2.2))} /><path d="M 270 316 q 0 40 10 44 M 300 316 l 0 50 M 330 316 q 0 40 -10 44" stroke="#FF9A6A" opacity={rr(k, 2, 2.4)} /><text x={300} y={232} textAnchor="middle" fontFamily={FB} fontSize={130} fill="#FFE14A" stroke="none" opacity={rr(k, 1.8, 2.2)}>9</text></g>
      : ["XKRTZ PC", "Z-QWOB", "MGRAPH 7000"].map((n, i) => <g key={n}><text x={50} y={98 + i * 116} fontFamily={FM} fontSize={58} fill="#FFF">{n}</text><path d={`M 40 ${84 + i * 116} q 130 -26 ${(n.length * 36 + 40) * rr(k, 0.8 + i * 1.3, 1.5 + i * 1.3)} -4`} fill="none" stroke="#FF6A6A" strokeWidth={13} strokeLinecap="round" opacity={k > 0.8 + i * 1.3 ? 1 : 0} /></g>)}</g>
);
const TelefonoF: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <Zoom k={k} v={0.05}><Rayos x={960} y={560} t={t} a="#5A3AD0" b="#7A55F0" /><rect x={-20} y={800} width={1960} height={320} fill="#5CD070" {...O} strokeWidth={8} /><TelF x={960} y={830} s={4.4} t={t} />
    <path d="M 700 470 Q 640 520 560 480 M 700 470 L 600 400 M 700 470 L 560 560 M 650 440 Q 620 480 640 512 M 618 414 Q 580 480 606 540" fill="none" stroke="#FFF" strokeWidth={5} opacity={0.8} /><g transform={`translate(${mx(1500, 1330, cl(k / 1.6))} ${842 - Math.abs(Math.sin(k * 9)) * 50}) scale(1.5)`}><ellipse cx={0} cy={-18} rx={36} ry={17} fill="#8AE04A" {...O} strokeWidth={4} /><circle cx={-34} cy={-28} r={15} fill="#8AE04A" {...O} strokeWidth={4} /><circle cx={-38} cy={-31} r={4} fill={TINTA} /><path d="M 10 -22 L 30 -56 L 50 0 M -14 -6 l -6 12 M 6 -4 l 0 10 M -40 -42 q -12 -26 -30 -26" fill="none" {...O} strokeWidth={4} /></g></Zoom>
);
/** taller grande. luces = cuántas de las 6 lámparas están prendidas */
const TallerG: React.FC<{ t: number; luces?: number; vacio?: boolean }> = ({ t, luces = 6, vacio }) => (
  <g><Fondo col="#2E2470" raya="#2E2470" piso="#5CD8C8" linea="#38B0A8" zoc="#FF8A3A" /><ParedEsp t={t} />
    {!vacio && [250, 470].map((y, f) => <g key={y}>{Array.from({ length: 11 }, (_, i) => (i + f) % 4 === 3 ? <NaveP key={i} x={110 + i * 172} y={y} s={0.56} t={t + i} col={COLS[(i + f) % 6]} /> : <CajaC key={i} x={110 + i * 172} y={y} w={120} h={92 + (i % 3) * 18} i={i + f * 2} />)}<rect x={-300} y={y} width={2500} height={20} fill="#FFD23A" {...O} /></g>)}
    {vacio && [250, 470].map((y) => <rect key={y} x={-300} y={y} width={2500} height={20} fill="#FFD23A" {...O} />)}{vacio && <g><CajaC x={300} y={470} w={120} h={90} /><Planeta x={1000} y={350} s={0.9} /><Planeta x={1500} y={160} s={0.6} col="#5CD0A0" /></g>}
    {[160, 480, 800, 1120, 1440, 1760].map((x, i) => <g key={x}><path d={`M ${x} -200 L ${x} 40`} {...O} /><path d={`M ${x - 62} 92 Q ${x - 50} 36 ${x} 36 Q ${x + 50} 36 ${x + 62} 92 Z`} fill="#FF5A9A" {...O} />{i < luces && <g><ellipse cx={x} cy={96} rx={42} ry={14} fill="#FFF6B0" {...O} strokeWidth={4} /><path d={`M ${x - 56} 96 L ${x - 210} 890 L ${x + 210} 890 L ${x + 56} 96 Z`} fill="#FFF3A0" opacity={0.13} /></g>}</g>)}
    {!vacio && <g><rect x={-300} y={690} width={2500} height={26} fill="#FF9A3A" {...O} />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={-80 + i * 260} y={716} width={22} height={160} fill="#C8622E" {...O} strokeWidth={4} />)}{Array.from({ length: 8 }, (_, i) => i % 2 ? <TeleC key={i} x={100 + i * 250} y={690} w={96} h={70} col="#FFF"><Juego w={96} h={70} t={t + i * 2} /></TeleC> : <g key={i} transform={`translate(${100 + i * 250} 690)`}><rect x={-60} y={-46} width={50} height={46} fill="#FF5A6A" {...O} strokeWidth={4} /><rect x={0} y={-60} width={64} height={60} rx={6} fill="#3FC8F0" {...O} strokeWidth={4} /></g>)}</g>}
    <rect x={-300} y={-200} width={2500} height={1500} fill="#1E1A6A" opacity={(6 - luces) * 0.055} /></g>
);
const Banda: React.FC<{ t: number; y?: number; v?: number; children: (i: number) => React.ReactNode; n?: number }> = ({ t, y = 800, v = 110, children, n = 8 }) => <g>{Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${md(i * (2240 / n) + t * v, 2240) - 160} ${y})`}>{children(i)}</g>)}<rect x={-300} y={y} width={2500} height={46} rx={20} fill="#5A4FD0" {...O} strokeWidth={6} />{Array.from({ length: 24 }, (_, i) => <g key={i} transform={`translate(${-60 + i * 90} ${y + 23}) rotate(${t * 120})`}><circle r={15} fill="#FFD23A" {...O} strokeWidth={4} /><path d="M -10 0 L 10 0" {...O} strokeWidth={4} /></g>)}<rect x={-300} y={y + 46} width={2500} height={300} fill="#3FA0E0" {...O} />{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M ${-200 + i * 180} ${y + 46} l 60 0 l -60 240 l -60 0 Z`} fill="#FFE14A" opacity={0.85} />)}</g>;
const Cuarto: React.FC<{ t: number; noche?: boolean; sinMesa?: boolean }> = ({ t, noche, sinMesa }) => (
  <g><Fondo col={noche ? "#6A7AF5" : "#5CC8FF"} raya={noche ? "#8492FF" : "#86D8FF"} piso="#FFB45A" linea="#E8923A" zoc="#FFF" />
    <Vent x={690} y={170} w={330} h={300} a={noche ? "#2A1E8A" : "#8AE0FF"} b={noche ? "#6A3AC0" : "#FFE48A"} t={t} tipo={noche ? "noche" : "ciudad"} marco="#FFD23A" />
    <Cuadro x={200} y={300} w={210} h={250} col="#7A4FF0" marco="#FF5A9A"><Planeta x={0} y={-34} s={0.9} /><path d="M -60 80 L -20 30 L 20 60 L 70 20 L 80 100 L -80 100 Z" fill="#22B8A0" {...O} strokeWidth={4} /></Cuadro>
    <Cuadro x={470} y={290} w={200} h={220} col="#FFE14A" marco="#22B86A"><Ovni x={0} y={-10} s={0.72} t={t} luz /></Cuadro>
    <Repisa x={1130} y={350} w={400}><Estr x={1180} y={304} s={0.8} /><rect x={1240} y={270} width={26} height={80} fill="#FF5A6A" {...O} /><rect x={1266} y={256} width={28} height={94} fill="#5CD070" {...O} /><rect x={1294} y={276} width={26} height={74} fill="#FFD23A" {...O} /><Planta x={1390} y={350} s={0.6} t={t} /><Ovni x={1476} y={312} s={0.36} t={t} /></Repisa>
    <g transform="translate(330 896)"><rect x={-330} y={-300} width={40} height={300} rx={12} fill="#C0622E" {...O} /><rect x={-300} y={-150} width={560} height={110} rx={14} fill="#FFF" {...O} strokeWidth={6} /><path d="M -170 -186 Q 60 -210 270 -160 L 270 -30 L -170 -30 Z" fill="#FF5A9A" {...O} strokeWidth={6} />{Array.from({ length: 8 }, (_, i) => <Estr key={i} x={-120 + i * 50} y={-120 + (i % 2) * 50} s={0.24} />)}<rect x={-290} y={-190} width={130} height={54} rx={24} fill="#8AE8FF" {...O} /></g>
    {!sinMesa && <g><rect x={1340} y={690} width={500} height={28} rx={6} fill="#C06AF0" {...O} strokeWidth={6} /><rect x={1364} y={718} width={26} height={180} fill="#8A3AC0" {...O} /><rect x={1790} y={718} width={26} height={180} fill="#8A3AC0" {...O} /><TeleC x={1640} y={690} w={260} h={180} col="#FFF"><Juego w={260} h={180} t={t} /></TeleC></g>}
    <ellipse cx={1010} cy={980} rx={430} ry={52} fill="#8A5AF0" {...O} /><ellipse cx={1010} cy={980} rx={330} ry={36} fill="none" stroke="#FFD23A" strokeWidth={9} /></g>
);
const OficinaCr: React.FC<{ t: number }> = ({ t }) => (
  <g><Fondo col="#8AF0F0" raya="#A8F8F4" piso="#FF9A7A" linea="#E87858" zoc="#5A6AF0" />
    {[0, 1, 2].map((i) => <Vent key={i} x={60 + i * 620} y={110} w={570} h={640} a="#38B0FF" b="#FFD07A" t={t + i * 3} marco="#5A6AF0" />)}
    <Estr x={960} y={56} s={0.8} col="#FFD23A" /><Planta x={110} y={896} s={1.6} t={t} col="#FFD23A" /><g transform="translate(1790 896)"><path d="M -10 0 L -10 -150 L 10 -150 L 10 0 Z M -60 0 L 60 0" fill="#C98A2E" {...O} strokeWidth={8} /><circle cy={-220} r={76} fill="#4FB0FF" {...O} strokeWidth={6} /><g transform={`translate(${Math.sin(t) * 14} -220)`}><path d="M -40 -30 q 30 -30 50 0 q -10 30 -30 24 q -20 0 -20 -24 Z M 10 20 q 30 -10 34 14 q -20 26 -34 -14 Z" fill="#5CD070" {...O} strokeWidth={3} /></g></g></g>
);
const FabricaG: React.FC<{ t: number }> = ({ t }) => (
  <g><Fondo col="#FFA04A" raya="#FFB46A" piso="#FFE08A" linea="#E8B84A" zoc="#3F6FE8" />
    {[0, 1, 2, 3].map((i) => <Vent key={i} x={70 + i * 470} y={90} w={360} h={230} a="#4FC0FF" b="#C8F0FF" t={t + i} />)}
    {[180, 720, 1260, 1760].map((x, i) => <g key={x} transform={`translate(${x} 540) rotate(${(i % 2 ? -1 : 1) * t * 40})`}><path d={Array.from({ length: 16 }, (_, j) => { const a = (j / 16) * 6.283, q = j % 2 ? 84 : 114; return `${j ? "L" : "M"} ${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`; }).join(" ") + " Z"} fill={["#5A7AF0", "#FF5A8A", "#22B8A0", "#8A5AF0"][i]} {...O} strokeWidth={7} /><circle r={36} fill="#FFE27A" {...O} /></g>)}
    {[450, 990, 1510].map((x, i) => { const y = 470 + Math.abs(Math.sin(t * 2.6 + i)) * 90; return <g key={x}><rect x={x - 26} y={330} width={52} height={y - 330} fill="#D8E4FF" {...O} /><rect x={x - 76} y={y - 20} width={152} height={60} rx={10} fill="#E8404A" {...O} strokeWidth={6} /></g>; })}</g>
);
const Ola: React.FC<{ t: number; y: number; col: string; d: number; a?: number }> = ({ t, y, col, d, a = 12 }) => <path d={`M -300 ${y} ${Array.from({ length: 25 }, (_, i) => `Q ${-250 + i * 100} ${y - a - 6 * Math.sin(t * 2 + i + d)} ${-200 + i * 100} ${y + 5 * Math.sin(t * 1.6 + i * 0.7 + d)}`).join(" ")} L 2200 1300 L -300 1300 Z`} fill={col} {...O} />;
const Playa: React.FC<{ t: number }> = ({ t }) => (
  <g><rect x={-300} y={-200} width={2500} height={560} fill="#FF86B0" /><rect x={-300} y={170} width={2500} height={170} fill="#FFA88A" /><rect x={-300} y={330} width={2500} height={220} fill="#FFD07A" /><circle cx={960} cy={440} r={150} fill="#FFE85A" {...O} strokeWidth={6} />{[0, 1, 2].map((i) => <g key={i} transform={`translate(${md(i * 760 + t * 12, 2300) - 200} ${130 + i * 60})`} fill="#FFF" opacity={0.85}><ellipse rx={110} ry={26} /><circle cx={-34} cy={-16} r={32} /><circle cx={30} cy={-20} r={38} /></g>)}
    <g transform="translate(1430 510)">{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={i * 92} y={-120 - (i % 3) * 50} width={86} height={260 + (i % 3) * 50} fill={["#FF9AC0", "#8AF0D0", "#FFF3A0", "#A8C8FF", "#FFB08A"][i]} {...O} strokeWidth={4} />)}</g>
    <Ola t={t} y={520} col="#2FA0F0" d={0} a={8} /><Ola t={t} y={620} col="#3FC8F5" d={2} /><Ola t={t} y={730 + Math.sin(t) * 8} col="#8AF0F5" d={4} a={16} />
    <path d={`M -300 ${832 + Math.sin(t * 1.3) * 14} Q 300 ${800 + Math.sin(t * 1.3) * 14} 960 ${834 + Math.sin(t * 1.3) * 14} Q 1500 ${862 + Math.sin(t * 1.3) * 14} 2200 ${820 + Math.sin(t * 1.3) * 14} L 2200 1300 L -300 1300 Z`} fill="#FFF" {...O} /><path d="M -300 868 Q 960 840 2200 862 L 2200 1300 L -300 1300 Z" fill="#FFE09A" {...O} />
    {[[300, 1010], [1300, 1000], [800, 1040]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} q 20 -34 40 0 q -20 12 -40 0 Z`} fill={["#FF8AC0", "#8AE8FF", "#FF9A5A"][i]} {...O} strokeWidth={4} />)}<Palma x={90} y={940} s={1.35} t={t} /><Palma x={1850} y={930} s={1.3} t={t} />
    <g transform="translate(1610 930)"><path d="M 0 0 L 30 -300" {...O} strokeWidth={12} /><path d="M -130 -250 Q 0 -420 190 -210 Z" fill="#FF5A6A" {...O} /><path d="M -50 -296 Q 10 -350 40 -312 L 66 -234 L -30 -242 Z" fill="#FFF" /></g></g>
);
const Tiendita: React.FC<{ x: number }> = ({ x }) => <g transform={`translate(${x} 950)`}><rect x={-230} y={-620} width={460} height={620} fill="#FFE27A" {...O} strokeWidth={7} /><rect x={-190} y={-450} width={380} height={270} fill="#22B8A0" {...O} strokeWidth={6} />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-176 + (i % 6) * 60} y={-436 + Math.floor(i / 6) * 90} width={44} height={64} rx={8} fill={COLS[(i * 5) % 6]} {...O} strokeWidth={3} />)}{Array.from({ length: 7 }, (_, i) => <path key={i} d={`M ${-250 + i * 71.5} -540 l 71.5 0 l 0 60 q -36 40 -71.5 0 Z`} fill={i % 2 ? "#FFF" : "#FF5A6A"} {...O} />)}</g>;
const Vitrina: React.FC<{ t: number }> = ({ t }) => (
  <g><Fondo col="#FF9AD0" raya="#FFB4DE" piso="#7AE0F0" linea="#4FC0D8" zoc="#FFD23A" ajedrez />{[330, 570].map((y, f) => <g key={y}>{Array.from({ length: 9 }, (_, i) => <NaveP key={i} x={130 + i * 210} y={y} s={0.74} t={t + i} col={COLS[(i + f * 2) % 6]} />)}<rect x={-300} y={y} width={2500} height={24} fill="#8A5AF0" {...O} /></g>)}<Vent x={620} y={620} w={680} h={240} a="#5CC8FF" b="#FFE48A" t={t} /></g>
);
const Globo: React.FC<{ t: number; k: number; naves?: boolean }> = ({ t, k, naves }) => (
  <Zoom k={k}><Rayos x={960} y={540} t={t} a="#FF9A5A" b="#FFB47A" /><circle cx={960} cy={560} r={370} fill="#3FB0F5" {...O} strokeWidth={10} /><g transform={`translate(${960 + Math.sin(t * 0.5) * 24} 560)`} fill="#5CD070" {...O} strokeWidth={7}><path d="M -270 -160 q 90 -90 200 -50 q 40 60 -40 90 q -20 60 20 90 q -30 40 -60 0 q -120 -20 -120 -130 Z" /><path d="M -90 60 q 80 -10 110 60 q -10 90 -70 140 q -50 -90 -40 -200 Z" /><path d="M 60 -190 q 120 -60 210 60 q 0 80 -90 60 q -20 130 -80 140 q -60 -90 -40 -260 Z" /></g>
    {[[-190, -120], [-50, 130], [150, -130], [130, 40], [250, -60], [-120, -180]].map(([a, b], i) => { const q = rr(k, 0.4 + i * 0.4, 0.8 + i * 0.4); return q > 0 && (naves ? <NaveP key={i} x={960 + a} y={mx(100, 600 + b, q)} s={0.6} t={t} col={COLS[i]} fuego={q < 1} /> : <g key={i} transform={`translate(${960 + a} ${mx(300, 560 + b, q)})`}><path d="M 0 0 Q -44 -54 -34 -84 Q 0 -124 34 -84 Q 44 -54 0 0 Z" fill="#FF4A5A" {...O} /><circle cy={-74} r={13} fill="#FFF" /></g>); })}</Zoom>
);
const RevistaF: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <Zoom k={k}><Rayos x={960} y={540} t={t} a="#22B8C8" b="#3FD0DC" />{[0, 1, 2].map((i) => { const q = rr(k, i * 0.45, 0.5 + i * 0.45); return (
    <g key={i} transform={`translate(${[480, 1440, 960][i]} ${mx(1500, 550, q)}) rotate(${[-11, 10, -2][i] + Math.sin(t * 2 + i)}) scale(${i === 2 ? 1.12 : 0.95})`}><rect x={-250} y={-340} width={500} height={690} rx={10} fill={["#FF6FA8", "#FFB02E", "#7A4FF0"][i]} {...O} strokeWidth={9} /><rect x={-222} y={-312} width={444} height={100} fill="#FFF" {...O} /><text y={-238} textAnchor="middle" fontFamily={FB} fontSize={62} fill="#2A1E7A">{["BYTES", "JUEGA+", "TECNO"][i]}</text><circle cy={40} r={176} fill="#FFF3A0" {...O} /><NaveP x={0} y={170} s={1.2} t={t} col={COLS[(i * 2 + 1) % 6]} />{[0, 1, 2, 3, 4].map((j) => <Estr key={j} x={-140 + j * 70} y={286} s={0.6 * rr(k, 1 + i * 0.3 + j * 0.12, 1.2 + i * 0.3 + j * 0.12)} />)}</g>); })}</Zoom>
);
const FirmaF: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const q = cl((k - 0.5) / 1.4), n = Math.floor(q * 40), px = (i: number) => -250 + i * 12, py = (i: number) => 190 - Math.abs(Math.sin(i * 0.55)) * 74 * (1 - i / 60) + Math.sin(i * 1.3) * 12;
  return (
    <Zoom k={k}><rect x={-20} y={-20} width={1960} height={1120} fill="#D9743A" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M -20 ${60 + i * 126} Q 700 ${30 + i * 130} 1940 ${70 + i * 124}`} stroke="#B8561E" strokeWidth={7} fill="none" />)}
      <g transform="translate(860 540) rotate(-4)">{[4, 3, 2, 1].map((i) => <rect key={i} x={-430 + i * 9} y={-420 + i * 11} width={860} height={760} fill={i % 2 ? "#E6D8FF" : "#FFF"} {...O} />)}<rect x={-430} y={-420} width={860} height={760} fill="#FFFDF4" {...O} strokeWidth={8} /><Estr x={-340} y={-340} s={1} col="#E8404A" />{Array.from({ length: 7 }, (_, i) => <path key={i} d={`M -350 ${-250 + i * 52} L ${i % 3 === 2 ? 160 : 350} ${-250 + i * 52}`} stroke="#B8C4E8" strokeWidth={15} strokeLinecap="round" />)}<path d="M -290 220 L 330 220" stroke={TINTA} strokeWidth={6} />{n > 0 && <path d={Array.from({ length: n + 1 }, (_, i) => `${i ? "L" : "M"} ${px(i)} ${py(i)}`).join(" ")} fill="none" stroke="#2A48D8" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />}
        <g transform={`translate(${px(n) + (k < 0.5 ? Math.sin(k * 40) * 4 : 0)} ${py(n)})`}><g transform="scale(2.6) rotate(38) translate(0 -24)"><Pluma rot={0} /></g><Mano x={150} y={-96} a={-38} s={0.85} /></g></g></Zoom>
  );
};
const BrindisF: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const c = Math.max(rr(k, 0.2, 0.7) - rr(k, 0.8, 1.4) * 0.25, 0) + 0.12 * Math.max(0, Math.sin(k * 4));
  return <Zoom k={k}><Rayos x={960} y={480} t={t} a="#FF5AA0" b="#FF7AB8" /><Confeti t={t} />{[[-1, "#30304E"], [1, "#FFC92E"]].map(([d, m]) => <g key={d as number} transform={`translate(${960 + (d as number) * mx(560, 150, cl(c))} 700)`}><Mano x={0} y={90} a={(d as number) * -32} manga={m as string} s={1.1} /><g transform={`rotate(${(d as number) * -9}) translate(0 90) scale(4.6)`}><Refresco /></g></g>)}{k > 0.6 && k < 1.5 && <Chispas x={960} y={330} t={t} s={3} />}</Zoom>;
};

// ===================== PLANOS =====================
export const PLANOS: Plano[] = [
  // ---------- s01 GANCHO ----------
  { a: "s01", set: (t) => <SalaTx t={t} />, act: (t, k) => [
      tu({ x: 560, ...G.cruz, emo: k < 2 ? "orgullo" : "pensando", ladeo: Math.sin(t * 2) * 5 }),
      te({ x: 1300, flip: true, ...(k < 2.6 ? G.senala(t) : { bD: { h: 30 + 30 * rr(k, 2.6, 3.4), c: 100 - 60 * rr(k, 2.8, 3.4) } }), emo: k < 2 ? "enojado" : "preocupado", sudor: 1, manoD: k > 2.9 ? <Hoja /> : undefined })],
    frente: (t) => <MesaTx><NaveP x={930} y={820} s={1.05} t={t} /></MesaTx> },
  { a: "s01a", o: 3.5, full: (t, k) => <ChequeF t={t} k={k} /> },
  { a: "s01b", set: (t) => <SalaTx t={t} />, act: (t, k) => [
      ch({ x: 260, bD: { h: 60, c: 110 + 14 * Math.sin(t * 9) }, emo: "sorpresa", sudor: 1 }),
      tu({ x: 620, bD: { h: 62, c: -6 + 3 * Math.sin(t * 7) }, inclina: 12, emo: "orgullo", mira: [2, 0] }),
      te({ x: 1330, flip: true, ...G.da, manoD: <Pluma rot={10 + Math.sin(k * 6) * 14} />, bI: { h: -40 - 10 * Math.sin(t * 5), c: -40 }, emo: k > 1.6 ? "feliz" : "neutral" })],
    frente: (t) => <MesaTx><ChequeM x={860} /><NaveP x={1080} y={815} s={0.7} t={t} /></MesaTx> },
  { a: "s01c", set: (t) => <Banco t={t} />, act: (t, k) => [
      xx(1, BAN2, { x: 1000, y: 900, flip: true, ...RIE(t, 1) }), xx(2, BAN3, { x: 1660, y: 900, flip: true, ...RIE(t, 2) }),
      tu({ look: TUC, x: 520, ...G.pecho, manoD: <Carpeta />, emo: k < 1.4 ? "sorpresa" : "triste", rubor: 1, mira: [1, 0] }), ba({ x: 1330, flip: true, ...RIE(t) })] },
  { a: "s01c", o: 4.1, set: (t) => <Banco t={t} />, act: (t, k) => [
      tu({ look: TUC, x: 760, bD: { h: 40 + 6 * Math.sin(t * 3), c: 116 }, manoD: <Taza />, emo: k < 1.2 ? "pensando" : "triste", mira: [2, 0] }),
      ba({ x: 1200, flip: true, bD: { h: 96, c: -4 + Math.sin(t * 12) * 6 }, bI: { h: -20, c: 90 }, emo: "feliz", boca: 0.5 + 0.4 * Math.sin(t * 15), ladeo: Math.sin(t * 8) * 9 })] },
  { a: "s01d", set: (t) => <Miami t={t} hora="tarde" />, act: (t) => [
      tu({ ...camina(t, S("s01d") - 0.2, S("s02") + 0.2, 520, 1080), ...G.cargar, manoD: <NaveP x={-57} y={56} s={0.72} t={t} />, emo: "orgullo" }),
      ch({ ...camina(t, S("s01d") - 0.2, S("s02") + 0.2, 180, 740), ...G.cargar, manoD: <CajaM i={2} />, emo: "feliz" })], frente: (t) => <Pajaro x={1500 - (t - S("s01d")) * 160} y={260} t={t} vuela flip /> },

  // ---------- s02 DOS NIÑOS Y UN CONTROL ----------
  { a: "s02a", set: (t) => <SalaC t={t} />, act: (t, k) => [
      ch({ look: CHIN, x: 560, y: 900, sentado: true, silla: false, ...(k < 3 ? { bD: { h: 60, c: 100 }, bI: { h: -20, c: 90 } } : G.arriba(t)), emo: k < 3 ? "pensando" : "feliz", mira: [2, 0] }),
      tu({ look: TUN, x: 900, y: 900, sentado: true, silla: false, ...CTRL(t), manoI: <Control dx={32} />, emo: k < 4 ? "feliz" : "orgullo", boca: 0.2 + 0.2 * Math.sin(t * 9), mira: [2, 0] })], frente: (t) => <Gato x={1240} y={975} t={t} s={0.8} /> },
  { a: "s02b", set: (t) => <SalaC t={t} />, act: (t, k) => [
      tu({ look: TUN, x: 960, y: 900, sentado: true, silla: false, ...CTRL(t), manoI: <Control dx={32} cable={false} />, emo: k > 2.4 ? "sorpresa" : "feliz", mira: [2, 0], inclina: k > 2.4 ? -8 + 6 * Math.sin(t * 9) : 4 }),
      ch({ look: CHIN, x: 600, y: 900, sentado: true, silla: false, ...(k > 2.2 ? { bD: { h: 82 + 8 * Math.sin(t * 9), c: 6 }, bI: { h: 70, c: 10 }, frenteI: true } : G.senala(t)), emo: "enojado", inclina: k > 2.2 ? -10 + 6 * Math.sin(t * 9) : 0 })] },
  { a: "s02c", set: (t) => <SalaC t={t} />, act: (t, k) => { const c = rr(k, 1.2, 1.7); return [
      tu({ look: TUN, x: 980, y: 900, sentado: true, silla: false, ...CTRL(t), manoI: <Control dx={32} cable={false} />, emo: k < 1.2 ? "enojado" : "sorpresa", yaw: -0.5, inclina: k < 1.2 ? Math.sin(t * 14) * 8 : 0 }),
      ch({ look: CHIN, x: mx(640, 420, c), y: mx(900, 985, c), sentado: true, silla: false, flip: false, bD: { h: 90 + 60 * c + 10 * Math.sin(t * 14), c: 10 }, bI: { h: -90 * c, c: 20 }, emo: k < 1.2 ? "enojado" : "sorpresa", inclina: -38 * c, salto: Math.sin(c * Math.PI) * 90 })]; } },
  { a: "s02c", o: 2.9, set: (t) => <SalaC t={t} />, act: (t, k) => { const c = rr(k, 1.9, 2.8); return [
      ch({ look: CHIN, x: mx(450, 640, c), y: 900, sentado: true, silla: false, flip: k < 1.9, ...(k < 1.9 ? G.cruz : CTRL(t, 2)), manoI: k > 2.4 ? <Control dx={32} col="#3FA0FF" /> : undefined, emo: k < 1.9 ? "enojado" : "feliz", yaw: 0.6, ladeo: Math.sin(t * 5) * 4 }),
      tu({ look: TUN, x: mx(1080, 920, c), y: 900, sentado: true, silla: false, flip: false, ...(k < 1.9 ? G.cruz : CTRL(t)), manoI: k > 2.4 ? <Control dx={32} /> : undefined, emo: k < 1.9 ? "enojado" : "feliz", yaw: k < 1.9 ? 0.7 : 0.3 })]; } },
  { a: "s02d", set: (t) => <SalaTx t={t} />, act: (t, k) => [
      ch({ look: { ...CHIN, corbata: "#3F6FD8" }, x: 1240, y: 850, s: 1.15, flip: true, ...G.habla(t, 1.6), emo: k < 2.4 ? "enojado" : "feliz", bI: { h: -40, c: -30 } }),
      tu({ look: { ...TUN, corbata: "#FFD23A" }, x: 660, y: 850, s: 1.15, ...(k < 2.4 ? G.senala(t) : { bD: { h: 76, c: 4 + 14 * Math.sin(t * 12) } }), emo: k < 2.4 ? "pensando" : "orgullo" })],
    frente: () => <MesaTx><g transform="translate(950 780) scale(1.5)"><Control dx={0} cable={false} /></g><g transform="translate(560 830)"><Carpeta /></g><g transform="translate(1420 830)"><Carpeta col="#3FC8F0" /></g></MesaTx> },

  // ---------- s03 EL DE SISTEMAS ----------
  { a: "s03a", set: (t) => <Oficina96 t={t} />, act: (t, k) => [
      xx(1, COMP, { ...camina(t, S("s03a") + 1.6, S("s03a") + 3.2, 1650, 1330), ...(k > 3.4 ? G.senala(t) : {}), emo: k > 3.4 ? "feliz" : "pensando" }),
      tu({ x: 640, ...G.trabaja(t), manoD: <path d="M 0 0 q 40 40 10 90 q -40 40 20 80" fill="none" stroke="#FF5A6A" strokeWidth={9} />, emo: k < 3.4 ? "preocupado" : "sorpresa", sudor: 1, mira: [1, 2] })],
    frente: (t) => <g><MesaF x={760} w={420} /><Impresora x={980} y={750} t={t} humo /><path d="M 850 720 q -60 40 -40 120 q 20 80 -50 120 q -80 20 -120 -10 q 60 -60 120 0 q 60 30 160 10" fill="none" stroke="#3A3AA0" strokeWidth={9} strokeLinecap="round" /></g> },
  { a: "s03b", set: (t) => <Oficina96 t={t} />, act: (t, k) => [
      tu({ x: 620, ...(k < 1.7 ? { bD: { h: 78 - 14 * rr(k, 0.4, 0.9), c: 0 } } : k < 3.3 ? { bD: { h: 80, c: 0 }, inclina: -14 * rr(k, 1.8, 2.2) } : { bD: { h: 34, c: 96 }, bI: { h: 20, c: 80 }, frenteI: true }), manoD: k < 3.3 ? <g transform="rotate(90)"><rect x={-14} y={-50} width={28} height={34} rx={5} fill="#FFD23A" {...O} strokeWidth={4} /><path d="M -6 -50 l 0 -16 M 6 -50 l 0 -16" {...O} /></g> : undefined, salto: 0, inclina: k > 3.3 ? 26 + 5 * Math.sin(t * 5) : k > 1.8 ? -14 * rr(k, 1.8, 2.2) : 6, emo: k < 1.7 ? "neutral" : k < 3.3 ? "enojado" : "triste", mira: [1, 2] })],
    frente: (t, k) => <g><MesaF x={820} w={420} /><Impresora x={1030} y={750} t={t} humo={k > 1.8 && k < 3.6} /></g> },
  { a: "s03c", set: (t) => <SalaC t={t} />, act: (t, k) => [tu({ x: 700, y: 900, sentado: true, silla: false, ...G.teclea(t * 1.2), emo: k < 1.8 ? "feliz" : "pensando", mira: [2, 0] })], frente: (t) => <g><Compu x={700} y={900} t={t} tipo="pc" pantalla="#FF8ACA" mesa="#4FC8B8" /><Gato x={430} y={985} t={t} s={0.85} /></g> },
  { a: "s03c", o: 3.2, full: (t, k) => <PantLenta t={t} k={k} /> },
  { a: "s03d", set: (t) => <Oficina96 t={t} noche />, act: (t, k) => [
      tu({ ...camina(t, S("s03d") - 0.1, S("s03d") + 1.5, 520, 860), ...(k > 1.6 ? (k > 3 ? G.arriba(t) : G.habla(t, 1.5)) : {}), emo: k < 1.6 ? "pensando" : k < 3 ? "sorpresa" : "feliz", salto: k > 3 ? Math.abs(Math.sin(t * 7)) * 22 : 0 })], frente: (t) => <g><MesaF x={1090} w={400} /><PCseria x={1290} y={750} t={t} /></g> },
  { a: "s03e", set: (t) => <Oficina96 t={t} />, act: (t, k) => [
      xx(1, JEFE, { ...camina(t, S("s03e") - 0.1, S("s03e") + 1.5, 1720, 1230), ...(k > 1.6 ? { bD: { h: 40 + 50 * Math.abs(Math.sin(t * 4)), c: 60 }, bI: { h: -42, c: 104 } } : {}), emo: "enojado" }),
      tu({ x: 700, ...(k < 2 ? { ...G.rasca(t) } : G.cintura), manoD: k < 2 ? <Desarm /> : undefined, emo: k < 2 ? "sorpresa" : "pensando", mira: k > 2.6 ? [0, -2] : [1, 0] })], frente: (t) => <g><MesaF x={250} w={330} /><PCseria x={420} y={750} t={t} s={0.9} /></g> },
  { a: "s03e", o: 3.6, full: (t, k) => <Sandwich t={t} k={k} /> },

  // ---------- s04 LA IDEA ----------
  { a: "s04a", set: (t) => <CocinaN t={t} />, act: (t, k) => [
      tu({ x: 640, y: 930, ...G.trabaja(t), manoD: <Desarm />, emo: k < 3 ? "pensando" : "orgullo", mira: [1, 2] }),
      ch({ x: 1290, y: 930, flip: true, bD: { h: 60 + 8 * Math.sin(t * 4), c: 70 }, bI: { h: -40, c: -70 }, manoD: <Tornillo />, manoI: <Tornillo />, emo: k < 3.4 ? "sorpresa" : "pensando", mira: [1, 2] })],
    frente: (t, k) => <g><MesaF x={420} w={1080} col="#5CB8F0" /><Piezas x={860} t={t} /><g transform={`translate(1290 ${562 + Math.sin(t * 2.3) * 2}) rotate(${Math.sin(k * 2) * 5})`}><path d="M -70 0 L -330 -20 L -330 150 Z" fill="#FFF3A0" opacity={0.5} /><rect x={-72} y={-15} width={90} height={30} rx={8} fill="#FFD23A" {...O} /><rect x={-88} y={-21} width={24} height={42} rx={5} fill="#FF7A2E" {...O} /></g></g> },
  { a: "s04b", set: (t) => <CocinaN t={t} />, act: (t, k) => [
      tu({ x: 640, y: 930, ...(k > 1.9 ? { bD: { h: 120, c: 20 } } : { bD: { h: 60 + 6 * Math.sin(t * 9), c: 50 } }), manoD: <Desarm rot={k > 1.9 ? 20 : 150} />, emo: k > 1.9 ? "orgullo" : "neutral" }),
      ch({ x: 1250, y: 930, flip: true, ...G.rasca(t), bD: { h: 50, c: 60 + 20 * Math.sin(t * 4) }, manoD: <Tornillo />, emo: "pensando" })], frente: (t) => <g><MesaF x={420} w={1080} col="#5CB8F0" /><Piezas x={900} t={t} /></g> },
  { a: "s04d", set: (t) => <CocinaN t={t} />, act: (t, k) => [
      tu({ x: 640, ...G.rasca(t), emo: k < 1.4 ? "orgullo" : "preocupado", mira: [2, 0], rubor: k > 2 ? 1 : 0 }),
      ch({ ...camina(t, S("s04d"), S("s04d") + 1, 1300, 1060), flip: true, ...(k < 1.8 ? G.arriba(t) : { bD: { h: 60, c: 90 }, bI: { h: -14, c: 108 } }), emo: k < 1.8 ? "sorpresa" : "pensando", salto: k < 1.8 ? Math.abs(Math.sin(t * 8)) * 16 : 0 })] },
  { a: "s04e", set: (t) => <g><CocinaN t={t} /><path d="M 60 130 Q 500 250 960 140 Q 1400 250 1860 120" fill="none" {...O} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${120 + i * 146} ${168 + Math.sin(i * 1.05) * 20} l 60 0 l -30 58 Z`} fill={COLS[i % 6]} {...O} strokeWidth={4} />)}</g>, act: (t, k) => [
      xx(1, AMI[2], { x: 330, ...G.cruz, emo: "neutral" }), xx(2, MAMA, { x: 1620, flip: true, bD: { h: 60 + 20 * Math.sin(t * 12), c: 70 }, bI: { h: 40, c: 80 - 20 * Math.sin(t * 12) }, frenteI: true, emo: "feliz" }),
      tu({ x: 760, y: 930, ...(k < 2 ? { bD: { h: 60, c: 60 }, inclina: 10, boca: 0.5 } : G.pecho), emo: k < 2 ? "sorpresa" : "triste" }), ch({ x: 1230, y: 930, flip: true, ...G.arriba(t), emo: "feliz", boca: 0.4 + 0.3 * Math.sin(t * 9) })],
    frente: (t) => <g><MesaF x={560} w={900} col="#FF8AC0" /><g transform="translate(1000 750)"><path d="M -90 0 L -90 -60 Q 0 -80 90 -60 L 90 0 Z" fill="#FFF3C8" {...O} strokeWidth={6} /><path d="M -92 -60 q 23 40 46 0 q 23 40 46 0 q 23 40 46 0 q 23 40 46 0 Q 0 -90 -92 -60 Z" fill="#FF5A9A" {...O} />{[-40, 0, 40].map((q, i) => <g key={q}><rect x={q - 5} y={-116} width={10} height={44} fill={COLS[i + 3]} {...O} strokeWidth={3} /><path d={`M ${q - 8} -120 Q ${q + Math.sin(t * 12 + i) * 5} -154 ${q + 8} -120 Z`} fill="#FFB02E" {...O} strokeWidth={3} /></g>)}</g></g> },

  // ---------- s05 LOS BANCOS ----------
  { a: "s05a", set: (t) => <Banco t={t} />, act: (t, k) => [
      ch({ look: CHIC, ...camina(t, S("s05a") - 0.3, S("s05a") + 2.4, 120, 560), ...(k > 2.8 ? { bD: { h: 30, c: 118 }, bI: { h: -20, c: 100 } } : {}), emo: k > 2.8 ? "preocupado" : "feliz", ladeo: k > 2.8 ? Math.sin(t * 8) * 6 : 0 }),
      tu({ look: TUC, ...camina(t, S("s05a") - 0.3, S("s05a") + 2.4, 400, 860), manoD: <Carpeta />, ...(k > 2.8 ? G.pecho : {}), emo: "orgullo" })], frente: () => <EscritB x={1160} w={600} /> },
  { a: "s05b", set: (t) => <Banco t={t} />, act: (t, k) => [
      ch({ look: CHIC, x: 880, bD: { h: 62 + 12 * Math.sin(t * 9), c: -6 }, emo: "feliz", mira: [2, 3], inclina: 8 }),
      tu({ look: TUC, x: 470, ...G.da, manoD: <Carpeta />, emo: k < 2 ? "feliz" : "preocupado" }),
      ba({ x: 1420, y: 900, sentado: true, flip: true, ...(k < 1.6 ? { bD: { h: 30, c: 116 }, emo: "pensando" as const } : { bD: { h: 60 + 20 * Math.sin(t * 7), c: 60 }, emo: "sorpresa" as const }) })], frente: () => <EscritB x={960} w={700} /> },
  { a: "s05b", o: 3.2, set: (t) => <Banco t={t} />, act: (t, k) => [
      tu({ look: TUC, x: 640, bD: { h: 30, c: 100 }, bI: { h: 20, c: 80 }, frenteI: true, manoD: <Carpeta />, emo: "triste", rubor: 1, mira: [1, 2] }),
      ba({ look: k > 1 ? { ...BAN, lentes: false } : BAN, x: 1400, y: 900, sentado: true, flip: true, ...RIE(t), boca: undefined, inclina: -10 + 6 * Math.sin(t * 9) })],
    frente: (t, k) => <g><EscritB x={960} w={700} dulces={0} />{k > 1 && <g transform={`translate(${1370 - 40 * cl((k - 1) / 0.5)} ${mx(560, 752, cl((k - 1) / 0.5) ** 2)}) rotate(${Math.min(200, (k - 1) * 400)})`} fill="none" stroke="#FFD23A" strokeWidth={8}><circle cx={-32} r={26} stroke={TINTA} strokeWidth={14} /><circle cx={32} r={26} stroke={TINTA} strokeWidth={14} /><circle cx={-32} r={26} /><circle cx={32} r={26} /></g>}</g> },
  { a: "s05c", set: (t) => <Banco t={t} v={1} />, act: (t) => [
      tu({ look: TUC, x: 560, y: 900, sentado: true, ...G.pecho, manoD: <Carpeta />, emo: "preocupado" }),
      ch({ look: CHIC, x: 850, y: 900, sentado: true, bD: { h: 74, c: 0 }, emo: "sorpresa", mira: [2, 2] }), xx(1, BAN2, { x: 1430, y: 900, sentado: true, flip: true, ...RIE(t) })], frente: () => <EscritB x={1010} w={680} col="#7A4FE0" /> },
  { a: "s05c", o: 2, set: (t) => <Banco t={t} v={2} />, act: (t, k) => [
      ch({ look: CHIC, ...(k < 1.2 ? camina(t, S("s05c") + 1.7, S("s05c") + 3, 250, 520) : camina(t, S("s05c") + 4.2, S("s05c") + 5.6, 520, 60)), emo: k < 1.4 ? "feliz" : "triste" }),
      tu({ look: TUC, ...(k < 1.2 ? camina(t, S("s05c") + 1.7, S("s05c") + 3, 520, 860) : camina(t, S("s05c") + 4.2, S("s05c") + 5.6, 860, 380)), manoD: <Carpeta />, emo: k < 1.4 ? "sorpresa" : "enojado" }),
      xx(1, BAN3, { x: 1440, y: 900, flip: true, ...RIE(t) })], frente: () => <EscritB x={1100} w={640} col="#FF7A6A" /> },
  { a: "s05d", set: (t) => <Miami t={t} />, act: (t, k) => [
      tu({ look: TUC, x: 640, ...(k < 2 ? G.cintura : G.cabeza), emo: k < 2 ? "triste" : "sorpresa", mira: [2, 0] }),
      ch({ look: CHIC, x: 1130, flip: true, bD: { h: 50 + 44 * rr(k, 0.4, 1), c: 40 }, bI: { h: -70 * rr(k, 1.4, 2), c: -50 }, manoD: k > 0.5 ? <Dulces /> : undefined, manoI: k > 1.6 ? <Dulces /> : undefined, emo: "feliz", ladeo: Math.sin(t * 5) * 6 })],
    frente: (t, k) => <g>{Array.from({ length: 7 }, (_, i) => { const q = cl((k - 1 - i * 0.28) / 0.5); return q > 0 && <g key={i} transform={`translate(${1080 + rnd(i) * 160} ${mx(690, 975 + rnd(i + 3) * 40, q * q)}) rotate(${q * 300})`}><path d="M -26 -9 L -12 0 L -26 9 Z M 26 -9 L 12 0 L 26 9 Z" fill={COLS[i % 6]} {...O} strokeWidth={3} /><circle r={13} fill={COLS[i % 6]} {...O} strokeWidth={3} /></g>; })}</g> },
  { a: "s05e", set: (t) => <Miami t={t} hora="noche" />, act: (t, k) => [
      tu({ ...camina(t, S("s05e") - 0.2, S("s05e") + 2.2, 480, 860), ...(k > 2.5 ? { bD: { h: 60 + 14 * Math.sin(t * 6), c: 90 }, bI: { h: 30, c: 80 }, frenteI: true } : {}), look: k < 2.5 ? TUC : TU, manoD: k > 2.5 ? <Fajo /> : <Carpeta />, emo: k < 2.5 ? "pensando" : "orgullo", mira: k > 2.5 ? [0, 2] : [0, 0] }),
      ch({ ...camina(t, S("s05e") - 0.2, S("s05e") + 2.6, 860, 1220), flip: k > 2.6, ...(k > 2.8 ? G.cabeza : {}), emo: k > 2.8 ? "sorpresa" : "triste" })], frente: (t) => <Perrito x={320 + rr(t, S("s05e"), S("s05e") + 3) * 300} y={985} t={t} paso={t < S("s05e") + 3 ? t * 1.7 : null} /> },

  // ---------- s06 TRECE MIL DÓLARES ----------
  { a: "s06a", set: (t) => <CocinaN t={t} />, act: (t, k) => [
      tu({ x: 600, y: 930, bD: { h: 92 + 4 * Math.sin(t * 12), c: 18 }, manoD: <g transform={`rotate(${40 + 85 * rr(k, 0.4, 1.2)})`}><rect x={-44} y={-80} width={88} height={116} rx={18} fill="#A8F0FF" opacity={0.85} {...O} /><rect x={-36} y={-20 - 30 * (1 - rr(k, 0.8, 3))} width={72} height={50 * (1 - rr(k, 0.8, 3)) + 2} fill="#FFD23A" /><rect x={-38} y={-96} width={76} height={20} rx={5} fill="#FF7A4A" {...O} /></g>, emo: k < 3 ? "pensando" : "orgullo", mira: [2, 2] }),
      ch({ x: 1330, y: 930, flip: true, bD: { h: mx(140, 56, rr(k, 2.8, 3.6)), c: mx(20, 14, rr(k, 2.8, 3.6)) }, manoD: k < 3.7 ? <g><rect x={-48} y={-34} width={96} height={60} rx={8} fill="#7A4FF0" {...O} /><rect x={-48} y={-22} width={96} height={13} fill="#FFD23A" /></g> : undefined, bI: { h: -30, c: 110 }, emo: k < 3.6 ? "triste" : "orgullo", lagrima: k < 3.6 ? 1 : 0 })],
    frente: (t, k) => <g><MesaF x={420} w={1080} col="#5CB8F0" />{Array.from({ length: 28 }, (_, i) => { const q = cl((k - 0.9 - i * 0.08) / 0.35), f = i < 12 ? 0 : i < 21 ? 1 : 2; return q > 0 && <Moneda key={i} x={mx(860, 840 + (i - [0, 12, 21][f]) * 27 + f * 40, q)} y={mx(600, 736 - f * 20, q * q)} s={0.9} />; })}{k > 3.6 && <g transform="translate(1000 676) rotate(-7)"><Chispas t={t} s={1.3} /><rect x={-60} y={-38} width={120} height={74} rx={8} fill="#7A4FF0" {...O} /><rect x={-60} y={-24} width={120} height={15} fill="#FFD23A" /></g>}</g> },
  { a: "s06b", set: (t) => <CocinaN t={t} />, act: (t, k) => [
      tu({ x: 640, y: 930, bD: { h: 56 + 10 * Math.sin(t * 9), c: 46 }, manoD: <Moneda />, emo: "pensando", mira: [2, 2] }), ch({ x: 1310, y: 930, flip: true, ...G.arriba(k * 0.6), bD: { h: 50 + 12 * Math.sin(t * 8), c: 60 }, emo: "sorpresa", mira: [1, 2] })],
    frente: () => <g><MesaF x={420} w={1080} col="#5CB8F0" />{Array.from({ length: 6 }, (_, i) => Array.from({ length: 2 + (i % 3) * 2 }, (__, j) => <Moneda key={`${i}${j}`} x={820 + i * 62} y={736 - j * 13} />))}</g> },
  { a: "s06b", o: 2.2, set: (t) => <OficinaCr t={t} />, act: (t, k) => [
      xx(1, BAN2, { x: 560, y: 900, ...G.arriba(t), emo: "feliz", manoD: <Pluma />, manoI: <Pluma />, boca: 0.3 + 0.3 * Math.sin(t * 9) }),
      te({ x: 1240, y: 900, flip: true, bD: { h: 70 + 30 * Math.sin(t * 6), c: 40 }, manoD: <Pluma rot={k * 200} />, emo: "orgullo", bI: { h: -42, c: 104 } })],
    frente: (t, k) => <g>{Array.from({ length: 22 }, (_, i) => { const y = md(k * (320 + rnd(i) * 200) + rnd(i + 9) * 1000, 1000) - 140; return <g key={i} transform={`translate(${rnd(i + 20) * 1800 + 60} ${y}) rotate(${k * 160 + i * 50})`}><Pluma rot={0} /></g>; })}<path d="M 260 1100 Q 500 720 900 770 Q 1400 690 1680 1100 Z" fill="#FFD23A" {...O} strokeWidth={7} />{Array.from({ length: 34 }, (_, i) => <g key={i} transform={`translate(${440 + rnd(i) * 1040} ${860 + rnd(i + 7) * 180}) rotate(${rnd(i + 3) * 180})`}><Pluma rot={0} /></g>)}</g> },
  { a: "s06c", set: (t) => <CocinaN t={t} />, act: (t, k) => [
      ch({ x: 1080, flip: true, ...(k < 1.8 ? { bD: { h: -34, c: 0 }, bI: { h: 34, c: 0 } } : { bD: { h: 40, c: 128 } }), manoD: k < 1.8 ? <path d="M -14 0 q 14 50 28 0 Z" fill="#FFF" {...O} strokeWidth={4} /> : undefined, manoI: k < 1.8 ? <path d="M -14 0 q 14 50 28 0 Z" fill="#FFF" {...O} strokeWidth={4} /> : undefined, emo: k < 1.8 ? "preocupado" : "triste", sudor: 1 }),
      tu({ x: 680, ...G.cintura, emo: "pensando", mira: [2, 1], ladeo: Math.sin(t * 3) * 4 })] },
  { a: "s06d", set: (t) => <CocinaN t={t} />, act: (t, k) => [
      tu({ x: k < 1.4 ? 680 : mx(680, 800, rr(k, 1.4, 2)), ...(k < 1.4 ? G.habla(t, 1.4) : { bD: { h: 88, c: 10 + 8 * Math.sin(t * 5) } }), emo: k < 2.6 ? "orgullo" : "feliz" }),
      ch({ x: 1080, flip: true, ...(k < 2.8 ? G.cruz : G.arriba(t)), emo: k < 2.8 ? "preocupado" : "feliz", salto: k > 2.8 ? Math.abs(Math.sin(t * 7)) * 18 : 0 })], frente: (t) => <Gato x={420} y={980} t={t} s={0.9} /> },
  { a: "s06e", set: (t) => <CocinaN t={t} />, act: (t, k) => [
      ch({ ...camina(t, S("s06e") - 0.2, S("s06e") + 1.6, 1720, 1340), ...(k < 2 ? { ...G.cargar, manoD: <CajaM i={1} /> } : G.trabaja(t)), emo: "feliz", y: 930 }),
      tu({ x: 600, y: 930, ...G.trabaja(t), manoD: k > 2.4 ? <Desarm /> : <Tornillo />, emo: k > 2.6 ? "sorpresa" : "feliz", mira: [1, 2] })],
    frente: (t, k) => <g><MesaF x={420} w={1080} col="#5CB8F0" /><CajaC x={860} y={750} w={190} h={120} i={2} abierta /><g opacity={rr(k, 1.8, 2.2)}><Piezas x={1130} t={t} /></g><Chispas x={840} y={620} t={t} s={k > 2.6 && k < 3.6 ? 1.2 : 0} /></g> },
  { a: "s06e", o: 5.1, set: (t) => <CocinaN t={t} />, act: (t, k) => [
      tu({ x: 640, y: 900, sentado: true, ...(k > 2.6 ? { bD: { h: 60, c: 90 + 8 * Math.sin(t * 6) }, manoD: <Rebanada /> } : { bD: { h: 70, c: 6 } }), emo: k < 1.4 ? "feliz" : k < 3 ? "sorpresa" : "feliz", mira: [2, 2] }),
      ch({ x: 1270, y: 900, sentado: true, flip: true, ...(k > 2.6 ? { bD: { h: 60, c: 88 + 8 * Math.sin(t * 7) }, manoD: <Rebanada /> } : { bD: { h: 40, c: 120 } }), emo: k < 1.4 ? "feliz" : k < 3.4 ? "triste" : "feliz", mira: [2, 2] })],
    frente: (_t, k) => <g><MesaF x={470} w={980} col="#5CB8F0" /><Pizza x={960} y={750} s={0.85} quita={k > 2.6 ? 2 : 0} /><g transform="translate(830 750) scale(0.9)"><Refresco /></g></g> },

  // ---------- s07 PAREDES NEGRAS ----------
  { a: "s07a", set: (t) => <Local t={t} p={mx(0.42, 0.72, cl((t - S("s07a")) / 6))} />, act: (t, k) => [
      ch({ x: 470, y: 945, ...(k < 3 ? { bD: { h: 60 + 30 * Math.sin(t * 5), c: 40 }, manoD: <Rodillo /> } : { ...G.cintura }), emo: k < 3 ? "feliz" : "sorpresa", mira: [2, -1] }),
      tu({ x: mx(860, 1240, cl(k / 6)), paso: k % 2 < 1 ? t * 1.2 : null, bD: { h: 118 + 34 * Math.sin(t * 5), c: 8 }, manoD: <Rodillo />, emo: "orgullo", mira: [1, -2] })],
    frente: () => <g transform="translate(700 985)"><path d="M -50 -84 L 50 -84 L 42 0 L -42 0 Z" fill="#FFF" {...O} strokeWidth={6} /><ellipse cy={-84} rx={50} ry={13} fill="#4A3AB0" {...O} /><path d="M -34 -78 q 6 40 12 0 q 8 60 18 0" fill="#4A3AB0" {...O} strokeWidth={4} /></g> },
  { a: "s07b", set: (t) => <Local t={t} />, act: (t, k) => [
      tu({ ...camina(t, S("s07b") - 0.2, S("s07b") + 1.8, 200, 470), ...(k > 2 ? (k > 3.6 ? G.cintura : { bD: { h: 72, c: 4 } }) : G.cargar), manoD: k < 2 ? <g transform="translate(-57 20)"><TelF s={1} /></g> : undefined, emo: "orgullo" }),
      ch({ x: 1080 + 120 * Math.sin(k * 0.9), y: 930, bD: { h: 50 + 10 * Math.sin(t * 14), c: 20 + 14 * Math.cos(t * 14) }, manoD: <path d="M -30 -10 q 30 -24 60 0 l -6 30 l -48 0 Z" fill="#FF9AC8" {...O} strokeWidth={4} />, emo: "feliz", mira: [1, 3], inclina: 8 })], frente: (t) => <MesaTel t={t} /> },
  { a: "s07c", full: (t, k) => <TelefonoF t={t} k={k} /> },
  { a: "s07d", o: -0.3, set: (t) => <Local t={t} />, act: (t) => [
      tu({ x: 560, y: 930, bD: { h: 40, c: 120 }, emo: "preocupado", mira: [2, 3], inclina: 10 }), ch({ x: 1560, y: 930, flip: true, ...G.cabeza, bD: { h: 40, c: 60 + 20 * Math.sin(t * 6) }, emo: "triste", mira: [1, 2], sudor: 1 })], frente: (t) => <MesaTel t={t} /> },
  { a: "s07e", set: (t) => <Local t={t} />, act: (t, k) => [
      tu({ x: 600, y: 930, ...(k < 0.8 ? { bD: { h: 60, c: 10 } } : { bD: { h: 146, c: 52 } }), manoD: k > 0.8 ? <Bocina rot={-4} /> : undefined, emo: k < 2.4 ? "pensando" : k < 3.6 ? "feliz" : "triste", mira: [0, -1] }),
      ch({ x: 1500, y: 930, flip: true, ...(k < 2.6 ? { bD: { h: 40, c: 100 }, bI: { h: 20, c: 90 } } : G.cabeza), emo: k < 3.6 ? "sorpresa" : "triste" })], frente: (t, k) => <MesaTel t={t} sin={k > 0.8 ? 0 : -1} /> },
  { a: "s07e", o: 4, set: (t) => <Local t={t} />, act: (t) => [
      tu({ x: 760, y: 900, sentado: true, bD: { h: 60, c: 92 }, bI: { h: -20 + 16 * Math.sin(t * 5), c: 60 }, manoD: <Bocina />, emo: "triste", mira: [1, 2], boca: 0.3 + 0.3 * Math.sin(t * 5) }),
      ch({ x: 1180, y: 900, sentado: true, flip: true, bD: { h: 40, c: 118 }, ladeo: 14 + 4 * Math.sin(t * 2), emo: "triste", mira: [0, 3] })], frente: (t) => <g><MesaF x={880} w={200} y={790} /><TelF x={980} y={792} t={t} sin /><Gato x={1450} y={975} t={t} /></g> },
  { a: "s07f", set: (t) => <g><Miami t={t} tienda /><Tiendita x={1290} /></g>, act: (t, k) => [
      xx(1, TEND, { x: 1420, y: 930, flip: true, ...G.saludo(t), emo: "feliz" }),
      ch({ ...camina(t, S("s07f") - 0.2, S("s07f") + 3, 240, 1000), ...(k > 3.1 ? { bD: { h: 146, c: 52 }, bI: { h: 60, c: 30 + 20 * Math.sin(t * 9) }, frenteI: true } : {}), manoD: k > 3.1 ? <Bocina rot={-4} /> : undefined, emo: k > 3.1 ? "orgullo" : "pensando" })],
    frente: (t, k) => <g><Mostr x={1070} w={440} y={790} col="#FF8AC0" /><TelF x={1170} y={792} t={t} sin={k > 3.1} /><Dulc x={1400} y={790} /></g> },
  { a: "s07f", o: 5, set: (t) => <Local t={t} />, act: (t, k) => [
      tu({ x: 620, y: 930, ...(k < 1.3 ? { ...G.arriba(t), salto: Math.abs(Math.sin(k * 7)) * 50 } : { bD: { h: 146, c: 52 }, bI: k > 2.6 ? { h: -150, c: -40 } : { h: -30, c: 0 }, frenteI: true }), manoD: k > 1.3 ? <Bocina rot={-4} /> : undefined, emo: k < 1.3 ? "sorpresa" : k < 2.6 ? "feliz" : "enojado", mira: k > 2.6 ? [0, -3] : [1, 0] })],
    frente: (t, k) => <MesaTel t={t} suena={k < 1.3 ? 0 : -1} sin={k > 1.3 ? 0 : -1} /> },

  // ---------- s08 EL NOMBRE ----------
  { a: "s08a", ver: [860, 170, 640, 430], set: (t) => <Local t={t} deco={false} />, act: (t, k) => [
      tu({ x: 700, bD: { h: 112 + 16 * Math.sin(t * 9), c: 6 }, manoD: <rect x={-6} y={-30} width={12} height={34} rx={4} fill="#FFF" {...O} strokeWidth={3} />, emo: k < 3 ? "pensando" : "enojado", mira: [2, -2] }),
      ch({ x: 330, bD: { h: 30, c: 118 }, bI: { h: -42, c: 104 }, emo: k % 2 < 1 ? "sorpresa" : "preocupado", boca: 0.4 + 0.4 * Math.sin(t * 6), ladeo: Math.sin(t * 5) * 10, mira: [2, -2] })], frente: (_t, k) => <Pizarron x={880} y={190} k={k} /> },
  { a: "s08b", set: (t) => <Local t={t} />, act: (t, k) => [
      tu({ x: 620, y: 910, sentado: true, bD: { h: 50, c: 90 + 20 * Math.sin(t * 5) }, manoD: <Palomitas />, emo: k < 2.6 ? "feliz" : "sorpresa", mira: [2, 0], ladeo: Math.sin(t * 3) * 5 }),
      ch({ x: 960, y: 910, sentado: true, ...(k > 2 ? { bD: { h: 84 + 8 * Math.sin(t * 9), c: 0 } } : G.pecho), emo: k < 2 ? "sorpresa" : "feliz", mira: [2, 0] })],
    frente: (t) => <g><MesaF x={1290} w={400} y={800} /><TeleC x={1490} y={802} w={320} h={220} col="#FF8A3A"><rect width={320} height={220} fill="#2A1E8A" />{DECO(t) && Array.from({ length: 12 }, (_, i) => <circle key={i} cx={rnd(i) * 310} cy={rnd(i + 5) * 150} r={3} fill="#FFF" />)}<path d="M 0 220 L 0 180 Q 160 140 320 184 L 320 220 Z" fill="#22B86A" {...O} /><Ovni x={160 + Math.sin(t) * 60} y={76} s={0.62} t={t} luz /></TeleC></g> },
  { a: "s08b", o: 4.9, ver: [660, 235, 640, 300], set: (t) => <Local t={t} />, act: (t, k) => [
      tu({ ...camina(t, S("s08b") + 4.7, S("s08b") + 6.2, 560, 760), ...(k > 1.6 ? { bD: { h: 158, c: 4 } } : { bD: { h: 40, c: 120 } }), emo: k < 1.6 ? "pensando" : "sorpresa", mira: [0, -2] }),
      ch({ ...camina(t, S("s08b") + 4.7, S("s08b") + 6.2, 1420, 1190), ...(k > 1.6 ? { bD: { h: 158, c: 4 } } : G.cintura), emo: k < 1.6 ? "pensando" : "sorpresa", mira: [0, -2] })],
    frente: (t, k) => k > 1.6 ? <g>{[760, 1190].map((x) => <g key={x} transform={`translate(${x} 330) scale(${rr(k, 1.6, 1.9) * (1 + 0.06 * Math.sin(t * 9))})`}><circle r={86} fill="#FFF3A0" opacity={0.5} /><path d="M -24 30 Q -56 -4 -40 -40 Q 0 -84 40 -40 Q 56 -4 24 30 Z" fill="#FFE14A" {...O} strokeWidth={6} /><rect x={-22} y={30} width={44} height={26} rx={6} fill="#B0C0E8" {...O} /><path d="M -14 -6 L -4 -24 L 6 -6 L 16 -24" fill="none" stroke="#FF7A2E" strokeWidth={6} /></g>)}</g> : null },
  { a: "s08c", set: (t) => <Local t={t} />, act: (t, k) => [
      ch({ x: 1250, flip: true, ...(k > 2.4 ? G.cabeza : G.cruz), emo: k > 2 ? "sorpresa" : "pensando", mira: [2, k > 2 ? -2 : 0] }),
      tu({ x: 760, ...(k > 1.6 ? { bD: { h: 120 + 20 * Math.sin(t * 5), c: 10 }, bI: { h: -120 - 20 * Math.sin(t * 5), c: -10 } } : G.habla(t, 1.5)), emo: k > 2.6 ? "feliz" : "sorpresa" })], frente: (t, k) => <g>{[0, 1, 2, 3].map((i) => <Estr key={i} x={760 + Math.cos(t * 2 + i * 1.57) * 260} y={440 + Math.sin(t * 2 + i * 1.57) * 110} s={0.5 * rr(k, 1.4, 2)} />)}</g> },
  { a: "s08d", ver: [860, 170, 640, 430], set: (t) => <Local t={t} deco={false} />, act: (t, k) => [
      ch({ x: 700, ...(k < 2.4 ? { bD: { h: 114 + 16 * Math.sin(t * 9), c: 6 } } : G.arriba(t)), manoD: k < 2.4 ? <rect x={-6} y={-30} width={12} height={34} rx={4} fill="#FFF" {...O} strokeWidth={3} /> : undefined, emo: k < 1.4 ? "orgullo" : "feliz" }),
      tu({ x: 330, ...(k < 2 ? G.pecho : G.arriba(t)), emo: k < 2 ? "sorpresa" : "feliz", mira: [2, -1], salto: k > 2 ? Math.abs(Math.sin(t * 7)) * 20 : 0 })], frente: (_t, k) => <Pizarron x={880} y={190} k={k} nave /> },
  { a: "s08e", set: (t) => <Local t={t} nueve />, act: (t, k) => [
      tu({ x: 640, y: 930, ...G.trabaja(t), manoD: <Desarm />, emo: "orgullo", mira: [1, 2] }),
      ch({ x: 1420, y: 930, flip: true, bD: { h: 66 + 6 * Math.sin(t * 10), c: 18 }, manoD: k < 2 ? <circle r={34} fill="#FFD23A" {...O} /> : undefined, emo: "feliz", mira: [1, 2] })],
    frente: (t, k) => <g><MesaF x={480} w={1080} col="#5CD070" /><NaveP x={890} y={750} t={t} s={0.9} col={COLS[2]} /><CajaC x={1130} y={750} w={210} h={160} i={k > 2 ? 0 : 3} /><Chispas x={1130} y={676} t={t} s={k > 1.9 && k < 2.7 ? 1.4 : 0} /></g> },
  { a: "s08e", o: 4.7, set: (t) => <Local t={t} nueve />, act: (t, k) => [
      tu({ x: mx(420, 560, rr(k, 0.9, 1.5)), y: 930, ...(k < 0.8 ? G.cruz : G.arriba(t)), emo: k < 0.8 ? "sorpresa" : "feliz", mira: [2, 2], salto: k > 0.8 ? Math.abs(Math.sin(k * 6)) * 50 : 0 }),
      ch({ x: mx(1640, 1500, rr(k, 0.9, 1.5)), y: 930, flip: true, ...(k < 0.8 ? G.cabeza : G.arriba(t)), emo: "sorpresa", mira: [2, 2], salto: k > 0.8 ? Math.abs(Math.sin(k * 6 + 1)) * 50 : 0 })], frente: (t) => <MesaTel t={t} suena={1} /> },

  // ---------- s09 LA PRIMERA LLAMADA ----------
  { a: "s09", set: (t) => <Cuarto t={t} />, act: (t, k) => [ju({ x: 1000, y: 940, bD: { h: 146, c: 52 }, manoD: <Bocina col="#3FB8F0" rot={-4} />, bI: { h: -40 - 20 * Math.sin(t * 5), c: -40 }, emo: k < 2.4 ? "preocupado" : "feliz", ladeo: Math.sin(t * 3) * 5 })] },
  { a: "s09a", o: 2.7, set: (t) => <Local t={t} nueve />, act: (t, k) => [
      ch({ x: 1130, y: 930, flip: true, bD: { h: 140, c: 50 }, manoD: <Bocina rot={k < 0.9 ? 176 : mx(176, -4, rr(k, 0.9, 1.3))} />, emo: k < 1.2 ? "feliz" : "sorpresa", ladeo: 6 }),
      tu({ x: 760, y: 930, bD: { h: mx(80, 122, rr(k, 0.4, 0.9)), c: -8 + 10 * Math.sin(t * 12) }, emo: k < 1.2 ? "enojado" : "preocupado", mira: [2, 0] })], frente: (t) => <MesaTel t={t} sin={1} /> },
  { a: "s09b", set: (t) => <Local t={t} nueve />, act: (t, k) => [
      tu({ x: 720, y: 930, bD: { h: 146, c: 52 }, manoD: <Bocina rot={-4} />, bI: k > 3 ? { h: 30, c: 120 } : { h: -40 - 20 * Math.sin(t * 6), c: -40 }, frenteI: true, emo: k < 1.2 ? "orgullo" : k < 3 ? "preocupado" : "feliz" }),
      ch({ x: 1160, y: 930, flip: true, ...(k < 3 ? { bD: { h: 40, c: 120 }, bI: { h: 30, c: 110 }, frenteI: true } : G.arriba(t)), emo: k < 3 ? "preocupado" : "feliz", mira: [2, 0], inclina: 8 })], frente: (t) => <MesaTel t={t} sin={0} /> },
  { a: "s09c", set: (t) => <Cuarto t={t} />, act: (t) => [ju({ x: 1000, bD: { h: 146, c: 52 }, manoD: <Bocina col="#3FB8F0" rot={-4} />, bI: { h: -150 - 10 * Math.sin(t * 10), c: -10 }, emo: "feliz", salto: Math.abs(Math.sin(t * 7)) * 26 })] },
  { a: "s09d", set: (t) => <Local t={t} nueve />, act: (t, k) => [
      tu({ x: 560, y: 930, bD: { h: mx(140, 62, rr(k, 0.2, 1.4)), c: mx(50, 6, rr(k, 0.2, 1.4)) }, manoD: k < 1.5 ? <Bocina /> : undefined, emo: k < 1.6 ? "sorpresa" : "feliz", mira: [2, 0] }),
      ch({ x: 1530, y: 790, flip: true, sombra: false, ...BAILA(t), emo: "feliz" })], frente: (t, k) => <g><MesaTel t={t} sin={k < 1.5 ? 0 : -1} n={3} /><CajaC x={1530} y={940} w={260} h={150} i={1} /></g> },
  { a: "s09d", o: 3.7, set: (t) => <Local t={t} nueve />, act: (t, k) => { const c = rr(k, 0.9, 1.15); return [
      tu({ x: 640, ...(k < 1.1 ? G.arriba(t) : { bI: { h: -150, c: -60 }, bD: { h: 150, c: 60 }, frenteI: true }), emo: k < 1.1 ? "feliz" : "sorpresa", mira: [2, 1] }),
      ch({ x: 1180, y: mx(790, 900, c), sombra: false, flip: true, ...(k < 0.9 ? BAILA(t) : { bD: { h: 60, c: 60 }, bI: { h: -60, c: -60 } }), emo: k < 0.9 ? "feliz" : "sorpresa", mira: k > 1 ? [0, 3] : [0, 0], rubor: k > 1.4 ? 1 : 0 })]; },
    frente: (t, k) => <g><CajaC x={1180} y={945} w={280} h={mx(152, 82, rr(k, 0.9, 1.15))} i={1} abierta={k > 1} />{k > 0.95 && k < 2 && <Humo x={1180} y={900} t={t} n={7} s={1.3} />}{k > 1 && [0, 1, 2].map((i) => <Tornillo key={i} x={1030 + i * 150 + (i - 1) * 60 * cl((k - 1) * 3)} y={965} />)}</g> },

  // ---------- s10 ARMADAS A MANO ----------
  { a: "s10a", set: (t) => <TallerG t={t} />, act: (t, k) => [
      tu({ x: 480, y: 930, ...G.trabaja(t), manoD: <Desarm />, emo: "orgullo", mira: [1, 2] }),
      ya({ x: 1190, y: 930, flip: true, bD: { h: 74 + 14 * Math.sin(t * 6), c: 8 }, manoD: <g transform="rotate(-80)"><rect x={-6} y={-60} width={12} height={70} rx={4} fill="#C98A48" {...O} strokeWidth={3} /><path d="M -14 -60 L 14 -60 L 8 -92 L -8 -92 Z" fill={COLS[2]} {...O} strokeWidth={3} /></g>, emo: "feliz", mira: [1, 1] }),
      ch({ x: 1610, y: 930, flip: true, bD: { h: 50, c: 90 }, inclina: 10 + 5 * Math.sin(t * 5), boca: k % 2.4 > 1.2 ? 0.5 : 0, emo: k % 2.4 > 1.2 ? "sorpresa" : "feliz" })],
    frente: (t, k) => <g><MesaF x={330} w={1360} col="#FFD23A" /><NaveP x={830} y={750} s={1.05} t={t} col={COLS[2]} sinPintar={1 - rr(k, 0.4, 5)} /><NaveP x={1370} y={750} s={0.7} t={t} col={COLS[1]} />{k % 2.4 > 1.2 && <g opacity={0.8}>{[0, 1, 2, 3].map((i) => <circle key={i} cx={1330 - md(t * 160 + i * 40, 150)} cy={600 + i * 16} r={9 + i * 3} fill="#FFF3D0" stroke={TINTA} strokeWidth={3} />)}</g>}</g> },
  { a: "s10b", ver: [880, 500, 500, 450], set: (t) => <Cuarto t={t} noche />, act: (t, k) => [ju({ x: mx(700, 560, rr(k, 0.8, 1.2)), ...(k < 2.6 ? { bD: { h: 140, c: 60 }, bI: { h: -140, c: -60 }, frenteI: true } : G.senala(t)), emo: k < 4 ? "sorpresa" : "feliz", inclina: k < 2.4 ? -10 : 0, mira: [2, k < 2 ? -3 : 1] })],
    frente: (t, k) => { const y = mx(-60, 940, rr(k, 0.2, 2)); return <g>{k < 2.4 && <Humo x={1080} y={960} t={t} n={9} s={1.5} />}<NaveP x={1080} y={y} s={1.75} t={t} col={COLS[0]} rot={Math.sin(t * 4) * 5 * (1 - rr(k, 1.4, 2.1))} fuego={k < 2} />{k > 2.6 && <g transform={`translate(1290 ${860 + Math.sin(t * 5) * 3})`}><rect x={-70} y={-60} width={140} height={74} rx={8} fill="#FFF07A" {...O} /><path d="M 0 14 L 0 84" {...O} strokeWidth={9} /><circle cx={-30} cy={-24} r={20} fill="#3F6FE8" {...O} strokeWidth={4} /><path d="M 10 -34 L 52 -34 M 10 -14 L 40 -14" stroke="#7A5AC0" strokeWidth={7} /></g>}</g>; } },
  { a: "s10c", set: (t) => <TallerG t={t} />, act: (t, k) => [
      ya({ x: 1100, y: 930, flip: true, ...(k < 1.4 ? { bD: { h: 60, c: 40 }, inclina: 14 } : { bD: { h: 40, c: 104 + 8 * Math.sin(t * 7) }, bI: { h: -42, c: 104 } }), emo: k < 1.2 ? "pensando" : "preocupado" }),
      tu({ x: 580, y: 930, ...G.trabaja(t), manoD: <Desarm />, emo: k > 1.6 ? "sorpresa" : "neutral", mira: k > 1.6 ? [2, 0] : [1, 2] })], frente: (t) => <g><MesaF x={420} w={920} col="#FFD23A" /><NaveP x={850} y={750} t={t} col={COLS[2]} /></g> },
  { a: "s10d", set: (t) => <TallerG t={t} />, act: (t, k) => [
      tu({ x: 620, y: 930, ...(k < 1.6 ? G.senala(t) : { bD: { h: 110 + 8 * Math.sin(t * 5), c: 40 }, bI: { h: -42, c: 104 } }), emo: k < 1.6 ? "enojado" : "orgullo" }),
      ya({ x: 1160 + 90 * Math.sin(k * 2), y: 1000, flip: Math.cos(k * 2) < 0, inclina: 24, paso: t * 1.2, bD: { h: 40 + 20 * Math.sin(t * 9), c: 10 }, bI: { h: 20 - 20 * Math.sin(t * 9), c: 10 }, emo: "pensando", mira: [1, 3] })], frente: (t) => <g><g transform="translate(-330 0)"><MesaF x={420} w={360} col="#FFD23A" /></g><NaveP x={270} y={750} t={t} col={COLS[2]} s={0.9} /></g> },
  { a: "s10e", set: (t) => <TallerG t={t} />, act: (t, k) => [
      tu({ x: 480, ...(k < 2 ? G.cintura : RIE(t, 2)), emo: k < 2 ? "pensando" : "feliz" }),
      ch({ x: 900, ...(k < 1.8 ? { bD: { h: 150, c: 60 + 12 * Math.sin(t * 9) } } : { bD: { h: 24, c: 100 + 9 * Math.sin(t * 15) }, bI: { h: -60, c: -20 }, ladeo: Math.sin(t * 8) * 8 }), emo: "feliz" }),
      ya({ x: 1330, flip: true, ...(k < 2 ? G.cruz : RIE(t)), emo: k < 2 ? "neutral" : "feliz" })], frente: (t) => <NaveP x={1650} y={960} s={1.1} t={t} col={COLS[3]} /> },
  { a: "s10f", set: (t) => <TallerG t={t} />, act: (t) => [
      ya({ x: 420, y: 900, sentado: true, ...CTRL(t), manoI: <Control dx={57} cable={false} col="#B07AF5" />, emo: "feliz", boca: 0.3 + 0.3 * Math.sin(t * 8), mira: [2, 0] }), ch({ x: 780, y: 900, sentado: true, ...CTRL(t, 2), manoI: <Control dx={57} cable={false} />, emo: "enojado", mira: [2, 0], inclina: Math.sin(t * 5) * 9 }),
      xx(1, ENS[0], { x: 1110, y: 900, sentado: true, ...CTRL(t, 4), manoI: <Control dx={57} cable={false} col="#5CD070" />, emo: "sorpresa", mira: [2, 0] })], frente: (t) => <g><MesaF x={1290} w={480} y={790} col="#FF8AC0" /><TeleC x={1470} y={792} w={280} h={190} col="#FFF"><Juego w={280} h={190} t={t} /></TeleC><NaveP x={1710} y={792} s={0.75} t={t} col={COLS[4]} /></g> },
  { a: "s10f", o: 4, set: (t) => <TallerG t={t} />, act: (t, k) => [
      tu({ x: 680, ...(k < 2.4 ? { bD: { h: 90 + 14 * Math.sin(t * 10), c: 0 }, bI: { h: -42, c: 104 } } : { ...G.da, manoD: <Control dx={20} cable={false} /> }), emo: k < 2.4 ? "enojado" : "orgullo", boca: k < 2.4 ? 0.4 + 0.4 * Math.sin(t * 12) : 0 }),
      xx(1, ENS[2], { x: 1190, flip: true, ...(k < 2.4 ? { ...G.trabaja(t), manoD: <path d="M -16 -70 L 16 -70 L 10 6 L -10 6 Z" fill="#FFD23A" {...O} /> } : G.pecho), emo: k < 2.4 ? "sorpresa" : "feliz", rubor: 1 })], frente: (t) => <g><NaveP x={1560} y={960} s={1.1} t={t} col={COLS[1]} /></g> },

  // ---------- s11 EL PRECIO ----------
  { a: "s11a", set: (t) => <Cuarto t={t} />, act: (t, k) => [
      ju({ x: 660, y: 930, ...(k < 1.5 ? { bD: { h: 70 + 20 * Math.sin(t * 14), c: 10 }, bI: { h: 60 - 20 * Math.sin(t * 14), c: 10 }, frenteI: true } : G.arriba(t)), emo: k < 1.5 ? "sorpresa" : "feliz", mira: [2, 1], salto: k > 1.6 ? Math.abs(Math.sin(t * 7)) * 26 : 0 }),
      xx(1, PAPA, { x: 1500, flip: true, bD: { h: 60, c: 70 }, manoD: <Hoja />, emo: k < 1.6 ? "neutral" : "sorpresa", mira: [1, 2] })],
    frente: (t, k) => <g><NaveP x={1010} y={mx(960, 800, rr(k, 1.3, 2))} s={1.1} t={t} col={COLS[0]} /><CajaC x={1010} y={985} w={350} h={250} i={0} abierta />{k > 1.3 && k < 2.6 && <Chispas x={1010} y={600} t={t} s={2.2} />}</g> },
  { a: "s11a", o: 3.7, ver: [760, 640, 700, 330], set: (t) => <Miami t={t} />, act: (t, k) => [xx(1, PAPA, { x: 480, bD: { h: 66, c: 56 }, manoD: <Hoja />, bI: k > 1.5 ? G.cabeza.bI : { h: -20, c: 0 }, frenteI: true, emo: k < 1.4 ? "pensando" : "sorpresa", mira: k % 1.6 < 0.8 ? [2, 1] : [1, 2] })],
    frente: (t) => <g><Carro x={1100} y={975} s={1.15} col="#22B8A0" t={t} /><g transform={`translate(1130 700) rotate(${Math.sin(t * 2) * 4})`}><path d="M 0 -50 L 0 -4" {...O} /><rect x={-86} y={-4} width={172} height={84} rx={8} fill="#FFF07A" {...O} strokeWidth={6} /><text y={58} textAnchor="middle" fontFamily={FB} fontSize={46} fill="#E8404A">$4,900</text></g></g> },
  { a: "s11b", set: (t) => <CuartoPuf t={t} x={1390} y={1010} />, act: (t, k) => [
      ju({ x: 700, ...G.abraza, emo: "feliz", ladeo: 12 + 4 * Math.sin(t * 5) }), xx(1, PAPA, { x: 1380, y: mx(940, 1010, rr(k, 1, 1.5)), flip: true, sentado: k > 1.2, silla: false, bD: { h: 60, c: 70 }, manoD: <Hoja />, bI: { h: -150, c: -60 }, frenteI: true, emo: k < 1 ? "sorpresa" : "triste" })], frente: (t) => <NaveP x={850} y={955} s={1.25} t={t} col={COLS[0]} /> },
  { a: "s11c", set: (t) => <Cuarto t={t} noche />, act: (t, k) => [ju({ x: 800, y: 930, bD: { h: 74 + 16 * Math.sin(t * 6), c: 16 }, manoD: Math.sin(t * 6) > -0.3 ? <Moneda /> : undefined, bI: { h: -20, c: 70 }, emo: k < 2.6 ? "pensando" : "feliz", mira: [2, 2] })],
    frente: (t, k) => <g><MesaF x={880} w={420} y={780} col="#FF9A5A" /><g transform={`translate(1060 780) rotate(${Math.sin(t * 6) * 3})`}><path d="M -46 -8 L -46 4 M 46 -8 L 46 4" {...O} strokeWidth={18} /><ellipse cy={-64} rx={96} ry={62} fill="#FF7AB8" {...O} strokeWidth={6} /><circle cx={-84} cy={-76} r={36} fill="#FF7AB8" {...O} /><ellipse cx={-108} cy={-70} rx={14} ry={17} fill="#FF5AA0" {...O} strokeWidth={4} /><circle cx={-86} cy={-90} r={6} fill={TINTA} /><rect x={-24} y={-128} width={48} height={9} fill={TINTA} /></g>{k > 0 && <g transform="translate(1230 780)">{Array.from({ length: Math.min(8, 1 + Math.floor(k * 2)) }, (_, i) => <Moneda key={i} y={-10 - i * 13} />)}</g>}</g> },
  { a: "s11c", o: 4.3, set: (t) => <Cuarto t={t} />, act: (t, k) => [
      xx(1, AMI[0], { x: 300, bD: { h: 150, c: 50 }, bI: { h: -150, c: -50 }, frenteI: true, emo: "sorpresa", boca: 0.7, salto: Math.abs(Math.sin(t * 6)) * 24 }), xx(2, AMI[1], { x: 580, ...G.senala(t), emo: "sorpresa", boca: 0.5 + 0.3 * Math.sin(t * 7) }),
      ju({ x: 1330, flip: true, ...(k < 2.8 ? G.cintura : { bD: { h: 60, c: 100 }, bI: { h: -42, c: 104 } }), emo: "orgullo", ladeo: Math.sin(t * 3) * 6 }), xx(3, AMI[2], { ...camina(t, S("s11c") + 5.4, S("s11c") + 7, 60, 800), ...(k > 3 ? G.cabeza : {}), emo: "sorpresa" })], frente: (t) => <g><NaveP x={1060} y={985} s={1.35} t={t} col={COLS[0]} /></g> },
  { a: "s11d", set: (t) => <Banco t={t} />, act: (t, k) => [
      ba({ x: 640, y: 900, sentado: true, ...(k < 2 ? { bD: { h: 60, c: 80 } } : G.cabeza), manoD: <Hoja />, emo: k < 1.6 ? "pensando" : "sorpresa", mira: [2, 0], sudor: k > 2 ? 1 : 0 }),
      xx(1, BAN2, { ...camina(t, S("s11d"), S("s11d") + 1.6, 1750, 1420), ...(k > 1.8 ? { bD: { h: 90, c: 0 } } : {}), emo: k > 1.8 ? "sorpresa" : "neutral" })], frente: (t) => <g><Mostr x={760} w={460} y={770} col="#C0522E" /><NaveP x={990} y={772} s={0.95} t={t} col={COLS[4]} /></g> },
  { a: "s11d", o: 3.5, set: (t) => <TallerG t={t} />, act: (t) => [
      ch({ ...camina(t, S("s11d") + 3.3, S("s12") + 0.2, 200, 820), ...G.cargar, manoD: <CajaM i={0} />, emo: "feliz" }), tu({ ...camina(t, S("s11d") + 3.3, S("s12") + 0.2, 560, 1190), ...G.cargar, manoD: <CajaM i={2} />, emo: "orgullo" })], frente: () => <g><CajaC x={1560} y={960} w={230} h={170} i={1} /><CajaC x={1570} y={790} w={210} h={150} i={3} /></g> },

  // ---------- s12 CRECE ----------
  { a: "s12a", set: (t) => <TallerG t={t} />, act: (t) => [0, 1, 2, 3].map((i) => xx(i, ENS[i], { x: 300 + i * 420, y: 930, bD: { h: 74 + 16 * Math.sin(t * 5), c: 10 }, bI: { h: -60 + 16 * Math.sin(t * 5), c: -10 }, yaw: Math.sin(t * 5) * 0.7, emo: i % 2 ? "feliz" : "orgullo" })), frente: (t) => <g>{[0, 1, 2, 3].map((i) => { const k = md(t * 0.8 + i * 0.01, 1), q = rr(k, 0.2, 0.8); return <NaveP key={i} x={90 + (i + q) * 420} y={790 - Math.sin(q * Math.PI) * 40} s={0.72} t={t} col={COLS[md(i - Math.floor(t * 0.8), 6)]} />; })}<MesaF x={-60} w={2040} y={790} col="#FFD23A" /></g> },
  { a: "s12a", o: 3.1, set: (t) => <TallerG t={t} />, act: (t, k) => { const g = k > 1.9; return [
      tu({ ...camina(t, S("s12a") + 2.9, S("s12a") + 4.95, 380, 860), ...(g ? { bD: { h: 120, c: 20 }, bI: { h: -120, c: -20 } } : { bD: { h: 60, c: 70 }, manoD: <Hoja /> }), emo: g ? "sorpresa" : "pensando", mira: g ? [0, 0] : [1, 3], inclina: g ? -14 : 4 }),
      xx(1, ENS[4], { x: mx(1640, 1290, cl(k / 1.9)), flip: true, paso: g ? null : t * 1.7, bD: { h: 72, c: 8 }, bI: { h: 60, c: 14 }, frenteI: true, emo: g ? "sorpresa" : "feliz" })]; },
    frente: (t, k) => { const x = mx(1410, 1060, cl(k / 1.9)); return <g><path d={`M ${x + 90} 950 L ${x + 90} 740`} {...O} strokeWidth={13} /><rect x={x - 110} y={905} width={220} height={24} rx={6} fill="#3F6FE8" {...O} /><circle cx={x - 70} cy={950} r={22} fill="#FFD23A" {...O} /><circle cx={x + 70} cy={950} r={22} fill="#FFD23A" {...O} />{[0, 1, 2].map((i) => <CajaC key={i} x={x + Math.sin(t * 9 + i) * i * 3 - (k > 1.9 ? 60 * i * cl((k - 1.9) * 2) : 0)} y={905 - i * 104 + (k > 1.9 ? i * 80 * cl((k - 1.9) * 2) ** 2 : 0)} w={150} h={104} i={i} rot={k > 1.9 ? -i * 24 * cl((k - 1.9) * 2) : 0} />)}</g>; } },
  { a: "s12b", full: (t, k) => <RevistaF t={t} k={k} /> },
  { a: "s12c", set: (t) => <TallerG t={t} />, act: (t, k) => [
      ch({ x: 1130, flip: true, bD: { h: 56, c: 96 + 8 * Math.sin(t * 7) }, manoD: <Rebanada />, bI: { h: -42, c: 104 }, emo: "pensando", mira: [1, -1] }), tu({ x: 680, ...(k < 2.8 ? { bD: { h: 146, c: 52 } } : G.pecho), manoD: k < 2.8 ? <Bocina rot={-4} /> : undefined, emo: k < 3 ? "neutral" : "feliz" }),
      xx(1, ENS[3], { ...camina(t, S("s12c"), S("s12c") + 3.8, 1900, 1480), ...G.cargar, manoD: <CajaM i={2} />, emo: "feliz" })], frente: (t) => <g><MesaF x={120} w={400} col="#5CD070" /><TelF x={230} y={750} t={t} suena /><TelF x={420} y={750} t={t + 0.7} suena col="#FFD23A" /></g> },
  { a: "s12e", set: (t) => <TallerG t={t} />, act: (t, k) => [
      ch({ x: 960, bD: { h: 60, c: k < 1.8 ? 70 : 100 }, manoD: <Rebanada />, bI: { h: -40 - 14 * Math.sin(t * 7), c: -40 }, emo: k < 1.4 ? "triste" : "preocupado", ladeo: 7, sudor: 1 }), tu({ x: 540, ...(k < 1.6 ? G.pecho : { bD: { h: 92, c: 10 + 8 * Math.sin(t * 9) } }), emo: "feliz" })],
    frente: (t) => <g><MesaF x={1200} w={640} col="#5CD070" />{[0, 1, 2].map((i) => <TelF key={i} x={1310 + i * 210} y={750} t={t + i * 0.5} suena col={["#FF5A6A", "#FFD23A", "#3FB8F0"][i]} />)}</g> },
  { a: "s12f", set: (t) => <TallerG t={t} />, act: (t, k) => [
      xx(1, TELE, { ...camina(t, S("s12f") + 1, S("s12f") + 2.6, 620, 980), ...(k > 2.8 ? G.senala(t) : { bD: { h: 50, c: 90 } }), emo: "orgullo", boca: 0.3 + 0.3 * Math.sin(t * 9) }), tu({ x: 340, ...G.cruz, emo: "orgullo", ladeo: 5 * Math.sin(t * 2) }), xx(2, ENS[1], { x: 1370, flip: true, ...G.cargar, manoD: <CajaM />, emo: "feliz" }), xx(3, ENS[2], { x: 1680, flip: true, ...(k > 3.2 ? G.arriba(t) : G.trabaja(t)), emo: "feliz" })] },
  { a: "s12f", o: 4.6, set: (t) => <CocinaN t={t} />, act: (t, k) => [
      xx(1, MAMA, { x: 1160, flip: true, ...(k < 2 ? { bD: { h: 74, c: 10 }, manoD: <g><path d="M -50 -8 L 50 -8 Q 44 18 0 18 Q -44 18 -50 -8 Z" fill="#FFF" {...O} /><path d="M -40 -10 Q 0 -46 40 -10 Z" fill="#FF9A3A" {...O} /></g> } : { bD: { h: 60, c: 100 }, bI: { h: 40, c: 100 }, frenteI: true }), emo: k < 1 ? "pensando" : "orgullo", boca: k < 2 ? 0.2 : 0 }),
      tu({ x: 700, ...(k < 2.4 ? { bD: { h: 76, c: 6 } } : G.arriba(t)), emo: k < 1.4 ? "sorpresa" : "feliz", salto: k > 2.4 ? Math.abs(Math.sin(t * 7)) * 20 : 0 })], frente: (t) => <Gato x={420} y={985} t={t} /> },

  // ---------- s13 EL GIGANTE VOLTEA ----------
  { a: "s13a", set: (t) => <OficinaCr t={t} />, act: (t, k) => [te({ ...camina(t, S("s13a") - 0.2, S("s13a") + 2.6, 420, 1000), ...(k > 2.8 ? { bD: { h: 90 + 10 * Math.sin(t * 3), c: 0 }, bI: { h: -42, c: 104 } } : {}), emo: "orgullo" })], frente: (t) => <g transform={`translate(1520 ${960 + Math.sin(t * 2) * 2})`}><PCseria s={1.2} t={t} /></g> },
  { a: "s13a", o: 3.6, set: (t) => <FabricaG t={t} />, act: (t) => [xx(1, TELE, { x: 560, y: 900, ...G.trabaja(t), emo: "neutral", look: { ...ENS[2], corbata: "#3F6FE8" } } as Partial<Actor>), te({ x: 1260, y: 900, flip: true, ...G.cintura, emo: "orgullo", ladeo: Math.sin(t * 2) * 5 })], frente: (t) => <Banda t={t}>{() => <PCseria s={0.9} cara />}</Banda> },
  { a: "s13b", ver: [950, 500, 290, 300], set: (t) => <OficinaCr t={t} />, act: (t, k) => [
      te({ x: 760, bD: { h: 74 + 10 * Math.sin(k * 5), c: k % 1.6 < 1 ? 4 : 40 }, emo: k < 2.6 ? "enojado" : "sorpresa", mira: [2, 2], inclina: 8 }), xx(1, BAN3, { x: 1560, flip: true, bD: { h: 50, c: 90 }, manoD: <Hoja />, emo: k < 3 ? "preocupado" : "triste", sudor: 1 })], frente: (t) => <g><Mostr x={900} w={420} y={790} col="#5A6AF0" /><NaveP x={1090} y={792} s={1.15} t={t} rot={Math.sin(t * 5) * 2} /></g> },
  { a: "s13c", set: (t) => <FabricaG t={t} />, act: (t, k) => [
      te({ x: 1180, y: 900, flip: true, ...(k < 3 ? G.senala(t) : G.arriba(t)), emo: k < 3 ? "enojado" : "feliz", boca: 0.3 + 0.3 * Math.sin(t * 10) }), xx(1, ENS[4], { x: 480, y: 900, bD: { h: 76 + 14 * Math.sin(t * 8), c: 6 }, manoD: <Rodillo />, emo: "preocupado", sudor: 1 })], frente: (t) => <Banda t={t} v={170}>{(i) => <g><PCseria s={0.8} /><path d="M -84 -60 L -126 0 L -78 0 Z M 84 -60 L 126 0 L 78 0 Z M -40 -158 L 0 -216 L 40 -158 Z" fill={COLS[i % 6]} {...O} /></g>}</Banda> },
  { a: "s13d", set: (t) => <TallerG t={t} />, act: (t, k) => [
      ch({ x: 980, flip: true, ...(k < 1.4 ? { bD: { h: 150, c: 60 }, bI: { h: -150, c: -60 }, frenteI: true } : { bD: { h: 40 + 40 * Math.sin(t * 9), c: 60 }, bI: { h: -40 + 40 * Math.sin(t * 9), c: -60 } }), emo: "triste", sudor: 1, lagrima: 1 }), tu({ x: 560, bD: { h: 60, c: 80 }, manoD: <Hoja />, emo: "sorpresa", mira: [1, 2] })], frente: () => <CajaC x={1480} y={960} w={250} h={190} i={2} /> },
  { a: "s13e", set: (t) => <TallerG t={t} />, act: (t, k) => [
      tu({ ...camina(t, S("s13e") + 0.2, S("s13e") + 1.4, 560, 720), ...(k > 1.5 ? (k > 3.6 ? G.arriba(t) : { bD: { h: 60, c: 110 + 14 * Math.sin(t * 7) } }) : G.senala(t)), emo: k < 1.4 ? "pensando" : k < 3.6 ? "orgullo" : "feliz" }), ch({ x: 1140, flip: true, ...(k < 3.4 ? G.cabeza : G.arriba(t)), emo: k < 2 ? "triste" : k < 3.6 ? "sorpresa" : "feliz", salto: k > 3.6 ? Math.abs(Math.sin(t * 7)) * 26 : 0 })], frente: (t) => <NaveP x={1560} y={960} s={1.2} t={t} col={COLS[4]} /> },
  { a: "s13f", full: (t, k) => <BrindisF t={t} k={k} /> },
  { a: "s13f", o: 2.8, set: (t) => <TallerG t={t} />, act: (t, k) => [
      xx(1, ENS[0], { x: 240, ...BAILA(t + 0.4), emo: "feliz" }), tu({ x: 620, bD: { h: 130 + 14 * Math.sin(t * 5), c: 10 }, manoD: <Refresco />, bI: { h: -60 - 30 * Math.sin(t * 7), c: -20 }, emo: "feliz", salto: Math.abs(Math.sin(t * 6)) * 18 }),
      ch({ x: 1010, ...(k < 3 ? BAILA(t) : { bD: { h: 60, c: 100 } }), manoD: <Refresco />, emo: "feliz" }), ya({ x: 1390, flip: true, bD: { h: 130 + 14 * Math.sin(t * 5 + 1), c: 10 }, manoD: <Refresco />, emo: "feliz", ladeo: Math.sin(t * 6) * 8 }), xx(2, ENS[3], { x: 1720, flip: true, ...BAILA(t + 1), emo: "feliz" })], frente: (t) => <Confeti t={t} n={40} /> },

  // ---------- s14 LA LLAMADA DE TEXAS ----------
  { a: "s14a", set: (t) => <TallerG t={t} />, act: (t) => [
      xx(1, ENS[1], { x: 1180, y: 900, flip: true, ...G.trabaja(t), emo: "feliz" }), xx(2, ENS[4], { x: 1540, y: 900, flip: true, ...G.saludo(t), emo: "feliz" }),
      ch({ ...camina(t, S("s14a") - 0.2, S("s14a") + 3.8, 150, 600), y: 960, emo: "orgullo", bI: { h: -150 + 14 * Math.sin(t * 9), c: 0 } }), tu({ ...camina(t, S("s14a") - 0.2, S("s14a") + 3.8, 470, 930), y: 960, emo: "orgullo", yaw: 0.6 })] },
  { a: "s14a", o: 4, set: (t) => <TallerG t={t} />, act: (t) => [...[0, 1, 2, 3, 4].map((i) => xx(i, ENS[i], { x: 200 + i * 380, y: 890, ...(i % 2 ? G.arriba(t + i) : G.trabaja(t + i)), emo: "feliz" })), ya({ x: 960, y: 890, ...G.senala(t), emo: "orgullo" })].filter((a) => a.q !== "x2"), frente: (t) => <Banda t={t} v={150}>{(i) => <NaveP s={0.85} t={t} col={COLS[i % 6]} />}</Banda> },
  { a: "s14b", set: (t) => <CocinaN t={t} />, act: (t, k) => [tu({ x: 760, y: 930, bD: { h: 60 + 8 * Math.sin(t * 3), c: 60 }, manoD: k < 3.2 ? <g transform="scale(1.1)"><rect x={-36} y={-80} width={72} height={96} rx={16} fill="#A8F0FF" {...O} /><rect x={-38} y={-94} width={76} height={18} rx={5} fill="#FF7A4A" {...O} /><Moneda y={2} s={0.7} /></g> : <Moneda s={1.4} />, emo: k < 3 ? "feliz" : "pensando", mira: [1, 2], ladeo: 6 })], frente: () => <MesaF x={620} w={700} col="#5CB8F0" /> },
  { a: "s14b", o: 3.1, set: (t) => <TallerG t={t} />, act: (t, k) => [
      xx(1, ENS[0], { x: 1000, ...G.saludo(t), emo: "feliz" }), xx(2, ENS[3], { x: 1310, flip: true, ...G.saludo(t + 0.5), emo: "feliz" }), xx(3, TELE, { x: 1620, flip: true, ...G.arriba(t), emo: "feliz" }), tu({ x: 480, ...(k < 1.6 ? G.saludo(t) : { bD: { h: 30, c: 116 } }), emo: k < 1.4 ? "feliz" : "preocupado", sudor: k > 1.4 ? 1 : 0, mira: [2, 0] })] },
  { a: "s14c", set: (t) => <TallerG t={t} />, act: (t, k) => [
      tu({ x: 560, ...(k < 2 ? { bD: { h: 60, c: 60 + 10 * Math.sin(t * 9) } } : G.cabeza), manoD: <Hoja />, emo: k < 2 ? "pensando" : "preocupado", sudor: 1 }), ch({ x: 1330, flip: true, bD: { h: 40 + 50 * Math.abs(Math.sin(t * 5)), c: 40 }, bI: { h: -40 - 50 * Math.abs(Math.sin(t * 5)), c: -40 }, emo: "preocupado", sudor: 1 })],
    frente: (t) => <g>{[0, 1, 2, 3].map((i) => <CajaC key={i} x={950 + Math.sin(t * 3 + i) * i * 5} y={980 - i * 128} w={190} h={128} i={i} />)}</g> },
  { a: "s14c", o: 2.7, full: (t, k) => <Globo t={t} k={k} /> },
  { a: "s14c", o: 5.6, set: (t) => <FabricaG t={t} />, act: (t) => [te({ ...camina(t, S("s14c") + 5.4, S("s14d") + 0.2, 500, 1160), y: 900, emo: "orgullo", yaw: 0.6 }), xx(1, ENS[2], { x: 1540, y: 900, flip: true, ...G.trabaja(t), emo: "neutral" })], frente: (t) => <Banda t={t} v={260} n={11}>{(i) => i % 2 ? <PCseria s={0.7} /> : <g><rect x={-70} y={-110} width={140} height={110} fill={COLS[i % 6]} {...O} /><rect x={-14} y={-110} width={28} height={36} fill="#FFF" /></g>}</Banda> },
  { a: "s14d", set: (t) => <TallerG t={t} />, act: (t, k) => [
      ch({ x: 1000, y: 930, flip: true, bD: { h: 40, c: 100 }, ladeo: k > 1.4 ? 14 : 0, emo: k < 2.4 ? "pensando" : "sorpresa", mira: [2, 0], inclina: k > 1.4 ? 12 : 0 }), tu({ x: 690, y: 930, ...(k < 0.9 ? { bD: { h: 60, c: 10 } } : { bD: { h: 146, c: 52 } }), manoD: k > 0.9 ? <Bocina col="#3A3A6A" rot={-4} /> : undefined, emo: k < 2.2 ? "neutral" : "sorpresa" })],
    frente: (t, k) => <g><MesaF x={540} w={760} col="#5CD070" /><TelF x={850} y={750} t={t} suena={k < 0.9} sin={k > 0.9} col="#3A3A6A" />{Array.from({ length: 7 }, (_, i) => { const q = cl((k - 1.5 - i * 0.07) / 0.6); return <g key={i} transform={`translate(${1190 + q * (90 + i * 34)} ${748 - i * 26 + q * q * (190 + i * 26)}) rotate(${q * (50 + i * 40)})`}><rect x={-66} y={-26} width={132} height={26} rx={4} fill={COLS[i % 6]} {...O} strokeWidth={4} /><path d="M -56 -8 L 56 -8" stroke="#FFF" strokeWidth={5} /></g>; })}</g> },

  // ---------- s15 LA FIRMA ----------
  { a: "s15a", set: (t) => <SalaTx t={t} />, act: (t, k) => [
      ch({ look: CHIC, ...camina(t, S("s15a") - 0.2, S("s15a") + 2.6, 60, 380), y: 960, emo: k > 2.6 ? "sorpresa" : "preocupado", mira: [1, -2] }), tu({ ...camina(t, S("s15a") - 0.2, S("s15a") + 2.4, 330, 760), y: 960, ...(k > 2.5 ? { bD: { h: 72, c: 4 + 12 * Math.sin(t * 9) } } : {}), emo: "pensando" }),
      te({ x: 1240, y: 960, flip: true, ...(k > 2.5 ? { bD: { h: 62, c: 4 - 12 * Math.sin(t * 9) } } : G.saludo(t)), emo: "feliz" })] },
  { a: "s15a", o: 4, set: (t) => <SalaTx t={t} />, act: (t, k) => [
      ch({ look: CHIC, x: 300, bD: { h: 40, c: 100 }, emo: k > 1 ? "sorpresa" : "preocupado", mira: [2, 2] }), tu({ x: 640, ...G.cruz, emo: k > 1 ? "sorpresa" : "pensando", mira: [2, 2] }), te({ x: 1330, flip: true, bD: { h: mx(130, 62, rr(k, 0.4, 1)), c: 0 }, bI: { h: mx(110, 52, rr(k, 0.4, 1)), c: 0 }, frenteI: true, emo: "orgullo", inclina: 8 * rr(k, 0.4, 1) })],
    frente: (_t, k) => { const y = mx(480, 806, rr(k, 0.4, 1) ** 2); return <MesaTx><g transform={`translate(1010 ${y})`}><path d="M -150 -90 L 130 -90 L 160 0 L -180 0 Z" fill="#FFF" {...O} strokeWidth={6} /><path d="M -180 0 L 160 0 L 160 30 L -180 30 Z" fill="#E6D8FF" {...O} strokeWidth={6} />{[8, 16, 23].map((q) => <path key={q} d={`M -176 ${q} L 156 ${q}`} stroke="#8A6AF0" strokeWidth={3} />)}{[0, 1, 2].map((i) => <path key={i} d={`M ${-124 - i * 9} ${-70 + i * 22} L ${90 + i * 8} ${-70 + i * 22}`} stroke="#8A9AD8" strokeWidth={8} />)}</g>{k > 0.95 && k < 1.9 && <Humo x={1010} y={830} n={6} t={k * 1.4} s={0.9} />}</MesaTx>; } },
  { a: "s15b", set: (t) => <SalaTx t={t} />, act: (t, k) => [
      tu({ x: 600, bD: { h: 30, c: 118 }, bI: { h: 14, c: 90 }, frenteI: true, emo: k < 3 ? "pensando" : "preocupado" }), te({ x: 1240, flip: true, ...(k < 3.4 ? G.habla(t, 1.3) : { bD: { h: 18, c: 120 } }), bI: k > 3.4 ? { h: -150, c: -10 } : { h: -30, c: -20 }, emo: k < 3.4 ? "feliz" : "orgullo" })], frente: (t) => <MesaTx><NaveP x={920} y={820} t={t} s={0.95} /></MesaTx> },
  { a: "s15c", set: (t) => <SalaTx t={t} />, act: (t) => [
      ch({ look: CHIC, x: 600, bD: { h: 60, c: 110 + 12 * Math.sin(t * 11) }, manoD: <path d="M -12 -30 L 14 -34 L 20 30 L 2 48 L -14 30 Z" fill="#3F6FD8" {...O} strokeWidth={4} />, emo: "triste", sudor: 1, inclina: 8 }), tu({ x: 980, flip: true, bD: { h: 40, c: 70 }, manoD: <Pluma />, emo: "preocupado", yaw: 0.6 })], frente: () => <MesaTx><g transform="translate(1180 816)"><Contrato /></g></MesaTx> },
  { a: "s15d", ver: [225, 60, 1470, 640], set: (t) => <SalaTx t={t} />, act: (t, k) => [tu({ x: 960, bD: { h: 56 + 4 * Math.sin(t * 14), c: 84 }, manoD: <Pluma rot={8} />, bI: { h: -20, c: 100 }, emo: k < 2 ? "pensando" : "triste", mira: k < 0.9 ? [1, 2] : [0, -2] })],
    frente: (t, k) => <g><MesaTx />{[0, 1, 2].map((i) => { const q = rr(k, 0.8 + i * 1.05, 1.2 + i * 1.05), x = [430, 960, 1490][i], y = [380, 190, 380][i]; return q > 0 && <g key={i} transform={`translate(${x} ${y + Math.sin(t * 2 + i) * 8}) scale(${q})`}><ellipse rx={200} ry={136} fill="#FFF" {...O} strokeWidth={7} />{i === 0 && <g><circle cy={-12} r={56} fill="#151515" /><path d="M -34 -20 q 12 -20 24 0 M 10 -20 q 12 -20 24 0" fill="none" stroke="#FFF" strokeWidth={7} strokeLinecap="round" /><path d={`M -24 6 Q 0 ${40 + Math.sin(t * 15) * 8} 24 6 Z`} fill="#FF5A6A" stroke="#FFF" strokeWidth={5} /><path d="M -50 80 L -30 46 L 30 46 L 50 80 Z" fill="#A8622E" {...O} /></g>}{i === 1 && <g><rect x={-120} y={-70} width={240} height={140} rx={8} fill="#3A2E8A" {...O} /><Planeta x={-50} y={0} s={0.6} /><Ovni x={60} y={6} s={0.42} t={t} /></g>}{i === 2 && <g transform="translate(0 50)"><TelF s={1.3} t={t} /></g>}</g>; })}</g> },
  { a: "s15d", o: 4.4, full: (t, k) => <FirmaF t={t} k={k} /> },
  { a: "s15e", set: (t) => <SalaTx t={t} />, act: (t, k) => [
      ch({ look: CHIC, x: 1080, flip: true, bD: { h: mx(20, 40, rr(k, 1, 1.6)), c: mx(0, 124, rr(k, 1, 1.6)) }, emo: "triste", lagrima: k > 1.6 ? 1 : 0, mira: k < 2.6 ? [0, 3] : [1, 0], ladeo: 6 * Math.sin(t * 1.5) }), tu({ x: 680, ...(k < 2.6 ? G.rasca(t) : { bD: { h: 92, c: 10 + 5 * Math.sin(t * 5) } }), emo: k < 1.6 ? "preocupado" : "triste", mira: [2, 0] }), te({ x: 1620, flip: true, bD: { h: 60, c: 90 }, manoD: <Contrato />, emo: "feliz" })] },

  // ---------- s16 SE APAGA EL TALLER ----------
  { a: "s16a", set: (t) => <TallerG t={t} />, act: (t) => [ya({ x: 520, ...G.trabaja(t), manoD: <Desarm />, emo: "feliz" }), te({ ...camina(t, S("s16a") - 0.2, S("s16a") + 2, 1650, 1240), ...G.saludo(t), emo: "feliz" }), xx(1, ENS[0], { x: 210, ...G.saludo(t), emo: "feliz" })], frente: (t) => <g><MesaF x={640} w={380} col="#FFD23A" /><NaveP x={830} y={750} t={t} col={COLS[1]} /></g> },
  { a: "s16a", o: 2.5, set: (t) => <FabricaG t={t} />, act: (t, k) => [te({ x: 760, y: 900, ...(k < 2.4 ? G.senala(t) : { bD: { h: 60, c: 80 }, manoD: <Hoja /> }), emo: k < 2.4 ? "enojado" : "pensando" }), xx(1, ENS[2], { x: 1340, y: 900, flip: true, ...G.trabaja(t), emo: "neutral" })], frente: (t) => <Banda t={t} v={230} n={10}>{() => <NaveP s={0.8} t={t} col={COLS[3]} />}</Banda> },
  { a: "s16b", o: -0.1, set: (t) => <TallerG t={t} vacio luces={6 - Math.floor(cl((t - S("s16b") - 0.4) / 1.5) * 4)} />, act: (t, k) => [tu({ x: 560, bD: { h: mx(118, 78, rr(k, 0.3, 0.6)), c: 0 }, emo: "triste", mira: [2, -1], lagrima: k > 1 ? 1 : 0 })], frente: (_t, k) => <g transform="translate(790 640)"><rect x={-44} y={-70} width={88} height={140} rx={10} fill="#FFD23A" {...O} strokeWidth={6} /><path d={`M 0 0 L 0 ${mx(-54, 54, rr(k, 0.3, 0.6))}`} {...O} strokeWidth={18} /><circle cy={mx(-54, 54, rr(k, 0.3, 0.6))} r={16} fill="#FF5A6A" {...O} /></g> },
  { a: "s16c", set: (t) => <TallerG t={t} vacio luces={4} />, act: (t, k) => [
      ya({ x: 1060, flip: true, bD: { h: 78, c: 26 + 4 * Math.sin(t * 4) }, manoD: <Tornillo t={t} s={1.4} brilla />, bI: { h: -20, c: 90 }, emo: k < 2.4 ? "orgullo" : "triste", lagrima: k > 2.4 ? 1 : 0 }), tu({ x: 620, ...(k < 2.6 ? G.pecho : G.boca), emo: k < 1.6 ? "sorpresa" : k < 3.4 ? "feliz" : "triste", mira: [2, 0], lagrima: k > 3 ? 1 : 0 })], frente: () => <g><CajaC x={1420} y={970} w={250} h={170} abierta /><g transform="translate(1390 800)"><Desarm rot={12} /></g><Taza2 x={1460} y={806} /></g> },
  { a: "s16d", set: (t) => <TallerG t={t} vacio luces={2} />, act: (t, k) => [ya({ ...camina(t, S("s16d") - 0.2, S("s16d") + 2.8, 1250, 1840), ...G.cargar, manoD: <CajaM />, emo: "triste" }), tu({ x: 420, y: 930, bD: { h: 70, c: 4 + 5 * Math.sin(t * 4) }, emo: "triste", mira: k < 2 ? [2, 0] : [2, 2] })], frente: (t) => <MesaTel t={t} n={3} x={560} /> },
  { a: "s16e", set: (t) => <TallerG t={t} vacio luces={1} />, act: (t, k) => [tu({ x: 900, ...(k < 2.4 ? { bD: { h: 40, c: 60 }, inclina: -5 } : { bD: { h: 60, c: 60 }, manoD: <Rebanada /> }), emo: k < 1.8 ? "triste" : k < 4 ? "pensando" : "feliz", ladeo: 7 * Math.sin(t * 1.4), mira: k < 2.4 ? [-1, -2] : [1, 2], lagrima: k < 3 ? 1 : 0, yaw: k < 2.4 ? -0.4 : 0.4 })],
    frente: () => <g><path d="M -300 -200 L 380 -200 L 380 1300 L -300 1300 Z M 1460 -200 L 2200 -200 L 2200 1300 L 1460 1300 Z" fill="#FF7AA8" {...O} strokeWidth={8} /><rect x={340} y={-200} width={56} height={1500} fill="#FFD23A" {...O} strokeWidth={6} /><rect x={1444} y={-200} width={56} height={1500} fill="#FFD23A" {...O} strokeWidth={6} /><Pizza x={1200} y={965} s={0.9} quita={2} /></g> },

  // ---------- s17 LA VUELTA ----------
  { a: "s17a", full: (t, k) => <Globo t={t} k={k} naves /> },
  { a: "s17a", o: 3, set: (t) => <Vitrina t={t} />, act: (t, k) => [tu({ look: TUV, ...camina(t, S("s17a") + 2.8, S("s17a") + 4.6, 420, 760), ...(k > 1.8 ? { bD: { h: 84, c: 6 } } : {}), emo: k < 2 ? "orgullo" : "triste", mira: [2, 0] }), xx(1, AMI[1], { ...camina(t, S("s17a") + 3, S("s17b"), 1280, 1720), ...G.cargar, manoD: <CajaM />, emo: "feliz" })], frente: (t) => <g><Mostr x={900} w={300} y={790} col="#5A6AF0" /><NaveP x={1050} y={792} t={t} col={COLS[5]} /></g> },
  { a: "s17b", set: (t) => <Cuarto t={t} />, act: (t, k) => [ju({ x: 760, y: 930, bD: { h: 76 + 10 * Math.sin(t * 9), c: 6 }, bI: { h: 60, c: 20 }, frenteI: true, manoD: <g transform={`rotate(${20 * Math.sin(t * 5)})`}><rect x={-14} y={-44} width={92} height={56} rx={5} fill="#22B86A" {...O} /><rect x={6} y={-30} width={30} height={28} fill="#FFD23A" {...O} strokeWidth={3} /></g>, emo: k < 1.8 ? "pensando" : "enojado", mira: [2, 1], sudor: 1 })],
    frente: (t) => <g><MesaF x={900} w={400} y={800} col="#FF9A5A" /><NaveP x={1130} y={802} s={1.2} t={t} on={false} rot={Math.sin(t * 9) * 2} /><Chispas x={1030} y={660} t={t} s={0.9} col="#FF5A6A" /></g> },
  { a: "s17b", o: 4, set: (t) => <Cuarto t={t} noche />, act: (t, k) => [
      ju({ x: 660, ...(k < 2 ? G.arriba(t) : G.cruz), emo: "enojado", ladeo: Math.sin(t * 8) * 6, boca: k < 2 ? 0.6 : 0 }), xx(1, AMI[0], { x: 1230, flip: true, bD: { h: 60 + 30 * Math.sin(t * 5), c: 50 }, bI: { h: -60, c: -40 }, emo: "preocupado", boca: 0.3 + 0.3 * Math.sin(t * 8) })], frente: (t) => <g><NaveP x={950} y={975} s={1.1} t={t} on={false} />{[0, 1, 2].map((i) => <rect key={i} x={1040 + i * 60} y={950 + (i % 2) * 20} width={46} height={30} rx={4} fill={COLS[i + 3]} {...O} strokeWidth={4} transform={`rotate(${i * 20 - 14} ${1060 + i * 60} 960)`} />)}</g> },
  { a: "s17c", set: (t) => <CuartoPuf t={t} x={780} />, act: (t, k) => [ju({ x: 780, y: 1000, sentado: true, silla: false, ...(k < 1.4 ? G.pecho : G.trabaja(t)), manoD: <Desarm />, emo: k < 2 ? "orgullo" : "feliz", mira: k < 1.2 ? [0, 0] : [1, 2] })], frente: (t) => <PiezasP t={t} /> },
  { a: "s17d", set: (t) => <CuartoPuf t={t} x={620} />, act: (t, k) => [
      ju({ x: 620, y: 1000, sentado: true, silla: false, ...G.trabaja(t), manoD: <Desarm />, emo: "pensando", mira: [1, 2] }), tu({ look: TUV, ...camina(t, S("s17d") - 0.2, S("s17d") + 1.4, 1800, 1390), ...(k > 1.6 ? RIE(t) : {}), boca: 0, emo: k < 1.5 ? "sorpresa" : "feliz", lagrima: k > 3 ? 0.8 : 0 })], frente: (t) => <PiezasP t={t} x={-160} /> },
  { a: "s17e", set: (t) => <CuartoPuf t={t} x={620} />, act: (t, k) => [
      tu({ look: TUV, x: 1340, flip: true, ...(k < 2.2 ? { bD: { h: 100, c: 20 + 12 * Math.sin(t * 8) }, manoD: <g><ellipse cy={-6} rx={34} ry={22} fill="none" stroke={TINTA} strokeWidth={17} /><ellipse cy={-6} rx={34} ry={22} fill="none" stroke="#FFD23A" strokeWidth={9} /></g> } : { bD: { h: 40, c: 128 }, bI: { h: 30, c: 110 }, frenteI: true }), emo: k < 2.2 ? "preocupado" : "sorpresa", mira: [1, 2] }),
      ju({ x: 620, y: 1000, sentado: true, silla: false, ...G.trabaja(t), manoD: <Desarm />, emo: "feliz", mira: [1, 2] })], frente: (t) => <PiezasP t={t} x={-160} /> },
  { a: "s17e", o: 4.6, set: (t) => <CuartoPuf t={t} x={680} />, act: (t, k) => [
      ju({ x: 680, y: 1000, sentado: true, silla: false, ...(k < 0.9 ? G.trabaja(t) : k < 2.4 ? { bD: { h: 130, c: 20 }, bI: { h: -130, c: -20 } } : G.rasca(t)), emo: k < 0.9 ? "feliz" : k < 2.4 ? "sorpresa" : "pensando", inclina: k > 0.9 && k < 1.6 ? -14 : 4, mira: [1, 2], salto: k > 0.9 && k < 1.3 ? 40 * Math.sin((k - 0.9) * 7.8) : 0 }),
      tu({ look: TUV, x: 1410, flip: true, ...(k < 1.4 ? G.cabeza : G.cintura), emo: k < 1.4 ? "sorpresa" : "feliz", mira: [1, 2] })], frente: (t, k) => <g><PiezasP t={t} x={-100} />{k > 0.8 && k < 1.7 && <Chispas x={920} y={880} t={t} s={2.6} />}{k > 1 && <Humo x={920} y={880} t={t} n={5} s={0.9} col="#E6DCFF" />}</g> },

  // ---------- s18 LO QUE SE APRENDE ----------
  { a: "s18a", set: (t) => <Playa t={t} />, act: (t) => [ch({ look: CHIV, ...camina(t, S("s18") - 1, S("s18a") + 5, 160, 700), manoD: <Zapato />, emo: "feliz", y: 950 }), tu({ look: TUV, ...camina(t, S("s18") - 1, S("s18a") + 5, 520, 1100), manoD: <Zapato col="#E8503A" />, emo: "orgullo", y: 950 })], frente: (t) => <Pajaro x={400 + (t - S("s18")) * 120} y={220} t={t} vuela /> },
  { a: "s18a", o: 3.9, set: (t) => <Playa t={t} />, act: (t, k) => [tu({ look: TUV, x: 720, y: 950, ...G.habla(t, 1.3), bI: { h: 14, c: 6 }, manoI: <Zapato col="#E8503A" />, emo: k < 2.6 ? "pensando" : "orgullo" }), ch({ look: CHIV, x: 1160, y: 950, flip: true, ...(k < 2 ? { bD: { h: 40, c: 118 } } : G.senala(t)), emo: k < 2 ? "pensando" : "sorpresa" })] },
  { a: "s18b", set: (t) => <Playa t={t} />, act: (t, k) => { const p = k > 1.2 && k < 2.2; return [
      ch({ look: k > 1.8 ? { ...CHIV, pantalon: "#1A6A8A" } : CHIV, x: 1120, y: 960, salto: p ? 44 * Math.sin((k - 1.2) * 3.14) : 0, paso: p ? 0.25 : null, bD: { h: 60 + 30 * Math.sin(t * 8), c: 20 }, bI: { h: -60 - 30 * Math.sin(t * 8), c: -20 }, emo: k < 1.8 ? "feliz" : k < 3.4 ? "sorpresa" : "feliz", mira: k > 1.8 ? [0, 3] : [1, 1] }),
      tu({ look: TUV, x: 660, y: 950, ...(k < 2.8 ? G.habla(t, 1.3) : { bD: { h: 20, c: 118 } }), emo: k < 2.6 ? "orgullo" : "feliz", mira: [2, 0] })]; },
    frente: (t, k) => k > 1.4 && k < 3 ? <g>{Array.from({ length: 16 }, (_, i) => { const q = (k - 1.4) * 1.5; return <path key={i} transform={`translate(${1210 + (rnd(i) - 0.35) * 420 * q} ${940 - rnd(i + 4) * 620 * q + 460 * q * q}) scale(${0.8 + rnd(i)})`} d="M 0 -18 Q 14 4 0 12 Q -14 4 0 -18 Z" fill="#6FD8FF" {...O} strokeWidth={3} />; })}</g> : null },
  { a: "s18c", set: (t) => <Playa t={t} />, act: (t, k) => [tu({ look: TUV, x: 820, y: 950, ...(k < 2.4 ? G.pecho : { bD: { h: 82, c: 6 + 4 * Math.sin(t * 5) }, manoD: k < 3.6 ? <Fajo /> : <Llaves t={t} /> }), emo: k < 2.4 ? "pensando" : k < 3.6 ? "orgullo" : "triste", mira: k > 2.4 ? [2, 1] : [1, 0] }), ch({ look: CHIV, x: 1290, y: 950, flip: true, bD: { h: 30, c: 116 }, emo: k < 3 ? "pensando" : "triste", mira: [2, 0], ladeo: 5 * Math.sin(t * 1.5) })] },
  { a: "s18d", set: (t) => <Playa t={t} />, act: (t, k) => [
      ch({ look: CHIV, x: 1060, y: 950, flip: true, bD: { h: 66, c: 24 }, manoD: k > 1.4 ? <g transform={`rotate(${Math.sin(t * 6) * 14})`}><path d="M -13 -6 L 13 -6 L 18 100 L 0 124 L -18 100 Z M -13 -6 L -8 -26 L 8 -26 L 13 -6 Z" fill="#E8404A" {...O} /><path d="M -14 30 L 14 20 M -16 62 L 16 52" stroke="#FFD23A" strokeWidth={7} /></g> : undefined, emo: k < 1.4 ? "pensando" : "feliz" }),
      tu({ look: TUV, x: 620, y: 950, ...(k < 3 ? G.cintura : RIE(t)), boca: undefined, emo: k < 1.8 ? "pensando" : k < 3 ? "sorpresa" : "feliz" })], frente: (t) => <g><Perrito {...camina(t, S("s18d"), S("s18d") + 4, 200, 460)} y={1000} t={t} /></g> },

  // ---------- s19 EL FINAL ----------
  { a: "s19", set: (t) => <SalaC t={t} viejo />, act: (t) => [ch({ look: CHIV, x: 520, y: 900, sentado: true, silla: false, ...CTRL(t, 2), manoI: <Control dx={57} col="#3FA0FF" cable={false} />, emo: "feliz", mira: [2, 0], inclina: Math.sin(t * 4) * 7 }), tu({ look: TUV, x: 920, y: 900, sentado: true, silla: false, ...CTRL(t), manoI: <Control dx={57} cable={false} />, emo: "feliz", mira: [2, 0], boca: 0.3 + 0.3 * Math.sin(t * 8) })], frente: (t) => <Gato x={1280} y={985} t={t} s={0.9} /> },
  { a: "s19a", o: 3.7, set: (t) => <SalaC t={t} viejo />, act: (t) => [ch({ look: CHIV, x: 600, y: 900, sentado: true, silla: false, bD: { h: 84 + 8 * Math.sin(t * 10), c: 4 }, bI: { h: 70, c: 10 }, frenteI: true, emo: "enojado", inclina: 6 * Math.sin(t * 9) }), tu({ look: TUV, x: 940, y: 900, sentado: true, silla: false, ...CTRL(t), manoI: <Control dx={57} cable={false} />, emo: "sorpresa", yaw: -0.5, inclina: 8 * Math.sin(t * 9 + 1) })] },
  { a: "s19b", set: (t) => <SalaC t={t} viejo />, act: (t, k) => [ch({ look: CHIV, x: 600, y: 900, sentado: true, silla: false, ...(k < 1.7 ? G.senala(t) : { bD: { h: 120, c: 10 } }), manoD: k > 1.7 ? <Control dx={0} cable={false} /> : undefined, emo: k < 1.7 ? "enojado" : "orgullo" }), tu({ look: TUV, x: 950, y: 900, sentado: true, silla: false, ...(k < 1.7 ? CTRL(t) : G.arriba(t)), manoI: k < 1.7 ? <Control dx={57} cable={false} /> : undefined, emo: k < 1.7 ? "preocupado" : "sorpresa", yaw: -0.5 })] },
  { a: "s19c", set: (t) => <SalaC t={t} viejo />, act: (t, k) => [ch({ look: CHIV, x: 560, y: 900, sentado: true, silla: false, ...(k < 2.4 ? CTRL(t, 1) : RIE(t)), boca: undefined, manoI: k < 2.4 ? <Control dx={57} cable={false} /> : undefined, emo: "feliz", mira: [2, 0] }), tu({ look: TUV, x: 920, y: 900, sentado: true, silla: false, ...(k < 2.4 ? G.senala(t) : RIE(t, 2)), boca: undefined, emo: "feliz", mira: [2, 0] })] },
  { a: "s19c", o: 3.7, set: (t) => <SalaC t={t} viejo />, act: (t) => [tu({ look: TUV, x: 880, y: 900, sentado: true, silla: false, bD: { h: 40, c: 60 + 8 * Math.sin(t * 5) }, bI: { h: -84, c: -6 }, emo: "feliz", mira: [-1, 0], yaw: -0.4 }), ch({ look: CHIV, x: 580, y: 900, sentado: true, silla: false, ...CTRL(t), manoI: <Control dx={57} cable={false} />, emo: "feliz", ladeo: 10 + 4 * Math.sin(t * 4) })] },
  { a: "s19d", set: (t) => <SalaC t={t} viejo />, act: (t, k) => [tu({ look: TUV, x: 920, y: 900, sentado: true, silla: false, ...(k < 3 ? { bD: { h: 60 + 8 * Math.sin(t * 5), c: 40 } } : G.habla(t, 1.2)), emo: k < 2.6 ? "pensando" : "orgullo", yaw: 0, mira: [0, 0] }), ch({ look: CHIV, x: 540, y: 900, sentado: true, silla: false, ...CTRL(t), manoI: <Control dx={57} cable={false} />, emo: "enojado", mira: [2, 0], inclina: 6 * Math.sin(t * 5) })] },
  { a: "s19d", o: 5.2, set: (t) => <SalaC t={t} viejo />, act: (t, k) => [tu({ look: TUV, x: 920, y: 900, sentado: true, silla: false, ...(k < 2.4 ? G.saludo(t) : { bD: { h: 84 + 8 * Math.sin(t * 9), c: 4 }, bI: { h: -90, c: -4 } }), emo: "feliz", yaw: k < 2.4 ? 0 : -0.5 }), ch({ look: CHIV, x: 540, y: 900, sentado: true, silla: false, ...(k < 2.4 ? CTRL(t) : G.arriba(t)), manoI: <Control dx={k < 2.4 ? 57 : 0} cable={false} />, emo: "feliz", inclina: 6 * Math.sin(t * 7) })], frente: (t) => <Gato x={1260} y={985} t={t} s={0.9} /> },
];

// ===================== AUDIO =====================
export const AMBIENTE: Record<string, Ambiente> = {
  s01: "interior", s02: "interior", s03: "interior", s04: "interior", s05: "interior", s06: "interior", s07: "interior", s08: "interior", s09: "interior", s10: "interior",
  s11: "interior", s12: "interior", s13: "interior", s14: "interior", s15: "interior", s16: "interior", s17: "interior", s18: "exterior", s19: "interior",
};
const f = (s: Sfx, id: string, o = 0, v?: number) => ({ s, t: S(id) + o, v });
export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  f("impacto", "s01", 0.05), f("golpe", "s01", 2.7), f("whoosh", "s01a", 3.6), f("golpe", "s01a", 4.4), f("click", "s01b", 0.4), f("boing", "s01c", 0.2), f("servir", "s01c", 4.3), f("pasos", "s01d", 0.1),
  f("bip", "s02a", 0.4), f("bip", "s02a", 2.6), f("golpe", "s02b", 2.3), f("boing", "s02c", 1.2), f("impacto", "s02c", 1.65, 0.7), f("bip", "s02c", 5.4), f("campana", "s02d", 0.2), f("golpe", "s02d", 2.5),
  f("llave", "s03a", 0.4), f("pasos", "s03a", 1.7), f("bip", "s03a", 3.6), f("click", "s03b", 0.7), f("pop", "s03b", 1.9), f("cajon", "s03b", 3.4), f("click", "s03c", 0.5), f("bip", "s03c", 4.5), f("pasos", "s03d", 0.1), f("ding", "s03d", 3), f("puerta_abre", "s03e", 0), f("pop", "s03e", 4), f("pop", "s03e", 5), f("boing", "s03e", 6),
  f("llave", "s04a", 0.6), f("clink", "s04a", 2.4), f("llave", "s04a", 4.2), f("click", "s04b", 0.9), f("ding", "s04c", 0.1), f("boing", "s04d", 1.9), f("campana", "s04e", 0.1), f("pop", "s04e", 2),
  f("puerta_abre", "s05a", -0.1), f("pasos", "s05a", 0.8), f("golpe", "s05b", 1.6), f("boing", "s05b", 3.4), f("clink", "s05b", 4.8), f("golpe_puerta", "s05c", -0.1), f("boing", "s05c", 0.7), f("puerta_abre", "s05c", 1.9), f("boing", "s05c", 3), f("pasos", "s05c", 4.2), f("pop", "s05d", 0.5), f("pop", "s05d", 1.5), f("clink", "s05d", 2.2), f("pasos", "s05e", 0.2), f("ding", "s05e", 2.5),
  f("clink", "s06a", 1), f("clink", "s06a", 1.9), f("golpe", "s06a", 3.6), f("clink", "s06b", 0.6), f("pop", "s06b", 2.3), f("clink", "s06b", 4.2), f("cajon", "s06c", 0.2), f("golpe", "s06d", 1.6), f("logro", "s06d", 3), f("golpe", "s06e", 1.7), f("llave", "s06e", 2.6), f("pop", "s06e", 5.2), f("servir", "s06e", 7.6),
  f("agua", "s07a", 0.3, 0.6), f("whoosh", "s07a", 2.2), f("whoosh", "s07a", 4.1), f("golpe", "s07b", 1.9), f("ding", "s07b", 3.8), f("latido", "s07c", 0.3), f("boing", "s07c", 1.2), f("click", "s07e", 0.6), f("bip", "s07e", 1.4), f("cajon", "s07e", 4.2), f("pasos", "s07f", 0.4), f("click", "s07f", 3), f("campana", "s07f", 4.95), f("click", "s07f", 6.2), f("boing", "s07f", 7.5),
  f("whoosh", "s08a", 0.8), f("whoosh", "s08a", 2.1), f("whoosh", "s08a", 3.4), f("bip", "s08b", 0.6), f("pop", "s08b", 2.2), f("ding", "s08b", 6.4), f("pop", "s08c", 1.5), f("click", "s08d", 0.3), f("logro", "s08d", 2), f("llave", "s08e", 0.5), f("golpe", "s08e", 2), f("campana", "s08e", 4.8), f("campana", "s08e", 6),
  f("click", "s09a", 0), f("boing", "s09a", 3.6), f("bip", "s09b", 0.1), f("ding", "s09c", 0.6), f("click", "s09d", 1.4), f("logro", "s09d", 1.9), f("impacto", "s09d", 4.6), f("clink", "s09d", 5),
  f("llave", "s10a", 0.4), f("whoosh", "s10a", 1.4), f("llave", "s10a", 3.6), f("motor", "s10b", 0.2), f("impacto", "s10b", 1.9), f("pop", "s10b", 2.6), f("clink", "s10c", 0.6), f("golpe", "s10d", 0.3), f("pasos", "s10d", 1.4), f("boing", "s10e", 1.9), f("bip", "s10f", 0.4), f("bip", "s10f", 2.2), f("golpe", "s10f", 4.3), f("pop", "s10f", 6.4),
  f("cajon", "s11a", 0.3), f("logro", "s11a", 1.4), f("bocina", "s11a", 4), f("pop", "s11b", 0.3), f("golpe", "s11b", 1.4), f("clink", "s11c", 0.6), f("clink", "s11c", 1.7), f("clink", "s11c", 2.8), f("boing", "s11c", 4.6), f("pasos", "s11c", 5.8), f("impacto", "s11d", 1.7, 0.7), f("pasos", "s11d", 3.7),
  f("golpe", "s12a", 0.6), f("golpe", "s12a", 1.9), f("impacto", "s12a", 5), f("whoosh", "s12b", 0.1), f("whoosh", "s12b", 0.6), f("ding", "s12b", 1.6), f("ding", "s12b", 2.4), f("campana", "s12c", 0.2), f("campana", "s12c", 2.2), f("campana", "s12e", 0.6), f("pasos", "s12f", 1.1), f("logro", "s12f", 3.2), f("servir", "s12f", 5),
  f("pasos", "s13a", 0.2), f("motor", "s13a", 3.7), f("golpe", "s13a", 5.6), f("clink", "s13b", 0.4), f("clink", "s13b", 2), f("boing", "s13b", 3.8), f("motor", "s13c", 0.2), f("golpe", "s13c", 2), f("golpe", "s13c", 4.4), f("cajon", "s13d", 0.3), f("ding", "s13e", 1.6), f("logro", "s13e", 3.7), f("clink", "s13f", 0.55), f("servir", "s13f", 1.6), f("pop", "s13f", 3), f("clink", "s13f", 5.6),
  f("pasos", "s14a", 0.3), f("golpe", "s14a", 2.4), f("motor", "s14a", 4.1), f("clink", "s14b", 0.5), f("pop", "s14b", 3.3), f("cajon", "s14c", 0.4), f("pop", "s14c", 3.2), f("pop", "s14c", 4), f("pop", "s14c", 4.8), f("motor", "s14c", 5.7), f("campana", "s14d", -0.1), f("click", "s14d", 0.8), f("impacto", "s14d", 1.9), f("latido", "s14d", 2.8),
  f("puerta_abre", "s15a", -0.1), f("pasos", "s15a", 0.6), f("impacto", "s15a", 4.9), f("golpe", "s15b", 3.4), f("latido", "s15c", 0.2), f("agua", "s15c", 1, 0.4), f("latido", "s15d", 0.4), f("boing", "s15d", 0.9), f("pop", "s15d", 1.95), f("campana", "s15d", 3, 0.6), f("click", "s15d", 4.9), f("whoosh", "s15d", 5.6), f("latido", "s15e", 0.8), f("golpe", "s15e", 2.8),
  f("llave", "s16a", 0.4), f("motor", "s16a", 2.6), f("golpe", "s16a", 4.4), f("click", "s16b", 0.4), f("golpe", "s16b", 0.8), f("golpe", "s16b", 1.2), f("clink", "s16c", 0.3), f("cajon", "s16c", 3), f("pasos", "s16d", 0.2), f("latido", "s16d", 3), f("puerta_abre", "s16e", 0.1), f("servir", "s16e", 2.6, 0.6),
  f("whoosh", "s17a", 0.5), f("pop", "s17a", 1.4), f("pasos", "s17a", 3), f("golpe", "s17b", 0.8), f("golpe", "s17b", 2.4), f("impacto", "s17b", 4.1, 0.7), f("llave", "s17c", 1.6), f("clink", "s17c", 3.2), f("pasos", "s17d", 0), f("boing", "s17d", 1.7), f("click", "s17e", 2.2), f("impacto", "s17e", 5.4), f("bip", "s17e", 5.6), f("boing", "s17e", 7),
  f("agua", "s18a", 0), f("pasos", "s18a", 1.2), f("agua", "s18a", 4.4, 0.7), f("whoosh", "s18b", 1.2), f("agua", "s18b", 1.6), f("pop", "s18b", 2.8), f("agua", "s18c", 0.4, 0.6), f("clink", "s18c", 2.4), f("llave", "s18c", 3.6), f("pop", "s18d", 1.4), f("boing", "s18d", 3),
  f("bip", "s19a", 0.2), f("bip", "s19a", 2.2), f("golpe", "s19a", 3.8), f("pop", "s19b", 1.7), f("bip", "s19c", 0.6), f("boing", "s19c", 2.5), f("ding", "s19c", 4), f("bip", "s19d", 0.8), f("ding", "s19d", 3), f("campana", "s19d", 6.4), f("logro", "s19d", 7.6),
];
export const MUSICA: Musica[] = [
  { desde: 0, hasta: S("s02"), animo: "tension" }, { desde: S("s02"), hasta: S("s05"), animo: "alegre" }, { desde: S("s05"), hasta: S("s06"), animo: "tension" },
  { desde: S("s06"), hasta: S("s07b"), animo: "alegre" }, { desde: S("s07b"), hasta: S("s08b"), animo: "tension" }, { desde: S("s08b"), hasta: S("s13"), animo: "alegre" },
  { desde: S("s13"), hasta: S("s13e"), animo: "tension" }, { desde: S("s13e"), hasta: S("s14c"), animo: "alegre" }, { desde: S("s14c"), hasta: S("s17c"), animo: "tension" },
  { desde: S("s17c"), hasta: esc("s19").e,animo: "alegre" },
];
