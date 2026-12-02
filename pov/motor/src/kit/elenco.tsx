// Gestos, caminar, objetos de mano, gente de relleno y un perro. Todo para el muñeco Cabezon (estilo «flaco»).
import React from "react";
import { Brazo, Look, TINTA, mx, rr } from "./cabezon";

/** gestos listos: úsalos con spread  { ...G.senala(t) } */
export const G = {
  habla: (t: number, sp = 1) => ({ bD: { h: 32 + 14 * Math.sin(t * 2.7 * sp), c: 70 + 28 * Math.sin(t * 3.9 * sp) } as Brazo }),
  cruz: { bD: { h: 14, c: -108 }, bI: { h: -14, c: 108 }, frenteI: true },
  cintura: { bD: { h: 42, c: -104 }, bI: { h: -42, c: 104 } },
  senala: (t: number) => ({ bD: { h: 96 + Math.sin(t * 6) * 4, c: -4 } }),
  arriba: (t: number) => ({ bD: { h: 150 + 8 * Math.sin(t * 9), c: 15 }, bI: { h: -150 - 8 * Math.sin(t * 9), c: -15 }, frenteI: true }),
  saludo: (t: number) => ({ bD: { h: 160 + 14 * Math.sin(t * 10), c: -18 } }),
  cargar: { bD: { h: 30, c: 66 }, bI: { h: 22, c: 74 }, frenteI: true },
  pecho: { bD: { h: 18, c: 120 } },
  oreja: { bD: { h: 150, c: 52 } },
  boca: { bD: { h: 40, c: 128 } },
  cabeza: { bI: { h: -150, c: -60 }, frenteI: true },
  trabaja: (t: number) => ({ bD: { h: 70 + 16 * Math.sin(t * 11), c: 40 + 20 * Math.cos(t * 11) }, bI: { h: 55 + 12 * Math.sin(t * 9 + 1), c: 50 }, frenteI: true, inclina: 14 }),
  rasca: (t: number) => ({ bI: { h: -150, c: -39 + Math.sin(t * 14) * 10 }, frenteI: true }),
  teclea: (t: number) => ({ bD: { h: 40 + 4 * Math.sin(t * 20), c: 60 }, bI: { h: 30 + 4 * Math.sin(t * 22), c: 70 }, frenteI: true }),
  abraza: { bD: { h: 95, c: 40 }, bI: { h: 70, c: 60 }, frenteI: true },
  da: { bD: { h: 80, c: 10 } },
};

/** el personaje camina de x0 a x1 entre los segundos t0 y t1 (devuelve x, paso, flip y brazos) */
export const camina = (t: number, t0: number, t1: number, x0: number, x1: number) => {
  const k = rr(t, t0, t1), andando = t > t0 && t < t1, sw = Math.sin(t * 1.7 * Math.PI * 2) * 22;
  return { x: mx(x0, x1, k), paso: andando ? t * 1.7 : null, flip: x1 < x0, ...(andando ? { bD: { h: sw, c: 10 }, bI: { h: -sw, c: 10 } } : {}) };
};

/** gente de relleno con colores variados (q del actor: empieza con «x» para que la cámara no la enfoque) */
export const EXTRA = (i: number): Look => ({
  flaco: true, piel: ["#F2E4CC", "#E8CFAE", "#EED8BC", "#D9B894"][i % 4], pelo: (["corto", "cola", "raya", "chongo", "gorra", "canoso"] as const)[i % 6],
  colPelo: ["#2B1E16", "#5A3A22", "#1E1A18"][i % 3], colGorra: ["#D9412E", "#2F5E9E", "#3FA06A"][i % 3],
  camisa: ["#9AB0CC", "#E9A0B0", "#9AD0A8", "#F2C98A", "#B9A0D8", "#E0703A"][i % 6], pantalon: "#2E3440",
});

// ---------------- objetos para la mano (manoD / manoI) ----------------
export const Tel: React.FC = () => <g transform="rotate(-8)"><rect x={-18} y={-62} width={36} height={64} rx={8} fill="#2E2E2E" stroke={TINTA} strokeWidth={4} /><rect x={-13} y={-55} width={26} height={48} fill="#9AD0F4" /></g>;
export const Llave: React.FC = () => <g transform="rotate(-30)"><path d="M 0 0 L 0 -110 M -40 -70 L 40 -70" stroke={TINTA} strokeWidth={14} strokeLinecap="round" /><path d="M 0 0 L 0 -110 M -40 -70 L 40 -70" stroke="#B9BEC6" strokeWidth={7} strokeLinecap="round" /></g>;
export const Taza: React.FC = () => <g><path d="M -22 -50 L 22 -50 L 18 0 L -18 0 Z" fill="#F4EFE4" stroke={TINTA} strokeWidth={4} /><path d="M 22 -40 q 16 6 0 24" stroke={TINTA} strokeWidth={5} fill="none" /></g>;
export const Pan: React.FC = () => <g><path d="M -34 0 Q -34 -46 0 -46 Q 34 -46 34 0 Z" fill="#F2C98A" stroke={TINTA} strokeWidth={4} /><path d="M -20 -10 L 0 -40 L 20 -10 M -28 -24 L 28 -24" stroke="#E9A070" strokeWidth={4} fill="none" /></g>;
export const Caja: React.FC<{ col?: string }> = ({ col = "#D9412E" }) => <g><rect x={-60} y={0} width={120} height={70} rx={8} fill={col} stroke={TINTA} strokeWidth={5} /><rect x={-26} y={-16} width={52} height={20} rx={6} fill="none" stroke={TINTA} strokeWidth={6} /></g>;
export const Hoja: React.FC = () => <g transform="rotate(-10)"><rect x={-28} y={-80} width={56} height={74} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />{[0, 1, 2].map((i) => <line key={i} x1={-18} y1={-64 + i * 16} x2={18} y2={-64 + i * 16} stroke="#9A9A9A" strokeWidth={3} />)}</g>;
export const Fajo: React.FC = () => <g transform="rotate(-12)">{[0, 1, 2].map((i) => <rect key={i} x={-40 + i * 6} y={-30 - i * 6} width={80} height={40} rx={4} fill="#7FB685" stroke={TINTA} strokeWidth={4} />)}</g>;
export const Bolsa: React.FC<{ col?: string }> = ({ col = "#E9DCC0" }) => <g><path d="M -40 0 L -34 -80 L 34 -80 L 40 0 Z" fill={col} stroke={TINTA} strokeWidth={5} /><path d="M -18 -80 Q 0 -110 18 -80" stroke={TINTA} strokeWidth={5} fill="none" /></g>;
export const Flores: React.FC = () => <g><path d="M 0 0 L -10 -70 M 0 0 L 0 -80 M 0 0 L 12 -72" stroke="#3F7A3A" strokeWidth={6} />{[[-10, -76, "#E0703A"], [0, -88, "#F2C230"], [12, -78, "#E9A0B0"]].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r={14} fill={c as string} stroke={TINTA} strokeWidth={4} />)}</g>;
export const Paraguas: React.FC<{ t: number }> = ({ t }) => <g transform={`rotate(${Math.sin(t * 3) * 6})`}><path d="M 0 0 L 0 -180" stroke={TINTA} strokeWidth={8} /><path d="M -140 -170 Q 0 -300 140 -170 Q 100 -190 70 -165 Q 35 -195 0 -168 Q -35 -195 -70 -165 Q -100 -190 -140 -170 Z" fill="#2E3A5A" stroke={TINTA} strokeWidth={6} /></g>;

/** perro de la familia: mueve la cola; puede caminar (paso) o estar sentado. Pies en (x, y). */
export const Perro: React.FC<{ x: number; y: number; t: number; s?: number; flip?: boolean; paso?: number | null; feliz?: boolean; sentado?: boolean; col?: string }> = ({ x, y, t, s = 1, flip, paso = null, feliz = true, sentado, col = "#C98A4A" }) => {
  const f = paso === null ? 0 : paso * Math.PI * 2;
  const pata = (dx: number, kk: number) => <g key={dx} transform={`translate(${dx} -42) rotate(${paso === null ? 0 : Math.sin(f + kk) * 18})`}><rect x={-8} y={0} width={16} height={sentado && dx < 0 ? 22 : 44} rx={7} fill={col} stroke={TINTA} strokeWidth={4} /></g>;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={4} rx={70} ry={10} fill="#000" opacity={0.15} />
      {pata(-38, 0)}{pata(-20, Math.PI)}{pata(24, Math.PI)}{pata(42, 0)}
      <path d={`M -54 -70 q -30 ${feliz ? -40 + Math.sin(t * 14) * 14 : 10} -36 -50`} stroke={TINTA} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={`M -54 -70 q -30 ${feliz ? -40 + Math.sin(t * 14) * 14 : 10} -36 -50`} stroke={col} strokeWidth={7} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={sentado ? -60 : -66} rx={62} ry={30} fill={col} stroke={TINTA} strokeWidth={5} />
      <g transform={`translate(58 ${sentado ? -98 : -92})`}>
        <circle r={32} fill={col} stroke={TINTA} strokeWidth={5} />
        <path d="M -20 -20 q -14 -10 -8 26 q 10 -4 14 -18 Z" fill="#8A5A2E" stroke={TINTA} strokeWidth={4} />
        <circle cx={10} cy={-6} r={4.5} fill={TINTA} /><ellipse cx={30} cy={4} rx={8} ry={6} fill={TINTA} />
        {feliz && <path d={`M 18 14 q 6 ${10 + Math.sin(t * 12) * 4} 12 0`} fill="#E9707A" stroke={TINTA} strokeWidth={3} />}
      </g>
    </g>
  );
};
