import React from "react";
import {
  G, camina, EXTRA, S, rnd, rr, mx, cl, TINTA, Taza, Hoja, Fajo, Bolsa, Tel, Carro, Colonia, Compu, Celular, Libreta, Gato, Perrito, Pajaro, Mariposa, Arbol,
  type Look, type Plano, type Actor,
} from "../../kit";
import type { Ambiente, Musica, Sfx } from "../../Video";

// ===================== ELENCO =====================
const TU: Look = { pelo: "gorra", colGorra: "#2F6BE0", camisa: "#B4CBE6", pantalon: "#3D5FB0", lentes: true, zapato: "#E8503A" };
const TU2: Look = { ...TU, bigote: "#E4E4E4" }; // años después: misma ropa, bigote canoso
const ROSA: Look = { pelo: "canoso", camisa: "#E2333F", prenda: "camisa", falda: "#6A4FD0", lentes: true, mujer: true, cuerpo: "bajito", aretes: "#F2C230" };
const ROSA2: Look = { ...ROSA, baston: true };
const BETO: Look = { pelo: "flequillo", colPelo: "#6A3A1E", camisa: "#3FB060", prenda: "chaleco", colPrenda: "#3D78C8", bigote: "#4A2A16" };
const AMIGO: Look = { pelo: "afro", camisa: "#FF9A3A", prenda: "sudadera", pantalon: "#5A3FA0" };
const JEFE: Look = { pelo: "calvo", camisa: "#5A4FC0", prenda: "traje", corbata: "#F2C230", cuerpo: "gordo" };
const PRIMO: Look = { pelo: "cresta", colPelo: "#F2C230", camisa: "#8A4FE0", prenda: "futbol", numero: 40, cuerpo: "gordo", barba: "#5A3420" };
const OBRERO: Look = { pelo: "calvo", camisa: "#FF8A3A", prenda: "overol", colPrenda: "#2FA06A", gorro: "casco" };
const TENDERA: Look = { pelo: "cola", colPelo: "#FFD24A", camisa: "#FF6FA8", delantal: "#FFF6E5", mujer: true };
const VEC1: Look = { pelo: "chongo", camisa: "#3FB8C8", prenda: "vestido", mujer: true };
const VEC2: Look = { pelo: "rebozo", colGorra: "#F2A23A", camisa: "#8A5AD8", falda: "#3FA06A", mujer: true, cuerpo: "gordo" };
const NINO: Look = { pelo: "cresta", colPelo: "#E8505B", camisa: "#FFD24A", cuerpo: "nino" };
const NINA: Look = { pelo: "trenzas", camisa: "#FF7FB8", prenda: "vestido", mujer: true, cuerpo: "nino" };

const yo = (o: Partial<Actor>): Actor => ({ q: "tu", look: TU, x: 800, y: 940, yaw: 0.4, ...o });
const yo2 = (o: Partial<Actor>): Actor => yo({ look: TU2, ...o });
const ma = (o: Partial<Actor>): Actor => ({ q: "rosa", look: ROSA, x: 1200, y: 940, yaw: 0.4, ...o });
const ma2 = (o: Partial<Actor>): Actor => ma({ look: ROSA2, ...o });
const be = (o: Partial<Actor>): Actor => ({ q: "beto", look: BETO, x: 1100, y: 940, yaw: 0.4, ...o });
const xx = (n: number, look: Look, o: Partial<Actor>): Actor => ({ q: "x" + n, look, x: 600, y: 940, yaw: 0.4, ...o });

// ===================== PIEZAS =====================
const O = { stroke: TINTA, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const FB = "Segoe UI Black, Arial Black, Arial";
const FM = "Segoe Print, Comic Sans MS, Arial";

type TM = "hamb" | "agente" | "taquero" | "perro" | "abuela" | "proto" | "vinil" | "lavadora" | "tamal";
const PALV: [string, string, string][] = [
  ["#F7C08A", "#5A2E9C", "#E8404A"], ["#8EE0B0", "#1E8A5A", "#FFB02E"], ["#F2A87A", "#E8503A", "#2F7BE8"], ["#C9A0F5", "#3A2A7A", "#FF6FA8"],
  ["#FFD98A", "#7A4A22", "#22B8A8"], ["#9AD4FF", "#1E4AA8", "#FFD23A"], ["#F7C8A0", "#1E1E2E", "#8A4FE0"],
];
/** muñeco cabezón: pies en (x, y), mueve la cabeza sobre su resorte. ~185 px de alto */
const Mun: React.FC<{ x?: number; y?: number; t?: number; s?: number; tipo?: TM; d?: number; amp?: number; v?: number }> = ({ x = 0, y = 0, t = 0, s = 1, tipo = "hamb", d = 0, amp = 8, v = 0 }) => {
  const pv = PALV[((v % PALV.length) + PALV.length) % PALV.length];
  const ropa: string = { hamb: "#E8404A", agente: "#2A55D8", taquero: "#FFF3DC", perro: "#E8963A", abuela: "#F0508A", proto: "#7FC0F5", vinil: pv[2], lavadora: "#4FA8F0", tamal: "#4FB85A" }[tipo];
  const piel: string = { hamb: "#F5B45A", agente: "#F5BE8E", taquero: "#DE9A60", perro: "#F2A850", abuela: "#F5C49A", proto: "#F2DDB4", vinil: pv[0], lavadora: "#FFFFFF", tamal: "#F5D98A" }[tipo];
  const ojos = (r = 9) => <g><circle cx={-19} cy={-122} r={r} fill={TINTA} /><circle cx={19} cy={-122} r={r} fill={TINTA} /><circle cx={-16} cy={-126} r={r * 0.32} fill="#FFF" /><circle cx={22} cy={-126} r={r * 0.32} fill="#FFF" /></g>;
  const risa = <path d="M -17 -101 Q 0 -80 17 -101 Z" fill="#FFF" {...O} strokeWidth={4} />;
  const cabeza = (() => {
    switch (tipo) {
      case "hamb": return <g><path d="M -54 -96 Q -50 -72 0 -72 Q 50 -72 54 -96 Z" fill="#E09A3E" {...O} /><path d="M -60 -100 q 10 12 20 0 q 10 12 20 0 q 10 12 20 0 q 10 12 20 0 q 10 12 20 0 q 10 12 20 0 Z" fill="#5CC850" {...O} strokeWidth={4} /><path d="M -56 -102 Q -56 -178 0 -178 Q 56 -178 56 -102 Z" fill={piel} {...O} />{ojos()}<path d="M -14 -112 Q 0 -100 14 -112" fill="none" {...O} />{[[-26, -160], [4, -166], [28, -154]].map(([a, b], i) => <ellipse key={i} cx={a} cy={b} rx={5} ry={3} fill="#FFF3D0" />)}</g>;
      case "agente": return <g><circle cx={0} cy={-122} r={52} fill={piel} {...O} /><path d="M -54 -126 Q -58 -186 6 -184 Q 62 -180 54 -122 Q 40 -152 -8 -148 Q -40 -146 -54 -126 Z" fill="#7A3E1E" {...O} /><rect x={-40} y={-136} width={34} height={24} rx={7} fill="#1E1E2E" stroke="#FFF" strokeWidth={3} /><rect x={6} y={-136} width={34} height={24} rx={7} fill="#1E1E2E" stroke="#FFF" strokeWidth={3} /><path d="M -14 -98 Q 4 -86 20 -102" fill="none" {...O} /></g>;
      case "taquero": return <g><circle cx={0} cy={-116} r={50} fill={piel} {...O} />{ojos(8)}<path d="M -32 -96 Q -16 -116 0 -102 Q 16 -116 32 -96 Q 14 -92 0 -98 Q -14 -92 -32 -96 Z" fill="#2E1A10" {...O} strokeWidth={3} /><ellipse cx={0} cy={-148} rx={80} ry={16} fill="#F2C23A" {...O} /><path d="M -34 -150 Q -30 -200 0 -196 Q 30 -200 34 -150 Z" fill="#F2C23A" {...O} /><path d="M -33 -160 L 33 -160" stroke="#E8404A" strokeWidth={8} /></g>;
      case "perro": return <g><circle cx={0} cy={-122} r={50} fill={piel} {...O} /><path d="M -46 -150 Q -86 -140 -66 -86 Q -48 -98 -44 -130 Z M 46 -150 Q 86 -140 66 -86 Q 48 -98 44 -130 Z" fill="#9A5422" {...O} />{ojos()}<ellipse cx={0} cy={-104} rx={11} ry={8} fill={TINTA} /><path d="M -14 -92 Q 0 -80 14 -92" fill="none" {...O} strokeWidth={4} /><path d="M -5 -86 q 5 20 12 0 Z" fill="#FF6F80" {...O} strokeWidth={3} /></g>;
      case "abuela": return <g><circle cx={0} cy={-182} r={22} fill="#F2F2F2" {...O} /><circle cx={0} cy={-122} r={50} fill={piel} {...O} /><path d="M -52 -122 Q -50 -176 0 -174 Q 50 -176 52 -122 Q 30 -150 0 -150 Q -30 -150 -52 -122 Z" fill="#F2F2F2" {...O} />{ojos(7)}<g fill="none" stroke="#C98A1E" strokeWidth={4}><circle cx={-19} cy={-122} r={16} /><circle cx={19} cy={-122} r={16} /></g>{risa}</g>;
      case "proto": return <g><path d="M -52 -120 Q -58 -172 -4 -176 Q 58 -178 54 -122 Q 56 -76 2 -74 Q -50 -72 -52 -120 Z" fill={piel} {...O} /><circle cx={-19} cy={-124} r={12} fill={TINTA} /><g><circle cx={20} cy={-120} r={13} fill="#E8503A" {...O} strokeWidth={3} /><circle cx={16} cy={-120} r={2.5} fill={TINTA} /><circle cx={24} cy={-120} r={2.5} fill={TINTA} /></g><path d="M -18 -98 Q 4 -84 20 -100" fill="none" {...O} /><path d="M 26 -168 l 14 14 M 40 -168 l -14 14" stroke="#C98A4A" strokeWidth={5} /><path d="M -30 -174 q 4 -22 14 -4 q 6 -24 16 0" fill="none" {...O} /></g>;
      case "lavadora": return <g><rect x={-50} y={-180} width={100} height={106} rx={14} fill={piel} {...O} /><rect x={-50} y={-180} width={100} height={24} rx={10} fill="#4FA8F0" {...O} /><circle cx={0} cy={-114} r={34} fill="#A8E0FF" {...O} />{ojos(7)}<path d="M -12 -104 Q 0 -94 12 -104" fill="none" {...O} strokeWidth={4} /></g>;
      case "tamal": return <g><path d="M -40 -76 Q -60 -140 -20 -190 Q 0 -170 20 -190 Q 60 -140 40 -76 Z" fill={piel} {...O} /><path d="M -14 -184 L -10 -80 M 14 -184 L 12 -80" stroke="#D9B04A" strokeWidth={4} />{ojos()}{risa}</g>;
      default: return <g><rect x={-60} y={-172} width={120} height={98} rx={36} fill={piel} {...O} /><path d="M -62 -124 Q -72 -190 0 -188 Q 72 -190 62 -124 Q 52 -152 20 -152 L -6 -142 L -20 -154 Q -52 -150 -62 -124 Z" fill={pv[1]} {...O} /><circle cx={-27} cy={-114} r={15} fill="#111" /><circle cx={27} cy={-114} r={15} fill="#111" /><path d="M -5 -98 L 5 -98 L 0 -92 Z" fill={TINTA} /></g>;
    }
  })();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={46} ry={9} fill="#5A3FA0" {...O} strokeWidth={4} />
      {tipo === "taquero" && <g transform="translate(58 0)"><path d="M 0 0 L 0 -92" {...O} /><path d="M -10 -14 L 10 -14 L 22 -76 L -22 -76 Z" fill="#E8642E" {...O} strokeWidth={4} /><path d="M -14 -76 q 14 -18 28 0 Z" fill="#FFD23A" {...O} strokeWidth={4} /></g>}
      <path d="M -20 -4 L -20 -22 M 20 -4 L 20 -22" stroke={TINTA} strokeWidth={20} strokeLinecap="round" />
      <path d="M -28 -16 L -34 -62 Q 0 -78 34 -62 L 28 -16 Z" fill={ropa} {...O} />
      <path d="M -27 -26 L 27 -26 L 28 -17 L -28 -17 Z" fill="#000" opacity={0.16} />
      {tipo === "agente" && <path d="M -14 -60 L 0 -50 L 14 -60 L 14 -44 L 0 -50 L -14 -44 Z" fill="#E8404A" {...O} strokeWidth={3} />}
      {tipo === "abuela" && <g transform="rotate(-28 40 -46)"><rect x={16} y={-54} width={56} height={16} rx={7} fill="#D9984A" {...O} strokeWidth={4} /><path d="M 6 -46 L 16 -46 M 72 -46 L 82 -46" {...O} strokeWidth={7} /></g>}
      <path d="M -8 -66 L 8 -70 L -8 -74 L 8 -78" fill="none" stroke="#6A7A9A" strokeWidth={5} />
      <g transform={`rotate(${Math.sin(t * 6 + d) * amp} 0 -70)`}>{cabeza}<path d="M -34 -152 Q -14 -168 10 -166" stroke="#FFF" strokeWidth={6} opacity={0.4} fill="none" strokeLinecap="round" /></g>
    </g>
  );
};

/** caja de cartón con la marca inventada; base en (x, y) */
const Cart: React.FC<{ x: number; y: number; w?: number; h?: number; i?: number; rot?: number }> = ({ x, y, w = 165, h = 116, i = 0, rot = 0 }) => {
  const c = ["#F0B45E", "#E8A048", "#F7C478"][i % 3], e = ["#FF5A6A", "#2FA8E0", "#7A55E0", "#28B890"][(i * 3 + 1) % 4];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={4} fill={c} {...O} />
      <rect x={-w / 2 + 3} y={-h * 0.2} width={w - 6} height={h * 0.18} fill="#8A4A10" opacity={0.2} />
      <rect x={-12} y={-h} width={24} height={h * 0.26} fill="#FFF0C0" opacity={0.85} />
      <rect x={-w * 0.41} y={-h * 0.68} width={w * 0.82} height={h * 0.4} rx={5} fill={e} {...O} strokeWidth={3} />
      <text x={0} y={-h * 0.42} textAnchor="middle" fontFamily={FB} fontSize={w * 0.1} fill="#FFF">CABEZONES</text>
    </g>
  );
};
const Torre: React.FC<{ x: number; y?: number; n: number; w?: number; h?: number; seed?: number; t?: number; baila?: number }> = ({ x, y = 932, n, w = 165, h = 116, seed = 0, t = 0, baila = 0 }) => (
  <g>{Array.from({ length: n }, (_, i) => <Cart key={i} x={x + (rnd(seed * 7 + i) - 0.5) * 22 + Math.sin(t * 2.4 + i * 0.4) * baila * i} y={y - i * h} w={w} h={h} i={seed + i} />)}</g>
);
/** caja con ventana y muñeco de vinil; base en (x, y) */
const CajaV: React.FC<{ x: number; y: number; s?: number; v?: number; t?: number }> = ({ x, y, s = 1, v = 0, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-60} y={-165} width={120} height={165} rx={6} fill={PALV[(v + 2) % 7][2]} {...O} />
    <rect x={-46} y={-150} width={92} height={116} rx={10} fill="#E6F6FF" {...O} strokeWidth={4} />
    <Mun y={-36} s={0.56} tipo="vinil" v={v} t={t} d={v} amp={3} />
    <path d="M -40 -144 L -14 -144 L -40 -90 Z" fill="#FFF" opacity={0.6} />
    <rect x={-40} y={-24} width={80} height={12} rx={5} fill="#FFF" />
  </g>
);

const Planta: React.FC<{ x: number; y: number; s?: number; t?: number; col?: string }> = ({ x, y, s = 1, t = 0, col = "#FF7A4A" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-50, -25, 0, 25, 50].map((a, i) => <g key={i} transform={`rotate(${a + Math.sin(t * 1.5 + i) * 3} 0 -50)`}><path d="M 0 -50 Q -24 -110 0 -150 Q 24 -110 0 -50 Z" fill={i % 2 ? "#3FB85A" : "#5CD070"} {...O} strokeWidth={4} /></g>)}
    <path d="M -38 -56 L 38 -56 L 28 0 L -28 0 Z" fill={col} {...O} /><rect x={-44} y={-68} width={88} height={18} rx={5} fill={col} {...O} />
  </g>
);
const CuadroP: React.FC<{ x: number; y: number; w?: number; h?: number; col?: string; marco?: string; children?: React.ReactNode }> = ({ x, y, w = 150, h = 130, col = "#FFF6E5", marco = "#C9762E", children }) => (
  <g transform={`translate(${x} ${y})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={marco} {...O} /><rect x={-w / 2 + 12} y={-h / 2 + 12} width={w - 24} height={h - 24} fill={col} {...O} strokeWidth={3} />{children}</g>
);
const Rayos: React.FC<{ x: number; y: number; t: number; a: string; b: string }> = ({ x, y, t, a, b }) => (
  <g><rect width={1920} height={1080} fill={a} /><g transform={`translate(${x} ${y}) rotate(${t * 4})`}>{Array.from({ length: 12 }, (_, i) => <path key={i} d="M 0 0 L 2200 -290 L 2200 290 Z" fill={b} transform={`rotate(${i * 30})`} />)}</g></g>
);
const Confeti: React.FC<{ t: number; n?: number }> = ({ t, n = 60 }) => (
  <g>{Array.from({ length: n }, (_, i) => { const y = ((t * (180 + rnd(i) * 160) + rnd(i + 40) * 1200) % 1200) - 60; return <rect key={i} x={rnd(i + 90) * 1920 + Math.sin(t * 3 + i) * 24} y={y} width={18} height={12} rx={3} fill={["#FF5A6A", "#FFD23A", "#3FC8F0", "#5CD070", "#B07AF5"][i % 5]} stroke={TINTA} strokeWidth={2} transform={`rotate(${t * 200 + i * 40} ${rnd(i + 90) * 1920 + 9} ${y + 6})`} />; })}</g>
);
const Repisa: React.FC<{ x: number; y: number; w: number; children?: React.ReactNode }> = ({ x, y, w, children }) => (
  <g>{children}<path d={`M ${x + 30} ${y + 16} l 0 34 l 26 -34 M ${x + w - 30} ${y + 16} l 0 34 l -26 -34`} fill="none" {...O} strokeWidth={7} /><rect x={x} y={y} width={w} height={20} rx={5} fill="#D98A3E" {...O} /><rect x={x + 4} y={y + 12} width={w - 8} height={6} fill="#8A4A10" opacity={0.3} /></g>
);
const RepM: React.FC<{ x: number; y: number; w: number; tipos: TM[]; t: number; s?: number; amp?: number }> = ({ x, y, w, tipos, t, s = 0.7, amp = 6 }) => (
  <Repisa x={x} y={y} w={w}>{tipos.map((q, i) => <Mun key={i} x={x + (w / tipos.length) * (i + 0.5)} y={y - 3} s={s} tipo={q} t={t} d={i * 1.3} v={i} amp={amp} />)}</Repisa>
);
/** juguetes viejos: 0 robot, 1 carrito, 2 trompo, 3 cubo, 4 cohete */
const Jug: React.FC<{ x: number; y: number; i: number; s?: number; t?: number }> = ({ x, y, i, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {i % 5 === 0 && <g><rect x={-26} y={-66} width={52} height={50} rx={6} fill="#FF7A4A" {...O} /><rect x={-20} y={-108} width={40} height={36} rx={6} fill="#FFD23A" {...O} /><circle cx={-9} cy={-92} r={5} fill={TINTA} /><circle cx={9} cy={-92} r={5} fill={TINTA} /><path d={`M 0 -108 l ${Math.sin(t * 5) * 6} -20 M -14 -16 l 0 14 M 14 -16 l 0 14`} {...O} strokeWidth={9} /></g>}
    {i % 5 === 1 && <g><path d="M -58 -16 L -58 -42 L -30 -44 L -16 -72 L 26 -72 L 40 -44 L 58 -40 L 58 -16 Z" fill="#2FA8E0" {...O} /><path d="M -14 -46 L -6 -64 L 18 -64 L 26 -46 Z" fill="#E6F6FF" {...O} strokeWidth={3} /><circle cx={-30} cy={-14} r={15} fill="#222" /><circle cx={30} cy={-14} r={15} fill="#222" /><circle cx={-30} cy={-14} r={6} fill="#FFD23A" /><circle cx={30} cy={-14} r={6} fill="#FFD23A" /></g>}
    {i % 5 === 2 && <g transform={`rotate(${Math.sin(t * 4) * 8})`}><path d="M 0 0 L -40 -52 Q 0 -82 40 -52 Z" fill="#B07AF5" {...O} /><path d="M -32 -42 L 32 -42" stroke="#FFD23A" strokeWidth={9} /><path d="M 0 -66 L 0 -92" {...O} strokeWidth={9} /></g>}
    {i % 5 === 3 && <g><rect x={-34} y={-68} width={68} height={68} rx={6} fill="#5CD070" {...O} /><path d="M 0 -56 L 9 -40 L 26 -38 L 13 -26 L 17 -10 L 0 -18 L -17 -10 L -13 -26 L -26 -38 L -9 -40 Z" fill="#FFF" {...O} strokeWidth={3} /></g>}
    {i % 5 === 4 && <g><path d="M -22 -10 Q -30 -76 0 -120 Q 30 -76 22 -10 Z" fill="#FFF" {...O} /><path d="M -14 -92 Q 0 -120 14 -92 Z" fill="#E8404A" /><circle cx={0} cy={-62} r={12} fill="#3FC8F0" {...O} /><path d="M -24 -36 L -42 0 L -18 -10 M 24 -36 L 42 0 L 18 -10" fill="#E8404A" {...O} /></g>}
  </g>
);
const Lavadora: React.FC<{ x: number; y: number; t?: number; s?: number }> = ({ x, y, t = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-95} y={-250} width={190} height={250} rx={14} fill="#FFFFFF" {...O} strokeWidth={6} /><rect x={-95} y={-250} width={190} height={48} rx={12} fill="#6FC4F5" {...O} />
    <circle cx={-60} cy={-226} r={11} fill="#FFD23A" {...O} strokeWidth={4} /><circle cx={-28} cy={-226} r={11} fill="#FF5A6A" {...O} strokeWidth={4} />
    <circle cx={0} cy={-104} r={66} fill="#D8E6F2" {...O} /><circle cx={0} cy={-104} r={48} fill="#6FD0F5" {...O} /><g transform={`rotate(${t * 160} 0 -104)`}><path d="M -26 -112 q 26 -34 50 4 q -20 30 -50 -4 Z" fill="#FF7FB0" {...O} strokeWidth={3} /></g>
    <rect x={-92} y={-18} width={184} height={15} fill="#000" opacity={0.12} />
  </g>
);
/** mesa vista de frente (los actores van detrás) */
const MesaF: React.FC<{ x: number; w: number; y?: number; col?: string; mantel?: string }> = ({ x, w, y = 748, col = "#D98A3E", mantel }) => (
  <g>
    <rect x={x + 24} y={y + 20} width={28} height={960 - y} fill="#A85E22" {...O} /><rect x={x + w - 52} y={y + 20} width={28} height={960 - y} fill="#A85E22" {...O} />
    {mantel && <path d={`M ${x + 6} ${y + 10} L ${x + 6} ${y + 100} ${Array.from({ length: Math.round(w / 80) }, () => `q ${(w - 12) / Math.round(w / 80) / 2} 34 ${(w - 12) / Math.round(w / 80)} 0`).join(" ")} L ${x + w - 6} ${y + 10} Z`} fill={mantel} {...O} />}
    {mantel && Array.from({ length: Math.floor((w - 20) / 80) }, (_, i) => <circle key={i} cx={x + 46 + i * 80} cy={y + 62} r={13} fill="#FFF" opacity={0.75} />)}
    <rect x={x} y={y} width={w} height={26} rx={8} fill={mantel ?? col} {...O} strokeWidth={6} /><rect x={x + 6} y={y + 4} width={w - 12} height={7} rx={3} fill="#FFF" opacity={0.3} />
  </g>
);
const Cafetera: React.FC<{ x?: number; y?: number; s?: number; rot?: number }> = ({ x = 0, y = 0, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M -30 -92 L 30 -92 L 44 0 L -44 0 Z" fill="#E6F6FF" {...O} /><path d="M -37 -52 L 37 -52 L 43 -2 L -43 -2 Z" fill="#7A3E1E" /><rect x={-32} y={-106} width={64} height={16} rx={5} fill="#E8404A" {...O} strokeWidth={4} /><path d="M 34 -80 Q 78 -70 44 -18" fill="none" {...O} strokeWidth={10} /></g>
);
/** objetos para la mano */
const CajaM: React.FC<{ i?: number }> = ({ i = 0 }) => <Cart x={-57} y={56} w={175} h={128} i={i} />;
const TelC: React.FC = () => <g transform="rotate(-14)"><path d="M 0 40 q -26 26 0 46 q 26 20 0 46 q -26 26 -10 60" fill="none" stroke="#E8404A" strokeWidth={8} /><rect x={-14} y={-52} width={28} height={92} rx={12} fill="#E8404A" {...O} /><rect x={-24} y={-62} width={34} height={28} rx={9} fill="#E8404A" {...O} /><rect x={-24} y={24} width={34} height={28} rx={9} fill="#E8404A" {...O} /></g>;
const Telefono: React.FC<{ x: number; y: number; t: number; suena?: boolean; sinBocina?: boolean }> = ({ x, y, t, suena, sinBocina }) => (
  <g transform={`translate(${x} ${y}) rotate(${suena ? Math.sin(t * 46) * 4 * (Math.sin(t * 4) > -0.2 ? 1 : 0) : 0})`}>
    <path d="M -62 0 L -44 -60 L 44 -60 L 62 0 Z" fill="#E8404A" {...O} /><circle cx={0} cy={-28} r={20} fill="#FFF" {...O} strokeWidth={4} /><circle cx={0} cy={-28} r={7} fill="#E8404A" />
    {!sinBocina && <path d="M -66 -66 Q 0 -104 66 -66 L 62 -46 L 38 -50 L 34 -68 L -34 -68 L -38 -50 L -62 -46 Z" fill="#FF6A70" {...O} />}
    {suena && Math.sin(t * 4) > -0.2 && [-1, 1].map((q) => <path key={q} d={`M ${q * 84} -92 q ${q * 18} 24 0 48 M ${q * 106} -106 q ${q * 26} 38 0 76`} fill="none" stroke="#FFD23A" strokeWidth={8} strokeLinecap="round" />)}
  </g>
);
const Limonada: React.FC = () => <g><path d="M -22 -62 L 22 -62 L 17 0 L -17 0 Z" fill="#FFF3A0" {...O} strokeWidth={4} /><path d="M -20 -44 L 20 -44 L 17 -2 L -17 -2 Z" fill="#FFD93A" /><path d="M 4 -20 L 18 -92" stroke="#FF5A6A" strokeWidth={6} /><circle cx={-20} cy={-62} r={13} fill="#B8E03A" {...O} strokeWidth={3} /></g>;
const Papel: React.FC<{ col?: string }> = ({ col = "#FFFFFF" }) => <g transform="rotate(-8)"><rect x={-46} y={-112} width={92} height={116} fill={col} {...O} strokeWidth={4} /><circle cx={0} cy={-76} r={24} fill="#FFD9A0" {...O} strokeWidth={3} /><circle cx={-8} cy={-78} r={3} fill={TINTA} /><circle cx={8} cy={-78} r={3} fill={TINTA} /><path d="M -14 -48 L 14 -48 L 10 -18 L -10 -18 Z" fill="#5CB8F0" {...O} strokeWidth={3} /></g>;
const Periodico: React.FC = () => <g transform="rotate(-4)"><rect x={-110} y={-96} width={150} height={112} fill="#FFFBEA" {...O} strokeWidth={4} /><path d="M -35 -96 L -35 16" stroke={TINTA} strokeWidth={3} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M -98 ${-52 + i * 16} L -46 ${-52 + i * 16} M -24 ${-52 + i * 16} L 28 ${-52 + i * 16}`} stroke="#8A8AA0" strokeWidth={4} />)}<rect x={-98} y={-86} width={52} height={22} fill="#E8404A" /><rect x={-24} y={-86} width={52} height={22} fill="#2FA8E0" /></g>;
const Tamal: React.FC = () => <g><path d="M -20 0 Q -34 -46 -10 -84 Q 0 -70 10 -84 Q 34 -46 20 0 Z" fill="#F5D98A" {...O} /><path d="M -7 -76 L -6 -6 M 7 -76 L 7 -6" stroke="#C99A3A" strokeWidth={4} /></g>;
const Tableta: React.FC = () => <g transform="rotate(-8)"><rect x={-70} y={-96} width={140} height={104} rx={10} fill="#2E3A6A" {...O} /><rect x={-58} y={-84} width={116} height={80} fill="#8EE0FF" /><Mun x={0} y={-10} s={0.36} tipo="vinil" v={2} /></g>;
const Plumero: React.FC<{ t: number }> = ({ t }) => <g transform={`rotate(${Math.sin(t * 12) * 16})`}><path d="M 0 10 L 0 -70" stroke="#A85E22" strokeWidth={10} strokeLinecap="round" /><path d="M -34 -70 Q -50 -140 0 -150 Q 50 -140 34 -70 Q 0 -52 -34 -70 Z" fill="#FF7FC0" {...O} /></g>;
const Foquito: React.FC<{ x: number; y: number; t: number; on?: boolean }> = ({ x, y, t, on = true }) => (
  <g transform={`rotate(${Math.sin(t * 1.4) * 3} ${x} 0)`}>{on && <circle cx={x} cy={y + 20} r={330} fill="#FFF0A0" opacity={0.2} />}<path d={`M ${x} 0 L ${x} ${y}`} {...O} /><path d={`M ${x - 50} ${y + 26} L ${x - 18} ${y} L ${x + 18} ${y} L ${x + 50} ${y + 26} Z`} fill="#E8503A" {...O} /><circle cx={x} cy={y + 40} r={20} fill={on ? "#FFF3A0" : "#A8B8D0"} {...O} strokeWidth={4} /></g>
);
const Parche: React.FC<{ x: number; y: number }> = ({ x, y }) => <g><path d={`M ${x - 17} ${y - 16} L ${x + 15} ${y - 19} L ${x + 18} ${y + 15} L ${x - 14} ${y + 18} Z`} fill="#FFD23A" {...O} strokeWidth={4} /><path d={`M ${x - 22} ${y - 8} l 9 0 M ${x + 12} ${y - 8} l 10 0 M ${x - 20} ${y + 8} l 9 0 M ${x + 12} ${y + 8} l 10 0`} stroke="#FFF" strokeWidth={4} /></g>;

// ===================== LUGARES =====================
const Suelo: React.FC<{ col: string; lin: string; y?: number }> = ({ col, lin, y = 900 }) => (
  <g><rect x={0} y={y} width={1920} height={200} fill={col} /><rect x={0} y={y - 16} width={1920} height={20} fill={lin} {...O} />{[40, 86, 140].map((d) => <path key={d} d={`M 0 ${y + d} L 1920 ${y + d}`} stroke={lin} strokeWidth={4} />)}{Array.from({ length: 16 }, (_, i) => <path key={i} d={`M ${i * 130} ${y + 5} L ${i * 130 - (i - 8) * 22} ${y + 180}`} stroke={lin} strokeWidth={3} />)}</g>
);
/** la cochera: lleno 0 (vacía) · 1 (algunas cajas) · 2 (hasta el techo) · 3 (ni la lavadora se ve) */
const CocheraT: React.FC<{ t: number; lleno?: number; noche?: boolean; abierta?: number; foco?: boolean; baila?: number; tipos?: TM[] }> = ({ t, lleno = 0, noche, abierta = 1, foco = true, baila = 0, tipos = ["hamb", "hamb", "hamb", "hamb"] }) => (
  <g>
    <rect width={1920} height={1080} fill={noche ? "#4A7AE0" : "#4FD6C4"} />
    {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M ${i * 125} 90 L ${i * 125} 900`} stroke={noche ? "#3A62C4" : "#38BCAA"} strokeWidth={5} />)}
    <rect y={690} width={1920} height={212} fill={noche ? "#3A5CC0" : "#2FB0A0"} />
    <rect width={1920} height={90} fill="#F2A24A" {...O} />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${120 + i * 250} 0 l 0 90 l 40 0 l 0 -90`} fill="#D9822E" {...O} />)}
    {/* portón a la calle */}
    <rect x={50} y={190} width={450} height={720} fill={noche ? "#26387E" : "#7ED4FF"} {...O} strokeWidth={8} />
    {noche ? <g><circle cx={390} cy={300} r={38} fill="#FFF3B0" />{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={90 + i * 62} cy={250 + (i % 3) * 60} r={4} fill="#FFF" opacity={0.5 + 0.5 * Math.sin(t * 3 + i)} />)}</g> : <g><circle cx={400} cy={300} r={46} fill="#FFE14A" /><ellipse cx={190 + Math.sin(t * 0.4) * 20} cy={320} rx={70} ry={24} fill="#FFF" /></g>}
    <path d="M 54 640 Q 180 560 300 620 Q 420 570 496 610 L 496 800 L 54 800 Z" fill={noche ? "#2E6A6A" : "#5CD070"} /><rect x={54} y={780} width={442} height={126} fill={noche ? "#4A5490" : "#F5D9A0"} />
    <g><rect x={200} y={600} width={150} height={190} fill={noche ? "#7A5AA8" : "#FF8A7A"} {...O} /><path d="M 180 604 L 275 520 L 370 604 Z" fill="#8A4FD0" {...O} /><rect x={225} y={640} width={44} height={44} fill={noche ? "#FFE98A" : "#E6F6FF"} {...O} strokeWidth={4} /></g>
    <rect x={50} y={190} width={450} height={60 + (1 - abierta) * 660} fill="#FF9A4A" {...O} />{Array.from({ length: Math.floor((60 + (1 - abierta) * 660) / 30) }, (_, i) => <path key={i} d={`M 52 ${218 + i * 30} L 498 ${218 + i * 30}`} stroke="#D9702A" strokeWidth={5} />)}
    {/* tablero de herramientas */}
    <rect x={1120} y={210} width={330} height={250} rx={8} fill="#FFD84A" {...O} />
    <g {...O} strokeWidth={5}><path d="M 1165 250 l 0 120" stroke="#A85E22" strokeWidth={14} /><rect x={1140} y={240} width={56} height={30} fill="#8AA0C8" /><path d="M 1240 245 l 60 60 l -60 60 l 0 -30 l 30 -30 l -30 -30 Z" fill="#FF6A5A" /><path d="M 1345 250 l 70 0 l -10 70 l -50 0 Z" fill="#5CB8F0" /><circle cx={1380} cy={400} r={32} fill="#FFF" /><circle cx={1380} cy={400} r={14} fill="#FF7FB0" /></g>
    <RepM x={580} y={440} w={470} tipos={tipos} t={t} s={0.95} />
    <Repisa x={580} y={640} w={470}>{[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x={600 + i * 90} y={566} width={64} height={72} rx={8} fill={["#FF6A8A", "#FFD23A", "#5CB8F0", "#B07AF5", "#FF9A4A"][i]} {...O} /><rect x={596 + i * 90} y={556} width={72} height={18} rx={5} fill="#FFF" {...O} strokeWidth={4} /></g>)}</Repisa>
    {/* bici sin llanta */}
    <g transform="translate(1680 400)"><path d="M -130 -110 L -130 -30 M 100 -110 L 100 -40" {...O} /><circle cx={-90} cy={30} r={62} fill="none" stroke={TINTA} strokeWidth={14} /><circle cx={-90} cy={30} r={62} fill="none" stroke="#FFF" strokeWidth={3} /><path d="M -90 30 L -40 -44 L 50 -44 L 10 30 Z L 10 30 L -40 -44 M 50 -44 L 92 30 M 50 -44 L 40 -80 L 70 -84 M -40 -44 L -46 -66" fill="none" stroke="#E8404A" strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" /><path d="M -66 -68 l 40 0" {...O} strokeWidth={13} /><circle cx={92} cy={30} r={9} fill="#FFD23A" {...O} /></g>
    <Suelo col={noche ? "#C98A5A" : "#F5B066"} lin={noche ? "#A86A3E" : "#DE9246"} />
    <Lavadora x={1610} y={920} t={lleno ? 0 : t} />
    {lleno >= 1 && <g><Torre x={1810} n={5} seed={3} t={t} /><Torre x={1425} n={lleno >= 2 ? 6 : 2} seed={5} t={t} baila={baila} /></g>}
    {lleno >= 2 && <g><Torre x={590} n={7} seed={1} t={t} baila={baila} /><Torre x={765} n={5} seed={8} t={t} /><Torre x={940} n={7} seed={2} t={t} baila={baila} /><Torre x={1110} n={5} seed={4} t={t} /><Torre x={1262} n={7} seed={9} t={t} baila={baila} /></g>}
    {lleno >= 3 && <Torre x={1615} n={6} seed={6} t={t} baila={baila} />}
    {lleno >= 2 && <g><Mun x={765} y={350} s={0.85} t={t} tipo={tipos[0]} d={1} /><Mun x={1110} y={350} s={0.85} t={t} tipo={tipos[1] ?? tipos[0]} d={2} /></g>}
    {noche && <rect width={1920} height={1080} fill="#1A1E6A" opacity={foco ? 0.14 : 0.5} />}
    <Foquito x={860} y={150} t={t} on={foco} />
  </g>
);
/** estudio de diseño: luego guarda en la repisa los muñecos viejos */
const Estudio: React.FC<{ t: number; noche?: boolean; tipos?: TM[]; viento?: number }> = ({ t, noche, tipos, viento = 0 }) => (
  <g>
    <rect width={1920} height={1080} fill={noche ? "#6A6AE8" : "#FFD24A"} />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 170} width={84} height={700} fill="#FFF" opacity={0.13} />)}
    <rect y={690} width={1920} height={212} fill={noche ? "#4A4AC0" : "#FF9A5A"} /><rect y={676} width={1920} height={22} fill="#FFF3DC" {...O} />
    <rect x={90} y={170} width={360} height={400} fill={noche ? "#26337E" : "#86DCFF"} {...O} strokeWidth={8} />
    {noche ? <circle cx={360} cy={260} r={40} fill="#FFF3B0" /> : <circle cx={360} cy={260} r={44} fill="#FFF07A" />}
    <path d="M 94 470 L 170 340 L 240 450 L 310 320 L 446 480 L 446 566 L 94 566 Z" fill={noche ? "#1E5A6A" : "#4FC870"} /><path d="M 270 174 L 270 566 M 94 370 L 446 370" {...O} strokeWidth={7} />
    {[0, 1].map((i) => <path key={i} d={i ? `M 460 150 L 370 150 Q ${395 + viento * Math.sin(t * 5) * 50 + viento * 60} 380 ${400 + viento * (90 + 40 * Math.sin(t * 6))} 590 L 460 590 Z` : `M 80 150 L 170 150 Q ${145 + viento * 70} 380 ${140 + viento * (100 + 40 * Math.sin(t * 6 + 1))} 590 L 80 590 Z`} fill="#FF6F9A" {...O} />)}
    {/* bocetos de playeras */}
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${560 + i * 130} 235) rotate(${(i - 1) * 4 + Math.sin(t * 2 + i) * 1.5})`}><rect x={-56} y={-66} width={112} height={132} fill="#FFF" {...O} /><path d="M -20 -40 L -44 -22 L -32 -4 L -24 -10 L -24 42 L 24 42 L 24 -10 L 32 -4 L 44 -22 L 20 -40 Q 0 -26 -20 -40 Z" fill={["#5CB8F0", "#FF6A8A", "#5CD070"][i]} {...O} strokeWidth={4} /><circle cx={0} cy={8} r={13} fill="#FFD23A" {...O} strokeWidth={3} /><circle cy={-66} r={8} fill="#E8404A" /></g>)}
    {tipos ? <RepM x={490} y={560} w={520} tipos={tipos} t={t} s={0.95} /> : <Repisa x={490} y={560} w={520}>{[0, 1, 2, 3, 4].map((i) => <Jug key={i} x={545 + i * 102} y={558} i={i} s={1.05} t={t} />)}</Repisa>}
    <Repisa x={1080} y={330} w={520}>{[2, 4, 1, 0, 3].map((i, q) => <Jug key={q} x={1135 + q * 102} y={328} i={i} s={1.05} t={t} />)}</Repisa>
    <Repisa x={1080} y={560} w={520}>{[3, 0, 2, 1, 4].map((i, q) => <Jug key={q} x={1135 + q * 102} y={558} i={i} s={1.05} t={t + 1} />)}</Repisa>
    <CuadroP x={1760} y={300} w={200} h={230} col="#8EE0FF"><Jug x={0} y={60} i={4} s={1.2} /></CuadroP>
    <Suelo col={noche ? "#A878D0" : "#E8965A"} lin={noche ? "#8A5AB0" : "#C97438"} />
    <Planta x={1800} y={920} s={1.5} t={t} />
    {noche && <g><circle cx={860} cy={380} r={420} fill="#FFE98A" opacity={0.18} /></g>}
  </g>
);
/** comedor y salita de la mamá; tele = muñeco encima de la televisión */
const CasaMama: React.FC<{ t: number; tele?: TM; gotera?: boolean; noche?: boolean }> = ({ t, tele, gotera, noche }) => (
  <g>
    <rect width={1920} height={1080} fill={noche ? "#8A6AE0" : "#FF9DBB"} />
    {Array.from({ length: 60 }, (_, i) => <g key={i} transform={`translate(${60 + (i % 12) * 165 + (Math.floor(i / 12) % 2) * 80} ${70 + Math.floor(i / 12) * 130})`} opacity={0.45}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos(a / 57.3) * 11} cy={Math.sin(a / 57.3) * 11} r={8} fill="#FFF" />)}<circle r={6} fill="#FFD23A" /></g>)}
    <rect y={700} width={1920} height={200} fill={noche ? "#6A4AC0" : "#5CD0C0"} /><rect y={686} width={1920} height={22} fill="#FFF6E5" {...O} />
    {/* vitrina */}
    <g transform="translate(110 250)"><rect width={360} height={660} rx={14} fill="#C9702E" {...O} strokeWidth={7} /><rect x={26} y={30} width={308} height={330} fill="#FFF0C8" {...O} />{[0, 1, 2].map((f) => <g key={f}><path d={`M 26 ${138 + f * 110} L 334 ${138 + f * 110}`} {...O} strokeWidth={8} />{[0, 1, 2].map((c) => <g key={c}><circle cx={80 + c * 100} cy={96 + f * 110} r={36} fill={["#FFF", "#8EE0FF", "#FFD23A"][(f + c) % 3]} {...O} /><circle cx={80 + c * 100} cy={96 + f * 110} r={18} fill="none" stroke="#FF6A8A" strokeWidth={5} /></g>)}</g>)}<rect x={26} y={400} width={146} height={220} rx={8} fill="#E08A42" {...O} /><rect x={188} y={400} width={146} height={220} rx={8} fill="#E08A42" {...O} /><circle cx={154} cy={510} r={9} fill="#FFD23A" {...O} /><circle cx={206} cy={510} r={9} fill="#FFD23A" {...O} /></g>
    <rect x={580} y={230} width={330} height={300} fill={noche ? "#26337E" : "#8EE0FF"} {...O} strokeWidth={8} />{noche ? <circle cx={820} cy={310} r={34} fill="#FFF3B0" /> : <circle cx={820} cy={310} r={40} fill="#FFF07A" />}<path d="M 584 480 Q 680 420 780 470 Q 860 430 906 460 L 906 526 L 584 526 Z" fill={noche ? "#2E6A7A" : "#5CD070"} /><path d="M 745 234 L 745 526" {...O} strokeWidth={7} />
    {[0, 1].map((i) => <path key={i} d={i ? `M 940 210 L 800 210 Q ${860 + Math.sin(t) * 6} 330 920 420 L 940 420 Z` : `M 550 210 L 690 210 Q ${630 + Math.sin(t) * 6} 330 570 420 L 550 420 Z`} fill="#FFD23A" {...O} />)}<path d="M 535 206 L 955 206" {...O} strokeWidth={11} />
    <CuadroP x={1060} y={300} w={150} h={180} col="#FFE9A0" marco="#8A4FD0"><circle cy={-10} r={28} fill={TINTA} /><path d="M -40 66 Q 0 10 40 66 Z" fill="#E2333F" {...O} strokeWidth={4} /></CuadroP>
    <CuadroP x={1060} y={510} w={170} h={140} col="#A8F0D0" marco="#E8503A"><circle cx={-24} cy={-6} r={20} fill={TINTA} /><circle cx={24} cy={-2} r={17} fill={TINTA} /><path d="M -44 -18 Q -24 -46 -4 -18 Z" fill="#2F6BE0" /></CuadroP>
    <g transform="translate(1270 260)"><circle r={62} fill="#FFF" {...O} strokeWidth={8} /><path d={`M 0 0 L ${Math.sin(t * 0.8) * 42} ${-Math.cos(t * 0.8) * 42}`} {...O} /><path d="M 0 0 L 22 16" {...O} strokeWidth={8} />{[0, 90, 180, 270].map((a) => <circle key={a} cx={Math.cos(a / 57.3) * 48} cy={Math.sin(a / 57.3) * 48} r={5} fill="#E8404A" />)}</g>
    <Suelo col={noche ? "#9A6AB8" : "#FFC46A"} lin={noche ? "#7A4A98" : "#E8A040"} />
    {/* televisión con carpetita */}
    <g transform="translate(1600 910)"><rect x={-210} y={-210} width={420} height={200} rx={10} fill="#D9822E" {...O} strokeWidth={6} /><path d="M -210 -110 L 210 -110 M 0 -110 L 0 -10" {...O} /><rect x={-150} y={-440} width={300} height={230} rx={26} fill="#8A4FD0" {...O} strokeWidth={6} /><rect x={-124} y={-414} width={200} height={172} rx={26} fill={noche ? "#5AC0F0" : "#6FE0F5"} {...O} /><path d="M -100 -400 L -50 -400 L -100 -320 Z" fill="#FFF" opacity={0.5} /><circle cx={112} cy={-380} r={15} fill="#FFD23A" {...O} /><circle cx={112} cy={-336} r={15} fill="#FF6A8A" {...O} /><path d="M -100 -442 Q 0 -420 100 -442 L 84 -414 L 60 -430 L 30 -404 L 0 -424 L -30 -404 L -60 -430 L -84 -414 Z" fill="#FFF" {...O} strokeWidth={4} />{tele ? <Mun x={0} y={-440} s={1.05} tipo={tele} t={t} /> : <path d="M 0 -442 L -60 -540 M 0 -442 L 60 -540" {...O} strokeWidth={7} />}</g>
    <Planta x={1860} y={920} s={1.3} t={t} />
    {gotera && [0, 1].map((i) => { const k = (t * 1.1 + i * 0.5) % 1; return <g key={i}><ellipse cx={1330 + i * 60} cy={8} rx={60} ry={16} fill="#5AA8E0" /><path d={`M ${1330 + i * 60} ${20 + k * 830} q -12 24 0 32 q 12 -8 0 -32 Z`} fill="#5AC8FF" {...O} strokeWidth={3} /></g>; })}
    {gotera && <path d="M 1300 850 L 1420 850 L 1404 930 L 1316 930 Z" fill="#FF6A5A" {...O} strokeWidth={6} />}
  </g>
);
/** oficina grande con ventanales; pizarra = bocetos del rediseño */
const Oficina: React.FC<{ t: number; pizarra?: boolean; col?: string }> = ({ t, pizarra, col = "#6FC8FF" }) => (
  <g>
    <rect width={1920} height={1080} fill={col} />
    {[60, 700, 1340].map((x, i) => (
      <g key={x}><rect x={x} y={150} width={520} height={440} fill="#D0F4FF" {...O} strokeWidth={8} />
        {[0, 1, 2, 3, 4].map((e) => <g key={e}><rect x={x + 8 + e * 102} y={300 + rnd(e + i * 5) * 140} width={94} height={286 - rnd(e + i * 5) * 140} fill={["#FF9A7A", "#FFD23A", "#A88AF5", "#5CD0B0", "#FF8AB8"][(e + i) % 5]} {...O} strokeWidth={4} />{[0, 1].map((q) => <rect key={q} x={x + 26 + e * 102 + q * 32} y={470} width={20} height={26} fill="#FFF8C0" />)}</g>)}
        <path d={`M ${x + 260} 154 L ${x + 260} 586`} {...O} strokeWidth={7} /><path d={`M ${x + 24} 166 L ${x + 110} 166 L ${x + 24} 330 Z`} fill="#FFF" opacity={0.5} /></g>))}
    <rect y={620} width={1920} height={282} fill="#FFB05A" /><rect y={606} width={1920} height={22} fill="#FFF6E5" {...O} />
    {pizarra && <g><rect x={640} y={180} width={640} height={440} rx={10} fill="#FFF" {...O} strokeWidth={9} /><g transform="translate(800 560)"><Mun s={1.5} tipo="hamb" t={t} /></g><path d="M 900 420 L 1010 420 M 985 392 L 1016 420 L 985 448" fill="none" stroke="#E8404A" strokeWidth={14} strokeLinecap="round" /><Mun x={1130} y={560} s={1.6} tipo="vinil" v={2} t={t} /></g>}
    <Suelo col="#8A7AF0" lin="#6A58D0" />
    <Planta x={70} y={920} s={1.5} t={t} /><Planta x={1850} y={920} s={1.5} t={t} col="#FF5A8A" />
  </g>
);
/** taller amplio con los personajes propios; cajas = montaña de embarques */
const TallerG: React.FC<{ t: number; cajas?: boolean }> = ({ t, cajas }) => (
  <g>
    <rect width={1920} height={1080} fill={cajas ? "#FFA873" : "#8AF0B8"} />
    {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M ${i * 210} 0 L ${i * 210 + 100} 0 L ${i * 210 - 60} 700 L ${i * 210 - 160} 700 Z`} fill="#FFF" opacity={0.16} />)}
    <rect y={690} width={1920} height={212} fill={cajas ? "#F0705A" : "#FF8AB0"} /><rect y={676} width={1920} height={22} fill="#FFF6E5" {...O} />
    <RepM x={90} y={330} w={520} tipos={["taquero", "perro", "abuela", "agente"]} t={t} s={0.95} /><RepM x={90} y={570} w={520} tipos={["perro", "abuela", "agente", "taquero"]} t={t + 2} s={0.95} />
    <g><rect x={700} y={170} width={460} height={390} fill="#8EE0FF" {...O} strokeWidth={8} /><circle cx={1060} cy={260} r={46} fill="#FFF07A" /><path d="M 704 480 Q 840 390 960 460 Q 1080 410 1156 450 L 1156 556 L 704 556 Z" fill="#4FC870" /><path d="M 930 174 L 930 556 M 704 360 L 1156 360" {...O} strokeWidth={7} /><path d="M 720 184 L 800 184 L 720 340 Z" fill="#FFF" opacity={0.5} /></g>
    <RepM x={1250} y={330} w={560} tipos={["abuela", "taquero", "agente", "perro"]} t={t + 1} s={0.95} /><RepM x={1250} y={570} w={560} tipos={["agente", "perro", "taquero", "abuela"]} t={t + 3} s={0.95} />
    <Suelo col="#FFD27A" lin="#E8AC48" />
    {cajas && <g><Torre x={90} n={6} seed={1} t={t} /><Torre x={260} n={4} seed={2} t={t} /><Torre x={1660} n={5} seed={3} t={t} /><Torre x={1830} n={7} seed={4} t={t} baila={0.7} /><Torre x={1490} n={3} seed={7} t={t} /></g>}
    <Foquito x={640} y={90} t={t} /><Foquito x={1210} y={90} t={t + 1} />
  </g>
);
const Mecedora: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}><path d="M -130 -14 Q -20 26 120 -14" fill="none" {...O} strokeWidth={14} /><path d="M -72 -96 L -84 0 M 50 -96 L 66 2" stroke="#A84E1E" strokeWidth={16} /><path d="M -72 -100 L -104 -330 M -48 -104 L -78 -330" stroke={TINTA} strokeWidth={22} strokeLinecap="round" /><path d="M -72 -100 L -104 -330 M -48 -104 L -78 -330" stroke="#E8703A" strokeWidth={11} strokeLinecap="round" /><rect x={-84} y={-108} width={156} height={24} rx={9} fill="#E8703A" {...O} /><path d="M -86 -200 L 60 -196 M 56 -196 L 52 -108" stroke={TINTA} strokeWidth={18} strokeLinecap="round" /><path d="M -86 -200 L 60 -196 M 56 -196 L 52 -108" stroke="#E8703A" strokeWidth={8} strokeLinecap="round" /></g>
);
/** porche con jardín; sillas en x = 620 y x = 1080 */
const Porche: React.FC<{ t: number; tarde?: boolean; sillas?: boolean; proto?: boolean }> = ({ t, tarde, sillas = true, proto }) => (
  <g>
    <rect width={1920} height={1080} fill={tarde ? "#FF9E6A" : "#6FD0FF"} />
    <circle cx={1660} cy={tarde ? 420 : 260} r={74} fill="#FFF07A" /><circle cx={1660} cy={tarde ? 420 : 260} r={110 + Math.sin(t * 2) * 8} fill="#FFF07A" opacity={0.3} />
    {[1420, 1780].map((x, i) => <g key={x} transform={`translate(${x + Math.sin(t * 0.3 + i) * 26} ${200 + i * 110})`} fill="#FFF" opacity={0.9}><ellipse rx={90} ry={28} /><circle cx={-30} cy={-18} r={32} /><circle cx={24} cy={-24} r={38} /></g>)}
    <path d="M 1250 640 Q 1450 540 1640 610 Q 1800 560 1920 600 L 1920 940 L 1250 940 Z" fill="#5CD070" /><Arbol x={1790} y={860} s={0.95} t={t} col="#3FC060" />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${1300 + i * 74} 900 L ${1300 + i * 74} 730 l 22 -26 l 22 26 L ${1344 + i * 74} 900 Z`} fill="#FFF" {...O} strokeWidth={4} />)}
    {/* casa */}
    <rect width={1290} height={910} fill="#FFDD6A" {...O} strokeWidth={7} />{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M 0 ${130 + i * 56} L 1286 ${130 + i * 56}`} stroke="#F2BC3A" strokeWidth={5} />)}
    <g><rect x={90} y={330} width={250} height={572} rx={8} fill="#2FB0A0" {...O} strokeWidth={8} /><rect x={125} y={370} width={180} height={190} rx={8} fill="#D0F4FF" {...O} /><rect x={125} y={600} width={180} height={250} rx={8} fill="#28988A" {...O} /><circle cx={310} cy={630} r={14} fill="#FFD23A" {...O} /></g>
    <g><rect x={450} y={320} width={330} height={300} fill="#A8E8FF" {...O} strokeWidth={8} /><path d="M 470 336 L 560 336 L 470 480 Z" fill="#FFF" opacity={0.6} /><path d="M 615 324 L 615 616 M 454 470 L 776 470" {...O} strokeWidth={7} /><rect x={392} y={316} width={54} height={308} fill="#FF6A8A" {...O} /><rect x={784} y={316} width={54} height={308} fill="#FF6A8A" {...O} /><rect x={440} y={614} width={350} height={46} rx={6} fill="#C9702E" {...O} />{[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`rotate(${Math.sin(t * 2 + i) * 6} ${478 + i * 55} 614)`}><path d={`M ${478 + i * 55} 614 l 0 -36`} stroke="#2F9A4A" strokeWidth={7} /><circle cx={478 + i * 55} cy={570} r={18} fill={["#FF5A8A", "#FFF", "#B07AF5"][i % 3]} {...O} strokeWidth={4} /><circle cx={478 + i * 55} cy={570} r={6} fill="#FFD23A" /></g>)}</g>
    <CuadroP x={1070} y={420} w={230} h={190} col="#FFB0C8" marco="#8A4FD0"><path d="M 0 40 C -70 -10 -40 -56 0 -22 C 40 -56 70 -10 0 40 Z" fill="#E8404A" {...O} /></CuadroP>
    {proto && <RepM x={930} y={620} w={270} tipos={["proto"]} t={t} s={1.3} />}
    <rect width={1920} height={110} fill="#E8503A" {...O} strokeWidth={7} />{Array.from({ length: 20 }, (_, i) => <path key={i} d={`M ${i * 100} 110 q 50 44 100 0`} fill={i % 2 ? "#FFF6E5" : "#E8503A"} {...O} />)}
    <rect x={1262} y={100} width={44} height={830} fill="#FFF6E5" {...O} strokeWidth={7} />
    {[900, 1420].map((x) => <g key={x} transform={`rotate(${Math.sin(t * 1.2 + x) * 4} ${x} 120)`}><path d={`M ${x} 130 L ${x} 190`} {...O} />{[-42, 0, 42].map((d) => <circle key={d} cx={x + d} cy={d ? 212 : 194} r={34} fill="#3FC060" {...O} />)}<path d={`M ${x - 58} 222 L ${x + 58} 222 L ${x + 38} 274 L ${x - 38} 274 Z`} fill="#C9702E" {...O} />{[-44, -8, 34].map((d, i) => <circle key={d} cx={x + d} cy={204 - (i % 2) * 18} r={11} fill={i % 2 ? "#FFF" : "#FF7FB8"} {...O} strokeWidth={3} />)}</g>)}
    <Suelo col="#E88A4A" lin="#C96A2E" />
    {sillas && <g><Mecedora x={620} y={930} /><Mecedora x={1080} y={930} /></g>}
    <Mariposa x={1450 + Math.sin(t * 0.7) * 90} y={560 + Math.sin(t * 1.3) * 60} t={t} />
  </g>
);
/** pasillo de juguetería lleno de cajitas */
const Jugueteria: React.FC<{ t: number; col?: string }> = ({ t, col = "#8A5CF5" }) => (
  <g>
    <rect width={1920} height={1080} fill={col} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${240 + i * 480} 0 L ${40 + i * 480} 900 L ${440 + i * 480} 900 Z`} fill="#FFF" opacity={0.13} />)}
    {[0, 1, 2].map((f) => <g key={f}>{Array.from({ length: 13 }, (_, i) => <CajaV key={i} x={84 + i * 146} y={340 + f * 230} s={1.12} v={i * 3 + f * 2} t={t} />)}<rect x={0} y={340 + f * 230} width={1920} height={32} fill="#FFD23A" {...O} strokeWidth={6} />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={60 + i * 215} y={346 + f * 230} width={70} height={20} rx={4} fill="#FFF" {...O} strokeWidth={3} />)}</g>)}
    <rect width={1920} height={96} fill="#FF5A8A" {...O} />{Array.from({ length: 13 }, (_, i) => <circle key={i} cx={70 + i * 150} cy={48} r={20} fill={Math.sin(t * 5 + i) > 0 ? "#FFF6A0" : "#FFC84A"} {...O} strokeWidth={4} />)}
    <Suelo col="#8AE8F0" lin="#58C4D0" />
  </g>
);
/** tienda pequeña de regalos */
const Regalos: React.FC<{ t: number; tipos?: TM[] }> = ({ t, tipos = ["hamb", "hamb", "hamb", "hamb"] }) => (
  <g>
    <rect width={1920} height={1080} fill="#FFB84A" />{Array.from({ length: 11 }, (_, i) => <rect key={i} x={i * 180} width={90} height={900} fill="#FFF" opacity={0.2} />)}
    <RepM x={120} y={360} w={620} tipos={tipos} t={t} s={1.1} /><Repisa x={120} y={610} w={620}>{[0, 1, 2, 3, 4].map((i) => <Jug key={i} x={180 + i * 122} y={608} i={i + 1} s={1.25} t={t} />)}</Repisa>
    <RepM x={1180} y={360} w={620} tipos={[...tipos].reverse()} t={t + 1} s={1.1} /><Repisa x={1180} y={610} w={620}>{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${1260 + i * 155} 608)`}><rect x={-46} y={-86} width={92} height={86} fill={["#FF6A8A", "#5CB8F0", "#5CD070", "#B07AF5"][i]} {...O} /><path d="M 0 -86 L 0 0 M -46 -46 L 46 -46" stroke="#FFF" strokeWidth={12} /><path d="M 0 -86 q -40 -40 -36 -4 Z M 0 -86 q 40 -40 36 -4 Z" fill="#FFF" {...O} strokeWidth={4} /></g>)}</Repisa>
    <g><rect x={810} y={170} width={300} height={440} fill="#8EE0FF" {...O} strokeWidth={8} /><path d="M 826 186 L 910 186 L 826 340 Z" fill="#FFF" opacity={0.6} /><path d="M 814 540 Q 960 470 1106 530 L 1106 606 L 814 606 Z" fill="#5CD070" /><path d="M 790 150 L 1130 150 L 1160 230 L 760 230 Z" fill="#E8404A" {...O} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${830 + i * 85} 152 L ${814 + i * 93} 230 L ${858 + i * 93} 230 L ${872 + i * 80} 152 Z`} fill="#FFF" opacity={0.85} />)}</g>
    <Suelo col="#F08A6A" lin="#D06A4A" />
  </g>
);
/** bodega gigante de la empresa */
const Bodega: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={1920} height={1080} fill="#4AB0F5" /><path d="M 0 0 L 1920 0 L 1920 90 L 960 170 L 0 90 Z" fill="#3A7AE0" {...O} />
    {[300, 960, 1620].map((x) => <g key={x}><path d={`M ${x - 60} 120 L ${x + 60} 120 L ${x + 260} 900 L ${x - 260} 900 Z`} fill="#FFF7B0" opacity={0.2} /><rect x={x - 70} y={100} width={140} height={28} rx={10} fill="#FFF3A0" {...O} /></g>)}
    {[0, 1, 2, 3].map((f) => <g key={f}>{Array.from({ length: 11 }, (_, i) => <Cart key={i} x={90 + i * 174 + rnd(i + f * 11) * 12} y={318 + f * 190} w={162} h={f === 0 ? 150 : 158} i={i + f * 2} rot={(rnd(i * 3 + f) - 0.5) * 4} />)}<rect x={0} y={318 + f * 190} width={1920} height={24} fill="#FF7A2E" {...O} /></g>)}
    {[10, 640, 1260, 1890].map((x) => <rect key={x} x={x - 14} y={150} width={28} height={760} fill="#2F5AD0" {...O} />)}
    <Suelo col="#FFD88A" lin="#E8B458" />
  </g>
);
const Patio: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={1920} height={1080} fill="#6FD0FF" /><circle cx={300} cy={190} r={70} fill="#FFF07A" /><rect y={520} width={1920} height={200} fill="#2F8AE0" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${i * 340 + Math.sin(t * 2 + i) * 20} ${580 + (i % 3) * 36} q 40 -20 80 0 q 40 20 80 0`} fill="none" stroke="#BFF0FF" strokeWidth={7} />)}
    {[0, 1, 2, 3].map((f) => [0, 1, 2, 3, 4].map((c) => (f === 3 && c !== 0 && c !== 4) ? null : <g key={`${f}${c}`} transform={`translate(${20 + c * 380} ${760 - f * 150})`}><rect width={370} height={146} fill={["#FF5A5A", "#FFB02E", "#28B890", "#8A5CF5", "#FF6FB0"][(f * 2 + c) % 5]} {...O} strokeWidth={6} />{Array.from({ length: 11 }, (_, i) => <path key={i} d={`M ${30 + i * 31} 12 L ${30 + i * 31} 134`} stroke="#000" opacity={0.2} strokeWidth={8} />)}</g>))}
    <Suelo col="#FFCF7A" lin="#E8AC48" />
  </g>
);
/** tiradero: el camión vacía muñecos */
const Tiradero: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Rayos x={1250} y={420} t={t} a="#FFB43A" b="#FFCB5A" />
    <path d="M 0 700 Q 300 560 640 680 Q 1000 560 1320 660 Q 1640 560 1920 660 L 1920 1080 L 0 1080 Z" fill="#7AD860" /><rect y={880} width={1920} height={200} fill="#E8A05A" {...O} />
    {/* camión de volteo */}
    <g transform="translate(560 900)"><rect x={-420} y={-90} width={660} height={36} fill="#3A4A9A" {...O} /><path d="M 60 -90 L 60 -330 L 180 -330 L 250 -210 L 250 -90 Z" transform="translate(-480 0)" fill="#28B870" {...O} strokeWidth={7} /><rect x={-390} y={-306} width={110} height={90} fill="#D0F4FF" {...O} />
      <g transform="rotate(-26 220 -90)"><path d="M -200 -96 L 230 -96 L 270 -310 L -200 -310 Z" fill="#3FD088" {...O} strokeWidth={8} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-130 + i * 100} -300 L ${-130 + i * 100} -104`} stroke="#209A60" strokeWidth={13} />)}{[0, 1, 2, 3, 4, 5].map((i) => <Mun key={i} x={-150 + i * 74} y={-296} s={0.85} tipo="vinil" v={i} t={t * 2} d={i} />)}</g>
      {[-330, -60, 120].map((x) => <g key={x}><circle cx={x} cy={-30} r={58} fill="#222" {...O} strokeWidth={7} /><circle cx={x} cy={-30} r={26} fill="#FFD23A" {...O} /></g>)}</g>
    {/* cascada de muñecos */}
    {Array.from({ length: 16 }, (_, i) => { const k = (t * 0.75 + i / 16) % 1, x = 800 + k * 480 + (rnd(i) - 0.5) * 220, y = 500 + k * k * 420 - Math.sin(k * 3.1) * 80; return <g key={i} transform={`translate(${x} ${y}) rotate(${k * 420 + i * 60})`}><Mun y={70} s={0.95} tipo="vinil" v={i} amp={0} /></g>; })}
    {Array.from({ length: 34 }, (_, i) => { const f = i % 3, x = 1010 + rnd(i) * 620; return <g key={`m${i}`} transform={`translate(${x} ${960 - f * 50 - (1 - Math.abs(x - 1320) / 330) * 150 + (i % 5) * 16}) rotate(${(rnd(i + 5) - 0.5) * 220})`}><Mun y={60} s={0.9} tipo="vinil" v={i} amp={0} /></g>; })}
  </g>
);
/** escenario de presentación */
const Tarima: React.FC<{ t: number; sube?: number; v?: number; fiesta?: boolean }> = ({ t, sube = 1, v = 2, fiesta }) => (
  <g>
    <Rayos x={1180} y={480} t={t} a={fiesta ? "#FF5A9A" : "#5A4AE8"} b={fiesta ? "#FF7FB4" : "#7466F5"} />
    {[-1, 1].map((q) => <path key={q} d={q < 0 ? "M 0 0 L 260 0 Q 200 400 120 900 L 0 900 Z" : "M 1920 0 L 1660 0 Q 1720 400 1800 900 L 1920 900 Z"} fill="#E8303E" {...O} strokeWidth={7} />)}{[60, 130].map((x) => <path key={x} d={`M ${x} 0 Q ${x - 10} 400 ${x - 30} 900 M ${1920 - x} 0 Q ${1930 - x} 400 ${1950 - x} 900`} stroke="#B01E2E" strokeWidth={9} fill="none" />)}
    {[500, 960, 1420].map((x, i) => <g key={x}><path d={`M ${x} 60 L ${1000 + Math.sin(t + i) * 200} 900 L ${1360 + Math.sin(t + i) * 200} 900 Z`} fill="#FFF7B0" opacity={0.17} /><rect x={x - 34} y={10} width={68} height={60} rx={10} fill="#FFD23A" {...O} /></g>)}
    <rect y={890} width={1920} height={190} fill="#FFB02E" {...O} strokeWidth={7} />{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={60 + i * 120} cy={1010} r={22} fill={Math.sin(t * 6 + i) > 0 ? "#FFF" : "#FFE98A"} {...O} />)}
    <path d="M 1180 890 L 1210 720 L 1530 720 L 1560 890 Z" fill="#3FD0E0" {...O} strokeWidth={7} /><g transform={`translate(1370 ${720 + (1 - sube) * 500})`} opacity={sube > 0.02 ? 1 : 0}><Mun s={2.4} tipo="vinil" v={v} t={t} amp={4} /></g>
    {sube < 0.98 && <rect x={1180} y={724} width={380} height={166} fill="#3FD0E0" {...O} />}
  </g>
);
/** línea de fábrica con banda */
const Fabrica: React.FC<{ t: number; tipo?: TM; col?: string }> = ({ t, tipo = "hamb", col = "#5AE0D0" }) => (
  <g>
    <rect width={1920} height={1080} fill={col} />{Array.from({ length: 7 }, (_, i) => <g key={i}><rect x={40 + i * 280} y={170} width={210} height={230} fill="#FFF6B0" {...O} strokeWidth={7} /><path d={`M ${145 + i * 280} 174 L ${145 + i * 280} 396`} {...O} /></g>)}
    <path d="M 0 90 L 1920 90 M 0 130 L 1920 130" stroke="#FF7A4A" strokeWidth={26} />
    <g><rect x={90} y={450} width={330} height={330} rx={20} fill="#FF6A8A" {...O} strokeWidth={7} /><rect x={140} y={490} width={230} height={100} rx={12} fill="#FFE98A" {...O} /><path d={`M 255 575 l ${Math.cos(t * 3) * 46} ${-Math.abs(Math.sin(t * 3)) * 60}`} {...O} strokeWidth={9} />{[0, 1, 2].map((i) => <circle key={i} cx={180 + i * 74} cy={650} r={22} fill={Math.sin(t * 7 + i * 2) > 0 ? "#5CD070" : "#FFD23A"} {...O} />)}</g>
    {[760, 1360].map((x, i) => <g key={x}><rect x={x - 30} y={130} width={60} height={250 + Math.sin(t * 5 + i) * 60} fill="#8A5CF5" {...O} strokeWidth={6} /><path d={`M ${x - 60} ${380 + Math.sin(t * 5 + i) * 60} l 120 0 l -20 44 l -80 0 Z`} fill="#FFD23A" {...O} strokeWidth={6} /></g>)}
    <Suelo col="#FFC46A" lin="#E8A040" />
    <rect x={400} y={770} width={1520} height={56} rx={26} fill="#3A4A9A" {...O} strokeWidth={7} />{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={450 + i * 110} cy={798} r={18} fill="#A8B8F0" {...O} />)}
    {Array.from({ length: 10 }, (_, i) => { const x = 400 + ((i * 165 + t * 130) % 1650); return <Mun key={i} x={x} y={770} s={1.15} tipo={tipo} v={i} t={t} d={i} />; })}
  </g>
);

const cajaPiso = (t: number, tipos: TM[] = ["hamb"]) => <g><Cart x={360} y={1010} w={230} h={150} i={1} /><Mun x={360} y={862} s={1.1} tipo={tipos[0]} t={t} /></g>;

export const PLANOS: Plano[] = [
  // ---------- s01 GANCHO ----------
  { a: "s01", set: (t) => <Tiradero t={t} />, act: (t, k) => [xx(1, OBRERO, { x: 1700, flip: true, emo: k < 2 ? "preocupado" : "triste", ...G.arriba(t), sudor: 1 })] },
  { a: "s01a", o: 4, set: (t) => <CocheraT t={t} lleno={3} baila={1.6} />, act: (t) => [yo({ ...camina(t, S("s01a") + 3.8, S("s01a") + 7, 480, 900), ...G.cargar, manoD: <CajaM />, emo: "preocupado", sudor: 1, ladeo: Math.sin(t * 4) * 5 })], frente: () => <Torre x={1700} y={1040} n={2} w={230} h={160} seed={2} /> },
  { a: "s01b", set: (t) => <CocheraT t={t} lleno={3} baila={0.5} />, act: (t, k) => [
      ma({ ...camina(t, S("s01b") - 0.2, S("s01b") + 1.2, 1700, 1240), emo: k > 2.6 ? "preocupado" : "feliz", ...(k > 1.3 ? G.da : {}), manoD: <Mun t={t} s={0.75} amp={14} /> }),
      yo({ x: 820, ...G.cargar, manoD: <CajaM />, emo: k > 2.6 ? "triste" : "orgullo", mira: [1, 0], sudor: 0.7 })] },
  { a: "s01c", set: (t) => <CocheraT t={t} lleno={3} />, act: (t, k) => [
      yo({ x: 960, ...G.rasca(t), bD: { h: 80, c: 10 }, manoD: <Mun t={t} s={0.8} amp={16} />, emo: k < 1.8 ? "triste" : "pensando", mira: [1, 0] }),
      ma({ ...camina(t, S("s01c"), S("s01c") + 3.4, 1300, 1800), emo: "pensando" })], frente: (t) => cajaPiso(t) },

  // ---------- s02 QUIÉN ERES ----------
  { a: "s02a", set: (t) => <g><Colonia t={t} hora="manana" /><Arbol x={250} y={850} s={1.1} t={t} col="#3FA860" /><Arbol x={1720} y={850} s={1.2} t={t} col="#3FA860" /></g>,
    act: (t) => [yo({ look: { ...TU, mochila: "#FF7A4A" }, ...camina(t, S("s02a"), S("s02a") + 4.6, 380, 1250), emo: "feliz" })],
    frente: (t) => <g><Perrito {...camina(t, S("s02a"), S("s02a") + 4.6, 130, 960)} y={985} t={t} /><Pajaro x={1500 - (t - S("s02a")) * 90} y={300} t={t} vuela flip /></g> },
  { a: "s02b", set: (t) => <Estudio t={t} />, act: (t) => [yo({ x: 860, y: 900, sentado: true, emo: "orgullo", bD: { h: 46 + 8 * Math.sin(t * 9), c: 50 }, bI: { h: 30, c: 60 }, frenteI: true, mira: [1, 2], manoD: <path d="M 0 6 L 26 -44" stroke="#FF9A2E" strokeWidth={11} strokeLinecap="round" /> })],
    frente: () => <g><MesaF x={700} w={760} y={765} /><g transform="translate(1040 762)"><rect x={-70} y={-12} width={230} height={14} fill="#FFF" {...O} /><path d="M 230 0 l 0 -74 l 70 0 l 0 74 Z" fill="#FF6A8A" {...O} />{[0, 1, 2].map((i) => <path key={i} d={`M ${246 + i * 18} -74 l ${i * 8 - 8} -48`} stroke={["#2FA8E0", "#FFD23A", "#5CD070"][i]} strokeWidth={10} />)}</g></g> },
  { a: "s02b", o: 2.4, set: (t) => <Estudio t={t} noche />, act: (t) => [yo({ ...camina(t, S("s02b") + 2.3, S("s02b") + 4, 760, 1050), ...G.cargar, manoD: <g><Jug x={-90} y={20} i={0} t={t} s={1.2} /><Jug x={-10} y={20} i={4} s={1.1} /><Jug x={-50} y={-70} i={3} /></g>, emo: "feliz" })], frente: (t) => <Gato x={500} y={970} t={t} /> },
  { a: "s02c", set: (t) => <Estudio t={t} noche />, act: (t, k) => [yo({ x: 760, y: 910, sentado: true, ...G.teclea(t), emo: k < 3.5 ? "pensando" : "sorpresa", mira: [1, 1] })], frente: (t) => <Compu x={760} y={910} t={t} tipo="pc" pantalla="#FFB04A" /> },
  { a: "s02d", full: (t, k) => <Subasta t={t} k={k} /> },
  { a: "s02d", o: 3.4, set: (t) => <Estudio t={t} noche />, act: (t, k) => [yo({ x: 900, emo: k < 1 ? "sorpresa" : "enojado", ...G.arriba(t), salto: Math.abs(Math.sin(k * 6)) * 24, boca: 0.5 })], frente: (t) => <Gato x={1300} y={960} t={t} flip /> },
  { a: "s02e", set: (t) => <Estudio t={t} />, act: (t, k) => [
      ma({ ...camina(t, S("s02e") - 0.2, S("s02e") + 1.1, 1750, 1230), ...(k > 1.3 ? G.senala(t) : {}), emo: k > 2.6 ? "enojado" : "pensando", mira: k > 2 ? [0, 2] : [0, 0] }),
      yo({ x: 780, ...G.cargar, manoD: <Jug x={-57} y={20} i={0} s={1.5} t={t} />, emo: k > 2 ? "preocupado" : "feliz", rubor: k > 2 ? 0.8 : 0 })], frente: () => <Parche x={806} y={872} /> },
  { a: "s02f", set: (t) => <Estudio t={t} />, act: (t, k) => [
      yo({ x: 860, emo: k > 2 ? "feliz" : "sorpresa", mira: [0, 2], yaw: 0.1, ...(k > 2 ? G.rasca(t) : { bD: { h: 20, c: 0 } }), inclina: k < 2 ? 12 : 0, rubor: 1 }),
      ma({ x: 1260, flip: true, ...G.cruz, emo: k > 2 ? "orgullo" : "neutral", ladeo: Math.sin(t * 5) * 5 })], frente: () => <Parche x={886} y={872} /> },

  // ---------- s03 LA IDEA ----------
  { a: "s03a", set: (t) => <CasaMama t={t} />, act: (t) => [
      yo({ x: 720, y: 930, ...G.da, manoD: <Papel />, emo: "orgullo", bI: { h: -40 - 10 * Math.sin(t * 5), c: -40 } }),
      ma({ x: 1190, y: 930, flip: true, bD: { h: 74, c: -4 + 3 * Math.sin(t * 3) }, manoD: <Cafetera y={30} rot={24} s={0.95} />, emo: "neutral", mira: [0, 2] })],
    frente: (t) => <MesaDes t={t} /> },
  { a: "s03b", set: (t) => <CasaMama t={t} />, act: (t, k) => [
      ma({ ...camina(t, S("s03b"), S("s03b") + 1.4, 1500, 1150), ...(k > 1.5 ? { bD: { h: 60 + 40 * Math.sin(t * 5), c: 60 }, bI: { h: -60 + 30 * Math.sin(t * 5), c: -50 } } : {}), emo: k < 3.4 ? "sorpresa" : "pensando" }),
      yo({ x: 720, ...(k > 3.4 ? G.cabeza : G.pecho), manoD: <Papel />, emo: k > 3 ? "sorpresa" : "preocupado" })], frente: (t) => <Gato x={420} y={980} t={t} /> },
  { a: "s03c", set: (t) => <CasaMama t={t} />, act: (t) => [
      yo({ x: 800, ladeo: Math.sin(t * 9) * 15, ...G.cintura, emo: "feliz", salto: Math.abs(Math.sin(t * 5)) * 14 }),
      ma({ x: 1200, flip: true, ...G.boca, emo: "sorpresa", ladeo: Math.sin(t * 9) * 5 })] },
  { a: "s03d", set: (t) => <CasaMama t={t} />, act: (t, k) => [
      ma({ x: 1090, flip: true, ...G.da, manoD: <Papel />, bI: { h: -20 - 10 * Math.sin(t * 6), c: -30 }, emo: k > 2 ? "triste" : "pensando", mira: [1, 0] }),
      yo({ x: 680, ...G.habla(t), emo: "preocupado" })], frente: () => <MesaF x={90} w={420} y={790} mantel="#3FC8F0" /> },
  { a: "s03e", set: (t) => <CasaMama t={t} />, act: (t, k) => [
      ma({ x: 1180, flip: true, bD: { h: 40 + 90 * Math.abs(Math.sin(k * 2.4)), c: 100 }, emo: "preocupado", mira: [0, -3] }),
      yo({ x: 700, y: 900, sentado: true, bD: { h: 46 + 10 * Math.sin(t * 10), c: 48 }, emo: "orgullo", mira: [1, 3] })], frente: (t) => <MesaDes t={t} /> },
  { a: "s03e", o: 2.5, full: (t, k) => <Servi t={t} k={k} /> },

  // ---------- s04 EL SALTO ----------
  { a: "s04a", full: (t, k) => <Documento t={t} k={k} titulo="CARTA DE RENUNCIA" /> },
  { a: "s04a", o: 2.2, set: (t) => <Oficina t={t} />, act: (t, k) => [
      yo({ ...camina(t, S("s04a") + 2, S("s04a") + 5, 700, 1300), ...G.arriba(t), emo: "feliz", manoD: <Hoja /> }),
      xx(1, JEFE, { x: 420, emo: k > 0.8 ? "sorpresa" : "enojado", ...G.senala(t) })], frente: () => <MesaF x={120} w={480} y={760} col="#B85AE0" /> },
  { a: "s04b", set: (t) => <CocheraT t={t} tipos={["proto"]} />, act: (t) => [yo({ x: 860, y: 930, bD: { h: 60 + 24 * Math.sin(t * 6), c: 30 }, manoD: <Fajo />, bI: { h: 40, c: 30 }, frenteI: true, emo: "orgullo", mira: [1, 2] })],
    frente: (t) => <g><MesaF x={620} w={860} /><g transform="translate(1240 746)"><ellipse cx={0} cy={-52} rx={72} ry={50} fill="#FF8AB8" {...O} strokeWidth={6} /><circle cx={62} cy={-62} r={30} fill="#FF8AB8" {...O} /><ellipse cx={84} cy={-58} rx={12} ry={15} fill="#FF6AA0" {...O} strokeWidth={4} /><circle cx={60} cy={-74} r={5} fill={TINTA} /><path d="M -34 -8 L -34 4 M 34 -8 L 34 4" {...O} strokeWidth={16} /></g>{Array.from({ length: 9 }, (_, i) => { const k = cl((t - S("s04b") - i * 0.25) / 0.3); return <circle key={i} cx={760 + (i % 5) * 58} cy={736 - Math.floor(i / 5) * 14 - (1 - k) * 130} r={17} fill="#FFD23A" {...O} strokeWidth={4} opacity={k} />; })}</g> },
  { a: "s04b", o: 3.1, set: (t) => <Fabrica t={t} />, act: (t, k) => [yo({ x: 1080, y: 760, s: 0.9, ...G.senala(t), emo: k > 1.4 ? "feliz" : "sorpresa", sombra: false }), xx(1, OBRERO, { x: 580, y: 760, s: 0.9, ...G.trabaja(t), emo: "neutral", sombra: false })], frente: (t) => <Banda t={t} tipo="hamb" /> },
  { a: "s04c", set: (t) => <Colonia t={t} hora="dia" />, act: (t, k) => [
      xx(1, OBRERO, { ...camina(t, S("s04c") - 0.2, S("s04c") + 2.4, 1300, 980), ...G.cargar, manoD: <CajaM i={1} />, emo: "preocupado", sudor: 1 }),
      yo({ x: 600, ...G.arriba(t), emo: k > 0.8 ? "feliz" : "sorpresa", salto: Math.abs(Math.sin(t * 6)) * 20 })], frente: () => <Camioneta x={1560} y={975} /> },
  { a: "s04d", set: (t) => <CocheraT t={t} lleno={3} baila={0.8} />, act: (t) => [yo({ x: 1160, ...G.arriba(t), inclina: -6, emo: "preocupado", sudor: 1 })],
    frente: (t, k) => <g><Torre x={760} y={1050} n={3} w={260} h={170} seed={4} /><Torre x={1500} y={1050} n={3} w={260} h={170} seed={6} /><Gato x={mx(330, 560, rr(k, 0, 1.4)) + (k > 1.4 ? Math.sin(k * 16) * 7 : 0)} y={985} t={t} s={1.5} paso={k < 1.4 ? t * 2 : null} /></g> },
  { a: "s04e", set: (t) => <CocheraT t={t} lleno={3} />, act: (t) => [
      ma({ ...camina(t, S("s04e") - 0.2, S("s04e") + 1.6, 380, 1060), ...(t > S("s04e") + 1.6 ? { bD: { h: 120, c: 20 }, bI: { h: -120, c: -20 } } : {}), emo: "enojado", mira: [Math.sin(t * 5) * 2, 0] }),
      yo({ x: 1420, flip: true, ...G.cabeza, emo: "preocupado", rubor: 0.8 })] },
  { a: "s04f", set: (t) => <CocheraT t={t} lleno={2} />, act: (t, k) => [
      yo({ x: 1180, ...G.senala(t), emo: k > 2 ? "feliz" : "preocupado" }),
      ma({ x: 860, ...(k > 1.6 ? G.cintura : G.boca), emo: k > 1.6 ? "enojado" : "sorpresa", inclina: k < 1.6 ? 10 : 0 })], frente: (t) => <Torre x={1760} y={1050} n={3} w={230} h={160} seed={3} t={t} /> },
  // ---------- s05 LOS PRIMEROS FRACASOS ----------
  { a: "s05a", set: (t) => <CocheraT t={t} lleno={2} />, act: (t, k) => [yo({ ...camina(t, S("s05a"), S("s05a") + 2.4, 700, 1040), ...(k > 2.4 ? { bD: { h: 50 + 14 * Math.sin(t * 7), c: 60 }, bI: { h: 40, c: 60 }, frenteI: true } : {}), manoD: <Hoja />, emo: k > 2 ? "triste" : "feliz", mira: k > 2 ? [1, 2] : [0, 0] })], frente: (t) => cajaPiso(t) },
  { a: "s05b", set: (t) => <Regalos t={t} />, act: (t, k) => [
      xx(1, TENDERA, { x: 700, ...G.da, manoD: <Mun t={t} s={0.7} />, emo: "feliz" }),
      xx(2, VEC1, { ...camina(t, S("s05b"), S("s05b") + 1.4, 1500, 1190), flip: true, ...(k > 1.4 ? G.da : {}), manoD: <Fajo />, emo: "feliz" })], frente: () => <MesaF x={380} w={560} y={775} col="#8A5CF5" /> },
  { a: "s05b", o: 3, set: (t) => <CocheraT t={t} lleno={2} />, act: (t, k) => [yo({ x: 980, ...G.oreja, manoD: <TelC />, bI: { h: -46 - 20 * Math.sin(t * 6), c: -40 }, emo: k > 1.6 ? "enojado" : "preocupado", ladeo: Math.sin(t * 3) * 5 })], frente: (t) => <g><MesaF x={1130} w={420} y={790} col="#FFD23A" /><Telefono x={1330} y={788} t={t} sinBocina /></g> },
  { a: "s05c", set: (t) => <CocheraT t={t} lleno={2} />, act: (t, k) => [yo({ x: 960, ...(k < 1.6 ? { bD: { h: 110, c: 10 }, bI: { h: -110, c: -10 } } : G.cabeza), emo: "preocupado", sudor: 1 })] },
  { a: "s05c", o: 2.4, full: (t, k) => <Libreta k={k + 0.6} manga="#B4CBE6" filas={[["Cajas en cochera", "1,200"], ["Tiendas que pagan", "0"], ["Llamadas al buzón", "46"], ["En el banco", "$14.50"]]} total="¡Ni para tacos!" /> },
  { a: "s05d", set: (t) => <CocheraT t={t} lleno={2} />, act: (t, k) => [
      ma({ ...camina(t, S("s05d") - 0.2, S("s05d") + 1.2, 1650, 1220), ...(k > 1.4 ? { bD: { h: 76 + 10 * Math.sin(t * 5), c: 14 } } : {}), manoD: <Tamal />, emo: k > 3 ? "feliz" : "triste" }),
      yo({ x: 800, ...(k > 3 ? G.da : { bD: { h: 10, c: 0 } }), manoD: k > 4 ? <Tamal /> : undefined, emo: k > 4 ? "sorpresa" : "triste", mira: [1, 1] })] },
  { a: "s05e", set: (t) => <CocheraT t={t} lleno={2} noche foco={t > S("s05e") + 1.9} />, act: (t, k) => [yo({ ...camina(t, S("s05e") - 0.2, S("s05e") + 1.6, 420, 860), ...(k > 1.6 ? { bD: { h: 172, c: k < 2.2 ? 0 : -8 } } : {}), emo: k > 2.2 ? "triste" : "pensando", mira: [1, -1] })] },
  { a: "s05e", o: 3.7, set: (t) => <CocheraT t={t} lleno={2} noche />, act: (t, k) => [yo({ x: 1400, y: 900, sentado: true, flip: true, ...G.cabeza, emo: "triste", lagrima: k > 2 ? 0.8 : 0 })],
    frente: (t) => <g><MesaF x={300} w={860} y={770} col="#8A5CF5" />{[0, 1, 2, 3, 4].map((i) => <Mun key={i} x={400 + i * 165} y={768} s={1.6} tipo="hamb" t={t * 1.5} amp={17} d={i * 0.2} />)}</g> },

  // ---------- s06 LA OPORTUNIDAD ----------
  { a: "s06a", set: (t) => <CocheraT t={t} lleno={1} />, act: (t, k) => [yo({ ...camina(t, S("s06a") - 0.2, S("s06a") + 1.4, 560, 900), ...(k > 1.5 ? G.oreja : {}), manoD: k > 1.5 ? <TelC /> : undefined, emo: k > 2.2 ? "sorpresa" : "pensando", salto: k > 2.2 ? Math.abs(Math.sin(k * 7)) * 26 : 0 })],
    frente: (t) => <g><MesaF x={1010} w={420} y={790} col="#FFD23A" /><Telefono x={1210} y={788} t={t} suena={t < S("s06a") + 1.4} sinBocina={t > S("s06a") + 1.4} /></g> },
  { a: "s06a", o: 3.5, set: (t) => <Cine t={t} />, act: (t) => [
      yo({ x: 960, y: 930, emo: "feliz", mira: [0, -2], bD: { h: 60 + 40 * Math.sin(t * 6), c: 90 }, salto: Math.abs(Math.sin(t * 5)) * 12, silla: false }),
      xx(1, EXTRA(1), { x: 640, y: 940, emo: "feliz", ...G.boca }), xx(2, EXTRA(3), { x: 1290, y: 940, flip: true, emo: "feliz", ...G.arriba(t) })],
    frente: () => <g>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${i * 220 - 10} 1080 L ${i * 220} 860 Q ${i * 220 + 100} 820 ${i * 220 + 200} 860 L ${i * 220 + 210} 1080 Z`} fill={i % 2 ? "#E8303E" : "#FF4A5A"} {...O} strokeWidth={7} />)}</g> },
  { a: "s06b", set: (t) => <Oficina t={t} col="#8AF0C8" />, act: (t, k) => [
      xx(1, JEFE, { x: 1240, y: 930, flip: true, ...G.da, manoD: <Hoja />, emo: "orgullo", boca: k < 4 ? 0.3 + 0.3 * Math.sin(t * 14) : 0 }),
      yo({ x: 700, y: 930, ...(k > 2.6 ? G.cabeza : { bD: { h: 70, c: 14 } }), emo: k > 2.6 ? "sorpresa" : "feliz", sudor: k > 2.6 ? 1 : 0 })], frente: () => <MesaF x={760} w={420} y={775} col="#E8503A" /> },
  { a: "s06c", set: (t) => <CocheraT t={t} lleno={1} />, act: (t, k) => [yo({ ...(k < 2.6 ? camina(t, S("s06c") - 0.2, S("s06c") + 2.4, 620, 1200) : camina(t, S("s06c") + 2.5, S("s06c") + 5.6, 1200, 640)), bI: { h: -150, c: -60 }, frenteI: true, emo: "preocupado", sudor: 1 })], frente: (t) => <Perrito x={420} y={985} t={t} feliz={false} /> },
  { a: "s06d", full: (t, k) => <Documento t={t} k={k} titulo="CONTRATO DE LICENCIA" dato="$5,000 USD" tiembla={1} /> },
  { a: "s06d", o: 3, set: (t) => <CocheraT t={t} lleno={1} />, act: (t, k) => [yo({ x: 940 + Math.sin(t * 38) * 3, bD: { h: 112 + Math.sin(t * 30) * 4, c: 20 }, manoD: <Hoja />, bI: { h: -20, c: -30 }, emo: k > 1.4 ? "orgullo" : "preocupado", mira: [1, -1], sudor: 0.8 })], frente: (t) => cajaPiso(t) },
  { a: "s06e", set: (t) => <CasaMama t={t} gotera />, act: (t, k) => [
      ma({ x: 1120, flip: true, emo: k < 3.4 ? "enojado" : "pensando", ...(k < 1.6 ? { bD: { h: 160, c: 0 } } : k < 3.4 ? G.senala(t) : { bD: { h: 120, c: 70 + 20 * Math.sin(t * 9) } }) }),
      yo({ x: 700, ...G.cruz, emo: k > 3.4 ? "sorpresa" : "preocupado", mira: k < 1.6 ? [1, -3] : [1, 0] })] },
  { a: "s06f", set: (t) => <CasaMama t={t} noche />, act: (t) => [yo({ x: 860, y: 900, sentado: true, bD: { h: 40, c: 118 }, bI: { h: 30 + 4 * Math.sin(t * 9), c: 70 }, frenteI: true, emo: "pensando", mira: [0, -2], ladeo: Math.sin(t * 1.5) * 5 })], frente: (t) => <MesaDes t={t} /> },
  { a: "s06f", o: 2.5, set: (t) => <CocheraT t={t} lleno={1} />, act: (t, k) => [yo({ x: 880, ...G.oreja, manoD: <TelC />, bI: { h: -60 - 40 * Math.sin(t * 6), c: -30 }, emo: "orgullo", boca: k < 2 ? 0.3 + 0.3 * Math.sin(t * 15) : 0 })], frente: (t) => <g><MesaF x={1010} w={420} y={790} col="#FFD23A" /><Telefono x={1210} y={788} t={t} sinBocina /></g> },

  // ---------- s07 EL TRUCO QUE FUNCIONÓ ----------
  { a: "s07a", set: (t) => <CocheraT t={t} lleno={1} tipos={["agente", "agente", "agente", "agente"]} />, act: (t, k) => [yo({ x: 760, ...G.da, manoD: <Mun t={t} s={0.95} tipo="agente" amp={14} />, emo: k > 2 ? "sorpresa" : "orgullo", mira: k > 2 ? [2, 1] : [1, 0], bI: { h: -42, c: -100 } })], frente: (t) => <g><MesaF x={1010} w={440} y={790} col="#FFD23A" /><Telefono x={1220} y={788} t={t} suena /></g> },
  { a: "s07a", o: 3.6, set: (t) => <CocheraT t={t} lleno={1} tipos={["agente", "agente", "agente", "agente"]} />, act: (t) => [yo({ x: 900, bD: { h: 150, c: 52 }, bI: { h: -150, c: -52 }, manoD: <TelC />, manoI: <TelC />, frenteI: true, emo: "feliz", ladeo: Math.sin(t * 8) * 12, boca: 0.4 + 0.3 * Math.sin(t * 15), sudor: 0.8 })], frente: (t) => <g><MesaF x={1040} w={560} y={790} col="#FFD23A" /><Telefono x={1180} y={788} t={t} suena /><Telefono x={1420} y={788} t={t + 0.7} suena /></g> },
  { a: "s07b", set: (t) => <CocheraT t={t} lleno={1} tipos={["agente", "agente", "agente", "agente"]} />, act: (t) => [
      yo({ x: 720, y: 930, ...G.trabaja(t * 1.3), emo: "feliz", mira: [1, 2], sudor: 0.7 }),
      xx(1, AMIGO, { x: 1240, y: 930, flip: true, ...G.trabaja(t * 1.3 + 1), emo: "feliz", mira: [1, 2] })], frente: (t) => <Empaque t={t} /> },
  { a: "s07b", o: 3.6, set: (t) => <Colonia t={t} hora="dia" />, act: (t) => [
      yo({ x: 420, ...G.da, manoD: <CajaM />, emo: "feliz" }),
      ...[0, 1, 2, 3, 4].map((i) => xx(i + 1, [VEC1, AMIGO, EXTRA(2), VEC2, EXTRA(4)][i], { x: 790 + i * 230 - 60 * ((t * 0.6) % 1), flip: true, paso: t * 1.2, emo: "feliz" as const, ...(i % 2 ? G.arriba(t + i) : G.habla(t + i)) }))], frente: () => <Torre x={150} y={1020} n={5} w={210} h={140} seed={4} /> },
  { a: "s07c", set: (t) => <CocheraT t={t} lleno={3} tipos={["agente", "agente", "agente", "agente"]} />, act: (t) => [
      yo({ x: 820, ...G.arriba(t), emo: "feliz", salto: Math.abs(Math.sin(t * 6)) * 36 }),
      ma({ x: 1220, flip: true, ...G.da, manoD: <g><ellipse cx={0} cy={-6} rx={58} ry={13} fill="#FFF" {...O} /><path d="M -34 -12 q 34 -50 68 0 Z" fill="#FF9A2E" {...O} /></g>, emo: "sorpresa" })], frente: (t) => cajaPiso(t, ["agente"]) },
  { a: "s07d", set: (t) => <CocheraT t={t} lleno={2} tipos={["agente", "agente", "agente", "agente"]} />, act: (t, k) => [
      ma({ x: 1130, flip: true, ...(k < 2.4 ? { ...G.da, manoD: <Mun t={t} s={0.8} tipo="agente" amp={16} /> } : { bD: { h: 60 + 16 * Math.sin(t * 8), c: 60 }, manoD: <Fajo /> }), emo: k < 2.4 ? "pensando" : "feliz" }),
      yo({ x: 700, ...(k > 2.4 ? G.arriba(t) : G.cintura), emo: k > 2.4 ? "feliz" : "preocupado" })] },
  { a: "s07e", set: (t) => <CasaMama t={t} />, act: (t) => [ma({ x: 860, y: 930, ...G.trabaja(t), emo: "orgullo", mira: [1, 2] }), xx(1, AMIGO, { ...camina(t, S("s07e"), S("s07e") + 3, 1500, 1250), ...G.cargar, manoD: <CajaM i={2} />, emo: "preocupado", sudor: 1 })],
    frente: (t) => <g><MesaF x={620} w={760} y={765} mantel="#FFD23A" />{[0, 1, 2].map((i) => <Cart key={i} x={1000 + i * 125} y={764} w={116} h={92} i={i} />)}<g transform={`translate(${700 + Math.sin(t * 9) * 8} 764)`}><circle cy={-34} r={34} fill="#FFF" {...O} /><circle cy={-34} r={15} fill="#FF6A8A" {...O} /></g></g> },
  { a: "s07e", o: 4.2, set: (t) => <CasaMama t={t} />, act: (t, k) => [
      ma({ x: 760, y: 930, ...(k > 1 ? G.senala(t) : G.boca), bI: { h: 34, c: 80 }, frenteI: true, manoI: <Taza />, emo: k > 1 ? "enojado" : "feliz" }),
      yo({ x: 1330, y: 930, flip: true, ...G.trabaja(t), emo: "preocupado", mira: [1, 2] })], frente: (t) => <g><MesaF x={820} w={420} y={775} mantel="#FFD23A" /><Cart x={1040} y={772} w={180} h={130} i={1} rot={13 * (1 - rr(t, S("s07e") + 6.2, S("s07e") + 7.4))} /></g> },

  // ---------- s08 CRECE ESCALÓN UNO ----------
  { a: "s08a", set: (t) => <TallerG t={t} />, act: (t) => [yo({ x: 860, y: 900, sentado: true, bD: { h: 46 + 9 * Math.sin(t * 10), c: 48 }, bI: { h: 34, c: 62 }, frenteI: true, emo: "pensando", mira: [1, 3], manoD: <path d="M 0 6 L 26 -44" stroke="#FF5A8A" strokeWidth={11} strokeLinecap="round" /> })], frente: (t) => <g><MesaF x={680} w={840} y={765} col="#8A5CF5" /><rect x={950} y={752} width={210} height={14} fill="#FFF" {...O} /><Mun x={1290} y={764} s={0.95} tipo="proto" t={t} /><g transform="translate(1430 764)"><Taza /></g></g> },
  { a: "s08a", o: 3.7, full: (t, k) => <Bocetos t={t} k={k} /> },
  { a: "s08b", set: (t) => <TallerG t={t} />, ver: [640, 520, 900, 270], act: (t, k) => [yo({ ...camina(t, S("s08b") - 0.2, S("s08b") + 5, 640, 1180), y: 930, ...(k < 5.4 ? { bD: { h: 60 + 16 * Math.sin(t * 5), c: 24 } } : G.cintura), emo: "orgullo", mira: [1, 2] })],
    frente: (t) => { const k = t - S("s08b"); return <g><MesaF x={560} w={1080} y={790} col="#8A5CF5" />{(["taquero", "perro", "abuela"] as TM[]).map((q, i) => { const p = cl((k - [0.9, 2.5, 4][i]) / 0.35); return <Mun key={q} x={780 + i * 310} y={788 - (1 - p) * 200} s={p * 1.45} tipo={q} t={t} d={i} amp={12} />; })}</g>; } },
  { a: "s08c", set: (t) => <TallerG t={t} />, act: (t) => [
      yo({ x: 780, bD: { h: 112, c: 14 }, manoD: <Mun t={t} s={0.95} tipo="taquero" amp={13} />, bI: { h: 10, c: 110 }, frenteI: true, emo: "feliz" }),
      xx(1, AMIGO, { x: 1280, flip: true, ...G.arriba(t), emo: "feliz", salto: Math.abs(Math.sin(t * 6)) * 18 })], frente: (t) => <Gato x={420} y={985} t={t} /> },
  { a: "s08d", set: (t) => <Regalos t={t} tipos={["taquero", "perro", "abuela", "taquero"]} />, act: (t, k) => [
      xx(1, TENDERA, { x: 700, ...G.oreja, manoD: <TelC />, bI: { h: -60 - 40 * Math.sin(t * 6), c: -20 }, emo: "feliz", boca: 0.3 + 0.3 * Math.sin(t * 15) }),
      xx(2, NINA, { ...camina(t, S("s08d"), S("s08d") + 2, 1550, 1150), ...(k > 2 ? G.arriba(t) : {}), emo: "feliz" })], frente: (t) => <g><MesaF x={760} w={320} y={790} col="#8A5CF5" /><Telefono x={920} y={788} t={t} sinBocina /></g> },
  { a: "s08d", o: 3.2, set: (t) => <TallerG t={t} />, act: (t) => [
      xx(1, OBRERO, { ...camina(t, S("s08d") + 3, S("s08d") + 6.4, 500, 1150), ...G.abraza, emo: "feliz" }),
      yo({ x: 1500, flip: true, ...G.saludo(t), emo: "feliz" })], frente: (t) => { const x = camina(t, S("s08d") + 3, S("s08d") + 6.4, 500, 1150).x; return <g transform={`translate(${x + 180} 0)`}><path d="M -50 640 L -38 950 L 130 950" fill="none" stroke="#E8404A" strokeWidth={16} /><Torre x={60} y={940} n={3} w={170} h={112} seed={7} t={t} baila={1.4} /><circle cx={-20} cy={965} r={24} fill="#222" {...O} /></g>; } },
  { a: "s08e", set: (t) => <TallerG t={t} />, act: (t, k) => [
      ma({ x: 1080, flip: true, bD: { h: 108, c: 20 }, manoD: <Mun t={t} s={1} tipo="abuela" amp={12} />, bI: { h: -42, c: -100 }, emo: k < 2.8 ? "sorpresa" : "enojado", ladeo: Math.sin(t * 6) * 7 }),
      yo({ x: 680, ...G.rasca(t), emo: k > 3 ? "preocupado" : "feliz", rubor: 1 })] },
  { a: "s08f", set: (t) => <CasaMama t={t} tele={t > S("s08f") + 2 ? "abuela" : undefined} />, act: (t, k) => [ma({ ...camina(t, S("s08f") - 0.2, S("s08f") + 1.6, 900, 1290), ...(k > 1.6 ? { bD: { h: 118, c: 10 } } : G.da), manoD: k < 2.1 ? <Mun t={t} s={0.9} tipo="abuela" /> : undefined, emo: "orgullo" }), yo({ x: 720, ...G.cintura, emo: "feliz" })] },
  { a: "s08f", o: 3.7, set: (t) => <CasaMama t={t} tele="abuela" />, act: (t) => [
      ma({ x: 1270, ...G.senala(t), emo: "orgullo", ladeo: Math.sin(t * 5) * 6, boca: 0.3 + 0.3 * Math.sin(t * 14) }),
      xx(1, VEC1, { x: 900, ...G.boca, emo: "sorpresa" }), xx(2, VEC2, { ...camina(t, S("s08f") + 3.6, S("s08f") + 5, 250, 620), emo: "sorpresa" })] },

  // ---------- s09 EL CANSANCIO ----------
  { a: "s09a", set: (t) => <TallerG t={t} cajas />, act: (t) => [yo({ x: 860, y: 900, sentado: true, bD: { h: 34, c: 128 + 8 * Math.sin(t * 9) }, bI: { h: -34, c: -128 - 8 * Math.sin(t * 9) }, frenteI: true, emo: "triste", ladeo: Math.sin(t * 1.4) * 8 })],
    frente: (t) => <g><MesaF x={640} w={860} y={775} col="#E8503A" />{[0, 1, 2].map((p) => <g key={p}>{Array.from({ length: 9 - p * 2 }, (_, i) => <rect key={i} x={1040 + p * 150 + rnd(i + p) * 12} y={762 - i * 13} width={112} height={13} fill={i % 3 ? "#FFF" : "#8EE0FF"} {...O} strokeWidth={3} />)}</g>)}<Telefono x={760} y={774} t={t} suena /></g> },
  { a: "s09a", o: 4, set: (t) => <TallerG t={t} cajas />, act: (t) => [yo({ ...camina(t, S("s09a") + 3.8, S("s09a") + 7.8, 500, 1250), ...G.cargar, manoD: <g><CajaM /><Cart x={-57} y={-72} w={160} h={110} i={2} /></g>, emo: "triste", sudor: 1, inclina: 8 })] },
  { a: "s09b", set: (t) => <TallerG t={t} cajas />, act: (t, k) => [
      be({ ...camina(t, S("s09b") + 0.8, S("s09b") + 3, 1700, 1200), ...(k > 3 ? G.saludo(t) : {}), emo: "feliz" }),
      yo({ x: 760, ...(k > 1.2 ? G.cintura : G.cabeza), emo: k > 1.2 ? "sorpresa" : "triste" })], frente: () => <Torre x={330} y={1040} n={3} w={220} h={150} seed={8} /> },
  { a: "s09c", set: (t) => <TallerG t={t} cajas />, act: (t, k) => [
      be({ x: 1160, flip: true, ...(k < 3.4 ? { bD: { h: 70 + 30 * Math.sin(t * 4), c: 40 }, bI: { h: -70 - 30 * Math.sin(t * 4), c: -30 } } : G.arriba(t)), emo: k < 3.4 ? "orgullo" : "feliz" }),
      yo({ x: 720, ...(k > 3 ? G.boca : G.cruz), emo: k > 3 ? "pensando" : "sorpresa" })] },
  { a: "s09d", set: (t) => <TallerG t={t} cajas />, act: (t, k) => [
      yo({ x: 810, bD: { h: 70, c: 12 + Math.sin(t * 9) * 9 }, bI: { h: -20, c: -20 }, emo: k > 2 ? "orgullo" : "feliz" }),
      be({ x: 1190, flip: true, bD: { h: 70, c: 12 - Math.sin(t * 9) * 9 }, emo: "feliz" })], frente: (t) => <Gato x={420} y={985} t={t} /> },
  { a: "s09e", ver: [540, 730, 650, 260], set: (t) => <CocheraT t={t} />, act: (t, k) => [yo({ x: 1450, flip: k < 4, ...(k < 4 ? { bD: { h: 120 + 30 * Math.sin(t * 6), c: -20 }, bI: { h: 110 + 20 * Math.sin(t * 6), c: -10 }, frenteI: true } : G.cintura), emo: k < 2 ? "triste" : "orgullo" })], frente: (t) => <Carro x={mx(-340, 860, rr(t, S("s09e") + 0.4, S("s09e") + 3.4))} y={985} t={t} mov={t < S("s09e") + 3.4} col="#E8404A" /> },
  { a: "s09e", o: 4, set: (t) => <CocheraT t={t} abierta={1 - rr(t, S("s09e") + 4, S("s09e") + 6)} />, act: (t) => [yo({ x: 620, flip: true, bD: { h: mx(165, 60, rr(t, S("s09e") + 4, S("s09e") + 6)), c: 0 }, emo: "triste", mira: [1, -1] })], frente: (t) => <Carro x={1180} y={985} t={t} col="#E8404A" /> },
  { a: "s09f", set: (t) => <CocheraT t={t} />, act: (t, k) => [
      ma({ x: 1450, ...G.abraza, emo: k < 3 ? "pensando" : "orgullo", ladeo: 8 + Math.sin(t * 4) * 3 }),
      yo({ x: 940, ...(k > 3 ? G.rasca(t) : G.habla(t)), emo: k > 3 ? "feliz" : "pensando" })] },

  // ---------- s10 DESDE AFUERA ----------
  { a: "s10a", set: (t) => <Porche t={t} />, act: (t) => [yo({ x: 620, y: 930, sentado: true, silla: false, bD: { h: 40, c: 100 + 14 * Math.sin(t * 2) }, manoD: <Limonada />, emo: "feliz", ladeo: Math.sin(t * 2) * 4, bI: { h: 30, c: 50 } })], frente: (t) => <Perrito {...camina(t, S("s10a"), S("s10a") + 4, 1500, 900)} y={1000} t={t} /> },
  { a: "s10b", set: (t) => <Oficina t={t} pizarra />, ver: [640, 180, 640, 440], act: (t, k) => [
      be({ x: 1400, flip: true, bD: { h: 118 + 12 * Math.sin(t * 5), c: 0 }, emo: "orgullo", boca: 0.3 + 0.3 * Math.sin(t * 14) }),
      xx(1, EXTRA(1), { x: 500, ...G.cabeza, emo: k > 2 ? "sorpresa" : "neutral" }), xx(2, EXTRA(5), { x: 300, ...G.habla(t), emo: k > 3 ? "preocupado" : "pensando" })] },
  { a: "s10c", set: (t) => <Porche t={t} />, act: (t, k) => [
      ma({ x: 1080, y: 930, flip: true, sentado: true, silla: false, bD: { h: 50 + 5 * Math.sin(t * 6), c: 50 }, bI: { h: 40, c: 60 }, frenteI: true, manoD: <Periodico />, emo: k > 3 ? "sorpresa" : "pensando" }),
      yo({ x: 620, y: 930, sentado: true, silla: false, bD: { h: 40, c: 100 }, manoD: <Limonada />, emo: k > 3 ? "sorpresa" : "feliz" })] },
  { a: "s10d", set: (t) => <Porche t={t} />, act: (t, k) => [
      yo({ x: 760, bD: { h: 120 + 10 * Math.sin(t * 5), c: 20 }, manoD: <Limonada />, bI: { h: -40, c: -90 }, emo: k > 2 ? "feliz" : "pensando" }),
      ma({ x: 1080, y: 930, flip: true, sentado: true, silla: false, ...G.cruz, emo: "neutral", ladeo: Math.sin(t * 4) * 5 })] },
  { a: "s10e", set: (t) => <g><Colonia t={t} hora="tarde" /><Aparador t={t} /></g>, act: (t, k) => [yo({ ...camina(t, S("s10e") - 0.2, S("s10e") + 1.8, 200, 640), ...(k > 1.9 ? { bD: { h: 40, c: 100 }, inclina: 8 } : {}), emo: k > 1.9 ? "pensando" : "neutral", mira: [2, 0] })] },
  { a: "s10e", o: 4, set: (t) => <g><Colonia t={t} hora="tarde" /><Aparador t={t} /></g>, act: (t, k) => [yo({ x: 660, ladeo: Math.sin(t * 6) * 15, ...G.cintura, emo: "feliz", salto: k > 2 ? Math.abs(Math.sin(t * 5)) * 14 : 0 }), xx(1, NINO, { x: 470, ...G.senala(t), emo: "feliz", ladeo: Math.sin(t * 6) * 12 })] },
  // ---------- s11 EL CAMBIO DE DISEÑO ----------
  { a: "s11a", set: (t) => <Tarima t={t} sube={rr(t, S("s11a") + 1.2, S("s11a") + 2.6)} />, ver: [1180, 270, 380, 460], act: (t, k) => [be({ x: 760, y: 930, ...(k < 2.6 ? G.senala(t) : G.arriba(t)), emo: k > 2.4 ? "feliz" : "orgullo", salto: k > 2.8 ? Math.abs(Math.sin(t * 6)) * 22 : 0 })] },
  { a: "s11a", o: 4.6, set: (t) => <Porche t={t} />, act: (t, k) => [yo2({ x: 640, y: 930, sentado: true, silla: false, ...G.teclea(t), emo: k > 1.4 ? "sorpresa" : "pensando", mira: [1, 1] })], frente: (t) => <LapMun x={640} y={930} t={t} /> },
  { a: "s11b", set: (t) => <Tarima t={t} fiesta />, act: (t) => [PRIMO, VEC1, EXTRA(2), AMIGO].map((l, i) => xx(i + 1, l, { x: 260 + i * 250, y: 945, ...G.arriba(t + i * 0.7), emo: "enojado" as const, boca: 0.4 + 0.35 * Math.sin(t * 13 + i * 2), salto: Math.abs(Math.sin(t * 6 + i)) * 22 })) },
  { a: "s11b", o: 3.6, set: (t) => <Oficina t={t} pizarra />, act: (t, k) => [be({ x: 960, emo: k > 1.8 ? "orgullo" : "preocupado", ...(k > 1.8 ? G.cruz : G.cabeza), sudor: 1 })],
    frente: (t) => <g>{Array.from({ length: 7 }, (_, i) => { const p = (t * 0.8 + i / 7) % 1; return <g key={i} transform={`translate(${p * 1000 - 60 + (i % 2) * 960} ${300 + (i % 3) * 130 - Math.sin(p * 3.14) * 160}) rotate(${p * 500})`}><path d="M -24 -14 L 8 -28 L 28 -4 L 14 24 L -18 20 Z" fill="#FFF" {...O} strokeWidth={4} /></g>; })}</g> },
  { a: "s11c", set: (t) => <Porche t={t} />, act: (t, k) => [
      ma2({ x: 1060, flip: true, bD: { h: 60, c: 116 }, bI: { h: -60, c: -116 }, frenteI: true, emo: "sorpresa", ladeo: Math.sin(t * 3) * 9, inclina: k < 2 ? 8 : 0 }),
      yo2({ x: 620, y: 930, sentado: true, silla: false, ...G.teclea(t), emo: k > 2 ? "feliz" : "pensando" })], frente: (t) => <LapMun x={620} y={930} t={t} /> },
  { a: "s11d", set: (t) => <Porche t={t} />, act: (t, k) => [
      yo2({ x: 780, ...(k < 3 ? { bD: { h: 40, c: 126 } } : G.senala(t)), bI: { h: 10, c: 100 }, frenteI: true, emo: k < 3 ? "pensando" : "orgullo", ladeo: k < 3 ? 8 : 0 }),
      ma2({ x: 1120, y: 930, flip: true, sentado: true, silla: false, ...G.cruz, emo: k > 3 ? "sorpresa" : "neutral" })], frente: (t) => <Gato x={420} y={985} t={t} /> },
  { a: "s11e", full: (t, k) => <Foro t={t} k={k} /> },
  { a: "s11e", o: 4.6, set: (t) => <Porche t={t} tarde />, act: (t, k) => [yo2({ ...camina(t, S("s11e") + 4.5, S("s11e") + 6, 480, 880), ...(k > 1.5 ? { bD: { h: 20, c: 116 } } : {}), emo: k > 1.4 ? "triste" : "pensando", mira: [0, -2] })] },
  { a: "s11e", o: 7, set: (t) => <CocheraT t={t} lleno={3} />, act: (t) => [
      ma({ x: 1200, flip: true, bD: { h: 80, c: 14 + 20 * Math.sin(t * 5) }, manoD: <Mun t={t} s={0.75} amp={14} />, emo: "preocupado", boca: 0.3 + 0.3 * Math.sin(t * 15), ladeo: Math.sin(t * 7) * 8 }),
      yo({ x: 780, ...G.cargar, manoD: <CajaM />, emo: "triste", sudor: 0.7 })], frente: () => <rect width={1920} height={1080} fill="#FFB84A" opacity={0.2} /> },

  // ---------- s12 CRECE ESCALÓN DOS ----------
  { a: "s12a", set: (t) => <Jugueteria t={t} />, act: (t) => { const a = S("s12a") - 0.2; return [
      xx(1, PRIMO, { ...camina(t, a, a + 4, 200, 1500), ...G.cargar, manoD: <CajaV x={-57} y={60} s={0.9} v={1} />, emo: "feliz" }), xx(2, VEC1, { ...camina(t, a + 0.8, a + 5, 1850, 620), ...G.cargar, manoD: <CajaV x={-57} y={60} s={0.9} v={4} />, emo: "sorpresa" }),
      xx(3, NINO, { ...camina(t, a + 0.4, a + 5.5, -100, 1150), ...G.arriba(t), emo: "feliz" }), xx(4, EXTRA(3), { x: 960, y: 930, flip: true, ...G.trabaja(t), emo: "feliz" })]; } },
  { a: "s12b", set: (t) => <Tarima t={t} v={4} fiesta />, ver: [1180, 270, 380, 460], act: (t) => [be({ x: 800, y: 930, ...G.arriba(t), emo: "feliz", salto: Math.abs(Math.sin(t * 6)) * 34 }), xx(1, TENDERA, { x: 470, y: 930, ...G.saludo(t), emo: "feliz" })], frente: (t) => <Confeti t={t} /> },
  { a: "s12c", set: (t) => <Jugueteria t={t} col="#FF7A5A" />, act: (t, k) => [
      yo2({ ...camina(t, S("s12c") - 0.2, S("s12c") + 3.4, 220, 820), ...(k > 3.5 ? G.cabeza : {}), emo: k > 2 ? "sorpresa" : "feliz", mira: [1, -3] }),
      xx(1, TENDERA, { x: 1420, y: 760, flip: true, bD: { h: 130 + 14 * Math.sin(t * 5), c: 10 }, manoD: <CajaV x={0} y={20} s={0.7} v={3} />, emo: "preocupado", sombra: false })],
    frente: () => <path d="M 1360 960 L 1400 770 L 1480 770 L 1530 960 M 1384 850 L 1500 850 M 1392 806 L 1490 806" fill="none" {...O} strokeWidth={15} /> },
  { a: "s12d", full: (t, k) => <GloboM t={t} k={k} /> },
  { a: "s12e", set: (t) => <Jugueteria t={t} col="#3FA8F5" />, act: (t, k) => [
      xx(1, EXTRA(2), { ...camina(t, S("s12e") - 0.2, S("s12e") + 2.4, 300, 820), y: 940, ...(k > 2.4 ? { bD: { h: 96 + 20 * Math.sin(t * 6), c: -10 } } : {}), emo: k > 4 ? "feliz" : "preocupado", mira: [2 * Math.sin(t * 4), -1], rubor: 1 }),
      xx(2, VEC2, { x: 1300, flip: true, ...G.trabaja(t), emo: "pensando", mira: [2, 1] })], frente: (t) => <g><path d="M 1000 760 L 1440 760 L 1390 930 L 1050 930 Z" fill="#FFD23A" {...O} strokeWidth={7} />{[0, 1, 2].map((i) => <CajaV key={i} x={1110 + i * 110} y={770 + Math.sin(t * 9 + i) * 8} s={0.72} v={i + 2} t={t} />)}<path d="M 1000 790 L 1440 790 L 1390 930 L 1050 930 Z" fill="#FFD23A" {...O} strokeWidth={7} /></g> },
  { a: "s12f", set: (t) => <Jugueteria t={t} col="#28C090" />, act: (t, k) => [
      xx(1, PRIMO, { x: 1240, flip: true, ...G.arriba(t), emo: "enojado", boca: 0.3 + 0.3 * Math.sin(t * 12), salto: Math.abs(Math.sin(t * 7)) * 12 }),
      ma2({ ...camina(t, S("s12f") - 0.2, S("s12f") + 1.4, 300, 800), ...(k > 1.4 ? { bD: { h: 92, c: 6 } } : {}), manoD: <Plumero t={t} />, emo: "feliz" })] },

  // ---------- s13 CRECE ESCALÓN TRES ----------
  { a: "s13a", set: (t) => <CasaMama t={t} tele="vinil" />, act: (t) => [xx(1, VEC1, { x: 1260, bD: { h: 130 + 8 * Math.sin(t * 6), c: 10 }, emo: "feliz" }), xx(2, NINO, { x: 960, ...G.arriba(t), emo: "feliz", salto: Math.abs(Math.sin(t * 6)) * 24 })] },
  { a: "s13a", o: 3, set: (t) => <Oficina t={t} col="#FF9AC0" />, act: (t) => [xx(1, JEFE, { x: 700, y: 910, sentado: true, ...G.teclea(t), emo: "feliz" })], frente: (t) => <g><Compu x={700} y={910} t={t} /><Mun x={1090} y={734} s={0.8} tipo="vinil" v={5} t={t} amp={12} /></g> },
  { a: "s13a", o: 5.2, set: (t) => <Boda t={t} />, act: (t) => [
      xx(1, { ...EXTRA(0), pelo: "calvo", prenda: "traje", camisa: "#2A4AD0" }, { x: 620, y: 930, ...G.arriba(t), emo: "feliz" }),
      xx(2, { pelo: "largo", camisa: "#FFFFFF", prenda: "vestido", mujer: true, gorro: "diadema" }, { x: 1300, y: 930, flip: true, ...G.saludo(t), emo: "feliz" })], frente: (t) => <Pastel t={t} /> },
  { a: "s13b", full: (t, k) => <Portada t={t} k={k} /> },
  { a: "s13b", o: 3.4, set: (t) => <Porche t={t} />, act: (t, k) => [yo2({ x: 860, bD: { h: 60 + Math.sin(t * 24) * 4, c: 60 }, bI: { h: 40, c: 66 }, frenteI: true, manoD: <Periodico />, emo: "sorpresa", salto: k > 1 ? Math.abs(Math.sin(k * 8)) * 18 : 0 })] },
  { a: "s13c", set: (t) => <Porche t={t} />, act: (t, k) => [
      yo2({ x: 800, ...(k < 2.4 ? G.arriba(t) : G.senala(t)), emo: k < 2.4 ? "feliz" : "orgullo", salto: k < 2.4 ? Math.abs(Math.sin(t * 7)) * 44 : 0 }),
      ma2({ x: 1130, y: 930, flip: true, sentado: true, silla: false, ...(k > 2.6 ? G.boca : G.pecho), emo: "sorpresa", rubor: k > 2.6 ? 1 : 0 })] },
  { a: "s13d", set: (t) => <Porche t={t} />, act: (t, k) => [
      ma2({ x: 1060, flip: true, bD: { h: 64 + 14 * Math.sin(t * 4), c: 62 }, bI: { h: -64 - 14 * Math.sin(t * 4), c: -62 }, emo: k > 3 ? "feliz" : "pensando", ladeo: Math.sin(t * 3) * 8 }),
      yo2({ x: 700, ...G.cintura, emo: "feliz", ladeo: Math.sin(t * 6) * 4 })], frente: (t) => <Perrito x={400} y={985} t={t} /> },
  { a: "s13e", full: (t, k) => <Calcu t={t} k={k} /> },
  { a: "s13e", o: 4.6, set: (t) => <CasaMama t={t} tele="abuela" />, act: (t, k) => [yo2({ x: 960, bD: { h: mx(70, 20, rr(k, 0.4, 1.8)), c: 20 }, manoD: k < 1.9 ? <g><rect x={-32} y={-76} width={64} height={84} rx={8} fill="#3A4A9A" {...O} /><rect x={-22} y={-66} width={44} height={20} fill="#B8F0C0" /></g> : undefined, inclina: k < 2 ? 10 : 0, emo: k > 1.8 ? "feliz" : "sorpresa", mira: [1, 2] })],
    frente: (_t, k) => <g><MesaF x={880} w={440} y={790} col="#E8503A" /><g transform={`translate(${60 * (1 - rr(k, 1.8, 2.4))} 0)`}><rect x={970} y={824} width={260} height={72} rx={8} fill="#FF8A5A" {...O} /><circle cx={1100} cy={860} r={11} fill="#FFD23A" {...O} /></g></g> },

  // ---------- s14 EL GOLPE ----------
  { a: "s14a", set: (t) => <Oficina t={t} col="#FFC04A" />, act: (t, k) => [
      be({ x: 1000, ...(k < 2.6 ? G.arriba(t) : G.cabeza), emo: k < 2.6 ? "feliz" : "sorpresa", sudor: k > 2.6 ? 1 : 0 }),
      xx(1, OBRERO, { ...camina(t, S("s14a") + 1.6, S("s14a") + 3, -120, 520), ...(k > 3 ? G.arriba(t) : {}), emo: "preocupado", sudor: 1 })],
    frente: (t, k) => <g>{k > 2.8 && Array.from({ length: 7 }, (_, i) => { const p = cl((k - 2.8 - i * 0.28) / 0.4); return <Cart key={i} x={1360 + (i % 3) * 180} y={mx(-100, 1000 - Math.floor(i / 3) * 128, p * p)} w={172} h={126} i={i} rot={(rnd(i) - 0.5) * 8} />; })}</g> },
  { a: "s14b", set: (t) => <Bodega t={t} />, act: (t) => [
      xx(1, OBRERO, { x: 700, bD: { h: 96, c: 0 }, bI: { h: 88, c: 0 }, frenteI: true, inclina: 14 + Math.sin(t * 8) * 4, emo: "enojado", sudor: 1 }),
      xx(2, AMIGO, { x: 1500, flip: true, ...G.arriba(t), emo: "preocupado", sudor: 1 })], frente: (t) => <g transform={`translate(${Math.sin(t * 8) * 14} 0)`}><Torre x={1020} y={950} n={6} w={210} h={136} seed={3} t={t} baila={3} /></g> },
  { a: "s14c", set: (t) => <Patio t={t} />, act: (t) => [xx(1, OBRERO, { x: 1560, flip: true, ...G.saludo(t), emo: "preocupado", sudor: 1 })],
    frente: (t) => { const p = rr(t, S("s14c"), S("s14c") + 3.6), y = mx(230, 640, p); return <g><path d={`M ${960} 0 L 960 ${y - 80} M 960 ${y - 80} L 800 ${y} M 960 ${y - 80} L 1120 ${y}`} fill="none" {...O} strokeWidth={9} /><g transform={`rotate(${Math.sin(t * 2.4) * 3} 960 ${y - 80})`}><rect x={730} y={y} width={460} height={210} fill="#FF8AB8" {...O} strokeWidth={8} /><rect x={760} y={y + 26} width={400} height={158} fill="#7A3A8A" {...O} />{[0, 1, 2, 3, 4].map((i) => <Mun key={i} x={800 + i * 80} y={y + 182} s={0.76} tipo="vinil" v={i} t={t} d={i} />)}</g></g>; } },
  { a: "s14d", set: (t) => <Bodega t={t} />, act: (t, k) => [
      xx(1, { ...JEFE, corbata: "#FF5A8A" }, { x: 620, bD: { h: 76 + 16 * Math.sin(t * 6), c: 10 }, manoD: k % 1.4 < 0.9 ? <Fajo /> : undefined, emo: k > 2.6 ? "triste" : "preocupado", sudor: 1 }),
      be({ x: 1540, flip: true, ...G.cabeza, emo: "preocupado", mira: [1, 1] })], frente: (t) => <CajaTragona x={1080} y={990} t={t} /> },
  { a: "s14e", set: (t) => <Porche t={t} tarde />, act: (t, k) => [
      yo2({ x: 760, ...(k < 2.4 ? { bD: { h: 160, c: 0 } } : k < 4.4 ? G.habla(t) : G.cruz), emo: k < 2.4 ? "preocupado" : k < 4.4 ? "pensando" : "feliz", mira: k < 2.4 ? [0, -3] : [1, 0] }),
      ma2({ x: 1130, y: 930, flip: true, sentado: true, silla: false, ...G.pecho, emo: k > 4.4 ? "feliz" : "preocupado", ladeo: Math.sin(t * 3) * 6 })] },

  // ---------- s15 LA DECISIÓN INSÓLITA ----------
  { a: "s15a", set: (t) => <Oficina t={t} />, act: (t, k) => [
      be({ x: 960, y: 930, ...(k < 2.6 ? { bD: { h: 50 + 10 * Math.sin(t * 9), c: 60 } } : G.senala(t)), emo: k < 2.6 ? "pensando" : "enojado" }),
      ...[EXTRA(1), JEFE, TENDERA, EXTRA(5)].map((l, i) => xx(i + 1, l, { x: [380, 640, 1300, 1580][i], y: 930, flip: i > 1, ...(k > 3 ? G.cabeza : G.habla(t + i)), emo: k > 3 ? "sorpresa" as const : "preocupado" as const }))], frente: (t) => <g><MesaF x={240} w={1480} y={785} col="#E8503A" />{[0, 1, 2, 3].map((i) => <Cart key={i} x={500 + i * 300} y={783} w={100} h={74} i={i} rot={Math.sin(t * 3 + i) * 2} />)}</g> },
  { a: "s15b", set: (t) => <Tiradero t={t} />, act: (t) => [xx(1, OBRERO, { x: 1700, flip: true, ...G.cabeza, emo: "sorpresa", ladeo: Math.sin(t * 4) * 6 })] },
  { a: "s15c", set: (t) => <Porche t={t} tarde />, act: (t, k) => [
      yo2({ x: 820, bD: { h: 56, c: 62 }, manoD: <Tableta />, bI: { h: k > 2.6 ? -150 : 20, c: k > 2.6 ? -60 : 90 }, manoI: k > 2.6 ? undefined : <Taza />, frenteI: true, emo: k > 2.6 ? "sorpresa" : "preocupado", ladeo: Math.sin(t * 4) * 5 }),
      ma2({ ...camina(t, S("s15c") + 1, S("s15c") + 3.4, 1650, 1240), emo: "sorpresa" })] },
  { a: "s15d", set: (t) => <CasaMama t={t} tele="abuela" />, act: (t, k) => [
      ma2({ x: 860, bD: { h: 84, c: 6 }, bI: { h: 74, c: 8 }, frenteI: true, inclina: 8 + 6 * Math.sin(t * 5), manoD: <g transform={`rotate(${50 + 20 * Math.sin(t * 5)})`}><path d="M -56 -50 L 56 -50 L 46 24 L -46 24 Z" fill="#5CB8F0" {...O} /><ellipse cx={0} cy={-50} rx={56} ry={13} fill="#8AC83A" {...O} /></g>, emo: k > 3.4 ? "feliz" : "enojado" }),
      yo2({ x: 420, ...G.boca, emo: "feliz", ladeo: Math.sin(t * 9) * 5 })],
    frente: (t) => <g>{[0, 1, 2, 3].map((i) => { const p = (t * 1.3 + i / 4) % 1; return <circle key={i} cx={1110 + p * 40} cy={690 + p * 120} r={15} fill={i % 2 ? "#8AC83A" : "#C97A2E"} {...O} strokeWidth={4} />; })}<path d="M 1050 780 L 1250 780 L 1230 960 L 1070 960 Z" fill="#B07AF5" {...O} strokeWidth={7} /><rect x={1036} y={764} width={228} height={28} rx={8} fill="#8A4FD0" {...O} /></g> },
  { a: "s15e", set: (t) => <Porche t={t} tarde />, act: (t) => [yo2({ x: 620, y: 930, sentado: true, silla: false, bD: { h: 34, c: 110 + 5 * Math.sin(t * 2) }, manoD: <Taza />, emo: "triste", mira: [0, 2], ladeo: 6 + Math.sin(t * 1.4) * 3 }), ma2({ x: 1130, y: 930, flip: true, sentado: true, silla: false, bD: { h: 76, c: 6 }, emo: "preocupado" })] },
  { a: "s15e", o: 3.2, set: (t) => <CocheraT t={t} lleno={3} noche />, act: (t, k) => [yo({ ...camina(t, S("s15e") + 3, S("s15e") + 5, 500, 980), ...(k > 2 ? G.abraza : {}), emo: k > 2 ? "orgullo" : "triste", ladeo: k > 2 ? 10 : 0 })], frente: () => <Torre x={1180} y={1010} n={4} w={220} h={146} seed={5} /> },
  { a: "s15e", o: 7, set: (t) => <g><Colonia t={t} hora="noche" /></g>, act: (t) => [yo({ x: 620, bD: { h: 20, c: 10 + Math.sin(t * 9) * 8 }, bI: { h: -20, c: -10 - Math.sin(t * 9) * 8 }, emo: "triste", mira: [1, 0], ladeo: Math.sin(t * 5) * 6 })], frente: (t) => <g><Camioneta x={mx(1250, 2300, rr(t, S("s15e") + 7, S("s15e") + 10.4))} y={985} /><Torre x={330} y={1010} n={3} w={200} h={134} seed={2} /></g> },

  // ---------- s16 EL RÉCORD ----------
  { a: "s16a", set: (t) => <Estudio t={t} tipos={["hamb", "agente", "taquero", "perro", "abuela"]} />, act: (t, k) => [yo2({ x: 960, ...(k < 2.2 ? { bD: { h: 112, c: 6 }, manoD: <Plumero t={t} /> } : G.cintura), emo: k < 2 ? "pensando" : "orgullo", mira: [1, -1] })],
    frente: (t) => <g>{Array.from({ length: 9 }, (_, i) => { const p = (t * 0.7 + i / 9) % 1; return <circle key={i} cx={1130 + Math.cos(i * 2) * p * 150} cy={430 - Math.sin(i * 1.7) * p * 110} r={9 + p * 14} fill="#FFF" opacity={0.8 * (1 - p)} />; })}</g> },
  { a: "s16b", set: (t) => <Fabrica t={t} tipo="vinil" col="#FF9AC8" />, act: (t) => [be({ x: 1000, y: 760, s: 0.9, ...G.arriba(t), emo: "feliz", salto: Math.abs(Math.sin(t * 6)) * 26, sombra: false }), xx(1, OBRERO, { x: 1450, y: 760, s: 0.9, flip: true, ...G.arriba(t + 1), emo: "feliz", sombra: false })], frente: (t) => <g><Banda t={t} tipo="vinil" /><Confeti t={t} /></g> },
  { a: "s16c", full: (t) => <MarM t={t} /> },
  { a: "s16c", o: 3.3, set: (t) => <Estudio t={t} tipos={["hamb", "agente", "taquero", "perro", "abuela"]} viento={1} />, act: (t) => [yo2({ x: 860, bI: { h: -150, c: -60 }, bD: { h: 100 + 20 * Math.sin(t * 9), c: 10 }, inclina: 12 + Math.sin(t * 7) * 3, emo: "sorpresa" })],
    frente: (t) => <g>{Array.from({ length: 6 }, (_, i) => { const p = (t * 0.9 + i / 6) % 1; return <g key={i}><path d={`M ${p * 2100 - 300} ${260 + i * 110} q 70 -30 140 0 q 70 30 140 0`} fill="none" stroke="#FFF" strokeWidth={9} strokeLinecap="round" opacity={0.85} /><rect x={p * 2100 - 100} y={320 + i * 90} width={56} height={70} fill="#FFF" {...O} strokeWidth={4} transform={`rotate(${p * 400} ${p * 2100 - 72} ${355 + i * 90})`} /></g>; })}</g> },
  { a: "s16d", set: (t) => <Estudio t={t} tipos={["agente", "taquero", "perro", "abuela"]} />, act: (t) => [yo2({ x: 900, bD: { h: 92 + 5 * Math.sin(t * 3), c: 30 }, manoD: <Mun t={t} s={1.05} tipo="hamb" amp={13} />, bI: { h: 16, c: 104 }, frenteI: true, emo: "orgullo", mira: [2, 0] })], frente: (t) => <Gato x={440} y={985} t={t} /> },
  { a: "s16e", set: (t) => <Estudio t={t} tipos={["hamb", "agente", "taquero", "perro", "abuela"]} />, act: (t, k) => [
      ma2({ ...camina(t, S("s16e") - 0.2, S("s16e") + 1, 1650, 1180), ...(k > 3 ? { bD: { h: 60, c: 116 } } : k > 1 ? G.pecho : {}), emo: k > 3 ? "preocupado" : "sorpresa", mira: k > 3 ? [Math.sin(t * 5) * 2, 0] : [1, 0], inclina: k > 3 ? 10 : 0 }),
      yo2({ x: 800, ...(k > 3 ? { bD: { h: 40, c: 128 } } : G.cintura), emo: "feliz", salto: k > 3.4 ? Math.abs(Math.sin(t * 9)) * 8 : 0 })] },

  // ---------- s17 MIRANDO ATRÁS ----------
  { a: "s17a", set: (t) => <CasaMama t={t} tele="abuela" />, act: (t, k) => [
      yo2({ x: 740, y: 930, bD: { h: k < 1.6 ? 80 : 60, c: k < 1.6 ? 20 : 30 }, manoD: k < 1.6 ? <Mun t={t} s={0.9} tipo="taquero" /> : undefined, emo: "orgullo", mira: [1, 2] }),
      ma2({ x: 1240, y: 930, flip: true, bD: { h: 76, c: -6 }, manoD: <Cafetera y={30} rot={24} s={0.95} />, emo: "feliz", mira: [1, 2] })], frente: (t) => <g><MesaDes t={t} />{t > S("s17a") + 1.4 && <Mun x={845} y={764} s={0.95} tipo="taquero" t={t} amp={13} />}</g> },
  { a: "s17b", set: (t) => <CasaMama t={t} tele="abuela" />, act: (t, k) => [
      ma2({ ...camina(t, S("s17b") - 0.2, S("s17b") + 1.6, 1350, 985), ...(k > 1.7 ? G.abraza : {}), emo: k < 1.8 ? "triste" : "feliz", lagrima: k > 2.4 ? 0.8 : 0 }),
      yo2({ x: 800, ...(k > 1.7 ? G.abraza : G.da), emo: k > 1.8 ? "feliz" : "sorpresa", ladeo: k > 2 ? 7 : 0 })], frente: (t) => <Gato x={480} y={985} t={t} /> },
  { a: "s17c", set: (t) => <CasaMama t={t} tele="abuela" />, act: (t, k) => [
      yo2({ x: 820, ...(k < 2.6 ? G.senala(t) : { bD: { h: 40 + 14 * Math.sin(t * 4), c: 70 } }), emo: "orgullo" }),
      ma2({ x: 1180, flip: true, ...G.pecho, emo: k > 2.4 ? "feliz" : "pensando", ladeo: Math.sin(t * 5) * 5 })] },
  { a: "s17d", set: (t) => <g><Colonia t={t} hora="dia" /><Aparador t={t} /></g>, act: (t) => [
      xx(1, NINO, { x: 1000, y: 935, ...G.arriba(t), manoD: <CajaV x={0} y={20} s={0.6} v={2} />, emo: "feliz", salto: Math.abs(Math.sin(t * 6)) * 26 }), xx(2, NINA, { x: 1480, y: 935, flip: true, bD: { h: 110, c: 10 }, manoD: <Mun t={t} s={0.6} tipo="vinil" v={3} />, emo: "feliz" }),
      yo2({ ...camina(t, S("s17d") - 0.2, S("s17d") + 5.4, 150, 1150), y: 965, ...G.saludo(t), emo: "feliz" })] },
  { a: "s17e", set: (t) => <CasaMama t={t} tele="abuela" />, act: (t, k) => [
      ma2({ x: 1130, flip: true, bD: { h: 116, c: 14 + 5 * Math.sin(t * 7) }, manoD: <Pantalon />, bI: { h: -42, c: -100 }, emo: k > 3 ? "feliz" : "orgullo" }),
      yo2({ x: 680, ...(k > 2.6 ? G.arriba(t) : G.rasca(t)), emo: k > 2.6 ? "feliz" : "sorpresa", rubor: 1, boca: k > 3.4 ? 0.4 + 0.3 * Math.sin(t * 14) : 0 })] },

  // ---------- s18 ¿QUÉ SE APRENDE? ----------
  { a: "s18a", set: (t) => <Oficina t={t} col="#8AF0C8" />, act: (t) => [
      ...[JEFE, EXTRA(1), EXTRA(4), VEC1].map((l, i) => xx(i + 1, l, { x: 420 + i * 330, y: 915, flip: i > 1, ...(i % 2 ? G.cruz : { bD: { h: 120, c: 30 * Math.sin(t * 9 + i) } }), ladeo: Math.sin(t * 8 + i) * 12, emo: "enojado" as const })),
      yo2({ ...camina(t, S("s18a") + 0.2, S("s18a") + 4.6, 160, 1330), y: 965, ...G.cargar, manoD: <Mun x={-57} y={60} s={1} tipo="proto" t={t} />, emo: "orgullo" })] },
  { a: "s18b", set: (t) => <Porche t={t} tarde />, act: (t, k) => [
      yo2({ ...camina(t, S("s18b") - 0.2, S("s18b") + 2.4, 1650, 960), ...(k > 2.5 ? { bD: { h: 120, c: 20 }, manoD: <Limonada /> } : G.saludo(t)), emo: "feliz" }),
      ma2({ x: 620, y: 930, sentado: true, silla: false, ...G.saludo(t), emo: "feliz" })], frente: (t) => <Perrito {...camina(t, S("s18b"), S("s18b") + 2.8, 1850, 1240)} y={1000} t={t} /> },
  { a: "s18c", set: (t) => <Estudio t={t} tipos={["hamb", "agente", "taquero", "perro", "abuela"]} />, act: (t) => [yo2({ x: 770, y: 930, ...G.trabaja(t * 0.6), emo: "orgullo", mira: [1, 2] })],
    frente: (t) => { const k = t - S("s18c"); return <g><MesaF x={620} w={860} y={765} col="#8A5CF5" /><path d="M 980 750 L 1400 750 L 1400 766 L 980 766 Z" fill="#C9702E" {...O} /><g transform={`translate(1190 750) scale(1 ${mx(1, 0.08, rr(k, 3.6, 4.4))})`}><path d="M -210 0 L -190 -250 L 210 -250 L 210 0 Z" fill="#E08A42" {...O} strokeWidth={7} />{(["taquero", "abuela"] as TM[]).map((q, i) => { const p = cl((k - 0.6 - i * 1.2) / 0.4); return <g key={q} transform={`translate(${-90 + i * 190} ${-20 - (1 - p) * 220})`} opacity={p}><rect x={-80} y={-210} width={160} height={210} fill="#FFF" {...O} strokeWidth={4} /><Mun y={-12} s={0.9} tipo={q} t={t} amp={4} /></g>; })}</g></g>; } },

  // ---------- s19 EL FINAL ----------
  { a: "s19a", set: (t) => <Porche t={t} proto={t > S("s19a") + 1.8} />, act: (t, k) => [yo2({ ...camina(t, S("s19a") - 0.2, S("s19a") + 1.2, 480, 850), ...(k > 1.2 && k < 2 ? { bD: { h: 112, c: 6 } } : k >= 2 ? G.cintura : G.da), manoD: k < 1.9 ? <Mun t={t} s={1.05} tipo="proto" amp={13} /> : undefined, emo: "orgullo", mira: [2, -1] })] },
  { a: "s19b", set: (t) => <CocheraT t={t} lleno={1} tipos={["proto", "hamb", "agente", "taquero"]} />, act: (t, k) => [yo2({ x: 900, ...(k < 2.2 ? { bD: { h: 60 + 10 * Math.sin(t * 5), c: 0 } } : G.pecho), emo: k < 2.2 ? "triste" : "feliz", mira: k < 2.2 ? [1, 2] : [0, 0] })], frente: () => <Torre x={1130} y={1000} n={2} w={230} h={160} seed={1} /> },
  { a: "s19c", set: (t) => <CocheraT t={t} lleno={1} tipos={["proto", "hamb", "agente", "taquero"]} />, act: (t, k) => [
      yo2({ x: 820, yaw: 0, mira: [0, 0], ...G.cargar, manoD: <Mun x={-57} y={40} s={1.15} tipo="proto" t={t} amp={14} />, emo: "feliz" }),
      ma2({ ...camina(t, S("s19c") + 0.4, S("s19c") + 2.2, 1750, 1230), ...(k > 2.4 ? G.habla(t) : {}), emo: k > 2.4 ? "feliz" : "pensando" })] },
  { a: "s19c", o: 4, set: (t) => <CocheraT t={t} lleno={1} tipos={["proto", "hamb", "agente", "taquero"]} />, act: (t) => [
      yo2({ x: 700, y: 930, yaw: 0, ...G.senala(t), emo: "feliz" }), ma2({ x: 1260, y: 930, yaw: 0, ...G.saludo(t), emo: "feliz", salto: Math.abs(Math.sin(t * 5)) * 10 })],
    frente: (t, k) => <g><MesaF x={520} w={960} y={800} col="#8A5CF5" />{(["lavadora", "tamal", "proto"] as TM[]).map((q, i) => { const p = cl((k - 0.4 - i * 0.7) / 0.3); return <Mun key={q} x={830 + i * 155} y={798 - (1 - p) * 180} s={p * 1.2} tipo={q} t={t} d={i} amp={14} />; })}<Confeti t={t} n={26} /></g> },
];

// ===================== DETALLES A PANTALLA COMPLETA =====================
function MesaDes({ t }: { t: number }) {
  return <g><MesaF x={560} w={800} y={765} mantel="#3FC8F0" /><g transform="translate(980 764)"><Taza />{[0, 1].map((i) => { const k = (t * 0.6 + i / 2) % 1; return <path key={i} d={`M ${-8 + i * 16} ${-60 - k * 46} q -10 -18 0 -34`} stroke="#FFF" strokeWidth={7} fill="none" opacity={1 - k} strokeLinecap="round" />; })}</g><g transform="translate(1270 764)"><ellipse rx={74} ry={13} fill="#FFF" {...O} />{[-30, 0, 30].map((x) => <path key={x} d={`M ${x - 26} -6 q 26 -46 52 0 Z`} fill="#F2A85A" {...O} strokeWidth={4} />)}</g></g>;
}
function Banda({ t, tipo }: { t: number; tipo: TM }) {
  return <g><rect x={400} y={770} width={1520} height={56} rx={26} fill="#3A4A9A" {...O} strokeWidth={7} />{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={450 + i * 110} cy={798} r={18} fill="#A8B8F0" {...O} />)}<path d="M 460 826 L 460 940 M 1100 826 L 1100 940 M 1760 826 L 1760 940" {...O} strokeWidth={22} />{Array.from({ length: 10 }, (_, i) => { const x = 420 + ((i * 160 + t * 130) % 1600); return <Mun key={i} x={x} y={770} s={0.9} tipo={tipo} v={i} t={t} d={i} />; })}</g>;
}
function Camioneta({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}><rect x={-260} y={-370} width={390} height={320} rx={10} fill="#FF9A2E" {...O} strokeWidth={7} /><rect x={-256} y={-100} width={382} height={46} fill="#000" opacity={0.14} /><path d="M 130 -50 L 130 -270 L 220 -270 L 290 -160 L 290 -50 Z" fill="#E8404A" {...O} strokeWidth={7} /><path d="M 150 -250 L 212 -250 L 262 -160 L 150 -160 Z" fill="#D0F4FF" {...O} /><Mun x={-65} y={-110} s={1.05} tipo="hamb" />{[-170, 190].map((q) => <g key={q}><circle cx={q} cy={-34} r={52} fill="#222" {...O} strokeWidth={7} /><circle cx={q} cy={-34} r={22} fill="#FFF" /></g>)}</g>;
}
function Fondo({ a, b, t }: { a: string; b: string; t: number }) {
  return <g><Rayos x={960} y={540} t={t} a={a} b={b} /></g>;
}
/** mano de palito que entra desde abajo a la derecha con un lápiz; la punta queda en (x, y) */
function ManoLapiz({ x, y, col = "#FFB02E" }: { x: number; y: number; col?: string }) {
  return <g transform={`translate(${x} ${y})`}><path d="M 110 130 L 420 640" stroke={TINTA} strokeWidth={62} strokeLinecap="round" /><path d="M 240 340 L 440 680" stroke="#B4CBE6" strokeWidth={96} strokeLinecap="round" /><path d="M 0 0 L 150 -20 L 26 34 Z" fill="none" /><path d="M 0 0 L 160 170" stroke={TINTA} strokeWidth={32} strokeLinecap="round" /><path d="M 14 15 L 158 168" stroke={col} strokeWidth={20} strokeLinecap="round" /><circle cx={112} cy={128} r={52} fill={TINTA} /></g>;
}
function Subasta({ t, k }: { t: number; k: number }) {
  return (
    <g><Fondo a="#6A5AF0" b="#8070FF" t={t} />
      <g transform={`translate(960 520) scale(${1 + k * 0.02})`}>
        <path d="M -140 380 L 140 380 L 220 500 L -220 500 Z" fill="#F0DDB8" {...O} strokeWidth={8} /><rect x={-640} y={-440} width={1280} height={840} rx={50} fill="#F7E6C4" {...O} strokeWidth={10} /><rect x={-570} y={-380} width={1140} height={690} rx={26} fill="#FFFFFF" {...O} strokeWidth={8} /><rect x={-566} y={-376} width={1132} height={84} rx={22} fill="#2FA8E0" />{["#FF5A5A", "#FFD23A", "#5CD070"].map((c, i) => <circle key={c} cx={-520 + i * 48} cy={-334} r={15} fill={c} {...O} strokeWidth={4} />)}
        <rect x={-520} y={-260} width={480} height={530} rx={20} fill="#FFE98A" {...O} /><Mun x={-280} y={230} s={2.3} tipo="hamb" t={t} amp={5} />
        <text x={0} y={-190} fontFamily={FB} fontSize={42} fill="#2A2A5A">Alcancía antigua</text><text x={0} y={-130} fontFamily={FM} fontSize={32} fill="#5A5A8A">usada · le falta la tapa</text>
        <g transform={`translate(270 10) scale(${1 + 0.07 * Math.sin(t * 9)}) rotate(-4)`}><rect x={-240} y={-90} width={480} height={170} rx={26} fill="#FF4A5A" {...O} strokeWidth={8} /><text y={42} textAnchor="middle" fontFamily={FB} fontSize={118} fill="#FFF">{"$".repeat(Math.min(5, 1 + Math.floor(k * 2.2)))}</text></g>
        <text x={0} y={175} fontFamily={FB} fontSize={34} fill="#E8404A">Queda 1 · la ven 48 personas</text><rect x={0} y={205} width={360} height={66} rx={30} fill="#5CD070" {...O} /><text x={180} y={250} textAnchor="middle" fontFamily={FB} fontSize={34} fill="#FFF">Ofertar</text>
        <path d={`M ${300 - k * 20} ${330 - k * 20} l 0 74 l 20 -18 l 16 34 l 18 -8 l -16 -34 l 28 -2 Z`} fill="#FFF" {...O} />
      </g></g>
  );
}
function Servi({ t, k }: { t: number; k: number }) {
  const p = cl(k / 2.6), a = p * Math.PI * 2 - 1.57;
  return (
    <g><Fondo a="#3FC8F0" b="#5AD8FA" t={t} /><rect y={860} width={1920} height={220} fill="#E8703A" {...O} />
      <g transform="translate(900 600) rotate(-4)"><rect x={-290} y={-270} width={580} height={600} fill="#FFFFFF" {...O} strokeWidth={7} /><path d="M -270 -250 h 540 v 560 h -540 Z" fill="none" stroke="#FFB0C8" strokeWidth={6} strokeDasharray="16 14" />
        <circle cx={0} cy={-120} r={350} fill="#FFE0A8" opacity={cl((k - 2.4) / 0.4)} transform="scale(1 0.92)" /><circle cx={0} cy={-110} r={330} fill="none" stroke={TINTA} strokeWidth={13} strokeDasharray={`${p * 2074} 2100`} transform="rotate(-90 0 -110)" strokeLinecap="round" />
        {k > 2.6 && <g><circle cx={-110} cy={-120} r={38} fill={TINTA} /><circle cx={110} cy={-120} r={38} fill={TINTA} /><circle cx={-98} cy={-134} r={12} fill="#FFF" /><circle cx={122} cy={-134} r={12} fill="#FFF" /></g>}{k > 3 && <path d="M -90 0 Q 0 90 90 0" fill="none" {...O} strokeWidth={13} />}{k > 3.3 && <path d="M -46 226 L -56 306 L 56 306 L 46 226 Z" fill="#FF6A8A" {...O} strokeWidth={8} />}
        <ManoLapiz x={k < 2.6 ? Math.cos(a) * 330 : 90 - 20 * Math.sin(k * 8)} y={k < 2.6 ? -110 + Math.sin(a) * 330 : 20 + cl((k - 3) / 0.4) * 230} />
      </g></g>
  );
}
/** papel con renglones y firma que tiembla */
function Documento({ t, k, titulo, dato, tiembla = 0 }: { t: number; k: number; titulo: string; dato?: string; tiembla?: number }) {
  const p = cl((k - 0.4) / 1.5), n = Math.floor(p * 14);
  return (
    <g><Fondo a="#FFC03A" b="#FFD25A" t={t} /><rect y={900} width={1920} height={180} fill="#C9702E" {...O} />
      <g transform="translate(880 540) rotate(-3)"><rect x={-450} y={-450} width={900} height={930} fill="#FFF" {...O} strokeWidth={8} /><rect x={-446} y={-446} width={892} height={120} fill="#5A8AF5" /><text y={-364} textAnchor="middle" fontFamily={FB} fontSize={58} fill="#FFF">{titulo}</text>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-370} y={-270 + i * 58} width={i % 2 ? 640 : 740} height={18} rx={9} fill="#C8D4F0" />)}
        {dato && <g><rect x={-300} y={-28} width={600} height={120} rx={18} fill="#FFE98A" {...O} /><text y={52} textAnchor="middle" fontFamily={FB} fontSize={62} fill="#E8404A">{dato}</text></g>}
        <path d="M -330 330 L 330 330" {...O} /><path d={`M -290 310 ${Array.from({ length: n }, (_, i) => `q 20 ${i % 2 ? -70 : 46} 40 ${((i % 3) - 1) * 3}`).join(" ")}`} fill="none" stroke="#2A4AD0" strokeWidth={9} strokeLinecap="round" />
        <ManoLapiz x={-290 + n * 40 + Math.sin(t * 40) * 4 * tiembla} y={310 + Math.sin(t * 34) * 7 * tiembla} col="#E8404A" />
      </g></g>
  );
}
function Cine({ t }: { t: number }) {
  return (
    <g><rect width={1920} height={1080} fill="#7A3AD8" /><rect x={330} y={90} width={1260} height={640} fill="#FFF3B0" {...O} strokeWidth={10} />
      <g>{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M 960 400 L ${960 + Math.cos(i * 0.5236 + t * 0.3) * 330} ${400 + Math.sin(i * 0.5236 + t * 0.3) * 300} L ${960 + Math.cos(i * 0.5236 + 0.26 + t * 0.3) * 330} ${400 + Math.sin(i * 0.5236 + 0.26 + t * 0.3) * 300} Z`} fill={i % 2 ? "#FF7AB0" : "#5AC8FF"} />)}</g>
      <Mun x={960 + Math.sin(t * 2) * 60} y={700} s={2.7} tipo="agente" t={t} amp={10} />{[430, 1420].map((x, i) => <g key={x} transform={`translate(${x} 420) rotate(${Math.sin(t * 3 + i) * 10})`}><circle r={62} fill="none" stroke="#E8404A" strokeWidth={12} /><path d="M -90 0 L 90 0 M 0 -90 L 0 90" stroke="#E8404A" strokeWidth={9} /></g>)}
      {[0, 1].map((i) => <path key={i} d={i ? "M 1920 0 L 1560 0 Q 1640 400 1590 900 L 1920 900 Z" : "M 0 0 L 360 0 Q 280 400 330 900 L 0 900 Z"} fill="#E8303E" {...O} strokeWidth={8} />)}{[90, 180, 270].map((x) => <path key={x} d={`M ${x} 0 L ${x - 10} 900 M ${1920 - x} 0 L ${1930 - x} 900`} stroke="#B81E30" strokeWidth={10} />)}
      <path d="M 0 0 L 1920 0 L 1920 80 Q 1800 150 1680 80 Q 1560 150 1440 80 Q 1320 150 1200 80 Q 1080 150 960 80 Q 840 150 720 80 Q 600 150 480 80 Q 360 150 240 80 Q 120 150 0 80 Z" fill="#FF4A5A" {...O} strokeWidth={7} /><path d="M 960 -200 L 330 90 L 1590 90 Z" fill="#FFF" opacity={0.1} /><rect y={890} width={1920} height={190} fill="#5A2AB0" /></g>
  );
}
function Empaque({ t }: { t: number }) {
  return <g><MesaF x={560} w={860} y={770} col="#FFD23A" />{Array.from({ length: 6 }, (_, i) => { const p = ((i + t * 1.6) % 6) / 6; const x = 620 + p * 740; return p < 0.5 ? <Mun key={i} x={x} y={768} s={0.95} tipo="agente" t={t} d={i} /> : <Cart key={i} x={x} y={768} w={130} h={104} i={i} />; })}<g transform={`translate(${985 + Math.sin(t * 14) * 40} 650)`}><circle r={32} fill="#FFF6E5" {...O} /><circle r={14} fill="#FF6A8A" {...O} /></g></g>;
}
function Bocetos({ t, k }: { t: number; k: number }) {
  return <g><Fondo a="#FF8AB8" b="#FF9DC6" t={t} /><rect y={900} width={1920} height={180} fill="#8A5CF5" {...O} />{(["taquero", "perro", "abuela"] as TM[]).map((q, i) => { const p = cl((k - i * 0.6) / 0.35); return <g key={q} transform={`translate(${430 + i * 530} ${540 + (1 - p) * 700}) rotate(${(i - 1) * 5})`}><rect x={-220} y={-330} width={440} height={640} fill="#FFF" {...O} strokeWidth={8} /><path d="M -190 -290 h 380 v 560 h -380 Z" fill="none" stroke="#8EE0FF" strokeWidth={5} strokeDasharray="18 12" /><Mun y={220} s={2.1} tipo={q} t={t} d={i} amp={6} /><rect x={-60} y={-352} width={120} height={44} fill="#FFD23A" opacity={0.9} /></g>; })}</g>;
}
/** aparador de juguetería en la calle */
function Aparador({ t }: { t: number }) {
  return <g><rect x={800} y={250} width={1060} height={660} fill="#FF6AA0" {...O} strokeWidth={8} /><rect x={860} y={390} width={760} height={420} fill="#D0F4FF" {...O} strokeWidth={8} /><rect x={860} y={760} width={760} height={50} fill="#FFD23A" {...O} />{(["taquero", "perro", "abuela", "agente"] as TM[]).map((q, i) => <Mun key={q} x={960 + i * 188} y={760} s={1.5} tipo={q} t={t} d={i} amp={12} />)}<path d="M 875 405 L 990 405 L 875 640 Z" fill="#FFF" opacity={0.55} /><rect x={1670} y={420} width={150} height={490} fill="#8A5CF5" {...O} strokeWidth={7} /><rect x={1694} y={450} width={102} height={200} fill="#D0F4FF" {...O} /><path d="M 780 240 L 1880 240 L 1910 370 L 750 370 Z" fill="#FFF6E5" {...O} strokeWidth={8} />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${790 + i * 184} 242 L ${762 + i * 194} 368 L ${858 + i * 194} 368 L ${880 + i * 184} 242 Z`} fill="#E8404A" />)}</g>;
}
/** laptop en las piernas/mesa con el muñeco nuevo en la pantalla */
function LapMun({ x, y, t }: { x: number; y: number; t: number }) {
  return <g><Compu x={x} y={y} t={t} pantalla="#FFE98A" /><rect x={x + 212} y={y - 293} width={146} height={91} fill="#FFE98A" /><Mun x={x + 285} y={y - 206} s={0.46} tipo="vinil" v={2} t={t} amp={5} /></g>;
}
function Foro({ t, k }: { t: number; k: number }) {
  const ms: [string, string, string][] = [["CabezónFan88", "¡Parecen aceitunas con patas!", "#FF7AB0"], ["DonCuerdas", "Devuélvanme mi infancia", "#5AC8FF"], ["LaTíaColecciona", "Mi gato lo vio y se salió de la casa", "#FFD23A"], ["Toño_40", "Ni regalado lo pongo en mi repisa", "#5CD070"]];
  return <g><Fondo a="#FF6A5A" b="#FF7F6E" t={t} /><path d="M 240 930 L 1680 930 L 1800 1040 L 120 1040 Z" fill="#8AA0E0" {...O} strokeWidth={9} /><rect x={260} y={60} width={1400} height={880} rx={40} fill="#3A4A9A" {...O} strokeWidth={10} /><rect x={310} y={105} width={1300} height={780} rx={18} fill="#F2F6FF" {...O} /><rect x={313} y={108} width={1294} height={90} rx={16} fill="#8A5CF5" /><text x={360} y={170} fontFamily={FB} fontSize={46} fill="#FFF">Foro de coleccionistas</text>
    {ms.map(([n, m, c], i) => { const p = cl((k - 0.2 - i * 0.8) / 0.3); return <g key={n} opacity={p} transform={`translate(${(1 - p) * 80} ${220 + i * 160})`}><rect x={350} y={0} width={1220} height={142} rx={20} fill="#FFF" {...O} strokeWidth={4} /><circle cx={430} cy={70} r={44} fill={c} {...O} /><circle cx={416} cy={64} r={7} fill={TINTA} /><circle cx={444} cy={64} r={7} fill={TINTA} /><path d="M 414 92 Q 430 78 446 92" fill="none" {...O} /><text x={500} y={52} fontFamily={FB} fontSize={30} fill="#6A5AD0">{n}</text><text x={500} y={106} fontFamily="Segoe UI, Arial" fontWeight={700} fontSize={42} fill="#2A2A4A">{m}</text><g transform={`translate(1500 70) rotate(${180 + Math.sin(t * 8 + i) * 8})`}><path d="M -30 28 L -30 -8 L -12 -8 L 4 -40 Q 20 -40 14 -10 L 34 -10 L 28 28 Z" fill="#FF5A5A" {...O} strokeWidth={4} /></g></g>; })}</g>;
}
/** el mundo con muñecos que brotan por todos lados */
function GloboM({ t, k }: { t: number; k: number }) {
  return <g><Fondo a="#8A5CF5" b="#9B70FA" t={t} /><g transform="translate(960 560)"><circle r={372} fill="#3FB8F5" {...O} strokeWidth={11} /><clipPath id="globo-cab"><circle r={366} /></clipPath><g clipPath="url(#globo-cab)">{[0, 1].map((q) => <g key={q} transform={`translate(${((t * 70) % 1100) - q * 1100} 0)`} fill="#5CD070" {...O}><path d="M -330 -250 Q -180 -320 -110 -210 Q -60 -120 -170 -90 Q -190 -20 -120 30 Q -60 140 -150 260 Q -230 200 -230 60 Q -350 -60 -330 -250 Z" /><path d="M 90 -260 Q 300 -330 400 -200 Q 420 -80 290 -90 Q 330 60 240 190 Q 150 180 140 40 Q 30 -20 60 -130 Z" /><path d="M 480 110 Q 600 70 630 170 Q 560 260 470 200 Z" /></g>)}</g><path d="M -250 -190 Q -190 -270 -90 -300" fill="none" stroke="#FFF" strokeWidth={20} opacity={0.5} strokeLinecap="round" />
    {Array.from({ length: 12 }, (_, i) => { const p = cl((k - i * 0.2) / 0.3); return <g key={i} transform={`rotate(${i * 30 + t * 9}) translate(0 -372) scale(${p})`}><Mun s={0.92} tipo="vinil" v={i} t={t} d={i} /></g>; })}</g></g>;
}
/** mar de muñecos que saludan con la cabeza */
function MarM({ t }: { t: number }) {
  return <g><Fondo a="#FFC03A" b="#FFD25A" t={t} />{Array.from({ length: 8 }, (_, f) => { const s = 0.5 + f * 0.17, paso = 128 * s, n = Math.ceil(1920 / paso) + 1; return <g key={f}>{Array.from({ length: n }, (_, i) => <Mun key={i} x={i * paso + (f % 2) * paso * 0.5} y={350 + f * 58 + f * f * 8} s={s} tipo="vinil" v={i * 2 + f * 3} t={t} d={i * 0.35 + f * 0.5} amp={13} />)}</g>; })}</g>;
}
function Portada({ t, k }: { t: number; k: number }) {
  const p = cl((k - 1) / 0.8);
  return <g><Fondo a="#28C8A0" b="#40D8B2" t={t} /><g transform={`translate(960 560) rotate(${-3 + (1 - cl(k / 0.4)) * 30}) scale(${0.7 + 0.3 * cl(k / 0.4)})`}><rect x={-600} y={-490} width={1200} height={980} fill="#FFFBEA" {...O} strokeWidth={9} /><text y={-390} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={74} fill="#2A2A4A">El Diario del Dinero</text><path d="M -550 -355 L 550 -355" {...O} /><text y={-225} textAnchor="middle" fontFamily={FB} fontSize={108} fill="#2A2A4A">VENTAS RÉCORD</text>
    <ellipse cx={0} cy={-262} rx={540} ry={88} fill="none" stroke="#FF3A4A" strokeWidth={15} strokeDasharray={`${p * 2200} 2300`} strokeLinecap="round" />
    <rect x={-550} y={-140} width={560} height={560} fill="#8EE0FF" {...O} /><Mun x={-270} y={390} s={2.5} tipo="vinil" v={2} t={t} amp={5} />{[0, 1, 2, 3, 4].map((i) => { const h = (60 + i * i * 24) * cl((k - 0.4 - i * 0.25) / 0.4); return <rect key={i} x={60 + i * 100} y={400 - h} width={76} height={h} fill={["#5AC8FF", "#5CD070", "#FFD23A", "#FF9A4A", "#FF4A5A"][i]} {...O} />; })}{[0, 1].map((i) => <rect key={i} x={60} y={-130 + i * 34} width={480 - i * 80} height={14} rx={7} fill="#C8D0E8" />)}</g></g>;
}
function Calcu({ t, k }: { t: number; k: number }) {
  const n = Math.min(10, Math.floor(k * 3.4)), lleno = k > 3.1, txt = ("1000000000").slice(0, Math.max(1, n));
  return <g><Fondo a="#FF9A3A" b="#FFAB55" t={t} /><g transform={`translate(${900 + (lleno ? Math.sin(t * 50) * 6 : 0)} 540)`}><rect x={-330} y={-490} width={660} height={980} rx={50} fill="#5A6AF0" {...O} strokeWidth={10} /><rect x={-280} y={-435} width={560} height={190} rx={20} fill="#C0F5B8" {...O} strokeWidth={7} /><text x={255} y={-306} textAnchor="end" fontFamily="Consolas, Courier New, monospace" fontWeight={700} fontSize={lleno ? 86 : 78} fill="#1E4A2A">{lleno ? "¿¿QUÉ??" : txt}</text>
    {Array.from({ length: 16 }, (_, i) => <g key={i} transform={`translate(${-210 + (i % 4) * 140} ${-150 + Math.floor(i / 4) * 150})`}><rect x={-56} y={-52} width={112} height={112} rx={22} fill={i % 4 === 3 ? "#FF8A3A" : i === 13 && (k * 3.4) % 1 < 0.4 && !lleno ? "#FFE14A" : "#FFF"} {...O} /><text y={26} textAnchor="middle" fontFamily={FB} fontSize={54} fill="#2A2A4A">{"789÷456×123-C0=+"[i]}</text></g>)}
    {!lleno && <g transform={`translate(-70 ${330 - ((k * 3.4) % 1 < 0.4 ? 0 : 26)})`}><path d="M 20 40 L 330 640" stroke={TINTA} strokeWidth={62} strokeLinecap="round" /><circle cx={20} cy={40} r={44} fill={TINTA} /><path d="M 10 30 L -8 -6" stroke={TINTA} strokeWidth={30} strokeLinecap="round" /></g>}</g></g>;
}
function Boda({ t }: { t: number }) {
  return <g><rect width={1920} height={1080} fill="#FF9AC8" />{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M ${i * 210} 0 q 105 170 210 0`} fill={i % 2 ? "#FFF" : "#FFE98A"} {...O} strokeWidth={6} />)}{Array.from({ length: 22 }, (_, i) => <circle key={i} cx={40 + i * 88} cy={230 + Math.sin(t * 2 + i) * 14 + (i % 2) * 70} r={26} fill={["#FFF", "#FFD23A", "#8EE0FF", "#B07AF5"][i % 4]} {...O} strokeWidth={4} />)}<path d="M 620 900 L 620 520 Q 960 180 1300 520 L 1300 900" fill="none" stroke={TINTA} strokeWidth={58} /><path d="M 620 900 L 620 520 Q 960 180 1300 520 L 1300 900" fill="none" stroke="#5CD070" strokeWidth={46} />{Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (i / 10); return <circle key={i} cx={960 - Math.cos(a) * 340} cy={530 - Math.sin(a) * 175} r={26} fill={i % 2 ? "#FF5A8A" : "#FFF"} {...O} />; })}<Suelo col="#C99AF5" lin="#A878E0" /></g>;
}
function Pastel({ t }: { t: number }) {
  return <g><MesaF x={740} w={440} y={820} mantel="#8EE0FF" />{[[330, 110], [240, 95], [160, 80]].map(([w, h], i) => { const y = 820 - [0, 110, 205][i]; return <g key={i}><rect x={960 - w / 2} y={y - h} width={w} height={h} rx={12} fill={i % 2 ? "#FFC0DC" : "#FFF"} {...O} strokeWidth={6} /><path d={`M ${960 - w / 2} ${y - h + 10} ${Array.from({ length: 6 }, () => `q ${w / 12} 44 ${w / 6} 0`).join(" ")}`} fill="#FF7AB0" {...O} strokeWidth={4} /></g>; })}<Mun x={925} y={536} s={0.75} tipo="vinil" v={6} t={t} amp={12} /><Mun x={1000} y={536} s={0.75} tipo="vinil" v={3} t={t} d={2} amp={12} /></g>;
}
/** caja con boca que se come los billetes */
function CajaTragona({ x, y, t }: { x: number; y: number; t: number }) {
  const a = Math.abs(Math.sin(t * 5));
  return <g transform={`translate(${x} ${y})`}><g transform={`rotate(${Math.sin(t * 5) * 2})`}><rect x={-190} y={-330} width={380} height={330} rx={10} fill="#F0B45E" {...O} strokeWidth={8} /><path d="M -190 -330 L -230 -400 L -60 -400 L 0 -330 Z M 190 -330 L 230 -400 L 60 -400 L 0 -330 Z" fill="#F7C478" {...O} strokeWidth={7} />{[-1, 1].map((q) => <g key={q}><ellipse cx={q * 74} cy={-250} rx={36} ry={42} fill="#FFF" {...O} /><circle cx={q * 74 - 12} cy={-246} r={16} fill={TINTA} /><path d={`M ${q * 118} ${-318} L ${q * 34} ${-292}`} {...O} strokeWidth={13} /></g>)}<path d={`M -140 -150 Q 0 ${-190 - a * 20} 140 -150 Q 130 ${-60 + a * 40} 0 ${-55 + a * 44} Q -130 ${-60 + a * 40} -140 -150 Z`} fill="#8A1E3A" {...O} strokeWidth={7} />{[-90, -30, 30, 90].map((d) => <path key={d} d={`M ${d - 24} -164 L ${d + 24} -164 L ${d} -126 Z`} fill="#FFF" {...O} strokeWidth={4} />)}</g>
    {[0, 1, 2, 3].map((i) => { const p = (t * 0.9 + i / 4) % 1; return <g key={i} transform={`translate(${mx(-420, -20, p)} ${-330 - Math.sin(p * 3.1) * 130 + p * 230}) rotate(${p * 300}) scale(${1 - p * 0.5})`}><rect x={-52} y={-28} width={104} height={56} rx={6} fill="#5CD070" {...O} /><circle r={15} fill="#E6FFE0" {...O} strokeWidth={3} /></g>; })}</g>;
}
/** el pantalón famoso, con su parche */
function Pantalon() {
  return <g transform="rotate(4)"><path d="M -56 -20 L 56 -20 L 66 190 L 14 190 L 0 60 L -14 190 L -66 190 Z" fill="#3D5FB0" {...O} strokeWidth={6} /><rect x={-58} y={-28} width={116} height={24} rx={6} fill="#5A80E0" {...O} /><Parche x={36} y={110} /><path d="M -50 90 q 14 -16 28 2 q -4 26 -24 20 Z" fill="#FFF" {...O} strokeWidth={4} /></g>;
}

// ===================== SONIDO =====================
export const AMBIENTE: Record<string, Ambiente> = {
  s01: "interior", s02: "interior", s03: "interior", s04: "interior", s05: "interior", s06: "interior", s07: "interior", s08: "interior", s09: "interior",
  s10: "exterior", s11: "exterior", s12: "interior", s13: "exterior", s14: "exterior", s15: "exterior", s16: "interior", s17: "interior", s18: "interior", s19: "exterior",
};
const X = (a: string, o: number, s: Sfx, v = 1) => ({ s, t: S(a) + o, v });
export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  X("s01", 0.05, "impacto", 1.2), X("s01", 0.2, "motor", 0.7), X("s01", 1.3, "golpe"), X("s01", 2.6, "golpe", 0.8), X("s01a", 4, "pasos"), X("s01a", 6.6, "golpe"), X("s01b", 0.1, "pasos", 0.7), X("s01b", 1.3, "boing"), X("s01b", 3, "latido"), X("s01c", 0.3, "pasos", 0.7), X("s01c", 1.8, "boing", 0.8),
  X("s02a", 0.2, "pasos"), X("s02a", 2.2, "campana", 0.5), X("s02b", 0.3, "click"), X("s02b", 2.5, "pasos", 0.7), X("s02b", 3.8, "pop"), X("s02c", 0.4, "click"), X("s02c", 1.6, "click"), X("s02c", 3.6, "ding"), X("s02d", 0.1, "pop"), X("s02d", 0.9, "bip"), X("s02d", 1.8, "bip"), X("s02d", 3.4, "impacto"), X("s02e", 0, "pasos"), X("s02e", 1.4, "whoosh"), X("s02e", 2.7, "boing"), X("s02f", 1.2, "boing"), X("s02f", 2.4, "pop"),
  X("s03a", 0.3, "servir"), X("s03a", 2.2, "clink"), X("s03b", 0.1, "pasos", 0.7), X("s03b", 3.4, "golpe", 0.7), X("s03c", 0.4, "boing"), X("s03c", 2, "boing"), X("s03d", 0.3, "pop"), X("s03d", 2, "latido"), X("s03e", 0.4, "campana", 0.7), X("s03e", 2.7, "click"), X("s03e", 5.2, "pop"), X("s03e", 5.8, "pop"),
  X("s04a", 0.3, "impacto"), X("s04a", 0.7, "click"), X("s04a", 2.4, "pasos"), X("s04a", 3.3, "puerta_abre"), X("s04b", 0.4, "clink"), X("s04b", 1.4, "clink"), X("s04b", 2.2, "clink"), X("s04b", 3.2, "motor", 0.8), X("s04b", 4.6, "ding"), X("s04c", 0, "bocina"), X("s04c", 1.8, "golpe"), X("s04d", 0.4, "golpe"), X("s04d", 1.6, "boing"), X("s04d", 3, "boing"), X("s04e", 0, "pasos"), X("s04e", 1.6, "impacto", 0.8), X("s04f", 0.3, "whoosh"), X("s04f", 1.8, "golpe"),
  X("s05a", 0.2, "pasos"), X("s05a", 2.8, "click"), X("s05b", 0.2, "campana"), X("s05b", 1.6, "clink"), X("s05b", 3.1, "bip"), X("s05b", 4.3, "bip"), X("s05b", 5.3, "bip"), X("s05c", 0.3, "impacto"), X("s05c", 2.9, "click"), X("s05c", 3.4, "click"), X("s05c", 4.2, "golpe", 0.8), X("s05d", 0, "pasos"), X("s05d", 1.6, "pop"), X("s05d", 4, "pop"), X("s05e", 0, "puerta_abre"), X("s05e", 1.9, "click", 1.4), X("s05e", 3.7, "boing"), X("s05e", 5.4, "boing", 0.7),
  X("s06a", 0, "campana"), X("s06a", 0.8, "campana"), X("s06a", 1.5, "click"), X("s06a", 2.4, "ding"), X("s06a", 3.7, "impacto"), X("s06b", 0.4, "whoosh"), X("s06b", 2.6, "impacto"), X("s06c", 0.2, "pasos"), X("s06c", 1.6, "latido"), X("s06c", 2.8, "pasos"), X("s06d", 0.5, "click"), X("s06d", 1.2, "latido"), X("s06d", 3.1, "golpe"), X("s06d", 4.6, "logro", 0.6), X("s06e", 0.3, "agua"), X("s06e", 1.8, "whoosh"), X("s06e", 3.6, "clink"), X("s06f", 0.4, "clink"), X("s06f", 1.4, "latido"), X("s06f", 2.6, "bip"), X("s06f", 3.2, "ding"),
  X("s07a", 0.2, "boing"), X("s07a", 1.8, "campana"), X("s07a", 2.8, "campana"), X("s07a", 3.8, "campana"), X("s07a", 5, "click"), X("s07b", 0.2, "golpe"), X("s07b", 1.2, "pop"), X("s07b", 2.2, "golpe"), X("s07b", 3.7, "pasos"), X("s07b", 5, "clink"), X("s07c", 0, "logro"), X("s07c", 1.4, "golpe"), X("s07c", 2.8, "clink"), X("s07d", 0.4, "boing"), X("s07d", 2.5, "clink"), X("s07d", 3.8, "pop"), X("s07e", 0.4, "pop"), X("s07e", 1.4, "pop"), X("s07e", 2.8, "golpe"), X("s07e", 4.5, "clink"), X("s07e", 5.4, "whoosh"), X("s07e", 7.2, "ding"),
  X("s08a", 0.4, "click"), X("s08a", 1.8, "click"), X("s08a", 3.8, "pop"), X("s08a", 4.4, "pop"), X("s08a", 5, "pop"), X("s08b", 1.2, "pop"), X("s08b", 2.8, "pop"), X("s08b", 4.3, "pop"), X("s08b", 5.4, "ding"), X("s08c", 0.3, "boing"), X("s08c", 2, "logro", 0.6), X("s08d", 0.1, "campana"), X("s08d", 2, "pasos", 0.7), X("s08d", 3.3, "motor", 0.4), X("s08d", 5, "golpe"), X("s08e", 0.2, "boing"), X("s08e", 2.8, "golpe"), X("s08e", 4.4, "clink"), X("s08f", 0.2, "pasos", 0.7), X("s08f", 2.1, "ding"), X("s08f", 3.8, "puerta_abre"), X("s08f", 5, "pop"),
  X("s09a", 0.2, "campana", 0.7), X("s09a", 1.8, "golpe", 0.6), X("s09a", 4, "pasos"), X("s09a", 6.4, "golpe"), X("s09b", 0.2, "golpe_puerta"), X("s09b", 1.2, "puerta_abre"), X("s09b", 2, "pasos"), X("s09c", 0.3, "whoosh"), X("s09c", 3.4, "impacto"), X("s09d", 0.3, "golpe"), X("s09d", 2.2, "logro"), X("s09e", 0.4, "motor"), X("s09e", 3.2, "frenazo", 0.4), X("s09e", 4.3, "puerta_abre"), X("s09e", 6, "impacto"), X("s09f", 0.2, "agua"), X("s09f", 3.2, "pop"),
  X("s10a", 0.4, "clink"), X("s10a", 2.2, "servir"), X("s10a", 3.8, "pasos", 0.5), X("s10b", 0.3, "click"), X("s10b", 2, "impacto", 0.7), X("s10b", 3.6, "golpe", 0.6), X("s10c", 0.2, "whoosh"), X("s10c", 3.1, "ding"), X("s10d", 0.4, "clink"), X("s10d", 2.4, "pop"), X("s10e", 0, "pasos"), X("s10e", 2, "boing"), X("s10e", 4.2, "boing"), X("s10e", 5.8, "boing"),
  X("s11a", 0.2, "latido"), X("s11a", 1.4, "whoosh"), X("s11a", 2.6, "logro"), X("s11a", 4.8, "click"), X("s11a", 6.1, "ding"), X("s11b", 0.1, "impacto"), X("s11b", 1.6, "golpe"), X("s11b", 3.8, "pop"), X("s11b", 5.2, "golpe"), X("s11c", 0.1, "boing"), X("s11c", 2.2, "pop"), X("s11d", 0.4, "pasos", 0.5), X("s11d", 3, "ding"), X("s11e", 0.3, "notificacion"), X("s11e", 1.1, "notificacion"), X("s11e", 1.9, "notificacion"), X("s11e", 2.7, "notificacion"), X("s11e", 4.7, "pasos", 0.7), X("s11e", 7.1, "latido"), X("s11e", 8.4, "boing"),
  X("s12a", 0, "campana"), X("s12a", 0.6, "pasos"), X("s12a", 2.6, "golpe"), X("s12a", 4.4, "pop"), X("s12b", 0.2, "logro"), X("s12b", 3, "campana"), X("s12b", 5, "pop"), X("s12c", 0.1, "pasos"), X("s12c", 2.2, "golpe", 0.6), X("s12c", 4, "pop"), X("s12d", 0.2, "pop"), X("s12d", 0.9, "pop"), X("s12d", 1.6, "pop"), X("s12d", 2.6, "ding"), X("s12e", 0.1, "pasos"), X("s12e", 2.8, "click"), X("s12e", 4.2, "ding"), X("s12f", 0, "pasos", 0.7), X("s12f", 1.6, "golpe"), X("s12f", 3.4, "boing"),
  X("s13a", 0.3, "pop"), X("s13a", 3.2, "click"), X("s13a", 4.2, "boing"), X("s13a", 5.3, "campana"), X("s13b", 0.1, "impacto"), X("s13b", 1.1, "click"), X("s13b", 3.5, "boing"), X("s13c", 0, "logro"), X("s13c", 2.6, "whoosh"), X("s13d", 0.4, "pop"), X("s13d", 3.1, "boing"), X("s13e", 0.3, "bip"), X("s13e", 0.9, "bip"), X("s13e", 1.5, "bip"), X("s13e", 2.1, "bip"), X("s13e", 3.1, "bocina", 0.6), X("s13e", 4.8, "cajon"), X("s13e", 6.6, "cajon"),
  X("s14a", 0.2, "campana"), X("s14a", 1.7, "pasos"), X("s14a", 3.2, "golpe", 1.2), X("s14a", 3.8, "golpe", 1.2), X("s14a", 4.5, "impacto"), X("s14b", 0.3, "golpe"), X("s14b", 1.7, "motor", 0.5), X("s14b", 3.4, "golpe"), X("s14c", 0, "bocina", 0.7), X("s14c", 1, "motor"), X("s14c", 3.5, "impacto"), X("s14d", 0.3, "golpe"), X("s14d", 1.5, "clink"), X("s14d", 2.8, "golpe"), X("s14d", 4.1, "clink"), X("s14e", 0.4, "whoosh"), X("s14e", 2.6, "golpe", 0.5), X("s14e", 4.6, "pop"),
  X("s15a", 0.3, "click"), X("s15a", 2.6, "golpe"), X("s15a", 3.1, "impacto", 1.2), X("s15b", 0, "motor"), X("s15b", 1, "golpe"), X("s15b", 2.2, "golpe"), X("s15b", 3.6, "golpe"), X("s15c", 0.3, "notificacion"), X("s15c", 1.2, "pasos", 0.7), X("s15c", 2.7, "clink"), X("s15d", 0.4, "agua"), X("s15d", 1.8, "golpe"), X("s15d", 3.5, "boing"), X("s15e", 0.6, "clink"), X("s15e", 3.2, "pasos"), X("s15e", 5.2, "latido"), X("s15e", 7.1, "motor"), X("s15e", 8.4, "bocina", 0.5),
  X("s16a", 0.2, "whoosh"), X("s16a", 1, "whoosh"), X("s16a", 2.3, "ding"), X("s16b", 0.1, "logro"), X("s16b", 1.6, "motor", 0.5), X("s16b", 3.6, "campana"), X("s16c", 0.1, "boing"), X("s16c", 1.3, "boing"), X("s16c", 2.3, "boing"), X("s16c", 3.4, "whoosh", 1.4), X("s16d", 0.4, "boing"), X("s16d", 3, "ding"), X("s16e", 0, "pasos", 0.7), X("s16e", 3.1, "pop"),
  X("s17a", 0.3, "servir"), X("s17a", 1.5, "pop"), X("s17a", 3.4, "clink"), X("s17b", 0, "pasos", 0.7), X("s17b", 1.7, "golpe", 0.5), X("s17b", 3, "latido", 0.7), X("s17c", 0.4, "whoosh"), X("s17c", 2.8, "ding"), X("s17d", 0.1, "pasos"), X("s17d", 2, "campana"), X("s17d", 4, "pop"), X("s17e", 0.2, "whoosh"), X("s17e", 2.7, "boing"), X("s17e", 4.6, "logro", 0.6),
  X("s18a", 0.2, "pasos"), X("s18a", 1.8, "golpe", 0.6), X("s18a", 3.8, "ding"), X("s18b", 0, "pasos"), X("s18b", 2.6, "clink"), X("s18b", 4, "campana", 0.5), X("s18c", 0.7, "pop"), X("s18c", 1.9, "pop"), X("s18c", 4.3, "golpe"),
  X("s19a", 0, "pasos"), X("s19a", 1.8, "pop"), X("s19a", 3, "boing"), X("s19b", 0.4, "golpe", 0.6), X("s19b", 2.4, "ding"), X("s19c", 0.4, "pasos", 0.7), X("s19c", 2.4, "boing"), X("s19c", 4.5, "pop"), X("s19c", 5.2, "pop"), X("s19c", 5.9, "pop"), X("s19c", 7, "logro"),
];
export const MUSICA: Musica[] = [
  { desde: 0, hasta: S("s02"), animo: "tension" }, { desde: S("s02"), hasta: S("s05"), animo: "alegre" }, { desde: S("s05"), hasta: S("s07"), animo: "tension" },
  { desde: S("s07"), hasta: S("s09"), animo: "alegre" }, { desde: S("s09"), hasta: S("s09d"), animo: "tension" }, { desde: S("s09d"), hasta: S("s11b"), animo: "alegre" },
  { desde: S("s11b"), hasta: S("s12"), animo: "tension" }, { desde: S("s12"), hasta: S("s14"), animo: "alegre" }, { desde: S("s14"), hasta: S("s16"), animo: "tension" },
  { desde: S("s16"), hasta: 570.5, animo: "alegre" },
];
