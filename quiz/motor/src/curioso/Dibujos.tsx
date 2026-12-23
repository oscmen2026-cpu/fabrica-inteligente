// Mundo Curioso: fondos y objetos planos, colores vivos, contorno grueso. Sin filtros SVG (la compu es lenta).
import React from "react";

export const O = "#1E1418";
export const AMA = "#FFD93B";
export const ROJO_NO = "#BA0C2F";
export const AZUL_NO = "#00205B";
export const FONT = 'TnInter, "Arial Black", sans-serif'; // la Segoe de Windows no está en GitHub

export const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));
export const pop = (t: number, d = 0.28) => {
  if (t <= 0) return 0;
  if (t >= d) return 1;
  const x = t / d;
  return 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2); // rebote suave
};
export const cl = (a: number, b: number, x: number) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, x: number) => a + (b - a) * cl(0, 1, x);

/** Fondo de rayos (estilo «dato curioso»). */
export const Rayos: React.FC<{ c1: string; c2: string; t: number; cx?: number; cy?: number; n?: number }> = ({ c1, c2, t, cx = 540, cy = 760, n = 18 }) => (
  <g>
    <rect width={1080} height={1920} fill={c1} />
    <g transform={`translate(${cx} ${cy}) rotate(${t * 8})`}>
      {Array.from({ length: n }, (_, i) => {
        const a0 = (i / n) * Math.PI * 2, a1 = a0 + Math.PI / n;
        return <path key={i} d={`M 0 0 L ${Math.cos(a0) * 2600} ${Math.sin(a0) * 2600} L ${Math.cos(a1) * 2600} ${Math.sin(a1) * 2600} Z`} fill={c2} />;
      })}
    </g>
  </g>
);

/** Bandera de Noruega ondeando (proporción 22:16). */
export const BanderaNO: React.FC<{ x: number; y: number; w: number; t: number }> = ({ x, y, w, t }) => {
  const h = (w * 16) / 22, u = w / 22;
  const ola = (k: number) => Math.sin(t * 5 + k) * u * 0.5;
  return (
    <g transform={`translate(${x} ${y + ola(0)})`}>
      <rect x={0} y={0} width={w} height={h} fill={ROJO_NO} stroke={O} strokeWidth={8} rx={6} />
      <rect x={6 * u} y={0} width={4 * u} height={h} fill="#FFFFFF" />
      <rect x={0} y={6 * u} width={w} height={4 * u} fill="#FFFFFF" />
      <rect x={7 * u} y={0} width={2 * u} height={h} fill={AZUL_NO} />
      <rect x={0} y={7 * u} width={w} height={2 * u} fill={AZUL_NO} />
      <rect x={0} y={0} width={w} height={h} fill="none" stroke={O} strokeWidth={8} rx={6} />
    </g>
  );
};

export const BanderaMX: React.FC<{ x: number; y: number; w: number; t: number }> = ({ x, y, w, t }) => {
  const h = (w * 4) / 7;
  return (
    <g transform={`translate(${x} ${y + Math.sin(t * 5) * 4})`}>
      <rect x={0} y={0} width={w / 3} height={h} fill="#006847" />
      <rect x={w / 3} y={0} width={w / 3} height={h} fill="#FFFFFF" />
      <rect x={(2 * w) / 3} y={0} width={w / 3} height={h} fill="#CE1126" />
      <circle cx={w / 2} cy={h / 2} r={h * 0.16} fill="#B5873A" opacity={0.85} />
      <rect x={0} y={0} width={w} height={h} fill="none" stroke={O} strokeWidth={8} rx={6} />
    </g>
  );
};

/** Etiqueta tipo calcomanía que «salta». */
export const Sticker: React.FC<{ x: number; y: number; txt: string; t: number; bg?: string; color?: string; size?: number; rot?: number }> = ({ x, y, txt, t, bg = AMA, color = O, size = 70, rot = -4 }) => {
  const k = pop(t);
  if (k <= 0) return null;
  const w = txt.length * size * 0.66 + size * 0.9;
  const h = size * 1.5;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
      <rect x={-w / 2 + 10} y={-h / 2 + 12} width={w} height={h} rx={h * 0.28} fill={O} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.28} fill={bg} stroke={O} strokeWidth={9} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontSize={size} fill={color}>{txt}</text>
    </g>
  );
};

/** Sello que cae y se estampa. */
export const Sello: React.FC<{ x: number; y: number; txt: string; t: number; color?: string; size?: number; rot?: number }> = ({ x, y, txt, t, color = "#1FA34A", size = 120, rot = -12 }) => {
  if (t <= 0) return null;
  const k = t < 0.16 ? lerp(2.6, 1, t / 0.16) : 1 + Math.sin((t - 0.16) * 30) * 0.03 * Math.exp(-(t - 0.16) * 8);
  const o = cl(0, 1, t / 0.08);
  const w = txt.length * size * 0.68 + size;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`} opacity={o}>
      <rect x={-w / 2} y={-size * 0.85} width={w} height={size * 1.6} rx={24} fill="#FFFFFF" opacity={0.85} stroke={color} strokeWidth={16} />
      <rect x={-w / 2 + 18} y={-size * 0.85 + 18} width={w - 36} height={size * 1.6 - 36} rx={14} fill="none" stroke={color} strokeWidth={6} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontSize={size} fill={color}>{txt}</text>
    </g>
  );
};

/** Casas noruegas de colores con fiordo y montañas nevadas. */
export const Oslo: React.FC<{ t: number; suelo?: number }> = ({ t, suelo = 1500 }) => {
  const casas = [
    { x: -40, w: 230, h: 360, c: "#D8473A" }, { x: 190, w: 200, h: 300, c: "#F2B33D" }, { x: 390, w: 240, h: 400, c: "#3E7CB1" },
    { x: 630, w: 210, h: 330, c: "#F4F0E6" }, { x: 840, w: 260, h: 380, c: "#2F9E6E" },
  ];
  return (
    <g>
      <rect width={1080} height={1920} fill="#9FD8F5" />
      <rect y={900} width={1080} height={1020} fill="#C9ECFB" />
      <circle cx={860} cy={300} r={110} fill="#FFF3B0" />
      {[[-200, 1150, 520], [250, 1150, 650], [700, 1150, 560]].map(([mx, my, mh], i) => (
        <g key={i}>
          <path d={`M ${mx} ${my} L ${mx + 380} ${my - mh} L ${mx + 760} ${my} Z`} fill="#6E8FB0" stroke={O} strokeWidth={7} strokeLinejoin="round" />
          <path d={`M ${mx + 270} ${my - mh * 0.71} L ${mx + 380} ${my - mh} L ${mx + 490} ${my - mh * 0.71} L ${mx + 440} ${my - mh * 0.62} L ${mx + 380} ${my - mh * 0.72} L ${mx + 320} ${my - mh * 0.62} Z`} fill="#FFFFFF" stroke={O} strokeWidth={5} strokeLinejoin="round" />
        </g>
      ))}
      <rect y={1120} width={1080} height={120} fill="#3D8FC7" />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${((t * 60 + i * 380) % 1300) - 200} ${1160 + i * 25} q 30 -14 60 0 q 30 14 60 0`} stroke="#BFE6FF" strokeWidth={6} fill="none" />)}
      {casas.map((c, i) => (
        <g key={i}>
          <rect x={c.x} y={suelo - c.h} width={c.w} height={c.h} fill={c.c} stroke={O} strokeWidth={8} />
          <path d={`M ${c.x - 16} ${suelo - c.h + 6} L ${c.x + c.w / 2} ${suelo - c.h - 120} L ${c.x + c.w + 16} ${suelo - c.h + 6} Z`} fill="#3A2A2E" stroke={O} strokeWidth={8} strokeLinejoin="round" />
          {[0, 1].map((r) => [0, 1].map((k) => (
            <rect key={`${r}${k}`} x={c.x + 30 + k * (c.w - 100)} y={suelo - c.h + 50 + r * 120} width={40} height={60} fill="#FFF6D0" stroke={O} strokeWidth={6} />
          )))}
        </g>
      ))}
      <rect y={suelo} width={1080} height={1920 - suelo} fill="#E9F2F7" />
      <rect y={suelo} width={1080} height={22} fill="#C7D6E0" />
      {Array.from({ length: 30 }, (_, i) => {
        const sx = (i * 137) % 1080, sy = ((i * 251 + t * 90) % 1500);
        return <circle key={i} cx={sx + Math.sin(t + i) * 20} cy={sy} r={6 + (i % 3) * 2} fill="#FFFFFF" opacity={0.85} />;
      })}
    </g>
  );
};

/** Calle mexicana: casas de colores y papel picado. */
export const CalleMX: React.FC<{ t: number; suelo?: number }> = ({ t, suelo = 1500 }) => {
  const casas = [
    { x: -20, w: 260, h: 520, c: "#E85D9A" }, { x: 240, w: 220, h: 460, c: "#F6B21B" }, { x: 460, w: 280, h: 560, c: "#2BB3A3" }, { x: 740, w: 360, h: 480, c: "#7A5BD6" },
  ];
  const colores = ["#E8323A", "#F6B21B", "#2BB3A3", "#E85D9A", "#3E7CB1", "#7FCB3A"];
  return (
    <g>
      <rect width={1080} height={1920} fill="#7FD0F2" />
      <circle cx={180} cy={300} r={120} fill="#FFE27A" />
      {casas.map((c, i) => (
        <g key={i}>
          <rect x={c.x} y={suelo - c.h} width={c.w} height={c.h} fill={c.c} stroke={O} strokeWidth={8} />
          <rect x={c.x} y={suelo - c.h} width={c.w} height={30} fill="#000" opacity={0.15} />
          <path d={`M ${c.x + c.w / 2 - 50} ${suelo} L ${c.x + c.w / 2 - 50} ${suelo - 170} Q ${c.x + c.w / 2} ${suelo - 230} ${c.x + c.w / 2 + 50} ${suelo - 170} L ${c.x + c.w / 2 + 50} ${suelo} Z`} fill="#6A3A22" stroke={O} strokeWidth={7} />
          <rect x={c.x + 30} y={suelo - c.h + 80} width={60} height={80} fill="#FFF6D0" stroke={O} strokeWidth={6} />
          <rect x={c.x + c.w - 90} y={suelo - c.h + 80} width={60} height={80} fill="#FFF6D0" stroke={O} strokeWidth={6} />
        </g>
      ))}
      {[620, 760].map((py, fila) => (
        <g key={fila}>
          <path d={`M -10 ${py} Q 540 ${py + 60} 1090 ${py}`} stroke={O} strokeWidth={5} fill="none" />
          {Array.from({ length: 9 }, (_, i) => {
            const px = 20 + i * 122, yy = py + 60 * (1 - Math.pow((px - 540) / 550, 2)) * 1 - 10;
            const sw = Math.sin(t * 3 + i + fila) * 6;
            return <path key={i} d={`M ${px} ${yy} L ${px + 100} ${yy} L ${px + 100 + sw} ${yy + 110} L ${px + 50 + sw} ${yy + 95} L ${px + sw} ${yy + 110} Z`} fill={colores[(i + fila * 2) % colores.length]} stroke={O} strokeWidth={4} />;
          })}
        </g>
      ))}
      <rect y={suelo} width={1080} height={1920 - suelo} fill="#D9B48A" />
      <rect y={suelo} width={1080} height={22} fill="#B8905F" />
    </g>
  );
};

/** Laptop de frente; los hijos se dibujan dentro de la pantalla (0..W, 0..H). */
export const Laptop: React.FC<{ x: number; y: number; w: number; children?: React.ReactNode }> = ({ x, y, w, children }) => {
  const h = w * 0.64;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2 - 26} y={-h - 26} width={w + 52} height={h + 52} rx={30} fill="#2A2A36" stroke={O} strokeWidth={9} />
      <g transform={`translate(${-w / 2} ${-h})`}>
        <rect width={w} height={h} fill="#FFFFFF" />
        {children}
      </g>
      <path d={`M ${-w / 2 - 90} 30 L ${w / 2 + 90} 30 L ${w / 2 + 40} 0 L ${-w / 2 - 40} 0 Z`} fill="#B9C0CC" stroke={O} strokeWidth={8} strokeLinejoin="round" />
      <rect x={-w / 2 - 90} y={28} width={w + 180} height={24} rx={10} fill="#8F97A6" stroke={O} strokeWidth={8} />
    </g>
  );
};

/** Celular; hijos dentro de la pantalla (0..W, 0..H). */
export const Celular: React.FC<{ x: number; y: number; w: number; rot?: number; children?: React.ReactNode }> = ({ x, y, w, rot = 0, children }) => {
  const h = w * 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2 - 22} y={-h / 2 - 22} width={w + 44} height={h + 44} rx={60} fill="#22222C" stroke={O} strokeWidth={9} />
      <g transform={`translate(${-w / 2} ${-h / 2})`}>
        <rect width={w} height={h} rx={34} fill="#F4F7FB" />
        {children}
      </g>
      <rect x={-50} y={-h / 2 - 8} width={100} height={22} rx={11} fill="#22222C" />
    </g>
  );
};

export const Moneda: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 40, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <ellipse cx={0} cy={0} rx={r * Math.max(0.2, Math.abs(Math.cos(rot / 30)))} ry={r} fill="#F6C343" stroke={O} strokeWidth={6} />
    <text x={0} y={r * 0.35} textAnchor="middle" fontFamily={FONT} fontSize={r} fill="#B8860B" opacity={Math.abs(Math.cos(rot / 30))}>$</text>
  </g>
);

export const Billetes: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${i * 14 - 14} ${-i * 22}) rotate(${i * 4 - 4})`}>
        <rect x={-120} y={-56} width={240} height={112} rx={10} fill="#6BC46D" stroke={O} strokeWidth={7} />
        <circle cx={0} cy={0} r={34} fill="#A7E0A0" stroke={O} strokeWidth={5} />
        <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#2E7D32">$</text>
      </g>
    ))}
  </g>
);

/** Ojo gigante que se abre. */
export const OjoGrande: React.FC<{ x: number; y: number; r: number; abre: number; mira?: number }> = ({ x, y, r, abre, mira = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M ${-r * 1.6} 0 Q 0 ${-r * 1.5 * abre} ${r * 1.6} 0 Q 0 ${r * 1.5 * abre} ${-r * 1.6} 0 Z`} fill="#FFFFFF" stroke={O} strokeWidth={12} />
    {abre > 0.2 && (
      <g>
        <circle cx={mira * r * 0.4} cy={0} r={r * 0.62 * Math.min(1, abre)} fill="#3E7CB1" stroke={O} strokeWidth={8} />
        <circle cx={mira * r * 0.4} cy={0} r={r * 0.3 * Math.min(1, abre)} fill={O} />
        <circle cx={mira * r * 0.4 + r * 0.16} cy={-r * 0.16} r={r * 0.1} fill="#FFFFFF" />
      </g>
    )}
    {[-0.8, -0.4, 0, 0.4, 0.8].map((k, i) => (
      <line key={i} x1={k * r * 1.2} y1={-r * 0.75 * abre - 10} x2={k * r * 1.5} y2={-r * 0.75 * abre - 70} stroke={O} strokeWidth={12} strokeLinecap="round" />
    ))}
  </g>
);

/** Signos de pregunta flotando. */
export const Preguntas: React.FC<{ t: number; x: number; y: number; n?: number; color?: string }> = ({ t, x, y, n = 3, color = AMA }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const k = pop(t - i * 0.15);
      return (
        <text key={i} x={x + (i - (n - 1) / 2) * 120} y={y - i * 40 + Math.sin(t * 4 + i) * 12} textAnchor="middle" fontFamily={FONT} fontSize={140 * k} fill={color} stroke={O} strokeWidth={10} paintOrder="stroke" transform={`rotate(${(i - 1) * 12} ${x + (i - 1) * 120} ${y})`}>?</text>
      );
    })}
  </g>
);

/** Gotas de sudor. */
export const Sudor: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1].map((i) => {
      const k = ((t * 1.4 + i * 0.5) % 1);
      return <path key={i} d={`M ${i * 50} ${k * 60} q -18 30 0 44 q 18 -14 0 -44 Z`} fill="#8FD3FF" stroke={O} strokeWidth={4} opacity={1 - k * 0.6} />;
    })}
  </g>
);
